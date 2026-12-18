"""Make a Chatterbox reference clip for a new character from a Kokoro voice.
python3 voice/make_ref.py <char> <kokoro_voice> [speed] [pitch_semitones]   -> voice/refs/<char>.wav"""
import os, subprocess, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
HERE = os.path.dirname(os.path.abspath(__file__))
TEXT = ("Oh, hello there! I didn't see you come in. Honestly, today has been a lot. "
        "But you know what? I think it's going to be a really good day.")
char, voice = sys.argv[1], sys.argv[2]
speed = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
pitch = float(sys.argv[4]) if len(sys.argv) > 4 else 0.0
k = Kokoro(os.path.join(HERE, "models/kokoro-v1.0.onnx"), os.path.join(HERE, "models/voices-v1.0.bin"))
a, sr = k.create(TEXT, voice=voice, speed=speed, lang="en-gb" if voice.startswith("b") else "en-us")
idx = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, idx[0] - 600): idx[-1] + 600]
out = os.path.join(HERE, "refs", f"{char}.wav"); tmp = out + ".tmp.wav"
sf.write(tmp, a, sr)
af = (f"rubberband=pitch={2 ** (pitch / 12):.5f}:formant=preserved," if pitch else "") + "loudnorm=I=-20"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-af", af, "-ar", "24000", out], check=True)
os.remove(tmp); print(out, round(len(a) / sr, 2), "s")
