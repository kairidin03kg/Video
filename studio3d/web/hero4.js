// Персонаж v4 — пропорции и техника как у топ-канала (сверено по кадру с беговой дорожкой):
// белая круглая голова-шар БЕЗ шеи, тонкие руки-трубки (рукав + белое предплечье), маленькие кулачки,
// длинные тонкие ноги, плоская заливка + лёгкая мягкая тень, контур индиго одной толщины.
// Глаза: толстая планка-веко + тёмный полудиск под ней (без белков, без бликов). Брови — такие же планки.
// Единицы: R головы = 100. (0,0) — земля между ступнями, вверх = −y. Рост ≈ 5.8R.
const D = Math.PI / 180;
export const INK = '#26188a', PUP = '#33219b';
export function tone(hex, k) { const n = parseInt(hex.slice(1), 16); let c = [n >> 16, (n >> 8) & 255, n & 255];
  c = c.map(v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)))); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); }
const LW = 4.5;
const SKIN = '#f6f5fc', SKIND = '#d3cdec';
function ink(x, P, w = LW) { x.strokeStyle = INK; x.lineWidth = w; x.lineJoin = 'round'; x.lineCap = 'round'; x.stroke(P); }
// плоская заливка + мягкая тень с одной стороны (свет справа-сверху)
function fillSoft(x, P, base, box, k = .2) {
  const [x0, , x1] = box, g = x.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, tone(base, -k)); g.addColorStop(.3, base); g.addColorStop(1, base);
  x.fillStyle = g; x.fill(P);
}
// трубка (рука/нога): контур + заливка + тень-полоска по краю
function tube(x, pts, w, base, k = .14) {
  const P = new Path2D(); pts.forEach((p, i) => i ? P.lineTo(...p) : P.moveTo(...p));
  x.save(); x.lineCap = 'round'; x.lineJoin = 'round';
  x.strokeStyle = INK; x.lineWidth = w + LW * 2; x.stroke(P);
  x.strokeStyle = tone(base, -k); x.lineWidth = w; x.stroke(P);
  const Q = new Path2D(); pts.forEach((p, i) => i ? Q.lineTo(p[0] + w * .12, p[1] - w * .05) : Q.moveTo(p[0] + w * .12, p[1] - w * .05));
  x.strokeStyle = base; x.lineWidth = w * .72; x.stroke(Q);
  x.restore();
}
const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

// ---------- кисть ----------
function hand(x, at, ang, kind, mir) {
  x.save(); x.translate(...at); x.rotate(ang); if (mir) x.scale(-1, 1);
  const blob = P => { x.fillStyle = SKIN; x.fill(P); ink(x, P, 4); };
  const line = (a, b, c, d) => { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.strokeStyle = INK; x.lineWidth = 3.2; x.stroke(); };
  // локальные оси: +y — вдоль предплечья (от запястья наружу)
  if (kind === 'open' || kind === 'palm') {
    const P = new Path2D(); P.roundRect(-14, -2, 28, 34, 12); blob(P);
    line(-4, 20, -4, 31); line(5, 20, 5, 31);
    const T = new Path2D(); T.ellipse(-15, 10, 6.5, 11, .5, 0, 7); blob(T);
  } else {
    if (kind === 'point') { const F = new Path2D(); F.roundRect(-5, 14, 11, 30, 5.5); blob(F); }
    if (kind === 'thumb') { const F = new Path2D(); F.roundRect(-20, -14, 11, 26, 5.5); blob(F); }
    const P = new Path2D(); P.roundRect(-15, -2, 30, 27, 11); blob(P);
    line(-14, 15, 4, 15); x.beginPath(); x.moveTo(-5, 15); x.lineTo(-5, 25); x.moveTo(5, 15); x.lineTo(5, 25); x.stroke();
    x.fillStyle = SKIND; x.globalAlpha = .6; x.beginPath(); x.roundRect(8, 2, 5, 18, 2.5); x.fill(); x.globalAlpha = 1;
  }
  x.restore();
}
function arm(x, st, S, e, w, kind, mir, late) {
  const E = [S[0] + e[0], S[1] + e[1]], W = [S[0] + w[0], S[1] + w[1]], wd = 28;
  const sleeve = st.sleeve ?? 1; // 1 — до запястья (худи), .5 — короткий рукав
  tube(x, [S, E, W], wd, SKIN, .1);
  // рукав
  const pts = sleeve >= 1 ? [S, E, lerp(E, W, .82)] : [S, lerp(S, E, sleeve * 1.6)];
  tube(x, pts, wd + 6, st.top, .16);
  if (st.trim && sleeve < 1) { const a = lerp(S, E, sleeve * 1.6 - .14), b = lerp(S, E, sleeve * 1.6); x.save(); x.lineCap = 'butt'; x.strokeStyle = st.trim; x.lineWidth = wd + 6; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); x.restore(); }
  if (sleeve >= 1) { const c = lerp(E, W, .82), d = Math.atan2(W[1] - E[1], W[0] - E[0]);
    x.save(); x.translate(...c); x.rotate(d); const C = new Path2D(); C.roundRect(-8, -(wd + 8) / 2, 14, wd + 8, 6); x.fillStyle = tone(st.top, -.1); x.fill(C); ink(x, C, 4); x.restore(); }
  const d = Math.atan2(W[1] - E[1], W[0] - E[0]);
  const h = () => hand(x, [W[0] + Math.cos(d) * 4, W[1] + Math.sin(d) * 4], d - Math.PI / 2, kind, mir);
  if (late) return h; h();
}

// ---------- лицо ----------
function bar(x, x1, y1, cx, cy, x2, y2, w = 9.5) { x.strokeStyle = INK; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(x1, y1); x.quadraticCurveTo(cx, cy, x2, y2); x.stroke(); }
function face(x, st, f) {
  const t = f.turn || 0, ox = t * 40, ey = 18 + (f.eyeY || 0), lk = f.look || [0, 0];
  for (const s of [-1, 1]) {
    const far = Math.max(0, -s * t), ex = ox + s * 34 * (1 - Math.abs(t) * .15), hw = 24 * (1 - far * .3);
    const open = s < 0 ? (f.openL ?? f.open ?? .5) : (f.openR ?? f.open ?? .5);
    const tilt = s * (f.lidTilt || 0) * 6;
    if (f.happyEyes) bar(x, ex - hw * .9, ey + 6, ex, ey - 14, ex + hw * .9, ey + 6);
    else if (open > 1) { // шок: круглые зрачки, веко поднято
      x.fillStyle = PUP; x.beginPath(); x.ellipse(ex + lk[0] * 5, ey - 2, 11, 15, 0, 0, 7); x.fill();
    } else if (open <= .06) bar(x, ex - hw, ey, ex, ey + 6, ex + hw, ey);
    else {
      const pw = 17 * (1 - far * .25), ph = 30 * open, px = ex + (lk[0] * .35 + t * .25) * hw;
      x.save(); x.beginPath(); x.rect(ex - hw - 10, ey - 1, hw * 2 + 20, 60); x.clip();
      x.fillStyle = PUP; x.beginPath(); x.ellipse(px, ey - 1, pw, ph, 0, 0, 7); x.fill(); x.restore();
      bar(x, ex - hw, ey - tilt, ex, ey - 2, ex + hw, ey + tilt);
    }
    // бровь
    const b = s < 0 ? (f.browL ?? f.brow ?? 0) : (f.browR ?? f.brow ?? 0), up = f.browUp || 0;
    const by = ey - 28 - up * 9 - (open > 1 ? 10 : 0), ix = ex - s * hw, ox2 = ex + s * hw;
    const yIn = by + b * 9, yOut = by - b * 5 - (s < 0 ? (f.archL || 0) : (f.archR || 0)) * 4;
    bar(x, ix, yIn, ex, Math.min(yIn, yOut) - 6 - (s < 0 ? (f.archL || 0) : (f.archR || 0)) * 6, ox2, yOut);
  }
  if (f.blush) { x.save(); x.filter = 'blur(5px)'; x.globalAlpha = f.blush * .45; x.fillStyle = '#ff8fb0'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(ox + s * 48, ey + 26, 13, 7, 0, 0, 7); x.fill(); } x.restore(); }
  // рот
  const mx = ox + t * 10 + (f.mouthX ?? 6), my = 58 + (f.mouthY || 0), m = f.mouth || 'smirk', o = f.talk || 0;
  x.fillStyle = INK; x.strokeStyle = INK; x.lineWidth = 7.5; x.lineCap = 'round';
  const tongue = (P, y) => { x.save(); x.clip(P); x.fillStyle = '#ff7fa3'; x.beginPath(); x.ellipse(mx + 3, y, 11, 7, 0, 0, 7); x.fill(); x.restore(); };
  if (o > .05 && m !== 'grin') { const P = new Path2D(); P.ellipse(mx, my + 3, 12 + o * 4, 4 + o * 13, 0, 0, 7); x.fill(P); tongue(P, my + 5 + o * 10); }
  else if (m === 'smirk') { x.beginPath(); x.moveTo(mx - 16, my + 4); x.quadraticCurveTo(mx + 4, my + 14, mx + 18, my - 6); x.stroke(); }
  else if (m === 'smugOpen') { const P = new Path2D(); P.moveTo(mx - 16, my - 2); P.quadraticCurveTo(mx + 2, my + 28, mx + 20, my - 8); P.quadraticCurveTo(mx + 2, my + 2, mx - 16, my - 2); x.fill(P); ink(x, P, 4); tongue(P, my + 14); }
  else if (m === 'smile') { x.beginPath(); x.moveTo(mx - 20, my - 2); x.quadraticCurveTo(mx, my + 16, mx + 20, my - 2); x.stroke(); }
  else if (m === 'flat') { x.beginPath(); x.moveTo(mx - 12, my + 3); x.lineTo(mx + 12, my + 2); x.stroke(); }
  else if (m === 'frown') { x.beginPath(); x.moveTo(mx - 15, my + 8); x.quadraticCurveTo(mx, my - 4, mx + 15, my + 8); x.stroke(); }
  else if (m === 'o') { const P = new Path2D(); P.ellipse(mx, my + 6, 9, 13, 0, 0, 7); x.fill(P); tongue(P, my + 14); }
  else if (m === 'grin') { const P = new Path2D(); P.moveTo(mx - 26, my - 6); P.bezierCurveTo(mx - 22, my + 32, mx + 22, my + 32, mx + 26, my - 6); P.closePath(); x.fill(P); ink(x, P, 4); tongue(P, my + 20); }
  else if (m === 'wavy') { x.lineWidth = 6; x.beginPath(); x.moveTo(mx - 18, my + 3); for (let i = 1; i <= 4; i++) x.quadraticCurveTo(mx - 18 + (i - .5) * 9, my + (i % 2 ? -4 : 9), mx - 18 + i * 9, my + 3); x.stroke(); }
  if (f.sweat) { const sx = ox + 70, sy = -40; x.beginPath(); x.moveTo(sx, sy - 18); x.quadraticCurveTo(sx + 13, sy + 5, sx, sy + 10); x.quadraticCurveTo(sx - 13, sy + 5, sx, sy - 18); x.fillStyle = '#8fd8ff'; x.fill(); x.lineWidth = 3.5; x.strokeStyle = INK; x.stroke(); }
}

export const EXPR = {
  neutral: { open: .5, mouth: 'flat' },
  smug: { open: .5, look: [-.6, 0], browR: -.3, archR: 1.2, mouth: 'smirk' },
  smugTalk: { open: .5, look: [.5, 0], browL: -.3, archL: 1.2, mouth: 'smugOpen' },
  happy: { happyEyes: 1, browUp: .6, mouth: 'smile', blush: .6 },
  laugh: { happyEyes: 1, browUp: 1, mouth: 'grin', blush: .8 },
  shock: { open: 1.2, browUp: 1.4, brow: -.3, mouth: 'o' },
  angry: { open: .55, brow: 1.3, lidTilt: 1, mouth: 'frown' },
  sad: { open: .45, brow: -1.3, browUp: .3, mouth: 'frown', look: [0, 0] },
  nervous: { open: .62, brow: -.9, browUp: .6, mouth: 'wavy', sweat: 1, look: [-.8, 0] },
  bored: { open: .3, mouth: 'flat', look: [.8, 0] },
};

// позы: координаты локтя и запястья относительно плеча, для ПРАВОЙ руки (+x наружу); левая зеркалится
export const POSE = {
  idle: { R: [[10, 82], [16, 162], 'fist'] },
  cross: { R: [[-8, 80], [-100, 72], 'fist'], L: [[-4, 94], [-104, 94], 'fist', 0, 1] },
  hips: { R: [[60, 70], [-4, 150], 'fist'] },
  wave: { R: [[72, -38], [86, -122], 'open'], L: [[10, 82], [16, 162], 'fist'] },
  point: { R: [[78, 34], [160, 22], 'point'], L: [[10, 82], [16, 162], 'fist'] },
  shrug: { R: [[46, 72], [108, 30], 'palm'] },
  think: { R: [[8, 88], [-70, 0], 'fist', 1], L: [[-4, 92], [-108, 82], 'fist'] },
  cheer: { R: [[58, -62], [64, -150], 'fist'] },
};

// ---------- персонаж ----------
export function drawHero(x, st, p = {}) {
  const t = p.turn || 0, f = { ...(p.face || {}), turn: t };
  const pose = p.arms || POSE[p.pose || 'idle'] || POSE.idle, Ra = pose.R, La = pose.L || Ra;
  x.save(); x.translate(0, p.bob || 0);
  const hipY = -232, shY = -388, hw = 66;
  // ---- ноги ----
  const LG = p.legs || [[0, 0], [0, 0]];
  for (const s of [-1, 1]) { const i = s < 0 ? 0 : 1, H = [s * 30, hipY + 6], K = [s * 31 + LG[i][0] * .5, -118], F = [s * 32 + LG[i][0], -22 + LG[i][1]];
    tube(x, [H, K, F], 36, SKIN, .1);
    if (st.shorts) tube(x, [H, lerp(H, K, .62)], 50, st.pants, .2);
    else tube(x, [H, K, lerp(K, F, .86)], 42, st.pants, .2);
    if (st.shorts && st.trim) { const a = lerp(H, K, .54), b = lerp(H, K, .62); x.save(); x.lineCap = 'butt'; x.strokeStyle = st.trim; x.lineWidth = 50; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); x.restore(); }
    // ботинок-купол
    const [fx, fy] = F, S = new Path2D(); S.moveTo(fx - 30, fy + 22); S.bezierCurveTo(fx - 34, fy - 26, fx + 34, fy - 26, fx + 30, fy + 22); S.closePath();
    fillSoft(x, S, st.shoes, [fx - 30, 0, fx + 30], .22); ink(x, S);
    if (st.shoeStripe) { x.strokeStyle = st.shoeStripe; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(fx - 16, fy + 6); x.quadraticCurveTo(fx, fy + 1, fx + 16, fy + 6); x.stroke(); }
    const So = new Path2D(); So.roundRect(fx - 32, fy + 18, 64, 9, 4); x.fillStyle = tone(st.shoes, -.25); x.fill(So); ink(x, So, 4);
  }
  // таз (шорты/брюки)
  const Pv = new Path2D(); Pv.roundRect(-58, hipY - 12, 116, 46, 12); fillSoft(x, Pv, st.pants, [-58, 0, 58], .2); ink(x, Pv);
  x.strokeStyle = INK; x.lineWidth = 3.5; x.beginPath(); x.moveTo(0, hipY + 6); x.lineTo(0, hipY + 32); x.stroke();
  // ---- корпус ----
  x.save(); x.translate(0, hipY); x.rotate((p.lean || 0) * D); x.translate(0, -hipY);
  if (st.hood) { const Hb = new Path2D(); Hb.ellipse(0, shY - 6, 84, 34, 0, 0, 7); fillSoft(x, Hb, tone(st.top, -.12), [-84, 0, 84], .2); ink(x, Hb); }
  const T = new Path2D();
  T.moveTo(-hw + 8, shY); T.quadraticCurveTo(-hw - 6, shY + 2, -hw - 4, shY + 26); T.lineTo(-hw + 2, hipY + 4);
  T.quadraticCurveTo(-hw + 2, hipY + 16, -hw + 14, hipY + 16); T.lineTo(hw - 14, hipY + 16); T.quadraticCurveTo(hw - 2, hipY + 16, hw - 2, hipY + 4);
  T.lineTo(hw + 4, shY + 26); T.quadraticCurveTo(hw + 6, shY + 2, hw - 8, shY); T.closePath();
  fillSoft(x, T, st.top, [-hw, 0, hw], .22);
  x.save(); x.clip(T);
  if (st.band) { x.fillStyle = st.band; x.fillRect(-90, shY + 52, 180, 30); x.strokeStyle = INK; x.lineWidth = 3.5; x.strokeRect(-92, shY + 52, 184, 30); }
  x.fillStyle = tone(st.top, -.1); x.fillRect(-90, hipY - 4, 180, 24); x.strokeStyle = INK; x.lineWidth = 3.5; x.beginPath(); x.moveTo(-90, hipY - 4); x.lineTo(90, hipY - 4); x.stroke();
  if (st.hood) { const K = new Path2D(); K.moveTo(-42, hipY - 4); K.lineTo(-34, hipY - 52); K.lineTo(34, hipY - 52); K.lineTo(42, hipY - 4); x.fillStyle = tone(st.top, -.08); x.fill(K); x.lineWidth = 3.5; x.stroke(K); }
  x.restore(); ink(x, T);
  if (st.logo) { x.save(); x.translate(st.hood ? -34 : 0, shY + (st.band ? 120 : 58)); st.logo(x); x.restore(); }
  if (st.hood) for (const s of [-1, 1]) { const sx = s * 14 + t * 6; x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = 10; x.beginPath(); x.moveTo(sx, shY + 8); x.lineTo(sx + s * 3, shY + 62); x.stroke(); x.strokeStyle = st.strings; x.lineWidth = 4.5; x.stroke(); }
  // ---- руки (за головой не прячем — голова сверху) ----
  const SR = [hw - 4, shY + 14], SL = [-hw + 4, shY + 14], mirror = a => [[-a[0][0], a[0][1]], [-a[1][0], a[1][1]], a[2], a[3], a[4]];
  const Lm = mirror(La);
  const armsFront = [];
  const lateH = [];
  const doArm = (S, a, mir) => { if (a[3]) armsFront.push([S, a, mir]); else { const h = arm(x, st, S, a[0], a[1], a[2], mir, a[4]); if (h) lateH.push(h); } };
  // в «скрещенных» правая поверх левой, кулак левой — поверх всего
  doArm(SL, Lm, true); doArm(SR, Ra, false); lateH.forEach(h => h());
  // ---- голова ----
  const R = 100, hy = shY - 78;
  x.save(); x.translate(t * 6, hy + R); x.rotate((p.tilt || 0) * D); x.translate(0, -R);
  if (st.hatBack) st.hatBack(x, R, t);
  const Hp = new Path2D(); Hp.arc(0, 0, R, 0, 7);
  const G = x.createRadialGradient(18 + t * 20, -22, R * .3, 0, 0, R * 1.02);
  G.addColorStop(0, '#ffffff'); G.addColorStop(.72, SKIN); G.addColorStop(1, SKIND);
  x.fillStyle = G; x.fill(Hp); ink(x, Hp, 5);
  face(x, st, f);
  if (st.hat) st.hat(x, R, t);
  if (p.headFx) p.headFx(x, R, t);
  x.restore();
  armsFront.forEach(([S, a, mir]) => arm(x, st, S, a[0], a[1], a[2], mir));
  if (p.after) p.after(x);
  x.restore(); x.restore();
}

// ================= ПРОФИЛЬ (вид сбоку) — v5 =================
// p.side = 1 (смотрит вправо) / -1 (влево). Ноги и руки на суставах (бедро–колено–стопа, плечо–локоть–кисть).
// p.gait = { legs:[[thigh°, knee°],[thigh°, knee°]], arms:[[shoulder°, elbow°],[...]], lean°, air } — 0 = ближняя сторона, 1 = дальняя.
// Углы: от вертикали вниз, «+» = вперёд по направлению взгляда. Колено/локоть сгибаются в естественную сторону.
// Тело ставится так, чтобы нижняя стопа касалась земли (автоматический «боб» походки).
const LT = 108, LS = 100, UA = 84, FA = 80;
function legPts(th, kn) { const a = th * D, b = (th - kn) * D; const K = [Math.sin(a) * LT, Math.cos(a) * LT]; const F = [K[0] + Math.sin(b) * LS, K[1] + Math.cos(b) * LS]; return { K, F, fa: (th - kn * .55) * D }; }
function sideShoe(x, st, F, ang, dark) {
  x.save(); x.translate(...F); x.rotate(ang * .5); const c = dark ? tone(st.shoes, -.18) : st.shoes;
  const S = new Path2D(); S.moveTo(-24, 22); S.bezierCurveTo(-30, -18, 4, -24, 18, -6); S.bezierCurveTo(34, 2, 50, 6, 48, 22); S.closePath();
  x.fillStyle = c; x.fill(S); ink(x, S);
  if (st.shoeStripe) { x.strokeStyle = st.shoeStripe; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(-10, 8); x.quadraticCurveTo(10, 2, 30, 10); x.stroke(); }
  const So = new Path2D(); So.roundRect(-27, 18, 78, 9, 4); x.fillStyle = tone(st.shoes, -.3); x.fill(So); ink(x, So, 4);
  x.restore();
}
export function drawSide(x, st, p = {}) {
  const sd = p.side || 1, g = p.gait || { legs: [[0, 0], [0, 0]], arms: [[0, 10], [0, 10]], lean: 0 };
  x.save(); if (sd < 0) x.scale(-1, 1);
  const L = g.legs.map(([th, kn]) => legPts(th, kn));
  const drop = Math.max(...L.map(l => l.F[1])) + 24; const hipY = -drop - (g.air || 0) + (p.bob || 0);
  const lean = (g.lean || 0) + (p.lean || 0);
  const hip = [0, hipY];
  const leg = (i) => { const l = L[i], dark = i === 1, H = [hip[0] + (dark ? -4 : 4), hip[1]], K = [H[0] + l.K[0], H[1] + l.K[1]], F = [H[0] + l.F[0], H[1] + l.F[1]];
    const sk = dark ? SKIND : SKIN, pc = dark ? tone(st.pants, -.18) : st.pants;
    tube(x, [H, K, F], 34, sk, .1);
    if (st.shorts) tube(x, [H, lerp(H, K, .66)], 48, pc, .2); else tube(x, [H, K, lerp(K, F, .86)], 40, pc, .2);
    if (st.shorts && st.trim) { const a = lerp(H, K, .56), b = lerp(H, K, .66); x.save(); x.lineCap = 'butt'; x.strokeStyle = st.trim; x.lineWidth = 48; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); x.restore(); }
    sideShoe(x, st, F, l.fa, dark); };
  // плечо в системе корпуса (поворот вокруг бедра)
  const rot = (P) => { const c = Math.cos(lean * D), s = Math.sin(lean * D), dx = P[0] - hip[0], dy = P[1] - hip[1]; return [hip[0] + dx * c - dy * s, hip[1] + dx * s + dy * c]; };
  const torsoH = 156, shY = hipY - torsoH;
  const armF = (i) => { const [a, b] = g.arms[i], dark = i === 1; const S = rot([dark ? -6 : 8, shY + 16]);
    const aa = (a + lean) * D, bb = (a + b + lean) * D; const E = [Math.sin(aa) * UA, Math.cos(aa) * UA], Wr = [E[0] + Math.sin(bb) * FA, E[1] + Math.cos(bb) * FA];
    const st2 = dark ? { ...st, top: tone(st.top, -.16) } : st; arm(x, st2, S, E, Wr, 'fist', false); };
  armF(1); leg(1); leg(0);
  // корпус
  x.save(); x.translate(...hip); x.rotate(lean * D); x.translate(-hip[0], -hip[1]);
  const Pv = new Path2D(); Pv.roundRect(-40, hipY - 14, 84, 44, 14); fillSoft(x, Pv, st.pants, [-40, 0, 44], .2); ink(x, Pv);
  if (st.hood) { const Hb = new Path2D(); Hb.ellipse(-34, shY + 2, 40, 30, -.3, 0, 7); fillSoft(x, Hb, tone(st.top, -.12), [-74, 0, 6], .2); ink(x, Hb); }
  const T = new Path2D(); T.moveTo(-30, shY); T.quadraticCurveTo(-50, shY + 4, -48, shY + 36); T.lineTo(-44, hipY + 6); T.quadraticCurveTo(-44, hipY + 16, -32, hipY + 16);
  T.lineTo(36, hipY + 16); T.quadraticCurveTo(48, hipY + 16, 48, hipY + 4); T.quadraticCurveTo(58, shY + 70, 46, shY + 20); T.quadraticCurveTo(40, shY, 18, shY); T.closePath();
  fillSoft(x, T, st.top, [-50, 0, 56], .22);
  x.save(); x.clip(T); x.fillStyle = tone(st.top, -.1); x.fillRect(-60, hipY - 4, 130, 24); x.strokeStyle = INK; x.lineWidth = 3.5; x.beginPath(); x.moveTo(-60, hipY - 4); x.lineTo(70, hipY - 4); x.stroke(); x.restore(); ink(x, T);
  if (st.logo) { x.save(); x.translate(26, shY + 60); x.scale(.8, .9); st.logo(x); x.restore(); }
  if (st.hood) { x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = 10; x.beginPath(); x.moveTo(30, shY + 8); x.lineTo(36, shY + 60); x.stroke(); x.strokeStyle = st.strings; x.lineWidth = 4.5; x.stroke(); }
  // голова: чуть вперёд по наклону, с отставанием (p.tilt)
  const R = 100;
  x.save(); x.translate(10, shY - 78 + R); x.rotate(((p.tilt || 0) - lean * .45) * D); x.translate(0, -R);
  const tt = p.turn ?? .85;
  if (st.hatBack) st.hatBack(x, R, tt);
  const Hp = new Path2D(); Hp.arc(0, 0, R, 0, 7);
  const G = x.createRadialGradient(18 + tt * 20, -22, R * .3, 0, 0, R * 1.02); G.addColorStop(0, '#ffffff'); G.addColorStop(.72, SKIN); G.addColorStop(1, SKIND);
  x.fillStyle = G; x.fill(Hp); ink(x, Hp, 5);
  face(x, st, { ...(p.face || {}), turn: tt });
  if (st.hat) st.hat(x, R, tt);
  if (p.headFx) p.headFx(x, R, tt);
  x.restore();
  x.restore();
  armF(0);
  if (p.after) p.after(x);
  x.restore();
}
// циклы: ph — фаза (рад), kind: 'walk' | 'run' | 'sneak' | 'strut'
export function gait(ph, kind = 'walk', amp = 1) {
  const one = (q) => {
    const s = Math.sin(q), c = Math.cos(q);
    if (kind === 'run') return { th: (12 + 44 * s) * amp, kn: (20 + 85 * Math.max(0, c) + 18 * Math.max(0, -s)) * amp, a: -46 * s * amp, b: 95 };
    if (kind === 'strut') return { th: 26 * s * amp, kn: (6 + 40 * Math.max(0, c)) * amp, a: -30 * s * amp, b: 25 + 15 * Math.max(0, -s) };
    if (kind === 'sneak') return { th: (8 + 24 * s) * amp, kn: (30 + 40 * Math.max(0, c)) * amp, a: -14 * s * amp, b: 70 };
    return { th: 24 * s * amp, kn: (4 + 42 * Math.max(0, c)) * amp, a: -22 * s * amp, b: 14 + 18 * Math.max(0, s) };
  };
  const n = one(ph), f = one(ph + Math.PI);
  const air = kind === 'run' ? Math.max(0, Math.sin(ph * 2 + .6)) * 26 * amp : 0;
  const lean = kind === 'run' ? 14 * amp : kind === 'sneak' ? 10 : kind === 'strut' ? -5 : 3 * amp;
  return { legs: [[n.th, n.kn], [f.th, f.kn]], arms: [[f.a, f.b], [n.a, n.b]], lean, air };
}
export const SIDE_STAND = { legs: [[3, 2], [-3, 2]], arms: [[4, 10], [-4, 10]], lean: 0 };
