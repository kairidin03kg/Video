// ЧАСТЬ 1: холодное открытие + День 1 (0:00–1:07)
(function () {
  const { S, T, C, tag, word, hit, rex, brick, sam, mom, wristAt, breath, W, H, INK, YEL } = Film;
  const { P } = SetKit, PI = Math.PI, { clamp, ease, lerp, hash } = U;

  // ---- холодное открытие: гора над головой ----
  const hero = (s, o = {}) => rex(960, 965, s, 'overhead', { o: { expr: o.expr || 'determined', shake: o.shake || 0 } });
  const mountainOver = (a, w = 1500, h = 720, drop = null) => (ctx, tl, t) => {
    const wl = wristAt(a, tl, t, -1), wr = wristAt(a, tl, t, 1);
    let by = Math.min(wl[1], wr[1]) - 120 * a.s;
    if (drop) by += drop(tl);
    Props.mountain(ctx, 960, by, w, h, t, { seed: 3 });
    Props.debris(ctx, 960 - w * 0.4, 960 + w * 0.4, by + 60, tl + 3, 5, 30);
  };
  {
    const a = hero(0.42);
    S(T(0), 'sunset', { A: [a], under: mountainOver(a), cam: C(1.0, 960, 560, 1.14, 960, 600), fx: 'rumble embers', key: [960, 700] });
  }
  {
    const a = hero(1.0, { expr: 'determined' });
    S(0.52, 'sunset', { A: [a], under: mountainOver(a, 2600, 900), cam: C(1.9, 960, 520, 2.15, 960, 470), fx: 'rumble embers', key: [1100, 500] });
  }
  S(1, 'sunset', { // ноги проваливаются, трещины
    A: [rex(960, 965, 1.0, 'overhead', { o: { shake: 3 } })],
    under: (ctx, tl) => { Props.cracks(ctx, 960, 975, tl - 0.3, 2, 900); },
    fg: (ctx, tl) => { Props.dust(ctx, 960, 980, tl - 0.3, 380); },
    cam: C(2.4, 960, 800, 2.7, 960, 830), fx: 'rumble', key: [1180, 700],
  });
  tag(1, 5, 'DAY 3,650');
  {
    const a = hero(0.3);
    S(2, 'sunset', { A: [a], under: mountainOver(a), cam: C(1.0, 960, 540, 1.04, 960, 520), fx: 'embers', key: [1180, 660] });
  }
  { // бросок горы: она уходит вниз за горизонт, удар
    const a = rex(960, 965, 0.3, (tl) => ({ ...Anim.ANIM.overhead(tl, {}), armL: [PI + lerp(0.5, 1.2, clamp(tl / 0.4)), PI + 0.3, 'open'], armR: [PI - lerp(0.5, 1.2, clamp(tl / 0.4)), PI - 0.3, 'open'] }));
    S(T(9.75), 'sunset', {
      A: [a], cam: C(1.05, 960, 560, 1.0, 960, 560),
      under: (ctx, tl, t) => {
        const fall = clamp(tl / 0.55); const by = lerp(560, 1500, fall * fall), x = lerp(960, 1450, fall);
        if (tl < 0.6) { ctx.save(); ctx.translate(x, 0); ctx.rotate(fall * 0.3); ctx.translate(-x, 0); Props.mountain(ctx, x, by, 1500, 720, t); ctx.restore(); }
        Props.cracks(ctx, 1450, 900, tl - 0.55, 7, 1300, 0.12);
      },
      fg: (ctx, tl) => { Props.dust(ctx, 1450, 880, tl - 0.55, 900, '170,120,100', 30); },
      key: [1180, 660], fx: 'embers',
    });
    hit(T(10.32), { amp: 70, dur: 0.9, flash: 0.7 });
  }
  S(T(11.35), 'sunset', { A: [rex(960, 965, 1.0, 'hands')], cam: C(2.5, 960, 640, 2.7, 960, 630), key: [1200, 560], fx: 'embers' });

  // ---- кухня: мама тянется к руке ----
  const kitchenFg = (broken) => (ctx) => SetKit.table(ctx, broken);
  S(3, 'kitchen', {
    kick: true,
    A: [mom(700, 930, 1.0, 'reach', { o: { dur: 0.9 } }), rex(1220, 930, 1.0, 'pullAway', { flip: true, o: { from: 1.1 } })],
    fg: kitchenFg(0), cam: C(1.55, 960, 560, 1.7, 980, 560), key: [960, 300],
  });
  S(4, 'kitchen', { A: [rex(1000, 930, 1.0, 'stand', { p: { expr: 'sad', look: [-0.3, 0.3], wet: 0.9 } })], fg: kitchenFg(0), cam: C(2.7, 1000, 470, 3.3, 1000, 460), key: [900, 300] });
  word(4.55, 1.3, '+1%', { color: YEL, size: 230, y: 860 });

  // ---- перемотка в прошлое ----
  S(5, 'gym', { v: 'dark', A: [rex(780, 945, 1.0, 'liftFail', { prop: Props.bar({ floor: true }) })], cam: C(1.3, 900, 560, 1.0, 960, 540), fx: 'rewind past', roll: (tl) => Math.sin(tl * 3) * 0.02 * clamp(1 - tl) });
  tag(5, 6, '10 YEARS EARLIER', { fill: '#fff' });
  S(6, 'gym', { A: [rex(960, 945, 1.0, 'liftFail', { prop: Props.bar({ floor: true }) })], cam: C(1.7, 960, 640, 1.9, 960, 640), key: [900, 300] });

  // ---- ДЕНЬ 1 ----
  tag(7, 13, 'DAY 1');
  S(7, 'gym', {
    A: [sam(1260, 945, 0.95, 'sitChair', { flip: true }), rex(1720, 945, 0.95, 'walk', { flip: true, vx: -170 })],
    under: (ctx) => { Props.armchair(ctx, 1290, 945); }, fg: (ctx) => Props.mug(ctx, 1225, 770, 1),
    cam: C(1.0, 960, 540, 1.12, 1100, 560), key: [900, 300],
  });
  S(8, 'gym', { A: [rex(960, 945, 1.0, 'stand', { p: { expr: 'determined', look: [0, 0.8] }, prop: Props.bar({ floor: true }) })], cam: C(1.6, 960, 700, 1.8, 960, 690) });
  word(8, 1.85, '20 KG', { y: 820, size: 170 });
  S(9, 'gym', { // вставка: кулаки на грифе трясутся
    draw: (ctx, tl) => {
      const sh = (hash(Math.floor(tl * 30), 1) - 0.5) * 10;
      ctx.fillStyle = 'rgba(10,10,18,0.55)'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = INK; ctx.lineWidth = 70; ctx.beginPath(); ctx.moveTo(-50, 560 + sh); ctx.lineTo(W + 50, 560 + sh); ctx.stroke();
      ctx.strokeStyle = '#b9bec8'; ctx.lineWidth = 54; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-50, 548 + sh); ctx.lineTo(W + 50, 548 + sh); ctx.stroke();
      for (let x = -40; x < W; x += 26) { ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, 536 + sh); ctx.lineTo(x + 14, 584 + sh); ctx.stroke(); }
      Props.bigFist(ctx, 640 + sh, 560 + sh, 1.6); Props.bigFist(ctx, 1280 - sh, 560 + sh, 1.6, { flip: true });
      for (let i = 0; i < 6; i++) { const ph = (tl * 1.3 + i * 0.37) % 1; ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - ph)})`; ctx.beginPath(); ctx.ellipse(500 + i * 180, 380 + ph * 400, 6, 10, 0, 0, PI * 2); ctx.fill(); }
    },
    cam: C(1.4, 960, 700, 1.5, 960, 700), grade: { cool: '#6070a0' },
  });
  S(9.42, 'gym', { A: [rex(960, 945, 1.0, 'liftFail', { prop: Props.bar({ floor: true }) })], cam: C(2.8, 960, 560, 3.1, 960, 560) });
  S(10, 'gym', { // сзади кто-то смеётся: Брик в воротах
    A: [rex(760, 945, 0.9, (tl) => tl < 0.5 ? Anim.ANIM.liftFail(tl, {}) : { ...Anim.POSE.squat, view: 'three', expr: 'surprised', look: [1, -0.2] }, { prop: Props.bar({ floor: true }) }),
      brick(1680, 945, 0.95, 'laugh', { flip: true, p: { colors: { top: '#3c4048', topSh: '#2a2c33' } } })],
    cam: C(1.0, 1100, 560, 1.12, 1200, 560), key: [1500, 600],
  });
  S(11, 'gym', { A: [brick(1100, 960, 1.3, 'laugh', { flip: true, talk: 'BRICK' })], cam: C(2.0, 1100, 420, 2.2, 1100, 420), key: [1300, 500] });
  S(11.55, 'gym', { A: [rex(900, 945, 1.0, 'blush')], cam: C(2.6, 900, 500, 2.9, 900, 500) });
  S(12, 'gym', {
    A: [rex(640, 945, 1.0, 'stand3', { p: { expr: 'sad', look: [0.6, -0.7] } }), brick(1160, 945, 1.38, 'flex', {})],
    cam: C(1.12, 900, 560, 1.25, 900, 520), key: [1100, 400],
  });
  tag(12.05, 12.55, 'BRICK', { x: 1420, y: 560, fill: '#ff6b5b', rot: 0.04 });
  S(12.55, 'gym', { A: [brick(1000, 945, 1.38, 'flex', {})], cam: C(2.0, 1000, 340, 1.8, 1000, 360), key: [1000, 300] });
  { // толчок
    const rx = 1120;
    S(13, 'gym', {
      A: [brick(760, 945, 1.3, (tl) => tl < 0.45 ? Anim.walk(tl, {}) : Anim.ANIM.shove(tl - 0.45, {}), { vx: (tl) => Math.min(tl, 0.45) * 260 }),
        rex(rx, 945, 1.0, (tl) => tl < 0.62 ? { ...Anim.ANIM.stand3(tl, {}), expr: 'scared' } : Anim.ANIM.fallBack(tl - 0.62, {}), { flip: true, vx: (tl) => Math.max(0, tl - 0.62) * 420 * clamp(1 - (tl - 0.62) / 0.6) })],
      cam: C(1.25, 980, 540, 1.35, 1060, 560), fx: 'shake', shakeAt: 0.6,
    });
    hit(T(Film.atT(13) + 0.62), { amp: 26, flash: 0.15 });
  }
  S(13.5, 'gym', { A: [rex(960, 945, 1.0, 'sitFloor', { flip: true, prop: null, p: { expr: 'sad', look: [-0.3, 0.3] } })],
    under: (ctx) => { ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(560, 930); ctx.lineTo(1360, 930); ctx.stroke(); ctx.strokeStyle = '#b9bec8'; ctx.lineWidth = 8; ctx.stroke(); },
    cam: C(1.9, 960, 720, 2.05, 960, 720), fx: 'shake2' });

  // ---- ночь: правило ----
  S(14, 'bedroom', { A: [rex(860, 950, 1.0, 'write', {})],
    fg: (ctx) => { ctx.save(); ctx.translate(1110, 930); ctx.rotate(-0.05); P.rect(ctx, -70, -12, 140, 24, '#f4efe2', INK, 3); ctx.restore(); },
    cam: C(1.5, 960, 640, 1.65, 980, 660), key: [1000, 400], grade: { cool: '#4a5a90', warm: 'rgba(170,200,255,0.35)' } });
  S(15, 'bedroom', { // записка на стене
    draw: (ctx, tl) => {
      ctx.fillStyle = 'rgba(8,10,20,0.6)'; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(960, 540); ctx.rotate(-0.035);
      P.rect(ctx, -520, -330, 1040, 660, '#f4efe2', INK, 8, 6);
      for (let y = -230; y < 300; y += 70) { ctx.strokeStyle = 'rgba(80,120,200,0.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-480, y); ctx.lineTo(480, y); ctx.stroke(); }
      G.tape(ctx, -470, -350, 160, 50, -0.2, 3); G.tape(ctx, 330, -350, 160, 50, 0.2, 4);
      const rev = (str, t0, x, y, size, col) => { const n = Math.floor(clamp((tl - t0) / 1.0) * str.length); G.text(ctx, str.slice(0, n), x, y, { size, fam: 'Permanent Marker', weight: 400, color: col, align: 'center', baseline: 'middle', boil: 0 }); };
      rev('MY RULE:', 0.1, 0, -180, 90, '#1b2a55');
      rev('+1% EVERY DAY', 0.7, 0, 20, 150, '#c0392b');
      rev('no matter what', 1.6, 0, 200, 70, '#1b2a55');
      ctx.restore();
    },
    cam: C(1.0, 960, 540, 1.05, 960, 540), grade: { cool: '#5a6a96' },
  });
  // «Не 10%. Не вдвое. Только один.»
  S(16, 'dark', {});
  word(16, 1.05, '10%', { strike: 0.45, size: 260 });
  word(T(Film.atT(16) + 1.15), 0.95, '×2', { strike: 0.4, size: 260 });
  word(T(Film.atT(16) + 2.1), 1.4, '1%', { size: 330, color: YEL });

  // ---- монтаж: день 2, 3, 10 ----
  const d0 = Film.L[17].s;
  S(T(d0 - 0.1), 'gym', { A: [rex(960, 945, 1.0, 'deadlift', { o: { dur: 0.7 }, prop: Props.bar({ floor: true }) })], cam: C(1.6, 960, 600, 1.7, 960, 600) });
  S(T(d0 + 0.78), 'gym', { v: 'dark', A: [rex(800, 945, 1.0, 'deadlift', { o: { dur: 0.6 }, prop: Props.bar({ plates: 1 }) })], cam: C(1.35, 850, 600, 1.45, 850, 600) });
  S(T(d0 + 1.62), 'gym', { A: [rex(1060, 945, 1.0, 'overhead', { o: { expr: 'strain' }, prop: Props.bar({ plates: 1, len: 700 }) })], cam: C(1.5, 1060, 520, 1.6, 1060, 500) });
  tag(T(d0 - 0.1), T(d0 + 0.78), 'DAY 2'); tag(T(d0 + 0.78), T(d0 + 1.62), 'DAY 3'); tag(T(d0 + 1.62), 18, 'DAY 10');
  // ---- тренировки в темноте ----
  S(18, 'gym', { v: 'dark', A: [rex(1000, 945, 1.0, 'deadlift', { o: { dur: 1.6, from: 0.4 }, prop: Props.bar({ plates: 1 }) })], cam: C(1.0, 1100, 560, 1.12, 1100, 560), key: [1700, 640], grade: { cool: '#3d4c80', warm: 'rgba(140,180,255,0.4)' } });
  S(18.48, 'gym', { v: 'dark', A: [rex(960, 945, 1.0, 'holdBar', { p: { expr: 'strain', sweat: 1 }, prop: Props.bar({ plates: 1 }) })],
    post: (ctx, tl, t, cam) => { const p = Film.toScreen(cam, [990, 500]); breath(ctx, p[0], p[1], tl + 1.3, cam.z * 0.8); },
    cam: C(2.6, 960, 520, 2.9, 960, 520), key: [1060, 420], grade: { cool: '#4a5a90', warm: 'rgba(150,190,255,0.45)' } });
})();
