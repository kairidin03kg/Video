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
