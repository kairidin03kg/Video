#!/bin/bash
# spot.sh PART TAG frames...   one contact sheet of a few frames
N=$1; T=$2; shift 2; ./snap.sh $N snapT$N; rm -f out/$T/*.jpg; mkdir -p out/$T
SRC=snapT$N PART=$N W=${W:-2} node scripts/draft.mjs out/$T 640 360 "$@" > out/$T.log 2>&1
ffmpeg -v error -y -pattern_type glob -i "out/$T/*.jpg" -vf "scale=640:-1,tile=3x4" -frames:v 1 -update 1 out/$T.jpg
