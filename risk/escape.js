// No Risk No Freedom — the escape: RISK door, the leap, landing, parkour, button, stairs, bridge, door of light
// ---------------------------------------------------------------- poses
const KNEEL_LAND = P({ lean: 32, neck: 12, lt: 92, lk: 92, rt: -6, rk: 86, lsa: -45, rsa: 50, lea: 25, rea: 10, lab: 28, rab: 12, ground: 2 });
const CROUCH = P({ lean: 30, neck: -10, lt: 62, lk: 105, rt: 50, rk: 100, lsa: -35, rsa: -35, lea: 25, rea: 25, lab: 10, rab: 10 });
const FALLP = P({ lean: -8, neck: -10, lt: 30, lk: 45, rt: -15, rk: 35, lsa: 165, rsa: 150, lea: 20, rea: 30, lab: 20, rab: 25, ground: 0 });
function jumpPose(k) {
  const s = Math.sin(k * Math.PI);
  return P({ lean: 18 + 8 * s, neck: -6, lt: 20 + 70 * s, lk: 30 + 80 * s, rt: -30 + 90 * s, rk: 20 + 90 * s, lsa: lerp(-50, 140, easeOut(k)) - 40 * k * k, rsa: lerp(-40, 120, easeOut(k)) - 30 * k * k, lea: 20, rea: 25, lab: 12, rab: 12 });
}
const HANG = P({ lean: 0, neck: 8, lt: 8, lk: 14, rt: -10, rk: 24, lsa: 178, rsa: 178, lea: 4, rea: 4, lab: 10, rab: 10, ground: 0 });
// ---------------------------------------------------------------- RISK door scene (local coordinates: wall at z = 6)
const RD = { z: 6, hw: 0.55, h: 2.1 };
function neonText(txt, o, ex, ey, size, col, a = 1, flick = 1) {
  // o: origin (center) 3D, ex/ey: unit vectors along text x / y (y up)
  const c = proj(o[0], o[1], o[2]), px = proj(o[0] + ex[0], o[1] + ex[1], o[2] + ex[2]), py = proj(o[0] + ey[0], o[1] + ey[1], o[2] + ey[2]);
  if (!c || !px || !py) return;
  ctx.save(); ctx.transform((px[0] - c[0]) / 100, (px[1] - c[1]) / 100, -(py[0] - c[0]) / 100, -(py[1] - c[1]) / 100, c[0], c[1]);
  ctx.font = `800 ${size * 100}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.globalAlpha = a * flick;
  ctx.shadowColor = rgba(col, 1); ctx.shadowBlur = 40;
  ctx.strokeStyle = rgba(col, 0.9); ctx.lineWidth = size * 100 * 0.16; ctx.strokeText(txt, 0, 0);
  ctx.shadowBlur = 12; ctx.strokeStyle = rgba(mix(col, [255, 255, 255], 0.75), 1); ctx.lineWidth = size * 100 * 0.06; ctx.strokeText(txt, 0, 0);
  ctx.restore(); ctx.globalAlpha = 1;
}
function hazardFrame(x0, x1, y1, z, w) {
  // yellow/black stripes around a door opening on plane z (facing -z)
  const parts = [[x0 - w, 0, x0, y1 + w], [x1, 0, x1 + w, y1 + w], [x0 - w, y1, x1 + w, y1 + w]];
  for (const [a, b, c, d] of parts) {
    fillPoly([[a, b, z], [c, b, z], [c, d, z], [a, d, z]], '#e8b31c');
    ctx.save(); const s = clipPoly([[a, b, z], [c, b, z], [c, d, z], [a, d, z]]); if (s.length < 3) { ctx.restore(); continue; } pathPts(s, true); ctx.clip();
    for (let k = -30; k < 30; k++) { const u = k * 0.16; fillPoly([[u, -0.2, z - 0.001], [u + 0.08, -0.2, z - 0.001], [u + 0.08 + 3, 2.8, z - 0.001], [u + 3, 2.8, z - 0.001]], '#15151a'); }
    ctx.restore();
  }
}
function riskHero(t) {
  const z0 = 3.4, z1 = RD.z - 0.3, ta = 21.9, tb = 24.0;
  let x = lerp(-0.45, 0, ease(seg(t, ta, tb))), z = lerp(z0, z1, seg(t, ta, tb)), h = 90, pose = walkPose((t - ta) * 1.75);
  const spec = { x, z, h, pose, col: SILVER, noLod: 1 };
  if (t > tb) {
    const k = ease(seg(t, tb, 24.3));
    spec.pose = blend(walkPose((tb - ta) * 1.75), P({ lean: 10, neck: 0, lt: 10, rt: -14, lk: 5, rk: 10, rsa: 75, rea: 10, lsa: 5, lea: 12, lab: 6, rab: 8 }), k);
    if (t > 24.35) { const w = t - 24.35; spec.z = z1 + w * 1.4; spec.pose = walkPose(w * 1.75 + 0.3); spec.dark = clamp((spec.z - RD.z) / 0.6); }
  }
  return spec;
}
function renderRisk(t) {
  FOG.col = [40, 44, 58]; FOG.dens = 0.034;
  const cam = t < 23.5 ? lookK(t, 21.9, 23.5, [-1.35, 1.6, -1.3], [-1.0, 1.6, -0.4], [0.0, 1.55, 6], [0.0, 1.55, 6], 50, 48, x => x)
    : lookK(t, 23.5, 25.0, [-0.8, 1.6, -0.3], [-0.25, 1.5, 2.4], [0.0, 1.55, 6], [0.0, 1.4, 6], 48, 46);
  setCam(cam);
  ctx.fillStyle = '#05060a'; ctx.fillRect(0, 0, W, H);
  // floor + ceiling
  fillPoly([[-12, 0, -2], [12, 0, -2], [12, 0, RD.z], [-12, 0, RD.z]], '#262833');
  fillPoly([[-12, 4.4, -2], [12, 4.4, -2], [12, 4.4, RD.z], [-12, 4.4, RD.z]], '#08090d');
  drawLamp(-1.2, 4.38, 3.0, 0.3); drawLamp(1.8, 4.38, 4.5, 0.3);
  // wall
  fillPoly([[-12, 0, RD.z], [12, 0, RD.z], [12, 4.4, RD.z], [-12, 4.4, RD.z]], '#2d303b');
  for (let x = -12; x < 12; x += 1.25) line3([x, 0, RD.z - 0.005], [x, 4.4, RD.z - 0.005], 'rgba(20,22,28,0.6)', 1);
  // conduits + duct
  drawBox(-12, 3.42, RD.z - 0.12, 12, 3.5, RD.z - 0.04, [70, 74, 88], { top: 1.4 });
  drawBox(-12, 3.62, RD.z - 0.12, 12, 3.7, RD.z - 0.04, [70, 74, 88], { top: 1.4 });
  drawBox(1.25, 2.4, RD.z - 0.35, 1.6, 4.4, RD.z - 0.02, [58, 61, 74], { side: 0.8, edge: 'rgba(110,115,135,0.5)' });
  // doorway: dark interior or door leaf
  const open = ease(seg(t, 24.1, 24.5));
  fillPoly([[-RD.hw, 0, RD.z], [RD.hw, 0, RD.z], [RD.hw, RD.h, RD.z], [-RD.hw, RD.h, RD.z]], '#020203');
  const ang = open * 100 * DEG, hx = -RD.hw, L = RD.hw * 2;
  const ex = hx + Math.cos(ang) * L, ez = RD.z + Math.sin(ang) * L;
  const leaf = [[hx, 0, RD.z], [ex, 0, ez], [ex, RD.h, ez], [hx, RD.h, RD.z]];
  const ls = fillPoly(leaf, rgb(mix([96, 100, 116], [40, 30, 34], open)));
  if (ls) { pathPts(ls, true); ctx.strokeStyle = 'rgba(20,20,26,0.9)'; ctx.lineWidth = 2; ctx.stroke(); }
  if (open < 0.5) { line3([hx + 0.25 * Math.cos(ang), 1.05, RD.z + 0.25 * Math.sin(ang) - 0.03], [hx + 0.95 * Math.cos(ang), 1.05, RD.z + 0.95 * Math.sin(ang) - 0.03], 'rgba(220,224,236,0.9)', 3); for (const [u, v] of [[0.12, 0.2], [0.98, 0.2], [0.12, 1.9], [0.98, 1.9]]) { const q = proj(hx + u * Math.cos(ang), v, RD.z + u * Math.sin(ang) - 0.01); if (q) { ctx.beginPath(); ctx.arc(q[0], q[1], 2, 0, 7); ctx.fillStyle = '#9aa0b2'; ctx.fill(); } } }
  hazardFrame(-RD.hw, RD.hw, RD.h, RD.z - 0.01, 0.13);
  // sign
  const flick = t < 22.3 ? (Math.sin(t * 90) > 0.2 ? 1 : 0.35) : 1;
  drawBox(-0.92, 2.42, RD.z - 0.12, 0.92, 3.1, RD.z - 0.01, [24, 18, 20], { front: 1, top: 1.4, edge: 'rgba(80,40,40,0.6)' });
  neonText('RISK', [0, 2.76, RD.z - 0.125], [1, 0, 0], [0, 1, 0], 0.42, [255, 46, 56], 1, flick);
  // red glow on wall + floor
  additive(() => {
    const p = proj(0, 2.76, RD.z - 0.2), sc = C.f / p[2];
    glow(GLOW_R, p[0], p[1], sc * 2.2, 0.55 * flick);
    const f = proj(0, 0.01, RD.z - 1.0); if (f) { ctx.save(); ctx.translate(f[0], f[1]); ctx.scale(1, 0.3); glow(GLOW_R, 0, 0, sc * 2.6, 0.35 * flick); ctx.restore(); }
  });
  // coworker cranking at a machine on the left, head turning to watch
  const m = { x: -1.55, z: 2.2, ph: 0.3, id: 999 };
  drawMachine(m, t);
  const cw = workerAt(m, t); cw.pose = Object.assign({}, cw.pose, { neck: 14 }); cw.coinR = 1;
  const others = [];
  for (let j = 0; j < 4; j++) { const mm = { x: -3.4, z: 1.2 + j * 1.9, ph: hash(j * 3.3), id: 900 + j }; others.push(mm); }
  for (const mm of others.reverse()) { drawMachine(mm, t); drawFactoryPipe(mm, t); drawFigures([workerAt(mm, t)]); }
  drawFactoryPipe(m, t);
  const hs = riskHero(t);
  const figs = [cw];
  if (hs.dark === undefined || hs.dark < 1) figs.push(hs);
  drawFigures(figs.sort((a, b) => b.z - a.z));
  if (hs.dark > 0) { /* hero swallowed by the dark doorway */ }
  if (open > 0.2) { // darkness overlay inside the doorway over the hero
    const s = clipPoly([[-RD.hw, 0, RD.z + 0.02], [RD.hw, 0, RD.z + 0.02], [RD.hw, RD.h, RD.z + 0.02], [-RD.hw, RD.h, RD.z + 0.02]]);
    if (s.length > 2 && hs.dark > 0) { pathPts(s, true); ctx.fillStyle = `rgba(2,2,3,${0.75 * hs.dark})`; ctx.fill(); }
  }
}
// ---------------------------------------------------------------- exterior: the leap (facade plane x = 0, facing +x)
function leapHero(t) {
  const sp = { col: WHITE, white: 1, glow: 0.4, noLod: 1, noShadow: 1, h: 0, z: 0 };
  if (t < 25.6) { const w = t - 25.0; sp.x = lerp(-0.6, 0.12, ease(seg(t, 25.0, 25.6))); sp.y = 0; sp.pose = blend(walkPose(w * 1.6), STAND, seg(t, 25.4, 25.6)); return sp; }
  if (t < 26.3) { sp.x = 0.12; sp.y = 0; const k = ease(seg(t, 25.6, 25.9)), c = ease(seg(t, 26.0, 26.3)); sp.pose = blend(blend(STAND, P(Object.assign({}, STAND, { neck: 42, lean: 10 })), k), CROUCH, c); return sp; }
  const tau = t - 26.3;
  sp.x = 0.12 + 1.9 * tau; sp.y = 2.4 * tau - 4.9 * tau * tau;
  sp.pose = blend(jumpPose(clamp(tau / 0.5)), FALLP, seg(tau, 0.35, 0.8));
  if (tau > 0.35) { sp.pose = Object.assign({}, sp.pose, { ground: 0 }); sp.y += 0.9; }
  sp.noShadow = 1;
  return sp;
}
function renderLeap(t) {
  FOG.col = [8, 9, 14]; FOG.dens = 0.02;
  const hs = leapHero(t);
  let cam;
  if (t < 26.3) cam = lookK(t, 25.0, 26.3, [5.2, 0.1, -3.6], [4.7, 0.2, -3.2], [0.2, 0.75, 0.1], [0.35, 0.7, 0.1], 50, 48, x => x);
  else { const k = seg(t, 26.3, 27.6); const hy = Math.min(0.7, hs.y + 0.4); cam = look(4.7 + 0.5 * k, 0.2 - 2.6 * ease(k), -3.2, 0.35 + hs.x * 0.5, lerp(0.7, hy, ease(seg(t, 26.4, 27.0))), 0.1, 48 + 6 * k); }
  setCam(cam);
  ctx.fillStyle = '#030305'; ctx.fillRect(0, 0, W, H);
  // faint dust in the void
  for (let k = 0; k < 60; k++) { const x = hash(k) * 14 - 2, y = hash(k * 2.1) * 30 - 24, z = hash(k * 3.3) * 14 - 7; const q = proj(x, y + Math.sin(t * 0.3 + k) * 0.1, z); if (q) { ctx.fillStyle = 'rgba(160,170,210,0.35)'; ctx.fillRect(q[0], q[1], 1.2, 1.2); } }
  // facade
  fillPoly([[0, -60, -40], [0, -60, 40], [0, 30, 40], [0, 30, -40]], '#16171d');
  for (let z = -40; z <= 40; z += 1.6) line3([0.001, -60, z], [0.001, 30, z], 'rgba(40,42,52,0.6)', 1);
  for (let y = -60; y <= 30; y += 4.4) line3([0.002, y, -40], [0.002, y, 40], 'rgba(36,38,48,0.7)', 1.5);
  // opening with the lit factory inside
  const op = [[0.003, 0, -RD.hw], [0.003, 0, RD.hw], [0.003, RD.h, RD.hw], [0.003, RD.h, -RD.hw]];
  const s = clipPoly(op);
  if (s.length > 2) {
    pathPts(s, true); const c = proj(0, 1.0, 0); const gg = ctx.createRadialGradient(c[0], c[1], 5, c[0], c[1], C.f / c[2] * 1.6); gg.addColorStop(0, '#b9c0d6'); gg.addColorStop(1, '#5d6377'); ctx.fillStyle = gg; ctx.fill();
    ctx.save(); pathPts(s, true); ctx.clip();
    for (let k = 0; k < 14; k++) { const zz = -0.5 + hash(k * 1.7), yy = 0.05; const q = proj(-2 - hash(k * 2.9) * 5, yy, zz * 1.2), q2 = proj(-2 - hash(k * 2.9) * 5, yy + 1.1, zz * 1.2); if (q && q2) { ctx.strokeStyle = 'rgba(50,54,70,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q2[0], q2[1]); ctx.stroke(); ctx.beginPath(); ctx.arc(q2[0], q2[1] - 3, 3, 0, 7); ctx.fillStyle = 'rgba(50,54,70,0.8)'; ctx.fill(); } }
    for (let k = 0; k < 30; k++) { const q = proj(-3 - hash(k * 1.3) * 6, 1.5 + hash(k * 2.3) * 2.5, -0.6 + hash(k * 3.1) * 1.2); if (q) { ctx.fillStyle = 'rgba(255,205,70,0.9)'; ctx.fillRect(q[0], q[1], 2, 2); } }
    ctx.restore();
  }
  // door leaf swung outward + mat
  const ang = 115 * DEG, L = RD.hw * 2;
  const lz = RD.hw - Math.cos(ang) * L * -1, lx = Math.sin(ang) * L;
  const leaf = [[0, 0, RD.hw], [lx, 0, RD.hw + Math.abs(Math.cos(ang)) * L], [lx, RD.h, RD.hw + Math.abs(Math.cos(ang)) * L], [0, RD.h, RD.hw]];
  drawBox(0, -0.12, -0.6, 0.32, 0, 0.6, [70, 26, 30], { top: 1.3, front: 0.8, side: 0.7 });
  // light beam: opening extruded along the beam direction
  additive(() => {
    const dir = [1, -0.5, 0.12], Lb = 7.5, corners = [[0, 0, -RD.hw], [0, 0, RD.hw], [0, RD.h, RD.hw], [0, RD.h, -RD.hw]];
    const pts = []; for (const c of corners) { const a = proj(c[0], c[1], c[2]), b = proj(c[0] + dir[0] * Lb, c[1] + dir[1] * Lb, c[2] + dir[2] * Lb); if (a) pts.push(a); if (b) pts.push(b); }
    const hull = convexHull(pts); if (hull.length < 3) return;
    const o = proj(0.05, 1.0, 0), e = proj(dir[0] * Lb, 1.0 + dir[1] * Lb, dir[2] * Lb); if (!o || !e) return;
    const g = ctx.createLinearGradient(o[0], o[1], e[0], e[1]); g.addColorStop(0, 'rgba(205,215,245,0.26)'); g.addColorStop(1, 'rgba(205,215,245,0)');
    pathPts(hull, true); ctx.fillStyle = g; ctx.fill();
  });
  const lf = fillPoly(leaf, '#8d93a8'); if (lf) { pathPts(lf, true); ctx.strokeStyle = 'rgba(30,30,40,0.9)'; ctx.lineWidth = 2; ctx.stroke(); }
  drawFigures([hs]);
}
// ---------------------------------------------------------------- void world
const VOID_COL = [6, 6, 10];
const PL = [
  { x0: -1.2, x1: 1.2, top: 0, z0: -0.9, z1: 0.9, id: 'A' },
  { x0: 1.5, x1: 2.1, top: 0.4, z0: -0.55, z1: 0.55 },
  { x0: 2.1, x1: 2.7, top: 0.8, z0: -0.55, z1: 0.55 },
  { x0: 2.7, x1: 3.45, top: 1.2, z0: -0.55, z1: 0.55, candle: [3.25, -0.3] },
  { x0: 4.55, x1: 5.35, top: 1.6, z0: -0.5, z1: 0.5 },
  { x0: 6.25, x1: 6.95, top: 2.4, z0: -0.45, z1: 0.45 },
  { x0: 7.95, x1: 8.75, top: 2.0, z0: -0.5, z1: 0.5, fall: 33.85 },
  { x0: 9.95, x1: 10.75, top: 3.0, z0: -0.5, z1: 0.5 },
  { x0: 11.15, x1: 11.85, top: 3.6, z0: -0.45, z1: 0.45 },
  { x0: 12.5, x1: 15.5, top: 5.0, z0: -1.0, z1: 1.0, id: 'H' },
  { x0: 25.6, x1: 29.0, top: 7.0, z0: -1.0, z1: 1.0, id: 'D' },
  // distant blocks for depth
  { x0: -4, x1: -2.8, top: -1.5, z0: 4, z1: 5.2, far: 1 }, { x0: 5, x1: 6.5, top: 4.5, z0: 6, z1: 7.5, far: 1 }, { x0: 9, x1: 10, top: -2, z0: 3.5, z1: 4.5, far: 1 },
  { x0: 15, x1: 16.5, top: 2.5, z0: 7, z1: 8.5, far: 1 }, { x0: 20, x1: 21.5, top: 9.5, z0: 8, z1: 9.5, far: 1 }, { x0: 23, x1: 24, top: 4, z0: 4, z1: 5, far: 1 },
  { x0: 1, x1: 2.2, top: 6, z0: 9, z1: 10.2, far: 1 }, { x0: 30, x1: 31.5, top: 6, z0: 5, z1: 6.5, far: 1 },
];
const STEPS = []; for (let k = 0; k < 5; k++) STEPS.push({ x0: 15.5 + 0.5 * k, x1: 16.0 + 0.5 * k, top: 5.4 + 0.4 * k, z0: -0.55, z1: 0.55, t0: 39.85 + k * 0.16 });
const BRIDGE = []; for (let k = 0; k < 16; k++) BRIDGE.push({ x0: 18.0 + 0.5 * k, x1: 18.5 + 0.5 * k, top: 7.0, z0: -0.32, z1: 0.32, k });
const PED = { x: 14.1, z: 0, top: 5.0 };
const DOORX = 27.6;
// hero track: segments {a,b,type,...}; x/y = feet position
const TRK = [];
function seg_(a, b, type, o) { TRK.push(Object.assign({ a, b, type }, o)); }
(function buildTrack() {
  seg_(27.6, T_LAND, 'drop', { x: 0, y0: 4.2, y1: 0 });
  seg_(T_LAND, 28.95, 'kneel', { x: 0 });
  seg_(28.95, 29.5, 'rise', { x: 0 });
  seg_(29.5, 29.75, 'run', { x0: 0, x1: 1.25, y: 0 });
  seg_(29.75, G(1), 'hop', { x0: 1.25, y0: 0, x1: 1.8, y1: 0.4, hgt: 0.25 });
  seg_(G(1), G(1) + 0.31, 'hop', { x0: 1.8, y0: 0.4, x1: 2.4, y1: 0.8, hgt: 0.25 });
  seg_(G(1) + 0.31, G(3) - 0.3, 'hop', { x0: 2.4, y0: 0.8, x1: 3.0, y1: 1.2, hgt: 0.25 });
  seg_(G(3) - 0.3, G(3) + 0.12, 'run', { x0: 3.0, x1: 3.35, y: 1.2 });
  seg_(G(3) + 0.12, G(4), 'jump', { x0: 3.35, y0: 1.2, x1: 4.85, y1: 1.6, hgt: 0.55 });
  seg_(G(4), G(4) + 0.2, 'run', { x0: 4.85, x1: 5.25, y: 1.6 });
  seg_(G(4) + 0.2, G(5), 'jump', { x0: 5.25, y0: 1.6, x1: 6.5, y1: 2.4, hgt: 0.45 });
  seg_(G(5), G(5) + 0.18, 'run', { x0: 6.5, x1: 6.85, y: 2.4 });
  seg_(G(5) + 0.18, G(6), 'jump', { x0: 6.85, y0: 2.4, x1: 8.2, y1: 2.0, hgt: 0.4 });
  seg_(G(6), G(7) - 0.4, 'run', { x0: 8.2, x1: 8.65, y: 2.0 });
  seg_(G(7) - 0.4, G(8), 'jump', { x0: 8.65, y0: 2.0, x1: 10.25, y1: 3.0, hgt: 0.55 });
  seg_(G(8), G(9) + 0.15, 'run', { x0: 10.25, x1: 10.7, y: 3.0 });
  seg_(G(9) + 0.15, G(10), 'jump', { x0: 10.7, y0: 3.0, x1: 11.35, y1: 3.6, hgt: 0.4 });
  seg_(G(10), G(11) + 0.3, 'look', { x: 11.35, y: 3.6 });
  seg_(G(11) + 0.3, G(12), 'run', { x0: 11.35, x1: 11.8, y: 3.6 });
  seg_(G(12), G(14), 'leap', { x0: 11.8, y0: 3.6 });
  seg_(G(14), 38.55, 'hang', {});
  seg_(38.55, 39.15, 'pull', {});
  seg_(39.15, 39.62, 'walk', { x0: 12.75, x1: 13.72, y: 5.0 });
  seg_(39.62, 40.45, 'press', { x: 13.72, y: 5.0 });
  seg_(40.45, 41.0, 'run', { x0: 13.72, x1: 15.25, y: 5.0, k: 0.6 });
  for (let k = 0; k < 5; k++) seg_(41.0 + k * 0.305, 41.305 + k * 0.305, 'hop', { x0: k ? 15.75 + 0.5 * (k - 1) : 15.25, y0: k ? 5.4 + 0.4 * (k - 1) : 5.0, x1: 15.75 + 0.5 * k, y1: 5.4 + 0.4 * k, hgt: 0.28 });
  seg_(42.525, 42.75, 'run', { x0: 17.75, x1: 18.2, y: 7.0 });
  seg_(42.75, 46.6, 'run', { x0: 18.2, x1: 27.4, y: 7.0, ease: 1 });
  seg_(46.6, 47.6, 'run', { x0: 27.4, x1: 28.6, y: 7.0 });
})();
function bridgeFallT(b) { // time the hero passes tile end + delay
  const s = TRK.find(q => q.type === 'run' && q.x0 === 18.2);
  const k = clamp((b.x1 - s.x0) / (s.x1 - s.x0)); return s.a + (s.b - s.a) * k + 0.25;
}
function leapK(t) { // flight progress with slow motion in the music break
  if (t < T_BRK) return 0.62 * seg(t, G(12), T_BRK);
  if (t < T_BRKE) return 0.62 + 0.1 * seg(t, T_BRK, T_BRKE);
  return 0.72 + 0.28 * seg(t, T_BRKE, G(14));
}
function heroVoid(t) {
  const s = TRK.find(q => t >= q.a && t < q.b) || TRK[TRK.length - 1];
  const k = clamp((t - s.a) / (s.b - s.a));
  const sp = { x: 0, y: 0, z: 0, h: 0, col: WHITE, white: 1, glow: 0.5, noLod: 1, pose: STAND };
  switch (s.type) {
    case 'drop': sp.x = s.x; { const r = 28.05 - t; sp.y = 9.0 * r + 4.9 * r * r; } sp.pose = blend(FALLP, P(Object.assign({}, CROUCH, { ground: 1 })), seg(t, 27.9, 28.05)); sp.pose.ground = t > 27.95 ? 1 : 0; if (!sp.pose.ground) sp.y += 0.9; sp.noShadow = t < 27.9; break;
    case 'kneel': sp.x = s.x; sp.pose = Object.assign({}, KNEEL_LAND, { neck: 12 - 30 * ease(seg(t, 28.4, 28.9)) }); sp.ik = { R: [s.x + 0.5, 0.02, -0.2], poleR: [0.3, 0.2, -1] }; break;
    case 'rise': sp.x = s.x; sp.pose = blend(Object.assign({}, KNEEL_LAND, { neck: -18 }), STAND, ease(k)); sp.ik = { R: [s.x + 0.5, 0.02, -0.2], poleR: [0.3, 0.2, -1], wR: 1 - ease(seg(k, 0, 0.5)) }; break;
    case 'run': { const kk = s.ease ? k : k; sp.x = lerp(s.x0, s.x1, kk); sp.y = s.y; sp.pose = runPose((t - s.a) * 2.6 + s.a, s.k ?? 1); break; }
    case 'walk': sp.x = lerp(s.x0, s.x1, k); sp.y = s.y; sp.pose = walkPose((t - s.a) * 1.8); break;
    case 'hop': case 'jump': {
      sp.x = lerp(s.x0, s.x1, k); sp.y = lerp(s.y0, s.y1, k) + s.hgt * 4 * k * (1 - k) + (s.type === 'jump' ? Math.max(0, s.y1 - s.y0) * 0 : 0);
      sp.pose = s.type === 'jump' ? jumpPose(k) : blend(runPose(k * 0.5 + 0.25, 0.8), jumpPose(k), 0.4);
      break;
    }
    case 'look': sp.x = s.x; sp.y = s.y; sp.pose = blend(STAND, P(Object.assign({}, STAND, { neck: -32, lean: -6 })), ease(seg(t, s.a + 0.1, s.a + 0.5))); break;
    case 'leap': {
      const q = leapK(t); sp.x = lerp(s.x0, 12.28, q); sp.y = lerp(s.y0 + 0.92, 4.05, q) + 0.75 * Math.sin(q * Math.PI);
      sp.pose = Object.assign({}, blend(jumpPose(Math.min(1, q * 1.6)), HANG, ease(seg(q, 0.35, 0.85))), { ground: 0 }); sp.noShadow = 1;
      if (q > 0.85) { const w = seg(q, 0.85, 1); sp.ik = { R: [12.5, 5.02, -0.16], L: [12.5, 5.02, 0.16], poleR: [-1, 0, 0], poleL: [-1, 0, 0], wR: w, wL: w }; }
      break;
    }
    case 'hang': { sp.x = 12.28 + 0.03 * Math.sin((t - s.a) * 6) * Math.exp(-(t - s.a) * 3); sp.y = 4.05; sp.pose = HANG; sp.ik = { R: [12.5, 5.02, -0.16], L: [12.5, 5.02, 0.16], poleR: [-1, 0, 0], poleL: [-1, 0, 0] }; sp.noShadow = 1; break; }
    case 'pull': {
      const a = ease(seg(k, 0, 0.55)), b = ease(seg(k, 0.45, 1));
      sp.x = lerp(12.28, 12.75, b); sp.y = lerp(4.05, 5.0 + 0.0, a); sp.pose = blend(HANG, P({ lean: 40, neck: 0, lt: 95, lk: 120, rt: 40, rk: 90, lsa: 30, rsa: 30, lea: 20, rea: 20, ground: 0, dy: 0.15 }), a);
      if (b > 0) { sp.pose = blend(sp.pose, STAND, b); if (b > 0.4) { sp.pose = Object.assign({}, sp.pose, { ground: 1 }); sp.y = 5.0; } }
      sp.ik = { R: [12.55, 5.02, -0.16], L: [12.55, 5.02, 0.16], poleR: [-1, 0.2, 0], poleL: [-1, 0.2, 0], wR: 1 - b, wL: 1 - b };
      sp.noShadow = k < 0.5; break;
    }
    case 'press': {
      sp.x = s.x; sp.y = s.y; const r = ease(seg(t, s.a, 39.78)) * (1 - ease(seg(t, 40.05, 40.4)));
      sp.pose = blend(STAND, P(Object.assign({}, STAND, { lean: 8, neck: 10 })), r);
      sp.ik = { R: [PED.x - 0.17, PED.top + 0.72, -0.05], poleR: [0, -1, -0.5], wR: r };
      break;
    }
  }
  if (t > 46.6) sp.glow = 0.5 + 2 * seg(t, 46.6, 47);
  return sp;
}
function platY(p, t) { return p.fall && t > p.fall ? -4.9 * (t - p.fall) * (t - p.fall) : 0; }
function drawPlat(p, t, dy = 0, alpha = 1) {
  const top = p.top + dy;
  const col = p.far ? [52, 54, 72] : [86, 90, 116];
  drawBox(p.x0, top - (p.far ? 18 : 40), p.z0, p.x1, top, p.z1, col, { top: 1.75, front: 0.62, side: 0.48, grad: 0.97, gradCol: VOID_COL, edge: p.far ? null : 'rgba(170,175,210,0.35)', ew: 1 });
  if (!p.far) { // top edge highlight
    line3([p.x0, top, p.z0], [p.x1, top, p.z0], 'rgba(230,232,255,0.55)', 1.5);
  }
}
function drawCandle(x, y, z, t) {
  drawBox(x - 0.04, y, z - 0.04, x + 0.04, y + 0.16, z + 0.04, [235, 230, 215], { top: 1.1, side: 0.85 });
  const p = proj(x, y + 0.2, z); if (!p) return; const sc = C.f / p[2];
  const fl = 1 + 0.12 * Math.sin(t * 23) + 0.08 * Math.sin(t * 37);
  ctx.beginPath(); ctx.ellipse(p[0], p[1], sc * 0.018, sc * 0.04 * fl, 0, 0, 7); ctx.fillStyle = '#fff6d8'; ctx.fill();
  additive(() => { glow(GLOW_WARM, p[0], p[1], sc * 0.9 * fl, 0.75); glow(GLOW_WARM, p[0], p[1], sc * 2.6, 0.2); });
}
function drawPedestal(t) {
  const lit = seg(t, 39.78, 39.9);
  drawBox(PED.x - 0.16, PED.top, PED.z - 0.16, PED.x + 0.16, PED.top + 0.95, PED.z + 0.16, [30, 31, 40], { top: 1.5, front: 0.9, side: 0.7, edge: 'rgba(120,125,150,0.5)' });
  const c = proj(PED.x - 0.161, PED.top + 0.72, PED.z); if (!c) return; const sc = C.f / c[2];
  const col = lit > 0 ? `rgba(255,${210 - 20 * lit},${120 - 80 * lit},1)` : 'rgba(210,214,230,0.9)';
  ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(0.55, 1); ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, sc * 0.014); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 0, sc * 0.055, -Math.PI * 0.32, Math.PI * 1.32); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -sc * 0.07); ctx.lineTo(0, -sc * 0.01); ctx.stroke(); ctx.restore();
  if (lit > 0) additive(() => { const pulse = Math.exp(-(t - 39.78) * 2.5); glow(GLOW_G, c[0], c[1], sc * (0.5 + 2.5 * pulse), 0.9); glow(GLOW_W, c[0], c[1], sc * 4 * pulse, 0.5 * pulse); });
}
function drawLightDoor(t, a = 1) {
  const x = DOORX, y0 = 7.0, hw = 0.62, hh = 1.9;
  const pts = [[x, y0, -hw]]; for (let i = 0; i <= 16; i++) { const an = Math.PI * i / 16; pts.push([x, y0 + hh + Math.sin(an) * hw, -hw * Math.cos(an)]); } pts.push([x, y0, hw]);
  const s = clipPoly(pts); if (s.length < 3) return;
  const c = proj(x, y0 + 1.3, 0); if (!c) return; const sc = C.f / c[2];
  additive(() => { glow(GLOW_WARM, c[0], c[1], sc * 6, 0.45 * a); glow(GLOW_W, c[0], c[1], sc * 2.5, 0.5 * a); });
  pathPts(s, true); ctx.fillStyle = `rgba(255,250,235,${a})`; ctx.fill();
  ctx.save(); ctx.shadowColor = 'rgba(255,240,200,1)'; ctx.shadowBlur = 30; pathPts(s, true); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
}
function voidCam(t, hs) {
  const hx = hs.x, hy = hs.y;
  if (t < 29.5) return lookK(t, 27.6, 29.5, [2.3, 1.7, -4.4], [2.0, 1.4, -3.9], [0, 0.6, 0], [0.2, 0.75, 0], 46, 44, x => x);
  if (t < G(3)) return lookK(t, 29.5, G(3), [0.6, 1.2, -5.0], [1.6, 1.8, -5.4], [1.5, 1.0, 0], [2.7, 1.5, 0], 48, 48, x => x);
  if (t < G(7)) { const k = seg(t, G(3), G(7)); const cx = lerp(3.3, 8.6, k); return look(cx - 0.4, lerp(2.3, 3.2, k), -6.4, cx + 0.9, lerp(1.4, 2.1, k), 0, 50); }
  if (t < G(10)) { const k = seg(t, G(7), G(10)); return look(lerp(7.8, 9.8, k), 5.4, -9.4, lerp(9.2, 10.8, k), 2.4, 0, 48); }
  if (t < G(12)) return lookK(t, G(10), G(12), [10.2, 2.6, -3.9], [10.5, 2.5, -3.6], [12.2, 4.4, 0], [12.3, 4.6, 0], 56, 56, x => x);
  if (t < 38.55) return lookK(t, G(12), 38.55, [11.3, 4.5, -4.6], [11.8, 4.8, -4.1], [12.1, 4.4, 0], [12.35, 4.6, 0], 50, 48, x => 1 - Math.pow(1 - x, 2));
  if (t < 40.45) return lookK(t, 38.55, 40.45, [15.9, 6.8, -4.6], [16.3, 6.9, -4.3], [13.5, 5.6, 0], [14.4, 5.8, 0], 50, 50, x => x);
  if (t < 42.6) return lookK(t, 40.45, 42.6, [13.9, 6.6, -5.6], [15.2, 7.9, -5.6], [15.0, 5.9, 0], [17.6, 7.4, 0], 52, 52);
  if (t < 45.0) return look(hx - 4.0, hy + 2.0, -3.0, hx + 2.2, hy + 0.7, 0.2, 52);
  const k = seg(t, 45.0, T_WHITE);
  return look(hx - 3.0 + 0.6 * k, hy + 1.7 - 0.4 * k, -1.2 + 0.4 * k, DOORX, 8.2, 0, 52 - 8 * k);
}
function renderVoid(t) {
  FOG.col = VOID_COL; FOG.dens = 0.035;
  const hs = heroVoid(t);
  const cam = voidCam(t, hs);
  for (const [t0, a] of [[T_LAND, 0.12], [G(14), 0.06], [39.78, 0.05]]) { const s = shake(t, t0, a, 0.5); cam.x += s[0]; cam.y += s[1]; cam.roll = (cam.roll || 0) + s[2] * 20; }
  setCam(cam);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b0b12'); g.addColorStop(0.5, '#07070b'); g.addColorStop(1, '#030304'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // dust specks
  for (let k = 0; k < 90; k++) { const x = hash(k) * 40 - 6, y = hash(k * 2.1) * 20 - 6, z = hash(k * 3.3) * 14 - 3; const q = proj(x, y + Math.sin(t * 0.4 + k) * 0.15, z); if (q) { const a = 0.25 + 0.25 * Math.sin(t * 2 + k); ctx.fillStyle = `rgba(170,180,220,${a})`; ctx.fillRect(q[0], q[1], 1.3, 1.3); } }
  if (t > 41) drawLightDoor(t, clamp(seg(t, 39.9, 40.6)));
  // collect drawables sorted by distance
  const items = [];
  for (const p of PL) items.push({ d: dist3((p.x0 + p.x1) / 2, p.top, (p.z0 + p.z1) / 2) + (p.far ? 100 : 0), f: () => { drawPlat(p, t, platY(p, t)); if (p.candle) drawCandle(p.candle[0], p.top, p.candle[1], t); if (p.id === 'H') drawPedestal(t); } });
  for (const st of STEPS) { const k = easeOut3(seg(t, st.t0, st.t0 + 0.35)); if (k <= 0) continue; items.push({ d: dist3((st.x0 + st.x1) / 2, st.top, 0), f: () => { drawPlat(st, t, -0.8 * (1 - k)); if (k < 1) additive(() => { const p = proj((st.x0 + st.x1) / 2, st.top, 0); if (p) glow(GLOW_G, p[0], p[1], C.f / p[2] * 0.9, 0.8 * (1 - k)); }); } }); }
  for (const b of BRIDGE) { const tf = bridgeFallT(b), q = Math.max(0, t - tf); if (q > 2.5) continue; items.push({ d: dist3((b.x0 + b.x1) / 2, b.top, 0), f: () => { drawPlat(Object.assign({}, b, { x0: b.x0 + 0.02, x1: b.x1 - 0.02 }), t, -4.9 * q * q - 0.0); } }); }
  items.sort((a, b) => b.d - a.d);
  for (const it of items) it.f();
  if (t >= 28.6 || t < T_LAND) { /* landing ring below */ }
  // landing shockwave
  if (t >= T_LAND && t < T_LAND + 0.9) {
    const k = (t - T_LAND) / 0.9, r = 0.3 + 2.4 * easeOut3(k);
    const rr = ring3([0, 0.03, 0], [1, 0, 0], [0, 0, 1], r, 48);
    if (rr) additive(() => { pathPts(rr, true); ctx.strokeStyle = `rgba(230,235,255,${0.9 * (1 - k)})`; ctx.lineWidth = 6 * (1 - k) + 1; ctx.stroke(); const r2 = ring3([0, 0.03, 0], [1, 0, 0], [0, 0, 1], r * 0.7, 48); pathPts(r2, true); ctx.lineWidth = 2; ctx.stroke(); });
    for (let i = 0; i < 26; i++) { const an = hash(i) * 6.28, sp = 1.2 + hash(i * 3) * 2.5, q = t - T_LAND; const x = Math.cos(an) * sp * q, z = Math.sin(an) * sp * q * 0.6, y = 0.05 + (1.5 + hash(i * 7)) * q - 4.9 * q * q; if (y < 0) continue; const p = proj(x, y, z); if (p) { ctx.fillStyle = `rgba(220,225,245,${0.8 * (1 - k)})`; ctx.fillRect(p[0], p[1], 2.2, 2.2); } }
  }
  drawFigures([Object.assign({}, hs, { sy: (() => { for (const p of PL) if (hs.x >= p.x0 && hs.x <= p.x1 && !p.far) return p.top + platY(p, t); for (const st of STEPS) if (hs.x >= st.x0 && hs.x <= st.x1) return st.top; return hs.x > 17.9 && hs.x < 26 ? 7.0 : -99; })() })].filter(a => a.sy > -50 || (a.noShadow = 1)));
  // button gold burst light
  if (t > 39.78 && t < 41.2) additive(() => { const p = proj(PED.x, PED.top + 0.7, 0); if (p) glow(GLOW_G, p[0], p[1], C.f / p[2] * 3.5, 0.35 * (1 - seg(t, 39.8, 41.2))); });
  // white-out into the door
  if (t > 45.9) { const k = seg(t, 45.9, T_WHITE); ctx.fillStyle = `rgba(255,252,244,${easeIn(k)})`; ctx.fillRect(0, 0, W, H); }
}

function convexHull(P_) {
  const p = P_.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (p.length < 3) return p;
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
