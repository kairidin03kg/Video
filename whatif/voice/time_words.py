"""voice.wav + beats.json -> ../engine/vo.js with the start and end of every word. Needs: pip install openai-whisper"""
import json, os, re, difflib, whisper
here = os.path.dirname(os.path.abspath(__file__)); B = json.load(open(os.path.join(here, 'beats.json')))
r = whisper.load_model('small.en').transcribe(os.path.join(here, 'voice.wav'), word_timestamps=True)
heard = [w for s in r['segments'] for w in s['words']]; key = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
want = [(w, i) for i, b in enumerate(B) for w in b['text'].split()]
T = [None] * len(want)
for a, b, n in difflib.SequenceMatcher(None, [key(w) for w, _ in want], [key(h['word']) for h in heard], autojunk=False).get_matching_blocks():
    for q in range(n): T[a + q] = [heard[b + q]['start'], heard[b + q]['end']]
miss = sum(x is None for x in T)
for i, x in enumerate(T):                       # a word Whisper wrote differently: share the gap between its neighbours
    if x is None:
        b = B[want[i][1]]; j = next((k for k in range(i, len(T)) if T[k] and want[k][1] == want[i][1]), None)
        lo = T[i - 1][1] if i and want[i - 1][1] == want[i][1] else b['s']; hi = T[j][0] if j is not None else b['e']; T[i] = [lo, lo + (hi - lo) / ((j if j is not None else sum(1 for k in range(i, len(T)) if want[k][1] == want[i][1]) + i) - i)]
W = [[w, round(float(s), 2), round(float(e), 2), i] for (w, i), (s, e) in zip(want, T)]
assert all(a[1] <= b[1] + .05 for a, b in zip(W, W[1:])), 'word times go backwards'
open(os.path.join(here, '../engine/vo.js'), 'w').write('export const WORDS=' + json.dumps(W) + ';\nexport const BEATS=' + json.dumps([[b['s'], b['e']] for b in B]) + ';\n')
print(len(W), 'words timed,', miss, 'guessed')
