// Рисованный 2D-персонаж («вырезка»): каждая часть — отдельный рисунок со своим контуром
// (голова, капюшон, туловище, рукава, перчатки, штанины, кроссовки), как у рисованных героев на 3D-фоне.
// drawPart(name, opts) рисует одну часть на свой канвас; drawFront(g, opts) собирает фигуру спереди.

const LINE = '#221a5e';
export const LW = 7;

function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath(); }
function shade(g, x0, x1, base, dark, light) { const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, dark); gr.addColorStop(.22, base); gr.addColorStop(.55, light || base); gr.addColorStop(.8, base); gr.addColorStop(1, dark); return gr; }
function ink(g, w = LW) { g.strokeStyle = LINE; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
function mix(a, b, t) { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }

// ---------- голова-шар с лицом ----------
export function head(g, cx, cy, R, o, F = {}) {
  const gr = g.createRadialGradient(cx - R * .25, cy - R * .3, R * .1, cx, cy, R * 1.05); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.7, o.skin || '#f7f3fb'); gr.addColorStop(1, o.skinD || '#d9d0ec');
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); ink(g, LW * 1.1);
  // блик-отсвет сверху
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, R * .86, Math.PI * 1.25, Math.PI * 1.4); g.stroke();
  const lid = Math.min(1, (o.lid ?? .42) + (F.blink || 0) - (F.wide || 0) * .35), lx = (F.lookX || 0) * 10;
  for (const sx of [-1, 1]) { const ex = cx + sx * R * .36, ey = cy - R * .02, w = R * .17, h = R * .25;
    g.save(); g.beginPath(); g.ellipse(ex, ey, w, h, 0, 0, 7); g.clip();
    const ig = g.createLinearGradient(0, ey - h, 0, ey + h); ig.addColorStop(0, '#120a34'); ig.addColorStop(1, o.iris || '#4a2a98'); g.fillStyle = ig; g.fillRect(ex - w, ey - h, w * 2, h * 2);
    g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(ex + lx + sx * w * .3, ey + h * .25, w * .22, h * .16, 0, 0, 7); g.fill();
    const ly = ey - h + lid * h * 2; g.fillStyle = o.skin || '#f7f3fb'; g.fillRect(ex - w - 2, ey - h - 2, w * 2 + 4, ly - (ey - h) + 2); g.restore();
    g.beginPath(); g.ellipse(ex, ey, w, h, 0, 0, 7); ink(g, LW * .7);
    g.beginPath(); g.moveTo(ex - w * 1.35, ly - 2); g.lineTo(ex + w * 1.35, ly - 2); ink(g, LW * 1.9); // тяжёлое верхнее веко
    // бровь
    const by = cy - R * .36 - (F.brow || 0) * 14; g.save(); g.translate(ex, by); g.rotate(sx * ((F.browIn || 0) * .3 - .06)); rr(g, -w * 1.5, -9, w * 3, 18, 9); g.fillStyle = LINE; g.fill(); g.restore(); }
  // румянец-штрихи
  g.strokeStyle = 'rgba(240,110,150,.7)'; g.lineWidth = 3; for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const bx = cx + sx * R * .58 + k * 7 - 7, by = cy + R * .18; g.beginPath(); g.moveTo(bx - 3, by + 6); g.lineTo(bx + 3, by - 6); g.stroke(); }
  // рот
  const sm = F.smile ?? .35, op = F.open || 0, my = cy + R * .38;
  if (op > .15) { g.fillStyle = '#2a1238'; g.beginPath(); g.ellipse(cx, my, R * .07, R * .05 + op * R * .07, 0, 0, 7); g.fill(); }
  else { g.beginPath(); g.moveTo(cx - R * .12, my - sm * 6); g.quadraticCurveTo(cx, my + sm * 16, cx + R * .12, my - sm * 6); ink(g, LW * .8); }
  if (F.sweat) { for (const [x, y, s] of [[cx + R * .45, cy - R * .55, 1], [cx + R * .62, cy - R * .3, 1.25]]) { g.beginPath(); g.moveTo(x, y - 18 * s); g.quadraticCurveTo(x + 11 * s, y, x, y + 7 * s); g.quadraticCurveTo(x - 11 * s, y, x, y - 18 * s); g.fillStyle = '#8fd8ff'; g.fill(); ink(g, 3); } }
  // аксессуары головы
  if (o.cap) { g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip(); const cg = g.createLinearGradient(0, cy - R, 0, cy - R * .25); cg.addColorStop(0, mix(o.cap, '#ffffff', .25)); cg.addColorStop(1, o.cap); g.fillStyle = cg;
    g.beginPath(); g.moveTo(cx - R * 1.1, cy - R * .42); g.quadraticCurveTo(cx, cy - R * .56, cx + R * 1.1, cy - R * .42); g.lineTo(cx + R, cy - R * 1.2); g.lineTo(cx - R, cy - R * 1.2); g.closePath(); g.fill(); g.restore();
    g.beginPath(); g.moveTo(cx - R * .93, cy - R * .4); g.quadraticCurveTo(cx, cy - R * .56, cx + R * .93, cy - R * .4); ink(g); g.beginPath(); g.arc(cx, cy, R, Math.PI * 1.13, Math.PI * 1.87); ink(g, LW * 1.1);
    g.fillStyle = mix(o.cap, '#000000', .25); g.beginPath(); g.arc(cx, cy - R * .98, 9, 0, 7); g.fill(); ink(g, 3);
    rr(g, cx - R * .2, cy - R * .56, R * .4, 14, 7); g.fillStyle = '#ffffff'; g.fill(); ink(g, 3); } // ремешок сзади виден над лбом
  if (o.glasses) { for (const sx of [-1, 1]) { g.beginPath(); g.arc(cx + sx * R * .36, cy - R * .02, R * .27, 0, 7); g.fillStyle = 'rgba(200,230,255,.18)'; g.fill(); ink(g, LW * 1.3); } g.beginPath(); g.moveTo(cx - R * .1, cy - R * .06); g.quadraticCurveTo(cx, cy - R * .12, cx + R * .1, cy - R * .06); ink(g, LW); }
  if (o.bandana) { g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip(); g.fillStyle = shade(g, cx - R, cx + R, o.bandana, mix(o.bandana, '#000000', .3), mix(o.bandana, '#ffffff', .25));
    g.beginPath(); g.moveTo(cx - R * 1.1, cy - R * .5); g.quadraticCurveTo(cx, cy - R * .66, cx + R * 1.1, cy - R * .5); g.lineTo(cx + R * 1.1, cy - R * .78); g.quadraticCurveTo(cx, cy - R * .95, cx - R * 1.1, cy - R * .78); g.closePath(); g.fill(); ink(g, LW * .9);
    g.fillStyle = 'rgba(255,255,255,.85)'; for (let k = -3; k <= 3; k++) { g.beginPath(); g.arc(cx + k * R * .26, cy - R * .68 + Math.abs(k) * 3, 4, 0, 7); g.fill(); } g.restore();
    g.beginPath(); g.arc(cx, cy, R, 0, 7); ink(g, LW * 1.1);
    g.fillStyle = o.bandana; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(cx + R * .9, cy - R * .62); g.quadraticCurveTo(cx + R * 1.15, cy - R * (.55 + sx * .12), cx + R * 1.28, cy - R * (.62 - sx * .22)); g.lineTo(cx + R * 1.12, cy - R * (.5 - sx * .06)); g.closePath(); g.fill(); ink(g, LW * .8); } }
}

// ---------- перчатка-кулак ----------
export function glove(g, cx, cy, s, flip) {
  g.save(); g.translate(cx, cy); g.scale(flip ? -s : s, s);
  const gr = g.createLinearGradient(-40, 0, 40, 0); gr.addColorStop(0, '#d8d0ea'); gr.addColorStop(.4, '#ffffff'); gr.addColorStop(1, '#cfc6e4');
  g.fillStyle = gr; rr(g, -38, -30, 76, 74, 30); g.fill(); ink(g, LW / s);
  for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-26 + i * 18, 8); g.quadraticCurveTo(-20 + i * 18, 40, -14 + i * 18, 40); ink(g, LW * .6 / s); } // костяшки
  g.beginPath(); g.ellipse(-30, 2, 16, 24, -.4, 0, 7); g.fillStyle = '#ffffff'; g.fill(); ink(g, LW * .8 / s);                 // большой палец
  g.restore();
}

// ---------- фигура спереди: отдельные части, каждая со своим контуром ----------
export function drawFront(g, X, Y, o, F = {}) {
  const H = o.hood, HD = mix(H, '#000030', .32), HL = mix(H, '#ffffff', .2), P = o.pants, PD = mix(P, '#000000', .35), PL = mix(P, '#ffffff', .12);
  const cx = X, top = Y; const R = 165;
  const hy = top + R; // центр головы
  // штанины (сзади всего)
  for (const sx of [-1, 1]) { const x0 = cx + (sx < 0 ? -112 : 2), w = 110; g.fillStyle = shade(g, x0, x0 + w, P, PD, PL); rr(g, x0, hy + 400, w, 300, 10); g.fill(); ink(g);
    if (o.stripes) { g.fillStyle = o.stripes; g.fillRect(x0 + (sx < 0 ? 10 : w - 26), hy + 405, 8, 290); g.fillRect(x0 + (sx < 0 ? 24 : w - 40), hy + 405, 8, 290); }
    else { g.strokeStyle = mix(P, '#ffffff', .3); g.setLineDash([10, 9]); g.lineWidth = 3; g.beginPath(); g.moveTo(x0 + (sx < 0 ? 16 : w - 16), hy + 420); g.lineTo(x0 + (sx < 0 ? 16 : w - 16), hy + 690); g.stroke(); g.setLineDash([]); }
    // кроссовок выглядывает
    g.fillStyle = '#9a9aac'; rr(g, x0 + 18, hy + 690, 74, 30, 14); g.fill(); ink(g); g.fillStyle = '#f2f2f6'; rr(g, x0 + 14, hy + 708, 82, 16, 8); g.fill(); ink(g, LW * .8); }
  // туловище-худи
  const tx0 = cx - 150, tx1 = cx + 150, ty0 = hy + 120, ty1 = hy + 420;
  g.fillStyle = shade(g, tx0, tx1, H, HD, HL); g.beginPath(); g.moveTo(tx0 + 10, ty0); g.lineTo(tx1 - 10, ty0); g.quadraticCurveTo(tx1 + 4, ty0 + 6, tx1 + 4, ty0 + 40); g.lineTo(tx1 + 8, ty1 - 30); g.lineTo(tx0 - 8, ty1 - 30); g.lineTo(tx0 - 4, ty0 + 40); g.quadraticCurveTo(tx0 - 4, ty0 + 6, tx0 + 10, ty0); g.closePath(); g.fill(); ink(g);
  // резинка низа в рубчик
  g.fillStyle = HD; rr(g, tx0 - 8, ty1 - 34, 316, 38, 10); g.fill(); ink(g); g.strokeStyle = mix(HD, '#000000', .25); g.lineWidth = 2.5; for (let x = tx0 + 4; x < tx1; x += 14) { g.beginPath(); g.moveTo(x, ty1 - 28); g.lineTo(x, ty1 - 2); g.stroke(); }
  // карман-кенгуру
  g.fillStyle = mix(H, '#000030', .1); g.beginPath(); g.moveTo(cx - 95, ty1 - 40); g.lineTo(cx + 95, ty1 - 40); g.lineTo(cx + 62, ty0 + 150); g.lineTo(cx - 62, ty0 + 150); g.closePath(); g.fill(); ink(g);
  g.strokeStyle = HL; g.setLineDash([12, 10]); g.lineWidth = 3.5; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(cx + sx * 80, ty1 - 50); g.lineTo(cx + sx * 54, ty0 + 162); g.stroke(); } g.setLineDash([]);
  // капюшон вокруг шеи (за головой и спереди)
  g.fillStyle = shade(g, cx - 140, cx + 140, H, HD, HL); g.beginPath(); g.moveTo(cx - 150, ty0 + 30); g.quadraticCurveTo(cx - 160, hy + 60, cx - 110, hy + 20); g.lineTo(cx + 110, hy + 20); g.quadraticCurveTo(cx + 160, hy + 60, cx + 150, ty0 + 30);
  g.quadraticCurveTo(cx + 60, ty0 + 70, cx, ty0 + 85); g.quadraticCurveTo(cx - 60, ty0 + 70, cx - 150, ty0 + 30); g.closePath(); g.fill(); ink(g);
  g.beginPath(); g.moveTo(cx - 70, hy + 140); g.quadraticCurveTo(cx, ty0 + 75, cx + 70, hy + 140); ink(g, LW * .8); // складка горловины
  // шнурки с наконечниками
  for (const sx of [-1, 1]) { const x0 = cx + sx * 34, y0 = ty0 + 62; g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0 + sx * 26, y0 + 40, x0 - sx * 6, y0 + 90, x0 + sx * 8, y0 + 130);
    g.strokeStyle = LINE; g.lineWidth = 20; g.lineCap = 'round'; g.stroke(); g.strokeStyle = o.cord; g.lineWidth = 12; g.stroke();
    g.save(); g.translate(x0 + sx * 8, y0 + 140); rr(g, -9, -10, 18, 26, 7); g.fillStyle = o.cordTip || mix(o.cord, '#000000', .2); g.fill(); ink(g, 4); g.restore(); }
  // голова
  head(g, cx, hy, R, o, F);
  // рукава — отдельные части поверх туловища
  for (const sx of [-1, 1]) { const ax = cx + sx * 158, w = 76, a0 = ty0 + 22, a1 = ty1 - 26;
    g.save(); g.translate(ax, a0); g.rotate(-sx * .06); g.translate(-ax, -a0);
    g.fillStyle = shade(g, ax - w / 2, ax + w / 2, H, HD, HL); rr(g, ax - w / 2, a0, w, a1 - a0, 30); g.fill(); ink(g);
    if (o.stripes) { g.fillStyle = o.stripes; g.fillRect(ax + sx * 12 - 4, a0 + 30, 8, a1 - a0 - 70); g.fillRect(ax + sx * 24 - 4, a0 + 30, 8, a1 - a0 - 70); }
    g.fillStyle = HD; rr(g, ax - w / 2 - 3, a1 - 34, w + 6, 40, 10); g.fill(); ink(g); g.strokeStyle = mix(HD, '#000000', .25); g.lineWidth = 2.5; for (let x = ax - w / 2 + 6; x < ax + w / 2; x += 11) { g.beginPath(); g.moveTo(x, a1 - 28); g.lineTo(x, a1); g.stroke(); }
    glove(g, ax, a1 + 44, 1, sx < 0);
    if (o.watch && sx > 0) { g.fillStyle = '#2a2a3a'; rr(g, ax - w / 2 - 4, a1 - 70, w + 8, 26, 8); g.fill(); ink(g, 4); g.fillStyle = o.watch; rr(g, ax + 10, a1 - 92, 52, 62, 12); g.fill(); ink(g); g.fillStyle = '#16162a'; rr(g, ax + 18, a1 - 84, 36, 46, 8); g.fill();
      g.fillStyle = o.watch; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText(o.watchTxt || '7', ax + 36, a1 - 54); }
    g.restore(); }
}
