#!/usr/bin/env bash
# Apply the "cozy 2D cinematic" finishing grade to a flat 2D animation render.
# Usage: apply_look.sh input.mp4 output.mp4 [warm|cool|night|dream]
set -euo pipefail
in="$1"; out="$2"; mood="${3:-warm}"

case "$mood" in
  warm)  bal="rs=0.04:gs=0.01:bs=-0.04:rm=0.03:bm=-0.03:rh=0.02:bh=-0.03" ;;
  cool)  bal="rs=-0.02:bs=0.04:rm=-0.01:bm=0.02:rh=0.01:bh=0.01" ;;
  night) bal="rs=-0.03:bs=0.06:rm=-0.02:bm=0.04:rh=-0.01:bh=0.03" ;;
  dream) bal="rs=0.03:bs=0.05:rm=0.03:bm=0.03:rh=0.02:bh=0.02" ;;
  *) echo "mood must be warm|cool|night|dream" >&2; exit 1 ;;
esac

# 1 lift blacks / soften highlights (filmic, nothing pure black or pure white)
# 2 gentle desaturation (muted, pastel)
# 3 mood colour balance
# 4 bloom: blurred copy screened over the image
# 5 soft vignette
# 6 fine animated grain
ffmpeg -y -i "$in" -filter_complex "
[0:v]format=gbrp,
curves=all='0/0.06 0.25/0.30 0.5/0.57 0.75/0.81 1/0.96',
eq=saturation=0.9:contrast=0.98,
colorbalance=${bal},
split[base][glow];
[glow]gblur=sigma=18[glowb];
[base][glowb]blend=all_mode=screen:all_opacity=0.18,
vignette=angle=PI/5.5:mode=forward,
noise=alls=4:allf=t,
format=yuv420p[v]" -map "[v]" -map 0:a? -c:v libx264 -crf 20 -preset medium -c:a copy "$out"
