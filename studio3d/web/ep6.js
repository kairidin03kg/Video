// EP6 «What If You Trained for 100 Years on a Train That Never Stops?» — полностью 2D, кадры из разметки сценария.
import { drawHero, drawSide, gait, EXPR, POSE, INK } from './hero4.js';
import { REX, REX_OLD, MIA, MIA_OLD, CON, lantern } from './cast6.js';
import { scape, passingTrain, rnd, shadeC, OL, PAL } from './scape6.js';

const W = 1920, H = 1080;
const cv = document.createElement('canvas'); cv.width = W; cv.height = H; document.body.style.margin = 0; document.body.appendChild(cv);
const x = cv.getContext('2d');
const RAW = await (await fetch('ep6_lines.json')).json();
const TAIL = 16.5;
const LINES = RAW.map((l, i) => ({ ...l, i, o: parse(l.vis), next: RAW[i + 1] ? RAW[i + 1].start : l.end + TAIL }));
const END = LINES[LINES.length - 1].next; window.DUR = END;
function parse(v) { const [type, ...kv] = v.trim().split(/\s+/); const o = { type };
  for (const p of kv) { const i = p.indexOf('='); if (i < 0) continue; const k = p.slice(0, i), val = p.slice(i + 1); o[k] = val !== '' && !isNaN(+val) ? +val : val.replace(/_/g, ' '); }
  if (typeof o.who === 'string') o.who = o.who.split(',').filter(Boolean); else if (o.who === undefined) o.who = null;
  if (o.clock !== undefined) { const [y, tt] = String(o.clock).split('|'); o.clockY = y; o.clockT = (tt || '').replace(/_/g, ' '); } return o; }

// ---------- утилиты ----------
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const ease = k => (k = cl(k), k * k * (3 - 2 * k)), back = k => { k = cl(k); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const FONT = s => `900 ${s}px "Inter Display", Inter, sans-serif`;
function label(str, X, Y, size, k = 1, o = {}) { if (k <= 0) return; x.save(); x.translate(X, Y); x.rotate(o.rot || 0); x.scale(k, k); x.font = FONT(size); x.textAlign = o.align || 'center'; x.textBaseline = 'middle';
  x.lineJoin = 'round'; x.strokeStyle = o.ink || INK; x.lineWidth = size * .2; x.strokeText(str, 0, 0); x.fillStyle = o.color || '#ffffff'; x.fillText(str, 0, 0); x.restore(); }
function pill(str, X, Y, size, k, bg, fg = '#fff', rot = 0) { if (k <= 0) return; x.save(); x.translate(X, Y); x.rotate(rot); x.scale(k, k); x.font = FONT(size); const w = x.measureText(str).width + size * 1.1, h = size * 1.5;
  x.fillStyle = bg; x.strokeStyle = INK; x.lineWidth = size * .12; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, h / 2); x.fill(); x.stroke(); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(str, 0, size * .04); x.restore(); }
function flash(a, c = '255,255,255') { if (a <= 0) return; x.fillStyle = `rgba(${c},${cl(a)})`; x.fillRect(0, 0, W, H); }
function burst(X, Y, R, a, col = '#fff4b0') { if (a <= 0) return; x.save(); x.globalAlpha = cl(a); x.strokeStyle = col; x.lineCap = 'round'; x.lineWidth = R * .08;
  for (let i = 0; i < 12; i++) { const an = i / 12 * 7 + .2; x.beginPath(); x.moveTo(X + Math.cos(an) * R * .45, Y + Math.sin(an) * R * .45); x.lineTo(X + Math.cos(an) * R, Y + Math.sin(an) * R); x.stroke(); } x.restore(); }
function ring(X, Y, R, a, col = '#ffffff') { if (a <= 0) return; x.save(); x.globalAlpha = cl(a); x.strokeStyle = col; x.lineWidth = 14 * a + 2; x.beginPath(); x.arc(X, Y, R, 0, 7); x.stroke(); x.restore(); }
function speedLines(t, a = 1, dir = -1, col = '255,255,255') { x.save(); x.strokeStyle = `rgba(${col},${.5 * a})`; x.lineCap = 'round'; for (let i = 0; i < 18; i++) { const y = rnd(i) * H, l = 200 + rnd(i + 9) * 400, xx = ((rnd(i + 3) * W - dir * t * 3200) % (W + l) + W + l) % (W + l) - l;
  x.lineWidth = 3 + rnd(i + 5) * 5; x.beginPath(); x.moveTo(xx, y); x.lineTo(xx + l, y); x.stroke(); } x.restore(); }
function vignette(a, c = '10,0,30') { const G = x.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .95); G.addColorStop(0, `rgba(${c},0)`); G.addColorStop(1, `rgba(${c},${a})`); x.fillStyle = G; x.fillRect(0, 0, W, H); }
function sweatDrops(X, Y, t, s = 1) { x.fillStyle = '#8fd8ff'; x.strokeStyle = INK; x.lineWidth = 3; for (let i = 0; i < 3; i++) { const q = (t * 1.6 + i / 3) % 1, px = X + (i - 1) * 40 * s, py = Y + q * 60 * s; x.globalAlpha = 1 - q; x.beginPath(); x.moveTo(px, py - 14 * s); x.quadraticCurveTo(px + 10 * s, py + 4 * s, px, py + 8 * s); x.quadraticCurveTo(px - 10 * s, py + 4 * s, px, py - 14 * s); x.fill(); x.stroke(); } x.globalAlpha = 1; }

// ---------- персонажи ----------
const ST = (name, old) => name === 'rex' ? (old ? REX_OLD : REX) : name === 'mia' ? (old ? MIA_OLD : MIA) : CON;
const FX = (...f) => (x2, R, t) => f.forEach(g => g && g(x2, R, t));
function blinkFace(f, Tm, seed) { f = { ...f }; const bl = (Tm + seed * .7) % 3.6; if (!f.happyEyes && !(f.open > 1) && bl < .11) f.open = .04; return f; }
// фигура в экранных координатах: X,Y — точка между ступнями, k — масштаб (1 = 580px рост)
function fig(st, X, Y, k, p = {}, Tm = 0, seed = 0, o = {}) {
  p = { ...p }; p.face = blinkFace(p.face || EXPR.neutral, Tm, seed);
  if (!p.side && !o.still) { p.tilt = (p.tilt || 0) + Math.sin(Tm * 1.3 + seed) * 1.6; p.bob = (p.bob || 0) + Math.sin(Tm * 2.4 + seed * 1.7) * 2.5; }
  if (st.beard) p.headFx = FX(p.headFx, st.beard);
  const sc = st.scale || [1, 1];
  x.save(); x.translate(X, Y); if (o.rot) x.rotate(o.rot); x.scale(k * sc[0] * (o.sx || 1), k * sc[1] * (o.sy || 1)); if (o.flip) x.scale(-1, 1);
  if (p.side) drawSide(x, st, p); else drawHero(x, st, p); x.restore();
  return { head: [X, Y - 470 * k * sc[1]], k };
}
function shadow(X, Y, w) { const G = x.createRadialGradient(X, Y, 0, X, Y, w); G.addColorStop(0, 'rgba(40,20,70,.35)'); G.addColorStop(1, 'rgba(40,20,70,0)'); x.save(); x.translate(X, Y); x.scale(1, .18); x.fillStyle = G; x.beginPath(); x.arc(0, 0, w, 0, 7); x.fill(); x.restore(); }
const E = n => typeof n === 'string' ? (EXPR[n] || EXPR.neutral) : (n || EXPR.neutral);
const talkF = (f, Tm, on) => on ? { ...f, talk: .25 + .65 * Math.abs(Math.sin(Tm * 17)) * (Math.sin(Tm * 5.3) > -.6 ? 1 : 0) } : f;
const sideP = (dist, kind, face, amp = 1, cyc = 1) => ({ side: 1, gait: gait(dist / cyc * Math.PI * 2, kind, amp), face, turn: .85 });

// ---------- 2D-камера ----------
function cam(z, cx, cy, rot = 0, sh = 0, Tm = 0) { const jx = sh ? Math.sin(Tm * 91) * 14 * sh : 0, jy = sh ? Math.cos(Tm * 77) * 10 * sh : 0;
  x.setTransform(1, 0, 0, 1, 0, 0); x.translate(W / 2 + jx, H / 2 + jy); x.rotate(rot); x.scale(z, z); x.translate(-cx, -cy); }
const SPEED = 520; // px/с ближнего слоя за окном
const scrollAt = Tm => Tm * SPEED;
function seasonAt(o, k) { return o.to && k > .5 ? o.to : o.s || 'summer'; }

// ================= ВАГОН С ОКНОМ =================
const WIN = [300, 92, 1320, 520];
const SEAT = { rex: [600, 770, .74], mia: [1320, 770, .72], con: [1590, 880, 1.0] };
function carWall(dark) { x.fillStyle = '#c9849c'; x.fillRect(-400, -300, W + 800, H + 600);
  x.strokeStyle = 'rgba(120,60,90,.35)'; x.lineWidth = 3; for (const X of [150, 1770]) { x.strokeRect(X - 110, 120, 220, 560); }
  x.fillStyle = '#a7667f'; x.fillRect(-400, 800, W + 800, 600); x.fillStyle = '#b8325a'; x.fillRect(-400, 790, W + 800, 18);
  x.fillStyle = '#8f4a66'; x.fillRect(-400, 640, W + 800, 14); }
function windowView(o, Tm, k, rect = WIN) { const [L, T, Wd, Hd] = rect, s = seasonAt(o, k);
  x.save(); x.beginPath(); x.roundRect(L, T, Wd, Hd, 26); x.clip();
  scape(x, rect, s, scrollAt(Tm), Tm, { storm: o.storm, rain: o.rain || (s === 'night' && o.rainwin) });
  if (o.to) { const q = cl((k - .3) / .4); if (q > 0 && q < 1) passingTrain(x, rect, q); }
  // стекло: блик
  x.fillStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.moveTo(L + Wd * .55, T); x.lineTo(L + Wd * .7, T); x.lineTo(L + Wd * .5, T + Hd); x.lineTo(L + Wd * .35, T + Hd); x.fill();
  x.restore();
  x.strokeStyle = '#f2d9a8'; x.lineWidth = 18; x.beginPath(); x.roundRect(L, T, Wd, Hd, 26); x.stroke(); x.strokeStyle = OL; x.lineWidth = 4; x.beginPath(); x.roundRect(L - 9, T - 9, Wd + 18, Hd + 18, 32); x.stroke();
  x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(L + Wd / 2 - 5, T, 10, Hd); }
function curtains() { const C = '#5b2a9a', CD = '#43207a';
  for (const sgn of [-1, 1]) { const X0 = sgn < 0 ? 170 : 1750; x.save(); x.translate(X0, 0); x.scale(sgn, 1);
    const P = new Path2D(); P.moveTo(-60, 40); P.lineTo(170, 40); P.quadraticCurveTo(120, 300, 210, 430); P.quadraticCurveTo(150, 520, 200, 720); P.lineTo(-60, 720); P.closePath();
    x.fillStyle = C; x.fill(P); x.save(); x.clip(P); x.strokeStyle = CD; x.lineWidth = 10; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(-30 + i * 40, 40); x.quadraticCurveTo(i * 40 + 20, 400, -10 + i * 42, 720); x.stroke(); } x.restore(); x.strokeStyle = OL; x.lineWidth = 4; x.stroke(P);
    x.fillStyle = '#e8b84a'; x.strokeStyle = OL; x.lineWidth = 3; x.beginPath(); x.roundRect(40, 410, 180, 28, 14); x.fill(); x.stroke(); x.beginPath(); x.moveTo(200, 438); x.lineTo(186, 500); x.lineTo(214, 500); x.closePath(); x.fill(); x.stroke(); x.restore(); }
  // ламбрекен
  x.fillStyle = C; x.fillRect(80, 20, 1760, 70); x.strokeStyle = OL; x.lineWidth = 4; x.strokeRect(80, 20, 1760, 70);
  for (let i = 0; i < 12; i++) { const X = 80 + i * 1760 / 12; x.fillStyle = C; x.beginPath(); x.arc(X + 73, 88, 73, 0, Math.PI); x.fill(); x.stroke(); x.fillStyle = '#e8b84a'; x.beginPath(); x.moveTo(X, 86); x.lineTo(X - 9, 118); x.lineTo(X + 9, 118); x.closePath(); x.fill(); x.stroke(); }
  x.fillStyle = '#e8b84a'; x.fillRect(80, 16, 1760, 8); x.beginPath(); x.arc(960, 46, 22, 0, 7); x.fill(); x.stroke(); }
function bench(X, col = '#7b3fd0') { x.fillStyle = col; x.strokeStyle = OL; x.lineWidth = 4; x.beginPath(); x.roundRect(X - 190, 440, 380, 380, 40); x.fill(); x.stroke(); x.fillStyle = shadeC(col, .15); x.beginPath(); x.roundRect(X - 160, 470, 320, 300, 30); x.fill(); x.stroke(); }
function table(Tm, o) { const P = new Path2D(); P.moveTo(700, 640); P.lineTo(1220, 640); P.lineTo(1290, 800); P.lineTo(630, 800); P.closePath();
  x.fillStyle = '#f3ece4'; x.fill(P); x.strokeStyle = OL; x.lineWidth = 4; x.stroke(P); x.fillStyle = '#e4d9cf'; x.fillRect(630, 800, 660, 70); x.strokeRect(630, 800, 660, 70);
  x.fillStyle = '#f3ece4'; for (let i = 0; i < 33; i++) { x.beginPath(); x.arc(640 + i * 20, 870, 10, 0, Math.PI); x.fill(); x.stroke(); }
  for (const X of [760, 1160]) { x.fillStyle = '#e8b84a'; x.strokeStyle = OL; x.lineWidth = 3; x.beginPath(); x.ellipse(X, 735, 34, 9, 0, 0, 7); x.fill(); x.stroke(); x.fillRect(X - 5, 590, 10, 145); x.strokeRect(X - 5, 590, 10, 145);
    const S = new Path2D(); S.moveTo(X - 34, 600); S.lineTo(X - 22, 540); S.lineTo(X + 22, 540); S.lineTo(X + 34, 600); S.closePath(); x.fillStyle = '#e892b0'; x.fill(S); x.stroke(S);
    if (o.lamp || o.dark) { const G = x.createRadialGradient(X, 580, 0, X, 580, 260); G.addColorStop(0, 'rgba(255,215,140,.55)'); G.addColorStop(1, 'rgba(255,215,140,0)'); x.fillStyle = G; x.fillRect(X - 260, 320, 520, 520); } }
  if (!o.nocup) { x.fillStyle = '#ffffff'; x.strokeStyle = OL; x.lineWidth = 3.5; x.beginPath(); x.ellipse(960, 730, 70, 16, 0, 0, 7); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(918, 660); x.lineTo(926, 722); x.quadraticCurveTo(960, 736, 994, 722); x.lineTo(1002, 660); x.closePath(); x.fill(); x.stroke();
    x.beginPath(); x.arc(1010, 688, 18, -1.3, 1.3); x.stroke(); x.fillStyle = '#5a3424'; x.beginPath(); x.ellipse(960, 662, 41, 9, 0, 0, 7); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 4; for (let i = 0; i < 3; i++) { x.beginPath(); const ph = Tm * 2 + i; x.moveTo(945 + i * 15, 645); x.bezierCurveTo(935 + i * 15 + Math.sin(ph) * 10, 610, 955 + i * 15 - Math.sin(ph) * 10, 590, 945 + i * 15, 560); x.stroke(); } } }
function ticketProp(X, Y, s, rot) { x.save(); x.translate(X, Y); x.rotate(rot); x.scale(s, s); x.fillStyle = '#ffe9a8'; x.strokeStyle = OL; x.lineWidth = 3; x.beginPath(); x.roundRect(-60, -30, 120, 60, 6); x.fill(); x.stroke(); x.fillStyle = '#c0392b'; x.font = FONT(16); x.textAlign = 'center'; x.fillText('ONE WAY', 0, -4); x.fillStyle = OL; x.fillText('100 YRS', 0, 18); x.restore(); }
function notebook(X, Y, s, open = 0) { x.save(); x.translate(X, Y); x.scale(s, s); x.fillStyle = '#ffd36b'; x.strokeStyle = INK; x.lineWidth = 5; x.beginPath(); x.roundRect(-110, -80, 220, 160, 10); x.fill(); x.stroke();
  x.fillStyle = '#fffdf6'; x.beginPath(); x.roundRect(-96, -66, 192, 132, 6); x.fill(); x.stroke(); x.fillStyle = INK; x.font = FONT(26); x.textAlign = 'center'; ['REX', 'MIA', 'THE BUS'].forEach((w, i) => x.fillText(w, 0, -26 + i * 36)); x.restore(); }
const WCAM = {
  wide: [1, 960, 540], window: [1.32, 960, 340], rex: [2.25, 640, 470], mia: [2.25, 1290, 470], con: [1.9, 1540, 470], conclose: [2.8, 1560, 380],
  duo: [1.42, 960, 500], duo2: [1.4, 1110, 470], cup: [3.2, 960, 650], empty: [1.6, 1400, 520], seat: [2.4, 1320, 560],
};
function winShot(o, lt, d, Tm, alt) { const k = lt / d, who = o.who || ['rex', 'mia'];
  let cn = o.cam || 'wide'; if (alt === 1 && cn === 'duo') cn = (o.i % 2 ? 'rex' : 'mia'); else if (alt === 1 && cn === 'wide') cn = 'duo'; else if (alt === 2 && cn === 'wide') cn = 'window';
  let [z, cx, cy] = WCAM[cn] || WCAM.wide; z *= (1 + .05 * ease(k)) * (alt === 1 && ['rex', 'mia', 'con'].includes(cn) ? 1.12 : 1);
  cam(z, cx, cy, 0, 0, Tm); x.translate(0, Math.sin(Tm * 23) * 1.2);
  carWall(); windowView(o, Tm, k); curtains();
  const speaking = /"/.test(o.text || '');
  if (who.includes('rex') || who.includes('mia')) { bench(SEAT.rex[0], '#7b3fd0'); bench(SEAT.mia[0], '#7b3fd0'); }
  for (const nm of ['rex', 'mia']) { if (!who.includes(nm)) continue; const [X, Y, kk] = SEAT[nm];
    let f = E(o[nm] || 'neutral'); if (speaking && (cn === nm || o.spk === nm)) f = talkF(f, Tm, true);
    const p = { pose: nm === 'mia' && o.note ? 'hold' : 'idle', turn: nm === 'rex' ? .35 : -.35, face: f };
    if (nm === 'mia' && o.note) p.arms = { R: [[20, 70], [-40, 40], 'fist'], L: [[20, 70], [-40, 40], 'fist'] };
    x.save(); x.beginPath(); x.rect(-500, -500, W + 1000, 1170); x.clip(); fig(ST(nm, o.old), X, Y, kk, p, Tm, nm === 'rex' ? 1 : 4); x.restore();
    if (nm === 'mia' && o.note) notebook(X, Y - 300, .55); }
  if (o.ticket) ticketProp(1300, 600, 1.2, -.15);
  table(Tm, o);
  if (who.includes('con')) { const [X, Y, kk] = SEAT.con; let f = E(o.con || 'neutral'); if (speaking) f = talkF(f, Tm, true);
    const st = o.conold ? { ...CON, scale: [1.04, .98] } : CON;
    const p = { pose: o.pose || 'idle', turn: -.4, face: f, lean: o.conold ? 6 : 0, tilt: o.conold ? -4 : 0 };
    if (!o.pose) p.arms = { R: [[10, 82], [16, 162], 'fist'], L: [[30, 70], [40, 120], 'fist'] };
    shadow(X, Y, 160); fig(st, X, Y, kk, p, Tm, 9); }
  if (o.dark) { x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = `rgba(16,10,50,${o.dark})`; x.fillRect(0, 0, W, H); vignette(.6); }
}

// ================= ТРЕНИРОВОЧНЫЙ ВАГОН =================
function gymRoom(o, Tm, k) { const s = seasonAt(o, k), g = o.g || 1;
  x.fillStyle = '#8b97de'; x.fillRect(-300, -300, W + 600, H + 600); x.fillStyle = '#7480c8'; for (let i = 0; i < 12; i++) x.fillRect(-300 + i * 220, -300, 8, 1200);
  for (let i = 0; i < 3; i++) { const r = [180 + i * 560, 110, 440, 300]; x.save(); x.beginPath(); x.roundRect(...r, 20); x.clip(); scape(x, r, s, scrollAt(Tm), Tm, { noNear: 0 }); x.restore();
    x.strokeStyle = '#e9ecff'; x.lineWidth = 14; x.beginPath(); x.roundRect(...r, 20); x.stroke(); x.strokeStyle = OL; x.lineWidth = 4; x.beginPath(); x.roundRect(r[0] - 7, r[1] - 7, r[2] + 14, r[3] + 14, 24); x.stroke(); }
  x.fillStyle = '#5a5f99'; x.fillRect(-300, 820, W + 600, 600); x.fillStyle = '#4a4f88'; for (let i = 0; i < 14; i++) x.fillRect(-300 + i * 180, 820, 6, 600); x.fillStyle = '#ffd23a'; x.fillRect(-300, 812, W + 600, 10);
  const car = g >= 100 ? 10 : g >= 10 ? 5 : g >= 2 ? 2 : 1;
  x.fillStyle = '#2b2350'; x.strokeStyle = '#ffd23a'; x.lineWidth = 5; x.beginPath(); x.roundRect(80, 450, 400, 110, 16); x.fill(); x.stroke();
  x.font = FONT(44); x.fillStyle = '#ffd23a'; x.textAlign = 'center'; x.fillText(`CAR ${car}`, 280, 498); x.font = FONT(34); x.fillStyle = '#ffffff'; x.fillText(g > 1 ? `${g}× GRAVITY` : 'NORMAL GRAVITY', 280, 542);
  if (g > 1) { x.save(); x.globalAlpha = .18 + .1 * Math.sin(Tm * 6); x.strokeStyle = '#ffffff'; x.lineWidth = 6; for (let i = 0; i < 10; i++) { const X = 100 + i * 190, Y = ((Tm * 300 * Math.log10(g * 10) + i * 90) % 700) + 100; x.beginPath(); x.moveTo(X, Y); x.lineTo(X, Y + 60); x.lineTo(X - 14, Y + 44); x.moveTo(X, Y + 60); x.lineTo(X + 14, Y + 44); x.stroke(); } x.restore(); } }
function counter(n, X = 1600, Y = 240, lab = 'PUSH-UPS') { x.save(); x.translate(X, Y); x.fillStyle = '#ffffff'; x.strokeStyle = INK; x.lineWidth = 8; x.beginPath(); x.roundRect(-190, -110, 380, 220, 30); x.fill(); x.stroke();
  x.font = FONT(110); x.fillStyle = '#e2463c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), 0, -14); x.font = FONT(34); x.fillStyle = INK; x.fillText(lab, 0, 70); x.restore(); }
function pushupFig(st, X, Y, k, ph, face, Tm, fail = 0) { const dn = (1 - Math.cos(ph)) / 2, rot = (72 + 12 * dn) * Math.PI / 180;
  const p = { side: 1, turn: .85, face, gait: { legs: [[0, 0], [0, 0]], arms: [[75 - 30 * dn, 60 * dn], [72 - 30 * dn, 60 * dn]], lean: 0 } };
  fig(st, X, Y, k, p, Tm, 1, { rot }); }
function gymShot(o, lt, d, Tm, alt) { const k = lt / d, nm = o.who && o.who[0] === 'mia' ? 'mia' : 'rex', st = ST(nm, o.old);
  const z = alt === 1 ? 1.35 : 1.0 + .04 * ease(k), cx = alt === 1 ? 900 : 960, cy = alt === 1 ? 640 : 540;
  const ex = o.ex; let sh = 0;
  if (ex === 'punch') { const ph = (lt * (o.fast ? 7 : 3.5)) % 1; sh = ph < .15 ? .6 : 0; }
  cam(z, cx, cy, 0, sh, Tm); x.translate(0, Math.sin(Tm * 23) * 1.2); gymRoom(o, Tm, k);
  if (ex === 'pushup') { const n0 = o.n0 ?? 0, n1 = o.n1 ?? n0, rate = o.fast ? 3.2 : 1.1;
    if (o.fail) { const q = cl(lt / d); const ph = q < .7 ? Math.PI * .6 * (q / .7) : Math.PI; shadow(960, 830, 300);
      x.save(); if (q < .7) x.translate(Math.sin(Tm * 60) * 4, 0); pushupFig(st, 760, 830, .95, ph, q < .7 ? { ...EXPR.nervous, mouth: 'wavy' } : { ...EXPR.shock, open: .04, mouth: 'wavy' }, Tm); x.restore();
      if (q > .7) { label('0', 1600, 250, 200, back((q - .7) * 5), { color: '#e2463c' }); } else sweatDrops(1180, 560, Tm); }
    else { const ph = lt * rate * Math.PI * 2; shadow(960, 830, 300); pushupFig(st, 760, 830, .95, ph, o.fast ? { ...EXPR.angry, brow: .5 } : { ...EXPR.nervous, sweat: 0, mouth: 'flat' }, Tm);
      const n = Math.round(mix(n0, n1, cl(lt / d))) || Math.min(n1, Math.floor(lt * rate)); counter(o.finger ? `${n}` : n, 1600, 230, o.finger ? 'ONE FINGER' : 'PUSH-UPS');
      if (o.finger) label('☝', 1120, 760, 80, 1); } }
  else if (ex === 'heavywalk') { const g = o.g || 2, sq = 1 - Math.min(.22, Math.log10(g) * .1);
    if (o.fall) { const q = cl(lt / d), X = 600 + Math.min(q, .4) * 400; if (q < .45) fig(st, X, 830, .95, sideP(X, 'sneak', { ...EXPR.nervous, mouth: 'wavy' }, .8, .7), Tm, 1, { sy: sq });
      else { fig(st, 800, 840, .95, { side: 1, turn: .85, face: { ...EXPR.shock, open: .04, mouth: 'wavy' }, gait: { legs: [[0, 0], [10, 20]], arms: [[160, 10], [150, 20]], lean: 0 } }, Tm, 1, { rot: Math.PI / 2, sy: .85 });
        label(g >= 100 ? 'SPLAT.' : 'THUD.', 1100, 600, 110, back((q - .45) * 5), { color: '#ffd23a' }); x.setTransform(1, 0, 0, 1, 0, 0); flash(.4 - (q - .45) * 3); } }
    else { const sp = g >= 100 ? 60 : g >= 10 ? 140 : 180, X = 380 + lt * sp; shadow(X, 830, 160 * sq); fig(st, X, 830, .95, sideP(X, 'sneak', g >= 100 && o.s === 'winter' ? { ...EXPR.bored } : { ...EXPR.nervous, mouth: 'wavy' }, .7, .7), Tm, 1, { sy: sq }); if (g < 100 || o.s !== 'winter') sweatDrops(X + 40, 330, Tm); }
    if (g >= 100 && o.s === 'winter' && !o.fall) label('Z z z', 1300, 420, 70, 1, { color: '#ffffff', rot: -.1 }); }
  else if (ex === 'cup') { const tr = Math.sin(Tm * 40) * 5; shadow(960, 830, 160);
    fig(st, 960, 830, 1.05, { arms: { R: [[50, 60], [96 + tr * .3, -6 + tr], 'fist'], L: POSE.idle.R }, turn: .1, face: { ...EXPR.nervous, mouth: 'wavy', sweat: 1 }, after: x2 => { x2.save(); x2.translate(160 + tr * .3, -390 + tr); x2.fillStyle = 'rgba(180,225,255,.7)'; x2.strokeStyle = INK; x2.lineWidth = 5; x2.beginPath(); x2.moveTo(-30, -50); x2.lineTo(-24, 40); x2.lineTo(24, 40); x2.lineTo(30, -50); x2.closePath(); x2.fill(); x2.stroke(); x2.restore(); } }, Tm, 1, { sy: .86 });
    pill('= 1 BRICK', 1450, 330, 64, back(lt * 3), '#c0392b'); }
  else if (ex === 'lift') { const w = o.w || 1000, cyc = (lt * 1.1) % 1, up = cyc < .5 ? ease(cyc * 2) : 1 - ease((cyc - .5) * 2), ay = mix(-60, -150, up);
    shadow(960, 830, 220); const by = -374 + ay + 10;
    fig(st, 960, 830, 1.0, { arms: { R: [[58, mix(30, -62, up)], [64, ay], 'fist'], L: [[58, mix(30, -62, up)], [64, ay], 'fist'] }, bob: (1 - up) * 26, face: { ...EXPR.angry, brow: .8, mouth: up > .8 ? 'grin' : 'frown' },
      after: x2 => { x2.save(); x2.translate(0, by + (1 - up) * 26); x2.fillStyle = '#c9ccd8'; x2.strokeStyle = INK; x2.lineWidth = 5; x2.beginPath(); x2.roundRect(-330, -10, 660, 20, 10); x2.fill(); x2.stroke();
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { x2.fillStyle = i === 1 ? '#e2463c' : '#2b2350'; x2.beginPath(); x2.roundRect(s * (230 + i * 34) - 16, -90 + i * 8, 32, 180 - i * 16, 8); x2.fill(); x2.stroke(); }
        x2.font = FONT(40); x2.fillStyle = '#ffffff'; x2.textAlign = 'center'; x2.lineWidth = 8; x2.strokeStyle = INK; x2.strokeText(`${w} LB`, 0, -40); x2.fillText(`${w} LB`, 0, -40); x2.restore(); } }, Tm, 1);
    if (up > .9) { x.save(); burst(960, 260, 200, (up - .9) * 6); x.restore(); } }
  else if (ex === 'catch') { // стол, чашка падает, рука-молния
    const q = cl(lt / d), fallK = cl((q - .25) / .35), caught = q > .55;
    x.fillStyle = '#e8a45e'; x.strokeStyle = OL; x.lineWidth = 4; x.beginPath(); x.roundRect(1000, 640, 420, 30, 8); x.fill(); x.stroke(); x.fillRect(1030, 670, 20, 160); x.strokeRect(1030, 670, 20, 160); x.fillRect(1370, 670, 20, 160); x.strokeRect(1370, 670, 20, 160);
    shadow(820, 830, 160);
    const reach = caught ? 1 : 0, cupX = 1060, cupY = caught ? 720 : 610 + fallK * fallK * 200;
    fig(st, 820, 830, 1.0, { arms: { R: [[mix(10, 80, reach), mix(82, 40, reach)], [mix(16, 200, reach), mix(162, 60, reach)], reach ? 'open' : 'fist'], L: POSE.idle.R }, turn: .3, face: o.fast ? { ...EXPR.smug, open: .04 } : (caught ? EXPR.smug : { ...EXPR.neutral, look: [.8, .6] }) }, Tm, 4);
    x.save(); x.translate(cupX, cupY); x.rotate(caught ? 0 : fallK * 1.2); x.fillStyle = '#ffffff'; x.strokeStyle = OL; x.lineWidth = 4; x.beginPath(); x.moveTo(-32, -40); x.lineTo(-26, 30); x.lineTo(26, 30); x.lineTo(32, -40); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.arc(38, -8, 14, -1.3, 1.3); x.stroke(); x.restore();
    if (q > .5 && q < .62) { x.save(); x.strokeStyle = '#ffffff'; x.lineWidth = 8; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(820 + i * 30, 520 + i * 20); x.lineTo(1040, 700 + i * 6); x.stroke(); } x.restore(); }
    if (caught) { label(o.fast ? 'EYES CLOSED.' : '0.1 SEC', 1250, 300, 74, back((q - .55) * 5), { color: '#ffd23a', rot: -.06 }); } }
  else if (ex === 'punch') { const rate = o.fast ? 7 : 3.5, ph = (lt * rate) % 1, hit = ph < .2, bagA = Math.sin(lt * 5) * .25 + (hit ? .25 : 0);
    x.save(); x.translate(1180, 120); x.rotate(-bagA); x.strokeStyle = '#3a3f5c'; x.lineWidth = 8; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 260); x.stroke(); x.fillStyle = '#e2463c'; x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.roundRect(-90, 260, 180, 420, 70); x.fill(); x.stroke(); x.fillStyle = '#c4362e'; x.fillRect(-90, 400, 180, 30); x.restore();
    shadow(880, 830, 170);
    fig(st, 880, 830, 1.0, { side: 1, turn: .85, face: { ...EXPR.angry, brow: 1 }, gait: { legs: [[18, 10], [-16, 6]], arms: hit ? [[92, 0], [40, 90]] : [[40, 100], [70, 80]], lean: hit ? 14 : 6 } }, Tm, 1);
    if (hit) { ring(1110, 520, 60 + ph * 600, 1 - ph * 4); burst(1110, 520, 160, 1 - ph * 5); } label('POW!', 1400, 300, 96, hit ? 1 : 0, { color: '#ffd23a', rot: .15 }); }
  if (o.g && ex !== 'cup' && ex !== 'heavywalk') {} }

// ================= КРЫША ПОЕЗДА =================
const ROOFY = 780;
function trainCarSide(X0, Y, len, night) { x.fillStyle = '#b83246'; x.strokeStyle = OL; x.lineWidth = 5; x.beginPath(); x.rect(X0, Y, len, 340); x.fill(); x.stroke();
  x.fillStyle = '#f4e6c4'; x.fillRect(X0, Y + 40, len, 120); x.strokeRect(X0, Y + 40, len, 120);
  for (let i = 0; i < Math.floor(len / 190); i++) { x.fillStyle = night ? '#ffd86a' : '#9fd8ff'; x.beginPath(); x.roundRect(X0 + 40 + i * 190, Y + 55, 130, 90, 14); x.fill(); x.stroke(); }
  x.fillStyle = '#ffd23a'; x.fillRect(X0, Y + 175, len, 10); }
function roofBand(Tm) { x.fillStyle = '#5b5f9a'; x.strokeStyle = OL; x.lineWidth = 5; x.beginPath(); x.moveTo(-400, ROOFY + 20); x.quadraticCurveTo(960, ROOFY - 30, W + 400, ROOFY + 20); x.lineTo(W + 400, ROOFY + 60); x.lineTo(-400, ROOFY + 60); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#7277b8'; for (let i = -1; i < 5; i++) { x.beginPath(); x.roundRect(i * 520 + 80, ROOFY - 16, 160, 26, 8); x.fill(); x.stroke(); }
  trainCarSide(-400, ROOFY + 60, W + 800, 0); x.fillStyle = '#3a3f5c'; x.fillRect(1650, ROOFY - 10, 40, 400); }
function foe(X, Y, s, Tm, sw = 0, alpha = 1) { x.save(); x.globalAlpha = alpha; x.translate(X, Y); x.scale(s, s);
  const B = new Path2D(); B.moveTo(-170, 0); B.bezierCurveTo(-230, -300, -150, -620, 0, -640); B.bezierCurveTo(150, -620, 230, -300, 170, 0); B.closePath();
  x.fillStyle = '#2a1f5a'; x.fill(B); x.strokeStyle = '#14102e'; x.lineWidth = 8; x.stroke(B);
  for (const sg of [-1, 1]) { x.save(); x.translate(sg * 140, -430); x.rotate(sg * (.4 + (sg < 0 ? sw : 0) * 1.6)); x.fillStyle = '#2a1f5a'; x.beginPath(); x.roundRect(-38, 0, 76, 420, 38); x.fill(); x.stroke(); x.beginPath(); x.arc(0, 420, 62, 0, 7); x.fill(); x.stroke(); x.restore(); }
  for (let i = 0; i < 9; i++) { const ex = (rnd(i) - .5) * 220, ey = -520 + rnd(i + 3) * 240, bl = Math.sin(Tm * 3 + i * 2) > .95 ? .15 : 1; x.fillStyle = '#ffe14a'; x.beginPath(); x.ellipse(ex, ey, 16, 16 * bl, 0, 0, 7); x.fill(); x.fillStyle = '#14102e'; x.beginPath(); x.ellipse(ex + 3, ey, 6, 9 * bl, 0, 0, 7); x.fill(); }
  x.fillStyle = '#ffffff'; x.beginPath(); for (let i = 0; i < 8; i++) { x.moveTo(-90 + i * 24, -300); x.lineTo(-78 + i * 24, -270); x.lineTo(-66 + i * 24, -300); } x.fill(); x.restore(); }
function roofShot(o, lt, d, Tm, alt) { const k = lt / d, nm = 'rex', st = ST(nm, o.old), act = o.act || 'run';
  const curveRot = o.curve ? Math.sin(cl((k - .3) / .5) * Math.PI) * .09 : 0;
  const shake = o.shake ? Math.max(0, 1 - lt * 2) * 1.5 : (o.storm ? .15 : 0) + (act === 'throw' ? Math.max(0, .8 - lt) : 0);
  const z = alt === 1 ? 1.4 : alt === 2 ? 1.15 : 1, cx = alt === 1 ? 880 : 960, cy = alt === 1 ? 520 : 540, rr = (alt === 2 ? -.05 : 0) + curveRot;
  cam(z, cx, cy, rr, shake, Tm);
  const s = o.s || 'summer'; scape(x, [-500, -300, W + 1000, 1150 + 300], s, scrollAt(Tm) * 2.6, Tm, { storm: o.storm, noNear: 1 });
  roofBand(Tm);
  const face = o.old ? { ...EXPR.angry, brow: .6 } : EXPR.angry;
  const miaOn = o.who && o.who.includes('mia');
  // Мия
  if (miaOn) { const mx = o.race ? (o.lead ? 520 : 1240) : 560; const mst = ST('mia', o.old);
    if (act === 'fall') fig(mst, 1300, ROOFY, .85, sideP(Tm * 400, 'run', EXPR.laugh, 1, 1.64), Tm, 4);
    else if (act === 'lean') fig(mst, 600, ROOFY, .85, { side: 1, turn: .85, face: EXPR.smug, gait: { legs: [[24, 10], [-28, 4]], arms: [[60, 30], [40, 40]], lean: 26 } }, Tm, 4);
    else if (act === 'fight' || act === 'throw') fig(mst, 420, ROOFY, .85, { side: 1, turn: .85, face: { ...EXPR.neutral, look: [1, 0] }, gait: { legs: [[20, 10], [-22, 6]], arms: [[30, 40], [20, 50]], lean: 10 } }, Tm, 4);
    else fig(mst, mx, ROOFY, .85, sideP(Tm * 420 + 300, 'run', o.lead ? { ...EXPR.angry } : EXPR.smug, 1, 1.64), Tm, 4); }
  const RX = o.race && !o.lead && miaOn ? 760 : 900;
  if (act === 'run') { fig(st, RX, ROOFY, .95, sideP(Tm * 430, 'run', face, 1, 1.64), Tm, 1); speedLines(Tm, .6); }
  else if (act === 'stand') { const fo = o.foe; fig(st, 860, ROOFY, .95, { side: 1, turn: .85, face: fo ? EXPR.shock : { ...EXPR.nervous, mouth: 'wavy' }, gait: { legs: [[14, 20], [-24, 8]], arms: [[150, 20], [130, 30]], lean: -16 + Math.sin(Tm * 9) * 3 } }, Tm, 1); speedLines(Tm, 1);
    if (fo) foe(1450, ROOFY + 20, 1.05, Tm, 0, ease(lt * 2)); }
  else if (act === 'fall') { const q = cl(lt / .5); fig(st, 900 - q * 120, ROOFY, .95, { side: 1, turn: .85, face: { ...EXPR.shock, mouth: 'wavy' }, gait: { legs: [[-20, 10], [30, 60]], arms: [[170, 10], [150, 20]], lean: 0 } }, Tm, 1, { rot: -q * Math.PI / 2 });
    speedLines(Tm, 1); if (q >= 1) label('OOF', 640, 520, 90, back((lt - .5) * 4), { color: '#ffd23a' }); }
  else if (act === 'lean') { fig(st, 960, ROOFY, .95, { side: 1, turn: .85, face: { ...EXPR.smug, mouth: 'flat' }, gait: { legs: [[24, 12], [-30, 4]], arms: [[60, 30], [40, 40]], lean: 26 + Math.sin(Tm * 7) * 2 } }, Tm, 1); speedLines(Tm, 1); }
  else if (act === 'fight') { const sw = (Math.sin(lt * 4.2) + 1) / 2, dodge = Math.sin(lt * 4.2 + .6);
    foe(1420, ROOFY + 20, 1.05, Tm, sw);
    fig(st, 880 + dodge * 40, ROOFY, .95, { side: 1, turn: .85, face: { ...face, look: [.6, -.4] }, gait: { legs: [[26, 14], [-28, 6]], arms: [[70, 50], [50, 60]], lean: 18 + dodge * 18 } }, Tm, 1);
    if (sw > .85) { label('WHOOSH', 1100, 360, 70, 1, { color: '#ffffff', rot: -.2 }); } }
  else if (act === 'throw') { const q = cl(lt / d), fx = 1420 + (o.off ? ease(q) * 900 : q * 120), fy = ROOFY + 20 - (o.off ? Math.sin(q * Math.PI) * 500 : 0), fr = o.off ? q * 3 : q * .3;
    x.save(); x.translate(fx, fy); x.rotate(fr); foe(0, 0, 1.05 * (1 - q * .3), Tm, 1); x.restore();
    fig(st, 960, ROOFY, .95, { side: 1, turn: .85, face: { ...face, mouth: 'grin' }, gait: { legs: [[34, 10], [-36, 4]], arms: [[100, -10], [95, 0]], lean: 34 } }, Tm, 1);
    if (q < .3) { burst(1200, 480, 260, 1 - q * 3.3); ring(1200, 480, 80 + q * 1200, 1 - q * 3); } speedLines(Tm, 1); }
  else if (act === 'lantern') { fig(st, 960, ROOFY, 1.0, { side: 1, turn: .85, face: { ...EXPR.neutral, open: .45 }, gait: { legs: [[8, 4], [-8, 4]], arms: [[70, -10], [6, 14]], lean: 0 },
      after: x2 => { x2.save(); x2.translate(150, -330); x2.scale(1.1, 1.1); lantern(x2, 1, Tm); x2.restore(); } }, Tm, 1); speedLines(Tm, .5); }
  x.setTransform(1, 0, 0, 1, 0, 0);
  if (s === 'tunnel') vignette(.85, '0,0,0'); else if (o.storm) vignette(.5);
}

// ================= ПОЕЗД СНАРУЖИ =================
function locomotive(X, Y, night, Tm) { x.fillStyle = '#9a2234'; x.strokeStyle = OL; x.lineWidth = 6; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + 360, Y); x.quadraticCurveTo(X + 470, Y + 20, X + 480, Y + 340); x.lineTo(X, Y + 340); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#f4e6c4'; x.fillRect(X, Y + 40, 360, 120); x.strokeRect(X, Y + 40, 360, 120); x.fillStyle = night ? '#ffd86a' : '#9fd8ff'; x.beginPath(); x.roundRect(X + 380, Y + 50, 70, 100, 12); x.fill(); x.stroke();
  x.fillStyle = '#2b2350'; x.beginPath(); x.roundRect(X + 120, Y - 90, 60, 90, 8); x.fill(); x.stroke();
  x.fillStyle = '#fff6c0'; x.beginPath(); x.arc(X + 470, Y + 250, 22, 0, 7); x.fill(); x.stroke();
  if (night) { const G = x.createRadialGradient(X + 480, Y + 250, 0, X + 480, Y + 250, 600); G.addColorStop(0, 'rgba(255,240,180,.5)'); G.addColorStop(1, 'rgba(255,240,180,0)'); x.fillStyle = G; x.fillRect(X + 480, Y - 350, 1200, 1200); }
  for (let i = 0; i < 6; i++) { const q = (Tm * .9 + i / 6) % 1; x.fillStyle = `rgba(255,255,255,${.85 - q * .8})`; x.beginPath(); x.arc(X + 150 - q * 700, Y - 110 - q * 160 + Math.sin(i) * 20, 40 + q * 90, 0, 7); x.fill(); } }
function wheels(X0, Y, n, Tm) { for (let i = 0; i < n; i++) { const X = X0 + i * 160; x.save(); x.translate(X, Y); x.rotate(Tm * 12); x.fillStyle = '#2b2350'; x.strokeStyle = OL; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 44, 0, 7); x.fill(); x.stroke(); x.strokeStyle = '#8b8fb8'; x.lineWidth = 6; x.beginPath(); x.moveTo(-36, 0); x.lineTo(36, 0); x.moveTo(0, -36); x.lineTo(0, 36); x.stroke(); x.restore(); } }
function trainShot(o, lt, d, Tm, alt) { const k = lt / d, s = o.night ? 'night' : (o.s || 'summer'), night = s === 'night' || o.night;
  const z = alt === 1 ? 1.25 : mix(1.08, 1, ease(k)), cx = alt === 1 ? 1200 : 960;
  cam(z, cx, 540, 0, 0, Tm);
  scape(x, [-300, -200, W + 600, 1200], s === 'tunnel' ? 'night' : s, scrollAt(Tm) * 1.4, Tm, { storm: o.storm, rain: o.rain, noNear: 1 });
  if (o.night && o.s === 'winter') { x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(-300, 820, W + 600, 300); }
  x.fillStyle = '#7a6a5a'; x.fillRect(-300, 930, W + 600, 30); x.fillStyle = '#4a3f3a'; for (let i = -2; i < 30; i++) x.fillRect(((i * 90 - scrollAt(Tm) * 1.4) % (W + 600) + W + 600) % (W + 600) - 300, 925, 26, 40);
  x.fillStyle = '#c9ccd8'; x.fillRect(-300, 920, W + 600, 8);
  const bx = 980 + Math.sin(Tm * .5) * 30, by = 560;
  for (let i = 0; i < 4; i++) { trainCarSide(bx - 260 - (i + 1) * 640, by, 620, night); x.fillStyle = '#5b5f9a'; x.strokeStyle = OL; x.lineWidth = 4; x.beginPath(); x.roundRect(bx - 260 - (i + 1) * 640, by - 26, 620, 30, 12); x.fill(); x.stroke(); wheels(bx - 260 - (i + 1) * 640 + 90, by + 360, 4, Tm); }
  locomotive(bx - 240, by, night, Tm); wheels(bx - 150, by + 360, 3, Tm);
  x.setTransform(1, 0, 0, 1, 0, 0); if (o.storm) vignette(.5); }

// ================= ТОННЕЛЬ =================
function tunnelShot(o, lt, d, Tm, alt) { const k = lt / d; cam(1 + .06 * k, 960, 540, 0, o.big ? .2 : 0, Tm);
  scape(x, [-200, -100, W + 400, H + 200], 'tunnel', scrollAt(Tm) * 2, Tm);
  // рамка окна вагона силуэтом
  x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#05040c'; x.fillRect(0, 0, W, 70); x.fillRect(0, H - 150, W, 150); x.fillRect(0, 0, 120, H); x.fillRect(W - 120, 0, 120, H);
  if (o.eyes) { const n = o.big ? 14 : 9; for (let i = 0; i < n; i++) { const ap = cl((lt - i * .12) * 3); if (ap <= 0) continue; const ex = 260 + rnd(i + (o.big ? 50 : 0)) * 1400, ey = 180 + rnd(i + 20) * 600, r = (o.big ? 34 : 18) * (1 + rnd(i + 4)), bl = Math.sin(Tm * 2.3 + i * 1.7) > .93 ? .1 : 1;
    x.save(); x.globalAlpha = ap; x.shadowColor = '#ffd23a'; x.shadowBlur = 30; x.fillStyle = '#ffe14a'; x.beginPath(); x.ellipse(ex, ey, r * 1.4, r * bl, 0, 0, 7); x.fill(); x.shadowBlur = 0; x.fillStyle = '#100c20'; x.beginPath(); x.ellipse(ex, ey, r * .4, r * .9 * bl, 0, 0, 7); x.fill(); x.restore(); }
    if (o.big && lt > .6) { x.save(); x.globalAlpha = cl((lt - .6) * 2); x.fillStyle = '#ffffff'; x.beginPath(); for (let i = 0; i < 16; i++) { x.moveTo(560 + i * 50, 760); x.lineTo(585 + i * 50, 820); x.lineTo(610 + i * 50, 760); } x.fill(); x.restore(); } }
  if (o.light) { const q = ease(k * 1.2); const R = 40 + q * 1400; const G = x.createRadialGradient(960, 520, 0, 960, 520, R); G.addColorStop(0, 'rgba(255,255,245,1)'); G.addColorStop(.7, 'rgba(255,255,230,.9)'); G.addColorStop(1, 'rgba(255,255,230,0)'); x.fillStyle = G; x.fillRect(0, 0, W, H); }
  vignette(.7, '0,0,0'); }

// ================= ПЕРРОН =================
function cityBack(morning, Tm) { if (morning) { scape(x, [-200, -100, W + 400, 900], 'spring', 0, Tm, { noNear: 1 }); return; }
  const G = x.createLinearGradient(0, 0, 0, 760); G.addColorStop(0, '#141743'); G.addColorStop(1, '#3d3a7a'); x.fillStyle = G; x.fillRect(-200, -200, W + 400, 1000);
  for (let i = 0; i < 16; i++) { const X = -150 + i * 140, h = 180 + rnd(i) * 260; x.fillStyle = i % 2 ? '#262a5c' : '#2e3268'; x.fillRect(X, 700 - h, 130, h); x.fillStyle = '#ffd86a'; for (let j = 0; j < 12; j++) if (rnd(i * 20 + j) < .4) x.fillRect(X + 16 + (j % 3) * 38, 720 - h + Math.floor(j / 3) * 50, 20, 26); } }
function platformBase(morning, Tm, rails = 1) { x.fillStyle = morning ? '#8a7a6a' : '#3a3550'; x.fillRect(-300, 690, W + 600, 90); if (rails) { x.fillStyle = '#c9ccd8'; x.fillRect(-300, 712, W + 600, 8); x.fillRect(-300, 752, W + 600, 8); }
  x.fillStyle = morning ? '#d9d4e2' : '#6f6a8a'; x.fillRect(-300, 780, W + 600, 400); x.fillStyle = '#ffd23a'; x.fillRect(-300, 790, W + 600, 18); x.strokeStyle = OL; x.lineWidth = 4; x.strokeRect(-300, 780, W + 600, 400);
  // фонарь
  x.fillStyle = '#2b2350'; x.fillRect(240, 260, 22, 540); x.beginPath(); x.roundRect(200, 230, 100, 50, 10); x.fill(); if (!morning) { const G = x.createRadialGradient(250, 300, 0, 250, 300, 380); G.addColorStop(0, 'rgba(255,220,140,.5)'); G.addColorStop(1, 'rgba(255,220,140,0)'); x.fillStyle = G; x.fillRect(-150, -80, 800, 900); }
  // табличка автобуса
  x.fillStyle = '#3a3f5c'; x.fillRect(1700, 380, 14, 420); x.fillStyle = '#2f9e44'; x.strokeStyle = OL; x.lineWidth = 4; x.beginPath(); x.roundRect(1630, 320, 160, 110, 14); x.fill(); x.stroke(); x.font = FONT(46); x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText('BUS 9', 1710, 392); }
function bus(X, Y, s = 1) { x.save(); x.translate(X, Y); x.scale(s, s); x.fillStyle = '#ffc21f'; x.strokeStyle = OL; x.lineWidth = 6; x.beginPath(); x.roundRect(-380, -300, 760, 290, 40); x.fill(); x.stroke(); x.fillStyle = '#9fd8ff'; for (let i = 0; i < 5; i++) { x.beginPath(); x.roundRect(-340 + i * 140, -260, 110, 100, 12); x.fill(); x.stroke(); }
  x.fillStyle = '#2b2350'; for (const wx of [-240, 240]) { x.beginPath(); x.arc(wx, -10, 50, 0, 7); x.fill(); x.stroke(); } x.font = FONT(44); x.fillStyle = INK; x.textAlign = 'center'; x.fillText('9', 330, -100); x.restore(); }
function bigTrain(X, night, doorOpen = 0) { trainCarSide(X - 1400, 360, 1400, night); trainCarSide(X + 20, 360, 1400, night); x.fillStyle = '#5b5f9a'; x.strokeStyle = OL; x.lineWidth = 5; x.beginPath(); x.roundRect(X - 1400, 330, 2820, 34, 12); x.fill(); x.stroke();
  if (doorOpen) { x.fillStyle = '#ffe9a6'; x.strokeStyle = OL; x.lineWidth = 5; x.beginPath(); x.rect(X - 90, 400, 180, 300 * 1); x.fill(); x.stroke(); const G = x.createRadialGradient(X, 560, 0, X, 560, 400); G.addColorStop(0, `rgba(255,220,140,${.5 * doorOpen})`); G.addColorStop(1, 'rgba(255,220,140,0)'); x.fillStyle = G; x.fillRect(X - 400, 200, 800, 800); }
  else { x.fillStyle = '#9a2234'; x.strokeStyle = OL; x.lineWidth = 5; x.beginPath(); x.rect(X - 90, 400, 180, 300); x.fill(); x.stroke(); x.beginPath(); x.moveTo(X, 400); x.lineTo(X, 700); x.stroke(); } }
function rain(Tm, a = 1) { x.save(); x.strokeStyle = `rgba(200,215,255,${.45 * a})`; x.lineWidth = 3; for (let i = 0; i < 160; i++) { const X = rnd(i) * (W + 200) - 100, Y = ((rnd(i + 5) * H + Tm * 1300) % (H + 100)) - 50; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - 10, Y + 34); x.stroke(); } x.restore(); }
function platformShot(o, lt, d, Tm, alt) { const k = lt / d, morning = o.tod === 'morning', act = o.act, rx = 760;
  let z = 1 + .05 * ease(k), cx = 960, cy = 540;
  if (act === 'conclose') { z = 2.6; cx = 1080; cy = 380; } if (act === 'phone') { z = 1; } if (act === 'lantern') { z = mix(1.4, 2.2, ease(k)); cx = 820; cy = 420; } if (act === 'note') { z = 1.5; cx = 900; cy = 470; }
  if (alt === 1 && !['phone', 'conclose', 'lantern'].includes(act)) { z *= 1.35; cx = act === 'con' ? 1050 : 820; cy = 460; }
  cam(z, cx, cy, 0, 0, Tm);
  if (act === 'phone') { cityBack(0, Tm); platformBase(0, Tm); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = 'rgba(10,10,40,.5)'; x.fillRect(0, 0, W, H);
    x.save(); x.translate(960, 600 + Math.sin(Tm * 2) * 6); x.rotate(-.06); x.fillStyle = '#f6f5fc'; x.strokeStyle = INK; x.lineWidth = 8; x.beginPath(); x.roundRect(-40, 200, 200, 300, 60); x.fill(); x.stroke();
    x.fillStyle = '#1d1738'; x.beginPath(); x.roundRect(-220, -380, 440, 760, 50); x.fill(); x.stroke(); x.fillStyle = '#3a4fd0'; x.beginPath(); x.roundRect(-196, -350, 392, 700, 34); x.fill();
    x.font = FONT(120); x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText('9:00', 0, -150); x.font = FONT(40); x.fillText('PM', 0, -90);
    x.strokeStyle = '#fff'; x.lineWidth = 8; x.strokeRect(-90, 30, 160, 80); x.fillRect(70, 55, 14, 30); const bl = Math.sin(Tm * 8) > 0; x.fillStyle = '#ff4d5e'; if (bl) x.fillRect(-84, 36, 10, 68);
    x.font = FONT(70); x.fillStyle = '#ff4d5e'; x.fillText('2%', 0, 210); x.restore(); rain(Tm); return; }
  cityBack(morning, Tm);
  const tr = act === 'arrive' ? mix(2600, 960, 1 - Math.pow(1 - cl(k * 1.1), 3)) : 960;
  const trainOn = !['wait', 'busgone', 'bus', 'empty'].includes(act) && !(morning && act === 'note');
  platformBase(morning, Tm, act !== 'empty' || k < .4);
  if (act === 'empty') { x.save(); x.globalAlpha = 1 - cl(k * 2.5); bigTrain(960, !morning, 0); x.restore(); }
  if (trainOn) bigTrain(tr, !morning, ['con', 'conclose', 'board', 'step', 'turn', 'lantern'].includes(act) ? 1 : 0);
  if (act === 'arrive' && !morning) { x.save(); x.globalAlpha = .5; x.fillStyle = '#fff6c0'; x.beginPath(); x.moveTo(tr + 1420, 600); x.lineTo(tr + 2600, 400); x.lineTo(tr + 2600, 900); x.fill(); x.restore(); }
  if (act === 'con' || act === 'conclose') { const st = CON; fig(st, 1060, 760, act === 'conclose' ? .78 : .78, { pose: 'idle', arms: { R: [[40, 70], [60, 140], 'fist'], L: POSE.idle.R }, turn: -.3, face: act === 'conclose' ? talkF(EXPR.smugTalk, Tm, true) : EXPR.neutral,
      after: x2 => { x2.save(); x2.translate(120, -230); lantern(x2, 1.2, Tm); x2.restore(); } }, Tm, 9); }
  if (act === 'busgone') { bus(1200 + lt * 700, 790, 1 - lt * .1); }
  if (act === 'bus') { bus(mix(-600, 1300, 1 - Math.pow(1 - cl(k * 1.3), 3)), 800, 1); }
  // РЕКС
  const rexWet = !morning;
  if (act === 'wait' || act === 'busgone' || act === 'arrive' || act === 'con') { const f = act === 'arrive' || act === 'con' ? EXPR.shock : act === 'busgone' ? { ...EXPR.sad, mouth: 'o' } : EXPR.sad;
    shadow(rx, 800, 150); fig(REX, rx, 800, .78, { pose: act === 'busgone' ? 'point' : 'idle', turn: act === 'busgone' ? .5 : act === 'con' || act === 'arrive' ? .45 : 0, face: f }, Tm, 1); }
  if (act === 'conclose') fig(REX, 600, 820, .8, { turn: .5, face: EXPR.nervous }, Tm, 1);
  if (act === 'board' || act === 'step') { const X = act === 'board' ? mix(700, 980, cl(k * 1.2)) : mix(960, 700, cl(k * 1.2)); x.save(); if (act === 'board' && k > .75) x.globalAlpha = 1 - cl((k - .75) * 4);
    shadow(X, 800, 150); fig(REX, X, 800, .78, { ...sideP(X, 'walk', act === 'board' ? { ...EXPR.smug, mouth: 'smile' } : EXPR.happy, 1, .96), side: act === 'board' ? 1 : -1 }, Tm, 1); x.restore(); }
  if (act === 'bus' || act === 'note' || act === 'turn' || act === 'empty' || act === 'lantern') { const tn = act === 'turn' ? mix(.3, -.7, ease(k * 1.5)) : act === 'empty' ? -.6 : .2;
    const f = act === 'empty' ? EXPR.shock : act === 'lantern' ? { ...EXPR.happy, blush: .3 } : act === 'turn' ? EXPR.happy : EXPR.happy;
    shadow(rx, 800, 150); fig(REX, rx, 800, .78, { arms: act === 'empty' || act === 'lantern' ? { R: [[30, 70], [40, 140], 'fist'], L: POSE.idle.R } : undefined, pose: 'idle', turn: tn, face: f,
      after: act === 'empty' || act === 'lantern' ? (x2 => { x2.save(); x2.translate(110, -240); lantern(x2, act === 'lantern' ? 1 : .6, Tm); x2.restore(); }) : undefined }, Tm, 1);
    if (act === 'note') { shadow(1040, 800, 150); fig(MIA, 1040, 800, .76, { arms: { R: [[50, 20], [70, -60], 'fist'], L: [[50, 20], [70, -60], 'fist'] }, turn: -.3, face: EXPR.happy }, Tm, 4); notebook(1040, 340, .8); } }
  if (morning) { const G = x.createRadialGradient(1700, 100, 0, 1700, 100, 900); G.addColorStop(0, 'rgba(255,230,150,.45)'); G.addColorStop(1, 'rgba(255,230,150,0)'); x.fillStyle = G; x.fillRect(-300, -300, W + 600, H + 600); }
  x.setTransform(1, 0, 0, 1, 0, 0); if (o.rain) rain(Tm);
  if (o.title) { const q = back((lt - .3) * 2); x.fillStyle = `rgba(10,8,40,${.45 * cl(lt * 2)})`; x.fillRect(0, 300, W, 300);
    label('WHAT IF YOU TRAINED FOR', W / 2, 390, 84, q, { color: '#ffffff' }); label('100 YEARS ON A TRAIN?', W / 2, 500, 110, back((lt - .6) * 2), { color: '#ffd23a' }); } }

// ================= КАРТОЧКИ =================
function cardBg(c1, c2) { const G = x.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, W * .7); G.addColorStop(0, c1); G.addColorStop(1, c2); x.fillStyle = G; x.fillRect(0, 0, W, H);
  x.save(); x.globalAlpha = .08; x.fillStyle = '#ffffff'; for (let i = 0; i < 18; i++) { x.beginPath(); x.arc(rnd(i) * W, rnd(i + 30) * H, 30 + rnd(i + 2) * 90, 0, 7); x.fill(); } x.restore(); }
const BGS = [['#6f4be8', '#2a1a86'], ['#3fb0ff', '#1f5ad0'], ['#ff8a5a', '#c8324a'], ['#4fc06a', '#1f7a4a'], ['#ffb84a', '#e06a2a'], ['#8a6fe0', '#3a2a90']];
function ticket(X, Y, s, rot, lines, stamp, worn) { x.save(); x.translate(X, Y); x.rotate(rot); x.scale(s, s);
  x.fillStyle = worn ? '#f1dca0' : '#ffe9a8'; x.strokeStyle = INK; x.lineWidth = 8; x.beginPath(); x.roundRect(-460, -240, 920, 480, 24); x.fill(); x.stroke();
  x.setLineDash([16, 14]); x.beginPath(); x.moveTo(240, -230); x.lineTo(240, 230); x.stroke(); x.setLineDash([]);
  x.fillStyle = '#b83246'; x.beginPath(); x.roundRect(-460, -240, 920, 90, [24, 24, 0, 0]); x.fill(); x.stroke(); x.font = FONT(56); x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText('THE LONG LINE', 0, -176);
  x.textAlign = 'left'; lines.forEach((l, i) => { x.font = FONT(i === lines.length - 1 ? 50 : 44); x.fillStyle = i === lines.length - 1 ? '#b83246' : INK; x.fillText(l, -420, -70 + i * 72); });
  x.save(); x.translate(350, 0); x.rotate(-Math.PI / 2); x.font = FONT(48); x.fillStyle = INK; x.textAlign = 'center'; x.fillText('ONE WAY', 0, 16); x.restore();
  if (stamp > 0) { x.save(); x.translate(60, 120); x.rotate(-.2); const sc = 1 + (1 - back(stamp)) * 1.4; x.scale(sc, sc); x.globalAlpha = cl(stamp * 3); x.strokeStyle = '#e2342e'; x.lineWidth = 12; x.beginPath(); x.roundRect(-230, -70, 460, 140, 20); x.stroke(); x.font = FONT(80); x.fillStyle = '#e2342e'; x.textAlign = 'center'; x.fillText(worn ? 'RIDE #2' : '100 YEARS', 0, 28); x.restore(); }
  if (worn) { x.globalAlpha = .25; x.fillStyle = '#8a6a3a'; for (let i = 0; i < 30; i++) { x.beginPath(); x.arc((rnd(i) - .5) * 900, (rnd(i + 4) - .5) * 460, 6 + rnd(i + 8) * 18, 0, 7); x.fill(); } x.globalAlpha = 1; }
  x.restore(); }
function cardShot(o, lt, d, Tm) { x.setTransform(1, 0, 0, 1, 0, 0); const kind = o.kind || 'text', k = lt / d, bi = (o.i || 0) % BGS.length;
  if (kind === 'black') { x.fillStyle = '#05040c'; x.fillRect(0, 0, W, H); const str = String(o.big || ''), n = Math.floor(cl(lt / 1.2) * str.length); label(str.slice(0, n), W / 2, H / 2, 110, 1, { color: '#ffffff' }); return; }
  if (kind === 'ticket' || kind === 'ticket2') { cardBg('#3a2f6b', '#141238'); const worn = kind === 'ticket2';
    if (worn) ticket(W / 2 - 90, H / 2 - 50, .95, -.1, ['PASSENGER: REX', 'DEPARTS 9:00 PM', 'SEAT 7'], 0, 0);
    ticket(W / 2 + (worn ? 90 : 0), H / 2 + (worn ? 50 : 0), back(lt * 2) * (worn ? .95 : 1.05), worn ? .06 : -.04, worn ? ['PASSENGER: REX', 'DEPARTS 9:00 PM', 'SEAT 7'] : ['DEPARTS 9:00 PM', 'ARRIVES 6:00 AM', 'TRAVEL TIME:'], cl((lt - (worn ? 1.5 : 2.2)) * 2), worn);
    if (worn && lt > 2.2) label('SAME NAME.', W / 2, 960, 90, back((lt - 2.2) * 3), { color: '#ffd23a' }); return; }
  if (kind === 'rule') { cardBg('#6f4be8', '#2a1a86'); pill(`RULE ${o.n}`, W / 2, 170, 64, back(lt * 4), '#e2463c');
    label(String(o.big || ''), W / 2, H * .47, 170, back((lt - .2) * 3), { color: '#ffd23a' }); label(String(o.sub || ''), W / 2, H * .7, 90, back((lt - .6) * 3), { color: '#ffffff' });
    const st = o.n === 3 ? REX : CON; x.save(); x.translate(W * .88, H + 40); x.scale(.85, .85); drawHero(x, st, { pose: 'point', turn: -.5, face: EXPR.smugTalk }); x.restore(); return; }
  if (kind === 'cars') { cardBg('#3fb0ff', '#1f5ad0'); const G = [1, 2, 3, 5, 8, 12, 20, 35, 60, 100];
    for (let i = 0; i < 10; i++) { const a = back((lt - i * .12) * 4); if (a <= 0) continue; const X = 140 + i * 170, Y = 560; x.save(); x.translate(X, Y); x.scale(a, a); const c = `hsl(${200 - i * 22},80%,${60 - i * 2}%)`;
      x.fillStyle = c; x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.roundRect(-75, -70, 150, 140, 16); x.fill(); x.stroke(); x.fillStyle = '#2b2350'; x.beginPath(); x.arc(-40, 80, 18, 0, 7); x.arc(40, 80, 18, 0, 7); x.fill();
      x.font = FONT(30); x.fillStyle = '#fff'; x.textAlign = 'center'; x.lineWidth = 6; x.strokeText(`${i + 1}`, 0, -20); x.fillText(`${i + 1}`, 0, -20); x.font = FONT(G[i] >= 100 ? 40 : 36); x.strokeText(`${G[i]}×`, 0, 30); x.fillText(`${G[i]}×`, 0, 30); x.restore(); }
    label('GRAVITY PER CAR', W / 2, 220, 90, back(lt * 3), { color: '#ffffff' }); label('100× = a feather hits like a bowling ball', W / 2, 860, 50, back((lt - 1.4) * 3), { color: '#ffd23a' }); return; }
  if (kind === 'num') { cardBg(...BGS[(bi + 2) % BGS.length]); const str = String(o.big || ''), num = parseFloat(str.replace(/,/g, ''));
    let shown = str; if (!isNaN(num) && /^[\d,]+$/.test(str.split(' ')[0].replace('x', ''))) { const v = Math.round(num * ease(cl(lt / 1.2))); shown = v.toLocaleString('en-US') + str.replace(/^[\d,]+/, ''); }
    label(shown, W / 2, H * .45, 220, back(lt * 3), { color: '#ffd23a' }); label(String(o.sub || ''), W / 2, H * .72, 80, back((lt - .5) * 3), { color: '#ffffff' }); return; }
  if (kind === 'cta') { cardBg('#6f4be8', '#2a1a86'); label('WHAT WOULD YOU', W * .42, 260, 100, back(lt * 3), { color: '#ffffff' }); label('TRAIN FOR?', W * .42, 390, 130, back((lt - .3) * 3), { color: '#ffd23a' });
    const q = back((lt - .8) * 3); x.save(); x.translate(W * .42, H * .68); x.scale(q, q); x.fillStyle = '#ffffff'; x.strokeStyle = INK; x.lineWidth = 10; x.beginPath(); x.roundRect(-300, -110, 600, 200, 40); x.fill(); x.stroke();
    x.fillStyle = INK; for (let i = -1; i <= 1; i++) { x.beginPath(); x.arc(i * 120, -10, 26, 0, 7); x.fill(); } x.restore(); pill('COMMENT ▼', W * .42, H * .88, 56, q, '#e2463c');
    x.save(); x.translate(W * .84, H + 30); x.scale(1.05, 1.05); drawHero(x, REX, { pose: 'point', turn: -.5, face: talkF(EXPR.smugTalk, Tm, true), after: x2 => { x2.save(); x2.translate(-150, -260); lantern(x2, .8, Tm); x2.restore(); } }); x.restore(); return; }
  if (kind === 'sub') { cardBg('#ff6a5a', '#b8324a'); const press = lt > 1.4 && lt < 1.7; x.save(); x.translate(W / 2, H * .45); const s = press ? .92 : back(lt * 3); x.scale(s, s);
    x.fillStyle = lt > 1.55 ? '#7a7f98' : '#e2342e'; x.strokeStyle = INK; x.lineWidth = 10; x.beginPath(); x.roundRect(-330, -90, 660, 180, 40); x.fill(); x.stroke(); x.font = FONT(80); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(lt > 1.55 ? 'SUBSCRIBED ✓' : 'SUBSCRIBE', 0, 6); x.restore();
    label('1 SECOND = 1 WHOLE DAY', W / 2, H * .75, 80, back((lt - 2) * 3), { color: '#ffd23a' }); return; }
  // text
  cardBg(...BGS[bi]); label(String(o.big || ''), W / 2, H * .44, 170, back(lt * 3), { color: '#ffd23a' }); label(String(o.sub || ''), W / 2, H * .66, 84, back((lt - .5) * 3), { color: '#ffffff' });
}
// ================= ФИНАЛЬНАЯ ЗАСТАВКА =================
function endShot(lt, Tm) { trainShot({ s: 'summer' }, lt, 16, Tm, 0); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = `rgba(20,14,60,${.55 * cl(lt)})`; x.fillRect(0, 0, W, H);
  label('NEXT STOP:', W / 2, 170, 80, back(lt * 2), { color: '#ffffff' }); label('YOUR NEXT VIDEO', W / 2, 270, 96, back((lt - .3) * 2), { color: '#ffd23a' });
  for (const [X, i] of [[560, 0], [1360, 1]]) { const a = back((lt - .6 - i * .2) * 2); x.save(); x.translate(X, 600); x.scale(a, a); x.fillStyle = 'rgba(255,255,255,.12)'; x.strokeStyle = '#ffffff'; x.lineWidth = 8; x.setLineDash([24, 16]); x.beginPath(); x.roundRect(-330, -190, 660, 380, 30); x.fill(); x.stroke(); x.restore(); } }

// ================= ДИСПЕТЧЕР =================
const SH = [];
for (const l of LINES) { const o = { ...l.o, text: l.text, i: l.i }, d = l.next - l.start;
  const split = o.type === 'card' ? 1 : Math.max(1, Math.min(3, Math.round(d / 2.1)));
  for (let j = 0; j < split; j++) SH.push({ t0: l.start + d * j / split, d: d / split, o, alt: j, line: l }); }
SH[0].t0 = 0;
function clockTag(o, lt) { if (!o.clockY) return; const a = back(lt * 3); x.save(); x.translate(70, H - 120); x.scale(a, a); x.font = FONT(78); x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  x.lineWidth = 14; x.strokeStyle = INK; x.strokeText(`YEAR ${o.clockY}`, 0, 0); x.fillStyle = '#ffffff'; x.fillText(`YEAR ${o.clockY}`, 0, 0);
  const s = `${o.clockT} OUTSIDE`, n = Math.floor(cl((lt - .3) / .8) * s.length); x.font = FONT(38); x.lineWidth = 9; x.strokeText(s.slice(0, n), 4, 54); x.fillStyle = '#ffd23a'; x.fillText(s.slice(0, n), 4, 54); x.restore(); }
function shotAt(t) { let lo = 0, hi = SH.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (SH[m].t0 <= t) lo = m; else hi = m - 1; } return lo; }
function renderAt(t) {
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.filter = 'none';
  const last = LINES[LINES.length - 1];
  if (t >= last.end + .8 && t >= last.start + 3) { const lt = t - (last.end + .8); if (lt >= 0 && last.next - last.end > 3) { endShot(lt, t); return; } }
  const i = shotAt(t), sh = SH[i], lt = t - sh.t0, d = sh.d, o = sh.o;
  x.save();
  if (o.type === 'win') winShot(o, lt, d, t, sh.alt); else if (o.type === 'gym') gymShot(o, lt, d, t, sh.alt); else if (o.type === 'roof') roofShot(o, lt, d, t, sh.alt);
  else if (o.type === 'train') trainShot(o, lt, d, t, sh.alt); else if (o.type === 'tunnel') tunnelShot(o, lt, d, t, sh.alt); else if (o.type === 'platform') platformShot(o, lt, d, t, sh.alt); else cardShot(o, lt, d, t);
  x.restore(); x.setTransform(1, 0, 0, 1, 0, 0);
  const llt = t - sh.line.start; if (o.clockY) clockTag(o, llt);
  // короткая вспышка-склейка при смене строки на карточку/тоннель — темп
  if (sh.alt === 0 && lt < .08 && (o.type === 'card')) flash(.25 - lt * 3);
}
window.frame = t => renderAt(t);
window.SHOTS = SH.map(s => +s.t0.toFixed(2));
window.done = true;
