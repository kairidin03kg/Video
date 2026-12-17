// Pip v2 — персонаж кодом по референсу из Gemini (assets: ../ep8_marathon/ai-test/assets/ref_pip_gemini.png).
// Pip2.draw(ctx, x, y, scale, { view: 'front' | 'three' | 'side', expr }) — (x, y) = точка на земле между ступнями.
// Стиль: тёмный контур, заливка, тень «полумесяцем» (свет сверху слева), блики.
(function () {
  const OUT = '#2b2033';
  const C = {
    skin: '#e9d3ef', skinSh: '#c9a7d9', skinFar: '#d6bde2', skinFarSh: '#b896c9',
    band: '#80213a', bandSh: '#5f1528', bandHi: 'rgba(255,170,190,0.35)',
    tank: '#f4b42d', tankSh: '#d38c16', tankFar: '#e0a021',
    sash: '#7c1f33', sashSh: '#5a1324',
    pants: '#212c62', pantsSh: '#151d47', pantsFar: '#1a2453', stripe: '#8c92e2',
    shoe: '#2b2731', shoeHi: '#4b4554', sole: '#f2eff5', soleSh: '#cfc8d8',
    eye: '#100c16', mouth: '#6e1a2c', tongue: '#d65f70', teeth: '#ffffff',
  };
  const LW = 6;

  // ---------- геометрия ----------
  function spline(pts, n = 12) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1]), i + t]);
      }
    }
    const l = pts[pts.length - 1];
    out.push([l[0], l[1], pts.length - 1]);
    return out;
  }
  // трубка (рука, нога, лента) через точки pts с толщинами ws, с круглыми концами
  function tubePath(ctx, pts, ws, caps = [true, true]) {
    const S = spline(pts), L = [], R = [];
    for (let i = 0; i < S.length; i++) {
      const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1];
      const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      const s = S[i][2], i0 = Math.min(ws.length - 1, Math.floor(s)), fr = s - i0;
      const w = (ws[i0] + (ws[Math.min(ws.length - 1, i0 + 1)] - ws[i0]) * fr) / 2;
      L.push([S[i][0] - dy * w, S[i][1] + dx * w]);
      R.push([S[i][0] + dy * w, S[i][1] - dx * w]);
    }
    ctx.beginPath();
    ctx.moveTo(L[0][0], L[0][1]);
    for (const p of L) ctx.lineTo(p[0], p[1]);
    const e = S[S.length - 1], we = ws[ws.length - 1] / 2;
    if (caps[1]) { const a = Math.atan2(L[L.length - 1][1] - e[1], L[L.length - 1][0] - e[0]); ctx.arc(e[0], e[1], we, a, a - Math.PI, true); }
    for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
    const s0 = S[0], w0 = ws[0] / 2;
    if (caps[0]) { const a = Math.atan2(R[0][1] - s0[1], R[0][0] - s0[0]); ctx.arc(s0[0], s0[1], w0, a, a - Math.PI, true); }
    ctx.closePath();
  }
  // залить фигуру с тенью-полумесяцем: тень, потом основной цвет со сдвигом к свету
  function shaded(ctx, pathFn, fill, sh, k = [-12, -6], stroke = true, lw = LW) {
    pathFn(); ctx.fillStyle = sh; ctx.fill();
    ctx.save(); pathFn(); ctx.clip(); ctx.translate(k[0], k[1]); pathFn(); ctx.fillStyle = fill; ctx.fill(); ctx.restore();
    if (stroke) { pathFn(); ctx.strokeStyle = OUT; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
  }
  const limb = (ctx, pts, ws, fill, sh, caps, k) => {
    const m = ws.reduce((a, b) => a + b, 0) / ws.length;
    shaded(ctx, () => tubePath(ctx, pts, ws, caps), fill, sh, k || [-m * 0.26, -m * 0.1]);
  };
  const ell = (ctx, x, y, rx, ry, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); };
  function line(ctx, pts, w = LW, col = OUT) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    if (pts.length === 3) ctx.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
    else for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]);
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  }

  // ---------- голова ----------
  function eye(ctx, x, y, rx, ry, rot = 0) {
    ctx.fillStyle = OUT; ell(ctx, x, y, rx + 4, ry + 4, rot); ctx.fill();
    ctx.fillStyle = '#ffffff'; ell(ctx, x, y, rx + 0.5, ry + 0.5, rot); ctx.fill();
    ctx.fillStyle = C.eye; ell(ctx, x, y, rx - 2.5, ry - 2.5, rot); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ell(ctx, x - rx * 0.3, y - ry * 0.36, rx * 0.36, ry * 0.25, -0.5); ctx.fill();
    ell(ctx, x + rx * 0.32, y + ry * 0.44, rx * 0.14, rx * 0.14); ctx.fill();
  }
  function brow(ctx, a, b, c, w) {
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(b[0], b[1], c[0], c[1]);
    ctx.strokeStyle = OUT; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
  }
  function ear(ctx, x, y, R, side) {
    shaded(ctx, () => ell(ctx, x, y, R * 0.15, R * 0.21), C.skin, C.skinSh, [-4 * side, -3]);
    line(ctx, [[x + side * R * 0.04, y - R * 0.1], [x - side * R * 0.07, y], [x + side * R * 0.02, y + R * 0.11]], LW * 0.7);
  }
  function head(ctx, cx, cy, R, view, expr) {
    const u = R / 145;
    // завиток
    const tx = cx + (view === 'side' ? -0.12 * R : 0.03 * R), ty = cy - R * 0.98;
    ctx.beginPath(); ctx.moveTo(tx, ty + 6 * u);
    ctx.bezierCurveTo(tx - 6 * u, ty - 24 * u, tx + 2 * u, ty - 46 * u, tx + 22 * u, ty - 45 * u);
    ctx.bezierCurveTo(tx + 42 * u, ty - 44 * u, tx + 42 * u, ty - 17 * u, tx + 25 * u, ty - 15 * u);
    ctx.bezierCurveTo(tx + 12 * u, ty - 14 * u, tx + 10 * u, ty - 28 * u, tx + 21 * u, ty - 30 * u);
    ctx.strokeStyle = OUT; ctx.lineWidth = LW * 1.05; ctx.lineCap = 'round'; ctx.stroke();
    // уши за головой
    if (view === 'front') { ear(ctx, cx - R * 0.97, cy + R * 0.13, R, -1); ear(ctx, cx + R * 0.97, cy + R * 0.13, R, 1); }
    if (view === 'three') ear(ctx, cx - R * 0.95, cy + R * 0.14, R, -1);
    // сама голова
    const hp = () => ell(ctx, cx, cy, R, R * 0.985);
    shaded(ctx, hp, C.skin, C.skinSh, [-0.15 * R, -0.12 * R], false);
    ctx.save(); hp(); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.38)'; ell(ctx, cx - 0.42 * R, cy - 0.7 * R, 0.3 * R, 0.13 * R, -0.55); ctx.fill();
    ctx.restore();
    hp(); ctx.strokeStyle = OUT; ctx.lineWidth = LW; ctx.stroke();
    // повязка: полоса между двумя дугами, чуть шире головы
    const fx = view === 'three' ? cx + 0.14 * R : cx;
    const yt = (x) => view === 'side' ? cy - 0.66 * R + 0.07 * (x - cx) : cy - 0.67 * R + 0.2 * R * ((x - fx) / R) ** 2;
    const yb = (x) => view === 'side' ? cy - 0.33 * R + 0.09 * (x - cx) : cy - 0.33 * R + 0.17 * R * ((x - fx) / R) ** 2;
    const bandPath = () => {
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) { const x = cx - 1.2 * R + (2.4 * R * i) / 40; i ? ctx.lineTo(x, yt(x)) : ctx.moveTo(x, yt(x)); }
      for (let i = 40; i >= 0; i--) { const x = cx - 1.2 * R + (2.4 * R * i) / 40; ctx.lineTo(x, yb(x)); }
      ctx.closePath();
    };
    ctx.save();
    ell(ctx, cx, cy, R * 1.045, R * 1.03); ctx.clip();
    shaded(ctx, bandPath, C.band, C.bandSh, [-0.13 * R, -0.03 * R], false);
    ctx.save(); bandPath(); ctx.clip();
    ctx.beginPath(); for (let i = 0; i <= 40; i++) { const x = cx - 1.2 * R + (2.4 * R * i) / 40; i ? ctx.lineTo(x, yt(x) + 0.07 * R) : ctx.moveTo(x, yt(x) + 0.07 * R); }
    ctx.strokeStyle = C.bandHi; ctx.lineWidth = 0.05 * R; ctx.stroke();
    ell(ctx, cx, cy, R * 1.035, R * 1.02); ctx.strokeStyle = OUT; ctx.lineWidth = LW; ctx.stroke();
    ctx.restore();
    for (const f of [yt, yb]) {
      ctx.beginPath(); for (let i = 0; i <= 40; i++) { const x = cx - 1.2 * R + (2.4 * R * i) / 40; i ? ctx.lineTo(x, f(x)) : ctx.moveTo(x, f(x)); }
      ctx.strokeStyle = OUT; ctx.lineWidth = LW; ctx.stroke();
    }
    ctx.restore();
    // лицо
    if (view === 'front') {
      for (const s of [-1, 1]) {
        const ex = cx + s * 0.36 * R, ey = cy + 0.12 * R;
        eye(ctx, ex, ey, 0.16 * R, 0.235 * R);
        brow(ctx, [ex - s * 0.15 * R, ey - 0.4 * R], [ex, ey - 0.43 * R], [ex + s * 0.13 * R, ey - 0.33 * R], 0.07 * R);
      }
      line(ctx, [[cx + 0.03 * R, cy + 0.27 * R], [cx - 0.02 * R, cy + 0.32 * R], [cx + 0.02 * R, cy + 0.34 * R]], LW * 0.6);
      line(ctx, [[cx - 0.07 * R, cy + 0.52 * R], [cx, cy + 0.51 * R], [cx + 0.07 * R, cy + 0.52 * R]], LW * 0.8);
    } else if (view === 'three') {
      const ey = cy + 0.12 * R;
      eye(ctx, fx - 0.33 * R, ey, 0.16 * R, 0.235 * R);
      eye(ctx, fx + 0.33 * R, ey, 0.135 * R, 0.225 * R);
      brow(ctx, [fx - 0.48 * R, ey - 0.4 * R], [fx - 0.33 * R, ey - 0.44 * R], [fx - 0.2 * R, ey - 0.34 * R], 0.07 * R);
      brow(ctx, [fx + 0.22 * R, ey - 0.35 * R], [fx + 0.34 * R, ey - 0.43 * R], [fx + 0.45 * R, ey - 0.39 * R], 0.065 * R);
      line(ctx, [[fx + 0.1 * R, cy + 0.26 * R], [fx + 0.14 * R, cy + 0.33 * R], [fx + 0.07 * R, cy + 0.35 * R]], LW * 0.6);
      line(ctx, [[fx - 0.1 * R, cy + 0.47 * R], [fx + 0.0 * R, cy + 0.56 * R], [fx + 0.12 * R, cy + 0.47 * R]], LW * 0.85);
    } else {
      const ex = cx + 0.5 * R, ey = cy + 0.1 * R;
      ear(ctx, cx - 0.15 * R, cy + 0.16 * R, R * 1.05, -1);
      eye(ctx, ex, ey, 0.13 * R, 0.235 * R, 0.08);
      brow(ctx, [ex - 0.2 * R, ey - 0.42 * R], [ex - 0.02 * R, ey - 0.4 * R], [ex + 0.17 * R, ey - 0.25 * R], 0.075 * R); // злая, сведённая
      // открытый рот (кричит)
      const mx = cx + 0.66 * R, my = cy + 0.47 * R;
      const mp = () => { ctx.beginPath(); ctx.moveTo(mx - 0.14 * R, my - 0.06 * R); ctx.quadraticCurveTo(mx + 0.02 * R, my - 0.1 * R, mx + 0.16 * R, my - 0.08 * R); ctx.quadraticCurveTo(mx + 0.12 * R, my + 0.16 * R, mx - 0.04 * R, my + 0.13 * R); ctx.quadraticCurveTo(mx - 0.14 * R, my + 0.08 * R, mx - 0.14 * R, my - 0.06 * R); ctx.closePath(); };
      mp(); ctx.fillStyle = C.mouth; ctx.fill();
      ctx.save(); mp(); ctx.clip();
      ctx.fillStyle = C.teeth; ctx.fillRect(mx - 0.2 * R, my - 0.12 * R, 0.4 * R, 0.07 * R);
      ctx.fillStyle = C.tongue; ell(ctx, mx + 0.02 * R, my + 0.13 * R, 0.1 * R, 0.06 * R); ctx.fill();
      ctx.restore();
      mp(); ctx.strokeStyle = OUT; ctx.lineWidth = LW * 0.85; ctx.stroke();
    }
  }

  // ---------- кулак ----------
  function fist(ctx, x, y, s, rot, far) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const p = () => { ctx.beginPath(); ctx.moveTo(-24, -20); ctx.quadraticCurveTo(-2, -32, 22, -22); ctx.quadraticCurveTo(32, 0, 24, 22); ctx.quadraticCurveTo(0, 32, -22, 22); ctx.quadraticCurveTo(-32, 0, -24, -20); ctx.closePath(); };
    shaded(ctx, p, far ? C.skinFar : C.skin, far ? C.skinFarSh : C.skinSh, [-6, -4]);
    for (const yy of [-8, 4]) line(ctx, [[4, yy], [14, yy - 1], [22, yy + 2]], LW * 0.55);
    line(ctx, [[-14, -16], [-4, -4], [8, -6]], LW * 0.6);
    ctx.restore();
  }
  // ---------- кроссовок (сбоку): локально x — к носку, y — вниз ----------
  function shoeSide(ctx, x, y, ang, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    const sole = () => { ctx.beginPath(); ctx.roundRect(-46, 4, 138, 22, 10); };
    shaded(ctx, sole, C.sole, C.soleSh, [-4, -3]);
    const up = () => { ctx.beginPath(); ctx.moveTo(-42, 8); ctx.quadraticCurveTo(-50, -30, -26, -46); ctx.quadraticCurveTo(6, -54, 26, -30); ctx.quadraticCurveTo(74, -26, 90, 0); ctx.quadraticCurveTo(92, 10, 82, 10); ctx.lineTo(-42, 10); ctx.closePath(); };
    shaded(ctx, up, C.shoe, '#1a171f', [-6, -5]);
    line(ctx, [[-20, -22], [6, -28], [18, -18]], 3, C.shoeHi);
    ctx.restore();
  }
  function shoeFront(ctx, x, y) {
    const sole = () => { ctx.beginPath(); ctx.roundRect(x - 64, y - 22, 128, 22, 10); };
    shaded(ctx, sole, C.sole, C.soleSh, [-5, -3]);
    const up = () => { ctx.beginPath(); ctx.moveTo(x - 60, y - 16); ctx.quadraticCurveTo(x - 66, y - 52, x - 30, y - 64); ctx.quadraticCurveTo(x, y - 72, x + 30, y - 64); ctx.quadraticCurveTo(x + 66, y - 52, x + 60, y - 16); ctx.closePath(); };
    shaded(ctx, up, C.shoe, '#1a171f', [-10, -6]);
    line(ctx, [[x - 34, y - 52], [x - 6, y - 60], [x + 18, y - 56]], 4, C.shoeHi);
  }

  // ---------- позы ----------
  function front(ctx, expr, three) {
    const k = three ? 0.92 : 1, sx = three ? 6 : 0; // в 3/4 корпус чуть уже и сдвинут
    // тень на земле
    ctx.fillStyle = 'rgba(185,150,205,0.45)'; ell(ctx, 0, -2, 170, 16); ctx.fill();
    // кроссовки
    shoeFront(ctx, -64 * k + sx, 0); shoeFront(ctx, 64 * k + sx + (three ? 8 : 0), three ? 6 : 0);
    // штаны
    const pp = (s) => () => {
      ctx.beginPath();
      ctx.moveTo(s * 2, -410); ctx.lineTo(s * 66 * k, -410);
      ctx.quadraticCurveTo(s * 86 * k, -300, s * 100 * k, -100);
      ctx.lineTo(s * 90 * k, -58); ctx.lineTo(s * 26 * k, -58); ctx.lineTo(s * 20 * k, -100);
      ctx.quadraticCurveTo(s * 8, -230, s * 2, -296);
      ctx.closePath();
    };
    for (const s of [-1, 1]) {
      ctx.save(); ctx.translate(sx, 0);
      shaded(ctx, pp(s), C.pants, C.pantsSh, [-14, -4]);
      line(ctx, [[s * 68 * k, -398], [s * 82 * k, -260], [s * 93 * k, -104]], 7, C.stripe); // лампас
      line(ctx, [[s * 24 * k, -100], [s * 60 * k, -106], [s * 98 * k, -100]], LW * 0.8);   // манжета
      line(ctx, [[s * 36 * k, -210], [s * 52 * k, -198], [s * 66 * k, -212]], 3, C.pantsSh);
      line(ctx, [[s * 30 * k, -330], [s * 44 * k, -318], [s * 56 * k, -334]], 3, C.pantsSh);
      ctx.restore();
    }
    ctx.save(); ctx.translate(sx, 0);
    // руки (до майки, чтобы пройма их перекрывала)
    for (const s of [-1, 1]) {
      const far = three && s > 0;
      limb(ctx, [[s * 58 * k, -574], [s * 80 * k, -494], [s * 92 * k, -412]], [36, 29, 25], far ? C.skinFar : C.skin, far ? C.skinFarSh : C.skinSh);
      fist(ctx, s * 94 * k, -384, 1.05, s * 0.12, far);
    }
    // шея
    shaded(ctx, () => { ctx.beginPath(); ctx.rect(-17, -650, 34, 60); }, C.skin, C.skinSh, [-6, 0]);
    ctx.fillStyle = 'rgba(150,110,170,0.55)'; ctx.fillRect(-15, -644, 30, 14);
    // плечи и грудь (кожа под майкой)
    shaded(ctx, () => { ctx.beginPath(); ctx.moveTo(-70 * k, -585); ctx.quadraticCurveTo(-60 * k, -606, -30, -604); ctx.lineTo(30, -604); ctx.quadraticCurveTo(60 * k, -606, 70 * k, -585); ctx.lineTo(60 * k, -450); ctx.lineTo(-60 * k, -450); ctx.closePath(); }, C.skin, C.skinSh, [-8, -4]);
    // майка
    const tank = () => {
      ctx.beginPath();
      ctx.moveTo(-40 * k, -604); ctx.lineTo(-23, -604); ctx.quadraticCurveTo(0, -560, 23, -604); ctx.lineTo(40 * k, -604);
      ctx.quadraticCurveTo(36 * k, -556, 62 * k, -534); ctx.lineTo(64 * k, -440);
      ctx.quadraticCurveTo(0, -430, -64 * k, -440); ctx.lineTo(-62 * k, -534);
      ctx.quadraticCurveTo(-36 * k, -556, -40 * k, -604); ctx.closePath();
    };
    shaded(ctx, tank, C.tank, C.tankSh, [-16, -6]);
    line(ctx, [[-30, -470], [-10, -478], [6, -468]], 3, C.tankSh);
    line(ctx, [[18, -500], [32, -506], [44, -496]], 3, C.tankSh);
    // пояс-кушак с узлом и хвостами
    shaded(ctx, () => { ctx.beginPath(); ctx.moveTo(-66 * k, -452); ctx.quadraticCurveTo(0, -446, 66 * k, -452); ctx.lineTo(64 * k, -404); ctx.quadraticCurveTo(0, -398, -64 * k, -404); ctx.closePath(); }, C.sash, C.sashSh, [-10, -4]);
    limb(ctx, [[16, -420], [26, -370], [32, -300]], [24, 25, 28], C.sash, C.sashSh, [true, false]);
    limb(ctx, [[10, -420], [4, -372], [10, -318]], [22, 22, 25], C.sash, C.sashSh, [true, false]);
    shaded(ctx, () => ell(ctx, 14, -428, 21, 18), C.sash, C.sashSh, [-5, -4]);
    ctx.restore();
    // голова
    head(ctx, sx + (three ? 4 : 0), -790, 164, three ? 'three' : 'front', expr);
  }

  function side(ctx, expr) {
    ctx.fillStyle = 'rgba(185,150,205,0.45)'; ell(ctx, 10, -2, 230, 16); ctx.fill();
    // хвосты кушака развеваются назад (за телом)
    limb(ctx, [[-40, -402], [-108, -424], [-186, -402]], [26, 22, 28], C.sash, C.sashSh, [true, false]);
    limb(ctx, [[-40, -396], [-104, -374], [-168, -338]], [22, 20, 24], C.sash, C.sashSh, [true, false]);
    // дальняя рука (за корпусом), кулак сзади
    limb(ctx, [[46, -576], [-16, -530], [-84, -560]], [30, 26, 22], C.skinFar, C.skinFarSh);
    fist(ctx, -104, -566, 0.95, -1.9, true);
    // дальняя нога: бедро назад, стопа толкается от земли
    limb(ctx, [[-4, -392], [-58, -230], [-138, -104]], [94, 82, 68], C.pantsFar, C.pantsSh);
    line(ctx, [[-10, -372], [-54, -238], [-126, -118]], 7, C.stripe);
    shoeSide(ctx, -146, -84, 0.62, 1);
    // корпус-майка
    limb(ctx, [[4, -420], [30, -505], [58, -588]], [118, 124, 118], C.tank, C.tankSh);
    // таз (штаны)
    shaded(ctx, () => ell(ctx, 10, -388, 60, 44, -0.25), C.pants, C.pantsSh, [-10, -6]);
    // ближняя нога: колено вперёд
    limb(ctx, [[22, -386], [166, -302], [120, -132]], [96, 86, 70], C.pants, C.pantsSh);
    line(ctx, [[18, -414], [158, -330], [116, -150]], 7, C.stripe);
    line(ctx, [[94, -136], [120, -146], [148, -136]], LW * 0.8);
    shoeSide(ctx, 124, -110, 0.18, 1.05);
    // кушак поверх
    limb(ctx, [[-52, -414], [64, -398]], [46, 46], C.sash, C.sashSh, [false, false], [-6, -6]);
    shaded(ctx, () => ell(ctx, -44, -404, 21, 19), C.sash, C.sashSh, [-5, -4]);
    // шея
    limb(ctx, [[62, -590], [84, -652]], [34, 34], C.skin, C.skinSh, [true, true], [-6, -2]);
    // ближняя рука: локоть вниз, кулак вперёд-вверх
    ctx.fillStyle = C.skin; ell(ctx, 58, -566, 22, 20); ctx.fill();
    limb(ctx, [[56, -572], [108, -484], [164, -528]], [34, 28, 25], C.skin, C.skinSh);
    fist(ctx, 182, -546, 1.05, -0.7, false);
    // голова, наклонена вперёд
    head(ctx, 118, -790, 164, 'side', expr);
  }

  globalThis.Pip2 = {
    C,
    draw(ctx, x, y, s, { view = 'front', expr = 'neutral' } = {}) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      if (view === 'side') side(ctx, expr); else front(ctx, expr, view === 'three');
      ctx.restore();
    },
  };
})();
