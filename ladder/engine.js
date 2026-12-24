// Motivation Fades — engine: camera, projection, sprites, fog, stickman rig
'use strict';
const W = 720, H = 1280, DEG = Math.PI / 180;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const easeOut = t => { t = clamp(t); return 1 - (1 - t) * (1 - t); };
const easeIn = t => { t = clamp(t); return t * t; };
const easeOut3 = t => { t = clamp(t); return 1 - Math.pow(1 - t, 3); };
function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function noise1(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; }
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const rgb = c => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
let ctx = null;
function setCtx(c) { ctx = c; }

// ---------------------------------------------------------------- camera
const C = { x: 0, y: 0, z: 0, f: 1, yaw: 0, pitch: 0, roll: 0, r0: 1, r1: 0, r2: 0, u0: 0, u1: 1, u2: 0, f0: 0, f1: 0, f2: 1 };
function look(px, py, pz, tx, ty, tz, fov, roll = 0) {
  const dx = tx - px, dy = ty - py, dz = tz - pz;
  return { x: px, y: py, z: pz, yaw: Math.atan2(dx, dz) / DEG, pitch: Math.atan2(-dy, Math.hypot(dx, dz)) / DEG, fov, roll };
}
function setCam(o) {
  C.x = o.x; C.y = o.y; C.z = o.z; C.yaw = o.yaw * DEG; C.pitch = o.pitch * DEG; C.roll = (o.roll || 0) * DEG;
  C.f = (H / 2) / Math.tan((o.fov || 55) * DEG / 2);
  const cy = Math.cos(C.yaw), sy = Math.sin(C.yaw), cp = Math.cos(C.pitch), sp = Math.sin(C.pitch);
  const f = [sy * cp, -sp, cy * cp], r = [cy, 0, -sy];
  const u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]];
  const cr = Math.cos(C.roll), sr = Math.sin(C.roll);
  C.r0 = r[0] * cr + u[0] * sr; C.r1 = r[1] * cr + u[1] * sr; C.r2 = r[2] * cr + u[2] * sr;
  C.u0 = u[0] * cr - r[0] * sr; C.u1 = u[1] * cr - r[1] * sr; C.u2 = u[2] * cr - r[2] * sr;
  C.f0 = f[0]; C.f1 = f[1]; C.f2 = f[2];
}
function proj(x, y, z) {
  const dx = x - C.x, dy = y - C.y, dz = z - C.z, zc = dx * C.f0 + dy * C.f1 + dz * C.f2;
  if (zc < 0.05) return null;
  const k = C.f / zc;
  return [W / 2 + (dx * C.r0 + dy * C.r1 + dz * C.r2) * k, H / 2 - (dx * C.u0 + dy * C.u1 + dz * C.u2) * k, zc];
}
function toCam(p) {
  const dx = p[0] - C.x, dy = p[1] - C.y, dz = p[2] - C.z;
  return [dx * C.r0 + dy * C.r1 + dz * C.r2, dx * C.u0 + dy * C.u1 + dz * C.u2, dx * C.f0 + dy * C.f1 + dz * C.f2];
}
function clipPoly(pts) {
  const cam = pts.map(toCam), NEAR = 0.08, out = [];
  for (let i = 0; i < cam.length; i++) {
    const a = cam[i], b = cam[(i + 1) % cam.length], ain = a[2] >= NEAR, bin = b[2] >= NEAR;
    if (ain) out.push(a);
    if (ain !== bin) { const t = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]); }
  }
  return clip2D(out.map(c => [W / 2 + c[0] * C.f / c[2], H / 2 - c[1] * C.f / c[2]]));
}
function clip2D(poly) {
  // Sutherland–Hodgman against an enlarged screen rect (avoids huge coordinates in paths/clips)
  const M = 400, edges = [[0, -M, 1], [0, W + M, -1], [1, -M, 1], [1, H + M, -1]];
  let P = poly;
  for (const [ax, v, sg] of edges) {
    if (!P.length) break;
    const out = [];
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length], ain = (a[ax] - v) * sg >= 0, bin = (b[ax] - v) * sg >= 0;
      if (ain) out.push(a);
      if (ain !== bin) { const t = (v - a[ax]) / (b[ax] - a[ax]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    }
    P = out;
  }
  return P;
}
function clipOutside(poly) {
  ctx.save(); ctx.beginPath(); ctx.rect(-60, -60, W + 120, H + 120);
  ctx.moveTo(poly[0][0], poly[0][1]); for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i][0], poly[i][1]); ctx.closePath();
  ctx.clip('evenodd');
}
function pathPoly(s) { ctx.beginPath(); ctx.moveTo(s[0][0], s[0][1]); for (let i = 1; i < s.length; i++) ctx.lineTo(s[i][0], s[i][1]); ctx.closePath(); }
function fillPoly(pts, style) { const s = clipPoly(pts); if (s.length < 3) return null; pathPoly(s); ctx.fillStyle = style; ctx.fill(); return s; }
function line3(a, b, style, w) {
  let ca = toCam(a), cb = toCam(b); const N = 0.08;
  if (ca[2] < N && cb[2] < N) return;
  if (ca[2] < N) { const t = (N - ca[2]) / (cb[2] - ca[2]); ca = [ca[0] + (cb[0] - ca[0]) * t, ca[1] + (cb[1] - ca[1]) * t, N]; }
  if (cb[2] < N) { const t = (N - cb[2]) / (ca[2] - cb[2]); cb = [cb[0] + (ca[0] - cb[0]) * t, cb[1] + (ca[1] - cb[1]) * t, N]; }
  ctx.beginPath(); ctx.moveTo(W / 2 + ca[0] * C.f / ca[2], H / 2 - ca[1] * C.f / ca[2]);
  ctx.lineTo(W / 2 + cb[0] * C.f / cb[2], H / 2 - cb[1] * C.f / cb[2]);
  ctx.strokeStyle = style; ctx.lineWidth = w; ctx.stroke();
}
const horizonY = () => H / 2 - C.f * Math.tan(C.pitch);

// ---------------------------------------------------------------- sprites
function makeGlow(col, size = 128, hard = 0) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gr.addColorStop(0, rgba(col, 1)); gr.addColorStop(0.15 + hard, rgba(col, 0.55)); gr.addColorStop(0.45, rgba(col, 0.16)); gr.addColorStop(1, rgba(col, 0));
  g.fillStyle = gr; g.fillRect(0, 0, size, size); return c;
}
let GLOW_W, GLOW_G, GLOW_R, GLOW_WARM, GLOW_BLUE, SHADOW, GRAIN;
function initSprites() {
  GLOW_W = makeGlow([255, 255, 255]); GLOW_G = makeGlow([255, 196, 60]); GLOW_R = makeGlow([255, 40, 50], 128, 0.05);
  GLOW_WARM = makeGlow([255, 225, 160]); GLOW_BLUE = makeGlow([180, 195, 255]);
  SHADOW = document.createElement('canvas'); SHADOW.width = SHADOW.height = 64; const s = SHADOW.getContext('2d');
  const gr = s.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,0.75)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.4)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  s.fillStyle = gr; s.fillRect(0, 0, 64, 64);
  GRAIN = document.createElement('canvas'); GRAIN.width = 256; GRAIN.height = 256; const g = GRAIN.getContext('2d'); const id = g.createImageData(256, 256);
  for (let i = 0; i < id.data.length; i += 4) { const v = (hash(i * 0.37) * 255) | 0; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
  g.putImageData(id, 0, 0);
}
function glow(img, x, y, r, a) { if (a <= 0.003 || r < 0.5) return; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(img, x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; }
function additive(fn) { ctx.globalCompositeOperation = 'lighter'; fn(); ctx.globalCompositeOperation = 'source-over'; }

// ---------------------------------------------------------------- fog
const FOG = { col: [40, 44, 58], dens: 0.03 };
function fogK(d) { return 1 - Math.exp(-d * FOG.dens); }
function fogC(col, d, k = 1) { return mix(col, FOG.col, fogK(d) * k); }
const dist3 = (x, y, z) => Math.hypot(x - C.x, y - C.y, z - C.z);

// ---------------------------------------------------------------- boxes
// axis-aligned box, flat shaded visible faces; opt: {top, front, side, back, bottom, edge, ew, grad, gradCol, alpha}
function drawBox(x0, y0, z0, x1, y1, z1, col, opt = {}) {
  const F = [];
  if (C.y > y1) F.push([[[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], opt.top ?? 1.3, 0]);
  if (C.y < y0) F.push([[[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], opt.bottom ?? 0.45, 0]);
  if (C.z < z0) F.push([[[x0, y1, z0], [x1, y1, z0], [x1, y0, z0], [x0, y0, z0]], opt.front ?? 1.0, 1]);
  if (C.z > z1) F.push([[[x1, y1, z1], [x0, y1, z1], [x0, y0, z1], [x1, y0, z1]], opt.back ?? 0.7, 1]);
  if (C.x < x0) F.push([[[x0, y1, z1], [x0, y1, z0], [x0, y0, z0], [x0, y0, z1]], opt.side ?? 0.78, 1]);
  if (C.x > x1) F.push([[[x1, y1, z0], [x1, y1, z1], [x1, y0, z1], [x1, y0, z0]], opt.side ?? 0.78, 1]);
  const out = [];
  for (const [pts, k, vert] of F) {
    const cx = (pts[0][0] + pts[2][0]) / 2, cy = (pts[0][1] + pts[2][1]) / 2, cz = (pts[0][2] + pts[2][2]) / 2;
    const d = dist3(cx, cy, cz);
    const base = [col[0] * k, col[1] * k, col[2] * k];
    const s = clipPoly(pts); if (s.length < 3) continue;
    pathPoly(s);
    if (vert && opt.grad) {
      const a = proj((pts[0][0] + pts[1][0]) / 2, pts[0][1], (pts[0][2] + pts[1][2]) / 2), b = proj((pts[2][0] + pts[3][0]) / 2, pts[2][1], (pts[2][2] + pts[3][2]) / 2);
      if (a && b) {
        const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
        g.addColorStop(0, rgba(fogC(base, d), opt.alpha ?? 1)); g.addColorStop(1, rgba(mix(fogC(base, d), opt.gradCol || [0, 0, 0], opt.grad), opt.alpha ?? 1));
        ctx.fillStyle = g;
      } else ctx.fillStyle = rgba(fogC(base, d), opt.alpha ?? 1);
    } else ctx.fillStyle = rgba(fogC(base, d), opt.alpha ?? 1);
    ctx.fill();
    if (opt.edge) { ctx.strokeStyle = opt.edge; ctx.lineWidth = opt.ew || 1; ctx.lineJoin = 'round'; ctx.stroke(); }
    out.push(s);
  }
  return out;
}
// polyline through 3D points
function poly3(pts, style, w, close = false) {
  const s = []; for (const p of pts) { const q = proj(p[0], p[1], p[2]); if (!q) return; s.push(q); }
  ctx.beginPath(); ctx.moveTo(s[0][0], s[0][1]); for (let i = 1; i < s.length; i++) ctx.lineTo(s[i][0], s[i][1]);
  if (close) ctx.closePath();
  ctx.strokeStyle = style; ctx.lineWidth = w; ctx.stroke();
}
// circle in a plane: center c, axes u,v (unit vectors), radius r -> screen points
function ring3(c, u, v, r, n = 28) {
  const s = [];
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, ca = Math.cos(a) * r, sa = Math.sin(a) * r; const q = proj(c[0] + u[0] * ca + v[0] * sa, c[1] + u[1] * ca + v[1] * sa, c[2] + u[2] * ca + v[2] * sa); if (!q) return null; s.push(q); }
  return s;
}
function pathPts(s, close) { ctx.beginPath(); ctx.moveTo(s[0][0], s[0][1]); for (let i = 1; i < s.length; i++) ctx.lineTo(s[i][0], s[i][1]); if (close) ctx.closePath(); }

// gold coin facing camera (slightly tilted ellipse)
const GOLD = [255, 198, 52], GOLD_D = [168, 104, 14], GOLD_HI = [255, 246, 196];
function drawCoin(x, y, z, r, opt = {}) {
  const p = proj(x, y, z); if (!p) return;
  const sc = C.f / p[2], R = r * sc; if (R < 0.4) return;
  const fk = opt.fk ?? fogK(p[2]) * 0.6, sq = opt.sq ?? 0.82, rot = opt.rot || 0;
  if (R < 1.6) {
    ctx.fillStyle = rgba(mix(GOLD, FOG.col, fk), opt.a ?? 1); ctx.fillRect(p[0] - R, p[1] - R, R * 2, R * 2);
  } else {
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(rot); ctx.scale(1, sq);
    ctx.globalAlpha = opt.a ?? 1;
    ctx.beginPath(); ctx.arc(0, R * 0.12, R, 0, Math.PI * 2); ctx.fillStyle = rgb(mix(GOLD_D, FOG.col, fk)); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fillStyle = rgb(mix(GOLD, FOG.col, fk)); ctx.fill();
    if (R > 4) {
      ctx.beginPath(); ctx.arc(0, 0, R * 0.68, 0, Math.PI * 2); ctx.strokeStyle = rgba(mix(GOLD_D, FOG.col, fk), 0.7); ctx.lineWidth = Math.max(0.6, R * 0.1); ctx.stroke();
      ctx.beginPath(); ctx.arc(-R * 0.3, -R * 0.32, R * 0.28, 0, Math.PI * 2); ctx.fillStyle = rgba(GOLD_HI, 0.75 * (1 - fk)); ctx.fill();
    }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  if (opt.glow !== 0) additive(() => glow(GLOW_G, p[0], p[1], Math.max(3, R * (opt.gr || 3.2)), (opt.glow ?? 0.45) * (1 - fk) * (opt.a ?? 1)));
}
function sparkle(x, y, s, a, col = [255, 250, 220]) {
  if (a <= 0.01 || s < 0.5) return;
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = rgb(col);
  ctx.beginPath(); ctx.moveTo(0, -s); ctx.quadraticCurveTo(0, 0, s, 0); ctx.quadraticCurveTo(0, 0, 0, s); ctx.quadraticCurveTo(0, 0, -s, 0); ctx.quadraticCurveTo(0, 0, 0, -s); ctx.fill();
  ctx.restore(); ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------- stickman rig
const SK = { th: 0.46, sh: 0.46, to: 0.56, ua: 0.34, fa: 0.34, hr: 0.155, hip: 0.075, shl: 0.115, limb: 0.085, torso: 0.1 };
const POSE0 = { lean: 0, neck: 0, lt: 0, lk: 0, rt: 0, rk: 0, lsa: 0, lea: 0, rsa: 0, rea: 0, lab: 0, rab: 0, rot: 0, dy: 0, ground: 1, side: 0 };
function P(o) { return Object.assign({}, POSE0, o); }
function blend(a, b, t) {
  if (t <= 0) return a; if (t >= 1) return b;
  const o = {}; for (const k in POSE0) o[k] = lerp(a[k] === undefined ? POSE0[k] : a[k], b[k] === undefined ? POSE0[k] : b[k], t);
  return o;
}
const STAND = P({ lsa: 3, rsa: 3, lea: 8, rea: 8, lab: 7, rab: 7, lt: 2, rt: -2, lk: 3, rk: 3, neck: 4 });
function walkPose(ph, amp = 24, armAmp = 22, lean = 4) {
  const a = Math.sin(ph * 2 * Math.PI), c = Math.cos(ph * 2 * Math.PI);
  return P({ lean, neck: 4, lt: amp * a, rt: -amp * a, lk: 5 + 28 * Math.max(0, c), rk: 5 + 28 * Math.max(0, -c), lsa: -armAmp * a, rsa: armAmp * a, lea: 16, rea: 16, lab: 6, rab: 6 });
}
function runPose(ph, k = 1) {
  const a = Math.sin(ph * 2 * Math.PI), c = Math.cos(ph * 2 * Math.PI);
  return P({ lean: 14 * k, neck: -4, lt: 42 * a * k, rt: -42 * a * k, lk: 12 + 70 * Math.max(0, c) * k, rk: 12 + 70 * Math.max(0, -c) * k, lsa: -48 * a * k, rsa: 48 * a * k, lea: 75, rea: 75, lab: 8, rab: 8, dy: 0.04 * Math.abs(c) * k });
}

// joints: 0 pelvis 1 neck 2 head 3 hipL 4 kneeL 5 footL 6 hipR 7 kneeR 8 footR 9 shL 10 elL 11 handL 12 shR 13 elR 14 handR
const JN = 15;
const LJ = new Float64Array(JN * 3);
function solveLocal(p) {
  const J = LJ; const set = (i, f, u, l) => { J[i * 3] = f; J[i * 3 + 1] = u; J[i * 3 + 2] = l; };
  const c = p.lean * DEG, tf = Math.sin(c), tu = Math.cos(c);
  set(0, 0, 0, 0);
  set(1, tf * SK.to, tu * SK.to, 0);
  const nk = (p.lean + p.neck) * DEG;
  set(2, tf * SK.to + Math.sin(nk) * 0.2, tu * SK.to + Math.cos(nk) * 0.2, 0);
  const leg = (th, kn, side, i) => {
    const a = th * DEG, b = (th - kn) * DEG;
    set(i, 0, 0, side * SK.hip);
    const kx = Math.sin(a) * SK.th, ky = -Math.cos(a) * SK.th;
    set(i + 1, kx, ky, side * SK.hip);
    set(i + 2, kx + Math.sin(b) * SK.sh, ky - Math.cos(b) * SK.sh, side * SK.hip);
  };
  leg(p.lt, p.lk, -1, 3); leg(p.rt, p.rk, 1, 6);
  const arm = (sa, ea, ab, side, i) => {
    const sx = tf * (SK.to - 0.05), sy = tu * (SK.to - 0.05), A = sa * DEG, B = (sa + ea) * DEG, ca = Math.cos(ab * DEG), sb = Math.sin(ab * DEG);
    set(i, sx, sy, side * SK.shl);
    const ex = sx + Math.sin(A) * SK.ua * ca, ey = sy - Math.cos(A) * SK.ua * ca, el = side * (SK.shl + sb * SK.ua);
    set(i + 1, ex, ey, el);
    set(i + 2, ex + Math.sin(B) * SK.fa * ca, ey - Math.cos(B) * SK.fa * ca, el + side * sb * SK.fa);
  };
  arm(p.lsa, p.lea, p.lab, -1, 9); arm(p.rsa, p.rea, p.rab, 1, 12);
  if (p.rot) {
    const r = p.rot * DEG, cr = Math.cos(r), sr = Math.sin(r);
    for (let i = 0; i < JN; i++) { const f = J[i * 3], u = J[i * 3 + 1]; J[i * 3] = f * cr + u * sr; J[i * 3 + 1] = -f * sr + u * cr; }
  }
  if (p.side) {
    const r = p.side * DEG, cr = Math.cos(r), sr = Math.sin(r);
    for (let i = 0; i < JN; i++) { const l = J[i * 3 + 2], u = J[i * 3 + 1]; J[i * 3 + 2] = l * cr + u * sr; J[i * 3 + 1] = -l * sr + u * cr; }
  }
  let lift = p.dy;
  if (p.ground) {
    let m = 1e9; for (const i of [5, 8, 4, 7, 0]) m = Math.min(m, J[i * 3 + 1] - (i === 0 ? 0.08 : 0.04));
    if (p.ground > 1) for (const i of [11, 14]) m = Math.min(m, J[i * 3 + 1] - 0.03);
    lift += -m;
  }
  return lift;
}
// two-bone IK: shoulder S, target T, pole hint -> [elbow, hand]
function ik2(S, T, a, b, pole) {
  const dx = T[0] - S[0], dy = T[1] - S[1], dz = T[2] - S[2], d = Math.max(1e-4, Math.hypot(dx, dy, dz));
  const u = [dx / d, dy / d, dz / d], dc = clamp(d, Math.abs(a - b) + 0.02, (a + b) * 0.998);
  const x = (a * a - b * b + dc * dc) / (2 * dc), h = Math.sqrt(Math.max(0, a * a - x * x));
  const pd = pole[0] * u[0] + pole[1] * u[1] + pole[2] * u[2];
  let n = [pole[0] - u[0] * pd, pole[1] - u[1] * pd, pole[2] - u[2] * pd]; const nl = Math.hypot(n[0], n[1], n[2]) || 1; n = [n[0] / nl, n[1] / nl, n[2] / nl];
  return [[S[0] + u[0] * x + n[0] * h, S[1] + u[1] * x + n[1] * h, S[2] + u[2] * x + n[2] * h], [S[0] + u[0] * dc, S[1] + u[1] * dc, S[2] + u[2] * dc]];
}

const SEGS = [[3, 4, 0], [4, 5, 0], [6, 7, 0], [7, 8, 0], [0, 1, 1], [9, 10, 0], [10, 11, 0], [12, 13, 0], [13, 14, 0]];
const LIMBS = [[3, 4, 5], [6, 7, 8], [0, 1], [9, 10, 11], [12, 13, 14]];
function buildFigure(a) {
  const lift = solveLocal(a.pose);
  const h = a.h * DEG, fx = Math.cos(h), fz = Math.sin(h), lx = -Math.sin(h), lz = Math.cos(h);
  const s = a.scale || 1;
  const WJ = new Float64Array(JN * 3), SJ = new Float64Array(JN * 3);
  const baseY = (a.y || 0) + lift * s;
  for (let i = 0; i < JN; i++) {
    const f = LJ[i * 3] * s, u = LJ[i * 3 + 1] * s, l = LJ[i * 3 + 2] * s;
    WJ[i * 3] = a.x + fx * f + lx * l; WJ[i * 3 + 1] = baseY + u; WJ[i * 3 + 2] = a.z + fz * f + lz * l;
  }
  if (a.ik) {
    for (const [side, si] of [['R', 12], ['L', 9]]) {
      const T = a.ik[side]; if (!T) continue;
      const S = [WJ[si * 3], WJ[si * 3 + 1], WJ[si * 3 + 2]];
      const w = a.ik['w' + side] ?? 1;
      const [E, Hd] = ik2(S, T, SK.ua * s, SK.fa * s, a.ik['pole' + side] || [0, -1, 0]);
      for (let k = 0; k < 3; k++) { WJ[(si + 1) * 3 + k] = lerp(WJ[(si + 1) * 3 + k], E[k], w); WJ[(si + 2) * 3 + k] = lerp(WJ[(si + 2) * 3 + k], Hd[k], w); }
    }
    for (const [side, si] of [['FR', 6], ['FL', 3]]) {
      const T = a.ik[side]; if (!T) continue;
      const S = [WJ[si * 3], WJ[si * 3 + 1], WJ[si * 3 + 2]];
      const [E, Hd] = ik2(S, T, SK.th * s, SK.sh * s, a.ik['pole' + side] || [0, 0, 1]);
      for (let k = 0; k < 3; k++) { WJ[(si + 1) * 3 + k] = E[k]; WJ[(si + 2) * 3 + k] = Hd[k]; }
    }
  }
  let vis = false;
  for (let i = 0; i < JN; i++) {
    const x = WJ[i * 3], y = WJ[i * 3 + 1], z = WJ[i * 3 + 2];
    const dx = x - C.x, dy = y - C.y, dz = z - C.z, zc = dx * C.f0 + dy * C.f1 + dz * C.f2;
    if (zc < 0.1) return null;
    const k = C.f / zc;
    SJ[i * 3] = W / 2 + (dx * C.r0 + dy * C.r1 + dz * C.r2) * k; SJ[i * 3 + 1] = H / 2 - (dx * C.u0 + dy * C.u1 + dz * C.u2) * k; SJ[i * 3 + 2] = zc;
    if (SJ[i * 3] > -80 && SJ[i * 3] < W + 80 && SJ[i * 3 + 1] > -80 && SJ[i * 3 + 1] < H + 80) vis = true;
  }
  if (!vis) return null;
  return { a, WJ, SJ, depth: SJ[2], scale: C.f / SJ[2] * s, fx, fz, lx, lz };
}

const WORKER = [46, 50, 66], OUTL = [6, 7, 10], WHITE = [246, 246, 248], SILVER = [198, 202, 214], SUIT = [34, 36, 46], SKIN = [214, 204, 190];
function figColors(F) {
  const a = F.a, fk = (a.noFog ? 0 : fogK(F.depth)) * 0.97, fc = FOG.col;
  const wv = a.white || 0;
  const base = a.col || WORKER;
  const body = mix(base, WHITE, wv), out = mix(a.out || OUTL, [30, 30, 38], wv);
  const head = a.headCol ? mix(a.headCol, WHITE, wv) : body;
  return { body: mix(body, fc, fk), out: mix(out, fc, fk * 0.92), hi: mix(mix(body, [255, 255, 255], 0.5), fc, fk), head: mix(head, fc, fk), headHi: mix(mix(head, [255, 255, 255], 0.55), fc, fk), fk };
}
function drawFigure(F) {
  const S = F.SJ, sc = F.scale, a = F.a;
  const col = figColors(F);
  const pxH = sc * 1.8;
  const lw = Math.max(0.8, SK.limb * sc), tw = Math.max(1, SK.torso * sc * (a.suit ? 1.9 : 1)), hr = SK.hr * sc;
  const ow = Math.max(0.8, Math.min(4.5, sc * 0.024));
  if (a.white > 0.01 && a.glow) additive(() => glow(GLOW_W, S[3], S[4], sc * 1.5, 0.25 * a.white * a.glow));
  const parts = [];
  for (const lb of LIMBS) { let d = 0; for (const j of lb) d += S[j * 3 + 2]; parts.push([lb, 0, d / lb.length + (lb.length === 2 ? 0.01 : 0), lb.length === 2 ? tw : lw]); }
  parts.push([null, 2, S[2 * 3 + 2] + 0.02, -1]);
  parts.sort((p, q) => q[2] - p[2]);
  const outS = rgb(col.out), bodyS = rgb(col.body), hiS = rgba(col.hi, 0.5);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const near = pxH > 120;
  for (const p of parts) {
    if (p[3] < 0) {
      const hx = S[6], hy = S[7];
      ctx.beginPath(); ctx.arc(hx, hy, hr + ow, 0, Math.PI * 2); ctx.fillStyle = outS; ctx.fill();
      ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.fillStyle = rgb(col.head); ctx.fill();
      if (near) {
        const g = ctx.createRadialGradient(hx - hr * 0.38, hy - hr * 0.42, hr * 0.04, hx, hy, hr);
        g.addColorStop(0, rgba(col.headHi, 0.95)); g.addColorStop(0.32, rgba(col.headHi, 0.25)); g.addColorStop(1, 'rgba(0,0,0,0.25)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.fill();
      }
      continue;
    }
    const lb = p[0];
    if (lb.length === 2 && a.fat) { drawFatTorso(F, col, ow); continue; }
    ctx.beginPath(); ctx.moveTo(S[lb[0] * 3], S[lb[0] * 3 + 1]); for (let i = 1; i < lb.length; i++) ctx.lineTo(S[lb[i] * 3], S[lb[i] * 3 + 1]);
    ctx.strokeStyle = outS; ctx.lineWidth = p[3] + ow * 2; ctx.stroke();
    ctx.strokeStyle = bodyS; ctx.lineWidth = p[3]; ctx.stroke();
    if (near) {
      const o = p[3] * 0.2;
      ctx.beginPath(); ctx.moveTo(S[lb[0] * 3] - o, S[lb[0] * 3 + 1] - o); for (let i = 1; i < lb.length; i++) ctx.lineTo(S[lb[i] * 3] - o, S[lb[i] * 3 + 1] - o);
      ctx.strokeStyle = hiS; ctx.lineWidth = p[3] * 0.26; ctx.stroke();
    }
    if (lb.length === 2 && a.suit && near) { // shirt + tie
      const nx = S[3], ny = S[4], px = S[0], py = S[1], dx = px - nx, dy = py - ny;
      ctx.beginPath(); ctx.moveTo(nx - tw * 0.32, ny + tw * 0.05); ctx.lineTo(nx + tw * 0.32, ny + tw * 0.05); ctx.lineTo(nx + dx * 0.32, ny + dy * 0.32); ctx.closePath();
      ctx.fillStyle = rgb(mix([235, 235, 240], FOG.col, col.fk)); ctx.fill();
      ctx.beginPath(); ctx.moveTo(nx, ny + tw * 0.08); ctx.lineTo(nx + dx * 0.26 + tw * 0.06, ny + dy * 0.26); ctx.lineTo(nx + dx * 0.3, ny + dy * 0.3 + tw * 0.08); ctx.lineTo(nx + dx * 0.26 - tw * 0.06, ny + dy * 0.26); ctx.closePath();
      ctx.fillStyle = rgb(mix(a.tie || [150, 30, 40], FOG.col, col.fk)); ctx.fill();
    }
  }
  if (a.coinR) drawCoin(F.WJ[42], F.WJ[43] + 0.02, F.WJ[44], 0.05, { glow: 0.6 * a.coinR, a: a.coinR, fk: col.fk * 0.5 });
  if (a.coinL) drawCoin(F.WJ[33], F.WJ[34] + 0.02, F.WJ[35], 0.05, { glow: 0.6 * a.coinL, a: a.coinL, fk: col.fk * 0.5 });
}
function drawFatTorso(F, col, ow) {
  const S = F.SJ, sc = F.scale;
  const px = S[0], py = S[1], nx = S[3], ny = S[4];
  const f = proj(F.WJ[0] + F.fx * 0.3, F.WJ[1], F.WJ[2] + F.fz * 0.3); if (!f) return;
  const fdx = (f[0] - px) / (0.3 * sc), fdy = (f[1] - py) / (0.3 * sc); // screen forward unit-ish
  const cx = lerp(px, nx, 0.42) + fdx * 0.06 * sc, cy = lerp(py, ny, 0.42) + fdy * 0.06 * sc;
  const ang = Math.atan2(ny - py, nx - px) + Math.PI / 2;
  const rx = 0.25 * sc, ry = 0.36 * sc;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
  ctx.beginPath(); ctx.ellipse(0, 0, rx + ow, ry + ow, 0, 0, Math.PI * 2); ctx.fillStyle = rgb(col.out); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = rgb(col.body); ctx.fill();
  ctx.restore();
  // white belly toward the front
  const bx = cx + fdx * 0.1 * sc, by = cy + fdy * 0.1 * sc + 0.03 * sc;
  ctx.save(); ctx.translate(bx, by); ctx.rotate(ang);
  ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.5, ry * 0.62, 0, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(-rx * 0.15, -ry * 0.2, 1, 0, 0, ry * 0.7); g.addColorStop(0, rgb(mix([255, 255, 255], FOG.col, col.fk))); g.addColorStop(1, rgb(mix([196, 196, 206], FOG.col, col.fk)));
  ctx.fillStyle = g; ctx.fill();
  ctx.restore();
  // bow tie
  const tx = lerp(px, nx, 0.9) + fdx * 0.11 * sc, ty = lerp(py, ny, 0.9) + fdy * 0.11 * sc, bs = 0.05 * sc;
  ctx.fillStyle = rgb(mix([20, 20, 24], FOG.col, col.fk));
  ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx - bs, ty - bs * 0.7); ctx.lineTo(tx - bs, ty + bs * 0.7); ctx.closePath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + bs, ty - bs * 0.7); ctx.lineTo(tx + bs, ty + bs * 0.7); ctx.closePath(); ctx.fill();
}

function drawShadow(x, y, z, r, a = 1) {
  const p = proj(x, y, z); if (!p) return;
  const sc = C.f / p[2];
  const el = Math.max(0.12, Math.abs(Math.asin(clamp((C.y - y) / Math.hypot(x - C.x, C.y - y, z - C.z), -1, 1))));
  const rw = r * sc, rh = rw * Math.sin(el);
  if (rw < 1) return;
  ctx.globalAlpha = a * (1 - fogK(p[2])); ctx.drawImage(SHADOW, p[0] - rw, p[1] - rh, rw * 2, rh * 2); ctx.globalAlpha = 1;
}
function drawTinyBatch(list) {
  const bins = new Map();
  for (const F of list) {
    const b = Math.round(Math.log(F.depth) * 7) + (F.a.white > 0.5 ? 5000 : 0) + (F.a.col === SUIT ? 9000 : 0);
    let L = bins.get(b); if (!L) { L = []; bins.set(b, L); } L.push(F);
  }
  const keys = [...bins.keys()].sort((p, q) => (bins.get(q)[0].depth - bins.get(p)[0].depth));
  ctx.lineCap = 'round';
  for (const k of keys) {
    const L = bins.get(k), F0 = L[0], col = figColors(F0), sc = F0.scale;
    ctx.beginPath();
    for (const F of L) { const S = F.SJ; for (const sg of SEGS) { ctx.moveTo(S[sg[0] * 3], S[sg[0] * 3 + 1]); ctx.lineTo(S[sg[1] * 3], S[sg[1] * 3 + 1]); } }
    ctx.strokeStyle = rgb(mix(col.body, col.out, 0.2)); ctx.lineWidth = Math.max(0.7, SK.limb * sc * 1.1); ctx.stroke();
    ctx.beginPath();
    for (const F of L) { const S = F.SJ; ctx.moveTo(S[6], S[7]); ctx.lineTo(S[6] + 0.01, S[7]); }
    ctx.lineWidth = Math.max(1.2, SK.hr * 2 * sc); ctx.strokeStyle = rgb(col.head); ctx.stroke();
  }
}
// draw a list of figure specs (or prebuilt) with LOD; returns built list
function drawFigures(list, opt = {}) {
  const built = [];
  for (const a of list) { const F = a.SJ ? a : buildFigure(a); if (F) built.push(F); }
  const tiny = [], big = [];
  for (const F of built) (F.scale * 1.8 < 24 && !F.a.noLod ? tiny : big).push(F);
  for (const F of big) if (!F.a.noShadow) drawShadow(F.a.x, F.a.sy ?? (F.a.y || 0), F.a.z, 0.42 * (F.a.scale || 1), F.scale * 1.8 > 60 ? 0.85 : 0.55);
  if (tiny.length) drawTinyBatch(tiny);
  big.sort((p, q) => q.depth - p.depth);
  for (const F of big) drawFigure(F);
  return built;
}
