// scene.js — story, actors and shots for "STOP CHASING" (a crowd chasing coins on sticks off a cliff)
'use strict';
const BEAT0 = 0.69, BEAT = 0.3048;          // intro kick grid
const G0 = 22.67, BAR = 0.6096;             // post-drop grid (every 2 beats)
const T_DROP = 22.38, T_BREAK = 31.82, T_BACK = 32.36, T_HIT = 42.13;
const v = CROWD.v, LANE1 = CROWD.Z0; // hero lane (front row)
const T_EDGE = 19.3;
const xHeroWalk = t => EDGE - 0.3 - v * (T_EDGE - t);
let HIDE = new Set();

// ---------------------------------------------------------------- helpers
const seg = (t, a, b) => clamp((t - a) / (b - a));
function shake(t, t0, amp, dur = 0.45) {
  const k = t - t0; if (k < 0 || k > dur) return [0, 0, 0];
  const e = Math.pow(1 - k / dur, 2) * amp;
  return [noise1(t * 40) * e, noise1(t * 43 + 9) * e, noise1(t * 37 + 3) * e * 3];
}
function phoneBallistic(p0, vel, t0, t, groundY = 0, edge = true) {
  // returns {x,y,z,spin,landed}
  const k = t - t0; if (k < 0) return null;
  let x = p0[0] + vel[0] * k, z = p0[2] + vel[2] * k, y = p0[1] + vel[1] * k - 4.9 * k * k;
  const onPlat = x < EDGE && z > 0;
  if (onPlat && y <= groundY + 0.01) {
    // solve landing time
    const a = -4.9, b = vel[1], c = p0[1] - groundY - 0.01;
    const tl = (-b - Math.sqrt(b * b - 4 * a * c)) / (2 * a);
    const lx = p0[0] + vel[0] * tl, lz = p0[2] + vel[2] * tl;
    if (lx < EDGE) { const sl = Math.min(0.5, (k - tl) * 3); return { x: lx + vel[0] * 0.12 * easeOut(sl * 2), y: groundY + 0.012, z: lz + vel[2] * 0.1 * easeOut(sl * 2), spin: 720 * tl + 40, landed: true }; }
  }
  return { x, y, z, spin: k * 900, landed: false };
}

// ---------------------------------------------------------------- factory (0 – 5.57)
const F_S = 0.95, F_Z = 4.25, HERO_I = 4;
const handT = j => BEAT0 + 2 * BEAT * j;
function convOff(t) {
  let o = 0; for (let j = -12; j <= 7; j++) o += ease((t - handT(j) - 0.12) / 0.34);
  if (t > 4.96 + 0.12) o += Math.pow(t - 5.08, 2) * 1.6;
  return o;
}
const figX = (i, t) => (convOff(t) - 12 - i) * F_S;
function armTarget(t) {
  // gripper target position in y,z (x = 0)
  const up = [3.15, 3.5], down = [1.3, 3.78];
  let k = 0;
  for (let j = 0; j <= 7; j++) {
    const h = handT(j);
    if (t > h - 0.27 && t < h + 0.33) { k = t < h ? easeIn((t - (h - 0.27)) / 0.27) : t < h + 0.05 ? 1 : 1 - easeOut((t - h - 0.05) / 0.28); }
  }
  return [lerp(up[0], down[0], k), lerp(up[1], down[1], k), k];
}
function factoryFigures(t) {
  const out = [];
  for (let i = -9; i <= 16; i++) {
    const x = figX(i, t); if (x < -14 || x > 14) continue;
    const ht = handT(i), k = t - ht;
    let pose, phone = 0;
    const sway = Math.sin(t * 1.7 + i * 1.3) * 1.5;
    const stand = P(Object.assign({}, STAND, { lean: sway * 0.5, neck: 3 + sway }));
    if (k < 0) pose = stand;
    else {
      const phoneP = P(Object.assign({}, STAND, PHONE_ARMS, { neck: -8, lean: 8 }));
      const armsK = easeOut3((k - 0.04) / 0.2), headK = ease((k - 0.02) / 0.22);
      pose = blend(stand, Object.assign({}, phoneP, { neck: lerp(3, -8, headK) }), armsK);
      pose.neck = lerp(3, -8, headK) + 5 * Math.exp(-k * 5) * Math.sin(k * 30);
      pose.lsa += 5 * Math.sin(t * 6 + i); pose.rsa -= 5 * Math.sin(t * 6 + i);
      phone = clamp(k / 0.1);
    }
    out.push({ x, y: 0, z: F_Z, h: -66, pose, phone, white: i === HERO_I ? 1 : 0, glow: 0.6, flash: k > 0 && k < 0.3 ? 1 - k / 0.3 : 0, i, id: 300 + i });
  }
  return out;
}
function drawFactory(t) {
  ctx.fillStyle = '#08090b'; ctx.fillRect(0, 0, W, H);
  const FL = -0.7, CE = 5.6, BW = 8.2;
  fillPoly([[-60, CE, -6], [60, CE, -6], [60, CE, BW], [-60, CE, BW]], '#0b0c0e');
  // back wall
  const wy0 = proj(C.x, FL, BW), wy1 = proj(C.x, CE, BW);
  const wg = ctx.createLinearGradient(0, wy1 ? wy1[1] : 0, 0, wy0 ? wy0[1] : H);
  wg.addColorStop(0, '#0e0f12'); wg.addColorStop(0.5, '#1c1e23'); wg.addColorStop(1, '#141519');
  fillPoly([[-60, FL, BW], [60, FL, BW], [60, CE, BW], [-60, CE, BW]], wg);
  for (let k = -14; k <= 14; k++) line3([k * 2.4, FL, BW], [k * 2.4, CE, BW], 'rgba(0,0,0,0.5)', 1.5);
  line3([-60, 3.6, BW], [60, 3.6, BW], 'rgba(255,255,255,0.05)', 1);
  // floor
  fillPoly([[-60, FL, -6], [60, FL, -6], [60, FL, BW], [-60, FL, BW]], '#121316');
  // partition with red exit on the right
  const XP = 7.6;
  if (C.x < XP) {
    const s = fillPoly([[XP, FL, 1.6], [XP, FL, BW], [XP, CE, BW], [XP, CE, 1.6]], '#15161a');
    const o = clipPoly([[XP, 0, 3.35], [XP, 0, 5.2], [XP, 2.7, 5.2], [XP, 2.7, 3.35]]);
    if (o.length > 2) {
      pathPoly(o); const c = o.reduce((a, p) => [a[0] + p[0] / o.length, a[1] + p[1] / o.length], [0, 0]);
      const rg = ctx.createRadialGradient(c[0], c[1], 2, c[0], c[1], 140); rg.addColorStop(0, '#ff6a5a'); rg.addColorStop(0.5, '#d0201a'); rg.addColorStop(1, '#5a0806');
      ctx.fillStyle = rg; ctx.fill();
      ctx.globalCompositeOperation = 'lighter'; glow(GLOW_RED, c[0], c[1] + 30, 260, 0.55); ctx.globalCompositeOperation = 'source-over';
    }
  }
  // red LED strip on wall
  ctx.globalCompositeOperation = 'lighter';
  for (let k = -50; k <= 50; k++) {
    const p = proj(k * 0.55, 2.95, BW - 0.02); if (!p || p[0] < -10 || p[0] > W + 10) continue;
    const s = Math.max(1, C.f / p[2] * 0.03);
    ctx.fillStyle = 'rgba(255,40,40,0.95)'; ctx.fillRect(p[0] - s, p[1] - s, s * 2, s * 2);
    glow(GLOW_RED, p[0], p[1], s * 7, 0.5);
  }
  ctx.globalCompositeOperation = 'source-over';
  // conveyor
  const ZA = 3.5, ZB = 5.0, belt = convOff(t) * F_S;
  fillPoly([[-60, 0, ZA], [60, 0, ZA], [60, 0, ZB], [-60, 0, ZB]], '#2b2d33');
  ctx.save(); const top = clipPoly([[-60, 0, ZA], [60, 0, ZA], [60, 0, ZB], [-60, 0, ZB]]); if (top.length > 2) { pathPoly(top); ctx.clip(); }
  for (let k = -40; k <= 40; k++) { const x = k * 0.48 + (belt % 0.48); line3([x, 0, ZA], [x, 0, ZB], 'rgba(0,0,0,0.45)', 1.4); }
  ctx.restore();
  fillPoly([[-60, 0, ZA], [60, 0, ZA], [60, FL, ZA], [-60, FL, ZA]], '#18191d');
  line3([-60, 0, ZA], [60, 0, ZA], 'rgba(150,155,170,0.6)', 1.6);
  for (let k = -30; k <= 30; k++) { const x = k * 1.6 + (belt % 1.6); const p = proj(x, -0.35, ZA - 0.01); if (p) { ctx.fillStyle = '#0c0c0e'; const r = C.f / p[2] * 0.06; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fill(); } }
  // ceiling lamps + light cones
  ctx.globalCompositeOperation = 'lighter';
  for (let k = -10; k <= 10; k++) {
    const x = k * 3.2;
    const a = proj(x - 0.16, CE - 0.1, F_Z), b = proj(x + 0.16, CE - 0.1, F_Z), c = proj(x + 1.05, 0, F_Z), d = proj(x - 1.05, 0, F_Z);
    if (!a || !b || !c || !d) continue;
    if (Math.max(a[0], c[0]) < -50 || Math.min(b[0], d[0]) > W + 50) continue;
    const g = ctx.createLinearGradient(0, a[1], 0, d[1]); g.addColorStop(0, 'rgba(200,210,230,0.24)'); g.addColorStop(1, 'rgba(200,210,230,0.02)');
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
    const m = proj(x, CE - 0.1, F_Z); glow(GLOW_W, m[0], m[1], C.f / m[2] * 0.7, 0.9);
    const fl = proj(x, 0.01, F_Z); if (fl) { ctx.save(); ctx.translate(fl[0], fl[1]); ctx.scale(1, 0.32); glow(GLOW_W, 0, 0, C.f / fl[2] * 1.2, 0.18); ctx.restore(); }
  }
  ctx.globalCompositeOperation = 'source-over';
}
function drawArm(t, front) {
  const [ty, tz, k] = armTarget(t);
  const B = [0, 5.6, 4.0], L1 = 2.05, L2 = 2.05;
  const vz = tz - B[2], vy = ty - B[1], d = Math.min(L1 + L2 - 0.01, Math.hypot(vz, vy));
  const th = Math.atan2(vy, vz), a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const e1 = [B[2] + L1 * Math.cos(th + a), B[1] + L1 * Math.sin(th + a)], e2 = [B[2] + L1 * Math.cos(th - a), B[1] + L1 * Math.sin(th - a)];
  const E = e1[0] < e2[0] ? e1 : e2;
  const pts = [[0, B[1], B[2]], [0, E[1], E[0]], [0, ty, tz]];
  const sp = pts.map(p => proj(p[0], p[1], p[2])); if (sp.some(p => !p)) return;
  const sc = i => C.f / sp[i][2];
  ctx.lineCap = 'round';
  const seg2 = (i, j, w) => {
    ctx.beginPath(); ctx.moveTo(sp[i][0], sp[i][1]); ctx.lineTo(sp[j][0], sp[j][1]);
    ctx.strokeStyle = '#0c0d10'; ctx.lineWidth = w * sc(i) + 4; ctx.stroke();
    ctx.strokeStyle = '#4b4f5a'; ctx.lineWidth = w * sc(i); ctx.stroke();
    ctx.strokeStyle = 'rgba(200,205,220,0.35)'; ctx.lineWidth = w * sc(i) * 0.25; ctx.beginPath(); ctx.moveTo(sp[i][0] - w * sc(i) * 0.2, sp[i][1]); ctx.lineTo(sp[j][0] - w * sc(i) * 0.2, sp[j][1]); ctx.stroke();
  };
  seg2(0, 1, 0.2); seg2(1, 2, 0.15);
  for (let i = 0; i < 3; i++) {
    const r = (i === 2 ? 0.1 : 0.17) * sc(i);
    ctx.beginPath(); ctx.arc(sp[i][0], sp[i][1], r + 2, 0, 7); ctx.fillStyle = '#0c0d10'; ctx.fill();
    ctx.beginPath(); ctx.arc(sp[i][0], sp[i][1], r, 0, 7); ctx.fillStyle = '#3a3d46'; ctx.fill();
    ctx.beginPath(); ctx.arc(sp[i][0], sp[i][1], r * 0.62, 0, 7); ctx.strokeStyle = '#ff3b30'; ctx.lineWidth = Math.max(1.5, r * 0.22); ctx.stroke();
    ctx.globalCompositeOperation = 'lighter'; glow(GLOW_RED, sp[i][0], sp[i][1], r * 3.2, 0.5); ctx.globalCompositeOperation = 'source-over';
  }
  // gripper fingers
  const g = sp[2], s2 = sc(2), open = k > 0.97 ? 1 : 0;
  ctx.strokeStyle = '#0c0d10'; ctx.lineWidth = 0.05 * s2 + 3;
  for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.moveTo(g[0] + sgn * 0.06 * s2, g[1]); ctx.lineTo(g[0] + sgn * (0.1 + open * 0.05) * s2, g[1] + 0.14 * s2); ctx.stroke(); }
  ctx.strokeStyle = '#5a5e6a'; ctx.lineWidth = 0.05 * s2;
  for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.moveTo(g[0] + sgn * 0.06 * s2, g[1]); ctx.lineTo(g[0] + sgn * (0.1 + open * 0.05) * s2, g[1] + 0.14 * s2); ctx.stroke(); }
  // phone carried by gripper (screen dark)
  let carrying = true; for (let j = 0; j <= 7; j++) { const h = handT(j); if (t > h && t < h + 0.33) carrying = false; }
  if (t > handT(7) + 0.05) carrying = false;
  if (carrying) { // a rod with a coin dangling from it
    const a = proj(0, ty - 0.08, tz), b = proj(0, ty - 0.08, tz - 0.75), cc = proj(0, ty - 0.48, tz - 0.75);
    if (a && b && cc) {
      ctx.lineCap = 'round'; ctx.strokeStyle = '#141418'; ctx.lineWidth = C.f / a[2] * 0.025; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(a[0], b[1] - 10, b[0], b[1]); ctx.stroke();
      ctx.strokeStyle = 'rgba(160,160,170,0.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(cc[0], cc[1]); ctx.stroke();
      drawCoin3D(0, ty - 0.48, tz - 0.75, t * 2.2, 0, 1, 0);
    }
  }
}

// ---------------------------------------------------------------- hero + rescue actors (plaza)
const STAND_P = P(Object.assign({}, STAND));
function heroAt(t) {
  const ph = t * v / CROWD.stride + 0.37;
  let x = xHeroWalk(Math.min(t, T_EDGE)), z = LANE1, h = 0, pose, phone = 1, white = 1;
  const walk = walkPose(ph, 1);
  const TEET = P({ lean: 16, neck: 6, rt: 22, rk: 2, lt: -16, lk: 12, lsa: 100, rsa: 84, lea: 6, rea: 10, lab: 8, rab: 20, rot: 8 });
  if (t < T_EDGE) { pose = walk; }
  else if (t < 19.6) { const k = seg(t, T_EDGE, 19.6); x += 0.12 * easeOut(k); pose = blend(walkPose(ph, 1), TEET, ease(k)); phone = 1; }
  else if (t < 20.3) {
    x += 0.12; const k = t - 19.6;
    pose = P(Object.assign({}, TEET, { lsa: 100 + 75 * Math.sin(k * 2 * Math.PI * 2.4), rsa: 100 + 75 * Math.sin(k * 2 * Math.PI * 2.4 + 2.4), rot: 9 + 7 * Math.sin(k * 2 * Math.PI * 1.6), lean: 14 + 4 * Math.sin(k * 9) }));
    phone = 0;
  }
  else if (t < 20.65) { x += 0.12; const k = ease(seg(t, 20.3, 20.65)); pose = blend(P(Object.assign({}, TEET, { lsa: 100, rsa: 100 })), P({ lean: -8, neck: 26, rt: 14, rk: 4, lt: -10, lk: 8, lsa: 40, rsa: 40, lea: 20, rea: 20, lab: 25, rab: 25, rot: -6 }), k); phone = 0; }
  else if (t < 21.25) { const k = seg(t, 20.65, 21.25); x = EDGE - 0.18 - 0.67 * ease(k); const bp = walkPose(-k * 1.0 + 0.25, 0, 16); bp.neck = 24; pose = blend(P({ lean: -8, neck: 26, rt: 14, rk: 4, lt: -10, lk: 8, lsa: 40, rsa: 40, lea: 20, rea: 20, lab: 25, rab: 25, rot: -6 }), bp, ease(k * 3)); phone = 0; }
  else if (t < 22.05) { x = EDGE - 0.85; const k = ease(seg(t, 21.25, 21.95)); pose = P(Object.assign({}, STAND, { neck: lerp(30, -42, k), lean: lerp(2, -10, k), lab: lerp(9, 16, k), rab: lerp(9, 16, k), lsa: lerp(3, 12, k), rsa: lerp(3, 12, k), lea: lerp(8, 30, k), rea: lerp(8, 30, k) })); phone = 0; }
  else if (t < T_DROP) { const k = ease(seg(t, 22.05, T_DROP)); x = EDGE - 0.85 - 0.45 * k; h = 180 * k; pose = blend(P(Object.assign({}, STAND, { neck: -42, lean: -10, lab: 16, rab: 16, lsa: 12, rsa: 12, lea: 30, rea: 30 })), GRAB, k); phone = 0; }
  else if (t < 24.48) { const k = seg(t, T_DROP, 24.48); x = EDGE - 1.3 + 0.22 * k; h = 180; pose = P(Object.assign({}, GRAB, { lean: 12 + 3 * Math.sin(t * 17), lt: 18 + 4 * Math.sin(t * 9), rt: -22 })); phone = 0; }
  else if (t < 25.0) { const k = seg(t, 24.48, 25.0); x = EDGE - 1.08 + 0.2 * easeOut(k); h = 180; pose = blend(P(Object.assign({}, GRAB, { lean: -10 })), LIE, easeIn(k)); phone = 0; }
  else if (t < 25.62) { x = EDGE - 0.88; h = 180; const b = Math.max(0, Math.sin((t - 25.0) * 20)) * Math.exp(-(t - 25) * 8) * 6; pose = P(Object.assign({}, LIE, { rot: -90 + b })); phone = 0; }
  else if (t < 26.15) {
    x = EDGE - 0.88 + 0.12 * seg(t, 25.62, 26.15); h = 180; const k = seg(t, 25.62, 26.15);
    pose = k < 0.5 ? blend(LIE, SIT, ease(k * 2)) : blend(SIT, P(Object.assign({}, STAND, { neck: -6 })), ease(k * 2 - 1)); phone = 0;
  }
  else {
    x = EDGE - 0.76; h = 180; phone = 0;
    const sk = seg(t, 26.18, 26.48);
    const base = P(Object.assign({}, STAND, { neck: -4 }));
    const swing = P(Object.assign({}, STAND, { neck: -4, lsa: lerp(20, 135, easeOut(sk)), lea: 10, lab: lerp(40, 10, sk), lean: 8, rt: -8, lt: 10 }));
    pose = t < 26.18 ? base : t < 26.7 ? swing : blend(swing, base, ease(seg(t, 26.7, 27.0)));
    if (t > 27.1) { h = lerp(180, 100, ease(seg(t, 27.1, 27.5))); }
  }
  return { x, y: 0, z, h, pose, phone, white, glow: 0.9, role: 'hero' };
}
const GRAB = P({ lean: 12, neck: -6, lt: 18, lk: 10, rt: -22, rk: 6, lsa: 80, rsa: 80, lea: 8, rea: 8, lab: 6, rab: 6 });
const LIE = P({ rot: -90, neck: -10, lt: 25, lk: 30, rt: 10, rk: 15, lsa: 140, rsa: 120, lea: 20, rea: 30, lab: 30, rab: 35 });
const SIT = P({ rot: -12, lean: 12, neck: 0, lt: 80, lk: 75, rt: 70, rk: 60, lsa: 20, rsa: -30, lea: 20, rea: 10, lab: 15, rab: 15 });
const SHOVE = P({ lean: 16, neck: 20, lt: 16, lk: 8, rt: -20, rk: 8, lsa: 88, rsa: 88, lea: 0, rea: 0, lab: 4, rab: 4 });

function g1At(t) {
  const ph = t * v / CROWD.stride + 0.81;
  let x = xHeroWalk(t) - 5.25, z = LANE1, h = 0, pose = walkPose(ph, 1), phone = 1, white = 0;
  if (t >= T_DROP && t < 24.45) { x = xHeroWalk(T_DROP) - 5.25 + 0.24 * seg(t, T_DROP, 24.45); pose = walkPose(T_DROP * v / CROWD.stride + 0.81 + (t - T_DROP) * 0.5, 1, 12); }
  else if (t >= 24.45 && t < 25.0) {
    x = xHeroWalk(T_DROP) - 5.25 + 0.24 - 0.2 * ease(seg(t, 24.6, 25.0));
    const k = seg(t, 24.4, 24.52), r = seg(t, 24.62, 24.95);
    pose = blend(blend(walkPose(ph, 1, 12), SHOVE, easeOut(k)), walkPose(ph, 1, 12), ease(r));
  }
  else if (t >= 25.0 && t < 26.33) {
    const k = seg(t, 25.0, 26.33), x0 = xHeroWalk(T_DROP) - 5.25 + 0.04;
    x = lerp(x0, EDGE - 0.98, k); z = lerp(LANE1, LANE1 + 0.62, ease(seg(t, 25.0, 25.8)));
    pose = walkPose(25.0 * 0.83 + (t - 25.0) * 0.6, 1, 18); h = -12 * Math.sin(Math.PI * seg(t, 25.0, 25.8));
  }
  else if (t >= 26.33) {
    x = EDGE - 0.98 + 0.06 * easeOut(seg(t, 26.33, 26.6)); z = LANE1 + 0.62;
    const k = ease(seg(t, 26.36, 26.85));
    pose = blend(walkPose(26.33 * 0.83, 1, 18), P(Object.assign({}, STAND, { neck: lerp(-6, -14, k), lean: lerp(9, -3, k) })), easeOut(seg(t, 26.33, 26.6)));
    pose.neck = lerp(-6, 14, k) - 26 * ease(seg(t, 26.6, 26.95));
    phone = 0;
    white = ease(seg(t, 26.62, 26.96));
    if (t > 27.1) h = lerp(0, -80, ease(seg(t, 27.1, 27.5)));
  }
  return { x, y: 0, z, h, pose, phone, white, glow: 0.9, role: 'g1' };
}

// flying phones
function heroPhone(t) {
  if (t < 19.62 || t > 21.6) return null;
  const p = phoneBallistic([EDGE - 0.06 + 0.85, 1.58, LANE1], [0.35, 1.1, 0.05], 19.62, t);
  return p && Object.assign(p, { on: 1, crack: 0, hero: 1 });
}
function g1Phone(t) {
  if (t < 26.36 || t > 28.2) return null;
  const p = phoneBallistic([EDGE - 0.98 + 0.75, 1.58, LANE1 + 0.62], [2.4, 2.6, -0.4], 26.36, t);
  return p && Object.assign(p, { on: 1 });
}

// generic freeing chain events: freer at (xs + gap, z) facing -X slaps phone of a zombie arriving at xs
const EVENTS = [];
function addFree(z, xs, tf, opt = {}) { const e = Object.assign({ z, xs, tf, id: EVENTS.length }, opt); EVENTS.push(e); return e; }
function freedActor(e, t) {
  const ph = t * v / CROWD.stride + hash(e.id * 3.3);
  let x, pose, phone = 1, white = 0, h = 0;
  if (t < e.tf) { x = e.xs - v * (e.tf - t); pose = walkPose(ph, 1); }
  else {
    x = e.xs + 0.05 * easeOut(seg(t, e.tf, e.tf + 0.25));
    const k = ease(seg(t, e.tf + 0.03, e.tf + 0.45));
    pose = blend(walkPose(e.tf * v / CROWD.stride + hash(e.id * 3.3), 1), P(Object.assign({}, STAND, { neck: -6, lean: lerp(9, -3, k) })), easeOut(seg(t, e.tf, e.tf + 0.22)));
    pose.neck = lerp(-6, 14, k) - 22 * ease(seg(t, e.tf + 0.3, e.tf + 0.6));
    phone = 0; white = ease(seg(t, e.tf + 0.18, e.tf + 0.45));
    if (e.turn !== false) { const tk = ease(seg(t, e.tf + 0.75, e.tf + 1.1)); h = 180 * tk; if (tk > 0 && tk < 1) { const wp = walkPose(t * 1.6, 0, 10); pose = blend(pose, wp, Math.sin(Math.PI * tk) * 0.8); } }
  }
  return { x, y: 0, z: e.z, h, pose, phone, white, glow: 0.8 };
}
function freerArm(base, t, tf, side) {
  // slap animation on the freer around tf
  const k = seg(t, tf - 0.2, tf + 0.05), r = seg(t, tf + 0.15, tf + 0.45);
  if (k <= 0 || r >= 1) return base;
  const o = Object.assign({}, base);
  const key = side < 0 ? 'lsa' : 'rsa', ab = side < 0 ? 'lab' : 'rab', el = side < 0 ? 'lea' : 'rea';
  o[key] = lerp(lerp(base[key], 140, easeOut(k)), base[key], ease(r)); o[ab] = lerp(30, base[ab], ease(r)); o[el] = 8; o.lean = (base.lean || 0) + 6 * (1 - r);
  return o;
}
function eventPhone(e, t) {
  if (t < e.tf || t > e.tf + 6) return null;
  const vx = e.pvx !== undefined ? e.pvx : 1.6 + hash(e.id * 7) * 1.2, vz = (hash(e.id * 11) - 0.5) * 1.6;
  const p = phoneBallistic([e.xs + 0.75, 1.58, e.z], [vx, 2.4 + hash(e.id) * 0.8, vz], e.tf, t);
  return p && Object.assign(p, { on: 1, crack: e.id + 1 });
}

function initScene() {
  // hide lattice slots replaced by scripted actors
  const a = findAgent(xHeroWalk(10), LANE1, 10); if (a) HIDE.add(a.id);
  const b = findAgent(xHeroWalk(10) - 5.25, LANE1, 10); if (b) HIDE.add(b.id);
  // montage chain: hero lane (z=LANE1) and g1 lane
  const Z = i => CROWD.Z0 + i * CROWD.sp;
  // 28 – 31.8 : first chain (hero at EDGE-0.76, g1 at EDGE-0.98+... )
  addFree(LANE1, EDGE - 1.42, 28.77, { by: 'hero' });
  addFree(LANE1 + 0.62, EDGE - 1.62, 29.38, { by: 'g1' });
  addFree(LANE1, EDGE - 2.08, 30.60, {});
  addFree(LANE1 + 0.62, EDGE - 2.28, 31.21, {});
  // 32.4 – 36 : chain spreading across lanes
  const lanes = [2, 3, 4, 5, 6, 7, 8];
  let tt = 32.43;
  const xs0 = { 2: EDGE - 1.9, 3: EDGE - 2.9, 4: EDGE - 3.4, 5: EDGE - 2.6, 6: EDGE - 3.1, 7: EDGE - 2.4, 8: EDGE - 3.6 };
  for (let r = 0; r < 3; r++) for (const L of lanes) {
    addFree(Z(L), xs0[L] - r * 0.66, tt, { wave: true, turn: true });
    tt += BEAT * 0.5;
  }
}

// actors visible in the plaza at time t
function plazaActors(t) {
  const list = [];
  const hero = heroAt(t), g1 = g1At(t);
  if (t > 31.8) { hero.x = EDGE - 0.76; hero.h = 180; hero.pose = STAND_P; }
  if (t > 27.5) { // montage poses: hero & g1 face upstream and slap
    hero.h = 180; hero.x = EDGE - 0.76; hero.z = LANE1;
    hero.pose = freerArm(P(Object.assign({}, STAND, { neck: -2 })), t, 28.77, 1);
    g1.h = 180; g1.x = EDGE - 0.98; g1.z = LANE1 + 0.62; g1.white = 1;
    g1.pose = freerArm(P(Object.assign({}, STAND, { neck: -2 })), t, 29.38, 1);
  }
  list.push(hero, g1);
  for (const e of EVENTS) {
    if (t < e.tf - 6) continue;
    const a = freedActor(e, t);
    // freed actors become freers for the next event in their lane
    for (const e2 of EVENTS) if (e2 !== e && Math.abs(e2.z - e.z) < 0.05 && e2.tf > e.tf && Math.abs(e2.xs - (e.xs - 0.66)) < 0.05) a.pose = freerArm(a.pose, t, e2.tf, 1);
    list.push(a);
  }
  // wave lanes: their first freers (white guards standing) appear from the hero group
  if (t > 32.0) {
    for (const L of [2, 3, 4, 5, 6, 7, 8]) {
      const z = CROWD.Z0 + L * CROWD.sp;
      const first = EVENTS.find(e => e.wave && Math.abs(e.z - z) < 0.05);
      if (!first) continue;
      const pose = freerArm(P(Object.assign({}, STAND, { neck: -2 })), t, first.tf, 1);
      list.push({ x: first.xs + 0.66, y: 0, z, h: 180, pose, phone: 0, white: 1, glow: 0.8 });
    }
  }
  return list;
}
function plazaPhones(t) {
  const ph = [];
  const a = heroPhone(t); if (a) ph.push(a);
  const b = g1Phone(t); if (b) ph.push(b);
  for (const e of EVENTS) { const p = eventPhone(e, t); if (p) ph.push(p); }
  return ph;
}

// aerial finale whites
const AER = [];
(function () { for (let i = 0; i < 52; i++) AER.push({ x: EDGE - 3 - Math.pow(hash(i * 3.7), 1.6) * 80, z: CROWD.Z0 + 0.5 + hash(i * 9.1) * 40, t0: 35.6 + (i < 18 ? -10 : (i - 18) * 0.19), id: i }); })();
function aerialWhites(t) {
  const out = [];
  for (const w of AER) {
    if (t < w.t0) continue;
    const k = ease(seg(t, w.t0, w.t0 + 0.3));
    const x = w.x - 0.55 * Math.max(0, t - Math.max(w.t0, 36));
    const ph = t * 0.55 + w.id * 0.37;
    const pose = walkPose(-ph, 0, 14); pose.neck = -4;
    out.push({ x, y: 0, z: w.z, h: 180, pose, phone: 1 - k, white: k, glow: 2.4, pop: seg(t, w.t0, w.t0 + 0.5) });
  }
  return out;
}

// ---------------------------------------------------------------- shots
function camHero(t, dx, y, dz, yaw, pitch, fov) { const x = heroAt(t).x; return { x: x + dx, y, z: dz, yaw, pitch, fov }; }
const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
function lookK(t, t0, t1, p0, p1, q0, q1, f0, f1, e = ease) { const k = e(seg(t, t0, t1)); const p = L3(p0, p1, k), q = L3(q0, q1, k); return look(p[0], p[1], p[2], q[0], q[1], q[2], lerp(f0, f1, k)); }
const E = EDGE;
const SHOTS = [
  { t0: 0, t1: 5.57, kind: 'factory' },
  { t0: 5.57, t1: 8.31, kind: 'plaza', cam: t => { const k = seg(t, 5.57, 8.31); return camHero(t, lerp(2.4, 1.4, k), lerp(2.0, 2.3, k), lerp(-5.0, -5.8, k), lerp(-16, -10, k), 9, 50); } },
  { t0: 8.31, t1: 9.22, kind: 'plaza', cam: t => { const k = seg(t, 8.31, 9.22); return { x: E - 40 + 3 * k, y: 60, z: 14 + 2 * k, yaw: 90, pitch: 82, fov: 58 }; } },
  { t0: 9.22, t1: 10.4, kind: 'plaza', cam: t => lookK(t, 9.22, 10.4, [E + 12, 30, -7], [E + 10, 27, -6], [E - 20, 0, 18], [E - 20, 0, 18], 60, 60, x => x) },
  { t0: 10.4, t1: 12.6, kind: 'plaza', cam: t => { const k = seg(t, 10.4, 12.6); return { x: E + 9 - 2 * k, y: 3.4 + 0.6 * k, z: -7.5 + 1.0 * k, yaw: -42, pitch: 6, fov: 56 }; } },
  { t0: 12.6, t1: 16.0, kind: 'plaza', cam: t => { const k = seg(t, 12.6, 16.0); return camHero(t, lerp(-4.6, -3.9, k), 2.6, lerp(-6.6, -6.0, k), lerp(28, 32, k), 11, 50); } },
  { t0: 16.0, t1: 19.3, kind: 'plaza', cam: t => { const k = seg(t, 16.0, 19.3); return camHero(t, lerp(-2.5, -2.0, k), 2.0, lerp(-4.3, -3.8, k), lerp(30, 36, k), 8, 50); } },
  { t0: 19.3, t1: 20.6, kind: 'plaza', cam: t => { const d = ease(seg(t, 19.72, 20.35)) * (1 - ease(seg(t, 20.35, 20.6))); return lookK(t, 19.3, 20.6, [E + 3.4, 1.05, 1.7], [E + 3.0, 0.95, 1.6], [E - 0.15, 1.25 - d * 1.6, 0.8], [E - 0.2, 1.2 - d * 1.6, 0.8], 54, 54, x => x); } },
  { t0: 20.6, t1: T_DROP, kind: 'plaza', cam: t => { const h = heroAt(t); return lookK(t, 20.6, T_DROP, [h.x + 0.05, 0.75, -2.7], [h.x, 0.85, -2.2], [h.x, 1.35, 0.8], [h.x, 1.45, 0.8], 46, 38); } },
  { t0: T_DROP, t1: 24.48, kind: 'plaza', cam: t => lookK(t, T_DROP, 24.48, [E - 1.5, 1.9, -3.4], [E - 1.4, 1.8, -3.1], [E - 1.6, 1.05, 0.95], [E - 1.45, 1.05, 0.95], 50, 48, x => x) },
  { t0: 24.48, t1: 25.62, kind: 'plaza', cam: t => lookK(t, 24.48, 25.62, [E - 1.4, 1.35, -2.6], [E - 1.4, 1.2, -2.8], [E - 1.15, 0.8, 0.95], [E - 1.1, 0.6, 0.95], 52, 52, x => x) },
  { t0: 25.62, t1: 27.55, kind: 'plaza', cam: t => lookK(t, 25.62, 27.55, [E - 1.2, 1.45, -2.7], [E - 1.3, 1.6, -3.3], [E - 0.9, 0.85, 1.05], [E - 0.9, 1.0, 1.1], 52, 52, x => x) },
  { t0: 27.55, t1: 29.99, kind: 'plaza', cam: t => lookK(t, 27.55, 29.99, [E - 3.0, 2.3, -4.4], [E - 2.6, 2.2, -4.2], [E - 1.5, 0.9, 1.2], [E - 1.6, 0.9, 1.2], 52, 52, x => x) },
  { t0: 29.99, t1: T_BREAK, kind: 'plaza', cam: t => lookK(t, 29.99, T_BREAK, [E + 2.3, 1.5, -1.7], [E + 2.0, 1.7, -1.5], [E - 1.9, 1.0, 1.3], [E - 2.0, 1.0, 1.3], 54, 54, x => x) },
  { t0: T_BREAK, t1: T_BACK, kind: 'break' },
  { t0: T_BACK, t1: 36.0, kind: 'plaza', cam: t => lookK(t, T_BACK, 36.0, [E - 2.4, 2.4, -5.0], [E - 6.5, 14, -11], [E - 2.6, 0.9, 3.5], [E - 3.5, 0, 6], 56, 58) },
  { t0: 36.0, t1: 41.6, kind: 'plaza', cam: t => lookK(t, 36.0, 41.6, [E + 6, 17, -4], [E + 14, 44, -9], [E - 13, 0, 14], [E - 24, 0, 19], 58, 60, x => x) },
  { t0: 41.6, t1: 43, kind: 'end' }
];

function drawPhoneObjects(list) {
  for (const p of list) {
    if (p.landed) drawCoin3D(p.x, 0.012, p.z, p.spin * DEG, 1, 0.8, 0);
    else {
      drawCoin3D(p.x, p.y, p.z, p.spin * DEG * 1.4, 0, 1, 0);
      const c = proj(p.x, p.y, p.z); if (c) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_CY, c[0], c[1], C.f / c[2] * 0.5, 0.5); ctx.globalCompositeOperation = 'source-over'; }
    }
  }
}

function renderPlaza(t, cam) {
  setCam(cam);
  drawBackdrop(t);
  const face = drawPlaza(t);
  let actors = [];
  const wide = cam.y > 8;
  if (t >= 36) actors = aerialWhites(t);
  else if (t > 5.5) actors = plazaActors(t);
  // in aerial shots before the rescue show hero tiny only
  const blockers = actors.filter(a => a.white > 0.01 || a.role || a.phone === 0 || (a.x > EDGE - 3 && a.x < EDGE)).map(a => ({ x: a.x, z: a.z, r: 0.62, side: a.z < 1.0 ? 1 : 0 }));
  const crowd = crowdAt(t, { hide: HIDE, blockers, maxIz: wide ? CROWD.nz : 26 });
  // scripted zombies replace crowd members in the same spot: remove near-duplicates
  const all = crowd.concat(actors);
  // flying/landed phones
  const phones = t > 19 ? plazaPhones(t) : [];
  const landed = phones.filter(p => p.landed), flying = phones.filter(p => !p.landed);
  if (landed.length) drawPhoneObjects(landed);
  drawFigures(all, face);
  if (flying.length) { if (face) clipOutside(face); drawPhoneObjects(flying); if (face) ctx.restore(); }
  // heavenly light on the hero when he looks up
  if (t > 20.9 && t < 24.6) {
    const k = ease(seg(t, 21.0, 21.9)) * (1 - ease(seg(t, 23.6, 24.5))); const h = actors[0];
    const top = proj(h.x - 1.2, 9, h.z + 0.6), bl = proj(h.x - 0.55, 0, h.z), br = proj(h.x + 0.55, 0, h.z);
    if (top && bl && br && k > 0) {
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(top[0], top[1], (bl[0] + br[0]) / 2, bl[1]);
      g.addColorStop(0, `rgba(220,235,255,0)`); g.addColorStop(0.5, `rgba(220,235,255,${0.10 * k})`); g.addColorStop(1, `rgba(230,240,255,${0.22 * k})`);
      ctx.beginPath(); ctx.moveTo(top[0] - 8, top[1]); ctx.lineTo(top[0] + 8, top[1]); ctx.lineTo(br[0], br[1]); ctx.lineTo(bl[0], bl[1]); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
      const hp = proj(h.x, 1.7, h.z); if (hp) glow(GLOW_W, hp[0], hp[1], C.f / hp[2] * 0.9, 0.35 * k);
      ctx.globalCompositeOperation = 'source-over';
    }
  }
  // freeing pops
  ctx.globalCompositeOperation = 'lighter';
  for (const a of actors) {
    let pk = 0;
    if (a.pop !== undefined) pk = a.pop; else if (a.white > 0 && a.white < 1) pk = a.white;
    if (pk > 0 && pk < 1) { const p = proj(a.x, 1.3, a.z); if (p) { const s = C.f / p[2]; glow(GLOW_W, p[0], p[1], s * (0.6 + 1.8 * pk), 0.9 * (1 - pk)); ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - pk)})`; ctx.lineWidth = Math.max(1, s * 0.04); ctx.beginPath(); ctx.arc(p[0], p[1], s * (0.3 + 1.6 * pk), 0, 7); ctx.stroke(); } }
  }
  ctx.globalCompositeOperation = 'source-over';
  return actors;
}

function drawImpact(x, y, s, k) {
  if (k <= 0 || k >= 1) return;
  ctx.save(); ctx.translate(x, y); ctx.globalCompositeOperation = 'lighter';
  glow(GLOW_W, 0, 0, s * (1 + k * 1.5), 1 - k);
  ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineWidth = Math.max(1.5, s * 0.06) * (1 - k * 0.6); ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + 0.2; const r0 = s * (0.25 + k * 0.6), r1 = s * (0.55 + k * 1.1) * (i % 2 ? 0.7 : 1); ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke(); }
  ctx.restore();
}

function renderFrame(t) {
  CUR_T = t;
  const shot = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  ctx.setTransform(1.5, 0, 0, 1.5, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (shot.kind === 'factory') {
    const e = ease(seg(t, 0, 3.9));
    const hx = figX(HERO_I, t);
    const fk = ease(seg(t, 3.75, 5.3));
    let cam = { x: lerp(lerp(1.0, 0.45, e), hx + 0.6, fk), y: lerp(1.75, 1.6, e), z: lerp(lerp(-2.0, -0.9, e), -1.4, fk), yaw: lerp(lerp(-12, -7, e), 16, fk), pitch: 1, fov: 50 };
    const sh = []; for (let j = 0; j <= 7; j++) { const s = shake(t, handT(j), 0.025, 0.25); sh.push(s); }
    for (const s of sh) { cam.x += s[0]; cam.y += s[1]; cam.roll = (cam.roll || 0) + s[2] * 10; }
    setCam(cam);
    drawFactory(t);
    const figs = factoryFigures(t);
    drawFigures(figs, null);
    drawArm(t);
    // handout flash on hands
    ctx.globalCompositeOperation = 'lighter';
    for (const f of figs) if (f.flash > 0) { const p = proj(f.x, 1.62, F_Z - 0.8); if (p) { glow(GLOW_CY, p[0], p[1], C.f / p[2] * (0.5 + 1.0 * (1 - f.flash)), f.flash * 1.0); glow(GLOW_W, p[0], p[1], C.f / p[2] * 0.25, f.flash * 0.8); } }
    ctx.globalCompositeOperation = 'source-over';
  } else if (shot.kind === 'plaza') {
    const cam = Object.assign({}, shot.cam(t));
    for (const [t0, a, d] of [[T_DROP, 0.09, 0.6], [24.5, 0.07, 0.4], [25.0, 0.05, 0.35], [26.33, 0.04, 0.3], [26.94, 0.03, 0.3], [T_BACK, 0.06, 0.45]]) { const s = shake(t, t0, a, d); cam.x += s[0]; cam.y += s[1]; cam.roll = (cam.roll || 0) + s[2] * 12; }
    renderPlaza(t, cam);
    // shove impact
    if (t > 24.45 && t < 24.9) { const h = heroAt(24.5); const p = proj(h.x - 0.25, 1.35, h.z); if (p) drawImpact(p[0], p[1], C.f / p[2] * 0.5, seg(t, 24.48, 24.85)); }
    if (t > 26.3 && t < 26.7) { const p = proj(EDGE - 0.98 + 0.7, 1.62, LANE1 + 0.62); if (p) drawImpact(p[0], p[1], C.f / p[2] * 0.35, seg(t, 26.34, 26.62)); }
    if (t > 19.6 && t < 19.95) { const p = proj(EDGE - 0.06 + 0.8, 1.98, LANE1); if (p) drawImpact(p[0], p[1], C.f / p[2] * 0.3, seg(t, 19.62, 19.9)); }
    for (const e of EVENTS) if (t > e.tf - 0.02 && t < e.tf + 0.3) { const p = proj(e.xs + 0.75, 1.62, e.z); if (p) drawImpact(p[0], p[1], C.f / p[2] * 0.3, seg(t, e.tf, e.tf + 0.26)); }
  } else if (shot.kind === 'break') {
    renderBreak(t);
  } else {
    renderEnd(t);
  }
  post(t);
}

function renderBreak(t) {
  const k = seg(t, T_BREAK, T_BACK);
  const PX = EDGE - 2.7, PZ = 0.32;
  setCam(look(PX + 0.55 - 0.06 * k, 0.3, -0.5, PX, 0.08, PZ, 40 - 3 * k));
  drawBackdrop(t, { city: true });
  const face = drawPlaza(t, { grid: true });
  const crowd = crowdAt(t, { hide: HIDE, maxIz: 8 }).filter(a => a.y > -0.01 && Math.hypot(a.x - C.x, a.z - C.z) > 2.2);
  drawFigures(crowd, face);
  // the coin wobbles flat like a spinning disc settling
  const q = t - T_BREAK, tilt = 0.55 * Math.exp(-q * 3.2) + 0.03, prec = q * (9 + q * 26);
  const lift = 0.085 * Math.sin(tilt);
  drawShadow(PX, PZ, 0.13, 0.9);
  drawCoin3D(PX, 0.012 + lift, PZ, prec, 1, 1, 0, 0.085, tilt);
  const p = proj(PX, 0.02, PZ);
  if (p) { const g = ctx.createRadialGradient(p[0], p[1], 60, p[0], p[1], 600); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
}

function renderEnd(t) {
  const k = seg(t, 41.6, T_HIT);
  renderPlaza(t, look(EDGE + 14, 46 + 2 * k, -9, EDGE - 24, 0, 19, 60));
  ctx.fillStyle = `rgba(0,0,0,${0.35 + 0.6 * ease(k)})`; ctx.fillRect(0, 0, W, H);
  if (t >= T_HIT) {
    const q = t - T_HIT;
    ctx.fillStyle = '#050506'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter'; glow(GLOW_W, W / 2, H / 2 - 20, 380, 0.25 * Math.exp(-q * 3) + 0.12); ctx.globalCompositeOperation = 'source-over';
    const s = 1 + 0.35 * Math.exp(-q * 14);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(s, s);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff'; ctx.shadowColor = 'rgba(255,255,255,0.6)'; ctx.shadowBlur = 30;
    ctx.font = '190px Anton'; ctx.fillText('STOP', 0, -88);
    ctx.font = '118px Anton'; ctx.fillText('CHASING.', 0, 66);
    ctx.shadowBlur = 0;
    ctx.restore();
    if (q < 0.1) { ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - q / 0.1)})`; ctx.fillRect(0, 0, W, H); }
  }
}

function post(t) {
  // flashes on hard cuts
  for (const tc of [5.57, 8.31, 10.4, T_DROP, T_BACK, 36.0]) { const k = (t - tc) / 0.12; if (k >= 0 && k < 1) { ctx.fillStyle = `rgba(255,255,255,${(tc === T_DROP || tc === T_BACK ? 0.55 : 0.22) * (1 - k)})`; ctx.fillRect(0, 0, W, H); } }
  // vignette
  const g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.28, W / 2, H * 0.5, H * 0.78);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // grain
  ctx.globalAlpha = 0.045; ctx.globalCompositeOperation = 'overlay';
  const ox = (hash(Math.floor(t * 30)) * 256) | 0, oy = (hash(Math.floor(t * 30) + 7) * 256) | 0;
  for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) ctx.drawImage(GRAIN, x, y);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
