// Oil storm short · LAYOUT: where things are and when, as plain numbers and pure functions (no three.js scene, no browser).
// The scene and the checkers read the SAME numbers. Units: metres. Deck space: x = towards the bow, y = up from the planks, z = to starboard.
// World space (exterior shots): the ship floats at the origin, bow towards +x. Characters work in D (head width): 1 D = D_SCALE m.
import WORDS_RAW from "./words.json";

export const FPS = 30, WIDTH = 1080, HEIGHT = 1920;
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;

// ---------- the voice: word times (s) from the voiceover → frames. The clock of everything ----------
export type Word = { t: string; f0: number; f1: number };
export const WORDS: Word[] = (WORDS_RAW as { t: string; s: number; e: number }[]).map((w) => ({ t: w.t.replace(/"/g, ""), f0: Math.round(w.s * FPS), f1: Math.max(Math.round(w.s * FPS) + 2, Math.round(w.e * FPS)) }));
export const VOICE_END = WORDS[WORDS.length - 1].f1;
export const FRAMES = VOICE_END + 26;   // a short tail after the last word
/** frame of the n-th occurrence (from 0) of a word (punctuation ignored) */
export const wordAt = (t: string, n = 0) => { const k = t.toLowerCase(); const hits = WORDS.filter((w) => w.t.toLowerCase().replace(/[^a-z']/g, "") === k); return (hits[n] ?? hits[0]).f0; };

// ---------- marks on the deck (m) ----------
/** the oil barrel: height and profile (staves bulge in the middle) */
export const BARREL_H = 0.9;
export const barrelRadius = (y: number, H = BARREL_H) => { const u = Math.min(0.5, Math.max(-0.5, y / H - 0.5)), R = H * 0.34; return R * (1 - 0.56 * u * u); };
export const barrelLid = (H = BARREL_H) => H - 0.015;
export const MAST_AT: [number, number] = [-0.75, 0], MAST_R = 0.17;
/** cast-iron galley stove on deck (centre of its base), its top height and its pot */
export const STOVE = { at: [3.45, -0.15] as [number, number], w: 0.62, d: 0.5, h: 0.62 };
export const POT_TOP = STOVE.h + 0.22;
/** where the barrel stands in each part of the story */
export const BARREL_DAY: [number, number] = [3.4, -1.05];
export const BARREL_STORM: [number, number] = [2.35, -1.25];
export const BARREL_RAIL: [number, number] = [0.9, 1.45];
/** the cook at the starboard rail (pours over it); the rail's top is at RAIL_Y, its inner face at RAIL_Z */
export const COOK_RAIL: [number, number] = [1.65, 1.62];
export const RAIL_Y = 0.86, RAIL_Z = 2.12;
export const LADLE_LEN = 0.56;

// ---------- the shots (frames). A cut lands on the word that opens the new image ----------
export type ShotId = "hook" | "galley" | "storm" | "buckets" | "roar" | "pour" | "slick" | "ripples" | "film" | "smooth" | "dawn" | "ladle";
export type Hour = "afternoon" | "night" | "dawn" | "storm";
export type CamShot = { pos: [number, number, number]; target: [number, number, number]; fov: number; roll: number };
export type Shot = { id: ShotId; f0: number; f1: number; hour: Hour; /** 0 calm … 1 storm */ storm: number; rain: number; space: "deck" | "world"; cast: ("cook" | "captain" | "deckhand")[] };

const C = [0, wordAt("you"), wordAt("then"), wordAt("the", 5), wordAt("throw"), wordAt("so"), wordAt("then", 1), wordAt("well"), wordAt("oil", 2), wordAt("no"), wordAt("by", 1), wordAt("now"), FRAMES];
export const SHOTS: Shot[] = [
  { id: "hook", hour: "storm", storm: 1, rain: 1, space: "deck", cast: ["cook"] },
  { id: "galley", hour: "afternoon", storm: 0, rain: 0, space: "deck", cast: ["cook", "captain"] },
  { id: "storm", hour: "storm", storm: 1, rain: 1, space: "world", cast: [] },
  { id: "buckets", hour: "storm", storm: 1, rain: 1, space: "deck", cast: ["cook", "deckhand"] },
  { id: "roar", hour: "storm", storm: 1, rain: 1, space: "deck", cast: ["captain"] },
  { id: "pour", hour: "storm", storm: 1, rain: 0.8, space: "deck", cast: ["cook", "deckhand"] },
  { id: "slick", hour: "storm", storm: 1, rain: 0.5, space: "world", cast: [] },
  { id: "ripples", hour: "storm", storm: 0.35, rain: 0, space: "world", cast: [] },
  { id: "film", hour: "storm", storm: 0.35, rain: 0, space: "world", cast: [] },
  { id: "smooth", hour: "storm", storm: 0.85, rain: 0.3, space: "deck", cast: ["cook", "captain"] },
  { id: "dawn", hour: "dawn", storm: 0.12, rain: 0, space: "world", cast: [] },
  { id: "ladle", hour: "dawn", storm: 0.08, rain: 0, space: "deck", cast: ["cook", "captain"] },
].map((s, i) => ({ ...(s as Omit<Shot, "f0" | "f1">), f0: C[i], f1: C[i + 1] }));
export const CUTS = SHOTS.slice(1).map((s) => s.f0);
export const shotAt = (F: number) => SHOTS.find((s) => F >= s.f0 && F < s.f1) ?? SHOTS[SHOTS.length - 1];
export const shotById = (id: ShotId) => SHOTS.find((s) => s.id === id)!;

// ---------- the slick of oil on the water (world x/z, m): a capsule a-b of radius r (a circle when a = b); k = strength ----------
export type Slick = { a: [number, number]; b: [number, number]; r: number; k: number; sheen: number };
const sm = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const rk = (F: number, a: number, b: number) => sm((F - a) / (b - a));
export const slickAt = (F: number): Slick | null => {
  const s = shotAt(F), u = F - s.f0, n = s.f1 - s.f0;
  switch (s.id) {
    case "hook": return { a: [0, 3.4], b: [0, 3.4], r: 1.2 + 7 * rk(u, 60, n), k: 1, sheen: 0.6 };
    case "pour": return { a: [1.5, 3.2], b: [1.5, 3.2], r: 0.6 + 3.5 * rk(u, 20, n), k: 1, sheen: 0.6 };
    // the crests vanish: the film races out from the starboard side and swallows the ship
    case "slick": return { a: [0, 3], b: [0, 3], r: 3 + 42 * rk(u, 4, n - 10), k: 1, sheen: 0.42 };
    // macro: the edge of the film sweeps across the patch of water under the lens
    case "film": return { a: [24, -32], b: [24, -32], r: 6 + 24 * rk(u, 0, n), k: 1, sheen: 1.8 };
    case "smooth": return { a: [0, 0], b: [0, 0], r: 60, k: 1, sheen: 0.5 };
    // morning: a rainbow trail behind the stern, laid on the water as the sloop sails on
    case "dawn": return { a: [-6.5, 0], b: [-90, 0], r: 3.2, k: 1, sheen: 1 };
    case "ladle": return { a: [-6.5, 0], b: [-90, 0], r: 3.2, k: 1, sheen: 1 };
    default: return null;
  }
};
/** the sloop sails (m/s, relative to the water): the water and its waves drift astern */
export const sailing = (F: number) => (shotAt(F).id === "dawn" || shotAt(F).id === "ladle" ? 3.2 : 0);
/** ripple strength on the water (the mechanism shots make the small ripples bigger so they read) */
export const rippleAt = (F: number) => { const id = shotAt(F).id; return id === "ripples" || id === "film" ? 3.2 : 1; };

/** lightning: frames of each flash (two pulses each) */
export const FLASHES = [wordAt("hurricane", 1) - 2, wordAt("houses") - 3, wordAt("crashed") + 6, wordAt("buckets") - 4, wordAt("overboard"), wordAt("laughed") + 4];
export const flashAt = (F: number) => { let k = 0; for (const f of FLASHES) { const d = F - f; if (d >= 0 && d < 14) k = Math.max(k, d < 3 ? 1 : d < 5 ? 0.25 : d < 7 ? 0.8 : Math.exp(-(d - 7) / 2.5) * 0.6); } return shotAt(F).rain > 0 ? k : 0; };

// ---------- cameras: a pure function of the frame per shot (deck space or world space) ----------
const lerp3 = (a: number[], b: number[], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] as [number, number, number];
/** ease that never stops: fast start, slow (but moving) end */
const ease = (k: number) => k * (1.25 - 0.25 * k);
export const camAt = (F: number): CamShot => {
  const s = shotAt(F), k = Math.min(1, Math.max(0, (F - s.f0) / Math.max(1, s.f1 - s.f0 - 1))), e = ease(k);
  switch (s.id) {
    // hook: low behind the cook at the rail, pushing in; the storm over his shoulder
    case "hook": return { pos: lerp3([3.45, 1.0, 1.05], [2.9, 1.08, 1.2], e), target: lerp3([1.45, 1.2, 2.15], [1.5, 1.2, 2.1], e), fov: 76 - 6 * e, roll: -4 + 3 * e };
    // galley by day: pull back that reveals the stove, the stinking barrel and the captain holding his nose
    case "galley": return { pos: lerp3([0.55, 1.4, 1.6], [0.0, 1.55, 1.85], e), target: lerp3([2.75, 0.95, -0.45], [2.6, 0.95, -0.5], e), fov: 72, roll: 0 };
    // the storm from outside: a slow arc around the sloop between the swells
    case "storm": { const a = 0.95 + 0.5 * e, R = 26 - 4 * e; return { pos: [R * Math.cos(a), 5.5 + 1.5 * e, R * Math.sin(a)], target: [0, 3.2, 0], fov: 60, roll: 3 * Math.sin(k * 3) }; }
    // buckets: the deckhand bails near the lens, the cook grabs his barrel in the back; the mast frames the left edge
    case "buckets": return { pos: lerp3([-2.05, 1.45, 1.85], [-1.8, 1.4, 1.72], e), target: lerp3([1.0, 0.85, 0.55], [1.1, 0.82, 0.48], e), fov: 80, roll: 2 };
    // the roar: low angle on the captain, a push towards his face
    case "roar": return { pos: lerp3([2.55, 0.82, 0.55], [2.2, 0.92, 0.3], e), target: lerp3([1.0, 1.42, -0.6], [1.0, 1.45, -0.6], e), fov: 72 - 4 * e, roll: 0 };
    // the pour: across the deck at the cook ladling over the rail; the deckhand laughs behind
    case "pour": return { pos: lerp3([3.65, 1.3, 0.85], [3.3, 1.25, 0.95], e), target: lerp3([1.35, 1.0, 1.45], [1.4, 1.0, 1.5], e), fov: 70, roll: -1.5 };
    // the crests vanish: high above, the camera rises as the film spreads
    case "slick": return { pos: lerp3([9, 24, 22], [11, 33, 27], e), target: [0, 0, 4], fov: 62, roll: 0 };
    // mechanism, ripples: just over the water, wind streaks racing across
    case "ripples": return { pos: lerp3([30, 2.0, -21], [31.2, 1.85, -20.2], e), target: lerp3([35, 0, -16.5], [35.6, 0, -16.0], e), fov: 70, roll: 0 };
    // mechanism, the film: same patch, the edge of the oil sweeps through and the ripples die
    case "film": return { pos: lerp3([31.4, 1.85, -20.1], [32.4, 2.2, -19.4], e), target: lerp3([35.7, 0, -15.9], [36.2, 0, -15.6], e), fov: 70, roll: 0 };
    // no grip: over the cook's shoulder to the smooth swell, the stunned captain in the frame
    case "smooth": return { pos: lerp3([2.95, 1.35, -1.25], [2.75, 1.3, -0.95], e), target: lerp3([2.25, 1.05, 1.78], [2.22, 1.05, 1.82], e), fov: 74, roll: 0 };
    // morning: high behind the stern, the rainbow trail leading to the sloop
    case "dawn": return { pos: lerp3([-34, 11, 9], [-27, 9.5, 7], e), target: lerp3([0, 2.5, 0], [2, 2.5, 0], e), fov: 58, roll: 0 };
    // the ladle: the captain hugs it, the cook grins
    case "ladle": return { pos: lerp3([4.25, 1.25, 1.25], [3.7, 1.2, 0.95], e), target: lerp3([2.1, 1.15, 0.1], [2.15, 1.15, 0.15], e), fov: 70, roll: 0 };
  }
};
/** radius of the lid, and the barrel as the deck props expect it (props.ts) */
export const barrelLidRadius = (H = BARREL_H) => barrelRadius(H, H) * 0.85;
export const BARREL = { at: [0, 0] as [number, number], height: BARREL_H };
