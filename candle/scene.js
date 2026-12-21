// scene.js — "Your Life Is a Candle": everyone watches the feed while their candles burn; one man stands up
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

// ---------------------------------------------------------------- actors
const RH = 62, XH = rowX(RH), ZH = SZ0;          // the hero's seat
const RG = 66, XG = rowX(RG), ZG = -SZ0;         // the young one he lights
const ZK = 0.14;                                  // where he kneels in the aisle
let OLD = null, OLD2 = null, G1 = null;
const HL = t => 0.27 - 0.0046 * t;                // his candle

function takeSeat(r, z) { let best = null, bd = 0.3; for (const s of SEATS) if (s.r === r && Math.abs(s.z - z) < bd) { bd = Math.abs(s.z - z); best = s; } return best; }
function removeSeats(f) { for (let i = SEATS.length - 1; i >= 0; i--) if (f(SEATS[i])) SEATS.splice(i, 1); }
function addSeat(r, z, extra) { const s = Object.assign({ id: 80000 + r * 100 + Math.round(z * 10), r, m: 0, c: 0, x: rowX(r), z, sd: 0.5, sc: 1, L0: 0.2, tb: Infinity, tw: Infinity, kind: 0.2 }, extra); SEATS.push(s); return s; }

// hero's run after the G1 moment
const RUNV = 4.1;
function runDist(u) { return u < 0.5 ? RUNV * u * u : RUNV * (u - 0.25); }
const T_RUN = 25.62;
function heroRunX(t) { return Math.max(WALLX + 0.4, XG - runDist(Math.max(0, t - T_RUN))); }
function heroTimeAtX(x) { if (x >= XG) return T_RUN; let a = T_RUN, b = T_BREAK; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (heroRunX(m) > x) a = m; else b = m; } return (a + b) / 2; }

function initScene() {
  removeSeats(s => (s.r === RH && Math.abs(s.z - ZH) < 0.2) || (s.r === RH && Math.abs(s.z - 1.34) < 0.2) || (s.r === RG && Math.abs(s.z - ZG) < 0.2));
  removeSeats(s => (s.r === RH - 1 && s.z > -0.4 && s.z < 2.4) || (s.r === RG + 1 && Math.abs(s.z) < 1.7) || (s.r === RG + 2 && Math.abs(s.z) < 1.2));
  OLD = addSeat(RH, 1.34, { special: 'old', L0: 0.09, tb: 12.0, kind: 0.6, sd: 0.3, cr: 0.85 });
  G1 = addSeat(RG, ZG, { special: 'g1', L0: 0.3, kind: 0.9, sd: 0.7, sc: 0.95 });
  removeSeats(s => s.r === 4 && Math.abs(s.z + 17.5) < 1.2);
  OLD2 = takeSeat(5, -17.5) || addSeat(5, -17.5, {}); OLD2.special = 'old2'; OLD2.tb = 1.62; OLD2.L0 = 0.08; OLD2.kind = 0.3; OLD2.sd = 0.5; OLD2.cr = 0.4; OLD2.forceVis = true;
  // no one burns out in the hero's close frames before the story wants it
  for (const s of SEATS) {
    if (s.special) continue;
    const d = Math.hypot(s.x - XH, s.z - ZH);
    if (d < 9 && s.tb < 18) s.tb = Infinity;
    if (d < 7.5 && d > 1.5 && hash(s.id * 3.3) < 0.42) s.tb = 18.1 + hash(s.id * 5.5) * 2.6;   // the dark spreads around him
    if (Math.hypot(s.x + 50, s.z - 5) < 4.5 && hash(s.id * 2.2) < 0.7) s.tb = 4.45 + hash(s.id * 7.1) * 0.45; // a patch going dark in the hook
    if (Math.abs(s.x + 14) < 2 && Math.abs(s.z + 17.5) < 2 && s !== OLD2) s.tb = Infinity;
    if (s.r === 4 && Math.abs(s.z + 17.5) < 1.6) s.gone4 = true;
  }
  // the light spreads: first from his path to the door, then out from the young one
  for (const s of SEATS) {
    if (s.special) continue;
    let tw;
    if (s.x < XG - 0.6) tw = heroTimeAtX(s.x) + Math.abs(s.z) / 3.6 + 0.35 + (hash(s.id * 6.1) - 0.5) * 0.5;
    else tw = 25.35 + Math.hypot(s.x - XG, s.z) / 4.2 + (hash(s.id * 6.1) - 0.5) * 0.9;
    const d = Math.hypot(s.x - XG, s.z);
    if (hash(s.id * 4.9) < 0.64 - 0.25 * clamp(d / 80) && tw < s.tb - 0.5 && tw < 44) setWake(s, tw);
  }
  setWake(G1, 25.05);
  EXTRA_CHAIRS.push({ x: XH, z: ZH, id: 1 }, { x: rowX(RG), z: SZ0, id: 2 });
}
// woken: stand, step out to the nearest aisle, run to the door
function setWake(s, tw) {
  s.tw = tw;
  const za = clamp(Math.round(s.z / AISLE), -3, 3) * AISLE, j = (hash(s.id * 1.1) - 0.5) * 0.24;
  const xb = s.x + 0.62;
  const pts = [[s.x, s.z], [xb, s.z], [xb, za + j], [-101, za + j], [WALLX - 3.2, clamp(za * 0.03, -0.9, 0.9) + j * 0.6]];
  if (s.special === 'g1') { pts.length = 0; }
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  s.path = pts; s.plen = L; s.v = 3.1 + hash(s.id * 2.7) * 1.1;
}
function pathAt(s, d) {
  const P = s.path, L = s.plen;
  for (let i = 1; i < P.length; i++) if (d <= L[i] || i === P.length - 1) {
    const k = clamp((d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]));
    return [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k), Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0]) / DEG, i];
  }
}

// ---------------------------------------------------------------- specs
function seatedSpec(s, t) {
  return { x: s.x, y: 0, z: s.z, h: 0, pose: seatPose(s, t), scale: s.sc, id: s.id, fs: s.sd, t, cand: candleLen(s, t), flame: 1, white: 0, seat: s, forceVis: !!s.forceVis };
}
const SLUMP = P({ lean: 38, neck: 62, lt: 86, lk: 84, rt: 82, rk: 82, lsa: 2, rsa: 0, lea: 6, rea: 6, lab: 6, rab: 6, ground: 0, dy: SEATY, side: 10 });
const CRUMBLE = [];   // near crumbles this frame: [joints, t0, seed]
function seatSpec(s, t) {
  if (t >= s.tw) return wokenSpec(s, t);
  const a = seatedSpec(s, t);
  if (s.special === 'old' || s.special === 'old2') {
    // gutters, goes out, slumps, crumbles to dust
    const tb = s.tb;
    if (t < tb) { const g = s.special === 'old' ? seg(t, 10.6, tb) : seg(t, tb - 0.4, tb); a.flame = 1 - 0.75 * g * (0.6 + 0.4 * Math.abs(noise1(t * 13))); }
  }
  if (t >= s.tb) {
    a.flame = 0; a.cand = Math.max(0, candleLen(s, s.tb - 0.001));
    const cr = s.cr || 0.9, k0 = s.special === 'old2' ? 0.6 : 0.25, k = ease(seg(t, s.tb + cr * k0, s.tb + cr * 0.95));
    a.pose = blend(a.pose, SLUMP, k); a.ash = k * 0.8;
    a.smoke = t - s.tb;
    if (t > s.tb + cr) { a.gone = true; a.crumble = s.tb + cr; }
  }
  return a;
}
function wokenSpec(s, t) {
  const u = t - s.tw;
  const seated = seatedSpec(s, s.tw);
  const a = Object.assign({}, seated, { t, cand: candleLen(s, t) + 0.0 });
  a.white = ease(seg(u, 0.05, 0.4));
  a.flame = u < 0.12 ? 1 + 2.2 * (u / 0.12) : 1.6 + 1.6 * Math.exp(-(u - 0.12) * 4);
  if (s.special === 'g1') return a;
  a.flame = u < 0.12 ? 1 + 1.6 * (u / 0.12) : 1.3 + 1.3 * Math.exp(-(u - 0.12) * 4);
  a.glow = 0.45;
  // stand, turn, move
  const lookUp = P(Object.assign({}, seated.pose, { neck: -24, lean: seated.pose.lean - 6 }));
  let pose = blend(seated.pose, lookUp, ease(seg(u, 0, 0.25)));
  const stand = P(Object.assign({}, STAND, { neck: -6, lean: 6 }));
  pose = blend(pose, stand, ease(seg(u, 0.3, 0.75)));
  if (u > 0.3 && u < 0.75) pose.dy = 0.1 * Math.sin(Math.PI * seg(u, 0.3, 0.75));
  const d = Math.max(0, u - 0.85) * (u < 1.6 ? 1.8 : 0) + (u >= 1.6 ? 1.8 * 0.75 + (u - 1.6) * s.v : 0);
  const [x, z, hd, i] = pathAt(s, d);
  a.x = x; a.z = z;
  const hTarget = hd;
  a.h = lerp(0, hTarget, ease(seg(u, 0.55, 0.95)));
  if (d > 0.01) { const amp = i <= 2 ? 0.55 : 1; pose = blend(pose, runPose(d / 1.9, amp), ease(seg(u, 0.85, 1.15))); }
  a.pose = pose;
  if (t > T_BREAK) a.dark = 0.85 * clamp((WALLX + 7 - x) / 6) * clamp((t - T_BREAK) / 0.4);
  if (x < WALLX + 0.4) { a.light = clamp((WALLX + 0.4 - x) / 2.6); if (x < WALLX - 2.9) return null; }
  return a;
}

// ---------------------------------------------------------------- hero
const KNEEL = P({ lean: 20, neck: 10, lt: 85, lk: 85, rt: -5, rk: 85, lsa: 64, rsa: 60, lea: 14, rea: 18, lab: 14, rab: 14, ground: 1 });
const PUSH = P({ lean: 18, neck: -6, lt: 30, lk: 20, rt: -18, rk: 14, lsa: 92, rsa: 92, lea: 6, rea: 6, lab: 12, rab: 12 });
function heroAt(t) {
  const a = { x: XH, y: 0, z: ZH, h: 0, scale: 1, id: 7, fs: 0.21, t, cand: HL(t), flame: 1, white: 1, role: 'hero', forceVis: true };
  const sit = P(Object.assign({}, SITP, { neck: -12 + Math.sin(t * 1.1) * 1.5 }));
  if (t < T_DROP) {
    let pose = sit, h = 0;
    // looks at the ash where the old man was
    const k1 = ease(seg(t, 13.0, 13.5)) * (1 - ease(seg(t, 14.2, 14.7)));
    h = 34 * k1; pose = blend(pose, P(Object.assign({}, SITP, { neck: 34, lean: 22 })), k1);
    // touches his candle, looks at his fingers
    const up = ease(seg(t, 15.2, 15.9)) * (1 - ease(seg(t, 16.55, 16.9)));
    const palm = ease(seg(t, 16.6, 17.0)) * (1 - ease(seg(t, 17.9, 18.4)));
    pose = blend(pose, P(Object.assign({}, pose, { rsa: 172, rea: 22, rab: 4, neck: 6 })), up);
    pose = blend(pose, P(Object.assign({}, pose, { rsa: 66, rea: 92, rab: 8, neck: 34, lean: 20 })), palm);
    // blank stare, then turns to look back
    const back = ease(seg(t, 20.6, 22.1));
    h = lerp(h, 118, back); pose = blend(pose, P(Object.assign({}, SITP, { neck: -4, lean: 8 })), back);
    a.h = h; a.pose = pose;
    return a;
  }
  if (t < 24.48) {
    // jumps up, flame flares, runs to the young one
    const u = t - T_DROP;
    a.flame = u < 0.1 ? 1 + 2.6 * u / 0.1 : 1.8 + 1.8 * Math.exp(-(u - 0.1) * 3);
    const stand = blend(P(Object.assign({}, SITP, { neck: -4, lean: 8 })), P(Object.assign({}, STAND, { neck: -8, lean: 8 })), ease(seg(u, 0, 0.3)));
    stand.dy = 0.2 * Math.sin(Math.PI * seg(u, 0, 0.32));
    const k = ease(seg(t, 22.75, 24.3)), xr = lerp(XH, XG, k);
    a.x = xr; a.z = lerp(ZH, 0.08, ease(seg(t, 22.5, 23.0))); a.z = lerp(a.z, ZK, ease(seg(t, 23.9, 24.4)));
    a.h = lerp(118, 180, ease(seg(u, 0.05, 0.3))); a.h = lerp(a.h, 270, ease(seg(t, 24.1, 24.45)));
    const ph = (xr - XH) / -1.7;
    a.pose = blend(stand, runPose(ph, 0.85 * (1 - ease(seg(t, 23.95, 24.35)))), ease(seg(t, 22.7, 22.95)));
    return a;
  }
  if (t < T_RUN) {
    // kneels and bows his head until the flames touch
    a.x = XG; a.z = ZK; a.h = 270;
    a.flame = 1.7 + 0.15 * Math.sin(t * 9);
    const kn = ease(seg(t, 24.48, 24.8));
    const bow = P(Object.assign({}, KNEEL, { neck: lerp(-10, 10, ease(seg(t, 24.7, 24.98))), lean: lerp(8, 20, ease(seg(t, 24.7, 24.98))) }));
    let pose = blend(P(Object.assign({}, STAND, { neck: 8, lean: 10 })), bow, kn);
    pose = blend(pose, P(Object.assign({}, STAND, { neck: -6, lean: 4 })), ease(seg(t, 25.3, 25.62)));
    a.h = lerp(270, 180, ease(seg(t, 25.35, 25.62)));
    a.pose = pose;
    return a;
  }
  a.flame = 1.75 + 0.12 * Math.sin(t * 7);
  if (t < T_BREAK) {
    const u = t - T_RUN; a.x = heroRunX(t); a.z = lerp(ZK, 0.0, ease(seg(u, 0, 1)));
    a.h = 180; a.pose = runPose(runDist(u) / 2.0, Math.min(1, 0.4 + u * 1.5), 6);
    return a;
  }
  if (t < T_BACK) {
    a.x = lerp(WALLX + 0.4, WALLX + 0.15, seg(t, T_BREAK, T_BACK)); a.z = 0; a.h = 180;
    a.pose = blend(runPose(runDist(T_BREAK - T_RUN) / 2.0, 1, 6), PUSH, ease(seg(t, T_BREAK, T_BREAK + 0.2)));
    a.flame = 2.4;
    return a;
  }
  // in the doorway; turns around and waves them on
  a.x = WALLX + 0.25; a.z = lerp(0, -0.85, ease(seg(t, T_BACK, 33.1)));
  a.dark = 0.85 * ease(seg(t, T_BACK, T_BACK + 0.4));
  a.h = lerp(180, 360, ease(seg(t, 33.1, 33.7)));
  const w = walkPose(t * 1.5, 0, lerp(20, 0, seg(t, 32.8, 33.2)));
  let pose = blend(PUSH, w, ease(seg(t, T_BACK, T_BACK + 0.3)));
  pose = blend(pose, P(Object.assign({}, STAND, { neck: -2, lean: 2 })), ease(seg(t, 33.1, 33.6)));
  const wave = ease(seg(t, 33.7, 34.0));
  if (wave > 0) { pose = P(Object.assign({}, pose)); pose.rsa = lerp(pose.rsa, 150 + 18 * Math.sin((t - 33.7) * 9), wave); pose.rea = lerp(pose.rea, 24, wave); pose.rab = lerp(pose.rab, 24, wave); }
  a.pose = pose; a.flame = 1.8;
  return a;
}
function g1At(t) {
  const s = G1;
  const a = seatedSpec(s, t); a.pose = seatPose(s, t);
  a.flame = 0.32 + 0.1 * noise1(t * 7);
  if (t < 24.55) return a;
  // turns toward him and lifts his head
  const k = ease(seg(t, 24.55, 24.95));
  a.h = 90 * k;
  a.pose = blend(a.pose, P(Object.assign({}, SITP, { lean: 12, neck: lerp(-20, 0, ease(seg(t, 24.75, 25.0))), lsa: 30, rsa: 30 })), k);
  if (t >= 25.05) {
    const u = t - 25.05;
    a.white = ease(seg(u, 0, 0.3));
    a.flame = u < 0.1 ? 0.35 + 2.6 * u / 0.1 : 1.6 + 1.3 * Math.exp(-(u - 0.1) * 3);
  }
  if (t < 25.35) return a;
  // stands and follows him
  const st = P(Object.assign({}, STAND, { neck: -8, lean: 8 }));
  a.pose = blend(a.pose, st, ease(seg(t, 25.35, 25.7)));
  if (t < 25.7) a.pose.dy = 0.1 * Math.sin(Math.PI * seg(t, 25.35, 25.7));
  a.h = lerp(90, 180, ease(seg(t, 25.45, 25.8)));
  if (t > 25.9) {
    const tt = t - 0.38;
    a.x = Math.max(WALLX - 3, XG - runDist(Math.max(0, tt - T_RUN)) * 0.97); a.z = lerp(ZG, -0.5, ease(seg(t, 25.9, 26.6)));
    a.pose = blend(a.pose, runPose(runDist(Math.max(0, tt - T_RUN)) / 2.0 + 0.4, 1, 6), ease(seg(t, 25.9, 26.2)));
    if (a.x < WALLX + 0.4) { a.light = clamp((WALLX + 0.4 - a.x) / 2.6); if (a.x < WALLX - 2.9) return null; }
  }
  return a;
}

// ---------------------------------------------------------------- shots
const HX = t => heroAt(t).x;
function HEAD(t) { const Wj = worldJoints(heroAt(t)); return [Wj[6], Wj[7], Wj[8]]; }
function camH(t, dx, dy, dz, tx, ty, tz, fov) { const h = heroAt(t); return look(h.x + dx, dy, h.z + dz, h.x + tx, ty, h.z + tz, fov); }
const SHOTS = [
  // hook: one cut per kick
  { t0: 0, t1: 0.69, cam: t => lookK(t, 0, 0.69, [XH - 0.78, 1.7, 0.74], [XH - 0.62, 1.69, 0.7], [XH - 0.2, 1.64, 0.62], [XH - 0.2, 1.64, 0.62], 34, 28, e => e) },
  { t0: 0.69, t1: 1.30, cam: t => lookK(t, 0.69, 1.30, [-104, 18, 2], [-104, 25, 2], [-34, 0, 0], [-30, 0, 0], 62, 60, e => e) },
  { t0: 1.30, t1: 1.91, cam: t => lookK(t, 1.30, 1.91, [-13.62, 1.52, -17.24], [-13.7, 1.5, -17.28], [-14.16, 1.38, -17.5], [-14.16, 1.4, -17.5], 40, 36, e => e) },
  { t0: 1.91, t1: 2.52, cam: t => lookK(t, 1.91, 2.52, [-12.6, 1.55, -16.95], [-12.7, 1.5, -17.05], [-14.05, 0.85, -17.5], [-14.05, 0.82, -17.5], 50, 50, e => e) },
  { t0: 2.52, t1: 3.13, cam: t => lookK(t, 2.52, 3.13, [rowX(20) + 0.82, 1.3, 4.5], [rowX(20) + 0.82, 1.3, 4.85], [rowX(20) - 0.3, 1.2, 4.9], [rowX(20) - 0.3, 1.2, 5.25], 62, 60, e => e) },
  { t0: 3.13, t1: 3.74, cam: t => lookK(t, 3.13, 3.74, [XH + 1.65, 1.42, 0.45], [XH + 1.35, 1.4, 0.5], [XH, 1.32, 0.62], [XH, 1.32, 0.62], 48, 46, e => e) },
  { t0: 3.74, t1: 4.35, cam: t => lookK(t, 3.74, 4.35, [-103, 1.6, 2.5], [-102, 1.8, 2.5], [0, 11, 0], [0, 11, 0], 56, 54, e => e) },
  { t0: 4.35, t1: 4.96, cam: t => lookK(t, 4.35, 4.96, [-38, 11, 14], [-39, 10, 13], [-50, 0.5, 5], [-50, 0.5, 5], 50, 50, e => e) },
  { t0: 4.96, t1: 5.57, cam: t => lookK(t, 4.96, 5.57, [XH - 0.08, 1.62, 0.04], [XH - 0.12, 1.6, 0.12], [XH - 0.24, 1.52, 0.62], [XH - 0.24, 1.52, 0.62], 40, 34, e => e) },
  // story
  { t0: 5.57, t1: 8.31, cam: t => lookK(t, 5.57, 8.31, [XH - 16, 10, 0.2], [XH - 2.4, 2.6, 0.3], [XH + 6, 1.2, 0.3], [XH, 1.3, 0.62], 56, 52) },
  { t0: 8.31, t1: 10.4, cam: t => lookK(t, 8.31, 10.4, [XH + 1.8, 1.6, -0.25], [XH + 1.6, 1.55, -0.2], [XH, 1.22, 0.98], [XH, 1.22, 0.98], 50, 48) },
  { t0: 10.4, t1: 12.9, cam: t => lookK(t, 10.4, 12.9, [XH + 1.3, 1.42, 0.7], [XH + 1.1, 1.4, 0.78], [XH + 0.1, 1.18, 1.32], [XH + 0.1, 1.16, 1.32], 46, 42) },
  { t0: 12.9, t1: 14.6, cam: t => lookK(t, 12.9, 14.6, [XH + 1.9, 1.7, 0.25], [XH + 1.8, 1.65, 0.3], [XH, 0.95, 1.0], [XH, 0.98, 1.0], 52, 50) },
  { t0: 14.6, t1: 17.8, cam: t => { const h = HEAD(t), k = ease(seg(t, 14.6, 17.8)); return look(h[0] + 1.45 - 0.2 * k, h[1] + 0.32, h[2] - 0.95 + 0.1 * k, h[0], h[1] + 0.12, h[2], 48 - 4 * k); } },
  { t0: 17.8, t1: 20.5, cam: t => lookK(t, 17.8, 20.5, [XH + 3.0, 3.4, -2.0], [XH + 3.8, 5.2, -2.8], [XH, 1.0, 0.62], [XH, 0.9, 0.62], 50, 54) },
  { t0: 20.5, t1: 21.7, cam: t => lookK(t, 20.5, 21.7, [XH + 1.05, 1.5, 1.7], [XH + 0.9, 1.48, 1.6], [XH, 1.3, 0.62], [XH, 1.3, 0.62], 46, 42) },
  { t0: 21.7, t1: T_DROP, hideHero: true, cam: t => lookK(t, 21.7, T_DROP, [XH - 0.1, 1.62, 0.35], [XH - 0.6, 1.66, 0.3], [WALLX, 2.6, 0], [WALLX, 2.8, 0], 50, 38) },
  // drop
  { t0: T_DROP, t1: 23.0, cam: t => { const k = ease(seg(t, T_DROP, 23.0)); return look(XH + 1.9 - 0.2 * k, 1.5 + 0.3 * k, 2.0, XH - 0.15, 1.45 + 0.4 * k, 0.5, 58); } },
  { t0: 23.0, t1: 24.48, cam: t => { const h = heroAt(t); return look(h.x - 3.0, 1.15, 0.0, h.x, 1.5, h.z, 56); } },
  { t0: 24.48, t1: T_RUN, cam: t => { const k = ease(seg(t, 24.48, 25.3)), q = ease(seg(t, 25.22, T_RUN)); return look(XG - 2.0 + 0.25 * k - 1.3 * q, 1.36 + 0.28 * q, -0.32, XG, 1.36 + 0.3 * q, -0.32, 38 - 4 * k + 16 * q); } },
  { t0: T_RUN, t1: 27.55, cam: t => { const h = heroAt(t); return look(h.x + 2.6, 2.1, 0.4, h.x - 3, 1.2, 0, 56); } },
  { t0: 27.55, t1: 29.99, cam: t => lookK(t, 27.55, 29.99, [-90, 4.4, 16.5], [-92, 4.2, 16.0], [-80, 0.8, 8], [-81, 0.8, 8], 54, 52) },
  { t0: 29.99, t1: 31.2, cam: t => { const h = heroAt(t), cx = Math.max(h.x - 3.4, WALLX + 0.9); return look(cx, 1.55, -0.5, cx + 5.4, 1.45, 0, 54); } },
  { t0: 31.2, t1: T_BREAK, cam: t => { const h = heroAt(t); return look(h.x + 2.7, 1.8, 0.4, WALLX, 1.75, 0, 50); } },
  { t0: T_BREAK, t1: T_BACK, cam: t => look(WALLX + 3.2, 1.5, 3.4, WALLX + 0.3, 2.0, 0, 52) },
  { t0: T_BACK, t1: 36.0, cam: t => lookK(t, T_BACK, 36.0, [WALLX + 8, 1.7, -1.6], [WALLX + 13, 5.5, -2.8], [WALLX, 2.4, 0], [WALLX, 1.6, 0], 52, 56) },
  { t0: 36.0, t1: 41.6, cam: t => lookK(t, 36.0, 41.6, [WALLX + 6, 34, 0.01], [WALLX + 8, 46, 0.01], [-58, 0, 0], [-52, 0, 0], 60, 60, e => e) },
  { t0: 41.6, t1: 43, end: true, cam: t => look(WALLX + 8, 46, 0.01, -52, 0, 0, 60) },
];

// ---------------------------------------------------------------- captions
const CAPS = [
  { t0: 0.69, t1: 2.45, words: [['YOUR', 0.69], ['LIFE', 0.99], ['IS A', 1.30], ['CANDLE.', 1.60]] },
  { t0: 2.52, t1: 4.9, words: [['AND', 2.52], ["IT'S", 2.82], ['ALREADY', 3.13], ['BURNING.', 3.43]] },
  { t0: 20.62, t1: 22.33, words: [['HOW', 20.62], ['MUCH', 21.0], ['IS', 21.38], ['LEFT?', 21.62]] },
];
function drawCaption(t) {
  const c = CAPS.find(c => t >= c.t0 && t < c.t1); if (!c) return;
  const shown = c.words.filter(w => t >= w[1]);
  const fade = 1 - seg(t, c.t1 - 0.12, c.t1);
  ctx.save(); ctx.font = '78px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // two lines max: split at half
  const words = c.words.map(w => w[0]);
  const half = Math.ceil(words.length / 2);
  const lines = [words.slice(0, half), words.slice(half)];
  let idx = 0;
  lines.forEach((ln, li) => {
    const full = ln.join(' ');
    const wFull = ln.reduce((q, wd) => q + ctx.measureText(wd).width, 0) + 22 * (ln.length - 1);
    let x = W / 2 - wFull / 2;
    for (const wd of ln) {
      const w = ctx.measureText(wd).width;
      const info = c.words[idx++];
      if (t >= info[1]) {
        const k = seg(t, info[1], info[1] + 0.1), s = 1 + 0.35 * (1 - easeOut(k));
        ctx.save(); ctx.translate(x + w / 2, 250 + li * 88); ctx.scale(s, s);
        ctx.globalAlpha = fade * (0.4 + 0.6 * k);
        ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillText(wd, 3, 4);
        ctx.fillStyle = wd.endsWith('?') || wd === 'CANDLE.' || wd === 'BURNING.' ? '#ffd9a0' : '#ffffff';
        ctx.shadowColor = 'rgba(255,190,110,0.5)'; ctx.shadowBlur = 18;
        ctx.fillText(wd, 0, 0); ctx.restore();
      }
      x += w + 22;
    }
  });
  ctx.restore();
}

// ---------------------------------------------------------------- render
const EXTRA_CHAIRS = [];
function sceneFigures(t, shot) {
  const figs = [], fx = [], chairs = [];
  const near = s => { const dx = s.x - C.x, dz = s.z - C.z; if (dx * dx + dz * dz > 26 * 26) return false; return (dx * C.f0 + (0.5 - C.y) * C.f1 + dz * C.f2) > 0.1; };
  for (const s of SEATS) {
    let a;
    if (s.special === 'g1') a = g1At(t); else a = seatSpec(s, t);
    const ch = near(s);
    if (ch) chairs.push(s);
    s.occ = false;
    if (!a) continue;
    // quick reject behind the camera
    const dx = a.x - C.x, dz = a.z - C.z, dy = 0.8 - C.y;
    if (dx * C.f0 + dy * C.f1 + dz * C.f2 < 0.2) continue;
    if (a.gone) { fx.push(a); continue; }
    if (a.smoke !== undefined && a.smoke < 3) fx.push(a);
    if (ch && Math.abs(a.x - s.x) < 0.05 && Math.abs(a.z - s.z) < 0.05 && a.pose.dy > 0.2) { a.onSeat = s; s.occ = true; }
    figs.push(a);
  }
  for (const s of EXTRA_CHAIRS) { s.occ = false; if (near(s)) chairs.push(s); }
  if (!shot.hideHero) { const h = heroAt(t); if (h) { figs.push(h); const hs = EXTRA_CHAIRS[0]; if (hs && Math.abs(h.x - hs.x) < 0.05 && Math.abs(h.z - hs.z) < 0.05 && h.pose.dy > 0.2) { h.onSeat = hs; hs.occ = true; } } }
  return { figs, fx, chairs };
}
function drawPeople(figs, chairs, t, fx) {
  const tiny = [], items = [];
  for (const a of figs) { const F = buildFigure(a); if (!F) continue; if (F.scale * 1.8 < 26 && !a.onSeat) tiny.push(F); else items.push({ d: F.depth, F }); }
  for (const s of chairs) {
    const b = toCam([s.x - 0.25, 0.6, s.z]); if (b[2] > 0.1) items.push({ d: b[2], back: s });
    if (!s.occ) { const c = toCam([s.x, 0.3, s.z]); if (c[2] > 0.1) items.push({ d: c[2], seat: s }); }
  }
  effectItems(t, fx, items);
  if (tiny.length) drawTinyBatch(tiny);
  items.sort((p, q) => q.d - p.d);
  for (const it of items) {
    if (it.draw) it.draw();
    else if (it.F) { if (it.F.a.onSeat) drawSeat(it.F.a.onSeat); drawFigure(it.F); }
    else if (it.back) drawBack(it.back); else drawSeat(it.seat);
  }
}
// effects as depth-sorted items: dust, smoke, ash on the seat
function effectItems(t, fx, items) {
  for (const a of fx) {
    const d = Math.hypot(a.x - C.x, 0.8 - C.y, a.z - C.z);
    if (d > 14) continue;
    const c = toCam([a.x, 0.8, a.z]); if (c[2] < 0.1) continue;
    if (a.gone) {
      items.push({ d: c[2], draw: () => {
        const Wj = worldJoints(Object.assign({}, a, { pose: SLUMP }));
        if (d < 9) drawDust(Wj, a.crumble, t, a.id * 0.37);
        if (a.smoke < 3 && d < 12) drawSmoke(Wj[6], Wj[7] + 0.16, Wj[8], a.smoke);
      } });
      const c2 = toCam([a.x, 0.3, a.z]);
      items.push({ d: c2[2] - 0.015, draw: () => drawAsh(a.x, 0.44, a.z, ease(seg(t, a.crumble + 0.5, a.crumble + 1.6))) });
      continue;
    }
    if (d < 12) items.push({ d: c[2] - 0.3, draw: () => { const Wj = worldJoints(a); drawSmoke(Wj[6], Wj[7] + 0.14 + (a.cand || 0), Wj[8], a.smoke); } });
  }
}
function renderWorld(t, shot) {
  const cam = Object.assign({}, shot.cam(t));
  for (const [t0, am, d] of [[T_DROP, 0.05, 0.5], [25.05, 0.03, 0.35], [T_BREAK, 0.04, 0.4], [T_BACK, 0.05, 0.45]]) { const s = shake(t, t0, am, d); cam.x += s[0]; cam.y += s[1]; cam.roll = (cam.roll || 0) + s[2] * 10; }
  setCam(cam);
  ctx.fillStyle = '#030305'; ctx.fillRect(-50, -50, W + 100, H + 100);
  drawScreen(t);
  drawFloor(t);
  drawBackWall(t);
  const { figs, fx, chairs } = sceneFigures(t, shot);
  drawPeople(figs, chairs, t, fx);
  // the light floods in when the door opens
  if (t > T_BREAK - 0.05 && t < 35) {
    const k = t < T_BACK ? 0.35 * seg(t, T_BREAK, T_BREAK + 0.15) : 0.35 * (1 - seg(t, T_BACK, 34.6));
    ctx.fillStyle = `rgba(255,244,225,${k})`; ctx.fillRect(0, 0, W, H);
  }
}
function renderFrame(t) {
  const shot = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  ctx.setTransform(1.5, 0, 0, 1.5, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  renderWorld(t, shot);
  if (shot.end) renderEnd(t);
  post(t);
  drawCaption(t);
}
function renderEnd(t) {
  const k = seg(t, 41.6, T_HIT);
  ctx.fillStyle = `rgba(0,0,0,${0.3 + 0.6 * ease(k)})`; ctx.fillRect(0, 0, W, H);
  if (t < T_HIT) return;
  const q = t - T_HIT;
  ctx.fillStyle = '#040405'; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter';
  glow(GLOW_F, W / 2, H / 2 - 250, 70, 0.9); glow(GLOW_FW, W / 2, H / 2 - 252, 26, 0.9);
  glow(GLOW_F, W / 2, H / 2, 600, 0.12 * Math.exp(-q * 3) + 0.05);
  ctx.globalCompositeOperation = 'source-over';
  // a small flame above the words
  drawFlame([W / 2, H / 2 - 215], 0, -1, 520, 1, { t, fs: 0.4 }, 0);
  const s = 1 + 0.35 * Math.exp(-q * 14);
  ctx.save(); ctx.translate(W / 2, H / 2 + 40); ctx.scale(s, s);
  ctx.font = '112px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff'; ctx.shadowColor = 'rgba(255,200,140,0.55)'; ctx.shadowBlur = 30;
  ctx.fillText('STOP WATCHING.', 0, -66); ctx.fillStyle = '#ffd9a0'; ctx.fillText('START LIVING.', 0, 66);
  ctx.shadowBlur = 0; ctx.restore();
  if (q < 0.1) { ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - q / 0.1)})`; ctx.fillRect(0, 0, W, H); }
}
function post(t) {
  const cuts = [0.69, 1.30, 1.91, 2.52, 3.13, 3.74, 4.35, 4.96, 5.57, 8.31, 10.4, 21.7, T_DROP, 23.0, 24.48, T_RUN, 27.55, 29.99, 31.2, T_BREAK, T_BACK, 36.0];
  for (const tc of cuts) { const k = (t - tc) / 0.12; if (k >= 0 && k < 1) { ctx.fillStyle = `rgba(255,236,210,${(tc === T_DROP || tc === T_BACK ? 0.5 : tc < 6 ? 0.12 : 0.16) * (1 - k)})`; ctx.fillRect(0, 0, W, H); } }
  const g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.28, W / 2, H * 0.5, H * 0.78);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.045; ctx.globalCompositeOperation = 'overlay';
  const ox = (hash(Math.floor(t * 30)) * 256) | 0, oy = (hash(Math.floor(t * 30) + 7) * 256) | 0;
  for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) ctx.drawImage(GRAIN, x, y);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
