#!/bin/bash
# get.sh dir : the recordings of real people that mk.py turns into src/gateau/mouvdata.js
# The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.
# (as glTF skeletons: huggingface.co/datasets/codepawl/cmu-mocap-glb)   then: cd dir && python3 -I /path/to/gateau/mouv/mk.py
set -e; mkdir -p "$1/glb"; cd "$1"; H=https://huggingface.co/datasets/codepawl/cmu-mocap-glb/resolve/main
[ -s cmu.jsonl ] || curl -sSfL "$H/metadata.jsonl" -o cmu.jsonl
get(){ [ -s "glb/$1.glb" ] && return; f=$(python3 -I -c "
import json,sys
for l in open('cmu.jsonl'):
    r=json.loads(l)
    if r['id'].startswith(sys.argv[1]+'-') or r['id']==sys.argv[1]:print(r['files']['skeleton']);break" "$1"); curl -sSfL "$H/$f" -o "glb/$1.glb"; }
for c in 104_37 127_08 16_46 09_06 35_01 08_01 137_28 140_07 140_06 113_21 111_28 77_02; do get $c & done; wait
