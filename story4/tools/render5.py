# v5 render (story 4): estate/vineyard/garden footage groups added.
# v4 render (story 3): same as v3 + scene moods for this story + final 2-pass encode capped under 400 MB.
# v3 render (competitor style): real stock footage shots of 8-12 s with hard cuts,
# short-phrase subtitles in a black box at the bottom, narration on top.
# usage: python render3.py <audio_dir> <clips_dir> <work_dir> <out.mp4>
import glob, json, os, random, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

AUD, CLIPS, WK, OUT = [os.path.abspath(p) for p in sys.argv[1:5]]
os.makedirs(WK, exist_ok=True)
W, H, FPS = 1280, 720, 25
random.seed(7)
meta = json.load(open(f"{AUD}/timings.json"))

# mood of each scene -> footage groups (calm, atmospheric, like the competitor channel)
MOOD = {
    "estate": ["estate", "vineyard", "garden", "aerial_forest"],
    "vine": ["vineyard", "fields", "lake_calm", "garden"],
    "garden": ["garden", "vineyard", "lake_calm"],
    "home": ["aerial_village", "autumn", "country_road", "fields"],
    "sad": ["rain", "fog", "snow", "lake_calm"],
    "tense": ["night_road", "rain", "waves", "fog"],
    "night": ["night_road", "stars", "candle_fire", "rain"],
    "road": ["country_road", "aerial_forest", "fields"],
    "sunset": ["sunset_sea", "vineyard", "lake_calm", "stars"],
    "soft": ["candle_fire", "stars", "garden", "lake_calm"],
}
SM = {"S01": "estate", "S02": "home", "S03": "sad", "S04": "vine", "S05": "home", "S06": "home", "S07": "tense",
      "S08": "garden", "S09": "vine", "S10": "sad", "S11": "sad", "S12": "tense", "S13": "night", "S14": "night",
      "S15": "night", "S16": "road", "S17": "road", "S18": "vine", "S19": "estate", "S20": "garden", "S21": "sunset",
      "S22": "tense", "S23": "estate", "S24": "estate", "S25": "tense", "S26": "night", "S27": "soft", "S28": "soft",
      "S29": "home", "S30": "sunset"}
SCENE_MOOD = {sc["id"]: SM.get(sc["id"], "home") for sc in meta}

clips = {}
for f in glob.glob(f"{CLIPS}/*.mp4"):
    g = re.sub(r"_\d+\.mp4$", "", os.path.basename(f))
    clips.setdefault(g, []).append(f)
durs = {}


def dur(f):
    if f not in durs:
        durs[f] = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f],
                                       capture_output=True, text=True).stdout.strip() or 0)
    return durs[f]


queues = {g: random.sample(v, len(v)) for g, v in clips.items()}
last = None


def next_clip(mood):
    global last
    for _ in range(10):
        g = random.choice([g for g in MOOD[mood] if g in queues])
        if not queues[g]:
            queues[g] = random.sample(clips[g], len(clips[g]))
        c = queues[g].pop()
        if c != last and dur(c) >= 6:
            last = c
            return c
    return c


# ---- subtitles: split each sentence into short phrases, timed by character share
def phrases(text):
    parts = re.split(r"(?<=[,;:])\s+|\s+(?=—)", text)
    out = []
    for p in parts:
        w = p.split()
        while len(w) > 7:
            cut = 5 if len(w) > 9 else len(w) // 2
            out.append(" ".join(w[:cut])); w = w[cut:]
        if w:
            out.append(" ".join(w))
    return out


subs = []
for sc in meta:
    for s in sc["subs"]:
        ph = phrases(s["text"])
        total = sum(len(p) + 3 for p in ph)
        t = s["start"]
        for p in ph:
            d = (s["end"] - s["start"]) * (len(p) + 3) / total
            subs.append((t, t + d, p)); t += d

ASS_HEAD = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,Liberation Sans,30,&H00FFFFFF,&H00FFFFFF,&H28000000,&H28000000,0,0,0,0,100,100,0,0,3,6,0,2,200,200,46,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""


def ts(t):
    t = max(t, 0)
    return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"


# ---- shot list: 8-12 s shots covering each scene exactly
shots, t = [], 0.0
for sc in meta:
    end, mood = t + sc["dur"], SCENE_MOOD[sc["id"]]
    while end - t > 0.01:
        d = random.uniform(8, 12)
        if end - t - d < 5:
            d = end - t
        c = next_clip(mood)
        d = min(d, end - t)
        # snap shot boundaries to whole frames so video never drifts from the narration
        f0, f1 = round(t * FPS), round((t + d) * FPS)
        shots.append({"n": len(shots), "start": f0 / FPS, "dur": (f1 - f0) / FPS, "clip": c})
        t += d


def render(s):
    out = f"{WK}/shot{s['n']:04d}.mp4"
    if os.path.exists(out):
        return out
    a, b = s["start"], s["start"] + s["dur"]
    ass = f"{WK}/shot{s['n']:04d}.ass"
    with open(ass, "w") as f:
        f.write(ASS_HEAD)
        for st, en, txt in subs:
            if en > a and st < b:
                f.write(f"Dialogue: 0,{ts(st-a)},{ts(min(en,b)-a)},Sub,,0,0,0,,{txt}\n")
    cd = dur(s["clip"])
    loop = ["-stream_loop", "-1"] if cd < s["dur"] + 0.5 else []
    ss = random.uniform(0, max(cd - s["dur"] - 0.5, 0)) if not loop else 0
    vf = f"setpts=PTS-STARTPTS,eq=saturation=0.92:contrast=1.03,subtitles={ass},format=yuv420p"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *loop, "-ss", f"{ss:.2f}", "-i", s["clip"], "-frames:v", str(round(s["dur"] * FPS)),
                    "-vf", vf, "-r", str(FPS), "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "21",
                    "-threads", "1", out + ".tmp.mp4"], check=True)
    os.rename(out + ".tmp.mp4", out)
    return out


print("shots", len(shots), "clips used", len({s['clip'] for s in shots}), flush=True)
with ThreadPoolExecutor(4) as ex:
    outs = list(ex.map(render, shots))
open(f"{WK}/list.txt", "w").writelines(f"file '{o}'\n" for o in outs)
open(f"{WK}/alist.txt", "w").writelines(f"file '{AUD}/{sc['id']}.wav'\n" for sc in meta)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{WK}/alist.txt",
                "-af", "loudnorm=I=-16:TP=-1.5", "-c:a", "aac", "-b:a", "96k", f"{WK}/voice.m4a"], check=True)
total = sum(sc["dur"] for sc in meta)
vbr = int((375 * 8 * 1024 * 1024 / total - 96000) / 1000)  # kbit/s for video, leaves ~25 MB headroom
print("total", round(total / 60, 2), "min; video bitrate", vbr, "k", flush=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{WK}/list.txt", "-c", "copy",
                f"{WK}/video_hq.mp4"], check=True)
common = ["-c:v", "libx264", "-preset", "medium", "-b:v", f"{vbr}k", "-maxrate", f"{int(vbr*1.6)}k",
          "-bufsize", f"{vbr*3}k", "-pix_fmt", "yuv420p"]
os.chdir(WK)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "video_hq.mp4", *common, "-pass", "1", "-an", "-f", "null", "/dev/null"], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "video_hq.mp4", "-i", "voice.m4a", "-map", "0:v", "-map", "1:a",
                *common, "-pass", "2", "-c:a", "copy", "-shortest", "-movflags", "+faststart", OUT], check=True)
print("FINAL", OUT, round(os.path.getsize(OUT) / 1048576, 1), "MB", flush=True)
