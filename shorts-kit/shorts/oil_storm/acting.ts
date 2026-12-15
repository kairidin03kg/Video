// Oil storm short · THE ACTING: every pose and every hand prop as a PURE function of the frame (no scene, no browser), so any frame
// renders on its own and the checkers measure every frame. Characters in D, in the group hanging from the deck (x bow, y up, z starboard).
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { talk, blinkAt, faceChange, ramp, mix, mix3, clamp } from "../../kit/character/motion";
import { COOK, CAPTAIN, DECKHAND, F_DETERMINED, F_HAPPY, F_WORRIED, F_DISGUST, F_ANGRY, F_STUNNED, F_LAUGH, F_SKEPTIC, F_SMUG, F_LOVE } from "./cast";
import { D_SCALE, m2D, shotAt, shotById, camAt, wordAt, WORDS, BARREL_H, barrelRadius, barrelLid, BARREL_DAY, BARREL_STORM, BARREL_RAIL, COOK_RAIL, STOVE, LADLE_LEN, type ShotId } from "./layout";

export const HAND_R = 0.08 * D_SCALE;
type XZ = [number, number];
const D2 = (p: XZ): XZ => [m2D(p[0]), m2D(p[1])];
const vD = (m: V3): V3 => [m2D(m[0]), m2D(m[1]), m2D(m[2])];
const towards = (p: XZ, q: XZ) => Math.atan2(q[0] - p[0], q[1] - p[1]);
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scl = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const nrm = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
/** angle (rad) mixing between two headings the short way */
const mixA = (a: number, b: number, t: number) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * t; };
/** where the character faces in a shot: its own heading pulled towards the shot's camera (cards read best facing the lens) */
const camXZ = (id: ShotId): XZ => { const s = shotById(id), c = camAt(Math.round((s.f0 + s.f1) / 2)).pos; return [m2D(c[0]), m2D(c[2])]; };

// ---------- a resting stance: weight on one leg, the free foot on its toe ----------
type Stance = { at: XZ; turn: number; weight?: 1 | -1; open?: number; lean?: [number, number]; bend?: [number, number]; head?: Pose3["head"]; handR: V3; handL: V3; elbowR?: V3; elbowL?: V3; face: Face; drop?: number };
const FREE_TOE = 0.45, FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);
export function stance(o: Stance): Pose3 {
  const g = o.turn, w = o.weight ?? 1, c = local([o.at[0], 1.21 - (o.drop ?? 0), o.at[1]], g, 0.1 * w, 0, 0), floor: V3 = [o.at[0], 0.034, o.at[1]];
  const support = { p: local(floor, g, 0.3 * w, 0, 0), heading: g - 0.6 * w }, free = { p: local(floor, g, -(0.36 + (o.open ?? 0)) * w, FREE_TOE_LIFT, 0.22), heading: g + 0.55 * w, toe: FREE_TOE };
  const kneeA = dl(g, 0.9 * w, 0, 0.45), kneeB = dl(g, -0.25 * w, 0, 1);
  return { hips: c, turn: g, lean: o.lean, bend: o.bend, head: o.head ? { ...o.head, turn: g + (o.head.turn ?? 0) } : undefined, footR: w > 0 ? support : free, footL: w > 0 ? free : support, kneePoleR: w > 0 ? kneeA : kneeB, kneePoleL: w > 0 ? kneeB : kneeA,
    handR: o.handR, handL: o.handL, elbowPoleR: o.elbowR ?? dl(g, 1, -0.2, -0.3), elbowPoleL: o.elbowL ?? dl(g, -1, -0.2, -0.3), face: o.face };
}
const hipsOf = (at: XZ, turn: number, w: 1 | -1 = 1, drop = 0): V3 => local([at[0], 1.21 - drop, at[1]], turn, 0.1 * w, 0, 0);
const words = (a: number, b: number) => WORDS.filter((w) => w.f0 >= a && w.f0 < b);
const speaking = (base: Face, f: number, ws: { t: string; f0: number; f1: number }[]): Face => { const s = talk(f, ws); return s.talking ? { ...base, mouth: "talk", talk: s.mouth } : base; };
/** breathing: a slow bob of the head so nobody freezes */
const breathe = (f: number, ph = 0) => 0.012 * Math.sin((f + ph) * 0.11);

// =====================================================================================================================
// THE LADLE CYCLE: scoop from the barrel at the rail, carry over the rail, tip it out. Pure function of the frame.
// =====================================================================================================================
const POUR_P = 46;
const COOK_AT_RAIL = D2(COOK_RAIL), RAIL_TURN = 0;   // facing the starboard rail (+z)
/** the bowl in the barrel (m), and the hand over the rail (m) */
const SCOOP_BOWL: V3 = [BARREL_RAIL[0] + 0.06, barrelLid() - 0.05, BARREL_RAIL[1] + 0.03];
const RAIL_HAND: V3 = [COOK_RAIL[0] + 0.1, 1.02, 2.05];
type LadleState = { visible: boolean; grip: V3; dir: V3; up: V3; full: boolean; tip: number };
/** phase of the pour (0-1) at frame f, with the hook starting mid-tip so the action is on screen on frame 0 */
const pourPhase = (f: number, id: ShotId) => { const o = id === "hook" ? 0.7 * POUR_P : 8; return (((f - shotById(id).f0 + o) % POUR_P) + POUR_P) % POUR_P / POUR_P; };
function pourLadle(f: number, id: ShotId): LadleState {
  const q = pourPhase(f, id);
  const scoopDir = nrm([-0.7, -0.62, -0.25]), scoopHand = sub(SCOOP_BOWL, scoopDir.map((v) => v * LADLE_LEN) as V3);
  const railDir = nrm([0.08, 0.12, 1]);
  const toScoop = ramp(q, 0.0, 0.26), out = ramp(q, 0.42, 0.66), tipK = ramp(q, 0.68, 0.8) * (1 - ramp(q, 0.9, 1.0));
  // hand path: rail → barrel (dip) → rail, lifted on the way so the bowl clears the rail
  const arc = Math.sin(Math.PI * clamp((q - 0.42) / 0.24)) * 0.18;
  let hand = mix3(mix3(RAIL_HAND, scoopHand, toScoop), RAIL_HAND, out); hand = [hand[0], hand[1] + arc + 0.04 * Math.sin(Math.PI * clamp(q / 0.26)), hand[2]];
  const dip = Math.sin(Math.PI * clamp((q - 0.26) / 0.16)) * 0.05; hand = [hand[0], hand[1] - dip, hand[2]];
  const dir = nrm(mix3(mix3(railDir, scoopDir, toScoop), railDir, out));
  // tipping: the bowl's opening turns from up to sideways-down around the handle
  const a = tipK * 2.1, up: V3 = [-Math.sin(a), Math.cos(a), 0];
  return { visible: true, grip: vD(hand), dir, up, full: q > 0.36 && q < 0.74, tip: tipK };
}
/** the drops of oil (m, deck space) poured at frame f: born at the bowl while tipping, they fly out over the rail and fall */
export function dropsAt(f: number): { p: [number, number, number]; r: number; stretch: number; dir: [number, number, number] }[] {
  const s = shotAt(f); if (s.id !== "hook" && s.id !== "pour") return [];
  const out: { p: [number, number, number]; r: number; stretch: number; dir: [number, number, number] }[] = [];
  for (let b = f - 40; b <= f; b++) {
    if (b < s.f0) continue; const L = pourLadle(b, s.id as ShotId); if (L.tip < 0.35) continue;
    const g = scl(L.grip, D_SCALE), tip = add(g, scl(L.dir, LADLE_LEN));
    for (let j = 0; j < 2; j++) {
      const dt = (f - b) / 30 + j * 0.017, v: V3 = [0.15 * Math.sin(b * 1.7 + j), 0.2, 1.1 + 0.25 * Math.sin(b * 2.3 + j)];
      const p: V3 = [tip[0] + v[0] * dt, tip[1] + v[1] * dt - 4.9 * dt * dt, tip[2] + v[2] * dt];
      if (p[1] < -1.5) continue; const vy = v[1] - 9.8 * dt;
      out.push({ p, r: 0.016 + 0.008 * ((b + j) % 3) / 2, stretch: 1 + Math.min(2.5, Math.abs(vy) * 0.45), dir: [v[0], vy, v[2]] });
    }
  }
  return out;
}

// =====================================================================================================================
// THE COOK
// =====================================================================================================================
const BARREL_GRAB = BARREL_STORM, COOK_GRAB_AT: XZ = (() => { const u = nrm([BARREL_GRAB[0] - 1.9, 0, BARREL_GRAB[1] + 0.75]); return [BARREL_GRAB[0] - u[0] * 0.56, BARREL_GRAB[1] - u[2] * 0.56]; })();
/** both hands on the barrel's shoulder, towards the cook (m): the hand balls just touch the staves */
export const COOK_HANDS_ON_BARREL = (() => { const c = BARREL_GRAB, u = nrm([c[0] - COOK_GRAB_AT[0], 0, c[1] - COOK_GRAB_AT[1]]), p: V3 = [-u[2], 0, u[0]];
  const y = 0.8, rr = barrelRadius(y) + HAND_R + 0.014;
  const at = (side: number): V3 => { const d = nrm([-u[0] * 0.15 + side * p[0] * 0.27, 0, -u[2] * 0.15 + side * p[2] * 0.27]); return [c[0] + d[0] * rr, y, c[1] + d[2] * rr]; };
  return { R: at(-1), L: at(1) }; })();
const STOVE_POT: V3 = [STOVE.at[0] + 0.08, STOVE.h + 0.12, STOVE.at[1] + 0.04];
const COOK_GALLEY: XZ = [2.72, 0.32];

export function cookPose(f: number): Pose3 | null {
  const s = shotAt(f), u = f - s.f0, blink = blinkAt(f, [s.f0 + 22, s.f0 + 88, s.f0 + 150]);
  switch (s.id) {
    case "hook": case "pour": {
      const at = COOK_AT_RAIL, cam = camXZ(s.id), turn = mixA(RAIL_TURN, towards(at, cam), 0.3), L = pourLadle(f, s.id);
      const face0 = s.id === "hook" ? F_DETERMINED : F_SMUG, face = { ...face0, blink };
      // the free hand holds the rail (storm) — the toe of the rail cap, beside the pouring hand
      const handL: V3 = vD([COOK_RAIL[0] + 0.38, 0.97, 2.03]);
      return stance({ at, turn, weight: -1, open: 0.05, lean: [0, 0.06 + 0.05 * L.tip], bend: [0, 0.03], handR: L.grip, handL, face,
        head: { turn: 0.25 - 0.3 * L.tip, tilt: 0.04, dy: breathe(f) } });
    }
    case "galley": {
      const at = D2(COOK_GALLEY), pot: XZ = [m2D(STOVE_POT[0]), m2D(STOVE_POT[2])], turn = mixA(towards(at, pot), towards(at, camXZ("galley")), 0.45);
      const L = galleyLadle(f), hated = ramp(f, wordAt("captain") + 6, wordAt("hated") + 8);
      const face = faceChange({ ...F_HAPPY }, { ...COOK.face, mouth: "smirk" }, hated);
      return stance({ at, turn, weight: 1, open: 0.08, lean: [0.03, -0.02], handR: L.grip, handL: local(hipsOf(at, turn), turn, -0.5, 0.25, 0.05),
        elbowL: dl(turn, -1, 0.2, -0.6), face: { ...face, blink }, head: { turn: mix(0.25, -0.35, hated), tilt: 0.06 * Math.sin(u * 0.2), dy: breathe(f) + 0.02 * Math.sin(u * 0.4) } });
    }
    case "buckets": {
      const grab = wordAt("grabbed", 1), k = ramp(f, grab - 6, grab + 3), at = D2(COOK_GRAB_AT), turnB = towards(at, D2(BARREL_GRAB)), turn = mixA(turnB, towards(at, camXZ("buckets")), 0.35 * (1 - k));
      const hips = hipsOf(at, turn, 1, 0.1 * k), wob = Math.sin(u * 0.5) * (1 - k);
      const armsUp: V3 = local(hips, turn, 0.62, 1.3 + 0.1 * wob, 0.1), armsUpL: V3 = local(hips, turn, -0.62, 1.3 - 0.1 * wob, 0.1);
      const H = COOK_HANDS_ON_BARREL, face = faceChange({ ...F_WORRIED }, { ...F_DETERMINED }, k);
      return stance({ at, turn, weight: 1, drop: 0.1 * k, lean: [0.14 * k * Math.sin(turnB), 0.14 * k * Math.cos(turnB)], bend: [0.05 * k * Math.sin(turnB), 0.05 * k * Math.cos(turnB)],
        handR: mix3(armsUp, vD(H.R), k), handL: mix3(armsUpL, vD(H.L), k), face: { ...face, blink }, head: { turn: mix(0.4 * wob, 0.3, k), tilt: -0.05 * k, dy: breathe(f) } });
    }
    case "smooth": {
      const at = D2([COOK_RAIL[0], 1.45]), turn = towards(at, camXZ("smooth")), hips = hipsOf(at, turn);
      const nod = Math.sin(Math.PI * ramp(f, wordAt("grip", 1) - 4, wordAt("grip", 1) + 10));
      return stance({ at, turn, weight: 1, open: 0.12, lean: [-0.03, -0.03], handR: local(hips, turn, -0.18, 0.98, 0.45), handL: local(hips, turn, 0.2, 0.92, 0.44),
        elbowR: dl(turn, 1, 0, 0.4), elbowL: dl(turn, -1, 0, 0.4), face: { ...F_SMUG, blink }, head: { turn: -0.2, tilt: 0.08 - 0.05 * nod, dy: breathe(f) - 0.04 * nod } });
    }
    case "ladle": {
      const at = D2([1.35, 0.4]), turn = towards(at, camXZ("ladle")), hips = hipsOf(at, turn);
      return stance({ at, turn, weight: -1, open: 0.1, handR: local(hips, turn, 0.52, 0.25, 0.02), handL: local(hips, turn, -0.52, 0.25, 0.02),
        elbowR: dl(turn, 1, 0.2, -0.6), elbowL: dl(turn, -1, 0.2, -0.6), face: { ...F_HAPPY, blink }, head: { turn: -0.3, tilt: 0.06, dy: breathe(f) } });
    }
    default: return null;
  }
}
/** stirring the soup: the bowl circles inside the pot, the hand follows on the handle */
function galleyLadle(f: number): LadleState {
  const a = f * 0.22, bowl: V3 = [STOVE_POT[0] + 0.07 * Math.cos(a), STOVE_POT[1] - 0.02, STOVE_POT[2] + 0.07 * Math.sin(a)];
  const hand0: V3 = [3.1, 1.1, 0.06], dir = nrm(sub(bowl, hand0)), hand = sub(bowl, scl(dir, LADLE_LEN));
  return { visible: true, grip: vD(hand), dir, up: [0, 1, 0], full: false, tip: 0 };
}

// =====================================================================================================================
// THE CAPTAIN
// =====================================================================================================================
export function captainPose(f: number): Pose3 | null {
  const s = shotAt(f), u = f - s.f0, blink = blinkAt(f, [s.f0 + 30, s.f0 + 96]);
  switch (s.id) {
    case "galley": {
      const at = D2([1.5, -0.75]), turn = towards(at, camXZ("galley")) - 0.35, hips = hipsOf(at, turn, -1), hated = ramp(f, wordAt("hated") - 4, wordAt("hated") + 6);
      // left hand pinches the nose; the right one fans the smell away (faster once he "hates" it)
      const fan = Math.sin(u * (0.35 + 0.25 * hated));
      return stance({ at, turn, weight: -1, open: 0.08, lean: [0, -0.03 - 0.03 * hated], handL: local(hips, turn, -0.05, 1.5, 0.56), handR: local(hips, turn, 0.55 + 0.18 * fan, 0.95 + 0.1 * fan, 0.35),
        elbowL: dl(turn, -1, -0.4, 0.2), face: { ...F_DISGUST, blink }, head: { turn: 0.35 + 0.08 * hated * Math.sin(u * 0.9), tilt: -0.08, dy: breathe(f) } });
    }
    case "roar": {
      const at = D2([1.0, -0.6]), turn = towards(at, camXZ("roar")), hips = hipsOf(at, turn), t0 = wordAt("throw");
      // point at the sea: anticipation (pull back), strike, shake on each word
      const a = ramp(f, t0 - 8, t0 - 1), st = ramp(f, t0 - 1, t0 + 4), rest: V3 = local(hips, turn, 0.55, 0.35, 0.1), back: V3 = local(hips, turn, 0.45, 0.8, -0.2);
      const point: V3 = [m2D(1.15), m2D(1.3), m2D(-0.1)], hand = mix3(mix3(rest, back, a), point, st);
      const shake = st * 0.05 * Math.sin(u * 2.1);
      const face = speaking({ ...F_ANGRY, blink: 0 }, f, words(t0, wordAt("roared")));
      return stance({ at, turn, weight: 1, open: 0.18, lean: [0.03, 0.05 * st], handR: [hand[0], hand[1] + shake, hand[2]], handL: local(hips, turn, -0.5, 0.25, 0.25),
        elbowR: dl(turn, 1, -0.2, -0.3), face, head: { turn: -0.15, tilt: -0.04 + 0.03 * Math.sin(u * 0.7), dy: 0.02 * Math.sin(u * 1.3) * st } });
    }
    case "smooth": {
      const at = D2([2.95, 1.0]), turn = towards(at, camXZ("smooth")), hips = hipsOf(at, turn, -1);
      const k = ramp(f, s.f0, s.f0 + 10);
      return stance({ at, turn, weight: -1, open: 0.05, handR: local(hips, turn, 0.42, 0.15 - 0.1 * k, 0.2), handL: local(hips, turn, -0.42, 0.15 - 0.1 * k, 0.2),
        face: { ...F_STUNNED, blink }, head: { turn: 0.0, tilt: -0.05, dy: breathe(f) } });
    }
    case "ladle": {
      const at = D2([1.85, -0.25]), turn = towards(at, camXZ("ladle")), hips = hipsOf(at, turn), sway = Math.sin(u * 0.16);
      const L = captainLadle(f);
      return stance({ at, turn, weight: 1, open: 0.05, lean: [0.03 * sway, 0], handR: L.grip, handL: add(L.grip, scl(L.dir, 0.36)),
        elbowR: dl(turn, 1, -0.4, 0.2), elbowL: dl(turn, -1, -0.4, 0.2), face: { ...F_LOVE, blink }, head: { turn: 0.25, tilt: 0.12 + 0.05 * sway, dy: breathe(f) } });
    }
    default: return null;
  }
}
function captainLadle(f: number): LadleState {
  const s = shotAt(f), u = f - s.f0, at = D2([1.85, -0.25]), turn = towards(at, camXZ("ladle")), hips = hipsOf(at, turn);
  const grip = local(hips, turn, -0.02, 0.88, 0.44), sway = Math.sin(u * 0.16);
  return { visible: true, grip, dir: nrm(local([0, 0, 0], turn, -0.62 + 0.06 * sway, 1, 0.3)), up: nrm(local([0, 0, 0], turn, 0, 0, 1)), full: false, tip: 0 };
}

// =====================================================================================================================
// THE DECKHAND
// =====================================================================================================================
const BAIL_P = 40;
type BucketState = { visible: boolean; grip: V3; tilt: number; turn: number };
export function deckhandPose(f: number): Pose3 | null {
  const s = shotAt(f), u = f - s.f0, blink = blinkAt(f, [s.f0 + 18, s.f0 + 70]);
  switch (s.id) {
    case "buckets": {
      const at = D2([0.35, 1.4]), turn = mixA(0, towards(at, camXZ("buckets")), 0.45), hips = hipsOf(at, turn), B = bail(f);
      return stance({ at, turn, weight: 1, open: 0.15, drop: 0.12 * (1 - B.up), lean: [0, 0.1 * (1 - B.up)], bend: [0, 0.06 * (1 - B.up)],
        handR: add(B.mid, dl(turn, 0.13, 0, 0)), handL: add(B.mid, dl(turn, -0.13, 0, 0)), face: { ...F_WORRIED, blink }, head: { turn: 0.3, tilt: 0.04, dy: breathe(f) } });
    }
    case "pour": {
      const at = D2([0.55, 0.85]), turn = towards(at, camXZ("pour")) - 0.3, hips = hipsOf(at, turn), l0 = wordAt("laughed") - 8, k = ramp(f, l0, l0 + 5);
      const shake = k * Math.sin(u * 1.6);
      const face = faceChange({ ...F_SKEPTIC, blink }, { ...F_LAUGH }, k);
      return stance({ at, turn, weight: 1, open: 0.1, lean: [0, -0.06 * k], bend: [0, -0.04 * k],
        handR: mix3(local(hips, turn, -0.2, 0.95, 0.45), local(hips, turn, 0.25, 0.55 + 0.05 * shake, 0.42), k),
        handL: mix3(local(hips, turn, 0.2, 0.9, 0.44), local(hips, turn, -0.25, 0.5 - 0.05 * shake, 0.42), k),
        elbowR: dl(turn, 1, 0, 0.4), elbowL: dl(turn, -1, 0, 0.4), face, head: { turn: 0.2, tilt: 0.1 * shake, dy: 0.04 * Math.abs(shake) + breathe(f) } });
    }
    default: return null;
  }
}
/** bailing: scoop low in front, swing up and over the rail, empty, back. mid = between the hands (D) */
function bail(f: number) {
  const s = shotById("buckets"), q = (((f - s.f0 + 6) % BAIL_P) + BAIL_P) % BAIL_P / BAIL_P, at = D2([0.35, 1.4]), turn = mixA(0, towards(at, camXZ("buckets")), 0.45), hips = hipsOf(at, turn);
  const up = ramp(q, 0.15, 0.5) * (1 - ramp(q, 0.75, 1.0));
  const low = local(hips, 0, 0, 0.05, 0.5), high = local(hips, 0, 0, 1.55, 0.62);
  return { mid: mix3(low, high, up), up, tilt: ramp(q, 0.48, 0.62) * (1 - ramp(q, 0.75, 0.95)), turn };
}
export function bucketAt(f: number): BucketState {
  if (shotAt(f).id !== "buckets") return { visible: false, grip: [0, 0, 0], tilt: 0, turn: 0 };
  const B = bail(f); return { visible: true, grip: B.mid, tilt: B.tilt, turn: B.turn };
}

// =====================================================================================================================
// PROPS PER FRAME: the ladle (who holds it), the barrel (where it stands), the stink
// =====================================================================================================================
export function ladleAt(f: number): LadleState {
  const id = shotAt(f).id;
  if (id === "hook" || id === "pour") return pourLadle(f, id);
  if (id === "galley") return galleyLadle(f);
  if (id === "ladle") return captainLadle(f);
  return { visible: false, grip: [0, 0, 0], dir: [0, 1, 0], up: [0, 0, 1], full: false, tip: 0 };
}
export function barrelAt(f: number): { at: XZ; visible: boolean } {
  const id = shotAt(f).id;
  if (id === "galley" || id === "ladle") return { at: BARREL_DAY, visible: true };
  if (id === "buckets" || id === "roar") return { at: BARREL_STORM, visible: true };
  return { at: BARREL_RAIL, visible: true };
}
export const stinkAt = (f: number) => (shotAt(f).id === "galley" ? 1 : 0);

export const POSES = [
  { id: "cook", pose: cookPose, style: COOK.style },
  { id: "captain", pose: captainPose, style: CAPTAIN.style },
  { id: "deckhand", pose: deckhandPose, style: DECKHAND.style },
];
export { BARREL_H };
