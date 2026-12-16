// Ch.pip — герой из скилла (круглая сиренево-белая голова с завитком, жёлтая майка, бордовый пояс,
// тёмно-синие штаны), нарисован кодом. Чистый мультяшный контур (как у Miko), ячеистая тень на голове.
// Начало координат = ноги. Высота ~560 px при s = 1.
(function () {
  const INK = '#1b1829';
  const SKIN = '#eeecf6', SKIN_SH = '#b9b2dd', SKIN_RIM = '#fff7d6';
  const TOP = '#f2b630', TOP_SH = '#c98a1c', SASH = '#8e2335', PANTS = '#26305e', PANTS_SH = '#1a2147', SHOE = '#1f1d2b';
  const rad = (d) => (d * Math.PI) / 180;

  function stroke(ctx, lw) { ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
  // «колбаска» с контуром: сначала толстая тёмная, потом цветная — без швов на суставах
  function limb(ctx, pts, w, col, ol = 7) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = w + ol * 2; ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
  }
  function seg(a, len, ang) { return [a[0] + Math.sin(ang) * len, a[1] + Math.cos(ang) * len]; }
  function ellipse(ctx, x, y, rx, ry, fill, lw = 7, rot = 0) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); if (lw) stroke(ctx, lw);
  }

  // ---- лицо: f = направление взгляда (-1..1, 0 = анфас), expr
  function face(ctx, R, o) {
    const f = o.facing3 ?? 0.45; // смещение черт к стороне взгляда (3/4)
    const cx = f * R * 0.42, ey = -R * 0.02;
    const ex = R * 0.34 * (1 - Math.abs(f) * 0.35);
    const expr = o.expr || 'neutral';
    const blink = o.blink || 0;
    const lookX = (o.look || 0) * 6;
    ctx.save();
    // глаза
    for (const sd of [-1, 1]) {
      const x = cx + sd * ex * (sd === Math.sign(f) || f === 0 ? 1 : 0.82);
      const half = expr === 'exhausted' || expr === 'tired' ? 0.55 : 0;
      const open = Math.max(0, 1 - blink) * (1 - half);
      if (open < 0.12) {
        ctx.beginPath(); ctx.moveTo(x - 16, ey + 2); ctx.quadraticCurveTo(x, ey + (half ? 9 : 6), x + 16, ey + 2); stroke(ctx, 6);
      } else {
        ellipse(ctx, x + lookX, ey, 11, 15 * open, INK, 0);
        ellipse(ctx, x + lookX + 4, ey - 6 * open, 3.6, 3.6 * open, '#ffffff', 0);
        if (half) { // тяжёлое веко
          ctx.beginPath(); ctx.moveTo(x - 17, ey - 4); ctx.lineTo(x + 17, ey - 4); stroke(ctx, 6);
        }
      }
      // брови
      ctx.beginPath();
      if (expr === 'angry' || expr === 'effort') { ctx.moveTo(x + sd * 20, ey - 36); ctx.lineTo(x - sd * 14, ey - 20); }
      else if (expr === 'exhausted' || expr === 'tired') { ctx.moveTo(x + sd * 20, ey - 24); ctx.lineTo(x - sd * 14, ey - 34); }
      else if (expr === 'surprised') { ctx.moveTo(x - 15, ey - 36); ctx.quadraticCurveTo(x, ey - 44, x + 15, ey - 36); }
      else { ctx.moveTo(x - 15, ey - 30); ctx.lineTo(x + 15, ey - 31); }
      stroke(ctx, 7);
    }
    // рот
    const my = ey + R * 0.42;
    ctx.beginPath();
    if (expr === 'angry') { ctx.moveTo(cx - 14, my); ctx.lineTo(cx + 14, my - 1); stroke(ctx, 6); }
    else if (expr === 'effort') { // стиснутые зубы
      ctx.beginPath(); ctx.roundRect(cx - 22, my - 9, 44, 18, 7); ctx.fillStyle = '#fff'; ctx.fill(); stroke(ctx, 5);
      ctx.beginPath(); ctx.moveTo(cx - 20, my); ctx.lineTo(cx + 20, my); stroke(ctx, 3);
    } else if (expr === 'exhausted' || expr === 'open') { // открытый рот, тяжело дышит
      const k = 0.7 + 0.3 * (o.breath ?? 0.5);
      ellipse(ctx, cx, my + 2, 12 * k, 15 * k, '#5b2737', 5);
    } else if (expr === 'smile') { ctx.moveTo(cx - 18, my - 4); ctx.quadraticCurveTo(cx, my + 12, cx + 18, my - 4); stroke(ctx, 6); }
    else if (expr === 'surprised') { ellipse(ctx, cx, my + 2, 10, 13, '#5b2737', 5); }
    else { ctx.moveTo(cx - 12, my); ctx.lineTo(cx + 12, my); stroke(ctx, 6); }
    // румянец при усталости
    if (expr === 'exhausted' || expr === 'tired' || expr === 'effort') {
      ctx.globalAlpha = 0.55;
      ellipse(ctx, cx - ex - 6, my - 18, 18, 9, '#ff9fb0', 0); ellipse(ctx, cx + ex + 6, my - 18, 18, 9, '#ff9fb0', 0);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function head(ctx, R, o) {
    // тень/обод: основа -> тень полумесяцем со стороны от света -> тёплый ободок с другой
    const light = o.light ?? -1; // свет слева (-1) или справа (+1)
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fillStyle = SKIN; ctx.fill();
    ctx.clip();
    ctx.beginPath(); ctx.arc(light * -R * 0.42, R * 0.12, R * 1.02, 0, Math.PI * 2); ctx.arc(light * R * 0.18, -R * 0.08, R * 0.98, 0, Math.PI * 2, true);
    ctx.fillStyle = SKIN_SH; ctx.fill('evenodd');
    ctx.beginPath(); ctx.arc(light * R * 0.06, 0, R * 1.0, 0, Math.PI * 2); ctx.arc(light * -R * 0.02, 0, R * 0.95, 0, Math.PI * 2, true);
    ctx.fillStyle = SKIN_RIM; ctx.fill('evenodd');
    ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); stroke(ctx, 9);
    // завиток-антенна
    ctx.beginPath(); ctx.moveTo(4, -R + 2); ctx.quadraticCurveTo(-4, -R - 26, 10, -R - 34); ctx.arc(14, -R - 28, 8, Math.PI * 1.2, Math.PI * 2.7); stroke(ctx, 5);
    face(ctx, R, o);
    // капли пота
    if (o.sweat) {
      const k = o.sweat;
      [[R * 0.75, -R * 0.45, 1], [-R * 0.8, -R * 0.2, 0.8], [R * 0.9, R * 0.1, 0.7]].forEach(([x, y, s], i) => {
        const dy = ((o.t || 0) * 60 + i * 23) % 40;
        ctx.save(); ctx.globalAlpha = k; ctx.translate(x, y + dy * (i === 2 ? 1 : 0.3));
        ctx.beginPath(); ctx.moveTo(0, -14 * s); ctx.quadraticCurveTo(10 * s, 4 * s, 0, 10 * s); ctx.quadraticCurveTo(-10 * s, 4 * s, 0, -14 * s);
        ctx.fillStyle = '#a9d7f2'; ctx.fill(); stroke(ctx, 4); ctx.restore();
      });
    }
  }

  // ---- поза: суставные углы (радианы, 0 = вниз, + = вперёд по направлению взгляда)
  function poseRun(ph, amt = 1, jog = 0) {
    const s = Math.sin(ph), c = Math.cos(ph);
    const A = (jog ? 0.55 : 0.8) * amt;
    return {
      lean: rad(jog ? 7 : 12) * amt,
      bob: -Math.abs(Math.sin(ph)) * (jog ? 10 : 18) * amt,
      thigh: [A * s, -A * s],
      knee: [Math.max(0, -c) * 1.5 * amt + 0.25, Math.max(0, c) * 1.5 * amt + 0.25],
      arm: [-0.9 * A * s, 0.9 * A * s],
      elbow: [1.6, 1.6],
    };
  }
  const POSES = {
    stand: { lean: 0, bob: 0, thigh: [0.05, -0.05], knee: [0.05, 0.05], arm: [0.1, -0.1], elbow: [0.3, 0.3] },
    bent: { lean: rad(50), bob: 0, thigh: [0.38, 0.22], knee: [0.62, 0.5], arm: [0.5, 0.4], elbow: [-0.3, -0.3], hip: -30, handsOnKnees: true },
    flex: { lean: 0, bob: 0, thigh: [0.25, -0.25], knee: [0.1, 0.1], arm: [-2.0, 2.0], elbow: [-2.2, 2.2] },
  };

  // o: {x, y, s, dir (1 вправо / -1 влево), pose: 'run'|'jog'|'stand'|'bent'|'flex', phase, expr, blink, look, sweat, t, breath, light}
  function pip(ctx, o) {
    const s = o.s || 1, dir = o.dir || 1;
    let P = o.pose === 'run' ? poseRun(o.phase || 0) : o.pose === 'jog' ? poseRun(o.phase || 0, 1, 1) : POSES[o.pose || 'stand'];
    ctx.save();
    ctx.translate(o.x, o.y);
    // тень на земле
    if (o.shadow !== false) { ctx.save(); ctx.globalAlpha = 0.28; ctx.beginPath(); ctx.ellipse(0, 4, 95 * s, 16 * s, 0, 0, Math.PI * 2); ctx.fillStyle = '#2a1a2a'; ctx.fill(); ctx.restore(); }
    ctx.scale(s * dir, s);
    const breathe = o.pose === 'bent' ? Math.sin((o.t || 0) * 5.5) * 5 : 0;
    const TH = 125, SH = 120, UA = 92, FA = 86;
    // высота таза так, чтобы нижняя стопа стояла на земле (y = 0)
    let low = 0;
    for (const i of [0, 1]) { const k = seg([0, 0], TH, P.thigh[i]); const a = seg(k, SH, P.thigh[i] - P.knee[i]); low = Math.max(low, a[1]); }
    const hip = [P.hip || 0, -low - 12];
    // корпус
    const lean = P.lean + (o.pose === 'bent' ? breathe * 0.004 : 0);
    const neck = [hip[0] + Math.sin(lean) * 175, hip[1] - Math.cos(lean) * 175 + breathe];
    const shoulder = [hip[0] + Math.sin(lean) * 150, hip[1] - Math.cos(lean) * 150 + breathe];
    const legs = [0, 1].map((i) => {
      const k = seg(hip, TH, P.thigh[i]);
      const a = seg(k, SH, P.thigh[i] - P.knee[i]);
      return { k, a, ang: P.thigh[i] - P.knee[i] };
    });
    const ik = (S0, T0, l1, l2) => { // 2-звенная IK, локоть наружу (назад)
      const dx = T0[0] - S0[0], dy = T0[1] - S0[1]; const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 1);
      const a = Math.atan2(dx, dy), b = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
      return seg(S0, l1, a - b);
    };
    const arms = [0, 1].map((i) => {
      if (P.handsOnKnees) { const h = [legs[i].k[0] + 6, legs[i].k[1] - 14]; return { e: ik(shoulder, h, UA, FA), h }; }
      const e = seg(shoulder, UA, P.arm[i] + lean * 0.3);
      const h = seg(e, FA, P.arm[i] + lean * 0.3 + P.elbow[i]);
      return { e, h };
    });
    const drawLeg = (L, far) => {
      limb(ctx, [hip, L.k, L.a], 40, far ? PANTS_SH : PANTS);
      ctx.save(); ctx.translate(L.a[0], L.a[1]); ctx.rotate(-(L.ang) * 0.35);
      ctx.beginPath(); ctx.roundRect(-14, -8, 52, 24, 11); ctx.fillStyle = SHOE; ctx.fill(); stroke(ctx, 5);
      ctx.restore();
    };
    const drawArm = (A, far) => {
      limb(ctx, [shoulder, A.e, A.h], 24, far ? SKIN_SH : SKIN);
      ellipse(ctx, A.h[0], A.h[1], 17, 17, far ? SKIN_SH : SKIN, 6);
    };
    // дальние конечности
    drawArm(arms[1], true); drawLeg(legs[1], true);
    // пояс + бёдра
    ctx.save(); ctx.translate(hip[0], hip[1]); ctx.rotate(lean);
    ctx.beginPath(); ctx.roundRect(-44, -18, 88, 50, 16); ctx.fillStyle = PANTS; ctx.fill(); stroke(ctx, 7);
    ctx.restore();
    drawLeg(legs[0], false);
    // торс: майка
    ctx.save(); ctx.translate(hip[0], hip[1]); ctx.rotate(lean);
    ctx.beginPath();
    ctx.moveTo(-40, -10); ctx.quadraticCurveTo(-48, -90, -38, -150); ctx.lineTo(-18, -150); ctx.quadraticCurveTo(0, -128, 16, -150); ctx.lineTo(36, -150);
    ctx.quadraticCurveTo(50, -90, 42, -10); ctx.closePath();
    ctx.fillStyle = TOP; ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = TOP_SH; ctx.fillRect(-60, -160, 34, 170); ctx.restore();
    stroke(ctx, 7);
    // кожа в вырезе + шея
    ctx.beginPath(); ctx.moveTo(-18, -150); ctx.quadraticCurveTo(0, -128, 16, -150); ctx.lineTo(10, -178); ctx.lineTo(-12, -178); ctx.closePath(); ctx.fillStyle = SKIN; ctx.fill(); stroke(ctx, 6);
    // бордовый пояс-лента с хвостом
    ctx.beginPath(); ctx.roundRect(-46, -26, 92, 22, 8); ctx.fillStyle = SASH; ctx.fill(); stroke(ctx, 6);
    const tail = Math.sin((o.t || 0) * 14) * 6 * (o.pose === 'run' || o.pose === 'jog' ? 1 : 0.2);
    ctx.beginPath(); ctx.moveTo(-40, -16); ctx.quadraticCurveTo(-62, 6 + tail, -58 + tail, 34); ctx.lineTo(-46, 30); ctx.quadraticCurveTo(-48, 6, -30, -10); ctx.closePath(); ctx.fillStyle = SASH; ctx.fill(); stroke(ctx, 5);
    ctx.restore();
    // голова
    const R = 112;
    const hc = [neck[0] + Math.sin(lean * 0.5) * (R - 6), neck[1] - Math.cos(lean * 0.5) * (R - 6)];
    ctx.save(); ctx.translate(hc[0], hc[1]);
    if (dir < 0) ctx.scale(-1, 1); // лицо не зеркалим: черты рисуем в экранной ориентации
    head(ctx, R, { ...o, facing3: (o.facing3 ?? 0.45) * dir, light: (o.light ?? -1) });
    ctx.restore();
    // ближняя рука поверх
    drawArm(arms[0], false);
    ctx.restore();
    return { head: [o.x + hc[0] * s * dir, o.y + hc[1] * s] };
  }
  globalThis.Ch.pip = pip;
})();
