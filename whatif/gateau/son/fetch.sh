#!/bin/bash
# fetch.sh : bring back the real recordings listed in SOURCES.md (CC0, from the FSD50K set on Hugging Face)
cd "$(dirname "$0")/../.."; mkdir -p assets/sfx/gateau; ./jumeau/son/fetch.sh
awk -F' *[|] *' '$3 ~ /^[0-9]+$/ {print $2,$3,$4}' gateau/son/SOURCES.md | xargs -P 12 -n 3 sh -c '[ -s assets/sfx/gateau/$0.wav ] || curl -sfL -m 60 -o assets/sfx/gateau/$0.wav https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/$2/$1.wav || echo "missing $0"'
ls assets/sfx/gateau | wc -l
