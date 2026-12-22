// Живые движения: ключи с плавностью, походка, дыхание, жесты речи, моргание.
export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const seg = (t, a, b) => cl((t - a) / (b - a));
export const lerp = (a, b, u) => a + (b - a) * u;
export const io = x => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const sm = x => { x = cl(x); return x * x * (3 - 2 * x); };
export const outBack = x => { x = cl(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const outQ = x => 1 - Math.pow(1 - cl(x), 3);
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// ключи: [[t, value, ease?], ...]; value — число или массив (руки [плечо, локоть, кисть], .open)
export function K(t, keys) {
  if (t <= keys[0][0]) return cp(keys[0][1]);
  for (let i = 0; i < keys.length - 1; i++) { const [t0, v0] = keys[i], [t1, v1, e] = keys[i + 1];
    if (t <= t1) { const u = (e || io)((t - t0) / (t1 - t0)); return mix(v0, v1, u); } }
  return cp(keys[keys.length - 1][1]);
}
const cp = v => Array.isArray(v) ? Object.assign(v.slice(), { open: v.open }) : v;
function mix(a, b, u) { if (!Array.isArray(a)) return a + (b - a) * u; const r = a.map((x, i) => x + ((b[i] ?? 0) - x) * u); r.open = u < .5 ? a.open : b.open; return r; }
export const open = a => (a.open = true, a);

// естественное моргание: случайные интервалы 2–5 с, иногда двойное
export function blink(t, seed = 0) {
  let acc = seed * 1.3, i = 0; while (acc < t + 1) { const gap = 2 + hash(i + seed * 17) * 3; const b = acc + gap; const d = t - b; if (d > -.01 && d < .16) return Math.sin(d / .16 * Math.PI); if (hash(i + seed * 3 + 9) > .8) { const d2 = d - .28; if (d2 > 0 && d2 < .14) return Math.sin(d2 / .14 * Math.PI); } acc = b; i++; if (i > 500) break; }
  return 0;
}

// дыхание и лёгкое покачивание (персонаж никогда не стоит как статуя)
export function idle(t, seed = 0, k = 1) {
  return { bob: (Math.sin(t * 1.7 + seed) * 2.2 + 1) * k, lean: Math.sin(t * .45 + seed * 2) * .018 * k, headTilt: Math.sin(t * .6 + seed * 3) * .035 * k + Math.sin(t * 1.9 + seed) * .008,
    headDX: Math.sin(t * .37 + seed) * 3 * k, armL: [.12 + Math.sin(t * .8 + seed) * .03 * k, -.12 - Math.sin(t * 1.7 + seed) * .04 * k], armR: [.12 + Math.sin(t * .8 + seed + 1) * .03 * k, -.12 - Math.sin(t * 1.7 + seed + 1) * .04 * k] };
}

// походка: шаг, противоход рук с запаздыванием, двойной «подскок», наклон вперёд, покачивание головы
export function walk(t, rate = 1.8, k = 1, run = 0) {
  const ph = t * Math.PI * 2 * rate, s = Math.sin(ph), sA = Math.sin(ph - .35);
  const stride = (.38 + run * .25) * k, arm = (.42 + run * .5) * k;
  return { legL: stride * s, legR: -stride * s, legLLift: Math.max(0, -Math.cos(ph)) * (18 + run * 40) * k, legRLift: Math.max(0, Math.cos(ph)) * (18 + run * 40) * k,
    armL: [-arm * sA, -.2 - (.25 + run * 1.1) * k - Math.max(0, sA) * .2 * k], armR: [arm * sA, -.2 - (.25 + run * 1.1) * k - Math.max(0, -sA) * .2 * k],
    bob: (1 - Math.cos(ph * 2)) * (5 + run * 9) * k, lean: (.04 + run * .12) * k, headTilt: Math.sin(ph) * .025 * k, headDY: Math.cos(ph * 2) * 2 * k };
}

// жесты речи: кивки головой и рука, следующая за громкостью
export function talk(t, a, seed = 0) {
  return { headDY: -a * 7, headTilt: Math.sin(t * 2.6 + seed) * .05 * Math.min(1, a * 2), open: a };
}

// слияние поз: b поверх a, числа складываются там, где помечено add
export function merge(base, over, add = ['bob', 'lean', 'headTilt', 'headDX', 'headDY']) {
  const r = { ...base, face: { ...(base.face || {}), ...(over.face || {}) } };
  for (const k in over) { if (k === 'face') continue; r[k] = add.includes(k) ? (base[k] || 0) + over[k] : over[k]; }
  return r;
}
// перемещение по пути с плавным разгоном и торможением; возвращает позицию, направление и признак ходьбы
export function path(t, pts, t0, t1) {
  const u = io(seg(t, t0, t1)); let L = 0; const seglen = []; for (let i = 0; i < pts.length - 1; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seglen.push(d); L += d; }
  let d = u * L, i = 0; while (i < seglen.length - 1 && d > seglen[i]) { d -= seglen[i]; i++; }
  const a = pts[i], b = pts[i + 1], v = seglen[i] ? d / seglen[i] : 0;
  return { x: lerp(a[0], b[0], v), z: lerp(a[1], b[1], v), yaw: Math.atan2(b[0] - a[0], b[1] - a[1]), moving: t > t0 && t < t1, k: sm(Math.min(seg(t, t0, t0 + .35), 1 - seg(t, t1 - .35, t1))) };
}
