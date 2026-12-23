# The Pump That Knows

1080x1920, 30 fps, 32.8 s. Needs Node with Playwright Chromium, FFmpeg (libass) and the Inter font.

    node tools/render.js scene frames 32.771708 1080 4      # all frames, resumable
    node tools/render.js scene checks 32.771708 1080 2 1.5,20.9,29.5   # stills only
    bash tools/encode.sh frames exports/v1

Timing follows `audio/cues.json`; shots, physics and camera are in `scene/film.js`. After changing the scene, use a new frames folder, because existing frames are skipped.
To redo the voice: `python tools/say.py kokoro-v1.0.onnx voices-v1.0.bin audio/narration.wav audio/cues.json` (packages kokoro-onnx, soundfile).
