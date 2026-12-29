cd /tmp/claude-0/s/197992113225/scratchpad
w(){ for k in $(seq 40); do MAXF=20 bl/bin/python -W ignore /home/user/Video/ascenseur/blender/render_grey.py grey/grey.blend fr $1 4 2 >>fr$1.log 2>&1 && break; done; }
for i in 0 1 2 3; do w $i & done; wait; echo ALLDONE
