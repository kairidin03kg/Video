#!/bin/bash
# sheet.sh PART [from to] : one still of every shot -> out/sN_k.jpg
cd /home/user/perro-film; export PART=$1
npx tsx scripts/check.ts 2>&1 | grep -A3 FIX | cut -c1-260 | head -${LIM:-40} &
npx tsx scripts/shotlist.ts 2>/dev/null > out/list$1.txt; fr=$(awk -v a=${2:-0} -v b=${3:-99999} '/^ *[0-9]+ +frame/ {if($3>=a&&$3<b)printf "%d ", $3+$4*30*'${K:-0.62}'}' out/list$1.txt)
./snap.sh $1 snapS$1; SRC=snapS$1 W=${W:-2} node scripts/draft.mjs out/s$1 480 270 $fr 2>&1 | grep -v -i "memory\|docker\|using the" | tail -15
wait; rm -f out/s$1_*.jpg; ffmpeg -v error -y -pattern_type glob -i "out/s$1/*.jpg" -vf "scale=480:-1,tile=4x6" out/s$1_%d.jpg; ls out/s$1_*; date
