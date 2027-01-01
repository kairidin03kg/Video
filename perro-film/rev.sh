#!/bin/bash
# rev.sh N : waits until part N is drawn, then joins it with its sound and makes a sheet of it
cd /home/user/perro-film; until grep -q "ALL DONE" out/r$1.log 2>/dev/null && ! grep -q "end $1$" <(tail -0 out/queue.log); do sleep 5; done
python3 - $1 <<'P'
import sys,glob,json;n=sys.argv[1];d=json.load(open(f'src/film/timeline{n}.json'))['dur'];print(n,len(glob.glob(f'out/c{n}/?????.mp4')),'chunks of',-(-round(d*30)//150))
P
ls out/c$1/?????.mp4 | sort | sed "s#^#file '$PWD/#;s#\$#'#" > out/lr$1.txt
ffmpeg -v error -y -skip_frame noref -f concat -safe 0 -i out/lr$1.txt -vf "fps=1/2,scale=320:-1,tile=6x11" -frames:v 1 -update 1 out/v/p$1.jpg; date
