// world.js — the escalator shaft: many down-escalators into a red pit, light at the top
'use strict';
const TAN = Math.tan(30 * DEG), LEN = 64, SD = 0.4, SR = SD * TAN, VE = 0.9;
const NE = 11, K0 = 5, ESP = 2.1, TW = 0.5, BZ = 0.6, DH = 1.0, FALLX = 4.4, PER = 69.6;
const WALLZ = (NE - 1) / 2 * ESP + 2.6, ARCH = 8.5;
const escZ = k => (k - K0) * ESP;
const yl = x => x * TAN;                 // line through the step noses
const YB = yl(-LEN);                     // height of the bottom edge
const stepOff = t => ((VE * t) % SD + SD) % SD;
const rideY = x => x < 0 ? (x - SD / 2) * TAN : 0;   // where someone standing on a step is

// fog: dark grey haze, red near the pit, bright near the light at the top
const C_GREY = [38, 40, 48], C_RED = [120, 24, 20], C_TOP = [190, 196, 206];
FOG.dens = 0.016;
FOG.at = y => y < -24 ? mix(C_GREY, C_RED, clamp((-y - 24) / 14)) : y > -9 ? mix(C_GREY, C_TOP, clamp((y + 9) / 9) * 0.8) : C_GREY;
function shade(col, x, y, z, extra = 1) {
  const d = Math.hypot(x - C.x, y - C.y, z - C.z);
  return mix(col, FOG.at(y), Math.min(1, fogK(d) * extra));
}

// ---------------------------------------------------------------- riders
const RIDERS = [];
function initWorld() {
  let id = 0;
  const nslot = Math.round(PER / SD);
  for (let k = 0; k < NE; k++) for (let j = 0; j < nslot; j++) {
    id++;
    if (hash(id * 3.17 + k) > 0.46) continue;
    const r = hash(id * 7.3), type = r < 0.55 ? 'stand' : r < 0.85 ? 'sit' : 'rail';
    RIDERS.push({ id, k, j, x0: j * SD + SD / 2, z: escZ(k) + 0.22 + (hash(id * 1.9) - 0.5) * 0.08, type, sd: hash(id * 5.1), sc: 0.95 + hash(id * 8.3) * 0.09, tw: Infinity, cs: 1.0 });
  }
}
const riderX = (r, t) => { const q = ((r.x0 - VE * t) % PER + PER) % PER; return q - LEN - FALLX; };

const RSIT = P({ lean: 30, neck: 40, lt: 84, lk: 76, rt: 78, rk: 70, lsa: 46, rsa: 42, lea: 44, rea: 48, lab: 10, rab: 10, ground: 0, dy: 0.13 });
function riderPose(r, t) {
  const b = Math.sin(t * 1.3 + r.sd * 9) * 2;
  if (r.type === 'sit') return P(Object.assign({}, RSIT, { neck: RSIT.neck + b, lean: RSIT.lean + b * 0.4 }));
  if (r.type === 'rail') return P(Object.assign({}, STAND, { neck: 26 + r.sd * 14 + b, lean: 3, lsa: 26, lab: 52, lea: 34, rsa: 2, rab: 5, rea: 6 }));
  return P(Object.assign({}, STAND, { neck: 28 + r.sd * 18 + b, lean: 3 + r.sd * 3, lsa: 2, rsa: 2, lab: 5, rab: 5, lea: 6, rea: 6 }));
}
function runUp(ph, amp = 1, lean = 0) {
  const a = Math.sin(ph * 2 * Math.PI), c = Math.cos(ph * 2 * Math.PI);
  return P({
    lean: 8 + 16 * amp + lean, neck: -8 - lean * 0.2, lt: 28 + 44 * a * amp, rt: 28 - 44 * a * amp,
    lk: 22 + 74 * Math.max(0, c) * amp, rk: 22 + 74 * Math.max(0, -c) * amp,
    lsa: 6 - 48 * a * amp, rsa: 6 + 48 * a * amp, lea: 40 + 45 * amp, rea: 40 + 45 * amp, lab: 9, rab: 9, dy: 0.05 * Math.abs(c) * amp
  });
}
// rider spec at time t (wake-up handled by scene via r.tw)
function riderSpec(r, t) {
  let x = riderX(r, t);
  const base = { z: r.z, h: 180, scale: r.sc, white: 0, id: r.id, esc: r.k };
  if (t >= r.tw) return wokenSpec(r, t, base);
  if (x > 0.05) return null;
  if (x >= -LEN) { const y = rideY(x); return Object.assign(base, { x, y, gy: y, pose: riderPose(r, t) }); }
  const tau = (-LEN - x) / VE; if (tau > FALLX / VE) return null;
  const k = clamp(tau / 0.4);
  const y = YB - SR - 4.9 * tau * tau;
  const pose = blend(riderPose(r, t), fallPose(tau, r.sd), ease(k)); pose.ground = 0; pose.dy = 0.9 * (1 - k);
  return Object.assign(base, { x: -LEN - 0.25 - VE * 0.7 * tau, y, voidY: y - YB, pose, h: 180 + (r.sd - 0.5) * 50 * k });
}
function wokenSpec(r, t, base) {
  const tw = r.tw, tc = tw + 0.55;
  const xr = riderX(r, Math.min(t, tc));
  if (xr < -LEN) return null;
  let x = t < tc ? xr : xr + r.cs * (t - tc);
  if (x > 9) return null;
  const jolt = seg01(t, tw, tw + 0.14);
  let pose = riderPose(r, Math.min(t, tw));
  const up = P(Object.assign({}, STAND, { neck: -6 }));
  pose = blend(pose, up, ease(seg01(t, tw + 0.02, tw + 0.32)));
  pose.ground = 1; pose.dy = 0.07 * Math.sin(Math.PI * jolt);
  if (t > tc - 0.1) { const cl = x < 0 ? runUp(t * 2.0 + r.sd, 0.62) : walkPose(t * 1.6 + r.sd, 0, 22); pose = blend(pose, cl, ease(seg01(t, tc - 0.1, tc + 0.15))); }
  const h = 180 - 180 * ease(seg01(t, tw + 0.28, tc));
  const z = lerp(r.z, escZ(r.k) - 0.24, ease(seg01(t, tw + 0.4, tc + 0.3)));
  const y = x < 0 ? (t < tc ? rideY(x) : yl(x) - SR * 0.5) : 0;
  return Object.assign(base, { x, y, gy: y, z, h, pose, white: ease(seg01(t, tw + 0.06, tw + 0.34)), glow: 1, pop: seg01(t, tw, tw + 0.5) });
}
function seg01(t, a, b) { return clamp((t - a) / (b - a)); }

// ---------------------------------------------------------------- drawing helpers
function quad(a, b, c, d, col) { return fillPoly([a, b, c, d], col); }
function projPath(pts) { // polyline of 3D points, split where behind camera
  ctx.beginPath(); let pen = false;
  for (const p of pts) { const q = proj(p[0], p[1], p[2]); if (!q || q[2] < 0.15) { pen = false; continue; } if (!pen) { ctx.moveTo(q[0], q[1]); pen = true; } else ctx.lineTo(q[0], q[1]); }
}
function lightGlows(t) {
  ctx.globalCompositeOperation = 'lighter';
  const top = proj(10, 3.2, 0);
  if (top) { const s = C.f / top[2]; glow(GLOW_W, top[0], top[1], Math.max(60, s * 22), 0.9); glow(GLOW_W, top[0], top[1], Math.max(25, s * 7), 1); }
  const pit = proj(-LEN - 10, YB - 16, 0);
  if (pit) { const s = C.f / pit[2]; glow(GLOW_RED, pit[0], pit[1], s * 30, 0.95); glow(GLOW_RED, pit[0], pit[1], s * 12, 0.7); }
  ctx.globalCompositeOperation = 'source-over';
}
function drawBg(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#08080b'); g.addColorStop(1, '#040405');
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920); ctx.restore();
  lightGlows(t);
}
// tunnel rings over the whole shaft
function drawTunnel(t) {
  ctx.lineCap = 'round';
  for (let x = 6; x > -LEN - 40; x -= 4) {
    const y0 = (x < 0 ? yl(x) : 0) + DH, pts = [];
    for (let i = 0; i <= 28; i++) { const th = i / 28 * Math.PI; pts.push([x, y0 + ARCH * Math.sin(th), WALLZ * Math.cos(th)]); }
    const d = Math.hypot(x - C.x, y0 + 4 - C.y, C.z);
    const col = shade([62, 64, 74], x, y0 + 4, 0, 1.1);
    projPath(pts); ctx.strokeStyle = rgb(col); ctx.lineWidth = Math.max(0.8, C.f / Math.max(1, d) * 0.12); ctx.stroke();
    // ring lights
    ctx.globalCompositeOperation = 'lighter';
    for (const th of [Math.PI * 0.5, Math.PI * 0.22, Math.PI * 0.78]) {
      const p = proj(x, y0 + ARCH * Math.sin(th) - 0.1, WALLZ * Math.cos(th)); if (!p) continue;
      const s = C.f / p[2], lc = shade([255, 236, 210], x, y0 + 6, 0, 0.7);
      glow(GLOW_W, p[0], p[1], Math.max(2, s * 0.9), 0.32 * (1 - fogK(p[2]) * 0.6));
      ctx.fillStyle = rgba(lc, 0.9); ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(0.8, s * 0.12), 0, 7); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  // two long light strips along the arch
  ctx.globalCompositeOperation = 'lighter';
  for (const th of [Math.PI * 0.36, Math.PI * 0.64]) {
    const pts = []; for (let x = 6; x > -LEN - 30; x -= 2) pts.push([x, (x < 0 ? yl(x) : 0) + DH + ARCH * Math.sin(th) - 0.05, WALLZ * Math.cos(th)]);
    projPath(pts); ctx.strokeStyle = 'rgba(150,160,180,0.10)'; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = 'rgba(200,210,230,0.18)'; ctx.lineWidth = 1; ctx.stroke();
  }
  ctx.globalCompositeOperation = 'source-over';
}
// landing at the top with the open light
function drawLanding(t) {
  const fg = shade([30, 31, 36], 3, 0, 0, 0.8);
  quad([0, 0, -WALLZ], [14, 0, -WALLZ], [14, 0, WALLZ], [0, 0, WALLZ], rgb(fg));
  // light pouring onto the floor
  const a = proj(13, 0, -7), b = proj(13, 0, 7), c = proj(0.5, 0, 9), d = proj(0.5, 0, -9);
  if (a && b && c && d) {
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (c[0] + d[0]) / 2, (c[1] + d[1]) / 2);
    g.addColorStop(0, 'rgba(240,244,255,0.55)'); g.addColorStop(1, 'rgba(240,244,255,0)');
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }
  // the bright doorway
  const door = clipPoly([[14, 0, -6], [14, 0, 6], [14, 7, 6], [14, 7, -6]]);
  if (door.length > 2) { pathPoly(door); ctx.fillStyle = '#f4f6ff'; ctx.fill(); }
  // comb plates at the top of every escalator
  for (let k = 0; k < NE; k++) { const z = escZ(k); line3([0.02, 0.01, z - TW], [0.02, 0.01, z + TW], rgb(shade([150, 150, 160], 0, 0, z)), Math.max(1, C.f / Math.max(1, Math.hypot(C.x, C.y, z - C.z)) * 0.04)); }
}

// one escalator: steps, balustrades, its riders
function drawSteps(k, t) {
  const z = escZ(k), z0 = z - TW, z1 = z + TW, o = stepOff(t);
  // base ramp (covers far steps)
  quad([-LEN, YB - SR, z0], [0, -SR * 0.5, z0], [0, -SR * 0.5, z1], [-LEN, YB - SR, z1], rgb(shade([30, 32, 37], -LEN / 2, YB / 2, z, 0.9)));
  const steps = [];
  for (let n = Math.floor(-LEN / SD) - 1; n <= 1; n++) {
    const xn = n * SD - o; if (xn + SD < -LEN || xn > 0) continue;
    const xa = Math.max(xn, -LEN), xb = Math.min(xn + SD, 0), y = xn * TAN;
    const d = Math.hypot((xa + xb) / 2 - C.x, y - C.y, z - C.z);
    if (C.f * SD / d < 2.2) continue;
    steps.push([d, xa, xb, y, xn]);
  }
  steps.sort((p, q) => q[0] - p[0]);
  ctx.lineCap = 'butt';
  for (const [d, xa, xb, y, xn] of steps) {
    const fk = Math.min(1, fogK(d)), fc = FOG.at(y);
    quad([xa, y, z0], [xb, y, z0], [xb, y, z1], [xa, y, z1], rgb(mix([44, 46, 53], fc, fk)));
    if (C.x < xb && xb < 0) quad([xb, y, z0], [xb, y + SR, z0], [xb, y + SR, z1], [xb, y, z1], rgb(mix([20, 21, 25], fc, fk)));
    const px = C.f / d;
    if (px * SD > 9) { // cleats
      ctx.strokeStyle = rgba(mix([24, 25, 29], fc, fk), 0.8); ctx.lineWidth = Math.max(0.6, px * 0.012);
      for (let i = 1; i < 8; i++) { const zz = z0 + i / 8 * (z1 - z0); line3s([xa, y + 0.002, zz], [xb, y + 0.002, zz]); }
    }
    line3([xa, y + 0.004, z0], [xa, y + 0.004, z1], rgb(mix([150, 154, 164], fc, fk)), Math.max(0.7, px * 0.018));
  }
}
function line3s(a, b) { // stroke with current style
  let ca = toCam(a), cb = toCam(b); const N = 0.08;
  if (ca[2] < N && cb[2] < N) return;
  if (ca[2] < N) { const t = (N - ca[2]) / (cb[2] - ca[2]); ca = [ca[0] + (cb[0] - ca[0]) * t, ca[1] + (cb[1] - ca[1]) * t, N]; }
  if (cb[2] < N) { const t = (N - cb[2]) / (ca[2] - cb[2]); cb = [cb[0] + (ca[0] - cb[0]) * t, cb[1] + (ca[1] - cb[1]) * t, N]; }
  ctx.beginPath(); ctx.moveTo(W / 2 + ca[0] * C.f / ca[2], H / 2 - ca[1] * C.f / ca[2]); ctx.lineTo(W / 2 + cb[0] * C.f / cb[2], H / 2 - cb[1] * C.f / cb[2]); ctx.stroke();
}
function drawBalustrade(zb, inner) {
  const X0 = -LEN, X1 = 0.7;
  const yt = x => (x < 0 ? yl(x) : 0);
  const mid = shade([18, 19, 23], -LEN / 2, YB / 2, zb, 0.8);
  // skirt
  quad([X0, YB - SR, zb], [0, -SR, zb], [0, 0.1, zb], [X0, YB + 0.1, zb], rgb(mid));
  // glass
  const gl = clipPoly([[X0, YB + 0.1, zb], [X1, 0.1, zb], [X1, DH - 0.06, zb], [X0, YB + DH - 0.06, zb]]);
  if (gl.length > 2) { pathPoly(gl); ctx.fillStyle = 'rgba(150,170,195,0.06)'; ctx.fill(); }
  // red skirt light
  ctx.globalCompositeOperation = 'lighter';
  projPath([[X0, YB + 0.04, zb + inner * 0.01], [0, 0.04, zb + inner * 0.01]]);
  ctx.strokeStyle = 'rgba(255,40,30,0.18)'; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = 'rgba(255,70,55,0.75)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
  // handrail (vertical band + top highlight)
  quad([X0, YB + DH - 0.07, zb], [X1, DH - 0.07, zb], [X1, DH + 0.03, zb], [X0, YB + DH + 0.03, zb], rgb(shade([8, 8, 10], -20, -12, zb, 0.7)));
  projPath([[X0, YB + DH + 0.03, zb], [0, DH + 0.03, zb], [X1, DH + 0.03, zb]]);
  ctx.strokeStyle = 'rgba(120,124,136,0.45)'; ctx.lineWidth = 1; ctx.stroke();
}
function drawDeck(za, zb, lamps) {
  const zc = (za + zb) / 2;
  quad([-LEN, YB + DH, za], [0.7, DH, za], [0.7, DH, zb], [-LEN, YB + DH, zb], rgb(shade([17, 18, 22], -LEN / 3, YB / 3 + 1, zc, 0.85)));
  if (!lamps) return;
  ctx.lineCap = 'round';
  for (let x = -2.5; x > -LEN; x -= 5) {
    const y = yl(x) + DH, p0 = proj(x, y, zc), p1 = proj(x, y + 0.85, zc); if (!p0 || !p1) continue;
    if (p1[2] < 1.8 || p0[2] < 1.8) continue;
    const s = C.f / p1[2]; if (p1[0] < -50 || p1[0] > W + 50 || p1[1] < -50 || p1[1] > H + 50) continue;
    const fk = fogK(p1[2]);
    ctx.strokeStyle = rgb(mix([14, 14, 17], FOG.at(y), fk)); ctx.lineWidth = Math.max(0.7, s * 0.05);
    ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
    const lc = mix([255, 226, 190], FOG.at(y), fk * 0.6);
    ctx.fillStyle = rgb(lc); ctx.beginPath(); ctx.ellipse(p1[0], p1[1] - s * 0.06, Math.max(0.8, s * 0.06), Math.max(1, s * 0.11), 0, 0, 7); ctx.fill();
    ctx.globalCompositeOperation = 'lighter'; glow(GLOW_W, p1[0], p1[1] - s * 0.06, Math.max(3, s * 0.7), 0.35 * (1 - fk * 0.5)); ctx.globalCompositeOperation = 'source-over';
  }
}
// bottom edge with warning strip
function drawEdge(k) {
  const z = escZ(k);
  const p = [[-LEN, YB - SR + 0.005, z - TW], [-LEN, YB - SR + 0.005, z + TW]];
  line3(p[0], p[1], 'rgba(255,60,45,0.9)', Math.max(1, C.f / Math.max(1, Math.hypot(-LEN - C.x, YB - C.y, z - C.z)) * 0.05));
}

// draw the whole shaft with figures grouped per escalator
function drawShaft(t, figs) {
  drawBg(t);
  drawTunnel(t);
  drawLanding(t);
  const byEsc = new Map(); const landing = [];
  for (const f of figs) { if (f.x > 0.05 && f.y > -0.5) { landing.push(f); continue; } const k = f.esc; if (!byEsc.has(k)) byEsc.set(k, []); byEsc.get(k).push(f); }
  // items ordered far→near along z
  const items = [];
  for (let k = 0; k < NE; k++) items.push({ z: escZ(k), k });
  for (let k = -1; k < NE; k++) {
    const za = k < 0 ? -WALLZ : escZ(k) + BZ, zb = k === NE - 1 ? WALLZ : escZ(k + 1) - BZ;
    items.push({ z: (za + zb) / 2, deck: [za, zb], lamps: k >= 0 && k < NE - 1 });
  }
  const zKey = it => { if (it.deck) { const [a, b] = it.deck; return C.z < a ? a - C.z : C.z > b ? C.z - b : 0; } return Math.abs(it.z - C.z); };
  items.sort((p, q) => zKey(q) - zKey(p));
  if (C.x <= 0) drawFigures(landing, null);
  for (const it of items) {
    if (it.deck) { drawDeck(it.deck[0], it.deck[1], it.lamps); continue; }
    const k = it.k, z = escZ(k), dz = C.z - z;
    const nearSide = Math.abs(dz) < BZ ? 0 : Math.sign(dz);
    for (const s of [-1, 1]) if (s !== nearSide) drawBalustrade(z + s * BZ, -s);
    drawSteps(k, t); drawEdge(k);
    const L = byEsc.get(k); if (L) drawFigures(L, null);
    if (nearSide) drawBalustrade(z + nearSide * BZ, -nearSide);
  }
  if (C.x > 0) drawFigures(landing, null);
  // bloom of the two lights over everything
  ctx.globalCompositeOperation = 'lighter';
  const top = proj(10, 3.2, 0); if (top) { const s = C.f / top[2]; glow(GLOW_W, top[0], top[1], s * 9, 0.35); }
  const pit = proj(-LEN - 10, YB - 16, 0); if (pit) { const s = C.f / pit[2]; glow(GLOW_RED, pit[0], pit[1], s * 18, 0.3); }
  ctx.globalCompositeOperation = 'source-over';
}
