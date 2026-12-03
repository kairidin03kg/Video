#!/usr/bin/env python3
"""Word-by-word captions (.ass) in the escape-story-shorts style.

One word on screen at a time, centered, white bold text with a thin black outline.

Timing sources (pick one):
  --words words.json   exact word timings: a list of {"word","start","end"}
                       or OpenAI Whisper verbose_json with a "words" array
  --audio voice.mp3    total duration read with ffprobe, words spread by length
  --duration 60        same, but duration given in seconds

Usage:
  make_captions.py script.txt --audio voice.mp3 -o captions.ass
  ffmpeg -i video.mp4 -i voice.mp3 -vf ass=captions.ass -map 0:v -map 1:a -shortest out.mp4
"""
import argparse
import json
import subprocess
import sys


def ts(t):
    t = max(0.0, t)
    h = int(t // 3600)
    m = int(t % 3600 // 60)
    s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"


def esc(word):
    return word.replace("\\", "\\\\").replace("{", "\\{").replace("}", "\\}")


def probe_duration(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=nw=1:nk=1", path],
        capture_output=True, text=True, check=True).stdout.strip()
    return float(out)


def spread(words, start, end):
    """Distribute words over [start, end] by syllable-ish weight + punctuation pauses."""
    weights = []
    for w in words:
        core = sum(c.isalnum() for c in w)
        wt = 0.6 + 0.12 * core
        if w[-1:] in ",;:":
            wt += 0.35
        elif w[-1:] in ".!?":
            wt += 0.6
        weights.append(wt)
    total = sum(weights)
    span = end - start
    out, t = [], start
    for w, wt in zip(words, weights):
        d = span * wt / total
        out.append((w, t, t + d))
        t += d
    return out


def from_json(path, words):
    data = json.load(open(path, encoding="utf-8"))
    items = data.get("words", data) if isinstance(data, dict) else data
    timed = [(i["word"].strip(), float(i["start"]), float(i["end"])) for i in items]
    # Keep the script's spelling/punctuation when the word counts line up.
    if words and len(words) == len(timed):
        timed = [(w, s, e) for w, (_, s, e) in zip(words, timed)]
    # Hold each word until the next one starts (no flicker between words).
    res = []
    for i, (w, s, e) in enumerate(timed):
        nxt = timed[i + 1][1] if i + 1 < len(timed) else e
        res.append((w, s, max(e, nxt)))
    return res


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("script", help="text file with the voice-over script")
    src = ap.add_mutually_exclusive_group(required=True)
    src.add_argument("--words", help="JSON with word timings")
    src.add_argument("--audio", help="voice-over file; duration read with ffprobe")
    src.add_argument("--duration", type=float, help="total duration, seconds")
    ap.add_argument("--start", type=float, default=0.05, help="first word time (s)")
    ap.add_argument("--tail", type=float, default=0.0, help="silence at the end of the audio (s)")
    ap.add_argument("-W", "--width", type=int, default=1080)
    ap.add_argument("-H", "--height", type=int, default=1920)
    ap.add_argument("--font", default="Inter")
    ap.add_argument("--size", type=float, default=0.045, help="font size as a fraction of height")
    ap.add_argument("--ypos", type=float, default=0.53, help="vertical center as a fraction of height")
    ap.add_argument("-o", "--out", default="captions.ass")
    a = ap.parse_args()

    words = open(a.script, encoding="utf-8").read().split()
    if a.words:
        timed = from_json(a.words, words)
    else:
        if not words:
            sys.exit("script is empty")
        dur = a.duration if a.duration else probe_duration(a.audio)
        timed = spread(words, a.start, dur - a.tail)

    fs = round(a.height * a.size)
    outline = max(2, round(fs * 0.09))
    x, y = a.width // 2, round(a.height * a.ypos)
    head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {a.width}
PlayResY: {a.height}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Word,{a.font},{fs},&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,{outline},2,5,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = [head]
    for w, s, e in timed:
        # quick pop-in: 85% -> 100% scale over 60 ms
        fx = f"{{\\pos({x},{y})\\fscx85\\fscy85\\t(0,60,\\fscx100\\fscy100)}}"
        lines.append(f"Dialogue: 0,{ts(s)},{ts(e)},Word,,0,0,0,,{fx}{esc(w)}\n")
    with open(a.out, "w", encoding="utf-8") as f:
        f.writelines(lines)
    print(f"{a.out}: {len(timed)} words, {timed[-1][2]:.2f}s")


if __name__ == "__main__":
    main()
