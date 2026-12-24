// Start Small — world: the hero's room, the avenue, the city, the wall IMPOSSIBLE and the domino chain
const B = n => 0.058 + 0.30525 * n;          // intro beat grid
const G = n => 29.408 + 0.6105 * n;          // post-drop bar grid
const T_QUIET = 15.62, T_DROP = 28.05, T_BRK = 37.46, T_BRKE = 37.80, T_WHITE = 46.98, T_SUN = 47.54, T_END = 53.0;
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
function hull2(P) {
  const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}

// ---------------------------------------------------------------- the chain
const ND = 38, H0 = 0.08, GR = 1.2, T0 = 27.93, T_LAST = 41.35;
const DOM = [];
let Z_DOOR, Z_WALL, T_HIT;
const WALL_H = 100, WALL_T = 8;
let Y_HIT = 53;
const IVORY = [240, 236, 226], PIP = [16, 16, 20];
const LIGHT = vnrm([0.35, 0.9, 0.45]);
function initChain() {
  let zb = 0;
  for (let i = 0; i < ND; i++) {
    const h = H0 * Math.pow(GR, i), w = h * 0.5, t = h * 0.17, s = h * 0.55;
    DOM.push({ i, h, w, t, s, x: 0, zb, zf: zb - t, pips: [1 + Math.floor(hash(i * 3.1 + 1) * 6), 1 + Math.floor(hash(i * 5.7 + 2) * 6)], T: 0, D: 0, hit: 0 });
    zb = zb - t - s;
  }
  DOM[0].pips = [1, 1]; DOM[ND - 1].pips = [6, 6];
  Z_DOOR = (DOM[17].zf + DOM[18].zb) / 2 + 0.05;
  const L = DOM[ND - 1];
  Z_WALL = L.zf - L.h * 0.62;
  for (let i = 0; i < ND - 1; i++) DOM[i].hit = Math.asin(Math.min(0.97, DOM[i].s / DOM[i].h));
  L.hit = Math.asin((L.zf - Z_WALL) / L.h); Y_HIT = L.h * Math.cos(L.hit);
  // timing: wave slows as dominoes grow (dt ~ sqrt(h)); solve the scale so the last one starts at T_LAST
  const sq = DOM.slice(0, ND - 1).map(d => Math.sqrt(d.h));
  let lo = 0, hi = 2;
  for (let it = 0; it < 50; it++) { const m = (lo + hi) / 2; let s = 0; for (const q of sq) s += Math.max(0.085, m * q); if (T0 + s > T_LAST) hi = m; else lo = m; }
  let T = T0;
  for (let i = 0; i < ND - 1; i++) { DOM[i].T = T; DOM[i].D = Math.max(0.085, lo * sq[i]); T += DOM[i].D; }
  L.T = T; L.D = 3.0; T_HIT = L.T + L.D;
}
const fallCurve = u => 0.3 * u + 0.7 * u * u;
const ANG = new Float64Array(ND);
// angles of every domino at story time tau (last first: each rests on the next)
function chainAngles(tau) {
  const N = ND - 1, L = DOM[N];
  if (tau < L.T) ANG[N] = 0;
  else if (tau < T_HIT) ANG[N] = L.hit * fallCurve(seg(tau, L.T, T_HIT));
  else ANG[N] = L.hit + (84 * DEG - L.hit) * easeIn(seg(tau, T_HIT + 0.3, T_HIT + 1.9));
  for (let i = N - 1; i >= 0; i--) {
    const d = DOM[i], n = DOM[i + 1];
    if (tau < d.T) { ANG[i] = 0; continue; }
    if (tau < d.T + d.D) { ANG[i] = d.hit * fallCurve(seg(tau, d.T, d.T + d.D)); continue; }
    const pn = ANG[i + 1], Xn = d.s + n.t;
    ANG[i] = Math.max(d.hit, pn + Math.asin(clamp((Xn * Math.cos(pn) - n.t) / d.h, -1, 1)));
  }
  return ANG;
}
// box corners for a domino standing on its front-bottom edge (pivot) and tipped forward (-z) by phi
function domFrame(x, y, zf, phi) {
  const c = Math.cos(phi), s = Math.sin(phi);
  return { o: [x, y, zf], u: [0, c, -s], bk: [0, s, c], r: [1, 0, 0] };
}
const fpt = (F, a, b, cc) => [F.o[0] + a * F.r[0] + b * F.u[0] + cc * F.bk[0], F.o[1] + a * F.r[1] + b * F.u[1] + cc * F.bk[1], F.o[2] + a * F.r[2] + b * F.u[2] + cc * F.bk[2]];
function domCorners(F, w, h, t) { const o = []; for (const a of [-w / 2, w / 2]) for (const b of [0, h]) for (const cc of [0, t]) o.push(fpt(F, a, b, cc)); return o; }
function domShadow(F, w, h, t, a = 0.45) {
  const P = domCorners(F, w, h, t).map(p => [p[0] + p[1] * 0.25, p[2] + p[1] * 0.3]);
  const H2 = hull2(P), g = H2.map(q => [q[0], 0.004, q[1]]);
  const grow = Math.max(w, t) * 0.08;
  fillPoly(g, `rgba(0,0,0,${a})`);
  if (grow > 0.002) { const g2 = H2.map(q => [q[0] + Math.sign(q[0] - F.o[0]) * grow, 0.003, q[1] + Math.sign(q[1] - F.o[2]) * grow]); fillPoly(g2, `rgba(0,0,0,${a * 0.35})`); }
}
const PIPXY = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
function drawDomino(F, w, h, t, pips, opt = {}) {
  const col = opt.col || IVORY;
  const faces = [
    [[[-1, 0, 0], [1, 0, 0], [1, 1, 0], [-1, 1, 0]], vscl(F.bk, -1), 'front'],
    [[[1, 0, 1], [-1, 0, 1], [-1, 1, 1], [1, 1, 1]], F.bk, 'back'],
    [[[-1, 1, 0], [1, 1, 0], [1, 1, 1], [-1, 1, 1]], F.u, 'top'],
    [[[-1, 0, 1], [1, 0, 1], [1, 0, 0], [-1, 0, 0]], vscl(F.u, -1), 'bot'],
    [[[1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 1, 0]], F.r, 'side'],
    [[[-1, 0, 1], [-1, 0, 0], [-1, 1, 0], [-1, 1, 1]], vscl(F.r, -1), 'side'],
  ];
  const cen = fpt(F, 0, h / 2, t / 2), d = dist3(cen[0], cen[1], cen[2]);
  const fk = opt.noFog ? 0 : fogK(d);
  for (const [q, n, kind] of faces) {
    const pts = q.map(([a, b, cc]) => fpt(F, a * w / 2, b * h, cc * t));
    const fc = [(pts[0][0] + pts[2][0]) / 2, (pts[0][1] + pts[2][1]) / 2, (pts[0][2] + pts[2][2]) / 2];
    if (vdot(n, [C.x - fc[0], C.y - fc[1], C.z - fc[2]]) <= 0) continue;
    const lit = 0.5 + 0.42 * Math.max(0, vdot(n, LIGHT)) + (opt.rim || 0) * Math.max(0, -vdot(n, LIGHT));
    let c = vscl(col, lit);
    if (opt.warm) c = mix(c, [255, 190, 120], opt.warm * 0.35);
    const s = clipPoly(pts); if (s.length < 3) continue;
    pathPoly(s); ctx.fillStyle = rgb(mix(c, FOG.col, fk)); ctx.fill();
    const sc = C.f / Math.max(0.1, d);
    ctx.strokeStyle = rgba(mix([96, 92, 86], FOG.col, fk), 0.9); ctx.lineWidth = Math.max(0.5, Math.min(3, sc * h * 0.012)); ctx.lineJoin = 'round'; ctx.stroke();
    if ((kind === 'front' || kind === 'back') && sc * w > 6) {
      const cc = kind === 'front' ? -0.001 * t : t * 1.001;
      // divider
      const a0 = fpt(F, -w * 0.4, h / 2, cc), a1 = fpt(F, w * 0.4, h / 2, cc);
      line3(a0, a1, rgba(mix(PIP, FOG.col, fk), 0.85), Math.max(0.6, sc * h * 0.012));
      const r = w * 0.085, g = w * 0.26, pr = sc * r;
      if (pr < 0.5) continue;
      ctx.fillStyle = rgb(mix(PIP, FOG.col, fk));
      [pips[0], pips[1]].forEach((pv, half) => {
        const bc = h * (half ? 0.75 : 0.25);
        for (const [px, py] of PIPXY[pv]) {
          const ca = px * g, cb = bc + py * g;
          if (pr < 2.2) { const p = proj(...fpt(F, ca, cb, cc)); if (p) { ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(0.6, pr * 0.8), 0, Math.PI * 2); ctx.fill(); } continue; }
          const N = pr > 12 ? 14 : 9, poly = [];
          for (let k = 0; k < N; k++) { const an = k / N * Math.PI * 2; poly.push(fpt(F, ca + Math.cos(an) * r, cb + Math.sin(an) * r, cc)); }
          const sp = clipPoly(poly); if (sp.length > 2) { pathPoly(sp); ctx.fill(); }
        }
      });
    }
  }
}
function chainDomFrame(i, phi) { const d = DOM[i]; return domFrame(d.x, 0, d.zf, phi); }

// ---------------------------------------------------------------- the room + house
const RX = 2.2, RH = 2.8;
let ZB_ROOM;   // inner back wall
const DOOR = { x0: -0.8, x1: 0.8, y1: 2.25 };
const WIN = { z0: -3.4, z1: -2.0, y0: 1.0, y1: 2.0 };
function inRoom() { return C.x > -RX && C.x < RX && C.y < RH && C.y > 0 && C.z < ZB_ROOM && C.z > Z_DOOR; }
function planeHole(outer, holes) {
  // fill a quad with rectangular holes (all as 3D quads) using evenodd
  const s = clipPoly(outer); if (s.length < 3) return false;
  ctx.beginPath(); ctx.moveTo(s[0][0], s[0][1]); for (let i = 1; i < s.length; i++) ctx.lineTo(s[i][0], s[i][1]); ctx.closePath();
  for (const h of holes) { const q = clipPoly(h); if (q.length < 3) continue; ctx.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) ctx.lineTo(q[i][0], q[i][1]); ctx.closePath(); }
  return true;
}
let LAMP = 1;
function drawRoomInterior(lampK = 1, opt = {}) {
  const zb = ZB_ROOM, zf = Z_DOOR + 0.125, lamp = [0.6, 2.35, -2.6];
  const lit = (base, p, k = 1) => { const dd = Math.hypot(p[0] - lamp[0], p[1] - lamp[1], p[2] - lamp[2]); const a = lampK * clamp(1.6 / (0.6 + dd * dd * 0.18)); return mix(vscl(base, 0.35), vscl(base, 1.05), clamp(a * k)); };
  // ceiling
  fillPoly([[-RX, RH, zb], [RX, RH, zb], [RX, RH, zf], [-RX, RH, zf]], rgb(lit([70, 66, 64], [0, RH, -3])));
  // floor + planks
  const fl = fillPoly([[-RX, 0, zb], [RX, 0, zb], [RX, 0, zf], [-RX, 0, zf]], rgb(lit([120, 86, 58], [0.3, 0, -2.5])));
  if (fl) {
    ctx.save(); pathPoly(fl); ctx.clip();
    const cp = proj(lamp[0], 0, lamp[2]);
    if (cp) { const r = C.f / cp[2] * 3.2; const g = ctx.createRadialGradient(cp[0], cp[1], 0, cp[0], cp[1], r); g.addColorStop(0, `rgba(255,200,140,${0.28 * lampK})`); g.addColorStop(1, 'rgba(255,200,140,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    ctx.strokeStyle = 'rgba(40,24,14,0.5)'; ctx.lineWidth = 1;
    for (let x = -RX + 0.19; x < RX; x += 0.19) line3([x, 0.001, zb], [x, 0.001, zf], 'rgba(50,30,18,0.45)', Math.max(0.5, 0.6));
    ctx.restore();
  }
  // back wall
  fillPoly([[-RX, 0, zb], [RX, 0, zb], [RX, RH, zb], [-RX, RH, zb]], rgb(lit([92, 96, 108], [0, 1.4, zb])));
  // side walls (left has a window)
  fillPoly([[RX, 0, zb], [RX, 0, zf], [RX, RH, zf], [RX, RH, zb]], rgb(lit([84, 88, 100], [RX, 1.4, -3])));
  if (planeHole([[-RX, 0, zf], [-RX, 0, zb], [-RX, RH, zb], [-RX, RH, zf]], [[[-RX, WIN.y0, WIN.z1], [-RX, WIN.y0, WIN.z0], [-RX, WIN.y1, WIN.z0], [-RX, WIN.y1, WIN.z1]]])) { ctx.fillStyle = rgb(lit([84, 88, 100], [-RX, 1.4, -3])); ctx.fill('evenodd'); }
  // window: night sky + frame
  const wq = [[-RX - 0.01, WIN.y0, WIN.z1], [-RX - 0.01, WIN.y0, WIN.z0], [-RX - 0.01, WIN.y1, WIN.z0], [-RX - 0.01, WIN.y1, WIN.z1]];
  const ws = clipPoly(wq);
  if (ws.length > 2) { pathPoly(ws); const g = ctx.createLinearGradient(0, Math.min(...ws.map(q => q[1])), 0, Math.max(...ws.map(q => q[1]))); g.addColorStop(0, opt.winCol || '#1c2a52'); g.addColorStop(1, opt.winCol2 || '#3a4f86'); ctx.fillStyle = g; ctx.fill(); }
  line3([-RX, (WIN.y0 + WIN.y1) / 2, WIN.z0], [-RX, (WIN.y0 + WIN.y1) / 2, WIN.z1], '#2a2622', 2); line3([-RX, WIN.y0, (WIN.z0 + WIN.z1) / 2], [-RX, WIN.y1, (WIN.z0 + WIN.z1) / 2], '#2a2622', 2);
  // front wall with door
  if (planeHole([[RX, 0, zf], [-RX, 0, zf], [-RX, RH, zf], [RX, RH, zf]], [[[DOOR.x1, 0, zf], [DOOR.x0, 0, zf], [DOOR.x0, DOOR.y1, zf], [DOOR.x1, DOOR.y1, zf]]])) { ctx.fillStyle = rgb(lit([88, 92, 104], [0, 1.4, zf])); ctx.fill('evenodd'); }
  // skirting
  for (const [a, b] of [[[-RX, 0.08, zb], [RX, 0.08, zb]], [[RX, 0.08, zb], [RX, 0.08, zf]], [[-RX, 0.08, zb], [-RX, 0.08, zf]]]) line3(a, b, 'rgba(30,28,30,0.6)', 2);
  // lamp
  const lp = proj(lamp[0], lamp[1], lamp[2]), wp = proj(lamp[0], RH, lamp[2]);
  if (lp && wp) { ctx.strokeStyle = '#1a1a1e'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(wp[0], wp[1]); ctx.lineTo(lp[0], lp[1]); ctx.stroke(); ctx.beginPath(); ctx.arc(lp[0], lp[1], Math.max(1, C.f / lp[2] * 0.05), 0, Math.PI * 2); ctx.fillStyle = `rgba(255,236,200,${0.4 + 0.6 * lampK})`; ctx.fill(); additive(() => { glow(GLOW_WARM, lp[0], lp[1], C.f / lp[2] * 1.4, 0.55 * lampK); }); }
}
function drawHouseExterior() {
  const x0 = -2.45, x1 = 2.45, zf = Z_DOOR - 0.125, zb = ZB_ROOM + 0.25, y1 = 3.1;
  // front facade with door hole (camera in front)
  if (C.z < zf && planeHole([[x0, 0, zf], [x1, 0, zf], [x1, y1, zf], [x0, y1, zf]], [[[DOOR.x0, 0, zf], [DOOR.x1, 0, zf], [DOOR.x1, DOOR.y1, zf], [DOOR.x0, DOOR.y1, zf]]])) {
    const d = dist3(0, 1.5, zf); ctx.fillStyle = rgb(fogC([70, 66, 70], d)); ctx.fill('evenodd');
    // door frame + porch light
    poly3([[DOOR.x0, 0, zf - 0.01], [DOOR.x0, DOOR.y1, zf - 0.01], [DOOR.x1, DOOR.y1, zf - 0.01], [DOOR.x1, 0, zf - 0.01]], rgb(fogC([30, 26, 24], d)), Math.max(1, C.f / d * 0.06));
    const pl = proj(1.15, 2.45, zf - 0.08); if (pl) additive(() => glow(GLOW_WARM, pl[0], pl[1], C.f / pl[2] * 1.3, 0.7));
  }
  if (C.y > y1) fillPoly([[x0, y1, zf], [x1, y1, zf], [x1, y1, zb], [x0, y1, zb]], rgb(fogC([40, 38, 44], dist3(0, y1, -3))));
  // roof edge
  drawBox(x0 - 0.15, y1, zf - 0.15, x1 + 0.15, y1 + 0.25, zb, [52, 48, 52], { top: 1.1, front: 0.9, side: 0.7 });
}
function drawHouseItem(t, tau, drawInside) {
  // interior seen through the door
  if (C.z < Z_DOOR) {
    ctx.save();
    const zf = Z_DOOR - 0.125, hole = clipPoly([[DOOR.x0, 0, zf], [DOOR.x1, 0, zf], [DOOR.x1, DOOR.y1, zf], [DOOR.x0, DOOR.y1, zf]]);
    if (hole.length > 2) { pathPoly(hole); ctx.clip(); drawRoomInterior(LAMP); drawInside(); }
    ctx.restore();
  }
  drawHouseExterior();
}

// ---------------------------------------------------------------- city
const BLD = [], LIGHTS = [], STARS = [];
const curbX = z => z > -62 ? 10 : 23;
const PLAZA_Z = -150;
function initCity() {
  for (const sd of [-1, 1]) {
    // row houses next to the hero's house
    let x = 2.45;
    while (x < 12) { const w = 3.5 + hash(x * 7 + sd) * 3; BLD.push({ x0: sd > 0 ? x : -x - w, x1: sd > 0 ? x + w : -x, z0: Z_DOOR - 0.125, z1: ZB_ROOM + 3 + hash(x) * 4, y1: 5 + hash(x * 3 + sd) * 5, col: [44, 44, 54], lowWin: 1 }); x += w; }
    let z = ZB_ROOM + 18;
    while (z > PLAZA_Z) {
      const near = z > -62, w = near ? 9 + hash(z * 1.3 + sd) * 10 : 14 + hash(z * 1.7 + sd) * 18;
      const xi = near ? 12 : 26, dep = 14 + hash(z * 2.1 + sd) * 18;
      const hgt = near ? 10 + hash(z * 0.7 + sd) * 22 : 26 + hash(z * 0.9 + sd) * 50;
      const z1 = z, z0 = Math.max(PLAZA_Z, z - w);
      BLD.push({ x0: sd > 0 ? xi : -xi - dep, x1: sd > 0 ? xi + dep : -xi, z0, z1, y1: hgt, col: mix([30, 32, 44], [40, 40, 52], hash(z + sd)) });
      z = z0 - (2.5 + hash(z * 3.3 + sd) * 4);
    }
    for (let z2 = Z_DOOR - 8; z2 > PLAZA_Z; z2 -= 22) LIGHTS.push([sd * (curbX(z2) + 0.6), z2]);
    // towers framing the plaza
    let z3 = PLAZA_Z - 6;
    while (z3 > Z_WALL - 10) { const w = 16 + hash(z3 * 1.9 + sd) * 14; const x0 = 118 + hash(z3 * 2.7 + sd) * 10; BLD.push({ x0: sd > 0 ? x0 : -x0 - 26, x1: sd > 0 ? x0 + 26 : -x0, z0: z3 - w, z1: z3, y1: 70 + hash(z3 * 3.1 + sd) * 90, col: mix([30, 32, 44], [40, 40, 52], hash(z3 + sd)) }); z3 -= w + 5; }
  }
  for (let i = 0; i < 160; i++) { const a = hash(i * 1.37) * Math.PI * 2, e = 0.05 + hash(i * 2.11) * 0.9; STARS.push([Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e), 0.3 + hash(i * 3.3) * 0.7]); }
}
function drawSky(opt = {}) {
  const hz = horizonY();
  const g = ctx.createLinearGradient(0, hz - 1300, 0, hz + 40);
  g.addColorStop(0, '#05060d'); g.addColorStop(0.55, '#0c1226'); g.addColorStop(0.9, '#1c2440'); g.addColorStop(1, '#2a3050');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (const [x, y, z, b] of STARS) { const p = proj(C.x + x * 500, C.y + y * 500, C.z + z * 500); if (!p) continue; ctx.fillStyle = `rgba(220,228,255,${b * 0.8})`; ctx.fillRect(p[0], p[1], 1.4, 1.4); }
  const m = proj(C.x - 220, C.y + 190, C.z - 420);
  if (m) { additive(() => glow(GLOW_BLUE, m[0], m[1], 110, 0.45)); ctx.beginPath(); ctx.arc(m[0], m[1], 15, 0, Math.PI * 2); ctx.fillStyle = '#e8ecf8'; ctx.fill(); ctx.beginPath(); ctx.arc(m[0] + 5, m[1] - 3, 13, 0, Math.PI * 2); ctx.fillStyle = 'rgba(200,206,224,0.25)'; ctx.fill(); }
}
function drawGround() {
  const zN = ZB_ROOM + 40, zF = Z_WALL - 300;
  fillPoly([[-400, 0, zN], [400, 0, zN], [400, 0, zF], [-400, 0, zF]], rgb(FOG.col.map((v, i) => v * 0.55 + [16, 17, 24][i] * 0.45)));
  const road = [[-10, 0, Z_DOOR], [10, 0, Z_DOOR], [10, 0, -62], [23, 0, -62], [23, 0, PLAZA_Z], [110, 0, PLAZA_Z], [110, 0, Z_WALL], [-110, 0, Z_WALL], [-110, 0, PLAZA_Z], [-23, 0, PLAZA_Z], [-23, 0, -62], [-10, 0, -62]];
  const s = clipPoly(road);
  if (s.length > 2) { pathPoly(s); const g = ctx.createLinearGradient(0, horizonY(), 0, H); g.addColorStop(0, rgb(mix([26, 28, 38], FOG.col, 0.7))); g.addColorStop(1, '#1a1c26'); ctx.fillStyle = g; ctx.fill(); }
  // curbs + lane dashes
  for (const sd of [-1, 1]) { const c = [[sd * 10, 0.01, Z_DOOR], [sd * 10, 0.01, -62], [sd * 23, 0.01, -62], [sd * 23, 0.01, PLAZA_Z], [sd * 110, 0.01, PLAZA_Z]]; for (let i = 0; i < 4; i++) line3(c[i], c[i + 1], 'rgba(120,124,140,0.5)', 1.5); }
  // plaza tiles
  for (let x = -100; x <= 100; x += 20) line3([x, 0.01, PLAZA_Z], [x, 0.01, Z_WALL], 'rgba(90,94,110,0.25)', 1);
  for (let z = PLAZA_Z - 20; z > Z_WALL; z -= 20) line3([-110, 0.01, z], [110, 0.01, z], 'rgba(90,94,110,0.25)', 1);
  for (let z = Z_DOOR - 3; z > PLAZA_Z; z -= 9) { const x = z > -62 ? 5 : 12; for (const sd of [-1, 1]) { const a = [sd * x, 0.01, z], b = [sd * x, 0.01, z - 4]; const pa = proj(...a), pb = proj(...b); if (pa && pb) { ctx.strokeStyle = rgba(mix([180, 170, 120], FOG.col, fogK(pa[2])), 0.5); ctx.lineWidth = Math.max(0.6, C.f / pa[2] * 0.15); ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]); ctx.stroke(); } } }
  // light pools
  additive(() => { for (const [x, z] of LIGHTS) { const p = proj(x - Math.sign(x) * 2.5, 0, z); if (!p) continue; const r = C.f / p[2] * 9; const el = Math.max(0.15, Math.min(1, (C.y) / Math.max(1, p[2]) * 1.2)); ctx.globalAlpha = 0.22 * (1 - fogK(p[2])); ctx.drawImage(GLOW_WARM, p[0] - r, p[1] - r * el, r * 2, r * 2 * el); ctx.globalAlpha = 1; } });
}
function drawStreetLights() {
  for (const [x, z] of LIGHTS) {
    const d = dist3(x, 4, z); if (d > 260) continue;
    const top = [x, 8, z], arm = [x - Math.sign(x) * 2.2, 8, z];
    line3([x, 0, z], top, rgb(fogC([20, 20, 26], d)), Math.max(0.6, C.f / d * 0.18));
    line3(top, arm, rgb(fogC([20, 20, 26], d)), Math.max(0.6, C.f / d * 0.12));
    const p = proj(...arm); if (p) additive(() => { glow(GLOW_WARM, p[0], p[1], C.f / p[2] * 2.2, 0.7 * (1 - fogK(d) * 0.8)); glow(GLOW_W, p[0], p[1], C.f / p[2] * 0.4, 0.8 * (1 - fogK(d) * 0.8)); });
  }
}
function bldDist(b) { const x = clamp(C.x, b.x0, b.x1), y = clamp(C.y, 0, b.y1), z = clamp(C.z, b.z0, b.z1); return Math.hypot(x - C.x, y - C.y, z - C.z); }
function drawBuilding(b) {
  const d = bldDist(b);
  drawBox(b.x0, 0, b.z0, b.x1, b.y1, b.z1, b.col, { top: 0.9, front: 0.85, side: 0.7, back: 0.75 });
  // lit windows on faces that look at the camera
  const faces = [];
  if (C.x > b.x1) faces.push(['x', b.x1, b.z1, b.z0, 1]);
  if (C.x < b.x0) faces.push(['x', b.x0, b.z0, b.z1, -1]);
  if (C.z < b.z0) faces.push(['z', b.z0, b.x0, b.x1, -1]);
  if (C.z > b.z1) faces.push(['z', b.z1, b.x1, b.x0, 1]);
  const fk = fogK(d);
  for (const [ax, v, a0, a1, sg] of faces) {
    const span = Math.abs(a1 - a0), nc = Math.max(1, Math.floor(span / 3.4)), nr = Math.max(1, Math.floor((b.y1 - (b.lowWin ? 1 : 3)) / 3.4));
    const sc = C.f / Math.max(1, d); if (sc * 1.2 < 0.8) continue;
    for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) {
      const hsh = hash(b.x0 * 3.1 + b.z0 * 1.7 + r * 13.3 + c * 7.1 + (ax === 'x' ? 0 : 50));
      if (hsh < 0.58) continue;
      const u = lerp(a0, a1, (c + 0.5) / nc), y = (b.lowWin ? 1.1 : 3) + r * 3.4 + 0.6;
      const wc = hsh > 0.86 ? [170, 196, 255] : [255, 196, 120];
      const hw = 0.7, hh = 0.85, o = sg * 0.02;
      const q = ax === 'x' ? [[v + o, y - hh, u - hw], [v + o, y - hh, u + hw], [v + o, y + hh, u + hw], [v + o, y + hh, u - hw]] : [[u - hw, y - hh, v + o], [u + hw, y - hh, v + o], [u + hw, y + hh, v + o], [u - hw, y + hh, v + o]];
      const s = clipPoly(q); if (s.length < 3) continue;
      pathPoly(s); ctx.fillStyle = rgba(mix(wc, FOG.col, fk * 0.85), 0.85); ctx.fill();
    }
  }
}

// ---------------------------------------------------------------- the wall IMPOSSIBLE
let WALL_TEX = null;
const CHUNKS = [];
function initWall() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 420; const g = c.getContext('2d');
  g.font = '380px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#c8202a'; g.fillText('IMPOSSIBLE', 1024, 220);
  // grunge: knock out speckles
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 2600; i++) { const x = hash(i * 1.1) * 2048, y = hash(i * 2.3) * 420, r = 1 + hash(i * 3.7) * 7; g.globalAlpha = 0.25 + hash(i * 4.1) * 0.6; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  for (let i = 0; i < 40; i++) { const x = hash(i * 9.1) * 2048; g.globalAlpha = 0.5; g.fillRect(x, 0, 2 + hash(i) * 4, 420 * hash(i * 2.2)); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  WALL_TEX = c;
  // central breakable chunks: 6 x 4 grid over x[-36,36], y[0,WALL_H]
  const NY = 8, CH = WALL_H / NY;
  for (let ix = 0; ix < 6; ix++) for (let iy = 0; iy < NY; iy++) {
    const x0 = -36 + ix * 12, y0 = iy * CH;
    const cx = x0 + 6, cy = y0 + CH / 2, dd = Math.hypot(cx, (cy - 53) * 0.8);
    const near = Math.max(0, 1 - dd / 50);
    CHUNKS.push({ x0, x1: x0 + 12, y0, y1: y0 + CH, dd, vx: cx / (dd + 1) * (4 + hash(ix * 7 + iy) * 6), vy: (cy - 53) / (dd + 1) * 6 + hash(ix + iy * 5) * 3, vz: -(6 + 16 * near + hash(ix * 3 + iy) * 6), spin: (hash(ix * 5 + iy * 9) - 0.5) * 2, t0: dd * 0.01 + hash(ix * 11 + iy * 3) * 0.06, live: true });
  }
}
function chunkOff(ch, tau) {
  if (!ch.live || tau < T_HIT + 0.25 + ch.t0) return [0, 0, 0];
  const dt = tau - (T_HIT + 0.25 + ch.t0);
  return [ch.vx * dt, Math.max(-ch.y0, ch.vy * dt - 9 * dt * dt), ch.vz * dt];
}
function wallText(off, clipPts, cx = 0) {
  const tw = 88, th = tw * 420 / 2048, y0 = 71, x0 = cx - tw / 2, zf = Z_WALL + 0.02;
  const P = (x, y) => proj(x + off[0], y + off[1], zf + off[2]);
  const a = P(x0 + tw, y0 + th), b = P(x0, y0 + th), c = P(x0 + tw, y0);
  if (!a || !b || !c) return;
  ctx.save();
  if (clipPts) { const s = clipPoly(clipPts); if (s.length < 3) { ctx.restore(); return; } pathPoly(s); ctx.clip(); }
  const fk = fogK(a[2]);
  ctx.globalAlpha = 1 - fk * 0.7;
  ctx.setTransform(1.5 * (b[0] - a[0]) / WALL_TEX.width, 1.5 * (b[1] - a[1]) / WALL_TEX.width, 1.5 * (c[0] - a[0]) / WALL_TEX.height, 1.5 * (c[1] - a[1]) / WALL_TEX.height, 1.5 * a[0], 1.5 * a[1]);
  ctx.drawImage(WALL_TEX, 0, 0);
  ctx.restore();
  ctx.globalAlpha = 1;
}
function drawWall(tau) {
  const zf = Z_WALL, zb = Z_WALL - WALL_T, col = [70, 72, 82];
  const opt = { top: 1.0, front: 0.95, side: 0.7 };
  const broken = tau > T_HIT;
  // light beyond the wall (seen through the breach)
  if (broken) {
    const k = seg(tau, T_HIT, T_HIT + 1.2);
    const q = clipPoly([[-37, 0, zb + 0.5], [37, 0, zb + 0.5], [37, WALL_H, zb + 0.5], [-37, WALL_H, zb + 0.5]]);
    if (q.length > 2) { pathPoly(q); ctx.fillStyle = `rgba(255,236,190,${0.6 + 0.4 * k})`; ctx.fill(); }
  }
  drawBox(-110, 0, zb, -36, WALL_H, zf, col, opt);
  drawBox(36, 0, zb, 110, WALL_H, zf, col, opt);
  const order = CHUNKS.slice().sort((a, b) => dist3(b.x0 + 6, b.y0, zf) - dist3(a.x0 + 6, a.y0, zf));
  for (const ch of order) {
    const o = chunkOff(ch, tau);
    if (o[1] <= -ch.y0 && tau > T_HIT + 4) continue;
    drawBox(ch.x0 + o[0] + 0.05, ch.y0 + o[1], zb + o[2], ch.x1 + o[0] - 0.05, ch.y1 + o[1], zf + o[2], col, opt);
    if (C.z > zf + o[2]) wallText(o, [[ch.x0 + o[0], ch.y0 + o[1], zf + o[2] + 0.03], [ch.x1 + o[0], ch.y0 + o[1], zf + o[2] + 0.03], [ch.x1 + o[0], ch.y1 + o[1], zf + o[2] + 0.03], [ch.x0 + o[0], ch.y1 + o[1], zf + o[2] + 0.03]]);
  }
  // cracks glowing just after impact
  if (tau > T_HIT - 0.05 && tau < T_HIT + 1.4) {
    const k = seg(tau, T_HIT - 0.05, T_HIT + 0.25), fade = 1 - seg(tau, T_HIT + 0.6, T_HIT + 1.4);
    additive(() => {
      for (let i = 0; i < 14; i++) {
        let p = [(hash(i * 3.3) - 0.5) * 10, Y_HIT, zf + 0.1], ang = i / 14 * Math.PI * 2 + (hash(i * 5.1) - 0.5) * 0.6;
        ctx.beginPath(); let q = proj(...p); if (!q) continue; ctx.moveTo(q[0], q[1]);
        const L = 46 * k;
        for (let s = 0; s < 8; s++) { ang += (hash(i * 7 + s) - 0.5) * 0.9; p = [p[0] + Math.cos(ang) * L / 8, Math.max(0, p[1] + Math.sin(ang) * L / 8), p[2]]; q = proj(...p); if (q) ctx.lineTo(q[0], q[1]); }
        ctx.strokeStyle = `rgba(255,220,150,${0.9 * fade})`; ctx.lineWidth = 3; ctx.stroke();
        ctx.strokeStyle = `rgba(255,255,240,${0.9 * fade})`; ctx.lineWidth = 1.2; ctx.stroke();
      }
    });
  }
  // flood lights at the base
  if (!broken) additive(() => { for (let x = -90; x <= 90; x += 30) { const p = proj(x, 0.5, zf + 3); if (p) glow(GLOW_WARM, p[0], p[1], C.f / p[2] * 9, 0.18); } const q = proj(0, 80, zf + 1); if (q) glow(GLOW_R, q[0], q[1], C.f / q[2] * 46, 0.22); });
}
// dust puffs
let DUST = null;
function initDust() {
  DUST = document.createElement('canvas'); DUST.width = DUST.height = 64; const g = DUST.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(150,150,165,0.55)'); gr.addColorStop(0.6, 'rgba(120,120,135,0.25)'); gr.addColorStop(1, 'rgba(110,110,125,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
}
function drawDustAt(p, r, a) { const q = proj(p[0], p[1], p[2]); if (!q) return; const s = C.f / q[2] * r; if (s < 2) return; ctx.globalAlpha = clamp(a) * (1 - fogK(q[2]) * 0.6); ctx.drawImage(DUST, q[0] - s, q[1] - s, s * 2, s * 2); ctx.globalAlpha = 1; }

// ---------------------------------------------------------------- people
const HERO_COL = [255, 128, 40], HERO_OUT = [70, 26, 4];
const LG_COL = [118, 36, 40];
const FILMP = P(Object.assign({}, STAND, { neck: 8 }));
// a spectator spec: mode 'film' (phone up), 'laugh', 'look' (watching up at T)
function spectator(s, t, o = {}) {
  const sc = s.scale || 1;
  let h = s.h;
  if (o.T) { let hw = Math.atan2(o.T[2] - s.z, o.T[0] - s.x) / DEG; while (hw - h > 180) hw -= 360; while (hw - h < -180) hw += 360; h = lerp(h, hw, o.w ?? 1); }
  const hr = h * DEG, fx = Math.cos(hr), fz = Math.sin(hr), rx = -fz, rz = fx;
  const sp = { x: s.x, y: 0, z: s.z, h, col: s.col || WORKER, scale: sc, noLod: 1, keepNear: s.keepNear };
  const jig = 0.006 * Math.sin(t * 6 + s.ph);
  const mode = o.mode || 'film';
  let phone = null;
  if (mode === 'laugh') {
    const k = Math.sin(t * 15 + s.ph), k2 = Math.abs(Math.sin(t * 7.5 + s.ph));
    sp.pose = P(Object.assign({}, STAND, { lean: -10 - 14 * k2, neck: -26 - 10 * k, rsa: 82, rea: 4, rab: 4, lsa: 30, lea: 95, lab: 18, dy: 0.03 * k2 }));
    phone = [s.x + fx * 0.25 * sc - rx * 0.2 * sc, 1.05 * sc, s.z + fz * 0.25 * sc - rz * 0.2 * sc];
    sp.ik = { L: phone, poleL: [-rx, -1, -rz] };
  } else {
    const up = o.up || 0;     // 0 filming at eye level, 1 lowered and looking up
    const ph = L3([s.x + fx * 0.3 * sc, 1.43 * sc + jig, s.z + fz * 0.3 * sc], [s.x + fx * 0.2 * sc, 0.95 * sc, s.z + fz * 0.2 * sc], up);
    phone = ph;
    sp.pose = P(Object.assign({}, FILMP, { neck: lerp(6, o.neckUp ?? -38, up), lean: -5 * up }));
    sp.ik = { R: [ph[0] + rx * 0.04 * sc, ph[1], ph[2] + rz * 0.04 * sc], L: [ph[0] - rx * 0.04 * sc, ph[1], ph[2] - rz * 0.04 * sc], poleR: [rx * 0.7, -1, rz * 0.7], poleL: [-rx * 0.7, -1, -rz * 0.7] };
  }
  sp.phone = phone ? { p: phone, a: o.phoneA ?? 1, fx, fz } : null;
  return sp;
}
function drawPhoneOf(F, sp) {
  if (!sp.phone) return;
  const p = sp.phone.p, q = proj(p[0], p[1], p[2]); if (!q) return;
  const sc = C.f / q[2], fk = fogK(q[2]), a = sp.phone.a * (1 - fk * 0.6);
  if (sc * 0.1 > 2) {
    ctx.save(); ctx.translate(q[0], q[1]);
    ctx.fillStyle = rgba([18, 18, 24], 1 - fk); ctx.fillRect(-sc * 0.04, -sc * 0.07, sc * 0.08, sc * 0.14);
    ctx.fillStyle = rgba([190, 210, 255], a); ctx.fillRect(-sc * 0.033, -sc * 0.062, sc * 0.066, sc * 0.124);
    ctx.restore();
  }
  additive(() => { glow(GLOW_BLUE, q[0], q[1], sc * 0.22, 0.6 * a); glow(GLOW_BLUE, F.SJ[6], F.SJ[7], F.scale * 0.35, 0.35 * a); });
}
function drawFinger(F) {
  const J = F.WJ, e = [J[39], J[40], J[41]], hnd = [J[42], J[43], J[44]], dir = vnrm(F.a.ik.fingerAt ? vsub(F.a.ik.fingerAt, hnd) : vsub(hnd, e)), tip = vadd(hnd, vscl(dir, 0.075));
  const a = proj(...hnd), b = proj(...tip); if (!a || !b) return;
  const sc = C.f / a[2], col = figColors(F);
  ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
  ctx.strokeStyle = rgb(col.out); ctx.lineWidth = sc * 0.026 + 2 * Math.max(0.8, Math.min(4.5, F.scale * 0.024)); ctx.stroke();
  ctx.strokeStyle = rgb(col.body); ctx.lineWidth = sc * 0.026; ctx.stroke();
  return tip;
}
