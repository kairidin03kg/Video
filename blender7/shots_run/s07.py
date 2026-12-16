# s07 26.22-32.03: heart grows stronger - tight tracking close-up, effort -> calm face
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from run_util import *
S = begin(7)
stadium("DAY 60")
h = pip(loc=(-6.0, 7.5, 0.0), rz=math.radians(90))
run(h, 1, S.n24, direction=(1, 0))
H.set_expression(h, "effort")
H.set_expression(h, "effort", frame=1); H.set_expression(h, "effort", frame=70)
H.set_expression(h, "neutral", frame=90)
hp = lambda f: Vector((-6.0 + 2.6 * (f - 1) / 24.0, 7.5, 0.0))
cam = make_camera()
key_camera(cam, lambda u, f: hp(f) + Vector((1.2, -2.0, 1.1)),
           lambda u, f: hp(f) + Vector((0.1, 0.0, 0.95)), lambda u, f: 45.0 + 10 * u, fstop=1.8)
finish(cam, mood="sunny")
