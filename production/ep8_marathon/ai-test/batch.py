#!/usr/bin/env python3
"""Generate all images from images.json: the two character sheets first, then every scene with them as references.
Skips images that already exist, so it can be re-run after a failure. usage: python3 batch.py [--only s05_crowd,...] [--workers 4]
"""
import argparse, json, os, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
A = os.path.join(HERE, 'assets')
ap = argparse.ArgumentParser()
ap.add_argument('--only', default='')
ap.add_argument('--workers', type=int, default=4)
ap.add_argument('--quality', default='medium')
ap.add_argument('--force', action='store_true')
a = ap.parse_args()
cfg = json.load(open(os.path.join(HERE, 'images.json')))
only = set(filter(None, a.only.split(',')))
os.makedirs(A, exist_ok=True)


def run(out, prompt, refs, size='1536x1024', quality=a.quality):
    if os.path.exists(out) and not a.force: return out, 'skip'
    with tempfile.NamedTemporaryFile('w', suffix='.txt', delete=False) as f: f.write(prompt); pf = f.name
    cmd = [sys.executable, os.path.join(HERE, 'gen.py'), out, pf, '--size', size, '--quality', quality]
    for r in refs: cmd += ['--ref', r]
    p = subprocess.run(cmd, capture_output=True, text=True)
    os.unlink(pf)
    return out, (p.stdout.strip() or p.stderr.strip()[-400:])


# 1) character sheets
refs = {}
jobs = []
for k, r in cfg['refs'].items():
    refs[k] = os.path.join(A, f'ref_{k}.png')
    if not only or k in only: jobs.append((refs[k], r['prompt'], [], r['size'], 'high'))
with ThreadPoolExecutor(a.workers) as ex:
    for out, msg in ex.map(lambda j: run(*j), jobs): print(os.path.basename(out), msg, flush=True)
missing = [k for k, p in refs.items() if not os.path.exists(p)]
if missing: sys.exit('character sheets missing: ' + ', '.join(missing))

# 2) scenes
jobs = []
for s in cfg['scenes']:
    if only and s['id'] not in only: continue
    who = ' '.join(cfg['chars'][c] for c in s['refs'])
    prompt = s['prompt'] + ('\nCharacters: ' + who if who else '') + '\n' + cfg['style']
    jobs.append((os.path.join(A, s['id'] + '.png'), prompt, [refs[c] for c in s['refs']]))
with ThreadPoolExecutor(a.workers) as ex:
    for out, msg in ex.map(lambda j: run(*j), jobs): print(os.path.basename(out), msg, flush=True)
