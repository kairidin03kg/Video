"""Build the 'secret gaming room under the bed' short in Blender (bpy).

Everything (house cutaway, soil, characters, graphics, camera, animation) is
procedural and keyed to the voice-over phrase timings in timing.json.

    python3 build_scene.py            # writes build/scene.blend
"""
import json
import math
import os

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 30
TIM = json.load(open(os.path.join(HERE, "timing.json")))
P = TIM["phrases"]
END_T = TIM["duration"]
FONT_PATH = "/usr/share/fonts/opentype/inter/Inter-Black.otf"
TEX = os.path.join(HERE, "textures")
R = math.radians


def F(t):
    return int(round(t * FPS)) + 1


def ps(i, off=0.0):
    return P[i]["start"] + off


def pe(i, off=0.0):
    return P[i]["end"] + off


# ----------------------------------------------------------------- scene setup
bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene
scn.render.fps = FPS
scn.frame_start = 1
scn.frame_end = F(END_T)
prefs = bpy.context.preferences.edit


def key(obj, path, t, value=None, interp="BEZIER", index=-1, frame=None):
    """Set obj.path = value (if given) and insert a key at time t (seconds)."""
    if value is not None:
        if index >= 0:
            getattr(obj, path)[index] = value
        else:
            setattr(obj, path, value)
    prefs.keyframe_new_interpolation_type = interp
    obj.keyframe_insert(path, index=index, frame=frame if frame is not None else F(t))


def keyf(obj, path, fr, value, interp="BEZIER", index=-1):
    key(obj, path, 0, value, interp, index, frame=fr)


# ------------------------------------------------------------------- materials
_mats = {}


def mat(name, color, rough=0.65, emit=0.0, metal=0.0, alpha=1.0, emit_color=None):
    if name in _mats:
        return _mats[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*(emit_color or color), 1)
        b.inputs["Emission Strength"].default_value = emit
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
        try:
            m.surface_render_method = "BLENDED"
        except Exception:
            pass
    _mats[name] = m
    return m


def img_mat(name, path, strength=1.6):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(path)
    em.inputs["Strength"].default_value = strength
    nt.links.new(tex.outputs["Color"], em.inputs["Color"])
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return m


def soil_mat():
    m = bpy.data.materials.new("Soil")
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes.get("Principled BSDF")
    b.inputs["Roughness"].default_value = 0.95
    coord = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 2.4
    noise.inputs["Detail"].default_value = 6
    vor = nt.nodes.new("ShaderNodeTexVoronoi")
    vor.inputs["Scale"].default_value = 3.0
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (0.10, 0.038, 0.012, 1)
    ramp.color_ramp.elements[1].color = (0.30, 0.12, 0.04, 1)
    ramp.color_ramp.elements[0].position = 0.3
    ramp.color_ramp.elements[1].position = 0.7
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.blend_type = "MULTIPLY"
    mix.inputs[0].default_value = 0.55
    mathn = nt.nodes.new("ShaderNodeMath")
    mathn.operation = "GREATER_THAN"
    mathn.inputs[1].default_value = 0.08
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.35
    nt.links.new(coord.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(coord.outputs["Object"], vor.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], mix.inputs[6])
    nt.links.new(vor.outputs["Distance"], mathn.inputs[0])
    nt.links.new(mathn.outputs[0], mix.inputs[7])
    nt.links.new(mix.outputs[2], b.inputs["Base Color"])
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m


# ------------------------------------------------------------------ primitives
def _finish(o, m, parent, bevel):
    if m:
        o.data.materials.append(m)
    if parent:
        o.parent = parent
    if bevel:
        mod = o.modifiers.new("bev", "BEVEL")
        mod.width = bevel
        mod.segments = 2
        mod.limit_method = "NONE"
    return o


def box(name, loc, size, m=None, parent=None, bevel=0.0, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return _finish(o, m, parent, bevel)


def box_span(name, x0, x1, y0, y1, z0, z1, m=None, parent=None, bevel=0.0):
    return box(name, ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2),
               (x1 - x0, y1 - y0, z1 - z0), m, parent, bevel)


def sphere(name, loc, r, m=None, parent=None, scale=(1, 1, 1), seg=24):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=seg, ring_count=seg // 2)
    o = bpy.context.object
    o.name = name
    o.scale = scale
    bpy.ops.object.shade_smooth()
    return _finish(o, m, parent, 0)


def ico(name, loc, r, m=None, parent=None, scale=(1, 1, 1), sub=1):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=r, location=loc, subdivisions=sub)
    o = bpy.context.object
    o.name = name
    o.scale = scale
    return _finish(o, m, parent, 0)


def cyl(name, loc, r, depth, m=None, parent=None, rot=(0, 0, 0), verts=24):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, rotation=rot, vertices=verts)
    o = bpy.context.object
    o.name = name
    bpy.ops.object.shade_smooth()
    return _finish(o, m, parent, 0)


def torus(name, loc, R_, r, m=None, parent=None, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R_, minor_radius=r, location=loc, rotation=rot,
                                     major_segments=32, minor_segments=10)
    o = bpy.context.object
    o.name = name
    bpy.ops.object.shade_smooth()
    return _finish(o, m, parent, 0)


def empty(name, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None)
    scn.collection.objects.link(o)
    o.location = loc
    if parent:
        o.parent = parent
    return o


def plane_xz(name, x0, x1, z0, z1, y, m=None, parent=None):
    """Vertical quad facing the camera (-Y), origin at (x0+x1)/2, y, z0."""
    me = bpy.data.meshes.new(name)
    cx = (x0 + x1) / 2
    hw = (x1 - x0) / 2
    me.from_pydata([(-hw, 0, 0), (hw, 0, 0), (hw, 0, z1 - z0), (-hw, 0, z1 - z0)], [], [(0, 1, 2, 3)])
    me.uv_layers.new()
    uv = me.uv_layers[0].data
    for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv[i].uv = c
    o = bpy.data.objects.new(name, me)
    scn.collection.objects.link(o)
    o.location = (cx, y, z0)
    if m:
        me.materials.append(m)
    if parent:
        o.parent = parent
    return o


def poly_curve(name, pts, m, bevel=0.03, parent=None, closed=False):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = bevel
    cu.bevel_resolution = 3
    cu.use_fill_caps = True
    sp = cu.splines.new("POLY")
    sp.points.add(len(pts) - 1)
    for p, co in zip(sp.points, pts):
        p.co = (*co, 1)
    sp.use_cyclic_u = closed
    o = bpy.data.objects.new(name, cu)
    scn.collection.objects.link(o)
    cu.materials.append(m)
    if parent:
        o.parent = parent
    return o


def arc_pts(r, a0, a1, n=24):
    return [(r * math.cos(R(a0 + (a1 - a0) * i / n)), 0, r * math.sin(R(a0 + (a1 - a0) * i / n)))
            for i in range(n + 1)]


_font = bpy.data.fonts.load(FONT_PATH)


def text(name, body, loc, size, m, parent=None, outline=None):
    cu = bpy.data.curves.new(name, "FONT")
    cu.body = body
    cu.font = _font
    cu.size = size
    cu.align_x = "CENTER"
    cu.align_y = "CENTER"
    cu.extrude = size * 0.06
    o = bpy.data.objects.new(name, cu)
    scn.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (R(90), 0, 0)
    cu.materials.append(m)
    if parent:
        o.parent = parent
    if outline:
        o2 = text(name + "_ol", body, (0, 0.02, 0), size, outline, parent=o)
        o2.rotation_euler = (0, 0, 0)
        o2.data.offset = size * 0.045
        o2.location = (0, 0, -0.01)  # local z = world +y (behind)
    return o


# ---------------------------------------------------------------- visibility
def hidden(o, t=0.0):
    keyf(o, "scale", 1, (0, 0, 0), "CONSTANT")


def pop_in(o, t, s=1.0, dur=0.22, from_frame_hidden=True):
    sc = s if isinstance(s, tuple) else (s, s, s)
    key(o, "scale", t, (0, 0, 0), "BACK")
    key(o, "scale", t + dur, sc, "BEZIER")


def pop_out(o, t, s=1.0, dur=0.15):
    sc = s if isinstance(s, tuple) else (s, s, s)
    key(o, "scale", t, sc, "BEZIER")
    key(o, "scale", t + dur, (0, 0, 0), "CONSTANT")


def show(o, t_on, t_off=None, s=1.0):
    """Hard on/off visibility via scale."""
    sc = s if isinstance(s, tuple) else (s, s, s)
    if t_on > 0:
        keyf(o, "scale", 1, (0, 0, 0), "CONSTANT")
    key(o, "scale", t_on, sc, "CONSTANT")
    if t_off is not None:
        key(o, "scale", t_off, (0, 0, 0), "CONSTANT")


def popup(o, t_on, t_off, s=1.0):
    hidden(o)
    pop_in(o, t_on, s)
    if t_off is not None:
        pop_out(o, t_off, s)


def follow(o, target, offset):
    """Keep o positioned at target's location + offset (no rotation inheritance)."""
    o.location = offset
    c = o.constraints.new("COPY_LOCATION")
    c.target = target
    c.use_offset = True


# =================================================================== MATERIALS
M = dict(
    skin=mat("skin", (1.0, 0.72, 0.55), 0.55),
    hair_kid=mat("hair_kid", (0.32, 0.17, 0.07), 0.6),
    hair_mom=mat("hair_mom", (0.16, 0.08, 0.05), 0.6),
    shirt=mat("shirt", (0.15, 0.72, 0.22), 0.6),
    shorts=mat("shorts", (0.10, 0.25, 0.75), 0.6),
    shoes=mat("shoes", (1.0, 0.42, 0.05), 0.5),
    cardigan=mat("cardigan", (0.42, 0.08, 0.42), 0.7),
    top=mat("top", (0.93, 0.93, 0.92), 0.7),
    jeans=mat("jeans", (0.08, 0.10, 0.22), 0.7),
    black=mat("black", (0.02, 0.02, 0.02), 0.4),
    white=mat("white", (0.95, 0.95, 0.95), 0.5),
    white_em=mat("white_em", (1, 1, 1), 0.5, emit=1.5),
    dark=mat("dark", (0.05, 0.05, 0.06), 0.4),
    wood=mat("wood", (0.55, 0.33, 0.16), 0.6),
    wood_dark=mat("wood_dark", (0.33, 0.18, 0.08), 0.6),
    concrete=mat("concrete", (0.70, 0.70, 0.68), 0.85),
    slab=mat("slab", (0.82, 0.78, 0.70), 0.85),
    wall_bed=mat("wall_bed", (0.30, 0.55, 0.85), 0.8),
    wall_hall=mat("wall_hall", (0.60, 0.80, 0.68), 0.8),
    wall_ext=mat("wall_ext", (0.92, 0.90, 0.85), 0.8),
    roof=mat("roof", (0.45, 0.20, 0.18), 0.7),
    grass=mat("grass", (0.25, 0.62, 0.18), 0.8),
    blanket=mat("blanket", (0.85, 0.25, 0.25), 0.8),
    pillow=mat("pillow", (0.96, 0.96, 0.98), 0.8),
    rug=mat("rug", (0.95, 0.75, 0.25), 0.9),
    yellow=mat("yellow", (1.0, 0.82, 0.10), 0.4, emit=1.2),
    yellow_dark=mat("yellow_dark", (0.75, 0.45, 0.0), 0.5),
    emoji=mat("emoji", (1.0, 0.80, 0.15), 0.35, emit=0.6),
    red=mat("red", (0.95, 0.10, 0.10), 0.4, emit=1.2),
    green=mat("green", (0.20, 0.95, 0.30), 0.4, emit=2.0),
    led_green=mat("led_green", (0.1, 1.0, 0.2), 0.3, emit=8.0),
    gray=mat("gray", (0.45, 0.45, 0.48), 0.5),
    navy=mat("navy", (0.06, 0.07, 0.14), 0.6),
    purple_led=mat("purple_led", (0.75, 0.25, 1.0), 0.3, emit=10.0),
    beam=mat("beam", (0.3, 0.85, 1.0), 0.2, emit=12.0, alpha=0.75),
    lamp=mat("lamp", (1.0, 0.95, 0.8), 0.3, emit=6.0),
    leaves=mat("leaves", (0.20, 0.55, 0.15), 0.8),
    trunk=mat("trunk", (0.38, 0.22, 0.10), 0.8),
    plant=mat("plant", (0.15, 0.55, 0.20), 0.8),
    pot=mat("pot", (0.80, 0.45, 0.25), 0.7),
    router=mat("router", (0.12, 0.12, 0.14), 0.35),
    cable=mat("cable", (0.15, 0.55, 1.0), 0.4, emit=0.8),
    cable_hidden=mat("cable_hidden", (0.30, 0.75, 1.0), 0.4, emit=3.0),
    zzz=mat("zzz", (0.55, 0.80, 1.0), 0.4, emit=2.0),
)
SOIL = soil_mat()
M["game"] = img_mat("game", os.path.join(TEX, "game.png"), 2.2)
M["lag"] = img_mat("lag", os.path.join(TEX, "lag.png"), 2.2)
M["phone_scr"] = img_mat("phone_scr", os.path.join(TEX, "phone.png"), 2.0)
M["poster"] = img_mat("poster", os.path.join(TEX, "poster.png"), 0.9)
M["window"] = img_mat("window", os.path.join(TEX, "window.png"), 1.2)

# ======================================================================= WORLD
world = bpy.data.worlds.new("World")
scn.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background")
bg.inputs["Color"].default_value = (0.45, 0.70, 1.0, 1)
bg.inputs["Strength"].default_value = 0.9

bpy.ops.object.light_add(type="SUN", rotation=(R(48), 0, R(-25)))
sun = bpy.context.object
sun.data.energy = 3.2
sun.data.angle = R(8)
sun.data.color = (1.0, 0.96, 0.9)

# =================================================================== GEOMETRY
# Coordinates: X right, Z up, camera looks toward +Y. Cutaway front plane y=0.
DEPTH = 3.5          # house depth (y)
FLOOR = 0.0          # house floor top
SLAB_B = -0.35       # bottom of floor slab
ROOM_IN = (-4.2, 0.2, -2.9, -0.8)    # secret room interior x0,x1,z0,z1
DROP = 3.2           # how much deeper the room goes
SHAFT = (-1.3, -0.5)
LIN = 0.14           # concrete lining thickness

# soil block with boolean cutters
soil = box_span("soil", -16, 18, 0, 4.0, -15, SLAB_B, SOIL)
room_root = empty("room_root")
room_cut = box_span("room_cut", ROOM_IN[0] - LIN, ROOM_IN[1] + LIN, -0.2, 3.05,
                    ROOM_IN[2] - LIN, ROOM_IN[3] + LIN, None, room_root, bevel=0.25)
shaft_cut = box_span("shaft_cut", SHAFT[0] - LIN, SHAFT[1] + LIN, -0.2, 2.6, -1.0, 0.0)
# origin of shaft cutter at top so it can extend downward via scale.z
shaft_cut.data.transform(__import__("mathutils").Matrix.Translation((0, 0, -0.5)))
shaft_cut.location.z += 0.5
for c in (room_cut, shaft_cut):
    c.display_type = "WIRE"
    c.hide_render = True
for tgt in (soil,):
    for c in (room_cut, shaft_cut):
        mod = tgt.modifiers.new("cut_" + c.name, "BOOLEAN")
        mod.operation = "DIFFERENCE"
        mod.object = c

# cutters "off" (far away) until the room is built
OFF = (0, -50, 0)
key(room_root, "location", 0, OFF, "CONSTANT")
key(room_root, "location", ps(0, 0.75), (0, 0, 0), "CONSTANT")
key(shaft_cut, "location", 0, (shaft_cut.location.x, -50, shaft_cut.location.z), "CONSTANT")
key(shaft_cut, "location", ps(0, 0.70), (shaft_cut.location.x, 0, shaft_cut.location.z), "CONSTANT")
# shaft initially reaches room top (len ~0.9), later reaches deep room (len ~4.1)
key(shaft_cut, "scale", 0, (1, 1, 0.75), "CONSTANT")

# house floor slab: wood top + slab, with hatch opening
for nm, z0, z1, m in (("floor_wood", -0.08, 0.0, M["wood"]), ("floor_slab", SLAB_B, -0.08, M["slab"])):
    o = box_span(nm, -4.9, 7.9, 0, DEPTH, z0, z1, m)
    mod = o.modifiers.new("hatch", "BOOLEAN")
    mod.operation = "DIFFERENCE"
    mod.object = shaft_cut
# outer walls, ceiling, back walls, roof
box_span("wall_L", -4.9, -4.6, 0, DEPTH, SLAB_B, 2.9, M["wall_ext"])
box_span("wall_R", 7.6, 7.9, 0, DEPTH, SLAB_B, 2.9, M["wall_ext"])
box_span("ceiling", -4.9, 7.9, 0, DEPTH, 2.9, 3.15, M["slab"])
box_span("back_bed", -4.6, 1.4, DEPTH - 0.1, DEPTH, 0, 2.9, M["wall_bed"])
box_span("back_hall", 1.6, 7.6, DEPTH - 0.1, DEPTH, 0, 2.9, M["wall_hall"])
me = bpy.data.meshes.new("roof")
me.from_pydata([(-5.4, -0.2, 3.15), (8.4, -0.2, 3.15), (1.5, -0.2, 5.6),
                (-5.4, DEPTH + 0.2, 3.15), (8.4, DEPTH + 0.2, 3.15), (1.5, DEPTH + 0.2, 5.6)], [],
               [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)])
roof = bpy.data.objects.new("roof", me)
scn.collection.objects.link(roof)
me.materials.append(M["roof"])
# interior wall between bedroom and hallway with a door opening (y 0.8..2.0)
DOOR_X = 1.5
box_span("iw_front", 1.4, 1.6, 0, 0.8, 0, 2.9, M["wall_ext"])
box_span("iw_back", 1.4, 1.6, 2.0, DEPTH - 0.1, 0, 2.9, M["wall_ext"])
box_span("iw_top", 1.4, 1.6, 0.8, 2.0, 2.2, 2.9, M["wall_ext"])
door_hinge = empty("door_hinge", (DOOR_X, 2.0, 0))
box_span("door", -0.04, 0.04, 0.82 - 2.0, 0.0, 0.02, 2.18, M["wood"],
         door_hinge, bevel=0.01)
dk = sphere("door_knob", (-0.07, 0.95 - 2.0, 1.05), 0.05, M["yellow_dark"], door_hinge)


def door(t_open, t_close=None):
    key(door_hinge, "rotation_euler", t_open, (0, 0, 0), "BEZIER")
    key(door_hinge, "rotation_euler", t_open + 0.45, (0, 0, R(-80)), "BEZIER")
    if t_close:
        key(door_hinge, "rotation_euler", t_close, (0, 0, R(-80)), "BEZIER")
        key(door_hinge, "rotation_euler", t_close + 0.45, (0, 0, 0), "BEZIER")


# outside: grass, trees
box_span("grass_L", -16, -4.9, 0, 4.0, SLAB_B, -0.15, M["grass"])
box_span("grass_R", 7.9, 18, 0, 4.0, SLAB_B, -0.15, M["grass"])
for i, (x, s) in enumerate([(-7.0, 1.0), (-10.5, 1.3), (10.5, 1.2), (13.5, 0.9)]):
    cyl(f"trunk{i}", (x, 2.0, -0.15 + 0.9 * s), 0.18 * s, 1.8 * s, M["trunk"])
    ico(f"leaf{i}", (x, 2.0, -0.15 + 2.3 * s), 1.2 * s, M["leaves"], sub=1)
    ico(f"leafb{i}", (x + 0.6 * s, 2.3, -0.15 + 1.9 * s), 0.8 * s, M["leaves"], sub=1)

# bedroom furniture
bx0, bx1 = -4.5, -2.4
box_span("bed_frame", bx0, bx1, 1.6, 3.35, 0, 0.35, M["wood_dark"], bevel=0.03)
box_span("bed_head", bx0, bx0 + 0.12, 1.6, 3.35, 0, 1.05, M["wood_dark"], bevel=0.03)
box_span("mattress", bx0 + 0.12, bx1 - 0.02, 1.65, 3.3, 0.35, 0.55, M["white"], bevel=0.05)
box_span("blanket", bx0 + 0.7, bx1, 1.62, 3.32, 0.45, 0.6, M["blanket"], bevel=0.06)
sphere("pillow", (bx0 + 0.42, 2.45, 0.64), 0.3, M["pillow"], scale=(0.9, 2.2, 0.38))
box_span("rug", -2.1, 0.9, 0.6, 2.9, 0.0, 0.02, M["rug"])
box_span("nightstand", -2.3, -1.8, 2.8, 3.3, 0, 0.55, M["wood"], bevel=0.02)
cyl("lamp_base", (-2.05, 3.05, 0.65), 0.06, 0.2, M["gray"])
cyl("lamp_shade", (-2.05, 3.05, 0.85), 0.14, 0.2, M["lamp"], verts=16)
plane_xz("poster", -1.2, -0.3, 1.1, 2.35, DEPTH - 0.11, M["poster"])
plane_xz("window", -3.9, -2.7, 1.25, 2.35, DEPTH - 0.11, M["window"])
box_span("window_frame_h", -3.95, -2.65, DEPTH - 0.13, DEPTH - 0.1, 1.77, 1.83, M["white"])
box_span("window_frame_v", -3.33, -3.27, DEPTH - 0.13, DEPTH - 0.1, 1.2, 2.4, M["white"])
box_span("window_sill", -4.0, -2.6, DEPTH - 0.3, DEPTH - 0.1, 1.17, 1.24, M["white"])
cyl("ceil_lamp_bed", (-1.6, 2.0, 2.85), 0.25, 0.08, M["lamp"])
bpy.ops.object.light_add(type="POINT", location=(-1.6, 1.6, 2.5))
bpy.context.object.data.energy = 160
bpy.context.object.data.color = (1.0, 0.9, 0.75)
bpy.context.object.data.shadow_soft_size = 0.6

# hatch board (hinged at x = SHAFT[0])
hatch_hinge = empty("hatch_hinge", (SHAFT[0] - LIN, 1.2, 0.0))
box_span("hatch", 0.0, SHAFT[1] - SHAFT[0] + 2 * LIN, -1.1, 1.3, -0.07, 0.0, M["wood_dark"], hatch_hinge)
key(hatch_hinge, "rotation_euler", ps(0, 0.55), (0, 0, 0))
key(hatch_hinge, "rotation_euler", ps(0, 0.85), (0, R(-115), 0))

# hallway furniture: router table, plant, frame, lamp
RX = 5.4
box_span("table_top", RX - 0.6, RX + 0.6, 2.4, 3.3, 0.72, 0.8, M["wood"], bevel=0.02)
for dx in (-0.5, 0.5):
    box_span(f"table_leg{dx}", RX + dx - 0.04, RX + dx + 0.04, 2.5, 2.58, 0, 0.72, M["wood_dark"])
    box_span(f"table_legb{dx}", RX + dx - 0.04, RX + dx + 0.04, 3.12, 3.2, 0, 0.72, M["wood_dark"])
router_root = empty("router_root", (RX, 2.75, 0.8))
box("router", (0, 0, 0.06), (0.55, 0.32, 0.12), M["router"], router_root, bevel=0.03)
for dx in (-0.2, 0.2):
    cyl(f"antenna{dx}", (dx, 0.12, 0.32), 0.02, 0.45, M["router"], router_root,
        rot=(0, R(12 if dx > 0 else -12), 0))
router_leds = []
router_leds_off = []
for i in range(4):
    p = (-0.15 + i * 0.1, -0.165, 0.07)
    router_leds.append(sphere(f"led{i}", p, 0.022, M["led_green"], router_root, seg=10))
    router_leds_off.append(sphere(f"ledoff{i}", p, 0.021, M["dark"], router_root, seg=10))
box_span("plant_pot", 7.0, 7.4, 2.6, 3.0, 0, 0.45, M["pot"], bevel=0.03)
for i in range(5):
    ico(f"plant{i}", (7.2 + 0.12 * math.cos(i * 1.3), 2.8, 0.7 + 0.18 * i), 0.25 - 0.03 * i, M["plant"])
box_span("frame", 2.4, 3.4, DEPTH - 0.13, DEPTH - 0.1, 1.3, 2.1, M["wood_dark"])
plane_xz("frame_pic", 2.5, 3.3, 1.4, 2.0, DEPTH - 0.14, M["window"])
cyl("ceil_lamp_hall", (4.5, 2.0, 2.85), 0.25, 0.08, M["lamp"])
bpy.ops.object.light_add(type="POINT", location=(4.5, 1.6, 2.5))
bpy.context.object.data.energy = 160
bpy.context.object.data.color = (1.0, 0.92, 0.8)
bpy.context.object.data.shadow_soft_size = 0.6

# ----------------------------------------------------------- secret room (A->B)
x0, x1, z0, z1 = ROOM_IN
rl = []
rl.append(box_span("lin_floor", x0 - LIN, x1 + LIN, 0, 3.0, z0 - LIN, z0, M["concrete"], room_root))
rl.append(box_span("lin_ceil", x0 - LIN, SHAFT[0] - 0.0, 0, 3.0, z1, z1 + LIN, M["concrete"], room_root))
rl.append(box_span("lin_ceil2", SHAFT[1], x1 + LIN, 0, 3.0, z1, z1 + LIN, M["concrete"], room_root))
rl.append(box_span("lin_back", x0 - LIN, x1 + LIN, 2.9, 3.04, z0 - LIN, z1 + LIN, M["concrete"], room_root))
rl.append(box_span("lin_L", x0 - LIN, x0, 0, 3.0, z0, z1, M["concrete"], room_root))
rl.append(box_span("lin_R", x1, x1 + LIN, 0, 3.0, z0, z1, M["concrete"], room_root))
for o in rl:
    o.modifiers.new("bev", "BEVEL").width = 0.03
# furniture & gaming setup
DESK = (-4.15, -3.25)
furn = []
furn.append(box_span("desk_top", DESK[0], DESK[1], 0.9, 2.5, z0 + 0.72, z0 + 0.8, M["wood_dark"], room_root, 0.02))
for yy in (1.0, 2.4):
    furn.append(box_span(f"desk_leg{yy}", DESK[1] - 0.1, DESK[1] - 0.02, yy - 0.04, yy + 0.04, z0, z0 + 0.72,
                         M["dark"], room_root))
mon = empty("monitor", ((DESK[0] + DESK[1]) / 2 + 0.05, 1.7, z0 + 0.8), room_root)
mon.rotation_euler = (0, 0, R(58))
furn.append(box("mon_stand", (0, 0.1, 0.18), (0.08, 0.06, 0.36), M["dark"], mon))
furn.append(box("mon_frame", (0, 0.12, 0.62), (1.1, 0.06, 0.66), M["dark"], mon, bevel=0.02))
scr_black = plane_xz("scr_black", -0.5, 0.5, 0.32, 0.92, 0.085, M["navy"], mon)
scr_game = plane_xz("scr_game", -0.5, 0.5, 0.32, 0.92, 0.08, M["game"], mon)
scr_lag = plane_xz("scr_lag", -0.5, 0.5, 0.32, 0.92, 0.075, M["lag"], mon)
for o in (scr_black, scr_game, scr_lag):
    o.location.z = 0.32
pc = box_span("pc_tower", DESK[0] + 0.05, DESK[0] + 0.45, 2.55, 2.85, z0, z0 + 0.7, M["dark"], room_root, 0.02)
furn.append(pc)
pc_led = box_span("pc_led", DESK[0] + 0.44, DESK[0] + 0.46, 2.6, 2.8, z0 + 0.1, z0 + 0.6, M["purple_led"], room_root)
furn.append(box_span("keyboard", DESK[1] - 0.45, DESK[1] - 0.15, 1.3, 2.0, z0 + 0.8, z0 + 0.84, M["dark"], room_root))
# gaming chair
CH_X = -2.65
chair = empty("chair", (CH_X, 1.6, z0), room_root)
furn.append(box("chair_seat", (0, 0, 0.45), (0.55, 0.55, 0.1), M["red"], chair, 0.03))
furn.append(box("chair_back", (0.3, 0, 0.9), (0.1, 0.55, 0.85), M["red"], chair, 0.04))
furn.append(box("chair_post", (0, 0, 0.22), (0.07, 0.07, 0.42), M["dark"], chair))
furn.append(box("chair_base", (0, 0, 0.03), (0.55, 0.08, 0.05), M["dark"], chair))
led_strip = box_span("led_strip", x0 + 0.1, x1 - 0.1, 2.85, 2.9, z1 - 0.12, z1 - 0.06, M["purple_led"], room_root)
furn.append(led_strip)
room_lamp_m = mat("room_lamp", (1.0, 0.95, 0.85), 0.3, emit=5.0)
furn.append(cyl("room_lamp", (-1.9, 1.6, z1 - 0.03), 0.18, 0.05, room_lamp_m, room_root))
bpy.ops.object.light_add(type="POINT", location=(-2.0, 1.2, z1 - 0.35))
room_light = bpy.context.object
room_light.parent = room_root
room_light.data.energy = 90
room_light.data.color = (1.0, 0.92, 0.8)
room_light.data.shadow_soft_size = 0.5
bpy.ops.object.light_add(type="POINT", location=(-3.3, 1.2, z0 + 1.3))
screen_light = bpy.context.object
screen_light.parent = room_root
screen_light.data.energy = 0
screen_light.data.color = (0.5, 0.7, 1.0)

# room building animation (pieces pop in)
t_build = ps(0, 0.85)
for i, o in enumerate(rl + furn):
    popup(o, t_build + 0.05 * i, None)
for o in (scr_black, scr_game, scr_lag, pc_led):
    hidden(o)
show(scr_black, t_build + 0.9)
show(scr_game, ps(2, 0.1), pe(24, -1.25))
show(scr_lag, ps(11, 0.6), ps(14, 0.2))
show(pc_led, ps(2, 0.1), pe(24, -1.25))
led_strip_hid = led_strip  # LED strip turns off with screen
key(led_strip, "scale", pe(24, -1.25), (1, 1, 1), "CONSTANT")
key(led_strip, "scale", pe(24, -1.2), (0, 0, 0), "CONSTANT")
key(screen_light.data, "energy", ps(2, 0.05), 0, "CONSTANT")
key(screen_light.data, "energy", ps(2, 0.1), 40, "CONSTANT")
key(screen_light.data, "energy", pe(24, -1.25), 40, "CONSTANT")
key(screen_light.data, "energy", pe(24, -1.2), 0, "CONSTANT")
key(room_light.data, "energy", pe(24, -1.25), 90, "CONSTANT")
key(room_light.data, "energy", pe(24, -1.2), 25, "CONSTANT")
key(room_lamp_m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"], "default_value",
    pe(24, -1.25), 5.0, "CONSTANT")
key(room_lamp_m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"], "default_value",
    pe(24, -1.2), 0.3, "CONSTANT")

# room goes DROP deeper (phrase 9)
t_d0, t_d1 = ps(9, 0.35), ps(9, 1.55)
key(room_root, "location", t_d0, (0, 0, 0), "BEZIER")
key(room_root, "location", t_d1, (0, 0, -DROP), "BEZIER")
key(shaft_cut, "scale", t_d0, (1, 1, 0.75), "BEZIER")
key(shaft_cut, "scale", t_d1, (1, 1, 0.75 + DROP), "BEZIER")
# ladder rungs in the shaft (appear while descending)
for i in range(int((DROP + 0.6) / 0.35)):
    z = SLAB_B - 0.2 - i * 0.35
    rung = cyl(f"rung{i}", ((SHAFT[0] + SHAFT[1]) / 2, 2.3, z), 0.025, SHAFT[1] - SHAFT[0], M["gray"],
               rot=(0, R(90), 0), verts=8)
    tt = t_d0 + (t_d1 - t_d0) * min(1, (i * 0.35 + 0.5) / (DROP + 0.5))
    popup(rung, tt, None)
for xx in (SHAFT[0] + 0.02, SHAFT[1] - 0.02):
    rail = box_span(f"rail{xx}", xx - 0.025, xx + 0.025, 2.27, 2.33, SLAB_B - DROP - 0.6, SLAB_B, M["gray"])
    popup(rail, t_d1 - 0.1, None)

# ======================================================================= CHARS
def make_char(name, kind, loc):
    k = 1.0 if kind == "kid" else 1.15
    C = {"name": name, "k": k}
    root = empty(name, loc)
    hips = empty(name + "_hips", (0, 0, 0.62 * k), root)
    C["root"], C["hips"] = root, hips
    top_m = M["shirt"] if kind == "kid" else M["cardigan"]
    box(name + "_torso", (0, 0, 0.28 * k), (0.42 * k, 0.26 * k, 0.58 * k), top_m, hips, bevel=0.07 * k)
    if kind == "mom":
        box(name + "_top", (0, -0.135 * k, 0.32 * k), (0.15 * k, 0.02, 0.48 * k), M["top"], hips)
    else:
        box(name + "_stripe", (0, -0.0, 0.45 * k), (0.43 * k, 0.27 * k, 0.04), M["white"], hips, bevel=0.012)
    neck = empty(name + "_neck", (0, 0, 0.58 * k), hips)
    C["neck"] = neck
    hk = 0.22 * k
    sphere(name + "_head", (0, 0, hk), hk, M["skin"], neck)
    hm = M["hair_kid"] if kind == "kid" else M["hair_mom"]
    sphere(name + "_haircap", (0, 0.035 * k, hk + 0.05 * k), hk * 1.04, hm, neck, scale=(1.05, 1.02, 0.85))
    sphere(name + "_hairback", (0, 0.07 * k, hk - 0.02), hk * 0.98, hm, neck, scale=(1.02, 0.9, 0.9))
    if kind == "kid":
        for i, (dx, dz) in enumerate([(-0.12, 0.17), (-0.03, 0.2), (0.07, 0.19), (0.14, 0.13), (-0.16, 0.08)]):
            ico(f"{name}_tuft{i}", (dx * k, -0.12 * k, hk + dz * k), 0.085 * k, hm, neck)
    else:
        sphere(name + "_bun", (0, 0.13 * k, hk + 0.2 * k), 0.11 * k, hm, neck)
        for sx in (-1, 1):
            torus(f"{name}_glass{sx}", (sx * 0.08 * k, -hk * 0.93, hk * 0.98), 0.055 * k, 0.012, M["black"], neck,
                  rot=(R(90), 0, 0))
        box(name + "_bridge", (0, -hk * 0.95, hk * 1.0), (0.06 * k, 0.012, 0.012), M["black"], neck)
    eyes = []
    for sx in (-1, 1):
        eyes.append(sphere(f"{name}_eye{sx}", (sx * 0.075 * k, -hk * 0.86, hk * 0.98), 0.032 * k, M["black"], neck,
                           scale=(1, 0.6, 1.25), seg=12))
    sphere(name + "_mouth", (0, -hk * 0.9, hk * 0.62), 0.05 * k, M["black"], neck, scale=(1.0, 0.35, 0.35), seg=12)
    for side, sx in (("l", 1), ("r", -1)):
        sh = empty(f"{name}_sh_{side}", (sx * 0.27 * k, 0, 0.5 * k), hips)
        if kind == "kid":
            box(f"{name}_sleeve_{side}", (0, 0, -0.08 * k), (0.14 * k, 0.14 * k, 0.17 * k), M["shirt"], sh, 0.03)
            box(f"{name}_uarm_{side}", (0, 0, -0.19 * k), (0.1 * k, 0.1 * k, 0.16 * k), M["skin"], sh, 0.03)
        else:
            box(f"{name}_uarm_{side}", (0, 0, -0.13 * k), (0.13 * k, 0.13 * k, 0.28 * k), M["cardigan"], sh, 0.03)
        el = empty(f"{name}_el_{side}", (0, 0, -0.27 * k), sh)
        fm = M["skin"] if kind == "kid" else M["cardigan"]
        box(f"{name}_farm_{side}", (0, 0, -0.11 * k), (0.095 * k, 0.095 * k, 0.24 * k), fm, el, 0.03)
        sphere(f"{name}_hand_{side}", (0, 0, -0.26 * k), 0.065 * k, M["skin"], el, seg=12)
        hp = empty(f"{name}_hp_{side}", (sx * 0.11 * k, 0, 0.02 * k), hips)
        lm = M["shorts"] if kind == "kid" else M["jeans"]
        box(f"{name}_thigh_{side}", (0, 0, -0.15 * k), (0.17 * k, 0.19 * k, 0.32 * k), lm, hp, 0.03)
        kn = empty(f"{name}_kn_{side}", (0, 0, -0.31 * k), hp)
        sm = M["skin"] if kind == "kid" else M["jeans"]
        box(f"{name}_shin_{side}", (0, 0, -0.13 * k), (0.12 * k, 0.13 * k, 0.28 * k), sm, kn, 0.03)
        box(f"{name}_shoe_{side}", (0, -0.04 * k, -0.29 * k), (0.15 * k, 0.26 * k, 0.1 * k),
            M["shoes"] if kind == "kid" else M["dark"], kn, 0.035)
        C["sh_" + side], C["el_" + side], C["hp_" + side], C["kn_" + side] = sh, el, hp, kn
    C["head_z"] = 0.62 * k + 0.58 * k + 2 * hk
    return C


JOINTS = dict(shl="sh_l", shr="sh_r", ell="el_l", elr="el_r", hpl="hp_l", hpr="hp_r", knl="kn_l", knr="kn_r")


def pose(C, t, interp="BEZIER", lean=0, head=0, **ang):
    """Key a full pose; unspecified joints go to 0 (neutral)."""
    for short, j in JOINTS.items():
        key(C[j], "rotation_euler", t, (R(ang.get(short, 0)), 0, R(ang.get(short + "z", 0))), interp)
    key(C["hips"], "rotation_euler", t, (R(lean), 0, 0), interp)
    key(C["neck"], "rotation_euler", t, (R(head), 0, 0), interp)


SIT = dict(hpl=-85, hpr=-85, knl=88, knr=88)
GAME = dict(SIT, shl=-60, shr=-60, ell=-45, elr=-45)
FACES = {"cam": 0, "+x": 90, "-x": -90, "back": 180}


def face(C, t, d, dur=0.15):
    cur = C.get("_face", 0)
    tgt = FACES[d] if isinstance(d, str) else d
    key(C["root"], "rotation_euler", t, (0, 0, R(cur)))
    key(C["root"], "rotation_euler", t + dur, (0, 0, R(tgt)))
    C["_face"] = tgt


def place(C, t, x=None, y=None, z=None, interp="BEZIER"):
    loc = list(C["root"].location)
    for i, v in enumerate((x, y, z)):
        if v is not None:
            loc[i] = v
    key(C["root"], "location", t, tuple(loc), interp)


def walk(C, t0, t1, x1, z=None, end_face="cam", step=0.32):
    x0 = C["root"].location.x
    face(C, t0 - 0.12, "+x" if x1 > x0 else "-x")
    place(C, t0, x=x0, z=z, interp="LINEAR")
    n = max(1, int((t1 - t0) / step))
    for i in range(n + 1):
        t = t0 + (t1 - t0) * i / n
        s = 1 if i % 2 == 0 else -1
        if i == n:
            pose(C, t)
        else:
            pose(C, t, hpl=-28 * s, hpr=28 * s, knl=10 + 10 * (s > 0), knr=10 + 10 * (s < 0),
                 shl=24 * s, shr=-24 * s, ell=-15, elr=-15)
    place(C, t1, x=x1, z=z, interp="BEZIER")
    if end_face:
        face(C, t1, end_face)


kid = make_char("kid", "kid", (-0.1, 1.4, FLOOR))
mom = make_char("mom", "mom", (3.3, 1.4, FLOOR))
for C in (kid, mom):
    pose(C, 0)
    face(C, 0, "cam", 0.01)
    place(C, 0)

# ===================================================================== GRAPHICS
def emoji(name, kind, scale=0.55):
    e = empty(name)
    sphere(name + "_face", (0, 0, 0), 0.3, M["emoji"], e)
    if kind == "smug":
        for sx in (-1, 1):
            box(f"{name}_eye{sx}", (sx * 0.11, -0.27, 0.06), (0.11, 0.04, 0.035), M["black"], e,
                rot=(0, R(-12 * sx), 0))
        poly_curve(name + "_smile", [(x * 0.02 - 0.12, -0.29, -0.13 + 0.0012 * (x - 6) ** 2)
                                     for x in range(13)], M["black"], 0.018, e)
    elif kind == "shock":
        for sx in (-1, 1):
            sphere(f"{name}_eyew{sx}", (sx * 0.1, -0.25, 0.07), 0.07, M["white"], e, scale=(1, 0.5, 1.2), seg=12)
            sphere(f"{name}_eyep{sx}", (sx * 0.1, -0.29, 0.07), 0.035, M["black"], e, scale=(1, 0.5, 1.2), seg=12)
        sphere(name + "_mouth", (0, -0.27, -0.13), 0.07, M["black"], e, scale=(0.8, 0.4, 1.0), seg=12)
    e.scale = (scale,) * 3
    return e


def bubble(name, char_or_loc, kind, t_on, t_off, dz=0.45, s=0.6):
    if kind in ("smug", "shock"):
        o = emoji(name, kind)
    else:
        o = text(name, kind, (0, 0, 0), 0.6, M["red"] if kind == "!" else M["white_em"], outline=M["black"])
    if isinstance(char_or_loc, dict):
        follow(o, char_or_loc["root"], (0, -0.2, char_or_loc["head_z"] + dz))
    else:
        o.location = char_or_loc
    popup(o, t_on, t_off, s)
    return o


def sparkle(name, loc, t, s=0.18):
    e = empty(name, loc)
    for i, (sx, sz) in enumerate(((1, 0.18), (0.18, 1))):
        o = ico(f"{name}_{i}", (0, 0, 0), 1, M["white_em"], e, scale=(sx, 0.05, sz), sub=1)
    e.rotation_euler = (0, R(15), 0)
    hidden(e)
    key(e, "scale", t, (0, 0, 0), "BEZIER")
    key(e, "scale", t + 0.15, (s, s, s), "BEZIER")
    key(e, "scale", t + 0.45, (0, 0, 0), "CONSTANT")
    key(e, "rotation_euler", t, (0, 0, 0))
    key(e, "rotation_euler", t + 0.45, (0, R(90), 0))


def sparkles(prefix, center, t, n=5, spread=(0.9, 0.6)):
    for i in range(n):
        a = i * 2.4
        loc = (center[0] + spread[0] * math.cos(a) * (0.5 + 0.5 * (i % 2)), -0.3,
               center[2] + spread[1] * math.sin(a) * (0.5 + 0.5 * ((i + 1) % 2)))
        sparkle(f"{prefix}{i}", loc, t + 0.07 * i, 0.12 + 0.05 * (i % 3))


def sound_waves(name, loc, t, n=3, up=True, s=1.0, color=None):
    for i in range(n):
        a0, a1 = (35, 145) if up else (-55, 55)
        o = poly_curve(f"{name}{i}", arc_pts(0.35 + 0.22 * i, a0, a1), color or M["yellow"], 0.03)
        o.location = (loc[0], -0.3, loc[2])
        tt = t + 0.12 * i
        hidden(o)
        key(o, "scale", tt, (0.2 * s,) * 3, "CONSTANT")
        key(o, "scale", tt + 0.01, (0.2 * s,) * 3, "BEZIER")
        key(o, "scale", tt + 0.35, (1.0 * s,) * 3, "BEZIER")
        key(o, "scale", tt + 0.6, (1.15 * s,) * 3, "CONSTANT")
        key(o, "scale", tt + 0.62, (0, 0, 0), "CONSTANT")


def wifi_icon(name, loc, color_m, bars=3, s=0.5):
    e = empty(name, loc)
    sphere(name + "_dot", (0, 0, 0), 0.08, color_m, e, seg=12)
    for i in range(bars):
        poly_curve(f"{name}_arc{i}", arc_pts(0.25 + 0.2 * i, 45, 135, 16), color_m, 0.045, e)
    e.scale = (s,) * 3
    return e


# ---- phrase 0: smug kid at start
bubble("emo_kid0", kid, "smug", ps(0, 0.15), ps(0, 1.2))
place(kid, ps(0, 0.95))
walk(kid, ps(0, 0.95), ps(0, 1.35), (SHAFT[0] + SHAFT[1]) / 2, end_face=None)
pose(kid, ps(0, 1.45), shl=-150, shr=-150)
place(kid, ps(0, 1.45), z=FLOOR + 0.05)
place(kid, ps(0, 1.62), z=FLOOR + 0.35)
place(kid, ps(0, 2.05), z=ROOM_IN[2])
pose(kid, ps(0, 2.05), hpl=-20, hpr=-20, knl=35, knr=35)
walk(kid, ps(0, 2.15), ps(1, 0.2), CH_X, end_face="-x")
# sit
place(kid, ps(1, 0.3), z=ROOM_IN[2])
place(kid, ps(1, 0.55), y=1.6, z=ROOM_IN[2] - 0.08)
pose(kid, ps(1, 0.55), **GAME)
pose(kid, ps(1, 1.2), **GAME)

# ---- phrase 1: mom who banned video games (no-gaming sign)
sign = empty("nogame", (0, 0, 0))
follow(sign, mom["root"], (0, -0.3, mom["head_z"] + 0.7))
torus("nogame_ring", (0, 0, 0), 0.5, 0.06, M["red"], sign, rot=(R(90), 0, 0))
box("nogame_slash", (0, -0.02, 0), (1.0, 0.06, 0.11), M["red"], sign, rot=(0, R(-45), 0))
box("nogame_pad", (0, 0.04, 0), (0.62, 0.15, 0.3), M["dark"], sign, bevel=0.1)
for sx in (-1, 1):
    sphere(f"nogame_grip{sx}", (sx * 0.27, 0.04, -0.1), 0.15, M["dark"], sign)
popup(sign, ps(1, 0.55), ps(2, 0.2), 0.55)
pose(mom, ps(1, 0.3))
for k in range(4):  # finger wag
    pose(mom, ps(1, 0.5 + 0.35 * k), shr=-120, elr=-55 + (15 if k % 2 else -15), head=-8)
pose(mom, ps(2, 0.5), shr=-120, elr=-55, head=-8)
pose(mom, ps(3, 0.0))

# ---- phrase 2: cave! sparkles + smug kid
sparkles("spk_cave", (-2.4, 0, ROOM_IN[2] + 1.2), ps(2, 0.25), 6, (1.3, 0.6))
bubble("emo_kid1", kid, "smug", ps(2, 0.5), pe(2, 0.1), dz=0.3)

# ---- phrases 3-4: light beams through floor cracks
beams = []
for i, bx in enumerate((-3.4, -2.6, -1.9)):
    box_span(f"crack{i}", bx - 0.04, bx + 0.04, -0.01, 0.4, -0.06, 0.005, M["black"])
    b = plane_xz(f"beam{i}", bx - 0.13, bx + 0.13, 0, 3.0, 0.6, M["beam"])
    b.location.z = ROOM_IN[3]
    hidden(b)
    key(b, "scale", ps(4, 0.0 + 0.15 * i), (1, 1, 0), "BEZIER")
    key(b, "scale", ps(4, 0.6 + 0.15 * i), (1, 1, 1), "BEZIER")
    beams.append(b)

# ---- phrases 5-6: blackout boards slide in, beams cut
boards = []
for i in range(4):
    bw = (ROOM_IN[1] - ROOM_IN[0]) / 4
    bxa = ROOM_IN[0] + i * bw
    b = box_span(f"board{i}", bxa + 0.02, bxa + bw - 0.02, 0.1, 2.85, ROOM_IN[3] - 0.13, ROOM_IN[3] - 0.01,
                 M["navy"], room_root, bevel=0.02)
    t = ps(5, 0.35 + 0.33 * i)
    hidden(b)
    key(b, "scale", t, (1, 1, 1), "CONSTANT")
    l0 = tuple(b.location)
    key(b, "location", 0, (l0[0] - 4.5, l0[1], l0[2]), "CONSTANT")
    key(b, "location", t, (l0[0] - 4.5, l0[1], l0[2]), "BEZIER")
    key(b, "location", t + 0.3, l0, "BEZIER")
    boards.append(b)
for j, bm in enumerate(beams):
    t = ps(5, 0.7 + 0.35 * j)
    key(bm, "scale", t, (1, 1, 1), "BEZIER")
    key(bm, "scale", t + 0.15, (1, 1, 0), "CONSTANT")
# chevrons pointing at the ceiling
for i in range(3):
    ch = poly_curve(f"chev{i}", [(-0.15, 0, -0.1), (0, 0, 0.08), (0.15, 0, -0.1)], M["yellow"], 0.035)
    ch.location = (-3.6 + 1.3 * i, -0.3, ROOM_IN[3] - 0.45)
    popup(ch, ps(5, 0.5 + 0.2 * i), pe(6, -0.2), 1.0)
    key(ch, "location", ps(5, 0.5 + 0.2 * i), (ch.location.x, -0.3, ROOM_IN[3] - 0.6))
    key(ch, "location", pe(6, -0.2), (ch.location.x, -0.3, ROOM_IN[3] - 0.35))
sparkles("spk_board", (-2.0, 0, ROOM_IN[3] - 0.3), pe(6, -0.6), 5, (1.8, 0.2))

# ---- phrase 7: kid yells, sound waves up, mom hears
pose(kid, ps(7, 0.0), **GAME)
for k in range(4):
    t = ps(7, 0.1 + 0.4 * k)
    pose(kid, t, **dict(SIT, shl=-165, shr=-165, ell=-10, elr=-10), head=-15)
    pose(kid, t + 0.2, **dict(SIT, shl=-140, shr=-140, ell=-40, elr=-40), head=-5)
pose(kid, pe(8, 0.1), **GAME)
for k in range(3):
    sound_waves(f"yell{k}_", (CH_X, 0, ROOM_IN[2] + 1.55 + 0.8 * k), ps(7, 0.15 + 0.45 * k), 3, True, 1.0 + 0.2 * k)
bubble("mom_hear1", mom, "!", ps(7, 1.0), ps(8, 1.2), dz=0.35)
# ---- phrase 8: mom walks toward bedroom
door(ps(8, 0.0))
walk(mom, ps(8, 0.1), pe(8, 0.2), 0.1, end_face="cam")

# ---- phrase 9-10: room goes deeper, 10 FT arrow
place(kid, t_d0, z=ROOM_IN[2] - 0.08)
place(kid, t_d1, z=ROOM_IN[2] - 0.08 - DROP)
arrow = empty("ft_arrow", (0.85, -0.3, ROOM_IN[3]))
shaft_bar = box("ft_bar", (0, 0, -DROP / 2), (0.07, 0.04, DROP), M["yellow"], arrow)
box("ft_cap", (0, 0, 0), (0.4, 0.04, 0.07), M["yellow"], arrow)
bpy.ops.mesh.primitive_cone_add(radius1=0.18, depth=0.3, location=(0, 0, -DROP - 0.05), rotation=(R(180), 0, 0),
                                vertices=16)
cone = bpy.context.object
cone.data.materials.append(M["yellow"])
cone.parent = arrow
hidden(arrow)
key(arrow, "scale", t_d0, (1, 1, 0.01), "CONSTANT")
key(arrow, "scale", t_d0 + 0.01, (1, 1, 0.01), "BEZIER")
key(arrow, "scale", t_d1, (1, 1, 1), "BEZIER")
key(arrow, "scale", pe(10, 0.05), (1, 1, 1), "CONSTANT")
key(arrow, "scale", pe(10, 0.1), (0, 0, 0), "CONSTANT")
ft = text("ft_text", "10 FT", (1.75, -0.35, ROOM_IN[3] - DROP / 2), 0.62, M["yellow"], outline=M["black"])
popup(ft, ps(9, 1.0), pe(10, 0.05), 1.0)
sound_waves("deep_wave", (CH_X, 0, ROOM_IN[2] - DROP + 1.6), ps(10, 0.3), 3, True, 0.6)
bubble("mom_q1", mom, "?", ps(10, 0.7), pe(10, 0.2), dz=0.35)
# mom goes back to hallway (camera elsewhere)
walk(mom, ps(11, 0.1), ps(11, 1.6), 3.6, end_face="cam")
door(ps(11, 0.9), ps(11, 1.6))

DEEP = ROOM_IN[2] - DROP
# ---- phrases 11-12: no wifi, lag
wifi_bad = wifi_icon("wifi_bad", (-3.1, -0.2, DEEP + 1.75), M["gray"], 3, 0.6)
box("wifi_x1", (0.0, -0.05, 0.25), (0.7, 0.06, 0.12), M["red"], wifi_bad, rot=(0, R(45), 0))
box("wifi_x2", (0.0, -0.05, 0.25), (0.7, 0.06, 0.12), M["red"], wifi_bad, rot=(0, R(-45), 0))
popup(wifi_bad, ps(11, 0.5), ps(14, 0.2), 0.6)
bubble("emo_kid_lag", kid, "shock", ps(12, 0.2), ps(13, 0.3), dz=0.3)
pose(kid, ps(12, 0.2), **dict(SIT, shl=-60, shr=-60, ell=-110, elr=-110), head=10)
pose(kid, ps(12, 0.9), **dict(SIT, shl=-60, shr=-60, ell=-110, elr=-110), head=10)
pose(kid, ps(13, 0.4), **GAME)

# ---- phrases 13-14: cable from router to room
CY = 1.15
cable_pts = [(RX - 0.2, 2.75, 0.85), (RX - 0.3, 2.6, 0.03), (RX - 0.5, CY, 0.03),
             (SHAFT[1] - 0.05, CY, 0.03), (SHAFT[1] - 0.1, CY, SLAB_B - 0.05),
             (SHAFT[1] - 0.1, CY, DEEP + 0.03), (DESK[0] + 0.5, CY + 0.5, DEEP + 0.03),
             (DESK[0] + 0.3, 2.55, DEEP + 0.35)]
cable = poly_curve("cable", cable_pts, M["cable"], 0.035)
cable.data.bevel_factor_mapping_end = "SPLINE"
cable.data.bevel_factor_mapping_start = "SPLINE"
key(cable.data, "bevel_factor_end", 0, 0.0, "CONSTANT")
key(cable.data, "bevel_factor_end", ps(13, 0.2), 0.0, "BEZIER")
key(cable.data, "bevel_factor_end", ps(13, 2.0), 1.0, "BEZIER")
wifi_good = wifi_icon("wifi_good", (-3.1, -0.2, DEEP + 1.75), M["green"], 3, 0.6)
popup(wifi_good, ps(14, 0.2), pe(14, 0.4), 0.6)
sparkles("spk_wifi", (-3.1, 0, DEEP + 1.7), ps(14, 0.25), 4, (0.6, 0.4))
# mom walks toward the router during the wide shot
walk(mom, ps(13, 0.3), ps(13, 2.0), 6.0, end_face="cam")

# ---- phrases 15-16: mom trips over the cable, follows it
walk(mom, ps(15, 0.0), ps(15, 0.75), 4.7, end_face=None)
tt = ps(15, 0.75)
pose(mom, tt + 0.12, lean=35, shl=-130, shr=-110, hpl=-40, hpr=20, knl=20, head=-20)
key(mom["root"], "location", tt + 0.12, (4.5, 1.4, 0.0))
pose(mom, tt + 0.6, lean=25, shl=-120, shr=-100, hpl=-30, hpr=10, head=-20)
key(mom["root"], "location", tt + 0.6, (4.35, 1.4, 0.0))
pose(mom, pe(15, 0.0))
bubble("mom_trip", mom, "!", tt + 0.15, pe(15, 0.1), dz=0.35)
door(ps(16, 0.0))
# follow the cable: look down while walking
walk(mom, ps(16, 0.0), pe(16, 0.2), 0.4, end_face="cam")
for C_t in (ps(16, 0.0), pe(16, 0.0)):
    key(mom["neck"], "rotation_euler", C_t, (R(25), 0, 0))
key(mom["neck"], "rotation_euler", pe(16, 0.3), (0, 0, 0))

# ---- phrases 17-18: hide cable inside walls -> dashed hidden line
key(cable.data, "bevel_factor_start", ps(17, 0.3), 0.0, "BEZIER")
key(cable.data, "bevel_factor_start", ps(17, 1.5), 0.46, "BEZIER")
hid_pts = [(RX - 0.2, DEPTH - 0.13, 0.85), (RX - 0.2, DEPTH - 0.13, 0.0), (RX - 0.2, -0.02, -0.2),
           (SHAFT[1] + 0.07, -0.02, -0.2), (SHAFT[1] + 0.07, -0.02, SLAB_B - 0.3)]
dash_m = M["cable_hidden"]
segs = []
for a, b in zip(hid_pts[2:-1], hid_pts[3:]):
    L = math.dist(a, b)
    n = max(1, int(L / 0.25))
    for i in range(n):
        u0, u1 = i / n, (i + 0.55) / n
        p0 = [a[k] + (b[k] - a[k]) * u0 for k in range(3)]
        p1 = [a[k] + (b[k] - a[k]) * u1 for k in range(3)]
        segs.append((p0, p1))
vert_dash = []
for i in range(4):
    z_a = 0.8 - i * 0.22
    segs.insert(i, ([RX - 0.2, DEPTH - 0.14, z_a], [RX - 0.2, DEPTH - 0.14, z_a - 0.12]))
for i, (p0, p1) in enumerate(segs):
    d = poly_curve(f"dash{i}", [tuple(p0), tuple(p1)], dash_m, 0.03)
    popup(d, ps(17, 0.4) + 0.025 * i, None, 1.0)
sparkles("spk_hide", (2.0, 0, -0.2), ps(18, 0.1), 6, (2.5, 0.4))
bubble("mom_q2", mom, "?", ps(18, 0.3), pe(18, 0.1), dz=0.35)

# ---- phrase 19: gaming slows her wifi (phone + weak wifi)
walk(mom, pe(18, 0.1), ps(19, 0.5), 3.6, end_face="cam")
key(door_hinge, "rotation_euler", ps(19, 0.4), (0, 0, R(-80)))
key(door_hinge, "rotation_euler", ps(19, 0.8), (0, 0, 0))
phone = empty("phone", (0, -0.05, -0.27 * 1.15), mom["el_r"])
box("phone_body", (0, 0, 0), (0.17, 0.03, 0.3), M["dark"], phone, bevel=0.02)
ph_scr = plane_xz("phone_scr", -0.07, 0.07, -0.13, 0.13, -0.017, M["phone_scr"], phone)
phone.rotation_euler = (R(90), 0, 0)
popup(phone, ps(19, 0.4), ps(20, 0.3), 1.0)
pose(mom, ps(19, 0.55), shr=-80, elr=-60, head=15)
pose(mom, pe(19, 0.0), shr=-80, elr=-60, head=15)
wifi_weak = wifi_icon("wifi_weak", (RX, -0.2, 1.75), mat("orange", (1, 0.5, 0.05), 0.4, emit=2.0), 1, 0.6)
popup(wifi_weak, ps(19, 0.6), ps(20, 0.4), 0.6)
bubble("mom_hm", mom, "!", ps(19, 1.3), ps(20, 0.4), dz=0.35)

# ---- phrase 20: she opens your door to check on you
pose(mom, ps(20, 0.0))
walk(mom, ps(20, 0.0), ps(20, 0.9), 2.0, end_face="-x")
door(ps(20, 0.85))
walk(mom, ps(20, 1.25), pe(20, 0.15), 0.3, end_face="cam")
pose(mom, pe(20, 0.3), lean=8, head=10)
# kid stands up beside the chair (off-camera) for later
place(kid, ps(20, 0.0), y=1.6, z=DEEP - 0.08)
pose(kid, ps(20, 0.0), **GAME)
pose(kid, ps(20, 0.4))
place(kid, ps(20, 0.4), x=CH_X + 0.9, y=1.4, z=DEEP)
face(kid, ps(20, 0.4), "cam")

# ---- phrases 21-22: pillows under blanket, Zzz
dummy = sphere("dummy", (-3.3, 2.45, 0.68), 0.55, M["blanket"], scale=(1.3, 1.3, 0.5))
dummy_head = sphere("dummy_head", (-4.05, 2.45, 0.72), 0.22, M["hair_kid"])
popup(dummy, ps(21, 0.4), None, (1.3, 1.3, 0.5))
popup(dummy_head, ps(21, 0.6), None, 1.0)
sparkles("spk_bed", (-3.4, 0, 0.9), ps(21, 0.5), 5, (1.0, 0.4))
zz = text("zzz", "Zzz", (-3.4, -0.2, 1.55), 0.42, M["zzz"], outline=M["black"])
popup(zz, ps(22, 0.2), pe(22, 0.2), 1.0)
key(zz, "location", ps(22, 0.2), (-3.4, -0.2, 1.4))
key(zz, "location", pe(22, 0.2), (-3.1, -0.2, 1.9))
# mom nods and leaves
pose(mom, ps(22, 0.6), head=20)
pose(mom, ps(22, 0.9), head=-5)
pose(mom, ps(22, 1.2), head=20)
pose(mom, pe(22, 0.0))
walk(mom, pe(22, 0.15), ps(24, 0.3), 4.75, end_face="cam", step=0.28)
key(door_hinge, "rotation_euler", ps(23, 0.9), (0, 0, R(-80)))
key(door_hinge, "rotation_euler", ps(23, 1.3), (0, 0, 0))

# ---- phrase 23: finally sit down to play
walk(kid, ps(23, 0.1), ps(23, 0.6), CH_X, z=DEEP, end_face="-x")
place(kid, ps(23, 0.7), y=1.4, z=DEEP)
place(kid, ps(23, 0.95), y=1.6, z=DEEP - 0.08)
pose(kid, ps(23, 0.95), **GAME)
pose(kid, pe(24, -1.3), **GAME)
bubble("emo_kid_play", kid, "smug", ps(23, 0.9), pe(23, 0.1), dz=0.3)

# ---- phrase 24: screen goes black
bubble("emo_kid_black", kid, "shock", ps(24, 0.5), END_T + 1, dz=0.3)
pose(kid, ps(24, 0.5), **dict(SIT, shl=-150, shr=-150, ell=-60, elr=-60), head=-10)

# ---- phrase 25-26: mom unplugged the router
plug = empty("plug", (RX - 0.32, 2.75, 0.86))
box("plug_body", (0, 0, 0), (0.2, 0.14, 0.14), M["white"], plug, bevel=0.02)
for dz in (-0.03, 0.03):
    box(f"plug_pin{dz}", (0.13, 0, dz), (0.08, 0.02, 0.02), M["yellow_dark"], plug)
cb = poly_curve("plug_cable", [(-0.1, 0, 0), (-0.3, 0, -0.1), (-0.4, 0, -0.5)], M["cable"], 0.035, plug)
show(plug, ps(13, 0.2))
key(plug, "location", ps(24, 0.3), (RX - 0.32, 2.75, 0.86))
key(plug, "location", ps(24, 0.8), (4.75 + 0.33, 0.75, 1.45))
pose(mom, ps(24, 0.3))
pose(mom, ps(24, 0.8), shl=-105, ell=-15, shlz=10)
pose(mom, END_T, shl=-105, ell=-15, shlz=10)
for led, off in zip(router_leds, router_leds_off):
    key(led, "scale", ps(24, 0.75), (1, 1, 1), "CONSTANT")
    key(led, "scale", ps(24, 0.8), (0, 0, 0), "CONSTANT")
bubble("emo_mom_win", mom, "smug", ps(25, 0.7), END_T + 1, dz=0.3)
sparkles("spk_plug", (4.9, 0, 1.6), ps(25, 0.3), 4, (0.4, 0.4))

# ====================================================================== CAMERA
cam_data = bpy.data.cameras.new("cam")
cam_data.lens = 30
cam_data.sensor_width = 36
cam_data.sensor_fit = "AUTO"
cam_data.clip_start = 0.1
cam_data.clip_end = 200
cam = bpy.data.objects.new("cam", cam_data)
scn.collection.objects.link(cam)
scn.camera = cam
cam.rotation_euler = (R(88), 0, 0)
D = DEEP
SHOTS = [
    (0.0, -1.7, 0.5, 6.2), (ps(0, 0.8), -1.4, -0.2, 6.8), (ps(0, 1.9), -1.9, -1.2, 6.4),
    (ps(1, 0.35), 3.4, 0.8, 5.4), (pe(1, -0.05), 3.6, 0.8, 5.0),
    (ps(2, 0.25), -2.2, -1.75, 4.9), (pe(2), -2.1, -1.7, 4.4),
    (ps(3, 0.5), -2.2, -0.4, 7.0), (pe(4), -2.3, -0.2, 7.4),
    (ps(5, 0.4), -2.1, -1.5, 5.6), (pe(6), -2.0, -1.4, 5.1),
    (ps(7, 0.5), 0.3, -0.6, 10.8), (pe(7), 0.4, -0.4, 10.4),
    (ps(8, 0.5), 1.8, 0.6, 5.6), (pe(8), 0.4, 0.6, 5.8),
    (ps(9, 0.4), -1.2, -2.6, 10.6), (pe(10), -1.0, -2.9, 11.2),
    (ps(11, 0.4), -2.3, D + 1.2, 5.2), (pe(12), -2.1, D + 1.25, 4.6),
    (ps(13, 0.45), 0.7, -2.4, 14.6), (pe(14), 0.7, -2.5, 15.2),
    (ps(15, 0.4), 4.6, 0.7, 5.4), (pe(15), 4.2, 0.7, 5.6), (pe(16), 1.0, 0.6, 5.8),
    (ps(17, 0.4), 1.8, -1.3, 11.0), (pe(18), 1.7, -1.1, 11.6),
    (ps(19, 0.35), 4.5, 0.8, 5.4), (pe(19), 4.4, 0.8, 5.1),
    (ps(20, 0.4), 0.9, 0.6, 6.4), (pe(20), 0.0, 0.6, 6.8),
    (ps(21, 0.35), -2.0, 0.4, 7.9), (pe(22), -2.0, 0.4, 7.5),
    (ps(23, 0.35), -2.2, D + 1.25, 5.0), (pe(24), -2.4, D + 1.3, 4.3),
    (ps(25, 0.4), 4.75, 0.85, 4.8), (pe(25), 4.65, 0.85, 4.4),
    (ps(26, 0.35), 0.8, -2.3, 14.2), (END_T, 0.7, -2.4, 15.2),
]
for t, x, z, dist in SHOTS:
    key(cam, "location", t, (x, -dist, z + dist * 0.035))

# ===================================================================== RENDER
r = scn.render
r.engine = "CYCLES"
r.resolution_x, r.resolution_y = 720, 1280
r.resolution_percentage = 100
r.use_persistent_data = False
r.image_settings.file_format = "PNG"
r.filepath = os.path.join(HERE, "render", "f_")
r.use_overwrite = False
r.use_placeholder = True
cy = scn.cycles
cy.device = "CPU"
cy.samples = 10
cy.adaptive_threshold = 0.05
cy.use_denoising = True
cy.denoiser = "OPENIMAGEDENOISE"
cy.max_bounces = 4
cy.diffuse_bounces = 2
cy.glossy_bounces = 1
cy.transmission_bounces = 2
cy.transparent_max_bounces = 4
scn.view_settings.view_transform = "Standard"
try:
    scn.view_settings.look = "Medium High Contrast"
except Exception as ex:
    print("look not set", ex)
scn.view_settings.exposure = -0.35

os.makedirs(os.path.join(HERE, "build"), exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "build", "scene.blend"))
print("saved; frames", scn.frame_start, scn.frame_end)
