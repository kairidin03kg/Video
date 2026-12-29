"""Hero and Papi, built from code. 1 unit = 1 m, facing -Y, .L = +X."""
import bpy, math, numpy as np
from mathutils import Vector as V
OUT = .0085
VOX = 1.0   # >1 = coarser meshes for the grey version

# ---------- materials
def _mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; m.node_tree.nodes.clear(); return m, m.node_tree
def hexc(h):
    c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c) + (1,)
def ink():
    m = bpy.data.materials.get('ink')
    if m: return m
    m, t = _mat('ink'); n = t.nodes; l = t.links
    o = n.new('ShaderNodeOutputMaterial'); mx = n.new('ShaderNodeMixShader'); tr = n.new('ShaderNodeBsdfTransparent')
    e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = hexc('0b0b10')
    g = n.new('ShaderNodeNewGeometry'); lp = n.new('ShaderNodeLightPath')
    s = n.new('ShaderNodeMath'); s.operation = 'SUBTRACT'; s.use_clamp = True
    l.new(lp.outputs['Is Camera Ray'], s.inputs[0]); l.new(g.outputs['Backfacing'], s.inputs[1])
    l.new(s.outputs[0], mx.inputs[0]); l.new(tr.outputs[0], mx.inputs[1]); l.new(e.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], o.inputs[0])
    return m
class Sh:
    """tiny helper for math on the rest position"""
    def __init__(s, t):
        s.t = t; a = t.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'rest'
        x = t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(a.outputs['Vector'], x.inputs[0]); s.x, s.y, s.z = x.outputs
    def m(s, op, *a):
        n = s.t.nodes.new('ShaderNodeMath'); n.operation = op
        for i, v in enumerate(a):
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: s.t.links.new(v, n.inputs[i])
        return n.outputs[0]
    def lt(s, a, b): return s.m('LESS_THAN', a, b)
    def gt(s, a, b): return s.m('GREATER_THAN', a, b)
    def both(s, *a):
        r = a[0]
        for b in a[1:]: r = s.m('MULTIPLY', r, b)
        return r
def toon(name, col, layers=None):
    """layers(sh) -> [(mask socket, hex)]"""
    m, t = _mat(name); n = t.nodes; l = t.links
    c = n.new('ShaderNodeRGB'); c.outputs[0].default_value = hexc(col); cur = c.outputs[0]
    if layers:
        for mask, h in layers(Sh(t)):
            x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; l.new(mask, x.inputs[0]); l.new(cur, x.inputs[6]); x.inputs[7].default_value = hexc(h); cur = x.outputs[2]
    b = n.new('ShaderNodeBsdfToon'); b.component = 'DIFFUSE'; b.inputs['Size'].default_value = .82; b.inputs['Smooth'].default_value = .12
    l.new(cur, b.inputs['Color']); o = n.new('ShaderNodeOutputMaterial'); l.new(b.outputs[0], o.inputs[0]); return m
def flat(name, col):
    m, t = _mat(name); e = t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = hexc(col)
    o = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(e.outputs[0], o.inputs[0]); return m

# ---------- raw geometry: (verts, faces)
def tube(pts, rad, seg=20, squash=None, sub=6):
    """closed tube through pts (Catmull-Rom), rounded ends"""
    P = [np.array(p, float) for p in pts]; Q = [2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; C = []; R = []
    for i in range(len(P)-1):
        for k in range(sub):
            t = k/sub; a, b, c, d = Q[i:i+4]
            C.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3)); R.append(rad[i]*(1-t)+rad[i+1]*t)
    C.append(P[-1]); R.append(rad[-1])
    def cap(c, d, r, rev):
        k = [(c+d*r*math.sin(a), r*math.cos(a)) for a in np.linspace(0, math.pi/2*.97, 5)[1:]]
        return k[::-1] if rev else k
    d0 = C[0]-C[1]; d0 /= np.linalg.norm(d0); d1 = C[-1]-C[-2]; d1 /= np.linalg.norm(d1)
    S = cap(C[0], d0, R[0], True)+list(zip(C, R))+cap(C[-1], d1, R[-1], False)
    v = []; f = []; ref = np.array([0, 1, 0.]) if abs(d1[1]) < .9 else np.array([1., 0, 0])
    for i, (c, r) in enumerate(S):
        d = S[min(i+1, len(S)-1)][0]-S[max(i-1, 0)][0]; d = d/np.linalg.norm(d)
        a = np.cross(d, ref); a /= np.linalg.norm(a); b = np.cross(d, a); sq = squash or (1, 1)
        v += [c+r*(a*sq[0]*math.cos(q)+b*sq[1]*math.sin(q)) for q in np.linspace(0, 2*math.pi, seg, False)]
    for i in range(len(S)-1):
        for j in range(seg):
            k = (j+1) % seg; f.append((i*seg+j, i*seg+k, (i+1)*seg+k, (i+1)*seg+j))
    f += [tuple(range(seg))[::-1], tuple(range((len(S)-1)*seg, len(S)*seg))]
    return v, f
def ell(c, r, seg=32, rings=18, fn=None):
    v = [np.array(c)+[0, 0, r[2]]]; f = []
    for i in range(1, rings):
        a = math.pi*i/rings
        v += [np.array(c)+[r[0]*math.sin(a)*math.cos(b), r[1]*math.sin(a)*math.sin(b), r[2]*math.cos(a)] for b in np.linspace(0, 2*math.pi, seg, False)]
    v.append(np.array(c)-[0, 0, r[2]])
    for j in range(seg):
        k = (j+1) % seg; f.append((0, 1+j, 1+k)); f.append((len(v)-1, 1+(rings-2)*seg+k, 1+(rings-2)*seg+j))
        f += [(1+i*seg+j, 1+(i+1)*seg+j, 1+(i+1)*seg+k, 1+i*seg+k) for i in range(rings-2)]
    return ([np.array(fn(p)) for p in v] if fn else v), f
def lathe(prof, dy=.8, seg=40):
    """prof: [(z, rx)] bottom to top"""
    v = []; f = []
    for z, r in prof: v += [np.array([r*math.cos(a), r*dy*math.sin(a), z]) for a in np.linspace(0, 2*math.pi, seg, False)]
    for i in range(len(prof)-1):
        for j in range(seg): k = (j+1) % seg; f.append((i*seg+j, i*seg+k, (i+1)*seg+k, (i+1)*seg+j))
    return v, f+[tuple(range(seg))[::-1], tuple(range((len(prof)-1)*seg, len(prof)*seg))]

def mesh(name, parts, voxel=None, smooth=0):
    v = []; f = []
    for a, b in parts: o = len(v); v += [tuple(p) for p in a]; f += [tuple(i+o for i in q) for q in b]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f)
    import bmesh; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
    if voxel:
        r = ob.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel*VOX
        if smooth: s = ob.modifiers.new('s', 'SMOOTH'); s.iterations = smooth; s.factor = .5
        me2 = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); ob.modifiers.clear(); ob.data = me2; me2.name = name
    ob.data.polygons.foreach_set('use_smooth', [True]*len(ob.data.polygons)); return ob
def coords(ob):
    a = np.empty(len(ob.data.vertices)*3); ob.data.vertices.foreach_get('co', a); return a.reshape(-1, 3)
def finish(ob, mat, outline=OUT):
    a = ob.data.attributes.new('rest', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', coords(ob).ravel())
    ob.data.materials.clear(); ob.data.materials.append(mat)
    if outline:
        ob.data.materials.append(ink()); s = ob.modifiers.new('ink', 'SOLIDIFY'); s.thickness = outline; s.offset = 1
        s.use_flip_normals = True; s.use_rim = False; s.material_offset = 1
    return ob
def skin(ob, rig, bones, p=5):
    """smooth weights from the distance to each bone; outline stays last in the stack"""
    c = coords(ob); D = []
    for b in bones:
        q = rig.data.bones[b]; a = np.array(q.head_local); d = np.array(q.tail_local)-a
        t = np.clip(((c-a)@d)/(d@d), 0, 1); D.append(np.linalg.norm(c-a-t[:, None]*d, axis=1)+.004)
    W = 1/np.array(D)**p; W /= W.sum(0); W[W < .02] = 0; W /= W.sum(0)
    for b, w in zip(bones, W):
        g = ob.vertex_groups.new(name=b)
        for i in np.nonzero(w)[0]: g.add([int(i)], float(w[i]), 'REPLACE')
    m = ob.modifiers.new('rig', 'ARMATURE'); m.object = rig
    while ob.modifiers[0].name != 'rig': ob.modifiers.move(len(ob.modifiers)-1, 0)
    ob.parent = rig
def pin(ob, rig, bone): skin(ob, rig, [bone])

# ---------- skeleton
def fingers(w, d, s, k=1.25):
    """w wrist, d direction of the hand, s side. returns {name: [base, mid, tip]}"""
    w = np.array(w); d = np.array(d)/np.linalg.norm(d); y = np.array([0, 1, 0.]); F = {}
    for n, o, L in (('index', -.034, .074), ('middle', -.011, .082), ('ring', .012, .076), ('pinky', .034, .06)):
        b = w+k*(d*.078+y*o); dd = d+y*o*2.2; dd /= np.linalg.norm(dd); inw = np.array([-s*.2, 0, 0])
        F[n] = [b, b+k*L*.5*dd, b+k*L*(dd+inw*.5)]
    b = w+k*(d*.025-y*.03); t = d*.75-y*.65; F['thumb'] = [b, b+k*.036*t/np.linalg.norm(t), b+k*.074*(d*.9-y*.45)]
    return F
def rig(name, J):
    a = bpy.data.armatures.new(name); o = bpy.data.objects.new(name, a); bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o; bpy.ops.object.mode_set(mode='EDIT'); E = a.edit_bones
    def b(n, h, t, p=None):
        e = E.new(n); e.head = h; e.tail = t; e.parent = E[p] if p else None; e.roll = 0
    b('root', (0, 0, 0), (0, .2, 0)); b('hips', (0, 0, J['hip'][2]), (0, 0, J['waist']), 'root'); b('spine', (0, 0, J['waist']), (0, 0, J['chest']), 'hips')
    b('chest', (0, 0, J['chest']), (0, 0, J['neck']), 'spine'); b('head', (0, 0, J['neck']), (0, 0, J['top']), 'chest')
    F = {}
    for s, S in ((1, '.L'), (-1, '.R')):
        m = lambda p: np.array([p[0]*s, p[1], p[2]])
        b('upper_arm'+S, m(J['sh']), m(J['el']), 'chest'); b('forearm'+S, m(J['el']), m(J['wr']), 'upper_arm'+S)
        d = m(J['wr'])-m(J['el']); d /= np.linalg.norm(d); b('hand'+S, m(J['wr']), m(J['wr'])+d*.095, 'forearm'+S)
        F[S] = fingers(m(J['wr']), d, s)
        for n, (p, q, r) in F[S].items(): b(f'{n}1{S}', p, q, 'hand'+S); b(f'{n}2{S}', q, r, f'{n}1{S}')
        b('thigh'+S, m(J['hip']), m(J['kn']), 'hips'); b('shin'+S, m(J['kn']), m(J['an']), 'thigh'+S)
        b('foot'+S, m(J['an']), m(J['an'])+np.array([0, -.15, -J['an'][2]+.03]), 'shin'+S)
    bpy.ops.object.mode_set(mode='OBJECT'); o.hide_render = True
    for p in o.pose.bones: p.rotation_mode = 'XYZ'
    return o, F

# ---------- face: decals that sit on the head ellipsoid
class Head:
    def __init__(s, c, r): s.c = np.array(c, float); s.r = np.array(r, float)
    def at(s, x, z, off=.002):
        """x, z in head radii as seen from the front"""
        y = -math.sqrt(max(0, 1-x*x-z*z)); n = np.array([x/s.r[0], y/s.r[1], z/s.r[2]]); n /= np.linalg.norm(n)
        return s.c+s.r*[x, y, z]+n*off
    def disc(s, x, z, w, h, off=.002, rot=0, n=28):
        g = [(0, 0)]+[(k/4*w*math.cos(a), k/4*h*math.sin(a)) for k in range(1, 5) for a in np.linspace(0, 2*math.pi, n, False)]
        c, q = math.cos(rot), math.sin(rot); v = [s.at(x+a*c-b*q, z+a*q+b*c, off) for a, b in g]
        f = [(0, 1+j, 1+(j+1) % n) for j in range(n)]+[(1+k*n+j, 1+(k+1)*n+j, 1+(k+1)*n+(j+1) % n, 1+k*n+(j+1) % n) for k in range(3) for j in range(n)]
        return v, f
    def line(s, pts, w, off=.001, taper=.45):
        n = len(pts); return tube([s.at(x, z, off) for x, z in pts], [w*(taper+(1-taper)*math.sin(math.pi*i/(n-1))) for i in range(n)], 10)

def hand_mesh(name, J, F, s, S, R, mat):
    w = np.array([J['wr'][0]*s, *J['wr'][1:]]); e = np.array([J['el'][0]*s, *J['el'][1:]]); d = (w-e)/np.linalg.norm(w-e); y = np.array([0, 1., 0]); k = 1.25
    parts = [tube([w-d*.05, w, w+d*.03*k], [.026, .027, .03]), tube([w+k*(d*.03-y*.012), w+k*(d*.055), w+k*(d*.075+y*.002)], [.036, .044, .043], squash=(.62, 1.12))]
    for n, (a, b, c) in F[S].items():
        r = .0145 if n == 'thumb' else .0125 if n != 'pinky' else .0108
        parts += [tube([a-(b-a)*.35, a, b, c], [r*1.02, r*1.05, r*1.08, r*.88], 14), ell(b, (r*1.17,)*3, 14, 8)]
    o = mesh(name, parts, .0045, 3); finish(o, mat, OUT*.7)
    skin(o, R, ['hand'+S]+[f'{n}{i}{S}' for n in F[S] for i in (1, 2)], 7); return o

def limbs(J, R_, a=.055, top=.07, cuff=.046):
    out = []
    for s in (1, -1):
        m = lambda p: np.array([p[0]*s, p[1], p[2]]); sh, el, wr = m(J['sh']), m(J['el']), m(J['wr'])
        out.append(tube([sh+[-s*.06, 0, .0], sh, el, wr-(wr-el)*.06], [top*.95, top, a, cuff]))
    return out
def legs(J, r0=.088, r1=.07, r2=.062):
    out = [ell((0, 0, J['hip'][2]+.03), (.2, .155, .1))]
    for s in (1, -1): out.append(tube([(J['hip'][0]*s, 0, J['hip'][2]), (J['kn'][0]*s, J['kn'][1], J['kn'][2]), (J['an'][0]*s, J['an'][1], J['an'][2]+.005)], [r0, r1, r2]))
    return out
def shoe(x, L=.15, w=.068, h=.075):
    def fn(p):
        p = p.copy(); p[2] = max(p[2], .004); t = (p[1]+.05)/L
        if t < 0: p[2] = .004+(p[2]-.004)*(1+.28*t*1.0)          # lower toe
        return p
    return ell((x, -.05, .035), (w, L, h), 28, 18, fn)

def shirt_bones(): return ['hips', 'spine', 'chest']+[b+s for b in ('upper_arm', 'forearm') for s in ('.L', '.R')]
def leg_bones(): return ['hips']+[b+s for b in ('thigh', 'shin') for s in ('.L', '.R')]

def cap(H, R, tilt=-.10):
    """flat cap; its own object, so it can change heads"""
    c, r = H.c, H.r
    base = lambda y: r[2]*(.52-.13*y)                      # band line, lower at the back
    def crown(p):
        q = p-c; b = base(q[1]/r[1]); q[2] = max(q[2]-.03*max(0, -q[1]/r[1]), b); return c+q
    a = ell(c+[0, .0, r[2]*.56], (r[0]*1.07, r[1]*1.12, r[2]*.60), 48, 28, crown)
    def vis(p):
        q = p-c; q[2] += -.75*q[0]**2+.16*(q[1]+r[1]*.8); return c+q
    b = ell(c+[0, -r[1]*.80, r[2]*.66], (r[0]*.70, r[1]*.60, .018), 48, 12, vis)
    btn = ell(c+[0, .01, r[2]*1.16], (.02, .02, .012), 16, 8)
    def tw(s):
        g = s.gt(s.m('SINE', s.m('MULTIPLY', s.m('ADD', s.x, s.z), 190)), .55); h = s.gt(s.m('SINE', s.m('MULTIPLY', s.m('SUBTRACT', s.x, s.z), 190)), .55); return [(g, '6d5238'), (h, '8b6c4c')]
    o = finish(mesh('cap', [a, b, btn], .0065, 3), toon('tweed', '7b5e41', tw)); pin(o, R, 'head'); return o

def hero():
    J = dict(hip=(.095, 0, .56), kn=(.105, -.012, .33), an=(.11, 0, .10), waist=.70, chest=.92, neck=1.13, top=1.70, sh=(.17, 0, 1.03), el=(.268, .012, .81), wr=(.315, -.03, .615))
    R, F = rig('Hero', J); H = Head((0, 0, 1.42), (.285, .275, .28)); O = {}
    white = toon('hero_skin', 'f7f5f0'); blk = flat('black', '0b0b10'); wh = flat('glint', 'ffffff')
    O['head'] = finish(mesh('hero_head', [ell(H.c, H.r, 56, 36)]), white); pin(O['head'], R, 'head')
    neck = finish(mesh('hero_neck', [tube([(0, 0, 1.05), (0, 0, 1.2)], [.06, .06])]), white, 0); pin(neck, R, 'head')
    for s, S in ((1, '.L'), (-1, '.R')):
        O['eye'+S] = finish(mesh('hero_eye'+S, [H.disc(.30*s, .02, .088, .145)]), blk, 0)
        O['glint'+S] = finish(mesh('hero_glint'+S, [H.disc(.30*s+.028, .075, .026, .034, .0035)]), wh, 0)
        O['brow'+S] = finish(mesh('hero_brow'+S, [H.line([(.19*s, .285), (.30*s, .315), (.43*s, .27)], .0088)]), blk, 0)
        for k in ('eye', 'glint', 'brow'): pin(O[k+S], R, 'head')
    O['mouth'] = finish(mesh('hero_mouth', [H.line([(x, -.375+1.9*(x-.0)**2+.10*x) for x in np.linspace(-.13, .15, 9)], .0078, taper=.6)]), blk, 0); pin(O['mouth'], R, 'head')
    # the detail: a stubborn cowlick
    hair = []
    for a, b, c, r in (((0, .03, 1.665), (.03, .02, 1.79), (.135, -.02, 1.845), .036), ((-.03, .035, 1.665), (-.05, .03, 1.765), (.005, .01, 1.835), .03), ((-.05, .04, 1.655), (-.115, .05, 1.735), (-.165, .04, 1.755), .026), ((.03, .05, 1.66), (.085, .06, 1.735), (.155, .06, 1.745), .024)):
        hair.append(tube([a, b, c], [r, r*.72, .003], 16))
    O['tuft'] = finish(mesh('hero_tuft', hair, .006, 1), toon('hair', '23222c')); pin(O['tuft'], R, 'head')
    def jk(s):
        fr = s.lt(s.y, 0); ax = s.m('ABSOLUTE', s.x); T = s.lt(ax, .23)
        pk = s.both(fr, s.lt(s.m('ABSOLUTE', s.m('SUBTRACT', s.m('ADD', s.z, s.m('MULTIPLY', ax, -.7)), .60)), .0045), s.gt(ax, .085), s.lt(ax, .155))
        return [(s.both(s.lt(s.z, .575), T), '16232c'), (s.both(fr, s.lt(ax, .0125)), '0f171d'), (s.both(fr, s.lt(ax, .0055)), 'c9ced2'), (pk, '0f171d'),
                (s.both(s.gt(s.z, .945), s.lt(s.z, .965), T), 'e0702f')]
    body = lathe([(.52, .19), (.53, .222), (.60, .232), (.72, .222), (.86, .205), (.98, .185), (1.06, .155), (1.12, .10), (1.15, .06)])
    O['jacket'] = finish(mesh('hero_jacket', [body]+limbs(J, R), .010, 4), toon('jacket', '26404d', jk)); skin(O['jacket'], R, shirt_bones())
    col = finish(mesh('hero_collar', [lathe([(1.075, .125), (1.09, .148), (1.15, .152), (1.185, .15), (1.195, .135), (1.17, .12)], .9)], .008, 2), toon('collar', '1b2f39')); pin(col, R, 'chest')
    O['pants'] = finish(mesh('hero_pants', legs(J), .010, 4), toon('pants', '5a5f69')); skin(O['pants'], R, leg_bones())
    for s, S in ((1, '.L'), (-1, '.R')):
        sh = finish(mesh('hero_shoe'+S, [shoe(J['an'][0]*s)], .007, 2), toon('shoe', 'd9622b', lambda q: [(q.lt(q.z, .026), 'f2ede2')])); pin(sh, R, 'foot'+S)
        O['hand'+S] = hand_mesh('hero_hand'+S, J, F, s, S, R, white)
    return R, H, O

def papi():
    J = dict(hip=(.095, 0, .50), kn=(.11, -.015, .29), an=(.115, 0, .09), waist=.63, chest=.84, neck=1.03, top=1.56, sh=(.185, 0, .935), el=(.29, .015, .725), wr=(.33, -.035, .54))
    R, F = rig('Papi', J); H = Head((0, 0, 1.30), (.275, .262, .262)); O = {}
    sk = toon('papi_skin', 'f3e3cf'); blk = flat('black2', '0b0b10'); wh = flat('glint2', 'ffffff'); grey = toon('grey_hair', 'c9c8c6')
    O['head'] = finish(mesh('papi_head', [ell(H.c, H.r, 56, 36)]+[ell(H.c+[s*.272, .01, -.01], (.036, .03, .056), 18, 12) for s in (1, -1)], .009, 3), sk); pin(O['head'], R, 'head')
    neck = finish(mesh('papi_neck', [tube([(0, 0, .96), (0, 0, 1.1)], [.06, .06])]), sk, 0); pin(neck, R, 'head')
    for s, S in ((1, '.L'), (-1, '.R')):
        O['eye'+S] = finish(mesh('papi_eye'+S, [H.disc(.29*s, .05, .062, .092)]), blk, 0)
        O['glint'+S] = finish(mesh('papi_glint'+S, [H.disc(.29*s+.02, .085, .019, .025, .0035)]), wh, 0)
        O['bag'+S] = finish(mesh('papi_bag'+S, [H.line([(.20*s, -.09), (.29*s, -.125), (.38*s, -.085)], .0042)]), toon('bag', 'b08d72'), 0)
        O['crow'+S] = finish(mesh('papi_crow'+S, [H.line([(.46*s, .06), (.54*s, .09)], .004), H.line([(.46*s, .02), (.55*s, .01)], .004)]), bpy.data.materials['bag'], 0)
        O['brow'+S] = finish(mesh('papi_brow'+S, [tube([H.at(.13*s, .285, .008), H.at(.28*s, .275, .012), H.at(.46*s, .165, .006)], [.013, .020, .008], 14)]), grey, OUT*.7)
        for k in ('eye', 'glint', 'bag', 'crow', 'brow'): pin(O[k+S], R, 'head')
    O['nose'] = finish(mesh('papi_nose', [ell(H.at(0, -.10, .018), (.044, .042, .040), 24, 14)]), toon('nose', 'edc3a6'), OUT*.8); pin(O['nose'], R, 'head')
    mo = [tube([H.at(0, -.27, .016), H.at(.15*s, -.305, .022), H.at(.31*s, -.36, .016), H.at(.42*s, -.31, .010)], [.026, .040, .025, .004], 16) for s in (1, -1)]
    O['moustache'] = finish(mesh('papi_moustache', mo, .006, 2), grey); pin(O['moustache'], R, 'head')
    O['mouth'] = finish(mesh('papi_mouth', [H.line([(-.09, -.50), (0, -.52), (.09, -.50)], .006)]), blk, 0); pin(O['mouth'], R, 'head')
    # hair around the back
    A = np.linspace(.36, math.pi-.36, 11)
    hb = [ell(H.c+[H.r[0]*1.0*math.cos(a), H.r[1]*1.0*math.sin(a), -.02+.03*(i % 2)], (.055, .045, .10), 18, 12) for i, a in enumerate(A)]
    O['hair'] = finish(mesh('papi_hair', hb, .008, 2), grey); pin(O['hair'], R, 'head')
    def ck(s):
        a = s.gt(s.m('SINE', s.m('MULTIPLY', s.x, 170)), .72); b = s.gt(s.m('SINE', s.m('MULTIPLY', s.z, 170)), .72); return [(a, '8fb0c8'), (b, '8fb0c8'), (s.both(a, b), '5f88a6')]
    pr = [(.47, .20), (.48, .228), (.55, .248), (.64, .25), (.76, .232), (.88, .205), (.96, .165), (1.02, .105), (1.05, .07)]
    O['shirt'] = finish(mesh('papi_shirt', [lathe([(z, q-(.016 if z < .9 else .004)) for z, q in pr[2:]], .82)]+limbs(J, R, .057, .072, .05), .010, 4), toon('shirt', 'd5e3ec', ck)); skin(O['shirt'], R, shirt_bones())
    def kn(s):
        zz = s.m('ABSOLUTE', s.m('SUBTRACT', s.m('FRACT', s.m('MULTIPLY', s.x, 22)), .5))
        w = s.gt(s.m('SINE', s.m('ADD', s.m('MULTIPLY', s.z, 210), s.m('MULTIPLY', zz, 7))), .45)
        vd = s.m('SUBTRACT', s.z, s.m('MULTIPLY', s.m('ABSOLUTE', s.x), 1.75))
        fr = s.lt(s.y, 0); neckv = s.both(fr, s.gt(vd, .79)); trim = s.both(fr, s.gt(vd, .755))
        return [(w, '8c2f38'), (s.lt(s.z, .515), '6d222b'), (trim, '6d222b'), (neckv, 'd5e3ec')]
    vest = lathe([(z, r+.013) for z, r in pr[:-2]]+[(1.01, .125), (1.035, .105)], .87)
    O['vest'] = finish(mesh('papi_vest', [vest]+[tube([(s*.10, 0, .955), (s*.205, 0, .925)], [.088, .086]) for s in (1, -1)], .010, 3), toon('knit', 'a83b45', kn)); skin(O['vest'], R, ['hips', 'spine', 'chest'])
    col = [tube([(s*.012, -.118, .985), (s*.075, -.105, 1.012), (s*.115, -.02, 1.04), (s*.07, .09, 1.045), (0, .105, 1.045)], [.012, .026, .022, .02, .02], 14) for s in (1, -1)]
    c = finish(mesh('papi_collar', col, .007, 2), toon('collar2', 'e6eff5')); pin(c, R, 'chest')
    O['pants'] = finish(mesh('papi_pants', legs(J, .092, .076, .07), .010, 4), toon('pants2', '6a5542')); skin(O['pants'], R, leg_bones())
    def pl(s): return [(s.gt(s.m('SINE', s.m('MULTIPLY', s.x, 150)), .6), '2f5a45'), (s.gt(s.m('SINE', s.m('MULTIPLY', s.y, 150)), .6), 'c9a24a'), (s.lt(s.z, .02), '3a2c22')]
    O['slipper'] = finish(mesh('slipper', [shoe(-J['an'][0], .165, .08, .078)], .007, 2), toon('plaid', '3f7a5c', pl)); pin(O['slipper'], R, 'foot.R')
    sock = finish(mesh('papi_sock', [shoe(J['an'][0], .135, .06, .062), tube([(J['an'][0], 0, .05), (J['an'][0], 0, .13)], [.05, .052])], .007, 2), toon('sock', '8d8f98', lambda s: [(s.lt(s.y, -.135), 'c9574a'), (s.gt(s.y, .055), 'c9574a')])); pin(sock, R, 'foot.L')
    for s, S in ((1, '.L'), (-1, '.R')): O['hand'+S] = hand_mesh('papi_hand'+S, J, F, s, S, R, sk)
    O['cap'] = cap(H, R)
    P = R.pose.bones; P['spine'].rotation_euler.x = .10; P['chest'].rotation_euler.x = .12; P['head'].rotation_euler.x = -.16   # old man's stoop
    return R, H, O
