// SHOT HELPERS: cameras that already respect the style. Each one gives { cam, yaw }: the camera, and the angle of the drawn card for the hero.
// Three-quarter is the default. Ask for `front: true` only in about 1 shot of 7 (15 % at most).
import { type Cam } from "./anim";
import { lean, type V3 } from "./stage";
type Who = { at: V3; h: number; heads?: number };
type Opt = { from?: number; side?: 1 | -1; turn?: number; front?: boolean };   // from = where the camera stands, degrees from the street side (-40 to 40); side = which way he looks on screen; turn = card angle
export type Framed = { cam: Cam; yaw: number; blur?: number; focus?: number };
const rad = (d: number) => (d * Math.PI) / 180, deg = (r: number) => (r * 180) / Math.PI, lim = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** card angles that look good, per size of shot. Outside them a flat card looks flat */
export const ANGLES = { close: [18, 50], medium: [18, 65], wide: [0, 90], over: [125, 165] } as const;
const yawOf = (k: "close" | "medium" | "wide", o: Opt) => (o.front ? 0 : (o.side ?? 1) * lim(o.turn ?? 32, ANGLES[k][0], ANGLES[k][1]));
/** a camera that sees `tall` metres of picture around the point p, from height y, never steeper than 25 degrees */
const view = (p: V3, tall: number, y: number, fov: number, from: number, x = 0): Cam => { const d = tall / 2 / Math.tan(rad(fov / 2)), a = rad(lim(from, -40, 40)), s: V3 = [Math.cos(a) * x, 0, -Math.sin(a) * x], m = d * Math.tan(rad(25)); return { pos: [p[0] + Math.sin(a) * d + s[0], lim(y, p[1] - m, p[1] + m), p[2] + Math.cos(a) * d + s[2]], look: [p[0] + s[0], p[1], p[2] + s[2]], fov }; };
/** head and shoulders. No witness needed */
export const close = (w: Who, o: Opt = {}): Framed => { const D = w.h / (w.heads ?? 2.63), y = w.at[1] + w.h - 0.62 * D; return { cam: view([w.at[0], y, w.at[2]], 2.05 * D, y - 0.12 * D, 36, o.from ?? 0, (o.side ?? 1) * 0.3 * D), yaw: yawOf("close", o) }; };
/** down to the hands. Leave room on the side he looks at: that is where the witness goes */
export const medium = (w: Who, o: Opt = {}): Framed => { const D = w.h / (w.heads ?? 2.63), y = w.at[1] + w.h - 1.02 * D; return { cam: view([w.at[0], y, w.at[2]], 2.75 * D, y - 0.2 * D, 38, o.from ?? 0, (o.side ?? 1) * 0.6 * D), yaw: yawOf("medium", o) }; };
/** whole figure, feet and shadow in the picture. `room` = height of the picture in heroes */
export const wide = (w: Who, o: Opt & { room?: number } = {}): Framed => { const r = w.h * (o.room ?? 1.75); return { cam: view([w.at[0], w.at[1] + w.h * 0.5, w.at[2]], r, Math.max(1.2, w.h * 0.75), 40, o.from ?? 0, (o.side ?? 1) * 0.25 * w.h), yaw: yawOf("wide", o) }; };
/** a hand or an object, `size` metres big, background blurred. Pass blur and focus on to the shot. No witness needed */
export const insert = (p: V3, size: number, o: Pick<Opt, "from"> = {}): Framed => { const cam = view(p, size * 2.1, p[1] + size * 0.35, 30, o.from ?? 14); return { cam, yaw: 0, blur: 14, focus: Math.hypot(cam.pos[0] - p[0], cam.pos[1] - p[1], cam.pos[2] - p[2]) }; };
/** over the shoulder of a witness who looks at the hero: the witness is big, from behind, on one side. `back` = card angle of the witness */
export const over = (hero: Who, wit: Who, o: Pick<Opt, "side" | "turn"> = {}): Framed & { back: number } => {
  const dx = wit.at[0] - hero.at[0], dz = wit.at[2] - hero.at[2], l = Math.hypot(dx, dz) || 1, u = [dx / l, dz / l], s = o.side ?? 1, D = wit.h / (wit.heads ?? 2.63), b = 2.5 * D, side = 1.05 * D * s, y = wit.at[1] + wit.h - 0.25 * D, T: V3 = [hero.at[0], hero.at[1] + hero.h * 0.62, hero.at[2]];
  const pos: V3 = [wit.at[0] + u[0] * b + u[1] * side, y, wit.at[2] + u[1] * b - u[0] * side], d = Math.hypot(pos[0] - T[0], pos[2] - T[2]), top = Math.atan((hero.at[1] + hero.h * 1.12 - y) / d), low = Math.atan((hero.at[1] + hero.h * 0.3 - y) / d);
  return { cam: { pos, look: [T[0], y + d * Math.tan((top + low) / 2), T[2]], fov: lim(deg(top - low) + 6, 34, 62) }, yaw: yawOf("medium", o), back: -s * lim(o.turn ?? 150, ANGLES.over[0], ANGLES.over[1]) }; };
/** THE GIANT SHOT (2.5 m and up): low camera on the street side, feet and shadow on the ground, the 6 m flagpole behind him and one witness near the lens.
 *  Put the hero at `at` and the witness at `kid`: from there a child is about a quarter of the picture high. Above 10 m he is too big for the yard: show a part of him */
export const giant = (h: number, o: { at?: V3; side?: 1 | -1; turn?: number } = {}): Framed & { at: V3; kid: V3 } => {
  const at: V3 = o.at ?? [-4.2, 0, 11.6], y = 1.45, near = 5.4, low = deg(Math.atan(y / near)) + 2.5;
  // the drawn card leans towards a low camera, so the top of the hair is nearer than the feet: angle of that point from the lens
  const top = (d: number) => { const l = lean(at, h, [at[0], y, at[2] + d]); return deg(Math.atan2(h * 1.13 * Math.cos(l) - y, d + h * 1.13 * Math.sin(l))); };
  let d = near + 1.5; const far = 23 - at[2]; while (d < far && low + 3 + top(d) > 46) d += 0.1;   // stays on the grass; the lens opens instead
  const fov = Math.max(40, low + 3 + top(d)), pitch = fov / 2 - low, x = at[0] + 0.12 * h, pos: V3 = [x, y, at[2] + d], k = Math.tan(rad(fov / 2)) * (16 / 9) * near * 0.6;
  return { cam: { pos, look: [x, y + d * Math.tan(rad(pitch)), at[2]], fov }, yaw: yawOf("medium", { side: o.side ?? 1, turn: o.turn ?? 26 }), at, kid: [x - k, 0, pos[2] - near] };
};
