// scene.js — "PRESSURE": weights rain on everyone, all turn to coal and break. One man holds on and becomes a diamond.
'use strict';
ITEM = 'none';
const BT0 = 0.69, BEAT = 0.3048, Bt = n => BT0 + BEAT * n;      // intro kick grid
const H0 = 11.02, HB = 0.6096, Hb = n => H0 + HB * n;          // quiet heartbeat grid
const G0 = 22.67, BAR = 0.6096, Gt = n => G0 + BAR * n;         // post-drop grid
const T_DROP = 22.38, T_BREAK = 31.82, T_BACK = 32.36, T_TXT = 41.6, T_HIT = 42.13, T_END = 42.8;
const SP = 2.4, NI = 10, HX = -1.9, HZ = -0.5, BASEY = 0.22, VW = 1.0, T_WALK = 35.4, T_PUNCH = 28.0;
const COAL = [30, 30, 35], COALO = [104, 106, 118], ICE = [204, 240, 255], ICEO = [24, 98, 148];
const AMBER = [255, 182, 108], COLD = [150, 175, 255], ICEL = [170, 236, 255];
let GLOW_AMB = null, GLOW_ICE = null, GLOW_ORG = null, GLOW_BLUE = null;

// ---------------------------------------------------------------- helpers
const seg = (t, a, b) => clamp((t - a) / (b - a));
const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const pulse = (t, t0, a = 0.05, d = 0.25) => t < t0 ? 0 : t < t0 + a ? easeOut((t - t0) / a) : 1 - ease(clamp((t - t0 - a) / d));
function lookK(t, t0, t1, p0, p1, q0, q1, f0, f1, e = ease) { const k = e(seg(t, t0, t1)); const p = L3(p0, p1, k), q = L3(q0, q1, k); return look(p[0], p[1], p[2], q[0], q[1], q[2], lerp(f0, f1, k)); }
function burst(seed, n, t0, t, life, fn) {
  const d = t - t0; if (d < 0 || d > life) return;
  for (let i = 0; i < n; i++) fn(i, hash(seed + i * 7.1), hash(seed + i * 3.3), hash(seed + i * 5.9), d, d / life);
}
function BB(x, y, z, rot, fn, a = 1) {
  const p = proj(x, y, z); if (!p) return;
  const s = C.f / p[2];
  ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(rot * DEG); ctx.scale(s, s); ctx.globalAlpha = a; fn(s); ctx.restore();
}
function txt(s, x, y, size, col, font = 'Anton') { ctx.save(); ctx.scale(0.01, 0.01); ctx.font = `${size * 100}px ${font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, x * 100, y * 100); ctx.restore(); }
function star(x, y, r, a, col = '255,255,255') {
  if (a <= 0.01 || r < 0.5) return;
  ctx.fillStyle = `rgba(${col},${a})`;
  ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.12, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.12, y); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x, y + r * 0.12); ctx.lineTo(x + r, y); ctx.lineTo(x, y - r * 0.12); ctx.closePath(); ctx.fill();
  ctx.globalCompositeOperation = 'lighter'; glow(GLOW_ICE, x, y, r * 0.9, a * 0.8); ctx.globalCompositeOperation = 'source-over';
}
function drawShards(seed, n, p0, t0, t, opt = {}) {
  const sp = opt.speed || 3, cols = opt.cols || ['#ffffff'], size = opt.size || 0.06, g = opt.g === undefined ? 7 : opt.g;
  burst(seed, n, t0, t, opt.life || 1.2, (i, a, b, c, d, k) => {
    const th = a * Math.PI * 2, ph = (b - 0.35) * 1.8, v = sp * (0.35 + 0.65 * c);
    const x = p0[0] + Math.cos(th) * Math.cos(ph) * v * d, y = p0[1] + Math.sin(ph) * v * d + (opt.up || 1.2) * d - 0.5 * g * d * d, z = p0[2] + Math.sin(th) * Math.cos(ph) * v * d * 0.7;
    const p = proj(x, Math.max(y, 0.02), z); if (!p) return;
    const s = C.f / p[2] * size * (0.6 + 0.8 * hash(seed + i));
    if (s < 0.4) return;
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(d * 9 * (a - 0.5) + i); ctx.globalAlpha = 1 - k * k;
    ctx.fillStyle = cols[i % cols.length];
    if (opt.shape === 'dust') { ctx.beginPath(); ctx.arc(0, 0, s, 0, 7); ctx.fill(); }
    else { ctx.beginPath(); ctx.moveTo(-s, -s * 0.6); ctx.lineTo(s, -s * 0.2); ctx.lineTo(-s * 0.2, s); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  });
}
function drawFlash(p0, t0, t, size = 1, col = null, dur = 0.42) {
  const k = seg(t, t0, t0 + dur); if (k <= 0 || k >= 1) return;
  const p = proj(p0[0], p0[1], p0[2]); if (!p) return;
  const s = C.f / p[2] * size;
  ctx.save(); ctx.translate(p[0], p[1]); ctx.globalCompositeOperation = 'lighter';
  glow(GLOW_W, 0, 0, s * (0.5 + k * 0.8), 1 - k); glow(col || GLOW_ICE, 0, 0, s * (0.9 + k * 1.4), 0.8 * (1 - k));
  ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2 + 0.3, r0 = s * (0.12 + k * 0.35), r1 = s * (0.4 + k * 0.7) * (i % 2 ? 0.6 : 1);
    ctx.lineWidth = Math.max(1.2, s * 0.03) * (1 - k * 0.6);
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke();
  }
  ctx.restore();
}
function drawRing(p0, t0, t, r1 = 1.6, col = '200,240,255', dur = 0.55) {
  const k = seg(t, t0, t0 + dur); if (k <= 0 || k >= 1) return;
  const p = proj(p0[0], p0[1], p0[2]); if (!p) return;
  const s = C.f / p[2];
  ctx.strokeStyle = `rgba(${col},${0.85 * (1 - k)})`; ctx.lineWidth = Math.max(1, s * 0.05 * (1 - k));
  ctx.beginPath(); ctx.arc(p[0], p[1], s * r1 * easeOut(k), 0, 7); ctx.stroke();
}
function drawDust(p0, t0, t, size = 0.6, col = [120, 118, 112], n = 12, life = 0.8) {
  burst(91 + Math.floor(t0 * 13) + Math.floor(p0[0] * 7), n, t0, t, life, (i, a, b, c, d, k) => {
    const th = (a - 0.5) * Math.PI * 1.2 + (i % 2 ? 0 : Math.PI), r = size * easeOut(k) * (0.6 + 0.7 * b);
    const p = proj(p0[0] + Math.cos(th) * r, p0[1] + 0.15 * k + c * 0.2 * k, p0[2] + Math.sin(th) * r * 0.5 - 0.2); if (!p) return;
    const s = C.f / p[2] * size * (0.18 + 0.25 * c) * (0.6 + k);
    ctx.fillStyle = rgba(col, 0.42 * (1 - k)); ctx.beginPath(); ctx.arc(p[0], p[1], s, 0, 7); ctx.fill();
  });
}

// ---------------------------------------------------------------- boxes
let LIT = null, LITK = 0;
function box(x0, x1, y0, y1, z0, z1, col, edge = 0) {
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2;
  const fk = fogK(Math.hypot(cx - C.x, cy - C.y, cz - C.z));
  const base = LIT ? mix(col, LIT, LITK) : col;
  const sh = k => rgb(mix([Math.min(255, base[0] * k), Math.min(255, base[1] * k), Math.min(255, base[2] * k)], FOG.col, fk));
  if (C.z < z0) fillPoly([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], sh(1));
  if (C.z > z1) fillPoly([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], sh(0.6));
  if (C.x < x0) fillPoly([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], sh(0.7));
  if (C.x > x1) fillPoly([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], sh(0.7));
  if (C.y > y1) fillPoly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], sh(1.35));
  if (C.y < y0) fillPoly([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], sh(0.42));
  if (edge && C.z < z0) line3([x0, y1, z0], [x1, y1, z0], rgba(mix(mix(base, [255, 255, 255], 0.5), FOG.col, fk), 0.8), 1.2);
  return fk;
}

// ---------------------------------------------------------------- poses
const HOLD_UP = P({ lsa: 172, rsa: 172, lea: 8, rea: 8, lab: 14, rab: 14, lt: 4, rt: -4, lk: 8, rk: 8, lean: 0, neck: -4 });
const SQUAT_H = P({ lsa: 166, rsa: 166, lea: 34, rea: 34, lab: 22, rab: 22, lt: 62, rt: 58, lk: 104, rk: 98, lean: 22, neck: 4 });
const KNEEL_H = P({ lsa: 150, rsa: 150, lea: 70, rea: 70, lab: 26, rab: 26, lt: 80, lk: 88, rt: -6, rk: 100, lean: 20, neck: 16 });
const CRUSH_H = P({ lsa: 128, rsa: 128, lea: 104, rea: 104, lab: 30, rab: 30, lt: 6, rt: 6, lk: 100, rk: 100, lean: 34, neck: 38 });
const COLLAPSE = P({ lt: 40, rt: 40, lk: 130, rk: 130, lean: 74, neck: 18, lsa: 72, rsa: 72, lea: 22, rea: 22, lab: 12, rab: 12 });
const PROUD = P({ lsa: 8, rsa: 8, lea: 18, rea: 18, lab: 12, rab: 12, lt: 4, rt: -4, lk: 4, rk: 4, lean: -3, neck: -8 });
const POWER_UP = P({ lsa: 176, rsa: 176, lea: 4, rea: 4, lab: 12, rab: 12, lt: 5, rt: -5, lk: 3, rk: 3, lean: -10, neck: -24 });
const GRAB = P({ lean: 50, neck: 8, lsa: 62, rsa: 62, lea: 14, rea: 14, lab: -8, rab: -8, lt: 46, lk: 62, rt: -8, rk: 28 });
const TOUCH = P({ lt: 78, lk: 92, rt: -6, rk: 102, lean: 26, neck: 22, rsa: 64, rea: 12, rab: -6, lsa: 14, lea: 48, lab: 10 });
const GPUNCH = P({ lt: 80, lk: 92, rt: -8, rk: 104, lean: 46, neck: 4, rsa: 2, rea: 0, rab: -4, lsa: -30, lea: 40, lab: 20 });
const WINDUP = P({ lt: 40, lk: 52, rt: -10, rk: 40, lean: 14, neck: -12, rsa: 168, rea: 34, rab: 10, lsa: 24, lea: 40, lab: 20 });
const FISTUP = P({ lsa: 8, lea: 20, lab: 12, rsa: 174, rea: 6, rab: 8, lt: 4, rt: -4, lk: 4, rk: 4, lean: -4, neck: -14 });
function holdPose(s) {
  s = clamp(s, 0, 3.5);
  if (s <= 1) return blend(HOLD_UP, SQUAT_H, ease(s));
  if (s <= 2) return blend(SQUAT_H, KNEEL_H, ease(s - 1));
  if (s <= 3) return blend(KNEEL_H, CRUSH_H, ease(s - 2));
  const o = Object.assign({}, CRUSH_H), e = s - 3; o.lean += e * 28; o.neck += e * 26; o.lea += e * 18; o.rea += e * 18; return o;
}
function worldJ(a) {
  const lift = solveLocal(a.pose), h = a.h * DEG, fx = Math.cos(h), fz = Math.sin(h), lx = -Math.sin(h), lz = Math.cos(h), s = a.scale || 1;
  const J = new Float64Array(JN * 3), by = (a.y || 0) + lift * s;
  for (let i = 0; i < JN; i++) { const f = LJ[i * 3] * s, u = LJ[i * 3 + 1] * s, l = LJ[i * 3 + 2] * s; J[i * 3] = a.x + fx * f + lx * l; J[i * 3 + 1] = by + u; J[i * 3 + 2] = a.z + fz * f + lz * l; }
  return J;
}
const jp = (J, i) => [J[i * 3], J[i * 3 + 1], J[i * 3 + 2]];

// ---------------------------------------------------------------- stations
const HERO_W = ['STRESS', 'BILLS', 'FAILURE', 'DOUBT', 'CRITICS', 'DEADLINES', 'NO SLEEP', 'ALONE'];
const WORDS = ['RENT', 'DEBT', 'EXAMS', 'TAXES', 'FEAR', 'DRAMA', 'LOANS', 'HATERS', 'NO MONEY', 'BOSS', 'JOB', 'EGO', 'SICK', 'EX'];
const CT_A = { '-2': 3.74, '-1': 4.96, '-4': 6.18, '1': 7.40, '3': 8.61, '2': 9.83 };
const ORDER_B = [-3, -5, 4, -6, -7, 5, -8, -9, 6, -10, 7, 8, 9, 10];
const ST = [];
for (let i = -NI; i <= NI; i++) {
  const st = { i, x: i * SP, hero: i === 0, seed: hash(i * 7.3 + 1), W: [], te: T_BACK + 0.05 * Math.abs(i * SP - HX) / SP };
  if (i === 0) {
    HERO_W.forEach((w, k) => st.W.push({ label: w, t: Bt(4 * k), fall: k === 0 ? 0.95 : 0.34, drop: k === 0 ? 1.5 : 5, hw: 0.55 + 0.07 * hash(k * 3.1), h: 0.24, hd: 0.42, col: k % 2 ? [58, 60, 70] : [70, 62, 60], band: 1 }));
  } else {
    st.ct = CT_A[i] !== undefined ? CT_A[i] : Hb(ORDER_B.indexOf(i));
    st.ft = i === -1 ? 26.94 : T_PUNCH + Math.abs(i * SP - HX) * 0.13;
    const nW = 3 + Math.floor(hash(i * 1.7) * 3);
    for (let k = 0; k < nW; k++) {
      const tl = k === 0 ? -5 : Bt(1 + 4 * (k - 1) + (Math.abs(i) % 3));
      if (k > 0 && (tl > st.ct - 0.35 || tl > 10.2)) break;
      st.W.push({ label: WORDS[(Math.abs(i) * 3 + k) % WORDS.length], t: tl, fall: 0.34, drop: 5, hw: 0.48 + 0.1 * hash(i * 9 + k), h: 0.22, hd: 0.4, col: mix([50, 52, 60], [74, 58, 50], hash(i * 5 + k * 2)) });
    }
  }
  ST.push(st);
}
const stOf = i => ST[i + NI];

// ---------------------------------------------------------------- hero
const heroSink = t => 0.15 + 0.85 * ease(seg(t, 0.69, 10.3)) + ease(seg(t, 10.3, 14.6)) + ease(seg(t, 14.6, 19.6)) + 0.35 * ease(seg(t, 19.6, 22.3));
const heroDip = t => { let d = 0; for (const w of stOf(0).W) d = Math.max(d, pulse(t, w.t, 0.05, 0.32)); return d; };
const heartK = t => { let m = 0; for (let n = 0; n < 15; n++) m = Math.max(m, pulse(t, Hb(n), 0.04, 0.35)); return t > 10.3 && t < 20 ? m : 0; };
function heroCrack(t) { return Math.max(0.35 * heartK(t) * ease(seg(t, 10.3, 14)), 0.95 * ease(seg(t, 19.6, 22.3))); }
function heroAt(t) {
  const o = { x: 0, y: BASEY, z: 0, h: -90, id: 1, seed: 3.3, noShadow: true };
  if (t < T_DROP) {
    const k = ease(seg(t, 2.6, 18.5)) * 0.94;
    o.pose = holdPose(heroSink(t) + 0.38 * heroDip(t));
    if (t > 19.6) { const sh = 1.5 * ease(seg(t, 19.6, 22.3)); o.pose.lean += noise1(t * 30) * sh; o.pose.lab += noise1(t * 27 + 4) * sh * 2; }
    o.col = mix(WHITE, COAL, k); o.outc = mix([34, 34, 40], COALO, k); o.white = 1 - k; o.glow = 0.7;
    o.crack = heroCrack(t);
    return o;
  }
  o.col = ICE; o.outc = ICEO; o.diamond = 1; o.white = 0;
  let pose = blend(holdPose(3.35), POWER_UP, ease(seg(t, T_DROP, T_DROP + 0.14)));
  pose = blend(pose, PROUD, ease(seg(t, Gt(1) - 0.1, Gt(1) + 0.25)));
  if (t > 23.89) {
    o.h = -90 - 90 * ease(seg(t, 23.89, 24.15));                     // turn to -x
    if (t > 24.15) {
      const k = seg(t, 24.15, 25.0), ke = ease(k);
      o.x = lerp(0, HX, ke); o.z = lerp(0, HZ, ke); o.y = lerp(BASEY, 0, ease(seg(t, 24.15, 24.5)));
      o.h = -180 + 24 * Math.sin(Math.PI * k);
      pose = blend(PROUD, walkPose(k * 2.2, 0, 28, -2), Math.sin(Math.PI * k));
    }
  }
  if (t > 25.0) {
    o.x = HX; o.z = HZ; o.y = 0; o.h = -180;
    pose = blend(PROUD, GRAB, ease(seg(t, 25.0, 25.11)));
    if (t > 25.6) pose = blend(GRAB, POWER_UP, ease(seg(t, 25.6, 25.8)));
    if (t > 26.05) pose = blend(POWER_UP, TOUCH, ease(seg(t, 26.05, 26.33)));
    if (t > 26.94) pose = blend(TOUCH, PROUD, ease(seg(t, 26.94, 27.35)));
    if (t > 27.35) o.h = -180 + 90 * ease(seg(t, 27.35, 27.6));
    if (t > 27.55) pose = blend(PROUD, WINDUP, ease(seg(t, 27.55, 27.85)));
    if (t > 27.85) pose = blend(WINDUP, GPUNCH, ease(seg(t, 27.85, T_PUNCH)));
    if (t > 28.35) pose = blend(GPUNCH, PROUD, ease(seg(t, 28.35, 28.85)));
    if (t > 29.6) pose = blend(PROUD, FISTUP, ease(seg(t, 29.6, 29.85)) * (1 - ease(seg(t, 31.3, 31.7))));
  }
  if (t > T_WALK) {
    const d = t - T_WALK;
    o.h = -90; o.z = HZ - VW * d;
    pose = blend(PROUD, walkPose(d * 1.75, 0, 26, -4), ease(seg(t, T_WALK, T_WALK + 0.3)));
  }
  o.pose = pose;
  return o;
}

// ---------------------------------------------------------------- other people
function otherAt(st, t) {
  const o = { x: st.x, y: BASEY, z: 0, h: -90, id: 100 + st.i, seed: st.seed * 10, noShadow: true, scale: 0.94 + 0.12 * st.seed };
  const coalK = ease(seg(t, 0.5, 15)) * 0.96;
  const s = Math.min(2.75, 0.15 + (Math.max(0, t) / st.ct) * 2.35 + 0.25 * hash(st.i * 3.1));
  let dip = 0; for (const w of st.W) dip = Math.max(dip, pulse(t, w.t, 0.05, 0.3));
  const ck = easeIn(seg(t, st.ct, st.ct + 0.28));
  o.pose = blend(holdPose(s + 0.35 * dip), COLLAPSE, ck);
  if (t < st.ct + 0.28 && t > st.ct - 1.2) { o.pose.lean += noise1(t * 26 + st.i) * 4 * seg(t, st.ct - 1.2, st.ct); }
  const off = clamp(1 - stLight(st, t));
  o.col = mix(mix(BODY, COAL, coalK), [6, 6, 8], 0.4 * off * (t < st.ft ? 1 : 0)); o.outc = mix(OUTL, COALO, coalK);
  o.crack = 0; o.collapse = ck;
  if (t > st.ft - 0.6) o.crack = ease(seg(t, st.ft - (st.i === -1 ? 0.61 : 0.3), st.ft));
  if (t >= st.ft) {
    o.col = ICE; o.outc = ICEO; o.diamond = 1; o.crack = 0;
    const r = ease(seg(t, st.ft, st.ft + 0.45));
    o.pose = blend(COLLAPSE, PROUD, r);
    if (st.i !== -1 && t > 29.6 && hash(st.i * 4.4) > 0.5) o.pose = blend(o.pose, FISTUP, ease(seg(t, 29.6 + 0.4 * hash(st.i), 30 + 0.4 * hash(st.i))) * (1 - ease(seg(t, 31.3, 31.7))));
  }
  if (t > T_WALK) {
    const dx = st.x - HX, ts = T_WALK + 0.1 + Math.abs(dx) * 0.03, d = Math.max(0, t - ts), kf = ease(seg(t, ts, ts + 1.6));
    o.x = lerp(st.x, HX + Math.sign(dx) * Math.max(0.8, Math.abs(dx) * 0.36), kf);
    o.z = -VW * d + (0.2 + 0.7 * Math.abs(dx)) * kf;
    o.y = lerp(BASEY, 0, ease(seg(t, ts, ts + 0.35)));
    o.pose = blend(o.pose, walkPose(d * 1.75 + st.seed, 0, 26, -4), ease(seg(t, ts, ts + 0.3)));
  }
  return o;
}
function stLight(st, t) {
  if (st.hero) return t < T_DROP ? 1 - 0.25 * ease(seg(t, 10.3, 14)) : 1.4 * ease(seg(t, T_DROP, T_DROP + 0.15));
  let L = 1;
  if (t > st.ct) { const d = t - st.ct; L = d < 0.4 ? (Math.sin(d * 80 + st.i) > 0 ? 0.9 : 0.15) * (1 - d / 0.4) : 0; }
  if (t > st.ft) L = 1.4 * ease(seg(t, st.ft, st.ft + 0.18));
  return L;
}
function stLightCol(st, t) {
  if (st.hero) return t < T_DROP ? mix(AMBER, COLD, ease(seg(t, 10.3, 13))) : ICEL;
  return t > st.ft ? ICEL : AMBER;
}

// ---------------------------------------------------------------- slab + weights
function slabRest(J, collapse) {
  const hl = jp(J, 11), hr = jp(J, 14), pe = jp(J, 0), ne = jp(J, 1);
  const hand = [(hl[0] + hr[0]) / 2, Math.max(hl[1], hr[1]) + 0.02, (hl[2] + hr[2]) / 2];
  const back = [(pe[0] + ne[0]) / 2, Math.max(pe[1], ne[1]) + 0.09, (pe[2] + ne[2]) / 2];
  return L3(hand, back, collapse);
}
function flyPos(p, seed, d, strong) {
  const v = [(hash(seed) - 0.5) * (strong ? 6 : 3), (strong ? 7 : 5) + 3 * hash(seed + 1), (strong ? 1.5 : 2.5) + 2.5 * hash(seed + 2)];
  return [p[0] + v[0] * d, p[1] + v[1] * d - 4.9 * d * d, p[2] + v[2] * d];
}
function drawWeight(w, x, y, z, t, fk0) {
  const fk = box(x - w.hw, x + w.hw, y, y + w.h, z - w.hd, z + w.hd, w.col, 1);
  if (fk > 0.85) return;
  if (w.band && C.z < z - w.hd) fillPoly([[x - w.hw, y + w.h - 0.05, z - w.hd - 0.001], [x + w.hw, y + w.h - 0.05, z - w.hd - 0.001], [x + w.hw, y + w.h - 0.025, z - w.hd - 0.001], [x - w.hw, y + w.h - 0.025, z - w.hd - 0.001]], rgb(mix([176, 36, 40], FOG.col, fk)));
  const p = proj(x, y + w.h * 0.45, z - w.hd - 0.002); if (!p) return;
  const size = Math.min(w.band ? 0.15 : 0.13, 1.75 * w.hw / (0.5 * w.label.length));
  if (C.f / p[2] * size < 5) return;
  BB(x, y + w.h * 0.45, z - w.hd - 0.002, 0, () => txt(w.label, 0, 0, size, rgb(mix([238, 232, 220], FOG.col, fk))));
}
function drawStack(st, t, base, freeT, strong) {
  // base = slab bottom position; pieces fly when t > freeT
  const pieces = [{ slab: 1, hw: 0.66, h: 0.12, hd: 0.42, col: [104, 108, 120] }];
  for (const w of st.W) pieces.push(w);
  let yy = base[1];
  pieces.forEach((w, k) => {
    let x = base[0], y = yy, z = base[2];
    yy += w.h;
    if (!w.slab) {
      if (t < w.t - w.fall) return;
      if (t < w.t) { const q = seg(t, w.t - w.fall, w.t); y += (1 - (w.fall > 0.5 ? Math.pow(q, 1.5) : easeIn(q))) * w.drop; }
    }
    if (t > freeT) { const p = flyPos([x, y, z], st.i * 13 + k * 3.7, t - freeT, strong); x = p[0]; y = p[1]; z = p[2]; if (y > 30) return; }
    if (w.slab) box(x - w.hw, x + w.hw, y, y + w.h, z - w.hd, z + w.hd, w.col, 1);
    else drawWeight(w, x, y, z, t);
  });
  return yy;
}

// ---------------------------------------------------------------- station hardware
function drawCone(x, z, L, col, t) {
  if (L <= 0.01) return;
  const rx = C.r0, rz = C.r2, n = Math.hypot(rx, rz) || 1, ux = rx / n, uz = rz / n;
  const tl = proj(x - ux * 0.1, 4.62, z - uz * 0.1), tr = proj(x + ux * 0.1, 4.62, z + uz * 0.1), br = proj(x + ux * 1.15, 0.02, z + uz * 1.15), bl = proj(x - ux * 1.15, 0.02, z - uz * 1.15);
  const fk = fogK(Math.hypot(x - C.x, 2 - C.y, z - C.z)), a = L * (1 - fk * 0.7);
  ctx.globalCompositeOperation = 'lighter';
  if (tl && tr && br && bl) {
    const g = ctx.createLinearGradient(0, tl[1], 0, bl[1]);
    g.addColorStop(0, rgba(col, 0.2 * a)); g.addColorStop(1, rgba(col, 0.05 * a));
    ctx.beginPath(); ctx.moveTo(tl[0], tl[1]); ctx.lineTo(tr[0], tr[1]); ctx.lineTo(br[0], br[1]); ctx.lineTo(bl[0], bl[1]); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  }
  // floor pool
  const pts = []; for (let k = 0; k < 18; k++) { const an = k / 18 * Math.PI * 2; pts.push([x + Math.cos(an) * 1.35, 0.004, z + Math.sin(an) * 0.95]); }
  const c = proj(x, 0.004, z), s = clipPoly(pts);
  if (c && s.length > 2) {
    const r = Math.max(...s.map(q => Math.hypot(q[0] - c[0], q[1] - c[1])));
    const g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], r);
    g.addColorStop(0, rgba(col, 0.38 * a)); g.addColorStop(1, rgba(col, 0));
    pathPoly(s); ctx.fillStyle = g; ctx.fill();
  }
  const lp = proj(x, 4.6, z); if (lp) glow(GLOW_W, lp[0], lp[1], C.f / lp[2] * 0.35, 0.8 * a);
  ctx.globalCompositeOperation = 'source-over';
}
function drawColumn(x, st, t) {
  if (t > st.te) return;
  box(x - 0.08, x + 0.08, BASEY, 4.7, -0.08, 0.08, [58, 62, 72], 0);
  box(x - 0.12, x + 0.12, 4.62, 4.8, -0.13, 0.13, [40, 42, 50], 0);
}
function drawBase(st) {
  const x = st.x, fk = box(x - 0.82, x + 0.82, 0, BASEY, -0.62, 0.62, [44, 46, 54], 1);
  if (fk > 0.7 || C.z > -0.62) return;
  for (let k = 0; k < 9; k++) {
    const x0 = x - 0.78 + k * 0.18;
    fillPoly([[x0, 0.04, -0.621], [x0 + 0.08, 0.04, -0.621], [x0 + 0.14, 0.18, -0.621], [x0 + 0.06, 0.18, -0.621]], rgb(mix([210, 170, 40], FOG.col, fk)));
  }
}
function drawBeacon(st, t) {
  if (t > T_DROP || (!st.hero && t > st.ct + 0.4) || t > st.te) return;
  const p = proj(st.x - 0.85, 4.92, 0); if (!p) return;
  const fk = fogK(Math.hypot(st.x - C.x, 4.9 - C.y, C.z)), on = 0.5 + 0.5 * Math.sin(t * 7 + st.i * 1.3);
  ctx.globalCompositeOperation = 'lighter'; glow(GLOW_ORG, p[0], p[1], C.f / p[2] * 0.5, 0.75 * on * (1 - fk)); ctx.globalCompositeOperation = 'source-over';
}
function drawGauge(t) {
  if (t > T_DROP) return;
  const n = stOf(0).W.filter(w => t >= w.t).length;
  const pct = Math.round(n * 37 + 5 * Math.max(0, t - 10.3) + 9 * heroDip(t));
  BB(0.85, 1.62, -0.11, 0, s => {
    ctx.beginPath(); ctx.arc(0, 0, 0.17, 0, 7); ctx.fillStyle = '#1c1d22'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 0.145, 0, 7); ctx.fillStyle = '#efe8d8'; ctx.fill();
    const A0 = 140 * DEG, A1 = 400 * DEG, R = 0.12;
    ctx.beginPath(); ctx.arc(0, 0, R, A0 + (A1 - A0) * 0.72, A1); ctx.strokeStyle = '#d1262e'; ctx.lineWidth = 0.03; ctx.stroke();
    ctx.strokeStyle = '#2a2a2e'; ctx.lineWidth = 0.008;
    for (let k = 0; k <= 10; k++) { const a = A0 + (A1 - A0) * k / 10; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 0.1, Math.sin(a) * 0.1); ctx.lineTo(Math.cos(a) * 0.135, Math.sin(a) * 0.135); ctx.stroke(); }
    const v = Math.min(1, pct / 100) + (pct > 100 ? 0.02 * noise1(t * 40) : 0), a = A0 + (A1 - A0) * v;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 0.12, Math.sin(a) * 0.12); ctx.strokeStyle = '#c4121c'; ctx.lineWidth = 0.014; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 0.02, 0, 7); ctx.fillStyle = '#222'; ctx.fill();
    ctx.fillStyle = '#16171b'; ctx.fillRect(-0.15, 0.2, 0.3, 0.11);
    txt(pct + '%', 0, 0.258, 0.085, pct > 100 ? (Math.sin(t * 20) > 0 ? '#ff3b3b' : '#ff9a9a') : '#9cff9c');
  });
}

// ---------------------------------------------------------------- figure extras: cracks, diamond sparkle
function figExtras(F) {
  const a = F.a, S = F.SJ, sc = F.scale, lw = Math.max(0.8, SK.limb * sc);
  if (a.crack > 0.01) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(190,245,255,${Math.min(1, a.crack * 1.2)})`; ctx.lineWidth = Math.max(1, lw * 0.18);
    SEGS.forEach((sg, k) => {
      const ax = S[sg[0] * 3], ay = S[sg[0] * 3 + 1], bx = S[sg[1] * 3], by = S[sg[1] * 3 + 1];
      const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, w = (sg[2] ? Math.max(1, SK.torso * sc) : lw) * 0.38;
      const m = Math.max(2, Math.ceil(5 * a.crack));
      ctx.beginPath();
      for (let j = 0; j <= m; j++) { const u = j / 5, o = (hash(a.seed + k * 9 + j) - 0.5) * 2 * w; const px = ax + dx * u + nx * o, py = ay + dy * u + ny * o; j ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.stroke();
      if (a.crack > 0.5) glow(GLOW_ICE, ax + dx * 0.5, ay + dy * 0.5, w * 3, (a.crack - 0.5) * 0.9);
    });
    // head cracks
    const hx = S[6], hy = S[7], hr = SK.hr * sc;
    for (let j = 0; j < 3; j++) { const an = hash(a.seed + j * 5) * 6.28; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(an) * hr * 0.6, hy + Math.sin(an) * hr * 0.6); ctx.lineTo(hx + Math.cos(an + 0.4) * hr * a.crack, hy + Math.sin(an + 0.4) * hr * a.crack); ctx.stroke(); }
    if (a.crack > 0.3) glow(GLOW_ICE, S[3], S[4] + (S[0 + 1] - S[4]) * 0.4, sc * 0.6 * a.crack, 0.5 * a.crack);
    ctx.restore();
  }
  if (a.diamond) {
    const t = CUR_T;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    glow(GLOW_ICE, S[3], S[4], sc * 1.25, 0.32);
    ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = Math.max(0.8, lw * 0.22);
    ctx.beginPath();
    for (const sg of SEGS) {
      const ax = S[sg[0] * 3], ay = S[sg[0] * 3 + 1], bx = S[sg[1] * 3], by = S[sg[1] * 3 + 1];
      const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, o = (sg[2] ? Math.max(1, SK.torso * sc) : lw) * 0.22;
      ctx.moveTo(ax - dy / L * o, ay + dx / L * o); ctx.lineTo(bx - dy / L * o, by + dx / L * o);
    }
    ctx.stroke();
    ctx.restore();
    const hx = S[6], hy = S[7], hr = SK.hr * sc;
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(hx - hr * 0.35, hy - hr * 0.35, hr * 0.28, hr * 0.16, -0.7, 0, 7); ctx.fill();
    for (const j of [2, 11, 14, 1, 5, 8, 10, 13]) {
      const f = Math.pow(Math.max(0, Math.sin(t * 6.5 + hash(a.seed + j) * 30)), 10);
      if (f > 0.02) star(S[j * 3] + (hash(a.seed + j * 2) - 0.5) * lw * 2, S[j * 3 + 1] + (hash(a.seed + j * 3) - 0.5) * lw * 2, sc * 0.2 * f, f);
    }
  }
}
function tinyExtras(list) {
  ctx.globalCompositeOperation = 'lighter';
  for (const F of list) if (F.a.diamond) glow(GLOW_ICE, F.SJ[3], F.SJ[4], F.scale * 1.4, 0.4);
  ctx.globalCompositeOperation = 'source-over';
}

// ---------------------------------------------------------------- world backdrop
function drawWorld(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#040406'); g.addColorStop(0.55, '#0a0b0f'); g.addColorStop(1, '#050507');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // back wall pipes + lamps
  const ZW = 9.5, x0 = Math.floor((C.x - 30) / 1.6), x1 = Math.ceil((C.x + 30) / 1.6);
  for (let k = x0; k <= x1; k++) {
    const x = k * 1.6, fk = fogK(Math.hypot(x - C.x, 3 - C.y, ZW - C.z));
    if (fk > 0.95) continue;
    const a = proj(x, 0, ZW), b = proj(x, 9, ZW); if (!a || !b) continue;
    const w = Math.max(1, C.f / a[2] * (k % 3 === 0 ? 0.22 : 0.09));
    ctx.strokeStyle = rgb(mix([30, 32, 38], FOG.col, fk)); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    if (k % 3 === 0 && t < T_BACK) { const l = proj(x + 0.8, 3.6, ZW - 0.05); if (l) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_ORG, l[0], l[1], C.f / l[2] * 0.25, 0.5 * (1 - fk) * (0.6 + 0.4 * Math.sin(t * 3 + k))); ctx.globalCompositeOperation = 'source-over'; } }
  }
  // floor
  const fl = fillPoly([[C.x - 80, 0, -40], [C.x + 80, 0, -40], [C.x + 80, 0, 60], [C.x - 80, 0, 60]], '#121317');
  ctx.strokeStyle = 'rgba(70,74,86,0.18)'; ctx.lineWidth = 1;
  for (let k = Math.floor((C.x - 24) / 1.2); k <= Math.ceil((C.x + 24) / 1.2); k++) line3([k * 1.2, 0, Math.max(-12, C.z + 0.5)], [k * 1.2, 0, 9], 'rgba(70,74,86,0.16)', 1);
  for (let k = -10; k <= 8; k++) { const z = k * 1.2; if (z < C.z + 0.5) continue; line3([C.x - 24, 0, z], [C.x + 24, 0, z], 'rgba(70,74,86,0.16)', 1); }
  // post-break light shafts
  if (t > T_BACK) {
    const k = ease(seg(t, T_BACK, T_BACK + 0.6));
    ctx.globalCompositeOperation = 'lighter';
    for (let j = -6; j <= 6; j++) {
      const x = HX + j * 1.9 + Math.sin(t * 0.4 + j) * 0.2, top = proj(x, 14, 4 + (j % 2) * 2), bot = proj(x + 1.2, 0, 1 + (j % 3));
      if (!top || !bot) continue;
      const w0 = C.f / top[2] * 0.5, w1 = C.f / bot[2] * 1.4;
      const gg = ctx.createLinearGradient(0, top[1], 0, bot[1]); gg.addColorStop(0, `rgba(200,240,255,${0.16 * k})`); gg.addColorStop(1, 'rgba(200,240,255,0)');
      ctx.beginPath(); ctx.moveTo(top[0] - w0, top[1]); ctx.lineTo(top[0] + w0, top[1]); ctx.lineTo(bot[0] + w1, bot[1]); ctx.lineTo(bot[0] - w1, bot[1]); ctx.closePath(); ctx.fillStyle = gg; ctx.fill();
    }
    const c = proj(HX, 5, 14); if (c) glow(GLOW_ICE, c[0], c[1], C.f / c[2] * 9, 0.4 * k);
    ctx.globalCompositeOperation = 'source-over';
  }
}
function drawWave(t) {
  if (t < T_PUNCH || t > 31.8) return;
  const d = t - T_PUNCH, fr = d / 0.13, fade = 1 - seg(t, 31.2, 31.8);
  ctx.globalCompositeOperation = 'lighter';
  for (const dir of [-1, 1]) {
    const xf = HX + dir * fr;
    for (let k = 0; k < 10; k++) {
      const xa = xf - dir * k * 0.45, xb = xf - dir * (k + 1) * 0.45; if ((xa - HX) * dir < 0) break;
      const a = (1 - k / 10) * 0.55 * fade;
      fillPoly([[xa, 0.006, -0.95], [xb, 0.006, -0.95], [xb, 0.006, 0.7], [xa, 0.006, 0.7]], `rgba(160,235,255,${a})`);
    }
    const p = proj(xf, 0.1, -0.1); if (p) glow(GLOW_ICE, p[0], p[1], C.f / p[2] * 1.6, 0.9 * fade);
  }
  const p0 = proj(HX, 0.05, HZ); if (p0) glow(GLOW_ICE, p0[0], p0[1], C.f / p0[2] * 2.2 * (1 - seg(t, T_PUNCH, T_PUNCH + 0.8)), 0.9);
  ctx.globalCompositeOperation = 'source-over';
}

// ---------------------------------------------------------------- effects
function drawFX(t, hero) {
  const h0 = stOf(0);
  // hero slams
  for (const w of h0.W) {
    if (t < w.t || t > w.t + 1.3) continue;
    const p = [0, 2.1 - 0.3 * ease(seg(w.t, 0.69, 10.3)) - 0.25 * ease(seg(w.t, 10.3, 14)), -0.3];
    drawDust([p[0] - 0.6, p[1], p[2]], w.t, t, 0.55, [130, 126, 118], 10);
    drawDust([p[0] + 0.6, p[1], p[2]], w.t + 0.001, t, 0.55, [130, 126, 118], 10);
    drawShards(17 + w.t * 10, 12, [0, p[1] + 0.3, -0.45], w.t, t, { cols: ['#ffcf6a', '#ff9a3a', '#fff1c0'], speed: 3.2, size: 0.03, life: 0.6 });
    drawDust([0, 0.25, -0.5], w.t + 0.002, t, 0.8, [90, 88, 84], 12, 1.0);
  }
  for (const st of ST) {
    if (st.hero) continue;
    for (const w of st.W) if (w.t > 0 && t > w.t && t < w.t + 0.8) drawDust([st.x, 2.0, -0.3], w.t, t, 0.4, [120, 116, 110], 6, 0.6);
    // collapse impact
    if (t > st.ct + 0.26 && t < st.ct + 1.4) {
      drawDust([st.x, 0.3, -0.4], st.ct + 0.26, t, 1.1, [96, 94, 90], 16, 1.1);
      drawShards(st.i * 31 + 7, 14, [st.x, 0.5, -0.5], st.ct + 0.26, t, { cols: ['#1c1c20', '#2b2b31', '#3a3a42'], speed: 2.4, size: 0.05, life: 0.9 });
    }
    // freed: burst
    if (t > st.ft && t < st.ft + 1.4) {
      const p = [st.x, 0.75, -0.3];
      drawFlash(p, st.ft, t, 1.3, GLOW_ICE, 0.5); drawRing(p, st.ft, t, 1.4);
      drawShards(st.i * 17 + 3, 22, p, st.ft, t, { cols: ['#141418', '#26262c', '#cdf3ff', '#ffffff'], speed: 3.4, size: 0.05, life: 1.1 });
    }
    // presses explode
    if (t > st.te && t < st.te + 1.4) for (const cx of [st.x - 0.85, st.x + 0.85]) drawShards(st.i * 7 + cx * 3, 10, [cx, 2.8, 0], st.te, t, { cols: ['#3a3e48', '#565b68', '#cfefff'], speed: 4, size: 0.12, life: 1.3, up: 2 });
  }
  // hero drop burst
  if (t > T_DROP && t < T_DROP + 2) {
    const p = [0, 1.0, -0.2];
    drawFlash(p, T_DROP, t, 3.2, GLOW_ICE, 0.7); drawRing(p, T_DROP, t, 3.2, '220,248,255', 0.7); drawRing(p, T_DROP + 0.1, t, 2.2, '255,255,255', 0.6);
    drawShards(5, 60, p, T_DROP, t, { cols: ['#121216', '#222228', '#34343c', '#d9f6ff', '#ffffff'], speed: 5.5, size: 0.07, life: 1.6 });
    drawShards(9, 30, [0, 3, 0], T_DROP, t, { cols: ['#3c3f48', '#55505a', '#7a7480'], speed: 6, size: 0.14, life: 1.8, up: 3 });
  }
  // gauge explodes at the drop
  drawShards(77, 16, [0.85, 1.62, -0.15], T_DROP, t, { cols: ['#efe8d8', '#1c1d22', '#d1262e'], speed: 3, size: 0.04, life: 1 });
  // neighbor slab lift + touch light
  if (t > 26.33 && t < 26.94) {
    const k = seg(t, 26.33, 26.94), a = jp(HJ, 14);
    ctx.globalCompositeOperation = 'lighter'; const p = proj(a[0], a[1], a[2]); if (p) glow(GLOW_ICE, p[0], p[1], C.f / p[2] * (0.5 + 0.8 * k), 0.9); ctx.globalCompositeOperation = 'source-over';
  }
  drawFlash([HX, 0.1, HZ - 0.2], T_PUNCH, t, 2.2, GLOW_ICE, 0.5); drawRing([HX, 0.05, HZ], T_PUNCH, t, 3.5, '200,245,255', 0.7);
  drawShards(201, 20, [HX - 0.2, 0.05, HZ], T_PUNCH, t, { cols: ['#cdf3ff', '#ffffff', '#3a3e48'], speed: 3, size: 0.04, life: 0.9 });
  // floating glitter after the drop
  if (t > T_DROP + 0.3 && t < T_TXT) {
    const n = t > T_BACK ? 60 : 26;
    for (let i = 0; i < n; i++) {
      const ph = hash(i * 3.7), x = C.x + (hash(i * 1.3) - 0.5) * 14, z = C.z + 2 + hash(i * 2.9) * 12, y = ((hash(i * 5.1) * 6 + (t - T_DROP) * 0.3 * (0.5 + ph)) % 6);
      const p = proj(x, y, z); if (!p) continue;
      const f = Math.pow(Math.max(0, Math.sin(t * 3 + ph * 40)), 6);
      star(p[0], p[1], C.f / p[2] * 0.06 * (0.6 + f), 0.25 + 0.7 * f);
    }
  }
}

// ---------------------------------------------------------------- camera
function camAt(t) {
  if (t < 3.13) return lookK(t, 0, 3.13, [0.95, 1.0, -4.5], [0.75, 1.1, -3.7], [-0.1, 2.25, 0], [-0.1, 2.45, 0], 54, 52);
  if (t < 6.79) return lookK(t, 3.13, 6.79, [3.4, 2.2, -5.0], [4.2, 2.7, -6.4], [-2.3, 1.6, 1.0], [-2.9, 1.5, 1.0], 48, 48);
  if (t < 10.3) return lookK(t, 6.79, 10.3, [-3.5, 2.4, -5.2], [-4.3, 2.9, -6.4], [2.3, 1.6, 1.0], [2.9, 1.5, 1.0], 48, 48);
  if (t < 15.29) return lookK(t, 10.3, 15.29, [6.0, 6.8, -8.0], [3.6, 4.0, -5.5], [-3.0, 0.8, 1.2], [-1.2, 1.1, 0.6], 50, 48);
  if (t < 19.54) return lookK(t, 15.29, 19.54, [-3.6, 1.35, -3.1], [-3.0, 1.3, -2.6], [0.15, 1.45, 0], [0.15, 1.5, 0], 46, 44);
  if (t < T_DROP) return lookK(t, 19.54, T_DROP, [1.5, 0.55, -4.9], [1.2, 0.5, -4.2], [0, 2.35, 0], [0, 2.6, 0], 56, 55);
  if (t < 23.89) return lookK(t, T_DROP, 23.89, [1.2, 0.5, -4.2], [1.3, 1.3, -4.5], [0, 2.7, 0], [-0.2, 1.4, 0], 56, 50, easeOut);
  if (t < 25.0) { const hx = lerp(0, HX, ease(seg(t, 24.15, 25.0))), k = ease(seg(t, 23.89, 24.4)); return look(lerp(1.3, hx + 1.3, k), lerp(1.3, 1.2, k), lerp(-4.5, -4.2, k), lerp(-0.2, hx - 0.5, k), lerp(1.4, 1.05, k), -0.2, lerp(50, 48, k)); }
  if (t < T_PUNCH - 0.3) return lookK(t, 25.0, 27.7, [HX + 0.7, 1.2, -4.2], [HX + 0.5, 1.1, -3.7], [HX - 0.4, 1.0, -0.25], [HX - 0.35, 0.95, -0.25], 48, 46);
  if (t < 29.9) return lookK(t, T_PUNCH - 0.3, 29.9, [HX + 2.4, 0.75, -3.9], [HX + 2.9, 1.0, -4.6], [HX - 1.2, 0.7, 0.4], [HX - 2.2, 0.8, 0.6], 52, 52);
  if (t < T_BREAK) return lookK(t, 29.9, T_BREAK, [HX + 4.0, 3.5, -7.5], [HX + 5.5, 7.0, -10.0], [HX - 4, 0.7, 1.5], [HX - 6.5, 0.4, 2.0], 50, 50);
  if (t < T_BACK) { const k = seg(t, T_BREAK, T_BACK); return look(HX + 1.1, 1.35, HZ - 2.9 + 0.15 * k, HX - 0.25, 1.3, HZ + 0.2, 40); }
  if (t < T_WALK) return lookK(t, T_BACK, T_WALK, [HX + 3.4, 4.6, -9.2], [HX + 0.6, 1.5, -7.0], [HX - 3.2, 1.0, 1.2], [HX, 1.3, 1.0], 50, 50);
  const k = t - T_WALK, cz = HZ - 6.5 - 0.96 * k, e = ease(seg(t, 37.6, 41.6)), cy = 1.5 + 2.4 * e;
  return look(HX, cy, cz, HX, 1.3 - 0.4 * e, cz + 7, 50 + 2 * e);
}
const HITS = [];
for (let k = 0; k < 8; k++) HITS.push([Bt(4 * k), k === 0 ? 0.12 : 0.07]);
HITS.push([T_DROP, 0.22], [25.9, 0.05], [26.94, 0.06], [T_PUNCH, 0.14], [T_BACK, 0.12]);
for (const st of ST) if (!st.hero) HITS.push([st.ct + 0.26, 0.025]);
function shake(t) {
  let s = 0;
  for (const [h, a] of HITS) { const k = t - h; if (k > 0 && k < 0.45) s = Math.max(s, Math.pow(1 - k / 0.45, 2) * a); }
  return [noise1(t * 41) * s, noise1(t * 37 + 5) * s, noise1(t * 33 + 2) * s];
}

// ---------------------------------------------------------------- captions
const CAPS = [
  ['HOW MUCH PRESSURE', 0.0, 3.0, 1035, 66], ['CAN YOU TAKE?', 0.69, 3.0, 1112, 78],
  ['MOST PEOPLE BREAK.', 3.43, 5.5, 1080, 70],
  ['ONE BY ONE...', 10.42, 12.9, 1035, 64], ['THEY GAVE UP.', 10.9, 12.9, 1112, 78],
  ['THE PRESSURE TURNED HIM', 13.44, 16.4, 1040, 52], ['INTO COAL...', 13.9, 16.4, 1105, 72],
  ['BUT HE NEVER LET GO.', 17.1, 19.5, 1080, 64],
  ['AND PRESSURE...', 20.1, 22.38, 1080, 60],
  ['MAKES DIAMONDS.', T_DROP, 25.0, 1080, 84, 1],
  ['LIGHT IS', 28.16, 30.95, 1035, 70, 1], ['CONTAGIOUS.', 28.47, 30.95, 1112, 80, 1],
  ["DON'T BREAK.", 36.6, 41.4, 1035, 74], ['BECOME A DIAMOND.', 37.2, 41.4, 1112, 70, 1]
];
function drawCaptions(t) {
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  for (const [s, t0, t1, y, sz, ice] of CAPS) {
    if (t < t0 || t > t1) continue;
    const q = t - t0, k = 1 + 0.32 * Math.exp(-q * 16), a = clamp(q / 0.06) * (1 - seg(t, t1 - 0.12, t1));
    ctx.save(); ctx.translate(W / 2, y); ctx.scale(k, k); ctx.globalAlpha = a;
    ctx.font = `${sz}px Anton`; ctx.lineWidth = 11; ctx.strokeStyle = '#050506'; ctx.strokeText(s, 0, 0);
    if (ice) { ctx.shadowColor = 'rgba(120,220,255,0.95)'; ctx.shadowBlur = 26; }
    ctx.fillStyle = ice ? '#e9fbff' : '#ffffff'; ctx.fillText(s, 0, 0);
    ctx.restore();
  }
  ctx.restore();
}
function gem(x, y, r, a) {
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a;
  const g = ctx.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#f4fdff'); g.addColorStop(0.5, '#8fe3ff'); g.addColorStop(1, '#2b8fc8');
  ctx.beginPath(); ctx.moveTo(-r * 0.55, -r * 0.55); ctx.lineTo(r * 0.55, -r * 0.55); ctx.lineTo(r, -r * 0.15); ctx.lineTo(0, r); ctx.lineTo(-r, -r * 0.15); ctx.closePath();
  ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = Math.max(1.5, r * 0.04); ctx.strokeStyle = '#eafaff'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-r, -r * 0.15); ctx.lineTo(r, -r * 0.15); ctx.moveTo(-r * 0.55, -r * 0.55); ctx.lineTo(-r * 0.25, -r * 0.15); ctx.lineTo(0, -r * 0.55); ctx.lineTo(r * 0.25, -r * 0.15); ctx.lineTo(r * 0.55, -r * 0.55);
  ctx.moveTo(-r * 0.25, -r * 0.15); ctx.lineTo(0, r); ctx.lineTo(r * 0.25, -r * 0.15); ctx.stroke();
  ctx.restore();
}
function endCard(t) {
  if (t < T_TXT) return;
  const k = ease(seg(t, T_TXT, T_TXT + 0.12));
  ctx.fillStyle = `rgba(0,0,0,${k})`; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const q = t - T_TXT, s1 = 1 + 0.3 * Math.exp(-q * 16);
  ctx.save(); ctx.translate(W / 2, 600); ctx.scale(s1, s1); ctx.font = '118px Anton'; ctx.fillStyle = '#5a5c66'; ctx.fillText('PRESSURE', 0, 0);
  ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-150, -40); ctx.lineTo(-70, 5); ctx.lineTo(-95, 30); ctx.lineTo(10, 60); ctx.moveTo(90, -55); ctx.lineTo(60, -5); ctx.lineTo(120, 30); ctx.stroke();
  ctx.restore();
  if (t > T_HIT) {
    const q2 = t - T_HIT, s2 = 1 + 0.35 * Math.exp(-q2 * 15);
    gem(W / 2, 400, 70 * s2, clamp(q2 / 0.06));
    ctx.save(); ctx.translate(W / 2, 735); ctx.scale(s2, s2); ctx.font = '96px Anton'; ctx.shadowColor = 'rgba(120,220,255,1)'; ctx.shadowBlur = 34; ctx.fillStyle = '#ecfcff'; ctx.fillText('MAKES DIAMONDS.', 0, 0); ctx.restore();
    for (let i = 0; i < 9; i++) { const f = Math.pow(Math.max(0, Math.sin(q2 * 9 + i * 2.1)), 4); star(W / 2 + (hash(i * 3.1) - 0.5) * 560, 330 + hash(i * 7.7) * 480, 26 * f, f); }
  }
  ctx.restore();
}

// ---------------------------------------------------------------- frame
let CUR_T = 0, HJ = null;
function renderFrame(t) {
  const tc = t;
  if (t >= T_BREAK && t < T_BACK) t = T_BREAK - 0.001;
  CUR_T = tc;
  ctx.setTransform(1.5, 0, 0, 1.5, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  FOG.col = [7, 8, 11]; FOG.dens = 0.05;
  const cam = camAt(tc), sh = shake(t);
  cam.x += sh[0]; cam.y += sh[1]; cam.roll = (cam.roll || 0) + sh[2] * 8;
  setCam(cam);
  drawWorld(t);
  drawWave(t);
  if (t > T_DROP) {            // the diamond lights the floor around him
    const hh = heroAt(t), p = proj(hh.x, 0.01, hh.z), a = ease(seg(t, T_DROP, T_DROP + 0.3));
    if (p) { ctx.globalCompositeOperation = 'lighter'; const r = C.f / p[2] * 1.6; const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); g.addColorStop(0, `rgba(150,225,255,${0.4 * a})`); g.addColorStop(1, 'rgba(150,225,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(p[0], p[1], r, r * 0.45, 0, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
  }
  // people + slabs
  const hero = heroAt(t); HJ = worldJ(hero);
  const items = [];
  for (const st of ST) {
    const fig = st.hero ? null : otherAt(st, t);
    items.push({ st, fig, d: Math.hypot(st.x - C.x, 1.5 - C.y, -C.z) });
  }
  const heroSeparate = t > 23.89;
  if (heroSeparate) items.push({ heroOnly: true, d: Math.hypot(hero.x - C.x, 1.2 - C.y, hero.z - C.z) });
  items.sort((p, q) => q.d - p.d);
  for (const it of items) {
    if (it.heroOnly) { drawFigures([hero], null); continue; }
    const st = it.st, nearLeft = C.x < st.x;
    const far = nearLeft ? st.x + 0.85 : st.x - 0.85, near = nearLeft ? st.x - 0.85 : st.x + 0.85;
    if (fogK(it.d) > 0.97) continue;
    LIT = stLightCol(st, t); LITK = 0.18 * Math.min(1, stLight(st, t));
    drawColumn(far, st, t);
    drawBase(st);
    drawCone(st.x, 0, stLight(st, t), stLightCol(st, t), t);
    let J, fig;
    if (st.hero) {
      if (!heroSeparate) { fig = hero; J = HJ; }
    } else { fig = it.fig; J = worldJ(fig); }
    if (fig) drawFigures([fig], null);
    // slab & weights
    if (st.hero) {
      const hd = heroDropBase();
      const top = drawStack(st, t, t < T_DROP ? slabRest(HJ, 0) : hd.base, T_DROP, true);
      drawGiant(t, t < T_DROP ? top : hd.top);
    } else {
      const rest = slabRest(J, fig.collapse);
      let base = t < st.ft ? rest : stRest(st), free = st.ft;
      if (st.i === -1) {          // the hero lifts this one off by hand
        free = 1e9;
        if (t > 25.11) base = L3(stRest(st), handsOf(HJ), ease(seg(t, 25.11, 25.3)));
        if (t > 25.95) { const h0 = handsOf(worldJ(heroAt(25.95))), d = t - 25.95; base = [h0[0] - 1.5 * d, h0[1] + 8 * d - 4.9 * d * d, h0[2] + 5 * d]; }
        if (t > 26.9) base = null;
      }
      if (base) drawStack(st, t, base, free, false);
    }
    LIT = null;
    drawColumn(near, st, t);
    drawBeacon(st, t);
    if (st.hero) drawGauge(t);
  }
  drawFX(t, hero);
  // vignette
  const vg = ctx.createRadialGradient(W / 2, H * 0.48, 220, W / 2, H * 0.5, 820);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${tc >= T_BREAK && tc < T_BACK ? 0.92 : 0.62})`);
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  if (tc >= T_BREAK && tc < T_BACK) { const p = proj(HX, 1.35, HZ - 0.15); if (p) star(p[0], p[1], 110 * pulse(tc, T_BREAK + 0.06, 0.06, 0.42), 1); }
  // drop flash
  const fl = pulse(t, T_DROP, 0.03, 0.35); if (fl > 0) { ctx.fillStyle = `rgba(225,248,255,${0.75 * fl})`; ctx.fillRect(0, 0, W, H); }
  const fl2 = pulse(t, T_BACK, 0.03, 0.3); if (fl2 > 0) { ctx.fillStyle = `rgba(225,248,255,${0.5 * fl2})`; ctx.fillRect(0, 0, W, H); }
  // bottom band for captions
  const bg = ctx.createLinearGradient(0, H * 0.7, 0, H); bg.addColorStop(0, 'rgba(0,0,0,0)'); bg.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = bg; ctx.fillRect(0, H * 0.7, W, H * 0.3);
  drawCaptions(tc);
  endCard(tc);
  post(tc);
}
let HDROP = null;
function heroDropBase() {
  if (!HDROP) { const b = slabRest(worldJ(heroAt(T_DROP - 0.002)), 0); let top = b[1] + 0.12; for (const w of stOf(0).W) top += w.h; HDROP = { base: b, top }; }
  return HDROP;
}
function stRest(st) { if (!st.restC) { const f = otherAt(st, Math.min(st.ft, 25.1) - 0.01); st.restC = slabRest(worldJ(f), f.collapse); } return st.restC; }
function handsOf(J) { const hl = jp(J, 11), hr = jp(J, 14); return [(hl[0] + hr[0]) / 2, Math.max(hl[1], hr[1]) + 0.02, (hl[2] + hr[2]) / 2]; }
function drawGiant(t, top) {
  // the final weight "GIVE UP" lowers during the silence and lands on the drop
  if (t < 19.5) return;
  const hw = 0.95, hh = 0.62, hd = 0.62;
  let x = 0, y = top + 3.2 * (1 - ease(seg(t, 19.5, T_DROP))), z = 0;
  if (t > T_DROP) { const d = t - T_DROP; x += 1.2 * d; y = top + 9 * d - 4.9 * d * d; z += 2 * d; if (y > 30) return; }
  box(x - hw, x + hw, y, y + hh, z - hd, z + hd, [34, 30, 33], 1);
  const p = proj(x, y + hh / 2, z - hd - 0.002); if (!p) return;
  BB(x, y + hh / 2, z - hd - 0.002, 0, () => { ctx.save(); ctx.shadowColor = 'rgba(255,40,40,0.9)'; ctx.shadowBlur = 18; txt('GIVE UP', 0, 0, 0.36, '#ff4a4a'); ctx.restore(); });
}
function post(t) {
  ctx.globalAlpha = 0.05; ctx.globalCompositeOperation = 'overlay';
  const ox = (hash(Math.floor(t * 30)) * 256) | 0, oy = (hash(Math.floor(t * 30) + 7) * 256) | 0;
  for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) ctx.drawImage(GRAIN, x, y);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const f = seg(t, 42.5, T_END); if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
}
function initScene() {
  GLOW_AMB = makeGlow(AMBER, 128, 0); GLOW_ICE = makeGlow([150, 230, 255], 128, 0.05); GLOW_ORG = makeGlow([255, 130, 30], 128, 0.08); GLOW_BLUE = makeGlow(COLD, 128, 0);
}
