// EP7 — персонажи в стиле Miko: REX (шар-голова с молнией), люди (Hana, Bo, Vale, мама, охрана, дети), каменный великан.
export const INK = '#2a2230';
const D = Math.PI / 180;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
function chain(x, pts, w, col, out = 6) { x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]);
  x.strokeStyle = INK; x.lineWidth = w + out; x.stroke(); x.strokeStyle = col; x.lineWidth = w; x.stroke(); }
function fk(sx, sy, a, l1, l2) { const a1 = a[0] * D, a2 = (a[0] + a[1]) * D; const ex = sx + Math.sin(a1) * l1, ey = sy + Math.cos(a1) * l1; return [[sx, sy], [ex, ey], [ex + Math.sin(a2) * l2, ey + Math.cos(a2) * l2]]; }
function blob(x, cx, cy, rx, ry, fill, lw = 5, rot = 0) { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, 7); x.fillStyle = fill; x.fill(); if (lw) { x.strokeStyle = INK; x.lineWidth = lw; x.stroke(); } }
function poly(x, pts, fill, lw = 5) { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) x.lineTo(p[0], p[1]); x.closePath(); x.fillStyle = fill; x.fill(); if (lw) { x.strokeStyle = INK; x.lineWidth = lw; x.lineJoin = 'round'; x.stroke(); } }
function hand(x, p, kind, r, col, ang = 0) { if (kind === 'none') return; if (kind === 'open') { x.save(); x.translate(p[0], p[1]); x.rotate(ang); blob(x, 0, r * .3, r * .95, r * 1.25, col, 4);
    for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(i * r * .4, r * .9); x.lineTo(i * r * .45, r * 1.25); x.strokeStyle = INK; x.lineWidth = 2.5; x.stroke(); } x.restore(); return; }
  blob(x, p[0], p[1], r, r * .95, col, 4); }

// ---------------- выражения ----------------
export const EX = {
  neutral: { eo: 1, brow: 0, mouth: 'flat' }, smile: { eo: 1, brow: .15, mouth: 'smile' }, happy: { happyEyes: 1, brow: -.2, mouth: 'grin' },
  worried: { eo: 1, brow: -.9, mouth: 'frown' }, scared: { eo: 1.12, brow: -1, mouth: 'open', pupil: .78 }, angry: { eo: .78, brow: 1, mouth: 'grit' },
  determined: { eo: .72, brow: .65, mouth: 'flat' }, shock: { eo: 1.22, brow: -.7, mouth: 'o', pupil: .6 }, sad: { eo: .82, brow: -.9, mouth: 'frown' },
  cry: { eo: .8, brow: -1, mouth: 'frown', tear: 1 }, calm: { eo: .55, brow: 0, mouth: 'smile' }, smirk: { eo: .7, brow: .35, mouth: 'smirk' },
  sleep: { closed: 1, brow: 0, mouth: 'flat' }, pain: { tight: 1, brow: -.6, mouth: 'grit' }, focus: { eo: .5, brow: .5, mouth: 'flat', pupil: .85 },
  laugh: { happyEyes: 1, brow: -.3, mouth: 'open' }, awe: { eo: 1.1, brow: -.5, mouth: 'smallo' },
};
export const exOf = e => typeof e === 'string' ? (EX[e] || EX.neutral) : (e || EX.neutral);

function mouthDraw(x, mx, my, s, f, talk) { x.strokeStyle = INK; x.lineCap = 'round'; x.lineWidth = 4.5 * s; let m = f.mouth;
  if (talk > .15 && m !== 'open' && m !== 'o') m = 'talk';
  if (m === 'smile') { x.beginPath(); x.arc(mx, my - 10 * s, 16 * s, .25 * Math.PI, .75 * Math.PI); x.stroke(); }
  else if (m === 'grin') { x.beginPath(); x.moveTo(mx - 20 * s, my - 4 * s); x.quadraticCurveTo(mx, my + 26 * s, mx + 20 * s, my - 4 * s); x.closePath(); x.fillStyle = '#5a2430'; x.fill(); x.stroke(); }
  else if (m === 'frown') { x.beginPath(); x.arc(mx, my + 14 * s, 14 * s, 1.2 * Math.PI, 1.8 * Math.PI); x.stroke(); }
  else if (m === 'smirk') { x.beginPath(); x.moveTo(mx - 12 * s, my + 2 * s); x.quadraticCurveTo(mx + 6 * s, my + 6 * s, mx + 16 * s, my - 6 * s); x.stroke(); }
  else if (m === 'grit') { x.beginPath(); x.roundRect(mx - 18 * s, my - 7 * s, 36 * s, 14 * s, 5 * s); x.fillStyle = '#fff'; x.fill(); x.stroke(); x.lineWidth = 2 * s; x.beginPath(); x.moveTo(mx - 18 * s, my); x.lineTo(mx + 18 * s, my); x.stroke(); }
  else if (m === 'open' || m === 'talk') { const h = m === 'talk' ? 5 + talk * 14 : 15; x.beginPath(); x.ellipse(mx, my + 2 * s, 13 * s, h * s, 0, 0, 7); x.fillStyle = '#5a2430'; x.fill(); x.stroke();
    x.save(); x.clip(); x.fillStyle = '#e07a86'; x.beginPath(); x.ellipse(mx, my + (h + 4) * s, 10 * s, 7 * s, 0, 0, 7); x.fill(); x.restore(); }
  else if (m === 'o') { x.beginPath(); x.ellipse(mx, my + 3 * s, 9 * s, 12 * s, 0, 0, 7); x.fillStyle = '#5a2430'; x.fill(); x.stroke(); }
  else if (m === 'smallo') { x.beginPath(); x.ellipse(mx, my + 3 * s, 5 * s, 7 * s, 0, 0, 7); x.fillStyle = '#5a2430'; x.fill(); x.stroke(); }
  else { x.beginPath(); x.moveTo(mx - 11 * s, my); x.lineTo(mx + 11 * s, my); x.stroke(); } }

// ---------------- REX ----------------
export const REXC = { skin: '#efe7dc', skinS: '#cdbfb2', tank: '#c4382d', tankS: '#94251e', shorts: '#26232b', band: '#d23a2e', shoe: '#1d1b20', spark: '#1d1b20' };
export const POSE = {
  stand: { la: [-8, 6], ra: [8, -6], ll: [-3, 2], rl: [3, -2] },
  fight: { la: [-35, 185], ra: [35, -185], ll: [-14, 10], rl: [14, -6], lean: 0 },
  catch: { la: [-20, 10], ra: [100, -10], ll: [-16, 12], rl: [16, -4], hr: 'open', lean: 4 },
  carry: { la: [-12, -6], ra: [14, 0], ll: [-4, 4], rl: [5, 6], hr: 'fist', lean: -3 },
  lift: { la: [-170, 8], ra: [170, -8], ll: [-14, 6], rl: [14, -6], hl: 'fist', hr: 'fist' },
  walk: { la: [-18, 8], ra: [20, -10], ll: [-16, 6], rl: [14, 14] },
  run: { la: [40, -80], ra: [-50, -70], ll: [-40, 60], rl: [36, 20], lean: 12 },
  point: { la: [-8, 4], ra: [95, 0], ll: [-4, 2], rl: [4, -2], hr: 'fist' },
  shrug: { la: [-35, -65], ra: [35, 65], ll: [-4, 2], rl: [4, -2], hl: 'open', hr: 'open' },
  kneel: { la: [-14, 10], ra: [14, -10], ll: [-70, 100], rl: [20, 80], lean: 18 },
  crushed: { la: [-60, 20], ra: [60, -20], ll: [-80, 120], rl: [80, -120], lean: 28 },
  wave: { la: [-8, 4], ra: [150, 30], ll: [-3, 2], rl: [3, -2], hr: 'open' },
  throw: { la: [-60, 30], ra: [130, 30], ll: [-20, 6], rl: [16, -2] },
  block: { la: [-20, 175], ra: [20, -175], ll: [-18, 8], rl: [16, -4] },
  sit: { la: [-12, -30], ra: [12, 30], ll: [-80, -80], rl: [80, 80] },
  push: { la: [-70, 0], ra: [70, 0], ll: [-2, 0], rl: [2, 0] },
  hug: { la: [-60, 70], ra: [60, -70], ll: [-3, 2], rl: [3, -2] },
};
export const poseOf = p => typeof p === 'string' ? (POSE[p] || POSE.stand) : (p || POSE.stand);
// x — контекст; o: {pose, ex, turn(-1..1), look:[x,y], talk, t, light(-1..1), scars, glow, old}
export function rex(x, o = {}) {
  const P = poseOf(o.pose), f = exOf(o.ex), C = REXC, t = o.t || 0, turn = o.turn || 0;
  const lean = (P.lean || 0) * D;
  // ноги → вычислим контакт с землёй
  const hipY = -215, L1 = 112, L2 = 108;
  const lL = fk(-24, hipY, P.ll, L1, L2), rL = fk(24, hipY, P.rl, L1, L2);
  const ground = Math.max(lL[2][1], rL[2][1]); x.save(); x.translate(0, -ground);
  // ступни
  const foot = (p, s) => { blob(x, p[0] + s * 10 + turn * 12, p[1] + 6, 26, 13, C.shoe, 4); };
  for (const [Lg, s] of [[lL, -1], [rL, 1]]) { chain(x, Lg, 25, C.skin); foot(Lg[2], s); }
  x.save(); x.translate(0, hipY); x.rotate(lean); x.translate(0, -hipY);
  // шорты
  const sh = (Lg) => { const k = .5; return [Lg[0], [Lg[0][0] + (Lg[1][0] - Lg[0][0]) * k, Lg[0][1] + (Lg[1][1] - Lg[0][1]) * k]]; };
  chain(x, sh(lL), 42, C.shorts); chain(x, sh(rL), 42, C.shorts);
  poly(x, [[-48, hipY - 30], [48, hipY - 30], [44, hipY + 10], [-44, hipY + 10]], C.shorts, 0);
  // торс-майка
  const sY = -370, tw = 54, bw = 50, tx = turn * 8;
  const torso = [[-tw + tx, sY + 6], [-tw * .55 + tx, sY - 4], [-tw * .2 + tx, sY + 18], [tw * .2 + tx, sY + 18], [tw * .55 + tx, sY - 4], [tw + tx, sY + 6], [bw + tx, hipY - 18], [-bw + tx, hipY - 18]];
  // руки за торсом? — рука, поднятая вверх, рисуется после торса; иначе тоже после (кукольный стиль)
  // шея
  chain(x, [[tx, sY + 6], [tx + turn * 6, sY - 40]], 24, C.skin);
  poly(x, torso, C.tank, 6);
  x.save(); x.clip(new Path2D(torso.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join('') + 'Z'));
  const ls = o.light ?? -.6; x.fillStyle = C.tankS; x.globalAlpha = .9; x.beginPath(); x.ellipse(tx - ls * 70, sY + 90, 46, 140, 0, 0, 7); x.fill(); x.globalAlpha = 1;
  x.strokeStyle = 'rgba(0,0,0,.18)'; x.lineWidth = 4; x.beginPath(); x.moveTo(tx - 14, sY + 60); x.quadraticCurveTo(tx, sY + 70, tx + 14, sY + 60); x.stroke(); x.restore();
  poly(x, [[-bw - 2 + tx, hipY - 26], [bw + 2 + tx, hipY - 26], [bw + 2 + tx, hipY - 10], [-bw - 2 + tx, hipY - 10]], C.tankS, 4);
  // руки
  const arm = (sx, a, hk, s) => { const A = fk(sx + tx, sY + 12, a, 92, 88); chain(x, A, 21, C.skin);
    const b0 = [A[1][0] + (A[2][0] - A[1][0]) * .66, A[1][1] + (A[2][1] - A[1][1]) * .66], b1 = [A[1][0] + (A[2][0] - A[1][0]) * .9, A[1][1] + (A[2][1] - A[1][1]) * .9];
    chain(x, [b0, b1], 29, C.band, 5); const ang = Math.atan2(A[2][1] - A[1][1], A[2][0] - A[1][0]) - Math.PI / 2; hand(x, A[2], hk || 'fist', 16, C.skin, ang); return A[2]; };
  const hl = arm(-tw + 6, P.la, P.hl, -1), hr = arm(tw - 6, P.ra, P.hr, 1);
  // голова
  const hx = tx + turn * 10, hy = sY - 40 - 100; headRex(x, hx, hy, 104, f, o, t, turn);
  x.restore(); x.restore();
  return { head: [hx, hy - ground], hl: [hl[0], hl[1] - ground], hr: [hr[0], hr[1] - ground] };
}
export function headRex(x, hx, hy, r, f, o = {}, t = 0, turn = 0) {
  const C = REXC;
  // молния
  x.save(); x.translate(hx + turn * 18, hy - r + 8); x.rotate(turn * .15 + Math.sin(t * 2.1) * .03); const s = r / 104;
  poly(x, [[-6 * s, 0], [-30 * s, -58 * s], [-4 * s, -50 * s], [-22 * s, -104 * s], [26 * s, -38 * s], [2 * s, -44 * s], [14 * s, 0]], o.sparkCol || C.spark, 4 * s); x.restore();
  // сфера
  const G = x.createRadialGradient(hx - r * .35, hy - r * .4, r * .1, hx, hy, r * 1.05); G.addColorStop(0, '#fbf7f1'); G.addColorStop(.7, C.skin); G.addColorStop(1, C.skinS);
  x.beginPath(); x.arc(hx, hy, r, 0, 7); x.fillStyle = G; x.fill();
  x.save(); x.clip(); const ls = o.light ?? -.6; const G2 = x.createRadialGradient(hx - ls * r * .7, hy + r * .55, r * .2, hx - ls * r * .7, hy + r * .55, r * 1.1); G2.addColorStop(0, 'rgba(110,88,104,.34)'); G2.addColorStop(1, 'rgba(110,88,104,0)'); x.fillStyle = G2; x.fillRect(hx - r, hy - r, 2 * r, 2 * r);
  if (o.rim) { x.strokeStyle = o.rim; x.lineWidth = r * .09; x.globalAlpha = .7; x.beginPath(); x.arc(hx, hy, r * .97, (ls < 0 ? -.2 : .8) * Math.PI, (ls < 0 ? .45 : 1.45) * Math.PI); x.stroke(); x.globalAlpha = 1; }
  if (o.glow) { x.fillStyle = o.glow; x.globalAlpha = .35; x.fillRect(hx - r, hy - r, 2 * r, 2 * r); x.globalAlpha = 1; }
  x.restore(); x.beginPath(); x.arc(hx, hy, r, 0, 7); x.strokeStyle = INK; x.lineWidth = 6 * r / 104; x.stroke();
  faceRex(x, hx + turn * r * .42, hy + r * .05, r / 104, f, o, t, turn);
}
function faceRex(x, cx, cy, s, f, o, t, turn) {
  const look = o.look || [turn * .5, 0], talk = o.talk ? .25 + .7 * Math.abs(Math.sin(t * 15)) * (Math.sin(t * 4.7) > -.5 ? 1 : 0) : 0;
  const blink = !o.noBlink && ((t + (o.seed || 0)) % 3.4) > 3.3;
  const sep = 36 * s * (1 - Math.abs(turn) * .25);
  for (const sd of [-1, 1]) {
    const ex = cx + sd * sep, ey = cy - 4 * s, far = (sd === Math.sign(-turn) ? 1 - Math.abs(turn) * .35 : 1);
    const eo = (f.eo || 1) * (blink ? .08 : 1);
    if (f.happyEyes) { x.strokeStyle = INK; x.lineWidth = 6 * s; x.beginPath(); x.arc(ex, ey + 8 * s, 15 * s * far, 1.15 * Math.PI, 1.85 * Math.PI); x.stroke(); }
    else if (f.closed || blink) { x.strokeStyle = INK; x.lineWidth = 5 * s; x.beginPath(); x.arc(ex, ey - 4 * s, 16 * s * far, .2 * Math.PI, .8 * Math.PI); x.stroke(); }
    else if (f.tight) { x.strokeStyle = INK; x.lineWidth = 6 * s; x.beginPath(); x.moveTo(ex - 16 * s * sd, ey - 8 * s); x.lineTo(ex + 10 * s * sd, ey); x.lineTo(ex - 16 * s * sd, ey + 8 * s); x.stroke(); }
    else {
      const rx = 23 * s * far, ry = 26 * s * eo; blob(x, ex, ey, rx, Math.max(2, ry), '#fbfbf8', 3.5 * s);
      x.save(); x.beginPath(); x.ellipse(ex, ey, rx, Math.max(2, ry), 0, 0, 7); x.clip(); const pr = (f.pupil || 1);
      const px = ex + look[0] * 7 * s, py = ey + look[1] * 7 * s + 2 * s; blob(x, px, py, 17 * s * pr * far, 20 * s * pr, '#141118', 0);
      blob(x, px - 6 * s, py - 8 * s, 6 * s * pr, 6.5 * s * pr, '#ffffff', 0); blob(x, px + 5 * s, py + 6 * s, 2.6 * s, 2.6 * s, '#ffffff', 0);
      x.restore();
      if (f.eo < .85) { x.strokeStyle = INK; x.lineWidth = 4 * s; x.beginPath(); x.moveTo(ex - rx - 2, ey - ry * .7); x.lineTo(ex + rx + 2, ey - ry * .7); x.stroke(); }
    }
    // бровь
    const by = cy - 46 * s - (f.eo > 1.05 ? 8 * s : 0), bi = ex - sd * 14 * s, bo = ex + sd * 20 * s, br = f.brow || 0;
    x.strokeStyle = INK; x.lineCap = 'round'; x.lineWidth = 8 * s; x.beginPath(); x.moveTo(bo, by - 2 * s + br * -2 * s); x.quadraticCurveTo((bi + bo) / 2, by - 8 * s, bi, by + br * 11 * s); x.stroke();
    if (f.tear) { const q = (t * .6 + (sd > 0 ? .4 : 0)) % 1; x.fillStyle = '#a9dcff'; x.globalAlpha = 1 - q * .6; x.beginPath(); x.ellipse(ex + sd * 10 * s, ey + 26 * s + q * 50 * s, 5 * s, 8 * s, 0, 0, 7); x.fill(); x.globalAlpha = 1; }
  }
  x.strokeStyle = INK; x.lineWidth = 3.5 * s; x.beginPath(); x.arc(cx + turn * 10 * s, cy + 28 * s, 6 * s, -.3 * Math.PI, .6 * Math.PI); x.stroke();
  mouthDraw(x, cx + turn * 6 * s, cy + 52 * s, s, f, talk);
  if (o.scars) { x.strokeStyle = 'rgba(160,90,90,.6)'; x.lineWidth = 3 * s; x.beginPath(); x.moveTo(cx + 46 * s, cy - 30 * s); x.lineTo(cx + 64 * s, cy - 6 * s); x.moveTo(cx + 50 * s, cy - 28 * s); x.lineTo(cx + 40 * s, cy - 18 * s); x.stroke(); }
}

// ---------------- люди ----------------
export const PEOPLE = {
  hana: { H: 470, head: 1.18, skin: '#e8c4a0', skinS: '#c99c78', hair: 'bun', hairCol: '#eeeae6', top: 'robe', col: '#7c8fa6', colS: '#5a6d86', bottom: '#4c5568', glasses: 1, build: .8, age: 1, cane: 1, shoe: '#3a2f2a' },
  bo: { H: 700, head: 1.0, skin: '#8a5a3c', skinS: '#6a4129', hair: 'curly', hairCol: '#1e1716', top: 'tee', col: '#4e8a4a', colS: '#386a36', bottom: '#7b5a3a', build: 1.45, shoe: '#e9e4dc' },
  vale: { H: 745, head: .95, skin: '#efd9c8', skinS: '#cdb2a0', hair: 'bob', hairCol: '#16131a', top: 'coat', col: '#f1f1ef', colS: '#c9ccd2', bottom: '#1e1d22', build: .85, lips: '#9e2f3a', badge: 1, shoe: '#151318' },
  mom: { H: 690, head: .98, skin: '#efd2b8', skinS: '#cfa98c', hair: 'pony', hairCol: '#5a3a28', top: 'tee', col: '#d9a25a', colS: '#b37f3e', bottom: '#4b5f7a', build: .95, apron: '#f3ede2', shoe: '#5a4232' },
  guard: { H: 760, head: .95, skin: '#d9b49a', skinS: '#b48d74', hair: 'helmet', hairCol: '#2c3038', top: 'uniform', col: '#30343e', colS: '#1f222a', bottom: '#262930', build: 1.2, shoe: '#111' },
  kid1: { H: 610, head: 1.05, skin: '#f0cfb0', skinS: '#cfa98c', hair: 'short', hairCol: '#c8902e', top: 'tee', col: '#3e6ec4', colS: '#2b528f', bottom: '#2f3440', build: 1.15, shoe: '#eee' },
  kid2: { H: 590, head: 1.05, skin: '#c69070', skinS: '#a06c50', hair: 'pony', hairCol: '#2a1a14', top: 'tee', col: '#e0b13a', colS: '#b78c22', bottom: '#2f3440', build: 1, shoe: '#eee' },
  kid3: { H: 620, head: 1.05, skin: '#e9c6a6', skinS: '#c8a283', hair: 'short', hairCol: '#2a2420', top: 'tee', col: '#9a4fb5', colS: '#743a8a', bottom: '#3a3a44', build: 1.1, shoe: '#eee' },
  younghana: { H: 640, head: 1.0, skin: '#ecc9a6', skinS: '#cda07c', hair: 'pony', hairCol: '#1c1614', top: 'tee', col: '#e9eef2', colS: '#b9c3cc', bottom: '#8d98a8', build: .85, shoe: '#ddd' },
};
// o: {pose, ex, turn, t, talk, look, light, alpha}
export function person(x, who, o = {}) {
  const S = typeof who === 'string' ? PEOPLE[who] : who, P = poseOf(o.pose), f = exOf(o.ex), t = o.t || 0, turn = o.turn || 0;
  const k = S.H / 700, b = S.build || 1; x.save(); x.scale(k, k);
  const hipY = -330, L1 = 165, L2 = 160, lean = (P.lean || 0) * D;
  const lL = fk(-24 * b, hipY, P.ll, L1, L2), rL = fk(24 * b, hipY, P.rl, L1, L2), ground = Math.max(lL[2][1], rL[2][1]); x.translate(0, -ground);
  for (const [Lg, s] of [[lL, -1], [rL, 1]]) { chain(x, Lg, 34 * Math.sqrt(b), S.bottom); blob(x, Lg[2][0] + s * 8 + turn * 14, Lg[2][1] + 6, 30, 14, S.shoe, 4); }
  x.save(); x.translate(0, hipY); x.rotate(lean); x.translate(0, -hipY);
  const sY = -560, tw = 70 * b, bw = 64 * b, tx = turn * 10;
  chain(x, [[tx, sY], [tx + turn * 6, sY - 40]], 30, S.skin);
  const bottomY = S.top === 'robe' ? -40 : S.top === 'coat' ? -150 : hipY + 20;
  const torso = [[-tw + tx, sY + 4], [-tw * .3 + tx, sY - 6], [tw * .3 + tx, sY - 6], [tw + tx, sY + 4], [bw * (S.top === 'robe' || S.top === 'coat' ? 1.25 : 1) + tx, bottomY], [-bw * (S.top === 'robe' || S.top === 'coat' ? 1.25 : 1) + tx, bottomY]];
  poly(x, torso, S.col, 6);
  x.save(); x.clip(new Path2D(torso.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join('') + 'Z')); const ls = o.light ?? -.6;
  x.fillStyle = S.colS; x.beginPath(); x.ellipse(tx - ls * 90 * b, sY + 200, 60 * b, 330, 0, 0, 7); x.fill();
  if (S.top === 'coat') { x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 4; x.beginPath(); x.moveTo(tx, sY); x.lineTo(tx, bottomY); x.stroke(); x.fillStyle = '#1e1d22'; x.beginPath(); x.moveTo(tx - 22, sY - 4); x.lineTo(tx, sY + 90); x.lineTo(tx + 22, sY - 4); x.fill(); }
  if (S.top === 'uniform') { x.fillStyle = '#4a505c'; x.fillRect(tx - tw, hipY - 30, tw * 2, 22); }
  if (S.top === 'robe') { x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 5; x.beginPath(); x.moveTo(tx - 30, sY); x.lineTo(tx + 20, sY + 160); x.stroke(); x.fillStyle = '#3e4a5c'; x.fillRect(tx - tw * 1.2, sY + 170, tw * 2.4, 26); }
  if (S.apron) { x.fillStyle = S.apron; x.beginPath(); x.roundRect(tx - 48, sY + 60, 96, 240, 20); x.fill(); }
  x.restore();
  if (S.badge) { x.fillStyle = '#e9eef4'; x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.roundRect(tx + 26, sY + 80, 30, 40, 4); x.fill(); x.stroke(); x.fillStyle = '#4a7bd0'; x.fillRect(tx + 30, sY + 86, 22, 10); }
  const arm = (sx, a, hk, sleeve) => { const A = fk(sx + tx, sY + 14, a, 125, 118); const sc = S.top === 'tee' ? .4 : .95;
    chain(x, A, 27 * Math.sqrt(b), S.skin); const m = [A[0][0] + (A[1][0] - A[0][0]) * (sc > .5 ? 1 : sc * 2), A[0][1] + (A[1][1] - A[0][1]) * (sc > .5 ? 1 : sc * 2)];
    chain(x, sc > .5 ? [A[0], A[1], [A[1][0] + (A[2][0] - A[1][0]) * .78, A[1][1] + (A[2][1] - A[1][1]) * .78]] : [A[0], m], (S.top === 'robe' ? 42 : 36) * Math.sqrt(b), S.top === 'robe' || S.top === 'coat' || S.top === 'uniform' ? S.col : S.col);
    const ang = Math.atan2(A[2][1] - A[1][1], A[2][0] - A[1][0]) - Math.PI / 2; hand(x, A[2], hk || 'fist', 17, S.skin, ang); return A[2]; };
  const hl = arm(-tw + 10, P.la, P.hl), hr = arm(tw - 10, P.ra, P.hr);
  if (S.cane) { x.save(); const hp = hr; chain(x, [[hp[0], hp[1] - 6], [hp[0] + 20, -ground + ground]], 12, '#7a5636', 5); x.restore(); }
  const hx = tx + turn * 8, hy = sY - 40 - 62 * S.head; headHuman(x, hx, hy, S, f, o, t, turn);
  x.restore(); x.restore();
  return { head: [hx * k, (hy - ground) * k] };
}
export function headHuman(x, hx, hy, S, f, o, t, turn) {
  const s = S.head, rx = 50 * s, ry = 62 * s, hc = S.hairCol;
  // волосы сзади
  if (S.hair === 'long' || S.hair === 'bob') { x.beginPath(); x.ellipse(hx - turn * 8, hy + (S.hair === 'long' ? 30 : 10) * s, rx * 1.22, ry * (S.hair === 'long' ? 1.45 : 1.12), 0, 0, 7); x.fillStyle = hc; x.fill(); x.strokeStyle = INK; x.lineWidth = 5; x.stroke(); }
  if (S.hair === 'pony') { blob(x, hx - turn * 40 - 30 * s, hy - 10 * s, 26 * s, 60 * s, hc, 5, .5); }
  if (S.hair === 'bun') blob(x, hx - turn * 10, hy - ry * 1.08, 30 * s, 26 * s, hc, 5);
  // уши
  blob(x, hx - rx * .98 + turn * 12, hy + 4, 11 * s, 16 * s, S.skin, 4); blob(x, hx + rx * .98 + turn * 12, hy + 4, 11 * s, 16 * s, S.skin, 4);
  const G = x.createLinearGradient(hx - rx, hy, hx + rx, hy); G.addColorStop(0, S.skin); G.addColorStop(1, S.skinS);
  x.beginPath(); x.ellipse(hx, hy, rx, ry, 0, 0, 7); x.fillStyle = G; x.fill(); x.strokeStyle = INK; x.lineWidth = 5; x.stroke();
  // волосы спереди
  x.fillStyle = hc; x.strokeStyle = INK; x.lineWidth = 5;
  if (S.hair === 'curly') { for (let i = 0; i < 13; i++) { const a = Math.PI * (1.02 + i / 12 * .96); blob(x, hx + Math.cos(a) * rx * .95, hy + Math.sin(a) * ry * .82 - 6, 20 * s, 18 * s, hc, 4); } blob(x, hx, hy - ry * .78, rx * .85, ry * .32, hc, 0); }
  else if (S.hair === 'helmet') { x.beginPath(); x.ellipse(hx, hy - ry * .3, rx * 1.12, ry * .85, 0, Math.PI, 2 * Math.PI); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#1a1c22'; x.fillRect(hx - rx * 1.12, hy - ry * .34, rx * 2.24, 10 * s); }
  else { x.beginPath(); const top = hy - ry * 1.02; x.moveTo(hx - rx * 1.02, hy - ry * (S.hair === 'bob' ? -.5 : .1)); x.quadraticCurveTo(hx - rx * 1.1, top - 10, hx, top); x.quadraticCurveTo(hx + rx * 1.15, top - 6, hx + rx * 1.03, hy - ry * (S.hair === 'bob' ? -.5 : .1));
    x.quadraticCurveTo(hx + rx * .7, hy - ry * .62, hx + turn * 20 + 10, hy - ry * .55); x.quadraticCurveTo(hx - rx * .5, hy - ry * .42, hx - rx * 1.02, hy - ry * (S.hair === 'bob' ? -.5 : .1)); x.fill(); x.stroke(); }
  // лицо
  const cx = hx + turn * rx * .4, cy = hy + 6 * s, look = o.look || [turn * .5, 0]; const blink = ((t + (o.seed || 1.3)) % 3.9) > 3.8;
  for (const sd of [-1, 1]) { const ex = cx + sd * 21 * s, ey = cy - 6 * s;
    if (f.happyEyes || f.closed || blink || (S.age && f.mouth === 'smile')) { x.strokeStyle = INK; x.lineWidth = 4; x.beginPath(); x.arc(ex, ey + (f.closed || blink ? -3 : 4), 9 * s, (f.closed || blink ? .15 : 1.15) * Math.PI, (f.closed || blink ? .85 : 1.85) * Math.PI); x.stroke(); }
    else { const eo = f.eo || 1; blob(x, ex, ey, 11 * s, 7.5 * s * eo, '#fbfaf6', 3); blob(x, ex + look[0] * 3, ey + look[1] * 2, 6 * s, 6.5 * s * Math.min(1, eo), '#2b1d18', 0); blob(x, ex - 2 + look[0] * 3, ey - 2, 2, 2, '#fff', 0); }
    const br = f.brow || 0; x.strokeStyle = S.hair === 'bun' ? '#b9b2aa' : INK; x.lineWidth = 5 * s; x.beginPath(); x.moveTo(ex + sd * 12 * s, ey - 16 * s); x.lineTo(ex - sd * 9 * s, ey - 16 * s + br * 6 * s); x.stroke();
    if (S.glasses) { x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.arc(ex, ey, 14 * s, 0, 7); x.stroke(); }
    if (S.age) { x.strokeStyle = 'rgba(80,50,40,.5)'; x.lineWidth = 2; x.beginPath(); x.moveTo(ex + sd * 16 * s, ey + 2); x.lineTo(ex + sd * 24 * s, ey + 6); x.moveTo(ex + sd * 14 * s, ey + 10); x.lineTo(ex + sd * 22 * s, ey + 16); x.stroke(); }
  }
  if (S.glasses) { x.beginPath(); x.moveTo(cx - 7 * s, cy - 6 * s); x.lineTo(cx + 7 * s, cy - 6 * s); x.stroke(); }
  x.strokeStyle = 'rgba(60,30,30,.55)'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx + 2, cy + 4 * s); x.lineTo(cx + 5, cy + 16 * s); x.lineTo(cx, cy + 18 * s); x.stroke();
  const talk = o.talk ? .2 + .6 * Math.abs(Math.sin(t * 15)) * (Math.sin(t * 4.7) > -.5 ? 1 : 0) : 0;
  x.save(); if (S.lips) { x.strokeStyle = S.lips; } mouthDraw(x, cx, cy + 32 * s, s * .62, f, talk); x.restore();
  if (S.lips && f.mouth !== 'open') { x.strokeStyle = S.lips; x.lineWidth = 3.5; x.beginPath(); x.moveTo(cx - 9, cy + 32 * s); x.lineTo(cx + 9, cy + 32 * s); x.stroke(); }
  if (S.age) { x.strokeStyle = 'rgba(80,50,40,.45)'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx - 26 * s, cy + 18 * s); x.quadraticCurveTo(cx - 22 * s, cy + 34 * s, cx - 14 * s, cy + 40 * s); x.moveTo(cx + 26 * s, cy + 18 * s); x.quadraticCurveTo(cx + 22 * s, cy + 34 * s, cx + 14 * s, cy + 40 * s); x.stroke(); }
  if (f.tear) { const q = (t * .6) % 1; x.fillStyle = '#a9dcff'; x.globalAlpha = 1 - q * .6; x.beginPath(); x.ellipse(cx + 22 * s, cy + 6 + q * 40, 4, 7, 0, 0, 7); x.fill(); x.globalAlpha = 1; }
}

// ---------------- каменный великан ----------------
// o: {t, crack(0..1), eyes(0..1), arm: angle}
export function giant(x, o = {}) {
  const t = o.t || 0, cr = o.crack || 0, rock = '#6d6256', rockS = '#4a4139', rockL = '#8c8070';
  const stone = (pts, c = rock) => { poly(x, pts, c, 7); };
  // ноги
  stone([[-260, 0], [-120, 0], [-110, -380], [-270, -400]]); stone([[120, 0], [270, 0], [280, -400], [110, -380]]);
  // тело
  stone([[-330, -380], [330, -380], [380, -900], [180, -1010], [-180, -1010], [-380, -900]], rock);
  stone([[-330, -380], [0, -380], [-20, -700], [-360, -760]], rockS); stone([[60, -620], [300, -560], [340, -860], [120, -900]], rockL);
  // голова
  stone([[-130, -1000], [130, -1000], [150, -1180], [0, -1240], [-150, -1180]], rock);
  const eg = o.eyes ?? 1; x.save(); x.shadowColor = '#ffb04a'; x.shadowBlur = 40 * eg; blob(x, -55, -1110, 26, 14, `rgba(255,196,90,${eg})`, 0); blob(x, 55, -1110, 26, 14, `rgba(255,196,90,${eg})`, 0); x.restore();
  // руки
  const arm = (sx, a, s) => { x.save(); x.translate(sx, -930); x.rotate(a); stone([[-80, 0], [80, 0], [70, 420], [-70, 420]], rockS); stone([[-110, 420], [110, 420], [120, 620], [-120, 620]], rock); x.restore(); };
  arm(-370, o.al ?? .25, -1); arm(370, o.ar ?? -.25, 1);
  // мох и трещины
  x.fillStyle = 'rgba(96,130,70,.6)'; for (let i = 0; i < 9; i++) { const px = -300 + i * 75, py = -900 + (i % 3) * 20; x.beginPath(); x.ellipse(px, py, 30, 12, 0, 0, 7); x.fill(); }
  if (cr > 0) { x.save(); x.strokeStyle = '#fff1c4'; x.shadowColor = '#ffd27a'; x.shadowBlur = 30; x.lineWidth = 8; x.beginPath(); const n = Math.floor(6 + cr * 30);
    let px = 380, py = -900; x.moveTo(px, py); for (let i = 0; i < n; i++) { px -= 25 + ((i * 37) % 23); py += ((i * 53) % 70) - 20; x.lineTo(px, py); } x.stroke(); x.restore(); }
}
