#!/usr/bin/env python3
"""Разбор референсного ролика: склейки, длина шотов, контакт-листы, цвет/свет, громкость.

Использование:
    python3 analyze_reference.py VIDEO.mp4 OUT_DIR [--threshold 0.3]

Нужно: ffmpeg/ffprobe, numpy, pillow.
Результат в OUT_DIR:
    report.md        — сводка с цифрами (темп монтажа, яркость, контраст, насыщенность, виньетка, LUFS)
    cuts.txt         — тайм-коды склеек
    shots/sNNN.jpg   — кадр из середины каждого шота (с номером и тайм-кодом)
    sheetN.jpg       — контакт-листы 4x6 для просмотра
Транскрипт сюда не входит: используйте scripts/transcribe.py.
"""
import json
import os
import re
import statistics as st
import subprocess
import sys

import numpy as np
from PIL import Image


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def probe(path):
    r = run(["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", path])
    return json.loads(r.stdout)


def detect_cuts(path, thr):
    r = run(["ffmpeg", "-hide_banner", "-i", path, "-vf", f"select='gt(scene,{thr})',showinfo",
             "-an", "-f", "null", "-"])
    return [float(x) for x in re.findall(r"pts_time:([0-9.]+)", r.stderr)]


def loudness(path):
    r = run(["ffmpeg", "-hide_banner", "-i", path, "-vn", "-af", "ebur128=framelog=quiet", "-f", "null", "-"])
    i = re.search(r"I:\s+(-?[\d.]+) LUFS", r.stderr)
    lra = re.search(r"LRA:\s+([\d.]+) LU", r.stderr)
    return (float(i[1]) if i else None, float(lra[1]) if lra else None)


def frame_stats(fn):
    a = np.asarray(Image.open(fn).convert("RGB")).astype(np.float32) / 255
    a = a[30:, :]
    y = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    mx, mn = a.max(-1), a.min(-1)
    h, w = y.shape
    center = y[h // 3:2 * h // 3, w // 3:2 * w // 3].mean()
    corners = np.mean([y[:h // 8, :w // 8].mean(), y[:h // 8, -w // 8:].mean(),
                       y[-h // 8:, :w // 8].mean(), y[-h // 8:, -w // 8:].mean()])
    return dict(luma=y.mean(), contrast=y.std(), sat=((mx - mn) / (mx + 1e-6)).mean(),
                vignette=corners / max(center, 1e-6), warmth=a[..., 0].mean() - a[..., 2].mean())


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    path, out = sys.argv[1], sys.argv[2]
    thr = float(sys.argv[sys.argv.index("--threshold") + 1]) if "--threshold" in sys.argv else 0.3
    os.makedirs(os.path.join(out, "shots"), exist_ok=True)

    info = probe(path)
    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    dur = float(info["format"]["duration"])
    fps = v.get("r_frame_rate")

    cuts = detect_cuts(path, thr)
    open(os.path.join(out, "cuts.txt"), "w").write("\n".join(f"{c:.2f}" for c in cuts))
    bounds = [0.0] + cuts + [dur]
    shots = [b - a for a, b in zip(bounds, bounds[1:])]

    stats = []
    for i, (a, b) in enumerate(zip(bounds, bounds[1:])):
        t = (a + b) / 2
        fn = os.path.join(out, "shots", f"s{i:03d}.jpg")
        label = f"{i} {int(a // 60)}\\:{a % 60:04.1f}"
        run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", path, "-frames:v", "1", "-vf",
             f"scale=426:240,drawtext=text='{label}':x=5:y=5:fontsize=18:fontcolor=yellow:box=1:boxcolor=black@0.6", fn])
        if os.path.exists(fn):
            stats.append(frame_stats(fn))

    n = len(shots)
    for k in range((n + 23) // 24):
        run(["ffmpeg", "-v", "error", "-y", "-pattern_type", "glob", "-i", os.path.join(out, "shots", "s*.jpg"),
             "-vf", f"select='between(n,{k * 24},{k * 24 + 23})',tile=4x6", "-frames:v", "1", "-vsync", "0",
             os.path.join(out, f"sheet{k}.jpg")])

    lufs, lra = loudness(path)
    per_min = [sum(m * 60 <= c < (m + 1) * 60 for c in cuts) for m in range(int(dur // 60) + 1)]

    def agg(key):
        xs = [s[key] for s in stats]
        return f"{np.mean(xs):.3f} (min {np.min(xs):.3f} / max {np.max(xs):.3f})"

    buckets = [(0, 1), (1, 2), (2, 3), (3, 5), (5, 8), (8, 1e9)]
    lines = [
        f"# Разбор: {os.path.basename(path)}", "",
        f"- Длительность: {dur:.1f} c, {v['width']}x{v['height']}, fps {fps}",
        f"- Шотов: {n}, средний {st.mean(shots):.2f} c, медиана {st.median(shots):.2f} c, "
        f"мин {min(shots):.2f}, макс {max(shots):.2f}",
        "- Распределение длины шотов: " + ", ".join(
            f"{lo}-{hi if hi < 1e8 else '∞'}c: {sum(lo <= x < hi for x in shots)}" for lo, hi in buckets),
        "- Склеек по минутам: " + ", ".join(f"{i}′:{c}" for i, c in enumerate(per_min)),
        f"- Яркость (luma 0..1): {agg('luma')}",
        f"- Контраст (std luma): {agg('contrast')}",
        f"- Насыщенность: {agg('sat')}",
        f"- Виньетка (углы/центр, <1 = темнее по краям): {agg('vignette')}",
        f"- Теплота (R−B, >0 тёплый): {agg('warmth')}",
        f"- Громкость: {lufs} LUFS, LRA {lra} LU",
    ]
    open(os.path.join(out, "report.md"), "w").write("\n".join(lines) + "\n")
    print("\n".join(lines))


if __name__ == "__main__":
    main()
