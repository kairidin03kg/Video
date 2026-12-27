#!/bin/bash
# fetch.sh : bring back the real recordings and the music listed in SOURCES.md (all CC0)
cd "$(dirname "$0")/../.."; mkdir -p assets/sfx/camion assets/sfx/musique; ./geant/son/fetch.sh
awk -F' *[|] *' '$3 ~ /^[0-9]+$/ {print $2,$3,$4}' camion/son/SOURCES.md | xargs -P 12 -n 3 sh -c '[ -s assets/sfx/camion/$0.wav ] || curl -sfL -m 60 -o assets/sfx/camion/$0.wav https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/$2/$1.wav || echo "missing $0"'
awk -F' *[|] *' '$3 ~ /_mp3$/ {print $2"\t"$3}' camion/son/SOURCES.md | while IFS="$(printf '\t')" read -r t d; do f="assets/sfx/musique/$(echo "$t" | tr ' ' _ | tr -d "'").mp3"; [ -s "$f" ] || curl -sfL -m 90 -o "$f" "https://huggingface.co/datasets/Youmiel/FreePD-Data/resolve/main/music/$d/$(echo "$t" | sed 's/ /%20/g').mp3" || echo "missing $t"; done
