// world.js — the canyon: your cliff (the plateau), the chasm, the narrow ridge across it, the moon and the dawn
'use strict';
const RIDGE_F0 = -8.0, RIDGE_R0 = -12.6, SPACING = 5.0, ZMAX = 150;
let PUFF, STRIPS = [];
let CUR_T = 0;
const ROCKS = [], STARS = [];

const spotK = z => { const d = Math.abs(z - Math.round(z / SPACING) * SPACING); return clamp((d - 1.3) / 1.2); };
function edgeX(z) { return spotK(z) * (0.34 * noise1(z * 0.37 + 11) + 0.1 * noise1(z * 1.3 + 5)); }
function ridgeF(z) { return RIDGE_F0 + spotK(z) * (0.36 * noise1(z * 0.33 + 2) + 0.08 * noise1(z * 1.7 + 1)); }
function ridgeR(z) { return RIDGE_R0 + 0.32 * noise1(z * 0.29 + 7) + 0.08 * noise1(z * 1.9 + 4); }

function initWorld() {
  FOG.col = [34, 30, 52]; FOG.dens = 0.010;
  PUFF = document.createElement('canvas'); PUFF.width = PUFF.height = 64;
  { const g = PUFF.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(4,4,7,0.9)'); gr.addColorStop(0.45, 'rgba(4,4,7,0.55)'); gr.addColorStop(1, 'rgba(4,4,7,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
  // z strips: fine near the middle, coarse far away
  let z = -ZMAX; STRIPS = [];
  while (z < ZMAX) { const st = Math.abs(z) < 16 ? 0.8 : Math.abs(z) < 40 ? 2 : 5; STRIPS.push([z, Math.min(ZMAX, z + st)]); z += st; }
  for (let i = 0; i < 160; i++) {
    const x = 0.6 + Math.pow(hash(i * 3.7), 1.6) * 14, zz = (hash(i * 5.1) - 0.5) * 30;
    ROCKS.push({ x: Math.max(edgeX(zz) + 0.4, x), z: zz, r: 0.04 + Math.pow(hash(i * 1.3), 3) * 0.32, s: hash(i * 8.8) });
  }
  for (let i = 0; i < 220; i++) STARS.push({ a: hash(i * 2.3) * Math.PI * 2, e: 0.08 + Math.pow(hash(i * 4.1), 0.8) * 1.2, b: 0.3 + hash(i * 6.7) * 0.7 });
}

// ---------------------------------------------------------------- light and time
const DAWN = t => ease(seg01(t, 29.5, 38.5));
function seg01(t, a, b) { return clamp((t - a) / (b - a)); }
LIGHT_AT = a => 0.55 + 0.35 * DAWN(CUR_T);

const NIGHT = { top: [80, 76, 102], lit: [36, 32, 48], dark: [13, 12, 19] };
const DAY = { top: [172, 128, 104], lit: [72, 54, 62], dark: [150, 104, 84] };
const VOID = [5, 4, 9];
function rockCols() {
  const d = DAWN(CUR_T);
  return { top: mix(NIGHT.top, DAY.top, d), lit: mix(NIGHT.lit, DAY.lit, d), dark: mix(NIGHT.dark, DAY.dark, d) };
}
function fogCol() { return mix([34, 30, 52], [196, 138, 122], DAWN(CUR_T)); }

// ---------------------------------------------------------------- sky
function lerpHex(a, b, k) { const pa = [1, 3, 5].map(i => parseInt(a.substr(i, 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.substr(i, 2), 16)); return rgb(mix(pa, pb, k)); }
const SKY_N = ['#04050d', '#0e1029', '#1d1a3c', '#3a2b4e', '#5c4262'];
const SKY_D = ['#0a1230', '#2d2f5c', '#9a5a66', '#f09a6c', '#ffd29a'];
const SKY_P = [0, 0.42, 0.72, 0.9, 1];
function drawSky(t) {
  const hy = horizonY(), d = DAWN(t);
  const g = ctx.createLinearGradient(0, hy - 1300, 0, hy);
  for (let i = 0; i < 5; i++) g.addColorStop(SKY_P[i], lerpHex(SKY_N[i], SKY_D[i], d));
  ctx.fillStyle = g; ctx.fillRect(-50, -50, W + 100, H + 100);
  // below the horizon: the void
  const g2 = ctx.createLinearGradient(0, hy - 2, 0, hy + 700);
  g2.addColorStop(0, rgb(fogCol())); g2.addColorStop(0.25, rgb(mix(fogCol(), VOID, 0.6))); g2.addColorStop(1, rgb(VOID));
  ctx.fillStyle = g2; ctx.fillRect(-50, hy - 2, W + 100, H + 100 - hy);
  // stars
  if (d < 0.9) {
    ctx.fillStyle = '#ffffff';
    for (const s of STARS) {
      const p = proj(C.x + Math.cos(s.a) * 500, C.y + Math.tan(s.e) * 500, C.z + Math.sin(s.a) * 500); if (!p) continue;
      ctx.globalAlpha = s.b * 0.7 * (1 - d) * (0.75 + 0.25 * Math.sin(t * 3 + s.a * 9));
      ctx.fillRect(p[0], p[1], 1.3, 1.3);
    }
    ctx.globalAlpha = 1;
  }
  // the moon, low over the ridge
  const ma = 1 - d;
  if (ma > 0.01) {
    const m = proj(C.x - 900, C.y + 190, C.z - 230);
    if (m) {
      const r = C.f * 0.075;
      ctx.globalCompositeOperation = 'lighter';
      glow(GLOW_W, m[0], m[1], r * 7, 0.12 * ma); glow(GLOW_W, m[0], m[1], r * 2.6, 0.22 * ma);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = ma;
      ctx.fillStyle = '#ece4da'; ctx.beginPath(); ctx.arc(m[0], m[1], r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(150,140,150,0.35)';
      for (const [ox, oy, rr] of [[-0.3, -0.2, 0.22], [0.25, 0.15, 0.3], [0.05, -0.45, 0.12], [-0.35, 0.35, 0.15], [0.42, -0.3, 0.1]]) { ctx.beginPath(); ctx.arc(m[0] + ox * r, m[1] + oy * r, rr * r, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
  }
  // the sun, coming up behind your cliff
  if (d > 0.01) {
    const s = proj(C.x + 900, C.y + lerp(-60, 38, d), C.z + 110);
    if (s) {
      ctx.globalCompositeOperation = 'lighter';
      glow(GLOW_FW, s[0], s[1], 650, 0.5 * d); glow(GLOW_FW, s[0], s[1], 180, 0.9 * d); glow(GLOW_W, s[0], s[1], 58, d);
      ctx.globalCompositeOperation = 'source-over';
    }
  }
  drawMesas();
}
// distant canyon walls on the horizon (a ring that travels with the camera)
function drawMesas() {
  const R = 280, N = 120, fc = fogCol(), col = mix(mix(rockCols().dark, VOID, 0.3), fc, 0.62);
  const pts = [];
  for (let i = 0; i <= N; i++) {
    const th = i / N * Math.PI * 2;
    let h = -14 + 20 * Math.max(0, noise1(th * 5 + 1)) + 5 * noise1(th * 17 + 3);
    if (Math.cos(th) > 0.55) h = Math.min(h, -3 + 2 * noise1(th * 9));  // behind your cliff: low far rim
    pts.push([C.x + Math.cos(th) * R, h, C.z + Math.sin(th) * R]);
  }
  for (let i = 0; i < N; i++) {
    const a = pts[i], b = pts[i + 1];
    fillPoly([a, b, [b[0], -90, b[2]], [a[0], -90, a[2]]], rgb(col));
  }
}

// ---------------------------------------------------------------- terrain
function bandCol(base, y, d) {
  const k = clamp(-y / 5.5);
  return rgb(mix(mix(base, VOID, 0.94 * Math.sqrt(k)), fogCol(), fogK(d) * 0.9));
}
const BANDS = [0, -0.9, -2.6, -6, -12, -22, -48];
function dist3(x, y, z) { return Math.hypot(x - C.x, y - C.y, z - C.z); }
// one vertical face along z at x = fx(z); faceDir = -1 faces -x, +1 faces +x
function faceList(fx, faceDir, base, list) {
  const vis = faceDir < 0 ? (z => C.x < fx(z)) : (z => C.x > fx(z));
  for (const [z0, z1] of STRIPS) {
    const zm = (z0 + z1) / 2; if (!vis(zm)) continue;
    const xa = fx(z0), xb = fx(z1);
    if (Math.abs(zm - C.z) > 140) continue;
    for (let b = 0; b < BANDS.length - 1; b++) {
      const y0 = BANDS[b], y1 = BANDS[b + 1], ym = (y0 + y1) / 2;
      const d = dist3((xa + xb) / 2, ym, zm);
      const shade = 1 - 0.06 * (b % 2);
      list.push({ d, pts: [[xa, y0, z0], [xb, y0, z1], [xb, y1, z1], [xa, y1, z0]], col: bandCol(base.map(v => v * shade), ym, d) });
    }
    const dn = dist3(xa, -1, z0);
    if (dn < 30) { const zc = lerp(z0, z1, hash(z0 * 7.3)), xc = fx(zc), yb = -0.6 - hash(z0 * 3.1) * 2.6; list.push({ d: dn - 0.01, line: [[xc, -0.05, zc], [xc + faceDir * 0.02, yb, zc + 0.08]], col: rgba(VOID, 0.55) }); }
  }
}
function topList(x0f, x1f, base, list, xs) {
  if (C.y < 0) return;
  for (const [z0, z1] of STRIPS) {
    const zm = (z0 + z1) / 2; if (Math.abs(zm - C.z) > 160) continue;
    const a0 = x0f(z0), b0 = x0f(z1);
    let prev = 0;
    for (const s of xs) {
      const u0 = prev, u1 = s; prev = s;
      const p = [[a0 + u0, 0, z0], [b0 + u0, 0, z1], [Math.min(b0 + u1, x1f(z1)), 0, z1], [Math.min(a0 + u1, x1f(z0)), 0, z0]];
      if (p[3][0] <= p[0][0] + 0.001 && p[2][0] <= p[1][0] + 0.001) break;
      const d = dist3((a0 + b0) / 2 + (u0 + u1) / 2, 0, zm);
      const n = noise1(zm * 0.7 + u0 * 1.3) * 0.05;
      list.push({ d, pts: p, col: rgb(mix(base.map(v => v * (1 + n)), fogCol(), fogK(d) * 0.97)) });
    }
  }
}
function drawList(list) { list.sort((p, q) => q.d - p.d); for (const it of list) { if (it.line) { const p = proj(it.line[0][0], it.line[0][1], it.line[0][2]); if (p) line3(it.line[0], it.line[1], it.col, Math.max(0.6, 0.03 * C.f / p[2])); } else fillPoly(it.pts, it.col); } }
function rimLine(fx, col, a) {
  ctx.lineCap = 'round';
  for (const [z0, z1] of STRIPS) {
    const zm = (z0 + z1) / 2; if (Math.abs(zm - C.z) > 60) continue;
    const p = proj(fx(zm), 0, zm); if (!p) continue;
    const w = Math.max(0.7, Math.min(3.5, 0.035 * C.f / p[2]));
    line3([fx(z0), 0.005, z0], [fx(z1), 0.005, z1], rgba(mix(col, fogCol(), fogK(p[2])), a), w);
  }
}
function drawRidge() {
  const c = rockCols(), list = [];
  faceList(ridgeF, 1, c.dark, list);
  faceList(ridgeR, -1, c.lit, list);
  drawList(list);
  const tl = []; topList(ridgeR, ridgeF, c.top, tl, [1.5, 3, 4.6, 6]); drawList(tl);
  if (C.y > 0) { rimLine(ridgeF, mix(c.top, [255, 240, 235], 0.45), 0.8); rimLine(ridgeR, mix(c.top, [255, 240, 235], 0.65), 0.95); }
}
function drawPlateau() {
  const c = rockCols(), list = [];
  faceList(edgeX, -1, c.lit, list);
  drawList(list);
  const tl = []; topList(edgeX, () => 1e9, c.top, tl, [1.2, 3, 6, 12, 25, 50, 110, 300]); drawList(tl);
  if (C.y > 0) {
    rimLine(edgeX, mix(c.top, [255, 240, 235], 0.65), 0.95);
    // pebbles and rocks near the edge
    for (const r of ROCKS) {
      const p = proj(r.x, r.r * 0.5, r.z); if (!p || p[2] > 40 || p[2] < 1.2 + r.r * 9) continue;
      const sc = C.f / p[2], rw = r.r * sc; if (rw < 0.7) continue;
      const fk = fogK(p[2]);
      ctx.fillStyle = rgb(mix(mix(c.dark, VOID, 0.35), fogCol(), fk)); ctx.beginPath(); ctx.ellipse(p[0], p[1] + rw * 0.25, rw, rw * 0.55, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = rgb(mix(mix(c.top, [255, 245, 235], 0.12), fogCol(), fk)); ctx.beginPath(); ctx.ellipse(p[0] - rw * 0.1, p[1], rw * 0.8, rw * 0.38, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

// low mist in the chasm
let MIST = null;
function drawMist(x, y, z) {
  if (!MIST) MIST = makeGlow([70, 58, 104], 128, 0);
  const p = proj(x, y, z); if (!p) return;
  const r = 4.2 * C.f / p[2], d = DAWN(CUR_T);
  ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(1, 0.32);
  glow(MIST, 0, 0, r, 0.22 * (1 - fogK(p[2]) * 0.6) * (1 - d * 0.5));
  ctx.restore();
}
// ---------------------------------------------------------------- the rope
const ROPE = [176, 142, 98];
function ropeCol(d) { return mix(mix(ROPE, [255, 210, 160], DAWN(CUR_T) * 0.4), fogCol(), fogK(d) * 0.9); }
function drawRopeSeg(p, q, w = 0.042) {
  const a = toCam(p), b = toCam(q); if (a[2] < 0.1 && b[2] < 0.1) return;
  const d = Math.max(0.1, (a[2] + b[2]) / 2), lw = Math.max(1.1, w * C.f / d);
  const col = ropeCol(d);
  ctx.lineCap = 'round';
  line3(p, q, rgb(mix(col, [20, 14, 10], 0.75)), lw + Math.max(1, lw * 0.35));
  line3(p, q, rgb(col), lw);
  line3(p, q, rgba(mix(col, [255, 250, 235], 0.45), 0.5), Math.max(0.6, lw * 0.28));
  if (lw > 6) { // twisted fibres: short diagonal strokes
    const A = proj(p[0], p[1], p[2]), B = proj(q[0], q[1], q[2]); if (!A || !B) return;
    const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy); if (L < 1) return;
    const ux = dx / L, uy = dy / L, nx = -uy, ny = ux, st = lw * 0.62;
    ctx.strokeStyle = rgba(mix(col, [50, 34, 20], 0.6), 0.45); ctx.lineWidth = Math.max(0.8, lw * 0.13);
    ctx.beginPath();
    for (let s = st * 0.5; s < L; s += st) { const cx = A[0] + ux * s, cy = A[1] + uy * s; ctx.moveTo(cx - nx * lw * 0.42 - ux * lw * 0.22, cy - ny * lw * 0.42 - uy * lw * 0.22); ctx.lineTo(cx + nx * lw * 0.42 + ux * lw * 0.22, cy + ny * lw * 0.42 + uy * lw * 0.22); }
    ctx.stroke();
  }
}

// ---------------------------------------------------------------- the dark ones: aura + eyes
function drawAura(F, col) {
  const S = F.SJ, a = F.a, sc = F.scale, t = CUR_T;
  if (sc * 1.8 < 30) return;
  const k = a.aura * (a.alpha === undefined ? 1 : a.alpha) * (1 - col.fk);
  for (let j = 0; j < JN; j++) {
    if (j === 3 || j === 6 || j === 9 || j === 12) continue;
    for (let m = 0; m < 2; m++) {
      const ph = t * (1.6 + m * 0.7) + j * 1.7 + m * 3.1 + (a.id || 0);
      const ox = noise1(ph) * sc * 0.07, oy = -Math.abs(noise1(ph + 9)) * sc * 0.12 - m * sc * 0.05;
      glow(PUFF, S[j * 3] + ox, S[j * 3 + 1] + oy, sc * (0.16 + 0.06 * m), 0.45 * k);
    }
  }
  ctx.globalCompositeOperation = 'lighter';
  glow(GLOW_RED, S[3], S[4], sc * 0.8, 0.05 * k);
  ctx.globalCompositeOperation = 'source-over';
}
function drawEyes(F, col) {
  const a = F.a, W3 = F.WJ, s = a.scale || 1;
  const hx = W3[6], hy = W3[7], hz = W3[8];
  const fx = F.fx, fz = F.fz, lx = F.lx, lz = F.lz;
  const r = SK.hr * s;
  const ea = a.eyes * (a.eyeA === undefined ? 1 : a.eyeA);
  for (const sd of [-1, 1]) {
    const p = proj(hx + fx * r * 0.86 + lx * sd * r * 0.38, hy + r * 0.12, hz + fz * r * 0.86 + lz * sd * r * 0.38); if (!p) continue;
    const sc = C.f / p[2];
    const er = Math.max(0.9, sc * r * 0.13);
    ctx.globalCompositeOperation = 'lighter';
    glow(GLOW_RED, p[0], p[1], Math.max(4, sc * 0.16), 0.9 * ea);
    glow(GLOW_R, p[0], p[1], Math.max(10, sc * 0.55), 0.25 * ea);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = rgba([255, 120, 100], ea); ctx.beginPath(); ctx.ellipse(p[0], p[1], er * 1.3, er * 0.75, 0, 0, Math.PI * 2); ctx.fill();
  }
}

// ---------------------------------------------------------------- effects
function drawDust(x, y, z, age, seed, n = 18, spread = 1) {
  if (age < 0 || age > 1.4) return;
  for (let i = 0; i < n; i++) {
    const a = hash(seed + i * 2.1) * Math.PI * 2, v = (0.4 + hash(seed + i * 4.3) * 1.1) * spread;
    const d = v * (1 - Math.exp(-age * 4));
    const p = proj(x + Math.cos(a) * d, y + 0.05 + age * 0.3 * hash(seed + i), z + Math.sin(a) * d); if (!p) continue;
    const sc = C.f / p[2];
    glow(GLOW_ASH, p[0], p[1], sc * (0.12 + age * 0.3) * spread, 0.45 * (1 - age / 1.4));
  }
}
// pebbles knocked off the edge, falling into the chasm
function pebbleItems(x, z, t0, t, seed, n, out) {
  const age = t - t0; if (age < 0 || age > 2.5) return;
  for (let i = 0; i < n; i++) {
    const dl = hash(seed + i * 3.3) * 0.3, u = age - dl; if (u < 0) continue;
    const px = x - 0.05 - u * (0.25 + hash(seed + i) * 0.5), pz = z + (hash(seed + i * 5.5) - 0.5) * 0.6 + u * (hash(seed + i * 7.1) - 0.5) * 0.4;
    const py = -0.02 - 4.9 * u * u, r = 0.02 + hash(seed + i * 9.1) * 0.05;
    out.push({ fx: 'pebble', x: px, y: py, z: pz, r });
  }
}
function drawPebble(o) {
  const p = proj(o.x, o.y, o.z); if (!p) return;
  const rr = Math.max(0.8, o.r * C.f / p[2]);
  ctx.fillStyle = rgb(mix(mix(rockCols().top, VOID, clamp(-o.y / 10)), fogCol(), fogK(p[2])));
  ctx.beginPath(); ctx.arc(p[0], p[1], rr, 0, Math.PI * 2); ctx.fill();
}
// chunks of the edge breaking off
function chunkItems(x, z, t0, t, seed, out) {
  const age = t - t0; if (age < 0 || age > 2.2) return;
  for (let i = 0; i < 9; i++) {
    const px = x - 0.1 - age * (0.2 + hash(seed + i) * 0.5), pz = z + (hash(seed + i * 3.1) - 0.5) * 1.0;
    const py = -0.15 * hash(seed + i * 2) - 4.9 * age * age, r = 0.08 + hash(seed + i * 5.3) * 0.16;
    out.push({ fx: 'chunk', x: px, y: py, z: pz, r, rot: age * (3 + hash(seed + i * 7) * 6) });
  }
}
function drawChunk(o) {
  const p = proj(o.x, o.y, o.z); if (!p) return;
  const rr = Math.max(1, o.r * C.f / p[2]), c = rockCols();
  ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(o.rot);
  ctx.fillStyle = rgb(mix(c.lit, VOID, clamp(-o.y / 12))); ctx.beginPath(); ctx.moveTo(-rr, -rr * 0.6); ctx.lineTo(rr * 0.8, -rr * 0.9); ctx.lineTo(rr, rr * 0.5); ctx.lineTo(-rr * 0.6, rr * 0.8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = rgb(mix(c.top, VOID, clamp(-o.y / 12))); ctx.beginPath(); ctx.moveTo(-rr, -rr * 0.6); ctx.lineTo(rr * 0.8, -rr * 0.9); ctx.lineTo(rr * 0.3, -rr * 0.2); ctx.closePath(); ctx.fill();
  ctx.restore();
}
