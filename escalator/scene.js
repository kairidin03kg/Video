// scene.js — "Standing Still Is Going Down": one man runs up the down-escalator
'use strict';
const BEAT0 = 0.69, BEAT = 0.3048, BAR = 0.6096;
const T_DROP = 22.38, T_BREAK = 31.82, T_BACK = 32.36, T_HIT = 42.13;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
function lookK(t, t0, t1, p0, p1, q0, q1, f0, f1, e = ease) { const k = e(seg(t, t0, t1)); const p = L3(p0, p1, k), q = L3(q0, q1, k); return look(p[0], p[1], p[2], q[0], q[1], q[2], lerp(f0, f1, k)); }
function shake(t, t0, amp, dur = 0.45) {
  const k = t - t0; if (k < 0 || k > dur) return [0, 0, 0];
  const e = Math.pow(1 - k / dur, 2) * amp;
  return [noise1(t * 40) * e, noise1(t * 43 + 9) * e, noise1(t * 37 + 3) * e * 3];
}
const LANE = -0.24;

// ---------------------------------------------------------------- hero path
const X0 = -59.6;
function heroX(t) {
  if (t < 10.4) return X0 + 0.36 * t;
  const x10 = X0 + 0.36 * 10.4;
  if (t < 16.5) { const u = t - 10.4; return x10 + 0.36 * u - (0.81 / 6.1) * u * u / 2; }
  const x16 = x10 + 0.36 * 6.1 - 0.81 * 6.1 / 2;
  if (t < T_DROP) return x16 - VE * (t - 16.5);
  const xd = x16 - VE * (T_DROP - 16.5);
  if (t < 24.48) return xd + 1.25 * (t - T_DROP) * ease(seg(t, T_DROP, T_DROP + 0.25) * 0.5 + 0.5);
  const xg = xd + 1.25 * (24.48 - T_DROP);
  if (t < 25.62) return xg;
  if (t < T_BREAK) return xg + 1.2 * (t - 25.62);
  if (t < T_BACK) return -1.0 + 0.3 * (t - T_BREAK);
  const xb = -1.0 + 0.3 * (T_BACK - T_BREAK);
  return lerp(xb, 1.6, easeOut(seg(t, T_BACK, 33.3)));
}
const SIT_H = P(Object.assign({}, RSIT, { neck: 12, lean: 24 }));
const KNEES = P({ lean: 56, neck: -24, lt: 34, rt: 26, lk: 36, rk: 30, lsa: 58, rsa: 54, lea: 2, rea: 2, lab: 8, rab: 8 });
const REACH = P({ lean: 14, neck: -4, lt: 22, lk: 18, rt: -12, rk: 10, lsa: 20, rsa: 84, lea: 30, rea: 6, lab: 8, rab: 22 });
const PULL = P({ lean: -14, neck: -8, lt: 26, lk: 30, rt: -22, rk: 12, lsa: 30, rsa: 62, lea: 40, rea: 40, lab: 10, rab: 20 });
function heroAt(t) {
  const x = heroX(t);
  let y = x < 0 ? yl(x) - SR * 0.5 : 0, h = 0, pose, z = LANE, gy;
  if (t < 10.4) pose = runUp(t * 1.75, 1);
  else if (t < 16.5) { const k = seg(t, 10.4, 16.5); const ph = 10.4 * 1.75 + (t - 10.4) * lerp(1.75, 1.0, k * 0.5); pose = runUp(ph, lerp(1, 0.45, k), 14 * k); pose.neck = lerp(-8, 24, k); }
  else if (t < 17.3) { const k = ease(seg(t, 16.5, 16.9)); const r = runUp(16.5 * 1.4, 0.45, 14); r.neck = 24; pose = blend(r, KNEES, k); pose.neck = KNEES.neck + 6 * Math.sin(t * 9) * 0.3; pose.lean = KNEES.lean + 4 * Math.sin(t * 7); y = lerp(y, rideY(x), k); }
  else if (t < T_DROP) {
    y = rideY(x);
    const turn = ease(seg(t, 17.3, 17.65)); h = 180 * turn;
    const sit = P(Object.assign({}, SIT_H, { neck: lerp(12, 46, ease(seg(t, 18.5, 20.4))), lean: lerp(24, 34, ease(seg(t, 18.5, 20.4))) }));
    if (t > 21.0) { sit.neck = lerp(46, -6, ease(seg(t, 21.0, 21.35))); sit.lean = lerp(34, 18, ease(seg(t, 21.0, 21.35))); }
    const st = P(Object.assign({}, STAND, { neck: 20, lean: 10 }));
    const ks = ease(seg(t, 17.6, 18.05));
    pose = ks < 1 ? blend(blend(KNEES, st, turn), P(Object.assign({}, SIT_H, { ground: 1, dy: 0 })), ks) : sit;
    if (ks >= 1) { pose.ground = 0; pose.dy = SIT_H.dy; }
    gy = y;
  }
  else if (t < 24.48) {
    const k = seg(t, T_DROP, T_DROP + 0.22);
    h = 180 * (1 - easeOut(k));
    pose = blend(P(Object.assign({}, STAND, { neck: -10, lean: 10, ground: 1 })), runUp(t * 2.1, 1.15, 4), ease(seg(t, T_DROP + 0.1, T_DROP + 0.3)));
    if (k < 1) { pose.dy = 0.25 * Math.sin(Math.PI * k); y = lerp(rideY(heroX(T_DROP)), y, k); }
  }
  else if (t < 25.62) {
    const step = runUp(t * 2.4, 0.3);
    const k1 = ease(seg(t, 24.48, 24.62)), k2 = ease(seg(t, 24.62, 24.95)), k3 = ease(seg(t, 25.2, 25.62));
    pose = blend(blend(runUp(24.48 * 2.1, 1.15, 4), REACH, k1), PULL, k2);
    pose = blend(pose, P(Object.assign({}, STAND, { neck: -18, lean: 4, rsa: 30, rea: 30, rab: 15 })), ease(seg(t, 24.95, 25.25)));
    pose = blend(pose, runUp(t * 2.0, 0.9), k3);
    pose.lt = lerp(pose.lt, step.lt, 0.5); pose.rt = lerp(pose.rt, step.rt, 0.5); pose.lk = lerp(pose.lk, step.lk, 0.5); pose.rk = lerp(pose.rk, step.rk, 0.5);
  }
  else if (t < T_BREAK) pose = runUp(t * 2.0, 0.9);
  else if (t < T_BACK) { pose = runUp(T_BREAK * 2.0 + (t - T_BREAK) * 0.45, 1.0, -4); pose.neck = -22; }
  else {
    z = lerp(LANE, -1.0, ease(seg(t, T_BACK + 0.2, 33.3)));
    const w = walkPose(t * 1.7, 0, lerp(26, 0, seg(t, 33.0, 33.4)));
    pose = blend(runUp(t * 2, 0.8), w, ease(seg(t, T_BACK, T_BACK + 0.35)));
    h = 180 * ease(seg(t, 33.3, 33.9));
    pose = blend(pose, P(Object.assign({}, STAND, { neck: 14, lean: 2 })), ease(seg(t, 33.4, 33.9)));
    y = 0;
  }
  return { x, y, gy: gy !== undefined ? gy : y, z, h, pose, white: 1, glow: 1.1, esc: K0, role: 'hero' };
}

// ---------------------------------------------------------------- scripted riders
function slotFor(xAt, t) { const x0 = ((xAt + LEN + FALLX + VE * t) % PER + PER) % PER; return Math.round((x0 - SD / 2) / SD); }
let G1 = null, G2 = null;
function addRider(k, j, type, extra = {}) {
  for (let i = RIDERS.length - 1; i >= 0; i--) if (RIDERS[i].k === k && Math.abs(RIDERS[i].j - j) <= 1) RIDERS.splice(i, 1);
  const r = Object.assign({ id: 90000 + k * 1000 + j, k, j, x0: j * SD + SD / 2, z: escZ(k) + 0.22, type, sd: hash(j * 3.1 + k), sc: 1, tw: Infinity, cs: 1.0 }, extra);
  RIDERS.push(r); return r;
}
const MX1 = -46.5, MX2 = -30;
const MONT = [];
function initScene() {
  // nobody in the hero's path region that would overlap the scripted actors
  G1 = addRider(K0, slotFor(heroX(24.48) + 0.57, 24.48), 'sit', { special: 'g1' });
  addRider(K0, slotFor(-64.0 - VE * 0.35, 0), 'stand'); addRider(K0, slotFor(-64.0 + VE * 0.5, 0), 'stand'); addRider(K0, slotFor(-64.0 + VE * 1.6, 0), 'rail');
  G2 = addRider(K0, slotFor(-57.03, 26.33), 'stand', { tw: 26.33, cs: 1.2 });
  for (let i = RIDERS.length - 1; i >= 0; i--) { const r = RIDERS[i]; if (r.k !== K0 || r.special || r === G2) continue;
    for (const tt of [16, 17, 18, 19, 20, 21, 22.3]) { const d = riderX(r, tt) - heroX(tt); if (d < 2.8 && d > -5.5) { RIDERS.splice(i, 1); break; } } }
  // chain spreading near the hero after he wakes them
  const near = RIDERS.filter(r => !r.special && r.tw === Infinity && Math.abs(r.k - K0) <= 2 && r.k !== K0);
  let n = 0;
  for (const r of near) { const x = riderX(r, 27.5); if (x > -60 && x < -52 && hash(r.id * 2.2) < 0.5) { r.tw = 26.9 + hash(r.id * 4.4) * 4.6; n++; } }
  // montage beats: pick riders close to the planned framing
  const pick = (k, xt, t) => { let best = null, bd = 9; for (const r of RIDERS) { if (r.k !== k || r.tw !== Infinity || r.special) continue; const d = Math.abs(riderX(r, t) - xt); if (d < bd) { bd = d; best = r; } } if (best) best.tw = t; return best; };
  // shot 27.55–29.99 around MX1
  pick(K0 - 1, MX1 + 0.5, 27.1); pick(K0 + 1, MX1 - 1.5, 27.4); pick(K0, MX1 - 2.2, 26.95);
  MONT.push(pick(K0 - 1, MX1 - 0.2, 28.77), pick(K0, MX1 + 0.8, 29.38));
  // shot 29.99–31.82 around MX2
  pick(K0, MX2 - 2.4, 29.6); pick(K0 + 1, MX2 - 1.0, 29.75); pick(K0 - 1, MX2 - 3.2, 29.4);
  MONT.push(pick(K0 + 1, MX2 + 0.3, 30.60), pick(K0 - 1, MX2 + 0.9, 31.21));
  // the wave after the break and the finale
  for (const r of RIDERS) {
    if (r.tw !== Infinity || r.special) continue;
    const u = hash(r.id * 6.7), x = riderX(r, 33);
    if (x > -36 && x < -3 && u < 0.32) r.tw = 32.43 + Math.floor(hash(r.id * 9.1) * 24) * BEAT * 0.5;
    else if (x > -62 && x < -2 && u > 0.55) { const q = hash(r.id * 3.9); r.tw = 35.6 + Math.sqrt(q) * 5.8; }
  }
}
function g1Spec(r, t, base) {
  const xr = riderX(r, Math.min(t, 24.48));
  if (t < 24.48) { const y = rideY(xr); return Object.assign(base, { x: xr, y, gy: y, pose: riderPose(r, t) }); }
  let x = xr, z = r.z, h = 180, pose, white = ease(seg(t, 25.28, 25.52));
  if (t < 25.62) {
    const up = P(Object.assign({}, STAND, { lean: 12, neck: -4, rsa: 70, rea: 10, rab: 18 }));
    pose = blend(blend(riderPose(r, 24.48), P(Object.assign({}, RSIT, { ground: 1, dy: 0 })), 1), up, ease(seg(t, 24.55, 24.85)));
    pose = blend(pose, P(Object.assign({}, STAND, { neck: 30, lean: 6 })), ease(seg(t, 25.0, 25.2)));
    pose.ground = 1;
    h = 180 - 180 * ease(seg(t, 25.4, 25.62)); z = lerp(r.z, LANE, ease(seg(t, 25.4, 25.75)));
  } else {
    x = xr + 1.2 * (t - 25.62); z = lerp(r.z, LANE, ease(seg(t, 25.4, 25.75))); h = 0;
    pose = runUp(t * 2.0 + 0.5, 0.9);
    const tap = Math.sin(Math.PI * seg(t, 26.15, 26.5));
    if (tap > 0) { pose.rsa = lerp(pose.rsa, 75, tap); pose.rab = lerp(pose.rab, 55, tap); pose.rea = lerp(pose.rea, 10, tap); }
  }
  const y = x < 0 ? (t < 25.62 ? rideY(xr) : yl(x) - SR * 0.5) : 0;
  return Object.assign(base, { x, y, gy: y, z, h, pose, white, glow: 1, pop: seg(t, 25.28, 25.78) });
}
const _riderSpec = riderSpec;
function sceneRiders(t) {
  const out = [];
  for (const r of RIDERS) {
    let s;
    if (r.special === 'g1') { const base = { z: r.z, h: 180, scale: r.sc, white: 0, id: r.id, esc: r.k }; s = g1Spec(r, t, base); }
    else s = _riderSpec(r, t);
    if (s) out.push(s);
  }
  return out;
}

// ---------------------------------------------------------------- shots
const HP = t => { const x = heroX(t); return [x, x < 0 ? yl(x) : 0]; };
function camT(t, dx, dy, z, tx, ty, tz, fov) { const [x, y] = HP(t); return look(x + dx, y + dy, z, x + tx, y + ty, tz, fov); }
const SHOTS = [
  // ---- hook: cut on every second kick
  { t0: 0, t1: 0.69, cam: t => { const [x, y] = HP(t); return lookK(t, 0, 0.69, [-67.8, YB + 0.55, -0.5], [-67.4, YB + 0.62, -0.45], [x + 2, yl(x + 2) + 0.2, -0.1], [x + 2, yl(x + 2) + 0.2, -0.1], 64, 62, e => e); } },
  { t0: 0.69, t1: 1.30, cam: t => camT(t, 0.55, 0.7, -2.05, 0.2, 0.62, -0.24, 56) },
  { t0: 1.30, t1: 1.91, cam: t => { const cx = -52.4 - VE * (t - 1.3) + 0.25 * (t - 1.3), z = escZ(K0 + 1) - 0.24; return look(cx, yl(cx) + 1.45, z, cx + 4, yl(cx + 4) + 1.0, z + 0.32, 50); } },
  { t0: 1.91, t1: 2.52, cam: t => lookK(t, 1.91, 2.52, [-64.9, YB + 2.3, -3.2], [-65.1, YB + 2.1, -3.2], [-64.2, YB - 1.4, -0.9], [-64.3, YB - 1.8, -0.9], 58, 58, e => e) },
  { t0: 2.52, t1: 3.13, cam: t => lookK(t, 2.52, 3.13, [-44, yl(-44) + 20, -7.5], [-45, yl(-45) + 19, -7.5], [-54, yl(-54), 0.3], [-54.5, yl(-54.5), 0.3], 58, 56, e => e) },
  { t0: 3.13, t1: 3.74, cam: t => camT(t, 1.9, 1.75, LANE, 0, 1.45, LANE, 46) },
  { t0: 3.74, t1: 4.35, cam: t => lookK(t, 3.74, 4.35, [-66.4, yl(-66.4) + 0.5, LANE], [-66.2, yl(-66.2) + 0.55, LANE], [-44, yl(-44) + 2, 0], [-44, yl(-44) + 2, 0], 68, 66, e => e) },
  { t0: 4.35, t1: 4.96, cam: t => lookK(t, 4.35, 4.96, [2.4, 1.95, -0.9], [2.0, 1.9, -0.9], [-40, yl(-40), 0], [-40, yl(-40), 0], 58, 56, e => e) },
  { t0: 4.96, t1: 5.57, cam: t => camT(t, 1.2, 2.3, -1.05, 0, 1.0, -0.24, 54) },
  // ---- the climb
  { t0: 5.57, t1: 8.31, cam: t => { const k = seg(t, 5.57, 8.31); return camT(t, 3.4 - 0.5 * k, 2.15, LANE - 0.05, 0, 0.95, LANE, 54); } },
  { t0: 8.31, t1: 9.22, hideHero: true, cam: t => { const [x, y] = HP(t); return look(x + 0.12, y + 1.7, LANE, x + 40, yl(x + 40) + 2, -0.1, 60); } },
  { t0: 9.22, t1: 10.4, cam: t => { const k = seg(t, 9.22, 10.4); return camT(t, 9 - k, 13 + k, -15, -1, 0, 0, 58); } },
  { t0: 10.4, t1: 12.6, cam: t => { const k = seg(t, 10.4, 12.6); return camT(t, 1.2 - 0.6 * k, 5.0, -4.6, 0, 0.9, -0.2, 52); } },
  { t0: 12.6, t1: 16.0, cam: t => { const k = seg(t, 12.6, 16.0); return camT(t, 2.4 - 0.4 * k, 4.4 - 0.3 * k, 1.7, 0, 0.9, -0.24, 50); } },
  { t0: 16.0, t1: 19.3, cam: t => { const [x, y] = HP(t); const k = ease(seg(t, 16.0, 19.3)); return look(x + 0.3 - 0.6 * k, y + 2.75 - 0.3 * k, 1.5 - 0.1 * k, x + 0.3 - 0.65 * k, y + 1.05 - 0.45 * k, LANE, 58 - 6 * k); } },
  { t0: 19.3, t1: 20.5, cam: t => { const [x, y] = HP(t); const k = seg(t, 19.3, 20.5); return look(x + 1.5 - 0.25 * k, y + 1.95 - 0.1 * k, 0.02, x - 4.2, yl(x - 4.2) - 0.4, -0.2, 58); } },
  { t0: 20.5, t1: 21.5, red: true, cam: t => { const [x, y] = HP(t); const k = seg(t, 20.5, 21.5); return look(x - 1.75 + 0.15 * k, y + 0.3, 0.26, x - 0.3, y + 0.62, LANE, 56 - 6 * k); } },
  { t0: 21.5, t1: T_DROP, red: true, hideHero: true, cam: t => { const [x, y] = HP(t); const k = ease(seg(t, 21.5, T_DROP)); return look(x - 0.08 - 0.25 * k, y + 0.93 - 0.05 * k, LANE, -64.5, YB - 1.8, 0.1, 58 - 6 * k); } },
  // ---- drop
  { t0: T_DROP, t1: 24.48, cam: t => { const [x, y] = HP(t); return look(x - 2.3, y + 1.0, LANE + 0.05, x + 2.5, yl(x + 2.5) + 0.9, LANE, 58); } },
  { t0: 24.48, t1: 25.62, cam: t => { const k = seg(t, 24.48, 25.62); return camT(24.48, 2.6 - 0.3 * k, 1.75, LANE - 0.05, 0.25, 0.85, 0.0, 50); } },
  { t0: 25.62, t1: 27.55, cam: t => { const [x, y] = HP(t); return look(x - 2.2, y + 1.15, LANE - 0.05, x + 2.0, yl(x + 2) + 1.0, 0.0, 56); } },
  { t0: 27.55, t1: 29.99, cam: t => { const k = seg(t, 27.55, 29.99); const x = MX1; return look(x + 3.2 - 0.6 * k, yl(x) + 5.2, -4.2 + 0.3 * k, x - 1.0, yl(x - 1) + 0.6, 0, 54); } },
  { t0: 29.99, t1: T_BREAK, cam: t => { const k = seg(t, 29.99, T_BREAK); const x = MX2; return look(x + 3.4 - 0.6 * k, yl(x) + 4.8, 2.55 - 0.2 * k, x - 0.6, yl(x - 0.6) + 0.6, 0.2, 52); } },
  { t0: T_BREAK, t1: T_BACK, cam: t => { const [x, y] = HP(t); return look(1.0, 0.32, -0.5, x, y + 1.0, -0.24, 50); } },
  { t0: T_BACK, t1: 36.0, cam: t => lookK(t, T_BACK, 36.0, [4.8, 2.4, -1.6], [6.2, 6.5, -2.4], [-18, yl(-18), 0], [-28, yl(-28) - 2, 0], 56, 58) },
  { t0: 36.0, t1: 41.6, cam: t => lookK(t, 36.0, 41.6, [8, 17, -6], [12, 30, -9], [-28, yl(-28), 0], [-34, yl(-34), 0], 58, 60, e => e) },
  { t0: 41.6, t1: 43, end: true, cam: t => look(12, 30, -9, -34, yl(-34), 0, 60) },
];

// ---------------------------------------------------------------- render
function drawPops(list) {
  ctx.globalCompositeOperation = 'lighter';
  for (const a of list) {
    const pk = a.pop; if (!(pk > 0 && pk < 1)) continue;
    const p = proj(a.x, a.y + 1.2, a.z); if (!p) continue; const s = C.f / p[2];
    glow(GLOW_W, p[0], p[1], s * (0.5 + 1.3 * pk), 0.85 * (1 - pk));
    ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - pk)})`; ctx.lineWidth = Math.max(1, s * 0.03);
    ctx.beginPath(); ctx.arc(p[0], p[1], s * (0.25 + 0.9 * pk), 0, 7); ctx.stroke();
  }
  ctx.globalCompositeOperation = 'source-over';
}
function renderWorld(t, shot) {
  const cam = Object.assign({}, shot.cam(t));
  for (const [t0, a, d] of [[T_DROP, 0.08, 0.6], [24.6, 0.05, 0.35], [T_BACK, 0.06, 0.45], [T_BREAK, 0.03, 0.3]]) { const s = shake(t, t0, a, d); cam.x += s[0]; cam.y += s[1]; cam.roll = (cam.roll || 0) + s[2] * 12; }
  if (t < 5.57) { const s = shake(t, Math.floor((t - BEAT0) / BAR) * BAR + BEAT0, 0.025, 0.25); cam.x += s[0]; cam.y += s[1]; }
  setCam(cam);
  const figs = sceneRiders(t);
  if (!shot.hideHero) figs.push(heroAt(t));
  drawShaft(t, figs);
  drawPops(figs);
  if (shot.red) {
    const k = shot.t0 < 21 ? ease(seg(t, 20.5, 21.5)) * 0.6 : 0.6 + 0.4 * ease(seg(t, 21.5, 22.3));
    const g = ctx.createLinearGradient(0, H, 0, H * 0.25);
    g.addColorStop(0, `rgba(255,40,25,${0.45 * k})`); g.addColorStop(1, 'rgba(255,40,25,0)');
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
  }
  // white light at the top floods the frame when he gets there
  if (t > T_BREAK - 0.1 && t < 36.5) {
    const k = t < T_BACK ? 0.25 : 0.25 * (1 - seg(t, T_BACK, 34.5));
    ctx.fillStyle = `rgba(255,255,255,${k})`; ctx.fillRect(0, 0, W, H);
  }
}
function renderFrame(t) {
  const shot = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  ctx.setTransform(1.5, 0, 0, 1.5, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  renderWorld(t, shot);
  if (shot.end) renderEnd(t);
  post(t);
}
function renderEnd(t) {
  const k = seg(t, 41.6, T_HIT);
  ctx.fillStyle = `rgba(0,0,0,${0.3 + 0.6 * ease(k)})`; ctx.fillRect(0, 0, W, H);
  if (t < T_HIT) return;
  const q = t - T_HIT;
  ctx.fillStyle = '#050506'; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter';
  glow(GLOW_W, W / 2, H / 2 - 260, 520, 0.16 * Math.exp(-q * 3) + 0.07);
  glow(GLOW_RED, W / 2, H + 120, 700, 0.35);
  ctx.globalCompositeOperation = 'source-over';
  const s = 1 + 0.35 * Math.exp(-q * 14);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(s, s);
  ctx.font = '138px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff'; ctx.shadowColor = 'rgba(255,255,255,0.6)'; ctx.shadowBlur = 30;
  ctx.fillText('KEEP', 0, -76); ctx.fillText('CLIMBING.', 0, 76);
  ctx.shadowBlur = 0; ctx.restore();
  if (q < 0.1) { ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - q / 0.1)})`; ctx.fillRect(0, 0, W, H); }
}
function post(t) {
  const cuts = [0.69, 1.30, 1.91, 2.52, 3.13, 3.74, 4.35, 4.96, 5.57, 8.31, 9.22, 10.4, 21.5, T_DROP, T_BREAK, T_BACK, 36.0];
  for (const tc of cuts) { const k = (t - tc) / 0.12; if (k >= 0 && k < 1) { ctx.fillStyle = `rgba(255,255,255,${(tc === T_DROP || tc === T_BACK ? 0.55 : tc < 6 ? 0.14 : 0.2) * (1 - k)})`; ctx.fillRect(0, 0, W, H); } }
  const g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.28, W / 2, H * 0.5, H * 0.78);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.045; ctx.globalCompositeOperation = 'overlay';
  const ox = (hash(Math.floor(t * 30)) * 256) | 0, oy = (hash(Math.floor(t * 30) + 7) * 256) | 0;
  for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) ctx.drawImage(GRAIN, x, y);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
