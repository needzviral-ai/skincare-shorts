"""Build the soundtrack + timeline for one episode.

python3 build_audio.py <episode_dir> <remotion_public_dir>
Needs: <episode_dir>/voice/{dialogue.wav,timings.json} (from voice/tts.py) and <episode_dir>/events.json
Writes: <public>/<episode>/mix.wav and <public>/<episode>/timeline.json
events.json: [{"name": "squirt", "sfx": "squirt", "line": "minty", "anchor": "end"|"start"|"word",
               "word": "No", "offset": 0.15}, ...]   (sfx optional: visual-only cue)
"""
import json, os, re, subprocess, sys
import numpy as np
import soundfile as sf

SR = 48000
FPS = 30
rng = np.random.default_rng(7)

# ---------------------------------------------------------------- SFX synthesis
def env(n, a=0.005, r=None):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4))
    if r: e *= np.exp(-t / r)
    return e

def lp(x, k):  # crude one-pole low-pass, k in (0,1]
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x):
        acc += k * (v - acc); y[i] = acc
    return y

def sfx_whoosh(d=0.55, up=True):
    n = int(d * SR); noise = rng.standard_normal(n)
    t = np.linspace(0, 1, n)
    out = np.zeros(n); seg = 512
    for i in range(0, n, seg):  # sweeping band
        f = (0.03 + 0.25 * (t[i] if up else 1 - t[i]))
        out[i:i+seg] = lp(noise[i:i+seg], f)
    return out * np.sin(np.pi * t) ** 1.5 * 2.2

def sfx_pop(f0=520):
    n = int(0.14 * SR); t = np.arange(n) / SR
    f = f0 * np.exp(-t * 18) + 180
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.04) * 0.9

def sfx_squirt():
    n = int(0.6 * SR); t = np.arange(n) / SR
    noise = lp(rng.standard_normal(n), 0.12) * 1.8
    f = 300 + 500 * t
    gurgle = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sin(2 * np.pi * 28 * t))
    return (noise + gurgle * 0.35) * env(n, 0.02) * np.exp(-t * 2.5) * 0.8

def sfx_splat():
    n = int(0.35 * SR); t = np.arange(n) / SR
    noise = lp(rng.standard_normal(n), 0.08) * 3
    thump = np.sin(2 * np.pi * np.cumsum(140 * np.exp(-t * 10) + 50) / SR)
    return (noise * 0.7 + thump) * env(n, 0.002, 0.08)

def sfx_ding():
    n = int(1.1 * SR); t = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f * t) for f, a in [(1318.5, 1), (2637, .35), (3955, .12)])
    return s * env(n, 0.002, 0.28) * 0.45

def sfx_buzzer():
    n = int(0.42 * SR); t = np.arange(n) / SR
    s = np.sign(np.sin(2 * np.pi * 110 * t)) * 0.5 + np.sign(np.sin(2 * np.pi * 116 * t)) * 0.5
    s = lp(s, 0.25)
    e = np.minimum(1, t / 0.01) * np.minimum(1, (t[-1] - t) / 0.04)
    return s * e * 0.45

def sfx_crack():
    n = int(0.25 * SR); out = np.zeros(n)
    for _ in range(9):
        p = rng.integers(0, n - 800); out[p:p+800] += rng.standard_normal(800) * np.exp(-np.arange(800) / 120)
    return out * 0.5

def sfx_shrink():
    n = int(0.6 * SR); t = np.arange(n) / SR
    f = 900 * np.exp(-t * 4) + 120
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.01, 0.25) * 0.4

SFX = {"whoosh": sfx_whoosh, "whoosh_down": lambda: sfx_whoosh(up=False), "pop": sfx_pop,
       "squirt": sfx_squirt, "splat": sfx_splat, "ding": sfx_ding, "buzzer": sfx_buzzer,
       "crack": sfx_crack, "shrink": sfx_shrink, "pop_low": lambda: sfx_pop(300)}

# ---------------------------------------------------------------- music
def music(dur, bpm=112):
    beat = 60 / bpm
    n = int(dur * SR); out = np.zeros(int((dur + 8 * beat + 2) * SR))
    def note(midi, start, length, kind, vol):
        f = 440 * 2 ** ((midi - 69) / 12)
        m = int(length * SR); t = np.arange(m) / SR; s0 = int(start * SR)
        if kind == "marimba":
            w = (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 30)) * env(m, 0.002, 0.18)
        elif kind == "pluck":
            w = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t)) * env(m, 0.003, 0.12)
        else:  # bass
            w = (np.sin(2 * np.pi * f * t) + 0.2 * np.sin(4 * np.pi * f * t)) * env(m, 0.01, 0.25)
        out[s0:s0 + m] += w * vol
    chords = [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [57, 60, 65]), (43, [55, 59, 62])]  # C Am F G
    melody = [72, 76, 79, 76, 74, 72, 74, 76, 72, 69, 72, 74, 76, 74, 72, None,
              77, 76, 74, 72, 74, 76, 72, 69, 67, 71, 74, 71, 72, None, 67, None]
    bars = int(dur / (4 * beat)) + 2
    for b in range(bars):
        root, triad = chords[b % 4]; t0 = b * 4 * beat
        for q in range(4):
            note(root if q % 2 == 0 else root + 7, t0 + q * beat, beat * 0.9, "bass", 0.32)
            for i, m in enumerate(triad):
                note(m, t0 + q * beat + beat / 2 + i * 0.012, beat * 0.5, "pluck", 0.06)
        for e in range(8):
            m = melody[(b % 4) * 8 + e]
            if m is not None and b % 8 >= 2:
                note(m, t0 + e * beat / 2, beat * 0.6, "marimba", 0.11)
        for q in range(8):  # shaker
            s0 = int((t0 + q * beat / 2) * SR); m = int(0.05 * SR)
            out[s0:s0 + m] += rng.standard_normal(m) * np.exp(-np.arange(m) / 300) * (0.05 if q % 2 else 0.025)
    out = out[:n]
    fade = int(1.5 * SR); out[-fade:] *= np.linspace(1, 0, fade)
    return out / np.max(np.abs(out))

# ---------------------------------------------------------------- word timing
def syl(w):
    w = re.sub(r"[^a-z]", "", w.lower())
    if not w: return 1
    c = len(re.findall(r"[aeiouy]+", w))
    if w.endswith("e") and not w.endswith(("le", "ee")) and c > 1: c -= 1
    return max(1, c)

def word_times(line_audio, sr, text, start):
    words = text.split()
    hop = int(0.01 * sr)
    rms = np.array([np.sqrt(np.mean(line_audio[i:i+hop] ** 2)) for i in range(0, len(line_audio) - hop, hop)])
    thr = max(0.012, 0.12 * np.percentile(rms, 90))
    sil = rms < thr
    runs, i = [], 0
    while i < len(sil):
        if sil[i]:
            j = i
            while j < len(sil) and sil[j]: j += 1
            if i > 3 and j < len(sil) - 3 and (j - i) >= 6: runs.append((i, j))
            i = j
        else: i += 1
    dur = len(line_audio) / sr
    # expected word edges from syllables, with extra weight for punctuation pauses
    wts = np.array([syl(w) + 0.6 for w in words], float)
    pause = np.array([0.9 if re.search(r"[.!?]$", w) else 0.5 if re.search(r"[,;:]$", w) else 0 for w in words])
    pause[-1] = 0
    tot = (wts + pause).sum()
    edges = []; acc = 0.0
    for k in range(len(words)):
        s0 = acc; acc += wts[k]; e0 = acc; acc += pause[k]
        edges.append([s0 / tot * dur, e0 / tot * dur])
    # snap each punctuation break to the nearest real silence
    centers = [((r[0] + r[1]) / 2 * 0.01, r[0] * 0.01, r[1] * 0.01) for r in runs]
    anchors = [(0, 0.0)]
    for k in range(len(words) - 1):
        if pause[k] > 0 and centers:
            exp = (edges[k][1] + edges[k + 1][0]) / 2
            c = min(centers, key=lambda c: abs(c[0] - exp))
            if abs(c[0] - exp) < 0.45 and c[1] > anchors[-1][1]:
                anchors.append((k + 1, c[1], c[2])); centers.remove(c)
    out = []
    bounds = anchors + [(len(words), dur, dur)]
    for g in range(len(bounds) - 1):
        i0 = bounds[g][0]; i1 = bounds[g + 1][0]
        s = bounds[g][2] if g > 0 else 0.0
        e = bounds[g + 1][1]
        ws = wts[i0:i1]
        ed = s + (e - s) * np.concatenate([[0], np.cumsum(ws) / ws.sum()])
        for k in range(i1 - i0):
            out.append({"w": words[i0 + k], "start": round(float(start + ed[k]), 3), "end": round(float(start + ed[k + 1]), 3)})
    return out

# ---------------------------------------------------------------- main
def main(ep_dir, public_dir):
    name = os.path.basename(os.path.normpath(ep_dir))
    out_dir = os.path.join(public_dir, name); os.makedirs(out_dir, exist_ok=True)
    timings = json.load(open(os.path.join(ep_dir, "voice/timings.json")))
    script = json.load(open(os.path.join(ep_dir, "script.json")))["lines"]
    events = json.load(open(os.path.join(ep_dir, "events.json")))
    voice, vsr = sf.read(os.path.join(ep_dir, "voice/dialogue.wav"))
    # resample voice 24k -> 48k
    voice48 = np.interp(np.arange(int(len(voice) * SR / vsr)) / SR, np.arange(len(voice)) / vsr, voice)

    lines = []
    for t, s in zip(timings, script):
        if t.get("words"):  # exact word timings from cb_tts alignment
            lines.append({**t, "id": s["id"]})
        else:
            a, sr = sf.read(os.path.join(ep_dir, "voice", t["file"]))
            lines.append({**t, "id": s["id"], "words": word_times(a, sr, t["text"], t["start"])})
    by_id = {l["id"]: l for l in lines}

    ev_out = {}
    for e in events:
        l = by_id[e["line"]]
        if e["anchor"] == "word":
            k = lambda s: re.sub(r"\W", "", s).lower().replace("z", "s")
            w = next((x for x in l["words"] if k(x["w"]) == k(e["word"])), None) \
                or next(x for x in l["words"] if k(x["w"]).startswith(k(e["word"])[:4]))
            t0 = w["start"]
        else:
            t0 = l[e["anchor"]]
        ev_out[e["name"]] = round(max(0.0, t0 + e.get("offset", 0.0)), 3)  # never before the video starts

    total = timings[-1]["end"] + script[-1].get("gap", 1.0)
    n = int(total * SR)
    vox = np.zeros(n); vox[:min(n, len(voice48))] = voice48[:n]

    # music, ducked under speech
    mus = music(total)
    act = np.zeros(n)
    for l in lines: act[int(l["start"] * SR):int(l["end"] * SR)] = 1
    k = int(0.15 * SR); act = np.convolve(act, np.ones(k) / k, mode="same")
    mus *= 0.16 * (1 - 0.55 * act)

    fx = np.zeros(n + SR * 2)
    for e in events:
        if e.get("sfx"):
            s = SFX[e["sfx"]](); p = int(ev_out[e["name"]] * SR)
            fx[p:p + len(s)] += s * e.get("gain", 0.5)
    mix = vox + mus + fx[:n]
    mix /= np.max(np.abs(mix)) * 1.05
    tmp = os.path.join(out_dir, "premaster.wav"); sf.write(tmp, mix, SR)

    # two-pass loudnorm to -14 LUFS
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
                        "-f", "null", "-"], capture_output=True, text=True).stderr
    m = json.loads(r[r.rindex("{"):r.rindex("}") + 1])
    af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
          f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    final = os.path.join(out_dir, "mix.wav"); gain = 0.0
    for _ in range(3):
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-af",
                        f"{af},volume={gain:.2f}dB,alimiter=limit=0.84:level=false", "-ar", str(SR), final], check=True)
        r = subprocess.run(["ffmpeg", "-hide_banner", "-i", final, "-af", "ebur128", "-f", "null", "-"],
                           capture_output=True, text=True).stderr
        I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1])
        if abs(I + 14) < 0.3: break
        gain += -14 - I
    print(f"loudness {I} LUFS")
    os.remove(tmp)

    # per-frame mouth openness for each speaker
    nf = int(np.ceil(total * FPS)); hop = SR // FPS
    rms = np.array([np.sqrt(np.mean(vox[i * hop:(i + 1) * hop] ** 2)) if i * hop < n else 0 for i in range(nf)])
    rms = np.clip(rms / (np.percentile(rms[rms > 0], 95) + 1e-9), 0, 1)
    speaker = [None] * nf
    for l in lines:
        for f in range(int(l["start"] * FPS), min(nf, int(np.ceil(l["end"] * FPS)))): speaker[f] = l["char"]
    mouth = [round(float(rms[f]) if speaker[f] else 0.0, 2) for f in range(nf)]

    tl = {"fps": FPS, "durationInFrames": nf, "duration": round(total, 3), "lines": lines,
          "events": ev_out, "speaker": speaker, "mouth": mouth}
    json.dump(tl, open(os.path.join(out_dir, "timeline.json"), "w"))
    print(f"{name}: {total:.2f}s, {nf} frames, events: {ev_out}")
    for l in lines: print(" ", l["char"], [(w["w"], w["start"]) for w in l["words"]])

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
