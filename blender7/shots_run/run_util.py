# EP8 helpers: Pip из скилла (без оков 1000 LB), бег, табло дня
import math
from common import *
import hero as H
def pip(loc=(0, 0, 0), rz=0.0, cuffs=False):
    h = H.build_hero(location=loc, rotation_z=rz)
    if not cuffs:
        for side in h["cuffs"].values():
            for o in (side if isinstance(side, (list, tuple)) else [side]):
                if o: o.hide_render = True; o.hide_viewport = True
        for o in bpy.data.objects:
            if "Cuff" in o.name or "cuff" in o.name: o.hide_render = True
    return h
RUN = dict(heavy=False, duty=0.38, lift=0.13, lean=12.0, arm_swing=40.0, elbow=80.0, elbow_extra=15.0, head_comp=0.6,
           hip_twist=7.0, chest_twist=9.0, head_nod=2.5, toe_drag=20.0, heel=4.0)
JOG = dict(heavy=False, duty=0.44, lift=0.1, lean=8.0, arm_swing=28.0, elbow=70.0, elbow_extra=10.0)
def run(h, f0, f1, speed=2.6, direction=(1, 0), stride=1.3, **kw):
    p = dict(RUN); p.update(kw); return H.walk_cycle(h, f0, f1, speed=speed, direction=direction, stride=stride, **p)
def jog(h, f0, f1, speed=1.6, direction=(1, 0), stride=1.1, **kw):
    p = dict(JOG); p.update(kw); return H.walk_cycle(h, f0, f1, speed=speed, direction=direction, stride=stride, **p)
def headpos(h):
    bpy.context.view_layer.update(); r = h["rig"]; return r.matrix_world @ r.pose.bones["head"].head
import sky as SKY, stadium as ST, sets2 as S2, people as P
def stadium(text="DAY 365", variant=None, board=(-2.0, 4.0, 26.0, 1.0), detail=0.6, **kw):
    SKY.build_sky(detail=0.6)
    ST.build_stadium(detail=detail, scoreboard=board, variant=variant, **kw)
    if board: ST.set_scoreboard(text)
def person(kind, loc, rz_deg=0.0, **kw):
    return P.build_person(kind, location=loc, rotation_z=math.radians(rz_deg), **kw)
def hold(h, f0, f1, loc):
    """keep Pip's root fixed at loc between frames"""
    for f in (f0, f1):
        h["root"].location = loc; h["root"].keyframe_insert("location", frame=f)
