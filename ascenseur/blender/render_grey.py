"""python render_grey.py grey.blend OUTDIR part parts step [t0 t1 | list:t,t,t] -> low-res grey frames"""
import sys, os, bpy
b, out, i, n, step = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:6]); bpy.ops.wm.open_mainfile(filepath=os.path.abspath(b)); S = bpy.context.scene
S.render.engine = 'BLENDER_WORKBENCH'; d = S.display.shading; d.light = 'STUDIO'; d.color_type = 'OBJECT'; d.show_object_outline = True; d.show_shadows = True; d.shadow_intensity = .35; S.display.render_aa = '5'
S.view_settings.view_transform = 'Standard'; S.view_settings.exposure = 1.0; S.render.resolution_x = 640; S.render.resolution_y = 360; S.render.image_settings.file_format = 'JPEG'
if len(sys.argv) > 6 and sys.argv[6].startswith('list:'): F = [round(float(t)*24)+1 for t in sys.argv[6][5:].split(',')]
else: a, z = (map(float, sys.argv[6:8]) if len(sys.argv) > 7 else (0, 1e9)); F = [f for f in range(S.frame_start, S.frame_end+1, step) if a <= (f-1)/24 <= z]
m = len(F); T0 = 17.56; left = int(os.environ.get('MAXF', 10**6))   # Workbench on software GL crashes after ~25 frames: restart in batches
for f in F[m*i//n:m*(i+1)//n]:
    p = os.path.join(out, f'{f:05}.jpg')
    if os.path.exists(p): continue
    if not left: sys.exit(7)
    left -= 1
    t = (f-1)/24; k = '' if t < T0 or t >= 73.5 else str(max(0, round(55-int(t-T0+1e-6))))
    S.objects['timer'].data.body = k; S.objects['timer_in'].data.body = k; S.objects['disp'].data.body = '' if k else '7'
    S.frame_set(f); S.render.filepath = p; bpy.ops.render.render(write_still=True)
