// Плоские 2D-фоны v5 (стиль «вид из окна поезда»): яркая зелень, пастельные горы со снегом, розовый замок,
// деревья-леденцы/кипарисы/ёлки с контуром, облака. Всё рисуется Canvas2D в мировых координатах и проецируется
// той же камерой, что и персонажи → параллакс между слоями получается сам собой.
import * as THREE from './three.js';

const OL = '#3a2f6b';           // контур фона (мягче, чем у персонажей)
const v = new THREE.Vector3();
let x, cam, W, H, OX = 0, TT = 0;
const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function toV(p) { v.set(p[0] + OX, p[1], p[2]).applyMatrix4(cam.matrixWorldInverse); return [v.x, v.y, v.z]; }
function toS(q) { v.set(q[0], q[1], q[2]).applyMatrix4(cam.projectionMatrix); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
const NEAR = -.08;
function clip(Q) { const out = []; for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length], ia = a[2] < NEAR, ib = b[2] < NEAR;
  if (ia) out.push(a); if (ia !== ib) { const k = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, NEAR]); } } return out; }
function path(pts) { const Q = clip(pts.map(toV)); if (Q.length < 3) return null; const P = new Path2D(); Q.map(toS).forEach((s, i) => i ? P.lineTo(...s) : P.moveTo(...s)); P.closePath(); return P; }
function poly(pts, fill, line = OL, lw = 2.5) { const P = path(pts); if (!P) return null; if (fill) { x.fillStyle = fill; x.fill(P); } if (line) { x.strokeStyle = line; x.lineWidth = lw; x.lineJoin = 'round'; x.stroke(P); } return P; }
function seg(a, b, col, lw) { let A = toV(a), B = toV(b); if (A[2] >= NEAR && B[2] >= NEAR) return; if (A[2] >= NEAR || B[2] >= NEAR) { const k = (NEAR - A[2]) / (B[2] - A[2]), C = [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, NEAR]; if (A[2] >= NEAR) A = C; else B = C; }
  const s = toS(A), e = toS(B); x.strokeStyle = col; x.lineWidth = lw; x.lineCap = 'round'; x.beginPath(); x.moveTo(...s); x.lineTo(...e); x.stroke(); }
// billboard: точка в мире → экран + пикселей на метр
function bb(p) { const q = toV(p); if (q[2] > -.3) return null; const s = toS(q), k = H / (2 * Math.tan(cam.fov * Math.PI / 360) * -q[2]); return { s, k, d: -q[2] }; }
const quadXY = (x0, x1, y0, y1, z) => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
const quadXZ = (x0, x1, z0, z1, y = 0) => [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];
const quadZY = (z0, z1, y0, y1, X) => [[X, y0, z0], [X, y0, z1], [X, y1, z1], [X, y1, z0]];
// текстура на вертикальном прямоугольнике (аффинно)
const texCache = {};
function texQuad(key, x0, x1, y0, y1, z, cw, ch, draw) {
  const a = toV([x0, y1, z]), b = toV([x1, y1, z]), c = toV([x0, y0, z]); if (a[2] > NEAR || b[2] > NEAR || c[2] > NEAR) return;
  let cv = texCache[key]; if (!cv) { cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; draw(cv.getContext('2d'), cw, ch); texCache[key] = cv; }
  const A = toS(a), B = toS(b), C = toS(c); x.save(); x.setTransform((B[0] - A[0]) / cw, (B[1] - A[1]) / cw, (C[0] - A[0]) / ch, (C[1] - A[1]) / ch, A[0], A[1]); x.drawImage(cv, 0, 0); x.restore();
}
function box(cx, cz, w, h, d, front, top, side) { const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2, cp = cam.position;
  if (cp.y > h) poly(quadXZ(x0, x1, z0, z1, h), top);
  if (cp.x - OX < x0) poly(quadZY(z0, z1, 0, h, x0), side || front); if (cp.x - OX > x1) poly(quadZY(z0, z1, 0, h, x1), side || front);
  if (cp.z > z1) poly(quadXY(x0, x1, 0, h, z1), front); }

// ---------- элементы пейзажа (в метрах, рисуются в локальной системе billboard'а) ----------
function lw(k, px) { return px / k; }
function treeRound(k, h, c = '#5ccf4e', seed = 0) { const r = h * .32, ty = -h + r;
  x.fillStyle = '#8a5a3c'; x.strokeStyle = OL; x.lineWidth = lw(k, 2.5); x.beginPath(); x.rect(-h * .05, ty, h * .1, h - r * .8); x.fill(); x.stroke();
  const P = new Path2D(); [[-.55, .25, .7], [.5, .2, .72], [0, -.25, .85], [-.1, .45, .6]].forEach(([a, b, s]) => P.ellipse(a * r, ty + b * r, r * s, r * s * .95, 0, 0, 7));
  x.lineWidth = lw(k, 5); x.strokeStyle = OL; x.stroke(P);
  x.fillStyle = c; x.fill(P); x.save(); x.clip(P); x.fillStyle = shadeC(c, -.16); x.beginPath(); x.ellipse(-r * .5, ty + r * .9, r * 1.3, r * .6, 0, 0, 7); x.fill();
  x.fillStyle = shadeC(c, .18); x.beginPath(); x.ellipse(r * .25, ty - r * .55, r * .35, r * .2, -.4, 0, 7); x.fill(); x.restore(); }
function treeCypress(k, h, c = '#4fc06a') { x.fillStyle = '#8a5a3c'; x.strokeStyle = OL; x.lineWidth = lw(k, 2.5); x.beginPath(); x.rect(-h * .03, -h * .2, h * .06, h * .2); x.fill(); x.stroke();
  const P = new Path2D(); P.ellipse(0, -h * .58, h * .14, h * .42, 0, 0, 7); x.fillStyle = c; x.fill(P); x.save(); x.clip(P); x.fillStyle = shadeC(c, -.15); x.fillRect(-h * .2, -h, h * .12, h); x.restore(); x.stroke(P); }
function treePine(k, h, c = '#2f9e62') { x.fillStyle = '#8a5a3c'; x.strokeStyle = OL; x.lineWidth = lw(k, 2.5); x.beginPath(); x.rect(-h * .04, -h * .16, h * .08, h * .16); x.fill(); x.stroke();
  for (let i = 0; i < 3; i++) { const y0 = -h * (.12 + i * .26), w = h * (.3 - i * .07); const P = new Path2D(); P.moveTo(-w, y0); P.lineTo(0, y0 - h * .42); P.lineTo(w, y0); P.closePath(); x.fillStyle = i % 2 ? shadeC(c, .08) : c; x.fill(P); x.stroke(P); } }
function shadeC(hex, k) { const n = parseInt(hex.slice(1), 16); let c = [n >> 16, (n >> 8) & 255, n & 255]; c = c.map(v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)))); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); }
function house(k, w, h, wall = '#ffd7e6', roof = '#e0565b') { x.strokeStyle = OL; x.lineWidth = lw(k, 2.5);
  x.fillStyle = wall; x.beginPath(); x.rect(-w / 2, -h, w, h); x.fill(); x.stroke();
  x.fillStyle = roof; x.beginPath(); x.moveTo(-w * .62, -h); x.lineTo(0, -h * 1.75); x.lineTo(w * .62, -h); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#7fd0ff'; for (const s of [-1, 1]) { x.beginPath(); x.rect(s * w * .22 - w * .1, -h * .72, w * .2, h * .28); x.fill(); x.stroke(); }
  x.fillStyle = '#8a4a3a'; x.beginPath(); x.rect(-w * .09, -h * .45, w * .18, h * .45); x.fill(); x.stroke(); }
// розовый замок-школа (как в референсе)
function castle(k, s = 1) { x.save(); x.scale(s, s); x.strokeStyle = OL; x.lineWidth = lw(k * s, 2.5);
  const wall = '#ff9fc4', dk = '#f27fae', roof = '#8a6fe0';
  x.fillStyle = dk; x.beginPath(); x.rect(-9, -5, 18, 5); x.fill(); x.stroke();
  x.fillStyle = wall; x.beginPath(); x.rect(-7, -7.5, 14, 3); x.fill(); x.stroke();
  x.fillStyle = '#fff3fa'; for (let i = 0; i < 7; i++) { x.beginPath(); x.rect(-6.4 + i * 1.9, -7, .9, 1.6); x.fill(); x.stroke(); } for (let i = 0; i < 9; i++) { x.beginPath(); x.rect(-8.3 + i * 1.9, -3.8, .9, 1.6); x.fill(); x.stroke(); }
  x.fillStyle = wall; x.beginPath(); x.rect(-1.6, -11.5, 3.2, 4.2); x.fill(); x.stroke();
  x.fillStyle = roof; x.beginPath(); x.ellipse(0, -11.5, 1.9, 1.9, 0, Math.PI, 0); x.closePath(); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(0, -13.4); x.lineTo(0, -15); x.stroke(); x.fillStyle = '#ff5b6e'; x.beginPath(); x.moveTo(0, -15); x.lineTo(1.4, -14.6); x.lineTo(0, -14.2); x.fill(); x.stroke();
  x.fillStyle = '#fff'; x.beginPath(); x.arc(0, -9.6, .9, 0, 7); x.fill(); x.stroke();
  for (const sx of [-10, 10]) { x.fillStyle = '#fff3ea'; x.beginPath(); x.rect(sx - 1.3, -7, 2.6, 7); x.fill(); x.stroke(); x.fillStyle = '#ff6a6a'; x.beginPath(); x.moveTo(sx - 1.6, -7); x.lineTo(sx, -10); x.lineTo(sx + 1.6, -7); x.closePath(); x.fill(); x.stroke(); }
  x.restore(); }
function cloud(k, w) { const P = new Path2D(); [[-.35, 0, .3], [0, -.12, .4], [.35, 0, .3], [.1, .08, .3]].forEach(([a, b, r]) => P.ellipse(a * w, b * w, r * w, r * w * .7, 0, 0, 7));
  x.strokeStyle = '#b9c3ea'; x.lineWidth = lw(k, 4); x.stroke(P); x.fillStyle = '#ffffff'; x.fill(P); x.save(); x.clip(P); x.fillStyle = '#e4ecff'; x.beginPath(); x.ellipse(0, w * .28, w, w * .22, 0, 0, 7); x.fill(); x.restore(); }
function sheep(k) { x.fillStyle = '#fff'; x.strokeStyle = OL; x.lineWidth = lw(k, 1.6); x.beginPath(); x.ellipse(0, -.35, .45, .28, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#3a2f6b'; x.beginPath(); x.ellipse(.42, -.42, .14, .12, 0, 0, 7); x.fill(); }
function flagpole(k, t) { x.fillStyle = '#d7dbea'; x.strokeStyle = OL; x.lineWidth = lw(k, 2.5); x.beginPath(); x.rect(-.07, -4.2, .14, 4.2); x.fill(); x.stroke();
  x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(0, -4.25, .12, 0, 7); x.fill(); x.stroke();
  const P = new Path2D(); P.moveTo(.07, -4.1); for (let i = 0; i <= 8; i++) P.lineTo(.07 + i * .11, -4.1 + Math.sin(i * .8 - t * 6) * .06); for (let i = 8; i >= 0; i--) P.lineTo(.07 + i * .11, -3.5 + Math.sin(i * .8 - t * 6) * .06); P.closePath();
  x.fillStyle = '#ff5468'; x.fill(P); x.stroke(P); }

// ---------- общий пейзаж (небо, облака, горы, холмы, поля, деревья) ----------
function sky(top = '#56b4ff', bot = '#d4f1ff') { const G = x.createLinearGradient(0, 0, 0, H); G.addColorStop(0, top); G.addColorStop(.75, bot); G.addColorStop(1, bot); x.fillStyle = G; x.fillRect(0, 0, W, H); }
function mountains(z, y0, n, seed, col = '#a7a9ee', snow = '#ffffff') { for (let i = 0; i < n; i++) { const cx = -260 + i * (520 / n) + rnd(seed + i) * 18, h = 26 + rnd(seed + i + 9) * 34, w = h * (1.3 + rnd(i + seed) * .5);
  const pk = [cx, y0 + h, z], L = [cx - w, y0, z], R = [cx + w, y0, z];
  poly([L, pk, R], col, '#6d6cc0', 2); const sh = .22; poly([pk, [cx, y0, z], R], shadeC(col, -.1), null);
  poly([pk, [cx - w * sh, y0 + h * (1 - sh), z], [cx - w * sh * .4, y0 + h * (1 - sh * .7), z], [cx + w * sh * .2, y0 + h * (1 - sh * 1.1), z], [cx + w * sh, y0 + h * (1 - sh), z]], snow, '#8f8fd8', 1.6); } }
function hills(z, col, amp, seed, y0 = 0) { const pts = [[-300, y0 - 5, z]]; for (let i = 0; i <= 40; i++) { const X = -300 + i * 15; pts.push([X, y0 + amp * (.55 + .45 * Math.sin(X * .02 + seed) * Math.cos(X * .011 + seed * 2)), z]); } pts.push([300, y0 - 5, z]); poly(pts, col, shadeC(col, -.25), 2); }
function landscape(o = {}) {
  sky(o.skyTop, o.skyBot);
  const things = [];
  // облака плывут
  for (let i = 0; i < 9; i++) things.push({ p: [-150 + ((i * 41 + TT * 1.2) % 300), 28 + rnd(i) * 14, -140 - rnd(i + 3) * 20], f: k => cloud(k, 7 + rnd(i + 5) * 6) });
  // далёкие горы — рисуются сразу (самый дальний слой)
  mountains(-190, -2, 14, 3); mountains(-170, -4, 11, 21, '#b8b4f2');
  hills(-120, '#9fe07a', 12, 1.3); hills(-90, '#7fd65e', 8, 4.1);
  // поля-полосы (как в референсе: зелёный, жёлтый, лавандовый)
  const F = ['#8ee26a', '#ffd95e', '#6fd257', '#c4b2f2', '#a6ea72', '#5cc94f'];
  for (let i = 0; i < 6; i++) poly(quadXZ(-300, 300, -88 + i * 9, -79 + i * 9, 0), F[i], shadeC(F[i], -.2), 1.5);
  return things;
}
function drawThings(things) { things.forEach(t => { if (!t.d) { const q = toV(t.p); t.d = -q[2]; } }); things.sort((a, b) => b.d - a.d);
  for (const t of things) { if (t.d < .3) continue; const b = bb(t.p); if (!b) continue; x.save(); x.translate(...b.s); x.scale(b.k, b.k); t.f(b.k); x.restore(); } }
function scenery(things, zNear = -16, xs = [-60, 60], dens = 1, seed = 0) {
  for (let r = 0; r < 4; r++) for (let i = 0; i < 30 * dens; i++) { const n = seed + r * 100 + i, X = xs[0] + (i + rnd(n) * .8) * (xs[1] - xs[0]) / (30 * dens), Z = zNear - r * 9 - rnd(n + 1) * 5, kind = rnd(n + 2), h = 4 + rnd(n + 3) * 3.5;
    const c = ['#5ccf4e', '#47bf55', '#7ad850', '#3fb65d'][Math.floor(rnd(n + 4) * 4)];
    things.push({ p: [X, 0, Z], f: kind < .5 ? k => treeRound(k, h, rnd(n + 7) < .12 ? '#ffb3cf' : c) : kind < .78 ? k => treeCypress(k, h * 1.25, c) : k => treePine(k, h * 1.1) }); }
}

// ---------- ЛОКАЦИИ ----------
function track() {
  const th = landscape();
  th.push({ p: [-34, 0, -60], f: k => castle(k, 1.6) });
  th.push({ p: [40, 0, -48], f: k => house(k, 5, 3.4) }, { p: [48, 0, -52], f: k => house(k, 4.4, 3, '#fff1c9', '#6b7ce0') }, { p: [-62, 0, -45], f: k => house(k, 5, 3.4, '#d8f0ff', '#e0565b') });
  for (let i = 0; i < 8; i++) th.push({ p: [-20 + i * 5.5 + rnd(i) * 2, 0, -30 - rnd(i + 2) * 6], f: k => sheep(k) });
  scenery(th, -20, [-70, 70], 1, 7);
  // земля
  poly(quadXZ(-300, 300, -79 + 45, 40), '#6fd658', null);
  poly(quadXZ(-300, 300, -34, -20), '#86e064', null);
  // забор
  for (let i = -40; i <= 40; i++) th.push({ p: [i * 1.6, 0, -13.5], d: 0, f: k => { x.fillStyle = '#fff6e6'; x.strokeStyle = OL; x.lineWidth = lw(k, 2); x.beginPath(); x.rect(-.06, -1, .12, 1); x.fill(); x.stroke(); x.beginPath(); x.rect(-.8, -.82, 1.6, .1); x.rect(-.8, -.45, 1.6, .1); x.fill(); x.stroke(); } });
  drawThings(th);
  // трибуны (синие ступени + задник с флажками)
  const B = { z0: -9.2, dz: .9, h: .42, n: 5 }, zb = B.z0 - B.n * B.dz - .2;
  poly(quadXY(-15.5, 15.5, 0, 3.4, zb), '#5b6fe0'); texQuad('banner', -6, 6, 2.2, 3.1, zb + .01, 1200, 90, (c, w, h) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, w, h); c.font = '900 64px Inter'; c.fillStyle = '#3a2f6b'; c.textAlign = 'center'; c.fillText('GO  ROCKETS!', w / 2, 66); });
  for (let i = 0; i < 26; i++) { const X = -15 + i * 1.2; poly([[X, 3.4, zb + .02], [X + 1.2, 3.4, zb + .02], [X + .6, 2.95, zb + .02]], ['#ff5468', '#ffd23a', '#40c4ff', '#7be05a'][i % 4], OL, 1.5); }
  for (let i = B.n - 1; i >= 0; i--) box(0, B.z0 - i * B.dz, 31, B.h * (i + 1), B.dz, i % 2 ? '#6f86ff' : '#8aa0ff', i % 2 ? '#a9b8ff' : '#bcc8ff', '#5b6fe0');
  // беговая дорожка
  poly(quadXZ(-300, 300, -4.7, 4.7), '#f26b4f', null);
  for (let i = 0; i <= 6; i++) poly(quadXZ(-300, 300, -4.5 + i * 1.5 - .035, -4.5 + i * 1.5 + .035, .002), '#ffffff', null);
  poly(quadXZ(-300, 300, 4.7, 4.95, .004), '#fff7ea', OL, 2); poly(quadXZ(-300, 300, -4.95, -4.7, .004), '#fff7ea', OL, 2);
  poly(quadXZ(-.11, .11, -4.6, 4.6, .003), '#ffffff', null);
  for (let j = 0; j < 18; j++) for (let i = 0; i < 2; i++) if ((i + j) % 2) poly(quadXZ(-.7 + i * .25, -.45 + i * .25, -4.5 + j * .5, -4 + j * .5, .003), '#2b2350', null);
  // ближний план: флагшток, деревья по краям
  const near = [{ p: [2.62, 0, 2.6], f: k => flagpole(k, TT) }];
  [[-12, 7.5], [-17, 6], [14, 7.2], [19, 6.4], [-24, -6.5], [23, -6.8], [-20, -7.5], [27, -7]].forEach(([X, Z], i) => near.push({ p: [X, 0, Z], f: k => (i % 3 === 2 ? treeCypress(k, 6) : treeRound(k, 5.5, ['#5ccf4e', '#47bf55'][i % 2])) }));
  drawThings(near);
}
function windowScape(x0, x1, y0, y1, z, speed = 3) { // окно с пейзажем, который «едет»
  const P = path(quadXY(x0, x1, y0, y1, z)); if (!P) return;
  x.save(); x.clip(P); const bb0 = bb([x0, y1, z]), bb1 = bb([x1, y0, z]); if (!bb0 || !bb1) { x.restore(); return; }
  const L = bb0.s[0], T = bb0.s[1], Wd = bb1.s[0] - L, Hd = bb1.s[1] - T;
  const G = x.createLinearGradient(0, T, 0, T + Hd); G.addColorStop(0, '#56b4ff'); G.addColorStop(1, '#d4f1ff'); x.fillStyle = G; x.fillRect(L, T, Wd, Hd);
  const lay = (yk, hk, col, f, sp) => { x.fillStyle = col; x.strokeStyle = shadeC(col, -.25); x.lineWidth = 2; x.beginPath(); x.moveTo(L, T + Hd); for (let i = 0; i <= 40; i++) { const X = L + i / 40 * Wd; x.lineTo(X, T + Hd * yk - Hd * hk * Math.abs(f(i / 40 * 6 + TT * sp))); } x.lineTo(L + Wd, T + Hd); x.closePath(); x.fill(); x.stroke(); };
  lay(.62, .35, '#b4b2f0', u => Math.sin(u * 1.7) * Math.cos(u * .6), .05);
  lay(.75, .12, '#8fdf6a', u => Math.sin(u), .2);
  lay(.86, .06, '#5cc94f', u => Math.sin(u * 1.3), .5);
  for (let i = 0; i < 8; i++) { const X = L + (((i / 8) - TT * .12 * speed / 3) % 1 + 1) % 1 * Wd * 1.2 - Wd * .1, hh = Hd * (.22 + rnd(i) * .1); x.save(); x.translate(X, T + Hd * .92); const k = hh / 5; x.scale(k, k); (i % 3 ? treeRound : treeCypress)(k, 5, '#47bf55'); x.restore(); }
  x.restore();
  x.strokeStyle = OL; x.lineWidth = 3; x.stroke(P);
}
function frameWin(x0, x1, y0, y1, z, col = '#ffffff') { const t = .14; poly(quadXY(x0 - t, x1 + t, y0 - t, y0, z + .005), col); poly(quadXY(x0 - t, x1 + t, y1, y1 + t, z + .005), col); poly(quadXY(x0 - t, x0, y0, y1, z + .005), col); poly(quadXY(x1, x1 + t, y0, y1, z + .005), col);
  poly(quadXY((x0 + x1) / 2 - .05, (x0 + x1) / 2 + .05, y0, y1, z + .006), col); }
function curtains(x0, x1, y0, y1, z, col = '#7b3fd0') { for (const [a, b] of [[x0 - .5, x0 + .25], [x1 - .25, x1 + .5]]) { const P = poly([[a, y1 + .2, z + .02], [b, y1 + .2, z + .02], [b - .05, y0 - .3, z + .02], [a, y0 - .4, z + .02]], col, OL, 2.5); }
  poly(quadXY(x0 - .6, x1 + .6, y1 + .05, y1 + .45, z + .03), shadeC(col, -.1)); }
function classroom() {
  sky('#cdeeff', '#cdeeff');
  poly(quadXZ(-9, 9, -4, 9), '#f3bd78', null); for (let i = 0; i < 26; i++) seg([-9, 0, -4 + i * .5], [9, 0, -4 + i * .5], '#d99a5a', 2);
  poly(quadXY(-9, 9, 0, 5, -4), '#ffe9a6', null); poly(quadXY(-9, 9, 0, 1.1, -4), '#79d6c6', null); poly(quadXY(-9, 9, 1.05, 1.2, -3.99), '#4fb5a6', null);
  poly(quadZY(-4, 9, 0, 5, -7.6), '#ffdc8a', null); poly(quadZY(-4, 9, 0, 1.1, -7.6), '#6fcbbb', null);
  // окна на левой стене (через пейзаж)
  for (let i = 0; i < 2; i++) { const z0 = -2.6 + i * 3, z1 = z0 + 2; const P = path(quadZY(z0, z1, 1.5, 3.3, -7.58)); if (P) { x.save(); x.clip(P); landscapeInWindow(); x.restore(); x.strokeStyle = OL; x.lineWidth = 3; x.stroke(P); } }
  // доска
  poly(quadXY(-2.7, 2.7, 1.3, 3.5, -3.98), '#a26a3c'); texQuad('board', -2.55, 2.55, 1.42, 3.38, -3.97, 1020, 392, (c, w, h) => { c.fillStyle = '#2f8a5e'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(30, 30, 300, 60);
    c.font = '900 96px Inter'; c.fillStyle = '#f2fff6'; c.fillText('POP QUIZ!', 70, 150); c.font = '900 80px Inter'; c.fillText('2 + 2 = ?', 520, 300); c.strokeStyle = '#f2fff6'; c.lineWidth = 8; c.beginPath(); c.moveTo(80, 190); c.quadraticCurveTo(250, 250, 440, 175); c.stroke(); });
  texQuad('clock', 4.2, 5.0, 2.8, 3.6, -3.97, 200, 200, (c) => { c.fillStyle = '#fff'; c.strokeStyle = '#3a2f6b'; c.lineWidth = 12; c.beginPath(); c.arc(100, 100, 88, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(100, 100); c.lineTo(100, 40); c.moveTo(100, 100); c.lineTo(145, 100); c.stroke(); });
  [['#ff5468', -6.2], ['#40a8ff', -5.2], ['#ffd23a', -4.2]].forEach(([c, X]) => poly(quadXY(X, X + .7, 2.2, 3.2, -3.98), c));
  poly(quadXY(5.6, 7.6, 1.6, 3.4, -3.99), '#ffffff'); { const P = path(quadXY(5.7, 7.5, 1.7, 3.3, -3.985)); if (P) { x.save(); x.clip(P); landscapeInWindow(); x.restore(); x.strokeStyle = OL; x.lineWidth = 3; x.stroke(P); } }
  for (let r = 1; r >= 0; r--) for (let i = 0; i < 4; i++) box(-4.5 + i * 2.6 + r * .9, -2.4 + r * 1.5, 1.1, .75, .7, '#e6a35e', '#f6c483', '#c98a4c');
}
// мини-пейзаж в окне: занимает текущий clip; координаты экрана, «едет» во времени
function landscapeInWindow() { const G = x.createLinearGradient(0, 0, 0, H); G.addColorStop(0, '#56b4ff'); G.addColorStop(1, '#e4f6ff'); x.fillStyle = G; x.fillRect(0, 0, W, H);
  const lay = (y, a, col, sp, f) => { x.fillStyle = col; x.strokeStyle = shadeC(col, -.25); x.lineWidth = 2.5; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 64; i++) { const X = i / 64 * W; x.lineTo(X, y - a * f(X / 160 + TT * sp)); } x.lineTo(W, H); x.closePath(); x.fill(); x.stroke(); };
  lay(H * .42, 120, '#b4b2f0', .15, u => Math.abs(Math.sin(u * .9) * Math.cos(u * .37)));
  lay(H * .55, 40, '#8fdf6a', .4, u => Math.sin(u * .7) * .5 + .5);
  lay(H * .66, 22, '#5cc94f', 1, u => Math.sin(u * 1.1) * .5 + .5);
  for (let i = 0; i < 16; i++) { const X = ((i * 170 - TT * 260) % (W + 400) + W + 400) % (W + 400) - 200, k = 22 + rnd(i) * 8; x.save(); x.translate(X, H * .68); x.scale(k, k); (i % 3 ? treeRound : treeCypress)(k, 5, ['#47bf55', '#5ccf4e', '#ffb3cf'][i % 3]); x.restore(); }
}
function cafe() {
  sky('#ffe2c4', '#ffe2c4');
  for (let i = 0; i < 18; i++) for (let j = 0; j < 14; j++) poly(quadXZ(-9 + i, -8 + i, -4.5 + j, -3.5 + j), (i + j) % 2 ? '#fff4e4' : '#ffb3a8', null);
  poly(quadXY(-9, 9, 0, 5, -4.5), '#ffd08a', null); poly(quadXY(-9, 9, 0, 1.3, -4.49), '#ff8f6b', null); poly(quadXY(-9, 9, 1.25, 1.4, -4.48), '#e2654a', null);
  texQuad('menu', -2.6, 2.6, 2.3, 3.9, -4.47, 900, 280, (c, w, h) => { c.fillStyle = '#3a2f6b'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd23a'; c.font = '900 110px Inter'; c.textAlign = 'center'; c.fillText('LUNCH', w / 2, 120); c.fillStyle = '#fff'; c.font = '700 54px Inter'; c.fillText('pizza · tacos · peas', w / 2, 220); });
  for (const X of [-7.4, 4.4]) { poly(quadXY(X - .1, X + 3.1, 1.8, 3.8, -4.47), '#ffffff'); const P = path(quadXY(X, X + 3, 1.9, 3.7, -4.46)); if (P) { x.save(); x.clip(P); landscapeInWindow(); x.restore(); x.strokeStyle = OL; x.lineWidth = 3; x.stroke(P); } }
  for (let i = 0; i < 6; i++) poly(quadXY(-8.5 + i * 3, -7.5 + i * 3, 4.3, 4.7, -4.46), ['#ff5468', '#ffd23a', '#40c4ff'][i % 3]);
  box(5, -3.8, 6, 1.0, .8, '#9fb2ff', '#c3cfff', '#8798e8');
  for (let i = 0; i < 3; i++) box(-5 + i * 4, -2.2, 3.2, .72, 1.0, '#e8a45e', '#ffc884', '#c98a4c');
}
function bedroom() {
  sky('#ffe0b0', '#ffe0b0');
  poly(quadXZ(-8, 8, -4, 8), '#c8a6ff', null); poly(quadXZ(-3, 3, -1.8, 1.6, .003), '#ff9ec4', OL, 2);
  poly(quadXY(-8, 8, 0, 5, -4), '#bfe3ff', null); for (let i = 0; i < 16; i++) poly(quadXY(-8 + i, -7.8 + i, 0, 5, -3.995), '#aed7f7', null);
  // окно с солнцем и зелёными холмами
  poly(quadXY(.6, 4.6, 1.5, 3.8, -3.99), '#ffffff'); { const P = path(quadXY(.75, 4.45, 1.65, 3.65, -3.985)); if (P) { x.save(); x.clip(P); landscapeInWindow(); const b = bb([3.6, 3.1, -3.98]); if (b) { x.fillStyle = '#ffe14a'; x.strokeStyle = '#ffb21e'; x.lineWidth = 4; x.beginPath(); x.arc(...b.s, b.k * .35, 0, 7); x.fill(); x.stroke(); } x.restore(); x.strokeStyle = OL; x.lineWidth = 3; x.stroke(P); } }
  curtains(.6, 4.6, 1.5, 3.8, -3.98, '#ff6aa8');
  poly(quadXY(-6.4, -5.2, 2.2, 3.7, -3.98), '#ff5468'); poly(quadXY(-4.8, -3.8, 2.4, 3.6, -3.98), '#40a8ff');
  poly([[-5.8, 3.4, -3.97], [-6.1, 2.9, -3.97], [-5.85, 2.9, -3.97], [-6, 2.45, -3.97], [-5.6, 3.05, -3.97], [-5.82, 3.05, -3.97], [-5.6, 3.4, -3.97]], '#ffd23a', OL, 1.5);
  // кровать и стол
  box(-3, -3.9, 2.3, 1.3, .15, '#a0663e', '#c08050'); box(-3, -2.4, 2.2, .45, 3.0, '#a0663e', '#c08050'); box(-3, -2.4, 2.1, .7, 2.9, '#ffffff', '#ffffff'); box(-3, -1.9, 2.15, .82, 1.9, '#6f7cff', '#8b96ff'); box(-3, -3.5, 1.2, .9, .5, '#ffffff', '#fff6ee');
  box(3.8, -3.4, 1.6, .8, .7, '#e6a35e', '#f6c483', '#c98a4c');
}
const SETS = { track, class: classroom, cafe, bed: bedroom };
export function paintSet(ctx, name, camera, t, w, h, ox) { x = ctx; cam = camera; W = w; H = h; OX = ox; TT = t; x.save(); SETS[name](); x.restore(); }
