#!/bin/bash
# renders the parts that are ready, one after the other; a crash starts the part again (finished chunks stay)
cd /home/user/perro-film
for N in ${*:-1 2 3 4 5 6 7 8}; do while [ ! -f ready/$N ]; do sleep 2; done; ./snap.sh $N snapR$N; echo "$(date) start $N" >> out/queue.log
for K in 1 2 3 4 5 6; do SRC=snapR$N PART=$N node scripts/par.mjs $(cat workers) 150 > out/r$N.log 2>&1; grep -q "ALL DONE" out/r$N.log && break; echo "$(date) crash $N" >> out/queue.log; done; echo "$(date) end $N" >> out/queue.log; done
