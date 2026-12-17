#!/usr/bin/env python3
"""Generate one image with the OpenAI Images API.

usage: python3 gen.py <out.png> <prompt-file-or-text> [--ref a.png --ref b.png] [--size 1536x1024] [--quality medium]
With --ref the edits endpoint is used, so the character stays the same as in the reference.
Every call appends its usage to usage.jsonl next to this script.
The API key is injected by the session proxy, so a dummy bearer token is sent here.
"""
import argparse, base64, json, os, sys, time
import requests

HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('out')
ap.add_argument('prompt')
ap.add_argument('--ref', action='append', default=[])
ap.add_argument('--size', default='1536x1024')
ap.add_argument('--quality', default='medium')
ap.add_argument('--model', default='gpt-image-2')
ap.add_argument('--background', default=None)
a = ap.parse_args()

prompt = open(a.prompt).read() if os.path.exists(a.prompt) else a.prompt
H = {'Authorization': 'Bearer sk-dummy'}
t0 = time.time()
for attempt in range(3):
    if a.ref:
        files = [('image[]', (os.path.basename(p), open(p, 'rb'), 'image/png')) for p in a.ref]
        data = {'model': a.model, 'prompt': prompt, 'size': a.size, 'quality': a.quality, 'n': '1'}
        if a.background: data['background'] = a.background
        r = requests.post('https://api.openai.com/v1/images/edits', headers=H, data=data, files=files, timeout=600)
    else:
        body = {'model': a.model, 'prompt': prompt, 'size': a.size, 'quality': a.quality, 'n': 1}
        if a.background: body['background'] = a.background
        r = requests.post('https://api.openai.com/v1/images/generations', headers=H, json=body, timeout=600)
    if r.status_code == 200: break
    print('HTTP', r.status_code, r.text[:600], file=sys.stderr)
    if r.status_code < 500 and (r.status_code != 429 or 'insufficient_quota' in r.text): sys.exit(1)
    time.sleep(5 * (attempt + 1))
else:
    sys.exit(1)

j = r.json()
open(a.out, 'wb').write(base64.b64decode(j['data'][0]['b64_json']))
rec = {'out': os.path.basename(a.out), 'model': a.model, 'size': a.size, 'quality': a.quality, 'refs': len(a.ref),
       'usage': j.get('usage'), 'secs': round(time.time() - t0, 1)}
with open(os.path.join(HERE, 'usage.jsonl'), 'a') as f: f.write(json.dumps(rec) + '\n')
print(json.dumps(rec))
