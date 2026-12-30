// scene.js — "QUIET ≠ WEAK": the loud champion of the arm-wrestling table calls out the
// quiet kid on the bench. Flashback: one partied, one trained. The rematch, the slam.
'use strict';
ITEM = 'none';
const T_S2 = 4.9, T_GO = 8.03, T_FB = 9.3, T_FB2 = 11.4, T_FB3 = 13.8, T_FB4 = 15.6, T_FB5 = 17.8, T_S4 = 20.3, T_SLAM = 26.95, T_S5 = 27.4, T_SHAKE = 29.4, T_WALK = 31.4, T_CARD = 33.6, T_END = 38.0;
let CUR_T = 0;
let GLOW_WARM = null, GLOW_COOL = null, GLOW_ORG = null, GLOW_GRN = null, GLOW_RED2 = null, GLOW_GOLD = null, GLOW_BLU = null, GLOW_MOON = null, GLOW_PINK = null, GLOW_CYAN = null, GLOW_PURP = null;
const OTH = [146, 149, 158], OTHO = [20, 21, 26];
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

function scrDir(F) {
  const hx = F.WJ[6], hy = F.WJ[7], hz = F.WJ[8];
  const p = proj(hx + F.fx * 0.3, hy, hz + F.fz * 0.3); if (!p) return 0;
  return (p[0] - F.SJ[6]) / (0.3 * F.scale);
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
function drawCone(lx, ly, lz, wTop, wBot, col, a, y1 = 0) {
  const pT = proj(lx, ly, lz), pB = proj(lx, y1, lz); if (!pT || !pB) return;
  const g = ctx.createLinearGradient(0, pT[1], 0, pB[1]); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
  ctx.globalCompositeOperation = 'lighter';
  fillPoly([[lx - wTop, ly, lz], [lx + wTop, ly, lz], [lx + wBot, y1, lz], [lx - wBot, y1, lz]], g);
  ctx.globalCompositeOperation = 'source-over';
}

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

// ---------------------------------------------------------------- shared env helpers
function glowAt(img, x, y, z, r, a) { const p = proj(x, y, z); if (!p) return; ctx.globalCompositeOperation = 'lighter'; glow(img, p[0], p[1], C.f / p[2] * r, a); ctx.globalCompositeOperation = 'source-over'; }
function wallText(s, x, y, z, size, col, font = 'Anton') { BB(x, y, z, 0, () => txt(s, 0, 0, size, col, font)); }
const LAMP_O = [-1.4, 4.4, 1.4];
function drawStreet(t, o = {}) {
  const hz = horizonY();
  const g = ctx.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#05060b'); g.addColorStop(1, '#1a1e32');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  drawSkyline(40, [12, 14, 24], 0.4, [255, 200, 130]);
  // brick wall with closed shutters
  const bz = 2.6;
  quad(-14, 14, 0, 4.2, bz, vgrad(4.2, 0, bz, [44, 30, 30], [62, 42, 38]));
  for (let y = 0.15; y < 4.2; y += 0.15) line3([-14, y, bz - 0.005], [14, y, bz - 0.005], 'rgba(20,12,12,0.35)', 1);
  for (const sx of [-4.2, -0.4, 3.4]) { quad(sx - 1.2, sx + 1.2, 0, 2.4, bz - 0.01, '#5a5e66'); for (let y = 0.1; y < 2.4; y += 0.1) line3([sx - 1.2, y, bz - 0.015], [sx + 1.2, y, bz - 0.015], 'rgba(30,32,38,0.6)', 1); quad(sx - 1.3, sx + 1.3, 2.4, 2.75, bz - 0.012, '#24262c'); }
  wallText('CLOSED', -0.4, 2.57, bz - 0.02, 0.2, 'rgba(220,60,60,0.8)');
  // sidewalk + curb + road
  fquad(-20, 20, 1.0, bz, 0.12, '#2c2e36'); quad(-20, 20, 0, 0.12, 1.0, '#3a3c44');
  for (let x = -20; x < 20; x += 1.2) line3([x, 0.121, 1.0], [x, 0.121, bz], 'rgba(10,10,14,0.4)', 1);
  fquad(-20, 20, -20, 1.0, 0, vgrad(0, 0, -6, [18, 20, 26], [32, 34, 42]));
  for (let x = -20; x < 20; x += 2.0) fquad(x, x + 1.0, -1.6, -1.5, 0.002, 'rgba(200,190,120,0.35)');
  for (const [px, pz, rx, rz] of [[-0.8, -0.3, 1.2, 0.3], [1.6, -1.2, 0.9, 0.25], [-3.0, 0.4, 0.8, 0.2]]) {
    floorEllipse(px, pz, rx, rz, 'rgba(60,66,90,0.6)');
    const d = Math.abs(px - LAMP_O[0]); floorEllipse(px, pz, rx * 0.6, rz * 0.6, rgba([255, 196, 120], 0.3 * Math.max(0, 1 - d / 3)));
  }
  // lamp post
  box(LAMP_O[0] - 0.65, LAMP_O[0] - 0.57, 0.12, 4.52, LAMP_O[2] - 0.04, LAMP_O[2] + 0.04, [44, 46, 54]);
  box(LAMP_O[0] - 0.65, LAMP_O[0] + 0.1, 4.46, 4.54, LAMP_O[2] - 0.03, LAMP_O[2] + 0.03, [44, 46, 54]);
  box(LAMP_O[0] - 0.2, LAMP_O[0] + 0.2, 4.34, 4.46, LAMP_O[2] - 0.12, LAMP_O[2] + 0.12, [30, 30, 34]);
  glowAt(GLOW_WARM, LAMP_O[0], 4.32, LAMP_O[2], 1.2, 0.9); glowAt(GLOW_WARM, LAMP_O[0], 4.32, LAMP_O[2], 3.2, 0.25);
  { const p = proj(LAMP_O[0], 0.12, LAMP_O[2]); if (p) { const s = C.f / p[2]; ctx.globalCompositeOperation = 'lighter'; const g2 = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], s * 2.4); g2.addColorStop(0, 'rgba(255,190,110,0.3)'); g2.addColorStop(1, 'rgba(255,190,110,0)'); ctx.fillStyle = g2; ctx.beginPath(); ctx.ellipse(p[0], p[1], s * 2.4, s * 0.6, 0, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; } }
}
function drawStreetLamp() { drawCone(LAMP_O[0], 4.32, LAMP_O[2], 0.2, 2.0, [255, 196, 120], 0.16, 0.12); }
const BR = { wz: 1.7, ceil: 2.9 };
function drawBedroom(t, o = {}) {
  const wz = BR.wz, m = o.morning ? 1 : 0;
  ctx.fillStyle = '#050508'; ctx.fillRect(0, 0, W, H);
  fquad(-8, 8, -10, wz, BR.ceil, rgb(mix([14, 14, 24], [96, 90, 84], m)));
  quad(-8, 8, 0, BR.ceil, wz, vgrad(BR.ceil, 0, wz, mix([26, 28, 50], [176, 160, 140], m), mix([34, 36, 60], [200, 182, 156], m)));
  quad(-8, 8, 0, 0.12, wz - 0.004, rgb(mix([18, 16, 26], [110, 90, 70], m)));
  // window
  const wx0 = -0.15, wx1 = 0.95, wy0 = 1.0, wy1 = 2.15;
  quad(wx0 - 0.07, wx1 + 0.07, wy0 - 0.07, wy1 + 0.07, wz - 0.004, rgb(mix([20, 18, 28], [230, 226, 220], m)));
  if (m) quad(wx0, wx1, wy0, wy1, wz - 0.006, vgrad(wy1, wy0, wz, [150, 196, 240], [255, 230, 180]));
  else {
    quad(wx0, wx1, wy0, wy1, wz - 0.006, vgrad(wy1, wy0, wz, [10, 14, 34], [30, 34, 64]));
    const p = proj(0.62, 1.86, wz - 0.007); if (p) { const s = C.f / p[2]; ctx.globalCompositeOperation = 'lighter'; glow(GLOW_MOON || GLOW_COOL, p[0], p[1], s * 0.8, 0.6); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#eef0ff'; ctx.beginPath(); ctx.arc(p[0], p[1], s * 0.1, 0, 7); ctx.fill(); }
  }
  { const a = proj(wx0, wy1, wz), b = proj(wx1, wy0, wz);
    if (a && b) { ctx.save(); ctx.beginPath(); ctx.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.clip();
      for (let i = 0; i < 16; i++) { const bx = a[0] + (b[0] - a[0]) * (i / 16), bh = (b[1] - a[1]) * (0.15 + 0.3 * hash(i * 3.3)); ctx.fillStyle = rgb(mix([12, 14, 30], [150, 170, 200], m)); ctx.fillRect(bx, b[1] - bh, (b[0] - a[0]) / 16 + 1, bh); if (!m) for (let k = 0; k < 6; k++) if (hash(i * 17 + k) > 0.6) { ctx.fillStyle = 'rgba(255,214,140,0.8)'; ctx.fillRect(bx + 2 + (k % 2) * 6, b[1] - bh + 4 + Math.floor(k / 2) * 9, 3, 4); } }
      ctx.restore(); } }
  line3([(wx0 + wx1) / 2, wy0, wz - 0.008], [(wx0 + wx1) / 2, wy1, wz - 0.008], rgb(mix([20, 18, 28], [230, 226, 220], m)), 4); line3([wx0, 1.6, wz - 0.008], [wx1, 1.6, wz - 0.008], rgb(mix([20, 18, 28], [230, 226, 220], m)), 4);
  for (const [c0, c1] of [[wx0 - 0.32, wx0 + 0.02], [wx1 - 0.02, wx1 + 0.32]]) { quad(c0, c1, 0.75, 2.3, wz - 0.03, rgb(mix([40, 34, 70], [90, 120, 190], m))); for (let k = 1; k < 4; k++) line3([c0 + (c1 - c0) * k / 4, 0.75, wz - 0.032], [c0 + (c1 - c0) * k / 4, 2.3, wz - 0.032], 'rgba(0,0,0,0.25)', 2); }
  // poster: the champ's own photo
  BB(1.42, 1.6, wz - 0.01, 0, (s) => {
    ctx.fillStyle = m ? '#3a1820' : '#1c0c12'; ctx.fillRect(-0.3, -0.42, 0.6, 0.84);
    ctx.globalAlpha = m ? 1 : 0.55; txt('#1', 0, -0.12, 0.34, '#ffd24a'); txt('CHAMP', 0, 0.22, 0.12, '#fff'); ctx.globalAlpha = 1;
  });
  // door
  const dop = o.door || 0, hx = 2.75;
  quad(1.92, 2.78, 0, 2.15, wz - 0.004, '#1a1410');
  if (dop > 0) quad(1.95, 2.75, 0, 2.1, wz - 0.006, vgrad(2.1, 0, wz, [120, 100, 80], [70, 56, 44]));
  { const an = dop * 1.2, ex = hx - 0.8 * Math.cos(an), ez = wz - 0.8 * Math.sin(an);
    fillPoly([[hx, 0, wz - 0.01], [ex, 0, ez], [ex, 2.1, ez], [hx, 2.1, wz - 0.01]], rgb(mix([60, 42, 30], [140, 100, 70], m))); }
  // floor + rug
  fquad(-8, 8, -10, wz, 0, vgrad(0, 0, -4, mix([36, 28, 30], [130, 100, 76], m), mix([56, 42, 40], [160, 124, 94], m)));
  for (let z = -6; z < wz; z += 0.22) line3([-8, 0.001, z], [8, 0.001, z], 'rgba(0,0,0,0.16)', 1);
  fquad(-1.3, 1.5, -0.7, 0.95, 0.003, rgb(mix([60, 30, 44], [150, 60, 66], m)));
  // moonlight / sunlight patch on the floor
  ctx.globalCompositeOperation = 'lighter';
  fillPoly([[wx0 + 0.1, 0.004, -0.2], [wx1 + 0.4, 0.004, -0.2], [wx1 + 0.9, 0.004, -1.2], [wx0 + 0.6, 0.004, -1.2]], m ? 'rgba(255,220,150,0.28)' : 'rgba(120,140,220,0.12)');
  ctx.globalCompositeOperation = 'source-over';
  // desk
  box(1.05, 1.8, 0.66, 0.72, 1.1, 1.62, mix([60, 44, 34], [140, 104, 76], m)); box(1.1, 1.16, 0, 0.66, 1.14, 1.58, mix([46, 34, 26], [110, 80, 60], m)); box(1.69, 1.75, 0, 0.66, 1.14, 1.58, mix([46, 34, 26], [110, 80, 60], m));
  box(1.2, 1.36, 0.72, 0.86, 1.2, 1.5, [60, 110, 170]);
  // bed
  box(-2.7, -0.22, 0.1, 0.34, 0.05, 1.66, mix([60, 42, 34], [140, 100, 76], m)); box(-2.7, -0.22, 0, 0.1, 0.05, 1.66, mix([36, 26, 22], [90, 64, 50], m));
  box(-2.66, -0.26, 0.34, 0.5, 0.08, 1.62, mix([120, 124, 150], [226, 226, 236], m));
  box(-2.62, -2.12, 0.5, 0.64, 0.5, 1.4, mix([150, 150, 176], [240, 240, 248], m));
  box(-2.78, -2.7, 0, 1.15, 0.05, 1.66, mix([46, 32, 26], [110, 80, 60], m));
}
function drawBlanket(o = {}, m = 0) { // drawn over the sleeping boy
  const x0 = o.x0 ?? -2.12, top = o.top ?? 0.68;
  fillPoly([[x0, 0.5, 0.06], [-0.24, 0.5, 0.06], [-0.24, top - 0.04, 0.06], [x0 + 0.1, top, 0.06]], rgb(mix([36, 54, 100], [60, 96, 170], m)));
  box(x0, -0.24, 0.5, top - 0.03, 0.06, 1.62, mix([36, 54, 100], [60, 96, 170], m));
  line3([x0, top - 0.02, 0.06], [-0.24, top - 0.06, 0.06], rgb(mix([60, 80, 130], [120, 150, 210], m)), 2);
}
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
}

// ---------------------------------------------------------------- gym (night training)
const HOOP_X = 2.55, HOOP_Z = 0.2, RIM_Y = 3.05, RIM_R = 0.23;
const RIM = [HOOP_X - 0.15 - RIM_R, RIM_Y, HOOP_Z];
const BLUE_J = [44, 96, 214];
const GYM = { wz: 3.4, ceil: 5.6 };
const LAMPS = [-4.8, -1.6, 1.6, 4.8];
const WINX = [-6, -3.6, -1.2, 1.2, 3.6, 6];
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

// ================================================================ CHARACTERS
const EXT_COL = [238, 238, 242], INT_COL = [40, 46, 70];
const EXT_X = -0.56, INT_X = 0.56;
const ofs = (o, d) => Object.assign({}, o, d);
function EXT(o) { return Object.assign({ col: EXT_COL, outc: [30, 30, 36], jersey: 'tank', capBack: [206, 38, 44], chain: 1, scale: 1.06, id: 1 }, o); }
function INT(o) { return Object.assign({ col: INT_COL, outc: [8, 9, 14], hood: 1, phones: 0, scale: 1.0, id: 2 }, o); }
const GUYC = [[128, 130, 138], [104, 108, 118], [146, 146, 152], [92, 96, 106], [80, 84, 94], [118, 114, 112]];
function GUY(i, o) { return Object.assign({ col: GUYC[i % 6], outc: [22, 23, 28], scale: 0.93 + 0.12 * hash(i * 3.7), id: 10 + i }, o); }

function drawJersey(F, col) {
  const a = F.a, S = F.SJ, sc = F.scale * (a.scale || 1);
  const nx = S[3], ny = S[4], px = S[0], py = S[1];
  let dx = px - nx, dy = py - ny; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
  const qx = -dy, qy = dx;
  const pt = (b, d, w) => [b[0] + dx * d * sc + qx * w * sc, b[1] + dy * d * sc + qy * w * sc];
  const T = [nx, ny], B = [px, py];
  const poly = (P0, fill, w = 1) => { ctx.beginPath(); P0.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = rgb(col.out); ctx.lineWidth = Math.max(1, sc * 0.016 * w); ctx.stroke(); };
  const fk = col.fk, cm = c => rgb(mix(c, FOG.col, fk));
  if (a.jersey === 'tank') {
    poly([pt(T, 0.035, 0.068), pt(T, 0.035, -0.068), pt(B, 0.05, -0.088), pt(B, 0.05, 0.088)], cm([214, 40, 48]));
    if (sc > 70) { ctx.save(); const m = pt(T, 0.24, 0); ctx.translate(m[0], m[1]); ctx.rotate(Math.atan2(-qx, qy) + Math.PI); ctx.font = `${Math.round(sc * 0.09)}px Anton`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = cm([255, 255, 255]); ctx.fillText('1', 0, 0); ctx.restore(); }
  } else if (a.jersey === 'grey') {
    poly([pt(T, -0.01, 0.085), pt(T, -0.01, -0.085), pt(B, 0.06, -0.095), pt(B, 0.06, 0.095)], cm(a.shirt || [70, 74, 86]));
  }
}

function figExtras(F) {
  const a = F.a, S = F.SJ, sc = F.scale, col = figColors(F), hr = SK.hr * sc;
  const hx = S[6], hy = S[7];
  const ux = S[6] - S[3], uy = S[7] - S[4], ul = Math.hypot(ux, uy) || 1, ang = Math.atan2(ux / ul, -uy / ul);
  const dir = scrDir(F), dsg = dir >= 0 ? 1 : -1, side = Math.min(1, Math.abs(dir));
  const away = F.fx * C.f0 + F.fz * C.f2 > 0.35;
  const fk = col.fk, cm = c => rgb(mix(c, FOG.col, fk));
  const ow = Math.max(1, sc * 0.016);
  if (a.hood && !away) { // white face inside the dark hood
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang);
    const fx = dsg * hr * 0.32 * side, rw = hr * (0.62 - 0.2 * side), rh = hr * 0.68;
    ctx.fillStyle = cm(mix(a.col, [0, 0, 0], 0.5)); ctx.beginPath(); ctx.ellipse(fx, hr * 0.1, rw * 1.2, rh * 1.14, 0, 0, 7); ctx.fill();
    ctx.fillStyle = cm([240, 240, 244]); ctx.beginPath(); ctx.ellipse(fx + dsg * hr * 0.05 * side, hr * 0.12, rw, rh, 0, 0, 7); ctx.fill();
    if (sc > 80) { const g = ctx.createRadialGradient(fx - hr * 0.2, -hr * 0.1, hr * 0.05, fx, hr * 0.12, rh); g.addColorStop(0, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(0,0,0,0.22)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(fx + dsg * hr * 0.05 * side, hr * 0.12, rw, rh, 0, 0, 7); ctx.fill(); }
    ctx.restore();
    if (side < 0.5 && sc > 60) { ctx.strokeStyle = cm([226, 226, 232]); ctx.lineWidth = Math.max(1, sc * 0.008); for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(S[3] + s * hr * 0.25, S[4] + hr * 0.05); ctx.lineTo(S[3] + s * hr * 0.28, S[4] + hr * 0.75); ctx.stroke(); } }
  }
  if (a.phones) { // 1 = on the ears, 2 = around the neck
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang); ctx.lineCap = 'round';
    ctx.strokeStyle = cm([20, 20, 24]); ctx.lineWidth = Math.max(1.2, hr * 0.2); ctx.fillStyle = cm([196, 40, 58]);
    const cup = (x, y, r) => { ctx.beginPath(); ctx.ellipse(x, y, r * 0.75, r, 0, 0, 7); ctx.fill(); ctx.lineWidth = Math.max(1, hr * 0.1); ctx.stroke(); ctx.lineWidth = Math.max(1.2, hr * 0.2); };
    if (a.phones === 1) {
      ctx.beginPath(); ctx.arc(0, 0, hr * 1.13, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke();
      if (side > 0.45) cup(-dsg * hr * 0.12, hr * 0.05, hr * 0.42); else { cup(-hr * 1.04, hr * 0.06, hr * 0.36); cup(hr * 1.04, hr * 0.06, hr * 0.36); }
    } else {
      ctx.beginPath(); ctx.arc(0, hr * 1.25, hr * 0.78, Math.PI * 0.12, Math.PI * 0.88); ctx.stroke();
      if (side > 0.45) cup(dsg * hr * 0.5, hr * 1.6, hr * 0.34); else { cup(-hr * 0.72, hr * 1.55, hr * 0.32); cup(hr * 0.72, hr * 1.55, hr * 0.32); }
    }
    ctx.restore();
  }
  if (a.capBack) { // backwards snapback
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang); ctx.strokeStyle = rgb(col.out); ctx.lineWidth = ow; ctx.fillStyle = cm(a.capBack);
    ctx.beginPath(); ctx.arc(0, -hr * 0.1, hr * 1.06, Math.PI, 2 * Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
    const bd = -dsg, bl = hr * (0.2 + 0.55 * side);
    if (side > 0.2) { ctx.beginPath(); ctx.moveTo(-bd * hr * 0.2, -hr * 0.12); ctx.lineTo(bd * (hr * 0.85 + bl), -hr * 0.05); ctx.lineTo(bd * (hr * 0.85 + bl), hr * 0.05); ctx.lineTo(-bd * hr * 0.2, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    else if (!away) { ctx.fillStyle = cm([250, 250, 250]); ctx.fillRect(-hr * 0.3, -hr * 0.62, hr * 0.6, hr * 0.12); }
    ctx.restore();
  }
  if (a.chain && !away && sc > 40) { ctx.strokeStyle = cm([246, 200, 70]); ctx.lineWidth = Math.max(1, sc * 0.012); ctx.beginPath(); ctx.arc(S[3] + dsg * hr * 0.3 * side, S[4] + hr * 0.1, hr * 0.55, 0.18 * Math.PI, 0.82 * Math.PI); ctx.stroke(); }
  if (a.sweat > 0.01 && sc > 40) {
    for (let i = 0; i < 4; i++) {
      const ph = (CUR_T * 1.8 + i / 4) % 1, x = hx - dsg * hr * (0.5 + 0.9 * ph) + (i - 1.5) * hr * 0.45, y = hy - hr * 0.7 + hr * 1.4 * ph * ph;
      ctx.fillStyle = `rgba(170,215,255,${a.sweat * (1 - ph)})`; ctx.beginPath(); ctx.moveTo(x, y - hr * 0.24); ctx.quadraticCurveTo(x + hr * 0.13, y, x, y + hr * 0.09); ctx.quadraticCurveTo(x - hr * 0.13, y, x, y - hr * 0.24); ctx.fill();
    }
  }
  if (a.zzz > 0.01) {
    ctx.save(); ctx.font = `700 ${Math.round(hr * 0.9)}px Oswald`; ctx.textAlign = 'center';
    for (let i = 0; i < 3; i++) { const ph = (CUR_T * 0.6 + i / 3) % 1; ctx.fillStyle = `rgba(230,236,255,${a.zzz * Math.sin(Math.PI * ph)})`; ctx.fillText('Z', hx + hr * (0.6 + 1.2 * ph), hy - hr * (0.8 + 2.2 * ph)); }
    ctx.restore();
  }
  if (a.book) { // open book between the hands
    const x = (S[33] + S[42]) / 2, y = (S[34] + S[43]) / 2 - hr * 0.2;
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = rgb(col.out); ctx.lineWidth = Math.max(1, ow * 0.7);
    ctx.fillStyle = cm([150, 40, 44]); ctx.fillRect(-hr * 1.1, -hr * 0.62, hr * 2.2, hr * 1.24); ctx.strokeRect(-hr * 1.1, -hr * 0.62, hr * 2.2, hr * 1.24);
    ctx.fillStyle = cm([242, 238, 226]); ctx.fillRect(-hr * 1.0, -hr * 0.66, hr * 0.96, hr * 1.18); ctx.fillRect(hr * 0.04, -hr * 0.66, hr * 0.96, hr * 1.18);
    ctx.restore();
  }
  if (a.dumb) for (const j of a.dumb) { // dumbbell in hand
    const x = S[j * 3], y = S[j * 3 + 1];
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = cm([40, 42, 48]); ctx.strokeStyle = cm([10, 10, 12]); ctx.lineWidth = Math.max(1, ow * 0.6);
    ctx.fillRect(-hr * 0.9, -hr * 0.09, hr * 1.8, hr * 0.18);
    for (const s of [-1, 1]) { rrect(s * hr * 0.95 - hr * 0.2, -hr * 0.5, hr * 0.4, hr * 1.0, hr * 0.1); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
  if (a.phoneGlow) {
    const x = S[a.phoneGlow * 3], y = S[a.phoneGlow * 3 + 1];
    ctx.globalCompositeOperation = 'lighter'; glow(GLOW_COOL, x, y - hr * 0.3, hr * 4, 0.55); ctx.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.translate(x, y - hr * 0.3); ctx.rotate(-0.4); ctx.fillStyle = '#0c0d12'; rrect(-hr * 0.32, -hr * 0.55, hr * 0.64, hr * 1.1, hr * 0.1); ctx.fill(); ctx.fillStyle = '#9fe6ff'; ctx.fillRect(-hr * 0.26, -hr * 0.48, hr * 0.52, hr * 0.96); ctx.restore();
  }
}

// ---------------- IK figures: pin elbows / hands to world points
function setJ(WJ, i, p) { WJ[i * 3] = p[0]; WJ[i * 3 + 1] = p[1]; WJ[i * 3 + 2] = p[2]; }
function ik2(S, T, ua, fa, bend) {
  const dx = T[0] - S[0], dy = T[1] - S[1], dz = T[2] - S[2], d = Math.hypot(dx, dy, dz) || 1e-6;
  const u = [dx / d, dy / d, dz / d];
  if (d >= ua + fa - 1e-4) { const k = d * ua / (ua + fa); return [S[0] + u[0] * k, S[1] + u[1] * k, S[2] + u[2] * k]; }
  const a = (ua * ua - fa * fa + d * d) / (2 * d), h = Math.sqrt(Math.max(0, ua * ua - a * a));
  let v = bend.slice(); const dp = v[0] * u[0] + v[1] * u[1] + v[2] * u[2]; v = [v[0] - u[0] * dp, v[1] - u[1] * dp, v[2] - u[2] * dp];
  const vl = Math.hypot(v[0], v[1], v[2]) || 1;
  return [S[0] + u[0] * a + v[0] / vl * h, S[1] + u[1] * a + v[1] / vl * h, S[2] + u[2] * a + v[2] / vl * h];
}
function applyIK(F) {
  const a = F.a, s = a.scale || 1;
  for (const o of a.ik) {
    const [sh, el, hd] = o.arm === 'L' ? [9, 10, 11] : [12, 13, 14];
    const S = jp(F.WJ, sh), lat = o.arm === 'L' ? [-F.lx, -F.lz] : [F.lx, F.lz];
    const R = v => [S[0] + (F.fx * v[0] + lat[0] * v[2]) * s, S[1] + v[1] * s, S[2] + (F.fz * v[0] + lat[1] * v[2]) * s];
    const H = o.rel ? R(o.rel.h) : o.H;
    const E = o.rel ? R(o.rel.e) : (o.E || ik2(S, H, SK.ua * s * (o.len || 1), SK.fa * s * (o.len || 1), o.bend || [0, -1, 0]));
    setJ(F.WJ, el, E); setJ(F.WJ, hd, H);
  }
}
function reprojF(F) {
  const WJ = F.WJ, SJ = F.SJ;
  for (let i = 0; i < JN; i++) {
    const dx = WJ[i * 3] - C.x, dy = WJ[i * 3 + 1] - C.y, dz = WJ[i * 3 + 2] - C.z, zc = Math.max(0.1, dx * C.f0 + dy * C.f1 + dz * C.f2), k = C.f / zc;
    SJ[i * 3] = W / 2 + (dx * C.r0 + dy * C.r1 + dz * C.r2) * k; SJ[i * 3 + 1] = H / 2 - (dx * C.u0 + dy * C.u1 + dz * C.u2) * k; SJ[i * 3 + 2] = zc;
  }
  F.depth = SJ[2]; F.scale = C.f / SJ[2];
}
function drawFigs(list) {
  const built = [];
  for (const a of list) { const F = buildFigure(a); if (!F) continue; if (a.ik) { applyIK(F); reprojF(F); } built.push(F); }
  const tiny = [], big = [];
  for (const F of built) (F.scale * 1.8 < 26 ? tiny : big).push(F);
  for (const F of big) if (!(F.a.y < -0.05) && !F.a.noShadow) drawShadow(F.a.x, F.a.z, 0.42, F.scale * 1.8 > 60 ? 0.9 : 0.6);
  if (tiny.length) drawTinyBatch(tiny);
  big.sort((p, q) => q.depth - p.depth);
  for (const F of big) { drawFigure(F); figExtras(F); }
  return built;
}

// ---------------- name tags (white, above the head) + captions
function nameTag(spec, text, t0, t1, t, up = 0.5) {
  if (t < t0 || t > t1) return;
  const J = worldJ(spec); const p = proj(J[6], J[7] + up, J[8]); if (!p) return;
  const a = seg(t, t0, t0 + 0.1) * (1 - seg(t, t1 - 0.15, t1)), s = 0.6 + 0.4 * easeOutBack(seg(t, t0, t0 + 0.28));
  const x = clamp(p[0], 90, W - 90), y = Math.max(250, p[1]);
  ui(() => { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.font = '600 27px Oswald'; ctx.letterSpacing = '3px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 10; ctx.fillStyle = '#fff'; ctx.fillText(text, 0, 0); ctx.restore(); });
}
function bigText(lines, t0, t1, t, y = 560, opt = {}) {
  if (t < t0 || t > t1) return;
  const a = (1 - seg(t, t1 - 0.2, t1));
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((L, i) => {
    const k = seg(t, t0 + i * (opt.stagger || 0.25), t0 + i * (opt.stagger || 0.25) + 0.16); if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = a * k; ctx.translate(W / 2, y + i * (opt.lh || 78)); const sc = 1.35 - 0.35 * easeOutBack(k); ctx.scale(sc, sc);
    ctx.font = `${opt.size || 66}px Anton`; const gold = opt.gold && opt.gold.includes(i);
    if (gold) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_GOLD, 0, 0, 260, 0.25 * k); ctx.globalCompositeOperation = 'source-over'; }
    ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineJoin = 'round'; ctx.strokeText(L, 0, 0);
    ctx.fillStyle = gold ? '#ffd24a' : (opt.col || '#ffffff'); ctx.fillText(L, 0, 0); ctx.restore();
  });
  ctx.restore();
}
function popText(s, t0, t1, t, y, size, col = '#fff') {
  if (t < t0 || t > t1) return;
  const k = seg(t, t0, t0 + 0.14), a = 1 - seg(t, t1 - 0.15, t1);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, y); const sc = 1.8 - 0.8 * easeOutBack(k); ctx.scale(sc, sc);
  ctx.font = `${size}px Anton`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.lineJoin = 'round'; ctx.strokeText(s, 0, 0); ctx.fillStyle = col; ctx.fillText(s, 0, 0); ctx.restore();
}

// ================================================================ POSES (new)
const AW = P({ lt: 24, rt: -16, lk: 18, rk: 10, lean: 28, neck: -12, lsa: 40, rsa: 40, lea: 60, rea: 60 });
const AW_PUSH = P({ lt: 34, rt: -24, lk: 26, rk: 8, lean: 40, neck: -20, lsa: 40, rsa: 40, lea: 60, rea: 60 });
const AW_LOSE = P({ lt: 10, rt: -30, lk: 30, rk: 26, lean: 14, neck: 6, lsa: 40, rsa: 40, lea: 60, rea: 60 });
const FLEX = P({ lt: 10, rt: -10, lk: 8, rk: 8, lean: -6, neck: -16, lsa: 10, rsa: 10, lab: 82, rab: 82, lea: 120, rea: 120 });
const ROAR = P({ lt: 14, rt: -12, lk: 14, rk: 12, lean: -10, neck: -30, lsa: 160, rsa: 162, lab: 34, rab: 34, lea: 20, rea: 22 });
const HANDS_HEAD = P({ lt: 4, rt: -4, lk: 4, rk: 4, lean: 2, neck: -4, lsa: 150, rsa: 150, lea: 130, rea: 130, lab: 30, rab: 30 });
const SITB = P({ lt: 88, rt: 84, lk: 96, rk: 92, lean: 14, neck: 26, lsa: 34, rsa: 38, lea: 90, rea: 84, lab: -18, rab: -16 });
const SITB_UP = P({ lt: 88, rt: 84, lk: 96, rk: 92, lean: 4, neck: -6, lsa: 20, rsa: 22, lea: 40, rea: 40, lab: 8, rab: 8 });
const SITB_EARS = P({ lt: 88, rt: 84, lk: 96, rk: 92, lean: 4, neck: -2, lsa: 150, rsa: 150, lea: 140, rea: 140, lab: 30, rab: 30 });
const OFFER = P({ lt: 6, rt: -6, lk: 6, rk: 6, lean: 6, neck: 4, lsa: 3, rsa: 3, lea: 8, rea: 8, lab: 7, rab: 7 });
const SIT_FLOOR = P({ lt: 76, rt: 64, lk: 40, rk: 70, lean: -14, neck: 24, lsa: -30, rsa: 40, lea: 10, rea: 90, lab: 14, rab: -10, ground: 1 });
const HUNCH = P({ lt: 4, rt: -4, lk: 8, rk: 8, lean: 18, neck: 30, lsa: 14, rsa: 14, lea: 110, rea: 110, lab: -30, rab: -30 });
const LIE = P({ rot: -90, lt: 0, rt: 0, lk: 6, rk: 4, lsa: 14, rsa: 12, lea: 30, rea: 26, lab: 4, rab: 4, neck: -4, ground: 0 });
const PULL = P({ lt: 6, rt: 2, lk: 26, rk: 30, lean: 0, neck: -4, lsa: 170, rsa: 170, lea: 10, rea: 10, lab: 14, rab: 14 });
function danceP(t, i) {
  const ph = t * 2.1 * Math.PI + i * 1.3, b = Math.abs(Math.sin(ph));
  return P({ lt: 10 + 10 * Math.sin(ph), rt: -10 - 10 * Math.sin(ph), lk: 8 + 24 * b, rk: 8 + 24 * (1 - b), lean: 4 + 6 * Math.sin(ph * 0.5), neck: -12 + 10 * Math.sin(ph), lsa: 150 + 22 * Math.sin(ph), rsa: 60 + 90 * (0.5 + 0.5 * Math.sin(ph + 1.7)), lea: 30, rea: 40, lab: 22, rab: 20 });
}

// ================================================================ ARENA (arm-wrestling night)
let UI = [];
const ui = fn => UI.push(fn);
function camShake(c, a, t) { if (a <= 0) return c; c = Object.assign({}, c); c.x += noise1(t * 40) * a; c.y += noise1(t * 37 + 5) * a; return c; }
const EXIT_X = 4.1;
function drawArena(t, o = {}) {
  const cheer = o.cheer || 0, tense = o.tense || 0;
  ctx.fillStyle = '#030305'; ctx.fillRect(0, 0, W, H);
  for (let k = 0; k < 3; k++) line3([-18, 9.5 - k * 0.02, 1 + k * 3], [18, 9.5, 1 + k * 3], 'rgba(40,42,52,0.8)', 2);
  const ROWS = 10;
  for (let r = ROWS - 1; r >= 0; r--) {
    const z = 4.3 + r * 0.8, y = 0.6 + r * 0.55;
    box(-18, 18, y - 0.55, y, z - 0.42, z + 0.38, [18, 19, 26]);
    line3([-18, y, z - 0.42], [18, y, z - 0.42], 'rgba(60,62,80,0.5)', 1);
    for (let i = -26; i <= 26; i++) {
      const x = i * 0.56 + (r % 2) * 0.28 + (hash(r * 91 + i) - 0.5) * 0.16;
      if (x > EXIT_X - 0.9 && x < EXIT_X + 0.9 && r < 4) continue;
      const p = proj(x, y, z); if (!p || p[0] < -30 || p[0] > W + 30) continue;
      const s = C.f / p[2], hs = hash(r * 13.7 + i * 3.1);
      if (hs < 0.06) continue;
      const jump = cheer * Math.max(0, Math.sin(t * (8 + hs * 5) + hs * 9)) * 0.16;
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
  // exit tunnel (bright opening under the stands)
  box(EXIT_X - 0.95, EXIT_X + 0.95, 0, 2.9, 3.6, 4.2, [14, 15, 20]);
  quad(EXIT_X - 0.7, EXIT_X + 0.7, 0, 2.4, 3.58, vgrad(2.4, 0, 3.58, [255, 236, 200], [255, 250, 236]));
  glowAt(GLOW_WARM, EXIT_X, 1.2, 3.55, 2.6, 0.5); glowAt(GLOW_W, EXIT_X, 1.0, 3.55, 1.4, 0.5);
  quad(EXIT_X - 0.35, EXIT_X + 0.35, 2.55, 2.8, 3.57, '#1e8a3c'); wallText('EXIT', EXIT_X, 2.675, 3.56, 0.17, '#e6ffe8');
  // LED board
  box(-18, EXIT_X - 0.95, 0, 0.9, 3.45, 3.6, [16, 40, 120]); box(EXIT_X + 0.95, 18, 0, 0.9, 3.45, 3.6, [16, 40, 120]);
  { const off = (t * 1.2) % 6; for (let k = -5; k <= 5; k++) { const x = k * 6 - off; if (x > EXIT_X - 2.6 && x < EXIT_X + 2.6) continue; BB(x, 0.45, 3.44, 0, () => txt('ARM WRESTLING CHAMPIONSHIP', 0, 0, 0.3, 'rgba(210,230,255,0.95)', 'Anton')); } }
  { const a = proj(0, 0.9, 3.44), b = proj(0, 0, 3.44); if (a && b) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(60,120,255,0.1)'; ctx.fillRect(0, a[1] - 40, W, b[1] - a[1] + 80); ctx.globalCompositeOperation = 'source-over'; } }
  // floor + ring mat
  fquad(-18, 18, -18, 3.45, 0, vgrad(0, 0, -6, [56, 46, 44], [92, 74, 64]));
  for (let z = -10; z < 3.45; z += 0.3) line3([-18, 0.001, z], [18, 0.001, z], 'rgba(0,0,0,0.14)', 1);
  floorEllipse(0, 0, 2.7, 2.2, 'rgba(150,30,38,0.75)', 0.002, 48);
  floorEllipse(0, 0, 2.45, 1.98, 'rgba(26,24,30,0.9)', 0.003, 48);
  { const pts = []; for (let i = 0; i <= 48; i++) { const an = i / 48 * Math.PI * 2; pts.push([Math.cos(an) * 2.58, 0.004, Math.sin(an) * 2.09]); } floorLine(pts, 'rgba(255,214,90,0.6)', 2); }
  ctx.globalCompositeOperation = 'lighter';
  { const p = proj(0, 0, 0); if (p) { const s = C.f / p[2]; const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], s * 2.2); g.addColorStop(0, 'rgba(255,240,210,0.22)'); g.addColorStop(1, 'rgba(255,240,210,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(p[0], p[1], s * 2.2, s * 0.6, 0, 0, 7); ctx.fill(); } }
  ctx.globalCompositeOperation = 'source-over';
}
function drawArenaSpot(t, k = 1) { // single hard spotlight over the table
  const a = proj(0, 9, 0.2), b = proj(0, 0, 0); if (!a || !b) return;
  const s = C.f / b[2];
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]); g.addColorStop(0, `rgba(255,248,230,${0.02 * k})`); g.addColorStop(1, `rgba(255,248,230,${0.09 * k})`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(a[0] - 8, a[1]); ctx.lineTo(a[0] + 8, a[1]); ctx.lineTo(b[0] + s * 1.6, b[1]); ctx.lineTo(b[0] - s * 1.6, b[1]); ctx.closePath(); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
}

// ---------------- the table
const TBL = { x0: -0.36, x1: 0.36, z0: -0.3, z1: 0.3, y: 1.0 };
function drawTable(t, brk = 0) {
  const top = [128, 92, 64], legc = [60, 44, 34], padc = '#24262e';
  const leg = (x, z, h = TBL.y - 0.05) => box(x - 0.025, x + 0.025, 0, h, z - 0.025, z + 0.025, legc);
  if (brk <= 0) {
    for (const lx of [TBL.x0 + 0.06, TBL.x1 - 0.06]) for (const lz of [TBL.z0 + 0.06, TBL.z1 - 0.06]) leg(lx, lz);
    box(-0.02, 0.02, 0.25, 0.3, TBL.z0 + 0.06, TBL.z1 - 0.06, legc);
    box(TBL.x0, TBL.x1, TBL.y - 0.06, TBL.y, TBL.z0, TBL.z1, top, 1);
    for (const px of [-0.14, 0.14]) fquad(px - 0.07, px + 0.07, -0.17, -0.03, TBL.y + 0.002, padc);
    for (const px of [-0.26, 0.26]) box(px - 0.018, px + 0.018, TBL.y, TBL.y + 0.17, 0.15, 0.186, [200, 200, 206]);
    return;
  }
  // snapped in the middle: two halves hinge on the outer legs, inner ends crash down
  const dy = 0.42 * easeOut(brk), sp = 0.06 * brk;
  for (const sd of [-1, 1]) {
    const xo = sd < 0 ? TBL.x0 : TBL.x1, xi = sd * (0.02 + sp), yi = TBL.y - dy;
    leg(xo + -sd * 0.06, TBL.z0 + 0.06); leg(xo + -sd * 0.06, TBL.z1 - 0.06);
    const topS = rgb(top), front = rgb(mix(top, [0, 0, 0], 0.4));
    fillPoly([[xo, TBL.y, TBL.z0], [xi, yi, TBL.z0], [xi, yi, TBL.z1], [xo, TBL.y, TBL.z1]], topS);
    fillPoly([[xo, TBL.y, TBL.z0], [xi, yi, TBL.z0], [xi, yi - 0.06, TBL.z0], [xo, TBL.y - 0.06, TBL.z0]], front);
    for (let k = 0; k < 5; k++) { const z = lerp(TBL.z0, TBL.z1, k / 4); line3([xi, yi, z], [xi + sd * (0.03 + 0.04 * hash(k + sd)), yi + 0.05 * hash(k * 3 + sd), z], 'rgba(220,180,130,0.9)', 2); }
    // fallen inner legs
    box(sd * 0.1 - 0.025, sd * 0.1 + 0.025, 0, 0.05, -0.3, 0.3, legc);
  }
}
function drawClaspFist(H, k = 1) {
  const p = proj(H[0], H[1], H[2]); if (!p) return; const s = C.f / p[2];
  ctx.strokeStyle = '#0c0d10'; ctx.lineWidth = Math.max(1, s * 0.012);
  ctx.fillStyle = rgb(EXT_COL); ctx.beginPath(); ctx.ellipse(p[0] - s * 0.012, p[1] - s * 0.01, s * 0.052, s * 0.046, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = rgb(mix(INT_COL, [255, 255, 255], 0.05)); ctx.beginPath(); ctx.ellipse(p[0] + s * 0.016, p[1] + s * 0.014, s * 0.046, s * 0.04, 0, 0, 7); ctx.fill(); ctx.stroke();
}
// hand position of the clasp: phi > 0 tips toward +x (the right-hand player loses)
const ZC = -0.1;
function clasp(phi) { const a = phi * DEG, r = 0.27; return [Math.sin(a) * r, TBL.y + 0.03 + Math.cos(a) * r, ZC]; }
// left player (ext) faces +x and wrestles with his L arm; right player faces -x and uses his R arm
function awLeft(spec, phi, o = {}) {
  const sa = Math.sin(phi * DEG), H = clasp(phi);
  const E = [-0.14 + 0.08 * Math.max(0, sa), TBL.y + 0.03, ZC];
  const p = blend(AW, sa > 0 ? AW_PUSH : AW_LOSE, Math.abs(sa) * (o.k ?? 1));
  spec.x = (spec.x ?? EXT_X) - 0.05 * Math.max(0, -sa); spec.z = spec.z ?? 0; spec.h = 0; spec.pose = p;
  spec.ik = [{ arm: 'L', E, H }, { arm: 'R', H: [-0.26, TBL.y + 0.13, 0.17], bend: [0, -1, 0.6] }];
  return spec;
}
function awRight(spec, phi, o = {}) {
  const sa = Math.sin(phi * DEG), H = clasp(phi);
  const E = [0.14 - 0.08 * Math.max(0, -sa), TBL.y + 0.03, ZC];
  const p = blend(AW, sa < 0 ? AW_PUSH : AW_LOSE, Math.abs(sa) * (o.k ?? 1));
  spec.x = (spec.x ?? INT_X) + 0.05 * Math.max(0, sa); spec.z = spec.z ?? 0; spec.h = 180; spec.pose = p;
  spec.ik = [{ arm: 'R', E, H }, { arm: 'L', H: [0.26, TBL.y + 0.13, 0.17], bend: [0, -1, 0.6] }];
  return spec;
}

// ---------------- bench + crowd ring
const BENCH = { x0: 1.4, x1: 2.4, z: 0.35, y: 0.44 };
function drawBench() {
  box(BENCH.x0, BENCH.x1, BENCH.y - 0.05, BENCH.y, BENCH.z - 0.17, BENCH.z + 0.17, [96, 70, 48], 1);
  for (const x of [BENCH.x0 + 0.06, BENCH.x1 - 0.1]) box(x, x + 0.04, 0, BENCH.y - 0.05, BENCH.z - 0.14, BENCH.z + 0.14, [44, 34, 28]);
}
const RING = [[-2.05, 1.45], [-1.5, 1.82], [-0.9, 1.52], [-0.3, 1.88], [0.3, 1.58], [0.9, 1.9], [1.2, 2.2], [-2.5, 0.6], [-1.9, 2.45], [-0.7, 2.5], [0.55, 2.55], [1.6, 2.45], [-2.7, 2.0]];
function crowdRing(t, mood, look) { // look: [x,z] point the crowd faces (default the table)
  const L = look || [0, 0];
  return RING.map(([x, z], i) => {
    const m = typeof mood === 'function' ? mood(i) : mood;
    const h = Math.atan2(L[1] - z, L[0] - x) / DEG + (hash(i * 2.3) - 0.5) * 16;
    const ph = t * 8 + i * 1.7;
    let p = ofs(STAND, { neck: 2 + 5 * Math.sin(t * 1.3 + i) }), y = 0;
    if (m === 'cheer') { p = blend(ROAR, ofs(ROAR, { lsa: 120, rsa: 176, lea: 50 }), 0.5 + 0.5 * Math.sin(ph)); y = Math.max(0, Math.sin(ph)) * 0.14; }
    else if (m === 'laugh') { const b = 0.5 + 0.5 * Math.sin(t * 14 + i); p = blend(i % 2 ? LAUGH : LAUGH2, ofs(i % 2 ? LAUGH : LAUGH2, { lean: (i % 2 ? -20 : 30) }), b); }
    else if (m === 'tense') p = i % 3 === 0 ? HANDS_HEAD : ofs(HUNCH, { neck: 10 });
    else if (m === 'shock') p = AMAZED;
    else if (m === 'ooh') p = ofs(HANDS_HEAD, { lean: -6, neck: -14 });
    return GUY(i, { x, z, y, h, pose: p });
  });
}

// ================================================================ PARTY (flashback)
function drawParty(t) {
  const wz = 3.2, beat = (t * 2.1) % 1, bk = Math.pow(1 - beat, 2);
  ctx.fillStyle = '#06050a'; ctx.fillRect(0, 0, W, H);
  fquad(-12, 12, -12, wz, 4.2, '#0a0812');
  quad(-12, 12, 0, 4.2, wz, vgrad(4.2, 0, wz, [22, 12, 36], [36, 18, 48]));
  // floor base + disco tiles
  fquad(-12, 12, -12, wz, 0, '#0c0a12');
  for (let ix = -9; ix < 9; ix++) for (let iz = -8; iz < 6; iz++) {
    const x = ix * 0.6, z = iz * 0.6; if (z + 0.6 > wz) continue;
    const hs = hash(ix * 13.1 + iz * 7.7 + Math.floor(t * 2.1) * 3.3);
    const c = [[255, 60, 180], [60, 200, 255], [150, 80, 255], [255, 200, 60]][Math.floor(hs * 4)];
    const lit = hs > 0.45 ? 0.5 + 0.5 * bk : 0.1;
    fquad(x + 0.025, x + 0.575, z + 0.025, z + 0.575, 0.002, rgb(mix([18, 14, 26], c, lit * 0.75)));
  }
  // neon sign + string lights
  const fl = hash(Math.floor(t * 9)) > 0.9 ? 0.55 : 1;
  glowAt(GLOW_PINK, 0, 2.3, wz - 0.02, 2.4, 0.5 * fl);
  wallText('PARTY', 0, 2.3, wz - 0.02, 0.6, rgba([255, 150, 230], fl), 'Anton');
  for (let i = 0; i < 44; i++) { const x = -6.4 + i * 0.3, y = 3.85 - 0.28 * Math.sin(Math.PI * ((i % 11) / 11)); const p = proj(x, y, wz - 0.1); if (!p) continue; const c = [[255, 90, 200], [90, 210, 255], [255, 220, 90]][i % 3]; ctx.globalCompositeOperation = 'lighter'; glow(i % 3 === 0 ? GLOW_PINK : i % 3 === 1 ? GLOW_CYAN : GLOW_GOLD, p[0], p[1], 10, 0.8); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = rgb(c); ctx.beginPath(); ctx.arc(p[0], p[1], 2.2, 0, 7); ctx.fill(); }
  // DJ booth
  box(-1.0, 1.0, 0, 1.05, wz - 1.0, wz - 0.35, [26, 22, 38]);
  quad(-1.0, 1.0, 0.75, 0.85, wz - 1.005, rgba(beat < 0.5 ? [255, 70, 190] : [70, 210, 255], 0.9));
  // sweeping beams
  ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 5; k++) {
    const lx = -3 + k * 1.5, sw = Math.sin(t * 1.6 + k * 1.3), a = proj(lx, 4.1, 1.6), b = proj(lx + sw * 1.8, 0, -0.2); if (!a || !b) continue;
    const s = C.f / b[2] * 0.5, col = [[255, 60, 180], [60, 200, 255], [160, 90, 255]][k % 3];
    const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]); g.addColorStop(0, rgba(col, 0.28)); g.addColorStop(1, rgba(col, 0.03));
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(a[0] - 4, a[1]); ctx.lineTo(a[0] + 4, a[1]); ctx.lineTo(b[0] + s, b[1]); ctx.lineTo(b[0] - s, b[1]); ctx.closePath(); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  // disco ball
  const db = proj(0, 3.75, 0.8); if (db) { const s = C.f / db[2]; ctx.globalCompositeOperation = 'lighter'; glow(GLOW_W, db[0], db[1], s * 0.9, 0.35 + 0.3 * bk); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#c8ccd8'; ctx.beginPath(); ctx.arc(db[0], db[1], s * 0.16, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(40,40,50,0.6)'; ctx.lineWidth = 1; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(db[0] - s * 0.16, db[1] + k * s * 0.06); ctx.lineTo(db[0] + s * 0.16, db[1] + k * s * 0.06); ctx.stroke(); } for (let i = 0; i < 6; i++) if (hash(i + Math.floor(t * 12)) > 0.5) star(db[0] + (hash(i * 3) - 0.5) * s * 0.3, db[1] + (hash(i * 5) - 0.5) * s * 0.3, s * 0.05, 0.9, '255,255,255'); }
}

// ================================================================ GYM PROPS
const BAR = { x0: 1.05, x1: 2.15, y: 2.42, z: 0.75 };
function drawPullBar(part) {
  const c = [70, 72, 80];
  if (part !== 'front') { box(BAR.x0 - 0.04, BAR.x0, 0, BAR.y + 0.08, BAR.z - 0.04, BAR.z + 0.04, c); box(BAR.x1, BAR.x1 + 0.04, 0, BAR.y + 0.08, BAR.z - 0.04, BAR.z + 0.04, c); }
  if (part !== 'back') line3([BAR.x0, BAR.y, BAR.z], [BAR.x1, BAR.y, BAR.z], '#c8ccd4', 5);
}
function drawRack() { // dumbbell rack in the corner
  box(-1.4, -0.2, 0.0, 0.5, 1.6, 2.0, [36, 38, 44]);
  for (let i = 0; i < 6; i++) { const x = -1.3 + i * 0.2; box(x, x + 0.1, 0.5, 0.62, 1.7, 1.9, [24, 24, 28]); }
}

// ================================================================ SCENES
let INSERT = false;
const POINT_N = P({ lt: 4, rt: -4, lk: 4, rk: 4, lean: 5, neck: 2, lsa: 90, rsa: 34, lea: 4, rea: 100, lab: 0, rab: -30 });
const WRIST = P({ lt: 12, rt: -10, lk: 22, rk: 16, lean: 30, neck: 22, lsa: 44, rsa: 36, lea: 96, rea: 70, lab: -30, rab: -12 });
const HP_ON = P({ lt: 4, rt: -4, lk: 4, rk: 4, lean: 0, neck: -4, lsa: 150, rsa: 150, lea: 140, rea: 140, lab: 30, rab: 30 });
function fxSlam(H, t0, t, big = 1) {
  drawFlash(H, t0, t, 0.9 * big, 0.45, GLOW_GOLD);
  drawDust([H[0], TBL.y, H[2]], t0, t, 0.7 * big, [200, 186, 160], 16, 0.8);
  sparks(H, t0, t, 12);
}
function intBenchPose(t) { return ofs(SITB, { ground: 1 }); }
const INT_BENCH = [1.85, BENCH.z];

// ---------------- S1: the champ (0 – 4.9)
const S1_SLAM = 0.5;
function phiS1(t) { if (t < 0.3) return 8 + 5 * Math.sin(t * 40); if (t < S1_SLAM) return lerp(10, 84, easeIn(seg(t, 0.3, S1_SLAM))); return 84; }
function extS1(t) {
  if (t < 0.62) return awLeft(EXT({ sweat: 0.3 }), phiS1(t));
  const o = EXT({ x: EXT_X - 0.15 * ease(seg(t, 0.62, 0.9)), z: -0.4 * ease(seg(t, 0.62, 0.9)) });
  if (t < 2.3) {
    o.h = turn(t, 0.62, 0.85, 0, -75);
    let p = blend(AW, ROAR, ease(seg(t, 0.62, 0.85)));
    if (t > 1.3) { p = blend(ROAR, STAND, ease(seg(t, 1.3, 1.45))); const fk = ease(seg(t, 1.3, 1.5)), q = 0.02 * Math.sin(t * 22);
      const e = [0.04, lerp(0.25, 0.0, fk), lerp(0.12, 0.3, fk)], h = [0.06, lerp(0.55, 0.3 + q, fk), lerp(0.18, 0.26, fk)];
      o.ik = [{ arm: 'L', rel: { e, h } }, { arm: 'R', rel: { e, h } }]; }
    o.pose = p; return o;
  }
  o.h = turn(t, 2.3, 2.48, -75, -12);
  o.pose = blend(STAND, POINT_N, ease(seg(t, 2.3, 2.48)));
  if (t > 3.3) o.pose = blend(POINT_N, LAUGH, ease(seg(t, 3.3, 3.5)));
  return o;
}
function bigS1(t) {
  const o = GUY(3, { col: [62, 64, 72], outc: [8, 8, 10], scale: 1.18, id: 9, jersey: 'grey', shirt: [150, 40, 40] });
  if (t < 0.62) return awRight(o, phiS1(t));
  const k = seg(t, 0.62, 2.4);
  o.x = INT_X + 0.5 * ease(k); o.z = 1.3 * ease(k); o.h = 70; o.pose = blend(walkP(k * 2.2, 12, 20, 24), WRIST, 0.6); return o;
}
function intS1(t) {
  const o = INT({ x: INT_BENCH[0], z: INT_BENCH[1], h: -90, phones: 1, book: 1 });
  let p = intBenchPose(t);
  if (t > 4.15) { if (t > 4.3) o.book = 0; p = blend(p, ofs(SITB_UP, { ground: 1 }), ease(seg(t, 4.15, 4.45))); }
  o.pose = p; return o;
}
function camS1(t) {
  if (t < 0.62) return camShake(look(0.02, 1.42, -2.35, 0.0, 1.3, 0, 48), 0.008 + 0.06 * pulse(t, S1_SLAM, 0.02, 0.3), t);
  if (t < 2.3) { const k = seg(t, 0.62, 2.3); return camShake(look(-0.6, 1.45, -3.4 + 0.45 * k, -0.5, 1.25, 0, 46), 0.03 * pulse(t, 0.62, 0.01, 0.3), t); }
  const A = look(-0.6, 1.45, -2.95, -0.5, 1.25, 0, 46), B = look(0.55, 1.45, -6.5, 0.55, 0.98, 0.3, 46);
  if (t < 3.75) return mixCam(A, B, ease(seg(t, 2.3, 2.6)));
  const k = seg(t, 3.75, 4.9); return look(lerp(1.42, 1.6, k), 1.1, lerp(-1.95, -1.5, k), 1.85, 1.0, 0.35, 44);
}
function scene1(t) {
  scenePlace = 'arena'; FOG.col = [6, 6, 9]; FOG.dens = 0.014;
  setCam(camS1(t));
  const cheer = t > S1_SLAM && t < 2.3 ? 1 : 0;
  drawArena(t, { cheer, tense: t < S1_SLAM ? 1 : 0 });
  drawArenaSpot(t);
  const ext = extS1(t), big = bigS1(t), int = intS1(t);
  const mood = t < S1_SLAM ? 'tense' : t < 2.3 ? 'cheer' : 'laugh';
  const crowd = crowdRing(t, mood, t < 2.3 ? [0, 0] : INT_BENCH);
  drawBench();
  drawFigs(crowd.filter(c => c.z > 0.9));
  drawTable(t, 0);
  drawFigs([...(t < 2.4 ? [big] : []), ext, int, ...crowd.filter(c => c.z <= 0.9)]);
  if (t < 0.62) { const H = clasp(phiS1(t)); drawClaspFist(H); fxSlam(H, S1_SLAM, t, 1.2); }
  drawConfetti(t, S1_SLAM, 120);
  nameTag(ext, 'EXTROVERT', 0.66, 2.28, t);
  { const anc = headAnchor(ext); ui(() => bubble(["WHO'S NEXT?!"], anc, 0.85, 2.2, t, { size: 34 })); }
  { const anc = headAnchor(ext); ui(() => bubble(['HEY, QUIET KID!', 'YOUR TURN!'], anc, 2.6, 3.72, t, { size: 30 })); }
  nameTag(int, 'INTROVERT', 2.75, 4.85, t, 0.42);
}

// ---------------- S2: he stands up (4.9 – 9.3)
function phiS2(t) { if (t < T_GO) return 0; return 2.2 * Math.sin(t * 37) + 1.6 * Math.sin(t * 23); }
function intS2(t) {
  if (t < 6.2) {
    const o = INT({ x: INT_BENCH[0], z: INT_BENCH[1], h: -90, phones: t < 5.28 ? 1 : 2 });
    let p = ofs(SITB_UP, { ground: 1 });
    p = blend(p, ofs(SITB_EARS, { ground: 1 }), ease(seg(t, 4.92, 5.15)) * (1 - ease(seg(t, 5.3, 5.5))));
    if (t > 5.55) p = blend(p, ofs(STAND, { neck: -6 }), ease(seg(t, 5.55, 6.05)));
    o.pose = p; return o;
  }
  if (t < 7.45) {
    const k = seg(t, 6.2, 7.45);
    const o = INT({ x: lerp(INT_BENCH[0], INT_X + 0.05, k), z: lerp(INT_BENCH[1], 0, k), h: turn(t, 6.2, 6.45, -90, -180), phones: 2 });
    o.pose = walkP((t - 6.2) * 1.6, 20, 8, 6); return o;
  }
  return awRight(INT({ phones: 2 }), phiS2(t), { k: 0.4 });
}
function extS2(t) {
  if (t < 7.45) {
    const k = ease(seg(t, 7.0, 7.45));
    const o = EXT({ x: EXT_X - 0.15 * (1 - k), z: -0.4 * (1 - k), h: t < 7.0 ? turn(t, 4.9, 5.3, -12, 20) : turn(t, 7.0, 7.3, 20, 0) });
    o.pose = t < 6.2 ? LAUGH : blend(LAUGH, XARMS, ease(seg(t, 6.2, 6.4)));
    if (t > 7.0) o.pose = blend(XARMS, AW, k);
    return o;
  }
  return awLeft(EXT({ sweat: t > 8.35 ? seg(t, 8.35, 8.8) : 0 }), phiS2(t), { k: 0.4 });
}
function camS2(t) {
  if (t < 6.2) { const k = ease(seg(t, 5.55, 6.05)); return look(1.85, lerp(1.1, 1.5, k), -1.7, 1.85, lerp(1.0, 1.38, k), 0.35, 46); }
  if (t < 7.45) { const k = seg(t, 6.2, 7.45); return look(lerp(0.5, 0.05, k), 1.4, lerp(-6.0, -4.9, k), lerp(0.5, 0.05, k), 1.1, 0.2, 46); }
  if (t < T_GO) return look(0, 1.3, -2.6, 0, 1.32, 0, 46);
  const k = seg(t, T_GO, T_FB); return camShake(look(0, 1.32, lerp(-2.45, -2.0, ease(k)), 0, 1.32, 0, 46), 0.006 + 0.03 * pulse(t, T_GO, 0.01, 0.3), t);
}
function scene2(t) {
  scenePlace = 'arena'; FOG.col = [6, 6, 9]; FOG.dens = 0.014;
  setCam(camS2(t));
  drawArena(t, { tense: 1 });
  drawArenaSpot(t, t > 7.4 ? 1.3 : 1);
  const ext = extS2(t), int = intS2(t);
  const crowd = crowdRing(t, t < 6.2 ? 'ooh' : 'tense', t < 7.45 ? [int.x, int.z] : [0, 0]);
  drawBench();
  drawFigs(crowd.filter(c => c.z > 0.9));
  drawTable(t, 0);
  drawFigs([ext, int, ...crowd.filter(c => c.z <= 0.9)]);
  if (t >= 7.45) drawClaspFist(clasp(phiS2(t)));
  { const anc = headAnchor(ext); ui(() => bubble(['THIS WILL TAKE', 'ONE SECOND.'], anc, 6.3, 7.4, t, { size: 30 })); }
  { const anc = headAnchor(ext); ui(() => bubble(['?!'], anc, 8.2, 8.7, t, { size: 40 })); }
  nameTag(int, 'INTROVERT', 6.3, 7.4, t);
}

// ---------------- S3: flashback montage (9.3 – 20.3)
function scene3a(t) { // he partied
  scenePlace = 'party'; FOG.col = [10, 6, 16]; FOG.dens = 0.02;
  const k = seg(t, T_FB, T_FB2);
  setCam(look(lerp(-0.45, 0.35, k), 1.5, -3.5 + 0.3 * k, 0, 1.2, 0.6, 50));
  drawParty(t);
  const DP = [[-1.7, 0.9], [-0.95, 1.6], [0.95, 1.5], [1.7, 0.8], [-2.3, 1.9], [2.2, 1.9], [-0.15, 2.2], [1.1, -0.5], [-1.2, -0.3], [2.4, 0.1], [-2.5, 0.2]];
  const ds = DP.map(([x, z], i) => { const b = Math.abs(Math.sin(t * 2.1 * Math.PI + i * 1.3)); return GUY(i, { x, z, y: 0.06 * b, h: -90 + (hash(i * 4.1) - 0.5) * 100, pose: danceP(t, i) }); });
  const eb = Math.abs(Math.sin(t * 2.1 * Math.PI));
  const ext = EXT({ x: 0, z: 0.45, h: -90 + 20 * Math.sin(t * 2), y: 0.1 * eb, pose: blend(ROAR, danceP(t, 0.4), 0.45) });
  drawFigs([...ds, ext]);
  if (!INSERT) nameTag(ext, 'EXTROVERT', 9.4, 11.3, t);
}
function intPull(t) {
  const ph = Math.max(0, t - 11.5) / 0.52, c = 0.5 - 0.5 * Math.cos(ph * 2 * Math.PI), cx = (BAR.x0 + BAR.x1) / 2;
  const o = INT({ x: cx, z: BAR.z, h: -90, y: lerp(0.42, 0.78, c), noShadow: true, phones: 1, sweat: 0.7, pose: ofs(PULL, { lk: 26 + 24 * c, rk: 30 + 24 * c, neck: -4 - 10 * c }) });
  o.ik = [{ arm: 'L', H: [cx - 0.27, BAR.y, BAR.z], bend: [0, 0, -1] }, { arm: 'R', H: [cx + 0.27, BAR.y, BAR.z], bend: [0, 0, -1] }];
  return o;
}
function scene3b(t) { // he trained
  scenePlace = 'gym'; FOG.col = [6, 7, 10]; FOG.dens = 0.012;
  const k = seg(t, T_FB2, T_FB3);
  setCam(look(1.6, 1.85, -2.75 + 0.45 * k, 1.6, 1.8, 0.75, 50));
  drawGym(t, { night: 1, lampsOn: [1.6] });
  drawRack();
  drawPullBar('back');
  const int = intPull(t);
  drawFigs([int]);
  drawPullBar('front');
  drawGymLights(t, { night: 1, lampsOn: [1.6], coneA: 0.1 });
}
function extSleep(t) { return EXT({ x: -1.55, y: 0.62, z: 0.85, h: 0, noShadow: true, zzz: 1, phoneGlow: 14, pose: Object.assign({}, LIE, { lea: 30 + 4 * Math.sin(t * 2), neck: -4 + 2 * Math.sin(t * 2) }) }); }
function scene3c(t) { // he slept
  scenePlace = 'bed'; FOG.col = [6, 7, 12]; FOG.dens = 0.01;
  const k = seg(t, T_FB3, T_FB4);
  setCam(look(-2.0, 1.25, -3.5 + 0.35 * k, -2.0, 0.68, 0.6, 46));
  drawBedroom(t, {});
  // nightstand + alarm clock (5:00)
  drawClock(-1.95, 1.72, BR.wz - 0.012, 5, 0);
  const ext = extSleep(t);
  drawFigs([ext]);
  drawBlanket({ x0: -1.75 });
  ctx.fillStyle = 'rgba(40,60,120,0.14)'; ctx.fillRect(0, 0, W, H);
  if (!INSERT) nameTag(ext, 'EXTROVERT', 13.9, 15.5, t, 0.4);
}
function intRun(t) { const k = t - T_FB4; const o = INT({ x: -2.5 + 2.2 * k, y: 0.12, z: 1.6, h: 0, phones: 1 }); o.pose = runP(k * 1.7, 38, 18); return o; }
function scene3d(t) { // he ran
  scenePlace = 'street'; FOG.col = [10, 11, 18]; FOG.dens = 0.012;
  const int = intRun(t);
  setCam(look(int.x + 0.55, 1.45, -3.5, int.x + 0.55, 1.12, 1.6, 46));
  drawStreet(t);
  drawSplashes(t, 50, -4, 4, -2, 2.4);
  drawFigs([int]);
  for (let s = 0; s < 6; s++) { const ts = T_FB4 + 0.15 + s * 0.3; burst(Math.round(ts * 10), 8, ts, t, 0.35, (i, a, b, c, d, k) => { const J = worldJ(intRun(ts)); const x = J[i % 2 ? 15 : 24] + (a - 0.5) * 0.2, y = 0.13 + (0.6 + b) * d * 1.4 - 4.9 * d * d, z = 1.6 + (c - 0.5) * 0.3; if (y < 0.12) return; const p = proj(x, y, z); if (!p) return; ctx.fillStyle = `rgba(200,214,240,${0.7 * (1 - k)})`; ctx.beginPath(); ctx.arc(p[0], p[1], C.f / p[2] * 0.012, 0, 7); ctx.fill(); }); }
  drawStreetLamp();
  drawRain(t, 320, 0.32);
  if (!INSERT) nameTag(int, 'INTROVERT', 15.7, 17.7, t);
}
function intDays(t) {
  if (t < 19.05) { // push-ups, side view
    const c = 0.5 - 0.5 * Math.cos((t - T_FB5) / 0.42 * 2 * Math.PI);
    return INT({ x: 2.0, z: 0.6, h: 0, phones: 1, sweat: 0.6, pose: blend(PUSH_UP, PUSH_DN, c) });
  }
  const ph = (t - 19.05) * 2.6 * Math.PI, cl = 0.5 + 0.5 * Math.sin(ph), cr = 0.5 + 0.5 * Math.sin(ph + Math.PI);
  return INT({ x: 2.3, z: 0.9, h: -55, phones: 1, sweat: 0.9, dumb: [11, 14], pose: P({ lt: 8, rt: -8, lk: 8, rk: 8, lean: 2, neck: -2, lsa: 10 + 12 * cl, rsa: 10 + 12 * cr, lea: 10 + 128 * cl, rea: 10 + 128 * cr, lab: 12, rab: 12 }) });
}
function scene3e(t) { // every day
  scenePlace = 'gym'; FOG.col = [6, 7, 10]; FOG.dens = 0.012;
  if (t < 19.05) { const k = seg(t, T_FB5, 19.05); setCam(look(2.25, 0.75, -2.3 + 0.3 * k, 2.25, 0.5, 0.6, 48)); }
  else { const k = seg(t, 19.05, T_S4); setCam(look(2.45, 1.35, -2.45 + 0.35 * k, 2.3, 1.22, 0.9, 48)); }
  drawGym(t, { night: 1, lampsOn: [1.6, 4.8] });
  drawRack();
  const int = intDays(t);
  drawFigs([int]);
  drawGymLights(t, { night: 1, lampsOn: [1.6, 4.8], coneA: 0.08 });
}

// ---------------- S4: the rematch (20.3 – 27.4)
const PHI4 = [[T_S4, 0], [21.3, 24], [22.1, 44], [23.0, 57], [24.4, 58], [24.95, 30], [25.45, 2], [25.95, -26], [26.7, -52], [T_SLAM, -84]];
function phiS4(t) {
  if (t >= T_SLAM) return -84;
  let v = 0;
  for (let i = 1; i < PHI4.length; i++) if (t < PHI4[i][0]) { const k = seg(t, PHI4[i - 1][0], PHI4[i][0]); v = lerp(PHI4[i - 1][1], PHI4[i][1], i === PHI4.length - 1 ? easeIn(k) : ease(k)); break; }
  return v + 2.4 * Math.sin(t * 31) + 1.4 * Math.sin(t * 19);
}
function extS4(t) {
  if (t < T_SLAM + 0.05) return awLeft(EXT({ sweat: 1 }), phiS4(t));
  const k = ease(seg(t, T_SLAM + 0.05, T_SLAM + 0.4));
  return EXT({ x: lerp(EXT_X, -1.05, k), z: lerp(0, -0.25, k), h: 0, sweat: 0.6, pose: blend(AW_LOSE, ofs(SIT_FLOOR, { neck: 30 }), k) });
}
function intS4(t) {
  if (t < T_SLAM + 0.1) return awRight(INT({ phones: 2 }), phiS4(t));
  return INT({ x: INT_X, z: 0, h: 180, phones: 2, pose: blend(AW, ofs(STAND, { neck: 8 }), ease(seg(t, T_SLAM + 0.1, T_SLAM + 0.4))) });
}
function camS4(t) {
  const sh = 0.004 + 0.08 * pulse(t, T_SLAM, 0.02, 0.5);
  if (t < 21.3) return camShake(look(0.02, 1.25, -1.75, 0.0, 1.3, 0, 50), sh, t);
  if (t < 22.1) return camShake(look(0.3, 1.6, -1.55, -0.36, 1.5, 0, 46), sh, t);
  if (t < 23.6) return camShake(look(0.0, 1.62, -3.9, 0.0, 1.2, 0.3, 48), sh, t);
  if (t < 24.4) { const k = seg(t, 23.6, 24.4); return look(-0.25, 1.6, -1.6 + 0.2 * k, 0.36, 1.5, 0, 44); }
  if (t < 25.6) { const k = seg(t, 24.4, 25.6); return camShake(look(lerp(-0.35, 0.3, k), 1.35, -2.4, 0, 1.25, 0, 48), sh, t); }
  if (t < T_SLAM) return camShake(look(0.0, 1.12, -1.8, 0.0, 1.3, 0, 52), sh + 0.01, t);
  return camShake(look(0.0, 1.7, -4.4, 0.0, 1.0, 0.3, 50), sh, t);
}
function scene4(t) {
  if (t >= 23.0 && t < 23.6) { // memory inserts
    INSERT = true;
    if (t < 23.2) scene3b(12.3 + (t - 23.0)); else if (t < 23.4) scene3d(16.6 + (t - 23.2)); else scene3e(19.5 + (t - 23.4));
    INSERT = false;
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(0, 0, W, H);
    return;
  }
  scenePlace = 'arena'; FOG.col = [6, 6, 9]; FOG.dens = 0.014;
  setCam(camS4(t));
  const after = t > T_SLAM;
  drawArena(t, { tense: after ? 0 : 1, cheer: after ? 1 : 0 });
  drawArenaSpot(t, 1.3);
  const ext = extS4(t), int = intS4(t);
  const crowd = crowdRing(t, after ? 'cheer' : (t > 24.4 ? 'shock' : 'tense'));
  drawBench();
  drawFigs(crowd.filter(c => c.z > 0.9));
  drawTable(t, ease(seg(t, T_SLAM, T_SLAM + 0.22)));
  drawFigs([ext, int, ...crowd.filter(c => c.z <= 0.9)]);
  if (t < T_SLAM + 0.05) drawClaspFist(clasp(phiS4(t)));
  fxSlam([-0.25, TBL.y + 0.05, ZC], T_SLAM, t, 1.6);
  drawDust([0, 0.1, 0], T_SLAM + 0.15, t, 1.4, [190, 176, 150], 22, 1.0);
  drawConfetti(t, T_SLAM, 160);
}

// ---------------- S5: quiet exit (27.4 – 38.0)
const EXIT_PATH = [[0.55, -0.45], [EXIT_X, 3.2]];
function intS5(t) {
  if (t < T_SHAKE) {
    const o = INT({ x: INT_X, z: 0, h: 180, phones: t < 28.7 ? 2 : 1 });
    o.pose = blend(ofs(STAND, { neck: 8 }), HP_ON, ease(seg(t, 28.35, 28.6)) * (1 - ease(seg(t, 28.75, 29.0))));
    return o;
  }
  if (t < T_WALK) {
    const k = ease(seg(t, T_SHAKE, 29.95));
    const o = INT({ x: lerp(INT_X, 0.5, k), z: lerp(0, -0.48, k), h: 180, phones: 1 });
    o.pose = t < 29.95 ? walkP((t - T_SHAKE) * 1.6, 14, 6, 4) : STAND;
    if (t > 30.15) { o.pose = OFFER; o.ik = [{ arm: 'R', H: shakeHand(t), bend: [0, -1, -0.3] }]; }
    return o;
  }
  const k = seg(t, T_WALK, T_END), x = lerp(EXIT_PATH[0][0], EXIT_PATH[1][0], k), z = lerp(EXIT_PATH[0][1], EXIT_PATH[1][1], k);
  const o = INT({ x, z, h: turn(t, T_WALK, T_WALK + 0.3, 180, 44), phones: 1 });
  o.pose = walkP((t - T_WALK) * 1.5, 18, 6, 4); return o;
}
function shakeHand(t) { const b = 0.04 * Math.sin((t - 30.3) * 18) * (t > 30.3 && t < 31.1 ? 1 : 0); return [0.06, 1.0 + b, -0.58]; }
function extS5(t) {
  if (t < T_SHAKE) return EXT({ x: -1.05, z: -0.25, h: 0, sweat: 0.3, pose: ofs(SIT_FLOOR, { neck: 30 + 4 * Math.sin(t * 2) }) });
  if (t < T_WALK) {
    const up = ease(seg(t, T_SHAKE, 29.85)), k = ease(seg(t, 29.7, 30.15));
    const o = EXT({ x: lerp(-1.05, -0.38, k), z: lerp(-0.25, -0.5, k), h: 0 });
    o.pose = blend(ofs(SIT_FLOOR, { neck: 30 }), STAND, up);
    if (t > 29.7 && t < 30.15) o.pose = walkP((t - 29.7) * 1.6, 14, 6, 4);
    if (t > 30.15) { o.pose = OFFER; o.ik = [{ arm: 'L', H: shakeHand(t), bend: [0, -1, -0.3] }]; }
    return o;
  }
  return EXT({ x: -0.38, z: -0.5, h: turn(t, T_WALK, T_WALK + 0.6, 0, 40), pose: ofs(STAND, { neck: -4 }) });
}
function camS5(t) {
  if (t < T_SHAKE) { const k = seg(t, T_S5, T_SHAKE); return look(lerp(-0.05, -0.25, k), 1.45, -4.3 + 0.3 * k, -0.25, 0.95, 0.1, 48); }
  if (t < T_WALK) { const k = ease(seg(t, T_SHAKE, 30.2)); return look(lerp(-0.35, 0.06, k), 1.45, lerp(-4.1, -3.35, k), lerp(-0.35, 0.06, k), 1.15, -0.45, 46); }
  const k = seg(t, T_WALK, T_END); return look(lerp(-0.9, -0.5, k), 1.55, lerp(-3.2, -2.4, k), lerp(1.6, 3.4, k), 1.05, lerp(1.0, 2.8, k), 50);
}
function scene5(t) {
  scenePlace = 'arena'; FOG.col = [6, 6, 9]; FOG.dens = 0.014;
  setCam(camS5(t));
  drawArena(t, { cheer: 1 });
  drawArenaSpot(t, 1.1);
  const ext = extS5(t), int = intS5(t);
  const crowd = crowdRing(t, 'cheer', [int.x, int.z]);
  drawBench();
  drawFigs(crowd.filter(c => c.z > 0.9));
  drawTable(t, 1);
  drawFigs([ext, int, ...crowd.filter(c => c.z <= 0.9)]);
  drawConfetti(t, T_SLAM, 160);
  nameTag(int, 'INTROVERT', 27.6, 29.3, t);
  { const anc = headAnchor(ext); ui(() => bubble(['RESPECT.'], anc, 30.35, 31.35, t, { size: 34 })); }
}

// ================================================================ frame
let VIGN = null;
function vignette(a = 1) {
  if (!VIGN) { VIGN = document.createElement('canvas'); VIGN.width = W; VIGN.height = H; const g = VIGN.getContext('2d'); const gr = g.createRadialGradient(W / 2, H * 0.48, H * 0.22, W / 2, H * 0.5, H * 0.72); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.75)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  ctx.globalAlpha = a; ctx.drawImage(VIGN, 0, 0); ctx.globalAlpha = 1;
}
function counterUI(t, t0, t1, title, v0, v1, goldAt) {
  if (t < t0 || t > t1) return;
  const k = seg(t, t0 + 0.12, t1 - 0.3), v = Math.round(lerp(v0, v1, Math.pow(k, 1.6)));
  const a = seg(t, t0, t0 + 0.12) * (1 - seg(t, t1 - 0.15, t1)), gold = v >= goldAt, pop = gold ? pulse(t, t1 - 0.3, 0.05, 0.4) : 0;
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '600 24px Oswald'; ctx.letterSpacing = '6px'; ctx.fillStyle = 'rgba(225,228,236,0.9)'; ctx.fillText(title, W / 2, 262);
  ctx.letterSpacing = '0px'; ctx.translate(W / 2, 322); const s = 1 + 0.18 * pop; ctx.scale(s, s);
  ctx.font = '84px Anton'; if (gold) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_GOLD, 0, 0, 150, 0.5 + 0.4 * pop); ctx.globalCompositeOperation = 'source-over'; }
  ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineJoin = 'round'; ctx.strokeText(String(v), 0, 0);
  ctx.fillStyle = gold ? '#ffd24a' : '#ffffff'; ctx.fillText(String(v), 0, 0); ctx.restore();
}
function endCard(t) {
  if (t < T_CARD) return;
  const a = seg(t, T_CARD, T_CARD + 0.5);
  ctx.fillStyle = `rgba(0,0,0,${0.66 * a})`; ctx.fillRect(0, 0, W, H);
  bigText(['THE LOUDEST', 'IN THE ROOM'], T_CARD + 0.25, T_END, t, 500, { size: 70, lh: 82, stagger: 0.2 });
  bigText(['IS RARELY', 'THE STRONGEST.'], T_CARD + 1.25, T_END, t, 700, { size: 70, lh: 82, stagger: 0.2, gold: [0, 1] });
}
function transitions(t) {
  let blk = 0;
  if (t > 37.4) blk = seg(t, 37.4, T_END);
  if (blk > 0) { ctx.fillStyle = `rgba(0,0,0,${blk})`; ctx.fillRect(0, 0, W, H); }
  const wf = Math.max(0.55 * pulse(t, 0.62, 0.01, 0.2), 0.45 * pulse(t, T_GO, 0.01, 0.25), 0.7 * pulse(t, T_FB, 0.01, 0.3), 0.35 * pulse(t, T_FB2, 0.01, 0.18), 0.35 * pulse(t, T_FB3, 0.01, 0.18), 0.35 * pulse(t, T_FB4, 0.01, 0.18), 0.35 * pulse(t, T_FB5, 0.01, 0.18), 0.3 * pulse(t, 19.05, 0.01, 0.15),
    0.6 * pulse(t, T_S4, 0.01, 0.3), 0.6 * pulse(t, 23.0, 0.01, 0.12), 0.6 * pulse(t, 23.2, 0.01, 0.12), 0.6 * pulse(t, 23.4, 0.01, 0.12), 0.4 * pulse(t, 23.6, 0.01, 0.2), 0.95 * pulse(t, T_SLAM, 0.01, 0.35), 0.2 * pulse(t, T_S5, 0.01, 0.15));
  if (wf > 0) { ctx.fillStyle = `rgba(255,255,255,${wf})`; ctx.fillRect(0, 0, W, H); }
}
function post(t) {
  ctx.globalAlpha = 0.045; ctx.globalCompositeOperation = 'overlay';
  const ox = (hash(Math.floor(t * 30)) * 256) | 0, oy = (hash(Math.floor(t * 30) + 7) * 256) | 0;
  for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) ctx.drawImage(GRAIN, x, y);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
function renderFrame(t) {
  CUR_T = t; UI = []; INSERT = false;
  ctx.save();
  if (t < T_S2) scene1(t); else if (t < T_FB) scene2(t); else if (t < T_FB2) scene3a(t); else if (t < T_FB3) scene3b(t);
  else if (t < T_FB4) scene3c(t); else if (t < T_FB5) scene3d(t); else if (t < T_S4) scene3e(t); else if (t < T_S5) scene4(t); else scene5(t);
  ctx.restore();
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  vignette(1);
  for (const f of UI) f();
  label('HE HAD NO IDEA...', 8.72, 9.28, t, 190);
  label('WHILE HE PARTIED...', 9.38, 11.35, t, 190); label('...HE TRAINED.', 11.48, 13.75, t, 190);
  label('WHILE HE SLEPT...', 13.88, 15.55, t, 190); label('...HE RAN.', 15.68, 17.75, t, 190);
  label('EVERY. SINGLE. DAY.', 17.88, 20.25, t, 190);
  counterUI(t, 11.5, 13.75, 'PULL-UPS', 1, 100, 100);
  counterUI(t, 17.9, 20.25, 'DAY', 1, 365, 365);
  popText('GO!', T_GO, 8.6, t, 1010, 140, '#ffd24a');
  bigText(['QUIET', "DOESN'T MEAN", 'WEAK.'], 31.6, T_CARD + 0.2, t, 470, { size: 78, lh: 90, stagger: 0.28, gold: [2] });
  transitions(t);
  endCard(t);
  post(t);
}
function initScene() {
  GLOW_WARM = makeGlow([255, 190, 110], 128, 0); GLOW_COOL = makeGlow([170, 200, 255], 128, 0); GLOW_ORG = makeGlow([255, 140, 60], 128, 0);
  GLOW_GRN = makeGlow([60, 255, 120], 128, 0); GLOW_RED2 = makeGlow([255, 50, 40], 128, 0); GLOW_GOLD = makeGlow([255, 210, 90], 128, 0); GLOW_BLU = makeGlow([80, 140, 255], 128, 0); GLOW_MOON = makeGlow([200, 214, 255], 128, 0);
  GLOW_PINK = makeGlow([255, 70, 200], 128, 0); GLOW_CYAN = makeGlow([60, 210, 255], 128, 0); GLOW_PURP = makeGlow([160, 90, 255], 128, 0);
}
