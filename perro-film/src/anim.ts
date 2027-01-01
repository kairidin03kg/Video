// Animation helpers: acting keys with offsets per body part, blinks, walk, growth POPs and camera moves. Everything is a pure function of the frame.
import { REST, type Pose } from "./puppet";
import type { V3 } from "./stage";
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** soft start, softer stop */
export const ease = (t: number) => { const x = Math.pow(cl(t), 0.82); return x * x * x * (x * (x * 6 - 15) + 10); };
/** same with a small overshoot (o <= 0.08) and a settle in the last 40 % */
export const easeOver = (t: number, o: number) => (t < 0.6 ? ease(t / 0.6) * (1 + o) : 1 + o * (1 - ease((t - 0.6) / 0.4)));
export const l3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/** one acting move: starts at frame `at`, lasts `d` frames, goes to the partial pose `p` */
export type Key = { at: number; d: number; p: Pose; over?: number };
const DEF: Record<string, number> = { eye: 1, squash: 1, mouthK: 1 };
/** frames each part lags behind the body: head +1, arm +1, forearm and hand +2, hanging things +3 */
const lag = (path: string) => (/^(head|headYaw|headTilt)/.test(path) ? 1 : /\.(a2|f2)$/.test(path) ? 2 : /\.(hand|wrist|hold|flip|front)$/.test(path) ? 2 : /^arm/.test(path) ? 1 : /^sway/.test(path) ? 3 : 0);
const blend = (a: any, b: any, k: Key, f: number, path: string): any => {
  if (b === undefined) return a;
  if (typeof b === "number") { const t = (f - lag(path) - k.at) / k.d; const v = a ?? DEF[path.split(".").pop()!] ?? 0; if (t <= 0) return v; return t >= 1 ? b : v + (b - v) * (k.over ? easeOver(t, k.over) : ease(t)); }
  if (Array.isArray(b) && (a === undefined) && /\.to$/.test(path)) return f - lag(path) >= k.at ? b : a;   // a new hand target: the pocket blend (or the old arm) covers the switch
  if (Array.isArray(b)) return b.map((v, i) => blend(a?.[i], v, k, f, path));
  if (b && typeof b === "object" && !/hold$/.test(path)) { const o: any = { ...a }; for (const q of Object.keys(b)) o[q] = blend(a?.[q], b[q], k, f, path ? path + "." + q : q); return o; }
  return f - lag(path) >= k.at + k.d * 0.4 ? b : a;
};
export const act = (base: Pose, keys: Key[], f: number): Pose => { let p: Pose = { ...REST, ...base, armL: { ...REST.armL, ...base.armL }, armR: { ...REST.armR, ...base.armR }, face: { ...REST.face, ...base.face } }; const F0 = p.face!; p.face = { gaze: [0, 0], ...F0, lidL: F0.lidL ?? F0.lid ?? 0, lidR: F0.lidR ?? F0.lid ?? 0 };
  for (const s of ["armL", "armR"] as const) p[s] = { tk: p[s]!.to ? 1 : 0, pocket: 0, ...p[s] };
  // a key with a hand target blends towards it (tk -> 1); a key with angles goes back to them (tk -> 0)
  for (const k of keys) { const l = k.p.face?.lid, q: Pose = l === undefined ? { ...k.p } : { ...k.p, face: { lidL: l, lidR: l, ...k.p.face } }; for (const s of ["armL", "armR"] as const) { const a = q[s]; if (a && a.tk === undefined) q[s] = a.to ? { tk: 1, ...a } : a.a !== undefined || a.f !== undefined ? { tk: 0, ...a } : a; } p = blend(p, q, k, f, ""); } return p; };
const BL = [0.45, 0.9, 1, 0.75, 0.3];
/** blinks at given frames + quiet breathing, so nobody is a still picture */
export const live = (p: Pose, f: number, seed: number, blinks: number[]): Pose => { let b = 0; for (const q of blinks) if (f >= q && f < q + 5) b = BL[f - q]; const F = p.face ?? {}, m = (v?: number) => (v === undefined ? undefined : lerp(v, 1, b)), br = Math.sin(f * 0.068 + seed * 1.7);
  return { ...p, head: [p.head?.[0] ?? 0, (p.head?.[1] ?? 0) + br * 0.006], armL: { ...p.armL, a: (p.armL?.a ?? 0) + br * 0.7 }, armR: { ...p.armR, a: (p.armR?.a ?? 0) + br * 0.7 }, face: { ...F, lid: m(F.lid ?? 0), lidL: m(F.lidL), lidR: m(F.lidR) } }; };
/** mouth shapes at given frames; the shape holds until the next one */
export const say = (p: Pose, f: number, m: [number, NonNullable<Pose["face"]>["mouth"]][]): Pose => { let q = p.face?.mouth; for (const [t, s] of m) if (f >= t) q = s; return { ...p, face: { ...p.face, mouth: q } }; };
/** walk in place for phase ph (1 = two steps); the hip follows the longer leg so the standing foot stays on the ground. Speed that matches: walkSpeed */
export const walk = (ph: number, hipD: number, A = 25): Pose => { const l = (hipD - 0.12) / 2, leg = (q: number) => { const s = Math.sin(q * 6.283), c = Math.cos(q * 6.283), f = A * s, k = 8 + 44 * Math.max(0, c) ** 1.5; return { f: f + (c > 0 ? 14 * c : 0), k, foot: c > 0 ? 16 * c : -8 * Math.max(0, s) }; }, a = leg(ph), b = leg(ph + 0.5), ext = (q: { f: number; k: number }) => l * (Math.cos((q.f * Math.PI) / 180) + Math.cos(((q.f - q.k) * Math.PI) / 180)), s = Math.sin(ph * 6.283), h = Math.max(ext(a), ext(b)) - 2 * l;
  return { hip: [0, h], lean: 3, legL: { ...a, toe: 0 }, legR: { ...b, toe: 0 }, armL: { a: 12, f: -20 * s, a2: -4, f2: -20 * s + 24, hand: "relaxed" }, armR: { a: 12, f: 20 * s, a2: -4, f2: 20 * s + 24, hand: "relaxed" }, headTilt: 0, sway: Math.sin(ph * 12.566) * 0.25 }; };
export const walkSpeed = (hipD: number, metresPerD: number, cycle: number, A = 25) => (4 * (hipD - 0.12) * Math.sin((A * Math.PI) / 180) * metresPerD) / cycle; // metres per frame

/** growth: 4 f of take (shrinks 6 %), 5 f of stretch (overshoot 6 % of the step), 6 f of settle. `lab` changes on the first frame of the stretch */
export type Pop = { f: number; h: number };
export const grow = (h0: number, pops: Pop[], f: number) => { let h = h0, sq = 1, lab = h0, last = -99, lift = 0; for (const q of pops) { const t = f - q.f; if (t < 0) break; const a = h; if (t < 4) sq = 1 - 0.06 * ease((t + 1) / 4); else if (t < 9) { const k = ease((t - 3) / 5); h = lerp(a, q.h + (q.h - a) * 0.06, k); sq = lerp(0.94, 1.05, Math.sin(cl((t - 3) / 5) * Math.PI * 0.62) ); lift = Math.sin(k * Math.PI) * 9; } else { const k = ease((t - 8) / 6); h = lerp(q.h + (q.h - a) * 0.06, q.h, k); sq = lerp(1.022, 1, k); } if (t >= 4) { lab = q.h; last = q.f + 4; } } return { h, sq, lab, since: f - last, lift }; };
/** 2-frame camera bump of a growth, as a share of the distance to the subject */
export const bump = (c: Cam, since: number, k = 0.011): Cam => { const b = [1, -0.55, 0.2][since] ?? 0; if (!b) return c; const d = Math.hypot(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]) * k * b; return { ...c, look: [c.look[0], c.look[1] - d, c.look[2]], roll: (c.roll ?? 0) + b * 0.35 }; };
/** the hero during a growth: the cloth and the arms open a little with the stretch, the face does nothing */
export const grown = (p: Pose, g: { sq: number; lift: number }): Pose => ({ ...p, squash: (p.squash ?? 1) * g.sq, armL: { ...p.armL, a: (p.armL?.a ?? 0) + g.lift }, armR: { ...p.armR, a: (p.armR?.a ?? 0) + g.lift } });
/** height of what one stands on: the checker path is 4 cm above the grass */
export const soil = (_x: number, _z: number) => 0;
export const metres = (h: number) => (h < 10 ? h.toFixed(1) : Math.round(h).toString()) + " m";

export type Cam = { pos: V3; look: V3; fov: number; near?: number; roll?: number };
/** slow push towards the subject: pct of the distance per second */
export const push = (c: Cam, pct: number, f: number, fps = 30): Cam => ({ ...c, pos: l3(c.pos, c.look, soft((pct * f) / fps) / 100) });
/** a long push slows down and never eats more than a third of the distance: nearer than that the leaning card sinks out of the picture */
const soft = (x: number) => (x < 22 ? x : 22 + 11 * (1 - Math.exp(-(x - 22) / 11)));
/** hand-held breath of a still camera (a few mm): never a dead frame */
export const still = (c: Cam, f: number, k = 1): Cam => ({ ...c, pos: [c.pos[0] + Math.sin(f * 0.031) * 0.006 * k, c.pos[1] + Math.sin(f * 0.043 + 1) * 0.004 * k, c.pos[2]] });
