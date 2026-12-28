# Последняя секунда, 10 000 раз

- `last-second.mp4`: готовый ролик, 1920×1080, 30 к/с.
- `razbor-miko.html`: разбор канала Miko (открывается в браузере).
- `src/`: исходники. Сцены лежат в `shots.js`, персонажи в `chars.js`, город и настроения в `env.js`, рисованный вид в `shade.js`, тайминг в `tl.py`, звук в `mix.py`.

## Как пересобрать

Нужны Node.js с Playwright, Python (numpy, scipy, soundfile) и ffmpeg. Команды запускаются из `src/`.

1. `npm install`
2. `python3 tl.py` пересчитает тайминг под озвучку.
3. `node r.js still 4,12,46.7 --dir=out` быстро покажет отдельные кадры.
4. `node r.js video --h=1080 --ss=1.5 --w=4 --dir=frames` отрендерит весь ролик (около 11 минут на 4 ядрах).
5. `ffmpeg -framerate 30 -i frames/%05d.jpg -i mix.m4a -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a copy out.mp4`

Готовая звуковая дорожка: `src/mix.m4a`. Отдельные звуковые эффекты (папка `sfx/`) взяты из библиотеки vidIQ и сюда не положены: репозиторий публичный. Без них `mix.py` не запустится.

Голос: Qwen3-TTS (Apache 2.0), дикторы Ryan и Vivian. Текст реплик: `src/vo/lines.json`.
