// Декорации: статичный слой рисуется один раз в offscreen (×1.5, с лёгким размытием — глубина резкости),
// живой слой (свет, частицы, предметы на переднем плане) — каждый кадр. Мир = 1920×1080.
(function () {
  const W = 1920, H = 1080, K = 1.5;
  const { hash, clamp, lerp } = U;
  const P = {}; // painter helpers
  P.lin = (ctx, x0, y0, x1, y1, stops) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  P.rad = (ctx, x, y, r0, r1, stops) => { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  P.glow = (ctx, x, y, r, col, a = 1, op = 'lighter') => {
    ctx.save(); ctx.globalCompositeOperation = op; ctx.globalAlpha = a;
    ctx.fillStyle = P.rad(ctx, x, y, 0, r, [[0, col], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
  };
  P.poly = (ctx, pts, fill, stroke, lw = 3) => {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
  };
  P.rect = (ctx, x, y, w, h, fill, stroke, lw = 3, r = 0) => {
    ctx.beginPath(); if (r) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  };
  P.ell = (ctx, x, y, rx, ry, fill, stroke, lw = 3) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } };
  P.ridge = (ctx, y0, amp, step, seed, fill, x0 = -50, x1 = W + 50, bottom = H) => { // зубчатый силуэт гор
    ctx.beginPath(); ctx.moveTo(x0, bottom);
    for (let x = x0; x <= x1; x += step) { const h = (hash(seed, Math.round(x / step)) * 0.7 + 0.3 * Math.sin(x * 0.004 + seed)) * amp; ctx.lineTo(x, y0 - h); }
    ctx.lineTo(x1, bottom); ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  };
  const INK = '#14101a';

  // ---------- СПОРТЗАЛ СЭМА (гараж) ----------
  function plate(ctx, x, y, r, col = '#1d1f25') {
    P.ell(ctx, x, y, r, r, col, INK, 4);
    P.ell(ctx, x, y, r * 0.78, r * 0.78, null, 'rgba(255,255,255,0.08)', 3);
    P.ell(ctx, x - r * 0.15, y - r * 0.15, r * 0.6, r * 0.6, null, 'rgba(255,210,160,0.08)', r * 0.25);
    P.ell(ctx, x, y, r * 0.16, r * 0.16, '#9a9ea8', INK, 3);
  }
  function gym(ctx, v) {
    const dark = v === 'dark';
    ctx.fillStyle = P.lin(ctx, 0, 0, 0, 860, [[0, dark ? '#0d111b' : '#141a27'], [1, dark ? '#1a2131' : '#283044']]); ctx.fillRect(0, 0, W, 860);
    for (let r = 0; r < 11; r++) for (let c = -1; c < 13; c++) { // шлакоблоки
      const x = c * 170 + (r % 2) * 85, y = 40 + r * 76;
      ctx.fillStyle = `rgba(${hash(r, c) > 0.5 ? '255,255,255' : '0,0,0'},${0.015 + hash(c, r, 3) * 0.03})`; ctx.fillRect(x + 3, y + 3, 164, 70);
      ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3; ctx.strokeRect(x + 1.5, y + 1.5, 167, 73);
    }
    P.rect(ctx, 0, 0, W, 44, '#0b0d13'); // балка
    // вывеска
    ctx.save(); ctx.translate(960, 150); ctx.rotate(-0.012);
    P.rect(ctx, -250, -52, 500, 104, '#5a3a26', INK, 5, 10); P.rect(ctx, -236, -40, 472, 80, null, 'rgba(255,220,170,0.12)', 3, 6);
    ctx.font = '400 58px Bungee'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#e8c58a'; ctx.fillText("SAM'S GYM", 0, 4); ctx.restore();
    // плакат и мел
    ctx.save(); ctx.translate(700, 380); ctx.rotate(0.03); P.rect(ctx, -90, -120, 180, 240, '#7a2f2f', INK, 4); ctx.font = '400 34px Bungee'; ctx.fillStyle = '#f1dcc0'; ctx.textAlign = 'center'; ctx.fillText('NO', 0, -40); ctx.fillText('PAIN', 0, 4); ctx.font = '400 22px Bungee'; ctx.fillText('NO GAIN', 0, 60); ctx.restore();
    // стойка для приседа (слева)
    for (const x of [230, 470]) { P.rect(ctx, x, 250, 34, 610, '#2c313b', INK, 4); P.rect(ctx, x + 5, 260, 7, 590, 'rgba(255,255,255,0.08)'); for (let y = 320; y < 820; y += 40) P.ell(ctx, x + 17, y, 5, 5, '#15171c'); }
    P.rect(ctx, 220, 240, 294, 30, '#2c313b', INK, 4);
    P.rect(ctx, 150, 860 - 120, 440, 26, '#3a2f2a', INK, 4); // скамья
    P.rect(ctx, 170, 760, 24, 100, '#22252c', INK, 3); P.rect(ctx, 546, 760, 24, 100, '#22252c', INK, 3);
    // блины на стене
    [[1150, 430, 92], [1330, 430, 80], [1150, 640, 70], [1300, 650, 62], [1420, 620, 50]].forEach(([x, y, r]) => { P.rect(ctx, x - 6, y - 8, 30, 14, '#444a55'); plate(ctx, x, y, r); });
    // гантели внизу
    P.rect(ctx, 960 - 340, 790, 680, 22, '#2a2e36', INK, 3);
    for (let i = 0; i < 6; i++) { const x = 650 + i * 110; P.rect(ctx, x, 760, 70, 14, '#5a5e66'); P.rect(ctx, x - 8, 748, 22, 38, '#1c1e24', INK, 3, 5); P.rect(ctx, x + 56, 748, 22, 38, '#1c1e24', INK, 3, 5); }
    // гаражные ворота справа, приоткрыты: снаружи холодный рассвет
    const dx = 1500, dw = 420;
    ctx.fillStyle = P.lin(ctx, 0, 430, 0, 860, [[0, dark ? '#4d6a96' : '#6f8fb8'], [1, dark ? '#24324c' : '#3b5172']]); ctx.fillRect(dx, 430, dw, 430);
    P.ridge(ctx, 760, 50, 40, 9, dark ? '#1b2436' : '#2d3b55', dx, dx + dw, 860); // силуэты снаружи
    for (let i = 0; i < 5; i++) { P.rect(ctx, dx, 60 + i * 74, dw, 74, i % 2 ? '#3a404c' : '#343a46', INK, 4); P.rect(ctx, dx + 10, 70 + i * 74, dw - 20, 8, 'rgba(255,255,255,0.05)'); }
    P.rect(ctx, dx - 22, 40, 22, 820, '#20242c', INK, 4); P.rect(ctx, dx + dw, 40, 22, 820, '#20242c', INK, 4);
    // пол
    ctx.fillStyle = P.lin(ctx, 0, 860, 0, H, [[0, '#1d1f26'], [1, '#101116']]); ctx.fillRect(0, 860, W, H - 860);
    ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) { const y = 860 + Math.pow(i / 6, 1.6) * 230; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    for (let i = -10; i <= 10; i++) { ctx.beginPath(); ctx.moveTo(960 + i * 120, 860); ctx.lineTo(960 + i * 300, H); ctx.stroke(); }
    P.rect(ctx, 0, 852, W, 10, '#0c0d11');
    // холодный свет из ворот на полу
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = dark ? 0.22 : 0.16;
    P.poly(ctx, [[dx, 862], [dx + dw, 862], [dx + dw - 100, H], [dx - 650, H]], P.lin(ctx, 1700, 862, 1300, H, [[0, '#8fb4ff'], [1, 'rgba(0,0,0,0)']])); ctx.restore();
    // тёплый пул лампы на стене и полу
    P.glow(ctx, 900, 230, 700, 'rgba(255,170,90,0.55)', dark ? 0.5 : 0.75);
    P.glow(ctx, 900, 930, 520, 'rgba(255,160,80,0.4)', dark ? 0.45 : 0.7);
    P.glow(ctx, 1710, 700, 460, 'rgba(120,160,255,0.5)', dark ? 0.6 : 0.4);
  }
  function gymLive(ctx, t, v) { // лампа на проводе, качается
    const a = Math.sin(t * 0.9) * 0.03, x = 900 + Math.sin(a) * 200, y = 44 + Math.cos(a) * 170;
    ctx.strokeStyle = '#0a0a0c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(900, 44); ctx.lineTo(x, y); ctx.stroke();
    P.rect(ctx, x - 12, y - 4, 24, 20, '#2a2a2e', INK, 3);
    P.glow(ctx, x, y + 30, 140, 'rgba(255,214,150,1)', 0.9);
    P.ell(ctx, x, y + 32, 18, 22, '#fff2cf', 'rgba(60,40,20,0.6)', 2);
  }

  // ---------- ЗАКАТ (холодное открытие) ----------
  function sunset(ctx) {
    ctx.fillStyle = P.lin(ctx, 0, 0, 0, 760, [[0, '#1a1634'], [0.45, '#5a2a4e'], [0.8, '#c4583c'], [1, '#f6a35a']]); ctx.fillRect(0, 0, W, 760);
    P.glow(ctx, 1180, 650, 700, 'rgba(255,170,90,0.9)', 0.8);
    P.ell(ctx, 1180, 660, 150, 150, '#ffd98a'); P.glow(ctx, 1180, 660, 260, 'rgba(255,240,200,1)', 0.6);
    for (let i = 0; i < 9; i++) { // облака
      const x = hash(i, 1) * W, y = 120 + hash(i, 2) * 380, w = 260 + hash(i, 3) * 420;
      ctx.fillStyle = `rgba(${70 + i * 6},${30 + i * 3},${70},${0.55})`; P.ell(ctx, x, y, w, 26 + hash(i, 4) * 22, ctx.fillStyle);
      ctx.fillStyle = 'rgba(255,150,90,0.25)'; P.ell(ctx, x + 20, y + 14, w * 0.8, 9, ctx.fillStyle);
    }
    P.ridge(ctx, 690, 170, 60, 3, '#4a2a48', -50, W + 50, 800);
    P.ridge(ctx, 730, 110, 45, 5, '#33203a', -50, W + 50, 800);
    ctx.fillStyle = P.lin(ctx, 0, 760, 0, H, [[0, '#2b1a26'], [1, '#100a12']]); ctx.fillRect(0, 760, W, H - 760);
    ctx.save(); ctx.globalAlpha = 0.25; for (let i = 0; i < 400; i++) { const x = hash(i, 9) * W, y = 770 + Math.pow(hash(i, 8), 1.5) * 310; ctx.fillStyle = hash(i, 7) > 0.5 ? '#000' : '#5a3a40'; ctx.fillRect(x, y, 6 + hash(i, 6) * 30, 3); } ctx.restore();
    P.glow(ctx, 1180, 780, 800, 'rgba(255,140,80,0.4)', 0.5);
  }

  // ---------- КУХНЯ МАМЫ (вечер) ----------
  function kitchen(ctx, v) {
    ctx.fillStyle = P.lin(ctx, 0, 0, 0, 860, [[0, '#1c1c26'], [1, '#2e2a34']]); ctx.fillRect(0, 0, W, 860);
    for (let x = 0; x < W; x += 64) { ctx.fillStyle = 'rgba(255,255,255,0.025)'; ctx.fillRect(x, 0, 30, 860); } // обои
    // окно с ночью
    P.rect(ctx, 180, 200, 400, 360, '#0d1830', INK, 6);
    ctx.fillStyle = P.lin(ctx, 0, 200, 0, 560, [[0, '#1b2d55'], [1, '#2d466e']]); ctx.fillRect(186, 206, 388, 348);
    P.ell(ctx, 470, 290, 34, 34, '#e8eefc'); P.glow(ctx, 470, 290, 140, 'rgba(170,200,255,0.8)', 0.5);
    for (let i = 0; i < 14; i++) P.ell(ctx, 200 + hash(i, 1) * 360, 220 + hash(i, 2) * 300, 2, 2, '#c9d6ff');
    P.ridge(ctx, 520, 40, 30, 4, '#101a30', 186, 574, 554);
    P.rect(ctx, 376, 200, 10, 360, '#3a3442'); P.rect(ctx, 180, 376, 400, 10, '#3a3442'); P.rect(ctx, 180, 200, 400, 360, null, INK, 6);
    P.rect(ctx, 150, 170, 120, 420, '#6b3a3a', INK, 4, 8); P.rect(ctx, 490, 170, 120, 420, '#6b3a3a', INK, 4, 8); // шторы
    // шкафы и столешница справа
    P.rect(ctx, 1180, 120, 380, 280, '#4a3428', INK, 5); P.rect(ctx, 1200, 140, 160, 240, null, 'rgba(0,0,0,0.35)', 4); P.rect(ctx, 1380, 140, 160, 240, null, 'rgba(0,0,0,0.35)', 4);
    P.rect(ctx, 1180, 600, 380, 260, '#4a3428', INK, 5); P.rect(ctx, 1165, 585, 410, 26, '#7b6250', INK, 4);
    P.rect(ctx, 1240, 520, 60, 70, '#c9a24a', INK, 3, 6); P.ell(ctx, 1450, 560, 50, 28, '#8a8e96', INK, 3); // банка, кастрюля
    // холодильник
    P.rect(ctx, 1600, 230, 280, 630, '#b9bec4', INK, 6, 14); P.rect(ctx, 1600, 470, 280, 6, INK); P.rect(ctx, 1620, 300, 14, 120, '#8b9096', INK, 2, 4); P.rect(ctx, 1620, 500, 14, 120, '#8b9096', INK, 2, 4);
    if (v === 'drawing') { // рисунок Мины на холодильнике
      ctx.save(); ctx.translate(1745, 360); ctx.rotate(0.04); P.rect(ctx, -90, -70, 180, 140, '#f8f3e6', INK, 3);
      P.ell(ctx, 0, -25, 30, 30, '#ffcc33', '#c88a10', 3); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; ctx.strokeStyle = '#ffb020'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 38, -25 + Math.sin(a) * 38); ctx.lineTo(Math.cos(a) * 50, -25 + Math.sin(a) * 50); ctx.stroke(); }
      ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 50); ctx.lineTo(0, 10); ctx.moveTo(-18, 2); ctx.lineTo(0, 14); ctx.lineTo(18, 2); ctx.stroke(); P.ell(ctx, 0, 30, 9, 9, '#f2b48c');
      P.ell(ctx, -40, -62, 6, 6, '#e74c3c'); ctx.restore();
    }
    // пол
    ctx.fillStyle = P.lin(ctx, 0, 860, 0, H, [[0, '#3a2c26'], [1, '#1b1412']]); ctx.fillRect(0, 860, W, H - 860);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; for (let i = -8; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(960 + i * 140, 860); ctx.lineTo(960 + i * 330, H); ctx.stroke(); }
    P.glow(ctx, 960, 420, 760, 'rgba(255,170,90,0.55)', 0.75);
    P.glow(ctx, 380, 380, 380, 'rgba(110,150,255,0.5)', 0.35);
  }
  function kitchenLive(ctx, t, v) { // лампа над столом
    ctx.strokeStyle = '#0a0a0c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(960, 0); ctx.lineTo(960, 170); ctx.stroke();
    P.poly(ctx, [[880, 250], [1040, 250], [1000, 170], [920, 170]], '#3b3f2e', INK, 4);
    P.glow(ctx, 960, 270, 220, 'rgba(255,210,140,1)', 0.8); P.ell(ctx, 960, 252, 70, 10, '#fff0c8');
  }
  // стол — передний план (закрывает ноги сидящих)
  function table(ctx, broken = 0) {
    ctx.save();
    if (broken) { ctx.translate(960, 760); ctx.rotate(0.06); ctx.translate(-960, -760); }
    P.rect(ctx, 520, 720, 880, 34, '#6a4a34', INK, 5, 6); P.rect(ctx, 530, 724, 860, 8, 'rgba(255,220,170,0.18)');
    P.rect(ctx, 540, 754, 840, 330, '#4c3424', INK, 5); P.rect(ctx, 540, 754, 840, 20, 'rgba(0,0,0,0.35)');
    P.rect(ctx, 560, 700, 120, 24, '#e8e2d6', INK, 3, 10); P.rect(ctx, 1240, 700, 120, 24, '#e8e2d6', INK, 3, 10); // тарелки
    if (broken) { ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(950, 720); ctx.lineTo(975, 760); ctx.lineTo(940, 820); ctx.lineTo(980, 900); ctx.stroke(); }
    ctx.restore();
  }

  // ---------- КОМНАТА (ночь) ----------
  function bedroom(ctx, v) {
    ctx.fillStyle = P.lin(ctx, 0, 0, 0, 860, [[0, '#0f1424'], [1, '#1d2540']]); ctx.fillRect(0, 0, W, 860);
    // окно с луной
    P.rect(ctx, 760, 160, 420, 380, '#0a1226', INK, 6);
    ctx.fillStyle = P.lin(ctx, 0, 160, 0, 540, [[0, '#14244a'], [1, '#2b4472']]); ctx.fillRect(766, 166, 408, 368);
    P.ell(ctx, 1060, 250, 40, 40, '#eef3ff'); P.glow(ctx, 1060, 250, 160, 'rgba(180,205,255,0.9)', 0.6);
    for (let i = 0; i < 16; i++) P.ell(ctx, 780 + hash(i, 4) * 380, 180 + hash(i, 5) * 300, 2, 2, '#c9d6ff');
    P.ridge(ctx, 500, 50, 26, 2, '#0e1730', 766, 1174, 534);
    P.rect(ctx, 966, 160, 10, 380, '#2a3048'); P.rect(ctx, 760, 346, 420, 10, '#2a3048'); P.rect(ctx, 760, 160, 420, 380, null, INK, 6);
    // постеры
    ctx.save(); ctx.translate(380, 330); ctx.rotate(-0.04); P.rect(ctx, -110, -150, 220, 300, '#2e4a6b', INK, 4); P.ell(ctx, 0, -30, 60, 60, '#f2b84b'); ctx.restore();
    ctx.save(); ctx.translate(1500, 300); ctx.rotate(0.05); P.rect(ctx, -90, -110, 180, 220, '#6b2e4a', INK, 4); ctx.font = '400 40px Bungee'; ctx.fillStyle = '#ffd23f'; ctx.textAlign = 'center'; ctx.fillText('GO!', 0, 14); ctx.restore();
    // кровать справа
    if (v === 'broken') { // кровать сломана пополам
      P.poly(ctx, [[1230, 860], [1250, 700], [1540, 800], [1540, 860]], '#3a2a22', INK, 4); P.poly(ctx, [[1540, 800], [1850, 690], [1850, 860], [1540, 860]], '#3a2a22', INK, 4);
      P.poly(ctx, [[1250, 680], [1540, 790], [1850, 670], [1850, 720], [1540, 830], [1250, 730]], '#2a3a5a', INK, 5);
      ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(1530, 790); ctx.lineTo(1555, 820); ctx.lineTo(1525, 850); ctx.stroke();
    } else {
      P.rect(ctx, 1230, 560, 40, 300, '#3a2a22', INK, 4); P.rect(ctx, 1250, 680, 600, 120, v === 'brick' ? '#3a3a3a' : '#2a3a5a', INK, 5, 14); P.rect(ctx, 1280, 650, 170, 60, '#d8dde8', INK, 4, 20);
      P.rect(ctx, 1250, 800, 600, 60, '#3a2a22', INK, 4);
    }
    // стол с лампой слева
    P.rect(ctx, 200, 700, 440, 24, '#4a3428', INK, 4); P.rect(ctx, 220, 724, 24, 136, '#3a2a20', INK, 3); P.rect(ctx, 596, 724, 24, 136, '#3a2a20', INK, 3);
    P.poly(ctx, [[260, 640], [340, 640], [320, 590], [280, 590]], '#c9a24a', INK, 3); P.rect(ctx, 296, 640, 8, 60, '#2a2a2a');
    ctx.fillStyle = P.lin(ctx, 0, 860, 0, H, [[0, '#231e2c'], [1, '#100e16']]); ctx.fillRect(0, 860, W, H - 860);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3; for (let y = 880; y < H; y += 46) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.12; P.poly(ctx, [[766, 540], [1174, 540], [1300, H], [600, H]], '#9fbaff'); ctx.restore();
    P.glow(ctx, 300, 650, 420, 'rgba(255,180,100,0.8)', 0.6);
  }

  // ---------- ТЁМНЫЙ ФОН ДЛЯ ЦИФР ----------
  function dark(ctx, v) {
    ctx.fillStyle = P.rad(ctx, 960, 480, 100, 1300, [[0, v === 'warm' ? '#3a2430' : '#1f2840'], [1, '#06070c']]); ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(140,170,255,0.06)'; ctx.lineWidth = 2;
    for (let x = 0; x <= W; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  }

  const SETS = {
    gym: { draw: gym, live: gymLive, key: [900, 300], floor: 940 },
    sunset: { draw: sunset, key: [1180, 660], floor: 960 },
    kitchen: { draw: kitchen, live: kitchenLive, key: [960, 280], floor: 960 },
    bedroom: { draw: bedroom, key: [300, 640], floor: 960 },
    dark: { draw: dark, key: [960, 480], floor: 960 },
  };
  const CACHE = {};
  function layer(name, v = '') {
    const id = name + ':' + v;
    if (CACHE[id]) return CACHE[id];
    const c = G.makeCanvas(W * K, H * K), x = c.getContext('2d');
    x.scale(K, K); SETS[name].draw(x, v);
    // мягкая глубина резкости: смешать с размытой копией
    const b = G.makeCanvas(W * K, H * K), bx = b.getContext('2d');
    bx.filter = 'blur(3px)'; bx.drawImage(c, 0, 0); bx.filter = 'none';
    return (CACHE[id] = b);
  }
  globalThis.SETS = SETS;
  globalThis.SetKit = { P, layer, table, plate, W, H, K, INK, register: (name, def) => { SETS[name] = def; } };
})();
