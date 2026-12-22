// Кит 2.0 — 30 с. Рассказ от первого лица, пряди = секунды будущего. Каждый кадр — функция времени t.
const W = 1920, H = 1080, FPS = 30, DUR = 30, FY = 960;
const cv = document.getElementById('c'), X = cv.getContext('2d');
const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const HLc = mk(), HL = HLc.getContext('2d'), TMPc = mk(), TMP = TMPc.getContext('2d');
const KIT = makeKit(HL), ROB = makeRobot(HL), INK = '#17151d', CYAN = '98,245,234';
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
const BLINK_T = [1.2, 5.6, 8.0, 12.2, 14.6, 16.2, 18.6, 25.9, 28.4];
const blinkAt = t => BLINK_T.reduce((m, b) => Math.max(m, tri(t, b + .07, .07)), 0);
function kitBase(t, extra) { return Object.assign({ x: 0, y: FY, s: 1, view: 1, expr: 'neutral', lean: 0, lift: 0, headTilt: 0, fist: false, look: [0, 0], blink: blinkAt(t), sway: .12 * Math.sin(t * 7), sweatT: t }, IDLE, extra || {}); }

// ---------- камера ----------
function setCam(ctx, c) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(W / 2 + (c.sx || 0), H / 2 + (c.sy || 0)); ctx.rotate(c.r || 0); ctx.scale(c.z, c.z); ctx.translate(-c.x, -c.y); }
function shakeAt(t, list) { let sx = 0, sy = 0; for (const [ts, A, d = 9] of list) if (t > ts && t < ts + 1) { const u = t - ts, a = A * Math.exp(-u * d); sx += a * Math.sin(u * 61); sy += a * Math.cos(u * 47); } return [sx, sy]; }
const SHAKES = [[.45, 26], [17.72, 40, 5], [21.6, 14], [23.95, 36, 6], [24.9, 16], [26.0, 12, 4]];
const handheld = t => [6 * Math.sin(t * 1.3) + 3 * Math.sin(t * 2.9), 4 * Math.sin(t * 1.7 + 1) + 2 * Math.sin(t * 3.7)];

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
// ---------- свет: двухтоновый (toon) + контровой ----------
const LIGHT = {
  sunset: { toonL: [.8, -.35, .42], toonSh: '#a596cc', rimHead: 'rgba(255,170,95,.95)', tint: 'rgba(255,140,90,.07)', shade: 'rgba(70,20,100,.26)', rim: 'rgba(255,165,90,.95)', rimD: [6, -2], key: 1, grade: 'rgba(255,120,80,.2)', bloom: .24 },
  cyan: { toonL: [.8, -.35, .42], toonSh: '#8fa6d4', rimHead: 'rgba(98,245,234,.95)', tint: 'rgba(80,220,230,.06)', shade: 'rgba(40,20,90,.28)', rim: 'rgba(98,245,234,.95)', rimD: [-5, -3], key: 1, grade: 'rgba(90,190,255,.16)', bloom: .32 },
  board: { toonL: [-.55, -.6, .58], toonSh: '#b2b5d8', rimHead: 'rgba(150,200,255,.85)', tint: 'rgba(0,0,0,0)', shade: 'rgba(10,15,40,.16)', rim: 'rgba(150,200,255,.75)', rimD: [5, -3], key: 0, grade: 'rgba(90,130,255,.08)', bloom: .16 },
  winter: { toonL: [-.65, -.45, .6], toonSh: '#a7b4dc', rimHead: 'rgba(255,205,130,.9)', tint: 'rgba(150,180,255,.1)', shade: 'rgba(20,30,80,.28)', rim: 'rgba(255,205,130,.9)', rimD: [5, -3], key: -1, grade: 'rgba(120,160,255,.18)', bloom: .22 },
  park: { toonL: [-.6, -.7, .4], toonSh: '#bfb0cf', rimHead: 'rgba(255,240,170,.95)', tint: 'rgba(255,220,120,.05)', shade: 'rgba(60,50,110,.2)', rim: 'rgba(255,240,170,.95)', rimD: [-6, -3], key: -1, grade: 'rgba(255,210,120,.14)', bloom: .22 }
};
const AGE = { 5: { s: .7, hs: 1.38 }, 12: { s: .86, hs: 1.15 }, 16: { s: 1, hs: 1 } };
function kit3(t, L, age, extra) { const a = AGE[age]; return kitBase(t, Object.assign({ s: a.s, hs: a.hs, toonL: L.toonL, toonSh: L.toonSh, rim: L.rimHead, eyes: 'anime', age: 0 }, extra || {})); }
const talkAt = t => { const T = window.TALK || []; const f = t * FPS, i = Math.floor(f), w = f - i; return (T[i] || 0) * (1 - w) + (T[i + 1] || 0) * w; };
// мировые координаты головы и кончиков прядей (как в kit.js)
function headPos(k) { const hs = k.hs || 1, hx = [0, 3, 4, 0][k.view] * (k.flip ? -1 : 1); return [k.x + hx * k.s, k.y + (k.lift || 0) * k.s + (KIT.HEAD_Y - KIT.R * (hs - 1) * .85) * k.s]; }
function tipPos(k, i) { const [cx, cy] = headPos(k), hs = (k.hs || 1) * k.s, yaw = k.headYaw != null ? k.headYaw : [0, .62, 1.32, Math.PI][k.view], f = k.flip ? -1 : 1, g = (k.glow || [0, 0, 0])[i];
  const bx = cx + f * KIT.R * .2 * Math.sin(yaw + .35) * hs, by = cy - KIT.R * .97 * hs, a = [-.55, .05, .6][i] + Math.sin(yaw) * .15, L = [15, 24, 16][i] * (1 + .35 * g) * hs;
  return [bx + f * Math.sin(a) * L, by - Math.cos(a) * L]; }
function glowFX(k, t) { // сияние и искры вокруг горящих прядей (мир)
  const gl = k.glow || [0, 0, 0], sum = gl[0] + gl[1] + gl[2]; if (sum < .05) return; const [cx, cy] = headPos(k), hs = (k.hs || 1) * k.s;
  X.save(); X.globalCompositeOperation = 'lighter';
  const top = [cx, cy - KIT.R * hs * 1.15], g = X.createRadialGradient(top[0], top[1], 2, top[0], top[1], 110 * hs * (.5 + sum / 3)); g.addColorStop(0, `rgba(${CYAN},${.28 * sum / 3 + .08})`); g.addColorStop(1, `rgba(${CYAN},0)`); X.fillStyle = g; X.fillRect(top[0] - 200 * hs, top[1] - 200 * hs, 400 * hs, 400 * hs);
  const R = rng(7); for (let j = 0; j < 18 * sum; j++) { const i = j % 3; if (gl[i] < .1) continue; const [tx, ty] = tipPos(k, i), ph = (t * (.8 + R()) + R()) % 1, dx = (R() - .5) * 50 * hs;
    X.fillStyle = `rgba(${CYAN},${(1 - ph) * gl[i] * .9})`; X.beginPath(); X.arc(tx + dx * ph, ty - ph * 90 * hs, (1.5 + 2.5 * R()) * hs, 0, 7); X.fill(); }
  X.restore();
}
function ghostLayer(cam, drawFn, a = .4, minus) { // «будущее»: силуэт бирюзовым светом (minus — вычесть то, что не движется)
  HL.setTransform(1, 0, 0, 1, 0, 0); HL.clearRect(0, 0, W, H); setCam(HL, cam); drawFn();
  if (minus) { HL.globalCompositeOperation = 'destination-out'; minus(); HL.globalCompositeOperation = 'source-over'; }
  HL.setTransform(1, 0, 0, 1, 0, 0); HL.globalCompositeOperation = 'source-atop'; HL.fillStyle = `rgb(${CYAN})`; HL.fillRect(0, 0, W, H); HL.globalCompositeOperation = 'source-over';
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = a; X.globalCompositeOperation = 'lighter'; X.drawImage(HLc, 0, 0); X.globalAlpha = a * .5; X.filter = 'blur(10px)'; X.drawImage(HLc, 0, 0); X.restore();
}
function futurePath(pts, a = .8, w = 5) { X.save(); X.setLineDash([18, 14]); X.lineDashOffset = -performance.now() * 0; X.strokeStyle = `rgba(${CYAN},${a})`; X.lineWidth = w; X.lineCap = 'round'; X.shadowColor = `rgb(${CYAN})`; X.shadowBlur = 14; X.beginPath(); pts.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.stroke(); X.restore(); }

// ---------- локации ----------
const CITY = [1, 2].map(s => { const R = rng(40 + s); return Array.from({ length: 40 }, () => [80 + R() * 170, 90 + R() * (s === 1 ? 260 : 380), R()]); });
function horizonY(cam) { return H / 2 + (700 - cam.y) * .3 * cl(cam.z, .6, 1.8); }
function sunsetSky(cam, t, opt = {}) {
  X.setTransform(1, 0, 0, 1, 0, 0); const hy = horizonY(cam);
  const g = X.createLinearGradient(0, hy - 900, 0, hy + 60); g.addColorStop(0, '#1d1446'); g.addColorStop(.42, '#6b2d84'); g.addColorStop(.75, '#e0577c'); g.addColorStop(1, '#ffab5e'); X.fillStyle = g; X.fillRect(0, 0, W, H);
  const sx = 1420 - (cam.x - 1000) * .08 * cl(cam.z, .6, 2), sy = hy - 70;
  const sg = X.createRadialGradient(sx, sy, 10, sx, sy, 760); sg.addColorStop(0, 'rgba(255,238,190,1)'); sg.addColorStop(.08, 'rgba(255,214,150,.9)'); sg.addColorStop(.3, 'rgba(255,140,100,.35)'); sg.addColorStop(1, 'rgba(255,120,100,0)'); X.fillStyle = sg; X.fillRect(0, 0, W, H);
  X.fillStyle = '#fff6dc'; X.beginPath(); X.arc(sx, sy, 62, 0, 7); X.fill();
  X.strokeStyle = 'rgba(255,190,200,.35)'; X.lineCap = 'round'; for (let i = 0; i < 6; i++) { const y = hy - 140 - i * 70, x0 = ((i * 410 - (cam.x * .05) + t * 12) % 2600) - 500; X.lineWidth = 10 + i * 3; X.beginPath(); X.moveTo(x0, y); X.lineTo(x0 + 500 + i * 60, y - 6); X.stroke(); }
  [[.06, '#4a2468', 30, CITY[0]], [.16, '#2c1745', 90, CITY[1]]].forEach(([par, col, dy, B]) => { let x = -((cam.x * par) % 3500) - 300, k = 0; while (x < W + 300) { const [w, h, r] = B[k % B.length];
    X.fillStyle = col; X.fillRect(x, hy + dy - h, w - 8, h + 900); X.fillStyle = 'rgba(255,190,120,.55)'; for (let wy = hy + dy - h + 22; wy < hy + dy - 18; wy += 34) for (let wx = x + 14; wx < x + w - 28; wx += 28) if (((wx * 13 + wy * 7 + r * 99) | 0) % 6 === 0) X.fillRect(wx, wy, 10, 14);
    x += w; k++; } });
  if (opt.bokeh) { X.save(); X.globalCompositeOperation = 'lighter'; const R = rng(77); for (let i = 0; i < 26; i++) { const x = R() * W, y = hy - 200 + R() * 500, r = 20 + R() * 60; X.fillStyle = `rgba(255,${150 + R() * 80 | 0},${120 + R() * 60 | 0},${.08 + .1 * R()})`; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); } X.restore(); }
}
function roofWorld(t) { // мир: парапет, пол, бак, антенна
  X.fillStyle = '#3a2350'; X.fillRect(-3000, 860, 9000, 100); X.fillStyle = '#5a3a72'; X.fillRect(-3000, 848, 9000, 16);
  X.fillStyle = 'rgba(255,170,100,.75)'; X.fillRect(-3000, 848, 9000, 4);
  X.strokeStyle = INK; X.lineWidth = 5; X.strokeRect(-3000, 848, 9000, 112);
  for (let x = -3000; x < 6000; x += 150) { X.strokeStyle = 'rgba(0,0,0,.25)'; X.lineWidth = 3; X.beginPath(); X.moveTo(x, 866); X.lineTo(x, 958); X.stroke(); }
  const g = X.createLinearGradient(0, 960, 0, 1500); g.addColorStop(0, '#3a2448'); g.addColorStop(1, '#140b1c'); X.fillStyle = g; X.fillRect(-3000, 960, 9000, 1200);
  X.strokeStyle = INK; X.lineWidth = 5; X.beginPath(); X.moveTo(-3000, 960); X.lineTo(6000, 960); X.stroke();
  X.save(); X.globalCompositeOperation = 'screen'; const rg = X.createRadialGradient(1500, 1000, 10, 1500, 1000, 900); rg.addColorStop(0, 'rgba(255,150,90,.35)'); rg.addColorStop(1, 'rgba(255,150,90,0)'); X.fillStyle = rg; X.beginPath(); X.ellipse(1500, 1010, 1100, 90, 0, 0, 7); X.fill(); X.restore();
  // бак на ножках
  X.fillStyle = '#2a1838'; X.strokeStyle = INK; X.lineWidth = 6; for (const lx of [-420, -260]) { X.fillRect(lx, 640, 16, 220); X.strokeRect(lx, 640, 16, 220); }
  X.beginPath(); X.roundRect(-470, 430, 270, 230, 30); X.fillStyle = '#4a2d5e'; X.fill(); X.stroke(); X.fillStyle = 'rgba(255,170,100,.6)'; X.fillRect(-216, 440, 10, 210);
  // антенна с огоньком
  X.strokeStyle = INK; X.lineWidth = 8; X.beginPath(); X.moveTo(2450, 860); X.lineTo(2450, 260); X.moveTo(2380, 420); X.lineTo(2520, 420); X.moveTo(2400, 340); X.lineTo(2500, 340); X.stroke();
  const on = Math.sin(t * 4) > 0; X.fillStyle = on ? '#ff4b3a' : '#5a1c1c'; X.beginPath(); X.arc(2450, 250, 12, 0, 7); X.fill(); if (on) { X.save(); X.globalCompositeOperation = 'lighter'; const lg = X.createRadialGradient(2450, 250, 2, 2450, 250, 70); lg.addColorStop(0, 'rgba(255,80,60,.6)'); lg.addColorStop(1, 'rgba(255,80,60,0)'); X.fillStyle = lg; X.fillRect(2380, 180, 140, 140); X.restore(); }
}
function boardBG(t) {
  X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#172040'; X.fillRect(0, 0, W, H);
  const R = rng(3); for (let i = 0; i < 40; i++) { X.fillStyle = `rgba(220,230,255,${.02 + .03 * R()})`; X.beginPath(); X.ellipse(R() * W, R() * H, 80 + R() * 220, 30 + R() * 70, R() * 3, 0, 7); X.fill(); }
  X.strokeStyle = 'rgba(230,240,255,.14)'; X.lineWidth = 3; X.font = '54px Pangolin'; X.fillStyle = 'rgba(230,240,255,.16)'; X.textAlign = 'left';
  X.fillText('1 прядь = 1 секунда', 90, 160); X.fillText('3 пряди = ?', 1420, 960);
  X.beginPath(); X.arc(1650, 250, 90, 0, 7); X.stroke(); X.beginPath(); X.moveTo(1650, 250); X.lineTo(1650, 185); X.moveTo(1650, 250); X.lineTo(1700, 270); X.stroke(); // часы
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; X.beginPath(); X.moveTo(1650 + Math.cos(a) * 78, 250 + Math.sin(a) * 78); X.lineTo(1650 + Math.cos(a) * 88, 250 + Math.sin(a) * 88); X.stroke(); }
}
function chalkArrow(x0, y0, x1, y1, p, z, label) { if (p <= 0) return; const q = eout(p), xe = x0 + (x1 - x0) * q, ye = y0 + (y1 - y0) * q, lw = 5 / z * 1.2;
  X.strokeStyle = 'rgba(245,248,255,.92)'; X.lineWidth = lw; X.lineCap = 'round'; X.beginPath(); X.moveTo(x0, y0); X.quadraticCurveTo((x0 + xe) / 2 + 12 / z, (y0 + ye) / 2 - 10 / z, xe, ye); X.stroke();
  if (q > .9) { const a = Math.atan2(y1 - y0, x1 - x0), L = 14 / z; X.beginPath(); X.moveTo(xe, ye); X.lineTo(xe - Math.cos(a - .5) * L, ye - Math.sin(a - .5) * L); X.moveTo(xe, ye); X.lineTo(xe - Math.cos(a + .5) * L, ye - Math.sin(a + .5) * L); X.stroke(); }
  X.globalAlpha = cl(p * 3); X.font = `${46 / z * 1.2}px Pangolin`; X.fillStyle = '#f5f8ff'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(label, x0, y0 + (y0 > y1 ? 22 : -22) / z * 1.2); X.globalAlpha = 1; }
const SNOW = Array.from({ length: 160 }, (_, i) => { const R = rng(300 + i); return [R(), R(), R()]; });
function winterBG(cam, t) {
  X.setTransform(1, 0, 0, 1, 0, 0); const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#111c48'); g.addColorStop(1, '#3d5aa0'); X.fillStyle = g; X.fillRect(0, 0, W, H);
  X.fillStyle = '#eef3ff'; X.beginPath(); X.arc(1580 - cam.x * .04, 170, 60, 0, 7); X.fill(); const mg = X.createRadialGradient(1580 - cam.x * .04, 170, 50, 1580 - cam.x * .04, 170, 300); mg.addColorStop(0, 'rgba(200,220,255,.3)'); mg.addColorStop(1, 'rgba(200,220,255,0)'); X.fillStyle = mg; X.fillRect(1100, 0, 900, 500);
  setCam(X, cam);
  X.fillStyle = '#26306a'; X.fillRect(-900, 200, 2300, 760); X.strokeStyle = INK; X.lineWidth = 6; X.strokeRect(-900, 200, 2300, 760);
  X.fillStyle = '#1b2350'; X.beginPath(); X.moveTo(-1000, 210); X.lineTo(250, -120); X.lineTo(1500, 210); X.closePath(); X.fill(); X.stroke();
  X.fillStyle = '#eef4ff'; X.beginPath(); X.moveTo(-1000, 210); X.lineTo(250, -120); X.lineTo(1500, 210); X.lineTo(1500, 230); X.lineTo(250, -90); X.lineTo(-1000, 230); X.closePath(); X.fill();
  const wx = 60, wy = 400, ww = 360, wh = 300; X.fillStyle = '#ffcf7a'; X.fillRect(wx, wy, ww, wh); X.save(); X.globalCompositeOperation = 'screen'; const wg = X.createRadialGradient(wx + ww / 2, wy + wh / 2, 40, wx + ww / 2, wy + wh / 2, 520); wg.addColorStop(0, 'rgba(255,200,120,.5)'); wg.addColorStop(1, 'rgba(255,200,120,0)'); X.fillStyle = wg; X.fillRect(wx - 500, wy - 400, ww + 1000, wh + 900); X.restore();
  X.fillStyle = '#26306a'; X.fillRect(wx + ww / 2 - 8, wy, 16, wh); X.fillRect(wx, wy + wh / 2 - 8, ww, 16); X.strokeStyle = INK; X.lineWidth = 6; X.strokeRect(wx, wy, ww, wh);
  for (let x = -1200; x < 3200; x += 70) { X.fillStyle = '#d6e0f7'; X.beginPath(); X.moveTo(x, 960); X.lineTo(x, 790); X.lineTo(x + 25, 765); X.lineTo(x + 50, 790); X.lineTo(x + 50, 960); X.closePath(); X.fill(); X.strokeStyle = INK; X.lineWidth = 4; X.stroke(); }
  X.fillStyle = '#c0cdee'; X.fillRect(-1200, 830, 4400, 14); X.fillRect(-1200, 900, 4400, 14);
  const sg = X.createLinearGradient(0, 940, 0, 1400); sg.addColorStop(0, '#e6eeff'); sg.addColorStop(1, '#a9bbe6'); X.fillStyle = sg; X.fillRect(-2000, 940, 6000, 900);
  X.fillStyle = '#f4f8ff'; for (const [x, r] of [[-500, 160], [300, 110], [1700, 190], [2400, 140]]) { X.beginPath(); X.ellipse(x, 955, r, 40, 0, Math.PI, 0); X.fill(); }
  X.strokeStyle = INK; X.lineWidth = 5; X.beginPath(); X.moveTo(-2000, 948); X.lineTo(4000, 948); X.stroke();
  X.save(); X.globalCompositeOperation = 'screen'; const fl = X.createRadialGradient(240, 1000, 20, 240, 1000, 700); fl.addColorStop(0, 'rgba(255,190,110,.35)'); fl.addColorStop(1, 'rgba(255,190,110,0)'); X.fillStyle = fl; X.beginPath(); X.ellipse(240, 1010, 800, 120, 0, 0, 7); X.fill(); X.restore();
}
function snowFG(t, k = 1) { X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#fff'; SNOW.forEach(([a, b, s]) => { const x = ((a * W + Math.sin(t * .8 + b * 9) * 40 - t * 30 * s) % W + W) % W, y = (b * H + t * (50 + 120 * s)) % H; X.globalAlpha = (.35 + .55 * s) * k; X.beginPath(); X.arc(x, y, 1.5 + 4.5 * s, 0, 7); X.fill(); }); X.globalAlpha = 1; }
const TREES = Array.from({ length: 14 }, (_, i) => { const R = rng(500 + i); return [i * 620 - 900 + R() * 200, 300 + R() * 160, .8 + R() * .5]; });
function parkBG(cam, t) {
  X.setTransform(1, 0, 0, 1, 0, 0); const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6cc4ff'); g.addColorStop(.7, '#ffe6a6'); g.addColorStop(1, '#ffd98a'); X.fillStyle = g; X.fillRect(0, 0, W, H);
  const sg = X.createRadialGradient(260, 140, 10, 260, 140, 700); sg.addColorStop(0, 'rgba(255,255,230,1)'); sg.addColorStop(.12, 'rgba(255,245,200,.8)'); sg.addColorStop(1, 'rgba(255,240,190,0)'); X.fillStyle = sg; X.fillRect(0, 0, W, H);
  const hy = horizonY(cam) + 60; X.fillStyle = '#86c96d'; X.beginPath(); X.moveTo(0, hy); for (let x = 0; x <= W; x += 40) X.lineTo(x, hy - 60 - 40 * Math.sin((x + cam.x * .1) / 230)); X.lineTo(W, H); X.lineTo(0, H); X.fill();
  setCam(X, cam);
  for (const [tx, th, sc] of TREES) { X.fillStyle = '#6b4a3a'; X.strokeStyle = INK; X.lineWidth = 6; X.fillRect(tx - 18 * sc, 960 - th, 36 * sc, th); X.strokeRect(tx - 18 * sc, 960 - th, 36 * sc, th);
    for (const [dx, dy, r] of [[-70, -40, 110], [60, -60, 120], [0, -140, 130], [-20, 10, 100]]) { X.beginPath(); X.arc(tx + dx * sc, 960 - th + dy * sc, r * sc, 0, 7); X.fillStyle = '#3d9a4c'; X.fill(); X.stroke(); }
    for (const [dx, dy, r] of [[-90, -70, 60], [-30, -170, 70]]) { X.beginPath(); X.arc(tx + dx * sc, 960 - th + dy * sc, r * sc, 0, 7); X.fillStyle = '#6cc65a'; X.fill(); } }
  const gg = X.createLinearGradient(0, 940, 0, 1400); gg.addColorStop(0, '#5fbd4f'); gg.addColorStop(1, '#2f7d35'); X.fillStyle = gg; X.fillRect(-3000, 940, 9000, 900);
  X.strokeStyle = INK; X.lineWidth = 5; X.beginPath(); X.moveTo(-3000, 945); X.lineTo(6000, 945); X.stroke();
  const R = rng(8); for (let i = 0; i < 160; i++) { const x = -1500 + R() * 6000, y = 960 + R() * 260; X.strokeStyle = 'rgba(30,90,40,.6)'; X.lineWidth = 3; X.beginPath(); X.moveTo(x, y); X.lineTo(x + 6, y - 16); X.stroke(); if (i % 5 === 0) { X.fillStyle = ['#ffe36b', '#ff9ac2', '#fff'][i % 3]; X.beginPath(); X.arc(x, y - 18, 6, 0, 7); X.fill(); } }
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'screen'; for (let i = 0; i < 5; i++) { const rg = X.createLinearGradient(260, 140, 1400, 1080); rg.addColorStop(0, 'rgba(255,245,200,.22)'); rg.addColorStop(1, 'rgba(255,245,200,0)'); X.fillStyle = rg; X.beginPath(); X.moveTo(260, 140); X.lineTo(700 + i * 330, 1080); X.lineTo(800 + i * 330, 1080); X.closePath(); X.fill(); } X.restore();
}
function ball(x, y, r, kind) { X.beginPath(); X.arc(x, y, r, 0, 7); X.fillStyle = kind === 'snow' ? '#f4f8ff' : '#fff'; X.fill(); X.strokeStyle = INK; X.lineWidth = 4; X.stroke();
  if (kind === 'foot') { X.fillStyle = INK; X.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2; X.lineTo(x + Math.cos(a) * r * .38, y + Math.sin(a) * r * .38); } X.fill(); }
  else { X.fillStyle = '#c9d6f2'; X.beginPath(); X.arc(x + r * .3, y + r * .25, r * .45, 0, 7); X.fill(); } }

// ---------- общий кадр ----------
const RX = 1350;
function robotDraw(o) { return ROB.draw(Object.assign({ x: RX, y: FY, s: 1 }, o)); }
function stage(t, cam, L, bg, kits, rob, fx, ghosts) {
  bg(cam, t); setCam(X, cam);
  let ri = null;
  if (rob) { X.fillStyle = 'rgba(0,0,0,.45)'; X.beginPath(); X.ellipse((rob.x || RX) + (rob.lean || 0) * 400, FY + 10, 260, 30, 0, 0, 7); X.fill(); charLayer(cam, L, () => { ri = robotDraw(rob); }, (rob.x || RX) + (rob.lean || 0) * 300); }
  (ghosts || []).forEach(([fn, a, m]) => ghostLayer(cam, fn, a, m));
  for (const k of kits) { setCam(X, cam); if (k.shadow !== false) floorShadow(k, .8); charLayer(cam, L, () => drawKit(k), kitCX(k), k.trail); setCam(X, cam); glowFX(k, t); }
  setCam(X, cam); if (fx) fx(ri);
  return L;
}
const roofBG = (cam, t) => { sunsetSky(cam, t); setCam(X, cam); roofWorld(t); };
const roofBokeh = (cam, t) => { sunsetSky(cam, t, { bokeh: 1 }); };
const SIT = { view: 2, lN: [1.45, .12], lF: [1.32, .02], aN: [.55, .95], aF: [.45, .85] };
const JUMP = { aN: [.4, 2.8], aF: [2.55, 2.7], lN: [1.2, -.2], lF: [.8, -.7] };
const SHOTS = [];
const S = (a, b, fn, age) => SHOTS.push({ a, b, fn, age });

// ===== ХУК: кульминация на закатной крыше =====
const ALL = [1, 1, 1];
S(0, .8, (t, u) => {
  const raise = eio(seg(t, 0, .25)), slam = ein(seg(t, .25, .45));
  const aF = mix(mix([-.25, -.05], [2.8, 3.05], raise), [-.72, -.5], slam), rob = { aF, extF: mix(1, 1.6, slam), aB: [.4, .2], eye: 1.3 };
  const roll = eio(seg(t, .1, .5));
  const k = kit3(t, LIGHT.cyan, 16, { x: mix(780, 540, roll), expr: 'determined', fist: true, glow: ALL, irisGlow: 1, look: [.8, -.4] });
  Object.assign(k, roll > 0 && roll < 1 ? P(DUCK) : P(GUARD)); ground(k);
  const cam = { x: 1000, y: 470, z: .86, r: -.07 }; [cam.sx, cam.sy] = shakeAt(t, SHAKES);
  const gA = .5 * (1 - seg(t, .3, .45));
  const L = stage(t, cam, LIGHT.cyan, roofBG, [], rob, (ri) => { if (ri) { dust(ri.fistF[0], FY, .45, t, 30, 1.1, '220,170,190', 3); sparks(ri.fistF[0], FY - 40, .45, t, 30, 1); burst(ri.fistF[0], FY - 60, t - .45, 1.2); } },
    gA > 0 ? [[() => robotDraw({ aF: [-.72, -.5], extF: 1.6, aB: [.4, .2] }), gA + .25, () => robotDraw(rob)]] : null);
  const rot = roll > 0 && roll < 1 ? -roll * Math.PI * 2 : 0;
  setCam(X, cam); floorShadow(k, .8);
  charLayer(cam, L, () => { if (rot) { const cx = k.x, cy = k.y - 150; HL.save(); HL.translate(cx, cy); HL.rotate(rot); HL.translate(-cx, -cy); drawKit(P(k, { lift: k.lift + 60 })); HL.restore(); } else drawKit(k); }, k.x);
  setCam(X, cam); if (!rot) glowFX(k, t);
  return L;
}, 16);
S(.8, 1.5, (t, u) => { // глаза крупно: видит удар заранее
  const k = kit3(t, LIGHT.cyan, 16, { x: 540, expr: 'determined', fist: true, glow: ALL, irisGlow: 1, look: [.9, -.3], ...GUARD, shadow: false }); ground(k);
  const [hx, hy] = headPos(k); const cam = { x: hx + 20, y: hy + 10, z: mix(4.4, 5.2, eio(u)), r: .04 };
  return stage(t, cam, LIGHT.cyan, roofBokeh, [k]);
}, 16);
S(1.5, 2.5, (t, u) => { // замедление: боковой удар, Кит уже внизу
  const tt = 1.5 + (t - 1.5) * .45, p = eout(seg(tt, 1.62, 1.86));
  const rob = { aF: [-1.13, -1.13], extF: mix(.55, 1.55, p), aB: [.5, .3], lean: -.06 * p, eye: 1.4 };
  const d = eio(seg(tt, 1.5, 1.58));
  const k = kit3(t, LIGHT.cyan, 16, { x: 700, expr: 'determined', look: [.5, -1], fist: true, glow: ALL, irisGlow: 1 }); Object.assign(k, blend(GUARD, DUCK, d)); ground(k); k.lean = .35 * d;
  const cam = { x: mix(900, 980, u), y: 590, z: 1.3, r: .06 }; [cam.sx, cam.sy] = handheld(t);
  const gA = .45 * (1 - seg(tt, 1.75, 1.86));
  return stage(t, cam, LIGHT.cyan, roofBG, [k], rob, (ri) => { if (ri && p > .2 && p < 1) for (let i = 0; i < 6; i++) speedStreak(ri.fistF[0] + 80, ri.fistF[1] - 50 + i * 22, ri.fistF[0] + 420 + i * 30, ri.fistF[1] - 50 + i * 22, .6, 6); },
    gA > 0 ? [[() => robotDraw({ aF: [-1.13, -1.13], extF: 1.55, aB: [.5, .3] }), gA + .3, () => robotDraw(rob)]] : null);
}, 16);
S(2.5, 3.6, (t, u) => { // прыжок-апперкот → стоп-кадр
  const tf = Math.min(t, 3.0), up = eout(seg(tf, 2.5, 2.98));
  const k = kit3(tf, LIGHT.cyan, 16, { x: mix(720, 940, up), expr: 'angry', look: [.8, -.8], fist: true, glow: ALL, irisGlow: 1 });
  Object.assign(k, blend(DUCK, JUMP, eout(seg(tf, 2.5, 2.7)))); k.lift = -300 * up; k.lean = .15 * up;
  const rob = { aF: [-1.13, -1.13], extF: mix(1.55, 1.1, up), aB: [.5, .3], lean: .05 * up, eye: 1.6 };
  const cam = { x: mix(950, 1080, up), y: mix(560, 420, up), z: mix(1.2, 1.5, eio(seg(tf, 2.5, 3))), r: mix(.05, -.05, up) };
  const L = stage(tf, cam, LIGHT.cyan, roofBG, [k], rob, () => { if (up > .3) radialLines(.5); });
  if (t > 3.0) { X.setTransform(1, 0, 0, 1, 0, 0); X.save(); X.globalCompositeOperation = 'saturation'; X.fillStyle = 'rgba(128,128,128,.8)'; X.fillRect(0, 0, W, H); X.restore();
    const s = eback(seg(t, 3.0, 3.25)); X.save(); X.translate(560, 300); X.rotate(-.07); X.scale(.6 + .4 * s, .6 + .4 * s); X.globalAlpha = cl((t - 3.0) / .08);
    X.font = 'bold 190px Pangolin'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineWidth = 20; X.strokeStyle = INK; X.strokeText('СТОП.', 0, 0); X.fillStyle = '#fff'; X.fillText('СТОП.', 0, 0); X.restore(); X.globalAlpha = 1; }
  return L;
}, 16);

// ===== КИТ ОБЪЯСНЯЕТ (доска) =====
S(4.5, 5.9, (t, u) => {
  const wave = tri(t, 4.85, .3), point = eio(seg(t, 5.35, 5.6));
  const k = kit3(t, LIGHT.board, 16, { x: 960, view: 0, expr: point > .5 ? 'smirk' : 'joy', talk: talkAt(t), look: [0, point > .5 ? -.6 : 0], shadow: false });
  k.aF = mix(IDLE.aF, [2.4, 3.3], wave); k.aN = mix(IDLE.aN, [-2.75, -2.95], point); k.lift = -3 * Math.sin(t * 2.5);
  const cam = { x: 960, y: FY - 250, z: mix(1.85, 2.05, eio(u)), r: 0 };
  return stage(t, cam, LIGHT.board, (c) => boardBG(t), [k]);
});
S(5.9, 7.4, (t, u) => {
  const gl = [0, 1, 2].map(i => .3 + .7 * tri(t, 6.25 + i * .38, .35));
  const k = kit3(t, LIGHT.board, 16, { x: 960, view: 0, expr: 'smirk', talk: talkAt(t), look: t < 6.95 ? [0, -.85] : [0, 0], glow: gl, shadow: false });
  k.aN = [-2.75, -2.95];
  const [hx, hy] = headPos(k); const z = mix(3.2, 3.5, eio(u)); const cam = { x: hx, y: hy - 55, z, r: 0 };
  return stage(t, cam, LIGHT.board, (c) => boardBG(t), [k], null, () => {
    [['1 сек', -150, -95], ['2 сек', 0, -125], ['3 сек', 150, -95]].forEach(([lab, dx, dy], i) => { const [tx, ty] = tipPos(k, i); chalkArrow(hx + dx, hy + dy - 20, tx + (i - 1) * 4, ty - 6, seg(t, 6.0 + i * .38, 6.3 + i * .38), z, lab); });
  });
});

// ===== 5 ЛЕТ: зима, первая прядь =====
S(7.4, 9.2, (t, u) => {
  const ign = eout(seg(t, 8.9, 9.05));
  const k = kit3(t, LIGHT.winter, 5, { x: 900, flip: true, expr: ign > .2 ? 'shock' : 'joy', look: [-.2, -.9], glow: [ign, 0, 0], irisGlow: ign * .6 });
  k.aF = mix([.3, 2.4], [.5, 2.9], .5 + .5 * Math.sin(t * 3)); k.lift = -4 * Math.abs(Math.sin(t * 3));
  const cam = { x: 840, y: 720, z: mix(1.7, 1.95, eio(u)), r: 0 };
  const L = stage(t, cam, LIGHT.winter, winterBG, [k], null, () => { if (ign > 0 && ign < 1) { X.save(); X.globalCompositeOperation = 'lighter'; const [tx, ty] = tipPos(k, 0); X.strokeStyle = `rgba(${CYAN},${1 - ign})`; X.lineWidth = 6; X.beginPath(); X.arc(tx, ty, 20 + 160 * ign, 0, 7); X.stroke(); X.restore(); } });
  snowFG(t); return L;
}, 5);
S(9.2, 9.9, (t, u) => {
  const k = kit3(t, LIGHT.winter, 5, { x: 900, flip: true, expr: 'shock', look: [-1, -.1], glow: [1, 0, 0], irisGlow: .8, shadow: false });
  const [hx, hy] = headPos(k); const cam = { x: hx - 60, y: hy + 10, z: mix(3.0, 3.5, eio(u)), r: -.03 };
  const L = stage(t, cam, LIGHT.winter, winterBG, [k], null, () => { const q = seg(t, 9.25, 9.85); const bx = mix(hx - 700, hx + 10, q), by = hy - 40 - Math.sin(q * Math.PI) * 60; futurePath([[hx - 700, hy - 40], [bx, by]], .7, 4); ghostLayer(cam, () => { HL.beginPath(); HL.arc(bx, by, 20, 0, 7); HL.fillStyle = '#fff'; HL.fill(); }, .8); });
  snowFG(t); return L;
}, 5);
S(9.9, 11.6, (t, u) => {
  const d = eio(seg(t, 10.08, 10.22)) * (1 - eio(seg(t, 10.75, 10.95)));
  const k = kit3(t, LIGHT.winter, 5, { x: 1000, flip: true, expr: t > 10.8 ? 'joy' : (d > .3 ? 'determined' : 'shock'), look: [-1, -.2], glow: [mix(1, .45, seg(t, 11, 11.6)), 0, 0], irisGlow: .6 * (1 - seg(t, 10.9, 11.4)) });
  Object.assign(k, blend(IDLE, DUCK, d)); ground(k); if (t > 10.95) k.lift = (k.lift || 0) - 20 * Math.abs(Math.sin((t - 10.95) * 9)) * (1 - seg(t, 10.95, 11.6));
  const cam = { x: mix(1000, 1060, u), y: 740, z: 1.85, r: .02 }; [cam.sx, cam.sy] = handheld(t);
  const L = stage(t, cam, LIGHT.winter, winterBG, [k], null, () => {
    const q = seg(t, 10.0, 10.55), bx = mix(200, 1900, q), by = 700 - Math.sin(q * Math.PI) * 90;
    if (t < 10.4) futurePath([[200, 700], [800, 620], [1050, 640]], .7 * (1 - seg(t, 10.1, 10.4)), 5);
    if (q > 0 && q < 1) { X.strokeStyle = 'rgba(255,255,255,.5)'; X.lineWidth = 18; X.lineCap = 'round'; X.beginPath(); X.moveTo(bx, by); X.lineTo(bx - 120, by + 6); X.stroke(); ball(bx, by, 20, 'snow'); }
    dust(1700, 700, 10.42, t, 26, .7, '245,250,255', 9);
  });
  snowFG(t); return L;
}, 5);

// ===== 12 ЛЕТ: лето, вторая прядь =====
S(11.6, 13.0, (t, u) => {
  const ign = eout(seg(t, 12.5, 12.65)), x = 300 + (t - 11.6) * 820;
  const k = kit3(t, LIGHT.park, 12, { x, expr: ign > .2 ? 'shock' : 'determined', glow: [.45, ign, 0], irisGlow: ign * .6, ...runSide((t - 11.6) * 2 * Math.PI * 1.6) }); k.fist = true;
  const cam = { x: x + 120, y: 680, z: 1.3, r: -.03 }; [cam.sx, cam.sy] = handheld(t);
  return stage(t, cam, LIGHT.park, parkBG, [k], null, () => { if (ign > 0 && ign < 1) { X.save(); X.globalCompositeOperation = 'lighter'; const [tx, ty] = tipPos(k, 1); X.strokeStyle = `rgba(${CYAN},${1 - ign})`; X.lineWidth = 6; X.beginPath(); X.arc(tx, ty, 20 + 170 * ign, 0, 7); X.stroke(); X.restore(); } });
}, 12);
S(13.0, 14.2, (t, u) => {
  const lb = eio(seg(t, 13.35, 13.55)) * (1 - eio(seg(t, 13.85, 14.1)));
  const k = kit3(t, LIGHT.park, 12, { x: 900, expr: lb > .4 ? 'determined' : 'neutral', look: [1, -.5], glow: [.45, 1, 0], irisGlow: .6, fist: true, ...GUARD });
  k.lean = -.42 * lb; k.aN = mix(GUARD.aN, [-1.2, -.6], lb); k.aF = mix(GUARD.aF, [-.9, -.3], lb);
  const cam = { x: 980, y: 700, z: 1.35, r: -.04 }; [cam.sx, cam.sy] = handheld(t);
  return stage(t, cam, LIGHT.park, parkBG, [k], null, () => {
    const q = seg(t, 13.25, 13.85), bx = mix(2100, -300, q), by = 560 + Math.sin(q * Math.PI) * -40;
    futurePath([[2100, 560], [1000, 520], [-300, 560]], .65 * (1 - seg(t, 13.3, 13.7)), 5);
    if (q > 0 && q < 1) { X.strokeStyle = 'rgba(255,255,255,.55)'; X.lineWidth = 22; X.lineCap = 'round'; X.beginPath(); X.moveTo(bx, by); X.lineTo(bx + 160, by); X.stroke(); ball(bx, by, 24, 'foot'); }
  });
}, 12);
S(14.2, 15.3, (t, u) => {
  const k = kit3(t, LIGHT.park, 12, { x: 900, expr: t > 14.45 ? 'smirk' : 'neutral', headYaw: mix(.62, .12, eio(seg(t, 14.25, 14.55))), look: [-.1, 0], glow: [.45, mix(1, .45, u), 0], blush: .4, shadow: false });
  k.aF = mix(IDLE.aF, [.9, 2.6], eio(seg(t, 14.6, 14.85)));
  const [hx, hy] = headPos(k); const cam = { x: hx - 30, y: hy + 90, z: mix(2.4, 2.7, eio(u)), r: mix(-.05, -.02, u) };
  return stage(t, cam, LIGHT.park, parkBG, [k], null, () => { const q = seg(t, 14.3, 15.3), bx = hx + 420 + 300 * q, by = hy + 200 - Math.abs(Math.sin(q * 9)) * 120 * (1 - q); ball(bx, by, 14, 'foot'); });
}, 12);

// ===== 16 ЛЕТ: третья молчит =====
S(15.3, 17.0, (t, u) => {
  const flick = .3 * (tri(t, 16.35, .05) + tri(t, 16.5, .04));
  const k = kit3(t, LIGHT.sunset, 16, { x: 760, y: 860 + 170, ...SIT, headYaw: 1.2, expr: 'neutral', look: [.6, -.2], glow: [.4, .4, flick], shadow: false });
  k.lN = [1.45 + .12 * Math.sin(t * 2), .12 + .25 * Math.sin(t * 2)]; k.lF = [1.32 - .1 * Math.sin(t * 2 + 1), .05 - .2 * Math.sin(t * 2 + 1)];
  const cam = { x: mix(940, 880, u), y: mix(720, 690, u), z: mix(1.55, 1.8, eio(u)), r: 0 };
  const bg = (c, tt) => { roofBG(c, tt); X.fillStyle = '#4a3060'; X.strokeStyle = INK; X.lineWidth = 6; X.beginPath(); X.roundRect(640, 862, 230, 100, 8); X.fill(); X.stroke(); X.fillStyle = '#5c3c74'; X.fillRect(646, 866, 218, 18);
    X.strokeStyle = 'rgba(0,0,0,.35)'; X.lineWidth = 3; for (let i = 0; i < 6; i++) { X.beginPath(); X.moveTo(670 + i * 30, 895); X.lineTo(670 + i * 30, 945); X.stroke(); } X.fillStyle = 'rgba(255,170,100,.7)'; X.fillRect(862, 866, 6, 92); };
  return stage(t, cam, LIGHT.sunset, bg, [k]);
}, 16);

// ===== ОН =====
S(17.0, 17.72, (t, u) => {
  const k = kit3(t, LIGHT.sunset, 16, { x: 640, expr: 'shock', look: [.6, -1], headTilt: -.15, glow: [.4, .4, 0] });
  const cam = { x: 900, y: 380, z: .78, r: .05 };
  const L = stage(t, cam, LIGHT.sunset, roofBG, [k]);
  X.setTransform(1, 0, 0, 1, 0, 0); const q = eio(u), mx = mix(1750, 1150, q), my = mix(60, 760, q);
  X.save(); X.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const w = i / 14, px = mix(mx, 1800 + 300, w * .5), py = mix(my, -500, w * .5); X.fillStyle = `rgba(255,${120 - i * 6},60,${.5 * (1 - w)})`; X.beginPath(); X.arc(px, py, 50 * (1 - w * .6), 0, 7); X.fill(); }
  const g = X.createRadialGradient(mx, my, 5, mx, my, 160); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(.3, 'rgba(255,90,60,.8)'); g.addColorStop(1, 'rgba(255,60,40,0)'); X.fillStyle = g; X.fillRect(mx - 160, my - 160, 320, 320); X.restore();
  return L;
}, 16);
S(17.72, 19.0, (t, u) => {
  const land = eout(seg(t, 17.72, 18.1)), eyeOn = t < 18.3 ? 0 : (t < 18.45 ? (Math.sin(t * 80) > 0 ? 1 : .1) : 1.3);
  const rob = { aF: [-.4, -.2], aB: [.5, .3], lean: mix(-.25, 0, land), eye: eyeOn, y: FY + 60 * (1 - land) };
  const st = eback(seg(t, 17.9, 18.3));
  const k = kit3(t, LIGHT.sunset, 16, { x: 620, expr: t > 18.4 ? 'angry' : 'shock', look: [.8, -.6], glow: [.4, .4, 0], fist: true }); Object.assign(k, blend(IDLE, GUARD, st)); ground(k);
  const cam = { x: 1030, y: 520, z: .9, r: .08 }; [cam.sx, cam.sy] = shakeAt(t, SHAKES);
  const L = stage(t, cam, LIGHT.sunset, roofBG, [k], rob, () => { dust(RX, FY, 17.72, t, 60, 2.2, '200,150,180', 21); sparks(RX, FY - 30, 17.72, t, 40, 1.3, 22);
    X.strokeStyle = INK; X.lineWidth = 5; for (const [a, l] of [[-2.8, 380], [-.3, 420], [2.9, 300], [.4, 260]]) { X.beginPath(); X.moveTo(RX, FY + 8); X.lineTo(RX + Math.cos(a) * l * eout(seg(t, 17.72, 17.9)), FY + 8 + Math.abs(Math.sin(a)) * 40 + 20); X.stroke(); } });
  flash(1 - seg(t, 17.72, 17.95)); return L;
}, 16);
S(19.0, 19.9, (t, u) => {
  const rob = { aF: [-.4, -.2], aB: [.5, .3], eye: 1.3 + .4 * Math.sin(t * 25) };
  const cam = { x: RX - 60, y: FY - 812, z: mix(4.2, 5.0, eio(u)), r: -.05 };
  return stage(t, cam, LIGHT.sunset, roofBG, [], rob);
}, 16);

// ===== РАЗ. ДВА. ТРИ. =====
const COUNT = [20.0, 20.8, 21.6];
const cglow = t => COUNT.map((c, i) => t < c ? (i < 2 ? .4 : 0) : mix(i < 2 ? .4 : 0, 1, eout(seg(t, c, c + .15))));
function countShot(t, u, z0, z1, r, yaw, dy) {
  const g = cglow(t), all = seg(t, 21.6, 21.75);
  const k = kit3(t, all > 0 ? LIGHT.cyan : LIGHT.sunset, 16, { x: 620, expr: 'determined', talk: talkAt(t), look: [.7, -.2], headYaw: yaw, glow: g, irisGlow: all, fist: true, ...GUARD, shadow: false }); ground(k);
  const [hx, hy] = headPos(k); const cam = { x: hx + 10, y: hy + dy, z: mix(z0, z1, eio(u)), r };
  const L = stage(t, cam, all > 0 ? LIGHT.cyan : LIGHT.sunset, roofBokeh, [k]);
  if (all > 0) { radialLines(.31); flash(.7 * (1 - seg(t, 21.6, 21.9)), CYAN); }
  return L;
}
S(19.9, 20.7, (t, u) => countShot(t, u, 3.8, 4.2, -.05, .62, -10), 16);
S(20.7, 21.5, (t, u) => countShot(t, u, 5.0, 5.4, .07, .45, 40), 16);
S(21.5, 22.3, (t, u) => countShot(t, u, 4.3, 5.1, 0, .15, 0), 16);

// ===== ВИЖУ ВСЁ =====
S(22.3, 23.4, (t, u) => { // замедленно: удар и уклон по «призракам»
  const tt = 22.3 + (t - 22.3) * .4, p = eout(seg(tt, 22.38, 22.62));
  const rob = { aF: [-1.13, -1.13], extF: mix(.55, 1.6, p), aB: [.5, .3], lean: -.08 * p, eye: 1.6 };
  const d = eio(seg(tt, 22.3, 22.36)), sl = seg(tt, 22.32, 22.74);
  const pose = tq => { const dd = eio(seg(tq, 22.3, 22.36)); const k = kit3(t, LIGHT.cyan, 16, { x: mix(700, 840, seg(tq, 22.32, 22.74)), expr: 'determined', look: [.6, -1], fist: true, glow: ALL, irisGlow: 1 }); Object.assign(k, blend(GUARD, DUCK, dd)); ground(k); k.lean = .3 * dd; return k; };
  const k = pose(tt);
  const cam = { x: mix(940, 1040, u), y: 600, z: 1.25, r: -.06 }; [cam.sx, cam.sy] = handheld(t);
  const gh = [[() => robotDraw({ aF: [-1.13, -1.13], extF: 1.6, aB: [.5, .3] }), .6 * (1 - seg(tt, 22.5, 22.62)), () => robotDraw(rob)], [() => drawKit(pose(tt + .25)), .35]];
  const L = stage(t, cam, LIGHT.cyan, roofBG, [k], rob, (ri) => { if (ri && p > .2 && p < 1) for (let i = 0; i < 6; i++) speedStreak(ri.fistF[0] + 80, ri.fistF[1] - 50 + i * 22, ri.fistF[0] + 420 + i * 30, ri.fistF[1] - 50 + i * 22, .6, 6); }, gh);
  X.setTransform(1, 0, 0, 1, 0, 0); X.save(); X.globalCompositeOperation = 'saturation'; X.fillStyle = 'rgba(128,128,128,.35)'; X.fillRect(0, 0, W, H); X.restore();
  return L;
}, 16);
S(23.4, 24.15, (t, u) => { // прыжок-апперкот
  const up = eout(seg(t, 23.45, 23.95)), hit = t >= 23.95;
  const k = kit3(t, LIGHT.cyan, 16, { x: mix(840, 1110, up), expr: 'angry', look: [.7, -.9], fist: true, glow: ALL, irisGlow: 1 });
  Object.assign(k, blend(DUCK, JUMP, eout(seg(t, 23.4, 23.6)))); k.lift = -390 * up; k.lean = .22 * up;
  const rob = { aF: [-1.13, -1.13], extF: mix(1.5, 1.0, up), aB: [.5, .3], lean: hit ? .12 : 0, eye: hit ? .3 : 1.6, crack: hit ? 1 : 0 };
  const cam = { x: mix(1050, 1160, up), y: mix(520, 380, up), z: mix(1.1, 1.4, up), r: mix(.1, -.05, up) }; [cam.sx, cam.sy] = shakeAt(t, SHAKES);
  const L = stage(t, cam, LIGHT.cyan, roofBG, [k], rob, (ri) => { if (t > 23.7 && t < 23.95) radialLines(.73); if (ri) { burst(RX - 60, FY - 812, t - 23.95, 1.4); sparks(RX - 60, FY - 812, 23.95, t, 50, 1.3, 41); } });
  flash(hit ? .9 * (1 - seg(t, 23.95, 24.1)) : 0); return L;
}, 16);
S(24.15, 25.6, (t, u) => { // робот заваливается
  const f = ein(seg(t, 24.15, 25.4)), land = eio(seg(t, 24.15, 24.5));
  const rob = { aF: mix([-1.13, -1.13], [-2.4, -2.9], eio(seg(t, 24.15, 24.9))), extF: 1.2, aB: [.9, 1.4], lean: mix(.12, 1.25, f), eye: .2 * (Math.sin(t * 40) > .5 ? 1 : 0), crack: 1 };
  const k = kit3(t, LIGHT.cyan, 16, { x: mix(1110, 980, land), expr: 'angry', look: [.8, -.4], fist: true, glow: ALL, irisGlow: .8 });
  Object.assign(k, blend(JUMP, GUARD, land)); k.lift = -300 * (1 - land) * (1 - land); if (land >= 1) ground(k);
  const cam = { x: mix(1150, 1250, u), y: mix(520, 560, u), z: mix(.95, .88, u), r: .03 }; [cam.sx, cam.sy] = shakeAt(t, SHAKES);
  return stage(t, cam, LIGHT.cyan, roofBG, [k], rob, () => { sparks(RX - 60 + 300 * f, FY - 800 + 300 * f, 24.5, t, 30, 1, 51); sparks(RX + 200, FY - 500, 25.0, t, 30, 1, 52); dust(RX, FY, 24.9, t, 30, 1.4, '200,150,180', 53); });
}, 16);
S(25.6, 26.9, (t, u) => { // тишина, пыль за парапетом
  const k = kit3(t, LIGHT.sunset, 16, { x: 980, expr: 'determined', look: [.8, .1], glow: [0, 1, 2].map(() => mix(1, .7, u)), irisGlow: mix(.8, .3, u), ...IDLE }); k.lift = -3 * Math.sin(t * 2.5);
  const cam = { x: 1150, y: mix(620, 600, u), z: mix(1.1, 1.25, eio(u)), r: 0 }; [cam.sx, cam.sy] = shakeAt(t, SHAKES);
  return stage(t, cam, LIGHT.sunset, roofBG, [k], null, () => { const g = eout(seg(t, 25.9, 26.9)); X.fillStyle = `rgba(200,150,180,${.55 * (1 - .5 * g)})`; for (let i = 0; i < 9; i++) { X.beginPath(); X.arc(1500 + i * 120 + 40 * Math.sin(i), 850 - g * (180 + 60 * (i % 3)), 90 + 90 * g, 0, 7); X.fill(); } });
}, 16);

// ===== ВОПРОС ЗРИТЕЛЮ =====
S(26.9, 30, (t, u) => {
  const k = kit3(t, LIGHT.sunset, 16, { x: 980, expr: t < 27.4 ? 'determined' : (t < 29.2 ? 'neutral' : 'smirk'), talk: talkAt(t), headYaw: mix(.62, .1, eio(seg(t, 27.0, 27.4))), look: [-.05, 0], glow: [0, 1, 2].map(() => mix(.7, .45, u)), blush: .3, ...IDLE, shadow: false });
  k.lift = -3 * Math.sin(t * 2.5); k.aF = mix(IDLE.aF, [.9, 2.6], eio(seg(t, 28.0, 28.3)) * (1 - eio(seg(t, 29.0, 29.3))));
  const [hx, hy] = headPos(k); const cam = { x: hx - 60, y: hy + 70, z: mix(2.5, 2.9, eio(u)), r: 0 };
  const L = stage(t, cam, LIGHT.sunset, roofBG, [k]);
  if (t > 29.0) { X.setTransform(1, 0, 0, 1, 0, 0); const a = eio(seg(t, 29.0, 29.35)); X.globalAlpha = a; X.font = 'bold 130px Pangolin'; X.textAlign = 'right'; X.textBaseline = 'alphabetic'; X.lineWidth = 16; X.strokeStyle = INK; X.strokeText('КИТ', W - 70, 180); X.fillStyle = '#fff'; X.fillText('КИТ', W - 70, 180); X.font = '40px Pangolin'; X.fillStyle = `rgb(${CYAN})`; X.fillText('3 пряди · 3 секунды', W - 74, 236); X.globalAlpha = 1; }
  return L;
}, 16);

// ---------- экранные надписи ----------
const STRAND_T = [[8.9, 'ПРЯДЬ 1', '1 секунда'], [12.5, 'ПРЯДЬ 2', '2 секунды'], [21.6, 'ПРЯДЬ 3', '3 секунды']];
function strandTitle(t) { for (const [t0, a, b] of STRAND_T) { const d = t - t0; if (d < 0 || d > 1.5) continue; const s = eback(cl(d / .25)), al = 1 - seg(d, 1.2, 1.5);
  X.setTransform(1, 0, 0, 1, 0, 0); X.save(); X.translate(110, 230); X.rotate(-.04); X.scale(s, s); X.globalAlpha = al; X.textAlign = 'left'; X.textBaseline = 'middle';
  X.font = 'bold 120px Pangolin'; X.lineWidth = 16; X.strokeStyle = INK; X.strokeText(a, 0, 0); X.shadowColor = `rgb(${CYAN})`; X.shadowBlur = 30; X.fillStyle = `rgb(${CYAN})`; X.fillText(a, 0, 0); X.shadowBlur = 0;
  X.font = '56px Pangolin'; X.lineWidth = 10; X.strokeText(b, 8, 90); X.fillStyle = '#fff'; X.fillText(b, 8, 90); X.restore(); } }
function ui(text, a = 1) { X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = a; X.fillStyle = 'rgba(10,8,16,.7)'; X.beginPath(); X.roundRect(56, 52, 300, 62, 10); X.fill(); X.fillStyle = `rgb(${CYAN})`; X.beginPath(); X.arc(86, 83, 9, 0, 7); X.fill(); X.font = '36px Pangolin'; X.fillStyle = '#fff'; X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText(text, 108, 85); X.globalAlpha = 1; }
function post3(t, L, i) {
  X.setTransform(1, 0, 0, 1, 0, 0);
  X.save(); X.globalCompositeOperation = 'soft-light'; X.fillStyle = L.grade; X.fillRect(0, 0, W, H); X.restore();
  TMP.setTransform(1, 0, 0, 1, 0, 0); TMP.filter = 'contrast(2.4) brightness(.72) blur(16px)'; TMP.clearRect(0, 0, W, H); TMP.drawImage(cv, 0, 0); TMP.filter = 'none';
  X.save(); X.globalCompositeOperation = 'screen'; X.globalAlpha = L.bloom; X.drawImage(TMPc, 0, 0); X.restore();
  const g = X.createRadialGradient(W / 2, H / 2, 380, W / 2, H / 2, 1200); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,4,20,.45)'); X.fillStyle = g; X.fillRect(0, 0, W, H);
  X.save(); X.globalAlpha = .05; X.globalCompositeOperation = 'overlay'; X.drawImage(NOISE, -((i * 137) % 280), -((i * 71) % 220)); X.restore();
}

// ---------- голос и субтитры ----------
const VO = [[.25, 'Этот удар я увидел за три секунды до него.'], [3.05, 'Стоп. Давай сначала.'], [4.85, 'Видишь три пряди? Каждая — секунда будущего.'], [7.6, 'Первая проснулась, когда мне было пять.'], [10.0, 'Одна секунда.'],
  [12.1, 'Вторая — в двенадцать. Две секунды.'], [15.6, 'А третья молчала.'], [17.95, 'Пока не пришёл он.'], [20.0, 'Раз.'], [20.8, 'Два.'], [21.6, 'Три.'], [25.7, 'Я увидел всё.'], [27.6, 'А что бы ты сделал за три секунды?']];
window.VO = VO;
function captions(t) { X.setTransform(1, 0, 0, 1, 0, 0); VO.forEach(([t0, s], idx) => { const d = (window.VODUR || {})[idx] || 1.5; if (t >= t0 - .05 && t < t0 + d + .25) { X.globalAlpha = cl((t - t0 + .05) / .08); X.font = '62px Pangolin'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round'; X.lineWidth = 13; X.strokeStyle = 'rgba(10,6,18,.95)'; X.strokeText(s, W / 2, H - 96); X.fillStyle = '#fff'; X.fillText(s, W / 2, H - 96); X.globalAlpha = 1; } }); }

// ---------- рендер ----------
function shotAt(t) { return SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1]; }
function renderWorld(t) { const s = shotAt(t); return s.fn(t, (t - s.a) / (s.b - s.a)); }
function drawFrame(i) {
  const t = i / FPS;
  X.setTransform(1, 0, 0, 1, 0, 0); X.filter = 'none'; X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.fillStyle = '#000'; X.fillRect(0, 0, W, H);
  let L;
  if (t >= 3.6 && t < 4.5) { // перемотка к началу
    const u = (t - 3.6) / .9, tw = cl(2.95 * (1 - eio(u)), 0, 2.95); L = renderWorld(tw); post3(tw, L, i);
    TMP.setTransform(1, 0, 0, 1, 0, 0); TMP.clearRect(0, 0, W, H); TMP.drawImage(cv, 0, 0); const R = rng(i);
    for (let b = 0; b < 14; b++) { const y = R() * H, h = 20 + R() * 90, dx = (R() - .5) * 160; X.drawImage(TMPc, 0, y, W, h, dx, y, W, h); }
    X.save(); X.globalCompositeOperation = 'color'; X.fillStyle = 'rgba(60,200,220,.35)'; X.fillRect(0, 0, W, H); X.restore();
    X.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 0; y < H; y += 6) X.fillRect(0, y, W, 2);
    X.font = 'bold 90px Pangolin'; X.fillStyle = '#fff'; X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText('◀◀', 80, 120);
  } else {
    L = renderWorld(t); post3(t, L, i);
    const s = shotAt(t); if (s.age) ui('ВОЗРАСТ · ' + s.age, Math.min(1, (t - s.a) / .1));
  }
  strandTitle(t); captions(t);
  if (t > 29.6) flash(eio(seg(t, 29.6, 30)), '0,0,0');
  return t;
}
window.frame = (i, q = .92) => { drawFrame(i); return cv.toDataURL('image/jpeg', q); };
window.ready = async () => { await Promise.all([document.fonts.load('40px Pangolin', 'Кит'), document.fonts.load('40px Pangolin', 'Kit 0123 ◀')]); return true; };
window.SHOTS = SHOTS;
if (!location.search.includes('render')) window.ready().then(() => { const t0 = performance.now(); const loop = () => { const i = Math.floor((performance.now() - t0) / 1000 * FPS) % (FPS * DUR); drawFrame(i); requestAnimationFrame(loop); }; loop(); });
