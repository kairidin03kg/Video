import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from run_util import *
import sky as SKY
S = begin(1)
SKY.build_sky()
bpy.ops.mesh.primitive_plane_add(size=60); 
h = pip(loc=(0, 0, 0), rz=math.radians(90))
run(h, 1, 60, direction=(1, 0))
H.set_expression(h, "angry")
cam = make_camera()
key_camera(cam, lambda u, f: Vector((2.6*(f-1)/24.0, -4.2, 0.7)), lambda u, f: Vector((2.6*(f-1)/24.0, 0, 0.6)), lambda u, f: 35.0, fstop=8)
finish(cam, mood="sunny")
