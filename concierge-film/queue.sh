#!/bin/bash
cd /home/user/concierge-film
while ! grep -q "ALL DONE" out/r1.log; do sleep 2; done
for N in 2 3 4 5 6 7 8; do while [ ! -f ready/$N ]; do sleep 2; done; ./snap.sh $N snapR$N; echo "$(date) start $N" >> out/queue.log; SRC=snapR$N PART=$N node scripts/par.mjs 4 200 > out/r$N.log 2>&1; echo "$(date) end $N" >> out/queue.log; done
