#!/usr/bin/env bash
# Применяет «референсный» грейд к картинке или видео для быстрой проверки стиля:
# минус насыщенность, тёплый сдвиг, подъём теней, мягкий bloom, виньетка, лёгкий push-in.
# Использование: grade_preview.sh INPUT OUTPUT [zoom_seconds]
#   INPUT  — png/jpg (сделает 3-секундный клип с наездом) или mp4 (только грейд)
set -euo pipefail
in="$1"; out="$2"; secs="${3:-3}"
grade="eq=saturation=0.8:gamma=1.04,colorbalance=rs=0.04:gs=0.01:bs=-0.04:rm=0.03:bm=-0.03,\
split[a][b];[b]gblur=sigma=25,curves=all='0/0 0.75/0.1 1/0.6'[glow];[a][glow]blend=all_mode=screen:all_opacity=0.35,\
vignette=angle=PI/5.5:mode=forward,colorbalance=rs=0.02:bs=-0.02"
case "${in,,}" in
  *.png|*.jpg|*.jpeg)
    frames=$((secs*30))
    ffmpeg -v error -y -loop 1 -i "$in" -t "$secs" -filter_complex \
      "scale=3840:-2,zoompan=z='1+0.06*(1-pow(1-on/${frames},3))':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=1920x1080:fps=30,${grade},format=yuv420p" \
      -c:v libx264 -crf 18 "$out" ;;
  *)
    ffmpeg -v error -y -i "$in" -filter_complex "${grade},format=yuv420p" -c:v libx264 -crf 18 -c:a copy "$out" ;;
esac
echo "Готово: $out"
