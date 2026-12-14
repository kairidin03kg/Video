# v2 render: constantly moving 3D-parallax camera shots (~14 s each), small boxed subtitles at the bottom.
# usage: python render2.py <audio_dir> <bg_dir> <depth_dir> <work_dir> <out.mp4>
import json, os, subprocess, sys, textwrap
from concurrent.futures import ThreadPoolExecutor

AUD, BG, DEP, WK, OUT = [os.path.abspath(p) for p in sys.argv[1:6]]
os.makedirs(WK, exist_ok=True)
HERE = os.path.dirname(os.path.abspath(__file__))
W, H = 1280, 720
meta = json.load(open(f"{AUD}/timings.json"))
MOVES = ["push", "left", "pull", "right", "orbit", "rise"]

ASS_HEAD = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,DejaVu Sans,25,&H00FFFFFF,&H00FFFFFF,&H70000000,&H70000000,0,0,0,0,100,100,0,0,3,5,0,2,300,300,38,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""


def ts(t):
    t = max(t, 0)
    return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"


def shots():
    out, t = [], 0.0
    for sc in meta:
        half = sc["dur"] / 2
        for i in range(2):
            img = f"{sc['id']}_{i}"
            for j in range(2):  # two different camera moves per background
                out.append({"img": img, "start": t, "dur": half / 2, "n": len(out)})
                t += half / 2
    return out


def make_ass(s):
    a, b = s["start"], s["start"] + s["dur"]
    lines = [ASS_HEAD]
    for sc in meta:
        for sub in sc["subs"]:
            if sub["end"] <= a or sub["start"] >= b:
                continue
            txt = "\\N".join(textwrap.wrap(sub["text"], 48)).replace("{", "(").replace("}", ")")
            lines.append(f"Dialogue: 0,{ts(sub['start']-a)},{ts(min(sub['end'],b)-a)},Sub,,0,0,0,,{txt}\n")
    p = f"{WK}/shot{s['n']:03d}.ass"
    open(p, "w").write("".join(lines))
    return p


def render(s):
    out = f"{WK}/shot{s['n']:03d}.mp4"
    if not os.path.exists(out):
        subprocess.run([sys.executable, f"{HERE}/parallax.py", f"{BG}/{s['img']}.jpg", f"{DEP}/{s['img']}.png",
                        f"{s['dur']:.3f}", MOVES[s["n"] % len(MOVES)], out + ".tmp.mp4", make_ass(s)], check=True)
        os.rename(out + ".tmp.mp4", out)
        print("done", out, flush=True)
    return out


S = shots()
with ThreadPoolExecutor(4) as ex:
    outs = list(ex.map(render, S))
open(f"{WK}/list.txt", "w").writelines(f"file '{o}'\n" for o in outs)
open(f"{WK}/alist.txt", "w").writelines(f"file '{AUD}/{sc['id']}.wav'\n" for sc in meta)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{WK}/alist.txt",
                "-af", "loudnorm=I=-16:TP=-1.5", "-c:a", "aac", "-b:a", "96k", f"{WK}/voice.m4a"], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{WK}/list.txt",
                "-i", f"{WK}/voice.m4a", "-map", "0:v", "-map", "1:a", "-c", "copy", "-shortest",
                "-movflags", "+faststart", OUT], check=True)
print("FINAL", OUT)
