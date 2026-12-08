---
name: what-if-video-maker
description: Turn a What-If script into a finished mp4 — English voice-over (local Piper TTS), flat 2D scenes with the channel's black-ball-head characters, a cut every sentence, on-screen stat pills and big captions, loudness at -14 LUFS. Use when the user asks to make/render/собрать/смонтировать a What If video, animatic or demo from a script.
---

# What If — video maker

Pipeline: `episode.story` → TTS per line → procedural scenes → camera cut per sentence → mp4 (1280×720, 24 fps, AAC).

## Setup (once per machine)
```bash
pip install -q piper-tts pillow
mkdir -p ~/.cache/piper && cd ~/.cache/piper
for f in en_US-ryan-high.onnx en_US-ryan-high.onnx.json; do
  curl -sSLO "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/ryan/high/$f"; done
```
Other calm narrator voices: `en_US-lessac-high`, `en_GB-alan-medium` (same URL pattern).

## Render
```bash
python3 .claude/skills/what-if-video-maker/scripts/render.py \
  episodes/<slug>/episode.story episodes/<slug>/<slug>.mp4 \
  --voice ~/.cache/piper/en_US-ryan-high.onnx [--limit 10] [--subs] [--music bed.mp3]
```
Use `--limit 10` for a quick preview first. ~1 min of video renders in ~50 s on 4 CPUs.
Check the result: `ffmpeg -i out.mp4 -vf "fps=1/9,scale=480:-1,tile=4x6" sheet.jpg` and open the sheet.

## .story format
```
# comment
@bg classroom                         classroom hallway kitchen bedroom street office cafeteria stage gym night bus livingroom
@cast you:smug:glow owen:shock:wave   name[:expr][:glow][:pose]; add `crowd` for an audience
@stat you CHARISMA 500                stat pill over a character (reset by the next @cast)
You have five hundred. || 500 CHARISMA   narration || big on-screen text
@pause 1.0                            silent beat
```
- Cast: you, owen, ruby, mom, dad, grandma, dex, priya, teacher, principal, coach, kid, kid2, stranger, president (colours in `CAST` in render.py; add new characters there).
- Expressions: neutral smile happy smug shock sad worried. Poses: idle wave cheer shrug point.
- One sentence per line. Inside the same @cast the camera alternates wide / close-up automatically, so you get a cut every ~2.5 s like the reference video. Change @cast often for variety.
- `glow` = the power is active (golden aura).

## Honest limits
This produces a clean **animatic / pilot** in the channel's style, not studio animation: characters don't walk or lip-sync. To reach the reference quality:
1. Use the story file as the shot list for an animator or an image-generation model (one illustration per line, same character sheet), then swap the procedural frames for those images (keep the audio + timings).
2. Replace Piper with a stronger narrator (ElevenLabs/OpenAI TTS) if an API key with credits is available.
3. Add a quiet music bed with `--music` and 2–3 sound effects per minute.
