"""Post-process the Blender render of compound.py: upscale to 1080x1920, overlay captions,
day counter, hero glow + labels, final equations; synthesize audio and encode mp4.

usage: python3 post.py RENDER_DIR OUT.mp4 [--music path.wav]
"""
import glob
import json
import math
import os
import subprocess
import sys
import wave

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import audio  # noqa: E402

W, H, FPS = 1080, 1920, 30
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
GOLD = (255, 186, 70)
GREY = (150, 162, 185)
_f = {}


def font(sz):
    if sz not in _f:
        _f[sz] = ImageFont.truetype(FB, sz)
    return _f[sz]


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def env(t, a, b, fade=0.3):
    return clamp((t - a) / fade) * clamp((b - t) / fade)


CAPS = [
    (0.3, 2.6, ["TWO PEOPLE.", "SAME START."], (255, 255, 255)),
    (6.5, 10.0, ["AT FIRST,", "NOTHING CHANGES."], (255, 255, 255)),
    (10.2, 15.0, ["KEEP GOING..."], (255, 255, 255)),
    (15.2, 19.3, ["THEN EVERYTHING", "CHANGES."], GOLD),
]


def text(d, x, y, s, sz, fill, a=1.0, anchor="mm", stroke=6):
    if a <= 0:
        return
    col = tuple(int(c) for c in fill) + (int(255 * a),)
    d.text((x, y), s, font=font(sz), fill=col, anchor=anchor,
           stroke_width=stroke, stroke_fill=(0, 0, 0, int(200 * a)))


def glow(layer, x, y, r, col, a):
    if a <= 0 or r < 2:
        return
    g = Image.new("L", (int(r * 4), int(r * 4)), 0)
    gd = ImageDraw.Draw(g)
    gd.ellipse((r, r, 3 * r, 3 * r), fill=int(255 * a))
    g = g.filter(ImageFilter.GaussianBlur(r * 0.6))
    c = Image.new("RGBA", g.size, col + (255,))
    c.putalpha(g)
    layer.alpha_composite(c, (int(x - 2 * r), int(y - 2 * r)))


def overlay(t, m):
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    n = m["day"]
    dist = m["dist"]
    lab_a = env(t, 2.6, 19.6, 0.35)
    # hero glow markers: grow as the camera pulls out, so the tiny figures stay readable
    wide = clamp((dist - 14) / 30)
    for key, col, lab, mult in (("L", GOLD, "+1%", 1.01 ** n), ("R", GREY, "−1%", 0.99 ** n)):
        x, y = m[key][0] * W, m[key][1] * H
        glow(lay, x, y, 16 + 26 * wide, col, (0.25 + 0.55 * wide) * clamp((t - 2.4) / 0.4))
        if lab_a > 0:
            yy = y - 70 - 20 * wide
            text(d, x, yy, lab, 54, col, lab_a)
            text(d, x, yy + 52, "×%.2f" % mult, 34, (235, 235, 235), lab_a * 0.9, stroke=5)
    # day counter
    ca = env(t, 2.6, 19.8, 0.3)
    if ca > 0:
        text(d, W / 2, 190, "DAY %d" % int(round(n)), 96, (255, 255, 255), ca, stroke=8)
    # intro labels
    ia = env(t, 2.7, 6.4, 0.3)
    if ia > 0:
        text(d, W / 2, 1450, "1% BETTER EVERY DAY", 58, GOLD, ia)
        text(d, W / 2, 1530, "vs", 40, (220, 220, 220), ia)
        text(d, W / 2, 1600, "1% WORSE EVERY DAY", 58, GREY, ia)
    for a, b, lines, col in CAPS:
        ea = env(t, a, b, 0.3)
        for i, s in enumerate(lines):
            text(d, W / 2, 1480 + i * 92 - (len(lines) - 1) * 46, s, 78, col, ea, stroke=8)
    # finale equations
    fa = clamp((t - 20.0) / 0.5)
    if fa > 0:
        d.rounded_rectangle((70, 1280, W - 70, 1760), 40, fill=(0, 0, 0, int(150 * fa)))
        pop = 1 + 0.15 * math.exp(-(t - 20.0) * 6)
        text(d, W / 2, 1380, "1.01³⁶⁵ = 37.8", int(104 * pop), GOLD, fa, stroke=9)
        fb = clamp((t - 21.4) / 0.5)
        pop2 = 1 + 0.15 * math.exp(-max(0, t - 21.4) * 6)
        text(d, W / 2, 1530, "0.99³⁶⁵ = 0.03", int(104 * pop2), GREY, fb, stroke=9)
        fc = clamp((t - 23.0) / 0.5)
        text(d, W / 2, 1690, "SMALL STEPS. EVERY DAY.", 60, (255, 255, 255), fc)
    return lay


def make_audio(path, total, music=None):
    ev = [("whoosh", 2.55, dict(dur=0.5, vel=0.6)), ("pop", 6.5), ("pop", 10.2),
          ("whoosh", 14.9, dict(dur=0.6, vel=0.6)), ("boom", 19.4), ("bell", 20.0), ("thud", 21.4, dict(vel=0.6)),
          ("bell", 23.0, dict(vel=0.4))]
    if music:
        sys.path.insert(0, os.path.dirname(HERE))
        from story_split import load_wav
        buf = load_wav(music, total)
        buf = buf / (np.max(np.abs(buf)) + 1e-9) * 0.8
        sfx = np.zeros(len(buf))
        for e in ev:
            audio.add(sfx, audio.SFX[e[0]](**(e[2] if len(e) > 2 else {})), e[1], 0.45)
        out = buf + sfx[:, None]
        fo = int(1.5 * audio.SR)
        out[-fo:] *= np.linspace(1, 0, fo)[:, None]
        out = np.clip(out, -0.95, 0.95)
        with wave.open(path, "wb") as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(audio.SR)
            w.writeframes((out * 32767).astype(np.int16).tobytes())
        return path
    secs = [(0, 6.4, "sad"), (6.4, 15.0, "build"), (15.0, 19.4, "build"), (19.4, 25.0, "epic")]
    return audio.make(path, total, secs, ev)


def main():
    rd, outp = sys.argv[1], sys.argv[2]
    music = sys.argv[sys.argv.index("--music") + 1] if "--music" in sys.argv else None
    meta = {}
    for fn in glob.glob(os.path.join(rd, "meta_*.json")):
        meta.update({int(k): v for k, v in json.load(open(fn)).items()})
    frames = sorted(glob.glob(os.path.join(rd, "frames", "*.png")))
    total = len(frames) / FPS
    wav = outp[:-4] + ".wav"
    make_audio(wav, total, music)
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
           "-r", str(FPS), "-i", "-", "-i", wav, "-c:v", "libx264", "-preset", "slow", "-crf", "17",
           "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", outp]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for fp in frames:
        f = int(os.path.basename(fp)[:4])
        t = f / FPS
        im = Image.open(fp).convert("RGB").resize((W, H), Image.LANCZOS)
        # subtle bloom
        bl = im.resize((W // 8, H // 8), Image.BILINEAR).filter(ImageFilter.GaussianBlur(6)).resize((W, H), Image.BILINEAR)
        a = np.asarray(im, np.float32); b = np.asarray(bl, np.float32)
        a = 255 - (255 - a) * (255 - b * 0.35) / 255
        # fade in / out
        k = clamp(t / 0.4) * clamp((total - t) / 0.4)
        im = Image.fromarray(np.clip(a * k, 0, 255).astype(np.uint8)).convert("RGBA")
        if f in meta:
            im.alpha_composite(overlay(t, meta[f]))
        p.stdin.write(im.convert("RGB").tobytes())
    p.stdin.close(); p.wait()
    os.remove(wav)
    print("wrote", outp)


if __name__ == "__main__":
    main()
