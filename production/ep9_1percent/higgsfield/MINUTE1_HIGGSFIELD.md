# EP9 — минута 1 под Higgsfield (зеркало первой минуты конкурента)

## Разбор конкурента (0:00–1:00)
- 53 склейки за минуту: средний кадр 1,1 с, медиана 0,7 с. В драке кадры по 0,3–1 с.
- **0:00–0:15. Сразу драка, без вступления.** Серый военный ангар, снег. Огромный чёрный робот с мечом и солдаты. Герой спокойный, со скучным лицом.
  - Голос: только 2 короткие фразы (0:00 и 0:05), остальное делают удары и звук.
  - Порядок кадров: бег на камеру, меч, подкат, удар со стеклом, крупно скучное лицо, взрыв дыма, низкий кадр ног, солдаты стреляют в дым, солдаты летят (общий план через окно), щелчок по винтовке, переворот солдата, герой стоит среди лежащих.
- **0:15–0:30. Новая локация — красный зал, эскалация.**
  - Сначала: дверь-сейф, герой крошечный в центре, лазеры со всех стен, сверхкрупно глаз.
  - Затем: прыжок сквозь пули, bullet-time (пули висят как пузыри), разрезает пулю у лица.
  - В конце: белая вспышка, дождь стекла, вид сверху (герой в круге).
- **0:30–0:37. Резкий СТОП.** 7 секунд статичный крупный план: слёзы, за спиной табло с цифрой («RUN 24:00:00»). Контраст после скорости даёт эмоцию.
- **0:37–0:43.** Камера летит по коридору (FPV) в огромный зал «с тысячей кроватей», потом снова лицо в слезах. Звучит фраза-загадка.
- **0:44–1:00. Флешбек с подписью «YESTERDAY · 06:40».**
  - Тёплый свет полосами через щели, новые персонажи с деталями.
  - Вставки рук и предметов крупно, общий план снаружи (грузовик на пустой дороге), в конце лицо героя.
- Цвет по частям: холодный серо-синий → красный → тёплый оранжевый.
- Камера:
  - едет перед бегущим героем;
  - низкий угол и рывки к удару (crash zoom);
  - облёт вокруг героя (orbit) и slow-motion;
  - вид сверху, FPV-полёт вперёд;
  - тряска на каждом ударе.

## Наша минута (тот же ритм)

| Время | Конкурент | Мы (Рекс, 1%) |
|---|---|---|
| 0:00–0:15 | драка с роботом и солдатами | армия «тестирует» Рекса: робот + солдаты, Рекс скучает |
| 0:15–0:30 | красный зал, лазеры, пуля | красный тест-зал, турели, bullet-time, ловит пулю двумя пальцами |
| 0:30–0:37 | слёзы + табло RUN 24:00:00 | слёзы + красное табло **DAY 3,650** (надпись ставлю я при монтаже) |
| 0:37–0:44 | полёт в зал 1000 кроватей | полёт в зал тысяч сломанных вещей → фото «мальчик держит маму за руку» |
| 0:44–1:00 | флешбек YESTERDAY 06:40, грузовик | флешбек **DAY 1 · 06:40**, гараж-качалка Сэма, пустой гриф, Брик смеётся |

## Голос (EN), тайминги
```
0:00  You've gotten one percent stronger every single day. For ten years.
0:05  Today is day three thousand, six hundred and fifty.
0:15  Ten years ago, you couldn't lift an empty bar.
0:19  Now they test you like a weapon.
0:30  The counter says you're the strongest human who ever lived.
0:35  You can lift a mountain.
0:41  But you can't hold your mom's hand anymore.
0:44  Day one. Six-forty in the morning.
0:47  Old Sam's garage gym. The bar weighs twenty kilograms.
0:51  You pull. Your arms shake. Nothing moves.
0:54  BRICK: Hey, noodle arms! That's just the bar!
0:57  That's Brick. He's twice your size. And he never lets you forget it.
```

## Настройки Higgsfield
- Модель: Seedance 2.0 / 2.5. Если её нет — Kling 3.0. Нужна модель, где можно прикрепить картинку-референс и сделать ролик 10 с с несколькими кадрами.
- Референс: картинка Рекса в стиле Miko (с хлопьями).
- Формат: 16:9, 720p (у конкурента тоже 720p), 10 с.
- Готовые клипы: Google Drive, папка «EP9 clips», файлы `01.mp4` … `08.mp4`.
- Монтаж мой:
  - нарезка по 0,3–1,2 с, ускорения, вспышки, тряска;
  - надписи DAY 3,650 и DAY 1 · 06:40;
  - голос, музыка и звуки.

## Промты (по одному на генерацию)

### 01 — 0:00–0:08 драка, часть 1
```
2D cartoon animation, modern YouTube animated-story style: thick black outlines, flat cel shading with soft glossy highlights, anime-style action, smear frames, speed lines. 16:9. Hard cuts between shots, constant motion, very fast aggressive camera. No text, no subtitles.
REX = the boy from the reference image: teenage boy, round peach head, black lightning-bolt hair tuft, amber eyes, calm bored half-closed eyelids, dark crimson frayed tunic, rope belt, charcoal shorts, white wrist wraps, barefoot.
Setting: huge gray concrete military test hangar, snow blowing in through a broken roof, cold gray-blue palette, red warning lights.
0-1.5s: Rex runs straight toward the camera down the snowy hangar, camera tracks backward fast at low angle, snow flying.
1.5-2.5s: a giant black armored robot, three times taller than Rex, swings a huge steel blade; whip pan; Rex slides under it on his knees, sparks.
2.5-3.5s: Rex catches the robot's arm with one hand, effortless; crash zoom on the impact; the concrete floor cracks.
3.5-4.5s: extreme close-up of Rex's bored face while the robot's visor shatters behind him into glass shards.
4.5-6s: a giant white smoke cloud explodes and fills the hangar, camera pushed back by the blast.
6-7.5s: ground-level shot: Rex's bare feet on one side, the robot's black claw feet on the other, smoke swirling between, camera slides sideways.
7.5-10s: soldiers in gray armor kneel and fire into the smoke cloud, muzzle flashes, handheld shaking camera, quick push-in.
```

### 02 — 0:08–0:16 драка, часть 2
```
2D cartoon animation, modern YouTube animated-story style: thick black outlines, flat cel shading with soft glossy highlights, anime-style action, smear frames, speed lines. 16:9. Hard cuts between shots, constant motion, very fast aggressive camera. No text, no subtitles.
REX = the boy from the reference image: teenage boy, round peach head, black lightning-bolt hair tuft, amber eyes, calm bored half-closed eyelids, dark crimson frayed tunic, rope belt, charcoal shorts, white wrist wraps, barefoot.
Setting: huge gray concrete military test hangar, snow, cold gray-blue palette, red warning lights.
0-1.5s: Rex walks calmly out of the smoke and taps the giant black robot's chest with one finger; the robot flies backward like a ragdoll, camera follows it.
1.5-3.5s: wide shot through a long window: a dozen soldiers in gray armor tumble through the air in slow motion, debris and glass flying, camera tracks sideways fast.
3.5-4.5s: over-the-shoulder shot: a soldier aims a rifle at Rex; Rex flicks the barrel with two fingers and it bends like rubber.
4.5-6s: Rex keeps walking while a soldier flips upside down through the air behind him; fast camera orbit around Rex.
6-7.5s: Rex stands still among knocked-out soldiers lying on the floor, sparks falling, slow push-in.
7.5-10s: close-up of Rex's calm face; far behind him red alarm lights switch on one by one, rushing toward the camera down the corridor.
```

### 03 — 0:16–0:24 красный тест-зал
```
2D cartoon animation, modern YouTube animated-story style: thick black outlines, flat cel shading with soft glossy highlights, anime-style action, smear frames, speed lines. 16:9. Hard cuts between shots, constant motion, very fast aggressive camera. No text, no subtitles.
REX = the boy from the reference image: teenage boy, round peach head, black lightning-bolt hair tuft, amber eyes, calm bored half-closed eyelids, dark crimson frayed tunic, rope belt, charcoal shorts, white wrist wraps, barefoot.
Setting: gigantic test hall lit deep red, huge round steel vault door, enormous steel pillars, rows of gun turrets on every wall, haze.
0-1.5s: the massive vault door rolls open, red light floods out; tiny Rex sits on a metal chair in the center; camera cranes down fast.
1.5-3s: very wide: Rex tiny in the middle of the giant hall, hundreds of red laser beams switch on from every wall and lock onto him; camera rises fast.
3-3.5s: extreme close-up of one amber eye, pupil shrinks.
3.5-5s: all turrets fire; Rex dives sideways through the air in slow motion between streams of bullets and sparks; camera rolls with him.
5-6.5s: Rex lands, runs and slides across the floor, bullet casings flying, camera tracking at floor level.
6.5-10s: bullet time: everything freezes, hundreds of bullets hang in the air around Rex like floating bubbles; camera orbits 180 degrees around him.
```

### 04 — 0:24–0:30 пуля двумя пальцами
```
2D cartoon animation, modern YouTube animated-story style: thick black outlines, flat cel shading with soft glossy highlights, anime-style action, smear frames, speed lines. 16:9. Hard cuts between shots, constant motion, very fast aggressive camera. No text, no subtitles.
REX = the boy from the reference image: teenage boy, round peach head, black lightning-bolt hair tuft, amber eyes, calm bored half-closed eyelids, dark crimson frayed tunic, rope belt, charcoal shorts, white wrist wraps, barefoot.
Setting: gigantic red-lit test hall with steel pillars and gun turrets, glass ceiling high above.
0-1.5s: Rex looks up calmly as a bullet flies at his face; he raises two fingers; crash zoom.
1.5-2.5s: extreme close-up: two fingers catch the bullet in mid-air right in front of his eye, the bullet squashes flat like clay, sparks.
2.5-3.5s: Rex flicks the flat bullet away with his thumb; white star-shaped flash and shockwave rings.
3.5-5.5s: the whole glass ceiling shatters; thousands of glass shards rain down in slow motion; Rex looks up, unbothered; camera tilts up into the falling glass.
5.5-10s: top-down overhead shot straight down: Rex stands alone in the middle of a round crater in the floor, glass shards scattered in a circle around him; camera rises fast and slowly spins.
```

### 05 — 0:30–0:37 СТОП, слёзы (статичный кадр)
```
2D cartoon animation, modern YouTube animated-story style: thick black outlines, flat cel shading with soft glossy highlights. 16:9. One single continuous shot, no cuts. No text, no subtitles.
REX = the boy from the reference image: teenage boy, round peach head, black lightning-bolt hair tuft, amber eyes, dark crimson frayed tunic, rope belt, white wrist wraps.
Static medium close-up of Rex from the chest up, camera almost still with a very slow push-in. He stands in a red-lit test hall; on the wall behind him, above his shoulder, hangs a large black rectangular LED display panel with nothing on it. His face stays calm, but tears slowly fill his eyes and roll down his cheeks, his lower lip trembles a little, he blinks once. Tiny dust and glass sparkles float in the air. Quiet, sad mood. Shoulders down.
```

### 06 — 0:37–0:44 полёт в зал сломанных вещей
```
2D cartoon animation, modern YouTube animated-story style: thick black outlines, flat cel shading with soft glossy highlights. 16:9. Very fast camera movement. No text, no subtitles.
REX = the boy from the reference image: teenage boy, round peach head, black lightning-bolt hair tuft, dark crimson frayed tunic, barefoot.
0-1.5s: Rex seen from behind, small, standing in a long dark corridor lit red, facing an open doorway at the far end.
1.5-4s: FPV camera rushes forward extremely fast down the corridor and through the doorway, motion blur.
4-8s: camera flies low and fast over an enormous gray warehouse filled with thousands of broken everyday objects lined up in rows: bent door handles, crushed cups, crushed phones, snapped spoons, broken chairs, cold blue-gray light.
8-10s: camera slows down and stops on one small framed photo with cracked glass lying on the floor: a little boy holding his mother's hand.
```

### 07 — 0:44–0:52 флешбек: гараж, пустой гриф
```
2D cartoon animation, modern YouTube animated-story style: thick black outlines, flat cel shading with soft glossy highlights. 16:9. Hard cuts between shots, every shot moving. No text, no subtitles.
YOUNG REX = the boy from the reference image but younger, smaller and very skinny with thin noodle arms: round peach head, black lightning-bolt hair tuft, amber eyes, dark crimson frayed tunic, rope belt, charcoal shorts, white wrist wraps, barefoot.
Setting: small old garage gym at dawn, warm orange morning sun through the slats of a half-open garage door making moving stripes of light and shadow over everything, rusty weights, chalk dust, warm cozy palette.
0-2s: close-up of young Rex, sleepy eyes, light stripes slide across his face, slow camera drift.
2-3s: extreme close-up insert: two thin hands grip an empty steel barbell with no plates, knuckles white, shaking.
3-5s: medium shot: Rex pulls with all his strength, face red, eyes squeezed shut, the bar does not move at all; handheld camera shake.
5-7s: wide shot of the garage gym: five teenage boys training, an old bald coach with a big white mustache and a gray hoodie leans in the corner holding a coffee mug; dust floating in the light stripes; camera trucks sideways.
7-10s: BRICK, a huge heavy teenage boy twice Rex's size, buzz cut, red tank top, points at Rex and laughs loudly; fast push-in.
```

### 08 — 0:52–1:00 флешбек: толчок, Сэм, гараж снаружи
```
2D cartoon animation, modern YouTube animated-story style: thick black outlines, flat cel shading with soft glossy highlights. 16:9. Hard cuts between shots, every shot moving. No text, no subtitles.
YOUNG REX = the boy from the reference image but younger, smaller and very skinny: round peach head, black lightning-bolt hair tuft, amber eyes, dark crimson frayed tunic, white wrist wraps, barefoot.
BRICK = huge heavy teenage boy, buzz cut, red tank top. OLD SAM = old bald coach, big white mustache, gray hoodie.
Setting: small old garage gym at dawn, warm orange sun stripes through the garage door slats.
0-1.5s: Brick walks past and shoves Rex with his shoulder; Rex falls back onto the empty barbell; whip pan following the fall.
1.5-3s: close-up of Rex sitting on the floor, looking up, hurt but silent, light stripes on his face.
3-4.5s: close-up insert: Old Sam's wrinkled hand slowly puts the coffee mug down on a shelf; he watches without a word.
4.5-7s: extreme wide exterior: a tiny garage with warm light inside, in a snowy small town at dawn, chimney smoke, empty road, birds; slow camera drift.
7-10s: close-up of Rex's face in the light stripes; his eyes open fully and look straight into the camera with determination; slow push-in.
```

## Если генерацию заблокировали
- Заменить «soldiers ... fire» на «gray combat robots fire foam pellets».
- Убрать слово «rifle», оставить «weapon-like training device».
