---
name: cozy-2d-cinematic-look
description: Make, direct or grade 2D "what-if" story animations (simple ball-head characters, school/home/city settings) so they look warm, soft and cinematic instead of flat. Use when the user asks to analyse a 2D animated video's look, plan scenes/shots for such a story video, write prompts for AI image/video generation in this style, or color-grade / finish a render (shadow, colour, contrast, glow, vignette, grain, depth of field). Includes ffmpeg scripts to apply the grade and to measure a video against target numbers.
---

# Cozy 2D Cinematic Look

A recipe reverse-engineered from a 9.5-minute 2D story video (first 5 minutes analysed frame by frame and measured with ffmpeg). The drawing itself is very simple flat vector art; **the "expensive" feel comes almost entirely from lighting, grading and camera**. Copy the method, not the characters: design your own cast.

## 1. Why it looks good (the 7 layers)

| # | Layer | What they do | Measured / observed |
|---|-------|--------------|---------------------|
| 1 | Flat vector base | Clean shapes, thin dark outlines, almost no cel-shading on characters | Heads are one dark tone with a single soft highlight |
| 2 | Lifted blacks | Nothing is pure black. "Black" characters are charcoal | Head colour ≈ `#2b282c`–`#3a373b`; average shadow (YLOW) ≈ 83/255 |
| 3 | Soft highlights | Whites never clip hard; windows glow instead | YHIGH ≈ 190, YMAX ≈ 248 |
| 4 | Muted, warm palette | Pastel creams, dusty blues, soft wood. Saturation low; only 1–2 accent colours (yellow hoodie, blue cap) pop | SATAVG ≈ 16.5 (muted), mean luma ≈ 141 (bright, airy) |
| 5 | Glow / bloom + rim halo | Light sources bloom; the emotionally important character gets a golden halo / rim light around the head | Halo on "special" characters in ~30% of shots |
| 6 | Vignette | Corners noticeably darker, pulling the eye to centre | Centre ≈ 165–180 luma vs corners ≈ 85–126 (30–50% darker) |
| 7 | Depth of field + grain | Foreground objects (chair backs, a head in over-the-shoulder shots) heavily blurred; fine film grain over everything | Blurred foreground in dialogue shots; light animated noise |

## 2. Shadows

- Characters: **no hard cast shadow**. Use a soft, low-opacity ellipse under the feet (10–20% black, blur 8–15 px).
- Faces: one radial highlight top-left on the head (like a glossy ball), no core shadow.
- Environments carry the shadow: darker room corners, soft gradient on walls (lighter near windows), darker floor at frame edges.
- Night / sad scenes: drop overall exposure and shift blue/purple, but still lift blacks (never crush to 0).

## 3. Colour

- Base: warm cream walls `#e3d6bf`, wood `#b58762`, sky/wall blue `#c2d0e5`, dusty grey-blue `#848f9c`.
- Accents: hero's clothing in one saturated colour (yellow), secondary characters in teal, pink, purple, green, all slightly desaturated.
- Mood by scene:
  - **warm**: school, home, fair at sunset (orange sky, sun flare at the horizon)
  - **cool**: hallway, bus stop, morning
  - **night**: bedroom at night, blue-purple, single warm lamp
  - **dream**: imagination/flashback, pastel and hazy with extra bloom
- Sunset/fair scenes: big lens flare from the sun + string lights blooming.

## 4. Contrast

Low-to-medium global contrast, high **local** contrast only where the eye should go: the dark head against a light wall, white eyes inside the dark head. The rule: **bright backgrounds, dark characters**, so silhouettes read instantly.

## 5. Camera and editing

- **Pace: about 25 cuts per minute** (126 cuts in 5 min, average shot about 2.4 s). Never hold a static shot longer than about 4 s.
- Shot mix: wide establishing → medium two-shot → close-up reaction → over-the-shoulder with blurred foreground head.
- Constant slow motion: gentle push-in (zoom 100→108% over a shot) or slow pan on the parallax layers (foreground moves faster than the background).
- Big moments: low-angle hero shot, light rays, halo, arena wide shot with blurred crowd.
- Inserts: phone screen (video call), product/close-up props (pizza tray), UI overlays (stat cards such as "CHARISMA 12" above heads).
- Narration-driven story: each narration sentence = 1–2 shots.

## 6. Workflow

1. **Analyse a reference** (optional): `scripts/analyze_look.sh ref.mp4 300 ./ref_report`. This prints luma, saturation and cuts per minute against targets and makes contact sheets (1 frame every 6 s). Read the sheets to study composition.
2. **Plan shots**: write a shot list (time, shot type, camera move, mood preset, who gets the halo).
3. **Draw/animate flat**: no effects baked in. Separate foreground / characters / background layers for parallax and DOF.
4. **Per shot in the editor**: blur foreground (Gaussian 15–30 px), add the halo (radial gradient behind the head: `#ffd27a`, 40–60% opacity, outer glow), and add a soft foot shadow.
5. **Finish the whole render**: `scripts/apply_look.sh in.mp4 out.mp4 warm` (or `cool`, `night`, `dream`; for mixed scenes, grade each segment separately).
6. **Verify**: run `analyze_look.sh out.mp4`. YLOW 70–95, YAVG 125–155, YHIGH 180–205, SATAVG 12–22, cuts per minute 18–32. If a value is off, adjust the `curves` / `eq=saturation` in `apply_look.sh`.

## 7. Prompt template for AI image/video tools

```
2D flat vector cartoon, simple round charcoal-black ball-head character with big white
oval eyes and small blush, wearing a [yellow hoodie], [scene], soft warm cinematic lighting,
muted pastel palette, lifted blacks, gentle bloom on windows and lights, soft golden rim halo
around the main character's head, shallow depth of field with blurred foreground [object],
subtle vignette, fine film grain, 16:9, clean lines, cozy storybook mood
```
Negative: `harsh shadows, pure black, oversaturated, 3D render, photorealistic, hard contrast, cel shading`.

## 8. Checklist before export

- [ ] No pure black (#000) and no clipped white areas
- [ ] One clear focal character per shot (halo or contrast)
- [ ] Foreground blur in dialogue/OTS shots
- [ ] Vignette + grain on the whole video
- [ ] Average shot ≤ 3 s, every shot has slight camera motion
- [ ] Mood preset matches the time of day and emotion

See `references/look-bible.md` for measured numbers and the analysed shot breakdown.
