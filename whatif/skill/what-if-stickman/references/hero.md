# The hero

A real 3D figure on a skeleton, painted flat. Lengths in metres, whole figure 1.70 tall.

## Body

| Part | Value |
|---|---|
| Head | a true sphere, radius 0.225 (a quarter of the height). No nose, no ears. One personal mark on top |
| Neck | radius 0.066, short, flowing into the shoulders |
| Shoulders | joints at height 1.13, 0.20 from the middle |
| Trunk, half width × half depth | hips 0.150 × 0.104, waist 0.128 × 0.088 at height 0.86, chest 0.163 × 0.098 at 1.09 |
| Upper arm / forearm | 0.26 long, radius 0.052 → 0.040 / 0.24 long, 0.040 → 0.030 |
| Thigh / shin | 0.34 long, radius 0.080 → 0.062 / 0.35 long, 0.062 → 0.055 |
| Hand | a flat palm 0.088 × 0.082 × 0.035, four fingers and a thumb, radius 0.011–0.014, three joints each |
| Foot | 0.20 long, 0.10 wide |

Build it from a few spheres, capsules and boxes as **one distance function with smooth joins** (blend 0.02–0.04), turn
it into a mesh once, and weight the vertices to the nearest bones. Separate capsules stuck together show seams at
every bend. A slightly athletic body reads better than sticks: the title is about strength.

Clothes are the same function grown by 0.007 and cut at a neckline, armholes and a hem that waves a little. One strong
colour (yellow, red or teal) for the top, a dark one for the trousers, one accent. Nothing else on him is colourful.

## Paint

| | Lit | Shade |
|---|---|---|
| Skin | `#f8f6f2` | `#b8b0d0` (lavender, never grey) |
| Ink | `#0d0a17` | |

- The head is white almost everywhere. Shade is only a crescent on the side away from the light, about 12–14 % of the
  head's width, with a hard edge. This holds at night and in rain too.
- Outline on the head 0.015, on the body 0.0065, in world units so it thins with distance, but never under 1.2 px or
  over 6 px on a 1080p frame.
- A thin warm rim on the light side, about 3 % of the head, `#f6c17c`, when the scene has a strong light behind him.

## Face

Drawn flat on the front of the ball (a transparent picture projected from the front, swapped per expression).
Units: half a head. x to the side, y up from the centre of the head.

| Feature | Position | Size |
|---|---|---|
| Eyes | x ±0.27, y +0.02 | upright dark oval, half width 0.098, half height 0.135; one white dot, 0.035, up and to the inside |
| Brows | y +0.255 | 0.28 long, 0.06 thick, straight |
| Mouth | y −0.23 | a line 0.20 long, 0.042 thick |

The mark on the head grows out of it: same ink line, its root inside the ball, seen from every side. Loose strokes that
float on the skin read as dirt.

Six faces are enough: **calm**; **bored** (the lids cut the eyes 45 % from the top); **angry** (inner ends of the
brows down 0.09); **wow** (white rings with small dots, brows up 0.09, small round mouth); **worried** (inner ends up);
**blink**. Emotion lives in the brows and the lids: move one line and the mood changes. Blink every 2.5–4 s, three
frames, and always on a change of expression.

Turn the whole head towards what he looks at. Show the face at 20–45° most of the time.

**Extreme close-up.** Leave 3D: draw the eyes flat, filling the frame. Large dark ovals with a gradient, one big white
light, and inside each pupil a small picture of what he is looking at. Draw them on his skin with the lavender crescent and the edge of
the head in the frame, never on an empty white card. Two hard lines for the lids, brows cut by the frame. A drop of sweat or
three red strokes on the cheek if needed. This one flat drawing does more than any detailed model.

## Other people

Give everyone else human proportions, a real face and a clear silhouette: a tall thin one, a wide one, a stone giant
twelve metres high. They are drawn seriously. The hero is the only blank thing in the picture.

This is where a first attempt fails: the opponent comes out as a mannequin of bare capsules. He needs as much work as
the hero:

- **A person:** the same one-skin body with wider shoulders and a head an eighth of the height; a jaw, a nose, a brow
  ridge, eyes with lids, hair as one cut shape; clothes with a collar, a belt and a hem; at least three colours.
- **A stone giant:** 60–120 separate angular blocks, flat faces, no two alike, big ones on shoulders and fists. A heavy
  brow over two small bright eyes, a jaw with a few teeth. Something lives on him: grass on the shoulders, a tree, a
  hut. Arms long enough to reach the knees, a small head set low between the shoulders.

Put him next to the hero on the hero sheet. If he looks like a wooden drawing dummy, do not go on.

## Alive

- Even a hero who only stands needs a skeleton: the head turns to what is coming, the lids drop, the weight shifts.
- Breathing about 0.3 times a second, a few millimetres. A slow shift of weight.
- Arms hang slightly bent and away from the body. Hands are never flat boards: relaxed fingers bend 15–25°.
- A walking body moves over a planted foot. If the legs run and the body stays in place, it is a bug.
