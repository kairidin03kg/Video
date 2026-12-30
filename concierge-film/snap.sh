#!/bin/bash
# snap.sh N DIR : a copy of src in which only part N is real
cd /home/user/concierge-film; rm -rf $2; cp -r src $2; for i in 1 2 3 4 5 6 7 8; do [ $i = $1 ] || echo "export { P0 as P$i } from \"./lab\";" > $2/film/p$i.ts; done
