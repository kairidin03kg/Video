// You Were Never Locked In — timeline, hero, cameras, captions, sky ending
let CUR_T = 0, CUR_TAU = 0;
const KT = [[0, 1], [37.40, 1], [37.50, 0.22], [37.76, 0.22], [37.86, 1], [99, 1]];
const tauOf = t => integ(KT, t);
// flight path in story time (tau): [tau, x, y, z]
const PATH = [
  [27.80, 0, -5.6, -1.8],
  [28.05, 0, -7.54, -1.95],
  [28.55, 0.6, -9.0, -4.2],
  [29.41, 1.7, -8.6, -7.6],
  [30.63, -1.7, -7.8, -13.0],
  [31.85, 1.7, -8.4, -18.4],
  [33.07, -1.7, -7.2, -23.8],
  [34.29, 1.7, -6.4, -29.2],
  [35.51, -1.7, -6.9, -34.6],
  [36.73, 1.6, -5.6, -38.6],
  [37.40, 1.4, -5.1, -40.3],
  [38.30, 1.0, -4.0, -43.2],
  [39.30, -0.8, -0.6, -44.8],
  [40.50, 0.2, 3.8, -45.2],
  [41.80, 1.0, 8.6, -44.4],
  [43.20, -0.6, 13.8, -44.8],
  [44.60, 0.3, 19.4, -45.0],
  [46.70, 0, 28, -45.0],
  [48.00, 0, 34, -45.0],
];
function pathAt(tau) {
  const Pn = PATH; let i = 1;
  while (i < Pn.length - 2 && tau > Pn[i + 1][0]) i++;
  const p0 = Pn[i - 1], p1 = Pn[i], p2 = Pn[i + 1], p3 = Pn[Math.min(i + 2, Pn.length - 1)];
  const dt = p2[0] - p1[0], u = clamp((tau - p1[0]) / dt), u2 = u * u, u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  const o = [];
  for (let k = 1; k <= 3; k++) { const m1 = (p2[k] - p0[k]) / (p2[0] - p0[0]), m2 = (p3[k] - p1[k]) / ((p3[0] - p1[0]) || 1); o.push(h00 * p1[k] + h10 * dt * m1 + h01 * p2[k] + h11 * dt * m2); }
  return o;
}
const velAt = tau => vscl(vsub(pathAt(tau + 0.03), pathAt(tau - 0.03)), 1 / 0.06);
const accAt = tau => vscl(vsub(velAt(tau + 0.08), velAt(tau - 0.08)), 1 / 0.16);

function initScene() {
  initWorld();
  DOOR_OVR.set(HERO_C.id, t => 105 * ease(seg(t, 23.15, 23.8)));
  DOOR_OVR.set(UNL_C.id, t => 16 * easeOut(seg(t, 9.6, 10.9)));
  const samples = []; for (let tau = 28.05; tau <= 46.7; tau += 0.04) samples.push([tau, pathAt(tau)]);
  for (const c of CAGES) {
    if (c.hero) continue;
    let best = 99;
    for (const [tau, p] of samples) { if (Math.abs(p[2] - c.z) > 3 || Math.abs(p[0] - c.x) > 3) continue; const yy = clamp(p[1], c.y0, c.y0 + 2.5); best = Math.min(best, Math.hypot(p[0] - c.x, p[1] - yy, p[2] - c.z) - CR); }
    if (best < 0.45) c.gone = true;
  }
  for (const c of CAGES) {
    if (c.hero || c.gone || c.z > 4 || c.z < -50 || Math.abs(c.x) > 7.5) continue;
    const cy = c.y0 + 1.0; let best = 99, bt = 0;
    for (const [tau, p] of samples) { const d = Math.hypot(p[0] - c.x, p[1] - cy, p[2] - c.z); if (d < best) { best = d; bt = tau; } }
    if (best < 4.4) { c.tPass = bt; c.passD = best; if (!DOOR_OVR.has(c.id)) DOOR_OVR.set(c.id, t => (40 + 60 * (1 - best / 4.4)) * easeOut(seg(tauOf(t), bt + 0.05, bt + 0.9))); }
  }
  initSky();
}

// ---------------------------------------------------------------- hero in the cage
const H0 = [0.05, 0, -0.05];
const SIT_H = P({ lean: 18, neck: 30, lt: 126, lk: 106, rt: 118, rk: 98, lsa: 40, rsa: 40, lea: 40, rea: 40, lab: 12, rab: 12, ground: 1 });
const TIE = [0.63, 0.87, 0.33], TIE_L = [0.64, 0.7, 0.22];
const PERCH = [0.66, 2.05, -0.56], CATCH = [0.42, 1.16, -0.34];
const WP = (ad, r, y) => [r * Math.cos(ad * DEG), y, r * Math.sin(ad * DEG)];
function staticWing(which) {
  const a0 = which === 'A' ? 80 : 27, a1 = which === 'A' ? 35 : -18;
  return { lead: [WP(a0, 0.74, 0.06), WP(a0, 0.7, 0.56), WP(a0, 0.67, 1.06), WP(a0, 0.63, 1.62)], trail: vnrm(vsub(WP(a1, 0.72, 0), WP(a0, 0.72, 0))), fold: 0 };
}
const HN_KEYS = [[0, 5, 30], [15.85, 5, 30], [16.35, -22, -42], [16.62, -22, -42], [17.25, -10, 10], [17.38, -10, 10], [17.75, 5, 28], [18.35, 5, 26], [19.1, -40, -6], [19.45, -72, 18], [20.45, -72, 18], [21.2, -90, 8], [99, -90, 8]];
function keyed(K, t) {
  if (t <= K[0][0]) return K[0].slice(1);
  for (let i = 0; i < K.length - 1; i++) if (t < K[i + 1][0]) { const k = ease(seg(t, K[i][0], K[i + 1][0])); return K[i].slice(1).map((v, j) => lerp(v, K[i + 1][j + 1], k)); }
  return K[K.length - 1].slice(1);
}
function bez(a, b, c, k) { return L3(L3(a, b, k), L3(b, c, k), k); }
function birdAt(t) {
  if (t < 15.62 || t > 19.6) return null;
  if (t < 16.38) {
    const k = easeOut(seg(t, 15.62, 16.38)), S = [-3.2, 3.3, -1.4], M = [-1.0, 2.75, -1.3];
    const p = bez(S, M, PERCH, k), q = bez(S, M, PERCH, Math.min(1, k + 0.02)), h = Math.atan2(q[2] - p[2], q[0] - p[0]) / DEG;
    return { p, h: k > 0.97 ? 140 : h, flap: k > 0.88 ? 1.2 + 0.3 * Math.sin(t * 40) : Math.sin(t * 28) * 1.1 };
  }
  if (t < 18.05) return { p: [PERCH[0], PERCH[1] + 0.03, PERCH[2]], h: 172 + 10 * Math.sin(t * 2.2), flap: 0, perch: 1 };
  const k = easeIn(seg(t, 18.05, 19.55)), M = [2.6, 3.5, -1.6], E = [6.8, 1.0, -7.8];
  const p = bez(PERCH, M, E, k), q = bez(PERCH, M, E, Math.min(1, k + 0.02)), h = Math.atan2(q[2] - p[2], q[0] - p[0]) / DEG;
  return { p, h, flap: Math.sin(t * 30) * 1.1 };
}
function featherFalling(t) {
  if (t < 16.6 || t > 17.27) return null;
  const k = seg(t, 16.6, 17.27), a = [PERCH[0] - 0.04, PERCH[1] - 0.08, PERCH[2] + 0.04];
  const p = L3(a, CATCH, ease(k)); p[0] += 0.08 * Math.sin(k * 9); p[2] += 0.05 * Math.cos(k * 7);
  return { p, rot: 0.7 * Math.sin(k * 8) };
}
function heroCage(t) {
  const [hh, nk] = keyed(HN_KEYS, t);
  const sp = { x: H0[0], y: 0, z: H0[2], h: hh, col: SILVER, noLod: 1, noShadow: 1, pose: Object.assign({}, SIT_H, { neck: nk }) };
  let wR = 1, wL = 1, R = TIE, Lh = TIE_L;
  const jig = (a, s) => [a[0] + 0.02 * Math.sin(t * 7 + s), a[1] + 0.03 * Math.sin(t * 9 + s), a[2]];
  if (t < 15.85) { R = jig(TIE, 0); Lh = jig(TIE_L, 2); }
  else if (t < 18.6) {
    wR = 1 - ease(seg(t, 15.85, 16.15)); wL = wR; R = TIE; Lh = TIE_L;
    const f = featherFalling(t);
    if (t > 16.95 && t < 17.27) { wR = ease(seg(t, 16.95, 17.15)); R = f ? f.p : CATCH; }
    else if (t >= 17.27 && t < 18.3) { wR = 1; R = t < 17.38 ? CATCH : (t < 17.9 ? L3(CATCH, TIE, ease(seg(t, 17.38, 17.9))) : jig(TIE, 0)); }
    else if (t >= 18.3) { wR = 1 - ease(seg(t, 18.3, 18.6)); R = TIE; }
    if (t > 17.8 && t < 18.6) { wL = ease(seg(t, 17.8, 18.0)) * (1 - ease(seg(t, 18.3, 18.6))); Lh = jig(TIE_L, 2); }
  } else { wR = 0; wL = 0; }
  // stand, take the wings, step, open the door, walk to the edge
  if (t > 20.45) {
    const k = ease(seg(t, 20.45, 21.2));
    sp.pose = blend(sp.pose, Object.assign({}, STAND, { neck: nk }), k);
  }
  if (t > 21.3 && t < 22.35) { const a = Math.sin(seg(t, 21.3, 22.35) * Math.PI); sp.pose = Object.assign({}, sp.pose, { lab: lerp(sp.pose.lab, 40, a), rab: lerp(sp.pose.rab, 40, a), lsa: lerp(sp.pose.lsa, 20, a), rsa: lerp(sp.pose.rsa, 20, a) }); }
  if (t > 22.35 && t < 23.0) { const k = seg(t, 22.35, 22.95); sp.z = lerp(H0[2], -0.25, ease(k)); sp.pose = blend(sp.pose, walkPose(k * 0.9), Math.sin(k * Math.PI) * 0.8); sp.pose.neck = lerp(8, 30, Math.sin(k * Math.PI)); }
  if (t >= 23.0) sp.z = -0.25;
  if (t >= 23.0 && t < 23.7) {
    const X = doorXform(HERO_C, doorAngle(HERO_C, t)), Lt = X([CR * Math.cos(-62.5 * DEG) - 0.05, 1.0, CR * Math.sin(-62.5 * DEG) + 0.05]);
    wR = ease(seg(t, 23.0, 23.15)) * (1 - ease(seg(t, 23.45, 23.7))); R = Lt;
  }
  if (t >= 23.62) {
    const k = seg(t, 23.62, 24.5);
    sp.x = lerp(H0[0], 0.0, k); sp.z = lerp(-0.25, -0.72, ease(k)); sp.h = -90;
    sp.pose = blend(Object.assign({}, STAND, { neck: 8 }), walkPose(k * 1.6), Math.sin(k * Math.PI));
  }
  if (t >= 24.5) {
    const k = ease(seg(t, 24.5, 25.0));
    sp.pose = blend(STAND, P(Object.assign({}, STAND, { lab: 26, rab: 26, lsa: 8, rsa: 8, neck: 40 })), k);
    if (t > 25.5) sp.pose = Object.assign({}, sp.pose, { lean: 30 * ease(seg(t, 25.5, 25.85)), neck: 40 - 20 * seg(t, 25.5, 25.85) });
  }
  sp.ik = { R, L: Lh, wR, wL, poleR: [0, -1, 0.6], poleL: [0, -1, -0.6] };
  return sp;
}
function fallSpec(t) {
  const dt = t - 25.85;
  const sp = { x: 0, y: 0.93 - 1.75 * dt * dt, z: -0.72 - 0.55 * dt, h: -90, col: SILVER, noLod: 1, noShadow: 1 };
  const k = ease(seg(t, 25.85, 26.9)), o = ease(seg(t, 27.78, 28.05));
  sp.pose = P({ ground: 0, lean: 30 * (1 - k), rot: 50 * k + 20 * o, neck: lerp(20, -20, k) - 15 * o, lt: 6, lk: 14, rt: -6, rk: 22, lsa: 4, rsa: 4, lea: 10, rea: 10, lab: lerp(8, 86, o), rab: lerp(8, 86, o) });
  return sp;
}
function flapA(tau) {
  if (tau < 28.6) return 1;
  if (tau < 37.3) return 0.55;
  if (tau < 37.9) return 0.25;
  if (tau < 44.6) return 1;
  return 0.35;
}
function flightSpec(t, tau) {
  const p = pathAt(tau), v = velAt(tau), a = accAt(tau);
  const hs = Math.max(0.3, Math.hypot(v[0], v[2]));
  const h = Math.atan2(v[2], v[0]) / DEG, climb = Math.atan2(v[1], hs) / DEG;
  const fwd = [v[0] / hs, 0, v[2] / hs], right = [-fwd[2], 0, fwd[0]];
  const bank = clamp(Math.atan2(a[0] * right[0] + a[2] * right[2], 9.8) / DEG, -45, 45);
  const ph = 2 * Math.PI * (tau - 29.408) / 0.6105, A = flapA(tau), fl = Math.sin(ph);
  let rot = clamp(90 - climb - 12, 8, 100);
  const sp = { x: p[0], y: p[1] - 0.05 * A * fl, z: p[2], h, col: WHITE, white: 1, glow: 0.55, noLod: 1, noShadow: 1 };
  sp.pose = P({ ground: 0, rot, side: bank, neck: rot > 45 ? -38 : -12, lt: 3, lk: 8, rt: -3, rk: 14, lsa: 5 * A * Math.cos(ph), rsa: 5 * A * Math.cos(ph), lea: 4, rea: 4, lab: 84 + 24 * A * fl, rab: 84 + 24 * A * fl });
  // blend out of the fall
  if (t < 28.4) {
    const f = fallSpec(Math.min(t, 28.05)), k = ease(seg(t, 28.05, 28.4));
    let dh = h - f.h; while (dh > 180) dh -= 360; while (dh < -180) dh += 360;
    sp.h = f.h + dh * k; sp.pose = blend(f.pose, sp.pose, k); sp.pose.ground = 0;
    sp.col = mix(SILVER, WHITE, k); sp.white = k;
  }
  return sp;
}
function heroSpec(t, tau) { return t < 25.85 ? heroCage(t) : t < 28.05 ? fallSpec(t) : flightSpec(t, tau); }
// draw the hero with wings (far wing, body, near wing)
function drawHero(F, t, opt = {}) {
  if (!F) return;
  const morph = t < 21.4 ? 0 : t < 22.15 ? ease(seg(t, 21.4, 22.15)) : 1;
  const flying = t >= 28.05, wl = flying ? 1.15 : 1;
  const wings = [];
  if (morph > 0) {
    for (const [side, st] of [['L', 'B'], ['R', 'A']]) {
      const aw = armWing(F, side), sw = staticWing(st);
      const lead = morph >= 1 ? aw.lead : aw.lead.map((p, i) => L3(sw.lead[i], p, morph));
      const trail = morph >= 1 ? aw.trail : vnrm(L3(sw.trail, aw.trail, morph));
      const hj = side === 'L' ? 11 : 14;
      wings.push({ lead, trail, fold: aw.fold * morph, depth: F.SJ[hj * 3 + 2] });
    }
  }
  wings.sort((p, q) => q.depth - p.depth);
  const wo = { len: wl, glow: flying ? 0.22 : (morph > 0 && morph < 1 ? 0.6 : 0.08), t, ruffle: (t > 24.5 && t < 25.9) ? 0.07 : (flying ? 0.02 : 0), noFog: opt.noFog, warm: opt.warm };
  if (wings[0]) drawWing(wings[0].lead, wings[0].trail, Object.assign({ fold: wings[0].fold }, wo));
  drawFigure(F);
  if (wings[1]) drawWing(wings[1].lead, wings[1].trail, Object.assign({ fold: wings[1].fold }, wo));
  if (morph > 0 && morph < 1) additive(() => { for (const w of wings) for (const p of w.lead) { const q = proj(p[0], p[1], p[2]); if (q) glow(GLOW_W, q[0], q[1], C.f / q[2] * 0.35, 0.5 * Math.sin(morph * Math.PI)); } });
}
const PILE = [[0.35, 0.03, 0.45, 0.4], [0.5, 0.03, 0.05, -0.5], [0.25, 0.03, 0.62, 1.2], [-0.2, 0.03, 0.55, 0.2], [0.55, 0.03, -0.3, 2.2], [0.15, 0.03, 0.35, -1.0]];
function heroInterior(c, d, t, HF) {
  for (const f of PILE) drawFeather([f[0], f[1], f[2]], f[3], 0.055, 0.9);
  const morph = t < 21.4 ? 0 : t < 22.15 ? ease(seg(t, 21.4, 22.15)) : 1;
  if (morph <= 0) {
    const A = staticWing('A'), Bw = staticWing('B');
    const done = t >= 18.3;
    drawWing(A.lead, A.trail, { frame: 1, t });
    drawWing(Bw.lead, Bw.trail, { frame: 1, t, miss: done ? null : new Set([5]), glow: done ? 0.7 * (1 - seg(t, 18.3, 19.2)) : 0 });
    if (done && t < 18.9) additive(() => { const q = proj(TIE[0], TIE[1], TIE[2]); if (q) { glow(GLOW_W, q[0], q[1], C.f / q[2] * (0.3 + 1.2 * seg(t, 18.3, 18.6)), 0.9 * (1 - seg(t, 18.3, 18.9))); } });
  }
  if (t < 25.85 && HF) drawHero(HF, t);
  const f = featherFalling(t);
  if (f) drawFeather(f.p, f.rot, 0.075);
  if (HF && t >= 17.27 && t < 18.3) { const J = HF.WJ; drawFeather([J[42], J[43] + 0.04, J[44]], 0.4, 0.075); }
}

// ---------------------------------------------------------------- watching + people
function watchOf(c, t, tau, HH) {
  if (!HH) return null;
  let w = 0;
  if (t > 21.9 && t < 30.5) {
    const d0 = Math.hypot(c.x - HERO_C.x, c.y0 - HERO_C.y0, c.z - HERO_C.z);
    if (d0 < 9) w = ease(seg(t, 22.0 + d0 * 0.05, 22.5 + d0 * 0.05)) * (1 - seg(t, 29.2, 30.2));
  }
  if (t > 28.05) {
    const d = Math.hypot(c.x - HH[0], c.y0 + 1 - HH[1], c.z - HH[2]);
    w = Math.max(w, clamp((10 - d) / 3));
    if (c.passD < 5 && tau > c.tPass) w = Math.max(w, 1 - seg(tau, c.tPass + 1.6, c.tPass + 3.4));
  }
  if (c.child && t > 36.4) w = Math.max(w, ease(seg(t, 36.5, 37.1)));
  return w > 0.001 ? { w, T: HH } : null;
}
function personInterior(c, d, t, tau, HH) {
  if (!c.occ) return;
  const sp = personSpec(c, t, watchOf(c, t, tau, HH));
  const F = buildFigure(sp); if (!F) return;
  if (d < 20) { drawFigure(F); drawPhone(F, sp, d); }
  else { drawTinyFigure(F, d); if (sp.phone) { const q = proj(sp.phone.p[0], sp.phone.p[1], sp.phone.p[2]); if (q) additive(() => glow(GLOW_BLUE, q[0], q[1], C.f / q[2] * 0.25, 0.5 * (1 - fogK(d) * 0.7))); } }
  // food package sliding down the chain (FED.)
  if (t > c.pkg - 0.6 && t < 8.9) {
    const hr = sp.h * DEG, fx = Math.cos(hr), fz = Math.sin(hr);
    const lap = c.stand ? [c.x + fx * 0.3, c.y0 + 0.08, c.z + fz * 0.3] : [c.x + fx * 0.22, c.y0 + 0.3, c.z + fz * 0.22];
    const k = seg(t, c.pkg - 0.6, c.pkg), top = [c.x, c.y0 + HD + 3.0, c.z];
    const p = k < 1 ? L3(top, lap, easeIn(k)) : lap;
    drawPackage(p, d, 1);
    if (t > c.pkg && t < c.pkg + 0.3) { const q = proj(lap[0], lap[1], lap[2]); if (q) additive(() => glow(GLOW_G, q[0], q[1], C.f / q[2] * 0.8, 0.8 * (1 - seg(t, c.pkg, c.pkg + 0.3)))); }
  }
}

// ---------------------------------------------------------------- world render
const SKYHOLE = [0, 46, -45];
function drawSkyHole(t, lk) {
  const vis = seg(t, 36.8, 40.5);
  if (vis <= 0) return;
  const p = proj(SKYHOLE[0], SKYHOLE[1], SKYHOLE[2]);
  if (p) {
    const r = C.f / p[2];
    additive(() => { glow(GLOW_WARM, p[0], p[1], r * 30, 0.6 * vis); glow(GLOW_W, p[0], p[1], r * 12, 0.95 * vis); glow(GLOW_W, p[0], p[1], r * 5, vis); });
  }
  // god rays falling through the cage forest
  additive(() => {
    for (let k = 0; k < 9; k++) {
      const a = k / 9 * Math.PI * 2 + 0.3, ox = Math.cos(a) * 3.5, oz = Math.sin(a) * 3.5, w = 0.6 + hash(k) * 0.9;
      const top = [SKYHOLE[0] + ox, SKYHOLE[1], SKYHOLE[2] + oz], bot = [ox * 2.4, -30, SKYHOLE[2] + oz * 2.4];
      const s = clipPoly([[top[0] - w, top[1], top[2]], [top[0] + w, top[1], top[2]], [bot[0] + w * 2.5, bot[1], bot[2]], [bot[0] - w * 2.5, bot[1], bot[2]]]);
      if (s.length < 3) continue;
      pathPoly(s); ctx.fillStyle = `rgba(255,240,215,${0.035 * vis})`; ctx.fill();
    }
  });
}
let OCC = [];
function occAlpha(c) {
  if (c.child) return 1;
  let a = 1;
  for (const T of OCC) {
    const cx = c.x, cy = c.y0 + 1.1, cz = c.z, vx = T[0] - C.x, vy = T[1] - C.y, vz = T[2] - C.z, L2 = vx * vx + vy * vy + vz * vz;
    const u = ((cx - C.x) * vx + (cy - C.y) * vy + (cz - C.z) * vz) / L2;
    if (u <= 0 || u >= 0.97) continue;
    const px = C.x + vx * u - cx, py = C.y + vy * u - cy, pz = C.z + vz * u - cz;
    const dh = Math.hypot(px, pz) - CR, dv = Math.abs(py) - 1.35;
    a = Math.min(a, clamp((Math.max(dh, dv) + 0.15) / 0.55));
  }
  return a;
}
function renderWorld(t, tau, extra, HH, HF) {
  const lightK = seg(t, 37.9, 46.9) * clamp((C.y + 6) / 26);
  FOG.col = mix([8, 8, 15], [120, 110, 122], lightK * 0.6); FOG.dens = 0.05 - 0.02 * lightK;
  const hz = horizonY();
  const g = ctx.createLinearGradient(0, hz - 1100, 0, hz + 1100);
  g.addColorStop(0, rgb(mix([14, 13, 26], [255, 244, 225], lightK * 0.8))); g.addColorStop(0.5, rgb(mix([9, 9, 17], [140, 128, 140], lightK * 0.6))); g.addColorStop(1, rgb(mix([2, 2, 5], [30, 28, 40], lightK * 0.5)));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  drawSkyHole(t, lightK);
  // cull + LOD
  const far = [], items = extra.slice();
  for (const c of CAGES) {
    if (c.gone) continue;
    const cy = c.y0 + 1.2, dx = c.x - C.x, dy = cy - C.y, dz = c.z - C.z;
    const zc = dx * C.f0 + dy * C.f1 + dz * C.f2;
    if (zc < -1.6) continue;
    const d = Math.hypot(dx, dy, dz);
    if (d > 62 || d < 0.95) continue;
    if (zc > 0.4) {
      const k = C.f / zc, sx = W / 2 + (dx * C.r0 + dy * C.r1 + dz * C.r2) * k, sy = H / 2 - (dx * C.u0 + dy * C.u1 + dz * C.u2) * k, m = 2.0 * k;
      if (sx < -m || sx > W + m || sy < -m || sy > H + m) continue;
    }
    const oa = OCC.length && d < 22 ? occAlpha(c) : 1;
    if (oa < 0.05) continue;
    if (d < 21) items.push({ d, c, lod: 2, oa }); else if (d < 40) { if (oa > 0.5) items.push({ d, c, lod: 1 }); } else far.push({ d, c });
  }
  far.sort((a, b) => b.d - a.d);
  additive(() => { for (const { d, c } of far) { const p = proj(c.x, c.y0 + HB - 0.1, c.z); if (p) glow(GLOW_WARM, p[0], p[1], C.f / p[2] * 1.3, 0.55 * (1 - fogK(d) * 0.75)); } });
  for (const { d, c } of far) { const p = proj(c.x, c.y0 + 0.9, c.z); if (p) { const s = C.f / p[2]; ctx.fillStyle = rgba(fogC([30, 26, 24], d), 0.9); ctx.fillRect(p[0] - s * 0.5, p[1] - s * 0.9, s, s * 1.9 > 1 ? s * 0.04 + 0.6 : 0.6); } }
  // dust motes
  for (let k = 0; k < 70; k++) {
    const x = C.x + (hash(k * 1.3) - 0.5) * 16, y = C.y + (hash(k * 2.7) - 0.5) * 10 + Math.sin(t * 0.3 + k) * 0.3, z = C.z + (hash(k * 3.9) - 0.5) * 16;
    const q = proj(x, y, z); if (!q || q[2] > 9) continue; const s = Math.max(0.8, C.f / q[2] * 0.008);
    ctx.fillStyle = `rgba(255,220,170,${0.35 * (1 - q[2] / 9)})`; ctx.fillRect(q[0], q[1], s, s);
  }
  items.sort((a, b) => b.d - a.d);
  for (const it of items) {
    if (it.fn) { it.fn(); continue; }
    const c = it.c;
    const interior = (cc, dd) => cc.hero ? heroInterior(cc, dd, t, HF) : personInterior(cc, dd, t, tau, HH);
    if (it.lod === 2) drawCageFull(c, t, it.d, Math.min(it.oa, c.child ? 1 : clamp((it.d - 0.95) / 0.7)), interior);
    else drawCageMid(c, t, it.d, interior);
  }
}

// ---------------------------------------------------------------- cameras
function chaseCam(tau, back, up, right, ahead, lookUp, fov) {
  const p = pathAt(tau), pa = pathAt(tau + 0.35), pb = pathAt(tau - 0.35);
  let f = vsub(pa, pb); f[1] *= 0.3; f = vnrm(f);
  const r = vnrm([-f[2], 0, f[0]]);
  const cp = vadd(p, vadd(vscl(f, -back), vadd([0, up, 0], vscl(r, right))));
  const q = vadd(pathAt(tau + ahead), [0, lookUp, 0]);
  return look(cp[0], cp[1], cp[2], q[0], q[1], q[2], fov);
}
const CAMK_B = [[15.62, 0.5, 1.4, -2.2, 0.26, 1.38, -0.1, 52], [16.2, 0.45, 1.36, -2.25, 0.4, 1.72, -0.4, 54], [16.75, 0.45, 1.36, -2.2, 0.4, 1.7, -0.4, 54], [17.3, 0.42, 1.38, -2.0, 0.35, 1.25, -0.2, 50], [18.3, 0.4, 1.4, -1.85, 0.32, 1.15, -0.05, 48], [18.7, 0.42, 1.4, -1.95, 0.42, 1.45, -0.25, 52], [19.55, 0.5, 1.36, -2.1, 0.9, 1.9, -0.6, 54]];
function camAt(t, tau) {
  let cam;
  if (t < 2.95) {
    const c = HOOK_C, k = easeOut3(seg(t, 0.3, 2.4));
    const x = c.x - 0.05 - 1.7 * ease(seg(k, 0, 0.3)), y = c.y0 + 1.5 + 2.2 * k, z = c.z - 2.35 - 9.9 * k - 0.12 * seg(t, 0, 0.3);
    const q = L3([c.x - 0.04, c.y0 + 1.32, c.z], [c.x - 0.8, c.y0 + 0.3, c.z + 6], k);
    cam = look(x, y, z, q[0], q[1], q[2], lerp(40, 56, k));
  } else if (t < 5.6) {
    const k = seg(t, 2.95, 5.6);
    cam = look(1.7, 1.5, -24.5 + 2.6 * k, 1.75, 0.3, -9, 50);
  } else if (t < 8.9) {
    const c = ENT_C, k = seg(t, 5.6, 8.9);
    cam = lookK(t, 5.6, 8.9, [c.x + 2.0, c.y0 + 1.75, c.z - 2.35], [c.x + 1.45, c.y0 + 1.45, c.z - 2.0], [c.x - 0.05, c.y0 + 0.82, c.z], [c.x - 0.02, c.y0 + 0.8, c.z], 46, 42, x => x);
  } else if (t < 11.2) {
    const c = UNL_C, a = c.door + DW, out = [Math.cos(a), 0, Math.sin(a)], tg = [-Math.sin(a), 0, Math.cos(a)];
    const L = [c.x + (CR + 0.03) * out[0], c.y0 + 0.93, c.z + (CR + 0.03) * out[2]];
    const p0 = vadd(L, vadd(vscl(out, 0.75), vadd(vscl(tg, 0.24), [0, 0.14, 0]))), p1 = vadd(L, vadd(vscl(out, 0.5), vadd(vscl(tg, 0.14), [0, 0.07, 0])));
    const q0 = vadd(L, vscl(tg, -0.06)), q1 = vadd(L, vscl(tg, -0.03));
    cam = lookK(t, 8.9, 11.2, p0, p1, q0, q1, 42, 40, x => x);
  } else if (t < 14.1) {
    cam = lookK(t, 11.2, 14.1, [-1.7, 2.3, -12.5], [-1.0, 1.65, -3.7], [-0.6, 1.0, -4.5], [0.15, 1.05, 0], 50, 50);
  } else if (t < 15.62) {
    cam = lookK(t, 14.1, 15.62, [-1.0, 1.65, -3.7], [0.45, 1.45, -2.2], [0.15, 1.05, 0], [0.25, 1.0, 0.05], 50, 48);
  } else if (t < 19.55) {
    const k = keyed(CAMK_B, t);
    cam = look(k[0], k[1], k[2], k[3], k[4], k[5], k[6]);
  } else if (t < 20.45) {
    cam = lookK(t, 19.55, 20.45, [0.05, 1.5, -1.0], [0.08, 1.32, -1.12], [0.15, -9, -2.8], [0.2, -9, -3.1], 60, 58, x => x); cam.roll = 3 + 2 * seg(t, 19.55, 20.45);
  } else if (t < 23.0) {
    cam = lookK(t, 20.45, 23.0, [-1.75, 1.6, -3.5], [-1.4, 1.55, -3.05], [0.2, 1.0, 0], [0.2, 1.05, -0.1], 52, 50, x => x);
  } else if (t < 24.35) {
    cam = lookK(t, 23.0, 24.35, [1.05, 1.35, -3.75], [0.85, 1.3, -3.3], [-0.1, 1.05, -0.5], [-0.05, 1.0, -0.6], 50, 48, x => x);
  } else if (t < 25.45) {
    cam = lookK(t, 24.35, 25.45, [0.85, -0.9, -3.4], [0.75, -0.75, -3.1], [0.0, 0.85, -0.7], [0.0, 0.9, -0.72], 52, 50, x => x);
  } else if (t < 27.0) {
    const s = t < 25.85 ? heroCage(t) : fallSpec(t);
    cam = look(0.75, 2.5, -2.45, 0, Math.min(0.75, s.y + 0.2), s.z - 0.15, 54);
  } else if (t < 28.05) {
    const s = fallSpec(t);
    cam = look(0.75, s.y - 2.7, s.z - 1.55, 0, s.y + 0.25, s.z, 56);
  } else if (t < G(0)) cam = chaseCam(tau, 3.0, -1.0, 1.2, 0.3, 0.2, 56);
  else if (t < G(2)) cam = chaseCam(tau, 3.9, 1.3, -0.7, 0.45, 0, 52);
  else if (t < G(4)) cam = chaseCam(tau, 0.3, 0.3, 3.8, 0.05, 0, 50);
  else if (t < G(6)) cam = chaseCam(tau, -4.2, 0.6, 0.6, -0.1, 0, 50);
  else if (t < G(8)) cam = chaseCam(tau, 3.7, 0.7, 0.9, 0.45, 0, 52);
  else if (t < G(10)) cam = chaseCam(tau, 1.4, 2.4, -4.6, 0.2, -0.4, 50);
  else if (t < G(12)) cam = chaseCam(tau, -3.8, -0.9, -0.9, -0.1, 0.25, 50);
  else if (t < 37.86) {
    const p = pathAt(tau), ch = [CHILD_C.x - 0.3, CHILD_C.y0 + 0.8, CHILD_C.z], m = L3(p, ch, 0.32), k = ease(seg(t, G(12), 37.8));
    cam = look(lerp(5.9, 5.5, k), lerp(-4.2, -4.4, k), lerp(-41.9, -41.5, k), m[0], m[1] + 0.15, m[2], lerp(50, 44, k));
  } else if (t < 40.2) { const p = pathAt(tau); cam = look(p[0] + 0.9, p[1] - 3.2, p[2] + 1.0, p[0], p[1] + 1.8, p[2], 56); }
  else if (t < 42.6) { const p = pathAt(tau); cam = look(p[0] + 4.3, p[1] - 0.8, p[2] + 2.0, p[0], p[1] + 0.9, p[2], 52); }
  else if (t < 44.6) { const p = pathAt(tau); cam = look(p[0] + 0.6, p[1] + 4.2, p[2] + 1.2, p[0], p[1] - 0.5, p[2], 54); }
  else { const p = pathAt(tau); cam = look(p[0] + 0.3, p[1] - 2.6, p[2] + 1.2, p[0], p[1] + 5, p[2] - 0.3, 54); }
  if (t < 2.95) for (let n = 1; n < 10; n++) { const s = shake(t, B(n * 2), 0.012, 0.22); cam.x += s[0]; cam.y += s[1]; }
  for (const [t0, a, dur] of [[T_DROP, 0.16, 0.6], [T_BRKE, 0.05, 0.4]]) { const s = shake(t, t0, a, dur); cam.x += s[0]; cam.y += s[1]; cam.roll = (cam.roll || 0) + s[2] * 25; }
  return cam;
}

// ---------------------------------------------------------------- captions + post
function caption(text, t, t0, t1, y = 300, size = 46) {
  if (t < t0 || t > t1) return;
  ctx.save(); ctx.font = `800 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const sp = size * 0.16, chars = [...text];
  const widths = chars.map(c => ctx.measureText(c).width), total = widths.reduce((a, b) => a + b, 0) + sp * (chars.length - 1);
  let x = W / 2 - total / 2;
  const out = ease(seg(t, t1 - 0.3, t1));
  chars.forEach((c, i) => {
    const k = easeOut3(seg(t, t0 + i * 0.03, t0 + i * 0.03 + 0.28));
    ctx.globalAlpha = k * (1 - out);
    ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 14; ctx.fillStyle = '#ffffff';
    ctx.fillText(c, x + widths[i] / 2, y + (1 - k) * 18 - out * 10);
    x += widths[i] + sp;
  });
  ctx.restore();
}
function post(t) {
  for (const [tc, a] of [[T_DROP, 0.85], [T_BRKE, 0.2]]) { const k = (t - tc) / 0.16; if (k >= 0 && k < 1) { ctx.fillStyle = `rgba(255,255,255,${a * (1 - k)})`; ctx.fillRect(0, 0, W, H); } }
  const g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H * 0.5, H * 0.8);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.04; ctx.globalCompositeOperation = 'overlay';
  const ox = (hash(Math.floor(t * 30)) * 256) | 0, oy = (hash(Math.floor(t * 30) + 7) * 256) | 0;
  for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) ctx.drawImage(GRAIN, x, y);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}

// ---------------------------------------------------------------- frame
const BURST = []; for (let i = 0; i < 26; i++) BURST.push([hash(i * 1.1) * 6.28, hash(i * 2.3) * 2 - 1, 1.2 + hash(i * 3.7) * 2.2, hash(i * 4.9) * 6.28]);
function renderFrame(t) {
  CUR_T = t; const tau = tauOf(t); CUR_TAU = tau;
  if (t >= T_WHITE && t < T_SKY) { ctx.fillStyle = '#fffcf4'; ctx.fillRect(0, 0, W, H); return; }
  if (t >= T_SKY) { renderSky(t); post(t); return; }
  setCam(camAt(t, tau));
  const sp = heroSpec(t, tau);
  const HF = buildFigure(sp);
  const HH = HF ? [HF.WJ[6], HF.WJ[7], HF.WJ[8]] : (t > 25.85 ? [sp.x, sp.y + 0.5, sp.z] : null);
  OCC = [];
  if (t >= 25.85 && HF) OCC.push([HF.WJ[0], HF.WJ[1], HF.WJ[2]]);
  if (t > 36.2 && t < 38.2) OCC.push([CHILD_C.x - 0.4, CHILD_C.y0 + 0.8, CHILD_C.z]);
  const extra = [];
  if (t >= 25.85 && HF) extra.push({ d: dist3(sp.x, sp.y, sp.z), fn: () => drawHero(HF, t) });
  const b = birdAt(t);
  if (b) extra.push({ d: dist3(b.p[0], b.p[1], b.p[2]) - 0.05, fn: () => drawBird(b.p, b.h, b.flap, 1.0, { glow: 0.6, perch: b.perch }) });
  if (t >= T_DROP && t < T_DROP + 1.4) {
    const o = pathAt(T_DROP), q = t - T_DROP;
    extra.push({ d: dist3(o[0], o[1], o[2]) - 0.1, fn: () => {
      for (const [a, vy, sp2, r0] of BURST) { const p = [o[0] + Math.cos(a) * sp2 * q, o[1] + 0.4 + vy * sp2 * q - 1.2 * q * q, o[2] + Math.sin(a) * sp2 * q]; drawFeather(p, r0 + q * 4, 0.06, 1 - seg(q, 0.5, 1.4)); }
      const c = proj(o[0], o[1] + 0.5, o[2]); if (c) additive(() => glow(GLOW_W, c[0], c[1], C.f / c[2] * (1 + 4 * q), 0.9 * (1 - seg(q, 0, 0.7))));
    } });
  }
  renderWorld(t, tau, extra, HH, HF);
  if (t > 45.9) { ctx.fillStyle = `rgba(255,252,244,${easeIn(seg(t, 45.9, T_WHITE))})`; ctx.fillRect(0, 0, W, H); }
  caption('SAFE.', t, 0.35, 2.75);
  caption('FED.', t, 3.3, 5.4);
  caption('ENTERTAINED.', t, 5.95, 8.7);
  caption('UNLOCKED.', t, 9.35, 11.05);
  post(t);
}

// ---------------------------------------------------------------- sky above the clouds
const CLOUDS = [];
function initSky() {
  for (let k = 0; k < 560; k++) {
    const z = -12 + Math.pow(hash(k * 1.91), 0.8) * 320, x = (hash(k * 2.37) - 0.5) * (26 + z * 1.1);
    CLOUDS.push({ x, y: -0.5 + hash(k * 3.1) * 0.9, z, r: 1.3 + hash(k * 4.3) * 2.4 + z * 0.014 });
  }
}
const SUN = [-9, 7.5, 900];
const zH = t => 6.5 * (t - T_SKY);
const FLOCK = [[-1.9, 0.4, 1.4, 0.2], [2.2, 0.8, 2.2, 1.1], [-2.9, 1.2, 3.2, 2.3], [3.1, 1.5, 3.8, 0.7], [-3.9, 1.9, 4.8, 1.7], [1.3, 2.3, 5.4, 2.9], [-1.0, -0.3, 0.9, 0.4]];
function renderSky(t) {
  FOG.col = [255, 214, 190]; FOG.dens = 0.004;
  const hp = [0, 6 + 0.12 * Math.sin(t * 1.4), zH(t)];
  const k0 = seg(t, T_SKY, 49.6);
  const cam = t < 49.6 ? look(hp[0] + 2.6 - 0.4 * k0, hp[1] + 0.9, hp[2] - 4.3 + 0.5 * k0, hp[0] - 0.3, hp[1] + 0.25, hp[2] + 1.6, 50)
    : lookK(t, 49.6, T_END, [hp[0] + 2.2, hp[1] + 0.9, hp[2] - 3.8], [hp[0] + 6.5, hp[1] + 4.2, hp[2] - 11], [hp[0] - 0.3, hp[1] + 0.25, hp[2] + 1.6], [hp[0] - 0.6, hp[1] - 0.4, hp[2] + 6], 50, 54);
  setCam(cam);
  const hz = horizonY();
  const g = ctx.createLinearGradient(0, hz - 1150, 0, hz + 10);
  g.addColorStop(0, '#2c3c8e'); g.addColorStop(0.35, '#6a4f9c'); g.addColorStop(0.62, '#c8648e'); g.addColorStop(0.82, '#ff9a78'); g.addColorStop(0.94, '#ffc884'); g.addColorStop(1, '#ffe6b0');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const sp = proj(SUN[0], SUN[1], SUN[2]);
  if (sp) { additive(() => { glow(GLOW_WARM, sp[0], sp[1], 420, 0.75); glow(GLOW_W, sp[0], sp[1], 120, 0.9); }); ctx.beginPath(); ctx.arc(sp[0], sp[1], 40, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,250,232,0.97)'; ctx.fill(); }
  // cloud floor
  const cb = ctx.createLinearGradient(0, hz, 0, H); cb.addColorStop(0, '#ffd2b4'); cb.addColorStop(0.3, '#f4a7a8'); cb.addColorStop(1, '#a6709e');
  ctx.fillStyle = cb; ctx.fillRect(0, hz + 2, W, H - hz);
  const list = [];
  for (const c of CLOUDS) { const p = proj(c.x, c.y, c.z); if (!p) continue; const r = C.f / p[2] * c.r; if (p[0] < -r || p[0] > W + r || p[1] < -r || p[1] > H + r * 2) continue; list.push([p, r, c]); }
  list.sort((a, b) => b[0][2] - a[0][2]);
  for (const [p, r, c] of list) {
    const fk = clamp(p[2] / 300) * 0.7;
    const gg = ctx.createRadialGradient(p[0] - r * 0.25, p[1] - r * 0.45, r * 0.1, p[0], p[1], r);
    gg.addColorStop(0, rgb(mix([255, 246, 236], [255, 214, 190], fk))); gg.addColorStop(0.6, rgb(mix([255, 210, 200], [250, 190, 180], fk))); gg.addColorStop(1, rgb(mix([214, 150, 172], [240, 180, 176], fk)));
    ctx.beginPath(); ctx.ellipse(p[0], p[1], r, r * 0.62, 0, 0, Math.PI * 2); ctx.fillStyle = gg; ctx.fill();
  }
  // flock + the white bird
  const birds = FLOCK.map((f, i) => { const k = easeOut(seg(t, 47.8 + i * 0.12, 49.2 + i * 0.12)); return { p: [hp[0] + f[0] * (1 + 0.6 * (1 - k)), hp[1] + f[1] + 0.1 * Math.sin(t * 2 + f[3]) - 3.5 * (1 - k), hp[2] + f[2] + 1.5 * (1 - k)], ph: f[3], big: i === 6 }; });
  const spec = { x: hp[0], y: hp[1], z: hp[2], h: 90, col: [255, 246, 232], out: [70, 40, 50], white: 0, glow: 0, noLod: 1, noShadow: 1, noFog: 1,
    pose: P({ ground: 0, rot: 80, neck: -40, lt: 3, lk: 8, rt: -3, rk: 14, lea: 4, rea: 4, lab: 88 + 6 * Math.sin(t * 2.2), rab: 88 + 6 * Math.sin(t * 2.2), lsa: 3, rsa: 3 }) };
  const F = buildFigure(spec);
  const items = birds.map(b => ({ d: dist3(...b.p), fn: () => drawBird(b.p, 90, Math.sin(t * (b.big ? 9 : 12) + b.ph * 3) * 1.0, b.big ? 1.6 : 1.1, { glow: b.big ? 0.6 : 0.25, noFog: 1, col: [255, 250, 245] }) }));
  items.push({ d: dist3(hp[0], hp[1], hp[2]), fn: () => { if (F) { additive(() => glow(GLOW_WARM, F.SJ[3], F.SJ[4], F.scale * 2.2, 0.35)); drawHero(F, t, { noFog: 1, warm: 0.45 }); } } });
  items.sort((a, b) => b.d - a.d); for (const it of items) it.fn();
  ctx.fillStyle = 'rgba(255,150,100,0.05)'; ctx.fillRect(0, 0, W, H);
  if (t < T_SKY + 0.7) { ctx.fillStyle = `rgba(255,252,244,${1 - ease(seg(t, T_SKY, T_SKY + 0.7))})`; ctx.fillRect(0, 0, W, H); }
  endText(t);
  if (t > 52.45) { ctx.fillStyle = `rgba(0,0,0,${ease(seg(t, 52.45, 52.95))})`; ctx.fillRect(0, 0, W, H); }
}
function endText(t) {
  const t0 = 50.55; if (t < t0) return;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const [txt, sz, y, dl, gold] of [['YOU WERE NEVER', 84, 268, 0, 0], ['LOCKED IN.', 122, 372, 0.35, 1]]) {
    const k = easeOut3(seg(t, t0 + dl, t0 + dl + 0.45)); if (k <= 0) continue;
    const s = 1 + 0.22 * (1 - k);
    ctx.save(); ctx.translate(W / 2, y); ctx.scale(s, s); ctx.globalAlpha = k; ctx.font = `${sz}px Anton`;
    ctx.shadowColor = 'rgba(60,15,45,0.7)'; ctx.shadowBlur = 30;
    ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(58,18,48,0.9)'; ctx.lineWidth = sz * 0.1; ctx.strokeText(txt, 0, 0); ctx.shadowBlur = 0;
    if (gold) { const g = ctx.createLinearGradient(0, -sz / 2, 0, sz / 2); g.addColorStop(0, '#fff3c8'); g.addColorStop(1, '#ffc35a'); ctx.fillStyle = g; } else ctx.fillStyle = '#ffffff';
    ctx.fillText(txt, 0, 0); ctx.restore();
  }
  ctx.restore();
}
