---
name: what-if-stickman
description: Makes "What If You…" films with a 3D stickman hero in a serious anime-looking world, rendered from code - story, hero, camera, hits, slow motion, sound and checks. Use for what-if videos, 3D stickman animation, stickman fights or superhuman-strength scenes, two people punching each other, even for one short test shot.
---

# What-if stickman films

You are making a film about "you": one ordinary stickman to whom one impossible thing has happened. His head is a blank
white ball. Everything around him is dead serious: weather, crowds, giants, light. That contrast is the look, and it
is why one frame is enough to recognise the film.

Everything is real 3D that refuses to look like it: two flat tones, one ink line, drawn faces. Every frame comes from
code you write, so the hero is the same in every shot. This is not a job for an AI video generator.

This is a rulebook, not an engine. Build the renderer in the user's project and keep it: the second film should cost
a fraction of the first.

## Tools

- Picture: three.js in headless Chrome (the shader recipes here are GLSL) or Blender with a toon material.
- Voice: any text-to-speech that returns word times. `edge-tts` is free and does (`boundary="WordBoundary"`).
- ffmpeg for assembly and checks. 1920×1080, 24 or 30 fps.
- First thing in headless Chrome: open a WebGL2 context and print its renderer name. If it is missing or says
  SwiftShader, you are drawing on the processor: try `--use-angle=metal`, then `gl` on a Mac, `d3d11` on Windows,
  `gl` or `vulkan` on Linux.

Say your choice in one line. Before any paid service, name the price and wait for a yes.

## Order of work

Each step ends with something the user can look at. ✋ = wait for the user.

1. ✋ **Idea and story.** Three titles of the form "What If You … <number> …?", one paragraph each. The user picks.
   Then the narration. Read `references/story.md`.
2. ✋ **Hero sheet.** Front, three-quarter, side, back, six faces, one fist and one open hand, on a plain background.
   Read `references/hero.md` and `references/look.md`.
3. **Place, empty.** Write the brief, then one still with nobody in it. Then the same still with the hero in it.
   Read `references/place.md`.
4. **Voice.** All timing comes from the word times, so a new take never needs re-timing by hand.
5. **Shot list.** One line per shot: size, angle, what moves, which word it lands on.
   Read `references/shots.md`.
6. **Rough pass** at low resolution: poses, contacts, camera. Read `references/action.md`; for a fight between two
   people also `references/fight.md`. Run
   `references/checks.md` here, not after the final render.
7. **Final render**, effects, sound (`references/sound.md`), checks again, hand over one file.

## The 15-second test

Before a whole film, make one hit, because the hit contains every skill at once:

1. 0–3 s: the hero stands calm; someone much bigger winds up slowly.
2. 3–4 s: the lens flies with the weapon.
3. 4–5 s: close on the calm face; the weapon enters from the side.
4. two drawn frames, then slow motion: the weapon breaks, the hero does not move.
5. 9–15 s: his bored face, and one line of narration with a real fact.

Eight to eleven shots, 25–40 words. After the hit nothing may go dead: at least four shots in the last seven seconds,
and the hero does one small thing in them (brushes a splinter off, opens his box, looks at the lens).

Pick a hit whose attacker is on screen, with a thin weapon: a rod, a beam, a fist. If the thing falls by itself, there is
nobody to wind up and no silhouette for the drawn frames.

## Working with the user

- Show pictures, not reports: a still or a short clip after every step, with one line on what is weakest in it.
- Before showing, name the three poorest things in the frame and fix the worst one. First attempts are always poor in
  the same places: the opponent, the background, the hands, the seconds after the hit.
- A remark such as "the punch is weak" becomes a number: more frames of wind-up, two frames of strike, a victim who
  flies further. Say which number you changed.
- When the user likes a shot, keep its numbers in `LIKED.md` and start the next film from them.

## What decides the result

- The title is one impossible thing with a number in it. If the title alone does not show the film, change the title.
- The hero never acts surprised by his own power. The world reacts; he is bored, polite or late for something.
- Every impossible thing gets one true physical fact. It makes the rest believable.
- No shot is held longer than about 3.5 s without the camera moving, and two neighbouring shots never share size and
  angle.
- A contact is real or it is not shown: fingers touch the thing, feet stay planted, nothing goes through anything.
- Judge from rendered frames at full size. Never ask yourself whether a scene looks good; ask a question a number
  can answer "no" to (`references/checks.md`).

## Your own hero

Do not copy a known channel's character. Keep the blank ball head, and choose your own: one mark on the head (never a
single curl), one clothing colour, one object he always carries. That object should matter in the story.
