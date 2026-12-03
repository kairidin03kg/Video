#!/usr/bin/env bash
# Rendered PNG frames + mixed audio + word-by-word captions -> final 1080x1920 MP4.
set -euo pipefail
cd "$(dirname "$0")"
python3 sound.py
python3 ../.claude/skills/escape-story-shorts/scripts/make_captions.py script.txt \
  --words words.json -W 1080 -H 1920 -o build/captions.ass
ffmpeg -v error -y -framerate 30 -i render/f_%04d.png -i audio/mix.wav \
  -vf "scale=1080:1920:flags=lanczos,ass=build/captions.ass" \
  -map 0:v -map 1:a -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -movflags +faststart -shortest final.mp4
ffprobe -v error -show_entries format=duration:stream=width,height -of default=nw=1 final.mp4
