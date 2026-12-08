#!/usr/bin/env python3
"""Analyze a video: contact sheets, cut rhythm, loudness and a timed transcript.

Usage:
  python3 analyze_video.py <video.mp4 | Google Drive link> <out_dir> [--model small]

Writes into out_dir:
  sheet_XX.jpg      frame contact sheets (one frame every 10 s, 4x3 grid)
  transcript.txt    "m:ss text" lines (local faster-whisper, no API key)
  stats.json        duration, cuts, mean/median shot length, cuts per minute,
                    loudness (LUFS), words per minute
"""
import argparse, json, os, re, statistics, subprocess, sys, urllib.request


def sh(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def fetch(src, out_dir):
    m = re.search(r"/d/([\w-]+)|id=([\w-]+)", src)
    if os.path.exists(src) or not m:
        return src
    fid = m.group(1) or m.group(2)
    dst = os.path.join(out_dir, "source.mp4")
    url = f"https://drive.usercontent.google.com/download?id={fid}&export=download&confirm=t"
    print("downloading", url)
    urllib.request.urlretrieve(url, dst)
    return dst


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("out")
    ap.add_argument("--model", default="small")
    ap.add_argument("--no-transcript", action="store_true")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    video = fetch(a.src, a.out)

    dur = float(sh(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                    "-of", "csv=p=0", video]).stdout.strip())

    sh(["ffmpeg", "-v", "error", "-y", "-i", video, "-vf",
        "fps=1/10,scale=480:-1,tile=4x3", os.path.join(a.out, "sheet_%02d.jpg")])

    log = sh(["ffmpeg", "-i", video, "-vf",
              "scale=320:-1,select='gt(scene,0.25)',showinfo", "-f", "null", "-"]).stderr
    cuts = [float(x) for x in re.findall(r"pts_time:([0-9.]+)", log)]
    shots = [b - a for a, b in zip([0.0] + cuts, cuts + [dur])]

    loud = sh(["ffmpeg", "-i", video, "-af", "ebur128", "-f", "null", "-"]).stderr
    lufs = re.findall(r"I:\s+(-?[0-9.]+) LUFS", loud)

    words = 0
    if not a.no_transcript:
        import numpy as np
        from faster_whisper import WhisperModel
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-f", "s16le",
                              "-ac", "1", "-ar", "16000", "-"], capture_output=True).stdout
        audio = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
        model = WhisperModel(a.model, device="cpu", compute_type="int8")
        segs, _ = model.transcribe(audio)
        with open(os.path.join(a.out, "transcript.txt"), "w") as f:
            for s in segs:
                t = s.text.strip()
                words += len(t.split())
                f.write(f"{int(s.start)//60}:{int(s.start)%60:02d} {t}\n")

    stats = {
        "duration_s": round(dur, 1),
        "cuts": len(cuts),
        "mean_shot_s": round(statistics.mean(shots), 2) if shots else None,
        "median_shot_s": round(statistics.median(shots), 2) if shots else None,
        "cuts_per_minute": [sum(1 for c in cuts if m * 60 <= c < (m + 1) * 60)
                            for m in range(int(dur // 60) + 1)],
        "integrated_lufs": float(lufs[-1]) if lufs else None,
        "words_per_minute": round(words / (dur / 60), 1) if words else None,
    }
    json.dump(stats, open(os.path.join(a.out, "stats.json"), "w"), indent=2)
    print(json.dumps(stats, indent=2))


if __name__ == "__main__":
    sys.exit(main())
