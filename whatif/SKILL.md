---
name: what-if-kit
description: Make a 15 to 30 second 16:9 toon 3D "What if you..." clip entirely in code, from one idea to a finished mp4 with voice and sound. Real sourced facts, free local voice, no AI video, no Blender, no paid APIs. Use when the user gives a "What if you..." idea or asks for another what-if clip.
---

# What If Kit

One WebGL shader draws a toon world and an original character with an outline. `engine/tl.js` says where everything is at every second. Chrome renders it frame by frame, ffmpeg makes the mp4.

- `engine/` = the main example, "What if you woke up on the Moon?" (22 s: wake up, bathroom scale, one slow step, 3 m jump, Apollo hop). Keep the engine, replace the story.
- `examples/fight/` = a second world: anime arena, hero and a bigger rival, energy ball, aura, punch ("What if you trained in 100x gravity?", 10.8 s). If the user says "use the fight world", work in `examples/fight/` instead of `engine/` (or copy its files over `engine/`).

Original character, never copy another channel's character, script or shots. Not made for kids unless the user decides so.

## Before you start
Check for Node 20+, Google Chrome, ffmpeg and Python 3.10+. Tell the user what is missing and ask before you install anything. Then, in this folder: `npm install`, and `pip install kokoro-onnx soundfile openai-whisper numpy`. The two Kokoro model files (free, about 340 MB) are linked at the top of `voice/make_voice.py`; ask before downloading them.
Prove the setup first: `node render.mjs engine sheet "1,4,10,15,19" sheet.jpg` and open sheet.jpg. You must see the character on the grey Moon. Then `node render.mjs examples/fight sheet "1,4,7.6,8.6" fight.jpg`.

## The recipe (why these clips work)
- Title is always "What if you...". "You" puts the viewer in the body.
- Ideas that win: a power fantasy (you get stronger, lighter, faster) or a hidden number (a real number nobody knows, made visible).
- One character, one world, one idea. No second story.
- Every claim has a real number, and every number has 2 reliable sources (NASA, ESA, universities, papers, encyclopedias). Show the links to the user. If you cannot find 2 sources, change the claim.
- 4 to 6 short lines, 40 to 80 words. Each line = one thing you can see happen. The number appears on screen when it is spoken (scale, timer, pole marks, card).
- End on the strongest image or a short punch line, not a summary.

## The steps. Stop for the user's OK after 1 and after 4.
1. **Script.** Ask for the idea. Write the title + 4 to 6 lines, a source pair under each number, and a one-line shot plan per line. Wait for OK.
2. **Voice.** Put the lines in `voice/story.json` as `["text", pause after in seconds]`. Run `python voice/make_voice.py` (optional: voice and speed, e.g. `python voice/make_voice.py am_michael 1.05`), then `python voice/time_words.py`. This writes `voice/voice.wav` and `engine/vo.js` with the start and end of every word. Do this before any animation: the voice sets the clock. (Working in `examples/fight/`? copy `engine/vo.js` there after.)
3. **Animation.** Rewrite `tl.js` from the word times in `vo.js`.
   - `DURATION` = length of voice.wav plus about 0.5 s. `CUTS` = shot start times; put a cut on the first word of each line. Motion blur never mixes frames across a cut.
   - `state(t)` returns everything for one moment: `cam {pos, at, fov}`, the body (from `stand(x, z, yaw, {...})` or `pose({...})`: root = pelvis, `yaw` 0 faces +x, `pitch`, head `hp`/`hy`, feet `fL fR` and hands `hL hR` as world targets, solved with 2-bone IK), `props` (3 slots `[x, y, z, on]`, Moon: 0 = scale, 1 = pole), `du` dust grains, `fp` footprints, `labels` for the overlay, `blink eyeW mouth`.
   - An action lands on its word: if "twelve" is spoken at 7.02 s, the scale reads 12 at 7.02 s.
   - `overlay.js` draws the 2D text: title, numbers pinned to 3D points with `proj()`, cards. Change the title text and labels for the new story, delete the old ones.
   - A new object needs a new shape in `shader.js` (`props()` and the colour function `col()`; ground is `ground()`/`hgt()`, the body is `kid()`). Make one test still of it first: `node render.mjs engine stills "5" test/`.
4. **Preview sheet, never render first.** `node render.mjs engine sheet "t1,t2,..."` with 2 to 3 times per line, open the picture and look. Check: face visible, feet on the ground (not through it, not floating), hands not inside the body, props at real scale, nothing hiding the character, numbers readable and not over the face, title readable. Fix, make a new sheet, repeat until clean. Report what you really saw, including the ugly parts. Then `node render.mjs engine preview preview.mp4` (half size) for the user. Wait for OK.
5. **Render.** `node render.mjs engine video picture.mp4` (1920x1080, 30 fps).
6. **Sound.** Ask the user for music and effects (YouTube Audio Library, mixkit.co; check each license allows YouTube). None are included. List effects in `sound/cues.json` as `[[second, "file.wav", volume_dB, length], ...]`, then `python sound/mix.py picture.mp4 final.mp4 music.mp3 [music_stop_second]`. The voice is mixed at YouTube loudness (-14 LUFS) and the music ducks under it.

## Lessons learned (each one cost a re-render)
- `pose()` positive `pitch` = lean forward. Negative leans back (lying on the back is about -1.48).
- Boots and feet use the ground-forward frame (`gF`, flat yaw direction), not the tilted body frame, or they point into the floor when the body leans.
- Stripe or band patterns (pole marks, rings) need a distance limit, or they repeat forever and shimmer far away.
- A face lying on the ground needs a near-overhead camera. From the side you only see the chin.
- A camera move from close-up to wide must arc around the body (a curve through a side point), not go straight back through the head.
- Aura and glow belong in the composite shader (`CP`), drawn just outside the outline using the id buffer (see `examples/fight/shader.js`, the "ki aura" block). 2D strokes on top look pasted on and slide over the face.
- Never render the video before a clean contact sheet. A sheet costs seconds, a render costs minutes.
- Music stops right before a big hit (use `music_stop_second`), so the hit lands in silence.
- Numbers on screen count up or snap exactly on the spoken word, never before.
- Text uses Segoe UI Black (Windows); other systems fall back to Arial.

## Rules
- Facts: a real number in every claim, 2 sources each, sources go in the YouTube description.
- Picture: a new action, number or camera size every 2 to 3 seconds; the character never stands still for more than 3 seconds.
- YouTube: not "made for kids" unless the user decides so.
- Music and effects: only files with a license that allows YouTube. Ask the user for them.
