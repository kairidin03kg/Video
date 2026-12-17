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
function seg(t, segs) {
  for (const s of segs) if (t >= s[0] && t < s[1]) return { a: s[2], o: s[3] || {}, t0: s[0], t1: s[1], lt: t - s[0], k: (t - s[0]) / (s[1] - s[0]) };
  const s = segs[segs.length - 1]; return { a: s[2], o: s[3] || {}, t0: s[0], t1: s[1], lt: t - s[0], k: 1 };
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function mix(c1, c2, k) { return c1.map((v, i) => Math.round(lerp(v, c2[i], k))); }
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

// ---------- WOLF (vector, faces right) ----------
// origin = ground point under the chest. ~300 long, ~165 tall at s=1.
// p: {ph gait phase, run 0..1, jaw 0..1, lie 0..1, lunge, swipe 0..1, head pitch deg, eyes:'angry'|'closed'|'happy'|'confused'|'shock', tongue, wag, glow:color, tint}
const WOLF = {
  dark: [52, 56, 66], mid: [96, 102, 114], light: [168, 172, 180], belly: [196, 198, 204], line: '#14161b',
};
function wolfLeg(c, hip, a1, a2, a3, L1, L2, L3, w1, w2, col, paw = 1) {
  const v = a => [Math.sin(rad(a)), Math.cos(rad(a))];
  const k = [hip[0] + v(a1)[0] * L1, hip[1] + v(a1)[1] * L1];
  const an = [k[0] + v(a2)[0] * L2, k[1] + v(a2)[1] * L2];
  const ft = [an[0] + v(a3)[0] * L3, an[1] + v(a3)[1] * L3];
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = WOLF.line;
  c.lineWidth = w1 + 5; c.beginPath(); c.moveTo(hip[0], hip[1]); c.lineTo(k[0], k[1]); c.stroke();
  c.lineWidth = w2 + 5; c.beginPath(); c.moveTo(k[0], k[1]); c.lineTo(an[0], an[1]); c.lineTo(ft[0], ft[1]); c.stroke();
  c.strokeStyle = col;
  c.lineWidth = w1; c.beginPath(); c.moveTo(hip[0], hip[1]); c.lineTo(k[0], k[1]); c.stroke();
  c.lineWidth = w2; c.beginPath(); c.moveTo(k[0], k[1]); c.lineTo(an[0], an[1]); c.lineTo(ft[0], ft[1]); c.stroke();
  // paw + claws
  c.fillStyle = col; c.strokeStyle = WOLF.line; c.lineWidth = 2.5;
  c.beginPath(); c.ellipse(ft[0] + 5 * paw, ft[1] - 2, 11, 6.5, 0, 0, 7); c.fill(); c.stroke();
  c.strokeStyle = '#eee8dc'; c.lineWidth = 2;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(ft[0] + 9 + i * 3, ft[1] + 1 - i * 2); c.lineTo(ft[0] + 15 + i * 3, ft[1] + 3 - i * 2); c.stroke(); }
  return ft;
}
function furPath(c, pts, amp, n, seed) {
  // jagged fur edge through points (polyline), tufts pointing outward (left of travel direction)
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = dy / L, ny = -dx / L;
    for (let k = 1; k <= n; k++) {
      const u = (k - .5) / n, u2 = k / n;
      const a = amp * (.6 + .8 * hash(seed + i * 31 + k));
      c.lineTo(x0 + dx * u - nx * a, y0 + dy * u - ny * a);
      c.lineTo(x0 + dx * u2, y0 + dy * u2);
    }
  }
}
function drawWolf(c, x, gy, s, p) {
  const t = p.t || 0;
  const run = p.run || 0, ph = (p.ph || 0) * Math.PI * 2;
  const lie = p.lie || 0;
  c.save(); c.translate(x, gy); c.scale(s * (p.dir || 1), s);
  if (p.alpha !== undefined) c.globalAlpha *= p.alpha;
  const bob = -Math.abs(Math.sin(ph)) * 7 * run + Math.sin(t * 2.2) * 1.5 * (1 - run);
  const stretch = Math.sin(ph) * 8 * run;
  const lieY = lie * 52;
  c.translate(0, bob + lieY);
  c.rotate(rad(p.tilt || 0));
  if (p.glow) { c.shadowColor = p.glow; c.shadowBlur = 30; }
  const body = p.tint ? p.tint : WOLF;
  // anchors
  const sh = [22 + stretch * .5, -104]; // shoulder
  const hp = [-92 - stretch * .5, -96]; // hip
  // ---- far legs ----
  const g = Math.sin(ph), g2 = Math.sin(ph + 1.3);
  const farCol = rgb(mix(body.dark, [0, 0, 0], .3));
  if (lie < .5) {
    wolfLeg(c, [hp[0] + 8, hp[1] + 10], -5 + 42 * g * run + 20, 42 - 50 * g2 * run - 10, -30 * run, 40, 46, 24, 24, 13, farCol);
    wolfLeg(c, [sh[0] - 6, sh[1] + 24], 12 - 46 * g * run + (p.swipe ? -10 : 0), -8 + 30 * g2 * run, 0, 42, 42, 20, 19, 13, farCol);
  } else {
    wolfLeg(c, [hp[0] + 12, hp[1] + 30], 80, -80, -10, 30, 34, 10, 20, 12, farCol);
    wolfLeg(c, [sh[0] + 4, sh[1] + 42], 80, 85, 90, 26, 34, 10, 16, 11, farCol);
  }
  // ---- tail ----
  const wag = Math.sin(t * (p.wag ? 14 : 3)) * (p.wag ? 18 : 6) + run * Math.sin(ph) * 10;
  c.save(); c.translate(hp[0] - 26, hp[1] - 10); c.rotate(rad(-24 + wag - lie * 40));
  const tg = c.createLinearGradient(0, -20, -90, 20); tg.addColorStop(0, rgb(body.mid)); tg.addColorStop(1, rgb(body.dark));
  c.fillStyle = tg; c.strokeStyle = WOLF.line; c.lineWidth = 3.5;
  c.beginPath(); c.moveTo(10, -16);
  furPath(c, [[10, -16], [-36, -30], [-80, -20], [-104, 4]], 7, 3, 3);
  c.quadraticCurveTo(-74, 26, -30, 18); c.quadraticCurveTo(-6, 14, 10, 12); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = rgb(body.light, .9); c.beginPath(); c.moveTo(-84, -4); c.quadraticCurveTo(-104, 2, -102, 8); c.quadraticCurveTo(-90, 6, -80, 2); c.fill();
  c.restore();
  // ---- body ----
  const bg = c.createLinearGradient(0, -160, 0, -50);
  bg.addColorStop(0, rgb(mix(body.dark, [0, 0, 0], .2))); bg.addColorStop(.4, rgb(body.mid)); bg.addColorStop(1, rgb(body.belly));
  c.fillStyle = bg; c.strokeStyle = WOLF.line; c.lineWidth = 4;
  c.beginPath();
  const top = [[-128, -86], [-118, -112], [-70, -120], [-24, -140], [14, -160], [50, -156]];
  c.moveTo(top[0][0], top[0][1]);
  furPath(c, top, 10, 3, 11);
  // chest ruff
  c.lineTo(70, -118);
  for (let i = 0; i < 5; i++) { c.lineTo(62 - i * 5, -108 + i * 12); c.lineTo(72 - i * 6, -100 + i * 12); }
  c.lineTo(38, -54);
  const bel = [[38, -54], [-10, -60], [-60, -66], [-112, -58], [-128, -86]];
  furPath(c, bel, 6, 3, 23);
  c.closePath(); c.fill(); c.stroke();
  c.shadowBlur = 0;
  // chest light patch
  c.fillStyle = rgb(body.belly, .55); c.beginPath(); c.moveTo(66, -112); c.quadraticCurveTo(30, -100, 34, -60); c.lineTo(48, -62); c.quadraticCurveTo(58, -90, 66, -112); c.fill();
  // fur strokes
  c.strokeStyle = rgb(body.light, .45); c.lineWidth = 2;
  for (let i = 0; i < 8; i++) { const fx = -116 + i * 20, fy = -104 + Math.sin(i * 1.7) * 6 - (i > 4 ? (i - 4) * 8 : 0); c.beginPath(); c.moveTo(fx, fy); c.quadraticCurveTo(fx + 6, fy + 8, fx + 2, fy + 18); c.stroke(); }
  c.strokeStyle = rgb(mix(body.dark, [0, 0, 0], .3), .8); c.lineWidth = 2.6;
  for (let i = 0; i < 7; i++) { const fx = -104 + i * 22, fy = -118 - (i > 3 ? (i - 3) * 9 : 0); c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + 10, fy + 10); c.stroke(); }
  // haunch (near thigh)
  const hg2 = c.createRadialGradient(hp[0] - 6, hp[1] - 14, 4, hp[0], hp[1], 40);
  hg2.addColorStop(0, rgb(body.mid)); hg2.addColorStop(1, rgb(mix(body.dark, [0, 0, 0], .1)));
  c.save(); c.translate(hp[0], hp[1] + 4); c.rotate(rad(-25 + (lie < .5 ? -30 * Math.sin(ph) * run : 30)));
  c.fillStyle = hg2; c.strokeStyle = WOLF.line; c.lineWidth = 3.5; c.beginPath(); c.ellipse(0, 6, 26, 36, 0, 0, 7); c.fill(); c.stroke(); c.restore();
  // ---- near legs ----
  const nearCol = rgb(body.mid);
  if (lie < .5) {
    wolfLeg(c, [hp[0] - 2, hp[1] + 18], -15 - 42 * g * run + 20, 48 + 50 * g2 * run - 10, 30 * run * g, 38, 48, 24, 24, 14, nearCol);
    const sw = p.swipe || 0;
    wolfLeg(c, [sh[0] + 4, sh[1] + 26], 6 + 46 * g * run + sw * 115, -10 - 30 * g2 * run + sw * 40, sw * 70, 44, 44, 20, 22, 14, nearCol);
  } else {
    wolfLeg(c, [hp[0] + 2, hp[1] + 36], 80, -85, -10, 32, 36, 10, 22, 13, nearCol);
    wolfLeg(c, [sh[0] + 10, sh[1] + 46], 85, 88, 90, 30, 40, 10, 17, 12, nearCol);
  }
  // shoulder fur over near leg
  c.fillStyle = rgb(body.mid); c.strokeStyle = WOLF.line; c.lineWidth = 3;
  c.beginPath(); c.moveTo(sh[0] - 16, sh[1] - 6); c.quadraticCurveTo(sh[0] + 10, sh[1] - 18, sh[0] + 24, sh[1] + 4);
  for (let i = 0; i < 3; i++) { c.lineTo(sh[0] + 18 - i * 10, sh[1] + 30 - i * 2); c.lineTo(sh[0] + 14 - i * 10, sh[1] + 20); }
  c.closePath(); c.fill(); c.stroke();
  // neck ruff
  { const nx = sh[0] + 36 + (p.lunge || 0) * 20, ny = -132 + lie * 60;
    c.fillStyle = rgb(body.mid); c.strokeStyle = WOLF.line; c.lineWidth = 3.5; c.beginPath(); c.moveTo(nx - 40, ny - 20);
    furPath(c, [[nx - 40, ny - 20], [nx - 6, ny - 34], [nx + 18, ny - 14]], 8, 2, 41); c.lineTo(nx + 22, ny + 26);
    for (let i = 0; i < 3; i++) { c.lineTo(nx + 10 - i * 10, ny + 40); c.lineTo(nx + 4 - i * 10, ny + 30); } c.closePath(); c.fill(); c.stroke(); }
  // ---- head ----
  const hx = sh[0] + 46 + (p.lunge || 0) * 34, hy = -140 + lie * 70 + (p.lunge || 0) * 10;
  c.save(); c.translate(hx, hy); c.rotate(rad((p.pitch || 0) + lie * 14 + (p.lunge || 0) * 6)); c.scale(1.18, 1.18);
  drawWolfHead(c, p, body);
  c.restore();
  c.restore();
}
function drawWolfHead(c, p, body) {
  const t = p.t || 0, jaw = clamp(p.jaw || 0, 0, 1.9);
  const jawA = rad(8 + jaw * 34);
  c.lineJoin = 'round'; c.lineCap = 'round';
  // far ear
  c.fillStyle = rgb(mix(body.dark, [0, 0, 0], .3)); c.strokeStyle = WOLF.line; c.lineWidth = 3.5;
  c.beginPath(); c.moveTo(-14, -26); c.lineTo(-6, -68 + Math.sin(t * 3) * 2); c.lineTo(10, -30); c.closePath(); c.fill(); c.stroke();
  // lower jaw (rotates)
  c.save(); c.translate(12, 10); c.rotate(jawA);
  c.fillStyle = '#7a1420'; c.beginPath(); c.moveTo(0, -6); c.lineTo(78, -8); c.lineTo(76, 2); c.lineTo(0, 10); c.fill();
  // lower teeth
  c.fillStyle = '#f6f2e8'; c.strokeStyle = WOLF.line; c.lineWidth = 1.5;
  for (let i = 0; i < 6; i++) { const tx = 14 + i * 11; const h = i === 5 ? 15 : 8; c.beginPath(); c.moveTo(tx, -5); c.lineTo(tx + 4, -5 - h); c.lineTo(tx + 8, -5); c.closePath(); c.fill(); c.stroke(); }
  const lj = c.createLinearGradient(0, 0, 0, 18); lj.addColorStop(0, rgb(body.mid)); lj.addColorStop(1, rgb(body.belly));
  c.fillStyle = lj; c.strokeStyle = WOLF.line; c.lineWidth = 3.5;
  c.beginPath(); c.moveTo(-6, -2); c.lineTo(80, -4); c.quadraticCurveTo(86, 2, 78, 10); c.lineTo(10, 18); c.quadraticCurveTo(-10, 16, -6, -2); c.fill(); c.stroke();
  if (p.blood) { c.fillStyle = `rgba(190,8,28,${.8 * p.blood})`; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(20 + i * 13, -6 + (i % 2) * 2, 6, 3.2, 0, 0, 7); c.fill(); } }
  if (p.tongue) { c.fillStyle = '#e0566a'; c.strokeStyle = WOLF.line; c.lineWidth = 2.5; c.beginPath(); c.moveTo(40, -2); c.quadraticCurveTo(78, -4, 84 + Math.sin(t * 20) * 3, 14 + p.tongue * 16); c.quadraticCurveTo(80, 30 + p.tongue * 10, 68, 20); c.quadraticCurveTo(62, 6, 40, 6); c.fill(); c.stroke(); }
  c.restore();
  // mouth interior behind upper jaw
  if (jaw > .05) { c.fillStyle = '#3a060c'; c.beginPath(); c.moveTo(10, 8); c.lineTo(86, 2); c.lineTo(12 + Math.cos(jawA) * 70, 10 + Math.sin(jawA) * 70); c.closePath(); c.fill(); }
  // skull + snout (upper)
  const hg = c.createLinearGradient(0, -40, 0, 20); hg.addColorStop(0, rgb(body.dark)); hg.addColorStop(.6, rgb(body.mid)); hg.addColorStop(1, rgb(body.light));
  c.fillStyle = hg; c.strokeStyle = WOLF.line; c.lineWidth = 4;
  c.beginPath();
  c.moveTo(-34, 18);
  c.lineTo(-40, 4); c.lineTo(-34, -6); c.lineTo(-42, -14); c.lineTo(-30, -22); // cheek fur
  c.quadraticCurveTo(-20, -46, 10, -40); // forehead
  c.quadraticCurveTo(40, -34, 62, -18); // brow to snout bridge
  c.quadraticCurveTo(84, -12, 96, -8); // snout top
  c.quadraticCurveTo(102, -2, 96, 4); // nose tip
  c.lineTo(20, 10); c.lineTo(-6, 20); c.quadraticCurveTo(-20, 26, -34, 18);
  c.closePath(); c.fill(); c.stroke();
  // upper teeth
  c.fillStyle = '#f6f2e8'; c.strokeStyle = WOLF.line; c.lineWidth = 1.5;
  for (let i = 0; i < 7; i++) { const tx = 22 + i * 10; const h = i === 5 ? 16 : 7 + (i % 2) * 2; c.beginPath(); c.moveTo(tx, 5 - i * .6); c.lineTo(tx + 4, 5 + h - i * .6); c.lineTo(tx + 8, 5 - i * .6); c.closePath(); c.fill(); c.stroke(); }
  // gum line
  c.strokeStyle = '#9b1a28'; c.lineWidth = 3; c.beginPath(); c.moveTo(18, 7); c.lineTo(92, 3); c.stroke();
  if (p.blood) {
    const b = p.blood;
    c.fillStyle = `rgba(200,10,30,${.85 * b})`;
    for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(26 + i * 10, 8 + (i % 2) * 2, 5.5, 3, 0, 0, 7); c.fill(); }
    for (let i = 0; i < 6; i++) {
      const ph = (t * (1.1 + hash(i * 7.3) * .9) + hash(i * 3.1)) % 1, x = 24 + i * 12 + hash(i) * 4;
      const len = (5 + 22 * ph) * b, r = 2 + 1.8 * ph;
      c.strokeStyle = `rgba(185,6,26,${.95 * b})`; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, 9); c.lineTo(x, 9 + len); c.stroke();
      c.fillStyle = `rgba(205,12,32,${.95 * b})`; c.beginPath(); c.arc(x, 9 + len, r, 0, 7); c.fill();
    }
  }
  if (p.drool && jaw > .4) { c.strokeStyle = 'rgba(235,240,255,.55)'; c.lineWidth = 1.4; for (let i = 0; i < 3; i++) { const x = 34 + i * 18, sag = 10 + jaw * 26 + Math.sin(t * 9 + i) * 4; c.beginPath(); c.moveTo(x, 9); c.quadraticCurveTo(x + 4, 9 + sag, x + 8 + i * 2, 12 + Math.sin(jawA) * (x - 10) * .9); c.stroke(); } }
  if (p.detail) {
    c.strokeStyle = 'rgba(18,20,26,.55)'; c.lineWidth = 2;
    for (let i = 0; i < 9; i++) { const fx = -26 + i * 9, fy = -30 + Math.abs(i - 3) * 2.5; c.beginPath(); c.moveTo(fx, fy); c.quadraticCurveTo(fx + 5, fy + 6, fx + 3, fy + 12); c.stroke(); }
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-30 + i * 6, -2 + i * 3); c.lineTo(-18 + i * 6, 4 + i * 3); c.stroke(); }
    c.strokeStyle = p.rim || 'rgba(170,195,255,.65)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-28, -24); c.quadraticCurveTo(-18, -44, 10, -39); c.quadraticCurveTo(40, -33, 62, -17); c.quadraticCurveTo(84, -11, 95, -7); c.stroke();
    c.strokeStyle = 'rgba(140,20,30,.8)'; c.lineWidth = 2.4; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(30 + i * 7, -28 + i); c.lineTo(38 + i * 7, -12 + i); c.stroke(); }
  }
  // nose
  c.fillStyle = '#121318'; c.beginPath(); c.ellipse(96, -6, 9, 7, .2, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(94, -9, 3, 1.6, .2, 0, 7); c.fill();
  // snarl wrinkles
  c.strokeStyle = rgb(body.dark); c.lineWidth = 2.2;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(48 + i * 9, -20 + i * 2); c.quadraticCurveTo(52 + i * 9, -14, 50 + i * 9, -8); c.stroke(); }
  // light muzzle
  c.fillStyle = rgb(body.belly, .9); c.beginPath(); c.moveTo(30, 6); c.quadraticCurveTo(60, -6, 90, 2); c.lineTo(20, 10); c.fill();
  // eye
  const ex = 18, ey = -20;
  const eyes = p.eyes || 'angry';
  if (eyes === 'closed') { c.strokeStyle = WOLF.line; c.lineWidth = 3; c.beginPath(); c.arc(ex, ey, 7, .3, Math.PI - .3); c.stroke(); }
  else if (eyes === 'happy') { c.strokeStyle = WOLF.line; c.lineWidth = 3.5; c.beginPath(); c.arc(ex, ey + 4, 7, Math.PI + .4, -.4); c.stroke(); }
  else {
    const big = eyes === 'shock' ? 1.35 : eyes === 'confused' ? 1.15 : 1;
    c.fillStyle = p.eyeCol || '#ffd23a'; c.shadowColor = p.eyeCol || '#ffb000'; c.shadowBlur = 14;
    c.beginPath(); c.ellipse(ex, ey, 9 * big, 6.5 * big, -.15, 0, 7); c.fill(); c.shadowBlur = 0;
    c.strokeStyle = WOLF.line; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#111'; c.beginPath(); c.ellipse(ex + 2, ey, 2.4 * big, 5 * big, 0, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + 4, ey - 3, 1.6, 0, 7); c.fill();
    if (eyes === 'angry') { c.strokeStyle = WOLF.line; c.lineWidth = 5; c.beginPath(); c.moveTo(ex - 13, ey - 13); c.lineTo(ex + 13, ey - 6); c.stroke(); }
    if (eyes === 'confused') { c.strokeStyle = WOLF.line; c.lineWidth = 4; c.beginPath(); c.moveTo(ex - 10, ey - 12); c.quadraticCurveTo(ex, ey - 20, ex + 12, ey - 12); c.stroke(); }
  }
  // near ear
  c.fillStyle = rgb(body.dark); c.strokeStyle = WOLF.line; c.lineWidth = 3.5;
  const ew = Math.sin(t * 3 + 1) * 2 - (p.earsBack || 0) * 22;
  c.beginPath(); c.moveTo(-24, -22); c.lineTo(-24 + ew * .4, -72 + Math.abs(ew) * .5); c.lineTo(0, -34); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#c98a8a'; c.beginPath(); c.moveTo(-19, -28); c.lineTo(-21 + ew * .4, -60 + Math.abs(ew) * .5); c.lineTo(-6, -34); c.closePath(); c.fill();
}

// ---------- STICKMAN ----------
const SR = 8.5, ST = 25, SU = 14, SL = 14, SAU = 12, SAL = 12;
function vd(a) { return [Math.sin(rad(a)), Math.cos(rad(a))]; }
function stickGeom(p) {
  const hip = [0, 0];
  const leg = (u, k) => { const a = vd(u), b = vd(u + k); const kn = [a[0] * SU, a[1] * SU]; return [kn, [kn[0] + b[0] * SL, kn[1] + b[1] * SL]]; };
  const lL = leg(p.lu, p.lk), lR = leg(p.ru, p.rk);
  const neck = [Math.sin(rad(p.lean)) * ST, -Math.cos(rad(p.lean)) * ST];
  const head = [neck[0] + Math.sin(rad(p.lean + (p.ht || 0))) * (SR + 1.5), neck[1] - Math.cos(rad(p.lean + (p.ht || 0))) * (SR + 1.5)];
  const sh = [neck[0] * .88, neck[1] * .88];
  const arm = (u, e) => { const a = vd(u + p.lean), b = vd(u + p.lean + e); const el = [sh[0] + a[0] * SAU, sh[1] + a[1] * SAU]; return [el, [el[0] + b[0] * SAL, el[1] + b[1] * SAL]]; };
  const aL = arm(p.alu, p.ale), aR = arm(p.aru, p.are);
  const hipH = Math.max(lL[1][1], lR[1][1]);
  return { hip, lL, lR, neck, head, sh, aL, aR, hipH };
}
const SBASE = { lean: 0, lu: 4, lk: 0, ru: -4, rk: 0, alu: 14, ale: 8, aru: -12, are: -6, ht: 0 };
function SP(o) { return Object.assign({}, SBASE, o); }
// returns world-space points (after transform) of hands/head for props
function drawStick(c, x, gy, p, o = {}) {
  const g = stickGeom(p);
  const s = o.scale || 1, dir = o.dir || 1;
  c.save();
  c.translate(x, gy); c.scale(s * dir, s);
  if (p.lying) c.translate(0, -5); else if (!p.seat) c.translate(0, -g.hipH);
  c.translate(0, p.yOff || 0);
  c.rotate(rad(p.rot || 0));
  const col = o.color || '#ffffff';
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = o.glowBlur || 16; }
  const line = (pts, w) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.lineWidth = w; c.stroke(); };
  const W = o.w || 4.6;
  if (o.ghosts) {
    const ga = c.globalAlpha;
    for (const gh of o.ghosts) {
      const gg = stickGeom(gh.p); c.strokeStyle = gh.col; c.globalAlpha = ga * gh.a;
      const segs = [[gg.sh, gg.aL[0], gg.aL[1]], [gg.sh, gg.aR[0], gg.aR[1]]];
      if (gh.legs) segs.push([gg.hip, gg.lL[0], gg.lL[1]], [gg.hip, gg.lR[0], gg.lR[1]]);
      for (const sg of segs) line(sg, W * 1.05);
    }
    c.globalAlpha = ga;
  }
  // dark outline pass for readability
  c.strokeStyle = 'rgba(10,8,6,.55)';
  for (const seg of [[g.sh, g.aL[0], g.aL[1]], [g.hip, g.lL[0], g.lL[1]], [g.hip, g.neck], [g.hip, g.lR[0], g.lR[1]], [g.sh, g.aR[0], g.aR[1]]]) line(seg, W + 2.4);
  c.fillStyle = 'rgba(10,8,6,.55)'; c.beginPath(); c.arc(g.head[0], g.head[1], SR + 1.2, 0, 7); c.fill();
  // far limbs (slightly grey)
  if (o.prop) drawProp(c, o.prop, g, 'back', o);
  c.strokeStyle = o.glow ? col : (o.far || '#d6d6de');
  line([g.sh, g.aL[0], g.aL[1]], W); line([g.hip, g.lL[0], g.lL[1]], W);
  c.strokeStyle = col;
  line([g.hip, g.neck], W + .6);
  line([g.hip, g.lR[0], g.lR[1]], W);
  c.fillStyle = col; c.beginPath(); c.arc(g.head[0], g.head[1], SR, 0, 7); c.fill();
  c.shadowBlur = 0;
  // accents (bandage stripes etc.)
  if (o.stripes) { c.strokeStyle = o.stripes; c.lineWidth = W * .55; for (const sg of [[g.sh, g.aR[0]], [g.aR[0], g.aR[1]], [g.hip, g.lR[0]]]) { for (let k = .25; k < 1; k += .3) { const px = lerp(sg[0][0], sg[1][0], k), py = lerp(sg[0][1], sg[1][1], k); c.beginPath(); c.moveTo(px - 2, py - 2); c.lineTo(px + 2, py + 2); c.stroke(); } } }
  // hat / headband
  if (o.hat) drawHat(c, o.hat, g, p, o);
  // face
  const ex = g.head[0] + 3.6, ey = g.head[1] - 1;
  const face = o.face || 'dot';
  if (face === 'x') { c.strokeStyle = '#222'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(ex - 2, ey - 2); c.lineTo(ex + 2, ey + 2); c.moveTo(ex + 2, ey - 2); c.lineTo(ex - 2, ey + 2); c.stroke(); }
  else if (face === 'red') { c.fillStyle = '#ff1f3a'; c.shadowColor = '#ff1f3a'; c.shadowBlur = 8; c.beginPath(); c.arc(ex, ey, 2.6, 0, 7); c.fill(); c.shadowBlur = 0; }
  else if (face === 'glow') { c.fillStyle = '#eaffef'; c.shadowColor = o.glow || '#39ff8a'; c.shadowBlur = 10; c.beginPath(); c.ellipse(ex, ey, 3, 1.4, 0, 0, 7); c.fill(); c.shadowBlur = 0; }
  else if (face === 'scared') { c.fillStyle = '#222'; c.beginPath(); c.arc(ex, ey - .5, 2.2, 0, 7); c.fill(); c.beginPath(); c.ellipse(ex - .5, ey + 4.6, 1.6, 2.2, 0, 0, 7); c.fill(); }
  else if (face === 'happy') { c.strokeStyle = '#222'; c.lineWidth = 1.4; c.beginPath(); c.arc(ex, ey + 1, 2, Math.PI + .3, -.3); c.stroke(); c.beginPath(); c.arc(ex - 1, ey + 3, 2.6, .3, Math.PI - .5); c.stroke(); }
  else if (face === 'crazy') { c.fillStyle = '#ff1f3a'; c.beginPath(); c.arc(ex, ey, 2.6, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + .6, ey - .6, .9, 0, 7); c.fill(); }
  else if (face === 'sleep') { c.strokeStyle = '#222'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(ex - 2, ey); c.lineTo(ex + 2, ey); c.stroke(); }
  else if (face === 'determined') { c.fillStyle = '#222'; c.beginPath(); c.arc(ex, ey, 1.7, 0, 7); c.fill(); c.strokeStyle = '#222'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(ex - 3, ey - 4); c.lineTo(ex + 3, ey - 2.4); c.stroke(); }
  else { c.fillStyle = '#222'; c.beginPath(); c.arc(ex, ey, 1.7, 0, 7); c.fill(); }
  if (o.wounds) { c.strokeStyle = '#d0102a'; c.lineWidth = 1.6; for (const [a, b] of [[g.hip, g.neck], [g.aR[0], g.aR[1]], [g.lL[0], g.lL[1]]]) { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; c.beginPath(); c.moveTo(mx - 3, my - 2); c.lineTo(mx + 3, my + 1); c.moveTo(mx - 2, my + 2); c.lineTo(mx + 3, my + 4); c.stroke(); } }
  if (o.bloodHead) { c.fillStyle = '#c80a20'; c.beginPath(); c.ellipse(g.head[0] + 1, g.head[1] - 4, 2.4, 1.6, .5, 0, 7); c.fill(); c.beginPath(); c.ellipse(g.head[0] - 3, g.head[1] + 2, 1.3, 1, 0, 0, 7); c.fill();
    const dl = 3 + ((o.t || 0) * 9 % 1) * 7; c.strokeStyle = '#c80a20'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(g.head[0] + 3, g.head[1]); c.lineTo(g.head[0] + 3, g.head[1] + dl); c.stroke(); }
  if (o.prop) drawProp(c, o.prop, g, 'front', o);
  c.restore();
  return g;
}
function drawHat(c, hat, g, p, o) {
  const [hx, hy] = g.head; const a = rad(p.lean + (p.ht || 0));
  c.save(); c.translate(hx, hy); c.rotate(a);
  if (hat === 'hardhat') {
    c.fillStyle = '#ff9a1f'; c.strokeStyle = '#3a1e05'; c.lineWidth = 1.4;
    c.beginPath(); c.arc(0, -2, 9.6, Math.PI, 0); c.lineTo(13, -2); c.lineTo(-11, -2); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fff6c0'; c.beginPath(); c.arc(6, -7, 2.6, 0, 7); c.fill();
    if (o.lamp) { c.globalCompositeOperation = 'lighter'; const lg = c.createLinearGradient(8, -7, 90, 6); lg.addColorStop(0, 'rgba(255,240,170,.55)'); lg.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = lg; c.beginPath(); c.moveTo(7, -8); c.lineTo(90, -26); c.lineTo(90, 26); c.closePath(); c.fill(); c.globalCompositeOperation = 'source-over'; }
  } else if (hat === 'cap') {
    c.fillStyle = '#2f8fff'; c.strokeStyle = '#06224a'; c.lineWidth = 1.4;
    c.beginPath(); c.arc(0, -2, 9.4, Math.PI, 0); c.lineTo(15, -1); c.lineTo(9, 0); c.closePath(); c.fill(); c.stroke();
  } else if (hat === 'headband') {
    c.strokeStyle = '#e8162e'; c.lineWidth = 3.2; c.beginPath(); c.arc(0, 0, 8.6, Math.PI + .5, -.2); c.stroke();
    c.lineWidth = 2.2; c.beginPath(); c.moveTo(-7, -4); c.quadraticCurveTo(-14, -2 + Math.sin((o.t || 0) * 20) * 3, -19, 2); c.moveTo(-7, -3); c.quadraticCurveTo(-13, 3 + Math.sin((o.t || 0) * 18) * 3, -17, 8); c.stroke();
  } else if (hat === 'clover') {
    c.translate(-2, -10); c.fillStyle = '#4fd06a'; c.strokeStyle = '#124d20'; c.lineWidth = 1;
    for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2 + .3); c.beginPath(); c.arc(0, -3.2, 2.6, 0, 7); c.fill(); c.stroke(); c.restore(); }
    c.strokeStyle = '#124d20'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(1, 5); c.stroke();
  } else if (hat === 'crown') {
    c.fillStyle = '#ffd34a'; c.strokeStyle = '#6a4a00'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-8, -6); c.lineTo(-8, -15); c.lineTo(-4, -10); c.lineTo(0, -17); c.lineTo(4, -10); c.lineTo(8, -15); c.lineTo(8, -6); c.closePath(); c.fill(); c.stroke();
  }
  c.restore();
}
function handDir(g) { const h = g.aR[1], e = g.aR[0]; const dx = h[0] - e[0], dy = h[1] - e[1]; const L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L]; }
function drawProp(c, prop, g, layer, o) {
  const h = g.aR[1]; const [ux, uy] = handDir(g);
  if (prop === 'pick' && layer === 'front') {
    const tip = [h[0] + ux * 17, h[1] + uy * 17];
    c.strokeStyle = '#8a5a32'; c.lineWidth = 3; c.beginPath(); c.moveTo(h[0] - ux * 5, h[1] - uy * 5); c.lineTo(tip[0], tip[1]); c.stroke();
    c.strokeStyle = '#c5ccd4'; c.lineWidth = 3.6; c.beginPath(); c.moveTo(tip[0] - uy * 9 + ux * 3, tip[1] + ux * 9 + uy * 3); c.quadraticCurveTo(tip[0] + ux * 4, tip[1] + uy * 4, tip[0] + uy * 9 + ux * 3, tip[1] - ux * 9 + uy * 3); c.stroke();
  }
  if (prop === 'shovel' && layer === 'front') {
    const tip = [h[0] + ux * 16, h[1] + uy * 16];
    c.strokeStyle = '#ffd23a'; c.lineWidth = 3; c.beginPath(); c.moveTo(h[0] - ux * 9, h[1] - uy * 9); c.lineTo(tip[0], tip[1]); c.stroke();
    c.fillStyle = '#e8243a'; c.strokeStyle = '#4a0610'; c.lineWidth = 1.2;
    c.save(); c.translate(tip[0], tip[1]); c.rotate(Math.atan2(uy, ux)); rr(c, 0, -6, 13, 12, 4); c.fill(); c.stroke(); c.restore();
  }
  if (prop === 'spoon' && layer === 'front') {
    const tip = [h[0] + ux * 9, h[1] + uy * 9];
    c.strokeStyle = '#d8dde4'; c.lineWidth = 2; c.beginPath(); c.moveTo(h[0] - ux * 2, h[1] - uy * 2); c.lineTo(tip[0], tip[1]); c.stroke();
    c.fillStyle = '#e8edf4'; c.save(); c.translate(tip[0], tip[1]); c.rotate(Math.atan2(uy, ux)); c.beginPath(); c.ellipse(4, 0, 4.5, 3, 0, 0, 7); c.fill(); c.restore();
  }
  if (prop === 'phone' && layer === 'front') {
    c.save(); c.translate(h[0] + 2, h[1] - 3); c.rotate(-.5); c.fillStyle = '#111'; rr(c, -3, -5.5, 6.5, 11, 1.5); c.fill();
    c.fillStyle = '#8fd8ff'; c.shadowColor = '#8fd8ff'; c.shadowBlur = 10; c.fillRect(-2, -4.5, 4.5, 9); c.restore(); c.shadowBlur = 0;
  }
  if (prop === 'can' && layer === 'front') {
    c.save(); c.translate(h[0] + 1, h[1] - 2); c.rotate(Math.atan2(uy, ux) - Math.PI / 2); c.fillStyle = '#1e6dff'; rr(c, -3.5, -7, 7, 13, 1.6); c.fill(); c.fillStyle = '#c6ff2a'; c.fillRect(-3.5, -2, 7, 3); c.restore();
  }
  if (prop === 'sausage' && layer === 'front') {
    c.save(); c.translate(h[0], h[1]); c.rotate(Math.atan2(uy, ux)); c.fillStyle = '#b0412a'; c.strokeStyle = '#4a1208'; c.lineWidth = 1.2;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(5 + i * 11, Math.sin(i + (o.t || 0) * 6) * 2, 6, 3.6, 0, 0, 7); c.fill(); c.stroke(); } c.restore();
  }
  if (prop === 'pup' && layer === 'front') {
    c.save(); c.translate(h[0] + 4, h[1] - 2); drawPup(c, 0, 0, .9, { t: o.t || 0, eyes: o.pupEyes || 'happy', wag: 1 }); c.restore();
  }
}
// small wolf pup
function drawPup(c, x, y, s, p) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const t = p.t || 0, lie = p.lie || 0;
  c.lineJoin = 'round';
  c.fillStyle = '#8c929c'; c.strokeStyle = WOLF.line; c.lineWidth = 2;
  // tail
  c.save(); c.translate(-12, -8); c.rotate(Math.sin(t * (p.wag ? 16 : 2)) * .5 - .4); c.beginPath(); c.ellipse(-7, 0, 8, 3.5, 0, 0, 7); c.fill(); c.stroke(); c.restore();
  // body
  c.beginPath(); c.ellipse(0, -9 + lie * 3, 15, 9 - lie * 2, 0, 0, 7); c.fill(); c.stroke();
  if (!lie) { c.lineWidth = 4.5; c.strokeStyle = WOLF.line; for (const lx of [-8, -3, 6, 10]) { c.beginPath(); c.moveTo(lx, -4); c.lineTo(lx + Math.sin(t * 14 + lx) * (p.run ? 3 : 0), 2); c.stroke(); } c.lineWidth = 2.6; c.strokeStyle = '#8c929c'; for (const lx of [-8, -3, 6, 10]) { c.beginPath(); c.moveTo(lx, -4); c.lineTo(lx + Math.sin(t * 14 + lx) * (p.run ? 3 : 0), 2); c.stroke(); } }
  // head
  c.strokeStyle = WOLF.line; c.lineWidth = 2; c.fillStyle = '#9aa0aa';
  const hy = -16 + lie * 8;
  c.beginPath(); c.moveTo(6, hy - 2); c.lineTo(8, hy - 15); c.lineTo(13, hy - 6); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.arc(14, hy, 8, 0, 7); c.fill(); c.stroke();
  c.beginPath(); c.ellipse(22, hy + 3, 6, 4, 0, 0, 7); c.fillStyle = '#c4c8cf'; c.fill(); c.stroke();
  c.fillStyle = '#121318'; c.beginPath(); c.arc(27, hy + 2, 2, 0, 7); c.fill();
  c.fillStyle = '#9aa0aa'; c.beginPath(); c.moveTo(12, hy - 4); c.lineTo(16, hy - 16); c.lineTo(19, hy - 5); c.closePath(); c.fill(); c.stroke();
  if (p.eyes === 'closed' || lie) { c.strokeStyle = '#111'; c.lineWidth = 1.4; c.beginPath(); c.arc(16, hy - 1, 2.4, .3, Math.PI - .3); c.stroke(); }
  else if (p.eyes === 'angry') { c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(16, hy - 1, 2.6, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(16.5, hy - 1, 1.2, 0, 7); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(13, hy - 5); c.lineTo(19, hy - 3); c.stroke(); }
  else { c.fillStyle = '#111'; c.beginPath(); c.arc(16, hy - 1, 2.2, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(16.8, hy - 1.8, .8, 0, 7); c.fill(); }
  if (p.bite) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(22, hy + 6); c.lineTo(24, hy + 9); c.lineTo(26, hy + 6); c.fill(); }
  c.restore();
}

// ---------- particles (stateless) ----------
function burst(c, x, y, age, n, seed, col, spd = 120, g = 260, size = 3, life = .8, shape = 'dot') {
  if (age < 0 || age > life) return;
  const r = rng(seed);
  c.save();
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, v = spd * (.3 + r() * .7);
    const px = x + Math.cos(a) * v * age, py = y + Math.sin(a) * v * age - 40 * age + .5 * g * age * age;
    c.globalAlpha = (1 - age / life);
    c.fillStyle = Array.isArray(col) ? col[i % col.length] : col;
    const sz = size * (.5 + r());
    if (shape === 'chunk') { c.save(); c.translate(px, py); c.rotate(r() * 6 + age * 8); c.fillRect(-sz, -sz * .7, sz * 2, sz * 1.4); c.restore(); }
    else if (shape === 'shard') { c.save(); c.translate(px, py); c.rotate(r() * 6 + age * 6); c.beginPath(); c.moveTo(-sz, 0); c.lineTo(0, -sz * 2); c.lineTo(sz, 0); c.closePath(); c.fill(); c.restore(); }
    else { c.beginPath(); c.arc(px, py, sz, 0, 7); c.fill(); }
  }
  c.restore();
}
// continuous dirt spray from a point (directional, backward)
function dirtSpray(c, x, y, t, dir, strength, cols, seed = 1, rate = 14) {
  c.save();
  const life = .55;
  const n = Math.ceil(rate * life);
  for (let i = 0; i < n; i++) {
    const id = Math.floor(t * rate) - i; const age = t - id / rate;
    if (age < 0 || age > life) continue;
    const h1 = hash2(id, seed), h2 = hash2(id + 7, seed + 3), h3 = hash2(id + 13, seed + 9);
    const vx = -dir * (60 + h1 * 160), vy = -(60 + h2 * 140);
    const px = x + vx * age, py = y + vy * age + 420 * age * age;
    c.globalAlpha = (1 - age / life) * strength;
    c.fillStyle = cols[Math.floor(h3 * cols.length)];
    const sz = 2.4 + h3 * 5;
    c.save(); c.translate(px, py); c.rotate(h1 * 6 + age * 10); c.fillRect(-sz, -sz * .7, sz * 2, sz * 1.4); c.restore();
  }
  c.restore();
}
// claw slash marks
function claws(c, x, y, age, s = 1, col = '#ffffff', life = .45, ang = -0.6) {
  if (age < 0 || age > life) return;
  const k = clamp(age / .08), f = 1 - clamp((age - .1) / (life - .1));
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); c.globalAlpha = f;
  c.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const oy = (i - 1) * 14;
    c.strokeStyle = 'rgba(255,40,60,.9)'; c.lineWidth = 9; c.shadowColor = '#ff1030'; c.shadowBlur = 14;
    c.beginPath(); c.moveTo(-40, oy - 10); c.quadraticCurveTo(0, oy + 6, lerp(-40, 44, k), oy - 14 * k); c.stroke();
    c.shadowBlur = 0; c.strokeStyle = col; c.lineWidth = 3.5;
    c.beginPath(); c.moveTo(-40, oy - 10); c.quadraticCurveTo(0, oy + 6, lerp(-40, 44, k), oy - 14 * k); c.stroke();
  }
  c.restore();
}
// impact ring with crosshair ticks (like a hit marker)
function impact(c, x, y, age, s = 1, col = '#ffffff', life = .35) {
  if (age < 0 || age > life) return;
  const k = age / life;
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = 1 - k;
  c.strokeStyle = col; c.lineWidth = 3 * (1 - k) + 1;
  c.beginPath(); c.arc(0, 0, 10 + 30 * easeOut(k), 0, 7); c.stroke();
  c.lineWidth = 2.4;
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const r1 = 8 + 26 * easeOut(k), r2 = r1 + 10 + 8 * (i % 2); c.beginPath(); c.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); c.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); c.stroke(); }
  if (k < .3) { c.fillStyle = col; c.globalAlpha = 1 - k / .3; c.beginPath(); c.arc(0, 0, 12, 0, 7); c.fill(); }
  c.restore();
}
function speedLines(c, w, h, t, col, n = 12, speed = 900, seed = 1) {
  c.save(); c.strokeStyle = col; c.lineCap = 'round';
  for (let k = 0; k < n; k++) { const yy = 10 + hash2(k, seed) * (h - 20); const L = 40 + hash2(k + 3, seed) * 90; const xx = w + 60 - ((t * speed * (0.7 + hash2(k, 9) * .6) + hash2(k + 9, seed) * (w + 200)) % (w + 260)); c.lineWidth = 1 + hash2(k, 4) * 2; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + L, yy); c.stroke(); }
  c.restore();
}

if (typeof module !== 'undefined') module.exports = {};
