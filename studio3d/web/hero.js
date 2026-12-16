// Персонаж v3 — техника рисовки топ-канала: индиго-контур, глаза без белков (тёмные полумесяцы под веком),
// мягкая «аэрограф»-светотень, складки, крупные перчатки, толстый капюшон, обувь-купол.
// drawHero(ctx, st, p): (0,0) — между ступнями, вверх = −y. Рост ≈ 660 px, голова R=130.
const D = Math.PI / 180;
export const INK = '#2a1a6c';
export function tone(hex, k) { const n = parseInt(hex.slice(1), 16); let c = [n >> 16, (n >> 8) & 255, n & 255];
  c = c.map(v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)))); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); }

const LW = 6; // базовая толщина контура
function ink(ctx, path, w = LW) { ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(path); }
// мягкая светотень внутри формы: тень с одной стороны + блик с другой (размытые)
function airbrush(ctx, path, base, dark, light, dir = 1, box) {
  ctx.save(); ctx.clip(path); ctx.fillStyle = base; ctx.fill(path);
  const [x0, y0, x1, y1] = box, w = x1 - x0;
  ctx.filter = 'blur(10px)';
  ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(dir > 0 ? x1 : x0, (y0 + y1) / 2 + 20, w * .38, (y1 - y0) * .75, 0, 0, 7); ctx.fill();
  ctx.fillStyle = light; ctx.globalAlpha = .55; ctx.beginPath(); ctx.ellipse(dir > 0 ? x0 + w * .3 : x1 - w * .3, y0 + (y1 - y0) * .3, w * .16, (y1 - y0) * .3, 0, 0, 7); ctx.fill();
  ctx.restore();
}
// рукав/штанина: трубка с контуром и мягким объёмом
function tube(ctx, pts, w, base, dark, light) {
  const P = new Path2D(); pts.forEach((p, i) => i ? P.lineTo(...p) : P.moveTo(...p));
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = w + LW * 2; ctx.stroke(P);
  ctx.strokeStyle = base; ctx.lineWidth = w; ctx.stroke(P);
  ctx.filter = 'blur(5px)';
  const off = (pp, dx) => { const Q = new Path2D(); pp.forEach((p, i) => i ? Q.lineTo(p[0] + dx, p[1]) : Q.moveTo(p[0] + dx, p[1])); return Q; };
  ctx.globalCompositeOperation = 'source-atop';
  ctx.strokeStyle = dark; ctx.lineWidth = w * .35; ctx.stroke(off(pts, w * .3));
  ctx.strokeStyle = light; ctx.globalAlpha = .6; ctx.lineWidth = w * .18; ctx.stroke(off(pts, -w * .22));
  ctx.restore();
}
function limb(b, a1, l1, a2, l2) { const k = [b[0] + Math.sin(a1 * D) * l1, b[1] + Math.cos(a1 * D) * l1];
  return [b, k, [k[0] + Math.sin((a1 + a2) * D) * l2, k[1] + Math.cos((a1 + a2) * D) * l2]]; }

// ---------- перчатка ----------
function glove(ctx, at, ang, kind, col, mir) {
  ctx.save(); ctx.translate(...at); ctx.rotate(-ang * D); if (mir) ctx.scale(-1, 1);
  const sh = tone(col, -.14);
  const blob = (P, c = col) => { ctx.fillStyle = c; ctx.fill(P); ink(ctx, P, 5); };
  const F = { open: [[-20, 36], [-7, 42], [7, 41], [20, 34]], wave: [[-22, 38], [-8, 44], [7, 43], [21, 36]], point: [[-4, 52]], fist: [], thumb: [] }[kind] || [];
  // пальцы (сначала), потом ладонь поверх
  F.forEach(([fx, len], i) => { const P = new Path2D(); P.roundRect(fx - 9, 10, 18, len + 8, 9); blob(P);
    ctx.fillStyle = sh; ctx.beginPath(); ctx.roundRect(fx + 1, 18, 6, len - 6, 3); ctx.fill(); });
  const palm = new Path2D(); palm.roundRect(-29, -4, 58, kind === 'fist' || kind === 'point' || kind === 'thumb' ? 52 : 38, 20); blob(palm);
  if (kind === 'fist' || kind === 'point' || kind === 'thumb') { ctx.strokeStyle = INK; ctx.lineWidth = 4; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-28 + i * 14, 34); ctx.lineTo(-28 + i * 14, 46); ctx.stroke(); } }
  ctx.fillStyle = sh; ctx.beginPath(); ctx.roundRect(14, 2, 10, 30, 5); ctx.fill();
  const th = new Path2D(); th.ellipse(-30, 16, 11, 19, .5, 0, 7); blob(th);
  if (kind === 'thumb') { const T = new Path2D(); T.roundRect(-10, -34, 18, 40, 9); blob(T); }
  ctx.restore();
}

// ---------- лицо (без белков) ----------
function face(ctx, st, f, R) {
  const t = f.turn || 0, ox = t * R * .38, E = st.eye || '#2f1d82';
  const ey = R * (st.eyeY ?? .02) + (f.eyeY || 0), sep = R * .37;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const s of [-1, 1]) {
    const far = Math.max(0, -s * t), x = ox + s * sep * (1 - Math.abs(t) * .22), w = R * .23 * (1 - far * .35);
    const open = s < 0 ? (f.openL ?? f.open ?? .55) : (f.openR ?? f.open ?? .55); // 0 закрыт … 1 широко
    const tilt = s * (f.lidTilt || 0) * R * .08; // злость: внутр. угол века ниже
    const h = R * .26 * open, lk = f.look || [0, 0];
    // глаз: тёмная форма «веко сверху + дуга снизу» (как D, повёрнутая), без белка
    const H = R * (.05 + .3 * open), ix = x + (lk[0] * .2 + t * .15) * w;
    if (open > .06 && !f.happyEyes) {
      let Eye = new Path2D(); Eye.moveTo(x - w, ey - tilt); Eye.quadraticCurveTo(x, ey - R * .02, x + w, ey + tilt);
      Eye.bezierCurveTo(x + w, ey + tilt + H * 1.35, x - w, ey - tilt + H * 1.35, x - w, ey - tilt);
      if (open > 1) { Eye = new Path2D(); Eye.ellipse(x, ey + H * .3, w * .95, H * 1.0, 0, 0, 7); }
      ctx.fillStyle = E; ctx.fill(Eye);
      ctx.save(); ctx.clip(Eye); ctx.fillStyle = tone(E, .3); ctx.beginPath(); ctx.ellipse(ix, ey + H * .95, w * .55, H * .35, 0, 0, 7); ctx.fill(); ctx.restore();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(ix + w * .32, ey + H * .38 + lk[1] * H * .2, R * .042, R * .048, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(ix - w * .25, ey + H * .75, R * .02, 0, 7); ctx.fill();
    }
    // веко — толстая линия
    ctx.strokeStyle = INK; ctx.lineWidth = R * .075; ctx.beginPath();
    if (f.happyEyes) { ctx.moveTo(x - w, ey + R * .1); ctx.quadraticCurveTo(x, ey - R * .1, x + w, ey + R * .1); }
    else if (open > 1) { }
    else if (open <= .06) { ctx.moveTo(x - w, ey + R * .03); ctx.quadraticCurveTo(x, ey + R * .1, x + w, ey + R * .03); }
    else { ctx.moveTo(x - w * 1.12, ey - tilt - 1); ctx.quadraticCurveTo(x, ey - R * .03, x + w * 1.12, ey + tilt - 1); }
    ctx.stroke();
    // бровь — сужающаяся заливка
    const b = s < 0 ? (f.browL ?? f.brow ?? 0) : (f.browR ?? f.brow ?? 0), up = (f.browUp || 0) * (s < 0 ? (f.browUpL ?? 1) : (f.browUpR ?? 1));
    const by = ey - R * .25 - up * R * .1, x1 = x - s * w * 1.05, x2 = x + s * w * 1.15;
    const y1 = by + b * R * .1, y2 = by - b * R * .06 - R * .02;
    ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = R * .085; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(x, by - R * .07, x2, y2); ctx.stroke();
  }
  if (f.blush) { ctx.save(); ctx.filter = 'blur(6px)'; ctx.globalAlpha = f.blush * .5; ctx.fillStyle = '#ff8fb0'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(ox + s * R * .5, ey + R * .3, R * .14, R * .07, 0, 0, 7); ctx.fill(); } ctx.restore(); }
  // рот (заливка индиго + розовый язык)
  const mx = ox + t * R * .1 + (f.mouthX || 0), my = R * (st.mouthY ?? .45) + (f.mouthY || 0), u = R / 130, m = f.mouth || 'smirk', o = f.talk || 0;
  ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineWidth = 7 * u;
  const tongue = (P, y) => { ctx.save(); ctx.clip(P); ctx.fillStyle = '#ff8fae'; ctx.beginPath(); ctx.ellipse(mx + 4 * u, y, 14 * u, 9 * u, 0, 0, 7); ctx.fill(); ctx.restore(); };
  if (o > .05 && m !== 'grin') { const P = new Path2D(); P.ellipse(mx, my + 4 * u, (16 + o * 6) * u, (5 + o * 17) * u, 0, 0, 7); ctx.fill(P); tongue(P, my + (6 + o * 14) * u); }
  else if (m === 'smirk') { const P = new Path2D(); P.moveTo(mx - 20 * u, my + 2 * u); P.quadraticCurveTo(mx + 2 * u, my + 18 * u, mx + 26 * u, my - 10 * u); P.quadraticCurveTo(mx + 4 * u, my + 8 * u, mx - 20 * u, my + 2 * u); ctx.fill(P); ctx.lineWidth = 6 * u; ctx.stroke(P); }
  else if (m === 'smugOpen') { const P = new Path2D(); P.moveTo(mx - 18 * u, my - 4 * u); P.quadraticCurveTo(mx, my + 34 * u, mx + 22 * u, my - 12 * u); P.quadraticCurveTo(mx + 2 * u, my - 2 * u, mx - 18 * u, my - 4 * u); ctx.fill(P); tongue(P, my + 18 * u); }
  else if (m === 'smile') { ctx.beginPath(); ctx.moveTo(mx - 26 * u, my - 4 * u); ctx.quadraticCurveTo(mx, my + 20 * u, mx + 26 * u, my - 4 * u); ctx.stroke(); }
  else if (m === 'flat') { ctx.beginPath(); ctx.moveTo(mx - 15 * u, my + 3 * u); ctx.lineTo(mx + 15 * u, my + 2 * u); ctx.stroke(); }
  else if (m === 'frown') { ctx.beginPath(); ctx.moveTo(mx - 18 * u, my + 9 * u); ctx.quadraticCurveTo(mx, my - 6 * u, mx + 18 * u, my + 9 * u); ctx.stroke(); }
  else if (m === 'o') { const P = new Path2D(); P.ellipse(mx, my + 6 * u, 11 * u, 15 * u, 0, 0, 7); ctx.fill(P); tongue(P, my + 16 * u); }
  else if (m === 'grin') { const P = new Path2D(); P.moveTo(mx - 34 * u, my - 8 * u); P.bezierCurveTo(mx - 30 * u, my + 40 * u, mx + 30 * u, my + 40 * u, mx + 34 * u, my - 8 * u); P.closePath(); ctx.fill(P);
    ctx.save(); ctx.clip(P); ctx.fillStyle = '#fff'; ctx.fillRect(mx - 34 * u, my - 12 * u, 68 * u, 8 * u); ctx.restore(); tongue(P, my + 24 * u); }
  else if (m === 'wavy') { ctx.beginPath(); ctx.moveTo(mx - 22 * u, my + 3 * u); for (let i = 1; i <= 4; i++) ctx.quadraticCurveTo(mx - 22 * u + (i - .5) * 11 * u, my + (i % 2 ? -5 : 10) * u, mx - 22 * u + i * 11 * u, my + 3 * u); ctx.stroke(); }
  if (f.sweat) { const sx = ox + R * .75, sy = -R * .45; ctx.beginPath(); ctx.moveTo(sx, sy - 24); ctx.quadraticCurveTo(sx + 17, sy + 6, sx, sy + 13); ctx.quadraticCurveTo(sx - 17, sy + 6, sx, sy - 24); ctx.fillStyle = '#8fd8ff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); }
}

export const EXPR = {
  neutral: { open: .55, mouth: 'flat' },
  smug: { open: .42, browL: .05, browR: .25, mouth: 'smirk', look: [.3, 0] },
  smugTalk: { open: .42, browR: .3, mouth: 'smugOpen' },
  happy: { happyEyes: 1, open: .3, brow: -.2, browUp: .5, mouth: 'smile', blush: .6 },
  laugh: { happyEyes: 1, open: .3, brow: -.3, browUp: .7, mouth: 'grin', blush: .8 },
  shock: { open: 1.15, brow: -.4, browUp: 1.5, mouth: 'o' },
  angry: { open: .5, brow: 1.2, lidTilt: 1, mouth: 'frown' },
  sad: { open: .45, brow: -1.2, browUp: .3, mouth: 'frown', look: [0, .5] },
  nervous: { open: .7, brow: -.8, browUp: .6, mouth: 'wavy', sweat: 1, look: [-.5, 0] },
  bored: { open: .25, mouth: 'flat', look: [.4, 0] },
};

// ---------- персонаж ----------
export function drawHero(ctx, st, p = {}) {
  const t = p.turn || 0, f = { ...(p.face || {}), turn: t };
  const top = st.top, topD = tone(top, -.35), topL = tone(top, .35), pan = st.pants, panD = tone(pan, -.35), panL = tone(pan, .3);
  ctx.save(); ctx.translate(0, p.bob || 0);
  const hipY = -190, shY = -360, sx = 84;
  // ---- ноги ----
  const LG = [p.legL || [3, 0], p.legR || [3, 0]];
  const legs = [-1, 1].map((s, i) => limb([s * 38 + t * 10, hipY], s * LG[i][0], 84, -s * LG[i][1], 78));
  legs.forEach((L, i) => { const s = i ? 1 : -1;
    tube(ctx, L, 76, pan, panD, panL);
    ctx.strokeStyle = panD; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(L[1][0] - 20, L[1][1] - 6); ctx.quadraticCurveTo(L[1][0], L[1][1] + 4, L[1][0] + 16, L[1][1] - 10); ctx.stroke(); // складка у колена
    const [x, y] = L[2], fx = x + s * 4 + t * 16, sh = new Path2D();
    sh.moveTo(fx - 48, y + 26); sh.bezierCurveTo(fx - 50, y - 18, fx + 50, y - 18, fx + 48, y + 26); sh.closePath();
    ctx.fillStyle = st.shoes; ctx.fill(sh); ctx.save(); ctx.clip(sh); ctx.filter = 'blur(5px)'; ctx.fillStyle = tone(st.shoes, -.2); ctx.beginPath(); ctx.ellipse(fx + 34, y + 14, 26, 30, 0, 0, 7); ctx.fill(); ctx.restore();
    ink(ctx, sh, 5); ctx.strokeStyle = st.stripe || '#2f56c8'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(fx - 26, y + 6); ctx.lineTo(fx + 26, y + 6); ctx.stroke();
    const so = new Path2D(); so.roundRect(fx - 52, y + 22, 104, 12, 5); ctx.fillStyle = tone(st.shoes, -.25); ctx.fill(so); ink(ctx, so, 5);
  });
  // ---- корпус ----
  ctx.save(); ctx.translate(0, hipY); ctx.rotate((p.lean || 0) * D); ctx.translate(0, -hipY);
  const A = [p.armL || [12, -8, 'open'], p.armR || [12, -8, 'open']];
  const arms = [-1, 1].map((s, i) => limb([s * sx + t * 12, shY + 22], s * A[i][0], 80, s * A[i][1], 70));
  const back = t > .25 ? 0 : t < -.25 ? 1 : -1;
  const drawArm = i => { const L = arms[i], s = i ? 1 : -1;
    tube(ctx, L, 52, top, topD, topL);
    const [x, y] = L[2], [px, py] = L[1], ang = Math.atan2(x - px, y - py) / D;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-ang * D); const c = new Path2D(); c.roundRect(-30, -10, 60, 18, 9); ctx.fillStyle = tone(top, -.12); ctx.fill(c); ink(ctx, c, 5); ctx.restore();
    glove(ctx, [x + Math.sin(ang * D) * 8, y + Math.cos(ang * D) * 8], ang, A[i][2] || 'open', st.glove || '#f6f1f4', s > 0);
  };
  if (back >= 0) drawArm(back);
  // торс
  const o = t * 12, T = new Path2D();
  T.moveTo(-96 + o, shY); T.bezierCurveTo(-128 + o, shY + 30, -126, hipY - 80, -120, hipY - 4);
  T.quadraticCurveTo(-118, hipY + 22, -88, hipY + 22); T.lineTo(88, hipY + 22); T.quadraticCurveTo(118, hipY + 22, 120, hipY - 4);
  T.bezierCurveTo(126, hipY - 80, 128 + o, shY + 30, 96 + o, shY); T.closePath();
  airbrush(ctx, T, top, topD, topL, 1, [-120, shY, 120, hipY + 20]);
  ctx.save(); ctx.clip(T); ctx.fillStyle = tone(top, -.1); ctx.fillRect(-130, hipY - 6, 260, 30); ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-118, hipY - 6); ctx.lineTo(118, hipY - 6); ctx.stroke();
  // складки
  ctx.strokeStyle = topD; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.globalAlpha = .7;
  [[-92, hipY - 40, -76, hipY - 90], [94, hipY - 30, 80, hipY - 80], [70, shY + 40, 88, shY + 80]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a + o, b); ctx.quadraticCurveTo((a + c) / 2 + 8 + o, (b + d) / 2, c + o, d); ctx.stroke(); });
  ctx.globalAlpha = 1;
  // карман
  const K = new Path2D(); K.moveTo(-66 + o * 1.3, hipY - 6); K.quadraticCurveTo(-60 + o * 1.3, hipY - 60, -44 + o * 1.3, hipY - 76); K.lineTo(44 + o * 1.3, hipY - 76); K.quadraticCurveTo(60 + o * 1.3, hipY - 60, 66 + o * 1.3, hipY - 6);
  ctx.save(); ctx.globalAlpha = .35; ctx.fillStyle = topD; ctx.fill(K); ctx.restore(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(K);
  ctx.setLineDash([7, 8]); ctx.strokeStyle = topL; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-40 + o * 1.3, hipY - 68); ctx.lineTo(40 + o * 1.3, hipY - 68); ctx.stroke(); ctx.setLineDash([]);
  ink(ctx, T);
  if (st.logo) { ctx.save(); ctx.translate(-56 + o * 1.6, shY + 70); st.logo(ctx); ctx.restore(); }
  // ---- голова ----
  const R = 130, hy = shY - R * .78;
  ctx.save(); ctx.translate(t * 8, hy + R); ctx.rotate((p.tilt || 0) * D); ctx.translate(0, -R);
  if (st.hatBack) st.hatBack(ctx, R, t);
  const Hp = new Path2D(); Hp.ellipse(0, 0, R, R * .98, 0, 0, 7);
  ctx.save(); ctx.clip(Hp);
  const G = ctx.createRadialGradient(-R * .3 + t * 25, -R * .35, R * .1, t * 20, 0, R * 1.05);
  G.addColorStop(0, st.skinL || '#ffffff'); G.addColorStop(.6, st.skin); G.addColorStop(1, st.skinD); ctx.fillStyle = G; ctx.fill(Hp);
  ctx.filter = 'blur(8px)'; ctx.fillStyle = 'rgba(255,215,235,.55)'; ctx.beginPath(); ctx.ellipse(-R * .42, -R * .52, R * .3, R * .16, -.6, 0, 7); ctx.fill();
  ctx.restore(); ink(ctx, Hp, 7);
  face(ctx, st, f, R);
  if (st.hat) st.hat(ctx, R, t);
  ctx.restore();
  // капюшон — толстый валик поверх низа головы
  const Hd = new Path2D(); const hx = o;
  Hd.moveTo(-104 + hx, shY + 8); Hd.bezierCurveTo(-120 + hx, shY - 44, -70 + hx, shY - 30, -40 + hx, shY - 12); Hd.quadraticCurveTo(hx, shY - 2, 40 + hx, shY - 12);
  Hd.bezierCurveTo(70 + hx, shY - 30, 120 + hx, shY - 44, 104 + hx, shY + 8); Hd.bezierCurveTo(80 + hx, shY + 40, -80 + hx, shY + 40, -104 + hx, shY + 8);
  airbrush(ctx, Hd, tone(top, -.04), topD, topL, 1, [-110, shY - 40, 110, shY + 36]); ink(ctx, Hd);
  // шнурки
  for (const s of [-1, 1]) { const x = s * 24 + o * 1.4, P = new Path2D(); P.moveTo(x, shY + 14); P.bezierCurveTo(x + s * 10, shY + 50, x - s * 6, shY + 80, x + s * 4, shY + 104);
    ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 15; ctx.stroke(P); ctx.strokeStyle = st.strings || '#9fd8ff'; ctx.lineWidth = 7; ctx.stroke(P);
    const tip = new Path2D(); tip.roundRect(x + s * 4 - 7, shY + 100, 14, 22, 6); ctx.fillStyle = st.strings || '#9fd8ff'; ctx.fill(tip); ink(ctx, tip, 4); }
  if (back < 0) { drawArm(0); drawArm(1); } else drawArm(1 - back);
  ctx.restore(); ctx.restore();
}

export const POSE = {
  idle: { armL: [10, -6, 'open'], armR: [10, -6, 'open'] },
  hips: { armL: [48, -115, 'fist'], armR: [48, -115, 'fist'] },
  wave: { armL: [10, -6, 'open'], armR: [150, 25, 'wave'] },
  point: { armL: [10, -6, 'open'], armR: [100, -5, 'point'] },
  fingers: { armL: [30, -150, 'point'], armR: [30, -150, 'point'] }, // «стрелки» руками у груди
  shrug: { armL: [58, -100, 'open'], armR: [58, -100, 'open'], tilt: -6 },
  cheer: { armL: [165, 10, 'fist'], armR: [165, 10, 'fist'] },
  thumb: { armL: [10, -6, 'open'], armR: [45, -120, 'thumb'] },
};
