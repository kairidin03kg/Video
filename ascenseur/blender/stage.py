"""Actor helpers: IK legs/arms, planted steps, faces."""
import bpy, math, numpy as np
from mathutils import Vector as V, Matrix as M, Quaternion as Q
import chars
FPS = 24
fr = lambda t: int(round(t*FPS))+1
def rot2(p, a): return np.array([p[0]*math.cos(a)-p[1]*math.sin(a), p[0]*math.sin(a)+p[1]*math.cos(a)])
class Actor:
    def __init__(s, name, build):
        s.name = name; s.R, s.H, s.O = build(); s.R.rotation_mode = 'XYZ'; s.track = []; s.T = {}; P = s.R.pose.bones
        s.base = {b.name: tuple(b.rotation_euler) for b in P}
        for S in ('.L', '.R'):
            for kind, tip, end in (('foot', 'shin', 'foot'), ('hand', 'forearm', 'hand')):
                e = bpy.data.objects.new(f'{name}_{kind}{S}', None); bpy.context.collection.objects.link(e); e.rotation_mode = 'QUATERNION'; s.T[kind+S] = e
                c = P[tip+S].constraints.new('IK'); c.target = e; c.chain_count = 2; c.use_stretch = False; c.iterations = 60
                P[tip+S].lock_ik_y = P[tip+S].lock_ik_z = True
                if kind == 'foot':
                    k = P['foot'+S].constraints.new('COPY_ROTATION'); k.target = e
                else: c.influence = 0
            P['shin'+S].rotation_euler.x = .5; P['thigh'+S].rotation_euler.x = -.25; P['forearm'+S].rotation_euler.x = -.35
            s.base['forearm'+S] = (-.35, 0, 0)
        s.foot_rest = {S: (np.array(s.R.data.bones['foot'+S].head_local), s.R.data.bones['foot'+S].matrix_local.to_quaternion()) for S in ('.L', '.R')}
        s.p = np.zeros(2); s.y = 0.
    # -- raw keys
    def k(s, o, path, t, v):
        setattr(o, path, v); o.keyframe_insert(path, frame=fr(t))
    def body(s, t, p, yaw, dz=-.012):
        s.p = np.array(p, float); s.y = yaw; s.k(s.R, 'location', t, (*s.p, dz)); s.k(s.R, 'rotation_euler', t, (0, 0, yaw)); s.track.append((t, *s.p, yaw))
    def foot(s, S, t, p, yaw, z=0, pitch=0):
        h, q = s.foot_rest[S]; e = s.T['foot'+S]; o = rot2(h, yaw)
        s.k(e, 'location', t, (p[0]+o[0], p[1]+o[1], h[2]+z)); s.k(e, 'rotation_quaternion', t, Q((0, 0, 1), yaw) @ Q((1, 0, 0), pitch) @ q)
    def at(s, t):
        a = np.array(sorted(s.track, key=lambda r: r[0])); return np.array([np.interp(t, a[:, 0], a[:, i]) for i in (1, 2, 3)])
    def pt(s, t, l):
        """local point -> world, following the body"""
        x, y, a = s.at(t); q = rot2(l, a); return (x+q[0], y+q[1], l[2])
    def tp(s, t, p, yaw):
        if s.track: s.body(t-1/FPS, s.p, s.y); [s.foot(S, t-1/FPS, s.p, s.y) for S in ('.L', '.R')]
        yaw = math.radians(yaw); s.body(t, p, yaw); [s.foot(S, t, p, yaw) for S in ('.L', '.R')]
    def walk(s, t0, t1, pts, yaw=None, stride=.34, lift=.065, swing=.38, bob=.012, first='.R', rear=0):
        """planted steps along pts; yaw = final heading in degrees"""
        P = [s.p]+[np.array(p, float) for p in pts]; L = np.cumsum([0]+[np.linalg.norm(b-a) for a, b in zip(P, P[1:])])
        X = lambda u: np.array([np.interp(u*L[-1], L, [p[i] for p in P]) for i in (0, 1)])
        def head(u):
            d = X(min(1, u+.06))-X(max(0, u-.06)); return math.atan2(d[0], -d[1])
        y0 = s.y; yf = head(.98) if yaw is None else math.radians(yaw); n = max(2, math.ceil(L[-1]/stride)); fp = {S: (s.p.copy(), s.y) for S in ('.L', '.R')}
        un = lambda a, r: a+2*math.pi*round((r-a)/(2*math.pi)); side = first; ycur = y0; B = s.R.pose.bones
        s.body(t0, s.p, s.y)
        for i in range(n+1):
            a = t0+(t1-t0)*i/(n+1); b = t0+(t1-t0)*(i+1)/(n+1); last = i >= n-1
            u = min(1, (i+.55)/n); lu = min(1, (i+1.05)/n); hy = un(yf if (last or yaw is not None and lu > .93 or rear) else head(lu), ycur)
            tgt = X(lu); o = fp[side]; s.foot(side, a, *o); m = (o[0]+tgt)/2; s.foot(side, (a+b)/2, m, (o[1]+hy)/2, lift, .28); s.foot(side, b, tgt, hy); fp[side] = (tgt, hy)
            ycur = hy; far = np.linalg.norm(tgt-X(u)); s.body((a+b)/2, X(min(1, (i+.1)/n)) if i else (s.p+X(.1/n))/2, (s.y+hy)/2, -.018)
            s.body(b, X(u) if i < n else X(1), hy, -.030-bob if i < n else -.012); w = swing if i < n else 0; g = 1 if side == '.R' else -1
            for S, sg in (('.L', -g), ('.R', g)): s.pose(b, {'upper_arm'+S: (sg*w, 0, 0)})
            s.pose(b, {'hips': (0, -g*w*.18, 0)}); side = '.L' if side == '.R' else '.R'
        s.track.append((t1, *s.p, s.y))
    def turn(s, t0, t1, yaw): s.walk(t0, t1, [s.p+[.001, 0]], yaw, swing=.08, lift=.035, bob=0)
    def pose(s, t, d):
        for b, r in d.items():
            q = s.base[b]; s.R.pose.bones[b].rotation_euler = [x+y for x, y in zip(q, r)]; s.R.pose.bones[b].keyframe_insert('rotation_euler', frame=fr(t))
    def look(s, t, yaw=0, pitch=0, roll=0): s.pose(t, {'head': (pitch, yaw, roll)})
    def hold(s, t0, t1, d, d1=None): s.pose(t0, d); s.pose(t1, d1 or d)
    def reach(s, S, keys, tin=.3, tout=.35, up=0):
        """keys: [(t, world pos)]. IK blends in before the first and out after the last"""
        c = s.R.pose.bones['forearm'+S].constraints['IK']; e = s.T['hand'+S]
        for t, v in ((keys[0][0]-tin, 0), (keys[0][0], 1), (keys[-1][0], 1), (keys[-1][0]+tout, 0)): c.influence = v; c.keyframe_insert('influence', frame=fr(t))
        s.k(e, 'location', keys[0][0]-tin-.04, keys[0][1])
        if up:   # start the solver from a raised arm
            for t, v in ((keys[0][0]-tin, 0), (keys[0][0], up), (keys[-1][0], up), (keys[-1][0]+tout, 0)): s.pose(t, {'upper_arm'+S: (v, 0, 0)})
        for t, p in keys: s.k(e, 'location', t, tuple(p))
    def fist(s, S, t, amt=1, point=False):
        g = 1 if S == '.L' else -1
        for f in ('index', 'middle', 'ring', 'pinky'):
            a = 0 if (point and f == 'index') else amt*1.15; s.pose(t, {f'{f}1{S}': (0, 0, g*a), f'{f}2{S}': (0, 0, g*a)})
    def shape(s, key, t, v):
        for o in s.O.values():
            kb = o.data.shape_keys and o.data.shape_keys.key_blocks.get(key)
            if kb: kb.value = v; kb.keyframe_insert('value', frame=fr(t))
    def blink(s, ts):
        for t in ts: s.shape('blink', t-.09, 0); s.shape('blink', t, 1); s.shape('blink', t+.1, 0)
def addkey(ob, name, parts):
    if not ob.data.shape_keys: ob.shape_key_add(name='Basis')
    v = [p for a, _ in parts for p in a]; assert len(v) == len(ob.data.vertices), (ob.name, len(v), len(ob.data.vertices))
    k = ob.shape_key_add(name=name, from_mix=False); k.data.foreach_set('co', np.array(v, float).ravel()); k.value = 0; k.slider_max = 1.5
def faces(hero, papi):
    H = hero.H; O = hero.O; X = np.linspace(-.13, .15, 9)
    for s, S in ((1, '.L'), (-1, '.R')):
        addkey(O['eye'+S], 'blink', [H.disc(.30*s, .0, .095, .012)]); addkey(O['eye'+S], 'wide', [H.disc(.30*s, .03, .10, .18)])
        addkey(O['glint'+S], 'blink', [H.disc(.30*s+.028, .0, .002, .002, -.004)])
        addkey(O['brow'+S], 'sad', [H.line([(.17*s, .36), (.30*s, .32), (.43*s, .235)], .0088)]); addkey(O['brow'+S], 'wide', [H.line([(.19*s, .36), (.30*s, .395), (.43*s, .35)], .0088)])
        P = papi.H; W = papi.O
        addkey(W['eye'+S], 'blink', [P.disc(.29*s, .03, .07, .010)]); addkey(W['glint'+S], 'blink', [P.disc(.29*s+.02, .03, .002, .002, -.004)])
        addkey(W['brow'+S], 'wide', [chars.tube([P.at(.13*s, .345, .008), P.at(.28*s, .345, .012), P.at(.46*s, .235, .006)], [.013, .020, .008], 14)])
    addkey(O['mouth'], 'sad', [H.line([(x, -.345-1.7*(x-.01)**2) for x in X], .0078, taper=.6)])
    for a, z, w, h in ((hero, -.405, .10, .085), (papi, -.545, .10, .075)):
        mat = bpy.data.materials['black']; o = chars.finish(chars.mesh(a.name+'_open', [a.H.disc(0, z, .02, .003, -.003)]), mat, 0); addkey(o, 'open', [a.H.disc(0, z, w, h, .003)]); chars.pin(o, a.R, 'head'); a.O['open'] = o
