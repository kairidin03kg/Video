"""Render frames -> ffmpeg.  usage:
   python render.py preview 0.5 7 12 ...   (stills to out/preview)
   python render.py video [start end]       (out/video_noaudio.mp4)"""
import sys, os, subprocess
import numpy as np
import cairo
from engine import W, H, FPS, seg, ease_out, caption
from scenes import SCENES, DURATION

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
os.makedirs(OUT, exist_ok=True)

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
VIG = (1 - 0.38 * np.clip(r - 0.45, 0, 1) ** 1.6)[..., None].astype(np.float32)
rng = np.random.default_rng(0)
GRAIN = [rng.normal(0, 4.2, (H // 2, W // 2, 1)).astype(np.float32).repeat(2, 0).repeat(2, 1) for _ in range(6)]
CUTS = [10.0, 20.0, 30.0, 40.0]


def frame(t, i):
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(surf)
    for (a, b, fn) in SCENES:
        if a <= t < b or (fn is SCENES[-1][2] and t >= a):
            lt = t - a
            res = fn(ctx, lt) or {}
            break
    # top readability gradient
    g = cairo.LinearGradient(0, 0, 0, 620)
    g.add_color_stop_rgba(0, 0, 0, 0, 0.55)
    g.add_color_stop_rgba(1, 0, 0, 0, 0)
    ctx.set_source(g)
    ctx.rectangle(0, 0, W, 620)
    ctx.fill()
    for lines, ti, to, kw in res.get('caps', []):
        caption(ctx, lines, lt, ti, to, **kw)
    # black dips between scenes + end fade
    a = 0.0
    for c in CUTS:
        if c - 0.2 <= t < c:
            a = max(a, seg(t, c - 0.2, c))
        if c <= t < c + 0.17:
            a = max(a, 1 - seg(t, c, c + 0.17))
    a = max(a, seg(t, DURATION - 0.35, DURATION - 0.02))
    if a > 0:
        ctx.set_source_rgba(0, 0, 0, a)
        ctx.paint()
    surf.flush()
    buf = np.ndarray((H, W, 4), np.uint8, surf.get_data()).copy()
    img = buf[..., :3].astype(np.float32)
    fx = res.get('fx', {})
    if fx.get('vhs'):
        gray = img.mean(-1, keepdims=True)
        img = img * 0.45 + gray * 0.55
        img[..., 0] *= 1.12  # blue tint (BGR)
        img[:, 8:, 2] = img[:, :-8, 2]  # chroma shift (red)
        img[::3] *= 0.82
        band = int((t * 900) % H)
        img[band:band + 40] = img[band:band + 40] * 0.7 + 50
    img *= VIG
    img += GRAIN[i % 6]
    np.clip(img, 0, 255, out=img)
    buf[..., :3] = img.astype(np.uint8)
    return buf


def main():
    mode = sys.argv[1]
    if mode == 'preview':
        from PIL import Image
        for s in sys.argv[2:]:
            t = float(s)
            b = frame(t, int(t * FPS))
            Image.fromarray(b[..., [2, 1, 0]]).save(f'{OUT}/p_{t:05.2f}.jpg', quality=90)
        return
    t0 = float(sys.argv[2]) if len(sys.argv) > 2 else 0
    t1 = float(sys.argv[3]) if len(sys.argv) > 3 else DURATION
    name = sys.argv[4] if len(sys.argv) > 4 else 'video_noaudio.mp4'
    remap = os.environ.get('REMAP') == '1'
    if remap:
        from timemap import NEW, new_to_old
        t1 = min(t1, NEW[-1])
    n0, n1 = int(round(t0 * FPS)), int(round(t1 * FPS))
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', f'{W}x{H}',
                          '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17',
                          '-pix_fmt', 'yuv420p', f'{OUT}/{name}'], stdin=subprocess.PIPE)
    for i in range(n0, n1):
        tt = new_to_old(i / FPS) if remap else i / FPS
        p.stdin.write(frame(tt, i).tobytes())
        if i % 60 == 0:
            print(f'{i / FPS:.1f}s', flush=True)
    p.stdin.close()
    p.wait()


if __name__ == '__main__':
    main()
