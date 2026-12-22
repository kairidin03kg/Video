// scene.js — story, actors and shots for "BREAK THE CHAIN" (a cuffed crowd reeled off a cliff by one machine)
'use strict';
const BEAT0 = 0.69, BEAT = 0.3048;          // intro kick grid
const G0 = 22.67, BAR = 0.6096;             // post-drop grid (every 2 beats)
const T_DROP = 22.38, T_BREAK = 31.82, T_BACK = 32.36, T_HIT = 42.13;
const v = CROWD.v, LANE1 = CROWD.Z0; // hero lane (front row)
const T_EDGE = 19.3;
const xHeroWalk = t => EDGE - 1.0 - v * (T_EDGE - t);
const xG1Walk = t => EDGE - 0.3 - v * (T_EDGE - t);
let GLOW_SP = null;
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
const F_S = 0.95, F_Z = 4.25, HERO_I = 4, F_CH = 3.62;
const handT = j => BEAT0 + 2 * BEAT * j;
function convOff(t) {
  let o = 0; for (let j = -12; j <= 7; j++) o += ease((t - handT(j) - 0.12) / 0.34);
  if (t > 4.96 + 0.12) o += Math.pow(t - 5.08, 2) * 1.6;
  return o;
}
const figX = (i, t) => (convOff(t) - 12 - i) * F_S;
function armTarget(t) {
  // gripper target position in y,z (x = 0)
  const up = [3.15, 3.5], down = [1.08, 3.88];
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
      const cuffP = P(Object.assign({}, STAND, PHONE_ARMS, { neck: 36, lean: 6 }));
      const armsK = easeOut3(k / 0.12), headK = ease((k - 0.08) / 0.3);
      pose = blend(stand, Object.assign({}, cuffP, { neck: lerp(3, 36, headK) }), armsK);
      pose.neck = lerp(3, 36, headK) + 4 * Math.exp(-k * 6) * Math.sin(k * 40);
      phone = clamp(k / 0.1);
    }
    const sp = { x, y: 0, z: F_Z, h: -90, pose, phone, white: i === HERO_I ? 1 : 0, glow: 0.6, flash: k > 0 && k < 0.3 ? 1 - k / 0.3 : 0, i, id: 300 + i };
    if (k >= 0.04) sp.lp = [x + 0.18, 0.03, F_CH, -0.05];
    out.push(sp);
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
  for (let k = -12; k < 12; k++) chainSeg([k * 2.5 + (belt % 2.5), 0.03, F_CH], [(k + 1) * 2.5 + (belt % 2.5), 0.03, F_CH], 0, 1.1, belt / 0.12);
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
  if (carrying) drawOpenCuffs(0, ty - 0.12, tz);
}

function drawOpenCuffs(x, y, z) {
  for (const dx of [-0.07, 0.07]) {
    const p = proj(x + dx, y, z); if (!p) continue; const r = C.f / p[2] * 0.055;
    ctx.lineWidth = Math.max(1.5, r * 0.45); ctx.strokeStyle = '#0c0d10'; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0.5, Math.PI * 2 - 0.2); ctx.stroke();
    ctx.lineWidth = Math.max(1, r * 0.28); ctx.strokeStyle = '#8a8f9c'; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0.5, Math.PI * 2 - 0.2); ctx.stroke();
  }
  const a = proj(x - 0.07, y, z), b = proj(x + 0.07, y, z); if (a && b) { ctx.strokeStyle = '#5a5e6a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a[0], a[1] + 4); ctx.quadraticCurveTo((a[0] + b[0]) / 2, a[1] + 14, b[0], b[1] + 4); ctx.stroke(); }
  const c = proj(x + 0.07, y, z); if (c) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_RED, c[0], c[1], C.f / c[2] * 0.12, 0.8); ctx.globalCompositeOperation = 'source-over'; }
}
// sparks: additive streaks with gravity
function drawSparks(x, y, z, age, seed, n = 22, spd = 3.2) {
  if (age < 0 || age > 0.7) return;
  ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  const c = proj(x, y, z); if (c && age < 0.15) glow(GLOW_SP, c[0], c[1], C.f / c[2] * (0.5 + age * 3), 1.2 * (1 - age / 0.15));
  if (c && age < 0.08) glow(GLOW_W, c[0], c[1], C.f / c[2] * 0.35, 1 - age / 0.08);
  for (let i = 0; i < n; i++) {
    const a = hash(seed * 7 + i) * Math.PI * 2, el = (hash(seed * 3 + i * 1.7) - 0.2) * 1.4, sp = spd * (0.4 + hash(seed + i * 2.3));
    const vx = Math.cos(a) * Math.cos(el) * sp, vz = Math.sin(a) * Math.cos(el) * sp, vy = Math.sin(el) * sp + 1;
    const t1 = age, t0 = Math.max(0, age - 0.05);
    const P1 = [x + vx * t1, y + vy * t1 - 4.9 * t1 * t1, z + vz * t1], P0 = [x + vx * t0, y + vy * t0 - 4.9 * t0 * t0, z + vz * t0];
    if (P1[1] < 0.01 && x < EDGE) continue;
    const A = proj(P0[0], P0[1], P0[2]), B = proj(P1[0], P1[1], P1[2]); if (!A || !B) continue;
    const k = 1 - age / 0.7;
    ctx.strokeStyle = `rgba(255,${(170 + 80 * k) | 0},${(90 + 120 * k * k) | 0},${k})`; ctx.lineWidth = Math.max(1, C.f / B[2] * 0.012);
    ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
  }
  ctx.globalCompositeOperation = 'source-over';
}
// ---------------------------------------------------------------- hero + rescue actors (plaza)
const STAND_P = P(Object.assign({}, STAND));
const FREE_P = P(Object.assign({}, STAND, { neck: -4 }));
const GRAB = P({ lean: 12, neck: -6, lt: 18, lk: 10, rt: -22, rk: 6, lsa: 80, rsa: 80, lea: 8, rea: 8, lab: 6, rab: 6 });
const LIE = P({ rot: -90, neck: -10, lt: 25, lk: 30, rt: 10, rk: 15, lsa: 140, rsa: 120, lea: 20, rea: 30, lab: 30, rab: 35 });
const SIT = P({ rot: -12, lean: 12, neck: 0, lt: 80, lk: 75, rt: 70, rk: 60, lsa: 20, rsa: -30, lea: 20, rea: 10, lab: 15, rab: 15 });
const SHOVE = P({ lean: 16, neck: 20, lt: 16, lk: 8, rt: -20, rk: 8, lsa: 88, rsa: 88, lea: 0, rea: 0, lab: 4, rab: 4 });
// on his knees at the lip, leaning back, cuffs dragged forward and down over the edge
const KNEEL_B = P({ lean: -26, neck: 16, lt: 12, lk: 96, rt: 0, rk: 92, lsa: 50, rsa: 50, lea: 6, rea: 6, lab: -12, rab: -12 });
const RAISE = P(Object.assign({}, KNEEL_B, { lean: -14, neck: -14, lsa: 174, rsa: 174, lea: 10, rea: 10 }));
const SLAM = P(Object.assign({}, KNEEL_B, { lean: 38, neck: 34, lsa: 96, rsa: 96, lea: 4, rea: 4 }));
const FLUNG = P(Object.assign({}, LIE, { lsa: 150, rsa: 150, lab: 62, rab: 62, lea: 10, rea: 10 }));
const T_SLAM = 20.27;
function heroAt(t) {
  const ph = t * v / CROWD.stride + 0.37;
  let x = xHeroWalk(Math.min(t, T_EDGE)), z = LANE1, h = 0, pose, phone = 1, white = 1, lp = null, cuffs = 1;
  const over = [DROPX, -0.55, LANE1, 0];
  if (t < T_EDGE) { pose = walkPose(ph, 1); lp = [x + 0.62, 0.02, LANE1]; }
  else if (t < 19.62) {            // yanked off his feet, dragged on his knees to the lip
    const k = seg(t, T_EDGE, 19.62);
    x = EDGE - 1.0 + 0.62 * easeOut(k);
    const st = P(Object.assign({}, walkPose(ph, 1), { lean: 32, neck: 0, lsa: 78, rsa: 78, lea: 4, rea: 4 }));
    pose = k < 0.35 ? blend(walkPose(ph, 1), st, ease(k / 0.35)) : blend(st, KNEEL_B, ease((k - 0.35) / 0.65));
    lp = [EDGE + 0.02, 0.05, LANE1];
  }
  else if (t < 20.0) {             // braced at the edge, trembling, sliding
    x = EDGE - 0.38 + 0.05 * seg(t, 19.62, 20.0);
    pose = P(Object.assign({}, KNEEL_B, { lean: KNEEL_B.lean + 4 * Math.sin(t * 41), lsa: 48 + 4 * Math.sin(t * 33), rsa: 48 + 4 * Math.sin(t * 33) }));
    lp = over;
  }
  else if (t < 20.18) { x = EDGE - 0.33; pose = blend(KNEEL_B, RAISE, easeOut(seg(t, 20.0, 20.18))); lp = [DROPX, -0.2, LANE1, 0]; }
  else if (t < T_SLAM) { x = EDGE - 0.33; pose = blend(RAISE, SLAM, easeIn(seg(t, 20.18, T_SLAM))); lp = over; }
  else if (t < 20.7) {             // CLANG: the cuffs split, he is thrown back
    const k = seg(t, T_SLAM, 20.7); x = EDGE - 0.33 - 0.55 * easeOut(k);
    pose = blend(SLAM, FLUNG, easeOut(k)); phone = 0;
  }
  else if (t < 21.3) { const k = seg(t, 20.7, 21.3); x = EDGE - 0.88 - 0.42 * ease(k); pose = blend(FLUNG, SIT, ease(k)); phone = 0; }
  else if (t < 21.7) { const k = seg(t, 21.3, 21.7); x = EDGE - 1.3; pose = blend(SIT, P(Object.assign({}, STAND, { neck: 20 })), ease(k)); phone = 0; }
  else if (t < 22.05) {            // looks up — free hands
    x = EDGE - 1.3; const k = ease(seg(t, 21.7, 22.0));
    pose = P(Object.assign({}, STAND, { neck: lerp(20, -42, k), lean: lerp(2, -10, k), lab: lerp(9, 22, k), rab: lerp(9, 22, k), lsa: lerp(3, 26, k), rsa: lerp(3, 26, k), lea: lerp(8, 50, k), rea: lerp(8, 50, k) })); phone = 0;
  }
  else if (t < T_DROP) { const k = ease(seg(t, 22.05, T_DROP)); x = EDGE - 1.3; h = 180 * k; pose = blend(P(Object.assign({}, STAND, { neck: -42, lean: -10, lab: 22, rab: 22, lsa: 26, rsa: 26, lea: 50, rea: 50 })), GRAB, k); phone = 0; }
  else if (t < 24.48) { const k = seg(t, T_DROP, 24.48); x = EDGE - 1.3 + 0.22 * k; h = 180; pose = P(Object.assign({}, GRAB, { lean: 12 + 3 * Math.sin(t * 17), lt: 18 + 4 * Math.sin(t * 9), rt: -22 })); phone = 0; }
  else if (t < 25.0) { const k = seg(t, 24.48, 25.0); x = EDGE - 1.08 + 0.2 * easeOut(k); h = 180; pose = blend(P(Object.assign({}, GRAB, { lean: -10 })), LIE, easeIn(k)); phone = 0; }
  else if (t < 25.62) { x = EDGE - 0.88; h = 180; const b = Math.max(0, Math.sin((t - 25.0) * 20)) * Math.exp(-(t - 25) * 8) * 6; pose = P(Object.assign({}, LIE, { rot: -90 + b })); phone = 0; }
  else if (t < 26.15) {
    x = EDGE - 0.88 + 0.12 * seg(t, 25.62, 26.15); h = 180; const k = seg(t, 25.62, 26.15);
    pose = k < 0.5 ? blend(LIE, SIT, ease(k * 2)) : blend(SIT, FREE_P, ease(k * 2 - 1)); phone = 0;
  }
  else {
    x = EDGE - 0.76; h = 180; phone = 0;
    pose = chopArm(FREE_P, t, 26.36, -1);
    if (t > 27.1) { h = lerp(180, 100, ease(seg(t, 27.1, 27.5))); }
  }
  return { x, y: 0, z, h, pose, phone, white, glow: 0.9, role: 'hero', lp, cuffs, id: 1 };
}
// a karate chop down onto someone's cuff chain at tf
function chopArm(base, t, tf, side) {
  const k = seg(t, tf - 0.24, tf - 0.07), s2 = seg(t, tf - 0.07, tf), r = seg(t, tf + 0.12, tf + 0.45);
  if (k <= 0 || r >= 1) return base;
  const o = Object.assign({}, base);
  const key = side < 0 ? 'lsa' : 'rsa', ab = side < 0 ? 'lab' : 'rab', el = side < 0 ? 'lea' : 'rea';
  const up = lerp(base[key], 168, easeOut(k)), down = lerp(up, 62, easeIn(s2));
  o[key] = lerp(down, base[key], ease(r)); o[ab] = lerp(lerp(8, 26, k), base[ab], ease(r)); o[el] = lerp(20, 4, s2);
  o.lean = (base.lean || 0) + 10 * s2 * (1 - r); o.neck = (base.neck || 0) + 14 * s2 * (1 - r);
  return o;
}

function g1At(t) {
  const ph = t * v / CROWD.stride + 0.81;
  let x = xG1Walk(t) - 5.25, z = LANE1, h = 0, pose = walkPose(ph, 1), phone = 1, white = 0;
  if (t >= T_DROP && t < 24.45) { x = xG1Walk(T_DROP) - 5.25 + 0.24 * seg(t, T_DROP, 24.45); pose = walkPose(T_DROP * v / CROWD.stride + 0.81 + (t - T_DROP) * 0.5, 1, 12); }
  else if (t >= 24.45 && t < 25.0) {
    x = xG1Walk(T_DROP) - 5.25 + 0.24 - 0.2 * ease(seg(t, 24.6, 25.0));
    const k = seg(t, 24.4, 24.52), r = seg(t, 24.62, 24.95);
    pose = blend(blend(walkPose(ph, 1, 12), P(Object.assign({}, SHOVE, PHONE_ARMS, { lean: 22 })), easeOut(k)), walkPose(ph, 1, 12), ease(r));
  }
  else if (t >= 25.0 && t < 26.33) {
    const k = seg(t, 25.0, 26.33), x0 = xG1Walk(T_DROP) - 5.25 + 0.04;
    x = lerp(x0, EDGE - 1.12, k); z = lerp(LANE1, LANE1 + 0.62, ease(seg(t, 25.0, 25.8)));
    pose = walkPose(25.0 * 0.83 + (t - 25.0) * 0.6, 1, 18); h = -12 * Math.sin(Math.PI * seg(t, 25.0, 25.8));
  }
  else if (t >= 26.33) {
    x = EDGE - 1.12 + 0.06 * easeOut(seg(t, 26.33, 26.6)); z = LANE1 + 0.62;
    pose = freedPose(t, 26.36, walkPose(26.33 * 0.83, 1, 18));
    phone = 0; white = ease(seg(t, 26.62, 26.96));
    if (t > 27.1) h = lerp(0, -80, ease(seg(t, 27.1, 27.5)));
  }
  const lp = phone > 0 ? [x + 0.62, 0.02, LANE1] : null;
  return { x, y: 0, z, h, pose, phone, white, glow: 0.9, role: 'g1', lp, cuffs: 1, id: 2 };
}
// cuffs split: arms fly apart, head comes up
function freedPose(t, tf, from) {
  const k1 = easeOut(seg(t, tf, tf + 0.16)), k2 = ease(seg(t, tf + 0.1, tf + 0.5)), k3 = ease(seg(t, tf + 0.45, tf + 0.9));
  const fling = P(Object.assign({}, STAND, { neck: 18, lean: -4, lsa: 40, rsa: 40, lea: 10, rea: 10, lab: 48, rab: 48 }));
  let p = blend(from, fling, k1);
  p = blend(p, P(Object.assign({}, STAND, { neck: -18, lean: -6, lsa: 22, rsa: 22, lea: 30, rea: 30, lab: 24, rab: 24 })), k2);
  p = blend(p, FREE_P, k3);
  return p;
}

// flying broken links
function linkDebris(x, y, z, tf, t, seed, n = 3) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const p = phoneBallistic([x, y, z], [1.2 + hash(seed * 3 + i) * 1.6, 2.2 + hash(seed * 5 + i) * 1.4, (hash(seed * 7 + i) - 0.5) * 2.4], tf, t);
    if (p) out.push(p);
  }
  return out;
}
const SPARKS = [];   // {x,y,z,t0,seed}
const BREAKS = [];   // debris sources {x,y,z,tf,seed}

// generic freeing chain events: freer at (xs + gap, z) facing -X chops the cuffs of a captive arriving at xs
const EVENTS = [];
function addFree(z, xs, tf, opt = {}) { const e = Object.assign({ z, xs, tf, id: EVENTS.length }, opt); EVENTS.push(e); return e; }
function freedActor(e, t) {
  const ph = t * v / CROWD.stride + hash(e.id * 3.3);
  let x, pose, phone = 1, white = 0, h = 0, lp = null;
  if (t < e.tf) { x = e.xs - v * (e.tf - t); pose = walkPose(ph, 1); lp = [x + 0.62, 0.02, laneZ(Math.max(0, Math.floor((e.z - CROWD.Z0) / CROWD.sp + 0.3)))]; }
  else {
    x = e.xs + 0.05 * easeOut(seg(t, e.tf, e.tf + 0.25));
    pose = freedPose(t, e.tf, walkPose(e.tf * v / CROWD.stride + hash(e.id * 3.3), 1));
    phone = 0; white = ease(seg(t, e.tf + 0.18, e.tf + 0.45));
    if (e.turn !== false) { const tk = ease(seg(t, e.tf + 0.75, e.tf + 1.1)); h = 180 * tk; if (tk > 0 && tk < 1) { const wp = walkPose(t * 1.6, 0, 10); pose = blend(pose, wp, Math.sin(Math.PI * tk) * 0.8); } }
  }
  return { x, y: 0, z: e.z, h, pose, phone, white, glow: 0.8, lp, cuffs: 1, id: 1000 + e.id };
}
function freerArm(base, t, tf, side) { return chopArm(base, t, tf, side); }

function initScene() {
  GLOW_SP = makeGlow([255, 165, 70], 128, 0.05);
  const a = findAgent(xHeroWalk(10), LANE1, 10); if (a) HIDE.add(a.id);
  const b = findAgent(xG1Walk(10) - 5.25, LANE1, 10); if (b) HIDE.add(b.id);
  const Z = i => CROWD.Z0 + i * CROWD.sp;
  addFree(LANE1, EDGE - 1.42, 28.77, { by: 'hero' });
  addFree(LANE1 + 0.62, EDGE - 1.62, 29.38, { by: 'g1' });
  addFree(LANE1, EDGE - 2.08, 30.60, {});
  addFree(LANE1 + 0.62, EDGE - 2.28, 31.21, {});
  const lanes = [2, 3, 4, 5, 6, 7, 8];
  let tt = 32.43;
  const xs0 = { 2: EDGE - 1.9, 3: EDGE - 2.9, 4: EDGE - 3.4, 5: EDGE - 2.6, 6: EDGE - 3.1, 7: EDGE - 2.4, 8: EDGE - 3.6 };
  for (let r = 0; r < 3; r++) for (const L of lanes) { addFree(Z(L), xs0[L] - r * 0.66, tt, { wave: true, turn: true }); tt += BEAT * 0.5; }
  // sparks + debris for every break
  SPARKS.push({ x: EDGE + 0.02, y: 0.12, z: LANE1, t0: T_SLAM, seed: 1, n: 40, spd: 4.2 });
  BREAKS.push({ x: EDGE - 0.05, y: 0.15, z: LANE1, tf: T_SLAM, seed: 1 });
  SPARKS.push({ x: EDGE - 1.12 + 0.36, y: 1.0, z: LANE1 + 0.62, t0: 26.36, seed: 2 });
  BREAKS.push({ x: EDGE - 1.12 + 0.36, y: 1.0, z: LANE1 + 0.62, tf: 26.36, seed: 2 });
  for (const e of EVENTS) { SPARKS.push({ x: e.xs + 0.36, y: 1.0, z: e.z, t0: e.tf, seed: 10 + e.id }); BREAKS.push({ x: e.xs + 0.36, y: 1.0, z: e.z, tf: e.tf, seed: 10 + e.id }); }
}

// actors visible in the plaza at time t
function plazaActors(t) {
  const list = [];
  const hero = heroAt(t), g1 = g1At(t);
  if (t > 31.8) { hero.x = EDGE - 0.76; hero.h = 180; hero.pose = STAND_P; }
  if (t > 27.5) {
    hero.h = 180; hero.x = EDGE - 0.76; hero.z = LANE1;
    hero.pose = freerArm(P(Object.assign({}, STAND, { neck: -2 })), t, 28.77, 1);
    g1.h = 180; g1.x = EDGE - 1.12; g1.z = LANE1 + 0.62; g1.white = 1;
    g1.pose = freerArm(P(Object.assign({}, STAND, { neck: -2 })), t, 29.38, 1);
  }
  list.push(hero, g1);
  for (const e of EVENTS) {
    if (t < e.tf - 6) continue;
    const a = freedActor(e, t);
    for (const e2 of EVENTS) if (e2 !== e && Math.abs(e2.z - e.z) < 0.05 && e2.tf > e.tf && Math.abs(e2.xs - (e.xs - 0.66)) < 0.05) a.pose = freerArm(a.pose, t, e2.tf, 1);
    list.push(a);
  }
  if (t > 32.0) {
    for (const L of [2, 3, 4, 5, 6, 7, 8]) {
      const z = CROWD.Z0 + L * CROWD.sp;
      const first = EVENTS.find(e => e.wave && Math.abs(e.z - z) < 0.05);
      if (!first) continue;
      const pose = freerArm(P(Object.assign({}, STAND, { neck: -2 })), t, first.tf, 1);
      list.push({ x: first.xs + 0.66, y: 0, z, h: 180, pose, phone: 0, white: 1, glow: 0.8, cuffs: 1, id: 2000 + L });
    }
  }
  return list;
}
function plazaPhones(t) {
  const ph = [];
  for (const b of BREAKS) if (t >= b.tf && t < b.tf + 6) ph.push(...linkDebris(b.x, b.y, b.z, b.tf, t, b.seed));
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
    out.push({ x, y: 0, z: w.z, h: 180, pose, phone: 1 - k, white: k, glow: 2.4, pop: seg(t, w.t0, w.t0 + 0.5), cuffs: 1 });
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
  { t0: 9.22, t1: 10.4, kind: 'plaza', cam: t => lookK(t, 9.22, 10.4, [E + 16, 2, -9], [E + 14, 3.5, -8], [E, -7, 16], [E, -6, 16], 58, 58, x => x) },
  { t0: 10.4, t1: 12.6, kind: 'plaza', cam: t => { const k = seg(t, 10.4, 12.6); return { x: E + 9 - 2 * k, y: 3.4 + 0.6 * k, z: -7.5 + 1.0 * k, yaw: -42, pitch: 6, fov: 56 }; } },
  { t0: 12.6, t1: 16.0, kind: 'plaza', cam: t => { const k = seg(t, 12.6, 16.0); return camHero(t, lerp(-4.6, -3.9, k), 2.6, lerp(-6.6, -6.0, k), lerp(28, 32, k), 11, 50); } },
  { t0: 16.0, t1: 19.3, kind: 'plaza', cam: t => { const k = seg(t, 16.0, 19.3); return camHero(t, lerp(-2.5, -2.0, k), 2.0, lerp(-4.3, -3.8, k), lerp(30, 36, k), 8, 50); } },
  { t0: 19.3, t1: 20.6, kind: 'plaza', cam: t => lookK(t, 19.3, 20.6, [E - 0.55, 0.62, -3.9], [E - 0.4, 0.55, -3.3], [E - 0.25, 0.3, 0.8], [E - 0.2, 0.3, 0.8], 46, 46, x => x) },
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
    const c = proj(p.x, p.y, p.z); if (!c) continue;
    const r = Math.max(1.2, C.f / c[2] * 0.035), a = (p.spin || 0) * DEG;
    ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(a);
    ctx.lineWidth = Math.max(1.2, r * 0.55); ctx.strokeStyle = '#0d0e11'; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.5, r * 0.8, 0, 0, 7); ctx.stroke();
    ctx.lineWidth = Math.max(0.8, r * 0.3); ctx.strokeStyle = '#8d929e'; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.5, r * 0.8, 0, 0, 7); ctx.stroke();
    ctx.restore();
  }
}

function renderPlaza(t, cam) {
  setCam(cam);
  drawBackdrop(t);
  drawAbyssGlow(t);
  const face = drawPlaza(t);
  if (C.x > EDGE + 1) { // the cliff wall glows red from the machine below
    const s2 = clipPoly([[EDGE, -4, 0], [EDGE, -4, 400], [EDGE, -90, 400], [EDGE, -90, 0]]);
    const a = proj(EDGE, -6, Math.max(2, C.z + 12)), b = proj(EDGE, -40, Math.max(2, C.z + 12));
    if (s2.length > 2 && a && b) {
      const g = ctx.createLinearGradient(0, a[1], 0, b[1]); g.addColorStop(0, 'rgba(200,30,20,0)'); g.addColorStop(1, 'rgba(200,30,20,0.3)');
      ctx.globalCompositeOperation = 'lighter'; pathPoly(s2); ctx.fillStyle = g; ctx.fill(); ctx.globalCompositeOperation = 'source-over';
    }
  }
  let actors = [];
  const wide = cam.y > 8;
  if (t >= 36) actors = aerialWhites(t);
  else if (t > 5.5) actors = plazaActors(t);
  // in aerial shots before the rescue show hero tiny only
  const blockers = actors.filter(a => a.white > 0.01 || a.role || a.phone === 0 || (a.x > EDGE - 3 && a.x < EDGE)).map(a => ({ x: a.x, z: a.z, r: 0.62, side: a.z < 1.0 ? 1 : 0 }));
  const maxIz = wide ? CROWD.nz : 26;
  drawLaneChains(t, maxIz, face);
  const crowd = crowdAt(t, { hide: HIDE, blockers, maxIz });
  // scripted zombies replace crowd members in the same spot: remove near-duplicates
  const all = crowd.concat(actors);
  // flying/landed phones
  const phones = t > 19 ? plazaPhones(t) : [];
  const landed = phones.filter(p => p.landed), flying = phones.filter(p => !p.landed);
  if (landed.length) drawPhoneObjects(landed);
  drawFigures(all, face);
  if (flying.length) { if (face) clipOutside(face); drawPhoneObjects(flying); if (face) ctx.restore(); }
  for (const sp of SPARKS) drawSparks(sp.x, sp.y, sp.z, t - sp.t0, sp.seed, sp.n || 22, sp.spd || 3.2);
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
    for (const f of figs) if (f.flash > 0) { const p = proj(f.x, 1.0, F_Z - 0.3); if (p) { glow(GLOW_SP, p[0], p[1], C.f / p[2] * (0.3 + 0.7 * (1 - f.flash)), f.flash * 1.1); glow(GLOW_RED, p[0], p[1], C.f / p[2] * 0.8, f.flash * 0.5); } }
    ctx.globalCompositeOperation = 'source-over';
    for (const f of figs) { const k = t - handT(f.i); if (k > 0 && k < 0.7) drawSparks(f.x, 1.0, F_Z - 0.3, k, 50 + f.i, 14, 2.2); }
  } else if (shot.kind === 'plaza') {
    const cam = Object.assign({}, shot.cam(t));
    for (const [t0, a, d] of [[T_DROP, 0.09, 0.6], [24.5, 0.07, 0.4], [25.0, 0.05, 0.35], [26.33, 0.04, 0.3], [26.94, 0.03, 0.3], [T_BACK, 0.06, 0.45]]) { const s = shake(t, t0, a, d); cam.x += s[0]; cam.y += s[1]; cam.roll = (cam.roll || 0) + s[2] * 12; }
    renderPlaza(t, cam);
    // shove impact
    if (t > 24.45 && t < 24.9) { const h = heroAt(24.5); const p = proj(h.x - 0.25, 1.35, h.z); if (p) drawImpact(p[0], p[1], C.f / p[2] * 0.5, seg(t, 24.48, 24.85)); }
    if (t > 26.3 && t < 26.7) { const p = proj(EDGE - 1.0 + 0.35, 1.25, LANE1 + 0.62); if (p) drawImpact(p[0], p[1], C.f / p[2] * 0.35, seg(t, 26.34, 26.62)); }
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
  setCam(look(PX + 0.48 - 0.05 * k, 0.34, -0.26, PX + 0.03, 0.0, PZ + 0.03, 40 - 3 * k));
  drawBackdrop(t, { city: true });
  const face = drawPlaza(t, { grid: true });
  drawLaneChains(t, 3);
  const crowd = crowdAt(t, { hide: HIDE, maxIz: 8 }).filter(a => a.y > -0.01 && Math.hypot(a.x - C.x, a.z - C.z) > 2.2);
  drawFigures(crowd, face);
  drawBrokenCuff(PX, PZ, t);
  const p = proj(PX, 0.02, PZ);
  if (p) { const g = ctx.createRadialGradient(p[0], p[1], 60, p[0], p[1], 600); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
}
// an open cuff lying on the floor with a snapped chain, red LED flickering out
function drawBrokenCuff(x, z, t) {
  const y = 0.02, R = 0.06;
  const ring = (cx, cz, a0, a1) => {
    ctx.beginPath(); let first = true;
    for (let i = 0; i <= 24; i++) { const a = lerp(a0, a1, i / 24); const p = proj(cx + Math.cos(a) * R, y, cz + Math.sin(a) * R); if (!p) continue; first ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]); first = false; }
  };
  const c = proj(x, y, z); if (!c) return; const sc = C.f / c[2];
  drawShadow(x + 0.05, z, 0.16, 0.8);
  for (const [cx, cz, a0, a1] of [[x - 0.05, z, 0.7, Math.PI * 2 - 0.1], [x + 0.11, z + 0.05, -2.2, 3.6]]) {
    ring(cx, cz, a0, a1); ctx.strokeStyle = '#0b0c0f'; ctx.lineWidth = sc * 0.03 + 3; ctx.lineCap = 'round'; ctx.stroke();
    ring(cx, cz, a0, a1); ctx.strokeStyle = '#6a6f7c'; ctx.lineWidth = sc * 0.022; ctx.stroke();
    ring(cx, cz, a0 + 0.3, a0 + 1.6); ctx.strokeStyle = 'rgba(220,225,235,0.8)'; ctx.lineWidth = sc * 0.008; ctx.stroke();
  }
  // snapped links
  chainSeg([x + 0.01, y + 0.01, z + 0.01], [x + 0.26, y + 0.01, z - 0.08], 0, 0.9, 0);
  chainSeg([x - 0.1, y + 0.01, z - 0.02], [x - 0.3, y + 0.01, z + 0.1], 0, 0.9, 0);
  // jagged break with dying sparks
  const b = proj(x + 0.26, y + 0.02, z - 0.08);
  ctx.globalCompositeOperation = 'lighter';
  if (b) glow(GLOW_SP, b[0], b[1], sc * 0.12, 0.6 + 0.2 * Math.sin(t * 50));
  const led = proj(x + 0.15, y + 0.03, z + 0.01);
  const flick = (Math.sin(t * 61) > -0.2 ? 1 : 0.15) * (1 - seg(t, T_BREAK + 0.25, T_BACK - 0.05));
  if (led) { ctx.fillStyle = `rgba(255,60,50,${0.95 * flick})`; ctx.beginPath(); ctx.arc(led[0], led[1], sc * 0.012, 0, 7); ctx.fill(); glow(GLOW_RED, led[0], led[1], sc * 0.18, 0.8 * flick); }
  ctx.globalCompositeOperation = 'source-over';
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
    ctx.font = '170px Anton'; ctx.fillText('BREAK', 0, -80);
    ctx.font = '104px Anton'; ctx.fillText('THE CHAIN.', 0, 62);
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
