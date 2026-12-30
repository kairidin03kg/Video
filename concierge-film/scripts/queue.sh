#!/bin/bash
# renders the part $1 as soon as the running render is over
cd /home/user/concierge-film; while pgrep -f "scripts/par.mjs" >/dev/null; do sleep 3; done; mkdir -p out/c$1; PART=$1 node scripts/par.mjs 4 200 > out/p$1.log 2>&1
