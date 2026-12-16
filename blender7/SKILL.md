---
name: blender-cartoon-recreate
description: Recreate or make a cel-shaded cartoon video (2.5D "What If" style - round-head hero, strongman, stadium, crowds, wet track, sunny/overcast/sunset moods) in Blender headless, shot by shot from a reference video, at 60 fps with SFX and a voiceover, plus a side-by-side comparison. Use when the user wants a cartoon video in this style, a recreation of a reference cartoon, or more shots/changes for the "1000-pound weights" project.
---

# Blender cartoon recreation (toon style, headless)

A pipeline built and tested on this PC: Blender 5.2, EEVEE, an RTX 3050 with 4 GB, Windows PowerShell.
Everything is Python driving Blender in the background (`-b`). Nothing is clicked in the UI.

## User rules (follow strictly)
- **Short replies** of 1–3 lines with only the important thing. **Low token use**: few image reads, small contact sheets (≤1920 px).
- **Edit, never rebuild**: change only what the user names; re-render only the affected shots.
- **60 fps smooth output**. Holding frames on twos looked laggy to this user.
- **Send 3–4 test frames before any long render.** Give honest time estimates; 60 fps renders are slow.
- **Voiceover only when asked**; SFX are fine. The reference "1000-pound weights" characters belong to the user, so exact recreation is OK.
- Use agents only when the user asks for many; brief them with tight scopes and "max 1–2 fix passes".

## Layout (copy `lib\` + `shots2\` into the project folder; WD = the folder that holds both)
- `lib\toonlib.py`: shared toon toolkit. Its API is frozen: `toon()` (lavender cel shadow, cream rim, `hi`, `paint`), `flat`, `prim`, `limb`, `finish` (inverted-hull outline), `screen_space_outlines`, `add_lineart`, `reset_scene`, `preview_rig`, `render_still`.
- `lib\lighting.py`: `setup_lighting`, `render_settings(scene,"final"|"preview")`, `setup_compositor(...)` (haze, sun glow, god rays, bloom, grade, vignette, grain, `contrast`, `bloom_threshold`).
- `lib\hero.py`: round-head hero, rigged.
  - Look: curl on the head, yellow tank top, maroon sash, navy pants, "1000 LB" painted-iron cuffs.
  - Helpers: `set_expression` (neutral / angry / surprised / strained / tired / exhausted), `set_blink`, `set_look`, `fist`, `pose_preset`, `walk_cycle`, `build_pov_hand`, `set_eye_detail`.
- `lib\rival.py`: the strongman (red flat-top, beard, blue singlet). Poses: `pose_hold_barbell`, hammer swing a/b/c, bent bars, overhead press, forehead wipe, walk. Its mesh helpers are in `lib\rival_geo.py`.
- `lib\people.py`: `build_person(kind, ...)` for coach, judge, sprinter_blonde, sprinter_dark, tall_woman, javelin, fan. Plus `pose`, `walk_cycle`. Each builds in 0.1–0.3 s.
- `lib\stadium.py`: field, track, crowd stands (variants: overcast, aerial), `set_scoreboard`.
- `lib\sky.py`: sky dome, clouds, brick building, trees, mountains; mood skies.
- `lib\sets2.py`:
  - moods: `setup_mood(scene,"sunny"|"overcast"|"sunset")`, which returns recommended compositor kwargs
  - water: `build_wet_track` (puddle reflections); `enable_reflections()` must be called AFTER `render_settings`
  - facade + flip board: `build_facade`, `set_board`
  - set pieces: pull-up rig, goalposts, reaction board, stopwatch board, starting blocks, bench, signs, pigeons
- `lib\props.py`, `lib\props2.py`: barbell, cuffs, phone, clipboard, pencil, bent bars, debris and smash ring, javelin, umbrellas, tape reel, smoke puff, `build_overlay_plane`.
- `lib\fx2d.py`: 2D overlays rendered as transparent 60 fps PNG sequences into `WD\fx\<name>\`: chalk strongman drawing, car line drawing, burst, edge speed lines, streak, glint, dust, twinkle, smears.
- Each module has a `*_NOTES.md` with its API, bone names and caveats. **Read the relevant NOTES before using a module.**

## Shot framework (`shots2\common.py`)
Each shot is `shots2\sNN.py`:
```python
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # REQUIRED (Blender doesn't add it)
from common import *
S = begin(NN)              # timing from CUTS table; animate on 24-fps frames 1..S.n24
# build: sky.build_sky(); stadium.build_stadium(...); hero.build_hero(...) ...
cam = make_camera(); key_camera(cam, pos_fn, tgt_fn, lens_fn, fstop=..., roll_fn=...)
finish(cam, mood="sunny", reflections=False)   # lights, grade, then a 24->60 fps time stretch (frame_map)
```
- Edit the `CUTS` list in common.py for a new reference. Use `ffmpeg ... select='gt(scene,0.28)',showinfo` to detect cuts.
- Run: `& "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b --factory-startup --python shots2\sNN.py -- <still|anim|gui> <frames60 or -> <preview|final>`
  - `still` writes to `previews\v7\`, `anim` writes to `renders\v7\sNN\`, `gui` opens the shot in the Blender window.
- Sample shots s01–s13 cover these patterns:
  - hard cuts inside a shot: `a_util.hard_cut`
  - gold wraps, moving the building (`a_util`)
  - POV hand lighting via `scene["key_dir"]` (`helpers_b`)

## Edit + audio
- `tools\assemble_v7.py`:
  - concat list of 60 fps frames, then FX overlays at timed offsets (`-itsoffset`) and white flashes (`drawbox enable=between`)
  - mix in the audio, then build the side-by-side comparison (reference | ours) with labels
  - output above 30 MB: also export a crf-24 copy so it can be sent to the phone
- `audio\`:
  - `transcribe.py` (faster-whisper; the narration was Hindi)
  - `build_vo.py` (edge-tts `en-US-AndrewMultilingualNeural`, time-fitted with atempo 0.85–1.15)
  - `build_sfx.py` / `sfxlib.py` (numpy-synthesized SFX on cues from `analyse_ref.py` using librosa), `build_music.py`, `mix_preview.py` (VO at -16 LUFS, music ducked)
  - Use a separate venv: `uv venv audio\.venv`, then `uv pip install faster-whisper edge-tts soundfile scipy librosa`.
- `tools\sfx_v6.py`: a small standalone SFX synth for a 15 s cut.
- Python with numpy/scipy/pillow: `$env:USERPROFILE\lemo-opuscar\.venv\Scripts\python.exe` (run with `-I`).

## Pitfalls already solved
- PowerShell drops empty `""` args to native exes: pass `-` instead.
- **Blender 5:**
  - layered actions: get fcurves via `action.layers[].strips[].channelbags[].fcurves`
  - compositor = `scene.compositing_node_group`; the Glare "Type" is a menu socket
  - new shape keys start at 1.0, so set them to 0 explicitly
- Outline hulls must be invisible to shadow rays (handled in `T.outline_mat`). Don't use even_offset on deforming meshes (it spikes).
- Props in hands: parent or constrain them to the hand bone. Run a per-frame clearance check so bars and plates never pass through heads; check the margin in screen space too.
- Camera: copy the reference's angle, lens and movement every time: low angles, big foreground elements, push/track, shake on impacts. Static eye-level framing was the user's main complaint.
- Grade: avoid milky haze, neon grass and an overdone glow. A good premium baseline is `common.COMP_DEFAULT`.
- Budget: a preview still takes ~3–10 s; a final 1080p60 frame ~3–8 s. 20 s of video ≈ 1–2 h of rendering.

## Workflow
1. Probe the reference: duration, cut detection, a labeled per-shot contact sheet (one image). Write a SHOTLIST with timings.
2. Build or extend assets in `lib\` (never rebuild). Preview at 960x540, 16 samples, one render at a time.
3. Write `shots2\sNN.py` per shot. For each, render a still and hstack it with the reference frame (small), max 1–2 fix passes.
4. Send the user 3–4 test frames and wait for approval.
5. Render the final animation in the background, sequentially. Assemble, check 2–3 frames, send the video plus the side-by-side.
