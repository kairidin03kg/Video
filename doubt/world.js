// world.js — the endless staircase: flights, landings, lamps, the cloud layer and the sunrise summit
'use strict';
const SD = 0.34, SR = 0.19, SW = 2.1;      // tread depth, riser height, half width
const NF = 26, LANDL = 3.6, NFL = 9;        // steps per flight, landing length, flights above landing 0
const L0X1 = 6.5;                            // landing 0 spans [0, 6.5] at y = 0
const TREADS = [], LAMPS = [], CLOUDS = [];
let SUMMIT = null, CLOUDY = 40.2;
let CLOUD_LO, CLOUD_HI, CLOUD_SH, PUFF;

function initWorld() {
  FOG.col = [9, 11, 19]; FOG.dens = 0.014;
  CLOUD_LO = makeGlow([62, 68, 92], 128, 0.25); CLOUD_HI = makeGlow([255, 226, 200], 128, 0.25); CLOUD_SH = makeGlow([92, 78, 110], 128, 0.25);
  PUFF = document.createElement('canvas'); PUFF.width = PUFF.height = 64;
  { const g = PUFF.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(4,4,7,0.9)'); gr.addColorStop(0.45, 'rgba(4,4,7,0.55)'); gr.addColorStop(1, 'rgba(4,4,7,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
  // landing 0 and the flights going down into the dark
  TREADS.push({ x0: 0, x1: L0X1, y: 0, land: 1, fl: 0 });
  let xd = 0, yd = 0;
  for (let k = 0; k < 3; k++) {
    for (let i = 1; i <= NF; i++) TREADS.push({ x0: xd - i * SD, x1: xd - (i - 1) * SD, y: yd - i * SR, fl: -k - 1, down: 1 });
    xd -= NF * SD; yd -= NF * SR;
    TREADS.push({ x0: xd - LANDL, x1: xd, y: yd, land: 1, fl: -k - 1 }); xd -= LANDL;
    LAMPS.push({ x: xd + 1.0, y: yd, z: (k % 2 ? 1 : -1) * 1.78 });
  }
  let x = L0X1, y = 0;
  LAMPS.push({ x: 4.9, y: 0, z: -1.78, main: 1 });
  for (let k = 0; k < NFL; k++) {
    const y0 = y;
    for (let i = 1; i <= NF; i++) TREADS.push({ x0: x + (i - 1) * SD, x1: x + i * SD, y: y0 + i * SR, fl: k + 1, st: i, ly: y0 + NF * SR, fx: x });
    x += NF * SD; y += NF * SR;
    const L = k === NFL - 1 ? 18 : LANDL;
    TREADS.push({ x0: x, x1: x + L, y, land: 1, fl: k + 1, top: k === NFL - 1 });
    if (k < NFL - 1 && y < CLOUDY - 2) LAMPS.push({ x: x + LANDL - 0.9, y, z: (k % 2 ? -1 : 1) * 1.78 });
    x += L;
  }
  SUMMIT = { x0: x - 18, x1: x, y };
  TREADS.sort((a, b) => a.x0 - b.x0);
  for (let i = 0; i < TREADS.length; i++) { TREADS[i].i = i; TREADS[i].prev = i > 0 ? TREADS[i - 1].y : TREADS[i].y - SR; }
  // the cloud layer
  for (let i = 0; i < 620; i++) {
    const u = hash(i * 3.1), v = hash(i * 7.7), w = hash(i * 1.9);
    CLOUDS.push({ x: SUMMIT.x0 - 150 + u * 300, z: (v - 0.5) * 300, y: CLOUDY + (w - 0.5) * 2.4, r: 7 + hash(i * 5.3) * 10, s: hash(i * 9.1) });
  }
}
function treadAt(x) {
  let a = 0, b = TREADS.length - 1;
  if (x <= TREADS[0].x0) return TREADS[0]; if (x >= TREADS[b].x1) return TREADS[b];
  while (a < b) { const m = (a + b + 1) >> 1; if (TREADS[m].x0 <= x) a = m; else b = m - 1; }
  return TREADS[a];
}
const floorY = x => treadAt(x).y;
// smooth height for a body walking up or down the flight (feet land on the treads)
function climbY(x) {
  const t = treadAt(x);
  if (t.land || t.down) return t.y;
  return Math.min(t.ly, t.y - SR + ((x - t.x0) / SD) * SR + 0.62 * SR);
}
function lampLight(x, y, z) {
  let L = 0;
  for (const l of LAMPS) { const dx = x - l.x, dz = z - l.z, dy = y - l.y; if (dy < -6 || dy > 8) continue; const d2 = dx * dx + dz * dz; L += Math.exp(-d2 / 22) * (l.main ? 1.15 : 1); }
  return L;
}
function sunLight(y) { return clamp((y - CLOUDY + 1.5) / 3); }
LIGHT_AT = a => { const y = a.y || 0; return clamp(0.22 + 0.62 * lampLight(a.x, y, a.z) + 0.75 * sunLight(y)); };

// ---------------------------------------------------------------- staircase
const STONE_D = [30, 32, 44], STONE_L = [124, 108, 94], RISE_D = [16, 17, 25], SIDE_D = [11, 12, 18];
const SUN_T = [214, 166, 128], SUN_R = [78, 62, 70];
function treadCols(t, xc, zc) {
  const L = clamp(lampLight(xc, t.y, zc) * 0.9 + 0.1 * clamp(t.y / 38)), s = sunLight(t.y);
  let top = mix(STONE_D, STONE_L, L), rise = mix(RISE_D, mix(RISE_D, STONE_L, 0.35), L);
  top = mix(top, SUN_T, s); rise = mix(rise, SUN_R, s);
  return { top, rise, side: mix(SIDE_D, [70, 54, 62], s * 0.8) };
}
function drawTread(t) {
  const xc = (t.x0 + t.x1) / 2;
  const d = Math.hypot(xc - C.x, t.y - C.y, -C.z);
  const fk = fogK(d), c = treadCols(t, xc, 0), fc = FOG.col;
  const above = C.y > CLOUDY;
  // side face (deep stone)
  if (Math.abs(C.z) > SW) {
    const zs = C.z > 0 ? SW : -SW;
    fillPoly([[t.x0, t.y, zs], [t.x1, t.y, zs], [t.x1, t.y - (above ? 6 : 40), zs], [t.x0, t.y - (above ? 6 : 40), zs]], rgb(mix(c.side, fc, fk)));
  }
  // riser between this tread and the previous one
  if (t.prev !== t.y) {
    const up = t.y > t.prev, xr = t.x0;
    if ((up && C.x < xr) || (!up && C.x > xr)) fillPoly([[xr, t.prev, -SW], [xr, t.prev, SW], [xr, t.y, SW], [xr, t.y, -SW]], rgb(mix(c.rise, fc, fk)));
  }
  // top
  if (C.y > t.y) {
    if (t.land && t.x1 - t.x0 > 2) {
      // landings: lit in strips so lamp pools read
      const n = Math.min(12, Math.ceil((t.x1 - t.x0) / 0.9));
      for (let i = 0; i < n; i++) {
        const a = t.x0 + (t.x1 - t.x0) * i / n, b = t.x0 + (t.x1 - t.x0) * (i + 1) / n;
        for (const [z0, z1] of [[-SW, -0.7], [-0.7, 0.7], [0.7, SW]]) {
          const cc = treadCols(t, (a + b) / 2, (z0 + z1) / 2);
          fillPoly([[a, t.y, z0], [b, t.y, z0], [b, t.y, z1], [a, t.y, z1]], rgb(mix(cc.top, fc, fk)));
        }
      }
    } else {
      const cl = treadCols(t, xc, -1.4), cr = treadCols(t, xc, 1.4), cm = treadCols(t, xc, 0);
      fillPoly([[t.x0, t.y, -SW], [t.x1, t.y, -SW], [t.x1, t.y, -0.7], [t.x0, t.y, -0.7]], rgb(mix(cl.top, fc, fk)));
      fillPoly([[t.x0, t.y, -0.7], [t.x1, t.y, -0.7], [t.x1, t.y, 0.7], [t.x0, t.y, 0.7]], rgb(mix(cm.top, fc, fk)));
      fillPoly([[t.x0, t.y, 0.7], [t.x1, t.y, 0.7], [t.x1, t.y, SW], [t.x0, t.y, SW]], rgb(mix(cr.top, fc, fk)));
    }
    // worn nosing highlight
    if (d < 40 && !t.land) line3([t.x0, t.y, -SW], [t.x0, t.y, SW], rgba(mix(mix(c.top, [255, 230, 200], 0.25), fc, fk), 0.7), 1);
  }
}
function line3w(a, b, style, w) { const p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]); if (!p || !q) return; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.strokeStyle = style; ctx.lineWidth = w; ctx.stroke(); }
function drawStairs(t) {
  const list = [];
  const above = C.y > CLOUDY;
  for (const tr of TREADS) {
    const xc = (tr.x0 + tr.x1) / 2;
    if (!above && tr.y > CLOUDY + 1.5) continue;
    if (above && tr.y < CLOUDY - 0.4) continue;
    const c = toCam([xc, tr.y, 0]);
    const r = (tr.x1 - tr.x0) / 2 + SW;
    if (c[2] < -r) continue;
    if (Math.hypot(xc - C.x, tr.y - C.y, C.z) > 190) continue;
    list.push([Math.hypot(xc - C.x, tr.y - C.y, C.z), tr]);
  }
  list.sort((a, b) => b[0] - a[0]);
  for (const [, tr] of list) drawTread(tr);
}
// lamps: pools of light on the floor (drawn with the floor) and posts (depth-sorted with people)
function lampFl(l, t) { return 1 - 0.1 * Math.max(0, noise1(t * 7 + l.x)) * 0.3 - (l.main ? FLICK(t) : 0); }
function drawLampPools(t) {
  if (C.y > CLOUDY) return;
  ctx.globalCompositeOperation = 'lighter';
  for (const l of LAMPS) {
    const d = Math.hypot(l.x - C.x, l.y - C.y, l.z - C.z); if (d > 120) continue;
    const p = proj(l.x + 0.2, l.y + 0.01, l.z * 0.55); if (!p) continue;
    const fk = fogK(d), fl = lampFl(l, t), sc = C.f / p[2];
    const el = Math.max(0.15, Math.abs(Math.asin(clamp((C.y - l.y) / Math.max(0.1, d), -1, 1))));
    ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(1, Math.sin(el));
    glow(GLOW_FW, 0, 0, sc * 4.2, 0.16 * fl * (1 - fk)); glow(GLOW_F, 0, 0, sc * 2.4, 0.14 * fl * (1 - fk));
    ctx.restore();
  }
  ctx.globalCompositeOperation = 'source-over';
}
function lampItems(t, items) {
  if (C.y > CLOUDY) return;
  for (const l of LAMPS) {
    const d = Math.hypot(l.x - C.x, l.y + 2 - C.y, l.z - C.z); if (d > 120) continue;
    const c = toCam([l.x, l.y + 2, l.z]); if (c[2] < 0.3) continue;
    items.push({ d: c[2], draw: () => drawLampPost(l, t, d) });
  }
}
function drawLampPost(l, t, d) {
  const fk = fogK(d), fl = lampFl(l, t);
  const s = Math.sign(l.z) || 1, top = [l.x, l.y + 4.3, l.z], arm = [l.x, l.y + 4.3, l.z - s * 0.55];
  const pb = proj(l.x, l.y, l.z), pt = proj(top[0], top[1], top[2]); if (!pb || !pt) return;
  const sc = C.f / pt[2];
  const pc = rgb(mix([8, 8, 11], FOG.col, fk));
  ctx.lineCap = 'round';
  ctx.strokeStyle = pc; ctx.lineWidth = Math.max(1, sc * 0.09); ctx.beginPath(); ctx.moveTo(pb[0], pb[1]); ctx.lineTo(pt[0], pt[1]); ctx.stroke();
  const pa = proj(arm[0], arm[1], arm[2]); if (!pa) return;
  ctx.lineWidth = Math.max(1, sc * 0.06); ctx.beginPath(); ctx.moveTo(pt[0], pt[1]); ctx.lineTo(pa[0], pa[1]); ctx.stroke();
  const ph = proj(arm[0], arm[1] - 0.16, arm[2]); if (!ph) return;
  ctx.fillStyle = pc; ctx.beginPath(); ctx.arc(pa[0], pa[1] + sc * 0.05, Math.max(1.5, sc * 0.15), Math.PI, 0); ctx.fill();
  ctx.globalCompositeOperation = 'lighter';
  glow(GLOW_FW, ph[0], ph[1], Math.max(4, sc * 0.5), 0.9 * fl * (1 - fk * 0.6));
  glow(GLOW_F, ph[0], ph[1], Math.max(10, sc * 2.6), 0.35 * fl * (1 - fk * 0.7));
  glow(GLOW_F, ph[0], ph[1], Math.max(20, sc * 7), 0.07 * fl * (1 - fk * 0.7));
  ctx.globalCompositeOperation = 'source-over';
}
let FLICK = t => 0;

// ---------------------------------------------------------------- sky, void, clouds
function drawSky(t) {
  const hy = horizonY();
  if (C.y > CLOUDY) {
    const g = ctx.createLinearGradient(0, hy - 1200, 0, hy);
    g.addColorStop(0, '#0a1230'); g.addColorStop(0.42, '#2d2f5c'); g.addColorStop(0.72, '#9a5a66'); g.addColorStop(0.9, '#f09a6c'); g.addColorStop(1, '#ffd29a');
    ctx.fillStyle = g; ctx.fillRect(-50, -50, W + 100, H + 100);
    const s = proj(C.x + 900, C.y + 45, C.z + 60);
    if (s) {
      ctx.globalCompositeOperation = 'lighter';
      glow(GLOW_FW, s[0], s[1], 600, 0.5); glow(GLOW_FW, s[0], s[1], 170, 0.9); glow(GLOW_W, s[0], s[1], 55, 1);
      ctx.globalCompositeOperation = 'source-over';
    }
    // the sea of clouds below the horizon
    const dh = C.f * Math.tan(Math.atan2(C.y - CLOUDY, 260));
    const cy = hy + dh;
    if (cy < H + 50) {
      const g2 = ctx.createLinearGradient(0, cy - 30, 0, cy + 700);
      g2.addColorStop(0, 'rgba(255,196,160,0)'); g2.addColorStop(0.05, '#f2b08e'); g2.addColorStop(0.3, '#b98a98'); g2.addColorStop(1, '#5d5276');
      ctx.fillStyle = g2; ctx.fillRect(-50, cy - 30, W + 100, H + 100 - cy);
    }
  } else {
    const g = ctx.createLinearGradient(0, hy - 900, 0, hy + 600);
    g.addColorStop(0, '#0b0f1e'); g.addColorStop(0.5, '#05070d'); g.addColorStop(1, '#020203');
    ctx.fillStyle = g; ctx.fillRect(-50, -50, W + 100, H + 100);
    // the light above the clouds, over the summit
    const s = proj(SUMMIT.x0 + 8, CLOUDY + 2, 0);
    if (s) {
      ctx.globalCompositeOperation = 'lighter';
      const sc = C.f / s[2];
      glow(GLOW_FW, s[0], s[1], Math.min(900, sc * 60), 0.22); glow(GLOW_FW, s[0], s[1], Math.min(400, sc * 18), 0.3);
      ctx.globalCompositeOperation = 'source-over';
    }
  }
}
function drawClouds(t) {
  const above = C.y > CLOUDY;
  const list = [];
  for (const c of CLOUDS) {
    const x = c.x + t * 0.6 * (c.s - 0.3);
    const q = toCam([x, c.y, c.z]); if (q[2] < 1) continue;
    list.push([q[2], c, x]);
  }
  list.sort((a, b) => b[0] - a[0]);
  for (const [dz, c, x] of list) {
    const p = proj(x, c.y, c.z); if (!p) continue;
    const r = c.r * C.f / dz;
    const el = clamp(Math.abs(C.y - c.y) / Math.max(1, Math.hypot(x - C.x, c.z - C.z)), 0.12, 1);
    const ds = Math.hypot(x - SUMMIT.x0 - 8, c.z);
    const warm = clamp(1 - ds / 70);
    ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(1, 0.35 + 0.65 * el);
    if (above) {
      glow(CLOUD_SH, 0, r * 0.18, r * 1.2, 0.35);
      glow(CLOUD_HI, 0, -r * 0.12, r * 1.0, 0.5);
    } else {
      glow(CLOUD_LO, 0, 0, r * 1.25, 0.6);
      if (warm > 0) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_FW, 0, 0, r, 0.16 * warm * warm); ctx.globalCompositeOperation = 'source-over'; }
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------- the living shadow: aura + eyes + floor shadows
function drawAura(F, col) {
  const S = F.SJ, a = F.a, sc = F.scale, t = a.t || 0;
  if (sc * 1.8 < 30) return;
  const k = a.aura * (a.alpha === undefined ? 1 : a.alpha) * (1 - col.fk);
  for (let j = 0; j < JN; j++) {
    if (j === 3 || j === 6 || j === 9 || j === 12) continue;
    for (let m = 0; m < 2; m++) {
      const ph = t * (1.6 + m * 0.7) + j * 1.7 + m * 3.1;
      const ox = noise1(ph) * sc * 0.07, oy = -Math.abs(noise1(ph + 9)) * sc * 0.12 - m * sc * 0.05;
      glow(PUFF, S[j * 3] + ox, S[j * 3 + 1] + oy, sc * (0.16 + 0.06 * m), 0.5 * k);
    }
  }
  ctx.globalCompositeOperation = 'lighter';
  glow(GLOW_RED, S[3], S[4], sc * 0.8, 0.05 * k);
  ctx.globalCompositeOperation = 'source-over';
}
function drawEyes(F, col) {
  const a = F.a, W3 = F.WJ, s = a.scale || 1;
  const hx = W3[6], hy = W3[7], hz = W3[8];
  // face direction: from neck to head projected horizontally + facing
  const fx = F.fx, fz = F.fz, lx = F.lx, lz = F.lz;
  const r = SK.hr * s;
  for (const sd of [-1, 1]) {
    const p = proj(hx + fx * r * 0.86 + lx * sd * r * 0.38, hy + r * 0.12, hz + fz * r * 0.86 + lz * sd * r * 0.38); if (!p) continue;
    const sc = C.f / p[2];
    const er = Math.max(0.9, sc * r * 0.13) * (a.blink ? 0.4 : 1);
    ctx.globalCompositeOperation = 'lighter';
    glow(GLOW_RED, p[0], p[1], Math.max(4, sc * 0.16), 0.9 * a.eyes);
    glow(GLOW_R, p[0], p[1], Math.max(10, sc * 0.55), 0.25 * a.eyes);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = rgba([255, 120, 100], a.eyes); ctx.beginPath(); ctx.ellipse(p[0], p[1], er * 1.3, er * 0.75, 0, 0, Math.PI * 2); ctx.fill();
  }
}
// a flat shadow on the stairs, cast away from the light (dir = unit xz vector)
function flatWarp(dir, len) {
  return (WJ, a) => {
    const bx = a.x, bz = a.z, by = a.y || 0;
    for (let i = 0; i < JN; i++) {
      const u = Math.max(0, WJ[i * 3 + 1] - by) * len;
      const x = WJ[i * 3] + dir[0] * u, z = WJ[i * 3 + 2] + dir[1] * u;
      WJ[i * 3] = x; WJ[i * 3 + 2] = z; WJ[i * 3 + 1] = floorY(x) + 0.012;
    }
  };
}
// the shadow standing up: rotate about its feet from lying (th = 90) to upright (th = 0)
function peelWarp(th, dirx) {
  const c = Math.cos(th * DEG), s = Math.sin(th * DEG), fl = clamp((th - 55) / 35);
  return (WJ, a) => {
    const bx = a.x, by = a.y || 0;
    for (let i = 0; i < JN; i++) {
      const dx = WJ[i * 3] - bx, dy = WJ[i * 3 + 1] - by;
      const x = bx + dx * c + dy * s * dirx, y = by - dx * s * dirx + dy * c, f = floorY(x) + 0.012;
      WJ[i * 3] = x; WJ[i * 3 + 1] = Math.max(lerp(y, f, fl), f);
    }
  };
}

// ---------------------------------------------------------------- effects
// black smoke burst when a shadow is destroyed
function drawBurst(x, y, z, age, seed, big = 1) {
  if (age < 0 || age > 2.6) return;
  const p0 = proj(x, y, z); if (!p0) return;
  for (let i = 0; i < 46; i++) {
    const a = hash(seed + i * 1.3) * Math.PI * 2, b = (hash(seed + i * 2.7) - 0.3) * 1.6, v = (0.8 + hash(seed + i * 3.9) * 2.2) * big;
    const d = v * (1 - Math.exp(-age * 3.2));
    const px = x + Math.cos(a) * Math.cos(b) * d, py = y + Math.sin(b) * d * 0.8 + age * 0.35, pz = z + Math.sin(a) * Math.cos(b) * d;
    const p = proj(px, py, pz); if (!p) continue;
    const sc = C.f / p[2];
    const r = sc * (0.16 + 0.22 * age) * big * (0.7 + hash(seed + i) * 0.6);
    glow(PUFF, p[0], p[1], r, 0.85 * Math.pow(1 - age / 2.6, 1.4));
  }
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 30; i++) {
    const a = hash(seed + i * 5.1) * Math.PI * 2, b = (hash(seed + i * 6.3) - 0.2) * 1.8, v = (1.5 + hash(seed + i * 7.7) * 3) * big;
    const d = v * age, px = x + Math.cos(a) * Math.cos(b) * d, py = y + Math.sin(b) * d - 1.4 * age * age, pz = z + Math.sin(a) * Math.cos(b) * d;
    const p = proj(px, py, pz); if (!p) continue;
    const sc = C.f / p[2], k = clamp(1 - age / (0.7 + hash(seed + i) * 0.8));
    if (k <= 0) continue;
    glow(GLOW_RED, p[0], p[1], Math.max(2, sc * 0.05), k);
  }
  if (age < 0.35) { const sc = C.f / p0[2]; glow(GLOW_R, p0[0], p0[1], sc * 2.2, 0.5 * (1 - age / 0.35)); glow(GLOW_FW, p0[0], p0[1], sc * 1.2, 0.5 * (1 - age / 0.35)); }
  ctx.globalCompositeOperation = 'source-over';
}
// stone dust kicked up by an impact
function drawImpact(x, y, z, age, seed) {
  if (age < 0 || age > 1.4) return;
  for (let i = 0; i < 24; i++) {
    const a = hash(seed + i * 2.1) * Math.PI * 2, v = 0.6 + hash(seed + i * 4.3) * 1.4;
    const d = v * (1 - Math.exp(-age * 4));
    const p = proj(x + Math.cos(a) * d, y + 0.05 + age * 0.25 * hash(seed + i), z + Math.sin(a) * d); if (!p) continue;
    const sc = C.f / p[2];
    glow(GLOW_ASH, p[0], p[1], sc * (0.18 + age * 0.35), 0.5 * (1 - age / 1.4));
  }
}
