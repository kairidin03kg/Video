// Эпизод 5 «What If You Could Rewind 10 Seconds?» — 3D-фоны + 2D-персонажи v4, кадры по таймкодам голоса.
import * as THREE from './three.js';
import { drawHero, drawSide, gait, SIDE_STAND, EXPR, POSE, INK } from './hero4.js';
import { SETS, BLEACH } from './ep5sets.js';
import { paintSet } from './flat5.js';
import { REX, COACH, MIA, crowdKid } from './cast5.js';

const W = 1920, H = 1080;
const cam = new THREE.PerspectiveCamera(32, W / H, .05, 300);
const cv = document.createElement('canvas'); cv.width = W; cv.height = H; document.body.style.margin = 0; document.body.appendChild(cv);
const x = cv.getContext('2d');
const L = await (await fetch('ep5_lines.json')).json();
const T = i => L[i].start, END = L[L.length - 1].end + 2.2;
window.DUR = END;

// ---------- утилиты ----------
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const ease = k => (k = cl(k), k * k * (3 - 2 * k)), back = k => { k = cl(k); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const V = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function armsMix(A, B, k) { const one = (a, b) => [V(a[0], b[0], k), V(a[1], b[1], k), k < .5 ? a[2] : b[2], k < .5 ? a[3] : b[3], k < .5 ? a[4] : b[4]];
  return { R: one(A.R, B.R), L: one(A.L || A.R, B.L || B.R) }; }
const P = n => POSE[n];
const ARMS = {
  snap: { R: [[46, 30], [40, -58], 'thumb'], L: P('idle').R },
  snapped: { R: [[46, 30], [44, -60], 'open'], L: P('idle').R },
  tie: { R: [[4, 84], [-6, 168], 'fist'], L: [[4, 84], [-30, 160], 'fist'] },
  write: { R: [[18, 74], [-36, 104], 'point'], L: [[16, 80], [-58, 112], 'fist'] },
  explain: { R: [[52, 60], [96, 6], 'palm'], L: P('idle').R },
  hold: { R: [[18, 80], [-34, 70], 'fist'], L: [[18, 80], [-34, 70], 'fist'] },
  panic: { R: [[60, -40], [50, -130], 'open'], L: [[60, -40], [50, -130], 'open'] },
  face: { R: [[10, 88], [-60, -40], 'open', 1], L: P('idle').R },
  gun: { R: [[58, -62], [64, -150], 'fist'], L: [[6, 84], [16, 162], 'fist'] },
};
function walk(ph, a = 1, run = 0) {
  const sn = Math.sin(ph), f = Math.max(0, -sn), g = Math.max(0, sn), lift = run ? 40 : 18;
  const arm = h => run ? [[32, 58], [-4 - 30 * h, 118 - 44 * h], 'fist'] : [[10 - 6 * h, 82 - 4 * h], [16 - 18 * h, 160 - 26 * h], 'fist'];
  return { legs: [[-4 * sn * a, -lift * g * a], [4 * sn * a, -lift * f * a]], bob: -(run ? 12 : 6) * Math.abs(Math.cos(ph)) * a, arms: { R: arm(g * a), L: arm(f * a) } };
}
// ---------- проекция ----------
const vv = new THREE.Vector3();
function proj(X, Y, Z) { vv.set(X, Y, Z).project(cam); return [(vv.x + 1) / 2 * W, (1 - vv.y) / 2 * H, vv.z]; }
let SETX = 0;
function setCam(c, sh = 0) {
  const [px, py, pz] = c.pos, [lx, ly, lz] = c.look, j = sh ? [Math.sin(sh * 91) * .04 * sh, Math.cos(sh * 77) * .03 * sh, 0] : [0, 0, 0];
  cam.position.set(SETX + px + j[0], py + j[1], pz); cam.lookAt(SETX + lx + j[0], ly + j[1], lz); cam.fov = c.fov || 38; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
const UNIT = 566; // высота персонажа в единицах рисунка ≈ 1.6 м
function actorScreen(a) { const g = proj(SETX + a.x, a.y || 0, a.z), h = proj(SETX + a.x, (a.y || 0) + 1.6, a.z); return { g, k: (g[1] - h[1]) / UNIT * (a.sc || 1) }; }
function drawActor(a, Tm) {
  const { g, k } = actorScreen(a); if (g[2] > 1 || k <= 0) return;
  const st = a.st, sc = st.scale || [1, 1];
  if (!a.noShadow) { const G = x.createRadialGradient(g[0], g[1], 0, g[0], g[1], 120 * k * sc[0]); G.addColorStop(0, 'rgba(40,20,70,.38)'); G.addColorStop(1, 'rgba(40,20,70,0)');
    x.save(); x.translate(g[0], g[1]); x.scale(1, .2); x.translate(-g[0], -g[1]); x.fillStyle = G; x.beginPath(); x.arc(g[0], g[1], 120 * k * sc[0], 0, 7); x.fill(); x.restore(); }
  const p = { ...(a.p || {}) }, f = { ...(p.face || EXPR.neutral) };
  const seed = a.seed || 0, bl = (Tm + seed * .7) % 3.4;
  if (!f.happyEyes && !(f.open > 1) && bl < .11 && !a.noBlink) f.open = .04;
  p.face = f;
  if (!p.side && !a.rot) { p.tilt = (p.tilt || 0) + Math.sin(Tm * 1.3 + seed) * 1.6; p.bob = (p.bob || 0) + Math.sin(Tm * 2.4 + seed * 1.7) * 2.5; }
  x.save(); x.translate(g[0], g[1]); if (a.rot) x.rotate(a.rot); x.scale(k * sc[0] * (a.sx || 1), k * sc[1] * (a.sy || 1)); if (a.flip) x.scale(-1, 1);
  if (p.side) drawSide(x, st, p); else drawHero(x, st, p); x.restore();
  a._head = [g[0] + Math.sin(a.rot || 0) * 470 * k * sc[1], g[1] - Math.cos(a.rot || 0) * 470 * k * sc[1], k * sc[1]];
}
// ---------- 2D-эффекты ----------
const FONT = s => `900 ${s}px "Inter Display", Inter, sans-serif`;
function label(str, X, Y, size, k = 1, o = {}) { if (k <= 0) return; x.save(); x.translate(X, Y); x.rotate(o.rot || 0); x.scale(k, k); x.font = FONT(size); x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineJoin = 'round'; x.strokeStyle = o.ink || INK; x.lineWidth = size * .2; x.strokeText(str, 0, 0); x.fillStyle = o.color || '#ffffff'; x.fillText(str, 0, 0); x.restore(); }
function pill(str, X, Y, size, k, bg, fg = '#fff', rot = 0) { if (k <= 0) return; x.save(); x.translate(X, Y); x.rotate(rot); x.scale(k, k); x.font = FONT(size); const w = x.measureText(str).width + size * 1.1, h = size * 1.5;
  x.fillStyle = bg; x.strokeStyle = INK; x.lineWidth = size * .12; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, h / 2); x.fill(); x.stroke(); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(str, 0, size * .04); x.restore(); }
function flash(a) { if (a <= 0) return; x.fillStyle = `rgba(255,255,255,${cl(a)})`; x.fillRect(0, 0, W, H); }
function burst(X, Y, R, a, col = '#fff4b0') { if (a <= 0) return; x.save(); x.globalAlpha = cl(a); x.strokeStyle = col; x.lineCap = 'round'; x.lineWidth = R * .08;
  for (let i = 0; i < 12; i++) { const an = i / 12 * 7 + .2; x.beginPath(); x.moveTo(X + Math.cos(an) * R * .45, Y + Math.sin(an) * R * .45); x.lineTo(X + Math.cos(an) * R, Y + Math.sin(an) * R); x.stroke(); } x.restore(); }
function ring(X, Y, R, a, col = '#ffffff') { if (a <= 0) return; x.save(); x.globalAlpha = cl(a); x.strokeStyle = col; x.lineWidth = 14 * a + 2; x.beginPath(); x.arc(X, Y, R, 0, 7); x.stroke(); x.restore(); }
function star(X, Y, R, rot, col = '#ffd23a') { x.save(); x.translate(X, Y); x.rotate(rot); x.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? R * .45 : R, a = -Math.PI / 2 + i * Math.PI / 5; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.closePath(); x.fillStyle = col; x.fill(); x.strokeStyle = INK; x.lineWidth = R * .16; x.stroke(); x.restore(); }
function dizzy(h, t) { if (!h) return; for (let i = 0; i < 4; i++) { const a = t * 5 + i * Math.PI / 2; star(h[0] + Math.cos(a) * 130 * h[2] * 2.2, h[1] - 120 * h[2] * 2.2 + Math.sin(a) * 30 * h[2] * 2.2, 26 * h[2] * 2.2, a); } }
function dust(X, Y, t, sz) { if (t < 0 || t > .8) return; x.save(); for (let i = 0; i < 7; i++) { const a = Math.PI + i / 6 * Math.PI, d = sz * (.4 + t * 1.6); x.globalAlpha = (1 - t / .8) * .9; x.fillStyle = '#fff6ea'; x.strokeStyle = INK; x.lineWidth = 3;
  x.beginPath(); x.arc(X + Math.cos(a) * d, Y + Math.sin(a) * d * .35, sz * (.25 + t * .3), 0, 7); x.fill(); x.stroke(); } x.restore(); }
function speedLines(t, a = 1) { x.save(); x.globalAlpha = .55 * a; x.strokeStyle = '#ffffff'; x.lineCap = 'round'; for (let i = 0; i < 14; i++) { const y = rnd(i) * H, l = 200 + rnd(i + 9) * 400, xx = ((rnd(i + 3) * W + t * 3000) % (W + l)) - l;
  x.lineWidth = 4 + rnd(i + 5) * 6; x.beginPath(); x.moveTo(xx, y); x.lineTo(xx + l, y); x.stroke(); } x.restore(); }
function vhs(t, label2 = '◀◀ REWIND') {
  x.fillStyle = 'rgba(40,70,190,.16)'; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(0,0,0,.13)'; for (let y = 0; y < H; y += 6) x.fillRect(0, y, W, 2);
  const ty = (t * 1400) % (H + 200) - 100; x.drawImage(cv, 0, ty, W, 60, 26, ty, W, 60); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(0, ty + 20, W, 14);
  if (Math.floor(t * 4) % 2 === 0) label(label2, 300, 110, 70, 1, { color: '#ffffff' });
}
function vignette(a) { const G = x.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .95); G.addColorStop(0, 'rgba(10,0,30,0)'); G.addColorStop(1, `rgba(10,0,30,${a})`); x.fillStyle = G; x.fillRect(0, 0, W, H); }
function shades(x2, R, t) { const ox = t * 40; x2.fillStyle = '#1d1738'; x2.strokeStyle = INK; x2.lineWidth = 5;
  for (const s2 of [-1, 1]) { x2.beginPath(); x2.roundRect(ox + s2 * 36 - 30, -2, 60, 36, 14); x2.fill(); x2.stroke(); x2.fillStyle = 'rgba(255,255,255,.55)'; x2.beginPath(); x2.ellipse(ox + s2 * 36 - 10, 8, 10, 4, -.4, 0, 7); x2.fill(); x2.fillStyle = '#1d1738'; }
  x2.beginPath(); x2.moveTo(ox - 8, 6); x2.lineTo(ox + 8, 6); x2.stroke(); }
function tired(x2, R, t) { const ox = t * 40; x2.strokeStyle = '#8b7fc0'; x2.lineWidth = 4; x2.lineCap = 'round'; for (const s2 of [-1, 1]) { x2.beginPath(); x2.arc(ox + s2 * 34, 26, 20, .3, Math.PI - .3); x2.stroke(); }
  x2.fillStyle = '#9b93b8'; for (let i = 0; i < 26; i++) { const a = rnd(i) * Math.PI * .9 + Math.PI * .05, rr = 60 + rnd(i + 4) * 32; x2.beginPath(); x2.arc(ox * .6 + Math.cos(a) * rr * .9, 10 + Math.sin(a) * rr, 2.4, 0, 7); x2.fill(); } }
// 2D-парта/стол (перед сидящим)
function desk(X, Z, w = 1.2, top = .6, col = '#d9a86a') { const a = proj(SETX + X - w / 2, top, Z), b = proj(SETX + X + w / 2, 0, Z), c = proj(SETX + X - w / 2, top, Z - .5);
  x.fillStyle = col; x.strokeStyle = INK; x.lineWidth = 4; x.beginPath(); x.rect(a[0], c[1], b[0] - a[0], a[1] - c[1]); x.fill(); x.stroke();
  x.fillStyle = '#b98348'; x.beginPath(); x.rect(a[0] + 8, a[1], b[0] - a[0] - 16, b[1] - a[1]); x.fill(); x.stroke(); }
function paper(X, Y, sc, rot, k47 = 0, stamp = 0) { x.save(); x.translate(X, Y); x.rotate(rot); x.scale(sc, sc);
  x.fillStyle = '#ffffff'; x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.roundRect(-210, -280, 420, 560, 14); x.fill(); x.stroke();
  x.font = FONT(54); x.fillStyle = INK; x.textAlign = 'left'; x.fillText('POP QUIZ', -170, -200); x.strokeStyle = '#a9b8e8'; x.lineWidth = 4;
  for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(-170, -130 + i * 62); x.lineTo(170, -130 + i * 62); x.stroke(); x.strokeStyle = '#2f9e44'; x.lineWidth = 9; if (k47 > i / 6) { x.beginPath(); x.moveTo(110, -150 + i * 62); x.lineTo(126, -134 + i * 62); x.lineTo(156, -170 + i * 62); x.stroke(); } x.strokeStyle = '#a9b8e8'; x.lineWidth = 4; }
  if (stamp > 0) { x.save(); x.rotate(-.25); x.scale(1 + (1 - back(stamp)) * 1.5, 1 + (1 - back(stamp)) * 1.5); x.globalAlpha = cl(stamp * 3); x.strokeStyle = '#e2342e'; x.lineWidth = 12; x.beginPath(); x.arc(0, 60, 130, 0, 7); x.stroke(); x.font = FONT(110); x.fillStyle = '#e2342e'; x.textAlign = 'center'; x.fillText('100%', 0, 100); x.restore(); }
  x.restore(); }
function cardBg(c1, c2) { const G = x.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, W * .7); G.addColorStop(0, c1); G.addColorStop(1, c2); x.fillStyle = G; x.fillRect(0, 0, W, H);
  x.save(); x.globalAlpha = .08; x.fillStyle = '#ffffff'; for (let i = 0; i < 18; i++) { x.beginPath(); x.arc(rnd(i) * W, rnd(i + 30) * H, 30 + rnd(i + 2) * 90, 0, 7); x.fill(); } x.restore(); }
function clock(X, Y, R, t) { x.save(); x.translate(X, Y); x.fillStyle = '#ffffff'; x.strokeStyle = INK; x.lineWidth = R * .07; x.beginPath(); x.arc(0, 0, R, 0, 7); x.fill(); x.stroke();
  x.fillStyle = '#ffd23a'; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R * .86, -Math.PI / 2, -Math.PI / 2 - Math.PI / 3 * cl(t), true); x.closePath(); x.fill();
  for (let i = 0; i < 12; i++) { const a = i / 12 * 7; x.beginPath(); x.moveTo(Math.cos(a) * R * .8, Math.sin(a) * R * .8); x.lineTo(Math.cos(a) * R * .9, Math.sin(a) * R * .9); x.stroke(); }
  const a = -Math.PI / 2 - t * Math.PI * 2 * 1.5; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * R * .7, Math.sin(a) * R * .7); x.stroke(); x.beginPath(); x.arc(0, 0, R * .08, 0, 7); x.fillStyle = INK; x.fill();
  // стрелка «назад»
  x.strokeStyle = '#e2463c'; x.lineWidth = R * .12; x.beginPath(); x.arc(0, 0, R * 1.2, -Math.PI * .1, -Math.PI * .9, true); x.stroke();
  x.fillStyle = '#e2463c'; x.beginPath(); const ax = Math.cos(-Math.PI * .9) * R * 1.2, ay = Math.sin(-Math.PI * .9) * R * 1.2; x.moveTo(ax - R * .2, ay - R * .02); x.lineTo(ax + R * .12, ay - R * .22); x.lineTo(ax + R * .1, ay + R * .2); x.fill(); x.restore(); }
function mini(st, X, Y, sc, p) { x.save(); x.translate(X, Y); x.scale(sc, sc); drawHero(x, st, p); x.restore(); }

// ---------- массовка ----------
const KIDS = Array.from({ length: 40 }, (_, i) => crowdKid(i + 1));
const crowd = [];
for (let row = 0; row < BLEACH.n; row++) for (let i = 0; i < 8; i++) { const n = row * 8 + i; if (rnd(n + 50) < .12) continue;
  crowd.push({ st: KIDS[n % KIDS.length], x: -9 + i * 2.5 + rnd(n) * 1.1 + (row % 2) * .9, y: BLEACH.h * (row + 1), z: BLEACH.z0 - row * BLEACH.dz, seed: n, row }); }
const RUNZ = [-3.75, -2.25, -0.75, .75, 2.25];
const runners = RUNZ.map((z, i) => ({ st: KIDS[(i * 7 + 3) % KIDS.length], x: -.8, z, seed: i * 3 + 1 }));
function crowdActors(mood, t) { return crowd.map(c => { const lau = mood === 'laugh', pr = rnd(c.seed + 3);
  return { ...c, noShadow: 1, p: { pose: lau ? (pr < .3 ? 'point' : pr < .55 ? 'hips' : 'idle') : (pr < .3 ? 'cross' : 'idle'), turn: (rnd(c.seed) - .5) * .8, bob: lau ? -Math.abs(Math.sin(t * 9 + c.seed)) * 14 : 0,
    face: lau ? EXPR.laugh : mood === 'shock' ? EXPR.shock : (pr < .5 ? EXPR.bored : EXPR.neutral), tilt: lau ? Math.sin(t * 9 + c.seed) * 4 : 0 } }; }); }
const runnerActors = (t, go = -1) => runners.map((a, i) => { const tt = go >= 0 ? t - go - i * .05 : -1;
  if (tt < 0) return { ...a, p: { pose: i % 2 ? 'hips' : 'cross', turn: .3, face: i % 3 ? EXPR.bored : EXPR.neutral } };
  const dx = tt * tt * 7 + tt * 3; return { ...a, x: a.x + dx, p: sideP(dx, 'run', { ...EXPR.angry, brow: .6 }, Math.min(1, .5 + tt)) }; });
const coach = (p, x0 = 1.3, z0 = -5.6) => ({ st: COACH, x: x0, z: z0, seed: 9, p });
const gunAfter = fire => x2 => { x2.save(); x2.translate(128, -560); x2.rotate(-.3); x2.fillStyle = '#3a3f5c'; x2.strokeStyle = INK; x2.lineWidth = 4;
  x2.beginPath(); x2.roundRect(-10, -14, 70, 22, 6); x2.fill(); x2.stroke(); x2.beginPath(); x2.roundRect(-12, -4, 22, 40, 6); x2.fill(); x2.stroke();
  if (fire > 0 && fire < .4) { x2.translate(80, -4); for (let i = 0; i < 10; i++) { const a = i / 10 * 7; x2.strokeStyle = '#ffd23a'; x2.lineWidth = 8; x2.beginPath(); x2.moveTo(Math.cos(a) * 18, Math.sin(a) * 18); x2.lineTo(Math.cos(a) * (60 + 60 * fire), Math.sin(a) * (60 + 60 * fire)); x2.stroke(); } } x2.restore(); };

// ---------- кадры ----------
// каждый: t0, set, cam(lt,d) -> {pos,look,fov,shake}, act(lt,d,Tm) -> actors[], over(lt,d,acts)
const REXZ = 3.0;
// ходьба в ПРОФИЛЬ: фаза шага берётся из пройденного пути → стопы не скользят
const CYC = { walk: .96, strut: 1.0, sneak: .7, run: 1.64 };
const sideP = (dist, kind, face, amp = 1, sd = 1) => ({ side: sd, gait: gait(dist / CYC[kind] * Math.PI * 2, kind, amp), face, turn: .85 });
const rexWalk = (x0, x1, lt, d, face = EXPR.neutral, sp = 1, kind = 'strut', amp = 1) => { const k = cl(lt / d), X = mix(x0, x1, k); return { st: REX, x: X, z: REXZ, seed: 1, p: sideP(X - x0, kind, face, amp) }; };
const TRACK = (extra = [], mood = 'neutral', t = 0, coachP, go) => [...crowdActors(mood, t), ...runnerActors(t, go), coach(coachP || { pose: 'cross', face: { open: .45, brow: .7, mouth: 'flat' }, turn: .2 }), ...extra];
const camW = { pos: [0.6, 1.7, 12], look: [0, 1.4, -1], fov: 46 };

const S = [];
const add = (t0, o) => S.push({ t0, ...o });
// 1 — падение у старта
add(0, { set: 'track', cam: lt => ({ pos: [mix(-2.4, -1.4, lt / 2), 1.15, 6.4], look: [mix(-2.2, -1.2, lt / 2), .95, 2.5], fov: 36 }),
  act: (lt, d, Tm) => { const tr = lt > 1.05; const k = cl((lt - 1.05) / .45), base = rexWalk(-4.2, -.4, Math.min(lt, 1.05), 1.05, { ...EXPR.smug, look: [.6, 0] });
    if (tr) { base.x = -.4 + k * .5; base.rot = ease(k) * 1.45; base.p = { side: 1, turn: .85, gait: { legs: [[-10 - 40 * k, 20], [30, 70]], arms: [[100 + 60 * k, 20], [140 + 30 * k, 30]], lean: 10 }, face: EXPR.shock }; base.noShadow = k > .6; }
    return TRACK([base], 'neutral', Tm); } });
add(T(1), { set: 'track', cam: lt => ({ pos: [.9, .45, 6.6], look: [.6, .2, 3], fov: 34, shake: lt < .35 ? 1 - lt / .35 : 0 }),
  act: (lt, d, Tm) => [...runnerActors(Tm), { st: REX, x: .1, z: REXZ, rot: 1.55, sy: .9, noShadow: 1, p: { pose: 'panic', turn: .6, face: { ...EXPR.shock, mouth: 'wavy' } } }],
  over: (lt, d, A) => { const h = A[A.length - 1]._head; dust(h[0], h[1] + 40, lt, 160); if (lt > .3) dizzy(h, lt); } });
add(T(2), { set: 'track', cam: lt => ({ pos: [mix(1.5, .6, ease(lt / 1.8)), mix(1.2, 1.9, ease(lt / 1.8)), mix(7.5, 12.5, ease(lt / 1.8))], look: [.4, 1.1, -1], fov: 44 }),
  act: (lt, d, Tm) => TRACK([{ st: REX, x: .1, z: REXZ, rot: 1.55, noShadow: 1, p: { pose: 'panic', turn: .6, face: EXPR.sad } }], 'shock', Tm),
  over: lt => pill('THE ENTIRE SCHOOL', W / 2, 140, 64, back(lt * 4), '#e2463c') });
add(T(3), { set: 'track', cam: lt => ({ pos: [mix(-1, 1, lt / 1.1), 2.4, -3.2], look: [mix(-1, 1, lt / 1.1), 1.8, -11], fov: 40 }),
  act: (lt, d, Tm) => crowdActors('laugh', Tm), over: lt => label('HA HA HA!', W * .72, 200, 90, back(lt * 5), { color: '#ffd23a', rot: -.1 }) });
add(T(4), { set: 'track', cam: lt => ({ pos: [1.3 + lt * .04, 1.35, -1.6 - lt * .25], look: [1.3, 1.25, -5.6], fov: 34 }),
  act: (lt, d, Tm) => { const go = lt > 1.4, k = cl((lt - 1.4) / .25), lau = go ? Math.sin((lt - 1.4) * 16) : 0;
    return [...crowdActors('laugh', Tm), coach(go ? { pose: 'hips', face: { ...EXPR.laugh }, bob: -Math.abs(lau) * 18, tilt: lau * 5, lean: lau * 3 } : { pose: 'cross', face: { open: .45, brow: .8, mouth: 'flat', lidTilt: .5 }, turn: .1 })]; },
  over: lt => { label('COACH BRICK', 380, 150, 56, back((lt - .1) * 4), { color: '#ffffff' }); pill('LAST LAUGH: 2009', 380, 250, 40, back((lt - .5) * 4), '#3e78c8'); } });
// 2 — щелчок и перемотка
const snapShot = (snapAt, face0, face1, at = 'track') => ({ set: at, cam: lt => ({ pos: [.9, 1.3, 6.6 - lt * .25], look: [.4, 1.25, 3], fov: 30 }),
  act: (lt, d, Tm) => { const up = ease((lt - (snapAt - .45)) / .35), sn = lt > snapAt;
    const arms = armsMix(POSE.idle, ARMS.snap, up); const A2 = sn ? ARMS.snapped : arms;
    return [{ st: REX, x: .4, z: REXZ, seed: 1, p: { arms: A2, turn: -.25, face: sn ? face1 : face0, tilt: sn ? 3 : 0 } }]; },
  over: (lt, d, A) => { const h = A[0]._head; if (!h) return; const hx = h[0] + 330 * h[2], hy = h[1] + 20 * h[2]; const q = lt - snapAt;
    if (q > 0) { burst(hx, hy, 260 * (1 + q), 1 - q * 2.5); ring(hx, hy, 80 + q * 900, 1 - q * 2); flash(.65 - q * 3); label('SNAP!', hx + 120, hy - 200, 80, back(q * 5), { color: '#ffd23a', rot: .15 }); } } });
add(T(5), { ...snapShot(1.15, { ...EXPR.angry, brow: .9, mouth: 'frown' }, EXPR.smug),
  act: (lt, d, Tm) => { const up = ease((lt - .7) / .35), sn = lt > 1.15; return [{ st: REX, x: .4, z: REXZ, seed: 1, p: { arms: sn ? ARMS.snapped : armsMix(POSE.idle, ARMS.snap, up), turn: -.25, face: sn ? EXPR.smug : { ...EXPR.angry, brow: .9 }, tilt: 3 },
    headFx: null }]; } });
add(T(6), { rewind: [T(5) - .3, .35] });
add(T(7), { set: 'track', cam: lt => ({ pos: [mix(-.6, -.2, lt / 1.5), 1.45, 9.2], look: [-.4, 1.2, -1], fov: 42 }),
  act: (lt, d, Tm) => TRACK([{ st: REX, x: -1.6, z: REXZ, seed: 1, p: { pose: 'idle', turn: .1, face: EXPR.neutral } }], 'neutral', Tm) });
add(T(8), { set: 'track', cam: lt => ({ pos: [-1.6 + lt * .05, 1.38, 5.2 - lt * .5], look: [-1.6, 1.28, 3], fov: 30 }),
  act: (lt, d, Tm) => [{ st: REX, x: -1.6, z: REXZ, seed: 1, p: { pose: 'cross', turn: .35, face: { ...EXPR.smug, look: [Math.sin(lt * 5) > 0 ? .8 : -.8, 0] }, tilt: 4 } }] });
// попытка 2
add(T(9), { set: 'track', cam: lt => ({ pos: [-4.0, 1.2, 6.2], look: [-4.2, 1.05, 2.5], fov: 38 }),
  act: (lt, d, Tm) => TRACK([rexWalk(-5, -3.6, lt, d, EXPR.smug, 1, 'strut', 1.15)], 'neutral', Tm), over: lt => pill('TRY #2', W / 2, 150, 70, back(lt * 4), '#3e78c8') });
add(T(10), { set: 'track', cam: lt => ({ pos: [mix(-2.2, .6, lt / 2.4), 1.15, 6.4], look: [mix(-2.2, .6, lt / 2.4), 1.05, 2], fov: 36 }),
  act: (lt, d, Tm) => { const a = rexWalk(-2.6, .9, lt, d, { ...EXPR.smug, look: [-.4, 0] }, .55); a.p.headFx = shades; return [...runnerActors(Tm), a]; },
  over: lt => label('LEGEND', W * .74, 220, 84, back((lt - .6) * 4), { color: '#ffd23a', rot: -.08 }) });
add(T(11), { set: 'track', cam: lt => ({ pos: [2.3, 1.2, 6.8], look: [2.2, 1.2, 2.5], fov: 36, shake: lt > .62 && lt < 1.1 ? 1.2 - (lt - .62) * 2.4 : 0 }),
  act: (lt, d, Tm) => { const hit = lt > .62; if (!hit) { const a = rexWalk(.9, 2.42, lt, .62, { ...EXPR.smug, look: [-.4, 0] }, .55); a.p.headFx = shades; return [...runnerActors(Tm), a]; }
    const q = lt - .62; return [...runnerActors(Tm), { st: REX, x: 2.42 - Math.min(q, .2) * .3, z: REXZ, seed: 1, sx: 1 - .25 * Math.max(0, 1 - q * 5), rot: -Math.min(.25, q * .5), p: { pose: 'panic', turn: .5, face: { ...EXPR.shock, open: .04, mouth: 'wavy' }, headFx: shades } }]; },
  over: (lt, d, A) => { if (lt > .62) { const h = A[A.length - 1]._head; label('BONK!', h[0] + 160, h[1] - 230, 100, back((lt - .62) * 5), { color: '#ffffff', rot: .2 }); dizzy(h, lt); } } });
add(T(12), { ...snapShot(.25, { ...EXPR.sad, open: .3 }, { ...EXPR.angry, brow: .6, mouth: 'flat' }), act: (lt, d, Tm) => { const sn = lt > .25;
    return [{ st: REX, x: .4, z: REXZ, seed: 1, rot: -.08, p: { arms: sn ? ARMS.snapped : ARMS.snap, turn: -.25, face: sn ? { ...EXPR.angry, brow: .6, mouth: 'flat' } : { ...EXPR.sad, open: .3 }, headFx: shades } }]; },
  over: (lt, d, A) => { const h = A[0]._head; dizzy(h, lt); const q = lt - .25; const hx = h[0] + 330 * h[2], hy = h[1]; if (q > 0) { burst(hx, hy, 260 * (1 + q), 1 - q * 2.5); flash(.6 - q * 3); } } });
add(T(13), { rewind: [T(12) - .25, T(10) - .3] });
// попытка 3
add(T(14), { set: 'track', cam: lt => ({ pos: [-4.0, 1.2, 6.2], look: [-4.2, 1.05, 2.5], fov: 38 }),
  act: (lt, d, Tm) => TRACK([rexWalk(-5, -3.8, lt, d, { ...EXPR.nervous, sweat: 0, look: [.6, .4] }, .6, 'sneak')], 'neutral', Tm), over: lt => pill('TRY #3', W / 2, 150, 70, back(lt * 4), '#2f9e44') });
add(T(15), { set: 'track', cam: lt => ({ pos: [-.4, .6, 5.6], look: [-.3, .4, 2.5], fov: 34 }),
  act: (lt, d, Tm) => { const a = rexWalk(-1.4, .5, lt, d, { open: .5, look: [0, 1], brow: -.4, mouth: 'flat' }, .5, 'sneak', 1.5); a.p.tilt = 14; return [...runnerActors(Tm), a]; },
  over: lt => label('NO TRIP', W * .72, 200, 76, back(lt * 5), { color: '#ffffff' }) });
add(T(16), { set: 'track', cam: lt => ({ pos: [2.4, 1.2, 7.2], look: [2.2, 1.1, 2.6], fov: 36 }),
  act: (lt, d, Tm) => { const k = cl(lt / d), a = rexWalk(1.2, 3.4, lt, d, { ...EXPR.smug, look: [-.8, 0] }, .8); a.z = REXZ + Math.sin(k * Math.PI) * .9; a.p.lean = -Math.sin(k * Math.PI) * 12; return [...runnerActors(Tm), a]; },
  over: lt => label('NO POLE', W * .3, 200, 76, back(lt * 5), { color: '#ffffff' }) });
add(T(17), { set: 'track', cam: lt => ({ pos: [3.4, 1.4, 5.4 - lt * .4], look: [3.4, 1.3, 3], fov: 30 }),
  act: (lt, d, Tm) => [{ st: REX, x: 3.4, z: REXZ, seed: 1, p: { arms: { R: [[40, 60], [70, 0], 'thumb'], L: POSE.idle.R }, turn: -.2, face: { ...EXPR.happy, openR: .04 } } }],
  over: lt => { label('PERFECT', W * .66, 230, 96, back(lt * 5), { color: '#ffd23a', rot: -.1 }); for (let i = 0; i < 5; i++) star(W * .58 + i * 90, 340 + Math.sin(lt * 6 + i) * 10, 22, lt * 2 + i); } });
add(T(18), { set: 'track', cam: lt => ({ pos: [mix(1, .4, lt / 1.6), 1.5, 9.5], look: [.6, 1.3, -1.6], fov: 40, shake: lt > .7 && lt < 1.1 ? .6 : 0 }),
  act: (lt, d, Tm) => TRACK([{ st: REX, x: 3.4, z: REXZ, seed: 1, p: { pose: 'cross', turn: -.4, face: EXPR.smug } }], 'neutral', Tm, { pose: 'gun', arms: ARMS.gun, turn: .1, face: lt > .7 ? { ...EXPR.angry, mouth: 'o' } : { open: .45, brow: .7, mouth: 'flat' }, after: gunAfter(lt - .7) }, T(18) + .75),
  over: lt => { if (lt > .7) { label('BANG!', W * .5, 220, 110, back((lt - .7) * 5), { color: '#ffd23a', rot: -.12 }); flash(.35 - (lt - .7) * 2); } } });
add(T(18) + 1.6, { set: 'track', cam: lt => ({ pos: [3.4, .95, 6.6], look: [3.4, .8, 2.4], fov: 34 }),
  act: (lt, d, Tm) => { const rs = runners.map((a, i) => { const dd = lt * 11 + i * 2.3; return { ...a, x: -2 + (dd % 14) - 2, p: sideP(dd + i * .4, 'run', { ...EXPR.angry, brow: .6 }) }; });
    const look = lt > 1.0; return [...rs, { st: REX, x: 3.4, z: REXZ + .6, seed: 1, p: { arms: ARMS.tie, lean: look ? 22 : 38, tilt: look ? 0 : 10, turn: .2, face: look ? { ...EXPR.bored, look: [.8, 0] } : { open: .5, look: [0, 1], mouth: 'flat' }, legs: [[-6, 0], [10, -6]] } }]; },
  over: lt => speedLines(lt, .7) });
add(T(19), { ...snapShot(.3, { ...EXPR.bored }, EXPR.bored), act: (lt, d, Tm) => [{ st: REX, x: .4, z: REXZ, seed: 1, p: { arms: lt > .3 ? ARMS.snapped : ARMS.snap, turn: -.25, face: EXPR.bored } }] });
// правила — инфо-карточка
add(T(20), { card: (lt, Tm) => { cardBg('#6f4be8', '#2a1a86'); const t1 = Tm - T(21), t2 = Tm - T(22);
  clock(W * .32, H * .5, 230, cl((Tm - T(20)) / 4)); label("HERE'S THE DEAL", W / 2, 120, 70, back(lt * 4), { color: '#ffffff' });
  label('10', W * .66, H * .42, 260, back(t1 * 4), { color: '#ffd23a' }); label('SECONDS', W * .66, H * .62, 90, back((t1 - .15) * 4), { color: '#ffffff' });
  pill('∞ TIMES', W * .66, H * .82, 70, back(t2 * 4), '#e2463c');
  mini(REX, W * .9, H + 20, .9, { pose: 'point', turn: -.5, face: EXPR.smugTalk }); } });
add(T(23), { card: (lt, Tm) => { const t2 = Tm - T(24); x.fillStyle = '#9aa3c4'; x.fillRect(0, 0, W / 2, H); cardBg('#ffb84a', '#ff6a3a'); x.save(); x.beginPath(); x.rect(0, 0, W / 2, H); x.clip(); cardBg('#b8c0dc', '#7c86a8'); x.restore();
  x.strokeStyle = INK; x.lineWidth = 10; x.beginPath(); x.moveTo(W / 2, 0); x.lineTo(W / 2, H); x.stroke();
  mini(KIDS[4], W * .25, H * .98, 1.15, { pose: 'idle', face: EXPR.bored, turn: .2 }); label('NORMAL PEOPLE', W * .25, 110, 64, back(lt * 4)); pill('1 CHANCE', W * .25, 230, 60, back((lt - .3) * 4), '#5b6280');
  if (t2 > -.1) { mini(REX, W * .75, H * .98, 1.15, { pose: 'cross', face: EXPR.smug, turn: -.3, tilt: 4 }); label('YOU', W * .75, 110, 70, back(t2 * 4)); pill('∞ INFINITE', W * .75, 230, 60, back((t2 - .1) * 4), '#e2463c'); } } });
add(T(25), { set: 'track', cam: lt => ({ pos: [3.2, 1.0, 6.6], look: [3.2, 1.4, 2.5], fov: 38 }),
  act: (lt, d, Tm) => [...crowdActors('neutral', Tm), { st: REX, x: 3.2, z: REXZ, seed: 1, p: { pose: 'cheer', face: EXPR.laugh, bob: -Math.abs(Math.sin(lt * 7)) * 60 } }],
  over: lt => { for (let i = 0; i < 40; i++) { const xx = rnd(i) * W, yy = ((rnd(i + 7) * H + lt * 400 * (1 + rnd(i + 2))) % H); x.fillStyle = ['#ffd23a', '#e2463c', '#3e78c8', '#2f9e44', '#ff7eb6'][i % 5]; x.save(); x.translate(xx, yy); x.rotate(lt * 4 + i); x.fillRect(-10, -5, 20, 10); x.restore(); } } });
// класс
const seated = (st, X, Z, p, seed) => ({ st, x: X, z: Z, y: -.3, seed, noShadow: 1, p, _desk: [X, Z + .35] });
const classShot = (o) => ({ set: 'class', ...o });
add(T(26), classShot({ cam: lt => ({ pos: [0, 1.25, 4.6 - lt * .3], look: [0, 1.0, 0], fov: 40 }),
  act: (lt, d, Tm) => [seated(KIDS[2], -2.1, -.6, { face: EXPR.bored, turn: .2 }, 4), seated(KIDS[7], 2.0, -.6, { face: EXPR.nervous, turn: -.3 }, 6),
    { st: COACH, x: 1.6, z: -2.2, seed: 9, p: { pose: 'hips', turn: -.3, face: { ...EXPR.smug, mouth: 'smirk' } } }, seated(REX, 0, .8, { face: EXPR.shock, arms: ARMS.panic, turn: 0 }, 1)],
  over: lt => label('POP QUIZ?!', W / 2, H - 130, 90, back(lt * 5), { color: '#ffffff', rot: -.06 }) }));
add(T(27), classShot({ cam: lt => ({ pos: [.4, 1.05, 2.7], look: [0, .85, .8], fov: 36 }),
  act: (lt, d, Tm) => { const rw = (lt > .85 && lt < 1.2); const f = lt < .85 ? { ...EXPR.nervous, sweat: 0, look: [0, 1] } : lt < 1.25 ? EXPR.angry : { ...EXPR.smug, look: [0, 1] };
    return [seated(REX, 0, .8, { arms: { R: [[18, 74], [-36 + Math.sin(Tm * 30) * 8, 104], 'point'], L: [[16, 80], [-58, 112], 'fist'] }, face: f, turn: 0 }, 1)]; },
  over: (lt, d) => { pill('TRY ' + Math.min(47, 1 + Math.floor(lt * 8)), W * .8, 160, 56, 1, '#3e78c8'); if (lt > .85 && lt < 1.25) vhs(lt); } }));
add(T(28), { card: (lt, Tm) => { cardBg('#ffe7a8', '#f2b25a'); paper(W * .42, H * .53, 1.4, -.05 + Math.sin(lt) * .01, cl(lt / 1.6), lt - 1.6);
  x.save(); x.translate(W * .78, H * .3); x.rotate(.08); x.fillStyle = '#ffe14a'; x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.rect(-150, -100, 300, 200); x.fill(); x.stroke(); x.restore();
  label('TRY #47', W * .78, H * .3, 64, 1, { color: '#e2463c', rot: .08 });
  if (lt > 1.8) mini(REX, W * .82, H * 1.12, 1.1, { pose: 'cheer', face: { ...EXPR.laugh }, headFx: tired }); } });
// столовая: шутка
const cafeShot = o => ({ set: 'cafe', ...o });
const jokeActs = (lt, Tm) => [seated(KIDS[9], -.9, -.2, { face: EXPR.bored, turn: .4 }, 3), seated(KIDS[11], .3, -.2, { face: { ...EXPR.bored, look: [-.6, 0] }, turn: .2 }, 5),
  { st: REX, x: 1.6, z: .8, seed: 1, p: { arms: ARMS.explain, turn: -.5, face: { ...EXPR.laugh, talk: lt < 1.0 ? .3 + .6 * Math.abs(Math.sin(lt * 17)) : 0, ...(lt > 1.0 ? { happyEyes: 0, open: .5, mouth: 'flat', sweat: 1 } : {}) } } }];
add(T(29), cafeShot({ cam: lt => ({ pos: [.4, 1.3, 5.2], look: [.4, 1.0, 0], fov: 38 }), act: (lt, d, Tm) => jokeActs(lt, Tm),
  over: (lt, d) => { if (lt > 1.0) label('...', W * .36, 300, 120, back((lt - 1) * 4)); }, tables: [[-.3, .3, 2.6]] }));
add(T(30), { rewind: [T(30) - .05, T(29) + .1] });
add(T(31), cafeShot({ cam: lt => ({ pos: [-1.2, 1.35, 4.2 - lt * .2], look: [-1.2, 1.25, .6], fov: 32 }),
  act: (lt, d, Tm) => [{ st: MIA, x: -1.2, z: .6, seed: 11, p: { pose: 'wave', arms: { R: [[72, -38], [86 + Math.sin(lt * 14) * 16, -122], 'open'], L: POSE.idle.R }, turn: .3, face: { ...EXPR.happy, talk: lt > .4 && lt < .9 ? .5 + .4 * Math.sin(lt * 20) : 0 }, tilt: 4 } }],
  over: lt => { label('MIA', 330, 160, 60, back(lt * 4)); if (lt > .45) pill('hi!', W * .66, 300, 70, back((lt - .45) * 5), '#ff7eb6'); } }));
const rexClose = (face, extra = {}) => ({ set: 'cafe', cam: lt => ({ pos: [1.4, 1.35, 3.6 - lt * .2], look: [1.4, 1.25, .6], fov: 30 }),
  act: (lt, d, Tm) => [{ st: REX, x: 1.4, z: .6, seed: 1, p: { pose: 'idle', turn: -.35, face: typeof face === 'function' ? face(lt) : face, ...extra } }] });
add(T(32), { ...rexClose(lt => lt < .55 ? { ...EXPR.happy, talk: .4 + .5 * Math.abs(Math.sin(lt * 18)) } : { ...EXPR.shock, mouth: 'wavy' }, { arms: ARMS.explain }),
  over: lt => { if (lt < .9) pill('"you too!"', W * .3, 300, 70, back(lt * 5), '#3e78c8'); if (lt > .6) label('?!', W * .66, 260, 130, back((lt - .6) * 5), { color: '#e2463c' }); } });
const rr = (i, face, arms) => add(T(33 + i), { set: 'cafe', cam: lt => ({ pos: [1.4, 1.35, 3.4 - i * .5], look: [1.4, 1.25 + i * .04, .6], fov: 30, shake: .5 + i * .3 }),
  act: (lt, d, Tm) => [{ st: REX, x: 1.4, z: .6, seed: 1, p: { arms: lt < .25 ? ARMS.snap : arms, turn: -.35, face, tilt: Math.sin(lt * 30) * 3 } }],
  over: (lt, d, A) => { if (lt < .3) { vhs(lt + i); } pill('◀◀ x' + (i + 2), W * .78, 150, 60, 1, '#e2463c'); } });
rr(0, { ...EXPR.nervous }, ARMS.snapped); rr(1, { ...EXPR.shock, mouth: 'wavy' }, ARMS.panic); rr(2, { ...EXPR.angry, mouth: 'grin', brow: 1.4 }, ARMS.panic);
// проблема
add(T(36), { set: 'bed', grade: .35, cam: lt => ({ pos: [.4, 1.3, 3.8 - lt * .3], look: [.3, 1.15, -1], fov: 38 }),
  act: (lt, d, Tm) => [{ st: REX, x: .4, z: -.4, seed: 1, p: { pose: 'idle', lean: -4, tilt: -6, turn: .1, face: { ...EXPR.sad } } }] });
add(T(37), { set: 'bed', grade: .45, cam: lt => ({ pos: [.4, 1.38, 3.0 - lt * .3], look: [.4, 1.3, -.4], fov: 30 }),
  act: (lt, d, Tm) => [{ st: REX, x: .4, z: -.4, seed: 1, p: { arms: ARMS.face, turn: .1, face: { ...EXPR.nervous, look: [Math.sin(lt * 4), 0] } } }],
  memories: [3.2, 19.5, 28.0, 50.3] });
add(T(38), { card: (lt, Tm) => { cardBg('#4b6fd8', '#1f2a7a'); label('BY FRIDAY', W / 2, 110, 70, back(lt * 4));
  ['MON', 'TUE', 'WED', 'THU', 'FRI'].forEach((dd, i) => { const X = W * (.18 + i * .16), Y = H * .45, k = back((lt - i * .12) * 4); x.save(); x.translate(X, Y); x.scale(k, k);
    x.fillStyle = '#ffffff'; x.strokeStyle = INK; x.lineWidth = 8; x.beginPath(); x.roundRect(-110, -120, 220, 250, 18); x.fill(); x.stroke(); x.fillStyle = '#e2463c'; x.beginPath(); x.roundRect(-110, -120, 220, 70, [18, 18, 0, 0]); x.fill(); x.stroke();
    x.font = FONT(46); x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText(dd, 0, -70); x.restore(); });
  const n = Math.min(12, 1 + Math.floor(cl((lt - .6) / 1.6) * 11.99)); label('×' + n, W / 2, H * .82, 150, 1 + (n === 12 ? .1 * Math.sin(lt * 12) : 0), { color: '#ffd23a' }); } });
add(T(39), { set: 'bed', cam: lt => ({ pos: [0, 1.3, 4.1 - lt * .2], look: [0, 1.15, -1], fov: 36 }),
  act: (lt, d, Tm) => [{ st: REX, x: -.75, z: -.4, seed: 1, sy: .94, p: { pose: 'idle', lean: 6, tilt: -8, turn: .3, face: { ...EXPR.bored, brow: -.8 }, headFx: tired } },
    { st: REX, x: .85, z: -.4, seed: 5, p: { pose: 'hips', turn: -.3, face: EXPR.happy } }],
  over: (lt, d, A) => { const h1 = A[0]._head, h2 = A[1]._head; if (!h1) return; pill('YOU: +1 MONTH', h1[0], h1[1] - 260, 46, back((lt - .9) * 4), '#e2463c'); pill('TWIN', h2[0], h2[1] - 260, 46, back((lt - .3) * 4), '#2f9e44'); } });
// финал: щелчок, ничего
add(T(40), { set: 'bed', cam: lt => ({ pos: [.6, 1.3, 3.9], look: [.3, 1.15, -1], fov: 38 }),
  act: (lt, d, Tm) => { const up = ease((lt - 1.0) / .3); return [{ st: REX, x: .4, z: -.4, seed: 1, p: { arms: lt > 1.45 ? ARMS.snapped : armsMix(POSE.idle, ARMS.snap, up), turn: -.2, face: lt < 1 ? { ...EXPR.neutral } : EXPR.smug } }]; },
  over: lt => { label('ONE MORNING...', W / 2, 140, 64, back(lt * 3)); } });
add(T(41), { set: 'bed', grade: .55, cam: lt => ({ pos: [.4, 1.42, 2.6 - lt * .55], look: [.4, 1.36, -.4], fov: 28 }),
  act: (lt, d, Tm) => [{ st: REX, x: .4, z: -.4, seed: 1, noBlink: 1, p: { arms: ARMS.snapped, turn: -.1, face: { ...EXPR.shock, look: [0, 0] } } }],
  over: lt => label('...', W * .7, 300, 120, back((lt - .3) * 4)) });
add(T(42), { set: 'track', cam: lt => ({ pos: [0, 1.3, 6.2 - lt * .1], look: [0, 1.25, 2.5], fov: 34 }),
  act: (lt, d, Tm) => [...crowdActors('neutral', Tm), { st: REX, x: 0, z: REXZ, seed: 1, p: { pose: lt < 2 ? 'think' : 'point', turn: lt < 2 ? -.3 : .3, face: lt < 2 ? { ...EXPR.smug, look: [.6, -.3] } : EXPR.smugTalk } }],
  over: (lt) => { const t2 = lt - (T(43) - T(42)); label('WHAT WOULD YOU REWIND?', W / 2, 130, 72, back(lt * 3), { color: '#ffd23a' });
    if (t2 > 0) { const k = back(t2 * 4); x.save(); x.translate(W * .78, H * .42); x.scale(k, k); x.fillStyle = '#ffffff'; x.strokeStyle = INK; x.lineWidth = 10; x.beginPath(); x.roundRect(-210, -110, 420, 200, 40); x.fill(); x.stroke();
      x.beginPath(); x.moveTo(-120, 88); x.lineTo(-160, 160); x.lineTo(-40, 88); x.fill(); x.stroke(); x.fillStyle = INK; for (let i = -1; i <= 1; i++) { x.beginPath(); x.arc(i * 90, -10, 24, 0, 7); x.fill(); } x.restore(); pill('COMMENT ▼', W * .78, H * .7, 54, k, '#e2463c'); } } });
S.sort((a, b) => a.t0 - b.t0);

// ---------- рендер ----------
function shotAt(t) { let i = 0; while (i + 1 < S.length && S[i + 1].t0 <= t) i++; return i; }
function renderAt(t, depth = 0) {
  const i = shotAt(t), sh = S[i], lt = t - sh.t0, d = (S[i + 1] ? S[i + 1].t0 : END) - sh.t0;
  if (sh.rewind) { const [a, b] = sh.rewind, k = cl(lt / d), tt = mix(a, b, Math.pow(k, .8)); renderAt(tt, depth + 1); vhs(lt); return; }
  if (sh.card) { x.save(); sh.card(lt, t); x.restore(); return; }
  SETX = SETS[sh.set].x;
  const c = sh.cam(lt, d); setCam(c, c.shake || 0);
  paintSet(x, sh.set, cam, t, W, H, SETX);
  const A = sh.act(lt, d, t);
  A.sort((p, q) => { const dp = Math.hypot(cam.position.x - SETX - p.x, cam.position.z - p.z), dq = Math.hypot(cam.position.x - SETX - q.x, cam.position.z - q.z); return dq - dp; });
  for (const a of A) { drawActor(a, t); if (a._desk) desk(a._desk[0], a._desk[1]); }
  if (sh.tables) for (const [X, Z, w] of sh.tables) desk(X, Z, w, .6, '#e2b071');
  if (sh.memories && depth === 0) { const snap = document.createElement('canvas'); snap.width = W; snap.height = H; snap.getContext('2d').drawImage(cv, 0, 0);
    const thumbs = sh.memories.map((mt, j) => { renderAt(mt + Math.sin(lt * 3 + j) * .2, depth + 1); const c2 = document.createElement('canvas'); c2.width = 480; c2.height = 270; c2.getContext('2d').drawImage(cv, 0, 0, 480, 270); return c2; });
    x.drawImage(snap, 0, 0);
    thumbs.forEach((c2, j) => { const a = j / 4 * 7 + lt * .8, X = W / 2 + Math.cos(a) * 640 - 240, Y = H * .46 + Math.sin(a) * 330 - 135, k = back((lt - j * .15) * 3);
      x.save(); x.translate(X + 240, Y + 135); x.rotate(Math.sin(a) * .1); x.scale(k * .8, k * .8); x.globalAlpha = .9; x.strokeStyle = '#ffffff'; x.lineWidth = 14; x.strokeRect(-240, -135, 480, 270); x.drawImage(c2, -240, -135); x.restore(); label('◀◀', X + 70, Y + 40, 40, k * .8); }); }
  if (sh.over) sh.over(lt, d, A);
  if (sh.grade) { x.fillStyle = `rgba(30,20,80,${sh.grade * .5})`; x.fillRect(0, 0, W, H); vignette(sh.grade); }
}
window.frame = t => { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; renderAt(t); };
window.SHOTS = S.map(s2 => +s2.t0.toFixed(2));
window.done = true;
