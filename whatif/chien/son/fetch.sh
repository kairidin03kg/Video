#!/bin/bash
# fetch.sh : bring back the real recordings listed in SOURCES.md (all CC0)
cd "$(dirname "$0")/../.."; mkdir -p assets/sfx/chien; [ -n "$SEUL" ] || ./camion/son/fetch.sh
awk -F' *[|] *' '$3 ~ /^[0-9]+$/ {print $2,$3,$4}' chien/son/SOURCES.md | xargs -P 12 -n 3 sh -c '[ -s assets/sfx/chien/$0.wav ] || curl -sfL -m 60 -o assets/sfx/chien/$0.wav https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/$2/$1.wav || echo "missing $0"'
