---
name: what-if-video
description: Make an original animated "What If…?" story video for YouTube (the genre of "What if you had infinite IQ / went back 20 years / could hear thoughts" channels) — narrated, 2D cartoon cast, thought bubbles, comic escalation, a twist and a next-episode tease, rendered as a 1080p MP4 with a voiceover, music and captions. Use when the user asks for a "what if" video, an episode for their what-if channel, "видео как у конкурентов", "сделай эпизод what if", or wants to continue the series (Leo & Zara). Builds on the animation-studio skill.
---

# What If… — episode skill

One episode = one premise ("What if you could X?") told as a narrated cartoon story with a fixed, original cast.
The engine is the **animation-studio** skill (canvas-drawn frames, synthesized music, one `score.js` timeline).
This skill adds the series format, the cast, the voice setup and the long-episode pipeline.

## 0. Originality (non-negotiable)
Competitors in this niche (e.g. black glossy ball-head characters in a yellow hoodie, pink-neon thumbnails)
own their look. **Never copy a competitor's characters, art style, thumbnails, titles or scripts.** Take the
*genre* (premise → escalation → twist → tease), not the look. Our series look is fixed below.

## 1. The series bible
- **Look:** animation-studio `STYLE = 'paper'` (hand-drawn, boiling ink lines, hatching, paper grain), warm
  palette, Bungee for titles, handwritten font in bubbles.
- **Hero — Leo:** `{ hairStyle: 'curlytop', hair: '#3B2417', skin: '#C98A62', outfit: 'hoodie', shirt: '#2F8F83', bottoms: 'pants', shorts: '#8FB4E3', headwear: 'cap', headwearColor: '#E0703E' }` — orange cap, teal hoodie. Always the "you" of the title.
- **Friend — Zara:** `{ hairStyle: 'ponytail', hair: '#1E1A1A', skin: '#8D5A3B', outfit: 'tee', shirt: '#8E6CCF', bottoms: 'pants', shorts: '#2B3A55', glasses: 'round' }` — the heart of the twist.
- Side cast (teacher, granny, suit guy, kid, crowd) and the reusable `thought()` cloud-bubble helper live in
  `what-if-episode-01/film.js`: copy them, don't redraw.
- **Narrator:** second person ("What if **you**…", "**You** wake up…"), present tense, short punchy lines,
  ~2.5 words/second, a joke every 5–10 seconds.

## 2. Episode structure (the formula)
| beat | share | what happens |
|---|---|---|
| Hook | first 5 s | the title stamps "WHAT IF…" + the premise in one line; the power switches on |
| Fun | ~20% | the power is hilarious in small everyday places (home, pet, bus) |
| Win | ~20% | the power gets the hero something (test, money, game) — a stamp/payoff moment |
| Escalation | ~25% | the power goes too far: crowds, noise, chaos, camera shake, music gets loud |
| Twist | ~20% | hard cut to silence; one human, emotional moment with Zara |
| Tease | last 5–8 s | "Next time: what if you could …?" end card + subscribe |

Each beat gets its own location and its own music (lofi → boom-bap → EDM wall → silence + music box → drop).
Put every cut on a bar line and give the big moments (title, payoff, chaos, quiet, end) `sync: 'av'` markers.

## 3. Lengths
- **Short / teaser (45–60 s, 16:9 or 9:16):** one animation-studio project, exactly like episode 01.
- **Full episode (8–20 min, like the top channels):** write the script first as chapters of 45–90 s
  (one location/gag each). Build **each chapter as its own project** (copy `what-if-episode-01`, keep
  `engine/`, rewrite `score.js` + `film.js`), render each, then join:
  ```bash
  printf "file '%s'\n" ch01/out/ch01.mp4 ch02/out/ch02.mp4 > list.txt
  ffmpeg -f concat -safe 0 -i list.txt -c copy episode.mp4
  ```
  Keep FPS, format and loudness (-14 LUFS) identical across chapters so `-c copy` works.

## 4. Voice (good quality, offline)
The container has no TTS by default. Install piper once per session (PyPI + Hugging Face are reachable):
```bash
SP=<scratchpad>; python3 -m venv $SP/kvenv && $SP/kvenv/bin/pip install -q piper-tts
mkdir -p $SP/voices && cd $SP/voices && for f in en_US-ryan-high.onnx en_US-ryan-high.onnx.json; do
  curl -sSLO https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/ryan/high/$f; done
export PATH=$SP/kvenv/bin:$PATH PIPER_MODEL=$SP/voices/en_US-ryan-high.onnx
```
Then `node song.js` reports `voice: piper`. For Russian use `ru/ru_RU/dmitri/medium/ru_RU-dmitri-medium.onnx`.
After `node song.js`, print `out/voice.json` line start/end times and make sure no line overlaps the next
(move `at` in `score.js` if it does).

## 5. Build checklist (per episode)
1. Premise + title: `What If You <did/had/could> <X>?` — concrete, personal, a little absurd.
2. Script the narrator lines into `score.js` `vo`, thought bubbles into `thoughts`, hits into `ev`.
3. `node song.js` → check voice timings, `LUFS ≈ -14`.
4. `node engine/render.js sheet 0 <DURATION> 24 6` → read `out/sheet.png`; fix overlaps, tiny text,
   bubbles covering faces. Then `stills @marker` for every big moment.
5. Render in the background: `node engine/render.js video`, then `mux`, then `verify` (all ✓).
6. Thumbnail: `node engine/render.js poster` — then make our own thumbnail: Leo's big face + one 2–4 word
   quote in Bungee + one bold object. Our colours (teal/orange on cream), not the competitors' pink neon.
7. Deliver `out/<folder>.mp4` and give the title, a 2-line description, and 5 tags.

## 6. Idea bank (original premises)
pause time · hear thoughts (ep 01) · never sleep · swap bodies with your pet · every lie comes true ·
live 1 day in every country · 1% battery life meter over your head · rewind 10 seconds · gravity is half ·
you're the only person who can see ads in real life · your shadow has its own opinions.
