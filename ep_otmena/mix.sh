#!/bin/bash
# Сведение звука: ./mix.sh DIR  (в DIR лежат voice.f32 music.f32 sfx.f32 от audio.py) -> DIR/mix.wav
set -e; cd "$1"
ffmpeg -v error -y -f f32le -ar 48000 -ac 1 -i voice.f32 -af "highpass=f=80,acompressor=threshold=-20dB:ratio=3.5:attack=5:release=80:makeup=4,loudnorm=I=-16:TP=-2" -ar 48000 voice.wav
ffmpeg -v error -y -f f32le -ar 48000 -ac 1 -i music.f32 -af "aecho=0.8:0.6:60|120:0.25|0.15,loudnorm=I=-27:TP=-6" -ar 48000 music.wav
ffmpeg -v error -y -f f32le -ar 48000 -ac 1 -i sfx.f32 -af "volume=-8dB" -ar 48000 sfx.wav
ffmpeg -v error -y -i voice.wav -i music.wav -i sfx.wav -filter_complex "[0]asplit[v][vk];[1][vk]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=300[md];[v][md][2]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1:LRA=6,aformat=channel_layouts=stereo" -ar 48000 mix.wav
ffmpeg -hide_banner -i mix.wav -af ebur128=framelog=quiet -f null - 2>&1 | grep -E "^\s+(I|LRA):"
