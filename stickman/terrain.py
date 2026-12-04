"""Heightfield terrain renderer (voxel-space style, exact occlusion via cumulative minimum).

World: N x N cells, 1 cell = 1 unit (~1 m), heights in units. Camera looks horizontally along
`yaw` in the map plane; pitch is faked with the horizon row (classic voxel-space projection).
"""
import math

import numpy as np
from PIL import Image

N = 1024
SUMMIT_XY = (512.0, 640.0)


def _noise(n, grid, seed):
    rnd = np.random.default_rng(seed)
    g = rnd.random((grid, grid)).astype(np.float32)
    im = Image.fromarray(g, mode="F").resize((n, n), Image.BICUBIC)
    return np.asarray(im, dtype=np.float32)


def fbm(n, base=4, octaves=7, seed=0, gain=0.5):
    out = np.zeros((n, n), np.float32)
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        g = base * 2 ** o
        if g > n:
            break
        out += amp * _noise(n, g, seed + o * 17)
        tot += amp
        amp *= gain
    return out / tot


class Terrain:
    def __init__(self, seed=3, smooth=((494.0, 556.0, 46.0),)):
        n = N
        yy, xx = np.mgrid[0:n, 0:n].astype(np.float32)
        sx, sy = SUMMIT_XY
        dx, dy = xx - sx, yy - sy
        d = np.hypot(dx, dy)
        ang = np.arctan2(dy, dx)
        warp = fbm(n, 4, 4, seed + 3)
        # radial ridges / couloirs fanning out from the summit (fluted faces)
        warp2 = fbm(n, 16, 4, seed + 31)
        flute = np.abs(np.sin(7.0 * ang + 7.0 * warp + 5.0 * warp2 + d / 120.0))
        flute2 = np.abs(np.sin(19.0 * ang + 11.0 * warp + 6.0 * warp2))
        R, peak, cap = 430.0, 450.0, 30.0
        de = np.sqrt(d * d + cap * cap) - cap
        base = np.clip(1 - de / R, 0, 1) ** 1.12
        grow = np.clip(de / 160.0, 0, 1)
        main = peak * base * (1 - grow * (0.16 * (1 - flute) + 0.06 * (1 - flute2)))
        H = main
        peaks = [(230, 860, 300, 190), (800, 840, 320, 200), (90, 640, 230, 160), (950, 620, 250, 170),
                 (430, 980, 280, 170), (640, 990, 300, 180)]
        for px, py, ph, pr in peaks:
            dd = np.hypot(xx - px, yy - py)
            aa = np.arctan2(yy - py, xx - px)
            fl = np.abs(np.sin(6.0 * aa + 5.0 * warp))
            H = np.maximum(H, ph * np.clip(1 - dd / (pr * 1.6), 0, 1) ** 1.3 * (0.86 + 0.14 * fl))
        rg = (1 - np.abs(2 * fbm(n, 24, 5, seed + 61) - 1)) ** 2
        H += 14 * fbm(n, 8, 5, seed + 9) + 3 * fbm(n, 64, 3, seed + 19) + 34 * rg * np.clip(H / 250, 0, 1)
        for (qx, qy, qr) in smooth:  # smooth slope where the close-up happens
            x0, y0 = int(qx - 3 * qr), int(qy - 3 * qr)
            x1, y1 = int(qx + 3 * qr), int(qy + 3 * qr)
            crop = H[y0:y1, x0:x1].astype(np.float64)
            b = crop
            for _ in range(4):
                k = 21
                pad = np.pad(b, k // 2, mode="edge")
                cs = np.cumsum(np.cumsum(pad, 0), 1)
                cs = np.pad(cs, ((1, 0), (1, 0)))
                b = (cs[k:, k:] - cs[:-k, k:] - cs[k:, :-k] + cs[:-k, :-k]) / (k * k)
            m = np.exp(-((xx[y0:y1, x0:x1] - qx) ** 2 + (yy[y0:y1, x0:x1] - qy) ** 2) / (qr * qr))
            H[y0:y1, x0:x1] = crop * (1 - m) + b * m
        self.H = H.astype(np.float32)
        self.flute = flute.astype(np.float32)
        # shading
        gy_, gx_ = np.gradient(self.H)
        nz = 1.0 / np.sqrt(gx_ ** 2 + gy_ ** 2 + 1)
        nx, ny = -gx_ * nz, -gy_ * nz
        L = np.array([-0.62, -0.42, 0.66]); L /= np.linalg.norm(L)
        lam = np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1)
        slope = 1 - nz
        patch = fbm(n, 32, 5, seed + 77)
        crest = np.clip((self.flute - 0.6) / 0.3, 0, 1)
        steep = np.clip((slope - 0.12) / 0.3, 0, 1)
        patch2 = fbm(n, 96, 3, seed + 88)
        rock = np.clip(crest * steep * 1.2 + (patch - 0.55) * 2.0 * steep + (patch2 - 0.5) * 2.2 * steep, 0, 1)
        snow = 1 - rock * 0.9
        blur = np.asarray(Image.fromarray(self.H, "F").resize((64, 64), Image.BILINEAR).resize((n, n), Image.BILINEAR))
        cav = np.clip((self.H - blur) / 40 + 0.5, 0, 1)
        snow_col = np.array([204, 212, 234], np.float32)
        rock_col = np.array([46, 50, 64], np.float32)
        sh = (0.16 + 0.95 * lam) * (0.78 + 0.32 * cav)
        col = snow[..., None] * snow_col * sh[..., None] + (1 - snow[..., None]) * rock_col * (0.35 + 0.8 * lam[..., None])
        self.C = np.clip(col, 0, 255).astype(np.float32)
        # fine detail shading (tiled) for close-ups
        D = fbm(256, 8, 5, seed + 101) * 6 + fbm(256, 32, 3, seed + 120) * 1.4
        dgy, dgx = np.gradient(D)
        dnz = 1 / np.sqrt(dgx ** 2 + dgy ** 2 + 1)
        dl = np.clip(-dgx * dnz * L[0] - dgy * dnz * L[1] + dnz * L[2], 0, 1)
        self.D = (dl / dl.mean()).astype(np.float32)

    # ---------------------------------------------------------------- sampling
    def _bil(self, M, x, y, wrap=False):
        n = M.shape[0]
        if wrap:
            x = np.mod(x, n); y = np.mod(y, n)
            x0 = np.floor(x).astype(np.int32); y0 = np.floor(y).astype(np.int32)
            x1 = (x0 + 1) % n; y1 = (y0 + 1) % n
        else:
            x = np.clip(x, 0, n - 1.001); y = np.clip(y, 0, n - 1.001)
            x0 = x.astype(np.int32); y0 = y.astype(np.int32)
            x1 = x0 + 1; y1 = y0 + 1
        fx = (x - x0); fy = (y - y0)
        if M.ndim == 3:
            fx = fx[..., None]; fy = fy[..., None]
        a = M[y0, x0] * (1 - fx) + M[y0, x1] * fx
        b = M[y1, x0] * (1 - fx) + M[y1, x1] * fx
        return a * (1 - fy) + b * fy

    def height(self, x, y):
        return self._bil(self.H, np.asarray(x, np.float32), np.asarray(y, np.float32))

    # ---------------------------------------------------------------- rendering
    def render(self, cam, yaw, horizon, f, w=1080, h=1920, Z=900, znear=0.6, zfar=2600,
               fog_col=(22, 26, 44), fog_dist=1400.0, exposure=1.0, detail=1.0,
               valley=0.9, backdrop=None, backdrop_a=0.0):
        cx, cy, ch = cam
        zs = (znear * (zfar / znear) ** (np.arange(Z, dtype=np.float32) / (Z - 1))).astype(np.float32)
        fx, fy = math.cos(yaw), math.sin(yaw)
        rx, ry = fy, -fx  # screen-right in the map
        u = ((np.arange(w, dtype=np.float32) - w / 2) / f)
        px = cx + zs[:, None] * (fx + u[None, :] * rx)
        py = cy + zs[:, None] * (fy + u[None, :] * ry)
        hz = self._bil(self.H, px, py)
        sy = horizon + (ch - hz) / zs[:, None] * f
        cm = np.minimum.accumulate(sy, axis=0)
        rows = np.arange(h, dtype=np.float32)
        idx = np.empty((h, w), np.int32)
        for i in range(w):
            idx[:, i] = np.searchsorted(-cm[:, i], -rows, side="left")
        valid = idx < Z
        idc = np.minimum(idx, Z - 1)
        cols = np.arange(w)[None, :].repeat(h, 0)
        spx = px[idc, cols]; spy = py[idc, cols]
        col = self._bil(self.C, spx, spy)
        if detail > 0:
            ds = self._bil(self.D, spx * 5.0, spy * 5.0, wrap=True)
            near = np.clip(1 - zs[idc] / 60.0, 0, 1) * detail
            col = col * (1 + (ds - 1) * near * 0.55)[..., None]
        depth = zs[idc]
        fog = 1 - np.exp(-depth / fog_dist)
        sh = hz[idc, cols]
        fog = np.maximum(fog, np.clip(1 - sh / 110.0, 0, 1) ** 1.5 * valley)
        col = col * (1 - fog[..., None]) + np.array(fog_col, np.float32) * fog[..., None]
        col *= exposure
        # sky
        t = np.clip(rows / h, 0, 1)[:, None, None]
        sky = (np.array([4, 6, 16], np.float32) * (1 - t) + np.array([20, 24, 44], np.float32) * t)
        sky = sky * np.ones((1, w, 1), np.float32)
        if backdrop is not None and backdrop_a > 0:
            bimg, bmask = backdrop
            m = (bmask * backdrop_a)[..., None]
            sky = sky * (1 - m) + bimg * m
        img = np.where(valid[..., None], col, sky)
        depth = np.where(valid, depth, np.inf)
        self.last_h = np.where(valid, sh, -1.0)
        return np.clip(img, 0, 255).astype(np.uint8), depth

    def project(self, cam, yaw, horizon, f, pts, w=1080):
        """World points (x, y, z) -> screen (sx, sy, depth). depth<=0 means behind."""
        cx, cy, ch = cam
        fx, fy = math.cos(yaw), math.sin(yaw)
        rx, ry = fy, -fx
        out = []
        for x, y, z in pts:
            dx, dy = x - cx, y - cy
            d = dx * fx + dy * fy
            lat = dx * rx + dy * ry
            if d <= 0.05:
                out.append((0, 0, -1))
                continue
            out.append((w / 2 + lat / d * f, horizon + (ch - z) / d * f, d))
        return out
