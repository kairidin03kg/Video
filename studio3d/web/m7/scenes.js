// EP7 — «живописные» фоны в стиле Miko. bg — статичный слой (кэшируется), anim — живой слой, fg — передний план.
import { INK, person, headHuman, PEOPLE, rex } from './chars.js';
export const W = 1920, H = 1080;
export const rnd = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
function lg(x, x0, y0, x1, y1, st) { const G = x.createLinearGradient(x0, y0, x1, y1); st.forEach(([k, c]) => G.addColorStop(k, c)); return G; }
function rg(x, cx, cy, r0, r1, st) { const G = x.createRadialGradient(cx, cy, r0, cx, cy, r1); st.forEach(([k, c]) => G.addColorStop(k, c)); return G; }
function sky(x, st) { x.fillStyle = lg(x, 0, 0, 0, H, st); x.fillRect(0, 0, W, H); }
function glow(x, cx, cy, r, col, a = 1) { x.save(); x.globalAlpha = a; x.globalCompositeOperation = 'lighter'; x.fillStyle = rg(x, cx, cy, 0, r, [[0, col], [1, 'rgba(0,0,0,0)']]); x.fillRect(cx - r, cy - r, 2 * r, 2 * r); x.restore(); }
function ridge(x, y, amp, seed, col, opt = {}) { const st = opt.step || 40; x.beginPath(); x.moveTo(-50, H + 50); let yy = y;
  for (let px = -50; px <= W + 50; px += st) { const n = Math.sin(px * .004 + seed) * .6 + Math.sin(px * .011 + seed * 2.1) * .3 + Math.sin(px * .031 + seed * 3.7) * .1; yy = y - n * amp; if (opt.jag) yy -= (rnd(px + seed) - .5) * opt.jag; x.lineTo(px, yy); }
  x.lineTo(W + 50, H + 50); x.closePath(); x.fillStyle = col; x.fill(); if (opt.ink) { x.strokeStyle = opt.ink; x.lineWidth = opt.lw || 4; x.stroke(); } }
function brush(x, n, X, Y, w, h, cols, len, wid, seed, ang = 0, alpha = .35) { x.save(); x.lineCap = 'round'; for (let i = 0; i < n; i++) { const px = X + rnd(i + seed) * w, py = Y + rnd(i * 1.7 + seed + 9) * h, a = ang + (rnd(i * 2.3 + seed) - .5) * .5, l = len * (.5 + rnd(i * 3.1 + seed));
  x.globalAlpha = alpha * (.5 + rnd(i * .7 + seed)); x.strokeStyle = cols[i % cols.length]; x.lineWidth = wid * (.5 + rnd(i * 1.3 + seed)); x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); } x.restore(); }
function cloud(x, cx, cy, w, h, col, seed, blur = 6) { x.save(); x.filter = `blur(${blur}px)`; x.fillStyle = col; for (let i = 0; i < 9; i++) { const px = cx + (rnd(seed + i) - .5) * w, py = cy + (rnd(seed + i * 3) - .5) * h * .5, r = h * (.35 + rnd(seed + i * 7) * .45);
  x.beginPath(); x.ellipse(px, py, r * 1.6, r, 0, 0, 7); x.fill(); } x.restore(); }
function rect(x, X, Y, w, h, fill, lw = 4) { x.fillStyle = fill; x.fillRect(X, Y, w, h); if (lw) { x.strokeStyle = INK; x.lineWidth = lw; x.strokeRect(X, Y, w, h); } }
function poly(x, pts, fill, lw = 4) { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) x.lineTo(p[0], p[1]); x.closePath(); x.fillStyle = fill; x.fill(); if (lw) { x.strokeStyle = INK; x.lineWidth = lw; x.lineJoin = 'round'; x.stroke(); } }
function text(x, s, X, Y, size, col = '#fff', o = {}) { x.save(); x.font = `${o.w || 800} ${size}px ${o.f || 'Inter, "Inter Display", sans-serif'}`; x.textAlign = o.al || 'center'; x.textBaseline = 'middle'; if (o.rot) { x.translate(X, Y); x.rotate(o.rot); X = 0; Y = 0; }
  if (o.stroke) { x.strokeStyle = o.stroke; x.lineWidth = size * .14; x.lineJoin = 'round'; x.strokeText(s, X, Y); } x.fillStyle = col; x.fillText(s, X, Y); x.restore(); }
function grass(x, y0, y1, cols, seed, n = 900, len = 60) { x.save(); x.lineCap = 'round'; for (let i = 0; i < n; i++) { const px = rnd(i + seed) * (W + 100) - 50, py = y0 + Math.pow(rnd(i * 1.9 + seed), .8) * (y1 - y0), sc = .4 + (py - y0) / (y1 - y0) * 1.1;
  x.strokeStyle = cols[i % cols.length]; x.lineWidth = 3 * sc; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 6 * sc, py - len * .5 * sc, px + (rnd(i) - .3) * 26 * sc, py - len * sc); x.stroke(); } x.restore(); }
function tree(x, X, Y, s, col, colS, seed) { rect(x, X - 10 * s, Y - 120 * s, 20 * s, 120 * s, '#5a4232', 3); for (let i = 0; i < 6; i++) { const px = X + (rnd(seed + i) - .5) * 110 * s, py = Y - 170 * s - rnd(seed + i * 2) * 90 * s, r = (45 + rnd(seed + i * 5) * 30) * s;
  x.beginPath(); x.arc(px, py, r, 0, 7); x.fillStyle = i % 2 ? col : colS; x.fill(); x.strokeStyle = INK; x.lineWidth = 3; x.stroke(); } }
function pine(x, X, Y, s, col) { for (let i = 0; i < 3; i++) poly(x, [[X - (60 - i * 12) * s, Y - i * 55 * s], [X + (60 - i * 12) * s, Y - i * 55 * s], [X, Y - (110 + i * 55) * s]], col, 3); }
function stars(x, n, seed, h = H * .6) { for (let i = 0; i < n; i++) { x.fillStyle = `rgba(255,255,240,${.3 + rnd(i + seed) * .7})`; const r = rnd(i * 3 + seed) * 2.2 + .5; x.beginPath(); x.arc(rnd(i * 7 + seed) * W, rnd(i * 11 + seed) * h, r, 0, 7); x.fill(); } }

// ---- живые слои ----
export function rain(x, t, n = 220, col = 'rgba(200,210,235,.45)', ang = .18, sp = 1900) { x.save(); x.strokeStyle = col; x.lineWidth = 2.4; x.lineCap = 'round'; x.beginPath();
  for (let i = 0; i < n; i++) { const L = 40 + rnd(i) * 50, px = (rnd(i * 3) * (W + 400) + t * sp * ang) % (W + 400) - 200, py = (rnd(i * 7) * H + t * sp) % (H + 200) - 100; x.moveTo(px, py); x.lineTo(px - L * ang, py - L); } x.stroke(); x.restore(); }
export function snow(x, t, n = 260, col = 'rgba(255,255,255,.85)', wind = 400) { x.save(); x.fillStyle = col; for (let i = 0; i < n; i++) { const px = (rnd(i * 3) * (W + 200) + t * wind * (.6 + rnd(i))) % (W + 200) - 100, py = (rnd(i * 7) * H + t * (120 + rnd(i * 5) * 160)) % (H + 40) - 20;
  x.beginPath(); x.arc(px + Math.sin(t * 2 + i) * 10, py, 2 + rnd(i * 9) * 4, 0, 7); x.fill(); } x.restore(); }
export function dust(x, t, n = 70, col = '255,240,200', a = .5, up = 20) { x.save(); for (let i = 0; i < n; i++) { const px = (rnd(i * 3) * W + Math.sin(t * .4 + i) * 40), py = (rnd(i * 7) * H - t * up * (.5 + rnd(i)) + H * 10) % H;
  x.fillStyle = `rgba(${col},${a * (.3 + .7 * rnd(i * 5)) * (.6 + .4 * Math.sin(t * 2 + i))})`; x.beginPath(); x.arc(px, py, 1.5 + rnd(i * 11) * 3.5, 0, 7); x.fill(); } x.restore(); }
export function sparks(x, t, cx, cy, n = 40) { x.save(); x.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const q = (t * (.4 + rnd(i) * .5) + rnd(i * 3)) % 1, px = cx + (rnd(i * 5) - .5) * 140 + Math.sin(q * 6 + i) * 30 * q, py = cy - q * 420;
  x.fillStyle = `rgba(255,${160 + rnd(i) * 80 | 0},80,${1 - q})`; x.beginPath(); x.arc(px, py, 3 * (1 - q) + 1, 0, 7); x.fill(); } x.restore(); }

// ---- объекты, которые нужны и в кадрах ----
export function pod(x, X, Y, s = 1, o = {}) { // вид сверху, капсула горизонтально, центр X,Y
  x.save(); x.translate(X, Y); x.scale(s, s); const c = o.red ? '255,80,80' : '110,200,255';
  x.fillStyle = '#2b3340'; x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.roundRect(-520, -190, 1040, 380, 190); x.fill(); x.stroke();
  x.fillStyle = lg(x, 0, -150, 0, 150, [[0, `rgba(${c},.55)`], [1, `rgba(${c},.2)`]]); x.beginPath(); x.roundRect(-470, -145, 940, 290, 145); x.fill(); x.strokeStyle = `rgba(${c},.9)`; x.lineWidth = 4; x.stroke();
  for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#5b6577' : '#3d4554'; x.beginPath(); x.arc(-560 + (i % 2) * 1120, -120 + i * 50, 16, 0, 7); x.fill(); } x.restore(); }
export function podGlass(x, X, Y, s = 1, fog = 0, red = 0) { x.save(); x.translate(X, Y); x.scale(s, s); x.beginPath(); x.roundRect(-470, -145, 940, 290, 145); x.clip();
  x.fillStyle = `rgba(${red ? '255,200,200' : '200,235,255'},${.08 + fog * .6})`; x.fillRect(-500, -200, 1000, 400);
  x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 26; x.beginPath(); x.moveTo(-300, -160); x.lineTo(-120, 160); x.moveTo(-200, -160); x.lineTo(-60, 160); x.stroke(); x.restore(); }
export function flyer(x, X, Y, s = 1, rot = 0) { x.save(); x.translate(X, Y); x.rotate(rot); x.scale(s, s); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 20;
  x.fillStyle = '#f1ebdd'; x.fillRect(-170, -230, 340, 460); x.shadowBlur = 0; x.strokeStyle = INK; x.lineWidth = 4; x.strokeRect(-170, -230, 340, 460);
  x.fillStyle = '#1f3d63'; x.fillRect(-170, -230, 340, 90); text(x, 'CHRONOS LABS', 0, -185, 40, '#fff', { w: 900 });
  text(x, '1 NIGHT', 0, -100, 54, '#1f3d63', { w: 900 }); text(x, '=', 0, -55, 40, '#1f3d63'); text(x, '100 YEARS', 0, -8, 54, '#c4382d', { w: 900 }); text(x, 'OF TRAINING', 0, 40, 34, '#1f3d63', { w: 800 });
  text(x, 'VOLUNTEERS WANTED', 0, 95, 26, '#333', { w: 800 }); for (let i = 0; i < 7; i++) { x.strokeStyle = '#999'; x.setLineDash([6, 6]); x.beginPath(); x.moveTo(-170 + i * 48.5, 140); x.lineTo(-170 + i * 48.5, 230); x.stroke(); x.setLineDash([]);
    text(x, '555-0100', -146 + i * 48.5, 185, 13, '#444', { rot: -Math.PI / 2 }); } x.restore(); }
export function bucket(x, X, Y, s = 1, water = 1) { x.save(); x.translate(X, Y); x.scale(s, s); poly(x, [[-40, -80], [40, -80], [32, 0], [-32, 0]], '#8a6440', 4); x.strokeStyle = INK; x.lineWidth = 3; for (const yy of [-60, -20]) { x.beginPath(); x.moveTo(-38, yy); x.lineTo(38, yy); x.stroke(); }
  if (water) { x.fillStyle = '#7fb6d8'; x.beginPath(); x.ellipse(0, -78, 38, 9, 0, 0, 7); x.fill(); } x.beginPath(); x.arc(0, -80, 44, Math.PI, 2 * Math.PI); x.stroke(); x.restore(); }
export function barrel(x, X, Y, s = 1) { x.save(); x.translate(X, Y); x.scale(s, s); poly(x, [[-90, -230], [90, -230], [100, -115], [90, 0], [-90, 0], [-100, -115]], '#7a5636', 5); x.strokeStyle = '#3c3a3f'; x.lineWidth = 10; for (const yy of [-200, -115, -30]) { x.beginPath(); x.moveTo(-98, yy); x.lineTo(98, yy); x.stroke(); } x.restore(); }
export function boulder(x, X, Y, s = 1) { x.save(); x.translate(X, Y); x.scale(s, s); poly(x, [[-150, 0], [-170, -90], [-110, -190], [10, -220], [130, -170], [175, -70], [150, 0]], '#7d7469', 6); poly(x, [[-110, -190], [10, -220], [40, -120], [-80, -100]], '#958b7e', 0); x.restore(); }
export function cane(x, X, Y, s = 1, rot = .1) { x.save(); x.translate(X, Y); x.rotate(rot); x.scale(s, s); x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = 20; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -320); x.arc(-26, -320, 26, 0, Math.PI, true); x.stroke(); x.strokeStyle = '#7a5636'; x.lineWidth = 12; x.stroke(); x.restore(); }
export function pebble(x, X, Y, r = 12) { x.fillStyle = '#9a9488'; x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.ellipse(X, Y, r, r * .8, .3, 0, 7); x.fill(); x.stroke(); }

// ---- фоны ----
export const BG = {
  storm: (x, o) => { sky(x, o.red ? [[0, '#3a0d14'], [.5, '#7a1e1e'], [1, '#c2492e']] : [[0, '#1c1830'], [.6, '#3c3150'], [1, '#6b4a55']]);
    cloud(x, 500, 180, 1100, 260, o.red ? 'rgba(40,6,10,.7)' : 'rgba(20,16,36,.7)', 3, 14); cloud(x, 1500, 260, 1200, 300, o.red ? 'rgba(60,10,14,.6)' : 'rgba(30,24,48,.6)', 7, 14);
    ridge(x, 640, 120, 2, o.red ? '#4a1418' : '#2c2640', { jag: 30 }); ridge(x, 760, 70, 5, o.red ? '#331012' : '#221c30', { jag: 20 });
    ridge(x, 900, 30, 9, o.red ? '#2a0e10' : '#1a1624', { ink: INK, lw: 5 }); brush(x, 300, 0, 900, W, 180, ['#3a2a2a', '#1a1014', '#4a3030'], 60, 6, 3, .1, .4);
    for (let i = 0; i < 9; i++) poly(x, [[100 + i * 220, 1000], [140 + i * 220, 940 - rnd(i) * 60], [200 + i * 220, 1000]], '#2a2026', 3); },
  white: (x, o) => { x.fillStyle = rg(x, W / 2, H / 2, 50, 1200, [[0, '#ffffff'], [1, '#dfe6ee']]); x.fillRect(0, 0, W, H); },
  black: (x) => { x.fillStyle = '#060608'; x.fillRect(0, 0, W, H); },
  podtop: (x, o) => { x.fillStyle = o.red ? '#2a0e12' : '#0d1620'; x.fillRect(0, 0, W, H); brush(x, 200, 0, 0, W, H, ['#18222e', '#0a1018'], 200, 30, 4, 0, .5);
    for (let i = 0; i < 12; i++) { x.strokeStyle = i % 2 ? '#26303c' : '#1b232d'; x.lineWidth = 22; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 100 + i * 80); x.bezierCurveTo(400, 60 + i * 90, 300, 700, 600 + i * 30, 1100); x.stroke(); }
    pod(x, W / 2, H / 2 + 40, 1.25, o); glow(x, W / 2, H / 2, 800, o.red ? 'rgba(255,60,60,.25)' : 'rgba(90,180,255,.25)'); },
  gym: (x, o) => { sky(x, [[0, '#cfc6b4'], [.55, '#b9ab90'], [.56, '#c4924e'], [1, '#a5743a']]);
    for (let i = 0; i < 6; i++) rect(x, 120 + i * 300, 80, 200, 130, 'rgba(230,240,250,.8)', 4);
    for (let r = 0; r < 4; r++) rect(x, 0, 330 + r * 60, W, 60, r % 2 ? '#8d6b44' : '#7a5a38', 3);
    x.strokeStyle = 'rgba(80,50,20,.35)'; x.lineWidth = 3; for (let i = -10; i < 20; i++) { x.beginPath(); x.moveTo(W / 2 + i * 60, 600); x.lineTo(W / 2 + i * 260, H); x.stroke(); }
    x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 8; x.beginPath(); x.ellipse(W / 2, 900, 500, 120, 0, 0, 7); x.stroke();
    rect(x, 1650, 160, 160, 110, '#f4f1ea', 4); x.strokeStyle = '#d0521e'; x.lineWidth = 6; x.beginPath(); x.ellipse(1730, 300, 50, 12, 0, 0, 7); x.stroke(); glow(x, W / 2, 0, 900, 'rgba(255,250,230,.3)'); },
  street: (x, o) => { sky(x, [[0, '#0b1026'], [.7, '#1f2748'], [1, '#2b2f4a']]); stars(x, 80, 3, 400);
    for (let i = 0; i < 8; i++) { const hx = i * 260 - 40, hh = 260 + rnd(i) * 200; rect(x, hx, 760 - hh, 230, hh, i % 2 ? '#1b1f33' : '#22273e', 4); poly(x, [[hx - 10, 760 - hh], [hx + 115, 700 - hh], [hx + 240, 760 - hh]], '#161a2b', 4);
      for (let w = 0; w < 4; w++) if (rnd(i * 5 + w) > .4) { x.fillStyle = '#f2c46a'; x.fillRect(hx + 30 + (w % 2) * 110, 800 - hh + Math.floor(w / 2) * 100, 60, 60); glow(x, hx + 60 + (w % 2) * 110, 830 - hh + Math.floor(w / 2) * 100, 90, 'rgba(255,190,90,.35)'); } }
    x.fillStyle = '#20232f'; x.fillRect(0, 760, W, 320); x.fillStyle = '#2a2d3a'; x.fillRect(0, 760, W, 60); brush(x, 200, 0, 820, W, 260, ['#323646', '#1a1c26'], 120, 8, 5, 0, .35);
    rect(x, 1300, 160, 26, 700, '#3b3e48', 4); rect(x, 1240, 150, 150, 30, '#3b3e48', 4); glow(x, 1312, 190, 520, 'rgba(255,200,120,.55)');
    x.fillStyle = 'rgba(255,210,140,.12)'; x.beginPath(); x.moveTo(1290, 180); x.lineTo(1000, 1080); x.lineTo(1640, 1080); x.closePath(); x.fill(); if (o.flyer) flyer(x, 1314, 520, .42, .04); },
  flyerclose: (x, o) => { x.fillStyle = '#2b2a30'; x.fillRect(0, 0, W, H); rect(x, 720, -10, 480, H + 20, '#4a4c55', 6); brush(x, 200, 720, 0, 480, H, ['#5a5c66', '#3a3c44'], 30, 5, 7, 1.57, .4);
    flyer(x, W / 2, H / 2, 2.0, .03); glow(x, W / 2, 0, 900, 'rgba(255,200,120,.35)'); },
  lab: (x, o) => { const r = o.red; sky(x, r ? [[0, '#1a0608'], [1, '#3a0e12']] : [[0, '#061018'], [1, '#0e2230']]);
    for (let i = 0; i < 9; i++) { x.fillStyle = r ? 'rgba(255,80,80,.5)' : 'rgba(140,220,255,.55)'; x.fillRect(W / 2 - 900 + i * 225, 60, 140, 14); glow(x, W / 2 - 830 + i * 225, 70, 160, r ? 'rgba(255,60,60,.35)' : 'rgba(100,200,255,.3)'); }
    x.fillStyle = r ? '#2a0c10' : '#0b1a24'; x.beginPath(); x.moveTo(0, 620); x.lineTo(W, 620); x.lineTo(W, H); x.lineTo(0, H); x.fill();
    x.strokeStyle = r ? 'rgba(255,90,90,.2)' : 'rgba(120,200,255,.18)'; x.lineWidth = 3; for (let i = -12; i < 13; i++) { x.beginPath(); x.moveTo(W / 2 + i * 30, 620); x.lineTo(W / 2 + i * 220, H); x.stroke(); }
    for (const sd of [-1, 1]) for (let i = 5; i >= 0; i--) { const d = 1 - i * .14, px = W / 2 + sd * (240 + (5 - i) * 150 * (1 + (5 - i) * .12)), py = 640 + (5 - i) * 50, s = .35 + (5 - i) * .14;
      x.save(); x.translate(px, py); x.scale(s, s); poly(x, [[-110, 0], [110, 0], [120, -420], [-120, -420]], r ? '#3a1418' : '#17303e', 5);
      x.fillStyle = r ? 'rgba(255,90,90,.45)' : 'rgba(120,210,255,.5)'; x.beginPath(); x.roundRect(-85, -390, 170, 360, 60); x.fill(); x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 6; x.stroke();
      if (o.bodies) { x.fillStyle = 'rgba(20,20,30,.6)'; x.beginPath(); x.arc(0, -300, 40, 0, 7); x.fill(); x.fillRect(-35, -260, 70, 200); }
      x.restore(); glow(x, px, py - 200 * s, 200 * s + 60, r ? 'rgba(255,70,70,.35)' : 'rgba(90,190,255,.35)'); }
    if (o.n1) text(x, 'POD 001', W / 2, 280, 40, 'rgba(200,230,255,.8)'); },
  labwall: (x, o) => { sky(x, [[0, '#0b1820'], [1, '#13262f']]); for (let i = 0; i < 14; i++) rect(x, i * 150, 0, 150, H, i % 2 ? '#10202a' : '#0e1c25', 2);
    x.save(); x.translate(W / 2, H / 2 - 40); x.fillStyle = '#e9eef0'; x.strokeStyle = INK; x.lineWidth = 12; x.beginPath(); x.arc(0, 0, 280, 0, 7); x.fill(); x.stroke();
    for (let i = 0; i < 12; i++) { x.save(); x.rotate(i / 12 * Math.PI * 2); x.fillStyle = INK; x.fillRect(-6, -260, 12, i % 3 ? 26 : 46); x.restore(); } x.restore(); glow(x, W / 2, 0, 800, 'rgba(120,200,255,.2)'); },
  brain: (x, o) => { x.fillStyle = rg(x, W / 2, H / 2, 100, 1100, [[0, '#1b2440'], [1, '#07090f']]); x.fillRect(0, 0, W, H); brainShape(x, 700, 540, 1.1); glow(x, 700, 540, 500, 'rgba(255,140,180,.25)');
    x.save(); x.translate(1380, 520); x.fillStyle = '#f6e9b0'; x.strokeStyle = INK; x.lineWidth = 8; x.beginPath(); x.arc(0, -60, 140, 0, 7); x.fill(); x.stroke(); rect(x, -60, 70, 120, 90, '#9aa2ad', 6); x.restore();
    glow(x, 1380, 460, 400, 'rgba(255,230,140,.35)'); text(x, '20 W', 1380, 470, 110, '#3a2a10', { w: 900 }); text(x, 'YOUR BRAIN', 700, 900, 64, '#fff', { w: 900 }); text(x, 'A LIGHT BULB', 1380, 800, 50, '#fff', { w: 800 }); },
  dream: (x, o) => { x.fillStyle = lg(x, 0, 0, W, H, [[0, '#2a1d4f'], [1, '#7a4f8f']]); x.fillRect(0, 0, W, H); stars(x, 120, 5, H);
    x.save(); x.translate(W / 2, H / 2); x.scale(1.5, .8); x.rotate(-.12); x.fillStyle = '#f2eada'; x.strokeStyle = INK; x.lineWidth = 8; x.beginPath(); x.ellipse(0, 0, 260, 260, 0, 0, Math.PI); x.bezierCurveTo(-260, 120, -230, 420, -170, 380); x.quadraticCurveTo(-130, 160, 0, 0); x.closePath(); x.arc(0, 0, 260, 0, Math.PI, true); x.fill(); x.stroke();
    for (let i = 0; i < 12; i++) { x.save(); x.rotate(i / 12 * Math.PI * 2); x.fillStyle = INK; x.fillRect(-4, -240, 8, 26); x.restore(); } x.restore(); },
  field: (x, o) => { const ev = o.evening; sky(x, ev ? [[0, '#3c4f86'], [.55, '#e9a47c'], [1, '#f5d6a0']] : [[0, '#6fa4d6'], [.55, '#bcd8ea'], [1, '#f1e6c8']]);
    glow(x, 1450, 260, 520, ev ? 'rgba(255,170,100,.6)' : 'rgba(255,250,220,.7)'); cloud(x, 500, 200, 700, 150, 'rgba(255,255,255,.75)', 2, 10); cloud(x, 1300, 140, 600, 110, 'rgba(255,255,255,.6)', 9, 10);
    ridge(x, 560, 90, 3, ev ? '#7a6a96' : '#8fa6c6'); ridge(x, 610, 50, 6, ev ? '#8e7b8f' : '#a7b8c4'); ridge(x, 680, 30, 1, ev ? '#b08a5a' : '#c9a85c');
    x.fillStyle = lg(x, 0, 660, 0, H, [[0, '#d8b45a'], [1, '#b08a36']]); x.fillRect(0, 660, W, H); grass(x, 640, H + 40, ['#e2c26a', '#c49a3e', '#d6b052', '#a8812e'], 4, 1400, 90);
    if (o.house) { const hx = 1480; rect(x, hx, 520, 300, 200, '#8a6440', 5); poly(x, [[hx - 40, 520], [hx + 150, 400], [hx + 340, 520]], '#6a3e2c', 5); rect(x, hx + 120, 600, 60, 120, '#4a3022', 4); rect(x, hx - 30, 700, 360, 24, '#6a4a32', 4); rect(x, hx + 30, 560, 50, 50, '#f2d48a', 3); } },
  porch: (x, o) => { sky(x, [[0, '#8fbbe0'], [1, '#f3e2bd']]); glow(x, 300, 200, 600, 'rgba(255,240,200,.6)'); ridge(x, 700, 40, 2, '#c9a85c');
    rect(x, 700, 160, 1300, 720, '#8a6440', 6); for (let i = 0; i < 12; i++) { x.strokeStyle = 'rgba(60,40,20,.4)'; x.lineWidth = 3; x.beginPath(); x.moveTo(700, 200 + i * 60); x.lineTo(2000, 200 + i * 60); x.stroke(); }
    rect(x, 1250, 330, 240, 480, '#4a3022', 6); rect(x, 820, 320, 260, 220, '#f2d48a', 6); x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.moveTo(950, 320); x.lineTo(950, 540); x.moveTo(820, 430); x.lineTo(1080, 430); x.stroke();
    poly(x, [[600, 170], [2000, 170], [2000, 80], [760, 80]], '#6a3e2c', 6); rect(x, 600, 800, 1400, 50, '#6a4a32', 6); rect(x, 640, 170, 30, 640, '#6a4a32', 5);
    x.fillStyle = '#c9a85c'; x.fillRect(0, 850, W, 230); grass(x, 840, H + 40, ['#e2c26a', '#c49a3e'], 8, 500, 70); if (o.cane) cane(x, 1270, 800, 1, .12);
    if (o.leaves) for (let i = 0; i < 30; i++) { x.fillStyle = ['#c46a2a', '#d9a02a', '#a84a20'][i % 3]; x.beginPath(); x.ellipse(rnd(i) * W, 830 + rnd(i * 3) * 230, 14, 7, rnd(i * 5) * 3, 0, 7); x.fill(); } },
  hill: (x, o) => { const n = o.night; sky(x, n ? [[0, '#0a1230'], [1, '#2a3a66']] : [[0, '#79acd9'], [1, '#e6eef0']]); if (n) { stars(x, 200, 4); x.fillStyle = '#f4f0dc'; x.beginPath(); x.arc(1500, 180, 70, 0, 7); x.fill(); glow(x, 1500, 180, 300, 'rgba(240,240,200,.4)'); }
    else { cloud(x, 400, 160, 600, 120, 'rgba(255,255,255,.8)', 4, 8); glow(x, 1600, 150, 500, 'rgba(255,250,220,.6)'); }
    ridge(x, 520, 60, 7, n ? '#26324f' : '#9fb4c9'); x.beginPath(); x.moveTo(-50, H); x.lineTo(-50, 860); x.bezierCurveTo(500, 840, 900, 380, 1500, 330); x.lineTo(W + 50, 320); x.lineTo(W + 50, H); x.closePath();
    x.fillStyle = n ? '#2a4030' : '#78a04e'; x.fill(); x.strokeStyle = INK; x.lineWidth = 5; x.stroke(); grass(x, 420, H, n ? ['#1f3324', '#2f4a34'] : ['#8cb85a', '#6a9440', '#9ac466'], 6, 700, 50);
    x.strokeStyle = n ? '#3a3a30' : '#c9b27a'; x.lineWidth = 50; x.lineCap = 'round'; x.beginPath(); x.moveTo(250, 1000); x.bezierCurveTo(700, 860, 1000, 520, 1500, 400); x.stroke();
    // колодец
    rect(x, 160, 860, 200, 110, '#8b8378', 5); x.strokeStyle = INK; x.lineWidth = 3; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(160, 885 + i * 25); x.lineTo(360, 885 + i * 25); x.stroke(); } rect(x, 170, 730, 16, 130, '#5a4232', 3); rect(x, 334, 730, 16, 130, '#5a4232', 3); poly(x, [[140, 740], [260, 670], [380, 740]], '#6a3e2c', 4);
    barrel(x, 1560, 410, .8); if (n) glow(x, 1560, 330, 260, 'rgba(160,190,255,.15)'); },
  muscle: (x, o) => { x.fillStyle = rg(x, W / 2, H / 2, 100, 1200, [[0, '#3a1520'], [1, '#12060a']]); x.fillRect(0, 0, W, H);
    for (let i = 0; i < 7; i++) { const y = 260 + i * 85, th = (o.grow ? 70 : 52); x.fillStyle = lg(x, 0, y - th / 2, 0, y + th / 2, [[0, '#e5737a'], [.5, '#c8414f'], [1, '#8e2434']]); x.strokeStyle = INK; x.lineWidth = 5; x.beginPath(); x.roundRect(260, y - th / 2, 1400, th, th / 2); x.fill(); x.stroke();
      if (o.tear) for (let j = 0; j < 3; j++) { const px = 500 + rnd(i * 7 + j) * 900; x.strokeStyle = '#fff3c0'; x.lineWidth = 6; x.beginPath(); x.moveTo(px, y - th / 2 + 6); x.lineTo(px + 14, y); x.lineTo(px - 6, y + th / 2 - 6); x.stroke(); }
      if (o.repair) for (let j = 0; j < 3; j++) { const px = 500 + rnd(i * 7 + j) * 900; x.fillStyle = '#ffd0d6'; x.beginPath(); x.ellipse(px + 4, y, 20, th / 2 - 4, 0, 0, 7); x.fill(); } }
    text(x, o.tear ? 'MICROTEARS' : o.repair ? 'REPAIR' : 'STRONGER', W / 2, 960, 80, '#fff', { w: 900 }); },
  clearing: (x, o) => { sky(x, [[0, '#a7c79a'], [1, '#e8eccb']]); glow(x, 1200, 0, 900, 'rgba(255,250,210,.7)'); for (let i = 0; i < 14; i++) { x.fillStyle = i % 2 ? '#5d8a4c' : '#4b7640'; x.fillRect(i * 140 + rnd(i) * 60, 0, 34, 820); x.strokeStyle = INK; x.lineWidth = 3; x.strokeRect(i * 140 + rnd(i) * 60, 0, 34, 820); }
    x.save(); x.filter = 'blur(4px)'; for (let i = 0; i < 30; i++) { x.fillStyle = `rgba(${90 + rnd(i) * 40 | 0},${140 + rnd(i * 2) * 50 | 0},80,.6)`; x.beginPath(); x.ellipse(rnd(i * 3) * W, rnd(i * 5) * 300, 120, 60, rnd(i) * 2, 0, 7); x.fill(); } x.restore();
    x.fillStyle = '#8aa65a'; x.fillRect(0, 800, W, 280); brush(x, 300, 0, 800, W, 280, ['#9bb86a', '#6f8c44', '#b5c87c'], 40, 6, 2, 0, .4);
    x.save(); x.globalAlpha = .25; x.fillStyle = '#fffbe0'; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(900 + i * 140, 0); x.lineTo(1000 + i * 140, 0); x.lineTo(700 + i * 240, H); x.lineTo(560 + i * 240, H); x.fill(); } x.restore(); },
  hours: (x, o) => { x.fillStyle = '#14161e'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(255,255,255,.08)'; x.lineWidth = 2; for (let i = 0; i < 20; i++) { x.beginPath(); x.moveTo(0, i * 60); x.lineTo(W, i * 60); x.stroke(); } },
  peak: (x, o) => { sky(x, [[0, '#5a7aa8'], [.6, '#c8d6e6'], [1, '#e9eef4']]); cloud(x, 400, 820, 1200, 200, 'rgba(255,255,255,.9)', 3, 12); cloud(x, 1500, 860, 1200, 200, 'rgba(255,255,255,.9)', 8, 12);
    ridge(x, 760, 80, 4, '#8c94a6', { jag: 40 }); x.fillStyle = '#7a7268'; x.beginPath(); x.ellipse(W / 2, 1020, 1100, 260, 0, 0, 7); x.fill(); x.strokeStyle = INK; x.lineWidth = 5; x.stroke(); brush(x, 300, 0, 820, W, 260, ['#8c8478', '#5e574e', '#a49c90'], 50, 8, 6, 0, .4);
    x.strokeStyle = 'rgba(255,240,200,.35)'; x.lineWidth = 8; x.setLineDash([30, 20]); x.beginPath(); x.ellipse(W / 2, 960, 560, 110, 0, 0, 7); x.stroke(); x.setLineDash([]);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, px = W / 2 + Math.cos(a) * 620, py = 950 + Math.sin(a) * 125; if (Math.sin(a) > -.1) continue; poly(x, [[px - 40, py], [px + 40, py], [px + 30, py - 240], [px - 30, py - 250]], '#8e877c', 5); } },
  peakfront: (x, o) => { for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, px = W / 2 + Math.cos(a) * 620, py = 950 + Math.sin(a) * 125; if (Math.sin(a) <= -.1) continue; poly(x, [[px - 50, py + 40], [px + 50, py + 40], [px + 38, py - 250], [px - 38, py - 260]], '#8e877c', 5); } },
  weight: (x, o) => { x.fillStyle = '#1a1c26'; x.fillRect(0, 0, W, H); rect(x, 260, 720, 1400, 30, '#c9ced6', 5); poly(x, [[940, 750], [980, 750], [1000, 900], [920, 900]], '#9aa2ad', 5);
    // машина справа
    x.save(); x.translate(1320, 720); poly(x, [[-220, 0], [220, 0], [220, -90], [120, -100], [60, -170], [-120, -170], [-180, -100], [-220, -90]], '#d24a3a', 6); rect(x, -100, -155, 140, 50, '#bfe0f0', 4); for (const sx of [-130, 130]) { x.fillStyle = INK; x.beginPath(); x.arc(sx, 0, 46, 0, 7); x.fill(); } x.restore();
    text(x, '= 1,000 KG', 1320, 880, 64, '#fff', { w: 900 }); text(x, 'YOU × 100 GRAVITY', 600, 880, 64, '#fff', { w: 900 }); },
  river: (x, o) => { sky(x, [[0, '#86b6dc'], [1, '#eef2e6']]); glow(x, 300, 120, 600, 'rgba(255,250,220,.7)'); ridge(x, 520, 60, 2, '#9fb4a0'); for (let i = 0; i < 9; i++) tree(x, 80 + i * 230, 600 + (i % 2) * 20, .9, '#5d8a4c', '#4b7640', i * 13);
    x.fillStyle = '#86a85a'; x.fillRect(0, 600, W, 480); x.fillStyle = lg(x, 0, 760, 0, H, [[0, '#5e9ac2'], [1, '#3a6f96']]); x.beginPath(); x.moveTo(-50, 780); x.bezierCurveTo(600, 740, 1200, 820, W + 50, 770); x.lineTo(W + 50, H); x.lineTo(-50, H); x.fill(); x.strokeStyle = INK; x.lineWidth = 5; x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 4; for (let i = 0; i < 30; i++) { const px = rnd(i) * W, py = 820 + rnd(i * 3) * 240; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 60, py); x.stroke(); }
    if (!o.noBoulder) boulder(x, 1100, 900, 1.3); },
  carve: (x, o) => { x.fillStyle = '#6f675e'; x.fillRect(0, 0, W, H); brush(x, 500, 0, 0, W, H, ['#7d7469', '#5a534b', '#8a8174', '#4a443d'], 90, 14, 3, .4, .45);
    const ns = o.names || ['MOM']; ns.forEach((n, i) => { text(x, n, W / 2 + 4, 380 + i * 260 + 4, 170, 'rgba(255,255,255,.18)', { w: 900, f: 'Georgia, serif' }); text(x, n, W / 2, 380 + i * 260, 170, '#2a2622', { w: 900, f: 'Georgia, serif' }); });
    glow(x, 400, 0, 900, 'rgba(255,220,160,.25)'); },
  kitchen: (x, o) => { sky(x, [[0, '#f1d6a8'], [1, '#d9a872']]); rect(x, 1100, 140, 500, 380, '#bfe2f2', 8); x.strokeStyle = INK; x.lineWidth = 8; x.beginPath(); x.moveTo(1350, 140); x.lineTo(1350, 520); x.moveTo(1100, 330); x.lineTo(1600, 330); x.stroke(); glow(x, 1350, 330, 600, 'rgba(255,240,200,.6)');
    rect(x, 0, 640, W, 440, '#8a5a3a', 6); rect(x, 0, 600, W, 50, '#e7dcc8', 6); for (let i = 0; i < 6; i++) rect(x, 60 + i * 320, 700, 280, 300, '#9c6a46', 5); for (let i = 0; i < 5; i++) rect(x, 80 + i * 200, 160, 160, 200, '#c79a6a', 5);
    if (o.ghost) { x.save(); x.filter = 'blur(10px)'; x.globalAlpha = .9; x.fillStyle = 'rgba(255,230,190,.5)'; x.fillRect(0, 0, W, H); x.restore(); } },
  campfire: (x, o) => { sky(x, [[0, '#070a1c'], [1, '#1c1a2c']]); stars(x, 260, 8, 700); ridge(x, 600, 70, 3, '#0e1222'); x.fillStyle = '#1c1a22'; x.fillRect(0, 760, W, 320);
    glow(x, W / 2, 820, 900, 'rgba(255,140,60,.45)'); for (let i = 0; i < 3; i++) { x.save(); x.translate(W / 2, 880); x.rotate(-.5 + i * .5); rect(x, -110, -16, 220, 32, '#4a3022', 4); x.restore(); } },
  sepia: (x, o) => { x.fillStyle = lg(x, 0, 0, 0, H, [[0, '#5a4a36'], [1, '#2e2418']]); x.fillRect(0, 0, W, H); for (let i = 0; i < 5; i++) { x.fillStyle = 'rgba(255,230,180,.3)'; x.fillRect(200 + i * 340, 60, 150, 12); }
    x.save(); x.translate(W / 2, 640); poly(x, [[-160, 0], [160, 0], [170, -560], [-170, -560]], '#4a3a2a', 6); x.fillStyle = 'rgba(255,230,170,.35)'; x.beginPath(); x.roundRect(-130, -520, 260, 480, 90); x.fill(); x.restore(); x.fillStyle = '#2a2014'; x.fillRect(0, 640, W, 440); },
  snowpeak: (x, o) => { sky(x, [[0, '#4a5a78'], [1, '#c3cedb']]); ridge(x, 600, 140, 3, '#9aa8bc', { jag: 50 }); ridge(x, 720, 80, 8, '#d8e0ea', { jag: 30, ink: INK }); x.fillStyle = '#eef2f6'; x.beginPath(); x.moveTo(-50, H); x.lineTo(700, 640); x.lineTo(1300, 760); x.lineTo(W + 50, H); x.fill(); x.strokeStyle = INK; x.lineWidth = 5; x.stroke(); },
  redvalley: (x, o) => { sky(x, [[0, '#2a0608'], [.5, '#8a1c18'], [1, '#e0642e']]); glow(x, W / 2, 700, 900, 'rgba(255,120,60,.5)'); ridge(x, 800, 60, 4, '#3a0c0e', { ink: INK, lw: 5 }); brush(x, 200, 0, 860, W, 220, ['#2a0a0c', '#4a1612'], 80, 8, 2, 0, .4); },
  door: (x, o) => { sky(x, [[0, '#f6d7a8'], [1, '#e48b56']]); ridge(x, 860, 30, 4, '#6a3a2a', { ink: INK }); x.save(); x.translate(W / 2, 860); poly(x, [[-160, 0], [160, 0], [160, -480], [0, -560], [-160, -480]], '#fff7e6', 8); x.restore(); glow(x, W / 2, 620, 800, 'rgba(255,255,240,.9)'); },
  motor: (x, o) => { x.fillStyle = rg(x, W / 2, H / 2, 100, 1200, [[0, '#1d2a3f'], [1, '#090c14']]); x.fillRect(0, 0, W, H); brainShape(x, 520, 480, .8); glow(x, 520, 480, 400, 'rgba(255,140,180,.25)');
    x.save(); x.translate(1400, 560); x.rotate(-.3); x.fillStyle = '#e88a8a'; x.strokeStyle = INK; x.lineWidth = 8; x.beginPath(); x.ellipse(0, 0, 260, 120, 0, 0, 7); x.fill(); x.stroke(); x.restore();
    x.strokeStyle = '#ffe680'; x.lineWidth = 12; x.shadowColor = '#ffd84a'; x.shadowBlur = 30; x.beginPath(); x.moveTo(760, 480); x.lineTo(900, 420); x.lineTo(940, 520); x.lineTo(1080, 460); x.lineTo(1120, 560); x.lineTo(1200, 520); x.stroke(); x.shadowBlur = 0;
    text(x, 'IMAGINE IT', 520, 860, 64, '#fff', { w: 900 }); text(x, 'MUSCLES FIRE BETTER', 1400, 860, 56, '#fff', { w: 900 }); },
  school: (x, o) => { sky(x, [[0, '#8fc0e8'], [1, '#e8f0f2']]); glow(x, 1600, 120, 600, 'rgba(255,250,220,.7)'); rect(x, 200, 260, 1520, 560, '#c9805a', 6); for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) rect(x, 260 + i * 185, 320 + r * 220, 120, 140, '#d7ecf4', 4);
    rect(x, 860, 600, 200, 220, '#5a3a2a', 5); rect(x, 760, 230, 400, 70, '#f2efe6', 5); text(x, 'HIGH SCHOOL', 960, 266, 44, '#2a2a40', { w: 900 }); x.fillStyle = '#9a9a9a'; x.fillRect(0, 820, W, 260); x.fillStyle = '#6fa04a'; x.fillRect(0, 800, W, 30); },
  bus: (x, o) => { sky(x, [[0, '#f2c58a'], [1, '#f6e6c6']]); glow(x, 400, 300, 700, 'rgba(255,240,200,.7)'); for (let i = 0; i < 8; i++) tree(x, 100 + i * 260, 700, .8, '#7aa05a', '#5d8a4c', i * 3);
    x.save(); x.translate(1150, 820); rect(x, -620, -420, 1240, 380, '#f2b51e', 7); for (let i = 0; i < 6; i++) rect(x, -580 + i * 190, -380, 150, 130, '#cfe6f0', 5); rect(x, -620, -120, 1240, 40, '#2a2a2a', 5); for (const sx of [-400, 400]) { x.fillStyle = INK; x.beginPath(); x.arc(sx, -40, 70, 0, 7); x.fill(); } x.restore(); x.fillStyle = '#8a8a8a'; x.fillRect(0, 820, W, 260); },
  window: (x, o) => { sky(x, [[0, '#9ed0f0'], [1, '#fdf2d8']]); glow(x, W / 2, 300, 700, 'rgba(255,250,220,.35)'); ridge(x, 760, 50, 2, '#c9a85c'); grass(x, 740, H, ['#e2c26a', '#c49a3e'], 3, 400, 60);
    rect(x, 0, 0, 260, H, '#e9dcc4', 6); rect(x, W - 260, 0, 260, H, '#e9dcc4', 6); rect(x, 0, 0, W, 90, '#e9dcc4', 6); rect(x, 0, H - 120, W, 120, '#d8c8a8', 6); },
  cta: (x, o) => { x.fillStyle = lg(x, 0, 0, W, H, [[0, '#2a3a6a'], [1, '#6a3a7a']]); x.fillRect(0, 0, W, H); stars(x, 100, 9, H); },
  eye: (x, o) => { x.fillStyle = o.col || '#efe7dc'; x.fillRect(0, 0, W, H); },
};
export const ANIM = {
  storm: (x, t, o) => { rain(x, t, 260, o.red ? 'rgba(255,190,170,.35)' : 'rgba(200,210,235,.4)'); const f = (t * .7) % 3.1; if (f < .12 || (f > .22 && f < .28)) { x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(0, 0, W, H); } },
  street: (x, t) => rain(x, t, 160, 'rgba(200,210,235,.3)'),
  field: (x, t) => dust(x, t, 50, '255,245,210', .5, 10),
  clearing: (x, t) => dust(x, t, 60, '255,255,220', .6, 8),
  hill: (x, t, o) => o.night ? dust(x, t, 30, '220,230,255', .4, 4) : dust(x, t, 30, '255,250,220', .4, 6),
  peak: (x, t) => { snow(x, t, 80, 'rgba(255,255,255,.6)', 300); },
  snowpeak: (x, t) => snow(x, t, 360, 'rgba(255,255,255,.85)', 700),
  redvalley: (x, t) => { dust(x, t, 90, '255,150,90', .6, 40); },
  campfire: (x, t) => { fire(x, W / 2, 880, t, 1); sparks(x, t, W / 2, 800, 50); },
  lab: (x, t, o) => { if (o.red && (t * 1.6) % 1 < .5) { x.fillStyle = 'rgba(255,0,0,.12)'; x.fillRect(0, 0, W, H); } dust(x, t, 40, '180,230,255', .35, 6); },
  podtop: (x, t, o) => { if (o.red && (t * 1.6) % 1 < .5) { x.fillStyle = 'rgba(255,0,0,.15)'; x.fillRect(0, 0, W, H); } },
  white: (x, t) => dust(x, t, 60, '200,210,230', .5, 6),
  door: (x, t) => dust(x, t, 80, '255,255,230', .7, 20),
  sepia: (x, t) => dust(x, t, 50, '255,230,180', .5, 4),
  kitchen: (x, t) => dust(x, t, 40, '255,240,200', .5, 4),
  window: (x, t) => { dust(x, t, 50, '255,250,220', .6, 6); for (const sd of [0, 1]) { x.save(); x.translate(sd ? W - 260 : 260, 90); const sw = Math.sin(t * 1.3 + sd) * 40;
    x.fillStyle = 'rgba(255,255,255,.85)'; x.strokeStyle = INK; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 0); x.lineTo(sd ? -260 : 260, 0); x.quadraticCurveTo((sd ? -200 : 200) + sw, 500, (sd ? -120 : 120) + sw * 1.6, 860); x.lineTo(0, 860); x.closePath(); x.fill(); x.stroke(); x.restore(); } },
  brain: (x, t) => dust(x, t, 50, '255,190,220', .5, 6),
  cta: (x, t) => dust(x, t, 60, '255,255,255', .5, 10),
};
export function fire(x, X, Y, t, s = 1) { x.save(); x.translate(X, Y); x.scale(s, s); x.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) { const h = 200 + Math.sin(t * 9 + i) * 40 - i * 20, w = 90 - i * 10, sw = Math.sin(t * 7 + i * 2) * 20; x.fillStyle = ['rgba(255,90,30,.6)', 'rgba(255,150,40,.55)', 'rgba(255,210,90,.5)', 'rgba(255,240,180,.5)', 'rgba(255,170,60,.4)', 'rgba(255,255,220,.5)'][i];
    x.beginPath(); x.moveTo(-w, 0); x.quadraticCurveTo(-w * .8 + sw, -h * .5, sw * 1.5, -h); x.quadraticCurveTo(w * .8 + sw, -h * .5, w, 0); x.fill(); } x.restore(); }
export function brainShape(x, X, Y, s) { x.save(); x.translate(X, Y); x.scale(s, s); x.fillStyle = '#f0a6c0'; x.strokeStyle = INK; x.lineWidth = 9; x.beginPath(); x.ellipse(0, 0, 330, 240, 0, 0, 7); x.fill(); x.stroke();
  x.strokeStyle = '#c56f8e'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, -230); x.lineTo(0, 230); x.stroke();
  for (let i = 0; i < 16; i++) { const a = rnd(i) * Math.PI * 2, r = 60 + rnd(i * 3) * 200, px = Math.cos(a) * r, py = Math.sin(a) * r * .65; x.beginPath(); x.arc(px, py, 30 + rnd(i * 5) * 30, a, a + 2.2); x.stroke(); } x.restore(); }
