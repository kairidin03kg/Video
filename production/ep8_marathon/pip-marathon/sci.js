// Sci — научные вставки EP8: яркие анимированные схемы (органы, шкалы, счётчики).
(function () {
  const W = G.W, H = G.H, INK = '#1b1829', TAU = Math.PI * 2;
  const h = (...a) => U.hash(...a);
  const { clamp, ease } = U;
  const F = 'Arial Black, Arial';
  const T = (ctx, s, x, y, size, col = '#ffffff', o = {}) => G.text(ctx, s, x, y, { size, align: o.align || 'center', baseline: 'middle', color: col, stroke: o.stroke === false ? undefined : INK, strokeW: o.sw ?? Math.max(6, size * 0.14), weight: 900, fam: F, boil: 0 });
  const box = (...a) => Sets.box(...a);
  function circle(ctx, x, y, r, fill, lw = 6) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw) { ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.stroke(); } }
  function bg(ctx, t, c1, c2) {
    const g = ctx.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, 1250); g.addColorStop(0, c2); g.addColorStop(1, c1);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    for (let i = 0; i < 26; i++) { const x = (h(i, 1) * W + t * 20 * (h(i, 2) - 0.5)) % W, y = (h(i, 3) * H + t * 14) % H; circle(ctx, x, y, 20 + h(i, 4) * 60, 'rgba(255,255,255,0.07)', 0); }
  }
  function label(ctx, text, t, t0, col = '#ffd23f') {
    const k = UI.pop(t, t0 + 0.15, 0.3, 2.2); if (k <= 0) return;
    ctx.save(); ctx.translate(W / 2, 110); ctx.scale(k, k); const w = text.length * 42 + 90;
    box(ctx, -w / 2, -58, w, 116, col, 28, 8); T(ctx, text, 0, 4, 66, INK, { stroke: false }); ctx.restore();
  }
  function pops(ctx, t, t0, text, x, y, size, col = '#ffd23f', rot = -0.04) { const k = UI.pop(t, t0, 0.3, 2.2); if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(rot); T(ctx, text, 0, 0, size, col); ctx.restore(); }
  function heartPath(ctx, s) { ctx.beginPath(); ctx.moveTo(0, 60 * s); ctx.bezierCurveTo(-120 * s, -10 * s, -70 * s, -120 * s, 0, -60 * s); ctx.bezierCurveTo(70 * s, -120 * s, 120 * s, -10 * s, 0, 60 * s); ctx.closePath(); }
  function drop(ctx, x, y, s, col = '#7cc8f2') { ctx.beginPath(); ctx.moveTo(x, y - 30 * s); ctx.quadraticCurveTo(x + 22 * s, y + 6 * s, x, y + 20 * s); ctx.quadraticCurveTo(x - 22 * s, y + 6 * s, x, y - 30 * s); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); }
  function arrow(ctx, x, y, dir, s, col) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s * dir); ctx.beginPath(); ctx.moveTo(-40, -20); ctx.lineTo(-40, 40); ctx.lineTo(40, 40); ctx.lineTo(40, -20); ctx.lineTo(80, -20); ctx.lineTo(0, -100); ctx.lineTo(-80, -20); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke(); ctx.restore(); }
  function pip(ctx, x, y, s, o = {}) { Ch.toon(ctx, { x, y, s, dir: 1, pose: 'stand', style: 'pip', expr: 'neutral', f: 0.3, shadow: false, ...o }); }
  function count(t, t0, t1, a, b) { return a + (b - a) * ease.outCubic(clamp((t - t0) / Math.max(0.01, t1 - t0))); }
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  function ecg(ctx, x, y, w, amp, t, bpm, col) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y - amp * 1.5, w, amp * 3); ctx.clip();
    ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.beginPath();
    const per = 60 / bpm, pxs = 520;
    for (let i = 0; i <= w; i += 4) { const tt = t - (w - i) / pxs, p = ((tt / per) % 1 + 1) % 1; const v = p < 0.08 ? Math.sin(p / 0.08 * Math.PI) * 0.15 : p > 0.18 && p < 0.22 ? -1 : p >= 0.22 && p < 0.26 ? 0.55 : p > 0.4 && p < 0.55 ? Math.sin((p - 0.4) / 0.15 * Math.PI) * 0.22 : 0; i ? ctx.lineTo(x + i, y + v * amp) : ctx.moveTo(x + i, y + v * amp); }
    ctx.stroke(); ctx.restore();
  }
  function monitor(ctx, t, bpm, num, col, sub) {
    box(ctx, 260, 240, 1400, 640, '#141a33', 40, 10);
    ctx.strokeStyle = 'rgba(94,240,138,0.12)'; ctx.lineWidth = 2; for (let x = 300; x < 1640; x += 60) { ctx.beginPath(); ctx.moveTo(x, 270); ctx.lineTo(x, 850); ctx.stroke(); } for (let y = 280; y < 860; y += 60) { ctx.beginPath(); ctx.moveTo(290, y); ctx.lineTo(1630, y); ctx.stroke(); }
    ecg(ctx, 300, 560, 820, 200, t, bpm, col);
    T(ctx, String(num), 1390, 520, 210, col);
    T(ctx, sub || 'BPM', 1390, 680, 60, '#ffffff');
    const beat = ((t * bpm / 60) % 1); ctx.save(); ctx.translate(1390, 330); const k = 1 + (beat < 0.15 ? 0.25 * Math.sin(beat / 0.15 * Math.PI) : 0); ctx.scale(k * 0.55, k * 0.55); heartPath(ctx, 1); ctx.fillStyle = '#ff4d6d'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.stroke(); ctx.restore();
  }
  function heartOrgan(ctx, x, y, s, t, bpm, wall = 0) {
    const beat = ((t * bpm / 60) % 1), k = 1 + (beat < 0.2 ? 0.12 * Math.sin(beat / 0.2 * Math.PI) : 0);
    ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k);
    ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.fillStyle = '#5b7bd6'; ctx.beginPath(); ctx.roundRect(-70, -200, 50, 110, 20); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e35d5b'; ctx.beginPath(); ctx.roundRect(0, -230, 60, 140, 26); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 170); ctx.bezierCurveTo(-210, 40, -190, -170, -40, -130); ctx.quadraticCurveTo(0, -120, 30, -140); ctx.bezierCurveTo(200, -170, 210, 40, 0, 170); ctx.closePath(); ctx.fillStyle = '#ff5a6e'; ctx.fill(); ctx.stroke();
    if (wall) { ctx.beginPath(); ctx.ellipse(10, 10, 70, 90, 0.2, 0, TAU); ctx.fillStyle = '#b8233a'; ctx.fill(); ctx.lineWidth = 8; ctx.stroke(); ctx.beginPath(); ctx.ellipse(10, 10, Math.max(8, 70 - wall * 34), Math.max(8, 90 - wall * 34), 0.2, 0, TAU); ctx.fillStyle = '#ffb3bf'; ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(-90, -40, 26, 50, 0.5, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function brainShape(ctx, x, y, s, col) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI; ctx.arc(Math.cos(a) * 170, Math.sin(a) * 120 + 20, 70, a - 1.2, a + 1.2); } ctx.lineTo(170, 80); ctx.quadraticCurveTo(0, 150, -170, 80); ctx.closePath();
    ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.stroke();
    ctx.strokeStyle = 'rgba(120,30,60,0.6)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, -100); ctx.quadraticCurveTo(-30, 0, 0, 110); ctx.moveTo(-120, -40); ctx.quadraticCurveTo(-70, -10, -110, 40); ctx.moveTo(110, -50); ctx.quadraticCurveTo(60, 0, 120, 40); ctx.stroke();
    ctx.restore();
  }
  function foot(ctx, x, y, s, col = '#eeecf6') { // подошва стопы (вид снизу)
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.ellipse(0, 60, 120, 260, 0, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.stroke();
    [[-70, -230, 48], [-10, -250, 38], [40, -240, 33], [80, -220, 28], [110, -190, 24]].forEach(([tx, ty, r]) => circle(ctx, tx, ty, r, col, 8));
    ctx.restore();
  }
  function shoe(ctx, x, y, s, wear = 0, col = '#f2b630') {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-200, 40); ctx.quadraticCurveTo(-210, -60, -120, -90); ctx.lineTo(-20, -100); ctx.quadraticCurveTo(60, -40, 180, -20); ctx.quadraticCurveTo(230, 0, 220, 40); ctx.closePath();
    ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.stroke();
    box(ctx, -212, 30, 444, 36, '#ffffff', 16, 8);
    ctx.strokeStyle = INK; ctx.lineWidth = 6; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-70 + k * 28, -92 + k * 10); ctx.lineTo(-40 + k * 28, -60 + k * 10); ctx.stroke(); }
    for (let i = 0; i < Math.floor(wear * 7); i++) { circle(ctx, -150 + h(i, 31) * 330, -40 + h(i, 32) * 60, 10 + h(i, 33) * 14, '#3a2a2a', 4); }
    if (wear > 0.6) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(150, 50); ctx.lineTo(200, 66); ctx.stroke(); ctx.fillStyle = '#3a2a2a'; ctx.fillRect(100, 46, 60 * wear, 20); }
    ctx.restore();
  }
  function cell(ctx, x, y, r, col, lw = 6) { circle(ctx, x, y, r, col, lw); circle(ctx, x, y, r * 0.45, G.tint(col, -0.25), 0); }
  function mito(ctx, x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.beginPath(); ctx.ellipse(0, 0, 70, 36, 0, 0, TAU); ctx.fillStyle = '#ff8a3d'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-50, 0); for (let i = 0; i < 6; i++) ctx.lineTo(-40 + i * 18, i % 2 ? -18 : 18); ctx.stroke(); ctx.restore(); }
  function tank(ctx, x, y, w, hh, level, col, name) {
    box(ctx, x - w / 2, y - hh, w, hh, '#ffffff', 30, 9);
    ctx.save(); ctx.beginPath(); ctx.roundRect(x - w / 2 + 10, y - hh + 10, w - 20, hh - 20, 22); ctx.clip();
    const ly = y - 10 - (hh - 20) * level; ctx.fillStyle = col; ctx.fillRect(x - w / 2, ly, w, hh); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(x - w / 2 + 20, ly + 10, 24, hh); ctx.restore();
    T(ctx, name, x, y + 60, 54, '#ffffff');
  }
  function burgerIcon(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.ellipse(0, -20, 60, 34, 0, Math.PI, TAU); ctx.fillStyle = '#e8a24a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); box(ctx, -64, -22, 128, 14, '#7ac36a', 6, 5); box(ctx, -60, -8, 120, 20, '#7a3a1a', 8, 5); box(ctx, -64, 10, 128, 10, '#ffd23f', 4, 4); box(ctx, -58, 20, 116, 22, '#e8a24a', 10, 6); ctx.restore(); }
  const USA = [[0.02, 0.32], [0.07, 0.12], [0.2, 0.08], [0.4, 0.1], [0.55, 0.12], [0.62, 0.2], [0.72, 0.18], [0.8, 0.1], [0.92, 0.06], [0.97, 0.12], [0.9, 0.3], [0.86, 0.48], [0.8, 0.62], [0.82, 0.85], [0.76, 0.86], [0.7, 0.66], [0.56, 0.7], [0.48, 0.86], [0.4, 0.74], [0.3, 0.7], [0.18, 0.62], [0.08, 0.52]];

  const K = {
    chicken(ctx, t, sh, u) {
      bg(ctx, t, '#ff8a3d', '#ffd23f');
      const x = W / 2, y = 1040, wob = Math.sin(t * 7) * 0.05, s = 0.95, hy = y - 506 * s;
      ctx.save(); ctx.translate(x, y); ctx.rotate(wob); ctx.translate(-x, -y);
      ctx.strokeStyle = INK; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.ellipse(x, y - 250, 250, 250, 0, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke(); // тушка
      ctx.beginPath(); ctx.ellipse(x, hy - 10, 160, 165, 0, 0, TAU); ctx.fill(); ctx.stroke(); // капюшон
      for (let i = -1; i <= 1; i++) circle(ctx, x + i * 46, hy - 175 - (i === 0 ? 22 : 0), 40, '#e23b3b', 7); // гребень
      for (const sd of [-1, 1]) { ctx.save(); ctx.translate(x + sd * 230, y - 300); ctx.rotate(sd * (0.5 + Math.sin(t * 12) * 0.4)); ctx.beginPath(); ctx.ellipse(sd * 70, 30, 120, 62, sd * 0.5, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke(); ctx.restore(); }
      Ch.toon(ctx, { x, y, s, view: 'front', pose: 'stand', style: { ...Ch.TOON.pip, topCol: '#ffffff', botCol: '#ffffff', sash: null }, expr: 'shock', t, shadow: false });
      ctx.beginPath(); ctx.moveTo(x - 34, hy - 112); ctx.lineTo(x + 34, hy - 112); ctx.lineTo(x, hy - 70); ctx.closePath(); ctx.fillStyle = '#f2b630'; ctx.fill(); ctx.lineWidth = 6; ctx.stroke(); // клюв на капюшоне
      ctx.restore();
      for (const sd of [-1, 1]) { ctx.strokeStyle = '#f2b630'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + sd * 50, y + 6); ctx.lineTo(x + sd * 120, y + 20); ctx.stroke(); }
      pops(ctx, t, sh.t0 + 0.4, '30 DAYS', 400, 300, 130, '#ffffff', -0.1); pops(ctx, t, sh.t0 + 0.7, '🐔', 1520, 320, 170, '#fff', 0.1);
    },
    hr(ctx, t, sh, u) {
      bg(ctx, t, '#2a1440', '#7a2a6a');
      const txt = sh.text || '';
      if (/ninety/i.test(txt)) { monitor(ctx, t, 190, 190, '#ff4d4d', 'BPM'); label(ctx, 'HEART RATE', t, sh.t0, '#ff6b6b'); if (Math.sin(t * 10) > 0) { ctx.fillStyle = 'rgba(255,0,0,0.12)'; ctx.fillRect(0, 0, W, H); } }
      else if (/seventy/i.test(txt)) { const v = u < 0.33 ? 70 : u < 0.66 ? 60 : 55; monitor(ctx, t, v, v, '#5ef08a', 'RESTING'); label(ctx, 'RESTING HEART RATE', t, sh.t0, '#5ef08a'); arrow(ctx, 1730, 560, -1, 0.9, '#5ef08a'); }
      else { const v = Math.round(count(t, sh.t0, sh.t1, 44, 62)); monitor(ctx, t, v, v, '#ffd23f', 'RESTING'); label(ctx, 'FITNESS FADES', t, sh.t0, '#ff9ec0'); arrow(ctx, 1730, 560, -1, 0.9, '#ff6b6b'); }
    },
    hr44(ctx, t, sh, u) { bg(ctx, t, '#0f3a3a', '#1f8a7a'); monitor(ctx, t, 44, 44, '#5ef08a', 'RESTING'); label(ctx, 'ATHLETE HEART', t, sh.t0, '#5ef08a'); },
    glycogen(ctx, t, sh, u) {
      bg(ctx, t, '#2f45b5', '#5fd0ff');
      const lev = 1 - ease.inOutCubic(clamp(u * 1.15));
      box(ctx, 560, 260, 800, 560, '#20232f', 60, 10); // датчик топлива
      ctx.save(); ctx.translate(960, 720);
      ctx.lineWidth = 40; ctx.lineCap = 'round'; [['#e23b3b', Math.PI * 1.15, Math.PI * 1.35], ['#f2b630', Math.PI * 1.35, Math.PI * 1.6], ['#5ef08a', Math.PI * 1.6, Math.PI * 1.85]].forEach(([c, a, b]) => { ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(0, 0, 330, a, b); ctx.stroke(); });
      T(ctx, 'E', -300, -120, 70, '#ff6b6b'); T(ctx, 'F', 300, -120, 70, '#5ef08a');
      const a = Math.PI * (1.17 + 0.66 * lev) + Math.sin(t * 20) * 0.01; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 290, Math.sin(a) * 290); ctx.stroke(); circle(ctx, 0, 0, 34, '#ffffff', 6);
      ctx.restore();
      T(ctx, fmt(2000 * lev) + ' kcal', 960, 900, 90, '#ffd23f');
      if (lev < 0.15 && Math.sin(t * 12) > 0) { circle(ctx, 1260, 340, 40, '#ff3b3b', 6); T(ctx, '!', 1260, 344, 60, '#fff', { stroke: false }); }
      label(ctx, 'GLYCOGEN', t, sh.t0);
    },
    brain(ctx, t, sh, u) {
      const txt = sh.text || '';
      if (/feel-good|love|high/i.test(txt)) { bg(ctx, t, '#ff6fb1', '#ffd23f'); brainShape(ctx, 960, 560, 1.4 + Math.sin(t * 3) * 0.03, '#ffb3d1'); for (let i = 0; i < 18; i++) { const a = h(i, 41) * TAU + t * 0.6, r = 380 + Math.sin(t * 3 + i) * 40; T(ctx, ['✨', '💖', '⭐'][i % 3], 960 + Math.cos(a) * r, 540 + Math.sin(a) * r * 0.7, 60, '#fff', { stroke: false }); } label(ctx, "RUNNER'S HIGH", t, sh.t0, '#ffffff'); }
      else if (/mood|stopping/i.test(txt)) { bg(ctx, t, '#3a4a6a', '#7a8ab8'); brainShape(ctx, 960, 620, 1.3, '#d9b3c6'); ctx.fillStyle = '#5a6a8a'; for (let i = 0; i < 5; i++) circle(ctx, 760 + i * 100, 260 + Math.sin(i) * 20, 80, '#8a9ab8', 0); ctx.strokeStyle = '#9fd8f5'; ctx.lineWidth = 6; for (let i = 0; i < 16; i++) { const x = 700 + h(i, 42) * 520, y = 330 + ((t * 500 + h(i, 43) * 300) % 260); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 30); ctx.stroke(); } arrow(ctx, 1500, 640, -1, 1, '#ff6b6b'); label(ctx, 'MOOD CRASH', t, sh.t0, '#c9d3e2'); }
      else { bg(ctx, t, '#7a1a2a', '#ff4d4d'); const sh2 = Math.sin(t * 40) * 8; brainShape(ctx, 960 + sh2, 580, 1.4, '#ffb3d1'); for (let i = 0; i < 3; i++) pops(ctx, t, sh.t0 + 0.2 + i * 0.3, '!', 600 + i * 360, 260 + (i % 2) * 60, 180, '#ffd23f', (i - 1) * 0.2); if (Math.sin(t * 14) > 0) { ctx.fillStyle = 'rgba(255,255,0,0.12)'; ctx.fillRect(0, 0, W, H); } label(ctx, 'NO FUEL = PANIC', t, sh.t0); }
    },
    muscle(ctx, t, sh, u) {
      bg(ctx, t, '#8a1f3a', '#ff6b6b');
      if (sh.idx % 2 === 0) {
        for (let i = 0; i < 7; i++) { const y = 300 + i * 80; box(ctx, 260, y, 1400, 64, i % 2 ? '#e8556a' : '#d94560', 32, 7); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 4; for (let x = 300; x < 1640; x += 40) { ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.lineTo(x + 10, y + 56); ctx.stroke(); }
          const nt = Math.floor(u * 6 + h(i, 51) * 2); for (let k = 0; k < nt; k++) { const x = 360 + h(i, k, 52) * 1200; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x - 20, y + 4); ctx.lineTo(x + 10, y + 20); ctx.lineTo(x - 10, y + 34); ctx.lineTo(x + 20, y + 60); ctx.lineTo(x + 34, y + 60); ctx.lineTo(x + 6, y + 34); ctx.lineTo(x + 26, y + 20); ctx.lineTo(x - 4, y + 4); ctx.closePath(); ctx.fill(); } }
        label(ctx, 'MICRO TEARS', t, sh.t0);
      } else {
        box(ctx, 260, 250, 1400, 660, '#ffffff', 40, 9);
        ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(340, 300); ctx.lineTo(340, 830); ctx.lineTo(1600, 830); ctx.stroke();
        const k = clamp(u * 1.3); ctx.strokeStyle = '#e23b3b'; ctx.lineWidth = 14; ctx.beginPath(); for (let i = 0; i <= 100 * k; i++) { const x = 360 + i * 12, d = i / 100 * 4, v = Math.exp(-Math.pow((d - 2.2) / 0.9, 2)); i ? ctx.lineTo(x, 810 - v * 450) : ctx.moveTo(x, 810 - v * 450); } ctx.stroke();
        ['DAY 1', 'DAY 2', 'DAY 3', 'DAY 4'].forEach((s, i) => T(ctx, s, 420 + i * 320, 870, 40, INK, { stroke: false }));
        pops(ctx, t, sh.t0 + 0.8, 'PAIN PEAK!', 1000, 330, 80, '#ff3b3b');
        label(ctx, 'SORENESS', t, sh.t0);
      }
    },
    calories(ctx, t, sh, u) {
      bg(ctx, t, '#c8452c', '#ffb347');
      ctx.save(); ctx.translate(560, 620); const fl = 1 + Math.sin(t * 14) * 0.05; ctx.scale(fl * 1.6, 1.6 / fl); ctx.beginPath(); ctx.moveTo(0, 120); ctx.bezierCurveTo(-130, 100, -120, -40, -40, -110); ctx.quadraticCurveTo(-30, -30, 0, -40); ctx.quadraticCurveTo(10, -150, 60, -170); ctx.bezierCurveTo(60, -80, 140, -40, 110, 50); ctx.quadraticCurveTo(80, 120, 0, 120); ctx.fillStyle = '#ff6a2a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke(); ctx.beginPath(); ctx.ellipse(10, 60, 50, 60, 0, 0, TAU); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.restore();
      T(ctx, fmt(count(t, sh.t0, sh.t0 + 1.6, 0, 2600)), 1250, 500, 200, '#ffd23f'); T(ctx, 'KCAL', 1250, 660, 90, '#ffffff');
      if (u > 0.45) { for (let i = 0; i < 3; i++) pops(ctx, t, sh.t0 + (sh.t1 - sh.t0) * 0.45 + i * 0.15, ['🍳', '🍝', '🍗'][i], 1050 + i * 200, 850, 110, '#fff', 0); }
      label(ctx, 'ONE MARATHON', t, sh.t0);
    },
    burger(ctx, t, sh, u) {
      bg(ctx, t, '#ff8a3d', '#ffe08a');
      const big = /thousand/i.test(sh.text || '');
      const n = Math.floor(clamp(u * 1.3) * 40);
      for (let i = 0; i < n; i++) { const x = 250 + (i % 10) * 160, y = 360 + Math.floor(i / 10) * 140; burgerIcon(ctx, x, y + Math.sin(t * 5 + i) * 6, 0.95 * UI.pop(t, sh.t0 + i * 0.03 * (sh.t1 - sh.t0) / 1.6, 0.25, 2)); }
      if (big) { T(ctx, fmt(count(t, sh.t0, sh.t1 - 0.3, 0, 3000)) + '+', 960, 960, 130, '#ffd23f'); label(ctx, '~1,000,000 KCAL', t, sh.t0); }
      else { T(ctx, fmt(count(t, sh.t0, sh.t1 - 0.3, 0, 5000)) + ' KCAL / DAY', 960, 960, 110, '#ffd23f'); label(ctx, 'EAT. EAT. EAT.', t, sh.t0); }
    },
    toenail(ctx, t, sh, u) {
      bg(ctx, t, '#5b4a8a', '#b79cff');
      ctx.save(); ctx.translate(960, 760); ctx.beginPath(); ctx.ellipse(0, 0, 330, 260, 0, Math.PI, TAU); ctx.lineTo(330, 400); ctx.lineTo(-330, 400); ctx.closePath(); ctx.fillStyle = '#eeecf6'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.stroke();
      const c = u < 0.45 ? G.tint('#ffb3bf', -u * 1.6) : '#2a1a2a';
      const fall = clamp((u - 0.6) * 2.5), ny = -170 + ease.inQuad(fall) * 700, rot = fall * 2.2;
      ctx.save(); ctx.translate(fall * 160, ny); ctx.rotate(rot); ctx.beginPath(); ctx.ellipse(0, 0, 180, 110, 0, 0, TAU); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 8; ctx.stroke(); ctx.restore();
      if (fall > 0) { ctx.beginPath(); ctx.ellipse(0, -170, 170, 100, 0, 0, TAU); ctx.fillStyle = '#ff9aa8'; ctx.fill(); ctx.lineWidth = 6; ctx.stroke(); }
      ctx.restore();
      label(ctx, u < 0.6 ? 'BLACK TOENAIL' : 'BYE BYE 👋', t, sh.t0);
    },
    blister(ctx, t, sh, u) {
      bg(ctx, t, '#2f6a9a', '#7fd3f0');
      foot(ctx, 960, 600, 1.4);
      const n = Math.floor(u * 9) + 1;
      for (let i = 0; i < n; i++) { const x = 960 + (h(i, 61) - 0.5) * 260, y = 420 + h(i, 62) * 520, r = (22 + h(i, 63) * 30) * UI.pop(t, sh.t0 + i * (sh.t1 - sh.t0) / 10, 0.3, 2); circle(ctx, x, y, r, 'rgba(255,240,200,0.95)', 6); circle(ctx, x - r * 0.3, y - r * 0.3, r * 0.25, '#ffffff', 0); }
      for (let i = 0; i < 4; i++) drop(ctx, 1500 + i * 60, 300 + ((t * 300 + i * 80) % 500), 1.2);
      label(ctx, 'BLISTERS', t, sh.t0);
    },
    skin(ctx, t, sh, u) {
      bg(ctx, t, '#8a5a3c', '#f6c79a');
      const th = 60 + ease.inOutCubic(clamp(u * 1.2)) * 160;
      box(ctx, 360, 300, 1200, 520, '#ff9aa8', 20, 9);
      box(ctx, 360, 300, 1200, th, '#e8b48f', 20, 9);
      ctx.fillStyle = 'rgba(120,70,40,0.35)'; for (let i = 0; i < 40; i++) { const x = 380 + h(i, 71) * 1160, y = 310 + h(i, 72) * (th - 20); ctx.fillRect(x, y, 30, 5); }
      for (let i = 0; i < 8; i++) { ctx.strokeStyle = '#e23b3b'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(400 + i * 150, 820); ctx.quadraticCurveTo(430 + i * 150, 600, 380 + i * 150, 300 + th + 20); ctx.stroke(); }
      arrow(ctx, 1700, 400 + th / 2, 1, 0.6, '#ffd23f');
      T(ctx, '×' + (1 + u).toFixed(1), 1700, 620, 90, '#ffd23f');
      label(ctx, 'TOUGHER SKIN', t, sh.t0);
    },
    immune(ctx, t, sh, u) {
      bg(ctx, t, '#1f6a5a', '#5fe0b0');
      const shieldA = 1 - 0.75 * clamp(u * 1.4);
      for (let i = 0; i < 5; i++) { const x = 560 + i * 200, y = 560 + Math.sin(t * 2 + i) * 20; ctx.globalAlpha = 0.35 + 0.65 * shieldA; circle(ctx, x, y, 70, '#ffffff', 7); circle(ctx, x - 20, y - 10, 12, INK, 0); circle(ctx, x + 20, y - 10, 12, INK, 0); ctx.globalAlpha = 1; }
      ctx.save(); ctx.globalAlpha = shieldA; ctx.beginPath(); ctx.moveTo(960, 280); ctx.quadraticCurveTo(1320, 300, 1360, 420); ctx.quadraticCurveTo(1300, 820, 960, 900); ctx.quadraticCurveTo(620, 820, 560, 420); ctx.quadraticCurveTo(600, 300, 960, 280); ctx.strokeStyle = '#5fd0ff'; ctx.lineWidth = 20; ctx.stroke(); ctx.restore();
      for (let i = 0; i < 6; i++) { const k = clamp(u * 1.4 - 0.2), a = i / 6 * TAU, r = 700 - k * 260; const x = 960 + Math.cos(a) * r, y = 590 + Math.sin(a) * r * 0.6; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2 + i); for (let j = 0; j < 8; j++) { ctx.rotate(TAU / 8); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -70); ctx.stroke(); circle(ctx, 0, -70, 10, '#9be84a', 4); } circle(ctx, 0, 0, 50, '#7ac36a', 7); ctx.restore(); }
      label(ctx, 'IMMUNITY ↓ FOR HOURS', t, sh.t0);
    },
    thermo(ctx, t, sh, u) { K._thermo(ctx, t, sh, u, 39, 'FEVER', '#7a1a5a', '#ff6fb1'); },
    thermo38(ctx, t, sh, u) { K._thermo(ctx, t, sh, u, 38, 'HOTTEST DAY', '#c8452c', '#ffd23f', true); },
    _thermo(ctx, t, sh, u, top, name, c1, c2, sun) {
      bg(ctx, t, c1, c2);
      if (sun) { ctx.save(); ctx.translate(1450, 420); ctx.rotate(t * 0.5); for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); box(ctx, -18, -300, 36, 110, '#ffd23f', 18, 6); } ctx.restore(); circle(ctx, 1450, 420, 170, '#ffd23f', 9); }
      else { for (let i = 0; i < 5; i++) { const x = 1350 + Math.cos(t + i) * 200, y = 500 + Math.sin(t * 1.3 + i * 2) * 200; circle(ctx, x, y, 50, '#9be84a', 7); } }
      const v = count(t, sh.t0, sh.t0 + Math.min(2, (sh.t1 - sh.t0) * 0.8), 36.6, top);
      box(ctx, 700, 180, 120, 640, '#ffffff', 60, 9); circle(ctx, 760, 860, 110, '#e23b3b', 9);
      const lev = (v - 35) / 7; box(ctx, 730, 820 - lev * 600, 60, lev * 600 + 40, '#e23b3b', 30, 0);
      for (let i = 0; i < 8; i++) { ctx.fillStyle = INK; ctx.fillRect(820, 240 + i * 75, 40, 8); }
      T(ctx, v.toFixed(1) + '°C', 1000, 520, 150, '#ffffff', { align: 'left' });
      label(ctx, name, t, sh.t0);
    },
    heart(ctx, t, sh, u) {
      bg(ctx, t, '#8a1f3a', '#ff8fa0');
      const v = sh.idx % 3;
      heartOrgan(ctx, 760, 580, 1.6, t, 60, v === 1 ? 1.2 * clamp(u * 1.3) + 0.3 : 0);
      if (v === 1) { T(ctx, 'THICKER WALLS', 1380, 480, 80, '#ffd23f'); arrow(ctx, 1380, 720, 1, 0.8, '#ffd23f'); }
      else { const ml = Math.round(count(t, sh.t0, sh.t1, 70, 110)); T(ctx, ml + ' ml', 1400, 520, 140, '#ffd23f'); T(ctx, 'PER BEAT', 1400, 660, 70, '#ffffff'); for (let i = 0; i < 8; i++) { const k = ((t * 1.2 + i / 8) % 1); circle(ctx, 1000 + k * 900, 300 + Math.sin(k * 6 + i) * 60, 26, '#e23b3b', 5); } }
      label(ctx, 'STRONGER HEART', t, sh.t0);
    },
    vessels(ctx, t, sh, u) {
      bg(ctx, t, '#5a1a3a', '#ff6b8a');
      const g = clamp(u * 1.3);
      const branch = (x, y, a, len, d) => { if (d > 7) return; const k = clamp(g * 8 - d); if (k <= 0) return; const x2 = x + Math.sin(a) * len * k, y2 = y - Math.cos(a) * len * k; ctx.strokeStyle = d < 2 ? '#b8233a' : '#e23b3b'; ctx.lineWidth = Math.max(2, 22 - d * 3); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke(); if (k >= 1) { branch(x2, y2, a - 0.35 - h(d, x, 81) * 0.3, len * 0.74, d + 1); branch(x2, y2, a + 0.35 + h(d, y, 82) * 0.3, len * 0.74, d + 1); } };
      branch(960, 1000, 0, 230, 0);
      T(ctx, '+ MILLIONS', 960, 960, 100, '#ffd23f');
      label(ctx, 'NEW CAPILLARIES', t, sh.t0);
    },
    lungs(ctx, t, sh, u) {
      bg(ctx, t, '#1f5aa8', '#7fd3f0');
      const br = 1 + Math.sin(t * 2.5) * 0.06;
      for (const sd of [-1, 1]) { ctx.save(); ctx.translate(960 + sd * 220, 600); ctx.scale(br * sd, br); ctx.beginPath(); ctx.moveTo(-40, -280); ctx.quadraticCurveTo(-260, -200, -230, 160); ctx.quadraticCurveTo(-120, 280, -20, 200); ctx.quadraticCurveTo(10, 0, -40, -280); ctx.fillStyle = '#ff9ec0'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.stroke(); ctx.restore(); }
      box(ctx, 940, 200, 40, 260, '#ffd3e0', 18, 8);
      for (let i = 0; i < 12; i++) { const k = ((t * 0.5 + h(i, 91)) % 1); circle(ctx, 500 + h(i, 92) * 920, 900 - k * 700, 20 + h(i, 93) * 20, 'rgba(255,255,255,0.7)', 4); T(ctx, 'O₂', 500 + h(i, 92) * 920, 900 - k * 700, 20, INK, { stroke: false }); }
      T(ctx, '+' + Math.round(count(t, sh.t0, sh.t1, 0, 25)) + '%', 1560, 520, 160, '#ffd23f'); T(ctx, 'OXYGEN', 1560, 660, 70, '#ffffff');
      label(ctx, 'VO₂ MAX', t, sh.t0);
    },
    mito(ctx, t, sh, u) {
      bg(ctx, t, '#2a6a3a', '#9be84a');
      circle(ctx, 960, 580, 430, 'rgba(255,255,255,0.35)', 9);
      const n = Math.round(3 + clamp(u * 1.2 + (sh.idx % 2) * 0.5) * 21);
      for (let i = 0; i < n; i++) { const a = h(i, 101) * TAU, r = 60 + h(i, 102) * 320; const born = i < 3 ? 0 : (i - 3) / 21; const k = UI.pop(t, sh.t0 + born * (sh.t1 - sh.t0) * 0.8, 0.3, 2); mito(ctx, 960 + Math.cos(a) * r, 580 + Math.sin(a) * r * 0.85, 0.85 * k, a + t * 0.4); }
      T(ctx, '×' + (n / 12).toFixed(1), 1640, 300, 110, '#ffd23f');
      label(ctx, 'MITOCHONDRIA', t, sh.t0);
    },
    fat(ctx, t, sh, u) {
      bg(ctx, t, '#a86a1a', '#ffd23f');
      tank(ctx, 600, 820, 280, 400, 0.15 + 0.05 * Math.sin(t * 3), '#5fd0ff', 'GLYCOGEN');
      tank(ctx, 1260, 820, 560, 620, 0.92, '#ffb347', 'FAT');
      T(ctx, '2,000', 600, 300, 70, '#ffffff'); T(ctx, '80,000+', 1260, 500, 110, '#ffffff');
      label(ctx, 'FAT = FUEL FOR DAYS', t, sh.t0);
    },
    sweat(ctx, t, sh, u) {
      bg(ctx, t, '#1f6aa8', '#9fd8f5');
      const L = count(t, sh.t0, sh.t1 - 0.2, 0, 6);
      for (let i = 0; i < 6; i++) { const lev = clamp(L - i); box(ctx, 300 + i * 230, 420, 150, 420, '#ffffff', 30, 8); ctx.save(); ctx.beginPath(); ctx.roundRect(310 + i * 230, 430, 130, 400, 24); ctx.clip(); ctx.fillStyle = '#5fd0ff'; ctx.fillRect(310 + i * 230, 830 - 400 * lev, 130, 400); ctx.restore(); box(ctx, 330 + i * 230, 380, 90, 50, '#3a8ad0', 10, 6); }
      for (let i = 0; i < 10; i++) drop(ctx, 300 + h(i, 111) * 1400, ((t * 400 + h(i, 112) * 600) % 400) - 40 + 0, 1.3);
      T(ctx, L.toFixed(1) + ' L', 960, 950, 120, '#ffd23f');
      label(ctx, 'SWEAT', t, sh.t0);
    },
    knee(ctx, t, sh, u) {
      bg(ctx, t, '#4a2a6a', '#b79cff');
      ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineWidth = 150 + 14; ctx.beginPath(); ctx.moveTo(760, 120); ctx.lineTo(960, 560); ctx.lineTo(880, 1100); ctx.stroke();
      ctx.strokeStyle = '#eeecf6'; ctx.lineWidth = 150; ctx.stroke();
      const p = 0.5 + 0.5 * Math.sin(t * 6); circle(ctx, 960, 560, 110 + p * 30, `rgba(255,59,59,${0.4 + p * 0.4})`, 0);
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + t; ctx.save(); ctx.translate(960 + Math.cos(a) * 240, 560 + Math.sin(a) * 200); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(16, -4); ctx.lineTo(-6, 4); ctx.lineTo(10, 40); ctx.lineTo(-18, -2); ctx.lineTo(4, -10); ctx.closePath(); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); }
      label(ctx, 'ACHING KNEES', t, sh.t0);
    },
    shoe(ctx, t, sh, u) {
      bg(ctx, t, '#2f45b5', '#5fd0ff');
      const km = count(t, sh.t0, sh.t0 + (sh.t1 - sh.t0) * 0.6, 0, 800);
      shoe(ctx, 700, 600, 1.6, km / 800);
      T(ctx, fmt(km) + ' KM', 700, 860, 100, '#ffd23f');
      const n = Math.floor(clamp((u - 0.55) * 2.5) * 16);
      for (let i = 0; i < n; i++) shoe(ctx, 1340 + (i % 4) * 110, 900 - Math.floor(i / 4) * 110, 0.42, 1, ['#f2b630', '#e35d5b', '#3fa89b', '#f08bb0'][i % 4]);
      if (n) T(ctx, 'PAIR #' + Math.max(1, n), 1500, 260, 90, '#ffffff');
      label(ctx, 'SHOES', t, sh.t0);
    },
    blood(ctx, t, sh, u) {
      bg(ctx, t, '#6a0f2a', '#e23b3b');
      const stomp = Math.pow(Math.max(0, Math.sin(t * 4)), 6);
      for (let i = 0; i < 26; i++) { const x = ((h(i, 121) * 2200 + t * 220) % 2200) - 140, y = 650 + (h(i, 122) - 0.5) * 360; const crushed = Math.abs(x - 960) < 260 && stomp > 0.5 && h(i, 123) < 0.4; ctx.save(); ctx.translate(x, y); ctx.scale(1, crushed ? 0.35 : 1); circle(ctx, 0, 0, 46, crushed ? '#7a1020' : '#ff4d5a', 6); circle(ctx, 0, 0, 18, '#c8203a', 0); ctx.restore(); }
      ctx.save(); ctx.translate(960, 180 + stomp * 260); shoe(ctx, 0, 0, 1.1, 0.2); ctx.restore();
      T(ctx, 'FOOT-STRIKE HEMOLYSIS', 960, 1000, 64, '#ffffff');
      label(ctx, 'RED BLOOD CELLS', t, sh.t0, '#ff9ec0');
    },
    iron(ctx, t, sh, u) {
      bg(ctx, t, '#3a5a2a', '#9be84a');
      const lv = u < 0.35 ? 0.2 : 0.2 + clamp((u - 0.35) * 1.6) * 0.7;
      box(ctx, 360, 300, 260, 560, '#ffffff', 30, 9); box(ctx, 380, 840 - 520 * lv, 220, 520 * lv, lv < 0.3 ? '#ff4d4d' : '#5ef08a', 20, 0); T(ctx, 'IRON', 490, 920, 64, '#ffffff');
      ['🥬', '🫘', '🥩'].forEach((e, i) => pops(ctx, t, sh.t0 + (sh.t1 - sh.t0) * (0.3 + i * 0.15), e, 920 + i * 330, 580 + Math.sin(t * 3 + i) * 20, 220, '#fff', 0));
      if (lv < 0.3) pops(ctx, t, sh.t0 + 0.3, 'LOW!', 490, 220, 90, '#ff4d4d');
      label(ctx, 'IRON', t, sh.t0);
    },
    ankle(ctx, t, sh, u) {
      bg(ctx, t, '#4a2a6a', '#ff8fa0');
      const sw = ease.outBack(clamp(u * 1.4)) * 1;
      ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineWidth = 134; ctx.beginPath(); ctx.moveTo(720, 80); ctx.lineTo(760, 620); ctx.lineTo(1260, 760); ctx.stroke(); ctx.strokeStyle = '#eeecf6'; ctx.lineWidth = 120; ctx.stroke();
      circle(ctx, 770, 640, 70 + sw * 90, '#ff9aa8', 8);
      ctx.fillStyle = 'rgba(255,60,60,0.3)'; circle(ctx, 770, 640, 70 + sw * 90, 'rgba(255,60,60,0.25)', 0);
      ctx.save(); ctx.translate(1420, 420); ctx.rotate(t); circle(ctx, 0, 0, 150, '#d6f03a', 8); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(-150, 0, 120, -0.9, 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(150, 0, 120, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke(); ctx.restore();
      T(ctx, '=', 1150, 460, 140, '#ffffff');
      label(ctx, 'SWOLLEN ANKLE', t, sh.t0);
    },
    bones(ctx, t, sh, u) {
      bg(ctx, t, '#1f3a6a', '#7fa8f0');
      ctx.save(); ctx.translate(960, 560); ctx.rotate(-0.3);
      const glow = 0.5 + 0.5 * Math.sin(t * 3); circle(ctx, 0, 0, 0, null, 0);
      box(ctx, -420, -60, 840, 120, '#fffbea', 50, 10); for (const sx of [-1, 1]) for (const sy of [-1, 1]) circle(ctx, sx * 440, sy * 60, 90, '#fffbea', 10);
      box(ctx, -420, -50, 840, 100, '#fffbea', 40, 0);
      const n = Math.floor(clamp(u * 1.3) * 10);
      ctx.strokeStyle = '#e23b3b'; ctx.lineWidth = 6; for (let i = 0; i < n; i++) { const x = -360 + h(i, 131) * 720; ctx.beginPath(); ctx.moveTo(x, -50); ctx.lineTo(x + 14, -20); ctx.lineTo(x - 10, 4); ctx.lineTo(x + 12, 30); ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = `rgba(255,255,220,${0.15 * glow})`; ctx.fillRect(0, 0, W, H);
      pops(ctx, t, sh.t0 + 0.4, 'STRONGER', 520, 900, 80, '#5ef08a'); pops(ctx, t, sh.t0 + (sh.t1 - sh.t0) * 0.55, 'TINY CRACKS', 1380, 900, 80, '#ff4d4d');
      label(ctx, 'BONES', t, sh.t0);
    },
    xray(ctx, t, sh, u) {
      bg(ctx, t, '#06163a', '#1f4a9a');
      ctx.save(); ctx.globalAlpha = 0.25; Ch.toon(ctx, { x: 960, y: 1000, s: 1.2, view: 'front', pose: 'run', phase: t * 2.4 * TAU, style: { ...Ch.TOON.pip, skin: '#7fd3f0', topCol: '#3a7ad0', botCol: '#3a7ad0', shoes: '#3a7ad0', sash: '#3a7ad0' }, t, shadow: false }); ctx.restore();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 12; ctx.lineCap = 'round'; const ph = t * 2.4 * TAU;
      ctx.beginPath(); ctx.moveTo(960, 300); ctx.lineTo(960, 640); ctx.stroke(); for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(960, 420 + i * 30, 90 - i * 6, 14, 0, 0, Math.PI); ctx.stroke(); }
      for (const sd of [-1, 1]) { const l = Math.sin(ph + (sd > 0 ? Math.PI : 0)) * 40; ctx.beginPath(); ctx.moveTo(960 + sd * 40, 660); ctx.lineTo(960 + sd * 60 + l, 820); ctx.lineTo(960 + sd * 55, 980 - Math.max(0, l)); ctx.stroke(); }
      circle(ctx, 960, 200, 120, null, 0); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(960, 200, 110, 0, TAU); ctx.stroke();
      const pulse = 1 + Math.sin(t * 6) * 0.1; ctx.save(); ctx.translate(940, 470); ctx.scale(0.45 * pulse, 0.45 * pulse); heartPath(ctx, 1); ctx.fillStyle = '#ff4d6d'; ctx.fill(); ctx.restore();
      [['HEART', 1300, 470], ['LUNGS', 600, 420], ['LEGS', 1320, 820], ['BONES', 580, 860]].forEach(([s, x, y], i) => pops(ctx, t, sh.t0 + 0.2 + i * 0.25, s + ' ✓', x, y, 60, '#5ef08a', 0));
      label(ctx, 'NEW MACHINE', t, sh.t0, '#5fd0ff');
    },
    steps(ctx, t, sh, u) {
      bg(ctx, t, '#2a8a5a', '#9be84a');
      for (let i = 0; i < 14; i++) { const k = (t - sh.t0) * 5 - i; if (k < 0) continue; const x = 140 + i * 125, y = 640 + (i % 2 ? 60 : -60); ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 2); ctx.globalAlpha = clamp(k); ctx.scale(0.28, 0.28); foot(ctx, 0, 0, 1, '#ffffff'); ctx.restore(); }
      T(ctx, fmt(count(t, sh.t0, sh.t1 - 0.3, 0, 18000000)), 960, 330, 160, '#ffd23f'); T(ctx, 'STEPS', 960, 470, 80, '#ffffff');
      label(ctx, 'STEPS', t, sh.t0);
    },
    clock(ctx, t, sh, u) {
      bg(ctx, t, '#3a2a8a', '#9a8aff');
      circle(ctx, 700, 580, 330, '#ffffff', 12);
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.fillStyle = INK; ctx.fillRect(700 + Math.cos(a) * 280 - 8, 580 + Math.sin(a) * 280 - 8, 16, 16); }
      const sp = (t - sh.t0) * 12; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(700, 580); ctx.lineTo(700 + Math.sin(sp / 12) * 170, 580 - Math.cos(sp / 12) * 170); ctx.stroke(); ctx.strokeStyle = '#e23b3b'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(700, 580); ctx.lineTo(700 + Math.sin(sp) * 250, 580 - Math.cos(sp) * 250); ctx.stroke(); circle(ctx, 700, 580, 22, '#e23b3b', 5);
      T(ctx, fmt(count(t, sh.t0, sh.t1 - 0.3, 0, 1600)) + ' H', 1370, 480, 140, '#ffd23f'); pops(ctx, t, sh.t0 + (sh.t1 - sh.t0) * 0.5, '≈ 2 MONTHS', 1370, 660, 90, '#ffffff');
      label(ctx, 'TIME RUNNING', t, sh.t0);
    },
    map(ctx, t, sh, u) {
      bg(ctx, t, '#1f5aa8', '#5fd0ff');
      const mx = 260, my = 220, mw = 1400, mh = 700;
      ctx.beginPath(); USA.forEach(([x, y], i) => (i ? ctx.lineTo(mx + x * mw, my + y * mh) : ctx.moveTo(mx + x * mw, my + y * mh))); ctx.closePath(); ctx.fillStyle = '#7ac36a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.stroke();
      const NY = [mx + 0.9 * mw, my + 0.3 * mh], LA = [mx + 0.06 * mw, my + 0.55 * mh];
      circle(ctx, NY[0], NY[1], 20, '#e23b3b', 6); circle(ctx, LA[0], LA[1], 20, '#e23b3b', 6); T(ctx, 'NY', NY[0] + 40, NY[1] - 50, 54, '#fff'); T(ctx, 'LA', LA[0] + 10, LA[1] - 60, 54, '#fff');
      const k = clamp(u * 1.15) * 4, laps = Math.floor(k), fr = k - laps;
      ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 12; ctx.setLineDash([24, 16]);
      for (let l = 0; l <= Math.min(laps, 3); l++) { const f = l < laps ? 1 : fr, a = l % 2 ? LA : NY, b = l % 2 ? NY : LA, off = l * 22 - 30; ctx.beginPath(); ctx.moveTo(a[0], a[1] + off); ctx.quadraticCurveTo((a[0] + b[0]) / 2, my + 0.25 * mh + off, a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + off); ctx.stroke(); }
      ctx.setLineDash([]);
      T(ctx, fmt(count(t, sh.t0, sh.t1 - 0.2, 0, 15400)) + ' KM', 960, 990, 110, '#ffd23f'); T(ctx, '×' + Math.min(4, Math.ceil(k || 0.01)), 1600, 820, 110, '#ffffff');
      label(ctx, 'NEW YORK → LA ×4', t, sh.t0);
    },
    engels(ctx, t, sh, u) {
      bg(ctx, t, '#1a1a1a', '#5a5a5a');
      ctx.fillStyle = '#1a1a1a'; ctx.fillRect(0, 0, W / 3, 60); ctx.fillStyle = '#f2d03a'; ctx.fillRect(W / 3, 0, W / 3, 60); ctx.fillStyle = '#e23b3b'; ctx.fillRect(2 * W / 3, 0, W / 3, 60);
      box(ctx, 220, 280, 520, 560, '#ffffff', 30, 10); box(ctx, 220, 280, 520, 140, '#e23b3b', 30, 10); T(ctx, '2010', 480, 352, 100, '#ffffff');
      const d = Math.round(count(t, sh.t0, sh.t1 - 0.2, 1, 365)); T(ctx, String(d), 480, 640, 220, INK, { stroke: false });
      Ch.toon(ctx, { x: 1300, y: 960, s: 0.85, dir: -1, pose: 'run', phase: t * 2.4 * TAU, style: Ch.toonRandom(2010, 'adult'), expr: 'determined', t, shadow: true });
      T(ctx, '365 MARATHONS', 1300, 290, 90, '#ffd23f'); T(ctx, '365 DAYS', 1300, 390, 70, '#ffffff');
      label(ctx, 'REAL STORY', t, sh.t0 + 0.3);
    },
  };
  function draw(ctx, t, sh) {
    const u = clamp((t - sh.t0) / Math.max(0.01, sh.t1 - sh.t0));
    const k = K[sh.p.kind] || K.heart;
    ctx.save(); const z = 1 + 0.04 * u; ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    k(ctx, t, sh, u);
    ctx.restore();
  }
  globalThis.Sci = { draw, K };
})();
