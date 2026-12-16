# s09 36.94-41.6: millions of new blood vessels - low tracking on legs/shoes
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from run_util import *
S = begin(9)
stadium("DAY 150")
h = pip(loc=(-6.0, 7.5, 0.0), rz=math.radians(90))
run(h, 1, S.n24, direction=(1, 0))
H.set_expression(h, "angry")
hp = lambda f: Vector((-6.0 + 2.6 * (f - 1) / 24.0, 7.5, 0.0))
cam = make_camera()
key_camera(cam, lambda u, f: hp(f) + Vector((0.2, -1.6, 0.18 + 0.5 * ease(u))),
           lambda u, f: hp(f) + Vector((0.05, 0.0, 0.3 + 0.5 * ease(u))), lambda u, f: 28.0, fstop=2.8)
finish(cam, mood="sunny")
