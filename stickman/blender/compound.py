"""Blender (bpy) scene: "1% BETTER EVERY DAY vs 1% WORSE EVERY DAY".

Two identical stickmen start on the same level. The left one climbs a spiral staircase where
day n is at height 5*(1.01^n - 1) m (golden glowing step edges); the right one walks down a
spiral into a dark pit, day n at -5*(1 - 0.99^n) m. The camera pulls back to show the 110 m
golden spiral tower next to the shallow pit.

Run with the bpy venv:
    python compound.py --out DIR [--frames a:b] [--res 720] [--samples 16]
Writes DIR/frames/%04d.png and DIR/meta_<a>_<b>.json (per-frame day and hero screen positions).
"""
import json
import math
import os
import sys

import bpy
import bmesh
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from engine import POSES, Stick, clamp, ease, lerp, mix, pose, run_pose, seg, walk_pose  # noqa: E402

FPS = 30
DUR = 25.0
NFR = int(DUR * FPS)
DAYS = 365
STEP_DEG = 20.0
R_WALK = 1.4
LEFT_C = Vector((-2.35, 0.0, 0.0))
RIGHT_C = Vector((2.35, 0.0, 0.0))
TH0 = -90.0
K = 1.8 / 410.0  # metres per engine pixel


def alt_up(n):
    return 5.0 * (1.01 ** n - 1.0)


def alt_down(n):
    return -5.0 * (1.0 - 0.99 ** n)


# --------------------------------------------------------------- timeline: day as a function of time
KEYS = [(0.0, 0.0), (2.6, 0.0), (6.4, 7.0), (10.0, 60.0), (15.0, 250.0), (19.4, 365.0), (DUR, 365.0)]


def day_at(t):
    for (t0, d0), (t1, d1) in zip(KEYS, KEYS[1:]):
        if t <= t1:
            u = (t - t0) / (t1 - t0) if t1 > t0 else 1
            # smooth the joints between segments a little
            u = lerp(u, ease(u), 0.25)
            return lerp(d0, d1, u)
    return KEYS[-1][1]


# --------------------------------------------------------------- scene helpers
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    import addon_utils
    addon_utils.enable("cycles", default_set=True)


def mat_principled(name, color, rough=0.5, emit=None, strength=0.0, spec=0.3):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    if "Specular IOR Level" in b.inputs:
        b.inputs["Specular IOR Level"].default_value = spec
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = strength
    return m


def mat_toon(name, color, edge=(0.08, 0.08, 0.1), emit=0.12):
    """White stickman look: soft diffuse + dark silhouette edge (facing ratio)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    pb = nt.nodes.new("ShaderNodeBsdfPrincipled")
    pb.inputs["Base Color"].default_value = (*color, 1)
    pb.inputs["Roughness"].default_value = 0.55
    pb.inputs["Emission Color"].default_value = (*color, 1)
    pb.inputs["Emission Strength"].default_value = emit
    dk = nt.nodes.new("ShaderNodeBsdfDiffuse")
    dk.inputs["Color"].default_value = (*edge, 1)
    lw = nt.nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.5
    pw = nt.nodes.new("ShaderNodeMath")
    pw.operation = "GREATER_THAN"
    pw.inputs[1].default_value = 0.82
    mx = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(lw.outputs["Facing"], pw.inputs[0])
    nt.links.new(pw.outputs[0], mx.inputs[0])
    nt.links.new(pb.outputs[0], mx.inputs[1])
    nt.links.new(dk.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs[0])
    return m


def mesh_box(name, sx, sy, sz):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= sx; v.co.y *= sy; v.co.z *= sz
    bm.to_mesh(me); bm.free()
    return me


def mesh_cyl(name, r, depth=1.0, seg_=20):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg_, radius1=r, radius2=r, depth=depth)
    bm.to_mesh(me); bm.free()
    for p in me.polygons:
        p.use_smooth = True
    return me


def mesh_sphere(name, r):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=14, radius=r)
    bm.to_mesh(me); bm.free()
    for p in me.polygons:
        p.use_smooth = True
    return me


def mesh_annulus(name, r0, r1, seg_=128):
    me = bpy.data.meshes.new(name)
    verts, faces = [], []
    for i in range(seg_):
        a = 2 * math.pi * i / seg_
        verts.append((r0 * math.cos(a), r0 * math.sin(a), 0))
        verts.append((r1 * math.cos(a), r1 * math.sin(a), 0))
    for i in range(seg_):
        j = (i + 1) % seg_
        faces.append((2 * i, 2 * i + 1, 2 * j + 1, 2 * j))
    me.from_pydata(verts, [], faces)
    return me


def obj(name, me, mat=None, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    if mat:
        if not me.materials:
            me.materials.append(mat)
    return o


# --------------------------------------------------------------- stickman rig (objects posed per frame)
LIMBS = [("sh", "el1"), ("el1", "ha1"), ("sh", "el2"), ("el2", "ha2"), ("hip", "kn1"), ("kn1", "ft1"),
         ("hip", "kn2"), ("kn2", "ft2"), ("hip", "neck")]
JOINTS = ["sh", "el1", "ha1", "el2", "ha2", "hip", "kn1", "ft1", "kn2", "ft2", "neck"]
R_LIMB = 0.052


class Rig:
    def __init__(self, name, mat):
        cyl = mesh_cyl(name + "_cyl", R_LIMB)
        sph = mesh_sphere(name + "_sph", R_LIMB)
        head = mesh_sphere(name + "_head", 36 * K)
        for me in (cyl, sph, head):
            me.materials.append(mat)
        self.limbs = [obj(f"{name}_l{i}", cyl) for i in range(len(LIMBS))]
        self.joints = {j: obj(f"{name}_j{j}", sph) for j in JOINTS}
        self.head = obj(name + "_head", head)
        self.stick = Stick(0, 0, 1, 1.0, gloves=None)

    def place(self, base, fwd, p):
        J = self.stick.joints(p)
        fwd = Vector(fwd).normalized()
        up = Vector((0, 0, 1))
        lat = fwd.cross(up).normalized()

        def W(key):
            x, y = J[key]
            side = 0.0
            if key.endswith("1"):
                side = 0.075
            elif key.endswith("2"):
                side = -0.075
            if key == "sh":
                side = 0.0
            return base + fwd * (x * K) + up * (-y * K) + lat * side

        P = {k: W(k) for k in J}
        # shoulders: split left/right arms
        Psh1 = P["sh"] + lat * 0.075
        Psh2 = P["sh"] - lat * 0.075
        for o, (a, b) in zip(self.limbs, LIMBS):
            pa = Psh1 if (a == "sh" and b == "el1") else Psh2 if (a == "sh" and b == "el2") else P[a]
            pb = P[b]
            d = pb - pa
            L = max(d.length, 1e-4)
            o.location = (pa + pb) / 2
            o.rotation_mode = "QUATERNION"
            o.rotation_quaternion = d.to_track_quat("Z", "Y")
            o.scale = (1, 1, L)
        for j, o in self.joints.items():
            o.location = Psh1 if j == "sh" else P[j]
        self.head.location = P["head"]
        return P


# --------------------------------------------------------------- build the world
def build_scene(res=720, samples=16):
    reset()
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 4
    sc.cycles.diffuse_bounces = 2
    sc.cycles.glossy_bounces = 2
    sc.cycles.transparent_max_bounces = 2
    sc.render.use_persistent_data = True
    sc.render.resolution_x = res
    sc.render.resolution_y = int(res * 16 / 9)
    sc.render.fps = FPS
    try:
        sc.view_settings.view_transform = "AgX"
        sc.view_settings.look = "AgX - Medium High Contrast"
    except Exception:
        pass
    sc.view_settings.exposure = 0.3

    w = bpy.data.worlds.new("w")
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.004, 0.006, 0.014, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = 1.0

    floor_m = mat_principled("floor", (0.03, 0.032, 0.04), rough=0.35, spec=0.5)
    pit_m = mat_principled("pit", (0.015, 0.017, 0.024), rough=0.8)
    col_m = mat_principled("column", (0.55, 0.53, 0.5), rough=0.6)
    stepL = mat_principled("stepL", (0.82, 0.78, 0.7), rough=0.45)
    stepR = mat_principled("stepR", (0.16, 0.17, 0.2), rough=0.6)
    gold = mat_principled("gold", (1.0, 0.55, 0.12), emit=(1.0, 0.45, 0.08), strength=28.0)
    blue = mat_principled("blue", (0.2, 0.35, 0.7), emit=(0.15, 0.35, 1.0), strength=4.0)
    hero_m = mat_toon("hero", (0.92, 0.92, 0.94))

    # floor with a pit around the right spiral
    fl = obj("floor", mesh_annulus("floor", 2.25, 400.0), floor_m, loc=(RIGHT_C.x, 0, 0))
    pitw = mesh_cyl("pitwall", 2.25, depth=8.0, seg_=96)
    for p in pitw.polygons:
        p.use_smooth = True
    pw = obj("pitwall", pitw, None, loc=(RIGHT_C.x, 0, -4.0))
    pw.data.materials.append(pit_m)
    pit_floor = obj("pitfloor", mesh_box("pf", 4.6, 4.6, 0.1), None, loc=(RIGHT_C.x, 0, -7.0))
    pit_floor.data.materials.append(pit_m)

    # central columns
    colL = obj("colL", mesh_cyl("colL", 0.62, depth=1.0, seg_=48), None, loc=(LEFT_C.x, 0, 0))
    colL.data.materials.append(col_m)
    colR = obj("colR", mesh_cyl("colR", 0.62, depth=8.0, seg_=48), None, loc=(RIGHT_C.x, 0, -4.0))
    colR.data.materials.append(stepR)

    # steps
    stepme_L = mesh_box("stepL", 1.35, 0.56, 0.2); stepme_L.materials.append(stepL)
    stepme_R = mesh_box("stepR", 1.35, 0.56, 0.2); stepme_R.materials.append(stepR)
    edge_L = mesh_box("edgeL", 0.08, 0.54, 0.08); edge_L.materials.append(gold)
    edge_R = mesh_box("edgeR", 0.08, 0.54, 0.08); edge_R.materials.append(blue)
    stepsL, stepsR = [], []
    for n in range(DAYS + 1):
        th = math.radians(TH0 + n * STEP_DEG)
        ca, sa = math.cos(th), math.sin(th)
        for C, alt, me, eme, lst in ((LEFT_C, alt_up(n), stepme_L, edge_L, stepsL),
                                     (RIGHT_C, alt_down(n), stepme_R, edge_R, stepsR)):
            r = 1.3
            s = obj(f"s{len(lst)}_{C.x}", me, None, loc=(C.x + r * ca, C.y + r * sa, alt - 0.1))
            s.rotation_euler = (0, 0, th)
            e = obj(f"e{len(lst)}_{C.x}", eme, None, loc=(C.x + 1.98 * ca, C.y + 1.98 * sa, alt + 0.02))
            e.rotation_euler = (0, 0, th)
            lst.append((s, e))

    heroL = Rig("L", hero_m)
    heroR = Rig("R", hero_m)

    # lights
    def light(name, kind, energy, loc, color=(1, 1, 1), size=1.0):
        ld = bpy.data.lights.new(name, kind)
        ld.energy = energy
        ld.color = color
        if kind == "AREA":
            ld.size = size
        if kind in ("POINT", "SPOT"):
            ld.shadow_soft_size = size
        o = bpy.data.objects.new(name, ld)
        sc.collection.objects.link(o)
        o.location = loc
        return o

    sun = light("sun", "SUN", 1.2, (0, -10, 30), (0.75, 0.82, 1.0))
    sun.rotation_euler = (math.radians(55), 0, math.radians(-20))
    sun.data.angle = math.radians(8)
    key = light("key", "AREA", 900, (0, -8, 9), (1.0, 0.96, 0.9), size=8)
    key.rotation_euler = (math.radians(45), 0, 0)
    glowL = light("glowL", "POINT", 300, (0, 0, 0), (1.0, 0.7, 0.35), size=0.6)
    glowR = light("glowR", "POINT", 60, (0, 0, 0), (0.4, 0.55, 1.0), size=0.6)

    camd = bpy.data.cameras.new("cam")
    camd.lens = 28
    camd.sensor_fit = "VERTICAL"
    camd.sensor_height = 24
    camd.clip_end = 2000
    cam = bpy.data.objects.new("cam", camd)
    sc.collection.objects.link(cam)
    sc.camera = cam
    return dict(sc=sc, cam=cam, key=key, glowL=glowL, glowR=glowR, colL=colL, stepsL=stepsL, stepsR=stepsR,
                heroL=heroL, heroR=heroR)


# --------------------------------------------------------------- animation
def hero_state(n, C, alt_fn, t, speed):
    th = math.radians(TH0 + n * STEP_DEG)
    base = Vector((C.x + R_WALK * math.cos(th), C.y + R_WALK * math.sin(th), alt_fn(n) + 0.0))
    fwd = Vector((-math.sin(th), math.cos(th), 0))
    return base, fwd


def hero_pose(t, n, speed, up_side, final):
    if speed < 0.05:
        p = dict(P_IDLE)
        p["t"] += math.sin(t * 2.0) * 1.2
        if final:
            return mix(p, POSES["fist_up"] if up_side else POSES["sad_stand"], seg(t, 19.6, 20.2))
        return p
    ph = n * math.pi  # one leg per step
    if speed < 4:
        p = walk_pose(ph, 0.8)
    else:
        p = run_pose(ph)
    if not up_side:
        p = dict(p)
        p["h"] = 22
        p["t"] = 6
    return p


P_IDLE = pose(ua1=6, la1=4, ua2=-6, la2=-4)


def camera_targets(frames):
    """Precompute a smooth camera path from the heroes' positions."""
    raw = []
    for f in frames:
        t = f / FPS
        n = day_at(t)
        zl = alt_up(n)
        zr = alt_down(n)
        zmin = min(zr, 0.0) - 0.6
        zmax = zl + 2.4
        hneed = max(zmax - zmin, lerp(10.5, 16.0, clamp((t - 2.0) / 6.0)))
        cz = (zmin + zmax) / 2 - 0.08 * hneed
        raw.append((cz, hneed))
    return raw


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
    out = argv[argv.index("--out") + 1]
    a, b = 0, NFR
    if "--frames" in argv:
        a, b = map(int, argv[argv.index("--frames") + 1].split(":"))
    res = int(argv[argv.index("--res") + 1]) if "--res" in argv else 720
    samples = int(argv[argv.index("--samples") + 1]) if "--samples" in argv else 16
    os.makedirs(os.path.join(out, "frames"), exist_ok=True)
    S = build_scene(res, samples)
    sc, cam = S["sc"], S["cam"]
    # smooth camera path over the whole timeline (same in every chunk)
    raw = camera_targets(range(NFR))
    sm = []
    cz, hn = raw[0]
    for r in raw:
        cz = lerp(cz, r[0], 0.12)
        hn = lerp(hn, r[1], 0.12)
        sm.append((cz, hn))
    vfov = 2 * math.atan(12 / 28)
    meta = {}
    shown = -1
    for f in range(a, b):
        t = f / FPS
        n = day_at(t)
        nprev = day_at(max(0, t - 1 / FPS))
        speed = (n - nprev) * FPS
        final = t > 19.3
        # steps appear as they are reached
        cnt = int(math.floor(n + 1e-6))
        if cnt != shown:
            for i, ((s1, e1), (s2, e2)) in enumerate(zip(S["stepsL"], S["stepsR"])):
                vis = i <= cnt + 0
                for o in (s1, e1, s2, e2):
                    o.hide_render = not vis
            shown = cnt
        S["colL"].scale = (1, 1, max(0.05, alt_up(n) + 0.2))
        S["colL"].location.z = (alt_up(n) + 0.2) / 2 - 0.2
        bL, fL = hero_state(n, LEFT_C, alt_up, t, speed)
        bR, fR = hero_state(n, RIGHT_C, alt_down, t, speed)
        PL = S["heroL"].place(bL, fL, hero_pose(t, n, speed, True, final))
        PR = S["heroR"].place(bR, fR, hero_pose(t, n, speed, False, final))
        S["glowL"].location = bL + Vector((0, -0.8, 1.6))
        S["glowL"].data.energy = lerp(80, 900, clamp(n / 365)) + 400 * seg(t, 19.4, 20.0)
        S["glowR"].location = bR + Vector((0, -0.8, 1.6))
        S["glowR"].data.energy = lerp(80, 25, clamp(n / 365))
        # camera
        czs, hns = sm[f]
        d = (hns / 2) / math.tan(vfov / 2) * 1.08
        orbit = math.sin(t * 0.25) * 0.12
        cam.location = (math.sin(orbit) * d, -math.cos(orbit) * d, czs + d * 0.05)
        target = Vector((0, 0, czs))
        cam.rotation_mode = "QUATERNION"
        cam.rotation_quaternion = (target - cam.location).to_track_quat("-Z", "Y")
        S["key"].location = (cam.location.x * 0.4, -max(8, d * 0.4), czs + max(9, d * 0.3))
        S["key"].rotation_euler = (math.radians(55), 0, 0)
        S["key"].data.size = max(8, d * 0.3)
        S["key"].data.energy = 900 * max(1, (d / 16) ** 2) * 0.6
        sc.frame_set(f)
        sc.render.filepath = os.path.join(out, "frames", f"{f:04d}.png")
        bpy.ops.render.render(write_still=True)
        hl = world_to_camera_view(sc, cam, PL["head"])
        hr = world_to_camera_view(sc, cam, PR["head"])
        meta[f] = dict(day=n, L=[hl.x, 1 - hl.y], R=[hr.x, 1 - hr.y], dist=d)
        print("frame", f, "day %.1f" % n, flush=True)
    with open(os.path.join(out, f"meta_{a}_{b}.json"), "w") as fh:
        json.dump(meta, fh)


if __name__ == "__main__":
    main()
