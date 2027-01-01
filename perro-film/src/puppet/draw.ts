// Whole puppet: joints from the pose (3D angles projected to the drawing plane), layered from back to front, painted in vectors.
import { Pen, alpha, blob, circle, clamp, limb, mix, mixN, off, oval, poly, rad, smooth, sstep, tube, across, paintTube } from "./pen";
import { drawProp } from "./prop3d";
import { drawFace, ears, extras, hairBack, hairFront, headBall } from "./head";
import { drawHand } from "./hands";
import type { Arm, Leg, P2, Pose, Spec } from "./types";

type V = [number, number, number]; // x screen right, y up, z towards the viewer
export type DrawOpts = { K: number; L: P2 };
const rot2 = (p: P2, o: P2, a: number): P2 => { const c = Math.cos(a), s = Math.sin(a), x = p[0] - o[0], y = p[1] - o[1]; return [o[0] + x * c - y * s, o[1] + x * s + y * c]; };

type ArmJ = { S: P2; E: P2; W: P2; z: number; zs: number; side: 1 | -1; arm: Arm; pk?: number; hook?: boolean; yawS: number };
/** Joints in D (screen plane), used by the drawing and by whoever needs the hand position to attach things. */
export function joints(S: Spec, p: Pose) {
  const yaw = p.yaw ?? 0, c = Math.cos(rad(yaw)), s = Math.sin(rad(yaw)), B = S.body, hip = p.hip ?? [0, 0], lean = rad(-(p.lean ?? 0)), piv: P2 = [hip[0], B.hip + hip[1]];
  const loc = (side: number, lat: number, y: number, f: number): V => [lat * side * c + f * s, y, f * c - lat * side * s];
  const arm = (side: 1 | -1): ArmJ => { const j = free(side), pk = clamp(j.arm.pocket ?? 0); if (pk < 0.001) return j;
    const yw = B.hem + 0.31 + 0.07 * c * c, hw = mixN(B.wTop + 0.05, B.wHem, Math.pow(clamp((B.sh - yw) / (B.sh - B.hem)), 0.75)), az = rad(yaw + side * (27 + 20 * c * c * (c > 0 ? 1 : 0))), wx = Math.hypot(hw * c, hw * B.prof * s), W: P2 = [hip[0] + (wx * Math.sin(az) + s * 0.02) * (1 - 0.22 * s * s), yw + hip[1]];
    const dx = W[0] - j.S[0], dy = W[1] - j.S[1], d = clamp(Math.hypot(dx, dy), 0.12, (B.lu + B.ll) * 0.985), th = Math.atan2(dy, dx), k = Math.acos(clamp((B.lu * B.lu + d * d - B.ll * B.ll) / (2 * B.lu * d), -1, 1)), el = (q: number): P2 => [j.S[0] + B.lu * Math.cos(th + k * q), j.S[1] + B.lu * Math.sin(th + k * q)], out = side * c - s * 0.9, e1 = el(1), e2 = el(-1), E = (e1[0] - e2[0]) * out > 0 ? e1 : e2;
    return { ...j, E: [mixN(j.E[0], E[0] - side * 0.035 * c, pk), mixN(j.E[1], E[1], pk)], W: [mixN(j.W[0], W[0], pk), mixN(j.W[1], W[1], pk)], z: pk > 0.5 ? (c > 0 ? 1 : -1) : j.z, pk, hook: pk > 0.9 && c > 0.25 && Math.cos(rad(yaw + side * 46)) > 0.3 }; };
  const free = (side: 1 | -1): ArmJ => solve(side, (side > 0 ? p.armL : p.armR) ?? {});
  const solve = (side: 1 | -1, a: Arm): ArmJ => {
    const sh = loc(side, B.shx, B.sh, 0), Sp: P2 = [sh[0] + hip[0], sh[1] + hip[1]];
    const tk = a.to ? clamp(a.tk ?? 1) : 0; if (a.to && tk > 0.001 && tk < 0.999) { const q = solve(side, { ...a, tk: 1 }), z = solve(side, { ...a, to: undefined }), m = (u: P2, v: P2): P2 => [mixN(u[0], v[0], tk), mixN(u[1], v[1], tk)]; return { ...(tk > 0.5 ? q : z), E: m(z.E, q.E), W: m(z.W, q.W), arm: a }; }
    if (a.to && tk > 0.5) { const T = rot2(a.to, piv, -lean), dx = T[0] - Sp[0], dy = T[1] - Sp[1], d = clamp(Math.hypot(dx, dy), 0.12, (B.lu + B.ll) * 0.999), th = Math.atan2(dy, dx), k = Math.acos(clamp((B.lu * B.lu + d * d - B.ll * B.ll) / (2 * B.lu * d), -1, 1)) * (a.bend ?? side), inw = dy < -0.18 && Math.abs(yaw) < 62 && (B.lu * Math.cos(th + k)) * side < -0.02 ? -k : k; // the elbow of a low hand points outwards
      const E: P2 = [Sp[0] + B.lu * Math.cos(th + inw), Sp[1] + B.lu * Math.sin(th + inw)]; return { S: Sp, E, W: [Sp[0] + d * Math.cos(th), Sp[1] + d * Math.sin(th)], z: a.front === false ? -1 : 1, zs: sh[2], side, arm: a, yawS: s }; }
    const dir = (o: number, f: number, l: number): V => loc(side, Math.sin(rad(o)) * l, -Math.cos(rad(o)) * Math.cos(rad(f)) * l, Math.cos(rad(o)) * Math.sin(rad(f)) * l);
    const u = dir(a.a ?? 10, a.f ?? 0, B.lu), v = dir(a.a2 ?? a.a ?? 0, a.f2 ?? a.f ?? 0, B.ll);
    return { S: Sp, E: [Sp[0] + u[0], Sp[1] + u[1]], W: [Sp[0] + u[0] + v[0], Sp[1] + u[1] + v[1]], z: sh[2] + u[2] + v[2] * 0.5, zs: sh[2], side, arm: a, yawS: s };
  };
  const leg = (side: 1 | -1) => { const l: Leg = (side > 0 ? p.legL : p.legR) ?? {}, f = rad(l.f ?? 0), k = rad((l.f ?? 0) - (l.k ?? 0)), a = rad(l.a ?? 0), len = (B.hip - 0.12) / 2, h = loc(side, 0.165, B.hip, 0), H: P2 = [h[0] + hip[0], h[1] + hip[1]];
    const u = loc(side, Math.sin(a) * len, -Math.cos(f) * Math.cos(a) * len, Math.sin(f) * len), v = loc(side, Math.sin(a) * len, -Math.cos(k) * Math.cos(a) * len, Math.sin(k) * len);
    return { H, N: [H[0] + u[0], H[1] + u[1]] as P2, A: [H[0] + u[0] + v[0], H[1] + u[1] + v[1]] as P2, z: h[2] + u[2] + v[2], side, leg: l, shin: k }; };
  const headC: P2 = [hip[0] + (p.head?.[0] ?? 0) + s * 0.03, S.H - 0.5 + hip[1] + (p.head?.[1] ?? 0)];
  return { yaw, c, s, piv, lean, armL: arm(1), armR: arm(-1), legL: leg(1), legR: leg(-1), headC };
}

/** visible neck in D: gap between the top of the clothes and the head once the 0.12 D overlap is undone */
const neckOf = (S: Spec) => S.neck ?? 0;

export function drawPuppet(x: CanvasRenderingContext2D, S: Spec, p: Pose, o: DrawOpts) {
  const P = new Pen(x, o.K, [-0.64, 0.77], S.ink, S.inkW), J = joints(S, p), sq = p.squash ?? 1;
  x.save(); x.scale(1 / Math.sqrt(sq), sq);
  const legs = [J.legL, J.legR].sort((a, b) => a.z - b.z); for (const l of legs) drawLeg(P, S, J.yaw, l); if (S.x?.skirt) skirt(P, S, J, p.hip?.[0] ?? 0, p.hip?.[1] ?? 0, p.sway ?? 0);
  x.save(); x.translate(J.piv[0], J.piv[1]); x.rotate(J.lean); x.translate(-J.piv[0], -J.piv[1]);
  const back = J.c < -0.15, turn = Math.abs(J.s) > 0.45;
  const isBehind = (a: ArmJ) => (a.arm.front === false ? true : a.arm.front ? false : turn ? a.zs < -0.12 : a.z < -0.12);
  const overHead = (a: ArmJ) => !isBehind(a) && (a.arm.front === true || a.W[1] > S.H - 0.98);
  const arms = [J.armL, J.armR].sort((a, b) => a.z - b.z), HY = p.hip?.[1] ?? 0, HX = p.hip?.[0] ?? 0;
  if (S.backpack && !back) pack(P, S, J, HX, HY, false);
  for (const a of arms) if (isBehind(a)) drawArm(P, S, a, null);
  const T = torso(P, S, J, HX, HY, p.sway ?? 0);
  for (const a of arms) if (!isBehind(a) && !overHead(a)) drawArm(P, S, a, T);
  if (arms.some((a) => (a.pk ?? 0) > 0.45 && !isBehind(a))) P.clip(T.body, () => T.pocket());     // the hands go in behind the pocket; the thumbs stay outside
  for (const a of arms) if (a.hook && !isBehind(a)) { hook(P, S, a); drawArm(P, S, a, T, true); }
  if (S.backpack && back) pack(P, S, J, HX, HY, true);
  if (neckOf(S) > 0.015) T.neck(); if (!back) T.collar();
  const headDraw = () => P.at(J.headC, rad(-(p.headTilt ?? 0)), () => { const hy = J.yaw + (p.headYaw ?? 0); hairBack(P, S, hy, p.sway ?? 0); if (p.face?.ear !== undefined) ears(P, S, hy, p.face.ear); headBall(P, S, rad(p.headTilt ?? 0) - J.lean); drawFace(P, S, p.face ?? {}, hy); hairFront(P, S, hy, p.sway ?? 0); extras(P, S, hy); });
  headDraw(); if (back) T.collar();
  for (const a of arms) if (overHead(a)) drawArm(P, S, a, null);
  if (S.sign) sign(P, S, J, HX, HY);
  x.restore(); x.restore();
}

/** the skirt of a dress, from the hem of the top to the knees */
function skirt(P: Pen, S: Spec, J: ReturnType<typeof joints>, hx: number, hy: number, sw: number) { const B = S.body, c = Math.abs(J.c), w = B.wHem * (0.8 + 0.2 * c), y1 = B.hem + 0.22 + hy, y0 = Math.max(0.2, B.hem - 0.42 + hy), W = w + 0.2, k = sw * 0.05, col = S.x!.skirt!, b = blob([[hx - w * 0.96, y1], [hx - W * 0.92 + k, (y0 + y1) / 2 - 0.05], [hx - W + k, y0 + 0.03], [hx - W * 0.5 + k, y0 - 0.03], [hx + k, y0 + 0.01], [hx + W * 0.5 + k, y0 - 0.03], [hx + W + k, y0 + 0.03], [hx + W * 0.92 + k, (y0 + y1) / 2 - 0.05], [hx + w * 0.96, y1]]);
  P.fill(b, P.lin([hx - W, 0], [hx + W, 0], [[0, mix(col, "#FFFFFF", 0.25)], [0.45, col], [1, mix(col, P.ink, 0.28)]])); P.clip(b, () => { for (const t of [-0.55, -0.15, 0.25, 0.62]) P.brush([[hx + t * w, y1], [hx + t * W + k, y0]], 0.014, mix(col, P.ink, 0.45), 0.6, 0.1); if (S.x!.dots) for (let i = 0; i < 14; i++) P.fill(circle([hx - W * 0.85 + ((i * 0.37) % 1) * W * 1.7, y0 + 0.08 + ((i * 0.61) % 1) * (y1 - y0 - 0.1)], 0.035), S.x!.dots); P.line(poly([[hx - W, y0 + 0.05], [hx, y0 + 0.03], [hx + W, y0 + 0.05]], false), "#FFFFFF", 0.035); }); P.line(b); }

// ---------- legs ----------
function drawLeg(P: Pen, S: Spec, yaw: number, l: { H: P2; N: P2; A: P2; side: 1 | -1; leg: Leg; shin: number }) {
  const w = S.body.legW, c = limb(l.H, l.N, l.A, 0.14, 36), W = (t: number) => w * (1 - 0.1 * t), { base, dark, stripe } = S.legs;
  shoe(P, S, yaw, l);
  const dl = Math.hypot(l.A[0] - l.N[0], l.A[1] - l.N[1]) || 1, ux: P2 = [(l.A[0] - l.N[0]) / dl, (l.A[1] - l.N[1]) / dl], nn: P2 = [-ux[1], ux[0]], cut: P2 = [l.A[0] - ux[0] * 0.03, l.A[1] - ux[1] * 0.03], half = w * 0.46;
  P.x.save(); P.x.clip(poly([[cut[0] + nn[0] * 1.2, cut[1] + nn[1] * 1.2], [cut[0] - nn[0] * 1.2, cut[1] - nn[1] * 1.2], [cut[0] - nn[0] * 1.2 - ux[0] * 3, cut[1] - nn[1] * 1.2 - ux[1] * 3], [cut[0] + nn[0] * 1.2 - ux[0] * 3, cut[1] + nn[1] * 1.2 - ux[1] * 3]]));
  P.fill(tube(c, W, 0), P.ink); const inn = tube(c, W, -P.w); P.fill(inn, base);
  P.clip(inn, () => {
    paintTube(P, c, w, S.legs, "trouser");
    P.soft(0.03, () => P.fill(oval([l.H[0], S.body.hem - 0.02 + (l.H[1] - S.body.hip)], w * 0.9, 0.1), alpha(mix(dark, P.ink, 0.5), 0.7))); // shadow of the clothes
    if (stripe) { const d = l.side * Math.cos(rad(yaw)) * w * 0.36; if (Math.abs(d) > 0.02) P.line(poly(off(c, [d, 0]), false), stripe, 0.035); }
    const k = l.N, bend = clamp(Math.abs(l.leg.k ?? 0) / 60); // folds at the knee and pooling at the ankle
    P.brush([[k[0] - w * 0.42, k[1] + 0.02], [k[0] - w * 0.1, k[1] - 0.012 - 0.02 * bend], [k[0] + w * 0.16, k[1] + 0.0]], 0.009, P.ink, 0.3, 0.5);
    const a = l.A; P.brush([[a[0] - w * 0.42, a[1] + 0.045], [a[0], a[1] + 0.022], [a[0] + w * 0.3, a[1] + 0.05]], 0.01, P.ink, 0.3, 0.4); P.brush([[a[0] + w * 0.45, a[1] + 0.1], [a[0] + w * 0.05, a[1] + 0.082]], 0.009, P.ink, 0.2, 0.6);
  });
  P.x.restore();
  P.line(poly(smooth([[cut[0] - nn[0] * half, cut[1] - nn[1] * half], [cut[0] + ux[0] * 0.012, cut[1] + ux[1] * 0.012], [cut[0] + nn[0] * half, cut[1] + nn[1] * half]]), false), P.ink, P.w * 0.95);
}
function shoe(P: Pen, S: Spec, yaw: number, l: { A: P2; side: 1 | -1; leg: Leg; shin: number }) {
  const dir = yaw + (l.leg.toe ?? 0) * l.side, dx = Math.sin(rad(dir)), cz = Math.cos(rad(dir)), w = P.w, body = S.shoe.body ?? "#FFFFFF", edge = S.shoe.body ? mix(S.shoe.body, "#3A1E14", 0.45) : "#D3C0F2";
  P.at([l.A[0], l.A[1] - 0.12], rad(-(l.leg.foot ?? 0)) * Math.sign(dx || 1), () => {
    const hx = -0.06 * dx, tx = 0.15 * dx, rh = 0.12, rt = 0.142 - 0.012 * Math.abs(dx), l0 = Math.min(hx - rh, tx - rt), r0 = Math.max(hx + rh, tx + rt), ty = 0.145 + 0.02 * Math.max(0, cz), up = 0.21;
    const toe = dx >= 0 ? r0 : l0, heel = dx >= 0 ? l0 : r0, m = Math.sign(dx || 1), flat = Math.abs(dx) < 0.3;
    const top: P2[] = flat ? [[l0, 0.035], [l0 + 0.012, ty * 0.8], [hx - 0.07, up * 0.92], [hx + 0.07, up * 0.92], [r0 - 0.012, ty * 0.8], [r0, 0.035]] : [[heel, 0.035], [heel + 0.006 * m, up * 0.8], [heel + 0.045 * m, up], [heel + 0.16 * m, up * 0.96], [tx + 0.0, ty * 0.98], [toe - 0.05 * m, ty * 0.78], [toe, 0.045]];
    const sm = smooth(top, false, 8), up0 = poly([...sm, [sm[sm.length - 1][0], 0.02], [sm[0][0], 0.02]]);
    P.fill(up0, P.rad([hx + P.L[0] * 0.06, 0.17], 0.03, 0.34, [[0, body], [0.5, mix(body, edge, 0.25)], [1, edge]]));
    P.clip(up0, () => { const tc = flat ? oval([tx, 0.02], rt * 0.8, 0.085) : oval([toe - 0.05 * m, 0.02], 0.1, 0.085); P.line(tc, alpha(P.ink, 0.55), w * 0.55);
      for (let i = 0; i < 3; i++) { const lx = flat ? tx * 0.6 : mixN(heel + 0.17 * m, toe - 0.12 * m, i / 2.4), ly = flat ? 0.115 + i * 0.026 : mixN(0.165, 0.12, i / 2.4); P.brush(flat ? [[lx - 0.045, ly], [lx, ly - 0.008], [lx + 0.045, ly]] : [[lx - 0.018 * m, ly + 0.028], [lx + 0.012 * m, ly - 0.026]], 0.013, S.shoe.body ? "#F3D9B0" : P.ink, 0.2, 0.2); } });
    P.line(up0);
    const so = new Path2D(); so.roundRect(l0 - 0.008, 0.004, r0 - l0 + 0.016, 0.05, 0.022); P.fill(so, P.lin([0, 0.055], [0, 0], [[0, mix(S.shoe.sole, "#FFFFFF", 0.25)], [0.5, S.shoe.sole], [1, mix(S.shoe.sole, P.ink, 0.3)]])); P.line(so, P.ink, w * 0.9);
  });
}

// ---------- arms ----------
function drawArm(P: Pen, S: Spec, a: ArmJ, T: { body: Path2D; mid: number } | null, again = false) {
  const { top, body: B } = S, L = P.L, tee = top.kind === "tee", d = Math.hypot(a.W[0] - a.E[0], a.W[1] - a.E[1]) || 1e-3, fd: P2 = [(a.W[0] - a.E[0]) / d, (a.W[1] - a.E[1]) / d];
  // a foreshortened forearm still needs a direction for the hand
  const ang = d < 0.08 ? 0 : Math.atan2(fd[0], fd[1]), handRot = -ang - rad(a.arm.wrist ?? 0) * a.side, flip = a.arm.flip ?? a.side > 0;
  const c = limb(a.S, a.E, a.W, 0.17, 45), w = tee ? 0.17 : B.armW;
  const W = (t: number) => tee ? w * (1.04 - 0.14 * t) : w * (0.92 + 0.16 * Math.sin(Math.min(1, t * 1.15) * Math.PI) * 0.6 + 0.035 * Math.exp(-(((t - 0.44) / 0.05) ** 2)) + 0.04 * Math.exp(-(((t - 0.6) / 0.05) ** 2)) + 0.27 * Math.exp(-(((t - 0.85) / 0.1) ** 2)) - 0.16 * sstep(0.93, 1, t)); // padded cloth: soft rolls at the elbow, fabric gathered over the cuff
  const bent = clamp(1 - ((a.E[0] - a.S[0]) * fd[0] + (a.E[1] - a.S[1]) * fd[1]) / (Math.hypot(a.E[0] - a.S[0], a.E[1] - a.S[1]) || 1)), cr = Math.sign((a.E[0] - a.S[0]) * fd[1] - (a.E[1] - a.S[1]) * fd[0]) || 1;
  if (T && !again) P.clip(T.body, () => P.soft(0.01, () => P.fill(tube(off(c, [-L[0] * 0.045, -0.035]), W, 0.012), mix(top.dark, top.fold, 0.7))));
  const col = tee ? { base: S.skin.base, dark: S.skin.edge, light: "#FFFFFF" } : top;
  const wr: P2 = a.W;
  const hand = () => P.at([wr[0] + fd[0] * (tee ? 0 : 0.055), wr[1] + fd[1] * (tee ? 0 : 0.055)], 0, () => drawHand(P, [0, 0], handRot, flip, a.arm.hand ?? "relaxed", S.skin, a.arm.hold), 1.12, 1.12);   // the hands of the style are big
  if ((a.pk ?? 0) < 0.92) hand();
  if (!tee && !((a.pk ?? 0) > 0.9 && Math.abs(a.yawS) > 0.86)) { // ribbed cuff
    P.at(wr, Math.atan2(fd[1], fd[0]) - Math.PI / 2, () => { const h = 0.1, k = B.armW * 0.41, b = new Path2D(); b.roundRect(-k, -0.03, k * 2, h, 0.03); P.fill(b, P.lin([-k * Math.sign(L[0] || 1) * -1, 0], [k * Math.sign(L[0] || 1) * -1, 0], [[0, top.light], [0.4, top.base], [1, top.dark]])); P.clip(b, () => { for (let i = -4; i <= 4; i++) P.line(poly([[i * k * 0.22, -0.03], [i * k * 0.225, h]], false), alpha(top.fold, 0.7), 0.0085); if (S.x?.glove) { P.fill(poly([[-1, -0.05], [1, -0.05], [1, h], [-1, h]]), "#FFFFFF"); P.line(poly([[-1, h * 0.72], [1, h * 0.72]], false), alpha(P.ink, 0.5), 0.012); } if (S.top.kind === "track" || S.top.kind === "jumper") { const q = new Path2D(); q.rect(-1, h - 0.058, 2, 0.022); P.fill(q, top.stripe ?? "#fff"); } }); P.line(b); });
  }
  const sl = tee ? c : c.slice(0, Math.floor(c.length * (a.hook ? 0.8 : 0.87)));
  P.fill(tube(sl, W, 0), P.ink);
  if (T && !tee && Math.abs(a.yawS) < 0.72) { const k = Math.sign(a.S[0] - a.E[0]) || 0; void k; P.clip(T.body, () => P.fill(circle([a.S[0] + (T.mid - a.S[0]) * (S.top.kind === "cardigan" ? 0.02 : 0.3), a.S[1] - 0.07], w * (S.top.kind === "cardigan" ? 0.42 : 0.4)), col.base)); } // the outline opens at the shoulder: sleeve and body are one cloth
  const inn = tube(sl, W, -P.w); P.fill(inn, col.base);
  P.clip(inn, () => {
    if (tee) paintTube(P, c, w, { base: S.skin.base, dark: "#D9C6EA", light: "#FFFFFF" }, "skin"); else paintTube(P, sl, w, top, "cloth");
    if (!tee) {
      if (top.stripe && top.kind === "track") for (const q of [-0.028, 0.028]) P.line(poly(off(c, [a.side * 0.05 + q, 0.0]), false), top.stripe, 0.02);
      if (top.stripe && top.kind === "jumper") { const i = Math.floor(c.length * 0.36), e = c[i], g = c[i + 1], n = Math.hypot(g[0] - e[0], g[1] - e[1]) || 1, nx = -(g[1] - e[1]) / n, ny = (g[0] - e[0]) / n; P.line(poly([[e[0] - nx * 0.3, e[1] - ny * 0.3], [e[0] + nx * 0.3, e[1] + ny * 0.3]], false), top.stripe, 0.06); }
      // folds: elbow (from the inner side), upper arm and above the cuff
      const m = c[Math.floor(c.length * 0.5)], q = c[Math.floor(c.length * 0.53)], tl = Math.hypot(q[0] - m[0], q[1] - m[1]) || 1, tx = (q[0] - m[0]) / tl, ty = (q[1] - m[1]) / tl, nx = -ty * cr, ny = tx * cr, r = w * 0.5;
      const f = (at: P2, k0: number, k1: number, sl2: number, len: number) => P.brush([[at[0] + nx * k0 * r, at[1] + ny * k0 * r], [at[0] + nx * mixN(k0, k1, 0.5) * r + tx * sl2 * 0.4, at[1] + ny * mixN(k0, k1, 0.5) * r + ty * sl2 * 0.4], [at[0] + nx * k1 * r + tx * sl2, at[1] + ny * k1 * r + ty * sl2]], len, mix(top.fold, P.ink, 0.42), 0.05, 0.85);
      const g = 0.35 + 0.65 * bent, e = c[Math.floor(c.length * 0.83)], e2 = c[Math.floor(c.length * 0.75)];   // two folds at the elbow, two over the cuff, none elsewhere
      f([m[0] - tx * 0.035, m[1] - ty * 0.035], 1.02, mixN(-0.15, -0.5, bent), -0.055 * g, 0.019); f([m[0] + tx * 0.045, m[1] + ty * 0.045], 1.02, mixN(0.1, -0.25, bent), 0.055 * g, 0.016); f([m[0] - tx * 0.12, m[1] - ty * 0.12], 1.02, 0.25, -0.06, 0.013); f(e, 1.02, -0.35, -0.035, 0.019); f(e2, -1.02, 0.1, 0.035, 0.016);
    }
  });
  if (tee) { // short sleeve over the arm
    const n = Math.floor(c.length * 0.4), s2 = c.slice(0, n), sw = (t: number) => S.body.armW * (0.92 + 0.12 * t), o1 = tube(s2, sw, 0), i1 = tube(s2, sw, -P.w); P.fill(o1, P.ink); P.fill(i1, top.base);
    P.clip(i1, () => { P.soft(0.028, () => P.line(poly(across(s2, L, -0.03), false), top.dark, 0.12)); P.line(poly(across(s2.slice(3, n - 6), L, S.body.armW * 0.33), false), top.light, 0.02); const e = s2[n - 3], q = s2[n - 1], h = Math.hypot(q[0] - e[0], q[1] - e[1]) || 1, u: P2 = [(q[0] - e[0]) / h, (q[1] - e[1]) / h]; P.line(poly([[e[0] - u[1] * 0.2 + u[0] * 0.05, e[1] + u[0] * 0.2 + u[1] * 0.05], [e[0] + u[1] * 0.2 + u[0] * 0.05, e[1] - u[0] * 0.2 + u[1] * 0.05]], false), top.stripe ?? top.dark, 0.03); });
  }
}

/** hand hooked in the pocket: back of the hand at the mouth of the pocket and the thumb over the cloth */
function hook(P: Pen, S: Spec, a: ArmJ) {
  const d = Math.hypot(a.W[0] - a.E[0], a.W[1] - a.E[1]) || 1, u: P2 = [(a.W[0] - a.E[0]) / d, (a.W[1] - a.E[1]) / d], sg = -a.side, b: P2 = [a.W[0] + u[0] * 0.02, a.W[1] + u[1] * 0.02 + 0.03], q = rad(24) * sg, v: P2 = [u[0] * Math.cos(q) - u[1] * Math.sin(q), u[0] * Math.sin(q) + u[1] * Math.cos(q)];
  const c = smooth([b, [b[0] + v[0] * 0.1, b[1] + v[1] * 0.1 + 0.014], [b[0] + v[0] * 0.18, b[1] + v[1] * 0.18 - 0.004]], false, 14), w = 0.115, W = (t: number) => w * (1.08 - 0.1 * t);
  P.soft(0.008, () => P.fill(tube(off(c, [0.012, -0.03]), W, 0.004), S.top.fold)); P.fill(tube(c, W, P.w), P.ink); const i = tube(c, W, 0); P.fill(i, S.skin.base); P.clip(i, () => paintTube(P, c, w, { base: S.skin.base, dark: "#D9C6EA", light: "#FFFFFF" }, "skin"));
}

// ---------- torso and clothes ----------
function torso(P: Pen, S: Spec, J: ReturnType<typeof joints>, hx: number, hy: number, sway: number) {
  const { top, body: B } = S, { yaw, c, s } = J, L = P.L, w = P.w, wid = (f: number) => Math.hypot(f * c, f * B.prof * s), nk = B.sh + 0.17;
  const hw = (y: number) => { const t = clamp((B.sh - y) / (B.sh - B.hem)); return wid(mixN(B.wTop + 0.05, B.wHem, Math.pow(t, 0.75))); };
  const X = (az: number, y: number, k = 1) => hx + hw(y) * k * Math.sin(rad(yaw + az)) + s * 0.02, vis = (az: number) => Math.cos(rad(yaw + az));
  const y = (v: number) => v + hy, hem = B.hem, bulge = 0.02;
  const R0: P2[] = [[wid(0.15), y(nk - 0.02)], [wid(B.wTop), y(B.sh + 0.045)], [hw(B.sh - 0.2) + 0.005, y(B.sh - 0.2)], [hw(mixN(B.sh, hem, 0.55)), y(mixN(B.sh, hem, 0.55))], [wid(B.wHem) + bulge, y(hem + 0.17)], [wid(B.wHem) + bulge * 0.6, y(hem + (top.kind === "tee" ? 0.035 : 0.115))]];
  const side = smooth(R0, false, 8), xo = hx + s * 0.02, body = poly([...side.map((q) => [xo + q[0], q[1]] as P2), ...side.slice().reverse().map((q) => [xo - q[0], q[1]] as P2)]);
  P.body = body; const sunX = Math.sign(L[0] || -1), W = wid(B.wHem);
  if (top.kind === "hoodie" && c > -0.15) { // the hood: 1.2 D wide, hugs the head on both sides and is covered by it
    const bk = xo - s * 0.13, q = 1 - 0.12 * Math.abs(s), h = blob([[bk - wid(0.56) * q, y(nk + 0.02)], [bk - wid(0.575) * q, y(nk + 0.13)], [bk - wid(0.51) * q, y(nk + 0.25)], [bk, y(nk + 0.3)], [bk + wid(0.51) * q, y(nk + 0.25)], [bk + wid(0.575) * q, y(nk + 0.13)], [bk + wid(0.56) * q, y(nk + 0.02)], [bk + wid(0.44) * q, y(nk - 0.13)], [bk, y(nk - 0.22)], [bk - wid(0.44) * q, y(nk - 0.13)]]);
    P.fill(h, top.base); P.clip(h, () => { P.soft(0.006, () => P.fill(oval([J.headC[0], J.headC[1] - 0.03], 0.55, 0.55), mix(top.fold, P.ink, 0.3))); P.brush([[bk - wid(0.525) * q, y(nk + 0.16)], [bk - wid(0.545) * q, y(nk + 0.1)], [bk - wid(0.535) * q, y(nk + 0.04)]], 0.018, top.light, 0.3, 0.3); }); P.line(h);
  }
  P.fill(body, top.base);
  P.clip(body, () => {
    // bell painted like the sleeves: flat colour, one darker blurred core on the far side that leaves the edge light, and a hard highlight stick
    P.soft(0.016, () => { const q = (y0: number, u: number): P2 => [xo - sunX * hw(y0) * u, y(y0)]; P.fill(blob([q(B.sh - 0.1, 0.35), q(mixN(B.sh, hem, 0.4), 0.42), q(mixN(B.sh, hem, 0.75), 0.46), q(hem + 0.05, 0.5), q(hem + 0.05, 0.86), q(mixN(B.sh, hem, 0.6), 0.84), q(B.sh - 0.12, 0.8)]), mix(top.base, top.dark, 0.8)); P.fill(oval([xo - L[0] * 0.04, y(nk - 0.17)], wid(0.42), 0.13), alpha(top.fold, 0.8)); });
    P.line(poly([[xo + sunX * hw(mixN(B.sh, hem, 0.5)) * 0.8, y(mixN(B.sh, hem, 0.5))], [xo + sunX * hw(mixN(B.sh, hem, 0.68)) * 0.82, y(mixN(B.sh, hem, 0.68))]], false), top.light, 0.018);
    garment(P, S, { X, vis, y, hw, yaw, xo, hem });
    // folds of the cloth: armpits, waist, gather above the band
    for (const sd of [-1, 1]) { const e = xo + sd * hw(B.sh - 0.25); P.brush([[e, y(B.sh - 0.2)], [e - sd * 0.09, y(B.sh - 0.27)], [e - sd * 0.15, y(B.sh - 0.36)]], 0.01, top.fold, 0.1, 0.8); }
    for (const az of [-126, -68, 64, 72, 128, 180]) if (vis(az) > 0.1) { const yy = hem + 0.12; P.brush([[X(az, yy), y(yy)], [X(az, yy) + 0.006, y(yy + 0.04)], [X(az * 0.96, yy), y(yy + 0.075 + 0.03 * Math.abs(Math.sin(az)))]], 0.0095, top.fold, 0.1, 0.85); }
  });
  P.line(body);
  // ribbed band at the hem
  if (top.kind !== "tee" || true) { const bw = W - (top.kind === "tee" ? -0.012 : 0.012), h = top.kind === "tee" ? 0.05 : 0.125, y0 = y(hem), y1 = y(hem + h), dip = 0.018 * Math.max(0.2, Math.abs(c)); const b = blob([[xo - bw + 0.012, y0 + 0.012], [xo - bw - 0.004, (y0 + y1) / 2], [xo - bw, y1], [xo - bw * 0.5, y1 - dip * 0.8], [xo, y1 - dip], [xo + bw * 0.5, y1 - dip * 0.8], [xo + bw, y1], [xo + bw + 0.004, (y0 + y1) / 2], [xo + bw - 0.012, y0 + 0.012], [xo + bw * 0.5, y0 - dip * 0.8], [xo, y0 - dip], [xo - bw * 0.5, y0 - dip * 0.8]]);
    P.fill(b, P.lin([xo + sunX * W, 0], [xo - sunX * W, 0], [[0, top.base], [0.55, top.base], [0.62, top.dark], [0.9, top.dark], [1, mix(top.base, top.dark, 0.4)]]));
    P.clip(b, () => { if (top.kind !== "tee") for (let i = 0; i < 36; i++) { const az = i * 10; if (vis(az) > 0.06) P.line(poly([[X(az, hem, 0.985), y0 - 0.03], [X(az, hem, 1.0), y1 + 0.02]], false), alpha(top.fold, 0.55), 0.0075); } if (top.stripe && top.kind !== "tee") { P.line(poly(smooth([[xo - bw, y0 + h * 0.5], [xo, y0 + h * 0.5 - dip], [xo + bw, y0 + h * 0.5]]), false), top.stripe, 0.026); } });
    P.line(b); }
  return { body, mid: xo, pocket: () => pocket(P, S, { X, vis, y, hw, yaw, xo, hem }), neck: () => neck(P, S, J, { xo, nk, wid, y }), collar: () => collar(P, S, { X, vis, y, wid, xo, nk, c, s, sunX, yaw, sway, hd: J.headC }) };
}
type G = { X: (az: number, y: number, k?: number) => number; vis: (az: number) => number; y: (v: number) => number; hw: (y: number) => number; yaw: number; xo: number; hem: number };
function garment(P: Pen, S: Spec, g: G) {
  const { top, body: B } = S, { X, vis, y, hem } = g, w = P.w;
  /** strip on the body between two azimuths at each height; hidden part collapses on the silhouette */
  const cl = (az: number) => { const t = ((g.yaw + az + 540) % 360) - 180; return Math.abs(t) > 90 ? Math.sign(t) * 90 - g.yaw : az; };
  const strip = (l: [number, number][], r: [number, number][]) => poly([...l.map(([a, yy]) => [X(cl(a), yy, 1.02), y(yy)] as P2), ...r.slice().reverse().map(([a, yy]) => [X(cl(a), yy, 1.02), y(yy)] as P2)]);
  const Y = (t: number) => mixN(B.sh, hem, t);
  pocket(P, S, g);
  if (top.kind === "tee") { for (const [t, h] of [[0.42, 0.075], [0.56, 0.04]] as const) { const p = strip([[-90, Y(t)], [-90, Y(t) - h]], [[90, Y(t)], [90, Y(t) - h]]); const q = strip([[90, Y(t)], [90, Y(t) - h]], [[270, Y(t)], [270, Y(t) - h]]); for (const r of [p, q]) P.fill(r, P.lin([X(-90, Y(t)), 0], [X(90, Y(t)), 0], [[0, mix(top.stripe!, "#FFFFFF", 0.15)], [1, mix(top.stripe!, "#A03A00", 0.25)]])); } }
  if (top.kind === "jumper") { for (const [t, h, col] of [[0.3, 0.16, top.stripe!], [0.345, 0.06, top.fold]] as const) { const yy = Y(t); const p = poly([[g.xo - 1, y(yy)], [g.xo + 1, y(yy)], [g.xo + 1, y(yy - h)], [g.xo - 1, y(yy - h)]]); P.fill(p, col); } P.clip(poly([[g.xo - 1, y(Y(0.3))], [g.xo + 1, y(Y(0.3))], [g.xo + 1, y(Y(0.3) - 0.16)], [g.xo - 1, y(Y(0.3) - 0.16)]]), () => P.soft(0.05, () => P.fill(oval([g.xo - P.L[0] * 0.45, y(Y(0.38))], 0.2, 0.3), alpha(top.dark, 0.5))));
    for (let i = 0; i < 40; i++) { const az = i * 9; if (vis(az) > 0.1) P.line(poly([[X(az, Y(0.2)), y(B.sh)], [X(az, hem), y(hem)]], false), alpha(top.fold, 0.16), 0.006); } }
  if (top.kind === "cardigan" && vis(0) > -0.2) { // blouse in the opening, lapels, buttons, two pockets
    const op = strip([[-19, B.sh + 0.12], [-18, Y(0.25)], [-13, Y(0.55)], [-15, Y(0.8)], [-22, hem]], [[19, B.sh + 0.12], [18, Y(0.25)], [13, Y(0.55)], [15, Y(0.8)], [22, hem]]);
    P.fill(op, P.lin([X(-25, Y(0.4)), 0], [X(25, Y(0.4)), 0], S.x?.shirt ? [[0, S.x.shirt], [1, mix(S.x.shirt, P.ink, 0.2)]] : P.L[0] < 0 ? [[0, "#FFFDF4"], [1, "#E8CDA6"]] : [[0, "#E8CDA6"], [1, "#FFFDF4"]])); P.clip(op, () => { P.soft(0.03, () => P.line(op, alpha("#9A6A4A", 0.6), 0.06)); for (let i = 0; i < 5; i++) P.fill(circle([X(0, Y(0.2 + i * 0.17)), y(Y(0.2 + i * 0.17))], 0.017), "#C79A5B"); }); P.line(op, P.ink, w * 0.8);
    if (S.x?.tie && vis(0) > 0) { const k = Math.max(0.35, vis(0)), t = poly([[X(0, Y(0.12)) - 0.045 * k, y(Y(0.1))], [X(0, Y(0.12)) + 0.045 * k, y(Y(0.1))], [X(0, Y(0.6)) + 0.085 * k, y(Y(0.66))], [X(0, Y(0.7)), y(Y(0.76))], [X(0, Y(0.6)) - 0.085 * k, y(Y(0.66))]]); P.fill(t, P.lin([X(0, Y(0.3)) - 0.08, 0], [X(0, Y(0.3)) + 0.08, 0], [[0, mix(S.x.tie, "#FFFFFF", 0.2)], [1, mix(S.x.tie, P.ink, 0.25)]])); P.line(t, P.ink, w * 0.7); }
    for (const sd of [-1, 1]) { P.brush([[X(cl(42 * sd), B.sh + 0.1), y(B.sh + 0.1)], [X(cl(32 * sd), Y(0.25)), y(Y(0.25))], [X(cl(21 * sd), Y(0.55)), y(Y(0.55))], [X(cl(22 * sd), Y(0.8)), y(Y(0.8))], [X(cl(30 * sd), hem), y(hem)]], 0.012, top.fold, 0, 0);
      if (vis(52 * sd) > 0.05) { const p = strip([[40 * sd, Y(0.66)], [40 * sd, Y(0.86)]], [[66 * sd, Y(0.66)], [66 * sd, Y(0.86)]]); P.line(p, P.ink, w * 0.55); P.brush([[X(40 * sd, Y(0.7)), y(Y(0.7))], [X(66 * sd, Y(0.7)), y(Y(0.7))]], 0.012, top.light, 0, 0); }
      if (sd > 0 && vis(17) > 0) for (let i = 0; i < 3; i++) P.fill(circle([X(19, Y(0.6 + i * 0.14)), y(Y(0.6 + i * 0.14))], 0.02), top.trim!); }
  }
  if (top.kind === "track") { if (vis(0) > 0) { P.line(poly([[X(0, B.sh), y(B.sh + 0.15)], [X(0, Y(0.5)), y(Y(0.5))], [X(0, hem), y(hem)]], false), P.ink, w * 0.7); P.line(poly([[X(0, B.sh) + 0.012, y(B.sh + 0.1)], [X(0, hem) + 0.012, y(hem)]], false), top.stripe!, 0.008); const z = new Path2D(); z.roundRect(X(0, B.sh) - 0.014, y(B.sh - 0.1), 0.028, 0.055, 0.01); P.fill(z, "#E9E2F5"); P.line(z, P.ink, w * 0.5); }
    for (const [t, sd] of [[0.16, -1], [0.16, 1], [0.16, 2], [0.16, -2]] as const) { const a0 = sd === 1 ? 6 : sd === -1 ? -6 : sd === 2 ? 95 : -95, a1 = Math.abs(sd) === 1 ? 88 * sd : sd === 2 ? 180 : -180; if (vis((a0 + a1) / 2) > -0.3) P.brush([[X(cl(a0), Y(t + 0.14)), y(Y(t + 0.14))], [X(cl((a0 + a1) / 2), Y(t + 0.05)), y(Y(t + 0.05))], [X(cl(a1), Y(t)), y(Y(t))]], 0.04, top.stripe!, 0, 0); }
    if (vis(40) > 0.1) { const p = oval([X(40, Y(0.42)), y(Y(0.42))], 0.055 * vis(40), 0.06); P.fill(p, top.stripe!); P.fill(oval([X(40, Y(0.42)), y(Y(0.42))], 0.03 * vis(40), 0.033), top.dark); } }
}
/** kangaroo pocket; drawn again over the forearms when the hands are inside */
function pocket(P: Pen, S: Spec, g: G) {
  const { top, body: B } = S, { X, vis, y, hem } = g, w = P.w;
  const cl = (az: number) => { const t = ((g.yaw + az + 540) % 360) - 180; return Math.abs(t) > 90 ? Math.sign(t) * 90 - g.yaw : az; };
  const strip = (l: [number, number][], r: [number, number][]) => poly([...l.map(([a, yy]) => [X(cl(a), yy, 1.02), y(yy)] as P2), ...r.slice().reverse().map(([a, yy]) => [X(cl(a), yy, 1.02), y(yy)] as P2)]);
  if (top.kind === "hoodie" && vis(0) > 0.02) { // kangaroo pocket
    const y1 = mixN(B.sh, hem, 0.52), y0 = hem + 0.115, pk = strip([[-26, y1], [-34, y1 - 0.03], [-56, y0 + 0.13], [-58, y0 + 0.1], [-58, y0]], [[26, y1], [34, y1 - 0.03], [56, y0 + 0.13], [58, y0 + 0.1], [58, y0]]);
    P.soft(0.006, () => { for (const sd of [-1, 1]) if (vis(45 * sd) > 0.05) P.line(poly([[X(33 * sd, y1), y(y1 - 0.04)], [X(56 * sd, y0 + 0.13), y(y0 + 0.13)]], false), mix(top.fold, P.ink, 0.3), 0.085); }); P.soft(0.012, () => P.at([-P.L[0] * 0.02, -0.03], 0, () => P.fill(pk, top.dark))); P.fill(pk, top.base); P.clip(pk, () => P.soft(0.014, () => P.line(poly([[X(38, y1), y(y1)], [X(44, y0), y(y0)]], false), top.dark, 0.13 * Math.max(0.2, vis(40))))); P.line(pk, P.ink, w * 0.8);
    for (const sd of [-1, 1]) if (vis(45 * sd) > 0.05) { P.x.save(); P.x.setLineDash([0.022, 0.016]); P.line(poly([[X(30 * sd, y1), y(y1 - 0.045)], [X(50 * sd, y0 + 0.13), y(y0 + 0.13)]], false), top.trim ? mix(top.light, top.trim, 0.5) : top.light, 0.009); P.x.restore(); }
    P.brush([[X(-18, y1), y(y1 - 0.12)], [X(0, y1), y(y1 - 0.15)], [X(22, y1), y(y1 - 0.13)]], 0.011, top.fold, 0.4, 0.4);
  }
}
type CG = { X: G["X"]; vis: G["vis"]; y: G["y"]; wid: (f: number) => number; xo: number; nk: number; c: number; s: number; sunX: number; yaw: number; sway: number; hd: P2 };
/** short neck: goes from inside the garment to the middle of the head, so it follows every head move; the head and the collar cover its ends */
function neck(P: Pen, S: Spec, J: ReturnType<typeof joints>, g: { xo: number; nk: number; wid: (f: number) => number; y: (v: number) => number }) {
  const { base, edge } = S.skin, L = P.L, { xo, nk, wid, y } = g, hd = J.headC, r = 0.15, x0 = xo - J.s * 0.03, x1 = mixN(x0, hd[0] - J.s * 0.05, 0.75);
  if (S.top.kind === "hoodie" && J.c > -0.15) P.fill(oval([xo + J.s * (0.04 - 0.07 * Math.abs(J.s) ** 3), y(nk - 0.09 - 0.035 * Math.abs(J.s) ** 3)], wid(0.3) * (1 - 0.3 * Math.abs(J.s) ** 3), 0.12 - 0.05 * Math.abs(J.s) ** 3), mix(S.top.fold, P.ink, 0.25));
  const yb = y(nk - (S.top.kind === "hoodie" || S.top.kind === "cardigan" ? 0.17 - 0.08 * Math.abs(J.s) ** 3 : 0.07)), ym = y(nk + 0.05), yt = hd[1] - 0.36, l: P2[] = [[x0 - r * 1.12, yb], [mixN(x0, x1, 0.6) - r, ym], [x1 - r * 1.02, yt]], q: P2[] = [[x0 + r * 1.12, yb], [mixN(x0, x1, 0.6) + r, ym], [x1 + r * 1.02, yt]], a = smooth(l), b = smooth(q), p = poly([...a, ...b.slice().reverse()]), sx = Math.sign(L[0] || -1);
  P.fill(p, P.lin([x0 + sx * r, 0], [x0 - sx * r, 0], [[0, base], [0.45, mix(base, edge, 0.35)], [1, mix(edge, "#B793EA", 0.3)]]));
  P.clip(p, () => P.soft(0.03, () => P.fill(oval([hd[0] - L[0] * 0.05, hd[1] - 0.44], 0.34, 0.135), alpha(mix(edge, "#8F6AD0", 0.55), 0.75)))); // shadow of the chin
  P.line(poly(a, false)); P.line(poly(b, false));
}
function collar(P: Pen, S: Spec, g: CG) {
  const { top, body: B } = S, { X, vis, y, wid, xo, nk, c, s, sunX, sway } = g, w = P.w, lin = (r: number) => P.lin([xo + sunX * r, 0], [xo - sunX * r, 0], [[0, top.light], [0.4, top.base], [1, top.dark]]);
  if (top.kind === "hoodie") {
    if (c > -0.15) { // rolled hood: two front rolls that cross under the chin
      const fx = xo + s * 0.2, k = Math.max(0.3, c);
      for (const sd of [-1, 1] as const) { const q0 = sd * s > 0 ? Math.abs(s) ** 3 : 0, o = xo - s * 0.1 + sd * wid(0.55) * (1 - 0.1 * Math.abs(s)) * (1 - 0.1 * q0), r = blob([[o, y(nk + 0.06)], [o - sd * 0.012, y(nk - 0.03)], [mixN(o, fx, 0.28), y(nk - 0.155)], [mixN(o, fx, 0.66), y(nk - 0.25)], [fx - sd * 0.05 * k, y(nk - 0.3)], [fx - sd * 0.03 * k, y(nk - 0.2)], [mixN(o, fx, 0.66), y(nk - 0.07)], [mixN(o, fx, 0.3), y(nk + 0.03)]]);
        P.clip(P.body!, () => P.soft(0.008, () => P.at([0.018, -0.05], 0, () => P.fill(r, mix(top.dark, top.fold, 0.85)))));
        P.fill(r, top.base); P.clip(r, () => { P.soft(0.022, () => P.line(poly(smooth([[mixN(o, fx, 0.1), y(nk + 0.02)], [mixN(o, fx, 0.4), y(nk - 0.13)], [fx, y(nk - 0.21)]]), false), sd === sunX ? mix(top.base, top.dark, 0.8) : top.dark, 0.075)); if (sd === sunX) P.line(poly(smooth([[mixN(o, fx, 0.06), y(nk - 0.05)], [mixN(o, fx, 0.2), y(nk - 0.135)], [mixN(o, fx, 0.34), y(nk - 0.185)]]), false), top.light, 0.018); P.soft(0.005, () => P.fill(circle([g.hd[0] + 0.022, g.hd[1] - 0.062], 0.5), mix(top.fold, P.ink, 0.14))); P.brush([[mixN(o, fx, 0.3), y(nk - 0.185)], [mixN(o, fx, 0.42), y(nk - 0.13)]], 0.014, mix(top.fold, P.ink, 0.42), 0.1, 0.7); }); P.line(r); }
      // drawstrings, thick and soft, with metal tips
      for (const sd of [-1, 1] as const) { const az = 21 * sd; if (vis(az) < 0.12) continue; const x0 = X(az, B.sh - 0.05), sw = sway * 0.07, wob = 0.045 * sd; const pts = smooth([[x0, y(nk - 0.225)], [x0 + wob * 0.9, y(nk - 0.31)], [x0 + wob * 0.2 + sw * 0.6, y(nk - 0.41)], [x0 + wob * 0.8 + sw, y(nk - (sd > 0 ? 0.55 : 0.5))]], false, 8);
        const T = top.trim!, bw = 0.064; P.clip(poly([[xo - 1, y(nk)], [xo + 1, y(nk)], [xo + 1, y(B.hem)], [xo - 1, y(B.hem)]]), () => P.soft(0.02, () => P.line(poly(off(pts, [-P.L[0] * 0.025, -0.02]), false), alpha(top.fold, 0.6), bw)));
        P.line(poly(pts, false), P.ink, bw + w); P.line(poly(pts, false), mix(T, "#E0A860", 0.35), bw - w * 0.55); P.line(poly(off(pts, [P.L[0] * 0.007, 0]), false), T, bw * 0.5); P.line(poly(off(pts, [P.L[0] * 0.006, 0]), false), "#FFFFFF", bw * 0.26);
        const e = pts[pts.length - 1], d = pts[pts.length - 4]; P.at(e, Math.atan2(e[1] - d[1], e[0] - d[0]) + Math.PI / 2, () => { const a = new Path2D(); a.roundRect(-0.04, -0.1, 0.08, 0.108, 0.018); P.fill(a, P.lin([-0.038, 0], [0.038, 0], [[0, "#FFFFFF"], [0.5, mix(T, "#FFFFFF", 0.3)], [1, "#D9A45C"]])); P.line(a, P.ink, w * 0.9); }); const h = oval([x0, y(nk - 0.215)], 0.032, 0.024); P.fill(h, "#FFFFFF"); P.line(h, P.ink, w * 0.7); }
    } else { // the hood hangs on the back
      const bx = xo - s * 0.12, k = Math.max(0.55, -c), h = blob([[bx - 0.36 * k, y(nk + 0.17)], [bx - 0.42 * k, y(nk - 0.06)], [bx - 0.28 * k, y(nk - 0.38)], [bx, y(nk - 0.5)], [bx + 0.28 * k, y(nk - 0.38)], [bx + 0.42 * k, y(nk - 0.06)], [bx + 0.36 * k, y(nk + 0.17)], [bx, y(nk + 0.1)]]);
      P.clip(P.body!, () => P.soft(0.04, () => P.at([-P.L[0] * 0.04, -0.05], 0, () => P.fill(h, alpha(top.fold, 0.45))))); P.fill(h, lin(0.5)); P.clip(h, () => { P.soft(0.05, () => P.fill(oval([bx, y(nk + 0.12)], 0.32 * k, 0.1), alpha(top.fold, 0.85))); P.brush([[bx, y(nk - 0.06)], [bx + 0.008, y(nk - 0.3)], [bx, y(nk - 0.54)]], 0.014, top.fold, 0.2, 0.1); P.brush([[bx - 0.36 * k, y(nk - 0.06)], [bx - 0.24 * k, y(nk - 0.26)], [bx - 0.09 * k, y(nk - 0.38)]], 0.012, top.fold, 0.4, 0.6); P.brush([[bx + 0.36 * k, y(nk - 0.06)], [bx + 0.24 * k, y(nk - 0.26)], [bx + 0.09 * k, y(nk - 0.38)]], 0.012, top.fold, 0.4, 0.6); }); P.line(h);
    } return; }
  if (top.kind === "cardigan" && vis(0) > -0.1) { const T = top.under!; for (const sd of [-1, 1]) { const b = X(4 * sd, B.sh), q = poly([[xo + sd * wid(0.24), y(nk + 0.02)], [b, y(nk - 0.16)], [b + sd * 0.12 * Math.max(0.4, c), y(nk - 0.31)], [xo + sd * wid(0.38), y(nk - 0.12)]]); P.fill(q, P.lin([0, y(nk)], [0, y(nk - 0.25)], [[0, S.x?.shirt ? mix(S.x.shirt, P.ink, 0.15) : "#E9CFA8"], [0.5, T]])); P.line(q, P.ink, w * 0.9); } if (S.x?.tie && vis(0) > 0) { const k = Math.max(0.4, vis(0)), q = poly([[X(0, B.sh) - 0.075 * k, y(nk - 0.13)], [X(0, B.sh) + 0.075 * k, y(nk - 0.13)], [X(0, B.sh) + 0.04 * k, y(nk - 0.25)], [X(0, B.sh) - 0.04 * k, y(nk - 0.25)]]); P.fill(q, S.x.tie); P.line(q, P.ink, w * 0.8); } return; }
  if (top.kind === "track") { const h = blob([[xo - wid(0.36), y(nk + 0.03)], [xo - wid(0.4), y(nk - 0.09)], [xo, y(nk - 0.225)], [xo + wid(0.4), y(nk - 0.09)], [xo + wid(0.36), y(nk + 0.03)]]); P.fill(h, lin(0.3)); P.clip(h, () => { P.line(poly(smooth([[xo - wid(0.4), y(nk - 0.05)], [xo, y(nk - 0.185)], [xo + wid(0.4), y(nk - 0.05)]]), false), top.stripe!, 0.024); P.soft(0.03, () => P.fill(oval([xo, y(nk + 0.05)], 0.25, 0.06), alpha(top.fold, 0.8))); }); P.line(h); if (vis(0) > 0.1) P.line(poly([[X(0, B.sh), y(nk - 0.13)], [X(0, B.sh, 0.8), y(nk)]], false), P.ink, w * 0.7); }
  else { const h = blob([[xo - wid(0.33), y(nk + 0.02)], [xo - wid(0.35), y(nk - 0.09)], [xo, y(nk - 0.205)], [xo + wid(0.35), y(nk - 0.09)], [xo + wid(0.33), y(nk + 0.02)]]); P.fill(h, lin(0.25)); P.clip(h, () => { P.soft(0.03, () => P.fill(oval([xo, y(nk + 0.05)], 0.2, 0.07), alpha(top.fold, 0.7))); for (let i = -9; i < 10; i++) P.line(poly([[xo + i * 0.037, y(nk - 0.24)], [xo + i * 0.03, y(nk)]], false), alpha(top.fold, 0.45), 0.007); }); P.line(h); }
  if (S.backpack) for (const sd of [-1, 1]) if (vis(36 * sd) > 0.05) { const q = poly(smooth([[X(33 * sd, B.sh, 0.95), y(nk + 0.0)], [X(37 * sd, B.sh - 0.2), y(B.sh - 0.2)], [X(46 * sd, B.sh - 0.5), y(B.sh - 0.5)], [X(75 * sd, B.sh - 0.62), y(B.sh - 0.62)]]), false); P.line(q, P.ink, 0.105); P.line(q, S.backpack, 0.07); P.line(q, mix(S.backpack, "#FFFFFF", 0.35), 0.016); }
  if (S.whistle && vis(0) > 0) { const a: P2 = [X(-30, B.sh, 0.75), y(nk - 0.02)], b: P2 = [X(30, B.sh, 0.75), y(nk - 0.02)], m: P2 = [X(-6, B.sh - 0.3) + sway * 0.04, y(B.sh - 0.36)]; for (const q of [a, b]) { P.line(poly(smooth([q, [mixN(q[0], m[0], 0.6), mixN(q[1], m[1], 0.55)], m]), false), P.ink, 0.034); P.line(poly(smooth([q, [mixN(q[0], m[0], 0.6), mixN(q[1], m[1], 0.55)], m]), false), "#FFD24A", 0.017); }
    P.at(m, 0, () => { const p = blob([[-0.06, -0.01], [-0.055, -0.085], [0.01, -0.105], [0.055, -0.06], [0.12, -0.05], [0.12, -0.01]]); P.fill(p, P.lin([0, 0], [0, -0.1], [[0, "#FFFFFF"], [1, "#9C94BC"]])); P.line(p, P.ink, w * 0.9); P.fill(circle([-0.005, -0.055], 0.02), P.ink); }); }
}
function pack(P: Pen, S: Spec, J: ReturnType<typeof joints>, hx: number, hy: number, onBack: boolean) {
  const B = S.body, { c, s } = J, col = S.backpack!, d = mix(col, P.ink, 0.45), l = mix(col, "#FFFFFF", 0.3), bx = hx - s * 0.36, hw = Math.hypot(0.4 * c, 0.2 * s), y1 = B.sh + 0.12 + hy, y0 = B.hem + 0.14 + hy;
  const b = blob([[bx - hw, y0 + 0.08], [bx - hw * 1.02, (y0 + y1) / 2], [bx - hw * 0.8, y1 - 0.02], [bx, y1 + 0.06], [bx + hw * 0.8, y1 - 0.02], [bx + hw * 1.02, (y0 + y1) / 2], [bx + hw, y0 + 0.08], [bx, y0 - 0.02]]);
  P.fill(b, P.lin([bx + P.L[0] * hw, y1], [bx - P.L[0] * hw, y0], [[0, l], [0.4, col], [1, d]]));
  if (onBack || Math.abs(s) > 0.5) P.clip(b, () => { const q = new Path2D(); q.roundRect(bx - hw * 0.62, y0 + 0.06, hw * 1.24, (y1 - y0) * 0.42, 0.06); P.fill(q, P.lin([0, y0 + 0.4], [0, y0], [[0, l], [1, col]])); P.line(q, P.ink, P.w * 0.8); P.brush([[bx - hw * 0.6, y1 - 0.16], [bx, y1 - 0.1], [bx + hw * 0.6, y1 - 0.16]], 0.014, P.ink, 0.1, 0.1); const z = oval([bx + hw * 0.25, y0 + 0.38], 0.015, 0.04); P.fill(z, "#FFD24A"); P.line(z, P.ink, P.w * 0.5); });
  P.line(b);
}
/** cardboard sign on a string, hung from the neck */
function sign(P: Pen, S: Spec, J: ReturnType<typeof joints>, hx: number, hy: number) {
  if (J.c < 0.2) return; const y0 = S.body.sh + hy, w = P.w, k = J.c, x0 = hx + J.s * 0.3;
  for (const sd of [-1, 1]) { const q = poly([[x0 + sd * 0.3 * k, y0 - 0.12], [hx + sd * 0.3, y0 + 0.17]], false); P.line(q, P.ink, 0.03); P.line(q, "#E3C08A", 0.014); }
  P.at([x0, y0 - 0.36], rad(-2.5), () => drawProp(P, "sign", S.sign, P.L, J.yaw));
}
