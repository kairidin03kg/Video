# Production pipeline: Blender (bpy) + Piper TTS, fully in the cloud container

A working example lives in `production/` at the repo root ("secret gaming room under the bed").
Copy it and change `script.json` plus the beats in `build_scene.py` to make a new episode.

## Setup (once per container)

```bash
pip install bpy piper-tts            # Blender as a Python module (5.x) + offline TTS
apt-get install -y libegl1 libgl1 libgl1-mesa-dri   # only needed for EEVEE; Cycles works without
# voice (Hugging Face is reachable): male en_US "ryan" works well
curl -L -o voice_model/en_US-ryan-high.onnx      https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/ryan/high/en_US-ryan-high.onnx
curl -L -o voice_model/en_US-ryan-high.onnx.json https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/ryan/high/en_US-ryan-high.onnx.json
```

## Steps

| Step | Command | Output |
|---|---|---|
| 1. Script as phrases | edit `script.json` (one list item per caption phrase / beat) | |
| 2. Voice + timings | `python3 tts.py en_US-ryan-high 0.86` | `audio/voice.wav`, `timing.json` (start/end of every phrase) |
| 3. Textures | `python3 make_textures.py` | screen/poster PNGs |
| 4. Scene | `python3 build_scene.py` | `build/scene.blend` — every animation keyed with `ps(i, offset)` = phrase *i* start |
| 5. Preview | `python3 preview.py -- out_dir 50 8 3.5 12.0 ...` | quick stills at given seconds — check framing before the long render |
| 6. Render | `python3 render.py` | `render/f_####.png` (resumable: existing frames are skipped) |
| 7. Sound + captions + mux | `bash assemble.sh` | `final.mp4` 1080×1920 |

## Lessons learned

- Synthesize TTS **per phrase** and concatenate: you get exact phrase timings to key the animation to.
- Engine on a CPU-only container: **Cycles, 10 samples + OpenImageDenoise** ≈ 10 s/frame at 720×1280 (4 cores).
  EEVEE through software GL (llvmpipe) is slower (~22 s/frame). Upscale to 1080×1920 with lanczos at the end.
- Use the `Standard` view transform (+ "Medium High Contrast", exposure −0.35) for saturated cartoon colours; AgX washes them out.
- Soil = big box with **Boolean DIFFERENCE cutters** for the room and shaft; animate the cutters (move/scale) to dig, move, deepen.
- Hide/show objects by keying `scale` (CONSTANT), pop-ins with `BACK` interpolation
  (set `bpy.context.preferences.edit.keyframe_new_interpolation_type` before `keyframe_insert`; in Blender 5 `action.fcurves` is gone).
- Floating icons (emoji, "!", "?") follow a character with a `COPY_LOCATION` constraint (offset) so they don't rotate when the character turns.
- Characters: empties as joints (hips, neck, shoulders, elbows, hips, knees) + bevelled boxes/spheres; walk = alternating leg/arm keys every ~0.3 s.
- Keep the camera moving: one key at the start and end of every phrase with a slightly different distance (slow push), whip moves (~0.4 s) between phrases.
