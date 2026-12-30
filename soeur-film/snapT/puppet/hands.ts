// Hands: white, 4 sausage digits (thumb + 3), 0.33 D long, 7 drawings. Local space: wrist at 0,0, fingers towards +y, thumb on +x.
import { Pen, circle, limb, mix, oval, poly, rad, smooth, tube, blob, paintTube } from "./pen";
import { drawProp } from "./prop3d";
import type { Held, HandPose, P2 } from "./types";

type Digit = { p: P2; j: P2; q: P2; r?: number; own?: boolean };  // own = drawn as a separate shape in front of the palm (curled)
const D = (p: P2, ang: number, len: number, curl = 0, o: Partial<Digit> = {}): Digit => {
  const a = rad(ang), b = rad(ang + curl), h = len / 2; const j: P2 = [p[0] + Math.sin(a) * h, p[1] + Math.cos(a) * h]; return { p, j, q: [j[0] + Math.sin(b) * h, j[1] + Math.cos(b) * h], ...o };
};
type Drawing = { palm: P2[]; back: Digit[]; front: Digit[]; crease?: P2[][] };
const PALM: P2[] = [[-0.06, -0.02], [-0.105, 0.07], [-0.1, 0.16], [0, 0.185], [0.095, 0.155], [0.1, 0.06], [0.06, -0.02]];
const HANDS: Record<HandPose, Drawing> = {
  relaxed: { palm: [[-0.06, -0.02], [-0.1, 0.06], [-0.1, 0.15], [-0.01, 0.18], [0.085, 0.15], [0.09, 0.05], [0.055, -0.02]],
    back: [D([-0.065, 0.15], -6, 0.13, 14), D([0.0, 0.165], 2, 0.145, 12), D([0.06, 0.145], 8, 0.125, 6)], front: [D([0.07, 0.05], 28, 0.14, -34, { own: true, r: 0.042 })], crease: [] },
  fist: { palm: [[-0.06, -0.02], [-0.115, 0.06], [-0.115, 0.17], [0, 0.215], [0.11, 0.17], [0.11, 0.06], [0.06, -0.02]], back: [],
    front: [D([-0.072, 0.185], 180, 0.075, 0, { own: true, r: 0.046 }), D([0.002, 0.198], 180, 0.085, 0, { own: true, r: 0.047 }), D([0.074, 0.183], 180, 0.075, 0, { own: true, r: 0.046 }), D([0.098, 0.045], -58, 0.13, -14, { own: true, r: 0.043 })] },
  open: { palm: PALM, back: [D([-0.07, 0.145], -20, 0.155, 0), D([0.0, 0.165], 1, 0.17, 0), D([0.068, 0.145], 22, 0.155, 0), D([0.06, 0.05], 66, 0.155, -16, { r: 0.043 })], front: [], crease: [[[-0.045, 0.075], [0.0, 0.055], [0.05, 0.085]]] },
  point: { palm: [[-0.06, -0.02], [-0.11, 0.06], [-0.11, 0.15], [-0.01, 0.185], [0.095, 0.16], [0.1, 0.05], [0.055, -0.02]], back: [D([0.062, 0.14], 2, 0.21, 2, { r: 0.045 })],
    front: [D([-0.07, 0.165], 180, 0.07, 0, { own: true, r: 0.045 }), D([0.004, 0.172], 180, 0.075, 0, { own: true, r: 0.045 }), D([0.092, 0.03], -48, 0.13, -20, { own: true, r: 0.042 })] },
  pinch: { palm: [[-0.055, -0.02], [-0.1, 0.05], [-0.1, 0.14], [-0.01, 0.175], [0.08, 0.15], [0.085, 0.05], [0.055, -0.02]],
    back: [D([-0.072, 0.13], -30, 0.15, 26), D([-0.012, 0.155], -10, 0.165, 26), { p: [0.052, 0.14], j: [0.1, 0.25], q: [0.175, 0.235], r: 0.042 }],
    front: [{ p: [0.065, 0.05], j: [0.16, 0.075], q: [0.19, 0.165], r: 0.042, own: true }] },
  grip: { palm: PALM, back: [D([0.075, 0.06], 38, 0.13, -20, { r: 0.043 })],
    front: [{ p: [-0.1, 0.185], j: [-0.045, 0.215], q: [0.035, 0.195], r: 0.042, own: true }, { p: [-0.115, 0.115], j: [-0.05, 0.14], q: [0.045, 0.125], r: 0.043, own: true }, { p: [-0.1, 0.045], j: [-0.04, 0.066], q: [0.035, 0.055], r: 0.041, own: true }] },
  palmUp: { palm: [[-0.045, -0.02], [-0.06, 0.06], [-0.045, 0.17], [0.0, 0.19], [0.05, 0.16], [0.062, 0.06], [0.045, -0.02]],
    back: [D([-0.012, 0.16], -4, 0.16, 16, { r: 0.04 }), D([0.012, 0.15], 6, 0.165, 18, { r: 0.041 }), D([0.02, 0.06], 52, 0.13, -26, { r: 0.041 })], front: [D([0.012, 0.13], 16, 0.16, 22, { own: true, r: 0.041 })] },
};
export const HAND_POSES = Object.keys(HANDS) as HandPose[];
let FINE = 18; // samples per finger: close-ups need more discs or the outline looks chewed
const digC = (d: Digit) => limb(d.p, d.j, d.q, 0.07, FINE);
const FAT = 1.17, digW = (d: Digit) => (t: number) => (d.r ?? 0.044) * FAT * 2 * (1 - 0.06 * t);

export function drawHand(P: Pen, at: P2, rot: number, flip: boolean, name: HandPose, skin: { base: string; edge: string }, held?: Held, lightRot = 0) {
  const H = HANDS[name], x = P.x, m0 = x.getTransform(); FINE = Math.hypot(m0.a, m0.b) > 420 ? 90 : 18;
  P.at(at, rot, () => {
    const L: P2 = (() => { const a = Math.atan2(P.L[1], P.L[0]) - rot - lightRot, c = Math.cos(a) * (flip ? -1 : 1); return [c, Math.sin(a)]; })();
    const palm = blob(H.palm), w = P.w, edge = skin.edge, deep = mix(skin.edge, "#9C78D8", 0.35);
    const tone = { base: skin.base, dark: "#D9C6EA", light: "#FFFFFF" }, x0 = P.L; P.L = L; // the same tube paint as sleeves and legs
    const shade = (path: Path2D) => P.clip(path, () => { P.fill(path, skin.base); const q = new Path2D(); q.rect(-2, -2, 4, 4); q.addPath(path, new DOMMatrix([1, 0, 0, 1, L[0] * 0.024, L[1] * 0.024])); P.soft(0.007, () => { P.x.fillStyle = tone.dark; P.x.fill(q, "evenodd"); }); });
    const finger = (path: Path2D, c: P2[], w1: number) => P.clip(path, () => { P.fill(path, skin.base); paintTube(P, c, w1, tone, "skin"); });
    // palm + the digits that belong to its silhouette: ink union first, fill after
    for (const d of H.back) P.fill(tube(digC(d), digW(d), 0), P.ink);
    P.line(palm, P.ink, w * 2); P.fill(palm, P.ink);
    for (const d of H.back) { const c = digC(d), t = tube(c, digW(d), -w); finger(t, c, digW(d)(0.5) - 2 * w); }
    shade(palm);
    // seams between neighbouring fingers and soft shadow at their roots
    for (const d of H.back) { const c = digC(d), n = c.length, i4 = Math.floor(n * 0.22); const nx = -(c[i4][1] - c[0][1]), ny = c[i4][0] - c[0][0], l = Math.hypot(nx, ny) || 1, rr = (d.r ?? 0.044) * FAT - w * 0.5;
      for (const s of [-1, 1]) { const e = c.slice(0, Math.floor(n * 0.55)).map((q) => [q[0] + (nx / l) * rr * s, q[1] + (ny / l) * rr * s] as P2); P.brush([e[Math.floor(n * 0.11)], e[Math.floor(e.length / 2)], e[e.length - 1]], w * 0.8, P.ink, 0.6, 0.6); } }
    P.clip(palm, () => P.soft(0.025, () => P.line(poly([[-0.09 - L[0] * 0.02, 0.0], [0.09 - L[0] * 0.02, -0.01]], false), deep, 0.05)));
    for (const c of H.crease ?? []) P.brush(c, w * 0.6, mix(P.ink, edge, 0.35), 0.4, 0.4);
    if (held) drawHeld(P, held, name, L, flip, rot);
    for (const d of H.front) { const c = digC(d), t = tube(c, digW(d), 0);
      if (d.own) { P.clip(palm, () => P.soft(0.018, () => P.fill(tube(c.map((q) => [q[0] - L[0] * 0.018, q[1] - L[1] * 0.018 - 0.004] as P2), digW(d), 0.004), deep))); }
      P.fill(t, P.ink); const ti = tube(c, digW(d), -w); finger(ti, c, digW(d)(0.5) - 2 * w);
      // knuckle glint
      P.clip(ti, () => P.brush([[c[2][0] + L[0] * 0.018, c[2][1] + L[1] * 0.018], [c[c.length - 4][0] + L[0] * 0.018, c[c.length - 4][1] + L[1] * 0.018]], 0.014, "rgba(255,255,255,.9)", 0.4, 0.4)); }
    P.L = x0;
  }, flip ? -1 : 1, 1);
}

const text = (P: Pen, s: string, c: P2, size: number, col: string, maxW = 9, font = "Poppins") => { const x = P.x; x.save(); x.translate(c[0], c[1]); x.scale(0.01, -0.01); x.font = `800 ${size * 100}px ${font}, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = col; x.fillText(s, 0, 0, maxW * 100); x.restore(); };
export { text as drawText };


/** Props held in the hand (same outline as the puppets). Drawn between the palm and the front fingers. */
function drawHeld(P: Pen, h: Held, pose: HandPose, L: P2, flip: boolean, handRot: number) {
  const c: P2 = pose === "pinch" ? [0.2, 0.215] : pose === "palmUp" ? [0.1, 0.16] : [-0.02, 0.13];
  // h.rot is absolute (0 = upright on screen), whatever the hand does
  P.at(c, flip ? handRot - rad(h.rot ?? 0) : rad(h.rot ?? 0) - handRot, () => { const s = h.scale ?? 1; const un = (flip && h.name !== "megaphone" ? -1 : 1) * (h.mirror ? -1 : 1); P.at([(h.off?.[0] ?? 0) * (flip ? -1 : 1), h.off?.[1] ?? 0], 0, () => heldShape(P, h, [L[0] * un, L[1]]), s * un, s); });
}
/** every hand-held object is a real 3D model with the ink of the characters, rendered between the palm and the fingers */
export function heldShape(P: Pen, h: Held, L: P2) { drawProp(P, h.name, h.text, L); }
