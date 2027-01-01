#!/bin/bash
# end.sh : after the corrections, the last two pieces of part 8, then the film
cd /home/user/perro-film; until grep -q "FIXES DONE" out/fix.log 2>/dev/null; do sleep 3; done
for k in 1 2 3 4; do SRC=snapO8 PART=8 node scripts/par.mjs 4 150 > out/f8.log 2>&1 && grep -q "ALL DONE" out/f8.log && break; sleep 3; done
for p in 1 2 3 4 5 6 7 8; do echo "$p $(ls out/c$p | wc -l) $(python3 -c "import json,math;print(math.ceil(json.load(open('src/film/timeline$p.json'))['dur']*30/150))")"; done
./fin.sh
