// ЧАСТЬ 3: Год 1 (воры), Год 2 (автобус, Мина), Год 3 (всё ломается) — 2:33–4:21
(function () {
  const { S, T, C, tag, word, hit, rex, brick, sam, mom, mina, thief, act, wristAt, breath, W, H, INK, YEL, atT, L } = Film;
  const { P } = SetKit, PI = Math.PI, { clamp, ease, lerp, hash } = U;
  const at = (i, d = 0) => T(atT(i) + d);

  // ================= ГОД 1 =================
  tag(43, 47, 'DAY 365');
  S(43, 'gym', { A: [rex(960, 945, 1.0, 'liftFail', { p: { expr: 'determined', sweat: 0 }, prop: Props.bar({ plates: 8, bend: 0.4 }) })], cam: C(1.25, 960, 600, 1.45, 960, 600), fx: 'rumble' });
  S(44, 'gym', { A: [rex(960, 945, 1.0, 'deadlift', { o: { dur: 1.3, from: 0.2 }, prop: Props.bar({ plates: 8, bend: 1.4 }) })], under: (ctx, tl) => Props.cracks(ctx, 960, 950, tl - 1.4, 4, 520, 0.16), cam: C(1.2, 960, 560, 1.35, 960, 560), fx: 'shake', shakeAt: 1.4 });
  word(44.4, 1.8, '750 KG', { x: 1300, y: 230, size: 200, color: YEL });
  // мировой рекорд — столбики
  S(45, 'dark', {
    draw: (ctx, tl) => {
      const u = ease.outCubic(clamp(tl / 1.2)), base = 900, k = 0.85;
      const bar = (x, kg, col, lab, d) => { const hh = kg * k * ease.outCubic(clamp((tl - d) / 1.0)); P.rect(ctx, x - 140, base - hh, 280, hh, col, INK, 6, 10); G.text(ctx, lab, x, base + 60, { size: 46, align: 'center', color: '#dfe6ff', fam: 'Arial Black, Arial', weight: 900, boil: 0 }); if (tl > d + 0.6) G.text(ctx, Film.fmt(kg) + ' KG', x, base - hh - 40, { size: 64, align: 'center', color: '#fff', fam: 'Arial Black, Arial', weight: 900, boil: 0, stroke: INK, strokeW: 10 }); };
      bar(640, 505, '#7a8094', 'WORLD RECORD', 0); bar(1280, 750, YEL, 'YOU', 0.5);
      if (tl > 1.6) { ctx.strokeStyle = '#ff5a4d'; ctx.lineWidth = 8; ctx.setLineDash([20, 14]); ctx.beginPath(); ctx.moveTo(440, base - 505 * k); ctx.lineTo(1480, base - 505 * k); ctx.stroke(); ctx.setLineDash([]); Film.tagCard(ctx, '+250 KG', 1460, base - 640 * k, tl, 1.7, { fill: '#ff5a4d', color: '#fff', size: 56 }); }
    },
  });
  S(46, 'gym', { A: [rex(960, 945, 1.0, (tl) => ({ ...Anim.POSE.holdBar, expr: tl > 0.8 ? 'smile' : 'calm', look: [0.6, 0], _dy: Math.sin(tl * 2.3) * 1.5 }), { prop: Props.bar({ plates: 8, bend: 1.4 }) })], cam: C(2.4, 960, 500, 2.7, 960, 500), key: [960, 300] });

  // ---- ночь, воры ----
  const vanX = 1380, vanY = 965, vanW = 900;
  S(47, 'street', { A: [rex(300, 905, 0.62, 'walk', { vx: 130 })], under: (ctx) => Props.van(ctx, vanX, vanY, vanW, { open: true }), cam: C(1.0, 960, 540, 1.08, 900, 560) });
  S(48, 'street', {
    A: [thief(560, 912, 0.7, (tl) => ({ ...Anim.walk(tl, {}), armL: [1.2, 2.3, 'fist'], armR: [1.1, 2.4, 'fist'] }), { vx: 150, prop: (ctx, J) => SetKit.plate(ctx, J.wristR[0] + 20, J.wristR[1] - 10, 70) }),
      thief(860, 915, 0.72, (tl) => ({ ...Anim.walk(tl, { ph: 1.5 }), armL: [1.2, 2.3, 'fist'], armR: [1.1, 2.4, 'fist'] }), { vx: 150, prop: (ctx, J) => SetKit.plate(ctx, J.wristR[0] + 20, J.wristR[1] - 10, 80) })],
    under: (ctx) => Props.van(ctx, vanX, vanY, vanW, { open: true }), cam: C(1.15, 1000, 600, 1.25, 1100, 600),
  });
  S(48.55, 'street', { A: [rex(700, 905, 0.62, 'stand3', { p: { expr: 'determined', look: [1, 0] } })], under: (ctx) => Props.van(ctx, vanX, vanY, vanW, { open: true }), cam: C(2.2, 700, 640, 2.4, 700, 640), key: [490, 560] });
  S(49, 'street', { A: [thief(1000, 910, 0.72, 'talk', { flip: true, talk: 'THIEF', p: { brows: 0.4 } })], under: (ctx) => Props.van(ctx, vanX, vanY, vanW, { open: true }), cam: C(2.6, 1000, 600, 2.9, 1000, 600), key: [700, 500] });
  // удар трубой
  const swingThief = (from) => (tl) => { const p = Anim.ANIM.swing(tl, { from }); p.prop = Props.pipe({ side: 1, ang: PI - p._fa, len: 300 }); return p; };
  S(50, 'street', {
    A: [rex(820, 905, 0.62, (tl) => tl < 1.0 ? { ...Anim.ANIM.stand3(tl, {}), expr: 'determined' } : Anim.ANIM.block(tl, {})), thief(1080, 910, 0.72, swingThief(0.9), { flip: true })],
    under: (ctx) => Props.van(ctx, vanX + 200, vanY, vanW, { open: true }), cam: C(1.7, 950, 660, 1.9, 950, 640), fx: 'shake2', shakeAt: 1.15,
  });
  hit(at(50, 1.15), { amp: 40, flash: 0.4 });
  // труба гнётся вокруг руки (вставка)
  S(51, 'street', {
    draw: (ctx, tl) => {
      ctx.fillStyle = 'rgba(8,10,22,0.7)'; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(960, 560); ctx.rotate(-0.35);
      // предплечье с бинтом
      P.rect(ctx, -900, -90, 1250, 180, '#dc9a7c', INK, 8, 90); P.rect(ctx, -900, -80, 1240, 120, '#f7c6a6', null, 0, 70);
      P.rect(ctx, 150, -98, 220, 196, '#efe8de', INK, 7, 30); for (const x of [190, 250, 310]) { ctx.strokeStyle = '#c4b9ac'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, -94); ctx.lineTo(x + 30, 94); ctx.stroke(); }
      Props.bigFist(ctx, 470, 0, 1.0, { wrap: false });
      // труба: прямая сверху → обвивает руку
      const b = ease.outCubic(clamp(tl / 0.35)), R = 120;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const pipePath = () => { ctx.beginPath(); ctx.moveTo(-120, -900); ctx.lineTo(-120, -R - 10); ctx.arc(-120 + R * 0, 0, R + 10, -PI / 2, -PI / 2 - PI * 1.3 * b, true); };
      ctx.strokeStyle = INK; ctx.lineWidth = 64; pipePath(); ctx.stroke(); ctx.strokeStyle = '#8a929e'; ctx.lineWidth = 48; pipePath(); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 12; pipePath(); ctx.stroke();
      ctx.restore();
      if (tl < 0.5) { const k = 1 - tl / 0.5; for (let i = 0; i < 24; i++) { const a = hash(i, 1) * PI * 2, d = (80 + 500 * hash(i, 2)) * (1 - k * 0.6); ctx.strokeStyle = `rgba(255,${200 + 55 * hash(i, 3) | 0},120,${k})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(900 + Math.cos(a) * d * 0.6, 540 + Math.sin(a) * d * 0.6); ctx.lineTo(900 + Math.cos(a) * d, 540 + Math.sin(a) * d); ctx.stroke(); } }
    }, fx: 'flash shake2', grade: { cool: '#55608a' },
  });
  S(52, 'street', { A: [rex(820, 905, 0.62, (tl) => ({ ...Anim.ANIM.block(tl, {}), expr: 'awake', look: [0.2, -0.6] }), { overlay: (ctx, J) => { ctx.save(); ctx.translate(J.wristR[0], J.wristR[1] - 30); ctx.strokeStyle = INK; ctx.lineWidth = 20; ctx.beginPath(); ctx.arc(0, 0, 34, 0, PI * 1.6); ctx.stroke(); ctx.strokeStyle = '#8a929e'; ctx.lineWidth = 12; ctx.stroke(); ctx.restore(); } }),
    thief(1120, 910, 0.72, 'stand3', { flip: true, p: { expr: 'scared' } })], cam: C(2.0, 950, 620, 2.2, 950, 620) });
  // фургон уезжает — газ в пол
  const vX2 = 1060;
  const vanRun = (spin) => (ctx, tl) => { Props.van(ctx, vX2, vanY, vanW, { faces: 'scared', spin: spin ? tl * 40 : 0 }); if (spin) { Props.dust(ctx, vX2 - vanW * 0.3, vanY - 30, tl % 1.2, 180, '120,120,130', 10, 3); Props.dust(ctx, vX2 + vanW * 0.3, vanY - 30, (tl + 0.5) % 1.2, 180, '120,120,130', 10, 5); } };
  S(53, 'street', { A: [thief(1200, 912, 0.7, 'run', { vx: 300 }), thief(1000, 912, 0.7, 'run', { vx: 300, p: {} })], under: (ctx) => Props.van(ctx, vanX, vanY, vanW, { open: false }), cam: C(1.1, 1100, 600, 1.2, 1200, 600), fx: 'rumble' });
  S(53.5, 'street', { under: vanRun(true), cam: C(1.4, vX2 - 200, 620, 1.55, vX2 - 200, 620), fx: 'rumble' });
  // хватаешься за бампер
  S(54, 'street', { A: [rex(vX2 + vanW / 2 + 100, 905, 0.62, 'pullBack', { flip: true })], under: vanRun(true), cam: C(2.0, vX2 + vanW / 2, 640, 2.2, vX2 + vanW / 2, 640), fx: 'rumble' });
  S(55, 'street', { A: [rex(vX2 + vanW / 2 + 100, 905, 0.62, 'pullBack', { flip: true, p: { expr: 'calm' } })], under: vanRun(true),
    post: (ctx, tl) => { for (let i = 0; i < 30; i++) { const ph = (tl * 3 + hash(i, 1)) % 1; ctx.fillStyle = `rgba(255,${180 + hash(i, 2) * 70 | 0},90,${1 - ph})`; ctx.fillRect(560 - ph * 400 + hash(i, 3) * 60, 880 - ph * 120 * hash(i, 4), 6, 3); } },
    cam: C(1.2, vX2 + 100, 600, 1.3, vX2 + 100, 600), fx: 'rumble' });
  // поднимаешь фургон с ними внутри
  {
    const a = rex(1000, 905, 0.62, (tl) => ({ ...Anim.ANIM.overhead(tl, { expr: tl < 0.5 ? 'strain' : 'determined' }), _dy: 40 * clamp(1 - tl / 0.6) }));
    const vanUp = (ctx, tl, t) => { const w = wristAt(a, tl, t, 1); Props.van(ctx, 1000, w[1] - 10, vanW, { faces: 'scared', spin: tl * 30, rot: Math.sin(tl * 2) * 0.03 }); };
    S(56, 'street', { A: [a], under: vanUp, cam: C(1.0, 960, 500, 1.15, 980, 470), fx: 'shake', key: [1000, 500] });
    const b = rex(960, 905, 0.62, 'overhead');
    S(T(atT(56) + 2.3), 'street', { A: [b], under: (ctx, tl, t) => { const w = wristAt(b, tl, t, 1); Props.van(ctx, 960, w[1] - 10, vanW, { faces: 'shout', spin: tl * 30 }); }, cam: C(1.5, 960, 440, 1.35, 960, 480), key: [960, 400] });
  }
  // утро: всё оборудование на месте
  S(57, 'gym', { A: [sam(1260, 945, 1.0, 'stand3', { flip: true, p: { expr: 'surprised' } })], cam: C(1.0, 960, 540, 1.1, 1000, 540) });
  tag(57, 59, 'NEXT MORNING', { fill: '#fff' });
  S(58, 'gym', { A: [rex(820, 945, 1.0, 'hideHands'), sam(1180, 945, 1.05, 'stand3', { flip: true, p: { expr: 'calm', look: [-0.6, 0.8] } })], cam: C(1.55, 1000, 560, 1.7, 1000, 560) });
  S(58.55, 'gym', { A: [sam(1000, 945, 1.05, 'stand3', { flip: true, p: { expr: 'calm', look: [-0.6, 0.9], tilt: 0.1 } })], cam: C(2.8, 1000, 470, 3.0, 1000, 470), key: [850, 320] });
  S(59, 'gym', { A: [sam(1000, 945, 1.05, 'talk', { flip: true, talk: 'SAM', p: { look: [-0.5, 0.2] } })], cam: C(2.8, 1000, 470, 3.1, 1000, 470), key: [850, 320] });
  word(59, 1.4, 'CONTROL.', { y: 950, size: 100, color: YEL });

  // ================= ГОД 2 =================
  tag(60, 62, 'YEAR 2');
  S(60, 'gym', { A: [rex(960, 945, 1.0, 'overhead', { o: { expr: 'determined' }, prop: Props.bar({ plates: 12, bend: 2.2, len: 900 }) })], under: (ctx, tl) => Props.cracks(ctx, 960, 950, tl - 0.2, 12, 700, 0.15), cam: C(1.1, 960, 520, 1.25, 960, 500), fx: 'rumble' });
  word(60.4, 1.5, '28 TONS', { y: 880, size: 190, color: YEL });
  const rY = SetKit.roadY, ang = -Math.atan(SetKit.slope);
  S(61, 'hill', { under: (ctx) => Props.bus(ctx, 960, rY(960) - 30, 1300, { rot: ang }), cam: C(1.0, 960, 540, 1.08, 960, 560) });
  word(61, 1.7, '28 t  >  BUS', { y: 220, size: 120 });
  // Мина снимает, ты толкаешь автобус в гору
  const busX = (tl) => 760 - tl * 22;
  S(62, 'hill', {
    A: [mina(1640, rY(1640) + 70, 0.55, 'film', { flip: true, prop: (ctx, J) => { P.rect(ctx, J.wristR[0] - 30, J.wristR[1] - 90, 60, 100, '#16161c', INK, 4, 10); } })],
    under: (ctx, tl) => { Props.bus(ctx, busX(tl), rY(busX(tl)) - 30, 1100, { rot: ang }); },
    fg: (ctx, tl) => { const p = { ...Anim.ANIM.push(tl, {}), flip: true, light: [1, -0.7] }, x = busX(tl) + 610; Toon.draw(ctx, x + p._dx * 0.5, rY(x) - 30 - (Toon.groundY(p) - p._dy) * 0.5, 0.5, p); },
    cam: C(1.05, 1100, 580, 1.15, 1100, 560),
  });
  tag(62.08, 62.5, 'MINA', { x: 1560, y: 520, fill: '#ffd23f', rot: 0.04 });
  S(62.5, 'hill', { A: [mina(1000, 980, 0.95, 'film', { flip: true, prop: (ctx, J) => { P.rect(ctx, J.wristR[0] - 30, J.wristR[1] - 90, 60, 100, '#16161c', INK, 4, 10); } })], cam: C(2.2, 1000, 640, 2.4, 1000, 620) });
  // телефон: 10 миллионов просмотров
  const videoScreen = (views) => (ctx) => {
    ctx.fillStyle = '#9fc3e8'; ctx.fillRect(-206, -300, 412, 260); ctx.fillStyle = '#4a4a52'; ctx.beginPath(); ctx.moveTo(-206, -80); ctx.lineTo(206, -120); ctx.lineTo(206, -40); ctx.lineTo(-206, -40); ctx.fill();
    ctx.save(); ctx.translate(-20, -110); ctx.rotate(-0.1); P.rect(ctx, -120, -50, 200, 54, '#e8b83a', INK, 3, 8); ctx.restore(); P.rect(ctx, 100, -160, 20, 50, '#963340');
    G.text(ctx, 'KID PUSHES BUS UP A HILL', -190, 0, { size: 28, color: '#fff', fam: 'Arial Black, Arial', weight: 900, boil: 0 });
    G.text(ctx, views, -190, 60, { size: 40, color: YEL, fam: 'Arial Black, Arial', weight: 900, boil: 0 });
    for (let i = 0; i < 4; i++) { P.rect(ctx, -190, 110 + i * 64, 400, 50, '#1c2030', null, 0, 10); }
  };
  S(63, 'dark', { draw: (ctx, tl) => { const v = 10e6 * ease.inCubic(clamp(tl / 2.2)); Props.phone(ctx, 960, 640, 0.92, videoScreen(Film.fmt(v) + ' views')); for (let i = 0; i < 8; i++) { const ph = (tl * 0.8 + i / 8) % 1; G.heart(ctx, 1300 + Math.sin(i * 3 + tl * 3) * 60, 900 - ph * 700, 0.8 * (1 - ph * 0.5), { seed: i }); } } });
  word(63.5, 1.3, '10,000,000', { y: 130, size: 120, color: YEL, sub: 'VIEWS BY LUNCH' });
  // Брик смотрит 12 раз
  S(64, 'bedroom', { v: 'brick', A: [brick(960, 945, 1.2, 'phone', { p: { expr: 'calm', light: [0, -0.2] } })], cam: C(1.9, 960, 460, 2.1, 960, 460), key: [960, 450], grade: { cool: '#2a3460', warm: 'rgba(120,170,255,0.55)' } });
  word(64.3, 1.4, '×12', { x: 1500, y: 300, size: 200, color: '#9fd0ff' });
  S(65, 'bedroom', { v: 'brick', A: [brick(960, 945, 1.2, 'phone', { p: { expr: 'determined', brows: 0.5, look: [0, 0.6] } })], cam: C(3.0, 960, 330, 3.3, 960, 330), key: [960, 420], grade: { cool: '#2a3460', warm: 'rgba(120,170,255,0.55)' } });
  // рисунок Мины
  S(66, 'kitchen', { draw: (ctx, tl) => { ctx.fillStyle = 'rgba(20,16,24,0.6)'; ctx.fillRect(0, 0, W, H); Props.drawing(ctx, 960, 540, 1.1 + tl * 0.03); } });
  S(67, 'kitchen', { v: 'drawing', A: [rex(1480, 945, 1.0, (tl) => ({ ...Anim.ANIM.stand3(tl, {}), armR: [lerp(0.3, 1.9, clamp(tl / 0.8)), lerp(0.5, 2.3, clamp(tl / 0.8)), 'open'], expr: 'smile', look: [1, -0.4] }))], cam: C(1.6, 1600, 520, 1.8, 1640, 480), key: [1700, 400] });
  word(67.55, 1.6, 'CAREFULLY.', { y: 960, size: 90 });

  // ================= ГОД 3 =================
  tag(68, 70, 'YEAR 3');
  S(68, 'gym', { A: [rex(960, 945, 1.0, 'overhead', { o: { expr: 'strain', shake: 3 }, prop: Props.bar({ plates: 14, bend: 3.2, len: 1000 }) })], under: (ctx, tl) => Props.cracks(ctx, 960, 950, tl - 0.1, 14, 900, 0.15), cam: C(1.05, 960, 520, 1.2, 960, 500), fx: 'shake2 rumble', shakeAt: 0.1 });
  word(68.4, 1.4, '1,000 TONS', { y: 880, size: 170, color: YEL });
  S(69, 'bedroom', { A: [rex(960, 945, 1.0, 'hands', { p: { expr: 'sad' } })], cam: C(1.6, 960, 600, 2.0, 960, 560), grade: { cool: '#3a4880', warm: 'rgba(160,190,255,0.4)' } });
  // вставки: ручка, телефон, ложка
  const insert = (fn) => ({ draw: (ctx, tl) => { ctx.fillStyle = 'rgba(10,10,20,0.55)'; ctx.fillRect(0, 0, W, H); fn(ctx, tl); }, grade: { cool: '#5a6690' } });
  S(70, 'bedroom', insert((ctx, tl) => {
    P.rect(ctx, 420, -40, 1080, 1160, '#7a5236', INK, 8); P.rect(ctx, 520, 80, 360, 400, null, 'rgba(0,0,0,0.3)', 8); P.rect(ctx, 1040, 80, 360, 400, null, 'rgba(0,0,0,0.3)', 8);
    const off = ease.outCubic(clamp((tl - 0.6) / 0.25)) * 420;
    P.ell(ctx, 1240, 620, 70, 70, '#2a1a10', INK, 5); // дыра
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(1240 + Math.cos(a) * 70, 620 + Math.sin(a) * 70); ctx.lineTo(1240 + Math.cos(a) * (90 + 40 * hash(i, 2)), 620 + Math.sin(a) * (90 + 40 * hash(i, 2))); ctx.stroke(); }
    ctx.save(); ctx.translate(off * 0.9, -off * 0.15);
    P.rect(ctx, 1150, 600, 180, 40, '#c9a24a', INK, 5, 10); P.ell(ctx, 1240, 620, 95, 95, '#e0b850', INK, 6); P.ell(ctx, 1215, 595, 30, 30, 'rgba(255,255,255,0.5)');
    Props.bigFist(ctx, 1260, 640, 1.0, { flip: true });
    for (let i = 0; i < 6; i++) P.poly(ctx, [[1180 + i * 20, 660], [1160 + i * 25, 720 + hash(i, 1) * 40], [1190 + i * 20, 680]], '#7a5236', INK, 2);
    ctx.restore();
  }));
  S(71, 'bedroom', insert((ctx, tl) => {
    const c = ease.outCubic(clamp((tl - 0.7) / 0.2));
    Props.phone(ctx, 960, 560, 1.15, (cx) => { P.rect(cx, -190, -360, 300, 70, '#2a6bd6', null, 0, 24); G.text(cx, 'u ok??', -170, -315, { size: 34, color: '#fff', fam: 'Arial Black, Arial', weight: 900, boil: 0 }); P.rect(cx, -60, -260, 250, 70, '#2e3448', null, 0, 24); G.text(cx, 'yeah', -40, -215, { size: 34, color: '#fff', fam: 'Arial Black, Arial', weight: 900, boil: 0 }); for (let i = 0; i < 12; i++) P.rect(cx, -190 + (i % 4) * 100, 120 + Math.floor(i / 4) * 80, 88, 66, '#2e3448', null, 0, 12); }, { crack: c, cx: 30, cy: 200 });
    Props.bigFist(ctx, 1010, 900 - 30 * Math.sin(clamp(tl / 0.7) * PI), 0.9);
  }));
  hit(at(71, 0.7), { amp: 16, flash: 0.25 });
  S(72, 'kitchen', insert((ctx, tl) => {
    const b = ease.inOutCubic(clamp((tl - 0.5) / 0.5));
    ctx.save(); ctx.translate(900, 560);
    ctx.save(); ctx.rotate(-0.2); ctx.lineCap = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = 46; ctx.beginPath(); ctx.moveTo(0, 300); ctx.lineTo(0, -40); ctx.stroke(); ctx.strokeStyle = '#c8ccd4'; ctx.lineWidth = 32; ctx.stroke();
    ctx.translate(0, -40); ctx.rotate(-b * 2.6); P.ell(ctx, 0, -130, 80, 120, '#c8ccd4', INK, 8); P.ell(ctx, -20, -150, 30, 50, 'rgba(255,255,255,0.6)'); ctx.strokeStyle = INK; ctx.lineWidth = 46; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -20); ctx.stroke();
    ctx.restore(); Props.bigFist(ctx, 0, 200, 1.0); ctx.restore();
  }));
  S(72.55, 'kitchen', { A: [rex(960, 930, 1.0, 'eat', { prop: (ctx, J) => { ctx.save(); ctx.translate(J.wristR[0], J.wristR[1] - 20); ctx.rotate(-0.4); P.rect(ctx, -6, -90, 12, 90, '#a8743a', INK, 3); P.ell(ctx, 0, -100, 16, 22, '#a8743a', INK, 3); ctx.restore(); } })], fg: (ctx) => SetKit.table(ctx, 0), cam: C(2.0, 960, 560, 2.2, 960, 540) });
  tag(72.6, 73, 'WOODEN SPOON', { x: 1300, y: 300, fill: '#d9a066' });
  S(73, 'bedroom', { v: 'broken', A: [rex(760, 912, 1.0, 'lie', { pelvis: true, p: { expr: 'awake' } })], fg: (ctx) => { P.rect(ctx, 720, 872, 520, 60, '#3a4a7a', INK, 4, 20); }, cam: C(1.25, 1000, 680, 1.45, 900, 720), grade: { cool: '#3a4880', warm: 'rgba(160,190,255,0.4)' } });
  // ужин: мама тянется к руке, ты отдёргиваешь
  S(74, 'kitchen', { A: [mom(700, 930, 1.0, 'reach', { o: { dur: 1.2, from: 0.4 } }), rex(1220, 930, 1.0, 'stand3', { flip: true, p: { expr: 'calm', look: [1, 0.4] } })], fg: (ctx) => SetKit.table(ctx, 0), cam: C(1.5, 960, 560, 1.65, 960, 560) });
  S(75, 'kitchen', { A: [rex(1100, 930, 1.0, 'pullAway', { flip: true })], fg: (ctx) => SetKit.table(ctx, 0), cam: C(2.4, 1080, 520, 2.6, 1080, 520), fx: 'shake', shakeAt: 0.1 });
  // вчера: стол сломался от локтя (флешбэк)
  S(76, 'kitchen', {
    A: [rex(1000, 930, 1.0, (tl) => ({ ...Anim.ANIM.leanTable(tl, {}), expr: tl > 1.6 ? 'scared' : 'calm', _dy: tl > 1.5 ? 40 * ease.outCubic(clamp((tl - 1.5) / 0.3)) : 0 }))],
    fg: (ctx, tl) => SetKit.table(ctx, tl > 1.5 ? 1 : 0), cam: C(1.5, 960, 600, 1.6, 960, 600), fx: 'past shake2', shakeAt: 1.5,
  });
  tag(76, 77, 'YESTERDAY', { fill: '#fff' });
  // голос Сэма в голове
  S(77, 'gym', { A: [sam(1000, 945, 1.05, 'talk', { flip: true, talk: 'SAM', p: { look: [-0.5, 0.1] } })], cam: C(2.6, 1000, 480, 2.9, 1000, 470), fx: 'past', key: [850, 320] });
  word(77.15, 1.7, 'STRENGTH IS EASY', { y: 970, size: 80 });
  word(77.6, 1.7, 'CONTROL IS HARD', { y: 970, size: 90, color: YEL });
  S(78, 'bedroom', { A: [rex(960, 945, 1.0, 'nod', { p: { expr: 'sad', wet: 1, tear: 0.4 } })], cam: C(2.8, 960, 500, 3.1, 960, 500), grade: { cool: '#3a4880', warm: 'rgba(160,190,255,0.4)' } });
})();
