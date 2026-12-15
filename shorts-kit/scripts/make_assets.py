"""Makes the sky HDRIs and the linen texture procedurally, as a stand-in for the Poly Haven files
(use it when dl.polyhaven.org cannot be reached). Same file names, so the kit code does not change.
  python3 scripts/make_assets.py           (writes public/sky/*.hdr and public/tex/rough_linen_*_1k.jpg)
The painted sky of the example covers the background, so these skies mostly give the environment light."""
import os, sys
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public")
W, H = 1024, 512


def write_hdr(path, rgb):
    """flat (non-RLE) Radiance RGBE file"""
    rgb = np.maximum(rgb.astype(np.float64), 0)
    m = rgb.max(axis=2)
    e = np.zeros_like(m, dtype=np.int32)
    mant, ex = np.frexp(m)
    ok = m > 1e-32
    e[ok] = ex[ok]
    scale = np.where(ok, mant * 256.0 / np.where(ok, m, 1), 0)
    out = np.zeros((*m.shape, 4), np.uint8)
    out[..., :3] = np.clip(rgb * scale[..., None], 0, 255).astype(np.uint8)
    out[..., 3] = np.where(ok, e + 128, 0).astype(np.uint8)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(b"#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n")
        f.write(f"-Y {rgb.shape[0]} +X {rgb.shape[1]}\n".encode())
        f.write(out.tobytes())


def noise(h, w, seed, octaves=5):
    rng = np.random.default_rng(seed)
    acc = np.zeros((h, w))
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        n = 4 * 2 ** o
        g = rng.random((n // 2 + 2, n + 2))
        img = Image.fromarray((g * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
        acc += amp * np.asarray(img, np.float64) / 255
        tot += amp
        amp *= 0.5
    return acc / tot


def sky(top, hor, ground, sun_dir, sun_col, sun_k, cloud_col, cover, seed):
    v = (np.arange(H) + 0.5) / H
    u = (np.arange(W) + 0.5) / W
    lat = (0.5 - v) * np.pi
    lon = (u - 0.5) * 2 * np.pi
    LON, LAT = np.meshgrid(lon, lat)
    d = np.stack([np.cos(LAT) * np.cos(LON), np.sin(LAT), np.cos(LAT) * np.sin(LON)], -1)
    y = d[..., 1]
    h = np.clip(y, 0, 1) ** 0.5
    c = np.array(hor) * (1 - h[..., None]) + np.array(top) * h[..., None]
    c = np.where((y < 0)[..., None], np.array(ground), c)
    n = noise(H, W, seed)
    m = np.clip((n - (1 - cover)) / 0.18, 0, 1) * np.clip(y / 0.15, 0, 1)
    c = c * (1 - m[..., None] * 0.85) + np.array(cloud_col) * m[..., None] * 0.85
    s = np.clip((d * np.array(sun_dir) / np.linalg.norm(sun_dir)).sum(-1), 0, 1)
    c = c + np.array(sun_col) * (0.6 * s ** 8 + 2.0 * s ** 64)[..., None]
    c = c + np.array(sun_col) * sun_k * (s > 0.9995)[..., None]
    return c


def linen():
    os.makedirs(os.path.join(ROOT, "tex"), exist_ok=True)
    N = 1024
    x = np.arange(N)
    X, Y = np.meshgrid(x, x)
    rng = np.random.default_rng(7)
    jitter = noise(N, N, 3, 4)
    wx = np.sin((X + 6 * jitter) * 2 * np.pi / 8)
    wy = np.sin((Y + 6 * jitter) * 2 * np.pi / 8)
    hgt = 0.5 * (wx * (np.sin(Y * 2 * np.pi / 16) > 0) + wy * (np.sin(Y * 2 * np.pi / 16) <= 0)) + 0.3 * (rng.random((N, N)) - 0.5)
    col = 0.78 + 0.06 * hgt + 0.08 * (noise(N, N, 11, 5) - 0.5)
    rgb = np.stack([col * 1.0, col * 0.95, col * 0.84], -1)
    Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8)).save(os.path.join(ROOT, "tex/rough_linen_col_1k.jpg"), quality=92)
    gy, gx = np.gradient(hgt)
    nrm = np.stack([-gx * 1.5, gy * 1.5, np.ones_like(gx)], -1)
    nrm /= np.linalg.norm(nrm, axis=-1, keepdims=True)
    Image.fromarray(((nrm * 0.5 + 0.5) * 255).astype(np.uint8)).save(os.path.join(ROOT, "tex/rough_linen_nor_1k.jpg"), quality=95)
    rough = 0.85 + 0.1 * (hgt - hgt.mean())
    Image.fromarray((np.clip(rough, 0, 1) * 255).astype(np.uint8)).save(os.path.join(ROOT, "tex/rough_linen_rough_1k.jpg"), quality=92)


if __name__ == "__main__":
    write_hdr(os.path.join(ROOT, "sky/kloppenheim_06_puresky_2k.hdr"),
              sky([0.18, 0.38, 0.95], [0.9, 0.95, 1.05], [0.35, 0.33, 0.3], [0.6, 0.55, 0.3], [1.0, 0.92, 0.8], 4000, [1.1, 1.1, 1.12], 0.35, 1))
    write_hdr(os.path.join(ROOT, "sky/rogland_moonlit_night_2k.hdr"),
              sky([0.02, 0.04, 0.14], [0.08, 0.13, 0.32], [0.02, 0.03, 0.06], [-0.9, 0.42, -0.3], [0.5, 0.6, 0.9], 300, [0.06, 0.08, 0.18], 0.4, 2))
    write_hdr(os.path.join(ROOT, "sky/spruit_sunrise_2k.hdr"),
              sky([0.25, 0.45, 0.9], [1.2, 0.9, 0.75], [0.3, 0.25, 0.22], [-0.2, 0.15, 0.97], [1.0, 0.75, 0.55], 3000, [1.15, 0.95, 0.9], 0.3, 3))
    linen()
    print("made", file=sys.stderr)
