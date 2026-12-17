import json, numpy as np
R = np.array(json.load(open('m/v1_motion.json')))
fps = 30
cuts = [float(x) for x in open('/home/user/Video/analysis/competitors_2026-12/v1_cuts.txt').read().split()]
cutf = sorted(set(int(round(c * fps)) for c in cuts))
mad, res, tx, ty, sc, rot = R[:, 1], R[:, 2], R[:, 3], R[:, 4], R[:, 5], R[:, 6]
N = len(R) + 1
bounds = [0] + cutf + [N]
shots = []
for a, b in zip(bounds[:-1], bounds[1:]):
    # frame pairs strictly inside the shot: pair k compares frame k and k+1 (row index k-1 compares k-1,k). Use rows a..b-2 (frames a..b-1)
    idx = np.arange(a + 1, b) - 1
    idx = idx[(idx >= 0) & (idx < len(R))]
    if len(idx) < 3: continue
    m = mad[idx]; r = res[idx]
    held = np.mean(m < 0.25)
    changed = m >= 0.25
    cam_t = np.hypot(tx[idx], ty[idx])
    zoom = float(np.prod(np.where(sc[idx] > 0, sc[idx], 1.0)))
    panx = float(np.sum(tx[idx])); pany = float(np.sum(ty[idx]))
    # jitter: deviation of per-frame translation from its 7-frame moving average
    k = 7
    if len(idx) > k:
        sm = np.convolve(tx[idx], np.ones(k) / k, 'same'); sm2 = np.convolve(ty[idx], np.ones(k) / k, 'same')
        jit = float(np.mean(np.hypot(tx[idx] - sm, ty[idx] - sm2)[k:-k])) if len(idx) > 2 * k + 1 else 0.0
    else: jit = 0.0
    # local motion: residual on frames that change
    loc = float(np.mean(r[changed])) if changed.any() else 0.0
    # cadence: among frames, fraction of pairs where the residual (local) is near zero but camera moves
    shots.append(dict(t0=a / fps, t1=b / fps, dur=(b - a) / fps, held=float(held), zoom=zoom, panx=panx, pany=pany, jit=jit, loc=loc,
                      camspeed=float(np.mean(cam_t)), maxmad=float(m.max())))
json.dump(shots, open('m/v1_shots.json', 'w'))
S = shots
dur = np.array([s['dur'] for s in S])
print('shots', len(S), 'mean', dur.mean().round(2), 'median', np.median(dur).round(2))
def cls(s):
    if s['held'] > 0.9: return 'static'
    z = abs(s['zoom'] - 1) > 0.03; p = abs(s['panx']) > 8 or abs(s['pany']) > 8
    if s['loc'] < 0.8 and (z or p): return 'camera-move on still'
    if s['loc'] < 0.8: return 'near-static (small fx)'
    return 'local animation'
from collections import Counter
C = Counter(cls(s) for s in S); T = Counter()
for s in S: T[cls(s)] += s['dur']
for k, v in C.most_common(): print(f'{k:26s} {v:4d} shots  {T[k]/60:5.1f} min  {100*T[k]/dur.sum():4.1f}%')
z = [s for s in S if abs(s['zoom'] - 1) > 0.03]
print('zoom in', sum(1 for s in z if s['zoom'] > 1), 'zoom out', sum(1 for s in z if s['zoom'] < 1))
print('pan >8px', sum(1 for s in S if abs(s['panx']) > 8 or abs(s['pany']) > 8))
print('shake (jitter>0.6)', sum(1 for s in S if s['jit'] > 0.6))
# hold fraction overall
print('frames held overall %.1f%%' % (100 * np.mean(mad < 0.25)))
