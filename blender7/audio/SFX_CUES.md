# SFX_CUES: reference soundtrack analysis and the cue list used for sfx.wav

Method:
1. demucs htdemucs split the reference into vocals and music+SFX (`stems/`, analysis only).
2. librosa analysed the non-vocal stem (`analyse_ref.py` → `analysis_bg.json`; `sfx_events.py` → `sfx_events.json`): onsets, per-band rise, flatness, centroid, decay, low-end hits and a 0.25 s loudness envelope.
3. Spectrograms of the stems were read by eye.

The reference is effectively mono (pan ≈ 0 at every onset), so the panning in sfx.wav is new.
"ref" = a measured event in the reference; "pic" = motivated by the picture only, with no distinct event in the reference mix.

## Music character (reference)
- **Mood:** dark, tense cinematic underdog score that turns into a warm, emotional final third. Built from heavy sub/low hits, drones, a driving pulse and soft pads. Sound design is woven into the music.
- **Tempo by section:** 0–17.4 s free-time cinematic hits (loose quarter pulse ≈ 90 bpm from 9.6 s). 17.4–25.6 build at ≈ 172 bpm. 26.3–40.2 a steady low pulse every 0.333 s = **180 bpm** (90 bpm half-time feel). 41–53.5 sparse pads, ≈ 68 bpm feel. 53.5–70.2 slow and warm, ≈ 65 bpm.
- **Key:** first half ambiguous and chromatic (C#/D/D# minor colours). 41–70 s sits clearly in **F# major / A# (Bb) minor** (chroma correlation 0.45–0.56).
- **Dropouts:** full silence at **17.22–17.33** (just before the aerial shot) and **25.63–26.28** (comic beat, shot 20).
- Integrated loudness of the full reference ≈ VO-led. The music+SFX stem is loud in 0–26 s and quiet (often < −45 dB rel.) after 41 s.
- **music.wav** (original): Bb minor / Gb major. It uses its own chords (Bbm–Gb–Db–Ab, Gb–Db–Ebm–Bbm) and an original arpeggio motif, and follows the same section tempi and dropouts. Instruments are drones, taiko hits, a pluck arpeggio, a 180 bpm kick/bass pulse, pads and risers, with a final boom at 69.8 s.

## Cue list (time in s, shot, type, source, evidence)
| t | shot | type | src | notes |
|---|---|---|---|---|
| 0.00–1.6 | 01 | low whoosh / boom ×3 (plate fly-bys) + distant metal ring | ref | sub rumble 0–1.6, low hits 0.0/0.68/1.26 |
| 2.43 | 02 | whoosh (cut) | ref | kicks 2.26–2.91 |
| 3.26 | 02 | big swing whoosh | ref | +19.7 dB broadband |
| 3.87 | 02 | low impact | ref | lo +18 dB |
| 4.55 | 02→03 | swing whoosh 2 | ref | swell 4.55–4.66 |
| 4.7–5.9 | 03 | rumble riser + reverse whoosh | ref | low swell 3.9–5.7 |
| 5.85 | 04 | **impact + metal clank + glass shatter (shockwave)** | ref | +22 dB, harmonic ring partials 5.9–7.3 |
| 6.1–7.3 | 04 | grass/dirt debris | pic | |
| 7.35 | 04 | thud + debris | ref | hit +9.9 dB |
| 7.4–9.9 | 04–06 | glassy falling tone (~340→300 Hz) | ref | sustained tone in reference |
| 8.15–8.44 | 05 | metal creak (bent bars) | ref | onsets 8.16/8.28/8.44 |
| 9.45 | 06 | swish | ref | tick 9.56 |
| 9.84 | 07 | low boom | ref | lo +22 dB |
| 10.40 | 07 | leather / velcro strap | ref | onset 10.46–10.52 |
| 10.77 | 07 | buckle click | ref | noisy click, flat 0.13 |
| 11.04 | 07 | metal clank | ref | +15.6 dB, 5.5 kHz peak |
| 11.21 | 07 | low thud | ref | |
| 11.50 | 07 | whoosh into snap | ref | +34 dB swell |
| 11.86 | 08 | **metal cuff latch snap** + dust sparkle | ref | 12.01 tick |
| 12.33 | 08→09 | impact | ref | lo +18 dB |
| 12.75–16.9 | 09 | chalk drawing scribbles | pic | |
| 15.31, 16.35 | 09 | low hits | ref | |
| 16.4 | 09 | riser | ref | |
| 17.05 | 09 | chalk tap | ref | click 17.06 |
| 17.22–17.33 | 09 | **silence** | ref | dropout |
| 17.35 | 10 | big impact + **crowd roar** | ref | +25 dB; broadband crowd 17.4–19.7 |
| 18.50 / 18.72 | 11 | smoke puff, stone crack + rubble | ref | click 18.73 |
| 19.25 | 12 | hand-reach swish | ref | 19.31 click |
| 19.45 | 13 | swipe whoosh | ref | swell 19.51–19.70 |
| 20.44 | 14 | cuff thud / clank | ref | lo 20.47 |
| 20.45–20.65 | 15 | grass rustle + metal clink | ref | tick 20.65 |
| 21.30 | 16 | knuckle / leather creak | pic | |
| 21.97 | 17 | pencil fly-by whoosh | ref | 22.08 |
| 22.44 | 17 | impact (thwack) + glint | ref | +26 dB, 0.7 s |
| 22.65–23.07 | 18 | pencil taps | ref | onset train every ~0.08 s |
| 23.55 | 18 | sparkle (eye glint) | ref | tonal 23.59/23.89 |
| 24.85, 25.34 | 19 | soft low hits | ref | |
| 25.63–26.28 | 20 | **silence** (blink tick only) | ref | dropout |
| 26.55 | 21 | sweat-drop plip | pic | |
| 26.3–29.5 | 21–23 | **crowd laughter** | ref | diffuse babble in vocal stem 28.1–29.4 |
| 26.86–33.4 | 22–24 | wet footsteps (hero; coach from 29.75) | pic | |
| 27.30–29.25 | 23 | phone shutters ×6 | pic | |
| 30.96 | 24 | puddle splash | ref | lo 30.96 |
| 33.69, 34.00 | 25 | stopwatch beeps + tablet tap | ref | tonal 33.69/34.00 |
| 35.98–39.3 | 26 | line-drawing scribbles (car) | ref | noise bursts 36.05/37.03/37.98/38.44/38.57/38.94 |
| 37.27, 38.18 | 26 | weight thuds | ref | lo +19.8 dB |
| 39.15 | 26 | sparkle (drawing complete) | ref | 39.15 |
| 40.30 | 27 | bar creak / grip | ref | 40.32 |
| 40.50 | 27 | bird chirp + wing flaps | pic | |
| 41.05–41.52 | 28 | pencil tally strokes ×5 | ref | flatness 0.08–0.10 at 41.40–41.52 |
| 42.10–42.75 | 29 | metal bending creak | ref | 42.79 |
| 43.62 / 44.55 | 30 | low thud / scoreboard clunk | ref | 43.55 swell, 44.57 hit |
| 45.60 | 31 | puddle splash step | ref | 45.60 |
| 45.92 | 31 | deep boom | ref | lo +34 dB (biggest low hit) |
| 46.1–46.6 | 31 | drips | pic | |
| 46.80, 47.70 | 32 | split-flap scoreboard clatter | ref | clicks 46.90/47.15 |
| 48.62 / 48.90 | 33 | whoosh + "YOU" impact | ref | 48.88 burst |
| 50.0–53.4 | 35–36 | wet footsteps + heavy strongman steps | pic | |
| 52.70 | 35 | impact | ref | +21 dB |
| 52.85 | 36 | whoosh | ref | swell 52.91 |
| 53.6–53.8 | 37 | block clicks | pic | |
| 54.05 | 38 | starter pistol + smoke puff | pic | reference bg nearly silent here, so kept moderate |
| 54.42–54.76 | 39 | digital board beeps | ref | onset 54.76 |
| 55.95 | 40 | flag snap | ref | 55.90 / 56.12 |
| 56.52 / 56.70 | 41 | flag snap + **whistle** | ref | 56.54–56.81 |
| 58.75 | 41→42 | whoosh | ref | +23.8 dB swell 58.95 |
| 59.1–61.25 | 42 | wet footsteps | pic | |
| 61.05 / 61.32 | 43 | whoosh + low hit | ref | swell 61.13–61.41 |
| 61.95–63.35 | 44 | javelin flight whoosh (pans L→R) | pic | |
| 64.10 | 45 | throw whoosh + crowd "ooh" | ref | 64.37 |
| 64.62 | 46 | tape-measure ratchet | ref | 64.93 |
| 65.25 | 47 | sweat drip | pic | |
| 65.43–66.3 | 48 | umbrella rain patter (close) | pic | |
| 66.30 | 49 | reach whoosh | pic | |
| 66.92 / 67.10 / 67.25 | 50 | body falls on mat, crossbar clatter | ref | click 67.11 (7.7 kHz) |
| 67.60 | 51 | forehead-wipe swish + drip | pic | |
| 68.30–68.40 | 52 | barbell creak + clank (press) | ref | 68.43 |
| 68.43 / 69.03 / 69.25 | 52 | bird wing flaps + chirps | ref | noisy clicks, flatness 0.13–0.19 |
| 68.9 | 52 | crowd cheer swell | pic | |
| 69.80 | 52 | final impact + clank | ref | +12 dB, lo +13.7 dB |

## Ambience beds (sfx.wav)
- 0–33.9 s, shots 01–24: **sunny crowd**, 44 synthetic voices plus sparse claps. Cut under both dropouts. Roar at 17.35, laughter from 26.3 to 29.5.
- 33.3–53.7 s and 65.2–70.2 s, shots 25–36 and 48–52: **rain** (hiss, droplets, umbrella patter) and a sparse overcast murmur of 14 voices.
- 53.3–65.6 s, shots 37–47: **warm evening**: soft wind, a hushed 20-voice crowd, faint crickets and distant birds.
- Shared stereo convolution reverb (RT60 1.3 s) plus a 190 ms stadium slap echo.
