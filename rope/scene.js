// scene.js — "LET GO": a tug-of-war over a chasm against everything that pulls you down; the rope was never tied to you
'use strict';
const BEAT0 = 0.69, BEAT = 0.3048, BAR = 0.6096;
const T_DROP = 22.38, T_BREAK = 31.82, T_BACK = 32.36, T_HIT = 42.13, T_CH = 25.72;
const TREL = 22.40;
const G = n => 22.67 + n * BAR;
const KB = n => BEAT0 + n * BEAT;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
function lookK(t, t0, t1, p0, p1, q0, q1, f0, f1, e = ease) { const k = e(seg(t, t0, t1)); const p = L3(p0, p1, k), q = L3(q0, q1, k); return look(p[0], p[1], p[2], q[0], q[1], q[2], lerp(f0, f1, k)); }
function shake(t, t0, amp, dur = 0.45) {
  const k = t - t0; if (k < 0 || k > dur) return [0, 0, 0];
  const e = Math.pow(1 - k / dur, 2) * amp;
  return [noise1(t * 40) * e, noise1(t * 43 + 9) * e, noise1(t * 37 + 3) * e * 3];
}
function keys(K, t) {
  if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const u = (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); const k = K[i][2] === 'o' ? easeOut3(u) : ease(u); return lerp(K[i - 1][1], K[i][1], k); }
  return K[K.length - 1][1];
}
function jointsOf(a) {
  const lift = solveLocal(a.pose), h = a.h * DEG, fx = Math.cos(h), fz = Math.sin(h), lx = -Math.sin(h), lz = Math.cos(h), s = a.scale || 1;
  const out = new Float64Array(JN * 3), by = (a.y || 0) + lift * s;
  for (let i = 0; i < JN; i++) { const f = LJ[i * 3] * s, u = LJ[i * 3 + 1] * s, l = LJ[i * 3 + 2] * s; out[i * 3] = a.x + fx * f + lx * l; out[i * 3 + 1] = by + u; out[i * 3 + 2] = a.z + fz * f + lz * l; }
  return out;
}
function reach(a, side, target, w = 1) {
  if (w <= 0) return;
  const K = side === 'l' ? ['lsa', 'lab', 'lea'] : ['rsa', 'rab', 'rea'], hj = side === 'l' ? 11 : 14;
  let best = null, bd = 1e9;
  const test = (sa, ab, ea) => {
    const p = Object.assign({}, a.pose); p[K[0]] = sa; p[K[1]] = ab; p[K[2]] = ea;
    const j = jointsOf(Object.assign({}, a, { pose: p }));
    const d = (j[hj * 3] - target[0]) ** 2 + (j[hj * 3 + 1] - target[1]) ** 2 + (j[hj * 3 + 2] - target[2]) ** 2 + (ea > 120 ? 0.01 : 0);
    if (d < bd) { bd = d; best = [sa, ab, ea]; }
  };
  for (let sa = -20; sa <= 160; sa += 20) for (let ab = -40; ab <= 60; ab += 20) for (let ea = 0; ea <= 120; ea += 20) test(sa, ab, ea);
  const [s0, a0, e0] = best;
  for (let sa = s0 - 15; sa <= s0 + 15; sa += 5) for (let ab = a0 - 15; ab <= a0 + 15; ab += 5) for (let ea = Math.max(0, e0 - 15); ea <= e0 + 15; ea += 5) test(sa, ab, ea);
  const q = Object.assign({}, a.pose); q[K[0]] = lerp(q[K[0]], best[0], w); q[K[1]] = lerp(q[K[1]], best[1], w); q[K[2]] = lerp(q[K[2]], best[2], w);
  a.pose = q;
}

// ---------------------------------------------------------------- poses (facing +x)
const PULL = P({ lean: -26, neck: 8, lt: 34, lk: 4, rt: -16, rk: 40, lsa: 74, lea: 8, rsa: 62, rea: 16, lab: -11, rab: -12 });
const HEAVE = P({ lean: -38, neck: 12, lt: 40, lk: 6, rt: -6, rk: 50, lsa: 56, lea: 56, rsa: 48, rea: 64, lab: -12, rab: -14 });
const STUMBLE = P({ lean: 4, neck: -8, lt: 30, lk: 26, rt: -24, rk: 14, lsa: 92, lea: 2, rsa: 86, rea: 6, lab: -11, rab: -12 });
const PRONE2 = P({ lean: 0, neck: -22, lt: 4, lk: 8, rt: -4, rk: 16, lsa: 172, lea: 6, rsa: 166, rea: 10, lab: -6, rab: -6, rot: 86, ground: 0 });
const KNEELP = P({ lean: -18, neck: 6, lt: 6, lk: 98, rt: -4, rk: 92, lsa: 70, lea: 12, rsa: 60, rea: 18, lab: -11, rab: -12 });
const LIEB = P({ lean: 0, neck: 6, lt: 40, lk: 70, rt: 22, rk: 40, lsa: 150, lea: 14, rsa: 126, rea: 24, lab: 34, rab: 30, rot: -90, ground: 0 });
const SITB = P({ lean: -20, neck: 0, lt: 90, lk: 8, rt: 86, rk: 18, lsa: -35, lea: -5, rsa: -38, rea: -4, lab: 14, rab: 14 });
const STAND1 = P({ lean: 4, neck: 0, lsa: 4, rsa: 4, lea: 10, rea: 10, lab: 8, rab: 8, lt: 4, rt: -4, lk: 4, rk: 4 });
function climbUp(ph) {
  const a = Math.sin(ph * 2 * Math.PI);
  return P({ lean: 12, neck: -24, lt: 50 + 25 * a, lk: 80 + 20 * a, rt: 50 - 25 * a, rk: 80 - 20 * a, lsa: 160 + 14 * a, lea: 10, rsa: 160 - 14 * a, rea: 10, lab: 12, rab: 12, ground: 0 });
}
function flail(u, seed) {
  const w = u * 11 + seed * 5;
  return P({ lean: -10, neck: 24, lt: 40 + 30 * Math.sin(w), lk: 50 + 25 * Math.sin(w * 1.3), rt: 20 + 30 * Math.sin(w + 2), rk: 60, lsa: 150 + 26 * Math.sin(w * 0.9), lea: 30, rsa: 130 + 30 * Math.sin(w + 1), rea: 40, lab: 40, rab: 40, ground: 0 });
}

// ---------------------------------------------------------------- the tug: how far the rope has moved (+ = you are winning)
const DK = [[0, 0.16], [0.62, -0.03, 'o'], [0.69, -0.03], [1.0, 0.14, 'o'], [1.6, 0.30], [2.25, 0.40], [2.52, 0.40],
  [2.6, 0.32, 'o'], [2.9, 0.25, 'o'], [3.2, 0.18, 'o'], [3.5, 0.12, 'o'], [3.8, 0.07, 'o'], [4.1, 0.03, 'o'], [4.35, 0.03],
  [4.5, -0.12, 'o'], [5.0, -0.08], [5.57, -0.08], [5.95, 0.10, 'o'], [6.25, 0.22, 'o'], [6.55, 0.3], [7.0, 0.28],
  [7.45, 0.14, 'o'], [7.75, 0.03, 'o'], [8.05, -0.07, 'o'], [8.31, -0.08]];
const D = t => keys(DK, t);
const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const dD = t => (D(t + 0.04) - D(t - 0.04)) / 0.08;
let HAND0 = 0.17;

// ---------------------------------------------------------------- you
function heroAt(t) {
  const a = { id: 1, x: 0.55, y: 0, z: 0, h: 180, white: 1, label: 'YOU', lab0: 0.3, t, hold: 1, glow: 0.7 };
  let pose;
  if (t < 8.31) {
    a.x = 0.55 + D(t);
    const v = dD(t);
    pose = blend(PULL, HEAVE, sm(v / 0.55));
    pose = blend(pose, STUMBLE, sm(-v / 0.55) * 0.85);
    pose.lean += 1.6 * noise1(t * 11);
    if (t > 7.5 && t < 8.31) pose = blend(pose, P(Object.assign({}, pose, { lt: 52, lk: 2 })), Math.sin(Math.PI * seg(t, 7.5, 8.1)) * 0.8);
  } else if (t < 10.6) {
    const k = easeIn(seg(t, 8.31, 8.72));
    a.x = lerp(0.47, 0.8, k) - 0.06 * ease(seg(t, 8.72, 9.3));
    pose = blend(STUMBLE, PRONE2, k); a.y = 0.08 * k;
  } else if (t < TREL) {
    const k = ease(seg(t, 10.6, 12.1));
    a.x = lerp(0.74, 0.98, k);
    pose = blend(PRONE2, KNEELP, k); a.y = 0.08 * (1 - k);
    pose.lean += 1.4 * noise1(t * 9) * k;
    if (t > 20.6) pose = blend(pose, P(Object.assign({}, KNEELP, { neck: 34 })), ease(seg(t, 20.6, 21.3)) * (1 - ease(seg(t, 21.7, 22.2))));
    if (t > 21.8) pose = blend(pose, P(Object.assign({}, KNEELP, { lsa: 58, lea: 34, rsa: 50, rea: 40, neck: 10 })), ease(seg(t, 21.8, 22.36)));
  } else {
    a.hold = 0;
    const loose = P(Object.assign({}, KNEELP, { lsa: 58, lea: 34, rsa: 50, rea: 40, neck: 10 }));
    if (t < 23.89) {
      const k = easeOut(seg(t, TREL, TREL + 0.55));
      const fling = P(Object.assign({}, LIEB, { lsa: 120, rsa: 110, lab: 60, rab: 60 }));
      pose = blend(loose, fling, k); pose = blend(pose, LIEB, ease(seg(t, TREL + 0.5, 23.6)));
      a.x = lerp(0.98, 1.5, k); a.y = 0.08 * k;
    } else if (t < 24.4) {
      const k = ease(seg(t, 23.89, 24.3)); pose = blend(LIEB, P(Object.assign({}, SITB, { ground: 0 })), k); a.x = 1.5; a.y = 0.08;
    } else if (t < 25.1) {
      const k = ease(seg(t, 24.4, 25.05)); pose = blend(P(Object.assign({}, SITB, { ground: 0 })), STAND1, k); a.x = lerp(1.5, 1.25, k); a.y = 0.08 * (1 - k);
    } else if (t < 30.3) {
      pose = blend(STAND1, P(Object.assign({}, STAND1, { neck: -6, lean: 1 })), 0.5 + 0.5 * Math.sin(t * 2)); a.x = 1.25;
      a.h = lerp(180, 360, ease(seg(t, 29.99, 30.6)));
    } else {
      const w = Math.max(0, t - 30.3);
      a.h = 360; a.x = 1.25 + 1.15 * w - 0.3 * (1 - Math.exp(-w * 3)) * 0;
      pose = blend(STAND1, walkPose(w * 0.95, 0, 24, 0), ease(seg(t, 30.3, 30.7)));
      pose.neck = -4;
    }
  }
  a.pose = pose;
  return a;
}
function handsOf(a) { const j = jointsOf(a); return [[j[33], j[34], j[35]], [j[42], j[43], j[44]]]; }
function heroHandMid(t) { const hd = handsOf(heroAt(t)); return L3(hd[0], hd[1], 0.5); }

// ---------------------------------------------------------------- the dark line
const NAMES = ['OVERTHINKING', 'THE PAST', 'REGRET', 'FEAR', 'THEIR OPINIONS', 'WHAT IF'];
const JOIN = [{ name: 'ANXIETY', z: 0.5, x: -9.2, tc: 6.35 }, { name: 'EXCUSES', z: -0.5, x: -9.75, tc: 6.62 }];
let DT_REL = null;
const dtRel = () => DT_REL === null ? (DT_REL = teamOffset(TREL - 0.001, heroAt(TREL - 0.001))) : DT_REL;
function teamOffset(t, hero) {
  if (t >= TREL) return dtRel();
  const hd = handsOf(hero); const fx = Math.min(hd[0][0], hd[1][0]);
  return clamp(fx - HAND0, -0.55, 0.42);
}
function darkBase(id, label, lab0) { return { id, white: 0, shade: 1, eyes: 1, aura: 0.9, label, lab0, small: 0, hold: 1 }; }
// a member falling backward off the ridge after the rope goes slack
function fallOff(a, t, tr, x0, seed) {
  const u = t - tr; if (u <= 0) return false;
  const s = 1.6 * u + 3.4 * u * u, rr = ridgeR(a.z), dx = x0 - rr;
  let x = x0 - s, y, rot, pose;
  const ue = (-1.6 + Math.sqrt(1.6 * 1.6 + 4 * 3.4 * dx)) / (2 * 3.4);
  if (u < ue) { y = 0.12 * ease(u / 0.25); rot = -Math.min(95, 300 * u); }
  else { const v = u - ue; x = rr - (1.6 + 6.8 * ue) * v * 0.6; y = 0.12 - 1.0 * v - 4.9 * v * v; rot = -95 - 230 * v; }
  pose = blend(a.pose, flail(u, seed), ease(u / 0.3)); pose.rot = rot; pose.ground = lerp(a.pose.ground ?? 1, 0, ease(u / 0.15));
  a.pose = pose; a.x = x; a.y = y; a.hold = 0;
  a.alpha = clamp(1 + y / 13); a.eyeA = clamp(1 + y / 22); a.rim = clamp(1 + y / 10);
  return true;
}
function teamAt(t, hero) {
  const Dt = teamOffset(t, hero), out = [];
  const v = t < TREL ? dD(t) : 0;
  for (let i = 0; i < 6; i++) {
    const a = Object.assign(darkBase(100 + i, NAMES[i], KB(6 + i)), { x: -8.95 - 0.58 * i + Dt, y: 0, z: 0, h: 0, t });
    let pose = blend(PULL, HEAVE, sm(-v / 0.55) * 0.9);
    pose = blend(pose, STUMBLE, sm(v / 0.55) * 0.7);
    pose = Object.assign({}, pose); pose.lean += 2 * noise1(t * 8 + i * 3.1) - 4; pose.neck = 2 + 3 * noise1(t * 3 + i);
    a.pose = pose;
    const x0 = -8.95 - 0.58 * i + dtRel();
    fallOff(a, t, TREL + 0.05, x0, i);
    out.push(a);
  }
  for (let j = 0; j < 2; j++) {
    const J = JOIN[j]; if (t < J.tc) continue;
    const a = Object.assign(darkBase(110 + j, J.name, J.tc + 0.55), { z: J.z, t, joiner: 1 });
    const u = t - J.tc, rf = ridgeF(J.z);
    if (u < 0.75) { a.x = rf + 0.2; a.y = lerp(-2.0, -0.55, ease(u / 0.75)); a.h = 180; a.pose = climbUp(u * 2.2); a.hold = 0; }
    else if (u < 1.25) {
      const k = ease((u - 0.75) / 0.5); a.x = lerp(rf - 0.2, J.x + Dt, k); a.y = 0; a.h = lerp(180, 360, k); a.pose = blend(STAND1, PULL, k); a.hold = 0;
    } else { a.x = J.x + Dt; a.y = 0; a.h = 0; a.pose = Object.assign({}, PULL, { lean: PULL.lean + 2 * noise1(t * 8 + j * 5) - 3 }); a.reachRope = 1; }
    if (t >= TREL) { a.x = J.x + dtRel(); a.h = 0; a.pose = PULL; a.reachRope = 0; fallOff(a, t, TREL + 0.05, a.x, 7 + j); }
    out.push(a);
  }
  return out;
}

// ---------------------------------------------------------------- the others along the canyon
const NB = [];
function initNeighbors() {
  for (let k = -12; k <= 12; k++) {
    if (!k) continue;
    const z = k * SPACING;
    NB.push({ k, z, kneel: Math.abs(k) % 3 === 0, tr: 25.95 + Math.abs(z) / 12 + hash(k * 3.7) * 0.35, ph: hash(k * 1.9) * 10, ws: 1.0 + hash(k * 5.3) * 0.25 });
  }
}
function neighborAt(n, t, out) {
  const d = 0.11 * noise1(t * 0.8 + n.ph) + 0.05;
  const p = { id: 500 + n.k, white: 1, z: n.z, h: 180, t, hold: 1, glow: 0.5 };
  if (t < n.tr) {
    if (n.kneel) { p.x = 0.98; p.pose = Object.assign({}, KNEELP, { lean: KNEELP.lean + 2 * noise1(t * 7 + n.ph) }); }
    else { p.x = 0.55 + d; p.pose = Object.assign({}, PULL, { lean: PULL.lean + 2 * noise1(t * 7 + n.ph) }); }
  } else {
    p.hold = 0;
    const u = t - n.tr, base = n.kneel ? KNEELP : PULL, x0 = n.kneel ? 0.98 : 0.55 + d;
    if (u < 1.1) { const k = easeOut(u / 0.5); p.pose = blend(base, LIEB, k); p.x = x0 + 0.5 * k; p.y = 0.08 * k; }
    else if (u < 1.5) { const k = ease((u - 1.1) / 0.4); p.pose = blend(LIEB, P(Object.assign({}, SITB, { ground: 0 })), k); p.x = x0 + 0.5; p.y = 0.08; }
    else if (u < 2.2) { const k = ease((u - 1.5) / 0.7); p.pose = blend(P(Object.assign({}, SITB, { ground: 0 })), STAND1, k); p.x = x0 + 0.5; p.y = 0.08 * (1 - k); }
    else if (u < 2.7) { p.pose = STAND1; p.x = x0 + 0.5; p.h = lerp(180, 360, ease((u - 2.2) / 0.5)); }
    else { const w = u - 2.7; p.h = 360; p.x = x0 + 0.5 + n.ws * 1.05 * w; p.pose = blend(STAND1, walkPose(w * 0.9 * n.ws + n.ph, 0, 22, 0), ease(w / 0.4)); }
  }
  out.push(p);
  const hd0 = 0.55 + d - 0.38; // matches the hand offset of PULL
  const Dt = clamp(n.kneel ? 0.39 : d, -0.55, 0.42);
  for (let i = 0; i < 4; i++) {
    const a = Object.assign(darkBase(600 + n.k * 10 + i, null, 99), { x: ridgeF(n.z) - 0.95 - 0.6 * i + Dt, y: 0, z: n.z, h: 0, t });
    a.pose = Object.assign({}, PULL, { lean: PULL.lean - 4 + 2 * noise1(t * 8 + i + n.ph) });
    const x0 = ridgeF(n.z) - 0.95 - 0.6 * i + clamp(n.kneel ? 0.39 : 0.11 * noise1(n.tr * 0.8 + n.ph) + 0.05, -0.55, 0.42);
    fallOff(a, t, n.tr + 0.05, x0, n.k + i);
    out.push(a);
  }
  return hd0;
}

// the last one: something from the past claws at the edge behind you
function pastAt(t) {
  if (t < 31.4 || t > 34.5) return null;
  const a = Object.assign(darkBase(900, 'THE PAST', 31.95), { x: edgeX(0.55) - 0.16, z: 0.55, h: 0, t });
  if (t < 32.36) {
    const u = t - 31.4;
    a.y = lerp(-2.7, -0.82, ease(seg(t, 31.4, 31.85))) + 0.12 * ease(seg(t, 31.85, 32.3));
    a.pose = climbUp(u * 1.6);
    if (t > 31.85) a.pose = blend(a.pose, P({ lean: 22, neck: -30, lt: 40, lk: 70, rt: 30, rk: 60, lsa: 150, lea: 30, rsa: 120, rea: 40, lab: 10, rab: 30, ground: 0 }), ease(seg(t, 31.85, 32.25)));
  } else {
    const v = t - 32.36;
    a.y = -0.7 - 0.8 * v - 4.9 * v * v; a.x -= 0.4 * v;
    a.pose = flail(v, 3); a.pose.rot = -40 - 200 * v;
    a.alpha = clamp(1 + a.y / 12); a.eyeA = clamp(1 + a.y / 20);
  }
  return a;
}

// ---------------------------------------------------------------- rope geometry
function sagPts(A, B, sag, n = 8) { const o = []; for (let i = 1; i < n; i++) { const s = i / n; o.push([lerp(A[0], B[0], s), lerp(A[1], B[1], s) - sag * 4 * s * (1 - s), lerp(A[2], B[2], s)]); } return o; }
const sortHands = (hd, dir) => hd.slice().sort((p, q) => dir * (q[0] - p[0]));
// build rope polylines for one pair; returns segments [{p,q,owner?}]
function pairRope(person, team, t, released, tr, out) {
  const segs = [];
  const live = team.filter(m => m.hold);
  if (!released) {
    const ph = sortHands(handsOf(person), 1);   // person faces -x: back hand first (larger x)
    const hx = person.x, pz = person.z;
    const tail = [[hx + 2.35, 0.025, pz + 0.42], [hx + 1.6, 0.025, pz + 0.3], [hx + 0.95, 0.03, pz + 0.12]];
    const pts = tail.concat([ph[0]]);
    for (let i = 0; i < pts.length - 1; i++) segs.push({ p: pts[i], q: pts[i + 1] });
    segs.push({ p: ph[0], q: ph[1], owner: person });
    let last = ph[1];
    const mh = live.filter(m => !m.joiner).map(m => ({ m, hd: sortHands(handsOf(m), -1) })); // members face +x: front hand first (larger x)
    if (mh.length) {
      const across = sagPts(last, mh[0].hd[0], 0.07);
      let pr = last; for (const q of across) { segs.push({ p: pr, q }); pr = q; } segs.push({ p: pr, q: mh[0].hd[0] });
      for (let i = 0; i < mh.length; i++) {
        segs.push({ p: mh[i].hd[0], q: mh[i].hd[1], owner: mh[i].m });
        if (i < mh.length - 1) segs.push({ p: mh[i].hd[1], q: mh[i + 1].hd[0] });
      }
      const L = mh[mh.length - 1], lb = L.hd[1], rr = ridgeR(person.z);
      const t1 = [lb[0] - 0.35, 0.35, pz], t2 = [L.m.x - 0.85, 0.025, pz], t3 = [rr - 0.02, 0.02, pz], t4 = [rr - 0.07, -1.5, pz + 0.05];
      segs.push({ p: lb, q: t1 }, { p: t1, q: t2 }, { p: t2, q: t3 }, { p: t3, q: t4 });
    }
    out.push(...segs);
    return tail[0];
  }
  return null;
}
// after the release: the free end whips across the chasm and goes down with them
function slackRope(person0, team, t, tr, out) {
  const u = t - tr; if (u < 0 || u > 2.4) return;
  const ph = sortHands(handsOf(person0), 1), hx = person0.x, pz = person0.z;
  const base = [[hx + 2.35, 0.025, pz + 0.42], [hx + 1.6, 0.025, pz + 0.3], [hx + 0.95, 0.03, pz + 0.12], ph[0], ph[1]];
  const s = 2.4 * u + 7 * u * u, e = edgeX(pz);
  const pts = base.map((P0, i) => {
    const x = P0[0] - s; let y;
    if (x > e) y = Math.max(0.025, P0[1] - 3 * u);
    else y = Math.min(P0[1], 0.025) - 1.1 * (e - x) - 4.9 * Math.max(0, u - 0.12) ** 2;
    return [x, y, P0[2] * (1 - 0.5 * clamp(u * 2))];
  });
  const f = team.find(m => !m.joiner && m.id % 10 === 0) || team[0];
  const fh = f ? sortHands(handsOf(f), -1)[0] : [pts[4][0] - 6, -3, pz];
  const target = [fh[0], fh[1], fh[2]];
  const all = pts.concat(sagPts(pts[4], target, 0.07 + 3.2 * u, 8), [target]);
  for (let i = 0; i < all.length - 1; i++) out.push({ p: all[i], q: all[i + 1] });
  const mh = team.filter(m => !m.joiner).map(m => sortHands(handsOf(m), -1));
  for (let i = 0; i < mh.length; i++) { out.push({ p: mh[i][0], q: mh[i][1] }); if (i < mh.length - 1) out.push({ p: mh[i][1], q: mh[i + 1][0] }); }
}

// ---------------------------------------------------------------- framing
const HD = t => { const h = heroAt(t); return [h.x, h.y, h.z]; };

// ---------------------------------------------------------------- shots
function finCam(t) { const hx0 = HD(36.62)[0], u = t - 36.62, cx = hx0 - 4.2 + 0.5 * u; return look(cx, 1.75 + 0.22 * u, -0.7, cx + 30, 1.3, 3.4, 46); }
const SHOTS = [
  // hook: what you're pulling against — red eyes in the dark
  { t0: 0, t1: 0.69, cam: t => { const x = -8.95 + D(t); return lookK(t, 0, 0.69, [x + 1.5, 1.42, 0.45], [x + 1.25, 1.43, 0.38], [x, 1.45, 0], [x, 1.45, 0], 38, 34); } },
  // you, straining (low, from the chasm)
  { t0: 0.69, t1: 1.30, cam: t => { const h = HD(t); return lookK(t, 0.69, 1.30, [h[0] - 2.4, 0.25, -1.3], [h[0] - 2.1, 0.3, -1.15], [h[0], 0.95, 0], [h[0], 0.98, 0], 48, 46); } },
  // high behind you — the edge, the abyss, the line of red eyes
  { t0: 1.30, t1: 1.91, cam: t => lookK(t, 1.30, 1.91, [7.0, 6.0, 1.0], [6.1, 5.4, 0.9], [-5, -1, -0.1], [-5, -0.9, -0.1], 40, 38) },
  // from behind them: you, small, across the abyss
  { t0: 1.91, t1: 2.52, cam: t => lookK(t, 1.91, 2.52, [-14.6, 3.1, 0.6], [-14.1, 2.95, 0.55], [-1.0, 0.1, 0], [-1.0, 0.1, 0], 34, 32) },
  // the dark line, one name per beat
  { t0: 2.52, t1: 4.35, cam: t => lookK(t, 2.52, 4.35, [-8.0, 1.1, 4.1], [-11.0, 1.1, 4.1], [-8.9, 1.0, 0], [-11.9, 1.0, 0], 46, 46, e => e) },
  // yanked toward the edge
  { t0: 4.35, t1: 4.96, cam: t => { const h = HD(Math.min(t, 4.6)); return look(h[0] - 0.1, 0.9, 3.6, h[0] - 0.05, 0.62, 0, 50); } },
  // the whole canyon
  { t0: 4.96, t1: 5.57, noLabels: 1, cam: t => lookK(t, 4.96, 5.57, [5.5, 8.0, 14], [5.0, 7.6, 13], [-6, -1.5, 0], [-6, -1.5, 0], 50, 50) },
  // you fight back
  { t0: 5.57, t1: 6.79, cam: t => { const h = HD(t); return look(h[0] - 2.7, 0.55, 1.9, h[0] + 0.1, 1.0, 0, 48); } },
  // more of them climb out of the dark
  { t0: 6.79, t1: 7.55, noLabels: 1, cam: t => lookK(t, 6.79, 7.55, [-4.6, -0.3, 3.4], [-4.9, -0.05, 3.1], [-8.4, -0.5, 0], [-8.5, -0.1, 0], 52, 50) },
  // your feet slide to the edge
  { t0: 7.55, t1: 8.31, cam: t => lookK(t, 7.55, 8.31, [-1.4, -0.55, 1.9], [-1.25, -0.45, 1.7], [0.35, 0.3, 0], [0.35, 0.35, 0], 50, 48) },
  // the big pull: you go down
  { t0: 8.31, t1: 9.23, cam: t => look(1.7, 0.45, 3.4, 0.3, 0.35, 0, 52) },
  // at the edge, over the abyss
  { t0: 9.23, t1: 10.4, cam: t => lookK(t, 9.23, 10.4, [1.9, 3.4, 1.5], [1.7, 3.2, 1.3], [-0.6, -0.6, 0], [-0.6, -0.6, 0], 56, 54) },
  // quiet: back to your knees
  { t0: 10.4, t1: 12.9, cam: t => lookK(t, 10.4, 12.9, [-2.3, 0.5, 2.1], [-2.0, 0.62, 1.7], [0.9, 0.55, 0], [0.95, 0.7, 0], 48, 46) },
  // crane: everyone is pulling
  { t0: 12.9, t1: 14.6, cam: t => lookK(t, 12.9, 14.6, [2.4, 1.5, 2.2], [9, 15, 15], [-2, 0.4, 0], [-4, -1, -5], 48, 54) },
  // exhausted
  { t0: 14.6, t1: 16.1, cam: t => lookK(t, 14.6, 16.1, [-1.5, 0.75, 0.9], [-1.25, 0.75, 0.75], [0.95, 0.85, 0], [0.95, 0.85, 0], 40, 38) },
  // their eyes
  { t0: 16.1, t1: 17.6, noLabels: 1, cam: t => lookK(t, 16.1, 17.6, [-6.4, 1.35, 1.5], [-6.7, 1.35, 1.3], [-9.6, 1.45, -0.1], [-9.6, 1.45, -0.1], 44, 40) },
  // follow the rope back: the end is just lying there
  { t0: 17.6, t1: 20.5, cam: t => t < 18.95 ? lookK(t, 17.6, 18.95, [0.9, 1.7, 3.6], [3.0, 0.95, 1.75], [1.0, 0.55, 0], [3.3, 0.03, 0.42], 44, 42) : lookK(t, 18.95, 20.5, [3.0, 0.95, 1.75], [3.05, 0.75, 1.4], [3.3, 0.03, 0.42], [3.3, 0.03, 0.42], 42, 40, e => e) },
  // you're the one holding it
  { t0: 20.5, t1: T_DROP, cam: t => lookK(t, 20.5, T_DROP, [-1.3, 2.0, 0.7], [-1.1, 1.85, 0.6], [1.9, 0.25, 0.15], [1.9, 0.25, 0.15], 46, 44) },
  // LET GO
  { t0: T_DROP, t1: G(0), cam: t => lookK(t, T_DROP, G(0), [1.35, 0.9, 3.4], [1.4, 0.85, 3.2], [1.35, 0.5, 0], [1.4, 0.45, 0], 50, 52) },
  // they all go over
  { t0: G(0), t1: G(1), noLabels: 1, cam: t => lookK(t, G(0), G(1), [-5.5, 4.6, 11.5], [-6.0, 4.4, 11], [-10.5, -0.6, 0], [-11, -1.2, 0], 48, 48) },
  // into the dark
  { t0: G(1), t1: 23.89, cam: t => lookK(t, G(1), 23.89, [-15.4, -1.4, 2.8], [-15.4, -2.2, 2.8], [-12.4, -0.6, 0], [-12.6, -2.5, 0], 52, 54) },
  // you land, free
  { t0: 23.89, t1: 24.5, cam: t => lookK(t, 23.89, 24.5, [3.0, 1.15, 2.9], [2.9, 1.1, 2.7], [1.7, 0.3, 0], [1.7, 0.35, 0], 46, 46) },
  // the empty ridge
  { t0: 24.5, t1: T_CH, cam: t => lookK(t, 24.5, T_CH, [4.8, 2.2, 0.55], [4.5, 2.15, 0.5], [-9, 0.2, -0.3], [-9, 0.2, -0.3], 40, 38) },
  // the others see it
  { t0: T_CH, t1: 27.55, cam: t => lookK(t, T_CH, 27.55, [4.3, 2.0, -4.5], [4.0, 1.95, -4.55], [-8, 0.2, -5.3], [-8, 0.0, -5.3], 44, 44) },
  { t0: 27.55, t1: 28.77, cam: t => lookK(t, 27.55, 28.77, [-3.5, 5.5, 4], [-3.6, 5.6, 2], [-7, -0.5, -32], [-7, -0.5, -36], 50, 50) },
  { t0: 28.77, t1: 29.99, cam: t => lookK(t, 28.77, 29.99, [5, 20, 22], [4, 22, 24], [-5, -2, -8], [-5, -2, -8], 54, 54) },
  // walk away; something claws at the edge; you don't look back
  { t0: 29.99, t1: 33.58, cam: t => lookK(t, 29.99, 33.58, [-2.5, 0.22, 1.05], [-2.2, 0.28, 0.98], [5, 0.85, -0.25], [6, 0.95, -0.25], 46, 44) },
  { t0: 33.58, t1: 36.62, cam: t => { const h = HD(t); return look(h[0] - 0.6, 1.3, 3.7, h[0] + 0.25, 0.95, 0, 44); } },
  { t0: 36.62, t1: 41.6, cam: t => finCam(t) },
  { t0: 41.6, t1: 43, end: true, cam: t => finCam(Math.min(t, 42.13)) },
];

// ---------------------------------------------------------------- captions + labels
const CAPS = [
  { t0: 0.0, t1: 2.45, words: [['THIS', 0.0], ['IS', 0.3], ['WHY', 0.69], ['YOU', 0.99], ['FEEL', 1.30], ['STUCK.', 1.60]] },
  { t0: 10.9, t1: 12.8, words: [['YOU', 10.9], ['PULL', 11.2], ['HARDER', 11.5], ['EVERY', 11.9], ['DAY.', 12.2]] },
  { t0: 13.25, t1: 15.4, words: [['BUT', 13.25], ['IT', 13.55], ['NEVER', 13.85], ['LETS', 14.2], ['GO.', 14.5]] },
  { t0: 17.9, t1: 20.4, words: [["IT'S", 17.9], ['NOT', 18.2], ['EVEN', 18.5], ['TIED', 18.85], ['TO', 19.15], ['YOU.', 19.4]] },
  { t0: 20.62, t1: 22.33, words: [["YOU'RE", 20.62], ['THE', 20.95], ['ONE', 21.15], ['HOLDING', 21.4], ['IT.', 21.75]] },
  { t0: T_DROP, t1: 24.3, big: 1, words: [['LET', T_DROP], ['GO.', 22.6]] },
];
const HOT = new Set(['STUCK.', 'HARDER', 'NEVER', 'TIED', 'HOLDING', 'LET', 'GO.']);
function drawCaption(t) {
  const c = CAPS.find(c => t >= c.t0 && t < c.t1); if (!c) return;
  const fade = 1 - seg(t, c.t1 - 0.12, c.t1);
  const fs = c.big ? 150 : 78, lh = c.big ? 150 : 88, y0 = c.big ? 300 : 240;
  ctx.save(); ctx.font = `${fs}px Anton`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const words = c.words.map(w => w[0]);
  const half = c.big ? words.length : Math.ceil(words.length / 2);
  const lines = [words.slice(0, half), words.slice(half)].filter(l => l.length);
  let idx = 0;
  lines.forEach((ln, li) => {
    const gap = c.big ? 34 : 22;
    const wFull = ln.reduce((q, wd) => q + ctx.measureText(wd).width, 0) + gap * (ln.length - 1);
    let x = W / 2 - wFull / 2;
    for (const wd of ln) {
      const w = ctx.measureText(wd).width;
      const info = c.words[idx++];
      if (t >= info[1]) {
        const k = seg(t, info[1], info[1] + 0.1), s = 1 + (c.big ? 0.6 : 0.35) * (1 - easeOut(k));
        ctx.save(); ctx.translate(x + w / 2, y0 + li * lh); ctx.scale(s, s);
        ctx.globalAlpha = fade * (0.4 + 0.6 * k);
        ctx.lineWidth = c.big ? 14 : 9; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineJoin = 'round'; ctx.strokeText(wd, 0, 0);
        ctx.fillStyle = HOT.has(wd) ? '#ff5a4e' : '#ffffff';
        ctx.fillText(wd, 0, 0); ctx.restore();
      }
      x += w + gap;
    }
  });
  ctx.restore();
}
const LABELS = [];
function queueLabel(F, t) {
  const a = F.a; if (!a.label || a.noLabel) return;
  if (t < a.lab0) return;
  const pxH = F.scale * 1.8 * (a.scale || 1);
  if (pxH < (a.small ? 70 : a.shade ? 95 : 60)) return;
  const W3 = F.WJ, p = proj(W3[6], W3[7] + SK.hr * (a.scale || 1) + 0.22 * (a.scale || 1), W3[8]); if (!p) return;
  LABELS.push({ x: p[0], y: p[1], txt: a.label, red: !!a.shade, k: seg(t, a.lab0, a.lab0 + 0.14), small: a.small, alpha: a.alpha === undefined ? 1 : a.alpha });
}
function drawLabels(t) {
  const cap = CAPS.find(c => t >= c.t0 && t < c.t1);
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.lineJoin = 'round';
  for (const L of LABELS) {
    const fs = L.small ? 21 : 30, s = 1 + 0.5 * (1 - easeOut(L.k));
    if (cap && L.y > 175 && L.y - fs < (cap.big ? 400 : 385)) continue;
    ctx.save(); ctx.translate(L.x, L.y); ctx.scale(s, s); ctx.globalAlpha = L.alpha * (0.3 + 0.7 * L.k);
    ctx.font = `${fs}px Anton`;
    ctx.lineWidth = L.small ? 5 : 7; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText(L.txt, 0, 0);
    ctx.fillStyle = L.red ? '#ff6a5c' : '#ffffff'; ctx.fillText(L.txt, 0, 0);
    ctx.restore();
  }
  ctx.restore(); LABELS.length = 0;
}

// ---------------------------------------------------------------- scene assembly
function initScene() {
  initNeighbors();
  const h = Object.assign({}, heroAt(0), { x: 0.55 }); h.pose = PULL;
  const hd = handsOf(h); HAND0 = Math.min(hd[0][0], hd[1][0]);
}
function classify(x, y, z) {
  if (x >= edgeX(z) - 0.05 && y > -0.35) return 'P';
  if (x < ridgeR(z)) return 'V';
  if (x <= ridgeF(z) + 0.05 && y > -0.35) return 'R';
  return 'K';
}
// fists drawn over the rope between a figure's hands
function holdAfter(segs) {
  return (F, col) => {
    for (const s of segs) drawRopeSeg(s.p, s.q);
    const S = F.SJ, r = Math.max(1.2, 0.062 * F.scale);
    for (const j of [11, 14]) {
      ctx.fillStyle = rgb(col.out); ctx.beginPath(); ctx.arc(S[j * 3], S[j * 3 + 1], r + Math.max(0.8, Math.min(4, F.scale * 0.022)), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = rgb(col.body); ctx.beginPath(); ctx.arc(S[j * 3], S[j * 3 + 1], r, 0, Math.PI * 2); ctx.fill();
    }
  };
}
function buildItems(t, shot) {
  const items = [], specs = [], segs = [];
  const hero = heroAt(t), team = teamAt(t, hero);
  // joiners grab the rope line
  const mh = team.filter(m => !m.reachRope && m.hold && m.id < 110).map(m => handsOf(m));
  for (const m of team) if (m.reachRope && mh.length > 1) {
    const ry = (mh[0][0][1] + mh[mh.length - 1][0][1]) / 2;
    reach(m, 'l', [m.x + 0.4, ry, 0]); reach(m, 'r', [m.x + 0.22, ry - 0.02, 0]); m.side = 1;
  }
  specs.push(hero, ...team);
  const rel = t >= TREL;
  if (!rel) pairRope(hero, team, t, false, TREL, segs);
  else slackRope(heroAt(TREL - 0.001), team, t, TREL, segs);
  // neighbours (only when they can be seen from here)
  for (const n of NB) {
    const dz = n.z - C.z; if (Math.abs(dz) > 75) continue;
    const ns = []; neighborAt(n, t, ns);
    const person = ns[0], nteam = ns.slice(1);
    specs.push(...ns);
    if (t < n.tr) pairRope(person, nteam, t, false, n.tr, segs);
    else { const p0 = []; neighborAt(n, n.tr - 0.001, p0); slackRope(p0[0], nteam, t, n.tr, segs); }
  }
  const past = pastAt(t); if (past) specs.push(past);
  // owners draw their own hand segment (under the fists)
  const own = new Map();
  for (const s of segs) if (s.owner) { if (!own.has(s.owner)) own.set(s.owner, []); own.get(s.owner).push(s); }
  for (const a of specs) {
    const F = buildFigure(a); if (!F) continue;
    if (a.hold) a.after = holdAfter(own.get(a) || []);
    const g = classify(a.x, a.y || 0, a.z);
    const tiny = F.scale * 1.8 < 22;
    items.push({ g, d: F.depth - 0.5, F, tiny });
    if (Math.abs(a.y || 0) < 0.15 && !tiny && !(a.pose.rot)) items.push({ g, d: F.depth + 0.4, draw: () => drawShadow(a.x, a.z, 0.45, 0.55) });
  }
  for (const s of segs) {
    if (s.owner && buildFigure(s.owner)) continue;
    const m = L3(s.p, s.q, 0.5), c = toCam(m); if (c[2] < 0.1) continue;
    const ground = s.p[1] < 0.06 && s.q[1] < 0.06;
    items.push({ g: classify(m[0], m[1], m[2]), d: c[2] + (ground ? 0.6 : 0), draw: () => drawRopeSeg(s.p, s.q) });
  }
  // loose end of your rope: frayed
  if (!rel) {
    const e = [hero.x + 2.35, 0.025, 0.42];
    items.push({ g: 'P', d: toCam(e)[2] + 0.5, draw: () => { for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45; drawRopeSeg(e, [e[0] + Math.cos(a) * 0.07, 0.02, e[2] + Math.sin(a) * 0.07 + 0.03], 0.01); } } });
    // pulse rings on the loose end: it's not tied to anything
    if (t > 18.8 && t < 22.3) items.push({ g: 'P', d: -1, draw: () => {
      for (let k = 0; k < 2; k++) {
        const u = ((t - 18.85) / 1.1 + k * 0.5) % 1, r = 0.12 + 0.5 * easeOut(u), A = (1 - u) * 0.85 * clamp((t - 18.8) / 0.2) * (1 - seg(t, 21.9, 22.3));
        const pts = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2; const p = proj(e[0] + Math.cos(a) * r, 0.03, e[2] + Math.sin(a) * r); if (!p) return; pts.push(p); }
        ctx.strokeStyle = rgba([255, 214, 150], A); ctx.lineWidth = Math.max(1.5, 0.03 * C.f / Math.max(0.3, toCam(e)[2]));
        ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
      }
    } });
  }
  // mist in the chasm
  for (let zz = Math.round(C.z / 3) * 3 - 36; zz <= C.z + 36; zz += 3) {
    const mx = -4 + 1.2 * noise1(zz * 0.3), my = -6.5 + 1.5 * noise1(zz * 0.21 + 4), c = toCam([mx, my, zz]);
    if (c[2] > 0.5) items.push({ g: 'K', d: c[2] + 2, draw: () => drawMist(mx, my, zz) });
  }
  // effects
  const fx = [];
  pebbleItems(0.04, -0.1, 0.0, t, 11, 9, fx);
  pebbleItems(0.0, -0.1, 4.45, t, 23, 7, fx);
  pebbleItems(0.0, 0.1, 7.6, t, 37, 8, fx);
  pebbleItems(-0.05, 0.0, 8.5, t, 41, 12, fx);
  pebbleItems(-0.05, 0.15, 9.4, t, 53, 5, fx);
  chunkItems(0.0, 0.55, 32.36, t, 61, fx);
  pebbleItems(0.0, 0.55, 32.36, t, 67, 10, fx);
  for (const o of fx) { const c = toCam([o.x, o.y, o.z]); if (c[2] < 0.1) continue; items.push({ g: 'K', d: c[2], draw: () => (o.fx === 'chunk' ? drawChunk(o) : drawPebble(o)) }); }
  if (t > 4.4 && t < 5.6) items.push({ g: 'P', d: 1e3 - 1e3 + toCam([0.1, 0, 0])[2] - 0.2, draw: () => drawDust(0.1, 0, 0, t - 4.45, 3, 12, 0.6) });
  if (t > 8.4 && t < 9.8) items.push({ g: 'P', d: toCam([0.3, 0, 0])[2] - 0.2, draw: () => drawDust(0.3, 0, 0, t - 8.55, 7, 18, 0.9) });
  if (t > 32.3 && t < 33.8) items.push({ g: 'P', d: toCam([0.05, 0, 0.55])[2] - 0.3, draw: () => drawDust(0.05, 0, 0.55, t - 32.36, 9, 16, 0.7) });
  return items;
}
function drawGroup(L, t) {
  const tiny = L.filter(it => it.tiny).map(it => it.F);
  if (tiny.length) drawTinyBatch(tiny);
  const rest = L.filter(it => !it.tiny).sort((p, q) => q.d - p.d);
  for (const it of rest) { if (it.draw) it.draw(); else { drawFigure(it.F); queueLabel(it.F, t); } }
}
function tinyExtras(list) {
  ctx.globalCompositeOperation = 'lighter';
  for (const F of list) if (F.a.eyes > 0.5) { const S = F.SJ; const ea = F.a.eyeA === undefined ? 1 : F.a.eyeA; ctx.fillStyle = rgba([255, 70, 60], 0.9 * ea); ctx.fillRect(S[6] - 0.8, S[7] - 0.6, 1.6, 1.2); glow(GLOW_RED, S[6], S[7], Math.max(2.5, F.scale * 0.2), 0.5 * ea); }
  ctx.globalCompositeOperation = 'source-over';
}
function renderWorld(t, shot) {
  const cam = Object.assign({}, shot.cam(t));
  for (const [t0, am, d] of [[0.69, 0.03, 0.3], [4.45, 0.04, 0.35], [8.31, 0.06, 0.5], [T_DROP, 0.04, 0.4], [G(0), 0.05, 0.4], [32.36, 0.04, 0.4]]) { const s = shake(t, t0, am, d); cam.x += s[0]; cam.y += s[1]; cam.roll = (cam.roll || 0) + s[2] * 10; }
  setCam(cam);
  drawSky(t);
  const items = buildItems(t, shot);
  const e = edgeX(C.z), rf = ridgeF(C.z), rr = ridgeR(C.z);
  let order;
  if (C.x >= e) order = ['V', '#R', 'RK', '#P', 'P'];
  else if (C.x > rf) order = ['V', '#R', 'R', '#P', 'KP'];
  else if (C.x >= rr) order = ['#P', 'VKP', '#R', 'R'];
  else order = ['#P', 'KP', '#R', 'RV'];
  for (const o of order) {
    if (o === '#R') drawRidge(); else if (o === '#P') drawPlateau();
    else drawGroup(items.filter(it => o.includes(it.g)), t);
  }
}
function renderFrame(t) {
  CUR_T = t; FOG.col = fogCol();
  const shot = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  ctx.setTransform(1.5, 0, 0, 1.5, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  renderWorld(t, shot);
  if (shot.end) renderEnd(t);
  post(t, shot);
  if (!shot.end && !shot.noLabels) drawLabels(t); else LABELS.length = 0;
  drawCaption(t);
}
function renderEnd(t) {
  const k = seg(t, 41.6, T_HIT);
  ctx.fillStyle = `rgba(0,0,0,${0.25 + 0.6 * ease(k)})`; ctx.fillRect(0, 0, W, H);
  if (t < T_HIT) return;
  const q = t - T_HIT;
  ctx.fillStyle = '#050406'; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter';
  glow(GLOW_FW, W / 2, H / 2 - 30, 700, 0.1 * Math.exp(-q * 3) + 0.06);
  ctx.globalCompositeOperation = 'source-over';
  const s = 1 + 0.3 * Math.exp(-q * 14);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(s, s);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '66px Anton'; ctx.fillStyle = '#ffffff'; ctx.fillText('SOME FIGHTS', 0, -110);
  ctx.font = '104px Anton'; ctx.fillText('YOU WIN BY', 0, -10);
  ctx.fillStyle = '#ffcf94'; ctx.shadowColor = 'rgba(255,190,120,0.6)'; ctx.shadowBlur = 30; ctx.fillText('LETTING GO.', 0, 105);
  ctx.shadowBlur = 0; ctx.restore();
  if (q < 0.1) { ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - q / 0.1)})`; ctx.fillRect(0, 0, W, H); }
}
const CUTS = SHOTS.slice(1).map(s => s.t0).filter(t => t < 41);
function post(t, shot) {
  for (const tc of CUTS) { const k = (t - tc) / 0.12; if (k >= 0 && k < 1) { ctx.fillStyle = `rgba(255,236,220,${(tc === T_DROP ? 0.5 : 0.12) * (1 - k)})`; ctx.fillRect(0, 0, W, H); } }
  for (const th of [8.31, 4.45]) { const k = (t - th) / 0.12; if (k >= 0 && k < 1) { ctx.fillStyle = `rgba(255,60,50,${0.16 * (1 - k)})`; ctx.fillRect(0, 0, W, H); } }
  const g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.28, W / 2, H * 0.5, H * 0.78);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.045; ctx.globalCompositeOperation = 'overlay';
  const ox = (hash(Math.floor(t * 30)) * 256) | 0, oy = (hash(Math.floor(t * 30) + 7) * 256) | 0;
  for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) ctx.drawImage(GRAIN, x, y);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
