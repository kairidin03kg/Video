// No Risk No Freedom — the tower: employees / management / CEO (cutaway at z = 0)
const B = n => 0.058 + 0.30525 * n;          // intro beat grid
const G = n => 29.408 + 0.6105 * n;          // post-drop bar grid
const T_PAY = 15.62, T_LAND = 28.05, T_BRK = 37.46, T_BRKE = 37.80, T_WHITE = 46.98, T_FIELD = 47.54, T_END = 53.0;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
function lookK(t, t0, t1, p0, p1, q0, q1, f0, f1, e = ease) { const k = e(seg(t, t0, t1)); const p = L3(p0, p1, k), q = L3(q0, q1, k); return look(p[0], p[1], p[2], q[0], q[1], q[2], lerp(f0, f1, k)); }
function shake(t, t0, amp, dur = 0.45) {
  const k = (t - t0) / dur; if (k < 0 || k > 1) return [0, 0, 0];
  const a = amp * Math.pow(1 - k, 2);
  return [a * Math.sin(t * 71), a * Math.sin(t * 57 + 1), a * Math.sin(t * 43 + 2)];
}
// integral of a piecewise-linear speed curve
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
const FL = [{ y0: 0, y1: 4.4 }, { y0: 5.2, y1: 9.0 }, { y0: 9.8, y1: 14.2 }];
const SLABS = [[4.4, 5.2], [9.0, 9.8], [14.2, 15.6]];
const TREV = 1.221;
const MC = [];
let HERO_M = null;
const K_WORK = [[-1, 1], [T_PAY - 0.12, 1], [T_PAY, 0], [17.35, 0], [17.7, 1], [99, 1]];
const K_HERO = [[-1, 1], [T_PAY - 0.12, 1], [T_PAY, 0], [17.35, 0], [17.7, 1], [19.45, 1], [19.95, 0], [99, 0]];
const MOUND = [];
function initTower() {
  for (let j = 0; j < 14; j++) for (let i = 0; i < 15; i++) {
    const m = { i, j, x: (i - 7) * 1.7, z: 1.0 + j * 1.9, ph: hash(i * 7.3 + j * 13.1), id: j * 15 + i };
    m.hero = i === 7 && j === 0; if (m.hero) HERO_M = m;
    MC.push(m);
  }
  for (let k = 0; k < 520; k++) {
    const u = hash(k * 3.1) * 2 - 1, v = hash(k * 5.7 + 1);
    if (v > 1 - Math.pow(Math.abs(u), 1.4)) continue;
    MOUND.push({ u, v, r: 0.045 + hash(k * 1.3) * 0.03, s: hash(k * 9.1), rot: hash(k * 2.2) * 3 });
  }
}
const crankAng = (m, t) => 2 * Math.PI * (integ(m.hero ? K_HERO : K_WORK, t) / TREV + m.ph);
function handleAt(m, th) { return [m.x - 0.22 + 0.15 * Math.cos(th), 1.05 + 0.15 * Math.sin(th), m.z - 0.09]; }
function workerAt(m, t) {
  const th = crankAng(m, t), c = Math.cos(th), s = Math.sin(th);
  const hp = handleAt(m, th);
  const pose = P({ lean: 26 - 7 * c, neck: 14, lt: 26, lk: 10, rt: -16, rk: 16 + 4 * s, lsa: 70, rsa: 70, lea: 30, rea: 30 });
  return { x: m.x + 0.36 + 0.04 * c, z: m.z - 0.17, h: 180, pose, col: WORKER, id: m.id,
    ik: { R: [hp[0], hp[1], hp[2] - 0.03], L: [hp[0], hp[1] + 0.01, hp[2] + 0.06], poleR: [0.7, -0.6, -0.8], poleL: [0.7, -0.6, 0.6] },
    coinR: t > T_PAY ? clamp((t - T_PAY) / 0.1) : 0 };
}

// ---------------------------------------------------------------- coin flows along paths
function mkPath(pts) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2])); return { pts, L, len: L[L.length - 1] }; }
function pathAt(P_, s) {
  const { pts, L } = P_; if (s <= 0) return pts[0];
  for (let i = 1; i < pts.length; i++) if (s <= L[i]) { const k = (s - L[i - 1]) / (L[i] - L[i - 1]); return L3(pts[i - 1], pts[i], k); }
  return pts[pts.length - 1];
}
function arcPts(a, b, h, n = 18) { // half-ellipse arch from a to b (x-y plane), peak height h above max(a,b)
  const out = []; const top = Math.max(a[1], b[1]) + h;
  for (let i = 0; i <= n; i++) { const k = i / n, ang = Math.PI * k; out.push([lerp(a[0], b[0], (1 - Math.cos(ang)) / 2), lerp(a[1], b[1], k) + (top - lerp(a[1], b[1], k)) * Math.sin(ang), lerp(a[2], b[2], k)]); }
  return out;
}
function flowCoins(P_, t, v, sp, off, on, r, opt = {}) {
  const dt = sp / v, n0 = Math.ceil((t - P_.len / v - off) / dt), n1 = Math.floor((t - off) / dt);
  for (let n = n0; n <= n1; n++) {
    const ts = off + n * dt; if (on && !on(ts)) continue;
    const s = (t - ts) * v; const p = pathAt(P_, s);
    drawCoin(p[0], p[1], p[2], r, opt);
  }
}
function drawTube(P_, w, d, a = 0.18) {
  const s = []; for (const p of P_.pts) { const q = proj(p[0], p[1], p[2]); if (!q) return; s.push(q); }
  const p0 = proj(P_.pts[0][0], P_.pts[0][1], P_.pts[0][2]); const sc = C.f / p0[2];
  const ww = Math.max(1, w * sc);
  pathPts(s); ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
  ctx.strokeStyle = rgba(fogC([150, 160, 180], d), a * 0.55); ctx.lineWidth = ww; ctx.stroke();
  ctx.strokeStyle = rgba(fogC([210, 218, 235], d), a * 1.6); ctx.lineWidth = Math.max(0.5, ww * 0.12); ctx.stroke();
  if (ww > 3) { ctx.save(); ctx.translate(-ww * 0.32, 0); pathPts(s); ctx.strokeStyle = rgba([235, 240, 255], a * 0.9); ctx.lineWidth = Math.max(0.5, ww * 0.1); ctx.stroke(); ctx.restore(); }
}

// ---------------------------------------------------------------- factory pieces
function drawWheel(m, th, d) {
  const cx = m.x - 0.22, cy = 1.05, cz = m.z - 0.025, R = 0.22;
  const p = proj(cx, cy, cz); if (!p) return;
  const sc = C.f / p[2], fk = fogK(p[2]);
  const lc = rgb(mix([196, 202, 216], FOG.col, fk)), dc = rgb(mix([14, 15, 20], FOG.col, fk));
  const rim = ring3([cx, cy, cz], [1, 0, 0], [0, 1, 0], R, sc * R > 12 ? 36 : 14); if (!rim) return;
  if (sc * R < 2) return;
  const lw = Math.max(0.7, 0.032 * sc);
  pathPts(rim, true); ctx.strokeStyle = dc; ctx.lineWidth = lw + Math.max(1, sc * 0.012) * 2; ctx.stroke();
  ctx.lineCap = 'round';
  const sp = []; for (let k = 0; k < 5; k++) { const a = th + k * Math.PI * 2 / 5; const q = proj(cx + Math.cos(a) * R, cy + Math.sin(a) * R, cz); if (q) sp.push(q); }
  ctx.beginPath(); for (const q of sp) { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
  ctx.strokeStyle = dc; ctx.lineWidth = lw * 0.75 + 2; ctx.stroke(); ctx.strokeStyle = lc; ctx.lineWidth = lw * 0.75; ctx.stroke();
  pathPts(rim, true); ctx.strokeStyle = lc; ctx.lineWidth = lw; ctx.stroke();
  ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(1, 0.045 * sc), 0, Math.PI * 2); ctx.fillStyle = dc; ctx.fill();
  ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(0.6, 0.032 * sc), 0, Math.PI * 2); ctx.fillStyle = rgb(mix([240, 242, 250], FOG.col, fk)); ctx.fill();
  // crank handle
  const h0 = proj(cx + Math.cos(th) * 0.15, cy + Math.sin(th) * 0.15, cz), h1 = proj(cx + Math.cos(th) * 0.15, cy + Math.sin(th) * 0.15, cz - 0.13);
  if (h0 && h1 && sc > 25) { ctx.beginPath(); ctx.moveTo(h0[0], h0[1]); ctx.lineTo(h1[0], h1[1]); ctx.strokeStyle = dc; ctx.lineWidth = lw * 1.4 + 2; ctx.stroke(); ctx.strokeStyle = lc; ctx.lineWidth = lw * 1.4; ctx.stroke(); }
}
function drawMachine(m, t, opt = {}) {
  const x0 = m.x - 0.5, x1 = m.x + 0.42, z0 = m.z, z1 = m.z + 0.6, y1 = 1.32;
  const d = dist3(m.x, 0.7, m.z);
  drawBox(x0, 0, z0, x1, y1, z1, [72, 77, 94], { top: 1.28, front: 1.0, side: 0.7, edge: d < 14 ? rgba(fogC([140, 146, 166], d), 0.55) : null, ew: Math.max(0.6, 9 / d) });
  if (d < 9 && C.z < z0) { // panel seams + top cap
    line3([m.x + 0.2, 0.08, z0 - 0.001], [m.x + 0.2, 1.24, z0 - 0.001], rgba(fogC([30, 32, 40], d), 0.7), Math.max(0.6, 6 / d));
    for (const yy of [0.18, 1.2]) { const q = proj(m.x + 0.31, yy, z0 - 0.002); if (q) { ctx.beginPath(); ctx.arc(q[0], q[1], Math.max(0.6, 7 / d), 0, 7); ctx.fillStyle = rgba(fogC([130, 136, 152], d), 0.8); ctx.fill(); } }
  }
  drawBox(m.x + 0.12, y1, m.z + 0.26, m.x + 0.32, y1 + 0.1, m.z + 0.5, [60, 64, 78], { top: 1.2 });
  if (C.z < z0) drawWheel(m, opt.th ?? crankAng(m, t), d);
}
const PIPE_V = 1.55, PIPE_SP = 0.34;
function factoryFlowOn(m) { return ts => !(ts > T_PAY - 0.06 && ts < 17.45) && !(m.hero && ts > 19.5); }
function drawFactoryPipe(m, t) {
  const x = m.x + 0.22, z = m.z + 0.38, d = dist3(x, 2.5, z);
  const P_ = m._pipe || (m._pipe = mkPath([[x, 1.42, z], [x, FL[0].y1, z]]));
  drawTube(P_, 0.09, d, 0.16);
  flowCoins(P_, t, PIPE_V, PIPE_SP, m.ph * 0.4, factoryFlowOn(m), 0.04, { glow: 0.55, gr: 3.6 });
}
const LAMPS0 = [];
for (let j = 0; j < 9; j++) for (let i = -4; i <= 4; i++) LAMPS0.push([i * 3.4 + (j % 2) * 1.7, 2.6 + j * 3.6]);
function drawLamp(x, y, z, r, a = 1) {
  const p = proj(x, y, z); if (!p) return;
  const sc = C.f / p[2], fk = fogK(p[2]);
  const rr = ring3([x, y, z], [1, 0, 0], [0, 0, 1], r, 20); if (!rr) return;
  pathPts(rr, true); ctx.fillStyle = rgba(mix([255, 255, 255], FOG.col, fk * 0.7), a); ctx.fill();
  additive(() => glow(GLOW_W, p[0], p[1], Math.max(6, r * sc * 3), 0.5 * a * (1 - fk * 0.6)));
}
function drawFactoryRoom(t, opt = {}) {
  const hz = horizonY();
  const g = ctx.createLinearGradient(0, hz - 700, 0, hz + 500);
  g.addColorStop(0, '#05060a'); g.addColorStop(0.5, rgb(FOG.col)); g.addColorStop(0.52, rgb(mix(FOG.col, [20, 22, 30], 0.3))); g.addColorStop(1, '#14151c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // floor
  fillPoly([[-40, 0, 0], [40, 0, 0], [40, 0, 40], [-40, 0, 40]], (() => { const a = proj(0, 0, 1.5) || [0, H], b = [0, hz]; const gg = ctx.createLinearGradient(0, a[1], 0, b[1] + 1); gg.addColorStop(0, '#2a2c36'); gg.addColorStop(1, rgb(FOG.col)); return gg; })());
  // ceiling
  fillPoly([[-40, FL[0].y1, 0], [40, FL[0].y1, 0], [40, FL[0].y1, 40], [-40, FL[0].y1, 40]], '#07080c');
  for (const [x, z] of LAMPS0) drawLamp(x, FL[0].y1 - 0.02, z, 0.32);
  // light shafts
  additive(() => { for (const [x, z] of LAMPS0) { if ((Math.round(x * 3 + z) & 3) !== 0) continue; const a = proj(x, FL[0].y1, z), b = proj(x, 0, z); if (!a || !b) continue; const w = C.f / a[2] * 0.5; const gg = ctx.createLinearGradient(0, a[1], 0, b[1]); gg.addColorStop(0, 'rgba(200,210,255,0.13)'); gg.addColorStop(1, 'rgba(200,210,255,0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.moveTo(a[0] - w * 0.3, a[1]); ctx.lineTo(a[0] + w * 0.3, a[1]); ctx.lineTo(b[0] + w * 1.4, b[1]); ctx.lineTo(b[0] - w * 1.4, b[1]); ctx.fill(); } });
}
// draws the employees' hall; opt.heroSpec: function(m,t) -> spec for the hero slot; opt.skip: set of machine ids
function drawFactory(t, opt = {}) {
  drawFactoryRoom(t, opt);
  const rows = [];
  for (let j = 13; j >= 0; j--) rows.push(j);
  for (const j of rows) {
    const ms = MC.filter(m => m.j === j && Math.abs(m.x - C.x) < 6 + (m.z - C.z) * 1.1);
    ms.sort((a, b) => Math.abs(b.x - C.x) - Math.abs(a.x - C.x));
    for (const m of ms) drawMachine(m, t, { th: m.hero && opt.heroTh !== undefined ? opt.heroTh : undefined });
    for (const m of ms) drawFactoryPipe(m, t);
    if (opt.payFlash) for (const m of ms) opt.payFlash(m);
    const figs = [];
    for (const m of ms) { if (m.hero) { if (opt.hero) { const s = opt.hero(t); if (s) figs.push(s); } else figs.push(Object.assign(workerAt(m, t), { col: SILVER })); } else figs.push(workerAt(m, t)); }
    if (opt.extra && opt.extra[j]) figs.push(...opt.extra[j]);
    drawFigures(figs);
    if (opt.after && opt.after[j]) opt.after[j]();
  }
}

// ---------------------------------------------------------------- management floor
const MG = (() => {
  const y0 = FL[1].y0;
  const tanks = [{ x: -1.65, z: 4.3, side: -1 }, { x: 1.65, z: 4.3, side: 1 }, { x: -0.85, z: 2.5, side: -1 }, { x: 0.85, z: 2.5, side: 1 }];
  for (const tk of tanks) {
    const dir = -tk.side; // toward center
    tk.arc = mkPath([[tk.x + 0.78 * dir, y0, tk.z + 0.05], [tk.x + 0.78 * dir, y0 + 1.6, tk.z + 0.05], ...arcPts([tk.x + 0.78 * dir, y0 + 1.6, tk.z + 0.05], [tk.x + 0.06 * dir, y0 + 1.6, tk.z + 0.05], 0.55).slice(1), [tk.x + 0.06 * dir, y0 + 1.0, tk.z + 0.05]]);
    tk.up = mkPath([[tk.x - 0.18 * dir, y0 + 1.18, tk.z + 0.18], [tk.x - 0.18 * dir, FL[1].y1, tk.z + 0.18]]);
    tk.mx = tk.x + 0.72 * tk.side; tk.ph = hash(tk.x * 3 + tk.z);
  }
  return { y0, tanks, fun: { x: 0, z: 3.4, top: y0 + 2.25, R: 0.42, bot: y0 + 1.45 } };
})();
function drawGlassBox(x0, y0, z0, x1, y1, z1, d, fillA = 0.07) {
  drawBox(x0, y0, z0, x1, y1, z1, [190, 205, 230], { top: 1, front: 1, side: 1, alpha: fillA, edge: rgba(fogC([200, 215, 240], d), 0.55), ew: Math.max(0.6, 8 / d) });
}
function drawMoundIn(cx, y0, cz, hw, h, d, nC = 30, seed = 0) {
  // golden pile in the plane z = cz
  const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16 * 2 - 1; pts.push([cx + u * hw, y0 + h * Math.max(0, 1 - Math.pow(Math.abs(u), 1.6)), cz]); }
  pts.push([cx + hw, y0, cz], [cx - hw, y0, cz]);
  const s = clipPoly(pts); if (s.length < 3) return;
  const top = proj(cx, y0 + h, cz), bot = proj(cx, y0, cz); if (!top || !bot) return;
  const g = ctx.createLinearGradient(0, top[1], 0, bot[1]); g.addColorStop(0, rgb(fogC([255, 222, 90], d))); g.addColorStop(1, rgb(fogC([200, 130, 20], d)));
  pathPts(s, true); ctx.fillStyle = g; ctx.fill();
  const sc = C.f / bot[2];
  if (sc * hw > 18) for (let k = 0; k < nC; k++) {
    const u = hash(k * 4.1 + seed) * 2 - 1, v = hash(k * 2.7 + seed + 3) * Math.max(0, 1 - Math.pow(Math.abs(u), 1.6));
    const q = proj(cx + u * hw * 0.92, y0 + v * h * 0.92, cz - 0.01); if (!q) continue;
    ctx.beginPath(); ctx.ellipse(q[0], q[1], sc * 0.035, sc * 0.022, 0, 0, 7); ctx.strokeStyle = rgba([150, 90, 10], 0.6); ctx.lineWidth = Math.max(0.5, sc * 0.006); ctx.stroke();
  }
}
function managerAt(tk, t, extra = {}) {
  const y0 = MG.y0, ph = (t * 0.8 + tk.ph) % 1;
  const sit = P({ lean: 16, neck: 14, lt: 86, lk: 86, rt: 80, rk: 82, ground: 0, lsa: 60, rsa: 60, lea: 40, rea: 40 });
  const dir = -tk.side, scoop = Math.sin(ph * Math.PI * 2);
  const tx = tk.x + 0.14 * tk.side, ty = y0 + 1.0 + 0.24 * Math.max(0, scoop), tz = tk.z;
  const spec = { x: tk.mx, y: y0 + 0.52, z: tk.z, h: tk.side < 0 ? 0 : 180, pose: sit, col: SUIT, headCol: SKIN, suit: 1, sy: y0,
    ik: { R: [tx, ty, tz - 0.12], L: [tx - 0.02 * dir, ty + 0.06 * Math.cos(ph * 6.28), tz + 0.12], poleR: [-dir * 0.3, -1, -0.4], poleL: [-dir * 0.3, -1, 0.4] },
    coinR: scoop > 0.3 ? 1 : 0 };
  return Object.assign(spec, extra);
}
function drawFunnel(f, d, fillA = 0.1) {
  const rim = ring3([f.x, f.top, f.z], [1, 0, 0], [0, 0, 1], f.R, 30), sp = ring3([f.x, f.bot, f.z], [1, 0, 0], [0, 0, 1], f.r || 0.05, 12);
  if (!rim || !sp) return;
  let l = rim[0], r = rim[0]; for (const q of rim) { if (q[0] < l[0]) l = q; if (q[0] > r[0]) r = q; }
  let l2 = sp[0], r2 = sp[0]; for (const q of sp) { if (q[0] < l2[0]) l2 = q; if (q[0] > r2[0]) r2 = q; }
  ctx.beginPath(); ctx.moveTo(l[0], l[1]); ctx.lineTo(l2[0], l2[1]); ctx.lineTo(r2[0], r2[1]); ctx.lineTo(r[0], r[1]); ctx.closePath();
  ctx.fillStyle = rgba(fogC(f.col || [180, 195, 220], d), fillA); ctx.fill();
  ctx.strokeStyle = rgba(fogC([210, 222, 245], d), 0.6); ctx.lineWidth = Math.max(0.7, 10 / d); ctx.stroke();
  pathPts(rim, true); ctx.stroke();
}
function drawRoom(y0, y1, zb, col, d) {
  fillPoly([[-9, y0, 0], [9, y0, 0], [9, y0, zb], [-9, y0, zb]], rgb(col.floor));
  fillPoly([[-9, y0, zb], [9, y0, zb], [9, y1, zb], [-9, y1, zb]], rgb(col.wall));
  fillPoly([[-9, y1, 0], [9, y1, 0], [9, y1, zb], [-9, y1, zb]], rgb(col.ceil));
  for (let x = -9; x <= 9; x += 1.1) line3([x, y0, zb - 0.01], [x, y1, zb - 0.01], rgba(col.line, 0.5), 1);
  line3([-9, y0 + 1.0, zb - 0.01], [9, y0 + 1.0, zb - 0.01], rgba(col.line, 0.35), 1);
}
function drawMgmt(t, opt = {}) {
  const y0 = MG.y0, y1 = FL[1].y1;
  drawRoom(y0, y1, 6.6, { floor: [40, 40, 50], wall: [28, 29, 38], ceil: [14, 14, 20], line: [50, 52, 64] }, 8);
  for (const x of [-2.2, 0, 2.2]) drawLamp(x, y1 - 0.02, 3.4, 0.28, 0.9);
  const on = () => true;
  const order = [0, 1, 'f', 2, 3];
  const growth = 0.42 + 0.18 * seg(t, 3, 13);
  for (const o of order) {
    if (o === 'f') {
      const f = MG.fun, d = dist3(f.x, f.top, f.z);
      // feed pipe from ceiling + drain pipe
      drawTube(mkPath([[0, y1, f.z], [0, f.top + 0.45, f.z]]), 0.09, d, 0.2);
      drawTube(mkPath([[0, f.bot, f.z], [0, y0, f.z]]), 0.07, d, 0.2);
      if (opt.funnelCoins) opt.funnelCoins();
      drawFunnel(f, d);
      continue;
    }
    const tk = MG.tanks[o], d = dist3(tk.x, y0 + 1, tk.z);
    drawTube(tk.up, 0.08, d, 0.18);
    flowCoins(tk.up, t, 1.3, 0.36, tk.ph, on, 0.04, { glow: 0.5 });
    drawBox(tk.x - 0.42, y0, tk.z - 0.32, tk.x + 0.42, y0 + 0.45, tk.z + 0.32, [52, 50, 60], { top: 1.25, edge: rgba([90, 90, 105], 0.5) });
    drawMoundIn(tk.x, y0 + 0.45, tk.z, 0.3, growth * 0.8 * (0.9 + 0.2 * tk.ph), d, 26, o * 11);
    drawGlassBox(tk.x - 0.33, y0 + 0.45, tk.z - 0.26, tk.x + 0.33, y0 + 1.15, tk.z + 0.26, d);
    drawTube(tk.arc, 0.085, d, 0.2);
    flowCoins(tk.arc, t, 1.6, 0.3, tk.ph * 0.3, on, 0.042, { glow: 0.55 });
    // chair
    drawBox(tk.mx - 0.22, y0 + 0.42, tk.z - 0.22, tk.mx + 0.22, y0 + 0.5, tk.z + 0.22, [30, 30, 36], { top: 1.4 });
    drawBox(tk.mx - 0.03, y0 + 0.08, tk.z - 0.03, tk.mx + 0.03, y0 + 0.42, tk.z + 0.03, [24, 24, 28]);
    drawBox(tk.mx + 0.2 * tk.side, y0 + 0.5, tk.z - 0.2, tk.mx + 0.26 * tk.side, y0 + 1.05, tk.z + 0.2, [30, 30, 36], { side: 1.1 });
    const spec = opt.manager ? opt.manager(tk, t, o) : managerAt(tk, t);
    drawFigures([spec]);
  }
}

// ---------------------------------------------------------------- CEO floor
const CE = (() => {
  const y0 = FL[2].y0;
  const arcs = [];
  for (let k = 0; k < 4; k++) {
    const hx = 0.7 + k * 0.55, z = 4.7 - k * 0.12, top = y0 + 2.4 + k * 0.32, ex = -1.05 - k * 0.12;
    arcs.push({ P: mkPath([[hx, y0, z], [hx, y0 + 1.2, z], ...arcPts([hx, y0 + 1.2, z], [ex, y0 + 2.6, z], top - y0 - 2.6 + 0.3).slice(1)]), ph: hash(k * 9.7), ex, z, top });
  }
  return { y0, arcs, mount: { x: -1.2, z: 3.4, hw: 1.6 }, fun: { x: 0.42, z: 2.75, top: y0 + 1.02, R: 0.2, bot: y0 + 0.72, r: 0.04, col: [200, 170, 90] }, throne: { x: 1.34, z: 2.85 } };
})();
const mountH = t => 1.55 + 0.5 * seg(t, 5.5, 10.0);
function moundProf(u) { return Math.max(0, 1 - Math.pow(Math.abs(u), 1.4)); }
function drawMountain(t) {
  const M = CE.mount, y0 = CE.y0, h = mountH(t), d = dist3(M.x, y0 + 1, M.z);
  const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40 * 2 - 1; const bump = 0.04 * Math.sin(u * 17 + 1) * moundProf(u); pts.push([M.x + u * M.hw, y0 + h * moundProf(u) + bump, M.z]); }
  pts.push([M.x + M.hw, y0, M.z - 0.6], [M.x - M.hw, y0, M.z - 0.6]);
  const s = clipPoly(pts); if (s.length < 3) return;
  const top = proj(M.x, y0 + h, M.z), bot = proj(M.x, y0, M.z - 0.6);
  const g = ctx.createLinearGradient(0, top[1], 0, bot[1]); g.addColorStop(0, '#ffe680'); g.addColorStop(0.45, '#ffc93a'); g.addColorStop(1, '#c98710');
  pathPts(s, true); ctx.fillStyle = g; ctx.fill();
  ctx.save(); pathPts(s, true); ctx.clip();
  const sc = C.f / top[2];
  for (const c of MOUND) {
    const vy = c.v * moundProf(c.u);
    const q = proj(M.x + c.u * M.hw, y0 + vy * h, M.z - 0.6 * (1 - c.v) * 0.5); if (!q) continue;
    const R = c.r * sc;
    ctx.beginPath(); ctx.ellipse(q[0], q[1], R, R * 0.62, c.rot * 0.2, 0, 7);
    ctx.fillStyle = c.s > 0.5 ? '#ffd54a' : '#f2b522'; ctx.fill();
    ctx.strokeStyle = 'rgba(150,90,10,0.75)'; ctx.lineWidth = Math.max(0.6, R * 0.16); ctx.stroke();
    if (c.s > 0.7) { ctx.beginPath(); ctx.ellipse(q[0] - R * 0.3, q[1] - R * 0.2, R * 0.3, R * 0.15, 0, 0, 7); ctx.fillStyle = 'rgba(255,250,210,0.8)'; ctx.fill(); }
  }
  ctx.restore();
  // outline + glints
  pathPts(s, true); ctx.strokeStyle = 'rgba(120,70,5,0.6)'; ctx.lineWidth = Math.max(1, sc * 0.012); ctx.stroke();
  additive(() => {
    const p = proj(M.x, y0 + h * 0.4, M.z); glow(GLOW_G, p[0], p[1], sc * 2.2, 0.35);
    for (let k = 0; k < 14; k++) { const u = hash(k * 7.7) * 1.6 - 0.8, v = hash(k * 3.3) * moundProf(u); const q = proj(M.x + u * M.hw, y0 + v * h, M.z - 0.1); if (!q) continue; const tw = Math.max(0, Math.sin(t * 3 + k * 2.1)); sparkle(q[0], q[1], sc * 0.09 * tw, 0.9 * tw); }
  });
}
function ceoAt(t) {
  const y0 = CE.y0, th = CE.throne;
  const sit = P({ lean: 4, neck: 6, lt: 84, lk: 88, rt: 78, rk: 84, ground: 0, lsa: 40, rsa: 40, lea: 60, rea: 60 });
  const mouth = [th.x - 0.24, y0 + 1.33, th.z - 0.12];
  let R, coinR = 0, wR = 1;
  if (t < 9.35) {
    const ph = ((t - 6.0) / 1.35) % 1; // catch -> mouth -> chew
    const catchP = [th.x - 0.78, y0 + 1.42 + 0.05 * Math.sin(t * 5), th.z - 0.14];
    if (ph < 0.35) { R = L3(mouth, catchP, ease(ph / 0.35)); coinR = ph > 0.3 ? 1 : 0; }
    else if (ph < 0.7) { R = L3(catchP, mouth, ease((ph - 0.35) / 0.35)); coinR = 1; }
    else { R = mouth; coinR = ph < 0.78 ? 1 - (ph - 0.7) / 0.08 : 0; }
  } else {
    const fun = [CE.fun.x + 0.05, CE.fun.top + 0.22, CE.fun.z];
    const k = ease(seg(t, 9.35, 9.85)), k2 = ease(seg(t, 10.2, 10.8));
    R = L3(L3(mouth, fun, k), [th.x - 0.5, y0 + 1.1, th.z - 0.2], k2); coinR = t < 9.98 ? 1 : 0;
  }
  const L = [th.x - 0.36, y0 + 0.92 + 0.02 * Math.sin(t * 4), th.z + 0.12];
  return { x: th.x - 0.02, y: y0 + 0.58, z: th.z, h: 180, pose: sit, col: SUIT, headCol: SKIN, fat: 1, sy: y0, scale: 1.05,
    ik: { R, L, poleR: [0.4, -1, -0.6], poleL: [0.4, -1, 0.6], wR }, coinR };
}
function drawCEO(t, opt = {}) {
  const y0 = CE.y0, y1 = FL[2].y1;
  drawRoom(y0, y1, 5.6, { floor: [42, 36, 56], wall: [27, 25, 36], ceil: [12, 11, 17], line: [44, 40, 58] }, 8);
  // purple carpet glow
  const cp = proj(0.4, y0, 3.0); if (cp) { const sc = C.f / cp[2]; ctx.save(); ctx.translate(cp[0], cp[1]); ctx.scale(1, 0.18); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, sc * 3.5); g.addColorStop(0, 'rgba(170,120,230,0.38)'); g.addColorStop(1, 'rgba(170,120,230,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, sc * 3.5, 0, 7); ctx.fill(); ctx.restore(); }
  for (const x of [-1.6, 0.6]) drawLamp(x, y1 - 0.02, 3.2, 0.3, 0.9);
  const on = ts => ts < 9.7;
  for (const a of CE.arcs) {
    const d = dist3(0, y0 + 2, a.z);
    drawTube(a.P, 0.1, d, 0.22);
    flowCoins(a.P, t, 2.0, 0.17, a.ph, on, 0.05, { glow: 0.6, gr: 3 });
  }
  drawMountain(t);
  // coins dropping from arc ends onto the peak
  for (const a of CE.arcs) {
    const dt = 0.17 / 2.0;
    for (let n = Math.floor((t - 0.7) / dt); n <= Math.floor(t / dt); n++) {
      const ts = n * dt + a.ph * 0.1, tau = t - ts; if (tau < 0 || tau > 0.7 || !on(ts - a.P.len / 2)) continue;
      const hgt = mountH(t), peakY = CE.y0 + hgt * moundProf((a.ex - CE.mount.x) / CE.mount.hw);
      const y = a.top - 0.35 - 0.5 * 9.8 * tau * tau * 0.6, side = hash(n * 1.7 + a.ph) * 2 - 1;
      if (y > peakY) drawCoin(a.ex - 0.05 * tau, y, a.z - tau * 1.2, 0.05, { glow: 0.5, rot: tau * 6 });
      else { const k = (peakY - y) / 1.2; if (k < 1) { const u = (a.ex - CE.mount.x) / CE.mount.hw + side * k * 0.6; drawCoin(CE.mount.x + u * CE.mount.hw, CE.y0 + hgt * moundProf(u) + 0.03, CE.mount.z - 0.3, 0.05, { glow: 0.4, a: 1 - k }); } }
    }
  }
  // funnel on stand
  const f = CE.fun, d = dist3(f.x, f.top, f.z);
  drawBox(f.x - 0.025, y0, f.z - 0.025, f.x + 0.025, f.bot, f.z + 0.025, [90, 80, 60], {});
  if (opt.funnelCoins) opt.funnelCoins();
  drawFunnel(f, d, 0.35);
  // throne
  const th = CE.throne;
  drawBox(th.x + 0.18, y0, th.z - 0.4, th.x + 0.34, y0 + 2.05, th.z + 0.4, [22, 20, 28], { side: 1.0, edge: 'rgba(70,64,90,0.6)' });
  for (let k = 0; k < 6; k++) { const q = proj(th.x + 0.175, y0 + 0.7 + k * 0.22, th.z - 0.25); if (q) { ctx.beginPath(); ctx.arc(q[0], q[1], 1.4, 0, 7); ctx.fillStyle = 'rgba(200,180,255,0.6)'; ctx.fill(); } }
  drawBox(th.x - 0.32, y0, th.z - 0.35, th.x + 0.2, y0 + 0.52, th.z + 0.35, [30, 28, 38], { top: 1.3, edge: 'rgba(70,64,90,0.5)' });
  drawFigures([opt.ceo ? opt.ceo(t) : ceoAt(t)]);
}

// ---------------------------------------------------------------- cutaway renderer
function renderTower(t, opt = {}) {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const inside = C.z > -0.02;
  for (let k = 0; k < 3; k++) {
    if (inside && k > 0) continue;
    const f = FL[k];
    let s = null;
    if (!inside) { s = clipPoly([[-30, f.y0, 0], [30, f.y0, 0], [30, f.y1, 0], [-30, f.y1, 0]]); if (s.length < 3) continue; }
    ctx.save(); if (s) { pathPts(s, true); ctx.clip(); }
    if (k === 0) { FOG.col = [40, 44, 58]; FOG.dens = 0.034; drawFactory(t, opt.factory || {}); }
    else if (k === 1) { FOG.col = [26, 27, 36]; FOG.dens = 0.02; drawMgmt(t, opt.mgmt || {}); }
    else { FOG.col = [24, 22, 32]; FOG.dens = 0.02; drawCEO(t, opt.ceo || {}); }
    if (opt.overlay && opt.overlay[k]) opt.overlay[k]();
    ctx.restore();
  }
  FOG.col = [40, 44, 58]; FOG.dens = 0.034;
  if (!inside) for (const [a, b] of SLABS) {
    const s = fillPoly([[-30, a, 0], [30, a, 0], [30, b, 0], [-30, b, 0]], '#0b0b0f'); if (!s) continue;
    line3([-30, b - 0.01, 0], [30, b - 0.01, 0], 'rgba(90,92,110,0.55)', 1.2);
    line3([-30, a + 0.01, 0], [30, a + 0.01, 0], 'rgba(60,62,76,0.5)', 1);
    for (let x = -30; x <= 30; x += 1.2) line3([x, a, -0.001], [x, b, -0.001], 'rgba(40,42,52,0.6)', 1);
  }
}
