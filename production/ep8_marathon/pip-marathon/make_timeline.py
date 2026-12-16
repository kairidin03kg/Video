"""lines.json (озвучка) -> timeline.js: список кадров с временем и параметрами. python3 make_timeline.py"""
import json, re, os
D = os.path.dirname(os.path.abspath(__file__))
L = json.load(open(os.path.join(D, '..', 'audio', 'out10', 'lines.json')))
lines = L['lines']; dur = L['duration']
shots = []; day = None; km = None
RUNCAMS = ['side', 'face', 'front', 'low', 'rear', 'feet', 'side', 'wide', 'face', 'top']
for i, l in enumerate(lines):
    t0 = l['start'] if i else 0.0
    t1 = lines[i + 1]['start'] if i + 1 < len(lines) else dur
    n = len(l['shots'])
    for j, sp in enumerate(l['shots']):
        tok = sp.split()
        p = dict(tmpl=tok[0])
        for kv in tok[1:]:
            if '=' in kv:
                k, v = kv.split('=', 1); p[k] = v
        # «big»/«sub» могут содержать пробелы: берём хвост после big=
        m = re.search(r'big=(.*?)(?= sub=| mood=| fx=|$)', sp); 
        if m: p['big'] = m.group(1)
        m = re.search(r'sub=(.*?)(?= mood=| fx=| big=|$)', sp)
        if m: p['sub'] = m.group(1)
        if 'day' in p: day = p['day']
        if 'km' in p: km = p['km']
        a = t0 + (t1 - t0) * j / n; b = t0 + (t1 - t0) * (j + 1) / n
        # нарезка как у Miko: длинный кадр делим на смены ракурса ~1.7 с (та же сцена, другая камера)
        parts = [dict(p)]
        if p['tmpl'] in ('run', 'stand') and b - a > 2.5:
            k = max(2, round((b - a) / 1.75))
            for q in range(1, k):
                pq = dict(p); pq['cut'] = q
                if p['tmpl'] == 'run':
                    pq['cam'] = RUNCAMS[((RUNCAMS.index(p.get('cam', 'side')) if p.get('cam', 'side') in RUNCAMS else 0) + 2 + q * 3 + i) % len(RUNCAMS)]
                else:
                    cast = [c.split(':')[0] for c in p.get('cast', 'pip').split(',')]
                    who = l['who'] if l['who'] in cast else cast[(q + i) % len(cast)]
                    opts = ['close:' + who, 'wide', 'mid', 'ots:' + cast[-1]] if len(cast) > 1 else ['close:' + who, 'wide', 'mid']
                    pq['cam'] = opts[(q + i) % len(opts)]
                    if pq['cam'] == p.get('cam'): pq['cam'] = opts[(q + i + 1) % len(opts)]
                pq.pop('fx', None) if 'flash' in p.get('fx', '') else None
                parts.append(pq)
        for q, pq in enumerate(parts):
            qa = a + (b - a) * q / len(parts); qb = a + (b - a) * (q + 1) / len(parts)
            shots.append(dict(t0=round(qa, 3), t1=round(qb, 3), line=i, idx=j, n=n, p=pq, day=day, km=km,
                              speak=l['who'], sec=l['sec'], vs=l['start'], ve=l['end'], text=l['text']))
js = "(function(){const TL=" + json.dumps(dict(duration=dur, shots=shots, lines=lines), ensure_ascii=False) + \
     ";if(typeof module!=='undefined')module.exports=TL;else globalThis.TIMELINE=TL;})();\n"
open(os.path.join(D, 'timeline.js'), 'w').write(js)
print(len(shots), 'shots,', dur, 's, avg', round(dur / len(shots), 2), 's/shot')
