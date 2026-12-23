# Checks

Write these as a script that stops the render. Ask for numbers that can fail; "does it look good" always passes.

## Before the final render

| Check | Passes when |
|---|---|
| Contacts | gap under 3 mm, not deeper than 6 mm, on every frame of the contact |
| Reach | no arm is asked to reach further than it is long |
| Planted feet | a foot on the ground moves less than 1 cm between frames |
| Running in place | if the legs step, the body travels: speed of the hips within 20 % of step length × steps per second |
| Nothing inside anything | hands, weapon and props stay outside bodies, screens and the ground |
| Held objects | an object in a hand keeps its place in the hand |
| Shots | median and longest shot as in `shots.md`; no two neighbours with the same size and angle |
| Faces | the hero's face is turned less than 60° away from the lens in every shot where he speaks or reacts |
| Form of a blow | elbow, wrist and guard hand as in `fight.md` |
| Bodies travel | in a fight, the pair moves at least 3 m over any 5 seconds |
| Words | the frame of each hit and each cut is computed from a word, not typed in |

## On the frames

1. Make a contact sheet: one frame every second, plus every frame from 6 before a hit to 12 after it.
2. Open the frames of each contact at full size and look at the hands, sleeves, hair and feet.
3. Read the sheet with no sound. Can you tell what is being done to whom? If not, the shot is wrong, not the text.
4. Cover the hero: the picture should still be a serious film. Cover the world: the hero should be recognisable.
5. Look at the first frame alone. Would you click it?
6. Point at the poorest thing in the frame (usually the opponent, the water or the ground behind the hero) and redo it
   once before the final render. Numbers do not catch poverty.

## On the file

- Length, frame count and sound length agree; it decodes without errors; no black frames.
- Loudness as in `sound.md`. Voice and picture still agree in the last minute.

Report what failed and what you did about it. If something cannot be fixed, say so instead of loosening the check.
