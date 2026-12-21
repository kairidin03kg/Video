// scene.js — "YOU vs DOUBT": your shadow peels off the stairs and keeps you down, until you stand up
'use strict';
const BEAT0 = 0.69, BEAT = 0.3048, BAR = 0.6096;
const T_DROP = 22.38, T_BREAK = 31.82, T_BACK = 32.36, T_HIT = 42.13, T_RUN = 25.72;
const G = n => 22.67 + n * BAR;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
function lookK(t, t0, t1, p0, p1, q0, q1, f0, f1, e = ease) { const k = e(seg(t, t0, t1)); const p = L3(p0, p1, k), q = L3(q0, q1, k); return look(p[0], p[1], p[2], q[0], q[1], q[2], lerp(f0, f1, k)); }
function shake(t, t0, amp, dur = 0.45) {
  const k = t - t0; if (k < 0 || k > dur) return [0, 0, 0];
  const e = Math.pow(1 - k / dur, 2) * amp;
  return [noise1(t * 40) * e, noise1(t * 43 + 9) * e, noise1(t * 37 + 3) * e * 3];
}
function jointsOf(a) {
  const lift = solveLocal(a.pose), h = a.h * DEG, fx = Math.cos(h), fz = Math.sin(h), lx = -Math.sin(h), lz = Math.cos(h), s = a.scale || 1;
  const out = new Float64Array(JN * 3), by = (a.y || 0) + lift * s;
  for (let i = 0; i < JN; i++) { const f = LJ[i * 3] * s, u = LJ[i * 3 + 1] * s, l = LJ[i * 3 + 2] * s; out[i * 3] = a.x + fx * f + lx * l; out[i * 3 + 1] = by + u; out[i * 3 + 2] = a.z + fz * f + lz * l; }
  return out;
}

// bend one arm so its hand lands on a world point (coarse-to-fine search)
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
  for (let sa = -40; sa <= 180; sa += 20) for (let ab = -20; ab <= 100; ab += 20) for (let ea = 0; ea <= 140; ea += 20) test(sa, ab, ea);
  const [s0, a0, e0] = best;
  for (let sa = s0 - 15; sa <= s0 + 15; sa += 5) for (let ab = a0 - 15; ab <= a0 + 15; ab += 5) for (let ea = Math.max(0, e0 - 15); ea <= e0 + 15; ea += 5) test(sa, ab, ea);
  const q = Object.assign({}, a.pose); q[K[0]] = lerp(q[K[0]], best[0], w); q[K[1]] = lerp(q[K[1]], best[1], w); q[K[2]] = lerp(q[K[2]], best[2], w);
  a.pose = q;
}

// ---------------------------------------------------------------- poses (facing +x)
const GUARD = P({ lean: 8, neck: -4, lt: 22, lk: 26, rt: -14, rk: 16, lsa: 48, lea: 100, rsa: 36, rea: 112, lab: 10, rab: 12 });
const JAB = P({ lean: 16, neck: -6, lt: 30, lk: 26, rt: -26, rk: 8, lsa: 40, lea: 112, rsa: 92, rea: 2, lab: 10, rab: 2 });
const UPPER = P({ lean: 0, neck: -16, lt: 22, lk: 30, rt: -14, rk: 20, lsa: 40, lea: 110, rsa: 164, rea: 10, lab: 10, rab: 4 });
const KICK = P({ lean: -18, neck: 6, lt: -6, lk: 10, rt: 98, rk: 4, lsa: -28, lea: 60, rsa: 34, rea: 84, lab: 20, rab: 14 });
const CHAMBER = P({ lean: -4, neck: 2, lt: -4, lk: 8, rt: 70, rk: 100, lsa: 20, lea: 80, rsa: 30, rea: 90, lab: 16, rab: 14 });
const DUCK = P({ lean: 42, neck: -30, lt: 80, lk: 108, rt: 34, rk: 96, lsa: 70, lea: 100, rsa: 60, rea: 110, lab: 10, rab: 10 });
const WIND = P({ lean: -8, neck: 4, lt: 18, lk: 18, rt: -18, rk: 10, lsa: 42, lea: 90, rsa: -56, rea: 100, lab: 14, rab: 34 });
const SWING = P({ lean: 22, neck: 0, lt: 28, lk: 26, rt: -22, rk: 8, lsa: 26, lea: 80, rsa: 84, rea: 34, lab: 10, rab: 64 });
const HIT = P({ lean: -30, neck: -26, lt: -12, lk: 14, rt: 22, rk: 34, lsa: -34, lea: 30, rsa: -44, rea: 20, lab: 34, rab: 34 });
const STARTLE = P({ lean: -16, neck: -12, lt: 6, lk: 8, rt: -8, rk: 10, lsa: 34, lea: 76, rsa: 30, rea: 84, lab: 22, rab: 22 });
const DSTAND = P({ lean: 10, neck: 14, lt: 8, lk: 8, rt: -8, rk: 6, lsa: 10, lea: 18, rsa: 8, rea: 22, lab: 22, rab: 22 });
const ROAR = P({ lean: -6, neck: -18, lt: 14, lk: 14, rt: -14, rk: 10, lsa: 70, lea: 40, rsa: 70, rea: 40, lab: 70, rab: 70 });
const LIE = P({ lean: 0, neck: 4, lt: 8, lk: 10, rt: -6, rk: 16, lsa: 150, lea: 14, rsa: 126, rea: 24, lab: 34, rab: 30, rot: -90, ground: 0 });
const PRONE = P({ lean: 0, neck: -24, lt: 4, lk: 14, rt: -4, rk: 30, lsa: 160, lea: 20, rsa: 150, rea: 30, lab: 14, rab: 14, rot: 64, ground: 0 });
const HUNCH = P({ lean: 46, neck: 18, lt: 40, lk: 62, rt: -6, rk: 40, lsa: 30, lea: 40, rsa: 24, rea: 44, lab: 14, rab: 14 });
const KNEEL1 = P({ lean: 56, neck: 22, lt: 86, lk: 90, rt: -4, rk: 92, lsa: 70, lea: 20, rsa: 64, rea: 24, lab: 14, rab: 14 });
const PIGGY = P({ lean: 34, neck: 10, lt: 80, lk: 112, rt: 80, rk: 112, lsa: 84, lea: 66, rsa: 84, rea: 66, lab: 26, rab: 26, ground: 0 });
const DRAG = P({ lean: 30, neck: 18, lt: 24, lk: 34, rt: -20, rk: 12, lsa: 74, lea: 8, rsa: 70, rea: 10, lab: 8, rab: 8 });
const SITS = P({ lean: 20, neck: 26, lt: 80, lk: 50, rt: 76, rk: 46, lsa: 40, lea: 52, rsa: 34, rea: 58, lab: 10, rab: 10, ground: 0 });
const SITUP = P({ lean: 6, neck: -34, lt: 80, lk: 50, rt: 76, rk: 46, lsa: 40, lea: 52, rsa: 34, rea: 58, lab: 10, rab: 10, ground: 0 });
const DSIT = P({ lean: 14, neck: 30, lt: 80, lk: 50, rt: 78, rk: 48, lsa: 34, lea: 40, rsa: 30, rea: 50, lab: 74, rab: 10, ground: 0 });
const DSIT_PUSH = P({ lean: 22, neck: 34, lt: 80, lk: 50, rt: 78, rk: 48, lsa: 34, lea: 40, rsa: 96, rea: 20, lab: 74, rab: 52, ground: 0 });
const LOOM = P({ lean: 34, neck: 36, lt: 10, lk: 12, rt: -6, rk: 8, lsa: 62, lea: 34, rsa: 62, rea: 34, lab: 24, rab: 24 });
const STAND1 = P({ lean: 4, neck: 0, lsa: 4, rsa: 4, lea: 10, rea: 10, lab: 8, rab: 8, lt: 4, rt: -4, lk: 4, rk: 4 });
function climbPose(ph, amp = 1) {
  const a = Math.sin(ph * 2 * Math.PI), c = Math.cos(ph * 2 * Math.PI);
  return P({ lean: 9, neck: -2, lt: 14 + 26 * a * amp, rt: 14 - 26 * a * amp, lk: 14 + 44 * Math.max(0, c) * amp, rk: 14 + 44 * Math.max(0, -c) * amp, lsa: -20 * a, rsa: 20 * a, lea: 18, rea: 18, lab: 7, rab: 7 });
}
function runPose(ph, amp = 1, lean = 16) {
  const a = Math.sin(ph * 2 * Math.PI), c = Math.cos(ph * 2 * Math.PI);
  return P({ lean, neck: -8, lt: 18 + 40 * a * amp, rt: 18 - 40 * a * amp, lk: 22 + 70 * Math.max(0, c) * amp, rk: 22 + 70 * Math.max(0, -c) * amp, lsa: -46 * a * amp, rsa: 46 * a * amp, lea: 74, rea: 74, lab: 8, rab: 8 });
}
function tumblePose(u) {
  const w = u * 14;
  return P({ lean: 30, neck: 20, lt: 70 + 30 * Math.sin(w), lk: 90 + 30 * Math.sin(w * 1.2), rt: 60 + 30 * Math.sin(w + 1.4), rk: 100, lsa: 100 + 50 * Math.sin(w * 0.9), lea: 60, rsa: 90 + 40 * Math.sin(w + 2), rea: 70, lab: 30, rab: 30, ground: 0 });
}

// ---------------------------------------------------------------- hero
const XSTOP = 8.43, XLAND = 3.7, XSIT = 7.0, ZSIT = 0.32;
const XF9 = 6.5 + 8 * (NF * SD + LANDL);           // start of the last flight
function heroRunX(t) { const u = t - T_RUN; return 8.5 + (u < 0.3 ? 2.8 * u * u / 0.6 : 2.8 * (u - 0.15)); }
function hero9X(t) { return t < 31.55 ? XF9 + 1.4 + 2.5 * (t - 29.99) : t < 31.95 ? XF9 + 1.4 + 2.5 * 1.56 + 0.4 * (t - 31.55) : XF9 + 5.46 + 2.6 * (t - 31.95); }
function heroAt(t) {
  const a = { x: XSIT, y: 0, z: 0, h: 0, white: 1, id: 7, t, forceVis: true, label: 'YOU', lab0: 4.35 };
  let pose;
  if (t < 1.30) { a.x = 7.0 + 1.1 * t; pose = climbPose((a.x - 7) / 0.68); a.y = climbY(a.x); }
  else if (t < 2.08) { a.x = XSTOP; a.y = climbY(XSTOP); pose = blend(climbPose((XSTOP - 7) / 0.68), STARTLE, ease(seg(t, 1.42, 1.72))); }
  else if (t < 3.13) {
    const u = seg(t, 2.08, 3.13), ue = 1 - Math.pow(1 - u, 1.6);
    a.x = lerp(XSTOP, XLAND, ue); a.h = 0;
    const bounce = 0.6 * Math.abs(Math.sin(Math.PI * u * 2.2)) * (1 - u);
    a.y = floorY(a.x) + lerp(0.95, 0.12, ease(u)) + bounce;
    pose = blend(blend(HIT, tumblePose(u), ease(seg(u, 0, 0.18))), LIE, ease(seg(u, 0.8, 1)));
    pose.rot = -450 * easeOut(u); pose.ground = 0;
  }
  else if (t < 5.57) {
    a.x = XLAND; a.y = 0.12; pose = P(Object.assign({}, LIE, { rot: -450, neck: lerp(4, 44, ease(seg(t, 4.45, 4.85))), lsa: lerp(150, 200, ease(seg(t, 4.45, 4.85))), lea: lerp(14, 60, ease(seg(t, 4.45, 4.85))) }));
  }
  else if (t < 8.31) {
    // charges the stairs again; the shadow jumps on his back
    const t1 = 6.6;
    if (t < t1) { a.x = 5.0 + 2.7 * (t - 5.57); pose = runPose((t - 5.57) * 2.4); }
    else { const u = t - t1; a.x = 5.0 + 2.7 * (t1 - 5.57) + 2.7 / 1.6 * (1 - Math.exp(-1.6 * u)); const ph = (t1 - 5.57) * 2.4 + 1.3 * (1 - Math.exp(-1.2 * u)) * 1.4;
      pose = blend(runPose(ph, 1 - 0.5 * seg(u, 0, 1)), HUNCH, ease(seg(u, 0.1, 1.0)));
      pose = blend(pose, KNEEL1, ease(seg(t, 7.75, 8.25))); }
    a.y = climbY(a.x);
  }
  else if (t < 10.4) {
    const x0 = 9.18;
    a.x = lerp(x0, 6.95, ease(seg(t, 9.45, 10.3))); a.y = floorY(a.x + 0.25) + 0.16;
    const claw = Math.sin(t * 9) * 12 * seg(t, 9.4, 10.3);
    pose = blend(KNEEL1, P(Object.assign({}, PRONE, { lsa: 160 + claw, rsa: 150 - claw })), ease(seg(t, 8.31, 8.7)));
    if (t < 8.7) { a.y = lerp(climbY(x0), floorY(a.x + 0.25) + 0.16, ease(seg(t, 8.31, 8.7))); pose.ground = 0; if (t < 8.4) { pose = KNEEL1; a.y = climbY(x0); } }
  }
  else if (t < T_DROP) {
    // sits on the steps, head down
    a.x = XSIT; a.z = ZSIT; a.h = 180; a.y = 0.38 + 0.08;
    const breath = Math.sin(t * 1.3) * 2;
    pose = P(Object.assign({}, SITS, { neck: SITS.neck + breath }));
    if (t > 14.8 && t < 17.8) pose = blend(pose, SITUP, ease(seg(t, 14.8, 15.8)) * (1 - ease(seg(t, 17.0, 17.6))));
    if (t > 20.9) pose = blend(pose, P(Object.assign({}, SITS, { neck: -6, lean: 12 })), ease(seg(t, 20.9, 21.7)));
    if (t > 21.8) { const k = ease(seg(t, 21.8, T_DROP)); pose = blend(pose, P({ lean: 30, neck: -8, lt: 70, lk: 80, rt: 60, rk: 70, lsa: 10, rsa: 14, lea: 30, rea: 30, lab: 14, rab: 14, ground: 0 }), k); a.y = 0.46 + 0.1 * k; }
  }
  else if (t < T_RUN) return heroFight(t, a);
  else if (t < 29.99) {
    a.x = heroRunX(t); a.y = climbY(a.x); a.h = 0;
    pose = blend(GUARD, runPose((t - T_RUN) * 2.6), ease(seg(t, T_RUN, T_RUN + 0.25)));
  }
  else if (t < T_BACK + 0.0) {
    a.x = hero9X(t); a.y = climbY(a.x);
    pose = runPose((t - 29.99) * 2.5);
    if (t > 31.5 && t < 32.1) { const k = ease(seg(t, 31.5, 31.68)), r = ease(seg(t, 31.95, 32.15)); pose = blend(blend(pose, WIND, k * (1 - ease(seg(t, 31.7, 31.8)))), JAB, ease(seg(t, 31.7, 31.82)) * (1 - r)); }
  }
  else {
    // the summit, into the sunrise; then he turns to watch the others come up
    const xa = hero9X(T_BACK), xs = SUMMIT.x0 + 3.2;
    const u = seg(t, T_BACK, 34.9);
    a.x = lerp(xa, xs, 1 - Math.pow(1 - u, 2)); a.y = climbY(a.x);
    pose = blend(runPose((t - 29.99) * 2.5, 1 - u), STAND1, ease(seg(t, 34.2, 35.0)));
    a.h = 0;
    if (t > 37.0) pose = blend(pose, P(Object.assign({}, STAND1, { rsa: 172, rea: 6, rab: 6, neck: -10, lean: -2 })), ease(seg(t, 37.0, 37.4)));
    a.shadowFlat = 1;
  }
  a.pose = pose; return a;
}
// the fight on the first flight: hero pushes his doubt up the stairs
function heroFight(t, a) {
  let pose, x;
  // stand up and turn
  if (t < 22.67) {
    const k = ease(seg(t, T_DROP, 22.6));
    a.h = lerp(180, 360, ease(seg(t, T_DROP, 22.62)));
    x = lerp(XSIT, 7.2, ease(seg(t, 22.45, 22.67)));
    pose = blend(P({ lean: 30, neck: -8, lt: 70, lk: 80, rt: 60, rk: 70, lsa: 10, rsa: 14, lea: 30, rea: 30, lab: 14, rab: 14, ground: 0 }), GUARD, k);
    pose = blend(pose, JAB, ease(seg(t, 22.55, 22.67)));
    if (k < 1) { pose.ground = k; pose.dy = 0; }
    a.z = lerp(ZSIT, 0.1, k);
    a.y = lerp(0.56, climbY(x), k);
    a.x = x; a.pose = pose; return a;
  }
  a.h = 360; a.z = 0.1;
  if (t < 23.1) { x = 7.2; pose = blend(JAB, GUARD, ease(seg(t, 22.75, 23.0))); }
  else if (t < 23.55) { x = 7.2; pose = blend(GUARD, DUCK, ease(seg(t, 23.1, 23.22)) * (1 - ease(seg(t, 23.4, 23.55)))); }
  else if (t < 24.2) { x = lerp(7.2, 7.9, ease(seg(t, 23.55, 23.8))); pose = blend(blend(GUARD, DUCK, 0.5 * ease(seg(t, 23.55, 23.75))), UPPER, ease(seg(t, 23.78, 23.89))); pose = blend(pose, GUARD, ease(seg(t, 24.0, 24.2))); }
  else if (t < 25.4) {
    x = lerp(7.9, 8.5, ease(seg(t, 24.2, 24.5)));
    pose = GUARD;
    pose = blend(pose, CHAMBER, ease(seg(t, 24.8, 25.0)));
    pose = blend(pose, KICK, ease(seg(t, 25.0, 25.11)));
    pose = blend(pose, GUARD, ease(seg(t, 25.25, 25.4)));
  }
  else { x = 8.5; pose = GUARD; }
  a.x = x; a.y = climbY(x); a.pose = pose; return a;
}

// ---------------------------------------------------------------- the doubt
function doubtAt(t) {
  const a = { x: 0, y: 0, z: 0, h: 180, scale: 1.3, shade: 1, eyes: 1, aura: 1, t, id: 9, forceVis: true, label: 'DOUBT', lab0: 3.74 };
  let pose;
  if (t < 1.80) {
    const h = heroAt(Math.min(t, 1.299)), hp = heroAt(t);
    const th = t < 0.69 ? 90 : t < 1.30 ? lerp(90, 80, ease(seg(t, 0.69, 0.95))) : lerp(80, 0, ease(seg(t, 1.30, 1.78)));
    const k = ease(seg(t, 1.30, 1.75));
    a.x = lerp(hp.x + 0.02, XSTOP + 1.2, k); a.y = lerp(hp.y, climbY(XSTOP + 1.2), k); a.z = 0;
    a.scale = lerp(1.0, 1.3, k);
    pose = blend(h.pose, DSTAND, ease(seg(t, 1.35, 1.8)));
    a.warp = peelWarp(th, 1);
    a.alpha = lerp(0.62, 1, clamp((88 - th) / 55));
    a.eyes = ease(seg(t, 0.72, 0.84)); a.aura = clamp((80 - th) / 60); a.rim = clamp((84 - th) / 40);
    a.blink = t > 0.72 && t < 0.78;
    a.noLabel = true;
  }
  else if (t < 5.57) {
    a.x = XSTOP + 1.2; a.y = climbY(a.x);
    pose = DSTAND;
    if (t < 2.4) { pose = blend(DSTAND, WIND, ease(seg(t, 1.8, 2.0))); pose = blend(pose, JAB, ease(seg(t, 2.0, 2.08))); pose = blend(pose, DSTAND, ease(seg(t, 2.2, 2.4))); }
    else pose = P(Object.assign({}, DSTAND, { neck: 26 + Math.sin(t * 2) * 3 }));
  }
  else if (t < 8.31) {
    const h = heroAt(t);
    if (t < 6.35) { a.x = 8.7; a.z = 0.95; a.y = climbY(a.x); a.h = 200; pose = P(Object.assign({}, DSTAND, { neck: 10 })); }
    else if (t < 6.62) {
      const k = ease(seg(t, 6.35, 6.62)), hj = jointsOf(heroAt(6.62));
      a.x = lerp(8.7, hj[0] - 0.3, k); a.z = lerp(0.95, 0, k); a.h = lerp(200, 360, k);
      a.y = lerp(climbY(8.7), hj[1] + 0.22, k) + Math.sin(Math.PI * k) * 0.6; pose = blend(DSTAND, PIGGY, k); pose.ground = 1 - k; pose.dy = 0;
    } else {
      const hj = jointsOf(h);
      a.x = hj[0] - 0.28; a.z = h.z; a.h = 360; a.y = hj[1] + 0.22 + Math.sin(t * 3) * 0.02; pose = PIGGY; a.scale = 1.25;
    }
  }
  else if (t < 10.4) {
    const h = heroAt(t), hj = jointsOf(h);
    const fx = Math.min(hj[15], hj[24]);
    if (t < 8.9) { const k = ease(seg(t, 8.31, 8.9)), hj0 = jointsOf(heroAt(8.31));
      a.x = lerp(hj0[0] - 0.28, fx - 0.5, k); a.z = lerp(0, 0.05, k); a.h = 360; a.y = lerp(hj0[1] + 0.22, climbY(fx - 0.5), k) + Math.sin(Math.PI * k) * 0.35;
      pose = blend(PIGGY, DRAG, k); pose.ground = k; pose.dy = 0; a.scale = 1.25; }
    else { a.x = fx - 0.55; a.y = climbY(a.x); a.h = 360; a.scale = 1.25;
      const w = seg(t, 9.45, 10.3);
      pose = blend(DRAG, P(Object.assign({}, DRAG, { lt: -10, rt: 24, lean: 36 })), 0.5 + 0.5 * Math.sin(w * 9)); }
  }
  else if (t < T_DROP + 0.3) {
    // sits beside him, arm around his shoulders; then stands behind and looms
    a.scale = 1.3;
    if (t < 17.6) {
      a.x = XSIT; a.z = -0.4; a.h = 180; a.y = 0.38 + 0.08 * 1.3 + 0.06;
      a.pose = P(Object.assign({}, DSIT, { neck: 30 + Math.sin(t * 0.9) * 3, rab: 10, rsa: 34, rea: 50 }));
      const hj = jointsOf(heroAt(t));
      reach(a, 'l', [hj[27] - 0.02, hj[28] + 0.07, hj[29] + 0.02]);
      if (t > 16.4) { const w = ease(seg(t, 16.4, 16.9)) * (1 - ease(seg(t, 17.35, 17.6))); reach(a, 'r', [hj[6] + 0.02, hj[7] + SK.hr + 0.02, hj[8]], w); }
      a.rim = 1; return a;
    } else {
      const k = ease(seg(t, 17.6, 18.4));
      a.x = lerp(XSIT, 7.72, k); a.z = lerp(-0.4, 0.2, k); a.h = 180;
      a.y = lerp(0.38 + 0.08 * 1.3 + 0.06, climbY(7.72), k);
      pose = blend(DSIT, LOOM, k); pose.ground = k; pose.dy = 0;
      a.scale = 1.3 + 0.55 * ease(seg(t, 18.4, 21.2));
      if (t > T_DROP) { const q = ease(seg(t, T_DROP, T_DROP + 0.3)); a.x = lerp(7.72, 8.15, q); a.y = climbY(a.x); pose = blend(LOOM, DSTAND, q); a.z = lerp(0.2, 0.1, q); a.scale = lerp(1.85, 1.7, q); }
      a.pose = pose;
      const w = ease(seg(t, 18.0, 18.5)) * (1 - ease(seg(t, 22.05, T_DROP + 0.1)));
      if (w > 0) { const hj = jointsOf(heroAt(t)); reach(a, 'l', [hj[27], hj[28] + 0.05, hj[29]], w); reach(a, 'r', [hj[36], hj[37] + 0.05, hj[38]], w); }
      return a;
    }
  }
  else if (t < 26.6) return doubtFight(t, a);
  else if (t < 30.6) return null;
  else if (t < T_BREAK) {
    const th = lerp(90, 0, ease(seg(t, 30.75, 31.25)));
    a.x = XF9 + 6.4; a.y = climbY(a.x); a.z = 0; a.scale = lerp(1.0, 1.15, seg(t, 30.75, 31.25));
    pose = blend(DSTAND, ROAR, ease(seg(t, 31.2, 31.45)));
    a.warp = peelWarp(th, 1); a.alpha = lerp(0.62, 1, clamp((88 - th) / 55)); a.eyes = ease(seg(t, 30.9, 31.0)); a.aura = clamp((80 - th) / 60); a.rim = clamp((84 - th) / 40);
  }
  else return null;
  a.pose = pose; return a;
}
function doubtFight(t, a) {
  let x, y = null, pose, s;
  a.h = 180; a.z = 0.1;
  if (t < 22.67) { x = 8.15; s = 1.7; pose = blend(DSTAND, GUARD, ease(seg(t, 22.5, 22.67)) * 0.5); }
  else if (t < 23.0) { const k = easeOut(seg(t, 22.67, 22.95)); x = lerp(8.15, 8.85, k); s = lerp(1.7, 1.5, k); pose = blend(HIT, DSTAND, ease(seg(t, 22.8, 23.0))); }
  else if (t < 23.6) { x = 8.85; s = 1.5; pose = blend(DSTAND, WIND, ease(seg(t, 23.0, 23.15))); pose = blend(pose, SWING, ease(seg(t, 23.18, 23.32))); pose = blend(pose, DSTAND, ease(seg(t, 23.4, 23.6))); }
  else if (t < 24.35) {
    const k = seg(t, 23.89, 24.3); x = lerp(8.85, 9.9, easeOut(k)); s = lerp(1.5, 1.3, easeOut(k));
    y = climbY(x) + Math.sin(Math.PI * k) * 0.75;
    pose = blend(DSTAND, HIT, ease(seg(t, 23.89, 23.97))); if (k > 0) { pose = blend(pose, P(Object.assign({}, HIT, { rot: -40 })), Math.sin(Math.PI * k)); pose.ground = k < 1 && k > 0 ? 0 : 1; }
  }
  else if (t < 25.11) { s = 1.3; const k = ease(seg(t, 24.35, 24.7)); x = lerp(9.9, 9.35, ease(seg(t, 24.5, 24.75))); pose = blend(P(Object.assign({}, DUCK, { lsa: 20, rsa: 20 })), P(Object.assign({}, DSTAND, { lsa: 70, rsa: 70, lea: 30, rea: 30, lean: 30 })), k); }
  else if (t < 25.75) {
    const k = seg(t, 25.11, 25.65); x = lerp(9.35, 11.6, easeOut(k)); s = lerp(1.3, 1.1, easeOut(k));
    y = climbY(x) + Math.sin(Math.PI * Math.min(1, k * 1.4)) * 0.5;
    pose = P(Object.assign({}, HIT, { rot: -60 * Math.sin(Math.PI * k) })); if (k < 1) pose.ground = 0.3;
  }
  else {
    // melts back into the floor and slides away up the stairs
    const k = ease(seg(t, 25.75, 26.3)); x = 11.6 + 6 * easeIn(seg(t, 26.0, 26.6)); s = 1.1;
    pose = HIT; a.warp = peelWarp(lerp(0, 90, k), 1); a.alpha = lerp(1, 0.4, k) * (1 - seg(t, 26.3, 26.6)); a.aura = 1 - k; a.eyes = 1 - k; a.rim = 1 - k;
  }
  a.x = x; a.y = y === null ? climbY(x) : y; a.scale = s; a.pose = pose; return a;
}

// ---------------------------------------------------------------- the others on the stairs
const CLIMBERS = [];
const NAMES = ['FEAR', 'EXCUSES', 'LAZINESS', 'WHAT IF', 'NOT TODAY', 'TOO LATE', 'THEY\'LL LAUGH', 'COMFORT'];
function initScene() {
  let id = 0;
  for (const tr of TREADS) {
    if (!tr.fl || tr.fl < 1 || tr.fl > 8 || tr.land) continue;
    if (tr.st < 3 || tr.st > 25) continue;
    if (tr.fl === 1 && tr.st < 17) continue;
    for (let j = 0; j < 3; j++) {
      const r = hash(tr.i * 3.7 + j * 11.3);
      if (r > (tr.fl === 1 ? 0.22 : 0.3)) continue;
      const z = -1.72 + hash(tr.i * 5.1 + j * 2.9) * 3.44;
      if (tr.fl === 1 && Math.abs(z) < 1.05) continue;
      const c = { id: id++, x: (tr.x0 + tr.x1) / 2, y: tr.y, z, kind: hash(id * 7.3) < 0.55 ? 0 : 1, ds: 1.12 + hash(id * 3.3) * 0.32, sd: hash(id * 9.1), tw: Infinity, v: 1.5 + hash(id * 2.3) * 0.7 };
      c.dz = c.kind === 0 ? (z > 0 ? -0.5 : 0.5) : 0.05;
      if (c.kind === 0 && Math.abs(z + c.dz) > 1.95) { c.dz = -c.dz; }
      CLIMBERS.push(c);
    }
  }
  // the wave: they rise once he runs past (and then it spreads)
  for (const c of CLIMBERS) {
    const r = hash(c.id * 4.7);
    let tw;
    if (c.x < 16) tw = heroTimeAtX(c.x) + 0.1 + r * 0.25;
    else tw = 27.15 + (c.x - 18.9) / 13 + Math.abs(c.z) * 0.08 + r * 0.45;
    if (r < 0.88 || c.x < 16) c.tw = tw;
  }
  // names on a few of the shadows nearest the crane shot
  const near = CLIMBERS.filter(c => c.x < 24).sort((p, q) => (p.x - q.x));
  let n = 0; for (const c of near) { if (n >= NAMES.length) break; if (hash(c.id * 13.1) < 0.7) { c.name = NAMES[n++]; } }
}
function heroTimeAtX(x) { let a = T_RUN, b = 29.9; if (heroRunX(b) < x) return 29.9; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (heroRunX(m) < x) a = m; else b = m; } return (a + b) / 2; }
function climberSpecs(c, t, out) {
  const u = t - c.tw;
  const sitY = c.y + 0.08;
  const p = { x: c.x, y: sitY, z: c.z, h: 180, id: c.id, t, sd: c.sd };
  const d = { x: c.x, y: sitY + 0.04, z: c.z + c.dz, h: 180, shade: 1, eyes: 1, aura: 1, scale: c.ds, id: 1000 + c.id, t, label: t > 12.9 && t < 15.6 ? c.name : null, lab0: 13.0, small: 1 };
  const nb = Math.sin(t * 0.8 + c.sd * 6) * 3;
  if (c.kind === 0) { p.pose = P(Object.assign({}, SITS, { neck: SITS.neck + nb })); d.pose = P(Object.assign({}, DSIT, { lab: c.dz > 0 ? 74 : 10, rab: c.dz > 0 ? 10 : 74 })); d.y = sitY + 0.08 * c.ds; }
  else { p.pose = P(Object.assign({}, SITS, { neck: 34 + nb, lean: 28 })); d.x = c.x + 0.48; d.y = floorY(c.x + 0.48); d.pose = LOOM; d.z = c.z; }
  if (!(u > 0)) { out.push(p, d); return; }
  // wakes: looks up, stands, turns to face it, punches it apart, climbs
  const kU = ease(seg(u, 0, 0.3)), kS = ease(seg(u, 0.25, 0.7));
  p.pose = blend(p.pose, P(Object.assign({}, p.pose, { neck: -20, lean: 8 })), kU);
  const standX = c.kind === 0 ? c.x : c.x - 0.05;
  p.pose = blend(p.pose, GUARD, kS); p.pose.ground = kS; p.pose.dy = 0; p.y = lerp(sitY, climbY(standX), kS);
  p.h = lerp(180, c.kind === 0 ? (c.dz > 0 ? 90 : 270) : 360, ease(seg(u, 0.35, 0.7)));
  if (c.kind === 0) { d.pose = blend(d.pose, DSTAND, kS); d.pose.ground = kS; d.pose.dy = 0; d.y = lerp(d.y, climbY(d.x), kS); d.h = c.dz > 0 ? 270 : 90; d.z = c.z + c.dz * lerp(1, 1.6, kS); }
  else { d.pose = blend(LOOM, DSTAND, kS); }
  p.pose = blend(p.pose, JAB, ease(seg(u, 0.72, 0.85)) * (1 - ease(seg(u, 1.0, 1.2))));
  const tHit = c.tw + 0.85;
  if (t < tHit) out.push(d);
  else { const dj = jointsOf(d); out.push({ fx: 'burst', x: dj[3], y: dj[4], z: dj[5], age: t - tHit, seed: c.id * 3.3, big: 0.55 * c.ds }); }
  p.white = ease(seg(u, 0.85, 1.15));
  if (u > 1.2) {
    const w = u - 1.2, x = standX + c.v * (w < 0.4 ? w * w / 0.8 : w - 0.2);
    p.x = x; p.y = climbY(x); p.h = lerp(p.h, 360, ease(seg(w, 0, 0.3)));
    p.pose = blend(GUARD, climbPose(x / 0.68 + c.sd, 1.15), ease(seg(w, 0, 0.3)));
    p.z = c.z + (c.kind === 0 ? 0 : 0) - c.z * 0.3 * ease(seg(w, 0, 3));
  }
  out.push(p);
}
// finale: freed climbers come up out of the clouds
const RISERS = [];
for (let i = 0; i < 46; i++) {
  const side = i % 2 ? 1 : -1;
  RISERS.push({ id: 3000 + i, z: side * (0.75 + hash(i * 3.3) * 1.2), t0: 33.0 + hash(i * 7.1) * 7.5, v: 1.7 + hash(i * 1.7) * 0.6, sd: hash(i * 9.9), xs: 0.4 + hash(i * 2.2) * 2.5, fist: hash(i * 4.4) });
}
function riserSpecs(t, out) {
  const x0 = XF9 - 3;
  for (const r of RISERS) {
    const u = t - r.t0; if (u < 0) continue;
    const tx = SUMMIT.x0 + r.xs, ta = r.t0 + (tx - x0) / r.v;
    let x = Math.min(tx, x0 + r.v * u), pose = climbPose(x / 0.68 + r.sd, 1.1);
    if (t > ta) {
      pose = blend(pose, STAND1, ease(seg(t, ta, ta + 0.35)));
      if (r.fist > 0.45) pose = blend(pose, P(Object.assign({}, STAND1, { rsa: 168, rea: 8, rab: 8, neck: -8 })), ease(seg(t, ta + 0.4 + r.fist * 0.6, ta + 0.75 + r.fist * 0.6)));
    }
    const y = climbY(x);
    out.push({ x, y, z: r.z, h: 0, white: 1, id: r.id, pose, t, glow: 0.6, riser: 1, alpha: clamp((y - CLOUDY + 1.1) / 1.3), shadowFlat: y > CLOUDY + 0.2 ? 1 : 0 });
  }
}

// ---------------------------------------------------------------- framing
function keyPts(a) {
  if (!a) return [];
  const j = jointsOf(a); if (a.warp) a.warp(j, a);
  const s = a.scale || 1;
  return [[j[6], j[7] + SK.hr * s + 0.08 * s, j[8]], [j[0], j[1], j[2]], [j[15], j[16], j[17]], [j[24], j[25], j[26]]];
}
function frameOn(pts, dir, fov, pad = 1.25, yOff = 0) {
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (const p of pts) for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], p[i]); mx[i] = Math.max(mx[i], p[i]); }
  const c = [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2 + yOff, (mn[2] + mx[2]) / 2];
  const n = Math.hypot(dir[0], dir[1], dir[2]), d = [dir[0] / n, dir[1] / n, dir[2] / n];
  const rx = d[2], rz = -d[0], rn = Math.hypot(rx, rz) || 1;
  let hs = 0; for (const p of pts) hs = Math.max(hs, Math.abs(((p[0] - c[0]) * rx + (p[2] - c[2]) * rz) / rn));
  const tf = Math.tan(fov * DEG / 2), vs = (mx[1] - mn[1]) * Math.sqrt(1 - d[1] * d[1]) + 0.2;
  const dist = Math.max(vs / 2 / tf, hs / (tf * W / H)) * pad + 0.6;
  return look(c[0] + d[0] * dist, c[1] + d[1] * dist, c[2] + d[2] * dist, c[0], c[1], c[2], fov);
}
const BOTH = t => keyPts(heroAt(t)).concat(keyPts(doubtAt(t)));
const HERO = t => keyPts(heroAt(t));

// ---------------------------------------------------------------- shots
const HD = t => { const h = heroAt(t); return [h.x, h.y, h.z]; };
let FIN_ = null;
const FIN = () => FIN_ || (FIN_ = [[SUMMIT.x0 - 16.5, 47.6, -1.2], [SUMMIT.x0 - 14.0, 47.3, -1.0], [SUMMIT.x0 - 1.0, 44.0, 0], [SUMMIT.x0 + 0.2, 44.4, 0]]);
const SHOTS = [
  // hook
  { t0: 0, t1: 0.69, cam: t => { const h = HD(t); return look(h[0] - 1.5, h[1] + 2.9, 1.5, h[0] + 1.25, h[1] + 0.25, 0, 54); } },
  { t0: 0.69, t1: 1.30, cam: t => { const h = HD(t); return look(h[0] + 0.7, h[1] + 2.0, 1.05, h[0] + 1.75, climbY(h[0] + 1.75) + 0.05, -0.05, 46); } },
  { t0: 1.30, t1: 1.91, cam: t => frameOn(BOTH(Math.max(t, 1.75)), [0.12, 0.22, 1], 50, 1.2) },
  { t0: 1.91, t1: 2.52, cam: t => frameOn(BOTH(Math.min(t, 2.12)), [-0.25, 0.18, -1], 50, 1.25) },
  { t0: 2.52, t1: 3.13, cam: t => { const h = HD(t); return look(2.3, 0.75, 1.5, h[0], h[1] + 0.2, h[2], 58); } },
  { t0: 3.13, t1: 3.74, cam: t => look(XLAND - 0.15, 3.1, 0.75, XLAND - 0.35, 0.1, 0.05, 62) },
  { t0: 3.74, t1: 4.35, cam: t => frameOn(keyPts(doubtAt(t)), [-1, -0.18, -0.3], 46, lerp(1.45, 1.3, seg(t, 3.74, 4.35))) },
  { t0: 4.35, t1: 4.96, cam: t => lookK(t, 4.35, 4.96, [XLAND - 2.4, 0.55, 0.9], [XLAND - 2.2, 0.5, 0.85], [XLAND - 0.6, 0.3, 0.0], [XLAND - 0.6, 0.35, 0.0], 46, 42) },
  { t0: 4.96, t1: 5.57, cam: t => lookK(t, 4.96, 5.57, [2, 16, 30], [3, 16.5, 29], [34, 13, 0], [34, 13.5, 0], 52, 50, e => e) },
  // struggle
  { t0: 5.57, t1: 8.31, cam: t => frameOn(BOTH(t), [-0.1, 0.25, 1], 50, 1.35) },
  { t0: 8.31, t1: 10.4, cam: t => frameOn(BOTH(t), [0.55, 0.62, 0.6], 50, 1.3) },
  // quiet
  { t0: 10.4, t1: 12.9, cam: t => frameOn(BOTH(t), [-1, 0.16, -0.75], 44, lerp(1.5, 1.28, ease(seg(t, 10.4, 12.9)))) },
  { t0: 12.9, t1: 14.6, cam: t => lookK(t, 12.9, 14.6, [3.4, 2.3, 2.4], [1.5, 7.5, 6.0], [XSIT + 0.2, 0.95, -0.2], [20, 7.5, 0], 50, 56) },
  { t0: 14.6, t1: 17.6, cam: t => frameOn(BOTH(t), [-0.5, 0.18, 1], 44, lerp(1.3, 1.15, seg(t, 14.6, 17.6))) },
  { t0: 17.6, t1: 20.5, cam: t => frameOn(BOTH(t), [-0.35, -0.04, 1], 50, 1.3, 0.1) },
  { t0: 20.5, t1: 21.7, cam: t => frameOn(HERO(t).slice(0, 2), [-1, 0.08, 0.45], 38, lerp(1.9, 1.7, seg(t, 20.5, 21.7))) },
  { t0: 21.7, t1: T_DROP, cam: t => frameOn(BOTH(t), [-1, -0.12, -0.45], 48, 1.12) },
  // the fight
  { t0: T_DROP, t1: 23.0, cam: t => frameOn(BOTH(t), [0.05, 0.12, 1], 50, 1.15) },
  { t0: 23.0, t1: 23.89, cam: t => frameOn(BOTH(t), [0.12, 0.14, -1], 50, 1.15) },
  { t0: 23.89, t1: 24.5, cam: t => frameOn(BOTH(Math.min(t, 24.1)), [-0.42, -0.12, 1], 52, 1.15) },
  { t0: 24.5, t1: T_RUN, cam: t => frameOn(BOTH(Math.min(t, 25.3)), [0.2, 0.18, 1], 52, 1.2) },
  { t0: T_RUN, t1: 27.55, cam: t => { const h = HD(t); return look(h[0] - 2.4, h[1] + 2.4, 0.9, h[0] + 1.6, h[1] + 1.0, 0, 56); } },
  { t0: 27.55, t1: 28.77, cam: t => lookK(t, 27.55, 28.77, [18.6, 10.2, -6.4], [19.4, 10.4, -6.0], [24.0, 6.6, 0.3], [24.6, 6.9, 0.3], 48, 46) },
  { t0: 28.77, t1: 29.99, cam: t => lookK(t, 28.77, 29.99, [15.5, 13.5, -7.5], [17.0, 14.2, -7.0], [29, 10.0, 0.4], [31.5, 11.4, 0.4], 50, 50) },
  { t0: 29.99, t1: 31.2, cam: t => { const h = HD(t); return look(h[0] - 2.2, h[1] + 1.9, -0.7, h[0] + 3, h[1] + 1.2, 0, 52); } },
  { t0: 31.2, t1: T_BACK, cam: t => frameOn(BOTH(Math.min(Math.max(t, 31.45), 31.75)), [0.1, 0.12, 1], 50, 1.3) },
  // above the clouds
  { t0: T_BACK, t1: 36.0, cam: t => { const h = HD(t); const k = ease(seg(t, T_BACK, 36)); return look(h[0] - 3.0 - k * 1.2, h[1] + 0.8 + k * 0.5, -1.5 - k * 0.5, h[0] + 3, h[1] + 1.3, 0.2, 50); } },
  { t0: 36.0, t1: 38.52, hideRisers: 1, cam: t => lookK(t, 36.0, 38.52, [SUMMIT.x0 + 7.7, 45.15, 1.7], [SUMMIT.x0 + 6.9, 45.05, 1.3], [SUMMIT.x0 + 3.2, 45.75, 0], [SUMMIT.x0 + 3.2, 45.95, 0], 48, 48, e => e) },
  { t0: 38.52, t1: 41.6, cam: t => lookK(t, 38.52, 41.6, FIN()[0], FIN()[1], FIN()[2], FIN()[3], 50, 50, e => e) },
  { t0: 41.6, t1: 43, end: true, cam: t => look(FIN()[1][0], FIN()[1][1], FIN()[1][2], FIN()[3][0], FIN()[3][1], FIN()[3][2], 50) },
];

// ---------------------------------------------------------------- captions + labels
const CAPS = [
  { t0: 0.69, t1: 2.45, words: [['YOUR', 0.69], ['BIGGEST', 0.99], ['ENEMY', 1.30]] },
  { t0: 2.52, t1: 4.9, words: [['IS', 2.52], ['YOUR', 2.82], ['OWN', 3.13], ['SHADOW.', 3.43]] },
  { t0: 13.25, t1: 15.4, words: [['EVERYONE', 13.25], ['HAS', 13.65], ['ONE.', 13.95]] },
  { t0: 18.1, t1: 20.4, words: [['IT', 18.1], ['GROWS', 18.4], ['WHEN', 18.8], ['YOU', 19.1], ['STOP.', 19.4]] },
  { t0: 20.62, t1: 22.33, words: [['UNTIL', 20.62], ['YOU', 21.0], ['STAND', 21.38], ['UP.', 21.62]] },
];
const HOT = new Set(['ENEMY', 'SHADOW.', 'ONE.', 'STOP.', 'UP.']);
function drawCaption(t) {
  const c = CAPS.find(c => t >= c.t0 && t < c.t1); if (!c) return;
  const fade = 1 - seg(t, c.t1 - 0.12, c.t1);
  ctx.save(); ctx.font = '78px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const words = c.words.map(w => w[0]);
  const half = Math.ceil(words.length / 2);
  const lines = [words.slice(0, half), words.slice(half)];
  let idx = 0;
  lines.forEach((ln, li) => {
    const wFull = ln.reduce((q, wd) => q + ctx.measureText(wd).width, 0) + 22 * (ln.length - 1);
    let x = W / 2 - wFull / 2;
    for (const wd of ln) {
      const w = ctx.measureText(wd).width;
      const info = c.words[idx++];
      if (t >= info[1]) {
        const k = seg(t, info[1], info[1] + 0.1), s = 1 + 0.35 * (1 - easeOut(k));
        ctx.save(); ctx.translate(x + w / 2, 240 + li * 88); ctx.scale(s, s);
        ctx.globalAlpha = fade * (0.4 + 0.6 * k);
        ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineJoin = 'round'; ctx.strokeText(wd, 0, 0);
        ctx.fillStyle = HOT.has(wd) ? '#ff5a4e' : '#ffffff';
        ctx.fillText(wd, 0, 0); ctx.restore();
      }
      x += w + 22;
    }
  });
  ctx.restore();
}
const LABELS = [];
function queueLabel(F, t) {
  const a = F.a; if (!a.label || a.noLabel) return;
  if (t < a.lab0) return;
  const pxH = F.scale * 1.8 * (a.scale || 1);
  if (pxH < (a.small ? 70 : 55)) return;
  const W3 = F.WJ, p = proj(W3[6], W3[7] + SK.hr * (a.scale || 1) + 0.22 * (a.scale || 1), W3[8]); if (!p) return;
  LABELS.push({ x: p[0], y: p[1], txt: a.label, red: !!a.shade, k: seg(t, a.lab0, a.lab0 + 0.14), small: a.small, alpha: a.alpha === undefined ? 1 : a.alpha });
}
function drawLabels(t) {
  const cap = CAPS.find(c => t >= c.t0 && t < c.t1);
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.lineJoin = 'round';
  for (const L of LABELS) {
    const fs = L.small ? 21 : 32, s = 1 + 0.5 * (1 - easeOut(L.k));
    if (cap && L.y > 175 && L.y - fs < 385) continue;
    ctx.save(); ctx.translate(L.x, L.y); ctx.scale(s, s); ctx.globalAlpha = L.alpha * (0.3 + 0.7 * L.k);
    ctx.font = `${fs}px Anton`;
    ctx.lineWidth = L.small ? 5 : 7; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText(L.txt, 0, 0);
    ctx.fillStyle = L.red ? '#ff6a5c' : '#ffffff'; ctx.fillText(L.txt, 0, 0);
    ctx.restore();
  }
  ctx.restore(); LABELS.length = 0;
}

// ---------------------------------------------------------------- render
function sceneSpecs(t, shot) {
  const out = [];
  if (!shot.hideHero) { const h = heroAt(t); if (h) out.push(h); }
  const d = doubtAt(t); if (d) out.push(d);
  if (C.y < CLOUDY) for (const c of CLIMBERS) {
    const dx = c.x - C.x, dz = c.z - C.z, dy = c.y - C.y;
    if (dx * C.f0 + dy * C.f1 + dz * C.f2 < -2) continue;
    climberSpecs(c, t, out);
  } else if (!shot.hideRisers) riserSpecs(t, out);
  return out;
}
function drawPeople(t, specs) {
  const tiny = [], items = [];
  for (const a of specs) {
    if (a.fx) { const c = toCam([a.x, a.y, a.z]); if (c[2] > 0.2) items.push({ d: c[2] - 0.6, draw: () => drawBurst(a.x, a.y, a.z, a.age, a.seed, a.big) }); continue; }
    if (C.y > CLOUDY && (a.y || 0) < CLOUDY - 0.6 && !a.riser) continue;
    if (a.riser && a.alpha < 0.02) continue;
    const F = buildFigure(a); if (!F) continue;
    if (a.shadowFlat && F.scale * 1.8 > 22) { const sh = Object.assign({}, a, { white: 0, shade: 1, alpha: 0.5 * (a.alpha ?? 1), rim: 0, warp: flatWarp([-1, 0.12], 1.6), label: null, forceVis: false }); const FS = buildFigure(sh); if (FS) items.push({ d: FS.depth + 5, F: FS }); }
    if (F.scale * 1.8 * (a.scale || 1) < 22 && !a.warp) tiny.push(F); else items.push({ d: F.depth - 0.5, F });
  }
  lampItems(t, items);
  if (tiny.length) drawTinyBatch(tiny);
  items.sort((p, q) => q.d - p.d);
  for (const it of items) { if (it.draw) it.draw(); else { drawFigure(it.F); queueLabel(it.F, t); } }
}
function tinyExtras(list) {
  ctx.globalCompositeOperation = 'lighter';
  for (const F of list) if (F.a.eyes > 0.5) { const S = F.SJ; ctx.fillStyle = 'rgba(255,70,60,0.9)'; ctx.fillRect(S[6] - 0.8, S[7] - 0.6, 1.6, 1.2); glow(GLOW_RED, S[6], S[7], Math.max(2.5, F.scale * 0.2), 0.5); }
  ctx.globalCompositeOperation = 'source-over';
}
FLICK = t => (t > 18.2 && t < 21.6) ? 0.35 * Math.max(0, Math.sin(t * 23) * Math.sin(t * 7.1)) + 0.12 * seg(t, 18.2, 20.5) : 0;
function renderWorld(t, shot) {
  const cam = Object.assign({}, shot.cam(t));
  for (const [t0, am, d] of [[2.08, 0.04, 0.3], [3.13, 0.06, 0.45], [T_DROP, 0.04, 0.4], [G(0), 0.04, 0.3], [23.89, 0.05, 0.35], [25.11, 0.06, 0.4], [T_BREAK, 0.07, 0.5]]) { const s = shake(t, t0, am, d); cam.x += s[0]; cam.y += s[1]; cam.roll = (cam.roll || 0) + s[2] * 10; }
  setCam(cam);
  drawSky(t);
  if (C.y > CLOUDY) drawClouds(t);
  drawStairs(t);
  drawLampPools(t);
  if (C.y < CLOUDY) drawClouds(t);
  const specs = sceneSpecs(t, shot);
  // impact dust when he hits the landing
  if (t > 3.1 && t < 4.6) specs.push({ fx: 1, x: XLAND, y: 0.02, z: 0, age: 0, seed: 0 });
  drawPeople(t, specs.filter(a => !(a.fx === 1)));
  if (t > 3.1 && t < 4.6) drawImpact(XLAND, 0.02, 0.05, t - 3.13, 5);
  if (t > T_BREAK - 0.02 && t < T_BREAK + 2.6) { const dj = jointsOf(Object.assign({}, doubtAt(T_BREAK - 0.01) || {}, { warp: null })); drawBurst(dj[3], dj[4], dj[5], t - T_BREAK, 77, 1.1); }
}
function renderFrame(t) {
  const shot = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  ctx.setTransform(1.5, 0, 0, 1.5, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  renderWorld(t, shot);
  if (shot.end) renderEnd(t);
  post(t, shot);
  if (!shot.end) drawLabels(t); else LABELS.length = 0;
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
  ctx.font = '62px Anton'; ctx.fillStyle = '#ffffff'; ctx.fillText('IF YOU HAVE A SHADOW,', 0, -110);
  ctx.font = '104px Anton'; ctx.fillText("YOU'RE FACING", 0, -10);
  ctx.fillStyle = '#ffcf94'; ctx.shadowColor = 'rgba(255,190,120,0.6)'; ctx.shadowBlur = 30; ctx.fillText('THE LIGHT.', 0, 105);
  ctx.shadowBlur = 0; ctx.restore();
  if (q < 0.1) { ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - q / 0.1)})`; ctx.fillRect(0, 0, W, H); }
}
const CUTS = [0.69, 1.30, 1.91, 2.52, 3.13, 3.74, 4.35, 4.96, 5.57, 8.31, 10.4, T_DROP, 23.0, 23.89, 24.5, T_RUN, 27.55, 28.77, 29.99, 31.2, T_BACK, 36.0, 38.52];
function post(t, shot) {
  for (const tc of CUTS) { const k = (t - tc) / 0.12; if (k >= 0 && k < 1) { ctx.fillStyle = `rgba(255,236,220,${(tc === T_DROP || tc === T_BACK ? 0.45 : 0.13) * (1 - k)})`; ctx.fillRect(0, 0, W, H); } }
  // hit flashes (red)
  for (const th of [2.08, G(0), 23.89, 25.11]) { const k = (t - th) / 0.1; if (k >= 0 && k < 1) { ctx.fillStyle = `rgba(255,60,50,${0.16 * (1 - k)})`; ctx.fillRect(0, 0, W, H); } }
  { const k = (t - T_BREAK) / 0.18; if (k >= 0 && k < 1) { ctx.fillStyle = `rgba(255,240,225,${0.75 * (1 - k)})`; ctx.fillRect(0, 0, W, H); } }
  const g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.28, W / 2, H * 0.5, H * 0.78);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.045; ctx.globalCompositeOperation = 'overlay';
  const ox = (hash(Math.floor(t * 30)) * 256) | 0, oy = (hash(Math.floor(t * 30) + 7) * 256) | 0;
  for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) ctx.drawImage(GRAIN, x, y);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
