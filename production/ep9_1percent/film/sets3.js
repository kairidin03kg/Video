// Декорации для Вейл, года 4–5: дорога (пасмурно), комната Сэма, кладбище, пустыня. Реквизит: джипы, машина, гроб, Титан.
(function () {
  const W = 1920, H = 1080, PI = Math.PI;
  const { P, INK } = SetKit, { hash, clamp, lerp, ease } = U;

  function road(ctx) {
    ctx.fillStyle = P.lin(ctx, 0, 0, 0, 640, [[0, '#56627a'], [1, '#aab3c0']]); ctx.fillRect(0, 0, W, 700);
    for (let i = 0; i < 7; i++) P.ell(ctx, hash(i, 1) * W, 80 + hash(i, 2) * 260, 260 + hash(i, 3) * 300, 50, 'rgba(70,80,100,0.35)');
    P.ridge(ctx, 610, 120, 70, 11, '#5f6f6a', -50, W + 50, 700); P.ridge(ctx, 650, 60, 50, 13, '#4c5c52', -50, W + 50, 720);
    ctx.fillStyle = P.lin(ctx, 0, 650, 0, 780, [[0, '#4f6248'], [1, '#3a4a36']]); ctx.fillRect(0, 650, W, 130);
    for (let x = 0; x < W; x += 110) { P.rect(ctx, x, 690, 10, 80, '#5a4a3a'); } ctx.strokeStyle = '#5a4a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 710); ctx.lineTo(W, 710); ctx.moveTo(0, 740); ctx.lineTo(W, 740); ctx.stroke();
    ctx.fillStyle = P.lin(ctx, 0, 780, 0, H, [[0, '#4a4a52'], [1, '#2a2a30']]); ctx.fillRect(0, 780, W, H - 780);
    for (let x = -40; x < W; x += 240) P.rect(ctx, x, 900, 130, 12, 'rgba(240,240,240,0.6)');
    P.glow(ctx, 1300, 200, 900, 'rgba(255,240,220,0.5)', 0.35);
  }
  function samroom(ctx) {
    ctx.fillStyle = P.lin(ctx, 0, 0, 0, 860, [[0, '#121624'], [1, '#22283a']]); ctx.fillRect(0, 0, W, 860);
    P.rect(ctx, 1260, 180, 380, 340, '#0a1226', INK, 6); ctx.fillStyle = P.lin(ctx, 0, 180, 0, 520, [[0, '#14244a'], [1, '#2b4472']]); ctx.fillRect(1266, 186, 368, 328);
    P.ell(ctx, 1520, 260, 30, 30, '#eef3ff'); P.rect(ctx, 1446, 180, 10, 340, '#2a3048'); P.rect(ctx, 1260, 346, 380, 10, '#2a3048');
    // рамки с фото на стене
    for (const [x, y] of [[320, 300], [520, 260], [700, 320]]) { P.rect(ctx, x - 60, y - 70, 120, 140, '#6b4a30', INK, 4); P.rect(ctx, x - 48, y - 58, 96, 116, '#c9b89a'); P.ell(ctx, x, y - 10, 22, 22, '#8a6a4a'); }
    // кровать (Сэм лежит отдельно актёром)
    P.rect(ctx, 300, 700, 40, 160, '#4a3428', INK, 4); P.rect(ctx, 320, 720, 820, 90, '#d8dde8', INK, 5, 12); P.rect(ctx, 320, 810, 820, 50, '#4a3428', INK, 4); P.rect(ctx, 1100, 650, 40, 210, '#4a3428', INK, 4);
    // монитор
    P.rect(ctx, 120, 470, 150, 120, '#1a1e26', INK, 4, 10); P.rect(ctx, 135, 485, 120, 90, '#0a1a12'); P.rect(ctx, 185, 590, 20, 270, '#2a2e36');
    // сломанные стулья в углу
    for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(1600 + i * 60, 860 - i * 14); ctx.rotate(-0.4 + i * 0.35); P.rect(ctx, -70, -14, 140, 24, '#7a5236', INK, 4); P.rect(ctx, -60, 10, 14, 90, '#5a3a26', INK, 3); P.rect(ctx, 40, 10, 14, 60, '#5a3a26', INK, 3); ctx.restore(); }
    ctx.fillStyle = P.lin(ctx, 0, 860, 0, H, [[0, '#2a2430'], [1, '#121016']]); ctx.fillRect(0, 860, W, H - 860);
    P.glow(ctx, 760, 560, 560, 'rgba(255,180,110,0.7)', 0.55);
    P.glow(ctx, 1450, 400, 400, 'rgba(140,170,255,0.6)', 0.35);
  }
  function samroomLive(ctx, t) { // кардиомонитор
    ctx.strokeStyle = '#5bff9a'; ctx.lineWidth = 3; ctx.beginPath();
    for (let i = 0; i <= 60; i++) { const x = 137 + i * 2, ph = ((t * 1.1 * 60 - i) % 60 + 60) % 60, y = 535 - (ph > 2 && ph < 5 ? (ph - 2) * 14 : ph >= 5 && ph < 8 ? (8 - ph) * 9 - 14 : 0); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
  }
  function cemetery(ctx) {
    ctx.fillStyle = P.lin(ctx, 0, 0, 0, 720, [[0, '#3d4656'], [1, '#8a95a5']]); ctx.fillRect(0, 0, W, 720);
    P.ridge(ctx, 640, 90, 60, 21, '#4a5462', -50, W + 50, 740);
    for (const [x, s] of [[260, 1], [1650, 1.2]]) { ctx.strokeStyle = '#2a2428'; ctx.lineCap = 'round'; ctx.lineWidth = 26 * s; ctx.beginPath(); ctx.moveTo(x, 760); ctx.lineTo(x + 10, 360 * s); ctx.stroke(); ctx.lineWidth = 10 * s; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(x + 6, 480 + i * 40); ctx.lineTo(x + (i % 2 ? 160 : -150) * s, 360 + i * 30 - 80 * s); ctx.stroke(); } }
    ctx.fillStyle = P.lin(ctx, 0, 700, 0, H, [[0, '#3c4a3c'], [1, '#1c241c']]); ctx.fillRect(0, 700, W, H - 700);
    for (let i = 0; i < 14; i++) { const x = 120 + (i % 7) * 260 + (i > 6 ? 130 : 0), y = i > 6 ? 900 : 780, s = i > 6 ? 1.2 : 0.8; P.rect(ctx, x - 50 * s, y - 120 * s, 100 * s, 130 * s, '#7a7f88', INK, 4, 40 * s); P.rect(ctx, x - 30 * s, y - 80 * s, 60 * s, 8, 'rgba(0,0,0,0.25)'); }
    ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#c8d0dc'; ctx.fillRect(0, 640, W, 160); ctx.restore();
  }
  function desert(ctx, v) {
    ctx.fillStyle = P.lin(ctx, 0, 0, 0, 700, [[0, '#2a1d3a'], [0.5, '#8a3f4a'], [1, '#f0955a']]); ctx.fillRect(0, 0, W, 760);
    P.ell(ctx, 520, 600, 120, 120, '#ffd890'); P.glow(ctx, 520, 600, 600, 'rgba(255,190,110,0.9)', 0.6);
    const dune = (y0, amp, col, seed) => { ctx.beginPath(); ctx.moveTo(-50, H); for (let x = -50; x <= W + 50; x += 40) ctx.lineTo(x, y0 - amp * (0.5 + 0.5 * Math.sin(x * 0.004 + seed)) - amp * 0.3 * Math.sin(x * 0.011 + seed * 2)); ctx.lineTo(W + 50, H); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
    dune(700, 70, '#b9714a', 1); dune(780, 80, '#c98a5a', 3); dune(870, 60, '#d9a06a', 5);
    ctx.fillStyle = P.lin(ctx, 0, 900, 0, H, [[0, '#d9a06a'], [1, '#9a6a44']]); ctx.fillRect(0, 920, W, H - 920);
    for (let i = 0; i < 300; i++) { ctx.fillStyle = 'rgba(120,70,40,0.2)'; ctx.fillRect(hash(i, 1) * W, 900 + hash(i, 2) * 180, 10 + hash(i, 3) * 20, 2); }
  }
  SetKit.register('road', { draw: road, key: [1300, 300], floor: 940, grade: { cool: '#7a86a0', warm: 'rgba(255,230,200,0.3)', vig: 0.4 } });
  SetKit.register('samroom', { draw: samroom, live: samroomLive, key: [760, 520], floor: 950, grade: { cool: '#3a4470', warm: 'rgba(255,180,110,0.5)' } });
  SetKit.register('cemetery', { draw: cemetery, key: [1000, 300], floor: 960, grade: { cool: '#6a7690', warm: 'rgba(200,210,230,0.25)', vig: 0.55 } });
  SetKit.register('desert', { draw: desert, key: [520, 600], floor: 960, grade: { cool: '#6a4a70', warm: 'rgba(255,170,100,0.5)' } });

  // ---------- реквизит ----------
  Props.suv = (ctx, x, y, w, o = {}) => { // чёрный джип, нос влево
    const h = w * 0.4, L = x - w / 2, top = y - h - w * 0.05;
    P.rect(ctx, L, top + h * 0.35, w, h * 0.65, '#121318', INK, 6, 18);
    P.poly(ctx, [[L + w * 0.18, top + h * 0.36], [L + w * 0.3, top], [L + w * 0.95, top], [L + w, top + h * 0.36]], '#121318', INK, 6);
    P.poly(ctx, [[L + w * 0.22, top + h * 0.34], [L + w * 0.32, top + 12], [L + w * 0.55, top + 12], [L + w * 0.55, top + h * 0.34]], '#2a3448', INK, 4);
    P.rect(ctx, L + w * 0.58, top + 12, w * 0.34, h * 0.3, '#2a3448', INK, 4, 4);
    P.rect(ctx, L + 10, top + h * 0.45, w * 0.98, 8, 'rgba(255,255,255,0.12)');
    P.ell(ctx, L + 12, top + h * 0.55, 12, 9, '#fff6d8');
    for (const wx of [L + w * 0.2, L + w * 0.8]) { P.ell(ctx, wx, y - w * 0.06, w * 0.08, w * 0.08, '#0a0a0c', INK, 5); P.ell(ctx, wx, y - w * 0.06, w * 0.035, w * 0.035, '#6a6e78', INK, 3); }
    if (o.door) P.rect(ctx, L + w * 0.32, top + h * 0.36, w * 0.22, h * 0.6, '#1c1d24', INK, 4);
  };
  Props.car = (ctx, x, y, w, o = {}) => { // маленькая машина, нос вправо
    const h = w * 0.36, L = x - w / 2, top = y - h - w * 0.05;
    ctx.save(); if (o.rot) { ctx.translate(o.px || x, o.py || y); ctx.rotate(o.rot); ctx.translate(-(o.px || x), -(o.py || y)); }
    P.rect(ctx, L, top + h * 0.4, w, h * 0.6, o.color || '#3a7ac8', INK, 6, 20);
    P.poly(ctx, [[L + w * 0.2, top + h * 0.42], [L + w * 0.32, top], [L + w * 0.68, top], [L + w * 0.82, top + h * 0.42]], o.color || '#3a7ac8', INK, 6);
    P.poly(ctx, [[L + w * 0.26, top + h * 0.38], [L + w * 0.35, top + 12], [L + w * 0.49, top + 12], [L + w * 0.49, top + h * 0.38]], '#bfe0ff', INK, 4);
    P.poly(ctx, [[L + w * 0.52, top + h * 0.38], [L + w * 0.52, top + 12], [L + w * 0.66, top + 12], [L + w * 0.76, top + h * 0.38]], '#bfe0ff', INK, 4);
    for (const wx of [L + w * 0.2, L + w * 0.8]) { P.ell(ctx, wx, y - w * 0.07, w * 0.08, w * 0.08, '#16161a', INK, 5); P.ell(ctx, wx, y - w * 0.07, w * 0.035, w * 0.035, '#9a9ea8', INK, 3); }
    ctx.restore();
  };
  Props.coffin = (len = 560) => (ctx, J) => { // над руками (единицы рига)
    const cx = (J.wristL[0] + J.wristR[0]) / 2, cy = Math.min(J.wristL[1], J.wristR[1]) - 60;
    P.poly(ctx, [[cx - len / 2, cy - 40], [cx - len / 2 + 60, cy - 80], [cx + len / 2, cy - 70], [cx + len / 2, cy + 50], [cx - len / 2 + 60, cy + 60], [cx - len / 2, cy + 30]], '#5a3a26', INK, 6);
    P.rect(ctx, cx - len / 2 + 70, cy - 12, len - 90, 10, 'rgba(255,220,170,0.25)');
    for (const k of [-0.3, 0.1, 0.4]) P.rect(ctx, cx + k * len - 14, cy + 40, 28, 14, '#c9a24a', INK, 3, 4);
  };
  // ТИТАН: x — центр, y — земля, s — масштаб (s=1 → ~1000 px высотой)
  Props.titan = (ctx, x, y, s, o = {}) => {
    const { sink = 0, armL = 0.2, armR = -0.2, eye = 1, open = 0, brick = null, dentL = 0, dentR = 0, fire = 0, kneel = 0, crack = 0, alarm = 0 } = o;
    ctx.save(); ctx.translate(x, y + sink * 1000 * s); ctx.scale(s, s);
    const metal = '#4a4e5a', dark = '#2c2f38', lite = '#6a707e';
    // ноги
    for (const sx of [-1, 1]) { P.rect(ctx, sx * 150 - 70, -420 + kneel * 120, 140, 420 - kneel * 120, dark, INK, 8, 16); P.rect(ctx, sx * 150 - 100, -60, 200, 60, metal, INK, 8, 10); P.rect(ctx, sx * 150 - 80, -260, 160, 70, metal, INK, 8, 12); }
    ctx.translate(0, kneel * 120);
    P.rect(ctx, -230, -520, 460, 120, dark, INK, 8, 20); // таз
    // руки сзади (левая)
    const arm = (sx, a) => {
      ctx.save(); ctx.translate(sx * 300, -880); ctx.rotate(a);
      P.rect(ctx, -60, 0, 120, 300, dark, INK, 8, 30); P.rect(ctx, -70, 280, 140, 260, metal, INK, 8, 30);
      const dent = sx < 0 ? dentL : dentR;
      ctx.save(); ctx.translate(0, 620); ctx.scale(1 - 0.38 * dent, 1 - 0.12 * dent); ctx.rotate(dent * 0.15);
      P.rect(ctx, -110, -100, 220, 200, lite, INK, 8, 40); for (let k = 0; k < 4; k++) P.rect(ctx, -100 + k * 52, -100, 44, 60, metal, INK, 5, 10);
      if (dent) { ctx.strokeStyle = INK; ctx.lineWidth = 7; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo((hash(k, 3) - 0.5) * 60, (hash(k, 4) - 0.5) * 60); ctx.lineTo((hash(k, 1) - 0.5) * 240 * dent, (hash(k, 2) - 0.5) * 220 * dent); ctx.stroke(); } }
      ctx.restore();
      ctx.restore();
    };
    arm(-1, armL);
    // корпус
    P.poly(ctx, [[-300, -1000], [300, -1000], [240, -500], [-240, -500]], metal, INK, 10);
    P.poly(ctx, [[-300, -1000], [300, -1000], [280, -940], [-280, -940]], lite, INK, 6);
    for (const sx of [-1, 1]) { P.rect(ctx, sx * 300 - 110, -1050, 220, 160, lite, INK, 8, 30); } // плечи
    // пушки на плечах
    for (const sx of [-1, 1]) { P.rect(ctx, sx * 300 - 60, -1180, 120, 140, dark, INK, 8, 12); for (let k = 0; k < 3; k++) P.ell(ctx, sx * 300 - 30 + k * 30, -1160, 12, 12, '#111', INK, 3); if (fire) P.glow(ctx, sx * 300, -1190, 160, 'rgba(255,200,120,1)', fire); }
    // кабина (стекло в груди)
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, -770, 130, 110, 0, 0, PI * 2); ctx.fillStyle = '#1a2840'; ctx.fill(); ctx.clip();
    if (brick) Toon.head(ctx, 0, -760, 0.9, { ...Toon.DEF, who: 'brick', ...brick });
    if (alarm) { ctx.fillStyle = `rgba(255,40,30,${alarm * 0.35})`; ctx.fillRect(-140, -880, 280, 220); }
    ctx.fillStyle = 'rgba(120,200,255,0.18)'; ctx.fillRect(-140, -880, 280, 220);
    if (crack) { ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 4; for (let k = 0; k < 7; k++) { const a = hash(k, 9) * PI * 2; ctx.beginPath(); ctx.moveTo(60, -800); let px = 60, py = -800; for (let j = 0; j < 3; j++) { px += Math.cos(a + (hash(k, j) - 0.5)) * 50 * crack; py += Math.sin(a + (hash(k, j) - 0.5)) * 50 * crack; ctx.lineTo(px, py); } ctx.stroke(); } } ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.ellipse(-50, -820, 40, 18, -0.4, 0, PI * 2); ctx.fill();
    ctx.restore();
    ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.beginPath(); ctx.ellipse(0, -770, 130, 110, 0, 0, PI * 2); ctx.stroke();
    if (o.open != null && open < 1) { const u = open * open; ctx.save(); ctx.translate(u * 560, -770 - u * 460); ctx.rotate(u * 0.9); P.rect(ctx, -150, -125, 300, 250, lite, INK, 8, 70); P.rect(ctx, -110, -20, 220, 40, metal, INK, 5, 14); ctx.restore(); }
    // голова
    P.rect(ctx, -110, -1180, 220, 170, dark, INK, 8, 30); P.rect(ctx, -90, -1120, 180, 40, '#120a0a', INK, 5, 10);
    P.glow(ctx, 0, -1100, 160, 'rgba(255,90,40,1)', 0.8 * eye); P.rect(ctx, -80, -1112, 160, 22, `rgba(255,${120 + 60 * eye | 0},60,${eye})`, null, 0, 8);
    arm(1, armR);
    ctx.restore();
  };
  Props.titanFist = (x, y, s, side, a, o = {}) => { const sh = [x + side * 300 * s, y + (o.sink || 0) * 1000 * s + ((o.kneel || 0) * 120 - 880) * s]; return [sh[0] - 620 * Math.sin(a) * s, sh[1] + 620 * Math.cos(a) * s]; };
  Props.titanShoulder = (x, y, s, side, o = {}) => [x + side * 300 * s, y + (o.sink || 0) * 1000 * s + ((o.kneel || 0) * 120 - 880) * s];
  // стальные тросы от анкеров к точке (мир)
  Props.cables = (ctx, cx, cy, gy, tx, ty, n = 40, snap = -1, tl = 0) => {
    for (let i = 0; i < n; i++) {
      const a = i / n * PI * 2, ax = cx + Math.cos(a) * 760, ay = gy + Math.sin(a) * 110;
      P.rect(ctx, ax - 12, ay - 8, 24, 16, '#5a5e68', INK, 3, 4);
      const ex = tx + Math.cos(a) * 30, ey = ty + Math.sin(a * 3) * 60;
      ctx.strokeStyle = '#b5bcc8'; ctx.lineWidth = 4;
      if (snap < 0) { ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ex, ey); ctx.stroke(); }
      else { const k = ease.outCubic(clamp(snap / 0.5)); const mx = lerp(ax, ex, 0.55), my = lerp(ay, ey, 0.55); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(lerp(mx, ax, k * 0.5), my + 140 * k, lerp(mx, ax, k), lerp(my, ay, k) + 40 * k); ctx.stroke(); }
    }
  };
})();
