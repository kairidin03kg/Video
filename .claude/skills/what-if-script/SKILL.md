---
name: what-if-script
description: Write a full "What If You…?" animated YouTube episode for the IFNation channel — title, thumbnail quote, 2nd-person narration script (8–19 min) with the proven beat structure, plus a storyboard JSON for what-if-video-maker. Use when the user asks for a new What If video idea, script, сценарий, title or thumbnail.
---

# What If — script writer

The format reverse-engineered from "What If You Had 500 Charisma?" (see `analysis/500-charisma.md`).

## Voice rules
- Second person, present tense: "You open the fridge."
- Sentences 4–12 words. One idea per sentence. One sentence ≈ one shot (2–3 s).
- Concrete over abstract: names, numbers, objects ("Gerald the fish", "19,000 people").
- Dry, deadpan humour; the narrator never explains the joke.
- Plain English (a 12-year-old and a non-native speaker understand everything).
- ~140 words/minute → 9 min ≈ 1,250 words, 18 min ≈ 2,500 words.

## Recurring cast (keep consistent)
- **You** — yellow hoodie, blue cap; power shown as a golden glow/aura.
- Best friend (Owen-type), sibling (Ruby-type), Mom, Grandma, bully (Dex-type), crush (Priya-type), a strict authority figure (principal), a teacher.
- Give every side character ONE habit that can be called back at the end.

## Beat sheet (percent of runtime)
| % | Beat | Must contain |
|---|---|---|
| 0–7 | Cold open | Power already working in an everyday problem; a funny payoff; no title, no intro |
| 7–9 | Premise | 1–2 lines with a number: "Most people have about ten X. You have five hundred." |
| 9–20 | Fun, small scale | 5–7 quick wins with family/school; plant ONE thing "you're saving for later" |
| 20–32 | Escalation | Bigger each step (boss → mayor → governor → celebrity); a real science fact; ANNOUNCE the giant finale early (letter, invitation, deadline) |
| 32–48 | The turn | "But…" — the rule of the power that hurts people; the planted crush/friend reacts badly |
| 48–58 | Rock bottom | Testing the power; a second real fact; hero accidentally hurts the best friend |
| 58–75 | Isolation | Hero stops using it; side-effects on strangers; the hardest line ("you can't name one person who'd still like you if they had a choice") |
| 75–88 | Climax | Biggest stage (thousands of people, live TV); hero chooses to give it up / reverse it; silence → one small loyal gesture |
| 88–96 | Resolution | Call back EVERY early detail in quick reversed form; one thing they keep ("The dog stays though") |
| 96–100 | Outro | Third real fact → final warm line → "So would you want X?" → short CTA |

## Packaging
- Title: `What If You <Had/Were/Could> <power or situation>?` — 4–9 words, a number if possible.
- Thumbnail: a 1–4 word QUOTE in quotes ("nice try." ×999) + the hero smug + one shocked character + one big glowing object; neon pink/purple rim light.
- Write 3 title + 3 thumbnail-quote options and pick one.

## Output
1. `episodes/<slug>/script.md` — title options, thumbnail quotes, logline, the full narration with beat headings and `[on-screen: …]` notes.
2. `episodes/<slug>/episode.story` — one line per sentence with @bg/@cast/@stat directives for `what-if-video-maker` (format in that skill; example: `episodes/hear-your-thoughts/episode.story`).
3. Checklist before finishing: hook works without context? premise by 9 %? finale announced before 30 %? turn at ~32 %? every planted detail called back? 3 real facts (true and sourced)? ends with a question?
