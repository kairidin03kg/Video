// Декорации для лет 1–3: ночная улица у зала, холм с автобусом. Плюс реквизит: фургон, автобус, труба, телефон, рисунок.
(function () {
  const W = 1920, H = 1080, PI = Math.PI;
  const { P, INK } = SetKit, { hash, clamp, lerp, ease } = U;

  // ---------- НОЧНАЯ УЛИЦА ----------
  function street(ctx, v) {
    ctx.fillStyle = P.lin(ctx, 0, 0, 0, 700, [[0, '#070a16'], [1, '#18203a']]); ctx.fillRect(0, 0, W, 700);
    for (let i = 0; i < 60; i++) P.ell(ctx, hash(i, 1) * W, hash(i, 2) * 300, 1.5, 1.5, 'rgba(200,215,255,0.7)');
    // дальние дома
    for (let i = 0; i < 12; i++) { const x = i * 170 - 40, h = 200 + hash(i, 3) * 260; P.rect(ctx, x, 700 - h, 160, h, '#10162a'); for (let k = 0; k < 10; k++) if (hash(i, k, 5) > 0.6) P.rect(ctx, x + 20 + (k % 3) * 45, 700 - h + 30 + Math.floor(k / 3) * 60, 22, 30, 'rgba(255,200,120,0.55)'); }
    // гараж Сэма слева: кирпич, открытые ворота, тёплый свет
    P.rect(ctx, 80, 320, 820, 440, '#3a2a2a', INK, 6);
    for (let r = 0; r < 11; r++) for (let c = 0; c < 14; c++) { ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2; ctx.strokeRect(80 + c * 60 + (r % 2) * 30, 320 + r * 40, 60, 40); }
    P.rect(ctx, 60, 300, 860, 36, '#241a1a', INK, 5);
    ctx.save(); ctx.translate(490, 360); P.rect(ctx, -170, -34, 340, 68, '#5a3a26', INK, 4, 8); ctx.font = '400 40px Bungee'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#e8c58a'; ctx.fillText("SAM'S GYM", 0, 3); ctx.restore();
    ctx.fillStyle = P.lin(ctx, 0, 420, 0, 760, [[0, '#ffcf8a'], [1, '#c77a3a']]); ctx.fillRect(220, 420, 540, 340);
    for (const [x, r] of [[330, 60], [440, 50], [640, 70]]) { P.ell(ctx, x, 690, r, r, '#2a2226', INK, 3); }
    P.rect(ctx, 520, 560, 30, 200, '#3a3038'); P.rect(ctx, 600, 560, 30, 200, '#3a3038');
    for (let i = 0; i < 3; i++) P.rect(ctx, 220, 420 + i * 30, 540, 30, i % 2 ? '#4a4450' : '#3e3944', INK, 3); // поднятые ворота
    P.rect(ctx, 220, 420, 540, 340, null, INK, 5);
    // тротуар и дорога
    P.rect(ctx, 0, 760, W, 60, '#2c2c36'); P.rect(ctx, 0, 760, W, 8, '#4a4a56');
    ctx.fillStyle = P.lin(ctx, 0, 820, 0, H, [[0, '#15161e'], [1, '#0b0b10']]); ctx.fillRect(0, 820, W, H - 820);
    for (let x = -40; x < W; x += 260) P.rect(ctx, x, 960, 140, 12, 'rgba(255,230,160,0.35)');
    // фонари
    for (const x of [1180, 1780]) { P.rect(ctx, x, 250, 16, 520, '#1c1e26', INK, 3); P.rect(ctx, x - 60, 240, 80, 16, '#1c1e26', INK, 3); P.ell(ctx, x - 50, 262, 26, 10, '#ffe2a8'); P.glow(ctx, x - 50, 300, 420, 'rgba(255,190,110,0.8)', 0.5); P.glow(ctx, x - 50, 900, 300, 'rgba(255,190,110,0.6)', 0.35); }
    P.glow(ctx, 490, 640, 600, 'rgba(255,170,90,0.9)', 0.55);
    // мокрый асфальт: отражения
    ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#ffcf8a'; ctx.fillRect(220, 830, 540, 140); ctx.restore();
  }
  // ---------- ХОЛМ (день, город) ----------
  const slope = 0.16, roadY = (x) => 900 - (x - 960) * -slope; // дорога поднимается влево
  function hill(ctx) {
    ctx.fillStyle = P.lin(ctx, 0, 0, 0, 800, [[0, '#4f7fc0'], [0.7, '#9fc3e8'], [1, '#f1d7a8']]); ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) { const x = hash(i, 1) * W, y = 80 + hash(i, 2) * 220; P.ell(ctx, x, y, 140 + hash(i, 3) * 160, 40, 'rgba(255,255,255,0.75)'); P.ell(ctx, x + 60, y - 20, 90, 40, 'rgba(255,255,255,0.75)'); }
    for (let i = 0; i < 16; i++) { // дома на склоне
      const x = i * 130 - 60, base = roadY(x) - 40, h = 220 + hash(i, 4) * 280, col = ['#c9906a', '#a9b7c9', '#d9b48a', '#8fa3b8', '#c7a3a3'][i % 5];
      P.rect(ctx, x, base - h, 124, h + 60, col, INK, 4);
      for (let k = 0; k < 8; k++) P.rect(ctx, x + 16 + (k % 2) * 52, base - h + 26 + Math.floor(k / 2) * 62, 36, 40, '#3e5a7a', INK, 2);
    }
    P.poly(ctx, [[-50, roadY(-50) - 30], [W + 50, roadY(W + 50) - 30], [W + 50, H], [-50, H]], '#4a4a52'); // дорога
    P.poly(ctx, [[-50, roadY(-50) - 40], [W + 50, roadY(W + 50) - 40], [W + 50, roadY(W + 50) - 26], [-50, roadY(-50) - 26]], '#8a8a92');
    ctx.strokeStyle = '#f2f2f2'; ctx.lineWidth = 8; ctx.setLineDash([80, 60]); ctx.beginPath(); ctx.moveTo(-50, roadY(-50) + 80); ctx.lineTo(W + 50, roadY(W + 50) + 80); ctx.stroke(); ctx.setLineDash([]);
    P.glow(ctx, 1500, 300, 900, 'rgba(255,220,160,0.6)', 0.4);
  }
  SetKit.register('street', { draw: street, key: [490, 560], floor: 940, grade: { cool: '#4a5888', warm: 'rgba(255,170,95,0.5)' } });
  SetKit.register('hill', { draw: hill, key: [1500, 300], floor: 900, grade: { cool: '#9aa6c8', warm: 'rgba(255,200,140,0.4)', vig: 0.35 } });
  SetKit.roadY = roadY; SetKit.slope = slope;

  // ---------- реквизит ----------
  // фургон, вид сбоку, нос влево. x — центр, y — земля. o.lift: поднят (колёса крутятся в воздухе)
  Props.van = (ctx, x, y, w, o = {}) => {
    const h = w * 0.42, L = x - w / 2, top = y - h - w * 0.06;
    ctx.save(); if (o.rot) { ctx.translate(x, y - h / 2); ctx.rotate(o.rot); ctx.translate(-x, -(y - h / 2)); }
    const col = o.color || '#d8dadf', sh = o.shade || '#a7abb4';
    P.rect(ctx, L + w * 0.18, top, w * 0.82, h, col, INK, 6, 16); // кузов
    P.poly(ctx, [[L + w * 0.2, top + 10], [L + w * 0.06, top + h * 0.38], [L, top + h * 0.45], [L, top + h], [L + w * 0.22, top + h]], col, INK, 6); // кабина
    P.poly(ctx, [[L + w * 0.19, top + 24], [L + w * 0.08, top + h * 0.38], [L + w * 0.19, top + h * 0.38]], '#2a3a55', INK, 4); // лобовое
    P.rect(ctx, L + w * 0.22, top + 24, w * 0.14, h * 0.32, '#2a3a55', INK, 4, 6); // боковое окно
    if (o.faces) for (let i = 0; i < 2; i++) { const fx = L + w * (0.12 + i * 0.17), fy = top + h * 0.22; ctx.save(); ctx.beginPath(); ctx.rect(L + w * 0.06, top + 22, w * 0.3, h * 0.3); ctx.clip(); Toon.head(ctx, fx, fy, 0.42, { who: 'thief', expr: o.faces, flip: true }); ctx.restore(); }
    P.rect(ctx, L + w * 0.2, top + h * 0.62, w * 0.8, h * 0.08, sh); // полоса
    P.rect(ctx, x + w * 0.46, y - h * 0.3, w * 0.06, h * 0.12, '#3a3a40', INK, 4, 4); // бампер
    P.rect(ctx, L - 6, y - h * 0.3, w * 0.05, h * 0.1, '#3a3a40', INK, 4, 4);
    P.ell(ctx, L + w * 0.03, top + h * 0.6, 10, 8, '#ffe9a8');
    if (o.open) { P.rect(ctx, x + w * 0.38, top + 8, w * 0.11, h - 16, '#2a2228', INK, 4); P.rect(ctx, x + w * 0.49, top, w * 0.1, h, col, INK, 5, 8); }
    for (const wx of [L + w * 0.2, x + w * 0.3]) { // колёса
      P.ell(ctx, wx, y - w * 0.07, w * 0.085, w * 0.085, '#16161a', INK, 5);
      P.ell(ctx, wx, y - w * 0.07, w * 0.04, w * 0.04, '#9a9ea8', INK, 3);
      const sp = (o.spin || 0); ctx.strokeStyle = INK; ctx.lineWidth = 4; for (let k = 0; k < 3; k++) { const a = sp + k * 2.1; ctx.beginPath(); ctx.moveTo(wx, y - w * 0.07); ctx.lineTo(wx + Math.cos(a) * w * 0.04, y - w * 0.07 + Math.sin(a) * w * 0.04); ctx.stroke(); }
    }
    ctx.restore();
  };
  // автобус, нос влево
  Props.bus = (ctx, x, y, w, o = {}) => {
    const h = w * 0.27, L = x - w / 2, top = y - h - w * 0.04;
    ctx.save(); if (o.rot) { ctx.translate(x, y); ctx.rotate(o.rot); ctx.translate(-x, -y); }
    P.rect(ctx, L, top, w, h, '#e8b83a', INK, 6, 18); P.rect(ctx, L, top + h * 0.72, w, h * 0.12, '#c78a1a');
    for (let i = 0; i < 7; i++) P.rect(ctx, L + w * 0.1 + i * w * 0.12, top + h * 0.14, w * 0.1, h * 0.36, '#2a3a55', INK, 4, 6);
    P.rect(ctx, L + 6, top + h * 0.12, w * 0.07, h * 0.5, '#2a3a55', INK, 4, 6);
    G.text(ctx, 'OUT OF SERVICE', L + w * 0.5, top + h * 0.64, { size: h * 0.12, align: 'center', baseline: 'middle', color: '#3a2a10', fam: 'Arial Black, Arial', weight: 900, boil: 0 });
    for (const wx of [L + w * 0.16, L + w * 0.82]) { P.ell(ctx, wx, y - w * 0.04, w * 0.05, w * 0.05, '#16161a', INK, 5); P.ell(ctx, wx, y - w * 0.04, w * 0.022, w * 0.022, '#9a9ea8', INK, 3); }
    if (o.smoke) for (let i = 0; i < 4; i++) P.ell(ctx, L + w * 0.3 + i * 30, top - 10 - i * 26, 24 + i * 8, 18 + i * 6, 'rgba(60,60,70,0.35)');
    ctx.restore();
  };
  // труба в кулаке (единицы рига), bend 0..1 — согнута вокруг руки
  Props.pipe = (o = {}) => (ctx, J) => {
    const w = o.side < 0 ? J.wristL : J.wristR, len = o.len || 320;
    ctx.save(); ctx.translate(w[0], w[1]); ctx.rotate(o.ang || 0);
    ctx.strokeStyle = INK; ctx.lineWidth = 22; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -len); ctx.stroke(); ctx.strokeStyle = '#8a929e'; ctx.lineWidth = 14; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(-3, -len); ctx.stroke();
    ctx.restore();
  };
  // большой телефон (вставка)
  Props.phone = (ctx, x, y, s, screen, o = {}) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
    P.rect(ctx, -230, -420, 460, 840, '#16161c', INK, 8, 56);
    ctx.save(); ctx.beginPath(); ctx.roundRect(-206, -390, 412, 780, 36); ctx.clip(); ctx.fillStyle = '#0d0f18'; ctx.fillRect(-206, -390, 412, 780); screen(ctx); ctx.restore();
    if (o.crack) { ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3; const c = o.crack; for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2 + hash(i, 4) * 0.3; let px = o.cx || 40, py = o.cy || 120; ctx.beginPath(); ctx.moveTo(px, py); for (let k = 1; k <= 5; k++) { const d = 90 * k * c; px = (o.cx || 40) + Math.cos(a + (hash(i, k) - 0.5) * 0.5) * d; py = (o.cy || 120) + Math.sin(a + (hash(i, k) - 0.5) * 0.5) * d; ctx.lineTo(px, py); } ctx.stroke(); } }
    P.rect(ctx, -60, -404, 120, 22, '#000', null, 0, 11);
    ctx.restore();
  };
  // рисунок Мины: Рекс держит солнце
  Props.drawing = (ctx, x, y, s, rot = -0.04) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(rot);
    P.rect(ctx, -400, -300, 800, 600, '#fbf6e8', INK, 6, 6);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const cray = (pts, col, w = 10) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); };
    ctx.fillStyle = '#ffcc33'; ctx.beginPath(); ctx.arc(0, -150, 90, 0, PI * 2); ctx.fill(); cray([[0, -150]], '#ffcc33');
    for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; cray([[Math.cos(a) * 110, -150 + Math.sin(a) * 110], [Math.cos(a) * 150, -150 + Math.sin(a) * 150]], '#ff9f1a', 9); }
    cray([[-14, -170], [-10, -160]], '#5a3a10', 8); cray([[18, -170], [22, -160]], '#5a3a10', 8); cray([[-20, -125], [0, -112], [22, -125]], '#5a3a10', 7);
    ctx.fillStyle = '#f2b48c'; ctx.beginPath(); ctx.arc(0, 20, 44, 0, PI * 2); ctx.fill(); cray([[-10, 0], [6, -40], [20, -6]], '#141012', 9);
    cray([[-14, 14], [-14, 16]], '#141012', 10); cray([[14, 14], [14, 16]], '#141012', 10);
    ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.moveTo(-50, 64); ctx.lineTo(50, 64); ctx.lineTo(60, 170); ctx.lineTo(-60, 170); ctx.closePath(); ctx.fill();
    cray([[-48, 72], [-90, -10], [-70, -60]], '#f2b48c', 16); cray([[48, 72], [90, -10], [70, -60]], '#f2b48c', 16);
    cray([[-30, 170], [-36, 250]], '#f2b48c', 16); cray([[30, 170], [36, 250]], '#f2b48c', 16);
    cray([[-500, 262], [500, 262]], '#5fae4a', 22);
    G.text(ctx, 'REX', -250, 150, { size: 90, fam: 'Gochi Hand', weight: 400, color: '#3a6ad6', boil: 0 });
    G.text(ctx, 'my hero!', 200, 190, { size: 64, fam: 'Gochi Hand', weight: 400, color: '#d63a6a', boil: 0, align: 'center' });
    G.heart(ctx, 290, -220, 0.9, { seed: 2 }); G.heart(ctx, -300, -210, 0.7, { seed: 3 });
    G.text(ctx, '- Mina', 250, 260, { size: 44, fam: 'Gochi Hand', weight: 400, color: '#555', boil: 0, align: 'center' });
    ctx.restore();
  };
})();
