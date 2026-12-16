// Sets — фоны EP8: стадион (сбоку / перспектива спереди-сзади / сверху / общий план чаши),
// погода и время суток (MOOD), комнаты для сцен-диалогов. Всё кодом, яркая палитра Miko.
(function () {
  const W = G.W, H = G.H, INK = '#1b1829';
  const h = (...a) => U.hash(...a);
  const wrap = (x, p) => ((x % p) + p) % p;

  const MOOD = {
    sunset: { sky: ['#ff8a5c', '#ffb871', '#ffe0a3'], cloud: '#fff0d4', stand: '#2b3a7a', standDark: '#1f2b5c', grass: '#4f9a3a', track: ['#d4513f', '#b43c31'], haze: 'rgba(255,200,140,0.32)', sun: '#fff3b0' },
    dawn: { sky: ['#6f86d8', '#f2a3bd', '#ffd8a8'], cloud: '#ffe6f0', stand: '#34458a', standDark: '#25336a', grass: '#4a9640', track: ['#c4473b', '#a83a31'], haze: 'rgba(255,210,220,0.3)' },
    overcast: { sky: ['#97a5ba', '#b9c3d2', '#d4dbe5'], cloud: '#e6eaf0', stand: '#3a4a7e', standDark: '#2a3766', grass: '#5a9048', track: ['#b9483d', '#9c3b33'], haze: 'rgba(210,218,230,0.35)' },
    rain: { sky: ['#5f6d85', '#7f8ca3', '#9aa6ba'], cloud: '#b8c1cf', stand: '#2f3d6c', standDark: '#222d55', grass: '#3f7a3a', track: ['#9a3e36', '#7c2e2a'], haze: 'rgba(150,165,190,0.35)', wet: true },
    day: { sky: ['#2f9bff', '#6cc4ff', '#bfe9ff'], cloud: '#ffffff', stand: '#2f45b5', standDark: '#23348f', grass: '#53b23a', track: ['#e0503d', '#c4402f'], haze: 'rgba(220,240,255,0.25)', sun: '#fffbe0' },
    heat: { sky: ['#ff9d2e', '#ffc84a', '#fff0a0'], cloud: '#fff6d0', stand: '#3a3f8a', standDark: '#2a2f6a', grass: '#8fb03a', track: ['#e85a3a', '#c8452c'], haze: 'rgba(255,220,120,0.4)', sun: '#ffffff' },
    snow: { sky: ['#9fb3d1', '#c7d4e6', '#e6edf6'], cloud: '#f4f7fb', stand: '#3a4a7e', standDark: '#2a3766', grass: '#e9f0f8', track: ['#d98a80', '#c07068'], haze: 'rgba(235,240,250,0.4)', snow: true },
    night: { sky: ['#0b1238', '#18245e', '#2d3a85'], cloud: '#3a4688', stand: '#1c2758', standDark: '#131c44', grass: '#2f6a32', track: ['#8f3530', '#74292a'], haze: 'rgba(90,110,200,0.25)', night: true },
  };
  const CROWD = ['#e35d5b', '#f2b630', '#3fa89b', '#ffffff', '#5b7bd6', '#f08bb0', '#7ac36a', '#ff8a3d', '#c9c4ea', '#2e9c8c', '#ffd23f'];
  const SKINS = ['#f3d2b5', '#e0ac85', '#b97a55', '#8a5a3c', '#f6e0cc', '#6b4430'];
  const DENS = { empty: 0.03, few: 0.14, half: 0.5, full: 0.96 };

  function sky(ctx, m, t, o = {}) {
    const top = o.y0 ?? 0, bot = o.y1 ?? 700;
    const gr = ctx.createLinearGradient(0, top, 0, bot);
    gr.addColorStop(0, m.sky[0]); gr.addColorStop(0.55, m.sky[1]); gr.addColorStop(1, m.sky[2]);
    ctx.fillStyle = gr; ctx.fillRect(-200, top - 400, W + 400, bot - top + 1200);
    if (m.night) { // звёзды + луна
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 60; i++) { const tw = 0.5 + 0.5 * Math.sin(t * 3 + i); ctx.globalAlpha = 0.4 + 0.6 * tw; ctx.fillRect(h(i, 31) * W, top + h(i, 32) * 300, 3, 3); }
      ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(1560, top + 120, 54, 0, Math.PI * 2); ctx.fillStyle = '#fff6d8'; ctx.fill();
      ctx.beginPath(); ctx.arc(1585, top + 105, 50, 0, Math.PI * 2); ctx.fillStyle = m.sky[0]; ctx.fill();
    } else if (m.sun) {
      const g = ctx.createRadialGradient(330, top + 140, 10, 330, top + 140, 260); g.addColorStop(0, m.sun); g.addColorStop(0.25, 'rgba(255,250,220,0.8)'); g.addColorStop(1, 'rgba(255,250,220,0)');
      ctx.fillStyle = g; ctx.fillRect(0, top - 200, 800, 700);
    }
    ctx.save(); ctx.globalAlpha = m.night ? 0.35 : 0.75; ctx.fillStyle = m.cloud;
    for (let i = 0; i < 9; i++) {
      const x = wrap(h(i, 1) * 2600 - t * 14 - (o.camX || 0) * 0.05, 2600) - 350, y = top + 40 + h(i, 2) * 220, w = 260 + h(i, 3) * 420;
      ctx.beginPath(); ctx.ellipse(x, y, w / 2, 14 + h(i, 4) * 16, -0.05, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  function lightTowers(ctx, m, camX, top) {
    if (!m.night) return;
    for (let i = 0; i < 4; i++) {
      const x = wrap(i * 640 + 200 - camX * 0.2, 2560) - 300;
      ctx.fillStyle = '#2a2f55'; ctx.fillRect(x - 6, top - 260, 12, 240);
      ctx.fillStyle = '#fffbe6'; ctx.beginPath(); ctx.roundRect(x - 50, top - 300, 100, 46, 8); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
      const g = ctx.createRadialGradient(x, top - 277, 10, x, top - 277, 260); g.addColorStop(0, 'rgba(255,250,220,0.55)'); g.addColorStop(1, 'rgba(255,250,220,0)');
      ctx.fillStyle = g; ctx.fillRect(x - 260, top - 540, 520, 520);
    }
  }
  // трибуны с толпой (вид сбоку); camX — сдвиг камеры (параллакс 0.35)
  function stands(ctx, m, camX, t, o = {}) {
    const top = o.top ?? 150, bot = o.bot ?? 600, par = 0.35, dens = DENS[o.crowd || 'half'] ?? 0.5, cheer = o.cheer ?? (dens > 0.9 ? 1 : dens > 0.4 ? 0.4 : 0);
    lightTowers(ctx, m, camX, top);
    ctx.fillStyle = m.standDark; ctx.beginPath(); ctx.moveTo(-50, top + 40); ctx.lineTo(W + 50, top); ctx.lineTo(W + 50, bot); ctx.lineTo(-50, bot); ctx.fill();
    ctx.fillStyle = m.snow ? '#ffffff' : '#e9e4d6'; ctx.fillRect(-50, top - 34, W + 100, 22);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(-60, top - 34, W + 120, 22);
    for (let i = 0; i < 6; i++) {
      const x = wrap(i * 420 + 80 - camX * par * 0.8, 2520) - 200, y = top - 34;
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 90); ctx.stroke();
      const wv = Math.sin(t * 6 + i) * 6;
      ctx.fillStyle = ['#3fa89b', '#f2b630', '#e35d5b'][i % 3]; ctx.beginPath(); ctx.moveTo(x, y - 90); ctx.lineTo(x + 46, y - 80 + wv); ctx.lineTo(x, y - 64); ctx.fill(); ctx.stroke();
    }
    const rows = 12;
    for (let r = 0; r < rows; r++) {
      const y = top + 34 + r * ((bot - top - 40) / rows);
      ctx.fillStyle = r % 2 ? m.stand : m.standDark; ctx.fillRect(-50, y + 14, W + 100, (bot - top) / rows - 14);
      const gap = 30 + r * 1.2, off = wrap(camX * par, gap);
      for (let x = -gap - off; x < W + gap; x += gap) {
        const id = Math.floor((x + camX * par) / gap + 0.5);
        const filled = h(id, r, 7) < dens;
        if (!filled) { if (dens < 0.6) { ctx.fillStyle = '#3d63c9'; ctx.fillRect(x - 11, y + 10, 22, 14); } continue; }
        const jump = cheer * Math.max(0, Math.sin(t * (7 + h(id, r) * 4) + h(id, r, 3) * 6)) * 10;
        const cy = y - jump;
        ctx.fillStyle = CROWD[Math.floor(h(id, r, 1) * CROWD.length)];
        ctx.fillRect(x - 11, cy - 4, 22, 26);
        ctx.fillStyle = SKINS[Math.floor(h(id, r, 2) * SKINS.length)];
        ctx.beginPath(); ctx.arc(x, cy - 12, 9, 0, Math.PI * 2); ctx.fill();
        if (cheer > 0.3 && h(id, r, 4) < 0.4) { ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 9, cy); ctx.lineTo(x - 16, cy - 26); ctx.moveTo(x + 9, cy); ctx.lineTo(x + 16, cy - 26); ctx.stroke(); }
        if (m.night && h(id, r, 5) < 0.06 && cheer > 0.3) { ctx.fillStyle = '#fffbd0'; ctx.beginPath(); ctx.arc(x + 14, cy - 30, 4, 0, Math.PI * 2); ctx.fill(); } // фонарики телефонов
      }
    }
    if (o.board) {
      const bx = o.board.x - camX * par, by = top + 40, bw = 420, bh = 190;
      ctx.fillStyle = '#ece8dc'; ctx.fillRect(bx + bw / 2 - 10, by + bh, 20, 120);
      ctx.beginPath(); ctx.roundRect(bx - 14, by - 14, bw + 28, bh + 28, 14); ctx.fillStyle = '#26305e'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
      ctx.fillStyle = '#10142a'; ctx.fillRect(bx, by, bw, bh);
      G.text(ctx, o.board.text, bx + bw / 2, by + bh / 2 + 8, { size: 96, align: 'center', baseline: 'middle', color: '#ffd23f', weight: 900, fam: 'Arial Black, Arial', boil: 0 });
    }
    ctx.fillStyle = m.haze; ctx.fillRect(-50, top - 40, W + 100, bot - top + 40);
  }
  function trackSide(ctx, m, camX, o = {}) {
    const by = o.boardY ?? 600, bh = 120, ty = by + bh;
    const pw = 360, off = wrap(camX * 0.8, pw * 2);
    for (let x = -off - pw * 2; x < W + pw; x += pw) {
      const id = Math.floor((x + camX * 0.8) / pw + 0.5);
      const blue = ((id % 2) + 2) % 2 === 0;
      const c1 = blue ? '#2f45b5' : '#f4f2ec', c2 = blue ? '#f4f2ec' : '#2f45b5';
      ctx.fillStyle = c1; ctx.fillRect(x, by, pw, bh);
      ctx.fillStyle = c2; ctx.beginPath(); ctx.arc(x + 70, by + bh / 2, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c1; ctx.beginPath(); ctx.arc(x + 70, by + bh / 2, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c2; ctx.fillRect(x + 130, by + bh / 2 - 22, 190, 16); ctx.fillRect(x + 130, by + bh / 2 + 8, 130, 12);
    }
    ctx.fillStyle = '#f2b630'; ctx.fillRect(-50, by - 8, W + 100, 10);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-50, by - 8); ctx.lineTo(W + 50, by - 8); ctx.moveTo(-50, ty); ctx.lineTo(W + 50, ty); ctx.stroke();
    ctx.fillStyle = m.grass; ctx.fillRect(-50, ty, W + 100, 18);
    const gr = ctx.createLinearGradient(0, ty + 18, 0, ty + 700);
    gr.addColorStop(0, m.track[0]); gr.addColorStop(1, m.track[1]);
    ctx.fillStyle = gr; ctx.fillRect(-50, ty + 18, W + 100, H + 1400 - ty);
    ctx.strokeStyle = m.snow ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.9)';
    [ty + 40, ty + 120, ty + 240, ty + 410, ty + 640].forEach((y, i) => { ctx.lineWidth = 4 + i * 2; ctx.beginPath(); ctx.moveTo(-50, y); ctx.lineTo(W + 50, y); ctx.stroke(); });
    ctx.fillStyle = m.snow ? 'rgba(255,255,255,0.8)' : 'rgba(80,20,20,0.25)';
    for (let i = 0; i < 160; i++) {
      const y = ty + 24 + h(i, 9) * (H + 200 - ty), sp = 0.6 + (y - ty) / (H - ty);
      const x = wrap(h(i, 8) * 2400 - camX * sp, 2400) - 200;
      ctx.fillRect(x, y, (m.snow ? 60 : 26) * sp, (m.snow ? 10 : 4) * sp);
    }
    if (m.wet) { // лужи с бликами
      for (let i = 0; i < 7; i++) { const y = ty + 60 + h(i, 21) * 300, x = wrap(h(i, 22) * 2600 - camX, 2600) - 300; ctx.fillStyle = 'rgba(190,210,240,0.35)'; ctx.beginPath(); ctx.ellipse(x, y, 160, 18, 0, 0, Math.PI * 2); ctx.fill(); }
    }
    return ty;
  }
  // вид сбоку: возвращает y верхнего края дорожки
  function side(ctx, mood, camX, t, o = {}) {
    const m = MOOD[mood] || MOOD.day;
    sky(ctx, m, t, { camX });
    stands(ctx, m, camX, t, o);
    return trackSide(ctx, m, camX, o);
  }

  // ---------- перспектива вдоль прямой (камера спереди/сзади бегуна) ----------
  // dir: +1 камера едет вперёд (сзади бегуна, мир набегает), -1 — камера пятится перед бегуном
  function persp(ctx, mood, t, o = {}) {
    const m = MOOD[mood] || MOOD.day;
    const vx = W / 2 + (o.vx || 0), hy = o.hy ?? 420, f = 900, hc = 1.25;
    const speed = (o.speed ?? 7) * (o.dir ?? 1);
    const P = (x, y, z) => [vx + (f * x) / z, hy + (f * (hc - y)) / z];
    sky(ctx, m, t, { y1: hy + 40 });
    lightTowers(ctx, m, 0, hy - 60);
    // дальние трибуны за полем (полоса у горизонта)
    const dens = DENS[o.crowd || 'half'] ?? 0.5;
    ctx.fillStyle = m.standDark; ctx.fillRect(-50, hy - 120, W + 100, 124);
    ctx.fillStyle = m.snow ? '#fff' : '#e9e4d6'; ctx.fillRect(-50, hy - 132, W + 100, 14);
    for (let r = 0; r < 6; r++) for (let i = 0; i < 160; i++) { if (h(i, r, 41) > dens) continue; const x = i * 12.5 - 20 + (r % 2) * 6, y = hy - 110 + r * 18; ctx.fillStyle = CROWD[Math.floor(h(i, r, 42) * CROWD.length)]; ctx.fillRect(x, y + (o.cheer ? Math.max(0, Math.sin(t * 9 + i)) * -4 : 0), 8, 10); }
    ctx.fillStyle = m.haze; ctx.fillRect(-50, hy - 135, W + 100, 140);
    // земля: поле слева, дорожка, борт и трибуна справа
    ctx.fillStyle = m.grass; ctx.fillRect(-50, hy, W + 100, H - hy + 50);
    const zN = 1.2, zF = 400, xl = -4.2, xr = 4.0;
    const poly = (pts, col) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
    const tg = ctx.createLinearGradient(0, hy, 0, H); tg.addColorStop(0, m.track[1]); tg.addColorStop(1, m.track[0]);
    poly([P(xl, 0, zN), P(xl, 0, zF), P(xr, 0, zF), P(xr, 0, zN)], tg);
    ctx.strokeStyle = m.snow ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.92)';
    for (let k = 0; k <= 6; k++) { const x = xl + (k / 6) * (xr - xl); const a = P(x, 0, zN), b = P(x, 0, zF); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    // крапинки / метки, едущие на камеру
    const per = 3, off = wrap(t * speed, per);
    ctx.fillStyle = m.snow ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.35)';
    for (let i = 0; i < 70; i++) {
      const z = zN + wrap(h(i, 51) * 60 - t * speed, 60); if (z < zN) continue;
      const p = P(xl + h(i, 52) * (xr - xl), 0, z), s = 26 / z;
      ctx.fillRect(p[0] - s * 2, p[1], s * 4, Math.max(1, s * 0.6));
    }
    for (let z = zN + per - off; z < 80; z += per) { const a = P(xl, 0, z), b = P(xl - 0.3, 0, z); ctx.fillStyle = '#ffffff'; ctx.fillRect(a[0] - 4, a[1], Math.max(2, b[0] - a[0]), Math.max(2, 18 / z)); }
    // борт (реклама) справа
    const bx = xr + 0.25, bh = 1.0;
    for (let z = zN + wrap(-t * speed, 4) - 4; z < 120; z += 4) {
      const z1 = Math.max(zN * 0.6, z), z2 = z + 4, id = Math.floor((z - wrap(-t * speed, 4) + t * speed) / 4 + 0.5);
      const a = P(bx, 0, z1), b = P(bx, bh, z1), c = P(bx, bh, z2), d = P(bx, 0, z2);
      poly([a, b, c, d], ((id % 2) + 2) % 2 ? '#2f45b5' : '#f4f2ec');
    }
    // трибуна справа: ряды уходят к горизонту
    const rows = 9;
    for (let r = rows - 1; r >= 0; r--) {
      const x = bx + 1.0 + r * 0.9, y0 = bh + 0.4 + r * 0.7;
      const a = P(x, y0, zN * 0.5), b = P(x, y0, zF), c = P(x + 0.9, y0 + 0.7, zF), d = P(x + 0.9, y0 + 0.7, zN * 0.5);
      poly([a, b, c, d], r % 2 ? m.stand : m.standDark);
      for (let i = 0; i < 90; i++) {
        const z = 2 + wrap(i * 0.9 - t * speed, 81);
        const id = Math.floor((i * 0.9 - t * speed - (z - 2)) / 81 + 0.5) * 97 + i;
        if (h(id, r, 61) > dens) continue;
        const jump = o.cheer ? Math.max(0, Math.sin(t * 8 + i + r)) * 0.15 : 0;
        const p = P(x + 0.45, y0 + 0.35 + jump, z), s = 260 / z;
        if (p[0] > W + 60 || s < 1.2) continue;
        ctx.fillStyle = CROWD[Math.floor(h(id, r, 62) * CROWD.length)]; ctx.fillRect(p[0] - s * 0.5, p[1] - s * 0.4, s, s * 1.2);
        ctx.fillStyle = SKINS[Math.floor(h(id, r, 63) * SKINS.length)]; ctx.beginPath(); ctx.arc(p[0], p[1] - s * 0.75, s * 0.42, 0, Math.PI * 2); ctx.fill();
      }
    }
    // туман глубины
    const fog = ctx.createLinearGradient(0, hy - 10, 0, hy + 140); fog.addColorStop(0, m.haze); fog.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = fog; ctx.fillRect(-50, hy - 10, W + 100, 150);
    return { P, hy, vx };
  }

  // ---------- вид сверху (дрон): дорожка горизонтально, едет влево ----------
  function top(ctx, mood, camX, t, o = {}) {
    const m = MOOD[mood] || MOOD.day, dens = DENS[o.crowd || 'half'] ?? 0.5;
    ctx.fillStyle = m.grass; ctx.fillRect(-100, -100, W + 200, H + 200);
    ctx.fillStyle = m.snow ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.07)';
    for (let i = -1; i < 12; i++) { const x = wrap(-camX * 1 + i * 400, 4800) - 400; ctx.fillRect(x, -100, 200, 380); }
    const y0 = 260, y1 = 820;
    ctx.fillStyle = m.track[0]; ctx.fillRect(-100, y0, W + 200, y1 - y0);
    ctx.strokeStyle = m.snow ? 'rgba(255,255,255,0.6)' : '#ffffff'; ctx.lineWidth = 6;
    for (let k = 0; k <= 6; k++) { const y = y0 + (k / 6) * (y1 - y0); ctx.beginPath(); ctx.moveTo(-100, y); ctx.lineTo(W + 100, y); ctx.stroke(); }
    ctx.fillStyle = m.snow ? 'rgba(255,255,255,0.85)' : 'rgba(80,20,20,0.25)';
    for (let i = 0; i < 120; i++) { const x = wrap(h(i, 71) * 2400 - camX, 2400) - 200, y = y0 + h(i, 72) * (y1 - y0); ctx.fillRect(x, y, m.snow ? 40 : 22, m.snow ? 10 : 5); }
    if (m.wet) for (let i = 0; i < 6; i++) { const x = wrap(h(i, 73) * 2600 - camX, 2600) - 300, y = y0 + 40 + h(i, 74) * 480; ctx.fillStyle = 'rgba(190,210,240,0.35)'; ctx.beginPath(); ctx.ellipse(x, y, 140, 50, 0, 0, Math.PI * 2); ctx.fill(); }
    // финишная/стартовая полоса в клетку
    if (o.finish) { const x = o.finish - camX; for (let i = 0; i < 28; i++) for (let j = 0; j < 2; j++) { ctx.fillStyle = (i + j) % 2 ? '#fff' : INK; ctx.fillRect(x + j * 20, y0 + i * 20, 20, 20); } }
    // борт + головы зрителей сверху
    ctx.fillStyle = '#2f45b5'; ctx.fillRect(-100, y1, W + 200, 30);
    ctx.fillStyle = '#f2b630'; ctx.fillRect(-100, y1 + 30, W + 200, 8);
    ctx.fillStyle = m.standDark; ctx.fillRect(-100, y1 + 38, W + 200, 400);
    for (let r = 0; r < 6; r++) for (let x = -60 - wrap(camX * 1.05, 34); x < W + 60; x += 34) {
      const id = Math.floor((x + camX * 1.05) / 34 + 0.5); if (h(id, r, 75) > dens) continue;
      const y = y1 + 64 + r * 36, jump = o.cheer ? Math.max(0, Math.sin(t * 9 + id)) * 0.2 : 0;
      ctx.fillStyle = CROWD[Math.floor(h(id, r, 76) * CROWD.length)]; ctx.beginPath(); ctx.ellipse(x, y + 6, 15, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = ['#1a1414', '#4a2a1a', '#7a4a2a', '#f5d04a', '#c0392b'][Math.floor(h(id, r, 77) * 5)]; ctx.beginPath(); ctx.arc(x, y, 10 * (1 + jump), 0, Math.PI * 2); ctx.fill();
    }
    return { y0, y1 };
  }

  // ---------- общий план: чаша стадиона с высоты ----------
  function bowl(ctx, mood, t, o = {}) {
    const m = MOOD[mood] || MOOD.day, dens = DENS[o.crowd || 'half'] ?? 0.5;
    sky(ctx, m, t, { y1: 300 });
    const cx = W / 2, cy = 640, ax = 1150, ay = 430;
    // внешний корпус
    ctx.beginPath(); ctx.ellipse(cx, cy + 40, ax + 160, ay + 140, 0, 0, Math.PI * 2); ctx.fillStyle = '#e9e4d6'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
    // трибуны кольцами
    for (let r = 0; r < 10; r++) {
      const k = 1 - r * 0.035;
      ctx.beginPath(); ctx.ellipse(cx, cy + 30 - r * 4, (ax + 140) * k, (ay + 120) * k, 0, 0, Math.PI * 2); ctx.fillStyle = r % 2 ? m.stand : m.standDark; ctx.fill();
      const n = Math.round(150 * k);
      for (let i = 0; i < n; i++) {
        if (h(i, r, 81) > dens) continue;
        const a = (i / n) * Math.PI * 2, jump = o.cheer ? Math.max(0, Math.sin(t * 9 + i * 0.7)) * 3 : 0;
        const x = cx + Math.cos(a) * (ax + 125) * k, y = cy + 30 - r * 4 + Math.sin(a) * (ay + 108) * k - jump;
        ctx.fillStyle = CROWD[Math.floor(h(i, r, 82) * CROWD.length)]; ctx.fillRect(x - 4, y - 4, 9, 9);
      }
    }
    lightTowers(ctx, m, 0, 300);
    // дорожка + поле
    ctx.beginPath(); ctx.ellipse(cx, cy + 20, ax - 120, ay - 90, 0, 0, Math.PI * 2); ctx.fillStyle = m.track[0]; ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.stroke();
    for (let k = 1; k <= 4; k++) { ctx.beginPath(); ctx.ellipse(cx, cy + 20, ax - 120 - k * 22, ay - 90 - k * 13, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(cx, cy + 20, ax - 230, ay - 158, 0, 0, Math.PI * 2); ctx.fillStyle = m.grass; ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 12; i++) ctx.fillRect(cx - 1000 + i * 170, 0, 85, H); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(cx, cy + 20, 120, 70, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy + 20 - (ay - 158)); ctx.lineTo(cx, cy + 20 + ay - 158); ctx.stroke();
    // финиш
    ctx.fillStyle = '#fff'; ctx.fillRect(cx + 120, cy + 20 + ay - 158, 14, 98);
    ctx.fillStyle = m.haze; ctx.fillRect(0, 0, W, H);
    // точка на дорожке: угол a (0 = справа, π/2 = ближняя прямая)
    return (a, lane = 2) => [cx + Math.cos(a) * (ax - 130 - lane * 22), cy + 20 + Math.sin(a) * (ay - 98 - lane * 13)];
  }

  // =================== КОМНАТЫ / ЛОКАЦИИ (мир 1920×1080, пол FY) ===================
  const FY = 940;
  function wallPaper(ctx, c1, c2, stripe) { ctx.fillStyle = c1; ctx.fillRect(-400, -400, W + 800, FY + 400); if (stripe) { ctx.fillStyle = c2; for (let x = -400; x < W + 400; x += 120) ctx.fillRect(x, -400, 50, FY + 400); } }
  function floor(ctx, c1, c2, boards = true) {
    ctx.fillStyle = c1; ctx.fillRect(-400, FY - 10, W + 800, H + 400);
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-400, FY - 10); ctx.lineTo(W + 400, FY - 10); ctx.stroke();
    if (boards) { ctx.strokeStyle = c2; ctx.lineWidth = 4; for (let y = FY + 30; y < H + 300; y += 40 + (y - FY) * 0.3) { ctx.beginPath(); ctx.moveTo(-400, y); ctx.lineTo(W + 400, y); ctx.stroke(); } }
  }
  function box(ctx, x, y, w, hh, col, r = 10, lw = 6) { ctx.beginPath(); ctx.roundRect(x, y, w, hh, r); ctx.fillStyle = col; ctx.fill(); if (lw) { ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.stroke(); } }
  function windowFrame(ctx, x, y, w, hh, m, t) {
    box(ctx, x - 14, y - 14, w + 28, hh + 28, '#ffffff', 8);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, hh); ctx.clip();
    const g = ctx.createLinearGradient(0, y, 0, y + hh); g.addColorStop(0, m.sky[0]); g.addColorStop(1, m.sky[2]); ctx.fillStyle = g; ctx.fillRect(x, y, w, hh);
    if (m.night) { ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(x + w * 0.7, y + hh * 0.3, 26, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = 'rgba(40,50,90,0.5)'; for (let i = 0; i < 6; i++) ctx.fillRect(x + i * w / 6, y + hh * (0.55 + h(i, 91) * 0.2), w / 6 - 6, hh);
    ctx.restore();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x + w / 2 - 6, y, 12, hh); ctx.fillRect(x, y + hh / 2 - 6, w, 12);
  }
  const ROOMS = {
    school(ctx, m, t) {
      sky(ctx, m, t, { y1: 600 });
      box(ctx, 120, 160, 1680, 520, '#d0624a', 6); // кирпичное здание
      ctx.fillStyle = 'rgba(0,0,0,0.08)'; for (let y = 180; y < 680; y += 34) for (let x = 130 + ((y / 34) % 2) * 30; x < 1790; x += 60) ctx.fillRect(x, y, 52, 4);
      for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { box(ctx, 200 + i * 200, 230 + j * 190, 120, 120, '#9fd8f5', 4, 5); ctx.fillStyle = '#fff'; ctx.fillRect(255 + i * 200, 230 + j * 190, 8, 120); }
      box(ctx, 760, 110, 400, 90, '#f2b630', 12); G.text(ctx, 'SCHOOL', 960, 158, { size: 60, align: 'center', baseline: 'middle', color: INK, weight: 900, fam: 'Arial Black, Arial', boil: 0 });
      ctx.fillStyle = m.grass; ctx.fillRect(-400, 680, W + 800, 140);
      ctx.fillStyle = '#ffffff'; for (let i = 0; i < 30; i++) ctx.fillRect(-400 + i * 100, 700, 6, 100); // забор
      ctx.fillRect(-400, 700, W + 800, 6); ctx.fillRect(-400, 750, W + 800, 6);
      const g = ctx.createLinearGradient(0, 820, 0, H); g.addColorStop(0, m.track[0]); g.addColorStop(1, m.track[1]);
      ctx.fillStyle = g; ctx.fillRect(-400, 820, W + 800, H + 400);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; [850, 960, 1100].forEach((y) => { ctx.beginPath(); ctx.moveTo(-400, y); ctx.lineTo(W + 400, y); ctx.stroke(); });
      // финишная арка
      box(ctx, 1500, 520, 24, 420, '#ffffff', 4, 5); box(ctx, 1840, 520, 24, 420, '#ffffff', 4, 5); box(ctx, 1490, 500, 384, 70, '#e23b3b', 10);
      G.text(ctx, 'FINISH', 1682, 537, { size: 44, align: 'center', baseline: 'middle', color: '#fff', weight: 900, fam: 'Arial Black, Arial', boil: 0 });
    },
    busstop(ctx, m, t) {
      sky(ctx, m, t, { y1: 700 });
      const cols = ['#f2b630', '#5b7bd6', '#e35d5b', '#3fa89b', '#f08bb0', '#ff8a3d'];
      for (let i = 0; i < 7; i++) { const x = -200 + i * 330, hh = 380 + h(i, 101) * 220; box(ctx, x, 700 - hh, 300, hh, cols[i % 6], 6); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) box(ctx, x + 30 + c * 90, 700 - hh + 40 + r * 90, 56, 56, m.night ? '#ffe9a0' : '#bfe6ff', 4, 4); }
      ctx.fillStyle = '#b9b4c4'; ctx.fillRect(-400, 700, W + 800, 140); // тротуар
      ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 4; for (let x = -400; x < W + 400; x += 120) { ctx.beginPath(); ctx.moveTo(x, 700); ctx.lineTo(x - 40, 840); ctx.stroke(); }
      ctx.fillStyle = '#3a3d4a'; ctx.fillRect(-400, 840, W + 800, 600); // дорога
      ctx.fillStyle = '#ffd23f'; for (let x = -400; x < W + 400; x += 220) ctx.fillRect(x, 990, 120, 14);
      ctx.fillStyle = '#d6d2de'; ctx.fillRect(-400, 836, W + 800, 14);
      // остановка
      box(ctx, 1260, 420, 20, 420, '#8d93a8', 4, 5); box(ctx, 1640, 420, 20, 420, '#8d93a8', 4, 5);
      box(ctx, 1230, 400, 460, 40, '#3fa89b', 8); ctx.fillStyle = 'rgba(190,230,255,0.45)'; ctx.fillRect(1280, 440, 360, 300); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(1280, 440, 360, 300);
      box(ctx, 1700, 380, 16, 460, '#8d93a8', 4, 5); ctx.beginPath(); ctx.arc(1708, 380, 52, 0, Math.PI * 2); ctx.fillStyle = '#2f45b5'; ctx.fill(); ctx.stroke();
      G.text(ctx, 'BUS', 1708, 382, { size: 38, align: 'center', baseline: 'middle', color: '#fff', weight: 900, fam: 'Arial Black, Arial', boil: 0 });
    },
    door(ctx, m, t) {
      sky(ctx, m, t, { y1: 600 });
      box(ctx, 260, 120, 1400, 900, '#7fb0d9', 0, 0);
      ctx.fillStyle = 'rgba(0,0,0,0.08)'; for (let y = 140; y < 940; y += 46) ctx.fillRect(260, y, 1400, 6); // сайдинг
      ctx.beginPath(); ctx.moveTo(200, 140); ctx.lineTo(960, -120); ctx.lineTo(1720, 140); ctx.closePath(); ctx.fillStyle = '#b8473c'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
      // дверь (открыта: тёплый свет)
      box(ctx, 820, 360, 300, 580, m.night || m.sky[0] === MOOD.dawn.sky[0] ? '#ffcf7a' : '#ffe9b5', 6);
      ctx.save(); ctx.beginPath(); ctx.moveTo(820, 360); ctx.lineTo(720, 330); ctx.lineTo(720, 970); ctx.lineTo(820, 940); ctx.closePath(); ctx.fillStyle = '#c0392b'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
      box(ctx, 540, 380, 200, 200, '#ffe9a0', 6); box(ctx, 1200, 380, 200, 200, '#ffe9a0', 6);
      // фонарь над дверью + свет
      box(ctx, 948, 300, 24, 40, '#2a2f45', 4, 4); ctx.beginPath(); ctx.arc(960, 350, 16, 0, Math.PI * 2); ctx.fillStyle = '#fff6c8'; ctx.fill();
      if (m.night) { const g = ctx.createRadialGradient(960, 400, 20, 960, 600, 700); g.addColorStop(0, 'rgba(255,230,150,0.45)'); g.addColorStop(1, 'rgba(255,230,150,0)'); ctx.fillStyle = g; ctx.fillRect(200, 200, 1500, 900); }
      ctx.fillStyle = '#9a8f86'; ctx.fillRect(-400, FY - 10, W + 800, 400); box(ctx, 700, FY - 40, 520, 40, '#b8ada3', 4, 5);
      ctx.fillStyle = m.grass; ctx.fillRect(-400, FY - 30, 700, 30); ctx.fillRect(1620, FY - 30, 800, 30);
      box(ctx, 820, FY - 20, 280, 26, '#c9504a', 8, 4); // коврик
    },
    kitchen(ctx, m, t) {
      wallPaper(ctx, '#ffe7a8', '#fff2c8', true);
      ctx.fillStyle = '#ffffff'; for (let y = 380; y < 620; y += 40) for (let x = -400; x < W + 400; x += 40) { ctx.fillStyle = ((x + y) / 40) % 2 ? '#e8f4ff' : '#ffffff'; ctx.fillRect(x, y, 40, 40); }
      windowFrame(ctx, 760, 120, 400, 240, m, t);
      box(ctx, 120, 120, 260, 720, '#dfe6ee', 16); box(ctx, 120, 120, 260, 260, '#dfe6ee', 16); ctx.fillStyle = '#9aa3b2'; ctx.fillRect(340, 260, 12, 70); ctx.fillRect(340, 420, 12, 90); // холодильник
      box(ctx, -60, 620, 2040, 40, '#c97a4a', 4); box(ctx, 1400, 660, 520, 280, '#5b7bd6', 6);
      // стол с тарелками пасты
      box(ctx, 600, 780, 820, 30, '#a3643f', 8); box(ctx, 640, 810, 24, 130, '#8a5232', 4, 5); box(ctx, 1360, 810, 24, 130, '#8a5232', 4, 5);
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(1150, 770 - i * 18, 90, 20, 0, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); }
      ctx.beginPath(); ctx.ellipse(1150, 690, 70, 34, 0, Math.PI, 0); ctx.fillStyle = '#f7c948'; ctx.fill(); ctx.stroke(); ctx.fillStyle = '#d9472b'; ctx.beginPath(); ctx.arc(1150, 672, 18, 0, Math.PI * 2); ctx.fill();
      floor(ctx, '#d79b6b', '#bd7f52');
    },
    stairs(ctx, m, t) {
      wallPaper(ctx, '#bde3d8', '#a9d6c9', true);
      for (let i = 0; i < 9; i++) { const x = 300 + i * 150, y = 160 + i * 90; box(ctx, x, y, 2000, 90, i % 2 ? '#c98a5a' : '#d79b6b', 0, 5); }
      ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(300, 60); ctx.lineTo(1700, 900); ctx.stroke();
      for (let i = 0; i < 10; i++) { ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(300 + i * 150, 60 + i * 90); ctx.lineTo(300 + i * 150, 160 + i * 90); ctx.stroke(); }
      box(ctx, 120, 260, 200, 260, '#f2b630', 6); ctx.fillStyle = '#e35d5b'; ctx.beginPath(); ctx.arc(220, 390, 60, 0, Math.PI * 2); ctx.fill();
      floor(ctx, '#d79b6b', '#bd7f52');
    },
    hall(ctx, m, t) { // ванная: кафель + унитаз
      wallPaper(ctx, '#9fd8f5', '#9fd8f5');
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; for (let y = 0; y < FY; y += 80) { ctx.beginPath(); ctx.moveTo(-400, y); ctx.lineTo(W + 400, y); ctx.stroke(); } for (let x = -400; x < W + 400; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, FY); ctx.stroke(); }
      box(ctx, 1240, 540, 200, 260, '#ffffff', 24); box(ctx, 1200, 760, 300, 80, '#ffffff', 30); box(ctx, 1250, 830, 200, 110, '#ffffff', 20); // унитаз
      box(ctx, 400, 300, 20, 180, '#c9c9cf', 4, 4); box(ctx, 330, 300, 160, 230, '#e35d5b', 10); // полотенце
      box(ctx, 700, 200, 260, 320, '#e8f4ff', 20); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(740, 240, 30, 200); // зеркало
      floor(ctx, '#ffffff', '#d8dde6');
    },
    clinic(ctx, m, t) {
      wallPaper(ctx, '#bff0e6', '#d4f6ef', true);
      box(ctx, 160, 160, 380, 300, '#ffffff', 12); // плакат сердца
      ctx.save(); ctx.translate(350, 310); ctx.scale(2.2, 2.2); ctx.beginPath(); ctx.moveTo(0, 30); ctx.bezierCurveTo(-60, -10, -30, -60, 0, -30); ctx.bezierCurveTo(30, -60, 60, -10, 0, 30); ctx.fillStyle = '#e35d5b'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
      box(ctx, 1380, 160, 420, 260, '#20232f', 14); ctx.strokeStyle = '#5ef08a'; ctx.lineWidth = 6; ctx.beginPath(); // монитор ЭКГ
      for (let x = 0; x < 380; x += 4) { const p = wrap(x + t * 240, 190) / 190; const y = p > 0.45 && p < 0.5 ? -70 : p > 0.5 && p < 0.55 ? 40 : 0; x ? ctx.lineTo(1400 + x, 300 + y) : ctx.moveTo(1400 + x, 300 + y); } ctx.stroke();
      box(ctx, 680, 640, 520, 60, '#5b7bd6', 16); box(ctx, 700, 700, 20, 240, '#9aa3b2', 4, 5); box(ctx, 1160, 700, 20, 240, '#9aa3b2', 4, 5); box(ctx, 700, 610, 140, 40, '#ffffff', 14);
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(-400, 560, W + 800, 10);
      floor(ctx, '#e9eef3', '#cdd6e0');
    },
    bedroom(ctx, m, t) {
      wallPaper(ctx, '#c9c4ea', '#d6d2f0', true);
      windowFrame(ctx, 1240, 140, 420, 300, m, t);
      box(ctx, 220, 160, 220, 300, '#f2b630', 8); G.text(ctx, '42', 330, 310, { size: 110, align: 'center', baseline: 'middle', color: INK, weight: 900, fam: 'Arial Black, Arial', boil: 0 }); // постер
      box(ctx, 520, 200, 160, 200, '#3fa89b', 8);
      floor(ctx, '#b07a52', '#93623f');
      // кровать
      box(ctx, 360, 560, 40, 380, '#8a5232', 8); box(ctx, 360, 720, 1180, 160, '#a3643f', 10); box(ctx, 380, 640, 1140, 110, '#ffffff', 30);
      box(ctx, 1600, 760, 180, 180, '#a3643f', 8); box(ctx, 1640, 700, 90, 60, '#20232f', 8, 5); // тумбочка + будильник
      G.text(ctx, m.night ? '23:40' : '5:00', 1685, 732, { size: 30, align: 'center', baseline: 'middle', color: '#ff4d4d', weight: 900, fam: 'Arial Black, Arial', boil: 0 });
    },
    street(ctx, m, t) {
      sky(ctx, m, t, { y1: 700 });
      for (let i = 0; i < 6; i++) { const x = -200 + i * 400, hh = 300 + h(i, 111) * 260; box(ctx, x, 720 - hh, 340, hh, ['#2a3266', '#33306a', '#24305a'][i % 3], 4, 5); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (h(i, r, c) < 0.4) box(ctx, x + 40 + c * 100, 720 - hh + 40 + r * 90, 50, 50, '#ffd27a', 4, 3); if (m.snow || true) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 6, 714 - hh, 352, 16); } }
      ctx.fillStyle = '#dfe6f2'; ctx.fillRect(-400, 720, W + 800, 400); // снег на тротуаре
      ctx.fillStyle = '#c9d3e6'; for (let i = 0; i < 20; i++) { ctx.beginPath(); ctx.ellipse(h(i, 112) * W, 760 + h(i, 113) * 300, 80, 12, 0, 0, Math.PI * 2); ctx.fill(); }
      // фонарь и конус света
      box(ctx, 1180, 250, 26, 700, '#2a2f45', 6, 5); ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(1193, 260); ctx.quadraticCurveTo(1193, 200, 1100, 210); ctx.stroke(); box(ctx, 1040, 200, 120, 40, '#2a2f45', 10, 5);
      const g = ctx.createLinearGradient(0, 240, 0, FY); g.addColorStop(0, 'rgba(255,230,150,0.55)'); g.addColorStop(1, 'rgba(255,230,150,0.12)');
      ctx.beginPath(); ctx.moveTo(1060, 240); ctx.lineTo(1140, 240); ctx.lineTo(1450, FY + 20); ctx.lineTo(750, FY + 20); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
      ctx.beginPath(); ctx.ellipse(1100, FY + 10, 360, 50, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,235,170,0.4)'; ctx.fill();
    },
  };
  // стадион как «комната» для сцен-диалогов (track / stadium / bleachers)
  function stadiumRoom(ctx, mood, t, crowd) {
    const ty = side(ctx, mood, 0, t, { crowd, top: 100, bot: 560, boardY: 560 });
    return ty;
  }
  function bleachers(ctx, mood, t, crowd) { // крупно трибуна: ряды сидений, люди сзади
    const m = MOOD[mood] || MOOD.day, dens = DENS[crowd || 'half'] ?? 0.5;
    sky(ctx, m, t, { y1: 200 });
    for (let r = 0; r < 8; r++) {
      const y = -100 + r * 120;
      ctx.fillStyle = r % 2 ? m.stand : m.standDark; ctx.fillRect(-400, y, W + 800, 120);
      for (let x = -360 + (r % 2) * 40; x < W + 400; x += 80) {
        box(ctx, x - 30, y + 70, 60, 36, '#3d63c9', 8, 3);
        const id = Math.round(x / 80);
        if (h(id, r, 121) < dens && r < 6) {
          const jump = dens > 0.9 ? Math.max(0, Math.sin(t * 8 + id + r)) * 12 : 0;
          ctx.fillStyle = CROWD[Math.floor(h(id, r, 122) * CROWD.length)]; ctx.beginPath(); ctx.roundRect(x - 24, y + 20 - jump, 48, 60, 14); ctx.fill();
          ctx.fillStyle = SKINS[Math.floor(h(id, r, 123) * SKINS.length)]; ctx.beginPath(); ctx.arc(x, y - jump, 22, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    ctx.fillStyle = m.haze; ctx.fillRect(-400, -400, W + 800, FY + 400);
    // перила первого ряда
    ctx.fillStyle = '#f2b630'; ctx.fillRect(-400, 860, W + 800, 18); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(-410, 860, W + 820, 18);
    for (let x = -400; x < W + 400; x += 160) { ctx.fillStyle = '#d6d0c0'; ctx.fillRect(x, 878, 14, 200); }
    ctx.fillStyle = m.standDark; ctx.fillRect(-400, 960, W + 800, 400);
  }
  function room(ctx, set, mood, t, o = {}) {
    const m = MOOD[mood] || MOOD.day;
    if (set === 'stadium') return stadiumRoom(ctx, mood, t, o.crowd || 'full');
    if (set === 'track') return stadiumRoom(ctx, mood, t, o.crowd || 'few');
    if (set === 'bleachers') { bleachers(ctx, mood, t, o.crowd || 'half'); return FY; }
    (ROOMS[set] || ROOMS.school)(ctx, m, t);
    return FY;
  }
  // цветокоррекция по настроению (поверх всего кадра, без фильтров)
  function grade(ctx, mood) {
    ctx.save();
    if (mood === 'sunset') { ctx.globalCompositeOperation = 'soft-light'; const g = ctx.createRadialGradient(300, 80, 50, 300, 80, 1700); g.addColorStop(0, 'rgba(255,190,110,0.6)'); g.addColorStop(1, 'rgba(140,60,100,0.35)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    else if (mood === 'dawn') { ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(255,170,200,0.35)'; ctx.fillRect(0, 0, W, H); }
    else if (mood === 'overcast') { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(210,216,230,0.35)'; ctx.fillRect(0, 0, W, H); }
    else if (mood === 'rain') { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(160,175,205,0.45)'; ctx.fillRect(0, 0, W, H); }
    else if (mood === 'heat') { ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(255,160,40,0.45)'; ctx.fillRect(0, 0, W, H); }
    else if (mood === 'snow') { ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(170,200,255,0.35)'; ctx.fillRect(0, 0, W, H); }
    else if (mood === 'night') { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(80,95,170,0.55)'; ctx.fillRect(0, 0, W, H); }
    else if (mood === 'day') { ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(255,240,200,0.18)'; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, mood === 'night' ? 'rgba(5,5,30,0.5)' : 'rgba(20,10,30,0.3)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  }
  globalThis.Sets = { MOOD, side, persp, top, bowl, room, grade, sky, FY, box, CROWD, SKINS, DENS };
})();
