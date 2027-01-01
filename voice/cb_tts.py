"""Chatterbox voice generator (expressive) with natural phrasing. Same input/output as tts.py.

Run with the Chatterbox venv:  voice/.cb-venv/bin/python voice/cb_tts.py script.json out_dir [only_line_indexes]
Each character's timbre comes from voice/refs/<char>.wav (made from the approved Kokoro voices);
Chatterbox supplies the acting.

Script markup inside a line's text:
  [pause] / [pause 0.8]       deliberate beat (seconds, default 0.5) after the preceding word
  [laugh] [chuckle] [sigh]    real non-speech sounds: such lines are rendered with Chatterbox Turbo
  (other Turbo tags also work: [gasp] [cough] [groan] [sniff] [shush] [clear throat])

After generating, every line is aligned word-by-word (faster-whisper) and its pauses are fixed:
  inside a phrase (no punctuation)  -> at most 0.06 s
  after a comma / dash / colon      -> at most 0.18 s
  after . ! ? ...                   -> at most 0.32 s
  explicit [pause X]                -> exactly X
Pauses are only shortened, never lengthened (except [pause]). A take whose words don't match the
script is regenerated (up to 3 tries). Word timings are written to timings.json for the captions.
"""
import json, os, re, subprocess, sys
import numpy as np
import soundfile as sf
import torch

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 24000

# exaggeration: 0.25 flat .. 1.0+ very dramatic.  cfg: lower = faster, looser delivery.
CAST = {
    "spot":       {"exaggeration": 0.45, "cfg": 0.45, "temperature": 0.8, "pitch": 0.0, "gain": 0.0},
    "toothpaste": {"exaggeration": 0.95, "cfg": 0.30, "temperature": 0.85, "pitch": 0.0, "gain": 1.5},
    "cells":      {"exaggeration": 0.85, "cfg": 0.35, "temperature": 0.85, "pitch": 1.0, "gain": 0.0},
    "patch":      {"exaggeration": 0.40, "cfg": 0.50, "temperature": 0.75, "pitch": 0.0, "gain": 0.0},
    # 003-007
    "retinol":    {"exaggeration": 0.50, "cfg": 0.45, "temperature": 0.8, "pitch": 0.0, "gain": 0.0},
    "clog":       {"exaggeration": 0.75, "cfg": 0.35, "temperature": 0.85, "pitch": 0.0, "gain": 0.0},
    "newbie":     {"exaggeration": 0.80, "cfg": 0.35, "temperature": 0.85, "pitch": 0.0, "gain": 0.0},
    "scrub":      {"exaggeration": 0.95, "cfg": 0.30, "temperature": 0.85, "pitch": 0.0, "gain": 1.5},
    "barrier":    {"exaggeration": 0.65, "cfg": 0.40, "temperature": 0.8, "pitch": 0.0, "gain": 0.0},
    "cream":      {"exaggeration": 0.40, "cfg": 0.50, "temperature": 0.75, "pitch": 0.0, "gain": 0.0},
    "spf":        {"exaggeration": 0.60, "cfg": 0.40, "temperature": 0.8, "pitch": 0.0, "gain": 0.0},
    "ray":        {"exaggeration": 0.80, "cfg": 0.35, "temperature": 0.85, "pitch": 0.0, "gain": 0.0},
    "cloud":      {"exaggeration": 0.70, "cfg": 0.40, "temperature": 0.85, "pitch": 0.0, "gain": 0.0},
    "strip":      {"exaggeration": 0.95, "cfg": 0.30, "temperature": 0.85, "pitch": 0.0, "gain": 1.5},
    "filament":   {"exaggeration": 0.45, "cfg": 0.45, "temperature": 0.8, "pitch": 0.0, "gain": 0.0},
    "bha":        {"exaggeration": 0.45, "cfg": 0.50, "temperature": 0.75, "pitch": 0.0, "gain": 0.0},
    "oil":        {"exaggeration": 0.55, "cfg": 0.45, "temperature": 0.8, "pitch": 0.0, "gain": 0.0},
    "toner":      {"exaggeration": 0.90, "cfg": 0.30, "temperature": 0.85, "pitch": 0.0, "gain": 1.5},
    "gel":        {"exaggeration": 0.60, "cfg": 0.40, "temperature": 0.8, "pitch": 0.0, "gain": 0.0},
    # 008
    "lips":       {"exaggeration": 0.80, "cfg": 0.35, "temperature": 0.85, "pitch": 0.0, "gain": 0.0},
    "tongue":     {"exaggeration": 0.90, "cfg": 0.30, "temperature": 0.85, "pitch": 0.0, "gain": 1.0},
    "balm":       {"exaggeration": 0.45, "cfg": 0.50, "temperature": 0.75, "pitch": 0.0, "gain": 0.0},
    # 009
    "pore":       {"exaggeration": 0.80, "cfg": 0.35, "temperature": 0.85, "pitch": 0.0, "gain": 0.0},
    "steam":      {"exaggeration": 0.95, "cfg": 0.30, "temperature": 0.85, "pitch": 0.0, "gain": 1.0},
    "ice":        {"exaggeration": 0.60, "cfg": 0.40, "temperature": 0.8, "pitch": 0.0, "gain": 0.0},
    "cleanser":   {"exaggeration": 0.45, "cfg": 0.50, "temperature": 0.75, "pitch": 0.0, "gain": 0.0},
    # 010
    "hand":       {"exaggeration": 0.80, "cfg": 0.35, "temperature": 0.85, "pitch": 0.0, "gain": 0.0},
    "tap":        {"exaggeration": 0.95, "cfg": 0.30, "temperature": 0.85, "pitch": 0.0, "gain": 1.0},
    "sani":       {"exaggeration": 0.85, "cfg": 0.33, "temperature": 0.85, "pitch": 0.0, "gain": 0.5},
    "tube":       {"exaggeration": 0.45, "cfg": 0.50, "temperature": 0.75, "pitch": 0.0, "gain": 0.0},
    # 011
    "cheek":      {"exaggeration": 0.80, "cfg": 0.35, "temperature": 0.85, "pitch": 0.0, "gain": 0.0},
    "lemon":      {"exaggeration": 0.95, "cfg": 0.30, "temperature": 0.85, "pitch": 0.0, "gain": 1.0},
    "lavender":   {"exaggeration": 0.50, "cfg": 0.45, "temperature": 0.8, "pitch": 0.0, "gain": 0.0},
    "ivy":        {"exaggeration": 0.60, "cfg": 0.40, "temperature": 0.8, "pitch": 0.0, "gain": 0.0},
    "jar":        {"exaggeration": 0.45, "cfg": 0.50, "temperature": 0.75, "pitch": 0.0, "gain": 0.0},
    # 012
    "nose":       {"exaggeration": 0.80, "cfg": 0.35, "temperature": 0.85, "pitch": 0.0, "gain": 0.0},
    "gift":       {"exaggeration": 0.95, "cfg": 0.30, "temperature": 0.85, "pitch": 0.0, "gain": 1.0},
    "serum":      {"exaggeration": 0.50, "cfg": 0.45, "temperature": 0.8, "pitch": 0.0, "gain": 0.0},
    "towel":      {"exaggeration": 0.45, "cfg": 0.50, "temperature": 0.75, "pitch": 0.0, "gain": 0.0},
    # 013
    "pip":        {"exaggeration": 0.80, "cfg": 0.35, "temperature": 0.85, "pitch": 0.0, "gain": 0.0},
    "finger":     {"exaggeration": 0.95, "cfg": 0.30, "temperature": 0.85, "pitch": 0.0, "gain": 1.0},
    "germ":       {"exaggeration": 0.75, "cfg": 0.38, "temperature": 0.85, "pitch": 0.0, "gain": 0.0},
    "mirror":     {"exaggeration": 0.45, "cfg": 0.50, "temperature": 0.75, "pitch": 0.0, "gain": 0.0},
    # 014
    "dot":        {"exaggeration": 0.60, "cfg": 0.40, "temperature": 0.8, "pitch": 0.0, "gain": 0.0},
    "brush":      {"exaggeration": 0.95, "cfg": 0.30, "temperature": 0.85, "pitch": 0.0, "gain": 1.0},
    "flannel":    {"exaggeration": 0.80, "cfg": 0.35, "temperature": 0.85, "pitch": 0.0, "gain": 0.0},
    "duck":       {"exaggeration": 0.45, "cfg": 0.50, "temperature": 0.75, "pitch": 0.0, "gain": 0.0},
    # 015
    "chin":       {"exaggeration": 0.75, "cfg": 0.37, "temperature": 0.85, "pitch": 0.0, "gain": 0.0},
    "foundation": {"exaggeration": 0.95, "cfg": 0.30, "temperature": 0.85, "pitch": 0.0, "gain": 1.0},
    "pillow":     {"exaggeration": 0.50, "cfg": 0.45, "temperature": 0.8, "pitch": 0.0, "gain": 0.0},
    "pad":        {"exaggeration": 0.45, "cfg": 0.50, "temperature": 0.75, "pitch": 0.0, "gain": 0.0},
    # 016
    "curl":       {"exaggeration": 0.80, "cfg": 0.35, "temperature": 0.85, "pitch": 0.0, "gain": 0.0},
    "razor":      {"exaggeration": 0.95, "cfg": 0.30, "temperature": 0.85, "pitch": 0.0, "gain": 1.0},
    "tweezers":   {"exaggeration": 0.80, "cfg": 0.35, "temperature": 0.85, "pitch": 0.0, "gain": 0.0},
    "foam":       {"exaggeration": 0.45, "cfg": 0.50, "temperature": 0.75, "pitch": 0.0, "gain": 0.0},
    # 017
    "bump":       {"exaggeration": 0.80, "cfg": 0.35, "temperature": 0.85, "pitch": 0.0, "gain": 0.0},
    "jumper":     {"exaggeration": 0.60, "cfg": 0.40, "temperature": 0.8, "pitch": 0.0, "gain": 0.0},
    "pumice":     {"exaggeration": 0.95, "cfg": 0.30, "temperature": 0.85, "pitch": 0.0, "gain": 1.0},
    "tub":        {"exaggeration": 0.45, "cfg": 0.50, "temperature": 0.75, "pitch": 0.0, "gain": 0.0},
    # 018
    "flake":      {"exaggeration": 0.80, "cfg": 0.35, "temperature": 0.85, "pitch": 0.0, "gain": 0.0},
    "beanie":     {"exaggeration": 0.45, "cfg": 0.45, "temperature": 0.8, "pitch": 0.0, "gain": 0.0},
    "shower":     {"exaggeration": 0.95, "cfg": 0.30, "temperature": 0.85, "pitch": 0.0, "gain": 1.0},
    "shampoo":    {"exaggeration": 0.45, "cfg": 0.50, "temperature": 0.75, "pitch": 0.0, "gain": 0.0},
    # 019
    "toe":        {"exaggeration": 0.80, "cfg": 0.35, "temperature": 0.85, "pitch": 0.0, "gain": 0.0},
    "rad":        {"exaggeration": 0.95, "cfg": 0.30, "temperature": 0.85, "pitch": 0.0, "gain": 1.0},
    "hottie":     {"exaggeration": 0.45, "cfg": 0.45, "temperature": 0.8, "pitch": 0.0, "gain": 0.0},
    "sock":       {"exaggeration": 0.45, "cfg": 0.50, "temperature": 0.75, "pitch": 0.0, "gain": 0.0},
    # 020
    "popper":     {"exaggeration": 0.95, "cfg": 0.30, "temperature": 0.85, "pitch": 0.0, "gain": 1.0},
    "sore":       {"exaggeration": 0.80, "cfg": 0.35, "temperature": 0.85, "pitch": 0.0, "gain": 0.0},
    "flute":      {"exaggeration": 0.45, "cfg": 0.45, "temperature": 0.8, "pitch": 0.0, "gain": 0.0},
    "bud":        {"exaggeration": 0.45, "cfg": 0.50, "temperature": 0.75, "pitch": 0.0, "gain": 0.0},
    # 021
    "hoop":       {"exaggeration": 0.95, "cfg": 0.30, "temperature": 0.85, "pitch": 0.0, "gain": 1.0},
    "lobe":       {"exaggeration": 0.80, "cfg": 0.35, "temperature": 0.85, "pitch": 0.0, "gain": 0.0},
    "varnish":    {"exaggeration": 0.45, "cfg": 0.45, "temperature": 0.8, "pitch": 0.0, "gain": 0.0},
    "titan":      {"exaggeration": 0.45, "cfg": 0.50, "temperature": 0.75, "pitch": 0.0, "gain": 0.0},
    # 022
    "fungus":     {"exaggeration": 0.95, "cfg": 0.30, "temperature": 0.85, "pitch": 0.0, "gain": 1.0},
    "pinky":      {"exaggeration": 0.80, "cfg": 0.35, "temperature": 0.85, "pitch": 0.0, "gain": 0.0},
    "trainer":    {"exaggeration": 0.45, "cfg": 0.45, "temperature": 0.8, "pitch": 0.0, "gain": 0.0},
    "flop":       {"exaggeration": 0.45, "cfg": 0.50, "temperature": 0.75, "pitch": 0.0, "gain": 0.0},
}
DEFAULT = {"exaggeration": 0.6, "cfg": 0.4, "temperature": 0.8, "pitch": 0.0, "gain": 0.0}
GAP_MAX = {"none": 0.06, "comma": 0.18, "stop": 0.32}
SOUND_TAGS = {"laugh", "chuckle", "sigh", "gasp", "cough", "groan", "sniff", "shush", "clear throat"}
TAG_RE = re.compile(r"\[(pause(?:\s+[\d.]+)?|laugh|chuckle|sigh|gasp|cough|groan|sniff|shush|clear throat)\]", re.I)

_models = {}
def std_model():
    if "std" not in _models:
        from chatterbox.tts import ChatterboxTTS
        torch.set_num_threads(os.cpu_count() or 4)
        _models["std"] = ChatterboxTTS.from_pretrained(device="cpu")
    return _models["std"]

def turbo_model():
    if "turbo" not in _models:
        from chatterbox.tts_turbo import ChatterboxTurboTTS
        torch.set_num_threads(os.cpu_count() or 4)
        _models["turbo"] = ChatterboxTurboTTS.from_pretrained(device="cpu")
    return _models["turbo"]

def whisper():
    if "asr" not in _models:
        from faster_whisper import WhisperModel
        _models["asr"] = WhisperModel("base.en", compute_type="int8")
    return _models["asr"]

NUMS = {"1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight",
        "9": "nine", "10": "ten", "12": "twelve", "15": "fifteen", "20": "twenty", "30": "thirty", "50": "fifty"}

def norm(w):
    w = re.sub(r"[^a-z0-9']", "", w.lower().replace("’", "'"))
    return NUMS.get(w, w)   # whisper writes "30" for "thirty"

# ------------------------------------------------------------------ markup
def parse(text):
    """-> (text for TTS, spoken words, {word_index: pause_seconds}, uses_sound_tags)"""
    pauses, words, tts_parts, sounds = {}, [], [], False
    pos = 0
    for m in TAG_RE.finditer(text):
        chunk = text[pos:m.start()]; pos = m.end()
        words += chunk.split(); tts_parts.append(chunk)
        tag = m.group(1).lower()
        if tag.startswith("pause"):
            parts = tag.split()
            pauses[len(words) - 1] = float(parts[1]) if len(parts) > 1 else 0.5
        else:
            sounds = True; tts_parts.append(f"[{tag}]")
    chunk = text[pos:]; words += chunk.split(); tts_parts.append(chunk)
    tts_text = re.sub(r"\s+", " ", "".join(tts_parts)).strip()
    if not sounds:
        tts_text = re.sub(r"\[[^\]]*\]", "", tts_text).strip()
    return tts_text, words, pauses, sounds

def gap_kind(word):
    if re.search(r"(\.\.\.|…|[.!?])[\"')]*$", word): return "stop"
    if re.search(r"[,;:\u2014-][\"')]*$", word): return "comma"
    return "none"

# ------------------------------------------------------------------ alignment + gap fixing
def align(a):
    a16 = np.interp(np.arange(int(len(a) * 16000 / SR)) / 16000, np.arange(len(a)) / SR, a).astype(np.float32)
    segs, _ = whisper().transcribe(a16, word_timestamps=True, language="en", beam_size=5)
    out = []
    for s in segs:
        for w in s.words or []:
            if not norm(w.word): continue
            if w.word.strip().startswith("-") and out:  # "Re" "-apply" -> "Re-apply"
                out[-1]["w"] += w.word.strip(); out[-1]["end"] = w.end; continue
            out.append({"w": w.word.strip(), "start": w.start, "end": w.end})
    return out

def lev(a, b):
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]

def same(a, b):
    """Equal words, allowing British/American spelling and tiny ASR slips (cosy/cozy, colour/color)."""
    if a == b: return True
    if any({a, b} <= h for h in ({"two", "too", "to"}, {"four", "for"}, {"pore", "poor", "pour", "paw"})): return True  # homophones
    if min(len(a), len(b)) >= 8 and lev(a, b) <= 2: return True  # long words: sebaceous / sebacious
    sq = lambda x: re.sub(r"(.)\1+", r"\1", x)  # aah == ah, sooo == so
    if sq(a) == sq(b): return True
    if a.replace("z", "s") == b.replace("z", "s"): return True
    return min(len(a), len(b)) >= 4 and lev(a, b) <= 1

def match_score(script_words, heard):
    a = [norm(w) for w in script_words if norm(w)]; b = [norm(w["w"]) for w in heard]
    if not a: return 1.0
    # longest common subsequence ratio
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a)):
        for j in range(len(b)):
            dp[i + 1][j + 1] = dp[i][j] + 1 if same(a[i], b[j]) else max(dp[i][j + 1], dp[i + 1][j])
    return dp[-1][-1] / len(a)

def map_words(script_words, heard):
    """Map each spoken script word to a heard word (index or None) by in-order greedy matching."""
    res, j = [], 0
    for w in script_words:
        n = norm(w); found = None
        for k in range(j, min(len(heard), j + 4)):
            if same(norm(heard[k]["w"]), n): found = k; break
        if found is not None: res.append(found); j = found + 1
        else: res.append(None)
    return res

def silent_run(a, t0, t1, thr):
    """Longest run of quiet 10 ms frames inside [t0, t1] -> (start, end) seconds or None."""
    hop = int(0.01 * SR); i0 = max(0, int(t0 * SR)); i1 = min(len(a), int(t1 * SR))
    best, cur = None, None
    for i in range(i0, i1 - hop, hop):
        q = np.sqrt(np.mean(a[i:i + hop] ** 2)) < thr
        if q: cur = (cur[0], i + hop) if cur else (i, i + hop)
        if (not q or i + 2 * hop >= i1) and cur:
            if best is None or cur[1] - cur[0] > best[1] - best[0]: best = cur
            cur = None
    return (best[0] / SR, best[1] / SR) if best else None

def fix_gaps(a, script_words, heard, pauses):
    """Shorten unnatural pauses, insert explicit ones. Returns (audio, word timings)."""
    idx = map_words(script_words, heard)
    loud = np.percentile(np.abs(a), 95) if len(a) else 0
    thr = max(0.006, 0.05 * loud)
    edits = []  # (cut_start, cut_end, insert_seconds)
    last = None
    for k, w in enumerate(script_words):
        if idx[k] is None: continue
        if last is not None:
            prev_word, prev_h = script_words[last], heard[idx[last]]
            cur_h = heard[idx[k]]
            want = pauses.get(last)
            limit = GAP_MAX[gap_kind(prev_word)]
            run = silent_run(a, prev_h["end"] - 0.08, cur_h["start"] + 0.08, thr)
            if run:
                s, e = run[0] + 0.02, run[1] - 0.02  # keep a little air around the words
                have = max(0.0, e - s)
                target = want if want is not None else min(have, limit)
                if want is not None or have > limit:
                    edits.append((s, e, target))
            elif want is not None:
                edits.append((cur_h["start"], cur_h["start"], want))
        last = k
    # apply edits back-to-front, tracking time shifts for word timings
    out = a.copy(); shifts = []
    for s, e, ins in sorted(edits, reverse=True):
        si, ei = int(s * SR), int(e * SR)
        out = np.concatenate([out[:si], np.zeros(int(ins * SR)), out[ei:]])
        shifts.append((s, e, ins))
    def moved(t):
        d = 0.0
        for s, e, ins in shifts:
            if t >= e: d += ins - (e - s)
            elif t > s: d += (s - t) + min(ins, t - s)
        return t + d
    words = []
    for k, w in enumerate(script_words):
        if idx[k] is not None:
            h = heard[idx[k]]
            words.append({"w": w, "start": round(moved(h["start"]), 3), "end": round(moved(h["end"]), 3)})
        else:
            words.append({"w": w, "start": None, "end": None})
    # fill unmatched words by interpolation between neighbours
    for k, w in enumerate(words):
        if w["start"] is None:
            prev = next((words[j]["end"] for j in range(k - 1, -1, -1) if words[j]["end"] is not None), 0.0)
            nxt = next((words[j]["start"] for j in range(k + 1, len(words)) if words[j]["start"] is not None), len(out) / SR)
            w["start"], w["end"] = round(prev, 3), round(max(prev, nxt), 3)
    return out, words

# ------------------------------------------------------------------ rendering
def trim(a, thresh=0.01, pad=0.04):
    idx = np.where(np.abs(a) > thresh)[0]
    if len(idx) == 0: return a, 0.0
    s = max(0, idx[0] - int(pad * SR)); e = min(len(a), idx[-1] + int(pad * SR))
    return a[s:e], s / SR

def post(in_wav, out_wav, semis, gain):
    af = []
    if semis: af.append(f"rubberband=pitch={2 ** (semis / 12):.5f}:formant=preserved")
    af.append(f"volume={gain}dB")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", in_wav, "-af", ",".join(af),
                    "-ar", str(SR), "-ac", "1", out_wav], check=True)

def generate(line, i, attempt):
    char = line["char"]
    c = {**DEFAULT, **CAST.get(char, {}), **{k: line[k] for k in ("exaggeration", "cfg", "temperature") if k in line}}
    ref = line.get("ref") or os.path.join(HERE, "refs", f"{char}.wav")
    tts_text, words, pauses, sounds = parse(line["text"])
    torch.manual_seed(1234 + 97 * i + 7919 * attempt)
    if sounds:
        m = turbo_model(); wav = m.generate(tts_text, audio_prompt_path=ref, temperature=c["temperature"])
    else:
        m = std_model(); wav = m.generate(tts_text, audio_prompt_path=ref, exaggeration=c["exaggeration"],
                                          cfg_weight=c["cfg"], temperature=c["temperature"])
    a = wav.squeeze(0).numpy().astype(np.float64)
    if m.sr != SR:
        a = np.interp(np.arange(int(len(a) * SR / m.sr)) / SR, np.arange(len(a)) / m.sr, a)
    return a, words, pauses, c

def render_line(line, out_dir, i, tries=3):
    best = None
    for attempt in range(tries):
        a, words, pauses, c = generate(line, i, attempt)
        a, _ = trim(a)
        heard = align(a)
        score = match_score(words, heard)
        if best is None or score > best[0]: best = (score, a, words, heard, pauses, c)
        if score >= 0.9: break
        print(f"   retake {attempt + 1}: heard {' '.join(h['w'] for h in heard)!r} ({score:.0%})", flush=True)
    score, a, words, heard, pauses, c = best
    fixed, wt = fix_gaps(a, words, heard, pauses)
    raw = os.path.join(out_dir, f"{i:02d}_{line['char']}_raw.wav"); out = os.path.join(out_dir, f"{i:02d}_{line['char']}.wav")
    sf.write(raw, fixed, SR); post(raw, out, c["pitch"], c["gain"]); os.remove(raw)
    json.dump({"score": round(score, 3), "words": wt}, open(out + ".json", "w"))
    return out, wt, score

def main(script_path, out_dir, only=None):
    os.makedirs(out_dir, exist_ok=True)
    lines = json.load(open(script_path))["lines"]
    pieces, timings, t = [np.zeros(int(0.25 * SR))], [], 0.25
    for i, line in enumerate(lines):
        wav = os.path.join(out_dir, f"{i:02d}_{line['char']}.wav")
        if (only is None and not os.environ.get("RESUME")) or (only is not None and i in only) or not os.path.exists(wav + ".json"):
            wav, wt, score = render_line(line, out_dir, i)
        else:
            meta = json.load(open(wav + ".json")); wt, score = meta["words"], meta["score"]
        a, _ = sf.read(wav)
        dur = len(a) / SR
        timings.append({"i": i, "char": line["char"], "text": TAG_RE.sub("", line["text"]).strip(),
                        "start": round(t, 3), "end": round(t + dur, 3), "file": os.path.basename(wav),
                        "match": score, "words": [{"w": w["w"], "start": round(t + w["start"], 3),
                                                   "end": round(t + w["end"], 3)} for w in wt]})
        gap = line.get("gap", 0.25)
        pieces += [a, np.zeros(int(gap * SR))]
        t += dur + gap
        print(f"{timings[-1]['start']:6.2f}-{timings[-1]['end']:6.2f} {line['char']:10s} {score:4.0%} {line['text']}", flush=True)
    full = np.concatenate(pieces)
    peak = np.max(np.abs(full)); full = full / peak * 0.89 if peak > 0 else full
    sf.write(os.path.join(out_dir, "dialogue.wav"), full, SR)
    json.dump(timings, open(os.path.join(out_dir, "timings.json"), "w"), indent=1)
    print(f"total {len(full) / SR:.2f}s")

if __name__ == "__main__":
    only = set(int(x) for x in sys.argv[3].split(",")) if len(sys.argv) > 3 else None
    main(sys.argv[1], sys.argv[2], only)
