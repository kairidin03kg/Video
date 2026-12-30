// ACTING: ready moves with their timing. Each one gives a list of keys for act(): act(stance(HERO)({ yaw }), [...clap(HERO, 40), ...shrug(HERO, 80)], f)
// `at` is always the frame of the moment that counts (the hands touch, the prop is taken, the mouth opens): put it on the word. S = who does it, positions in D (heads).
import { cl, ease, lerp, live, walk, walkSpeed, act, type Cam, type Key } from "./anim";
import { head, mixP, reach, to, type Actor, type V3 } from "./direct";
import { amazed, cheeks, crouch, hop, idle, WOW } from "./gestures";
import { dust, hit } from "./inserts";
import { pose, stance, Pen, type Arm, type HandPose, type Held, type HeldName, type P2, type Pose, type Spec } from "./puppet";
import { joints } from "./puppet/draw";
import { drawProp } from "./puppet/prop3d";
import { lean } from "./stage";
const D2R = Math.PI / 180, arm = (s: 1 | -1, a: Arm): Pose => (s > 0 ? { armL: a } : { armR: a });
/** the side of the body that is on the right of the picture is +1 (his own left arm). side: 1 = right of the picture, -1 = left */
export type Side = 1 | -1;
const PALM: Partial<Record<HandPose, P2>> = { pinch: [0.2, 0.215], palmUp: [0.1, 0.16] };
/** an arm whose PALM is at q and whose fingers point to `dir` (0 = up, 90 = to the right of the picture), whatever the body does. This is how hands really meet things */
export const palm = (S: Spec, side: Side, q: P2, dir: number, hand: HandPose, body: Pose = {}): Arm => {
  const c = PALM[hand] ?? [-0.02, 0.13], fl = side > 0 ? -1 : 1, a = -dir * D2R, x = c[0] * fl * 1.12, y = c[1] * 1.12, off: P2 = [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)], le = body.lean ?? 0; let w: P2 = [q[0] - off[0], q[1] - off[1]], out: Arm = {};
  const inner = Math.abs(w[0]) < 0.45 || Math.sign(w[0]) !== side, bend = (w[1] > 0.75 && !inner ? -side : side) as 1 | -1;   // elbow down for a hand held out, out for a hand in front of the belly
  for (let i = 0; i < 4; i++) { const J = joints(S, { ...body, ...arm(side, { to: w, bend }) }), A = side > 0 ? J.armL : J.armR, dx = A.W[0] - A.E[0], dy = A.W[1] - A.E[1], ang = Math.atan2(dx, dy) / D2R + le, l = 0.055; w = [q[0] - off[0] - Math.sin(ang * D2R) * l, q[1] - off[1] - Math.cos(ang * D2R) * l]; let wr = (dir - ang) * side; wr = ((wr + 540) % 360) - 180; out = { to: w, bend, hand, wrist: Math.max(-95, Math.min(95, wr)), front: true, pocket: 0 }; }
  return out; };
/** arms hanging again */
export const rest = (at: number): Key => ({ at, d: 8, p: { armL: { a: 16, f: 4, a2: -6, f2: 12, hand: "relaxed", wrist: 0, front: undefined, pocket: 0 }, armR: { a: 16, f: 4, a2: -6, f2: 12, hand: "relaxed", wrist: 0, front: undefined, pocket: 0 }, headTilt: 0, lean: 0, head: [0, 0], squash: 1 } });
/** world point of a point of the drawing, a little in front of it */
export const spot = (w: { at: V3; h: number; spec: Spec }, c: Cam, q: P2, front = 0.12): V3 => { const s = w.h / w.spec.H, a = Math.atan2(c.pos[0] - w.at[0], c.pos[2] - w.at[2]), t = lean(w.at, w.h, c.pos as V3), X = q[0] * s, Y = q[1] * s; return [w.at[0] + Math.cos(a) * X + Math.sin(a) * (front - Math.sin(t) * Y), w.at[1] + Math.cos(t) * Y, w.at[2] - Math.sin(a) * X + Math.cos(a) * (front - Math.sin(t) * Y)]; };

// ---- hands alone
/** clap: the hands open WIDE beside the chest, meet edge-on under the chin and bounce apart. n claps, `gap` frames apart. Add clapMark() so that it is read at any size */
export const clap = (S: Spec, at: number, n = 1, gap = 12): Key[] => { const y = S.body.sh - 0.3, H = (x: number, dir: number): Pose => ({ armL: palm(S, 1, [x, y], dir, "palmUp"), armR: palm(S, -1, [-x, y], -dir, "palmUp") }), o: Key[] = [{ at: at - 14, d: 7, p: { ...H(0.7, 26), headTilt: -3, face: { mouth: "smile" } } }];
  for (let i = 0; i < n; i++) { const t = at + i * gap; o.push({ at: t - 5, d: 4, p: { ...H(0.035, 4), headTilt: i % 2 ? -5 : 4, head: [0, -0.02], squash: 0.985 } }, { at: t + 3, d: 4, p: { ...H(i < n - 1 ? 0.55 : 0.34, 28), head: [0, 0.02], squash: 1 } }); }
  return [...o, rest(at + (n - 1) * gap + 14)]; };
/** the little star of the clap: spread it into the actors of the shot, with the same at, n and gap */
export const clapMark = (w: { at: V3; h: number; spec: Spec }, c: Cam, f: number, at: number, n = 1, gap = 12): Actor[] => { const i = Math.min(n - 1, Math.max(0, Math.floor((f - at) / gap))); return hit(spot(w, c, [0, w.spec.body.sh - 0.22], 0.2), (w.h / w.spec.H) * 0.62, f - at - i * gap); };
/** wave: the hand beside the head, n swings */
export const wave = (S: Spec, at: number, side: Side = 1, n = 4): Key[] => { const q = (k: number): Pose => arm(side, palm(S, side, [side * (0.84 + 0.13 * k), S.H - 0.62 - 0.05 * Math.abs(k)], side * (10 + 24 * k), "open")); return [{ at: at - 8, d: 8, p: { ...q(-0.6), headTilt: side * 4, face: { mouth: "smile" } } }, ...[...Array(n)].map((_, i): Key => ({ at: at + i * 7, d: 6, p: { ...q(i % 2 ? -0.8 : 0.9), headTilt: side * (i % 2 ? 3 : 6) } })), rest(at + n * 7 + 3)]; };
/** point at a place on the drawing: q in D (use reach() for a place of the world). The eyes go first */
export const point = (S: Spec, at: number, q: P2): Key[] => { const side: Side = q[0] >= 0 ? 1 : -1, s: P2 = [side * S.body.shx, S.body.sh], a = Math.atan2(q[0] - s[0], q[1] - s[1]), l = 0.72; return [{ at: at - 10, d: 4, p: { face: { gaze: [side * Math.min(1, Math.abs(Math.sin(a))), Math.cos(a)] } } }, { at: at - 6, d: 6, over: 0.06, p: { ...arm(side, { to: [s[0] + Math.sin(a) * l, s[1] + Math.cos(a) * l], bend: side, hand: "point", wrist: 0, front: true, pocket: 0 }), lean: side * 4, headTilt: side * 3 } }]; };
export const shrug = (S: Spec, at: number, tilt: Side = 1): Key[] => { const y = S.body.hem + 0.62, H = (k: number): Pose => ({ armL: palm(S, 1, [0.78, y + k], 62, "palmUp"), armR: palm(S, -1, [-0.78, y + k], -62, "palmUp") }); return [{ at: at - 5, d: 6, over: 0.06, p: { ...H(0.1), headTilt: tilt * 9, head: [0, -0.035], face: { browL: { h: 0.09, r: 6 }, browR: { h: 0.09, r: 6 }, mouth: "line" } } }, { at: at + 6, d: 7, p: { ...H(0.03), headTilt: tilt * 6 } }, { ...rest(at + 20), p: { ...rest(0).p, face: { browL: { h: 0.02, r: 3 }, browR: { h: 0, r: -3 } } } }]; };

// ---- head and body
/** eyes first, then the head goes back */
export const lookUp = (at: number, dx = 0, until?: number): Key[] => [{ at: at - 4, d: 4, p: { face: { gaze: [dx, 1], lid: 0.12 } } }, { at, d: 8, over: 0.05, p: { head: [0, 0.045], headTilt: dx >= 0 ? -7 : 7, lean: dx >= 0 ? -4 : 4, face: { browL: { h: 0.07, r: 4 }, browR: { h: 0.07, r: 4 } } } }, ...(until === undefined ? [] : [{ at: until, d: 8, p: { head: [0, 0] as P2, headTilt: 0, lean: 0, face: { gaze: [0, 0] as P2, lid: 0.3, browL: { h: 0.02, r: 3 }, browR: { h: 0, r: -3 } } } }])];
/** mouth and eyes on `at`, the head jumps back, the hands arrive at the cheeks 4 frames later */
export const gasp = (S: Spec, at: number): Key[] => [{ at: at - 1, d: 3, p: { face: { ...WOW } } }, { at, d: 6, over: 0.07, p: { head: [0, 0.06], lean: -5, squash: 1.02 } }, { at: at + 4, d: 8, p: cheeks(S) }, { at: at + 14, d: 9, p: { head: [0, 0.03], lean: -3, squash: 1, headTilt: 4 } }];
/** sit down: a small breath up, down in 7 frames, knees up, hands on the knees. It is only read from the side: the card turns to 62 degrees.
 *  seat = height of the seat in D (0 = on the ground). For the bench of the yard: at: BENCH.at, on: "the bench", sit(S, f, { seat: BENCH.seat }) */
export const BENCH = { at: [-5.45, 0, 7.42] as V3, seat: 0.88 };
export const sit = (S: Spec, at: number, o: { seat?: number; side?: Side } = {}): Key[] => { const s = o.side ?? 1, seat = o.seat ?? 0, low = seat < 0.25, hip: P2 = [-s * 0.12, seat + 0.04 - S.body.hem], leg = (d: number): Pose["legL"] => (low ? { f: 86 + d, k: 0, a: 3, foot: 0, toe: 0 } : { f: 88, k: 84 + d, a: 3, foot: 0, toe: 0 }), B: Pose = { yaw: s * 62, hip, lean: -s * 6 };
  return [{ at: at - 12, d: 5, p: { yaw: s * 62, head: [0, 0.03], squash: 1.02 } }, { at: at - 7, d: 7, over: 0.05, p: { ...B, legL: leg(-4), legR: leg(4), head: [0, 0], squash: 1 } }, { at: at - 3, d: 7, p: { armL: { a: 12, f: 4, a2: 2, f2: 32, hand: "relaxed", wrist: 0, pocket: 0 }, armR: { a: 12, f: 8, a2: 0, f2: 40, hand: "relaxed", wrist: 0, pocket: 0 } } }, { at: at + 1, d: 6, p: { headTilt: s * 4, head: [0, -0.02] } }]; };

// ---- props: ball, phone, marker, clipboard, megaphone. The same model on the ground, in a hand and in the next hand
type Who = { spec: Spec; at: V3; h: number };
const gripOf = (n: HeldName): { hand: HandPose; open: HandPose; dir: number; gap: number } => (n === "ball" ? { hand: "palmUp", open: "palmUp", dir: 82, gap: 0.12 } : { hand: "grip", open: "open", dir: 38, gap: 0.07 });
const mpd = (w: { spec: Spec; h: number }) => w.h / w.spec.H;
/** metres of one unit of the prop at a given scale: `size` is the scale in the hand of a child of 1.4 m. ball 0.9 = 23 cm */
const UNIT = 0.532 * 1.12;
const held = (n: HeldName, w: { spec: Spec; h: number }, size: number, x: number): Held => ({ name: n, rot: 0, scale: (size * UNIT) / (mpd(w) * 1.12), off: [x, 0] });
/** a prop on its own: on the ground, on a bench, in the air. `at` = its lowest point (ball) or its grip (the others) */
export const thing = (n: HeldName, at: V3, size = 0.9): Actor => ({ at, h: size * UNIT, box: [-0.72, 0.72, -0.72, 0.72], draw: (x, K, L) => drawProp(new Pen(x, K, L, "#210063", 0.018 / size), n, undefined, L) });
/** the arm that holds a prop at the height of the belly, on one side */
export const holding = (w: { spec: Spec; h: number }, n: HeldName, side: Side = 1, size = 0.9): Arm => { const g = gripOf(n); return { ...palm(w.spec, side, [side * 0.8, w.spec.body.hem + (n === "ball" ? 0.52 : 0.62)], side * g.dir, g.hand), hold: held(n, w, size, side * g.gap) }; };
/** crouch and lean just enough for the hand to get to q */
const bodyFor = (S: Spec, side: Side, q: P2): Pose => { for (let k = 0; k <= 1.001; k += 0.05) { const b: Pose = { ...crouch(S, 74 * k, side * 44 * k), yaw: side * 45 }, J = joints(S, { ...b, ...arm(side, {}) }), A = side > 0 ? J.armL : J.armR, x = A.S[0] - J.piv[0], y = A.S[1] - J.piv[1], c = Math.cos(J.lean), s = Math.sin(J.lean), p: P2 = [J.piv[0] + x * c - y * s, J.piv[1] + x * s + y * c]; if (Math.hypot(q[0] - side * 0.2 - p[0], q[1] - p[1]) < S.body.lu + S.body.ll - 0.03 || k >= 0.999) return b; } return {}; };
/** pick up: the open hand arrives, waits one frame, closes on `at`; then he stands up with it. Show thing() until `at` and stop drawing it from then on.
 *  p = place of the prop in the world: 0.35 to 0.45 m to his side for a child */
export const pickUp = (w: Who, c: Cam, at: number, n: HeldName, p: V3, o: { side?: Side; size?: number } = {}): Key[] => { const S = w.spec, q = reach(w.at, w.h, S, c, p), side: Side = o.side ?? (q[0] >= 0 ? 1 : -1), size = o.size ?? 0.9, g = gripOf(n), t: P2 = [q[0] - side * g.gap, q[1]], B = bodyFor(S, side, t), dir = side * (n === "ball" ? 90 : 120), back = palm(S, side, [t[0] - side * 0.2, t[1] + 0.12], dir, g.open, B), on = palm(S, side, t, dir, g.open, B);
  return [{ at: at - 22, d: 5, p: { face: { gaze: [side * 0.6, -0.9] } } }, { at: at - 18, d: 11, p: { ...B, ...arm(side, back) } }, { at: at - 6, d: 5, p: arm(side, on) }, { at: at - 3, d: 1, p: arm(side, { hand: g.hand, hold: held(n, w, size, side * g.gap) }) }, { at: at + 5, d: 12, over: 0.04, p: { hip: [0, 0], lean: 0, legL: { f: 0, k: 0, foot: 0 }, legR: { f: 0, k: 0, foot: 0 }, ...arm(side, holding(w, n, side, size)), face: { gaze: [side * 0.3, -0.3] } } }]; };
/** hand over: `give` already holds the prop (pickUp or holding on the side of the other one), `take` opens the hand before it arrives, the prop changes hands on `at`.
 *  They stand 1.0 to 1.2 m apart (children) and look at each other. Returns the keys of both */
export const handOver = (give: Who, take: Who, c: Cam, at: number, n: HeldName, o: { size?: number } = {}): { give: Key[]; take: Key[]; gap: number } => {
  const size = o.size ?? 0.9, g = gripOf(n), y = Math.min(give.at[1] + (give.spec.body.hem + 0.62) * mpd(give), take.at[1] + (take.spec.body.hem + 0.7) * mpd(take)), M: V3 = [(give.at[0] + take.at[0]) / 2, y, (give.at[2] + take.at[2]) / 2], a = reach(give.at, give.h, give.spec, c, M), b = reach(take.at, take.h, take.spec, c, M), s: Side = a[0] >= 0 ? 1 : -1, r = -s as Side;
  const lg: Pose = { yaw: s * 45, lean: s * 7 }, lt: Pose = { yaw: r * 45, lean: r * 5 }, ga = palm(give.spec, s, [a[0] - s * g.gap, a[1]], s * g.dir, g.hand, lg), tk = (x: number, y2: number, h: HandPose) => palm(take.spec, r, [b[0] - r * (g.gap + x), b[1] + y2], r * g.dir, h, lt), H = holding(take, n, r, size);
  return { gap: Math.hypot(give.at[0] - take.at[0], give.at[2] - take.at[2]),
    give: [{ at: at - 16, d: 10, p: { yaw: s * 45, lean: s * 7, face: { gaze: [s * 0.7, 0] }, ...arm(s, ga) } }, { at: at - 3, d: 1, p: arm(s, { hold: { name: n, scale: 0 } }) }, { at: at + 3, d: 1, p: arm(s, { hand: g.open }) }, { at: at + 4, d: 9, p: { lean: 0, ...arm(s, palm(give.spec, s, [s * 0.52, give.spec.body.hem + 0.3], s * 120, "relaxed")) } }],
    take: [{ at: at - 14, d: 4, p: { face: { gaze: [r * 0.7, -0.3] } } }, { at: at - 12, d: 7, p: { yaw: r * 45, lean: r * 5, ...arm(r, tk(0.2, -0.04, g.open)) } }, { at: at - 5, d: 4, p: arm(r, tk(0, 0, g.open)) }, { at: at - 3, d: 1, p: arm(r, { hand: g.hand, hold: held(n, take, size, r * g.gap) }) }, { at: at + 5, d: 10, p: { lean: 0, headTilt: r * 4, ...arm(r, H) } }] }; };

// ---- walking
/** walk from one place to another. The feet do not slide: the speed comes from the length of the legs. `at` = the frame he arrives (o.leave: the frame he starts).
 *  Give it the acting pose of the standing man; it returns the place and the pose of this frame */
export const walkTo = (f: number, c: Cam, w: { spec: Spec; h: number }, from: V3, dest: V3, at: number, standing: Pose, o: { leave?: boolean; cycle?: number } = {}): { at: V3; pose: Pose; frames: number } => {
  const cy = o.cycle ?? 17, d = Math.hypot(dest[0] - from[0], dest[2] - from[2]), v = walkSpeed(w.spec.body.hip, mpd(w), cy), N = Math.max(1, Math.round(d / v)), t0 = o.leave ? at : at - N, u = cl((f - t0) / N), P: V3 = [lerp(from[0], dest[0], u), lerp(from[1], dest[1], u), lerp(from[2], dest[2], u)], az = Math.atan2(dest[0] - from[0], dest[2] - from[2]) / D2R, k = ease(cl((f - t0 + 3) / 6)) * (1 - ease(cl((f - t0 - N + 3) / 7)));
  if (k <= 0) return { at: P, pose: standing, frames: N };
  const m = walk((f - t0) / cy, w.spec.body.hip), y0 = standing.yaw ?? 0, y1 = head(P, c, az), dy = ((y1 - y0 + 540) % 360) - 180, free = !standing.armL?.hold && !standing.armR?.hold, W: Pose = { ...standing, yaw: y0 + dy, hip: m.hip, lean: Math.sign(y1 || 1) * 3, legL: m.legL, legR: m.legR, sway: m.sway, headTilt: Math.sin(((f - t0) / cy) * 12.566) * 2 };
  if (free) { W.armL = { ...standing.armL, ...m.armL, tk: 0, pocket: 0 }; W.armR = { ...standing.armR, ...m.armR, tk: 0, pocket: 0 }; }
  return { at: P, pose: mixP({ hip: [0, 0], lean: 0, sway: 0, headTilt: 0, legL: { f: 0, k: 0, a: 0, foot: 0, toe: 24 }, legR: { f: 0, k: 0, a: 0, foot: 0, toe: 24 }, ...standing }, W, k), frames: N }; };
/** walk into the picture and stop at `dest` on frame `at` */
export const walkIn = (f: number, c: Cam, w: { spec: Spec; h: number }, from: V3, dest: V3, at: number, standing: Pose) => walkTo(f, c, w, from, dest, at, standing);
/** turn round and leave from frame `at` */
export const walkOut = (f: number, c: Cam, w: { spec: Spec; h: number }, from: V3, dest: V3, at: number, standing: Pose) => walkTo(f, c, w, from, dest, at, standing, { leave: true });

// ---- many figures. They stand ON THE GROUND, in 2 or 3 rows of depth, each with its own shadow
/** smallest faces that are read on a phone, as a share of the height of the picture. 0.07 = the picture is at most 14 heads tall */
export const READABLE = { main: 0.12, witness: 0.07 };
export const CROWD_MAX = 36;
/** places for n figures: at = middle of the front row, rows go away from the street. gap = metres between two neighbours */
export const places = (n: number, at: V3, gap = 1.05): { at: V3; row: number }[] => { const N = Math.min(n, CROWD_MAX), R = N < 3 ? 1 : N < 11 ? 2 : 3, base = Math.floor(N / R), o: { at: V3; row: number }[] = []; for (let r = 0; r < R; r++) { const m = base + (r >= R - (N % R) ? 1 : 0), i0 = o.length; for (let i = 0; i < m; i++) o.push({ row: r, at: [at[0] + (i - (m - 1) / 2) * gap + (r % 2 && m === base ? gap * 0.5 : 0) + 0.07 * Math.sin((i0 + i) * 2.7), at[1], at[2] - r * gap * 0.95 - 0.1 * Math.abs(Math.sin((i0 + i) * 4.1))] }); } return o; };
/** a camera for a crowd or for copies: everybody in the picture, from a little above the heads, so the back rows are seen between the front ones. extra = more places that must be in it (the hero) */
export const crowdCam = (n: number, at: V3, o: { gap?: number; h?: number; extra?: V3[]; from?: number } = {}): Cam => { const h = o.h ?? 1.4, P = [...places(n, at, o.gap).map((p) => p.at), ...(o.extra ?? [])], x0 = Math.min(...P.map((p) => p[0])) - 0.75, x1 = Math.max(...P.map((p) => p[0])) + 0.75, zf = Math.max(...P.map((p) => p[2])), zb = Math.min(...P.map((p) => p[2])), fov = 32, k = Math.tan((fov / 2) * D2R), wide = Math.max((x1 - x0) / (k * 32 / 9), (h * 1.75) / (2 * k)), X = (x0 + x1) / 2, a = (o.from ?? 8) * D2R, zc = (zf * 2 + zb) / 3, d = wide + (zf - zc); return { pos: [X + Math.sin(a) * d, at[1] + h * 1.55, zc + Math.cos(a) * d], look: [X, at[1] + h * 0.52, zc], fov }; };
/** n witnesses. They look at `look`; on frame `react` the nearest one opens the mouth and the others follow, 4 to 6 frames apart. specs = who they are (they take turns) */
export const crowd = (f: number, c: Cam, n: number, o: { at: V3; look: V3; react: number; specs: Spec[]; gap?: number; acts?: (i: number, S: Spec, react: number) => Key[] }): Actor[] => {
  const P = places(n, o.at, o.gap), order = P.map((p, i) => ({ i, d: Math.hypot(p.at[0] - o.look[0], p.at[2] - o.look[2]) })).sort((a, b) => a.d - b.d).map((q) => q.i); let r = o.react; const when: number[] = []; order.forEach((i, k) => { when[i] = r; r += 4 + ((k * 2) % 3); });
  return P.map(({ at, row }, i) => { const S = o.specs[(i * 2 + row) % o.specs.length], h = S.heightM * (0.95 + row * 0.045 + 0.04 * Math.sin(i * 3.9)), R = when[i], kind = [0, 1, 2, 4, 5][(i * 3 + row) % 5], y = to(at, c, o.look), yaw = Math.sign(y || 1) * Math.min(56, Math.max(18, Math.abs(y)));
    const p = act(pose({ yaw, face: { lid: 0.2 } }), [...idle(i, 0, R - 8), ...(o.acts?.(i, S, R) ?? amazed(S, R, 0.4 * Math.sign(yaw), kind)), ...idle(i + 3, R + 60, 4000)], f);
    return { spec: S, h, at: [at[0], at[1] + hop(f - R, 3, 0.1), at[2]] as V3, pose: live(p, f, i, [20 + i * 9, 95 + i * 13, 190 + i * 7]) }; }); };
/** n copies of one character, on the ground, in depth, each with its own shadow, angle, blink and eyebrow. Never pile them up.
 *  born(i) = frame on which copy i appears, with a ring of dust; before it nothing is drawn. Copy 0 is the first one */
export const copies = (f: number, c: Cam, n: number, o: { spec: Spec; at: V3; h?: number; gap?: number; born?: (i: number) => number | undefined; acts?: (i: number) => Key[]; lid?: number }): Actor[] => { const h0 = o.h ?? o.spec.heightM;
  return places(n, o.at, o.gap).flatMap(({ at }, i): Actor[] => { const b = o.born?.(i), t = b === undefined ? 999 : f - b; if (t < 0) return []; const k = t < 5 ? lerp(0.45, 1.06, ease((t + 1) / 5)) : t < 10 ? lerp(1.06, 1, ease((t - 4) / 6)) : 1, yaw = [26, -30, 40, -22, 34, -44, 20, -36][i % 8], br = 24 + ((i * 17) % 40);
    const keys: Key[] = o.acts ? o.acts(i) : [...idle(i, 0, 4000), ...[0, 1, 2, 3, 4, 5].flatMap((q): Key[] => [{ at: br + q * 78, d: 5, p: { face: { browL: { h: 0.1, r: 8 } } } }, { at: br + 24 + q * 78, d: 6, p: { face: { browL: { h: 0.02, r: 3 } } } }])];
    return [{ spec: o.spec, at, h: h0 * k, pose: live(act(stance(o.spec)({ yaw, face: { lid: o.lid ?? 0.4 } }), keys, f), f, i, [30 + i * 11, 120 + i * 7, 215 + i * 5]) }, ...(b === undefined ? [] : dust(at, h0, t))]; }); };
