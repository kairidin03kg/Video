// Drawing helpers for the vector puppet. Units: D, y up. K = canvas px per D (only used for blur radii, which canvas measures in px).
import type { P2 } from "./types";
export const rad = (d: number) => (d * Math.PI) / 180;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mixN = (a: number, b: number, t: number) => a + (b - a) * t;
export const sstep = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hx = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) => { const A = hx(a), B = hx(b); return "#" + A.map((v, i) => Math.round(mixN(v, B[i], t)).toString(16).padStart(2, "0")).join(""); };
export const alpha = (h: string, a: number) => { const c = hx(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };

/** which layers are painted: 1 flat, 2 ink, 3 radial, 4 crescent, 5 white stroke, 6 dark masses, 7 light stripes, 8 folds. 99 = all (the film). Only the clip that explains the paint changes it */
export const LAYER = { n: 99, light: "", fold: "" };
export class Pen {
  constructor(public x: CanvasRenderingContext2D, public K: number, public L: P2, public ink: string, public w: number) { x.lineJoin = "round"; x.lineCap = "round"; }
  fill(p: Path2D, c: string | CanvasGradient) { if (LAYER.n < 2 && c === this.ink) return; this.x.fillStyle = c; this.x.fill(p); }
  line(p: Path2D, c: string = this.ink, w = this.w) { if (LAYER.n < 2 && c === this.ink) return; if (c === LAYER.light && LAYER.n < 7) return; this.x.strokeStyle = c; this.x.lineWidth = w; this.x.stroke(p); }
  clip(p: Path2D, f: () => void) { this.x.save(); this.x.clip(p); f(); this.x.restore(); }
  /** soft edge: everything drawn inside f is blurred by r (in D) */
  body?: Path2D; // outline of the garment being drawn, to clip cast shadows
  soft(r: number, f: () => void) { if (LAYER.n < 6) return; const m = this.x.getTransform(); this.x.save(); this.x.filter = `blur(${Math.max(0.3, r * (Math.hypot(m.a, m.b) || this.K)).toFixed(2)}px)`; f(); this.x.restore(); }
  lin(a: P2, b: P2, stops: [number, string][]) { const g = this.x.createLinearGradient(a[0], a[1], b[0], b[1]); for (const [t, c] of stops) g.addColorStop(clamp(t), c); return g; }
  rad(c: P2, r0: number, r1: number, stops: [number, string][]) { const g = this.x.createRadialGradient(c[0], c[1], r0, c[0], c[1], r1); for (const [t, s] of stops) g.addColorStop(clamp(t), s); return g; }
  at(p: P2, rot: number, f: () => void, sx = 1, sy = 1) { this.x.save(); this.x.translate(p[0], p[1]); this.x.rotate(rot); this.x.scale(sx, sy); f(); this.x.restore(); }
  /** a tapered brush stroke through points */
  brush(pts: P2[], w: number, c: string, t0 = 0.15, t1 = 0.15) { if (c !== this.ink && LAYER.n < 8) return; this.fill(taper(pts, w, t0, t1), c); }
}

export const poly = (pts: P2[], close = true) => { const p = new Path2D(); pts.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]))); if (close) p.closePath(); return p; };
export const circle = (c: P2, r: number) => { const p = new Path2D(); p.arc(c[0], c[1], r, 0, Math.PI * 2); return p; };
export const oval = (c: P2, rx: number, ry: number, rot = 0) => { const p = new Path2D(); p.ellipse(c[0], c[1], Math.max(rx, 1e-4), Math.max(ry, 1e-4), rot, 0, Math.PI * 2); return p; };
/** Catmull-Rom sampling */
export const smooth = (pts: P2[], closed = false, n = 10): P2[] => {
  const N = pts.length, out: P2[] = [], g = (i: number) => (closed ? pts[((i % N) + N) % N] : pts[clamp(i, 0, N - 1)]);
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)) as P2); } }
  if (!closed) out.push(pts[N - 1]); return out;
};
export const blob = (pts: P2[], closed = true, n = 10) => poly(smooth(pts, closed, n), closed);
export const taper = (pts: P2[], w: number, t0 = 0.15, t1 = 0.15) => {
  const s = pts.length > 2 ? smooth(pts, false, 8) : [0, 0.25, 0.5, 0.75, 1].map((t) => [mixN(pts[0][0], pts[1][0], t), mixN(pts[0][1], pts[1][1], t)] as P2);
  const N = s.length - 1, l: P2[] = [], r: P2[] = [];
  s.forEach((p, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(N, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, t = i / N;
    const k = (w / 2) * (0.12 + 0.88 * Math.min(1, t0 ? t / t0 : 1, t1 ? (1 - t) / t1 : 1)); l.push([p[0] + nx * k, p[1] + ny * k]); r.push([p[0] - nx * k, p[1] - ny * k]); });
  return poly([...l, ...r.reverse()]);
};
/** centre line of a two-bone limb with a rounded joint: sampled points with their 0..1 position */
export const limb = (a: P2, j: P2, b: P2, round = 0.16, n = 44): P2[] => {
  const d1 = Math.hypot(j[0] - a[0], j[1] - a[1]) || 1e-3, d2 = Math.hypot(b[0] - j[0], b[1] - j[1]) || 1e-3, r1 = Math.min(round, d1 * 0.48), r2 = Math.min(round, d2 * 0.48);
  const p: P2 = [j[0] + ((a[0] - j[0]) * r1) / d1, j[1] + ((a[1] - j[1]) * r1) / d1], q: P2 = [j[0] + ((b[0] - j[0]) * r2) / d2, j[1] + ((b[1] - j[1]) * r2) / d2];
  const out: P2[] = [], m = Math.floor(n / 3);
  for (let i = 0; i < m; i++) out.push([mixN(a[0], p[0], i / m), mixN(a[1], p[1], i / m)]);
  for (let i = 0; i < m; i++) { const t = i / m, u = 1 - t; out.push([u * u * p[0] + 2 * u * t * j[0] + t * t * q[0], u * u * p[1] + 2 * u * t * j[1] + t * t * q[1]]); }
  for (let i = 0; i <= m; i++) out.push([mixN(q[0], b[0], i / m), mixN(q[1], b[1], i / m)]);
  return out;
};
/** union of discs along a centre line = a clean tube silhouette at any bend */
export const tube = (c: P2[], w: (t: number) => number, grow = 0) => { const p = new Path2D(), N = c.length - 1; c.forEach((q, i) => { const r = Math.max(1e-3, w(i / N) / 2 + grow); p.moveTo(q[0] + r, q[1]); p.arc(q[0], q[1], r, 0, Math.PI * 2); }); return p; };
export const off = (c: P2[], d: P2): P2[] => c.map((q) => [q[0] + d[0], q[1] + d[1]]);

/** centre line shifted towards the light (k > 0) or away from it, always across the bone, so every band bends with the elbow */
export const across = (c: P2[], L: P2, k: number): P2[] => c.map((q, i) => { const a = c[Math.max(0, i - 2)], b = c[Math.min(c.length - 1, i + 2)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n: P2 = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d], g = clamp((n[0] * L[0] + n[1] * L[1]) * 2.4, -1, 1); return [q[0] + n[0] * g * k, q[1] + n[1] * g * k]; });
/** ONE paint for every tube. cloth: flat base + darker blurred core that leaves the edges light + hard light stripe; trouser: hard near-black half + hard light band; skin: lilac touch on the far side */
export const paintTube = (P: Pen, c: P2[], w: number, t: { base: string; dark: string; light: string; fold?: string }, kind: "cloth" | "trouser" | "skin") => {
  const seg = (a: number, b: number) => c.slice(Math.floor(c.length * a), Math.max(2, Math.ceil(c.length * b)));
  if (kind === "trouser") { P.line(poly(across(c, P.L, -w * 0.34), false), mix(t.dark, "#160040", 0.62), w * 0.56); P.line(poly(across(c, P.L, w * 0.2), false), t.light, w * 0.13); return; }
  if (kind === "skin") { P.soft(0.007, () => P.line(poly(across(c, P.L, -w * 0.4), false), t.dark, w * 0.34)); return; }
  P.soft(0.014, () => P.line(poly(across(c, P.L, -w * 0.13), false), t.dark, w * 0.44)); if (t.fold) P.soft(0.02, () => P.line(poly(across(seg(0.1, 0.92), P.L, -w * 0.24), false), alpha(t.fold!, 0.85), w * 0.17));
  P.line(poly(across(seg(0.16, 0.42), P.L, w * 0.31), false), t.light, w * 0.07); P.line(poly(across(seg(0.58, 0.76), P.L, w * 0.31), false), t.light, w * 0.07);
};
