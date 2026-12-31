// KIT 2: the kit plus seats, tables, lights of the halls and the running figure. Used by the parts 3 to 7.
import { cl, walk, walkSpeed, type Cam, type Key } from "../anim";
import { reach, type Actor, type V3 } from "../direct";
import type { Pose, Spec } from "../puppet";
import { AT, AX, BT, CX, SX, a3, duelTable, y3 } from "../world/halls";
import { RY, TB, TOP, inside, r3 } from "../world/room";
import { model, panel, type Put } from "../things";
import { PAPI } from "./cast"; import { clasp } from "./clasp"; import { kit, type AO } from "./kit"; import { hit } from "../inserts";
void RY;
const at = (x: number, z: number, o: Parameters<typeof inside>[0] = {}) => { const i = inside(o); return { ...i, shadow: { ...i.shadow, c: [i.shadow.c[0] + x, i.shadow.c[1] + z] as [number, number] } }; };
export const DAY = inside(), EVE = inside({ eve: true }), IND = { warm: true, hemi: 1.75, exp: 1.2, vignette: 0.42, sat: 1.18 }, DUSK = { sun: { az: -50, el: 27 }, tint: "#FFE4C0", exp: 1.12 };
export const NIGHT = { warm: true, hemi: 1.15, exp: 1.12, vignette: 0.6, sat: 1.12, tint: "#FFE0BC" };
export const CAN = { ...at(CX, 0, { r: 8 }), exp: 1.14 }, YARD = (x = 0, z = 6, r = 16) => ({ ...at(SX + x, z, { r, az: 30, el: 46 }), warm: false, hemi: 1 }), ARENA = (x = -2, z = 0, r = 9) => ({ ...at(AX + x, z, { r, az: 24, el: 58 }), hemi: 1.9, exp: 1.2, vignette: 0.34 });
export const FISTS: Pose = { armL: { a: 150, f: 0, a2: 168, f2: 0, hand: "fist" }, armR: { a: 150, f: 0, a2: 168, f2: 0, hand: "fist" } };
export const DROP: Pose = { head: [0, -0.06], headTilt: 7, lean: 3, face: { mouth: "sad", lid: 0.3, browL: { h: 0.05, r: 14 }, browR: { h: 0.05, r: 14 } } };
export const red = (S: Spec, k = 1): Spec => ({ ...S, skin: { base: ["#FFD9D2", "#FFB3A6", "#FF8272", "#C27AD8"][k], edge: "#E0608A" } });
export const TABLE = (p: V3): Actor => model("dt", (B) => duelTable(B, 0, 0, 0), { at: p });
/** something printed: a card with big letters */
export const card = (key: string, w: number, h: number, lines: [string, number, number, string?][], bg: string, p: Put, o: { r?: number; glow?: number; px?: number; edge?: string } = {}): Actor => panel("card" + key, w, h, (x, W, H) => { x.fillStyle = o.edge ?? "#1B1464"; x.beginPath(); x.roundRect(0, 0, W, H, (o.r ?? 0.06) * H); x.fill(); const e = H * 0.03; x.fillStyle = bg; x.beginPath(); x.roundRect(e, e, W - 2 * e, H - 2 * e, (o.r ?? 0.06) * H); x.fill(); x.textAlign = "center"; x.textBaseline = "middle"; for (const [t, y, s, c] of lines) { x.fillStyle = c ?? "#1B1464"; x.font = `800 ${H * s}px Poppins`; x.fillText(t, W / 2, H * y, W * 0.92); } }, p, { alpha: true, px: o.px ?? 700, glow: o.glow ?? 0.35 });
export const kit2 = (T: { lines: unknown; dur: number }) => {
  const K = kit(T), { D, drop, up, man, now, cam, shakeCam, grab } = K;
  const KT = r3(TB[0] - 0.98, 0, TB[2] + 0.22), PT = r3(TB[0] + 1.0, 0, TB[2] + 0.22), sk = (S: Spec, h = 0.5) => h / D(S), seatAt = (S: Spec, p: V3, h: number) => up(p, drop(S, sk(S, h)));
  const KH = (S: Spec) => seatAt(S, KT, 0.5), PH = seatAt(PAPI, PT, 0.47), MID = r3(TB[0], TOP, TB[2] + 0.05);
  const kid = (f: number, c: Cam, S: Spec, o: AO = {}) => man(f, c, S, KT, { seat: sk(S), side: 1, yaw: 46, lid: 0.1, plain: true, on: "the chair", ...o });
  const old = (f: number, c: Cam, o: AO = {}) => man(f, c, PAPI, PT, { seat: sk(PAPI, 0.47), side: -1, yaw: -46, lid: 0.35, on: "the chair", ...o });
  const two = (z = 4.9, y = 1.35, x = 0.2, ly = 0.95): Cam => cam(r3(x, y, z), r3(TB[0], ly, TB[2]), 33);
  /** two who push. t = foot of the table, k = 1: the left one is down, -1: the right one is down */
  const pair = (f: number, c: Cam, A: Spec, B: Spec, t: V3, k: number, o: { a?: AO; b?: AO; h?: number; free?: boolean; gap?: number } = {}): Actor[] => { const h = o.h ?? 0.48, g = o.gap ?? 0.62, pa: V3 = [t[0] - g, t[1], t[2] + 0.05], pb: V3 = [t[0] + g + 0.04, t[1], t[2] + 0.05], H: V3 = [t[0] - 0.26 * k, t[1] + 1.04 - 0.2 * Math.abs(k) ** 1.5, t[2] + 0.12], a = o.a ?? {}, b = o.b ?? {}, qa: V3 = seatAt(A, pa, h), qb: V3 = seatAt(B, pb, h);
    return [man(f, c, A, pa, { seat: sk(A, h), side: 1, yaw: 48, plain: true, lid: 0.1, gaze: [0.6, 0.1], on: "the stool", ...a, keys: [...(o.free ? [] : [now({ ...grab(A, qa, c, H, "armL"), lean: 5 - 7 * k })]), ...(a.keys ?? [])] }), man(f, c, B, pb, { seat: sk(B, h), side: -1, yaw: -48, plain: true, lid: 0.3, gaze: [-0.6, -0.1], on: "the stool", ...b, keys: [...(o.free ? [] : [now({ ...grab(B, qb, c, H, "armR"), lean: -5 - 7 * k })]), ...(b.keys ?? [])] })]; };
  /** the two hands big. p = where, tl as in clasp */
  const CC = (p: V3): Cam => cam([p[0] + 0.28, p[1] + 0.18, p[2] + 2.14], [p[0] - 0.08, p[1] - 0.02, p[2] - 0.16], 25);
  const hands = (f: number, p: V3, A: Spec, B: Spec, tl: number, o: { shake?: number; since?: number; kidK?: number } = {}): any => ({ blur: 12, focus: 2.15, actors: [clasp(p, 0.285, tl, A, B, { shake: (o.shake ?? 0) * Math.sin(f * 2.6), since: o.since, kidK: o.kidK })] });
  /** the same, but the one on the left wins (tl 0..1: the right hand goes down) */
  const win = (f: number, p: V3, A: Spec, B: Spec, tl: number, o: { shake?: number; since?: number } = {}): any => { const a = clasp(p, 0.285, tl, B, A, { shake: (o.shake ?? 0) * Math.sin(f * 2.6), since: o.since, kidK: 2.1 }); return { blur: 12, focus: 2.15, actors: [{ ...a, draw: (x: any, K: any, L: any) => { x.save(); x.scale(-1, 1); (a as any).draw(x, K, L); x.restore(); } }] }; };
  const runner = (f: number, c: Cam, S: Spec, x0: number, y: number, z: number, f0: number, cy: number, A = 36, o: AO = {}): Actor => { const v = walkSpeed(S.body.hip, D(S), cy, A), n = Math.max(0, f - f0), p: V3 = [x0 + v * n, y, z], m = walk(n / cy, S.body.hip, A), q = man(f, c, S, p, { yaw: 76, plain: true, lid: 0.1, gaze: [0.8, 0], mouth: "teeth", blinks: [], ...o }).pose!; return { spec: S, at: p, h: S.heightM, on: "the track", pose: { ...q, hip: [m.hip![0], m.hip![1] + 0.05 * Math.abs(Math.sin((n / cy) * 6.283))], lean: 15, legL: m.legL, legR: m.legR, armL: { ...m.armL, a2: 0, f2: (m.armL!.f ?? 0) + 85, hand: "fist", tk: 0, pocket: 0 }, armR: { ...m.armR, a2: 0, f2: (m.armR!.f ?? 0) + 85, hand: "fist", tk: 0, pocket: 0 } } }; };
  const speed = (S: Spec, cy: number, A = 36) => walkSpeed(S.body.hip, D(S), cy, A);
  /** he shakes with effort */
  const strain = (a: number, n: number, k = 3): Key[] => [...Array(n)].map((_, i): Key => ({ at: a + i * 3, d: 2, p: { headTilt: i % 2 ? k : -k, squash: i % 2 ? 1.01 : 0.992 } }));
  const nod = (a: number, n: number, k = 6): Key[] => [...Array(n)].map((_, i): Key => ({ at: a + i * 7, d: 6, p: { headYaw: i === n - 1 ? 0 : i % 2 ? 11 : -11, headTilt: i % 2 ? k / 2 : -k / 2 } }));
  /** arm to a point of the picture of the figure (in heads), seated height already counted */
  const to2 = (S: Spec, h: number, q: [number, number]): [number, number] => [q[0], S.H + q[1] + (h ? drop(S, sk(S, h)) / D(S) : 0)];
  const run = (f: number, a: number, b: number, n0: number, n1: number) => K.fr(Math.round(n0 + (n1 - n0) * cl((f - a) / (b - a))));
  return { ...K, KT, PT, sk, seatAt, KH, PH, MID, kid, old, two, pair, CC, hands, win, runner, speed, strain, nod, to2, run, hit, shakeCam };
};
void reach; void AT; void BT; void a3; void y3;
