# s11 44.21-48.97: it's not free - knees ache, 18th pair of shoes; bench, tired Pip
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from run_util import *
S = begin(11)
stadium("DAY 280", crowd="sparse", crowd_density=0.4)
S2.build_bench(loc=(1.0, 10.2, 0.0), rot_z=0.0, length=3.4, bottles=3)
h = pip(loc=(0.4, 9.2, 0.0), rz=math.radians(-15))
H.pose_preset(h, "bent_over"); H.set_expression(h, "tired")
for f, b in ((1, 0), (60, 0), (63, 1), (66, 0)): H.set_blink(h, b, frame=f)
cam = make_camera()
key_camera(cam, lambda u, f: Vector((-1.4 + 0.8 * u, 6.4, 0.7)),
           lambda u, f: Vector((0.4, 9.2, 0.6)), lambda u, f: 32.0 + 8 * u, fstop=2.8)
finish(cam, mood="sunset", mood_kw=dict(shadow_mode="front"))
