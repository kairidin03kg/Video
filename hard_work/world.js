'use strict';
// World: two depth layers. 'L' = front/lower lane (HARD WORK), 'U' = back/upper lane (MONEY), drawn shifted by O.
const O = [-16, -30];          // depth vector for top/side faces (back = up-left)
const WALK = .45;               // characters walk at 45% of the walkway depth
const S_MAN = 1.5;              // stickman scale
const STEP_W = 30;

// ---------- surfaces ----------
const SURF_L = [
  { k: 'flat', x0: -900, x1: 420, y: 0 },
  { k: 'flat', x0: 420, x1: 1100, y: -110 },
  { k: 'stairs', x0: 1100, x1: 2000, y0: -110, y1: -670, light: 'red' },
  { k: 'flat', x0: 2000, x1: 2380, y: -670 },
  { k: 'flat', x0: 2560, x1: 2960, y: -670 },
  { k: 'stairs', x0: 2960, x1: 3260, y0: -670, y1: -790, light: 'red' },
  { k: 'flat', x0: 3260, x1: 3640, y: -790 },
  { k: 'flat', x0: 3640, x1: 3900, y: -1130 },
  { k: 'stairs', x0: 3900, x1: 4500, y0: -1130, y1: -1610, light: 'red' },
  { k: 'flat', x0: 4500, x1: 4800, y: -1610 },
  { k: 'flat', x0: 4800, x1: 4980, y: -2150, tower: 1 },
  { k: 'flat', x0: 4980, x1: 6200, y: -1610 },
];
const SURF_U = [
  { k: 'flat', x0: -900, x1: 300, y: -300 },
  { k: 'flat', x0: 300, x1: 700, y: -410 },
  { k: 'flat', x0: 800, x1: 1150, y: -410 },
  { k: 'esc', x0: 1150, x1: 2050, y0: -410, y1: -950 },
  { k: 'flat', x0: 2050, x1: 2400, y: -950 },
  { k: 'flat', x0: 2600, x1: 3000, y: -950 },
  { k: 'stairs', x0: 3000, x1: 3300, y0: -950, y1: -1130, light: 'gold' },
  { k: 'flat', x0: 3300, x1: 3700, y: -1130 },
  { k: 'flat', x0: 3700, x1: 3790, y: -1130, pit: 1 },
  { k: 'flat', x0: 3790, x1: 4200, y: -1550 },
  { k: 'flat', x0: 4200, x1: 6200, y: -1890 },
];
function floorAt(surf, x) {
  for (const s of surf) {
    if (x >= s.x0 && x <= s.x1) {
      if (s.k === 'flat') return s.y;
      const n = Math.round((s.x1 - s.x0) / STEP_W), rise = (s.y0 - s.y1) / n;
      return s.y0 - (x - s.x0) / (s.x1 - s.x0) * (s.y0 - s.y1) - rise * .5;
    }
  }
  return 0;
}
const floorL = x => floorAt(SURF_L, x), floorU = x => floorAt(SURF_U, x);

// ---------- palette ----------
const PAL = {
  front0: [44, 47, 58], front1: [22, 23, 30], top0: [86, 92, 112], top1: [64, 69, 86], side: [50, 54, 70], edge: 'rgba(130,138,166,.85)',
};
function poly(c, pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); }
// box with front face, top face, and exposed left face [yt, yl]
function drawBox(c, x0, x1, yt, yb, yl, opt = {}) {
  const ox = O[0], oy = O[1];
  // left face
  if (yl > yt) {
    c.fillStyle = opt.side || rgb(PAL.side);
    poly(c, [[x0, yt], [x0 + ox, yt + oy], [x0 + ox, yl + oy], [x0, yl]]); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.035)'; c.lineWidth = 1;
    for (let y = yt + 26; y < yl; y += 26) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + ox, y + oy); c.stroke(); }
  }
  // top face
  const tg = c.createLinearGradient(0, yt + oy, 0, yt);
  tg.addColorStop(0, rgb(opt.top1 || PAL.top1)); tg.addColorStop(1, rgb(opt.top0 || PAL.top0));
  c.fillStyle = tg; poly(c, [[x0, yt], [x1, yt], [x1 + ox, yt + oy], [x0 + ox, yt + oy]]); c.fill();
  if (!opt.noTiles) { c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1; for (let x = Math.ceil(x0 / 48) * 48; x < x1; x += 48) { c.beginPath(); c.moveTo(x, yt); c.lineTo(x + ox, yt + oy); c.stroke(); } }
  // front face
  const fg = c.createLinearGradient(0, yt, 0, yt + 340);
  fg.addColorStop(0, rgb(opt.front0 || PAL.front0)); fg.addColorStop(1, rgb(opt.front1 || PAL.front1));
  c.fillStyle = fg; c.fillRect(x0, yt, x1 - x0, yb - yt);
  if (!opt.noBricks) {
    c.strokeStyle = 'rgba(255,255,255,.04)'; c.lineWidth = 1;
    const ye = Math.min(yb, yt + 600);
    for (let y = yt + 26, r = 0; y < ye; y += 26, r++) {
      c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
      for (let x = x0 + (r % 2 ? 30 : 0) + 60; x < x1; x += 60) { c.beginPath(); c.moveTo(x, y - 26); c.lineTo(x, y); c.stroke(); }
    }
  }
  // edges
  c.strokeStyle = opt.edge || PAL.edge; c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(x0 + ox, yt + oy); c.lineTo(x1 + ox, yt + oy); c.stroke();
  c.beginPath(); c.moveTo(x0, yt); c.lineTo(x1, yt); c.stroke();
  if (yl > yt) { c.beginPath(); c.moveTo(x0 + ox, yt + oy); c.lineTo(x0, yt); c.lineTo(x0, yl); c.stroke(); }
}
// stairs as step boxes
function drawStairs(c, s, t, view, isEsc, layerU) {
  const n = Math.round((s.x1 - s.x0) / STEP_W), rise = (s.y0 - s.y1) / n;
  const off = isEsc ? (t * 42) % STEP_W : 0; // escalator steps move up
  // solid body under steps
  c.fillStyle = rgb(PAL.front1);
  poly(c, [[s.x0, s.y0], [s.x1, s.y1], [s.x1, s.y1 + 1200], [s.x0, s.y0 + 1200]]); c.fill();
  for (let i = -1; i < n; i++) {
    let a = s.x0 + i * STEP_W + off, b = a + STEP_W;
    const top = s.y0 - (i + 1) * rise - (isEsc ? off / STEP_W * rise : 0);
    if (b <= s.x0 || a >= s.x1) continue;
    a = Math.max(a, s.x0); b = Math.min(b, s.x1);
    if (b < view[0] - 40 || a > view[1] + 40) continue;
    drawBox(c, a, b, top, top + 46 + rise, top + rise, { noTiles: 1, noBricks: 1, edge: isEsc ? 'rgba(255,214,120,.55)' : 'rgba(150,158,186,.8)' });
  }
  // side stringer with lights
  const ox = O[0];
  const sy = k => lerp(s.y0, s.y1, k);
  const fg = c.createLinearGradient(0, s.y1, 0, s.y0 + 120);
  fg.addColorStop(0, isEsc ? '#2a2d3a' : '#262833'); fg.addColorStop(1, '#17181f');
  c.fillStyle = fg; poly(c, [[s.x0 - 6, s.y0 + 26], [s.x1 - 6, s.y1 + 26], [s.x1 - 6, s.y1 + 70], [s.x0 - 6, s.y0 + 70]]); c.fill();
  c.strokeStyle = isEsc ? 'rgba(255,200,90,.7)' : 'rgba(150,158,186,.6)'; c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(s.x0 - 6, s.y0 + 26); c.lineTo(s.x1 - 6, s.y1 + 26); c.stroke();
  const lc = s.light === 'red' ? [255, 60, 80] : [255, 205, 90];
  const nl = Math.floor((s.x1 - s.x0) / 34);
  for (let i = 0; i <= nl; i++) {
    const k = i / nl, x = lerp(s.x0, s.x1, k) - 6, y = sy(k) + 48;
    if (x < view[0] - 20 || x > view[1] + 20) continue;
    const fl = isEsc ? .6 + .4 * Math.sin(t * 6 - i * .7) : 1;
    c.fillStyle = rgb(lc, .25 * fl); c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill();
    c.fillStyle = rgb(mix(lc, [255, 255, 255], .3), fl); c.beginPath(); c.arc(x, y, 2.1, 0, 7); c.fill();
  }
  if (isEsc) { // glass balustrade with gold rail + lights (behind the rider)
    c.fillStyle = 'rgba(40,46,64,.55)';
    poly(c, [[s.x0 + ox, s.y0 - 6 + O[1]], [s.x1 + ox, s.y1 - 6 + O[1]], [s.x1 + ox, s.y1 - 66 + O[1]], [s.x0 + ox, s.y0 - 66 + O[1]]]); c.fill();
    c.strokeStyle = 'rgba(255,210,110,.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(s.x0 + ox, s.y0 - 66 + O[1]); c.lineTo(s.x1 + ox, s.y1 - 66 + O[1]); c.stroke();
    for (let i = 0; i <= nl * 1.4; i++) {
      const k = ((i / (nl * 1.4)) + t * .03) % 1, x = lerp(s.x0, s.x1, k) + ox, y = sy(k) - 66 + O[1];
      if (x < view[0] - 20 || x > view[1] + 20) continue;
      c.fillStyle = 'rgba(255,220,120,.35)'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill();
      c.fillStyle = '#ffe7a6'; c.beginPath(); c.arc(x, y, 1.8, 0, 7); c.fill();
    }
  }
}
function drawSurfaces(c, surf, t, view, layerU) {
  for (let i = 0; i < surf.length; i++) {
    const s = surf[i];
    if (s.x1 < view[0] - 60 || s.x0 > view[1] + 60) continue;
    if (s.k === 'flat') {
      const prev = surf[i - 1];
      let yl = s.y + 1600;
      if (prev && Math.abs(prev.x1 - s.x0) < 1) { const py = prev.k === 'flat' ? prev.y : prev.y1; yl = py > s.y ? py : s.y; }
      const x0 = Math.max(s.x0, view[0] - 80), x1 = Math.min(s.x1, view[1] + 80);
      drawBox(c, x0 === s.x0 ? s.x0 : x0, x1, s.y, s.y + 1600, x0 === s.x0 ? yl : s.y, s.tower ? { front0: [40, 43, 54], front1: [26, 28, 36] } : {});
      if (s.tower) drawTowerDetails(c, s, t);
    } else drawStairs(c, s, t, view, s.k === 'esc', layerU);
  }
}
function drawTowerDetails(c, s, t) {
  // handholds on the left face + vertical seams
  c.fillStyle = '#5a6076';
  for (let y = s.y + 30; y < -1620; y += 34) { const x = s.x0 + O[0] * .5 - 2; c.fillRect(x - 3, y, 6, 4); }
  c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = 2;
  for (let x = s.x0 + 30; x < s.x1; x += 50) { c.beginPath(); c.moveTo(x, s.y); c.lineTo(x, s.y + 540); c.stroke(); }
}

// ---------- background ----------
function drawBackground(c, cam, t) {
  const W = 720, H = 1280;
  const storm = smooth(28.2, 29.4, t);
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, rgb(mix([10, 11, 15], [70, 78, 100], storm)));
  g.addColorStop(.55, rgb(mix([14, 15, 20], [36, 40, 54], storm)));
  g.addColorStop(1, rgb(mix([8, 9, 12], [16, 18, 24], storm)));
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // curtains: vertical folds with parallax
  const px = cam.x * .12;
  for (let k = -2; k < 26; k++) {
    const x = k * 34 - (px % 34);
    const sh = .5 + .5 * Math.sin(k * 1.7 + Math.floor((px) / 34) * 1.7);
    const cg = c.createLinearGradient(x, 0, x + 34, 0);
    const a = (.10 + .08 * sh) * (1 - storm * .55);
    cg.addColorStop(0, `rgba(0,0,0,${a + .08})`); cg.addColorStop(.5, `rgba(120,130,160,${a * .5})`); cg.addColorStop(1, `rgba(0,0,0,${a + .08})`);
    c.fillStyle = cg; c.fillRect(x, 0, 34, H);
  }
  // god light at the end
  const gl = smooth(35.2, 36.0, t);
  if (gl > 0) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 7; k++) {
      const x = 130 + k * 92 + Math.sin(k * 3.1) * 20, w = 18 + 14 * hash(k + 3);
      const lg = c.createLinearGradient(0, 0, 0, H * .75);
      lg.addColorStop(0, `rgba(235,225,205,${.38 * gl})`); lg.addColorStop(1, 'rgba(235,225,205,0)');
      c.fillStyle = lg; c.fillRect(x, 0, w, H * .75);
    }
    c.restore();
  }
}

// ---------- props ----------
function drawLamp(c, x, y, t, col = [255, 200, 90], h = 70) {
  c.strokeStyle = '#2c2f3a'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke();
  c.save(); c.globalCompositeOperation = 'lighter';
  const f = .85 + .15 * Math.sin(t * 7 + x);
  const g = c.createRadialGradient(x, y - h, 1, x, y - h, 40); g.addColorStop(0, rgb(col, .7 * f)); g.addColorStop(1, rgb(col, 0));
  c.fillStyle = g; c.beginPath(); c.arc(x, y - h, 40, 0, 7); c.fill(); c.restore();
  c.fillStyle = rgb(mix(col, [255, 255, 255], .5)); c.beginPath(); c.arc(x, y - h, 3.6, 0, 7); c.fill();
}
function drawRedLight(c, x, y, t) {
  c.fillStyle = 'rgba(255,40,70,.22)'; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill();
  c.fillStyle = '#ff5a72'; c.beginPath(); c.arc(x, y, 2.4, 0, 7); c.fill();
}
// money stack (green bills block) with 3D top
function drawStack(c, x, yb, w, h, a = 1) {
  if (h <= 0) return;
  c.save(); c.globalAlpha *= a;
  const ox = O[0] * .6, oy = O[1] * .6;
  c.fillStyle = '#3f9a5a'; poly(c, [[x, yb - h], [x + ox, yb - h + oy], [x + ox, yb + oy], [x, yb]]); c.fill();
  c.fillStyle = '#9cefae'; poly(c, [[x, yb - h], [x + w, yb - h], [x + w + ox, yb - h + oy], [x + ox, yb - h + oy]]); c.fill();
  const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#62c47a'); g.addColorStop(.5, '#7fdb93'); g.addColorStop(1, '#55b56d');
  c.fillStyle = g; c.fillRect(x, yb - h, w, h);
  c.strokeStyle = 'rgba(20,80,40,.45)'; c.lineWidth = 1;
  for (let y = yb - 5; y > yb - h; y -= 5) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke(); }
  c.fillStyle = 'rgba(230,255,235,.5)'; c.fillRect(x + w * .4, yb - h, 2, h);
  c.restore();
}
function drawGoldPlank(c, x, y, w, a = 1) {
  c.save(); c.globalAlpha *= a;
  const ox = O[0], oy = O[1];
  c.fillStyle = '#c48f1e'; c.fillRect(x, y, w, 8);
  c.fillStyle = '#ffd25a'; poly(c, [[x, y], [x + w, y], [x + w + ox, y + oy], [x + ox, y + oy]]); c.fill();
  c.strokeStyle = 'rgba(120,80,10,.7)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + w, y); c.lineTo(x + w + ox, y + oy); c.stroke();
  c.restore();
}
// elevator shaft frame (lower coords), cab drawn separately
function drawShaft(c, x0, x1, yBot, yTop, t) {
  c.fillStyle = '#15161c'; c.fillRect(x0 + 4, yTop, x1 - x0 - 8, yBot - yTop);
  for (const x of [x0, x1 - 8]) { c.fillStyle = '#2c2f3c'; c.fillRect(x, yTop - 30, 8, yBot - yTop + 30); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x, yTop - 30, 2, yBot - yTop + 30); }
  c.fillStyle = '#2c2f3c'; c.fillRect(x0 - 6, yTop - 42, x1 - x0 + 12, 16);
  // red light strip
  c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createLinearGradient(x0 - 18, 0, x0 - 6, 0); g.addColorStop(0, 'rgba(255,30,60,0)'); g.addColorStop(1, 'rgba(255,30,60,.5)');
  c.fillStyle = g; c.fillRect(x0 - 18, yTop + 40, 12, yBot - yTop - 80); c.restore();
  c.fillStyle = '#ff2a48'; c.fillRect(x0 - 8, yTop + 40, 3, yBot - yTop - 80);
}
function drawCab(c, x, yb, w, h, t, lit) {
  const ox = O[0] * .7, oy = O[1] * .7;
  c.fillStyle = '#3a3e4e'; poly(c, [[x, yb - h], [x + w, yb - h], [x + w + ox, yb - h + oy], [x + ox, yb - h + oy]]); c.fill();
  c.fillStyle = '#2b2e3a'; poly(c, [[x, yb - h], [x + ox, yb - h + oy], [x + ox, yb + oy], [x, yb]]); c.fill();
  const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#454a5c'); g.addColorStop(1, '#2f3341');
  c.fillStyle = g; c.fillRect(x, yb - h, w, h);
  c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1.2; c.strokeRect(x + 6, yb - h + 6, w - 12, h - 12);
  c.beginPath(); c.moveTo(x + w / 2, yb - h + 6); c.lineTo(x + w / 2, yb - 6); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.18)'; for (const [px, py] of [[10, 12], [w - 10, 12], [10, h - 12], [w - 10, h - 12]]) { c.beginPath(); c.arc(x + px, yb - h + py, 1.6, 0, 7); c.fill(); }
  c.fillStyle = '#ffcf3a'; c.fillRect(x + 4, yb - 5, 6, 3); c.fillRect(x + w - 10, yb - 5, 6, 3);
  if (lit > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,205,100,${.35 * lit})`; c.fillRect(x, yb - h, w, h); c.restore(); c.strokeStyle = `rgba(255,214,110,${lit})`; c.lineWidth = 2; c.strokeRect(x, yb - h, w, h); }
}
// boulder with craters and cracks
function drawBoulder(c, x, y, r, dmg, t, seed) {
  c.save();
  const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r);
  g.addColorStop(0, '#9aa1c2'); g.addColorStop(.6, '#5d6385'); g.addColorStop(1, '#30344a');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = 'rgba(15,16,24,.8)'; c.lineWidth = 2; c.stroke();
  const R = rng(seed);
  for (let i = 0; i < 9; i++) {
    const a = R() * TAU, d = Math.sqrt(R()) * r * .75, cr = 5 + R() * 11;
    c.fillStyle = 'rgba(40,44,64,.45)'; c.beginPath(); c.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, cr, cr * .7, a, 0, 7); c.fill();
    c.fillStyle = 'rgba(200,205,230,.12)'; c.beginPath(); c.ellipse(x + Math.cos(a) * d - 1.5, y + Math.sin(a) * d - 1.5, cr * .6, cr * .4, a, 0, 7); c.fill();
  }
  if (dmg > 0) { // cracks spreading from the hit point (left side)
    const hx = x - r * .92, hy = y - r * .05;
    c.strokeStyle = 'rgba(12,12,20,.85)'; c.lineWidth = 1.8; c.lineCap = 'round';
    const nb = Math.ceil(dmg * 9);
    for (let b = 0; b < nb; b++) {
      const R2 = rng(seed * 7 + b);
      let px = hx, py = hy, a = (R2() - .5) * 1.8;
      const L = r * (.4 + 1.5 * dmg) * (.5 + R2() * .6);
      c.beginPath(); c.moveTo(px, py);
      for (let s = 0; s < 6; s++) { a += (R2() - .5) * .9; px += Math.cos(a) * L / 6; py += Math.sin(a) * L / 6; if (Math.hypot(px - x, py - y) > r - 2) break; c.lineTo(px, py); }
      c.stroke();
    }
    c.strokeStyle = `rgba(230,236,255,${.25 + .4 * dmg})`; c.lineWidth = .8; c.stroke();
  }
  c.restore();
}
// cubes debris flying from a broken boulder
function drawCubes(c, x, y, age, n, seed, spread = 1) {
  if (age < 0 || age > 2.2) return;
  const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * (.05 + .9 * R()), v = (160 + 320 * R()) * spread;
    const vx = Math.cos(a) * v * (R() < .5 ? -1 : 1) * .7, vy = Math.sin(a) * v;
    const px = x + vx * age + (R() - .5) * 60, py = y + vy * age + 520 * age * age + (R() - .5) * 60;
    const sz = 7 + R() * 13, rot = R() * 6 + age * (R() - .5) * 8;
    c.save(); c.translate(px, py); c.rotate(rot); c.globalAlpha = clamp((2.2 - age) / .5);
    c.fillStyle = '#545a74'; c.fillRect(-sz / 2, -sz / 2, sz, sz);
    c.fillStyle = '#7a809e'; c.fillRect(-sz / 2, -sz / 2, sz, sz * .3);
    c.strokeStyle = 'rgba(10,10,16,.6)'; c.lineWidth = 1; c.strokeRect(-sz / 2, -sz / 2, sz, sz);
    c.restore();
  }
}
// swinging crate on a cable
function pendulum(px, py, L, amp, w, t, ph) { const a = amp * Math.sin(w * t + ph); return { a, x: px + Math.sin(a) * L, y: py + Math.cos(a) * L }; }
function drawCrate(c, px, py, cx, cy, a) {
  c.strokeStyle = '#3a3e4c'; c.lineWidth = 2; c.beginPath(); c.moveTo(px, py); c.lineTo(cx, cy - 20); c.stroke();
  c.save(); c.translate(cx, cy); c.rotate(a * .6);
  const ox = O[0] * .5, oy = O[1] * .5;
  c.fillStyle = '#20222c'; poly(c, [[-23, -20], [23, -20], [23 + ox, -20 + oy], [-23 + ox, -20 + oy]]); c.fill();
  c.fillStyle = '#2a2d3a'; c.fillRect(-23, -20, 46, 40);
  c.strokeStyle = 'rgba(255,205,90,.85)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-23, -20); c.lineTo(23, -20); c.stroke();
  c.fillStyle = 'rgba(255,40,70,.85)'; c.fillRect(-23, -12, 5, 24); c.fillRect(18, -12, 5, 24);
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,40,70,.25)'; c.fillRect(-28, -16, 12, 32); c.fillRect(16, -16, 12, 32); c.restore();
  c.restore();
}
function drawGantry(c, x0, x1, y) {
  c.strokeStyle = '#262934'; c.lineWidth = 6; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
  c.lineWidth = 2; for (let x = x0; x < x1 - 40; x += 60) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30, y - 22); c.lineTo(x + 60, y); c.stroke(); }
  c.lineWidth = 2; c.beginPath(); c.moveTo(x0, y - 22); c.lineTo(x1, y - 22); c.stroke();
}
function drawGlassLift(c, x, yb, w, h, lit) {
  c.save();
  if (lit > 0) { c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x + w / 2, yb - h / 2, 10, x + w / 2, yb - h / 2, 120); g.addColorStop(0, `rgba(255,205,100,${.35 * lit})`); g.addColorStop(1, 'rgba(255,205,100,0)'); c.fillStyle = g; c.fillRect(x - 120, yb - h - 120, w + 240, h + 240); c.globalCompositeOperation = 'source-over'; }
  c.fillStyle = `rgba(150,170,210,${.12 + .12 * lit})`; c.fillRect(x, yb - h, w, h);
  c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 12, yb - h + 10); c.lineTo(x + 30, yb - h + 60); c.stroke();
  c.strokeStyle = '#e2b24a'; c.lineWidth = 3; c.strokeRect(x, yb - h, w, h);
  c.fillStyle = '#e2b24a'; c.fillRect(x - 3, yb - 4, w + 6, 6);
  c.restore();
}
function drawVipDoor(c, x, yb, glow, t) {
  const w = 54, h = 104;
  c.save();
  if (glow > 0) { c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, yb - h / 2, 5, x, yb - h / 2, 130); g.addColorStop(0, `rgba(255,214,110,${.6 * glow})`); g.addColorStop(1, 'rgba(255,214,110,0)'); c.fillStyle = g; c.fillRect(x - 130, yb - h - 130, 260, h + 260); c.globalCompositeOperation = 'source-over'; }
  c.fillStyle = '#16171d'; c.fillRect(x - w / 2, yb - h, w, h);
  if (glow > 0) { c.fillStyle = `rgba(255,226,150,${glow * .85})`; c.fillRect(x - w / 2 + 4, yb - h + 4, w - 8, h - 8); }
  c.strokeStyle = '#e2b24a'; c.lineWidth = 3; c.strokeRect(x - w / 2, yb - h, w, h);
  c.font = '18px Anton'; c.textAlign = 'center'; c.fillStyle = '#ff3550'; c.shadowColor = '#ff2040'; c.shadowBlur = 12;
  c.fillText('VIP', x, yb - h + 30); c.shadowBlur = 0;
  c.restore();
}
