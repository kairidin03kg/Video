---
name: video-analyzer
description: Analyze a YouTube-style video (local mp4 or Google Drive link) and explain why it holds viewers — transcript, story structure, hook, pacing, cut rhythm, loudness, retention devices, CTA. Use when the user asks to analyze/разобрать/проанализировать a video, find out why a video gets views, or compare their video to a winning one.
---

# Video Analyzer

Goal: turn a video into a concrete, numbers-backed answer to "why does this get views and what do I copy?".

## Step 1 — Extract raw data

```bash
pip install -q faster-whisper   # once; runs locally, no API key
python3 .claude/skills/video-analyzer/scripts/analyze_video.py "<mp4 or drive link>" analysis/<slug>
```

It writes contact sheets (`sheet_XX.jpg`, a frame every 10 s), `transcript.txt` with timestamps, and `stats.json` (cuts, shot length, cuts/minute, LUFS, words/minute).
Google Drive links only download if the file is shared "anyone with the link"; otherwise use the Google Drive connector.

## Step 2 — Look and read

- Open every contact sheet with the Read tool: art style, palette, recurring characters, on-screen UI (stat bars, captions, QR/CTA cards).
- Read the whole transcript. Mark timestamps for: hook end, premise statement, each escalation, the turn ("but…"), the low point, the climax, resolution, CTA.

## Step 3 — Score against the retention checklist

| Device | What to look for |
|---|---|
| Cold open hook (0–15 s) | Scene already in motion, a problem, a surprising payoff before the title idea is said |
| Premise line | One short sentence stating the "What If" (e.g. "You have 500.") by ~0:45 |
| Escalation ladder | Each beat bigger than the last: home → school → town → state → country |
| Specific details | Names (Gerald the fish), numbers (19,000 people), tiny objects |
| Callbacks | Early setups paid off at the end (detention slip, hat, cheeks) |
| The turn | "But…" at ~30–35 % — the power becomes a curse |
| Real facts | 2–3 science facts that make the fantasy feel plausible |
| Emotional climax | A choice that costs the hero something |
| Resolution | Return to normal, but changed; last line warm |
| Ending question + CTA | "So would you want…?" → comments; product/next video |
| Pacing | Shot length ~2–3 s, ~25–30 cuts/min, sentences ≤12 words |
| Audio | ~-14 LUFS (YouTube norm), one calm narrator, 2nd-person "you" |

## Step 4 — Report

Write `analysis/<slug>.md` (in the user's language) with: the numbers, the timestamped beat map, the 5–10 strongest reasons it works, what is weak, and a "copy this" checklist for the next video. Then offer to feed it into `what-if-script`.
