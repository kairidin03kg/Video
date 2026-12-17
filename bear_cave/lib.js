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

// ---------- BEAR (vector, faces right) ----------
// origin = ground point under the chest. ~310 long, ~200 tall at s=1.
// p: {ph gait phase, run 0..1, jaw 0..1.9, lie 0..1, rear 0..1 (stand up on hind legs), lunge, swipe 0..1, pitch deg,
//     eyes:'angry'|'closed'|'happy'|'confused'|'shock', tongue, glow, tint, hug 0..1, noNearArm, armOnly}
const BEAR = {
  dark: [54, 32, 18], mid: [112, 70, 40], light: [184, 136, 88], belly: [138, 94, 58], muzzle: [204, 166, 120], line: '#160c05',
};
function bearLeg(c, hip, a1, a2, a3, L1, L2, L3, w1, w2, col, paw = 1) {
  const v = a => [Math.sin(rad(a)), Math.cos(rad(a))];
  const k = [hip[0] + v(a1)[0] * L1, hip[1] + v(a1)[1] * L1];
  const an = [k[0] + v(a2)[0] * L2, k[1] + v(a2)[1] * L2];
  const ft = [an[0] + v(a3)[0] * L3, an[1] + v(a3)[1] * L3];
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = BEAR.line;
  c.lineWidth = w1 + 6; c.beginPath(); c.moveTo(hip[0], hip[1]); c.lineTo(k[0], k[1]); c.stroke();
  c.lineWidth = w2 + 6; c.beginPath(); c.moveTo(k[0], k[1]); c.lineTo(an[0], an[1]); c.lineTo(ft[0], ft[1]); c.stroke();
  c.strokeStyle = col;
  c.lineWidth = w1; c.beginPath(); c.moveTo(hip[0], hip[1]); c.lineTo(k[0], k[1]); c.stroke();
  c.lineWidth = w2; c.beginPath(); c.moveTo(k[0], k[1]); c.lineTo(an[0], an[1]); c.lineTo(ft[0], ft[1]); c.stroke();
  // big paw + long claws
  const pa = Math.atan2(ft[1] - an[1], ft[0] - an[0]) - Math.PI / 2;
  c.save(); c.translate(ft[0], ft[1]); c.rotate(pa * .5);
  c.fillStyle = col; c.strokeStyle = BEAR.line; c.lineWidth = 3;
  c.beginPath(); c.ellipse(5 * paw, -3, 17, 9.5, 0, 0, 7); c.fill(); c.stroke();
  c.strokeStyle = '#efe6d2'; c.lineWidth = 3;
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(14 + i * 2.5, -2 + i * 2.2 - 3); c.quadraticCurveTo(24 + i * 2.5, -2 + i * 2.2 - 3, 26 + i * 2.5, 4 + i * 2.2 - 3); c.stroke(); }
  c.restore();
  return ft;
}
function furPath(c, pts, amp, n, seed) {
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
const BEAR_HIP = [-92, -100];
function bearFrame(p) { // shared transform pieces (used by bearHeadPt in the hook too)
  const t = p.t || 0, run = p.run || 0, ph = (p.ph || 0) * Math.PI * 2, lie = p.lie || 0;
  return { t, run, ph, lie, bob: -Math.abs(Math.sin(ph)) * 6 * run + Math.sin(t * 2.2) * 1.5 * (1 - run), stretch: Math.sin(ph) * 7 * run, lieY: lie * 60 + (p.sit || 0) * 70, rearA: -rad((p.rear || 0) * 56) };
}
function drawBear(c, x, gy, s, p) {
  const F = bearFrame(p); const { t, run, ph, lie, stretch } = F;
  const rear = p.rear || 0;
  c.save(); c.translate(x, gy); c.scale(s * (p.dir || 1), s);
  if (p.alpha !== undefined) c.globalAlpha *= p.alpha;
  c.translate(0, F.bob + F.lieY);
  c.rotate(rad(p.tilt || 0));
  const body = p.tint ? p.tint : BEAR;
  const sh = [22 + stretch * .5, -112];
  const hp = [BEAR_HIP[0] - stretch * .5, BEAR_HIP[1]];
  const g = Math.sin(ph), g2 = Math.sin(ph + 1.3);
  const farCol = rgb(mix(body.dark, [0, 0, 0], .3)), nearCol = rgb(body.mid);
  const armOnly = p.armOnly;
  // ---- hind legs + tail (planted, not rotated by rear) ----
  if (!armOnly) {
    if (lie < .5 && !(p.sit > .5)) {
      bearLeg(c, [hp[0] + 10, hp[1] + 12], lerp(-4 + 36 * g * run + 16, 8, rear), lerp(36 - 44 * g2 * run - 6, -10, rear), -24 * run, 42, 44, 16, 32, 24, farCol);
    } else bearLeg(c, [hp[0] + 14, hp[1] + 34], 80, -80, -10, 30, 34, 10, 28, 20, farCol);
    // stub tail
    c.fillStyle = rgb(body.dark); c.strokeStyle = BEAR.line; c.lineWidth = 3;
    c.save(); c.translate(hp[0] - 50, hp[1] - 14 + lie * 10); c.rotate(rad(Math.sin(t * 3) * 6 + rear * 30));
    c.beginPath(); c.moveTo(6, -10); furPath(c, [[6, -10], [-14, -12], [-20, 2], [-8, 10]], 4, 2, 5); c.closePath(); c.fill(); c.stroke(); c.restore();
  }
  // ---- everything in front of the hips rotates when rearing ----
  c.save(); c.translate(BEAR_HIP[0], BEAR_HIP[1]); c.rotate(F.rearA); c.translate(-BEAR_HIP[0], -BEAR_HIP[1]);
  if (p.glow) { c.shadowColor = p.glow; c.shadowBlur = 30; }
  const hug = p.hug || 0, sw = p.swipe || 0;
  const frontNear = () => {
    if (lie < .5) {
      const a1 = 4 + 40 * g * run * (1 - rear) + sw * 110 + rear * 36 + hug * 70, a2 = -8 - 26 * g2 * run * (1 - rear) + sw * 40 + rear * 30 + hug * 50, a3 = sw * 70 + rear * 50 + hug * 30;
      bearLeg(c, [sh[0] + 6, sh[1] + 24], a1, a2, a3, 44, 42, 16, 34, 26, nearCol);
    } else bearLeg(c, [sh[0] + 12, sh[1] + 48], 85, 88, 90, 30, 40, 10, 28, 20, nearCol);
  };
  if (armOnly) { frontNear(); c.restore(); c.restore(); return; }
  if (lie < .5) bearLeg(c, [sh[0] - 6, sh[1] + 22], 10 - 40 * g * run * (1 - rear) + (sw ? -10 : 0) + rear * 50 + hug * 80, -6 + 26 * g2 * run * (1 - rear) + rear * 30 + hug * 40, rear * 40, 42, 40, 16, 30, 24, farCol);
  else bearLeg(c, [sh[0] + 6, sh[1] + 44], 80, 85, 90, 26, 34, 10, 26, 20, farCol);
  // ---- body ----
  const bg = c.createLinearGradient(0, -200, 0, -56);
  bg.addColorStop(0, rgb(mix(body.dark, [0, 0, 0], .15))); bg.addColorStop(.45, rgb(body.mid)); bg.addColorStop(1, rgb(body.belly));
  c.fillStyle = bg; c.strokeStyle = BEAR.line; c.lineWidth = 4.5;
  c.beginPath();
  const top = [[-148, -92], [-140, -134], [-100, -160], [-50, -166], [-8, -184], [26, -198], [58, -186], [84, -158]];
  c.moveTo(top[0][0], top[0][1]); furPath(c, top, 8, 3, 11);
  c.quadraticCurveTo(100, -120, 84, -92); c.quadraticCurveTo(74, -70, 56, -64);
  furPath(c, [[56, -64], [10, -58], [-46, -58], [-104, -62], [-144, -74], [-148, -92]], 6, 3, 23);
  c.closePath(); c.fill(); c.stroke();
  c.shadowBlur = 0;
  // fur strokes + hump highlight
  c.strokeStyle = rgb(body.light, .5); c.lineWidth = 2.4;
  for (let i = 0; i < 9; i++) { const fx = -128 + i * 22, fy = -140 - (i > 4 ? (i - 4) * 9 : 0) + Math.sin(i * 1.7) * 4; c.beginPath(); c.moveTo(fx, fy); c.quadraticCurveTo(fx + 7, fy + 9, fx + 3, fy + 20); c.stroke(); }
  c.strokeStyle = rgb(mix(body.dark, [0, 0, 0], .35), .8); c.lineWidth = 2.6;
  for (let i = 0; i < 8; i++) { const fx = -118 + i * 22, fy = -110 + Math.sin(i * 2.3) * 8; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + 9, fy + 11); c.stroke(); }
  c.strokeStyle = rgb(body.light, .7); c.lineWidth = 3.5; c.beginPath(); c.moveTo(-90, -158); c.quadraticCurveTo(-40, -170, -6, -184); c.quadraticCurveTo(20, -196, 50, -188); c.stroke();
  // haunch
  const hg2 = c.createRadialGradient(hp[0] - 8, hp[1] - 16, 4, hp[0], hp[1], 48);
  hg2.addColorStop(0, rgb(mix(body.mid, body.light, .2))); hg2.addColorStop(1, rgb(mix(body.dark, [0, 0, 0], .05)));
  c.save(); c.translate(hp[0], hp[1] + 4); c.rotate(rad(-20 + (lie < .5 ? -24 * Math.sin(ph) * run : 30) - rear * 30));
  c.fillStyle = hg2; c.strokeStyle = BEAR.line; c.lineWidth = 3.5; c.beginPath(); c.ellipse(0, 8, 34, 44, 0, 0, 7); c.fill(); c.stroke(); c.restore();
  c.restore(); // leave rear frame for the near hind leg (planted)
  if (lie < .5 && !(p.sit > .5)) bearLeg(c, [hp[0] - 2, hp[1] + 20], lerp(-14 - 36 * g * run + 16, 2, rear), lerp(42 + 44 * g2 * run - 6, -6, rear), 26 * run * g, 40, 44, 16, 34, 26, nearCol);
  else bearLeg(c, [hp[0] + 4, hp[1] + 38], 80, -85, -10, 32, 36, 10, 30, 22, nearCol);
  c.save(); c.translate(BEAR_HIP[0], BEAR_HIP[1]); c.rotate(F.rearA); c.translate(-BEAR_HIP[0], -BEAR_HIP[1]);
  if (!p.noNearArm) frontNear();
  // shoulder fur over near leg
  c.fillStyle = rgb(body.mid); c.strokeStyle = BEAR.line; c.lineWidth = 3;
  c.beginPath(); c.moveTo(sh[0] - 22, sh[1] - 10); c.quadraticCurveTo(sh[0] + 8, sh[1] - 24, sh[0] + 30, sh[1] + 2);
  for (let i = 0; i < 3; i++) { c.lineTo(sh[0] + 22 - i * 12, sh[1] + 34 - i * 2); c.lineTo(sh[0] + 18 - i * 12, sh[1] + 22); }
  c.closePath(); c.fill(); c.stroke();
  // ---- head ----
  const hx = sh[0] + 46 + (p.lunge || 0) * 34, hy = -140 + lie * 70 + (p.lunge || 0) * 10;
  c.save(); c.translate(hx, hy); c.rotate(rad((p.pitch || 0) + lie * 14 + (p.lunge || 0) * 6 + rear * 40)); c.scale(1.18, 1.18);
  drawBearHead(c, p, body);
  c.restore();
  c.restore();
  c.restore();
}
function drawBearHead(c, p, body) {
  const t = p.t || 0, jaw = clamp(p.jaw || 0, 0, 1.9);
  const jawA = rad(6 + jaw * 36);
  c.lineJoin = 'round'; c.lineCap = 'round';
  // far ear
  c.fillStyle = rgb(mix(body.dark, [0, 0, 0], .3)); c.strokeStyle = BEAR.line; c.lineWidth = 3.5;
  c.beginPath(); c.arc(10, -60, 13, 0, 7); c.fill(); c.stroke();
  // lower jaw (rotates)
  c.save(); c.translate(10, 12); c.rotate(jawA);
  c.fillStyle = '#7a1420'; c.beginPath(); c.moveTo(0, -6); c.lineTo(64, -8); c.lineTo(62, 2); c.lineTo(0, 10); c.fill();
  c.fillStyle = '#f6f2e8'; c.strokeStyle = BEAR.line; c.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) { const tx = 12 + i * 10.5; const h = i === 4 ? 16 : 6; c.beginPath(); c.moveTo(tx, -5); c.lineTo(tx + 4.5, -5 - h); c.lineTo(tx + 9, -5); c.closePath(); c.fill(); c.stroke(); }
  const lj = c.createLinearGradient(0, 0, 0, 20); lj.addColorStop(0, rgb(body.mid)); lj.addColorStop(1, rgb(body.muzzle || body.belly));
  c.fillStyle = lj; c.strokeStyle = BEAR.line; c.lineWidth = 3.5;
  c.beginPath(); c.moveTo(-6, -2); c.lineTo(66, -4); c.quadraticCurveTo(76, 4, 64, 14); c.lineTo(10, 22); c.quadraticCurveTo(-10, 20, -6, -2); c.fill(); c.stroke();
  if (p.blood) { c.fillStyle = `rgba(190,8,28,${.8 * p.blood})`; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(18 + i * 12, -6 + (i % 2) * 2, 6, 3.2, 0, 0, 7); c.fill(); } }
  if (p.tongue) { c.fillStyle = '#e0566a'; c.strokeStyle = BEAR.line; c.lineWidth = 2.5; c.beginPath(); c.moveTo(34, -2); c.quadraticCurveTo(70, -4, 76 + Math.sin(t * 20) * 3, 14 + p.tongue * 14); c.quadraticCurveTo(72, 28 + p.tongue * 8, 60, 18); c.quadraticCurveTo(54, 6, 34, 6); c.fill(); c.stroke(); }
  c.restore();
  if (jaw > .05) { c.fillStyle = '#3a060c'; c.beginPath(); c.moveTo(10, 10); c.lineTo(80, 4); c.lineTo(10 + Math.cos(jawA) * 60, 12 + Math.sin(jawA) * 60); c.closePath(); c.fill(); }
  // skull
  const hg = c.createLinearGradient(0, -52, 0, 20); hg.addColorStop(0, rgb(body.dark)); hg.addColorStop(.55, rgb(body.mid)); hg.addColorStop(1, rgb(body.light));
  c.fillStyle = hg; c.strokeStyle = BEAR.line; c.lineWidth = 4.5;
  c.beginPath();
  c.moveTo(-34, 24); c.lineTo(-46, 10); c.lineTo(-40, 0); c.lineTo(-50, -10); c.lineTo(-40, -20); c.lineTo(-46, -30);
  c.bezierCurveTo(-36, -62, 22, -70, 42, -42);
  c.quadraticCurveTo(52, -30, 72, -26); c.quadraticCurveTo(90, -22, 92, -8); c.quadraticCurveTo(92, 6, 80, 8);
  c.lineTo(22, 12); c.lineTo(-6, 24); c.quadraticCurveTo(-20, 30, -34, 24);
  c.closePath(); c.fill(); c.stroke();
  // muzzle (light)
  c.fillStyle = rgb(body.muzzle || body.belly); c.beginPath(); c.moveTo(44, -32); c.quadraticCurveTo(54, -28, 72, -25); c.quadraticCurveTo(89, -21, 90, -8); c.quadraticCurveTo(90, 5, 80, 7); c.lineTo(26, 12); c.quadraticCurveTo(22, -14, 44, -32); c.fill();
  c.strokeStyle = rgb(mix(body.muzzle || body.belly, [60, 30, 10], .45)); c.lineWidth = 2.4; c.beginPath(); c.moveTo(84, -2); c.quadraticCurveTo(78, 6, 66, 8); c.stroke();
  // upper teeth
  c.fillStyle = '#f6f2e8'; c.strokeStyle = BEAR.line; c.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) { const tx = 30 + i * 9.5; const h = i === 3 ? 19 : i === 0 ? 14 : 6; c.beginPath(); c.moveTo(tx, 8 - i * .5); c.lineTo(tx + 4.5, 8 + h - i * .5); c.lineTo(tx + 9, 8 - i * .5); c.closePath(); c.fill(); c.stroke(); }
  c.strokeStyle = '#8a1a24'; c.lineWidth = 3; c.beginPath(); c.moveTo(26, 9); c.lineTo(78, 7); c.stroke();
  if (p.blood) {
    const b = p.blood;
    c.fillStyle = `rgba(200,10,30,${.85 * b})`;
    for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(32 + i * 10, 10 + (i % 2) * 2, 5.5, 3, 0, 0, 7); c.fill(); }
    for (let i = 0; i < 6; i++) {
      const ph = (t * (1.1 + hash(i * 7.3) * .9) + hash(i * 3.1)) % 1, x = 30 + i * 10 + hash(i) * 4;
      const len = (5 + 22 * ph) * b, r = 2 + 1.8 * ph;
      c.strokeStyle = `rgba(185,6,26,${.95 * b})`; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, 11); c.lineTo(x, 11 + len); c.stroke();
      c.fillStyle = `rgba(205,12,32,${.95 * b})`; c.beginPath(); c.arc(x, 11 + len, r, 0, 7); c.fill();
    }
  }
  if (p.drool && jaw > .4) { c.strokeStyle = 'rgba(235,240,255,.55)'; c.lineWidth = 1.4; for (let i = 0; i < 3; i++) { const x = 36 + i * 16, sag = 10 + jaw * 26 + Math.sin(t * 9 + i) * 4; c.beginPath(); c.moveTo(x, 10); c.quadraticCurveTo(x + 4, 10 + sag, x + 8 + i * 2, 14 + Math.sin(jawA) * (x - 10) * .9); c.stroke(); } }
  if (p.honey) { c.fillStyle = 'rgba(255,176,20,.95)'; c.beginPath(); c.ellipse(70, 4, 22, 7, 0, 0, 7); c.fill(); for (let i = 0; i < 3; i++) { const ph = (t * 1.3 + i * .37) % 1; c.beginPath(); c.ellipse(56 + i * 12, 8 + ph * 18, 3, 3 + ph * 4, 0, 0, 7); c.fill(); } }
  if (p.detail) {
    c.strokeStyle = 'rgba(26,14,6,.55)'; c.lineWidth = 2;
    for (let i = 0; i < 9; i++) { const fx = -30 + i * 9, fy = -40 + Math.abs(i - 3) * 2.5; c.beginPath(); c.moveTo(fx, fy); c.quadraticCurveTo(fx + 5, fy + 6, fx + 3, fy + 12); c.stroke(); }
    c.strokeStyle = p.rim || 'rgba(170,195,255,.65)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-44, -30); c.bezierCurveTo(-34, -60, 20, -67, 40, -41); c.quadraticCurveTo(52, -29, 72, -25); c.stroke();
    c.strokeStyle = 'rgba(140,20,30,.8)'; c.lineWidth = 2.4; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(4 + i * 7, -40 + i); c.lineTo(14 + i * 7, -22 + i); c.stroke(); }
  }
  // nose
  c.fillStyle = '#100a08'; c.beginPath(); c.moveTo(76, -20); c.quadraticCurveTo(94, -26, 96, -12); c.quadraticCurveTo(96, -2, 86, -2); c.quadraticCurveTo(74, -4, 76, -20); c.fill();
  c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(87, -17, 4, 2, .1, 0, 7); c.fill();
  // snarl wrinkles
  c.strokeStyle = rgb(mix(body.dark, [0, 0, 0], .2)); c.lineWidth = 2.2;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(52 + i * 7, -28 + i * 2); c.quadraticCurveTo(55 + i * 7, -22, 53 + i * 7, -16); c.stroke(); }
  // eye
  const ex = 30, ey = -30;
  const eyes = p.eyes || 'angry';
  if (eyes === 'closed') { c.strokeStyle = BEAR.line; c.lineWidth = 3; c.beginPath(); c.arc(ex, ey, 6.5, .3, Math.PI - .3); c.stroke(); }
  else if (eyes === 'happy') { c.strokeStyle = BEAR.line; c.lineWidth = 3.5; c.beginPath(); c.arc(ex, ey + 4, 6.5, Math.PI + .4, -.4); c.stroke(); }
  else {
    const big = eyes === 'shock' ? 1.45 : eyes === 'confused' ? 1.15 : 1;
    c.fillStyle = p.eyeCol || '#ffb52a'; c.shadowColor = p.eyeCol || '#ff8a00'; c.shadowBlur = 12;
    c.beginPath(); c.ellipse(ex, ey, 7.5 * big, 6 * big, -.1, 0, 7); c.fill(); c.shadowBlur = 0;
    c.strokeStyle = BEAR.line; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#111'; c.beginPath(); c.arc(ex + 1.5, ey, 3.2 * (eyes === 'shock' ? .7 : 1), 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + 3.5, ey - 2.5, 1.5, 0, 7); c.fill();
    if (eyes === 'angry') { c.strokeStyle = BEAR.line; c.lineWidth = 6; c.beginPath(); c.moveTo(ex - 13, ey - 13); c.lineTo(ex + 13, ey - 5); c.stroke(); }
    if (eyes === 'confused') { c.strokeStyle = BEAR.line; c.lineWidth = 4; c.beginPath(); c.moveTo(ex - 10, ey - 12); c.quadraticCurveTo(ex, ey - 20, ex + 12, ey - 12); c.stroke(); }
  }
  // near ear
  c.fillStyle = rgb(body.dark); c.strokeStyle = BEAR.line; c.lineWidth = 3.5;
  const ew = Math.sin(t * 3 + 1) * 1.5 - (p.earsBack || 0) * 8;
  c.beginPath(); c.arc(-14 + ew, -54 + Math.abs(ew) * .4, 15.5, 0, 7); c.fill(); c.stroke();
  c.fillStyle = rgb(body.muzzle || body.light, .8); c.beginPath(); c.arc(-12 + ew, -52 + Math.abs(ew) * .4, 8, 0, 7); c.fill();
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
  if (prop === 'honey' && layer === 'front') {
    c.save(); c.translate(h[0] + 3, h[1] - 4); drawHoneyPot(c, 0, 0, .8, o.t || 0); c.restore();
  }
  if (prop === 'pup' && layer === 'front') {
    c.save(); c.translate(h[0] + 4, h[1] - 2); drawCub(c, 0, 0, .95, { t: o.t || 0, eyes: o.pupEyes || 'happy', wag: 1 }); c.restore();
  }
}
// honey pot: origin = center of pot
function drawHoneyPot(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
  // pot body
  const g = c.createLinearGradient(-12, 0, 12, 0); g.addColorStop(0, '#9a5a1e'); g.addColorStop(.45, '#d88a2e'); g.addColorStop(1, '#7a4214');
  c.fillStyle = g; c.strokeStyle = '#2a1405'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(-8, -9); c.bezierCurveTo(-16, -6, -15, 11, -6, 12); c.lineTo(6, 12); c.bezierCurveTo(15, 11, 16, -6, 8, -9); c.closePath(); c.fill(); c.stroke();
  // rim
  c.fillStyle = '#c47a28'; c.beginPath(); c.ellipse(0, -9, 9.5, 3, 0, 0, 7); c.fill(); c.stroke();
  // honey on top + dripping
  c.fillStyle = '#ffb81c'; c.beginPath(); c.ellipse(0, -9.5, 7.5, 2.2, 0, 0, 7); c.fill();
  const d = 3 + ((t * 1.3) % 1) * 7;
  c.beginPath(); c.moveTo(-5, -9); c.quadraticCurveTo(-6, -4, -5.5, -3 + d * .4); c.arc(-5.5, -3 + d * .4, 1.8, 0, Math.PI); c.lineTo(-3, -9); c.fill();
  c.beginPath(); c.moveTo(3, -9); c.lineTo(3.4, -1); c.arc(4.4, -1, 1.6, Math.PI, 0, true); c.lineTo(6, -9); c.fill();
  // label
  c.fillStyle = '#f4e2b0'; rr(c, -6.5, -2, 13, 7, 1.5); c.fill();
  c.fillStyle = '#6a3a10'; c.font = '6px Anton'; c.textAlign = 'center'; c.fillText('HONEY', 0, 4); c.textAlign = 'left';
  // shine
  c.strokeStyle = 'rgba(255,240,200,.55)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-10, -3); c.quadraticCurveTo(-11, 4, -7, 9); c.stroke();
  c.restore();
}
// small bear cub (faces right), origin = ground under its body
function drawCub(c, x, y, s, p) {
  c.save(); c.translate(x, y); c.scale(s * (p.dir || 1), s);
  const t = p.t || 0, lie = p.lie || 0;
  c.lineJoin = 'round'; c.lineCap = 'round';
  const fur = '#8a5a34', dk = '#5a3820', ln = BEAR.line;
  // legs
  if (!lie) { for (const [lx, col] of [[-9, dk], [8, dk], [-5, fur], [11, fur]]) { const sw = Math.sin(t * 14 + lx) * (p.run ? 4 : 0); c.strokeStyle = ln; c.lineWidth = 8; c.beginPath(); c.moveTo(lx, -6); c.lineTo(lx + sw, 1); c.stroke(); c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.moveTo(lx, -6); c.lineTo(lx + sw, 1); c.stroke(); } }
  // body
  c.fillStyle = fur; c.strokeStyle = ln; c.lineWidth = 2.2;
  c.beginPath(); c.ellipse(0, -11 + lie * 4, 17, 11 - lie * 2, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,220,170,.25)'; c.beginPath(); c.ellipse(-2, -16 + lie * 4, 10, 4, 0, 0, 7); c.fill();
  // head
  const hy = -20 + lie * 9;
  c.fillStyle = fur; c.beginPath(); c.arc(9, hy - 9, 5, 0, 7); c.fill(); c.stroke();
  c.beginPath(); c.arc(17, hy - 10, 5, 0, 7); c.fill(); c.stroke();
  c.beginPath(); c.arc(15, hy, 10, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#d8b088'; c.beginPath(); c.ellipse(23, hy + 3, 6.5, 5, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#120a06'; c.beginPath(); c.ellipse(28, hy + 1, 2.6, 2, 0, 0, 7); c.fill();
  if (p.eyes === 'closed' || lie) { c.strokeStyle = '#111'; c.lineWidth = 1.4; c.beginPath(); c.arc(16, hy - 2, 2.4, .3, Math.PI - .3); c.stroke(); }
  else if (p.eyes === 'angry') { c.fillStyle = '#111'; c.beginPath(); c.arc(16.5, hy - 2, 2, 0, 7); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(13, hy - 6); c.lineTo(20, hy - 4); c.stroke(); }
  else { c.fillStyle = '#111'; c.beginPath(); c.arc(16.5, hy - 2, 2.3, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(17.3, hy - 2.8, .8, 0, 7); c.fill(); }
  if (p.bite) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(22, hy + 7); c.lineTo(24, hy + 10); c.lineTo(26, hy + 7); c.fill(); }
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
