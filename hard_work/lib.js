'use strict';
// ---------- math utils ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const easeOut = k => 1 - Math.pow(1 - k, 3);
const easeIn = k => k * k * k;
const easeInOut = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const easeBack = k => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const rad = d => d * Math.PI / 180;
const TAU = Math.PI * 2;
function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function hash2(a, b) { return hash(a * 57.31 + b * 13.17); }
function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function kf(t, keys, ease) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
      let k = t1 === t0 ? 1 : (t - t0) / (t1 - t0);
      if (ease) k = ease(k);
      return lerp(v0, v1, k);
    }
  }
  return keys[keys.length - 1][1];
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function mix(c1, c2, k) { return c1.map((v, i) => Math.round(lerp(v, c2[i], k))); }
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
// blend pose objects
function blendP(a, b, k) { const o = {}; for (const key in a) o[key] = typeof a[key] === 'number' && typeof b[key] === 'number' ? lerp(a[key], b[key], k) : (k < .5 ? a[key] : b[key]); for (const key in b) if (!(key in o)) o[key] = b[key]; return o; }

// ---------- particles (stateless) ----------
function burst(c, x, y, age, n, seed, col, spd = 120, g = 260, size = 3, life = .8, shape = 'dot') {
  if (age < 0 || age > life) return;
  const r = rng(seed);
  c.save();
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, v = spd * (.3 + r() * .7);
    const px = x + Math.cos(a) * v * age, py = y + Math.sin(a) * v * age - 40 * age + .5 * g * age * age;
    c.globalAlpha = (1 - age / life);
    c.fillStyle = Array.isArray(col) ? col[i % col.length] : col;
    const sz = size * (.5 + r());
    if (shape === 'chunk') { c.save(); c.translate(px, py); c.rotate(r() * 6 + age * 8); c.fillRect(-sz, -sz * .8, sz * 2, sz * 1.6); c.restore(); }
    else if (shape === 'spark') { const vx = Math.cos(a), vy = Math.sin(a) + g * age / Math.max(1, v); c.strokeStyle = c.fillStyle; c.lineWidth = sz * .5; c.beginPath(); c.moveTo(px, py); c.lineTo(px - vx * sz * 4, py - vy * sz * 4); c.stroke(); }
    else { c.beginPath(); c.arc(px, py, sz, 0, 7); c.fill(); }
  }
  c.restore();
}
// star flash (white spikes), like a hard hit
function starFlash(c, x, y, age, s = 1, life = .3, col = '255,255,255') {
  if (age < 0 || age > life) return;
  const k = age / life, a = 1 - k;
  c.save(); c.translate(x, y); c.scale(s, s); c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(0, 0, 1, 0, 0, 60); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, 60, 0, 7); c.fill();
  c.fillStyle = `rgba(${col},${a})`;
  for (let i = 0; i < 9; i++) {
    const an = i / 9 * TAU + hash(i + Math.floor(x)) * .5, L = (22 + 40 * hash(i * 3.1 + Math.floor(y))) * (.6 + .6 * easeOut(clamp(k * 3)));
    c.save(); c.rotate(an); c.beginPath(); c.moveTo(0, -2.4); c.lineTo(L, 0); c.lineTo(0, 2.4); c.closePath(); c.fill(); c.restore();
  }
  c.beginPath(); c.arc(0, 0, 9 * a + 2, 0, 7); c.fill();
  c.restore();
}
// soft dust puff
function dustPuff(c, x, y, age, s = 1, life = .9, seed = 1, col = '200,205,220') {
  if (age < 0 || age > life) return;
  const k = age / life, r = rng(seed);
  c.save();
  for (let i = 0; i < 9; i++) {
    const dx = (r() - .5) * 2, sp = 40 + r() * 80;
    const px = x + dx * sp * easeOut(k) * s, py = y - (r() * 30 + 10) * easeOut(k) * s;
    const rad0 = (8 + r() * 12) * s * (.6 + k);
    c.fillStyle = `rgba(${col},${.35 * (1 - k)})`;
    c.beginPath(); c.arc(px, py, rad0, 0, 7); c.fill();
  }
  c.restore();
}

// ---------- MAN RIG ----------
// angles in degrees: 0 = straight down, positive = forward (toward facing dir)
const MR = { head: 7.4, torso: 31, thigh: 21, shin: 21, uarm: 15.5, farm: 15 };
function vd(a) { return [Math.sin(rad(a)), Math.cos(rad(a))]; }
function manGeom(P) {
  const leg = (u, k) => { const a = vd(u), b = vd(u + k); const kn = [a[0] * MR.thigh, a[1] * MR.thigh]; return [kn, [kn[0] + b[0] * MR.shin, kn[1] + b[1] * MR.shin]]; };
  const lL = leg(P.lu, P.lk), lR = leg(P.ru, P.rk);
  const neck = [Math.sin(rad(P.lean)) * MR.torso, -Math.cos(rad(P.lean)) * MR.torso];
  const hd = P.lean + (P.ht || 0);
  const head = [neck[0] + Math.sin(rad(hd)) * (MR.head + 2.6), neck[1] - Math.cos(rad(hd)) * (MR.head + 2.6)];
  const sh = [neck[0] * .93, neck[1] * .93];
  const arm = (u, e) => { const a = vd(u + P.lean), b = vd(u + P.lean + e); const el = [sh[0] + a[0] * MR.uarm, sh[1] + a[1] * MR.uarm]; return [el, [el[0] + b[0] * MR.farm, el[1] + b[1] * MR.farm]]; };
  const aL = arm(P.alu, P.ale), aR = arm(P.aru, P.are);
  const footY = Math.max(lL[1][1], lR[1][1]);
  return { lL, lR, neck, head, sh, aL, aR, footY };
}
const PB = { lean: 0, ht: 0, lu: 5, lk: -3, ru: -5, rk: -3, alu: 10, ale: 12, aru: -8, are: 10, rot: 0 };
const PP = o => Object.assign({}, PB, o);
// transform a rig-local point to world (for props / hand positions)
function manXform(x, y, s, P, o, pt) {
  const g = manGeom(P); const dir = o.dir || 1;
  const hipY = o.anchor === 'hip' ? 0 : -g.footY;
  const r = rad(P.rot || 0), cr = Math.cos(r), sr = Math.sin(r);
  const px = pt[0] * cr - pt[1] * sr, py = pt[0] * sr + pt[1] * cr;
  return [x + dir * px * s, y + (hipY + (P.yOff || 0) + py) * s];
}
// draw: (x, y) = ground under feet (anchor 'feet') or hip (anchor 'hip')
function drawMan(c, x, y, s, P, o = {}) {
  const g = manGeom(P);
  const dir = o.dir || 1;
  c.save();
  c.translate(x, y); c.scale(s * dir, s);
  if (o.anchor !== 'hip') c.translate(0, -g.footY);
  c.translate(0, P.yOff || 0);
  c.rotate(rad(P.rot || 0));
  c.lineCap = 'round'; c.lineJoin = 'round';
  const col = o.col || '#ffffff', far = o.far || col;
  const W = o.w || 3.3;
  const line = (pts, w) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.lineWidth = w; c.stroke(); };
  const hip = [0, 0];
  // trails (motion ghosts)
  if (o.ghosts) for (const gh of o.ghosts) {
    const gg = manGeom(gh.P); c.globalAlpha = gh.a; c.strokeStyle = col;
    for (const sg of [[gg.sh, gg.aL[0], gg.aL[1]], [gg.sh, gg.aR[0], gg.aR[1]], [hip, gg.lL[0], gg.lL[1]], [hip, gg.lR[0], gg.lR[1]]]) line(sg, W);
    c.globalAlpha = 1;
  }
  if (o.outline) { // dark outline pass for readability
    c.strokeStyle = o.outline;
    for (const sg of [[g.sh, g.aL[0], g.aL[1]], [hip, g.lL[0], g.lL[1]], [hip, g.neck], [hip, g.lR[0], g.lR[1]], [g.sh, g.aR[0], g.aR[1]]]) line(sg, W + 2.2);
    c.fillStyle = o.outline; c.beginPath(); c.arc(g.head[0], g.head[1], MR.head + 1.1, 0, 7); c.fill();
  }
  if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = o.glowBlur || 12; }
  if (o.backProp) o.backProp(c, g);
  c.strokeStyle = far; line([g.sh, g.aL[0], g.aL[1]], W); line([hip, g.lL[0], g.lL[1]], W);
  c.strokeStyle = col; line([hip, g.neck], W + .4); line([hip, g.lR[0], g.lR[1]], W);
  c.fillStyle = col; c.beginPath(); c.arc(g.head[0], g.head[1], MR.head, 0, 7); c.fill();
  if (o.hat === 'hardhat') { c.save(); c.translate(g.head[0], g.head[1]); c.rotate(rad(P.lean + (P.ht || 0))); c.fillStyle = '#ffcf2e'; c.beginPath(); c.arc(0, -1.5, MR.head + 1.2, Math.PI, 0); c.lineTo(MR.head + 4, -1.5); c.closePath(); c.fill(); c.fillStyle = '#fff6b0'; c.shadowColor = '#ffe36a'; c.shadowBlur = 10; c.beginPath(); c.arc(4, -5, 2.2, 0, 7); c.fill(); c.restore(); }
  if (o.frontProp) o.frontProp(c, g);
  c.strokeStyle = col; line([g.sh, g.aR[0], g.aR[1]], W);
  c.shadowBlur = 0;
  if (o.handProp) o.handProp(c, g);
  c.restore();
  return g;
}

// ---------- props held in hands ----------
function drawBriefcase(c, x, y, s, glow, open = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (glow > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const gg = c.createRadialGradient(0, 4, 1, 0, 4, 30); gg.addColorStop(0, `rgba(255,214,90,${.55 * glow})`); gg.addColorStop(1, 'rgba(255,214,90,0)'); c.fillStyle = gg; c.beginPath(); c.arc(0, 4, 30, 0, 7); c.fill(); c.restore(); }
  c.strokeStyle = '#c9a04a'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-3.5, -1); c.lineTo(-3.5, -4); c.lineTo(3.5, -4); c.lineTo(3.5, -1); c.stroke();
  c.fillStyle = '#2a211a'; rr(c, -9, -1, 18, 13, 2); c.fill();
  c.strokeStyle = '#d7ad52'; c.lineWidth = 1.1; rr(c, -9, -1, 18, 13, 2); c.stroke();
  c.fillStyle = '#e8bf5c'; c.beginPath(); c.arc(0, 5.5, 3.4, 0, 7); c.fill();
  c.fillStyle = '#2a211a'; c.font = 'bold 5.5px Oswald'; c.textAlign = 'center'; c.fillText('$', 0, 7.6);
  c.fillStyle = '#e8bf5c'; c.fillRect(-8, 1.5, 2, 2); c.fillRect(6, 1.5, 2, 2);
  if (open > 0) { c.fillStyle = 'rgba(120,230,140,.9)'; c.save(); c.translate(0, -1); c.rotate(-open * 1.2); c.fillStyle = '#2a211a'; c.fillRect(-9, -2, 18, 3); c.restore(); }
  c.restore();
}
function drawHammer(c, x, y, ang, s = 1) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  c.strokeStyle = '#8a6a48'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, 0); c.lineTo(30, 0); c.stroke();
  c.fillStyle = '#5c6270'; c.strokeStyle = '#2a2e38'; c.lineWidth = 1; rr(c, 27, -8, 11, 16, 1.5); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(28, -7, 3, 14);
  c.restore();
}
function drawPick(c, x, y, ang, s = 1) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  c.strokeStyle = '#8a6a48'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-4, 0); c.lineTo(24, 0); c.stroke();
  c.strokeStyle = '#9aa2b0'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(22, -10); c.quadraticCurveTo(26, 0, 22, 10); c.stroke();
  c.restore();
}
// banknote
function drawBill(c, x, y, a, s = 1, alpha = 1) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s * (.4 + .6 * Math.abs(Math.cos(a * 3))));
  c.globalAlpha *= alpha; c.fillStyle = '#7fd58e'; c.fillRect(-5, -2.6, 10, 5.2); c.fillStyle = '#3f9a52'; c.fillRect(-1.6, -1.6, 3.2, 3.2);
  c.restore();
}
function drawCoin(c, x, y, a, s = 1) {
  c.save(); c.translate(x, y); c.scale(s * Math.max(.2, Math.abs(Math.cos(a))), s);
  c.fillStyle = '#ffcf4a'; c.beginPath(); c.arc(0, 0, 4.2, 0, 7); c.fill(); c.strokeStyle = '#a07415'; c.lineWidth = 1; c.stroke();
  c.restore();
}
