// Пейзаж «за окном поезда» v6: слои с параллаксом в экранных координатах, 4 сезона + ночь + тоннель.
// scape(x, rect, season, scroll, t, o) — рисует внутри прямоугольника (клип делает вызывающий или o.clip).
export const OL = '#3a2f6b';
export const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export function shadeC(hex, k) { const n = parseInt(hex.slice(1), 16); let c = [n >> 16, (n >> 8) & 255, n & 255]; c = c.map(v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)))); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); }
export const PAL = {
  spring: { sky: ['#8fd0ff', '#eaf8ff'], mtn: '#b3b6f2', snow: '#ffffff', hill1: '#b5ea8f', hill2: '#93df6c', ground: '#86d965', fields: ['#a6ea72', '#ffe58a', '#c9b8f5', '#8ee26a'], trees: ['#7cd65e', '#5cc94f', '#ffb3cf', '#ffc7dc'], pine: '#3fae6a', p: 'petal' },
  summer: { sky: ['#4fb0ff', '#cdefff'], mtn: '#a7a9ee', snow: '#ffffff', hill1: '#8fe06a', hill2: '#5fd34e', ground: '#5fd34e', fields: ['#ffd95e', '#6fd257', '#c4b2f2', '#a6ea72'], trees: ['#3fbf4f', '#5ccf4e', '#47bf55', '#2fae4a'], pine: '#2f9e62' },
  autumn: { sky: ['#ffb98a', '#ffe9d0'], mtn: '#d6a7d8', snow: '#fff4f0', hill1: '#f2c16a', hill2: '#e9a64e', ground: '#e8b05a', fields: ['#f6d06a', '#e28f4a', '#d9b46e', '#f3a34e'], trees: ['#ff8c3a', '#e8552f', '#ffc23a', '#f4743a'], pine: '#2f8a62', p: 'leaf' },
  winter: { sky: ['#b9c8ea', '#eef3fb'], mtn: '#d9def5', snow: '#ffffff', hill1: '#f4f7ff', hill2: '#e6ecfb', ground: '#f6f8ff', fields: ['#eef2fd', '#e2e8f8', '#f4f7ff', '#e8edfb'], trees: ['bare', 'bare', 'bare', 'bare'], pine: '#2f7a62', p: 'snow' },
  night: { sky: ['#141743', '#3a3f8a'], mtn: '#3f428a', snow: '#c9ccf0', hill1: '#2f5a6a', hill2: '#244d58', ground: '#21434c', fields: ['#284e57', '#2c5560', '#30475f', '#25505a'], trees: ['#1f5a4a', '#24604f', '#1d5246', '#2a6a54'], pine: '#173f3a', p: 'star' },
};
function treeRound(x, s, c) { const r = s * .32, ty = -s + r;
  x.fillStyle = '#8a5a3c'; x.strokeStyle = OL; x.lineWidth = 2.2; x.beginPath(); x.rect(-s * .05, ty, s * .1, s - r * .8); x.fill(); x.stroke();
  if (c === 'bare') { x.strokeStyle = '#6b4a3a'; x.lineWidth = 3; x.lineCap = 'round'; for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(0, ty + r * .6); x.quadraticCurveTo(i * r * .3, ty, i * r * .7, ty - r * .6 - Math.abs(i) * 2); x.stroke(); } x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(0, ty - r * .2, r * .5, r * .12, 0, 0, 7); x.fill(); return; }
  const P = new Path2D(); [[-.55, .25, .7], [.5, .2, .72], [0, -.25, .85], [-.1, .45, .6]].forEach(([a, b, k]) => P.ellipse(a * r, ty + b * r, r * k, r * k * .95, 0, 0, 7));
  x.lineWidth = 4.5; x.strokeStyle = OL; x.stroke(P); x.fillStyle = c; x.fill(P);
  x.save(); x.clip(P); x.fillStyle = shadeC(c, -.16); x.beginPath(); x.ellipse(-r * .5, ty + r * .9, r * 1.3, r * .6, 0, 0, 7); x.fill(); x.fillStyle = shadeC(c, .2); x.beginPath(); x.ellipse(r * .25, ty - r * .55, r * .35, r * .2, -.4, 0, 7); x.fill(); x.restore(); }
function treeCypress(x, s, c) { if (c === 'bare') c = '#2f7a62'; x.fillStyle = '#8a5a3c'; x.strokeStyle = OL; x.lineWidth = 2.2; x.beginPath(); x.rect(-s * .03, -s * .2, s * .06, s * .2); x.fill(); x.stroke();
  const P = new Path2D(); P.ellipse(0, -s * .58, s * .14, s * .42, 0, 0, 7); x.fillStyle = c; x.fill(P); x.save(); x.clip(P); x.fillStyle = shadeC(c, -.15); x.fillRect(-s * .2, -s, s * .12, s); x.restore(); x.stroke(P); }
function treePine(x, s, c, snow) { x.fillStyle = '#8a5a3c'; x.strokeStyle = OL; x.lineWidth = 2.2; x.beginPath(); x.rect(-s * .04, -s * .16, s * .08, s * .16); x.fill(); x.stroke();
  for (let i = 0; i < 3; i++) { const y0 = -s * (.12 + i * .26), w = s * (.3 - i * .07); const P = new Path2D(); P.moveTo(-w, y0); P.lineTo(0, y0 - s * .42); P.lineTo(w, y0); P.closePath(); x.fillStyle = i % 2 ? shadeC(c, .08) : c; x.fill(P); x.stroke(P);
    if (snow) { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(-w * .4, y0 - s * .25); x.lineTo(0, y0 - s * .42); x.lineTo(w * .4, y0 - s * .25); x.closePath(); x.fill(); } } }
function house(x, s, wall, roof, lit) { const w = s, h = s * .7; x.strokeStyle = OL; x.lineWidth = 2;
  x.fillStyle = wall; x.beginPath(); x.rect(-w / 2, -h, w, h); x.fill(); x.stroke(); x.fillStyle = roof; x.beginPath(); x.moveTo(-w * .62, -h); x.lineTo(0, -h * 1.7); x.lineTo(w * .62, -h); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = lit ? '#ffd86a' : '#7fd0ff'; for (const sg of [-1, 1]) { x.beginPath(); x.rect(sg * w * .22 - w * .1, -h * .72, w * .2, h * .28); x.fill(); x.stroke(); } }
function castle(x, s) { x.save(); x.scale(s / 20, s / 20); x.strokeStyle = OL; x.lineWidth = 2 * 20 / s;
  const wall = '#ff9fc4', roof = '#8a6fe0'; x.fillStyle = '#f27fae'; x.beginPath(); x.rect(-9, -5, 18, 5); x.fill(); x.stroke(); x.fillStyle = wall; x.beginPath(); x.rect(-7, -7.5, 14, 3); x.fill(); x.stroke();
  x.fillStyle = wall; x.beginPath(); x.rect(-1.6, -11.5, 3.2, 4.2); x.fill(); x.stroke(); x.fillStyle = roof; x.beginPath(); x.ellipse(0, -11.5, 1.9, 1.9, 0, Math.PI, 0); x.closePath(); x.fill(); x.stroke();
  for (const sx of [-10, 10]) { x.fillStyle = '#fff3ea'; x.beginPath(); x.rect(sx - 1.3, -7, 2.6, 7); x.fill(); x.stroke(); x.fillStyle = '#ff6a6a'; x.beginPath(); x.moveTo(sx - 1.6, -7); x.lineTo(sx, -10); x.lineTo(sx + 1.6, -7); x.closePath(); x.fill(); x.stroke(); }
  x.restore(); }
function cloud(x, w, col = '#ffffff') { const P = new Path2D(); [[-.35, 0, .3], [0, -.12, .4], [.35, 0, .3], [.1, .08, .3]].forEach(([a, b, r]) => P.ellipse(a * w, b * w, r * w, r * w * .7, 0, 0, 7));
  x.strokeStyle = 'rgba(90,100,170,.45)'; x.lineWidth = 4; x.stroke(P); x.fillStyle = col; x.fill(P); }
// повторяющийся слой: элементы с шагом step, сдвиг off (пиксели)
function rowLayer(x, L, Wd, off, step, seed, draw) { const i0 = Math.floor((off - 200) / step), i1 = Math.ceil((off + Wd + 200) / step);
  for (let i = i0; i <= i1; i++) { const X = L + i * step - off + rnd(i * 7 + seed) * step * .6; draw(X, i); } }
function ridge(x, L, Wd, B, y, amp, col, off, f, line = true) { x.fillStyle = col; x.beginPath(); x.moveTo(L - 10, B); for (let i = 0; i <= 48; i++) { const X = L - 10 + i / 48 * (Wd + 20); x.lineTo(X, y - amp * f((X + off) / 180)); } x.lineTo(L + Wd + 10, B); x.closePath(); x.fill(); if (line) { x.strokeStyle = shadeC(col, -.25); x.lineWidth = 2.5; x.stroke(); } }
// главный пейзаж. r = [L,T,Wd,Hd]; scroll — пиксели «пройденного пути» ближнего слоя; t — время (частицы)
export function scape(x, r, season, scroll, t, o = {}) {
  const [L, T, Wd, Hd] = r, B = T + Hd, P = PAL[season] || PAL.summer, S = Hd / 460; // S — масштаб от высоты окна
  if (season === 'tunnel') { x.fillStyle = '#0b0a18'; x.fillRect(L, T, Wd, Hd); const step = Wd * .6, off = scroll * 1.2;
    for (let i = Math.floor(off / step) - 1; i < (off + Wd) / step + 1; i++) { const X = L + i * step - off; const G = x.createRadialGradient(X, T + Hd * .3, 0, X, T + Hd * .3, Hd * .5); G.addColorStop(0, 'rgba(255,190,90,.55)'); G.addColorStop(1, 'rgba(255,190,90,0)'); x.fillStyle = G; x.fillRect(X - Hd, T, Hd * 2, Hd);
      x.fillStyle = '#ffd38a'; x.fillRect(X - 30 * S, T + Hd * .28, 60 * S, 10 * S); }
    x.fillStyle = 'rgba(40,36,70,.9)'; for (let i = Math.floor(scroll * 1.6 / 90) - 1; i < (scroll * 1.6 + Wd) / 90 + 1; i++) { const X = L + i * 90 - scroll * 1.6; x.fillRect(X, T, 8, Hd); } return; }
  const G = x.createLinearGradient(0, T, 0, B); G.addColorStop(0, P.sky[0]); G.addColorStop(.7, P.sky[1]); G.addColorStop(1, P.sky[1]); x.fillStyle = G; x.fillRect(L, T, Wd, Hd);
  if (season === 'night') { for (let i = 0; i < 90; i++) { const X = L + rnd(i) * Wd, Y = T + rnd(i + 40) * Hd * .55, tw = .5 + .5 * Math.sin(t * 3 + i); x.fillStyle = `rgba(255,255,230,${.4 + .6 * tw})`; x.beginPath(); x.arc(X, Y, (1.2 + rnd(i + 3) * 2) * S, 0, 7); x.fill(); }
    x.fillStyle = '#fff6cf'; x.beginPath(); x.arc(L + Wd * .78, T + Hd * .2, 36 * S, 0, 7); x.fill(); x.fillStyle = P.sky[0]; x.beginPath(); x.arc(L + Wd * .78 + 14 * S, T + Hd * .2 - 8 * S, 32 * S, 0, 7); x.fill(); }
  else if (!o.storm) { x.fillStyle = season === 'autumn' ? '#ffe6a0' : '#fff7c8'; x.beginPath(); x.arc(L + Wd * .82, T + Hd * .16, 34 * S, 0, 7); x.fill(); }
  if (o.storm) { x.fillStyle = 'rgba(90,96,140,.55)'; x.fillRect(L, T, Wd, Hd); }
  // облака
  if (season !== 'night') for (let i = 0; i < 6; i++) { const X = L + ((rnd(i) * Wd * 1.4 - scroll * .03 - t * 8 * (1 + rnd(i + 1))) % (Wd * 1.4) + Wd * 1.4) % (Wd * 1.4) - Wd * .2; x.save(); x.translate(X, T + Hd * (.08 + rnd(i + 5) * .2)); cloud(x, (60 + rnd(i + 2) * 60) * S, o.storm ? '#c9cde6' : '#ffffff'); x.restore(); }
  // горы
  const mOff = scroll * .02;
  ridge(x, L, Wd, B, T + Hd * .62, Hd * .34, P.mtn, mOff, u => Math.abs(Math.sin(u * .9) * Math.cos(u * .37)) * .9 + .1);
  x.save(); x.beginPath(); x.rect(L, T, Wd, Hd * .43); x.clip(); ridge(x, L, Wd, B, T + Hd * .62, Hd * .34, P.snow, mOff, u => Math.abs(Math.sin(u * .9) * Math.cos(u * .37)) * .9 + .1, false); x.restore();
  ridge(x, L, Wd, B, T + Hd * .62, Hd * .34, 'rgba(0,0,0,0)', mOff, u => Math.abs(Math.sin(u * .9) * Math.cos(u * .37)) * .9 + .1);
  // замок / домики далеко
  rowLayer(x, L, Wd, scroll * .08, 1400 * S, 3, (X, i) => { x.save(); x.translate(X, T + Hd * .63); if (i % 3 === 0) castle(x, 110 * S); else house(x, 34 * S, season === 'winter' ? '#e9eefc' : '#ffd7e6', '#e0565b', season === 'night'); x.restore(); });
  ridge(x, L, Wd, B, T + Hd * .68, Hd * .08, P.hill1, scroll * .1, u => Math.sin(u * .7) * .5 + .5);
  // поля-полосы
  const fy = T + Hd * .7; P.fields.forEach((c, i) => { x.fillStyle = c; x.fillRect(L, fy + i * Hd * .035, Wd, Hd * .035 + 1); });
  ridge(x, L, Wd, B, T + Hd * .78, Hd * .05, P.hill2, scroll * .25, u => Math.sin(u * 1.1) * .5 + .5);
  // средние деревья
  rowLayer(x, L, Wd, scroll * .35, 120 * S, 11, (X, i) => { x.save(); x.translate(X, T + Hd * .8); const s = (60 + rnd(i) * 30) * S, k = rnd(i + 9), c = P.trees[i % 4];
    if (k < .55) treeRound(x, s, c); else if (k < .8) treeCypress(x, s * 1.2, c); else treePine(x, s, P.pine, season === 'winter'); x.restore(); });
  x.fillStyle = P.ground; x.fillRect(L, T + Hd * .8, Wd, Hd * .2 + 2);
  // забор / столбы
  rowLayer(x, L, Wd, scroll * .7, 80 * S, 21, (X) => { x.fillStyle = season === 'night' ? '#8b8fb8' : '#fff6e6'; x.strokeStyle = OL; x.lineWidth = 2; x.beginPath(); x.rect(X - 4 * S, T + Hd * .86, 8 * S, 26 * S); x.fill(); x.stroke(); });
  x.fillStyle = season === 'night' ? '#8b8fb8' : '#fff6e6'; x.fillRect(L, T + Hd * .875, Wd, 5 * S);
  // ближние кусты/деревья — самые быстрые (с размытием движения)
  if (!o.noNear) rowLayer(x, L, Wd, scroll * 1.6, 520 * S, 31, (X, i) => { x.save(); x.translate(X, B + 40 * S); const s = (200 + rnd(i) * 80) * S; if (rnd(i + 4) < .6) treeRound(x, s, P.trees[(i + 1) % 4]); else treePine(x, s, P.pine, season === 'winter'); x.restore(); });
  // частицы
  const pk = o.storm ? 'storm' : P.p;
  if (pk === 'snow' || pk === 'storm') { const n = pk === 'storm' ? 160 : 70; x.fillStyle = '#ffffff'; for (let i = 0; i < n; i++) { const sp = pk === 'storm' ? 3 : 1; const X = L + ((rnd(i) * Wd - (scroll * .5 + t * 120) * sp * (.5 + rnd(i + 2))) % Wd + Wd) % Wd, Y = T + ((rnd(i + 9) * Hd + t * 90 * (1 + rnd(i + 4))) % Hd);
    x.globalAlpha = .85; x.beginPath(); x.arc(X, Y, (2 + rnd(i + 7) * 3) * S, 0, 7); x.fill(); } x.globalAlpha = 1; }
  if (pk === 'leaf' || pk === 'petal') { for (let i = 0; i < 26; i++) { const X = L + ((rnd(i) * Wd - t * 160 * (.5 + rnd(i + 2))) % Wd + Wd) % Wd, Y = T + ((rnd(i + 9) * Hd + t * 70 * (1 + rnd(i + 4))) % Hd);
    x.save(); x.translate(X, Y); x.rotate(t * 3 + i); x.fillStyle = pk === 'leaf' ? ['#ff8c3a', '#e8552f', '#ffc23a'][i % 3] : '#ffc7dc'; x.beginPath(); x.ellipse(0, 0, 7 * S, 3.5 * S, 0, 0, 7); x.fill(); x.restore(); } }
  if (o.rain) { x.strokeStyle = 'rgba(220,230,255,.55)'; x.lineWidth = 2; for (let i = 0; i < 90; i++) { const X = L + rnd(i) * Wd, Y = T + ((rnd(i + 5) * Hd + t * 900) % Hd); x.beginPath(); x.moveTo(X, Y); x.lineTo(X - 8, Y + 26); x.stroke(); } }
}
// встречный поезд-шторка (скрытая склейка сезонов, как в референсе): k 0..1 — положение
export function passingTrain(x, r, k) { const [L, T, Wd, Hd] = r, len = Wd * 2.2, X = L + Wd - k * (Wd + len);
  x.save(); x.beginPath(); x.rect(L, T, Wd, Hd); x.clip(); x.filter = 'blur(3px)';
  x.fillStyle = '#8f1f2e'; x.fillRect(X, T + Hd * .08, len, Hd * .95); x.fillStyle = '#f4e6c4'; x.fillRect(X, T + Hd * .12, len, Hd * .34);
  x.fillStyle = '#ffd98a'; for (let i = 0; i < 18; i++) x.fillRect(X + 40 + i * len / 18, T + Hd * .18, len / 18 - 60, Hd * .2);
  x.fillStyle = '#6d1622'; for (let i = 0; i < 6; i++) x.fillRect(X + i * len / 6, T + Hd * .08, 14, Hd); x.restore(); }
