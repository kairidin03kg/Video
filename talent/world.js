'use strict';
// World: two depth layers. 'L' = front/lower lane (HARD WORK), 'U' = back/upper lane (MONEY), drawn shifted by O.
const O = [-16, -30];          // depth vector for top/side faces (back = up-left)
const WALK = .45;               // characters walk at 45% of the walkway depth
const S_MAN = 1.5;              // stickman scale
const STEP_W = 30;

// ---------- surfaces ----------
const SURF_L = [ // HARD WORK (front lane)
  { k: 'flat', x0: -900, x1: 700, y: 0 },
  { k: 'flat', x0: 800, x1: 1340, y: 0 },
  { k: 'flat', x0: 1340, x1: 2420, y: -330, holds: 0 },
  { k: 'flat', x0: 2420, x1: 2540, y: -210 },
  { k: 'flat', x0: 2540, x1: 2960, y: -330 },
  { k: 'stairs', x0: 2960, x1: 3260, y0: -330, y1: -450 },
  { k: 'flat', x0: 3260, x1: 3640, y: -450 },
  { k: 'flat', x0: 3640, x1: 3900, y: -790, holds: -450 },
  { k: 'stairs', x0: 3900, x1: 4500, y0: -790, y1: -1270 },
  { k: 'flat', x0: 4500, x1: 4800, y: -1270 },
  { k: 'flat', x0: 4800, x1: 4980, y: -1810, tower: 1, base: -1270 },
  { k: 'flat', x0: 4980, x1: 6200, y: -1270 },
];
const SURF_U = [ // TALENT (back lane)
  { k: 'flat', x0: -900, x1: 700, y: -300 },
  { k: 'flat', x0: 800, x1: 1340, y: -300 },
  { k: 'flat', x0: 1340, x1: 2420, y: -630 },
  { k: 'flat', x0: 2420, x1: 2540, y: -480 },
  { k: 'flat', x0: 2540, x1: 6200, y: -630 },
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
// stairs / escalators as step boxes. Escalators move: dir +1 = up (Money), -1 = down (Hard Work)
function drawStairs(c, s, t, view, isEsc, layerU) {
  const n = Math.round((s.x1 - s.x0) / STEP_W), rise = (s.y0 - s.y1) / n;
  const off = isEsc ? (((t * s.speed * s.dir) % STEP_W) + STEP_W) % STEP_W : 0;
  const ox = O[0], oy = O[1];
  const sy = k => lerp(s.y0, s.y1, k);
  if (isEsc) { // glass balustrade at the back, light top rail
    c.fillStyle = 'rgba(70,80,104,.30)';
    poly(c, [[s.x0 + ox, s.y0 - 4 + oy], [s.x1 + ox, s.y1 - 4 + oy], [s.x1 + ox, s.y1 - 74 + oy], [s.x0 + ox, s.y0 - 74 + oy]]); c.fill();
    c.strokeStyle = 'rgba(200,210,235,.55)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(s.x0 + ox, s.y0 - 74 + oy); c.lineTo(s.x1 + ox, s.y1 - 74 + oy); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = 6; c.beginPath(); c.moveTo(s.x0 + ox + 60, s.y0 - 70 + oy - 34); c.lineTo(s.x0 + ox + 110, s.y0 - 10 + oy - 70); c.stroke();
  }
  // solid body under the steps
  c.fillStyle = rgb(PAL.front1);
  poly(c, [[s.x0, s.y0], [s.x1, s.y1], [s.x1, s.y1 + 1200], [s.x0, s.y0 + 1200]]); c.fill();
  const nose = isEsc ? 'rgba(255,205,80,.95)' : 'rgba(205,212,232,.75)';
  for (let i = -1; i <= n; i++) {
    let a = s.x0 + i * STEP_W + off, b = a + STEP_W;
    const top = s.y0 - (i + 1) * rise - (isEsc ? off / STEP_W * rise : 0);
    if (b <= s.x0 || a >= s.x1) continue;
    a = Math.max(a, s.x0); b = Math.min(b, s.x1);
    if (b < view[0] - 40 || a > view[1] + 40) continue;
    drawBox(c, a, b, top, top + 40 + rise, top + rise, { noTiles: 1, noBricks: 1, edge: 'rgba(150,158,186,.7)', front0: [96, 102, 122], front1: [60, 64, 80], top0: [128, 134, 156], top1: [100, 106, 128] });
    // nosing strip on the front edge of every tread
    c.strokeStyle = nose; c.lineWidth = 2.2; c.beginPath(); c.moveTo(a + 1, top + 1); c.lineTo(b - 1, top + 1); c.stroke();
    c.lineWidth = 1.4; c.beginPath(); c.moveTo(a + 1, top + 1); c.lineTo(a + 1 + ox * .9, top + 1 + oy * .9); c.stroke();
  }
  // side stringer
  const fg = c.createLinearGradient(0, s.y1, 0, s.y0 + 120);
  fg.addColorStop(0, '#2b2e3b'); fg.addColorStop(1, '#17181f');
  c.fillStyle = fg; poly(c, [[s.x0 - 6, s.y0 + 24], [s.x1 - 6, s.y1 + 24], [s.x1 - 6, s.y1 + 72], [s.x0 - 6, s.y0 + 72]]); c.fill();
  c.strokeStyle = 'rgba(160,168,196,.6)'; c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(s.x0 - 6, s.y0 + 24); c.lineTo(s.x1 - 6, s.y1 + 24); c.stroke();
  if (s.light) {
    const lc = { red: [255, 62, 86], gold: [255, 212, 120], orange: [255, 140, 50], blue: [140, 200, 255] }[s.light];
    const nl = Math.floor((s.x1 - s.x0) / 30);
    const mv = isEsc ? (((t * s.speed * s.dir) % 30) + 30) % 30 / 30 : 0;
    for (let i = -1; i <= nl; i++) {
      const k = (i + mv) / nl; if (k < 0 || k > 1) continue;
      const x = lerp(s.x0, s.x1, k) - 6, y = sy(k) + 49;
      if (x < view[0] - 20 || x > view[1] + 20) continue;
      c.save(); c.globalCompositeOperation = 'lighter';
      c.fillStyle = rgb(lc, .28); c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); c.restore();
      c.fillStyle = rgb(mix(lc, [255, 255, 255], .35)); c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill();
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
      if (s.holds !== undefined && x0 === s.x0) drawHolds(c, s.x0, s.y, s.holds);
    } else drawStairs(c, s, t, view, s.k === 'esc', layerU);
  }
}
function drawTowerDetails(c, s, t) {
  // handholds on the left face + vertical seams + small red lights
  for (let y = s.y + 26; y < s.base - 20; y += 30) {
    const x = s.x0 + O[0] * .5;
    c.fillStyle = '#0d0e13'; c.fillRect(x - 5, y - 1, 10, 7);
    c.fillStyle = '#6c7390'; c.fillRect(x - 4, y, 8, 5); c.fillStyle = '#9aa2c0'; c.fillRect(x - 4, y, 8, 1.6);
  }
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
// money stack: tall green prism with a crisp white paper band down the middle
function drawStack(c, x, yb, w, h, a = 1) {
  if (h <= 0) return;
  c.save(); c.globalAlpha *= a;
  const ox = O[0] * .5, oy = O[1] * .5, yt = yb - h;
  c.fillStyle = '#2c6a3f'; poly(c, [[x, yt], [x + ox, yt + oy], [x + ox, yb + oy], [x, yb]]); c.fill();
  c.fillStyle = '#b9f3c6'; poly(c, [[x, yt], [x + w, yt], [x + w + ox, yt + oy], [x + ox, yt + oy]]); c.fill();
  const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#4d9a61'); g.addColorStop(.5, '#73c486'); g.addColorStop(1, '#4b955e');
  c.fillStyle = g; c.fillRect(x, yt, w, h);
  c.strokeStyle = 'rgba(25,80,42,.35)'; c.lineWidth = 1;
  for (let y = yb - 4; y > yt + 2; y -= 4) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke(); }
  const bw = Math.max(2.4, w * .17), bx = x + w * .5 - bw / 2;
  c.fillStyle = 'rgba(235,255,240,.35)'; c.fillRect(bx - 1.6, yt, bw + 3.2, h);
  c.fillStyle = '#f2fff4'; c.fillRect(bx, yt, bw, h);
  c.fillStyle = '#f2fff4'; poly(c, [[bx, yt], [bx + bw, yt], [bx + bw + ox, yt + oy], [bx + ox, yt + oy]]); c.fill();
  c.strokeStyle = 'rgba(20,60,32,.9)'; c.lineWidth = 1.2; c.strokeRect(x, yt, w, h);
  c.strokeStyle = 'rgba(230,255,236,.8)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, yt); c.lineTo(x + w, yt); c.stroke();
  c.restore();
}
function drawGoldPlank(c, x, y, w, a = 1) {
  c.save(); c.globalAlpha *= a;
  const ox = O[0], oy = O[1];
  c.fillStyle = '#ffd45e'; poly(c, [[x, y], [x + w, y], [x + w + ox, y + oy], [x + ox, y + oy]]); c.fill();
  c.fillStyle = '#1b1a1f'; c.fillRect(x, y, w, 9);
  c.fillStyle = '#f2c044'; for (let k = 0; k < w; k += 10) c.fillRect(x + k + 1, y + 1, 6, 7);
  c.strokeStyle = 'rgba(120,80,10,.8)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + w, y); c.lineTo(x + w + ox, y + oy); c.stroke();
  c.restore();
}
// elevator / gate: two dark rails with a neon strip, a tall riveted gate between them, a cap beam on top
function drawRails(c, x0, x1, yBot, yTop, neon, neonK = 1) {
  for (const x of [x0 - 8, x1]) {
    c.fillStyle = '#0d0e13'; c.fillRect(x - 1, yTop, 10, yBot - yTop);
    c.fillStyle = '#2a2d39'; c.fillRect(x, yTop, 8, yBot - yTop); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x + 1, yTop, 2, yBot - yTop);
  }
  if (neon) {
    const sides = neon === 'gold' ? [x0 - 3, x1 + 2] : [x0 - 3];
    const col = neon === 'gold' ? [255, 206, 96] : [255, 42, 72];
    for (const nx of sides) {
      c.save(); c.globalCompositeOperation = 'lighter';
      c.fillStyle = rgb(col, .22 * neonK); c.fillRect(nx - 5, yTop + 10, 11, yBot - yTop - 16); c.restore();
      c.fillStyle = rgb(mix(col, [255, 255, 255], .2), neonK); c.fillRect(nx - 1, yTop + 10, 3, yBot - yTop - 16);
    }
  }
}
function drawCap(c, x0, x1, y) {
  c.fillStyle = '#0d0e13'; c.fillRect(x0 - 14, y - 14, x1 - x0 + 28, 16);
  c.fillStyle = '#2c2f3b'; c.fillRect(x0 - 13, y - 13, x1 - x0 + 26, 13);
  c.fillStyle = '#3c404f'; poly(c, [[x0 - 13, y - 13], [x1 + 13, y - 13], [x1 + 13 + O[0] * .4, y - 13 + O[1] * .4], [x0 - 13 + O[0] * .4, y - 13 + O[1] * .4]]); c.fill();
}
function drawGate(c, x, yb, w, h, shake = 0) {
  x += shake;
  const ox = O[0] * .45, oy = O[1] * .45, yt = yb - h;
  c.fillStyle = '#23252f'; poly(c, [[x, yt], [x + ox, yt + oy], [x + ox, yb + oy], [x, yb]]); c.fill();
  c.fillStyle = '#4a4e60'; poly(c, [[x, yt], [x + w, yt], [x + w + ox, yt + oy], [x + ox, yt + oy]]); c.fill();
  const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#4b5064'); g.addColorStop(1, '#353948');
  c.fillStyle = g; c.fillRect(x, yt, w, h);
  c.strokeStyle = '#0d0e13'; c.lineWidth = 1.6; c.strokeRect(x, yt, w, h);
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; for (const f of [.33, .66]) { c.beginPath(); c.moveTo(x, yt + h * f); c.lineTo(x + w, yt + h * f); c.stroke(); }
  c.fillStyle = 'rgba(200,206,226,.55)';
  for (const f of [.17, .5, .83]) for (const fx of [.25, .75]) { c.beginPath(); c.arc(x + w * fx, yt + h * f, 1.7, 0, 7); c.fill(); }
  c.fillStyle = '#0d0e13'; c.fillRect(x + 4, yb - 8, w - 8, 8);
  c.fillStyle = '#ffcc2e'; c.fillRect(x + 6, yb - 7, 7, 6); c.fillRect(x + w - 13, yb - 7, 7, 6);
}
// small post with a lamp box on top: call buttons and red marker lights
function drawPost(c, x, yb, col, lit = 1, h = 46) {
  c.fillStyle = '#0d0e13'; c.fillRect(x - 3, yb - h, 6, h);
  c.fillStyle = '#2b2e3a'; c.fillRect(x - 2, yb - h, 4, h);
  c.fillStyle = '#0d0e13'; rr(c, x - 6, yb - h - 13, 12, 14, 2); c.fill();
  c.fillStyle = '#2b2e3a'; rr(c, x - 5, yb - h - 12, 10, 12, 2); c.fill();
  c.save(); c.globalCompositeOperation = 'lighter';
  const gg = c.createRadialGradient(x, yb - h - 6, 1, x, yb - h - 6, 22); gg.addColorStop(0, rgb(col, .55 * lit)); gg.addColorStop(1, rgb(col, 0));
  c.fillStyle = gg; c.beginPath(); c.arc(x, yb - h - 6, 22, 0, 7); c.fill(); c.restore();
  c.fillStyle = rgb(mix(col, [255, 255, 255], .3 * lit), .5 + .5 * lit); c.beginPath(); c.arc(x, yb - h - 6, 3.2, 0, 7); c.fill();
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
// swinging crate on a rigid arm hanging from a gantry beam
function pendulum(px, py, L, amp, w, t, ph) { const a = amp * Math.sin(w * t + ph); return { a, x: px + Math.sin(a) * L, y: py + Math.cos(a) * L }; }
function drawArmCrate(c, px, py, L, a, edge) {
  const cx = px + Math.sin(a) * L, cy = py + Math.cos(a) * L;
  c.strokeStyle = '#0d0e13'; c.lineWidth = 6; c.beginPath(); c.moveTo(px, py); c.lineTo(cx, cy); c.stroke();
  c.strokeStyle = '#2c2f3b'; c.lineWidth = 3.6; c.stroke();
  c.fillStyle = '#0d0e13'; c.beginPath(); c.arc(px, py, 5, 0, 7); c.fill();
  c.save(); c.translate(cx, cy); c.rotate(-a);
  const ox = O[0] * .5, oy = O[1] * .5, W = 50, H = 44;
  c.fillStyle = '#1a1c24'; poly(c, [[-W / 2, -H / 2], [-W / 2 + ox, -H / 2 + oy], [-W / 2 + ox, H / 2 + oy], [-W / 2, H / 2]]); c.fill();
  c.fillStyle = '#3a3e4e'; poly(c, [[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2 + ox, -H / 2 + oy], [-W / 2 + ox, -H / 2 + oy]]); c.fill();
  const g = c.createLinearGradient(0, -H / 2, 0, H / 2); g.addColorStop(0, '#363a49'); g.addColorStop(1, '#252834');
  c.fillStyle = g; c.fillRect(-W / 2, -H / 2, W, H);
  c.strokeStyle = '#0d0e13'; c.lineWidth = 1.8; c.strokeRect(-W / 2, -H / 2, W, H);
  c.save(); c.globalCompositeOperation = 'lighter';
  c.fillStyle = rgb(edge, .3); c.fillRect(-W / 2 - 2, -H / 2 - 4, W + 4, 9); c.fillRect(-W / 2 - 2, H / 2 - 5, W + 4, 9); c.restore();
  c.fillStyle = rgb(mix(edge, [255, 255, 255], .25)); c.fillRect(-W / 2 + 2, -H / 2 + 1, W - 4, 3); c.fillRect(-W / 2 + 2, H / 2 - 4, W - 4, 3);
  c.restore();
}
function drawGantry(c, x0, x1, yTop, yFloor) {
  for (const x of [x0, x1]) { c.fillStyle = '#0d0e13'; c.fillRect(x - 6, yTop - 8, 12, yFloor - yTop + 8); c.fillStyle = '#272a35'; c.fillRect(x - 4.5, yTop - 6, 9, yFloor - yTop + 6); c.fillStyle = '#0d0e13'; c.fillRect(x - 10, yFloor - 6, 20, 6); c.fillRect(x - 9, yTop - 12, 18, 12); }
  c.strokeStyle = '#0d0e13'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(x0, yTop); c.lineTo(x1, yTop); c.moveTo(x0, yTop + 4); c.lineTo(x1, yTop + 70); c.moveTo(x1, yTop + 4); c.lineTo(x0, yTop + 70); c.stroke();
  c.strokeStyle = '#2a2d38'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(x0, yTop); c.lineTo(x1, yTop); c.moveTo(x0, yTop + 4); c.lineTo(x1, yTop + 70); c.moveTo(x1, yTop + 4); c.lineTo(x0, yTop + 70); c.stroke();
}
function drawGlassLift(c, x, yb, w, h, lit) {
  c.save();
  const ox = O[0] * .5, oy = O[1] * .5;
  if (lit > 0) { c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x + w / 2, yb - h / 2, 10, x + w / 2, yb - h / 2, 130); g.addColorStop(0, `rgba(255,205,100,${.4 * lit})`); g.addColorStop(1, 'rgba(255,205,100,0)'); c.fillStyle = g; c.fillRect(x - 130, yb - h - 130, w + 260, h + 260); c.globalCompositeOperation = 'source-over'; }
  c.fillStyle = `rgba(120,140,180,${.10 + .14 * lit})`; poly(c, [[x, yb - h], [x + ox, yb - h + oy], [x + ox, yb + oy], [x, yb]]); c.fill();
  c.fillStyle = `rgba(150,170,210,${.10 + .14 * lit})`; c.fillRect(x, yb - h, w, h);
  c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + w * .55, yb - h * .3); c.lineTo(x + w * .3, yb - h * .75); c.stroke();
  const gc = lit > 0 ? '#f0c04f' : '#a8842f';
  c.strokeStyle = '#0d0e13'; c.lineWidth = 5; c.strokeRect(x, yb - h, w, h);
  c.strokeStyle = gc; c.lineWidth = 3; c.strokeRect(x, yb - h, w, h);
  c.beginPath(); c.moveTo(x, yb - h); c.lineTo(x + ox, yb - h + oy); c.lineTo(x + w + ox, yb - h + oy); c.lineTo(x + w, yb - h); c.stroke();
  c.beginPath(); c.moveTo(x + ox, yb - h + oy); c.lineTo(x + ox, yb + oy); c.stroke();
  c.fillStyle = gc; c.fillRect(x - 3, yb - 5, w + 6, 6);
  c.restore();
}
function drawVipDoor(c, x, yb, glow, t, neon = 'gold') {
  const w = 58, h = 118, ox = O[0] * .45, oy = O[1] * .45, x0 = x - w / 2, yt = yb - h;
  c.save();
  if (glow > 0) { c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, yb - h / 2, 5, x, yb - h / 2, 140); g.addColorStop(0, `rgba(255,214,110,${.6 * glow})`); g.addColorStop(1, 'rgba(255,214,110,0)'); c.fillStyle = g; c.fillRect(x - 140, yb - h - 140, 280, h + 280); c.globalCompositeOperation = 'source-over'; }
  c.fillStyle = '#121319'; poly(c, [[x0, yt], [x0 + ox, yt + oy], [x0 + ox, yb + oy], [x0, yb]]); c.fill();
  c.fillStyle = '#2a2c36'; poly(c, [[x0, yt], [x0 + w, yt], [x0 + w + ox, yt + oy], [x0 + ox, yt + oy]]); c.fill();
  c.fillStyle = '#1b1c23'; c.fillRect(x0, yt, w, h);
  if (glow > 0) { c.fillStyle = `rgba(255,230,160,${glow * .9})`; c.fillRect(x0 + 5, yt + 36, w - 10, h - 40); }
  c.strokeStyle = '#e2b24a'; c.lineWidth = 3; c.strokeRect(x0, yt, w, h);
  c.beginPath(); c.moveTo(x0, yt); c.lineTo(x0 + ox, yt + oy); c.lineTo(x0 + w + ox, yt + oy); c.lineTo(x0 + w, yt); c.stroke();
  c.fillStyle = '#0b0b0f'; c.fillRect(x0 + 6, yt + 8, w - 12, 24);
  const nc = neon === 'gold' ? '#ffd765' : '#ff3a55';
  c.font = '18px "SansBold", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = nc; c.shadowColor = nc; c.shadowBlur = 10; c.fillText('VIP', x, yt + 21); c.shadowBlur = 0;
  c.restore();
}

// ---------- DISCIPLINE vs MOTIVATION props ----------
const BRICK = [[156, 76, 58], [128, 60, 46], [170, 88, 66], [112, 52, 40]];
// brick wall that blocks the whole walkway: front face at depth 0, sides go back a full lane depth.
// dmg 0..1 knocks bricks out from the left edge at hit height; crack = {x, y, s} star crack on the front
function drawBrickWall(c, x, yb, w, h, dmg = 0, seed = 1, crack = null, hitH = 100) {
  const ox = O[0], oy = O[1], yt = yb - h;
  c.fillStyle = '#3a211d'; poly(c, [[x, yt], [x + ox, yt + oy], [x + ox, yb + oy], [x, yb]]); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; for (let y = yt + 14; y < yb; y += 14) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + ox, y + oy); c.stroke(); }
  c.fillStyle = '#9a5a46'; poly(c, [[x, yt], [x + w, yt], [x + w + ox, yt + oy], [x + ox, yt + oy]]); c.fill();
  c.fillStyle = '#24150f'; c.fillRect(x, yt, w, h);
  const bh = 14, bw = 28, rows = Math.ceil(h / bh);
  for (let r = 0; r < rows; r++) {
    const y = yb - (r + 1) * bh, off = r % 2 ? bw / 2 : 0;
    for (let bx = x - off, j = 0; bx < x + w; bx += bw, j++) {
      const x0 = Math.max(bx + 1, x + 1), x1 = Math.min(bx + bw - 1, x + w - 1), y0 = Math.max(y + 1, yt + 1);
      if (x1 <= x0) continue;
      const cx = (x0 + x1) / 2 - x, cy = (y + bh / 2) - (yb - hitH);
      const d = cx / w * .7 + Math.abs(cy) / h * 1.5 + hash2(r + seed, j) * .22;
      if (dmg > 0 && d < dmg * 1.25 - .04) { c.fillStyle = '#0e0807'; c.fillRect(x0, y0, x1 - x0, y + bh - 1 - y0); c.fillStyle = 'rgba(120,60,45,.35)'; c.fillRect(x0, y + bh - 3, x1 - x0, 2); continue; }
      c.fillStyle = rgb(BRICK[Math.floor(hash2(r * 3 + seed, j * 1.7) * 4)]);
      c.fillRect(x0, y0, x1 - x0, y + bh - 1 - y0);
      c.fillStyle = 'rgba(255,200,170,.16)'; c.fillRect(x0, y0, x1 - x0, 2);
      c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x0, y + bh - 3, x1 - x0, 2);
    }
  }
  c.strokeStyle = '#120a08'; c.lineWidth = 1.8; c.strokeRect(x, yt, w, h);
  c.beginPath(); c.moveTo(x, yt); c.lineTo(x + ox, yt + oy); c.lineTo(x + w + ox, yt + oy); c.lineTo(x + w, yt); c.stroke();
  if (crack && crack.s > 0) {
    c.save(); c.strokeStyle = 'rgba(10,6,5,.9)'; c.lineWidth = 1.6; c.lineCap = 'round';
    const R = rng(seed * 13 + 5);
    for (let i = 0; i < 7; i++) {
      let px = crack.x, py = crack.y, a = (i / 7) * TAU + R() * .6;
      c.beginPath(); c.moveTo(px, py);
      for (let k = 0; k < 4; k++) { a += (R() - .5) * .9; px += Math.cos(a) * 9 * crack.s; py += Math.sin(a) * 9 * crack.s; px = clamp(px, x + 1, x + w - 1); py = clamp(py, yt + 1, yb - 1); c.lineTo(px, py); }
      c.stroke();
    }
    c.restore();
  }
}
// bricks flying out of an exploded wall
function drawBricksFly(c, x, y, age, n, seed, spread = 1) {
  if (age < 0 || age > 2.2) return;
  const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * (.05 + .9 * R()), v = (170 + 330 * R()) * spread;
    const vx = Math.cos(a) * v * (R() < .35 ? -1 : 1) * .75, vy = Math.sin(a) * v;
    const px = x + vx * age + (R() - .5) * 50, py = y + vy * age + 560 * age * age + (R() - .5) * 120;
    const rot = R() * 6 + age * (R() - .5) * 10;
    c.save(); c.translate(px, py); c.rotate(rot); c.globalAlpha = clamp((2.2 - age) / .5);
    c.fillStyle = rgb(BRICK[i % 4]); c.fillRect(-11, -5, 22, 10);
    c.fillStyle = 'rgba(255,200,170,.2)'; c.fillRect(-11, -5, 22, 2.5);
    c.strokeStyle = 'rgba(10,6,5,.7)'; c.lineWidth = 1; c.strokeRect(-11, -5, 22, 10);
    c.restore();
  }
}
// flame on a head: base at (x, y) in rig units, k = size, trail = lean of the tip backwards
function flamePath(c, r, h, sway, t, f) {
  const lt = -r * .85 + sway * .4, rt = r * .8 + sway * .5;
  c.beginPath(); c.moveTo(-r, 0);
  c.quadraticCurveTo(-r * 1.1, -h * .3, lt, -h * (.55 + .08 * Math.sin(t * 17 + f)));
  c.quadraticCurveTo(-r * .25 + sway * .3, -h * .5, sway, -h);
  c.quadraticCurveTo(r * .3 + sway * .4, -h * .55, rt, -h * (.6 + .08 * Math.sin(t * 21 + f * 2)));
  c.quadraticCurveTo(r * 1.1, -h * .28, r, 0);
  c.arc(0, 0, r, 0, Math.PI);
  c.closePath();
}
function drawFlame(c, x, y, k, t, trail = 0) {
  if (k <= .01) return;
  c.save(); c.translate(x, y);
  const H = 27 * k * (1 + .1 * Math.sin(t * 23) + .07 * Math.sin(t * 37 + 1)), R0 = 9.5 * (.55 + .45 * Math.min(1, k));
  const sway = 3.5 * Math.sin(t * 9) * k - trail * 13 * k;
  c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(0, -H * .35, 2, 0, -H * .35, 38 * k + 10); g.addColorStop(0, `rgba(255,140,40,${.55 * Math.min(1, k)})`); g.addColorStop(1, 'rgba(255,90,20,0)');
  c.fillStyle = g; c.beginPath(); c.arc(0, -H * .35, 38 * k + 10, 0, 7); c.fill(); c.restore();
  for (const [f, col] of [[1, '#ff4a17'], [.76, '#ff8f22'], [.52, '#ffd23c'], [.28, '#fff7cf']]) {
    c.fillStyle = col; flamePath(c, R0 * f, H * (f * .85 + .15), sway * f, t, f * 5); c.fill();
  }
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) {
    const ph = (t * (1.3 + hash(i) * .8) + hash(i * 3.1)) % 1;
    const ex = Math.sin(i * 7.3 + t * 3) * 7 * k - trail * 30 * ph * k, ey = -H * (.55 + 1.1 * ph);
    c.fillStyle = `rgba(255,200,90,${(1 - ph) * .9})`; c.beginPath(); c.arc(ex, ey, 1.5, 0, 7); c.fill();
  }
  c.restore(); c.restore();
}
// grey smoke rising (stateless)
function smokePuff(c, x, y, age, s = 1, life = 1.6, seed = 1) {
  if (age < 0 || age > life + .4) return;
  const R = rng(seed);
  c.save();
  for (let i = 0; i < 9; i++) {
    const a = age - i * .045; if (a < 0) continue;
    const k = Math.min(1, a / life), sx = (R() - .5) * 14, rr0 = 5 + 5 * R(), sp = 40 + 50 * R();
    const px = x + sx * s + Math.sin(a * 3 + i) * 7 * s, py = y - (sp * easeOut(k) + 30 * k) * s;
    c.fillStyle = `rgba(150,152,162,${.5 * (1 - k)})`;
    c.beginPath(); c.arc(px, py, rr0 * s * (1 + 1.8 * k), 0, 7); c.fill();
  }
  c.restore();
}
function drawStar5(c, x, y, r, col) {
  c.fillStyle = col; c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr0 = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr0, y + Math.sin(a) * rr0); }
  c.closePath(); c.fill(); c.strokeStyle = 'rgba(80,50,0,.7)'; c.lineWidth = .8; c.stroke();
}
function drawDizzy(c, x, y, t, a = 1) {
  if (a <= 0) return;
  c.save(); c.globalAlpha *= a;
  for (let i = 0; i < 3; i++) { const an = t * 6 + i * TAU / 3; drawStar5(c, x + Math.cos(an) * 17, y + Math.sin(an) * 5, 4.2, '#ffe066'); }
  c.restore();
}

// ---------- TALENT vs HARD WORK props ----------
function drawHolds(c, x0, yTop, yBot) {
  for (let y = yTop + 22; y < yBot - 14; y += 30) {
    const x = x0 + O[0] * .5;
    c.fillStyle = '#0d0e13'; c.fillRect(x - 5, y - 1, 10, 7);
    c.fillStyle = '#6c7390'; c.fillRect(x - 4, y, 8, 5); c.fillStyle = '#9aa2c0'; c.fillRect(x - 4, y, 8, 1.6);
  }
}
// heavy stone block; (x, yb) = bottom-left; rot about the bottom-right corner (tipping over an edge)
function drawStoneBlock(c, x, yb, w, h, rot = 0) {
  c.save(); c.translate(x + w, yb); c.rotate(rot); c.translate(-w, 0);
  const ox = O[0] * .9, oy = O[1] * .9;
  c.fillStyle = '#3c4050'; poly(c, [[0, -h], [ox, -h + oy], [ox, oy], [0, 0]]); c.fill();
  c.fillStyle = '#8b92aa'; poly(c, [[0, -h], [w, -h], [w + ox, -h + oy], [ox, -h + oy]]); c.fill();
  const g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, '#6e758c'); g.addColorStop(1, '#4b5064');
  c.fillStyle = g; c.fillRect(0, -h, w, h);
  c.strokeStyle = 'rgba(20,22,30,.55)'; c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(w * .15, -h * .7); c.lineTo(w * .35, -h * .55); c.lineTo(w * .3, -h * .3); c.moveTo(w * .7, -h * .9); c.lineTo(w * .62, -h * .62); c.lineTo(w * .82, -h * .45); c.moveTo(w * .55, -h * .2); c.lineTo(w * .75, -h * .12); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(3, -h + 3, w - 6, 5);
  c.strokeStyle = '#14161d'; c.lineWidth = 2; c.strokeRect(0, -h, w, h);
  c.beginPath(); c.moveTo(0, -h); c.lineTo(ox, -h + oy); c.lineTo(w + ox, -h + oy); c.lineTo(w, -h); c.stroke();
  c.restore();
}
// hammock between two posts standing on floor y
function hammockCurves(x0, x1, y, sag) {
  const xa = x0 + 14, xb = x1 - 14, ya = y - 70, xm = (xa + xb) / 2, d = 4 * sag;
  const q = mid => 2 * (mid + d) - ya; // control point for a given mid-depth
  return { xa, xb, ya, xm, bot: q(y - 36), back: q(y - 60), front: q(y - 50) };
}
function hammockStripes(c, h) { for (let i = -6; i < 30; i++) { c.fillStyle = i % 2 ? '#e8dcc0' : '#2fa39a'; c.fillRect(h.xa + i * 9, h.ya - 40, 9, 90); } }
function drawHammock(c, x0, x1, y, t, sag = 1) {
  for (const x of [x0, x1]) { c.fillStyle = '#0d0e13'; c.fillRect(x - 4, y - 84, 8, 84); c.fillStyle = '#5a4532'; c.fillRect(x - 2.6, y - 83, 5.2, 83); c.fillStyle = '#0d0e13'; c.fillRect(x - 7, y - 88, 14, 6); }
  const h = hammockCurves(x0, x1, y, sag);
  c.strokeStyle = '#d9c9a6'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x0, h.ya - 6); c.lineTo(h.xa, h.ya); c.moveTo(x1, h.ya - 6); c.lineTo(h.xb, h.ya); c.stroke();
  c.save();
  c.beginPath(); c.moveTo(h.xa, h.ya); c.quadraticCurveTo(h.xm, h.bot, h.xb, h.ya); c.quadraticCurveTo(h.xm, h.back, h.xa, h.ya); c.closePath();
  c.clip(); hammockStripes(c, h); c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(h.xa, h.ya - 40, h.xb - h.xa, 90);
  c.restore();
  c.strokeStyle = '#1a1b22'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(h.xa, h.ya); c.quadraticCurveTo(h.xm, h.back, h.xb, h.ya); c.stroke();
}
// front half of the net, drawn over whoever lies in it
function drawHammockLip(c, x0, x1, y, sag = 1) {
  const h = hammockCurves(x0, x1, y, sag);
  c.save();
  c.beginPath(); c.moveTo(h.xa, h.ya); c.quadraticCurveTo(h.xm, h.bot, h.xb, h.ya); c.quadraticCurveTo(h.xm, h.front, h.xa, h.ya); c.closePath();
  c.clip(); hammockStripes(c, h);
  c.restore();
  c.strokeStyle = '#1a1b22'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(h.xa, h.ya); c.quadraticCurveTo(h.xm, h.bot, h.xb, h.ya); c.quadraticCurveTo(h.xm, h.front, h.xa, h.ya); c.stroke();
}
function drawCrown(c, x, y, s = 1, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.fillStyle = '#0d0e13'; poly(c, [[-9, 2], [-10, -9], [-5, -3], [0, -12], [5, -3], [10, -9], [9, 2]]); c.fill();
  c.fillStyle = '#ffd34d'; poly(c, [[-8, 1], [-8.6, -7], [-4.6, -2], [0, -10], [4.6, -2], [8.6, -7], [8, 1]]); c.fill();
  c.fillStyle = '#fff2b0'; c.fillRect(-8, -1, 16, 1.6);
  c.fillStyle = '#ff4f6d'; c.beginPath(); c.arc(0, -2.6, 1.7, 0, 7); c.fill();
  c.fillStyle = '#5fd0ff'; c.beginPath(); c.arc(-5, -1.6, 1.2, 0, 7); c.arc(5, -1.6, 1.2, 0, 7); c.fill();
  c.restore();
}
function twinkle(c, x, y, r, a, col = '255,230,140') {
  if (a <= 0) return;
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(${col},${a})`;
  c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill();
  c.restore();
}
function drawFlag(c, x, yb, t, h = 92) {
  c.fillStyle = '#0d0e13'; c.fillRect(x - 2.6, yb - h, 5.2, h);
  c.fillStyle = '#d8dce6'; c.fillRect(x - 1.4, yb - h, 2.8, h);
  c.fillStyle = '#ffd34d'; c.beginPath(); c.arc(x, yb - h - 3, 4, 0, 7); c.fill();
  const W = 58, H = 36, y0 = yb - h + 4;
  c.beginPath(); c.moveTo(x + 2, y0);
  for (let i = 0; i <= 10; i++) { const k = i / 10; c.lineTo(x + 2 + W * k, y0 + Math.sin(t * 7 - k * 4) * 4 * k); }
  for (let i = 10; i >= 0; i--) { const k = i / 10; c.lineTo(x + 2 + W * k, y0 + H + Math.sin(t * 7 - k * 4) * 4 * k); }
  c.closePath(); c.fillStyle = '#ffffff'; c.fill(); c.strokeStyle = '#0d0e13'; c.lineWidth = 1.6; c.stroke();
  const sx = x + 2 + W * .45, sy = y0 + H / 2 + Math.sin(t * 7 - 1.8) * 1.8;
  drawStar5(c, sx, sy, 10, '#ffc928');
}
