#!/bin/bash
cd /home/user/concierge-film
until grep -q "ALL DONE" out/p7.log 2>/dev/null; do sleep 5; done
./join.sh out/film.mp4 1 2 3 4 5 6 7 > out/jall.log 2>&1
ffmpeg -hide_banner -i out/film.mp4 -vf "blackdetect=d=0.1:pix_th=0.05" -an -f null - 2>&1 | grep black_start > out/black.log
