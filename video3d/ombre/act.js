// Ombre: универсальный актёр. Путь по ключам → шаговый движок, жесты по времени, взгляд, речь по огибающей голоса, моргание.
// Время — абсолютное время озвучки (с). Оси: вперёд +Z, yaw — поворот вокруг Y.
import * as THREE from 'three';
import { makeHero, applyPose } from '../part2/hero2.js';
import { basePose, mixPose, patchPose, cl, smooth, smoother, seg, springStep, keyTrack, ANK } from '../part2/pose.js';

export let ENV = []; export function setEnv(e) { ENV = e; }
const envAt = t => { const f = t * 30, i = Math.floor(f); return (ENV[i] || 0) * (1 - (f - i)) + (ENV[i + 1] || 0) * (f - i); };

function vnoise(seed) { const R = []; let s = seed * 9301 + 49297; for (let i = 0; i < 512; i++) { s = (s * 16807) % 2147483647; R.push(s / 2147483647 * 2 - 1); }
  return x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); const a = R[((i % 512) + 512) % 512], b = R[(((i + 1) % 512) + 512) % 512]; return a + (b - a) * u; }; }
const NZ = Array.from({ length: 40 }, (_, i) => vnoise(i + 3));

const HZ = 60;
// шаговый движок (как в части 2), обобщён: posAt(t) → [x,z]
function gait(posAt, wA, wB, k = 1) {
  const n = Math.max(2, Math.ceil((wB - wA) * HZ) + 1); const S = new Float64Array(n + 1), PX = new Float64Array(n + 1), PZ = new Float64Array(n + 1);
  let s = 0; for (let i = 0; i <= n; i++) { const [x, z] = posAt(wA + i / HZ); if (i) s += Math.hypot(x - PX[i - 1], z - PZ[i - 1]); S[i] = s; PX[i] = x; PZ[i] = z; }
  const at = w => { const f = cl((w - wA) * HZ, 0, n - .001), i = Math.floor(f), u = f - i; return S[i] + (S[i + 1] - S[i]) * u; };
  const posS = s0 => { let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] < s0) lo = m; else hi = m; } const u = S[hi] > S[lo] ? (s0 - S[lo]) / (S[hi] - S[lo]) : 0; return [PX[lo] + (PX[hi] - PX[lo]) * u, PZ[lo] + (PZ[hi] - PZ[lo]) * u]; };
  const spd = w => (at(w + .05) - at(w - .05)) / .1;
  const out = []; let phi = .62; const plant = {}, lift = {}, prev = { L: true, R: true };
  for (let i = 0; i <= n; i++) { const w = wA + i / HZ, v = spd(w) / k;
    const run = cl((v - 1.5) / 1.4), c = v < .05 ? 0 : ((1.7 + .55 * v) * (1 - run) + (3.45 + .15 * v) * run) / Math.sqrt(k), duty = .62 * (1 - run) + .36 * run; phi += c / 2 / HZ; const T = c > 0 ? 2 / c : 1;
    const g = { v, run, phi, duty, feet: {} };
    for (const [f, off, lat] of [['L', 0, 1], ['R', .5, -1]]) { const pf = ((phi - off) % 1 + 1) % 1, inSt = pf < duty, latW = ((.05 * run + .085 * (1 - run)) * lat) * k;
      if (inSt && (!prev[f] || !plant[f])) plant[f] = { s: at(Math.min(wB, w + duty * T / 2)) + .02 * k, lat: latW };
      if (!inSt && prev[f]) lift[f] = { s: plant[f] ? plant[f].s : at(w) }; prev[f] = inSt;
      let fs, fy = 0, pitch = 0, fl = latW;
      if (inSt) { fs = plant[f].s; fl = plant[f].lat; const u = pf / duty; pitch = u < .15 ? -(.18 + .12 * (1 - run)) * (1 - u / .15) : u > .55 ? (.85 * run + .5 * (1 - run)) * smooth((u - .55) / .45) : 0;
        if (pitch > 0) { fy = .115 * k * Math.sin(pitch); fs -= .115 * k * (1 - Math.cos(pitch)); } else fy = .06 * k * Math.sin(-pitch); }
      else { const u = (pf - duty) / (1 - duty), wn = w + (1 - pf) * T, sN = at(Math.min(wB, wn + duty * T / 2)) + .02 * k, s0 = lift[f] ? lift[f].s : at(w); fs = s0 + (sN - s0) * smoother(u);
        fy = k * (.115 * Math.sin(.85 * run + .5 * (1 - run)) * (1 - u) + (.1 + .16 * run) * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.08)), .9)); pitch = (.85 * run + .5 * (1 - run)) * (1 - smooth(u * 1.6)) - .25 * smooth((u - .7) / .3); }
      const [fx, fz] = posS(fs), [ax, az] = posS(fs + .05), fyw = Math.atan2(ax - fx, az - fz);
      g.feet[f] = { x: fx + Math.cos(fyw) * fl, z: fz - Math.sin(fyw) * fl, y: fy, pitch, inSt }; }
    out.push(g); }
  return w => out[Math.round(cl((w - wA) * HZ, 0, n))];
}
const toW = (x, z, yaw, lx, lz) => [x + Math.cos(yaw) * lx + Math.sin(yaw) * lz, z - Math.sin(yaw) * lx + Math.cos(yaw) * lz];
export function feetLocal(p, x, z, yaw, floor, L, R, k = 1) { for (const [f, d] of [['L', L], ['R', R]]) { const [wx, wz] = toW(x, z, yaw, d[0] * k, d[2] * k); p['foot' + f] = { x: wx, y: floor + d[1] * k, z: wz, pitch: d[3] || 0, roll: 0, yaw: 0, knee: d[4] || 0 }; } }

// ---------- жесты: (p, k, u, t, a) — k вес, u доля 0..1 внутри интервала, a параметры
const A0 = { swing: 0, out: .1, twist: 0, elbow: .12, curl: .35, thumbUp: 0, wristX: 0, wristZ: 0 };
export const G = {
  wave: (p, k, u, t, a) => patchPose(p, { [a.L ? 'armL' : 'armR']: { swing: -2.7, out: .45 + .35 * Math.sin(t * 13), elbow: .5 + .35 * Math.sin(t * 13), curl: 0, twist: .2 }, face: { smile: 1, open: .35 } }, k),
  point: (p, k, u, t, a) => patchPose(p, { [a.L ? 'armL' : 'armR']: { swing: -(a.up ?? 1.5), out: a.out ?? .25, elbow: .08, curl: .85, twist: .3, thumbUp: 0 }, chestY: (a.L ? 1 : -1) * .15 }, k),
  surprise: (p, k, u, t) => { const s = springStep(u * 1.2, .35, 14); patchPose(p, { spineX: -.18 * s, chestX: -.1 * s, neckX: .12 * s, hipY: -.03 * s, armL: { swing: -1.4 * s, out: .75, elbow: 1.3, curl: .05 }, armR: { swing: -1.4 * s, out: .75, elbow: 1.3, curl: .05 }, face: { wide: 1, open: .65, brow: 1.1, smile: -.2 } }, k); },
  shock: (p, k) => patchPose(p, { spineX: -.1, armL: { swing: -.6, out: .5, elbow: .4, curl: 0 }, armR: { swing: -.6, out: .5, elbow: .4, curl: 0 }, face: { wide: 1, open: .5, brow: 1.1, smile: -.3 } }, k),
  laugh: (p, k, u, t) => { const lb = Math.abs(Math.sin(t * 10)); patchPose(p, { spineX: -.12 - .07 * lb, chestX: -.08, neckX: -.18 - .08 * lb, hipY: .012 * lb - .01, armL: { swing: -.8, out: .35, elbow: 1.4, curl: .7 }, armR: { swing: -.8, out: .35, elbow: 1.4, curl: .7 }, face: { blink: 1, smile: 1, open: .45 + .35 * lb } }, k); },
  giggle: (p, k, u, t) => { const lb = Math.abs(Math.sin(t * 12)); patchPose(p, { spineX: .1 + .04 * lb, neckX: .05, armR: { swing: -1.3, out: .15, elbow: 2.0, curl: .8 }, face: { blink: .9, smile: 1, open: .2 + .2 * lb } }, k); },
  hips: (p, k) => patchPose(p, { armL: { swing: .1, out: .75, elbow: 1.5, curl: .8, twist: -.4 }, armR: { swing: .1, out: .75, elbow: 1.5, curl: .8, twist: -.4 }, chestX: -.04 }, k),
  shrug: (p, k, u) => { const s = Math.sin(Math.PI * cl(u * 1.6)); patchPose(p, { chestX: -.05, neckZ: .12 * s, armL: { swing: -.5, out: .55, elbow: 1.5, curl: 0, twist: -.6 }, armR: { swing: -.5, out: .55, elbow: 1.5, curl: 0, twist: -.6 }, face: { brow: .9, smile: .5, browIn: -.3 } }, k); patchPose(p, { hipY: .015 * s }, k); },
  think: (p, k) => patchPose(p, { armR: { swing: -1.1, out: .1, elbow: 2.3, curl: .6, twist: .4 }, armL: { swing: -.4, out: .2, elbow: 1.5, curl: .7 }, neckZ: .1, face: { lookY: .4, lookX: .3, browIn: .5 } }, k),
  stretch: (p, k, u) => { const s = Math.sin(Math.PI * u); patchPose(p, { spineX: -.18 * s, chestX: -.12 * s, neckX: -.15 * s, armL: { swing: -2.9, out: .35, elbow: .2, curl: .2 }, armR: { swing: -2.9, out: .35, elbow: .2, curl: .2 }, face: { blink: .9, open: .9 * s, smile: -.1 } }, k); },
  yawn: (p, k, u) => { const s = Math.sin(Math.PI * u); patchPose(p, { neckX: -.2 * s, armR: { swing: -1.6, out: .15, elbow: 2.2, curl: .2 }, face: { blink: 1, open: 1 * s } }, k); },
  chew: (p, k, u, t) => patchPose(p, { face: { open: .15 + .2 * Math.abs(Math.sin(t * 9)), smile: .5 } }, k),
  eat: (p, k, u, t) => { const b = .5 + .5 * Math.sin(t * 3.5); patchPose(p, { armR: { swing: -1.2 - .3 * b, out: .1, elbow: 2.1 + .3 * b, curl: .8, twist: .3 }, face: { open: .1 + .3 * Math.abs(Math.sin(t * 8)), smile: .6 } }, k); },
  hug: (p, k) => patchPose(p, { spineX: .12, armL: { swing: -1.45, out: .2, elbow: 1.6, curl: .4, twist: .9 }, armR: { swing: -1.45, out: .2, elbow: 1.6, curl: .4, twist: .9 }, face: { blink: 1, smile: 1 } }, k),
  knock: (p, k, u, t, a) => { const ts = a.ts || []; let h = 0; for (const x of ts) { const d = t - x; if (d > -.12 && d < .15) h = Math.max(h, d < 0 ? 1 + d / .12 : 1 - d / .15); }
    patchPose(p, { [a.L ? 'armL' : 'armR']: { swing: -1.55 - .2 * (1 - h), out: .3, elbow: 1.3 - .5 * h, curl: 1, twist: .4 }, chestY: (a.L ? 1 : -1) * .2 }, k); },
  knockSide: (p, k, u, t, a) => { const ts = a.ts || []; let h = 0; for (const x of ts) { const d = t - x; if (d > -.12 && d < .15) h = Math.max(h, d < 0 ? 1 + d / .12 : 1 - d / .15); }
    patchPose(p, { [a.L ? 'armL' : 'armR']: { swing: -.25, out: 1.25 + .25 * h, elbow: 1.2 - .4 * h, curl: 1, twist: 0 } }, k); },
  leap: (p, k, u, t, a) => { patchPose(p, { hipPitch: .5, spineX: .3, neckX: -.5, armL: { swing: -2.6, out: .3, elbow: .2, curl: .1 }, armR: { swing: -2.6, out: .3, elbow: .2, curl: .1 }, face: { wide: .5, smile: .8 } }, k);
    const q = { footL: p.footL, footR: p.footR }; const pS = {}; feetLocal(pS, p.x, p.z, p.yaw, p.y, [.09, .25, -.3, 1.2], [-.09, .15, -.4, 1.4]); p.footL = mixPose(q.footL, pS.footL, k, {}); p.footR = mixPose(q.footR, pS.footR, k, {}); },
  holdUp: (p, k, u, t, a) => patchPose(p, { [a.L ? 'armL' : 'armR']: { swing: -2.9, out: .25, elbow: .15, curl: .9, twist: .2 }, neckX: -.25, face: { lookY: .6 } }, k),
  carry: (p, k) => patchPose(p, { armL: { swing: -.9, out: .25, elbow: 1.4, curl: .7, twist: .6 }, armR: { swing: -.9, out: .25, elbow: 1.4, curl: .7, twist: .6 } }, k),
  carryR: (p, k) => patchPose(p, { armR: { swing: -.8, out: .2, elbow: 1.5, curl: .9, twist: .5 } }, k),
  reach: (p, k, u, t, a) => patchPose(p, { [a.L ? 'armL' : 'armR']: { swing: -(a.up ?? 1.35), out: a.out ?? .15, elbow: .15, curl: .15, twist: .2 }, spineX: .1, chestX: .05 }, k),
  give: (p, k) => patchPose(p, { armL: { swing: -1.2, out: .15, elbow: .5, curl: .3, twist: .8 }, armR: { swing: -1.2, out: .15, elbow: .5, curl: .3, twist: .8 }, spineX: .1, face: { smile: .7 } }, k),
  puppet: (p, k, u, t) => { const a = Math.sin(t * 3), b = Math.sin(t * 3 + 1.4); patchPose(p, { armL: { swing: -1.9 + .3 * a, out: .35, elbow: 1.0 + .3 * b, curl: .2 + .3 * a, wristX: .5 * b }, armR: { swing: -1.9 + .3 * b, out: .35, elbow: 1.0 + .3 * a, curl: .2 + .3 * b, wristX: .5 * a }, face: { smile: .9, open: .3 } }, k); },
  scratch: (p, k, u, t) => patchPose(p, { armR: { swing: -2.4, out: .9, elbow: 2.2, curl: .5 + .3 * Math.sin(t * 20), twist: .3 }, neckZ: .15, face: { browIn: .5, squint: .3, smile: -.1, lookY: .3 } }, k),
  sad: (p, k) => patchPose(p, { spineX: .15, neckX: .35, headX: .1, armL: { swing: .05, out: .05, elbow: .3 }, armR: { swing: .05, out: .05, elbow: .3 }, face: { smile: -.6, brow: .3, browIn: .9, lookY: -.4 } }, k),
  nod: (p, k, u, t) => patchPose(p, { neckX: .18 * Math.max(0, Math.sin(t * 9)), face: { smile: .2 } }, k),
  shake: (p, k, u, t) => patchPose(p, { neckY: .35 * Math.sin(t * 11), face: { browIn: .5, smile: -.2 } }, k),
  cheer: (p, k, u, t) => { const b = Math.abs(Math.sin(t * 7)); patchPose(p, { hipY: .03 * b, armL: { swing: -2.8, out: .55, elbow: .3 + .3 * b, curl: 1 }, armR: { swing: -2.8, out: .55, elbow: .3 + .3 * b, curl: 1 }, face: { smile: 1, open: .7, wide: .5 } }, k); },
  clap: (p, k, u, t) => { const c = .5 + .5 * Math.sin(t * 16); patchPose(p, { armL: { swing: -1.3, out: .1 + .25 * c, elbow: 1.2, curl: .1, twist: .9 }, armR: { swing: -1.3, out: .1 + .25 * c, elbow: 1.2, curl: .1, twist: .9 }, face: { smile: 1, open: .4 } }, k); },
  freeze: (p, k) => patchPose(p, { spineX: -.02, armL: { swing: 0, out: .02, elbow: .02, curl: .1 }, armR: { swing: 0, out: .02, elbow: .02, curl: .1 }, neckX: 0, headX: 0, face: { wide: .8, smile: 0 } }, k),
  drive: (p, k, u, t, a) => patchPose(p, { armL: { swing: -1.35, out: .25, elbow: .7, curl: .9 }, armR: { swing: -1.35, out: .25, elbow: .7, curl: .9 } }, k),
  write: (p, k, u, t) => patchPose(p, { armR: { swing: -2.0 + .15 * Math.sin(t * 5), out: .35 + .2 * Math.sin(t * 3.3), elbow: .6, curl: .9, twist: .3 } }, k),
  explain: (p, k, u, t) => patchPose(p, { armL: { swing: -.8 + .2 * Math.sin(t * 3), out: .3, elbow: 1.3, curl: .2, twist: -.5 }, armR: { swing: -.7 + .25 * Math.sin(t * 3.7 + 1), out: .3, elbow: 1.2, curl: .2, twist: -.5 } }, k),
  cover: (p, k) => patchPose(p, { armL: { swing: -1.5, out: .05, elbow: 2.4, curl: .2, twist: .6 }, armR: { swing: -1.5, out: .05, elbow: 2.4, curl: .2, twist: .6 }, face: { wide: 1 } }, k),
  fear: (p, k, u, t) => patchPose(p, { spineX: .2, hipY: -.08, neckX: .1, armL: { swing: -1.6, out: .05, elbow: 2.3, curl: .9, twist: .5 }, armR: { swing: -1.6, out: .05, elbow: 2.3, curl: .9, twist: .5 }, chestZ: .02 * Math.sin(t * 40), face: { wide: 1, open: .3, brow: 1, browIn: .8, smile: -.6 } }, k),
  crouch: (p, k) => patchPose(p, { hipY: -.22, hipPitch: .3, spineX: .3, neckX: -.3, armL: { swing: -.9, out: .2, elbow: .8 }, armR: { swing: -.9, out: .2, elbow: .8 } }, k),
  lookDown: (p, k) => patchPose(p, { neckX: .45, headX: .15, spineX: .08, face: { lookY: -.6 } }, k),
  lookUp: (p, k) => patchPose(p, { neckX: -.4, headX: -.1, face: { lookY: .6, wide: .4 } }, k),
  flash: (p, k, u, t, a) => patchPose(p, { [a.L ? 'armL' : 'armR']: { swing: -1.4, out: .12, elbow: .35, curl: 1, twist: .2 } }, k),
  phone: (p, k) => patchPose(p, { armR: { swing: -1.3, out: .1, elbow: 1.6, curl: .9, twist: .7 }, neckX: .25, face: { lookY: -.4 } }, k),
  tap: (p, k, u, t, a) => { const ts = a.ts || []; let h = 0; for (const x of ts) { const d = t - x; if (d > -.1 && d < .14) h = Math.max(h, d < 0 ? 1 + d / .1 : 1 - d / .14); } patchPose(p, { armR: { swing: -1.1 + .2 * h, out: .15, elbow: 1.1 - .3 * h, curl: .9, twist: .5 } }, k); },
  open: (p, k, u) => patchPose(p, { armL: { swing: -1.6, out: .3 + .5 * smooth(u * 2), elbow: .5, curl: .3 }, armR: { swing: -1.6, out: .3 + .5 * smooth(u * 2), elbow: .5, curl: .3 }, spineX: .12 }, k),
  run: (p, k) => p, // бег задаётся путём
  hand: (p, k, u, t, a) => patchPose(p, { [a.L ? 'armL' : 'armR']: { swing: -.35, out: .35, elbow: .2, curl: .6, twist: .3 } }, k),
  sigh: (p, k, u) => { const s = Math.sin(Math.PI * u); patchPose(p, { chestX: -.06 * s, neckX: -.15 * s + .1 * (1 - s), armL: { swing: .05 }, armR: { swing: .05 }, face: { blink: .7, smile: -.1, open: .25 * s } }, k); },
  wink: (p, k) => patchPose(p, { face: { smile: 1, squint: .7 } }, k),
  sleep: (p, k, u, t) => patchPose(p, { face: { blink: 1, smile: .3, open: .05 + .05 * Math.sin(t * 1.5) } }, k),
  bark: (p, k, u, t) => p,
};

// ---------- актёр
// spec: { model:{...makeHero opts} | shadow:true, scale, path:[[t,x,z]], yaw:[[t,yaw]], floor, acts:[[name,t0,t1,{...}]], look:[[t0,t1,target]], talk:[[t0,t1]], face:[[t,{...}]], hide:[[t0,t1]], sit:[[t0,t1,{y,..}]], y:[[t,y]] }
export const CUR = { root: null }; export function stage(r) { CUR.root = r; }
export function makeActor(spec, parent = CUR.root) {
  const A = spec.shadow ? makeShadow(spec) : makeHero(Object.assign({ noPack: true }, spec.model || {}));
  parent.add(A.root); const k = spec.scale || 1; if (k !== 1) A.root.scale.setScalar(k); const tall = spec.model?.tall; if (tall) { A.root.scale.y *= tall; A.J.head.scale.y /= tall; }
  const path = (spec.path || [[0, 0, 0]]).slice().sort((a, b) => a[0] - b[0]);
  const PX = keyTrack(path.map(r => [r[0], r[1]])), PZ = keyTrack(path.map(r => [r[0], r[2]]));
  const t0 = path[0][0] - 1, t1 = path[path.length - 1][0] + 1;
  const linear = spec.linear; // прямые отрезки вместо сплайна (бег по дорожке)
  const lin = (t, j) => { if (t <= path[0][0]) return path[0][j]; for (let i = 0; i < path.length - 1; i++) if (t <= path[i + 1][0]) { const u = (t - path[i][0]) / (path[i + 1][0] - path[i][0]); return path[i][j] + (path[i + 1][j] - path[i][j]) * smooth(u); } return path[path.length - 1][j]; };
  const posAt = t => linear ? [lin(t, 1), lin(t, 2)] : [PX(t), PZ(t)];
  const GA = path.length > 1 ? gait(posAt, t0, t1, k) : null;
  const yawK = spec.yaw ? keyTrack(spec.yaw.map(r => [r[0], r[1]])) : null;
  const yK = spec.y ? keyTrack(spec.y.map(r => [r[0], r[1]])) : null;
  // направление движения (сглаженное)
  const moveYaw = t => { const [a, b] = posAt(t - .15), [c, d] = posAt(t + .15); const dx = c - a, dz = d - b; return Math.hypot(dx, dz) > .02 ? Math.atan2(dx, dz) : null; };
  let lastYaw = spec.yaw ? spec.yaw[0][1] : 0;
  const faceK = spec.face ? spec.face.map(r => r) : [];
  const life = spec.life ?? 1, seed = (spec.seed || 1) % 30;
  const blinkP = 2.6 + (seed % 5) * .37;
  const X = { spec, A, k, posAt };
  X.pose = (t, targets) => {
    let p = basePose(); const [x, z] = posAt(t); const g = GA ? GA(t) : null; const v = g ? g.v : 0, run = g ? g.run : 0, act = cl(v / .9);
    let yaw; const my = moveYaw(t);
    if (yawK && (!my || spec.yawLock)) yaw = yawK(t); else if (my !== null && act > .15) yaw = my; else yaw = yawK ? yawK(t) : (spec.yaw0 ?? 0);
    if (spec.yawLock && yawK) yaw = yawK(t);
    const floor = (typeof spec.floor === 'function' ? spec.floor(x, z, t) : (spec.floor || 0)) + (yK ? yK(t) : 0);
    const fwd = g ? Math.cos(2 * Math.PI * (g.phi - .03)) : 0, bob = g ? Math.cos(4 * Math.PI * (g.phi - g.duty / 2)) : 0;
    patchPose(p, { x, z, yaw, y: floor,
      hipY: act * (-(.025 + .03 * run) - (.022 + .018 * run) * bob), hipYaw: act * -(.07 + .06 * run) * fwd, hipRoll: act * .045 * Math.cos(4 * Math.PI * ((g ? g.phi : 0) - .1)) * (1 - .5 * run), hipPitch: act * (.05 + .07 * run),
      spineX: act * (.04 + .12 * run), chestX: act * (.03 + .08 * run), chestY: act * (.1 + .08 * run) * fwd, neckY: act * -(.06 + .05 * run) * fwd, neckX: -act * (.05 + .13 * run), headX: -act * .03 * bob,
      armL: { swing: act * (.95 * run + .4 * (1 - run)) * fwd, out: .12 + .06 * run, elbow: .25 + act * (1.25 * run + .15), curl: .4 + .55 * run, twist: .25 * run },
      armR: { swing: -act * (.95 * run + .4 * (1 - run)) * fwd, out: .12 + .06 * run, elbow: .25 + act * (1.25 * run + .15), curl: .4 + .55 * run, twist: .25 * run },
      face: { open: .15 * run + .04, smile: spec.smile ?? .35 } });
    // стопы
    const st = 1 - smooth(act);
    if (g) for (const f of ['L', 'R']) { const ft = g.feet[f]; p['foot' + f] = { x: ft.x, y: floor + ANK * k + ft.y, z: ft.z, pitch: ft.pitch, roll: 0, yaw: 0, knee: 0 }; }
    if (st > 0) { const pS = basePose(); feetLocal(pS, x, z, yaw, floor, [.085, ANK, -.01], [-.085, ANK, .02], k); if (g) for (const f of ['L', 'R']) p['foot' + f] = mixPose(p['foot' + f], pS['foot' + f], st, {}); else { p.footL = pS.footL; p.footR = pS.footR; } }
    // жизнь
    const L = (j, sc) => NZ[(j + seed) % 40](t * sc);
    patchPose(p, { hipX: .012 * L(0, .5), hipRoll: .02 * L(1, .45), chestX: .015 * L(3, .9), chestY: .04 * L(6, .3), headY: .06 * L(4, .35), headZ: .035 * L(5, .4), armL: { swing: .05 * L(7, .6) }, armR: { swing: .05 * L(8, .55) }, face: { lookX: .15 * L(4, .5) } }, st * life);
    // дыхание
    p.chestX += .01 * Math.sin(t * 1.7 + seed);
    // сидит
    for (const s of spec.sit || []) { const kk = smooth(seg(t, s[0] - .3, s[0])) * (1 - smooth(seg(t, s[1], s[1] + .3))); if (kk <= 0) continue;
      const sp = basePose(); patchPose(sp, p); const sy = s[2]?.y ?? .45; const kick = s[2]?.kick ?? .1;
      patchPose(sp, { hipY: -(DIMH - (sy + .1) / k) + (s[2]?.hy || 0), hipZ: -.02, hipPitch: -.06, spineX: .06, armL: { swing: -.55, out: .18, elbow: .85, curl: .5 }, armR: { swing: -.55, out: .18, elbow: .85, curl: .5 } });
      const k1 = kick * Math.sin(t * 7 + seed), k2 = kick * Math.sin(t * 7 + seed + 2.6), ay = Math.max(ANK, (sy + .1) / k - .3);
      if (s[2]?.feet === 'floor' || ay <= ANK + .01) feetLocal(sp, x, z, yaw, floor, [.09, ANK, .36], [-.09, ANK, .36], k);
      else feetLocal(sp, x, z, yaw, floor, [.09, ay + .05 * k1, .3 + .06 * k1, -.3 + .3 * k1], [-.09, ay + .05 * k2, .3 + .06 * k2, -.3 + .3 * k2], k);
      mixPose(p, sp, kk, p); }
    // лёжа (сон)
    for (const s of spec.lie || []) { const kk = smooth(seg(t, s[0] - .4, s[0])) * (1 - smooth(seg(t, s[1], s[1] + .4))); if (kk <= 0) continue;
      p.rootX = -Math.PI / 2 * kk * (s[2]?.dir ?? 1); p.y += (s[2]?.y ?? .5) * kk; patchPose(p, { armL: { swing: -.2, out: .2, elbow: .6 }, armR: { swing: -.2, out: .25, elbow: .5 } }, kk);
      // ноги вдоль тела: стопы туда, куда «вниз» в лежачей позе
      const dr = s[2]?.dir ?? 1; const [fx, fz] = toW(x, z, yaw, 0, -.08 * k * dr); if (kk > .5) p.pole = [0, 1, 0];
      for (const f of ['L', 'R']) { const [ox, oz] = toW(fx, fz, yaw, f === 'L' ? .085 * k : -.085 * k, 0); const fp = { x: ox, y: p.y + .06 * k, z: oz, pitch: -Math.PI / 2 * dr, roll: 0, yaw: 0, knee: 0 }; p['foot' + f] = mixPose(p['foot' + f], fp, kk, {}); } }
    // жесты
    for (const a of spec.acts || []) { const [nm, a0, a1, prm = {}] = a; const fi = prm.fi ?? .2, fo = prm.fo ?? .25; if (t < a0 - fi || t > a1 + fo) continue;
      const kk = smooth(seg(t, a0 - fi, a0)) * (1 - smooth(seg(t, a1, a1 + fo))) * (prm.w ?? 1); const u = cl((t - a0) / Math.max(.01, a1 - a0)); if (G[nm]) G[nm](p, kk, u, t, prm); }
    // взгляд
    for (const lk of spec.look || []) { const [a0, a1, tg, prm = {}] = lk; if (t < a0 - .3 || t > a1 + .3) continue; const kk = smooth(seg(t, a0 - .3, a0)) * (1 - smooth(seg(t, a1, a1 + .3)));
      let P3 = Array.isArray(tg) ? tg : targets && targets[tg] ? targets[tg](t) : null; if (!P3) continue;
      const hy = p.y + (prm.h ?? 1.15) * k; const dx = P3[0] - x, dz = P3[2] - z, dy = P3[1] - hy; let ang = Math.atan2(dx, dz) - yaw; ang = Math.atan2(Math.sin(ang), Math.cos(ang));
      const ty = cl(ang, -2.2, 2.2), tp = Math.atan2(dy, Math.hypot(dx, dz) + .01);
      patchPose(p, { neckY: ty * .5, headY: ty * .3, chestY: ty * .2, neckX: -tp * .6, face: { lookX: cl(ty, -1, 1) * .5, lookY: cl(tp * 1.3, -1, 1) } }, kk); }
    // лицо по ключам (ступеньки с плавностью)
    if (faceK.length) { let prev = null, next = null; for (const f of faceK) { if (f[0] <= t) prev = f; else { next = f; break; } }
      if (prev) { const w = next ? smooth(seg(t, next[0] - .25, next[0])) : 0; patchPose(p, { face: prev[1] }, 1 - w); if (next) patchPose(p, { face: next[1] }, w); else patchPose(p, { face: prev[1] }, 1); } }
    // речь: рот по огибающей голоса
    for (const tk of spec.talk || []) { if (t >= tk[0] && t <= tk[1]) { const e = envAt(t); p.face.open = Math.max(p.face.open, cl(e * .85)); p.face.wideM = (p.face.wideM || 0) + .2 * e; p.headX += .04 * Math.sin(t * 7) * e; p.neckY += .05 * Math.sin(t * 2.3); } }
    // моргание
    const ph = ((t + seed * .37) % blinkP) / blinkP; const bl = ph > .955 ? 1 - Math.abs(ph - .977) / .022 : 0; p.face.blink = Math.max(p.face.blink || 0, cl(bl));
    // облако/хвосты: процедурная пружина от ускорения корпуса
    const [ax, az] = posAt(t - .08), [cx, cz] = posAt(t + .08); const vx = (cx - ax) / .16, vz = (cz - az) / .16; const fv = vx * Math.sin(yaw) + vz * Math.cos(yaw), sv = vx * Math.cos(yaw) - vz * Math.sin(yaw);
    const bounce = act * Math.sin(4 * Math.PI * (g ? g.phi : 0)) * (.1 + .2 * run);
    p.sec = { tailX: [0, 1, 2, 3].map(i => .15 - .08 * cl(fv / 3, -1, 1.5) * (i ? .6 : 1) + bounce * (i ? .5 : 1) + .05 * Math.sin(t * 2.1 + i)), tailZ: [0, 1, 2, 3].map(i => -.06 * cl(sv / 2, -1, 1) + .03 * Math.sin(t * 1.7 + i * 1.3)), packX: 0, packZ: 0, packY: 0 };
    p.hidden = false; for (const h of spec.hide || []) if (t >= h[0] && t < h[1]) p.hidden = true;
    if (t < (spec.from ?? -1e9) || t > (spec.to ?? 1e9)) p.hidden = true;
    return p;
  };
    X.apply = (t, targets) => { const p = X.pose(t, targets); X.last = p; A.root.visible = !p.hidden; if (p.hidden) return p; applyPose(A, p); A.root.scale.setScalar(k); if (tall) A.root.scale.y = k * tall; if (spec.post) spec.post(X, t, p); return p; };
  // голова в мире (для взглядов других)
  X.head = t => { if (X.lastT !== undefined && Math.abs(X.lastT - t) < .25 && A.root.visible !== false) { const v = new THREE.Vector3(); A.J.head.getWorldPosition(v); return [v.x, v.y + .12 * k, v.z]; } const [x, z] = posAt(t); const fl = typeof spec.floor === 'function' ? spec.floor(x, z, t) : (spec.floor || 0); const v = new THREE.Vector3(x, fl + (yK ? yK(t) : 0) + 1.12 * k, z); return v.toArray(); };
  X.hand = (side = 'R') => { const v = new THREE.Vector3(); A.J['wrist' + side].getWorldPosition(v); return v; };
  return X;
}
const DIMH = 0.665;

// ---------- Тень: тёмный силуэт героини с двумя светящимися глазами
const SHM = new THREE.MeshBasicMaterial({ color: 0x3e2e96 });
export function makeShadow(spec) {
  const A = makeHero({ noPack: true });
  const rm = []; A.root.traverse(o => { if (o.isMesh) { if (o.userData.ink) rm.push(o); else { o.material = SHM; o.castShadow = false; o.receiveShadow = false; } } });
  rm.forEach(o => o.parent.remove(o));
  // глаза-светлячки
  const eyeM = new THREE.MeshBasicMaterial({ color: 0xfffbe0 }); A.eyes = [];
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.034, 16, 12), eyeM); e.position.set(sx * .075, .02, .2); e.scale.set(1, 1.35, .4); A.J.face.add(e); A.eyes.push(e); }
  // мягкое свечение-ореол (контур сумерек)
  const halo = new THREE.MeshBasicMaterial({ color: 0xb08cff, transparent: true, opacity: .42, side: THREE.BackSide, depthWrite: false });
  A.root.traverse(o => { if (o.isMesh && o.material === SHM && !A.eyes.includes(o)) { const h = new THREE.Mesh(o.geometry, halo); h.scale.setScalar(1.06); h.userData.ink = true; o.add(h); } });
  A.isShadow = true; return A;
}
// плоская тень на стене/полу: сплющить корень по оси, перпендикулярной поверхности
export function flatten(X, axis = 'z', f = .06) { const r = X.A.root; const k = X.k; r.scale.set(k, k, k); r.scale[axis] = k * f; }

// ---------- реквизит в руке
export function attach(X, side, obj, pos = [0, -.07, .02], rot = [0, 0, 0]) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.set(...rot); g.add(obj); X.A.J['wrist' + side].add(g); return g; }
