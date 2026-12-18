"""Quality gate: every episode must pass ALL checks before it is scheduled.

python3 pipeline/check_episode.py episodes/NNN-slug out/final/<file>.mp4
Reads episodes/NNN-slug/{script.json, voice/timings.json, post.json}. Exit code 0 = all PASS.

post.json = {"title": "...", "description": "...", "hashtags": ["#skincare", ...5 total]}
"""
import json, os, re, subprocess, sys
import numpy as np
import soundfile as sf

GAP_MAX = {"none": 0.12, "comma": 0.30, "stop": 0.80}   # real silence; calibrated on approved episode 001
TAG_RE = re.compile(r"\[(pause(?:\s+[\d.]+)?|laugh|chuckle|sigh|gasp|cough|groan|sniff|shush|clear throat)\]", re.I)
results = []

def check(name, ok, detail=""):
    results.append((ok, name, detail))

def gap_kind(w):
    if re.search(r"(\.\.\.|…|[.!?])[\"')]*$", w): return "stop"
    if re.search(r"[,;:\u2014-][\"')]*$", w): return "comma"
    return "none"

def tagged_breaks(text):
    """Word indexes followed by a deliberate [pause]/[laugh]/etc. (those gaps are intended)."""
    out, n, pos = set(), 0, 0
    for m in TAG_RE.finditer(text):
        n += len(text[pos:m.start()].split()); pos = m.end()
        if n: out.add(n - 1)
    return out

def silence_between(a, sr, t0, t1):
    """Longest truly quiet stretch (10 ms frames) in [t0, t1] of a line's audio, in seconds."""
    hop = int(0.01 * sr); thr = max(0.006, 0.05 * np.percentile(np.abs(a), 95))
    i0, i1 = max(0, int(t0 * sr)), min(len(a), int(t1 * sr))
    best = cur = 0
    for i in range(i0, i1 - hop, hop):
        if np.sqrt(np.mean(a[i:i + hop] ** 2)) < thr: cur += 1; best = max(best, cur)
        else: cur = 0
    return best * 0.01

def probe(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate",
                        "-show_entries", "format=duration,size", "-of", "json", path], capture_output=True, text=True)
    return json.loads(r.stdout)

def loudness(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1])
    peak = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1])
    return I, peak

def main(ep, video):
    script = json.load(open(os.path.join(ep, "script.json")))["lines"]
    timings = json.load(open(os.path.join(ep, "voice/timings.json")))

    # ---- format
    p = probe(video); v = next(s for s in p["streams"] if s["codec_type"] == "video")
    a = [s for s in p["streams"] if s["codec_type"] == "audio"]
    dur = float(p["format"]["duration"]); size = int(p["format"]["size"]) / 1e6
    check("Resolution 1080x1920", (v["width"], v["height"]) == (1080, 1920), f'{v["width"]}x{v["height"]}')
    check("30 fps", v["r_frame_rate"] in ("30/1", "30000/1000"), v["r_frame_rate"])
    check("H.264 video", v["codec_name"] == "h264", v["codec_name"])
    check("AAC audio", bool(a) and a[0]["codec_name"] == "aac", a[0]["codec_name"] if a else "none")
    check("Length 35-60 s", 35 <= dur <= 60, f"{dur:.1f}s")
    check("Under 100 MB", size < 100, f"{size:.1f} MB")
    I, peak = loudness(video)
    check("Loudness about -14 LUFS (±1)", abs(I + 14) <= 1.0, f"{I} LUFS")
    check("No clipping (peak below 0 dBFS)", peak < 0, f"{peak} dBFS")

    # ---- voices
    check("Same number of voiced lines as script", len(timings) == len(script), f"{len(timings)}/{len(script)}")
    bad = [f'#{t["i"]} {t["match"]:.0%}' for t in timings if t.get("match", 0) < 1.0]
    check("Every line 100% word match (Chatterbox + alignment)", not bad, ", ".join(bad) or "all 100%")
    check("Expressive engine used (word timings present)", all(t.get("words") for t in timings))
    stops = []
    for t, s in zip(timings, script):
        intended = tagged_breaks(s["text"])
        ws = t.get("words", [])
        a, sr = sf.read(os.path.join(ep, "voice", t["file"]))
        for k in range(len(ws) - 1):
            if k in intended: continue
            t0, t1 = ws[k]["end"] - t["start"] - 0.08, ws[k + 1]["start"] - t["start"] + 0.08
            g = silence_between(a, sr, t0, t1) if t1 > t0 else 0.0
            lim = GAP_MAX[gap_kind(ws[k]["w"])]
            if g > lim: stops.append(f'#{t["i"]} "{ws[k]["w"]} | {ws[k+1]["w"]}" {g:.2f}s')
    check("No random stops inside sentences", not stops, "; ".join(stops[:6]) or "flow OK")
    long_gaps = [f'#{s.get("id")} {s.get("gap", 0.25)}s' for s in script if s.get("gap", 0.25) > 1.6]
    check("Gaps between lines conversational (≤1.6 s)", not long_gaps, ", ".join(long_gaps) or "OK")
    tags = sum(len(TAG_RE.findall(s["text"])) for s in script)
    check("Some deliberate comic timing ([pause]/[laugh]/[sigh]…)", tags >= 2, f"{tags} tags")
    chars = {s["char"] for s in script}
    check("At least 3 characters", len(chars) >= 3, ", ".join(sorted(chars)))

    # ---- safety / content
    text = " ".join(s["text"] for s in script).lower()
    check("No cure claims", not re.search(r"\b(cures?|cured|permanently (gets? rid|fix)|guaranteed)\b", text))

    # ---- post text
    pj = os.path.join(ep, "post.json")
    if os.path.exists(pj):
        post = json.load(open(pj)); tags_ = post.get("hashtags", [])
        check("Title present and short (≤70 chars)", 0 < len(post.get("title", "")) <= 70, post.get("title", ""))
        n_sent = len(re.findall(r"[.!?](\s|$)", post.get("description", "").strip()))
        check("Description 1-2 sentences", 1 <= n_sent <= 2, f"{n_sent} sentences")
        check("Exactly 5 hashtags", len(tags_) == 5, " ".join(tags_))
        check("Hashtags written in full, no spaces/symbols", all(re.fullmatch(r"#[A-Za-z0-9]+", h) for h in tags_))
        check("Hashtags unique", len(set(h.lower() for h in tags_)) == len(tags_))
        desc = post.get("description", "").lower()
        check("Points to a pharmacist or GP", "pharmacist" in desc or "gp" in desc or "pharmacist" in text or " gp" in text)
    else:
        check("post.json present", False, "missing")

    w = max(len(n) for _, n, _ in results)
    for ok, name, detail in results:
        print(f"{'PASS' if ok else 'FAIL'}  {name.ljust(w)}  {detail}")
    failed = sum(1 for ok, *_ in results if not ok)
    print(f"\n{len(results) - failed}/{len(results)} checks passed")
    sys.exit(1 if failed else 0)

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
