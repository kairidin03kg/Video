// DIRECTION: what every shot shares. Timing comes from the script, facings are given in the world, the hero grows with all the effects.
import type { Pose, Spec } from "./puppet";
import { bump, grow, grown, live, metres, type Cam, type Pop } from "./anim";
import { dust } from "./inserts"; import { lean, type Actor, type Shot, type V3 } from "./stage";
export type { Actor, Cam, Shot, V3 };
/** one shot: `from` = first frame. f = frame of the film, t = frame of the shot. on = the word it is cut to; push = slow move in, % per second */
export type Cut = { name: string; from: number; push?: number; on?: string; size?: "close" | "full" | "insert" | "wide"; quiet?: boolean; cam: (f: number, t: number) => Cam; shot: (f: number, t: number) => Omit<Shot, "cam"> };
export type Film = { dur: number; cuts: Cut[]; pill?: (f: number) => { papi: string; toi: string; day?: string; since: number } | undefined };
export type Script = { wpm: number; seconds: number; lines: { t: number; text: string; words?: number[] }[] };
export const FPS = 30, sec = (s: number) => Math.round(s * FPS);
/** second at which word i of line l starts (i = number of words: end of the line). Real word times in script.json win over the estimate */
export const word = (s: Script, l: number, i: number): number => { const L = s.lines[l]; return L.words?.[i] ?? L.t + (i / s.wpm) * 60; };
/** morning, late morning and afternoon: the taller he is, the lower and more sideways the sun, so his shadow lies beside him */
export const SUN_A = { az: -46, el: 40 }, SUN_B = { az: -66, el: 40 }, SUN_C = { az: -82, el: 30 };
type Meta = Pick<Cut, "push" | "on" | "size" | "quiet">;
/** the shot receives its own camera, so that facings can be given in the world */
export const shot = (name: string, from: number, m: Meta, cam: (f: number, t: number) => Cam, what: (f: number, t: number, c: Cam) => Omit<Shot, "cam">): Cut => ({ name, from, ...m, cam, shot: (f, t) => what(f, t, cam(f, t)) });
const deg = (r: number) => (r * 180) / Math.PI, wrap = (a: number) => ((a + 540) % 360) - 180;
/** puppet yaw for a world heading (0 = to the street, 90 = to the right looking at the school, 180 = to the school) */
export const head = (at: V3, c: Cam, az: number) => wrap(az - deg(Math.atan2(c.pos[0] - at[0], c.pos[2] - at[2])));
/** puppet yaw to look at a place */
export const to = (at: V3, c: Cam, p: V3) => head(at, c, deg(Math.atan2(p[0] - at[0], p[2] - at[2])));
/** where a world point falls on the drawing plane of a character, in D: hands reach real things with it */
export const reach = (at: V3, h: number, S: Spec, c: Cam, p: V3): [number, number] => { const t = lean(at, h, c.pos as V3), dx = c.pos[0] - at[0], dz = c.pos[2] - at[2], l = Math.hypot(dx, dz), a = [dx / l, dz / l], ct = Math.cos(t), st = Math.sin(t), n = [a[0] * ct, st, a[1] * ct], u = [-a[0] * st, ct, -a[1] * st], r = [a[1], 0, -a[0]], d = [0, 1, 2].map((i) => p[i] - c.pos[i]), w = [0, 1, 2].map((i) => at[i] - c.pos[i]), dot = (x: number[], y: number[]) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2], k = dot(w, n) / dot(d, n), q = [0, 1, 2].map((i) => d[i] * k - w[i]), z = S.H / h; return [dot(q, r) * z, dot(q, u) * z]; };
/** the hero with the growth: smear on the stretch, dust ring at the feet, cloth that opens; blinks never fall on a stretch */
export const hero = (f: number, o: { at: V3; h0: number; pops?: Pop[]; pose: Pose; spec: Spec; blinks?: number[]; dust?: boolean; seed?: number }): Actor[] => { const P = o.pops ?? [], g = grow(o.h0, P, f), b = f > 0 ? grow(o.h0, P, f - 1) : g, bl = (o.blinks ?? []).filter((q) => !P.some((p) => q > p.f - 3 && q < p.f + 11));
  return [{ spec: o.spec, at: o.at, h: g.h, smear: b.h, pose: live(grown(o.pose, g), f, o.seed ?? 0, bl) }, ...(o.dust === false || g.h > 35 ? [] : dust(o.at, g.h, P.length && f >= P[0].f ? g.since : -1))]; };
export const pill = (h0: number, pops: Pop[] = []) => (f: number) => { const g = grow(h0, pops, f); return { text: metres(g.lab), since: g.since }; };
/** pops anchored to words: the label changes 4 f after p.f, on the stressed syllable */
export const popAt = (s: number, h: number): Pop => ({ f: sec(s) - 2, h });
export { bump };
/** deep numeric mix of two poses (walk into stand and the like) */
export const mixP = (a: any, b: any, t: number): any => { if (typeof b === "number" || typeof a === "number") { const u = a ?? 0, v = b ?? 0; return typeof u === "number" && typeof v === "number" ? u + (v - u) * t : t < 0.5 ? a : b; } if (Array.isArray(a) && Array.isArray(b)) return a.map((q, i) => mixP(q, b[i], t)); if (a && b && typeof a === "object" && typeof b === "object") { const o: any = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = mixP(a[k], b[k], t); return o; } return a === undefined ? b : b === undefined ? a : t < 0.5 ? a : b; };
