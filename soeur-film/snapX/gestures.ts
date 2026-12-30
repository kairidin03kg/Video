// GESTURES: partial poses and key factories. Targets are relative to the character, so any character can do any gesture.
import type { Pose, Spec } from "./puppet";
import { cl, ease, type Key } from "./anim";
const D2R = Math.PI / 180;
/** knees bent by th degrees with the feet planted */
export const crouch = (S: Spec, th: number, lean = 0): Pose => { const l = S.body.hip - 0.12; return { hip: [0, -l * (1 - Math.cos(th * D2R))], lean, legL: { toe: 24, f: th, k: 2 * th, foot: 0 }, legR: { toe: 24, f: th, k: 2 * th, foot: 0 } }; };
export const hips = (S: Spec): Pose => ({ armL: { to: [0.5, S.body.hem + 0.36], bend: 1, hand: "fist", wrist: 20, pocket: 0 }, armR: { to: [-0.5, S.body.hem + 0.36], bend: -1, hand: "fist", wrist: 20, pocket: 0 } });
export const cheeks = (S: Spec): Pose => ({ armL: { to: [0.57, S.H - 0.86], bend: -1, hand: "open", wrist: 22, front: true }, armR: { to: [-0.57, S.H - 0.86], bend: 1, hand: "open", wrist: 22, front: true } });
/** hand over the brows, looking far away */
export const shade = (S: Spec): Pose => ({ armR: { to: [-0.62, S.H - 0.52], bend: 1, hand: "relaxed", wrist: -75, front: true, pocket: 0 } });
export const pointUp = (S: Spec, side: "L" | "R"): Pose => ({ [side === "L" ? "armL" : "armR"]: { to: [side === "L" ? 0.78 : -0.78, S.body.sh + 0.4], bend: side === "L" ? -1 : 1, hand: "point", front: true, wrist: 28 } });
export const film = (S: Spec): Pose => ({ armR: { to: [-0.5, S.body.sh + 0.2], bend: 1, hand: "grip", front: true, hold: { name: "phone", rot: 0, scale: 0.8, text: "REC" } }, armL: { to: [0.5, S.body.hem + 0.42], bend: 1, hand: "fist" } });
export const hug = (S: Spec): Pose => ({ armL: { to: [0.18, S.body.sh - 0.42], bend: 1, hand: "relaxed", front: true, wrist: 40 }, armR: { to: [-0.18, S.body.sh - 0.42], bend: -1, hand: "relaxed", front: true, wrist: 40 } });
export const WOW = { lid: 0, eye: 1.13, mouth: "shock" as const, browL: { h: 0.1, r: 8 }, browR: { h: 0.1, r: 8 } };
/** eyes first, then the head goes back, the hands last. Every kid has its own way of being amazed (kind) */
export const amazed = (S: Spec, r: number, gx: number, kind: number): Key[] => { const s = kind % 2 ? 1 : -1, G: Pose[] = [cheeks(S), pointUp(S, "L"), { armL: { a: 32, f: 32, a2: 40, f2: 66, hand: "open" }, armR: { a: 32, f: 32, a2: 40, f2: 66, hand: "open" } }, film(S), pointUp(S, "R"), { armL: { a: 150, f: 0, a2: 172, f2: 0, hand: "open" }, armR: { a: 150, f: 0, a2: 172, f2: 0, hand: "open" } }];
  return [{ at: r - 5, d: 4, p: { face: { gaze: [gx * 0.5, 0.7] } } }, { at: r, d: 6, over: 0.07, p: { face: { ...WOW, gaze: [gx, 1] }, head: [0, 0.05], headTilt: kind % 6 ? s * 6 : 1, lean: s * 3 } }, { at: r + 3, d: 9, p: G[kind % G.length] }, { at: r + 24, d: 10, p: { headTilt: s * -4, head: [0, 0.02], lean: s * -2, face: { mouth: kind % 3 ? "o" : "open" } } }, { at: r + 48, d: 10, p: { headTilt: s * 5, head: [0, 0.05], face: { mouth: "smile" } } }]; };
/** weight shift every ~20 frames so that nobody is a still picture */
export const idle = (seed: number, from: number, to: number): Key[] => { const o: Key[] = []; for (let f = from + ((seed * 7) % 17), i = seed; f < to; f += 19 + ((seed * 5 + i * 3) % 9), i++) o.push({ at: f, d: 10, p: { headTilt: [4, -5, 2, -3][i % 4], lean: [2, -2, -1, 3][i % 4], head: [[0.015, -0.02, 0, 0.02][i % 4], [0, 0.015, -0.015, 0.01][i % 4]] } }); return o; };
/** the ground jumps under the kids when the giant stretches: height in metres above the soil */
export const hop = (since: number, delay: number, m = 0.09) => { const t = (since - delay) / 8; return t > 0 && t < 1 ? 4 * m * t * (1 - t) : 0; };
export const lift = (f: number, a: number, b: number) => ease(cl((f - a) / (b - a)));
