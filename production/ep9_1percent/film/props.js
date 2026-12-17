// Реквизит. В координатах рига (через pose.prop) — гриф в руках. В мировых — гора, трещины, пыль, обломки, мебель.
(function () {
  const PI = Math.PI, { clamp, hash, ease, lerp } = U;
  const INK = '#14101a';
  const { P } = SetKit;
  const Props = {};

  // гриф между кулаками (единицы рига): plates — число блинов с каждой стороны, bend — прогиб концов
  Props.bar = (o = {}) => (ctx, J) => {
    const { plates = 0, bend = 0, len = 820, shake = 0, floor = false } = o;
    const cx = (J.wristL[0] + J.wristR[0]) / 2, cy = (J.wristL[1] + J.wristR[1]) / 2 + 12 + shake;
    const yAt = (x) => cy + bend * Math.pow(Math.abs(x - cx) / (len / 2), 2) * 40;
    ctx.save();
    if (floor && !plates) for (const s of [-1, 1]) { const x = cx + s * (len / 2 - 70); P.rect(ctx, x - 34, J.ground - 84, 68, 84, '#6b4a30', INK, 4, 4); P.rect(ctx, x - 28, J.ground - 80, 12, 74, 'rgba(255,220,170,0.15)'); }
    ctx.strokeStyle = INK; ctx.lineWidth = 15; ctx.lineCap = 'round';
    ctx.beginPath(); for (let i = 0; i <= 20; i++) { const x = cx - len / 2 + len * i / 20; i ? ctx.lineTo(x, yAt(x)) : ctx.moveTo(x, yAt(x)); } ctx.stroke();
    ctx.strokeStyle = '#b9bec8'; ctx.lineWidth = 9; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 3; ctx.stroke();
    for (const s of [-1, 1]) {
      const x0 = cx + s * (len / 2 - 130);
      for (let k = 0; k < plates; k++) { const x = x0 + s * k * 26, y = yAt(x); P.rect(ctx, x - 12, y - 86 + bend * 3, 24, 172, k % 2 ? '#202228' : '#2a2d35', INK, 4, 6); P.rect(ctx, x - 6, y - 76, 4, 150, 'rgba(255,255,255,0.12)'); }
      const xs = cx + s * (len / 2 - 140), xe = cx + s * len / 2; // втулки
      P.rect(ctx, Math.min(xs, xe), yAt(xs) - 11, Math.abs(xe - xs), 22, '#a3a8b2', INK, 4, 6);
      P.rect(ctx, (s < 0 ? xs - 8 : xs - 4), yAt(xs) - 17, 12, 34, '#8a8f99', INK, 3, 3);
    }
    ctx.restore();
  };
  // деревянные подставки под гриф (гриф «лежит»), в единицах рига от таза до пола g
  Props.blocks = (J, g, len = 820) => (ctx) => {
    const cx = (J.wristL[0] + J.wristR[0]) / 2, cy = (J.wristL[1] + J.wristR[1]) / 2 + 24;
    for (const s of [-1, 1]) P.rect(ctx, cx + s * (len / 2 - 70) - 40, cy, 80, g - cy, '#6b4a30', INK, 4, 4);
  };

  // оторванная гора (мир): вершина со снегом вверху, рваный низ, свет сбоку
  Props.mountain = (ctx, cx, by, w, h, t, o = {}) => {
    const seed = o.seed || 3, light = o.light || 1;
    const top = by - h, N = 18;
    const base = []; // рваный низ
    for (let i = 0; i <= N; i++) { const u = i / N, x = cx - w / 2 + w * u; base.push([x, by + (hash(seed, i) * 60 - 10) * Math.sin(u * PI) + Math.sin(u * PI) * 70]); }
    const left = [cx - w / 2, by - h * 0.18], right = [cx + w / 2, by - h * 0.22];
    const peaks = [[cx - w * 0.36, by - h * 0.45], [cx - w * 0.18, by - h * 0.7], [cx - w * 0.05, top + h * 0.06], [cx + 0.02 * w, top], [cx + w * 0.12, top + h * 0.12], [cx + w * 0.26, by - h * 0.62], [cx + w * 0.4, by - h * 0.4]];
    const body = [left, ...peaks, right, ...base.slice().reverse()];
    // корни/камни внизу — тёмная полоса
    P.poly(ctx, body, '#4d4250', INK, 5);
    ctx.save(); ctx.beginPath(); ctx.moveTo(body[0][0], body[0][1]); body.forEach((p) => ctx.lineTo(p[0], p[1])); ctx.closePath(); ctx.clip();
    // грани: освещённая сторона тёплая
    for (let i = 0; i < peaks.length; i++) {
      const p = peaks[i], q = [p[0] + (i % 2 ? 1 : -1) * w * 0.12, by + 40];
      P.poly(ctx, [p, q, [p[0] + w * 0.16, by + 40]], `rgba(255,170,100,${0.18 * light})`);
      P.poly(ctx, [p, q, [p[0] - w * 0.2, by + 40]], 'rgba(20,10,30,0.25)');
    }
    // снег
    P.poly(ctx, [[cx - w * 0.12, top + h * 0.2], [cx - w * 0.05, top + h * 0.06], [cx + 0.02 * w, top], [cx + w * 0.12, top + h * 0.12], [cx + w * 0.15, top + h * 0.24], [cx + w * 0.06, top + h * 0.18], [cx, top + h * 0.26], [cx - w * 0.06, top + h * 0.17]], '#eef0f6');
    P.poly(ctx, [[cx - w * 0.3, by - h * 0.62], [cx - w * 0.18, by - h * 0.7], [cx - w * 0.1, by - h * 0.6], [cx - w * 0.2, by - h * 0.56]], '#dfe2ec');
    // деревья-точки
    for (let i = 0; i < 60; i++) { const x = cx - w * 0.42 + hash(seed, i, 2) * w * 0.84, y = by - h * 0.32 + hash(seed, i, 3) * h * 0.25; P.poly(ctx, [[x, y - 18], [x - 8, y + 6], [x + 8, y + 6]], '#2a3a30'); }
    // нижний слом: тёмная порода с корнями
    ctx.fillStyle = P.lin(ctx, 0, by - 60, 0, by + 120, [[0, 'rgba(0,0,0,0)'], [0.4, 'rgba(40,24,22,0.85)'], [1, '#22140f']]); ctx.fillRect(cx - w, by - 60, 2 * w, 200);
    ctx.restore();
    // тёплая кромка от солнца
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,190,110,${0.5 * light})`; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(peaks[3][0], peaks[3][1]); for (let i = 4; i < peaks.length; i++) ctx.lineTo(peaks[i][0], peaks[i][1]); ctx.lineTo(right[0], right[1]); ctx.stroke(); ctx.restore();
    // корни
    ctx.strokeStyle = '#2b1a12'; ctx.lineWidth = 5;
    for (let i = 0; i < 14; i++) { const p = base[1 + (i % (N - 1))]; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(p[0] + (hash(i, 5) - 0.5) * 60, p[1] + 40, p[0] + (hash(i, 6) - 0.5) * 90, p[1] + 60 + hash(i, 7) * 50 + Math.sin(t * 2 + i) * 4); ctx.stroke(); }
    return base;
  };
  // падающие камни из-под горы
  Props.debris = (ctx, x0, x1, y0, tl, seed = 1, n = 26, fall = 900) => {
    for (let i = 0; i < n; i++) {
      const per = 1.4 + hash(seed, i) * 1.2, ph = ((tl + hash(seed, i, 2) * per) % per), x = lerp(x0, x1, hash(seed, i, 3)), y = y0 + 0.5 * fall * ph * ph;
      const r = 4 + hash(seed, i, 4) * 16;
      ctx.save(); ctx.translate(x, y); ctx.rotate(ph * 4 + i);
      P.poly(ctx, [[-r, -r * 0.6], [r * 0.4, -r], [r, r * 0.2], [-r * 0.2, r]], '#3a2e34', INK, 2); ctx.restore();
    }
  };
  // трещины в земле от точки (x, y), растут за 0.25 с после удара
  Props.cracks = (ctx, x, y, tl, seed = 2, R = 700, flat = 0.22) => {
    const g = ease.outCubic(clamp(tl / 0.25));
    if (g <= 0) return;
    ctx.save(); ctx.strokeStyle = '#05030a'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2 + hash(seed, i) * 0.4, L = R * (0.4 + hash(seed, i, 2) * 0.6) * g;
      ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(x, y); let px = x, py = y;
      for (let k = 1; k <= 6; k++) { const d = L * k / 6, j = (hash(seed, i, k) - 0.5) * 0.5; px = x + Math.cos(a + j) * d; py = y + Math.sin(a + j) * d * flat; ctx.lineTo(px, py); }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,150,70,0.55)'; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = '#05030a';
    }
    ctx.restore();
  };
  // облако пыли (растёт и тает)
  Props.dust = (ctx, x, y, tl, R = 400, col = '150,120,110', n = 22, seed = 4) => {
    if (tl < 0) return;
    const k = clamp(1 - tl / 2.4);
    for (let i = 0; i < n; i++) {
      const a = (hash(seed, i) - 0.5) * PI, sp = (0.3 + hash(seed, i, 2)) * R, d = sp * ease.outCubic(clamp(tl / 1.6));
      const px = x + Math.sin(a) * d * 1.6, py = y - Math.abs(Math.cos(a)) * d * 0.35 - tl * 20, r = 40 + hash(seed, i, 3) * 90 + tl * 40;
      const g = ctx.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(${col},${0.42 * k})`); g.addColorStop(0.6, `rgba(${col},${0.22 * k})`); g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g; ctx.fillRect(px - r, py - r, 2 * r, 2 * r);
    }
  };
  Props.armchair = (ctx, x, y) => { // y — пол
    P.rect(ctx, x - 120, y - 220, 240, 230, '#5a3f34', INK, 5, 30);
    P.rect(ctx, x - 150, y - 150, 70, 150, '#6b4a3c', INK, 5, 18); P.rect(ctx, x + 80, y - 150, 70, 150, '#6b4a3c', INK, 5, 18);
    P.rect(ctx, x - 100, y - 110, 200, 70, '#6b4a3c', INK, 4, 12);
  };
  Props.stool = (ctx, x, y) => { P.rect(ctx, x - 70, y - 120, 140, 22, '#6b4a30', INK, 4, 6); P.rect(ctx, x - 60, y - 98, 16, 98, '#4c3424', INK, 3); P.rect(ctx, x + 44, y - 98, 16, 98, '#4c3424', INK, 3); };
  Props.mug = (ctx, x, y, s = 1) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P.rect(ctx, -16, -20, 32, 40, '#e8e2d6', INK, 3, 5); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(18, 0, 9, -PI / 2, PI / 2); ctx.stroke(); ctx.restore(); };

  // крупные кисти (вставки): кулак, держащий горизонтальный гриф; s — масштаб, wrap — бинт
  Props.bigFist = (ctx, x, y, s, o = {}) => {
    const skin = o.skin || '#f7c6a6', sh = o.sh || '#dc9a7c';
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
    P.rect(ctx, -60, 60, 120, 260, sh, INK, 6, 40); P.rect(ctx, -52, 60, 80, 260, skin);
    if (o.wrap !== false) { P.rect(ctx, -64, 110, 128, 90, '#efe8de', INK, 5, 14); ctx.strokeStyle = '#c4b9ac'; ctx.lineWidth = 4; for (const k of [130, 160, 185]) { ctx.beginPath(); ctx.moveTo(-60, k); ctx.lineTo(60, k + 12); ctx.stroke(); } }
    P.rect(ctx, -86, -70, 172, 140, sh, INK, 6, 46); P.rect(ctx, -80, -66, 140, 120, skin, null, 0, 40);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; for (const k of [-40, 0, 40]) { ctx.beginPath(); ctx.moveTo(k, -64); ctx.quadraticCurveTo(k + 6, -30, k, -6); ctx.stroke(); }
    P.rect(ctx, -96, -20, 70, 60, skin, INK, 5, 26); // большой палец
    ctx.restore();
  };
  globalThis.Props = Props;
})();
