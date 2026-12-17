'use strict';
// ---------- GIANT COBRA (vector, faces right) ----------
// origin = ground point under the raised neck. Body lies on the ground to the left (~660 long at s=1).
// p: {t, ph slither phase, run 0..1, rise 0..1, lunge, sway, coil 0..1, jaw 0..1.9, pitch deg, hood 0..1,
//     eyes:'angry'|'closed'|'happy'|'shock'|'confused'|'spiral'|'dizzy'|'sleepy', tongue 0..1, venom, blood,
//     bulge:{i:0..1 along body from neck, amt}, tint, dir}
const SNAKE = {
  line: '#0a0f07', dark: [24, 38, 22], mid: [62, 92, 42], light: [150, 180, 84], belly: [232, 212, 140],
  band: [206, 190, 100], hoodIn: [222, 200, 124], eye: '#ffcf2e',
};
const SN_LB = 600, SN_NB = 58, SN_NR = 22; // body length, body points, rising-neck points
function snBez(p0, p1, p2, p3, u) {
  const v = 1 - u, a = v * v * v, b = 3 * v * v * u, c2 = 3 * v * u * u, d = u * u * u;
  return [a * p0[0] + b * p1[0] + c2 * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c2 * p2[1] + d * p3[1]];
}
// width profile along the whole body, u = 0 at neck end .. 1 at tail tip
function snW(u) { return 4 + 50 * Math.pow(1 - smooth(.3, 1, u), .8); }
function snakeShape(p) {
  const t = p.t || 0, rise = p.rise === undefined ? .85 : p.rise, lunge = p.lunge || 0, sway = p.sway || 0;
  const run = p.run || 0, ph = p.ph || 0, coil = p.coil || 0;
  const N0 = SN_NB + SN_NR; // total points tail -> neck
  const pts = [], wd = [], key = [];
  // ---- stretched posture ----
  const wG = snW(SN_NR / N0 * .3);
  const N = [30 + lunge * 118 + sway * 22, -(rise * 128) - 18 * (1 - rise) + lunge * 34 * rise - Math.abs(sway) * 8];
  const P0 = [-62, -wG / 2], P1 = [8, -wG / 2], P2 = [N[0] - 30 - lunge * 40, Math.min(-wG / 2, N[1] + 46 * rise)], P3 = N;
  const A = 3 + 13 * run;
  for (let i = 0; i < SN_NB; i++) {
    const u = 1 - i / (SN_NB - 1); // 1 tail .. 0 at P0
    const x = P0[0] - u * SN_LB;
    const bu = .3 + u * .7, w = snW(bu);
    const wave = .5 + .5 * Math.sin(Math.PI * 2 * (ph - u * SN_LB / 170) + Math.sin(t * 1.3) * .3 * (1 - run));
    const hump = A * wave * wave * smooth(0, .12, u) + (u > .9 ? (u - .9) * 60 : 0);
    pts.push([x, -w / 2 - hump]); wd.push(w);
  }
  for (let j = 1; j <= SN_NR; j++) {
    const v = j / SN_NR; const q = snBez(P0, P1, P2, P3, v);
    pts.push(q); wd.push(lerp(wG, 38, v));
  }
  // ---- coiled posture (sleep) ----
  if (coil > 0) {
    const cx = -84, n = pts.length;
    const top = [cx + 46, -88];
    for (let i = 0; i < n; i++) {
      const v = i / (n - 1);
      const a = Math.PI * 2 * 1.7 * v + .5, R = 96 - 46 * v;
      let x = cx + R * Math.cos(a), y = -wd[i] / 2 - 36 * v + .2 * R * Math.sin(a) - 2;
      if (v > .9) { const e = smooth(.9, 1, v); x = lerp(x, top[0], e); y = lerp(y, top[1], e); }
      pts[i] = [lerp(pts[i][0], x, coil), lerp(pts[i][1], y, coil)];
      key[i] = Math.sin(a) + 1.3 * v;
    }
  }
  // bulge (something swallowed)
  if (p.bulge && p.bulge.amt > 0) {
    const n = pts.length, c0 = (1 - p.bulge.i) * (n - 1);
    for (let i = 0; i < n; i++) wd[i] += p.bulge.amt * 30 * Math.exp(-Math.pow((i - c0) / 4.5, 2));
  }
  const n = pts.length;
  const dN = [pts[n - 1][0] - pts[n - 3][0], pts[n - 1][1] - pts[n - 3][1]];
  return { pts, wd, key, N: pts[n - 1], dN, coil };
}
function snTubeRun(c, P, Wd, idx, pal, coil, t) {
  const nrm = i => {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    let nx = -dy, ny = dx; nx = lerp(nx, 0, coil); ny = lerp(ny, 1, coil); const M2 = Math.hypot(nx, ny) || 1; return [nx / M2, ny / M2];
  };
  const NR = idx.map(nrm);
  const seg = (off, wk, col, add) => {
    c.strokeStyle = col;
    for (let k = 0; k < idx.length - 1; k++) {
      const i = idx[k], j = idx[k + 1]; const w = (Wd[i] + Wd[j]) / 2;
      const oi = off * Wd[i], oj = off * Wd[j];
      c.lineWidth = Math.max(1, w * wk + (add || 0));
      c.beginPath(); c.moveTo(P[i][0] + NR[k][0] * oi, P[i][1] + NR[k][1] * oi); c.lineTo(P[j][0] + NR[k + 1][0] * oj, P[j][1] + NR[k + 1][1] * oj); c.stroke();
    }
  };
  c.lineCap = 'round'; c.lineJoin = 'round';
  seg(0, 1, pal.line, 7);
  seg(0, 1, rgb(pal.mid));
  seg(-.2, .56, rgb(pal.dark));
  seg(.27, .4, rgb(pal.belly));
  seg(-.3, .1, rgb(pal.light, .55));
  // bands + belly scales by arclength
  let acc = 0;
  for (let k = 1; k < idx.length; k++) {
    const i = idx[k], h = idx[k - 1];
    const L = Math.hypot(P[i][0] - P[h][0], P[i][1] - P[h][1]); const a0 = acc; acc += L;
    const w = Wd[i], [nx, ny] = NR[k];
    if (Math.floor(acc / 9) !== Math.floor(a0 / 9)) { c.strokeStyle = rgb(mix(pal.belly, [90, 60, 20], .35), .8); c.lineWidth = 1.3; c.beginPath(); c.moveTo(P[i][0] + nx * w * .1, P[i][1] + ny * w * .1); c.lineTo(P[i][0] + nx * w * .46, P[i][1] + ny * w * .46); c.stroke(); }
    if (w > 9 && Math.floor(acc / 42) !== Math.floor(a0 / 42)) {
      const tx = -ny, ty = nx; // along body
      const b0 = [P[i][0] - nx * w * .47, P[i][1] - ny * w * .47], b1 = [P[i][0] - nx * w * .12 + tx * w * .22, P[i][1] - ny * w * .12 + ty * w * .22], b2 = [P[i][0] + nx * w * .08, P[i][1] + ny * w * .08];
      c.strokeStyle = rgb(pal.dark); c.lineWidth = w * .2 + 3; c.beginPath(); c.moveTo(b0[0], b0[1]); c.lineTo(b1[0], b1[1]); c.lineTo(b2[0], b2[1]); c.stroke();
      c.strokeStyle = rgb(pal.band); c.lineWidth = w * .13; c.beginPath(); c.moveTo(b0[0], b0[1]); c.lineTo(b1[0], b1[1]); c.lineTo(b2[0], b2[1]); c.stroke();
    }
    if (w > 12 && Math.floor((acc + 21) / 42) !== Math.floor((a0 + 21) / 42)) {
      c.fillStyle = rgb(mix(pal.dark, [0, 0, 0], .35), .85); c.beginPath(); c.ellipse(P[i][0] - nx * w * .26, P[i][1] - ny * w * .26, w * .13, w * .08, Math.atan2(ny, nx), 0, 7); c.fill();
    }
  }
}
function snakeHeadPt(sh, p, s, lx, ly) {
  // head-local point -> snake-local (unscaled) coords
  const a = rad(p.pitch || 0), hs = 1.15;
  return [sh.N[0] + (lx * Math.cos(a) - ly * Math.sin(a)) * hs, sh.N[1] + (lx * Math.sin(a) + ly * Math.cos(a)) * hs];
}
function drawSnake(c, x, gy, s, p) {
  const t = p.t || 0, pal = p.tint || SNAKE;
  const sh = snakeShape(p);
  c.save(); c.translate(x, gy); c.scale(s * (p.dir || 1), s);
  if (p.alpha !== undefined) c.globalAlpha *= p.alpha;
  // ground shadow
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(-300 * (1 - sh.coil) - 84 * sh.coil, 2, 380 * (1 - sh.coil) + 110 * sh.coil, 8, 0, 0, 7); c.fill();
  // hood (behind neck)
  const hood = (p.hood || 0) * (1 - sh.coil);
  if (hood > .02) {
    const [dx, dy] = sh.dN; const L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const ang = Math.atan2(uy, ux);
    c.save(); c.translate(sh.N[0] - ux * 34, sh.N[1] - uy * 34); c.rotate(ang);
    const hl = 40 + 40 * hood, hw = 20 + 46 * hood;
    const hgr = c.createLinearGradient(0, -hw, 0, hw); hgr.addColorStop(0, rgb(pal.dark)); hgr.addColorStop(.5, rgb(pal.mid)); hgr.addColorStop(1, rgb(pal.dark));
    c.fillStyle = hgr; c.strokeStyle = pal.line; c.lineWidth = 4;
    c.beginPath(); c.moveTo(hl * .9, 0); c.bezierCurveTo(hl * .7, -hw * 1.1, -hl * .6, -hw * 1.05, -hl, -hw * .15); c.lineTo(-hl, hw * .15); c.bezierCurveTo(-hl * .6, hw * 1.05, hl * .7, hw * 1.1, hl * .9, 0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = rgb(pal.hoodIn, .95); c.beginPath(); c.ellipse(-2, hw * .34, hl * .66, hw * .52, 0, 0, 7); c.fill();
    c.strokeStyle = rgb(pal.dark, .9); c.lineWidth = 3;
    for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(-hl * .5 + k * 16, hw * .02); c.quadraticCurveTo(-hl * .42 + k * 16, hw * .45, -hl * .54 + k * 16, hw * .8); c.stroke(); }
    c.fillStyle = rgb(pal.dark); for (const [ox, oy] of [[-hl * .3, -hw * .5], [hl * .25, -hw * .55]]) { c.beginPath(); c.ellipse(ox, oy, 7 * hood + 2, 5 * hood + 2, 0, 0, 7); c.fill(); c.fillStyle = rgb(pal.hoodIn, .9); c.beginPath(); c.ellipse(ox, oy, 3 * hood + 1, 2 * hood + 1, 0, 0, 7); c.fill(); c.fillStyle = rgb(pal.dark); }
    c.strokeStyle = rgb(pal.light, .6); c.lineWidth = 2; c.beginPath(); c.moveTo(hl * .7, -hw * .75); c.bezierCurveTo(hl * .3, -hw * 1.02, -hl * .5, -hw * .95, -hl * .9, -hw * .2); c.stroke();
    c.restore();
  }
  // body
  const n = sh.pts.length;
  if (sh.coil < .5) snTubeRun(c, sh.pts, sh.wd, [...Array(n).keys()], pal, sh.coil, t);
  else {
    const runs = []; let cur = [0], sg = Math.sign(sh.key[0] - 1.3 * 0);
    for (let i = 1; i < n; i++) { const sgi = Math.sign(Math.sin(Math.PI * 2 * 1.7 * (i / (n - 1)) + .5)); if (sgi !== sg) { cur.push(i); runs.push(cur); cur = [i]; sg = sgi; } else cur.push(i); }
    runs.push(cur);
    runs.sort((a, b) => a.reduce((s2, i) => s2 + sh.key[i], 0) / a.length - b.reduce((s2, i) => s2 + sh.key[i], 0) / b.length);
    for (const r of runs) if (r.length > 1) snTubeRun(c, sh.pts, sh.wd, r, pal, sh.coil, t);
  }
  // swallowed-thing outline (fist bumps)
  if (p.bulge && p.bulge.amt > .3 && p.bulge.punch) {
    const i = Math.round((1 - p.bulge.i) * (n - 1)), q = sh.pts[i], w = sh.wd[i];
    c.fillStyle = rgb(pal.mid); c.strokeStyle = pal.line; c.lineWidth = 3;
    const pk = p.bulge.punch; c.beginPath(); c.arc(q[0] + 6, q[1] - w * .5 - 4 * pk, 7 + 5 * pk, Math.PI, 0); c.fill(); c.stroke();
  }
  // head
  c.save(); c.translate(sh.N[0], sh.N[1]); c.rotate(rad(p.pitch || 0)); c.scale(1.15, 1.15);
  drawSnakeHead(c, p, pal);
  c.restore();
  c.restore();
  return sh;
}
function drawSnakeHead(c, p, pal) {
  const t = p.t || 0, jaw = clamp(p.jaw || 0, 0, 1.9), jawA = rad(3 + jaw * 50);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const fl = clamp((jaw - .12) / .45);
  // tongue (closed mouth: out of the front notch)
  const tg = p.tongue || 0;
  const drawTongue = (bx, by, ang) => {
    if (tg < .03) return;
    const L = 12 + 50 * tg; c.save(); c.translate(bx, by); c.rotate(ang);
    const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push([u * L, Math.sin(u * 7 - t * 46) * 3.2 * u]); }
    const tip = pts[8];
    for (const [w, col] of [[5.5, '#2a0408'], [3.4, '#e0233a']]) {
      c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(0, 0); for (const q of pts) c.lineTo(q[0], q[1]); c.stroke();
      c.lineWidth = w * .75; c.beginPath(); c.moveTo(tip[0], tip[1]); c.lineTo(tip[0] + 13, tip[1] - 6 + Math.sin(t * 50) * 1.5); c.moveTo(tip[0], tip[1]); c.lineTo(tip[0] + 13, tip[1] + 6 - Math.sin(t * 50) * 1.5); c.stroke();
    }
    c.restore();
  };
  // ---- lower jaw (hinged) ----
  c.save(); c.translate(4, 9); c.rotate(jawA);
  if (jaw > .1) {
    c.fillStyle = '#5a0a14'; c.beginPath(); c.moveTo(-2, -3); c.lineTo(84, -3); c.lineTo(80, 4); c.lineTo(0, 6); c.fill();
    if (jaw > .35) drawTongue(26, -4, -.05 - jaw * .05);
  }
  const lj = c.createLinearGradient(0, -4, 0, 16); lj.addColorStop(0, rgb(pal.mid)); lj.addColorStop(1, rgb(pal.belly));
  c.fillStyle = lj; c.strokeStyle = pal.line; c.lineWidth = 3.5;
  c.beginPath(); c.moveTo(-8, -2); c.lineTo(84, -2); c.quadraticCurveTo(92, 2, 84, 9); c.lineTo(10, 15); c.quadraticCurveTo(-10, 14, -8, -2); c.fill(); c.stroke();
  c.strokeStyle = '#d04a5a'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(6, -1); c.lineTo(82, -1); c.stroke();
  if (p.blood) { c.fillStyle = `rgba(200,10,30,${.85 * p.blood})`; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(24 + i * 12, -2 + (i % 2) * 2, 5.5, 3, 0, 0, 7); c.fill(); } }
  c.restore();
  // mouth interior
  if (jaw > .06) {
    c.fillStyle = '#3a040c'; c.beginPath(); c.moveTo(4, 9); c.lineTo(92, 6); c.lineTo(4 + Math.cos(jawA) * 84, 9 + Math.sin(jawA) * 84); c.closePath(); c.fill();
    c.fillStyle = '#c23a52'; c.beginPath(); c.moveTo(8, 10); c.lineTo(84, 8); c.lineTo(8 + Math.cos(jawA) * 40, 10 + Math.sin(jawA) * 40); c.closePath(); c.globalAlpha *= .55; c.fill(); c.globalAlpha /= .55;
  }
  // ---- upper head ----
  const hg = c.createLinearGradient(0, -30, 0, 14); hg.addColorStop(0, rgb(pal.dark)); hg.addColorStop(.55, rgb(pal.mid)); hg.addColorStop(1, rgb(pal.light));
  c.fillStyle = hg; c.strokeStyle = pal.line; c.lineWidth = 4;
  c.beginPath(); c.moveTo(-12, 12); c.lineTo(-14, -6); c.bezierCurveTo(-10, -24, 10, -30, 36, -28); c.quadraticCurveTo(56, -27, 70, -19);
  c.quadraticCurveTo(90, -12, 98, -5); c.quadraticCurveTo(104, 2, 98, 7); c.lineTo(14, 12); c.closePath(); c.fill(); c.stroke();
  // head plates
  c.strokeStyle = rgb(pal.dark, .9); c.lineWidth = 2;
  c.beginPath(); c.moveTo(10, -26); c.quadraticCurveTo(22, -16, 18, -4); c.moveTo(62, -21); c.quadraticCurveTo(66, -12, 76, -12); c.moveTo(30, -27); c.lineTo(34, -20); c.stroke();
  c.strokeStyle = rgb(pal.light, .7); c.lineWidth = 2.4; c.beginPath(); c.moveTo(-8, -14); c.bezierCurveTo(4, -26, 22, -28, 38, -27); c.quadraticCurveTo(58, -26, 72, -18); c.stroke();
  // upper lip
  c.fillStyle = rgb(pal.belly, .95); c.beginPath(); c.moveTo(16, 11); c.quadraticCurveTo(56, 2, 96, 4); c.lineTo(97, 7); c.lineTo(14, 12); c.fill();
  // fangs
  if (fl > 0) {
    for (const [fx, fh] of [[78, 24], [66, 15]]) {
      const h = fh * fl;
      c.fillStyle = '#fbf7ea'; c.strokeStyle = pal.line; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(fx - 3.5, 7); c.quadraticCurveTo(fx - 2, 7 + h * .7, fx + 1.5, 7 + h); c.quadraticCurveTo(fx + 2.5, 7 + h * .5, fx + 3.5, 7); c.closePath(); c.fill(); c.stroke();
      if (p.venom) { const ph = (t * 1.6 + fx * .01) % 1; c.fillStyle = `rgba(150,255,60,${.9 * p.venom})`; c.beginPath(); c.arc(fx + 1.5, 7 + h + ph * 16, 2.2 + ph * 1.2, 0, 7); c.fill(); }
    }
    if (p.blood) { c.fillStyle = `rgba(200,10,30,${.9 * p.blood})`; c.beginPath(); c.arc(80, 24 * fl + 6, 2.4, 0, 7); c.arc(67, 15 * fl + 6, 2, 0, 7); c.fill(); }
  }
  if (jaw <= .35) drawTongue(98, 5, .05);
  // nostril
  c.fillStyle = '#0b1108'; c.beginPath(); c.ellipse(90, -5, 3, 2, .4, 0, 7); c.fill();
  // eye
  const ex = 48, ey = -13, eyes = p.eyes || 'angry';
  if (eyes === 'closed') { c.strokeStyle = pal.line; c.lineWidth = 3; c.beginPath(); c.arc(ex, ey, 8, .25, Math.PI - .25); c.stroke(); }
  else if (eyes === 'happy') { c.strokeStyle = pal.line; c.lineWidth = 3.5; c.beginPath(); c.arc(ex, ey + 4, 8, Math.PI + .4, -.4); c.stroke(); }
  else if (eyes === 'spiral' || eyes === 'dizzy') {
    c.fillStyle = '#fff'; c.strokeStyle = pal.line; c.lineWidth = 2; c.beginPath(); c.arc(ex, ey, 11, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = eyes === 'spiral' ? '#c02cff' : '#222'; c.lineWidth = 2; c.beginPath();
    for (let k = 0; k <= 40; k++) { const a = k * .45 + t * (eyes === 'spiral' ? 9 : 5), r = k * .25; const px = ex + Math.cos(a) * r, py = ey + Math.sin(a) * r; k ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
  } else {
    const big = eyes === 'shock' ? 1.3 : 1;
    c.fillStyle = p.eyeCol || pal.eye || SNAKE.eye; c.beginPath(); c.ellipse(ex, ey, 11 * big, 8.5 * big, -.1, 0, 7); c.fill();
    c.strokeStyle = pal.line; c.lineWidth = 2.2; c.stroke();
    c.fillStyle = '#ff8a00'; c.globalAlpha *= .35; c.beginPath(); c.ellipse(ex, ey + 2, 9 * big, 5 * big, -.1, 0, 7); c.fill(); c.globalAlpha /= .35;
    c.fillStyle = '#0a0a0a';
    if (eyes === 'shock') { c.beginPath(); c.arc(ex + 1, ey, 2.4, 0, 7); c.fill(); }
    else { c.beginPath(); c.ellipse(ex + 1.5, ey, 2.2, 7.4, 0, 0, 7); c.fill(); }
    c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + 4.5, ey - 3.5, 1.8, 0, 7); c.fill();
    if (eyes === 'sleepy') { c.fillStyle = rgb(pal.dark); c.beginPath(); c.ellipse(ex, ey, 12, 9.5, -.1, Math.PI, 0); c.fill(); c.strokeStyle = pal.line; c.lineWidth = 2.4; c.beginPath(); c.moveTo(ex - 12, ey); c.lineTo(ex + 12, ey - 1); c.stroke(); }
  }
  if (eyes === 'angry' || eyes === 'spiral') { c.strokeStyle = pal.line; c.lineWidth = 5.5; c.beginPath(); c.moveTo(ex - 15, ey - 16); c.lineTo(ex + 15, ey - 7); c.stroke(); }
  if (eyes === 'confused') { c.strokeStyle = pal.line; c.lineWidth = 4; c.beginPath(); c.moveTo(ex - 12, ey - 13); c.quadraticCurveTo(ex, ey - 22, ex + 13, ey - 13); c.stroke(); }
  if (eyes === 'dizzy') { for (let k = 0; k < 3; k++) { const a = t * 6 + k * 2.1, px = ex - 6 + Math.cos(a) * 30, py = -40 + Math.sin(a) * 8; drawStar(c, px, py, 6, '#ffe04a'); } }
}
function drawStar(c, x, y, r, col) { c.save(); c.translate(x, y); c.fillStyle = col; c.strokeStyle = '#3a2a00'; c.lineWidth = 1.2; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr2 = k % 2 ? r * .45 : r; c.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } c.closePath(); c.fill(); c.stroke(); c.restore(); }
// a small striped baby snake (curled S), faces right; origin at ground under its head
function drawBabySnake(c, x, y, s, p) {
  const t = p.t || 0; c.save(); c.translate(x, y); c.scale(s * (p.dir || 1), s);
  const pts = []; for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push([-46 + u * 44, -5 - Math.max(0, Math.sin(u * 7 + t * (p.run ? 12 : 3))) * 6 - (u > .8 ? (u - .8) * 50 : 0)]); }
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [w, col] of [[11, SNAKE.line], [7, '#7ec850'], [3, '#e8e08a']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1] + (w === 3 ? 1.6 : 0)) : c.moveTo(q[0], q[1])); c.stroke(); }
  const hx = pts[16][0], hy = pts[16][1];
  c.fillStyle = '#7ec850'; c.strokeStyle = SNAKE.line; c.lineWidth = 2; c.beginPath(); c.ellipse(hx + 5, hy - 2, 10, 7, -.1, 0, 7); c.fill(); c.stroke();
  if (p.eyes === 'angry') { c.fillStyle = '#ffcf2e'; c.beginPath(); c.arc(hx + 6, hy - 4, 3, 0, 7); c.fill(); c.fillStyle = '#111'; c.fillRect(hx + 5.6, hy - 6.5, 1.2, 5); c.strokeStyle = '#111'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(hx + 2, hy - 9); c.lineTo(hx + 10, hy - 6); c.stroke(); }
  else if (p.eyes === 'closed') { c.strokeStyle = '#111'; c.lineWidth = 1.4; c.beginPath(); c.arc(hx + 6, hy - 4, 2.6, .3, Math.PI - .3); c.stroke(); }
  else { c.fillStyle = '#111'; c.beginPath(); c.arc(hx + 6, hy - 4, 2.6, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(hx + 7, hy - 5, 1, 0, 7); c.fill(); }
  if ((t * 2 + x * .01) % 1 < .3) { c.strokeStyle = '#e0233a'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(hx + 14, hy); c.lineTo(hx + 20, hy); c.lineTo(hx + 23, hy - 2); c.moveTo(hx + 20, hy); c.lineTo(hx + 23, hy + 2); c.stroke(); }
  c.restore();
}
// egg (white, speckled); crack 0..1
function drawEgg(c, x, y, s, crack, seed) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(1, 1, 11, 3, 0, 0, 7); c.fill();
  c.fillStyle = '#f4efe0'; c.strokeStyle = '#3a3220'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, -13, 10, 13.5, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = 'rgba(160,140,100,.5)'; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc((hash2(k, seed) - .5) * 12, -8 - hash2(k, seed + 1) * 14, 1.2, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-4, -19, 2.5, 4, -.3, 0, 7); c.fill();
  if (crack > 0) { c.strokeStyle = '#3a3220'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-9, -13); for (let k = 0; k < 6; k++) c.lineTo(-9 + k * 3.4, -13 + (k % 2 ? -4 : 2) * crack); c.stroke(); }
  c.restore();
}
function drawCoin(c, x, y, r, t, seed) {
  c.save(); c.translate(x, y); const sx = Math.abs(Math.cos(t * 5 + seed)) * .8 + .2; c.scale(sx, 1);
  c.fillStyle = '#ffcc2a'; c.strokeStyle = '#6a4a00'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.stroke();
  c.strokeStyle = '#fff2a0'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, r * .6, 0, 7); c.stroke(); c.restore();
}

// ---------- snake poses ----------
function tongueFlick(t, seed = 0) { const f = (t * 1.5 + seed) % 1; return f < .24 ? Math.sin(f / .24 * Math.PI) : 0; }
function snakePose(a, lt, k, t, base) {
  const p = Object.assign({ t, eyes: 'angry', jaw: .1, rise: .85, hood: .5, pitch: 0, tongue: tongueFlick(t) }, base || {});
  switch (a) {
    case 'sleep': p.coil = 1; p.eyes = 'closed'; p.jaw = 0; p.hood = 0; p.rise = .2; p.tongue = 0; p.pitch = 8; break;
    case 'wake': { const e = easeOut(clamp(lt / .45)); p.coil = 1 - e; p.rise = lerp(.2, 1, e); p.hood = clamp(lt / .3); p.eyes = lt < .2 ? 'shock' : 'angry'; p.jaw = lt > .25 ? .9 + .5 * Math.abs(Math.sin(lt * 20)) : 0; p.pitch = -6 * e; p.tongue = lt > .25 ? 1 : 0; break; }
    case 'chase': { const f = (lt * 2.4 + .17) % 1; const open = f < .6 ? easeOut(f / .6) : Math.max(0, 1 - (f - .6) / .07); p.jaw = .08 + 1.5 * open; p.lunge = f > .58 && f < .8 ? .55 * Math.sin((f - .58) / .22 * Math.PI) : 0; p.pitch = -10 * open + 3 * Math.sin(t * 9); p.hood = .55 + .2 * open; p.tongue = open < .15 ? tongueFlick(t * 2.2) : 0; p.venom = 1; break; }
    case 'strike': { const e = clamp(lt / .32); p.lunge = Math.sin(e * Math.PI) * 1.05; p.jaw = e < .55 ? 1.8 : lerp(1.8, .2, (e - .55) / .45); p.pitch = 6 * Math.sin(e * Math.PI); p.hood = 1; p.venom = 1; break; }
    case 'bite': { const e = clamp(lt / .25); p.lunge = Math.sin(e * Math.PI) * .9; p.jaw = e < .5 ? 1.6 : lerp(1.6, 0, (e - .5) * 2); p.pitch = 8 * Math.sin(e * Math.PI); p.hood = 1; break; }
    case 'hold': p.jaw = .12; p.pitch = Math.sin(t * 22) * 9; p.lunge = .35; p.hood = .9; p.tongue = 0; break;
    case 'drag': p.jaw = .12; p.pitch = 6 + Math.sin(t * 10) * 3; p.rise = .55; p.tongue = 0; break;
    case 'hypno': p.sway = Math.sin(t * 3.4); p.eyes = 'spiral'; p.hood = 1; p.jaw = .05; p.rise = 1; p.pitch = Math.sin(t * 3.4 + .8) * 8; break;
    case 'charmed': p.sway = Math.sin(t * 4.2) * .8; p.eyes = 'spiral'; p.hood = 1; p.jaw = .2; p.rise = 1; p.pitch = Math.sin(t * 4.2 + .8) * 10; p.tongue = .4 + .3 * Math.sin(t * 12); break;
    case 'sniff': p.pitch = 14 + Math.sin(t * 6) * 4; p.jaw = 0; p.tongue = tongueFlick(t * 3.2); p.rise = .7; p.hood = .3; break;
    case 'coil': p.rise = .45; p.hood = .1; p.jaw = 0; p.eyes = 'sleepy'; p.pitch = 10 + Math.sin(t * 1.5) * 3; p.tongue = tongueFlick(t * .7); break;
    case 'yawn': { const e = Math.sin(clamp(lt / 1.2) * Math.PI); p.jaw = 1.6 * e; p.eyes = e > .4 ? 'closed' : 'sleepy'; p.pitch = -24 * e; p.rise = .6; p.hood = .2; p.tongue = 0; break; }
    case 'confused': p.pitch = -16 + Math.sin(t * 2) * 3; p.jaw = 0; p.eyes = 'confused'; p.hood = .3; p.tongue = tongueFlick(t * .9); break;
    case 'shock': p.eyes = 'shock'; p.jaw = .8; p.pitch = -10; p.hood = 1; p.rise = 1; p.tongue = 0; break;
    case 'happy': p.eyes = 'happy'; p.jaw = .35; p.tongue = .7 + .3 * Math.sin(t * 14); p.pitch = -6 + Math.sin(t * 5) * 5; p.hood = .3; p.sway = Math.sin(t * 5) * .3; break;
    case 'kiss': { const f = (lt * 1.3) % 1; p.eyes = 'happy'; p.jaw = .05; p.tongue = f < .5 ? Math.sin(f / .5 * Math.PI) : 0; p.lunge = .35 + .15 * Math.sin(f * Math.PI * 2); p.pitch = 6; p.hood = .2; break; }
    case 'carry': p.rise = .5; p.jaw = .5; p.tongue = .8; p.hood = .3; p.eyes = base && base.eyes || 'happy'; p.pitch = 4; break;
    case 'dig': p.rise = .35; p.pitch = 24 + Math.sin(t * 30) * 6; p.lunge = .35 + .2 * Math.sin(t * 30); p.jaw = .25; p.hood = .5; p.tongue = 0; break;
    case 'swallow': { const e = clamp(lt / .4); p.lunge = Math.sin(e * Math.PI) * 1.05; p.jaw = e < .5 ? 1.9 : lerp(1.9, 0, (e - .5) * 2); p.hood = 1; p.eyes = e > .6 ? 'shock' : 'angry'; p.tongue = 0; break; }
    case 'full': { p.jaw = 0; p.eyes = lt < 1.6 ? 'shock' : 'dizzy'; p.hood = .2; p.rise = .55; p.pitch = Math.sin(t * 3) * 6; p.tongue = 0; break; }
    case 'spit': { const e = clamp(lt / .3); p.jaw = e < .5 ? lerp(0, 1.8, e * 2) : 1.8; p.lunge = .6 * Math.sin(e * Math.PI); p.eyes = 'shock'; p.hood = .8; p.tongue = 0; break; }
    case 'dizzy': p.eyes = 'dizzy'; p.rise = .4; p.pitch = 12 + Math.sin(t * 4) * 8; p.jaw = .4; p.tongue = .5; p.hood = 0; p.sway = Math.sin(t * 2.4) * .4; break;
  }
  return p;
}
