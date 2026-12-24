#!/bin/bash
# loud.sh in.wav out.wav : -14 LUFS with true peaks under -1.5 dB
G=0; for k in 1 2 3 4; do ffmpeg -v error -y -i "$1" -af "volume=${G}dB,alimiter=limit=${LIM:-0.78}:attack=3:release=80:level=false" -ar 48000 "$2"; I=$(ffmpeg -hide_banner -i "$2" -af ebur128 -f null - 2>&1 | grep -E "^ +I:" | tail -1 | awk '{print $2}'); G=$(python3 -c "print($G+(-14-($I)))"); done
ffmpeg -hide_banner -i "$2" -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|LRA|Peak):" | tail -3
