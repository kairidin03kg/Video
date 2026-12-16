// Story — шаблоны кадров EP8: run / stand / sci / phone / stat.
// Каждый кадр: draw(ctx, t, sh) где sh = кадр из timeline (t0,t1,p,speak,vs,ve).
(function () {
  const W = G.W, H = G.H, INK = '#1b1829';
  const h = (...a) => U.hash(...a);
  const { clamp, ease } = U;
  const TAU = Math.PI * 2;
  const FX = (sh) => (sh.p.fx || '').split(',').filter(Boolean);
  const has = (sh, k) => FX(sh).includes(k);

  // ---------- общие помощники ----------
  let BLUR = null;
  function blurred(ctx, k, fn) { // фон в уменьшенный холст → растянуть = быстрое размытие
    if (!BLUR) BLUR = G.makeCanvas(Math.round(W / 4), Math.round(H / 4));
    const b = BLUR.getContext('2d'); b.setTransform(1 / 4, 0, 0, 1 / 4, 0, 0); b.clearRect(0, 0, W, H); fn(b);
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(BLUR, 0, 0, W, H); ctx.restore();
  }
  const blinkOf = (t, seed) => { const p = 2.8 + h(seed, 5) * 2.2, d = ((t + h(seed, 6) * p) % p); return d < 0.15 ? Math.sin((d / 0.15) * Math.PI) : 0; };
  const talkOf = (t, sh, name) => {
    if (!sh.speak || sh.speak !== name || t < sh.vs + 0.05 || t > sh.ve - 0.1) return 0;
    const a = Math.abs(Math.sin(t * 13.5)) * (0.55 + 0.45 * U.noise1(t * 6, 3)), gap = U.noise1(t * 2.3, 9) > 0.72 ? 0.15 : 1;
    return clamp(a * gap);
  };
  function shake(ctx, t, amp) { if (amp > 0) ctx.translate(U.noise1(t * 28, 1) * amp, U.noise1(t * 28, 2) * amp); }
  // локальное время кадра (slow-mo растягивает анимацию)
  const tl = (t, sh) => (has(sh, 'slow') ? sh.t0 + (t - sh.t0) * 0.35 : t);

  // ---------- кто бежит ----------
  const RUNNER = {
    pip: { style: 'pip' }, blaze: { style: 'blaze' }, leo: { style: 'leo' }, grandma: { style: 'grandma' }, suit: { style: 'suit' },
    firefighter: { style: 'firefighter' }, stroller: { style: 'strollermom' }, coachbike: { style: 'coach', bike: true },
  };
  const PACE = { walk: { hz: 0.95, cam: 150 }, limp: { hz: 0.8, cam: 110 }, jog: { hz: 1.7, cam: 380 }, run: { hz: 2.4, cam: 620 }, sprint: { hz: 3.1, cam: 900 }, fall: { hz: 2.4, cam: 500 } };
  function runnersOf(sh) {
    const list = [];
    const who = (sh.p.who || 'pip').split(',');
    who.forEach((w, i) => {
      if (w === 'pack') { for (let k = 0; k < 9; k++) list.push({ style: Ch.toonRandom(300 + k, 'adult'), id: 'pack' + k, pack: k }); return; }
      if (w === 'sprinters') { ['sprinterA', 'sprinterB', 'sprinterC'].forEach((s, k) => list.push({ style: s, id: s, sprinter: k })); return; }
      list.push({ ...(RUNNER[w] || RUNNER.pip), id: w, lead: i === 0 });
    });
    return list;
  }
  const passing = (sh) => /\bpass|kicks|gone/i.test(sh.text || '');
  function bike(ctx, x, y, s, t, dir = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
    for (const wx of [-150, 150]) { ctx.beginPath(); ctx.arc(wx, -70, 70, 0, TAU); ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.stroke(); ctx.save(); ctx.translate(wx, -70); ctx.rotate(t * 8); ctx.lineWidth = 4; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-66, 0); ctx.lineTo(66, 0); ctx.stroke(); ctx.rotate(Math.PI / 4); } ctx.restore(); }
    ctx.strokeStyle = '#e23b3b'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-150, -70); ctx.lineTo(-30, -200); ctx.lineTo(110, -200); ctx.lineTo(150, -70); ctx.moveTo(-30, -200); ctx.lineTo(10, -70); ctx.lineTo(-150, -70); ctx.moveTo(110, -200); ctx.lineTo(120, -250); ctx.stroke();
    ctx.restore();
  }

  // ---------- RUN: вид сбоку (side / low / orbit-фон) ----------
  function runSide(ctx, t, sh, o = {}) {
    const T = tl(t, sh), u = (t - sh.t0) / Math.max(0.01, sh.t1 - sh.t0);
    const pace = sh.p.pace || 'run', P = PACE[pace] || PACE.run;
    const camX = T * P.cam + h(sh.idx, sh.line) * 3000;
    const low = o.low;
    ctx.save();
    const z = (low ? 1.18 : 1.0) + 0.05 * u;
    ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.rotate(low ? -0.05 + 0.02 * u : -0.02 + 0.015 * u); ctx.translate(-W / 2, -H / 2 + (low ? 150 : 0));
    const crowd = sh.p.crowd || 'few';
    const ty = Sets.side(ctx, sh.p.mood, camX, t, { crowd, board: sh.day && h(sh.idx, 7) < 0.4 ? { x: 1300, text: 'DAY ' + sh.day } : null });
    if (has(sh, 'speed') || pace === 'sprint') speedLines(ctx, t, 8);
    const rs = runnersOf(sh), pass = passing(sh);
    // раскладка: ведущий ближе к камере; пачка — в глубине
    const items = [];
    rs.forEach((r, i) => {
      let x = 820, y = ty + 260, s = 0.95, dz = 0, pc = pace;
      if (r.pack !== undefined) { x = 300 + r.pack * 190 + Math.sin(T * 1.1 + r.pack) * 30; y = ty + 120 + (r.pack % 3) * 30; s = 0.55; dz = -1; }
      else if (r.sprinter !== undefined) { x = 600 + r.sprinter * 260; y = ty + 150 + r.sprinter * 20; s = 0.7; dz = -1; pc = 'sprint';
        const first = (sh.p.who || '').startsWith('sprinters'); x += (first ? 1 : -1) * (u - 0.5) * 1400 + (first ? 0 : 300); }
      else if (i > 0) { // спутник
        x = 1120; y = ty + 170; s = 0.8; dz = -1;
        if (r.id === 'coachbike') { x = 1200; y = ty + 175; }
        if (pass) x = 1120 - (u - 0.3) * 1100;
        if (['grandma', 'suit', 'firefighter', 'stroller'].includes(r.id)) { x = 450; y = ty + 175; }
      } else if (pass && rs.length > 1) x = 600 + u * 700;
      if (pace === 'fall' && i === 0) pc = 'fall';
      items.push({ r, x: x + Math.sin(T * 1.3 + i) * 20, y, s, dz, pc });
    });
    items.sort((a, b) => a.y - b.y);
    for (const it of items) {
      const r = it.r, pc = it.pc === 'fall' ? 'run' : it.pc, Ph = PACE[pc] || P;
      let rot = 0, yy = it.y, pose = r.bike ? 'sit' : pc === 'limp' ? 'limp' : pc;
      if (it.pc === 'fall') { const k = ease.outCubic(clamp(u * 2.2)); rot = k * 1.35; yy = it.y - Math.sin(k * Math.PI) * 40; pose = k > 0.6 ? 'shock' : 'run'; }
      if (r.bike) { bike(ctx, it.x, yy, it.s * 0.95, T, 1); }
      const isPip = r.id === 'pip';
      Ch.toon(ctx, { x: it.x, y: r.bike ? yy - 190 * it.s : yy, s: it.s, dir: 1, pose: r.bike ? 'sit' : pose, phase: T * Ph.hz * TAU + h(r.id) * 6, style: r.style,
        expr: isPip ? sh.p.expr || (pc === 'walk' || pc === 'limp' ? 'tired' : 'determined') : r.id === 'blaze' ? (it.pc === 'fall' ? 'shock' : 'smirk') : h(r.id, 3) < 0.5 ? 'smile' : 'effort',
        t, blink: blinkOf(t, r.id), sweat: isPip && (has(sh, 'sweat') || sh.p.mood === 'heat') ? 1 : 0, rot, f: 0.4, tears: isPip && has(sh, 'tears') });
      if (r.id === 'coachbike' && has(sh, 'ice')) iceTowel(ctx, it.x + 100 * it.s, yy - 420 * it.s, t);
      if (isPip && has(sh, 'salt')) salt(ctx, it.x + 10, it.y - 330 * it.s, it.s);
      if (r.id === 'leo' && /umbrella/i.test(sh.text || '')) umbrella(ctx, it.x, it.y - 520 * it.s, it.s);
    }
    if (rs.find((r) => r.id === 'leo') && /umbrella/i.test(sh.text || '')) {}
    ctx.restore();
  }
  function speedLines(ctx, t, n = 7, dir = 1) {
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) { const y = 340 + h(i, 11) * 600, L = 120 + h(i, 12) * 220, x = ((h(i, 13) * 2400 - t * 2600 * dir) % 2400 + 2400) % 2400 - 300; ctx.lineWidth = 5 + h(i, 14) * 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + L, y); ctx.stroke(); }
    ctx.restore();
  }
  function radialSpeed(ctx, t, cx, cy) {
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const a = h(i, 15) * TAU, r0 = 300 + ((h(i, 16) * 900 + t * 1800) % 900), L = 80 + h(i, 17) * 160; ctx.lineWidth = 4 + h(i, 18) * 5; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * (r0 + L), cy + Math.sin(a) * (r0 + L)); ctx.stroke(); }
    ctx.restore();
  }
  function iceTowel(ctx, x, y, t) { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 6) * 0.1); Sets.box(ctx, -60, -20, 140, 60, '#bfe9ff', 14, 5); ctx.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) ctx.fillRect(-40 + i * 32, -10, 16, 16); ctx.restore(); }
  function salt(ctx, x, y, s) { ctx.fillStyle = '#ffffff'; for (let i = 0; i < 26; i++) { const a = h(i, 141) * TAU, r = h(i, 142) * 60 * s; ctx.fillRect(x + Math.cos(a) * r, y + Math.sin(a) * r * 1.5, 6 * s + 2, 6 * s + 2); } }
  function umbrella(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.arc(0, 0, 260, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke(); ctx.fillStyle = '#e23b3b'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 260, Math.PI + k * 1.05, Math.PI + k * 1.05 + 0.5); ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 300); ctx.stroke(); ctx.restore(); }

  // ---------- RUN: спереди / сзади (перспектива) ----------
  function runPersp(ctx, t, sh, view) {
    const T = tl(t, sh), u = (t - sh.t0) / Math.max(0.01, sh.t1 - sh.t0);
    const pace = sh.p.pace || 'run', P = PACE[pace] || PACE.run;
    const orbit = sh.p.cam === 'orbit';
    ctx.save();
    const z = 1 + 0.08 * u; ctx.translate(W / 2, H * 0.7); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.7);
    const vx = orbit ? Math.sin((u - 0.5) * 2.4) * 700 : (view === 'front' ? -120 : 140);
    Sets.persp(ctx, sh.p.mood, T, { vx, dir: view === 'back' ? 1 : -1, speed: P.cam / 90, crowd: sh.p.crowd || 'few', cheer: sh.p.crowd === 'full' });
    const rs = runnersOf(sh), pass = passing(sh);
    const items = rs.map((r, i) => {
      let x = W / 2 + (orbit ? -vx * 0.15 : 0), y = H + 40, s = 1.05;
      if (r.pack !== undefined) { x = 400 + (r.pack % 5) * 280; y = 640 + Math.floor(r.pack / 5) * 60; s = 0.38 + Math.floor(r.pack / 5) * 0.06; }
      else if (r.sprinter !== undefined) { x = 700 + r.sprinter * 260; y = 700; s = 0.45; }
      else if (i > 0) { x = W / 2 + (i % 2 ? 420 : -420); y = 860; s = 0.7; if (pass && view === 'back') { y = 860 - u * 260; s = 0.7 - u * 0.35; } }
      else if (pass && view === 'front' && rs.length === 1) { y = H + 40 - u * 40; }
      return { r, x, y, s, i };
    }).sort((a, b) => a.y - b.y);
    for (const it of items) {
      const r = it.r, isPip = r.id === 'pip', pc = r.sprinter !== undefined ? 'sprint' : pace === 'fall' ? 'run' : pace;
      if (r.bike) continue;
      Ch.toon(ctx, { x: it.x, y: it.y, s: it.s, view, pose: pc, phase: T * (PACE[pc] || P).hz * TAU + h(r.id) * 6, style: r.style,
        expr: isPip ? sh.p.expr || 'determined' : r.id === 'blaze' ? (pace === 'sprint' ? 'effort' : 'smirk') : 'smile', t, blink: blinkOf(t, r.id),
        sweat: isPip && (has(sh, 'sweat') || sh.p.mood === 'heat') ? 1 : 0, f: orbit ? -Math.sin((u - 0.5) * 2.4) * 0.5 : 0 });
    }
    if (has(sh, 'speed') || pace === 'sprint') radialSpeed(ctx, t, W / 2 + vx, 420);
    ctx.restore();
  }

  // ---------- RUN: сверху ----------
  function runTop(ctx, t, sh) {
    const T = tl(t, sh), u = (t - sh.t0) / Math.max(0.01, sh.t1 - sh.t0);
    const pace = sh.p.pace || 'run', P = PACE[pace] || PACE.run;
    const camX = T * P.cam * 1.3;
    ctx.save();
    const z = 1.15 - 0.12 * u; ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.rotate(0.12 - 0.08 * u); ctx.translate(-W / 2, -H / 2);
    const tr = Sets.top(ctx, sh.p.mood, camX, t, { crowd: sh.p.crowd || 'few', cheer: sh.p.crowd === 'full' });
    const rs = runnersOf(sh), pass = passing(sh);
    rs.forEach((r, i) => {
      let x = 900, y = 540, s = 0.9;
      if (r.pack !== undefined) { x = 250 + (r.pack % 5) * 190 + h(r.pack, 2) * 60; y = 340 + Math.floor(r.pack / 5) * 360 + h(r.pack, 3) * 80; s = 0.7; }
      else if (r.sprinter !== undefined) { x = 500 + r.sprinter * 300 + u * 500; y = 380 + r.sprinter * 140; s = 0.75; }
      else if (i > 0) { x = 1180 - (pass ? u * 600 : 0); y = 420; s = 0.85; }
      Ch.toon(ctx, { x, y, s, view: 'top', pose: 'run', phase: T * P.hz * TAU + h(r.id) * 6, style: r.style, t, shadow: false });
    });
    ctx.restore();
  }

  // ---------- RUN: общий план стадиона ----------
  function runWide(ctx, t, sh) {
    const T = tl(t, sh), u = (t - sh.t0) / Math.max(0.01, sh.t1 - sh.t0);
    const pace = sh.p.pace || 'run', P = PACE[pace] || PACE.run;
    ctx.save();
    const z = 1.06 + 0.1 * u, px = (u - 0.5) * 120; ctx.translate(W / 2 + px, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    const at = Sets.bowl(ctx, sh.p.mood, t, { crowd: sh.p.crowd || 'few', cheer: sh.p.crowd === 'full' });
    const rs = runnersOf(sh);
    const base = Math.PI * 0.5 + 0.35 - T * P.cam * 0.00028;
    rs.forEach((r, i) => {
      const a = base + (r.pack !== undefined ? 0.05 + r.pack * 0.025 : r.sprinter !== undefined ? -0.1 - r.sprinter * 0.04 : i * 0.04);
      const lane = r.pack !== undefined ? 1 + (r.pack % 3) : i % 2 ? 3 : 2;
      const [x, y] = at(a, lane), dir = Math.sin(a) > 0 ? -1 : 1;
      Ch.toon(ctx, { x, y, s: 0.16, dir, pose: pace === 'fall' ? 'run' : pace, phase: T * P.hz * TAU + i, style: r.style, t, shadow: false });
    });
    ctx.restore();
  }

  // ---------- RUN: лицо крупно ----------
  function runFace(ctx, t, sh) {
    const T = tl(t, sh), u = (t - sh.t0) / Math.max(0.01, sh.t1 - sh.t0);
    const pace = sh.p.pace || 'run', P = PACE[pace] || PACE.run;
    const who = (sh.p.who || 'pip').split(',')[0], r = RUNNER[who] || RUNNER.pip;
    blurred(ctx, 4, (b) => { b.translate(W / 2, H / 2); b.scale(1.6, 1.6); b.translate(-W / 2, -H / 2 + 120); Sets.side(b, sh.p.mood, T * P.cam * 1.4, t, { crowd: sh.p.crowd || 'half' }); });
    speedLines(ctx, t, 6);
    const style = Ch.TOON[r.style], B = Ch.TOON_BODY[style.body];
    const s = (who === 'pip' ? 2.2 : 3.1) * (1 + 0.08 * u);
    const bob = Math.abs(Math.sin(T * P.hz * Math.PI)) * 18;
    const headY = -(B.TH + B.SH + B.torso + B.R * 0.9) * s;
    ctx.save(); shake(ctx, t, 3);
    Ch.toon(ctx, { x: W * 0.5 - 60, y: H * 0.47 - headY + bob, s, dir: who === 'blaze' ? -1 : 1, pose: pace === 'walk' ? 'walk' : 'run', phase: T * P.hz * TAU, style: r.style,
      expr: sh.p.expr || 'determined', t, blink: blinkOf(t, who), f: 0.62, sweat: has(sh, 'sweat') || sh.p.mood === 'heat' ? 1 : 0, tears: has(sh, 'tears'), shadow: false });
    ctx.restore();
    if (has(sh, 'breath')) breath(ctx, t, W * 0.5 + 200, H * 0.55);
  }
  function breath(ctx, t, x, y) { ctx.fillStyle = 'rgba(255,255,255,0.6)'; for (let i = 0; i < 4; i++) { const k = ((t * 1.2 + i * 0.25) % 1); ctx.globalAlpha = 0.7 * (1 - k); ctx.beginPath(); ctx.arc(x + k * 220, y - k * 40, 30 + k * 70, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; }

  // ---------- RUN: ноги крупно ----------
  function runFeet(ctx, t, sh) {
    const T = tl(t, sh), u = (t - sh.t0) / Math.max(0.01, sh.t1 - sh.t0);
    const pace = sh.p.pace || 'run', P = PACE[pace] || PACE.run;
    const who = (sh.p.who || 'pip').split(',')[0], r = RUNNER[who] || RUNNER.pip;
    const camX = T * P.cam * 2.4;
    ctx.save();
    blurred(ctx, 4, (b) => { b.translate(0, -560); Sets.side(b, sh.p.mood, camX, t, { crowd: sh.p.crowd || 'few' }); });
    ctx.restore();
    const m = Sets.MOOD[sh.p.mood] || Sets.MOOD.day;
    // крупная фактура дорожки у камеры
    ctx.fillStyle = m.snow ? 'rgba(255,255,255,0.8)' : 'rgba(60,10,10,0.25)';
    for (let i = 0; i < 70; i++) { const y = 860 + h(i, 151) * 260, x = ((h(i, 152) * 2600 - camX * 1.6) % 2600 + 2600) % 2600 - 300; ctx.fillRect(x, y, m.snow ? 90 : 50, m.snow ? 16 : 8); }
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-10, 1040, W + 20, 16);
    const fall = pace === 'fall';
    const s = 2.6;
    const ph = T * P.hz * TAU;
    ctx.save(); if (fall) { ctx.translate(W / 2, 1000); ctx.rotate(ease.outCubic(clamp(u * 1.5)) * 0.6); ctx.translate(-W / 2, -1000); }
    Ch.toon(ctx, { x: W * 0.48, y: 1020, s, dir: 1, pose: pace === 'fall' ? 'run' : pace, phase: ph, style: r.style, t, shadow: true });
    ctx.restore();
    // пыль/брызги при касании
    const c = Math.cos(ph);
    if (Math.abs(c) > 0.9) { const k = (Math.abs(c) - 0.9) * 10; ctx.fillStyle = m.wet || m.snow ? 'rgba(220,235,255,0.35)' : 'rgba(255,235,210,0.3)'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(W * 0.48 + (c > 0 ? 140 : -40) + (i - 2) * 70 * k, 1010 - h(i, Math.floor(T * 3)) * 40 * k, 40 + 30 * k, 16 + 10 * k, 0, 0, TAU); ctx.fill(); } }
    if (has(sh, 'speed')) speedLines(ctx, t, 6);
  }

  function run(ctx, t, sh) {
    const cam = sh.p.cam || 'side';
    if (cam === 'front') runPersp(ctx, t, sh, 'front');
    else if (cam === 'rear') runPersp(ctx, t, sh, 'back');
    else if (cam === 'orbit') runPersp(ctx, t, sh, 'front');
    else if (cam === 'top') runTop(ctx, t, sh);
    else if (cam === 'wide') runWide(ctx, t, sh);
    else if (cam === 'face') runFace(ctx, t, sh);
    else if (cam === 'feet') runFeet(ctx, t, sh);
    else runSide(ctx, t, sh, { low: cam === 'low' });
  }

  // ================= STAND: сцены-диалоги =================
  const KIDS = [0, 1, 2, 3, 4, 5].map((k) => Ch.toonRandom(500 + k, 'kid'));
  const FANS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((k) => Ch.toonRandom(700 + k, k % 4 === 0 ? 'kid' : k % 5 === 0 ? 'old' : 'adult'));
  function castOf(sh) {
    return (sh.p.cast || '').split(',').filter(Boolean).map((c) => { const [name, pose, expr] = c.split(':'); return { name, pose: pose || 'stand', expr: expr || 'neutral' }; });
  }
  function layout(cast) {
    const solo = cast.filter((c) => !['kids', 'fans', 'bus', 'shoes'].includes(c.name));
    const n = solo.length, xs = n === 1 ? [960] : n === 2 ? [700, 1220] : [520, 960, 1400];
    solo.forEach((c, i) => { c.x = xs[i] ?? 960; c.dir = n === 1 ? 1 : i === 0 ? 1 : -1; });
    return solo;
  }
  function headOf(c, s) { // экранная высота головы над ступнями
    const st = Ch.TOON[c.name] || Ch.TOON.pip, B = Ch.TOON_BODY[st.body];
    if (c.pose === 'sit') return (B.SH + B.torso + B.R) * s;
    if (c.pose === 'bent') return (B.TH + B.SH) * s;
    return (B.TH + B.SH + B.torso + B.R) * s;
  }
  function drawCast(ctx, t, sh, cast, FY, sc, set) {
    const T = tl(t, sh);
    for (const c of cast) {
      if (c.name === 'kids' || c.name === 'fans') continue;
      if (c.name === 'bus') continue;
      if (c.name === 'shoes') { shoes(ctx, 960, FY, 1.6); continue; }
      const style = Ch.TOON[c.name] ? c.name : 'pip';
      let pose = c.pose, y = FY + (set === 'bleachers' ? -60 : 0), extra = {};
      if (pose === 'lie') { lie(ctx, t, sh, c); continue; }
      if (pose === 'bike') { bike(ctx, c.x + 60, y, 0.5, 0, 1); pose = 'stand'; }
      if (pose === 'run') { c.x = 500 + (t - sh.t0) * 260; }
      if (pose === 'treadmill') { treadmill(ctx, c.x, y, sc, T); y -= 40 * sc; }
      if (set === 'stairs' && pose === 'backwards') { const k = ((T * 0.25) % 1); c.x = 600 + k * 500; y = 160 + 90 * ((c.x - 300) / 150) + 10; }
      const talk = talkOf(t, sh, c.name === 'pip' ? 'pip' : c.name);
      Ch.toon(ctx, { x: c.x, y, s: sc, dir: c.dir, pose: pose === 'stand' ? (talk ? 'talk' : 'stand') : pose, phase: T * (pose === 'run' ? 2.4 : pose === 'treadmill' ? 2.2 : 1) * TAU, style, expr: c.expr,
        t, blink: blinkOf(t, c.name), talk, f: 0.38, tears: c.expr === 'tears', sweat: c.expr === 'exhausted' ? 1 : 0, breath: 0.5 + 0.5 * Math.sin(t * 5.5), signText: 'GO PIP', look: c.dir > 0 ? 0.6 : -0.6, ...extra });
    }
  }
  function crowdGroup(ctx, t, list, FY, kind, pose, s0, avoid) {
    const n = list.length;
    for (let i = 0; i < n; i++) {
      const row = i % 2, s = s0 * (row ? 1.05 : 0.9); let x = 180 + (i / n) * 1600 + row * 60, y = FY - 30 + row * 60;
      if (avoid && avoid.some((ax) => Math.abs(ax - x) < 200)) continue;
      const p = pose === 'laugh' ? 'laugh' : pose === 'cheer' ? (i % 3 === 0 ? 'sign' : 'cheer') : pose === 'shock' ? 'shock' : 'stand';
      Ch.toon(ctx, { x, y, s, dir: x < 960 ? 1 : -1, view: pose === 'cheer' || pose === 'shock' ? 'front' : 'side', pose: p, expr: pose === 'laugh' ? 'laugh' : pose === 'shock' ? 'shock' : pose === 'cheer' ? (h(i, 9) < 0.3 ? 'tears' : 'joy') : 'neutral', style: list[i], t: t + i * 0.3, blink: blinkOf(t, kind + i), f: 0.3, signText: ['GO PIP', '365!', 'PIP!', 'WOW'][i % 4] });
    }
  }
  function shoes(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (const dx of [-70, 50]) { Sets.box(ctx, dx - 60, -60, 130, 60, '#f2b630', 26, 6); Sets.box(ctx, dx - 64, -14, 140, 18, '#ffffff', 8, 5); ctx.strokeStyle = INK; ctx.lineWidth = 4; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(dx - 10 + k * 16, -56); ctx.lineTo(dx + 4 + k * 16, -40); ctx.stroke(); } ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(dx - 40, -30, 50, 8); } ctx.restore(); }
  function treadmill(ctx, x, y, s, T) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); Sets.box(ctx, -260, -60, 520, 60, '#2a2f45', 20, 6); ctx.fillStyle = '#4a4f65'; for (let k = 0; k < 8; k++) ctx.fillRect(-240 + (((k * 70 - T * 400) % 560) + 560) % 560 - 40, -52, 30, 8); ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(220, -50); ctx.lineTo(260, -500); ctx.stroke(); Sets.box(ctx, 180, -560, 160, 80, '#20232f', 12, 6); ctx.fillStyle = '#5ef08a'; ctx.fillRect(196, -545, 128, 50); ctx.restore(); }
  function lie(ctx, t, sh, c) { // в кровати: тело под одеялом, голова на подушке
    const T = tl(t, sh), s = 0.8;
    Sets.box(ctx, 400, 590, 280, 130, '#ffffff', 40);
    ctx.save(); ctx.translate(560 + 506 * s, 640 + Math.sin(T * 1.2) * 4); ctx.rotate(-Math.PI / 2);
    Ch.toon(ctx, { x: 0, y: 0, s, view: 'front', pose: 'stand', style: 'pip', expr: c.expr, t, blink: c.expr === 'neutral' ? blinkOf(t, 'lie') : 0, shadow: false, sweat: has(sh, 'sweat') ? 1 : 0 });
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(700, 560); ctx.quadraticCurveTo(1100, 500 + Math.sin(T * 1.5) * 8, 1520, 580); ctx.lineTo(1540, 880); ctx.lineTo(680, 880); ctx.closePath(); ctx.fillStyle = '#5b7bd6'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
    ctx.fillStyle = '#7f9be6'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(800 + i * 160, 700, 30, 0, TAU); ctx.fill(); }
    if (c.expr === 'surprised') G.text(ctx, '!', 560, 330, { size: 160, align: 'center', baseline: 'middle', color: '#ffd23f', stroke: INK, strokeW: 12, weight: 900, fam: 'Arial Black, Arial', boil: 0 });
  }
  function busDraw(ctx, t, sh, FY) {
    const k = clamp((t - sh.t0) / Math.max(0.5, sh.t1 - sh.t0));
    const x = 700 + ease.inQuad(k) * 1800;
    ctx.save(); ctx.translate(x, FY + 60);
    Sets.box(ctx, -420, -380, 840, 330, '#f2b630', 40, 7); Sets.box(ctx, -420, -130, 840, 40, '#e35d5b', 6, 5);
    for (let i = 0; i < 5; i++) Sets.box(ctx, -380 + i * 150, -330, 120, 130, '#bfe6ff', 12, 5);
    for (const wx of [-260, 260]) { ctx.beginPath(); ctx.arc(wx, -40, 62, 0, TAU); ctx.fillStyle = '#2a2a35'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); ctx.beginPath(); ctx.arc(wx, -40, 26, 0, TAU); ctx.fillStyle = '#c9c9cf'; ctx.fill(); }
    ctx.fillStyle = 'rgba(120,120,130,0.5)'; for (let i = 0; i < 4; i++) { const kk = ((t * 2 + i * 0.25) % 1); ctx.globalAlpha = 0.6 * (1 - kk); ctx.beginPath(); ctx.arc(-460 - kk * 200, -60 - kk * 40, 24 + kk * 50, 0, TAU); ctx.fill(); }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function stand(ctx, t, sh) {
    const u = (t - sh.t0) / Math.max(0.01, sh.t1 - sh.t0);
    const set = sh.p.set || 'track', cast = castOf(sh), solo = layout(cast);
    const camS = sh.p.cam || 'wide';
    const kids = cast.find((c) => c.name === 'kids'), fans = cast.find((c) => c.name === 'fans'), bus = cast.find((c) => c.name === 'bus');
    const sc = set === 'bleachers' ? 0.62 : 0.72;
    // камера
    let zx = 960, zy = 540, z = 1, rot = 0;
    const named = (n) => solo.find((c) => c.name === n) || solo[0];
    const sway = (h(sh.idx, sh.line, 3) - 0.5) * 2;
    if (camS === 'wide') { z = 1.0 + 0.06 * u; zx = 960 + sway * 40 * u; }
    else if (camS === 'mid') { const cx = solo.length ? solo.reduce((a, c) => a + c.x, 0) / solo.length : 960; z = 1.45 + 0.08 * u; zx = cx + sway * 30; zy = Sets.FY - 330; }
    else if (camS.startsWith('close:') || camS.startsWith('ots:')) {
      const c = named(camS.split(':')[1]); if (c) { const hy = headOf(c, sc); z = camS.startsWith('ots') ? 2.1 : 2.6 + 0.12 * u; zx = c.x + (c.dir > 0 ? 70 : -70) * (camS.startsWith('ots') ? -2 : 0.3); zy = Sets.FY - hy + 40; }
    } else if (camS === 'top') { z = 1.25; zy = 640; zx = 960; }
    else if (camS === 'low') { z = 1.5; zy = Sets.FY - 380; rot = -0.06; }
    if (has(sh, 'slow')) z *= 1 + 0.06 * u;
    const close = camS.startsWith('close') || camS.startsWith('ots');
    const world = (c2, bgOnly) => {
      c2.translate(W / 2, H / 2); c2.rotate(rot); c2.scale(z, z); c2.translate(-zx, -zy);
      const FY = Sets.room(c2, set, sh.p.mood, t, { crowd: fans ? 'full' : undefined });
      return FY;
    };
    let FY = Sets.FY;
    if (close) blurred(ctx, 4, (b) => { FY = world(b, true); });
    ctx.save();
    if (close) { ctx.translate(W / 2, H / 2); ctx.rotate(rot); ctx.scale(z, z); ctx.translate(-zx, -zy); }
    else FY = world(ctx);
    const gy = (set === 'track' || set === 'stadium') ? FY + 220 : FY;
    if (bus) busDraw(ctx, t, sh, gy);
    if (kids) crowdGroup(ctx, t, KIDS.slice(0, 6), gy - (solo.length ? 60 : 0), 'kids', kids.pose, solo.length ? 0.5 : 0.62, solo.map((c) => c.x));
    if (fans) crowdGroup(ctx, t, FANS, gy, 'fans', fans.pose, 0.55);
    drawCast(ctx, t, sh, solo.concat(cast.filter((c) => c.name === 'shoes')), gy, sc, set);
    ctx.restore();
    // over-the-shoulder: спина второго персонажа на переднем плане
    if (camS.startsWith('ots:') && solo.length > 1) {
      const target = named(camS.split(':')[1]), other = solo.find((c) => c !== target);
      const st = Ch.TOON[other.name] ? other.name : 'pip';
      ctx.save(); ctx.globalAlpha = 0.97;
      Ch.toon(ctx, { x: target.x < other.x ? W - 280 : 280, y: H + 1250, s: 2.6, view: 'back', pose: 'stand', style: st, t, shadow: false });
      ctx.restore();
    }
  }

  // ================= STAT: большие цифры =================
  function statBg(ctx, t, mood) {
    const pal = { sunset: ['#ff7a45', '#ffb24a'], dawn: ['#7d6be0', '#ff9ec0'], night: ['#1a2370', '#4a3aa8'], day: ['#2f8cff', '#5fd0ff'], overcast: ['#4a5a8a', '#7a8ab8'], rain: ['#3a4a7a', '#5a6aa0'], heat: ['#ff6a2a', '#ffc03a'], snow: ['#5a7ac0', '#a8c4f0'] }[mood] || ['#2f8cff', '#5fd0ff'];
    const g = ctx.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 1200); g.addColorStop(0, pal[1]); g.addColorStop(1, pal[0]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = '#ffffff'; ctx.translate(W / 2, H / 2); ctx.rotate(t * 0.15);
    for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1400, -110); ctx.lineTo(1400, 110); ctx.closePath(); if (i % 2) ctx.fill(); }
    ctx.restore();
  }
  function countText(str, k) { // «15,360 KM» → счётчик до числа, «6:40:00» — без счёта
    const m = /^([\d,]+(?:\.\d+)?)(\+?)(.*)$/.exec(str);
    if (!m || /:/.test(str)) return str;
    const num = parseFloat(m[1].replace(/,/g, '')), dec = (m[1].split('.')[1] || '').length;
    const v = num * ease.outCubic(k);
    let s = dec ? v.toFixed(dec) : Math.round(v).toString();
    if (m[1].includes(',')) s = Math.round(v).toLocaleString('en-US');
    return s + m[2] + m[3];
  }
  function stat(ctx, t, sh) {
    const u = (t - sh.t0) / Math.max(0.01, sh.t1 - sh.t0);
    statBg(ctx, t, sh.p.mood);
    const big = sh.p.big || '', sub = sh.p.sub || '';
    const k = clamp((t - sh.t0 - 0.1) / Math.min(1.1, (sh.t1 - sh.t0) * 0.6));
    const pop = UI.pop(t, sh.t0 + 0.05, 0.35, 2.4);
    ctx.save(); ctx.translate(W / 2, H * 0.44); ctx.scale(pop * (1 + 0.04 * u), pop * (1 + 0.04 * u)); ctx.rotate(-0.03);
    const size = big.length > 12 ? 150 : big.length > 8 ? 190 : 240;
    G.text(ctx, countText(big, k), 0, 0, { size, align: 'center', baseline: 'middle', color: '#ffd23f', stroke: INK, strokeW: 22, weight: 900, fam: 'Arial Black, Arial', boil: 0 });
    ctx.restore();
    const p2 = UI.pop(t, sh.t0 + 0.35, 0.3, 2);
    if (sub && p2 > 0) { ctx.save(); ctx.translate(W / 2, H * 0.7); ctx.scale(p2, p2); const w = sub.length * 44 + 80; Sets.box(ctx, -w / 2, -60, w, 120, '#ffffff', 26, 8); G.text(ctx, sub, 0, 4, { size: 70, align: 'center', baseline: 'middle', color: INK, weight: 900, fam: 'Arial Black, Arial', boil: 0 }); ctx.restore(); }
    // маленький бегущий Пип по низу — движение в кадре
    const x = -200 + ((t - sh.t0) * 700) % (W + 400);
    Ch.toon(ctx, { x, y: H - 30, s: 0.3, dir: 1, pose: 'run', phase: t * 2.4 * TAU, style: 'pip', expr: 'determined', t, shadow: false });
  }

  // ================= PHONE =================
  function phone(ctx, t, sh) {
    const u = (t - sh.t0) / Math.max(0.01, sh.t1 - sh.t0), kind = sh.p.kind || 'views';
    statBg(ctx, t, kind === 'live' ? 'overcast' : 'night');
    const pw = 560, ph = 1000, x = W / 2 - pw / 2 + Math.sin(t * 1.3) * 10, y = 60 + (1 - UI.pop(t, sh.t0, 0.4, 1.6)) * 600 + Math.sin(t * 1.7) * 8;
    ctx.save(); ctx.translate(x + pw / 2, y + ph / 2); ctx.rotate(-0.04 + Math.sin(t) * 0.01); ctx.translate(-pw / 2, -ph / 2);
    Sets.box(ctx, -20, -20, pw + 40, ph + 40, '#20232f', 60, 8);
    ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, pw, ph, 44); ctx.clip();
    if (kind === 'record' || kind === 'live') {
      // видео: Пип у финиша / плачет
      const m = Sets.MOOD[kind === 'live' ? 'overcast' : 'day'];
      ctx.fillStyle = m.sky[1]; ctx.fillRect(0, 0, pw, ph); ctx.fillStyle = m.track[0]; ctx.fillRect(0, ph * 0.62, pw, ph);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, ph * 0.7); ctx.lineTo(pw, ph * 0.7); ctx.stroke();
      Ch.toon(ctx, { x: pw / 2, y: ph * 0.8, s: 0.55, dir: -1, pose: kind === 'live' ? 'sit' : 'bent', style: 'pip', expr: kind === 'live' ? 'tears' : 'exhausted', t, f: 0.5, sweat: 1, tears: kind === 'live' });
      if (kind === 'record') { ctx.fillStyle = '#ff3b3b'; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 6); ctx.beginPath(); ctx.arc(60, 70, 18, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; G.text(ctx, 'REC', 90, 72, { size: 40, baseline: 'middle', color: '#fff', stroke: INK, strokeW: 6, weight: 900, fam: 'Arial Black, Arial', boil: 0 });
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; [[40, 140], [pw - 40, 140], [40, ph - 60], [pw - 40, ph - 60]].forEach(([cx, cy], i) => { const sx = i % 2 ? -1 : 1, sy = i > 1 ? -1 : 1; ctx.beginPath(); ctx.moveTo(cx, cy + sy * 60); ctx.lineTo(cx, cy); ctx.lineTo(cx + sx * 60, cy); ctx.stroke(); }); }
      if (kind === 'live') {
        Sets.box(ctx, 30, 40, 130, 60, '#ff3b3b', 12, 0); G.text(ctx, 'LIVE', 95, 72, { size: 38, align: 'center', baseline: 'middle', color: '#fff', weight: 900, fam: 'Arial Black, Arial', boil: 0 });
        G.text(ctx, '👁 ' + Math.round(1200 + u * 8000).toLocaleString('en-US'), 190, 72, { size: 34, baseline: 'middle', color: '#fff', stroke: INK, strokeW: 6, weight: 900, fam: 'Arial', boil: 0 });
        const msgs = ['LOL 😂', 'chicken suit!! 🐔', 'he is crying', 'day 7 lmao', 'GO PIP', 'quit already', '🐔🐔🐔', 'he wont make it'];
        for (let i = 0; i < 5; i++) { const idx = Math.floor((t - sh.t0) * 2.5) + i; const yy = ph - 120 - i * 70; Sets.box(ctx, 24, yy - 30, 380, 58, 'rgba(0,0,0,0.45)', 18, 0); G.text(ctx, msgs[idx % msgs.length], 44, yy, { size: 32, baseline: 'middle', color: '#fff', weight: 700, fam: 'Arial', boil: 0 }); }
      }
    } else { // views: ролик + взлетающий счётчик
      ctx.fillStyle = '#f4f4f8'; ctx.fillRect(0, 0, pw, ph);
      ctx.fillStyle = Sets.MOOD.day.sky[1]; ctx.fillRect(0, 0, pw, 330); ctx.fillStyle = Sets.MOOD.day.track[0]; ctx.fillRect(0, 240, pw, 90);
      Ch.toon(ctx, { x: pw / 2, y: 320, s: 0.32, dir: 1, pose: 'limp', phase: t * 5, style: 'pip', expr: 'exhausted', t, sweat: 1 });
      ctx.fillStyle = '#ff3b3b'; ctx.fillRect(0, 326, pw * ((t - sh.t0) * 0.3 % 1), 8);
      G.text(ctx, 'He said EVERY DAY 😂', 30, 390, { size: 36, baseline: 'middle', color: INK, weight: 900, fam: 'Arial', boil: 0 });
      const n = Math.round(Math.pow(clamp(u * 1.15), 2.2) * 2000000);
      G.text(ctx, n.toLocaleString('en-US') + ' views', 30, 450, { size: 40, baseline: 'middle', color: '#555', weight: 700, fam: 'Arial', boil: 0 });
      for (let i = 0; i < 4; i++) { Sets.box(ctx, 30, 520 + i * 110, 90, 90, ['#f2b630', '#3fa89b', '#e35d5b', '#5b7bd6'][i], 45, 0); Sets.box(ctx, 140, 535 + i * 110, 300 + h(i, 7) * 80, 22, '#d8d8e0', 8, 0); Sets.box(ctx, 140, 575 + i * 110, 200, 18, '#e8e8ee', 8, 0); }
    }
    ctx.restore(); ctx.restore();
    // летящие сердечки/эмодзи
    for (let i = 0; i < 14; i++) { const k = ((t - sh.t0) * 0.7 + h(i, 161)) % 1; const xx = W / 2 + 330 + h(i, 162) * 300 + Math.sin(t * 3 + i) * 30, yy = H - k * 1100; ctx.globalAlpha = 1 - k; G.text(ctx, kind === 'live' ? ['😂', '🐔', '💬'][i % 3] : ['❤️', '🔥', '😂'][i % 3], xx, yy, { size: 70, align: 'center', baseline: 'middle', boil: 0 }); }
    ctx.globalAlpha = 1;
    if (kind === 'views') { const n = Math.round(Math.pow(clamp(u * 1.15), 2.2) * 2000000); const p = UI.pop(t, sh.t0 + 0.4, 0.3, 2.2); ctx.save(); ctx.translate(430, 300); ctx.scale(p, p); ctx.rotate(-0.08); G.text(ctx, n.toLocaleString('en-US'), 0, 0, { size: 120, align: 'center', baseline: 'middle', color: '#ffd23f', stroke: INK, strokeW: 18, weight: 900, fam: 'Arial Black, Arial', boil: 0 }); G.text(ctx, 'VIEWS', 0, 100, { size: 64, align: 'center', baseline: 'middle', color: '#fff', stroke: INK, strokeW: 12, weight: 900, fam: 'Arial Black, Arial', boil: 0 }); ctx.restore(); }
  }

  // ================= FX поверх кадра =================
  function fxOver(ctx, t, sh) {
    const f = FX(sh), m = sh.p.mood;
    if (f.includes('rain') || m === 'rain') { ctx.save(); ctx.strokeStyle = 'rgba(220,235,255,0.55)'; ctx.lineWidth = 3; for (let i = 0; i < 140; i++) { const x = (h(i, 171) * 2200 + t * 300) % 2200 - 140, y = ((h(i, 172) * 1200 + t * 1900) % 1200) - 100; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 14, y + 46); ctx.stroke(); } ctx.restore(); }
    if (f.includes('snow') || m === 'snow') { ctx.fillStyle = 'rgba(255,255,255,0.9)'; for (let i = 0; i < 110; i++) { const x = (h(i, 181) * 2100 + Math.sin(t + i) * 40 - t * 60) % 2100, y = ((h(i, 182) * 1200 + t * (90 + h(i, 183) * 80)) % 1200) - 60, r = 3 + h(i, 184) * 6; ctx.beginPath(); ctx.arc((x + 2100) % 2100 - 90, y, r, 0, TAU); ctx.fill(); } }
    if (f.includes('heat') || m === 'heat') { ctx.save(); ctx.globalAlpha = 0.08; ctx.fillStyle = '#ffffff'; for (let i = 0; i < 10; i++) { const y = 300 + i * 70 + Math.sin(t * 4 + i) * 12; ctx.fillRect(0, y, W, 18); } ctx.restore(); }
    if (f.includes('confetti')) { const C = ['#ffd23f', '#e35d5b', '#3fa89b', '#5b7bd6', '#f08bb0', '#ffffff']; for (let i = 0; i < 90; i++) { const x = (h(i, 191) * W + Math.sin(t * 2 + i) * 60), y = ((h(i, 192) * 1300 + (t - sh.t0) * (220 + h(i, 193) * 200)) % 1300) - 120; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 4 + i); ctx.scale(1, Math.cos(t * 6 + i)); ctx.fillStyle = C[i % 6]; ctx.fillRect(-12, -7, 24, 14); ctx.restore(); } }
    if (f.includes('slow')) { const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,5,30,0.45)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); }
  }
  const TEMPL = { run, stand, stat, phone, sci: (ctx, t, sh) => Sci.draw(ctx, t, sh) };
  function drawShot(ctx, t, sh) {
    const tm = sh.p.tmpl || 'run';
    const amp = has(sh, 'shake') ? 12 * (0.4 + 0.6 * Math.exp(-(t - sh.t0) * 2)) : 0;
    ctx.save(); shake(ctx, t, amp);
    if (amp) ctx.scale(1.02, 1.02);
    (TEMPL[tm] || run)(ctx, t, sh);
    ctx.restore();
    if (tm === 'run' || tm === 'stand') { Sets.grade(ctx, sh.p.mood || 'day'); fxOver(ctx, t, sh); }
  }
  globalThis.Story = { drawShot, blurred, speedLines, statBg };
})();
