"""Kokoro-82M voice generator for the skincare Shorts series.

Usage: python3 tts.py script.json out_dir
script.json = {"lines": [{"char": "spot", "text": "...", "gap": 0.25}, ...]}
Writes one processed WAV per line, a joined dialogue.wav, and timings.json.
"""
import json, os, subprocess, sys
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 24000

# Per-character casting. pitch = semitones (rubberband), speed = Kokoro speed.
CAST = {
    "spot":       {"voice": "am_michael", "lang": "en-us", "speed": 0.90, "pitch": -2.5, "gain": 0.0},
    "toothpaste": {"voice": "am_puck",    "lang": "en-us", "speed": 1.14, "pitch": 0.5,  "gain": 2.0},
    "cells":      {"voice": "af_nova",    "lang": "en-us", "speed": 1.20, "pitch": 2.0,  "gain": 0.0,
                   "formant": "preserved"},
    "patch":      {"voice": "bf_emma",    "lang": "en-gb", "speed": 0.97, "pitch": 0.0,  "gain": 0.0},
    # episode 002
    "shower":     {"voice": "am_puck",    "lang": "en-us", "speed": 1.14, "pitch": 0.5,  "gain": 2.0},
    "towel":      {"voice": "am_michael", "lang": "en-us", "speed": 0.90, "pitch": -2.5, "gain": 0.0},
    "moisturiser":{"voice": "bf_emma",    "lang": "en-gb", "speed": 0.97, "pitch": 0.0,  "gain": 0.0},
}

# British cast (select with VOICE_CAST=uk)
CAST_UK = {
    "spot":       {"voice": "bm_george", "lang": "en-gb", "speed": 1.02, "pitch": 0.0, "gain": 0.0},
    "toothpaste": {"voice": "bm_fable",  "lang": "en-gb", "speed": 1.15, "pitch": 0.0,  "gain": 2.0},
    "cells":      {"voice": "bf_lily",   "lang": "en-gb", "speed": 1.20, "pitch": 4.0,  "gain": 0.0,
                   "chorus": True},
    "patch":      {"voice": "bf_emma",   "lang": "en-gb", "speed": 0.96, "pitch": 0.0,  "gain": 0.0},
}
if os.environ.get("VOICE_CAST") == "uk":
    CAST = CAST_UK

_k = None
def kokoro():
    global _k
    if _k is None:
        _k = Kokoro(os.path.join(HERE, "models/kokoro-v1.0.onnx"),
                    os.path.join(HERE, "models/voices-v1.0.bin"))
    return _k

def trim(a, thresh=0.01, pad=0.03):
    idx = np.where(np.abs(a) > thresh)[0]
    if len(idx) == 0:
        return a
    s = max(0, idx[0] - int(pad * SR)); e = min(len(a), idx[-1] + int(pad * SR))
    return a[s:e]

def shift(in_wav, out_wav, semis, gain, formant="shifted"):
    af = []
    if semis:
        af.append(f"rubberband=pitch={2 ** (semis / 12):.5f}:formant={formant}")
    af.append(f"volume={gain}dB")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", in_wav, "-af", ",".join(af),
                    "-ar", str(SR), out_wav], check=True)

def render_line(line, out_dir, i):
    c = CAST[line["char"]]
    audio, sr = kokoro().create(line["text"], voice=c["voice"], speed=line.get("speed", c["speed"]),
                                lang=c["lang"])
    audio = trim(audio)
    raw = os.path.join(out_dir, f"{i:02d}_{line['char']}_raw.wav")
    out = os.path.join(out_dir, f"{i:02d}_{line['char']}.wav")
    sf.write(raw, audio, sr)
    shift(raw, out, c["pitch"], c["gain"], c.get("formant", "shifted"))
    if c.get("chorus"):  # a second, higher cell a hair behind = "lots of little cells"
        tmp = out + ".b.wav"
        shift(raw, tmp, c["pitch"] + 2.0, -7.0)
        a, _ = sf.read(out); b, _ = sf.read(tmp)
        d = int(0.03 * SR); b = np.concatenate([np.zeros(d), b])[: len(a)]
        sf.write(out, a + b, SR); os.remove(tmp)
    os.remove(raw)
    return out

def main(script_path, out_dir):
    os.makedirs(out_dir, exist_ok=True)
    lines = json.load(open(script_path))["lines"]
    pieces, timings, t = [], [], 0.25
    pieces.append(np.zeros(int(0.25 * SR)))
    for i, line in enumerate(lines):
        wav = render_line(line, out_dir, i)
        a, _ = sf.read(wav)
        dur = len(a) / SR
        timings.append({"i": i, "char": line["char"], "text": line["text"], "start": round(t, 3),
                        "end": round(t + dur, 3), "file": os.path.basename(wav)})
        gap = line.get("gap", 0.28)
        pieces += [a, np.zeros(int(gap * SR))]
        t += dur + gap
    full = np.concatenate(pieces)
    peak = np.max(np.abs(full)); full = full / peak * 0.89 if peak > 0 else full
    sf.write(os.path.join(out_dir, "dialogue.wav"), full, SR)
    json.dump(timings, open(os.path.join(out_dir, "timings.json"), "w"), indent=1)
    print(f"total {len(full) / SR:.2f}s")
    for x in timings:
        print(f"{x['start']:6.2f}-{x['end']:6.2f} {x['char']:10s} {x['text']}")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
