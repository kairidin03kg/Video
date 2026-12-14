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
    "warm": ["sunset_sea", "lake_calm", "aerial_village"],
    "day": ["aerial_village", "aerial_forest", "waves", "lake_calm"],
    "sad": ["rain", "lake_calm", "snow"],
    "night": ["candle_fire", "rain", "lake_calm"],
    "tense": ["waves", "rain", "aerial_forest"],
}
SCENE_MOOD = {}
for i, sc in enumerate(meta):
    n = i + 1
    SCENE_MOOD[sc["id"]] = ("warm" if n in (1, 2, 3, 9, 10, 29, 30, 31, 32) else
                           "sad" if n in (4, 11, 12, 20, 22, 23, 25) else
                           "night" if n in (13, 14, 24, 28) else
                           "tense" if n in (15, 16, 17, 18, 19, 27) else "day")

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
                    "-vf", vf, "-r", str(FPS), "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "29",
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
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{WK}/list.txt",
                "-i", f"{WK}/voice.m4a", "-map", "0:v", "-map", "1:a", "-c", "copy", "-shortest",
                "-movflags", "+faststart", OUT], check=True)
print("FINAL", OUT, flush=True)
