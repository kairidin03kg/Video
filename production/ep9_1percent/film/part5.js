// ЧАСТЬ 5: Год 6 (корабль), Год 7 (страх, Вейл), Год 8 (гора над городом), Год 9 (яйца), Год 10 (рука мамы) — 6:46–9:23
(function () {
  const { S, T, C, tag, word, hit, rex, brick, sam, mom, vale, mina, soldier, act, wristAt, W, H, INK, YEL, atT, L } = Film;
  const { P } = SetKit, PI = Math.PI, { clamp, ease, lerp, hash } = U;
  const at = (i, d = 0) => T(atT(i) + d);
  const A = Anim.ANIM, guy = act('guy'), guy2 = act('guy2');
  const insert = (fn, dim = 0.6, o = {}) => ({ draw: (ctx, tl, t) => { ctx.fillStyle = `rgba(16,12,20,${dim})`; ctx.fillRect(0, 0, W, H); fn(ctx, tl, t); }, ...o });
  const txt = (ctx, s, x, y, size, color = '#fff', o = {}) => G.text(ctx, s, x, y, { size, align: 'center', baseline: 'middle', color, fam: 'Arial Black, Arial', weight: 900, boil: 0, stroke: INK, strokeW: size * 0.14, ...o });
  const night = { cool: '#3a4880', warm: 'rgba(160,190,255,0.4)' };

  // ================= ГОД 6: корабль =================
  tag(126, 128, 'YEAR 6');
  const seaFg = (y, amp = 16, n = 1, sp = 1.1) => (ctx, tl, t) => SetKit.waves(ctx, t, y, amp, 'rgba(14,26,42,0.95)', n, sp);
  S(126, 'sea', { A: [rex(420, 925, 0.5, 'walk', { vx: 30, p: { expr: 'determined', wet: 0.4 } })], fg: seaFg(1010, 12), cam: C(1.0, 960, 540, 1.06, 900, 560), fx: 'rain' });
  word(126.35, 1.8, '58,000,000 TONS', { y: 180, size: 120, color: YEL });
  const shipOnRocks = (dx = 0, rot = -0.12) => (ctx, tl, t) => Props.ship(ctx, 1380 + dx, 770, 900, { rot: rot + Math.sin(t * 1.7) * 0.006 });
  S(127, 'sea', { under: shipOnRocks(), fg: seaFg(830, 22, 2, 1.2), cam: C(1.0, 1100, 540, 1.08, 1150, 560), fx: 'rain' });
  tag(127.35, 127.62, '20 PEOPLE ON BOARD', { fill: '#fff' });
  // на палубе
  const deck = (ctx, tl, t) => { ctx.fillStyle = '#e8e6e0'; P.rect(ctx, 1200, 120, 700, 760, '#dcdad4', INK, 6); for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) P.rect(ctx, 1260 + k * 150, 200 + r * 180, 100, 90, hash(k, r) > 0.3 ? '#ffd88a' : '#3a4050', INK, 4);
    P.rect(ctx, -100, 960, W + 200, 200, '#3a3e48', INK, 5); };
  const rail = (ctx) => { ctx.strokeStyle = INK; ctx.lineWidth = 14; for (const y of [880, 950]) { ctx.beginPath(); ctx.moveTo(-100, y); ctx.lineTo(W + 100, y); ctx.stroke(); } ctx.strokeStyle = '#c8ccd4'; ctx.lineWidth = 7; for (const y of [880, 950]) { ctx.beginPath(); ctx.moveTo(-100, y); ctx.lineTo(W + 100, y); ctx.stroke(); } for (let x = 60; x < W; x += 240) P.rect(ctx, x, 870, 16, 100, '#c8ccd4', INK, 4); };
  S(127.62, 'sea', { A: [guy(700, 1000, 0.8, 'stand3', { p: { expr: 'scared', armR: [1.2, 1.6, 'open'], wet: 0.6 } }), guy2(1000, 1000, 0.78, 'stand3', { flip: true, p: { expr: 'scared', wet: 0.6 } }), soldier(1300, 1000, 0.8, 'stand3', { flip: true, p: { expr: 'scared', colors: { top: '#c86a2a', topSh: '#9a4a1a', hair: '#e8a020', hairSh: '#b07010' } } })],
    under: deck, fg: rail, cam: C(1.0, 960, 560, 1.06, 960, 560), roll: (tl) => -0.06 + Math.sin(tl * 2) * 0.02, fx: 'rain' });
  // волна 8 метров
  S(128, 'sea', { A: [rex(400, 925, 0.45, 'stand3', { p: { expr: 'awake', look: [0.7, -0.9], wet: 0.6 } })], under: shipOnRocks(),
    fg: (ctx, tl, t) => { const cx = 1250 - tl * 90; ctx.beginPath(); ctx.moveTo(700, H); ctx.bezierCurveTo(800, 700, cx - 260, 160, cx, 120); ctx.bezierCurveTo(cx + 140, 100, cx + 60, 260, cx - 40, 230); ctx.bezierCurveTo(cx + 120, 400, cx + 420, 700, 2000, 760); ctx.lineTo(2000, H); ctx.closePath();
      ctx.fillStyle = P.lin(ctx, 0, 100, 0, H, [[0, '#4a6a8a'], [0.5, '#1d3450'], [1, '#0c1828']]); ctx.fill(); ctx.strokeStyle = 'rgba(230,240,255,0.8)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(cx - 200, 200); ctx.bezierCurveTo(cx - 100, 120, cx + 120, 90, cx - 40, 230); ctx.stroke();
      for (let i = 0; i < 40; i++) { const a = hash(i, 1) * PI, d = 40 + hash(i, 2) * 120; P.ell(ctx, cx + Math.cos(a) * d - 40, 150 - Math.sin(a) * d * 0.6 + ((tl * 200 + i * 40) % 160), 6, 6, 'rgba(230,240,255,0.7)'); }
      SetKit.waves(ctx, t, 1000, 12, 'rgba(14,26,42,0.95)', 1, 1.4); },
    cam: C(1.0, 960, 540, 1.05, 960, 560), fx: 'rain rumble' });
  tag(128.3, 129, '8-METER WAVES', { x: 1300, y: 860, fill: '#9fd0ff' });
  // заходишь в воду и толкаешь
  const hull = (x0) => (ctx) => { P.poly(ctx, [[x0, -100], [x0 + 60, 1200], [2100, 1200], [2100, -100]], '#2a2c34', INK, 8); P.poly(ctx, [[x0 + 40, 820], [x0 + 60, 1200], [2100, 1200], [2100, 800]], '#8a2e2e', INK, 6); ctx.fillStyle = 'rgba(255,255,255,0.08)'; for (let y = 60; y < 1100; y += 120) for (let x = x0 + 60; x < W; x += 140) ctx.fillRect(x, y, 10, 10); };
  S(129, 'sea', { A: [rex(560, 1010, 0.62, 'walk', { vx: 120, p: { expr: 'determined', wet: 0.8 } })], under: hull(1350), fg: seaFg(880, 18, 1, 1.3), cam: C(1.25, 980, 640, 1.35, 1060, 640), fx: 'rain' });
  S(129.55, 'sea', { A: [rex(1010, 1010, 0.8, (tl) => ({ ...A.push(tl, {}), expr: 'determined', wet: 0.9 }))], under: hull(1225), fg: seaFg(900, 20, 1, 1.4), cam: C(1.6, 1100, 640, 1.75, 1110, 640), fx: 'rain shake', shakeAt: 0.6 });
  hit(at(129.55, 0.6), { amp: 24, flash: 0.25 });
  // корабль соскальзывает обратно в море
  {
    const u = (tl) => ease.inOutCubic(clamp((tl - 0.3) / 2.6));
    S(130, 'sea', { A: [rex(0, 905, 0.24, (tl) => ({ ...A.push(tl, {}), wet: 1 }), { flip: true, vx: (tl) => 1380 + 450 + 30 - 560 * u(tl) })],
      under: (ctx, tl, t) => { const k = u(tl); Props.ship(ctx, 1380 - 560 * k, 770 + 20 * k, 900, { rot: lerp(-0.12, 0.01, k) + Math.sin(t * 1.7) * 0.01 }); Props.dust(ctx, 1500 - 560 * k, 860, (tl % 0.9), 300, '220,235,255', 10, 2); },
      fg: seaFg(840, 22, 2, 1.2), cam: C(1.0, 1100, 560, 1.06, 960, 560), fx: 'rain' });
  }
  // как игрушечный кораблик в ванне
  S(130.62, 'sea', insert((ctx, tl) => {
    ctx.fillStyle = '#cfe3ee'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = 'rgba(120,150,170,0.4)'; ctx.lineWidth = 4; for (let x = 0; x < W; x += 120) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 520); ctx.stroke(); } for (let y = 0; y < 520; y += 120) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    P.rect(ctx, 120, 480, 1680, 640, '#f8f8f8', INK, 8, 120); ctx.fillStyle = P.lin(ctx, 0, 560, 0, H, [[0, '#7ac4e8'], [1, '#3a8ac0']]); ctx.beginPath(); ctx.roundRect(180, 560, 1560, 540, 90); ctx.fill();
    for (let i = 0; i < 30; i++) P.ell(ctx, 220 + hash(i, 1) * 1480, 580 + hash(i, 2) * 60, 14 + hash(i, 3) * 20, 10 + hash(i, 3) * 14, 'rgba(255,255,255,0.85)', 'rgba(150,190,210,0.8)', 2);
    const bx = 1200 - 480 * ease.outCubic(clamp((tl - 0.3) / 1.2)), by = 650 + Math.sin(tl * 5) * 6;
    P.poly(ctx, [[bx - 130, by], [bx + 130, by], [bx + 90, by + 70], [bx - 100, by + 70]], '#e04a3a', INK, 6); P.rect(ctx, bx - 60, by - 70, 90, 70, '#fff', INK, 5, 8); P.rect(ctx, bx - 40, by - 55, 20, 20, '#7ac4e8', INK, 3); P.rect(ctx, bx + 10, by - 110, 18, 44, '#3a3e48', INK, 3);
    const fx = bx + 150 + 40 * clamp(1 - tl / 0.4); P.rect(ctx, fx, by - 10, 900, 90, '#dc9a7c', INK, 7, 45); P.rect(ctx, fx, by - 4, 880, 50, '#f7c6a6', null, 0, 30); P.ell(ctx, fx + 30, by + 34, 26, 30, '#f4b8a0', INK, 4);
  }, 0, { grade: { cool: '#8aa0b8', warm: 'rgba(255,230,200,0.3)', vig: 0.35 } }));
  tag(130.66, 131, 'LIKE A TOY BOAT', { fill: '#fff' });
  S(131, 'sea', { A: [guy(700, 1000, 0.8, (tl) => ({ ...A.stand3(tl, {}), expr: 'surprised', look: [Math.sin(tl * 1.5), -0.2] })), guy2(1050, 1000, 0.78, (tl) => ({ ...A.stand3(tl, {}), expr: 'surprised', look: [-Math.sin(tl * 1.2 + 1), 0] }), { flip: true })],
    under: deck, fg: rail, cam: C(1.0, 960, 560, 1.06, 960, 560), roll: (tl) => Math.sin(tl * 1.5) * 0.015 });
  S(131.55, 'sea', { A: [rex(260, 935, 0.3, 'walk', { vx: -40, flip: true, p: { wet: 1 } })], under: (ctx, tl, t) => Props.ship(ctx, 900, 790, 760, { rot: Math.sin(t * 1.3) * 0.02 }), fg: seaFg(840, 16, 2, 0.9), cam: C(1.0, 900, 560, 1.05, 880, 560) });

  // ================= ГОД 7: страх =================
  tag(132, 134, 'YEAR 7');
  S(132, 'bedroom', { v: 'broken', A: [rex(900, 958, 1.0, (tl) => ({ ...A.sitFloor(tl, { expr: 'scared' }), armL: [1.25, 2.0, 'fist'], armR: [1.05, 1.9, 'fist'], lean: 0.15, look: [0.2, 0.5], _dy: Math.sin(tl * 2) * 1 }))], cam: C(1.5, 960, 640, 1.65, 940, 650), grade: night });
  S(133, 'bedroom', { v: 'broken', A: [rex(760, 912, 1.0, 'lie', { pelvis: true, p: { expr: 'scared', look: [0, -0.9], sweat: 0.6 } })], fg: (ctx) => { P.rect(ctx, 720, 872, 520, 60, '#3a4a7a', INK, 4, 20); }, cam: C(2.1, 560, 860, 2.3, 560, 860), grade: night });
  // чих — и стены нет
  const sneezeT = 1.9;
  S(134, 'bedroom', { v: 'broken', A: [rex(900, 958, 1.0, (tl) => (tl < sneezeT ? { ...A.sitFloor(tl, { expr: tl < 0.9 ? 'awake' : 'closed' }), tilt: -0.12 * clamp((tl - 0.9) / 0.9), lean: -0.08 * clamp((tl - 0.9) / 0.9) } : { ...A.sitFloor(tl, { expr: 'shout' }), tilt: 0.18, lean: 0.2 }))],
    fg: (ctx, tl) => { if (tl > sneezeT) Props.dust(ctx, 760, 680, tl - sneezeT, 500, '230,235,255', 14, 3); }, cam: C(2.2, 900, 700, 2.4, 900, 690), fx: 'shake3', shakeAt: sneezeT, grade: night });
  hit(at(134, sneezeT), { amp: 60, flash: 0.6 });
  const hole = (ctx) => { const pts = [[40, 860], [20, 600], [90, 420], [60, 240], [200, 130], [380, 170], [520, 110], [640, 260], [700, 450], [660, 640], [720, 860]];
    ctx.save(); ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.clip();
    ctx.fillStyle = P.lin(ctx, 0, 100, 0, 860, [[0, '#050a1a'], [1, '#1c2a4a']]); ctx.fillRect(0, 0, 800, 900); for (let i = 0; i < 40; i++) P.ell(ctx, hash(i, 1) * 760, 120 + hash(i, 2) * 400, 2, 2, '#dfe6ff');
    for (let i = 0; i < 12; i++) { const x = i * 70 - 20, h = 120 + hash(i, 4) * 220; P.rect(ctx, x, 860 - h, 60, h, '#141a2c'); for (let k = 0; k < 4; k++) if (hash(i, k, 5) > 0.5) P.rect(ctx, x + 14, 860 - h + 20 + k * 40, 12, 14, '#ffd88a'); }
    ctx.restore(); ctx.strokeStyle = '#6a5a5a'; ctx.lineWidth = 18; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    for (let i = 0; i < 26; i++) { const x = 680 + hash(i, 6) * 700, y = 880 + hash(i, 7) * 150, r = 10 + hash(i, 8) * 26; P.poly(ctx, [[x - r, y], [x, y - r * 0.8], [x + r, y - r * 0.2], [x + r * 0.6, y + r * 0.5]], '#7a6a6a', INK, 3); } };
  S(134.75, 'bedroom', { v: 'broken', A: [rex(1120, 958, 0.95, (tl) => ({ ...A.sitFloor(tl, { expr: 'scared' }), look: [1, -0.2], dust: 0.6 }), { flip: true })], under: (ctx, tl) => { hole(ctx); Props.dust(ctx, 400, 700, tl + 0.3, 700, '200,200,210', 16, 6); }, cam: C(1.1, 860, 560, 1.15, 880, 560), fx: 'shake', grade: night, key: [700, 400] });
  // Вейл возвращается одна
  S(135, 'bedroom', { v: 'broken', A: [vale(260, 958, 0.95, (tl) => (tl < 2.2 ? A.walk(tl, {}) : { ...A.stand3(tl, {}), expr: 'calm' }), { vx: (tl) => 120 * Math.min(tl, 2.2) }), rex(1240, 958, 0.95, (tl) => ({ ...A.sitFloor(tl, { expr: 'calm' }), look: [1, 0] }), { flip: true })],
    under: hole, cam: C(1.1, 900, 560, 1.15, 860, 560), grade: night, key: [700, 400] });
  tag(135.5, 136, 'NO SOLDIERS', { fill: '#fff' });
  S(136, 'bedroom', { v: 'broken', A: [vale(600, 958, 0.95, 'talk', { talk: 'VALE', p: { brows: 0.15 } })], under: hole, fg: (ctx) => Props.backHead(ctx, 1010, 780, 1.5, true), cam: C(2.1, 760, 580, 2.3, 760, 580), grade: night, key: [500, 300] });
  S(136.55, 'bedroom', { v: 'broken', A: [rex(1240, 958, 0.95, (tl) => ({ ...A.sitFloor(tl, { expr: 'sad' }), look: [1, -0.5] }), { flip: true })], under: hole, cam: C(2.8, 1240, 700, 3.0, 1240, 700), grade: night, key: [700, 400] });
  S(137, 'bedroom', { v: 'broken', A: [rex(1240, 958, 0.95, (tl) => ({ ...A.sitFloor(tl, { expr: 'sad' }), armL: [1.0, 2.3, 'open'], armR: [0.85, 2.4, 'open'], look: [0.4, 0.8], tilt: 0.06 }), { flip: true })], under: hole, cam: C(2.2, 1220, 740, 2.4, 1220, 740), grade: night, key: [700, 400] });
  S(138, 'bedroom', { v: 'broken', A: [vale(560, 958, 0.9, 'walk', { flip: true, vx: -120, p: { expr: 'calm' } }), rex(1240, 958, 0.95, (tl) => ({ ...A.sitFloor(tl, { expr: 'sad' }), look: [1, -0.3] }), { flip: true })], under: hole, cam: C(1.25, 900, 600, 1.35, 940, 600), grade: night, key: [700, 400] });

  // ================= ГОД 8: гора =================
  tag(139, 141, 'YEAR 8');
  S(139, 'bedroom', insert((ctx, tl) => {
    P.rect(ctx, 520, 640, 900, 60, '#4a3428', INK, 6); P.rect(ctx, 560, 700, 820, 400, '#3a2a20', INK, 6);
    P.rect(ctx, 760, 430, 400, 210, '#16161c', INK, 8, 24); P.rect(ctx, 790, 460, 340, 150, '#0a0505', null, 0, 12);
    txt(ctx, '3:00', 960, 538, 120, '#ff3b2f', { stroke: null, strokeW: 0 }); P.glow(ctx, 960, 538, 220, 'rgba(255,60,40,0.8)', 0.3);
    P.rect(ctx, 1240, 520, 90, 120, 'rgba(200,220,255,0.35)', INK, 5, 8); const wv = Math.sin(tl * 30) * 6; P.rect(ctx, 1246, 560 + wv, 78, 74 - wv, 'rgba(120,170,255,0.5)');
  }, 0.85, { fx: 'shake2 rumble', grade: night }));
  S(139.5, 'town', { under: (ctx, tl) => { for (let i = 0; i < 18; i++) { const x = 800 + hash(i, 1) * 900, y = 300 + ((tl * 300 + hash(i, 2) * 500) % 600); P.ell(ctx, x, y, 6 + hash(i, 3) * 10, 6 + hash(i, 3) * 10, '#3a3a48', INK, 2); } }, cam: C(1.0, 960, 540, 1.05, 1000, 520), fx: 'shake2 rumble', shakeDur: 3 });
  tag(139.55, 140, 'EARTHQUAKE', { fill: '#ff5a4d', color: '#fff' });
  // откалывается полгоры
  const chunk = (ctx, tl, t, u, o = {}) => { const x = 1240 - 160 * u + (o.dx || 0), by = 520 + 260 * u * u + (o.dy || 0); ctx.save(); ctx.translate(x, by); ctx.rotate(-0.15 * u + (o.rot || 0)); ctx.translate(-x, -by); Props.mountain(ctx, x, by, o.w || 760, o.h || 380, t, { seed: 7, light: 0.35 }); ctx.restore(); return [x, by]; };
  S(140, 'town', { under: (ctx, tl, t) => { const u = ease.inCubic(clamp((tl - 1.0) / 2.4)); ctx.strokeStyle = `rgba(255,150,70,${clamp(tl / 0.6)})`; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(880, 560); ctx.lineTo(1000, 520); ctx.lineTo(1120, 580); ctx.lineTo(1260, 530); ctx.lineTo(1420, 590); ctx.lineTo(1560, 540); ctx.stroke();
      chunk(ctx, tl, t, u); Props.debris(ctx, 1000, 1500, 560, tl, 4, 20); }, cam: C(1.2, 1150, 560, 1.3, 1150, 600), fx: 'rumble' });
  // 3000 спящих
  const momBed = (expr, x = {}) => (tl) => ({ view: 'three', legL: [1.5, 1.55, -0.3], legR: [1.45, 1.6, -0.3], armL: [0.35, 1.0, 'open'], armR: [0.5, 1.15, 'open'], lean: -0.95, expr, look: [0.6, 0.1], footFront: false, shadow: false, ...x });
  const momBlanket = (MX, MY, MS) => (ctx) => { ctx.save(); ctx.scale(1 / MS, 1 / MS); ctx.translate(-MX, -MY); ctx.beginPath(); ctx.moveTo(MX - 50, MY - 6); ctx.bezierCurveTo(MX + 100, MY - 40, MX + 250, MY + 10, MX + 470, MY - 20); ctx.lineTo(MX + 470, MY + 100); ctx.lineTo(MX - 60, MY + 100); ctx.closePath(); ctx.fillStyle = '#8a5a7a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); };
  const MOMB = (expr, x = {}) => mom(1470, 690, 0.8, momBed(expr, x), { pelvis: true, overlay: momBlanket(1470, 690, 0.8) });
  S(141, 'bedroom', { A: [MOMB('closed')], under: (ctx) => { P.ell(ctx, 1320, 630, 90, 50, '#e8ecf4', INK, 4); }, cam: C(2.0, 1420, 620, 2.2, 1420, 620), grade: night, key: [1100, 300] });
  tag(141.05, 141.5, '3,000 PEOPLE ASLEEP', { fill: '#fff' });
  S(141.5, 'town', { under: (ctx, tl, t) => chunk(ctx, tl, t, 0.25 + 0.05 * tl), cam: C(1.6, 960, 760, 1.7, 960, 740), fx: 'rumble' });
  // 11 секунд
  S(142, 'town', { v: 'nomount', A: [rex(-200, 1040, 0.5, 'run', { vx: 950, p: { expr: 'determined' } })], cam: C(1.0, 960, 540, 1.0, 960, 540), fx: 'speed',
    draw: (ctx, tl) => { const v = Math.min(11, tl / 2.0 * 11); ctx.save(); ctx.translate(1600, 220); P.ell(ctx, 0, 0, 130, 130, '#f4ecdc', INK, 8); P.rect(ctx, -20, -170, 40, 40, '#c8ccd4', INK, 5); const a = v / 60 * PI * 2 * 5; ctx.strokeStyle = '#e04a3a'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a) * 100, -Math.cos(a) * 100); ctx.stroke(); ctx.restore(); txt(ctx, v.toFixed(1) + ' SEC', 1600, 410, 64, YEL); } });
  // Эверест
  S(143, 'dark', { draw: (ctx, tl, t) => { Props.mountain(ctx, 960, 900, 1400, 640, t, { seed: 3, light: 0.8 }); txt(ctx, 'MOUNT EVEREST', 960, 150, 70, '#dfe6ff');
    const v = 1e14 * ease.outCubic(clamp(tl / 2.2)); txt(ctx, (v < 1e14 * 0.995 ? Film.fmt(v) : '100,000,000,000,000') + ' KG', 960, 990, 74, YEL); } });
  S(144, 'dark', { draw: (ctx, tl, t) => { ctx.save(); ctx.globalAlpha = 0.35; Props.mountain(ctx, 760, 900, 1200, 560, t, { seed: 3, light: 0.4 }); ctx.restore(); txt(ctx, 'EVEREST', 760, 220, 60, '#9aa6c8');
    const u = ease.outBack(clamp(tl / 0.5)); ctx.save(); ctx.translate(1450, 900); ctx.scale(u, u); Props.mountain(ctx, 0, 0, 520, 260, t, { seed: 7, light: 0.8 }); ctx.restore(); if (tl > 0.4) Film.tagCard(ctx, 'THIS ONE', 1330, 480, tl, 0.4, { size: 54 }); } });
  // но она падает
  S(145, 'town', { under: (ctx, tl, t) => { const u = 0.3 + 0.35 * clamp(tl / 2.2); chunk(ctx, tl, t, u, { w: 900, h: 450 }); Props.debris(ctx, 900, 1500, 500, tl + 1, 6, 26); }, cam: C(1.0, 960, 540, 1.12, 1000, 600), fx: 'rumble' });
  S(T(469.0), 'town', { v: 'nomount', A: [rex(960, 1040, 0.75, 'stand3', { p: { expr: 'determined', look: [0.6, -1] } })],
    under: (ctx, tl) => { ctx.save(); ctx.globalAlpha = 0.5 * clamp(tl / 1.5); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H * clamp(tl / 1.8)); ctx.restore(); }, cam: C(2.0, 960, 720, 2.3, 960, 700), fx: 'rumble', key: [1000, 400] });
  // ловишь
  const holder = (s, o = {}) => rex(960, 1045, s, (tl) => ({ ...A.overhead(tl, { expr: o.expr || 'strain', shake: o.shake || 0 }), ...(o.p || {}) }), { dy: o.dy });
  const over = (a, o = {}) => (ctx, tl, t) => { const wl = wristAt(a, tl, t, -1), wr = wristAt(a, tl, t, 1); let by = Math.min(wl[1], wr[1]) - 120 * a.s; if (o.drop) by += o.drop(tl); Props.mountain(ctx, 960, by, o.w || 1500, o.h || 720, t, { seed: 7, light: o.light || 0.4 }); if (o.debris !== false) Props.debris(ctx, 960 - 600, 960 + 600, by + 60, tl + 3, 5, 24); };
  {
    const a = holder(0.42, { shake: 4 });
    S(146, 'town', { v: 'nomount', A: [a], under: over(a, { drop: (tl) => -700 * Math.pow(1 - clamp(tl / 0.22), 2) }), fg: (ctx, tl) => Props.dust(ctx, 960, 1040, tl - 0.22, 700, '170,160,170', 22, 3), cam: C(1.0, 960, 540, 1.08, 960, 560), fx: 'shake3', shakeAt: 0.22 });
    hit(at(146, 0.22), { amp: 80, dur: 0.9, flash: 0.8 });
  }
  S(147, 'town', { v: 'nomount', A: [rex(960, 990, 1.0, 'overhead', { o: { shake: 3, expr: 'strain' }, dy: (tl) => 22 * clamp(tl / 2.2) })], under: (ctx, tl) => Props.cracks(ctx, 960, 995, tl - 0.1, 8, 900), fg: (ctx, tl) => { Props.dust(ctx, 960, 1000, tl % 1.1, 420, '150,140,150', 18, 7); Props.dust(ctx, 760, 1000, (tl + 0.5) % 1.1, 300, '150,140,150', 12, 9); }, cam: C(2.6, 960, 850, 2.8, 960, 860), fx: 'rumble', key: [1000, 600] });
  {
    const a = holder(0.75, { expr: 'calm', shake: 1.5 });
    S(148, 'town', { v: 'nomount', A: [a], under: over(a, { w: 2400, h: 900, debris: false }), cam: C(1.4, 960, 560, 1.55, 960, 520), fx: 'rumble', key: [1000, 400] });
  }
  S(148.55, 'gym', { A: [sam(1000, 945, 1.05, 'talk', { flip: true, p: { look: [-0.5, 0.1] } })], cam: C(2.8, 1000, 470, 3.1, 1000, 470), fx: 'past', key: [850, 320] });
  word(148.6, 1.2, 'CONTROL.', { y: 950, size: 100, color: YEL });
  // ладони — мягко
  S(149, 'town', insert((ctx, tl, t) => {
    ctx.fillStyle = P.lin(ctx, 0, 0, 0, 560, [[0, '#2a2430'], [1, '#4d4250']]); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 470); for (let x = W; x >= 0; x -= 60) ctx.lineTo(x, 470 + hash(x, 3) * 50); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
    for (let i = 0; i < 40; i++) P.ell(ctx, hash(i, 1) * W, hash(i, 2) * 440, 20 + hash(i, 3) * 40, 10 + hash(i, 3) * 20, 'rgba(0,0,0,0.18)');
    const b = Math.sin(tl * 1.5) * 4; Props.palm(ctx, 700, 700 + b, 1.15, { close: 0.05 }); Props.palm(ctx, 1220, 700 + b, 1.15, { close: 0.05, flip: true });
  }, 0, { fx: 'rumble', grade: night }));
  word(149.35, 1.4, 'GENTLY.', { y: 960, size: 120, color: '#cfe0ff' });
  // если сжать — она рассыплется (воображение)
  {
    const a = rex(960, 1045, 0.42, (tl) => ({ ...A.overhead(tl, { expr: 'shout', shake: 6 }), armL: [PI + 0.5, PI + 0.14, tl > 0.5 ? 'fist' : 'open'], armR: [PI - 0.5, PI - 0.14, tl > 0.5 ? 'fist' : 'open'] }));
    S(150, 'town', { v: 'nomount', A: [a],
      under: (ctx, tl, t) => { const wl = wristAt(a, tl, t, -1), by = wl[1] - 50; const k = clamp((tl - 0.6) / 1.2);
        if (k <= 0) { Props.mountain(ctx, 960, by, 1500, 720, t, { seed: 7, light: 0.4 }); Props.cracks(ctx, 960, by - 300, tl - 0.5, 9, 900, 0.5); }
        else for (let i = 0; i < 26; i++) { const sx = 960 + (hash(i, 1) - 0.5) * 1400, sy = by - 100 - hash(i, 2) * 500, vx = (hash(i, 3) - 0.5) * 600, r = 50 + hash(i, 4) * 90; const x = sx + vx * k, y = sy + 1300 * k * k; P.poly(ctx, [[x - r, y], [x - r * 0.3, y - r], [x + r, y - r * 0.4], [x + r * 0.6, y + r * 0.6], [x - r * 0.5, y + r * 0.7]], '#4d4250', INK, 4); } },
      cam: C(1.0, 960, 540, 1.05, 960, 560), fx: 'shake2', shakeAt: 0.6, grade: { cool: '#6a2030', warm: 'rgba(255,80,60,0.45)', vig: 0.6 },
      post: (ctx) => { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(255,120,110,0.6)'; ctx.fillRect(0, 0, W, H); ctx.restore(); } });
    word(150.05, 1.5, 'IF YOU SQUEEZE...', { y: 170, size: 90, color: '#ff8a7a' });
  }
  {
    const a = holder(0.7, { expr: 'closed', shake: 0.8 });
    S(150.6, 'town', { v: 'nomount', A: [a], under: over(a, { w: 2300, h: 860, debris: false }), cam: C(1.6, 960, 600, 1.75, 960, 580), key: [1000, 400] });
  }
  // опускаешь по сантиметру
  {
    const a = rex(960, 1045, 0.42, (tl) => { const u = ease.inOutQuad(clamp(tl / 3.1)); return { ...Toon.mix(Anim.POSE.overhead, Anim.POSE.overheadLow, clamp(u * 1.6)), expr: 'calm', torsoSq: lerp(1, 0.8, u) }; });
    S(151, 'town', { v: 'nomount', A: [a], under: over(a, { debris: false }), fg: (ctx, tl) => { if (tl > 2.6) Props.dust(ctx, 960, 1040, tl - 2.6, 900, '150,140,150', 24, 4); }, cam: C(1.0, 960, 540, 1.05, 960, 560), fx: 'motes' });
    word(151.2, 2.4, (dt) => (1 + Math.floor(dt * 1.6)) + ' CM', { x: 330, y: 220, size: 120, color: YEL });
  }
  // рассвет: никто даже не проснулся
  S(152, 'town', { v: 'dawn', A: [rex(420, 1040, 0.5, (tl) => ({ ...A.sitFloor(tl, { expr: 'smile' }), dust: 0.7, look: [1, -0.2] }))], under: (ctx, tl, t) => { Props.mountain(ctx, 1450, 1000, 700, 330, t, { seed: 7, light: 1 }); }, cam: C(1.0, 960, 540, 1.05, 900, 560), grade: { cool: '#7a6a80', warm: 'rgba(255,200,140,0.55)', vig: 0.4 }, key: [300, 760] });
  S(152.5, 'bedroom', { A: [MOMB('smile', { armL: [PI + 0.35, PI + 0.1, 'open'], armR: [PI - 0.25, PI - 0.05, 'open'], lean: -0.2 })], under: (ctx) => { P.ell(ctx, 1320, 630, 90, 50, '#e8ecf4', INK, 4); }, cam: C(1.7, 1470, 560, 1.85, 1470, 560), grade: { cool: '#7a6a80', warm: 'rgba(255,210,150,0.6)', vig: 0.4 }, key: [1000, 300] });
  tag(152.55, 153, 'NOBODY WOKE UP', { fill: '#fff' });

  // ================= ГОД 9: яйца =================
  tag(153, 155, 'YEAR 9');
  const carton = (ctx) => { P.rect(ctx, 1080, 660, 260, 50, '#c8b89a', INK, 4, 8); for (let i = 0; i < 5; i++) Props.egg(ctx, 1110 + i * 50, 650, 22); };
  S(153, 'kitchen', { A: [rex(900, 930, 1.0, (tl) => ({ ...A.stand3(tl, {}), expr: 'determined', look: [1, 0.7] }))], fg: (ctx) => { SetKit.table(ctx, 0); carton(ctx); }, cam: C(1.6, 960, 560, 1.75, 960, 560), key: [960, 300] });
  const eggIns = (fn, hue = 'rgba(16,12,20,0.6)') => insert((ctx, tl, t) => { ctx.fillStyle = hue; ctx.fillRect(0, 0, W, H); fn(ctx, tl, t); }, 0.2);
  S(154, 'kitchen', eggIns((ctx, tl) => { const c = 0.25 * ease.inOutQuad(clamp(tl / 1.6)); Props.palm(ctx, 960, 760, 1.3, { close: c }); Props.egg(ctx, 960, 680, 80); }));
  const splatIns = (label, sx = 960, rot = 0, at0 = 0.45) => eggIns((ctx, tl) => { ctx.save(); ctx.translate(sx, 540); ctx.rotate(rot); ctx.translate(-960, -540);
    const k = clamp((tl - at0) / 0.12); Props.palm(ctx, 960, 760, 1.3, { close: lerp(0.2, 1, k) }); if (tl < at0) Props.egg(ctx, 960, 680, 80, { crack: clamp((tl - at0 + 0.15) / 0.15) }); else Props.egg(ctx, 960, 640, 90, { splat: (tl - at0) / 0.5 }); ctx.restore();
    if (tl > at0) Film.tagCard(ctx, label, 80, 60, tl, at0, { fill: '#fff', size: 64 }); });
  S(155, 'kitchen', { ...splatIns('DAY 1', 960, 0, 0.5), fx: 'shake2', shakeAt: 0.5 });
  hit(at(155, 0.5), { amp: 30, flash: 0.3, col: '255,230,150' });
  S(156, 'kitchen', { ...splatIns('DAY 2', 900, -0.08, 0.35), fx: 'shake', shakeAt: 0.35 });
  S(156.22, 'kitchen', { ...splatIns('DAY 3', 1020, 0.08, 0.3), fx: 'shake', shakeAt: 0.3 });
  S(156.44, 'kitchen', { ...splatIns('DAY 100', 960, -0.04, 0.3), fx: 'shake', shakeAt: 0.3 });
  [[156, 0.35], [156.22, 0.3], [156.44, 0.3]].forEach(([i, d]) => hit(at(i, d), { amp: 18, flash: 0.15, col: '255,230,150' }));
  // гора скорлупы
  const shells = (ctx, cx, by, w, h) => { for (let i = 0; i < 160; i++) { const u = hash(i, 1), x = cx + (u - 0.5) * w * (1 - hash(i, 2) * 0.6), y = by - hash(i, 2) * h * (1 - Math.abs(u - 0.5) * 1.6), r = 16 + hash(i, 3) * 14, a = hash(i, 4) * PI;
    P.poly(ctx, [[x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a + 2) * r, y + Math.sin(a + 2) * r], [x + Math.cos(a + 3.6) * r * 0.7, y + Math.sin(a + 3.6) * r * 0.7]], hash(i, 5) > 0.85 ? '#ffb320' : '#f4ecdc', INK, 2); } };
  S(156.68, 'kitchen', { A: [rex(1200, 958, 0.9, (tl) => ({ ...A.sitFloor(tl, { expr: 'sad' }), dust: 0, look: [-0.4, 0.3] }), { flip: true })], under: (ctx) => shells(ctx, 780, 960, 640, 300), cam: C(1.4, 980, 700, 1.5, 980, 700), key: [960, 300] });
  S(157, 'kitchen', { A: [rex(1200, 958, 0.9, (tl) => ({ ...A.sitFloor(tl, { expr: 'sad' }), look: [-0.4, 0.3] }), { flip: true })], under: (ctx) => shells(ctx, 760, 960, 900, 520), cam: C(1.05, 960, 560, 1.12, 960, 600), key: [960, 300] });
  word(157.1, 3.2, (dt) => Film.fmt(Math.min(4312, 4312 * ease.outCubic(clamp(dt / 1.8)))), { y: 200, size: 170, color: YEL, sub: 'BROKEN EGGS' });
  // и вдруг — не разбилось
  S(158, 'kitchen', eggIns((ctx, tl) => { const c = 0.35 * ease.inOutQuad(clamp(tl / 2.2)); Props.palm(ctx, 960, 760, 1.3, { close: c }); Props.egg(ctx, 960, 690, 80, { glow: 0.5 * clamp((tl - 2.2) / 0.5) }); }, 'rgba(16,12,20,0.7)'));
  S(159, 'kitchen', { A: [rex(960, 930, 1.0, (tl) => ({ ...A.stand(tl, {}), armL: [0.35, 2.1, 'open'], armR: [0.12, 0.05, 'fist'], expr: 'calm', look: [0, 0.7] }), { prop: (ctx, J) => Props.egg(ctx, J.wristL[0] + 10, J.wristL[1] - 34, 22) })],
    fg: (ctx) => SetKit.table(ctx, 0), draw: (ctx, tl) => { Props.clock(ctx, 1580, 230, 90, 7 + tl * 0.33); }, cam: C(1.55, 1060, 520, 1.6, 1060, 520), key: [960, 300] });
  tag(159.3, 160, '1 HOUR LATER', { fill: '#fff' });
  S(160, 'kitchen', { A: [rex(960, 930, 1.0, (tl) => ({ ...A.stand(tl, {}), armL: [0.35, 2.1, 'open'], armR: [0.12, 0.05, 'fist'], expr: 'smile', wet: 1, tear: (tl * 0.6) % 1, look: [0, 0.6] }), { prop: (ctx, J) => Props.egg(ctx, J.wristL[0] + 10, J.wristL[1] - 34, 22, { glow: 0.3 }) })],
    cam: C(2.8, 960, 470, 3.0, 960, 470), key: [960, 300] });

  // ================= ГОД 10: рука мамы =================
  S(161, 'sunset', { A: [rex(960, 965, 0.42, 'stand', { p: { expr: 'calm' } })], cam: C(1.0, 960, 540, 1.08, 960, 520), fx: 'embers' });
  word(161.05, 2.4, 'DAY 3,650', { y: 300, size: 200, color: YEL });
  S(162, 'dark', { draw: (ctx, tl) => { const v = 5.9e15 * Math.pow(clamp(tl / 1.6), 3); txt(ctx, '×' + Film.fmt(v), 960, 480, 120, YEL); txt(ctx, 'STRONGER', 960, 640, 80, '#dfe6ff'); } });
  // сравнение: день 1 и день 3650
  S(162.5, 'dark', { A: [rex(520, 980, 0.82, 'liftFail', { prop: Props.bar({ plates: 0, floor: true }) }), rex(1420, 980, 0.82, 'stand', { p: { expr: 'calm' } })],
    post: (ctx, tl) => { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W / 2, H); ctx.clip(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'rgba(128,128,128,0.9)'; ctx.fillRect(0, 0, W, H); ctx.restore(); ctx.fillStyle = INK; ctx.fillRect(W / 2 - 5, 0, 10, H);
      txt(ctx, 'DAY 1', W / 4, 120, 80, '#dfe6ff'); txt(ctx, 'DAY 3,650', W * 0.75, 120, 80, YEL); }, cam: C(1.0, 960, 540, 1.04, 960, 540) });
  // кухня: мама тянется к руке — и ты не отдёргиваешь
  S(163, 'kitchen', { v: 'drawing', A: [mom(700, 930, 1.0, 'stand3', { p: { expr: 'smile', look: [1, 0] } }), rex(1700, 930, 1.0, (tl) => (tl < 1.3 ? A.walk(tl, {}) : { ...A.stand3(tl, {}), expr: 'smile' }), { flip: true, vx: (tl) => -370 * Math.min(tl, 1.3) })],
    fg: (ctx) => SetKit.table(ctx, 0), cam: C(1.2, 1100, 560, 1.3, 1000, 560), key: [960, 300] });
  S(164, 'kitchen', { v: 'drawing', A: [mom(700, 930, 1.0, 'reach', { o: { dur: 1.4, from: 0.4 } }), rex(1220, 930, 1.0, 'stand3', { flip: true, p: { expr: 'calm', look: [1, 0.4] } })], fg: (ctx) => SetKit.table(ctx, 0), cam: C(1.55, 960, 560, 1.7, 980, 560), key: [960, 300] });
  S(165, 'kitchen', { v: 'drawing', A: [rex(1100, 930, 1.0, (tl) => ({ ...A.stand3(tl, {}), expr: tl < 1.6 ? 'awake' : 'calm', look: [1, 0.6], _dx: 0 }), { flip: true })], fg: (ctx) => SetKit.table(ctx, 0), cam: C(2.4, 1080, 520, 2.7, 1080, 520), key: [900, 300] });
  // руки крупно
  const hands = (hold) => insert((ctx, tl) => {
    ctx.fillStyle = P.lin(ctx, 0, 0, 0, H, [[0, '#2a1e1a'], [1, '#5a3a28']]); ctx.fillRect(0, 0, W, H); P.glow(ctx, 960, 300, 700, 'rgba(255,190,120,0.8)', 0.6);
    ctx.save(); ctx.translate(1220, 600); ctx.rotate(-0.08); // рука Рекса (справа)
    P.rect(ctx, 0, -70, 900, 150, '#dc9a7c', INK, 7, 70); P.rect(ctx, 0, -64, 880, 90, '#f7c6a6', null, 0, 50); P.rect(ctx, 120, -78, 180, 166, '#efe8de', INK, 6, 24);
    P.ell(ctx, -60, 0, 150, 100, '#f7c6a6', INK, 7); const c = hold * ease.inOutQuad(clamp(tl / 2.0));
    const fingers = () => { ctx.save(); ctx.translate(1220, 600); ctx.rotate(-0.08); for (let k = 0; k < 4; k++) { ctx.save(); ctx.translate(-150, -60 + k * 42); ctx.rotate(PI / 2 + 0.1 - c * 0.9); P.rect(ctx, -20, -130, 40, 130, '#f7c6a6', INK, 5, 20); ctx.restore(); } ctx.restore(); };
    ctx.restore(); if (!hold) fingers();
    const m = ease.outCubic(clamp((tl - (hold ? 0 : 0.6)) / 1.2)), mx = hold ? 0 : lerp(-500, 0, m); // рука мамы (слева)
    ctx.save(); ctx.translate(700 + mx, 575); ctx.rotate(0.06);
    P.rect(ctx, -1000, -60, 1000, 130, '#d8c3a0', INK, 7, 60); P.rect(ctx, -60, -64, 70, 138, '#c7b18d', INK, 5, 20);
    P.ell(ctx, 120, 0, 140, 80, '#f3c4a6', INK, 7); for (let k = 0; k < 4; k++) P.rect(ctx, 210, -56 + k * 34, 150, 30, '#f3c4a6', INK, 5, 15);
    ctx.restore(); if (hold) fingers();
    if (hold && tl > 1.6) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 12; i++) { const ph = (tl * 0.6 + hash(i, 1)) % 1; ctx.fillStyle = `rgba(255,230,180,${0.6 * (1 - ph)})`; ctx.beginPath(); ctx.arc(700 + hash(i, 2) * 500, 560 - ph * 200 + hash(i, 3) * 60, 4 + hash(i, 4) * 4, 0, PI * 2); ctx.fill(); } ctx.restore(); }
  }, 0, { grade: { cool: '#6a4a40', warm: 'rgba(255,190,120,0.6)', vig: 0.5 } });
  S(165.45, 'kitchen', hands(0));
  S(166, 'kitchen', hands(1));
  word(166.4, 1.6, 'LIKE GLASS', { y: 940, size: 110, color: '#dff0ff' });
  S(167, 'kitchen', { v: 'drawing', A: [rex(1100, 930, 1.0, (tl) => ({ ...A.stand3(tl, {}), expr: 'smile', wet: 0.9, tear: (tl * 0.5) % 1, look: [1, 0.5] }), { flip: true })], fg: (ctx) => SetKit.table(ctx, 0), cam: C(2.8, 1090, 500, 3.0, 1090, 500), key: [900, 300] });
  S(168, 'kitchen', { v: 'drawing', A: [mom(760, 930, 1.0, (tl) => ({ ...A.reach(9, { dur: 0.1 }), expr: 'smile', look: [1, 0.3] })), rex(1160, 930, 1.0, (tl) => ({ ...A.reach(9, { dur: 0.1 }), expr: 'smile', look: [1, 0.3] }), { flip: true })],
    fg: (ctx) => SetKit.table(ctx, 0), cam: C(1.7, 960, 540, 1.45, 960, 560), key: [960, 300] });
  word(168.5, 1.9, 'EVERY SINGLE DAY', { y: 960, size: 84 });
  // пустой гриф на полке
  S(169, 'bedroom', insert((ctx, tl) => {
    ctx.fillStyle = P.lin(ctx, 0, 0, 0, H, [[0, '#1a1c2a'], [1, '#2a2434']]); ctx.fillRect(0, 0, W, H); P.glow(ctx, 640, 380, 700, 'rgba(255,190,110,0.8)', 0.6);
    ctx.save(); const z = 1 + tl * 0.03; ctx.translate(960, 540); ctx.scale(z, z); ctx.translate(-960, -540);
    P.rect(ctx, 260, 620, 1400, 40, '#7a5236', INK, 6, 6); for (const x of [420, 1500]) P.poly(ctx, [[x - 20, 660], [x + 20, 660], [x + 20, 740], [x - 20, 700]], '#5a3a26', INK, 4);
    for (const x of [520, 1400]) { P.rect(ctx, x - 16, 520, 32, 100, '#3a3e48', INK, 4, 6); }
    ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(300, 530); ctx.lineTo(1620, 530); ctx.stroke(); ctx.strokeStyle = '#b9bec8'; ctx.lineWidth = 22; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 6; ctx.stroke();
    for (const s of [-1, 1]) P.rect(ctx, 960 + s * 560 - (s < 0 ? 140 : 0), 510, 140, 40, '#a3a8b2', INK, 5, 8);
    ctx.save(); ctx.translate(1300, 320); ctx.rotate(0.05); P.rect(ctx, -170, -110, 340, 220, '#f8f3e6', INK, 4); G.text(ctx, 'MY RULE:', 0, -40, { size: 40, align: 'center', color: '#2a2a4a', fam: 'Arial Black, Arial', weight: 900, boil: 0 }); G.text(ctx, '+1% EVERY DAY', 0, 30, { size: 40, align: 'center', color: '#c0392b', fam: 'Arial Black, Arial', weight: 900, boil: 0 }); P.ell(ctx, 0, -100, 10, 10, '#e74c3c'); ctx.restore();
    ctx.restore(); for (let i = 0; i < 40; i++) { const x = (hash(i, 1) * W + tl * 12) % W, y = (hash(i, 2) * H + Math.sin(tl + i) * 20) % H; ctx.fillStyle = 'rgba(255,230,190,0.35)'; ctx.fillRect(x, y, 3, 3); }
  }, 0, { grade: { cool: '#3a3a60', warm: 'rgba(255,190,110,0.55)', vig: 0.55 } }));
  tag(169.3, 170, '20 KG', { x: 120, y: 820, fill: '#fff' });
  // у окна: завтра +1%
  S(170, 'bedroom', { A: [rex(1320, 945, 1.0, (tl) => ({ ...A.stand3(tl, {}), expr: 'calm', look: [1, -0.3] }), { flip: true })], cam: C(1.5, 1150, 520, 1.6, 1150, 520), grade: night, key: [1000, 300] });
  tag(170.25, 171, 'TOMORROW: +1%', { fill: YEL });
  S(171, 'bedroom', { A: [rex(1320, 945, 1.0, (tl) => ({ ...A.stand3(tl, {}), expr: tl > 1.6 ? 'smile' : 'calm', look: [1, -0.3] }), { flip: true })], cam: C(2.8, 1300, 470, 3.0, 1300, 470), grade: night, key: [1000, 300] });
  S(171.55, 'town', { v: 'nomount', cam: C(1.4, 960, 760, 1.0, 960, 540), draw: (ctx, tl) => {} });
  // финал: вопрос зрителю
  S(172, 'dark', { v: 'warm', A: [rex(960, 960, 0.8, (tl) => ({ ...A.stand(tl, {}), expr: 'smile', look: [0, 0] }))], cam: C(1.0, 960, 540, 1.06, 960, 560), key: [960, 400],
    draw: (ctx, tl) => { txt(ctx, 'WOULD YOU TAKE', 960, 130, 96, '#fff'); txt(ctx, 'THE 1%?', 960, 250, 150, YEL); if (tl > 1.0) { Film.tagCard(ctx, 'YES', 260, 520, tl, 1.0, { size: 90, fill: '#4ccf7a' }); Film.tagCard(ctx, 'NO', 1430, 520, tl, 1.2, { size: 90, fill: '#ff5a4d', color: '#fff' }); }
      if (tl > 2.0) txt(ctx, 'TELL ME IN THE COMMENTS ▼', 960, 1030, 54, '#fff'); } });
})();
