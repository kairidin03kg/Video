# s03 8.4-12.88: REWIND, day 1, km 5 - overcast, empty stands, Pip bent over exhausted, slow push-in
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from run_util import *
S = begin(3)
stadium("DAY 1", variant="overcast", crowd="sparse", crowd_density=0.15)
h = pip(loc=(0.0, 7.5, 0.0), rz=math.radians(40))
H.pose_preset(h, "bent_over")
H.set_expression(h, "exhausted")
for f, b in ((1, 0), (40, 0), (43, 1), (46, 0)): H.set_blink(h, b, frame=f)
cam = make_camera()
key_camera(cam, lambda u, f: Vector((2.6 - 0.9 * u, 4.6 + 0.8 * u, 0.55 + 0.1 * u)),
           lambda u, f: Vector((0.0, 7.5, 0.75)), lambda u, f: 30.0 + 10 * u, fstop=2.4)
finish(cam, mood="overcast")
