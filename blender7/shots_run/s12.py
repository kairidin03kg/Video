# s12 48.97-54.24: 15,000 km - high crane over the packed stadium at sunset, tiny Pip on the track
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from run_util import *
S = begin(12)
stadium("DAY 364", variant="aerial")
h = pip(loc=(-10.0, 7.5, 0.0), rz=math.radians(90))
run(h, 1, S.n24, direction=(1, 0))
hp = lambda f: Vector((-10.0 + 2.6 * (f - 1) / 24.0, 7.5, 0.0))
cam = make_camera()
key_camera(cam, lambda u, f: Vector((-4.0 + 4 * u, -6.0 - 6 * ease(u), 3.0 + 12.0 * ease(u))),
           lambda u, f: hp(f) + Vector((0.0, 1.5 + 4 * ease(u), 0.6)), lambda u, f: 32.0 - 8 * ease(u), fstop=11.0)
finish(cam, mood="sunset", mood_kw=dict(shadow_mode="back"))
