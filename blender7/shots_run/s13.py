# s13 54.24-57.11: crosses the line, not even tired - run, stop, flex; crowd roars
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from run_util import *
S = begin(13)
stadium("DAY 365")
import bmesh
bpy.ops.mesh.primitive_plane_add(size=1, location=(0.0, 7.5, 0.016)); ln = bpy.context.object
ln.scale = (0.12, 3.2, 1); ln.data.materials.append(S2.flatm("#f4f1e8"))
h = pip(loc=(-3.5, 7.5, 0.0), rz=math.radians(90))
run(h, 1, 36, direction=(1, 0))
stop = Vector((-3.5 + 2.6 * 35 / 24.0, 7.5, 0.0))
hold(h, 36, S.n24, stop)
H.pose_preset(h, "flex", frame=46)
H.set_expression(h, "angry", frame=36); H.set_expression(h, "neutral", frame=46)
cam = make_camera()
key_camera(cam, lambda u, f: Vector((1.0 + 0.6 * u, 4.2 + 0.4 * ease(u), 0.7)),
           lambda u, f: Vector((-0.4 + 0.8 * ease(u), 7.5, 0.95)), lambda u, f: 28.0 + 8 * ease(u), fstop=2.8,
           roll_fn=lambda u, f: math.radians(4 * (1 - u)))
finish(cam, mood="sunset", mood_kw=dict(shadow_mode="back"))
