// ЧАСТЬ 2: Математика + Старый Сэм (1:07–2:33)
(function () {
  const { S, T, C, tag, word, hit, rex, brick, sam, act, wristAt, breath, W, H, INK, YEL, atT, L } = Film;
  const guy = act('guy'), guy2 = act('guy2');
  const { P } = SetKit, PI = Math.PI, { clamp, ease, lerp, hash } = U;

  // ---- график: сила ×1.01^день против «обычного» прогресса ----
  // st(tl) → { d: последний день кривой, y: максимум шкалы, norm: показать серую кривую (0..1), mark: [день, подпись] }
  function graph(st) {
    return (ctx, tl) => {
      const g = st(tl), X0 = 240, X1 = 1700, Y0 = 900, Y1 = 170;
      const dx = (d) => X0 + (X1 - X0) * d / (g.dMax || 365), dy = (v) => Y0 - (Y0 - Y1) * (v - 1) / (g.y - 1);
      ctx.save();
      ctx.strokeStyle = 'rgba(200,215,255,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X0, Y1 - 40); ctx.lineTo(X0, Y0); ctx.lineTo(X1 + 40, Y0); ctx.stroke();
      G.text(ctx, 'DAYS', X1 + 30, Y0 + 50, { size: 34, align: 'right', color: 'rgba(200,215,255,0.6)', fam: 'Arial Black, Arial', weight: 900, boil: 0 });
      G.text(ctx, 'STRENGTH', X0 - 20, Y1 - 70, { size: 34, align: 'left', color: 'rgba(200,215,255,0.6)', fam: 'Arial Black, Arial', weight: 900, boil: 0 });
      ctx.beginPath(); ctx.rect(X0, 0, X1 - X0 + 60, Y0); ctx.clip();
      if (g.norm) { // обычные люди: быстро растут и выходят на плато
        ctx.globalAlpha = g.norm; ctx.strokeStyle = '#8a93a8'; ctx.lineWidth = 10; ctx.setLineDash([22, 16]); ctx.beginPath();
        for (let d = 0; d <= g.d; d += 2) { const v = 1 + 1.6 * (1 - Math.exp(-d / 70)); d ? ctx.lineTo(dx(d), dy(v)) : ctx.moveTo(dx(d), dy(v)); } ctx.stroke(); ctx.setLineDash([]);
        G.text(ctx, 'EVERYONE ELSE', dx(Math.min(g.d, 300)), dy(1 + 1.6) - 40, { size: 40, align: 'center', color: '#b8c0d4', fam: 'Arial Black, Arial', weight: 900, boil: 0 });
        ctx.globalAlpha = 1;
      }
      ctx.strokeStyle = 'rgba(255,200,60,0.35)'; ctx.lineWidth = 30; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const path = () => { ctx.beginPath(); for (let d = 0; d <= g.d; d += 1) { const v = Math.pow(1.01, d); d ? ctx.lineTo(dx(d), dy(v)) : ctx.moveTo(dx(d), dy(v)); } };
      path(); ctx.stroke(); ctx.strokeStyle = YEL; ctx.lineWidth = 12; path(); ctx.stroke();
      ctx.restore();
      const v = Math.pow(1.01, g.d), hx = dx(g.d), hy = clamp(dy(v), Y1 - 60, Y0);
      ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(hx, hy, 20, 0, PI * 2); ctx.fill(); ctx.stroke();
      if (g.rex) Toon.head(ctx, hx, hy - 90, 0.75, { expr: g.rexExpr || 'determined' });
      if (g.label) Film.tagCard(ctx, g.label, hx > 1300 ? hx - 60 : hx + 50, hy + 30, tl, g.labelAt || 0.2, { size: 64, fill: '#fff', align: hx > 1300 ? 'right' : 'left' });
    };
  }
  const gs = (fn) => ({ draw: graph(fn), grade: { cool: '#4a5a90', warm: 'rgba(255,190,110,0.3)' } });

  // 19: «1% — звучит как ничто»
  S(19, 'dark', {
    draw: (ctx, tl) => {
      for (let i = 0; i < 100; i++) { const x = 330 + (i % 20) * 64, y = 250 + Math.floor(i / 20) * 64; const on = i === 99; const k = on ? 0.6 + 0.4 * Math.sin(tl * 8) : 1;
        ctx.fillStyle = on ? `rgba(255,210,63,${k})` : 'rgba(120,140,190,0.35)'; ctx.beginPath(); ctx.roundRect(x, y, 54, 54, 8); ctx.fill(); }
      G.text(ctx, '1 out of 100', 960, 760, { size: 60, align: 'center', color: '#c8d2ee', fam: 'Arial Black, Arial', weight: 900, boil: 0 });
    }, cam: C(1, 960, 540, 1.05, 960, 540),
  });
  // 20: день 2 — 20.2 кг
  tag(20, 22, 'DAY 2');
  S(20, 'gym', { A: [rex(960, 945, 1.0, 'deadlift', { o: { dur: 1.0, from: 0.3 }, prop: Props.bar({ floor: true }) })], cam: C(1.5, 960, 620, 1.65, 960, 600) });
  word(20.45, 1.9, '20.2 KG', { y: 860, size: 150, sub: '+200 g' });
  // 21: никто не хлопает за 200 г — Сэм дремлет
  S(21, 'gym', {
    A: [sam(1320, 945, 0.95, 'sitChair', { flip: true, p: { expr: 'closed', tilt: 0.2 } }), rex(760, 945, 0.95, 'holdBar', { prop: Props.bar({ floor: true }) })],
    under: (ctx) => Props.armchair(ctx, 1350, 945),
    post: (ctx, tl) => { for (let i = 0; i < 3; i++) { const ph = (tl * 0.6 + i / 3) % 1; G.text(ctx, 'z', 1430 + ph * 80, 420 - ph * 160, { size: 40 + ph * 30, color: `rgba(255,255,255,${1 - ph})`, fam: 'Arial Black, Arial', weight: 900, boil: 0 }); } },
    cam: C(1.05, 1000, 560, 1.12, 1000, 560),
  });
  // 22: не складывается — умножается
  S(22, 'dark', {});
  word(22, 1.35, '+ + +', { strike: 0.7, size: 220, color: '#9aa4c0' });
  word(22.48, 1.7, '× × ×', { size: 260, color: YEL, sub: 'IT MULTIPLIES' });
  // 23–26: график
  S(23, 'dark', gs((tl) => ({ d: lerp(0, 12, clamp(tl / 2.5)), dMax: 30, y: 1.5, rex: true })));
  S(24, 'dark', gs((tl) => ({ d: lerp(12, 30, ease.inOutQuad(clamp(tl / 1.6))), dMax: 30, y: 1.5, rex: true, label: '+35%', labelAt: 1.5 })));
  S(25, 'dark', gs((tl) => { const u = ease.inOutQuad(clamp(tl / 1.6)); return { d: lerp(30, 182, u), dMax: lerp(30, 182, u), y: lerp(1.5, 7, u), rex: true, label: '×6', labelAt: 1.6 }; }));
  S(26, 'dark', gs((tl) => { const u = ease.inOutCubic(clamp((tl - 0.9) / 2.0)); return { d: lerp(182, 365, u), dMax: lerp(182, 365, u), y: lerp(7, 42, u), rex: true, rexExpr: u > 0.9 ? 'grin' : 'determined', label: '×38', labelAt: 2.9 }; }));
  // 27: в настоящих залах новички растут быстро
  S(27, 'gym', {
    A: [guy(560, 945, 1.0, 'deadlift', { o: { dur: 1.2, from: 0.2 }, prop: Props.bar({ plates: 1 }) }), guy2(1380, 945, 0.95, 'overhead', { o: { expr: 'strain' }, prop: Props.bar({ plates: 1, len: 700 }) })],
    cam: C(1.0, 960, 560, 1.1, 960, 560),
  });
  tag(27.2, 28, 'REAL SCIENCE', { fill: '#7fe3c2' });
  // 28: это мозг, а не мышцы
  const brainOverlay = (on) => (ctx, J) => {
    const hx = J.neck[0], hy = J.neck[1] - 18 - Toon.R * 0.9;
    ctx.save(); ctx.globalAlpha = on;
    const g = ctx.createRadialGradient(hx, hy - 20, 0, hx, hy - 20, 140); g.addColorStop(0, 'rgba(255,120,200,0.9)'); g.addColorStop(1, 'rgba(255,120,200,0)'); ctx.fillStyle = g; ctx.fillRect(hx - 150, hy - 170, 300, 300);
    P.ell(ctx, hx, hy - 30, 46, 34, '#ff9ccf', INK, 4); ctx.strokeStyle = '#c0508a'; ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(hx - 30 + i * 15, hy - 30 + (i % 2) * 8, 10, 0.3, 2.8); ctx.stroke(); }
    // нервы к рукам
    ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 5; ctx.shadowColor = '#ffe066'; ctx.shadowBlur = 18;
    for (const w of [J.wristL, J.wristR]) { ctx.beginPath(); ctx.moveTo(hx, hy); const n = 7; for (let k = 1; k <= n; k++) { const u = k / n; ctx.lineTo(lerp(hx, w[0], u) + (hash(k, Math.floor(on * 20)) - 0.5) * 30, lerp(hy + 40, w[1], u)); } ctx.stroke(); }
    ctx.restore();
  };
  S(28, 'dark', {
    A: [rex(700, 960, 1.15, 'flex', { p: { expr: 'determined' } })],
    draw: (ctx, tl) => {
      Film.bigWord(ctx, 'NEW MUSCLE?', tl + 100, 100.1, 103, { x: 1350, y: 420, size: 100, strike: 1.3 });
    }, cam: C(1, 960, 540, 1.04, 960, 540), key: [700, 400],
  });
  S(28.45, 'dark', {
    A: [rex(700, 960, 1.15, 'deadlift', { o: { dur: 1.5 }, overlay: brainOverlay(1), prop: Props.bar({ plates: 1 }) })],
    draw: (ctx, tl) => { Film.bigWord(ctx, 'YOUR BRAIN', tl + 100, 100.2, 110, { x: 1380, y: 440, size: 110, color: '#ff9ccf', sub: 'LEARNS TO USE IT' }); },
    cam: C(1.1, 860, 540, 1.2, 860, 520), key: [700, 300],
  });
  // 29–30: у остальных — плато, у тебя — нет
  S(29, 'dark', gs((tl) => ({ d: lerp(40, 200, ease.inOutQuad(clamp(tl / 3))), dMax: 220, y: 4, norm: clamp(tl / 0.5) })));
  S(30, 'dark', gs((tl) => { const u = ease.inCubic(clamp(tl / 2.4)); return { d: lerp(200, 420, u), dMax: 220, y: 4, norm: 1, rex: true, rexExpr: 'grin' }; }));
  // 31–32: день 100, 200
  tag(31, 33, 'DAY 100');
  S(31, 'gym', { A: [rex(960, 945, 1.0, 'deadlift', { o: { dur: 1.0, from: 0.4 }, prop: Props.bar({ plates: 3 }) })], cam: C(1.4, 960, 600, 1.55, 960, 580) });
  word(31.45, 1.6, '×2.7', { y: 260, size: 200, color: YEL });
  tag(32, 33, 'DAY 200', { fill: '#fff' });
  S(32, 'gym', { A: [rex(960, 945, 1.0, 'overhead', { o: { expr: 'strain' }, prop: Props.bar({ plates: 4, bend: 0.6, len: 760 }) })], cam: C(1.3, 960, 520, 1.45, 960, 480) });
  word(32.45, 1.5, '×7.3', { y: 880, size: 200, color: YEL });
  // 33–35: день 250, Брик на скамье
  tag(33, 36, 'DAY 250');
  const benchBrick = (tl) => {
    const rep = (Math.sin(tl * 2.4) + 1) / 2;
    return { view: 'front', _rot: -PI / 2, shadow: false, legL: [0.25, -1.35, 0], legR: [0.1, -1.45, 0], armL: [PI / 2 + 0.05, PI / 2 - 0.4 + 0.4 * rep, 'fist'], armR: [PI / 2 - 0.05, PI / 2 - 0.4 + 0.4 * rep, 'fist'], expr: 'strain', sweat: tl };
  };
  const bench = (ctx) => { P.rect(ctx, 880, 820, 640, 40, '#5a2a2a', INK, 5, 10); P.rect(ctx, 900, 860, 30, 85, '#2a2c33', INK, 4); P.rect(ctx, 1460, 860, 30, 85, '#2a2c33', INK, 4); for (const x of [930, 1050]) P.rect(ctx, x, 420, 26, 440, '#2c313b', INK, 4); };
  const benchBar = (a) => (ctx, tl, t) => { // гриф с блинами — круги (вид сбоку)
    const w = wristAt(a, tl, t, 1); ctx.strokeStyle = INK; ctx.lineWidth = 6;
    for (let k = 0; k < 4; k++) { P.ell(ctx, w[0] - 8 + k * 4, w[1], 100 - k * 9, 100 - k * 9, k % 2 ? '#22252c' : '#2a2d35', INK, 5); }
    P.ell(ctx, w[0], w[1], 18, 18, '#a3a8b2', INK, 4);
  };
  {
    const b = brick(1180, 790, 1.05, benchBrick, { pelvis: true });
    S(33, 'gym', { A: [b, rex(560, 945, 0.95, 'stand3', { p: { expr: 'calm', look: [1, 0] } })], under: bench, fg: benchBar(b), cam: C(1.0, 960, 560, 1.08, 1000, 560) });
  }
  {
    const b = brick(1080, 790, 1.05, benchBrick, { pelvis: true });
    S(34, 'gym', { A: [b], under: (ctx) => { ctx.save(); ctx.translate(-100, 0); bench(ctx); ctx.restore(); }, fg: benchBar(b), cam: C(1.7, 1080, 640, 1.9, 1080, 640) });
  }
  word(34.55, 2.6, '220 KG', { y: 220, size: 170, sub: 'HIS BEST EVER' });
  // 35: ты кладёшь 240 и поднимаешь три раза
  const reps = (tl, o) => { const k = clamp((tl - 1.6) / 3.0), ph = (k * 3) % 1, up = k >= 1 ? 1 : Math.sin(ph * PI); const p = Toon.mix(Anim.POSE.squat, Anim.POSE.holdBar, ease.inOutQuad(up)); return { ...p, expr: 'strain' }; };
  S(35, 'gym', { A: [rex(960, 945, 1.0, reps, { prop: Props.bar({ plates: 5, bend: 0.8 }) })], cam: C(1.35, 960, 620, 1.55, 960, 600), fx: 'rumble' });
  word(35, 1.4, '240 KG', { y: 220, size: 190, color: YEL });
  for (let k = 0; k < 3; k++) word(T(atT(35) + 2.3 + k), 0.7, String(k + 1), { x: 1580, y: 520, size: 230 });
  // 36: зал замолкает
  S(36, 'gym', {
    A: [guy(380, 945, 0.95, 'stand3', { p: { expr: 'surprised', look: [1, 0] } }), guy2(640, 945, 0.92, 'stand3', { p: { expr: 'surprised', look: [1, 0] } }), sam(1350, 945, 0.95, 'sitChair', { flip: true, p: { expr: 'surprised' } }),
      rex(980, 945, 1.0, 'holdBar', { prop: Props.bar({ plates: 5, bend: 0.8 }) })],
    under: (ctx) => Props.armchair(ctx, 1380, 945), cam: C(1.0, 960, 560, 1.06, 960, 560), kick: false,
  });
  // 37: Брик уходит, не сказав ни слова
  S(37, 'gym', { A: [brick(1300, 945, 1.25, 'walk', { vx: 240, p: { expr: 'sad' } })], cam: C(1.2, 1500, 560, 1.3, 1600, 560), key: [1700, 640] });

  // ---- СТАРЫЙ СЭМ ----
  tag(38, 41, 'OLD SAM', { fill: '#d8c3a0' });
  S(38, 'gym', { A: [rex(560, 945, 0.85, 'deadlift', { o: { dur: 1.2, from: 0.4 }, prop: Props.bar({ plates: 3 }) }), sam(1290, 945, 1.0, 'sitChair', { flip: true, p: { look: [-1, 0] } })],
    under: (ctx) => Props.armchair(ctx, 1320, 945), fg: (ctx) => Props.mug(ctx, 1252, 760, 1.1), cam: C(1.4, 1200, 560, 1.55, 1250, 540) });
  const samMug = (ctx, J) => { const w = J.wristR; Props.mug(ctx, w[0] + 6, w[1] - 4, 1.0); };
  S(39, 'gym', { A: [sam(1000, 945, 1.0, 'sitChair', { flip: true, overlay: samMug, p: { expr: 'calm', look: [-1, 0.1] } })], under: (ctx) => Props.armchair(ctx, 1030, 945), cam: C(2.4, 990, 590, 2.6, 990, 580), key: [800, 300] });
  S(40, 'gym', { A: [sam(1000, 945, 1.0, (tl) => ({ ...Anim.ANIM.sitChair(tl, {}), armR: [0.3, 1.2, 'fist'] }), { flip: true, p: { expr: 'calm', look: [-1, 0] } })], under: (ctx) => Props.armchair(ctx, 1030, 945), cam: C(2.0, 990, 600, 2.3, 990, 590), key: [800, 300] });
  S(41, 'gym', { A: [sam(1000, 945, 1.0, 'sitChair', { flip: true, talk: 'SAM', p: { look: [-1, 0] } })], under: (ctx) => Props.armchair(ctx, 1030, 945), cam: C(2.7, 990, 610, 3.1, 990, 600), key: [850, 320], kick: false });
  word(41.2, 1.8, 'STRENGTH IS EASY', { y: 970, size: 80, color: '#fff' });
  word(41.6, 1.6, 'CONTROL IS HARD', { y: 970, size: 90, color: YEL });
  // 42: ты киваешь, но не понимаешь
  S(42, 'gym', { A: [rex(960, 945, 1.0, (tl) => ({ ...Anim.ANIM.stand(tl, {}), tilt: Math.sin(clamp(tl / 0.9) * PI * 2) * 0.12, expr: 'determined', look: [0.5, 0] }))], cam: C(2.5, 960, 500, 2.7, 960, 500) });
  S(42.55, 'gym', { A: [rex(960, 945, 1.0, 'deadlift', { o: { dur: 0.8 }, prop: Props.bar({ plates: 5, bend: 1.0 }) })], under: (ctx, tl) => Props.cracks(ctx, 960, 950, tl - 0.7, 9, 420, 0.18), cam: C(1.3, 960, 600, 1.45, 960, 600), fx: 'shake', shakeAt: 0.75 });
})();
