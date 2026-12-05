---
name: stickman-shorts
description: Create high-retention vertical YouTube Shorts / TikTok / Reels in the "mindset race" stick-figure genre (MOTIVATION vs DISCIPLINE vs OBSESSION, DAY 1 → DAY 365, live counters, inner-voice captions, dark cinematic look) at 1080x1920 30 fps. Use when the user asks for motivational stickman animations, "day 1 vs day 365" shorts, discipline/obsession comparison videos, or wants to script, render or improve such a video.
---

# Stickman mindset-race Shorts

Renders original, data-driven stick-figure Shorts with `scripts/render.py`
(Python + Pillow + NumPy + ffmpeg, no paid tools). Output: H.264 High,
1080x1920, 30 fps, AAC 192k, faststart — ready to upload.

```bash
# full video
python3 .claude/skills/stickman-shorts/scripts/render.py scenario.json output/video.mp4
# quick stills to check layout (seconds), ~1 s each
python3 .claude/skills/stickman-shorts/scripts/render.py scenario.json /tmp/prev --preview 2 10 30
```
Music (recommended): pass any mp3/wav/m4a, or a video whose audio track you want.
The track is trimmed to the video length, faded out over the last 1.5 s, SFX
(booms, typing, rep ticks) are mixed on top, loudness normalised to -14 LUFS.
```bash
# render with music
python3 .../render.py scenario.json output/video.mp4 --music music/track.m4a [--music-start 3.5] [--sfx-vol 0.45]
# only swap the soundtrack of an already rendered video (seconds, no re-render)
python3 .../render.py scenario.json output/new.mp4 --music music/track.m4a --audio-only output/video.mp4
```
Default track: `music/track_from_drive.m4a` (supplied by the user). Use `--sfx-vol 0` for music only.

A 47 s video renders in ~4 min on 4 cores. Always check previews before a full render.

Example scenarios: `examples/pushups_365.json` (push-ups) and `examples/boxing_champion.json`
(heavy bag, punches, bag tears open on Day 365 — strong payoff moment).

## Why this format gets 1M–30M views (analysis of the reference)

Reference: a 50 s short — three figures on a pull-up bar, counters
MOTIVATION / DISCIPLINE / OBSESSION, DAY 1 → 30 → 100 → 365, ending
"WHICH ONE ARE YOU?". The channel posts ~1 such short per few days and gets
~70M views/month from ~17 uploads, so each video is a variation of the same
proven template. What makes it work:

1. **Hook in frame 1, no intro.** Header + three characters + counters are on
   screen from the first frame and already moving. The viewer understands the
   "game" in <1 s: *three mindsets, who wins?* Never fade in from black at t=0.
2. **A race with numbers = open loop.** Counters tick every second; viewers
   stay to see the final numbers. Make Obsession's counter red and the fastest.
3. **Identity mirror.** Every viewer recognises themselves in Motivation
   (quits, phone, "I'll start tomorrow"). This drives comments and shares.
4. **Time jumps every 9–13 s.** "30 DAYS LATER" black card = pattern
   interrupt + escalation (counters jump by thousands). Keep each block short.
5. **Escalating atmosphere.** Day 1 plain → Day 30 more glow → Day 100 rain →
   Day 365 stars/embers. Obsession's red arm glow grows; bodies get thicker.
6. **Inner-voice captions** typed letter-by-letter (2–5 words, one red word,
   ALL CAPS, condensed bold font). They give the story without voice-over,
   so it works muted and in every language.
7. **CTA that is a question:** "WHICH ONE ARE YOU?" → comments ("obsession 💯")
   → algorithm boost. Loop-friendly ending → replays inflate watch time >100%.
8. **Minimal palette:** near-black, white figures, warm lamp light, one accent
   red. Readable on a phone, recognisable brand at thumbnail size.
9. **Sound:** dark drone + heartbeat/sub booms on cuts + typewriter ticks +
   per-rep ticks. Audio sync with counters is half of the "satisfying" feel.
   For upload, you may replace the synthesized bed with a trending phonk /
   cinematic track from the YouTube Audio Library (only licensed music).

### Topic ideas that fit the template (rotate them)
push-ups · running miles · mining for diamonds · climbing a mountain ·
pushing a boulder · chopping trees · studying/books · coding · boxing bag ·
saving money · building a house · swimming. Characters can also be
OVERTHINKING, LAZINESS, ANGER, FEAR, CONSISTENCY, PATIENCE.

### Title / description template (proven: 30M-view reference)
```
TITLE: Motivation vs Discipline vs Obsession: 365 Days of <Activity> 🩸 #animation #discipline #motivation
DESCRIPTION:
Motivation quit at rep <N>.
Discipline showed up every single day.
Obsession never stopped — <one dramatic detail from the video>.

<one rhetorical question>
Which one are you? 👇

#shorts #motivation #disciplineyourself #obsession #mindset #stickman #<activity> #calisthenics #davidgoggins #selfimprovement
```
Write the title/description in English (global audience). Save it next to the video as `<name>_upload.txt`.

### Upload checklist
- Title ≤ 50 chars, a question or contrast: "Who keeps going? (Day 1 vs Day 365)".
- First frame = thumbnail: header + counters visible.
- 3–5 hashtags: #motivation #discipline #shorts #stickman #mindset.
- Pin a comment: "Which one are you? 1, 2 or 3?".
- Post consistently (3–4/week) with the same template; vary the activity.
- Keep length 35–55 s.

## Scenario format (JSON)

```jsonc
{ "scenes": [
  { "type": "lanes", "duration": 13, "header": "DAY 1", "subheader": "WHO KEEPS *GOING*?",
    "fx": ["rain"|"stars"], "bpm": 70, "fade_in": false,
    "outro": {"t": 8.2, "text": "WHICH ONE ARE *YOU*?", "sub": "comment your number"},
    "lanes": [   // exactly the lanes shown top→bottom (3 recommended)
      { "label": "OBSESSION", "label_color": "red", "arms": "red", "glow": 0.0-1.0,
        "bulk": 0-4, "base": 2904, "unit": "REPS", "tick": true,
        "actions": [ {"t": 0, "do": "pushup", "rate": 1.6}, {"t": 6, "do": "hold"} ],
        "captions": [ {"t": 3.4, "text": "NOBODY'S *WATCHING*.", "dur": 2.6} ] } ] },
  { "type": "card", "duration": 1.4, "text": "30 DAYS *LATER*" } ] }
```
- `*word*` → red accent word.
- Actions: `pushup` (rate = reps/s, counts toward the counter), `hold`
  (trembling struggle), `lie` (collapsed), `stand` (hands on hips, judging),
  `sit_phone` (scrolling, blue phone glow), `punch` (rate = punches/s, alternating
  jab/cross, counted on impact). Poses blend automatically (0.45 s).
- Boxing scene keys: `"prop": "bag"`, `"fig_x": 390`, `"caption_x": 540`,
  `"caption_y": 374` (caption under the floor line). Lane keys: `gloves: true`,
  `bag_power` (swing), `shake` (camera px per hit), `bag_break` (time the bag
  tears + sand burst + flash + boom), `tick: "punch"` + `tick_vol` (hit sound).
- Always give a payoff moment in the last block (bag breaks, record number,
  bar bends) — it is what people rewatch and comment on.
- `base` = counter value at scene start; keep numbers consistent across days
  (Motivation stays frozen — that is the joke).
- `tick: true` → rep sound for that lane (use on one lane only).

## Extending
- New activity: add a `pose_*` function returning the 11 joints
  (`head, neck, hip, knL, ftL, knR, ftR, elL, hdL, elR, hdR`, floor at y=0,
  up is negative) and register it in `action_pose`. Props are drawn in
  `render_frame` (see the phone).
- Layout constants: `LANE_TOP`, `LANE_H`, `FLOOR_OFF`, `FIG_X`, `CAP_X`.
- Keep the bottom ~220 px free: the Shorts UI covers it.

## Rules
- Make original videos in this genre; do not copy another channel's exact
  video, name, logo, captions or music.
- Font: Oswald (SIL OFL, `assets/OFL.txt`).

## Format 2: EASY NOW / HARD NOW → HARD LATER / EASY LATER (split screen)

`scripts/split.py` — two friends, two stacked panels, ~41 s.
```bash
python3 .claude/skills/stickman-shorts/scripts/split.py output/video.mp4 --music music/track.m4a
python3 .claude/skills/stickman-shorts/scripts/split.py /tmp/prev --preview 1 9 25 39   # stills
```
Structure that works (analysed from a reference short, 47 s, 30 fps):
1. **Intro dialogue 6–8 s**, two characters + typed speech bubbles; last line is
   a punchline ("YOU ONLY LIVE ONCE!" → "EXACTLY.").
2. **5 pairs × ~2.9 s**: top = comfort (A, red cap) "EASY NOW", bottom = effort
   (B, blue headband) "HARD NOW". Every shot is a recognisable life situation.
3. **"10 YEARS LATER" card** (whoosh + boom).
4. **4 pairs × ~3.2 s** flipped: "HARD LATER" vs "EASY LATER" — each one pays
   off a phase-1 choice (games→broken car, effort→sports car, …).
5. **End title** over the last pair: "DISCIPLINE NOW. FREEDOM LATER." + question.

Edit the story in `PHASE1`, `PHASE2`, `BUBBLES`. New shot = `@bg("name")`
(static, drawn once at 2x) + `@scene("name", "bg")` (per-frame props, figure,
light glows via `L.append((x, y, radius, color, intensity))`).
Poses: `body(hip, torso, legs, arms, head)` with limb angles from straight down;
helpers `p_walk`, `p_run`, `p_sit_chair`, `p_couch`, `p_talk`, `ik`, `bike`, `car`.
