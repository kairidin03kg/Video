// Motivation Fades — world: the cliff, the endless ladder, balloons, clouds, storm, the stall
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

// ---------------------------------------------------------------- weather
// storm 0..1, night 0..1 (time-lapse), gold 0..1 (sunrise above the clouds), cloudIn 0..1 (camera inside the deck)
const WX = { storm: 0, night: 0, gold: 0, cloudIn: 0, flash: 0 };
const SUN_DIR = vnrm([0.32, 0.05, 1]);
function rockCol() {
  let c = mix([176, 150, 124], [72, 74, 86], WX.storm);
  c = mix(c, [44, 46, 66], WX.night * 0.85);
  c = mix(c, [214, 146, 112], WX.gold);
  return mix(c, [220, 226, 240], WX.flash * 0.5);
}
function skyStops() {
  const day = [[0, [56, 120, 210]], [0.55, [120, 180, 238]], [1, [206, 232, 250]]];
  const storm = [[0, [20, 24, 34]], [0.55, [44, 50, 64]], [1, [78, 86, 100]]];
  const night = [[0, [8, 12, 34]], [0.55, [20, 28, 64]], [1, [52, 60, 104]]];
  const gold = [[0, [44, 58, 120]], [0.55, [236, 130, 120]], [1, [255, 214, 150]]];
  return day.map((s, i) => { let c = mix(s[1], storm[i][1], WX.storm); c = mix(c, night[i][1], WX.night); c = mix(c, gold[i][1], WX.gold); c = mix(c, [190, 200, 230], WX.flash * 0.6); return [s[0], c]; });
}
function fogColor() {
  let c = mix([196, 220, 240], [70, 78, 92], WX.storm);
  c = mix(c, [40, 46, 80], WX.night);
  c = mix(c, [255, 200, 160], WX.gold);
  return mix(c, mix([226, 230, 236], [255, 236, 210], WX.gold), WX.cloudIn);
}

// ---------------------------------------------------------------- the cliff
const CLIFF_H = 165, CW = 46, CD = 90;
const ROWY = [], BLOCKS = [], CRACKS = [], TUFTS = [];
const edgeX = (y, sd) => sd * (CW + 5 * noise1(y * 0.045 + (sd > 0 ? 3 : 9)) + 2 * noise1(y * 0.2 + sd));
const topY = x => CLIFF_H + 1.6 * noise1(x * 0.12 + 4) + 0.6 * noise1(x * 0.5);
const rowB = (r, x) => ROWY[r] + 0.55 * noise1(x * 0.29 + r * 13.1) + 0.2 * noise1(x * 1.3 + r * 5.7);
function initCliff() {
  let y = 0, r = 0;
  while (y < CLIFF_H + 4) { ROWY.push(y); y += 1.9 + 1.7 * hash(r * 3.3 + 1); r++; }
  ROWY.push(y);
  for (let i = 0; i < ROWY.length - 1; i++) {
    let x = -CW - 9 - hash(i * 7.7) * 3;
    while (x < CW + 9) {
      const w = 2.0 + 4.2 * hash(i * 11.3 + x * 0.71);
      BLOCKS.push({ r: i, x0: x, x1: x + w, sh: 0.84 + 0.26 * hash(i * 5.1 + x * 1.3), xm: x + w * (0.35 + 0.3 * hash(x * 2.1 + i)) });
      x += w;
    }
  }
  for (let k = 0; k < 70; k++) {
    const x = (hash(k * 4.3) - 0.5) * 2 * (CW - 3), y0 = hash(k * 6.1) * (CLIFF_H - 10), L = 5 + hash(k * 2.9) * 16;
    if (Math.abs(x) < 1.2) continue;
    const pts = []; for (let s = 0; s <= 8; s++) pts.push([x + (hash(k * 9.7 + s * 1.7) - 0.5) * 0.9, y0 + L * s / 8, 0.01]);
    CRACKS.push(pts);
  }
  for (let k = 0; k < 160; k++) {
    const rr = 1 + Math.floor(hash(k * 3.9) * 24), x = (hash(k * 8.1) - 0.5) * 70;
    if (Math.abs(x) < 1.0) continue;
    TUFTS.push([x, rowB(rr, x), 0.25 + hash(k * 1.9) * 0.5]);
  }
}
function drawCliff() {
  const rc = rockCol();
  const shade = k => rgb(fogC(vscl(rc, k), Math.max(30, Math.hypot(C.x, C.z) * 0.9)));
  // side faces
  for (const sd of [-1, 1]) {
    if (C.x * sd < CW - 2) continue;
    const pts = [];
    for (let y = 0; y <= CLIFF_H; y += 8) pts.push([edgeX(y, sd), y, 0]);
    pts.push([sd * (CW + 4), CLIFF_H, -CD]); pts.push([sd * (CW + 4), 0, -CD]);
    fillPoly(pts, shade(0.62));
  }
  // top plateau
  if (C.y > CLIFF_H - 2) {
    const pts = [];
    for (let x = -CW; x <= CW; x += 4) pts.push([x, topY(x), 0]);
    pts.push([CW, CLIFF_H, -CD]); pts.push([-CW, CLIFF_H, -CD]);
    fillPoly(pts, rgb(fogC(mix(vscl(rc, 1.08), [120, 150, 96], 0.35), Math.hypot(C.x, C.y - CLIFF_H, C.z + 20))));
  }
  // front face
  const face = [];
  for (let y = 0; y <= CLIFF_H; y += 6) face.push([edgeX(y, 1), y, 0]);
  for (let x = CW; x >= -CW; x -= 4) face.push([x, topY(x), 0]);
  for (let y = CLIFF_H; y >= 0; y -= 6) face.push([edgeX(y, -1), y, 0]);
  const fs = clipPoly(face);
  if (fs.length < 3) return;
  pathPoly(fs);
  const a = proj(C.x, 0, 0), b = proj(C.x, CLIFF_H, 0);
  if (a && b && Math.abs(a[1] - b[1]) > 1) {
    const g = ctx.createLinearGradient(0, a[1], 0, b[1]);
    const d0 = Math.max(4, Math.hypot(C.y, C.z)), d1 = Math.max(4, Math.hypot(C.y - CLIFF_H, C.z));
    g.addColorStop(0, rgb(fogC(vscl(rc, 0.62), d0))); g.addColorStop(1, rgb(fogC(vscl(rc, 1.02), d1)));
    ctx.fillStyle = g;
  } else ctx.fillStyle = rgb(fogC(vscl(rc, 0.8), Math.max(4, C.z)));
  ctx.fill();
  ctx.save(); pathPoly(fs); ctx.clip();
  // blocks near the camera
  const dmax = 150;
  ctx.lineJoin = 'round';
  for (const bl of BLOCKS) {
    const y0 = ROWY[bl.r], y1 = ROWY[bl.r + 1];
    const cx = (bl.x0 + bl.x1) / 2, cy = (y0 + y1) / 2;
    const d = Math.hypot(cx - C.x, cy - C.y, C.z);
    if (d > dmax) continue;
    const tc = toCam([cx, cy, 0]); if (tc[2] < -6) continue;
    const sx = Math.abs(tc[0]) / Math.max(0.1, tc[2]) * C.f, sy = Math.abs(tc[1]) / Math.max(0.1, tc[2]) * C.f;
    if (tc[2] > 0 && (sx > W * 0.9 + 6 / tc[2] * C.f || sy > H * 0.8 + 6 / tc[2] * C.f)) continue;
    const g = 0.07;
    const pts = [[bl.x0 + g, rowB(bl.r, bl.x0) + g, 0], [bl.xm, rowB(bl.r, bl.xm) + g, 0], [bl.x1 - g, rowB(bl.r, bl.x1) + g, 0],
      [bl.x1 - g, rowB(bl.r + 1, bl.x1) - g, 0], [bl.xm, rowB(bl.r + 1, bl.xm) - g, 0], [bl.x0 + g, rowB(bl.r + 1, bl.x0) - g, 0]];
    const k = bl.sh * lerp(0.7, 1.04, cy / CLIFF_H);
    const s = clipPoly(pts); if (s.length < 3) continue;
    const fk = fogK(d);
    pathPoly(s); ctx.fillStyle = rgb(mix(vscl(rc, k), FOG.col, fk)); ctx.fill();
    if (d < 60) {
      const p = proj(bl.x0 + g, rowB(bl.r + 1, bl.x0) - g, 0), q = proj(bl.x1 - g, rowB(bl.r + 1, bl.x1) - g, 0), m = proj(bl.xm, rowB(bl.r + 1, bl.xm) - g, 0);
      if (p && q && m) { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(m[0], m[1]); ctx.lineTo(q[0], q[1]); ctx.strokeStyle = `rgba(255,250,235,${0.22 * (1 - fk) * (1 - WX.night * 0.6)})`; ctx.lineWidth = Math.max(0.6, 0.08 * C.f / Math.max(1, p[2])); ctx.stroke(); }
    }
  }
  // cracks
  for (const cr of CRACKS) {
    const d = Math.hypot(cr[0][0] - C.x, cr[4][1] - C.y, C.z); if (d > 120) continue;
    const s = []; for (const p of cr) { const q = proj(p[0], p[1], p[2]); if (!q) { s.length = 0; break; } s.push(q); }
    if (s.length < 2) continue;
    pathPts(s, false); ctx.strokeStyle = rgba(mix([30, 24, 22], FOG.col, fogK(d)), 0.7); ctx.lineWidth = Math.max(0.7, 0.07 * C.f / s[0][2]); ctx.stroke();
  }
  // grass tufts on ledges
  if (WX.gold < 0.5) for (const [x, y, r] of TUFTS) {
    const d = Math.hypot(x - C.x, y - C.y, C.z); if (d > 70) continue;
    const p = proj(x, y, 0.15); if (!p) continue;
    const R = r * C.f / p[2]; if (R < 1) continue;
    ctx.beginPath(); ctx.ellipse(p[0], p[1] - R * 0.3, R, R * 0.55, 0, 0, Math.PI * 2);
    ctx.fillStyle = rgb(fogC(mix(mix([74, 120, 52], [40, 56, 48], WX.storm), [30, 40, 50], WX.night), d)); ctx.fill();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- the ladder
const RS = 0.28, LAD_Z = 0.16, LAD_HW = 0.23, LAD_TOP = CLIFF_H - 0.2;
const WOOD = [168, 112, 64], WOOD_D = [52, 30, 16];
function woodCol(d) { let c = mix(WOOD, [96, 80, 70], WX.storm * 0.7); c = mix(c, [210, 150, 100], WX.gold * 0.6); return fogC(c, d); }
function drawLadder() {
  const yc = clamp(C.y, 0, LAD_TOP);
  // rails, chunked
  for (const sx of [-1, 1]) {
    const x = sx * LAD_HW;
    for (let y = 0; y < LAD_TOP; y += 2) {
      const y1 = Math.min(LAD_TOP, y + 2), d = Math.hypot(x - C.x, (y + y1) / 2 - C.y, LAD_Z - C.z);
      if (d > 260) continue;
      const tc = toCam([x, (y + y1) / 2, LAD_Z]); if (tc[2] < 0.1 && d > 3) continue;
      const w = 0.055 * C.f / Math.max(0.15, tc[2]);
      if (w < 0.35) continue;
      const fk = fogK(d);
      line3([x, y, LAD_Z], [x, y1, LAD_Z], rgb(mix(WOOD_D, FOG.col, fk)), w + Math.max(1, w * 0.3));
      line3([x, y, LAD_Z], [x, y1, LAD_Z], rgb(woodCol(d)), w);
    }
  }
  // brackets + rungs near the camera
  for (let i = 1; i * RS < LAD_TOP; i++) {
    const y = i * RS; if (Math.abs(y - yc) > 60) continue;
    const d = Math.hypot(C.x, y - C.y, LAD_Z - C.z); if (d > 55) continue;
    const tc = toCam([0, y, LAD_Z]); if (tc[2] < 0.1) continue;
    const w = 0.042 * C.f / Math.max(0.15, tc[2]); if (w < 0.3) continue;
    const fk = fogK(d);
    if (i % 8 === 0) for (const sx of [-1, 1]) line3([sx * LAD_HW, y, LAD_Z], [sx * LAD_HW, y, 0], rgb(mix([40, 40, 44], FOG.col, fk)), w * 0.8);
    line3([-LAD_HW, y, LAD_Z], [LAD_HW, y, LAD_Z], rgb(mix(WOOD_D, FOG.col, fk)), w + Math.max(1, w * 0.35));
    line3([-LAD_HW, y, LAD_Z], [LAD_HW, y, LAD_Z], rgb(woodCol(d)), w);
    if (w > 3) line3([-LAD_HW, y + 0.012, LAD_Z + 0.01], [LAD_HW, y + 0.012, LAD_Z + 0.01], `rgba(255,236,200,${0.35 * (1 - fk)})`, w * 0.25);
    if (WX.storm > 0.4 && w > 3) line3([-LAD_HW, y - 0.016, LAD_Z + 0.012], [LAD_HW, y - 0.016, LAD_Z + 0.012], `rgba(200,220,255,${0.25 * WX.storm * (1 - fk)})`, w * 0.18);
  }
}

// ---------------------------------------------------------------- ground
const TREES = [], ROCKS = [];
function initGround() {
  for (let k = 0; k < 150; k++) {
    const x = (hash(k * 3.1) - 0.5) * 520, z = 18 + hash(k * 4.7) * 360;
    if (Math.abs(x - 6) < 16 && z < 40) continue;
    if (Math.abs(x) < 6) continue;
    TREES.push({ x, z, s: 2.6 + hash(k * 5.3) * 3.2, c: hash(k * 7.9) });
  }
  for (let k = 0; k < 40; k++) { const x = (hash(k * 2.7) - 0.5) * 84, z = 0.5 + hash(k * 6.3) * 3; if (Math.abs(x) < 1.6) continue; ROCKS.push([x, z, 0.3 + hash(k * 9.1) * 1.1]); }
}
function grassCol() { let c = mix([104, 160, 72], [44, 56, 50], WX.storm); return mix(c, [26, 34, 50], WX.night * 0.8); }
function drawGround() {
  if (C.y > 600) return;
  const gc = grassCol();
  const s = clipPoly([[-3000, 0, 0], [3000, 0, 0], [3000, 0, 4000], [-3000, 0, 4000]]);
  if (s.length < 3) return;
  pathPoly(s);
  const hz = horizonY(), b = proj(C.x, 0, Math.max(C.z - 40, 1));
  const g = ctx.createLinearGradient(0, hz, 0, Math.max(hz + 10, b ? b[1] : H));
  g.addColorStop(0, rgb(mix(gc, FOG.col, 0.85))); g.addColorStop(1, rgb(mix(gc, FOG.col, fogK(Math.max(10, C.y * 1.2)) * 0.9)));
  ctx.fillStyle = g; ctx.fill();
  // dirt path to the ladder
  fillPoly([[-1.1, 0.002, 0.3], [1.1, 0.002, 0.3], [3.5, 0.002, 30], [-0.5, 0.002, 30]], rgb(fogC(mix([170, 140, 100], [60, 60, 66], WX.storm), Math.max(8, C.y))));
  // rubble at the base
  for (const [x, z, r] of ROCKS) {
    const d = dist3(x, r * 0.4, z); if (d > 120) continue;
    const p = proj(x, r * 0.35, z); if (!p) continue;
    const R = r * C.f / p[2]; if (R < 0.8) continue;
    ctx.beginPath(); ctx.ellipse(p[0], p[1], R, R * 0.62, 0, 0, Math.PI * 2); ctx.fillStyle = rgb(fogC(vscl(rockCol(), 0.7), d)); ctx.fill();
  }
}
function treeItem(tr) {
  const d = dist3(tr.x, tr.s, tr.z);
  return { depth: d, draw() {
    const p = proj(tr.x, 0, tr.z), q = proj(tr.x, tr.s * 1.6, tr.z); if (!p || !q || p[2] < d * 0.3 || q[2] < d * 0.3) return;
    const sc = C.f / p[2]; if (tr.s * sc < 1.5) return;
    const fk = fogK(d), base = mix(mix([52, 118, 60], [72, 140, 52], tr.c), [36, 46, 44], WX.storm);
    ctx.fillStyle = rgb(mix(mix([90, 62, 40], [40, 38, 40], WX.storm), FOG.col, fk)); ctx.fillRect(p[0] - 0.12 * tr.s * sc, q[1], 0.24 * tr.s * sc, p[1] - q[1]);
    for (const [ox, oy, r] of [[0, 1.7, 0.72], [-0.45, 1.3, 0.55], [0.45, 1.3, 0.55]]) {
      const c = proj(tr.x + ox * tr.s, oy * tr.s, tr.z); if (!c || c[2] < d * 0.3) continue;
      ctx.beginPath(); ctx.arc(c[0], c[1], r * tr.s * sc, 0, Math.PI * 2); ctx.fillStyle = rgb(mix(base, FOG.col, fk)); ctx.fill();
    }
    const c = proj(tr.x - 0.15 * tr.s, 1.9 * tr.s, tr.z); if (c && tr.s * sc > 8) { ctx.beginPath(); ctx.arc(c[0], c[1], 0.3 * tr.s * sc, 0, Math.PI * 2); ctx.fillStyle = rgba(mix([200, 240, 140], FOG.col, fk), 0.25 * (1 - WX.storm)); ctx.fill(); }
  } };
}
function drawMountains() {
  for (let L = 0; L < 2; L++) {
    ctx.beginPath(); let first = true;
    for (let a = -1.2; a <= 1.2; a += 0.04) {
      const x = Math.sin(a) * 1600, z = -Math.cos(a) * 1600 - L * 600;
      const y = (160 + 120 * noise1(a * 6 + L * 3) + 60 * noise1(a * 17)) * (1 - L * 0.25);
      const p = proj(x, y, z); if (!p) continue;
      if (first) { ctx.moveTo(p[0], p[1]); first = false; } else ctx.lineTo(p[0], p[1]);
    }
    if (first) continue;
    const g0 = proj(1600, 0, -1600 - L * 600), g1 = proj(-1600, 0, -1600 - L * 600);
    if (g0) ctx.lineTo(g0[0], g0[1]); if (g1) ctx.lineTo(g1[0], g1[1]);
    ctx.closePath(); ctx.fillStyle = rgb(mix(mix([110, 140, 176], [60, 66, 80], WX.storm), FOG.col, 0.45 + L * 0.2)); ctx.fill();
  }
}
function drawSky(t) {
  const st = skyStops(), hz = horizonY();
  const g = ctx.createLinearGradient(0, hz - 1300, 0, hz + 4);
  for (const [k, c] of st) g.addColorStop(k, rgb(c));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (WX.night > 0.05) for (let i = 0; i < 90; i++) {
    const a = hash(i * 3.3) * 6.28, e = 0.1 + hash(i * 5.1) * 1.2, p = proj(C.x + Math.cos(a) * Math.cos(e) * 1000, C.y + Math.sin(e) * 1000, C.z + Math.sin(a) * Math.cos(e) * 1000);
    if (p) { ctx.fillStyle = `rgba(255,255,255,${WX.night * (0.4 + 0.5 * hash(i))})`; ctx.fillRect(p[0], p[1], 1.6, 1.6); }
  }
  // sun / moon
  if (WX.storm < 0.9 && WX.gold < 0.05) {
    const sp = proj(C.x - 600, C.y + 700, C.z - 900);
    if (sp) additive(() => { glow(GLOW_WARM, sp[0], sp[1], 260, 0.55 * (1 - WX.storm) * (1 - WX.night)); glow(GLOW_W, sp[0], sp[1], 60, 0.9 * (1 - WX.storm) * (1 - WX.night)); });
  }
}

// ---------------------------------------------------------------- clouds
const CLOUDS = [];
let CLOUD_TEX = [];
function makeCloudTex(top, bot, seed) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  const blobs = [];
  for (let i = 0; i < 11; i++) { const x = 90 + hash(seed + i * 1.7) * 332, r = 46 + hash(seed + i * 2.9) * 58 * (1 - Math.abs(x - 256) / 400); blobs.push([x, 190 - r * (0.55 + 0.4 * hash(seed + i * 4.1)), r]); }
  blobs.sort((a, b) => a[1] - b[1]);
  for (const [x, y, r] of blobs) {
    const gr = g.createLinearGradient(0, y - r, 0, y + r);
    gr.addColorStop(0, rgb(top)); gr.addColorStop(1, rgb(bot));
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  g.globalCompositeOperation = 'destination-in';
  const fade = g.createLinearGradient(0, 160, 0, 250); fade.addColorStop(0, 'rgba(0,0,0,1)'); fade.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = fade; g.fillRect(0, 0, 512, 256);
  return c;
}
function initClouds() {
  const pal = [[[255, 255, 255], [196, 212, 232]], [[98, 104, 120], [44, 48, 60]], [[255, 226, 196], [214, 150, 150]]];
  CLOUD_TEX = pal.map(([a, b]) => [0, 1, 2].map(s => makeCloudTex(a, b, s * 31 + 7)));
  for (let k = 0; k < 340; k++) {
    const r = Math.sqrt(hash(k * 2.1)), a = hash(k * 3.7) * 6.28;
    const x = Math.cos(a) * r * 520, z = Math.sin(a) * r * 520 + 40;
    CLOUDS.push({ x, y: 122 + hash(k * 5.9) * 18, z, s: 22 + hash(k * 7.3) * 24, v: k % 3 });
  }
}
function cloudItem(cl, t) {
  const y = cl.y, x = cl.x + Math.sin(t * 0.05 + cl.v) * 3;
  const d = dist3(x, y, cl.z);
  return { depth: d, z: cl.z, draw() {
    const p = proj(x, y, cl.z); if (!p) return;
    const sc = C.f / p[2], w = cl.s * sc; if (w < 2) return;
    if (p[0] + w < -50 || p[0] - w > W + 50 || p[1] - w * 0.5 > H + 50 || p[1] + w * 0.25 < -50) return;
    const fk = clamp(fogK(d) * 0.85);
    const wd = 1 - WX.storm, ws = WX.storm * (1 - WX.gold), wg = WX.gold;
    const near = clamp(1 - (d - cl.s * 0.4) / (cl.s * 0.8));
    const al = (1 - fk) * (1 - near * 0.85);
    if (al <= 0.01) return;
    for (const [tex, a] of [[CLOUD_TEX[0][cl.v], wd * (1 - wg)], [CLOUD_TEX[1][cl.v], ws], [CLOUD_TEX[2][cl.v], wg]]) {
      if (a < 0.02) continue;
      ctx.globalAlpha = a * al; ctx.drawImage(tex, p[0] - w, p[1] - w * 0.75, w * 2, w);
    }
    ctx.globalAlpha = 1;
  } };
}

// ---------------------------------------------------------------- balloons
const BAL_COLS = [[255, 64, 140], [255, 204, 36], [56, 196, 255], [255, 70, 60], [150, 236, 80], [178, 104, 255]];
function drawBalloon(p, r, col, opt = {}) {
  const q = proj(p[0], p[1], p[2]); if (!q) return null;
  const sc = C.f / q[2], R = r * sc * (1 - 0.55 * (opt.def || 0)); if (R < 0.6) return q;
  const fk = fogK(q[2]) * 0.8, c = mix(mix(col, [70, 70, 86], WX.storm * 0.35), FOG.col, fk);
  const a = opt.a ?? 1, sq = 1 + 0.15 * (1 - (opt.def || 0)), wob = opt.def ? Math.sin(opt.t * 9 + r * 30) * 0.08 * opt.def : 0;
  ctx.globalAlpha = a;
  if (R < 2.5) { ctx.fillStyle = rgb(c); ctx.beginPath(); ctx.arc(q[0], q[1], R, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; return q; }
  ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(opt.rot || 0);
  ctx.beginPath(); ctx.ellipse(0, 0, R * (1 + wob), R * sq * (1 - wob), 0, 0, Math.PI * 2);
  ctx.fillStyle = rgb(mix(c, [0, 0, 0], 0.55)); ctx.lineWidth = Math.max(1, R * 0.08); ctx.strokeStyle = rgb(mix(c, [0, 0, 0], 0.6));
  const gr = ctx.createRadialGradient(-R * 0.35, -R * 0.45, R * 0.05, 0, 0, R * 1.15);
  gr.addColorStop(0, rgb(mix(c, [255, 255, 255], 0.55))); gr.addColorStop(0.35, rgb(c)); gr.addColorStop(1, rgb(mix(c, [0, 0, 0], 0.4)));
  ctx.fillStyle = gr; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-R * 0.14, R * sq); ctx.lineTo(R * 0.14, R * sq); ctx.lineTo(0, R * sq - R * 0.12); ctx.closePath(); ctx.fillStyle = rgb(mix(c, [0, 0, 0], 0.3)); ctx.fill();
  if (R > 6) { ctx.beginPath(); ctx.ellipse(-R * 0.36, -R * 0.42, R * 0.16, R * 0.26, -0.5, 0, Math.PI * 2); ctx.fillStyle = `rgba(255,255,255,${0.6 * (1 - fk) * (1 - (opt.def || 0) * 0.6)})`; ctx.fill(); }
  ctx.restore(); ctx.globalAlpha = 1;
  return q;
}
// bundle above anchor point A: n balloons, string len L
function bundlePts(A, n, t, seed, L = 1.15, wind = 0) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.28 + seed, rr = n > 1 ? 0.26 : 0;
    const sw = Math.sin(t * 1.7 + seed + i) * 0.08 + wind * 0.5;
    out.push([A[0] + Math.cos(a) * rr + sw, A[1] + L + (i % 2) * 0.16 + Math.sin(t * 2.3 + i + seed) * 0.03, A[2] + Math.sin(a) * rr * 0.7 + Math.cos(t * 1.3 + seed) * 0.05]);
  }
  return out;
}
function drawBundle(A, b, t, opt = {}) {
  const n = b.n, pts = bundlePts(A, n, t, b.seed, b.L || 1.15, opt.wind || 0);
  const alive = opt.alive ?? n;
  const qa = proj(A[0], A[1], A[2]); if (!qa) return;
  const order = pts.map((p, i) => [p, i]).sort((u, v) => dist3(...v[0]) - dist3(...u[0]));
  for (const [p, i] of order) {
    if (i >= alive) continue;
    const r = (b.r || 0.3), bot = [p[0], p[1] - r * 1.1 * (1 - 0.55 * (opt.def || 0)), p[2]];
    const qb = proj(...bot);
    if (qb) { ctx.beginPath(); ctx.moveTo(qa[0], qa[1]); ctx.quadraticCurveTo((qa[0] + qb[0]) / 2 + 4 * Math.sin(t * 3 + i), (qa[1] + qb[1]) / 2, qb[0], qb[1]); ctx.strokeStyle = `rgba(250,250,250,${0.75 * (1 - fogK(qa[2]) * 0.8)})`; ctx.lineWidth = Math.max(0.6, 0.012 * C.f / qa[2]); ctx.stroke(); }
    drawBalloon(p, r, BAL_COLS[b.cols[i % b.cols.length]], { def: opt.def, t, a: opt.a });
  }
  return pts;
}
// pop burst
function drawPop(p, k, col) {
  const q = proj(p[0], p[1], p[2]); if (!q || k < 0 || k > 1) return;
  const sc = C.f / q[2], R = 0.3 * sc * (1 + 2.2 * easeOut(k));
  ctx.save(); ctx.translate(q[0], q[1]); ctx.globalAlpha = 1 - k;
  ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(1, 0.05 * sc * (1 - k)); ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28 + 0.3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * R * 0.5, Math.sin(a) * R * 0.5); ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R); ctx.stroke(); }
  ctx.fillStyle = rgb(col);
  for (let i = 0; i < 9; i++) { const a = i * 2.39, rr = R * (0.6 + 0.5 * hash(i)), s = Math.max(1, 0.06 * sc); ctx.save(); ctx.translate(Math.cos(a) * rr, Math.sin(a) * rr + k * k * 0.6 * sc); ctx.rotate(a + k * 6); ctx.fillRect(-s, -s * 0.5, s * 2, s); ctx.restore(); }
  ctx.restore(); ctx.globalAlpha = 1;
  if (k < 0.3) additive(() => glow(GLOW_W, q[0], q[1], R * 1.4, 0.6 * (1 - k / 0.3)));
}

// ---------------------------------------------------------------- the stall FREE MOTIVATION + the DISCIPLINE sign
const STALL = { x: 6.6, z: 5.2 };
let SIGN_TEX = null, DISC_TEX = null;
function textTex(lines, w, h, bg, fg, font, border) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  if (border) { g.strokeStyle = border; g.lineWidth = h * 0.07; g.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1); }
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((ln, i) => { g.font = ln[1] || font; g.fillText(ln[0], w / 2, h * (i + 0.5) / lines.length + h * 0.03); });
  return c;
}
function initProps() {
  SIGN_TEX = textTex([['FREE', '150px Anton'], ['MOTIVATION', '150px Anton']], 900, 420, '#fff7e8', '#e0284a', '150px Anton', '#e0284a');
  const c = document.createElement('canvas'); c.width = 900; c.height = 260; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 260); gr.addColorStop(0, '#9a6a40'); gr.addColorStop(1, '#6e4626'); g.fillStyle = gr; g.fillRect(0, 0, 900, 260);
  g.strokeStyle = 'rgba(40,22,10,0.35)'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(0, 20 + i * 27 + hash(i) * 8); g.bezierCurveTo(300, 10 + i * 27, 600, 30 + i * 27, 900, 18 + i * 27); g.stroke(); }
  g.font = '170px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2a170a'; g.fillText('DISCIPLINE', 450, 140); g.fillStyle = '#fff1d6'; g.fillText('DISCIPLINE', 450, 132);
  DISC_TEX = c;
}
function texQuad(tex, tl, tr, bl, alpha = 1) {
  const a = proj(...tl), b = proj(...tr), c = proj(...bl); if (!a || !b || !c) return;
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.transform((b[0] - a[0]) / tex.width, (b[1] - a[1]) / tex.width, (c[0] - a[0]) / tex.height, (c[1] - a[1]) / tex.height, a[0], a[1]);
  ctx.drawImage(tex, 0, 0); ctx.restore();
}
const STALL_BAL = [];
for (let i = 0; i < 26; i++) STALL_BAL.push([STALL.x - 1.9 + (hash(i * 3.1) - 0.5) * 1.3, 3.6 + hash(i * 4.3) * 1.6, STALL.z - 0.2 + (hash(i * 5.7) - 0.5) * 0.9, i % 6]);
function stallItem(t, taken) {
  const X = STALL.x, Z = STALL.z;
  return { depth: dist3(X, 1.5, Z), draw() {
    const d = dist3(X, 1.5, Z), wood = mix([150, 98, 58], [60, 56, 60], WX.storm);
    for (const sx of [-1.2, 1.2]) drawBox(X + sx - 0.06, 0, Z - 0.06, X + sx + 0.06, 2.4, Z + 0.06, wood);
    drawBox(X - 1.3, 0, Z, X + 1.3, 1.05, Z + 0.8, mix([236, 228, 212], [80, 80, 90], WX.storm), { top: 1.15, front: 1, side: 0.8 });
    // red stripes on the counter
    for (let i = 0; i < 6; i++) if (C.z > Z + 0.8) fillPoly([[X - 1.3 + i * 0.4333 + 0.11, 0.05, Z + 0.801], [X - 1.3 + i * 0.4333 + 0.32, 0.05, Z + 0.801], [X - 1.3 + i * 0.4333 + 0.32, 1.0, Z + 0.801], [X - 1.3 + i * 0.4333 + 0.11, 1.0, Z + 0.801]], rgb(fogC([220, 40, 70], d)));
    // awning: alternating stripes, sloping toward the front
    for (let i = 0; i < 8; i++) {
      const x0 = X - 1.4 + i * 0.35, x1 = x0 + 0.35;
      fillPoly([[x0, 2.45, Z - 0.1], [x1, 2.45, Z - 0.1], [x1, 2.05, Z + 1.15], [x0, 2.05, Z + 1.15]], rgb(fogC(i % 2 ? [255, 250, 240] : [226, 44, 74], d)));
      const sc = [[x0, 2.05, Z + 1.15], [x1, 2.05, Z + 1.15], [x1, 1.9, Z + 1.15], [x0, 1.9, Z + 1.15]];
      if (C.z > Z + 1.15) { const s = clipPoly(sc); if (s.length > 3) { ctx.beginPath(); ctx.moveTo(s[0][0], s[0][1]); ctx.lineTo(s[1][0], s[1][1]); const m = proj(x0 + 0.175, 1.86, Z + 1.15); if (m) ctx.quadraticCurveTo(m[0], m[1] + 4, s[3][0], s[3][1]); ctx.closePath(); ctx.fillStyle = rgb(fogC(i % 2 ? [255, 250, 240] : [226, 44, 74], d)); ctx.fill(); } }
    }
    // sign board on top
    drawBox(X - 1.25, 2.45, Z - 0.12, X + 1.25, 3.62, Z - 0.04, [250, 242, 228]);
    if (C.z > Z) texQuad(SIGN_TEX, [X + 1.22, 3.6, Z - 0.035], [X - 1.22, 3.6, Z - 0.035], [X + 1.22, 2.47, Z - 0.035]);
    additive(() => { const p = proj(X, 3.0, Z); if (p) glow(GLOW_WARM, p[0], p[1], 2.2 * C.f / p[2], 0.12 * (1 - WX.storm)); });
    // the balloon cloud tied to the stall
    const n = STALL_BAL.length - Math.floor(taken);
    const knot = proj(X - 1.25, 1.05, Z + 0.4);
    const L = STALL_BAL.slice(0, Math.max(0, n)).map(b => [b, dist3(b[0], b[1], b[2])]).sort((p, q) => q[1] - p[1]);
    for (const [b] of L) {
      const sw = Math.sin(t * 1.3 + b[0] * 5) * 0.06, p = [b[0] + sw, b[1] + Math.sin(t * 2 + b[2] * 9) * 0.03, b[2]];
      const q = proj(p[0], p[1] - 0.33, p[2]);
      if (knot && q) { ctx.beginPath(); ctx.moveTo(knot[0], knot[1]); ctx.lineTo(q[0], q[1]); ctx.strokeStyle = 'rgba(250,250,250,0.55)'; ctx.lineWidth = Math.max(0.5, 0.01 * C.f / q[2]); ctx.stroke(); }
      drawBalloon(p, 0.3, BAL_COLS[b[3]], { t });
    }
  } };
}
const DSIGN = { x: -0.95, z: 0.95 };
function discSignItem() {
  return { depth: dist3(DSIGN.x, 1.2, DSIGN.z), draw() {
    const wood = mix([120, 80, 46], [56, 50, 52], WX.storm);
    drawBox(DSIGN.x - 0.05, 0, DSIGN.z - 0.05, DSIGN.x + 0.05, 1.5, DSIGN.z + 0.05, wood);
    drawBox(DSIGN.x - 0.62, 1.12, DSIGN.z + 0.05, DSIGN.x + 0.62, 1.5, DSIGN.z + 0.1, wood);
    if (C.z > DSIGN.z) texQuad(DISC_TEX, [DSIGN.x + 0.6, 1.49, DSIGN.z + 0.105], [DSIGN.x - 0.6, 1.49, DSIGN.z + 0.105], [DSIGN.x + 0.6, 1.13, DSIGN.z + 0.105]);
  } };
}

// ---------------------------------------------------------------- rain + lightning
function drawRain(t, k, wind = 0.25) {
  if (k <= 0.01) return;
  ctx.save(); ctx.lineCap = 'round';
  const n = Math.floor(320 * k);
  for (let i = 0; i < n; i++) {
    const depth = hash(i * 1.37), sp = 1500 + depth * 1300, L = 18 + depth * 46;
    const x0 = hash(i * 2.11) * (W + 300) - 150, y = ((hash(i * 3.7) * (H + 300) + t * sp) % (H + 300)) - 150;
    const x = x0 + (y + 150) * wind;
    ctx.strokeStyle = `rgba(200,214,240,${(0.12 + 0.3 * depth) * k})`; ctx.lineWidth = 0.6 + depth * 1.4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - L * wind, y - L); ctx.stroke();
  }
  ctx.restore();
}
function drawBolt(seed, x0, y0, y1, a) {
  if (a <= 0.01) return;
  const pts = [[x0, y0]]; let x = x0;
  for (let i = 1; i <= 14; i++) { x += (hash(seed + i * 1.3) - 0.5) * 70; pts.push([x, lerp(y0, y1, i / 14)]); }
  additive(() => {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [w, al] of [[14, 0.15], [6, 0.4], [2.2, 1]]) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const p of pts) ctx.lineTo(p[0], p[1]); ctx.strokeStyle = `rgba(210,225,255,${al * a})`; ctx.lineWidth = w; ctx.stroke(); }
    const b = pts[6]; ctx.beginPath(); ctx.moveTo(b[0], b[1]); let bx = b[0];
    for (let i = 1; i < 6; i++) { bx += 18 + hash(seed * 3 + i) * 30; ctx.lineTo(bx, b[1] + i * 26); }
    ctx.strokeStyle = `rgba(210,225,255,${0.7 * a})`; ctx.lineWidth = 1.6; ctx.stroke();
  });
}

// ---------------------------------------------------------------- characters
const HERO_COL = [255, 128, 40], HERO_OUT = [70, 26, 4];
const LG_COL = [126, 38, 46];
// limb on a ladder: offset o (0/1), rung offset k -> rung index and lift 0..1
function limbRung(c, o, k, mv = 0.5) { const u = (c + o) / 2, n = Math.floor(u), f = u - n; return { r: 2 * (n + ease(f / mv)) + k, lift: f < mv ? Math.sin(Math.PI * f / mv) : 0 }; }
const BODY_Z = 0.5;
// climber on the ladder at pelvis height py (x offset lx for a second ladder user)
function climbSpec(py, o = {}) {
  const c = py / RS + (o.ph || 0), lx = o.x || 0;
  const hR = limbRung(c, 0, 2), hL = limbRung(c, 1, 1), fL = limbRung(c, 0, -3), fR = limbRung(c, 1, -4);
  const hand = (lr, sx) => [lx + sx * 0.17, lr.r * RS + 0.03 + 0.06 * lr.lift, LAD_Z + 0.03 + 0.12 * lr.lift];
  const foot = (lr, sx) => [lx + sx * 0.12, lr.r * RS + 0.04 + 0.05 * lr.lift, LAD_Z + 0.07 + 0.1 * lr.lift];
  const sway = 0.035 * Math.sin(c * Math.PI / 2);
  const sp = { x: lx + sway, y: py, z: BODY_Z, h: -90, col: o.col || WORKER, out: o.out, noLod: 1, noShadow: 1, keepNear: 1,
    pose: P({ lean: 9, neck: o.neck ?? -14, ground: 0, lt: 30, lk: 60, rt: 30, rk: 60, lsa: 150, rsa: 150, lea: 30, rea: 30, lab: 20, rab: 20 }),
    ik: { R: hand(hR, 1), L: hand(hL, -1), FR: foot(fR, 1), FL: foot(fL, -1), poleR: [0.45, -1, 0.5], poleL: [-0.45, -1, 0.5], poleFR: [0.45, 0.5, -0.75], poleFL: [-0.45, 0.5, -0.75] } };
  return sp;
}
// hanging under balloons: anchor A (hand point), mode 'happy' | 'laugh' | 'scared'
function hangSpec(A, t, s, mode = 'happy') {
  const sw = Math.sin(t * 2.2 + s.ph), sw2 = Math.sin(t * 3.1 + s.ph * 2);
  const h = s.h ?? 90;
  const sp = { x: A[0] - 0.05 * sw, y: A[1] - 1.12, z: A[2], h, col: s.col || WORKER, out: s.out, noLod: 1, noShadow: 1, keepNear: s.keepNear };
  const base = { ground: 0, lean: 4 * sw, lt: 18 + 14 * sw, lk: 30 + 20 * sw2, rt: 8 - 14 * sw, rk: 24 - 16 * sw2, neck: -10 };
  if (mode === 'laugh') {
    const k = Math.abs(Math.sin(t * 7.5 + s.ph));
    sp.pose = P(Object.assign(base, { lean: -12 - 10 * k, neck: -24 - 12 * k, lsa: 80, lea: 6, lab: 4 }));
    sp.ik = { R: A, poleR: [0, -1, 1] };
  } else if (mode === 'scared') {
    const kk = Math.sin(t * 6 + s.ph), kk2 = Math.sin(t * 7.3 + s.ph * 2);
    sp.pose = P(Object.assign(base, { neck: -38 + 10 * Math.sin(t * 1.3 + s.ph), lean: 6 * sw, lt: 30 + 30 * kk, lk: 50 + 30 * kk2, rt: 20 - 30 * kk, rk: 46 - 25 * kk2 }));
    sp.ik = { R: [A[0] + 0.04, A[1], A[2]], L: [A[0] - 0.04, A[1] - 0.03, A[2]], poleR: [1, -1, 0.4], poleL: [-1, -1, 0.4] };
  } else {
    sp.pose = P(Object.assign(base, { lsa: 40 + 30 * sw2, lea: 50, lab: 30 }));
    sp.ik = { R: A, poleR: [0, -1, 1] };
  }
  return sp;
}
function fallSpec(p, t, s) {
  const a = Math.sin(t * 13 + s.ph), b = Math.sin(t * 11 + s.ph * 3);
  return { x: p[0], y: p[1], z: p[2], h: s.h ?? 90, col: s.col || WORKER, out: s.out, noLod: 1, noShadow: 1, keepNear: s.keepNear,
    pose: P({ ground: 0, rot: 14 * Math.sin(t * 2 + s.ph), side: 10 * Math.sin(t * 1.7 + s.ph), lean: -8, neck: -30, lsa: 160 + 25 * a, rsa: 160 - 25 * a, lea: 30, rea: 30, lab: 40, rab: 40, lt: 30 + 30 * b, lk: 60, rt: 10 - 30 * b, rk: 50 }) };
}
