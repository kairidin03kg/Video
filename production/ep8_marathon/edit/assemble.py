"""EP8 сборка: кадры Blender (рендер через кадр, 12 уникальных fps -> 24 fps) + плашки + звук.
python3 assemble.py END_SECONDS out.mp4"""
import sys, os, subprocess, glob
END, OUT = float(sys.argv[1]), sys.argv[2]
R = "/home/user/Video/blender7/renders/ep8"
HERE = os.path.dirname(os.path.abspath(__file__)); OV = HERE + "/ov"
MIX = HERE + "/../audio/mix.m4a"
CUTS = [0, 4.6, 8.4, 12.88, 16.5, 22.7, 26.22, 32.03, 36.94, 41.6, 44.21, 48.97, 54.24, 57.11, 61.18]
TMP = "/tmp/claude-0/s/308439081350/scratchpad/ep8cut"; os.makedirs(TMP, exist_ok=True)
parts = []
for i in range(14):
    t0, t1 = CUTS[i], min(CUTS[i + 1], END)
    if t0 >= END: break
    fr = sorted(glob.glob(f"{R}/s{i+1:02d}/*.png"))
    lst = f"{TMP}/s{i+1:02d}.txt"
    with open(lst, "w") as f:
        for p in fr: f.write(f"file '{p}'\nduration {1/12:.6f}\n")
        f.write(f"file '{fr[-1]}'\n")
    o = f"{TMP}/s{i+1:02d}.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-vf",
                    f"fps=24,scale=1280:720,tpad=stop_mode=clone:stop_duration=1,trim=duration={t1-t0:.4f},setpts=PTS-STARTPTS",
                    "-c:v", "libx264", "-crf", "14", "-pix_fmt", "yuv420p", o], check=True)
    parts.append(o)
with open(f"{TMP}/all.txt", "w") as f:
    for p in parts: f.write(f"file '{p}'\n")
# плашки: (файл, старт, конец)
OVS = [("tag365", .3, 4.4), ("marathon", 5.0, 8.2), ("tag1", 8.5, 16.4), ("km5", 9.6, 12.6), ("kcal", 17.6, 22.6),
       ("tag30", 22.8, 26.1), ("bpm", 28.0, 32.0), ("tag100", 32.1, 36.8), ("vessels", 37.6, 41.5), ("tag200", 41.7, 44.1),
       ("shoes", 45.6, 48.9), ("km15000", 49.6, 54.1), ("tag365b", 54.3, 57.0), ("cta", 57.4, 61.18)]
OVS = [o for o in OVS if o[1] < END]
inp = ["-f", "concat", "-safe", "0", "-i", f"{TMP}/all.txt"]
fc, last = [], "[0:v]"
for k, (n, a, b) in enumerate(OVS):
    inp += ["-loop", "1", "-t", f"{END:.2f}", "-i", f"{OV}/{n}.png"]
    b = min(b, END)
    fc.append(f"[{k+1}:v]format=rgba,fade=t=in:st={a:.2f}:d=0.15:alpha=1,fade=t=out:st={b-0.2:.2f}:d=0.2:alpha=1[o{k}]")
    fc.append(f"{last}[o{k}]overlay=0:0:shortest=1[v{k}]"); last = f"[v{k}]"
n = len(OVS) + 1
if END > 22.7:   # дождь в s06
    inp += ["-stream_loop", "-1", "-framerate", "12", "-i", f"{OV}/rain%d.png"]
    fc.append(f"[{n}:v]fps=24,format=rgba[rn]"); fc.append(f"{last}[rn]overlay=0:0:enable='between(t,22.7,26.22)':shortest=1[vr]"); last = "[vr]"; n += 1
# белая вспышка на «Rewind» (8.4 с) и на финише
fc.append(f"{last}eq=brightness='if(between(t,8.4,8.62),0.5*(1-(t-8.4)/0.22),0)':eval=frame[vf]")
inp += ["-i", MIX]
fc_s = ";".join(fc)
subprocess.run(["ffmpeg", "-v", "error", "-y"] + inp + ["-filter_complex", fc_s, "-map", "[vf]", "-map", f"{n}:a",
                "-t", f"{END:.2f}", "-af", f"afade=t=out:st={END-0.6:.2f}:d=0.6", "-c:v", "libx264", "-crf", "20", "-preset", "medium",
                "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", OUT], check=True)
print("ok", OUT)
