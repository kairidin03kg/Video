# Build the final video: Ken Burns backgrounds (2 per scene), burned-in subtitles, hook title.
# usage: python render.py <audio_dir> <bg_dir> <work_dir> <out.mp4>
import json, os, subprocess, sys, textwrap
from concurrent.futures import ThreadPoolExecutor

AUD, BG, WK, OUT = sys.argv[1:5]
os.makedirs(WK, exist_ok=True)
FPS, W, H = 25, 1280, 720
meta = json.load(open(f"{AUD}/timings.json"))

HOOK = [(0.0, 7.5, "THEY SOLD GRANDMA'S HOUSE\\NBEHIND MY BACK..."),
        (7.5, 15.0, "BUT SHE LEFT\\NONE LAST LETTER")]


def ts(t):
    t = max(t, 0)
    return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"


ASS_HEAD = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,DejaVu Sans,34,&H00FFFFFF,&H00FFFFFF,&H00000000,&H96000000,1,0,0,0,100,100,0,0,1,3,1,2,90,90,42,1
Style: Hook,DejaVu Sans,64,&H0000E5FF,&H00FFFFFF,&H00000000,&HB4000000,1,0,0,0,100,100,0,0,1,5,2,5,60,60,0,1
Style: Chap,DejaVu Sans,30,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,1,0,0,0,100,100,2,0,1,2,1,7,40,40,30,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""


def seg_list():
    segs, t = [], 0.0
    for sc in meta:
        half = sc["dur"] / 2
        for i in range(2):
            segs.append({"img": f"{BG}/{sc['id']}_{i}.jpg", "start": t, "dur": half, "n": len(segs)})
            t += half
    return segs


def make_ass(seg):
    a, b = seg["start"], seg["start"] + seg["dur"]
    lines = [ASS_HEAD]
    for sc in meta:
        for s in sc["subs"]:
            if s["end"] <= a or s["start"] >= b:
                continue
            txt = "\\N".join(textwrap.wrap(s["text"], 58)).replace("{", "(").replace("}", ")")
            lines.append(f"Dialogue: 0,{ts(s['start']-a)},{ts(min(s['end'],b)-a)},Sub,,0,0,0,,{txt}\n")
    for hs, he, txt in HOOK:
        if hs < b and he > a:
            lines.append(f"Dialogue: 1,{ts(hs-a)},{ts(he-a)},Hook,,0,0,0,,{{\\fad(300,300)}}{txt}\n")
    p = f"{os.path.abspath(WK)}/seg{seg['n']:03d}.ass"
    open(p, "w").write("".join(lines))
    return p


def render(seg):
    out = f"{os.path.abspath(WK)}/seg{seg['n']:03d}.mp4"
    if os.path.exists(out):
        return out
    ass = make_ass(seg)
    frames = int(round(seg["dur"] * FPS)) + 1
    k = seg["n"] % 4  # vary the camera move per background
    z = "min(1+0.12*on/{f},1.12)".format(f=frames) if k % 2 == 0 else "max(1.12-0.12*on/{f},1.0)".format(f=frames)
    x = ["iw/2-(iw/zoom/2)", "(iw-iw/zoom)*on/{f}", "iw/2-(iw/zoom/2)", "(iw-iw/zoom)*(1-on/{f})"][k].format(f=frames)
    y = "ih/2-(ih/zoom/2)"
    fade = 0.6
    vf = (f"scale=1920:1080,zoompan=z='{z}':x='{x}':y='{y}':d={frames}:s={W}x{H}:fps={FPS},"
          f"eq=saturation=1.08:contrast=1.04,vignette=PI/5,"
          f"fade=t=in:st=0:d={fade},fade=t=out:st={seg['dur']-fade:.3f}:d={fade},"
          f"subtitles={ass},format=yuv420p")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-i", seg["img"], "-vf", vf,
                    "-t", f"{seg['dur']:.3f}", "-r", str(FPS), "-c:v", "libx264", "-preset", "medium",
                    "-crf", "27", "-tune", "stillimage", "-threads", "1", out], check=True)
    print("done", out, flush=True)
    return out


segs = seg_list()
with ThreadPoolExecutor(4) as ex:
    outs = list(ex.map(render, segs))
with open(f"{WK}/list.txt", "w") as f:
    f.writelines(f"file '{o}'\n" for o in outs)
with open(f"{WK}/alist.txt", "w") as f:
    f.writelines(f"file '{os.path.abspath(AUD)}/{sc['id']}.wav'\n" for sc in meta)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{WK}/alist.txt",
                "-af", "loudnorm=I=-16:TP=-1.5", "-c:a", "aac", "-b:a", "96k", f"{WK}/voice.m4a"], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{WK}/list.txt",
                "-i", f"{WK}/voice.m4a", "-map", "0:v", "-map", "1:a", "-c", "copy", "-shortest",
                "-movflags", "+faststart", OUT], check=True)
print("FINAL", OUT)
