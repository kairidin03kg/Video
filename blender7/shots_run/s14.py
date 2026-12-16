# s14 57.11-61.18: CTA - Pip faces camera, head & shoulders, slow push-in, blink + look
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from run_util import *
S = begin(14)
stadium("DAY 365")
h = pip(loc=(0.0, 7.5, 0.0), rz=0.0)
H.set_expression(h, "neutral")
for f, b in ((1, 0), (30, 0), (33, 1), (36, 0)): H.set_blink(h, b, frame=f)
H.set_look(h, -0.6, frame=1); H.set_look(h, -0.6, frame=44); H.set_look(h, 0.0, frame=50)
hd = headpos(h)
cam = make_camera()
key_camera(cam, lambda u, f: hd + Vector((0.15, -2.3 + 0.6 * ease(u), -0.15)),
           lambda u, f: hd + Vector((0.0, 0.0, -0.1)), lambda u, f: 50.0, fstop=1.8)
finish(cam, mood="sunset", mood_kw=dict(shadow_mode="front"))
