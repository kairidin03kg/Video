// KIT: everything the parts of the film share (cameras, actors, words). kit(timeline) gives the helpers bound to the words of one part.
import { act, cl, ease, lerp, live, push, still, type Cam, type Key } from "../anim";
import { reach, shot, to, type Actor, type Cut, type V3 } from "../direct";
import { sit } from "../acting";
import { pose, stance, type Pose, type Spec } from "../puppet";
import { PAPI, TOI5 } from "./cast";
export type Line = { id: string; s: number; e: number; words: [number, number, string][]; env: number[] };
export type NO = { az?: number; tall?: number; y?: number; x?: number; dy?: number; fov?: number };
export type AO = { yaw?: number; look?: V3; keys?: Key[]; say?: string[]; lid?: number; gaze?: [number, number]; mouth?: any; seed?: number; blinks?: number[]; on?: string; seat?: number; side?: 1 | -1; plain?: boolean; h?: number };
export const kit = (T: { lines: unknown; dur: number }) => {
const L = Object.fromEntries((T.lines as unknown as Line[]).map((l) => [l.id, l])), F = (s: number) => Math.round(s * 30);
/** first frame of word i of a line; end of the line */
const w = (id: string, i = 0) => F(L[id].words[Math.min(i, L[id].words.length - 1)][0]), end = (id: string) => F(L[id].e);
/** mouth by the loudness of the voice */
const talk = (p: Pose, f: number, ...ids: string[]): Pose => { for (const id of ids) { const l = L[id], i = f - F(l.s); if (i >= 0 && i < l.env.length) { const e = ((l.env[i] ?? 0) + (l.env[i - 1] ?? 0)) / 2; return { ...p, face: { ...p.face, mouth: e > 0.16 ? "open" : e > 0.085 ? "half" : e > 0.03 ? "o" : "m" } }; } } return p; };

// ---------- score
const fr = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, " ");

// ---------- places
const KID: V3 = [-1.13, 0.36, 6.5], OLD: V3 = [0.0, 0, 6.5], HANDS: V3 = [-0.6, 1.02, 6.5], SEAT = 0.86, D = (S: Spec, h = S.heightM) => h / S.H;
const drop = (S: Spec, seat: number) => (seat + 0.04 - S.body.hem) * D(S), up = (p: V3, y: number): V3 => [p[0], p[1] + y, p[2]];

// ---------- cameras. near() = `tall` heads of picture around the face, seen from azimuth az (0 = from the street), y = how far above (+) or below (-) the face, in heads
const near = (S: Spec, at: V3, o: NO = {}): Cam => { const d0 = D(S), H = (o.tall ?? 2.05) * d0, fov = o.fov ?? 34, d = H / 2 / Math.tan((fov * Math.PI) / 360), a = ((o.az ?? 0) * Math.PI) / 180, X = (o.x ?? 0) * d0, y = at[1] + S.heightM - (0.6 + (o.dy ?? 0)) * d0, s: V3 = [Math.cos(a) * X, 0, -Math.sin(a) * X]; return { pos: [at[0] + Math.sin(a) * d + s[0], y + (o.y ?? -0.1) * d0, at[2] + Math.cos(a) * d + s[2]], look: [at[0] + s[0], y, at[2] + s[2]], fov }; };
const cam = (pos: V3, look: V3, fov: number): Cam => ({ pos, look, fov }), K = (c: Cam) => () => c;
const shakeCam = (c: Cam, t: number, a: number): Cam => (t >= 0 && t < 11 ? { ...c, look: [c.look[0] + Math.sin(t * 2.9) * a * 0.5 * (1 - t / 11), c.look[1] - Math.cos(t * 2.3) * a * (1 - t / 11), c.look[2]], roll: Math.sin(t * 2.1) * 0.7 * (1 - t / 11) } : c);
const dist = (c: Cam, p: V3) => Math.hypot(c.pos[0] - p[0], c.pos[1] - p[1], c.pos[2] - p[2]);

const OUT = { az: 38, el: 44 };
// ---------- actors
const man = (f: number, c: Cam, S: Spec, at: V3, o: AO = {}): Actor => { const y0 = o.look ? to(at, c, o.look) : 0, yaw = o.yaw ?? Math.sign(y0 || 1) * Math.min(58, Math.max(20, Math.abs(y0))), seed = o.seed ?? S.name.length, base = (S.top.kind === "hoodie" && !o.plain ? stance(S) : pose)({ yaw, face: { lid: o.lid ?? 0.2, gaze: o.gaze ?? [0, 0], mouth: o.mouth ?? "rest" } });
  return { spec: S, at, h: o.h ?? S.heightM, on: o.on ?? (at[1] > 0.2 ? "the crate" : undefined), pose: talk(live(act(base, [...(o.seat === undefined ? [] : [...sit(S, -100, { seat: o.seat, side: o.side }), { at: -60, d: 1, p: { yaw: o.yaw ?? (o.side ?? 1) * 50 } } as Key]), ...(o.keys ?? [])], f), f, seed, o.blinks ?? [26 + seed * 13 + Math.floor(f / 110) * 110]), f, ...(o.say ?? [])) }; };
const cuts: Cut[] = [];
const add = (name: string, from: number, m: Pick<Cut, "push" | "on" | "size" | "quiet">, C: (f: number, t: number) => Cam, what: (f: number, t: number, c: Cam) => any) => cuts.push(shot(name, from, m, (f, t) => (m.push ? push(C(f, t), m.push, t) : still(C(f, t), f)), (f, t, c) => ({ sat: 1.22, vignette: 0.24, ...what(f, t, c) })));
const now = (p: Pose): Key => ({ at: -40, d: 1, p }), brow = (at: number, h = 0.1): Key[] => [{ at, d: 5, p: { face: { browL: { h, r: 8 } } } }, { at: at + 24, d: 7, p: { face: { browL: { h: 0.02, r: 3 } } } }];
const ANGRY: Pose = { face: { browL: { h: -0.01, r: -16 }, browR: { h: -0.01, r: -16 } } }, SOFT: Pose = { face: { browL: { h: 0.05, r: 12 }, browR: { h: 0.05, r: 12 } } };
/** the two at the small table. k = how far the hands have gone down on your side */
const grab = (S: Spec, at: V3, c: Cam, p: V3, side: "armL" | "armR"): Pose => ({ [side]: { to: reach(at, S.heightM, S, c, p), bend: side === "armL" ? -1 : 1, hand: "grip", wrist: 8, front: true, pocket: 0 } });
const duel = (f: number, c: Cam, o: { kid?: Key[]; old?: Key[]; hands?: V3; locked?: boolean; kidS?: Spec; kidSay?: string[]; oldSay?: string[]; kidLid?: number; oldLid?: number } = {}): Actor[] => { const H = o.hands ?? HANDS, S = o.kidS ?? TOI5; return [man(f, c, S, KID, { yaw: 48, lid: o.kidLid ?? 0.05, gaze: [0.6, 0.3], say: o.kidSay, keys: [...(o.locked === false ? [] : [now({ ...grab(S, KID, c, H, "armL"), lean: 4 })]), ...(o.kid ?? [])] }), man(f, c, PAPI, OLD, { side: -1, seat: SEAT, yaw: -48, lid: o.oldLid ?? 0.35, gaze: [-0.6, -0.4], say: o.oldSay, keys: [...(o.locked === false ? [] : [now({ ...grab(PAPI, up(OLD, 0), c, H, "armR"), lean: -9 })]), ...(o.old ?? [])] })]; };
const cat = (f: number, at: V3, h = 0.5, shock = 0): Actor => ({ cat: { shock, look: [-0.5, 0.2], tail: Math.sin(f * 0.14) }, at, h });
return { L, F, w, end, talk, fr, KID, OLD, HANDS, SEAT, D, drop, up, near, cam, shakeCam, dist, man, cuts, add, now, brow, ANGRY, SOFT, grab, duel, cat, OUT };
};
void cl; void ease; void lerp;
