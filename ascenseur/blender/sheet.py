"""python sheet.py OUTDIR who view scale  ->  one character view"""
import sys, os, math, bpy; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import chars
out, who, view, sc = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4])
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
R, H, O = getattr(chars, who)()
S.render.engine = 'CYCLES'; S.cycles.samples = 24; S.cycles.use_denoising = True; S.cycles.max_bounces = 3; S.cycles.transparent_max_bounces = 16
S.view_settings.view_transform = 'Standard'; S.render.threads_mode = 'FIXED'; S.render.threads = 2
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.62, .68, .78, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
fl = chars.finish(chars.mesh('floor', [([(-9, -9, 0), (9, -9, 0), (9, 9, 0), (-9, 9, 0)], [(0, 1, 2, 3)])]), chars.toon('floor', 'b9c3cc'), 0)
ang = {'front': 0, 'side': 90, 'back': 180, 'q': 35, 'face': 12, 'pose': 25, 'capped': 12}[view]; a = math.radians(ang)
R.rotation_euler.z = 0; tz = H.c[2]-.03 if view in ('face', 'capped') else .90; D = 6
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); S.collection.objects.link(cam); S.camera = cam
cam.location = (D*math.sin(a), -D*math.cos(a), tz+(.15 if view in ('face', 'capped') else .5)); cam.data.lens = 50
cam.rotation_euler = (chars.V((0, 0, tz))-cam.location).to_track_quat('-Z', 'Y').to_euler()
cam.data.lens = 210 if view in ('face', 'capped') else 88
L = bpy.data.objects.new('k', bpy.data.lights.new('k', 'SUN')); L.data.energy = 3.1; L.data.angle = .12; S.collection.objects.link(L); L.rotation_euler = (math.radians(48), 0, math.radians(-38)+a)
if view == 'capped': O['cap'] = chars.cap(H, R); O['tuft'].hide_render = True; cam.location.z += .1; cam.data.lens = 170
if view == 'pose':
    P = R.pose.bones
    for n, r in {'thigh.L': (-.7, 0, 0), 'shin.L': (.9, 0, 0), 'thigh.R': (.4, 0, 0), 'shin.R': (.4, 0, 0), 'upper_arm.L': (-1.2, 0, .3), 'forearm.L': (-1.0, 0, 0), 'upper_arm.R': (.6, 0, 0), 'forearm.R': (-.6, 0, 0), 'head': (0, .4, 0)}.items(): P[n].rotation_euler = r
    for f in ('middle', 'ring', 'pinky'):
        for i in '12': P[f+i+'.L'].rotation_euler = (0, 0, 1.2)
S.render.resolution_x = int(620*sc); S.render.resolution_y = int(900*sc); S.render.filepath = f'{out}/{who}_{view}.png'; bpy.ops.render.render(write_still=True)
