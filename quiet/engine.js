// engine.js — pseudo-3D canvas renderer for "DAD'S SHOES" (camera, stickman rig, LOD)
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
let CITYK = 1, DAWN = 0, ITEM = 'phone';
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
      const on = (Math.sin(t * 2.6 + b.i * 1.3) > -0.2 ? 1 : 0.25) * CITYK;
      if (on < 0.01) continue;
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
  if (DAWN > 0) {
    const d = ctx.createLinearGradient(0, hz - 520, 0, hz + 60);
    d.addColorStop(0, 'rgba(60,70,110,0)'); d.addColorStop(0.55, `rgba(150,110,130,${0.28 * DAWN})`); d.addColorStop(0.88, `rgba(255,170,110,${0.55 * DAWN})`); d.addColorStop(1, `rgba(255,200,140,${0.7 * DAWN})`);
    ctx.fillStyle = d; ctx.fillRect(-200, hz - 520, W + 400, 580);
  }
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
const PHONE_ARMS = { lsa: 18, rsa: 18, lea: 84, rea: 84, lab: -12, rab: -12 };
function walkPose(ph, phone = 1, amp = 22, neck = 44) {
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
  let body = mix(BODY, WHITE, wv), out = mix(OUTL, [34, 34, 40], wv);
  if (a.skel) { body = [208, 202, 184]; out = [44, 40, 36]; }
  if (a.col) { body = a.col; out = a.outc || OUTL; }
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
  if (a.skel) { drawSkeleton(F, col); return; }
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
      if (a.phone > 0.01 && pxH > 40 && ITEM === 'phone') { // cyan face light
        const hx2 = (S[33] + S[42]) / 2, hy2 = (S[34] + S[43]) / 2;
        ctx.save(); ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.clip();
        const gx = lerp(hx, hx2, 0.55), gy = lerp(hy, hy2, 0.55);
        const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, hr * 1.7);
        g.addColorStop(0, rgba([120, 235, 255], 0.55 * a.phone * (1 - col.fk))); g.addColorStop(1, 'rgba(80,220,255,0)');
        ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(hx - hr, hy - hr, hr * 2, hr * 2);
        ctx.restore();
      }
      continue;
    }
    const lb = p[0];
    ctx.beginPath(); ctx.moveTo(S[lb[0] * 3], S[lb[0] * 3 + 1]); for (let i = 1; i < lb.length; i++) ctx.lineTo(S[lb[i] * 3], S[lb[i] * 3 + 1]);
    ctx.strokeStyle = outS; ctx.lineWidth = p[3] + ow * 2; ctx.stroke();
    ctx.strokeStyle = bodyS; ctx.lineWidth = p[3]; ctx.stroke();
    if (lb.length === 2 && a.jersey && typeof drawJersey === 'function') { drawJersey(F, col); continue; }
    if (near) {
      const o = p[3] * 0.18;
      ctx.beginPath(); ctx.moveTo(S[lb[0] * 3] - o, S[lb[0] * 3 + 1] - o); for (let i = 1; i < lb.length; i++) ctx.lineTo(S[lb[i] * 3] - o, S[lb[i] * 3 + 1] - o);
      ctx.strokeStyle = hiS; ctx.lineWidth = p[3] * 0.28; ctx.stroke();
    }
    if (lb.length === 3 && (lb[0] === 3 || lb[0] === 6) && a.shoes && typeof drawShoe === 'function') drawShoe(F, lb[0] === 3 ? 0 : 1, col);
  }
  if (a.phone > 0.01) drawPhoneInHands(F, col);
}

function drawSkeleton(F, col) {
  const S = F.SJ, sc = F.scale, a = F.a;
  const lw = Math.max(0.7, SK.limb * sc * 0.4), ow = Math.max(0.7, Math.min(3, sc * 0.017)), hr = SK.hr * sc * 0.9;
  const boneS = rgb(col.body), outS = rgb(col.out), near = sc * 1.8 > 90;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const bone = (pts, w) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.strokeStyle = outS; ctx.lineWidth = w + ow * 2; ctx.stroke(); ctx.strokeStyle = boneS; ctx.lineWidth = w; ctx.stroke(); };
  const knob = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r + ow, 0, 7); ctx.fillStyle = outS; ctx.fill(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = boneS; ctx.fill(); };
  const parts = [];
  for (const lb of LIMBS) { let d = 0; for (const j of lb) d += S[j * 3 + 2]; parts.push([lb, d / lb.length]); }
  parts.push([null, S[8] + 0.02]);
  parts.sort((p, q) => q[1] - p[1]);
  for (const p of parts) {
    const lb = p[0];
    if (!lb) {
      const hx = S[6], hy = S[7];
      knob(hx, hy, hr);
      if (near) {
        const ff = -(F.fx * C.f0 + F.fz * C.f2), sx = (F.fx * C.r0 + F.fz * C.r2) * hr * 0.42;
        if (ff > -0.25) {
          ctx.globalAlpha = clamp((ff + 0.25) * 2.5); ctx.fillStyle = 'rgba(20,18,16,0.92)';
          const ex = hr * 0.36 * Math.max(0.35, ff);
          for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.ellipse(hx + sx + s2 * ex, hy - hr * 0.05, hr * 0.24, hr * 0.28, 0, 0, 7); ctx.fill(); }
          ctx.beginPath(); ctx.moveTo(hx + sx, hy + hr * 0.2); ctx.lineTo(hx + sx - hr * 0.09, hy + hr * 0.38); ctx.lineTo(hx + sx + hr * 0.09, hy + hr * 0.38); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(20,18,16,0.85)'; ctx.lineWidth = Math.max(0.6, hr * 0.06);
          ctx.beginPath(); ctx.moveTo(hx + sx - hr * 0.34, hy + hr * 0.62); ctx.lineTo(hx + sx + hr * 0.34, hy + hr * 0.62);
          for (let k = -2; k <= 2; k++) { ctx.moveTo(hx + sx + k * hr * 0.14, hy + hr * 0.52); ctx.lineTo(hx + sx + k * hr * 0.14, hy + hr * 0.72); }
          ctx.stroke(); ctx.globalAlpha = 1;
        }
      }
      continue;
    }
    if (lb.length === 2) {
      const px = S[0], py = S[1], nx2 = S[3], ny2 = S[4], vx = nx2 - px, vy = ny2 - py, L = Math.hypot(vx, vy) || 1, ux = -vy / L, uy = vx / L;
      bone([[px, py], [nx2, ny2]], lw * 0.8);
      const w = sc * 0.12;
      for (let k = 0; k < 4; k++) {
        const tt = 0.45 + k * 0.13, cx = px + vx * tt, cy = py + vy * tt, hw = w * (0.8 + 0.2 * Math.sin(k + 1)) * (k === 3 ? 0.85 : 1);
        const dx = -vx / L * sc * 0.03, dy = -vy / L * sc * 0.03;
        ctx.beginPath(); ctx.moveTo(cx - ux * hw + dx, cy - uy * hw + dy); ctx.quadraticCurveTo(cx, cy, cx + ux * hw + dx, cy + uy * hw + dy);
        ctx.strokeStyle = outS; ctx.lineWidth = lw * 0.55 + ow * 2; ctx.stroke(); ctx.strokeStyle = boneS; ctx.lineWidth = lw * 0.55; ctx.stroke();
      }
      bone([[px - ux * w * 0.7, py - uy * w * 0.7], [px + ux * w * 0.7, py + uy * w * 0.7]], lw * 0.9);
      bone([[nx2 - ux * w * 0.95, ny2 - uy * w * 0.95], [nx2 + ux * w * 0.95, ny2 + uy * w * 0.95]], lw * 0.6);
      continue;
    }
    const pts = lb.map(j => [S[j * 3], S[j * 3 + 1]]);
    bone(pts, lw);
    if (near) knob(pts[1][0], pts[1][1], lw * 0.75);
  }
}
// paper ticket held or falling: 0.14 x 0.085 m
function drawTicket3D(cx, cy, cz, hdeg, tilt, on, fk = 0, spin = 0, scr = null) {
  const h = hdeg * DEG, fx = Math.cos(h), fz = Math.sin(h), lx = -Math.sin(h), lz = Math.cos(h);
  const tl = tilt * DEG, ux = fx * Math.cos(tl), uy = Math.sin(tl), uz = fz * Math.cos(tl);
  const sp = spin * DEG, ca = Math.cos(sp), sa = Math.sin(sp);
  const Ax = ux * ca + lx * sa, Ay = uy * ca, Az = uz * ca + lz * sa;
  const Bx = -ux * sa + lx * ca, By = -uy * sa, Bz = -uz * sa + lz * ca;
  const hl = 0.045, hw = 0.075;
  const P3 = (i, j) => proj(cx + Ax * hl * i + Bx * hw * j, cy + Ay * hl * i + By * hw * j, cz + Az * hl * i + Bz * hw * j);
  const pts = [P3(-1, -1), P3(1, -1), P3(1, 1), P3(-1, 1)];
  if (pts.some(p => !p)) return;
  const c = proj(cx, cy, cz), sc = C.f / c[2];
  ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
  ctx.fillStyle = rgba(mix([238, 226, 192], FOG.col, fk), on); ctx.fill();
  if (sc * 0.15 > 3) { ctx.lineWidth = Math.max(0.5, sc * 0.004); ctx.strokeStyle = rgba(mix([90, 80, 60], FOG.col, fk), on); ctx.stroke(); }
  if (sc * 0.15 > 6) {
    const a = P3(-1, -1), b = P3(1, -1), d = P3(-1, -0.6), e = P3(1, -0.6);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(e[0], e[1]); ctx.lineTo(d[0], d[1]); ctx.closePath();
    ctx.fillStyle = rgba(mix([200, 40, 50], FOG.col, fk), on); ctx.fill();
  }
  if (sc * 0.15 > 16) {
    const TL = P3(1, -0.45), TR = P3(1, 0.95), BL = P3(-1, -0.45);
    const ta = (TR[0] - TL[0]) / 140, tb = (TR[1] - TL[1]) / 140, tc = (BL[0] - TL[0]) / 90, td = (BL[1] - TL[1]) / 90;
    ctx.save(); ctx.transform(ta, tb, tc, td, TL[0], TL[1]);
    if (ta * td - tb * tc < 0) { ctx.translate(140, 0); ctx.scale(-1, 1); }
    ctx.globalAlpha = on; ctx.fillStyle = '#b8202c'; ctx.font = '30px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('SOMEDAY', 70, 45);
    ctx.fillStyle = '#5a4a36'; ctx.font = '12px Anton'; ctx.fillText('ADMIT ONE', 70, 74); ctx.restore();
  }
}
function drawPhoneInHands(F, col) {
  const W3 = F.WJ, a = F.a;
  const o1 = a.oneHand ? 1 : 0.5, o2 = 1 - o1;
  const cx = W3[33] * o1 + W3[42] * o2 + F.fx * 0.03, cy = W3[34] * o1 + W3[43] * o2 + 0.03, cz = W3[35] * o1 + W3[44] * o2 + F.fz * 0.03;
  drawPhone3D(cx, cy, cz, F.a.h, 38, a.phone, col.fk, a.crack || 0, 0, a.screen);
}
// phone as a 3D quad: tilt = degrees the screen faces up (90 = flat on ground, screen up)
function drawPhone3D(cx, cy, cz, hdeg, tilt, on, fk = 0, crack = 0, spin = 0, scr = null) {
  if (ITEM === 'ticket') return drawTicket3D(cx, cy, cz, hdeg, tilt, on, fk, spin, scr);
  const h = hdeg * DEG, fx = Math.cos(h), fz = Math.sin(h), lx = -Math.sin(h), lz = Math.cos(h);
  const tl = tilt * DEG, ux = fx * Math.cos(tl), uy = Math.sin(tl), uz = fz * Math.cos(tl);
  // long axis along (f-up) plane, rotated by spin around screen normal
  const sp = spin * DEG, ca = Math.cos(sp), sa = Math.sin(sp);
  const Ax = ux * ca + lx * sa, Ay = uy * ca, Az = uz * ca + lz * sa;
  const Bx = -ux * sa + lx * ca, By = -uy * sa, Bz = -uz * sa + lz * ca;
  const ps = (scr && scr.ps) || 1, hl = 0.075 * ps, hw = 0.038 * ps;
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
    if (scr && sc * 0.15 > 40 && typeof drawScreen === 'function') {
      const nx = -fx * Math.sin(tl), ny = Math.cos(tl), nz = -fz * Math.sin(tl);
      if (nx * (C.x - cx) + ny * (C.y - cy) + nz * (C.z - cz) > 0) {
        const q = (i, j) => proj(cx + Ax * hl * i * 0.86 + Bx * hw * j * 0.84, cy + Ay * hl * i * 0.86 + By * hw * j * 0.84, cz + Az * hl * i * 0.86 + Bz * hw * j * 0.84);
        const TL = q(1, 1), TR = q(1, -1), BL = q(-1, 1);
        if (TL && TR && BL) drawScreen(TL, TR, BL, scr, on);
      }
    }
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
    const b = Math.round(Math.log(F.depth) * 7) + ((F.a.y || 0) < -2 ? 1000 + Math.round(-(F.a.y) / 6) : 0) + (F.a.white > 0.5 ? 5000 : 0) + (F.a.skel ? 9000 : 0) + (F.a.col ? 20000 + Math.round(F.a.col[0] / 10) * 41 + Math.round(F.a.col[2] / 10) : 0);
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
    ctx.strokeStyle = rgb(mix(col.body, col.out, 0.25)); ctx.lineWidth = Math.max(0.7, SK.limb * sc * (F0.a.skel ? 0.55 : 1.1)); ctx.stroke();
    ctx.beginPath();
    for (const F of L) { const S = F.SJ; ctx.moveTo(S[6], S[7]); ctx.lineTo(S[6] + 0.01, S[7]); }
    ctx.lineWidth = Math.max(1.2, SK.hr * (F0.a.skel ? 1.7 : 2) * sc); ctx.strokeStyle = rgb(col.body); ctx.stroke();
    for (const F of L) if (F.a.phone > 0.05) phones.push(F);
  }
  // phone dots (additive)
  ctx.globalCompositeOperation = 'lighter';
  for (const F of phones) {
    const S = F.SJ; const x = (S[33] + S[42]) / 2, y = (S[34] + S[43]) / 2; const fk = fogK(F.depth);
    const r = Math.max(1.2, F.scale * 0.05);
    if (ITEM === 'ticket') { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = rgba(mix([238, 226, 192], FOG.col, fk), F.a.phone); ctx.fillRect(x - r * 0.6, y - r * 0.4, r * 1.2, r * 0.8); ctx.globalCompositeOperation = 'lighter'; continue; }
    ctx.fillStyle = rgba([110, 230, 255], (0.9 - fk * 0.5) * F.a.phone); ctx.fillRect(x - r * 0.5, y - r * 0.5, r, r);
    glow(GLOW_CY, x, y, Math.max(2.5, F.scale * 0.32), 0.38 * (1 - fk * 0.7) * F.a.phone);
  }
  for (const F of list) if (F.a.white > 0.3) { const S = F.SJ, q = 1 - fogK(F.depth); if (q < 0.12) continue; glow(GLOW_W, S[3], S[4], Math.max(3, F.scale * 1.7), 0.8 * F.a.white * q * q * (F.a.tglow === undefined ? 1 : F.a.tglow)); }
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
  if (tiny.length) { drawTinyBatch(tiny); if (typeof tinyExtras === 'function') tinyExtras(tiny); }
  big.sort((p, q) => q.depth - p.depth);
  for (const F of big) { drawFigure(F); if (typeof figExtras === 'function') figExtras(F); }
  if (clipFace) ctx.restore();
  return built;
}

// ---------------------------------------------------------------- crowd lattice
const CROWD = { L: 118, nz: 44, Z0: 0.8, sp: 1.05, v: 1.15, TF: 5.0, stride: 1.38 };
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
    if (s < L) {
      x = EDGE - L + s;
      if (opt.xmin !== undefined && x < opt.xmin) continue;
      for (const b of blockers) {
        const dx = x - b.x; if (dx > b.r || dx < -b.r) continue;
        const dz = z - b.z; const need = Math.sqrt(b.r * b.r - dx * dx);
        if (Math.abs(dz) < need) { z = b.z + (b.side ? b.side : (dz >= 0 ? 1 : -1)) * need; }
      }
      pose = walkPose(t * v / CROWD.stride + ag.ph, 1);
    } else {
      const tau = (s - L) / v;
      if (tau > CROWD.TF) continue;
      x = EDGE + 0.25 + v * tau * 0.75; y = -4.9 * tau * tau;
      const k = clamp(tau / 0.35);
      pose = blend(walkPose(t * v / CROWD.stride + ag.ph, 1), fallPose(tau, ag.sd), ease(k));
      pose.ground = 0; pose.dy = 0.94 * (1 - k);
      h = (ag.sd - 0.5) * 40 * k;
      phone = 1 - k * 0.3;
    }
    out.push({ x, y, z, h, pose, phone, scale: ag.sc, white: 0, id: ag.id });
  }
  return out;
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
