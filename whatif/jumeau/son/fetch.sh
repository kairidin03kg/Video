#!/bin/bash
# fetch.sh : bring back the real recordings listed in SOURCES.md (CC0, from the FSD50K set on Hugging Face)
cd "$(dirname "$0")/../.."; mkdir -p assets/sfx/vrai
awk -F' *[|] *' '$3 ~ /^[0-9]+$/ {print $2,$3,$4}' jumeau/son/SOURCES.md | xargs -P 12 -n 3 sh -c '[ -s assets/sfx/vrai/$0.wav ] || curl -sfL -m 60 -o assets/sfx/vrai/$0.wav https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/$2/$1.wav || echo "missing $0"'
ls assets/sfx/vrai | wc -l
mkdir -p assets/sfx/musique
awk -F' *[|] *' '$4 ~ /_mp3$/ {print $2"\t"$4}' jumeau/son/SOURCES.md | while IFS="$(printf '\t')" read -r t d; do f=assets/sfx/musique/$(echo "$t" | tr ' ' _).mp3; [ -s "$f" ] || curl -sfL -m 90 -o "$f" "https://huggingface.co/datasets/Youmiel/FreePD-Data/resolve/main/music/$d/$(echo "$t" | sed 's/ /%20/g').mp3" || echo "missing $t"; done; ls assets/sfx/musique | wc -l
