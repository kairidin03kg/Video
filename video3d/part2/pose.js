// Поза героини: набор чисел. Смешивание поз, кривые.
export const ANK = 0.074; // высота голеностопа над землёй, когда подошва на полу
const arm = () => ({ swing: 0, out: .1, twist: 0, elbow: .12, foreTwist: 0, wristX: 0, wristZ: 0, curl: .35, thumbUp: 0 });
const foot = (x) => ({ x, y: ANK, z: 0, pitch: 0, roll: 0, yaw: 0, knee: 0 });
const face = () => ({ lookX: 0, lookY: 0, blink: 0, squint: 0, wide: 0, brow: 0, browIn: 0, open: 0, smile: .2, wideM: 0 });
export function basePose() {
  return { x: 0, y: 0, z: 0, yaw: 0, hipX: 0, hipY: 0, hipZ: 0, hipPitch: 0, hipYaw: 0, hipRoll: 0, spineX: 0, spineY: 0, spineZ: 0, chestX: 0, chestY: 0, chestZ: 0,
    neckX: 0, neckY: 0, neckZ: 0, headX: 0, headY: 0, headZ: 0, armL: arm(), armR: arm(), footL: foot(.085), footR: foot(-.085), face: face(),
    sec: { tailX: [.15, .1, .05, .05], tailZ: [0, 0, 0, 0], packX: 0, packZ: 0, packY: 0 } };
}
export function clonePose(P) { return JSON.parse(JSON.stringify(P)); }
// линейная смесь всех чисел (вложенно)
export function mixPose(A, B, w, out) {
  out = out || {};
  for (const k in A) { const a = A[k], b = B[k];
    if (typeof a === 'number') out[k] = a + (b - a) * w;
    else if (Array.isArray(a)) out[k] = a.map((v, i) => v + (b[i] - v) * w);
    else out[k] = mixPose(a, b, w, out[k]); }
  return out;
}
// задать только часть позы: patch = {chestX: .2, armL: {elbow: 1}}
export function patchPose(P, patch, w = 1) {
  for (const k in patch) { const v = patch[k];
    if (typeof v === 'number') P[k] = P[k] + (v - P[k]) * w;
    else if (Array.isArray(v)) P[k] = P[k].map((x, i) => x + (v[i] - x) * w);
    else patchPose(P[k], v, w); }
  return P;
}
export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = x => { x = cl(x); return x * x * (3 - 2 * x); };
export const smoother = x => { x = cl(x); return x * x * x * (x * (x * 6 - 15) + 10); };
export const easeOut = x => 1 - Math.pow(1 - cl(x), 3);
export const easeIn = x => Math.pow(cl(x), 3);
export const seg = (t, a, b) => cl((t - a) / (b - a));
// пружина: ответ на ступеньку с перелётом (для замах → действие → перелёт)
export const springStep = (x, zeta = .45, w = 14) => { if (x <= 0) return 0; const wd = w * Math.sqrt(1 - zeta * zeta); return 1 - Math.exp(-zeta * w * x) * (Math.cos(wd * x) + zeta * w / wd * Math.sin(wd * x)); };
// ключевые позы во времени с кривой Эрмита (Catmull-Rom) по каждому числу
export function keyTrack(keys) { // keys: [[t, value], ...]
  return t => {
    if (t <= keys[0][0]) return keys[0][1]; const n = keys.length; if (t >= keys[n - 1][0]) return keys[n - 1][1];
    let i = 0; while (keys[i + 1][0] < t) i++;
    const [t1, p1] = keys[i], [t2, p2] = keys[i + 1], p0 = (keys[i - 1] || keys[i])[1], p3 = (keys[i + 2] || keys[i + 1])[1];
    const u = (t - t1) / (t2 - t1), u2 = u * u, u3 = u2 * u;
    const m1 = (p2 - p0) / 2 * .8, m2 = (p3 - p1) / 2 * .8; // слегка ослабленные касательные — без перехлёста
    return (2 * u3 - 3 * u2 + 1) * p1 + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2 + (u3 - u2) * m2;
  };
}
