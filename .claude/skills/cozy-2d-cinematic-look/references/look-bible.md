# Look bible: measured reference data

Source: 9:29 min, 1280x720, 30 fps, H.264 2D story animation ("what if you had 500 charisma"-type narrative). First 300 s measured at 1 frame per second with ffmpeg `signalstats`; cuts were counted with `select=gt(scene,0.3)`.

## Numbers (8-bit luma/saturation)

| Metric | Mean | Range |
|--------|------|-------|
| YMIN (darkest pixel) | 11 | 0–65 |
| YLOW (10th percentile) | 83 | 35–150 |
| YAVG | 141 | 68–188 |
| YHIGH (90th percentile) | 190 | 113–233 |
| YMAX | 248 | 187–255 |
| SATAVG | 16.5 | 8.5–31.6 |
| Cuts in 300 s | 126 | about 25 per minute, average shot about 2.4 s |

## Sampled colours

- Character head: `#3a373b`, `#2b282c` (charcoal, not black)
- Cream wall: `#e3d6bf`
- Wood floor: `#b58762`
- Light-blue wall/sky: `#c2d0e5`
- Window/blind highlight: `#dddddd`
- Office red chair: `#4d2024` (dark, desaturated)

## Vignette

Centre vs corner brightness: 181 vs 126 (bedroom), 165 vs 85 (office). That is 30–50% darker corners.

## Shot breakdown, 0:00–4:45 (every 6 s)

- 0:00 Gym, wide, the hero plays ball. 0:06 Medium, side character points. 0:12 Wide, principal's office (cool rug, warm walls).
- 0:18–0:30 Principal close-up behind the desk. The halo appears when the mood flips. Over-the-shoulder with a heavily blurred foreground head and chairs.
- 0:42 Hallway with **stat UI cards** above heads. 0:48 School entrance wide. 0:54–1:00 Kitchen two-shot, then a close-up with halo.
- 1:06 Classroom full of characters. 1:18 School bus. 1:24 Insert: pizza tray. 1:30–1:36 Living room, warm sepia.
- 1:42 Phone video-call insert with blurred background. 2:00 Street, "subscribe" overlay. 2:12 **Autumn fair at sunset**: sun flare, string lights, orange trees.
- 2:24 Helicopter over a lake (bright, saturated sky). 2:36 Arena, hero beside a star with a halo, crowd. 2:42 Arena aerial with tilt-shift blur.
- 2:48 Sponsor QR card overlay in the lower right. 3:00–3:12 Supermarket checkout, halo plus a tear close-up.
- 3:18–3:24 Grandparent's living room, warm. 3:30 Kid's pastel room with a rainbow (dream mood). 3:36 Bedroom at night, blue.
- 3:42–4:18 Classroom, lockers, cafeteria: soft bloom from the windows, desaturated pastel.
- 4:24 Night split-screen, phone call (dark purple, lamp). 4:30–4:42 Bus interior and bus stop. Lens-flare transition ring.

## Recurring tricks

1. Halo plus sparkle stars when a character becomes "charismatic".
2. Over-the-shoulder shots with a huge blurred foreground head.
3. Light wrap: bright windows bleed onto the edges of characters.
4. Stat/UI cards and phone screens as inserts to vary the rhythm.
5. Lens-flare or glow-ring transitions on magic moments.
