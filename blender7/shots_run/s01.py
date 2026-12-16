# s01 0-4.6s: ДЕНЬ 365, закат, полный стадион, Пип бежит по задней прямой, камера низко сбоку, трекинг
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from run_util import *
import sky as SKY, stadium as ST
S = begin(1)
SKY.build_sky()
ST.build_stadium(scoreboard=(-2.0, 4.0, 26.0, 1.0)); ST.set_scoreboard("DAY 365")
h = pip(loc=(-12.0, 7.5, 0.0), rz=math.radians(90))
run(h, 1, S.n24, speed=2.6, direction=(1, 0))
H.set_expression(h, "angry")
def hp(f):
    return Vector((-12.0 + 2.6 * (f - 1) / 24.0, 7.5, 0.0))
cam = make_camera()
key_camera(cam, lambda u, f: hp(f) + Vector((2.4 - 0.8 * u, -3.6 + 0.6 * u, 0.3)),
           lambda u, f: hp(f) + Vector((0.3, 0.0, 0.95)), lambda u, f: 24.0 + 4 * u, fstop=2.8,
           roll_fn=lambda u, f: math.radians(-6 + 3 * u))
finish(cam, mood="sunset", mood_kw=dict(shadow_mode="back"))
