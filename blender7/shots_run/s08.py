# s08 32.03-36.94: DAY 100 - sprinters pass Pip, then stop; Pip keeps going
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from run_util import *
S = begin(8)
stadium("DAY 100")
h = pip(loc=(-8.0, 7.2, 0.0), rz=math.radians(90))
jog(h, 1, S.n24, direction=(1, 0))
H.set_expression(h, "angry")
a = person("sprinter_blonde", (-10.0, 8.2, 0.0), 90.0)
b = person("sprinter_dark", (-10.8, 6.4, 0.0), 90.0)
P.walk_cycle(a, 1, 60, speed_m_s=3.0, direction=(1, 0)); P.pose(a, "stand", frame=72)
P.walk_cycle(b, 1, 64, speed_m_s=2.9, direction=(1, 0)); P.pose(b, "stand", frame=76)
for p_, f in ((a, 60), (b, 64)):
    p_["root"].keyframe_insert("location", frame=f); p_["root"].keyframe_insert("location", frame=S.n24)
cam = make_camera()
key_camera(cam, lambda u, f: Vector((-6.0 + 6.5 * ease(u), 1.8, 1.4)),
           lambda u, f: Vector((-6.5 + 7.5 * ease(u), 7.5, 0.9)), lambda u, f: 28.0, fstop=5.6)
finish(cam, mood="sunny")
