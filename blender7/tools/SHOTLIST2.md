# SHOTLIST2: recreate the 70.2 s reference short, shot for shot
Reference video: `C:\Users\WAHEGURU\Videos\Screen Recordings\Screen Recording 2026-12-09 194055.mp4` (1918x1078, 30 fps, with narration).
The user owns these characters and this video (made on their other channel), so we match it **as closely as possible**.
The shot thumbnails are in `reference2\shots_sheet.png` (numbered 01–52). Extract any exact frame you need with:
`ffmpeg -ss <sec> -i "<ref>" -frames:v 1 out.png` (some frames show a YouTube player bar at the bottom: crop it).
Final output: 1920x1080, **60 fps**, smooth motion (no stepping on twos), same cut timings as below. SFX and voiceover are added at the end.
Blender 5.2 headless. Read `STYLE_SPEC.md` (palette, toon rules, folder rules) and the existing modules in `lib\`
(toonlib, lighting, hero, rival, props, stadium, sky). EXTEND these modules; never rebuild them from scratch.

## Characters
- **HERO** (lib/hero.py, done): round white head, curl, yellow tank top, maroon sash, navy pants, 1000 LB cuffs on wrists and ankles. Needs:
  - POV-sized hands with knuckle lines (12, 13, 16)
  - eye ECU with green iris, reflection, lashes and eye socket (18)
  - blush, sweat drop, gritted teeth and tired face (19–22, 47)
  - walk cycle, pull-up pose, bent-over tired pose (47)
- **STRONGMAN** (lib/rival.py, done): red flat-top, beard, blue singlet, brown belt. Needs:
  - grin close-up (02)
  - hammer-swing of the barbell (02, 04)
  - holding two bent bars (05)
  - walk (35)
  - wipe-forehead pose (51)
  - overhead press (52)
- **NEW humans** (lib/people.py), anime-realistic adults, thick outlines, cel shading:
  - COACH: navy tracksuit with yellow trim, headset, tablet (25)
  - JUDGE: cream jacket, red tie, red cap, red flag, holds a red tape-measure reel (40, 41, 44–46)
  - SPRINTER-BLONDE: white/red jacket (35, 42)
  - SPRINTER-DARK: white/green singlet (35, 43)
  - TALL WOMAN: teal tank top (35, 49)
  - JAVELIN THROWER (44, 45)
  - generic crowd/athlete variants with umbrellas and raincoats (29, 30, 34, 36, 48)
  - fans' arms holding phones (23)
  - pencil hand (18, 19, 28)

## Sets and moods
- **SUNNY stadium** (stadium.py + sky.py, done): shots 01–17
- **TRACK, sunny, wet with puddles** (water texture, reflections): 22–24
- **OVERCAST blue-seat stadium**, sparse crowd with umbrellas: 25–29, 34–36, 48–51
- **SUNSET warm stadium**, wet track: 37–47
- **BRICK BUILDING facade** with the yellow GIANT/SPRINTER scoreboard: 30–33, 52
- **Aerial stadium wide**: 10
- **Stone wall + scoreboard**: 11

## Shots (start–end seconds, then content)
| # | t | content / camera |
|---|---|---|
| 01 | 0.00–2.43 | barbell plates fly past the camera with speed lines, blue sky, track |
| 02 | 2.43–4.77 | STRONGMAN swings the barbell (hammer throw) in a sunny stadium, HERO's legs/sash in the right foreground, sun rays |
| 03 | 4.77–5.93 | HERO medium, angry, brick building behind (ref 04 framing) |
| 04 | 5.93–8.13 | STRONGMAN swings the barbell past HERO, plates smash into a glassy shockwave, grass debris |
| 05 | 8.13–8.80 | STRONGMAN close, holding two bent bars, grin |
| 06 | 8.80–9.60 | HERO face close-up, angry, bar in the left foreground (ref 07) |
| 07 | 9.60–11.83 | ECU: hands strap the 1000 LB cuff onto the wrist (red track behind) |
| 08 | 11.83–12.30 | cuff snaps shut, dust specks |
| 09 | 12.30–17.43 | arm and bent cuff in the foreground; a white chalk line drawing of the strongman lifting appears on the stadium wall (2D overlay) |
| 10 | 17.43–18.43 | aerial wide of a packed stadium with a running track |
| 11 | 18.43–19.03 | scoreboard on the stone wall, smoke and cracks |
| 12 | 19.03–19.47 | POV hand reaching, sky, scoreboard |
| 13 | 19.47–20.03 | POV hand swipes, blurred background |
| 14 | 20.03–20.43 | cuff on the wrist, close, blurred |
| 15 | 20.43–21.13 | ankle cuffs "1000 LB" in tall grass, low angle |
| 16 | 21.13–21.97 | POV hand close with knuckle lines |
| 17 | 21.97–22.50 | pencil flies toward the camera, building behind |
| 18 | 22.50–23.97 | eye ECU, hand with pencil, green iris reflecting the stadium |
| 19 | 23.97–25.57 | HERO face close, pencil hand at the chin |
| 20 | 25.57–26.30 | HERO eyes ECU, one eye half closed |
| 21 | 26.30–26.83 | HERO face, blush, sweat drop, gritted teeth |
| 22 | 26.83–27.10 | HERO walking on the track, sweat, tired |
| 23 | 27.10–29.50 | HERO walks on the wet track, "FINALS: 21 DAYS" sign, fans' arms with phones in the foreground |
| 24 | 29.50–33.50 | wet track with puddles leading to the building; HERO and COACH walk toward the camera |
| 25 | 33.50–34.77 | COACH with tablet; stopwatch board "41" |
| 26 | 34.77–40.23 | HERO on a wet track, overcast blue stadium; a white line drawing of a car is drawn around him (2D overlay) |
| 27 | 40.23–40.97 | HERO hangs from a pull-up bar, bird on the bar, overcast |
| 28 | 40.97–41.63 | clipboard with tally marks, pencil hand, HERO hanging behind |
| 29 | 41.63–43.63 | pull-up rig wide, mats, people with umbrellas, COACH |
| 30 | 43.63–45.17 | brick building with the GIANT scoreboard, crowd with umbrellas |
| 31 | 45.17–46.77 | POV looking down at the shoes on the wet track, scoreboard reflected in the puddle |
| 32 | 46.77–48.87 | yellow scoreboard "SPRINTER / THROWER / TALL ONE / GIANT / 412 of 412", HERO's head from behind |
| 33 | 48.87–49.20 | scoreboard close, "YOU" |
| 34 | 49.20–49.87 | crowd of athletes with umbrellas (front) |
| 35 | 49.87–52.97 | four athletes walk toward the camera (TALL WOMAN, STRONGMAN, SPRINTER-DARK, SPRINTER-BLONDE), overcast |
| 36 | 52.97–53.47 | athletes walking, a woman's legs in the foreground |
| 37 | 53.47–54.03 | sprinters in starting blocks, sunset, building behind |
| 38 | 54.03–54.37 | false start, puff of smoke |
| 39 | 54.37–55.83 | "REACTION 0.110" board, sunset stadium |
| 40 | 55.83–56.53 | JUDGE raises the flag, sprinters in blocks |
| 41 | 56.53–59.03 | JUDGE points the red flag, REACTION board left |
| 42 | 59.03–61.30 | sprinters walking on the wet track, sunset |
| 43 | 61.30–61.87 | SPRINTER-DARK close-up, low angle |
| 44 | 61.87–63.40 | goalposts, javelin in flight, two figures |
| 45 | 63.40–64.60 | JAVELIN THROWER throws, trees, stadium |
| 46 | 64.60–65.07 | JUDGE with the tape-measure reel, surprised |
| 47 | 65.07–65.43 | HERO bent over, exhausted, sweat |
| 48 | 65.43–66.27 | woman with an umbrella, teal legs in the foreground |
| 49 | 66.27–66.80 | TALL WOMAN reaches up high (high jump/bar) |
| 50 | 66.80–67.47 | athletes jump and fall around the bar rig |
| 51 | 67.47–68.17 | STRONGMAN low angle, wiping his forehead |
| 52 | 68.17–70.20 | STRONGMAN overhead press in front of the building scoreboard, birds |
