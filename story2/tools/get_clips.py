# Download Pexels stock clips listed in list.csv (id,group,...) at 720p (falls back to 1080p, then downscales).
import csv, os, subprocess, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
LIST, OUT = sys.argv[1], sys.argv[2]
SKIP = ("halloween", "skull", "pumpkin")
VARIANTS = [f"hd_{w}_{h}_{fps}fps" for w, h in [(1280, 720), (1920, 1080)] for fps in (25, 30, 24, 60, 50)]
VARIANTS += [f"uhd_2560_1440_{f}fps" for f in (25, 30, 24)]

def get(row):
    vid, grp = row["id"], row["group"]
    out = f"{OUT}/{grp}_{vid}.mp4"
    if os.path.exists(out) or any(s in row["t"] for s in SKIP):
        return
    for v in VARIANTS:
        url = f"https://videos.pexels.com/video-files/{vid}/{vid}-{v}.mp4"
        tmp = out + ".src.mp4"
        r = subprocess.run(["curl", "-sf", "-m", "180", "-o", tmp, url])
        if r.returncode != 0 or not os.path.exists(tmp) or os.path.getsize(tmp) < 100000:
            if os.path.exists(tmp): os.remove(tmp)
            continue
        # normalize: 1280x720, 25 fps, no audio, max 40 s
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-t", "40", "-an", "-vf",
                        "scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,fps=25,format=yuv420p",
                        "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", out], check=False)
        os.remove(tmp)
        print("ok", out, v, flush=True)
        return
    print("miss", vid, flush=True)

rows = list(csv.DictReader(open(LIST)))
with ThreadPoolExecutor(4) as ex:
    list(ex.map(get, rows))
