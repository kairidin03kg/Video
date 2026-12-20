// engine.js — pseudo-3D camera, environment and stickman rig for the "Look Up" short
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

function puppetWalk(ph, amp = 25) {
  const a = Math.sin(ph * 2 * Math.PI), c = Math.cos(ph * 2 * Math.PI);
  return P({ lean: 4, neck: 34 + 5 * a, lt: amp * a, rt: -amp * a, lk: 6 + 46 * Math.max(0, c), rk: 6 + 46 * Math.max(0, -c),
    lsa: 22 + 10 * a, rsa: 22 - 10 * a, lea: 112 - 14 * c, rea: 112 + 14 * c, lab: 20, rab: 20, side: 2.5 * a });
}
const PUPPET_IDLE = P({ lean: 3, neck: 36, lsa: 22, rsa: 22, lea: 115, rea: 115, lab: 22, rab: 22, lt: 2, rt: -2, lk: 4, rk: 4 });
const KNEEL = P({ lean: 18, neck: 48, lt: 0, lk: 92, rt: 85, rk: 88, lsa: 5, rsa: 5, lea: 10, rea: 10, lab: 8, rab: 8 });

// ---------------------------------------------------------------- puppet strings
const STR = { mode: 'apex', apex: [EDGE - 45, 230, 110], ceil: 5.55, col: [255, 52, 42], gain: 1, tiny: 0.2, keep: 1, hand: 0.8, near: 110, len: 0 };
function strEnd(p) {
  if (STR.mode === 'ceil') return [p[0], STR.ceil, p[2]];
  const a = STR.apex; return [a[0] + (p[0] - a[0]) * 0.03, a[1], a[2] + (p[2] - a[2]) * 0.03];
}
function clipSeg(a, b) {
  let ca = toCam(a), cb = toCam(b); const N = 0.1;
  if (ca[2] < N && cb[2] < N) return null;
  if (ca[2] < N) { const t = (N - ca[2]) / (cb[2] - ca[2]); ca = [ca[0] + (cb[0] - ca[0]) * t, ca[1] + (cb[1] - ca[1]) * t, N]; }
  if (cb[2] < N) { const t = (N - cb[2]) / (ca[2] - cb[2]); cb = [cb[0] + (ca[0] - cb[0]) * t, cb[1] + (ca[1] - cb[1]) * t, N]; }
  return [W / 2 + ca[0] * C.f / ca[2], H / 2 - ca[1] * C.f / ca[2], W / 2 + cb[0] * C.f / cb[2], H / 2 - cb[1] * C.f / cb[2]];
}
function strSeg(p, rise) {
  let e = strEnd(p);
  if (STR.len) { const dx = e[0] - p[0], dy = e[1] - p[1], dz = e[2] - p[2], L = Math.hypot(dx, dy, dz), k = Math.min(1, (STR.len + rise) / L); e = [p[0] + dx * k, p[1] + dy * k, p[2] + dz * k]; }
  if (rise > 0) { const dx = e[0] - p[0], dy = e[1] - p[1], dz = e[2] - p[2], L = Math.hypot(dx, dy, dz), k = Math.min(rise / L, 0.98); p = [p[0] + dx * k, p[1] + dy * k, p[2] + dz * k]; }
  return clipSeg(p, e);
}
function strLine(s, w, al, glowW) {
  if (!s) return;
  if (glowW) { ctx.strokeStyle = rgba(STR.col, Math.min(1, 0.16 * al)); ctx.lineWidth = glowW; ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); ctx.stroke(); }
  ctx.strokeStyle = rgba(mix(STR.col, [255, 190, 180], glowW ? 0.3 : 0), Math.min(1, al)); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); ctx.stroke();
}
function drawFigureStrings(F) {
  const a = F.a, al = a.str || 0; if (al < 0.01) return;
  const W3 = F.WJ, fk = fogK(F.depth), big = F.scale * 1.8 > 40, sc = a.scale || 1;
  const anchors = [[W3[6], W3[7] + SK.hr * sc, W3[8]]];
  if (big && !a.rise) anchors.push([W3[33], W3[34], W3[35]], [W3[42], W3[43], W3[44]]);
  ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  const w = Math.max(0.9, F.scale * 0.0085);
  for (const p of anchors) strLine(strSeg(p, a.rise || 0), w, 0.8 * al * (1 - fk * 0.85) * STR.gain, big ? w * 5 : 0);
  if (big) for (const p of anchors) { const q = proj(p[0], p[1], p[2]); if (q) glow(GLOW_RED, q[0], q[1], Math.max(3, F.scale * 0.07), 0.6 * al); }
  ctx.globalCompositeOperation = 'source-over';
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
      if (a.phone > 0.01 && pxH > 40) { // cyan face light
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
    if (near) {
      const o = p[3] * 0.18;
      ctx.beginPath(); ctx.moveTo(S[lb[0] * 3] - o, S[lb[0] * 3 + 1] - o); for (let i = 1; i < lb.length; i++) ctx.lineTo(S[lb[i] * 3] - o, S[lb[i] * 3 + 1] - o);
      ctx.strokeStyle = hiS; ctx.lineWidth = p[3] * 0.28; ctx.stroke();
    }
  }
  if (a.phone > 0.01) drawPhoneInHands(F, col);
}

function drawPhoneInHands(F, col) {
  const W3 = F.WJ, a = F.a;
  const cx = (W3[33] + W3[42]) / 2 + F.fx * 0.03, cy = (W3[34] + W3[43]) / 2 + 0.03, cz = (W3[35] + W3[44]) / 2 + F.fz * 0.03;
  drawPhone3D(cx, cy, cz, F.a.h, 38, a.phone, col.fk, a.crack || 0);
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
  }
  ctx.globalCompositeOperation = 'source-over';
  // phone dots (additive)
  ctx.globalCompositeOperation = 'lighter';
  for (const F of phones) {
    const S = F.SJ; const x = (S[33] + S[42]) / 2, y = (S[34] + S[43]) / 2; const fk = fogK(F.depth);
    const r = Math.max(1.2, F.scale * 0.05);
    ctx.fillStyle = rgba([110, 230, 255], (0.9 - fk * 0.5) * F.a.phone); ctx.fillRect(x - r * 0.5, y - r * 0.5, r, r);
    glow(GLOW_CY, x, y, Math.max(2.5, F.scale * 0.32), 0.38 * (1 - fk * 0.7) * F.a.phone);
  }
  for (const F of list) if (F.a.white > 0.3) { const S = F.SJ; glow(GLOW_W, S[3], S[4], Math.max(9, F.scale * 1.7), 0.8 * F.a.white); }
  ctx.globalCompositeOperation = 'source-over';
}

// thin strings of small / off-screen figures, batched by depth and strength
function drawStringField(list) {
  const bins = new Map();
  for (const q of list) {
    const dx = q[0] - C.x, dy = q[1] - C.y, dz = q[2] - C.z, d = Math.max(0.5, Math.hypot(dx, dy, dz)), px = C.f * 1.8 / d;
    const keep = px > 60 ? 0.8 : px > 25 ? 0.4 : px > 10 ? 0.18 : 0.08;
    if (hash(q[5] * 1.37 + 0.5) > keep * STR.keep) continue;
    const b = Math.min(9, Math.floor(Math.log(d) * 2.2)) * 4 + Math.min(3, Math.floor(q[3] * 3.99));
    let L = bins.get(b); if (!L) { L = { d, s: q[3], pts: [] }; bins.set(b, L); } L.pts.push(q);
  }
  ctx.lineCap = 'round';
  for (const [b, L] of bins) {
    const fk = fogK(L.d); ctx.beginPath(); let any = false;
    for (const q of L.pts) { if (STR.len && q[4] > 0) continue; const sg = strSeg([q[0], q[1], q[2]], q[4]); if (!sg) continue; ctx.moveTo(sg[0], sg[1]); ctx.lineTo(sg[2], sg[3]); any = true; }
    if (!any) continue;
    ctx.strokeStyle = rgba(STR.col, Math.min(1, STR.tiny * (1 - fk * 0.88) * STR.gain * (0.25 + 0.75 * L.s)));
    ctx.lineWidth = L.d < 14 ? 1.1 : 0.8; ctx.stroke();
  }
}
function drawFigures(list, clipFace) {
  // list of figure specs; build, sort, draw with LOD
  const built = [];
  const field = [];
  for (const a of list) {
    const F = buildFigure(a); if (F) built.push(F);
    if (a.str > 0.01 && (!F || F.scale * 1.8 < STR.near)) field.push(F ? [F.WJ[6], F.WJ[7] + SK.hr * (a.scale || 1), F.WJ[8], a.str, a.rise || 0, a.id || 0] : [a.x, (a.y || 0) + 1.86 * (a.scale || 1), a.z, a.str, a.rise || 0, a.id || 0]);
  }
  const tiny = [], big = [];
  for (const F of built) (F.scale * 1.8 < 26 ? tiny : big).push(F);
  if (clipFace) clipOutside(clipFace);
  if (field.length) drawStringField(field);
  // shadows for grounded
  for (const F of big) if (!(F.a.y < -0.05) && !F.a.noShadow) drawShadow(F.a.x, F.a.z, 0.42, F.scale * 1.8 > 60 ? 0.9 : 0.6);
  if (tiny.length) drawTinyBatch(tiny);
  big.sort((p, q) => q.depth - p.depth);
  for (const F of big) { drawFigure(F); if (F.scale * 1.8 >= STR.near) drawFigureStrings(F); }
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
    let x, y = 0, z = ag.z, pose, h = 0, phone = 0, str = 1, rise = 0;
    if (s < L) {
      x = EDGE - L + s;
      if (opt.xmin !== undefined && x < opt.xmin) continue;
      for (const b of blockers) {
        const dx = x - b.x; if (dx > b.r || dx < -b.r) continue;
        const dz = z - b.z; const need = Math.sqrt(b.r * b.r - dx * dx);
        if (Math.abs(dz) < need) { z = b.z + (b.side ? b.side : (dz >= 0 ? 1 : -1)) * need; }
      }
      pose = puppetWalk(t * v / CROWD.stride + ag.ph);
    } else {
      const tau = (s - L) / v;
      if (tau > CROWD.TF) continue;
      x = EDGE + 0.25 + v * tau * 0.75; y = -4.9 * tau * tau;
      const k = clamp(tau / 0.35);
      pose = blend(puppetWalk(t * v / CROWD.stride + ag.ph), fallPose(tau, ag.sd), ease(k));
      pose.ground = 0; pose.dy = 0.94 * (1 - k);
      h = (ag.sd - 0.5) * 40 * k;
      str = clamp(1 - tau / 0.9); rise = 0.25 + 3 * tau + 18 * tau * tau;
    }
    out.push({ x, y, z, h, pose, phone, str, rise, scale: ag.sc, white: 0, id: ag.id });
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

function drawSnapFX(x, y, z, k, seed = 1) {
  if (k <= 0 || k >= 1) return;
  const p = proj(x, y, z); if (!p) return; const s = C.f / p[2];
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  glow(GLOW_RED, p[0], p[1], s * (0.4 + 1.2 * k), 1.2 * (1 - k));
  glow(GLOW_W, p[0], p[1], s * 0.25 * (1 - k), 0.9 * (1 - k));
  for (let i = 0; i < 16; i++) {
    const a = hash(i * 7.1 + seed) * Math.PI * 2, sp = 0.4 + hash(i * 3.3 + seed) * 0.9;
    const r1 = s * sp * (0.15 + k * 0.9), r0 = r1 * 0.55, g = s * 0.35 * k * k;
    ctx.strokeStyle = `rgba(255,${120 + (i % 3) * 50},90,${1 - k})`; ctx.lineWidth = Math.max(1, s * 0.012) * (1 - k * 0.5);
    ctx.beginPath(); ctx.moveTo(p[0] + Math.cos(a) * r0, p[1] + Math.sin(a) * r0 + g * 0.5); ctx.lineTo(p[0] + Math.cos(a) * r1, p[1] + Math.sin(a) * r1 + g); ctx.stroke();
  }
  ctx.restore();
}
// cut string retracting upward from a point
function drawCutString(p0, k) {
  if (k <= 0 || k > 1.6) return;
  ctx.globalCompositeOperation = 'lighter';
  const s = proj(p0[0], p0[1], p0[2]); const sc = s ? C.f / s[2] : 100;
  strLine(strSeg(p0, 0.15 + 3 * k + 22 * k * k), Math.max(0.8, sc * 0.007), 0.9 * clamp(1.6 - k), Math.max(0.8, sc * 0.007) * 6);
  ctx.globalCompositeOperation = 'source-over';
}
// the puppeteer: giant hand with a control bar in the clouds
function drawPuppeteer(t, alpha = 1) {
  const A = STR.apex, p = proj(A[0], A[1] + 6, A[2]); if (!p) return;
  const s = C.f / p[2];
  if (p[0] < -s * 160 || p[0] > W + s * 160 || p[1] < -s * 160 || p[1] > H + s * 140) return;
  const sh = s * STR.hand; ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(sh, sh); ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(0, 10, 5, 0, 10, 150); g.addColorStop(0, 'rgba(255,40,30,0.6)'); g.addColorStop(0.4, 'rgba(160,20,16,0.26)'); g.addColorStop(1, 'rgba(80,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(-160, -150, 320, 320);
  ctx.globalCompositeOperation = 'source-over';
  const dark = '#0c0b0d', rim = 'rgba(255,70,55,0.75)';
  // control bars (cross)
  ctx.lineCap = 'round';
  const bar = (x1, y1, x2, y2, w) => { ctx.strokeStyle = rim; ctx.lineWidth = w + 2.4; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.strokeStyle = dark; ctx.lineWidth = w; ctx.stroke(); };
  const sw = Math.sin(t * 1.3) * 0.04;
  ctx.rotate(sw);
  bar(-62, 8, 62, 8, 6); bar(-8, -26, 10, 40, 5); bar(-34, 30, 38, 26, 4);
  // forearm fading up into the dark
  const fg = ctx.createLinearGradient(0, -150, 0, -40); fg.addColorStop(0, 'rgba(12,11,13,0)'); fg.addColorStop(1, 'rgba(12,11,13,1)');
  const rg = ctx.createLinearGradient(0, -150, 0, -40); rg.addColorStop(0, 'rgba(255,70,55,0)'); rg.addColorStop(1, 'rgba(255,70,55,0.75)');
  ctx.beginPath(); ctx.moveTo(-22, -150); ctx.lineTo(-24, -40); ctx.lineTo(28, -40); ctx.lineTo(24, -150); ctx.closePath();
  ctx.fillStyle = fg; ctx.fill(); ctx.strokeStyle = rg; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(-22, -150); ctx.lineTo(-24, -40); ctx.moveTo(24, -150); ctx.lineTo(28, -40); ctx.stroke();
  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
  ctx.lineWidth = 2.2; ctx.strokeStyle = rim; ctx.fillStyle = dark;
  // back of the hand
  rr(-32, -52, 66, 54, 16); ctx.fill(); ctx.stroke();
  // thumb wrapping the bar on the left
  ctx.save(); ctx.translate(-30, -18); ctx.rotate(0.35); rr(-8, -6, 15, 36, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  // four fingers curled over the bar
  for (let i = 0; i < 4; i++) { rr(-26 + i * 14.5, -10, 13.5, 30, 6.5); ctx.fill(); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,70,55,0.3)'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-23 + i * 14.5, 6); ctx.lineTo(-15.5 + i * 14.5, 6); ctx.stroke(); }
  ctx.restore();
}
