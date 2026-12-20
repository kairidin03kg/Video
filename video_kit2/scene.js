// Кит — 60 с. Каждый кадр — чистая функция времени t.
const W = 1920, H = 1080, FPS = 30, DUR = 60, FY = 960;
const cv = document.getElementById('c'), X = cv.getContext('2d');
const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const HLc = mk(), HL = HLc.getContext('2d'), TMPc = mk(), TMP = TMPc.getContext('2d');
const KIT = makeKit(HL), ROB = makeRobot(HL), INK = '#17151d';
const EV = []; window.EV = EV;

// ---------- утилиты ----------
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const eio = x => (x = cl(x), x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
const eout = x => (x = cl(x), 1 - (1 - x) ** 3);
const ein = x => (x = cl(x), x * x * x);
const eback = x => { x = cl(x); const c = 1.6; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
const mix = (a, b, w) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * w) : a + (b - a) * w;
const seg = (t, a, b) => cl((t - a) / (b - a));
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let q = Math.imul(s ^ s >>> 15, 1 | s); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
const tri = (t, c, w) => cl(1 - Math.abs(t - c) / w);

// ---------- позы Кита ----------
const IDLE = { aN: [-.13, -.05], aF: [.13, .05], lN: [-.05, -.02], lF: [.05, .02] };
const GUARD = { aN: [.3, 2.95], aF: [.12, 3.05], lN: [-.26, -.08], lF: [.24, .08] };
const DUCK = { aN: [.6, 2.6], aF: [.4, 2.8], lN: [1.05, -.45], lF: [.7, -.8] };
const PUN = { F: [1.5, 1.56], N: [1.47, 1.52] };
function P(base, extra) { return Object.assign({}, base, extra || {}); }
function blend(p, q, w) { const r = Object.assign({}, p); for (const k of ['aN', 'aF', 'lN', 'lF']) r[k] = mix(p[k], q[k], w); return r; }
function penv(t, t0) { const d = t - t0; if (d < 0) return 0; if (d < .07) return eout(d / .07); if (d < .12) return 1; if (d < .28) return 1 - eio((d - .12) / .16); return 0; }
function ground(o) { // ноги на полу: поднимаем/опускаем тело так, чтобы нижняя стопа касалась пола
  const ext = (l, k) => 80 * (k ? k[0] : 1) * Math.cos(l[0]) + 76 * (k ? k[1] : 1) * Math.cos(l[1]);
  o.lift = (o.lift || 0) + (156 - Math.max(ext(o.lN, o.klN), ext(o.lF, o.klF))); return o;
}
function walkSide(ph, a) {
  const lt = p => .42 * Math.sin(p), ls = p => .42 * Math.sin(p) - .75 * Math.max(0, Math.cos(p));
  return { lN: mix(IDLE.lN, [lt(ph), ls(ph)], a), lF: mix(IDLE.lF, [lt(ph + Math.PI), ls(ph + Math.PI)], a), aN: mix(IDLE.aN, [-.38 * Math.sin(ph), -.38 * Math.sin(ph) + .35], a), aF: mix(IDLE.aF, [.38 * Math.sin(ph), .38 * Math.sin(ph) + .35], a), lift: -7 * Math.cos(ph) ** 2 * a, walkPhase: ph };
}
function runSide(ph) {
  const th = p => .8 * Math.sin(p), sh = p => th(p) - .25 - 1.25 * Math.max(0, Math.sin(p - 1.9));
  return { view: 2, lN: [th(ph), sh(ph)], lF: [th(ph + Math.PI), sh(ph + Math.PI)], aN: [-.95 * Math.sin(ph), -.95 * Math.sin(ph) + 1.5], aF: [.95 * Math.sin(ph), .95 * Math.sin(ph) + 1.5], lean: .2, lift: -16 * Math.abs(Math.cos(ph)), headTilt: .05, fist: true, walkPhase: ph };
}
function walkFront(ph) {
  const up = p => Math.max(0, Math.sin(p));
  return { view: 0, lN: [-.04, -.03], lF: [.04, .03], klN: [1 - .3 * up(ph), 1], klF: [1 - .3 * up(ph + Math.PI), 1],
    aN: [-.1 - .05 * Math.sin(ph), -.05], aF: [.1 - .05 * Math.sin(ph), .05], kaN: [1, 1 - .45 * up(ph + Math.PI)], kaF: [1, 1 - .45 * up(ph)],
    lift: -5 * Math.abs(Math.cos(ph)), headTilt: .04 * Math.sin(ph), walkPhase: ph };
}
const BLINK_T = [1.95, 9.1, 11.4, 16.0, 23.3, 27.0, 31.0, 36.0, 41.2, 54.6, 58.2];
const blinkAt = t => BLINK_T.reduce((m, b) => Math.max(m, tri(t, b + .07, .07)), 0);
function kitBase(t, extra) { return Object.assign({ x: 0, y: FY, s: 1, view: 1, expr: 'neutral', lean: 0, lift: 0, headTilt: 0, fist: false, look: [0, 0], blink: blinkAt(t), sway: .12 * Math.sin(t * 7), sweatT: t }, IDLE, extra || {}); }

// ---------- камера ----------
function setCam(ctx, c) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(W / 2 + (c.sx || 0), H / 2 + (c.sy || 0)); ctx.rotate(c.r || 0); ctx.scale(c.z, c.z); ctx.translate(-c.x, -c.y); }
function shakeAt(t, list) { let sx = 0, sy = 0; for (const [ts, A, d = 9] of list) if (t > ts && t < ts + 1) { const u = t - ts, a = A * Math.exp(-u * d); sx += a * Math.sin(u * 61); sy += a * Math.cos(u * 47); } return [sx, sy]; }
const SHAKES = [[.42, 26], [13.12, 16], [14.0, 10], [20.75, 22], [44.3, 24], [46.35, 14], [49.45, 34, 6], [52.0, 30, 5]];
const handheld = t => [6 * Math.sin(t * 1.3) + 3 * Math.sin(t * 2.9), 4 * Math.sin(t * 1.7 + 1) + 2 * Math.sin(t * 3.7)];

// ---------- свет по локациям ----------
const LIGHT = {
  arenaRed: { tint: 'rgba(40,60,140,.18)', shade: 'rgba(20,10,60,.45)', rim: 'rgba(255,60,50,.95)', rimD: [6, -2], key: 1, grade: 'rgba(255,60,60,.12)' },
  arenaCold: { tint: 'rgba(120,150,220,.12)', shade: 'rgba(20,25,70,.42)', rim: 'rgba(220,235,255,.9)', rimD: [-5, -3], key: -1, grade: 'rgba(120,160,255,.12)' },
  corridor: { tint: 'rgba(180,255,220,.08)', shade: 'rgba(20,40,50,.35)', rim: 'rgba(210,255,240,.85)', rimD: [0, -5], key: 0, grade: 'rgba(140,255,210,.08)' },
  corridorRed: { tint: 'rgba(255,90,70,.12)', shade: 'rgba(40,10,30,.4)', rim: 'rgba(255,90,70,.95)', rimD: [0, -5], key: 0, grade: 'rgba(255,70,60,.14)' },
  dawn: { tint: 'rgba(255,170,100,.14)', shade: 'rgba(60,30,95,.4)', rim: 'rgba(255,190,120,.95)', rimD: [-6, -2], key: -1, grade: 'rgba(255,160,100,.22)' },
  snow: { tint: 'rgba(200,220,255,.12)', shade: 'rgba(60,80,140,.35)', rim: 'rgba(255,255,255,.9)', rimD: [-5, -3], key: -1, grade: 'rgba(200,220,255,.14)' },
  gymDay: { tint: 'rgba(255,200,140,.1)', shade: 'rgba(40,40,100,.38)', rim: 'rgba(255,220,170,.9)', rimD: [-6, -2], key: -1, grade: 'rgba(255,190,130,.14)' },
  night: { tint: 'rgba(60,90,200,.2)', shade: 'rgba(10,15,50,.5)', rim: 'rgba(255,190,120,.9)', rimD: [4, -5], key: 1, grade: 'rgba(80,110,220,.2)' }
};

// ---------- слой персонажа со светом и контровым ----------
function charLayer(cam, L, drawFn, cx, trail) {
  HL.setTransform(1, 0, 0, 1, 0, 0); HL.clearRect(0, 0, W, H); setCam(HL, cam);
  if (trail) trail.forEach(([fn, a]) => { HL.globalAlpha = a; fn(); }); HL.globalAlpha = 1;
  drawFn();
  HL.globalCompositeOperation = 'source-atop';
  HL.fillStyle = L.tint; HL.fillRect(-4000, -4000, 9000, 9000);
  if (L.key !== 0 && cx != null) { const g = HL.createLinearGradient(cx - 30 * L.key, 0, cx + 50 * L.key, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, L.shade); HL.fillStyle = g; HL.fillRect(-4000, -4000, 9000, 9000); }
  else { const g = HL.createLinearGradient(0, -400, 0, 1400); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, L.shade); HL.fillStyle = g; HL.fillRect(-4000, -4000, 9000, 9000); }
  HL.globalCompositeOperation = 'source-over';
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  X.filter = `drop-shadow(${L.rimD[0] * cam.z * .6}px ${L.rimD[1] * cam.z * .6}px 0px ${L.rim})`; X.drawImage(HLc, 0, 0); X.filter = 'none';
  X.restore();
}
const drawKit = (o) => KIT.draw(Object.assign({ shadow: false }, o));
function kitCX(o) { return o.x + Math.sin(o.lean || 0) * 200 * o.s; }
function floorShadow(o, k = 1) { const sl = Math.abs(Math.sin(o.lean || 0)), air = Math.max(0, -(o.lift || 0)) / 400; X.fillStyle = `rgba(5,5,15,${.45 * k * (1 - air * .7)})`; X.beginPath(); X.ellipse(kitCX(o), o.y + 10 * o.s, (75 + 190 * sl) * o.s * (1 - air * .4), 13 * o.s, 0, 0, 7); X.fill(); }

// ---------- частицы и эффекты (мир) ----------
function dust(x, y, t0, t, n = 26, sc = 1, col = '210,200,215', seed = 1) {
  const d = t - t0; if (d < 0 || d > 2.2) return; const R = rng(seed);
  for (let i = 0; i < n; i++) { const a = Math.PI * (.05 + .9 * R()), sp = (250 + 650 * R()) * sc, life = 1.2 + R(); if (d > life) { R(); continue; }
    const u = d / life, dd = eout(d / life) * sp * .9;
    const px = x + Math.cos(a) * dd * (R() < .5 ? -1 : 1), py = y - Math.sin(a) * dd * .35 - 20 * sc * u, r = (25 + 60 * R()) * sc * (.4 + u);
    X.fillStyle = `rgba(${col},${.55 * (1 - u)})`; X.beginPath(); X.arc(px, py, r, 0, 7); X.fill(); }
}
function sparks(x, y, t0, t, n = 30, sc = 1, seed = 2) {
  const d = t - t0; if (d < 0 || d > 1) return; const R = rng(seed); X.save(); X.globalCompositeOperation = 'lighter'; X.lineCap = 'round';
  for (let i = 0; i < n; i++) { const a = R() * Math.PI * 2, sp = (400 + 1100 * R()) * sc, life = .3 + .6 * R(); if (d > life) continue; const u = d / life;
    const px = x + Math.cos(a) * sp * d, py = y + Math.sin(a) * sp * d + 900 * d * d; const vx = Math.cos(a) * sp, vy = Math.sin(a) * sp + 1800 * d;
    X.strokeStyle = `rgba(255,${180 + 60 * R()},90,${1 - u})`; X.lineWidth = 4 * sc; X.beginPath(); X.moveTo(px, py); X.lineTo(px - vx * .025, py - vy * .025); X.stroke(); }
  X.restore();
}
function burst(x, y, d, k, col = '255,245,210') { if (d < 0 || d > .2) return; const a = 1 - d / .2, r = (40 + 260 * eout(d / .2)) * k; X.save(); X.translate(x, y); X.fillStyle = `rgba(${col},${a})`; X.strokeStyle = `rgba(23,21,29,${a})`; X.lineWidth = 5; X.beginPath(); for (let i = 0; i < 20; i++) { const an = i / 20 * Math.PI * 2, rr = i % 2 ? r * .45 : r; X.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } X.closePath(); X.fill(); X.stroke(); X.restore(); }
function speedStreak(x0, y0, x1, y1, a = .7, w = 8) { X.strokeStyle = `rgba(255,255,255,${a})`; X.lineWidth = w; X.lineCap = 'round'; X.beginPath(); X.moveTo(x0, y0); X.lineTo(x1, y1); X.stroke(); }
function dizzy(x, y, t) { for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1, px = x + Math.cos(a) * 70, py = y + Math.sin(a) * 18; X.save(); X.translate(px, py); X.rotate(t * 3); X.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 6 : 15, an = j / 10 * Math.PI * 2; X.lineTo(Math.cos(an) * r, Math.sin(an) * r); } X.closePath(); X.fillStyle = '#ffd34d'; X.fill(); X.strokeStyle = INK; X.lineWidth = 3; X.stroke(); X.restore(); } }
const MOTES = Array.from({ length: 90 }, (_, i) => { const R = rng(100 + i); return [R(), R(), R(), R()]; });
function motes(t, x0, x1, y0, y1, col = '255,240,220') { MOTES.forEach(([a, b, s, p]) => { const x = x0 + a * (x1 - x0) + Math.sin(t * .6 + p * 9) * 25, y = y0 + ((b * (y1 - y0) + t * 14 * (s + .2)) % (y1 - y0)); X.fillStyle = `rgba(${col},${.15 + .5 * s})`; X.beginPath(); X.arc(x, y, 1 + 2.4 * s, 0, 7); X.fill(); }); }

// ---------- локации ----------
function arena(t, red, cam) {
  X.fillStyle = red ? '#0b0a12' : '#0e1220'; X.fillRect(-3000, -2000, 8000, 5000);
  // задняя стена: панели
  for (let i = -14; i < 22; i++) { const x = i * 160; X.fillStyle = i % 2 ? (red ? '#17131f' : '#18202f') : (red ? '#1c1726' : '#1d2638'); X.fillRect(x, -600, 158, 1240); X.fillStyle = 'rgba(0,0,0,.35)'; X.fillRect(x + 150, -600, 8, 1240); }
  // боковые лампы
  for (const lx of [-600, 260, 2300, 3100]) { const c = red ? '255,50,40' : '150,190,255'; const g = X.createRadialGradient(lx, 120, 5, lx, 120, 420); g.addColorStop(0, `rgba(${c},.55)`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(lx - 420, -300, 840, 840); X.fillStyle = red ? '#ff6a5a' : '#dfe9ff'; X.fillRect(lx - 60, 105, 120, 26); X.strokeStyle = INK; X.lineWidth = 4; X.strokeRect(lx - 60, 105, 120, 26); }
  // пол
  const g = X.createLinearGradient(0, 640, 0, 1400); g.addColorStop(0, red ? '#1d1320' : '#1a2233'); g.addColorStop(1, red ? '#080609' : '#070a12'); X.fillStyle = g; X.fillRect(-3000, 640, 8000, 1600);
  X.strokeStyle = INK; X.lineWidth = 5; X.beginPath(); X.moveTo(-3000, 640); X.lineTo(5000, 640); X.stroke();
  // ринг-круг на полу
  X.strokeStyle = red ? 'rgba(255,70,60,.55)' : 'rgba(170,200,255,.45)'; X.lineWidth = 6; X.beginPath(); X.ellipse(1000, 900, 900, 170, 0, 0, 7); X.stroke(); X.lineWidth = 3; X.beginPath(); X.ellipse(1000, 900, 700, 130, 0, 0, 7); X.stroke();
  // отражения ламп на полу
  for (const lx of [-600, 260, 2300, 3100]) { const c = red ? '255,60,50' : '150,190,255'; const g2 = X.createLinearGradient(0, 660, 0, 1100); g2.addColorStop(0, `rgba(${c},.25)`); g2.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g2; X.fillRect(lx - 70, 660, 140, 440); }
  // прожектор сверху
  X.save(); X.globalCompositeOperation = 'screen'; const sp = X.createLinearGradient(0, -300, 0, 1000); sp.addColorStop(0, 'rgba(220,235,255,.32)'); sp.addColorStop(1, 'rgba(220,235,255,.04)'); X.fillStyle = sp;
  X.beginPath(); X.moveTo(900, -300); X.lineTo(1150, -300); X.lineTo(1750, 1000); X.lineTo(300, 1000); X.closePath(); X.fill();
  const pool = X.createRadialGradient(1020, 930, 20, 1020, 930, 700); pool.addColorStop(0, 'rgba(230,240,255,.35)'); pool.addColorStop(1, 'rgba(230,240,255,0)'); X.fillStyle = pool; X.beginPath(); X.ellipse(1020, 930, 760, 190, 0, 0, 7); X.fill(); X.restore();
  // туман
  for (let i = 0; i < 5; i++) { const fx = ((i * 700 + t * 30) % 4200) - 1200; const fg = X.createRadialGradient(fx, 700, 50, fx, 700, 500); fg.addColorStop(0, red ? 'rgba(120,40,60,.18)' : 'rgba(110,140,200,.15)'); fg.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = fg; X.fillRect(fx - 500, 300, 1000, 800); }
}
function gym(t, night, rain) {
  const g = X.createLinearGradient(0, -400, 0, 700); g.addColorStop(0, night ? '#151a33' : '#4a5677'); g.addColorStop(1, night ? '#232a4b' : '#7d86a3'); X.fillStyle = g; X.fillRect(-2000, -2000, 6000, 2700);
  // окно
  const wx = -140, wy = 60, ww = 620, wh = 560;
  const wg = X.createLinearGradient(wx, wy, wx + ww, wy + wh); wg.addColorStop(0, night ? '#0e1736' : '#fff0c8'); wg.addColorStop(1, night ? '#1d2c5c' : '#ffbf80'); X.fillStyle = wg; X.fillRect(wx, wy, ww, wh);
  if (night && rain) { X.strokeStyle = 'rgba(170,200,255,.35)'; X.lineWidth = 2; const R = rng(9); for (let i = 0; i < 60; i++) { const x = wx + R() * ww, y = wy + ((R() * wh + t * 900) % wh); X.beginPath(); X.moveTo(x, y); X.lineTo(x - 6, y + 30); X.stroke(); } if (tri(t, 34.0, .08) > 0 || tri(t, 34.25, .05) > 0) { X.fillStyle = 'rgba(230,240,255,.9)'; X.fillRect(wx, wy, ww, wh); } }
  X.fillStyle = '#262236'; for (let i = 0; i <= 4; i++) X.fillRect(wx + i * ww / 4 - 8, wy, 16, wh); for (let j = 0; j <= 3; j++) X.fillRect(wx, wy + j * wh / 3 - 8, ww, 16);
  X.strokeStyle = INK; X.lineWidth = 5; X.strokeRect(wx - 8, wy - 8, ww + 16, wh + 16);
  // полка с гантелями
  X.fillStyle = '#2b2838'; X.fillRect(1700, 520, 520, 24); for (let i = 0; i < 6; i++) { X.fillStyle = '#111'; X.beginPath(); X.arc(1740 + i * 85, 500, 22, 0, 7); X.fill(); }
  const fg = X.createLinearGradient(0, 700, 0, 1400); fg.addColorStop(0, night ? '#20223a' : '#5b5f78'); fg.addColorStop(1, night ? '#0b0c18' : '#2a2c3c'); X.fillStyle = fg; X.fillRect(-2000, 700, 6000, 1300);
  X.strokeStyle = 'rgba(0,0,0,.25)'; X.lineWidth = 2; for (let i = -30; i < 50; i++) { X.beginPath(); X.moveTo(960 + i * 45, 700); X.lineTo(960 + (i - 9) * 220, 1600); X.stroke(); }
  X.strokeStyle = INK; X.lineWidth = 5; X.beginPath(); X.moveTo(-2000, 700); X.lineTo(4000, 700); X.stroke();
  X.save(); X.globalCompositeOperation = 'screen';
  if (!night) { X.fillStyle = 'rgba(255,200,140,.35)'; for (let i = 0; i < 4; i++) { const x0 = 520 + i * 240; X.beginPath(); X.moveTo(x0, 740); X.lineTo(x0 + 200, 740); X.lineTo(x0 + 360, 900); X.lineTo(x0 + 140, 900); X.closePath(); X.fill(); }
    for (let i = 0; i < 4; i++) { const rg = X.createLinearGradient(0, 100, 1200, 1000); rg.addColorStop(0, 'rgba(255,215,160,.2)'); rg.addColorStop(1, 'rgba(255,215,160,0)'); X.fillStyle = rg; X.beginPath(); X.moveTo(wx + 150 * i + 40, wy + 50 * i); X.lineTo(wx + 150 * i + 130, wy + 50 * i); X.lineTo(1500 + i * 90, 1100); X.lineTo(1200 + i * 90, 1100); X.closePath(); X.fill(); } }
  else { X.strokeStyle = INK; X.lineWidth = 4; X.beginPath(); X.moveTo(1150, -500); X.lineTo(1150, 40); X.stroke(); const lg = X.createRadialGradient(1150, 720, 20, 1150, 900, 600); lg.addColorStop(0, 'rgba(255,200,130,.45)'); lg.addColorStop(1, 'rgba(255,200,130,0)'); X.fillStyle = lg; X.beginPath(); X.moveTo(1120, 60); X.lineTo(1180, 60); X.lineTo(1700, 1150); X.lineTo(600, 1150); X.closePath(); X.fill(); }
  X.restore();
  if (night) { X.beginPath(); X.moveTo(1105, 70); X.lineTo(1195, 70); X.lineTo(1175, 40); X.lineTo(1125, 40); X.closePath(); X.fillStyle = '#3b3550'; X.fill(); X.strokeStyle = INK; X.lineWidth = 4; X.stroke(); X.fillStyle = '#fff3d6'; X.beginPath(); X.ellipse(1150, 72, 24, 7, 0, 0, 7); X.fill(); }
}
function bag(t, phi, px = 1330) {
  X.save(); X.translate(px, -60); X.rotate(-phi); X.strokeStyle = INK; X.lineWidth = 6; X.beginPath(); X.moveTo(0, 0); X.lineTo(0, 420); X.stroke();
  X.beginPath(); X.roundRect(-60, 420, 120, 300, 50); X.fillStyle = '#8c3a3f'; X.fill(); X.stroke(); X.save(); X.clip(); X.fillStyle = '#5a2228'; X.fillRect(10, 400, 70, 340); X.fillStyle = '#2a2232'; X.fillRect(-60, 510, 120, 14); X.fillRect(-60, 630, 120, 14); X.restore(); X.restore();
}
function ballMachine(x, y, lamp) {
  X.strokeStyle = INK; X.lineWidth = 6; X.beginPath(); X.moveTo(x - 60, y); X.lineTo(x, y - 200); X.lineTo(x + 60, y); X.moveTo(x, y - 200); X.lineTo(x, y); X.stroke();
  X.save(); X.translate(x, y - 260); X.beginPath(); X.roundRect(-90, -70, 180, 130, 26); X.fillStyle = '#3e7a63'; X.fill(); X.stroke(); X.fillStyle = '#2c5a48'; X.fillRect(30, -66, 56, 122);
  X.beginPath(); X.arc(95, -5, 34, 0, 7); X.fillStyle = '#1b1b24'; X.fill(); X.stroke();
  X.beginPath(); X.moveTo(-40, -70); X.lineTo(-40, -110); X.stroke();
  if (lamp > .05) { const g = X.createRadialGradient(-40, -125, 2, -40, -125, 120); g.addColorStop(0, `rgba(255,240,140,${.8 * lamp})`); g.addColorStop(1, 'rgba(255,240,140,0)'); X.fillStyle = g; X.fillRect(-160, -245, 240, 240); }
  X.beginPath(); X.arc(-40, -125, 20, 0, 7); X.fillStyle = lamp > .05 ? `rgb(255,${200 + 55 * lamp},${90 + 120 * lamp})` : '#4a4630'; X.fill(); X.stroke(); X.restore();
}
function tennisBall(x, y, vx, vy) { X.strokeStyle = 'rgba(220,255,120,.5)'; X.lineWidth = 16; X.lineCap = 'round'; X.beginPath(); X.moveTo(x, y); X.lineTo(x - vx * .05, y - vy * .05); X.stroke(); X.beginPath(); X.arc(x, y, 17, 0, 7); X.fillStyle = '#d8f24a'; X.fill(); X.strokeStyle = INK; X.lineWidth = 4; X.stroke(); X.strokeStyle = '#fff'; X.lineWidth = 2.5; X.beginPath(); X.arc(x - 8, y, 12, -1, 1); X.stroke(); }
function corridor(t, speed, red) { // экранная перспектива
  const vx = 960, vy = 470;
  X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = red ? '#120a10' : '#0c1416'; X.fillRect(0, 0, W, H);
  const proj = (x, y, z) => [vx + x / z, vy + y / z];
  // стены, пол, потолок
  const quad = (pts, c) => { X.beginPath(); pts.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath(); X.fillStyle = c; X.fill(); };
  const zf = 8, zn = .35;
  quad([proj(-500, 520, zn), proj(500, 520, zn), proj(500, 520, zf), proj(-500, 520, zf)], red ? '#2a1418' : '#1e2a2a');
  quad([proj(-500, -420, zn), proj(500, -420, zn), proj(500, -420, zf), proj(-500, -420, zf)], red ? '#1a0c10' : '#101a1c');
  quad([proj(-500, -420, zn), proj(-500, 520, zn), proj(-500, 520, zf), proj(-500, -420, zf)], red ? '#24121a' : '#182424');
  quad([proj(500, -420, zn), proj(500, 520, zn), proj(500, 520, zf), proj(500, -420, zf)], red ? '#2c161c' : '#1c2a2a');
  // шкафчики и лампы, едут на камеру
  const off = (t * speed) % 1.2;
  for (let i = 12; i >= 0; i--) { const z = i * 1.2 + 1.2 - off; if (z < zn + .05) continue; const fade = cl(1 - z / zf);
    for (const s of [-1, 1]) { const a = proj(500 * s, -300, z), b = proj(500 * s, 480, z), c = proj(500 * s, 480, z + .8), d = proj(500 * s, -300, z + .8); X.beginPath(); X.moveTo(a[0], a[1]); X.lineTo(b[0], b[1]); X.lineTo(c[0], c[1]); X.lineTo(d[0], d[1]); X.closePath(); X.fillStyle = red ? `rgba(110,40,50,${.7 * fade})` : `rgba(60,110,110,${.7 * fade})`; X.fill(); X.strokeStyle = `rgba(0,0,0,${.8 * fade})`; X.lineWidth = 3; X.stroke(); }
    const l1 = proj(-120, -418, z), l2 = proj(120, -418, z), l3 = proj(120, -418, z + .35), l4 = proj(-120, -418, z + .35);
    X.beginPath(); X.moveTo(l1[0], l1[1]); X.lineTo(l2[0], l2[1]); X.lineTo(l3[0], l3[1]); X.lineTo(l4[0], l4[1]); X.closePath(); X.fillStyle = red ? `rgba(255,120,110,${fade})` : `rgba(220,255,245,${fade})`; X.fill();
    const gp = proj(0, 520, z + .2); const gR = Math.min(260 / z, 300); const gl = X.createRadialGradient(gp[0], gp[1], 5, gp[0], gp[1], gR); gl.addColorStop(0, red ? `rgba(255,90,80,${.12 * fade})` : `rgba(200,255,240,${.1 * fade})`); gl.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = gl; X.fillRect(gp[0] - gR, gp[1] - gR / 2, gR * 2, gR); }
  // дверь в конце
  const d1 = proj(-140, -200, zf), d2 = proj(140, 520, zf); X.fillStyle = red ? '#ff6a50' : '#e9fff6'; X.fillRect(d1[0], d1[1], d2[0] - d1[0], d2[1] - d1[1]);
  const dg = X.createRadialGradient(vx, vy + 20, 10, vx, vy + 20, 320); dg.addColorStop(0, red ? 'rgba(255,100,80,.5)' : 'rgba(220,255,245,.45)'); dg.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = dg; X.fillRect(vx - 320, vy - 300, 640, 640);
}
function street(t, camX, snow) { // экранный параллакс
  X.setTransform(1, 0, 0, 1, 0, 0);
  const sk = X.createLinearGradient(0, 0, 0, 800); if (snow) { sk.addColorStop(0, '#9fb0cf'); sk.addColorStop(1, '#e6ecf6'); } else { sk.addColorStop(0, '#3a2c5c'); sk.addColorStop(.6, '#ff8a5c'); sk.addColorStop(1, '#ffd29a'); } X.fillStyle = sk; X.fillRect(0, 0, W, H);
  if (!snow) { const sg = X.createRadialGradient(1300, 640, 10, 1300, 640, 420); sg.addColorStop(0, 'rgba(255,240,200,.95)'); sg.addColorStop(.15, 'rgba(255,220,160,.6)'); sg.addColorStop(1, 'rgba(255,200,140,0)'); X.fillStyle = sg; X.fillRect(800, 200, 1000, 900); }
  const layer = (depth, seed, minH, maxH, wMin, wMax, col, y0, win) => { const R = rng(seed); const off = (camX * depth) % 4000; let x = -off - 400; let i = 0; const blds = []; while (i < 60) { const w = wMin + R() * (wMax - wMin), h = minH + R() * (maxH - minH); blds.push([w, h, R()]); i++; } x = -((camX * depth) % 3000) - 400; let k = 0; while (x < W + 400) { const [w, h, r] = blds[k % blds.length]; X.fillStyle = col; X.fillRect(x, y0 - h, w - 6, h + 400); if (win) { X.fillStyle = win; for (let wy = y0 - h + 30; wy < y0 - 40; wy += 46) for (let wx = x + 18; wx < x + w - 30; wx += 40) if ((wx * 7 + wy * 3 + r * 100 | 0) % 5 > 1) X.fillRect(wx, wy, 16, 22); } x += w; k++; } };
  layer(.08, 3, 200, 420, 120, 260, snow ? '#b8c3d8' : '#6a4a74', 760, null);
  layer(.3, 5, 180, 380, 160, 300, snow ? '#8d9ab4' : '#4b3358', 820, snow ? 'rgba(255,240,200,.5)' : 'rgba(255,200,120,.55)');
  // тротуар
  X.fillStyle = snow ? '#f2f5fa' : '#3a2a3e'; X.fillRect(0, 900, W, 300); X.fillStyle = snow ? '#c9d3e4' : '#2a1d2e'; X.fillRect(0, 900, W, 12);
  X.strokeStyle = snow ? 'rgba(120,140,180,.4)' : 'rgba(0,0,0,.35)'; X.lineWidth = 3; const so = (camX * 1) % 240; for (let x = -so; x < W + 240; x += 240) { X.beginPath(); X.moveTo(x, 912); X.lineTo(x - 80, 1080); X.stroke(); }
  // фонари и забор (глубина 1)
  const fo = (camX * 1) % 700; for (let x = -fo; x < W + 700; x += 700) { X.fillStyle = INK; X.fillRect(x, 380, 14, 520); X.fillRect(x - 40, 372, 94, 14); X.fillStyle = snow ? '#fff8e0' : '#ffe6b0'; X.beginPath(); X.arc(x + 46, 396, 14, 0, 7); X.fill(); }
  X.strokeStyle = INK; X.lineWidth = 5; const ro = (camX) % 60; X.beginPath(); X.moveTo(0, 820); X.lineTo(W, 820); X.moveTo(0, 860); X.lineTo(W, 860); X.stroke(); for (let x = -ro; x < W; x += 60) { X.beginPath(); X.moveTo(x, 800); X.lineTo(x, 900); X.stroke(); }
}
function streetFG(t, camX, snow) { X.setTransform(1, 0, 0, 1, 0, 0); X.save(); X.filter = 'blur(10px)'; const fo = (camX * 2.2) % 1500; for (let x = -fo; x < W + 1500; x += 1500) { X.fillStyle = snow ? '#5d6680' : '#1a1020'; X.fillRect(x, -50, 70, 1200); } X.restore();
  if (snow) { const R = rng(4); X.fillStyle = '#fff'; for (let i = 0; i < 140; i++) { const s = R(), x = ((R() * W - camX * (.5 + s) * .6 - t * 80) % W + W) % W, y = (R() * H + t * (60 + 140 * s)) % H; X.globalAlpha = .5 + .5 * s; X.beginPath(); X.arc(x, y, 2 + 5 * s, 0, 7); X.fill(); } X.globalAlpha = 1; } }

// ---------- экранные слои ----------
const NOISE = mk(); NOISE.width = 2200; NOISE.height = 1300; { const n = NOISE.getContext('2d'), im = n.createImageData(2200, 1300), R = rng(5); for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (R() - .5) * 90; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } n.putImageData(im, 0, 0); }
function post(t, L, i) {
  X.setTransform(1, 0, 0, 1, 0, 0);
  X.save(); X.globalCompositeOperation = 'soft-light'; X.fillStyle = L.grade; X.fillRect(0, 0, W, H); X.restore();
  const g = X.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1150); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(5,3,12,.62)'); X.fillStyle = g; X.fillRect(0, 0, W, H);
  X.save(); X.globalAlpha = .06; X.globalCompositeOperation = 'overlay'; X.drawImage(NOISE, -((i * 137) % 280), -((i * 71) % 220)); X.restore();
}
function radialLines(a) { X.setTransform(1, 0, 0, 1, 0, 0); const R = rng(Math.floor(a * 1000) % 97 + 3); X.fillStyle = `rgba(255,255,255,${.55})`; for (let i = 0; i < 46; i++) { const an = R() * Math.PI * 2, r0 = 380 + R() * 260, w = .006 + R() * .012; X.beginPath(); X.moveTo(W / 2 + Math.cos(an) * 1400, H / 2 + Math.sin(an) * 1400); X.lineTo(W / 2 + Math.cos(an + w) * 1400, H / 2 + Math.sin(an + w) * 1400); X.lineTo(W / 2 + Math.cos(an) * r0, H / 2 + Math.sin(an) * r0); X.closePath(); X.fill(); } }
function flash(a, col = '255,250,235') { if (a <= 0) return; X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = `rgba(${col},${a})`; X.fillRect(0, 0, W, H); }
function ui(text, a = 1) { X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = a; X.fillStyle = 'rgba(10,8,16,.78)'; X.beginPath(); X.roundRect(56, 52, 330, 66, 10); X.fill(); X.fillStyle = '#ff5a48'; X.beginPath(); X.arc(86, 85, 9, 0, 7); X.fill(); X.font = '38px Pangolin'; X.fillStyle = '#ffe2c0'; X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText(text, 108, 87); X.globalAlpha = 1; }

// ---------- голос и субтитры ----------
const VO = [[.45, 'Этот робот не проиграл ни одного боя.', 0], [3.35, 'Кит шёл к этому удару десять лет.', 1], [7.15, 'День первый.', 2], [8.3, 'Кит заходит в зал и видит его.', 3],
  [11.95, 'Первый спарринг длится полсекунды.', 4], [15.4, 'Лёжа на полу, Кит замечает одну вещь.', 5], [18.1, 'Перед каждым ударом глаз робота мигает.', 6], [21.7, 'Значит, нужно видеть свет быстрее, чем летит кулак.', 7],
  [25.9, 'Каждое утро — бег.', 8], [28.3, 'Каждый вечер — сто мячей в лицо.', 9], [32.5, 'Подпишись: у Кита впереди ещё девять лет.', 10], [37.3, 'Год. Три года. Десять.', 11],
  [39.6, 'День три тысячи шестьсот пятидесятый.', 12], [43.35, 'Мигание. Уклон.', 13], [45.4, 'Мигание. Уклон.', 14], [47.75, 'Сейчас.', 15], [53.7, 'Десять лет ради одной секунды.', 16], [56.7, 'А ты бы стал ждать?', 17]];
window.VO = VO;
function captions(t) { X.setTransform(1, 0, 0, 1, 0, 0); for (const [t0, s, idx] of VO) { const d = (window.VODUR || {})[idx] || 1.5; if (t >= t0 - .05 && t < t0 + d + .3) { const a = cl((t - t0 + .05) / .08); X.globalAlpha = a; X.font = '60px Pangolin'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round'; X.lineWidth = 13; X.strokeStyle = 'rgba(10,6,18,.95)'; X.strokeText(s, W / 2, H - 96); X.fillStyle = '#fff'; X.fillText(s, W / 2, H - 96); X.globalAlpha = 1; } } }

// ---------- сцены ----------
// робот в арене
const RX = 1350;
function robotDraw(o) { return ROB.draw(Object.assign({ x: RX, y: FY, s: 1 }, o)); }
let LASTROBOT = null;
const eyeBlink = (t, tb) => { const d = t - tb; if (d < 0 || d > .45) return [1, 0]; if (d < .12) return [1, tri(d, .06, .06) > 0 ? 1 : 0]; return [1 + 1.5 * Math.exp(-(d - .12) * 10), 0]; };
function robotEyeState(t, blinks) { let eye = 1, lid = 0; for (const b of blinks) { const d = t - b; if (d >= 0 && d < .1) lid = Math.max(lid, Math.sin(d / .1 * Math.PI)); if (d >= .1 && d < .5) eye = Math.max(eye, 1 + 1.2 * Math.exp(-(d - .1) * 8)); } return { eye: Math.min(eye, 2), lid }; }
const BLINKS_D = [12.7, 18.55, 19.85, 20.4], BLINKS_C = [43.55, 45.55];

function arenaShot(t, cam, red, kit, rob, fx) {
  const L = red ? LIGHT.arenaRed : LIGHT.arenaCold;
  setCam(X, cam); arena(t, red, cam);
  let rinfo = null;
  if (rob) { X.fillStyle = 'rgba(0,0,0,.5)'; X.beginPath(); X.ellipse(RX + (rob.lean || 0) * 400, FY + 10, 260, 30, 0, 0, 7); X.fill(); }
  if (kit) floorShadow(kit, 1);
  if (rob) charLayer(cam, L, () => { rinfo = robotDraw(rob); }, RX + (rob.lean || 0) * 300);
  if (kit) charLayer(cam, L, () => drawKit(kit), kitCX(kit), kit.trail);
  setCam(X, cam); if (fx) fx(rinfo);
  setCam(X, cam); motes(t, -200, 2400, 0, 900, red ? '255,170,160' : '210,225,255');
  return L;
}

const SHOTS = [];
const S = (a, b, fn, day) => SHOTS.push({ a, b, fn, day });

// ===== ХУК: кульминация =====
S(0, .9, (t, u) => { // удар сверху, Кит откатывается
  const raise = eio(seg(t, 0, .25)), slam = ein(seg(t, .25, .42));
  const aF = mix(mix([-.25, -.05], [2.8, 3.05], raise), [-.72, -.5], slam);
  const rob = { aF, extF: mix(1, 1.6, slam), aB: [.4, .2], ...robotEyeState(t, []) };
  const roll = eio(seg(t, .18, .62));
  const k = kitBase(t, { x: mix(780, 520, roll), s: 1, age: .75, expr: 'determined', fist: true });
  Object.assign(k, roll > 0 && roll < 1 ? P(DUCK) : P(GUARD)); ground(k); k.lean = roll > 0 && roll < 1 ? -roll * Math.PI * 2 * .0 : 0;
  if (roll > 0 && roll < 1) { k.rot = -roll * Math.PI * 2; }
  const cam = { x: 1000, y: 500, z: .95, r: -.07 }; [cam.sx, cam.sy] = shakeAt(t, SHAKES);
  const L = arenaShot(t, cam, true, null, rob, (ri) => { if (ri) { dust(ri.fistF[0], FY, .42, t, 30, 1.1, '200,170,190', 3); sparks(ri.fistF[0], FY - 40, .42, t, 30, 1); burst(ri.fistF[0], FY - 60, t - .42, 1.2); } });
  // Кит с вращением при перекате
  floorShadow(k); charLayer(cam, L, () => { if (k.rot) { const cx = k.x, cy = k.y - 150; HL.save(); HL.translate(cx, cy); HL.rotate(k.rot); HL.translate(-cx, -cy); drawKit(P(k, { lift: k.lift + 60 })); HL.restore(); } else drawKit(k); }, k.x,
    k.rot ? [[() => { const cx = k.x + 40, cy = k.y - 150; HL.save(); HL.translate(cx, cy); HL.rotate(k.rot + .5); HL.translate(-cx, -cy); drawKit(P(k, { x: k.x + 40, lift: k.lift + 60 })); HL.restore(); }, .25]] : null);
  return L;
}, 3650);
S(.9, 1.5, (t, u) => { // глаз робота крупно
  const rob = { aF: [-.6, -.4], extF: 1.6, aB: [.4, .2], eye: 1.2 + .5 * Math.sin(t * 30) * .3, lid: 0 };
  const cam = { x: RX - 60, y: FY - 812, z: mix(4.2, 4.8, u), r: .05 };
  return arenaShot(t, cam, true, null, rob);
}, 3650);
S(1.5, 2.4, (t, u) => { // Кит крупно
  const k = kitBase(t, { x: 640, age: .75, expr: 'determined', look: [.8, -.1], sweat: 1, fist: true, ...GUARD, lift: -3 * (Math.sin(t * 6) + 1) });
  const cam = { x: 650, y: FY - 410, z: mix(3.0, 3.4, eio(u)), r: -.04 };
  return arenaShot(t, cam, true, k, null);
}, 3650);
S(2.4, 3.6, (t, u) => { // боковой удар, Кит ныряет (замедление)
  const tt = 2.4 + (t - 2.4) * .7; const p = eout(seg(tt, 2.55, 2.85));
  const rob = { aF: [-1.13, -1.13], extF: mix(.55, 1.55, p), aB: [.5, .3], lean: -.06 * p, ...robotEyeState(t, []) };
  const d = eio(seg(tt, 2.45, 2.65)) * (1 - eio(seg(tt, 3.05, 3.3)));
  const k = kitBase(t, { x: 700, age: .75, expr: d > .5 ? 'shock' : 'determined', look: [.5, -1], fist: true });
  Object.assign(k, blend(GUARD, DUCK, d)); ground(k); k.lean = .4 * d;
  const cam = { x: mix(900, 980, u), y: 580, z: 1.3, r: .05 }; [cam.sx, cam.sy] = handheld(t);
  return arenaShot(t, cam, true, k, rob, (ri) => { if (ri && p > .2 && p < 1) for (let i = 0; i < 5; i++) speedStreak(ri.fistF[0] + 80, ri.fistF[1] - 40 + i * 25, ri.fistF[0] + 400 + i * 30, ri.fistF[1] - 40 + i * 25, .6, 6); });
}, 3650);
S(3.6, 6.2, (t, u) => { // встаёт в стойку → стоп-кадр
  const tf = Math.min(t, 5.35);
  const up = eback(seg(tf, 3.6, 4.0));
  const k = kitBase(tf, { x: 700, age: .75, expr: 'angry', look: [.7, -.2], fist: true, sweat: 1 });
  Object.assign(k, blend(DUCK, GUARD, up)); ground(k);
  const rob = { aF: [-.9, -.9], extF: mix(1.4, 1, eio(seg(tf, 3.6, 4.4))), aB: [.6, .4], ...robotEyeState(tf, []) };
  const cam = { x: mix(950, 1000, seg(tf, 3.6, 5.35)), y: mix(600, 560, seg(tf, 3.6, 5.35)), z: mix(1.25, 1.45, eio(seg(tf, 3.6, 5.35))), r: mix(.06, -.03, seg(tf, 3.6, 5.35)) };
  const L = arenaShot(tf, cam, true, k, rob);
  if (t > 5.35) { X.setTransform(1, 0, 0, 1, 0, 0); X.save(); X.globalCompositeOperation = 'saturation'; X.fillStyle = 'rgba(128,128,128,.75)'; X.fillRect(0, 0, W, H); X.restore();
    const s = eback(seg(t, 5.35, 5.6)); X.save(); X.translate(W / 2 + 330, 300); X.rotate(-.06); X.scale(.6 + .4 * s, .6 + .4 * s); X.globalAlpha = cl((t - 5.35) / .1);
    X.font = 'bold 150px Pangolin'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineWidth = 18; X.strokeStyle = INK; X.strokeText('ДЕНЬ 3650', 0, 0); X.fillStyle = '#ff4b3a'; X.fillText('ДЕНЬ 3650', 0, 0); X.restore(); X.globalAlpha = 1; }
  return L;
}, 3650);

// ===== ДЕНЬ 1 =====
S(7.0, 10.6, (t, u) => { // коридор: идёт на камеру
  corridor(t, 1.6, false);
  const ph = (t - 7) * 2 * Math.PI * .95, s = mix(.75, 1.55, eio(u)), fy = mix(800, 1180, eio(u));
  const k = kitBase(t, { x: 960, y: fy, s, age: 0, expr: u < .55 ? 'neutral' : 'determined', look: [0, -.2] }); Object.assign(k, walkFront(ph));
  const cam = { x: W / 2, y: H / 2, z: 1, r: 0 };
  X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = 'rgba(0,0,0,.4)'; X.beginPath(); X.ellipse(960, fy + 8 * s, 80 * s, 14 * s, 0, 0, 7); X.fill();
  charLayer(cam, LIGHT.corridor, () => drawKit(k), null);
  return LIGHT.corridor;
}, 1);
S(10.6, 12.0, (t, u) => { // из-за плеча: робот включается
  const on = t < 11.05 ? 0 : (t < 11.4 ? (Math.sin(t * 60) > 0 ? .8 : .1) : 1);
  const rob = { aF: [-.25, -.05], aB: [.25, .05], eye: on, lid: 0 };
  const cam = { x: mix(1150, 1230, eio(u)), y: 520, z: mix(1.15, 1.3, u), r: 0 };
  const L = arenaShot(t, cam, false, null, rob);
  const k = kitBase(t, { x: 820, y: 1200, s: 2.1, view: 3, age: 0 }); k.lift = -2 * (Math.sin(t * 2.2) + 1);
  charLayer(cam, L, () => drawKit(k), null);
  return L;
}, 1);
S(12.0, 13.12, (t, u) => { // встаёт в стойку, глаз мигает
  const g = eio(seg(t, 12.05, 12.4));
  const k = kitBase(t, { x: 650, age: 0, expr: 'determined', look: [.6, -.3], fist: g > .4 }); Object.assign(k, blend(IDLE, GUARD, g)); ground(k); k.lift += -3 * Math.abs(Math.sin((t - 12.4) * 5.5)) * g;
  const jab = eout(seg(t, 13.0, 13.12));
  const rob = { aF: mix([-.25, -.05], [-.82, -.82], jab), extF: mix(1, 1.6, jab), aB: [.3, .1], ...robotEyeState(t, BLINKS_D) };
  const cam = { x: mix(980, 1000, u), y: 540, z: 1.15, r: -.02 }; [cam.sx, cam.sy] = handheld(t);
  return arenaShot(t, cam, false, k, rob);
}, 1);
S(13.12, 14.6, (t, u) => { // Кит улетает, камера следует
  const d = t - 13.12, fly = eout(cl(d / .75));
  const kx = 650 - 1350 * fly, lift = -260 * Math.sin(Math.PI * cl(d / .75)), rot = -cl(d / .75) * Math.PI * 2.2;
  const lying = d > .75;
  const k = kitBase(t, { x: lying ? 650 - 1350 - 120 * eout(cl((d - .75) / .5)) : kx, age: 0, expr: 'shock', look: [1, 0], aN: [-2.3, -2.7], aF: [2.0, 2.5], lN: [.5, .1], lF: [-.1, -.4] });
  if (lying) Object.assign(k, { lean: -1.45, expr: 'tired', aN: [-2.6, -2.8], aF: [2.6, 2.9], lN: [.15, .1], lF: [-.1, -.05] });
  const rob = { aF: mix([-.82, -.82], [-.25, -.05], eio(seg(t, 13.3, 13.9))), extF: mix(1.6, 1, eio(seg(t, 13.3, 13.9))), aB: [.3, .1], eye: 1 };
  const cam = { x: mix(950, k.x + 250, eio(cl(d / .5))), y: 600, z: 1.1, r: mix(-.02, .06, eio(cl(d / .8))) }; [cam.sx, cam.sy] = shakeAt(t, SHAKES);
  const L = arena === null ? null : (red => { setCam(X, cam); arena(t, false, cam); const LL = LIGHT.arenaCold; X.fillStyle = 'rgba(0,0,0,.5)'; X.beginPath(); X.ellipse(RX, FY + 10, 260, 30, 0, 0, 7); X.fill(); charLayer(cam, LL, () => robotDraw(rob), RX); return LL; })();
  setCam(X, cam); burst(690, FY - 300, t - 13.12, .9); dust(k.x, FY, 13.12 + .75, t, 18, .7, '170,190,220', 7);
  floorShadow(P(k, { lift: lying ? 0 : lift }));
  charLayer(cam, L, () => { if (!lying) { const cx = k.x, cy = k.y - 200 + lift; HL.save(); HL.translate(cx, cy); HL.rotate(rot); HL.translate(-cx, -cy); drawKit(P(k, { lift: lift })); HL.restore(); } else drawKit(k); }, k.x,
    !lying ? [[() => { const d2 = Math.max(0, d - .05), f2 = eout(cl(d2 / .75)), x2 = 650 - 1350 * f2, l2 = -260 * Math.sin(Math.PI * cl(d2 / .75)), r2 = -cl(d2 / .75) * Math.PI * 2.2; const cx = x2, cy = k.y - 200 + l2; HL.save(); HL.translate(cx, cy); HL.rotate(r2); HL.translate(-cx, -cy); drawKit(P(k, { x: x2, lift: l2 })); HL.restore(); }, .3]] : null);
  setCam(X, cam); if (!lying) for (let i = 0; i < 4; i++) speedStreak(k.x + 120, k.y - 300 + lift + i * 50, k.x + 520, k.y - 300 + lift + i * 50, .5, 6);
  return L;
}, 1);
S(14.6, 17.9, (t, u) => { // лежит, звёздочки, приходит в себя
  const k = kitBase(t, { x: 800, age: 0, lean: -1.45, aN: [-2.6, -2.8], aF: [2.6, 2.9], lN: [.15, .1], lF: [-.1, -.05], expr: t < 16.0 ? 'tired' : 'neutral', look: t < 16 ? [Math.sin(t * 5), Math.cos(t * 5)] : [.9, -.6] });
  if (t > 16.9) k.expr = 'determined';
  const hx = 800 - 420, hy = FY - 70;
  const cam = { x: hx + 80, y: hy - 40, z: mix(2.0, 2.4, eio(u)), r: mix(-.2, -.12, u) };
  setCam(X, cam); arena(t, false, cam); floorShadow(k);
  charLayer(cam, LIGHT.arenaCold, () => drawKit(k), null);
  setCam(X, cam); if (t < 16.0) dizzy(hx + 10, hy - 110, t);
  return LIGHT.arenaCold;
}, 1);
S(17.9, 19.45, (t, u) => { // глаз робота: мигает
  const rob = { aF: [-.25, -.05], aB: [.25, .05], ...robotEyeState(t, BLINKS_D) };
  const cam = { x: RX - 60, y: FY - 812, z: mix(3.6, 4.4, eio(u)), r: -.03 };
  return arenaShot(t, cam, false, null, rob);
}, 1);
S(19.45, 20.3, (t, u) => { // глаза Кита расширяются
  const k = kitBase(t, { x: 800, age: 0, lean: -1.45, aN: [-2.6, -2.8], aF: [2.6, 2.9], lN: [.15, .1], lF: [-.1, -.05], expr: u < .4 ? 'neutral' : 'shock', look: [.9, -.6] });
  const hx = 800 - 420, hy = FY - 70;
  const cam = { x: hx + 30, y: hy - 20, z: mix(3.4, 3.9, eout(seg(u, .35, .6))), r: -.15 };
  setCam(X, cam); arena(t, false, cam); charLayer(cam, LIGHT.arenaCold, () => drawKit(k), null);
  return LIGHT.arenaCold;
}, 1);
S(20.3, 21.4, (t, u) => { // мигание → кулак в камеру
  const jab = eout(seg(t, 20.62, 20.75));
  const rob = { aF: mix([-.25, -.05], [-1.35, -1.45], jab), extF: mix(1, 1.7, jab), aB: [.3, .1], lean: -.05 * jab, ...robotEyeState(t, BLINKS_D) };
  const cam = { x: mix(1250, 1050, jab), y: mix(420, 400, jab), z: mix(1.6, 2.6, jab), r: .04 }; [cam.sx, cam.sy] = shakeAt(t, SHAKES);
  const L = arenaShot(t, cam, false, null, rob, (ri) => { if (ri && jab > 0 && t < 20.9) burst(ri.fistF[0] - 40, ri.fistF[1] + 40, t - 20.75, 1.6); });
  return L;
}, 1);
S(21.4, 25.6, (t, u) => { // встаёт: нижний ракурс героя
  const up = eio(seg(t, 21.5, 22.6));
  const k = kitBase(t, { x: 700, age: 0, expr: 'determined', look: [.4, -.4], fist: up > .7 });
  Object.assign(k, blend({ aN: [-.6, -.2], aF: [.9, .7], lN: [1.1, -.6], lF: [.3, -1.3] }, IDLE, up)); ground(k);
  const fistUp = eio(seg(t, 23.2, 23.6)); k.aF = mix(k.aF, [.9, 2.9], fistUp); k.headTilt = -.04;
  k.lift += up >= 1 ? -2 * (Math.sin(t * 2) + 1) : 0;
  const cam = { x: mix(740, 720, u), y: mix(820, 760, eio(u)), z: mix(1.9, 2.15, eio(u)), r: mix(.1, .06, u) };
  const L = arenaShot(t, cam, false, k, { aF: [-.25, -.05], aB: [.25, .05], eye: 1 });
  return L;
}, 1);

// ===== МОНТАЖ =====
function runShot(t, u, snow, t0, ageV) {
  const camX = (t - t0) * 1150; street(t, camX, snow);
  const ph = (t - t0) * 2 * Math.PI * 1.55;
  const k = kitBase(t, { x: 0, y: 0, s: 1.15, age: ageV, expr: 'determined', look: [.8, 0], sweat: snow ? 0 : 1 }); Object.assign(k, runSide(ph));
  const cam = { x: -90, y: -470, z: 1, r: snow ? .03 : -.03 }; [cam.sx, cam.sy] = handheld(t * 2);
  const L = snow ? LIGHT.snow : LIGHT.dawn;
  setCam(X, P(cam, { x: -90 - 860 / 1, y: -470 - 430 })); // тень
  X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = 'rgba(10,5,20,.35)'; X.beginPath(); X.ellipse(860, 900 + 8, 85 * (1 + k.lift / 100), 12, 0, 0, 7); X.fill();
  const kc = P(k, { x: 860, y: 900 }); const camS = { x: W / 2, y: H / 2, z: 1, r: cam.r, sx: cam.sx, sy: cam.sy };
  charLayer(camS, L, () => drawKit(kc), 860, [[() => drawKit(P(kc, runSide(ph - .35), { x: 845 })), .18]]);
  streetFG(t, camX, snow);
  return L;
}
S(25.6, 28.2, (t, u) => runShot(t, u, false, 25.6, .05), 5);
function machineShot(t, u, t0, events, ageV, day, zoom) {
  const night = false;
  const cam = { x: mix(860, 900, u), y: 600, z: zoom || 1.25, r: .03 }; [cam.sx, cam.sy] = handheld(t);
  setCam(X, cam); gym(t, night, false);
  // лампа и мячи
  let lamp = 0; const balls = []; let hitFace = 0; let dodge = 0, dodgeKind = 0;
  for (const [tb, kind] of events) { lamp = Math.max(lamp, tri(t, tb, .09)); const tf = tb + .14, d = t - tf;
    if (d >= 0 && d < .5) { const x = 480 + 2600 * d, y = 600 - 120 * d + (kind === 'duck' ? 80 * d : 0); balls.push([x, y, 2600, -120]); }
    if (kind === 'face') hitFace = Math.max(hitFace, tri(t, tf + .26, .25) * (t > tf + .26 ? 1 : 0) + (t > tf + .26 && t < tf + .7 ? eout(1 - (t - tf - .26) / .44) : 0));
    else { const dd = eio(seg(t, tb + .03, tb + .16)) * (1 - eio(seg(t, tb + .4, tb + .6))); if (dd > dodge) { dodge = dd; dodgeKind = kind; } } }
  ballMachine(400, 960, lamp);
  const k = kitBase(t, { x: 1150, flip: true, age: ageV, expr: hitFace > .2 ? 'shock' : 'determined', look: [.8, -.1], fist: true, sweat: 1 });
  Object.assign(k, GUARD);
  if (dodgeKind === 'back') { k.lean = .35 * dodge; k.lN = mix(k.lN, [-.4, -.2], dodge); }
  if (dodgeKind === 'duck') { Object.assign(k, blend(GUARD, DUCK, dodge)); ground(k); k.lean = -.35 * dodge; }
  if (dodgeKind === 'side') { k.lean = -.3 * dodge; k.x += 60 * dodge; }
  if (hitFace > 0) { k.lean = .45 * hitFace; k.headTilt = .4 * hitFace; k.x += 30 * hitFace; }
  floorShadow(k);
  charLayer(cam, LIGHT.gymDay, () => drawKit(k), k.x, dodge > .2 && dodge < .95 ? [[() => drawKit(P(k, { lean: k.lean * .5, x: k.x - 20 })), .22]] : null);
  setCam(X, cam); balls.forEach(b => tennisBall(...b));
  if (hitFace > .7) burst(1130, 560, (1 - hitFace) * .3, .6);
  for (const [tb, kind] of events) if (kind === 'face' && t > tb + .4 && t < tb + 1.2) { const d = t - tb - .4; tennisBall(1100 - 500 * d, 560 - 400 * d + 900 * d * d, -500, -400); }
  setCam(X, cam); motes(t, 0, 1800, 0, 900);
  return LIGHT.gymDay;
}
S(28.2, 30.2, (t, u) => machineShot(t, u, 28.2, [[28.72, 'face']], .1, 40), 40);
S(30.2, 32.4, (t, u) => machineShot(t, u, 30.2, [[30.45, 'back'], [31.05, 'duck'], [31.65, 'side']], .25, 300, 1.35), 300);
S(32.4, 35.4, (t, u) => { // ночь, дождь, груша, камера обходит
  const cam = { x: mix(1050, 1250, eio(u)), y: mix(600, 560, u), z: mix(1.4, 1.65, u), r: mix(-.08, .06, eio(u)) }; [cam.sx, cam.sy] = handheld(t);
  setCam(X, cam); gym(t, true, true);
  const hits = []; for (let i = 0; i < 9; i++) hits.push([32.6 + i * .3 + (i % 3 === 2 ? .08 : 0), i % 2 ? 'N' : 'F']);
  let phi = 0; for (const [h] of hits) if (t > h + .07) { const d = t - h - .07; phi += .3 / 3.9 * Math.exp(-1.1 * d) * Math.sin(3.9 * d); }
  bag(t, phi);
  const k = kitBase(t, { x: 1100, age: .35, expr: 'angry', look: [.7, 0], fist: true, sweat: 1 }); Object.assign(k, GUARD); k.lift = -4 * Math.abs(Math.sin(t * 5.6));
  for (const [h, a] of hits) { const e = penv(t, h); if (e > 0) { const key = a === 'F' ? 'aF' : 'aN'; k[key] = mix(k[key], PUN[a], e); k.lean += .1 * e; } }
  floorShadow(k);
  charLayer(cam, LIGHT.night, () => drawKit(k), k.x);
  setCam(X, cam); for (const [h] of hits) burst(1272, FY - 300, t - h - .07, .55);
  // передний план: стойка в размытии
  X.save(); X.filter = 'blur(12px)'; X.fillStyle = '#05060c'; X.fillRect(mix(1900, 1500, u), 0, 140, 1300); X.restore();
  if (tri(t, 34.0, .08) > 0 || tri(t, 34.25, .05) > 0) flash(.35, '210,225,255');
  return LIGHT.night;
}, 750);
S(35.4, 37.2, (t, u) => runShot(t, u, true, 35.4, .5), 1500);
S(37.2, 39.4, (t, u) => machineShot(t, u, 37.2, [[37.35, 'back'], [37.7, 'duck'], [38.0, 'side'], [38.3, 'back'], [38.6, 'duck'], [38.9, 'side']], .7, 3000, 1.5), 3000);

// ===== КУЛЬМИНАЦИЯ =====
S(39.4, 42.4, (t, u) => { // коридор снова: повзрослевший Кит
  corridor(t, 1.6, true);
  const ph = (t - 39.4) * 2 * Math.PI * .9, s = mix(.8, 1.6, eio(u)), fy = mix(810, 1190, eio(u));
  const k = kitBase(t, { x: 960, y: fy, s, age: .75, expr: 'determined', look: [0, -.2] }); Object.assign(k, walkFront(ph));
  X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = 'rgba(0,0,0,.4)'; X.beginPath(); X.ellipse(960, fy + 8 * s, 80 * s, 14 * s, 0, 0, 7); X.fill();
  charLayer({ x: W / 2, y: H / 2, z: 1, r: 0 }, LIGHT.corridorRed, () => drawKit(k), null);
  return LIGHT.corridorRed;
}, 3650);
S(42.4, 43.5, (t, u) => { // робот заносит кулак
  const raise = eio(seg(t, 42.5, 43.3));
  const rob = { aF: mix([-.25, -.05], [2.8, 3.05], raise), aB: [.4, .2], eye: 1 };
  const k = kitBase(t, { x: 720, age: .75, expr: 'determined', look: [.6, -.8], fist: true, ...GUARD }); k.lift = -3 * Math.abs(Math.sin(t * 5)); ground(k);
  const cam = { x: 1050, y: mix(480, 460, u), z: mix(.92, 1.0, u), r: .04 }; [cam.sx, cam.sy] = handheld(t);
  return arenaShot(t, cam, true, k, rob);
}, 3650);
S(43.5, 43.95, (t, u) => { const rob = { aF: [2.8, 3.05], aB: [.4, .2], ...robotEyeState(t, BLINKS_C) }; return arenaShot(t, { x: RX - 60, y: FY - 812, z: mix(4.5, 5, u), r: .06 }, true, null, rob); }, 3650);
S(43.95, 45.5, (t, u) => { // удар сверху — уклон
  const slam = ein(seg(t, 44.05, 44.3));
  const rob = { aF: mix([2.8, 3.05], [-.72, -.5], slam), extF: mix(1, 1.6, slam), aB: [.4, .2], eye: 1 };
  const dd = eio(seg(t, 44.0, 44.22));
  const k = kitBase(t, { x: mix(720, 520, dd), age: .75, expr: 'determined', look: [.6, -.3], fist: true, ...GUARD }); k.lean = -.25 * dd * (1 - eio(seg(t, 44.5, 44.9))); ground(k);
  if (dd > 0 && dd < 1) k.trail = [[() => drawKit(P(k, { x: k.x + 60 })), .25], [() => drawKit(P(k, { x: k.x + 120 })), .12]];
  const cam = { x: mix(950, 900, u), y: 520, z: 1.1, r: -.05 }; [cam.sx, cam.sy] = shakeAt(t, SHAKES);
  return arenaShot(t, cam, true, k, rob, (ri) => { if (ri) { dust(ri.fistF[0], FY, 44.3, t, 34, 1.2, '200,160,180', 11); sparks(ri.fistF[0], FY - 30, 44.3, t, 40, 1.1, 12); burst(ri.fistF[0], FY - 60, t - 44.3, 1.3); } });
}, 3650);
S(45.5, 45.95, (t, u) => { const rob = { aF: [-.72, -.5], extF: 1.6, aB: [.4, .2], ...robotEyeState(t, BLINKS_C) }; return arenaShot(t, { x: RX - 60, y: FY - 812, z: mix(4.8, 5.3, u), r: -.06 }, true, null, rob); }, 3650);
S(45.95, 47.3, (t, u) => { // прямой удар — нырок вперёд
  const p = eout(seg(t, 46.15, 46.35));
  const rob = { aF: [-1.13, -1.13], extF: mix(.55, 1.6, p), aB: [.5, .3], lean: mix(0, -.35, eio(seg(t, 46.3, 46.9))), eye: 1 };
  const d = eio(seg(t, 46.05, 46.25));
  const k = kitBase(t, { x: mix(520, 880, eio(seg(t, 46.25, 46.9))), age: .75, expr: 'determined', look: [.6, -1], fist: true });
  Object.assign(k, blend(GUARD, DUCK, d * (1 - eio(seg(t, 46.9, 47.2))))); ground(k); k.lean = .45 * d * (1 - eio(seg(t, 46.9, 47.2)));
  if (d > 0) k.trail = [[() => drawKit(P(k, { x: k.x - 70 })), .2]];
  const cam = { x: mix(900, 1050, eio(u)), y: 540, z: 1.2, r: .06 }; [cam.sx, cam.sy] = shakeAt(t, SHAKES);
  return arenaShot(t, cam, true, k, rob, (ri) => { if (ri && p > .1 && p < 1) for (let i = 0; i < 5; i++) speedStreak(ri.fistF[0] + 80, ri.fistF[1] - 40 + i * 25, ri.fistF[0] + 420, ri.fistF[1] - 40 + i * 25, .6, 6); });
}, 3650);
S(47.3, 48.35, (t, u) => { // глаза сужаются
  const k = kitBase(t, { x: 880, age: .75, expr: u < .45 ? 'determined' : 'angry', look: [.6, -.9], fist: true, sweat: 1, ...GUARD }); ground(k);
  const cam = { x: 890, y: FY - 420, z: mix(3.2, 4.2, eio(u)), r: .05 };
  return arenaShot(t, cam, true, k, { aF: [-1.13, -1.13], extF: 1.6, aB: [.5, .3], lean: -.35, eye: 1 });
}, 3650);
S(48.35, 49.6, (t, u) => { // прыжок и удар в глаз (замедление)
  const tt = 48.35 + (t - 48.35) * .85;
  const j = eio(seg(tt, 48.4, 49.4));
  const rob = { aF: [-1.13, -1.13], extF: 1.6, aB: [.5, .3], lean: -.35, eye: 1.3 };
  const k = kitBase(t, { x: mix(880, 905, j), age: .75, expr: 'angry', look: [.8, -.5], fist: true });
  Object.assign(k, blend(DUCK, { aN: [.4, 2.8], aF: [2.25, 2.3], lN: [1.2, -.2], lF: [.8, -.7] }, eout(seg(tt, 48.45, 48.8))));
  k.lift = -mix(0, 330, eout(j)); k.lean = .15 * j;
  const cam = { x: mix(950, 1010, j), y: mix(620, 330, eio(j)), z: mix(1.3, 1.9, eio(j)), r: mix(.05, -.12, j) }; [cam.sx, cam.sy] = handheld(t * 3);
  const L = arenaShot(t, cam, true, k, rob);
  if (j > .2) radialLines(t);
  return L;
}, 3650);
S(49.6, 50.6, (t, u) => { // удар! трещины и искры
  const rob = { aF: [-1.13, -1.13], extF: 1.6, aB: [.5, .3], lean: -.35, eye: mix(2, .2, eio(seg(t, 49.9, 50.5))), crack: eout(seg(t, 49.6, 49.9)) };
  const cam = { x: 1030, y: 230, z: mix(3.0, 3.4, u), r: -.1 }; [cam.sx, cam.sy] = shakeAt(t, [[49.6, 30, 6]]);
  const k = kitBase(t, { x: 905, age: .75, expr: 'angry', look: [.8, -.5], fist: true, aN: [.4, 2.8], aF: [2.25, 2.3], lN: [1.2, -.2], lF: [.8, -.7], lift: -330, lean: .15 });
  const L = arenaShot(t, cam, true, k, rob, (ri) => { if (ri) { sparks(ri.eye[0], ri.eye[1], 49.6, t, 60, 1.3, 21); burst(ri.eye[0], ri.eye[1], t - 49.6, 1.5); } });
  flash(.9 * (1 - seg(t, 49.6, 49.8)));
  return L;
}, 3650);
S(50.6, 53.4, (t, u) => { // робот падает, пыль
  const f = ein(seg(t, 50.7, 52.0));
  const rob = { aF: mix([-1.13, -1.13], [-2.4, -2.9], eio(seg(t, 50.6, 51.5))), extF: 1.2, aB: [.9, 1.4], lean: mix(-.35, 1.45, f), eye: .15 + .3 * (Math.sin(t * 40) > .6 ? 1 : 0) * (1 - f), crack: 1 };
  const land = eio(seg(t, 50.6, 51.0));
  const k = kitBase(t, { x: mix(905, 760, land), age: .75, expr: f > .9 ? 'shock' : 'angry', look: [.8, -.3], fist: true });
  Object.assign(k, blend({ aN: [.4, 2.8], aF: [2.25, 2.3], lN: [1.2, -.2], lF: [.8, -.7] }, GUARD, land)); k.lift = -330 * (1 - land) * (1 - land); if (land >= 1) ground(k);
  const cam = { x: mix(1100, 1250, eio(u)), y: mix(520, 600, u), z: mix(1.0, .85, eio(u)), r: mix(-.04, .03, u) }; [cam.sx, cam.sy] = shakeAt(t, SHAKES);
  const L = arenaShot(t, cam, true, k, rob, () => { dust(RX + 700, FY, 52.0, t, 60, 2.2, '190,150,170', 31); dust(RX + 200, FY, 52.05, t, 40, 1.6, '170,130,150', 32); sparks(RX + 500, FY - 100, 52.0, t, 50, 1.2, 33); });
  return L;
}, 3650);

// ===== ФИНАЛ =====
S(53.4, 56.5, (t, u) => { // пыль оседает, Кит в луче
  const cam = { x: mix(1000, 960, u), y: mix(560, 540, u), z: mix(.95, 1.05, eio(u)), r: 0 };
  const k = kitBase(t, { x: 760, age: .75, expr: 'tired', look: [.5, -.2], ...IDLE }); k.lift = -4 * (Math.sin(t * 2.4) + 1); k.headTilt = .05;
  const rob = { aF: [-2.4, -2.9], extF: 1.2, aB: [.9, 1.4], lean: 1.45, eye: 0, crack: 1 };
  const L = arenaShot(t, cam, true, k, rob, () => { const a = 1 - eio(u); X.fillStyle = `rgba(170,130,150,${.45 * a})`; for (let i = 0; i < 12; i++) { X.beginPath(); X.arc(200 + i * 190, 800 + 40 * Math.sin(i), 160, 0, 7); X.fill(); } });
  return L;
}, 3650);
S(56.5, 60, (t, u) => { // взгляд в камеру
  const k = kitBase(t, { x: 760, age: .75, expr: t < 56.9 ? 'tired' : (t < 57.6 ? 'neutral' : 'smirk'), look: [-.1, 0], headYaw: mix(.62, .08, eio(seg(t, 56.6, 57.0))), blush: .5, ...IDLE });
  k.lift = -3 * (Math.sin(t * 2.4) + 1); k.aF = mix(IDLE.aF, [.9, 2.6], eio(seg(t, 57.8, 58.2)));
  const cam = { x: 770, y: mix(570, 540, u), z: mix(2.0, 2.4, eio(u)), r: mix(.03, 0, u) };
  const L = arenaShot(t, cam, true, k, { aF: [-2.4, -2.9], extF: 1.2, aB: [.9, 1.4], lean: 1.45, eye: 0, crack: 1 });
  if (t > 58.3) { X.setTransform(1, 0, 0, 1, 0, 0); const a = eio(seg(t, 58.3, 58.8)); X.globalAlpha = a; X.font = 'bold 130px Pangolin'; X.textAlign = 'right'; X.textBaseline = 'alphabetic'; X.lineWidth = 16; X.strokeStyle = INK; X.strokeText('КИТ', W - 70, 180); X.fillStyle = '#fff'; X.fillText('КИТ', W - 70, 180); X.font = '38px Pangolin'; X.fillStyle = '#ffb0a0'; X.fillText('день 3650', W - 74, 232); X.globalAlpha = 1; }
  return L;
}, 3650);

// ---------- рендер ----------
function shotAt(t) { return SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1]; }
function renderWorld(t) { const s = shotAt(t); return s.fn(t, (t - s.a) / (s.b - s.a)); }
let prevPhase = null, prevShot = null;
function drawFrame(i) {
  const t = i / FPS;
  X.setTransform(1, 0, 0, 1, 0, 0); X.filter = 'none'; X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.fillStyle = '#000'; X.fillRect(0, 0, W, H);
  let L;
  if (t >= 6.2 && t < 7.0) { // перемотка
    const u = (t - 6.2) / .8, tw = cl(5.3 * (1 - eio(u)), 0, 5.3); L = renderWorld(tw); post(tw, L, i);
    TMP.setTransform(1, 0, 0, 1, 0, 0); TMP.drawImage(cv, 0, 0); const R = rng(i);
    for (let b = 0; b < 14; b++) { const y = R() * H, h = 20 + R() * 90, dx = (R() - .5) * 160; X.drawImage(TMPc, 0, y, W, h, dx, y, W, h); }
    X.save(); X.globalCompositeOperation = 'color'; X.fillStyle = 'rgba(60,120,255,.35)'; X.fillRect(0, 0, W, H); X.restore();
    X.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 0; y < H; y += 6) X.fillRect(0, y, W, 2);
    X.font = 'bold 80px Pangolin'; X.fillStyle = '#fff'; X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText('◀◀', 80, 120);
    const day = Math.max(1, Math.round(3650 * (1 - eio(u)))); X.textAlign = 'center'; X.font = 'bold 140px Pangolin'; X.lineWidth = 16; X.strokeStyle = INK; X.strokeText('ДЕНЬ ' + String(day).padStart(4, '0'), W / 2, H / 2); X.fillStyle = '#fff'; X.fillText('ДЕНЬ ' + String(day).padStart(4, '0'), W / 2, H / 2);
  } else {
    L = renderWorld(t); post(t, L, i);
    const s = shotAt(t); if (t >= 7 && t < 53.4 && s.day) { const a = Math.min(1, (t - s.a) / .1); ui('ДЕНЬ · ' + String(s.day).padStart(4, '0'), a); }
  }
  captions(t);
  if (t > 59.4) flash(eio(seg(t, 59.4, 60)), '0,0,0');
  // хук без затемнения: первый кадр сразу с картинкой
  return t;
}
window.frame = (i, q = .92) => { drawFrame(i); return cv.toDataURL('image/jpeg', q); };
window.ready = async () => { await document.fonts.load('40px Pangolin', 'Кит'); return true; };
window.SHOTS = SHOTS;
if (!location.search.includes('render')) window.ready().then(() => { const t0 = performance.now(); const loop = () => { const i = Math.floor((performance.now() - t0) / 1000 * FPS) % (FPS * DUR); drawFrame(i); requestAnimationFrame(loop); }; loop(); });
