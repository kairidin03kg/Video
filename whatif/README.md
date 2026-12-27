# What If You Weighed 100 TONS? (16-second test)

Rendered from code with three.js in headless Chrome, following `skill/what-if-stickman`.

    npm install
    ./build.sh /tmp/frames out.mp4          # checks, 1080p render, sound, assembly

- `src/geo.js`, `src/body.js`: distance-function meshes, skeleton, IK, finger grip
- `src/engine.js`: flat two-tone shaders, ink line, shadows, painted smear
- `src/cast.js`, `src/place.js`: hero, stone guardian, props; temple courtyard
- `src/world.js`: everything that happens, as a function of time around the blow
- `src/film.js`: shot list and drawn effects; times come from `assets/voice/lines.json`
- `check.js`: contacts, reach, shot lengths. `voice.py`: Piper voice "norman" (public domain)

Sound effects come from the vidIQ library and are not stored here: put them in `assets/sfx`
(boom, crack, crack2, fist, gravel, sip, slide, step, stone, whoosh, whooshlong, whooshmid, wind; `.wav`).

# What If You Gained 1 TON Every Day? (one-minute test)

    ./build60.sh /tmp/frames60 out.mp4

- `src/arc.js`: the story, 64 shots, day labels, whip pans; `src/anim.js`: run, walk, sitting, bell, whale, debris
- `check60.js`: contacts, ground, shot lengths. `mix60.py`: voice, effects, drum bed made in code. `loud.sh`: -14 LUFS
- `voice60.py`: Kokoro-82M, voice `am_michael` (Apache-2.0), runs locally
- Extra effects in `assets/sfx`: drum, gong, chair, ice, ice2, runs, rock, whip, whip2, riser, splash, creak, ring, drops

# Et si ta mère te cachait ta vraie force ? (French, 9 min 54 s)

    pip install scipy soundfile numpy piper-tts
    python3 maman/voice.py fr_FR-upmc-medium.onnx     # narration -> maman/voice
    ./build_maman.sh /tmp/maman out.mp4                # check, render (about 2 h 20 min on 4 cores), sound, assembly

- `src/maman.js`: people, faces, shot list and drawing; `src/maman/c1 c3 c4 c5 c6 c9 c7 c8 c10`: the chapters in playing order
- `src/sets.js`, `src/sets2.js`: places and props; `src/hair.js`: hair
- `check_maman.js`: poses every frame, looks for script errors and overlapping lines. `render_maman.sh` can be stopped and started again
- `mix_maman.py`: voice, effects, and music written and synthesised in code. `check_mix.py`: clarity of each line
- Voice: Piper `fr_FR-upmc-medium`, speaker Pierre, **CC BY-SA 4.0: credit it in the video description**
- The recorded effects in `assets/sfx` come from the vidIQ library; their licence for publishing has not been checked

## One punch (test, 5 s)

`src/punch.js` is one punch after the seven rules of the `anime-fight` skill: 14 frames of wind-up, 2 of strike, 4 of stop.
Foot, hip, shoulder and fist each have their own track and start one after the other; the guardian answers head first, feet last.
`./build_punch.sh workdir out.mp4` renders, mixes (`mix_punch.py`, needs `assets/sfx`) and joins it. `FILM=punch` for the other tools.

## The one-minute fight

`src/fight.js` + `src/fight/` (1440 frames, 60 s): *Il a renversé son thé*. He fights with a cup of tea in one hand; a drop he loses in the first four seconds decides the end, and the last shot runs into the first one, so the video loops.

- `core.js`: poses by key (`act`, with a lag per part of the body), exact contacts (`pin`: a hand or a foot put on a point in the yard), props, moods, and the shot options (`imp` two drawn frames, `gh` ghosts, `smear`, `shake`, `txt`, `snd`).
- `s1.js` the finger, the dodges, the body blow. `s2.js` the lantern, the roof. `s3.js` the arm run, the throw, the wall. `s4.js` the cup in the air, the frozen drop. `s5.js` the cup is put down, the clash. `s6.js` the slip, the flick, the end.
- Every shot carries its own sound events; `mix_fight.py` makes the drums, the koto and most of the effects.

    ./build_fight.sh workdir out.mp4

The three spoken lines (`assets/voice_fight`) are Piper `fr_FR-upmc-medium`, speaker 1 (CC BY-SA 4.0: name it in the video description). `?film=fight&ch=5` opens one part only.

## The one-minute film without a word

`src/gateau/` (1800 frames, 60 s, 30 frames a second): *Le gâteau*. Ziko carries a small cake through a guarded fortress; its one candle must not go out before midnight. No voice, no text.

- `gens.js` the black swordsman, the giant, three guards, the little girl. `lieux.js` the hall, the corridor, the round hall of guns, the small room, the cake and its flame. `kit.js` poses by key, contacts, the plate, bursts and sparks.
- `a.js` 0-11.6 s, `b.js` 11.6-30.6 s, `c.js` 30.6-60 s: 35 shots.
- Version 2: the first 30 s are staged after the model channel (one run towards the lens, the blade, the glass wall, the smoke, three guards from behind, the body as a shield, the view from above, the hall where every gun fires, the dive in slow motion). `SAB` puts a blade in a hand, `TETE` hangs a body from its head, `TETEW` turns a face to the lens whatever the body does, `ETO` draws the stars of the guns, `ANN` the ring of a stopped ball.
- Version 3: everybody moves like a person. `mouvdata.js` holds the runs, walks and standing of real people; `mouv.js` puts them on a body by distance covered, so that a foot on the ground stays there, and lets hips, chest, head, arms and hands follow every keyed pose through soft springs. Ziko has an ordinary body (`ZD`, `ziko` in `gens.js`). `gateau/mouv/`: `get.sh` and `mk.py` make the tables again, `joints.js` + `doux.py` list jerks, bad reaches and sliding feet, `pieds.py` finds every footfall for the sound.
  The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.
- `gateau/son/film.py` is the score, second by second; `mix_gateau.py` mixes it to -14 LUFS. The recordings are real and CC0 (`gateau/son/SOURCES.md`, `gateau/son/fetch.sh`).
- `sheet30.js` draws a contact sheet: `FILM="gateau&ch=1" K=4 node sheet30.js dir 640 sh:tour,vol`.

    ./build_gateau.sh workdir out.mp4
