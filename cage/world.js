// You Were Never Locked In — world: an endless forest of hanging cages, people on phones, wings, birds
const B = n => 0.058 + 0.30525 * n;          // intro beat grid
const G = n => 29.408 + 0.6105 * n;          // post-drop bar grid
const T_QUIET = 15.62, T_DROP = 28.05, T_BRK = 37.46, T_BRKE = 37.80, T_WHITE = 46.98, T_SKY = 47.54, T_END = 53.0;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
function lookK(t, t0, t1, p0, p1, q0, q1, f0, f1, e = ease) { const k = e(seg(t, t0, t1)); const p = L3(p0, p1, k), q = L3(q0, q1, k); return look(p[0], p[1], p[2], q[0], q[1], q[2], lerp(f0, f1, k)); }
function shake(t, t0, amp, dur = 0.45) {
  const k = (t - t0) / dur; if (k < 0 || k > 1) return [0, 0, 0];
  const a = amp * Math.pow(1 - k, 2);
  return [a * Math.sin(t * 71), a * Math.sin(t * 57 + 1), a * Math.sin(t * 43 + 2)];
}
function integ(K, t) {
  let s = 0;
  if (t <= K[0][0]) return (t - K[0][0]) * K[0][1];
  for (let i = 0; i < K.length - 1; i++) {
    const [a, va] = K[i], [b, vb] = K[i + 1];
    if (t <= a) break;
    const e = Math.min(t, b), ve = va + (vb - va) * (e - a) / (b - a);
    s += (e - a) * (va + ve) / 2;
    if (t <= b) return s;
  }
  const [lb, vl] = K[K.length - 1]; if (t > lb) s += (t - lb) * vl;
  return s;
}
const vadd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const vsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const vscl = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const vlen = a => Math.hypot(a[0], a[1], a[2]);
const vnrm = a => { const l = vlen(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vcross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// ---------------------------------------------------------------- lattice of cages
const SX = 3.4, SZ = 3.2, SY = 3.6, CR = 0.85, HB = 2.0, HD = 2.5, DW = 0.48;
const CAGES = [], COLS = [];
const REMOVE = new Set(['0,-1', '1,-1', '-1,-1', '0,-13', '0,-14', '0,-15']);
let HERO_C, HOOK_C, ENT_C, UNL_C, CHILD_C;
const DOOR_OVR = new Map();   // cage id -> function(t) door angle (deg)
function initWorld() {
  for (let i = -9; i <= 9; i++) for (let j = -22; j <= 6; j++) {
    if (REMOVE.has(i + ',' + j)) continue;
    const s = i * 31.7 + j * 17.3;
    let x = i * SX + (hash(s + 1.1) - 0.5) * 0.4, z = j * SZ + (hash(s + 2.2) - 0.5) * 0.4, o = (hash(s + 3.3) - 0.5) * SY;
    if (Math.abs(i) <= 2 && j >= -1 && j <= 1) o = (hash(s + 4.4) - 0.5) * 0.9;
    if (i === 0 && j === 0) { x = 0; z = 0; o = 0; }
    if (i === 1 && j === -13) { x = 3.6; z = -40.6; o = 1.25; }
    const col = { i, j, x, z, o, cages: [] };
    for (let k = -10; k <= 5; k++) {
      const id = CAGES.length, y0 = o + k * SY;
      const c = {
        id, col, x, z, y0, k, door: -Math.PI / 2 + (hash(id * 2.13) - 0.5) * 1.4, occ: hash(id * 1.37) < 0.9, stand: hash(id * 3.31) < 0.3,
        h: 270 + (hash(id * 4.41) - 0.5) * 100, ph: hash(id * 5.57) * 10, tPass: 1e9, passD: 99, pkg: B(10 + Math.floor(hash(id * 6.61) * 8)), scale: 1,
        scr: [[150, 190, 255], [255, 170, 210], [170, 255, 220], [255, 220, 150]][Math.floor(hash(id * 7.7) * 4)],
      };
      CAGES.push(c); col.cages.push(c);
    }
    COLS.push(col);
  }
  const find = (i, j, y) => { const col = COLS.find(c => c.i === i && c.j === j); let best = null; for (const c of col.cages) if (!best || Math.abs(c.y0 - y) < Math.abs(best.y0 - y)) best = c; return best; };
  HERO_C = find(0, 0, 0); HERO_C.hero = true; HERO_C.occ = false; HERO_C.door = -Math.PI / 2;
  HOOK_C = find(2, -3, 0); HOOK_C.occ = true; HOOK_C.stand = true; HOOK_C.h = 272; HOOK_C.door = -Math.PI / 2 + 1.25;
  ENT_C = find(-1, -4, 0); ENT_C.occ = true; ENT_C.stand = false; ENT_C.h = 262;
  UNL_C = find(-2, -4, 0); UNL_C.occ = true; UNL_C.stand = false; UNL_C.door = -Math.PI / 2; UNL_C.h = 300;
  CHILD_C = find(1, -13, -5.95); CHILD_C.child = true; CHILD_C.occ = true; CHILD_C.stand = true; CHILD_C.h = 180; CHILD_C.scale = 0.62; CHILD_C.door = Math.PI / 2;
  for (const c of COLS.find(c => c.i === 1 && c.j === -4).cages) c.occ = true;
}

// ---------------------------------------------------------------- people
const SITP = P({ lean: 16, neck: 34, lt: 126, lk: 106, rt: 120, rk: 100, lsa: 30, rsa: 30, lea: 60, rea: 60, lab: 10, rab: 10, ground: 1 });
const STANDP = P(Object.assign({}, STAND, { neck: 30 }));
function personSpec(c, t, Wt) {
  const sc = c.scale, w = Wt ? Wt.w : 0;
  let px = c.x, pz = c.z, h = c.h;
  if (c.child) px = c.x - 0.42;
  if (w > 0) { let hw = Math.atan2(Wt.T[2] - pz, Wt.T[0] - px) / DEG; while (hw - h > 180) hw -= 360; while (hw - h < -180) hw += 360; h = lerp(h, hw, w * 0.8); }
  const hr = h * DEG, fx = Math.cos(hr), fz = Math.sin(hr), rx = -fz, rz = fx;
  const sp = { x: px, y: c.y0, z: pz, h, col: WORKER, scale: sc, noShadow: 1, noLod: 1 };
  const jig = 0.008 * Math.sin(t * 5 + c.ph);
  let phone, low, headY;
  if (c.stand) {
    phone = [px + fx * 0.27 * sc, c.y0 + 1.2 * sc + jig, pz + fz * 0.27 * sc];
    low = [px + fx * 0.16 * sc, c.y0 + 0.86 * sc, pz + fz * 0.16 * sc]; headY = c.y0 + 1.62 * sc;
    sp.pose = STANDP;
  } else {
    phone = [px + fx * 0.32 * sc, c.y0 + 0.52 * sc + jig, pz + fz * 0.32 * sc];
    low = [px + fx * 0.3 * sc, c.y0 + 0.34 * sc, pz + fz * 0.3 * sc]; headY = c.y0 + 0.86 * sc;
    sp.pose = SITP;
  }
  if (c.child) {
    const bx = c.x - 0.8 * Math.max(0.5, 1), by = c.y0 + 0.78;
    sp.pose = P(Object.assign({}, STAND, { neck: 0 }));
    sp.ik = { R: [bx, by + 0.02, pz + 0.14], L: [bx, by, pz - 0.14], poleR: [0, -1, 1], poleL: [0, -1, -1] };
    if (w > 0) { const hor = Math.hypot(Wt.T[0] - px, Wt.T[2] - pz); sp.pose = Object.assign({}, sp.pose, { neck: clamp(Math.atan2(headY - Wt.T[1], hor) / DEG, -40, 50) * w }); }
    sp.phone = null; return sp;
  }
  const ph = L3(phone, low, w);
  sp.ik = { R: [ph[0] + rx * 0.035 * sc, ph[1], ph[2] + rz * 0.035 * sc], L: [ph[0] - rx * 0.035 * sc, ph[1] - 0.005, ph[2] - rz * 0.035 * sc], poleR: [rx * 0.7, -1, rz * 0.7], poleL: [-rx * 0.7, -1, -rz * 0.7] };
  if (w > 0) {
    const hor = Math.hypot(Wt.T[0] - px, Wt.T[2] - pz);
    const nk = clamp(Math.atan2(headY - Wt.T[1], hor) / DEG - sp.pose.lean, -45, 60);
    sp.pose = Object.assign({}, sp.pose, { neck: lerp(sp.pose.neck, nk, w) });
  }
  sp.phone = { p: ph, a: 1 - 0.7 * w, col: c.scr, fx, fz };
  return sp;
}
function drawPhone(F, sp, d) {
  if (!sp.phone) return;
  const WJ = F.WJ, p = [(WJ[33] + WJ[42]) / 2, (WJ[34] + WJ[43]) / 2 + 0.02, (WJ[35] + WJ[44]) / 2];
  const q = proj(p[0], p[1], p[2]); if (!q) return;
  const sc = C.f / q[2], fk = fogK(d), a = sp.phone.a * (1 - fk * 0.6);
  const col = sp.phone.col;
  if (sc * 0.09 > 2.5) {
    ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(0.25);
    ctx.fillStyle = rgba([20, 20, 26], 1 - fk); ctx.fillRect(-sc * 0.035, -sc * 0.06, sc * 0.07, sc * 0.12);
    ctx.fillStyle = rgba(mix(col, [255, 255, 255], 0.4), a); ctx.fillRect(-sc * 0.029, -sc * 0.053, sc * 0.058, sc * 0.106);
    ctx.restore();
  }
  additive(() => {
    glow(GLOW_BLUE, q[0], q[1], sc * 0.16, 0.55 * a);
    glow(GLOW_BLUE, F.SJ[6], F.SJ[7], F.scale * 0.32, 0.42 * a);
  });
}

// ---------------------------------------------------------------- cage drawing
function doorAngle(c, t) { const f = DOOR_OVR.get(c.id); return f ? f(t) : 0; }
function addLine(path, a, b) {
  const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]); if (!p || !q) return;
  path.moveTo(p[0], p[1]); path.lineTo(q[0], q[1]);
}
function addPolyline(path, pts) {
  let started = false;
  for (const a of pts) { const p = proj(a[0], a[1], a[2]); if (!p) { started = false; continue; } if (!started) { path.moveTo(p[0], p[1]); started = true; } else path.lineTo(p[0], p[1]); }
}
function doorXform(c, ang) {
  const hx = c.x + CR * Math.cos(c.door - DW), hz = c.z + CR * Math.sin(c.door - DW), phi = -ang * DEG, cp = Math.cos(phi), sp = Math.sin(phi);
  return p => { const dx = p[0] - hx, dz = p[2] - hz; return [hx + dx * cp - dz * sp, p[1], hz + dx * sp + dz * cp]; };
}
function drawChain(x, y0, z, y1, d, sc) {
  const p = proj(x, y0, z), q = proj(x, y1, z); if (!p || !q) return;
  const w = Math.max(0.6, 0.03 * sc);
  ctx.strokeStyle = rgb(fogC([70, 60, 50], d)); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
  if (w > 3) { ctx.setLineDash([w * 1.6, w * 1.4]); ctx.strokeStyle = rgb(fogC([150, 120, 85], d)); ctx.lineWidth = w * 0.45; ctx.stroke(); ctx.setLineDash([]); }
}
function drawFloor(c, d, lampA) {
  const y0 = c.y0, R = CR + 0.06, N = 30;
  const ac = Math.atan2(C.z - c.z, C.x - c.x);
  const band = [];
  for (let i = 0; i <= 14; i++) { const a = ac - Math.PI / 2 + i / 14 * Math.PI; band.push([c.x + R * Math.cos(a), y0, c.z + R * Math.sin(a)]); }
  for (let i = 14; i >= 0; i--) { const a = ac - Math.PI / 2 + i / 14 * Math.PI; band.push([c.x + R * Math.cos(a), y0 - 0.13, c.z + R * Math.sin(a)]); }
  const disc = yy => { const pts = []; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; pts.push([c.x + R * Math.cos(a), yy, c.z + R * Math.sin(a)]); } return pts; };
  if (C.y < y0 - 0.13) fillPoly(disc(y0 - 0.13), rgb(fogC([24, 19, 16], d)));
  fillPoly(band, rgb(fogC([58, 44, 32], d)));
  if (C.y > y0) {
    const s = clipPoly(disc(y0)); if (s.length > 2) {
      const cp = proj(c.x, y0, c.z); pathPoly(s);
      if (cp) { const r = C.f / cp[2] * R; const g = ctx.createRadialGradient(cp[0], cp[1], 0, cp[0], cp[1], r * 1.1); g.addColorStop(0, rgb(fogC(mix([70, 54, 40], [190, 145, 92], lampA), d))); g.addColorStop(1, rgb(fogC([62, 48, 36], d))); ctx.fillStyle = g; }
      else ctx.fillStyle = rgb(fogC([70, 54, 40], d));
      ctx.fill();
    }
  }
  const rim = []; for (let i = 0; i <= 14; i++) { const a = ac - Math.PI / 2 + i / 14 * Math.PI; rim.push([c.x + R * Math.cos(a), y0, c.z + R * Math.sin(a)]); }
  const pr = new Path2D(); addPolyline(pr, rim); ctx.strokeStyle = rgb(fogC([150, 115, 74], d)); ctx.lineWidth = Math.max(0.6, 0.018 * C.f / d); ctx.stroke(pr);
}
function drawPadlock(c, t, d, ang) {
  if (c.hero) return;
  const a = c.door + DW, ox = Math.cos(a), oz = Math.sin(a);
  const L = doorXform(c, ang)([c.x + (CR + 0.03) * ox, c.y0 + 1.0, c.z + (CR + 0.03) * oz]);
  const p = proj(L[0], L[1] - 0.07, L[2]); if (!p) return;
  const s = 0.085 * C.f / p[2]; if (s < 2.5) return;
  const fk = fogK(d);
  const sw = Math.sin(t * 2.6 + c.ph) * 0.1 + (c === UNL_C ? Math.sin(t * 3.1) * 0.22 * Math.exp(-Math.max(0, t - 9.3) * 0.4) : 0);
  ctx.save(); ctx.translate(p[0], p[1] - s * 0.6); ctx.rotate(sw); ctx.translate(0, s * 0.6);
  ctx.lineCap = 'round';
  // open shackle: lifted and swung aside
  ctx.save(); ctx.translate(-s * 0.18, -s * 0.42); ctx.rotate(-0.55);
  ctx.beginPath(); ctx.moveTo(-s * 0.2, s * 0.25); ctx.lineTo(-s * 0.2, -s * 0.05); ctx.arc(0, -s * 0.05, s * 0.2, Math.PI, 0); ctx.lineTo(s * 0.2, s * 0.1);
  ctx.strokeStyle = rgb(fogC([60, 58, 62], d)); ctx.lineWidth = s * 0.15; ctx.stroke();
  ctx.strokeStyle = rgb(fogC([196, 196, 205], d)); ctx.lineWidth = s * 0.08; ctx.stroke();
  ctx.restore();
  const g = ctx.createLinearGradient(-s * 0.4, -s * 0.3, s * 0.4, s * 0.4); g.addColorStop(0, rgb(fogC([255, 214, 120], d))); g.addColorStop(1, rgb(fogC([150, 100, 30], d)));
  ctx.beginPath(); ctx.roundRect(-s * 0.38, -s * 0.3, s * 0.76, s * 0.64, s * 0.12); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = rgba([60, 36, 8], 1 - fk); ctx.lineWidth = Math.max(0.6, s * 0.05); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, s * 0.07, 0, Math.PI * 2); ctx.fillStyle = rgba([40, 24, 6], 1 - fk); ctx.fill(); ctx.fillRect(-s * 0.025, 0, s * 0.05, s * 0.14);
  ctx.restore();
}
// full-detail cage; interior(c) draws its contents
function drawCageFull(c, t, d, alpha, interior) {
  const sc = C.f / Math.max(0.3, d), fk = fogK(d);
  const vx = C.x - c.x, vz = C.z - c.z;
  const ang = doorAngle(c, t), X = doorXform(c, ang);
  const lampA = 1;
  ctx.globalAlpha = alpha;
  drawChain(c.x, c.y0 + HD, c.z, c.y0 + SY - 0.13, d, sc);
  drawFloor(c, d, lampA);
  ctx.globalAlpha = 1;
  const back = new Path2D(), front = new Path2D();
  const isFront = p => ((p[0] - c.x) * vx + (p[2] - c.z) * vz) > 0;
  const pick = p => isFront(p) ? front : back;
  // fixed vertical bars
  const NF = 17;
  for (let b = 0; b < NF; b++) {
    const a = c.door + DW + b / (NF - 1) * (Math.PI * 2 - 2 * DW), ca = Math.cos(a), sa = Math.sin(a);
    const p0 = [c.x + CR * ca, c.y0, c.z + CR * sa], p1 = [c.x + CR * ca, c.y0 + HB, c.z + CR * sa];
    addLine(pick(p0), p0, p1);
  }
  // dome
  for (let b = 0; b < 12; b++) {
    const a = c.door + (b + 0.5) / 12 * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), pts = [];
    for (const s of [0, 0.3, 0.6, 0.85, 1]) { const r = CR * Math.cos(s * Math.PI / 2), y = c.y0 + HB + (HD - HB) * Math.sin(s * Math.PI / 2); pts.push([c.x + r * ca, y, c.z + r * sa]); }
    addPolyline(pick(pts[1]), pts);
  }
  // rings (fixed arc), split front/back
  for (const yy of [0.02, 0.3, HB]) {
    const N = 28; let prev = null;
    for (let i = 0; i <= N; i++) {
      const a = c.door + DW + i / N * (Math.PI * 2 - 2 * DW), p = [c.x + CR * Math.cos(a), c.y0 + yy, c.z + CR * Math.sin(a)];
      if (prev) addLine(pick([(p[0] + prev[0]) / 2, 0, (p[2] + prev[2]) / 2]), prev, p);
      prev = p;
    }
  }
  { // dome mid ring
    const N = 20, r = CR * Math.cos(0.6 * Math.PI / 2), y = c.y0 + HB + (HD - HB) * Math.sin(0.6 * Math.PI / 2); let prev = null;
    for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, p = [c.x + r * Math.cos(a), y, c.z + r * Math.sin(a)]; if (prev) addLine(pick(p), prev, p); prev = p; }
  }
  // door: bars + frame arcs, rotated about the hinge
  const dpts = [];
  for (let q = 0; q <= 4; q++) { const a = c.door - DW + q / 4 * 2 * DW; dpts.push([Math.cos(a), Math.sin(a)]); }
  const dpath = c.hero ? new Path2D() : null;
  for (const [ca, sa] of dpts) { const p0 = X([c.x + CR * ca, c.y0 + 0.02, c.z + CR * sa]), p1 = X([c.x + CR * ca, c.y0 + HB - 0.06, c.z + CR * sa]); addLine(dpath || pick(p0), p0, p1); }
  for (const yy of [0.02, 0.3, 1.0, HB - 0.06]) {
    const pts = []; for (let q = 0; q <= 8; q++) { const a = c.door - DW + q / 8 * 2 * DW; pts.push(X([c.x + CR * Math.cos(a), c.y0 + yy, c.z + CR * Math.sin(a)])); }
    addPolyline(dpath || pick(pts[4]), pts);
  }
  const bw = Math.max(0.6, 0.017 * sc);
  ctx.lineCap = 'round';
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = rgb(fogC([196, 150, 92], d)); ctx.lineWidth = bw; ctx.stroke(back);
  ctx.globalAlpha = 1;
  const latchFront = isFront([c.x + Math.cos(c.door + DW), 0, c.z + Math.sin(c.door + DW)]);
  if (!latchFront && alpha > 0.5) drawPadlock(c, t, d, ang);
  // lamp glow behind the occupant
  const lp = proj(c.x, c.y0 + HB - 0.08, c.z);
  if (lp) additive(() => { const r = C.f / lp[2]; glow(GLOW_WARM, lp[0], lp[1], r * 1.25, 0.5 * (1 - fk * 0.8) * alpha); glow(GLOW_WARM, lp[0], lp[1], r * 0.35, 0.8 * (1 - fk * 0.6) * alpha); });
  if (alpha > 0.4) interior(c, d);
  if (lp) {
    const wp = proj(c.x, c.y0 + HD - 0.02, c.z); if (wp) { ctx.strokeStyle = rgba([40, 34, 28], 1 - fk); ctx.lineWidth = Math.max(0.5, 0.008 * sc); ctx.beginPath(); ctx.moveTo(wp[0], wp[1]); ctx.lineTo(lp[0], lp[1]); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(lp[0], lp[1], Math.max(0.8, 0.045 * C.f / lp[2]), 0, Math.PI * 2); ctx.fillStyle = rgba([255, 244, 214], 1 - fk * 0.5); ctx.fill();
  }
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = rgb(fogC([92, 74, 54], d)); ctx.lineWidth = bw * 1.15; ctx.stroke(front);
  ctx.strokeStyle = rgba(fogC([220, 180, 120], d), 0.35); ctx.lineWidth = bw * 0.35; ctx.stroke(front);
  if (dpath) { ctx.strokeStyle = rgb(fogC([120, 92, 58], d)); ctx.lineWidth = bw * 1.5; ctx.stroke(dpath); ctx.strokeStyle = rgba(fogC([255, 210, 140], d), 0.6); ctx.lineWidth = bw * 0.5; ctx.stroke(dpath); }
  ctx.globalAlpha = 1;
  if (latchFront && alpha > 0.5) drawPadlock(c, t, d, ang);
}
function drawCageMid(c, t, d, interior) {
  const sc = C.f / d, fk = fogK(d);
  drawChain(c.x, c.y0 + HD, c.z, c.y0 + SY - 0.13, d, sc);
  const N = 18, ring = [], top = [];
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; ring.push([c.x + CR * Math.cos(a), c.y0, c.z + CR * Math.sin(a)]); }
  fillPoly(ring, rgb(fogC([70, 54, 40], d)));
  const lp = proj(c.x, c.y0 + HB - 0.08, c.z);
  if (lp) additive(() => glow(GLOW_WARM, lp[0], lp[1], sc * 1.3, 0.5 * (1 - fk * 0.75)));
  interior(c, d);
  const path = new Path2D();
  for (let b = 0; b < 12; b++) { const a = b / 12 * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); addPolyline(path, [[c.x + CR * ca, c.y0, c.z + CR * sa], [c.x + CR * ca, c.y0 + HB, c.z + CR * sa], [c.x + CR * 0.6 * ca, c.y0 + HB + 0.38, c.z + CR * 0.6 * sa], [c.x, c.y0 + HD, c.z]]); }
  const rr = []; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2; rr.push([c.x + CR * Math.cos(a), c.y0 + HB, c.z + CR * Math.sin(a)]); } addPolyline(path, rr);
  ctx.strokeStyle = rgb(fogC([150, 116, 74], d)); ctx.lineWidth = Math.max(0.5, 0.016 * sc); ctx.stroke(path);
}
function drawTinyFigure(F, d) {
  const S = F.SJ, sc = F.scale, col = fogC(WORKER, d);
  ctx.lineCap = 'round'; ctx.beginPath();
  for (const sg of SEGS) { ctx.moveTo(S[sg[0] * 3], S[sg[0] * 3 + 1]); ctx.lineTo(S[sg[1] * 3], S[sg[1] * 3 + 1]); }
  ctx.strokeStyle = rgb(col); ctx.lineWidth = Math.max(0.7, SK.limb * sc); ctx.stroke();
  ctx.beginPath(); ctx.arc(S[6], S[7], Math.max(0.8, SK.hr * sc), 0, Math.PI * 2); ctx.fillStyle = rgb(col); ctx.fill();
}

// ---------------------------------------------------------------- wings
// lead: leading-edge points root -> tip; trail: unit vector; opt: {fold, miss:Set, len, glow, frame, t, ruffle, warm}
function drawWing(lead, trail, opt = {}) {
  const n = 11, fold = opt.fold || 0;
  const L = [0]; for (let i = 1; i < lead.length; i++) L.push(L[i - 1] + vlen(vsub(lead[i], lead[i - 1])));
  const tot = L[L.length - 1] || 1;
  const at = s => { const x = s * tot; let i = 1; while (i < L.length - 1 && L[i] < x) i++; const k = (x - L[i - 1]) / ((L[i] - L[i - 1]) || 1); return L3(lead[i - 1], lead[i], clamp(k)); };
  const tipDir = vnrm(vsub(lead[lead.length - 1], lead[lead.length - 2]));
  const roots = [], tips = [], cov = [];
  for (let i = 0; i < n; i++) {
    const s = i / (n - 1), r = at(s * 0.97);
    let dir = vnrm(vadd(vscl(trail, 1 - 0.45 * s), vscl(tipDir, 0.95 * Math.pow(s, 1.6))));
    if (opt.ruffle) dir = vnrm(vadd(dir, vscl([Math.sin(opt.t * 17 + i * 2.1), Math.sin(opt.t * 13 + i * 1.3), Math.sin(opt.t * 19 + i)], opt.ruffle)));
    const len = (0.6 - 0.14 * s + 0.3 * Math.pow(s, 3)) * (opt.len || 1) * (1 - 0.5 * fold);
    roots.push(r); tips.push(vadd(r, vscl(dir, len))); cov.push(vadd(r, vscl(dir, len * 0.46)));
  }
  const P2 = pts => { const o = []; for (const p of pts) { const q = proj(p[0], p[1], p[2]); if (!q) return null; o.push(q); } return o; };
  const R = P2(roots), T = P2(tips), CV = P2(cov); if (!R || !T || !CV) return;
  const d = Math.max(0.3, R[Math.floor(n / 2)][2]), sc = C.f / d, fk = (opt.noFog ? 0 : fogK(d));
  const base = opt.warm ? mix([255, 250, 240], [255, 214, 170], opt.warm) : [248, 248, 252];
  const fill = rgb(mix(base, FOG.col, fk)), shade = rgb(mix(mix(base, [190, 192, 210], 0.5), FOG.col, fk)), line = rgba(mix([130, 132, 150], FOG.col, fk), 0.9);
  const miss = opt.miss || null;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (opt.glow) additive(() => glow(GLOW_W, R[Math.floor(n / 2)][0] * 0.5 + T[Math.floor(n / 2)][0] * 0.5, R[Math.floor(n / 2)][1] * 0.5 + T[Math.floor(n / 2)][1] * 0.5, sc * 0.9, opt.glow));
  // base fill so the wing reads as one surface
  ctx.beginPath(); ctx.moveTo(R[0][0], R[0][1]); for (let i = 1; i < n; i++) ctx.lineTo(R[i][0], R[i][1]);
  for (let i = n - 1; i >= 0; i--) { if (miss && miss.has(i)) { ctx.lineTo(R[i][0], R[i][1]); continue; } ctx.lineTo(T[i][0], T[i][1]); }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  // primaries: broad round-tipped feathers, inner to outer
  for (let i = 0; i < n; i++) {
    if (miss && miss.has(i)) continue;
    const r = R[i], tp = T[i], dx = tp[0] - r[0], dy = tp[1] - r[1], ln = Math.hypot(dx, dy) || 1, nx = -dy / ln, ny = dx / ln;
    const nb = R[Math.min(n - 1, i + 1)], pb = R[Math.max(0, i - 1)], spc = Math.hypot(nb[0] - pb[0], nb[1] - pb[1]) * 0.5;
    const wd = clamp(spc * 0.75, 1.2, ln * 0.28);
    ctx.beginPath(); ctx.moveTo(r[0] + nx * wd * 0.6, r[1] + ny * wd * 0.6);
    ctx.bezierCurveTo(r[0] + dx * 0.5 + nx * wd, r[1] + dy * 0.5 + ny * wd, r[0] + dx * 1.02 + nx * wd * 0.9, r[1] + dy * 1.02 + ny * wd * 0.9, tp[0] + dx * 0.04, tp[1] + dy * 0.04);
    ctx.bezierCurveTo(r[0] + dx * 1.02 - nx * wd * 0.9, r[1] + dy * 1.02 - ny * wd * 0.9, r[0] + dx * 0.5 - nx * wd, r[1] + dy * 0.5 - ny * wd, r[0] - nx * wd * 0.6, r[1] - ny * wd * 0.6);
    ctx.closePath();
    const g = ctx.createLinearGradient(r[0], r[1], tp[0], tp[1]); g.addColorStop(0, shade); g.addColorStop(0.3, fill); g.addColorStop(1, fill);
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = Math.max(0.5, sc * 0.006); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r[0], r[1]); ctx.lineTo(r[0] + dx * 0.88, r[1] + dy * 0.88); ctx.strokeStyle = rgba(mix([176, 178, 196], FOG.col, fk), 0.75); ctx.lineWidth = Math.max(0.4, sc * 0.004); ctx.stroke();
  }
  // coverts band along the leading edge
  ctx.beginPath(); ctx.moveTo(R[0][0], R[0][1]);
  for (let i = 1; i < n; i++) ctx.lineTo(R[i][0], R[i][1]);
  ctx.lineTo(CV[n - 1][0], CV[n - 1][1]);
  for (let i = n - 1; i > 0; i--) { const a = CV[i], b = CV[i - 1]; ctx.quadraticCurveTo((a[0] + b[0]) / 2 + (R[i][0] - a[0]) * 0.25, (a[1] + b[1]) / 2 + (R[i][1] - a[1]) * 0.25, b[0], b[1]); }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = Math.max(0.5, sc * 0.006); ctx.stroke();
  if (opt.frame) { ctx.beginPath(); ctx.moveTo(R[0][0], R[0][1]); for (let i = 1; i < n; i++) ctx.lineTo(R[i][0], R[i][1]); ctx.strokeStyle = rgb(mix([150, 108, 64], FOG.col, fk)); ctx.lineWidth = Math.max(1, sc * 0.022); ctx.stroke(); }
  return { roots, tips };
}
// leading edge + trailing direction from a built figure's arm (side 'L' or 'R')
function armWing(F, side) {
  const J = F.WJ, g = i => [J[i * 3], J[i * 3 + 1], J[i * 3 + 2]];
  const [s, e, h] = side === 'L' ? [9, 10, 11] : [12, 13, 14];
  const S = g(s), E = g(e), Hn = g(h), tip = vadd(Hn, vscl(vnrm(vsub(Hn, E)), 0.42 * (F.a.scale || 1)));
  const up = vnrm(vsub(g(1), g(0))), down = vscl(up, -1), lat = vnrm(vsub(g(12), g(9))), back = vcross(lat, up);
  const a = vnrm(vsub(Hn, S)), dd = Math.max(0, vdot(a, down));
  const trail = vnrm(vadd(vscl(down, (1 - dd) + dd * 0.55), vscl(back, dd * 0.75)));
  return { lead: [vadd(S, vscl(up, 0.02)), E, Hn, tip], trail, fold: dd * 0.8 };
}

// ---------------------------------------------------------------- bird, feather, package
function drawBird(p, h, flap, s, opt = {}) {
  const hr = h * DEG, f = [Math.cos(hr), opt.pitch || 0, Math.sin(hr)], u = [0, 1, 0], l = [-Math.sin(hr), 0, Math.cos(hr)];
  const pt = (F, U, Lt) => vadd(p, vadd(vscl(f, F * s), vadd(vscl(u, U * s), vscl(l, Lt * s))));
  const P2 = pts => { const o = []; for (const q of pts) { const r = proj(q[0], q[1], q[2]); if (!r) return null; o.push(r); } return o; };
  const sf = Math.sin(flap), cf = Math.cos(flap);
  const wing = sg => P2([pt(0.05, 0.03, 0.02 * sg), pt(0.04, 0.03 + sf * 0.14, sg * (0.03 + cf * 0.14)), pt(-0.01, 0.03 + sf * 0.27, sg * (0.03 + cf * 0.28)), pt(-0.09, 0.03 + sf * 0.2, sg * (0.03 + cf * 0.2)), pt(-0.07, 0.03, 0.02 * sg)]);
  const body = P2([pt(0.17, 0.035, 0), pt(0.13, 0.07, 0), pt(0.07, 0.06, 0), pt(-0.06, 0.035, 0), pt(-0.2, 0.03, 0), pt(-0.24, -0.005, 0), pt(-0.08, -0.03, 0), pt(0.06, -0.04, 0), pt(0.14, -0.005, 0)]);
  if (!body) return;
  const c0 = proj(p[0], p[1], p[2]), sc = C.f / c0[2] * s, fk = opt.noFog ? 0 : fogK(c0[2]);
  const col = rgb(mix(opt.col || [252, 252, 255], FOG.col, fk)), ol = rgba(mix([120, 125, 150], FOG.col, fk), 0.9);
  if (opt.glow !== 0) additive(() => glow(GLOW_W, c0[0], c0[1], sc * 0.9, (opt.glow ?? 0.5) * (1 - fk)));
  const fillS = pts => { if (!pts) return; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = ol; ctx.lineWidth = Math.max(0.5, sc * 0.012); ctx.lineJoin = 'round'; ctx.stroke(); };
  const fold = sg => P2([pt(0.07, 0.05, 0.035 * sg), pt(-0.04, 0.07, 0.055 * sg), pt(-0.22, 0.04, 0.03 * sg), pt(-0.07, 0.0, 0.04 * sg)]);
  const wl = opt.perch ? fold(-1) : wing(-1), wr = opt.perch ? fold(1) : wing(1);
  if (opt.perch) { const a = proj(...pt(0.0, -0.035, 0)), b = proj(...pt(0.01, -0.09, 0)); if (a && b) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.strokeStyle = '#d08a3a'; ctx.lineWidth = Math.max(0.8, sc * 0.012); ctx.stroke(); } }
  const dl = proj(...pt(0, 0, -0.2)), dr = proj(...pt(0, 0, 0.2));
  const farFirst = dl && dr && dl[2] > dr[2];
  fillS(farFirst ? wl : wr); fillS(body); fillS(farFirst ? wr : wl);
  const e = proj(...pt(0.135, 0.045, 0)); if (e && sc > 20) { ctx.beginPath(); ctx.arc(e[0], e[1], Math.max(0.8, sc * 0.008), 0, Math.PI * 2); ctx.fillStyle = '#20222c'; ctx.fill(); }
  const bk = proj(...pt(0.185, 0.03, 0)); if (bk && sc > 20) { ctx.beginPath(); ctx.arc(bk[0], bk[1], Math.max(0.8, sc * 0.01), 0, Math.PI * 2); ctx.fillStyle = '#e8a040'; ctx.fill(); }
}
function drawFeather(p, rot, s, a = 1) {
  const q = proj(p[0], p[1], p[2]); if (!q) return;
  const r = C.f / q[2] * s; if (r < 0.8) return;
  ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(rot); ctx.globalAlpha = a;
  ctx.beginPath(); ctx.moveTo(0, -r); ctx.quadraticCurveTo(r * 0.38, -r * 0.1, 0, r); ctx.quadraticCurveTo(-r * 0.32, -r * 0.1, 0, -r);
  ctx.fillStyle = '#fbfbff'; ctx.fill(); ctx.strokeStyle = 'rgba(140,144,165,0.9)'; ctx.lineWidth = Math.max(0.5, r * 0.06); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -r * 0.9); ctx.lineTo(0, r * 1.15); ctx.strokeStyle = 'rgba(170,172,190,0.9)'; ctx.lineWidth = Math.max(0.5, r * 0.05); ctx.stroke();
  ctx.restore(); ctx.globalAlpha = 1;
  additive(() => glow(GLOW_W, q[0], q[1], r * 2.2, 0.35 * a));
}
function drawPackage(p, d, a = 1) {
  const s = 0.085;
  drawBox(p[0] - s, p[1] - s * 0.7, p[2] - s, p[0] + s, p[1] + s * 0.7, p[2] + s, [255, 150, 60], { top: 1.25, front: 1, side: 0.8, alpha: a, edge: 'rgba(120,50,10,0.6)' });
  const q = proj(p[0], p[1], p[2]); if (q) additive(() => glow(GLOW_G, q[0], q[1], C.f / q[2] * 0.4, 0.6 * a * (1 - fogK(d) * 0.8)));
}
