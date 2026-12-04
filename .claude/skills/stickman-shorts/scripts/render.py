#!/usr/bin/env python3
"""Stickman "mindset race" Shorts renderer.

Renders a vertical 1080x1920 @ 30 fps MP4 (H.264 + AAC) from a JSON scenario:
three stacked lanes (e.g. MOTIVATION / DISCIPLINE / OBSESSION), stick figures
doing reps, live counters, typewriter inner-voice captions, "N DAYS LATER"
cards, weather/atmosphere layers, glow, grain and a synthesized sound bed.

Usage:
    python3 render.py scenario.json out.mp4 [--preview] [--workers N]
"""
import argparse, json, math, os, random, struct, subprocess, sys, wave
from functools import lru_cache
from multiprocessing import Pool

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 1080, 1920, 30
SS = 2  # supersampling for the figures (anti-aliased strokes)
HERE = os.path.dirname(os.path.abspath(__file__))
FONT_PATH = os.path.join(HERE, "..", "assets", "Oswald.ttf")
RED = (232, 44, 56)
WHITE = (245, 245, 245)
GREY = (150, 150, 155)

# ----------------------------------------------------------------- helpers

@lru_cache(maxsize=64)
def font(size, weight="Bold"):
    f = ImageFont.truetype(FONT_PATH, size)
    try:
        f.set_variation_by_name(weight)
    except Exception:
        pass
    return f


def ease(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def lerp(a, b, t):
    return a + (b - a) * t


def lerp_pose(p, q, t):
    return {k: (lerp(p[k][0], q[k][0], t), lerp(p[k][1], q[k][1], t)) for k in p}


def parse_rich(text):
    """'I'LL START *TOMORROW*.' -> [(\"I'LL START \", white), ('TOMORROW', red), ('.', white)]"""
    out, red = [], False
    for i, part in enumerate(text.split("*")):
        if part:
            out.append((part, RED if i % 2 else WHITE))
    return out


def draw_rich(draw, xy, text, size, anchor="mm", max_chars=None, alpha=255, weight="Bold"):
    f = font(size, weight)
    parts = parse_rich(text)
    if max_chars is not None:
        left, cut = max_chars, []
        for s, c in parts:
            if left <= 0:
                break
            cut.append((s[:left], c))
            left -= len(s)
        shown = cut
    else:
        shown = parts
    full_w = sum(draw.textlength(s, font=f) for s, _ in parts)
    x, y = xy
    if anchor[0] == "m":
        x -= full_w / 2
    elif anchor[0] == "r":
        x -= full_w
    for s, c in shown:
        draw.text((x, y), s, font=f, fill=c + (alpha,), anchor="l" + anchor[1])
        x += draw.textlength(s, font=f)


# ------------------------------------------------------------------- poses
# Local lane coordinates: origin on the floor, y negative = up. 1x pixels.
JOINTS = ["head", "neck", "hip", "knL", "ftL", "knR", "ftR", "elL", "hdL", "elR", "hdR"]
ARM = 72.0


def pose_pushup(h):
    hx, fx = 95.0, -175.0
    sh = (hx, -h)
    ft = (fx, 0.0)
    ux, uy = sh[0] - ft[0], sh[1] - ft[1]
    n = math.hypot(ux, uy)
    ux, uy = ux / n, uy / n
    hip = (lerp(ft[0], sh[0], 0.47), lerp(ft[1], sh[1], 0.47) + 2)
    kn = (lerp(ft[0], sh[0], 0.24), lerp(ft[1], sh[1], 0.24))
    d = math.sqrt(max(ARM ** 2 - (h / 2) ** 2, 0.0))
    return {
        "head": (sh[0] + ux * 30 + 6, sh[1] + uy * 30 - 10),
        "neck": sh, "hip": hip,
        "knL": kn, "ftL": ft, "knR": (kn[0] + 6, kn[1]), "ftR": (ft[0] + 8, 0.0),
        "elL": (hx - d, -h / 2), "hdL": (hx, 0.0),
        "elR": (hx - d + 7, -h / 2 - 2), "hdR": (hx + 8, 0.0),
    }


def pose_stand(t=0.0):
    b = math.sin(t * 2.4) * 2.5
    return {
        "head": (0, -240 + b), "neck": (0, -206 + b), "hip": (0, -112),
        "knL": (-14, -56), "ftL": (-28, 0), "knR": (14, -56), "ftR": (28, 0),
        "elL": (-50, -160 + b), "hdL": (-22, -118), "elR": (50, -160 + b), "hdR": (22, -118),
    }


def pose_sit_phone(t=0.0):
    b = math.sin(t * 1.7) * 1.5
    return {
        "head": (30, -140 + b), "neck": (6, -112 + b), "hip": (-6, -22),
        "knL": (-56, -34), "ftL": (18, -8), "knR": (44, -36), "ftR": (-22, -8),
        "elL": (-4, -60), "hdL": (40, -82 + b), "elR": (22, -58), "hdR": (46, -84 + b),
    }


def pose_lie():
    return {
        "head": (126, -24), "neck": (92, -16), "hip": (-40, -10),
        "knL": (-108, -6), "ftL": (-175, 0), "knR": (-102, -6), "ftR": (-168, 0),
        "elL": (70, -8), "hdL": (118, -4), "elR": (60, -6), "hdR": (108, -2),
    }


H_TOP, H_LOW = 138.0, 40.0


def pushup_h(p):
    # p in reps. Up phase faster than the lowering phase -> feels powerful.
    f = p % 1.0
    if f < 0.6:   # lowering
        k = ease(f / 0.6)
        return lerp(H_TOP, H_LOW, k)
    k = ease((f - 0.6) / 0.4)
    return lerp(H_LOW, H_TOP, k)


def action_pose(a, local, t_abs):
    kind = a["do"]
    if kind == "pushup":
        return pose_pushup(pushup_h(local * a.get("rate", 1.0)))
    if kind == "hold":  # struggling at mid-height, trembling
        h = 78 + math.sin(local * 38) * 3 + math.sin(local * 17) * 2 - min(local, 1.5) * 10
        return pose_pushup(h)
    if kind == "lie":
        return pose_lie()
    if kind == "stand":
        return pose_stand(t_abs)
    if kind == "sit_phone":
        return pose_sit_phone(t_abs)
    raise ValueError(kind)


def lane_state(lane, t):
    """Return (pose, reps_done, phone_on) for lane at scene time t."""
    acts = lane["actions"]
    k = 0
    for i, a in enumerate(acts):
        if t >= a["t"]:
            k = i
    a = acts[k]
    end = acts[k + 1]["t"] if k + 1 < len(acts) else 1e9
    local = t - a["t"]
    pose = action_pose(a, local, t)
    blend = 0.45
    if k > 0 and local < blend:
        prev = acts[k - 1]
        prev_pose = action_pose(prev, a["t"] - prev["t"], a["t"])
        pose = lerp_pose(prev_pose, pose, ease(local / blend))
    reps = 0
    for i, b in enumerate(acts):
        if b["do"] != "pushup" or t < b["t"]:
            continue
        b_end = acts[i + 1]["t"] if i + 1 < len(acts) else 1e9
        reps += int((min(t, b_end) - b["t"]) * b.get("rate", 1.0))
    return pose, reps, a["do"] == "sit_phone"


# --------------------------------------------------------------- background

LANE_TOP, LANE_H, LANE_GAP = 470, 400, 10
FLOOR_OFF = 340
FIG_X = 450
CAP_X = 600


def lane_top(i):
    return LANE_TOP + i * (LANE_H + LANE_GAP)


@lru_cache(maxsize=4)
def base_background(n_lanes):
    y = np.linspace(0, 1, H)[:, None]
    x = np.linspace(-1, 1, W)[None, :]
    g = 14 - 6 * y + 0 * x
    vign = 1 - 0.45 * (x ** 2) - 0.25 * ((y - 0.5) * 2) ** 2
    img = np.repeat((g * vign)[:, :, None], 3, axis=2)
    img[..., 2] += 2
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
    # warm lamp cones per lane
    glow = Image.new("RGB", (W, H), 0)
    gd = ImageDraw.Draw(glow)
    for i in range(n_lanes):
        top = lane_top(i)
        for lx in (230, 760):
            gd.polygon([(lx - 18, top + 20), (lx + 18, top + 20), (lx + 150, top + FLOOR_OFF), (lx - 150, top + FLOOR_OFF)], fill=(70, 44, 18))
            gd.ellipse([lx - 210, top + FLOOR_OFF - 30, lx + 210, top + FLOOR_OFF + 30], fill=(60, 36, 14))
    glow = glow.filter(ImageFilter.GaussianBlur(40))
    arr = np.asarray(im).astype(np.int16) + np.asarray(glow).astype(np.int16)
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(im)
    for i in range(n_lanes):
        top = lane_top(i)
        d.rectangle([28, top, W - 28, top + LANE_H], outline=(52, 52, 58), width=2)
        d.line([(28, top + FLOOR_OFF), (W - 28, top + FLOOR_OFF)], fill=(92, 92, 98), width=4)
        for lx in (230, 760):  # lamp fixtures
            d.rectangle([lx - 20, top + 12, lx + 20, top + 20], fill=(120, 100, 70))
        # floor texture
        rnd = random.Random(i)
        for _ in range(26):
            fx = rnd.randint(40, W - 40)
            d.line([(fx, top + FLOOR_OFF + 10), (fx + rnd.randint(10, 40), top + FLOOR_OFF + 10)], fill=(40, 40, 44), width=2)
    return im


@lru_cache(maxsize=1)
def grain_frames():
    rng = np.random.default_rng(7)
    return [rng.normal(0, 3.0, (H // 2, W // 2)).astype(np.float32) for _ in range(6)]


def draw_rain(d, t, strength=1.0):
    rng = random.Random(42)
    for _ in range(int(170 * strength)):
        x0, y0, sp = rng.random() * W, rng.random() * H, 1600 + rng.random() * 900
        y = (y0 + t * sp) % (H + 200) - 100
        x = (x0 - (y - y0) * 0.12) % W
        c = 70 + rng.randint(0, 50)
        d.line([(x, y), (x - 4, y + 34)], fill=(c, c, c + 10), width=2)


def draw_stars(d, t):
    rng = random.Random(9)
    for _ in range(260):
        x, y, ph = rng.random() * W, rng.random() * H, rng.random() * 6.28
        b = int(90 + 110 * (0.5 + 0.5 * math.sin(t * 2.2 + ph)))
        r = 1 if rng.random() < 0.8 else 2
        d.ellipse([x - r, y - r, x + r, y + r], fill=(b, b, b))
    rng = random.Random(10)
    for _ in range(40):  # rising embers
        x0, y0, sp = rng.random() * W, rng.random() * H, 40 + rng.random() * 70
        y = (y0 - t * sp) % H
        x = x0 + math.sin(t * 1.3 + y0) * 12
        d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(255, 120, 50))


# ------------------------------------------------------------------ figures

BONES = [("neck", "hip"), ("hip", "knL"), ("knL", "ftL"), ("hip", "knR"), ("knR", "ftR")]
ARMS = [("neck", "elL"), ("elL", "hdL"), ("neck", "elR"), ("elR", "hdR")]


def draw_figure(d, pose, ox, oy, arm_color, width=13, alpha=255):
    def P(k):
        return ((ox + pose[k][0]) * SS, (oy + pose[k][1]) * SS)

    w = int(width * SS)
    body = WHITE + (alpha,)
    arm = arm_color + (alpha,)
    for bones, col in ((BONES, body), (ARMS, arm)):
        for a, b in bones:
            d.line([P(a), P(b)], fill=col, width=w)
            for p in (P(a), P(b)):
                d.ellipse([p[0] - w / 2, p[1] - w / 2, p[0] + w / 2, p[1] + w / 2], fill=col)
    hx, hy = P("head")
    r = 25 * SS
    d.ellipse([hx - r, hy - r, hx + r, hy + r], fill=body)


# ----------------------------------------------------------------- timeline

def build_timeline(sc):
    segs, t = [], 0.0
    for s in sc["scenes"]:
        segs.append((t, t + s["duration"], s))
        t += s["duration"]
    return segs, t


def scene_at(segs, t):
    for a, b, s in segs:
        if a <= t < b:
            return s, t - a
    a, b, s = segs[-1]
    return s, b - a - 1e-6


def fmt(n):
    return f"{n:,}"


def render_frame(args):
    sc, fi = args
    segs, total = build_timeline(sc)
    t = fi / FPS
    s, lt = scene_at(segs, t)

    if s["type"] == "card":
        im = Image.new("RGB", (W, H), (6, 6, 7))
        d = ImageDraw.Draw(im, "RGBA")
        k = ease(lt / 0.35) * (1 - ease((lt - s["duration"] + 0.3) / 0.3))
        a = int(255 * k)
        draw_rich(d, (W / 2, H / 2 - 10), s["text"], 92, alpha=a)
        wline = 340 * ease(lt / 0.8)
        d.line([(W / 2 - wline, H / 2 + 70), (W / 2 + wline, H / 2 + 70)], fill=(200, 200, 200, a // 2), width=3)
        return np.asarray(im).tobytes()

    lanes = s["lanes"]
    im = base_background(len(lanes)).copy()
    d = ImageDraw.Draw(im, "RGBA")
    fx = s.get("fx", [])
    if "stars" in fx:
        draw_stars(d, t)
    if "rain" in fx:
        draw_rain(d, t)

    # figures (supersampled layer)
    fig = Image.new("RGBA", (W * SS, H * SS), (0, 0, 0, 0))
    fd = ImageDraw.Draw(fig)
    red_layer = Image.new("RGBA", (W // 4, H // 4), (0, 0, 0, 0))
    rd = ImageDraw.Draw(red_layer)
    states = []
    for i, ln in enumerate(lanes):
        pose, reps, phone = lane_state(ln, lt)
        states.append((reps, phone))
        oy = lane_top(i) + FLOOR_OFF - 7
        arm = RED if ln.get("arms") == "red" else WHITE
        width = 13 + ln.get("bulk", 0)
        draw_figure(fd, pose, FIG_X, oy, arm, width=width, alpha=int(255 * ln.get("opacity", 1.0)))
        g = ln.get("glow", 0)
        if g > 0:
            pts = [((FIG_X + pose[k][0]) / 4, (oy + pose[k][1]) / 4) for k in ("neck", "elL", "hdL", "elR", "hdR")]
            pulse = 0.75 + 0.25 * math.sin(t * 6)
            rd.line(pts[:3], fill=(255, 30, 40, int(200 * g * pulse)), width=9)
            rd.line([pts[0], pts[3], pts[4]], fill=(255, 30, 40, int(200 * g * pulse)), width=9)
        if phone:
            px, py = FIG_X + pose["hdL"][0] + 6, oy + pose["hdL"][1] - 4
            fd.rounded_rectangle([(px - 9) * SS, (py - 15) * SS, (px + 9) * SS, (py + 15) * SS], radius=4 * SS, fill=(200, 225, 255, 255))
            rd.ellipse([(px - 40) / 4, (py - 40) / 4, (px + 40) / 4, (py + 40) / 4], fill=(120, 170, 255, 120))
    fig = fig.resize((W, H), Image.LANCZOS)
    # glow: blur a low-res copy of the white figures + the red/blue light layer
    small = fig.resize((W // 4, H // 4), Image.BILINEAR)
    halo = Image.alpha_composite(small, red_layer).filter(ImageFilter.GaussianBlur(7))
    halo = halo.resize((W, H), Image.BILINEAR)
    arr = np.asarray(im).astype(np.float32)
    h_arr = np.asarray(halo).astype(np.float32)
    arr += h_arr[..., :3] * (h_arr[..., 3:4] / 255.0) * 0.55
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    im.paste(fig, (0, 0), fig)
    d = ImageDraw.Draw(im, "RGBA")

    outro = s.get("outro")
    in_outro = outro is not None and lt >= outro["t"]
    ok = ease((lt - outro["t"]) / 0.5) if in_outro else 0.0

    # lane UI: label + counter + captions
    for i, ln in enumerate(lanes):
        top = lane_top(i)
        reps, _ = states[i]
        col = RED if ln.get("label_color") == "red" else (205, 205, 210)
        d.text((56, top + 26), ln["label"], font=font(38), fill=col)
        n = ln.get("base", 0) + reps
        # pop when the counter ticks
        _, prev_reps, _ = lane_state(ln, max(0.0, lt - 0.2))
        pop = 1.0 if reps != prev_reps else 0.0
        size = int(72 + 10 * pop)
        ncol = RED if ln.get("label_color") == "red" else WHITE
        d.text((W - 56, top + 20), fmt(n), font=font(size), fill=ncol, anchor="ra")
        d.text((W - 56, top + 20 + size + 8), ln.get("unit", "REPS"), font=font(24, "Regular"), fill=GREY, anchor="ra")
        for c in ln.get("captions", []):
            ct = lt - c["t"]
            dur = c.get("dur", 2.6)
            if 0 <= ct < dur:
                chars = int(ct * 28)
                a = int(255 * (1 - ease((ct - dur + 0.35) / 0.35)))
                draw_rich(d, (CAP_X, top + 140), c["text"], 44, max_chars=chars, alpha=a)

    # header
    if in_outro:
        d.rectangle([0, 0, W, H], fill=(0, 0, 0, int(235 * ok)))
    hdr_a = int(255 * (1 - ok))
    if hdr_a > 0:
        draw_rich(d, (W / 2, 170), s["header"], 150, alpha=hdr_a)
        if s.get("subheader"):
            draw_rich(d, (W / 2, 320), s["subheader"], 58, alpha=hdr_a)
    if in_outro:
        y = H / 2 - 40 + 30 * (1 - ok)
        draw_rich(d, (W / 2, y), outro["text"], 112, alpha=int(255 * ok))
        if outro.get("sub"):
            draw_rich(d, (W / 2, y + 130), outro["sub"], 48, alpha=int(255 * ease((lt - outro["t"] - 0.6) / 0.5)), weight="Regular")

    # camera: slow push-in per scene
    z = 1.0 + 0.035 * (lt / s["duration"])
    if z > 1.001:
        cw, ch = W / z, H / z
        im = im.crop(((W - cw) / 2, (H - ch) / 2, (W + cw) / 2, (H + ch) / 2)).resize((W, H), Image.BICUBIC)

    arr = np.asarray(im).astype(np.float32)
    gr = grain_frames()[fi % 6]
    arr += np.repeat(np.repeat(gr, 2, 0), 2, 1)[..., None]
    fade_in = ease(lt / 0.2) if s.get("fade_in", True) and fi > 0 else 1.0
    arr *= fade_in
    return np.clip(arr, 0, 255).astype(np.uint8).tobytes()


# -------------------------------------------------------------------- audio

SR = 48000


def synth_audio(sc, total, path, sfx_only=False):
    """sfx_only=True: no drone/heartbeat bed (used when a music track is given)."""
    n = int(total * SR)
    tt = np.arange(n) / SR
    rng = np.random.default_rng(1)
    out = np.zeros(n, np.float32)
    # dark drone: two detuned low sines + slow swell
    lfo = 0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * tt)
    out += 0.11 * lfo * (np.sin(2 * np.pi * 55 * tt) + 0.6 * np.sin(2 * np.pi * 82.4 * tt + 0.3) + 0.3 * np.sin(2 * np.pi * 110.3 * tt))
    pad = np.sin(2 * np.pi * 220 * tt) * 0.02 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.11 * tt))
    out += pad
    if sfx_only:
        out[:] = 0

    def add(sig, at):
        i = int(at * SR)
        if i >= n:
            return
        j = min(n, i + len(sig))
        out[i:j] += sig[: j - i]

    def boom(dur=1.2, f0=70):
        k = np.arange(int(dur * SR)) / SR
        f = f0 * np.exp(-k * 2.5)
        return 0.7 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-k * 3.0)

    def whoosh(dur=0.9):
        k = np.arange(int(dur * SR)) / SR
        nz = rng.normal(0, 1, len(k)).astype(np.float32)
        nz = np.convolve(nz, np.ones(24) / 24, mode="same")
        env = np.sin(np.pi * k / dur) ** 2
        return 0.5 * nz * env

    def tick(f=1800, dur=0.03, amp=0.12):
        k = np.arange(int(dur * SR)) / SR
        return amp * np.sin(2 * np.pi * f * k) * np.exp(-k * 160)

    def heartbeat():
        k = np.arange(int(0.5 * SR)) / SR
        b = np.sin(2 * np.pi * 50 * k) * np.exp(-k * 18)
        return 0.55 * (b + np.concatenate([np.zeros(int(0.18 * SR)), b[: len(k) - int(0.18 * SR)] * 0.7]))

    segs, _ = build_timeline(sc)
    for a, b, s in segs:
        if s["type"] == "card":
            add(whoosh(), a - 0.2)
            add(boom(1.4, 60), a + 0.05)
            continue
        add(boom(0.9, 80), a)
        if "rain" in s.get("fx", []):
            k = int((b - a) * SR)
            nz = rng.normal(0, 1, k).astype(np.float32)
            nz = nz - np.convolve(nz, np.ones(6) / 6, mode="same")
            add(0.06 * nz, a)
        beat = 60 / s.get("bpm", 70)
        x = a
        while x < b - 0.3 and not sfx_only:
            add(heartbeat(), x)
            x += beat
        for ln in s["lanes"]:
            for c in ln.get("captions", []):
                txt = c["text"].replace("*", "")
                for ci in range(len(txt)):
                    if txt[ci] != " ":
                        add(tick(2200 + (ci % 3) * 200, 0.025, 0.05), a + c["t"] + ci / 28)
            # rep ticks only for the highlighted lane
            if ln.get("tick"):
                prev = 0
                for f in range(int((b - a) * FPS)):
                    _, r, _ = lane_state(ln, f / FPS)
                    if r != prev:
                        add(tick(900, 0.05, 0.10), a + f / FPS)
                        prev = r
        if s.get("outro"):
            add(boom(2.2, 45), a + s["outro"]["t"])
    out = out / max(1e-6, np.max(np.abs(out))) * 0.85
    st = np.stack([out, out], 1)
    pcm = (st * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def build_soundtrack(sc, total, out_wav, music=None, music_start=0.0, music_vol=1.0, sfx_vol=0.45):
    """Synth SFX; if a music file (audio or video) is given, mix it underneath.
    Music is trimmed to the video length, faded out over the last 1.5 s, and the
    mix is loudness-normalised to -14 LUFS (YouTube reference level)."""
    if not music:
        synth_audio(sc, total, out_wav)
        return
    sfx = out_wav + ".sfx.wav"
    synth_audio(sc, total, sfx, sfx_only=True)
    fo = max(0.0, total - 1.5)
    flt = (f"[0:a]atrim=start={music_start}:duration={total},asetpts=PTS-STARTPTS,aresample={SR},"
           f"afade=t=out:st={fo}:d=1.5,volume={music_vol}[m];"
           f"[1:a]volume={sfx_vol}[s];[m][s]amix=inputs=2:normalize=0:duration=first,"
           f"loudnorm=I=-14:TP=-1.5:LRA=11,aresample={SR}[o]")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", music, "-i", sfx, "-filter_complex", flt,
                    "-map", "[o]", "-ac", "2", "-t", str(total), out_wav], check=True)
    os.remove(sfx)


# --------------------------------------------------------------------- main

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("scenario")
    ap.add_argument("out")
    ap.add_argument("--workers", type=int, default=os.cpu_count())
    ap.add_argument("--preview", type=float, nargs="*", help="only write PNG stills at these seconds")
    ap.add_argument("--music", help="music file (mp3/wav/m4a or a video whose audio to use)")
    ap.add_argument("--music-start", type=float, default=0.0, help="start offset inside the music, seconds")
    ap.add_argument("--music-vol", type=float, default=1.0)
    ap.add_argument("--sfx-vol", type=float, default=0.45, help="level of ticks/booms over the music (0 = music only)")
    ap.add_argument("--audio-only", metavar="VIDEO", help="don't re-render: put the new soundtrack on this rendered video")
    a = ap.parse_args()
    sc = json.load(open(a.scenario))
    segs, total = build_timeline(sc)
    if a.preview is not None:
        for sec in a.preview:
            fi = int(sec * FPS)
            Image.frombytes("RGB", (W, H), render_frame((sc, fi))).save(f"{a.out}_{sec:05.1f}.png")
        return
    nframes = int(total * FPS)
    wav = a.out + ".wav"
    build_soundtrack(sc, total, wav, a.music, a.music_start, a.music_vol, a.sfx_vol)
    if a.audio_only:
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", a.audio_only, "-i", wav, "-map", "0:v", "-map", "1:a",
                        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", a.out], check=True)
        os.remove(wav)
        print(a.out)
        return
    ff = subprocess.Popen([
        "ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
        "-i", wav, "-c:v", "libx264", "-preset", "slow", "-crf", "21", "-pix_fmt", "yuv420p", "-profile:v", "high",
        "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", a.out,
    ], stdin=subprocess.PIPE)
    with Pool(a.workers) as pool:
        for i, buf in enumerate(pool.imap(render_frame, ((sc, f) for f in range(nframes)), chunksize=4)):
            ff.stdin.write(buf)
            if i % 150 == 0:
                print(f"frame {i}/{nframes}", file=sys.stderr, flush=True)
    ff.stdin.close()
    ff.wait()
    os.remove(wav)
    print(a.out)


if __name__ == "__main__":
    main()
