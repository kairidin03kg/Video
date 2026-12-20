// Спарринг-робот: высота ≈ 900 (Кит — 420). Смотрит влево. Ноги в (x, y).
function makeRobot(X) {
  const INK = '#17151d', OL = 5;
  const C = { body: '#8d93a3', bodySh: '#5d6274', bodyHi: '#b9bfcc', dark: '#3a3d4b', warn: '#f2b233', eye: '#ff3b2f' };
  const pt = (p, a, l) => [p[0] + Math.sin(a) * l, p[1] + Math.cos(a) * l];
  function rr(x, y, w, h, r, fill, sh) {
    X.beginPath(); X.roundRect(x, y, w, h, r); X.fillStyle = fill; X.fill();
    if (sh) { X.save(); X.clip(); X.fillStyle = sh; X.fillRect(x + w * .62, y - 5, w, h + 10); X.restore(); }
    X.beginPath(); X.roundRect(x, y, w, h, r); X.strokeStyle = INK; X.lineWidth = OL; X.stroke();
  }
  function seg(p, q, w, col, colSh) {
    X.lineCap = 'round'; X.beginPath(); X.moveTo(p[0], p[1]); X.lineTo(q[0], q[1]); X.strokeStyle = INK; X.lineWidth = w + OL * 2; X.stroke();
    X.beginPath(); X.moveTo(p[0], p[1]); X.lineTo(q[0], q[1]); X.strokeStyle = col; X.lineWidth = w; X.stroke();
    if (colSh) { const dx = q[1] - p[1], dy = -(q[0] - p[0]), L = Math.hypot(dx, dy) || 1; const o = w * .25; X.beginPath(); X.moveTo(p[0] + dx / L * o, p[1] + dy / L * o); X.lineTo(q[0] + dx / L * o, q[1] + dy / L * o); X.strokeStyle = colSh; X.lineWidth = w * .4; X.stroke(); }
  }
  function fist(p, a, back) {
    X.save(); X.translate(p[0], p[1]); X.rotate(-a);
    rr(-62, -10, 124, 120, 26, back ? C.bodySh : C.body, back ? null : C.bodySh);
    X.strokeStyle = INK; X.lineWidth = 3; for (const x of [-30, 0, 30]) { X.beginPath(); X.moveTo(x, 60); X.lineTo(x, 106); X.stroke(); }
    X.fillStyle = C.warn; X.fillRect(-62, 18, 124, 12); X.strokeRect(-62, 18, 124, 12);
    X.restore();
  }
  function arm(sh, a1, a2, back, ext) {
    const L1 = 210 * (ext || 1), L2 = 210 * (ext || 1);
    const e = pt(sh, a1, L1), h = pt(e, a2, L2);
    seg(sh, e, 62, back ? C.bodySh : C.body, back ? null : C.bodySh);
    seg(e, h, 76, back ? C.bodySh : C.body, back ? null : C.bodySh);
    X.beginPath(); X.arc(e[0], e[1], 30, 0, 7); X.fillStyle = C.dark; X.fill(); X.strokeStyle = INK; X.lineWidth = OL; X.stroke();
    fist(h, a2, back);
    return h;
  }
  // o: {x, y, s, aB:[a1,a2], aF:[a1,a2], lean, eye(0..1), lid(0..1), crack(0..1), sparks, t, extF}
  function draw(o) {
    o = Object.assign({ s: 1, aB: [.25, .05], aF: [-.25, -.05], lean: 0, eye: 1, lid: 0, crack: 0, t: 0 }, o);
    X.save(); X.translate(o.x, o.y); X.scale(o.s, o.s); X.rotate(o.lean || 0);
    const bob = o.bob || 0; X.translate(0, bob);
    // ноги
    for (const lx of [70, -70]) { rr(lx - 48, -270, 96, 200, 20, lx > 0 ? C.bodySh : C.body, lx > 0 ? null : C.bodySh); rr(lx - 80, -80, 150, 80, 22, C.dark); }
    const shB = [150, -690], shF = [-150, -690];
    const hB = arm(shB, o.aB[0], o.aB[1], true, o.extB);
    // таз и корпус
    rr(-150, -330, 300, 90, 24, C.dark);
    rr(-200, -760, 400, 460, 70, C.body, C.bodySh);
    X.fillStyle = C.bodyHi; X.fillRect(-175, -730, 16, 300);
    // грудная плита с решёткой
    rr(-120, -640, 200, 150, 22, C.bodySh);
    X.strokeStyle = INK; X.lineWidth = 4; for (let i = 0; i < 5; i++) { X.beginPath(); X.moveTo(-100, -615 + i * 26); X.lineTo(60, -615 + i * 26); X.stroke(); }
    // предупреждающие полосы на плечах
    X.save(); X.beginPath(); X.roundRect(-200, -760, 400, 70, [70, 70, 0, 0]); X.clip();
    for (let i = -10; i < 12; i++) { X.fillStyle = i % 2 ? C.warn : INK; X.beginPath(); X.moveTo(i * 40, -760); X.lineTo(i * 40 + 40, -760); X.lineTo(i * 40, -690); X.lineTo(i * 40 - 40, -690); X.closePath(); X.fill(); }
    X.restore(); X.beginPath(); X.roundRect(-200, -760, 400, 460, 70); X.strokeStyle = INK; X.lineWidth = OL; X.stroke();
    // голова и глаз
    rr(-110, -880, 200, 130, 40, C.body, C.bodySh);
    rr(-120, -845, 150, 66, 30, C.dark);
    const ex = -60, ey = -812, er = 30;
    const glow = o.eye * (1 - o.lid);
    if (glow > .02) { const g = X.createRadialGradient(ex, ey, 2, ex, ey, 140 * glow + 40); g.addColorStop(0, `rgba(255,80,60,${.75 * glow})`); g.addColorStop(1, 'rgba(255,60,40,0)'); X.fillStyle = g; X.beginPath(); X.arc(ex, ey, 180, 0, 7); X.fill(); }
    X.beginPath(); X.arc(ex, ey, er, 0, 7); X.fillStyle = '#2a0c0c'; X.fill();
    X.beginPath(); X.arc(ex, ey, er * .78, 0, 7); X.fillStyle = `rgba(255,${60 + 160 * Math.max(0, glow - .8) * 5},${40 + 150 * Math.max(0, glow - .8) * 5},${.25 + .75 * glow})`; X.fill();
    X.beginPath(); X.arc(ex - 9, ey - 9, 7, 0, 7); X.fillStyle = `rgba(255,255,255,${.3 + .6 * glow})`; X.fill();
    if (o.lid > 0) { X.save(); X.beginPath(); X.arc(ex, ey, er + 2, 0, 7); X.clip(); X.fillStyle = C.bodySh; X.fillRect(ex - er - 4, ey - er - 4, er * 2 + 8, (er * 2 + 8) * o.lid); X.restore(); }
    X.beginPath(); X.arc(ex, ey, er, 0, 7); X.strokeStyle = INK; X.lineWidth = OL; X.stroke();
    if (o.crack > 0) { X.strokeStyle = '#fff'; X.lineWidth = 4; const c = o.crack; for (const a of [.3, 1.4, 2.5, 3.8, 5.1]) { X.beginPath(); X.moveTo(ex, ey); X.lineTo(ex + Math.cos(a) * er * 1.6 * c, ey + Math.sin(a) * er * 1.6 * c); X.stroke(); } }
    // антенна
    X.strokeStyle = INK; X.lineWidth = 6; X.beginPath(); X.moveTo(40, -880); X.lineTo(55, -940); X.stroke(); X.beginPath(); X.arc(55, -948, 10, 0, 7); X.fillStyle = o.eye > .5 ? C.eye : '#552'; X.fill(); X.stroke();
    const hF = arm(shF, o.aF[0], o.aF[1], false, o.extF);
    X.restore();
    const tr = p => { const c = Math.cos(o.lean), s = Math.sin(o.lean); const x = p[0], y = p[1] + bob; return [o.x + (x * c - y * s) * o.s, o.y + (x * s + y * c) * o.s]; };
    return { fistF: tr(hF), fistB: tr(hB), eye: tr([ex, ey]) };
  }
  return { draw, C };
}
