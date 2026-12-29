# «А что, если каждая твоя ложь поднимает тебя в воздух?»
1. `python3 voice.py <папка с голосами piper ru_RU>` — озвучка и `timeline.json` (текст — в списке `L`)
2. `python3 mix.py` — музыка и эффекты
3. `node render.js full ../what-if-lie.mp4` — рендер 1080p30 (файл большой, затем сжать ffmpeg)

`engine.js` — персонажи и рисование, `scenes.js` — сцены. Нужны: `pip install piper-tts scipy`, Playwright, ffmpeg.
