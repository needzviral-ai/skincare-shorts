import os, subprocess, numpy as np, soundfile as sf
from PIL import Image, ImageDraw, ImageFont
import tts
SR = 24000; OUT = "../out/audition"
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
CELLS = "Ow! It stings! We're drying out down here!"
PATCH = "Excuse me, spot patch, coming through. I cover the spot, and stop her picking it."
opts = [
 ("SKIN CELLS A", "af_bella", 1.18, 2.0, CELLS, (240,150,170)),
 ("SKIN CELLS B", "af_sky",   1.20, 0.0, CELLS, (240,150,170)),
 ("SKIN CELLS C", "af_nova",  1.20, 2.0, CELLS, (240,150,170)),
 ("SPOT PATCH A", "af_bella", 0.98, 0.0, PATCH, (90,190,130)),
 ("SPOT PATCH B", "af_sarah", 0.98, 0.0, PATCH, (90,190,130)),
 ("SPOT PATCH C", "bf_emma",  0.97, 0.0, PATCH, (90,190,130)),
]
segs = []
for i,(name,v,sp,pitch,text,col) in enumerate(opts):
    lang = "en-gb" if v.startswith("b") else "en-us"
    a,_ = tts.kokoro().create(text, voice=v, speed=sp, lang=lang); a = tts.trim(a)
    raw = f"{OUT}/r{i}.wav"; w = f"{OUT}/o{i}.wav"; sf.write(raw, a, SR)
    af = (f"rubberband=pitch={2**(pitch/12):.5f}:formant=preserved," if pitch else "") + "anull"
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",raw,"-af",af,"-ar","24000",w],check=True)
    a,_ = sf.read(w); a = np.concatenate([np.zeros(int(.4*SR)), a, np.zeros(int(.6*SR))])
    sf.write(w, a/np.max(np.abs(a))*0.89, SR)
    im = Image.new('RGB',(1080,1920),(250,214,196)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((120,760,960,1160),50,fill=col,outline='black',width=12)
    d.text((540,960),name,font=F(96),fill='white',anchor='mm',stroke_width=8,stroke_fill='black')
    im.save(f"{OUT}/c{i}.png")
    subprocess.run(["ffmpeg","-y","-loglevel","error","-loop","1","-framerate","30","-i",f"{OUT}/c{i}.png","-i",w,
        "-af","loudnorm=I=-14:TP=-1.5","-ar","48000","-c:v","libx264","-pix_fmt","yuv420p","-c:a","aac","-shortest",f"{OUT}/seg{i}.mp4"],check=True)
    segs.append(f"seg{i}.mp4"); os.remove(raw)
open(f"{OUT}/list.txt","w").write("".join(f"file '{s}'\n" for s in segs))
subprocess.run(["ffmpeg","-y","-loglevel","error","-f","concat","-safe","0","-i",f"{OUT}/list.txt","-c:v","copy","-c:a","aac","-b:a","192k","-movflags","+faststart",f"{OUT}/voice_audition.mp4"],check=True)
