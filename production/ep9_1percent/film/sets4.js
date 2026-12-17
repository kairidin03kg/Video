// Декорации годов 6–10: шторм у скал, ночной город под горой (и рассвет). Реквизит: корабль, яйцо, ладонь, дом.
(function () {
  const W = 1920, H = 1080, PI = Math.PI;
  const { P, INK } = SetKit, { hash, clamp, lerp, ease } = U;

  // ---------- ШТОРМ ----------
  function sea(ctx) {
    ctx.fillStyle = P.lin(ctx, 0, 0, 0, 620, [[0, '#070b18'], [0.6, '#1a2238'], [1, '#2c3650']]); ctx.fillRect(0, 0, W, 640);
    for (let i = 0; i < 14; i++) P.ell(ctx, hash(i, 1) * W, 60 + hash(i, 2) * 330, 300 + hash(i, 3) * 380, 50 + hash(i, 4) * 40, `rgba(${20 + i},${24 + i},${40 + i},0.75)`);
    ctx.fillStyle = P.lin(ctx, 0, 560, 0, H, [[0, '#1d2c40'], [1, '#0a121e']]); ctx.fillRect(0, 580, W, H - 580);
    // скалы справа
    P.poly(ctx, [[1180, H], [1260, 760], [1380, 700], [1460, 740], [1560, 640], [1700, 690], [1820, 610], [1980, 650], [1980, H]], '#1c1f27', INK, 5);
    P.poly(ctx, [[1380, 700], [1440, 860], [1560, 640], [1600, 800], [1700, 690]], 'rgba(120,140,180,0.12)');
    // берег слева
    P.poly(ctx, [[-40, H], [-40, 920], [300, 900], [620, 950], [820, 1010], [900, H]], '#242226', INK, 5);
  }
  SetKit.waves = (ctx, t, y0, amp, col, n = 1, speed = 1, foam = true) => {
    for (let j = 0; j < n; j++) {
      const y = y0 + j * amp * 1.4, ph = t * speed * (1 + j * 0.3) + j * 2;
      ctx.beginPath(); ctx.moveTo(-50, H + 50);
      for (let x = -50; x <= W + 50; x += 30) ctx.lineTo(x, y + Math.sin(x * 0.006 + ph) * amp + Math.sin(x * 0.017 - ph * 1.7) * amp * 0.35);
      ctx.lineTo(W + 50, H + 50); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
      if (foam) { ctx.strokeStyle = 'rgba(220,235,255,0.55)'; ctx.lineWidth = 5; ctx.beginPath(); for (let x = -50; x <= W + 50; x += 30) { const yy = y + Math.sin(x * 0.006 + ph) * amp + Math.sin(x * 0.017 - ph * 1.7) * amp * 0.35; x > -50 ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); } ctx.stroke(); }
    }
  };
  function seaLive(ctx, t) {
    SetKit.waves(ctx, t, 600, 14, 'rgba(30,48,70,0.9)', 2, 0.9, false);
    const k = Math.floor(t * 1.3), f = t * 1.3 - k; // молния
    if (hash(k, 7) > 0.72 && f < 0.12) { ctx.fillStyle = `rgba(200,215,255,${0.35 * (1 - f / 0.12)})`; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#eef3ff'; ctx.lineWidth = 6; ctx.beginPath(); let x = 300 + hash(k, 8) * 1300, y = 0; ctx.moveTo(x, y); while (y < 560) { x += (hash(k, y | 0) - 0.5) * 120; y += 60; ctx.lineTo(x, y); } ctx.stroke(); }
  }
  SetKit.register('sea', { draw: sea, live: seaLive, key: [900, 300], floor: 960, grade: { cool: '#2a3a68', warm: 'rgba(160,190,255,0.35)', vig: 0.6 } });

  // ---------- ГОРОД ПОД ГОРОЙ ----------
  SetKit.houses = (ctx, lit = 0.15, dawn = false, y0 = 1000) => {
    for (let i = 0; i < 26; i++) {
      const w = 90 + hash(i, 1) * 70, h = 70 + hash(i, 2) * 60, x = -40 + i * 78 + hash(i, 3) * 20, y = y0 - (i % 3) * 18;
      const wall = dawn ? ['#c9a27e', '#b98e6c', '#d4b08a'][i % 3] : ['#2a2f44', '#262a3c', '#30344a'][i % 3], roof = dawn ? '#8a4a3a' : '#1a1c28';
      P.rect(ctx, x, y - h, w, h, wall, INK, 3); P.poly(ctx, [[x - 10, y - h], [x + w / 2, y - h - 46], [x + w + 10, y - h]], roof, INK, 3);
      for (let k = 0; k < 2; k++) { const on = hash(i, k, 9) < lit; P.rect(ctx, x + 14 + k * (w - 46), y - h + 18, 18, 22, on ? '#ffd88a' : (dawn ? '#6a7a8a' : '#151826'), INK, 2); if (on && !dawn) P.glow(ctx, x + 23 + k * (w - 46), y - h + 29, 40, 'rgba(255,200,120,0.8)', 0.5); }
    }
  };
  function town(ctx, v) {
    const dawn = v === 'dawn';
    ctx.fillStyle = dawn ? P.lin(ctx, 0, 0, 0, 800, [[0, '#3a4a7a'], [0.6, '#c98a8a'], [1, '#ffc58a']]) : P.lin(ctx, 0, 0, 0, 800, [[0, '#050814'], [1, '#18223e']]); ctx.fillRect(0, 0, W, 900);
    if (!dawn) for (let i = 0; i < 160; i++) P.ell(ctx, hash(i, 1) * W, hash(i, 2) * 600, 1.5 + hash(i, 3) * 1.5, 1.5 + hash(i, 3) * 1.5, `rgba(220,230,255,${0.3 + 0.6 * hash(i, 4)})`);
    else { P.ell(ctx, 300, 760, 110, 110, '#fff0c0'); P.glow(ctx, 300, 760, 600, 'rgba(255,200,130,1)', 0.7); }
    // гора (если не v=='nomount')
    if (v !== 'nomount' && v !== 'dawn') { P.poly(ctx, [[600, 900], [980, 280], [1120, 180], [1250, 260], [1500, 240], [1900, 900]], '#1e2438', INK, 5); P.poly(ctx, [[980, 280], [1120, 180], [1250, 260], [1180, 300], [1100, 250], [1040, 320]], '#c8d0e4', INK, 3); }
    if (dawn) { P.poly(ctx, [[600, 900], [900, 520], [1000, 500], [1100, 560], [1240, 900]], '#6a5a6a', INK, 4); }
    P.ridge(ctx, 860, 60, 50, 9, dawn ? '#5a4a58' : '#141a2c', -50, W + 50, 940);
    ctx.fillStyle = dawn ? '#4a3a40' : '#10131e'; ctx.fillRect(0, 990, W, 100);
    SetKit.houses(ctx, dawn ? 0 : 0.12, dawn, 1010);
  }
  SetKit.register('town', { draw: town, key: [1000, 300], floor: 1000, grade: { cool: '#2a3462', warm: 'rgba(170,190,255,0.35)', vig: 0.55 } });

  // ---------- РЕКВИЗИТ ----------
  // грузовой корабль, нос вправо; (x, y) — середина ватерлинии
  Props.ship = (ctx, x, y, w, o = {}) => {
    const h = w * 0.22;
    ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot);
    const L = -w / 2;
    P.poly(ctx, [[L, -h], [L + w * 0.92, -h], [L + w * 1.02, -h * 1.25], [L + w * 0.94, h * 0.55], [L + w * 0.08, h * 0.55], [L - w * 0.01, 0]], '#2a2c34', INK, 8);
    P.poly(ctx, [[L + w * 0.94, h * 0.05], [L + w * 0.94, h * 0.55], [L + w * 0.08, h * 0.55], [L + w * 0.02, h * 0.05]], '#8a2e2e', INK, 6);
    P.rect(ctx, L, -h - 8, w * 0.96, 16, '#3a3e48', INK, 4);
    const cols = ['#b8402f', '#2a6db0', '#d68a1f', '#2f8a5a', '#7a4a8a'];
    for (let r = 0; r < 2; r++) for (let c = 0; c < 9; c++) if (hash(c, r, 4) > 0.15) P.rect(ctx, L + w * 0.3 + c * w * 0.065, -h - 8 - (r + 1) * h * 0.42, w * 0.062, h * 0.42, cols[(c + r * 2) % 5], INK, 4, 3);
    P.rect(ctx, L + w * 0.04, -h * 2.6, w * 0.2, h * 1.6, '#e8e6e0', INK, 6, 6); P.rect(ctx, L + w * 0.02, -h * 2.8, w * 0.24, h * 0.3, '#d8d6d0', INK, 5, 4);
    for (let k = 0; k < 5; k++) for (let r = 0; r < 2; r++) { const on = hash(k, r, 3) > 0.3; P.rect(ctx, L + w * 0.06 + k * w * 0.034, -h * 2.4 + r * h * 0.5, w * 0.022, h * 0.22, on ? '#ffd88a' : '#3a4050', INK, 2); }
    P.rect(ctx, L + w * 0.12, -h * 3.4, 10, h * 0.7, '#3a3e48', INK, 3);
    ctx.restore();
  };
  Props.egg = (ctx, x, y, r, o = {}) => {
    const { crack = 0, splat = 0, glow = 0 } = o;
    if (splat > 0) { // взрыв яйца
      const u = ease.outCubic(clamp(splat));
      for (let i = 0; i < 14; i++) { const a = hash(i, 1) * PI * 2, d = r * (0.6 + 2.4 * u * hash(i, 2)); P.poly(ctx, [[x + Math.cos(a) * d, y + Math.sin(a) * d], [x + Math.cos(a + 0.2) * (d + 30), y + Math.sin(a + 0.2) * (d + 30)], [x + Math.cos(a - 0.15) * (d + 24), y + Math.sin(a - 0.15) * (d + 24)]], '#f4ecdc', INK, 3); }
      for (let i = 0; i < 9; i++) { const a = hash(i, 5) * PI * 2, d = r * 2.2 * u * hash(i, 6); P.ell(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.3 * (1 - u * 0.4), r * 0.24, 'rgba(255,250,240,0.9)'); }
      P.ell(ctx, x, y, r * (0.5 + 0.4 * u), r * (0.45 + 0.3 * u), '#ffb320', INK, 4); P.ell(ctx, x - r * 0.15, y - r * 0.15, r * 0.15, r * 0.1, 'rgba(255,255,255,0.7)');
      return;
    }
    if (glow) P.glow(ctx, x, y, r * 3, 'rgba(255,230,170,1)', glow);
    P.ell(ctx, x, y, r * 0.78, r, '#f4ecdc', INK, 5); P.ell(ctx, x - r * 0.25, y - r * 0.35, r * 0.18, r * 0.3, 'rgba(255,255,255,0.8)');
    if (crack) { ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - r * 0.7 * crack, y); for (let i = 1; i <= 6; i++) ctx.lineTo(x - r * 0.7 * crack + i * r * 0.23 * crack, y + (i % 2 ? -1 : 1) * r * 0.15); ctx.stroke(); }
  };
  // большая ладонь снизу (вставки); close 0..1 — пальцы сжимаются; wrap — бинт
  Props.palm = (ctx, x, y, s, o = {}) => {
    const c = o.close || 0, skin = o.skin || '#f7c6a6', sh = o.sh || '#dc9a7c';
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
    P.rect(ctx, -90, 40, 180, 500, sh, INK, 7, 60); P.rect(ctx, -80, 40, 120, 500, skin);
    if (o.wrap !== false) { P.rect(ctx, -96, 130, 192, 110, '#efe8de', INK, 6, 16); ctx.strokeStyle = '#c4b9ac'; ctx.lineWidth = 5; for (const k of [150, 185, 215]) { ctx.beginPath(); ctx.moveTo(-90, k); ctx.lineTo(90, k + 16); ctx.stroke(); } }
    P.ell(ctx, 0, 0, 150, 90, skin, INK, 7); P.ell(ctx, 40, 20, 80, 40, sh);
    for (let k = 0; k < 4; k++) { const fx = -105 + k * 70, ang = -0.15 + k * 0.1 - c * 1.1; ctx.save(); ctx.translate(fx, -50); ctx.rotate(ang); P.rect(ctx, -26, -150 + c * 40, 52, 150, skin, INK, 6, 26); ctx.restore(); }
    ctx.save(); ctx.translate(150, 10); ctx.rotate(0.9 - c * 0.8); P.rect(ctx, -26, -120, 54, 130, skin, INK, 6, 26); ctx.restore();
    ctx.restore();
  };
  // затылок Рекса для кадров «через плечо» (flip — смотрит влево)
  Props.backHead = (ctx, x, y, s, flip = false, blur = 5) => { ctx.save(); if (blur) ctx.filter = `blur(${blur}px)`; ctx.translate(x, y); ctx.scale(s * (flip ? -1 : 1), s);
    P.ell(ctx, 0, 190, 190, 90, '#963340', INK, 5); P.rect(ctx, -26, 60, 52, 80, '#dc9a7c', INK, 4);
    P.ell(ctx, 0, 0, 74, 76, '#f7c6a6', INK, 5); ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 72, 74, 0, 0, PI * 2); ctx.clip(); P.ell(ctx, -60, 10, 70, 90, 'rgba(160,90,70,0.45)'); ctx.restore();
    P.ell(ctx, 68, 8, 13, 20, '#e6a888', INK, 4); P.poly(ctx, [[-14, -70], [6, -104], [0, -84], [30, -112], [16, -72]], '#141012', INK, 3); ctx.restore(); };
  // настенные часы (для таймлапса)
  Props.clock = (ctx, x, y, r, hrs) => {
    P.ell(ctx, x, y, r, r, '#f4ecdc', INK, 6); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; P.rect(ctx, x + Math.cos(a) * r * 0.8 - 3, y + Math.sin(a) * r * 0.8 - 3, 6, 6, INK); }
    const hand = (a, l, w) => { ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(a) * l, y - Math.cos(a) * l); ctx.stroke(); };
    hand(hrs / 12 * PI * 2, r * 0.5, 8); hand(hrs * PI * 2, r * 0.75, 5);
  };
})();
