#!/usr/bin/env bash
# Render missing frames in fresh Blender processes (60 frames each), resumable.
cd "$(dirname "$0")"
END=$(python3 -c "import json;print(int(round(json.load(open('timing.json'))['duration']*30))+1)")
for ((s=1; s<=END; s+=60)); do
  e=$((s+59)); ((e>END)) && e=$END
  missing=0
  for ((f=s; f<=e; f++)); do [[ -s $(printf "render/f_%04d.png" $f) ]] || { missing=1; break; }; done
  ((missing)) || continue
  find render -size 0 -delete
  python3 - "$s" "$e" <<'PY' >> build/render.log 2>&1
import bpy, sys, os
s, e = int(sys.argv[1]), int(sys.argv[2])
bpy.ops.wm.open_mainfile(filepath="build/scene.blend")
sc = bpy.context.scene
sc.frame_start, sc.frame_end = s, e
sc.render.filepath = os.path.abspath("render/f_")
sc.render.use_overwrite = False
sc.render.use_placeholder = True
bpy.ops.render.render(animation=True)
PY
  echo "chunk $s-$e done $(date +%H:%M)"
done
