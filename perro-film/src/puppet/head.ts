// Head: ball with lilac rim gradient, sliding face, 12 mouths, hair as a continuous cap that turns with the head, glasses, cap.
import { Pen, blob, circle, clamp, mix, mixN, oval, poly, rad, smooth, sstep, alpha, LAYER } from "./pen";
import type { Face, Mouth, P2, Spec } from "./types";
const R = 0.5;

/** azimuth on the ball -> x and horizontal squeeze. The turn is softened as measured in the style; past 90 degrees the feature keeps going out and the head circle clips it, nothing pops */
const slide = (yaw: number, az: number) => { const y = yaw * mixN(0.82, 1, sstep(80, 140, Math.abs(yaw))), t = y + az, a = Math.abs(t); return { x: a <= 90 ? R * 0.98 * Math.sin(rad(t)) : Math.sign(t) * R * (0.98 + rad(a - 90) * 1.2), k: Math.cos(rad(t)), on: a < 97 }; };

/** three layers and nothing else: very soft radial falloff, hard lilac crescent, thin white stroke. Locked to the screen: rot undoes the tilt of the head */
export function headBall(P: Pen, S: Spec, rot = 0) {
  const w = P.w, c = circle([0, 0], R - w / 2), { base } = S.skin, rim = "#EAD9E2";
  P.fill(c, base);
  P.clip(c, () => {
    if (LAYER.n >= 3) P.fill(c, P.rad([0, 0], 0.05, R, [[0, alpha(rim, 0)], [0.4, alpha(rim, 0.12)], [0.75, alpha(rim, 0.5)], [1, rim]]));
    P.at([0, 0], rot, () => { if (LAYER.n < 4) return; const q = new Path2D(); q.rect(-1, -1, 2, 2); q.arc(0.05, -0.05, R, 0, Math.PI * 2); P.x.fillStyle = "#D4BFE1"; P.x.fill(q, "evenodd");
      if (LAYER.n < 5) return; const a = new Path2D(); a.arc(0, 0, R - w - 0.017, rad(135 - 24), rad(135 + 24)); P.line(a, "#FFFFFF", 0.0125); });
  });
  P.line(c);
}

/** the number in the acting IS the share of the eye that the lid covers: 0.17 at rest, 0.4 bored, 1 closed */
const lidOf = (l: number) => clamp(l);
function eye(P: Pen, S: Spec, F: Face, x: number, k: number, side: 1 | -1, lid0: number) {
  const s = F.eye ?? 1, sq = Math.max(0.6, k / Math.cos(rad(24.5))), rx = 0.107 * s * Math.min(1, sq), ry = 0.156 * s, y = -0.045, w = P.w, g = F.gaze ?? [0, 0], lid = lidOf(lid0);
  P.at([x + g[0] * 0.028, y + g[1] * 0.022], 0, () => {
    const e = oval([0, 0], rx, ry), cut = Math.max(lid, s > 1.05 ? 0 : 0.09), yl = ry - cut * ry * 2, half = rx * Math.sqrt(Math.max(0.05, 1 - (yl / ry) ** 2)), t = rad((F.lidRot ?? 0) * side);
    if (lid > 0.93) { P.brush([[-rx * 1.2, 0.012], [0, -0.03], [rx * 1.2, 0.012]], 0.032, P.ink, 0.3, 0.3); return; }
    P.x.save(); if (cut > 0) { const u: P2 = [Math.cos(t), Math.sin(t)], q = (a: number, b: number): P2 => [u[0] * a - u[1] * b, yl + u[1] * a + u[0] * b]; P.x.clip(poly([q(-0.4, 0), q(0.4, 0), q(0.4, -0.6), q(-0.4, -0.6)])); }
    P.fill(e, P.lin([0, ry * 0.2], [0, -ry], [[0, P.ink], [0.7, "#2C0B6E"], [1, "#3A1785"]]));
    P.clip(e, () => { const hy = Math.min(ry * 0.42, yl - 0.045); P.fill(oval([-rx * 0.3 + g[0] * 0.03, hy + g[1] * 0.022], 0.027 * s * Math.min(1, sq), 0.03 * s), "#FFFFFF"); P.fill(circle([rx * 0.34 + g[0] * 0.026, -ry * 0.5 + g[1] * 0.022], 0.012 * s), "#F3EAFF"); });
    P.x.restore();
    if (cut > 0) P.at([0, yl], t, () => { P.line(poly([[-half - 0.006, 0], [half + 0.006, 0]], false), P.ink, w * 1.25); for (const q of [-1, 1]) P.brush([[q * half, 0.002], [q * (half + 0.03 * Math.min(1, sq)), -0.012]], w * 1.25, P.ink, 0, 0.7); });   // straight cut of the lid with its two tiny lashes
  });
}

function mouth(P: Pen, m: Mouth, k: number, x: number, K = 1, dy = 0) {
  const y = -0.28 + dy, w = P.w, IN = "#5A1746", TO = "#F2718A", TE = "#FFFDF8";
  const cav = (p: Path2D, tongue?: P2, tr = 0.05, teeth = 0) => { P.fill(p, P.lin([0, 0.06], [0, -0.09], [[0, "#3E0F3C"], [1, IN]])); P.clip(p, () => { if (tongue) P.fill(oval(tongue, tr * 1.35, tr), TO); if (teeth) { const q = new Path2D(); q.rect(-0.3, 0.075 - teeth, 0.6, 0.3); P.fill(q, TE); } }); P.line(p, P.ink, w * 0.9); };
  P.at([x, y], 0, () => {
    switch (m) {
      case "rest": P.fill(blob([[-0.055, 0.004], [0, 0.02], [0.055, 0.004], [0.028, -0.014], [-0.028, -0.014]]), P.ink); break;
      case "line": P.brush([[-0.075, 0], [0, 0.004], [0.075, 0]], 0.026, P.ink, 0.2, 0.2); break;
      case "o": cav(oval([0, -0.005], 0.05, 0.062), [0, -0.055], 0.03); break;
      case "half": cav(blob([[-0.085, 0.018], [0, 0.028], [0.085, 0.018], [0.05, -0.035], [0, -0.048], [-0.05, -0.035]]), [0, -0.05], 0.03, 0.058); break;
      case "smirk": P.brush([[-0.075, -0.012], [0.0, -0.018], [0.06, 0.004], [0.098, 0.04]], 0.028, P.ink, 0.2, 0.15); P.brush([[0.085, 0.055], [0.108, 0.036]], 0.018, P.ink, 0.3, 0.3); break;
      case "open": cav(blob([[-0.1, 0.04], [0, 0.052], [0.1, 0.04], [0.085, -0.05], [0, -0.1], [-0.085, -0.05]]), [0, -0.085], 0.05, 0.04); break;
      case "teeth": { const p = blob([[-0.11, 0.032], [0, 0.04], [0.11, 0.032], [0.095, -0.028], [0, -0.042], [-0.095, -0.028]]); P.fill(p, TE); P.clip(p, () => { for (const t of [-0.066, -0.022, 0.022, 0.066]) P.line(poly([[t, 0.05], [t, -0.05]], false), "#C9B8EA", 0.007); P.line(poly([[-0.12, 0], [0.12, 0]], false), alpha(P.ink, 0.75), 0.008); }); P.line(p, P.ink, w * 0.9); break; }
      case "m": P.brush([[-0.065, -0.004], [-0.03, 0.01], [0, 0.0], [0.03, 0.01], [0.065, -0.004]], 0.03, P.ink, 0.2, 0.2); P.brush([[-0.025, -0.045], [0, -0.05], [0.025, -0.045]], 0.012, alpha(P.ink, 0.5), 0.4, 0.4); break;
      case "f": { const p = blob([[-0.07, 0.022], [0, 0.03], [0.07, 0.022], [0.05, -0.022], [0, -0.03], [-0.05, -0.022]]); P.fill(p, IN); P.clip(p, () => { const q = new Path2D(); q.rect(-0.06, -0.008, 0.12, 0.05); P.fill(q, TE); }); P.line(p, P.ink, w * 0.9); P.brush([[-0.05, -0.036], [0, -0.046], [0.05, -0.036]], 0.02, P.ink, 0.3, 0.3); break; }
      case "smile": cav(blob([[-0.13, 0.05], [-0.06, 0.034], [0, 0.03], [0.06, 0.034], [0.13, 0.05], [0.09, -0.045], [0, -0.088], [-0.09, -0.045]]), [0, -0.08], 0.05, 0.075); for (const s of [-1, 1]) P.brush([[s * 0.125, 0.07], [s * 0.15, 0.04]], 0.016, P.ink, 0.3, 0.3); break;
      case "shock": cav(blob([[-0.07, 0.05], [0, 0.085], [0.07, 0.05], [0.088, -0.05], [0, -0.125], [-0.088, -0.05]]), [0, -0.11], 0.045); break;
      case "sad": P.brush([[-0.075, -0.022], [-0.03, 0.008], [0.03, 0.008], [0.075, -0.022]], 0.026, P.ink, 0.2, 0.2); break;
    }
  }, clamp(0.3 + 0.7 * k, 0.25, 1) * K, K);
}

export function drawFace(P: Pen, S: Spec, F: Face, yaw: number) {
  if (LAYER.n < 2) return; const base = F.lid ?? 0;
  P.clip(circle([0, 0], R - P.w * 0.6), () => {
    if (S.bruise) { const e = slide(yaw, 25.6); if (e.on) P.soft(0.02, () => { P.fill(oval([e.x, -0.07], 0.2 * Math.max(0.4, e.k), 0.2), "rgba(130,70,190,.75)"); }); }
    for (const s of [-1, 1] as const) { // s = +1 is the character's left (screen right from the front)
      const e = slide(yaw, 25.6 * s); if (!e.on) continue;
      eye(P, S, F, e.x, e.k, s, (s > 0 ? F.lidL : F.lidR) ?? base);
      const b = (s > 0 ? F.browL : F.browR) ?? {}, y = -0.045 + 0.15 * (F.eye ?? 1) + 0.068 + (b.h ?? 0), sq = clamp(e.k / 0.91, 0.6, 1);
      // r > 0 raises the inner end
      P.at([e.x + s * 0.012 * sq, y], rad(-(b.r ?? 0) * s), () => P.line(poly(smooth([[-0.118 * s, -0.004], [-0.04 * s, 0.013], [0.05 * s, 0.01], [0.128 * s, -0.018]]), false), S.brow ? P.ink : P.ink, S.brow ? 0.078 : 0.046), sq, 1); if (S.brow) P.at([e.x + s * 0.012 * sq, y], rad(-(b.r ?? 0) * s), () => P.line(poly(smooth([[-0.115 * s, -0.004], [-0.04 * s, 0.013], [0.05 * s, 0.01], [0.125 * s, -0.018]]), false), S.brow!, 0.046), sq, 1);
      if (S.old) for (const [dy, l] of [[0, 1], [-0.032, 0.7]]) P.brush([[e.x - 0.075 * sq * l, -0.225 + dy], [e.x, -0.242 + dy], [e.x + 0.075 * sq * l, -0.225 + dy]], 0.012, alpha("#9A78C8", 0.8), 0.4, 0.4);
    }
    const m = slide(yaw, 0); if (Math.abs(yaw) < 118) { if (S.choco) choco(P, yaw); if (S.plaster) { const e = slide(yaw, 41); if (e.on) P.at([e.x, -0.2], rad(-24), () => { const b = new Path2D(); b.roundRect(-0.12, -0.048, 0.24, 0.096, 0.045); P.fill(b, "#FF8FC0"); P.line(b, P.ink, P.w * 0.7); const c = new Path2D(); c.roundRect(-0.045, -0.046, 0.09, 0.092, 0.01); P.fill(c, "#FFF1F8"); P.fill(oval([0, 0], 0.024, 0.02), "#A56CC8"); for (const t of [-0.085, 0.085]) P.fill(circle([t, 0], 0.011), "#FFFFFF"); }, Math.max(0.45, e.k), 1); } if (S.wet) for (const [az, y, k] of [[-44, 0.06, 1], [34, 0.18, 0.8], [58, -0.12, 1], [-20, -0.3, 0.8]] as const) { const e = slide(yaw, az); if (!e.on) continue; const b = blob([[e.x, y + 0.075 * k], [e.x + 0.035 * k, y - 0.01], [e.x, y - 0.045 * k], [e.x - 0.035 * k, y - 0.01]]); P.fill(b, "#7CC8F4"); P.line(b, P.ink, P.w * 0.6); } mouth(P, F.mouth ?? "rest", Math.max(0.35, m.k), m.x * 0.93, F.mouthK ?? 1, S.moustache ? -0.1 : 0); if (S.moustache) stache(P, S, m.x * 0.95, Math.max(0.42, m.k), Math.sin(rad(yaw))); }
  });
  if (S.glasses) glasses(P, yaw);
}
/** big white moustache: two locks that curl up at the ends */
function stache(P: Pen, S: Spec, x: number, k: number, s: number) { const c = S.moustache!, d = mix(c, P.ink, 0.45), half = (q: 1 | -1) => { const w = 1 + 0.22 * q * -s; return blob(([[0, -0.222], [0.07, -0.205], [0.15, -0.238], [0.225, -0.262], [0.29, -0.228], [0.275, -0.295], [0.2, -0.335], [0.1, -0.338], [0, -0.3]] as P2[]).map(([a, b]) => [q * a * w, b + 0.02])); };
  P.at([x, 0], 0, () => { P.soft(0.018, () => P.at([0, -0.03], 0, () => { P.fill(half(1), alpha("#B79AD6", 0.7)); P.fill(half(-1), alpha("#B79AD6", 0.7)); })); for (const q of (s > 0 ? [1, -1] : [-1, 1]) as (1 | -1)[]) { const b = half(q); P.line(b, P.ink, P.w * 2); P.fill(b, P.lin([0, -0.2], [0, -0.35], [[0, "#FFFFFF"], [0.55, c], [1, mix(c, "#8E7CC0", 0.45)]])); P.clip(b, () => { for (const t of [0.0, 0.035]) P.brush([[q * 0.03, -0.225 - t], [q * 0.12, -0.245 - t], [q * 0.22, -0.262 - t]], 0.007, alpha(d, 0.6), 0.3, 0.7); }); } }, k, 1); }
/** chocolate cake round the mouth, on the cheeks and up to the ear */
function choco(P: Pen, yaw: number) { const C = "#6A351B", H = "#9A5A30"; for (const [az, y, r, q] of [[4, -0.37, 0.085, 0], [-17, -0.31, 0.06, 1], [20, -0.29, 0.055, 2], [-40, -0.2, 0.045, 3], [46, -0.23, 0.062, 4], [70, -0.08, 0.05, 5], [-66, -0.1, 0.05, 6], [30, -0.36, 0.03, 7]] as const) { const e = slide(yaw, az); if (!e.on) continue; const p = blob([...Array(8)].map((_, i) => { const a = (i / 8) * 6.283, k = r * (0.82 + 0.28 * Math.sin(i * 2.4 + q * 1.9)); return [e.x + Math.cos(a) * k * (0.5 + 0.6 * Math.max(0, e.k)), y + Math.sin(a) * k * 0.85] as P2; })); P.fill(p, C); P.clip(p, () => P.brush([[e.x - r * 0.5, y + r * 0.3], [e.x + r * 0.2, y + r * 0.45]], r * 0.28, H, 0.4, 0.4)); } }
function beret(P: Pen, S: Spec, yaw: number) { const s = Math.sin(rad(yaw)), B = "#2D3C78", H = "#5A70BE", y0 = 0.27, k = -s * 0.07; const b = blob([[-0.47, y0 - 0.03], [-0.62 + k, y0 + 0.1], [-0.5 + k, y0 + 0.27], [-0.1 + k, y0 + 0.335], [0.34 + k, y0 + 0.3], [0.6 + k, y0 + 0.14], [0.49, y0 - 0.03], [0.2, y0 - 0.075], [-0.2, y0 - 0.075]]);
  P.clip(circle([0, 0], R), () => P.soft(0.025, () => P.at([0, -0.05], 0, () => P.fill(b, alpha("#8E7CC0", 0.55))))); P.fill(b, P.rad([P.L[0] * 0.3, y0 + 0.24], 0.03, 0.85, [[0, H], [0.4, B], [1, mix(B, P.ink, 0.55)]])); P.clip(b, () => { P.brush([[-0.46, y0 + 0.0], [-0.2, y0 - 0.035], [0.2, y0 - 0.035], [0.48, y0 + 0.0]], 0.03, mix(B, P.ink, 0.6), 0.1, 0.1); P.brush([[-0.45 + k, y0 + 0.17], [-0.25 + k, y0 + 0.265], [0.0 + k, y0 + 0.285]], 0.035, alpha(H, 0.9), 0.4, 0.4); }); P.line(b); const t = poly(smooth([[0.02 + k, y0 + 0.33], [0.035 + k, y0 + 0.41]]), false); P.line(t, P.ink, 0.055); P.line(t, B, 0.026); }
/** paper cone of the birthday */
function cone(P: Pen, c: [string, string], yaw: number) { const s = Math.sin(rad(yaw)) * -0.04, b = poly([[-0.25 + s, 0.44], [0 + s * 2, 1.0], [0.25 + s, 0.44], [0.12 + s, 0.4], [-0.12 + s, 0.4]]); P.fill(b, c[0]); P.clip(b, () => { for (const y of [0.42, 0.6, 0.78]) P.line(poly([[-0.4, y - 0.04], [0.4, y + 0.09]], false), c[1], 0.06); P.fill(poly([[0.05 + s, 1], [0.3 + s, 0.4], [0.12 + s, 0.4]]), "rgba(60,20,110,.2)"); }); P.line(b); const o = circle([s * 2, 1.0], 0.07); P.fill(o, "#FFFFFF"); P.line(o); }
function glasses(P: Pen, yaw: number) {
  const a = slide(yaw, -25.6), b = slide(yaw, 25.6), g = "#5A3A1E";
  for (const e of [a, b]) if (e.k > 0.05) { const o = oval([e.x, -0.065], 0.155 * clamp(0.2 + 0.8 * e.k / 0.9, 0.2, 1), 0.165); P.fill(o, "rgba(190,225,255,.08)"); P.line(o, g, 0.026); P.clip(o, () => P.brush([[e.x - 0.09, 0.0], [e.x - 0.03, 0.075]], 0.025, "rgba(255,255,255,.75)", 0.4, 0.4)); }
  if (a.k > 0.05 && b.k > 0.05) P.brush([[a.x + 0.15 * a.k, -0.05], [(a.x + b.x) / 2, -0.03], [b.x - 0.15 * b.k, -0.05]], 0.026, g, 0, 0);
  for (const s of [-1, 1]) { const e = s < 0 ? a : b, t = slide(yaw, 82 * s); if (e.k > 0.05 && t.k > -0.4) P.brush([[e.x + s * 0.15 * e.k, -0.04], [t.x * 0.98, 0.0]], 0.024, g, 0, 0); }
}

// ---------- hair ----------
type Cap = { front: (a: number) => number; side: number; back: number; half: number; out: (t: number) => number };
const CAPS: Record<string, Cap> = {
  helmet: { front: (a) => 0.15 + 0.035 * Math.sin(a * 0.16) + 0.02 * Math.cos(a * 0.05), side: -0.13, back: -0.3, half: 66, out: (t) => 0.045 + 0.02 * Math.sin(t * 3.1) },
  bun: { front: (a) => 0.27 - 0.0000245 * a * a, side: -0.02, back: -0.27, half: 74, out: () => 0.03 },
  curly: { front: (a) => 0.2 + 0.03 * Math.abs(Math.sin(rad(a * 4))), side: -0.2, back: -0.34, half: 66, out: (t) => 0.085 + 0.04 * Math.abs(Math.sin(t * 5.2)) },
  pony: { front: (a) => 0.2 + 0.0016 * (a + 10) - 0.000012 * a * a, side: -0.1, back: -0.26, half: 70, out: () => 0.035 },
  short: { front: (a) => 0.25 - 0.00002 * a * a, side: 0.02, back: -0.22, half: 72, out: () => 0.03 },
  bob: { front: (a) => 0.18 + 0.002 * a, side: -0.36, back: -0.42, half: 62, out: () => 0.06 },
  couettes: { front: (a) => 0.2 - 0.0009 * Math.abs(a - 8) + 0.02 * Math.cos(a * 0.13), side: -0.05, back: -0.28, half: 70, out: () => 0.035 },
  spiky: { front: (a) => 0.2 + 0.055 * (Math.abs(((a + 180) / 22) % 1 - 0.5) * 2 - 0.5), side: -0.04, back: -0.26, half: 70, out: (t) => 0.05 + 0.1 * Math.pow(1 - Math.abs(((t * 3.2) % 1) * 2 - 1), 1.2) * Math.sin(clamp(t / Math.PI) * Math.PI) },
};
const lower = (C: Cap, az: number) => { let a = ((az + 540) % 360) - 180; const f = C.front(clamp(a, -C.half, C.half)), A = Math.abs(a); return mixN(mixN(f, C.side, sstep(C.half - 9, C.half + 5, A)), C.back, sstep(98, 135, A)); };

export function hairBack(P: Pen, S: Spec, yaw: number, sway: number) {
  const h = S.hair, s = Math.sin(rad(yaw)), c = Math.cos(rad(yaw));
  if (h.style === "bun") { const bx = -s * 0.2, by = 0.56, r = 0.19, b = blob([[bx - r, by - 0.02], [bx - r * 0.72, by + 0.13], [bx, by + 0.185], [bx + r * 0.75, by + 0.125], [bx + r, by - 0.02], [bx + r * 0.6, by - 0.15], [bx - r * 0.6, by - 0.15]]); hairFill(P, S, b, [bx, by], r); P.clip(b, () => { for (const t of [-0.6, 0, 0.55]) P.brush([[bx + t * r - 0.05, by - 0.12], [bx + t * r * 1.2, by + 0.02], [bx + t * r * 0.5 + 0.02, by + 0.16]], 0.012, mix(h.color, P.ink, 0.6), 0.3, 0.3); }); P.line(b); }
  if (h.style === "pony" && c > -0.15) pony(P, S, yaw, sway);
  if (h.style === "couettes") for (const q of [-1, 1]) if (Math.cos(rad(yaw + q * 96)) <= 0.12) tail(P, S, yaw, sway, q);
}
/** one of the two pigtails: tied high on the side, curls outwards */
function tail(P: Pen, S: Spec, yaw: number, sway: number, q: number) { const a = rad(yaw + q * 96), sx = Math.sin(a), x = 0.47 * sx, d = Math.abs(sx) < 0.3 ? 0.35 * q : Math.sign(sx) * (0.55 + 0.45 * Math.abs(sx)), y = 0.24, k = sway * 0.07;
  const b = blob([[x + 0.0 * d, y + 0.09], [x + 0.17 * d, y + 0.17], [x + 0.34 * d + k, y + 0.06], [x + 0.4 * d + k * 1.4, y - 0.16], [x + 0.32 * d + k * 1.8, y - 0.36], [x + 0.36 * d + k * 2, y - 0.5], [x + 0.18 * d + k * 1.6, y - 0.4], [x + 0.1 * d + k, y - 0.18], [x + 0.02 * d, y - 0.07]]);
  hairFill(P, S, b, [x + 0.2 * d, y - 0.05], 0.32); P.clip(b, () => { for (const t of [0.1, 0.2]) P.brush([[x + 0.06 * d, y + 0.05], [x + (t + 0.1) * d + k, y - 0.02], [x + (t + 0.1) * d + k * 2, y - 0.34]], 0.012, mix(S.hair.color, P.ink, 0.6), 0.3, 0.3); }); P.line(b);
  for (const e of [-1, 1]) { const o = oval([x + 0.03 * d + e * 0.05, y + 0.05 + e * 0.05 * Math.sign(d)], 0.065, 0.048, 0.8 * Math.sign(d)); P.fill(o, "#FF3E86"); P.line(o, P.ink, P.w * 0.8); } }
function pony(P: Pen, S: Spec, yaw: number, sway: number) {
  const s = Math.sin(rad(yaw)), c = Math.cos(rad(yaw));
  if (c < -0.6) { const x0 = -s * 0.4, k = sway * 0.08, b = blob([[x0 - 0.05, 0.2], [x0 - 0.16, 0.05], [x0 - 0.15 + k, -0.22], [x0 + k * 1.6, -0.5], [x0 + 0.15 + k, -0.22], [x0 + 0.16, 0.05], [x0 + 0.05, 0.2]]); P.soft(0.03, () => P.at([-P.L[0] * 0.03, -0.03], 0, () => P.fill(b, alpha(P.ink, 0.35)))); hairFill(P, S, b, [x0, -0.05], 0.3); P.clip(b, () => { for (const t of [-0.07, 0.01, 0.08]) P.brush([[x0 + t * 0.4, 0.16], [x0 + t + k * 0.5, -0.1], [x0 + t * 0.3 + k * 1.5, -0.42]], 0.012, mix(S.hair.color, P.ink, 0.6), 0.2, 0.4); }); P.line(b); const t = oval([x0, 0.19], 0.085, 0.05); P.fill(t, "#FF5A8A"); P.line(t, P.ink, P.w * 0.8); return; }
  const bx = -s * 0.5 + (c > 0.3 ? 0.3 * c : 0), by = c > 0 ? 0.34 : 0.16, d = c > 0.3 ? 1 : -Math.sign(s || 1), k = sway * 0.06;
  const b = blob([[bx - 0.06 * d, by + 0.05], [bx + 0.12 * d, by + 0.13], [bx + 0.3 * d + k, by + 0.03], [bx + 0.35 * d + k * 1.5, by - 0.2], [bx + 0.25 * d + k * 2, by - 0.46], [bx + 0.15 * d + k * 1.5, by - 0.25], [bx + 0.02 * d, by - 0.1]]);
  hairFill(P, S, b, [bx + 0.18 * d, by - 0.1], 0.3); P.clip(b, () => { P.brush([[bx + 0.05 * d, by + 0.05], [bx + 0.22 * d + k, by - 0.05], [bx + 0.24 * d + k * 2, by - 0.36]], 0.012, mix(S.hair.color, P.ink, 0.6), 0.3, 0.3); }); P.line(b);
  const t = oval([bx + 0.02 * d, by + 0.03], 0.045, 0.085, 0.5 * d); P.fill(t, "#FF5A8A"); P.line(t, P.ink, P.w * 0.8);
}
function hairFill(P: Pen, S: Spec, p: Path2D, c: P2, r: number) { const h = S.hair, L = P.L; P.fill(p, P.rad([c[0] + L[0] * r * 0.55, c[1] + L[1] * r * 0.55], r * 0.1, r * 1.75, [[0, mix(h.color, h.hi, 0.75)], [0.3, h.color], [0.72, h.color], [1, mix(h.color, P.ink, 0.3)]])); }

export function hairFront(P: Pen, S: Spec, yaw: number, sway: number) { hairTop(P, S, yaw, sway); if (S.party) cone(P, S.party, yaw); if (S.feather) { const e = slide(yaw, 86); if (e.k > -0.5) P.at([e.x * 0.96 - 0.0064 * Math.max(0, yaw), 0.02], rad(-28 * Math.sign(e.x || 1)), () => { const b = blob([[0, -0.05], [-0.07, 0.15], [-0.05, 0.38], [0.02, 0.5], [0.08, 0.34], [0.07, 0.12]]); P.fill(b, P.lin([0, 0], [0, 0.5], [[0, "#FFFFFF"], [0.5, "#AEB6D0"], [1, "#6E7898"]])); P.line(b); P.brush([[0, -0.08], [0.01, 0.2], [0.02, 0.44]], 0.014, P.ink, 0.1, 0.5); }); } }
function hairTop(P: Pen, S: Spec, yaw: number, sway: number) {
  const h = S.hair, st = h.style, w = P.w, sy = Math.sin(rad(yaw)), cy = Math.cos(rad(yaw)), dark = mix(h.color, P.ink, 0.6);
  if (st === "locks") { // three loose pieces on the crown: the whole upper left of the head stays free
    const x0 = 0.02 - sy * 0.05, m = cy >= -0.3 ? 1 : -1;
    for (const [an, len, wd] of [[-34, 0.17, 0.05], [52, 0.2, 0.055], [10, 0.27, 0.065]]) P.at([x0 + an * 0.0016 * m, 0.455], rad(-an * m - sway * 9), () => { const q = blob([[-wd, 0], [-wd * 1.05, len * 0.45], [wd * 0.35, len], [wd * 0.55, len * 0.96], [wd * 0.95, len * 0.4], [wd, 0]]); hairFill(P, S, q, [0, len * 0.5], len * 0.7); P.line(q, P.ink, w * 0.9); });
    return;
  }
  const C = st === "cap" || st === "beret" ? CAPS.short : CAPS[st]; if (!C) return;
  const N = 72, low: P2[] = [], top: P2[] = [];
  for (let i = 0; i <= N; i++) { const th = -90 + (180 * i) / N, y = lower(C, th - yaw), r = Math.sqrt(Math.max(0.01, 0.2505 - y * y)); low.push([r * Math.sin(rad(th)) * (Math.abs(th) > 86 ? 1.03 : 1), y]); }
  const yl = low[0][1], yr = low[N][1], a0 = Math.PI - Math.asin(clamp(yl / 0.5, -1, 1)), a1 = Math.asin(clamp(yr / 0.5, -1, 1));
  for (let i = 0; i <= 90; i++) { const t = i / 90, a = mixN(a0, a1, t), o = st === "cap" ? 0.02 : C.out(clamp(a, 0, Math.PI) + (st === "curly" || st === "spiky" ? sy * 0.6 : 0)) * sstep(0, 0.09, t) * sstep(0, 0.09, 1 - t); top.push([(R - w / 2 + o) * Math.cos(a), (R - w / 2 + o) * Math.sin(a)]); }
  const p = poly([...top, ...low.slice().reverse()]);
  // soft shadow of the fringe on the face
  P.clip(circle([0, 0], R - w), () => P.soft(0.022, () => P.at([-P.L[0] * 0.02, -0.03], 0, () => P.fill(p, alpha("#B79AD6", 0.6)))));
  hairFill(P, S, p, [0, 0.22], 0.5);
  P.clip(p, () => {
    for (let i = -6; i <= 6; i++) { const az = i * 27 + 9, th = rad(yaw + az); if (Math.cos(th) < 0.05) continue; const y1 = lower(C, az), pt = (y: number, bend = 0): P2 => [Math.sqrt(Math.max(0, 0.27 - y * y)) * Math.sin(th + bend), y];
      P.brush([pt(y1 + 0.03), pt(mixN(y1, 0.45, 0.5), 0.05), pt(0.44, 0.12)], 0.013, dark, 0.2, 0.7); }
    const lx = P.L[0] * 0.2; P.soft(0.012, () => { P.brush([[lx - 0.17, 0.33], [lx - 0.02, 0.4], [lx + 0.13, 0.385]], 0.05, alpha(mix(h.hi, "#FFFFFF", 0.45), 0.75), 0.4, 0.4); });
  });
  // GUARD: hair never hides the hard crescent of the upper left. Where a full cap of hair covers it, the crescent and its white stroke are painted on the hair, along its own edge
  P.clip(p, () => { const off = (d: number) => { const q = new Path2D(); q.addPath(p, new DOMMatrix([1, 0, 0, 1, d, -d])); return q; }, sector = poly([[0, 0], [-1.2, 0.12], [-1.2, 1.2], [0.12, 1.2]]);
    P.clip(sector, () => { const q = off(0.05); q.rect(-2, -2, 4, 4); P.x.fillStyle = mix(h.hi, "#D4BFE1", 0.62); P.x.fill(q, "evenodd"); });
    P.clip(poly([[0, 0], [-1.2, 0.42], [-1.2, 1.2], [-0.42, 1.2]]), () => P.line(off(0.026), "#FFFFFF", 0.0125)); });
  P.line(p);
  if (st === "pony" && cy <= -0.15) pony(P, S, yaw, sway);
  if (st === "couettes") for (const q of [-1, 1]) if (Math.cos(rad(yaw + q * 96)) > 0.12) tail(P, S, yaw, sway, q);
  if (st === "helmet" && cy > -0.2) P.brush([[-0.02 + sy * 0.1, 0.52], [0.03 + sy * 0.1, 0.6], [0.11 + sy * 0.1, 0.62]], 0.04, P.ink, 0.1, 0.8);
  if (st === "cap") capHat(P, S, yaw); if (st === "beret") beret(P, S, yaw);
}
function capHat(P: Pen, S: Spec, yaw: number) {
  const h = S.hair, w = P.w, s = Math.sin(rad(yaw)), c = Math.cos(rad(yaw)), y0 = 0.2, crown = poly([...Array(41)].map((_, i) => { const a = Math.PI - (Math.PI * i) / 40; return [0.525 * Math.cos(a), y0 + 0.4 * Math.pow(Math.sin(a), 0.85)] as P2; }).concat(smooth([[0.525, y0], [0.3, y0 - 0.05 * c], [0, y0 - 0.075 * c], [-0.3, y0 - 0.05 * c], [-0.525, y0]])));
  P.fill(crown, P.rad([P.L[0] * 0.25, 0.45], 0.05, 0.85, [[0, h.hi], [0.45, h.color], [1, mix(h.color, P.ink, 0.5)]]));
  P.clip(crown, () => { for (const az of [-60, 0, 60, 120, 180]) { const t = rad(yaw + az); if (Math.cos(t) > 0) P.brush([[0.53 * Math.sin(t), y0 - 0.06], [0.42 * Math.sin(t), y0 + 0.25], [0.04 * Math.sin(t), y0 + 0.4]], 0.011, mix(h.color, P.ink, 0.55), 0.1, 0.1); }
    if (c > 0.05) { const t = oval([0.5 * s * 0.9, y0 + 0.17], 0.11 * c, 0.1); P.fill(t, "#FFF4EC"); P.line(t, P.ink, w * 0.6); P.fill(poly([...Array(10)].map((_, i) => { const a = (i / 10) * 6.283, r = i % 2 ? 0.032 : 0.074; return [0.45 * s + Math.sin(a) * r * c, y0 + 0.17 + Math.cos(a) * r] as P2; })), h.color); } });
  P.line(crown); const bt = oval([0, y0 + 0.405], 0.045, 0.025); P.fill(bt, h.hi); P.line(bt, P.ink, w * 0.8);
  if (c > -0.35) { // bill: bends around the front and grows sideways in profile
    const bx = 0.5 * s, hw = 0.4 * Math.max(0.35, Math.abs(c)) + 0.1 * Math.abs(s), ext = 0.24 * s;
    const b = blob([[bx - hw + ext * 0.1, y0 + 0.02], [bx - hw * 0.4 + ext * 0.5, y0 + 0.045 * Math.abs(s) - 0.02], [bx + hw * 0.45 + ext * 0.5, y0 + 0.045 * Math.abs(s) - 0.02], [bx + hw + ext * (s > 0 ? 1 : 0.1), y0 + 0.02 - 0.03 * Math.max(0, s)], [bx + hw * 0.75 + ext, y0 - 0.085], [bx + ext * 0.8, y0 - 0.075 - 0.055 * c], [bx - hw * 0.75 + ext, y0 - 0.085], ...(s < 0 ? [[bx - hw + ext, y0 - 0.01] as P2] : [])]);
    P.clip(circle([0, 0], R - w), () => P.soft(0.025, () => P.at([0, -0.06], 0, () => P.fill(b, alpha("#9C78D8", 0.6)))));
    P.fill(b, P.lin([bx - hw, y0 + 0.05], [bx + hw, y0 - 0.12], [[0, h.hi], [0.5, h.color], [1, mix(h.color, P.ink, 0.45)]])); P.clip(b, () => P.brush([[bx - hw * 0.8 + ext, y0 - 0.055], [bx + ext * 0.8, y0 - 0.05 - 0.05 * c], [bx + hw * 0.8 + ext, y0 - 0.055]], 0.01, "#FFF4EC", 0.1, 0.1)); P.line(b);
  }
}

/** the two ears, behind the ball of the head. e = how many degrees the one on the right of the picture is pulled up */
export function ears(P: Pen, S: Spec, yaw: number, e: number) { for (const q of [-1, 1] as const) { const x = slide(yaw, 88 * q).x, k = q > 0 ? e : 0; P.at([q * (Math.min(0.44, Math.max(0.4, Math.abs(x))) - (Math.sign(yaw) === q ? 0.42 * Math.abs(Math.sin(rad(yaw))) : 0)), -0.07 + k * 0.0022], rad(k * q * 0.9), () => { const b = blob(([[-0.05, -0.12], [0.06, -0.13], [0.13, -0.05], [0.155, 0.06], [0.11, 0.145], [0.02, 0.14], [-0.05, 0.08]] as P2[]).map(([a, c]) => [a * q, c] as P2)); P.fill(b, P.lin([0, 0.14], [0, -0.13], [[0, S.skin.base], [1, "#DCC8EA"]])); P.line(b); P.brush([[q * 0.03, 0.09], [q * 0.09, 0.075], [q * 0.095, 0.0], [q * 0.05, -0.03], [q * 0.06, -0.075]], 0.02, mix(P.ink, "#D4BFE1", 0.35), 0.3, 0.3); if (S.old) for (const t of [0, 0.03]) P.brush([[q * (0.02 + t), -0.02], [q * (0.05 + t), 0.03]], 0.008, "#FFFFFF", 0.3, 0.6); }); } }

/** what this film adds to a head: curlers, a scar, a soldier's helmet, a straw hat */
export function extras(P: Pen, S: Spec, yaw: number) { const X = S.x; if (!X) return; const s = Math.sin(rad(yaw)), c = Math.cos(rad(yaw)), w = P.w;
  if (X.scar) { const e = slide(yaw, 30); if (e.on) { P.brush([[e.x - 0.05, 0.2], [e.x + 0.01, 0.02], [e.x + 0.05, -0.26]], 0.034, "#D4506A", 0.2, 0.2); for (const y of [0.13, -0.17]) P.brush([[e.x - 0.055, y + 0.02], [e.x + 0.075, y - 0.02]], 0.02, "#D4506A", 0.2, 0.2); } }
  if (X.curlers) { const roll = (x: number, y: number, a: number, k: number) => P.at([x, y], a, () => { const b = new Path2D(); b.roundRect(-0.135 * k, -0.082, 0.27 * k, 0.164, 0.07); P.fill(b, P.lin([0, 0.08], [0, -0.08], [[0, mix(X.curlers!, "#FFFFFF", 0.5)], [0.5, X.curlers!], [1, mix(X.curlers!, P.ink, 0.35)]])); P.clip(b, () => { for (let i = -2; i <= 2; i++) P.line(poly([[i * 0.055 * k, -0.1], [i * 0.055 * k, 0.1]], false), alpha(P.ink, 0.35), 0.009); P.brush([[-0.13 * k, 0.0], [0, 0.03], [0.13 * k, 0.0]], 0.04, S.hair.color, 0.2, 0.2); }); P.line(b); });
    const L = [[-72, 0.3], [-38, 0.41], [0, 0.47], [38, 0.41], [72, 0.3], [115, 0.36], [180, 0.42], [-115, 0.36]] as const; for (const [az, y] of L) { const t = rad(yaw + az), k = Math.cos(t); if (k < -0.35) continue; roll(0.47 * Math.sin(t), y + 0.02 * k, -0.6 * Math.sin(t), Math.max(0.55, Math.abs(k))); } }
  if (X.helmet) { const G = X.helmet, y0 = 0.1, crown = poly([...Array(41)].map((_, i) => { const a = Math.PI - (Math.PI * i) / 40; return [0.565 * Math.cos(a), y0 + 0.52 * Math.pow(Math.sin(a), 0.8)] as P2; }).concat(smooth([[0.585, y0 - 0.02], [0.3, y0 + 0.035 * c], [0, y0 + 0.055 * c], [-0.3, y0 + 0.035 * c], [-0.585, y0 - 0.02]])));
    P.clip(circle([0, 0], R - w), () => P.soft(0.025, () => P.at([0, -0.05], 0, () => P.fill(crown, alpha("#8E7CC0", 0.55))))); P.fill(crown, P.rad([P.L[0] * 0.25, 0.45], 0.05, 0.9, [[0, mix(G, "#FFFFFF", 0.45)], [0.45, G], [1, mix(G, P.ink, 0.5)]])); P.clip(crown, () => { P.line(poly(smooth([[-0.6, y0 + 0.06], [0, y0 + 0.13 * c], [0.6, y0 + 0.06]]), false), mix(G, P.ink, 0.45), 0.05); }); P.line(crown);
    if (c > 0.05) { const x = 0.52 * s; for (const q of [-0.13, 0.13]) { const g = oval([x * 0.92 + q * c, y0 + 0.3], 0.12 * Math.max(0.35, c), 0.1); P.fill(g, "#2A2350"); P.line(g); P.fill(oval([x * 0.92 + q * c - 0.02, y0 + 0.32], 0.05 * c, 0.04), "#7CF0A0"); } } }
  if (X.antifaz && c > -0.1) { const e = blob([[slide(yaw, -62).x, 0.1], [slide(yaw, 0).x, 0.14], [slide(yaw, 62).x, 0.1], [slide(yaw, 62).x, -0.12], [slide(yaw, 0).x, -0.07], [slide(yaw, -62).x, -0.12]]); P.x.save(); const hole = new Path2D(); hole.addPath(e); for (const q of [-21, 21]) { const g = slide(yaw, q); if (g.on) hole.addPath(oval([g.x, 0.0], 0.125 * Math.max(0.35, g.k), 0.13)); } P.x.fillStyle = "#2A2350"; P.x.fill(hole, "evenodd"); P.x.restore(); P.line(e); }
  if (X.shades && c > -0.1) { const g = [-21, 21].map((q) => slide(yaw, q)); P.line(poly([[slide(yaw, -70).x, 0.06], [g[0].x, 0.05], [g[1].x, 0.05], [slide(yaw, 70).x, 0.06]], false), P.ink, 0.045); for (const e of g) if (e.on) { const k = Math.max(0.35, e.k), q = blob([[e.x - 0.18 * k, 0.1], [e.x + 0.18 * k, 0.1], [e.x + 0.165 * k, -0.07], [e.x + 0.02, -0.15], [e.x - 0.165 * k, -0.07]]); P.fill(q, P.lin([0, 0.12], [0, -0.15], [[0, "#15102E"], [1, "#4A3A8A"]])); P.line(q); P.brush([[e.x - 0.1 * k, 0.06], [e.x - 0.02 * k, -0.05]], 0.03, "#B9B0F0", 0.3, 0.3); } }
  if (X.fedora) { const G = X.fedora, y0 = 0.2, d = blob([[-0.46, y0], [-0.45, y0 + 0.22], [-0.33, y0 + 0.4], [-0.12, y0 + 0.43], [0.02 + 0.1 * s, y0 + 0.37], [0.16, y0 + 0.43], [0.35, y0 + 0.38], [0.45, y0 + 0.2], [0.46, y0]]); P.fill(d, P.rad([P.L[0] * 0.2, 0.6], 0.05, 0.8, [[0, mix(G, "#FFFFFF", 0.35)], [0.5, G], [1, mix(G, P.ink, 0.5)]])); P.clip(d, () => P.line(poly(smooth([[-0.6, y0 + 0.1], [0, y0 + 0.07], [0.6, y0 + 0.1]]), false), "#C2281E", 0.11)); P.line(d); const br = blob([[-0.74, y0 + 0.07], [-0.5, y0 + 0.04], [0, y0 + 0.03], [0.5, y0 + 0.04], [0.74, y0 + 0.07], [0.52, y0 - 0.08], [0, y0 - 0.11], [-0.52, y0 - 0.08]]); P.clip(circle([0, 0], R - w), () => P.soft(0.03, () => P.at([0, -0.09], 0, () => P.fill(br, alpha("#9C78D8", 0.6))))); P.fill(br, P.lin([-0.7, 0], [0.7, 0], [[0, mix(G, "#FFFFFF", 0.25)], [0.5, G], [1, mix(G, P.ink, 0.35)]])); P.line(br); }
  if (X.toque) { const y0 = 0.24, t = blob([[-0.4, y0], [-0.46, y0 + 0.3], [-0.6, y0 + 0.48], [-0.38, y0 + 0.72], [-0.1, y0 + 0.66], [0.14, y0 + 0.76], [0.44, y0 + 0.68], [0.58, y0 + 0.46], [0.45, y0 + 0.28], [0.4, y0]]); P.fill(t, P.lin([-0.5, 0], [0.5, 0], [[0, "#FFFFFF"], [0.6, "#F6F2FF"], [1, "#C9BDE6"]])); P.line(t); const b = poly([[-0.45, y0 - 0.05], [0.45, y0 - 0.05], [0.46, y0 + 0.16], [-0.46, y0 + 0.16]]); P.fill(b, "#FFFFFF"); P.line(b); }
  if (X.sunhat) { const G = X.sunhat, y0 = 0.22, dome = blob([[-0.42, y0], [-0.4, y0 + 0.25], [-0.15, y0 + 0.4], [0.18, y0 + 0.4], [0.4, y0 + 0.25], [0.42, y0]]); P.fill(dome, P.rad([P.L[0] * 0.2, 0.55], 0.05, 0.8, [[0, mix(G, "#FFFFFF", 0.5)], [0.5, G], [1, mix(G, P.ink, 0.35)]])); P.clip(dome, () => P.line(poly([[-1, y0 + 0.1], [1, y0 + 0.1]], false), "#E23B2E", 0.1)); P.line(dome); const br = blob([[-0.95, y0 - 0.04], [-0.5, y0 + 0.09], [0, y0 + 0.07], [0.5, y0 + 0.09], [0.95, y0 - 0.04], [0.5, y0 - 0.1], [0, y0 - 0.1], [-0.5, y0 - 0.1]]); P.clip(circle([0, 0], R - w), () => P.soft(0.03, () => P.at([0, -0.09], 0, () => P.fill(br, alpha("#9C78D8", 0.6))))); P.fill(br, P.lin([-0.9, 0], [0.9, 0], [[0, mix(G, "#FFFFFF", 0.4)], [0.5, G], [1, mix(G, P.ink, 0.25)]])); P.clip(br, () => { for (const t of [-0.6, -0.3, 0, 0.3, 0.6]) P.brush([[t, y0 + 0.1], [t * 1.25, y0 - 0.1]], 0.012, mix(G, P.ink, 0.4), 0.3, 0.3); }); P.line(br); } }
