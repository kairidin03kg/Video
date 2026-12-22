// Рисованный персонаж-«вырезка» с ригом: каждая часть (нога, туловище, рукав, перчатка, голова, кепка, волосы)
// рисуется отдельно и обводится своим контуром. Поза задаётся углами; поворот (turn) и вид сзади (back).
// Система координат: начало — центр бёдер, y вниз, единицы ~ «пиксели» эскиза.

export const INK = '#211a5a';
const LW = 7;
const mixc = (a, b, t) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const dark = (c, t = .3) => mixc(c, '#14104a', t), light = (c, t = .22) => mixc(c, '#ffffff', t);
function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function stroke(g, w = LW, col) { g.strokeStyle = col || g._ink || INK; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
function sgrad(g, x0, x1, c) { const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, dark(c, .28)); gr.addColorStop(.25, c); gr.addColorStop(.55, light(c, .14)); gr.addColorStop(.8, c); gr.addColorStop(1, dark(c, .28)); return gr; }

// ---------- предметы в руке (рисуются в системе кисти: x вдоль пальцев, начало — центр кулака)
export const ITEMS = {
  mug(g, s = {}) { g.save(); g.translate(0, -30); rr(g, -34, -48, 68, 74, 12); g.fillStyle = s.col || '#ff7a4a'; g.fill(); stroke(g, 6);
    g.beginPath(); g.ellipse(-40, -12, 14, 18, 0, Math.PI * .5, Math.PI * 1.5); stroke(g, 9);
    g.fillStyle = '#6a3410'; g.beginPath(); g.ellipse(0, -48, 30, 7, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; rr(g, -14, -26, 28, 24, 8); g.fill();
    if (s.steam !== false) { const t = s.t || 0; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 6; for (let k = -1; k <= 1; k++) { g.beginPath(); for (let j = 0; j < 8; j++) { const y = -60 - j * 9, x = k * 14 + Math.sin(j * .9 + t * 6 + k) * 6; j ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } }
    g.restore(); },
  toast(g, s = {}) { const b = s.bite || 0; g.save(); g.rotate(-.3); g.translate(10, -40);
    g.beginPath(); g.moveTo(-40, 40); g.lineTo(-40, -20); g.quadraticCurveTo(-48, -52, -18, -50); g.quadraticCurveTo(0, -64, 18, -50); g.quadraticCurveTo(48, -52, 40, -20); g.lineTo(40, 40); g.closePath();
    g.save(); g.clip(); g.fillStyle = '#d8913a'; g.fillRect(-60, -70, 120, 120); g.fillStyle = '#f6c46a'; g.fillRect(-32, -42, 64, 76); g.fillStyle = '#e8384a'; g.globalAlpha = .9; g.fillRect(-30, -36, 60, 60); g.globalAlpha = 1;
    g.fillStyle = s.bg || 'rgba(0,0,0,0)'; g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < Math.round(b * 5); i++) { g.beginPath(); g.arc(-40 + i * 20, -54 + (i % 2) * 6, 20, 0, 7); g.fill(); } g.restore();
    g.globalCompositeOperation = 'source-over'; stroke(g, 6); g.restore(); },
  lamp(g, s = {}) { g.save(); g.rotate(s.rot || 0); g.fillStyle = '#c8743a'; rr(g, -30, -16, 110, 32, 12); g.fill(); stroke(g, 6); g.fillStyle = '#e8a060'; rr(g, 70, -26, 34, 52, 8); g.fill(); stroke(g, 6);
    g.fillStyle = s.on ? '#fff6b0' : '#fff'; g.beginPath(); g.ellipse(104, 0, 8, 22, 0, 0, 7); g.fill(); stroke(g, 4); g.restore(); },
  phone(g) { g.save(); g.rotate(-.2); rr(g, -26, -70, 52, 96, 10); g.fillStyle = '#2a2a3a'; g.fill(); stroke(g, 6); g.fillStyle = '#9ad4ff'; rr(g, -19, -62, 38, 78, 6); g.fill(); g.restore(); },
  spoon(g) { g.save(); g.rotate(-.5); g.fillStyle = '#d8dce8'; rr(g, -6, -80, 12, 90, 6); g.fill(); stroke(g, 5); g.beginPath(); g.ellipse(0, -88, 16, 22, 0, 0, 7); g.fill(); stroke(g, 5); g.restore(); },
};

// ---------- перчатка: кулак/открытая ладонь, ось — вдоль направления руки
function glove(g, open, flip, C) {
  const W = C.shadow ? C.fill : '#ffffff', S = C.shadow ? dark(C.fill, .2) : '#d6cdea';
  g.save(); if (flip) g.scale(-1, 1);
  const gr = g.createLinearGradient(-36, 0, 36, 0); gr.addColorStop(0, S); gr.addColorStop(.45, W); gr.addColorStop(1, S);
  g.fillStyle = gr;
  if (open) { // раскрытая ладонь: 4 пальца веером
    for (let i = 0; i < 4; i++) { g.save(); g.rotate(-.45 + i * .3); rr(g, -12, 10, 24, 58, 12); g.fill(); stroke(g, 5.5); g.restore(); }
    rr(g, -34, -24, 68, 52, 24); g.fill(); stroke(g, 6.5);
  } else {
    rr(g, -36, -26, 72, 66, 28); g.fill(); stroke(g, 6.5);
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-22 + i * 17, 14); g.quadraticCurveTo(-18 + i * 17, 38, -12 + i * 17, 38); stroke(g, 4.5); }
  }
  g.beginPath(); g.ellipse(-30, 0, 14, 22, -.45, 0, 7); g.fillStyle = W; g.fill(); stroke(g, 5.5);
  g.restore();
}

// ---------- голова
function head(g, C, P, R) {
  const F = P.face || {}, turn = P.turn || 0, back = P.back, sh = C.shadow;
  const skin = sh ? C.fill : (C.skin || '#f8f5fd'), skinD = sh ? dark(C.fill, .25) : (C.skinD || '#d4cbeb');
  // волосы сзади головы
  if (C.hair) hairBack(g, C, R, turn);
  const gr = g.createRadialGradient(-R * .25 - turn * R * .2, -R * .35, R * .1, 0, 0, R * 1.04); gr.addColorStop(0, sh ? light(C.fill, .12) : '#ffffff'); gr.addColorStop(.68, skin); gr.addColorStop(1, skinD);
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
  if (!sh) { g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, R * .86, Math.PI * 1.23, Math.PI * 1.42); g.stroke(); }
  stroke(g, LW * 1.15);
  if (!back) face(g, C, F, R, turn);
  if (C.hair) hairFront(g, C, R, turn, back);
  if (C.cap) cap(g, C, R, turn, back);
  if (C.glasses && !back) glasses(g, C, R, turn);
}
function face(g, C, F, R, turn) {
  const sh = C.shadow, ox = turn * R * .45, at = Math.abs(turn);
  const lid = Math.min(1, (C.lid ?? .4) + (F.blink || 0) - (F.wide || 0) * .4 + (F.squint || 0) * .25);
  const lx = (F.lookX || 0) * R * .05, ly = (F.lookY || 0) * R * .04;
  for (const sx of [-1, 1]) {
    const far = turn * sx < 0, k = far ? 1 - at * .55 : 1 - at * .1; if (far && at > .82) continue;
    const ex = ox + sx * R * .34 * (1 - at * .35), ey = -R * .02, w = R * .16 * k, h = R * .24;
    if (F.happy) { g.beginPath(); g.arc(ex, ey + h * .3, w * 1.1, Math.PI * 1.1, Math.PI * 1.9); stroke(g, LW * 1.3); }
    else {
      g.save(); g.beginPath(); g.ellipse(ex, ey, w, h, 0, 0, 7); g.clip();
      const ig = g.createLinearGradient(0, ey - h, 0, ey + h);
      if (sh) { ig.addColorStop(0, '#fffbe8'); ig.addColorStop(1, '#ffe9a0'); } else { ig.addColorStop(0, '#120a34'); ig.addColorStop(1, C.iris || '#4a2a98'); }
      g.fillStyle = ig; g.fillRect(ex - w, ey - h, w * 2, h * 2);
      if (!sh) { g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(ex + lx + w * .25, ey + ly + h * .25, w * .24, h * .15, 0, 0, 7); g.fill(); }
      const lyy = ey - h + lid * h * 2; g.fillStyle = sh ? C.fill : (C.skin || '#f8f5fd'); g.fillRect(ex - w - 3, ey - h - 3, w * 2 + 6, lyy - (ey - h) + 3); g.restore();
      g.beginPath(); g.ellipse(ex, ey, w, h, 0, 0, 7); stroke(g, LW * .7);
      g.beginPath(); g.moveTo(ex - w * 1.35, lyy - 2); g.lineTo(ex + w * 1.35, lyy - 2); stroke(g, LW * 1.9);
    }
    const by = -R * .36 - (F.brow || 0) * 16; g.save(); g.translate(ex, by); g.rotate(sx * ((F.browIn || 0) * .32 - .05)); rr(g, -w * 1.5, -9, w * 3, 18, 9); g.fillStyle = g._ink || INK; g.fill(); g.restore();
  }
  if (!sh) { g.strokeStyle = 'rgba(240,110,150,.75)'; g.lineWidth = 3.5; for (const sx of [-1, 1]) { if (turn * sx < -.5) continue; for (let k = 0; k < 3; k++) { const bx = ox + sx * R * .56 * (1 - at * .3) + k * 7 - 7, by = R * .2; g.beginPath(); g.moveTo(bx - 3, by + 6); g.lineTo(bx + 3, by - 6); g.stroke(); } } }
  const sm = F.smile ?? .3, op = F.open || 0, mx = ox * 1.2, my = R * .4;
  if (op > .12) { g.fillStyle = sh ? '#1a1040' : '#3a1238'; g.beginPath(); g.ellipse(mx, my, R * (.07 + op * .03), R * (.04 + op * .09), 0, 0, 7); g.fill(); stroke(g, 4); if (!sh && op > .4) { g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(mx, my + R * (.02 + op * .05), R * .05, R * .025, 0, 0, 7); g.fill(); } }
  else { g.beginPath(); g.moveTo(mx - R * .11, my - sm * 7); g.quadraticCurveTo(mx, my + sm * 17, mx + R * .11, my - sm * 7); stroke(g, LW * .8); }
  if (F.chew) { const c = Math.sin(F.chew * 14) * .5 + .5; g.beginPath(); g.ellipse(mx, my, R * .08, R * (.015 + c * .05), 0, 0, 7); g.fillStyle = '#3a1238'; g.fill(); stroke(g, 4); }
  if (F.sweat) for (const [x, y, s] of [[R * .48, -R * .5, 1], [R * .64, -R * .25, 1.3]]) { g.beginPath(); g.moveTo(x, y - 18 * s); g.quadraticCurveTo(x + 11 * s, y, x, y + 7 * s); g.quadraticCurveTo(x - 11 * s, y, x, y - 18 * s); g.fillStyle = '#8fd8ff'; g.fill(); stroke(g, 3.5); }
}
function cap(g, C, R, turn, back) { // кепка козырьком назад: купол + ремешок над лбом; козырёк виден сбоку/сзади
  const c = C.cap, sh = C.shadow, col = sh ? light(C.fill, .08) : c;
  g.save(); g.beginPath(); g.arc(0, 0, R, 0, 7); g.clip();
  const cg = g.createLinearGradient(0, -R, 0, -R * .3); cg.addColorStop(0, light(col, .25)); cg.addColorStop(1, col); g.fillStyle = cg;
  g.beginPath(); g.moveTo(-R * 1.1, -R * .4); g.quadraticCurveTo(0, -R * .58, R * 1.1, -R * .4); g.lineTo(R * 1.1, -R * 1.2); g.lineTo(-R * 1.1, -R * 1.2); g.closePath(); g.fill(); g.restore();
  g.beginPath(); g.moveTo(-R * .93, -R * .38); g.quadraticCurveTo(0, -R * .58, R * .93, -R * .38); stroke(g); g.beginPath(); g.arc(0, 0, R, Math.PI * 1.13, Math.PI * 1.87); stroke(g, LW * 1.15);
  g.fillStyle = dark(col, .2); g.beginPath(); g.arc(0, -R * .985, 9, 0, 7); g.fill(); stroke(g, 3.5);
  // козырёк — с противоположной от лица стороны
  const bs = back ? 0 : -Math.sign(turn || 0) * Math.min(1, Math.abs(turn) * 1.6);
  if (back) { g.fillStyle = dark(col, .1); g.beginPath(); g.ellipse(0, -R * .5, R * .5, R * .14, 0, 0, Math.PI); g.fill(); stroke(g); }
  else if (Math.abs(bs) > .05) { g.save(); g.translate(bs * R * .9, -R * .5); g.scale(Math.sign(bs), 1); g.fillStyle = dark(col, .1); g.beginPath(); g.moveTo(-10, -6); g.quadraticCurveTo(R * .55 * Math.abs(bs), -2, R * .5 * Math.abs(bs), 14); g.lineTo(-6, 16); g.closePath(); g.fill(); stroke(g); g.restore(); }
  if (!back) { rr(g, -R * .2 + turn * R * .4, -R * .58, R * .4 * (1 - Math.abs(turn) * .4), 14, 7); g.fillStyle = sh ? dark(C.fill, .1) : '#ffffff'; g.fill(); stroke(g, 3.5); }
}
function glasses(g, C, R, turn) { const ox = turn * R * .45; for (const sx of [-1, 1]) { if (turn * sx < -.8) continue; g.beginPath(); g.arc(ox + sx * R * .34 * (1 - Math.abs(turn) * .35), -R * .02, R * .25, 0, 7); g.fillStyle = 'rgba(200,230,255,.15)'; g.fill(); stroke(g, LW * 1.4, C.glasses); } g.beginPath(); g.moveTo(ox - R * .09, -R * .06); g.quadraticCurveTo(ox, -R * .12, ox + R * .09, -R * .06); stroke(g, LW, C.glasses); }
function hairBack(g, C, R, turn) { const H = C.hair, col = C.shadow ? dark(C.fill, .1) : H.col;
  if (H.style === 'bun' || H.style === 'pony') { g.fillStyle = col; const bx = H.style === 'pony' ? -turn * R * .9 : 0; g.beginPath(); if (H.style === 'bun') g.arc(-turn * R * .3, -R * 1.02, R * .32, 0, 7); else g.ellipse(bx * 1.05, R * .2, R * .2, R * .55, -turn * .4, 0, 7); g.fill(); stroke(g); }
  if (H.style === 'bob') { g.fillStyle = col; g.beginPath(); g.moveTo(-R * 1.12, R * .5); g.lineTo(-R * 1.12, -R * .2); g.arc(0, -R * .1, R * 1.12, Math.PI, 0); g.lineTo(R * 1.12, R * .5); g.closePath(); g.fill(); stroke(g); } }
function hairFront(g, C, R, turn, back) { const H = C.hair, col = C.shadow ? dark(C.fill, .1) : H.col, cd = dark(col, .25);
  g.save(); g.beginPath(); g.arc(0, 0, R, 0, 7); g.clip(); g.fillStyle = col;
  const line = back ? .55 : (H.line ?? -.38); // линия волос (доля R по y)
  g.beginPath(); g.moveTo(-R * 1.1, R * (line + .25)); g.quadraticCurveTo(-R * .6 + turn * R * .3, R * (line - .05), turn * R * .3, R * line);
  g.quadraticCurveTo(R * .6 + turn * R * .3, R * (line - .12), R * 1.1, R * (line + .3)); g.lineTo(R * 1.1, -R * 1.2); g.lineTo(-R * 1.1, -R * 1.2); g.closePath(); g.fill();
  g.strokeStyle = cd; g.lineWidth = 4; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * R * .22 + turn * R * .2, R * (line - .02)); g.quadraticCurveTo(i * R * .26, -R * .75, i * R * .12, -R * 1.02); g.stroke(); }
  g.restore();
  g.beginPath(); g.moveTo(-R * 1.0, R * (line + .26)); g.quadraticCurveTo(-R * .6 + turn * R * .3, R * (line - .05), turn * R * .3, R * line); g.quadraticCurveTo(R * .6 + turn * R * .3, R * (line - .12), R * 1.0, R * (line + .3)); stroke(g, LW * .9);
  g.beginPath(); g.arc(0, 0, R, Math.PI * 1.08, Math.PI * 1.92); stroke(g, LW * 1.15);
  if (H.clip && !back) { g.save(); g.translate(R * .55 + turn * R * .2, R * (line - .02)); g.fillStyle = H.clip; g.beginPath(); g.arc(0, 0, 16, 0, 7); g.fill(); stroke(g, 4); g.restore(); }
}

// ---------- конечности
function limb(g, x, y, a, len, w, col, m) { // отрезок от (x,y) под углом a (0 — вниз), m — горизонтальный знак
  const ex = x + m * Math.sin(a) * len, ey = y + Math.cos(a) * len;
  g.save(); g.translate(x, y); g.rotate(-m * a); g.fillStyle = sgrad(g, -w / 2, w / 2, col); rr(g, -w / 2, -w * .35, w, len + w * .6, w * .48); g.fill(); stroke(g); g.restore(); return [ex, ey];
}
function arm(g, C, P, side, sxp, top) {
  const A = P[side] || [0.12, -.1], at = Math.abs(P.turn || 0), m = (P.mside?.[side]) ?? (at > .55 ? Math.sign(P.turn) : sxp), col = C.sleeve || C.top;
  const [ex, ey] = limb(g, sxp * 0 + A.x0, A.y0, A[0], C.upper, C.armW, col, m);
  const fa = A[0] + A[1]; const [hx, hy] = limb(g, ex, ey, fa, C.fore, C.armW * .96, col, m);
  // манжета в рубчик
  g.save(); g.translate(hx, hy); g.rotate(-m * fa); const cw = C.armW + 6; g.fillStyle = dark(col, .18); rr(g, -cw / 2, -20, cw, 26, 8); g.fill(); stroke(g, 5);
  if (!C.shadow) { g.strokeStyle = dark(col, .38); g.lineWidth = 2.5; for (let x = -cw / 2 + 7; x < cw / 2 - 3; x += 9) { g.beginPath(); g.moveTo(x, -15); g.lineTo(x, 2); g.stroke(); } }
  if (C.watch && side === 'armR' && !C.shadow) { g.fillStyle = '#2a2a3a'; rr(g, -cw / 2 - 2, -46, cw + 4, 22, 7); g.fill(); stroke(g, 4); g.fillStyle = C.watch; rr(g, -18, -56, 36, 42, 9); g.fill(); stroke(g, 5); g.fillStyle = '#16162a'; rr(g, -12, -50, 24, 30, 6); g.fill(); }
  g.translate(0, 34); g.rotate(m * (A[2] || 0)); glove(g, A.open, m < 0, C);
  const it = P[side === 'armR' ? 'holdR' : 'holdL']; if (it) { g.translate(0, 8); g.rotate(m * fa - m * (A[2] || 0)); if (m < 0 && !it.noflip) g.scale(-1, 1); g.rotate(it.r || 0); g.scale(1.35, 1.35); ITEMS[it.k](g, it); }
  g.restore();
}
function leg(g, C, P, side, hx) {
  const a = P[side] || 0, m = P.lside ?? (Math.abs(P.turn || 0) > .55 ? Math.sign(P.turn) : (hx < 0 ? -1 : 1)), lift = P[side + 'Lift'] || 0, L = C.legLen - lift * .6;
  const col = C.pants; const [fx, fy] = limb(g, hx, 0, a, L, C.legW, col, m);
  if (!C.shadow && C.seam) { g.save(); g.translate(hx, 0); g.rotate(-m * a); g.strokeStyle = light(col, .3); g.setLineDash([10, 9]); g.lineWidth = 3; g.beginPath(); g.moveTo(m * (C.legW / 2 - 14) * -1 * (hx < 0 ? 1 : -1), 20); g.lineTo(m * (C.legW / 2 - 14) * -1 * (hx < 0 ? 1 : -1), L - 30); g.stroke(); g.setLineDash([]); g.restore(); }
  // кроссовок
  g.save(); g.translate(fx, fy); g.rotate(-m * a * .5); const sv = Math.abs(P.turn || 0) > .55, sd = Math.sign(P.turn || 1);
  const sw = sv ? 96 : 72; const sx0 = sv ? (sd > 0 ? -30 : -sw + 30) : -sw / 2;
  g.fillStyle = C.shadow ? dark(C.fill, .15) : (C.shoe || '#9a9aae'); rr(g, sx0, -8, sw, 30, 14); g.fill(); stroke(g, 6);
  g.fillStyle = C.shadow ? dark(C.fill, .3) : (C.sole || '#f4f4f8'); rr(g, sx0 - 4, 12, sw + 8, 15, 7); g.fill(); stroke(g, 5); g.restore();
}

// ---------- туловище
function torso(g, C, P) {
  const W = C.bodyW * (1 - Math.abs(P.turn || 0) * .32), T = C.torsoH, col = C.top, back = P.back, turn = P.turn || 0, sh = C.shadow;
  const x0 = -W / 2, x1 = W / 2, y0 = -T, y1 = 0;
  g.fillStyle = sgrad(g, x0, x1, col); g.beginPath(); g.moveTo(x0 + 16, y0); g.lineTo(x1 - 16, y0); g.quadraticCurveTo(x1 + 2, y0 + 4, x1 + 2, y0 + 36); g.lineTo(x1 + 8, y1 + 8); g.lineTo(x0 - 8, y1 + 8); g.lineTo(x0 - 2, y0 + 36); g.quadraticCurveTo(x0 - 2, y0 + 4, x0 + 16, y0); g.closePath(); g.fill(); stroke(g);
  if (C.kind === 'cardigan' && !back) { // кардиган: светлая футболка в вырезе + пуговицы
    g.fillStyle = C.under || '#ffffff'; g.beginPath(); g.moveTo(turn * 30 - 46, y0 + 2); g.lineTo(turn * 30 + 46, y0 + 2); g.lineTo(turn * 30 + 8, y1 + 4); g.lineTo(turn * 30 - 8, y1 + 4); g.closePath(); g.fill(); stroke(g, 5);
    g.fillStyle = dark(col, .25); for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(turn * 30 + 14, y0 + 70 + i * 50, 7, 0, 7); g.fill(); }
    if (C.apron) { g.fillStyle = C.apron; rr(g, turn * 30 - W * .36, y0 + 90, W * .72, T - 80, 16); g.fill(); stroke(g, 6); g.beginPath(); g.moveTo(turn * 30 - W * .3, y0 + 92); g.lineTo(turn * 30 - W * .16, y0 + 10); g.moveTo(turn * 30 + W * .3, y0 + 92); g.lineTo(turn * 30 + W * .16, y0 + 10); stroke(g, 6, C.apron); g.beginPath(); g.moveTo(turn * 30 - W * .3, y0 + 92); g.lineTo(turn * 30 - W * .16, y0 + 10); g.moveTo(turn * 30 + W * .3, y0 + 92); g.lineTo(turn * 30 + W * .16, y0 + 10); stroke(g, 3);
      g.fillStyle = light(C.apron, .3); rr(g, turn * 30 - 40, y0 + 170, 80, 50, 10); g.fill(); stroke(g, 4); }
  }
  // резинка
  g.fillStyle = dark(col, .2); rr(g, x0 - 8, y1 - 30, W + 16, 38, 10); g.fill(); stroke(g, 6);
  if (!sh) { g.strokeStyle = dark(col, .4); g.lineWidth = 2.5; for (let x = x0 + 4; x < x1; x += 13) { g.beginPath(); g.moveTo(x, y1 - 24); g.lineTo(x, y1 + 2); g.stroke(); } }
  if (C.kind === 'cardigan') return;
  const cx = turn * W * .28;
  if (!back) {
    // карман-кенгуру
    if (Math.abs(turn) < .75) { const pw = 1 - Math.abs(turn) * .5; g.fillStyle = sh ? dark(col, .08) : dark(col, .06); g.beginPath(); g.moveTo(cx - 92 * pw, y1 - 34); g.lineTo(cx + 92 * pw, y1 - 34); g.lineTo(cx + 60 * pw, y0 + 150); g.lineTo(cx - 60 * pw, y0 + 150); g.closePath(); g.fill(); stroke(g, 6);
      if (!sh) { g.strokeStyle = light(col, .35); g.setLineDash([11, 9]); g.lineWidth = 3.5; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(cx + sx * 77 * pw, y1 - 44); g.lineTo(cx + sx * 52 * pw, y0 + 162); g.stroke(); } g.setLineDash([]); } }
  }
  // капюшон вокруг шеи
  g.fillStyle = sgrad(g, -W / 2, W / 2, col); g.beginPath(); g.moveTo(-W / 2 + 6, y0 + 30); g.quadraticCurveTo(-W / 2 - 4, y0 - 40, -W * .36, y0 - 70); g.lineTo(W * .36, y0 - 70); g.quadraticCurveTo(W / 2 + 4, y0 - 40, W / 2 - 6, y0 + 30);
  if (back) { g.quadraticCurveTo(W * .2, y0 + 110, 0, y0 + 120); g.quadraticCurveTo(-W * .2, y0 + 110, -W / 2 + 6, y0 + 30); }
  else { g.quadraticCurveTo(cx + 50, y0 + 66, cx, y0 + 78); g.quadraticCurveTo(cx - 50, y0 + 66, -W / 2 + 6, y0 + 30); }
  g.closePath(); g.fill(); stroke(g);
  if (back) { g.beginPath(); g.moveTo(-W * .25, y0 + 10); g.quadraticCurveTo(0, y0 + 100, W * .25, y0 + 10); stroke(g, 5); return; }
  g.beginPath(); g.moveTo(cx - 64, y0 - 12); g.quadraticCurveTo(cx, y0 + 66, cx + 64, y0 - 12); stroke(g, 5.5);
  // шнурки
  for (const sx of [-1, 1]) { if (turn * sx < -.6) continue; const x0s = cx + sx * 30, ys = y0 + 56, sw = Math.sin((P.t || 0) * 2 + sx) * 4;
    g.beginPath(); g.moveTo(x0s, ys); g.bezierCurveTo(x0s + sx * 22 + sw, ys + 36, x0s - sx * 6 + sw, ys + 80, x0s + sx * 8 + sw, ys + 118);
    g.strokeStyle = g._ink || INK; g.lineWidth = 19; g.lineCap = 'round'; g.stroke(); g.strokeStyle = sh ? light(C.fill, .15) : C.cord; g.lineWidth = 11; g.stroke();
    g.save(); g.translate(x0s + sx * 8 + sw, ys + 128); rr(g, -9, -10, 18, 25, 7); g.fillStyle = sh ? light(C.fill, .1) : (C.cordTip || dark(C.cord, .25)); g.fill(); stroke(g, 4); g.restore(); }
}

// ---------- сборка фигуры
export function drawRig(g, C, P) {
  g._ink = C.ink || INK;
  const turn = P.turn || 0, at = Math.abs(turn), back = P.back;
  g.save(); g.translate(P.dx || 0, -(P.bob || 0)); g.rotate(P.lean || 0);
  const hip = C.legW * .52 * (1 - at * .75);
  const legs = [['legL', -hip], ['legR', hip]]; if (turn > 0) legs.reverse();
  for (const [s, x] of legs) leg(g, C, P, s, x);
  const W = C.bodyW * (1 - at * .32), shY = -C.torsoH + 34;
  const sides = { armL: -1, armR: 1 }; const order = []; // дальняя рука за туловищем
  for (const s of ['armL', 'armR']) { const sx = sides[s]; const A = P[s] = P[s] || [.12, -.1]; A.x0 = sx * (W / 2 - 10) * (1 - at * .7) + turn * 10; A.y0 = shY; order.push([s, sx, at > .35 && turn * sx < 0]); }
  if (back) order.forEach(o => o[2] = !o[2] && at > .35 ? false : o[2]);
  for (const [s, sx, far] of order) if (far) arm(g, C, P, s, sx);
  torso(g, C, P);
  g.save(); g.translate((P.headDX || 0) + turn * 8, -C.torsoH - C.headR * .82 + (P.headDY || 0)); g.rotate(P.headTilt || 0); head(g, C, P, C.headR); g.restore();
  for (const [s, sx, far] of order) if (!far) arm(g, C, P, s, sx);
  g.restore();
}

// ---------- персонажи (пропорции и цвета)
const KID = { headR: 150, bodyW: 280, torsoH: 290, legLen: 300, legW: 104, upper: 128, fore: 116, armW: 66 };
const ADULT = { headR: 140, bodyW: 272, torsoH: 340, legLen: 420, legW: 100, upper: 150, fore: 138, armW: 64 };
export const CHARS = {
  hero: { ...KID, top: '#8a4aff', cord: '#e8dcff', pants: '#2c3470', seam: 1, cap: '#ff3a3a', watch: '#2ad0ff', iris: '#4a2a98', shoe: '#8a8aa0' },
  mom: { ...ADULT, kind: 'cardigan', top: '#f0a83a', under: '#fff4e0', apron: '#5ab8a8', pants: '#3a3a6a', hair: { style: 'bun', col: '#b0502a', line: -.55 }, iris: '#2a5a3a', lid: .32, shoe: '#c05a4a' },
};
export function shadowOf(C) { return { ...C, shadow: true, fill: '#5a4aa0', ink: '#251a5c', cord: '#7a6ac0', top: '#5a4aa0', pants: '#4e4090', cap: C.cap ? '#6a58b4' : null, watch: null }; }
