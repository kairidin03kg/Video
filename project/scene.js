/* «Тоша и инфляция» — 2D-скетч, vizavi_motion.
   Управляемый таймлайн: renderAt(t) детерминированно рисует кадр в момент t (с).
   Персонажи и предметы — «на двойках» (30 рисунков/с), камера, свет, частицы — на каждом кадре (60 fps). */
'use strict';
const W = 1920, H = 1080, FPS = 60, DUR = 20.0;
const cv = document.getElementById('c');
const X = cv.getContext('2d');
const INK = '#17151f';

// ---------- математика ----------
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const inv = (a, b, v) => clamp((v - a) / (b - a));
const eo = k => 1 - Math.pow(1 - k, 3);
const eio = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const eback = k => { const c = 1.9, c3 = c + 1; return 1 + c3 * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
// пружина: 0→1 с перелётом и затуханием
const spring = (dt, f = 2.2, d = 7) => dt <= 0 ? 0 : 1 - Math.exp(-d * dt) * Math.cos(2 * Math.PI * f * dt);
// затухающее колебание (для отдачи, тряски)
const wob = (dt, f = 6, d = 6) => dt <= 0 ? 0 : Math.exp(-d * dt) * Math.sin(2 * Math.PI * f * dt);
const tw = t => Math.floor(t * 30 + 1e-6) / 30; // «на двойках»
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let q = Math.imul(s ^ s >>> 15, 1 | s); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; }; }
const mixc = (a, b, k) => { const h = x => [1, 3, 5].map(i => parseInt(x.substr(i, 2), 16)); const A = h(a), B = h(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const noise1 = (x, seed = 1) => { const i = Math.floor(x), f = x - i; const h = n => { const s = Math.sin((n + seed * 57.3) * 127.1) * 43758.5453; return s - Math.floor(s); }; const u = f * f * (3 - 2 * f); return lerp(h(i), h(i + 1), u) * 2 - 1; };

// ---------- рисование ----------
function fs(fill, lw = 6) { if (fill) { X.fillStyle = fill; X.fill(); } if (lw) { X.lineWidth = lw; X.strokeStyle = INK; X.lineJoin = 'round'; X.lineCap = 'round'; X.stroke(); } }
function rr(x, y, w, h, r) { X.beginPath(); X.roundRect(x, y, w, h, r); }
function ell(x, y, rx, ry, rot = 0) { X.beginPath(); X.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2); }
function line(pts, lw = 6, col = INK) { X.beginPath(); X.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) X.lineTo(pts[i], pts[i + 1]); X.lineWidth = lw; X.strokeStyle = col; X.lineCap = 'round'; X.lineJoin = 'round'; X.stroke(); }
function glow(x, y, r, c, a = 1) { if (a <= 0) return; X.save(); X.globalCompositeOperation = 'lighter'; const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(c, a)); g.addColorStop(.35, rgba(c, a * .45)); g.addColorStop(1, rgba(c, 0)); X.fillStyle = g; X.fillRect(x - r, y - r, 2 * r, 2 * r); X.restore(); }
function vgrad(y0, y1, stops) { const g = X.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }

// камера и слои параллакса
let CAM = { x: 0, y: 0, z: 1, r: 0 };
function layer(p, fn, blur = 0) {
  X.save();
  const s = 1 + (CAM.z - 1) * p;
  X.translate(W / 2, H / 2); X.rotate(CAM.r * p); X.scale(s, s); X.translate(-W / 2 - CAM.x * p, -H / 2 - CAM.y * p);
  if (blur) X.filter = `blur(${blur}px)`;
  fn();
  X.restore();
}
function shake(t, t0, amp, f = 22, d = 9) { const dt = t - t0; if (dt < 0 || dt > 1.2) return [0, 0]; const e = Math.exp(-d * dt) * amp; return [e * noise1(dt * f, 3), e * noise1(dt * f, 7)]; }

// ---------- текст ----------
function txt(s, x, y, size, col, o = {}) {
  const { font = 'Pangolin', align = 'center', rot = 0, sc = 1, lw = 0, alpha = 1, glowC = null } = o;
  if (sc <= 0.001 || alpha <= 0) return;
  X.save(); X.globalAlpha *= alpha; X.translate(x, y); X.rotate(rot); X.scale(sc, sc);
  X.font = `${size}px ${font}`; X.textAlign = align; X.textBaseline = 'middle';
  if (glowC) { X.shadowColor = glowC; X.shadowBlur = size * .5; }
  if (lw) { X.lineWidth = lw; X.strokeStyle = INK; X.lineJoin = 'round'; X.strokeText(s, 0, 0); }
  X.fillStyle = col; X.fillText(s, 0, 0);
  X.restore();
}
// плашка-«стикер» дня недели (своя форма: наклонный стикер с куском скотча)
function tag(s, x, y, fill, t0, t) {
  const k = eback(inv(t0, t0 + .3, t)); if (k <= 0) return;
  X.save(); X.translate(x, y); X.rotate(-.05); X.scale(k, k);
  X.font = '54px Pangolin'; const w = X.measureText(s).width + 60;
  rr(-w / 2, -42, w, 84, 14); fs(fill, 6);
  X.fillStyle = 'rgba(255,255,255,.55)'; X.save(); X.rotate(.18); X.fillRect(-w / 2 - 14, -54, 70, 26); X.restore();
  txt(s, 0, 2, 54, '#fff');
  X.restore();
}
const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

// ---------- ГЕРОЙ: Тоша ----------
/* Постоянные признаки (канон): яйцевидная голова (выше, чем шире), спиральный чуб,
   большие глаза-овалы с бликом, бирюзовое худи, длинный оранжевый шарф с хвостом, кеды с оранжевой полосой. */
const TOSHA = { skin: '#F4D3A1', skinSh: '#DDAF7C', hair: '#3A2418', hood: '#25A497', hoodSh: '#1B7C73', scarf: '#FF7A2F', scarfSh: '#D9561A', shoe: '#FBF7EE' };
function drawTosha(o) {
  const p = Object.assign({ x: 0, y: 0, s: 1, expr: 'neutral', look: [0, 0], armL: .25, armR: -.25, elbowL: 0, elbowR: 0, legL: 0, legR: 0, tilt: 0, sq: 1, curl: 0, wind: 0, t: 0, rim: null, sweat: 0, blush: 0, legs: true, handItemR: null, headTilt: 0 }, o);
  const C = TOSHA;
  X.save(); X.translate(p.x, p.y); X.scale(p.s, p.s); X.rotate(p.tilt);
  X.scale(1 / Math.sqrt(p.sq), p.sq); // сквош-стретч от точки опоры
  // ноги
  if (p.legs) {
    for (const [sx, a] of [[-30, p.legL], [30, p.legR]]) {
      const fx = sx + Math.sin(a) * 120, fy = -120 + Math.cos(a) * 120;
      line([sx, -125, fx, fy], 8);
      X.save(); X.translate(fx, fy); X.rotate(a * .6);
      rr(sx < 0 ? -44 : -14, -14, 58, 30, 14); fs(C.shoe, 6);
      line([sx < 0 ? -36 : -6, 6, sx < 0 ? 4 : 34, 6], 5, C.scarf);
      X.restore();
    }
  }
  // хвост шарфа за спиной
  const wv = p.t * 9;
  X.beginPath(); X.moveTo(40, -300);
  const tx = 95 + p.wind * 70, ty = -175 - p.wind * 60;
  X.bezierCurveTo(70 + Math.sin(wv) * 8, -260, tx - 10 + Math.sin(wv + 1) * (6 + p.wind * 14), ty - 40, tx + Math.sin(wv + 2) * (4 + p.wind * 18), ty);
  X.lineTo(tx + 34 + Math.sin(wv + 2.4) * (4 + p.wind * 18), ty + 6);
  X.bezierCurveTo(tx + 20, ty - 50, 100, -250, 72, -296); X.closePath(); fs(C.scarf, 6);
  line([tx + 4 + Math.sin(wv + 2) * 4, ty + 2, tx + 4 + Math.sin(wv + 2) * 4, ty + 22], 5); line([tx + 18 + Math.sin(wv + 2.2) * 4, ty + 4, tx + 20 + Math.sin(wv + 2.2) * 4, ty + 24], 5);
  // тело-худи (боб)
  X.beginPath(); X.moveTo(-58, -300); X.bezierCurveTo(-92, -250, -98, -150, -80, -112); X.quadraticCurveTo(0, -96, 80, -112); X.bezierCurveTo(98, -150, 92, -250, 58, -300); X.closePath();
  fs(C.hood, 6);
  X.save(); X.clip(); X.fillStyle = C.hoodSh; ell(70, -190, 60, 120); X.fill(); X.restore();
  X.beginPath(); X.moveTo(-58, -300); X.bezierCurveTo(-92, -250, -98, -150, -80, -112); X.quadraticCurveTo(0, -96, 80, -112); X.bezierCurveTo(98, -150, 92, -250, 58, -300); X.closePath(); fs(null, 6);
  line([-40, -170, 40, -170], 4); // карман
  line([-12, -290, -16, -230], 4, '#f3efe6'); line([12, -290, 16, -230], 4, '#f3efe6'); // шнурки
  // руки
  const arm = (side, a, el, item) => {
    const sx = side * 70, sy = -270;
    const L = 82;
    const ex = sx + Math.sin(a) * L * side, ey = sy + Math.cos(a) * L;
    const a2 = a + el;
    const hx = ex + Math.sin(a2) * L * side, hy = ey + Math.cos(a2) * L;
    X.beginPath(); X.moveTo(sx, sy); X.quadraticCurveTo(ex, ey, hx, hy); X.lineWidth = 22; X.strokeStyle = INK; X.lineCap = 'round'; X.stroke(); X.lineWidth = 11; X.strokeStyle = C.hood; X.stroke();
    if (item) item(hx, hy);
    ell(hx, hy, 17, 17); fs(C.skin, 5);
    return [hx, hy];
  };
  const hl = arm(-1, p.armL, p.elbowL, null);
  const hr = arm(1, p.armR, p.elbowR, p.handItemR);
  // шарф вокруг шеи
  X.beginPath(); X.moveTo(-70, -318); X.quadraticCurveTo(0, -282, 70, -318); X.lineTo(66, -292); X.quadraticCurveTo(0, -258, -66, -292); X.closePath(); fs(C.scarf, 6);
  line([-30, -300, -26, -280], 4, C.scarfSh); line([10, -292, 14, -272], 4, C.scarfSh);
  // голова-яйцо
  X.save(); X.translate(0, -320); X.rotate(p.headTilt); X.translate(0, 320);
  const hx0 = 0, hy0 = -428;
  const ag = p.age || 0;
  const skin = ag ? mixc(C.skin, '#cfc7bb', ag * .8) : C.skin;
  // голова — скруглённый квадрат («кубик тофу»), чуть шире книзу
  const egg = () => { X.beginPath(); X.moveTo(hx0 - 80, hy0 - 118); X.lineTo(hx0 + 80, hy0 - 122); X.quadraticCurveTo(hx0 + 112, hy0 - 120, hx0 + 112, hy0 - 86); X.lineTo(hx0 + 116, hy0 + 76); X.quadraticCurveTo(hx0 + 116, hy0 + 112, hx0 + 80, hy0 + 112); X.lineTo(hx0 - 80, hy0 + 112); X.quadraticCurveTo(hx0 - 116, hy0 + 112, hx0 - 116, hy0 + 76); X.lineTo(hx0 - 112, hy0 - 82); X.quadraticCurveTo(hx0 - 112, hy0 - 116, hx0 - 80, hy0 - 118); X.closePath(); };
  egg(); fs(skin, 0);
  X.save(); egg(); X.clip();
  X.fillStyle = ag ? mixc(C.skinSh, '#b3aa9c', ag * .8) : C.skinSh; X.beginPath(); X.moveTo(hx0 + 40, hy0 + 130); X.lineTo(hx0 + 130, hy0 + 130); X.lineTo(hx0 + 130, hy0 - 60); X.quadraticCurveTo(hx0 + 70, hy0 + 20, hx0 + 40, hy0 + 130); X.fill();
  if (p.rim) { const g = X.createLinearGradient(hx0 + p.rim.dx * 110, hy0 + p.rim.dy * 120, hx0 - p.rim.dx * 40, hy0 - p.rim.dy * 40); g.addColorStop(0, rgba(p.rim.c, p.rim.a)); g.addColorStop(1, rgba(p.rim.c, 0)); X.globalCompositeOperation = 'lighter'; X.lineWidth = 34; X.strokeStyle = g; egg(); X.stroke(); X.globalCompositeOperation = 'source-over'; }
  // трещины времени
  if (ag > .2) { line([hx0 - 112, hy0 - 30, hx0 - 82, hy0 - 22, hx0 - 74, hy0 + 4, hx0 - 52, hy0 + 10], 4); }
  if (ag > .55) { line([hx0 + 30, hy0 - 120, hx0 + 22, hy0 - 96, hx0 + 38, hy0 - 82, hx0 + 30, hy0 - 60], 4); line([hx0 + 22, hy0 - 96, hx0 + 4, hy0 - 90], 3); }
  X.restore();
  egg(); fs(null, 7);
  // фирменный знак — крестовой пластырь на углу головы (с возрастом — заплатка)
  X.save(); X.translate(hx0 + 70, hy0 - 86); X.rotate(.6);
  for (const r of [0, Math.PI / 2]) { X.save(); X.rotate(r); rr(-34, -11, 68, 22, 9); fs(ag > .55 ? '#9fb7c9' : '#f6c9a8', 5); X.fillStyle = 'rgba(23,21,31,.35)'; for (const d of [-14, 0, 14]) { ell(d, 0, 2.4, 2.4); X.fill(); } X.restore(); }
  X.restore();
  if (ag > .55) { X.save(); X.translate(hx0 - 70, hy0 + 70); X.rotate(-.3); rr(-22, -16, 44, 32, 6); fs('#e8c37a', 4); line([-14, -8, 14, 8], 2); line([-14, 8, 14, -8], 2); X.restore(); }
  // лицо
  drawFace(p, hx0, hy0);
  X.restore();
  X.restore();
  return { hl, hr };
}
function drawFace(p, cx, cy) {
  const e = p.expr, lx = p.look[0] * 9, ly = p.look[1] * 7;
  const eyeY = cy - 2;
  // румянец
  if (p.blush > 0) { X.fillStyle = `rgba(255,120,110,${.45 * p.blush})`; ell(cx - 62, cy + 40, 22, 12); X.fill(); ell(cx + 62, cy + 40, 22, 12); X.fill(); }
  const eye = (ex, side) => {
    if (e === 'happy') { X.beginPath(); X.arc(ex, eyeY + 10, 20, Math.PI * 1.1, Math.PI * 1.9); X.lineWidth = 7; X.strokeStyle = INK; X.stroke(); return; }
    const big = e === 'shock' ? 1.25 : 1;
    const ry = 30 * big, rx = 23 * big;
    ell(ex, eyeY, rx, ry); fs('#fff', 5);
    const pr = e === 'shock' ? 8 : 12;
    ell(ex + lx, eyeY + ly + 3, pr, pr * 1.15); X.fillStyle = INK; X.fill();
    ell(ex + lx + 4, eyeY + ly - 3, 4, 4); X.fillStyle = '#fff'; X.fill();
    if (e === 'deadpan' || e === 'sad' || e === 'smug') { // веко
      X.save(); ell(ex, eyeY, rx, ry); X.clip();
      X.fillStyle = TOSHA.skin; const cut = e === 'deadpan' ? 2 : e === 'smug' ? -6 : -10;
      X.fillRect(ex - 40, eyeY - 40, 80, 40 + cut + (e === 'sad' ? side * 0 : 0));
      X.restore();
      line([ex - rx - 2, eyeY + cut + (e === 'sad' ? -side * 6 : 0), ex + rx + 2, eyeY + cut + (e === 'sad' ? side * 6 : 0)], 6);
      ell(ex, eyeY, rx, ry); fs(null, 5);
    }
  };
  eye(cx - 40, -1); eye(cx + 40, 1);
  // брови
  const bro = { neutral: [0, 0], happy: [-8, .15], shock: [-22, -.1], worry: [-12, -.35], deadpan: [4, 0], sad: [-6, -.4], smug: [-2, .2] }[e] || [0, 0];
  for (const s of [-1, 1]) {
    X.save(); X.translate(cx + s * 40, eyeY - 44 + bro[0]); X.rotate(-s * bro[1] * (e === 'smug' ? (s > 0 ? 1.5 : -.5) : 1));
    line([-16, 0, 16, 0], 8); X.restore();
  }
  // нос
  X.beginPath(); X.arc(cx + 4, cy + 32, 9, -.6, 1.9); X.lineWidth = 5; X.strokeStyle = INK; X.stroke();
  // рот
  const my = cy + 66;
  if (e === 'shock') { ell(cx, my + 4, 17, 22); fs('#5a1f2a', 5); ell(cx, my + 16, 9, 6); X.fillStyle = '#ff8a8a'; X.fill(); }
  else if (e === 'happy') { X.beginPath(); X.moveTo(cx - 32, my - 6); X.quadraticCurveTo(cx, my + 44, cx + 32, my - 6); X.closePath(); fs('#5a1f2a', 5); }
  else if (e === 'worry') { X.beginPath(); X.moveTo(cx - 24, my + 4); for (let i = 1; i <= 6; i++) X.lineTo(cx - 24 + i * 8, my + 4 + (i % 2 ? -6 : 3)); X.lineWidth = 5; X.strokeStyle = INK; X.stroke(); }
  else if (e === 'deadpan') line([cx - 20, my + 4, cx + 20, my + 4], 6);
  else if (e === 'sad') { X.beginPath(); X.arc(cx, my + 20, 18, Math.PI * 1.15, Math.PI * 1.85); X.lineWidth = 6; X.strokeStyle = INK; X.stroke(); }
  else if (e === 'smug') { X.beginPath(); X.moveTo(cx - 18, my + 2); X.quadraticCurveTo(cx + 6, my + 12, cx + 26, my - 6); X.lineWidth = 6; X.strokeStyle = INK; X.stroke(); }
  else { X.beginPath(); X.arc(cx, my - 8, 18, .35, Math.PI - .35); X.lineWidth = 6; X.strokeStyle = INK; X.stroke(); }
  // капля пота
  if (p.sweat > 0) {
    const k = p.sweat; X.save(); X.translate(cx - 96, cy - 40 + (1 - k) * -20); X.scale(k, k);
    X.beginPath(); X.moveTo(0, -26); X.bezierCurveTo(14, -6, 18, 6, 0, 14); X.bezierCurveTo(-18, 6, -14, -6, 0, -26); fs('#8fd3ff', 4);
    X.fillStyle = '#fff'; ell(-4, 2, 3, 5); X.fill(); X.restore();
  }
}

// ---------- массовка (проще героя, другие силуэты) ----------
function extra(x, y, s, o = {}) {
  const { body = '#6c7a89', head = '#E9C394', hair = '#2b2b2b', expr = 'neutral', tie = null, armL = .3, armR = -.3, cap = null, bald = false, glasses = false, t = 0 } = o;
  X.save(); X.translate(x, y); X.scale(s, s);
  line([-18, -90, -20, 0], 7); line([18, -90, 20, 0], 7);
  rr(-48, -230, 96, 150, 40); fs(body, 6);
  if (tie) { X.beginPath(); X.moveTo(0, -226); X.lineTo(-10, -196); X.lineTo(0, -140); X.lineTo(10, -196); X.closePath(); fs(tie, 4); }
  for (const [sx, a] of [[-1, armL], [1, armR]]) { const hx = sx * 52 + Math.sin(a) * 80 * sx, hy = -210 + Math.cos(a) * 80; line([sx * 44, -210, hx, hy], 9); ell(hx, hy, 11, 11); fs(head, 4); }
  ell(0, -290, 62, 64); fs(head, 6);
  if (!bald) { X.save(); ell(0, -290, 62, 64); X.clip(); X.fillStyle = hair; X.fillRect(-70, -370, 140, 62); X.restore(); ell(0, -290, 62, 64); fs(null, 6); }
  if (cap) { X.beginPath(); X.moveTo(-60, -320); X.quadraticCurveTo(0, -385, 60, -320); X.closePath(); fs(cap, 5); rr(-66, -326, 132, 14, 6); fs(cap, 5); }
  if (expr === 'happy') { for (const sx of [-1, 1]) { X.beginPath(); X.arc(sx * 22, -290, 9, Math.PI * 1.1, Math.PI * 1.9); X.lineWidth = 5; X.strokeStyle = INK; X.stroke(); } X.beginPath(); X.arc(0, -262, 16, .1, Math.PI - .1); X.closePath(); fs('#5a1f2a', 4); }
  else if (expr === 'yawn') { for (const sx of [-1, 1]) line([sx * 22 - 8, -292, sx * 22 + 8, -292], 5); ell(0, -258, 10, 16); fs('#5a1f2a', 4); }
  else if (expr === 'sleepy') { for (const sx of [-1, 1]) line([sx * 22 - 9, -290, sx * 22 + 9, -288], 5); line([-8, -262, 8, -262], 5); }
  else { for (const sx of [-1, 1]) { ell(sx * 22, -292, 5, 6); X.fillStyle = INK; X.fill(); } X.beginPath(); X.arc(0, -272, 10, .3, Math.PI - .3); X.lineWidth = 5; X.strokeStyle = INK; X.stroke(); }
  if (glasses) { for (const sx of [-1, 1]) { rr(sx * 22 - 15, -302, 30, 22, 6); fs(null, 4); } line([-7, -292, 7, -292], 4); }
  X.restore();
}

// ---------- частицы ----------
function confetti(t, t0, seed, ox, oy, n, spread, power, cols) {
  const dt = t - t0; if (dt < 0) return; const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (r() - .5) * spread, v = power * (.5 + r() * .7);
    const drag = 1.6 + r();
    const vx = Math.cos(a) * v, vy = Math.sin(a) * v;
    const fx = (1 - Math.exp(-drag * dt)) / drag;
    const x = ox + vx * fx + Math.sin(dt * (3 + r() * 3) + i) * 30 * Math.min(1, dt);
    const y = oy + vy * fx + 380 * dt * dt / (1 + dt * 1.2) + 160 * dt;
    if (y > H + 60) continue;
    const rot = dt * (6 + r() * 10) + i; const c = cols[i % cols.length];
    X.save(); X.translate(x, y); X.rotate(rot); X.scale(1, Math.cos(dt * (8 + r() * 6) + i));
    X.fillStyle = c; X.fillRect(-9, -5, 18, 10); X.restore();
  }
}

// ---------- шумовая текстура зерна ----------
const GRAIN = [];
for (let k = 0; k < 6; k++) { const g = document.createElement('canvas'); g.width = 480; g.height = 270; const gx = g.getContext('2d'); const id = gx.createImageData(480, 270); const r = rng(99 + k); for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (r() - .5) * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } gx.putImageData(id, 0, 0); GRAIN.push(g); }
function post(t, vig = .55, grain = .05) {
  // виньетка
  const g = X.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * 1.05);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${vig})`);
  X.fillStyle = g; X.fillRect(0, 0, W, H);
  // зерно
  X.save(); X.globalAlpha = grain; X.globalCompositeOperation = 'overlay'; X.imageSmoothingEnabled = false;
  X.drawImage(GRAIN[Math.floor(t * 30) % GRAIN.length], 0, 0, W, H); X.restore();
}
function grade(col, mode = 'multiply', a = 1) { X.save(); X.globalCompositeOperation = mode; X.globalAlpha = a; X.fillStyle = col; X.fillRect(0, 0, W, H); X.restore(); }

// ======================================================================
// СЦЕНА 1 — ночь, лампа, худеющая пачка денег (0 – 4.98)
// ======================================================================
const MONTHS = ['ЯНВ', 'ФЕВ', 'МАР', 'АПР', 'МАЙ', 'ИЮН', 'ИЮЛ', 'АВГ', 'СЕН', 'ОКТ', 'НОЯ', 'ДЕК'];
function money(x, y, k, hk, t, light) {
  // стопка купюр: k — «толщина» (ширина), hk — высота
  const n = 11, lh = 15 * hk, w = 250 * k;
  for (let i = 0; i < n; i++) {
    const yy = y - i * lh, off = Math.sin(i * 2.3) * 6 * k;
    rr(x - w / 2 + off, yy - lh, w, lh + 2, 4); fs(i % 2 ? '#F0B23A' : '#E9A62E', 4);
  }
  // лицевая купюра сверху
  const top = y - n * lh;
  X.save(); X.translate(x, top); X.transform(1, 0, -.35, .42, 0, 0);
  rr(-w / 2, -95, w, 95, 6); fs('#FFD36B', 5);
  rr(-w / 2 + 14, -82, w - 28, 69, 4); fs(null, 3);
  ell(0, -48, 26 * Math.max(.6, k), 26); fs('#F2B33D', 4);
  X.restore();
  txt('₽', x - 8, top - 20, 40, INK, { font: 'RubikBlack' });
  // эмиссия
  glow(x, top - 30, 380 * light, [255, 190, 80], .55 * light);
}
function scene1(t) {
  const T = tw(t); // рисунок на двойках
  // камера: медленный наезд, затем рывок на «похудели»
  const push = eio(inv(0, 3.2, t)), punch = eo(inv(3.28, 3.62, t));
  const [sx, sy] = shake(t, 4.22, 10);
  CAM = { x: lerp(-30, 40, push) + punch * 90 + sx, y: lerp(-10, 20, push) + punch * 40 + sy, z: lerp(1.0, 1.1, push) + punch * .2, r: lerp(-.01, .008, push) };
  // фон
  X.fillStyle = vgrad(0, H, [[0, '#1d1838'], [1, '#100d1f']]); X.fillRect(0, 0, W, H);
  // окно (дальний план)
  layer(.35, () => {
    rr(170, 110, 560, 470, 10); fs('#0c1530', 8);
    X.save(); rr(170, 110, 560, 470, 10); X.clip();
    X.fillStyle = vgrad(110, 580, [[0, '#0b1230'], [1, '#2a2850']]); X.fillRect(170, 110, 560, 470);
    const r = rng(5); for (let i = 0; i < 40; i++) { X.fillStyle = `rgba(255,255,230,${.3 + .5 * r()})`; X.fillRect(170 + r() * 560, 110 + r() * 250, 3, 3); }
    ell(590, 220, 46, 46); X.fillStyle = '#FFF2C6'; X.fill(); glow(590, 220, 160, [255, 240, 200], .35);
    const r2 = rng(8); let bx = 160;
    while (bx < 740) { const bw = 50 + r2() * 70, bh = 110 + r2() * 200; X.fillStyle = '#141a36'; X.fillRect(bx, 580 - bh, bw, bh); for (let wy = 580 - bh + 14; wy < 570; wy += 26) for (let wx = bx + 10; wx < bx + bw - 12; wx += 20) if (r2() > .55) { const fl = noise1(T * 2 + wx * .1, wy) > .7 ? .3 : 1; X.fillStyle = `rgba(255,200,110,${.75 * fl})`; X.fillRect(wx, wy, 9, 12); } bx += bw + 4; }
    X.restore();
    rr(170, 110, 560, 470, 10); fs(null, 8); line([450, 110, 450, 580], 8); line([170, 345, 730, 345], 8);
  });
  // стена: полка и календарь
  layer(.6, () => {
    // полка
    rr(1260, 330, 520, 22, 4); fs('#3a2a40', 6);
    const books = [['#7d4b8c', 120], ['#3f6c8f', 150], ['#b2563b', 105], ['#4c8f6e', 135]]; let bx = 1300;
    for (const [c, h] of books) { rr(bx, 330 - h, 44, h, 4); fs(c, 5); bx += 50; }
    // горшок с растением
    X.beginPath(); X.moveTo(1560, 330); X.lineTo(1580, 260); X.lineTo(1660, 260); X.lineTo(1680, 330); X.closePath(); fs('#c06a3f', 5);
    for (let i = 0; i < 5; i++) { X.save(); X.translate(1620, 262); X.rotate(-1 + i * .5 + Math.sin(T * 2 + i) * .03); ell(0, -50, 16, 50); fs('#3f8a5a', 5); X.restore(); }
    // календарь: листы слетают — «целый год»
    const flip = inv(.3, 1.95, t), mi = Math.min(11, Math.floor(eio(flip) * 12));
    rr(930, 140, 210, 240, 10); fs('#f3efe6', 6); rr(930, 140, 210, 62, 10); fs('#e2553e', 6);
    for (const xx of [970, 1100]) { ell(xx, 140, 10, 10); fs('#888', 4); }
    txt(MONTHS[mi], 1035, 172, 44, '#fff');
    txt(String(mi === 11 ? 31 : 1 + (mi * 7) % 28), 1035, 290, 110, INK, { font: 'RubikBlack' });
    // улетающие листы (на двойках)
    for (let j = 0; j < 12; j++) {
      const tj = .3 + (j / 12) * 1.55 * (1 - .3 * j / 12); const dt = T - tj; if (dt < 0 || dt > .9 || j >= mi) continue;
      X.save(); X.translate(1035 + dt * 520 * (j % 2 ? 1 : -.6), 260 - dt * 260 + dt * dt * 500); X.rotate(dt * 5 * (j % 2 ? 1 : -1)); X.globalAlpha = 1 - dt / .9;
      rr(-100, -100, 200, 170, 8); fs('#f3efe6', 5); txt(MONTHS[j], 0, -60, 34, '#e2553e'); X.restore();
    }
  });
  // свет лампы на стене (ключевой)
  layer(.8, () => { glow(1300, 600, 900, [255, 160, 70], .22); });
  // герой за столом
  layer(1, () => {
    const shocked = T >= 3.3, worried = T >= 4.25;
    const dtS = T - 3.3;
    const happyLean = eio(inv(2.0, 2.6, T)) * (1 - inv(3.3, 3.4, T));
    const expr = worried ? 'worry' : shocked ? 'shock' : T > 2.0 ? 'happy' : 'smug';
    const breathe = Math.sin(T * 3.2) * .012;
    const jolt = shocked ? 1 + wob(dtS, 3.2, 5) * .12 : 1 + breathe;
    drawTosha({
      x: 760 + happyLean * 30, y: 905, s: 1.08, t: T, expr, look: shocked ? [.8, .2] : [1, .3],
      armL: shocked ? (worried ? 2.35 : 2.6) : (T > 2 ? .6 : 1.75), elbowL: shocked ? (worried ? 1.55 : .5) : (T > 2 ? .9 : 1.5),
      armR: shocked ? (worried ? 2.35 : 2.6) : (T > 2 ? 1.25 : 1.75), elbowR: shocked ? (worried ? 1.55 : .5) : (T > 2 ? .2 : 1.5),
      tilt: happyLean * .12 + (shocked ? wob(dtS, 2, 4) * -.06 : 0), sq: jolt, curl: shocked ? clamp(1 - dtS * .4, .2, 1) : 0,
      rim: { c: [255, 170, 70], a: .55, dx: .8, dy: -.2 }, sweat: eback(inv(3.75, 4.0, T)), blush: T > 2 && !shocked ? .8 : 0, legs: false, headTilt: happyLean * .1,
    });
  });
  // стол, лампа, деньги
  layer(1, () => {
    // столешница
    X.beginPath(); X.moveTo(-100, 760); X.lineTo(2020, 760); X.lineTo(2020, 1180); X.lineTo(-100, 1180); X.closePath(); fs('#5a3424', 0);
    rr(-100, 742, 2120, 40, 8); fs('#7a4a30', 6);
    X.fillStyle = vgrad(782, 1080, [[0, 'rgba(0,0,0,.15)'], [1, 'rgba(0,0,0,.55)']]); X.fillRect(-100, 782, 2120, 300);
    line([-100, 900, 2020, 900], 5, 'rgba(23,21,31,.6)');
    // контактная тень под деньгами
    X.fillStyle = 'rgba(0,0,0,.35)'; ell(1240, 760, 240, 24); X.fill();
    // деньги худеют на «похудели» (3.30–4.25)
    const sh = inv(3.3, 4.2, T), sp = spring(T - 3.3, 1.8, 5);
    const k = lerp(1, .78, eo(sh)) + (T > 3.3 ? wob(T - 3.3, 3, 4) * .05 : 0);
    const hk = lerp(1, .9, sp * sh + (1 - sh) * 0);
    X.save(); X.translate(1240, 760); X.scale(1.3, 1.3); X.translate(-1240, -760); money(1240, 760, k, hk, T, 1 - .25 * sh); X.restore();
    // улетающие купюры — те самые 8%
    for (let j = 0; j < 3; j++) { const dt = T - 3.35 - j * .12; if (dt < 0) continue; X.save(); X.translate(1240 + (j - 1) * 70 + dt * (j - 1) * 260, 640 - dt * 330 + dt * dt * 260); X.rotate(dt * (3 + j) * (j % 2 ? 1 : -1)); X.globalAlpha = clamp(1.6 - dt); rr(-60, -26, 120, 52, 6); fs('#FFD36B', 4); txt('₽', 0, 0, 30, INK, { font: 'RubikBlack' }); X.restore(); }
    // лампа
    rr(1560, 735, 150, 22, 8); fs('#2c2c3a', 6);
    line([1635, 735, 1700, 560, 1600, 470], 12); line([1635, 735, 1700, 560, 1600, 470], 5, '#55566a');
    X.save(); X.translate(1600, 470); X.rotate(-.9); X.beginPath(); X.moveTo(-50, 0); X.lineTo(50, 0); X.lineTo(80, 80); X.lineTo(-80, 80); X.closePath(); fs('#e0574a', 6); X.restore();
    glow(1545, 540, 140, [255, 220, 150], .9);
  });
  // световой конус лампы
  layer(1, () => { X.save(); X.globalCompositeOperation = 'lighter'; const g = X.createLinearGradient(1550, 520, 1250, 760); g.addColorStop(0, 'rgba(255,200,120,.22)'); g.addColorStop(1, 'rgba(255,200,120,0)'); X.fillStyle = g; X.beginPath(); X.moveTo(1590, 500); X.lineTo(1500, 560); X.lineTo(1000, 760); X.lineTo(1480, 760); X.closePath(); X.fill(); X.restore(); });
  // передний план: размытая кружка и лист (DOF)
  layer(1.4, () => { rr(60, 840, 170, 210, 26); fs('#3d6fa0', 8); X.beginPath(); X.arc(240, 930, 50, -1.3, 1.3); X.lineWidth = 22; X.strokeStyle = INK; X.stroke(); glow(150, 840, 200, [255, 200, 150], .1); for (let i = 0; i < 3; i++) { X.save(); X.translate(1900, 1000); X.rotate(-2.2 + i * .35); ell(0, -170, 50, 170); fs('#2f6b48', 8); X.restore(); } }, 7);
  // боке
  layer(.2, () => { const r = rng(21); X.save(); X.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const x = r() * W, y = r() * H * .7, rad = 30 + r() * 60; X.fillStyle = `rgba(255,${150 + r() * 80 | 0},80,${.04 + .05 * r()})`; ell(x + Math.sin(t * .5 + i) * 10, y, rad, rad); X.fill(); } X.restore(); }, 4);
  // экранный текст (не двигается с камерой, как плашки новостей)
  CAM = { x: 0, y: 0, z: 1, r: 0 };
  post(t, .6, .05);
  const day = Math.round(lerp(1, 365, eio(inv(.3, 1.95, t))));
  txt(`ДЕНЬ ${day}`, 70, 80, 70, '#fff', { align: 'left', rot: -.03, lw: 10 });
  // счётчик над деньгами
  const cs = spring(t - 2.32, 2.4, 8);
  if (t > 2.32) {
    const cd = eio(inv(3.3, 4.25, t)); const val = lerp(100000, 92000, cd);
    const col = cd > 0 ? `rgb(255,${Math.round(lerp(255, 77, Math.min(1, cd * 3)))},${Math.round(lerp(255, 77, Math.min(1, cd * 3)))})` : '#fff';
    const [qx, qy] = [1300, 330];
    txt(`${fmt(val)} ₽`, qx, qy, 104, col, { font: 'RubikBlack', sc: cs, lw: 14, rot: -.04, glowC: cd > 0 ? 'rgba(255,60,60,.6)' : null });
    if (t > 4.22) txt('−8 000 ₽', qx + 40, qy + 95, 64, '#FF5A5A', { font: 'RubikBlack', sc: eback(inv(4.22, 4.5, t)), lw: 10, rot: .05 });
  }
}

// ======================================================================
// СЦЕНА 2 — день, три панели (4.98 – 9.82)
// ======================================================================
function street(t) {
  X.fillStyle = vgrad(0, H, [[0, '#cfe7ef'], [.6, '#eaf3f0'], [1, '#e6e1d4']]); X.fillRect(0, 0, W, H);
  const r = rng(31); let bx = -40;
  while (bx < W) { const bw = 140 + r() * 120, bh = 380 + r() * 380; const c = ['#e8c9b1', '#c9d7e3', '#e3d7b8', '#d8c3d6'][Math.floor(r() * 4)]; rr(bx, 840 - bh, bw, bh + 10, 4); fs(c, 5); for (let wy = 840 - bh + 30; wy < 800; wy += 60) for (let wx = bx + 20; wx < bx + bw - 30; wx += 46) { rr(wx, wy, 26, 34, 3); fs('#9fb8c8', 3); } bx += bw + 10; }
  X.fillStyle = '#b9b6ad'; X.fillRect(0, 840, W, 240); line([0, 840, W, 840], 6);
}
function panelFrame(i, t, tA, fromTop, draw) {
  const k = eback(inv(tA, tA + .34, t)); if (k <= 0) return;
  const x0 = i * 640, off = (1 - k) * (fromTop ? -H : H);
  X.save(); X.translate(0, off);
  X.beginPath(); X.rect(x0 + 6, 6, 628, H - 12); X.save(); X.clip();
  const lt = t - tA; X.translate(x0 + 320, H / 2); const z = 1 + lt * .02; X.scale(z, z); X.translate(-320 - lt * 6, -H / 2);
  draw(lt);
  X.restore();
  X.beginPath(); X.rect(x0 + 6, 6, 628, H - 12); X.lineWidth = 12; X.strokeStyle = INK; X.stroke();
  X.restore();
}
function scene2(t) {
  const lt = t - 4.98, T = tw(lt);
  CAM = { x: lt * -8, y: 0, z: 1 + lt * .01, r: 0 };
  layer(.5, () => street(T), 5);
  // панель 1: «Никто их не украл» — сейф цел, полицейский разводит руками
  panelFrame(0, lt, 0, true, (pt) => {
    X.fillStyle = '#f3e4c6'; X.fillRect(0, 0, 640, H); X.fillStyle = '#d9c3a0'; X.fillRect(0, 820, 640, 260); line([0, 820, 640, 820], 6);
    rr(120, 340, 330, 470, 22); fs('#93a8bb', 7); rr(150, 370, 270, 410, 14); fs('#a9bccc', 5);
    ell(285, 560, 70, 70); fs('#7c90a3', 6); for (let a = 0; a < 12; a++) { const aa = a / 12 * Math.PI * 2 + tw(pt) * .2; line([285 + Math.cos(aa) * 52, 560 + Math.sin(aa) * 52, 285 + Math.cos(aa) * 62, 560 + Math.sin(aa) * 62], 4); }
    line([285, 560, 285 + Math.cos(tw(pt) * .8) * 40, 560 + Math.sin(tw(pt) * .8) * 40], 7);
    rr(390, 520, 22, 80, 8); fs('#555', 5);
    // галочка «всё на месте»
    const ck = eback(inv(.35, .6, pt)); if (ck > 0) { X.save(); X.translate(430, 330); X.scale(ck, ck); ell(0, 0, 46, 46); fs('#47b072', 6); line([-20, 2, -5, 18, 22, -16], 9, '#fff'); X.restore(); }
    const shrug = Math.min(1, pt * 3);
    extra(530, 1010, 1.2, { body: '#2f4a7a', cap: '#22365c', expr: 'neutral', armL: lerp(.3, 2.4, shrug), armR: lerp(-.3, -2.4 + 4.8, shrug), t: pt });
    txt('?', 590, 520 - Math.sin(tw(pt) * 6) * 6, 80, '#e2553e', { font: 'RubikBlack', lw: 8, sc: eback(inv(.5, .8, pt)) });
    rr(80, 150, 460, 110, 12); fs('#fff8e1', 6); txt('ВСЁ НА МЕСТЕ', 310, 205, 58, INK, { rot: -.03 });
  });
  // панель 2: «Банк не лопнул»
  panelFrame(1, lt, 1.47, false, (pt) => {
    X.fillStyle = '#d6ebf2'; X.fillRect(0, 0, 640, H); X.fillStyle = '#cfc9bb'; X.fillRect(0, 860, 640, 220); line([0, 860, 640, 860], 6);
    X.beginPath(); X.moveTo(60, 340); X.lineTo(320, 200); X.lineTo(580, 340); X.closePath(); fs('#f2ede2', 7);
    rr(60, 340, 520, 40, 4); fs('#e8e1d1', 6); txt('БАНК', 320, 300, 64, INK, { font: 'RubikBlack' });
    for (let i = 0; i < 5; i++) { rr(95 + i * 100, 380, 50, 400, 6); fs('#f7f3ea', 6); }
    rr(40, 780, 560, 80, 6); fs('#e8e1d1', 6);
    // табличка на стойке
    const sw = Math.sin(tw(pt) * 3) * .03;
    X.save(); X.translate(200, 960); X.rotate(sw); line([0, 0, 0, -120], 8); rr(-150, -250, 300, 140, 12); fs('#fff8e1', 6); txt('РАБОТАЕМ', 0, -205, 50, '#2f8a5a'); txt('КАК ОБЫЧНО', 0, -150, 40, INK); X.restore();
    extra(470, 1040, 1.15, { body: '#3b3b48', cap: '#2a2a35', expr: Math.floor(pt * 1.5) % 2 ? 'yawn' : 'sleepy', t: pt });
    // голубь
    const pk = Math.floor(tw(pt) * 4) % 2; X.save(); X.translate(330, 1010); ell(0, 0, 34, 22); fs('#9aa3ad', 5); ell(28, -22 + pk * 14, 14, 14); fs('#9aa3ad', 5); X.beginPath(); X.moveTo(40, -22 + pk * 14); X.lineTo(54, -18 + pk * 14); X.lineTo(40, -14 + pk * 14); fs('#f2a33a', 3); X.restore();
  });
  // панель 3: «Цены тихонько подросли» — ценники растут на стеблях, как растения
  panelFrame(2, lt, 2.58, true, (pt) => {
    X.fillStyle = '#f4ecdc'; X.fillRect(0, 0, 640, H);
    rr(-20, 720, 680, 40, 4); fs('#b98a5e', 6); X.fillStyle = '#e3d6bd'; X.fillRect(0, 760, 640, 320);
    rr(90, 150, 460, 110, 12); fs('#fff8e1', 6); txt('МАГАЗИН', 320, 205, 58, INK, { rot: .02 });
    // хлеб
    X.beginPath(); X.ellipse(190, 650, 120, 70, 0, Math.PI, 0); X.lineTo(310, 720); X.lineTo(70, 720); X.closePath(); fs('#e2a35a', 6);
    for (let i = 0; i < 3; i++) line([130 + i * 55, 610, 155 + i * 55, 660], 5);
    // молоко
    X.beginPath(); X.moveTo(400, 720); X.lineTo(400, 520); X.lineTo(440, 470); X.lineTo(520, 470); X.lineTo(560, 520); X.lineTo(560, 720); X.closePath(); fs('#f9fbff', 6);
    rr(410, 580, 140, 70, 6); fs('#5a9ad6', 4); txt('МОЛОКО', 480, 615, 30, '#fff');
    // ценники: растут (8.3–9.2 глобально = 3.32–4.22 локально в сцене; pt идёт от 2.58)
    const g = eo(inv(.75, 1.7, pt));
    const tags = [[190, 760, 50, 54], [480, 760, 80, 87]];
    tags.forEach(([x, y, a, b], j) => {
      const h = 60 + g * (150 + j * 40) + Math.sin(tw(pt) * 5 + j) * 3 * g;
      line([x, y, x + Math.sin(tw(pt) * 2 + j) * 8 * g, y - h], 7, '#3f8a5a');
      for (const s of [-1, 1]) if (g > .3) { X.save(); X.translate(x + s * 4, y - h * .5); X.rotate(s * .8); X.scale(g, g); ell(s * 18, 0, 22, 10); fs('#5fbf7a', 4); X.restore(); }
      X.save(); X.translate(x + Math.sin(tw(pt) * 2 + j) * 8 * g, y - h); X.rotate(-.06 + j * .1); X.scale(1.35, 1.35);
      rr(-75, -88, 150, 88, 10); fs('#fffbe0', 6);
      const v = Math.round(lerp(a, b, g)); txt(`${v} ₽`, 0, -44, 48, g > .05 ? '#d23b3b' : INK, { font: 'RubikBlack' });
      X.restore();
      if (g > .2) txt('▲', x + 92, y - h - 40, 36, '#d23b3b', { sc: eback(inv(.9 + j * .1, 1.2 + j * .1, pt)) });
    });
  });
  CAM = { x: 0, y: 0, z: 1, r: 0 };
  post(t, .25, .04);
}

// ======================================================================
// СЦЕНА 3 — тёмная сцена, насос надувает ₽-шар (9.82 – 12.08)
// ======================================================================
const PUMPS = [.18, .72, 1.26, 1.8];
function scene3(t) {
  const lt = t - 9.82, T = tw(lt);
  let inflate = 0; PUMPS.forEach(p0 => inflate += eo(inv(p0 + .05, p0 + .3, lt)));
  const infl = inflate / 4;
  CAM = { x: lerp(0, 20, lt / 2.26), y: lerp(60, -40, eio(inv(0, 2.26, lt))), z: lerp(1.0, 1.08, lt / 2.26), r: 0 };
  const [sx, sy] = lt > 1.95 ? [noise1(lt * 40, 2) * 6, noise1(lt * 40, 5) * 6] : [0, 0];
  CAM.x += sx; CAM.y += sy;
  X.fillStyle = vgrad(0, H, [[0, '#1a2443'], [1, '#0b1022']]); X.fillRect(0, 0, W, H);
  // фон: всплывающие ₽ и стрелки
  layer(.3, () => { const r = rng(41); for (let i = 0; i < 26; i++) { const x = r() * W, sp = 40 + r() * 60; const y = (H + 100 - ((r() * H + lt * sp) % (H + 200))); txt(r() > .5 ? '₽' : '▲', x, y, 30 + r() * 40, `rgba(120,160,255,${.08 + .1 * r()})`, { font: 'RubikBlack' }); } }, 3);
  // пол и луч прожектора
  layer(.8, () => {
    X.fillStyle = '#141b33'; X.fillRect(-200, 880, W + 400, 400);
    X.save(); X.globalCompositeOperation = 'lighter';
    const g = X.createLinearGradient(0, -200, 0, 950); g.addColorStop(0, 'rgba(170,200,255,.0)'); g.addColorStop(.3, 'rgba(170,200,255,.10)'); g.addColorStop(1, 'rgba(170,200,255,.16)');
    X.fillStyle = g; X.beginPath(); X.moveTo(860, -200); X.lineTo(1060, -200); X.lineTo(1300, 950); X.lineTo(620, 950); X.closePath(); X.fill();
    X.fillStyle = 'rgba(170,200,255,.12)'; ell(960, 950, 360, 50); X.fill(); X.restore();
  });
  layer(1, () => {
    // насос справа + гигантская рука
    let stroke = 0; PUMPS.forEach(p0 => { const d = lt - p0; if (d > 0 && d < .45) stroke = Math.max(stroke, Math.sin(clamp(d / .45) * Math.PI)); });
    const hy = 520 + stroke * 170;
    rr(1450, 640, 90, 300, 16); fs('#c9cfd8', 7); rr(1440, 930, 110, 26, 8); fs('#8a93a0', 6);
    line([1495, hy, 1495, 650], 12); rr(1400, hy - 22, 190, 34, 14); fs('#e2553e', 6);
    // рука из-за кадра
    X.save(); X.translate(1495, hy - 30); X.rotate(-.5);
    rr(-50, -60, 100, 80, 34); fs('#F0C9A0', 6); rr(-62, -700, 124, 640, 30); fs('#3c4a63', 7); line([-62, -100, 62, -100], 6);
    X.restore();
    // шланг к шару
    const R = 140 + infl * 140 + wob(lt - PUMPS[Math.min(3, Math.floor(lt / .54))] - .3, 4, 5) * 14;
    const bx = 900, by = 470 - infl * 90;
    const neckY = by + R * 1.05;
    X.beginPath(); X.moveTo(1495, 930); X.bezierCurveTo(1300, 990, 1100, 900, bx + 10, neckY + 40); X.lineWidth = 18; X.strokeStyle = INK; X.stroke(); X.lineWidth = 8; X.strokeStyle = '#4b5568'; X.stroke();
    // шар
    const sqz = 1 + wob(lt - .3, 3, 4) * .03;
    glow(bx, by, R * 1.6, [255, 110, 70], .3 + infl * .25);
    X.save(); X.translate(bx, by); X.scale(1 / sqz, sqz);
    X.beginPath(); X.moveTo(0, -R * 1.08); X.bezierCurveTo(R * 1.05, -R * 1.08, R * 1.1, R * .6, 0, R * 1.02); X.bezierCurveTo(-R * 1.1, R * .6, -R * 1.05, -R * 1.08, 0, -R * 1.08); X.closePath();
    fs('#FF5E45', 7);
    X.save(); X.clip(); X.fillStyle = 'rgba(160,30,40,.35)'; ell(R * .45, R * .3, R * .8, R * 1.1, -.4); X.fill(); X.restore();
    X.fillStyle = 'rgba(255,255,255,.55)'; ell(-R * .45, -R * .5, R * .16, R * .3, .5); X.fill();
    txt('₽', 0, -R * .05, R * .9, 'rgba(255,214,190,.85)', { font: 'RubikBlack' });
    X.restore();
    X.beginPath(); X.moveTo(bx - 14, neckY - 4); X.lineTo(bx + 14, neckY - 4); X.lineTo(bx + 20, neckY + 18); X.lineTo(bx - 20, neckY + 18); X.closePath(); fs('#E0473A', 5);
    // Тоша висит на горловине, ноги болтаются
    const lift = infl * 170;
    const dang = Math.sin(T * 7) * .35 * infl;
    drawTosha({
      x: bx + 6 + Math.sin(T * 3) * 6 * infl, y: neckY + 440, s: .95, t: T,
      expr: infl > .55 ? 'shock' : 'worry', look: [0, -1], armL: 3.05, elbowL: 0, armR: 3.05, elbowR: 0,
      legL: dang - .2, legR: -dang + .2, curl: .6, wind: -.4, sweat: eback(inv(.9, 1.15, T)), rim: { c: [170, 200, 255], a: .35, dx: 0, dy: -1 },
    });
    // контактная тень на полу (уменьшается, когда поднимается)
    X.fillStyle = `rgba(0,0,0,${.35 - infl * .2})`; ell(bx + 10, 940, 120 - infl * 40, 14); X.fill();
  });
  CAM = { x: 0, y: 0, z: 1, r: 0 };
  post(t, .65, .05);
  txt('ЭТО И ЕСТЬ ИНФЛЯЦИЯ?', W / 2, 95, 86, '#fff', { sc: eback(inv(.05, .35, lt)), lw: 12, rot: -.02 });
}

// ======================================================================
// СЦЕНЫ 4–5 — один офис: бирюзовая радость → красный облом (12.08 – 20.0)
// ======================================================================
function office(T, red) {
  X.fillStyle = vgrad(0, H, red ? [[0, '#3a2030'], [1, '#1d0f18']] : [[0, '#d8ece6'], [1, '#bcd8cf']]); X.fillRect(0, 0, W, H);
  layer(.3, () => {
    for (let i = 0; i < 3; i++) {
      const x = 140 + i * 600; rr(x, 90, 480, 420, 8); fs(red ? '#1f1830' : '#a9d3e8', 8);
      X.save(); rr(x, 90, 480, 420, 8); X.clip(); const r = rng(50 + i); let bx = x - 20; while (bx < x + 480) { const bw = 50 + r() * 60, bh = 120 + r() * 220; X.fillStyle = red ? '#2b2140' : '#8fbad1'; X.fillRect(bx, 510 - bh, bw, bh); bx += bw + 6; } X.restore();
      line([x + 240, 90, x + 240, 510], 8); rr(x, 90, 480, 420, 8); fs(null, 8);
    }
  }, 2);
  // доска с графиком
  layer(.55, () => {
    rr(760, 150, 400, 260, 10); fs(red ? '#2a2236' : '#f7fbf9', 7);
    X.beginPath(); const pts = red ? [0, 40, 60, 60, 120, 50, 180, 110, 240, 150, 300, 200, 360, 215] : [0, 200, 60, 180, 120, 160, 180, 120, 240, 110, 300, 60, 360, 40];
    X.moveTo(780 + pts[0], 170 + pts[1]); for (let i = 2; i < pts.length; i += 2) X.lineTo(780 + pts[i], 170 + pts[i + 1]);
    X.lineWidth = 9; X.strokeStyle = red ? '#ff4d5a' : '#2bb673'; X.stroke();
    if (red) glow(1100, 380, 180, [255, 60, 80], .35);
  });
  // задний ряд коллег
  layer(.7, () => {
    const cols = ['#c0864f', '#6a7fb5', '#9b6aa8', '#5c9c86', '#c4a246', '#b5605a'];
    for (let i = 0; i < 6; i++) {
      const x = 120 + i * 330 + (i % 2) * 40; const bob = Math.abs(Math.sin(T * 6 + i)) * (red ? 0 : 18);
      extra(x, 880 - bob, .9, { body: cols[i], hair: ['#2b2b2b', '#6b3b20', '#d9b36a'][i % 3], expr: red ? (i === 4 ? 'neutral' : 'sleepy') : 'happy', armL: red ? .3 : 2.6 + Math.sin(T * 12 + i) * .2, armR: red ? -.3 : -2.6 + 5.2 + Math.sin(T * 12 + i) * .2, glasses: i === 2, bald: i === 5, t: T });
      rr(x - 130, 800, 260, 26, 6); fs(red ? '#3b2a33' : '#a8835c', 5);
      rr(x - 70, 700, 120, 90, 8); fs('#2b3140', 5); rr(x - 60, 710, 100, 70, 4); X.fillStyle = red ? '#5a1f2a' : '#2f6b5a'; X.fill();
      line([x - 55, 760, x - 30, red ? 770 : 745, x - 5, red ? 765 : 750, x + 30, red ? 778 : 725], 4, red ? '#ff5a6a' : '#6dffb0');
    }
  }, 3);
}
function scene4(t) {
  const lt = t - 12.08, T = tw(lt);
  const push = eio(inv(0, 2, lt));
  CAM = { x: lerp(-20, 30, push), y: lerp(30, -10, push), z: lerp(1.02, 1.14, push), r: lerp(.015, -.01, push) };
  office(T, false);
  layer(1, () => {
    // начальник с конвертом слева
    extra(470, 1000, 1.25, { body: '#2d3446', tie: '#e2553e', bald: true, expr: 'happy', armL: .3 + Math.abs(Math.sin(T * 10)) * .5, armR: -1.4 + Math.abs(Math.sin(T * 10)) * .5, t: T });
    // стол
    rr(700, 820, 760, 40, 8); fs('#8b5e3c', 6); X.fillStyle = '#6b452c'; X.fillRect(720, 860, 720, 260); line([720, 860, 720, 1100], 6); line([1440, 860, 1440, 1100], 6);
    // Тоша запрыгивает на стол
    const jump = lt < .25 ? 0 : Math.max(0, Math.sin(clamp((lt - .25) / .5) * Math.PI)) * 120;
    const onDesk = eo(inv(.25, .6, lt));
    const land = lt > .75 ? wob(lt - .75, 3, 6) : 0;
    drawTosha({
      x: 1060, y: lerp(1060, 820, onDesk) - jump, s: 1, t: T, expr: 'happy', look: [0, -.5],
      armL: 2.9, elbowL: .2, armR: lerp(.4, 3.0, onDesk), elbowR: -.1, legL: jump > 10 ? .5 : 0, legR: jump > 10 ? -.5 : 0,
      sq: 1 - land * .15 + (jump > 10 ? .08 : 0), curl: 1, wind: .6, blush: 1,
      handItemR: (hx, hy) => { X.save(); X.translate(hx, hy - 50); X.rotate(.1); rr(-70, -45, 140, 90, 8); fs('#fff8e1', 6); line([-70, -45, 0, 5, 70, -45], 5); txt('+5%', 0, 24, 40, '#2f8a5a', { font: 'RubikBlack' }); X.restore(); },
      rim: { c: [190, 255, 220], a: .3, dx: -.7, dy: -.4 },
    });
  });
  // конфетти (на каждом кадре — это «камера/частицы»)
  const cols = ['#ff7a2f', '#2bb673', '#ffd34d', '#5ab2ff', '#ff5e8a', '#fff'];
  layer(1.1, () => { confetti(lt, .3, 7, 300, 1000, 70, 1.2, 1500, cols); confetti(lt, .35, 9, 1650, 1000, 70, 1.2, 1500, cols); confetti(lt, .9, 11, 960, -60, 50, 3, 300, cols); });
  grade('#d9fff0', 'multiply', 1); glow(1060, 420, 700, [120, 255, 190], .12);
  CAM = { x: 0, y: 0, z: 1, r: 0 };
  post(t, .4, .045);
  // баннер на «подняли»
  const bk = eback(inv(.84, 1.12, lt));
  if (bk > 0) { X.save(); X.translate(1440, 300); X.rotate(-.04); X.scale(bk, bk); rr(-330, -70, 660, 140, 16); fs('#2bb673', 7); txt('+5% К ЗАРПЛАТЕ!', 0, 4, 66, '#fff'); X.restore(); }
  tag('ПЯТНИЦА', 230, 980, '#2bb673', 0, lt);
}
function calc(x, y, T, lt) {
  // калькулятор — ключевой источник света в красной сцене
  X.save(); X.translate(x, y); X.rotate(-.06);
  rr(-230, -300, 460, 600, 40); fs('#2a2833', 8);
  rr(-190, -260, 380, 150, 16); fs('#1a0d10', 6);
  let disp = ''; if (lt > .02) disp = '−8'; if (lt > 1.58) disp = '−8+5'; if (lt > 2.52) disp = '=…'; if (lt > 4.5) disp = '−3%';
  const flash = lt > 4.5 ? Math.exp(-(lt - 4.5) * 3) : 0;
  txt(disp, 160, -185, 92, `rgb(255,${Math.round(110 + flash * 120)},${Math.round(90 + flash * 120)})`, { font: 'RubikBlack', align: 'right', glowC: 'rgba(255,70,60,.9)' });
  const presses = [[.02, 0], [1.58, 5], [2.52, 11], [4.5, 2]];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const id = r * 4 + c; let dn = 0; presses.forEach(([p0, k]) => { if (k === id && lt > p0 && lt < p0 + .2) dn = 1; });
    rr(-190 + c * 98, -70 + r * 115 + dn * 8, 82, 92 - dn * 8, 16); fs(id === 11 ? '#e2553e' : '#4a4756', 6);
    txt(['7', '8', '9', '−', '4', '5', '6', '+', '1', '2', '3', '='][id], -149 + c * 98, -24 + r * 115 + dn * 6, 44, '#f3efe6', { font: 'RubikBlack' });
  }
  X.restore();
  glow(x, y - 190, 520, [255, 60, 50], .38 + flash * .4);
}
function scene5(t) {
  const lt = t - 14.08, T = tw(lt);
  const push = eio(inv(0, 4.4, lt)), punch = eo(inv(4.5, 4.7, lt));
  const [sx, sy] = shake(t, 18.58, 16);
  CAM = { x: lerp(0, 60, push) + punch * 40 + sx, y: lerp(0, 40, push) + punch * 20 + sy, z: lerp(1.0, 1.15, push) + punch * .07, r: lerp(-.01, .01, push) };
  office(T, true);
  layer(1, () => {
    // хлопающий коллега на «Поздравляем»
    const clap = lt > 2.52 && lt < 4.2 ? Math.abs(Math.sin((lt - 2.52) * 7)) : 0;
    extra(380, 1000, 1.2, { body: '#5c4a6e', hair: '#6b3b20', expr: 'sleepy', armL: 1.6 - clap * .4, armR: -1.6 + 3.2 + clap * .4, t: T });
    // Тоша сидит, сник
    const flop = lt > 4.0 ? wob(lt - 4.0, 3, 6) : 0;
    const twitch = lt > 4.7 && Math.floor(lt * 12) % 7 === 0;
    drawTosha({
      x: 900, y: 1060 + 30 * eo(inv(0, .6, lt)), s: 1.05, t: T, expr: lt > 4.55 ? 'sad' : 'deadpan', look: twitch ? [.3, 0] : [.6, .1],
      armL: .35, elbowL: .2, armR: .9, elbowR: 1.1, tilt: -.05 - flop * .05, sq: 1 - flop * .06, headTilt: -.08,
      curl: lt > 5.0 ? -clamp((lt - 5.0) * 2) : 0, sweat: eback(inv(1.7, 1.95, T)), legs: false, rim: { c: [255, 70, 60], a: .5, dx: .8, dy: -.3 },
      handItemR: (hx, hy) => { X.save(); X.translate(hx + 20, hy + 10); X.rotate(1.3); rr(-60, -38, 120, 76, 8); fs('#e9dcc0', 5); line([-60, -38, 0, 0, 60, -38], 4); X.restore(); },
    });
    // сдувшийся ₽-шарик плюхается на голову (отсылка к сцене 3)
    const fall = inv(3.0, 4.0, lt);
    if (lt > 3.0) {
      const yy = lerp(-150, 1060 + 30 - 428 * 1.05 - 150, eio(fall)) + Math.sin(lt * 5) * 12 * (1 - fall);
      const xx = 900 + Math.sin(lt * 3) * 60 * (1 - fall);
      X.save(); X.translate(xx, yy + (lt > 4 ? flop * 10 : 0)); X.rotate(Math.sin(lt * 4) * .4 * (1 - fall) + .2);
      X.beginPath(); X.moveTo(-70, 0); X.bezierCurveTo(-60, -40, 40, -50, 70, -10); X.bezierCurveTo(80, 20, -40, 30, -70, 0); fs('#c9473a', 6);
      X.beginPath(); X.moveTo(70, -10); X.lineTo(92, -4); X.lineTo(86, 12); X.closePath(); fs('#a83a30', 5);
      txt('₽', -6, -8, 30, 'rgba(255,200,180,.7)', { font: 'RubikBlack', rot: -.2 });
      X.restore();
    }
    // стол
    rr(500, 860, 1100, 44, 8); fs('#4a2c22', 6); X.fillStyle = '#331d17'; X.fillRect(520, 904, 1060, 220);
    // одинокое конфетти (отсылка к сцене 4)
    const cf = (lt * 60) % 900; X.save(); X.translate(1180 + Math.sin(lt * 2) * 40, -40 + cf); X.rotate(lt * 3); X.scale(1, Math.cos(lt * 6)); X.fillStyle = '#ffd34d'; X.fillRect(-9, -5, 18, 10); X.restore();
  });
  layer(1.12, () => calc(1460, 640, T, lt));
  grade('#ff8c8c', 'multiply', .55);
  CAM = { x: 0, y: 0, z: 1, r: 0 };
  post(t, .7, .055);
  tag('ПОНЕДЕЛЬНИК', 270, 980, '#d23b3b', 0, lt);
  // штамп −3% на «три»
  const st = lt - 4.5;
  if (st > 0) { const k = st < .12 ? lerp(2.6, 1, eo(st / .12)) : 1 + wob(st - .12, 4, 8) * .06; X.save(); X.translate(400, 300); X.rotate(-.18); X.scale(k, k); X.globalAlpha = clamp(st / .06); rr(-230, -95, 460, 190, 20); X.lineWidth = 14; X.strokeStyle = '#ff4d4d'; X.stroke(); txt('−3%', 0, 6, 150, '#ff4d4d', { font: 'RubikBlack', glowC: 'rgba(255,60,60,.7)' }); X.restore(); }
}

// ======================================================================
// ТАЙМЛАЙН
// ======================================================================
const CUTS = [0, 4.98, 9.82, 12.08, 14.08, DUR];
const SCENES = [scene1, scene2, scene3, scene4, scene5];
function renderAt(t) {
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.filter = 'none';
  let i = 0; while (i < SCENES.length - 1 && t >= CUTS[i + 1]) i++;
  X.save(); SCENES[i](t); X.restore();
}
// motion blur: усреднение подкадров внутри затвора 180°
const ACC = document.createElement('canvas'); ACC.width = W; ACC.height = H; const AX = ACC.getContext('2d');
function renderFrame(i, sub = 1) {
  const t0 = i / FPS;
  if (sub <= 1) { renderAt(t0); return; }
  AX.clearRect(0, 0, W, H);
  for (let k = 0; k < sub; k++) {
    let t = t0 + ((k + .5) / sub) * .5 / FPS;
    // не размываем через склейку
    for (const c of CUTS) if (t0 < c && t >= c) t = c - 1e-4;
    renderAt(t); AX.globalAlpha = 1 / (k + 1); AX.drawImage(cv, 0, 0);
  }
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.drawImage(ACC, 0, 0);
}
window.renderAt = renderAt; window.renderFrame = renderFrame; window.DUR = DUR; window.FPS = FPS;
window.ready = document.fonts.ready.then(() => Promise.all(['70px Pangolin', '70px RubikBlack'].map(f => document.fonts.load(f, 'АБВ ₽ 123'))));
// живой просмотр в браузере
if (!/render/.test(location.search)) {
  const t0 = performance.now();
  window.ready.then(() => { const loop = () => { const t = ((performance.now() - t0) / 1000) % DUR; renderAt(t); document.getElementById('ui').textContent = t.toFixed(2) + ' s'; requestAnimationFrame(loop); }; loop(); });
}

// ---------- модельный лист героя (?sheet) ----------
function drawSheet() {
  X.setTransform(1, 0, 0, 1, 0, 0);
  X.fillStyle = '#f4efe4'; X.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 40) line([0, y, W, y], 1, 'rgba(0,0,0,.05)');
  txt('ТОША — модельный лист v2', 60, 64, 68, INK, { align: 'left' });
  txt('голова-«кубик» · крестовой пластырь · глаза-овалы с бликом · бирюзовое худи · длинный оранжевый шарф', 62, 120, 30, '#555', { align: 'left' });
  const poses = [
    ['спокойный', { expr: 'neutral' }],
    ['доволен', { expr: 'smug', armL: 1.75, elbowL: 1.5, armR: 1.75, elbowR: 1.5 }],
    ['счастлив', { expr: 'happy', armL: 2.9, elbowL: .2, armR: 2.9, elbowR: .2, blush: 1 }],
    ['шок', { expr: 'shock', armL: 2.6, elbowL: .5, armR: 2.6, elbowR: .5, sweat: 1 }],
    ['тревога', { expr: 'worry', armL: 2.35, elbowL: 1.55, armR: 2.35, elbowR: 1.55, sweat: 1 }],
    ['«ну класс»', { expr: 'deadpan', armL: .2, armR: .2 }],
  ];
  poses.forEach(([name, o], i) => { const x = 140 + i * 205; X.fillStyle = 'rgba(0,0,0,.12)'; ell(x, 905, 80, 12); X.fill(); drawTosha(Object.assign({ x, y: 900, s: .56, t: 1.3 }, o)); txt(name, x, 960, 30, INK); });
  // время на герое
  line([1330, 180, 1330, 1000], 3, 'rgba(0,0,0,.2)');
  txt('время на герое', 1610, 210, 40, INK);
  [['сейчас', 0, 'neutral'], ['спустя годы', .45, 'deadpan'], ['в конце', .9, 'sad']].forEach(([n, ag, e], i) => { const x = 1430 + i * 185; X.fillStyle = 'rgba(0,0,0,.12)'; ell(x, 905, 70, 10); X.fill(); drawTosha({ x, y: 900, s: .5, t: 1.3, expr: e, age: ag, armL: .15, armR: .15, wind: i * .2 }); txt(n, x, 960, 28, INK); });
  const pal = [['кожа', TOSHA.skin], ['худи', TOSHA.hood], ['шарф', TOSHA.scarf], ['пластырь', '#f6c9a8'], ['контур', INK]];
  pal.forEach(([n, c], i) => { rr(1340 + i * 112, 30, 90, 60, 12); fs(c, 4); txt(n, 1385 + i * 112, 112, 22, '#444'); });
  txt('принцип: простой герой с толстым контуром 7px — детальный мир тонкой линией', W - 60, 1040, 28, '#666', { align: 'right' });
}
window.drawSheet = drawSheet;
