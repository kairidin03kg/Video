#!/usr/bin/env python3
"""Сценарий story.txt -> озвучка по строкам -> timeline.json (+ огибающие для липсинка).
python3 build.py PIPER_BIN VOICES_DIR WORK_DIR [ru|en]
"""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np

PIPER, VOICES, WORK = sys.argv[1], sys.argv[2], sys.argv[3]
LANG = sys.argv[4] if len(sys.argv) > 4 else 'ru'
HERE = os.path.dirname(os.path.abspath(__file__))
os.makedirs(f"{WORK}/tts", exist_ok=True)

# голос: (модель, длина, высота тона)
VOICE = {
    'narrator': ('dmitri', 0.96, 1.0),
    'hero': ('ruslan', 0.88, 1.12),
    'lyoha': ('denis', 0.88, 1.1),
    'gosha': ('denis', 0.95, 0.9),
    'teacher': ('ruslan', 0.95, 0.86),
    'host': ('ruslan', 0.85, 0.97),
    'cop': ('denis', 0.95, 0.84),
    'driver': ('ruslan', 0.92, 0.9),
    'mom': ('irina', 0.92, 1.0),
    'vika': ('irina', 0.9, 1.1),
    'sonya': ('irina', 0.85, 1.3),
    'cook': ('irina', 0.95, 0.93),
    'granny': ('irina', 1.05, 0.9),
}
# английская версия: модели en_US-*.onnx (качество указано в имени)
VOICE_EN = {
    'narrator': ('ryan-high', 1.0, 1.0),
    'hero': ('bryce-medium', 0.92, 1.1),
    'lyoha': ('joe-medium', 0.92, 1.12),
    'gosha': ('john-medium', 0.95, 0.9),
    'teacher': ('norman-medium', 0.98, 0.95),
    'host': ('john-medium', 0.88, 1.02),
    'cop': ('norman-medium', 1.0, 0.86),
    'driver': ('joe-medium', 0.95, 0.88),
    'boss': ('ryan-high', 1.02, 0.85),
    'mom': ('kristin-medium', 0.95, 1.0),
    'vika': ('amy-medium', 0.92, 1.08),
    'sonya': ('hfc_female-medium', 0.88, 1.28),
    'cook': ('lessac-medium', 0.95, 0.93),
    'granny': ('kristin-medium', 1.08, 0.88),
    'npc1': ('joe-medium', 0.95, 0.95),
    'npc2': ('amy-medium', 0.95, 1.12),
    'npc3': ('john-medium', 0.95, 1.05),
    'robber': ('norman-medium', 1.0, 0.82),
}
STORY = sys.argv[5] if len(sys.argv) > 5 else None
if LANG == 'en':
    VOICE = VOICE_EN


def parse(path):
    lines, loc, music = [], None, None
    for raw in open(path, encoding='utf-8'):
        s = raw.strip()
        if not s or s.startswith('#'):
            continue
        if s.startswith('@loc'):
            loc = s.split()[1]
            continue
        if s.startswith('@music'):
            music = s.split()[1]
            continue
        typ, mark, text = [x.strip() for x in s.split('|', 2)]
        chars, acts, flags = {}, [], []
        for tok in mark.split():
            if ':' in tok and not tok.startswith('act:'):
                k, v = tok.split(':', 1)
                chars[k] = v
            elif tok.startswith('act:'):
                acts.append(tok[4:])
            else:
                flags.append(tok)
        item = {'type': typ[0], 'loc': loc, 'chars': chars, 'acts': acts, 'flags': flags, 'text': text}
        if music:
            item['music'], music = music, None
        if typ.startswith('D:'):
            item['speaker'] = typ[2:]
        if typ.startswith('I:'):
            ins = typ[2:]
            if '=' in ins:
                ins, param = ins.split('=', 1)
                item['param'] = param
            item['insert'] = ins
        lines.append(item)
    return lines


def tts(i, item):
    fn = f"{WORK}/tts/l{i:03d}.wav"
    if not item['text']:
        return fn, 0.0
    who = item.get('speaker', 'narrator')
    model, ls, pitch = VOICE.get(who, VOICE['narrator'])
    raw = fn + '.raw.wav'
    text = item['text'].replace('«', '').replace('»', '')
    subprocess.run([PIPER, '-m', (f"{VOICES}/en_US-{model}.onnx" if LANG == 'en' else f"{VOICES}/ru_RU-{model}-medium.onnx"), '--length-scale', str(ls),
                    '--sentence-silence', '0.12', '-f', raw], input=text.encode(), capture_output=True)
    sr = 22050
    af = 'silenceremove=start_periods=1:start_threshold=-50dB'
    if abs(pitch - 1) > 1e-3:
        af += f',asetrate={int(sr * pitch)},aresample={sr},atempo={1 / pitch:.4f}'
    af += ',areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse'
    if 'thought' in item['flags']:  # мысль: мягкое эхо и чуть приглушённый верх
        af += ',lowpass=f=6500,aecho=0.85:0.55:70|140:0.32|0.18,apad=pad_dur=0.25'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', af, '-ar', '48000', '-ac', '1', fn])
    os.remove(raw)
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fn],
                             capture_output=True, text=True).stdout)
    return fn, d


def envelope(fn, fps=30):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', fn, '-f', 'f32le', '-ac', '1', '-ar', '48000', '-'],
                         capture_output=True).stdout
    a = np.frombuffer(raw, np.float32)
    hop = 48000 // fps
    n = len(a) // hop
    e = np.array([np.sqrt(np.mean(a[k * hop:(k + 1) * hop] ** 2)) for k in range(n)])
    if e.max() > 0:
        e = e / np.percentile(e, 95)
    return [round(float(min(1, x)), 2) for x in e]


if __name__ == '__main__':
    items = parse(os.path.join(HERE, STORY or ('story_en.txt' if LANG == 'en' else 'story.txt')))
    with ThreadPoolExecutor(4) as ex:
        res = list(ex.map(lambda p: tts(*p), enumerate(items)))
    t = 0.3
    for i, (item, (fn, d)) in enumerate(zip(items, res)):
        item['wav'] = fn
        item['dur'] = round(d, 3)
        if not item['text']:  # чистая перемотка
            item['dur'] = 0.75
        gap = 0.14 if 'fast' in item['flags'] else (0.55 if 'punch' in item['flags'] else 0.32)
        if item.get('speaker'):
            gap += 0.08
            item['env'] = envelope(fn)
        item['start'] = round(t, 3)
        t += item['dur'] + gap
    json.dump({'lang': LANG, 'lines': items, 'total': round(t + 1.5, 2)}, open(f"{WORK}/timeline.json", 'w'), ensure_ascii=False)
    print('lines', len(items), 'total sec', round(t, 1), 'min', round(t / 60, 2))
