#!/bin/bash
# fix.sh : after part 8, draws again the corrected pieces of parts 1..6 (only the missing ones)
cd /home/user/perro-film; until grep -q "end 8$" out/queue.log; do sleep 4; done
for n in 1 2 4 5 6 7; do for k in 1 2 3 4; do SRC=snapO$n PART=$n node scripts/par.mjs 4 150 > out/f$n.log 2>&1 && grep -q "ALL DONE" out/f$n.log && break; sleep 3; done; echo "$(date) fixed $n" >> out/fix.log; done; echo "FIXES DONE" >> out/fix.log
