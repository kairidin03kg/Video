// EP8 10 мин: монтаж по timeline (кадры из SCRIPT10.txt), плашки DAY / KM, вспышки на склейках.
(function () {
  const W = G.W, H = G.H, INK = '#1b1829';
  const S = globalThis.SCORE, SH = S.SHOTS;
  const { clamp, ease } = U;
  function shotAt(t) { let lo = 0, hi = SH.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (SH[m].t0 <= t) lo = m; else hi = m - 1; } return lo; }
  // когда менялся день / км (для поп-анимации и счётчика)
  const dayStart = [], kmFrom = [];
  SH.forEach((sh, i) => {
    const prev = SH[i - 1];
    dayStart[i] = prev && prev.day === sh.day ? dayStart[i - 1] : sh.t0;
    kmFrom[i] = prev && prev.km === sh.km ? kmFrom[i - 1] : { t: sh.t0, from: prev ? +prev.km || 0 : +sh.km || 0 };
  });
  function dayTag(ctx, text, t, t0) {
    const k = UI.pop(t, t0, 0.32, 2.4); if (k <= 0) return;
    const fresh = clamp(1 - (t - t0) / 1.2);
    ctx.save(); ctx.translate(60, 54); ctx.scale(k * (1 + 0.25 * fresh), k * (1 + 0.25 * fresh)); ctx.rotate(-0.03);
    const w = 60 + text.length * 44;
    ctx.beginPath(); ctx.roundRect(0, 0, w, 108, 24); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke();
    G.text(ctx, text, w / 2, 58, { size: 66, align: 'center', baseline: 'middle', color: INK, weight: 900, fam: 'Arial Black, Arial', boil: 0 });
    ctx.restore();
  }
  function kmTag(ctx, km, t) {
    const s = Math.round(km).toLocaleString('en-US') + ' KM';
    ctx.save(); ctx.translate(W - 60, 54); ctx.rotate(0.02);
    const w = 60 + s.length * 36;
    ctx.beginPath(); ctx.roundRect(-w, 0, w, 96, 24); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke();
    G.text(ctx, s, -w / 2, 52, { size: 54, align: 'center', baseline: 'middle', color: INK, weight: 900, fam: 'Arial Black, Arial', boil: 0 });
    ctx.restore();
  }
  Studio.film({
    post: { paper: 0, vignette: 0, grain: 0.02 },
    fadeOut: 0.8,
    draw(ctx, t) {
      const i = shotAt(t), sh = SH[i];
      Story.drawShot(ctx, t, sh);
      const tm = sh.p.tmpl;
      // плашки
      if (tm !== 'sci' && tm !== 'phone' && tm !== 'stat' && sh.day !== '') dayTag(ctx, 'DAY ' + sh.day, t, dayStart[i]);
      if (tm === 'run' && sh.km !== '' && +sh.km > 0) { const kf = kmFrom[i]; const v = kf.from + (+sh.km - kf.from) * ease.outCubic(clamp((t - kf.t) / 1.5)); kmTag(ctx, v, t); }
      // вспышка на склейке (fx=flash) и короткая белая на смене раздела
      const first = !sh.p.cut;
      if ((sh.p.fx || '').includes('flash') && first) { const k = clamp(1 - (t - sh.t0) / 0.35); if (k > 0) { ctx.fillStyle = `rgba(255,255,255,${k})`; ctx.fillRect(0, 0, W, H); } }
      const prev = SH[i - 1];
      if (prev && prev.sec !== sh.sec) { const k = clamp(1 - (t - sh.t0) / 0.22); if (k > 0) { ctx.fillStyle = `rgba(255,255,255,${k * 0.85})`; ctx.fillRect(0, 0, W, H); } }
      // вход в начало ролика из чёрного
      if (t < 0.25) { ctx.fillStyle = `rgba(0,0,0,${1 - t / 0.25})`; ctx.fillRect(0, 0, W, H); }
    },
  });
})();
