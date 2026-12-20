// Кит — герой в стиле «голова-шар + тело-палочка» (формула жанра), со своими приметами:
// вихор из трёх прядей, веснушки-треугольники, куртка-олимпийка с номером 07, красные кеды,
// оранжевый напульсник. Урон со временем — царапины и полоски пластыря.
const KIT_PAL = {
  skin: '#F5F0E9', skinSh: '#CBC3DA', ink: '#17151d',
  jacket: '#2F6F8F', jacketSh: '#22526B', jacketHi: '#4F95B6', zip: '#EAE3D2',
  shorts: '#474959', shortsSh: '#35374A',
  shoe: '#D9443A', shoeSh: '#A8322A', sole: '#F7F3EA', sock: '#F7F3EA',
  band: '#F39A2C', freckle: '#C4876A', tape: '#EFE4CB', scratch: '#7D6E9C'
};

function makeKit(X) {
  const P = KIT_PAL, OL = 3.4, R = 58;
  const HEAD_Y = -362, SH_Y = -286, HIP_Y = -170, UPA = 62, FOA = 56, TH = 80, SN = 76;
  const VIEWS = [
    { yaw: 0, wf: 1, shN: -40, shF: 40, hpN: -15, hpF: 15, shoe: 0, hx: 0 },
    { yaw: .62, wf: .84, shN: -35, shF: 29, hpN: -12, hpF: 11, shoe: .75, hx: 3 },
    { yaw: 1.32, wf: .56, shN: -6, shF: 6, hpN: -4, hpF: 4, shoe: 1, hx: 4 },
    { yaw: Math.PI, wf: 1, shN: -40, shF: 40, hpN: -15, hpF: 15, shoe: 0, hx: 0 }
  ];
  const pt = (p, a, l) => [p[0] + Math.sin(a) * l, p[1] + Math.cos(a) * l];
  const path = pts => { X.beginPath(); X.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) X.lineTo(pts[i][0], pts[i][1]); };
  function tube(pts, w, col) {
    X.lineCap = 'round'; X.lineJoin = 'round';
    path(pts); X.strokeStyle = P.ink; X.lineWidth = w + OL * 2; X.stroke();
    path(pts); X.strokeStyle = col; X.lineWidth = w; X.stroke();
  }
  function blob(shapes, col) { // shapes: [[x,y,r]] — общий контур, потом заливка
    X.fillStyle = P.ink; shapes.forEach(([x, y, r]) => { X.beginPath(); X.arc(x, y, r + OL, 0, 7); X.fill(); });
    X.fillStyle = col; shapes.forEach(([x, y, r]) => { X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); });
  }
  function ell(x, y, rx, ry, col, stroke, lw = OL) { X.beginPath(); X.ellipse(x, y, Math.max(rx, .1), Math.max(ry, .1), 0, 0, 7); if (col) { X.fillStyle = col; X.fill(); } if (stroke) { X.strokeStyle = stroke; X.lineWidth = lw; X.stroke(); } }

  // ---------- руки и ноги ----------
  function hand(h, a, fist, dark) {
    const px = Math.cos(a), py = -Math.sin(a); // перпендикуляр
    const th = [h[0] + px * 8, h[1] + py * 8, 4.2];
    const c2 = [h[0] + Math.sin(a) * 4, h[1] + Math.cos(a) * 4, fist ? 8.5 : 7.5];
    blob([[h[0], h[1], 9], c2, th], dark ? '#DCD5E4' : P.skin);
    X.strokeStyle = P.ink; X.lineWidth = 1.8; X.lineCap = 'round';
    if (fist) { X.beginPath(); X.arc(c2[0], c2[1], 4.5, a + 1.2, a + 2.4); X.stroke(); }
    else { const b = [c2[0] - px * 2, c2[1] - py * 2]; X.beginPath(); X.moveTo(b[0], b[1]); X.lineTo(b[0] + Math.sin(a) * 6, b[1] + Math.cos(a) * 6); X.stroke(); }
  }
  function arm(sx, sy, a1, a2, o, far, band) {
    const e = pt([sx, sy], a1, UPA), h = pt(e, a2, FOA);
    tube([[sx, sy], e, h], 10, far ? '#DCD5E4' : P.skin);
    if (band) tube([pt(e, a2, FOA - 16), pt(e, a2, FOA - 10)], 12.5, P.band);
    tube([[sx, sy], e, pt(e, a2, FOA - 26)], 19, far ? P.jacketSh : P.jacket);
    tube([pt(e, a2, FOA - 27), pt(e, a2, FOA - 22)], 16, P.jacketSh); // манжета
    hand(h, a2, o.fist, far);
  }
  function shoe(x, y, dir, far) {
    const heel = 13 - 3 * dir, toe = 13 + 15 * dir;
    X.beginPath(); X.roundRect(x - heel, y - 7, heel + toe, 19, 9); X.fillStyle = far ? P.shoeSh : P.shoe; X.fill(); X.strokeStyle = P.ink; X.lineWidth = OL; X.stroke();
    X.beginPath(); X.roundRect(x - heel, y + 5, heel + toe, 7, 3.5); X.fillStyle = P.sole; X.fill(); X.stroke();
    if (dir > .3) { X.strokeStyle = P.sole; X.lineWidth = 2.5; X.beginPath(); X.moveTo(x + toe * .25, y - 1); X.lineTo(x + toe * .7, y - 1); X.stroke(); }
  }
  function leg(hx, hy, a1, a2, dir, far) {
    const k = pt([hx, hy], a1, TH), an = pt(k, a2, SN);
    tube([[hx, hy], k, an], 12, far ? '#DCD5E4' : P.skin);
    tube([pt(k, a2, SN - 14), an], 13.5, P.sock);
    shoe(an[0], an[1] + 2, dir, far);
  }

  // ---------- голова ----------
  function head(cx, cy, o) {
    const yaw = o.yaw, ex = o.expr || 'neutral', age = o.age || 0;
    // контур + тень одной заливкой (свет сверху-слева)
    X.save(); X.beginPath(); X.arc(cx, cy, R, 0, 7); X.clip();
    X.fillStyle = P.skinSh; X.fillRect(cx - R, cy - R, R * 2, R * 2);
    X.beginPath(); X.arc(cx - 11, cy - 13, R, 0, 7); X.fillStyle = P.skin; X.fill();
    if (age > .85) { X.fillStyle = 'rgba(120,110,130,.12)'; X.fillRect(cx - R, cy - R, R * 2, R * 2); }
    X.restore();
    X.beginPath(); X.arc(cx, cy, R, 0, 7); X.strokeStyle = P.ink; X.lineWidth = OL; X.stroke();
    tuft(cx, cy, yaw, age);
    if (Math.cos(yaw) < -.5) return; // затылок
    const proj = (th, lat) => ({ x: cx + R * Math.sin(th) * Math.cos(lat), y: cy + R * Math.sin(lat), f: Math.cos(th) * Math.cos(lat) });
    // румянец и веснушки
    for (const s of [-1, 1]) {
      const c = proj(yaw + s * .6, .3); if (c.f < .2) continue;
      if (o.blush) ell(c.x, c.y + 2, 11 * c.f, 6, `rgba(255,140,140,${.45 * o.blush})`);
      X.fillStyle = P.freckle; for (const [dx, dy] of [[-4, 0], [4, 0], [0, -5]]) { X.beginPath(); X.arc(c.x + dx * c.f, c.y + dy, 1.9, 0, 7); X.fill(); }
    }
    // глаза и брови
    const lid = { neutral: 0, joy: 0, shock: 0, determined: .32, sad: .12, angry: .28, tired: .5, smirk: .38 }[ex] || 0;
    const tilt = { neutral: 0, joy: -.2, shock: -.5, determined: .55, sad: -.75, angry: 1, tired: -.1, smirk: 0 }[ex] || 0;
    const raise = { shock: 9, sad: 3, joy: 4, smirk: 0 }[ex] || 0;
    for (const s of [-1, 1]) {
      const e = proj(yaw + s * .5, .14); if (e.f < .12) continue;
      const lx = (o.look ? o.look[0] : 0) * 3, ly = (o.look ? o.look[1] : 0) * 3;
      let rx = .165 * R * Math.max(e.f, .3), ry = .245 * R;
      if (ex === 'shock') { rx *= 1.15; ry *= 1.18; }
      if (ex === 'joy') { // счастливые дуги
        X.strokeStyle = P.ink; X.lineWidth = 4.5; X.lineCap = 'round'; X.beginPath(); X.ellipse(e.x, e.y + 4, rx * 1.1, ry * .7, 0, Math.PI * 1.1, Math.PI * 1.9); X.stroke();
      } else {
        const ey = e.y;
        if (ex === 'shock') { ell(e.x, ey, rx * 1.12, ry * 1.08, '#fff', P.ink, 3); ell(e.x + lx, ey + ly, rx * .5, ry * .5, P.ink); }
        else ell(e.x + lx, ey + ly, rx, ry, P.ink);
        const hl = ex === 'sad' ? 1.35 : 1;
        if (ex !== 'shock') { ell(e.x + lx - rx * .32, ey + ly - ry * .4, 4.2 * hl, 4.4 * hl, '#fff'); if (ex === 'sad') ell(e.x + lx + rx * .3, ey + ly + ry * .3, 1.8, 1.8, '#fff'); }
        if (lid > 0) { // веко
          const ly0 = ey - ry * 1.1 + ry * 2.2 * lid;
          X.save(); X.beginPath(); X.ellipse(e.x + lx, ey + ly, rx + 1, ry + 1, 0, 0, 7); X.clip();
          X.fillStyle = P.skin; X.fillRect(e.x - rx * 2, ey - ry * 2, rx * 4, ly0 - (ey - ry * 2)); X.restore();
          X.strokeStyle = P.ink; X.lineWidth = 3.2; X.lineCap = 'round';
          const sl = ex === 'smirk' ? s * 2 : (ex === 'angry' || ex === 'determined' ? -s * 3 : 0);
          X.beginPath(); X.moveTo(e.x - rx * 1.25, ly0 + sl); X.lineTo(e.x + rx * 1.25, ly0 - sl); X.stroke();
        }
        if (ex === 'tired' || age > .5) { X.strokeStyle = 'rgba(90,80,110,.55)'; X.lineWidth = 2; X.beginPath(); X.arc(e.x, ey + ry * .9, rx * .9, .3, 2.8); X.stroke(); }
        if (ex === 'sad') { X.strokeStyle = '#9fd3f0'; X.lineWidth = 4; X.beginPath(); X.moveTo(e.x - s * 2, ey + ry); X.quadraticCurveTo(e.x - s * 4, ey + ry + 18, e.x - s * 1, ey + ry + 32); X.stroke(); }
      }
      // бровь
      const bw = .15 * R * Math.max(e.f, .35), by = e.y - .43 * R - raise - (ex === 'smirk' && s === 1 ? 6 : 0);
      const ix = e.x - s * bw, ox = e.x + s * bw, t = tilt * 5;
      X.strokeStyle = P.ink; X.lineWidth = 5.5; X.lineCap = 'round';
      X.beginPath(); X.moveTo(ox, by - t * .4); X.quadraticCurveTo(e.x, by - 4 - (ex === 'sad' ? -1 : 0), ix, by + t); X.stroke();
    }
    // рот
    const m = proj(yaw, .5); const mw = 9 * Math.max(m.f, .35);
    X.strokeStyle = P.ink; X.lineWidth = 3.6; X.lineCap = 'round'; X.fillStyle = P.ink;
    const mx = m.x, my = m.y;
    if (ex === 'joy') { X.beginPath(); X.moveTo(mx - mw * 1.3, my - 3); X.quadraticCurveTo(mx, my + 2, mx + mw * 1.3, my - 3); X.quadraticCurveTo(mx, my + 16, mx - mw * 1.3, my - 3); X.fill(); ell(mx, my + 7, mw * .6, 2.6, '#e8707a'); }
    else if (ex === 'shock') ell(mx, my + 3, mw * .55, 7, P.ink);
    else if (ex === 'sad') { X.beginPath(); X.moveTo(mx - mw, my + 4); X.quadraticCurveTo(mx - mw * .3, my - 3, mx, my + 1); X.quadraticCurveTo(mx + mw * .4, my - 3, mx + mw, my + 4); X.stroke(); }
    else if (ex === 'angry') { X.beginPath(); X.roundRect(mx - mw * 1.1, my - 3, mw * 2.2, 9, 3); X.fill(); X.fillStyle = '#fff'; X.fillRect(mx - mw * .9, my - 1, mw * 1.8, 3.4); }
    else if (ex === 'smirk') { X.beginPath(); X.moveTo(mx - mw * .9, my + 1); X.quadraticCurveTo(mx + mw * .2, my + 4, mx + mw * 1.1, my - 4); X.stroke(); }
    else if (ex === 'determined' || ex === 'tired') { X.beginPath(); X.moveTo(mx - mw * .7, my + 1); X.lineTo(mx + mw * .7, my + 1); X.stroke(); }
    else { X.beginPath(); X.moveTo(mx - mw * .55, my); X.quadraticCurveTo(mx, my + 4, mx + mw * .55, my); X.stroke(); }
    // урон со временем: царапины → пластырь
    if (age > .3) {
      const c = proj(yaw - .25, -.45); X.strokeStyle = P.scratch; X.lineWidth = 2.4;
      for (const [a, b, c2, d] of [[-7, -3, 6, 4], [-2, -8, 3, 6]]) { X.beginPath(); X.moveTo(c.x + a, c.y + b); X.lineTo(c.x + c2, c.y + d); X.stroke(); }
    }
    if (age > .6) {
      const c = proj(yaw + .62, .05); if (c.f > .2) { X.save(); X.translate(c.x, c.y); X.rotate(-.5); X.beginPath(); X.roundRect(-14 * c.f, -5, 28 * c.f, 10, 3); X.fillStyle = P.tape; X.fill(); X.strokeStyle = P.ink; X.lineWidth = 2.4; X.stroke(); X.fillStyle = 'rgba(0,0,0,.25)'; for (const dx of [-5, 0, 5]) { X.beginPath(); X.arc(dx * c.f, 0, 1, 0, 7); X.fill(); } X.restore(); }
    }
  }
  function tuft(cx, cy, yaw, age) { // вихор из трёх прядей
    const bx = cx + R * .2 * Math.sin(yaw + .35), by = cy - R * .97;
    X.strokeStyle = P.ink; X.lineWidth = 4.6; X.lineCap = 'round';
    const droop = age > .85 ? 1 : 0;
    [[-.55, 15], [.05, 24], [.6, 16]].forEach(([a, l], i) => {
      const aa = a + Math.sin(yaw) * .15 + (droop && i === 1 ? 1.6 : 0);
      const ex = bx + Math.sin(aa) * l, ey = by - Math.cos(aa) * l;
      X.beginPath(); X.moveTo(bx + (i - 1) * 3, by + 2); X.quadraticCurveTo(bx + Math.sin(aa) * l * .3 - 3, by - Math.cos(aa) * l * .8, ex, ey); X.stroke();
    });
  }

  // ---------- корпус ----------
  function torsoPath(wf, ox) {
    const s = x => ox + x * wf;
    X.beginPath(); X.moveTo(s(-28), SH_Y - 6); X.quadraticCurveTo(s(-43), SH_Y - 5, s(-45), SH_Y + 16);
    X.lineTo(s(-43), -160); X.quadraticCurveTo(s(-43), -150, s(-33), -150); X.lineTo(s(33), -150); X.quadraticCurveTo(s(43), -150, s(43), -160);
    X.lineTo(s(45), SH_Y + 16); X.quadraticCurveTo(s(43), SH_Y - 5, s(28), SH_Y - 6); X.closePath();
  }
  function torso(V, o) {
    const wf = V.wf, ox = 0, back = Math.cos(V.yaw) < -.5;
    // шорты
    const s = x => ox + x * wf;
    X.beginPath(); X.moveTo(s(-32), -170); X.lineTo(s(32), -170); X.lineTo(s(35), -122); X.lineTo(s(5), -122); X.lineTo(s(0), -138); X.lineTo(s(-5), -122); X.lineTo(s(-35), -122); X.closePath();
    X.fillStyle = P.shorts; X.fill(); X.strokeStyle = P.ink; X.lineWidth = OL; X.lineJoin = 'round'; X.stroke();
    // шея
    tube([[V.hx * .5, SH_Y - 2], [V.hx * .8, HEAD_Y + R - 6]], 11, P.skin);
    // куртка
    torsoPath(wf, ox); X.fillStyle = P.jacket; X.fill();
    X.save(); torsoPath(wf, ox); X.clip();
    X.fillStyle = P.jacketSh; X.beginPath(); X.moveTo(s(18), SH_Y - 10); X.lineTo(s(60), SH_Y - 10); X.lineTo(s(60), -140); X.lineTo(s(10), -140); X.closePath(); X.fill();
    X.fillStyle = P.jacketHi; X.fillRect(s(-40), SH_Y - 8, 8 * wf, 70);
    X.fillStyle = P.jacketSh; X.fillRect(s(-60), -166, 140, 16); // резинка низа
    X.restore();
    torsoPath(wf, ox); X.strokeStyle = P.ink; X.lineWidth = OL; X.stroke();
    X.strokeStyle = P.ink; X.lineWidth = 2.2; X.beginPath(); X.moveTo(s(-43), -166); X.lineTo(s(43), -166); X.stroke();
    if (back) {
      X.beginPath(); X.moveTo(-27, SH_Y - 5); X.quadraticCurveTo(-30, SH_Y + 30, 0, SH_Y + 38); X.quadraticCurveTo(30, SH_Y + 30, 27, SH_Y - 5); X.closePath();
      X.fillStyle = P.jacketSh; X.fill(); X.strokeStyle = P.ink; X.lineWidth = OL; X.stroke();
      X.font = 'bold 40px Pangolin'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillStyle = P.zip; X.fillText('07', 0, -205);
      return;
    }
    // воротник-стойка
    const zx = Math.sin(V.yaw) * 40 * wf;
    if (Math.cos(V.yaw) > .3) {
    X.beginPath(); X.moveTo(zx - 17 * Math.max(Math.cos(V.yaw), .4), SH_Y - 8); X.quadraticCurveTo(zx, SH_Y + 10, zx + 17 * Math.max(Math.cos(V.yaw), .4), SH_Y - 8);
    X.lineTo(zx + 13, SH_Y - 15); X.quadraticCurveTo(zx, SH_Y - 2, zx - 13, SH_Y - 15); X.closePath();
    X.fillStyle = P.jacketSh; X.fill(); X.strokeStyle = P.ink; X.lineWidth = 2.6; X.stroke();
    } else { X.beginPath(); X.moveTo(V.hx * .5 - 12, SH_Y - 4); X.quadraticCurveTo(V.hx * .5, SH_Y - 18, V.hx * .5 + 13, SH_Y - 6); X.fillStyle = P.jacketSh; X.fill(); X.strokeStyle = P.ink; X.lineWidth = 2.6; X.stroke(); }
    if (Math.cos(V.yaw) > .15) {
      X.strokeStyle = P.zip; X.lineWidth = 3; X.beginPath(); X.moveTo(zx, SH_Y + 4); X.lineTo(zx, -151); X.stroke();
      ell(zx, SH_Y + 18, 3, 5, P.zip, P.ink, 1.6);
      X.strokeStyle = P.ink; X.lineWidth = 2.2;
      for (const sx of [-1, 1]) { const px = zx + sx * 26 * wf; if (Math.abs(px) < 44 * wf - 3) { X.beginPath(); X.moveTo(px - sx * 3, -205); X.lineTo(px + sx * 5, -182); X.stroke(); } }
      // полоса-кант по рукаву/груди
      X.strokeStyle = P.zip; X.lineWidth = 3.4; X.beginPath(); X.moveTo(s(-39), SH_Y + 26); X.lineTo(zx - 8, SH_Y + 26); X.stroke();
    }
  }

  // ---------- сборка ----------
  function draw(o) {
    o = Object.assign({ view: 0, s: 1, expr: 'neutral' }, o);
    const V = Object.assign({}, VIEWS[o.view]); if (o.yaw != null) V.yaw = o.yaw;
    const back = Math.cos(V.yaw) < -.5;
    const aN = o.aN || [-.13, -.05], aF = o.aF || [.13, .05], lN = o.lN || [-.03, -.01], lF = o.lF || [.03, .01];
    X.save(); X.translate(o.x, o.y); X.scale(o.s * (o.flip ? -1 : 1), o.s); X.rotate(o.lean || 0);
    if (o.shadow !== false) ell(0, 12, 70, 11, 'rgba(30,20,50,.16)');
    X.translate(0, o.lift || 0);
    const front3q = o.view === 1 || o.view === 2;
    // дальние конечности
    if (front3q) { arm(V.shF, SH_Y + 6, aF[0], aF[1], o, true); leg(V.hpF, HIP_Y, lF[0], lF[1], V.shoe, true); leg(V.hpN, HIP_Y, lN[0], lN[1], V.shoe, false); }
    else { leg(V.hpN, HIP_Y, lN[0], lN[1], 0, false); leg(V.hpF, HIP_Y, lF[0], lF[1], 0, false); }
    torso(V, o);
    X.save(); X.translate(V.hx, HEAD_Y); X.rotate(o.headTilt || 0); head(0, 0, Object.assign({}, o, { yaw: V.yaw })); X.restore();
    if (front3q) arm(V.shN, SH_Y + 6, aN[0], aN[1], o, false, true);
    else { arm(V.shN, SH_Y + 6, aN[0], aN[1], o, false, !back); arm(V.shF, SH_Y + 6, aF[0], aF[1], o, false, back); }
    X.restore();
  }
  // бюст: фигура, обрезанная по грудь, голова в (x,y)
  function bust(o) {
    const s = o.s || 1;
    X.save(); X.beginPath(); X.rect(o.x - 120 * s, o.y - 110 * s, 240 * s, 200 * s); X.clip();
    draw(Object.assign({}, o, { x: o.x, y: o.y - HEAD_Y * s, shadow: false }));
    X.restore();
  }
  return { draw, bust, head, R, HEAD_Y, P };
}
if (typeof module !== 'undefined') module.exports = { makeKit, KIT_PAL };
