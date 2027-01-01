#!/bin/bash
# all stills one after the other (never two at once: memory)
cd /home/user/perro-film
while pgrep -f "sheet.sh 4" >/dev/null || pgrep -f "spot.sh 2 k2b" >/dev/null; do sleep 2; done
W=2 ./spot.sh 3 k3 250 950 1000 1100 1310 1822 2375 2420
for p in 5 6 7 8; do W=2 ./sheet.sh $p > out/sheet$p.log 2>&1; done
