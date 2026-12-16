# s02 4.6-8.4: "full marathon every day" - front tracking, Pip runs at camera-left, push in to face
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from run_util import *
S = begin(2)
stadium("DAY 365")
h = pip(loc=(-6.0, 7.5, 0.0), rz=math.radians(90))
run(h, 1, S.n24, direction=(1, 0))
H.set_expression(h, "angry")
for f in (1, 30, 34, 60, 64): H.set_blink(h, 1.0 if f in (32,) else 0.0, frame=f)
H.set_blink(h, 1.0, frame=32)
hp = lambda f: Vector((-6.0 + 2.6 * (f - 1) / 24.0, 7.5, 0.0))
cam = make_camera()
key_camera(cam, lambda u, f: hp(f) + Vector((3.2 - 1.4 * ease(u), -1.6 + 0.5 * ease(u), 1.15)),
           lambda u, f: hp(f) + Vector((0.0, 0.0, 1.05 + 0.2 * u)), lambda u, f: 32.0 + 16 * ease(u), fstop=2.0)
finish(cam, mood="sunset", mood_kw=dict(shadow_mode="back"))
