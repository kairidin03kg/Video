#!/usr/bin/env bash
# Measure a video against the look targets. Usage: analyze_look.sh video.mp4 [seconds=300] [outdir]
set -euo pipefail
in="$1"; dur="${2:-300}"; od="${3:-./look_report}"; mkdir -p "$od/sheets"
ffmpeg -v error -t "$dur" -i "$in" -vf "fps=1,signalstats,metadata=print:file=$od/stats.txt" -f null -
cuts=$(ffmpeg -v info -t "$dur" -i "$in" -vf "select='gt(scene,0.3)',showinfo" -f null - 2>&1 | grep -c pts_time || true)
ffmpeg -v error -t "$dur" -i "$in" -vf "fps=1/6,scale=480:-1,drawtext=text='%{pts\:hms}':x=8:y=8:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.6,tile=4x3" "$od/sheets/s%02d.jpg"
python3 -I - "$od/stats.txt" "$cuts" "$dur" <<'PY'
import re,sys,statistics as st
d={}
for l in open(sys.argv[1]):
    m=re.search(r'signalstats\.(YMIN|YLOW|YAVG|YHIGH|YMAX|SATAVG)=([\d.]+)',l)
    if m:d.setdefault(m[1],[]).append(float(m[2]))
cuts,dur=int(sys.argv[2]),float(sys.argv[3])
t={'YLOW':(70,95),'YAVG':(125,155),'YHIGH':(180,205),'SATAVG':(12,22)}
for k in ['YMIN','YLOW','YAVG','YHIGH','YMAX','SATAVG']:
    v=round(st.mean(d[k]),1); r=t.get(k)
    flag='' if not r else (' OK' if r[0]<=v<=r[1] else f' -> target {r[0]}-{r[1]}')
    print(f'{k:7}{v}{flag}')
cpm=cuts/dur*60
print(f'cuts/min {cpm:.1f}', 'OK' if 18<=cpm<=32 else '-> target 18-32 (avg shot ~2-3 s)')
PY
echo "contact sheets: $od/sheets"
