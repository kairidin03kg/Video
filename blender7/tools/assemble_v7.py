# v7 20 s edit: shots 01-13 (renders\v7\sNN, 60 fps) + FX overlays + VO/SFX/music, plus a side-by-side vs the reference.
import subprocess, pathlib, glob, os
WD = pathlib.Path(__file__).resolve().parent
R, FX = WD / "renders" / "v7", WD / "fx"
SP = pathlib.Path(r"C:\Users\WAHEGURU\Appdata\Local\Temp\claude\s\282213188442\scratchpad")
REF = r"C:\Users\WAHEGURU\Videos\Screen Recordings\Screen Recording 2026-12-09 194055.mp4"
DUR = 20.03

frames = []
for n in range(1, 14):
    frames += sorted(glob.glob(str(R / ("s%02d" % n) / "*.png")))
lst = SP / "v7_frames.txt"
lst.write_text("".join(f"file '{pathlib.Path(p).as_posix()}'\nduration {1/60:.8f}\n" for p in frames)
               + f"file '{pathlib.Path(frames[-1]).as_posix()}'\n", encoding="utf-8")
print("frames", len(frames))

def fx(name, start):
    first = sorted(glob.glob(str(FX / name / "*.png")))[0]
    num = int(pathlib.Path(first).stem)
    return ["-framerate", "60", "-start_number", str(num), "-itsoffset", str(start), "-i", str(FX / name / "%04d.png")]

overlays = [("streak", 0.0), ("glint", 11.1), ("dust", 11.83), ("chalk", 12.30)]
args = ["-f", "concat", "-safe", "0", "-i", str(lst)]
for nm, st in overlays:
    args += fx(nm, st)
fc = "[0:v]fps=60,scale=1920:1080,setsar=1[v0];"
for i, (nm, st) in enumerate(overlays, 1):
    fc += f"[v{i-1}][{i}:v]overlay=eof_action=pass:format=auto[v{i}];"
fc += f"[v{len(overlays)}]drawbox=c=white@1:t=fill:enable='between(t,5.83,5.96)'[vout]"
silent = SP / "v7_silent.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", *args, "-filter_complex", fc, "-map", "[vout]", "-t", str(DUR),
                "-r", "60", "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", str(silent)], check=True)
out = WD / "shot_v7_20s.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(silent), "-i", str(WD / "audio" / "mix_preview.wav"),
                "-map", "0:v", "-map", "1:a", "-t", str(DUR), "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                "-af", f"afade=t=out:st={DUR-0.4}:d=0.4", "-movflags", "+faststart", str(out)], check=True)
# side by side: reference (left) | ours (right)
font = "C\\:/Windows/Fonts/arialbd.ttf"
lab = lambda t: f"drawtext=fontfile='{font}':text='{t}':x=20:y=20:fontsize=34:fontcolor=white:box=1:boxcolor=black@0.55"
sbs = WD / "compare_v7_20s.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-t", str(DUR), "-i", REF, "-i", str(out),
                "-filter_complex", f"[0:v]fps=60,scale=960:540,setsar=1,{lab('REFERENCE')}[a];"
                                   f"[1:v]scale=960:540,setsar=1,{lab('CLAUDE + BLENDER')}[b];[a][b]hstack[v]",
                "-map", "[v]", "-map", "1:a", "-t", str(DUR), "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-movflags", "+faststart", str(sbs)], check=True)
print("done", out, sbs)
