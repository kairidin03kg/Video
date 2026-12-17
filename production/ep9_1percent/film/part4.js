// ЧАСТЬ 4: Вейл и тросы, Год 4 (тормоза), смерть Сэма, Год 5 (Титан) — 4:22–6:45
(function () {
  const { S, T, C, tag, word, hit, rex, brick, sam, mom, vale, mina, soldier, act, wristAt, W, H, INK, YEL, atT, L } = Film;
  const { P } = SetKit, PI = Math.PI, { clamp, ease, lerp, hash } = U;
  const at = (i, d = 0) => T(atT(i) + d);
  const A = Anim.ANIM;
  const talkAt = (t, who) => (L.some((l) => l.w === who && t >= l.s && t <= l.e) && hash(Math.floor(t * 11), 3) > 0.35 ? 1 : 0);
  const head = (ctx, x, y, s, o) => Toon.head(ctx, x, y, s, { ...Toon.DEF, ...o });
  const backHead = (ctx, x, y, s) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    P.ell(ctx, 0, 190, 190, 90, '#963340', INK, 5); P.rect(ctx, -26, 60, 52, 80, '#dc9a7c', INK, 4);
    P.ell(ctx, 0, 0, 74, 76, '#f7c6a6', INK, 5); ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 72, 74, 0, 0, PI * 2); ctx.clip(); P.ell(ctx, -60, 10, 70, 90, 'rgba(160,90,70,0.45)'); ctx.restore();
    P.ell(ctx, 68, 8, 13, 20, '#e6a888', INK, 4);
    P.poly(ctx, [[-14, -70], [6, -104], [0, -84], [30, -112], [16, -72]], '#141012', INK, 3); ctx.restore(); };
  const fgHead = (x, y, s) => (ctx) => { ctx.save(); ctx.filter = 'blur(5px)'; backHead(ctx, x, y, s); ctx.restore(); };
  const stillA = (pose) => (tl) => ({ ...pose, _dy: Math.sin(tl * 2.3) * 1.5 });

  // ================= ВЕЙЛ =================
  const suvs = (k = 1, o = {}) => (ctx) => { const tx = [2120, 1660, 1200]; tx.forEach((x, i) => Props.suv(ctx, lerp(2700 + (2 - i) * 260, x, k), 968, 560, { door: o.door && i === 2 })); };
  S(79, 'road', { A: [rex(520, 950, 0.55, (tl) => (tl < 1.1 ? A.walk(tl, {}) : { ...A.stand3(tl, {}), expr: 'awake', look: [1, 0] }), { vx: (tl) => 90 * Math.min(tl, 1.1) })],
    under: (ctx, tl) => suvs(ease.outCubic(clamp(tl / 1.3)))(ctx), cam: C(1.0, 960, 540, 1.08, 1000, 560), fx: 'rumble' });
  S(80, 'road', { A: [soldier(1560, 952, 0.58, 'stand3', { flip: true, p: { expr: 'determined' } }), soldier(1900, 952, 0.58, 'stand3', { flip: true, p: { expr: 'determined' } }),
    vale(1240, 958, 0.6, (tl) => (tl < 1.5 ? A.walk(tl, {}) : { ...A.stand3(tl, {}), expr: 'calm' }), { flip: true, vx: (tl) => -80 * Math.min(tl, 1.5) })],
    under: suvs(1, { door: true }), cam: C(1.5, 1180, 640, 1.65, 1120, 640) });
  tag(80.35, 81, 'DR. VALE', { x: 1180, y: 250, fill: '#e8ecf4', rot: 0.03 });
  S(81, 'road', { A: [vale(1150, 958, 0.62, 'talk', { flip: true, talk: 'VALE', p: { brows: 0.2 } })], under: suvs(1), fg: fgHead(800, 780, 1.6), cam: C(2.3, 1040, 660, 2.5, 1050, 660), key: [1300, 300] });
  // 40 тросов
  const cab = (snap) => (ctx, tl) => Props.cables(ctx, 960, 935, 935, 960, 790, 40, snap == null ? -1 : snap(tl));
  const wrap = (ctx) => { for (let k = 0; k < 11; k++) { const y0 = -150 + k * 24, y1 = y0 + (k % 2 ? 40 : -34); ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-200, y0); ctx.lineTo(200, y1); ctx.stroke(); ctx.strokeStyle = '#c3cad6'; ctx.lineWidth = 5; ctx.stroke(); } };
  S(82, 'road', { A: [vale(1760, 950, 0.5, 'stand3', { flip: true, p: { expr: 'calm' } }), rex(960, 935, 0.5, 'stand', { p: { expr: 'calm', look: [0.5, 0.2] } })], fg: cab(), cam: C(1.4, 960, 760, 1.05, 960, 620) });
  tag(82.3, 82.62, '40 STEEL CABLES', { x: 1230, y: 110 });
  // вставка: анкер в асфальте, трос дрожит
  S(82.62, 'road', { draw: (ctx, tl) => {
    ctx.fillStyle = P.lin(ctx, 0, 0, 0, H, [[0, '#3a3a42'], [1, '#22222a']]); ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 120; i++) { ctx.fillStyle = `rgba(255,255,255,${0.04 + 0.05 * hash(i, 2)})`; ctx.fillRect(hash(i, 1) * W, hash(i, 3) * H, 4, 4); }
    ctx.save(); ctx.translate(820, 760); ctx.scale(1, 0.55); P.ell(ctx, 0, 0, 260, 260, '#5a5e68', INK, 8); for (let k = 0; k < 4; k++) { const a = k * PI / 2 + 0.6; P.ell(ctx, Math.cos(a) * 180, Math.sin(a) * 180, 34, 34, '#8a8f99', INK, 5); } ctx.restore();
    P.rect(ctx, 760, 600, 120, 170, '#6a6e78', INK, 7, 20); P.ell(ctx, 820, 610, 40, 30, '#3a3e48', INK, 6);
    const j = (hash(Math.floor(tl * 40), 5) - 0.5) * 10;
    ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(820, 610); ctx.lineTo(2100, -300 + j); ctx.stroke(); ctx.strokeStyle = '#b5bcc8'; ctx.lineWidth = 22; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 6; ctx.stroke();
    if (tl > 0.3 && tl < 0.6) { ctx.strokeStyle = '#ffd890'; ctx.lineWidth = 6; for (let i = 0; i < 10; i++) { const a = hash(i, 8) * PI * 2; ctx.beginPath(); ctx.moveTo(820 + Math.cos(a) * 80, 610 + Math.sin(a) * 50); ctx.lineTo(820 + Math.cos(a) * 180, 610 + Math.sin(a) * 110); ctx.stroke(); } }
  }, fx: 'shake', shakeAt: 0.3, grade: { cool: '#6a7690' } });
  S(83, 'road', { A: [rex(960, 935, 0.5, 'stand', { p: { expr: 'calm', look: [0.4, 0] }, overlay: wrap })], fg: cab(), cam: C(2.2, 960, 740, 2.4, 960, 740) });
  S(84, 'road', { A: [rex(960, 935, 0.5, 'stand', { p: { expr: 'closed', lean: -0.04, tilt: -0.05 }, overlay: wrap })], fg: cab(), cam: C(3.6, 960, 700, 4.0, 960, 705), fx: 'rumble', key: [1200, 450] });
  // все тросы рвутся
  const snapT = 0.45;
  const burst = (tl) => (tl < snapT ? { ...A.stand(tl, {}), expr: 'closed' } : { view: 'front', armL: [-1.3, -1.6, 'fist'], armR: [1.3, 1.6, 'fist'], legL: [-0.42, -0.1, 0], legR: [0.42, 0.1, 0], expr: 'shout' });
  const knock = (tl) => (tl < snapT + 0.05 ? { ...A.stand3(tl, {}), expr: 'scared' } : A.fallBack(tl - snapT - 0.05, {}));
  S(85, 'road', { A: [soldier(420, 945, 0.52, knock, {}), soldier(1520, 945, 0.52, knock, { flip: true }), rex(960, 935, 0.5, burst)],
    under: (ctx, tl) => Props.dust(ctx, 960, 935, tl - snapT, 420, '170,160,150', 18, 5), fg: cab((tl) => (tl < snapT ? -1 : tl - snapT)),
    cam: C(1.3, 960, 720, 1.05, 960, 600), fx: 'shake2', shakeAt: snapT });
  hit(at(85, snapT), { amp: 46, flash: 0.6 });
  // уходишь, солдаты целы
  const broken = (ctx) => { for (let i = 0; i < 26; i++) { const x = 150 + hash(i, 1) * 1650, y = 900 + hash(i, 2) * 150, a = hash(i, 3) * PI, l = 60 + hash(i, 4) * 120; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a) * l * 0.5, y - 20, x + Math.cos(a) * l, y + Math.sin(a) * l * 0.3); ctx.stroke(); ctx.strokeStyle = '#b5bcc8'; ctx.lineWidth = 4; ctx.stroke(); } };
  S(86, 'road', { A: [soldier(1150, 925, 0.5, 'sitFloor', { flip: true, p: { expr: 'scared' } }), soldier(1500, 925, 0.5, 'sitFloor', { flip: true, p: { expr: 'scared', look: [1, -0.2] } }),
    rex(560, 975, 0.58, 'walk', { vx: 80, p: { expr: 'calm' } })], under: broken, cam: C(1.3, 820, 680, 1.35, 1100, 680) });
  tag(86.55, 87, '0 SOLDIERS HURT', { fill: '#fff' });
  S(87, 'road', { A: [vale(1100, 958, 0.62, (tl) => ({ ...A.stand3(tl, {}), expr: 'smile', look: [1, 0], brows: 0.35 }), { flip: true })], under: suvs(1), cam: C(2.8, 1100, 660, 3.2, 1100, 665), key: [900, 450] });
  S(88, 'road', { A: [vale(1150, 958, 0.62, 'talk', { flip: true, talk: 'VALE', p: { brows: 0.3 } })], under: suvs(1), fg: fgHead(800, 800, 1.6), cam: C(2.2, 1060, 660, 2.5, 1080, 660), key: [1300, 300] });
  word(88.05, 1.7, 'SEE YOU IN 2 YEARS', { y: 140, size: 74, color: '#cfe0ff' });

  // ================= ГОД 4 =================
  tag(89, 91, 'YEAR 4');
  const containers = (ctx, J) => { const cx = (J.wristL[0] + J.wristR[0]) / 2, top = Math.min(J.wristL[1], J.wristR[1]) - 8, cols = ['#b8402f', '#2a6db0', '#d68a1f', '#2f8a5a'];
    for (let k = 0; k < 4; k++) { const y = top - (k + 1) * 150, off = (k % 2 ? 30 : -20); P.rect(ctx, cx - 340 + off, y, 680, 150, cols[k], INK, 8, 6); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 6; for (let x = cx - 310 + off; x < cx + 330 + off; x += 44) { ctx.beginPath(); ctx.moveTo(x, y + 14); ctx.lineTo(x, y + 136); ctx.stroke(); } P.rect(ctx, cx - 340 + off, y + 8, 680, 10, 'rgba(255,255,255,0.18)'); } };
  S(89, 'sunset', { A: [rex(960, 965, 0.52, 'overhead', { o: { expr: 'determined' }, prop: containers })], under: (ctx, tl) => Props.cracks(ctx, 960, 965, tl - 0.15, 7, 600, 0.16), cam: C(1.0, 960, 560, 1.1, 960, 520), fx: 'shake', shakeAt: 0.15 });
  word(89.4, 1.5, '40,000 TONS', { y: 150, size: 150, color: YEL });
  S(90, 'dark', { A: [rex(960, 1000, 0.95, 'flex')], cam: C(1.45, 960, 540, 1.6, 960, 540), key: [960, 300] });
  // рентген: мышца ломает кость
  S(90.4, 'dark', { draw: (ctx, tl) => {
    ctx.fillStyle = 'rgba(6,12,30,0.85)'; ctx.fillRect(0, 0, W, H);
    const k = ease.inOutQuad(clamp(tl / 1.3)), cr = tl > 1.5;
    ctx.save(); ctx.translate(960, 560);
    ctx.globalAlpha = 0.25; P.rect(ctx, -760, -230, 1520, 460, '#7aa0ff', null, 0, 230); ctx.globalAlpha = 1;
    // кость
    const bone = () => { ctx.beginPath(); ctx.ellipse(-620, 0, 90, 80, 0, 0, PI * 2); ctx.ellipse(620, 0, 90, 80, 0, 0, PI * 2); ctx.rect(-620, -46, 1240, 92); };
    ctx.fillStyle = '#e9f0ff'; bone(); ctx.fill(); ctx.strokeStyle = '#9fb6e8'; ctx.lineWidth = 6; ctx.stroke();
    // мышца
    const bulge = 120 + 110 * k;
    ctx.beginPath(); ctx.moveTo(-560, -40); ctx.bezierCurveTo(-300, -40 - bulge * 1.6, 300, -40 - bulge * 1.6, 560, -40); ctx.lineTo(-560, -40); ctx.fillStyle = 'rgba(230,70,70,0.85)'; ctx.fill(); ctx.strokeStyle = '#ff9a8a'; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,190,180,0.6)'; ctx.lineWidth = 4; for (let i = 1; i < 8; i++) { const f = i / 8; ctx.beginPath(); ctx.moveTo(-540, -40); ctx.bezierCurveTo(-300, -40 - bulge * 1.6 * f, 300, -40 - bulge * 1.6 * f, 540, -40); ctx.stroke(); }
    for (const sx of [-1, 1]) { ctx.strokeStyle = '#ffd0c0'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(sx * 560, -40); ctx.lineTo(sx * 600, -10); ctx.stroke(); }
    if (cr) { const g = clamp((tl - 1.5) / 0.15); ctx.strokeStyle = '#ff3b3b'; ctx.lineWidth = 10; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(20, -50); ctx.lineTo(-10, -20 * g); ctx.lineTo(30, 10 * g); ctx.lineTo(-5, 50 * g); ctx.stroke(); }
    ctx.restore();
    G.text(ctx, 'MUSCLE', 960, 200, { size: 64, align: 'center', color: '#ff8a7a', fam: 'Arial Black, Arial', weight: 900, boil: 0 });
    G.text(ctx, 'BONE', 960, 900, { size: 64, align: 'center', color: '#e9f0ff', fam: 'Arial Black, Arial', weight: 900, boil: 0 });
    if (cr) Film.tagCard(ctx, 'CRACK!', 1120, 380, tl, 1.5, { fill: '#ff3b3b', color: '#fff', size: 60 });
  }, fx: 'shake', shakeAt: 1.5 });
  // нервная система держит тормоза
  let NT = 0;
  const nerves = (ctx, J) => {
    const hc = [J.neck[0], J.neck[1] - 110], pel = [0, 0];
    const paths = [[hc, J.neck, J.shL, J.wristL], [hc, J.neck, J.shR, J.wristR], [hc, J.neck, pel, [-26, J.ground - 10]], [hc, J.neck, pel, [26, J.ground - 10]]];
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    P.glow(ctx, hc[0], hc[1], 70, 'rgba(90,200,255,0.9)', 0.3 + 0.1 * Math.sin(NT * 6));
    for (const p of paths) { ctx.strokeStyle = 'rgba(90,200,255,0.35)'; ctx.lineWidth = 16; ctx.beginPath(); p.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.stroke(); ctx.strokeStyle = 'rgba(190,240,255,0.9)'; ctx.lineWidth = 4; ctx.stroke();
      for (let d = 0; d < 3; d++) { const u = (NT * 0.9 + d / 3) % 1, seg = Math.min(2, Math.floor(u * 3)), f = u * 3 - seg; const a = p[seg + 1 > 3 ? 3 : seg], b = p[Math.min(3, seg + 1)]; P.ell(ctx, lerp(a[0], b[0], f), lerp(a[1], b[1], f), 10, 10, '#eaffff'); } }
    ctx.restore();
  };
  S(91, 'dark', { A: [rex(960, 1000, 0.95, 'stand', { p: { expr: 'calm' }, overlay: nerves })], under: (ctx, tl) => { NT = tl; }, cam: C(1.3, 960, 560, 1.42, 960, 560), key: [960, 300] });
  tag(91.05, 91.5, 'NERVOUS SYSTEM', { fill: '#9fe0ff' });
  const gauge = (vfn, o = {}) => (ctx, tl) => {
    ctx.fillStyle = 'rgba(6,8,18,0.8)'; ctx.fillRect(0, 0, W, H);
    const cx = 960, cy = 700, R = 420, a0 = PI * 1.1, a1 = PI * 1.9, lim = 0.3, v = vfn(tl);
    const arc = (u0, u1, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(cx, cy, R, lerp(a0, a1, u0), lerp(a0, a1, u1)); ctx.stroke(); };
    arc(0, 1, INK, 96); arc(0, lim, '#4ccf7a', 70); arc(lim, 1, o.off ? '#ff5a4d' : '#5a2a30', 70);
    for (let i = 0; i <= 10; i++) { const a = lerp(a0, a1, i / 10); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (R - 60), cy + Math.sin(a) * (R - 60)); ctx.lineTo(cx + Math.cos(a) * (R - 90), cy + Math.sin(a) * (R - 90)); ctx.stroke(); }
    const al = lerp(a0, a1, lim); ctx.strokeStyle = '#fff'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(cx + Math.cos(al) * (R - 50), cy + Math.sin(al) * (R - 50)); ctx.lineTo(cx + Math.cos(al) * (R + 60), cy + Math.sin(al) * (R + 60)); ctx.stroke();
    G.text(ctx, 'BRAKES', cx + Math.cos(al) * (R + 100) - 40, cy + Math.sin(al) * (R + 100), { size: 44, align: 'center', color: '#fff', fam: 'Arial Black, Arial', weight: 900, boil: 0 });
    const an = lerp(a0, a1, v); ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(an) * (R - 40), cy + Math.sin(an) * (R - 40)); ctx.stroke(); ctx.strokeStyle = '#ff7a3d'; ctx.lineWidth = 16; ctx.stroke();
    P.ell(ctx, cx, cy, 46, 46, '#2a2e3a', INK, 8);
    G.text(ctx, Math.round(v * 100) + '%', cx, cy + 150, { size: 120, align: 'center', color: v > lim + 0.02 ? '#ff5a4d' : '#fff', fam: 'Arial Black, Arial', weight: 900, boil: 0, stroke: INK, strokeW: 12 });
    G.text(ctx, o.title || 'MUSCLE POWER USED', cx, 170, { size: 60, align: 'center', color: '#dfe6ff', fam: 'Arial Black, Arial', weight: 900, boil: 0 });
    if (o.off && tl > 0.6) { ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4; for (let i = 0; i < 9; i++) { const a = hash(i, 4) * PI * 2; ctx.beginPath(); ctx.moveTo(1200, 420); let x = 1200, y = 420; for (let j = 0; j < 4; j++) { x += Math.cos(a + hash(i, j) - 0.5) * 70; y += Math.sin(a + hash(i, j) - 0.5) * 70; ctx.lineTo(x, y); } ctx.stroke(); } }
  };
  S(91.52, 'dark', { draw: gauge((tl) => Math.min(0.3, ease.outCubic(clamp(tl / 0.8)) * 0.34) + (tl > 0.7 ? (hash(Math.floor(tl * 30), 2) - 0.5) * 0.008 : 0)) });
  // мама поднимает машину
  {
    const m = mom(800, 962, 0.6, (tl) => ({ ...A.push(tl, {}), expr: 'strain' }));
    const car = (ctx, tl, t) => { const w = wristAt(m, tl, t, 1), d = 416.8, dy = 962 - w[1] + 6, px = w[0] + 20 + Math.sqrt(Math.max(0, d * d - dy * dy)); const rot = Math.atan2(w[1] - 6 - 962, w[0] + 20 - px) - Math.atan2(-26, -416); Props.car(ctx, px - 0.3 * 520, 962, 520, { rot, px, py: 962, color: '#3a7ac8' }); };
    S(92, 'road', { A: [m, mina(1110, 975, 0.42, 'sitFloor', { flip: true, p: { expr: 'scared', look: [1, -0.3] } })], under: car, cam: C(1.4, 1020, 700, 1.5, 1020, 700), fx: 'rumble', key: [1100, 300] });
    S(92.55, 'road', { A: [m], under: car, cam: C(2.7, 900, 750, 3.0, 900, 750), fx: 'rumble', key: [1100, 300] });
    tag(92.15, 92.55, 'TRUE STORIES', { fill: '#fff' });
  }
  S(93, 'dark', { draw: gauge((tl) => (tl < 0.3 ? 0.3 : lerp(0.3, 1.0, ease.outBack(clamp((tl - 0.3) / 0.45)))), { off: true }), fx: 'shake2', shakeAt: 0.6 });
  hit(at(93, 0.6), { amp: 30, flash: 0.35, col: '255,90,70' });
  word(93.45, 1.2, 'BRAKES: OFF', { y: 960, size: 100, color: '#ff5a4d' });
  // график: сила вверх, тормоза вниз
  S(94, 'dark', { draw: (ctx, tl) => {
    const x0 = 360, x1 = 1600, y0 = 880, y1 = 220, u = ease.inOutQuad(clamp(tl / 1.6));
    ctx.strokeStyle = '#dfe6ff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, y1 - 20); ctx.lineTo(x0, y0); ctx.lineTo(x1 + 30, y0); ctx.stroke();
    for (let i = 0; i <= 4; i++) G.text(ctx, 'Y' + i, lerp(x0, x1, i / 4), y0 + 50, { size: 36, align: 'center', color: '#9aa6c8', fam: 'Arial Black, Arial', weight: 900, boil: 0 });
    const line = (f, col, lab) => { ctx.strokeStyle = INK; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i <= 60 * u; i++) { const q = i / 60, x = lerp(x0, x1, q), y = lerp(y0, y1, f(q)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.stroke();
      const x = lerp(x0, x1, u), y = lerp(y0, y1, f(u)); P.ell(ctx, x, y, 18, 18, col, INK, 5); G.text(ctx, lab, x + 30, y - 30, { size: 46, color: col, fam: 'Arial Black, Arial', weight: 900, boil: 0, stroke: INK, strokeW: 8 }); };
    line((q) => (Math.exp(q * 3) - 1) / (Math.exp(3) - 1), YEL, 'STRENGTH'); line((q) => 0.85 - 0.75 * q, '#6ac8ff', 'BRAKES');
  } });
  S(95, 'bedroom', { A: [rex(1400, 892, 1.0, (tl) => ({ ...A.sitEdge(tl, {}), armL: [0.6, 1.95, 'open'], armR: [0.5, 2.05, 'open'], expr: 'scared', look: [0.3, 0.8], sweat: tl }))],
    under: (ctx, tl) => Props.cracks(ctx, 1460, 900, tl - 0.3, 9, 520, 0.14), cam: C(1.5, 1340, 640, 1.7, 1380, 680), key: [1050, 420], fx: 'shake', shakeAt: 0.3 });

  // ================= СЭМ =================
  const samBed = (expr, x = {}) => (tl) => ({ view: 'three', legL: [1.5, 1.55, -0.3], legR: [1.45, 1.6, -0.3], armL: [0.35, 1.0, 'open'], armR: [0.5, 1.15, 'open'], lean: -0.32, expr, look: [0.6, 0.1], footFront: false, shadow: false, ...x });
  const pillow = (ctx) => { P.ell(ctx, 450, 650, 95, 62, '#e8ecf4', INK, 5); P.ell(ctx, 430, 640, 60, 30, '#ffffff'); };
  const blanket = (ctx) => { ctx.beginPath(); ctx.moveTo(505, 738); ctx.bezierCurveTo(650, 700, 760, 760, 900, 724); ctx.bezierCurveTo(1000, 705, 1080, 730, 1150, 722); ctx.lineTo(1160, 815); ctx.lineTo(495, 815); ctx.closePath(); ctx.fillStyle = '#5b6f9a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(540, 760); ctx.bezierCurveTo(700, 740, 900, 770, 1120, 750); ctx.stroke(); };
  const SAMX = 560, SAMY = 745, SAMS = 0.75;
  const blanketRig = (ctx) => { ctx.save(); ctx.scale(1 / SAMS, 1 / SAMS); ctx.translate(-SAMX, -SAMY); blanket(ctx); ctx.restore(); };
  const samA = (expr, o = {}, x = {}) => sam(SAMX, SAMY, SAMS, samBed(expr, x), { pelvis: true, overlay: blanketRig, ...o });
  S(96, 'samroom', { A: [samA('closed')], under: pillow, cam: C(1.25, 760, 620, 1.4, 700, 630) });
  // заходишь каждый вечер
  S(97, 'samroom', { A: [samA('smile', {}, { look: [1, 0] }), rex(1650, 955, 0.7, (tl) => (tl < 1.7 ? A.walk(tl, {}) : { ...A.stand3(tl, {}), expr: 'smile' }), { flip: true, vx: (tl) => -200 * Math.min(tl, 1.7) })],
    under: pillow, cam: C(1.05, 1000, 560, 1.12, 960, 580) });
  tag(97.05, 97.35, 'EVERY EVENING', { fill: '#fff' });
  // стул ломается
  {
    const brk = 0.9, CX = 1240, FY = 955, s = 0.7, seat = FY - 122 * s + 10;
    const chair = (ctx, tl) => { if (tl < brk) { P.rect(ctx, CX - 80, seat, 160, 22, '#7a5236', INK, 4, 6); P.rect(ctx, CX - 70, seat + 22, 16, FY - seat - 22, '#5a3a26', INK, 3); P.rect(ctx, CX + 54, seat + 22, 16, FY - seat - 22, '#5a3a26', INK, 3); P.rect(ctx, CX + 60, seat - 150, 18, 172, '#5a3a26', INK, 3); return; }
      const u = tl - brk; for (let i = 0; i < 5; i++) { const vx = (hash(i, 1) - 0.5) * 900, vy = -300 - hash(i, 2) * 300, x = CX + vx * u, y = Math.min(FY - 8, seat + vy * u + 1600 * u * u); ctx.save(); ctx.translate(x, y); ctx.rotate((hash(i, 3) - 0.5) * 14 * u); P.rect(ctx, -50, -8, i < 2 ? 100 : 60, 16, '#6a4630', INK, 3); ctx.restore(); }
      Props.dust(ctx, CX, FY, u, 260, '150,130,120', 12, 2); };
    const sitDrop = (tl) => (tl < brk ? { ...A.sitChair(tl, { expr: 'calm' }), look: [0.7, -0.2] } : { ...A.sitFloor(tl, { expr: 'surprised' }), _dy: -94 * (1 - clamp((tl - brk) / 0.12)) });
    S(97.42, 'samroom', { A: [samA('smile', {}, { look: [1, 0] }), rex(CX - 10, FY, s, sitDrop, { flip: true })], under: (ctx, tl) => { pillow(ctx); chair(ctx, tl); }, cam: C(1.55, 1080, 700, 1.65, 1120, 720), fx: 'shake', shakeAt: brk });
  }
  const REXF = () => rex(1060, 958, 0.7, (tl) => ({ ...A.sitFloor(tl, { expr: 'smile' }), look: [0.6, -0.5] }), { flip: true });
  S(97.76, 'samroom', { A: [samA('smile', {}, { look: [1, 0.2] }), REXF()], under: pillow, cam: C(1.4, 900, 660, 1.5, 880, 660) });
  S(98, 'samroom', { A: [samA('talk', { talk: 'SAM' }, { look: [1, 0.3] })], under: pillow, cam: C(2.7, 540, 600, 2.9, 530, 600), key: [700, 520] });
  S(99, 'samroom', { A: [rex(1060, 958, 0.7, (tl) => ({ ...A.sitFloor(tl, { expr: 'smile' }), look: [0.6, -0.5], tilt: Math.sin(clamp(tl / 0.9) * PI * 2) * 0.1, wet: 0.4 }), { flip: true })], under: pillow, cam: C(2.8, 1060, 770, 3.0, 1060, 770), key: [760, 520] });
  // вспышка: пустой гриф, день 1
  S(99.45, 'gym', { A: [rex(960, 945, 1.0, 'liftFail', { prop: Props.bar({ plates: 0, floor: true }) })], cam: C(1.3, 960, 620, 1.4, 960, 620), fx: 'past' });
  word(99.5, 1.3, 'DAY 1', { y: 190, size: 130 });
  S(100, 'samroom', { A: [samA('talk', { talk: 'SAM' }, { look: [1, 0.3] }), REXF()], under: pillow, cam: C(1.7, 780, 660, 1.85, 760, 650) });
  S(100.6, 'samroom', { A: [samA('smile', {}, { look: [1, 0.3], wet: 0.3 })], under: pillow, cam: C(2.9, 530, 590, 3.2, 525, 590), key: [700, 520] });
  // похороны
  const coffinRex = (x, vx) => rex(x, 975, 0.6, 'carry', { vx, prop: Props.coffin(600), p: { wet: 0.5 } });
  S(101, 'cemetery', { A: [mom(1430, 965, 0.55, 'stand3', { flip: true, p: { expr: 'cry', tear: 0.5, look: [0, 0.8] } }), mina(1580, 968, 0.45, 'stand3', { flip: true, p: { expr: 'sad', look: [0, 0.8] } }), coffinRex(420, 70)],
    cam: C(1.1, 900, 600, 1.15, 950, 600), fx: 'rain', key: [800, 350] });
  S(102, 'cemetery', { A: [coffinRex(800, 40)], cam: C(2.0, 840, 620, 2.15, 870, 630), fx: 'rain', key: [800, 350] });
  word(102.35, 1.4, 'THE LIGHTEST', { y: 960, size: 110 });
  S(103, 'cemetery', { A: [rex(960, 975, 0.6, (tl) => ({ ...A.carry(tl, {}), expr: 'sad', wet: 0.8, tear: (tl * 0.6) % 1 }), { prop: Props.coffin(600) })], cam: C(3.5, 960, 700, 3.8, 960, 700), fx: 'rain', key: [800, 350] });
  word(103.05, 1.5, 'AND THE HEAVIEST', { y: 960, size: 100, color: YEL });

  // ================= ГОД 5 =================
  tag(104, 106, 'YEAR 5');
  S(104, 'desert', { A: [rex(380, 962, 0.45, 'walk', { vx: 120 })], cam: C(1.0, 960, 540, 1.06, 1000, 560), fx: 'motes' });
  word(104.35, 2.0, '1,500,000 TONS', { y: 180, size: 130, color: YEL });
  const empire = (ctx, J) => { const cx = (J.wristL[0] + J.wristR[0]) / 2, top = Math.min(J.wristL[1], J.wristR[1]) - 10;
    P.rect(ctx, cx - 470, top - 30, 940, 34, '#5a5e68', INK, 6, 6);
    for (let k = 0; k < 4; k++) { const x = cx - 350 + k * 233, b = top - 30;
      P.poly(ctx, [[x - 90, b], [x - 90, b - 420], [x - 64, b - 420], [x - 64, b - 560], [x - 40, b - 560], [x - 40, b - 680], [x - 18, b - 680], [x - 10, b - 760], [x + 10, b - 760], [x + 18, b - 680], [x + 40, b - 680], [x + 40, b - 560], [x + 64, b - 560], [x + 64, b - 420], [x + 90, b - 420], [x + 90, b]], '#8a94b0', INK, 6);
      P.rect(ctx, x - 3, b - 860, 6, 100, '#8a94b0', INK, 3);
      ctx.fillStyle = 'rgba(255,230,150,0.7)'; for (let r = 0; r < 12; r++) for (let c = 0; c < 4; c++) if (hash(k, r, c) > 0.45) ctx.fillRect(x - 70 + c * 38, b - 400 + r * 32, 14, 16); } };
  S(105, 'dark', { A: [rex(580, 1045, 0.62, 'overhead', { o: { expr: 'calm' }, prop: empire })], cam: C(1.0, 960, 540, 1.05, 960, 540) });
  word(105.3, 1.6, '= 4', { x: 1360, y: 430, size: 220, color: YEL, sub: 'EMPIRE STATE BUILDINGS' });
  const tablet = (ctx, J) => { const cx = (J.wristL[0] + J.wristR[0]) / 2, cy = (J.wristL[1] + J.wristR[1]) / 2; P.rect(ctx, cx - 60, cy - 90, 120, 86, '#1a1e26', INK, 4, 8); P.rect(ctx, cx - 50, cy - 82, 100, 70, '#4ad0ff'); };
  S(106, 'desert', { A: [soldier(1450, 955, 0.5, 'stand3', { flip: true }), soldier(1650, 955, 0.5, 'stand3', { flip: true }), vale(1050, 962, 0.62, 'phone', { flip: true, p: { expr: 'smile', look: [-0.2, 0.5] }, prop: tablet })], cam: C(2.2, 1080, 660, 2.4, 1080, 660), fx: 'motes' });
  // из песка встаёт Титан
  const clipSand = (gy, fn) => (ctx, tl, t) => { ctx.save(); ctx.beginPath(); ctx.rect(-200, -400, W + 400, gy + 400); ctx.clip(); fn(ctx, tl, t); ctx.restore(); };
  S(107, 'desert', { A: [rex(420, 980, 0.32, 'stand3', { p: { expr: 'awake', look: [0.7, -0.8] } })],
    under: (ctx, tl) => { const k = ease.inOutCubic(clamp(tl / 2.9)); clipSand(935, (c) => Props.titan(c, 1260, 960, 0.62, { sink: 1 - k, eye: clamp((tl - 2.4) / 0.3) }))(ctx, tl);
      Props.dust(ctx, 1260, 935, tl % 1.4, 520, '210,160,110', 14, 3); Props.dust(ctx, 1150, 935, (tl + 0.7) % 1.4, 420, '210,160,110', 12, 8);
      for (let i = 0; i < 40; i++) { const x = 1260 + (hash(i, 1) - 0.5) * 520, y0 = 935 - 700 * (1 - k) * 0 - 600 * k * hash(i, 2), ph = (tl * 1.2 + hash(i, 3)) % 1; ctx.fillStyle = 'rgba(200,150,100,0.7)'; ctx.fillRect(x, y0 + ph * (935 - y0), 6, 18); } },
    cam: C(1.0, 960, 560, 1.08, 1060, 540), fx: 'rumble shake', shakeAt: 0, shakeDur: 3 });
  // 40 метров
  S(108, 'desert', { A: [rex(700, 1000, 0.2, 'stand3', { p: { expr: 'awake', look: [0.5, -1] } })], under: (ctx, tl) => { Props.titan(ctx, 1150, 1000, 0.8, { eye: 1, armL: 0.15, armR: -0.15 }); const top = 1000 - 1190 * 0.8, x = 1720, u = ease.outCubic(clamp(tl / 0.8));
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, 1000); ctx.lineTo(x, lerp(1000, top, u)); ctx.stroke(); for (const y of [1000, lerp(1000, top, u)]) { ctx.beginPath(); ctx.moveTo(x - 30, y); ctx.lineTo(x + 30, y); ctx.stroke(); }
      if (tl > 0.6) Film.tagCard(ctx, '40 M', x - 130, 470, tl, 0.6, { size: 70, fill: '#fff' }); },
    cam: C(1.0, 960, 540, 1.04, 960, 560), key: [520, 600] });
  S(109, 'desert', { under: (ctx, tl) => Props.titan(ctx, 960, 1520, 0.9, { eye: 0.6 + 0.4 * Math.abs(Math.sin(tl * 9)) }), cam: C(1.3, 960, 560, 1.45, 960, 540), fx: 'rumble' });
  word(109.1, 1.4, 'TITAN', { y: 940, size: 220, color: '#ff7a3d' });
  // пилот — Брик
  const cockpit = (s, br, o = {}) => (ctx, tl, t) => Props.titan(ctx, 960 + (o.dx || 0), 540 + 770 * s + (o.dy || 0), s, { eye: 1, brick: typeof br === 'function' ? br(tl, t) : br, ...o });
  S(110, 'desert', { under: cockpit(1.6, { expr: 'grin', view: 'front' }), cam: C(1.0, 960, 540, 1.12, 960, 560) });
  tag(110.45, 111, 'PILOT: BRICK', { x: 1260, y: 190, fill: '#ff7a3d', color: '#fff' });
  S(111, 'desert', { under: cockpit(2.6, (tl, t) => ({ expr: 'talk', talk: talkAt(t, 'BRICK'), view: 'front', brows: 0.5 }), { dy: 40 }), cam: C(1.0, 960, 540, 1.1, 960, 540) });
  // Титан бьёт первым
  {
    const TX = 1350, TY = 1250, TS = 0.62, imp = 1.12;
    const aR = (tl) => (tl < 0.9 ? lerp(-0.2, -1.9, ease.outCubic(tl / 0.9)) : lerp(-1.9, 1.25, ease.inCubic(clamp((tl - 0.9) / 0.24))));
    const F = Props.titanFist(TX, TY, TS, 1, 1.25);
    const fgDune = (ctx) => { ctx.beginPath(); ctx.moveTo(-50, H); ctx.lineTo(-50, 960); ctx.bezierCurveTo(500, 930, 1300, 990, 1970, 950); ctx.lineTo(1970, H); ctx.closePath(); ctx.fillStyle = P.lin(ctx, 0, 930, 0, H, [[0, '#e0a86e'], [1, '#a8764c']]); ctx.fill(); ctx.strokeStyle = 'rgba(80,40,20,0.4)'; ctx.lineWidth = 4; ctx.stroke(); };
    const rx = F[0] - 20;
    S(112, 'desert', { A: [rex(rx, 970, 0.4, (tl) => (tl < imp ? { ...A.guard(tl, {}), expr: 'determined' } : { ...A.fallBack(0.5, {}), _rot: -1.1 - (tl - imp) * 9 }), { vx: (tl) => (tl < imp ? 0 : -(tl - imp) * 2600), dy: (tl) => (tl < imp ? 0 : -(tl - imp) * 500) })],
      under: (ctx, tl) => { Props.titan(ctx, TX, TY, TS, { armR: aR(tl), armL: 0.25, eye: 1 }); fgDune(ctx); }, cam: C(1.05, 1150, 620, 1.12, 1100, 620), fx: 'shake3', shakeAt: imp });
    hit(at(112, imp), { amp: 60, flash: 0.75 });
  }
  S(at(112, 1.75), 'desert', { A: [rex(960, 700, 0.7, (tl) => ({ ...A.fallBack(0.5, {}), expr: 'surprised', _rot: -2 - tl * 7 }), { pelvis: true, vx: -60 })], cam: C(1.0, 960, 420, 1.05, 940, 420), fx: 'speed', key: [520, 500] });
  // сквозь три дюны
  S(113, 'desert', { A: [rex(1850, 840, 0.36, (tl) => ({ ...A.fallBack(0.5, {}), expr: 'surprised', _rot: -2 - tl * 9 }), { pelvis: true, vx: -1350, dy: (tl) => Math.sin(tl * 6) * 20 })],
    under: (ctx, tl) => { [[1520, 870, 0.18], [1030, 850, 0.55], [560, 880, 0.9]].forEach(([x, y, t0], i) => { Props.dust(ctx, x, y, tl - t0, 340, '225,175,120', 16, i + 2); if (tl > t0) for (let k = 0; k < 18; k++) { const u = tl - t0, a = -PI / 2 + (hash(i, k, 1) - 0.5) * 2.2, v = 500 + 600 * hash(i, k, 2); ctx.fillStyle = 'rgba(170,110,60,0.9)'; ctx.fillRect(x + Math.cos(a) * v * u, y + Math.sin(a) * v * u + 900 * u * u, 10, 10); } }); },
    cam: C(1.0, 960, 560, 1.03, 940, 560), fx: 'speed' });
  [0.18, 0.55, 0.9].forEach((d) => hit(at(113, d), { amp: 26, flash: false }));
  // первый раз больно
  const crater = (ctx) => { P.ell(ctx, 960, 985, 420, 70, 'rgba(120,70,40,0.55)'); P.ell(ctx, 960, 990, 330, 48, 'rgba(90,50,30,0.5)'); };
  S(114, 'desert', { A: [rex(960, 985, 0.9, (tl) => ({ ...A.sitFloor(tl, { expr: 'surprised' }), armR: [PI - 0.35, -2.4, 'open'], blush: 0.4, dust: 0.7, look: [0.2, 0.2] }))], under: crater, cam: C(1.9, 960, 790, 2.1, 960, 780), key: [520, 600] });
  tag(114.3, 114.62, 'FIRST PAIN IN 5 YEARS', { fill: '#ff5a4d', color: '#fff' });
  S(114.62, 'desert', { A: [rex(960, 985, 0.9, (tl) => ({ ...A.stand3(tl, {}), expr: 'determined', dust: 0.7, look: [1, -0.3] }))], under: crater, cam: C(2.6, 960, 590, 2.9, 960, 590), key: [520, 600] });
  // Титан стреляет всем
  const rockets = (ctx, tl, sx, sy, tx, ty, n, fireAt = 0.15) => { for (let i = 0; i < n; i++) { const t0 = fireAt + i * 0.12, u = clamp((tl - t0) / 0.9); if (tl < t0) continue;
      const pt = (q) => { const mx = lerp(sx, tx, 0.5) + (hash(i, 1) - 0.5) * 400, my = Math.min(sy, ty) - 380 - hash(i, 2) * 200; return [lerp(lerp(sx, mx, q), lerp(mx, tx, q), q), lerp(lerp(sy, my, q), lerp(my, ty, q), q)]; };
      for (let k = 0; k < 14; k++) { const q = Math.max(0, u - k * 0.025), p = pt(q), r = 10 + k * 3; const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); g.addColorStop(0, `rgba(220,215,210,${0.5 * (1 - k / 14)})`); g.addColorStop(1, 'rgba(220,215,210,0)'); ctx.fillStyle = g; ctx.fillRect(p[0] - r, p[1] - r, 2 * r, 2 * r); }
      if (u < 1) { const p = pt(u); P.glow(ctx, p[0], p[1], 40, 'rgba(255,200,120,1)', 0.9); P.ell(ctx, p[0], p[1], 8, 8, '#fff6d0'); } } };
  S(115, 'desert', { under: (ctx, tl) => { const s = 0.7, x = 1300, y = 1000; Props.titan(ctx, x, y, s, { fire: 0.6 + 0.4 * Math.abs(Math.sin(tl * 23)), armL: 0.3, armR: -0.3 }); rockets(ctx, tl, x - 300 * s, y - 1190 * s, 200, 950, 10); rockets(ctx, tl, x + 300 * s, y - 1190 * s, 300, 930, 10, 0.25); },
    cam: C(1.05, 1100, 560, 1.12, 1000, 560), fx: 'rumble' });
  // ракеты на камеру
  S(116, 'desert', { draw: (ctx, tl) => { ctx.fillStyle = 'rgba(40,20,30,0.35)'; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 16; i++) { const t0 = hash(i, 1) * 0.6, u = clamp((tl - t0) / 0.6); if (tl < t0 || u >= 1) continue; const a = hash(i, 2) * PI * 2, r0 = 40 + hash(i, 3) * 120, z = Math.pow(u, 2.2), x = 960 + Math.cos(a) * (r0 + z * 900), y = 500 + Math.sin(a) * (r0 + z * 600) * 0.7, s = 6 + z * 90;
      ctx.strokeStyle = 'rgba(230,225,220,0.5)'; ctx.lineWidth = s * 0.8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(960 + Math.cos(a) * r0, 500 + Math.sin(a) * r0 * 0.7); ctx.lineTo(x, y); ctx.stroke(); P.glow(ctx, x, y, s * 2, 'rgba(255,190,110,1)', 0.9); P.ell(ctx, x, y, s * 0.5, s * 0.5, '#fff6d0', INK, 3); } }, fx: 'speed rumble' });
  // взрывы
  const fireball = (ctx, x, y, tl, R, seed) => { if (tl < 0) return; const u = clamp(tl / 0.7), r = R * ease.outCubic(u);
    for (let k = 0; k < 9; k++) { const a = hash(seed, k) * PI * 2, d = r * 0.45 * hash(seed, k, 2), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.7 - r * 0.2, rr = r * (0.45 + 0.3 * hash(seed, k, 3)); const g = ctx.createRadialGradient(px, py, 0, px, py, rr);
      g.addColorStop(0, `rgba(255,${240 - 120 * u | 0},${180 - 160 * u | 0},${1 - u * 0.4})`); g.addColorStop(0.5, `rgba(${230 - 150 * u | 0},${90 - 40 * u | 0},40,${0.9 - u * 0.4})`); g.addColorStop(1, 'rgba(60,40,40,0)'); ctx.fillStyle = g; ctx.fillRect(px - rr, py - rr, 2 * rr, 2 * rr); } };
  S(116.3, 'desert', { A: [rex(760, 975, 0.34, 'stand3', { p: { expr: 'calm', look: [1, -0.4] }, until: 0.5 })],
    fg: (ctx, tl) => { for (let i = 0; i < 9; i++) fireball(ctx, 760 + (hash(i, 7) - 0.5) * 600, 930 - hash(i, 8) * 200, tl - 0.15 - i * 0.12, 260 + 160 * hash(i, 9), i); },
    cam: C(1.15, 900, 620, 1.05, 900, 600), fx: 'shake3', shakeAt: 0.15, shakeDur: 1.6 });
  for (let i = 0; i < 5; i++) hit(at(116.3, 0.15 + i * 0.24), { amp: 34, flash: i === 0 ? 0.8 : 0.3 });
  // облако дыма, тишина
  const smoke = (ctx, cx, cy, R, tl, a = 1) => { for (let k = 0; k < 26; k++) { const ang = hash(k, 1) * PI * 2, d = R * 0.6 * hash(k, 2), px = cx + Math.cos(ang) * d * 1.3 + Math.sin(tl * 0.5 + k) * 10, py = cy + Math.sin(ang) * d * 0.6 - tl * 8 * hash(k, 3), rr = R * (0.35 + 0.3 * hash(k, 4));
      const g = ctx.createRadialGradient(px, py - rr * 0.3, 0, px, py, rr); const c = 70 + 50 * hash(k, 5) | 0; g.addColorStop(0, `rgba(${c + 30},${c + 20},${c + 20},${0.95 * a})`); g.addColorStop(1, `rgba(${c},${c - 10},${c - 10},0)`); ctx.fillStyle = g; ctx.fillRect(px - rr, py - rr, 2 * rr, 2 * rr); } };
  S(116.62, 'desert', { under: (ctx, tl) => { Props.titan(ctx, 1560, 1000, 0.55, { eye: 1, armL: 0.2, armR: -0.4 }); }, fg: (ctx, tl) => smoke(ctx, 720, 760, 560, tl), cam: C(1.0, 960, 560, 1.08, 900, 560), fx: 'embers' });
  S(T(377.9), 'desert', { under: cockpit(1.8, { expr: 'grin', view: 'front' }), cam: C(1.0, 960, 540, 1.06, 960, 540) });
  // выходишь из дыма
  S(117, 'desert', { A: [rex(520, 985, 0.62, 'walk', { vx: 190, p: { expr: 'calm', dust: 0.6 } })],
    under: (ctx, tl) => { const g = ctx.createLinearGradient(0, 0, 1100, 0); g.addColorStop(0, 'rgba(70,60,60,0.95)'); g.addColorStop(1, 'rgba(70,60,60,0)'); ctx.fillStyle = g; ctx.fillRect(-100, 0, 1200, H); smoke(ctx, 330, 760, 640, tl); },
    fg: (ctx, tl) => { ctx.save(); ctx.globalAlpha = clamp(0.6 - tl * 0.4); smoke(ctx, 520 + tl * 60, 940, 220, tl); ctx.restore(); },
    cam: C(1.35, 760, 620, 1.45, 820, 620), fx: 'embers', key: [900, 500] });
  // последний удар и захват одной рукой
  const TT = { x: 1300, y: 960, s: 0.7 }, RS = 0.38, RFY = 965;
  const catchP = { view: 'three', armR: [PI - 0.4, PI - 0.3, 'open'], armL: [-0.3, 0.4, 'fist'], legL: [-0.45, -0.15, 0], legR: [0.45, 0.12, 0], expr: 'calm', look: [0.6, -0.8] };
  const W0 = Toon.wristPos({ ...catchP, who: 'rex' }, 1), PY = RFY - Toon.groundY(catchP) * RS, WY = PY + W0[1] * RS;
  const SH = Props.titanShoulder(TT.x, TT.y, TT.s, -1), AC = Math.acos(clamp((WY - SH[1]) / (720 * TT.s), -1, 1)), WX = SH[0] - 720 * TT.s * Math.sin(AC), RX = WX - W0[0] * RS;
  S(118, 'desert', { under: cockpit(1.8, { expr: 'shout', view: 'front', brows: 0.6 }, { alarm: 0.5 }), cam: C(1.0, 960, 540, 1.1, 960, 540), fx: 'rumble' });
  S(118.4, 'desert', { A: [rex(RX, RFY, RS, (tl) => ({ ...catchP, armR: [0.4, 0.6, 'open'], look: [0.6, -0.6] }))], under: (ctx, tl) => Props.titan(ctx, TT.x, TT.y, TT.s, { armL: lerp(0.2, 2.4, ease.outCubic(clamp(tl / 0.6))), armR: -0.3, eye: 1 }), cam: C(1.0, 1100, 560, 1.06, 1100, 560) });
  S(118.72, 'desert', { draw: (ctx, tl) => { const z = Math.pow(clamp(tl / 0.6), 2); ctx.fillStyle = 'rgba(30,15,20,0.25)'; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(960, 520); ctx.scale(0.4 + z * 3.4, 0.4 + z * 3.4); P.rect(ctx, -110, -100, 220, 200, '#6a707e', INK, 8, 40); for (let k = 0; k < 4; k++) P.rect(ctx, -100 + k * 52, -100, 44, 60, '#4a4e5a', INK, 5, 10); ctx.restore();
      fgHead(560, 940, 3.0)(ctx); }, fx: 'speed' });
  const catchScene = (o = {}) => ({
    A: [rex(RX, RFY, RS, (tl) => ({ ...catchP, armR: [PI - 0.4, PI - 0.3, o.close && tl > 0.4 ? 'fist' : 'open'], _dx: o.shake ? (hash(Math.floor(tl * 30), 2) - 0.5) * 4 : 0 }), { p: o.p || {} })],
    under: (ctx, tl) => { const a = o.arrive ? lerp(AC + 1.6, AC, ease.inCubic(clamp(tl / 0.25))) : AC; Props.titan(ctx, TT.x, TT.y, TT.s, { armL: a, armR: -0.3, eye: 1, dentL: o.dent ? ease.inOutQuad(clamp((tl - 0.4) / 1.3)) : (o.dented || 0), alarm: o.dent ? Math.abs(Math.sin(tl * 8)) : 0 }); if (o.arrive) Props.cracks(ctx, RX, RFY, tl - 0.25, 6, 500, 0.16); },
    fg: (ctx, tl) => { if (o.arrive && tl > 0.25) { const u = clamp((tl - 0.25) / 0.6); ctx.strokeStyle = `rgba(255,240,210,${1 - u})`; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(RX, RFY, 60 + 800 * u, 12 + 130 * u, 0, 0, PI * 2); ctx.stroke(); Props.dust(ctx, RX, RFY, tl - 0.25, 600, '225,180,130', 16, 4); }
      if (o.dent && tl > 0.4) for (let i = 0; i < 14; i++) { const ph = (tl * 2.5 + hash(i, 1)) % 1, a = hash(i, 2) * PI * 2; ctx.fillStyle = `rgba(255,${190 + 60 * hash(i, 3) | 0},90,${1 - ph})`; ctx.fillRect(WX + Math.cos(a) * ph * 160, WY - 30 + Math.sin(a) * ph * 120, 6, 6); } },
  });
  S(119, 'desert', { ...catchScene({ arrive: true }), cam: C(1.05, 1100, 600, 1.1, 1050, 620), fx: 'shake3', shakeAt: 0.25 });
  hit(at(119, 0.25), { amp: 70, flash: 0.8 });
  S(119.55, 'desert', { ...catchScene({}), cam: C(2.6, WX, WY + 20, 2.8, WX, WY + 20), key: [520, 600] });
  S(120, 'desert', { ...catchScene({ dent: true, close: true, shake: true }), cam: C(2.1, WX + 40, WY - 10, 2.4, WX + 40, WY - 10), fx: 'rumble' });
  S(121, 'desert', { under: cockpit(1.8, (tl) => ({ expr: 'scared', view: 'front', sweat: tl, brows: -0.3 }), { alarm: 1, crack: 1, dx: (hash(0, 0) - 0.5) }), cam: C(1.05, 960, 540, 1.15, 960, 540), fx: 'rumble' });
  // открываешь кабину, как подарок
  {
    const K = { x: 1200, y: 960, s: 0.75, kneel: 1, sink: 0.22 };
    const cpY = K.y + K.sink * 1000 * K.s + (K.kneel * 120 - 770) * K.s;
    const reachP = (tl) => ({ view: 'three', armL: [PI - 0.7, PI - 0.4, 'open'], armR: [PI - 0.5, PI - 0.2, 'open'], legL: [-0.2, -0.05, 0], legR: [0.25, 0.05, 0], expr: 'calm', look: [0.5, -0.6], _dy: -6 * clamp(tl / 3) });
    S(122, 'desert', { A: [rex(K.x - 175, 968, 0.42, reachP)], under: (ctx, tl) => Props.titan(ctx, K.x, K.y, K.s, { kneel: 1, sink: K.sink, armL: 0.1, armR: -0.2, dentL: 1, eye: 0.4, open: 0.97 * clamp((tl - 0.6) / 3.0), brick: { expr: 'scared', view: 'front' } }),
      cam: C(1.5, 1130, cpY + 40, 1.7, 1150, cpY + 30), key: [520, 600] });
  }
  S(123, 'desert', { under: cockpit(1.8, (tl) => ({ expr: 'scared', view: 'front', sweat: 1, tear: (tl * 0.7) % 1 }), { open: 1, eye: 0.3, dx: 0 }), fg: (ctx, tl) => { fgHead(560, 960, 2.4)(ctx); }, cam: C(1.05, 960, 520, 1.1, 960, 520),
    post: (ctx, tl) => {}, roll: (tl) => (hash(Math.floor(tl * 30), 1) - 0.5) * 0.004 });
  S(124, 'desert', { A: [rex(960, 975, 0.75, 'talk', { talk: 'REX', p: { expr: 'calm', look: [1, -0.2], dust: 0.5 } })], cam: C(2.4, 960, 640, 2.6, 960, 640), key: [520, 600] });
  word(124, 1.25, 'STRENGTH IS EASY.', { y: 960, size: 86 });
  word(124.5, 1.4, 'CONTROL IS HARD.', { y: 960, size: 86, color: YEL });
  S(125, 'desert', { A: [brick(1480, 975, 0.5, 'sitFloor', { p: { expr: 'sad', look: [0, 0.8] } }), rex(1000, 975, 0.42, 'walk', { flip: true, vx: -70, p: { expr: 'calm' } })],
    under: (ctx) => Props.titan(ctx, 1500, 960, 0.6, { kneel: 1, sink: 0.2, armL: 0.05, armR: -0.1, dentL: 1, eye: 0, open: 1 }), cam: C(1.15, 1000, 600, 1.0, 960, 540), fx: 'motes' });
})();
