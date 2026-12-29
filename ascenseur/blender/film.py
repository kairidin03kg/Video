"""Builds the whole film as grey.blend. python film.py OUT.blend voice.wav words_fr.json"""
import sys, os, math, json, wave, bpy, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import chars, stage
from stage import Actor, fr, FPS, V, Q, rot2
out, wav, words = sys.argv[1:4]; chars.VOX = 1.7
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.fps = FPS
WD = json.load(open(words)); END = WD['duration']; T0 = WD['timer_start']; S.frame_start = 1; S.frame_end = int(END*FPS)
C = bpy.context.collection; G = {}
def col(o, v): o.color = (v, v, v, 1) if isinstance(v, (int, float)) else (*v, 1); return o
def box(name, c, s, v=.6):
    c = np.array(c, float); s = np.array(s, float)/2; q = [c+s*[a, b, d] for a in (-1, 1) for b in (-1, 1) for d in (-1, 1)]
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in q], [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
    o = bpy.data.objects.new(name, me); C.objects.link(o); G[name] = o; return col(o, v)
def cyl(name, c, r, h, v=.6, axis='z'):
    q = chars.ell((0, 0, 0), (r, r, h/2), 24, 6, lambda p: np.array([*(p[:2]/max(1e-6, math.hypot(*p[:2]))*r if abs(p[2]) < h*.49 else p[:2]), h/2*np.sign(p[2]) if abs(p[2]) > h*.2 else 0]))
    o = chars.mesh(name, [q]); o.data.polygons.foreach_set('use_smooth', [False]*len(o.data.polygons)); o.location = c; G[name] = o
    if axis == 'x': o.rotation_euler.y = math.pi/2
    return col(o, v)
def text(name, body, c, size, face, v=.05):
    """face: direction the text looks at, '-y', '+y', '-x'"""
    k = bpy.data.curves.new(name, 'FONT'); k.body = body; k.size = size; k.align_x = 'CENTER'; k.align_y = 'CENTER'; k.extrude = .002
    o = bpy.data.objects.new(name, k); C.objects.link(o); o.location = c; o.rotation_euler = (math.pi/2, 0, {'-y': 0, '+y': math.pi, '-x': -math.pi/2}[face]); G[name] = o; return col(o, v)
def anim(o, path, keys, idx=-1):
    for t, v in keys: setattr(o, path, v); o.keyframe_insert(path, frame=fr(t))
g = lambda v: (v, v, v, 1)

# ================= SETS
# lift
box('cab_floor', (0, .85, -.03), (1.8, 1.7, .06), .42); box('cab_ceil', (0, .85, 2.33), (1.8, 1.7, .06), .5); box('cab_back', (0, 1.73, 1.15), (1.8, .06, 2.3), .62)
box('cab_L', (-.93, .85, 1.15), (.06, 1.7, 2.3), .56); box('cab_R', (.93, .85, 1.15), (.06, 1.7, 2.3), .58)
box('cab_front1', (-.9, 0, 1.15), (.6, .08, 2.5), .55); box('cab_front2', (.9, 0, 1.15), (.6, .08, 2.5), .55); box('cab_front3', (0, 0, 2.27), (1.2, .08, .46), .55)
box('door_L', (-.3, .0, 1.02), (.6, .04, 2.04), .72); box('door_R', (.3, .0, 1.02), (.6, .04, 2.04), .72)
box('rail', (0, 1.66, .9), (1.5, .04, .05), .4)
box('panel', (.895, .35, 1.12), (.02, .2, 1.02), .8)
for i in range(1, 10):
    z = .60+i*.092+(.092 if i >= 8 else 0); cyl(f'btn{i}', (.882, .35, z), .03, .02, .95, 'x'); text(f'num{i}', str(i), (.869, .35, z), .038, '-x')
BM = (.88, .35, .60+8*.092); B1 = (.88, .35, .692)
cyl('btnX', BM, .034, .024, .8, 'x'); anim(G['btnX'], 'color', [(3.3, g(.8)), (3.45, (1, .75, .1, 1)), (3.6, g(.8)), (4.35, g(.8)), (4.45, (1, .72, .05, 1))])
anim(G['btnX'], 'hide_render', [(0, True), (3.2, False), (73.0, True)])
anim(G['btn1'], 'color', [(54, g(.95)), (55.2, g(.95)), (55.25, g(.6)), (55.5, g(.95))])
box('disp_box', (0, .06, 2.17), (.5, .04, .2), .12); text('disp', '7', (0, .085, 2.17), .16, '+y', .95)
# corridor in 4 slices, so that the light can die slice by slice
YS = [0, -1.25, -2.5, -3.75, -5]
off = [None, 40.95, 40.15, 39.35]
for i in range(4):
    a, b = YS[i], YS[i+1]; m = (a+b)/2; L = -b+a
    N = [box(f'cor_floor{i}', (0, m, -.03), (2.4, L, .06), .45), box(f'cor_ceil{i}', (0, m, 2.53), (2.4, L, .06), .55), box(f'corr_R{i}', (1.23, m, 1.25), (.06, L, 2.5), .62)]
    if i == 2: N += [box(f'corr_L{i}', (-1.23, -2.75, 1.25), (.06, .5, 2.5), .62), box('corr_L2b', (-1.23, -3.375, 2.3), (.06, .75, .4), .62)]
    elif i == 3: N += [box(f'corr_L{i}', (-1.23, -4.6, 1.25), (.06, .8, 2.5), .62), box('corr_L3b', (-1.23, -3.975, 2.3), (.06, .45, .4), .62), box('cor_end', (0, -5.03, 1.25), (2.4, .06, 2.5), .6)]
    else: N += [box(f'corr_L{i}', (-1.23, m, 1.25), (.06, L, 2.5), .62)]
    lamp = cyl(f'lamp{i}', (0, m, 2.46), .16, .07, 1.0)
    t = off[i] or 51.75
    for o in N: c = o.color[0]; d = .05 if i else .20; anim(o, 'color', [(0, g(c)), (t, g(c)), (t+.12, g(d))])
    anim(lamp, 'color', [(0, g(1)), (t, g(1)), (t+.08, g(.1))])
box('rug', (0, -2.2, .004), (.9, 2.6, .012), .36); box('frame1', (1.19, -2.1, 1.5), (.03, .35, .45), .4); box('frame2', (-1.19, -1.9, 1.5), (.03, .4, .3), .4); box('coat', (-1.12, -.75, 1.35), (.12, .34, .8), .33); box('shelf', (1.08, -3.2, .4), (.24, .8, .8), .5)
box('sign', (0, -.07, 2.27), (.62, .06, .32), .08); text('timer', '', (0, -.105, 2.27), .27, '-y', (1, .25, .15)); text('timer_in', '', (0, .087, 2.17), .16, '+y', (1, .25, .15))
box('call_plate', (1.19, -.7, 1.1), (.02, .14, .24), .3); cyl('call', (1.175, -.7, 1.1), .042, .03, .35, 'x'); anim(G['call'], 'color', [(60, g(.3)), (62.35, g(.3)), (62.45, (1, .72, .05, 1)), (72.2, (1, .72, .05, 1)), (72.35, g(1))])
CALL = np.array((1.16, -.7, 1.1))
# kitchen
K = [box('kit_floor', (-2.43, -3.6, -.03), (2.34, 2.8, .06), .45), box('kit_W', (-3.63, -3.6, 1.25), (.06, 2.8, 2.5), .6), box('kit_S', (-2.43, -5.03, 1.25), (2.34, .06, 2.5), .57), box('kit_N', (-2.43, -2.2, 1.25), (2.34, .06, 2.5), .57),
     box('stove', (-3.28, -3.6, .44), (.62, .7, .88), .72), box('counter', (-3.28, -4.45, .44), (.62, .98, .88), .5), box('window', (-3.59, -3.6, 1.65), (.02, .8, .7), .9)]
cyl('hob', (-3.25, -3.6, .89), .17, .03, .15); cyl('knob', (-2.96, -3.5, .72), .035, .04, .2, 'x'); PAN = np.array((-3.25, -3.6, .93)); cyl('pan', PAN, .2, .05, .2); box('pan_h', (-2.93, -3.6, .94), (.3, .035, .03), .15)
rng = np.random.default_rng(3)
for i in range(16):
    a = rng.uniform(0, 6.28); r = .15*math.sqrt(rng.uniform()); o = box(f'potato{i}', (0, 0, 0), (.062, .04, .036), .88); p = PAN+[r*math.cos(a), r*math.sin(a), .045]; ro = rng.uniform(0, 3)
    for t in np.arange(8.2, 11, .2):
        hop = rng.uniform(0, .035) if rng.uniform() < .5 else 0; o.location = p+[0, 0, hop]; o.keyframe_insert('location', frame=fr(t)); o.rotation_euler = (hop*20, 0, ro); o.keyframe_insert('rotation_euler', frame=fr(t))
for i in range(5):
    o = chars.mesh(f'steam{i}', [chars.ell((0, 0, 0), (.05, .05, .07), 12, 8)]); col(o, .97); G[f'steam{i}'] = o
    for t0 in np.arange(7+i*.35, 38, 1.75): 
        x = PAN+[.09*math.sin(i*2.1), .09*math.cos(i*2.1), .06]
        for dt, z, s in ((0, 0, .1), (.8, .16, .42), (1.65, .34, .05)): o.location = x+[.03*math.sin(i+dt*3), 0, z]; o.scale = (s,)*3; [o.keyframe_insert(q, frame=fr(t0+dt)) for q in ('location', 'scale')]
for o in K:
    c = o.color[0]; anim(o, 'color', [(0, g(c)), (39.0, g(c)), (39.12, g(.06))])
# home (far away, x = 20)
box('home_floor', (20, -1.6, -.03), (3.6, 3.3, .06), .5); box('home_out', (20, .8, -.03), (3.6, 1.6, .06), .35); box('home_w1', (18.9, .04, 1.25), (1.4, .08, 2.5), .66); box('home_w2', (21.1, .04, 1.25), (1.4, .08, 2.5), .66); box('home_w3', (20, .04, 2.3), (.8, .08, .4), .66); box('home_far', (20, 1.63, 1.25), (3.6, .06, 2.5), .3)
d = box('home_door', (.4, 0, 1.05), (.8, .05, 2.1), .42); d.location = (19.6, .04, 0); anim(d, 'rotation_euler', [(79.7, (0, 0, 0)), (80.7, (0, 0, 1.75))])
box('mat', (20.75, -.42, .006), (.62, .42, .012), .34); box('hook', (21.0, -.02, 1.6), (.5, .05, .05), .3); box('coat2', (21.05, -.1, 1.25), (.32, .12, .66), .4); box('bench', (21.45, -.42, .22), (.5, .4, .44), .55)
for i, x in enumerate((20.53, 20.66)): s = chars.mesh(f'boot{i}', [chars.shoe(0, .14, .06, .085)]); s.location = (x-.0, -.40, .012); col(s, .55)
sl = chars.mesh('slipper_home', [chars.shoe(0, .165, .08, .078)]); sl.location = (20.88, -.40, .012); col(sl, .9); anim(sl, 'hide_render', [(0, False), (60, True)])
pr = box('slip_print', (20.88, -.45, .0135), (.13, .29, .002), .44)

# ================= ACTORS
hero = Actor('Hero', chars.hero); papi = Actor('Papi', chars.papi); stage.faces(hero, papi)
shade = dict(hero_jacket=.42, hero_collar=.34, hero_pants=.5, hero_tuft=.12, hero_shoe=.68, papi_vest=.5, papi_shirt=.86, papi_pants=.38, papi_hair=.75, papi_brow=.7, papi_moustache=.72, papi_nose=.75, slipper=.9, papi_sock=.55, cap=.3, papi_head=.88, hero_head=.97)
def paint(o):
    n = o.name
    v = next((v for k, v in shade.items() if n.startswith(k)), .9)
    if any(k in n for k in ('eye', 'mouth', 'open')) or 'hero_brow' in n: v = .03
    if 'glint' in n: v = 1
    col(o, v)
    if 'ink' in o.modifiers: o.modifiers.remove(o.modifiers['ink'])
hcap = chars.cap(hero.H, hero.R); hcap.name = 'cap_hero'
free = chars.cap(papi.H, papi.R); free.name = 'cap_free'; free.modifiers.clear(); free.parent = None; free.vertex_groups.clear()
c = chars.coords(free)-papi.H.c; free.data.vertices.foreach_set('co', c.ravel())
for o in S.objects:
    if o.type == 'MESH' and ('ink' in o.modifiers or o.name.startswith(('hero_', 'papi_', 'cap_', 'slipper'))) and o.name not in ('slipper_home',) and not o.name.startswith('cap_') or o.name in ('cap', 'cap_hero', 'cap_free'): paint(o)
TK, TL = 67.35, 68.35
anim(papi.O['cap'], 'hide_render', [(0, False), (TK, True)]); anim(free, 'hide_render', [(0, True), (TK, False), (TL, True)]); anim(hcap, 'hide_render', [(0, True), (TL, False)]); anim(hero.O['tuft'], 'hide_render', [(0, False), (TL, True)])

h, p = hero, papi
# --- scene 1
h.tp(0, (0, .95), 0); p.tp(0, (-1.8, -3.6), 100)
h.look(0, .15, -.28); h.look(1.6, .1, -.25); h.look(2.6, -.1, -.05); h.look(3.4, .55, 0); h.shape('wide', 3.3, 0); h.shape('wide', 3.6, .7); h.shape('wide', 5, .3)
h.walk(3.7, 5.0, [(.37, .64)], 65); h.look(5, .05, .02)
h.fist('.R', 4.8, 0); h.fist('.R', 5.1, 1, True); h.reach('.R', [(5.45, (.56, .43, 1.20)), (5.74, (.69, .41, 1.245)), (5.95, (.69, .41, 1.245)), (6.1, (.6, .42, 1.18))], .4); h.fist('.R', 6.3, 1, True); h.fist('.R', 6.6, .1)
h.tp(6.6, (.1, .95), 0); h.look(6.6, 0, 0); h.look(8, 0, -.03)
for s, k in (('door_L', -1), ('door_R', 1)):
    o = G[s]; X = .3*k; Y = .86*k; anim(o, 'location', [(6.7, (0, 0, 0)), (7.9, (Y-X, 0, 0)), (72.6, (Y-X, 0, 0)), (73.3, (0, 0, 0))])
p.walk(8.3, 11.0, [(-.9, -3.5), (-.2, -2.7), (0, -1.75)], 180, stride=.36, lift=.03, swing=.2); p.look(10.9, 0, -.05); p.look(11.7, .12, -.12); p.look(12.4, -.08, -.08)
p.fist('.R', 11.0, 0); p.fist('.R', 11.4, 1, True); p.reach('.R', [(11.55, p.pt(11.5, (-.34, -.30, 1.16))), (11.8, p.pt(11.5, (-.32, -.34, 1.22))), (12.1, p.pt(11.5, (-.34, -.30, 1.16))), (12.6, p.pt(11.5, (-.34, -.30, 1.16)))]); p.fist('.R', 13, .1)
h.shape('mouth', 0, 0); h.shape('wide', 13.0, .2); h.shape('wide', 13.5, 1.1); h.shape('sad', 13.4, 0); h.shape('sad', 14.6, .8); h.look(13.2, 0, 0); h.look(14.8, 0, .06); h.shape('wide', 17, .5)
p.shape('wide', 11, 0); p.shape('wide', 11.5, .8); p.shape('wide', 13, .2); p.look(15, 0, -.05); p.look(16.6, 0, -.12, .06)
# --- scene 2
h.look(17.6, 0, .0); h.look(18.3, 0, -.4); h.look(19.6, 0, -.4); h.look(20.1, 0, 0); h.shape('wide', 18, 1); h.shape('sad', 18, .4)
h.walk(19.9, 21.6, [(.08, -1.0)], 0)
tug = [22.45, 22.9, 23.25, 23.7, 24.0, 24.7, 25.1, 25.6, 26.0, 26.6]
h.reach('.R', [(22.3, (-.2, -1.36, .90))]+[(t, (-.2, -1.30+(.06 if i % 2 else 0), .86)) for i, t in enumerate(tug)], .4); p.reach('.L', [(22.2, (-.26, -1.52, .74))]+[(t, (-.2, -1.43+(.06 if i % 2 else 0), .80)) for i, t in enumerate(tug)], .4)
h.fist('.R', 22.1, 0); h.fist('.R', 22.45, 1); h.fist('.R', 26.6, 1); h.fist('.R', 26.9, .1)
for i, t in enumerate(tug): h.pose(t, {'spine': (-.10 if i % 2 else .02, 0, 0)})
h.pose(27, {'spine': (0, 0, 0)}); h.look(24.5, 0, 0); h.look(25.0, .1, -.05); h.look(26, -.08, .02); h.look(27.4, 0, 0); h.shape('sad', 24.4, 1)
p.look(22.3, 0, .0); p.look(22.8, -.1, .18); p.look(24.5, 0, -.05); p.shape('wide', 27.2, 0); p.shape('wide', 27.6, 1); p.shape('wide', 30, 0)
p.fist('.R', 27.2, 0); p.fist('.R', 27.5, 1, True); p.reach('.R', [(27.65, p.pt(27, (-.2, -.26, 1.08))), (28.0, p.pt(27, (-.2, -.28, 1.13))), (28.7, p.pt(27, (-.2, -.26, 1.08)))]); p.fist('.R', 29.1, .1)
p.look(28.2, .1, -.05); p.look(29.2, 0, 0)
p.walk(29.0, 35.9, [(-.32, -3.1), (-.95, -3.62), (-2.62, -3.62)], -90, stride=.23, lift=.022, swing=.16, bob=.006)
h.look(29.5, 0, 0); h.look(32, .25, .02); h.look(35, .3, .0); h.reach('.R', [(29.6, (-.05, -1.38, .98)), (30.4, (-.05, -1.40, .98))], .4, .6)
p.fist('.R', 36.2, .6); p.reach('.R', [(36.45, (-2.86, -3.46, .77)), (36.8, (-2.86, -3.46, .77)), (37.05, (-2.86, -3.50, .75))]); p.look(36.4, .1, .22); p.look(37.3, 0, .05); p.fist('.R', 37.5, .1)
anim(G['knob'], 'rotation_euler', [(36.8, (0, math.pi/2, 0)), (37.05, (1.5, math.pi/2, 0))])
# --- scene 3
h.look(37.7, 0, 0); h.walk(37.7, 39.3, [(.28, -2.55)], -20, stride=.36, swing=.6); h.look(39.4, .35, 0); h.shape('wide', 39.2, .3); h.shape('wide', 39.5, 1.1); h.look(40.2, -.1, -.15); h.look(40.9, .1, -.2)
p.walk(37.7, 41.6, [(-.95, -3.62), (-.38, -3.15)], 178, stride=.36, lift=.035, swing=.35)
h.turn(41.0, 41.6, 180); y0 = 180
h.walk(41.65, 44.5, [(.12, -1.0)], 180, stride=.36, swing=.5); p.walk(41.75, 44.7, [(-.22, -1.72)], 180, stride=.30, lift=.03, swing=.2, first='.L')
def link(t):
    a, b = h.at(t), p.at(t); m = (a[:2]+b[:2])/2; return m
ts = np.arange(41.9, 44.4, .125)
h.reach('.L', [(t, (link(t)[0]-.02, link(t)[1]+.10, .82)) for t in ts], .3, .4); p.reach('.R', [(t, (link(t)[0]-.0, link(t)[1]-.06, .78)) for t in ts], .3, .4)
h.fist('.L', 41.7, .1); h.fist('.L', 41.95, 1); h.fist('.L', 44.4, 1); h.fist('.L', 44.8, .15)
h.look(42, 0, 0); h.look(43.9, 0, .02); h.look(44.8, 0, .24); h.look(46.2, .05, .28); h.shape('wide', 43.5, .6); h.shape('wide', 44.3, 0); h.shape('sad', 43.5, 1.2)
p.look(44.6, 0, 0); p.look(46.3, 0, .08); p.look(46.9, 0, .16); p.look(47.6, .08, .02); p.look(48.6, 0, 0); p.shape('wide', 46.2, .3); p.shape('wide', 47.6, 1); p.shape('wide', 48.8, .4)
h.turn(48.45, 49.2, -25+360); h.look(48.9, 0, .2); h.look(49.7, 0, .02); h.look(50.6, 0, .26); h.pose(49.4, {'spine': (0, 0, 0)}); h.pose(50.4, {'spine': (.08, 0, 0)}); h.pose(52.3, {'spine': (0, 0, 0)})
p.walk(50.2, 51.0, [(-.14, -1.56)], 155, stride=.25, lift=.03, swing=.1); p.reach('.R', [(51.35, (.20, -1.27, 1.10)), (51.55, (.20, -1.27, 1.065)), (52.1, (.20, -1.27, 1.07))], .45); p.look(51.3, 0, .0); p.look(51.9, .1, .1)
h.look(51.4, 0, .2); h.look(51.8, 0, -.05)
# --- scene 4
h.walk(52.15, 53.7, [(.1, -.1), (.37, .64)], 65+360-0, stride=.36, swing=.5); p.walk(52.3, 54.3, [(-.12, -.2), (-.4, .72)], 40, stride=.3, lift=.03, swing=.25)
h.fist('.R', 53.9, 0); h.fist('.R', 54.4, 1, True); W1 = np.array((.68, .415, .785)); aw = np.array((.60, .43, .82))
h.reach('.R', [(54.8, aw), (55.2, W1), (55.4, W1), (55.7, aw), (56.35, aw), (56.5, W1), (56.62, aw), (56.8, W1), (56.95, aw), (57.1, W1), (57.25, aw), (57.4, W1), (57.8, W1), (58.3, aw)], .4, .5); h.look(54.4, 0, .25); h.look(55.8, 0, .22); h.look(56.1, .05, -.25); h.look(56.5, 0, .25); h.fist('.R', 58.8, .1); h.look(58.6, 0, .1)
h.shape('sad', 54, .8); h.shape('wide', 56, .8)
p.look(54.4, .1, 0); p.look(57.6, .1, 0); p.look(58.7, -.75, .03); p.look(60.4, -.75, .03); p.look(62.8, -.6, 0); p.look(63.8, 0, 0); p.shape('wide', 58, 0); p.shape('wide', 59, .9); p.shape('wide', 61, .2)
h.walk(61.0, 61.7, [(.5, .6)], 10+360, stride=.2, swing=.1); h.look(61.6, .2, 0); h.shape('wide', 63.3, .3); h.shape('wide', 63.7, 1.2); h.look(63.3, .2, 0); h.look(64.2, .1, .05); h.turn(64.75, 65.3, -88+360); h.look(65.0, 0, 0)
p.walk(64.0, 65.2, [(-.21, .60)], 90, stride=.25, lift=.03, swing=.1)
h.reach('.R', [(65.6, (.14, .84, .90)), (66.0, (.18, .84, .88)), (66.3, (.14, .84, .90)), (67.6, (.14, .84, .88))], .3, .6); p.reach('.L', [(65.55, (.03, .83, .76)), (66.0, (.07, .83, .77)), (66.3, (.03, .83, .78)), (67.6, (.03, .83, .76))], .4, .5); h.fist('.R', 65.4, .1); h.fist('.R', 65.65, 1); h.fist('.R', 67.7, 1); h.fist('.R', 68, .1)
for t, r in ((65.4, 0), (65.8, .1), (66.3, .02), (66.7, .0), (68.0, .02), (68.6, .02), (69.2, 0)): h.pose(t, {'spine': (r, 0, 0)})
h.look(65.6, .12, -.03); h.look(66.0, -.12, 0); h.look(66.5, .12, 0); h.look(67.1, 0, 0); h.look(68.1, 0, .13); h.look(69.0, 0, .05); h.shape('sad', 65.4, 1.3)
for t, r in ((66.7, 0), (67.3, .0), (68.2, .03), (68.7, 0)): p.pose(t, {'chest': (r, 0, 0)})
p.look(66.6, 0, -.02); p.look(67.3, 0, .1); p.look(68.6, 0, 0)
S.view_layers[0].update()
def headpos(a, t):
    S.frame_set(fr(t)); b = a.R.matrix_world @ a.R.pose.bones['head'].matrix @ a.R.data.bones['head'].matrix_local.inverted(); return b @ V(a.H.c), (b.to_quaternion())
hp, hq = headpos(p, TK); kp, kq = headpos(h, TL)
free.rotation_mode = 'QUATERNION'; path = [(TK, V(hp), hq, 1), (TK+.35, (V(hp)*.72+V(kp)*.28)+V((0, -.03, .13)), hq.slerp(kq, .3), 1.01), (TK+.7, (V(hp)*.2+V(kp)*.8)+V((0, -.02, .14)), hq.slerp(kq, .85), 1.03), (TL, V(kp), kq, 1.04)]
for t, l, q, s in path: free.location = l; free.rotation_quaternion = q; free.scale = (s,)*3; [free.keyframe_insert(k, frame=fr(t)) for k in ('location', 'rotation_quaternion', 'scale')]
p.fist('.R', 66.9, .1); p.fist('.R', 67.3, .7); p.fist('.R', 68.4, .7); p.fist('.R', 68.7, .1)
grip = lambda t, l: V(l)+V((-.06, -.24, .0))
p.reach('.R', [(67.2, grip(0, hp))]+[(t, grip(t, l)) for t, l, *_ in path]+[(TL+.15, V(kp)+V((-.12, -.30, .10)))], .45, .4, up=-2.1)
p.walk(68.75, 70.5, [(-.02, .1), (.2, -.45), (.46, -.76)], 135, stride=.32, lift=.035, swing=.25)
h.shape('sad', 69, 1.2); h.shape('wide', 69.3, 0); h.shape('wide', 69.9, 1); h.turn(69.3, 69.8, -20+360); h.walk(70.2, 71.4, [(-.25, .62)], 25+360, stride=.3); h.reach('.L', [(70.9, h.pt(71.4, (.22, -.34, 1.02))), (72.7, h.pt(71.4, (.24, -.38, 1.05))), (73.2, h.pt(71.4, (.22, -.28, .9)))], .5, .2)
p.look(70.5, 0, 0); p.look(70.9, .75, -.05); p.look(71.9, .75, -.08); p.shape('wide', 70.3, .3); p.shape('wide', 71, 1); p.fist('.R', 71, .1); p.fist('.R', 71.4, 1, True)
p.reach('.R', [(71.5, (.90, -.83, 1.0)), (72.05, (.92, -.81, 1.03)), (72.3, (.985, -.765, 1.05)), (72.45, (.985, -.765, 1.05)), (72.6, (.90, -.8, 1.0))], .4); p.look(72.1, .1, 0); p.look(72.45, .6, -.05); p.turn(72.5, 73.0, 160)
p.reach('.L', [(72.85, p.pt(73, (.27, -.22, 1.12))), (73.0, p.pt(73, (.20, -.22, 1.14))), (73.15, p.pt(73, (.30, -.22, 1.12))), (73.3, p.pt(73, (.2, -.22, 1.14)))], .3, up=-1.6); p.tp(73.55, (0, -30), 0)
# --- scene 5
h.tp(73.55, (.05, .75), 0); h.look(73.55, 0, .12); h.look(74.3, 0, .1); h.shape('sad', 73.5, 1); h.shape('wide', 73.6, 0); h.walk(74.0, 75.1, [(.37, .64)], 65, stride=.3); h.look(75.2, 0, 0); h.look(77.2, 0, .05)
h.fist('.R', 74.9, 0); h.fist('.R', 75.3, .9, True); h.reach('.R', [(75.65, (.60, .42, 1.2)), (76.1, (.69, .41, 1.245)), (76.6, (.69, .40, 1.22)), (76.9, (.69, .41, 1.245))], .5); h.fist('.R', 77.2, .1); h.turn(76.95, 77.5, 0)
hc = h.pt(78, (-.31, -.13, 1.40)); h.look(77.6, 0, .1); h.look(78.4, .0, .18, .05); h.look(79.4, 0, -.05); h.reach('.R', [(78.05, hc), (78.6, (hc[0], hc[1], hc[2]-.02)), (79.55, hc)], .5, .02, up=-2.3); h.shape('sad', 77.5, 1); h.shape('sad', 79.0, 0); h.shape('wide', 78.8, 0)
h.tp(79.62, (20.05, 1.05), 0); h.look(79.62, 0, .05); h.walk(80.6, 82.1, [(20.0, -.35)], 0, stride=.34); h.look(82, .1, .2); h.walk(83.0, 84.4, [(19.98, -.95)], 62, stride=.3); h.look(84.4, .1, .42)
h.blink([2.2, 4.9, 8.2, 14.3, 16.4, 20.6, 25.4, 28.6, 31, 38.4, 42.8, 45.6, 47.2, 50.9, 53.4, 58, 60.8, 64.9, 67.2, 70.6, 74.4, 76.5, 78.3, 81.4]); p.blink([11.3, 13.9, 15.9, 22.6, 27.4, 29.6, 36.5, 45.2, 46.8, 48.2, 51.1, 55, 59.8, 61.5, 66.9, 69.2, 71.6])

# mouths from the voice itself
w = wave.open(wav); a = np.frombuffer(w.readframes(10**9), np.int16).astype(float); sr = w.getframerate(); L = {'H': [], 'G': []}
for q in WD['words']:
    if q['who'] in L: L[q['who']].append((q['start'], q['end']))
for who, act in (('H', h), ('G', p)):
    prev = 0
    for f in range(1, S.frame_end+1):
        t = (f-1)/FPS; on = any(x-.05 <= t <= y+.05 for x, y in L[who]); v = 0
        if on: v = min(1.2, np.sqrt(np.mean(a[int(t*sr):int(t*sr)+sr//FPS]**2)+1)/3800)
        if v or prev: act.shape('open', t, float(v)) if f % 2 else None
        elif f % 48 == 1: act.shape('open', t, 0)
        prev = v
# nobody freezes: slow noise on chest and head
for act, ph in ((h, 0), (p, 40)):
    an = act.R.animation_data.action; cb = an.layers[0].strips[0].channelbags[0]
    act.pose(0, {'chest': (0, 0, 0), 'spine': (0, 0, 0)}); act.pose(END, {'chest': (0, 0, 0), 'spine': (0, 0, 0)})
    for fc in cb.fcurves:
        if any(f'"{b}"' in fc.data_path for b in ('chest', 'head', 'spine', 'upper_arm.L', 'upper_arm.R')) and 'rotation' in fc.data_path:
            m = fc.modifiers.new('NOISE'); m.scale = 26; m.strength = .05; m.phase = ph+fc.array_index*7+len(fc.data_path)

# ================= CAMERA: (start, name, pos a, pos b, look a, look b, lens, hidden prefixes)
FR = ('cab_front', 'door', 'sign', 'timer', 'disp'); SL = ('cab_L', 'corr_L'); SR = ('cab_R', 'corr_R', 'panel', 'btn', 'num', 'call', 'frame1', 'shelf'); BK = ('cab_back', 'rail')
fx = lambda t: p.at(t)[0]
SH = [
 (0, 'lift, wide', (-3.1, .55, 1.3), (-2.9, .6, 1.3), (0, .85, 1.12), (.05, .85, 1.12), 30, SL),
 (3.2, 'the button', (.30, .28, 1.40), (.42, .31, 1.36), (.9, .35, 1.335), (.9, .35, 1.335), 40, ()),
 (5.2, 'he presses', (.0, -1.35, 1.5), (.1, -1.15, 1.46), (.6, .5, 1.17), (.62, .5, 1.2), 38, FR),
 (6.6, 'doors open', (.62, 2.75, 1.7), (.55, 2.5, 1.65), (-.1, -1, 1.15), (-.1, -1, 1.15), 28, BK),
 (8.4, 'potatoes', (-2.55, -3.15, 1.45), (-2.68, -3.25, 1.35), tuple(PAN), tuple(PAN+[0, 0, .05]), 34, ()),
 (10.6, 'Papi', (.62, 1.45, 1.6), (.56, 1.3, 1.58), (-.05, -1.6, 1.1), (-.05, -1.6, 1.1), 40, BK),
 (13.1, 'hero stunned', (.0, -.75, 1.42), (.04, -.45, 1.42), (.1, .95, 1.36), (.1, .95, 1.4), 38, ()),
 (15.0, 'Papi alive', (.3, -.05, 1.3), (.2, -.35, 1.28), (0, -1.75, 1.15), (0, -1.75, 1.2), 38, ()),
 (17.5, 'timer 55', (.7, -1.55, 1.0), (.62, -1.42, 1.0), (.05, 0, 1.75), (.05, 0, 1.8), 22, ()),
 (19.9, 'steps out', (3.9, -.4, 1.25), (3.7, -.75, 1.2), (0, -.4, 1.0), (0, -.8, 1.0), 32, SR),
 (21.7, 'the sleeve', (1.9, -1.5, 1.15), (1.7, -1.42, 1.1), (-.1, -1.38, .98), (-.1, -1.38, .92), 38, SR),
 (24.4, 'come home', (.95, -2.25, 1.42), (.85, -2.1, 1.42), (.02, -1.05, 1.25), (.02, -1.05, 1.28), 38, ()),
 (27.2, 'the gas', (1.0, -.72, 1.42), (.95, -.75, 1.4), (-.05, -1.7, 1.15), (-.1, -1.85, 1.12), 32, ()),
 (30.5, 'he shuffles off', (-.62, .35, 1.6), (-.62, .15, 1.55), (-.1, -3, .9), (-.25, -3, .85), 32, FR+('coat',)),
 (33.0, 'one slipper', (fx(33)+.12, -2.5, .24), (fx(34.4)+.12, -2.5, .24), (fx(33)+.15, -3.62, .16), (fx(34.4)+.15, -3.62, .16), 40, ('corr_L', 'kit_N')),
 (34.4, 'the other one', (20.15, -1.75, .8), (20.2, -1.6, .72), (20.72, -.42, .06), (20.72, -.42, .06), 38, ()),
 (36.3, 'gas off', (-2.05, -2.45, 1.4), (-2.15, -2.55, 1.35), (-2.85, -3.6, 1.0), (-2.85, -3.6, .98), 32, ('kit_N', 'corr_L')),
 (37.5, 'timer 35', (.12, -1.55, 1.7), (.05, -1.1, 1.85), (0, 0, 2.2), (0, 0, 2.25), 40, ()),
 (39.2, 'lights die', (.55, .35, 1.55), (.5, .1, 1.5), (-.1, -3.3, 1.1), (-.1, -3.3, 1.1), 30, ()),
 (41.7, 'pulls him', (4.0, -2.6, 1.2), (4.0, -1.55, 1.2), (0, -2.75, .95), (0, -1.6, .95), 34, SR),
 (43.7, 'the hospital', (.55, .55, 1.4), (.45, .35, 1.4), (.0, -1.1, 1.22), (.02, -1.1, 1.27), 40, ()),
 (46.2, 'I know', (.98, -1.12, 1.35), (.86, -1.17, 1.33), (-.2, -1.72, 1.2), (-.2, -1.72, 1.23), 36, ()),
 (48.6, 'no traffic', (.75, -2.5, 1.4), (.6, -2.3, 1.38), (.08, -1.0, 1.25), (.1, -1.0, 1.28), 38, ()),
 (51.2, 'hand on shoulder', (3.4, -1.35, 1.25), (3.1, -1.3, 1.25), (0, -1.28, 1.0), (0, -1.26, 1.05), 38, SR),
 (52.5, 'into the lift', (-3.0, -1.7, 1.5), (-2.8, -1.5, 1.45), (.1, .25, 1.05), (.1, .4, 1.05), 32, SL+FR+('coat', 'frame2')),
 (55.0, 'button 1 is dead', (.10, -.35, 1.12), (.22, -.22, 1.06), (.86, .38, .86), (.88, .37, .80), 38, FR+('corr_L',)),
 (57.4, 'Papi understands', (.35, -.75, 1.35), (.12, -.5, 1.34), (-.38, .72, 1.18), (-.38, .72, 1.24), 38, FR),
 (60.3, 'the call button', (-.45, .1, 1.42), (.05, -.2, 1.32), (1.17, -.72, 1.12), (1.17, -.7, 1.1), 38, FR),
 (63.2, 'he understands', (.3, -1.0, 1.4), (.35, -.7, 1.4), (.45, .6, 1.3), (.45, .6, 1.33), 38, FR),
 (65.4, 'no!', (.2, -2.3, 1.35), (.2, -2.1, 1.35), (.18, .65, 1.05), (.18, .65, 1.08), 36, FR),
 (66.8, 'the cap', (.15, -1.6, 1.5), (.2, -1.35, 1.52), (.2, .6, 1.32), (.24, .6, 1.38), 38, FR),
 (69.0, 'he leaves', (-.35, 2.5, 1.6), (-.3, 2.35, 1.6), (.3, -.5, 1.05), (.35, -.5, 1.05), 32, BK),
 (70.2, 'goodbye', (.14, .42, 1.38), (.17, .32, 1.36), (.5, -.74, 1.15), (.5, -.74, 1.2), 34, ('cab_front2', 'door_R')),
 (71.7, 'click', (.98, .05, 1.2), (.99, -.05, 1.18), (1.08, -.72, 1.08), (1.1, -.72, 1.08), 34, ('cab_front2', 'door_R')),
 (72.5, 'doors close', (.42, 2.6, 1.55), (.36, 2.3, 1.5), (.16, -.5, 1.1), (.1, -.3, 1.1), 32, BK),
 (73.5, 'alone', (-3.1, .55, 1.3), (-3.0, .57, 1.3), (0, .85, 1.12), (.05, .85, 1.12), 30, SL),
 (74.6, 'no button', (.22, .16, 1.42), (.32, .22, 1.38), (.9, .35, 1.335), (.9, .35, 1.335), 36, ('cab_front', 'door')),
 (77.3, 'still warm', (.3, -1.0, 1.4), (.35, -.75, 1.42), (.46, .6, 1.38), (.46, .6, 1.42), 38, FR),
 (79.6, 'home', (20.35, -3.6, 1.3), (20.3, -3.4, 1.25), (20.0, 0, 1.05), (20.0, 0, 1.02), 32, ()),
 (82.2, 'gone', (20.15, -1.75, .8), (20.3, -1.35, .62), (20.72, -.42, .06), (20.78, -.42, .05), 38, ())]
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); C.objects.link(cam); S.camera = cam; cam.rotation_mode = 'QUATERNION'; cam.data.clip_start = .03; last = None
for i, (t, n, a, b, la, lb, lens, hid) in enumerate(SH):
    e = (fr(SH[i+1][0])-2)/FPS if i+1 < len(SH) else END; S.timeline_markers.new(f'{i+1:02} {n}', frame=fr(t))
    for tt, x, l in ((t, a, la), (e, b, lb)):
        q = (V(l)-V(x)).to_track_quat('-Z', 'Y')
        if last and q.dot(last) < 0: q = -q
        last = q; cam.location = x; cam.rotation_quaternion = q; cam.data.lens = lens; cam.keyframe_insert('location', frame=fr(tt)); cam.keyframe_insert('rotation_quaternion', frame=fr(tt)); cam.data.keyframe_insert('lens', frame=fr(tt))
pre = sorted({x for s in SH for x in s[7]})
for o in list(S.objects):
    if o.name.startswith(tuple(pre)):
        if o.name == 'btnX' : own = lambda t: not (3.2 <= t < 73.0)
        else: own = lambda t: False
        if o.animation_data and o.animation_data.action and any(f.data_path == 'hide_render' for f in o.animation_data.action.layers[0].strips[0].channelbags[0].fcurves) is True: pass
        for s in SH:
            o.hide_render = own(s[0]) or o.name.startswith(tuple(s[7])) if s[7] else own(s[0]); o.keyframe_insert('hide_render', frame=fr(s[0]))
json.dump([[s[0], s[1]] for s in SH], open(os.path.join(os.path.dirname(out), 'shots.json'), 'w'))
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(out)); print('SAVED', len(SH), 'shots', sum(len(o.data.vertices) for o in S.objects if o.type == 'MESH'), 'verts')
