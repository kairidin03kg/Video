// EP8 2D: 5 сцен, первые 22.7 с. Всё рисуется кодом (animation-studio), герой — Ch.pip (pip.js).
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, Data = globalThis.Data, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { clamp, ease } = U;
  const W = G.W, H = G.H, INK = '#1b1829';
  const h = (...a) => U.hash(...a);
  const local = (t, k) => (t - S.S[k][0]) / (S.S[k][1] - S.S[k][0]);

  // ================= фон: стадион =================
  const MOOD = {
    sunset: { sky: ['#f6c98b', '#f7dfb0', '#fbe9c8'], cloud: '#fff1d6', stand: '#2b3a7a', standDark: '#1f2b5c', light: 1 },
    overcast: { sky: ['#a9b4c4', '#c3ccd8', '#d6dce4'], cloud: '#e4e8ee', stand: '#3a4a7e', standDark: '#2a3766', light: 0.82 },
  };
  const CROWD = ['#e35d5b', '#f2b630', '#3fa89b', '#ffffff', '#5b7bd6', '#f08bb0', '#7ac36a', '#ff8a3d', '#c9c4ea', '#2e9c8c'];
  const SKINS = ['#f3d2b5', '#e0ac85', '#b97a55', '#8a5a3c', '#f6e0cc'];

  function sky(ctx, m, t) {
    const gr = ctx.createLinearGradient(0, 0, 0, 640);
    gr.addColorStop(0, m.sky[0]); gr.addColorStop(0.55, m.sky[1]); gr.addColorStop(1, m.sky[2]);
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    // мазки облаков (стиль Miko: длинные светлые полосы)
    ctx.save(); ctx.globalAlpha = 0.7; ctx.fillStyle = m.cloud;
    for (let i = 0; i < 9; i++) {
      const x = ((h(i, 1) * 2600 - t * 12) % 2600 + 2600) % 2600 - 350, y = 40 + h(i, 2) * 220, w = 260 + h(i, 3) * 420;
      ctx.beginPath(); ctx.ellipse(x, y, w / 2, 14 + h(i, 4) * 16, -0.05, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  // трибуны с толпой; camX — сдвиг камеры (параллакс 0.35); cheer 0..1 — толпа прыгает
  function stands(ctx, m, camX, t, o = {}) {
    const top = o.top ?? 150, bot = o.bot ?? 600, par = 0.35;
    ctx.fillStyle = m.standDark; ctx.beginPath(); ctx.moveTo(0, top + 40); ctx.lineTo(W, top); ctx.lineTo(W, bot); ctx.lineTo(0, bot); ctx.fill();
    // крыша/козырёк
    ctx.fillStyle = '#e9e4d6'; ctx.fillRect(0, top - 34, W, 22);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(-10, top - 34, W + 20, 22);
    for (let i = 0; i < 14; i++) { const x = ((i * 190 - camX * par * 0.9) % 2660 + 2660) % 2660 - 200; ctx.fillStyle = '#d6d0c0'; ctx.fillRect(x, top - 12, 14, 60); }
    // флаги
    for (let i = 0; i < 6; i++) {
      const x = ((i * 420 + 80 - camX * par * 0.8) % 2520 + 2520) % 2520 - 200, y = top - 34;
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 90); ctx.stroke();
      const wv = Math.sin(t * 6 + i) * 6;
      ctx.fillStyle = ['#3fa89b', '#f2b630', '#e35d5b'][i % 3]; ctx.beginPath(); ctx.moveTo(x, y - 90); ctx.lineTo(x + 46, y - 80 + wv); ctx.lineTo(x, y - 64); ctx.fill(); ctx.stroke();
    }
    // ряды
    const rows = 12;
    for (let r = 0; r < rows; r++) {
      const y = top + 34 + r * ((bot - top - 40) / rows);
      ctx.fillStyle = r % 2 ? m.stand : m.standDark; ctx.fillRect(0, y + 14, W, (bot - top) / rows - 14);
      const gap = 30 + r * 1.2, off = ((camX * par) % gap + gap) % gap;
      for (let x = -gap - off, k = 0; x < W + gap; x += gap, k++) {
        const id = Math.floor((x + camX * par) / gap);
        const filled = o.empty ? h(id, r, 7) < (o.density ?? 0.05) : h(id, r, 7) < 0.93;
        // сиденье
        ctx.fillStyle = o.empty ? '#3d63c9' : '#2d3f86';
        ctx.beginPath(); ctx.roundRect(x - 11, y + 10, 22, 16, 4); ctx.fill();
        if (!filled) continue;
        const jump = (o.cheer || 0) * Math.max(0, Math.sin(t * (7 + h(id, r) * 4) + h(id, r, 3) * 6)) * 10;
        const cy = y - jump;
        ctx.fillStyle = CROWD[Math.floor(h(id, r, 1) * CROWD.length)];
        ctx.beginPath(); ctx.roundRect(x - 11, cy - 4, 22, 26, 7); ctx.fill();
        ctx.fillStyle = SKINS[Math.floor(h(id, r, 2) * SKINS.length)];
        ctx.beginPath(); ctx.arc(x, cy - 12, 9, 0, Math.PI * 2); ctx.fill();
        if ((o.cheer || 0) > 0.3 && h(id, r, 4) < 0.35) { // руки вверх
          ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 9, cy); ctx.lineTo(x - 16, cy - 26); ctx.moveTo(x + 9, cy); ctx.lineTo(x + 16, cy - 26); ctx.stroke();
        }
      }
    }
    // табло
    if (o.board) {
      const bx = o.board.x - camX * par, by = top + 40, bw = 420, bh = 190;
      ctx.fillStyle = '#ece8dc'; ctx.fillRect(bx + bw / 2 - 10, by + bh, 20, 120);
      ctx.beginPath(); ctx.roundRect(bx - 14, by - 14, bw + 28, bh + 28, 14); ctx.fillStyle = '#26305e'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
      ctx.fillStyle = '#10142a'; ctx.fillRect(bx, by, bw, bh);
      G.text(ctx, o.board.text, bx + bw / 2, by + bh / 2 + 8, { size: 96, align: 'center', baseline: 'middle', color: '#ffd23f', weight: 900, fam: 'Arial Black, Arial', boil: 0 });
    }
    // световая дымка у горизонта трибун (воздушная перспектива)
    const hz = ctx.createLinearGradient(0, top, 0, bot);
    hz.addColorStop(0, m === MOOD.sunset ? 'rgba(255,214,150,0.28)' : 'rgba(210,218,230,0.3)'); hz.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = hz; ctx.fillRect(0, top - 40, W, bot - top + 40);
  }
  // рекламные борта + трава + дорожка; camX параллакс 0.8 / 1.0
  function trackAndBoards(ctx, m, camX, o = {}) {
    const by = o.boardY ?? 600, bh = o.boardH ?? 120, ty = by + bh;
    const pw = 360, off = ((camX * 0.8) % (pw * 2) + pw * 2) % (pw * 2);
    for (let x = -off - pw * 2, i = 0; x < W + pw; x += pw, i++) {
      const id = Math.floor((x + camX * 0.8) / pw);
      const blue = ((id % 2) + 2) % 2 === 0;
      ctx.fillStyle = blue ? '#2f45b5' : '#f4f2ec'; ctx.fillRect(x, by, pw, bh);
      ctx.fillStyle = blue ? '#f4f2ec' : '#2f45b5';
      ctx.beginPath(); ctx.arc(x + 70, by + bh / 2, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = blue ? '#2f45b5' : '#f4f2ec'; ctx.beginPath(); ctx.arc(x + 70, by + bh / 2, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = blue ? '#f4f2ec' : '#2f45b5';
      ctx.fillRect(x + 130, by + bh / 2 - 22, 190, 16); ctx.fillRect(x + 130, by + bh / 2 + 8, 130, 12);
    }
    ctx.fillStyle = '#f2b630'; ctx.fillRect(0, by - 8, W, 10);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, by - 8); ctx.lineTo(W, by - 8); ctx.moveTo(0, ty); ctx.lineTo(W, ty); ctx.stroke();
    ctx.fillStyle = '#4f9a3a'; ctx.fillRect(0, ty, W, 18);
    // дорожка
    const gr = ctx.createLinearGradient(0, ty + 18, 0, H);
    gr.addColorStop(0, o.wet ? '#9a3e36' : '#c4473b'); gr.addColorStop(1, o.wet ? '#7c2e2a' : '#a83a31');
    ctx.fillStyle = gr; ctx.fillRect(0, ty + 18, W, H - ty);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    [ty + 40, ty + 120, ty + 240, ty + 410].forEach((y, i) => { ctx.lineWidth = 4 + i * 2; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); });
    // крапинки покрытия (едут со скоростью камеры — ощущение бега)
    ctx.fillStyle = 'rgba(80,20,20,0.25)';
    for (let i = 0; i < 160; i++) {
      const y = ty + 24 + h(i, 9) * (H - ty), sp = 0.6 + (y - ty) / (H - ty);
      const x = ((h(i, 8) * 2400 - camX * sp) % 2400 + 2400) % 2400 - 200;
      ctx.fillRect(x, y, 26 * sp, 4 * sp);
    }
    return ty;
  }
  function stadium(ctx, mood, camX, t, o = {}) {
    const m = MOOD[mood];
    sky(ctx, m, t);
    stands(ctx, m, camX, t, o);
    return trackAndBoards(ctx, m, camX, o);
  }
  function grade(ctx, mood) { // мягкая цветокоррекция: закат — тёплый свет слева сверху
    ctx.save();
    if (mood === 'sunset') { ctx.globalCompositeOperation = 'soft-light'; const g = ctx.createRadialGradient(300, 80, 50, 300, 80, 1700); g.addColorStop(0, 'rgba(255,200,120,0.55)'); g.addColorStop(1, 'rgba(120,60,90,0.35)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    else { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(205,212,228,0.35)'; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(20,10,30,0.35)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  }
  // ================= плашки (Miko: жёлтая табличка дня + крупные цифры) =================
  function tag(ctx, text, t, t0, col = '#ffd23f') {
    const k = UI.pop(t, t0);
    if (k <= 0) return;
    ctx.save(); ctx.translate(70, 70); ctx.scale(k, k);
    const w = 40 + text.length * 40;
    ctx.beginPath(); ctx.roundRect(0, 0, w, 100, 22); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
    G.text(ctx, text, w / 2, 54, { size: 62, align: 'center', baseline: 'middle', color: INK, weight: 900, fam: 'Arial Black, Arial', boil: 0 });
    ctx.restore();
  }
  function big(ctx, text, x, y, t, t0, o = {}) {
    const k = UI.pop(t, t0);
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(o.rot || -0.03);
    G.text(ctx, text, 0, 0, { size: o.size || 120, align: 'center', baseline: 'middle', color: o.color || '#ffd23f', stroke: INK, strokeW: 16, weight: 900, fam: 'Arial Black, Arial', boil: 0 });
    if (o.sub) G.text(ctx, o.sub, 0, (o.size || 120) * 0.75, { size: (o.size || 120) * 0.45, align: 'center', baseline: 'middle', color: '#ffffff', stroke: INK, strokeW: 10, weight: 900, fam: 'Arial Black, Arial', boil: 0 });
    ctx.restore();
  }
  let BLUR = null;
  function blurred(ctx, k, fn) { // рисует fn в уменьшенный холст и растягивает = мягкое размытие (быстро)
    if (!BLUR) BLUR = G.makeCanvas(Math.round(W / k), Math.round(H / k));
    const b = BLUR.getContext('2d'); b.setTransform(1 / k, 0, 0, 1 / k, 0, 0); b.clearRect(0, 0, W, H); fn(b);
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(BLUR, 0, 0, W, H); ctx.restore();
  }
  function speedLines(ctx, t, n = 7) { // белые штрихи скорости
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) { const y = 380 + h(i, 11) * 560, L = 120 + h(i, 12) * 220, x = ((h(i, 13) * 2400 - t * 2600) % 2400 + 2400) % 2400 - 300; ctx.lineWidth = 5 + h(i, 14) * 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + L, y); ctx.stroke(); }
    ctx.restore();
  }
  const blinkAt = (t, list) => { for (const b of list) { const d = t - b; if (d >= 0 && d < 0.16) return Math.sin((d / 0.16) * Math.PI); } return 0; };
  const UI = globalThis.UI;

  // ================= сцены =================
  const RUN_HZ = 2.6; // шагов-циклов в секунду (бег), трусцой 1.8
  // 1) ДЕНЬ 365: трекинг сбоку, низкая камера, полный стадион ревёт
  function s1(ctx, t) {
    const u = local(t, 's1');
    const camX = t * 620;
    ctx.save();
    const z = 1.0 + 0.06 * u; ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.rotate(-0.035 + 0.02 * u); ctx.translate(-W / 2, -H / 2);
    const ty = stadium(ctx, 'sunset', camX, t, { cheer: 1, board: { x: 1250, text: 'DAY 365' } });
    speedLines(ctx, t);
    Ch.pip(ctx, { x: 820 + Math.sin(t * 1.3) * 30, y: ty + 250, s: 0.95, dir: 1, pose: 'run', phase: t * RUN_HZ * Math.PI * 2, expr: 'angry', t, blink: blinkAt(t, [2.2]), sweat: 0 });
    ctx.restore();
    grade(ctx, 'sunset');
    tag(ctx, 'DAY 365', t, 0.35);
  }
  // 2) «марафон каждый день»: 3/4 спереди, наезд на решительное лицо
  function s2(ctx, t) {
    const u = local(t, 's2'), e = ease.inOutCubic(u);
    const camX = t * 620;
    ctx.save();
    blurred(ctx, 5, (b) => { const zb = 1.5; b.translate(W / 2, H / 2); b.scale(zb, zb); b.translate(-W / 2, -H / 2 - 40); stadium(b, 'sunset', camX, t, { cheer: 1 }); });
    const z = 1 + 0.55 * e; ctx.translate(W * 0.5, H * 0.35); ctx.scale(z, z); ctx.translate(-W * 0.5, -H * 0.35);
    Ch.pip(ctx, { x: 900, y: 1270, s: 1.55, dir: 1, pose: 'run', phase: t * RUN_HZ * Math.PI * 2, expr: 'angry', facing3: 0.22, t, blink: blinkAt(t, [6.0]), shadow: false });
    ctx.restore();
    grade(ctx, 'sunset');
    big(ctx, '42 KM × 365', W / 2, 150, t, 5.0, { size: 110 });
  }
  // 3) REWIND → ДЕНЬ 1: пасмурно, пустые трибуны, Пип согнулся, руки на коленях
  function s3(ctx, t) {
    const u = local(t, 's3'), e = ease.inOutQuad(u);
    ctx.save();
    const z = 1.0 + 0.22 * e; ctx.translate(W * 0.52, H * 0.55); ctx.scale(z, z); ctx.translate(-W * 0.52, -H * 0.55);
    const ty = stadium(ctx, 'overcast', 300, t, { empty: true, density: 0.04, board: { x: 1400, text: 'DAY 1' } });
    Ch.pip(ctx, { x: 960, y: ty + 270, s: 1.0, dir: -1, pose: 'bent', expr: 'exhausted', facing3: 0.5, t, sweat: 1, breath: 0.5 + 0.5 * Math.sin(t * 5.5), blink: blinkAt(t, [10.6]) });
    ctx.restore();
    grade(ctx, 'overcast');
    tag(ctx, 'DAY 1', t, 8.55, '#c9d3e2');
    big(ctx, 'KM 5', W * 0.78, H * 0.6, t, S.ev.km5, { size: 140, color: '#ffffff' });
  }
  // 4) тренер с планшетом даже не смотрит; «Again tomorrow.»
  function s4(ctx, t) {
    const u = local(t, 's4');
    ctx.save();
    let ty = 720;
    blurred(ctx, 3, (b) => { ty = stadium(b, 'overcast', 900, t, { empty: true, density: 0.04 }); });
    Ch.pip(ctx, { x: 1380, y: ty + 200, s: 0.72, dir: -1, pose: 'bent', expr: 'exhausted', facing3: 0.5, t, sweat: 1, breath: 0.5 + 0.5 * Math.sin(t * 5.5) });
    // тренер: крупно слева, смотрит в планшет
    const talking = t > S.ev.again && t < 16.2;
    const mouth = talking ? { open: 0.25 + 0.6 * Math.abs(Math.sin(t * 17)), wide: 0.4, talking: true } : 'flat';
    const cx = 560 + 20 * u, cy = 1500;
    const coachStyle = { outfit: 'hoodie', shirt: '#2f45b5', trim: '#f2b630', hairStyle: 'short', hair: '#5a3a26', skin: '#e0ac85', bottoms: 'pants', pants: '#26305e', headwear: 'cap', headwearColor: '#26305e', build: 'regular' };
    const hands = [[cx + 120 * 2.2 * 0 + 150, cy - 520], [cx + 330, cy - 540]];
    Ch.person(ctx, { x: cx, y: cy, s: 2.3, pose: 'stand', style: coachStyle, eyes: 'sleep', lookY: 1, look: 0.5, brows: 'neutral', mouth, headRot: 0.14, handL: [ (hands[0][0] - cx) / 2.3, (hands[0][1] - cy) / 2.3 ], handR: [ (hands[1][0] - cx) / 2.3, (hands[1][1] - cy) / 2.3 ] });
    // планшет
    ctx.save(); ctx.translate(cx + 250, cy - 560); ctx.rotate(-0.25);
    ctx.beginPath(); ctx.roundRect(-140, -95, 280, 190, 18); ctx.fillStyle = '#20232f'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
    ctx.fillStyle = '#7fd3f0'; ctx.fillRect(-122, -78, 244, 156);
    ctx.fillStyle = '#2f45b5'; for (let i = 0; i < 4; i++) ctx.fillRect(-105, -60 + i * 34, 120 + 60 * h(i, 3), 16);
    ctx.restore();
    ctx.restore();
    grade(ctx, 'overcast');
    tag(ctx, 'DAY 1', t, 12.95, '#c9d3e2');
    if (t > S.ev.again - 0.05) G.bubble(ctx, 'Again tomorrow.', 1000, 240, 700, 420, t, S.ev.again - 0.05, 16.4, { size: 84 });
  }
  // 5) 2600 ккал: трусцой мимо табло-секундомера, пот, табло считает
  function s5(ctx, t) {
    const u = local(t, 's5');
    const camX = 2000 + (t - 16.5) * 380;
    ctx.save();
    const ty = stadium(ctx, 'overcast', camX, t, { empty: true, density: 0.08 });
    // табло-секундомер на поле перед бортом
    const bx = 1150 - (t - 16.5) * 380 * 0.8 + 700, by = 380;
    ctx.save(); ctx.translate(bx, by);
    ctx.fillStyle = '#d6d0c0'; ctx.fillRect(-12, 160, 24, 200); ctx.fillRect(330, 160, 24, 200);
    ctx.beginPath(); ctx.roundRect(-40, -20, 440, 200, 18); ctx.fillStyle = '#2f45b5'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
    ctx.fillStyle = '#10142a'; ctx.fillRect(-22, -2, 404, 164);
    const n = Math.round(Data.count(t, 16.8, 21.0, 0, 2600, ease.outCubic));
    G.text(ctx, String(n), 190, 82, { size: 110, align: 'center', baseline: 'middle', color: '#ffffff', weight: 900, fam: 'Arial Black, Arial', boil: 0 });
    G.text(ctx, 'KCAL', 190, 145, { size: 30, align: 'center', baseline: 'middle', color: '#ffd23f', weight: 900, fam: 'Arial Black, Arial', boil: 0 });
    ctx.restore();
    Ch.pip(ctx, { x: 700, y: ty + 250, s: 0.95, dir: 1, pose: 'jog', phase: t * 1.8 * Math.PI * 2, expr: 'effort', t, sweat: 1, blink: blinkAt(t, [19.4]) });
    ctx.restore();
    grade(ctx, 'overcast');
    big(ctx, '2,600 KCAL', 470, 230, t, S.ev.kcal, { size: 100, sub: '= A WHOLE DAY OF FOOD' });
  }

  const SCENES = { s1, s2, s3, s4, s5 };
  const sceneOf = (t) => Object.entries(S.S).find(([, [a, b]]) => t >= a && t < b)?.[0] || 's5';
  Studio.film({
    fadeOut: 0.5,
    post: { paper: 0, vignette: 0, grain: 0.03 },
    draw(ctx, t) {
      const k = sceneOf(t);
      // тряска на ударах
      const cuts = [S.ev.flash];
      const c = cuts.filter((x) => t >= x).pop();
      const shake = c !== undefined ? 14 * Math.exp(-(t - c) * 7) : 0;
      ctx.save(); ctx.translate(U.noise1(t * 30, 1) * shake, U.noise1(t * 30, 2) * shake);
      SCENES[k](ctx, t);
      ctx.restore();
      // белая вспышка «перемотки»
      if (t >= S.ev.flash && t < S.ev.flash + 0.3) { ctx.fillStyle = `rgba(255,255,255,${1 - (t - S.ev.flash) / 0.3})`; ctx.fillRect(0, 0, W, H); }
      if (t >= S.ev.flash - 0.35 && t < S.ev.flash) { // перемотка: полосы VHS
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        for (let i = 0; i < 8; i++) ctx.fillRect(0, (h(i, Math.floor(t * 30)) * H), W, 6 + h(i, 5) * 20);
      }
    },
  });
})();
