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
