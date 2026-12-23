# Action

## Timing of a hit (24 fps)

| Phase | Frames | What |
|---|---|---|
| Wind-up | 18–30 | slow, the whole body turns away, the weapon goes far back |
| Swing | 3–5 | hips first, then chest, then arms, the weapon last. Even speed, no easing at the end |
| Contact | 2 | two drawn frames (below) |
| Hold | 3–6 | nothing moves except a small shake of the camera that dies out |
| Slow motion | 40–60 | time runs at 0.10–0.15. Broken things drift past the lens |
| Release | 6–10 | time returns to normal, everything drops at once |

Slow reads as heavy. A strike that eases into the target reads as a pillow.

The hero reacts by one blink. What hits him bends, breaks or slides away: a rod wraps round his neck, the attacker's
feet plough back through the grass.

## Bodies

- Balance first: the middle of the body stays above the feet unless he is falling. The feet are set before the blow
  and stay on the same spot of the ground.
- A push needs grip. Show it: a stamp, a cracked patch of ground under the heel, then the push.
- Arms are solved by two-bone inverse kinematics; elbows point down and back, wrists bend less than 60°.
- Thrown things fly on real parabolas, 9.8 m/s², and spin around their own middle.

## Contacts

The most common flaw is a gap of a few centimetres that everybody sees.

- Never type in the position of a hand near an object. Compute it: find the nearest point of the surface, move the
  wrist until the skin of the finger or palm lies on it, then close the fingers one by one until each touches.
- Do it on the finished, bent hand mesh, not on the bones: skin is 1–2 cm away from the bone.
- If the arm is too short, move the body closer. Do not stretch the arm.
- Something heavy on a palm: the palm turns level, five fingers bend to the shape, the elbow and knees give way a
  little when the weight arrives.
- Something thin (a rod): both wrists follow the rod, the thumb closes against the fingers.
- An object that is held follows the hand; it does not have its own path until it is let go.

- Before choosing where a blow lands, move the weapon along its path and see what it touches first. A log 0.6 m thick
  cannot reach the neck: the head or the back is in the way. For the neck use something under 8 cm thick.
- Measure from the vertices of the finished mesh to the real shape of the object (for a rod: distance to its axis minus
  its radius), on every frame of the contact.

Accept a contact when the gap is under 3 mm and nothing sinks in more than 6 mm. Then look at it close up: sleeves
and hair are not in that number.

## The two drawn frames

They replace the moment of contact. Frame one is dark, frame two is the same drawing with the colours swapped.

- Background: one flat colour. Dark ink `#1d2131` in the first frame, warm paper `#d9cab0` in the second.
- The one who is hit: a flat cream silhouette `#f4e6c8`, no face, no lines inside. The attacker: a flat dark
  silhouette with a thin cream edge. The weapon: dark with two cream edges. No scenery at all.
- Out of the contact point: 40–50 torn brush strokes. Each has its own length (0.2–1.0 of the frame height), its own
  width (most 2–5 px, a few 30–40 px), starts thin, swells at two thirds and ends blunt; its edge is stepped, as if
  the brush skipped. Add 30–40 hairlines, a dozen drops, and five to nine big faint wedges in a middle tone.
- On the contact: a small uneven star with six to eight points, outlined twice.

Frame it so that both silhouettes are whole and the weapon joins them: a head and shoulders alone is an icon, not a
hit. The strokes start at the contact point, not behind the head.

Even rays all round, like a sunburst, look cheap. Uneven ones look drawn.

To make the silhouettes, render the figures alone to a mask with a transparent background, once for the hero and once
for the weapon, and paint by mask.

## After the contact (all of it is thin and clean)

- **Arcs.** One or two lines around the contact, lying in the plane of the swing. Cream `#fff6d6`, 6–8 px thick,
  pointed at both ends. They grow outwards for about ten frames and fade.
- **Splinters.** At the attacker's hands: 10–14 pointed white shards flying out, a few round crumbs, a faint glow.
- **Light.** A warm wash from above, strongest at the top of the frame, about 40 %, gone in eight frames. Never a grey
  veil over the whole picture and never a white flash.
- Dust as flat drawn puffs with a lit and a shaded side.

## Speed

Speed lines belong only where the camera sees the path. In a close-up from the front there are none: a fast weapon
simply is in the next place on the next frame.

**The shot with the weapon** (0.8–1.2 s, slowed down):

- The background turns 80–100° during the shot and is smeared **along the way it runs**, about a third of the frame
  height long. Build it from strokes: cut the picture into thin rows along the movement, give every row and every
  piece of it its own offset, and average the background there. Weapon and people stay perfectly sharp (mask).
  In numbers: turn the picture so x runs along the movement. Three layers of rows, about 90, 46 and 210 to the frame
  height. Each row is cut into dashes 0.55–1.45 of the smear length with a random start; each dash takes one colour, the
  average of 8–12 samples of the background along itself. Mix the three layers. Take the samples from the picture
  **without** the weapon and the people, or their edges leak into the strokes as a comb. If you see squares, the rows are
  too thick or the dashes start in line.
- The horizon starts tilted about 15° and levels out towards the hit.
- **Threads of air** come off the leading edge: 40–60 thin curved ribbons, white and pale lavender, one in ten dark,
  1–4 px. In the first frames they are short and curled; by the end long and almost straight. They start on the
  weapon's surface and are blown back.
- A few round white crumbs and rare thin dashes run the same way.

White bands along the weapon, and stripes of equal width, look cheap. If in doubt, leave the effect out.

## Big falls

A giant falls slowly: at twelve metres the fall takes about 1.6 s, plus the slow motion. Order: head snaps back, chest
follows, one knee gives, arms fly up late, the ground answers. On landing: a ring of torn turf, dust running outward,
stones that arrive a moment later, and the grass bending away in a wave.
