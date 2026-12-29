# «А что, если каждая ложь поднимает тебя на один метр?»

Ролик сделан скиллом [WinkLore/what-if-cartoon-skill](https://github.com/WinkLore/what-if-cartoon-skill) (лицензия MIT, файл `LICENSE`).
Готовое видео: `../what-if-lie-skill.mp4`.

| Что поменять | Где |
|---|---|
| Реплики и голоса | `voice.py` |
| Герои | `src/film/cast.ts` |
| Сцены и камеры | `src/film/film.ts` |
| Музыка и звуки | `mix.py` |
| Надписи на школе и кафе | `src/world/names.ts` |

Сборка:

```
npm install
mkdir -p audio && python3 voice.py <папка с голосами Piper>   # audio/voice.wav + src/film/timeline.json
npm run check                      # проверка кадров
node scripts/chunks.mjs            # картинка, кусками в out/c (без видеокарты около часа)
python3 mix.py                     # audio/mix.wav
```

Потом склеить куски из `out/c` и добавить `audio/mix.wav` через ffmpeg.
Путь к браузеру и режим `swangle` (рендер без видеокарты) указаны в `scripts/chunks.mjs` и `remotion.config.ts`.
