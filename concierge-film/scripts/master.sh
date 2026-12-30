#!/bin/bash
cd /home/user/concierge-film
for p in 4 5 6 7; do while [ ! -f out/ok$p ]; do sleep 2; done; mkdir -p out/c$p; PART=$p node scripts/par.mjs 4 200 > out/p$p.log 2>&1; done
