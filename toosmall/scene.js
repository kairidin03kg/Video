// scene.js — "TOO SMALL": cut from the team for his size, he outworks everyone,
// hits the title-winning shot, and ten years later gives the next small kid a chance.
'use strict';
ITEM = 'none';
const T_S2 = 5.45, T_S3 = 9.32, T_S4 = 12.52, T_S5 = 15.36, T_S6 = 18.20, T_S7 = 21.04, T_S8 = 28.0, T_END = 42.78;
const T_REL7 = 22.9, T_SWISH7 = 25.30, T_BUZZ = 23.88;
let CUR_T = 0;
let GLOW_WARM = null, GLOW_COOL = null, GLOW_ORG = null, GLOW_GRN = null, GLOW_RED2 = null, GLOW_GOLD = null, GLOW_BLU = null;
const OTH = [146, 149, 158], OTHO = [20, 21, 26], BIGC = [122, 126, 136];
const HOOP_X = 2.55, HOOP_Z = 0.2, RIM_Y = 3.05, RIM_R = 0.23, BALL_R = 0.12;
const RIM = [HOOP_X - 0.15 - RIM_R, RIM_Y, HOOP_Z];
const BLUE_J = [44, 96, 214], RED_J = [196, 46, 52];

// ---------------------------------------------------------------- helpers
const seg = (t, a, b) => clamp((t - a) / (b - a));
const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const pulse = (t, t0, a = 0.05, d = 0.25) => t < t0 ? 0 : t < t0 + a ? easeOut((t - t0) / a) : 1 - ease(clamp((t - t0 - a) / d));
const easeOutBack = t => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
function lookK(t, t0, t1, p0, p1, q0, q1, f0, f1, e = ease) { const k = e(seg(t, t0, t1)); const p = L3(p0, p1, k), q = L3(q0, q1, k); return look(p[0], p[1], p[2], q[0], q[1], q[2], lerp(f0, f1, k)); }
function mixCam(a, b, k) { if (k <= 0) return a; if (k >= 1) return b; const o = {}; for (const key of ['x', 'y', 'z', 'yaw', 'pitch', 'fov', 'roll']) o[key] = lerp(a[key] || 0, b[key] || 0, k); return o; }
function burst(seed, n, t0, t, life, fn) {
  const d = t - t0; if (d < 0 || d > life) return;
  for (let i = 0; i < n; i++) fn(i, hash(seed + i * 7.1), hash(seed + i * 3.3), hash(seed + i * 5.9), d, d / life);
}
function BB(x, y, z, rot, fn, a = 1) {
  const p = proj(x, y, z); if (!p) return;
  const s = C.f / p[2];
  ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(rot * DEG); ctx.scale(s, s); ctx.globalAlpha = a; fn(s); ctx.restore();
}
function txt(s, x, y, size, col, font = 'Anton', align = 'center') { ctx.save(); ctx.scale(0.01, 0.01); ctx.font = `${size * 100}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, x * 100, y * 100); ctx.restore(); }
function arcP(p0, p1, k, h) { return [lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k) + h * 4 * k * (1 - k), lerp(p0[2], p1[2], k)]; }
function pathAt(PL, t) {
  if (t <= PL[0].t0) return PL[0].p0;
  for (const s of PL) if (t <= s.t1) { const k = seg(t, s.t0, s.t1); return arcP(s.p0, s.p1, s.e ? s.e(k) : k, s.h || 0); }
  return PL[PL.length - 1].p1;
}
function vgrad(y0, y1, z, c0, c1, c2) {
  const a = proj(C.x + C.f0 * 0, y0, z), b = proj(C.x, y1, z);
  const ya = a ? a[1] : 0, yb = b ? b[1] : H;
  const g = ctx.createLinearGradient(0, ya, 0, yb + (Math.abs(yb - ya) < 1 ? 1 : 0));
  g.addColorStop(0, rgb(c0)); if (c2) { g.addColorStop(0.5, rgb(c1)); g.addColorStop(1, rgb(c2)); } else g.addColorStop(1, rgb(c1));
  return g;
}
function fogc(c, d) { return mix(c, FOG.col, fogK(d)); }
function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function star(x, y, r, a, col = '255,240,170') {
  if (a <= 0.01 || r < 0.5) return;
  ctx.fillStyle = `rgba(${col},${a})`;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.42 : r, an = i / 10 * Math.PI * 2 - Math.PI / 2; ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); }
  ctx.closePath(); ctx.fill();
}
function drawFlash(p0, t0, t, size = 1, dur = 0.4, col = null) {
  const k = seg(t, t0, t0 + dur); if (k <= 0 || k >= 1) return;
  const p = proj(p0[0], p0[1], p0[2]); if (!p) return;
  const s = C.f / p[2] * size;
  ctx.save(); ctx.translate(p[0], p[1]); ctx.globalCompositeOperation = 'lighter';
  glow(GLOW_W, 0, 0, s * (0.5 + k * 0.8), 1 - k); glow(col || GLOW_GOLD, 0, 0, s * (0.9 + k * 1.4), 0.8 * (1 - k));
  ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2 + 0.3, r0 = s * (0.12 + k * 0.35), r1 = s * (0.4 + k * 0.7) * (i % 2 ? 0.6 : 1);
    ctx.lineWidth = Math.max(1.2, s * 0.03) * (1 - k * 0.6);
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke();
  }
  ctx.restore();
}
function drawDust(p0, t0, t, size = 0.6, col = [160, 150, 140], n = 12, life = 0.7) {
  burst(91 + Math.floor(t0 * 13) + Math.floor(p0[0] * 7), n, t0, t, life, (i, a, b, c, d, k) => {
    const th = (a - 0.5) * Math.PI * 1.2 + (i % 2 ? 0 : Math.PI), r = size * easeOut(k) * (0.6 + 0.7 * b);
    const p = proj(p0[0] + Math.cos(th) * r, p0[1] + 0.12 * k + c * 0.15 * k, p0[2] + Math.sin(th) * r * 0.5 - 0.2); if (!p) return;
    const s = C.f / p[2] * size * (0.16 + 0.22 * c) * (0.6 + k);
    ctx.fillStyle = rgba(col, 0.4 * (1 - k)); ctx.beginPath(); ctx.arc(p[0], p[1], s, 0, 7); ctx.fill();
  });
}
function sparks(p0, t0, t, n = 8, col = '255,220,150') {
  burst(17 + Math.floor(t0 * 31), n, t0, t, 0.28, (i, a, b, c, d, k) => {
    const th = a * Math.PI * 2, v = 1.6 + 1.6 * b;
    const x = p0[0] + Math.cos(th) * v * d, y = p0[1] + Math.sin(th) * v * d - 2 * d * d, z = p0[2];
    const p = proj(x, y, z), q = proj(x - Math.cos(th) * 0.06, y - Math.sin(th) * 0.06, z); if (!p || !q) return;
    ctx.strokeStyle = `rgba(${col},${1 - k})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
  });
}
let SHK = 0;
function shake(t, list) { let s = 0; for (const [t0, a] of list) s += a * pulse(t, t0, 0.02, 0.3); return s; }

// ---------------------------------------------------------------- boxes
let LIT = null, LITK = 0;
function box(x0, x1, y0, y1, z0, z1, col, edge = 0) {
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2;
  const fk = fogK(Math.hypot(cx - C.x, cy - C.y, cz - C.z));
  const base = LIT ? mix(col, LIT, LITK) : col;
  const sh = k => rgb(mix([Math.min(255, base[0] * k), Math.min(255, base[1] * k), Math.min(255, base[2] * k)], FOG.col, fk));
  if (C.z < z0) fillPoly([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], sh(1));
  if (C.z > z1) fillPoly([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], sh(0.6));
  if (C.x < x0) fillPoly([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], sh(0.72));
  if (C.x > x1) fillPoly([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], sh(0.72));
  if (C.y > y1) fillPoly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], sh(1.3));
  if (C.y < y0) fillPoly([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], sh(0.45));
  if (edge && C.z < z0) line3([x0, y1, z0], [x1, y1, z0], rgba(mix(mix(base, [255, 255, 255], 0.5), FOG.col, fk), 0.8), 1.2);
  return fk;
}
const quad = (x0, x1, y0, y1, z, style) => fillPoly([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], style);
const fquad = (x0, x1, z0, z1, y, style) => fillPoly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], style);
function floorEllipse(x, z, rx, rz, style, y = 0.004, n = 28) { const pts = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; pts.push([x + Math.cos(a) * rx, y, z + Math.sin(a) * rz]); } return fillPoly(pts, style); }
function floorLine(pts, style, w) { for (let i = 0; i + 1 < pts.length; i++) line3(pts[i], pts[i + 1], style, w); }

// ---------------------------------------------------------------- ball + hoop
function drawBall(p, ang = 0, a = 1) {
  if (!p) return;
  const q = proj(p[0], p[1], p[2]); if (!q) return;
  const r = BALL_R * C.f / q[2]; if (r < 0.8) return;
  const fk = fogK(q[2]);
  ctx.save(); ctx.translate(q[0], q[1]); ctx.globalAlpha = a;
  ctx.beginPath(); ctx.arc(0, 0, r + Math.max(0.9, r * 0.13), 0, 7); ctx.fillStyle = rgb(mix([24, 12, 8], FOG.col, fk)); ctx.fill();
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.08, 0, 0, r);
  g.addColorStop(0, rgb(mix([255, 170, 96], FOG.col, fk))); g.addColorStop(0.55, rgb(mix([232, 108, 40], FOG.col, fk))); g.addColorStop(1, rgb(mix([150, 58, 20], FOG.col, fk)));
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.clip(); ctx.rotate(ang);
  ctx.strokeStyle = rgba([44, 18, 8], 0.85); ctx.lineWidth = Math.max(0.7, r * 0.09);
  ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-r * 0.98, 0, r * 0.55, r * 1.05, 0, -1.3, 1.3); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(r * 0.98, 0, r * 0.55, r * 1.05, 0, Math.PI - 1.3, Math.PI + 1.3); ctx.stroke();
  ctx.restore(); ctx.restore();
}
function rimPts(cx, cy, cz, r, n, half) {
  const out = [];
  for (let i = 0; i <= n; i++) { const a = (half === 'back' ? 0 : Math.PI) + i / n * Math.PI; out.push([cx + Math.cos(a) * r, cy, cz + Math.sin(a) * r]); }
  return out;
}
// o: {x, z, shake, net (stretch 0..1), sway, style:'gym'|'street'|'arena'}
function drawHoop(o, part) {
  const x = o.x === undefined ? HOOP_X : o.x, z = o.z === undefined ? HOOP_Z : o.z, sh = o.shake || 0;
  const cx = x - 0.15 - RIM_R, cy = RIM_Y + sh;
  const street = o.style === 'street';
  const rimCol = street ? [196, 92, 52] : [236, 96, 40];
  const pr = proj(cx, cy, z); const lw = pr ? Math.max(1.6, 0.03 * C.f / pr[2]) : 2;
  const netCol = street ? 'rgba(170,176,186,0.9)' : 'rgba(240,242,246,0.85)';
  const nb = cy - 0.44 - (o.net || 0) * 0.14, sway = o.sway || 0;
  const strands = [];
  const N = 12;
  for (let i = 0; i < N; i++) {
    const a0 = i / N * Math.PI * 2, a1 = (i + 1) / N * Math.PI * 2;
    const R0 = [cx + Math.cos(a0) * RIM_R, cy, z + Math.sin(a0) * RIM_R], R1 = [cx + Math.cos(a1) * RIM_R, cy, z + Math.sin(a1) * RIM_R];
    const M0 = [cx + sway * 0.5 + Math.cos(a0 + 0.26) * 0.19, (cy + nb) / 2, z + Math.sin(a0 + 0.26) * 0.19];
    const B0 = [cx + sway + Math.cos(a0) * 0.14, nb, z + Math.sin(a0) * 0.14], B1 = [cx + sway + Math.cos(a1) * 0.14, nb, z + Math.sin(a1) * 0.14];
    strands.push([R0, M0, B1, Math.sin(a0 + 0.13)]); strands.push([R1, M0, B0, Math.sin(a1 - 0.13)]);
  }
  const drawStr = back => {
    ctx.lineWidth = Math.max(0.8, lw * 0.4);
    for (const s of strands) if ((s[3] > 0) === back) { line3(s[0], s[1], netCol, ctx.lineWidth); line3(s[1], s[2], netCol, ctx.lineWidth); }
  };
  if (part === 'back') {
    const px = x + 1.1, pc = o.post || (street ? [70, 74, 80] : [56, 62, 76]);
    box(px - 0.08, px + 0.08, 0, 3.75, z - 0.08, z + 0.08, pc);
    box(x + 0.04, px, 3.36, 3.46, z - 0.05, z + 0.05, pc);
    if (o.pad) box(px - 0.45, px + 0.45, 0, 0.5, z - 0.55, z + 0.55, o.pad);
    const bc = o.board || (street ? [168, 172, 178] : [222, 228, 236]);
    box(x, x + 0.04, 2.9, 3.98, z - 0.9, z + 0.9, bc);
    const sq = street ? 'rgba(60,60,64,0.9)' : 'rgba(226,70,48,0.95)', fx = x - 0.003;
    ctx.lineCap = 'round';
    line3([fx, 3.0, z - 0.3], [fx, 3.45, z - 0.3], sq, lw * 0.8); line3([fx, 3.45, z - 0.3], [fx, 3.45, z + 0.3], sq, lw * 0.8); line3([fx, 3.0, z + 0.3], [fx, 3.45, z + 0.3], sq, lw * 0.8); line3([fx, 3.0, z - 0.3], [fx, 3.0, z + 0.3], sq, lw * 0.8);
    line3([fx, 2.9, z - 0.9], [fx, 3.98, z - 0.9], street ? 'rgba(90,90,96,1)' : 'rgba(40,44,56,1)', lw * 1.2);
    box(cx + RIM_R - 0.02, x, cy - 0.04, cy + 0.0, z - 0.06, z + 0.06, rimCol);
    drawStr(true);
    const pts = rimPts(cx, cy, z, RIM_R, 14, 'back'); ctx.lineWidth = lw;
    for (let i = 0; i + 1 < pts.length; i++) line3(pts[i], pts[i + 1], rgb(mix(rimCol, [0, 0, 0], 0.25)), lw);
  } else {
    drawStr(false);
    const pts = rimPts(cx, cy, z, RIM_R, 14, 'front');
    for (let i = 0; i + 1 < pts.length; i++) line3(pts[i], pts[i + 1], rgb(rimCol), lw);
  }
}
const netAt = (t, list) => { let n = 0, s = 0; for (const t0 of list) { const d = t - t0; if (d > 0 && d < 1) { n += Math.exp(-d * 5) * Math.abs(Math.cos(d * 14)); s += 0.05 * Math.exp(-d * 4) * Math.sin(d * 16); } } return { net: Math.min(1, n), sway: s }; };
const rimShake = (t, list) => { let s = 0; for (const t0 of list) { const d = t - t0; if (d > 0 && d < 0.8) s += 0.035 * Math.exp(-d * 7) * Math.sin(d * 70); } return s; };

// ---------------------------------------------------------------- bubbles / labels / counter
function headAnchor(spec, up = 0.34) {
  const J = worldJ(spec); const p = proj(J[6], J[7] + up, J[8]); return p ? [p[0], p[1]] : [W / 2, H / 2];
}
function bubble(lines, anc, t0, t1, t, opt = {}) {
  if (t < t0 || t > t1) return;
  const kin = seg(t, t0, t0 + 0.18), out = 1 - seg(t, t1 - 0.14, t1);
  const fs = opt.size || 27;
  ctx.save();
  ctx.font = `600 ${fs}px Oswald`;
  let w = 0; for (const L of lines) w = Math.max(w, ctx.measureText(L).width);
  const lh = fs * 1.2, padX = 20, padY = 12;
  const bw = w + padX * 2, bh = lines.length * lh + padY * 2 - (lh - fs) * 0.6;
  const ax = anc[0], ay = anc[1] - (opt.thought ? 30 : 16);
  const bx = clamp(ax - bw / 2, 14, W - 14 - bw), by = Math.max(70, ay - bh);
  const tipx = clamp(ax, bx + 22, bx + bw - 22);
  const s = 0.4 + 0.6 * easeOutBack(kin);
  ctx.translate(tipx, by + bh); ctx.scale(s, s); ctx.translate(-tipx, -(by + bh));
  ctx.globalAlpha = out;
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
  ctx.fillStyle = opt.fill || '#0c0d10';
  rrect(bx, by, bw, bh, opt.thought ? bh * 0.45 : 13); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = opt.stroke || 'rgba(236,236,242,0.9)'; ctx.lineWidth = 2.2; ctx.stroke();
  if (opt.thought) {
    for (const [dx, dy, r] of [[0, 14, 7], [-6, 30, 4.5]]) { ctx.beginPath(); ctx.arc(tipx + dx, by + bh + dy, r, 0, 7); ctx.fillStyle = opt.fill || '#0c0d10'; ctx.fill(); ctx.stroke(); }
  } else {
    ctx.beginPath(); ctx.moveTo(tipx - 10, by + bh - 1); ctx.lineTo(tipx, by + bh + 13); ctx.lineTo(tipx + 10, by + bh - 1); ctx.closePath();
    ctx.fillStyle = opt.fill || '#0c0d10'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(tipx - 10, by + bh); ctx.lineTo(tipx, by + bh + 13); ctx.lineTo(tipx + 10, by + bh); ctx.stroke();
  }
  let nch = Math.floor((t - t0 - 0.06) * (opt.cps || 30));
  ctx.fillStyle = opt.col || '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i < lines.length; i++) {
    const L = lines[i], n = clamp(nch, 0, L.length); nch -= L.length;
    if (n <= 0) continue;
    const full = ctx.measureText(L).width, part = L.slice(0, n);
    ctx.textAlign = 'left';
    ctx.fillText(part, bx + bw / 2 - full / 2, by + padY + fs * 0.55 + i * lh);
  }
  ctx.restore();
}
function label(s, t0, t1, t, y = 168) {
  if (t < t0 || t > t1) return;
  const a = (1 - seg(t, t1 - 0.25, t1)) * seg(t, t0, t0 + 0.08);
  const n = Math.min(s.length, Math.floor((t - t0) * 24) + 1);
  ctx.save(); ctx.globalAlpha = a;
  ctx.font = '600 38px Oswald'; ctx.letterSpacing = '7px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const full = ctx.measureText(s).width;
  const g = ctx.createLinearGradient(0, y - 70, 0, y + 70); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,0.5)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, y - 70, W, 140);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
  const lw2 = 46 * seg(t, t0 + 0.1, t0 + 0.45);
  ctx.beginPath(); ctx.moveTo(W / 2 - full / 2 - 18 - lw2, y); ctx.lineTo(W / 2 - full / 2 - 18, y); ctx.moveTo(W / 2 + full / 2 + 18, y); ctx.lineTo(W / 2 + full / 2 + 18 + lw2, y); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'left';
  ctx.fillText(s.slice(0, n), W / 2 - full / 2, y + 2);
  ctx.restore();
}
function shotsAt(t) {
  if (t < 9.72) return 0; if (t < 11.05) return 1; if (t < 12.1) return 2; if (t < T_S4) return 3;
  if (t < T_S5) return Math.round(lerp(3, 4186, easeIn(seg(t, T_S4, T_S5))));
  if (t < 17.09) return Math.round(lerp(6318, 9999, easeOut3(seg(t, T_S5, 17.09))));
  if (t < 17.73) return 9999; return 10000;
}
function drawCounter(t) {
  if (t < 9.42 || t > 18.15) return;
  const n = shotsAt(t), gold = t > 17.73, pop = pulse(t, 17.73, 0.06, 0.5);
  const a = seg(t, 9.42, 9.6) * (1 - seg(t, 18.0, 18.15));
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '600 22px Oswald'; ctx.letterSpacing = '5px'; ctx.fillStyle = 'rgba(220,224,232,0.85)';
  ctx.fillText('SHOTS TAKEN', W / 2, 222);
  ctx.letterSpacing = '0px';
  const s = 1 + 0.35 * pop; ctx.translate(W / 2, 262); ctx.scale(s, s);
  ctx.font = '52px Anton';
  if (gold) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_GOLD, 0, 0, 120, 0.55 + 0.4 * pop); ctx.globalCompositeOperation = 'source-over'; }
  ctx.fillStyle = gold ? '#ffd76a' : '#ffffff'; ctx.fillText(n.toLocaleString('en-US'), 0, 0);
  ctx.restore();
}

// ---------------------------------------------------------------- figure accessories
function scrDir(F) {
  const hx = F.WJ[6], hy = F.WJ[7], hz = F.WJ[8];
  const p = proj(hx + F.fx * 0.3, hy, hz + F.fz * 0.3); if (!p) return 0;
  return (p[0] - F.SJ[6]) / (0.3 * F.scale);
}
function drawJersey(F, col) {
  const a = F.a, S = F.SJ, sc = F.scale * (a.scale || 1);
  const nx = S[3], ny = S[4], px = S[0], py = S[1];
  let dx = px - nx, dy = py - ny; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
  const qx = -dy, qy = dx;
  const jc = mix(a.jersey, FOG.col, col.fk), jd = mix(jc, [0, 0, 0], 0.3);
  // shorts
  ctx.lineCap = 'round';
  for (const k of [4, 7]) {
    const kx = lerp(px, S[k * 3], 0.5), ky = lerp(py, S[k * 3 + 1], 0.5);
    ctx.strokeStyle = rgb(col.out); ctx.lineWidth = 0.17 * sc + 2.5; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(kx, ky); ctx.stroke();
    ctx.strokeStyle = rgb(jd); ctx.lineWidth = 0.17 * sc; ctx.stroke();
  }
  const ws = 0.16 * sc, wh = 0.135 * sc;
  const T = [nx + dx * 0.02 * sc, ny + dy * 0.02 * sc], B = [px + dx * 0.07 * sc, py + dy * 0.07 * sc];
  const pt = (b, d, w) => [b[0] + dx * d * sc + qx * w, b[1] + dy * d * sc + qy * w];
  const poly = [pt(T, 0, ws * 0.45), pt(T, 0.02, ws), pt(T, 0.16, ws * 0.78), pt(B, 0, wh), pt(B, 0, -wh), pt(T, 0.16, -ws * 0.78), pt(T, 0.02, -ws), pt(T, 0, -ws * 0.45)];
  ctx.beginPath(); poly.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
  ctx.fillStyle = rgb(jc); ctx.fill(); ctx.strokeStyle = rgb(col.out); ctx.lineWidth = Math.max(1, sc * 0.02); ctx.stroke();
  // trim + number
  ctx.strokeStyle = rgba([255, 255, 255], 0.75); ctx.lineWidth = Math.max(0.8, sc * 0.012);
  ctx.beginPath(); const p0 = pt(T, 0.02, ws * 0.45), p1 = pt(T, 0.11, 0), p2 = pt(T, 0.02, -ws * 0.45); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
  if (a.num && sc > 60) {
    const c = pt(T, 0.3, 0); ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(Math.atan2(dy, dx) - Math.PI / 2);
    ctx.font = `${Math.round(0.17 * sc)}px Anton`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fillText(a.num, 0, 0); ctx.restore();
  }
}
function figExtras(F) {
  const a = F.a, S = F.SJ, sc = F.scale, col = figColors(F), hr = SK.hr * sc;
  const hx = S[6], hy = S[7];
  const ux = S[6] - S[3], uy = S[7] - S[4], ul = Math.hypot(ux, uy) || 1, ang = Math.atan2(ux / ul, -uy / ul);
  const dir = scrDir(F), dsg = dir >= 0 ? 1 : -1;
  if (a.whistle) {
    const c = [lerp(S[3], S[0], 0.3) + dsg * 0.05 * sc * Math.min(1, Math.abs(dir)), lerp(S[4], S[1], 0.3)];
    ctx.strokeStyle = rgb(mix([30, 30, 36], FOG.col, col.fk)); ctx.lineWidth = Math.max(0.8, sc * 0.008);
    ctx.beginPath(); ctx.moveTo(S[3] - 0.04 * sc, S[4]); ctx.lineTo(c[0], c[1]); ctx.lineTo(S[3] + 0.04 * sc, S[4]); ctx.stroke();
    ctx.fillStyle = rgb(mix([200, 204, 212], FOG.col, col.fk)); ctx.beginPath(); ctx.arc(c[0], c[1], Math.max(1.2, 0.03 * sc), 0, 7); ctx.fill();
  }
  if (a.cap) {
    const cc = rgb(mix(a.cap, FOG.col, col.fk));
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang);
    ctx.fillStyle = cc; ctx.strokeStyle = rgb(col.out); ctx.lineWidth = Math.max(1, sc * 0.016);
    ctx.beginPath(); ctx.arc(0, -hr * 0.08, hr * 1.06, Math.PI, 2 * Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
    const bl = hr * (0.25 + 0.75 * Math.min(1, Math.abs(dir)));
    ctx.beginPath(); ctx.moveTo(-dsg * hr * 0.2, -hr * 0.1); ctx.lineTo(dsg * (hr * 0.9 + bl), -hr * 0.02); ctx.lineTo(dsg * (hr * 0.9 + bl), hr * 0.08); ctx.lineTo(-dsg * hr * 0.2, hr * 0.02); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  if (a.clip) {
    const h = a.clipHand || 11, x = S[h * 3], y = S[h * 3 + 1];
    ctx.save(); ctx.translate(x + dsg * 0.04 * sc, y - 0.06 * sc); ctx.rotate(dsg * 0.25);
    const w = 0.2 * sc, hh = 0.27 * sc;
    ctx.fillStyle = rgb(mix([120, 84, 50], FOG.col, col.fk)); ctx.fillRect(-w / 2, -hh / 2, w, hh);
    ctx.fillStyle = rgb(mix([236, 236, 232], FOG.col, col.fk)); ctx.fillRect(-w / 2 + w * 0.1, -hh / 2 + hh * 0.12, w * 0.8, hh * 0.8);
    ctx.fillStyle = rgb(mix([170, 170, 176], FOG.col, col.fk)); ctx.fillRect(-w * 0.18, -hh / 2 - hh * 0.04, w * 0.36, hh * 0.1);
    ctx.restore();
  }
  if (a.dizzy > 0.01) {
    for (let i = 0; i < 3; i++) {
      const an = CUR_T * 9 + i * 2.09, rx = hr * 1.4, ry = hr * 0.4;
      star(hx + Math.cos(an) * rx, hy - hr * 1.25 + Math.sin(an) * ry, hr * 0.32, a.dizzy);
    }
  }
  if (a.controller) {
    const x = (S[33] + S[42]) / 2, y = (S[34] + S[43]) / 2;
    ctx.fillStyle = '#16171c'; rrect(x - 0.08 * sc, y - 0.04 * sc, 0.16 * sc, 0.08 * sc, 0.03 * sc); ctx.fill();
  }
  if (a.halo > 0.01) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_GOLD, S[3], S[4], sc * 1.2, a.halo * 0.5); ctx.globalCompositeOperation = 'source-over'; }
}

// ---------------------------------------------------------------- poses
const SIT = P({ lt: 88, rt: 84, lk: 96, rk: 92, lean: 26, neck: 36, lsa: 40, rsa: 36, lea: 52, rea: 58, lab: 6, rab: 6, ground: 0 });
const SIT_UP = P({ lt: 88, rt: 84, lk: 96, rk: 92, lean: 2, neck: -22, lsa: 22, rsa: 18, lea: 36, rea: 40, lab: 8, rab: 8, ground: 0 });
const SIT_FIST = P({ lt: 88, rt: 84, lk: 96, rk: 92, lean: 6, neck: -16, lsa: 22, rsa: 70, lea: 36, rea: 120, lab: 8, rab: 4, ground: 0 });
const SHOOT_SET = P({ lt: 36, rt: 30, lk: 66, rk: 60, lean: 10, neck: -8, lsa: 62, rsa: 68, lea: 96, rea: 104, lab: 4, rab: 4 });
const SHOOT_UP = P({ lt: 6, rt: 2, lk: 14, rk: 10, lean: -2, neck: -20, lsa: 158, rsa: 166, lea: 40, rea: 34, lab: 6, rab: 6 });
const FOLLOW = P({ lt: 10, rt: -4, lk: 30, rk: 20, lean: 0, neck: -18, lsa: 152, rsa: 164, lea: 78, rea: 84, lab: 6, rab: 6 });
const LAND = P({ lt: 20, rt: 12, lk: 34, rk: 28, lean: 6, neck: -22, lsa: 70, rsa: 78, lea: 50, rea: 46, lab: 10, rab: 10 });
const LOOKUP = P({ lt: 3, rt: -3, lk: 4, rk: 4, lean: -2, neck: -30, lsa: 8, rsa: 8, lea: 14, rea: 14, lab: 8, rab: 8 });
const OUCH = P({ lt: 10, rt: -8, lk: 16, rk: 12, lean: 16, neck: 22, lsa: 150, rsa: 156, lea: 120, rea: 124, lab: 24, rab: 24 });
const SADP = P({ lt: 2, rt: -2, lk: 4, rk: 4, lean: 9, neck: 40, lsa: 4, rsa: 4, lea: 6, rea: 6, lab: 3, rab: 3 });
const XARMS = P({ lt: 4, rt: -4, lk: 3, rk: 3, lean: -3, neck: 0, lsa: 36, rsa: 32, lea: 112, rea: 116, lab: -36, rab: -32 });
const LAUGH = P({ lt: 6, rt: -6, lk: 10, rk: 10, lean: -14, neck: -26, lsa: 88, rsa: 26, lea: 8, rea: 112, lab: 6, rab: -24 });
const LAUGH2 = P({ lt: 4, rt: -4, lk: 14, rk: 14, lean: 22, neck: 10, lsa: 30, rsa: 34, lea: 110, rea: 104, lab: -20, rab: -18 });
const POINT = P({ lt: 4, rt: -4, lk: 4, rk: 4, lean: 5, neck: 2, lsa: 34, rsa: 90, lea: 100, rea: 4, lab: -30, rab: 0 });
const THUMB = P({ lt: 4, rt: -4, lk: 4, rk: 4, lean: -2, neck: 0, lsa: 34, rsa: -40, lea: 100, rea: 70, lab: -30, rab: 18 });
const WHISTLE = P({ lt: 4, rt: -4, lk: 4, rk: 4, lean: -4, neck: -6, lsa: 34, rsa: 40, lea: 104, rea: 148, lab: -30, rab: 0 });
const WAVE = P({ lt: 4, rt: -4, lk: 6, rk: 6, lean: -6, neck: -8, lsa: 10, rsa: 150, lea: 10, rea: 30, lab: 8, rab: 20 });
const GUARD = P({ lt: 34, rt: -16, lk: 52, rk: 46, lean: 20, neck: -6, lsa: 54, rsa: 54, lea: 22, rea: 22, lab: 60, rab: 60 });
const LUNGE = P({ lt: 70, rt: -30, lk: 60, rk: 20, lean: 36, neck: -4, lsa: 70, rsa: 30, lea: 20, rea: 30, lab: 50, rab: 70 });
const FALLEN = P({ lt: 82, rt: 64, lk: 26, rk: 40, lean: -40, neck: 14, lsa: -52, rsa: -46, lea: 12, rea: 16, lab: 14, rab: 14 });
const KNEEL = P({ lt: 86, lk: 90, rt: -16, rk: 104, lean: 4, neck: 6, lsa: 24, rsa: 34, lea: 34, rea: 56, lab: 8, rab: 6 });
const KNEEL_UP = P({ lt: 86, lk: 90, rt: -16, rk: 104, lean: -2, neck: -10, lsa: 24, rsa: 172, lea: 34, rea: 8, lab: 8, rab: 8 });
const KNEEL_GIVE = P({ lt: 86, lk: 90, rt: -16, rk: 104, lean: 10, neck: 4, lsa: 74, rsa: 80, lea: 20, rea: 16, lab: 6, rab: 6 });
const CHEER = P({ lsa: 172, rsa: 170, lea: 14, rea: 10, lab: 20, rab: 20, lt: 4, rt: -4, lk: 4, rk: 4, lean: -6, neck: -20 });
const KNEEL2 = P({ lt: -2, rt: -2, lk: 104, rk: 104, lean: -10, neck: -30, lsa: 174, rsa: 172, lea: 10, rea: 10, lab: 18, rab: 18 });
const AMAZED = P({ lt: 6, rt: -6, lk: 8, rk: 8, lean: -10, neck: -6, lsa: 160, rsa: 160, lea: 130, rea: 130, lab: 28, rab: 28 });
const MOP = P({ lt: 24, rt: -12, lk: 22, rk: 14, lean: 26, neck: 12, lsa: 52, rsa: 34, lea: 28, rea: 46, lab: 4, rab: 4 });
const BEND = P({ lt: 30, rt: 20, lk: 40, rk: 34, lean: 62, neck: 10, lsa: 70, rsa: 64, lea: 10, rea: 14, lab: 6, rab: 6 });
const HOLD = P({ lt: 4, rt: -4, lk: 4, rk: 4, lean: 2, neck: 2, lsa: 34, rsa: 40, lea: 96, rea: 90, lab: -14, rab: -10 });
const HUG = P({ lt: 4, rt: -4, lk: 6, rk: 6, lean: -2, neck: -8, lsa: 40, rsa: 44, lea: 100, rea: 96, lab: -24, rab: -20 });
const PUSH_UP = P({ rot: 66, lt: 0, rt: 0, lk: 0, rk: 0, lsa: 66, rsa: 66, lea: 0, rea: 0, lean: 0, neck: -14, lab: 10, rab: 10 });
const PUSH_DN = P({ rot: 80, lt: 0, rt: 0, lk: 0, rk: 0, lsa: 44, rsa: 44, lea: 62, rea: 62, lean: 0, neck: -18, lab: 22, rab: 22 });
function walkP(ph, amp = 22, neck = 6, lean = 5) { const p = walkPose(ph, 0, amp, neck); p.lean = lean; return p; }
function runP(ph, amp = 36, lean = 16) { const p = walkPose(ph, 0, amp, 2); p.lean = lean; p.lsa = -34 * Math.sin(ph * 2 * Math.PI); p.rsa = -p.lsa; p.lea = 80; p.rea = 80; p.lk += 20; p.rk += 20; return p; }
function dribbleP(ph, base = STAND) {
  const p = Object.assign({}, base); const b = Math.abs(Math.cos(Math.PI * ph));
  p.rsa = 34 + 12 * b; p.rea = 30 + 30 * b; p.rab = 10; return p;
}
// jump shot: returns {pose, y}
function shotPose(t, tr, base = STAND) {
  const t0 = tr - 0.34, tj = tr - 0.14, tl = tr + 0.24;
  if (t < t0) return { pose: base, y: 0 };
  if (t < tj) return { pose: blend(base, SHOOT_SET, ease(seg(t, t0, tj))), y: 0 };
  if (t < tl) {
    const k = seg(t, tj, tl), y = 0.3 * Math.sin(Math.PI * k);
    const p = t < tr ? blend(SHOOT_SET, SHOOT_UP, ease(seg(t, tj, tr))) : blend(SHOOT_UP, FOLLOW, ease(seg(t, tr, tr + 0.12)));
    return { pose: p, y };
  }
  return { pose: blend(blend(FOLLOW, LAND, ease(seg(t, tl, tl + 0.12))), base, ease(seg(t, tl + 0.15, tl + 0.5))), y: 0 };
}
function worldJ(a) {
  const lift = solveLocal(a.pose), h = a.h * DEG, fx = Math.cos(h), fz = Math.sin(h), lx = -Math.sin(h), lz = Math.cos(h), s = a.scale || 1;
  const J = new Float64Array(JN * 3), by = (a.y || 0) + lift * s;
  for (let i = 0; i < JN; i++) { const f = LJ[i * 3] * s, u = LJ[i * 3 + 1] * s, l = LJ[i * 3 + 2] * s; J[i * 3] = a.x + fx * f + lx * l; J[i * 3 + 1] = by + u; J[i * 3 + 2] = a.z + fz * f + lz * l; }
  return J;
}
const jp = (J, i) => [J[i * 3], J[i * 3 + 1], J[i * 3 + 2]];
function handsBall(spec, fwd = 0.1, up = 0.06) {
  const J = worldJ(spec), l = jp(J, 11), r = jp(J, 14), h = spec.h * DEG;
  return [(l[0] + r[0]) / 2 + Math.cos(h) * fwd, (l[1] + r[1]) / 2 + up, (l[2] + r[2]) / 2 + Math.sin(h) * fwd];
}
function handBall(spec, hand = 14, fwd = 0.08, down = 0.12) {
  const J = worldJ(spec), p = jp(J, hand), h = spec.h * DEG;
  return [p[0] + Math.cos(h) * fwd, p[1] - down, p[2] + Math.sin(h) * fwd - 0.08];
}
const memo = {};
function M(key, fn) { if (!(key in memo)) memo[key] = fn(); return memo[key]; }
const turn = (t, t0, t1, h0, h1) => lerp(h0, h1, ease(seg(t, t0, t1)));

// ---------------------------------------------------------------- GYM
const GYM = { wz: 3.4, ceil: 5.6 };
const LAMPS = [-4.8, -1.6, 1.6, 4.8];
const WINX = [-6, -3.6, -1.2, 1.2, 3.6, 6];
function drawClock(x, y, z, hh, mm, a = 1) {
  BB(x, y, z, 0, () => {
    ctx.beginPath(); ctx.arc(0, 0, 0.22, 0, 7); ctx.fillStyle = '#1b1d24'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 0.19, 0, 7); ctx.fillStyle = '#e9e9ec'; ctx.fill();
    ctx.strokeStyle = '#1b1d24'; ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2; ctx.lineWidth = 0.012; ctx.beginPath(); ctx.moveTo(Math.sin(an) * 0.15, -Math.cos(an) * 0.15); ctx.lineTo(Math.sin(an) * 0.175, -Math.cos(an) * 0.175); ctx.stroke(); }
    const ah = (hh % 12 + mm / 60) / 12 * Math.PI * 2, am = mm / 60 * Math.PI * 2;
    ctx.lineWidth = 0.022; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ah) * 0.09, -Math.cos(ah) * 0.09); ctx.stroke();
    ctx.lineWidth = 0.014; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(am) * 0.14, -Math.cos(am) * 0.14); ctx.stroke();
  }, a);
}
function pennant(x, y, z, w, h, text, col) {
  BB(x, y, z, 0, () => {
    ctx.fillStyle = rgb(col); ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w / 2, -h / 2); ctx.lineTo(w / 2, h / 2); ctx.lineTo(0, h / 2 + h * 0.3); ctx.lineTo(-w / 2, h / 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 0.02; ctx.stroke();
    txt(text, 0, 0.01, h * 0.55, '#f4f0e8', 'Anton');
  });
}
function jerseyFrame(x, y, z, a = 1, shine = 0) {
  BB(x, y, z, 0, () => {
    ctx.fillStyle = '#2a1d14'; ctx.fillRect(-0.5, -0.62, 1.0, 1.24);
    ctx.fillStyle = '#121620'; ctx.fillRect(-0.44, -0.56, 0.88, 1.12);
    // jersey
    ctx.fillStyle = '#f2f3f6'; ctx.beginPath();
    ctx.moveTo(-0.14, -0.44); ctx.lineTo(-0.3, -0.4); ctx.lineTo(-0.28, -0.12); ctx.lineTo(-0.24, -0.1); ctx.lineTo(-0.24, 0.34); ctx.lineTo(0.24, 0.34); ctx.lineTo(0.24, -0.1); ctx.lineTo(0.28, -0.12); ctx.lineTo(0.3, -0.4); ctx.lineTo(0.14, -0.44);
    ctx.quadraticCurveTo(0, -0.3, -0.14, -0.44); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = rgb(BLUE_J); ctx.lineWidth = 0.03; ctx.stroke();
    txt('7', 0, 0.06, 0.34, rgb(BLUE_J), 'Anton');
    ctx.fillStyle = '#c9a548'; ctx.fillRect(-0.36, 0.42, 0.72, 0.1);
    txt('CHAMPION', 0, 0.472, 0.07, '#2a1d14', 'Anton');
    if (shine > 0) { ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(-0.5, -0.6, 0.5, 0.6); const k = shine; g.addColorStop(clamp(k - 0.1), 'rgba(255,255,255,0)'); g.addColorStop(clamp(k), 'rgba(255,255,255,0.35)'); g.addColorStop(clamp(k + 0.1), 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(-0.44, -0.56, 0.88, 1.12); ctx.globalCompositeOperation = 'source-over'; }
  }, a);
}
function rosterBoard(x, y, z) {
  BB(x, y, z, 0, () => {
    ctx.fillStyle = '#5a3f28'; ctx.fillRect(-0.48, -0.38, 0.96, 0.76);
    ctx.fillStyle = '#b48a5c'; ctx.fillRect(-0.44, -0.34, 0.88, 0.68);
    ctx.fillStyle = '#efefea'; ctx.fillRect(-0.3, -0.29, 0.38, 0.52);
    txt('TEAM', -0.11, -0.22, 0.06, '#202020', 'Anton');
    ctx.fillStyle = '#9a9a9a'; for (let i = 0; i < 7; i++) ctx.fillRect(-0.25, -0.13 + i * 0.05, 0.26 - (i % 3) * 0.05, 0.014);
    ctx.fillStyle = '#e8d36a'; ctx.fillRect(0.14, -0.24, 0.22, 0.2); ctx.fillStyle = '#e88aa0'; ctx.fillRect(0.16, 0.04, 0.18, 0.18);
    ctx.fillStyle = '#d03030'; for (const [px, py] of [[-0.11, -0.28], [0.25, -0.23], [0.25, 0.05]]) { ctx.beginPath(); ctx.arc(px, py, 0.018, 0, 7); ctx.fill(); }
  });
}
// o: {night, deco:'roster'|'jersey', lampsOn:[...], shine}
function drawGym(t, o = {}) {
  const N = o.night || 0, wz = GYM.wz, cl = GYM.ceil;
  ctx.fillStyle = '#050608'; ctx.fillRect(0, 0, W, H);
  fquad(-18, 18, -18, wz, cl, rgb(mix([22, 25, 33], [8, 9, 12], N)));
  for (const zb of [-7.5, -4, -0.6, 2.4]) box(-18, 18, cl - 0.24, cl, zb - 0.09, zb + 0.09, mix([34, 37, 47], [12, 13, 17], N));
  // back wall
  quad(-18, 18, 0, cl, wz, vgrad(cl, 0, wz, mix([46, 54, 72], [16, 19, 28], N), mix([56, 64, 82], [20, 23, 33], N)));
  // vertical wall seams
  for (let x = -12; x <= 12; x += 1.2) line3([x, 1.16, wz - 0.002], [x, cl, wz - 0.002], rgba([0, 0, 0], 0.12), 1);
  quad(-18, 18, 0, 1.1, wz - 0.004, rgb(mix([34, 39, 52], [14, 16, 22], N)));
  quad(-18, 18, 1.1, 1.2, wz - 0.006, rgb(mix([128, 38, 44], [52, 18, 22], N)));
  // windows
  for (const wx of WINX) {
    quad(wx - 0.8, wx + 0.8, 3.1, 4.75, wz - 0.006, rgb(mix([24, 27, 34], [10, 11, 14], N)));
    const g = vgrad(4.65, 3.2, wz, mix([186, 214, 240], [18, 26, 50], N), mix([226, 238, 248], [34, 44, 74], N));
    quad(wx - 0.7, wx + 0.7, 3.2, 4.65, wz - 0.008, g);
    if (N > 0.5 && wx === -1.2) { const p = proj(wx + 0.3, 4.3, wz); if (p) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_COOL, p[0], p[1], 26, 0.8); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#e8eef8'; ctx.beginPath(); ctx.arc(p[0], p[1], C.f / p[2] * 0.12, 0, 7); ctx.fill(); } }
    const mc = rgba(mix([24, 27, 34], [10, 11, 14], N), 1);
    line3([wx, 3.2, wz - 0.01], [wx, 4.65, wz - 0.01], mc, 3); line3([wx - 0.7, 3.92, wz - 0.01], [wx + 0.7, 3.92, wz - 0.01], mc, 3);
  }
  // door + exit
  quad(-3.75, -2.75, 0, 2.3, wz - 0.006, rgb(mix([62, 66, 78], [24, 26, 32], N)));
  quad(-3.68, -2.82, 0, 2.22, wz - 0.008, rgb(mix([90, 96, 110], [32, 34, 42], N)));
  quad(-3.6, -3.3, 1.3, 2.0, wz - 0.01, rgb(mix([150, 180, 200], [30, 40, 56], N)));
  line3([-3.0, 1.1, wz - 0.012], [-2.86, 1.1, wz - 0.012], '#c8c8cc', 3);
  quad(-3.5, -3.0, 2.42, 2.68, wz - 0.01, '#1e8a3c');
  BB(-3.25, 2.55, wz - 0.012, 0, () => txt('EXIT', 0, 0, 0.17, '#e6ffe8', 'Anton'));
  { const p = proj(-3.25, 2.55, wz); if (p) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_GRN, p[0], p[1], C.f / p[2] * 0.6, 0.5); ctx.globalCompositeOperation = 'source-over'; } }
  // decor
  drawClock(-0.35, 2.75, wz - 0.012, N > 0.5 ? 11 : 3, N > 0.5 ? 47 : 15 + (t * 0.2) % 2);
  if (o.deco === 'jersey') { pennant(0.9, 2.55, wz - 0.012, 1.5, 0.42, 'TRYOUTS', [128, 38, 44]); jerseyFrame(-1.8, 2.05, wz - 0.012, 1, o.shine || 0); pennant(-1.8, 3.0, wz - 0.014, 1.5, 0.3, 'CHAMPIONS', [196, 160, 64]); }
  else { if (!N) pennant(0.9, 2.55, wz - 0.012, 1.5, 0.42, 'TRYOUTS', [128, 38, 44]); rosterBoard(-1.8, 1.9, wz - 0.012); }
  // floor
  fquad(-18, 18, -18, wz, 0, vgrad(0, 0, -6, mix([112, 78, 50], [44, 34, 28], N), mix([156, 108, 66], [60, 46, 36], N)));
  { const a = proj(0, 0, wz), b = proj(0, 0, -8); if (a && b) { const g = ctx.createLinearGradient(0, a[1], 0, b[1]); g.addColorStop(0, rgba(mix([100, 70, 44], [38, 30, 24], N), 1)); g.addColorStop(1, rgba(mix([168, 118, 72], [64, 48, 36], N), 1)); fquad(-18, 18, -18, wz, 0, g); } }
  for (let z = -10; z < wz; z += 0.3) line3([-18, 0.001, z], [18, 0.001, z], rgba([40, 24, 14], 0.16), 1);
  for (let z = -10, r = 0; z < wz; z += 0.3, r++) for (let k = 0; k < 9; k++) { const x = -9 + k * 2.2 + hash(r * 3.1) * 2.2; line3([x, 0.001, z], [x, 0.001, z + 0.3], rgba([40, 24, 14], 0.14), 1); }
  // court paint + lines
  const keyc = rgba(mix([118, 40, 44], [50, 18, 22], N), 0.36);
  fquad(RIM[0] - 4.4, HOOP_X + 1.25, HOOP_Z - 2.45, HOOP_Z + 2.45, 0.002, keyc);
  const wl = rgba(mix([240, 236, 226], [110, 106, 100], N), 0.85);
  floorLine([[RIM[0] - 4.4, 0.003, HOOP_Z - 2.45], [RIM[0] - 4.4, 0.003, HOOP_Z + 2.45]], wl, 2);
  floorLine([[RIM[0] - 4.4, 0.003, HOOP_Z - 2.45], [HOOP_X + 1.25, 0.003, HOOP_Z - 2.45]], wl, 2);
  floorLine([[HOOP_X + 1.25, 0.003, -9], [HOOP_X + 1.25, 0.003, wz]], wl, 2);
  floorLine([[-18, 0.003, -3.2], [HOOP_X + 1.25, 0.003, -3.2]], wl, 2.4);
  const arc = []; for (let i = 0; i <= 24; i++) { const an = Math.PI / 2 + i / 24 * Math.PI; arc.push([RIM[0] + Math.cos(an) * 6.0, 0.003, HOOP_Z + Math.sin(an) * 6.0]); } floorLine(arc, wl, 2);
  const ft = []; for (let i = 0; i <= 20; i++) { const an = Math.PI / 2 + i / 20 * Math.PI; ft.push([RIM[0] - 4.4 + Math.cos(an) * 1.8, 0.003, HOOP_Z + Math.sin(an) * 1.8]); } floorLine(ft, wl, 2);
  // light pools
  ctx.globalCompositeOperation = 'lighter';
  for (const lx of LAMPS) { const on = lampOn(o, lx); if (!on) continue; const p = proj(lx, 0, 0.3); if (!p) continue; const s = C.f / p[2]; const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], s * 1.6); g.addColorStop(0, rgba([255, 238, 210], 0.16 * on)); g.addColorStop(1, 'rgba(255,238,210,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(p[0], p[1], s * 1.6, s * 0.4, 0, 0, 7); ctx.fill(); }
  if (!N) for (const wx of WINX) { const g = vgrad(3.2, 0, wz - 2, [255, 248, 230], [255, 248, 230]); fillPoly([[wx - 0.7, 3.2, wz - 0.02], [wx + 0.7, 3.2, wz - 0.02], [wx + 2.0, 0.01, wz - 3.6], [wx + 0.6, 0.01, wz - 3.6]], rgba([255, 246, 228], 0.045)); }
  ctx.globalCompositeOperation = 'source-over';
}
function lampOn(o, lx) { if (!o.night) return 1; return (o.lampsOn || []).includes(lx) ? 1 : 0; }
function drawCone(lx, ly, lz, wTop, wBot, col, a, y1 = 0) {
  const pT = proj(lx, ly, lz), pB = proj(lx, y1, lz); if (!pT || !pB) return;
  const g = ctx.createLinearGradient(0, pT[1], 0, pB[1]); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
  ctx.globalCompositeOperation = 'lighter';
  fillPoly([[lx - wTop, ly, lz], [lx + wTop, ly, lz], [lx + wBot, y1, lz], [lx - wBot, y1, lz]], g);
  ctx.globalCompositeOperation = 'source-over';
}
function drawGymLights(t, o = {}) {
  for (const lx of LAMPS) {
    const on = lampOn(o, lx), y = GYM.ceil - 0.42;
    box(lx - 0.7, lx + 0.7, y, y + 0.1, 0.15, 0.45, on ? [236, 240, 246] : [40, 42, 48]);
    line3([lx - 0.5, y + 0.1, 0.3], [lx - 0.5, GYM.ceil - 0.24, 0.3], 'rgba(20,20,24,0.9)', 1);
    line3([lx + 0.5, y + 0.1, 0.3], [lx + 0.5, GYM.ceil - 0.24, 0.3], 'rgba(20,20,24,0.9)', 1);
    if (!on) continue;
    const p = proj(lx, y, 0.3); if (p) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_W, p[0], p[1], C.f / p[2] * 0.9, 0.35); ctx.globalCompositeOperation = 'source-over'; }
    drawCone(lx, y, 0.3, 0.7, 2.2, [255, 246, 226], (o.coneA || 0.085) * on);
  }
}

// ---------------------------------------------------------------- BEDROOM
const BR = { wz: 1.7, ceil: 2.9 };
function drawBedroom(t, o = {}) {
  const fl = o.flash || 0, wz = BR.wz;
  ctx.fillStyle = '#050508'; ctx.fillRect(0, 0, W, H);
  fquad(-8, 8, -10, wz, BR.ceil, rgb([16, 15, 26]));
  quad(-8, 8, 0, BR.ceil, wz, vgrad(BR.ceil, 0, wz, mix([30, 29, 52], [120, 124, 160], fl * 0.6), mix([40, 38, 64], [140, 140, 176], fl * 0.6)));
  quad(-8, 8, 0, 0.12, wz - 0.004, '#1a1626');
  // window
  const wx0 = -0.15, wx1 = 0.95, wy0 = 1.0, wy1 = 2.15;
  quad(wx0 - 0.07, wx1 + 0.07, wy0 - 0.07, wy1 + 0.07, wz - 0.004, '#17141f');
  quad(wx0, wx1, wy0, wy1, wz - 0.006, vgrad(wy1, wy0, wz, mix([14, 18, 38], [220, 226, 255], fl), mix([36, 38, 70], [240, 240, 255], fl)));
  { const a = proj(wx0, wy1, wz), b = proj(wx1, wy0, wz);
    if (a && b) { ctx.save(); ctx.beginPath(); ctx.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.clip();
      for (let i = 0; i < 16; i++) { const bx = a[0] + (b[0] - a[0]) * (i / 16) , bh = (b[1] - a[1]) * (0.15 + 0.3 * hash(i * 3.3)); ctx.fillStyle = mix([10, 12, 24], [180, 180, 220], fl).join ? rgb(mix([12, 14, 28], [170, 170, 210], fl)) : '#000'; ctx.fillRect(bx, b[1] - bh, (b[0] - a[0]) / 16 + 1, bh); for (let k = 0; k < 6; k++) if (hash(i * 17 + k) > 0.55) { ctx.fillStyle = 'rgba(255,214,140,0.8)'; ctx.fillRect(bx + 2 + (k % 2) * 6, b[1] - bh + 4 + Math.floor(k / 2) * 9, 3, 4); } }
      ctx.strokeStyle = 'rgba(190,200,240,0.35)'; ctx.lineWidth = 1.2; ctx.beginPath();
      for (let i = 0; i < 40; i++) { const x = a[0] + hash(i * 2.1) * (b[0] - a[0]) * 1.2, y = a[1] + ((hash(i * 5.3) * 400 + t * 520) % ((b[1] - a[1]) + 40)) - 20; ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 16); }
      ctx.stroke();
      for (let i = 0; i < 9; i++) { const x = a[0] + hash(i * 9.1) * (b[0] - a[0]), y = a[1] + ((hash(i * 4.4) * 200 + t * 26 * (0.5 + hash(i))) % (b[1] - a[1])); ctx.fillStyle = 'rgba(200,210,250,0.5)'; ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 7); ctx.fill(); }
      ctx.restore(); } }
  line3([(wx0 + wx1) / 2, wy0, wz - 0.008], [(wx0 + wx1) / 2, wy1, wz - 0.008], '#17141f', 4); line3([wx0, 1.6, wz - 0.008], [wx1, 1.6, wz - 0.008], '#17141f', 4);
  for (const [c0, c1] of [[wx0 - 0.32, wx0 + 0.02], [wx1 - 0.02, wx1 + 0.32]]) { quad(c0, c1, 0.75, 2.3, wz - 0.03, '#4a2234'); for (let k = 1; k < 4; k++) line3([c0 + (c1 - c0) * k / 4, 0.75, wz - 0.032], [c0 + (c1 - c0) * k / 4, 2.3, wz - 0.032], 'rgba(0,0,0,0.25)', 2); }
  // poster
  BB(1.42, 1.55, wz - 0.01, 0, () => {
    const g = ctx.createLinearGradient(0, -0.45, 0, 0.45); g.addColorStop(0, '#f08a3c'); g.addColorStop(1, '#b8322c'); ctx.fillStyle = g; ctx.fillRect(-0.3, -0.45, 0.6, 0.9);
    ctx.strokeStyle = '#1a1010'; ctx.lineWidth = 0.035; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0.2, -0.32); ctx.lineTo(0.2, -0.12); ctx.moveTo(0.06, -0.2); ctx.lineTo(0.2, -0.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(-0.02, -0.18, 0.045, 0, 7); ctx.fillStyle = '#1a1010'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-0.04, -0.13); ctx.lineTo(-0.1, 0.06); ctx.moveTo(-0.06, -0.08); ctx.lineTo(0.08, -0.2); ctx.moveTo(-0.1, 0.06); ctx.lineTo(-0.02, 0.18); ctx.moveTo(-0.1, 0.06); ctx.lineTo(-0.2, 0.14); ctx.stroke();
    ctx.beginPath(); ctx.arc(0.11, -0.25, 0.04, 0, 7); ctx.fillStyle = '#3a1608'; ctx.fill();
    txt('DREAM', 0, 0.27, 0.11, '#fff3e0'); txt('BIG', 0, 0.37, 0.09, '#fff3e0');
  });
  // door
  const dop = o.door || 0, hx = 2.75;
  quad(1.92, 2.78, 0, 2.15, wz - 0.004, '#1a1410');
  if (dop > 0) { const g = vgrad(2.1, 0, wz, [255, 214, 160], [200, 140, 90]); quad(1.95, 2.75, 0, 2.1, wz - 0.006, g); }
  { const an = dop * 1.2, ex = hx - 0.8 * Math.cos(an), ez = wz - 0.8 * Math.sin(an);
    fillPoly([[hx, 0, wz - 0.01], [ex, 0, ez], [ex, 2.1, ez], [hx, 2.1, wz - 0.01]], '#5a3c28');
    const kx = lerp(hx, ex, 0.88), kz = lerp(wz, ez, 0.88); const p = proj(kx, 1.02, kz - 0.02); if (p) { ctx.fillStyle = '#d8b060'; ctx.beginPath(); ctx.arc(p[0], p[1], C.f / p[2] * 0.03, 0, 7); ctx.fill(); } }
  // floor + rug
  fquad(-8, 8, -10, wz, 0, vgrad(0, 0, -4, [44, 32, 28], [70, 50, 40]));
  for (let z = -6; z < wz; z += 0.22) line3([-8, 0.001, z], [8, 0.001, z], 'rgba(0,0,0,0.16)', 1);
  fquad(-1.3, 1.5, -0.7, 0.95, 0.003, '#6e2a30'); fquad(-1.2, 1.4, -0.6, 0.85, 0.004, '#843640');
  // desk + lamp under poster
  box(1.05, 1.8, 0.66, 0.72, 1.1, 1.62, [70, 52, 40]); box(1.1, 1.16, 0, 0.66, 1.14, 1.58, [56, 42, 32]); box(1.69, 1.75, 0, 0.66, 1.14, 1.58, [56, 42, 32]);
  box(1.25, 1.33, 0.72, 0.76, 1.3, 1.38, [40, 40, 44]); line3([1.29, 0.76, 1.34], [1.36, 1.05, 1.34], '#2a2a30', 3);
  box(1.3, 1.5, 1.0, 1.12, 1.26, 1.42, [220, 170, 90]);
  { const p = proj(1.4, 1.0, 1.34); if (p) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_WARM, p[0], p[1] + 10, C.f / p[2] * 1.3, 0.55); glow(GLOW_WARM, p[0], p[1] + 30, C.f / p[2] * 2.6, 0.22); ctx.globalCompositeOperation = 'source-over'; } }
  box(1.2, 1.36, 0.72, 0.86, 1.2, 1.5, [60, 110, 170]); // books
  // bed
  box(-2.7, -0.22, 0.1, 0.34, 0.05, 1.66, [74, 52, 40]); box(-2.7, -0.22, 0, 0.1, 0.05, 1.66, [44, 32, 26]);
  box(-2.66, -0.26, 0.34, 0.5, 0.08, 1.62, [196, 198, 210]);
  box(-2.0, -0.24, 0.5, 0.57, 0.04, 1.64, [52, 76, 130]);
  box(-2.62, -2.12, 0.5, 0.66, 0.5, 1.4, [226, 226, 236]);
  box(-2.78, -2.7, 0, 1.15, 0.05, 1.66, [60, 42, 32]);
  if (fl > 0) { ctx.fillStyle = `rgba(200,210,255,${0.22 * fl})`; ctx.fillRect(0, 0, W, H); }
}

// ---------------------------------------------------------------- OUTDOOR COURT (rain)
const SKY = [];
for (let i = 0; i < 46; i++) SKY.push({ x: -46 + i * 2.05 + hash(i * 1.7) * 0.8, w: 1.2 + hash(i * 3.1) * 1.4, h: 4 + hash(i * 5.3) * 12, s: i });
function drawSkyline(z, col, winA, glowCol) {
  for (const b of SKY) {
    const p0 = proj(b.x, 0, z), p1 = proj(b.x + b.w, b.h, z); if (!p0 || !p1) continue;
    if (p1[0] < 0 || p0[0] > W) continue;
    ctx.fillStyle = rgb(col); ctx.fillRect(p0[0], p1[1], p1[0] - p0[0], p0[1] - p1[1]);
    if (winA > 0) { const cw = (p1[0] - p0[0]) / 5, ch = (p0[1] - p1[1]) / Math.max(3, Math.round(b.h * 1.4));
      for (let r = 0; r < Math.round(b.h * 1.4); r++) for (let c = 0; c < 4; c++) if (hash(b.s * 97 + r * 7 + c) > 0.7) { ctx.fillStyle = rgba(glowCol, winA * (0.5 + 0.5 * hash(b.s + r + c * 3))); ctx.fillRect(p0[0] + cw * (c + 0.6), p1[1] + ch * (r + 0.3), cw * 0.45, ch * 0.4); } }
  }
}
const LAMP_O = [-1.25, 4.5, 1.1];
function drawRainCourt(t, o = {}) {
  const hz = horizonY();
  const g = ctx.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#06070d'); g.addColorStop(1, '#1c2036');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  drawSkyline(40, [12, 14, 24], 0.55, [255, 200, 130]);
  fquad(-60, 60, 3.6, 40, -0.01, '#0b0c12');
  // fence
  for (let x = -12; x <= 12; x += 2.4) box(x - 0.03, x + 0.03, 0, 3.4, 3.6, 3.66, [70, 76, 88]);
  line3([-12, 3.4, 3.6], [12, 3.4, 3.6], 'rgba(90,96,110,0.9)', 2);
  ctx.lineWidth = 1;
  for (let k = -36; k <= 36; k++) { const x = k * 0.34; line3([x, 0, 3.62], [x + 3.4, 3.4, 3.62], 'rgba(120,130,150,0.16)', 1); line3([x, 0, 3.62], [x - 3.4, 3.4, 3.62], 'rgba(120,130,150,0.16)', 1); }
  // asphalt
  fquad(-18, 18, -18, 3.6, 0, vgrad(0, 0, -6, [26, 28, 34], [44, 46, 54]));
  const wl = 'rgba(200,204,212,0.45)';
  floorLine([[RIM[0] - 4.4, 0.003, HOOP_Z - 2.2], [RIM[0] - 4.4, 0.003, HOOP_Z + 2.2]], wl, 2);
  floorLine([[RIM[0] - 4.4, 0.003, HOOP_Z - 2.2], [HOOP_X + 1.2, 0.003, HOOP_Z - 2.2]], wl, 2);
  floorLine([[RIM[0] - 4.4, 0.003, HOOP_Z + 2.2], [HOOP_X + 1.2, 0.003, HOOP_Z + 2.2]], wl, 2);
  // puddles with lamp reflection
  for (const [px, pz, rx, rz] of [[-1.0, -0.6, 1.1, 0.35], [0.9, 1.6, 0.8, 0.25], [-2.8, 1.2, 0.9, 0.3], [1.6, -1.6, 1.0, 0.3]]) {
    floorEllipse(px, pz, rx, rz, 'rgba(70,74,96,0.55)');
    const d = Math.abs(px - LAMP_O[0]); floorEllipse(px, pz, rx * 0.6, rz * 0.6, rgba([255, 196, 120], 0.25 * Math.max(0, 1 - d / 3)));
  }
  // lamp post
  box(-1.94, -1.86, 0, 4.62, 1.06, 1.14, [44, 46, 54]);
  box(-1.94, -1.2, 4.56, 4.64, 1.07, 1.13, [44, 46, 54]);
  box(-1.4, -1.0, 4.44, 4.56, 0.98, 1.22, [30, 30, 34]);
  ctx.globalCompositeOperation = 'lighter';
  { const p = proj(LAMP_O[0], 4.42, LAMP_O[2]); if (p) { glow(GLOW_WARM, p[0], p[1], C.f / p[2] * 1.2, 0.9); glow(GLOW_WARM, p[0], p[1], C.f / p[2] * 3.2, 0.25); } }
  { const p = proj(LAMP_O[0], 0, LAMP_O[2]); if (p) { const s = C.f / p[2]; const g2 = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], s * 2.4); g2.addColorStop(0, 'rgba(255,190,110,0.3)'); g2.addColorStop(1, 'rgba(255,190,110,0)'); ctx.fillStyle = g2; ctx.beginPath(); ctx.ellipse(p[0], p[1], s * 2.4, s * 0.6, 0, 0, 7); ctx.fill(); } }
  ctx.globalCompositeOperation = 'source-over';
}
function drawRainLamp() { drawCone(LAMP_O[0], 4.42, LAMP_O[2], 0.2, 2.0, [255, 196, 120], 0.16); }
function drawRain(t, n = 260, a = 0.28, slant = 0.22) {
  ctx.lineCap = 'round';
  for (let layer = 0; layer < 2; layer++) {
    ctx.strokeStyle = layer ? `rgba(200,210,235,${a})` : `rgba(160,170,200,${a * 0.6})`; ctx.lineWidth = layer ? 1.6 : 1; ctx.beginPath();
    for (let i = 0; i < n / 2; i++) {
      const j = i + layer * 1000, sp = (layer ? 1500 : 1000) + 400 * hash(j * 3.7), L = layer ? 38 : 22;
      const y = (hash(j * 7.9) * (H + 300) + t * sp) % (H + 300) - 150, x = (hash(j * 1.3) * (W + 300) - 150 + y * slant) % (W + 300);
      ctx.moveTo(x, y); ctx.lineTo(x - L * slant, y - L);
    }
    ctx.stroke();
  }
  // bright drops inside lamp cone
  const p = proj(LAMP_O[0], 4.4, LAMP_O[2]), q = proj(LAMP_O[0], 0, LAMP_O[2]);
  if (p && q && scenePlace === 'court') {
    const s = C.f / q[2];
    ctx.save(); ctx.beginPath(); ctx.moveTo(p[0] - 0.2 * s, p[1]); ctx.lineTo(p[0] + 0.2 * s, p[1]); ctx.lineTo(q[0] + 2 * s, q[1]); ctx.lineTo(q[0] - 2 * s, q[1]); ctx.closePath(); ctx.clip();
    ctx.strokeStyle = 'rgba(255,226,180,0.55)'; ctx.lineWidth = 1.6; ctx.beginPath();
    for (let i = 0; i < 90; i++) { const sp = 1400 + 400 * hash(i * 2.9), y = (hash(i * 6.1) * (H + 300) + t * sp) % (H + 300) - 150, x = (hash(i * 4.3) * (W + 300) - 150 + y * slant) % (W + 300); ctx.moveTo(x, y); ctx.lineTo(x - 34 * slant, y - 34); }
    ctx.stroke(); ctx.restore();
  }
}
let scenePlace = '';
function drawSplashes(t, n = 40, x0 = -4, x1 = 4, z0 = -3, z1 = 3) {
  for (let i = 0; i < n; i++) {
    const ph = (t * 1.9 + hash(i * 3.3)) % 1; if (ph > 0.28) continue;
    const cyc = Math.floor(t * 1.9 + hash(i * 3.3));
    const x = lerp(x0, x1, hash(i * 7.7 + cyc * 1.3)), z = lerp(z0, z1, hash(i * 2.2 + cyc * 0.7));
    const p = proj(x, 0.01, z); if (!p) continue; const s = C.f / p[2], k = ph / 0.28;
    ctx.strokeStyle = `rgba(190,200,230,${0.5 * (1 - k)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(p[0], p[1], s * 0.12 * (0.3 + k), s * 0.03 * (0.3 + k), 0, 0, 7); ctx.stroke();
  }
}

// ---------------------------------------------------------------- DAWN STAIRS
const SX0 = -1.9, SW = 0.45, SR = 0.3, NSTEP = 9, SXT = SX0 + NSTEP * SW;
const stairY = x => clamp((x - SX0 + 0.05) / SW, 0, NSTEP) * SR;
function drawStairs(t, o = {}) {
  const hz = horizonY();
  const g = ctx.createLinearGradient(0, 0, 0, hz + 40);
  g.addColorStop(0, '#1b2350'); g.addColorStop(0.45, '#5a4a7a'); g.addColorStop(0.75, '#d0767a'); g.addColorStop(1, '#ffb070');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // sun
  const sp = proj(1.6, 1.2 + 1.5 * seg(t, T_S4, T_S5), 60); if (sp) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_ORG, sp[0], sp[1], 420, 0.7); glow(GLOW_GOLD, sp[0], sp[1], 150, 0.9); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#fff1c8'; ctx.beginPath(); ctx.arc(sp[0], sp[1], 46, 0, 7); ctx.fill(); }
  // clouds
  for (let i = 0; i < 6; i++) { const p = proj(-14 + i * 6 + (t * 0.3) % 6, 9 + hash(i) * 6, 50); if (!p) continue; ctx.fillStyle = 'rgba(255,190,170,0.18)'; ctx.beginPath(); ctx.ellipse(p[0], p[1], 120 + hash(i * 3) * 80, 12, 0, 0, 7); ctx.fill(); }
  drawSkyline(36, [44, 30, 58], 0.0, [0, 0, 0]);
  fquad(-60, 60, -20, 60, -0.01, vgrad(0, 0, -6, [52, 40, 58], [70, 56, 70]));
  // stadium back wall + steps
  quad(-18, 18, 0, 0.6, 2.2, '#3a3448');
  const top = [208, 150, 120], front = [96, 92, 118];
  for (let i = 0; i < NSTEP; i++) {
    const x0 = SX0 + i * SW, y1 = (i + 1) * SR;
    fillPoly([[x0, 0, -1.6], [SXT + 3, 0, -1.6], [SXT + 3, y1, -1.6], [x0, y1, -1.6]], rgb(mix(front, [40, 36, 52], 0.1 + 0.02 * i)));
    fillPoly([[x0, y1, -1.6], [x0 + SW, y1, -1.6], [x0 + SW, y1, 1.6], [x0, y1, 1.6]], rgb(mix(top, [90, 80, 100], 0.15)));
    line3([x0, y1, -1.6], [x0, y1 - SR, -1.6], 'rgba(30,26,40,0.5)', 1);
  }
  fillPoly([[SXT, NSTEP * SR, -1.6], [SXT + 4, NSTEP * SR, -1.6], [SXT + 4, NSTEP * SR, 1.6], [SXT, NSTEP * SR, 1.6]], rgb(mix(top, [90, 80, 100], 0.1)));
}
function drawStairRail() {
  const rz = -1.45;
  for (let i = 0; i <= NSTEP; i += 3) { const x = SX0 + i * SW + 0.1, y = stairY(x); line3([x, y, rz], [x, y + 1.0, rz], 'rgba(30,28,40,0.95)', 3); }
  line3([SX0 + 0.1, 1.0, rz], [SXT + 0.1, NSTEP * SR + 1.0, rz], 'rgba(30,28,40,0.95)', 3);
  line3([SXT + 0.1, NSTEP * SR + 1.0, rz], [SXT + 3, NSTEP * SR + 1.0, rz], 'rgba(30,28,40,0.95)', 3);
}

// ---------------------------------------------------------------- ARENA
function drawArena(t, o = {}) {
  const cheer = o.cheer || 0;
  ctx.fillStyle = '#030305'; ctx.fillRect(0, 0, W, H);
  // upper darkness w/ light rig
  for (let k = 0; k < 3; k++) line3([-18, 9.5 - k * 0.02, 1 + k * 3], [18, 9.5, 1 + k * 3], 'rgba(40,42,52,0.8)', 2);
  // stands
  const ROWS = 10;
  for (let r = ROWS - 1; r >= 0; r--) {
    const z = 4.3 + r * 0.8, y = 0.6 + r * 0.55;
    box(-18, 18, y - 0.55, y, z - 0.42, z + 0.38, [18, 19, 26]);
    line3([-18, y, z - 0.42], [18, y, z - 0.42], 'rgba(60,62,80,0.5)', 1);
    for (let i = -26; i <= 26; i++) {
      const x = i * 0.56 + (r % 2) * 0.28 + (hash(r * 91 + i) - 0.5) * 0.16;
      const p = proj(x, y, z); if (!p || p[0] < -30 || p[0] > W + 30) continue;
      const s = C.f / p[2], hs = hash(r * 13.7 + i * 3.1);
      if (hs < 0.06) continue;
      const jump = cheer * Math.max(0, Math.sin(t * (8 + hs * 5) + hs * 9)) * 0.16;
      const tense = o.tense || 0;
      const by = p[1] - jump * s, fk = fogK(p[2]);
      const shirt = [[46, 70, 150], [30, 32, 42], [150, 150, 160], [44, 90, 200], [120, 40, 46], [36, 38, 48]][Math.floor(hs * 6)];
      const c = mix(mix(shirt, [10, 10, 14], 0.35), FOG.col, fk);
      ctx.fillStyle = rgb(c);
      rrect(p[0] - 0.19 * s, by - 0.62 * s, 0.38 * s, 0.62 * s, 0.09 * s); ctx.fill();
      ctx.beginPath(); ctx.arc(p[0], by - 0.78 * s, 0.11 * s, 0, 7); ctx.fillStyle = rgb(mix(mix([150, 140, 136], [20, 20, 24], 0.45), FOG.col, fk)); ctx.fill();
      const arms = Math.max(cheer * (hs > 0.25 ? 1 : 0), tense * (hs > 0.7 ? 1 : 0));
      if (arms > 0) {
        ctx.strokeStyle = rgb(c); ctx.lineWidth = Math.max(1, 0.07 * s); ctx.lineCap = 'round';
        const wv = Math.sin(t * 10 + hs * 20) * 0.1;
        ctx.beginPath(); ctx.moveTo(p[0] - 0.15 * s, by - 0.55 * s); ctx.lineTo(p[0] - (0.24 + wv) * s, by - 1.02 * s); ctx.moveTo(p[0] + 0.15 * s, by - 0.55 * s); ctx.lineTo(p[0] + (0.24 - wv) * s, by - 1.02 * s); ctx.stroke();
      }
      if (hash(r * 7 + i * 13 + Math.floor(t * 9)) > 0.992 - cheer * 0.01) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_W, p[0] + 0.1 * s, by - 0.7 * s, 0.5 * s + 6, 0.9); ctx.globalCompositeOperation = 'source-over'; }
    }
  }
  // LED board
  box(-18, 18, 0, 0.9, 3.45, 3.6, [16, 40, 120]);
  { const off = (t * 1.2) % 4; for (let k = -6; k <= 6; k++) BB(k * 4 - off, 0.45, 3.44, 0, () => txt('CHAMPIONSHIP FINAL', 0, 0, 0.36, 'rgba(210,230,255,0.95)', 'Anton')); }
  { const a = proj(0, 0.9, 3.44), b = proj(0, 0, 3.44); if (a && b) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(60,120,255,0.12)'; ctx.fillRect(0, a[1] - 40, W, b[1] - a[1] + 80); ctx.globalCompositeOperation = 'source-over'; } }
  // floor (glossy)
  fquad(-18, 18, -18, 3.45, 0, vgrad(0, 0, -6, [120, 84, 52], [176, 124, 76]));
  for (let z = -10; z < 3.45; z += 0.3) line3([-18, 0.001, z], [18, 0.001, z], 'rgba(40,24,14,0.15)', 1);
  const keyc = rgba(BLUE_J, 0.6);
  fquad(RIM[0] - 4.4, HOOP_X + 1.25, HOOP_Z - 2.45, HOOP_Z + 2.45, 0.002, keyc);
  const wl = 'rgba(246,244,236,0.9)';
  floorLine([[RIM[0] - 4.4, 0.003, HOOP_Z - 2.45], [RIM[0] - 4.4, 0.003, HOOP_Z + 2.45]], wl, 2);
  floorLine([[-18, 0.003, -3.2], [HOOP_X + 1.25, 0.003, -3.2]], wl, 2.4);
  floorLine([[HOOP_X + 1.25, 0.003, -9], [HOOP_X + 1.25, 0.003, 3.4]], wl, 2);
  const arc = []; for (let i = 0; i <= 24; i++) { const an = Math.PI / 2 + i / 24 * Math.PI; arc.push([RIM[0] + Math.cos(an) * 6.0, 0.003, HOOP_Z + Math.sin(an) * 6.0]); } floorLine(arc, wl, 2);
  const cc = []; for (let i = 0; i <= 28; i++) { const an = i / 28 * Math.PI * 2; cc.push([RIM[0] - 11 + Math.cos(an) * 1.8, 0.003, HOOP_Z + Math.sin(an) * 1.8]); } floorLine(cc, wl, 2);
  // reflection sheen
  ctx.globalCompositeOperation = 'lighter';
  for (const lx of [-3, 0, 3]) { const p = proj(lx, 0, 0.5); if (!p) continue; const s = C.f / p[2]; const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], s * 2); g.addColorStop(0, 'rgba(255,236,200,0.14)'); g.addColorStop(1, 'rgba(255,236,200,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(p[0], p[1], s * 2, s * 0.45, 0, 0, 7); ctx.fill(); }
  ctx.globalCompositeOperation = 'source-over';
}
function drawScoreboard(t, home, away, clockS, buzz) {
  const x0 = -1.4, x1 = 1.8, y0 = 6.5, y1 = 7.9, z0 = 1.2, z1 = 2.4;
  line3([x0 + 0.3, y1, 1.8], [x0 + 0.3, 11, 1.8], 'rgba(60,60,70,0.9)', 2); line3([x1 - 0.3, y1, 1.8], [x1 - 0.3, 11, 1.8], 'rgba(60,60,70,0.9)', 2);
  box(x0, x1, y0, y1, z0, z1, [24, 26, 34]);
  const cx = (x0 + x1) / 2;
  BB(cx, (y0 + y1) / 2, z0 - 0.01, 0, () => {
    ctx.fillStyle = '#07080c'; ctx.fillRect(-1.5, -0.62, 3.0, 1.24);
    txt('HOME', -0.95, -0.42, 0.16, '#9fb8ff', 'Oswald'); txt('AWAY', 0.95, -0.42, 0.16, '#ff9f9f', 'Oswald');
    txt(String(home), -0.95, 0.08, 0.6, '#ffd24a', 'Anton'); txt(String(away), 0.95, 0.08, 0.6, '#ffd24a', 'Anton');
    ctx.fillStyle = buzz > 0 ? `rgba(255,40,40,${0.5 + 0.5 * buzz})` : '#1a0c0c'; ctx.fillRect(-0.42, -0.3, 0.84, 0.56);
    txt(clockS, 0, -0.02, 0.42, buzz > 0 ? '#fff' : '#ff4a3a', 'Anton');
  });
  if (buzz > 0) { const p = proj(cx, (y0 + y1) / 2, z0); if (p) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_RED2, p[0], p[1], C.f / p[2] * 3.2, 0.55 * buzz); ctx.globalCompositeOperation = 'source-over'; } }
}
function drawSpots(t, k, target) {
  ctx.globalCompositeOperation = 'lighter';
  for (const s of [-1, 1]) {
    const sx = s * 7, sy = 9.4, sz = 1.5;
    const tx = target ? target[0] : s * 2 * Math.sin(t * 0.8 + s), tz = target ? target[2] : 0.5;
    const a = proj(sx, sy, sz), b = proj(tx, 0, tz); if (!a || !b) continue;
    const s1 = C.f / b[2] * (target ? 0.9 : 1.3);
    const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]); g.addColorStop(0, `rgba(255,250,235,${0.16 * k})`); g.addColorStop(1, `rgba(255,250,235,${0.04 * k})`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(a[0] - 6, a[1]); ctx.lineTo(a[0] + 6, a[1]); ctx.lineTo(b[0] + s1, b[1]); ctx.lineTo(b[0] - s1, b[1]); ctx.closePath(); ctx.fill();
    glow(GLOW_W, a[0], a[1], 40, 0.6 * k);
    const fg = ctx.createRadialGradient(b[0], b[1], 0, b[0], b[1], s1 * 1.1); fg.addColorStop(0, `rgba(255,250,235,${0.25 * k})`); fg.addColorStop(1, 'rgba(255,250,235,0)'); ctx.fillStyle = fg; ctx.beginPath(); ctx.ellipse(b[0], b[1], s1 * 1.1, s1 * 0.3, 0, 0, 7); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
}
function drawConfetti(t, t0, n = 150) {
  if (t < t0) return;
  const d = t - t0;
  const cols = ['#ffd24a', '#5b8cff', '#ffffff', '#ff5a5a', '#7ee0ff'];
  for (let i = 0; i < n; i++) {
    const x0 = -5 + hash(i * 1.7) * 10, z = -2 + hash(i * 2.9) * 5, delay = hash(i * 4.1) * 0.6;
    const dd = d - delay; if (dd < 0) continue;
    const y = 8.5 - dd * (0.9 + hash(i * 5.3) * 0.7) * 1.6, x = x0 + Math.sin(dd * 3 + i) * 0.25;
    if (y < 0) continue;
    const p = proj(x, y, z); if (!p) continue; const s = C.f / p[2] * 0.06;
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(dd * 5 + i); ctx.scale(1, Math.abs(Math.sin(dd * 7 + i)));
    ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(-s, -s * 0.5, s * 2, s); ctx.restore();
  }
}

// ================================================================ SCENES
let UI = [];
const ui = fn => UI.push(fn);
function camShake(c, a, t) { if (a <= 0) return c; c.x += noise1(t * 40) * a; c.y += noise1(t * 37 + 5) * a; return c; }
const ballAng = p => -p[0] / BALL_R;

// ---------------- scene 1: tryouts (0 – 5.45)
const BIGS1 = [{ x: 0.62, z: 0.95, s: 1.1, c: [136, 139, 148] }, { x: 1.18, z: 1.45, s: 1.16, c: BIGC }, { x: 1.7, z: 0.85, s: 1.12, c: [126, 130, 140] }];
function heroS1(t) {
  const o = { x: -0.3, y: 0, z: 0.2, h: 0, white: 1, glow: 0.6, scale: 0.8, id: 1 };
  let p;
  if (t < 0.3) { const k = clamp(t / 0.3); p = blend(FOLLOW, LAND, ease(k)); o.y = 0.3 * (1 - k * k); }
  else if (t < 0.74) p = blend(LAND, LOOKUP, ease(seg(t, 0.3, 0.6)));
  else {
    const jolt = Object.assign({}, LOOKUP); jolt.neck = -50; jolt.lean = -12;
    p = blend(blend(LOOKUP, jolt, ease(seg(t, 0.74, 0.79))), OUCH, ease(seg(t, 0.8, 0.95)));
    o.x -= 0.14 * easeOut(seg(t, 0.74, 1.05));
    o.dizzy = seg(t, 0.78, 0.88) * (1 - seg(t, 1.7, 2.0));
    if (t > 1.3) { o.h = turn(t, 1.3, 1.65, 0, -180); p = blend(OUCH, STAND, ease(seg(t, 1.35, 1.8))); }
    if (t > 2.5) p = blend(STAND, SADP, ease(seg(t, 2.5, 3.5)));
    if (t > 3.95) { const k = t - 3.95; o.x = -0.44 - 0.7 * k; p = blend(SADP, walkP(k * 1.4, 15, 42, 10), ease(seg(t, 3.95, 4.25))); }
  }
  o.pose = p; return o;
}
function coachS1(t) {
  const o = { x: -2.1, y: 0, z: -0.55, h: 0, col: OTH, outc: OTHO, cap: [34, 52, 104], whistle: 1, clip: 1, id: 2, scale: 1.02 };
  let p = Object.assign({}, XARMS); p.neck = -14 * ease(seg(t, 0.1, 0.4));
  if (t > 0.88) p = blend(p, WHISTLE, ease(seg(t, 0.88, 0.98)) * (1 - ease(seg(t, 1.12, 1.25))));
  if (t > 1.1 && t < 1.62) { const k = seg(t, 1.1, 1.62); o.x = lerp(-2.1, -1.35, ease(k)); p = blend(p, walkP(k * 1.6, 20, 2), Math.sin(Math.PI * k)); }
  if (t >= 1.62) {
    o.x = -1.35; const q = Object.assign({}, POINT); q.rsa += 5 * Math.sin(t * 10); q.lean += 2 * Math.sin(t * 7);
    p = blend(XARMS, q, ease(seg(t, 1.62, 1.8)));
    if (t > 3.05) p = blend(q, THUMB, ease(seg(t, 3.05, 3.25)));
    if (t > 3.85) p = blend(THUMB, XARMS, ease(seg(t, 3.85, 4.1)));
  }
  o.pose = p; return o;
}
function bigsS1(t, laughT0 = 0.8, laughT1 = 3.4) {
  return BIGS1.map((b, i) => {
    const o = { x: b.x, y: 0, z: b.z, h: 180, scale: b.s, col: b.c, outc: OTHO, id: 10 + i };
    let p = XARMS;
    const lk = seg(t, laughT0, laughT0 + 0.15) * (1 - seg(t, laughT1, laughT1 + 0.3));
    if (lk > 0) { const bob = Math.sin(t * 15 + i * 2); const q = Object.assign({}, i === 1 ? LAUGH2 : LAUGH); q.lean += 5 * bob; q.neck += 6 * bob; q.dy = 0.03 * Math.abs(bob); p = blend(XARMS, q, lk); }
    if (i === 0 && t > 3.95) { const q = Object.assign({}, WAVE); q.rsa += 14 * Math.sin(t * 13); p = blend(p, q, ease(seg(t, 3.95, 4.15))); }
    o.pose = p; return o;
  });
}
function ballS1(t) {
  const hd = M('h1', () => { const J = worldJ(heroS1(0.735)); return [J[6] + 0.05, J[7] + 0.26, 0.2]; });
  const hit = [RIM[0] - RIM_R - 0.07, RIM_Y + 0.1, 0.2];
  return pathAt([
    { t0: -0.25, t1: 0.45, p0: [-0.1, 2.0, 0.2], p1: hit, h: 1.0 },
    { t0: 0.45, t1: 0.74, p0: hit, p1: hd, h: 0.45 },
    { t0: 0.74, t1: 1.12, p0: hd, p1: [-1.25, BALL_R, 0.45], h: 0.62 },
    { t0: 1.12, t1: 1.46, p0: [-1.25, BALL_R, 0.45], p1: [-1.85, BALL_R, 0.62], h: 0.34 },
    { t0: 1.46, t1: 1.7, p0: [-1.85, BALL_R, 0.62], p1: [-2.15, BALL_R, 0.74], h: 0.13 },
    { t0: 1.7, t1: 2.5, p0: [-2.15, BALL_R, 0.74], p1: [-2.42, BALL_R, 0.84], h: 0, e: easeOut },
  ], t);
}
function camS1(t) {
  const A = look(0.7 + 0.05 * t, 2.15, -10.6, 0.7 + 0.05 * t, 2.0, 0.2, 44);
  const B = look(-0.42, 1.8, -8.5, -0.42, 1.5, 0.2, 44);
  const Cc = look(-0.8, 1.72, -7.9, -0.8, 1.45, 0.2, 44);
  let c = t < 3.8 ? mixCam(A, B, ease(seg(t, 0.9, 1.4))) : mixCam(B, Cc, ease(seg(t, 3.8, 5.45)));
  return camShake(Object.assign({}, c), 0.05 * pulse(t, 0.74, 0.02, 0.25) + 0.03 * pulse(t, 0.45, 0.02, 0.2), t);
}
function scene1(t) {
  scenePlace = 'gym'; FOG.col = [10, 11, 14]; FOG.dens = 0.012;
  setCam(camS1(t));
  drawGym(t, { deco: 'roster' });
  const hero = heroS1(t), coach = coachS1(t), bigs = bigsS1(t);
  const hp = { shake: rimShake(t, [0.45]) };
  drawHoop(hp, 'back');
  drawFigures([...bigs, coach, hero]);
  const b = ballS1(t); drawBall(b, ballAng(b) + t * 8);
  drawHoop(hp, 'front');
  sparks([RIM[0] - RIM_R, RIM_Y, 0.2], 0.45, t, 9);
  drawGymLights(t);
  ui(() => {
    bubble(['HAHAHA!'], headAnchor(bigs[1]), 0.95, 1.58, t, { cps: 40 });
    bubble(["YOU'RE TOO SMALL.", "YOU'LL NEVER MAKE THIS TEAM."], headAnchor(coach), 1.62, 3.85, t, { cps: 26 });
    bubble(['BYE, SHORTY!'], headAnchor(bigs[0]), 4.05, 5.28, t, { cps: 30 });
  });
}

// ---------------- scene 2: bedroom (5.45 – 9.32)
function heroS2(t) {
  const o = { x: -0.42, y: 0.53, z: 0.62, h: 0, white: 1, glow: 0.6, scale: 0.8, id: 1, noShadow: true };
  let p = Object.assign({}, SIT); p.lean += 1.5 * Math.sin(t * 2.4); p.neck += 2 * Math.sin(t * 2.4);
  if (t > 6.42) p = blend(p, SIT_UP, ease(seg(t, 6.42, 6.62)));
  if (t > 7.5) p = blend(SIT_UP, SIT_FIST, ease(seg(t, 7.5, 7.7)));
  if (t > 7.95) {
    o.y = 0; o.noShadow = false;
    const up = Object.assign({}, STAND); up.neck = -6;
    p = blend(Object.assign({}, SIT_FIST, { ground: 1 }), up, ease(seg(t, 7.95, 8.15)));
    if (t > 8.12) p = blend(up, BEND, ease(seg(t, 8.12, 8.26)) * (1 - ease(seg(t, 8.32, 8.46))));
    if (t > 8.46) { const k = t - 8.46; o.x = -0.42 + 2.2 * k * k / (k + 0.15) * 0.6; o.z = lerp(0.62, 1.25, ease(seg(t, 8.8, 9.32))); p = blend(up, runP(k * 2.1, 26, 10), ease(seg(t, 8.46, 8.6))); }
  }
  o.pose = p; return o;
}
function camS2(t) {
  const A = look(0.15, 1.25, -6.3, 0.15, 1.12, 0.6, 42), B = look(0.42, 1.3, -4.5, 0.42, 1.2, 0.6, 42), Cc = look(1.45, 1.3, -4.9, 1.45, 1.15, 0.9, 42);
  let c = t < 8.3 ? mixCam(A, B, ease(seg(t, 6.45, 7.9))) : mixCam(B, Cc, ease(seg(t, 8.3, 9.2)));
  return camShake(Object.assign({}, c), 0.025 * pulse(t, 6.42, 0.02, 0.4), t);
}
function scene2(t) {
  scenePlace = 'bed'; FOG.col = [8, 8, 12]; FOG.dens = 0.01;
  setCam(camS2(t));
  const fl = Math.max(pulse(t, 6.42, 0.015, 0.3), 0.6 * pulse(t, 6.62, 0.015, 0.25));
  drawBedroom(t, { flash: fl, door: ease(seg(t, 8.75, 9.05)) });
  const hero = heroS2(t);
  drawFigures([hero]);
  let b;
  if (t < 8.26) b = [0.14, BALL_R, 0.45]; else b = handBall(hero, 14, 0.06, 0.1);
  drawBall(b, 0.4);
  ui(() => bubble(["I'LL PROVE", 'THEM WRONG.'], headAnchor(hero, 0.3), 7.25, 8.75, t, { thought: true, cps: 26 }));
}

// ---------------- scene 3: rain court (9.32 – 12.52)
function heroS3(t) {
  const o = { x: -0.6, y: 0, z: 0.2, h: 0, white: 1, glow: 0.5, scale: 0.8, id: 1 };
  let p = STAND;
  if (t < 9.6) p = dribbleP(seg(t, 9.32, 9.62) * 1.0, STAND);
  let s = shotPose(t, 9.72); p = t < 9.6 ? p : s.pose; o.y = s.y;
  if (t > 10.3) { const ready = P({ lt: 14, rt: 8, lk: 26, rk: 22, lean: 10, neck: -6, lsa: 64, rsa: 70, lea: 40, rea: 36, lab: 6, rab: 6 }); p = blend(p, ready, ease(seg(t, 10.3, 10.6))); if (t > 10.85) p = blend(ready, HOLD, ease(seg(t, 10.85, 10.95))); }
  if (t > 10.7) { s = shotPose(t, 11.05, HOLD); if (t > 10.71) { p = t < 10.71 ? p : s.pose; o.y = s.y; } }
  if (t > 11.55) { const k = seg(t, 11.55, 11.95); o.x = lerp(-0.6, 0.28, easeIn(k)); p = blend(p, runP(k * 1.4, 34, 14), ease(seg(t, 11.55, 11.7))); }
  if (t > 11.95) { o.x = 0.28 + 0.25 * easeOut(seg(t, 11.95, 12.12)); const f = Object.assign({}, FALLEN); p = blend(runP(0.56, 34, 14), f, easeOut(seg(t, 11.95, 12.1))); if (t > 12.25) { const q = Object.assign({}, FALLEN); q.rsa = 60 - 70 * pulse(t, 12.32, 0.06, 0.16); q.rea = 40; q.lean = -20; q.neck = 30; p = blend(f, q, ease(seg(t, 12.2, 12.3))); } }
  o.pose = p; return o;
}
function ballS3(t, hero) {
  if (t < 9.38) return handsBall(heroS3(t), 0.08, -0.02);
  const R1 = M('r31', () => handsBall(heroS3(9.72), 0.06, 0.08)), R2 = M('r32', () => handsBall(heroS3(11.05), 0.06, 0.08));
  const C1 = M('c31', () => handsBall(heroS3(10.85), 0.1, 0.02));
  const hit = [RIM[0] - RIM_R + 0.02, RIM_Y + 0.13, 0.2];
  if (t < 9.6) { const k = seg(t, 9.38, 9.6), d = Math.abs(Math.cos(Math.PI * k)); const hb = handsBall(heroS3(t), 0.12, -0.15); return [hb[0], BALL_R + (hb[1] - BALL_R) * d, hb[2] - 0.1]; }
  if (t < 9.72) return handsBall(heroS3(t), 0.06, 0.08);
  if (t < 10.85) return pathAt([
    { t0: 9.72, t1: 10.13, p0: R1, p1: hit, h: 1.1 },
    { t0: 10.13, t1: 10.48, p0: hit, p1: [0.75, BALL_R, 0.3], h: 0.55 },
    { t0: 10.48, t1: 10.85, p0: [0.75, BALL_R, 0.3], p1: C1, h: 0.45 },
  ], t);
  if (t < 11.05) return handsBall(heroS3(t), 0.06, 0.06);
  const bd = [HOOP_X - 0.12, 3.35, 0.2], rr = [RIM[0] + 0.12, RIM_Y + 0.1, 0.2];
  return pathAt([
    { t0: 11.05, t1: 11.42, p0: R2, p1: bd, h: 1.0 },
    { t0: 11.42, t1: 11.55, p0: bd, p1: rr, h: 0.05 },
    { t0: 11.55, t1: 11.68, p0: rr, p1: [RIM[0] - RIM_R - 0.04, RIM_Y + 0.12, 0.2], h: 0.12 },
    { t0: 11.68, t1: 12.05, p0: [RIM[0] - RIM_R - 0.04, RIM_Y + 0.12, 0.2], p1: [1.15, BALL_R, 0.5], h: 0.2 },
    { t0: 12.05, t1: 12.3, p0: [1.15, BALL_R, 0.5], p1: [1.6, BALL_R, 0.7], h: 0.28 },
    { t0: 12.3, t1: 12.6, p0: [1.6, BALL_R, 0.7], p1: [2.0, BALL_R, 0.8], h: 0.1 },
  ], t);
}
function camS3(t) {
  const A = look(0.5, 1.9, -10.2 + 0.25 * seg(t, 9.32, 11.5), 0.5, 1.95, 0.4, 46), B = look(0.15, 1.3, -7.0, 0.15, 1.05, 0.3, 44);
  return camShake(Object.assign({}, mixCam(A, B, ease(seg(t, 11.6, 12.2)))), 0.04 * pulse(t, 10.13, 0.02, 0.2) + 0.05 * pulse(t, 12.1, 0.02, 0.3), t);
}
function scene3(t) {
  scenePlace = 'court'; FOG.col = [10, 11, 18]; FOG.dens = 0.012;
  setCam(camS3(t));
  drawRainCourt(t);
  drawSplashes(t, 50);
  const hero = heroS3(t);
  const hp = { style: 'street', shake: rimShake(t, [10.13, 11.55, 11.68]), board: [150, 156, 164] };
  drawHoop(hp, 'back');
  drawFigures([hero]);
  const b = ballS3(t, hero); drawBall(b, ballAng(b) + t * 6);
  drawHoop(hp, 'front');
  sparks([RIM[0] - RIM_R, RIM_Y, 0.2], 10.13, t, 8);
  // splash when he falls
  burst(311, 26, 12.08, t, 0.6, (i, a, bb, c, d, k) => { const th = a * Math.PI, v = 1.2 + 1.8 * bb; const x = 0.45 + Math.cos(th) * v * d * 0.8, y = 0.05 + Math.sin(th) * v * d - 4.9 * d * d, z = 0.2 + (c - 0.5) * 0.6; if (y < 0) return; const p = proj(x, y, z); if (!p) return; ctx.fillStyle = `rgba(200,214,240,${0.8 * (1 - k)})`; ctx.beginPath(); ctx.arc(p[0], p[1], C.f / p[2] * 0.02, 0, 7); ctx.fill(); });
  drawRainLamp();
  drawRain(t, 300, 0.3);
}

// ---------------- scene 4: dawn stairs (12.52 – 15.36)
function heroS4(t) {
  const o = { x: -2.9, y: 0, z: 0.0, h: 0, white: 1, glow: 0.55, scale: 0.8, id: 1, noShadow: true };
  let p;
  if (t < 13.88) { const k = seg(t, T_S4, 13.88); o.x = lerp(-3.0, 2.25, k); o.y = stairY(o.x); p = runP((t - T_S4) * 3.3, 38, 22); }
  else {
    o.x = 2.25; o.y = NSTEP * SR;
    const fist = P({ lt: 4, rt: -4, lk: 6, rk: 6, lean: -4, neck: -12, lsa: 10, rsa: 172, lea: 20, rea: 20, lab: 10, rab: 10 });
    p = blend(runP(0.2, 38, 22), fist, ease(seg(t, 13.88, 14.05)));
    if (t > 14.2) { o.h = turn(t, 14.2, 14.4, 0, -180); p = blend(fist, P({ lt: 3, rt: -3, lk: 4, rk: 4, lean: 6, neck: 18, lsa: 6, rsa: 6, lea: 10, rea: 10, lab: 6, rab: 6 }), ease(seg(t, 14.2, 14.4))); }
    if (t > 14.42) o.h = -180 + 22 * Math.sin((t - 14.42) * 18) * (1 - seg(t, 14.75, 14.85));
    if (t > 14.8) o.h = turn(t, 14.8, 14.95, -180, 0);
    if (t > 14.85) { const k = seg(t, 14.85, 15.02); p = blend(p, PUSH_UP, ease(k)); if (t > 15.02) p = blend(PUSH_UP, PUSH_DN, 0.5 - 0.5 * Math.cos((t - 15.02) * 13)); }
  }
  o.pose = p; return o;
}
function friendsS4(t) {
  const k = ease(seg(t, 13.55, 13.95));
  const f1 = { x: lerp(-3.3, -1.0, k), y: 0, z: -2.1, h: 0, col: OTH, outc: OTHO, controller: 1, id: 20, scale: 0.84 };
  const f2 = { x: lerp(-3.8, -0.45, k), y: 0, z: -2.35, h: 0, col: [128, 132, 142], outc: OTHO, id: 21, scale: 0.86 };
  f1.pose = k < 1 ? blend(HOLD, walkP(t * 1.8, 20, 4), Math.sin(Math.PI * k)) : HOLD;
  const wv = Object.assign({}, WAVE); wv.rsa += 16 * Math.sin(t * 12);
  f2.pose = k < 1 ? walkP(t * 1.8 + 0.4, 20, 4) : blend(STAND, wv, ease(seg(t, 13.95, 14.1)) * (1 - ease(seg(t, 15.0, 15.2))));
  return [f1, f2];
}
function camS4(t) {
  const hx = clamp(lerp(-3.0, 2.25, seg(t, T_S4, 13.88)), -3, 2.25), hy = stairY(hx);
  const A = look(hx - 0.2, hy + 1.5, -8.6, hx + 0.1, hy + 0.95, 0.0, 44);
  const Wd = look(0.75, 2.2, -10.9, 0.75, 1.9, 0.0, 46);
  return mixCam(A, Wd, ease(seg(t, 13.7, 14.15)));
}
function scene4(t) {
  scenePlace = 'stairs'; FOG.col = [60, 44, 64]; FOG.dens = 0.008;
  setCam(camS4(t));
  drawStairs(t);
  const hero = heroS4(t), fr = friendsS4(t);
  LIT = [255, 170, 120]; LITK = 0.0;
  drawFigures([...fr, hero]);
  LIT = null;
  // rim light on hero from the sun
  { const J = worldJ(hero); const p = proj(J[3], J[4], J[5]); if (p) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_ORG, p[0], p[1], C.f / p[2] * 1.2, 0.25); ctx.globalCompositeOperation = 'source-over'; } }
  drawStairRail();
  ui(() => bubble(['BRO, COME PLAY', 'GAMES WITH US!'], headAnchor(fr[1]), 13.98, 15.25, t, { cps: 30 }));
}

// ---------------- scene 5: night gym (15.36 – 18.20)
const S5_SHOTS = [16.62, 17.3, 17.86], S5_SWISH = [17.09, 17.73, 18.3];
function heroS5(t) {
  const o = { x: -0.95, y: 0, z: 0.25, h: 0, white: 1, glow: 0.6, scale: 0.8, id: 1 };
  let p;
  if (t < 16.25) { const m = Object.assign({}, MOP), w = Math.sin((t - T_S5) * 6.5); m.lsa += 16 * w; m.rsa += 16 * w; m.lean += 4 * w; p = m; o.x += 0.05 * w; }
  else {
    p = blend(MOP, BEND, ease(seg(t, 16.25, 16.38)));
    if (t > 16.38) p = blend(BEND, HOLD, ease(seg(t, 16.38, 16.48)));
    for (let i = 0; i < 3; i++) {
      const tr = S5_SHOTS[i];
      if (t > tr - 0.36) { const s = shotPose(t, tr, HOLD); p = s.pose; o.y = s.y; }
      if (i < 2 && t > tr + 0.3) { p = blend(p, BEND, ease(seg(t, tr + 0.3, tr + 0.4)) * (1 - ease(seg(t, tr + 0.42, tr + 0.52)))); if (t > tr + 0.42) p = blend(BEND, HOLD, ease(seg(t, tr + 0.42, tr + 0.52))); }
    }
  }
  o.pose = p; return o;
}
function ballsS5(t, hero) {
  const out = [];
  for (let i = 0; i < 3; i++) {
    const tr = S5_SHOTS[i], tb = i === 0 ? 16.42 : S5_SHOTS[i - 1] + 0.45, sw = S5_SWISH[i];
    if (t < tb) continue;
    if (t < tr) { out.push(handsBall(heroS5(t), 0.06, 0.07)); continue; }
    const R = M('r5' + i, () => handsBall(heroS5(tr), 0.06, 0.08));
    const top = [RIM[0], RIM_Y + 0.16, HOOP_Z], fl = [RIM[0] + 0.15, BALL_R, HOOP_Z + 0.1], rest = [RIM[0] + 0.55 + i * 0.27, BALL_R, HOOP_Z + 0.5 + i * 0.12];
    out.push(pathAt([
      { t0: tr, t1: sw - 0.03, p0: R, p1: top, h: 1.25 },
      { t0: sw - 0.03, t1: sw + 0.3, p0: top, p1: fl, h: 0, e: easeIn },
      { t0: sw + 0.3, t1: sw + 0.62, p0: fl, p1: [RIM[0] + 0.35 + i * 0.15, BALL_R, HOOP_Z + 0.3], h: 0.5 },
      { t0: sw + 0.62, t1: sw + 1.3, p0: [RIM[0] + 0.35 + i * 0.15, BALL_R, HOOP_Z + 0.3], p1: rest, h: 0, e: easeOut },
    ], t));
  }
  return out;
}
function camS5(t) { return look(0.45, 1.95, -9.9 + 0.6 * seg(t, T_S5, T_S6), 0.45, 1.9, 0.2, 46); }
function scene5(t) {
  scenePlace = 'gymN'; FOG.col = [6, 7, 10]; FOG.dens = 0.014;
  setCam(camS5(t));
  const LO = { night: 1, lampsOn: [-1.6], coneA: 0.13 };
  drawGym(t, Object.assign({ deco: 'roster' }, LO));
  // wet floor sheen
  ctx.globalCompositeOperation = 'lighter'; floorEllipse(-1.2, 0.3, 1.6, 0.5, 'rgba(120,140,180,0.07)'); ctx.globalCompositeOperation = 'source-over';
  // bucket + sign + cart
  box(0.15, 0.5, 0, 0.4, -0.75, -0.4, [214, 178, 40]); box(0.2, 0.45, 0.4, 0.5, -0.68, -0.47, [90, 92, 100]);
  BB(0.95, 0.38, -0.95, 0, () => { ctx.fillStyle = '#e8c630'; ctx.beginPath(); ctx.moveTo(-0.22, 0.38); ctx.lineTo(0, -0.38); ctx.lineTo(0.22, 0.38); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 0.02; ctx.stroke(); txt('WET', 0, 0.06, 0.08, '#1a1a1a'); txt('FLOOR', 0, 0.17, 0.08, '#1a1a1a'); });
  box(-1.85, -1.4, 0.12, 0.62, 0.55, 0.95, [60, 64, 76]);
  for (let i = 0; i < 4; i++) { const st = t > 16.38 ? 1 : 0, gone = i < (t > 17.6 ? 3 : t > 16.95 ? 2 : st); if (!gone) drawBall([-1.78 + i * 0.12, 0.74, 0.75], i); }
  const hero = heroS5(t);
  const nt = netAt(t, S5_SWISH);
  const hp = { net: nt.net, sway: nt.sway };
  drawHoop(hp, 'back');
  // mop
  if (t < 16.3) { const J = worldJ(hero), hb = jp(J, 14), w = Math.sin((t - T_S5) * 6.5); const head = [hb[0] + 0.42 + 0.2 * w, 0.03, hb[2] - 0.1]; line3(hb, head, '#9a7a50', 4); box(head[0] - 0.18, head[0] + 0.18, 0, 0.06, head[2] - 0.12, head[2] + 0.12, [200, 200, 196]); }
  else { const k = easeIn(seg(t, 16.3, 16.6)), an = lerp(1.2, 0.03, k); const bx = -0.4; line3([bx, 0.03, 0.2], [bx - Math.cos(an) * 1.35, 0.03 + Math.sin(an) * 1.35, 0.2], '#9a7a50', 4); box(bx - 0.18, bx + 0.18, 0, 0.06, 0.1, 0.3, [200, 200, 196]); }
  drawFigures([hero]);
  for (const b of ballsS5(t, hero)) drawBall(b, ballAng(b) + t * 6);
  drawHoop(hp, 'front');
  for (const s of S5_SWISH) drawFlash([RIM[0], RIM_Y - 0.2, HOOP_Z], s, t, 0.5, 0.3, GLOW_GOLD);
  drawGymLights(t, LO);
}

// ---------------- scene 6: tryouts again (18.20 – 21.04)
function heroS6(t) {
  const o = { x: -1.9, y: 0, z: 0.25, h: 0, white: 1, glow: 0.6, scale: 0.82, id: 1 };
  let p;
  if (t < 18.55) { const k = seg(t, T_S6, 18.55); o.x = lerp(-1.95, -0.62, k); p = runP((t - T_S6) * 3.0, 28, 14); p.rsa = 34; p.rea = 50; }
  else if (t < 18.78) { o.x = lerp(-0.62, -0.28, seg(t, 18.55, 18.78)); const c = P({ lt: 40, rt: -16, lk: 60, rk: 40, lean: 26, neck: -8, lsa: 30, rsa: 30, lea: 40, rea: 40, lab: 30, rab: 30 }); p = c; }
  else if (t < 19.22) { const k = seg(t, 18.78, 19.22); o.x = lerp(-0.28, 1.2, k); p = runP((t - 18.78) * 3.4, 36, 18); }
  else if (t < 19.62) { const k = seg(t, 19.22, 19.62); o.x = lerp(1.2, 1.5, k); o.y = 0.55 * Math.sin(Math.PI * k); p = P({ lt: 70, rt: -10, lk: 80, rk: 10, lean: 0, neck: -22, lsa: 30, rsa: 176, lea: 20, rea: 10, lab: 10, rab: 6 }); }
  else { o.x = 1.5; p = blend(LAND, STAND, ease(seg(t, 19.62, 19.9))); if (t > 20.1) { o.h = turn(t, 20.1, 20.4, 0, -180); const conf = Object.assign({}, STAND); conf.lean = -6; conf.neck = -8; p = blend(STAND, conf, ease(seg(t, 20.1, 20.4))); } }
  o.pose = p; return o;
}
function defS6(t) {
  const o = { x: 0.4, y: 0, z: 0.25, h: 180, col: BIGC, outc: OTHO, scale: 1.14, id: 30 };
  let p = GUARD;
  if (t > 18.55) { const k = seg(t, 18.55, 18.75); o.x = lerp(0.4, 0.1, ease(k)); p = blend(GUARD, LUNGE, ease(k)); }
  if (t > 18.75) { const k = seg(t, 18.75, 19.03); o.x = lerp(0.1, 0.25, k); p = blend(LUNGE, FALLEN, easeIn(k)); if (t > 19.03) p = FALLEN; }
  o.pose = p; return o;
}
function coachS6(t) {
  const o = { x: -2.25, y: 0, z: 1.55, h: 0, col: OTH, outc: OTHO, cap: [34, 52, 104], whistle: 1, clip: t < 19.94 ? 1 : 0, id: 2, scale: 1.02 };
  let p = Object.assign({}, XARMS); p.neck = -4;
  if (t > 19.6) { const q = Object.assign({}, XARMS); q.lean = -8; q.neck = -10; p = blend(p, q, ease(seg(t, 19.6, 19.8))); }
  if (t > 19.94) { const a = Object.assign({}, AMAZED); a.lean += 2 * Math.sin(t * 6); p = blend(p, a, ease(seg(t, 19.94, 20.1))); }
  o.pose = p; return o;
}
function bigsS6(t) {
  return [{ x: -0.95, z: 2.1, s: 1.12 }, { x: -3.45, z: 2.0, s: 1.16 }].map((b, i) => { const o = { x: b.x, y: 0, z: b.z, h: 0, scale: b.s, col: [126, 130, 140], outc: OTHO, id: 40 + i }; o.pose = t < 19.65 ? XARMS : blend(XARMS, AMAZED, ease(seg(t, 19.65 + i * 0.1, 19.85 + i * 0.1))); return o; });
}
function ballS6(t) {
  if (t < 19.1) {
    const hero = heroS6(t), J = worldJ(hero);
    const bnc = [T_S6, 18.36, 18.55, 18.74, 18.92, 19.1];
    let i = 0; while (i < bnc.length - 2 && t > bnc[i + 1]) i++;
    const k = seg(t, bnc[i], bnc[i + 1]), d = Math.abs(Math.cos(Math.PI * k));
    const side = (i === 2) ? lerp(0.12, -0.12, k) : (i > 2 ? -0.12 : 0.12);
    const hy = 0.82;
    return [J[0] + 0.26, BALL_R + (hy - BALL_R) * d, J[2] + side - 0.05];
  }
  if (t < 19.38) { const J = worldJ(heroS6(t)); return [J[42] + 0.05, J[43] + 0.1, J[44]]; }
  const R = M('r6', () => { const J = worldJ(heroS6(19.38)); return [J[42] + 0.05, J[43] + 0.1, J[44]]; });
  const top = [RIM[0], RIM_Y + 0.15, HOOP_Z];
  return pathAt([
    { t0: 19.38, t1: 19.56, p0: R, p1: top, h: 0.25 },
    { t0: 19.56, t1: 19.86, p0: top, p1: [RIM[0] + 0.1, BALL_R, HOOP_Z + 0.1], h: 0, e: easeIn },
    { t0: 19.86, t1: 20.2, p0: [RIM[0] + 0.1, BALL_R, HOOP_Z + 0.1], p1: [RIM[0] + 0.5, BALL_R, HOOP_Z + 0.4], h: 0.45 },
    { t0: 20.2, t1: 21.0, p0: [RIM[0] + 0.5, BALL_R, HOOP_Z + 0.4], p1: [RIM[0] + 1.0, BALL_R, HOOP_Z + 0.7], h: 0, e: easeOut },
  ], t);
}
function camS6(t) {
  const hx = heroS6(Math.min(t, 19.0)).x;
  const A = look(hx + 0.5, 1.75, -8.8, hx + 0.5, 1.55, 0.3, 44);
  const B = look(0.85, 2.15, -10.6, 0.85, 2.1, 0.3, 46);
  const Cc = look(-2.2, 1.85, -7.3, -2.2, 1.55, 1.5, 42);
  let c = t < 19.7 ? mixCam(A, B, ease(seg(t, 18.85, 19.25))) : mixCam(B, Cc, ease(seg(t, 19.7, 20.05)));
  return camShake(Object.assign({}, c), 0.05 * pulse(t, 19.03, 0.02, 0.3), t);
}
function scene6(t) {
  scenePlace = 'gym'; FOG.col = [10, 11, 14]; FOG.dens = 0.012;
  setCam(camS6(t));
  drawGym(t, { deco: 'roster' });
  const hero = heroS6(t), def = defS6(t), coach = coachS6(t), bigs = bigsS6(t);
  const nt = netAt(t, [19.56]); const hp = { net: nt.net, sway: nt.sway };
  drawHoop(hp, 'back');
  drawFigures([...bigs, coach, def, hero]);
  if (t > 19.94) { const k = easeIn(seg(t, 19.94, 20.25)); const J = worldJ(coach); const p0 = jp(J, 11); const y = lerp(p0[1], 0.02, k); BB(p0[0] + 0.1, y, p0[2] - 0.1, k * 160, () => { ctx.fillStyle = '#78542f'; ctx.fillRect(-0.1, -0.135, 0.2, 0.27); ctx.fillStyle = '#eceae6'; ctx.fillRect(-0.08, -0.1, 0.16, 0.21); }); }
  const b = ballS6(t); drawBall(b, ballAng(b) + t * 5);
  drawHoop(hp, 'front');
  drawDust([0.1, 0.05, 0.25], 19.03, t, 0.7);
  drawFlash([RIM[0], RIM_Y - 0.2, HOOP_Z], 19.56, t, 0.6, 0.35);
  drawGymLights(t);
  ui(() => bubble(['NO WAY...'], headAnchor(coach), 20.05, 21.0, t, { cps: 24 }));
}

// ---------------- scene 7: championship final (21.04 – 28.0)
const ft7 = t => t < T_REL7 ? t : t < T_SWISH7 ? T_REL7 + 0.3 * (t - T_REL7) : T_REL7 + 0.72 + (t - T_SWISH7);
const READY = P({ lt: 22, rt: 10, lk: 34, rk: 28, lean: 14, neck: -4, lsa: 40, rsa: 46, lea: 60, rea: 56, lab: 14, rab: 14 });
const u7 = t => { const k = seg(t, T_REL7, T_SWISH7); return k + 0.75 * Math.sin(2 * Math.PI * k) / (2 * Math.PI); };
function heroS7(t) {
  const f = ft7(t);
  const o = { x: -1.2, y: 0, z: 0.15, h: 0, white: 1, glow: 0.7, scale: 0.82, id: 1, jersey: BLUE_J, num: '7' };
  let p = READY;
  if (f > 21.62 && f < 22.42) p = dribbleP(((f - 21.62) / 0.29) % 1, READY);
  if (f > 21.62) o.x = lerp(-1.2, -1.55, ease(seg(f, 21.62, 22.2)));
  if (f > 22.2) o.x = lerp(-1.55, -2.3, ease(seg(f, 22.2, 22.45)));
  if (f > 22.42) { const s = shotPose(f, 22.9, READY); p = s.pose; o.y = s.y; }
  if (t > T_SWISH7) {
    o.h = turn(t, T_SWISH7, 25.55, 0, -90);
    const ch = Object.assign({}, CHEER); ch.lsa += 6 * Math.sin(t * 9); ch.rsa -= 6 * Math.sin(t * 9);
    p = blend(p, ch, ease(seg(t, T_SWISH7, 25.5)));
    if (t > 25.85) p = blend(ch, KNEEL2, ease(seg(t, 25.85, 26.15)));
    o.halo = seg(t, T_SWISH7, 25.8);
  }
  o.pose = p; return o;
}
function defS7(t) {
  const f = ft7(t), hx = heroS7(Math.min(t, T_REL7)).x;
  const o = { x: -0.3, y: 0, z: 0.15, h: 180, col: [118, 112, 118], outc: OTHO, scale: 1.14, id: 31, jersey: RED_J, num: '23' };
  o.x = Math.min(-0.3, hx + 0.9 + 0.25 * seg(f, 22.2, 22.6));
  let p = GUARD;
  if (f > 22.62) { const k = seg(f, 22.62, 23.15); o.y = 0.42 * Math.sin(Math.PI * k); const c = P({ lt: 8, rt: -4, lk: 20, rk: 16, lean: 12, neck: -16, lsa: 172, rsa: 160, lea: 6, rea: 16, lab: 10, rab: 10 }); p = blend(GUARD, c, ease(seg(f, 22.62, 22.76))); if (k >= 1) p = blend(c, STAND, ease(seg(f, 23.15, 23.4))); }
  if (t > T_SWISH7) p = blend(p, Object.assign({}, AMAZED, { lean: 24, neck: 30 }), ease(seg(t, T_SWISH7 + 0.1, 25.7)));
  o.pose = p; return o;
}
const OTH7 = [{ x: 0.85, z: 1.3, team: 0 }, { x: 1.45, z: 0.95, team: 1 }, { x: 1.15, z: -0.85, team: 0 }, { x: 0.35, z: -0.75, team: 1 }, { x: -3.7, z: -0.6, team: 0, inb: 1 }];
function othersS7(t) {
  const hx = heroS7(t).x;
  return OTH7.map((q, i) => {
    const o = { x: q.x, y: 0, z: q.z, h: 180, scale: 0.98 + 0.08 * hash(i * 3), col: q.team ? [118, 112, 118] : [150, 158, 176], outc: OTHO, id: 60 + i, jersey: q.team ? RED_J : BLUE_J, num: ['11', '4', '30', '14', '2'][i] };
    let p = READY;
    if (q.inb) { o.h = 0; p = t < 21.4 ? HOLD : blend(Object.assign({}, POINT, { lsa: 90, lea: 10 }), STAND, ease(seg(t, 21.5, 21.9))); }
    if (t > T_REL7 && t < T_SWISH7 + 0.2 && !q.inb) { const lu = Object.assign({}, READY); lu.neck = -34; lu.lean = 2; p = blend(READY, lu, ease(seg(t, T_REL7, 23.4))); }
    if (t > T_SWISH7 && !q.team) {
      const k = seg(t, T_SWISH7 + 0.15, 26.2), tx = hx + (i === 0 ? 0.75 : i === 2 ? -0.7 : 0.55 + 0.6 * i);
      o.x = lerp(q.x, tx, ease(k)); o.z = lerp(q.z, q.inb ? -0.4 : (i === 0 ? 0.6 : -0.3), ease(k)); o.h = k < 1 ? (tx < q.x ? 180 : 0) : -90;
      p = k < 1 ? runP((t - T_SWISH7) * 3, 36, 12) : Object.assign({}, CHEER, { dy: 0.0 });
      if (k >= 1) o.y = 0.3 * Math.abs(Math.sin((t - 26.2) * 7 + i));
    }
    if (t > T_SWISH7 && q.team) { p = blend(p, SADP, ease(seg(t, T_SWISH7 + 0.2, 25.9))); o.h = turn(t, 25.4, 26.0, 180, 90); }
    o.pose = p; return o;
  });
}
function ballS7(t) {
  const inb = M('inb', () => handsBall(othersS7(21.0)[4], 0.1, 0.02));
  if (t < 21.4) return inb;
  const H0 = M('h70', () => handsBall(heroS7(21.62), 0.12, 0.0));
  if (t < 21.62) return arcP(inb, H0, seg(t, 21.4, 21.62), 0.25);
  if (t < 22.42) { const f = t, J = worldJ(heroS7(t)); const ph = ((f - 21.62) / 0.29) % 1, d = Math.abs(Math.cos(Math.PI * ph)); return [J[42] + 0.08, BALL_R + (J[43] - 0.1 - BALL_R) * d, J[44] - 0.08]; }
  if (t < T_REL7) return handsBall(heroS7(t), 0.06, 0.08);
  const R = M('r7', () => handsBall(heroS7(T_REL7), 0.06, 0.08));
  const top = [RIM[0], RIM_Y + 0.06, HOOP_Z];
  if (t < T_SWISH7) return arcP(R, top, u7(t), 2.7);
  return pathAt([
    { t0: T_SWISH7, t1: 25.62, p0: top, p1: [RIM[0] + 0.12, BALL_R, HOOP_Z + 0.1], h: 0, e: easeIn },
    { t0: 25.62, t1: 26.0, p0: [RIM[0] + 0.12, BALL_R, HOOP_Z + 0.1], p1: [RIM[0] + 0.7, BALL_R, HOOP_Z + 0.4], h: 0.6 },
    { t0: 26.0, t1: 26.3, p0: [RIM[0] + 0.7, BALL_R, HOOP_Z + 0.4], p1: [RIM[0] + 1.1, BALL_R, HOOP_Z + 0.6], h: 0.25 },
    { t0: 26.3, t1: 27.5, p0: [RIM[0] + 1.1, BALL_R, HOOP_Z + 0.6], p1: [RIM[0] + 1.8, BALL_R, HOOP_Z + 0.8], h: 0, e: easeOut },
  ], t);
}
function camS7(t) {
  const est = look(-0.3, 3.3, -15.5, -0.3, 3.7, 1.5, 52);
  if (t < 21.45) return est;
  const med = tt => { const hx = heroS7(tt).x; return look(hx + 0.75, 1.85, -9.0, hx + 0.75, 1.65, 0.2, 44); };
  if (t < T_REL7) return med(t);
  if (t < 25.55) {
    const b = t < T_SWISH7 ? ballS7(t) : [RIM[0], RIM_Y - 0.25 * seg(t, T_SWISH7, 25.55), HOOP_Z];
    const fol = look(b[0] - 0.4, b[1] - 0.3, -5.0, b[0] + 0.2, b[1] + 0.05, 0.2, 46);
    return camShake(Object.assign({}, mixCam(med(T_REL7), fol, ease(seg(t, T_REL7, 23.3)))), 0.05 * pulse(t, T_SWISH7, 0.02, 0.3), t);
  }
  if (t < 25.95) return camShake(Object.assign({}, look(-0.6, 3.1, -14.8, -0.6, 3.6, 1.5, 52)), 0.08 * pulse(t, T_SWISH7, 0.02, 0.4), t);
  const hx = heroS7(t).x, k = seg(t, 25.95, 28.0);
  return look(hx + 0.35, 1.4, -6.5 + 1.3 * k, hx + 0.35, 1.15, 0.2, 44);
}
function drawFrontCrowd(t, cheer) {
  for (let i = -12; i <= 12; i++) {
    const x = i * 0.62 + hash(i * 5.1) * 0.2, z = -9.3 + hash(i * 2.7) * 0.4, jump = cheer * Math.max(0, Math.sin(t * 9 + i)) * 0.2;
    const p = proj(x, 1.25 + jump + hash(i) * 0.1, z); if (!p) continue; const s = C.f / p[2];
    ctx.fillStyle = '#050507'; ctx.beginPath(); ctx.arc(p[0], p[1], 0.13 * s, 0, 7); ctx.fill();
    rrect(p[0] - 0.24 * s, p[1] + 0.12 * s, 0.48 * s, 0.9 * s, 0.12 * s); ctx.fill();
    if (cheer > 0 && hash(i * 9.3) > 0.4) { ctx.strokeStyle = '#050507'; ctx.lineWidth = 0.08 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p[0] - 0.18 * s, p[1] + 0.2 * s); ctx.lineTo(p[0] - 0.3 * s, p[1] - 0.45 * s); ctx.moveTo(p[0] + 0.18 * s, p[1] + 0.2 * s); ctx.lineTo(p[0] + 0.3 * s, p[1] - 0.45 * s); ctx.stroke(); }
  }
}
function scene7(t) {
  scenePlace = 'arena'; FOG.col = [6, 6, 9]; FOG.dens = 0.016;
  setCam(camS7(t));
  const f = ft7(t), cheer = t > T_SWISH7 ? 1 : 0, tense = t > 22.5 && t < T_SWISH7 ? 1 : 0;
  drawArena(f, { cheer, tense });
  const clock = t < 21.9 ? '0:03' : t < 22.75 ? '0:02' : t < T_BUZZ ? '0:01' : '0:00';
  const buzz = t > T_BUZZ && t < T_BUZZ + 1.5 ? 0.5 + 0.5 * Math.sin(t * 28) : 0;
  drawScoreboard(t, t < T_SWISH7 ? 68 : 71, 69, clock, buzz);
  const hero = heroS7(t), def = defS7(t), oth = othersS7(t);
  const nt = netAt(t, [T_SWISH7]); const hp = { net: nt.net, sway: nt.sway, pad: [30, 60, 140], board: [228, 234, 242] };
  drawHoop(hp, 'back');
  drawFigures([...oth, def, hero]);
  const b = ballS7(t); drawBall(b, ballAng(b) + f * 7);
  // slow-mo motion trail
  if (t > T_REL7 && t < T_SWISH7) for (let i = 1; i <= 6; i++) { const q = arcP(M('r7', () => 0), [RIM[0], RIM_Y + 0.06, HOOP_Z], clamp(u7(t) - i * 0.012), 2.7); drawBall(q, 0, 0.12 * (1 - i / 7)); }
  drawHoop(hp, 'front');
  drawFlash([RIM[0], RIM_Y - 0.1, HOOP_Z], T_SWISH7, t, 1.6, 0.6);
  drawSpots(t, 0.9, t > T_SWISH7 ? [hero.x, 0, hero.z] : null);
  drawConfetti(t, T_SWISH7, 190);
  if (t < 21.45 || (t > 25.55 && t < 25.95)) drawFrontCrowd(t, cheer);
  if (t > 21.45 && t < 27.85 && !(t > 23.3 && t < 25.25)) ui(() => scoreBug(t, t < T_SWISH7 ? 68 : 71, 69, clock, buzz));
}

function scoreBug(t, home, away, clock, buzz) {
  const a = seg(t, 21.45, 21.7) * (1 - seg(t, 27.6, 27.85)), y = 236;
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(8,10,16,0.88)'; rrect(W / 2 - 200, y - 26, 400, 52, 12); ctx.fill();
  ctx.fillStyle = 'rgba(44,96,214,0.95)'; rrect(W / 2 - 200, y - 26, 130, 52, 12); ctx.fill();
  ctx.fillStyle = 'rgba(196,46,52,0.95)'; rrect(W / 2 + 70, y - 26, 130, 52, 12); ctx.fill();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '600 20px Oswald'; ctx.fillStyle = '#fff'; ctx.fillText('HOME', W / 2 - 160, y); ctx.fillText('AWAY', W / 2 + 160, y);
  const hp = pulse(t, T_SWISH7, 0.02, 0.6);
  ctx.font = '34px Anton'; ctx.fillStyle = hp > 0.05 ? '#ffd24a' : '#fff';
  ctx.save(); ctx.translate(W / 2 - 98, y + 1); ctx.scale(1 + 0.5 * hp, 1 + 0.5 * hp); ctx.fillText(String(home), 0, 0); ctx.restore();
  ctx.fillText(String(away), W / 2 + 98, y + 1);
  ctx.fillStyle = buzz > 0 ? `rgb(255,${60 + 80 * (1 - buzz)},60)` : '#ff5050'; ctx.font = '32px Anton'; ctx.fillText(clock, W / 2, y + 1);
  if (buzz > 0) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_RED2, W / 2, y, 120, 0.35 * buzz); ctx.globalCompositeOperation = 'source-over'; }
  ctx.restore();
}

// ---------------- scene 8: ten years later (28.0 – 42.78)
const HIPS = P({ lsa: 22, rsa: 22, lea: 100, rea: 100, lab: 46, rab: 46, lt: 4, rt: -4, lk: 4, rk: 4, neck: -2, lean: -2 });
const KNEEL_HOLD = P({ lt: 86, lk: 90, rt: -16, rk: 104, lean: 6, neck: 4, lsa: 34, rsa: 40, lea: 92, rea: 86, lab: -12, rab: -10 });
function kidS8(t) {
  const o = { x: -0.3, y: 0, z: 0.2, h: 0, white: 1, glow: 0.6, scale: 0.68, id: 50 };
  const s = shotPose(t, 28.12); let p = s.pose; o.y = s.y;
  if (t > 28.45) p = blend(p, LOOKUP, ease(seg(t, 28.45, 28.7)));
  if (t > 29.04) {
    const jolt = Object.assign({}, LOOKUP); jolt.neck = -50; jolt.lean = -12;
    p = blend(blend(LOOKUP, jolt, ease(seg(t, 29.04, 29.09))), OUCH, ease(seg(t, 29.1, 29.25)));
    o.x -= 0.12 * easeOut(seg(t, 29.04, 29.3)); o.dizzy = seg(t, 29.08, 29.18) * (1 - seg(t, 29.9, 30.2));
  }
  if (t > 29.7) { o.h = turn(t, 29.7, 30.0, 0, -180); p = blend(OUCH, SADP, ease(seg(t, 29.75, 30.1))); }
  if (t > 30.7) { const k = seg(t, 30.7, 31.85); o.x = lerp(-0.42, -1.4, k); p = blend(SADP, walkP((t - 30.7) * 1.5, 14, 40, 9), Math.min(1, Math.sin(Math.PI * k) * 3)); }
  if (t > 31.85) { o.x = -1.4; p = SADP; }
  if (t > 32.2) { const q = Object.assign({}, STAND); q.neck = -10; q.lean = -2; p = blend(SADP, q, ease(seg(t, 32.2, 32.7))); }
  if (t > 35.45) { const q = Object.assign({}, STAND); q.neck = -50; q.lean = -8; const q0 = Object.assign({}, STAND, { neck: -10, lean: -2 }); p = blend(q0, q, ease(seg(t, 35.45, 35.8)) * (1 - ease(seg(t, 36.9, 37.25)))); }
  if (t > 38.3) { const q0 = Object.assign({}, STAND, { neck: -10, lean: -2 }), take = Object.assign({}, HOLD, { lsa: 70, rsa: 74, lea: 40, rea: 36, neck: -6 }); p = blend(q0, take, ease(seg(t, 38.3, 38.55))); if (t > 38.8) p = blend(take, HUG, ease(seg(t, 38.8, 39.0))); }
  if (t > 40.25) { const k = seg(t, 40.25, 40.7); o.y = 0.2 * Math.sin(Math.PI * k); const j = Object.assign({}, HUG, { lt: 20 * Math.sin(Math.PI * k), lk: 40 * Math.sin(Math.PI * k), neck: -14 }); p = j; }
  o.pose = p; return o;
}
function coachS8(t) {
  const o = { x: -2.2, y: 0, z: 0.2, h: 0, white: 1, glow: 0.7, scale: 1.0, id: 51, cap: [34, 52, 104], whistle: 1 };
  let p = HIPS;
  if (t > 30.2) p = blend(HIPS, BEND, ease(seg(t, 30.2, 30.38)));
  if (t > 30.42) p = blend(BEND, HOLD, ease(seg(t, 30.42, 30.62)));
  if (t > 31.55) p = blend(HOLD, KNEEL_HOLD, ease(seg(t, 31.55, 32.05)));
  if (t > 32.6 && t < 35.4) { const q = Object.assign({}, KNEEL_HOLD); q.lean += 2.5 * Math.sin(t * 7); q.neck += 3 * Math.sin(t * 5); p = q; }
  if (t > 35.4) p = blend(KNEEL_HOLD, Object.assign({}, KNEEL_UP, { lsa: 34, lea: 92, lab: -12 }), ease(seg(t, 35.4, 35.7)) * (1 - ease(seg(t, 36.85, 37.2))));
  if (t > 37.3 && t < 38.3) { const q = Object.assign({}, KNEEL_HOLD); q.lean += 2.5 * Math.sin(t * 7); p = q; }
  if (t > 38.3) p = blend(KNEEL_HOLD, KNEEL_GIVE, ease(seg(t, 38.3, 38.55)));
  if (t > 38.85) { p = blend(KNEEL_GIVE, KNEEL, ease(seg(t, 38.85, 39.15))); if (t < 40.2) { p = Object.assign({}, p); p.lean += 2 * Math.sin(t * 7); } }
  o.pose = p; return o;
}
function bigsS8(t) {
  return [{ x: 0.55, z: 1.25, s: 1.0 }, { x: 1.15, z: 1.55, s: 1.06 }].map((b, i) => {
    const o = { x: b.x, y: 0, z: b.z, h: 180, scale: b.s, col: [128, 132, 142], outc: OTHO, id: 70 + i };
    let p = XARMS; const lk = seg(t, 29.1, 29.25) * (1 - seg(t, 30.9, 31.2));
    if (lk > 0) { const bob = Math.sin(t * 15 + i * 2); const q = Object.assign({}, i ? LAUGH2 : LAUGH); q.lean += 5 * bob; q.neck += 6 * bob; q.dy = 0.03 * Math.abs(bob); p = blend(XARMS, q, lk); }
    o.pose = p; return o;
  });
}
function ballS8(t) {
  const R = M('r8', () => handsBall(kidS8(28.12), 0.06, 0.08));
  if (t < 28.12) return handsBall(kidS8(t), 0.06, 0.08);
  const hd = M('h8', () => { const J = worldJ(kidS8(29.035)); return [J[6] + 0.04, J[7] + 0.24, 0.2]; });
  const hit = [RIM[0] - RIM_R - 0.06, RIM_Y + 0.02, HOOP_Z];
  if (t < 30.25) return pathAt([
    { t0: 28.12, t1: 28.45, p0: R, p1: hit, h: 0.55 },
    { t0: 28.45, t1: 29.04, p0: hit, p1: hd, h: 0.95 },
    { t0: 29.04, t1: 29.45, p0: hd, p1: [-1.05, BALL_R, 0.15], h: 0.55 },
    { t0: 29.45, t1: 29.78, p0: [-1.05, BALL_R, 0.15], p1: [-1.6, BALL_R, 0.1], h: 0.28 },
    { t0: 29.78, t1: 30.25, p0: [-1.6, BALL_R, 0.1], p1: [-1.88, BALL_R, 0.08], h: 0, e: easeOut },
  ], t);
  if (t < 30.45) return L3([-1.88, BALL_R, 0.08], handsBall(coachS8(30.45), 0.12, 0.04), ease(seg(t, 30.25, 30.45)));
  if (t < 38.55) return handsBall(coachS8(t), 0.12, 0.04);
  if (t < 38.8) return L3(handsBall(coachS8(t), 0.16, 0.04), handsBall(kidS8(38.8), 0.1, 0.03), ease(seg(t, 38.55, 38.8)));
  return handsBall(kidS8(t), 0.1, 0.03);
}
function camS8(t) {
  const A = look(0.55, 2.15, -10.4, 0.55, 2.0, 0.2, 44);
  const B = look(-0.75, 1.8, -9.0, -0.75, 1.55, 0.2, 44);
  const k2 = seg(t, 32.4, 41.0);
  const C2 = look(-1.85, 1.2, -5.95 + 0.45 * k2, -1.85, 1.0, 0.2, 40);
  const D = look(-1.85, 1.6, -5.3, -1.85, 2.1, 3.4, 40);
  if (t < 30.6) return mixCam(A, B, ease(seg(t, 29.35, 30.4)));
  if (t < 35.45) return mixCam(B, C2, ease(seg(t, 30.6, 32.4)));
  if (t < 37.4) return mixCam(C2, D, ease(seg(t, 35.45, 36.0)) * (1 - ease(seg(t, 36.85, 37.4))));
  const E = look(-1.85, 1.5, -6.9, -1.85, 1.2, 0.2, 40);
  return mixCam(C2, E, ease(seg(t, 41.0, 42.78)));
}
function scene8(t) {
  scenePlace = 'gym'; FOG.col = [10, 11, 14]; FOG.dens = 0.012;
  setCam(camS8(t));
  drawGym(t, { deco: 'jersey', shine: seg(t, 35.7, 36.7) * 1.4 - 0.2 });
  const kid = kidS8(t), coach = coachS8(t), bigs = bigsS8(t);
  const hp = { shake: rimShake(t, [28.45]) };
  drawHoop(hp, 'back');
  drawFigures([...bigs, coach, kid]);
  const b = ballS8(t); drawBall(b, ballAng(b) + (t < 30.3 ? t * 8 : 0));
  drawHoop(hp, 'front');
  sparks([RIM[0] - RIM_R, RIM_Y, HOOP_Z], 28.45, t, 8);
  drawGymLights(t);
  ui(() => {
    bubble(['TOO SMALL!', 'GO HOME!'], headAnchor(bigs[0]), 29.2, 30.75, t, { cps: 30 });
    bubble(['THEY SAID I WAS', 'TOO SMALL TOO.'], headAnchor(coach, 0.3), 32.7, 35.45, t, { cps: 22 });
    bubble(['PRACTICE STARTS AT 6 AM.', "DON'T BE LATE."], headAnchor(coach, 0.3), 37.4, 40.35, t, { cps: 24 });
  });
}

// ================================================================ frame
let VIGN = null;
function vignette(a = 1) {
  if (!VIGN) { VIGN = document.createElement('canvas'); VIGN.width = W; VIGN.height = H; const g = VIGN.getContext('2d'); const gr = g.createRadialGradient(W / 2, H * 0.48, H * 0.22, W / 2, H * 0.5, H * 0.72); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.75)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  ctx.globalAlpha = a; ctx.drawImage(VIGN, 0, 0); ctx.globalAlpha = 1;
}
function endCard(t) {
  if (t < 40.95) return;
  const a = seg(t, 40.95, 41.35);
  ctx.fillStyle = `rgba(0,0,0,${0.72 * a})`; ctx.fillRect(0, 0, W, H);
  const l1 = seg(t, 41.07, 41.25), l2 = seg(t, 41.5, 41.68);
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (l1 > 0) { ctx.save(); ctx.globalAlpha = l1; ctx.translate(W / 2, 560); const s = 1.25 - 0.25 * easeOutBack(l1); ctx.scale(s, s); ctx.font = '62px Anton'; ctx.fillStyle = '#ffffff'; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 16; ctx.fillText("DON'T LET ANYONE", 0, 0); ctx.restore(); }
  if (l2 > 0) { ctx.save(); ctx.globalAlpha = l2; ctx.translate(W / 2, 645); const s = 1.25 - 0.25 * easeOutBack(l2); ctx.scale(s, s); ctx.font = '62px Anton'; ctx.globalCompositeOperation = 'lighter'; glow(GLOW_GOLD, 0, 0, 260, 0.25 * l2); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#ffd24a'; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 16; ctx.fillText('DECIDE YOUR LIMITS.', 0, 0); ctx.restore(); }
  ctx.restore();
}
function transitions(t) {
  let blk = 0;
  if (t > 5.22 && t < T_S2) blk = seg(t, 5.22, T_S2); else if (t >= T_S2 && t < 5.72) blk = 1 - seg(t, T_S2, 5.72);
  if (t > 27.75 && t < T_S8) blk = seg(t, 27.75, T_S8); else if (t >= T_S8 && t < 28.3) blk = 1 - seg(t, T_S8, 28.3);
  if (blk > 0) { ctx.fillStyle = `rgba(0,0,0,${blk})`; ctx.fillRect(0, 0, W, H); }
  const wf = Math.max(0.7 * pulse(t, T_S3, 0.01, 0.22), 0.55 * pulse(t, T_S7, 0.01, 0.3), 0.6 * pulse(t, T_SWISH7, 0.01, 0.35), 0.25 * pulse(t, T_S4, 0.01, 0.12), 0.25 * pulse(t, T_S5, 0.01, 0.12), 0.25 * pulse(t, T_S6, 0.01, 0.12));
  if (wf > 0) { ctx.fillStyle = `rgba(255,255,255,${wf})`; ctx.fillRect(0, 0, W, H); }
}
function post(t) {
  ctx.globalAlpha = 0.045; ctx.globalCompositeOperation = 'overlay';
  const ox = (hash(Math.floor(t * 30)) * 256) | 0, oy = (hash(Math.floor(t * 30) + 7) * 256) | 0;
  for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) ctx.drawImage(GRAIN, x, y);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
function renderFrame(t) {
  CUR_T = t; UI = [];
  ctx.save();
  if (t < T_S2) scene1(t); else if (t < T_S3) scene2(t); else if (t < T_S4) scene3(t); else if (t < T_S5) scene4(t);
  else if (t < T_S6) scene5(t); else if (t < T_S7) scene6(t); else if (t < T_S8) scene7(t); else scene8(t);
  ctx.restore();
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  vignette(t > T_S7 && t < T_S8 ? 0.8 : 1);
  for (const f of UI) f();
  label('NIGHT 1', 9.42, 12.4, t); label('DAY 64', 12.6, 15.3, t); label('DAY 213', 15.45, 18.12, t);
  label('1 YEAR LATER', 18.26, 20.0, t); label('THE FINAL', 21.12, 22.6, t); label('10 YEARS LATER', 28.15, 30.3, t);
  drawCounter(t);
  endCard(t);
  transitions(t);
  post(t);
}
function initScene() {
  GLOW_WARM = makeGlow([255, 190, 110], 128, 0); GLOW_COOL = makeGlow([170, 200, 255], 128, 0); GLOW_ORG = makeGlow([255, 140, 60], 128, 0);
  GLOW_GRN = makeGlow([60, 255, 120], 128, 0); GLOW_RED2 = makeGlow([255, 50, 40], 128, 0); GLOW_GOLD = makeGlow([255, 210, 90], 128, 0); GLOW_BLU = makeGlow([80, 140, 255], 128, 0);
}
