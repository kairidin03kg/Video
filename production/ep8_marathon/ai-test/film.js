// AI-тест: кадры — картинки OpenAI (assets/*.png), всё движение — кодом:
// камера (наезд/панорама + толчок на склейке), бег (покачивание), тряска, линии скорости, конфетти,
// вспышки, «перемотка», флешбэк-тон, плашки DAY / KM, большие слова на ударах голоса.
(function () {
  const W = G.W, H = G.H, INK = '#1b1829', YEL = '#ffd23f';
  const { clamp, lerp, ease, hash } = U;
  const IMG = {};
  const P = (z, x = 0.5, y = 0.5) => ({ z, x, y });
  // [t0, картинка, камера от, камера до, эффекты]
  const E = [
    [0.00, 's01_aerial', P(1.35, 0.5, 0.42), P(1.08, 0.5, 0.5), 'in'],
    [1.30, 's02_shoes', P(1.12, 0.45, 0.6), P(1.3, 0.55, 0.6), 'run shake'],
    [2.60, 's03_low', P(1.05, 0.5, 0.45), P(1.28, 0.5, 0.4), 'run'],
    [4.48, 's04_marker', P(1.2, 0.38, 0.5), P(1.2, 0.62, 0.5), 'run'],
    [6.37, 's05_crowd', P(1.02, 0.5, 0.5), P(1.22, 0.42, 0.5), 'confetti'],
    [7.82, 's05_crowd', P(1.55, 0.72, 0.42), P(1.4, 0.6, 0.48), 'confetti'],
    [9.28, 's06_fans', P(1.05, 0.5, 0.5), P(1.22, 0.5, 0.45), 'confetti'],
    [10.73, 's06_fans', P(1.7, 0.4, 0.35), P(1.85, 0.4, 0.3), 'confetti'],
    [12.18, 's07_face', P(1.0, 0.5, 0.5), P(1.2, 0.5, 0.45), 'slow'],
    [13.28, 's08_side', P(1.08, 0.5, 0.5), P(1.2, 0.45, 0.5), 'run'],
    [14.90, 's08_side', P(1.65, 0.3, 0.4), P(1.75, 0.32, 0.38), 'run'],
    [16.53, 's09_blaze', P(1.05, 0.5, 0.45), P(1.25, 0.5, 0.4), 'run'],
    [18.16, 's09_blaze', P(1.5, 0.5, 0.38), P(1.2, 0.5, 0.45), 'run'],
    [19.79, 's10_kick', P(1.3, 0.5, 0.5), P(1.05, 0.5, 0.5), 'shake speed'],
    [20.93, 's11_gone', P(1.05, 0.5, 0.5), P(1.3, 0.55, 0.42), 'run'],
    [22.07, 's12_knee', P(1.1, 0.5, 0.5), P(1.3, 0.5, 0.55), 'run pulse'],
    [23.70, 's02_shoes', P(1.6, 0.5, 0.55), P(1.4, 0.5, 0.6), 'run'],
    [25.33, 's14_pain', P(1.05, 0.5, 0.45), P(1.25, 0.5, 0.4), 'run'],
    [26.97, 's15_map', P(1.45, 0.78, 0.5), P(1.3, 0.62, 0.5), ''],
    [28.60, 's15_map', P(1.3, 0.62, 0.5), P(1.08, 0.3, 0.5), 'stat'],
    [31.86, 's16_wide', P(1.05, 0.5, 0.5), P(1.2, 0.5, 0.55), 'slow'],
    [33.81, 's16_wide', P(1.7, 0.4, 0.6), P(2.0, 0.4, 0.62), 'slow'],
    [35.75, 's17_smile', P(1.0, 0.5, 0.5), P(1.15, 0.5, 0.45), 'slow glow'],
    [36.97, 's18_burst', P(1.35, 0.5, 0.5), P(1.05, 0.5, 0.5), 'flash shake speed'],
    [38.37, 's19_calendar', P(1.1, 0.5, 0.5), P(1.35, 0.5, 0.5), 'spin'],
    [39.78, 's19_calendar', P(1.5, 0.45, 0.5), P(1.2, 0.55, 0.5), 'words'],
    [41.20, 's03_low', P(1.25, 0.5, 0.45), P(1.45, 0.5, 0.42), 'words dim'],
    [44.02, 's20_collapse', P(1.05, 0.5, 0.5), P(1.2, 0.45, 0.55), 'flash past'],
    [45.91, 's20_collapse', P(1.8, 0.4, 0.6), P(1.95, 0.4, 0.6), 'past'],
    [47.79, 's20_collapse', P(1.5, 0.75, 0.45), P(1.15, 0.6, 0.5), 'past'],
    [49.67, 's21_intro', P(1.15, 0.5, 0.45), P(1.05, 0.5, 0.5), 'rewind'],
    [51.42, 's21_intro', P(1.6, 0.5, 0.35), P(1.7, 0.5, 0.33), ''],
    [53.17, 's22_chase', P(1.08, 0.5, 0.5), P(1.25, 0.55, 0.5), 'run'],
    [54.93, 's22_chase', P(1.6, 0.4, 0.45), P(1.4, 0.55, 0.45), 'run'],
    [56.68, 's23_missed', P(1.05, 0.5, 0.5), P(1.2, 0.4, 0.55), 'shake'],
  ];
  const NAMES = [...new Set(E.map((e) => e[1]))];
  function segAt(t) { let i = 0; while (i + 1 < E.length && E[i + 1][0] <= t) i++; return i; }

  // ---- картинка с камерой: cover-fit, зум z вокруг точки (x, y), сдвиг dx/dy и поворот ----
  function drawImg(ctx, img, cam, dx = 0, dy = 0, rot = 0) {
    if (!img) { ctx.fillStyle = '#334'; ctx.fillRect(0, 0, W, H); return; }
    const cover = Math.max(W / img.width, H / img.height) * cam.z;
    const iw = img.width * cover, ih = img.height * cover;
    const ox = clamp(W / 2 - cam.x * iw, W - iw, 0), oy = clamp(H / 2 - cam.y * ih, H - ih, 0);
    ctx.save();
    ctx.translate(W / 2 + dx, H / 2 + dy); ctx.rotate(rot); ctx.translate(-W / 2, -H / 2);
    ctx.drawImage(img, ox, oy, iw, ih);
    ctx.restore();
  }
  const camAt = (e, t, t1) => {
    const u = ease.inOutQuad(clamp((t - e[0]) / Math.max(0.01, t1 - e[0])));
    // толчок на склейке: кадр входит чуть крупнее и «садится» за 0.3 с
    const kick = 1 + 0.07 * (1 - ease.outCubic(clamp((t - e[0]) / 0.3)));
    return { z: lerp(e[2].z, e[3].z, u) * kick, x: lerp(e[2].x, e[3].x, u), y: lerp(e[2].y, e[3].y, u) };
  };
  function shakeAt(t, t0, amp, dur = 0.5) {
    const k = clamp(1 - (t - t0) / dur); if (k <= 0) return [0, 0, 0];
    const f = Math.floor(t * 48);
    return [(hash(f, 1) - 0.5) * amp * k, (hash(f, 2) - 0.5) * amp * k, (hash(f, 3) - 0.5) * 0.012 * k];
  }

  // ---- оверлеи ----
  function speedLines(ctx, t, a = 1) {
    const f = Math.floor(t * 24);
    ctx.save(); ctx.globalAlpha = 0.55 * a; ctx.strokeStyle = '#fff';
    for (let i = 0; i < 46; i++) {
      const ang = hash(i, f, 7) * Math.PI * 2, r0 = 520 + hash(i, f, 8) * 300, r1 = r0 + 260 + hash(i, f, 9) * 500;
      ctx.lineWidth = 2 + hash(i, f, 10) * 6;
      ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(ang) * r0, H / 2 + Math.sin(ang) * r0 * 0.62);
      ctx.lineTo(W / 2 + Math.cos(ang) * r1, H / 2 + Math.sin(ang) * r1 * 0.62); ctx.stroke();
    }
    ctx.restore();
  }
  const CONF = ['#ffd23f', '#ff4d6d', '#3fa9f5', '#7ed957', '#ffffff', '#b46bff'];
  function confetti(ctx, t, t0) {
    ctx.save();
    for (let i = 0; i < 90; i++) {
      const sp = 220 + hash(i, 3) * 260, x0 = hash(i, 1) * W, y = ((hash(i, 2) * (H + 200) + (t - t0 + 3) * sp) % (H + 200)) - 100;
      const x = x0 + Math.sin(t * (1.5 + hash(i, 4) * 2) + i) * 40, rot = t * (2 + hash(i, 5) * 4) + i;
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, Math.abs(Math.cos(rot * 1.3)) + 0.15);
      ctx.fillStyle = CONF[i % CONF.length]; ctx.fillRect(-9, -5, 18, 10); ctx.restore();
    }
    ctx.restore();
  }
  function vignette(ctx, a = 0.45) {
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.05);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function flash(ctx, t, t0, d = 0.35, a = 1) { if (t < t0) return; const k = clamp(1 - (t - t0) / d); if (k > 0) { ctx.fillStyle = `rgba(255,255,255,${k * a})`; ctx.fillRect(0, 0, W, H); } }
  // флешбэк: приглушить цвет (композит saturation дешёвый) + тёплый тон + полосы плёнки
  function pastTone(ctx, t) {
    ctx.save();
    ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'rgba(128,128,128,0.55)'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(255,190,120,0.45)'; ctx.fillRect(0, 0, W, H);
    ctx.restore();
    const f = Math.floor(t * 12);
    ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#fff';
    for (let i = 0; i < 3; i++) ctx.fillRect(hash(f, i) * W, 0, 2, H);
    ctx.restore();
  }
  function rewindFx(ctx, t, t0) {
    const k = clamp(1 - (t - t0) / 0.9); if (k <= 0) return;
    const f = Math.floor(t * 30);
    ctx.save();
    for (let i = 0; i < 7; i++) { const y = hash(f, i, 5) * H; ctx.fillStyle = `rgba(255,255,255,${0.25 * k})`; ctx.fillRect(0, y, W, 4 + hash(f, i, 6) * 18); }
    ctx.globalAlpha = k;
    G.text(ctx, '◀◀  REWIND', W - 90, 110, { size: 64, align: 'right', baseline: 'middle', color: '#fff', weight: 900, fam: 'Arial Black, Arial', boil: 0, stroke: INK, strokeW: 10 });
    ctx.restore();
  }
  // плашка (DAY / KM / подписи): жёлтая или белая карточка с обводкой, «поп» на входе
  function tag(ctx, text, x, y, t, t0, { fill = YEL, size = 66, align = 'left', rot = -0.03 } = {}) {
    const k = UI.pop(t, t0, 0.32, 2.4); if (k <= 0) return;
    const fresh = clamp(1 - (t - t0) / 1.2), s = k * (1 + 0.2 * fresh);
    ctx.save(); ctx.font = `900 ${size}px Arial Black, Arial`;
    const w = ctx.measureText(text).width + size * 1.1, h = size * 1.62;
    ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); if (align === 'right') ctx.translate(-w, 0);
    ctx.beginPath(); ctx.roundRect(0, 0, w, h, h * 0.24); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke();
    G.text(ctx, text, w / 2, h * 0.54, { size, align: 'center', baseline: 'middle', color: INK, weight: 900, fam: 'Arial Black, Arial', boil: 0 });
    ctx.restore();
  }
  // большое слово по центру: удар (масштаб 1.6 → 1), обводка, тень
  function bigWord(ctx, text, t, t0, { y = H / 2, size = 190, color = '#fff', sub = '' } = {}) {
    if (t < t0) return;
    const u = clamp((t - t0) / 0.22), s = lerp(1.7, 1, ease.outCubic(u)), a = clamp(u * 2);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, y); ctx.scale(s, s); ctx.rotate(-0.02);
    G.text(ctx, text, 6, 10, { size, align: 'center', baseline: 'middle', color: 'rgba(0,0,0,0.45)', weight: 900, fam: 'Arial Black, Arial', boil: 0 });
    G.text(ctx, text, 0, 0, { size, align: 'center', baseline: 'middle', color, weight: 900, fam: 'Arial Black, Arial', boil: 0, stroke: INK, strokeW: 18 });
    if (sub) G.text(ctx, sub, 0, size * 0.78, { size: size * 0.42, align: 'center', baseline: 'middle', color: YEL, weight: 900, fam: 'Arial Black, Arial', boil: 0, stroke: INK, strokeW: 10 });
    ctx.restore();
  }
  const fmt = (v) => Math.round(v).toLocaleString('en-US');

  Studio.film({
    post: { paper: 0, vignette: 0, grain: 0.025 },
    fadeOut: 0.3,
    async init() {
      for (const n of NAMES) {
        try { IMG[n] = await Studio.loadImage('assets/' + n + '.png'); }
        catch (e) { try { IMG[n] = await Studio.loadImage('ph/' + n + '.png'); } catch (e2) { IMG[n] = null; } }
      }
    },
    draw(ctx, t) {
      const i = segAt(t), e = E[i], t1 = i + 1 < E.length ? E[i + 1][0] : SCORE.DURATION, fx = e[4];
      const cam = camAt(e, t, t1);
      let dx = 0, dy = 0, rot = 0;
      if (fx.includes('run')) { dy = Math.sin(t * Math.PI * 2 * 2.6) * 7; rot = Math.sin(t * Math.PI * 2 * 1.3) * 0.004; }
      if (fx.includes('slow')) { dy = Math.sin(t * 1.4) * 4; }
      if (fx.includes('spin')) rot = Math.sin((t - e[0]) * 1.6) * 0.03;
      if (fx.includes('shake')) { const s = shakeAt(t, e[0], 46, 0.6); dx += s[0]; dy += s[1]; rot += s[2]; }
      if (fx.includes('pulse')) { const s = shakeAt(t, e[0] + 0.2, 20, 0.5); dx += s[0]; dy += s[1]; }
      // удары на словах EVERY / SINGLE / DAY и на 365 MARATHONS
      const HITS = [40.32, 41.09, 41.88, 42.62];
      for (const h of HITS) if (t >= h && t < h + 0.4) { const s = shakeAt(t, h, 34, 0.35); dx += s[0]; dy += s[1]; }
      ctx.fillStyle = '#111'; ctx.fillRect(0, 0, W, H);
      drawImg(ctx, IMG[e[1]], cam, dx, dy, rot);

      if (fx.includes('past')) pastTone(ctx, t);
      if (fx.includes('pulse')) { const p = 0.5 + 0.5 * Math.sin((t - e[0]) * 9); ctx.fillStyle = `rgba(255,40,30,${0.08 + 0.12 * p})`; ctx.fillRect(0, 0, W, H); }
      if (fx.includes('glow')) { const g = ctx.createRadialGradient(W / 2, H * 0.4, 50, W / 2, H * 0.4, H * 0.9); g.addColorStop(0, 'rgba(255,220,140,0.35)'); g.addColorStop(1, 'rgba(255,220,140,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
      if (fx.includes('speed')) speedLines(ctx, t, clamp(1 - (t - e[0]) / (t1 - e[0]) * 0.5));
      if (fx.includes('confetti')) confetti(ctx, t, 6.37);
      if (fx.includes('dim') || (t >= 40.2 && t < 44.02)) { ctx.fillStyle = `rgba(10,8,30,${0.45 * clamp((t - 40.2) / 0.2)})`; ctx.fillRect(0, 0, W, H); }
      vignette(ctx, fx.includes('past') ? 0.6 : 0.42);

      // ---- плашки и слова ----
      if (t >= 2.66 && t < 40.2) tag(ctx, 'DAY 365', 60, 54, t, 2.66);
      if (t >= 4.59 && t < 28.6) {
        const v = 40 + ease.outCubic(clamp((t - 4.59) / 1.0)) * 1;
        tag(ctx, fmt(v) + ' KM', W - 60, 54, t, 4.59, { fill: '#fff', size: 56, align: 'right', rot: 0.02 });
      }
      if (t >= 13.4 && t < 16.4) tag(ctx, 'BLAZE', W * 0.2, H * 0.72, t, 13.6, { fill: '#ff5a4d', size: 58, rot: -0.05 });
      if (t >= 27.8 && t < 31.86) {
        tag(ctx, 'NEW YORK → LA', W / 2 - 330, 60, t, 27.8, { fill: '#fff', size: 58 });
        if (t >= 28.6) {
          const v = 15401 * ease.outCubic(clamp((t - 28.6) / 1.4));
          bigWord(ctx, fmt(v) + ' KM', t, 28.6, { y: H * 0.52, size: 170, color: YEL });
        }
        if (t >= 30.08) bigWord(ctx, '×4', t, 30.08, { y: H * 0.78, size: 150, color: '#fff' });
      }
      if (t >= 40.32 && t < 41.09) bigWord(ctx, 'EVERY.', t, 40.32);
      if (t >= 41.09 && t < 41.88) bigWord(ctx, 'SINGLE.', t, 41.09);
      if (t >= 41.88 && t < 42.62) bigWord(ctx, 'DAY.', t, 41.88, { color: YEL, size: 240 });
      if (t >= 42.62 && t < 44.02) bigWord(ctx, '365 MARATHONS', t, 42.62, { size: 150, color: YEL, sub: 'IN A ROW' });
      if (t >= 44.02 && t < 49.67) tag(ctx, '365 DAYS EARLIER', 60, 54, t, 44.15, { fill: '#fff', size: 54 });
      if (fx.includes('rewind')) rewindFx(ctx, t, e[0]);
      if (t >= 50.9 && t < 53.17) {
        tag(ctx, 'PIP', W * 0.12, H * 0.66, t, 50.95, { size: 92, rot: -0.04 });
        if (t >= 52.2) tag(ctx, 'AGE 17', W * 0.12 + 20, H * 0.66 + 160, t, 52.2, { fill: '#fff', size: 52, rot: 0.03 });
      }
      if (t >= 56.68) tag(ctx, 'MISSED IT', W - 60, H - 200, t, 57.0, { fill: '#ff5a4d', size: 70, align: 'right', rot: 0.04 });

      // ---- вспышки ----
      if (fx.includes('flash')) flash(ctx, t, e[0], 0.45);
      if (fx.includes('rewind')) flash(ctx, t, e[0], 0.2, 0.7);
      for (const h of HITS) flash(ctx, t, h, 0.12, 0.35);
      if (t < 0.3) { ctx.fillStyle = `rgba(0,0,0,${1 - t / 0.3})`; ctx.fillRect(0, 0, W, H); }
    },
  });
})();
