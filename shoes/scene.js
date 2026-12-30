// scene.js — "DAD'S SHOES": a boy is mocked for his torn shoes, blames his father,
// never sees the two jobs, gets new shoes — then sees what his father walks in.
'use strict';
ITEM = 'none';
const T_S2 = 5.0, T_S3 = 8.03, T_S3B = 10.4, T_S3C = 12.8, T_S4 = 16.0, T_S4B = 18.3, T_S4C = 20.6, T_S5 = 23.0, T_S6 = 27.0, T_REV = 28.26, T_S7 = 30.6, T_S8 = 31.6, T_END = 41.0;
let CUR_T = 0;
let GLOW_WARM = null, GLOW_COOL = null, GLOW_ORG = null, GLOW_GRN = null, GLOW_RED2 = null, GLOW_GOLD = null, GLOW_BLU = null, GLOW_MOON = null;
const OTH = [146, 149, 158], OTHO = [20, 21, 26], BIGC = [122, 126, 136];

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

// ================================================================ SHOES
// outline in (f,u) metres: f forward along the sole, u up from the ankle joint
const SHOE_T = {
  torn: { up: [150, 140, 126], sole: [186, 178, 160], lace: [214, 206, 190], trim: [112, 100, 88] },
  old: { up: [150, 140, 126], sole: [186, 178, 160], lace: [214, 206, 190], trim: [112, 100, 88] },
  fresh: { up: [248, 248, 252], sole: [214, 40, 50], lace: [250, 250, 252], trim: [214, 40, 50] },
  taped: { up: [86, 62, 46], sole: [44, 34, 28], lace: [60, 46, 36], trim: [64, 46, 34] },
  leather: { up: [92, 52, 30], sole: [34, 24, 20], lace: [40, 26, 18], trim: [70, 40, 24] },
  black: { up: [26, 26, 30], sole: [16, 16, 18], lace: [10, 10, 12], trim: [40, 40, 46] },
  ripped: { up: [150, 140, 126], sole: [186, 178, 160], lace: [214, 206, 190], trim: [112, 100, 88] },
  soleonly: { up: [150, 140, 126], sole: [186, 178, 160], lace: [214, 206, 190], trim: [112, 100, 88] },
  sock: { up: [190, 192, 200], sole: [170, 172, 180], lace: [190, 192, 200], trim: [160, 162, 170] },
};
function shoePath(M, pts) { ctx.beginPath(); pts.forEach((q, i) => { const p = M(q[0], q[1]); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); }
function shoeDraw(M, type, flap, px, fk = 0, outc = [14, 14, 18]) {
  const C0 = SHOE_T[type] || SHOE_T.old, fc = FOG.col;
  const cu = rgb(mix(C0.up, fc, fk)), cs = rgb(mix(C0.sole, fc, fk)), ct = rgb(mix(C0.trim, fc, fk)), co = rgb(mix(outc, fc, fk * 0.9));
  const lw = Math.max(0.8, px * 0.012);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (type === 'sock') {
    const pts = [[-0.06, 0.05], [-0.07, -0.01], [-0.06, -0.04], [0.13, -0.04], [0.16, -0.02], [0.14, 0.02], [0.06, 0.03], [0.02, 0.06]];
    shoePath(M, pts); ctx.fillStyle = cu; ctx.fill(); ctx.strokeStyle = co; ctx.lineWidth = lw; ctx.stroke(); return;
  }
  const big = px > 60;
  if (type === 'soleonly') {
    const sp = [[-0.078, -0.022], [0.17, -0.022], [0.195, -0.026], [0.2, -0.032], [0.185, -0.047], [-0.07, -0.047], [-0.08, -0.035]];
    shoePath(M, sp); ctx.fillStyle = cs; ctx.fill(); ctx.strokeStyle = co; ctx.lineWidth = lw; ctx.stroke(); return;
  }
  if (type === 'ripped') { // sole gone: sock shows underneath
    shoePath(M, [[-0.07, -0.022], [0.18, -0.022], [0.17, -0.04], [-0.06, -0.042]]); ctx.fillStyle = rgb(mix([176, 170, 160], fc, fk)); ctx.fill(); ctx.strokeStyle = co; ctx.lineWidth = lw; ctx.stroke();
  }
  // flapping toe sole (drawn first: it hangs below)
  const hingeF = -0.01, hingeU = -0.045;
  const rot = (f, u) => { if (flap <= 0 || f <= hingeF) return [f, u]; const c = Math.cos(flap), s = Math.sin(flap), df = f - hingeF, du = u - hingeU; return [hingeF + df * c + du * s, hingeU - df * s + du * c]; };
  const soleTop = -0.022;
  if (flap > 0.01) {
    // dark mouth
    const m = [[hingeF, soleTop], [0.17, soleTop + 0.004], rot(0.19, soleTop), rot(0.19, -0.045), rot(0.06, -0.045), [hingeF, -0.045]];
    shoePath(M, m); ctx.fillStyle = rgb(mix([20, 10, 12], fc, fk)); ctx.fill();
    if (big) { // sock toe inside the mouth
      const q = [rot(0.04, soleTop - 0.002), [0.12, soleTop + 0.004], [0.16, soleTop - 0.004], rot(0.15, soleTop - 0.012), rot(0.06, soleTop - 0.012)];
      shoePath(M, q); ctx.fillStyle = rgb(mix([168, 160, 150], fc, fk)); ctx.fill();
    }
  }
  if (type !== 'ripped') {
  // sole (heel part fixed, toe part rotates)
  const soleHeel = [[-0.078, soleTop], [hingeF, soleTop], [hingeF, -0.047], [-0.07, -0.047], [-0.08, -0.035]];
  shoePath(M, soleHeel); ctx.fillStyle = cs; ctx.fill(); ctx.strokeStyle = co; ctx.lineWidth = lw; ctx.stroke();
  const soleToe = [[hingeF, soleTop], [0.17, soleTop], [0.195, soleTop - 0.004], [0.2, -0.032], [0.185, -0.047], [hingeF, -0.047]].map(q => rot(q[0], q[1]));
  shoePath(M, soleToe); ctx.fillStyle = cs; ctx.fill(); ctx.stroke();
  }
  if (flap > 0.01 && big) { ctx.strokeStyle = rgb(mix([240, 240, 236], fc, fk)); ctx.lineWidth = Math.max(0.6, px * 0.004); for (let i = 0; i < 4; i++) { const f = 0.04 + i * 0.04, a = rot(f, soleTop), b = rot(f - 0.01, soleTop + 0.008); const pa = M(a[0], a[1]), pb = M(b[0], b[1]); ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]); ctx.stroke(); } }
  // upper
  const up = [[-0.055, 0.058], [-0.075, 0.03], [-0.08, -0.005], [-0.078, soleTop], [0.17, soleTop], [0.198, soleTop + 0.008], [0.19, 0.012], [0.15, 0.03], [0.07, 0.044], [0.03, 0.068], [0.0, 0.07]];
  shoePath(M, up); ctx.fillStyle = cu; ctx.fill(); ctx.strokeStyle = co; ctx.lineWidth = lw; ctx.stroke();
  if (!big && px < 20) return;
  // toe cap / heel tab / stripe
  ctx.lineWidth = Math.max(0.6, px * 0.007);
  if (type === 'fresh') {
    shoePath(M, [[-0.06, 0.055], [-0.078, 0.02], [-0.04, 0.02], [-0.032, 0.05]]); ctx.fillStyle = ct; ctx.fill();
    shoePath(M, [[-0.02, -0.005], [0.06, 0.03], [0.1, 0.03], [0.02, -0.008]]); ctx.fill();
    shoePath(M, [[0.01, -0.01], [0.09, 0.024], [0.13, 0.022], [0.05, -0.012]]); ctx.fill();
    // shine
    if (big) { const a = M(-0.05, 0.04), b = M(0.15, 0.02); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = px * 0.006; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - px * 0.01, b[0], b[1]); ctx.stroke(); }
  } else if (type === 'leather' || type === 'black') {
    const a = M(0.12, 0.028), b = M(0.18, 0.006); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = px * 0.008; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    const c = M(-0.06, 0.04), d = M(-0.02, 0.05); ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.stroke();
  } else {
    shoePath(M, [[0.13, soleTop], [0.17, soleTop], [0.196, soleTop + 0.008], [0.188, 0.012], [0.15, 0.028], [0.13, 0.03]]); ctx.fillStyle = rgb(mix(mix(C0.up, [255, 255, 255], 0.25), fc, fk)); ctx.fill();
  }
  // laces
  if (type !== 'leather' && type !== 'black') {
    ctx.strokeStyle = rgb(mix(C0.lace, fc, fk)); ctx.lineWidth = Math.max(0.6, px * 0.006);
    for (let i = 0; i < 4; i++) { const f = 0.02 + i * 0.028, a = M(f, 0.064 - i * 0.007), b = M(f + 0.02, 0.05 - i * 0.006); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
  } else {
    ctx.strokeStyle = rgb(mix(C0.lace, fc, fk)); ctx.lineWidth = Math.max(0.6, px * 0.005);
    const a = M(0.02, 0.06), b = M(0.08, 0.04); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  }
  // wear & damage
  if (type === 'torn' || type === 'old' || type === 'ripped') {
    if (big) { ctx.fillStyle = rgb(mix([110, 100, 88], fc, fk)); for (const [f, u, r] of [[-0.04, 0.01, 0.012], [0.08, 0.02, 0.009], [0.14, 0.0, 0.008]]) { const p = M(f, u); ctx.beginPath(); ctx.arc(p[0], p[1], px * r, 0, 7); ctx.fill(); } }
    if (type === 'torn') { const p = M(0.05, 0.0); ctx.fillStyle = rgb(mix([24, 14, 14], fc, fk)); ctx.beginPath(); ctx.ellipse(p[0], p[1], px * 0.02, px * 0.012, 0.3, 0, 7); ctx.fill(); }
  }
  if (type === 'taped') {
    // hole at the toe with a sock toe peeking out
    const p = M(0.172, 0.0); ctx.fillStyle = rgb(mix([18, 12, 10], fc, fk)); ctx.beginPath(); ctx.ellipse(p[0], p[1], px * 0.024, px * 0.017, 0, 0, 7); ctx.fill();
    ctx.fillStyle = rgb(mix([150, 150, 156], fc, fk)); ctx.beginPath(); ctx.ellipse(p[0] + px * 0.004, p[1] + px * 0.002, px * 0.015, px * 0.011, 0, 0, 7); ctx.fill();
    // duct tape bands
    for (const [f0, f1] of [[0.035, 0.07], [0.1, 0.128]]) {
      shoePath(M, [[f0, -0.05], [f1, -0.05], [f1 + 0.008, 0.044 - (f1 - 0.05) * 0.4], [f0 + 0.008, 0.05 - (f0 - 0.05) * 0.4]]);
      ctx.fillStyle = rgb(mix([176, 180, 188], fc, fk)); ctx.fill(); ctx.strokeStyle = rgb(mix([110, 114, 122], fc, fk)); ctx.lineWidth = Math.max(0.6, px * 0.004); ctx.stroke();
      if (big) { const a = M(f0 + 0.01, 0.0), b = M(f1 - 0.004, 0.02); ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    }
    if (big) { ctx.strokeStyle = rgb(mix([40, 28, 22], fc, fk)); ctx.lineWidth = px * 0.004; for (const [f, u] of [[-0.05, 0.03], [0.0, 0.05], [0.15, 0.02]]) { const a = M(f, u), b = M(f + 0.015, u - 0.02); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
  }
}
// draw a shoe anywhere: origin = ankle point, fwd/up unit vectors (world), s = scale
function drawShoeAt(o, fwd, up, s, type, flap = 0, fk = null) {
  const M = (f, u) => { const p = proj(o[0] + (fwd[0] * f + up[0] * u) * s, o[1] + (fwd[1] * f + up[1] * u) * s, o[2] + (fwd[2] * f + up[2] * u) * s); return p ? [p[0], p[1]] : [-9999, -9999]; };
  const c = proj(o[0], o[1], o[2]); if (!c) return;
  const px = C.f / c[2] * s;
  if (px * 0.25 < 1.2) return;
  shoeDraw(M, type, flap, px, fk === null ? fogK(c[2]) * 0.97 : fk);
}
function drawShoe(F, side, col) {
  const a = F.a, Wj = F.WJ, s = a.scale || 1;
  const kI = side ? 7 : 4, fI = side ? 8 : 5;
  const fx = Wj[fI * 3], fy = Wj[fI * 3 + 1], fz = Wj[fI * 3 + 2];
  let dx = fx - Wj[kI * 3], dy = fy - Wj[kI * 3 + 1], dz = fz - Wj[kI * 3 + 2]; const dl = Math.hypot(dx, dy, dz) || 1; dx /= dl; dy /= dl; dz /= dl;
  let ox = F.fx, oy = 0, oz = F.fz;
  if (a.pose && a.pose.rot) { const r = a.pose.rot * DEG; ox = F.fx * Math.cos(r); oy = -Math.sin(r); oz = F.fz * Math.cos(r); }
  const dt = ox * dx + oy * dy + oz * dz; ox -= dt * dx; oy -= dt * dy; oz -= dt * dz; const ol = Math.hypot(ox, oy, oz) || 1; ox /= ol; oy /= ol; oz /= ol;
  const sh = a.shoes, type = typeof sh === 'string' ? sh : (side ? sh.R : sh.L);
  if (!type || type === 'none') return;
  let flap = 0;
  if (type === 'torn' || (type === 'taped' && a.tapeFlap)) { const lift = clamp((fy - (a.y || 0) - 0.05 * s) / (0.09 * s)); flap = (type === 'torn' ? 0.62 : 0.3) * lift + (a.flapExtra || 0); }
  drawShoeAt([fx, fy, fz], [ox, oy, oz], [-dx, -dy, -dz], s, type, flap, col.fk);
}

// ================================================================ ACCESSORIES
function drawJersey(F, col) { // torso clothing dispatcher (engine hook)
  const a = F.a, S = F.SJ, sc = F.scale * (a.scale || 1);
  const nx = S[3], ny = S[4], px = S[0], py = S[1];
  let dx = px - nx, dy = py - ny; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
  const qx = -dy, qy = dx;
  const pt = (b, d, w) => [b[0] + dx * d * sc + qx * w * sc, b[1] + dy * d * sc + qy * w * sc];
  const T = [nx, ny], B = [px, py];
  const poly = (P0, fill, w = 1) => { ctx.beginPath(); P0.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = rgb(col.out); ctx.lineWidth = Math.max(1, sc * 0.016 * w); ctx.stroke(); };
  const fk = col.fk, cm = c => rgb(mix(c, FOG.col, fk));
  const type = a.jersey;
  if (type === 'vest') {
    poly([pt(T, 0.02, 0.075), pt(T, 0.02, -0.075), pt(B, 0.04, -0.09), pt(B, 0.04, 0.09)], cm([255, 124, 24]));
    ctx.strokeStyle = cm([230, 236, 240]); ctx.lineWidth = Math.max(1, sc * 0.022);
    for (const d of [0.2, 0.36]) { const p0 = pt(T, d, 0.08), p1 = pt(T, d, -0.08); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); }
  } else if (type === 'apron') {
    const e = pt(B, 0.34, 0.0);
    poly([pt(T, 0.1, 0.06), pt(T, 0.1, -0.06), pt(B, 0.0, -0.085), [e[0] + qx * -0.095 * sc, e[1] + qy * -0.095 * sc], [e[0] + qx * 0.095 * sc, e[1] + qy * 0.095 * sc], pt(B, 0.0, 0.085)], cm([214, 218, 222]));
    ctx.strokeStyle = cm([150, 156, 162]); ctx.lineWidth = Math.max(1, sc * 0.008); const p0 = pt(T, 0.1, 0.0), p1 = pt(T, -0.02, 0.0); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
    // wet stains
    ctx.fillStyle = 'rgba(90,110,130,0.25)'; const w = pt(B, -0.05, 0.02); ctx.beginPath(); ctx.ellipse(w[0], w[1], sc * 0.05, sc * 0.035, 0, 0, 7); ctx.fill();
  } else if (type === 'suit') {
    poly([pt(T, -0.01, 0.1), pt(T, -0.01, -0.1), pt(B, 0.12, -0.11), pt(B, 0.12, 0.11)], cm([30, 40, 66]));
    poly([pt(T, 0.0, 0.035), pt(T, 0.0, -0.035), pt(T, 0.2, 0.0)], cm([236, 238, 242]), 0.6);
    poly([pt(T, 0.03, 0.012), pt(T, 0.03, -0.012), pt(T, 0.24, -0.018), pt(T, 0.29, 0.0), pt(T, 0.24, 0.018)], cm([150, 30, 40]), 0.5);
  } else if (type === 'sweater') {
    poly([pt(T, -0.01, 0.09), pt(T, -0.01, -0.09), pt(B, 0.06, -0.1), pt(B, 0.06, 0.1)], cm(a.sweaterCol || [120, 96, 70]));
  }
}
function figExtras(F) {
  const a = F.a, S = F.SJ, sc = F.scale, col = figColors(F), hr = SK.hr * sc;
  const hx = S[6], hy = S[7];
  const ux = S[6] - S[3], uy = S[7] - S[4], ul = Math.hypot(ux, uy) || 1, ang = Math.atan2(ux / ul, -uy / ul);
  const dir = scrDir(F), dsg = dir >= 0 ? 1 : -1, side = Math.min(1, Math.abs(dir));
  const fk = col.fk, cm = c => rgb(mix(c, FOG.col, fk));
  const ow = Math.max(1, sc * 0.016);
  if (a.backpack) { // behind the shoulders: drawn as a slab on the back side
    const bx = lerp(S[3], S[0], 0.35) - dsg * hr * 0.95 * side, by = lerp(S[4], S[1], 0.35);
    ctx.save(); ctx.globalCompositeOperation = 'destination-over'; ctx.fillStyle = cm(a.backpack); ctx.strokeStyle = rgb(col.out); ctx.lineWidth = ow;
    rrect(bx - hr * 0.55, by - hr * 1.2, hr * 1.1, hr * 2.2, hr * 0.35); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  if (a.cap || a.hardhat) {
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang);
    ctx.strokeStyle = rgb(col.out); ctx.lineWidth = ow;
    if (a.hardhat) {
      ctx.fillStyle = cm([250, 196, 30]);
      ctx.beginPath(); ctx.arc(0, -hr * 0.12, hr * 1.1, Math.PI, 2 * Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-hr * 1.35, -hr * 0.1); ctx.lineTo(hr * 1.35, -hr * 0.1); ctx.lineTo(hr * 1.35, hr * 0.04); ctx.lineTo(-hr * 1.35, hr * 0.04); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-hr * 0.12, -hr * 1.15, hr * 0.24, hr * 1.0);
    } else {
      ctx.fillStyle = cm(a.cap);
      ctx.beginPath(); ctx.arc(0, -hr * 0.08, hr * 1.06, Math.PI, 2 * Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
      const bl = hr * (0.25 + 0.75 * side);
      ctx.beginPath(); ctx.moveTo(-dsg * hr * 0.2, -hr * 0.1); ctx.lineTo(dsg * (hr * 0.9 + bl), -hr * 0.02); ctx.lineTo(dsg * (hr * 0.9 + bl), hr * 0.08); ctx.lineTo(-dsg * hr * 0.2, hr * 0.02); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
  if (a.hair) { // grey hair rim for the old father
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang); ctx.fillStyle = cm(a.hair);
    ctx.beginPath(); ctx.arc(-dsg * hr * 0.25 * side, -hr * 0.1, hr * 1.04, Math.PI * 0.95, Math.PI * 1.6); ctx.arc(-dsg * hr * 0.05, -hr * 0.1, hr * 0.8, Math.PI * 1.6, Math.PI * 0.95, true); ctx.fill(); ctx.restore();
  }
  if (a.glasses && sc > 50) {
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang); ctx.strokeStyle = cm([26, 26, 30]); ctx.lineWidth = Math.max(1, sc * 0.012);
    const cx = dsg * hr * 0.55 * side;
    if (side > 0.4) { ctx.beginPath(); ctx.arc(cx + dsg * hr * 0.12, -hr * 0.05, hr * 0.28, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx - dsg * hr * 0.16, -hr * 0.1); ctx.lineTo(-dsg * hr * 0.5, -hr * 0.15); ctx.stroke(); }
    else { for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * hr * 0.36, -hr * 0.05, hr * 0.27, 0, 7); ctx.stroke(); } }
    ctx.restore();
  }
  if (a.mustache && sc > 50) {
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang); ctx.fillStyle = cm(a.mustache);
    const cx = dsg * hr * 0.72 * side; ctx.beginPath(); ctx.ellipse(cx, hr * 0.35, hr * (0.22 + 0.15 * (1 - side)), hr * 0.09, dsg * 0.15, 0, 7); ctx.fill(); ctx.restore();
  }
  if (a.sweat > 0.01 && sc > 40) {
    for (let i = 0; i < 3; i++) {
      const ph = (CUR_T * 1.6 + i / 3) % 1, x = hx - dsg * hr * (0.6 + 0.6 * ph) + (i - 1) * hr * 0.4, y = hy - hr * 0.6 + hr * 1.2 * ph * ph;
      ctx.fillStyle = `rgba(160,210,255,${a.sweat * (1 - ph)})`; ctx.beginPath(); ctx.moveTo(x, y - hr * 0.22); ctx.quadraticCurveTo(x + hr * 0.12, y, x, y + hr * 0.08); ctx.quadraticCurveTo(x - hr * 0.12, y, x, y - hr * 0.22); ctx.fill();
    }
  }
  if (a.tear > 0.01 && sc > 50) {
    for (let i = 0; i < 2; i++) {
      const ph = (CUR_T * 0.7 + i * 0.5) % 1, ex = hx + dsg * hr * 0.55 * Math.max(0.35, side), y = hy + hr * (-0.05 + 0.9 * ph);
      ctx.fillStyle = `rgba(150,205,255,${a.tear * (ph < 0.85 ? 0.95 : (1 - ph) * 6)})`; ctx.beginPath(); ctx.moveTo(ex, y - hr * 0.2); ctx.quadraticCurveTo(ex + hr * 0.11, y, ex, y + hr * 0.07); ctx.quadraticCurveTo(ex - hr * 0.11, y, ex, y - hr * 0.2); ctx.fill();
    }
  }
  if (a.zzz > 0.01) {
    ctx.save(); ctx.font = `700 ${Math.round(hr * 0.9)}px Oswald`; ctx.textAlign = 'center';
    for (let i = 0; i < 3; i++) { const ph = (CUR_T * 0.6 + i / 3) % 1; ctx.fillStyle = `rgba(230,236,255,${a.zzz * Math.sin(Math.PI * ph)})`; ctx.fillText('Z', hx + hr * (0.6 + 1.2 * ph), hy - hr * (0.8 + 2.2 * ph)); }
    ctx.restore();
  }
  if (a.bag) { // cement bag on the shoulder
    const sx = S[3] - dsg * hr * 2.0, sy = S[4] - hr * 0.35;
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(dsg * -0.12);
    ctx.fillStyle = cm([214, 200, 170]); ctx.strokeStyle = rgb(col.out); ctx.lineWidth = ow;
    rrect(-hr * 1.8, -hr * 0.7, hr * 3.6, hr * 1.4, hr * 0.5); ctx.fill(); ctx.stroke();
    if (sc > 50) { ctx.fillStyle = cm([180, 60, 40]); ctx.fillRect(-hr * 0.6, -hr * 0.35, hr * 1.2, hr * 0.7); ctx.fillStyle = cm([250, 240, 220]); ctx.font = `700 ${Math.round(hr * 0.45)}px Oswald`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('50KG', 0, 0); }
    ctx.restore();
  }
  if (a.bottle) {
    const x = S[a.bottle * 3], y = S[a.bottle * 3 + 1];
    ctx.fillStyle = cm([150, 200, 236]); ctx.strokeStyle = rgb(col.out); ctx.lineWidth = Math.max(1, ow * 0.7);
    rrect(x - hr * 0.22, y - hr * 0.9, hr * 0.44, hr * 1.1, hr * 0.12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = cm([40, 90, 170]); ctx.fillRect(x - hr * 0.14, y - hr * 1.08, hr * 0.28, hr * 0.2);
  }
  if (a.sandwich) {
    const x = S[a.sandwich * 3], y = S[a.sandwich * 3 + 1];
    ctx.fillStyle = cm([226, 190, 120]); ctx.strokeStyle = rgb(col.out); ctx.lineWidth = Math.max(1, ow * 0.6);
    ctx.beginPath(); ctx.moveTo(x - hr * 0.5, y + hr * 0.2); ctx.lineTo(x + hr * 0.5, y + hr * 0.2); ctx.lineTo(x, y - hr * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = cm([90, 170, 70]); ctx.fillRect(x - hr * 0.35, y - hr * 0.02, hr * 0.7, hr * 0.08);
  }
  if (a.plate) { // plate + sponge
    const x = (S[33] + S[42]) / 2, y = (S[34] + S[43]) / 2;
    ctx.fillStyle = cm([236, 238, 240]); ctx.strokeStyle = rgb(col.out); ctx.lineWidth = Math.max(1, ow * 0.7);
    ctx.beginPath(); ctx.ellipse(x + dsg * hr * 0.3, y, hr * 0.85, hr * 0.28, dsg * -0.5 + a.plateRot, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = cm([250, 210, 60]); ctx.fillRect(S[42] - hr * 0.2, S[43] - hr * 0.2, hr * 0.4, hr * 0.3);
  }
  if (a.boxHeld) { // shoe box between the hands
    const x = (S[33] + S[42]) / 2, y = (S[34] + S[43]) / 2;
    ctx.fillStyle = cm([214, 120, 48]); ctx.strokeStyle = rgb(col.out); ctx.lineWidth = ow;
    ctx.fillRect(x - hr * 1.5, y - hr * 0.75, hr * 3.0, hr * 1.1); ctx.strokeRect(x - hr * 1.5, y - hr * 0.75, hr * 3.0, hr * 1.1);
    ctx.fillStyle = cm([240, 150, 70]); ctx.fillRect(x - hr * 1.6, y - hr * 0.95, hr * 3.2, hr * 0.32); ctx.strokeRect(x - hr * 1.6, y - hr * 0.95, hr * 3.2, hr * 0.32);
  }
  if (a.halo > 0.01) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_GOLD, S[3], S[4], sc * 1.2, a.halo * 0.5); ctx.globalCompositeOperation = 'source-over'; }
}

// ================================================================ COUNTER
function savedAt(t) {
  const K = [[8.25, 0], [9.8, 0], [10.36, 2.5], [11.56, 6.5], [12.8, 7.0], [15.9, 23.5], [16.0, 23.5], [18.2, 31.0], [18.6, 31.0], [19.85, 50.0]];
  if (t <= K[0][0]) return 0;
  for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const k = seg(t, K[i - 1][0], K[i][0]); return lerp(K[i - 1][1], K[i][1], i === K.length - 1 ? easeIn(k) : k); }
  return 50;
}
function drawCounter(t) {
  if (t < 8.25 || t > 20.55) return;
  const v = savedAt(t), gold = t > 19.85, pop = pulse(t, 19.85, 0.06, 0.6);
  const a = seg(t, 8.25, 8.45) * (1 - seg(t, 20.35, 20.55));
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '600 22px Oswald'; ctx.letterSpacing = '5px'; ctx.fillStyle = 'rgba(220,224,232,0.85)';
  ctx.fillText('SAVED FOR HIS SHOES', W / 2, 222);
  ctx.letterSpacing = '0px';
  const s = 1 + 0.16 * pop; ctx.translate(W / 2, 270); ctx.scale(s, s);
  ctx.font = '54px Anton';
  if (gold) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_GOLD, 0, 0, 130, 0.55 + 0.4 * pop); ctx.globalCompositeOperation = 'source-over'; }
  ctx.fillStyle = gold ? '#ffd76a' : '#ffffff'; ctx.fillText('$' + (Math.round(v * 2) / 2).toFixed(2) + (gold ? ' / $50' : ' / $50'), 0, 0);
  ctx.restore();
}

// ================================================================ EXTRA POSES
const TABLE_SIT = P({ lt: 88, rt: 84, lk: 92, rk: 88, lean: 10, neck: 14, lsa: 46, rsa: 54, lea: 70, rea: 64, lab: -6, rab: -8, ground: 0 });
const SPOON = P({ lt: 88, rt: 84, lk: 92, rk: 88, lean: 16, neck: 16, lsa: 46, rsa: 70, lea: 70, rea: 110, lab: -6, rab: -12, ground: 0 });
const HEAD_DOWN_SIT = P({ lt: 88, rt: 84, lk: 92, rk: 88, lean: 18, neck: 40, lsa: 40, rsa: 44, lea: 74, rea: 70, lab: -8, rab: -8, ground: 0 });
const SHOUT = P({ lt: 10, rt: -8, lk: 10, rk: 10, lean: 14, neck: -14, lsa: -34, rsa: -38, lea: 52, rea: 56, lab: 26, rab: 26 });
const THROWP = P({ lt: 14, rt: -10, lk: 12, rk: 10, lean: 16, neck: -6, lsa: 20, rsa: 96, lea: 20, rea: 10, lab: 10, rab: 6 });
const POINTL = P({ lt: 4, rt: -4, lk: 6, rk: 6, lean: -12, neck: -20, lsa: 20, rsa: 92, lea: 40, rea: 4, lab: 6, rab: -10 });
const HIDE = P({ lt: 4, rt: 28, lk: 6, rk: 40, lean: 14, neck: 40, lsa: 6, rsa: 6, lea: 30, rea: 30, lab: -10, rab: -10 });
const CARRY = P({ lt: 4, rt: -4, lk: 8, rk: 8, lean: 14, neck: 10, lsa: 160, rsa: 20, lea: 70, rea: 30, lab: 14, rab: 6 });
const BEAM_SIT = P({ lt: 84, rt: 80, lk: 84, rk: 80, lean: 14, neck: 14, lsa: 40, rsa: 30, lea: 80, rea: 60, lab: -8, rab: 4, ground: 0 });
const DRINK = P({ lt: 84, rt: 80, lk: 84, rk: 80, lean: -6, neck: -24, lsa: 30, rsa: 120, lea: 60, rea: 120, lab: -4, rab: -16, ground: 0 });
const EAT = P({ lt: 84, rt: 80, lk: 84, rk: 80, lean: 10, neck: 6, lsa: 40, rsa: 76, lea: 70, rea: 118, lab: -8, rab: -14, ground: 0 });
const SCRUB = P({ lt: 4, rt: -4, lk: 8, rk: 8, lean: 28, neck: 26, lsa: 34, rsa: 30, lea: 34, rea: 40, lab: -14, rab: -12 });
const DOZE = P({ lt: 4, rt: -4, lk: 12, rk: 12, lean: 34, neck: 60, lsa: 22, rsa: 18, lea: 20, rea: 24, lab: -8, rab: -8 });
const HUNCH = P({ lt: 4, rt: -4, lk: 8, rk: 8, lean: 18, neck: 30, lsa: 14, rsa: 14, lea: 110, rea: 110, lab: -30, rab: -30 });
const COUNT = P({ lt: 88, rt: 84, lk: 92, rk: 88, lean: 26, neck: 30, lsa: 56, rsa: 60, lea: 56, rea: 50, lab: -10, rab: -8, ground: 0 });
const SMILE_SIT = P({ lt: 88, rt: 84, lk: 92, rk: 88, lean: -4, neck: -14, lsa: 40, rsa: 150, lea: 60, rea: 120, lab: -6, rab: 10, ground: 0 });
const TIPTOE = P({ lt: 10, rt: -8, lk: 22, rk: 18, lean: 20, neck: 12, lsa: 60, rsa: 64, lea: 60, rea: 56, lab: -14, rab: -12 });
const LIE = P({ rot: -90, lt: 0, rt: 0, lk: 6, rk: 4, lsa: 14, rsa: 12, lea: 30, rea: 26, lab: 4, rab: 4, neck: -4, ground: 0 });
const SIT_BED = P({ lt: 88, rt: 88, lk: 4, rk: 4, lean: 4, neck: 6, lsa: 20, rsa: 24, lea: 30, rea: 30, lab: 8, rab: 8, ground: 0 });
const SIT_BED_LOOK = P({ lt: 88, rt: 88, lk: 4, rk: 4, lean: 18, neck: 32, lsa: 30, rsa: 34, lea: 40, rea: 40, lab: 8, rab: 8, ground: 0 });
const HUGBOX = P({ lt: 4, rt: -4, lk: 6, rk: 6, lean: 4, neck: 18, lsa: 46, rsa: 50, lea: 104, rea: 100, lab: -26, rab: -24 });
const JUMPJOY = P({ lt: 30, rt: 24, lk: 70, rk: 64, lean: -6, neck: -24, lsa: 168, rsa: 164, lea: 14, rea: 10, lab: 18, rab: 18 });
const TIE = P({ lt: 86, lk: 92, rt: -16, rk: 104, lean: 42, neck: 24, lsa: 22, rsa: 28, lea: 16, rea: 20, lab: -4, rab: -4 });
const FROZEN = P({ lt: 4, rt: -4, lk: 5, rk: 5, lean: 2, neck: 28, lsa: 10, rsa: 10, lea: 20, rea: 20, lab: 6, rab: 6 });
const PAT = P({ lt: 4, rt: -4, lk: 5, rk: 5, lean: 6, neck: 14, lsa: 16, rsa: 98, lea: 10, rea: 40, lab: 6, rab: -10 });
const ARMCHAIR = P({ lt: 96, rt: 76, lk: 26, rk: 80, lean: -8, neck: 18, lsa: 22, rsa: 24, lea: 50, rea: 50, lab: 10, rab: 10, ground: 0 });
const ARMCHAIR_TOUCH = P({ lt: 80, rt: 76, lk: 84, rk: 80, lean: 14, neck: 26, lsa: 40, rsa: 72, lea: 40, rea: 26, lab: 6, rab: 4, ground: 0 });
const KNEEL_SHOE = P({ lt: 86, lk: 92, rt: -12, rk: 104, lean: 30, neck: 26, lsa: -12, rsa: -6, lea: 14, rea: 10, lab: -6, rab: -6 });
const KNEEL_LOOK = P({ lt: 86, lk: 92, rt: -12, rk: 104, lean: 6, neck: -16, lsa: 34, rsa: 40, lea: 60, rea: 56, lab: -8, rab: -6 });

// ================================================================ ENVIRONMENTS
const LAMP_O = [-1.4, 4.4, 1.4];
function glowAt(img, x, y, z, r, a) { const p = proj(x, y, z); if (!p) return; ctx.globalCompositeOperation = 'lighter'; glow(img, p[0], p[1], C.f / p[2] * r, a); ctx.globalCompositeOperation = 'source-over'; }
function wallText(s, x, y, z, size, col, font = 'Anton') { BB(x, y, z, 0, () => txt(s, 0, 0, size, col, font)); }

// ---------------- school hallway
const HW = { wz: 1.35, ceil: 3.1 };
function drawHallway(t, o = {}) {
  const wz = HW.wz;
  ctx.fillStyle = '#0a0a0c'; ctx.fillRect(0, 0, W, H);
  fquad(-12, 12, -8, wz, HW.ceil, rgb([44, 42, 46]));
  quad(-12, 12, 1.9, HW.ceil, wz + 0.02, vgrad(HW.ceil, 1.9, wz, [150, 140, 118], [186, 176, 150]));
  quad(-12, 12, 1.86, 1.96, wz, '#3c5a70');
  // banner
  BB(0.4, 2.55, wz - 0.01, 0, () => { ctx.fillStyle = '#9c2a32'; ctx.fillRect(-0.95, -0.17, 1.9, 0.34); ctx.fillStyle = '#c23a42'; ctx.fillRect(-0.95, -0.17, 1.9, 0.05); txt('SPIRIT WEEK', 0, 0.02, 0.2, '#fff1dc'); });
  drawClock(-1.75, 2.5, wz - 0.01, 8, 5);
  // lockers in banks with doors between
  const banks = [[-7, -2.3], [-1.3, 2.3], [3.3, 7]];
  for (const [x0, x1] of banks) {
    quad(x0, x1, 0, 1.86, wz - 0.005, '#203848');
    for (let x = x0; x < x1 - 0.01; x += 0.4) {
      const c = hash(Math.round(x * 10) * 1.7) > 0.9 ? [70, 110, 140] : [58, 98, 128];
      quad(x + 0.012, x + 0.388, 0.1, 1.82, wz - 0.012, vgrad(1.82, 0.1, wz, mix(c, [255, 255, 255], 0.08), mix(c, [0, 0, 0], 0.18)));
      for (let k = 0; k < 4; k++) quad(x + 0.1, x + 0.3, 1.6 - k * 0.04, 1.615 - k * 0.04, wz - 0.016, 'rgba(10,20,30,0.7)');
      for (let k = 0; k < 4; k++) quad(x + 0.1, x + 0.3, 0.34 - k * 0.04, 0.355 - k * 0.04, wz - 0.016, 'rgba(10,20,30,0.7)');
      quad(x + 0.3, x + 0.33, 0.86, 1.06, wz - 0.018, '#9aa6b0');
      quad(x + 0.15, x + 0.25, 1.4, 1.46, wz - 0.016, '#c8ccd2');
    }
  }
  // classroom doors
  for (const dx of [-1.8, 2.8]) {
    quad(dx - 0.5, dx + 0.5, 0, 2.25, wz - 0.004, '#2a2218');
    quad(dx - 0.44, dx + 0.44, 0, 2.19, wz - 0.008, vgrad(2.19, 0, wz, [134, 96, 62], [100, 70, 44]));
    quad(dx - 0.18, dx + 0.18, 1.3, 1.95, wz - 0.012, '#c8dce4'); quad(dx - 0.15, dx + 0.15, 1.33, 1.92, wz - 0.014, vgrad(1.92, 1.33, wz, [214, 230, 236], [160, 184, 196]));
    const p = proj(dx + 0.34, 1.0, wz - 0.02); if (p) { ctx.fillStyle = '#d8c070'; ctx.beginPath(); ctx.arc(p[0], p[1], C.f / p[2] * 0.035, 0, 7); ctx.fill(); }
    BB(dx, 2.38, wz - 0.01, 0, () => { ctx.fillStyle = '#1c1c22'; ctx.fillRect(-0.22, -0.08, 0.44, 0.16); txt(dx < 0 ? 'ROOM 104' : 'ROOM 106', 0, 0.005, 0.085, '#e8e8ee', 'Oswald'); });
  }
  // floor: checker tiles + glossy reflection
  fquad(-12, 12, -8, wz, 0, '#b8ad98');
  for (let i = -24; i < 24; i++) for (let j = -16; j < 3; j++) if ((i + j) & 1) { const x = i * 0.5, z = j * 0.5; if (z > wz) continue; fquad(x, x + 0.5, z, Math.min(z + 0.5, wz), 0.001, '#8e8574'); }
  { const a = proj(0, 0, wz), b = proj(0, 0, -1.5); if (a && b) { const g = ctx.createLinearGradient(0, a[1], 0, a[1] + (b[1] - a[1]) * 0.6); g.addColorStop(0, 'rgba(50,90,120,0.35)'); g.addColorStop(1, 'rgba(50,90,120,0)'); ctx.fillStyle = g; ctx.fillRect(0, a[1], W, (b[1] - a[1]) * 0.6); } }
  // ceiling lights
  for (const lx of [-4.5, -1.5, 1.5, 4.5]) {
    box(lx - 0.6, lx + 0.6, HW.ceil - 0.06, HW.ceil, -0.2, 0.5, [240, 242, 236]);
    glowAt(GLOW_W, lx, HW.ceil - 0.06, 0.15, 0.9, 0.3);
    drawCone(lx, HW.ceil - 0.06, 0.15, 0.6, 1.6, [255, 248, 230], 0.06);
  }
}

// ---------------- kitchen (home)
const KT = { wz: 1.5, ceil: 2.8 }, KTX = -0.25, KTZ = 0.3;
function drawKitchen(t, o = {}) {
  const wz = KT.wz, morn = o.morning ? 1 : 0, dark = o.dark || 0;
  ctx.fillStyle = '#060506'; ctx.fillRect(0, 0, W, H);
  fquad(-8, 8, -8, wz, KT.ceil, rgb(mix([22, 22, 20], [70, 66, 60], morn)));
  // wallpaper
  const wc0 = mix([58, 66, 54], [118, 128, 106], morn), wc1 = mix([42, 48, 40], [96, 104, 86], morn);
  quad(-8, 8, 0, KT.ceil, wz + 0.02, vgrad(KT.ceil, 0, wz, wc0, wc1));
  for (let x = -8; x < 8; x += 0.24) quad(x, x + 0.05, 0.85, KT.ceil, wz + 0.01, rgba(mix(wc0, [255, 255, 255], 0.2), 0.18));
  quad(-8, 8, 0, 0.85, wz, rgb(mix([52, 40, 32], [104, 80, 60], morn)));
  quad(-8, 8, 0.82, 0.88, wz - 0.004, rgb(mix([34, 26, 20], [70, 54, 40], morn)));
  // peeling patch + water stain
  fillPoly([[-3.0, 2.5, wz - 0.004], [-2.6, 2.6, wz - 0.004], [-2.7, 2.15, wz - 0.004], [-2.95, 2.25, wz - 0.004]], rgba(mix([86, 80, 66], [150, 140, 120], morn), 0.9));
  
  // front door (left)
  const dop = o.door || 0;
  quad(1.95, 2.85, 0, 2.12, wz - 0.004, '#1a120c');
  if (dop > 0.01) quad(2.01, 2.79, 0, 2.06, wz - 0.006, o.morning ? vgrad(2.06, 0, wz, [150, 166, 186], [96, 104, 116]) : vgrad(2.06, 0, wz, [30, 36, 54], [16, 18, 26]));
  { const hx = 2.79, an = dop * 1.25, ex = hx - 0.78 * Math.cos(an), ez = wz - 0.78 * Math.sin(an);
    fillPoly([[hx, 0, wz - 0.01], [ex, 0, ez], [ex, 2.06, ez], [hx, 2.06, wz - 0.01]], rgb(mix([84, 58, 40], [128, 92, 64], morn)));
    const kx = lerp(hx, ex, 0.86), kz = lerp(wz, ez, 0.86); const p = proj(kx, 1.0, kz - 0.02); if (p) { ctx.fillStyle = '#c8a050'; ctx.beginPath(); ctx.arc(p[0], p[1], C.f / p[2] * 0.03, 0, 7); ctx.fill(); } }
  // coat hook with jacket
  box(-3.35, -3.05, 1.7, 1.74, wz - 0.06, wz - 0.01, [60, 44, 30]);
  fillPoly([[-3.28, 1.72, wz - 0.03], [-3.1, 1.72, wz - 0.03], [-3.06, 1.1, wz - 0.04], [-3.34, 1.1, wz - 0.04]], rgb(mix([40, 50, 72], [70, 86, 116], morn)));
  // window over the sink
  const wx0 = -2.3, wx1 = -1.35, wy0 = 1.15, wy1 = 2.0;
  quad(wx0 - 0.06, wx1 + 0.06, wy0 - 0.06, wy1 + 0.06, wz - 0.004, '#2a1e16');
  if (morn) quad(wx0, wx1, wy0, wy1, wz - 0.006, vgrad(wy1, wy0, wz, [190, 210, 236], [250, 226, 180]));
  else { quad(wx0, wx1, wy0, wy1, wz - 0.006, vgrad(wy1, wy0, wz, [10, 14, 30], [26, 30, 54]));
    const a = proj(wx0, wy1, wz), b = proj(wx1, wy0, wz);
    if (a && b && o.rain) { ctx.save(); ctx.beginPath(); ctx.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.clip(); ctx.strokeStyle = 'rgba(170,184,230,0.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < 26; i++) { const x = a[0] + hash(i * 2.1) * (b[0] - a[0]) * 1.2, y = a[1] + ((hash(i * 5.3) * 300 + t * 480) % ((b[1] - a[1]) + 30)) - 15; ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 13); } ctx.stroke(); ctx.restore(); } }
  line3([(wx0 + wx1) / 2, wy0, wz - 0.008], [(wx0 + wx1) / 2, wy1, wz - 0.008], '#2a1e16', 3); line3([wx0, (wy0 + wy1) / 2, wz - 0.008], [wx1, (wy0 + wy1) / 2, wz - 0.008], '#2a1e16', 3);
  for (const [c0, c1] of [[wx0 - 0.2, wx0 + 0.04], [wx1 - 0.04, wx1 + 0.2]]) quad(c0, c1, 1.05, 2.12, wz - 0.03, rgb(mix([110, 70, 50], [190, 130, 90], morn)));
  // counter + sink
  box(-2.6, -1.05, 0, 0.88, 0.95, wz - 0.01, mix([70, 56, 44], [130, 104, 80], morn));
  box(-2.65, -1.0, 0.88, 0.93, 0.9, wz - 0.01, mix([120, 116, 108], [200, 196, 186], morn));
  box(-2.1, -1.6, 0.9, 0.935, 1.0, 1.35, [30, 32, 36]);
  line3([-1.85, 0.93, 1.42], [-1.85, 1.12, 1.42], '#9aa0a8', 3); line3([-1.85, 1.12, 1.42], [-1.85, 1.12, 1.28], '#9aa0a8', 3);
  box(-2.5, -2.3, 0.93, 1.05, 1.1, 1.3, [170, 70, 50]); // pot
  // fridge
  box(-0.75, -0.1, 0, 1.7, 0.95, wz - 0.01, mix([150, 148, 130], [224, 220, 200], morn));
  line3([-0.75, 1.2, 0.94], [-0.1, 1.2, 0.94], 'rgba(0,0,0,0.4)', 2); line3([-0.17, 1.3, 0.94], [-0.17, 1.55, 0.94], '#555', 3); line3([-0.17, 0.6, 0.94], [-0.17, 1.05, 0.94], '#555', 3);
  BB(-0.53, 1.42, 0.94, -4, () => { ctx.fillStyle = '#f4f2ea'; ctx.fillRect(-0.12, -0.1, 0.24, 0.2); ctx.strokeStyle = '#3070c0'; ctx.lineWidth = 0.012; ctx.beginPath(); ctx.arc(-0.03, -0.02, 0.03, 0, 7); ctx.moveTo(-0.03, 0.01); ctx.lineTo(-0.03, 0.06); ctx.moveTo(0.05, -0.03); ctx.arc(0.05, -0.03, 0.025, 0, 7); ctx.moveTo(0.05, 0.0); ctx.lineTo(0.05, 0.06); ctx.stroke(); ctx.fillStyle = '#e0a020'; ctx.beginPath(); ctx.arc(0.08, -0.07, 0.02, 0, 7); ctx.fill(); });
  // calendar
  BB(0.33, 1.6, wz - 0.01, 0, () => {
    ctx.fillStyle = '#f2efe6'; ctx.fillRect(-0.2, -0.24, 0.4, 0.48); ctx.fillStyle = '#b8323a'; ctx.fillRect(-0.2, -0.24, 0.4, 0.1); txt('MAY', 0, -0.19, 0.06, '#fff');
    const nx = Math.floor(o.xdays || 0);
    for (let i = 0; i < 30; i++) { const cx = -0.17 + (i % 6) * 0.068, cy = -0.1 + Math.floor(i / 6) * 0.065; ctx.strokeStyle = 'rgba(60,60,60,0.35)'; ctx.lineWidth = 0.004; ctx.strokeRect(cx - 0.002, cy - 0.02, 0.064, 0.06); if (i < nx) { ctx.strokeStyle = '#c0242c'; ctx.lineWidth = 0.008; ctx.beginPath(); ctx.moveTo(cx + 0.008, cy - 0.01); ctx.lineTo(cx + 0.052, cy + 0.032); ctx.moveTo(cx + 0.052, cy - 0.01); ctx.lineTo(cx + 0.008, cy + 0.032); ctx.stroke(); } }
  });
  // boy's door (right)
  const bd = o.boyDoor || 0;
  quad(0.72, 1.58, 0, 2.12, wz - 0.004, '#1a120c');
  if (bd > 0.01) quad(0.77, 1.53, 0, 2.06, wz - 0.006, vgrad(2.06, 0, wz, [40, 40, 60], [20, 20, 30]));
  { const hx = 0.77, an = bd * 1.2, ex = hx + 0.76 * Math.cos(an), ez = wz - 0.76 * Math.sin(an);
    fillPoly([[hx, 0, wz - 0.01], [ex, 0, ez], [ex, 2.06, ez], [hx, 2.06, wz - 0.01]], rgb(mix([84, 58, 40], [128, 92, 64], morn)));
    BB(lerp(hx, ex, 0.5), 1.55, lerp(wz, ez, 0.5) - 0.02, 0, () => { ctx.fillStyle = '#2a60a8'; ctx.fillRect(-0.12, -0.07, 0.24, 0.14); txt('KEEP OUT', 0, 0.005, 0.05, '#fff', 'Oswald'); }); }
  // floor
  fquad(-8, 8, -8, wz, 0, rgb(mix([58, 50, 42], [130, 116, 96], morn)));
  for (let i = -20; i < 20; i++) for (let j = -12; j < 4; j++) if ((i + j) & 1) { const x = i * 0.4, z = j * 0.4; if (z >= wz) continue; fquad(x, x + 0.4, z, Math.min(z + 0.4, wz), 0.001, rgb(mix([46, 40, 34], [108, 96, 80], morn))); }
  // table + chairs
  const TX = KTX, TZ = KTZ;
  box(TX - 0.66, TX + 0.66, 0.72, 0.77, TZ - 0.38, TZ + 0.38, mix([96, 66, 44], [150, 106, 70], morn));
  for (const [lx, lz] of [[-0.6, -0.32], [0.6, -0.32], [-0.6, 0.32], [0.6, 0.32]]) box(TX + lx - 0.03, TX + lx + 0.03, 0, 0.72, TZ + lz - 0.03, TZ + lz + 0.03, mix([70, 48, 32], [120, 84, 56], morn));
  // chairs: left (dad) and right (boy)
  for (const cx of [TX - 0.95, TX + 0.95]) {
    box(cx - 0.22, cx + 0.22, 0.46, 0.5, TZ - 0.22, TZ + 0.22, mix([80, 56, 38], [130, 92, 62], morn));
    for (const [lx, lz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) box(cx + lx - 0.02, cx + lx + 0.02, 0, 0.46, TZ + lz - 0.02, TZ + lz + 0.02, mix([60, 42, 28], [110, 78, 50], morn));
    const bx = cx < TX ? cx - 0.2 : cx + 0.2; box(bx - 0.02, bx + 0.02, 0.5, 1.05, TZ - 0.2, TZ + 0.2, mix([80, 56, 38], [130, 92, 62], morn));
  }
  if (dark > 0) { ctx.fillStyle = `rgba(0,0,0,${dark})`; ctx.fillRect(0, 0, W, H); }
}
function drawKitchenLamp(t, o = {}) {
  const TX = KTX, TZ = KTZ, sway = 0.03 * Math.sin(t * 1.3);
  line3([TX, KT.ceil, TZ], [TX + sway, 2.25, TZ], '#111', 2);
  box(TX + sway - 0.14, TX + sway + 0.14, 2.12, 2.25, TZ - 0.14, TZ + 0.14, [40, 36, 30]);
  if (o.morning) return;
  glowAt(GLOW_WARM, TX + sway, 2.08, TZ, 1.0, 0.9); glowAt(GLOW_WARM, TX + sway, 1.6, TZ, 3.0, 0.32);
  drawCone(TX + sway, 2.1, TZ, 0.14, 1.25, [255, 200, 130], 0.12, 0.0);
}

// ---------------- construction site
function drawSite(t, o = {}) {
  const noon = o.noon ? 1 : 0, hz = horizonY();
  const g = ctx.createLinearGradient(0, 0, 0, hz);
  if (noon) { g.addColorStop(0, '#4c86c4'); g.addColorStop(1, '#b8d4ea'); } else { g.addColorStop(0, '#141a3c'); g.addColorStop(0.55, '#6a4c6e'); g.addColorStop(0.85, '#e0865a'); g.addColorStop(1, '#f6c274'); }
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, Math.max(1, hz + 2));
  // sun
  { const p = proj(noon ? 6 : 3.5, noon ? 26 : 1.6, 60); if (p) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_GOLD, p[0], p[1], noon ? 120 : 160, noon ? 0.5 : 0.9); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = noon ? '#fffbe8' : '#ffe2a0'; ctx.beginPath(); ctx.arc(p[0], p[1], noon ? 22 : 34, 0, 7); ctx.fill(); } }
  if (noon) for (let i = 0; i < 5; i++) { const p = proj(-14 + i * 7 + t * 0.2, 12 + hash(i) * 6, 50); if (p) { ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(p[0] + k * 26 - 40, p[1] + (k % 2) * 6, 34, 16, 0, 0, 7); ctx.fill(); } } }
  drawSkyline(44, noon ? [120, 140, 170] : [44, 34, 58], noon ? 0 : 0.3, [255, 200, 130]);
  // crane far away
  { const cz = 26, cx = -7; const col = noon ? '#6a7890' : '#2a2034';
    for (let y = 0; y < 22; y += 1.2) { line3([cx - 0.5, y, cz], [cx + 0.5, y + 1.2, cz], col, 1.5); line3([cx + 0.5, y, cz], [cx - 0.5, y + 1.2, cz], col, 1.5); }
    line3([cx - 0.5, 0, cz], [cx - 0.5, 22, cz], col, 2.5); line3([cx + 0.5, 0, cz], [cx + 0.5, 22, cz], col, 2.5);
    line3([cx - 5, 22, cz], [cx + 16, 22, cz], col, 3); line3([cx, 25, cz], [cx + 14, 22, cz], col, 1.5); line3([cx, 25, cz], [cx - 5, 22, cz], col, 1.5);
    line3([cx + 10 + Math.sin(t * 0.5), 22, cz], [cx + 10 + Math.sin(t * 0.5), 15, cz], col, 1.2); }
  // building frame under construction
  const bz = 5.5, cc = noon ? [150, 150, 146] : [86, 72, 84], sc = noon ? [196, 110, 50] : [120, 70, 60];
  for (let lv = 0; lv < 4; lv++) box(-6, 6, lv * 3.2 + 3.0, lv * 3.2 + 3.3, bz, bz + 3, cc);
  for (let x = -6; x <= 6; x += 3) box(x - 0.18, x + 0.18, 0, 13, bz, bz + 0.36, mix(cc, [0, 0, 0], 0.12));
  // scaffolding
  for (let x = -5.5; x <= 5.5; x += 1.5) line3([x, 0, bz - 0.4], [x, 12, bz - 0.4], rgb(sc), 2);
  for (let y = 1.5; y < 12; y += 1.6) line3([-5.5, y, bz - 0.4], [5.5, y, bz - 0.4], rgb(sc), 2);
  for (let x = -5.5; x < 5.5; x += 1.5) for (let y = 0; y < 11; y += 3.2) line3([x, y, bz - 0.4], [x + 1.5, y + 1.6, bz - 0.4], rgba(sc, 0.6), 1);
  // ground
  fquad(-30, 30, -10, 40, 0, vgrad(0, 0, -4, noon ? [150, 124, 92] : [70, 54, 50], noon ? [176, 148, 110] : [96, 72, 62]));
  for (let i = 0; i < 30; i++) { const x = -6 + hash(i * 3.3) * 12, z = -2 + hash(i * 7.1) * 6; floorEllipse(x, z, 0.12 + hash(i) * 0.2, 0.04, rgba(noon ? [110, 90, 66] : [50, 40, 38], 0.6)); }
  for (const zz of [-0.9, -0.6]) floorLine([[-8, 0.002, zz], [8, 0.002, zz + 0.2]], rgba(noon ? [120, 98, 72] : [56, 44, 40], 0.7), 3);
  // props
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4 - r; c++) { const x = 2.2 + c * 0.42 + r * 0.21; box(x, x + 0.4, r * 0.16, r * 0.16 + 0.16, 1.0, 1.28, noon ? [222, 206, 172] : [150, 132, 118]); }
  for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) box(-3.2 + c * 0.24, -3.0 + c * 0.24, r * 0.09, r * 0.09 + 0.08, 1.05, 1.5, noon ? [180, 80, 60] : [110, 56, 50]);
  box(-3.3, -2.2, 0, 0.06, 1.0, 1.55, noon ? [140, 110, 70] : [80, 62, 50]);
  for (const cx of [-1.2, 3.6]) { const cz = -0.3; fillPoly([[cx - 0.12, 0, cz], [cx + 0.12, 0, cz], [cx, 0.42, cz]], noon ? '#f07020' : '#a05030'); quad(cx - 0.07, cx + 0.07, 0.18, 0.24, cz - 0.01, '#f0f0f0'); }
}

// ---------------- restaurant dish pit
function drawDish(t, o = {}) {
  const wz = 1.25, ceil = 2.9;
  ctx.fillStyle = '#060606'; ctx.fillRect(0, 0, W, H);
  fquad(-8, 8, -8, wz, ceil, '#1c1e20');
  quad(-8, 8, 0, ceil, wz + 0.02, vgrad(ceil, 0, wz, [150, 160, 164], [110, 118, 122]));
  for (let x = -8; x < 8; x += 0.2) line3([x, 0.9, wz + 0.01], [x, ceil, wz + 0.01], 'rgba(60,70,74,0.35)', 1);
  for (let y = 1.0; y < ceil; y += 0.14) line3([-8, y, wz + 0.01], [8, y, wz + 0.01], 'rgba(60,70,74,0.35)', 1);
  // ticket rail + window to dining room
  box(-3.0, -1.2, 1.55, 1.6, wz - 0.06, wz - 0.01, [160, 166, 172]);
  for (let i = 0; i < 5; i++) BB(-2.85 + i * 0.36, 1.45, wz - 0.07, (hash(i) - 0.5) * 8, () => { ctx.fillStyle = '#f4f2e8'; ctx.fillRect(-0.1, -0.12, 0.2, 0.24); ctx.fillStyle = 'rgba(40,40,40,0.6)'; for (let k = 0; k < 4; k++) ctx.fillRect(-0.07, -0.08 + k * 0.05, 0.14, 0.012); });
  drawClock(1.6, 2.35, wz - 0.01, 11, 48);
  // shelves with pots + hanging rail
  box(-0.8, 1.2, 2.0, 2.04, wz - 0.3, wz - 0.01, [150, 156, 162]);
  for (let i = 0; i < 4; i++) box(-0.7 + i * 0.5, -0.36 + i * 0.5, 2.04, 2.26 + (i % 2) * 0.08, wz - 0.25, wz - 0.05, [176, 180, 186]);
  line3([-3, 2.55, 0.6], [3, 2.55, 0.6], '#888', 3);
  for (let i = 0; i < 6; i++) { const x = -2.6 + i * 1.0, sw = 0.03 * Math.sin(t * 2 + i); line3([x, 2.55, 0.6], [x + sw, 2.35, 0.6], '#666', 1.5); const p = proj(x + sw, 2.2, 0.6); if (p) { const s = C.f / p[2]; ctx.fillStyle = '#5a5e64'; ctx.beginPath(); ctx.arc(p[0], p[1], s * 0.13, 0, 7); ctx.fill(); ctx.fillStyle = '#3a3c40'; ctx.fillRect(p[0] - s * 0.015, p[1] - s * 0.28, s * 0.03, s * 0.16); } }
  // prep table along the back wall
  box(-3.5, 3.5, 0, 0.86, 0.75, wz - 0.01, [110, 116, 122]); box(-3.55, 3.55, 0.86, 0.9, 0.72, wz - 0.01, [180, 186, 192]);
  for (let i = 0; i < 4; i++) box(-2.6 + i * 1.5, -2.25 + i * 1.5, 0.9, 1.08 + 0.06 * (i % 2), 0.95, 1.15, [150, 156, 160]);
  // floor
  fquad(-8, 8, -8, wz, 0, '#5a2c22');
  for (let i = -20; i < 20; i++) line3([i * 0.3, 0.001, -8], [i * 0.3, 0.001, wz], 'rgba(20,8,6,0.35)', 1);
  for (let j = -26; j < 5; j++) line3([-8, 0.001, j * 0.3], [8, 0.001, j * 0.3], 'rgba(20,8,6,0.35)', 1);
  floorEllipse(0.2, 0.3, 0.7, 0.2, 'rgba(150,170,190,0.18)');
  // lights
  for (const lx of [-1.6, 1.6]) { box(lx - 0.5, lx + 0.5, ceil - 0.06, ceil, 0.0, 0.4, [226, 236, 240]); glowAt(GLOW_COOL, lx, ceil - 0.06, 0.2, 0.9, 0.35); drawCone(lx, ceil - 0.06, 0.2, 0.5, 1.5, [210, 230, 255], 0.07); }
}
function drawDishFront(t, o = {}) { // counter with the sink, between camera and the dishwasher
  box(-3, 3, 0, 0.92, -0.58, -0.05, [116, 122, 128]);
  for (let x = -3; x < 3; x += 0.75) line3([x, 0.05, -0.581], [x, 0.88, -0.581], 'rgba(60,64,70,0.5)', 1);
  box(-3.05, 3.05, 0.92, 0.96, -0.6, -0.02, [200, 206, 212]);
  box(-0.22, 0.62, 0.955, 0.966, -0.46, -0.14, [34, 38, 42]);
  box(-0.17, 0.57, 0.955, 0.967, -0.42, -0.18, [60, 76, 90]);
  line3([0.2, 0.96, -0.07], [0.2, 1.34, -0.07], '#a8aeb4', 5); line3([0.2, 1.34, -0.07], [0.2, 1.32, -0.26], '#a8aeb4', 5);
  { const p = proj(0.2, 1.3, -0.26), q = proj(0.2, 0.97, -0.26); if (p && q) { ctx.strokeStyle = 'rgba(190,220,240,0.65)'; ctx.lineWidth = Math.max(1.5, C.f / p[2] * 0.022); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0] + Math.sin(t * 30), q[1]); ctx.stroke(); } }
  const nd = o.dirty || 0, nc = o.clean || 0, z = -0.32;
  const plate = (x, y, col, clean) => { fillPoly([[x - 0.17, y, z], [x + 0.17, y, z], [x + 0.15, y + 0.03, z], [x - 0.15, y + 0.03, z]], col); line3([x - 0.17, y, z - 0.001], [x + 0.17, y, z - 0.001], 'rgba(40,40,40,0.5)', 1); if (clean) line3([x - 0.14, y + 0.028, z - 0.001], [x + 0.14, y + 0.028, z - 0.001], 'rgba(255,255,255,0.95)', 1); };
  let n = Math.round(nd);
  for (let st = 0; st < 2 && n > 0; st++) { const x = st ? -0.82 : -0.46; for (let i = 0; i < 13 && n > 0; i++, n--) { plate(x, 0.965 + i * 0.034, i % 3 ? '#d4d6cc' : '#c2b896', false); if (i % 2) quad(x - 0.07, x + 0.03, 0.975 + i * 0.034, 0.99 + i * 0.034, z - 0.002, 'rgba(130,90,40,0.55)'); } }
  let m = Math.round(nc);
  for (let st = 0; st < 2 && m > 0; st++) { const x = 0.86 + st * 0.36; for (let i = 0; i < 10 && m > 0; i++, m--) plate(x, 0.965 + i * 0.034, '#f4f6f8', true); }
  // dish rack + sponge
  box(0.66, 0.78, 0.96, 0.99, -0.5, -0.42, [230, 200, 60]);
}
function drawSteam(t, x, y, z, n = 10, a = 0.25) {
  for (let i = 0; i < n; i++) { const ph = (t * 0.45 + hash(i * 3.1)) % 1; const p = proj(x + (hash(i * 5.7) - 0.5) * 0.6 + Math.sin(t * 1.5 + i) * 0.05, y + ph * 0.7, z); if (!p) continue; const s = C.f / p[2]; ctx.fillStyle = `rgba(230,236,240,${a * Math.sin(Math.PI * ph)})`; ctx.beginPath(); ctx.arc(p[0], p[1], s * (0.04 + 0.07 * ph), 0, 7); ctx.fill(); }
}

// ---------------- rainy street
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

// ---------------- boy's bedroom
const BR = { wz: 1.7, ceil: 2.9 };
function shoe2D(cx, cy, size, type, flap = 0) { const M = (f, u) => [cx + f * size, cy - u * size]; shoeDraw(M, type, flap, size, 0); }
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
  // sneaker poster (his dream shoes)
  BB(1.42, 1.6, wz - 0.01, 0, (s) => {
    const g = ctx.createLinearGradient(0, -0.45, 0, 0.45); g.addColorStop(0, m ? '#2c3a66' : '#18203c'); g.addColorStop(1, m ? '#141a30' : '#0c1020'); ctx.fillStyle = g; ctx.fillRect(-0.3, -0.42, 0.6, 0.84);
    ctx.globalAlpha = m ? 1 : 0.6; txt('FLY', 0, -0.3, 0.13, '#ffd24a'); txt('HIGH', 0, -0.18, 0.13, '#ffd24a');
    txt('$50', 0.18, 0.3, 0.09, '#fff'); ctx.globalAlpha = 1;
  });
  drawShoeAt([1.28, 1.52, wz - 0.014], [1, 0, 0], [0, 1, 0], 1.05, 'fresh', 0, m ? 0 : 0.45);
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

// ---------------- living room (15 years later)
function drawLiving(t, o = {}) {
  const wz = 1.6, ceil = 2.9;
  ctx.fillStyle = '#0a0806'; ctx.fillRect(0, 0, W, H);
  fquad(-8, 8, -8, wz, ceil, '#3a3028');
  quad(-8, 8, 0, ceil, wz + 0.02, vgrad(ceil, 0, wz, [150, 120, 92], [118, 92, 70]));
  quad(-8, 8, 0, 0.9, wz + 0.01, '#5a4232'); for (let x = -8; x < 8; x += 0.3) line3([x, 0, wz], [x, 0.9, wz], 'rgba(30,20,14,0.4)', 1);
  quad(-8, 8, 0.88, 0.94, wz, '#3c2c20');
  // big window with daylight
  const wx0 = -3.0, wx1 = -1.3, wy0 = 0.95, wy1 = 2.4;
  quad(wx0 - 0.07, wx1 + 0.07, wy0 - 0.07, wy1 + 0.07, wz - 0.004, '#e8e0d4');
  quad(wx0, wx1, wy0, wy1, wz - 0.006, vgrad(wy1, wy0, wz, [170, 206, 240], [250, 236, 200]));
  { const a = proj(wx0, wy1, wz), b = proj(wx1, wy0, wz); if (a && b) { ctx.save(); ctx.beginPath(); ctx.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.clip(); for (let i = 0; i < 7; i++) { const x = a[0] + (b[0] - a[0]) * hash(i * 2.2), r = (b[0] - a[0]) * (0.12 + 0.1 * hash(i)); ctx.fillStyle = 'rgba(80,140,80,0.7)'; ctx.beginPath(); ctx.arc(x, b[1] - r * 0.3, r, 0, 7); ctx.fill(); } ctx.restore(); } }
  line3([(wx0 + wx1) / 2, wy0, wz - 0.008], [(wx0 + wx1) / 2, wy1, wz - 0.008], '#e8e0d4', 4);
  for (const [c0, c1] of [[wx0 - 0.4, wx0 + 0.1], [wx1 - 0.1, wx1 + 0.4]]) quad(c0, c1, 0.4, 2.6, wz - 0.03, 'rgba(240,234,220,0.85)');
  // light rays
  ctx.globalCompositeOperation = 'lighter';
  fillPoly([[wx0, wy1, wz - 0.05], [wx1, wy1, wz - 0.05], [wx1 + 1.8, 0.004, -0.6], [wx0 + 1.6, 0.004, -0.6]], 'rgba(255,226,170,0.07)');
  fillPoly([[wx0 + 0.6, 0.004, 0.2], [wx1 + 0.8, 0.004, 0.2], [wx1 + 1.6, 0.004, -0.8], [wx0 + 1.2, 0.004, -0.8]], 'rgba(255,220,160,0.12)');
  ctx.globalCompositeOperation = 'source-over';
  // framed photos
  BB(0.35, 1.75, wz - 0.01, 0, (s) => { ctx.fillStyle = '#3a2a1c'; ctx.fillRect(-0.24, -0.2, 0.48, 0.4); ctx.fillStyle = '#d8d0c0'; ctx.fillRect(-0.2, -0.16, 0.4, 0.32);
    ctx.strokeStyle = '#555'; ctx.lineWidth = 0.014; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-0.08, -0.08, 0.03, 0, 7); ctx.moveTo(-0.08, -0.05); ctx.lineTo(-0.08, 0.05); ctx.moveTo(-0.08, 0.05); ctx.lineTo(-0.11, 0.12); ctx.moveTo(-0.08, 0.05); ctx.lineTo(-0.05, 0.12); ctx.moveTo(-0.08, -0.02); ctx.lineTo(-0.02, 0.0); ctx.stroke();
    ctx.beginPath(); ctx.arc(0.06, -0.04, 0.022, 0, 7); ctx.moveTo(0.06, -0.02); ctx.lineTo(0.06, 0.06); ctx.moveTo(0.06, 0.06); ctx.lineTo(0.04, 0.12); ctx.moveTo(0.06, 0.06); ctx.lineTo(0.08, 0.12); ctx.moveTo(0.06, 0.0); ctx.lineTo(0.0, 0.0); ctx.stroke();
    ctx.fillStyle = '#e04040'; ctx.fillRect(0.035, 0.115, 0.025, 0.012); ctx.fillRect(0.065, 0.115, 0.025, 0.012); });
  BB(1.0, 1.95, wz - 0.01, 0, () => { ctx.fillStyle = '#2a2018'; ctx.fillRect(-0.16, -0.2, 0.32, 0.4); ctx.fillStyle = '#c8bca4'; ctx.fillRect(-0.13, -0.17, 0.26, 0.34); txt('GRAD', 0, 0.0, 0.06, '#6a5a40', 'Oswald'); });
  drawClock(-0.6, 2.35, wz - 0.01, 4, 10);
  // shelf with the old taped shoes in a glass case
  box(1.8, 3.0, 1.18, 1.24, wz - 0.38, wz - 0.01, [70, 48, 32]);
  box(1.85, 2.95, 1.24, 1.26, wz - 0.34, wz - 0.04, [50, 34, 22]);
  { const s2 = 0.95; drawShoeAt([2.13, 1.3 + 0.047 * s2, wz - 0.22], [1, 0, 0], [0, 1, 0], s2 * 1.35, 'taped', 0.12); drawShoeAt([2.5, 1.3 + 0.047 * s2, wz - 0.2], [1, 0, 0], [0, 1, 0], s2 * 1.35, 'taped', 0.05); }
  // glass case
  ctx.globalCompositeOperation = 'lighter';
  fillPoly([[1.9, 1.26, wz - 0.36], [2.9, 1.26, wz - 0.36], [2.9, 1.72, wz - 0.36], [1.9, 1.72, wz - 0.36]], 'rgba(200,220,240,0.08)');
  line3([1.9, 1.26, wz - 0.36], [1.9, 1.72, wz - 0.36], 'rgba(230,240,255,0.5)', 1.5); line3([2.9, 1.26, wz - 0.36], [2.9, 1.72, wz - 0.36], 'rgba(230,240,255,0.5)', 1.5); line3([1.9, 1.72, wz - 0.36], [2.9, 1.72, wz - 0.36], 'rgba(230,240,255,0.5)', 1.5);
  line3([2.0, 1.66, wz - 0.37], [2.2, 1.3, wz - 0.37], 'rgba(255,255,255,0.18)', 3);
  glowAt(GLOW_WARM, 2.4, 1.62, wz - 0.2, 0.8, 0.3 * (o.spot ?? 1));
  ctx.globalCompositeOperation = 'source-over';
  BB(2.4, 1.215, wz - 0.385, 0, () => { ctx.fillStyle = '#c8a050'; ctx.fillRect(-0.16, -0.025, 0.32, 0.05); txt("DAD'S SHOES", 0, 0.002, 0.03, '#2a1a0c', 'Oswald'); });
  // floor + rug
  fquad(-8, 8, -8, wz, 0, vgrad(0, 0, -4, [92, 66, 46], [124, 90, 62]));
  for (let z = -8; z < wz; z += 0.2) line3([-8, 0.001, z], [8, 0.001, z], 'rgba(40,26,16,0.25)', 1);
  floorEllipse(0.2, 0.25, 1.7, 0.75, '#7a3a34'); floorEllipse(0.2, 0.25, 1.5, 0.62, '#8e4a40'); floorEllipse(0.2, 0.25, 1.1, 0.42, 'rgba(220,180,120,0.25)');
  // floor lamp
  line3([-1.05, 0, 0.95], [-1.05, 1.7, 0.95], '#2a2a2e', 3);
  box(-1.25, -0.85, 1.55, 1.85, 0.8, 1.1, [230, 210, 170]);
  glowAt(GLOW_WARM, -1.05, 1.7, 0.95, 1.4, 0.5);
}
function drawArmchair(x, z, part) { // part: 'back' or 'front'
  const c = [70, 92, 70], cd = [52, 70, 52];
  if (part === 'back') {
    box(x - 0.48, x - 0.3, 0.3, 1.25, z - 0.42, z + 0.42, cd); // backrest (behind, -x side)
    box(x - 0.45, x + 0.42, 0.0, 0.42, z - 0.42, z + 0.42, cd);
    box(x - 0.36, x + 0.42, 0.42, 0.5, z - 0.36, z + 0.36, c);
    box(x - 0.45, x + 0.42, 0.42, 0.72, z + 0.3, z + 0.44, cd); // far arm
  } else {
    box(x - 0.45, x + 0.44, 0.42, 0.74, z - 0.46, z - 0.3, c); // near arm
    box(x + 0.34, x + 0.48, 0.66, 0.74, z - 0.48, z - 0.28, cd);
  }
}

// ---------------- rain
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

// ================================================================ SCENES
let UI = [];
const ui = fn => UI.push(fn);
function camShake(c, a, t) { if (a <= 0) return c; c = Object.assign({}, c); c.x += noise1(t * 40) * a; c.y += noise1(t * 37 + 5) * a; return c; }
const BOY_S = 0.72, DAD_S = 1.04;
const KICK = P({ lt: 72, rt: -12, lk: 8, rk: 10, lean: -14, neck: 0, lsa: -30, rsa: 50, lea: 20, rea: 20, lab: 14, rab: 14 });
const ofs = (o, d) => Object.assign({}, o, d);
function bubbleImg(anc, t0, t1, t, w, h, fn) {
  if (t < t0 || t > t1) return;
  const kin = seg(t, t0, t0 + 0.2), out = 1 - seg(t, t1 - 0.15, t1);
  const ax = anc[0], ay = anc[1] - 40, bx = clamp(ax - w / 2, 14, W - 14 - w), by = Math.max(305, ay - h), s = 0.4 + 0.6 * easeOutBack(kin), tipx = clamp(ax, bx + 30, bx + w - 30);
  ctx.save(); ctx.translate(tipx, by + h); ctx.scale(s, s); ctx.translate(-tipx, -(by + h)); ctx.globalAlpha = out;
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 14; ctx.fillStyle = '#0c0d10'; rrect(bx, by, w, h, h * 0.3); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(236,236,242,0.9)'; ctx.lineWidth = 2.2; ctx.stroke();
  for (const [dx, dy, r] of [[0, 16, 8], [-8, 34, 5]]) { ctx.beginPath(); ctx.arc(tipx + dx, by + h + dy, r, 0, 7); ctx.fillStyle = '#0c0d10'; ctx.fill(); ctx.stroke(); }
  ctx.save(); rrect(bx, by, w, h, h * 0.3); ctx.clip(); fn(bx + w / 2, by + h / 2, seg(t, t0 + 0.15, t0 + 0.6)); ctx.restore();
  ctx.restore();
}
function drawShoeBox(x, z, open, s = 1, withShoes = 'fresh', shine = 0) {
  const w = 0.42 * s, d = 0.26 * s, hgt = 0.16 * s;
  box(x - w / 2, x + w / 2, 0, hgt, z - d / 2, z + d / 2, [206, 112, 44]);
  quad(x - w / 2, x + w / 2, hgt * 0.35, hgt * 0.6, z - d / 2 - 0.002, 'rgba(255,255,255,0.85)');
  if (open > 0.01 && withShoes) {
    drawShoeAt([x - 0.12 * s, hgt + 0.03 * s, z + 0.05], [1, 0, 0], [0, 1, 0], 0.85 * s, withShoes, 0, 0); drawShoeAt([x - 0.09 * s, hgt + 0.03 * s, z - 0.05], [1, 0, 0], [0, 1, 0], 0.85 * s, withShoes, 0, 0);
    if (shine > 0.01) { glowAt(GLOW_GOLD, x, hgt + 0.08, z, 0.9 * s, 0.6 * shine); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + CUR_T * 1.5, p = proj(x + Math.cos(a) * 0.3 * s, hgt + 0.12 + Math.sin(a) * 0.18 * s, z - 0.2); if (p) star(p[0], p[1], C.f / p[2] * 0.03 * (0.6 + 0.4 * Math.sin(CUR_T * 8 + i)), shine); } }
  }
  // lid: closed on top, or leaning behind the box when open
  if (open < 0.5) box(x - w / 2 - 0.01, x + w / 2 + 0.01, hgt, hgt + 0.04 * s, z - d / 2 - 0.01, z + d / 2 + 0.01, [232, 136, 60]);
  else fillPoly([[x - w / 2, hgt, z + d / 2], [x + w / 2, hgt, z + d / 2], [x + w / 2, hgt + d * 0.9, z + d / 2 + 0.12], [x - w / 2, hgt + d * 0.9, z + d / 2 + 0.12]], '#e8883c');
}
function coinsOnTable(n, cx, cz, y = 0.772, spread = 0.3) {
  for (let i = 0; i < n; i++) { const x = cx + (hash(i * 3.1) - 0.5) * spread, z = cz + (hash(i * 5.7) - 0.5) * spread * 0.6; const p = proj(x, y + 0.002 + Math.floor(i / 40) * 0.004, z); if (!p) continue; const s = C.f / p[2]; ctx.fillStyle = hash(i) > 0.3 ? '#d8b048' : '#b8bcc4'; ctx.beginPath(); ctx.ellipse(p[0], p[1], s * 0.022, s * 0.009, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(60,40,10,0.6)'; ctx.lineWidth = 0.8; ctx.stroke(); }
}

// ---------------- S1: hallway (0 – 5.0)
const S1_RIP = 2.9;
function boyS1(t) {
  const o = { x: -1.6, y: 0, z: 0.2, h: 0, white: 1, glow: 0.6, scale: BOY_S, id: 1, backpack: [60, 90, 150], shoes: { L: t < S1_RIP ? 'torn' : 'ripped', R: 'old' }, flapExtra: t < 1.4 ? 0.34 * Math.max(0, Math.sin(t * 13)) : 0 };
  let p;
  if (t < S1_RIP) { o.x = -1.6 + 0.62 * t; p = walkP(t * 1.25, 22, 12, 6); if (t > 1.9) { p = walkP(t * 1.25, 18, 30, 8); } }
  else {
    const k = seg(t, S1_RIP, S1_RIP + 0.25); o.x = -1.6 + 0.62 * S1_RIP + 0.12 * easeOut(k);
    const st = Object.assign({}, walkP(S1_RIP * 1.25, 22, 12, 6)); st.lean = 22 * Math.sin(Math.PI * k); st.lsa = 40 * Math.sin(Math.PI * k); st.rsa = 50 * Math.sin(Math.PI * k);
    p = st;
    if (t > S1_RIP + 0.3) p = blend(st, HIDE, ease(seg(t, S1_RIP + 0.3, S1_RIP + 0.6)));
    if (t > 4.12) { o.h = turn(t, 4.12, 4.3, 0, 180); o.x -= 0.75 * Math.max(0, t - 4.2); p = blend(HIDE, walkP((t - 4.12) * 1.8, 20, 42, 10), ease(seg(t, 4.12, 4.3))); }
  }
  o.pose = p; return o;
}
const KIDS1 = [
  { x: 0.95, z: 0.45, h: 180, s: 0.8, c: [140, 143, 152], bp: [170, 50, 50], role: 'A' },
  { x: 1.4, z: 0.95, h: 180, s: 0.84, c: [126, 130, 140], bp: [50, 130, 80], role: 'B' },
  { x: -1.25, z: 1.0, h: 0, s: 0.76, c: [150, 153, 160], bp: [200, 150, 40], role: 'C' },
  { x: -0.85, z: 1.1, h: 0, s: 0.74, c: [136, 139, 148], bp: [120, 70, 160], role: 'D' },
];
function kidsS1(t) {
  return KIDS1.map((k, i) => {
    const o = { x: k.x, y: 0, z: k.z, h: k.h, scale: k.s, col: k.c, outc: OTHO, id: 20 + i, backpack: k.bp, shoes: 'old' };
    let p = STAND;
    const bob = Math.sin(t * 14 + i * 1.7);
    const lk = seg(t, 1.45 + i * 0.08, 1.6 + i * 0.08);
    if (k.role === 'A') {
      const q = Object.assign({}, POINTL); q.lean += 6 * bob; q.neck += 5 * bob;
      p = blend(STAND, q, lk);
      if (t > 3.0) { const q2 = Object.assign({}, LAUGH); q2.lean += 6 * bob; p = blend(q, q2, ease(seg(t, 3.0, 3.15))); }
      const kx = soleS1(4.0).p[0] + 0.36;
      if (t > 4.0) { const kk = seg(t, 4.0, 4.34); o.x = lerp(k.x, kx, ease(kk)); p = blend(LAUGH, walkP(t * 2, 22, 4), Math.sin(Math.PI * kk)); }
      if (t > 4.34) { o.x = kx; p = blend(STAND, KICK, pulse(t, 4.4, 0.08, 0.35)); }
    } else {
      const q = Object.assign({}, i === 1 ? LAUGH2 : LAUGH); q.lean += 5 * bob; q.neck += 6 * bob; q.dy = 0.02 * Math.abs(bob);
      p = blend(STAND, q, lk);
    }
    o.pose = p; return o;
  });
}
function soleS1(t) { // detached sole: on the floor after the rip, kicked away at 4.48
  const J = M('rip', () => worldJ(boyS1(S1_RIP - 0.001)));
  const base = [J[15] + 0.02, 0.022 * BOY_S + 0.004, J[17]];
  if (t < 4.48) return { p: base, a: 0 };
  const k = seg(t, 4.48, 5.0);
  return { p: [base[0] - 2.4 * k, 0.02 + 1.1 * 4 * k * (1 - k), base[2] - 0.3 * k], a: k * 9 };
}
function camS1(t) {
  const hx = boyS1(Math.min(t, 1.4)).x;
  const close = look(hx + 0.12, 0.14, -0.75, hx + 0.12, 0.08, 0.2, 50);
  const med = look(0.05, 1.3, -5.6, 0.05, 0.95, 0.5, 44);
  const sx = soleS1(3.0).p[0];
  const rip = look(sx, 0.3, -1.25, sx, 0.11, 0.2, 48);
  if (t < 1.35) return close;
  if (t < 2.86) return mixCam(close, med, ease(seg(t, 1.35, 1.85)));
  if (t < 3.55) return camShake(rip, 0.02 * pulse(t, S1_RIP, 0.02, 0.3), t);
  return camShake(look(0.1, 1.25, -5.4, 0.1, 0.95, 0.5, 44), 0.03 * pulse(t, 4.48, 0.02, 0.3), t);
}
function scene1(t) {
  scenePlace = 'hall'; FOG.col = [10, 10, 12]; FOG.dens = 0.01;
  setCam(camS1(t));
  drawHallway(t);
  const boy = boyS1(t), kids = kidsS1(t);
  drawFigures([...kids, boy]);
  if (t >= S1_RIP) { const s = soleS1(t), a = s.a; drawShoeAt(s.p, [Math.cos(a), Math.sin(a) * 0.3, 0], [-Math.sin(a) * 0.3, Math.cos(a), 0], BOY_S, 'soleonly', 0, 0); }
  drawDust([boy.x + 0.2, 0.03, 0.2], S1_RIP, t, 0.25, [200, 190, 170], 8, 0.5);
  ui(() => {
    bubble(['EW! WHAT IS', 'THAT SOUND?'], [W * 0.66, 470], 0.2, 1.3, t, { cps: 30 });
    bubble(['LOOK! HIS SHOE', 'IS TALKING!'], headAnchor(kids[0]), 1.5, 2.85, t, { cps: 34 });
    bubble(['NICE SHOES, BROKE BOY!'], headAnchor(kids[1]), 3.58, 4.62, t, { cps: 36 });
  });
}

// ---------------- S2: kitchen argument (5.0 – 8.03)
const DAD_CHAIR = [KTX - 0.95, 0.53, KTZ];
function dadS2(t) {
  const o = { x: DAD_CHAIR[0] + 0.12, y: DAD_CHAIR[1], z: DAD_CHAIR[2], h: 0, white: 1, glow: 0.5, scale: DAD_S, id: 2, cap: [40, 52, 84], shoes: 'taped', noShadow: true };
  let p = blend(TABLE_SIT, SPOON, 0.5 + 0.5 * Math.sin((t - T_S2) * 6));
  if (t > 5.55) p = blend(p, TABLE_SIT, ease(seg(t, 5.55, 5.75)));
  if (t > 6.2) p = blend(TABLE_SIT, HEAD_DOWN_SIT, ease(seg(t, 6.2, 6.8)));
  if (t > 7.72) { const hold = P({ lt: 88, rt: 84, lk: 92, rk: 88, lean: 22, neck: 34, lsa: 70, rsa: 74, lea: 70, rea: 64, lab: -12, rab: -10, ground: 0 }); p = blend(HEAD_DOWN_SIT, hold, ease(seg(t, 7.72, 7.95))); }
  o.pose = p; return o;
}
function boyS2(t) {
  const o = { x: 2.3, y: 0, z: 1.05, h: 180, white: 1, glow: 0.6, scale: BOY_S, id: 1, shoes: { L: 'old', R: 'ripped' } };
  let p;
  if (t < 5.45) { const k = seg(t, T_S2, 5.45); o.x = lerp(2.3, 0.75, k); o.z = lerp(1.05, 0.42, k); p = walkP((t - T_S2) * 2.4, 26, 6, 14); p.rsa = 70; p.rea = 60; }
  else {
    o.x = 0.75; o.z = 0.42;
    const thr = Object.assign({}, THROWP);
    p = t < 5.6 ? blend(STAND, thr, ease(seg(t, 5.45, 5.55))) : blend(thr, SHOUT, ease(seg(t, 5.6, 5.75)));
    if (t > 5.75) { const q = Object.assign({}, SHOUT); q.lean += 4 * Math.sin(t * 9); q.neck -= 4 * Math.sin(t * 9); p = q; }
    if (t > 7.25) { o.h = turn(t, 7.25, 7.38, 180, 60); const k = seg(t, 7.32, 7.66); o.x = lerp(0.75, 1.15, k); o.z = lerp(0.42, 1.45, k); p = runP((t - 7.25) * 3, 34, 14); }
  }
  o.pose = p; return o;
}
function shoeS2(t) { // thrown torn shoe
  const hand = M('hand2', () => { const J = worldJ(boyS2(5.5)); return [J[42], J[43], J[44]]; });
  const tab = [KTX + 0.12, 0.772 + 0.047 * BOY_S, KTZ - 0.05];
  if (t < 5.5) { const J = worldJ(boyS2(t)); return { p: [J[42], J[43] - 0.05, J[44]], a: -1.2 }; }
  if (t < 5.62) { const k = seg(t, 5.5, 5.62); return { p: arcP(hand, tab, k, 0.15), a: lerp(-1.2, 0, k) }; }
  if (t < 7.75) return { p: tab, a: 0.15 * pulse(t, 5.62, 0.02, 0.2) };
  const J = worldJ(dadS2(t)); const hp = [(J[33] + J[42]) / 2, (J[34] + J[43]) / 2, (J[35] + J[44]) / 2];
  return { p: L3(tab, [hp[0] + 0.05, hp[1] + 0.03, hp[2]], ease(seg(t, 7.75, 7.95))), a: -0.4 * ease(seg(t, 7.75, 7.95)) };
}
function camS2(t) {
  const A = look(-0.12, 1.32, -5.6, -0.12, 0.98, 0.5, 44);
  const B = look(-0.95, 1.2, -3.3, -0.95, 0.98, 0.3, 42);
  return camShake(mixCam(A, B, ease(seg(t, 7.6, 8.03))), 0.025 * pulse(t, 7.71, 0.02, 0.25) + 0.015 * pulse(t, 5.62, 0.02, 0.2), t);
}
function scene2(t) {
  scenePlace = 'kitchen'; FOG.col = [8, 7, 6]; FOG.dens = 0.012;
  setCam(camS2(t));
  const door = 1 - ease(seg(t, 5.15, 5.5)), bdoor = ease(seg(t, 7.28, 7.45)) * (1 - easeIn(seg(t, 7.6, 7.71)));
  drawKitchen(t, { door, boyDoor: bdoor, rain: 1, xdays: 0 });
  const dad = dadS2(t), boy = boyS2(t);
  // bowl + coins
  box(KTX - 0.42, KTX - 0.24, 0.772, 0.83, KTZ - 0.08, KTZ + 0.08, [200, 196, 186]);
  coinsOnTable(3, KTX - 0.1, KTZ - 0.15, 0.772, 0.12);
  const list = [dad]; if (t < 7.68) list.push(boy);
  drawFigures(list);
  { const s = shoeS2(t); drawShoeAt(s.p, [Math.cos(s.a), Math.sin(s.a), 0], [-Math.sin(s.a), Math.cos(s.a), 0], BOY_S * 1.05, 'ripped', 0); }
  drawKitchenLamp(t);
  ui(() => {
    bubble(['THEY ALL LAUGH AT ME!', 'WHY ARE WE SO POOR?!'], headAnchor(boy), 5.62, 7.25, t, { cps: 30 });
    bubble(['...'], headAnchor(dad, 0.3), 7.25, 7.95, t, { cps: 8 });
  });
}

// ---------------- S3a: construction site, 5 AM (8.03 – 10.4)
function dadS3a(t) {
  const k = t - T_S3; const o = { x: -1.6 + 0.95 * k, y: 0, z: 0.2, h: 0, white: 1, glow: 0.5, scale: DAD_S, id: 2, hardhat: 1, jersey: 'vest', shoes: 'taped', bag: 1, sweat: 1 };
  const w = walkP(k * 0.95, 16, 22, 18); w.lsa = 196; w.lea = 64; w.lab = 14; w.neck = 14; o.pose = w; return o;
}
function workersS3a(t) {
  const k = t - T_S3;
  const a = { x: 2.6 - 0.6 * k, y: 0, z: 1.6, h: 180, scale: 1.0, col: OTH, outc: OTHO, id: 30, hardhat: 1, jersey: 'vest', shoes: 'black' };
  a.pose = walkP(k * 1.0, 18, 8, 16); a.pose.lsa = 50; a.pose.rsa = 50; a.pose.lea = 30; a.pose.rea = 30;
  const b = { x: -2.9, y: 0, z: 2.0, h: 0, scale: 1.0, col: [128, 132, 142], outc: OTHO, id: 31, hardhat: 1, jersey: 'vest', shoes: 'black' };
  b.pose = blend(STAND, P({ lsa: 30, rsa: 150 - 60 * Math.abs(Math.sin(k * 7)), lea: 40, rea: 30, lean: 10, neck: 10, lt: 4, rt: -4, lk: 6, rk: 6 }), 1);
  return [a, b];
}
function camS3a(t) { const hx = dadS3a(t).x; return look(hx + 0.35, 1.35, -5.2, hx + 0.35, 1.3, 0.3, 46); }
function scene3a(t) {
  scenePlace = 'site'; FOG.col = [60, 46, 58]; FOG.dens = 0.008;
  setCam(camS3a(t));
  drawSite(t);
  const dad = dadS3a(t), ws = workersS3a(t);
  // wheelbarrow for worker a
  { const w = ws[0]; box(w.x - 0.95, w.x - 0.35, 0.3, 0.55, w.z - 0.25, w.z + 0.25, [90, 100, 110]); const p = proj(w.x - 0.95, 0.15, w.z); if (p) { ctx.fillStyle = '#1a1a1e'; ctx.beginPath(); ctx.arc(p[0], p[1], C.f / p[2] * 0.15, 0, 7); ctx.fill(); } }
  drawFigures([...ws, dad]);
  drawDust([dad.x + 0.1, 0.03, 0.2], 9.0, t, 0.3, [160, 130, 110], 6, 0.6); drawDust([dad.x + 0.1, 0.03, 0.2], 9.95, t, 0.3, [160, 130, 110], 6, 0.6);
}

// ---------------- S3b: lunch break, 12 PM (10.4 – 12.8)
const BEAM = { x0: -2.2, x1: 1.1, z: 0.5, top: 0.36 };
function lunchS3b(t) {
  const out = [];
  [-1.3, -0.78, -0.26].forEach((x, i) => {
    const o = { x, y: BEAM.top + 0.06, z: BEAM.z, h: -90, scale: 0.98 + 0.05 * hash(i), col: [140 - i * 8, 143 - i * 8, 152 - i * 8], outc: OTHO, id: 40 + i, hardhat: 1, jersey: 'vest', shoes: 'black', sandwich: 14 };
    const bite = Math.max(0, Math.sin(t * 3 + i * 2)); o.pose = blend(BEAM_SIT, EAT, bite); out.push(o);
  });
  const d = { x: 0.42, y: BEAM.top + 0.06, z: BEAM.z, h: -90, white: 1, glow: 0.5, scale: DAD_S, id: 2, hardhat: 1, jersey: 'vest', shoes: 'taped', bottle: 14 };
  let p = BEAM_SIT;
  if (t < 11.0) p = blend(BEAM_SIT, DRINK, Math.sin(Math.PI * seg(t, 10.45, 11.0)));
  if (t > 11.0) { const q = Object.assign({}, BEAM_SIT); q.neck = -14; q.lean = 4; p = blend(BEAM_SIT, q, ease(seg(t, 11.0, 11.3))); }
  if (t > 11.5) { const q = P({ lt: 84, rt: 80, lk: 84, rk: 80, lean: 4, neck: -14, lsa: 30, rsa: 10, lea: 60, rea: 70, lab: -4, rab: 30, ground: 0 }); p = blend(p, q, pulse(t, 11.5, 0.12, 0.5)); }
  d.pose = p; out.push(d);
  return out;
}
function camS3b(t) { const k = seg(t, T_S3B, T_S3C); return look(-0.22 + 0.25 * k, 1.25, -5.5 + 0.7 * k, -0.22 + 0.25 * k, 1.0, 0.5, 44); }
function scene3b(t) {
  scenePlace = 'site'; FOG.col = [150, 170, 196]; FOG.dens = 0.006;
  setCam(camS3b(t));
  drawSite(t, { noon: 1 });
  // steel I-beam bench
  box(BEAM.x0, BEAM.x1, 0, 0.04, BEAM.z - 0.14, BEAM.z + 0.14, [120, 60, 40]); box(BEAM.x0, BEAM.x1, 0.04, BEAM.top - 0.04, BEAM.z - 0.03, BEAM.z + 0.03, [140, 70, 46]); box(BEAM.x0, BEAM.x1, BEAM.top - 0.04, BEAM.top, BEAM.z - 0.14, BEAM.z + 0.14, [160, 80, 52]);
  const L = lunchS3b(t);
  drawFigures(L);
  // coin glint at the pocket
  { const J = worldJ(L[3]); const p = proj(J[0] + 0.1, J[1] + 0.05, J[2] - 0.1); if (p && t > 11.56) { const k = pulse(t, 11.56, 0.05, 0.5); star(p[0], p[1], 12 * k, k); } }
  ui(() => {
    bubbleImg(headAnchor(L[3], 0.32), 10.95, 12.6, t, 330, 210, (cx, cy, k) => {
      shoe2D(cx - 100, cy + 50, 430, 'fresh');
      ctx.save(); ctx.translate(cx + 100, cy - 58); ctx.scale(1.3, 1.3); ctx.rotate(0.2); ctx.fillStyle = '#ffd24a'; rrect(-34, -18, 68, 36, 8); ctx.fill(); ctx.fillStyle = '#1a1a1a'; ctx.font = '26px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$50', 0, 1); ctx.restore();
    });
  });
}

// ---------------- S3c: dish pit, 11 PM (12.8 – 16.0)
function dadS3c(t) {
  const o = { x: 0.2, y: 0, z: 0.3, h: -90, white: 1, glow: 0.45, scale: DAD_S, id: 2, jersey: 'apron', shoes: 'taped', plate: 1, plateRot: Math.sin(t * 11) * 0.4, sweat: 0.6 };
  const sc = Object.assign({}, SCRUB), w = Math.sin(t * 11); sc.rsa += 10 * w; sc.rea += 12 * w; sc.lean += 2 * w;
  let p = sc;
  if (t > 15.05) p = blend(sc, DOZE, ease(seg(t, 15.05, 15.45)));
  if (t > 15.62) { const jolt = Object.assign({}, SCRUB); jolt.neck = -10; jolt.lean = 4; p = blend(DOZE, jolt, ease(seg(t, 15.62, 15.72))); o.plate = 0; }
  o.pose = p; return o;
}
function camS3c(t) { const k = seg(t, T_S3C, T_S4); return look(0.2, 1.5, -3.9 + 0.45 * k, 0.2, 1.12, 0.2, 44); }
function scene3c(t) {
  scenePlace = 'dish'; FOG.col = [8, 9, 10]; FOG.dens = 0.012;
  setCam(camS3c(t));
  const k = seg(t, T_S3C, 15.0);
  drawDish(t, { dirty: lerp(24, 7, k), clean: lerp(0, 16, k) });
  const dad = dadS3c(t);
  drawFigures([dad]);
  drawDishFront(t, { dirty: lerp(24, 7, k), clean: lerp(0, 16, k) });
  drawSteam(t, 0.2, 0.97, -0.3, 8, 0.16);
  // falling plate when he dozes off
  if (t > 15.5) { const kk = seg(t, 15.5, 15.66), J = M('pl', () => worldJ(dadS3c(15.5))); const p0 = [(J[33] + J[42]) / 2, (J[34] + J[43]) / 2, (J[35] + J[44]) / 2]; const p = L3(p0, [p0[0], 0.97, -0.3], easeIn(kk)); const q = proj(p[0], p[1], p[2]); if (q && t < 15.66) { const s = C.f / q[2]; ctx.fillStyle = '#eceef0'; ctx.beginPath(); ctx.ellipse(q[0], q[1], s * 0.13, s * 0.05, kk * 2, 0, 7); ctx.fill(); } }
  drawFlash([0.2, 0.98, -0.3], 15.66, t, 0.4, 0.25, GLOW_COOL);
}

// ---------------- S4a: rain walk home, 2 AM (16.0 – 18.3)
function dadS4a(t) {
  const k = t - T_S4; const o = { x: -2.3 + 0.95 * k, y: 0.12, z: 1.6, h: 0, white: 1, glow: 0.45, scale: DAD_S, id: 2, cap: [40, 52, 84], shoes: 'taped', tapeFlap: 1 };
  const w = walkP(k * 0.9, 16, 30, 16); w.lsa = 14; w.rsa = 14; w.lea = 110; w.rea = 110; w.lab = -30; w.rab = -30;
  o.pose = w; return o;
}
function camS4a(t) { const hx = dadS4a(t).x; return look(hx + 0.5, 1.55, -4.4, hx + 0.5, 1.3, 1.4, 46); }
function scene4a(t) {
  scenePlace = 'street'; FOG.col = [10, 11, 18]; FOG.dens = 0.012;
  setCam(camS4a(t));
  drawStreet(t);
  drawSplashes(t, 50, -4, 4, -2, 2.4);
  const dad = dadS4a(t);
  drawFigures([dad]);
  // splash at each step
  for (const ts of [16.55, 17.1, 17.65, 18.2]) burst(Math.round(ts * 10), 10, ts, t, 0.4, (i, a, b, c, d, k) => { const J = worldJ(dadS4a(ts)); const x = J[i % 2 ? 15 : 24] + (a - 0.5) * 0.2, y = 0.13 + (0.6 + b) * d * 1.4 - 4.9 * d * d, z = 1.6 + (c - 0.5) * 0.3; if (y < 0.12) return; const p = proj(x, y, z); if (!p) return; ctx.fillStyle = `rgba(200,214,240,${0.7 * (1 - k)})`; ctx.beginPath(); ctx.arc(p[0], p[1], C.f / p[2] * 0.012, 0, 7); ctx.fill(); });
  drawStreetLamp();
  drawRain(t, 320, 0.32);
}

// ---------------- S4b: counting at the table, DAY 30 (18.3 – 20.6)
function dadS4b(t) {
  const o = { x: DAD_CHAIR[0] + 0.12, y: DAD_CHAIR[1], z: DAD_CHAIR[2], h: 0, white: 1, glow: 0.55, scale: DAD_S, id: 2, cap: [40, 52, 84], shoes: 'taped', noShadow: true };
  let p = TABLE_SIT;
  if (t < 18.9) { const pour = P({ lt: 88, rt: 84, lk: 92, rk: 88, lean: 14, neck: 20, lsa: 70, rsa: 96, lea: 50, rea: 40, lab: -10, rab: -14, ground: 0 }); p = blend(TABLE_SIT, pour, Math.sin(Math.PI * seg(t, T_S4B, 18.9))); }
  else { const c = Object.assign({}, COUNT), w = Math.sin(t * 10); c.rsa += 8 * w; c.rea += 10 * w; p = blend(TABLE_SIT, c, ease(seg(t, 18.9, 19.05))); }
  if (t > 19.85) p = blend(p, SMILE_SIT, ease(seg(t, 19.85, 20.1)));
  o.halo = t > 19.85 ? 0.6 * seg(t, 19.85, 20.1) : 0;
  o.pose = p; return o;
}
function camS4b(t) { const k = seg(t, T_S4B, T_S4C); return look(-0.6, 1.35, -4.5 + 0.6 * k, -0.6, 0.95, 0.3, 42); }
function scene4b(t) {
  scenePlace = 'kitchen'; FOG.col = [8, 7, 6]; FOG.dens = 0.012;
  setCam(camS4b(t));
  drawKitchen(t, { xdays: 30, rain: 0 });
  const dad = dadS4b(t);
  // jar (tilting while pouring) + coin pile
  const jt = Math.sin(Math.PI * seg(t, T_S4B, 18.9)) * 1.4;
  BB(KTX + 0.12, 0.88, KTZ - 0.02, jt * 40, () => { ctx.fillStyle = 'rgba(200,230,240,0.45)'; ctx.strokeStyle = 'rgba(230,245,255,0.8)'; ctx.lineWidth = 0.008; rrect(-0.07, -0.1, 0.14, 0.2, 0.03); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#8a6a3a'; ctx.fillRect(-0.06, -0.125, 0.12, 0.03); ctx.fillStyle = '#f0ecdc'; ctx.fillRect(-0.055, -0.03, 0.11, 0.06); txt('SHOES', 0, 0.0, 0.03, '#b02a2a'); });
  coinsOnTable(Math.round(savedAt(t) * 2.2), KTX - 0.15, KTZ - 0.1, 0.772, 0.36);
  drawFigures([dad]);
  if (t > 19.85) { const p = proj(KTX - 0.1, 0.85, KTZ - 0.1); if (p) { const k = pulse(t, 19.85, 0.05, 0.6); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; star(p[0] + Math.cos(a) * 60 * k, p[1] + Math.sin(a) * 30 * k, 10 * k, k); } } }
  drawKitchenLamp(t);
}

// ---------------- S4c: the box by the bed (20.6 – 23.0)
const BOY_BED = { x: -1.72, y: 0.62, z: 0.85 };
function boySleep(t, m) {
  return { x: BOY_BED.x, y: BOY_BED.y, z: BOY_BED.z, h: 0, white: 1, glow: 0.4, scale: BOY_S, id: 1, noShadow: true, zzz: m ? 0 : 1, pose: Object.assign({}, LIE, { lea: 30 + 4 * Math.sin(t * 2), neck: -4 + 2 * Math.sin(t * 2) }) };
}
const BOX_POS = [-1.0, -0.25];
function dadS4c(t) {
  const o = { x: 2.3, y: 0, z: 0.9, h: 180, white: 1, glow: 0.5, scale: DAD_S, id: 2, cap: [40, 52, 84], shoes: 'taped', boxHeld: 1 };
  let p;
  if (t < 21.55) { const k = seg(t, T_S4C, 21.55); o.x = lerp(2.3, -0.22, k); o.z = lerp(0.9, -0.25, k); p = blend(TIPTOE, walkP((t - T_S4C) * 1.3, 14, 14, 18), 0.4); p.lsa = 60; p.rsa = 64; p.lea = 60; p.rea = 56; p.lab = -14; p.rab = -12; }
  else {
    o.x = -0.22; o.z = -0.25;
    const give = P({ lt: 86, lk: 90, rt: -16, rk: 104, lean: 38, neck: 14, lsa: 40, rsa: 46, lea: 10, rea: 8, lab: 6, rab: 6 });
    p = blend(TIPTOE, KNEEL_GIVE, ease(seg(t, 21.55, 21.75))); if (t > 21.7) p = blend(KNEEL_GIVE, give, ease(seg(t, 21.7, 21.92)));
    if (t > 21.92) { o.boxHeld = 0; p = blend(give, KNEEL, ease(seg(t, 21.92, 22.1))); }
    if (t > 22.1) { const reach = P({ lt: 86, lk: 90, rt: -16, rk: 104, lean: 14, neck: 6, lsa: 30, rsa: 100, lea: 30, rea: 10, lab: 8, rab: -6 }); p = blend(KNEEL, reach, ease(seg(t, 22.1, 22.35)) * (1 - ease(seg(t, 22.55, 22.7)))); }
    if (t > 22.6) { const k = seg(t, 22.7, 23.0); o.h = turn(t, 22.6, 22.75, 180, 0); o.x = lerp(-0.22, 0.5, k); p = blend(KNEEL, walkP((t - 22.6) * 1.3, 14, 14, 14), ease(seg(t, 22.6, 22.8))); }
  }
  o.pose = p; return o;
}
function camS4c(t) {
  const dx = dadS4c(Math.min(t, 21.55)).x;
  const A = look(dx - 0.1, 1.3, -4.3, dx - 0.1, 0.95, 0.3, 44), B = look(-1.3, 1.15, -5.5 + 0.3 * seg(t, 21.8, 23.0), -1.3, 0.72, 0.4, 44);
  return mixCam(A, B, ease(seg(t, 21.15, 21.8)));
}
function scene4c(t) {
  scenePlace = 'bed'; FOG.col = [6, 7, 12]; FOG.dens = 0.01;
  setCam(camS4c(t));
  drawBedroom(t, { door: ease(seg(t, T_S4C, 20.75)) * (1 - ease(seg(t, 22.8, 23.0))) });
  const boy = boySleep(t, 0), dad = dadS4c(t);
  drawFigures([boy]);
  drawBlanket();
  if (t > 21.92) { drawShoeBox(BOX_POS[0], BOX_POS[1], 0); if (t > 22.0) BB(BOX_POS[0], 0.205, BOX_POS[1] - 0.05, 0, () => { ctx.fillStyle = '#f4f0e0'; ctx.fillRect(-0.07, -0.025, 0.14, 0.05); }); }
  drawFigures([dad]);
  // moonlight tint
  ctx.fillStyle = 'rgba(40,60,120,0.12)'; ctx.fillRect(0, 0, W, H);
}

// ---------------- S5: morning surprise (23.0 – 27.0)
function boyS5(t) {
  const o = { x: BOY_BED.x, y: BOY_BED.y, z: BOY_BED.z, h: 0, white: 1, glow: 0.6, scale: BOY_S, id: 1, noShadow: true, shoes: 'none' };
  let p;
  if (t < 23.06) p = LIE;
  else if (t < 26.1) {
    p = blend(LIE, SIT_BED, ease(seg(t, 23.06, 23.45)));
    if (t > 23.5) p = blend(SIT_BED, SIT_BED_LOOK, ease(seg(t, 23.5, 23.75)));
    if (t > 23.94) { const am = P({ lt: 88, rt: 88, lk: 4, rk: 4, lean: 30, neck: 22, lsa: 74, rsa: 80, lea: 8, rea: 12, lab: 6, rab: 6, ground: 0 }); p = blend(SIT_BED_LOOK, am, ease(seg(t, 23.94, 24.15))); }
    o.x = BOY_BED.x + 0.15 * seg(t, 23.06, 23.45);
  } else {
    o.y = 0; o.noShadow = false; o.shoes = 'fresh'; o.x = -0.45; o.z = -0.35;
    p = blend(HUGBOX, JUMPJOY, ease(seg(t, 26.3, 26.45)));
    o.y = 0.3 * Math.max(0, Math.sin(Math.PI * seg(t, 26.35, 26.75)));
    if (t > 26.75) { o.h = 0; o.x = -0.45 + 2.6 * easeIn(seg(t, 26.75, 27.0)); p = runP((t - 26.75) * 3, 34, 14); }
    o.halo = 0.4 * seg(t, 26.1, 26.4);
  }
  o.pose = p; return o;
}
function camS5(t) {
  const A = look(-1.4, 1.15, -4.2, -1.4, 0.75, 0.6, 44), B = look(-1.15, 1.05, -3.2, -1.15, 0.72, 0.4, 42);
  return t < 26.1 ? mixCam(A, B, ease(seg(t, 23.5, 24.2))) : look(-0.35, 1.05, -3.7, -0.35, 0.8, -0.3, 44);
}
function noteCard(t, t0, t1) {
  if (t < t0 || t > t1) return;
  const k = easeOutBack(seg(t, t0, t0 + 0.3)), a = 1 - seg(t, t1 - 0.2, t1);
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, H);
  ctx.translate(W / 2, H * 0.47); ctx.rotate(-0.05); ctx.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k);
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 30; ctx.fillStyle = '#f3eddc'; ctx.fillRect(-250, -150, 500, 300); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(80,120,180,0.25)'; ctx.lineWidth = 2; for (let y = -90; y < 150; y += 46) { ctx.beginPath(); ctx.moveTo(-230, y + 20); ctx.lineTo(230, y + 20); ctx.stroke(); }
  ctx.fillStyle = '#2a2a38'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const n = Math.floor((t - t0 - 0.25) * 26), L1 = 'SORRY IT TOOK', L2 = 'SO LONG.', L3s = 'LOVE, DAD';
  ctx.font = '600 50px Oswald'; ctx.fillText(L1.slice(0, clamp(n, 0, L1.length)), 0, -78); ctx.fillText(L2.slice(0, clamp(n - L1.length, 0, L2.length)), 0, -18);
  ctx.font = '600 40px Oswald'; ctx.fillStyle = '#b02a3a'; const m = clamp(n - L1.length - L2.length - 3, 0, L3s.length); ctx.fillText(L3s.slice(0, m) + (m >= L3s.length ? ' \u2665' : ''), 40, 72);
  ctx.restore();
}
function scene5(t) {
  scenePlace = 'bed'; FOG.col = [40, 34, 30]; FOG.dens = 0.008;
  setCam(camS5(t));
  drawBedroom(t, { morning: 1, door: ease(seg(t, 26.7, 26.85)) });
  const boy = boyS5(t);
  if (t < 26.1) {
    drawFigures([boy]); drawBlanket({ top: 0.62, x0: lerp(-2.12, -1.3, ease(seg(t, 23.06, 23.4))) }, 1);
    drawShoeBox(BOX_POS[0], BOX_POS[1], t > 23.94 ? 1 : 0, 1, 'fresh', seg(t, 23.94, 24.2));
  } else {
    drawShoeBox(0.3, -0.05, 1, 1, null);
    drawFigures([boy]);
  }
  ui(() => noteCard(t, 24.35, 26.0));
}

// ---------------- S6: the reveal (27.0 – 30.6)
function dadS6(t) {
  const o = { x: 2.35, y: 0, z: 0.75, h: 180, white: 1, glow: 0.5, scale: DAD_S, id: 2, cap: [40, 52, 84], shoes: 'taped', tapeFlap: 1, flapExtra: 0 };
  let p = TIE;
  const w = Math.sin(t * 9); const tt = Object.assign({}, TIE); tt.lsa += 6 * w; tt.rsa -= 6 * w; p = tt;
  o.flapExtra = 0.15 * Math.max(0, w);
  if (t > 29.3) { p = blend(tt, walkP((t - 29.3) * 1.6, 14, 10, 8), ease(seg(t, 29.3, 29.45))); o.flapExtra = 0; o.x = lerp(2.35, 1.8, ease(seg(t, 29.3, 29.62))); if (t > 29.55) p = blend(p, STAND, ease(seg(t, 29.55, 29.65))); }
  if (t > 29.6) { const sm = Object.assign({}, PAT); p = blend(STAND, sm, ease(seg(t, 29.6, 29.8)) * (1 - ease(seg(t, 30.05, 30.2)))); }
  if (t > 30.15) { o.h = turn(t, 30.15, 30.3, 180, 70); const k = seg(t, 30.2, 30.6); o.z = lerp(0.75, 1.5, k); o.x = lerp(1.8, 2.4, k); p = walkP((t - 30.15) * 1.6, 16, 10, 8); }
  o.pose = p; return o;
}
function boyS6(t) {
  const o = { x: 1.15, y: 0, z: 1.3, h: -60, white: 1, glow: 0.6, scale: BOY_S, id: 1, shoes: 'fresh' };
  let p;
  if (t < 27.4) { const k = seg(t, T_S6, 27.4); o.x = lerp(1.0, 1.22, k); o.z = lerp(1.3, 0.6, k); o.h = turn(t, 27.0, 27.4, -60, 0); p = runP((t - T_S6) * 3, 30, 10); }
  else { o.x = 1.22; o.z = 0.6; p = blend(runP((27.4 - T_S6) * 3, 30, 10), STAND, ease(seg(t, 27.4, 27.55))); if (t > 27.75) p = blend(STAND, FROZEN, ease(seg(t, 27.75, 28.1))); }
  o.tear = t > 29.7 ? seg(t, 29.7, 29.9) : 0;
  o.pose = p; return o;
}
function camS6(t) {
  if (t < T_REV) return look(1.7, 1.15, -3.9, 1.75, 0.92, 0.7, 42);
  if (t < 29.3) { const k = seg(t, T_REV, 29.3); return look(1.68, 0.24, -1.85 + 0.25 * k, 1.68, 0.12, 0.68, 48); }
  return look(1.55, 1.1, -3.5, 1.58, 0.95, 0.7, 42);
}
function scene6(t) {
  scenePlace = 'kitchen'; FOG.col = [30, 28, 24]; FOG.dens = 0.008;
  setCam(camS6(t));
  drawKitchen(t, { morning: 1, xdays: 31, door: ease(seg(t, 30.05, 30.25)), boyDoor: t < 27.3 ? 1 - ease(seg(t, 27.05, 27.3)) : 0 });
  const dad = dadS6(t), boy = boyS6(t);
  const L = [boy]; if (t < 30.55) L.push(dad);
  drawFigures(L);
  if (t >= T_REV && t < 29.3) { const k = seg(t, T_REV, T_REV + 0.5); ctx.fillStyle = `rgba(0,0,0,${0.25 * (1 - k)})`; ctx.fillRect(0, 0, W, H); }
  ui(() => {
    bubble(['DAD! THANK YO—'], headAnchor(boy), 27.32, 28.2, t, { cps: 18 });
    bubble(["GO, OR YOU'LL BE", 'LATE FOR SCHOOL.'], headAnchor(dad, 0.3), 29.45, 30.45, t, { cps: 40 });
  });
}

// ---------------- S8: fifteen years later (31.6 – 41.0)
const CHAIR8 = { x: -0.35, z: 0.3 };
function oldDad(t) {
  const o = { x: CHAIR8.x + 0.05, y: 0.52, z: CHAIR8.z, h: 0, white: 1, glow: 0.6, scale: 0.98, id: 2, glasses: 1, hair: [196, 198, 204], mustache: [190, 192, 198], noShadow: true, jersey: 'sweater', sweaterCol: [120, 88, 62], shoes: { L: t < 34.25 ? 'sock' : 'leather', R: 'leather' } };
  let p = Object.assign({}, ARMCHAIR);
  if (t > 34.3) { const lk = Object.assign({}, ARMCHAIR); lk.neck = 26; lk.lean = 2; p = blend(ARMCHAIR, lk, ease(seg(t, 34.3, 34.7))); }
  if (t > 36.9) p = blend(p, ARMCHAIR_TOUCH, ease(seg(t, 36.9, 37.4)));
  o.tear = t > 36.4 ? seg(t, 36.4, 36.7) : 0;
  o.pose = p; return o;
}
function son(t) {
  const o = { x: 0.98, y: 0, z: 0.28, h: 180, white: 1, glow: 0.6, scale: 1.02, id: 1, jersey: 'suit', shoes: 'black' };
  let p = KNEEL_SHOE;
  const w = Math.sin(t * 6) * (t < 34.2 ? 1 : 0); p = Object.assign({}, KNEEL_SHOE); p.lsa += 4 * w; p.rsa -= 3 * w;
  if (t > 34.3) p = blend(p, KNEEL_LOOK, ease(seg(t, 34.3, 34.7)));
  if (t > 37.4) { const bow = Object.assign({}, KNEEL_LOOK); bow.neck = 30; bow.lean = 16; p = blend(KNEEL_LOOK, bow, ease(seg(t, 37.4, 37.8))); }
  o.pose = p; return o;
}
function newShoeS8(t) { // the son holds the new shoe, then slides it onto the father's raised foot
  if (t > 34.25) return null;
  const fo = M('foot8', () => { const J = worldJ(oldDad(34.3)); let dx = J[15] - J[12], dy = J[16] - J[13]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; let fx = 1 - dx * dx, fy = -dx * dy; const fl = Math.hypot(fx, fy) || 1; return { p: [J[15], J[16], J[17] - 0.01], up: [-dx, -dy, 0], fwd: [fx / fl, fy / fl, 0] }; });
  const J = worldJ(son(t)), hp = [(J[33] + J[42]) / 2 + 0.04, (J[34] + J[43]) / 2 - 0.02, (J[35] + J[44]) / 2 - 0.05];
  return { p: L3(hp, fo.p, ease(seg(t, 33.35, 34.2))), up: fo.up, fwd: fo.fwd };
}
function camS8(t) {
  const glass = look(2.4, 1.5, -1.3, 2.4, 1.42, 1.3, 40);
  const two = look(0.2, 1.15, -3.7 + 0.35 * seg(t, 33.4, 36.8), 0.2, 0.88, 0.4, 42);
  const face = look(0.42, 1.15, -3.1, 0.42, 1.0, 0.35, 42);
  const wide = look(0.2, 1.3, -4.6, 0.2, 1.0, 0.4, 42);
  if (t < 32.4) return glass;
  if (t < 36.85) return mixCam(glass, two, ease(seg(t, 32.4, 33.4)));
  if (t < 38.6) return mixCam(two, face, ease(seg(t, 36.85, 37.4)));
  return mixCam(face, wide, ease(seg(t, 38.6, 41.0)));
}
function scene8(t) {
  scenePlace = 'living'; FOG.col = [30, 24, 18]; FOG.dens = 0.008;
  setCam(camS8(t));
  drawLiving(t, { spot: 1 });
  drawArmchair(CHAIR8.x, CHAIR8.z, 'back');
  const dad = oldDad(t), sn = son(t);
  drawShoeBox(1.35, -0.15, 1, 1, null);
  drawFigures([dad]);
  drawArmchair(CHAIR8.x, CHAIR8.z, 'front');
  drawFigures([sn]);
  const ns = newShoeS8(t); if (ns) drawShoeAt(ns.p, ns.fwd, ns.up, 0.98, 'leather');
  ui(() => {
    bubble(['YOU GAVE ME YOUR SHOES.', "NOW IT'S MY TURN, DAD."], headAnchor(sn, 0.3), 34.6, 36.9, t, { cps: 24 });
  });
}

// ================================================================ frame
let VIGN = null;
function vignette(a = 1) {
  if (!VIGN) { VIGN = document.createElement('canvas'); VIGN.width = W; VIGN.height = H; const g = VIGN.getContext('2d'); const gr = g.createRadialGradient(W / 2, H * 0.48, H * 0.22, W / 2, H * 0.5, H * 0.72); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.75)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  ctx.globalAlpha = a; ctx.drawImage(VIGN, 0, 0); ctx.globalAlpha = 1;
}
function endCard(t) {
  if (t < 38.55) return;
  const a = seg(t, 38.55, 39.0);
  ctx.fillStyle = `rgba(0,0,0,${0.7 * a})`; ctx.fillRect(0, 0, W, H);
  const l1 = seg(t, 38.75, 38.95), l2 = seg(t, 39.6, 39.8);
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const line = (s, y, k, gold, size) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, y); const sc = 1.25 - 0.25 * easeOutBack(k); ctx.scale(sc, sc); ctx.font = `${size}px Anton`; if (gold) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_GOLD, 0, 0, 260, 0.25 * k); ctx.globalCompositeOperation = 'source-over'; } ctx.fillStyle = gold ? '#ffd24a' : '#ffffff'; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 16; ctx.fillText(s, 0, 0); ctx.restore(); };
  line('SOMEONE GAVE UP', 520, l1, false, 60); line('EVERYTHING FOR YOU.', 594, l1, false, 60);
  line('MAKE THEM PROUD.', 690, l2, true, 64);
  ctx.restore();
}
function transitions(t) {
  let blk = 0;
  const dip = (a, b, c) => { if (t > a && t < b) blk = Math.max(blk, seg(t, a, b)); else if (t >= b && t < c) blk = Math.max(blk, 1 - seg(t, b, c)); };
  dip(4.8, T_S2, 5.12); dip(20.45, T_S4C, 20.75); dip(T_S7 - 0.05, T_S7, T_S7 + 0.01);
  if (t >= T_S7 && t < T_S8) blk = 1; if (t >= T_S8 && t < T_S8 + 0.35) blk = Math.max(blk, 1 - seg(t, T_S8, T_S8 + 0.35));
  if (t > 40.6) blk = Math.max(blk, seg(t, 40.6, 41.0));
  if (blk > 0) { ctx.fillStyle = `rgba(0,0,0,${blk})`; ctx.fillRect(0, 0, W, H); }
  const wf = Math.max(0.6 * pulse(t, T_S3, 0.01, 0.25), 0.3 * pulse(t, T_S3B, 0.01, 0.15), 0.3 * pulse(t, T_S3C, 0.01, 0.15), 0.3 * pulse(t, T_S4, 0.01, 0.15), 0.3 * pulse(t, T_S4B, 0.01, 0.15), 0.5 * pulse(t, T_S5, 0.01, 0.3), 0.25 * pulse(t, T_S6, 0.01, 0.12));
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
  if (t < T_S2) scene1(t); else if (t < T_S3) scene2(t); else if (t < T_S3B) scene3a(t); else if (t < T_S3C) scene3b(t);
  else if (t < T_S4) scene3c(t); else if (t < T_S4B) scene4a(t); else if (t < T_S4C) scene4b(t); else if (t < T_S5) scene4c(t);
  else if (t < T_S6) scene5(t); else if (t < T_S7) scene6(t); else if (t < T_S8) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); } else scene8(t);
  ctx.restore();
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  vignette(1);
  for (const f of UI) f();
  label('5 AM', 8.12, 10.3, t); label('12 PM', 10.48, 12.7, t); label('11 PM', 12.88, 15.9, t); label('2 AM', 16.08, 18.2, t); label('DAY 30', 18.38, 20.4, t);
  transitions(t);
  label('15 YEARS LATER', 30.8, 31.95, t, H * 0.47);
  drawCounter(t);
  endCard(t);
  post(t);
}
function initScene() {
  GLOW_WARM = makeGlow([255, 190, 110], 128, 0); GLOW_COOL = makeGlow([170, 200, 255], 128, 0); GLOW_ORG = makeGlow([255, 140, 60], 128, 0);
  GLOW_GRN = makeGlow([60, 255, 120], 128, 0); GLOW_RED2 = makeGlow([255, 50, 40], 128, 0); GLOW_GOLD = makeGlow([255, 210, 90], 128, 0); GLOW_BLU = makeGlow([80, 140, 255], 128, 0); GLOW_MOON = makeGlow([200, 214, 255], 128, 0);
}
