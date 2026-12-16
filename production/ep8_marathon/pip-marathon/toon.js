// Ch.toon — единая система персонажей EP8 (Пип и люди): бег/шаг/позы, виды side/front/back/top,
// одежда, причёски, лица с эмоциями, реквизит. Начало координат = ступни, ось y вверх отрицательная.
(function () {
  const INK = '#1b1829';
  const rad = (d) => (d * Math.PI) / 180;
  const shade = (hex, k) => G.tint(hex, k);

  // ---------------- пропорции ----------------
  const BODY = {
    pip: { R: 112, torso: 175, TH: 125, SH: 120, UA: 92, FA: 86, w: 44, leg: 40, arm: 24, k: 1 },
    adult: { R: 70, torso: 205, TH: 165, SH: 155, UA: 112, FA: 102, w: 52, leg: 42, arm: 26, k: 0.6 },
    tall: { R: 68, torso: 215, TH: 180, SH: 170, UA: 120, FA: 108, w: 50, leg: 40, arm: 25, k: 0.58 },
    kid: { R: 78, torso: 128, TH: 98, SH: 92, UA: 74, FA: 66, w: 38, leg: 32, arm: 20, k: 0.66 },
    old: { R: 70, torso: 195, TH: 155, SH: 148, UA: 108, FA: 98, w: 56, leg: 44, arm: 27, k: 0.6 },
  };

  // ---------------- стили персонажей ----------------
  const ST = {
    pip: { body: 'pip', head: 'pip', skin: '#eeecf6', top: 'tank', topCol: '#f2b630', bottoms: 'pants', botCol: '#26305e', shoes: '#1f1d2b', sash: '#8e2335' },
    blaze: { body: 'tall', head: 'human', skin: '#f1c9a5', hair: 'spiky', hairCol: '#f5d04a', top: 'jacket', topCol: '#e23b3b', trim: '#ffffff', bottoms: 'shorts', botCol: '#1d1d2a', shoes: '#f04a3a', brows: '#c9a227' },
    coach: { body: 'old', head: 'human', skin: '#e8b48f', hair: 'short', hairCol: '#c9c9cf', beard: '#d2d2da', cap: '#26305e', top: 'jacket', topCol: '#2f45b5', trim: '#f2b630', bottoms: 'pants', botCol: '#2a2f45', shoes: '#ffffff', whistle: true },
    lin: { body: 'adult', head: 'human', skin: '#f3d6b8', hair: 'long', hairCol: '#1e1a22', top: 'labcoat', topCol: '#f7f7fb', under: '#3fa89b', bottoms: 'pants', botCol: '#3a3f5a', shoes: '#2a2a35', glasses: '#2a2a35' },
    mom: { body: 'adult', head: 'human', skin: '#f0c7a0', hair: 'ponytail', hairCol: '#7a4a2a', top: 'tee', topCol: '#e8718d', bottoms: 'pants', botCol: '#3d5a99', shoes: '#ffffff', apron: '#fff3d6' },
    leo: { body: 'kid', head: 'human', skin: '#c98d62', hair: 'curly', hairCol: '#2b1d16', top: 'tee', topCol: '#3fa89b', bottoms: 'shorts', botCol: '#f2b630', shoes: '#e23b3b', cap: '#e23b3b' },
    grandma: { body: 'old', head: 'human', skin: '#f3d2b5', hair: 'bun', hairCol: '#e4e4ea', top: 'tee', topCol: '#b79cff', bottoms: 'pants', botCol: '#5b4a8a', shoes: '#ff6fb1', glasses: '#8a6a3a' },
    suit: { body: 'adult', head: 'human', skin: '#b97a55', hair: 'short', hairCol: '#1a1414', top: 'suit', topCol: '#2a3048', trim: '#e23b3b', bottoms: 'pants', botCol: '#2a3048', shoes: '#111111' },
    firefighter: { body: 'adult', head: 'human', skin: '#e0ac85', hair: 'short', hairCol: '#4a2a1a', helmet: '#e23b3b', top: 'firefighter', topCol: '#c9a227', trim: '#e9f05a', bottoms: 'pants', botCol: '#c9a227', shoes: '#1a1a1a' },
    strollermom: { body: 'adult', head: 'human', skin: '#8a5a3c', hair: 'bun', hairCol: '#1a1010', top: 'tee', topCol: '#ff8a3d', bottoms: 'pants', botCol: '#1d1d2a', shoes: '#ffffff', stroller: true },
    sprinterA: { body: 'tall', head: 'human', skin: '#6b4430', hair: 'short', hairCol: '#140d0a', top: 'tank', topCol: '#3fa89b', bottoms: 'shorts', botCol: '#26305e', shoes: '#f2b630' },
    sprinterB: { body: 'tall', head: 'human', skin: '#f1c9a5', hair: 'ponytail', hairCol: '#c0392b', top: 'tank', topCol: '#5b7bd6', bottoms: 'shorts', botCol: '#1d1d2a', shoes: '#ffffff' },
    sprinterC: { body: 'tall', head: 'human', skin: '#d9a27a', hair: 'short', hairCol: '#2a1a10', top: 'tank', topCol: '#f08bb0', bottoms: 'shorts', botCol: '#2a2f45', shoes: '#3fa89b' },
  };
  // случайные люди (Pip Pack, школьники, фанаты): детерминированно по seed
  const SKINS = ['#f3d2b5', '#e0ac85', '#c98d62', '#8a5a3c', '#f6e0cc', '#6b4430', '#f1c9a5'];
  const HAIRS = ['short', 'ponytail', 'curly', 'spiky', 'bun', 'long', 'short', 'bald'];
  const HCOL = ['#1a1414', '#4a2a1a', '#7a4a2a', '#c0392b', '#f5d04a', '#2b1d16', '#9a9aa0'];
  const TOPC = ['#e35d5b', '#f2b630', '#3fa89b', '#5b7bd6', '#f08bb0', '#7ac36a', '#ff8a3d', '#b79cff', '#ffffff', '#2e9c8c'];
  function random(seed, body = 'adult') {
    const r = (k) => U.hash(seed, k);
    return { body, head: 'human', skin: SKINS[Math.floor(r(1) * SKINS.length)], hair: HAIRS[Math.floor(r(2) * HAIRS.length)], hairCol: HCOL[Math.floor(r(3) * HCOL.length)],
      top: r(4) < 0.5 ? 'tee' : r(4) < 0.75 ? 'tank' : 'hoodie', topCol: TOPC[Math.floor(r(5) * TOPC.length)], bottoms: r(6) < 0.55 ? 'shorts' : 'pants',
      botCol: ['#26305e', '#1d1d2a', '#3d5a99', '#5b4a8a', '#2a2f45'][Math.floor(r(7) * 5)], shoes: TOPC[Math.floor(r(8) * TOPC.length)], cap: r(9) < 0.2 ? TOPC[Math.floor(r(10) * TOPC.length)] : null };
  }

  // ---------------- примитивы ----------------
  function stroke(ctx, lw) { ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
  function limb(ctx, pts, w, col, ol = 7) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = w + ol * 2; ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
  }
  function seg(a, len, ang) { return [a[0] + Math.sin(ang) * len, a[1] + Math.cos(ang) * len]; }
  function ell(ctx, x, y, rx, ry, fill, lw = 7, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw) stroke(ctx, lw); }
  function ik(S0, T0, l1, l2, flip = 1) {
    const dx = T0[0] - S0[0], dy = T0[1] - S0[1]; const d = Math.max(1, Math.min(Math.hypot(dx, dy), l1 + l2 - 1));
    const a = Math.atan2(dx, dy), b = Math.acos(U.clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    return seg(S0, l1, a - b * flip);
  }

  // ---------------- лицо ----------------
  // f: смещение черт к стороне взгляда (-1..1; 0 = анфас), k: масштаб черт
  function face(ctx, R, o, k, human) {
    const f = o.f, cx = f * R * 0.42, ey = -R * (human ? 0.0 : 0.02);
    const ex = R * (human ? 0.3 : 0.34) * (1 - Math.abs(f) * 0.35);
    const expr = o.expr || 'neutral', blink = o.blink || 0, lx = (o.look || 0) * 6 * k, ly = (o.lookY || 0) * 6 * k;
    const ec = o.style.brows || INK;
    for (const sd of [-1, 1]) {
      const x = cx + sd * ex * (sd === Math.sign(f) || f === 0 ? 1 : 0.8);
      const half = ['exhausted', 'tired', 'smirk'].includes(expr) ? 0.5 : 0;
      const closed = ['laugh', 'smile'].includes(expr) && human ? 0 : 0;
      const open = Math.max(0, 1 - blink) * (1 - half);
      if (expr === 'laugh' || expr === 'joy') { // счастливые дуги ^^
        ctx.beginPath(); ctx.moveTo(x - 15 * k, ey + 4 * k); ctx.quadraticCurveTo(x, ey - 14 * k, x + 15 * k, ey + 4 * k); stroke(ctx, 6 * k + 1);
      } else if (open < 0.12) {
        ctx.beginPath(); ctx.moveTo(x - 16 * k, ey + 2 * k); ctx.quadraticCurveTo(x, ey + 8 * k, x + 16 * k, ey + 2 * k); stroke(ctx, 6 * k + 1);
      } else {
        const big = expr === 'surprised' || expr === 'shock' ? 1.25 : 1;
        ell(ctx, x + lx, ey + ly, 11 * k * big, 15 * k * open * big, INK, 0);
        ell(ctx, x + lx + 4 * k, ey + ly - 6 * k * open, 3.8 * k, 3.8 * k * open, '#ffffff', 0);
        if (half) { ctx.beginPath(); ctx.moveTo(x - 17 * k, ey - 3 * k); ctx.lineTo(x + 17 * k, ey - 3 * k); stroke(ctx, 6 * k + 1); }
      }
      // брови (внутренний край ближе к центру лица)
      ctx.beginPath();
      const inX = x - sd * 14 * k, outX = x + sd * 20 * k;
      if (['angry', 'effort', 'determined'].includes(expr)) { ctx.moveTo(outX, ey - 36 * k); ctx.lineTo(inX, ey - 20 * k); }
      else if (['exhausted', 'tired', 'worried', 'tears', 'sad'].includes(expr)) { ctx.moveTo(outX, ey - 24 * k); ctx.lineTo(inX, ey - 35 * k); }
      else if (['surprised', 'shock'].includes(expr)) { ctx.moveTo(x - 15 * k, ey - 38 * k); ctx.quadraticCurveTo(x, ey - 48 * k, x + 15 * k, ey - 38 * k); }
      else if (expr === 'smirk') { ctx.moveTo(outX, ey - (sd > 0 ? 38 : 30) * k); ctx.lineTo(inX, ey - (sd > 0 ? 34 : 28) * k); }
      else { ctx.moveTo(x - 15 * k, ey - 30 * k); ctx.lineTo(x + 15 * k, ey - 31 * k); }
      ctx.strokeStyle = ec; ctx.lineWidth = 7 * k + 1; ctx.lineCap = 'round'; ctx.stroke();
    }
    if (human) { // нос + ухо
      ctx.beginPath(); ctx.moveTo(cx + f * 6 * k, ey + 8 * k); ctx.quadraticCurveTo(cx + (f >= 0 ? 16 : -16) * k * (0.4 + Math.abs(f)), ey + 22 * k, cx, ey + 26 * k);
      ctx.strokeStyle = shade(o.style.skin, -0.35); ctx.lineWidth = 4 * k + 1; ctx.stroke();
    }
    // рот
    const my = ey + R * (human ? 0.5 : 0.42);
    const talk = o.talk || 0;
    ctx.save();
    if (talk > 0.08) { ell(ctx, cx, my + 2 * k, (9 + 6 * talk) * k, (5 + 14 * talk) * k, '#5b2737', 5 * k + 1); }
    else if (expr === 'angry' || expr === 'determined') { ctx.beginPath(); ctx.moveTo(cx - 14 * k, my); ctx.lineTo(cx + 14 * k, my - 1); stroke(ctx, 6 * k + 1); }
    else if (expr === 'effort') { ctx.beginPath(); ctx.roundRect(cx - 22 * k, my - 9 * k, 44 * k, 18 * k, 7 * k); ctx.fillStyle = '#fff'; ctx.fill(); stroke(ctx, 5 * k + 1); ctx.beginPath(); ctx.moveTo(cx - 20 * k, my); ctx.lineTo(cx + 20 * k, my); stroke(ctx, 3); }
    else if (expr === 'exhausted') { const b = 0.7 + 0.3 * (o.breath ?? 0.5); ell(ctx, cx, my + 2 * k, 12 * k * b, 15 * k * b, '#5b2737', 5 * k + 1); }
    else if (['smile', 'joy'].includes(expr)) { ctx.beginPath(); ctx.moveTo(cx - 20 * k, my - 5 * k); ctx.quadraticCurveTo(cx, my + 16 * k, cx + 20 * k, my - 5 * k); ctx.closePath(); ctx.fillStyle = '#5b2737'; ctx.fill(); stroke(ctx, 5 * k + 1); }
    else if (expr === 'laugh') { ell(ctx, cx, my + 4 * k, 20 * k, 16 * k, '#5b2737', 5 * k + 1); ctx.fillStyle = '#ff8fa0'; ctx.beginPath(); ctx.ellipse(cx, my + 12 * k, 10 * k, 5 * k, 0, 0, Math.PI * 2); ctx.fill(); }
    else if (['surprised', 'shock'].includes(expr)) { ell(ctx, cx, my + 2 * k, 10 * k, 14 * k, '#5b2737', 5 * k + 1); }
    else if (expr === 'smirk') { ctx.beginPath(); ctx.moveTo(cx - 14 * k, my + 2 * k); ctx.quadraticCurveTo(cx + 6 * k, my + 4 * k, cx + 18 * k, my - 8 * k); stroke(ctx, 6 * k + 1); }
    else if (['tears', 'sad', 'worried'].includes(expr)) { ctx.beginPath(); ctx.moveTo(cx - 16 * k, my + 6 * k); ctx.quadraticCurveTo(cx, my - 8 * k, cx + 16 * k, my + 6 * k); stroke(ctx, 6 * k + 1); }
    else { ctx.beginPath(); ctx.moveTo(cx - 12 * k, my); ctx.lineTo(cx + 12 * k, my); stroke(ctx, 6 * k + 1); }
    ctx.restore();
    if (['exhausted', 'tired', 'effort', 'tears', 'laugh', 'joy'].includes(expr)) {
      ctx.globalAlpha = 0.5; ell(ctx, cx - ex - 6 * k, my - 18 * k, 18 * k, 9 * k, '#ff8fa0', 0); ell(ctx, cx + ex + 6 * k, my - 18 * k, 18 * k, 9 * k, '#ff8fa0', 0); ctx.globalAlpha = 1;
    }
    if (expr === 'tears' || o.tears) { // ручьи слёз
      for (const sd of [-1, 1]) {
        const x = cx + sd * ex, d = ((o.t || 0) * 90) % 50;
        ctx.fillStyle = '#7cc8f2'; ctx.beginPath(); ctx.roundRect(x - 6 * k, ey + 12 * k, 12 * k, 30 * k + d * k, 6 * k); ctx.fill();
        ell(ctx, x, ey + 50 * k + d * k * 1.4, 7 * k, 9 * k, '#7cc8f2', 3);
      }
    }
  }

  // ---------------- голова ----------------
  function hairBack(ctx, R, st, f, t) {
    const c = st.hairCol, b = -Math.sign(f || 1); // сторона затылка
    if (st.hair === 'long') { ctx.beginPath(); ctx.roundRect(-R * 0.95 + b * R * 0.15, -R * 0.6, R * 1.9, R * 1.85, R * 0.5); ctx.fillStyle = c; ctx.fill(); stroke(ctx, 6); }
    if (st.hair === 'ponytail') { const sw = Math.sin(t * 9) * 10; ctx.beginPath(); ctx.moveTo(b * R * 0.7, -R * 0.5); ctx.quadraticCurveTo(b * R * 1.6, -R * 0.2 + sw, b * R * 1.25 + sw, R * 0.9); ctx.quadraticCurveTo(b * R * 1.0, R * 0.2, b * R * 0.6, -R * 0.2); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); stroke(ctx, 6); }
    if (st.hair === 'bun') { ell(ctx, b * R * 0.55, -R * 0.85, R * 0.38, R * 0.36, c, 6); }
  }
  function hairFront(ctx, R, st, f) {
    const c = st.hairCol, b = -Math.sign(f || 1);
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R + 4, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = c;
    if (st.hair === 'spiky') { ctx.beginPath(); ctx.moveTo(-R * 1.1, -R * 0.1); for (let i = 0; i <= 8; i++) { const a = Math.PI + (i / 8) * Math.PI; ctx.lineTo(Math.cos(a) * R * (i % 2 ? 1.45 : 0.95) + f * R * 0.1, Math.sin(a) * R * (i % 2 ? 1.45 : 0.95) + R * 0.05); } ctx.closePath(); ctx.fill(); }
    else if (st.hair === 'short' || st.hair === 'ponytail' || st.hair === 'bun') { ctx.beginPath(); ctx.ellipse(b * R * 0.15, -R * 0.55, R * 1.1, R * 0.7, -b * 0.25, 0, Math.PI * 2); ctx.fill(); }
    else if (st.hair === 'curly') { for (let i = 0; i < 9; i++) { const a = Math.PI * 1.05 + (i / 8) * Math.PI * 0.9; ctx.beginPath(); ctx.arc(Math.cos(a) * R * 0.85, Math.sin(a) * R * 0.85, R * 0.32, 0, Math.PI * 2); ctx.fill(); } }
    else if (st.hair === 'long') { ctx.beginPath(); ctx.ellipse(b * R * 0.1, -R * 0.62, R * 1.12, R * 0.62, 0, 0, Math.PI * 2); ctx.fill(); }
    else if (st.hair === 'bald') { ctx.beginPath(); ctx.ellipse(b * R * 0.85, -R * 0.05, R * 0.35, R * 0.4, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    if (st.hair === 'spiky') { ctx.beginPath(); ctx.moveTo(-R * 1.05, -R * 0.05); for (let i = 0; i <= 8; i++) { const a = Math.PI + (i / 8) * Math.PI; ctx.lineTo(Math.cos(a) * R * (i % 2 ? 1.32 : 0.98) + f * R * 0.1, Math.sin(a) * R * (i % 2 ? 1.32 : 0.98) + R * 0.05); } ctx.fillStyle = c; ctx.fill(); stroke(ctx, 6); }
    if (st.hair === 'curly') { for (let i = 0; i < 7; i++) { const a = Math.PI * 1.1 + (i / 6) * Math.PI * 0.8; ell(ctx, Math.cos(a) * R * 0.92, Math.sin(a) * R * 0.92, R * 0.3, R * 0.3, c, 5); } }
  }
  function head(ctx, R, o) {
    const st = o.style, human = st.head === 'human', f = o.f, light = o.light ?? -1;
    if (human && o.view !== 'back') hairBack(ctx, R, st, f, o.t || 0);
    if (human && o.view === 'back') hairBack(ctx, R, st, 0, o.t || 0);
    // ухо
    if (human && o.view !== 'back' && Math.abs(f) > 0.15) ell(ctx, -Math.sign(f) * R * 0.78, R * 0.1, R * 0.2, R * 0.26, st.skin, 5);
    if (human && o.view !== 'back' && Math.abs(f) <= 0.15) { ell(ctx, -R * 0.98, R * 0.1, R * 0.18, R * 0.25, st.skin, 5); ell(ctx, R * 0.98, R * 0.1, R * 0.18, R * 0.25, st.skin, 5); }
    const ry = human ? R * 1.08 : R;
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, 0, R, ry, 0, 0, Math.PI * 2); ctx.fillStyle = st.skin; ctx.fill(); ctx.clip();
    const sh = human ? shade(st.skin, -0.18) : '#b9b2dd', rim = human ? shade(st.skin, 0.25) : '#fff7d6';
    ctx.beginPath(); ctx.arc(light * -R * 0.42, R * 0.12, R * 1.02, 0, Math.PI * 2); ctx.arc(light * R * 0.18, -R * 0.08, R * 0.98, 0, Math.PI * 2, true); ctx.fillStyle = sh; ctx.fill('evenodd');
    ctx.beginPath(); ctx.arc(light * R * 0.06, 0, R * 1.0, 0, Math.PI * 2); ctx.arc(light * -R * 0.02, 0, R * 0.95, 0, Math.PI * 2, true); ctx.fillStyle = rim; ctx.fill('evenodd');
    if (o.view === 'back' && human) { ctx.fillStyle = st.hairCol; ctx.fillRect(-R * 1.2, -R * 1.3, R * 2.4, R * (st.hair === 'bald' ? 0.4 : 1.9)); }
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, 0, R, ry, 0, 0, Math.PI * 2); stroke(ctx, human ? 7 : 9);
    if (!human) { ctx.beginPath(); ctx.moveTo(4, -R + 2); ctx.quadraticCurveTo(-4, -R - 26, 10, -R - 34); ctx.arc(14, -R - 28, 8, Math.PI * 1.2, Math.PI * 2.7); stroke(ctx, 5); }
    if (human && o.view !== 'back') hairFront(ctx, R, st, f);
    if (st.beard && o.view !== 'back') { const bx = f * R * 0.3; ctx.beginPath(); ctx.moveTo(-R * 0.8 + bx, R * 0.15); ctx.quadraticCurveTo(-R * 0.75 + bx, R * 1.1, bx * 1.1, R * 1.45); ctx.quadraticCurveTo(R * 0.75 + bx, R * 1.1, R * 0.8 + bx, R * 0.15); ctx.quadraticCurveTo(bx, R * 0.55, -R * 0.8 + bx, R * 0.15); ctx.fillStyle = st.beard; ctx.fill(); ctx.beginPath(); ctx.moveTo(-R * 0.8 + bx, R * 0.15); ctx.quadraticCurveTo(-R * 0.75 + bx, R * 1.1, bx * 1.1, R * 1.45); ctx.quadraticCurveTo(R * 0.75 + bx, R * 1.1, R * 0.8 + bx, R * 0.15); stroke(ctx, 5); }
    if (o.view !== 'back') face(ctx, R, o, human ? BODY[st.body].k * 1.25 : 1, human);
    if (st.beard && o.view !== 'back' && !(o.talk > 0.08)) { /* усы */ ctx.beginPath(); ctx.ellipse(f * R * 0.42, R * 0.38, R * 0.3, R * 0.1, 0, 0, Math.PI * 2); ctx.fillStyle = st.beard; ctx.fill(); stroke(ctx, 4); }
    if (st.glasses && o.view !== 'back') { const cx = f * R * 0.42, ex = R * 0.3 * (1 - Math.abs(f) * 0.35); for (const sd of [-1, 1]) ell(ctx, cx + sd * ex, 0, R * 0.22, R * 0.2, null, 5); ctx.beginPath(); ctx.moveTo(cx - ex + R * 0.22, 0); ctx.lineTo(cx + ex - R * 0.22, 0); stroke(ctx, 4); }
    if (st.cap) { ctx.save(); ctx.beginPath(); ctx.ellipse(0, -R * 0.45, R * 1.04, R * 0.75, 0, Math.PI, Math.PI * 2); ctx.fillStyle = st.cap; ctx.fill(); stroke(ctx, 6); const fb = o.view === 'back' ? -1 : (Math.abs(f) < 0.15 ? 0 : Math.sign(f));
      ctx.beginPath(); if (fb === 0) ctx.ellipse(0, -R * 0.45, R * 0.9, R * 0.18, 0, 0, Math.PI); else ctx.ellipse(fb * R * 0.95, -R * 0.45, R * 0.6, R * 0.13, 0, 0, Math.PI * 2); ctx.fillStyle = shade(st.cap, -0.2); ctx.fill(); stroke(ctx, 5); ctx.restore(); }
    if (st.helmet) { ctx.beginPath(); ctx.ellipse(0, -R * 0.5, R * 1.12, R * 0.85, 0, Math.PI, Math.PI * 2); ctx.fillStyle = st.helmet; ctx.fill(); stroke(ctx, 6); ctx.beginPath(); ctx.ellipse(0, -R * 0.48, R * 1.35, R * 0.16, 0, 0, Math.PI * 2); ctx.fillStyle = shade(st.helmet, -0.15); ctx.fill(); stroke(ctx, 5); }
    if (o.sweat) {
      [[R * 0.75, -R * 0.45, 1], [-R * 0.8, -R * 0.2, 0.8], [R * 0.9, R * 0.1, 0.7]].forEach(([x, y, s], i) => {
        const k = human ? 0.7 : 1, dy = ((o.t || 0) * 60 + i * 23) % 40;
        ctx.save(); ctx.globalAlpha = o.sweat; ctx.translate(x, y + dy * (i === 2 ? 1 : 0.3)); ctx.scale(k, k);
        ctx.beginPath(); ctx.moveTo(0, -14 * s); ctx.quadraticCurveTo(10 * s, 4 * s, 0, 10 * s); ctx.quadraticCurveTo(-10 * s, 4 * s, 0, -14 * s);
        ctx.fillStyle = '#a9d7f2'; ctx.fill(); stroke(ctx, 4); ctx.restore();
      });
    }
  }

  // ---------------- позы (вид сбоку): углы в радианах, 0 = вниз, + = вперёд ----------------
  function gait(ph, kind) {
    const s = Math.sin(ph), c = Math.cos(ph);
    const G0 = { walk: [0.42, 0.55, 3, 0.45, 0.35], jog: [0.6, 1.1, 7, 0.6, 1.4], run: [0.82, 1.5, 12, 0.85, 1.6], sprint: [1.0, 1.9, 18, 1.1, 1.7], limp: [0.35, 0.5, 6, 0.3, 0.4] }[kind];
    const [A, K, lean, AR, EL] = G0;
    const lim = kind === 'limp' ? [1, 0.45] : [1, 1];
    return { lean: rad(lean), thigh: [A * s * lim[0], -A * s * lim[1]], knee: [Math.max(0, -c) * K + 0.18, Math.max(0, c) * K * lim[1] + 0.18],
      arm: [-AR * s, AR * s], elbow: [EL, EL], bob: kind === 'walk' || kind === 'limp' ? Math.abs(c) * 6 : 0 };
  }
  const P0 = { lean: 0, thigh: [0.06, -0.06], knee: [0.06, 0.06], arm: [0.12, -0.1], elbow: [0.35, 0.3] };
  function poseOf(o, B) {
    const ph = o.phase || 0, t = o.t || 0;
    switch (o.pose) {
      case 'walk': case 'jog': case 'run': case 'sprint': case 'limp': return gait(ph, o.pose);
      case 'backwards': { const g = gait(-ph, 'walk'); g.lean = rad(-6); return g; }
      case 'bent': return { lean: rad(50), thigh: [0.38, 0.22], knee: [0.62, 0.5], arm: [0.5, 0.4], elbow: [-0.3, -0.3], hip: -30, handsOn: 'knees' };
      case 'flex': return { lean: 0, thigh: [0.25, -0.25], knee: [0.1, 0.1], arm: [-2.0, 2.0], elbow: [-2.2, 2.2] };
      case 'cheer': { const w = Math.sin(t * 8) * 0.15; return { lean: rad(-4), thigh: [0.1, -0.1], knee: [0.08, 0.08], arm: [2.7 + w, 2.9 - w], elbow: [0.25, 0.25], hop: Math.abs(Math.sin(t * 8)) * 16 }; }
      case 'point': return { ...P0, arm: [1.55, -0.1], elbow: [0.05, 0.35] };
      case 'talk': { const w = Math.sin(t * 5) * 0.25; return { ...P0, arm: [0.9 + w, -0.1], elbow: [1.2, 0.35] }; }
      case 'phone': case 'tablet': case 'clipboard': case 'eat': return { ...P0, lean: rad(o.pose === 'eat' ? 10 : 4), arm: [0.55, 0.45], elbow: [1.7, 1.75], prop: o.pose };
      case 'sign': return { ...P0, arm: [2.6, 2.75], elbow: [0.35, 0.3], prop: 'sign' };
      case 'whistle': return { ...P0, arm: [0.5, -0.1], elbow: [2.4, 0.35], prop: 'whistle' };
      case 'reach': return { lean: rad(35), thigh: [0.5, 0.1], knee: [0.8, 0.3], arm: [0.9, 0.4], elbow: [0.15, 0.5], hip: -10 };
      case 'wall': return { ...P0, lean: rad(-8), arm: [1.4, 0.3], elbow: [0.1, 0.3], knee: [0.35, 0.2] };
      case 'shock': return { ...P0, lean: rad(-8), arm: [2.2, 2.4], elbow: [1.7, 1.7] };
      case 'laugh': { const b = Math.sin(t * 14) * 0.06; return { ...P0, lean: rad(-10 + b * 40), arm: [0.7, 0.9], elbow: [1.6, 1.5] }; }
      case 'sit': return { lean: rad(-4), thigh: [1.5, 1.45], knee: [0.2, 0.25], arm: [0.25, -0.2], elbow: [0.4, 0.3], sit: true };
      case 'bench': return { lean: rad(6), thigh: [1.55, 1.5], knee: [1.55, 1.5], arm: [0.5, 0.45], elbow: [0.8, 0.8], sit: true };
      case 'treadmill': return gait(ph, 'run');
      default: return P0;
    }
  }

  // ---------------- одежда (торс, вид сбоку; локальные координаты таза) ----------------
  function torsoSide(ctx, B, st, lean, t, moving) {
    const T = B.torso, w = B.w;
    ctx.save(); ctx.rotate(lean);
    const top = st.top, col = st.topCol, shd = shade(col, -0.2);
    if (st.apron) { /* фартук — ниже */ }
    // нижний край куртки/халата
    if (top === 'labcoat') { ctx.beginPath(); ctx.roundRect(-w - 4, -40, 2 * w + 8, 150, 14); ctx.fillStyle = col; ctx.fill(); stroke(ctx, 6); }
    ctx.beginPath();
    ctx.moveTo(-w + 4, 6); ctx.quadraticCurveTo(-w - 6, -T * 0.5, -w + 6, -T * 0.86); ctx.lineTo(w - 6, -T * 0.86); ctx.quadraticCurveTo(w + 6, -T * 0.5, w - 2, 6); ctx.closePath();
    ctx.fillStyle = top === 'labcoat' ? (st.under || '#ccc') : col; ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = shd; ctx.fillRect(-w - 20, -T, w * 0.7, T + 20);
    if (top === 'jacket' || top === 'hoodie') { ctx.fillStyle = st.trim || '#fff'; ctx.fillRect(-4, -T, 8, T + 10); }
    if (top === 'suit') { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(w * 0.1, -T * 0.86); ctx.lineTo(w * 0.7, -T * 0.86); ctx.lineTo(w * 0.35, -T * 0.4); ctx.fill(); ctx.fillStyle = st.trim; ctx.fillRect(w * 0.3, -T * 0.8, 10, T * 0.45); }
    if (top === 'firefighter') { ctx.fillStyle = st.trim; ctx.fillRect(-w - 10, -T * 0.35, 2 * w + 20, 14); ctx.fillRect(-w - 10, -T * 0.12, 2 * w + 20, 14); }
    if (st.apron) { ctx.fillStyle = st.apron; ctx.fillRect(w * 0.05, -T * 0.55, w, T * 0.7); }
    ctx.restore(); stroke(ctx, 7);
    if (top === 'labcoat') { ctx.beginPath(); ctx.moveTo(w * 0.15, -T * 0.86); ctx.lineTo(w * 0.55, -T * 0.4); ctx.lineTo(w * 0.62, 100); ctx.lineTo(w + 4, 100); ctx.lineTo(w + 2, -T * 0.86); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); stroke(ctx, 5); }
    if (top === 'tank') { ctx.beginPath(); ctx.moveTo(-w * 0.35, -T * 0.86); ctx.quadraticCurveTo(0, -T * 0.72, w * 0.4, -T * 0.86); ctx.lineTo(w * 0.25, -T); ctx.lineTo(-w * 0.25, -T); ctx.closePath(); ctx.fillStyle = st.skin; ctx.fill(); stroke(ctx, 5); }
    if (st.sash) {
      ctx.beginPath(); ctx.roundRect(-w - 2, -16, 2 * w + 4, 22, 8); ctx.fillStyle = st.sash; ctx.fill(); stroke(ctx, 6);
      const tl = Math.sin(t * 14) * (moving ? 6 : 1.2);
      ctx.beginPath(); ctx.moveTo(-w + 4, -6); ctx.quadraticCurveTo(-w - 18, 16 + tl, -w - 14 + tl, 44); ctx.lineTo(-w - 2, 40); ctx.quadraticCurveTo(-w - 4, 16, -w + 14, 0); ctx.closePath(); ctx.fillStyle = st.sash; ctx.fill(); stroke(ctx, 5);
    }
    if (st.whistle) { ctx.beginPath(); ctx.moveTo(-w * 0.3, -T * 0.86); ctx.quadraticCurveTo(w * 0.2, -T * 0.45, w * 0.55, -T * 0.86); ctx.strokeStyle = '#e23b3b'; ctx.lineWidth = 4; ctx.stroke(); ell(ctx, w * 0.15, -T * 0.5, 12, 8, '#d9d9df', 4); }
    // шея
    ctx.beginPath(); ctx.roundRect(-12, -T - 6, 24, 30, 8); ctx.fillStyle = st.skin; ctx.fill(); stroke(ctx, 5);
    ctx.restore();
  }

  // ---------------- реквизит в руке ----------------
  function prop(ctx, kind, hand, o, dir) {
    ctx.save(); ctx.translate(hand[0], hand[1]);
    if (kind === 'phone') { ctx.rotate(-0.2); ctx.beginPath(); ctx.roundRect(-14, -48, 30, 56, 6); ctx.fillStyle = '#20232f'; ctx.fill(); stroke(ctx, 5); ctx.fillStyle = '#7fd3f0'; ctx.fillRect(-10, -43, 22, 44); }
    if (kind === 'tablet' || kind === 'clipboard') { ctx.rotate(-0.15); ctx.beginPath(); ctx.roundRect(-20, -78, kind === 'tablet' ? 70 : 60, 92, 8); ctx.fillStyle = kind === 'tablet' ? '#20232f' : '#a3643f'; ctx.fill(); stroke(ctx, 5); ctx.fillStyle = kind === 'tablet' ? '#7fd3f0' : '#ffffff'; ctx.fillRect(-14, -70, kind === 'tablet' ? 58 : 48, 74); ctx.fillStyle = '#2f45b5'; for (let i = 0; i < 4; i++) ctx.fillRect(-8, -60 + i * 16, 30 + U.hash(i) * 14, 6); }
    if (kind === 'eat') { ctx.rotate(-0.6); ctx.fillStyle = '#c9c9cf'; ctx.fillRect(-3, -60, 6, 60); ctx.fillStyle = '#f2d06a'; ctx.beginPath(); ctx.arc(0, -62, 12, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  function sign(ctx, a, b, text) { // плакат между двумя руками
    const cx = (a[0] + b[0]) / 2, cy = Math.min(a[1], b[1]) - 30;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.sin((G.t || 0) * 3) * 0.04);
    ctx.beginPath(); ctx.roundRect(-150, -95, 300, 140, 10); ctx.fillStyle = '#fffbea'; ctx.fill(); stroke(ctx, 7);
    G.text(ctx, text || 'GO PIP', 0, -22, { size: 74, align: 'center', baseline: 'middle', color: '#e23b3b', weight: 900, fam: 'Arial Black, Arial', boil: 0 });
    ctx.restore();
  }

  // ---------------- основной рендер (вид сбоку) ----------------
  function side(ctx, o, st, B) {
    const P = poseOf(o, B), t = o.t || 0;
    const moving = ['walk', 'jog', 'run', 'sprint', 'limp', 'treadmill', 'backwards'].includes(o.pose);
    const breathe = o.pose === 'bent' ? Math.sin(t * 5.5) * 5 : Math.sin(t * 2) * 1.5;
    let low = 0;
    for (const i of [0, 1]) { const kk = seg([0, 0], B.TH, P.thigh[i]); const a = seg(kk, B.SH, P.thigh[i] - P.knee[i]); low = Math.max(low, a[1]); }
    const hip = [(P.hip || 0) * B.k * 1.4, P.sit ? -B.leg * 0.6 : -low - 12 + (P.bob || 0) - (P.hop || 0)];
    if (P.sit) hip[0] = -B.TH * 0.5;
    const lean = P.lean;
    const T = B.torso;
    const neck = [hip[0] + Math.sin(lean) * T, hip[1] - Math.cos(lean) * T + breathe];
    const shoulder = [hip[0] + Math.sin(lean) * (T * 0.84), hip[1] - Math.cos(lean) * (T * 0.84) + breathe];
    const legs = [0, 1].map((i) => { const k = seg(hip, B.TH, P.thigh[i]); const a = seg(k, B.SH, P.thigh[i] - P.knee[i]); return { k, a, ang: P.thigh[i] - P.knee[i] }; });
    const arms = [0, 1].map((i) => {
      if (P.handsOn === 'knees') { const h = [legs[i].k[0] + 6, legs[i].k[1] - 14]; return { e: ik(shoulder, h, B.UA, B.FA, -1), h }; }
      const e = seg(shoulder, B.UA, P.arm[i] + lean * 0.3); const h = seg(e, B.FA, P.arm[i] + lean * 0.3 + P.elbow[i]); return { e, h };
    });
    const skin = st.skin, skinSh = shade(skin, -0.2);
    const longSleeve = ['jacket', 'hoodie', 'suit', 'labcoat', 'firefighter'].includes(st.top);
    const legCol = (far) => (far ? shade(st.botCol, -0.25) : st.botCol);
    const drawLeg = (L, far) => {
      if (st.bottoms === 'shorts') { const mid = [hip[0] + (L.k[0] - hip[0]) * 0.65, hip[1] + (L.k[1] - hip[1]) * 0.65]; limb(ctx, [mid, L.k, L.a], B.leg * 0.72, far ? skinSh : skin); limb(ctx, [hip, mid], B.leg * 1.05, legCol(far)); }
      else limb(ctx, [hip, L.k, L.a], B.leg, legCol(far));
      ctx.save(); ctx.translate(L.a[0], L.a[1]); ctx.rotate(-L.ang * 0.35);
      ctx.beginPath(); ctx.roundRect(-14, -8, 52 * (B.leg / 40), 24, 11); ctx.fillStyle = far ? shade(st.shoes, -0.25) : st.shoes; ctx.fill(); stroke(ctx, 5);
      ctx.restore();
    };
    const drawArm = (A, far) => {
      const c = far ? skinSh : skin;
      if (longSleeve) limb(ctx, [shoulder, A.e, A.h], B.arm * 1.15, far ? shade(st.topCol, -0.25) : st.topCol);
      else if (st.top === 'tee') { limb(ctx, [shoulder, A.e, A.h], B.arm, c); const m = [shoulder[0] + (A.e[0] - shoulder[0]) * 0.55, shoulder[1] + (A.e[1] - shoulder[1]) * 0.55]; limb(ctx, [shoulder, m], B.arm * 1.35, far ? shade(st.topCol, -0.25) : st.topCol); }
      else limb(ctx, [shoulder, A.e, A.h], B.arm, c);
      ell(ctx, A.h[0], A.h[1], B.arm * 0.72, B.arm * 0.72, c, 6);
    };
    drawArm(arms[1], true); drawLeg(legs[1], true);
    ctx.save(); ctx.translate(hip[0], hip[1]); ctx.rotate(lean);
    ctx.beginPath(); ctx.roundRect(-B.w, -18, 2 * B.w, 50, 16); ctx.fillStyle = st.botCol; ctx.fill(); stroke(ctx, 7);
    ctx.restore();
    drawLeg(legs[0], false);
    ctx.save(); ctx.translate(hip[0], hip[1]); torsoSide(ctx, B, st, lean, t, moving); ctx.restore();
    const R = B.R;
    const hc = [neck[0] + Math.sin(lean * 0.5) * (R - 6), neck[1] - Math.cos(lean * 0.5) * (R * (st.head === 'human' ? 1.02 : 0.95))];
    ctx.save(); ctx.translate(hc[0], hc[1]); if (o.dir < 0) ctx.scale(-1, 1);
    head(ctx, R, { ...o, style: st, f: (o.f ?? 0.45) * (o.dir || 1), view: 'side' });
    ctx.restore();
    if (P.prop === 'sign') { drawArm(arms[1], false); drawArm(arms[0], false); ctx.save(); if (o.dir < 0) { /* текст не зеркалить */ ctx.translate((arms[0].h[0] + arms[1].h[0]) / 2, 0); ctx.scale(-1, 1); ctx.translate(-(arms[0].h[0] + arms[1].h[0]) / 2, 0); } sign(ctx, arms[0].h, arms[1].h, o.signText); ctx.restore(); }
    else { if (P.prop) prop(ctx, P.prop, arms[0].h, o, o.dir); drawArm(arms[0], false); }
    return { head: hc, R };
  }

  // ---------------- вид спереди / сзади ----------------
  function front(ctx, o, st, B, back) {
    const t = o.t || 0, ph = o.phase || 0;
    const moving = ['walk', 'jog', 'run', 'sprint', 'limp', 'treadmill'].includes(o.pose);
    const amp = { walk: 0.4, jog: 0.7, run: 1, sprint: 1.2, limp: 0.35, treadmill: 1 }[o.pose] || 0;
    const legL = B.TH + B.SH;
    const lifts = [0, 1].map((i) => Math.max(0, Math.sin(ph + i * Math.PI)) * amp);
    const bob = moving ? -Math.abs(Math.sin(ph)) * 10 * amp : 0;
    const hipY = -legL - 10 + bob * -0.6;
    const hx = B.w * 0.48;
    const skin = st.skin, skinSh = shade(skin, -0.2);
    // ноги
    for (const i of [0, 1]) {
      const sx = i ? 1 : -1, L = lifts[i];
      const knee = [sx * hx * 1.05, hipY + B.TH * (1 - L * 0.45)];
      const foot = [sx * hx, Math.min(0, hipY + B.TH * (1 - L * 0.45) + B.SH * (1 - L * 0.9)) - L * 6];
      const c = st.botCol;
      if (st.bottoms === 'shorts') { const mid = [sx * hx, hipY + (knee[1] - hipY) * 0.6]; limb(ctx, [mid, knee, foot], B.leg * 0.72, skin); limb(ctx, [[sx * hx, hipY], mid], B.leg * 1.05, c); }
      else limb(ctx, [[sx * hx, hipY], knee, foot], B.leg, c);
      ell(ctx, foot[0], foot[1] + 4, 22 * (B.leg / 40), 13 + L * 6, L > 0.3 ? shade(st.shoes, -0.3) : st.shoes, 5);
    }
    // таз
    ctx.beginPath(); ctx.roundRect(-B.w, hipY - 18, 2 * B.w, 46, 16); ctx.fillStyle = st.botCol; ctx.fill(); stroke(ctx, 7);
    // торс
    const T = B.torso, w = B.w + 6, top = hipY - T * 0.86;
    const longSleeve = ['jacket', 'hoodie', 'suit', 'labcoat', 'firefighter'].includes(st.top);
    if (st.top === 'labcoat') { ctx.beginPath(); ctx.roundRect(-w - 6, hipY - 40, 2 * w + 12, 150, 14); ctx.fillStyle = st.topCol; ctx.fill(); stroke(ctx, 6); }
    ctx.beginPath(); ctx.moveTo(-w + 6, hipY + 6); ctx.quadraticCurveTo(-w - 8, hipY - T * 0.5, -w, top); ctx.lineTo(w, top); ctx.quadraticCurveTo(w + 8, hipY - T * 0.5, w - 6, hipY + 6); ctx.closePath();
    ctx.fillStyle = st.top === 'labcoat' ? (st.under || '#ccc') : st.topCol; ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = shade(st.topCol, -0.18); ctx.fillRect(-w - 20, top - 10, w * 0.6, T + 30);
    if (!back && (st.top === 'jacket' || st.top === 'hoodie')) { ctx.fillStyle = st.trim || '#fff'; ctx.fillRect(-4, top, 8, T); }
    if (st.top === 'firefighter') { ctx.fillStyle = st.trim; ctx.fillRect(-w - 10, hipY - T * 0.35, 2 * w + 20, 14); ctx.fillRect(-w - 10, hipY - T * 0.12, 2 * w + 20, 14); }
    if (!back && st.top === 'suit') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-22, top); ctx.lineTo(22, top); ctx.lineTo(0, top + T * 0.45); ctx.fill(); ctx.fillStyle = st.trim; ctx.fillRect(-6, top + 6, 12, T * 0.4); }
    if (!back && st.apron) { ctx.fillStyle = st.apron; ctx.fillRect(-w * 0.7, top + T * 0.3, w * 1.4, T * 0.75); }
    ctx.restore(); stroke(ctx, 7);
    if (st.top === 'labcoat' && !back) { for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * 20, top); ctx.lineTo(sx * 8, top + T * 0.5); ctx.lineTo(sx * 10, hipY + 100); ctx.lineTo(sx * (w + 6), hipY + 100); ctx.lineTo(sx * w, top); ctx.closePath(); ctx.fillStyle = st.topCol; ctx.fill(); stroke(ctx, 5); } }
    if (st.top === 'tank' && !back) { ctx.beginPath(); ctx.moveTo(-w * 0.45, top); ctx.quadraticCurveTo(0, top + T * 0.22, w * 0.45, top); ctx.closePath(); ctx.fillStyle = skin; ctx.fill(); stroke(ctx, 5); }
    if (st.sash) { ctx.beginPath(); ctx.roundRect(-w + 2, hipY - 18, 2 * w - 4, 22, 8); ctx.fillStyle = st.sash; ctx.fill(); stroke(ctx, 6); }
    if (st.whistle && !back) { ctx.beginPath(); ctx.moveTo(-22, top); ctx.quadraticCurveTo(0, top + T * 0.45, 22, top); ctx.strokeStyle = '#e23b3b'; ctx.lineWidth = 4; ctx.stroke(); ell(ctx, 0, top + T * 0.4, 12, 8, '#d9d9df', 4); }
    // руки
    const sh = [[-w + 4, top + 16], [w - 4, top + 16]];
    const hands = [];
    for (const i of [0, 1]) {
      const sx = i ? 1 : -1;
      let e, hnd;
      if (o.pose === 'cheer') { const wv = Math.sin(t * 8 + i) * 16; e = [sx * (w + 40), top - B.UA * 0.6]; hnd = [sx * (w + 30) + wv, top - B.UA - B.FA * 0.7]; }
      else if (['phone', 'tablet', 'clipboard', 'sign'].includes(o.pose) && o.pose !== 'sign') { e = [sx * (w + 10), top + B.UA * 0.85]; hnd = [sx * 26, top + B.UA * 0.5]; }
      else if (o.pose === 'sign') { e = [sx * (w + 50), top - B.UA * 0.5]; hnd = [sx * (w + 16), top - B.UA - B.FA * 0.9]; }
      else if (o.pose === 'shock') { e = [sx * (w + 40), top + 20]; hnd = [sx * (B.R * 0.9), top - B.R * 0.6]; }
      else if (o.pose === 'point' && i === 1) { e = [sx * (w + 30), top + 30]; hnd = [sx * (w + 10), top - 10]; }
      else {
        const sw = Math.sin(ph + i * Math.PI) * amp; // + = рука вперёд (к камере) => поднимается к груди
        e = [sx * (w + 14), top + B.UA * (0.85 - Math.max(0, sw) * 0.15)];
        hnd = moving ? [sx * (w * 0.55 - sw * 26), top + B.UA * 0.8 + B.FA * (0.5 - sw * 0.75)] : [sx * (w + 18), top + B.UA + B.FA * 0.9];
      }
      hands.push(hnd);
      const c = i === 0 ? skinSh : skin;
      if (longSleeve) limb(ctx, [sh[i], e, hnd], B.arm * 1.15, shade(st.topCol, i ? 0 : -0.15));
      else if (st.top === 'tee') { limb(ctx, [sh[i], e, hnd], B.arm, c); limb(ctx, [sh[i], [sh[i][0] + (e[0] - sh[i][0]) * 0.5, sh[i][1] + (e[1] - sh[i][1]) * 0.5]], B.arm * 1.35, st.topCol); }
      else limb(ctx, [sh[i], e, hnd], B.arm, c);
      ell(ctx, hnd[0], hnd[1], B.arm * 0.75, B.arm * 0.75, c, 6);
    }
    if (['phone', 'tablet', 'clipboard'].includes(o.pose)) prop(ctx, o.pose, [10, hands[0][1] + 10], o, 1);
    // шея + голова
    const R = B.R;
    ctx.beginPath(); ctx.roundRect(-12, top - 20, 24, 30, 8); ctx.fillStyle = skin; ctx.fill(); stroke(ctx, 5);
    const hc = [0, top - R * (st.head === 'human' ? 1.0 : 0.9) + bob * 0.3];
    ctx.save(); ctx.translate(hc[0], hc[1]);
    head(ctx, R, { ...o, style: st, f: back ? 0 : (o.f ?? 0), view: back ? 'back' : 'front' });
    ctx.restore();
    if (o.pose === 'sign') sign(ctx, [hands[0][0], hands[0][1] - 40], [hands[1][0], hands[1][1] - 40], o.signText);
    return { head: hc, R };
  }

  // ---------------- вид сверху (для кадров с дрона) ----------------
  function topView(ctx, o, st, B) {
    const ph = o.phase || 0, k = 0.5;
    for (const i of [0, 1]) { const sw = Math.sin(ph + i * Math.PI); limb(ctx, [[0, (i ? 1 : -1) * B.w * 0.5], [sw * B.TH * 0.7, (i ? 1 : -1) * B.w * 0.55]], B.leg, st.botCol); ell(ctx, sw * B.TH * 0.75, (i ? 1 : -1) * B.w * 0.55, 18, 12, st.shoes, 4); }
    for (const i of [0, 1]) { const sw = -Math.sin(ph + i * Math.PI); limb(ctx, [[0, (i ? 1 : -1) * B.w], [sw * B.UA * 0.8, (i ? 1 : -1) * (B.w + 16)]], B.arm, st.skin); }
    ell(ctx, 0, 0, B.w * 0.85, B.w * 1.25, st.topCol, 6);
    const hr = st.head === 'human' ? B.R * 0.9 : B.R * 0.62;
    ell(ctx, st.head === 'human' ? B.R * 0.15 : B.w * 0.9, 0, hr, hr, st.head === 'human' ? st.hairCol : st.skin, 7);
    if (st.head !== 'human') { ctx.beginPath(); ctx.arc(B.w * 0.9, 0, hr * 0.92, -1.2, 1.2); ctx.strokeStyle = 'rgba(150,140,200,0.6)'; ctx.lineWidth = 14; ctx.stroke(); }
  }

  // o: {x, y, s, dir, view, pose, phase, expr, blink, look, lookY, t, sweat, tears, talk, style (имя или объект), f, light, signText, rot, shadow}
  function toon(ctx, o) {
    const st = typeof o.style === 'string' ? ST[o.style] : o.style || ST.pip;
    const B = BODY[st.body];
    const s = o.s || 1, dir = o.dir || 1;
    ctx.save(); ctx.translate(o.x, o.y);
    if (o.shadow !== false && o.view !== 'top') { ctx.save(); ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.ellipse(0, 4, 100 * s * (B.w / 44), 16 * s, 0, 0, Math.PI * 2); ctx.fillStyle = '#2a1a2a'; ctx.fill(); ctx.restore(); }
    if (o.rot) ctx.rotate(o.rot);
    let r;
    if (o.view === 'top') { ctx.scale(s, s); ctx.rotate(dir < 0 ? Math.PI : 0); topView(ctx, o, st, B); r = { head: [0, 0], R: B.R }; }
    else if (o.view === 'front' || o.view === 'back') { ctx.scale(s, s); r = front(ctx, o, st, B, o.view === 'back'); }
    else { ctx.scale(s * dir, s); r = side(ctx, o, st, B); if (dir < 0) r.head = [-r.head[0], r.head[1]]; }
    if (st.stroller && o.view !== 'top') { // коляска с двойняшками перед мамой
      const sx = (o.view === 'side' || !o.view) ? 1 : 0;
      ctx.save(); ctx.translate(sx * 170, 0);
      ell(ctx, -50, -24, 24, 24, '#333', 5); ell(ctx, 60, -24, 24, 24, '#333', 5);
      ctx.beginPath(); ctx.roundRect(-80, -170, 170, 120, 30); ctx.fillStyle = '#3fa89b'; ctx.fill(); stroke(ctx, 6);
      ell(ctx, -20, -178, 26, 26, '#f3d2b5', 5); ell(ctx, 35, -178, 26, 26, '#c98d62', 5);
      ctx.beginPath(); ctx.moveTo(-80, -150); ctx.lineTo(-150, -260); stroke(ctx, 8);
      ctx.restore();
    }
    ctx.restore();
    return { head: [o.x + r.head[0] * s, o.y + r.head[1] * s], R: r.R * s };
  }
  Ch.toon = toon; Ch.TOON = ST; Ch.toonRandom = random; Ch.TOON_BODY = BODY;
})();
