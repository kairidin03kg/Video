import bpy, sys, os, time
args = sys.argv[sys.argv.index("--")+1:]
out, pct, spp = args[0], int(args[1]), int(args[2])
times = [float(x) for x in args[3:]]
bpy.ops.wm.open_mainfile(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)), "build", "scene.blend"))
s = bpy.context.scene
s.render.resolution_percentage = pct; s.cycles.samples = spp
os.makedirs(out, exist_ok=True)
for t in times:
    f = int(round(t*30))+1
    s.frame_set(f)
    s.render.filepath = os.path.join(out, f"t{t:05.1f}.png")
    t0 = time.time(); bpy.ops.render.render(write_still=True); print("FRAME", t, round(time.time()-t0,1), flush=True)
