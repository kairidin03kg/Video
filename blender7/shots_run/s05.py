# s05 16.5-22.7: 2600 kcal - Pip jogs sweating past the stopwatch board, side tracking
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from run_util import *
S = begin(5)
stadium("DAY 7", variant="overcast", crowd="sparse", crowd_density=0.3)
S2.build_stopwatch_board(loc=(4.0, 10.2, 0.0), rot_z=0.0, text="2600")
h = pip(loc=(-4.0, 7.5, 0.0), rz=math.radians(90))
jog(h, 1, S.n24, direction=(1, 0))
H.set_expression(h, "effort")
hp = lambda f: Vector((-4.0 + 1.6 * (f - 1) / 24.0, 7.5, 0.0))
cam = make_camera()
key_camera(cam, lambda u, f: hp(f) + Vector((2.4, -3.8, 1.0)),
           lambda u, f: hp(f) + Vector((0.8 + 0.6 * u, 0.0, 1.05)), lambda u, f: 30.0, fstop=4.0)
finish(cam, mood="overcast")
