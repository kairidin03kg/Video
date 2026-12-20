/* ТОША — канон персонажа (v3). Чистый Canvas 2D, без зависимостей.
   Постоянные признаки: голова-«кубик тофу» (суперэллипс, чуть шире книзу), крупные глаза ниже середины головы,
   крестовой пластырь на правом верхнем углу, бирюзовое худи с капюшоном, длинный оранжевый шарф с полосками и бахромой,
   короткие тёмные штаны, белые кеды с оранжевой полосой. Контур 7 px снаружи, 4–5 px внутри. */
'use strict';
const TOSHA_PAL = {
  ink: '#1a1622', skin: '#F6DDB4', skinSh: '#E0B488', skinHi: '#FFF3DC',
  iris: '#6B4128', irisHi: '#B9773E', brow: '#3b2418',
  hood: '#23A598', hoodSh: '#177B72', hoodHi: '#59C9BB',
  scarf: '#FF7A2F', scarfSh: '#D2501C', stripe: '#FFE7C7',
  pants: '#2E3550', pantsSh: '#222840', shoe: '#FBF7EE', shoeSh: '#D9D2C3',
  plaster: '#F5C7A2', blush: '255,120,110',
};
function makeTosha(X) {
  const P = TOSHA_PAL;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, k) => { const h = x => [1, 3, 5].map(i => parseInt(x.substr(i, 2), 16)); const A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const stroke = (w, c = P.ink) => { X.lineWidth = w; X.strokeStyle = c; X.lineJoin = 'round'; X.lineCap = 'round'; X.stroke(); };
  const fill = c => { X.fillStyle = c; X.fill(); };
  const ell = (x, y, rx, ry, r = 0) => { X.beginPath(); X.ellipse(x, y, Math.abs(rx), Math.abs(ry), r, 0, Math.PI * 2); };
  const pl = (pts) => { X.beginPath(); X.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) X.lineTo(pts[i], pts[i + 1]); };

  // суперэллипс головы: a — полуширина, b — полувысота, n — «квадратность», flare — расширение книзу
  function headPath(cx, cy, a, b, n = 3.4, flare = .07, skew = 0) {
    X.beginPath();
    const N = 96;
    for (let i = 0; i <= N; i++) {
      const t = i / N * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
      let x = a * Math.sign(c) * Math.pow(Math.abs(c), 2 / n);
      const y = b * Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
      x *= 1 + flare * (y / b);
      x += skew * (y / b) * a;
      i ? X.lineTo(cx + x, cy + y) : X.moveTo(cx + x, cy + y);
    }
    X.closePath();
  }

  // ---------- лицо ----------
  function eye(x, y, o, side, sx = 1) {
    const e = o.expr, rx = 30 * sx, ry = 38;
    if (e === 'joy') { X.beginPath(); X.arc(x, y + 12, 25 * sx, Math.PI * 1.12, Math.PI * 1.88); stroke(8); return; }
    if (e === 'closed') { X.beginPath(); X.arc(x, y - 4, 24 * sx, Math.PI * .15, Math.PI * .85); stroke(7); return; }
    const big = e === 'shock' ? 1.14 : 1;
    ell(x, y, rx * big, ry * big); fill('#fff'); stroke(5);
    X.save(); ell(x, y, rx * big, ry * big); X.clip();
    const lx = (o.look ? o.look[0] : 0) * 9 * sx, ly = (o.look ? o.look[1] : 0) * 8;
    const ir = e === 'shock' ? 15 : e === 'determined' ? 20 : 23;
    const g = X.createLinearGradient(0, y + ly - ir, 0, y + ly + ir);
    g.addColorStop(0, P.iris); g.addColorStop(1, P.irisHi);
    ell(x + lx, y + ly + 3, ir * sx, ir); fill(g);
    ell(x + lx, y + ly + 3, ir * .5 * sx, ir * .5); fill(P.ink);
    ell(x + lx + 8 * sx, y + ly - 7, 7 * sx, 7); fill('#fff');
    ell(x + lx - 7 * sx, y + ly + 11, 3 * sx, 3); fill('rgba(255,255,255,.85)');
    // верхнее веко: тень от века внутри глаза
    X.fillStyle = 'rgba(80,60,90,.18)'; X.fillRect(x - 40, y - ry * big - 2, 80, 12);
    // веки для «усталых»/«решительных»
    const lid = { tired: .42, determined: .28, sad: .2, smug: .34, cry: .18 }[e] || 0;
    if (lid) { const tilt = e === 'determined' ? side * 10 : e === 'sad' || e === 'cry' ? -side * 9 : 0; X.beginPath(); X.moveTo(x - 50, y - 60); X.lineTo(x + 50, y - 60); X.lineTo(x + 50, y - ry + lid * ry * 2 + tilt); X.lineTo(x - 50, y - ry + lid * ry * 2 - tilt); X.closePath(); fill(o._skin); X.beginPath(); X.moveTo(x - rx - 2, y - ry + lid * ry * 2 - tilt); X.lineTo(x + rx + 2, y - ry + lid * ry * 2 + tilt); stroke(6); }
    X.restore();
    ell(x, y, rx * big, ry * big); stroke(5);
    // ресничный штрих — «флик» наружу
    if (!lid || e === 'cry') { X.beginPath(); X.arc(x, y + 2, ry * big + 1, Math.PI * 1.18, Math.PI * 1.82); stroke(7); X.beginPath(); X.moveTo(x + side * rx * big * .86, y - ry * big * .55); X.lineTo(x + side * (rx * big + 9), y - ry * big * .8); stroke(5); }
  }
  function face(cx, cy, o, sx = 1, off = 0) {
    const e = o.expr;
    const ex = 52 * sx, ey = cy + 20;
    // румянец (всегда немного — «тёплый» персонаж)
    const bl = o.blush ?? .35;
    for (const s of [-1, 1]) { const g = X.createRadialGradient(cx + off + s * 82 * sx, cy + 66, 0, cx + off + s * 82 * sx, cy + 66, 30); g.addColorStop(0, `rgba(${P.blush},${.55 * bl})`); g.addColorStop(1, `rgba(${P.blush},0)`); X.fillStyle = g; X.fillRect(cx + off + s * 82 * sx - 32, cy + 34, 64, 64); }
    eye(cx + off - ex, ey, o, -1, sx * (off > 0 ? .82 : 1));
    eye(cx + off + ex, ey, o, 1, sx * (off < 0 ? .82 : 1));
    // брови
    const B = { neutral: [0, 0], joy: [-10, .12], shock: [-24, -.08], worry: [-12, -.34], determined: [4, .38], tired: [6, 0], sad: [-6, -.36], cry: [-10, -.4], smug: [-2, .22] }[e] || [0, 0];
    for (const s of [-1, 1]) { X.save(); X.translate(cx + off + s * ex, ey - 56 + B[0]); X.rotate(-s * B[1] * (e === 'smug' ? (s > 0 ? 1.6 : -.4) : 1)); X.beginPath(); X.moveTo(-20 * sx, 3); X.quadraticCurveTo(0, -7, 20 * sx, 2); stroke(10, P.brow); X.restore(); }
    // нос
    X.beginPath(); X.moveTo(cx + off + 2, cy + 50); X.quadraticCurveTo(cx + off + 9, cy + 56, cx + off + 2, cy + 60); stroke(4);
    // рот
    const mx = cx + off, my = cy + 84;
    if (e === 'shock') { ell(mx, my + 4, 15, 19); fill('#5a1f2a'); stroke(5); ell(mx, my + 14, 8, 5); fill('#ff8d8d'); }
    else if (e === 'joy') { X.beginPath(); X.moveTo(mx - 28, my - 6); X.quadraticCurveTo(mx, my + 38, mx + 28, my - 6); X.closePath(); fill('#5a1f2a'); stroke(5); X.save(); X.clip(); ell(mx, my + 20, 14, 9); fill('#ff8d8d'); X.restore(); }
    else if (e === 'worry') { pl([mx - 20, my + 2, mx - 12, my - 4, mx - 4, my + 3, mx + 4, my - 4, mx + 12, my + 3, mx + 20, my - 3]); stroke(5); }
    else if (e === 'determined') { X.beginPath(); X.moveTo(mx - 18, my + 4); X.quadraticCurveTo(mx, my - 2, mx + 18, my + 4); stroke(6); }
    else if (e === 'tired') { pl([mx - 16, my + 2, mx + 16, my + 2]); stroke(6); }
    else if (e === 'sad' || e === 'cry') { X.beginPath(); X.arc(mx, my + 18, 16, Math.PI * 1.15, Math.PI * 1.85); stroke(6); }
    else if (e === 'smug') { X.beginPath(); X.moveTo(mx - 16, my + 1); X.quadraticCurveTo(mx + 6, my + 10, mx + 22, my - 6); stroke(6); }
    else { X.beginPath(); X.arc(mx, my - 8, 15, .4, Math.PI - .4); stroke(6); }
    // слёзы-дорожки
    if (e === 'cry') for (const s of [-1, 1]) { const x0 = cx + off + s * ex + s * 6; X.beginPath(); X.moveTo(x0, ey + 30); X.quadraticCurveTo(x0 + s * 6, ey + 70, x0 + s * 2, ey + 104); X.lineWidth = 7; X.strokeStyle = 'rgba(150,215,255,.9)'; X.stroke(); ell(x0 + s * 2, ey + 110, 6, 8); fill('#a9ddff'); }
    if (o.sweat) { X.save(); X.translate(cx + off - 118 * sx, cy - 20); X.beginPath(); X.moveTo(0, -24); X.bezierCurveTo(14, -6, 17, 6, 0, 14); X.bezierCurveTo(-17, 6, -14, -6, 0, -24); fill('#9ad8ff'); stroke(4); ell(-4, 2, 3, 5); fill('#fff'); X.restore(); }
  }

  // ---------- голова целиком ----------
  // view: 0 — анфас, 1 — три четверти, 2 — профиль
  function head(cx, cy, o) {
    const age = o.age || 0, view = o.view || 0;
    const skin = age ? mix(P.skin, '#d6cdbf', age * .75) : P.skin;
    const skinSh = age ? mix(P.skinSh, '#b2a796', age * .75) : P.skinSh;
    o._skin = skin;
    const a = 124 * (view === 1 ? .95 : view === 2 ? .86 : 1), b = 116;
    const skew = view === 1 ? .03 : 0;
    // тень от головы на шарф/тело (контакт)
    X.save(); X.globalAlpha = .28; ell(cx + 8, cy + b + 14, a * .8, 18); fill('#000'); X.restore();
    headPath(cx, cy, a, b, 3.4, .07, skew); fill(skin);
    X.save(); headPath(cx, cy, a, b, 3.4, .07, skew); X.clip();
    // cel-тень: голова, сдвинутая к ключевому свету (свет сверху-слева)
    X.fillStyle = skinSh; X.fillRect(cx - a * 2, cy - b * 2, a * 4, b * 4);
    headPath(cx - 26, cy - 22, a, b, 3.4, .07, skew); fill(skin);
    // блик на «лбу»
    const g = X.createRadialGradient(cx - a * .45, cy - b * .55, 0, cx - a * .45, cy - b * .55, a * .55); g.addColorStop(0, 'rgba(255,248,230,.8)'); g.addColorStop(1, 'rgba(255,248,230,0)'); X.fillStyle = g; X.fillRect(cx - a, cy - b, a * 2, b * 2);
    // холодный контровой свет справа
    if (o.rim !== false) { const rc = o.rimColor || '150,210,255'; X.lineWidth = 22; const rg = X.createLinearGradient(cx + a, cy, cx + a * .3, cy - b * .3); rg.addColorStop(0, `rgba(${rc},.75)`); rg.addColorStop(1, `rgba(${rc},0)`); X.strokeStyle = rg; headPath(cx, cy, a, b, 3.4, .07, skew); X.stroke(); }
    // трещины времени
    if (age > .25) { pl([cx - a, cy - 34, cx - a + 30, cy - 26, cx - a + 40, cy + 2, cx - a + 62, cy + 8]); stroke(4); }
    if (age > .6) { pl([cx + 30, cy - b, cx + 20, cy - b + 26, cx + 38, cy - b + 42, cx + 28, cy - b + 66]); stroke(4); pl([cx + 20, cy - b + 26, cx + 2, cy - b + 32]); stroke(3); }
    if (age > .4) { for (const s of [-1, 1]) { X.beginPath(); X.arc(cx + s * 52, cy + 60, 22, Math.PI * .2, Math.PI * .8); stroke(3, 'rgba(26,22,34,.45)'); } }
    X.restore();
    headPath(cx, cy, a, b, 3.4, .07, skew); stroke(7);
    // лицо
    if (view === 2) { // профиль: один глаз у переднего края
      o._skin = skin; eye(cx + a * .45, cy + 20, o, 1, .62);
      X.save(); X.translate(cx + a * .45, cy - 36); X.rotate(.1); X.beginPath(); X.moveTo(-14, 2); X.quadraticCurveTo(0, -6, 14, 0); stroke(10, P.brow); X.restore();
      X.beginPath(); X.moveTo(cx + a * .98, cy + 48); X.quadraticCurveTo(cx + a * 1.05, cy + 56, cx + a * .97, cy + 62); stroke(4);
      X.beginPath(); X.moveTo(cx + a * .62, cy + 84); X.quadraticCurveTo(cx + a * .75, cy + 92, cx + a * .85, cy + 82); stroke(6);
      const gb = X.createRadialGradient(cx + a * .4, cy + 64, 0, cx + a * .4, cy + 64, 28); gb.addColorStop(0, `rgba(${P.blush},.25)`); gb.addColorStop(1, `rgba(${P.blush},0)`); X.fillStyle = gb; X.fillRect(cx + a * .4 - 30, cy + 34, 60, 60);
    } else face(cx, cy, o, 1, view === 1 ? a * .34 : 0);
    // фирменный пластырь (с возрастом — выцветший, плюс заплатка)
    const px = view === 2 ? cx - a * .55 : cx + a * .58, py = cy - b * .72;
    X.save(); X.translate(px, py); X.rotate(.62);
    for (const r of [0, Math.PI / 2]) { X.save(); X.rotate(r); X.beginPath(); X.roundRect(-36, -12, 72, 24, 10); fill(age > .6 ? '#a9bccb' : P.plaster); stroke(5); X.fillStyle = 'rgba(26,22,34,.3)'; for (const d of [-15, 0, 15]) { ell(d, 0, 2.5, 2.5); X.fill(); } X.restore(); }
    X.beginPath(); X.roundRect(-12, -12, 24, 24, 5); fill(age > .6 ? '#c3d2dc' : '#FBE0C9'); stroke(4);
    X.restore();
    if (age > .6 && view !== 2) { X.save(); X.translate(cx - a * .6, cy + b * .62); X.rotate(-.3); X.beginPath(); X.roundRect(-24, -17, 48, 34, 6); fill('#E9C47C'); stroke(4); pl([-16, -9, 16, 9]); stroke(2); pl([-16, 9, 16, -9]); stroke(2); X.restore(); }
  }

  // ---------- шарф ----------
  function scarfTail(x0, y0, len, wind, t, front) {
    const age = 0;
    const w = 40, seg = 16, pts = [];
    for (let i = 0; i <= seg; i++) { const k = i / seg; const sway = Math.sin(t * 6 - k * 4) * (6 + wind * 30) * k; pts.push([x0 + (front ? -14 : 4) * k + wind * k * len * .9 + sway, y0 + k * len * (1 - wind * .75) - wind * k * k * 40]); }
    const L = [], R = [];
    for (let i = 0; i <= seg; i++) { const p = pts[i], q = pts[Math.min(seg, i + 1)], r = pts[Math.max(0, i - 1)]; let dx = q[0] - r[0], dy = q[1] - r[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; L.push([p[0] - dy * w / 2, p[1] + dx * w / 2]); R.push([p[0] + dy * w / 2, p[1] - dx * w / 2]); }
    X.beginPath(); L.forEach((p, i) => i ? X.lineTo(...p) : X.moveTo(...p)); for (let i = R.length - 1; i >= 0; i--) X.lineTo(...R[i]); X.closePath();
    X.fillStyle = front ? P.scarf : P.scarfSh; X.fill();
    // полоски у конца
    for (const k of [12, 13.4]) { const i = Math.floor(k), f = k - i; const a1 = L[i], b1 = R[i]; X.beginPath(); X.moveTo(a1[0], a1[1]); X.lineTo(b1[0], b1[1]); X.lineWidth = 7; X.strokeStyle = P.stripe; X.stroke(); }
    X.beginPath(); L.forEach((p, i) => i ? X.lineTo(...p) : X.moveTo(...p)); for (let i = R.length - 1; i >= 0; i--) X.lineTo(...R[i]); X.closePath(); stroke(6);
    // бахрома
    const e = pts[seg], dir = Math.atan2(pts[seg][1] - pts[seg - 1][1], pts[seg][0] - pts[seg - 1][0]);
    for (let j = -2; j <= 2; j++) { const bx = e[0] + Math.cos(dir + Math.PI / 2) * j * 8, by = e[1] + Math.sin(dir + Math.PI / 2) * j * 8; pl([bx, by, bx + Math.cos(dir) * 16 + Math.sin(t * 9 + j) * 2, by + Math.sin(dir) * 16]); stroke(4); }
  }

  // ---------- тело ----------
  function body(o) {
    const t = o.t || 0, wind = o.wind || 0, age = o.age || 0;
    const hood = age ? mix(P.hood, '#7f9e99', age * .55) : P.hood, hoodSh = age ? mix(P.hoodSh, '#5f7976', age * .55) : P.hoodSh;
    const scarf0 = P.scarf;
    // задний хвост шарфа
    scarfTail(48, -268, 190, wind, t, false);
    // ноги
    for (const s of [-1, 1]) {
      const a = s < 0 ? (o.legL || 0) : (o.legR || 0);
      X.save(); X.translate(s * 30, -112); X.rotate(-a);
      X.beginPath(); X.roundRect(-17, 0, 34, 64, 12); fill(s > 0 ? P.pantsSh : P.pants); stroke(6);
      pl([0, 60, 0, 96]); stroke(14); pl([0, 60, 0, 96]); stroke(6, '#F6DDB4');
      X.beginPath(); X.roundRect(s < 0 ? -40 : -20, 90, 62, 32, 15); fill(P.shoe); stroke(6);
      X.beginPath(); X.roundRect(s < 0 ? -40 : -20, 112, 62, 10, 5); fill(P.shoeSh); stroke(4);
      pl([s < 0 ? -30 : -8, 102, s < 0 ? 10 : 32, 102]); stroke(5, P.scarf);
      X.restore();
    }
    // худи
    const bodyPath = () => { X.beginPath(); X.moveTo(-62, -262); X.bezierCurveTo(-94, -230, -100, -150, -86, -108); X.quadraticCurveTo(0, -94, 86, -108); X.bezierCurveTo(100, -150, 94, -230, 62, -262); X.closePath(); };
    bodyPath(); fill(hood);
    X.save(); bodyPath(); X.clip();
    X.fillStyle = hoodSh; X.beginPath(); X.moveTo(30, -300); X.bezierCurveTo(70, -220, 60, -150, 20, -90); X.lineTo(120, -90); X.lineTo(120, -300); X.closePath(); X.fill();
    X.fillStyle = 'rgba(255,255,255,.12)'; ell(-50, -210, 22, 60, -.2); X.fill();
    X.restore();
    bodyPath(); stroke(7);
    // карман-«кенгуру»
    X.beginPath(); X.moveTo(-46, -128); X.lineTo(-34, -172); X.lineTo(34, -172); X.lineTo(46, -128); stroke(4);
    // шнурки
    for (const s of [-1, 1]) { pl([s * 14, -258, s * 18, -205]); stroke(4, '#f3efe6'); ell(s * 18, -200, 4, 6); fill('#f3efe6'); }
    // руки
    const arm = (side, a, el) => {
      const sx = side * 70, sy = -246, L1 = 62, L2 = 58;
      const ex = sx + Math.sin(a) * L1 * side, ey = sy + Math.cos(a) * L1;
      const a2 = a + el, hx = ex + Math.sin(a2) * L2 * side, hy = ey + Math.cos(a2) * L2;
      X.beginPath(); X.moveTo(sx, sy); X.quadraticCurveTo(ex, ey, hx, hy); stroke(34); X.beginPath(); X.moveTo(sx, sy); X.quadraticCurveTo(ex, ey, hx, hy); stroke(21, side > 0 ? hoodSh : hood);
      // кисть-варежка с большим пальцем
      X.save(); X.translate(hx, hy); X.rotate(Math.atan2(hy - ey, hx - ex) - Math.PI / 2);
      ell(0, 6, 16, 18); fill(o._skinBody || P.skin); stroke(5);
      ell(side * -12, 0, 7, 10, side * .5); fill(o._skinBody || P.skin); stroke(4);
      X.restore();
    };
    arm(-1, o.armL ?? .3, o.elbowL ?? .15);
    arm(1, o.armR ?? .3, o.elbowR ?? .15);
    // капюшон за шеей
    X.beginPath(); X.moveTo(-60, -268); X.quadraticCurveTo(0, -300, 60, -268); X.quadraticCurveTo(0, -248, -60, -268); fill(hoodSh); stroke(5);
    // шарф вокруг шеи
    X.beginPath(); X.moveTo(-74, -282); X.quadraticCurveTo(0, -250, 74, -282); X.lineTo(70, -250); X.quadraticCurveTo(0, -218, -70, -250); X.closePath(); fill(scarf0); stroke(7);
    X.beginPath(); X.moveTo(-40, -262); X.quadraticCurveTo(-30, -250, -34, -238); stroke(4, P.scarfSh); X.beginPath(); X.moveTo(20, -258); X.quadraticCurveTo(26, -246, 22, -232); stroke(4, P.scarfSh);
    // передний хвост шарфа (узел слева)
    ell(-46, -250, 20, 16); fill(P.scarf); stroke(6);
    scarfTail(-50, -240, 120, wind * .3, t + .5, true);
  }

  // ---------- полный персонаж ----------
  // x,y — точка между ступнями; s — масштаб
  function draw(o) {
    o = Object.assign({ x: 0, y: 0, s: 1, expr: 'neutral', t: 0 }, o);
    X.save(); X.translate(o.x, o.y); X.scale(o.s * (o.flip ? -1 : 1), o.s);
    // тень на земле
    if (o.shadow !== false) { X.save(); X.globalAlpha = .22; ell(4, 6, 92, 14); fill('#000'); X.restore(); }
    X.rotate(o.tilt || 0);
    body(o);
    X.save(); X.translate(0, -262); X.rotate(o.headTilt || 0); head(0, -110, o); X.restore();
    X.restore();
  }
  function bust(o) { // только голова с плечами — для листа эмоций
    o = Object.assign({ x: 0, y: 0, s: 1, expr: 'neutral', t: 0 }, o);
    X.save(); X.translate(o.x, o.y); X.scale(o.s, o.s);
    X.save(); X.beginPath(); X.rect(-150, -400, 300, 420); X.clip(); X.translate(0, 270); body(Object.assign({}, o, { armL: .25, armR: .25 })); X.restore();
    X.save(); X.translate(0, 8); X.rotate(o.headTilt || 0); head(0, -110, o); X.restore();
    X.restore();
  }
  return { draw, bust, head, P };
}
if (typeof module !== 'undefined') module.exports = { makeTosha, TOSHA_PAL };
