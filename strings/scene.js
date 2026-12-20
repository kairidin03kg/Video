// scene.js — "CUT THE STRINGS": a puppet crowd marches off a cliff, one man breaks free
'use strict';
const BEAT0 = 0.69, BEAT = 0.3048;
const T_DROP = 22.38, T_BREAK = 31.82, T_BACK = 32.36, T_HIT = 42.13;
const v = CROWD.v, LANE1 = CROWD.Z0;
const T_EDGE = 19.3, T_SNAP = 19.52;
const xHeroWalk = t => EDGE - 0.3 - v * (T_EDGE - t);
let HIDE = new Set();

const seg = (t, a, b) => clamp((t - a) / (b - a));
function shake(t, t0, amp, dur = 0.45) {
  const k = t - t0; if (k < 0 || k > dur) return [0, 0, 0];
  const e = Math.pow(1 - k / dur, 2) * amp;
  return [noise1(t * 40) * e, noise1(t * 43 + 9) * e, noise1(t * 37 + 3) * e * 3];
}
const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
function lookK(t, t0, t1, p0, p1, q0, q1, f0, f1, e = ease) { const k = e(seg(t, t0, t1)); const p = L3(p0, p1, k), q = L3(q0, q1, k); return look(p[0], p[1], p[2], q[0], q[1], q[2], lerp(f0, f1, k)); }
const E = EDGE;

// ---------------------------------------------------------------- factory (0 – 5.57)
const F_S = 0.95, F_Z = 4.25, HERO_I = 4;
const handT = j => BEAT0 + 2 * BEAT * j;
function convOff(t) {
  let o = 0; for (let j = -12; j <= 7; j++) o += ease((t - handT(j) - 0.12) / 0.34);
  if (t > 5.08) o += Math.pow(t - 5.08, 2) * 1.6;
  return o;
}
const figX = (i, t) => (convOff(t) - 12 - i) * F_S;
function armTarget(t) {
  const up = [3.6, 4.0], down = [2.02, F_Z];
  let k = 0;
  for (let j = 0; j <= 7; j++) {
    const h = handT(j);
    if (t > h - 0.25 && t < h + 0.33) { k = t < h ? easeIn((t - (h - 0.25)) / 0.25) : t < h + 0.05 ? 1 : 1 - easeOut((t - h - 0.05) / 0.28); }
  }
  return [lerp(up[0], down[0], k), lerp(up[1], down[1], k), k];
}
function factoryFigures(t) {
  const out = [];
  for (let i = -9; i <= 16; i++) {
    const x = figX(i, t); if (x < -14 || x > 14) continue;
    const ht = handT(i), k = t - ht;
    let pose, str = 0;
    const sway = Math.sin(t * 1.7 + i * 1.3) * 1.5;
    const stand = P(Object.assign({}, STAND, { lean: sway * 0.5, neck: 3 + sway }));
    if (k < 0) pose = stand;
    else {
      // jerk into the puppet pose with an overshoot, then dangle
      const j = easeOut3(k / 0.12), ov = Math.sin(clamp(k / 0.35) * Math.PI) * (1 - clamp(k / 0.35));
      const idle = P(Object.assign({}, PUPPET_IDLE, { lsa: PUPPET_IDLE.lsa + 4 * Math.sin(t * 2.2 + i), rsa: PUPPET_IDLE.rsa + 4 * Math.sin(t * 2.0 + i + 1) }));
      pose = blend(stand, idle, j);
      pose.neck = lerp(3, 36, ease((k - 0.03) / 0.22)) + ov * 10; pose.dy = ov * 0.06;
      str = clamp(k / 0.06);
    }
    out.push({ x, y: 0, z: F_Z, h: -90, pose, phone: 0, str, white: i === HERO_I ? 1 : 0, glow: 0.6, flash: k > 0 && k < 0.3 ? 1 - k / 0.3 : 0, i });
  }
  return out;
}
function drawFactory(t) {
  ctx.fillStyle = '#08090b'; ctx.fillRect(0, 0, W, H);
  const FL = -0.7, CE = 5.6, BW = 8.2;
  fillPoly([[-60, CE, -6], [60, CE, -6], [60, CE, BW], [-60, CE, BW]], '#0b0c0e');
  const wy0 = proj(C.x, FL, BW), wy1 = proj(C.x, CE, BW);
  const wg = ctx.createLinearGradient(0, wy1 ? wy1[1] : 0, 0, wy0 ? wy0[1] : H);
  wg.addColorStop(0, '#0e0f12'); wg.addColorStop(0.5, '#1c1e23'); wg.addColorStop(1, '#141519');
  fillPoly([[-60, FL, BW], [60, FL, BW], [60, CE, BW], [-60, CE, BW]], wg);
  for (let k = -14; k <= 14; k++) line3([k * 2.4, FL, BW], [k * 2.4, CE, BW], 'rgba(0,0,0,0.5)', 1.5);
  fillPoly([[-60, FL, -6], [60, FL, -6], [60, FL, BW], [-60, FL, BW]], '#121316');
  const XP = 7.6;
  if (C.x < XP) {
    fillPoly([[XP, FL, 1.6], [XP, FL, BW], [XP, CE, BW], [XP, CE, 1.6]], '#15161a');
    const o = clipPoly([[XP, 0, 3.35], [XP, 0, 5.2], [XP, 2.7, 5.2], [XP, 2.7, 3.35]]);
    if (o.length > 2) {
      pathPoly(o); const c = o.reduce((a, p) => [a[0] + p[0] / o.length, a[1] + p[1] / o.length], [0, 0]);
      const rg = ctx.createRadialGradient(c[0], c[1], 2, c[0], c[1], 140); rg.addColorStop(0, '#ff6a5a'); rg.addColorStop(0.5, '#d0201a'); rg.addColorStop(1, '#5a0806');
      ctx.fillStyle = rg; ctx.fill();
      ctx.globalCompositeOperation = 'lighter'; glow(GLOW_RED, c[0], c[1] + 30, 260, 0.55); ctx.globalCompositeOperation = 'source-over';
    }
  }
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
  // ceiling rail that carries the strings, with pulleys moving with the belt
  line3([-60, CE - 0.06, F_Z], [60, CE - 0.06, F_Z], '#2d2f36', 6);
  line3([-60, CE - 0.1, F_Z], [60, CE - 0.1, F_Z], 'rgba(255,60,50,0.35)', 1.2);
  for (let k = -30; k <= 30; k++) { const x = k * F_S + (belt % F_S); const p = proj(x, CE - 0.08, F_Z); if (p) { const r = C.f / p[2] * 0.07; ctx.fillStyle = '#3c3f48'; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fill(); } }
  // ceiling lamps + light cones
  ctx.globalCompositeOperation = 'lighter';
  for (let k = -10; k <= 10; k++) {
    const x = k * 3.2 + 1.6;
    const a = proj(x - 0.16, CE - 0.1, F_Z - 0.6), b = proj(x + 0.16, CE - 0.1, F_Z - 0.6), c = proj(x + 1.05, 0, F_Z), d = proj(x - 1.05, 0, F_Z);
    if (!a || !b || !c || !d) continue;
    if (Math.max(a[0], c[0]) < -50 || Math.min(b[0], d[0]) > W + 50) continue;
    const g = ctx.createLinearGradient(0, a[1], 0, d[1]); g.addColorStop(0, 'rgba(200,210,230,0.22)'); g.addColorStop(1, 'rgba(200,210,230,0.02)');
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
    const m = proj(x, CE - 0.1, F_Z - 0.6); glow(GLOW_W, m[0], m[1], C.f / m[2] * 0.7, 0.9);
    const fl = proj(x, 0.01, F_Z); if (fl) { ctx.save(); ctx.translate(fl[0], fl[1]); ctx.scale(1, 0.32); glow(GLOW_W, 0, 0, C.f / fl[2] * 1.2, 0.18); ctx.restore(); }
  }
  ctx.globalCompositeOperation = 'source-over';
}
function drawArm(t) {
  const [ty, tz, k] = armTarget(t);
  const B = [0, 5.6, 2.6], L1 = 1.9, L2 = 1.9;
  const vz = tz - B[2], vy = ty - B[1], d = Math.min(L1 + L2 - 0.01, Math.hypot(vz, vy));
  const th = Math.atan2(vy, vz), a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const e1 = [B[2] + L1 * Math.cos(th + a), B[1] + L1 * Math.sin(th + a)], e2 = [B[2] + L1 * Math.cos(th - a), B[1] + L1 * Math.sin(th - a)];
  const El = e1[0] < e2[0] ? e1 : e2;
  const pts = [[0, B[1], B[2]], [0, El[1], El[0]], [0, ty + 0.12, tz]];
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
  // red hook carried by the gripper
  let carrying = true; for (let j = 0; j <= 7; j++) { const h = handT(j); if (t > h && t < h + 0.33) carrying = false; }
  if (t > handT(7) + 0.05) carrying = false;
  const g = sp[2], s2 = sc(2);
  if (carrying) {
    ctx.strokeStyle = '#ff4a3a'; ctx.lineWidth = Math.max(1.5, s2 * 0.025);
    ctx.beginPath(); ctx.arc(g[0], g[1] + s2 * 0.1, s2 * 0.045, 0, Math.PI * 1.5); ctx.stroke();
    ctx.globalCompositeOperation = 'lighter'; glow(GLOW_RED, g[0], g[1] + s2 * 0.1, s2 * 0.25, 0.8); ctx.globalCompositeOperation = 'source-over';
  }
  ctx.strokeStyle = '#0c0d10'; ctx.lineWidth = 0.05 * s2 + 3;
  for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.moveTo(g[0] + sgn * 0.05 * s2, g[1]); ctx.lineTo(g[0] + sgn * 0.08 * s2, g[1] + 0.12 * s2); ctx.stroke(); }
  ctx.strokeStyle = '#5a5e6a'; ctx.lineWidth = 0.05 * s2;
  for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.moveTo(g[0] + sgn * 0.05 * s2, g[1]); ctx.lineTo(g[0] + sgn * 0.08 * s2, g[1] + 0.12 * s2); ctx.stroke(); }
}

// ---------------------------------------------------------------- hero + rescue actors
const GRAB = P({ lean: 12, neck: -6, lt: 18, lk: 10, rt: -22, rk: 6, lsa: 80, rsa: 80, lea: 8, rea: 8, lab: 6, rab: 6 });
const LIE = P({ rot: -90, neck: -10, lt: 25, lk: 30, rt: 10, rk: 15, lsa: 140, rsa: 120, lea: 20, rea: 30, lab: 30, rab: 35 });
const SIT = P({ rot: -12, lean: 12, neck: 0, lt: 80, lk: 75, rt: 70, rk: 60, lsa: 20, rsa: -30, lea: 20, rea: 10, lab: 15, rab: 15 });
const SHOVE = P({ lean: 16, neck: 20, lt: 16, lk: 8, rt: -20, rk: 8, lsa: 88, rsa: 88, lea: 0, rea: 0, lab: 4, rab: 4 });
const TEET = P({ lean: 14, neck: 34, rt: 22, rk: 2, lt: -16, lk: 12, lsa: 95, rsa: 70, lea: 20, rea: 25, lab: 45, rab: 40, rot: 7 });
const BACKP = P({ lean: -8, neck: 26, rt: 14, rk: 4, lt: -10, lk: 8, lsa: 40, rsa: 40, lea: 20, rea: 20, lab: 25, rab: 25, rot: -6 });
const AWE = P(Object.assign({}, STAND, { neck: -42, lean: -10, lab: 16, rab: 16, lsa: 12, rsa: 12, lea: 30, rea: 30 }));
const STAND_P = P(Object.assign({}, STAND));

function heroAt(t) {
  const ph = t * v / CROWD.stride + 0.37;
  let x = xHeroWalk(Math.min(t, T_EDGE)), z = LANE1, h = 0, pose, str = 1, white = 1;
  if (t < T_EDGE) pose = puppetWalk(ph);
  else if (t < T_SNAP) { const k = seg(t, T_EDGE, T_SNAP); x += 0.06 * easeOut(k); pose = blend(puppetWalk(ph), P(Object.assign({}, PUPPET_IDLE, { lt: -10, rt: 18, lean: 8 })), ease(k)); }
  else if (t < 19.7) { x += 0.06 + 0.06 * seg(t, T_SNAP, 19.7); pose = blend(P(Object.assign({}, PUPPET_IDLE, { lt: -10, rt: 18, lean: 8 })), TEET, easeOut(seg(t, T_SNAP, 19.7))); str = 0; }
  else if (t < 20.3) {
    x += 0.12; const k = t - 19.7;
    pose = P(Object.assign({}, TEET, { lsa: 100 + 75 * Math.sin(k * 2 * Math.PI * 2.4), rsa: 100 + 75 * Math.sin(k * 2 * Math.PI * 2.4 + 2.4), rot: 9 + 7 * Math.sin(k * 2 * Math.PI * 1.6), lean: 14 + 4 * Math.sin(k * 9) }));
    str = 0;
  }
  else if (t < 20.65) { x += 0.12; pose = blend(P(Object.assign({}, TEET, { lsa: 100, rsa: 100 })), BACKP, ease(seg(t, 20.3, 20.65))); str = 0; }
  else if (t < 21.05) { const k = seg(t, 20.65, 21.05); x = EDGE - 0.18 - 0.67 * ease(k); const bp = walkPose(-k * 0.8 + 0.25, 0, 16); bp.neck = 24; pose = blend(BACKP, bp, ease(k * 3)); str = 0; }
  else if (t < 22.05) { x = EDGE - 0.85; const k = ease(seg(t, 21.05, 21.5)); pose = blend(P(Object.assign({}, STAND, { neck: 30, lean: 2 })), AWE, k); str = 0; }
  else if (t < T_DROP) { const k = ease(seg(t, 22.05, T_DROP)); x = EDGE - 0.85 - 0.45 * k; h = 180 * k; pose = blend(AWE, GRAB, k); str = 0; }
  else if (t < 24.48) { const k = seg(t, T_DROP, 24.48); x = EDGE - 1.3 + 0.22 * k; h = 180; pose = P(Object.assign({}, GRAB, { lean: 12 + 3 * Math.sin(t * 17), lt: 18 + 4 * Math.sin(t * 9), rt: -22 })); str = 0; }
  else if (t < 25.0) { const k = seg(t, 24.48, 25.0); x = EDGE - 1.08 + 0.2 * easeOut(k); h = 180; pose = blend(P(Object.assign({}, GRAB, { lean: -10 })), LIE, easeIn(k)); str = 0; }
  else if (t < 25.62) { x = EDGE - 0.88; h = 180; const b = Math.max(0, Math.sin((t - 25.0) * 20)) * Math.exp(-(t - 25) * 8) * 6; pose = P(Object.assign({}, LIE, { rot: -90 + b })); str = 0; }
  else if (t < 26.15) {
    x = EDGE - 0.88 + 0.12 * seg(t, 25.62, 26.15); h = 180; const k = seg(t, 25.62, 26.15);
    pose = k < 0.5 ? blend(LIE, SIT, ease(k * 2)) : blend(SIT, P(Object.assign({}, STAND, { neck: -6 })), ease(k * 2 - 1)); str = 0;
  }
  else {
    x = EDGE - 0.76; h = 180; str = 0;
    pose = chopArm(P(Object.assign({}, STAND, { neck: -4 })), t, 26.33, -1);
  }
  return { x, y: 0, z, h, pose, phone: 0, str, white, glow: 0.9, role: 'hero' };
}
// karate chop through the string above someone's head
function chopArm(base, t, tf, side) {
  const k = seg(t, tf - 0.24, tf - 0.06), c = seg(t, tf - 0.06, tf + 0.06), r = seg(t, tf + 0.2, tf + 0.5);
  if (k <= 0 || r >= 1) return base;
  const o = Object.assign({}, base);
  const key = side < 0 ? 'lsa' : 'rsa', ab = side < 0 ? 'lab' : 'rab', el = side < 0 ? 'lea' : 'rea';
  const up = lerp(base[key], 175, easeOut(k)), down = lerp(up, 95, easeIn(c));
  o[key] = lerp(down, base[key], ease(r)); o[ab] = lerp(lerp(base[ab], 18, k), base[ab], ease(r)); o[el] = lerp(10, base[el], ease(r));
  o.lean = (base.lean || 0) + 8 * c * (1 - r); o.rt = -10 * (1 - r); o.lt = 12 * (1 - r);
  return o;
}

function g1At(t) {
  const ph = t * v / CROWD.stride + 0.81;
  let x = xHeroWalk(t) - 5.25, z = LANE1, h = 0, pose = puppetWalk(ph), str = 1, white = 0;
  const x0 = xHeroWalk(T_DROP) - 5.25;
  if (t >= T_DROP && t < 24.45) { x = x0 + 0.24 * seg(t, T_DROP, 24.45); pose = puppetWalk(T_DROP * v / CROWD.stride + 0.81 + (t - T_DROP) * 0.5, 14); }
  else if (t >= 24.45 && t < 25.0) {
    x = x0 + 0.24 - 0.2 * ease(seg(t, 24.6, 25.0));
    const k = seg(t, 24.4, 24.52), r = seg(t, 24.62, 24.95);
    pose = blend(blend(puppetWalk(ph, 14), SHOVE, easeOut(k)), puppetWalk(ph, 14), ease(r));
  }
  else if (t >= 25.0 && t < 26.33) {
    const k = ease(seg(t, 25.0, 26.2), 1);
    x = lerp(x0 + 0.04, EDGE - 1.42, easeOut(seg(t, 25.0, 26.2)));
    pose = blend(puppetWalk(25.0 * 0.83 + (t - 25.0) * 0.8, 18), P(Object.assign({}, PUPPET_IDLE)), ease(seg(t, 25.9, 26.25)));
  }
  else if (t >= 26.33) {
    x = EDGE - 1.42; z = LANE1; str = 0;
    pose = freePose(P(Object.assign({}, PUPPET_IDLE)), t, 26.33);
    white = ease(seg(t, 26.62, 26.94));
    if (t > 27.0) {
      const m = ease(seg(t, 27.0, 27.6));
      h = 180 * ease(seg(t, 27.0, 27.3)); x = lerp(EDGE - 1.42, EDGE - 0.98, m); z = lerp(LANE1, LANE1 + 0.62, m);
      if (m > 0 && m < 1) { const wp = walkPose(t * 1.8, 0, 14); wp.neck = -2; pose = blend(pose, wp, Math.sin(Math.PI * m)); }
    }
  }
  return { x, y: 0, z, h, pose, phone: 0, str, white, glow: 0.9, role: 'g1' };
}
// after the cut: collapse to the knees, then rise up free
function freePose(from, t, tc) {
  const a = easeOut(seg(t, tc, tc + 0.16)), b = ease(seg(t, tc + 0.32, tc + 0.62));
  const rise = P(Object.assign({}, STAND, { neck: lerp(30, -6, ease(seg(t, tc + 0.45, tc + 0.8))), lean: -2 }));
  return blend(blend(from, KNEEL, a), rise, b);
}

// rescue chain events
const EVENTS = [];
function addFree(z, xs, tf, opt = {}) { const e = Object.assign({ z, xs, tf, id: EVENTS.length }, opt); EVENTS.push(e); return e; }
function freedActor(e, t) {
  const ph = t * v / CROWD.stride + hash(e.id * 3.3);
  let x, pose, str = 1, white = 0, h = 0;
  if (t < e.tf) { x = e.xs - v * (e.tf - t); pose = puppetWalk(ph); }
  else {
    x = e.xs; str = 0;
    pose = freePose(puppetWalk(e.tf * v / CROWD.stride + hash(e.id * 3.3)), t, e.tf);
    white = ease(seg(t, e.tf + 0.3, e.tf + 0.56));
    const tk = ease(seg(t, e.tf + 0.6, e.tf + 0.88)); h = 180 * tk;
  }
  return { x, y: 0, z: e.z, h, pose, phone: 0, str, white, glow: 0.8, ev: e };
}

function initScene() {
  const a = findAgent(xHeroWalk(10), LANE1, 10); if (a) HIDE.add(a.id);
  const b = findAgent(xHeroWalk(10) - 5.25, LANE1, 10); if (b) HIDE.add(b.id);
  const Z = i => CROWD.Z0 + i * CROWD.sp;
  addFree(LANE1, EDGE - 1.42, 28.77, {});
  addFree(LANE1 + 0.62, EDGE - 1.64, 29.38, {});
  addFree(LANE1, EDGE - 2.08, 30.60, {});
  addFree(LANE1 + 0.62, EDGE - 2.30, 31.21, {});
  const lanes = [2, 3, 4, 5, 6, 7, 8];
  const xs0 = { 2: EDGE - 1.9, 3: EDGE - 2.9, 4: EDGE - 3.4, 5: EDGE - 2.6, 6: EDGE - 3.1, 7: EDGE - 2.4, 8: EDGE - 3.6 };
  let tt = 32.43;
  for (let r = 0; r < 3; r++) for (const L of lanes) { addFree(Z(L), xs0[L] - r * 0.66, tt, { wave: true }); tt += BEAT * 0.5; }
}

function plazaActors(t) {
  const list = [];
  const hero = heroAt(t), g1 = g1At(t);
  if (t > 27.6) {
    hero.h = 180; hero.x = EDGE - 0.76; hero.z = LANE1;
    hero.pose = chopArm(P(Object.assign({}, STAND, { neck: -2 })), t, 28.77, 1);
    g1.h = 180; g1.x = EDGE - 0.98; g1.z = LANE1 + 0.62; g1.white = 1;
    g1.pose = chopArm(P(Object.assign({}, STAND, { neck: -2 })), t, 29.38, 1);
  }
  list.push(hero, g1);
  for (const e of EVENTS) {
    if (t < e.tf - 6) continue;
    const a = freedActor(e, t);
    for (const e2 of EVENTS) if (e2 !== e && Math.abs(e2.z - e.z) < 0.05 && e2.tf > e.tf && Math.abs(e2.xs - (e.xs - 0.66)) < 0.05 && t > e.tf + 0.88) a.pose = chopArm(a.pose, t, e2.tf, 1);
    list.push(a);
  }
  if (t > 32.0) {
    for (const L of [2, 3, 4, 5, 6, 7, 8]) {
      const z = CROWD.Z0 + L * CROWD.sp;
      const first = EVENTS.find(e => e.wave && Math.abs(e.z - z) < 0.05);
      if (!first) continue;
      list.push({ x: first.xs + 0.66, y: 0, z, h: 180, pose: chopArm(P(Object.assign({}, STAND, { neck: -2 })), t, first.tf, 1), phone: 0, str: 0, white: 1, glow: 0.8 });
    }
  }
  return list;
}
// every string cut: time + head point
function snapList() {
  const L = [{ t: T_SNAP, p: () => { const h = heroAt(T_SNAP); return [h.x + 0.1, 2.0, h.z]; } },
             { t: T_SNAP + 0.03, p: () => { const h = heroAt(T_SNAP); return [h.x + 0.2, 1.35, h.z - 0.34]; }, small: true },
             { t: T_SNAP + 0.05, p: () => { const h = heroAt(T_SNAP); return [h.x + 0.2, 1.35, h.z + 0.34]; }, small: true },
             { t: 26.33, p: () => [EDGE - 1.38, 2.0, LANE1] }];
  for (const e of EVENTS) L.push({ t: e.tf, p: () => [e.xs + 0.08, 2.0, e.z] });
  return L;
}
let SNAPS = null;

// aerial finale whites
const AER = [];
(function () { for (let i = 0; i < 52; i++) AER.push({ x: EDGE - 3 - Math.pow(hash(i * 3.7), 1.6) * 80, z: CROWD.Z0 + 0.5 + hash(i * 9.1) * 40, t0: 35.6 + (i < 18 ? -10 : (i - 18) * 0.19), id: i }); })();
function aerialWhites(t) {
  const out = [];
  for (const w of AER) {
    if (t < w.t0) continue;
    const k = ease(seg(t, w.t0, w.t0 + 0.3));
    const x = w.x - 0.55 * Math.max(0, t - Math.max(w.t0, 36));
    const pose = walkPose(-(t * 0.55 + w.id * 0.37), 0, 14); pose.neck = -4;
    out.push({ x, y: 0, z: w.z, h: 180, pose, phone: 0, str: 0, white: k, glow: 2.4, pop: seg(t, w.t0, w.t0 + 0.5), snapAt: w.t0 > 30 ? w.t0 : null });
  }
  return out;
}

// ---------------------------------------------------------------- shots
function camHero(t, dx, y, dz, yaw, pitch, fov) { const x = heroAt(t).x; return { x: x + dx, y, z: dz, yaw, pitch, fov }; }
const SHOTS = [
  { t0: 0, t1: 5.57, kind: 'factory' },
  { t0: 5.57, t1: 8.31, kind: 'plaza', cam: t => { const k = seg(t, 5.57, 8.31); return camHero(t, lerp(2.4, 1.4, k), lerp(2.0, 2.3, k), lerp(-5.0, -5.8, k), lerp(-16, -10, k), 7, 50); } },
  { t0: 8.31, t1: 9.22, kind: 'plaza', cam: t => lookK(t, 8.31, 9.22, [E - 16, 0.45, -1.6], [E - 15.2, 0.5, -1.6], [E - 26, 7, 9], [E - 25, 8.5, 9], 64, 64, x => x) },
  { t0: 9.22, t1: 10.4, kind: 'plaza', cam: t => lookK(t, 9.22, 10.4, [E + 12, 30, -7], [E + 10, 27, -6], [E - 20, 0, 18], [E - 20, 0, 18], 60, 60, x => x) },
  { t0: 10.4, t1: 12.6, kind: 'plaza', cam: t => { const k = seg(t, 10.4, 12.6); return { x: E + 9 - 2 * k, y: 3.4 + 0.6 * k, z: -7.5 + 1.0 * k, yaw: -42, pitch: 2 - 4 * k, fov: 58 }; } },
  { t0: 12.6, t1: 16.0, kind: 'plaza', cam: t => { const k = seg(t, 12.6, 16.0); return camHero(t, lerp(-4.6, -3.9, k), 2.6, lerp(-6.6, -6.0, k), lerp(28, 32, k), 9, 50); } },
  { t0: 16.0, t1: 19.3, kind: 'plaza', cam: t => { const k = seg(t, 16.0, 19.3); return camHero(t, lerp(-2.5, -2.0, k), 2.0, lerp(-4.3, -3.8, k), lerp(30, 36, k), 6, 50); } },
  { t0: 19.3, t1: 20.65, kind: 'plaza', cam: t => { const d = ease(seg(t, 19.75, 20.4)); return lookK(t, 19.3, 20.65, [E + 3.4, 1.05, 1.7], [E + 3.0, 0.95, 1.6], [E - 0.15, 1.35 - d * 1.2, 0.8], [E - 0.2, 1.3 - d * 1.2, 0.8], 54, 54, x => x); } },
  { t0: 20.65, t1: 21.5, kind: 'plaza', cam: t => { const h = heroAt(t); return lookK(t, 20.65, 21.5, [h.x + 0.05, 0.75, -2.7], [h.x, 0.85, -2.3], [h.x, 1.35, 0.8], [h.x, 1.45, 0.8], 46, 40); } },
  { t0: 21.5, t1: T_DROP, kind: 'plaza', reveal: true, cam: t => lookK(t, 21.5, T_DROP, [E - 1.25, 2.0, 0.35], [E - 1.3, 2.05, 0.3], [E - 6, 3.2, 6], [STR.apex[0], STR.apex[1] - 40, STR.apex[2]], 58, 62, x => easeOut(x)) },
  { t0: T_DROP, t1: 24.48, kind: 'plaza', focus: 0.3, cam: t => lookK(t, T_DROP, 24.48, [E - 1.5, 1.9, -3.4], [E - 1.4, 1.8, -3.1], [E - 1.6, 1.15, 0.95], [E - 1.45, 1.15, 0.95], 50, 48, x => x) },
  { t0: 24.48, t1: 25.62, kind: 'plaza', focus: 0.35, cam: t => lookK(t, 24.48, 25.62, [E - 1.4, 1.35, -2.6], [E - 1.4, 1.2, -2.8], [E - 1.15, 0.8, 0.95], [E - 1.1, 0.6, 0.95], 52, 52, x => x) },
  { t0: 25.62, t1: 27.55, kind: 'plaza', focus: 0.42, cam: t => lookK(t, 25.62, 27.55, [E - 1.0, 1.35, -2.45], [E - 1.15, 1.5, -2.9], [E - 1.05, 1.05, 0.8], [E - 1.1, 1.15, 0.95], 52, 52, x => x) },
  { t0: 27.55, t1: 29.99, kind: 'plaza', focus: 0.3, cam: t => lookK(t, 27.55, 29.99, [E - 3.0, 2.3, -4.4], [E - 2.6, 2.2, -4.2], [E - 1.5, 1.0, 1.2], [E - 1.6, 1.0, 1.2], 52, 52, x => x) },
  { t0: 29.99, t1: T_BREAK, kind: 'plaza', focus: 0.25, cam: t => lookK(t, 29.99, T_BREAK, [E + 2.3, 1.5, -1.7], [E + 2.0, 1.7, -1.5], [E - 1.9, 1.1, 1.3], [E - 2.0, 1.1, 1.3], 54, 54, x => x) },
  { t0: T_BREAK, t1: T_BACK, kind: 'plaza', cam: t => lookK(t, T_BREAK, T_BACK, [E - 5, 0.2, -3.0], [E - 5, 0.24, -3.0], [E - 16, 40, 40], [STR.apex[0], STR.apex[1] - 22, STR.apex[2]], 70, 66, x => x) },
  { t0: T_BACK, t1: 36.0, kind: 'plaza', cam: t => lookK(t, T_BACK, 36.0, [E - 2.4, 2.4, -5.0], [E - 6.5, 14, -11], [E - 2.6, 1.0, 3.5], [E - 3.5, 0, 6], 56, 58) },
  { t0: 36.0, t1: 41.6, kind: 'plaza', cam: t => lookK(t, 36.0, 41.6, [E + 6, 17, -4], [E + 14, 44, -9], [E - 13, 0, 14], [E - 24, 0, 19], 58, 60, x => x) },
  { t0: 41.6, t1: 43, kind: 'end' }
];

function renderPlaza(t, cam, shot) {
  setCam(cam);
  STR.mode = 'apex';
  drawBackdrop(t);
  if (t > 21.5) drawPuppeteer(t, 0.95);
  const face = drawPlaza(t);
  let actors = [];
  const wide = cam.y > 8 || (shot && shot.reveal);
  if (t >= 36) actors = aerialWhites(t);
  else if (t > 5.5) actors = plazaActors(t);
  const blockers = actors.filter(a => a.white > 0.01 || a.role || a.str === 0 || (a.x > EDGE - 3 && a.x < EDGE)).map(a => ({ x: a.x, z: a.z, r: 0.62, side: a.z < 1.0 ? 1 : 0 }));
  // aerial strings are dimmer so the sky does not turn into a red sheet
  STR.tiny = cam.y > 8 ? 0.6 : 0.2;
  STR.gain = 1; STR.keep = cam.y > 8 ? 5 : 1; STR.len = cam.y > 8 ? 4.5 : 0;
  const crowd = crowdAt(t, { hide: HIDE, blockers, maxIz: wide ? CROWD.nz : 26 });
  const focus = shot && shot.focus ? shot.focus : 0;
  if (focus) {
    // subject pops: crowd first, a dark veil, then the story actors on top
    drawFigures(crowd, face);
    ctx.fillStyle = `rgba(4,4,6,${focus})`; ctx.fillRect(0, 0, W, H);
    drawFigures(actors, face);
  } else drawFigures(crowd.concat(actors), face);
  // string cuts
  if (!SNAPS) SNAPS = snapList();
  for (const s of SNAPS) {
    const k = (t - s.t) / 0.5; if (k < 0 || k > 3.2) continue;
    const p = s.p(); drawCutString(p, (t - s.t) / 0.9); if (!s.small || k < 1) drawSnapFX(p[0], p[1], p[2], s.small ? Math.min(1, k * 1.6) : k, s.t);
  }
  for (const a of actors) if (a.snapAt) { const k = (t - a.snapAt) / 0.5; if (k > 0 && k < 1) { drawSnapFX(a.x, 2.0, a.z, k, a.snapAt); drawCutString([a.x, 2.0, a.z], (t - a.snapAt) / 0.9); } }
  // light from above on the hero when he looks up
  if (t > 20.9 && t < T_DROP) {
    const k = ease(seg(t, 21.0, 21.6)) * (1 - ease(seg(t, 22.1, 22.36))); const h = actors[0];
    const top = proj(h.x - 1.2, 9, h.z + 0.6), bl = proj(h.x - 0.55, 0, h.z), br = proj(h.x + 0.55, 0, h.z);
    if (top && bl && br && k > 0) {
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(top[0], top[1], (bl[0] + br[0]) / 2, bl[1]);
      g.addColorStop(0, `rgba(220,235,255,0)`); g.addColorStop(0.5, `rgba(220,235,255,${0.08 * k})`); g.addColorStop(1, `rgba(230,240,255,${0.18 * k})`);
      ctx.beginPath(); ctx.moveTo(top[0] - 8, top[1]); ctx.lineTo(top[0] + 8, top[1]); ctx.lineTo(br[0], br[1]); ctx.lineTo(bl[0], bl[1]); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
  }
  // freeing pops
  ctx.globalCompositeOperation = 'lighter';
  for (const a of actors) {
    let pk = 0;
    if (a.pop !== undefined) pk = a.pop; else if (a.white > 0 && a.white < 1) pk = a.white;
    if (pk > 0 && pk < 1) { const p = proj(a.x, 1.3, a.z); if (p) { const s = C.f / p[2]; glow(GLOW_W, p[0], p[1], s * (0.5 + 1.2 * pk), 0.8 * (1 - pk)); ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - pk)})`; ctx.lineWidth = Math.max(1, s * 0.03); ctx.beginPath(); ctx.arc(p[0], p[1], s * (0.25 + 0.9 * pk), 0, 7); ctx.stroke(); } }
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
  const shot = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  ctx.setTransform(1.5, 0, 0, 1.5, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (shot.kind === 'factory') {
    const e = ease(seg(t, 0, 3.9));
    const hx = figX(HERO_I, t);
    const fk = ease(seg(t, 3.75, 5.3));
    let cam = { x: lerp(lerp(1.0, 0.45, e), hx + 0.6, fk), y: lerp(1.75, 1.7, e), z: lerp(lerp(-2.0, -0.9, e), -1.4, fk), yaw: lerp(lerp(-12, -7, e), 16, fk), pitch: -2, fov: 52 };
    for (let j = 0; j <= 7; j++) { const s = shake(t, handT(j), 0.025, 0.25); cam.x += s[0]; cam.y += s[1]; cam.roll = (cam.roll || 0) + s[2] * 10; }
    setCam(cam);
    STR.mode = 'ceil'; STR.gain = 1; STR.len = 0; STR.keep = 1; STR.tiny = 0.2;
    drawFactory(t);
    const figs = factoryFigures(t);
    drawFigures(figs, null);
    drawArm(t);
    for (const f of figs) if (f.flash > 0) drawSnapFX(f.x, 2.0, F_Z, 1 - f.flash, f.i);
  } else if (shot.kind === 'plaza') {
    const cam = Object.assign({}, shot.cam(t));
    for (const [t0, a, d] of [[T_SNAP, 0.05, 0.4], [T_DROP, 0.09, 0.6], [24.5, 0.07, 0.4], [25.0, 0.05, 0.35], [26.33, 0.04, 0.3], [26.94, 0.03, 0.3], [T_BACK, 0.06, 0.45]]) { const s = shake(t, t0, a, d); cam.x += s[0]; cam.y += s[1]; cam.roll = (cam.roll || 0) + s[2] * 12; }
    renderPlaza(t, cam, shot);
    if (t > 24.45 && t < 24.9) { const h = heroAt(24.5); const p = proj(h.x - 0.25, 1.35, h.z); if (p) drawImpact(p[0], p[1], C.f / p[2] * 0.5, seg(t, 24.48, 24.85)); }
  } else {
    renderEnd(t);
  }
  post(t);
}

function renderEnd(t) {
  const k = seg(t, 41.6, T_HIT);
  renderPlaza(t, look(EDGE + 14, 44 + 2 * k, -9, EDGE - 24, 0, 19, 60));
  ctx.fillStyle = `rgba(0,0,0,${0.35 + 0.6 * ease(k)})`; ctx.fillRect(0, 0, W, H);
  if (t >= T_HIT) {
    const q = t - T_HIT;
    ctx.fillStyle = '#050506'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter'; glow(GLOW_RED, W / 2, H / 2 - 20, 420, 0.22 * Math.exp(-q * 3) + 0.1); ctx.globalCompositeOperation = 'source-over';
    // two string pieces snapping apart behind the title
    const sp = easeOut(q / 0.5) * 90;
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,60,48,0.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(W / 2, -10); ctx.lineTo(W / 2, H / 2 - 150 - sp); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W / 2, H / 2 + 150 + sp); ctx.lineTo(W / 2, H + 10); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    const s = 1 + 0.35 * Math.exp(-q * 14);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(s, s);
    ctx.font = '132px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff'; ctx.shadowColor = 'rgba(255,255,255,0.55)'; ctx.shadowBlur = 28;
    ctx.fillText('CUT THE', 0, -70); ctx.fillStyle = '#ff3b30'; ctx.shadowColor = 'rgba(255,50,40,0.7)'; ctx.fillText('STRINGS.', 0, 72);
    ctx.shadowBlur = 0; ctx.restore();
    if (q < 0.1) { ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - q / 0.1)})`; ctx.fillRect(0, 0, W, H); }
  }
}

function post(t) {
  for (const tc of [5.57, 8.31, 9.22, 10.4, 21.5, T_DROP, T_BREAK, T_BACK, 36.0]) { const k = (t - tc) / 0.12; if (k >= 0 && k < 1) { ctx.fillStyle = `rgba(255,255,255,${(tc === T_DROP || tc === T_BACK ? 0.55 : 0.2) * (1 - k)})`; ctx.fillRect(0, 0, W, H); } }
  const g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.28, W / 2, H * 0.5, H * 0.78);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.045; ctx.globalCompositeOperation = 'overlay';
  const ox = (hash(Math.floor(t * 30)) * 256) | 0, oy = (hash(Math.floor(t * 30) + 7) * 256) | 0;
  for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) ctx.drawImage(GRAIN, x, y);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
