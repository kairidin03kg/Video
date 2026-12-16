# s04 12.88-16.5: coach with tablet, doesn't look up; Pip bent over soft behind
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from run_util import *
S = begin(4)
stadium("DAY 1", variant="overcast", crowd="sparse", crowd_density=0.15, board=(-9.0, 2.5, 26.0, 1.0))
h = pip(loc=(1.6, 8.6, 0.0), rz=math.radians(-40))
H.pose_preset(h, "bent_over"); H.set_expression(h, "exhausted")
c = person("coach", (-0.4, 6.4, 0.0), -25.0)
P.pose(c, "hold_tablet")
cam = make_camera()
key_camera(cam, lambda u, f: Vector((-1.2 + 0.3 * u, 4.4, 1.55)),
           lambda u, f: Vector((-0.2 + 0.3 * u, 6.6, 1.45)), lambda u, f: 40.0 + 4 * u, fstop=2.0)
finish(cam, mood="overcast")
