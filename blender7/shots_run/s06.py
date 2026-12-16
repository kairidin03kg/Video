# s06 22.7-26.22: DAY 30, pouring rain - wet oval track, umbrellas, Pip jogs toward camera
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from run_util import *
S = begin(6)
stadium("DAY 30", variant="overcast")
S2.build_wet_track(extent=None, oval=True, puddle_density=0.7, rain=0.8, animate=True)
h = pip(loc=(-8.0, 7.5, 0.0), rz=math.radians(90))
jog(h, 1, S.n24, direction=(1, 0))
H.set_expression(h, "angry")
hp = lambda f: Vector((-8.0 + 1.6 * (f - 1) / 24.0, 7.5, 0.0))
cam = make_camera()
key_camera(cam, lambda u, f: Vector((-1.0, 5.8, 0.45)),
           lambda u, f: hp(f) + Vector((0.0, 0.0, 0.9)), lambda u, f: 35.0 + 10 * u, fstop=2.8)
finish(cam, mood="overcast", reflections=True)
