"""Вертикальный Short 1080x1920 из полного эпизода: размытый фон, видео 4:3 по центру,
хук-заголовок сверху, субтитры по словам (активное слово жёлтое, «поп»), полоса прогресса, концовка.
python3 make_short.py <full.mp4> <mix.wav> <lines.json> <t0> <t1> <end_card_t> "<title1>" "<title2 yellow>" <out.mp4>"""
import sys, json, re, subprocess, os

src, mix, lines_p, t0, t1, tend, ti1, ti2, out = sys.argv[1:10]
t0, t1, tend = float(t0), float(t1), float(tend)
D = t1 - t0
L = json.load(open(lines_p))

def ts(x):
    x = max(0.0, x); h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f"{h}:{m:02d}:{s:05.2f}"

WHITE, YEL, BLK = "&H00FFFFFF", "&H003FD2FF", "&H00000000"
hdr = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Luckiest Guy,112,{WHITE},{WHITE},{BLK},&H80000000,0,0,0,0,100,100,2,0,1,8,5,8,50,50,1395,1
Style: Title,Luckiest Guy,122,{WHITE},{WHITE},{BLK},&H80000000,0,0,0,0,100,100,2,0,1,9,6,8,40,40,215,1
Style: End,Luckiest Guy,104,{WHITE},{WHITE},{BLK},&H80000000,0,0,0,0,100,100,2,0,1,9,6,8,40,40,1390,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
ev = []
# Заголовок-хук (весь ролик, с «поп» в начале)
ev.append(f"Dialogue: 1,{ts(0)},{ts(tend - t0)},Title,,0,0,0,,{{\\fad(0,200)\\t(0,180,\\fscx112\\fscy112)\\t(180,320,\\fscx100\\fscy100)}}{ti1}\\N{{\\c{YEL}}}{ti2}")

caps = []
# Субтитры: слова с долями времени по длине, группы по 1–3 слова
for l in L:
    if l["end"] <= t0 or l["start"] >= min(t1, tend): continue
    words = l["text"].replace('"', "").split()
    w8 = [len(re.sub(r"\W", "", w)) + 2 for w in words]; tot = sum(w8)
    span = l["end"] - l["start"]; t = l["start"]; times = []
    for w in w8:
        times.append((t, t + span * w / tot)); t += span * w / tot
    # группировка: до 3 слов, рвём после знаков препинания
    groups, cur = [], []
    for i, w in enumerate(words):
        cur.append(i)
        if len(cur) == 3 or re.search(r"[.,!?]$", w) or (len(cur) == 2 and len("".join(words[j] for j in cur)) > 11):
            groups.append(cur); cur = []
    if cur: groups.append(cur)
    for g in groups:
        g_end = times[g[-1]][1] + (0.12 if g[-1] < len(words) - 1 else 0.25)
        for k, i in enumerate(g):
            a = times[i][0]; b = times[g[k + 1]][0] if k + 1 < len(g) else g_end
            a, b = a - t0, b - t0
            if b <= 0 or a >= tend - t0: continue
            parts = []
            for j in g:
                w = words[j].upper()
                if j == i: parts.append(f"{{\\c{YEL}\\fscx114\\fscy114}}{w}{{\\c{WHITE}\\fscx100\\fscy100}}")
                else: parts.append(w)
            pop = "{\\fscx92\\fscy92\\t(0,90,\\fscx100\\fscy100)}" if k == 0 else ""
            caps.append([a, min(b, tend - t0), pop + " ".join(parts)])

caps.sort()
for k in range(len(caps) - 1):
    caps[k][1] = min(caps[k][1], caps[k + 1][0])
for a, b, txt in caps:
    if b > a: ev.append(f"Dialogue: 0,{ts(a)},{ts(b)},Cap,,0,0,0,,{txt}")
# Концовка
ev.append(f"Dialogue: 2,{ts(tend - t0)},{ts(D)},End,,0,0,0,,{{\\fad(150,0)\\t(0,200,\\fscx110\\fscy110)\\t(200,350,\\fscx100\\fscy100)}}FULL STORY\\N{{\\c{YEL}}}ON MY CHANNEL")
ass = out.replace(".mp4", ".ass"); open(ass, "w").write(hdr + "\n".join(ev) + "\n")

fade_out = max(0.0, D - 0.6)
fc = (
    f"[0:v]split[a][b];"
    f"[a]scale=-2:1920,crop=1080:1920,gblur=sigma=28,eq=brightness=-0.18:saturation=0.9[bg];"
    f"[b]crop=1440:1080:240:0,scale=1080:810,"
    f"pad=1092:822:6:6:color=white[mv];"
    f"[bg][mv]overlay=(W-w)/2:520[c0];"
    f"[c0]drawbox=x=0:y=1906:w=1080:h=14:color=black@0.5:t=fill[c1];"
    f"color=c=0xffd23f:s=1080x14:r=30[bar];"
    f"[c1][bar]overlay=x='-W+W*t/{D:.3f}':y=1906:shortest=1[c2];"
    f"[c2]subtitles={ass}:fontsdir=/root/.fonts,"
    f"fade=t=in:st=0:d=0.25,fade=t=out:st={fade_out:.2f}:d=0.6[v]"
)
cmd = ["ffmpeg", "-v", "error", "-y", "-ss", f"{t0}", "-t", f"{D}", "-i", src,
       "-ss", f"{t0}", "-t", f"{D}", "-i", mix,
       "-filter_complex", fc, "-map", "[v]", "-map", "1:a",
       "-af", f"afade=t=in:st=0:d=0.15,afade=t=out:st={fade_out:.2f}:d=0.6,loudnorm=I=-14:TP=-1.5",
       "-c:v", "libx264", "-crf", "18", "-preset", "slow", "-pix_fmt", "yuv420p", "-r", "30",
       "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", out]
subprocess.run(cmd, check=True)
print("OK", out, round(D, 2))
