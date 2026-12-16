// 2D-рисованный персонаж (как у топ-каналов: плоская заливка + толстый контур + мягкая тень сбоку).
// drawChar(ctx, st, p) рисует героя в локальных координатах: (0,0) — точка между ступнями, y вверх = минус.
// Рост ≈ 640 px. p — поза и лицо.

const D = Math.PI / 180;
export const LINE = '#241a5c';

function shade(hex, k) { // k<0 темнее, k>0 светлее
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
  return '#' + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1);
}
export { shade };

// толстая «трубка» с контуром: рукав / штанина
function tube(ctx, pts, w, fill, lw = 7) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p));
  ctx.strokeStyle = LINE; ctx.lineWidth = w + lw * 2; ctx.stroke();
  ctx.strokeStyle = fill; ctx.lineWidth = w; ctx.stroke();
}
// тень на трубке (полоса по одной стороне)
function tubeShade(ctx, pts, w, col) {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0] + w * .22, p[1]) : ctx.moveTo(p[0] + w * .22, p[1]));
  ctx.strokeStyle = col; ctx.lineWidth = w * .42; ctx.globalAlpha = .9; ctx.stroke(); ctx.restore();
}
function limb(base, a1, l1, a2, l2) { // углы в градусах от «вниз», + по часовой (наружу вправо)
  const k = [base[0] + Math.sin(a1 * D) * l1, base[1] + Math.cos(a1 * D) * l1];
  const e = [k[0] + Math.sin((a1 + a2) * D) * l2, k[1] + Math.cos((a1 + a2) * D) * l2];
  return [base, k, e];
}
function outlineFill(ctx, path, fill, lw = 7) { ctx.fillStyle = fill; ctx.fill(path); ctx.strokeStyle = LINE; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(path); }

// перчатка-ладонь: kind = open | fist | point | wave | thumb
function hand(ctx, at, ang, kind, col, mirror) {
  ctx.save(); ctx.translate(...at); ctx.rotate(-ang * D); if (mirror) ctx.scale(-1, 1);
  const P = new Path2D();
  if (kind === 'fist') { P.ellipse(0, 22, 30, 28, 0, 0, 7); }
  else {
    P.ellipse(0, 18, 28, 26, 0, 0, 7);
    const fingers = kind === 'point' ? [[0, 1]] : kind === 'thumb' ? [] : [[-15, .85], [-2, 1], [11, .92], [22, .75]];
    fingers.forEach(([x, l]) => P.roundRect(x - 8, 26, 16, 34 * l + (kind === 'point' ? 18 : 0), 8));
  }
  P.ellipse(-26, 10, 11, 17, .5, 0, 7); // большой палец
  ctx.fillStyle = col; ctx.fill(P); ctx.strokeStyle = LINE; ctx.lineWidth = 6; ctx.stroke(P);
  ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 16, 24, 22, 0, 0, 7); ctx.fill(); // убрать внутренние линии
  ctx.strokeStyle = shade(col, -.25); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-6, 30); ctx.lineTo(-6, 40); ctx.moveTo(7, 30); ctx.lineTo(7, 40); ctx.stroke();
  ctx.restore();
}

// ---------------- лицо ----------------
function face(ctx, st, f, R) {
  const t = f.turn || 0, ox = t * R * .42, ink = LINE;
  const ey = R * (st.eyeY ?? -.08) + (f.eyeY || 0), sep = R * .34, ew = R * .19, eh = R * .26;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const s of [-1, 1]) {
    const sq = 1 - Math.max(0, s * -t) * .35; // дальний глаз сжимается при повороте
    const x = ox + s * sep * (1 - Math.abs(t) * .25), w = ew * sq;
    const lid = s < 0 ? (f.lidL ?? f.lid ?? .15) : (f.lidR ?? f.lid ?? .15);
    if (lid >= .92) { ctx.beginPath(); ctx.moveTo(x - w, ey + 4); ctx.quadraticCurveTo(x, ey + eh * .55, x + w, ey + 4); ctx.strokeStyle = ink; ctx.lineWidth = 8; ctx.stroke(); }
    else {
      ctx.save(); ctx.beginPath(); ctx.ellipse(x, ey, w, eh, 0, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.clip();
      const lk = f.look || [0, 0], ix = x + (lk[0] + t * .5) * w * .4, iy = ey + eh * .12 + lk[1] * eh * .3, ir = w * (f.pupil || .78);
      ctx.fillStyle = st.iris || '#4b2fb0'; ctx.beginPath(); ctx.ellipse(ix, iy, ir, ir * 1.25, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#160e3a'; ctx.beginPath(); ctx.ellipse(ix, iy + ir * .1, ir * .55, ir * .7, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(ix - ir * .32, iy - ir * .45, ir * .3, ir * .36, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(ix + ir * .38, iy + ir * .45, ir * .12, 0, 7); ctx.fill();
      // верхнее веко
      const tilt = s * (f.lidTilt || 0) * eh * .5, ly = ey - eh + lid * eh * 2;
      ctx.fillStyle = st.skin; ctx.beginPath(); ctx.moveTo(x - w - 4, ly - tilt - 300); ctx.lineTo(x + w + 4, ly + tilt - 300); ctx.lineTo(x + w + 4, ly + tilt);
      ctx.quadraticCurveTo(x, ly + eh * .12, x - w - 4, ly - tilt); ctx.fill();
      if (f.lower) { const by = ey + eh - f.lower * eh * 1.3; ctx.beginPath(); ctx.moveTo(x - w - 4, ey + eh + 20); ctx.lineTo(x - w - 4, by + 6); ctx.quadraticCurveTo(x, by - eh * .3, x + w + 4, by + 6); ctx.lineTo(x + w + 4, ey + eh + 20); ctx.fill(); }
      ctx.restore();
      ctx.beginPath(); ctx.ellipse(x, ey, w, eh, 0, 0, 7); ctx.strokeStyle = ink; ctx.lineWidth = 6; ctx.stroke();
      if (lid > .05) { ctx.beginPath(); ctx.moveTo(x - w - 3, ly - tilt); ctx.quadraticCurveTo(x, ly + eh * .12, x + w + 3, ly + tilt); ctx.lineWidth = 9; ctx.stroke(); }
    }
    // бровь
    const b = s < 0 ? (f.browL ?? f.brow ?? 0) : (f.browR ?? f.brow ?? 0);
    const by = ey - eh - R * .1 - (f.browUp || 0) * (s < 0 ? (f.browUpL ?? 1) : (f.browUpR ?? 1)) * R * .1;
    ctx.beginPath(); ctx.moveTo(x - s * w * 1.15, by + b * R * .09); ctx.quadraticCurveTo(x, by - R * .06, x + s * w * 1.1, by - b * R * .07);
    ctx.strokeStyle = ink; ctx.lineWidth = 11; ctx.stroke();
  }
  if (f.blush) { ctx.globalAlpha = f.blush * .45; ctx.fillStyle = '#ff7f9c'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(ox + s * R * .52, ey + eh * 1.35, R * .14, R * .07, 0, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
  // рот
  const mx = ox + t * R * .08 + (f.mouthX || 0), my = R * (st.mouthY ?? .48) + (f.mouthY || 0), m = f.mouth || 'smirk', o = f.talk || 0, u = R / 120;
  ctx.strokeStyle = ink; ctx.lineWidth = 7; ctx.fillStyle = '#6e1636'; ctx.beginPath();
  if (o > .05 && m !== 'grin') { const w = (22 + o * 6) * u, h = (6 + o * 20) * u; ctx.ellipse(mx, my, w, h, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#ff7f96'; ctx.beginPath(); ctx.ellipse(mx + 3, my + h * .8, w * .7, h * .55, 0, 0, 7); ctx.fill(); ctx.restore(); }
  else if (m === 'smile') { ctx.moveTo(mx - 30 * u, my - 6 * u); ctx.quadraticCurveTo(mx, my + 22 * u, mx + 30 * u, my - 6 * u); ctx.stroke(); }
  else if (m === 'smirk') { ctx.moveTo(mx - 24 * u, my + 2 * u); ctx.quadraticCurveTo(mx + 6 * u, my + 12 * u, mx + 28 * u, my - 9 * u); ctx.stroke(); }
  else if (m === 'flat') { ctx.moveTo(mx - 16 * u, my + 3 * u); ctx.lineTo(mx + 16 * u, my + 2 * u); ctx.stroke(); }
  else if (m === 'frown') { ctx.moveTo(mx - 20 * u, my + 9 * u); ctx.quadraticCurveTo(mx, my - 7 * u, mx + 20 * u, my + 9 * u); ctx.stroke(); }
  else if (m === 'o') { ctx.ellipse(mx, my + 4 * u, 11 * u, 15 * u, 0, 0, 7); ctx.fill(); ctx.stroke(); }
  else if (m === 'grin') { ctx.moveTo(mx - 36 * u, my - 10 * u); ctx.quadraticCurveTo(mx, my + 40 * u, mx + 36 * u, my - 10 * u); ctx.quadraticCurveTo(mx, my + 2 * u, mx - 36 * u, my - 10 * u); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(mx - 40 * u, my - 14 * u, 80 * u, 12 * u); ctx.fillStyle = '#ff7f96'; ctx.beginPath(); ctx.ellipse(mx, my + 22 * u, 18 * u, 9 * u, 0, 0, 7); ctx.fill(); ctx.restore(); }
  else if (m === 'wavy') { ctx.moveTo(mx - 24 * u, my + 3 * u); for (let i = 1; i <= 4; i++) ctx.quadraticCurveTo(mx - 24 * u + (i - .5) * 12 * u, my + (i % 2 ? -5 : 11) * u, mx - 24 * u + i * 12 * u, my + 3 * u); ctx.stroke(); }
  if (f.sweat) { const sx = ox + R * .72, sy = -R * .55; ctx.beginPath(); ctx.moveTo(sx, sy - 22); ctx.quadraticCurveTo(sx + 16, sy + 6, sx, sy + 12); ctx.quadraticCurveTo(sx - 16, sy + 6, sx, sy - 22); ctx.fillStyle = '#7fd0ff'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); }
}

export const EXPR = {
  neutral: { lid: .15, brow: 0, mouth: 'flat' },
  smug: { lid: .5, browL: -.1, browR: .55, mouth: 'smirk', look: [.3, 0] },
  happy: { lid: .1, lower: .45, brow: -.3, browUp: .4, mouth: 'smile', blush: .7 },
  laugh: { lid: .1, lower: .7, brow: -.3, browUp: .6, mouth: 'grin', blush: .8 },
  shock: { lid: 0, pupil: .45, brow: -.6, browUp: 1.4, mouth: 'o' },
  angry: { lid: .42, brow: 1.4, mouth: 'frown', lidTilt: .6, pupil: .6 },
  sad: { lid: .32, brow: -1.3, browUp: .4, mouth: 'frown', look: [0, .5] },
  nervous: { lid: .1, brow: -.8, browUp: .5, mouth: 'wavy', sweat: 1, look: [-.4, 0] },
  bored: { lid: .62, brow: 0, mouth: 'flat', look: [.4, .1] },
  think: { lid: .35, browL: -.2, browR: .6, browUp: .4, browUpL: 0, mouth: 'smirk', look: [.6, -.6] },
};

// ---------------- персонаж ----------------
// p: {turn -1..1, tilt°, lean°, bob, armL:[плечо°, локоть°, 'кисть'], armR, legL:[бедро°, колено°], legR, face:{...}}
export function drawChar(ctx, st, p = {}) {
  const f = { ...(p.face || {}), turn: p.turn || 0 }, t = p.turn || 0;
  const skin = st.skin, top = st.top, topD = shade(top, -.22), pants = st.pants, pantsD = shade(pants, -.3);
  ctx.save(); ctx.translate(0, p.bob || 0);
  const hipY = -168, shY = -338, sx = 80;
  // --- ноги ---
  const LG = [p.legL || [4, 0], p.legR || [-4, 0]];
  const legs = [-1, 1].map((s, i) => limb([s * 40 + t * 8, hipY], s * LG[i][0], 78, -s * (LG[i][1] || 0), 66));
  const drawLeg = (L, s) => {
    tube(ctx, L, 70, pants); tubeShade(ctx, L, 70, pantsD);
    const [x, y] = L[2]; const sh = new Path2D(); sh.ellipse(x + s * 6 + t * 14, y + 14, 46, 24, 0, Math.PI, 0); sh.lineTo(x + s * 6 + t * 14 + 46, y + 22); sh.lineTo(x + s * 6 + t * 14 - 46, y + 22); sh.closePath();
    outlineFill(ctx, sh, st.shoes); ctx.fillStyle = st.sole || '#fff'; ctx.fillRect(x + s * 6 + t * 14 - 44, y + 16, 88, 7);
    ctx.strokeStyle = LINE; ctx.lineWidth = 6; ctx.strokeRect(x + s * 6 + t * 14 - 46, y + 16, 92, 8);
  };
  drawLeg(legs[0], -1); drawLeg(legs[1], 1);
  // --- корпус ---
  ctx.save(); ctx.translate(0, hipY); ctx.rotate((p.lean || 0) * D); ctx.translate(0, -hipY);
  const A = [p.armL || [14, -10, 'open'], p.armR || [-14, 10, 'open']];
  const arms = [-1, 1].map((s, i) => limb([s * sx + t * 10, shY + 16], s * A[i][0], 76, s * A[i][1], 68));
  // рука дальняя (при повороте) — до туловища
  const back = t > .2 ? 0 : t < -.2 ? 1 : -1;
  const drawArm = (L, i) => { const s = i ? 1 : -1;
    tube(ctx, L, 50, top); tubeShade(ctx, L, 50, topD);
    const [x, y] = L[2], [px, py] = L[1], ang = Math.atan2(x - px, y - py) / D;
    // манжета
    ctx.save(); ctx.translate(x, y); ctx.rotate(-ang * D); const c = new Path2D(); c.roundRect(-30, -12, 60, 20, 8); outlineFill(ctx, c, topD, 6); ctx.restore();
    hand(ctx, [x + Math.sin(ang * D) * 10, y + Math.cos(ang * D) * 10], ang, A[i][2] || 'open', st.glove || '#fbfaff', s > 0);
  };
  if (back >= 0) drawArm(arms[back], back);
  // торс-худи
  const T = new Path2D(); const w0 = 118, w1 = 100;
  T.moveTo(-w1 + t * 10, shY - 4); T.bezierCurveTo(-w1 - 24 + t * 10, shY + 40, -w0 - 6, hipY - 70, -w0, hipY - 10);
  T.quadraticCurveTo(-w0, hipY + 18, -w0 + 26, hipY + 20); T.lineTo(w0 - 26, hipY + 20); T.quadraticCurveTo(w0, hipY + 18, w0, hipY - 10);
  T.bezierCurveTo(w0 + 6, hipY - 70, w1 + 24 + t * 10, shY + 40, w1 + t * 10, shY - 4); T.closePath();
  outlineFill(ctx, T, top);
  ctx.save(); ctx.clip(T); ctx.fillStyle = topD; ctx.beginPath(); ctx.ellipse(w0 + 20 + t * 30, hipY - 80, 70, 170, 0, 0, 7); ctx.fill();
  ctx.fillStyle = shade(top, -.1); ctx.fillRect(-w0 - 10, hipY - 8, w0 * 2 + 20, 30); ctx.restore(); // пояс худи
  ctx.strokeStyle = LINE; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-w0 + 4, hipY - 8); ctx.lineTo(w0 - 4, hipY - 8); ctx.stroke();
  // карман
  const K = new Path2D(); K.moveTo(-62 + t * 16, hipY - 10); K.lineTo(-50 + t * 16, hipY - 78); K.lineTo(50 + t * 16, hipY - 78); K.lineTo(62 + t * 16, hipY - 10);
  ctx.strokeStyle = LINE; ctx.lineWidth = 5; ctx.stroke(K); ctx.save(); ctx.globalAlpha = .25; ctx.fillStyle = topD; ctx.fill(K); ctx.restore();
  // эмблема
  if (st.logo) { ctx.save(); ctx.translate(-48 + t * 22, shY + 62); st.logo(ctx); ctx.restore(); }
  // капюшон-воротник
  const Hd = new Path2D(); Hd.moveTo(-84 + t * 14, shY + 6); Hd.bezierCurveTo(-96 + t * 14, shY - 40, 96 + t * 14, shY - 40, 84 + t * 14, shY + 6);
  Hd.bezierCurveTo(56 + t * 14, shY + 38, -56 + t * 14, shY + 38, -84 + t * 14, shY + 6); outlineFill(ctx, Hd, shade(top, -.08));
  ctx.strokeStyle = topD; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-50 + t * 14, shY + 2); ctx.quadraticCurveTo(t * 14, shY + 24, 50 + t * 14, shY + 2); ctx.stroke();
  // шнурки
  for (const s of [-1, 1]) { const x = s * 22 + t * 18; ctx.strokeStyle = LINE; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(x, shY + 20); ctx.quadraticCurveTo(x + s * 4, shY + 60, x + s * 2, shY + 92); ctx.stroke();
    ctx.strokeStyle = st.strings || '#fff'; ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = st.strings || '#fff'; ctx.beginPath(); ctx.arc(x + s * 2, shY + 96, 7, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = LINE; ctx.stroke(); }
  // --- голова ---
  const R = st.headR || 122, hx = t * 6, hy = shY - R * .86;
  ctx.save(); ctx.translate(hx, hy + R); ctx.rotate((p.tilt || 0) * D); ctx.translate(0, -R);
  if (st.hatBack) st.hatBack(ctx, R, t);
  const Hp = new Path2D(); Hp.ellipse(0, 0, R, R * .97, 0, 0, 7);
  ctx.fillStyle = skin; ctx.fill(Hp);
  ctx.save(); ctx.clip(Hp);
  const G = ctx.createRadialGradient(-R * .35 + t * 20, -R * .4, R * .2, -R * .1 + t * 20, -R * .1, R * 1.25);
  G.addColorStop(0, skin); G.addColorStop(.55, skin); G.addColorStop(1, st.skinD || shade(skin, -.12)); ctx.fillStyle = G; ctx.fill(Hp);
  ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(-R * .48, -R * .5, R * .2, R * .12, -.6, 0, 7); ctx.fill(); ctx.restore();
  ctx.strokeStyle = LINE; ctx.lineWidth = 8; ctx.stroke(Hp);
  face(ctx, st, f, R);
  if (st.hat) st.hat(ctx, R, t);
  ctx.restore();
  if (back < 0) { drawArm(arms[0], 0); drawArm(arms[1], 1); } else drawArm(arms[1 - back], 1 - back);
  ctx.restore(); ctx.restore();
}

// --------- позы-шаблоны ---------
export const POSE = {
  idle: { armL: [10, -8, 'open'], armR: [10, -8, 'open'] },
  hips: { armL: [42, -110, 'fist'], armR: [42, -110, 'fist'] },
  wave: { armL: [10, -8, 'open'], armR: [150, 30, 'wave'] },
  point: { armL: [10, -8, 'open'], armR: [95, 0, 'point'] },
  think: { armL: [20, -95, 'fist'], armR: [25, -150, 'point'], tilt: 6 },
  shrug: { armL: [55, -95, 'open'], armR: [55, -95, 'open'], tilt: -5 },
  cheer: { armL: [160, 10, 'fist'], armR: [160, 10, 'fist'] },
};
export function walk2d(ph, k = 1) { const a = ph * Math.PI * 2, s = Math.sin(a);
  return { bob: -Math.abs(Math.cos(a)) * 8 * k, lean: k > 1.4 ? 8 : 2,
    legL: [s * 16 * k, Math.max(0, -s) * 30 * k], legR: [-s * 16 * k, Math.max(0, s) * 30 * k],
    armL: [12 + s * 14 * k, -20 - (k > 1.4 ? 70 : 0), 'fist'], armR: [12 - s * 14 * k, -20 - (k > 1.4 ? 70 : 0), 'fist'] }; }
