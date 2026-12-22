// engine.js — pseudo-3D camera, environment and stickman rig for the "Break the Chain" short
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
let GLOW_CY, GLOW_W, GLOW_R, GLOW_RED, SHADOW, GRAIN;
function initSprites() {
  GLOW_CY = makeGlow([70, 225, 255]); GLOW_W = makeGlow([255, 255, 255]); GLOW_R = makeGlow([255, 40, 40]);
  GLOW_RED = makeGlow([255, 60, 50], 128, 0.1);
  SHADOW = document.createElement('canvas'); SHADOW.width = SHADOW.height = 64; const s = SHADOW.getContext('2d');
  const gr = s.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,0.75)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.4)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  s.fillStyle = gr; s.fillRect(0, 0, 64, 64);
  GRAIN = document.createElement('canvas'); GRAIN.width = 256; GRAIN.height = 256; const g = GRAIN.getContext('2d'); const id = g.createImageData(256, 256);
  for (let i = 0; i < id.data.length; i += 4) { const v = (hash(i * 0.37) * 255) | 0; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
  g.putImageData(id, 0, 0);
}
function glow(img, x, y, r, a) { if (a <= 0.003 || r < 0.5) return; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(img, x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; }

// ---------------------------------------------------------------- fog
const FOG = { col: [64, 68, 78], dens: 0.011, voidCol: [14, 15, 18] };
function fogK(d) { return 1 - Math.exp(-d * FOG.dens); }

// ---------------------------------------------------------------- city backdrop
const BLD = [];
function initCity() {
  for (let i = 0; i < 420; i++) {
    const az = (i / 420) * 360 + hash(i * 3.1) * 2.5, R = 850 + hash(i * 7.7) * 650;
    const w = 22 + hash(i * 5.3) * 70, h = 30 + Math.pow(hash(i * 9.1), 1.8) * 210;
    const wins = []; const nw = Math.floor(w * h / 900);
    for (let k = 0; k < nw; k++) wins.push([hash(i * 13 + k * 1.7), hash(i * 17 + k * 2.9), hash(i * 19 + k * 0.7)]);
    BLD.push({ az: az * DEG, R, w, h, wins, i, lit: h > 110 });
  }
  BLD.sort((a, b) => b.R - a.R);
}
function drawCity(t) {
  const hz = horizonY();
  if (hz < -200) return;
  for (const b of BLD) {
    const sx = Math.sin(b.az), cz = Math.cos(b.az), tx = cz, tz = -sx, cx = b.R * sx, czz = b.R * cz;
    const p1 = proj(cx - tx * b.w / 2, -80, czz - tz * b.w / 2), p2 = proj(cx + tx * b.w / 2, -80, czz + tz * b.w / 2);
    const p3 = proj(cx + tx * b.w / 2, b.h, czz + tz * b.w / 2), p4 = proj(cx - tx * b.w / 2, b.h, czz - tz * b.w / 2);
    if (!p1 || !p2 || !p3 || !p4) continue;
    const minx = Math.min(p1[0], p4[0], p2[0]), maxx = Math.max(p2[0], p3[0], p1[0]);
    if (maxx < -20 || minx > W + 20) continue;
    const k = clamp((b.R - 850) / 650);
    const col = mix([26, 28, 33], [60, 64, 73], 0.25 + k * 0.6);
    ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.lineTo(p4[0], p4[1]); ctx.closePath();
    ctx.fillStyle = rgb(col); ctx.fill();
    const hh = p1[1] - p4[1];
    if (hh > 30 && b.wins.length) {
      ctx.fillStyle = rgba([150, 140, 115], 0.35 * (1 - k * 0.6));
      const s = Math.max(1, hh / 90);
      for (const wv of b.wins) {
        if (wv[2] < 0.45) continue;
        const u = wv[0], v = 0.25 + wv[1] * 0.73;
        const bx = lerp(lerp(p1[0], p2[0], u), lerp(p4[0], p3[0], u), v), by = lerp(lerp(p1[1], p2[1], u), lerp(p4[1], p3[1], u), v);
        ctx.fillRect(bx, by, s, s);
      }
    }
    if (b.lit) {
      const on = Math.sin(t * 2.6 + b.i * 1.3) > -0.2 ? 1 : 0.25;
      const s = Math.max(1.2, (p1[1] - p4[1]) / 120);
      for (const p of [p4, p3]) {
        ctx.fillStyle = rgba([255, 50, 45], 0.9 * on); ctx.fillRect(p[0] - s, p[1] - s, s * 2, s * 2);
        ctx.globalCompositeOperation = 'lighter'; glow(GLOW_RED, p[0], p[1], 9 + s * 5, 0.55 * on); ctx.globalCompositeOperation = 'source-over';
      }
    }
  }
}

function drawBackdrop(t, opt = {}) {
  const hz = horizonY();
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-C.roll); ctx.translate(-W / 2, -H / 2);
  const g = ctx.createLinearGradient(0, hz - 900, 0, hz + 1100);
  g.addColorStop(0, '#0b0c0f'); g.addColorStop(0.3, '#191b20'); g.addColorStop(0.43, '#3b3e46'); g.addColorStop(0.45, '#4a4e57');
  g.addColorStop(0.48, '#33363d'); g.addColorStop(0.62, '#17181c'); g.addColorStop(1, '#060607');
  ctx.fillStyle = g; ctx.fillRect(-200, -400, W + 400, H + 800);
  ctx.restore();
  if (opt.city !== false) drawCity(t);
  // horizon fog band
  if (hz > -100 && hz < H + 100) {
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-C.roll); ctx.translate(-W / 2, -H / 2);
    const fg = ctx.createLinearGradient(0, hz - 110, 0, hz + 160);
    fg.addColorStop(0, 'rgba(70,74,84,0)'); fg.addColorStop(0.42, 'rgba(70,74,84,0.55)'); fg.addColorStop(0.55, 'rgba(62,66,75,0.75)'); fg.addColorStop(1, 'rgba(30,32,37,0)');
    ctx.fillStyle = fg; ctx.fillRect(-200, hz - 110, W + 400, 270);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- plaza block with cliff
const EDGE = 0;
function groundGradient(topY) {
  // sample fog by screen row
  const g = ctx.createLinearGradient(0, topY, 0, H);
  const base = [40, 42, 47];
  for (let i = 0; i <= 8; i++) {
    const y = lerp(topY, H, i / 8);
    const ang = C.pitch + Math.atan((y - H / 2) / C.f);
    const d = ang > 0.001 ? Math.max(0, C.y) / Math.sin(ang) : 3000;
    g.addColorStop(i / 8, rgb(mix(base, FOG.col, fogK(d) * 0.95)));
  }
  return g;
}
function drawPlaza(t, opt = {}) {
  const X0 = -900, ZF = 900, D = -420;
  let frontFace = null;
  if (C.y > 0) {
    const s = clipPoly([[X0, 0, 0], [EDGE, 0, 0], [EDGE, 0, ZF], [X0, 0, ZF]]);
    if (s.length >= 3) {
      let top = H; for (const p of s) top = Math.min(top, p[1]);
      pathPoly(s); ctx.fillStyle = groundGradient(Math.max(-H, top)); ctx.fill();
      // tile seams
      if (opt.grid !== false) {
        ctx.save(); pathPoly(s); ctx.clip();
        const gx = Math.floor(C.x / 3) * 3, gz0 = 0;
        for (let k = -16; k <= 16; k++) {
          const x = gx + k * 3; if (x > EDGE) continue;
          const d = Math.abs(x - C.x) + 6; line3([x, 0, Math.max(0, C.z)], [x, 0, Math.max(0, C.z) + 70], rgba([75, 79, 88], 0.22 * (1 - fogK(d * 3))), 1);
        }
        for (let k = 0; k < 24; k++) {
          const z = gz0 + k * 3; const d = Math.abs(z - C.z) + 4;
          line3([Math.max(X0, C.x - 80), 0, z], [EDGE, 0, z], rgba([75, 79, 88], 0.22 * (1 - fogK(d * 3))), 1);
        }
        ctx.restore();
      }
    }
  }
  if (C.z < 0) {
    const s = clipPoly([[X0, 0, 0], [EDGE, 0, 0], [EDGE, D, 0], [X0, D, 0]]);
    if (s.length >= 3) {
      const ty = proj(clamp(C.x, X0, EDGE), 0, 0);
      const y0 = ty ? ty[1] : 0;
      const g = ctx.createLinearGradient(0, y0, 0, y0 + 900);
      g.addColorStop(0, '#2c2e34'); g.addColorStop(0.04, '#24262b'); g.addColorStop(0.5, '#17181b'); g.addColorStop(1, '#0b0b0d');
      pathPoly(s); ctx.fillStyle = g; ctx.fill(); frontFace = s;
      // faint vertical panel seams on the face
      ctx.save(); pathPoly(s); ctx.clip();
      for (let k = -10; k <= 10; k++) { const x = Math.floor(C.x / 6) * 6 + k * 6; if (x > EDGE) continue; line3([x, 0, 0], [x, -60, 0], 'rgba(0,0,0,0.25)', 1.5); }
      ctx.restore();
    }
  }
  if (C.x > EDGE) {
    const s = clipPoly([[EDGE, 0, 0], [EDGE, 0, ZF], [EDGE, D, ZF], [EDGE, D, 0]]);
    if (s.length >= 3) {
      const ty = proj(EDGE, 0, clamp(C.z, 0, ZF)); const y0 = ty ? ty[1] : 0;
      const g = ctx.createLinearGradient(0, y0, 0, y0 + 900);
      g.addColorStop(0, '#26282d'); g.addColorStop(0.05, '#1d1f23'); g.addColorStop(0.5, '#121315'); g.addColorStop(1, '#08080a');
      pathPoly(s); ctx.fillStyle = g; ctx.fill();
    }
  }
  // edge lips
  line3([X0, 0, 0], [EDGE, 0, 0], 'rgba(120,125,138,0.55)', 1.6);
  line3([EDGE, 0, 0], [EDGE, 0, 140], 'rgba(120,125,138,0.5)', 1.6);
  return frontFace;
}

// ---------------------------------------------------------------- stickman rig
const SK = { th: 0.46, sh: 0.46, to: 0.56, ua: 0.30, fa: 0.30, hr: 0.155, hip: 0.075, shl: 0.115, limb: 0.085, torso: 0.1 };
const POSE0 = { lean: 0, neck: 0, lt: 0, lk: 0, rt: 0, rk: 0, lsa: 0, lea: 0, rsa: 0, rea: 0, lab: 0, rab: 0, rot: 0, dy: 0, ground: 1, side: 0 };
function P(o) { return Object.assign({}, POSE0, o); }
function blend(a, b, t) {
  if (t <= 0) return a; if (t >= 1) return b;
  const o = {}; for (const k in POSE0) o[k] = lerp(a[k] === undefined ? POSE0[k] : a[k], b[k] === undefined ? POSE0[k] : b[k], t);
  return o;
}
const STAND = P({ lsa: 3, rsa: 3, lea: 8, rea: 8, lab: 7, rab: 7, lt: 2, rt: -2, lk: 3, rk: 3, neck: 4 });
const PHONE_ARMS = { lsa: 15, rsa: 15, lea: 45, rea: 45, lab: -12, rab: -12 };
function walkPose(ph, phone = 1, amp = 19, neck = 34) {
  const a = Math.sin(ph * 2 * Math.PI), c = Math.cos(ph * 2 * Math.PI);
  const base = { lean: 5, neck: lerp(5, neck, phone), lt: amp * a, rt: -amp * a, lk: 5 + 26 * Math.max(0, c), rk: 5 + 26 * Math.max(0, -c) };
  const armsPhone = { lsa: PHONE_ARMS.lsa + 2 * a, rsa: PHONE_ARMS.rsa - 2 * a, lea: PHONE_ARMS.lea, rea: PHONE_ARMS.rea, lab: PHONE_ARMS.lab, rab: PHONE_ARMS.rab };
  const armsFree = { lsa: -18 * a, rsa: 18 * a, lea: 14, rea: 14, lab: 6, rab: 6 };
  const arms = {}; for (const k in armsPhone) arms[k] = lerp(armsFree[k], armsPhone[k], phone);
  return P(Object.assign(base, arms));
}
function fallPose(tau, seed) {
  const w = tau * 9 + seed * 6;
  return P({
    lean: 10, neck: -20, lt: 30 + 25 * Math.sin(w), rt: -10 + 25 * Math.sin(w + 2), lk: 40 + 20 * Math.sin(w * 1.3), rk: 30 + 20 * Math.cos(w),
    lsa: 150 + 30 * Math.sin(w * 1.1), rsa: 140 + 30 * Math.sin(w * 0.9 + 1), lea: 20, rea: 30, lab: 25, rab: 25,
    rot: tau * tau * (160 + seed * 160) + tau * 25, ground: 0
  });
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
  if (p.side) { // roll sideways (lean toward lateral)
    const r = p.side * DEG, cr = Math.cos(r), sr = Math.sin(r);
    for (let i = 0; i < JN; i++) { const l = J[i * 3 + 2], u = J[i * 3 + 1]; J[i * 3 + 2] = l * cr + u * sr; J[i * 3 + 1] = -l * sr + u * cr; }
  }
  let lift = p.dy;
  if (p.ground) {
    let m = 1e9; for (const i of [5, 8, 4, 7, 11, 14, 0]) m = Math.min(m, J[i * 3 + 1] - (i === 0 ? 0.08 : 0.04));
    m = Math.min(m, J[2 * 3 + 1] - SK.hr);
    lift += -m;
  }
  return lift;
}

// world joints + screen projection for a figure
const SEGS = [[3, 4, 0], [4, 5, 0], [6, 7, 0], [7, 8, 0], [0, 1, 1], [9, 10, 0], [10, 11, 0], [12, 13, 0], [13, 14, 0]];
const LIMBS = [[3, 4, 5], [6, 7, 8], [0, 1], [9, 10, 11], [12, 13, 14]];
function buildFigure(a) {
  // a: {x,y,z,h(deg),pose}
  const lift = solveLocal(a.pose);
  const h = a.h * DEG, fx = Math.cos(h), fz = Math.sin(h), lx = -Math.sin(h), lz = Math.cos(h);
  const s = a.scale || 1;
  const WJ = new Float64Array(JN * 3), SJ = new Float64Array(JN * 3);
  const baseY = (a.y || 0) + lift * s;
  let vis = false;
  for (let i = 0; i < JN; i++) {
    const f = LJ[i * 3] * s, u = LJ[i * 3 + 1] * s, l = LJ[i * 3 + 2] * s;
    const x = a.x + fx * f + lx * l, y = baseY + u, z = a.z + fz * f + lz * l;
    WJ[i * 3] = x; WJ[i * 3 + 1] = y; WJ[i * 3 + 2] = z;
    const dx = x - C.x, dy = y - C.y, dz = z - C.z, zc = dx * C.f0 + dy * C.f1 + dz * C.f2;
    if (zc < 0.1) return null;
    const k = C.f / zc;
    SJ[i * 3] = W / 2 + (dx * C.r0 + dy * C.r1 + dz * C.r2) * k; SJ[i * 3 + 1] = H / 2 - (dx * C.u0 + dy * C.u1 + dz * C.u2) * k; SJ[i * 3 + 2] = zc;
    if (SJ[i * 3] > -60 && SJ[i * 3] < W + 60 && SJ[i * 3 + 1] > -60 && SJ[i * 3 + 1] < H + 60) vis = true;
  }
  if (!vis) return null;
  return { a, WJ, SJ, depth: SJ[0 * 3 + 2], scale: C.f / SJ[2], fx, fz, lx, lz };
}

const BODY = [88, 93, 110], OUTL = [12, 13, 17], WHITE = [246, 246, 248];
function figColors(F) {
  const a = F.a, d = F.depth, wy = Math.min(0, a.y || 0);
  let fk = fogK(d) * 0.97; let fc = FOG.col;
  if (wy < 0) { fc = mix(FOG.col, FOG.voidCol, clamp(-wy / 35)); fk = Math.max(fk, clamp(-wy / 50)); }
  const wv = a.white || 0;
  const body = mix(BODY, WHITE, wv), out = mix(OUTL, [34, 34, 40], wv);
  return { body: mix(body, fc, fk), out: mix(out, fc, fk * 0.92), hi: mix(mix(body, [255, 255, 255], 0.45), fc, fk), fk };
}

function drawFigure(F) {
  const S = F.SJ, sc = F.scale, a = F.a;
  const col = figColors(F);
  const pxH = sc * 1.8;
  const lw = Math.max(0.8, SK.limb * sc), tw = Math.max(1, SK.torso * sc), hr = SK.hr * sc;
  const ow = Math.max(0.8, Math.min(4, sc * 0.022));
  // white glow behind freed figures
  if (a.white > 0.01 && a.glow !== 0) {
    ctx.globalCompositeOperation = 'lighter';
    glow(GLOW_W, S[1 * 3], S[1 * 3 + 1], sc * 1.4, 0.22 * a.white * (1 - col.fk * 0.5) * (a.glow || 1));
    ctx.globalCompositeOperation = 'source-over';
  }
  // collect parts
  const parts = [];
  for (const lb of LIMBS) { let d = 0; for (const j of lb) d += S[j * 3 + 2]; parts.push([lb, 0, d / lb.length, lb.length === 2 ? tw : lw]); }
  parts.push([null, 2, S[2 * 3 + 2] + 0.02, -1]);
  parts.sort((p, q) => q[2] - p[2]);
  const outS = rgb(col.out), bodyS = rgb(col.body), hiS = rgba(col.hi, 0.55);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const near = pxH > 150;
  // phone (behind/in-front decided by depth of hands vs head)
  for (const p of parts) {
    if (p[3] < 0) { // head
      const hx = S[6], hy = S[7];
      ctx.beginPath(); ctx.arc(hx, hy, hr + ow, 0, Math.PI * 2); ctx.fillStyle = outS; ctx.fill();
      ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.fillStyle = bodyS; ctx.fill();
      if (near) {
        const g = ctx.createRadialGradient(hx - hr * 0.35, hy - hr * 0.4, hr * 0.05, hx, hy, hr);
        g.addColorStop(0, rgba(col.hi, 0.75)); g.addColorStop(0.5, rgba(col.hi, 0.12)); g.addColorStop(1, 'rgba(0,0,0,0.18)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.fill();
      }
      continue;
    }
    const lb = p[0];
    ctx.beginPath(); ctx.moveTo(S[lb[0] * 3], S[lb[0] * 3 + 1]); for (let i = 1; i < lb.length; i++) ctx.lineTo(S[lb[i] * 3], S[lb[i] * 3 + 1]);
    ctx.strokeStyle = outS; ctx.lineWidth = p[3] + ow * 2; ctx.stroke();
    ctx.strokeStyle = bodyS; ctx.lineWidth = p[3]; ctx.stroke();
    if (near) {
      const o = p[3] * 0.18;
      ctx.beginPath(); ctx.moveTo(S[lb[0] * 3] - o, S[lb[0] * 3 + 1] - o); for (let i = 1; i < lb.length; i++) ctx.lineTo(S[lb[i] * 3] - o, S[lb[i] * 3 + 1] - o);
      ctx.strokeStyle = hiS; ctx.lineWidth = p[3] * 0.28; ctx.stroke();
    }
  }
  if (a.lp) drawLeash(F, col);
  if (a.phone > 0.01 || a.cuffs) drawCuffs(F, col);
}

// ---------------------------------------------------------------- cuffs, leashes, chains
const STEEL = [58, 61, 70], STEEL_HI = [150, 155, 168], LINKD = [16, 17, 21];
function ledOn(a) { return 0.55 + 0.45 * Math.max(0, Math.sin((CUR_T || 0) * 5.2 + (a.id || 0) * 1.7)); }
function drawCuffs(F, col) {
  const S = F.SJ, a = F.a, sc = F.scale, fk = col.fk;
  const r = Math.max(1.2, 0.05 * sc), w = Math.max(1, 0.022 * sc);
  const broken = a.phone <= 0.01;           // freed: cuff rings stay, chain between them gone
  const L = [S[33], S[34]], R = [S[42], S[43]];
  ctx.lineCap = 'round';
  if (!broken && (a.cuffs === undefined || a.cuffs)) {
    ctx.strokeStyle = rgb(mix(LINKD, FOG.col, fk)); ctx.lineWidth = w * 2.2 + 1; ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.lineTo(R[0], R[1]); ctx.stroke();
    ctx.strokeStyle = rgb(mix(STEEL_HI, FOG.col, fk)); ctx.lineWidth = w; ctx.setLineDash([w * 1.6, w * 1.2]); ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.lineTo(R[0], R[1]); ctx.stroke(); ctx.setLineDash([]);
  }
  for (const p of [L, R]) {
    ctx.beginPath(); ctx.arc(p[0], p[1], r + 1, 0, 7); ctx.fillStyle = rgb(mix(LINKD, FOG.col, fk)); ctx.fill();
    ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fillStyle = rgb(mix(STEEL, FOG.col, fk)); ctx.fill();
    if (r > 3) { ctx.beginPath(); ctx.arc(p[0] - r * 0.25, p[1] - r * 0.3, r * 0.45, 0, 7); ctx.fillStyle = rgba(mix(STEEL_HI, FOG.col, fk), 0.6); ctx.fill(); }
  }
  if (a.phone > 0.01) { // red LED on the cuff
    const on = ledOn(a) * a.phone, x = R[0], y = R[1] - r * 0.2, lr = Math.max(1, r * 0.42);
    ctx.fillStyle = rgba([255, 60, 50], 0.95 * on); ctx.beginPath(); ctx.arc(x, y, lr, 0, 7); ctx.fill();
    ctx.globalCompositeOperation = 'lighter'; glow(GLOW_RED, x, y, Math.max(5, sc * 0.3), 0.55 * on * (1 - fk * 0.6)); ctx.globalCompositeOperation = 'source-over';
  }
}
function chainSeg(p, q, fk = 0, wm = 1, phase = 0) {
  // a chain between two world points: thick dark line, steel highlight, links when close
  const A = proj(p[0], p[1], p[2]), B = proj(q[0], q[1], q[2]); if (!A || !B) { line3(p, q, rgb(mix(LINKD, FOG.col, fk)), 1); return; }
  const sc = C.f / Math.min(A[2], B[2]), w = Math.max(0.8, 0.028 * sc * wm);
  ctx.lineCap = 'round';
  ctx.strokeStyle = rgb(mix(LINKD, FOG.col, fk)); ctx.lineWidth = w + 1.4; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
  if (w > 1.6) {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < 1) return;
    const st = Math.max(3, w * 2.2), ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L;
    ctx.strokeStyle = rgb(mix(STEEL, FOG.col, fk)); ctx.lineWidth = w * 0.75; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
    ctx.strokeStyle = rgba(mix(STEEL_HI, FOG.col, fk), 0.8); ctx.lineWidth = Math.max(0.7, w * 0.32);
    ctx.beginPath(); const o = ((phase * st) % (st * 2) + st * 2) % (st * 2);
    for (let s2 = o - st * 2; s2 < L; s2 += st * 2) { const a0 = Math.max(0, s2), a1 = Math.min(L, s2 + st * 0.9); if (a1 > a0) { ctx.moveTo(A[0] + ux * a0, A[1] + uy * a0); ctx.lineTo(A[0] + ux * a1, A[1] + uy * a1); } }
    ctx.stroke();
  } else { ctx.strokeStyle = rgb(mix(STEEL, FOG.col, fk)); ctx.lineWidth = Math.max(0.6, w * 0.6); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); }
}
function drawLeash(F, col) {
  const W3 = F.WJ, a = F.a;
  const h = [(W3[33] + W3[42]) / 2, (W3[34] + W3[43]) / 2, (W3[35] + W3[44]) / 2];
  const lp = a.lp; let m;
  if (lp[1] < -0.05 && h[1] > 0 && h[0] < EDGE) m = [EDGE + 0.01, 0.035, (h[2] + lp[2]) / 2];   // over the lip
  else if (lp[1] < 0.1 && h[1] > 0.3) m = [lerp(h[0], lp[0], 0.62), 0.03, lerp(h[2], lp[2], 0.62)]; // sags to the floor
  else m = [(h[0] + lp[0]) / 2, (h[1] + lp[1]) / 2 - 0.08, (h[2] + lp[2]) / 2];
  chainSeg(h, m, col.fk, 0.75, -(CUR_T || 0) * 6); chainSeg(m, lp, col.fk, 0.75, -(CUR_T || 0) * 6);
}
// phone as a 3D quad: tilt = degrees the screen faces up (90 = flat on ground, screen up)
function drawPhone3D(cx, cy, cz, hdeg, tilt, on, fk = 0, crack = 0, spin = 0) {
  const h = hdeg * DEG, fx = Math.cos(h), fz = Math.sin(h), lx = -Math.sin(h), lz = Math.cos(h);
  const tl = tilt * DEG, ux = fx * Math.cos(tl), uy = Math.sin(tl), uz = fz * Math.cos(tl);
  // long axis along (f-up) plane, rotated by spin around screen normal
  const sp = spin * DEG, ca = Math.cos(sp), sa = Math.sin(sp);
  const Ax = ux * ca + lx * sa, Ay = uy * ca, Az = uz * ca + lz * sa;
  const Bx = -ux * sa + lx * ca, By = -uy * sa, Bz = -uz * sa + lz * ca;
  const hl = 0.075, hw = 0.038;
  const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => proj(cx + Ax * hl * i + Bx * hw * j, cy + Ay * hl * i + By * hw * j, cz + Az * hl * i + Bz * hw * j));
  if (pts.some(p => !p)) return;
  const c = proj(cx, cy, cz);
  const sc = C.f / c[2];
  ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
  ctx.fillStyle = rgb(mix([12, 13, 16], FOG.col, fk)); ctx.fill();
  if (sc * 0.15 > 3) { ctx.lineWidth = Math.max(0.6, sc * 0.006); ctx.strokeStyle = rgb(mix([40, 42, 48], FOG.col, fk)); ctx.stroke(); }
  if (on > 0.01) {
    const inner = pts.map(p => [lerp(p[0], c[0], 0.22), lerp(p[1], c[1], 0.16)]);
    ctx.beginPath(); inner.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
    ctx.fillStyle = rgba(mix([110, 235, 255], FOG.col, fk * 0.7), on); ctx.fill();
    if (crack > 0 && sc * 0.15 > 5) {
      ctx.strokeStyle = 'rgba(10,30,40,0.85)'; ctx.lineWidth = Math.max(0.7, sc * 0.004);
      const m = [lerp(inner[0][0], inner[2][0], 0.4), lerp(inner[0][1], inner[2][1], 0.4)];
      ctx.beginPath();
      for (let k = 0; k < 5; k++) { const q = inner[k % 4]; const r = [lerp(inner[(k + 1) % 4][0], q[0], 0.3 + hash(k + crack) * 0.4), lerp(inner[(k + 1) % 4][1], q[1], 0.3 + hash(k * 3 + crack) * 0.4)]; ctx.moveTo(m[0], m[1]); ctx.lineTo(r[0], r[1]); }
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'lighter';
    glow(GLOW_CY, c[0], c[1], Math.max(4, sc * 0.38), 0.42 * on * (1 - fk * 0.6));
    ctx.globalCompositeOperation = 'source-over';
  }
}

function drawShadow(x, z, r, a = 1) {
  const p = proj(x, 0, z); if (!p) return;
  const sc = C.f / p[2];
  const el = Math.max(0.12, Math.abs(Math.asin(clamp((C.y) / Math.hypot(x - C.x, C.y, z - C.z), -1, 1))));
  const rw = r * sc, rh = rw * Math.sin(el);
  if (rw < 1) return;
  ctx.globalAlpha = a * (1 - fogK(p[2])); ctx.drawImage(SHADOW, p[0] - rw, p[1] - rh, rw * 2, rh * 2); ctx.globalAlpha = 1;
}

// tiny-LOD batched drawing
function drawTinyBatch(list) {
  // list of built figures with small pixel height: bin by depth
  const bins = new Map();
  for (const F of list) {
    const b = Math.round(Math.log(F.depth) * 7) + ((F.a.y || 0) < -2 ? 1000 + Math.round(-(F.a.y) / 6) : 0) + (F.a.white > 0.5 ? 5000 : 0);
    let L = bins.get(b); if (!L) { L = []; bins.set(b, L); } L.push(F);
  }
  const keys = [...bins.keys()].sort((p, q) => (bins.get(q)[0].depth - bins.get(p)[0].depth));
  ctx.lineCap = 'round';
  const phones = [];
  for (const k of keys) {
    const L = bins.get(k), F0 = L[0], col = figColors(F0), sc = F0.scale;
    ctx.beginPath();
    for (const F of L) {
      const S = F.SJ;
      for (const sg of SEGS) { ctx.moveTo(S[sg[0] * 3], S[sg[0] * 3 + 1]); ctx.lineTo(S[sg[1] * 3], S[sg[1] * 3 + 1]); }
    }
    ctx.strokeStyle = rgb(mix(col.body, col.out, 0.25)); ctx.lineWidth = Math.max(0.7, SK.limb * sc * 1.1); ctx.stroke();
    ctx.beginPath();
    for (const F of L) { const S = F.SJ; ctx.moveTo(S[6], S[7]); ctx.lineTo(S[6] + 0.01, S[7]); }
    ctx.lineWidth = Math.max(1.2, SK.hr * 2 * sc); ctx.strokeStyle = rgb(col.body); ctx.stroke();
    // leashes
    ctx.beginPath(); let any = false;
    for (const F of L) { if (!F.a.lp) continue; const lp = proj(F.a.lp[0], F.a.lp[1], F.a.lp[2]); if (!lp) continue; const S = F.SJ; ctx.moveTo((S[33] + S[42]) / 2, (S[34] + S[43]) / 2); ctx.lineTo(lp[0], lp[1]); any = true; }
    if (any) { ctx.strokeStyle = rgb(mix(LINKD, col.out, 0.3)); ctx.lineWidth = Math.max(0.6, 0.03 * sc); ctx.stroke(); }
    for (const F of L) if (F.a.phone > 0.05) phones.push(F);
  }
  // red LED dots on the cuffs (additive)
  ctx.globalCompositeOperation = 'lighter';
  for (const F of phones) {
    const S = F.SJ; const x = (S[33] + S[42]) / 2, y = (S[34] + S[43]) / 2; const fk = fogK(F.depth) * ((F.a.y || 0) < -1 ? 0.5 : 1);
    const on = ledOn(F.a) * F.a.phone, r = Math.max(1.1, F.scale * 0.045);
    ctx.fillStyle = rgba([255, 70, 55], (0.95 - fk * 0.5) * on); ctx.fillRect(x - r * 0.5, y - r * 0.5, r, r);
    glow(GLOW_RED, x, y, Math.max(2.5, F.scale * 0.3), 0.42 * (1 - fk * 0.7) * on);
  }
  for (const F of list) if (F.a.white > 0.3) { const S = F.SJ; glow(GLOW_W, S[3], S[4], Math.max(9, F.scale * 1.7), 0.8 * F.a.white); }
  ctx.globalCompositeOperation = 'source-over';
}

function drawFigures(list, clipFace) {
  // list of figure specs; build, sort, draw with LOD
  const built = [];
  for (const a of list) { const F = buildFigure(a); if (F) built.push(F); }
  const tiny = [], big = [];
  for (const F of built) (F.scale * 1.8 < 26 ? tiny : big).push(F);
  if (clipFace) clipOutside(clipFace);
  // shadows for grounded
  for (const F of big) if (!(F.a.y < -0.05) && !F.a.noShadow) drawShadow(F.a.x, F.a.z, 0.42, F.scale * 1.8 > 60 ? 0.9 : 0.6);
  if (tiny.length) drawTinyBatch(tiny);
  big.sort((p, q) => q.depth - p.depth);
  for (const F of big) drawFigure(F);
  if (clipFace) ctx.restore();
  return built;
}

// ---------------------------------------------------------------- crowd lattice
const CROWD = { L: 118, nz: 44, Z0: 0.8, sp: 1.05, v: 1.15, TF: 18.0, stride: 1.2, YANK: 1.0 };
let CUR_T = 0;
const laneZ = iz => CROWD.Z0 + iz * CROWD.sp;
const DROPX = EDGE + 0.07;   // where the chains go down the cliff
const AG = [];
let CROWD_P = 0;
function initCrowd() {
  const nx = Math.ceil((CROWD.L + CROWD.v * CROWD.TF) / CROWD.sp);
  CROWD_P = nx * CROWD.sp;
  let id = 0;
  for (let iz = 0; iz < CROWD.nz; iz++) for (let ix = 0; ix < nx; ix++) {
    AG.push({ id: id++, ix, iz, x0: ix * CROWD.sp + (hash(id * 1.3) - 0.5) * 0.6, z: CROWD.Z0 + iz * CROWD.sp + (hash(id * 2.7) - 0.5) * 0.34, ph: hash(id * 4.1), sd: hash(id * 5.9), sc: 0.96 + hash(id * 8.3) * 0.08 });
  }
}
function crowdSlotX(ag, t) { return ag.x0 + CROWD.v * t; }
// returns list of figure specs for the visible crowd
function crowdAt(t, opt = {}) {
  const out = [], hide = opt.hide || null, blockers = opt.blockers || [], L = CROWD.L, v = CROWD.v;
  const maxIz = opt.maxIz || CROWD.nz;
  for (const ag of AG) {
    if (ag.iz >= maxIz) continue;
    if (hide && hide.has(ag.id)) continue;
    let s = (ag.x0 + v * t) % CROWD_P; if (s < 0) s += CROWD_P;
    let x, y = 0, z = ag.z, pose, h = 0, phone = 1;
    const zl = laneZ(ag.iz); let lp;
    if (s < L - CROWD.YANK) {
      x = EDGE - L + s;
      if (opt.xmin !== undefined && x < opt.xmin) continue;
      for (const b of blockers) {
        const dx = x - b.x; if (dx > b.r || dx < -b.r) continue;
        const dz = z - b.z; const need = Math.sqrt(b.r * b.r - dx * dx);
        if (Math.abs(dz) < need) { z = b.z + (b.side ? b.side : (dz >= 0 ? 1 : -1)) * need; }
      }
      pose = walkPose(t * v / CROWD.stride + ag.ph, 1);
      lp = [x + 0.62, 0.02, zl];
    } else if (s < L) {
      const u = (s - (L - CROWD.YANK)) / CROWD.YANK;      // 0..1 over the last metre
      x = EDGE - L + s; z = lerp(z, zl, ease(u));
      pose = dragPose(u, t * v / CROWD.stride + ag.ph, ag.sd);
      lp = [Math.min(EDGE + 0.05, x + 0.62 + 0.5 * u), 0.03, zl];
    } else {
      const tau = (s - L) / v;
      if (tau > CROWD.TF) continue;
      const r = hangAt(tau, ag.sd); x = r.x; y = r.y; z = zl; pose = r.pose;
      lp = [DROPX, r.hy + 0.35, zl, 0];
    }
    out.push({ x, y, z, h, pose, phone, scale: ag.sc, white: 0, id: ag.id, lp });
  }
  return out;
}
// the last metre: the chain yanks the cuffs, they go down on their belly and slide to the edge
const PRONE_D = P({ rot: 84, lean: 0, neck: -24, lsa: 170, rsa: 170, lea: 4, rea: 4, lab: -6, rab: -6, lt: 4, rt: -6, lk: 14, rk: 26, ground: 0 });
function dragPose(u, ph, sd) {
  const k = easeIn(clamp(u * 1.6)), w = walkPose(ph, 1);
  const stumble = P(Object.assign({}, w, { lean: 26, neck: 0, lsa: 70, rsa: 70, lea: 6, rea: 6 }));
  let p = blend(w, stumble, clamp(u * 3));
  p = blend(p, PRONE_D, k);
  p.ground = 1; p.dy = 0;
  if (k > 0.99) { p = Object.assign({}, PRONE_D); p.ground = 1; p.lt = 4 + 6 * Math.sin(u * 30 + sd * 9); p.rt = -6 - 6 * Math.sin(u * 30 + sd * 9); }
  return p;
}
// over the edge: tip over head-first, swing down, hang by the cuffs, lowered into the dark
const HANG = P({ rot: 0, lean: 0, neck: -12, lsa: 176, rsa: 176, lea: 2, rea: 2, lab: -6, rab: -6, lt: 8, rt: -4, lk: 14, rk: 22, ground: 0 });
function hangAt(tau, sd) {
  const hy = -0.12 - CROWD.v * 0.9 * tau;      // cuffs descend along the chain
  const fk = ease(tau / 0.7);
  const sw = Math.exp(-tau * 0.8) * 26 * Math.sin(tau * 4.2 + sd * 6) + 4 * Math.sin(tau * 1.7 + sd * 9);
  const pose = blend(PRONE_D, P(Object.assign({}, HANG, { rot: sw, lt: 8 + 14 * Math.sin(tau * 3 + sd * 5), rt: -4 + 14 * Math.sin(tau * 3.4 + sd * 7) })), fk);
  pose.rot = lerp(84, 360 + sw, fk);
  pose.ground = 0; pose.dy = 0;
  // pelvis sits ~1.12 m below the hands when hanging; blend from lying on the lip
  const x = lerp(EDGE - 0.55, EDGE + 0.2, fk), y = lerp(0.12, hy - 1.12, fk);
  return { x, y, pose, hy };
}
// lane chains on the floor, over the drum, down the cliff
function drawLaneChains(t, maxIz, face) {
  const ph = t * CROWD.v / 0.12;
  // the parts hanging down the cliff are hidden behind the front face
  if (face) clipOutside(face);
  for (let iz = 0; iz < maxIz; iz++) {
    const z = laneZ(iz);
    for (const [a, b] of [[[DROPX, -0.06, z], [DROPX, -6, z]], [[DROPX, -6, z], [DROPX, -30, z]], [[DROPX, -30, z], [DROPX, -80, z]]]) {
      const d = Math.hypot(DROPX - C.x, (a[1] + b[1]) / 2 - C.y, z - C.z);
      chainSeg(a, b, Math.max(fogK(d) * 0.97, clamp(-b[1] / 60)), 1, ph);
    }
  }
  if (face) ctx.restore();
  for (let iz = 0; iz < maxIz; iz++) {
    const z = laneZ(iz);
    const pts = [[EDGE - CROWD.L, 0.02, z], [EDGE - 40, 0.02, z], [EDGE - 15, 0.02, z], [EDGE - 6, 0.02, z], [EDGE - 2, 0.02, z], [EDGE, 0.03, z], [DROPX, -0.06, z]];
    for (let i = 0; i < pts.length - 1; i++) {
      const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2, z];
      const d = Math.hypot(m[0] - C.x, m[1] - C.y, m[2] - C.z);
      chainSeg(pts[i], pts[i + 1], fogK(d) * 0.97, 1, ph);
    }
  }
}
// red haze rising out of the abyss (the machine below)
function drawAbyssGlow(t) {
  const fl = 0.85 + 0.15 * Math.sin(t * 2.3) * Math.sin(t * 3.7 + 1);
  ctx.globalCompositeOperation = 'lighter';
  for (const [dx, dz, yy, r, a] of [[6, 26, -45, 70, 0.28], [10, 46, -60, 90, 0.26], [14, 75, -70, 110, 0.24], [4, 12, -40, 50, 0.22]]) {
    const p = proj(EDGE + dx, yy, Math.max(0, C.z) + dz); if (!p) continue;
    glow(GLOW_RED, p[0], p[1], C.f / p[2] * r, a * fl);
  }
  ctx.globalCompositeOperation = 'source-over';
}
// find lattice agent nearest to a given slot (x at time t, lane z)
function findAgent(x, z, t) {
  let best = null, bd = 1e9;
  for (const ag of AG) {
    let s = (ag.x0 + CROWD.v * t) % CROWD_P; if (s < 0) s += CROWD_P;
    const ax = EDGE - CROWD.L + s; const d = Math.abs(ax - x) + Math.abs(ag.z - z) * 2;
    if (d < bd) { bd = d; best = ag; }
  }
  return best;
}
