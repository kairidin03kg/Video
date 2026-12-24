// Start Small — timeline, hero, crowd, cameras, captions, sunrise ending
const KT = [[0, 1], [37.40, 1], [37.50, 0.22], [37.76, 0.22], [37.86, 1], [99, 1]];
const tauOf = t => integ(KT, t);
const SPECS = [], DOORC = [], LAUGHC = [], PLAZAC = [];
let LG = null, I_BRK = 33;

function initScene() {
  initChain(); ZB_ROOM = 2.5; initCity(); initWall(); initDust(); initSun();
  // spectators along the avenue
  for (let i = 19; i < ND - 1; i++) {
    const d = DOM[i], n = i < 25 ? 2 : 3;
    for (let k = 0; k < n; k++) {
      const sd = hash(i * 7.7 + k * 3.1) > 0.5 ? 1 : -1, xmax = curbX(d.zb) + 3;
      const x = sd * Math.min(xmax, d.w / 2 + 2.2 + hash(i * 3.3 + k * 1.7) * 6), z = d.zb - hash(i * 5.1 + k * 2.9) * (d.t + d.s);
      SPECS.push({ x, z, h: sd > 0 ? 150 - hash(i + k) * 30 : 30 + hash(i + k) * 30, ph: hash(i * 9 + k) * 6, i, col: mix(WORKER, [70, 66, 80], hash(i * 2 + k)) });
    }
  }
  // crowd in the plaza in front of the wall
  for (let k = 0; k < 46; k++) {
    const x = 21 + hash(k * 1.7 + 9) * 40, z = -214 - hash(k * 2.3 + 5) * 74;
    PLAZAC.push({ x: hash(k * 4.9) > 0.8 ? -x : x, z, h: 180, ph: hash(k * 3.1) * 6, col: mix(WORKER, [70, 66, 80], hash(k * 2.2)) });
  }
  // crowd gathered at the hero's door
  for (let k = 0; k < 18; k++) {
    const sd = k % 3 ? -1 : 1, x = sd > 0 ? 2.0 + hash(k * 1.9) * 2.4 : -(1.5 + hash(k * 1.9) * 5), z = Z_DOOR - (sd > 0 ? 1.2 + hash(k * 2.7) * 2.2 : 1.5 + hash(k * 2.7) * 6.5);
    DOORC.push({ x, z, h: Math.atan2(Z_DOOR - z, -x) / DEG + (hash(k * 4.4) - 0.5) * 20, ph: hash(k * 5.5) * 6, col: mix(WORKER, [72, 68, 82], hash(k * 3)) });
  }
  DOORC[3].lg = true; DOORC[3].x = 2.3; DOORC[3].z = Z_DOOR - 1.9; DOORC[3].col = LG_COL;
  // the laughing crowd next to domino 24
  const d24 = DOM[24], zc = d24.zb - d24.t / 2;
  for (let k = 0; k < 8; k++) LAUGHC.push({ x: 5.4 + hash(k * 2.3) * 3.6, z: zc - 1.5 + hash(k * 3.7) * 5, h: 180 + (hash(k * 4.1) - 0.5) * 30, ph: hash(k * 6.1) * 6, col: mix(WORKER, [72, 68, 82], hash(k * 3.3)) });
  LAUGHC[0].x = 5.6; LAUGHC[0].z = zc + 2.4; LAUGHC[0].lg = true; LAUGHC[0].col = LG_COL;
  // the laughing guy watches the domino that falls during the break
  for (let i = 0; i < ND - 1; i++) if (DOM[i].T <= 37.4 && DOM[i + 1].T > 37.4) I_BRK = i;
  const db = DOM[I_BRK];
  LG = { x: db.w / 2 + 3.2, z: db.zb - db.t - 1.0, h: 200, ph: 1, col: LG_COL, lg: true, keepNear: 1 };
}

// ---------------------------------------------------------------- what exists when
function placedN(t) {
  if (t < 2.95) return ND;
  if (t < 5.6) return t < 3.95 ? 0 : 1;
  if (t < 8.9) return Math.min(18, 2 + Math.floor(Math.max(0, t - 5.75) / 0.1526));
  if (t < 11.2) return 25;
  return ND;
}
function storyTau(t) {
  if (t < 2.95) return T_LAST + 0.25 + t * 0.55;   // flash-forward
  return tauOf(t);
}

// ---------------------------------------------------------------- hero
const KNEELP = P({ lean: 68, neck: 14, lt: 80, lk: 120, rt: -10, rk: 120, lsa: 20, lea: 40, lab: 18, rsa: 40, rea: 20, rab: 10, ground: 1 });
const HX = -0.3, HZ = 0.55;
const PRONE = P({ rot: 86, lean: 0, neck: -58, lt: 0, lk: 4, rt: 3, rk: 6, lsa: 150, lea: 80, lab: 40, rsa: 150, rea: 20, rab: 10, ground: 1 });
const KNEEL2 = P({ lean: 40, neck: 22, lt: 88, lk: 100, rt: -8, rk: 108, lsa: 20, lea: 30, lab: 14, rsa: 40, rea: 20, rab: 10, ground: 1 });
const PX = -0.2, PZ = 1.05;
const HERO_BASE = { col: HERO_COL, out: HERO_OUT, noLod: 1, keepNear: 1 };
function heroSpec(t, tau) {
  const sp = Object.assign({}, HERO_BASE);
  if (t < 2.95) return null;
  if (t < 5.6) { // DAY 1: sets the first domino down
    Object.assign(sp, { x: PX, y: 0, z: PZ, h: 270, pose: Object.assign({}, PRONE) });
    const k = ease(seg(t, 3.15, 3.95));
    const hold = [lerp(-0.04, 0, k), lerp(0.24, DOM[0].h + 0.012, k), lerp(0.2, -0.006, k)];
    sp.ik = { R: t < 4.25 ? hold : L3(hold, [-0.1, 0.06, 0.3], ease(seg(t, 4.25, 4.9))), poleR: [1, 1, 0] };
    sp.hold = t < 3.95 ? hold : null;
    return sp;
  }
  if (t < 8.9) { // DAY 100: time-lapse, hero jumps to the newest domino
    const n = placedN(t), d = DOM[n - 1];
    if (d.h < 0.3) {
      Object.assign(sp, { x: PX - d.w * 0.3, y: 0, z: d.zb + PZ, h: 270, pose: PRONE });
      sp.ik = { R: [0, d.h + 0.012, d.zb - d.t / 2], poleR: [1, 1, 0] };
    } else if (d.h < 0.75) {
      Object.assign(sp, { x: HX - d.w * 0.4, y: 0, z: d.zb + 0.36, h: 270, pose: KNEEL2 });
      sp.ik = { R: [0, d.h + 0.012, d.zb - d.t / 2], poleR: [1, 0.2, 0.6] };
    } else {
      Object.assign(sp, { x: d.w / 2 + 0.35, y: 0, z: d.zb - d.t / 2, h: 180, pose: P(Object.assign({}, STAND, { neck: -10 })) });
      sp.ik = { R: [d.w / 2 + 0.02, Math.min(1.5, d.h * 0.8), d.zb - d.t / 2 + 0.08], L: [d.w / 2 + 0.02, Math.min(1.2, d.h * 0.6), d.zb - d.t / 2 - 0.08], poleR: [0, -1, 1], poleL: [0, -1, -1] };
    }
    return sp;
  }
  if (t < 11.2) { // next to domino 24, the crowd laughs
    const d = DOM[24];
    Object.assign(sp, { x: d.w / 2 + 0.45, y: 0, z: d.zb - d.t / 2, h: 180, pose: P(Object.assign({}, STAND, { neck: -24 })) });
    sp.ik = { R: [d.w / 2 + 0.02, 1.7, d.zb - d.t / 2 + 0.1], L: [d.w / 2 + 0.02, 1.25, d.zb - d.t / 2 - 0.12], poleR: [0, -1, 1], poleL: [0, -1, -1] };
    return sp;
  }
  if (t < 13.9) return null;
  if (t < 15.62) { // tiny at the foot of the last domino
    const d = DOM[ND - 1];
    Object.assign(sp, { x: d.w / 2 + 3, y: 0, z: d.zb + 2, h: 200, pose: P(Object.assign({}, STAND, { neck: -45 })), glow: 1 });
    return sp;
  }
  if (t < 18.4) { // walks back home along the chain
    const z0 = DOM[23].zf, z = z0 + 1.35 * (t - 15.62);
    Object.assign(sp, { x: 3.2, y: 0, z, h: 90, pose: walkPose((t - 15.62) * 1.7, 22, 20, 3) });
    sp.pose.neck = 2;
    return sp;
  }
  // in the room: kneels by the first domino, raises a finger, pushes
  Object.assign(sp, { x: PX, y: 0, z: PZ, h: 270, pose: Object.assign({}, PRONE) });
  const rest = [-0.12, 0.05, 0.42], up = [-0.02, 0.2, 0.2], touch = [-0.004, 0.1, 0.075], push = [-0.003, 0.095, 0.05];
  let R;
  if (t < 21.6) R = rest;
  else if (t < 25.5) R = L3(rest, up, ease(seg(t, 21.8, 23.2)));
  else if (t < 27.92) R = L3(up, touch, ease(seg(t, 25.5, 27.88)));
  else R = L3(touch, push, ease(seg(t, 27.92, 28.02)));
  if (t > 28.4) { R = L3(push, [-0.12, 0.05, 0.4], ease(seg(t, 28.4, 29.2))); }
  const fa = t < 25.5 ? [0, 0.075, 0.01] : [0, 0.068, 0.004];
  sp.ik = { R, poleR: [1, 1, 0], finger: t > 21.4 && t < 28.6, fingerAt: vadd(R, vscl(vnrm(vsub(fa, R)), 1)) };
  sp.pose.neck = -58 - 12 * ease(seg(t, 28.1, 28.9));
  return sp;
}
function heroInRoom(t) { return t >= 2.95 && t < 8.9 || t >= 18.4 && t < 31; }

// ---------------------------------------------------------------- crowd specs at time t
function waveIndex(tau) { let i = 0; while (i < ND - 1 && DOM[i + 1].T <= tau) i++; return i; }
function domTop(i, phi) { const d = DOM[i]; return [d.x, d.h * Math.cos(phi), d.zf - d.h * Math.sin(phi)]; }
function crowdSpecs(t, tau) {
  const out = [];
  if (t >= 8.9 && t < 11.2) {
    const hero = [DOM[24].w / 2 + 0.45, 1.5, DOM[24].zb - DOM[24].t / 2];
    for (const s of LAUGHC) { const sp = spectator(s, t, { mode: 'laugh', T: hero, w: 0.8 }); out.push(sp); }
    return out;
  }
  if (t >= 2.95 && t < 15.62) return out;
  for (const s of SPECS) {
    const d = DOM[s.i], k = ease(seg(tau, d.T - 0.9, d.T + 0.5));
    const phi = ANG[s.i] || 0, top = domTop(s.i, phi);
    const T = k > 0 ? L3([0, 1.5, s.z + 6], top, k) : (t < 18.4 ? [3.2, 1.4, DOM[23].zf + 1.35 * (t - 15.62)] : [0, 1.2, s.z + 8]);
    const up = k;
    out.push(spectator(s, t, { mode: 'film', T, w: 0.85, up, neckUp: -clamp(Math.atan2(top[1] - 1.6, Math.max(2, Math.hypot(top[0] - s.x, top[2] - s.z))) / DEG, 5, 55), phoneA: 1 - 0.6 * up }));
  }
  if (t < 2.95 || t > 34) for (const s of PLAZAC) {
    const top = domTop(ND - 1, ANG[ND - 1]), dd = Math.hypot(top[0] - s.x, top[2] - s.z);
    const k = ease(seg(tau, T_HIT, T_HIT + 0.6));
    out.push(spectator(s, t, { mode: 'film', T: top, w: 0.9, up: 0.5 + 0.5 * k, neckUp: -clamp(Math.atan2(top[1] - 1.6, dd) / DEG, 10, 60), phoneA: 1 - 0.5 * k }));
  }
  if (t < 2.95) return out;
  for (const s of DOORC) {
    const k = ease(seg(tau, DOM[18].T - 0.4, DOM[18].T + 0.4));
    const s2 = k > 0 ? Object.assign({}, s, { x: s.x + Math.sign(s.x) * 0.6 * k }) : s;
    const T = k > 0 ? domTop(Math.min(ND - 1, waveIndex(tau) + 1), 0) : [0, 0.8, Z_DOOR + 2];
    out.push(spectator(s2, t, { mode: 'film', T, w: 0.9, up: k * 0.8, neckUp: -10, phoneA: 1 - 0.5 * k }));
  }
  return out;
}
function lgSpec(t, tau) {
  if (t < 35.5 || t > 38.6) return null;
  const db = DOM[I_BRK], top = domTop(I_BRK, ANG[I_BRK]);
  const sp = spectator(LG, t, { mode: 'film', T: top, w: 1, up: ease(seg(tau, 36.7, 37.3)), neckUp: -clamp(Math.atan2(top[1] - 1.6, Math.hypot(top[0] - LG.x, top[2] - LG.z)) / DEG, 10, 62), phoneA: 1 });
  if (tau > 37.3) sp.phone = null;
  return sp;
}
function fallingPhone(tau) {
  if (tau < 37.3 || tau > 38.3) return null;
  const dt = tau - 37.3, hr = LG.h * DEG;
  return { p: [LG.x + Math.cos(hr) * 0.2, Math.max(0.03, 0.95 - 4.9 * dt * dt), LG.z + Math.sin(hr) * 0.2], rot: dt * 9 };
}

// ---------------------------------------------------------------- world rendering
function figItem(sp, extra) {
  const F = buildFigure(sp); if (!F) return null;
  if (!sp.keepNear && dist3(sp.x, 1.0, sp.z) < 2.4) return null;
  return { d: F.depth, fn: () => { drawShadow(sp.x, 0.005, sp.z, 0.4 * (sp.scale || 1), 0.6); if (sp.glow) additive(() => glow(GLOW_G, F.SJ[3], F.SJ[4], F.scale * 1.6, 0.35)); drawFigure(F); if (sp.ik && sp.ik.finger) drawFinger(F); drawPhoneOf(F, sp); if (extra) extra(F); } };
}
function domItem(i, phi, opt = {}) {
  const d = DOM[i], F = chainDomFrame(i, phi), c = fpt(F, 0, d.h / 2, d.t / 2);
  return { d: dist3(c[0], c[1], c[2]), fn: () => drawDomino(F, d.w, d.h, d.t, d.pips, opt) };
}
function heldDomino(sp, F) {
  if (!sp.hold) return;
  const d = DOM[0], Fr = domFrame(sp.hold[0], sp.hold[1] - d.h * 0.85, sp.hold[2] - 0.02, 0);
  drawDomino(Fr, d.w, d.h, d.t, d.pips);
}
function drawInterior(t, tau, ns) {
  const n = Math.min(placedN(t), 18), items = [];
  for (let i = 0; i < n; i++) items.push(domItem(i, ANG[i], { pop: 1 }));
  const sp = heroInRoom(t) ? heroSpec(t, tau) : null;
  if (sp) { const it = figItem(sp, F => heldDomino(sp, F)); if (it) items.push(it); }
  for (let i = 0; i < n; i++) { const d = DOM[i]; domShadow(chainDomFrame(i, ANG[i]), d.w, d.h, d.t, 0.4); }
  items.sort((a, b) => b.d - a.d); for (const it of items) it.fn();
}
function renderOutdoor(t, tau, opt = {}) {
  FOG.col = [22, 26, 42]; FOG.dens = opt.dens ?? (C.z < -120 || C.y > 25 ? 0.0032 : 0.0065);
  drawSky(); drawGround();
  const n = placedN(t);
  for (let i = 18; i < n; i++) { const d = DOM[i]; domShadow(chainDomFrame(i, ANG[i]), d.w, d.h, d.t, 0.42); }
  drawWall(tau);
  const items = [];
  for (const b of BLD) { const d = bldDist(b); if (d < 420) items.push({ d, fn: () => drawBuilding(b) }); }
  for (const [x, z] of LIGHTS) items.push({ d: dist3(x, 4, z), fn: () => drawStreetLightAt(x, z) });
  if (!opt.inside) items.push({ d: dist3(0, 1.5, Z_DOOR), fn: () => drawHouseItem(t, tau, () => drawInterior(t, tau)) });
  for (let i = 18; i < n; i++) items.push(domItem(i, ANG[i]));
  for (const sp of crowdSpecs(t, tau)) { const it = figItem(sp); if (it) items.push(it); }
  const lg = lgSpec(t, tau); if (lg) { const it = figItem(lg); if (it) items.push(it); }
  const fp = fallingPhone(tau);
  if (fp) items.push({ d: dist3(...fp.p), fn: () => { const q = proj(...fp.p); if (!q) return; const sc = C.f / q[2]; ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(fp.rot); ctx.fillStyle = '#121218'; ctx.fillRect(-sc * 0.04, -sc * 0.07, sc * 0.08, sc * 0.14); ctx.fillStyle = '#c4d4ff'; ctx.fillRect(-sc * 0.033, -sc * 0.062, sc * 0.066, sc * 0.124); ctx.restore(); additive(() => glow(GLOW_BLUE, q[0], q[1], sc * 0.3, 0.6)); } });
  const hs = (!heroInRoom(t)) ? heroSpec(t, tau) : null;
  if (hs) { const it = figItem(hs); if (it) items.push(it); }
  if (opt.extra) for (const e of opt.extra) items.push(e);
  items.sort((a, b) => b.d - a.d);
  for (const it of items) it.fn();
  // dust where big dominoes land on the next one
  for (let i = 16; i < ND; i++) {
    const d = DOM[i], th = i < ND - 1 ? d.T + d.D : T_HIT, a = tau - th;
    if (a < 0 || a > 2.2) continue;
    const top = domTop(i, d.hit);
    for (let k = 0; k < 5; k++) drawDustAt([top[0] + (hash(i * 3 + k) - 0.5) * d.w, top[1] * 0.5 + a * d.h * 0.06 * k, top[2] + (hash(i * 5 + k) - 0.5) * d.h * 0.3], d.h * (0.25 + 0.3 * a) * (0.6 + hash(k + i) * 0.6), 0.5 * (1 - a / 2.2));
    for (let k = 0; k < 4; k++) drawDustAt([(hash(i * 7 + k) - 0.5) * d.w * 1.4, d.h * 0.05, d.zf - d.h * 0.9 + (hash(i * 9 + k) - 0.5) * d.h * 0.4], d.h * (0.2 + 0.35 * a), 0.45 * (1 - a / 2.2));
  }
}
function drawStreetLightAt(x, z) {
  const d = dist3(x, 4, z); if (d > 300) return;
  const top = [x, 8, z], arm = [x - Math.sign(x) * 2.2, 8, z];
  line3([x, 0, z], top, rgb(fogC([16, 16, 22], d)), Math.max(0.6, C.f / d * 0.18));
  line3(top, arm, rgb(fogC([16, 16, 22], d)), Math.max(0.6, C.f / d * 0.12));
  const p = proj(...arm); if (p) additive(() => { glow(GLOW_WARM, p[0], p[1], C.f / p[2] * 2.2, 0.7 * (1 - fogK(d) * 0.8)); glow(GLOW_W, p[0], p[1], C.f / p[2] * 0.4, 0.8 * (1 - fogK(d) * 0.8)); });
}
function renderIndoor(t, tau, opt = {}) {
  renderOutdoor(t, tau, { inside: true });
  FOG.col = [22, 26, 42]; FOG.dens = 0.01;
  drawRoomInterior(opt.lamp ?? 1, opt);
  drawInterior(t, tau);
}

// ---------------------------------------------------------------- cameras
function wave(tau) {
  const i = waveIndex(tau), d = DOM[i], n = DOM[Math.min(ND - 1, i + 1)];
  const k = i < ND - 1 ? clamp((tau - d.T) / d.D) : 0;
  return { i, z: lerp(d.zb, n.zb, k), h: lerp(d.h, n.h, k) };
}
const HOOKCAM = k => look(lerp(74, 58, k), lerp(3, 6, k), lerp(-196, -224, k), -4, lerp(44, 50, k), -296, 66);
function tlNew(t) { const f = clamp(2 + (t - 5.75) / 0.1526, 1, 18) - 1, i = Math.min(16, Math.floor(f)), k = f - i; return { z: lerp(DOM[i].zb, DOM[i + 1].zb, k), h: lerp(DOM[i].h, DOM[i + 1].h, k) }; }
function chase(w, ang, dist, hgt, ahead, fov, xmax = 1e9) {
  const a = ang * DEG, zc = w.z + Math.cos(a) * dist; let x = Math.sin(a) * dist;
  if (zc > PLAZA_Z) xmax = Math.min(xmax, curbX(zc) + 1.2);
  if (x > xmax) x = xmax;
  return look(x, hgt, zc, 0, 0.42 * w.h, w.z - ahead, fov);
}
function camAt(t, tau) {
  let cam;
  const L = DOM[ND - 1];
  if (t < 2.95) {
    cam = HOOKCAM(seg(t, 0, 2.95));
  } else if (t < 5.6) {
    cam = lookK(t, 2.95, 5.6, [0.24, 0.07, -0.38], [0.2, 0.065, -0.32], [-0.06, 0.12, 0.3], [-0.05, 0.11, 0.28], 46, 44, x => x);
  } else if (t < 8.9) {
    const n = tlNew(t);
    cam = look(Math.min(1.9, 0.7 + 1.0 * n.h), Math.min(2.2, 0.35 + 0.9 * n.h), Math.max(Z_DOOR + 0.45, n.z - 0.9 - 1.5 * n.h), -0.15, 0.06 + 0.3 * n.h, n.z + 0.9, 54);
  } else if (t < 11.2) {
    const d = DOM[24], zc = d.zb - d.t / 2;
    cam = lookK(t, 8.9, 11.2, [9.8, 1.6, zc + 10.5], [9.5, 1.65, zc + 9.8], [2.4, 2.4, zc - 1.5], [2.4, 2.5, zc - 1.6], 52, 50, x => x);
  } else if (t < 13.9) {
    cam = lookK(t, 11.2, 13.9, [6, 4, Z_DOOR - 2], [14, 58, -70], [0, 1.5, Z_DOOR - 30], [0, 44, Z_WALL + 20], 56, 60);
  } else if (t < 15.62) {
    cam = lookK(t, 13.9, 15.62, [L.w / 2 + 13, 1.0, L.zb + 22], [L.w / 2 + 12.4, 1.1, L.zb + 21], [L.w / 2 - 4, 16, L.zb - 6], [L.w / 2 - 4, 20, L.zb - 6], 64, 62, x => x);
  } else if (t < 18.4) {
    const z = DOM[23].zf + 1.35 * (t - 15.62);
    cam = look(2.2, 1.15, z + 4.2 - 0.3 * seg(t, 15.62, 18.4), 3.0, 1.9, z - 8, 52);
  } else if (t < 21.4) {
    cam = lookK(t, 18.4, 21.4, [0.5, 1.6, 2.35], [0.45, 1.55, 2.2], [-0.15, 0, -2.5], [-0.15, 0.05, -2.8], 56, 52, x => x);
  } else if (t < 23.4) {
    cam = lookK(t, 21.4, 23.4, [0.26, 0.075, -0.4], [0.22, 0.07, -0.34], [-0.06, 0.13, 0.3], [-0.05, 0.12, 0.28], 46, 44, x => x);
  } else if (t < 25.5) {
    cam = lookK(t, 23.4, 25.5, [-3.4, 2.1, Z_DOOR - 10.5], [-3.0, 1.95, Z_DOOR - 9.8], [0, 1.1, Z_DOOR + 0.5], [0, 1.1, Z_DOOR + 0.5], 50, 46, x => x);
  } else if (t < 26.45) {
    cam = lookK(t, 25.5, 26.45, [0.5, 0.075, 0.06], [0.48, 0.075, 0.06], [-0.02, 0.085, 0.05], [-0.02, 0.085, 0.05], 40, 40, x => x);
  } else if (t < 27.1) {
    cam = lookK(t, 26.45, 27.1, [44, 1.6, -204], [43, 1.8, -206], [-6, 44, -284], [-6, 45, -284], 66, 66, x => x);
  } else if (t < T_DROP) {
    cam = lookK(t, 27.1, T_DROP, [0.46, 0.07, 0.05], [0.42, 0.065, 0.045], [-0.01, 0.075, 0.04], [-0.01, 0.075, 0.04], 40, 40, x => x);
  } else if (t < G(0)) {
    const w = wave(tau); w.h = Math.max(0.1, w.h);
    cam = chase(w, 48, 0.25 + 2.6 * w.h, 0.12 + 0.85 * w.h, 0.5 * w.h, 50, 2.0);
  } else if (t < G(2)) {
    cam = lookK(t, G(0), G(2), [6.5, 2.4, Z_DOOR - 10.5], [7.2, 2.9, Z_DOOR - 12], [0, 1.2, Z_DOOR - 2], [0, 1.7, Z_DOOR - 4], 54, 56, x => x);
  } else if (t < G(4)) {
    const w = wave(tau);
    cam = chase(w, 52, 2.5 * w.h, 1.0 + 0.4 * w.h, 0.2 * w.h, 54);
  } else if (t < G(6)) {
    const w = wave(tau);
    cam = chase(w, 145, 2.2 * w.h, 1.0 + 0.3 * w.h, -0.8 * w.h, 56);
  } else if (t < G(8)) {
    const w = wave(tau);
    cam = look(0.6 * w.h, 4.2 * w.h, w.z + 0.5 * w.h, 0.01, 0, w.z - 0.6 * w.h, 56);
  } else if (t < G(10)) {
    const w = wave(tau);
    cam = chase(w, 64, 2.0 * w.h, 1.4, 0.5 * w.h, 60);
  } else if (t < G(12)) {
    const w = wave(tau);
    cam = look(10 + 0.3 * w.h, 1.9 * w.h, w.z + 2.6 * w.h, 0, 0.3 * w.h, w.z - 5 * w.h, 54);
  } else if (t < 37.45) {
    const k = ease(seg(t, G(12), 37.45));
    cam = look(LG.x + 1.6 - 0.2 * k, 0.6, LG.z + 2.4 - 0.3 * k, LG.x - 3, 6 + 1.5 * k, LG.z - 4, lerp(60, 56, k));
  } else if (t < 37.86) {
    const k = seg(t, 37.45, 37.86);
    cam = look(LG.x + 0.75, 0.22, LG.z + 1.1 - 0.1 * k, LG.x - 1.2, 2.6, LG.z - 2.2, 62);
  } else if (t < 39.6) {
    const w = wave(tau);
    cam = chase(w, 72, 1.25 * w.h, 1.6, 0.3 * w.h, 66);
  } else if (t < T_LAST) {
    const w = wave(tau);
    cam = chase(w, 40, 2.0 * w.h, 1.0 * w.h, 0.6 * w.h, 56);
  } else if (t < T_HIT) {
    cam = lookK(t, T_LAST, T_HIT, [62, 1.8, -212], [48, 4.5, -236], [-6, 46, -296], [-6, 54, -296], 68, 66, x => x);
  } else {
    const k = ease(seg(t, T_HIT, T_WHITE));
    cam = look(lerp(26, 18, k), lerp(46, 52, k), Z_WALL + lerp(150, 170, k), 0, 44, Z_WALL, 58);
  }
  if (t < 2.95) for (let n = 0; n < 9; n++) { const s = shake(t, B(n * 1.0 + 0.2) * 1, 0.05, 0.3); cam.x += s[0]; cam.y += s[1]; }
  for (const [t0, a, dur] of [[T_DROP, 0.01, 0.3], [T_BRKE, 0.15, 0.5], [T_HIT, 1.4, 1.2]]) { const s = shake(t, t0, a, dur); cam.x += s[0]; cam.y += s[1]; cam.roll = (cam.roll || 0) + s[2] * 2; }
  // rumble from big landings
  if (t > T_DROP && t < T_HIT) for (let i = 24; i < ND - 1; i++) { const d = DOM[i], s = shake(tau, d.T + d.D, 0.01 * d.h, 0.5); cam.x += s[0]; cam.y += s[1]; }
  return cam;
}

// ---------------------------------------------------------------- captions + post
function caption(text, t, t0, t1, y = 300, size = 46, noAnim) {
  if (t < t0 || t > t1) return;
  ctx.save(); ctx.font = `800 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const sp = size * 0.16, chars = [...text];
  const widths = chars.map(c => ctx.measureText(c).width), total = widths.reduce((a, b) => a + b, 0) + sp * (chars.length - 1);
  let x = W / 2 - total / 2;
  const out = ease(seg(t, t1 - 0.3, t1));
  chars.forEach((c, i) => {
    const k = noAnim ? easeOut3(seg(t, t0, t0 + 0.25)) : easeOut3(seg(t, t0 + i * 0.03, t0 + i * 0.03 + 0.28));
    ctx.globalAlpha = k * (1 - out);
    ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 14; ctx.fillStyle = '#ffffff';
    ctx.fillText(c, x + widths[i] / 2, y + (1 - k) * 18 - out * 10);
    x += widths[i] + sp;
  });
  ctx.restore();
}
function post(t) {
  for (const [tc, a] of [[T_DROP, 0.8], [2.95, 0.7], [T_BRKE, 0.2]]) { const k = (t - tc) / 0.16; if (k >= 0 && k < 1) { ctx.fillStyle = `rgba(255,255,255,${a * (1 - k)})`; ctx.fillRect(0, 0, W, H); } }
  const g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H * 0.5, H * 0.8);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.035; ctx.globalCompositeOperation = 'overlay';
  const ox = (hash(Math.floor(t * 30)) * 256) | 0, oy = (hash(Math.floor(t * 30) + 7) * 256) | 0;
  for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) ctx.drawImage(GRAIN, x, y);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}

// ---------------------------------------------------------------- frame
function renderFrame(t) {
  if (t >= T_WHITE && t < T_SUN) { ctx.fillStyle = '#fffaf0'; ctx.fillRect(0, 0, W, H); return; }
  if (t >= T_SUN) { renderSun(t); post(t); return; }
  const tau = storyTau(t);
  chainAngles(tau);
  const cam = camAt(t, tau); setCam(cam);
  // time-lapse light flicker in the DAY 100 montage
  let lamp = 1, winCol = null, winCol2 = null;
  if (t >= 5.6 && t < 8.9) { const day = 0.5 - 0.5 * Math.cos(2 * Math.PI * Math.max(0, t - 5.75) / 0.61); lamp = 1 - 0.7 * day; winCol = rgb(mix([28, 42, 82], [160, 196, 255], day)); winCol2 = rgb(mix([58, 79, 134], [232, 240, 255], day)); }
  LAMP = lamp;
  if (inRoom()) renderIndoor(t, tau, { lamp, winCol, winCol2 }); else renderOutdoor(t, tau);
  if (t > 45.9 && t < T_WHITE) { ctx.fillStyle = `rgba(255,250,240,${easeIn(seg(t, 45.9, T_WHITE))})`; ctx.fillRect(0, 0, W, H); }
  if (t > T_HIT - 0.05 && t < T_WHITE) { const k = seg(t, T_HIT - 0.05, T_HIT + 0.15) * (1 - seg(t, T_HIT + 0.3, T_HIT + 1.0)); ctx.fillStyle = `rgba(255,240,210,${0.5 * k})`; ctx.fillRect(0, 0, W, H); }
  caption('365 DAYS LATER.', t, 0.3, 2.8, 840, 50);
  caption('DAY 1.', t, 3.25, 5.45);
  if (t >= 5.75 && t < 8.75) caption(`DAY ${Math.round(lerp(2, 100, ease(seg(t, 5.75, 8.2))))}.`, t, 5.75, 8.75, 300, 46, true);
  caption('THEY LAUGHED.', t, 9.2, 11.1);
  caption('DAY 365.', t, 11.5, 13.8);
  caption('NOW THEY WATCHED.', t, 15.9, 18.2);
  caption('ALL IT TAKES...', t, 18.8, 21.2);
  caption('IS ONE PUSH.', t, 23.6, 25.4);
  post(t);
}

// ---------------------------------------------------------------- sunrise beyond the wall
const SUNC = [], WALKERS = [];
function initSun() {
  for (let k = 0; k < 22; k++) WALKERS.push({ b: 6 + hash(k * 1.3) * 33, x: (hash(k * 2.9) - 0.5) * 22, ph: hash(k * 3.7), col: mix(WORKER, [80, 76, 90], hash(k)) });
  for (let k = 0; k < 40; k++) SUNC.push([(hash(k * 4.1) - 0.5) * 120, hash(k * 5.3) * 6, -8 - hash(k * 6.7) * 30, 2 + hash(k * 7.9) * 6]);
}
const SLAB_ZF = 30, SLAB_PHI = 84 * DEG;
function slabPoint(b, x = 0) { const d = DOM[ND - 1], F = domFrame(0, 0, SLAB_ZF, SLAB_PHI); const p = fpt(F, x, b, d.t); return p; }
function renderSun(t) {
  FOG.col = [255, 196, 150]; FOG.dens = 0.0035;
  const d = DOM[ND - 1];
  const hb = 42 + 1.3 * (t - T_SUN), hp = slabPoint(hb, 1.0);
  const k = ease(seg(t, 49.6, T_END));
  const cam = look(hp[0] + lerp(0.6, 8, k), hp[1] + lerp(2.4, 20, k), hp[2] + lerp(7, 40, k), hp[0] - lerp(3.4, 14, k), hp[1] + lerp(1.0, 2, k), hp[2] - lerp(40, 70, k), 50);
  setCam(cam);
  const hz = horizonY();
  const g = ctx.createLinearGradient(0, hz - 1250, 0, hz + 6);
  g.addColorStop(0, '#29356e'); g.addColorStop(0.38, '#6b4c8a'); g.addColorStop(0.64, '#d8697a'); g.addColorStop(0.84, '#ff9e6a'); g.addColorStop(0.95, '#ffcf86'); g.addColorStop(1, '#fff0c0');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const sp = proj(-70, 105, -900);
  if (sp) { additive(() => { glow(GLOW_WARM, sp[0], sp[1], 480, 0.8); glow(GLOW_W, sp[0], sp[1], 140, 0.95);
      for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.32 + Math.sin(t * 0.4 + i) * 0.04, L = 1400, wd = 0.05; ctx.beginPath(); ctx.moveTo(sp[0], sp[1]); ctx.lineTo(sp[0] + Math.cos(a - wd) * L, sp[1] + Math.sin(a - wd) * L); ctx.lineTo(sp[0] + Math.cos(a + wd) * L, sp[1] + Math.sin(a + wd) * L); ctx.closePath(); ctx.fillStyle = `rgba(255,220,170,${0.05 + 0.03 * hash(i)})`; ctx.fill(); } }); ctx.beginPath(); ctx.arc(sp[0], sp[1], 42, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,250,232,0.97)'; ctx.fill(); }
  // land
  const gl = ctx.createLinearGradient(0, hz, 0, H); gl.addColorStop(0, '#f2b38a'); gl.addColorStop(0.25, '#b4705e'); gl.addColorStop(1, '#4a2e3a');
  ctx.fillStyle = gl; ctx.fillRect(0, hz + 1, W, H - hz);
  // distant hills
  for (let L = 0; L < 3; L++) {
    ctx.beginPath(); let first = true;
    for (let x = -900; x <= 900; x += 30) { const y = (2 + 4 * noise1(x * 0.01 + L * 5)) * (1 + L * 0.5); const p = proj(x * (1 + L), y, -700 + L * 220); if (!p) continue; if (first) { ctx.moveTo(p[0], p[1]); first = false; } else ctx.lineTo(p[0], p[1]); }
    ctx.lineTo(W + 50, H); ctx.lineTo(-50, H); ctx.closePath(); ctx.fillStyle = rgb(mix([214, 128, 120], [96, 56, 76], L / 2.5)); ctx.fill();
  }
  // broken wall stubs + rubble
  const wcol = [62, 52, 66];
  for (const sd of [-1, 1]) {
    const pts = []; const x0 = sd * 36, x1 = sd * 140;
    pts.push([x1, 0, -6]); pts.push([x0, 0, -6]);
    for (let s = 0; s <= 10; s++) { const x = lerp(x0, sd * 70, s / 10); pts.push([x, (s === 0 ? 8 : 18) + s * 3.2 + (hash(s * 3 + sd) - 0.5) * 9, -6]); }
    pts.push([x1, WALL_H, -6]);
    fillPoly(pts, rgb(fogC(wcol, 120)));
  }
  for (const [x, y, z, r] of SUNC) drawBox(x - r, 0, z - r, x + r, y + r * 0.6, z + r, [86, 70, 84], { top: 1.2, front: 1, side: 0.8 });
  // the fallen domino: a ramp toward the light
  const F = domFrame(0, 0, SLAB_ZF, SLAB_PHI);
  drawDomino(F, d.w, d.h, d.t, d.pips, { warm: 0.8, rim: 0.2, col: [228, 212, 192] });
  // people following + the hero in front
  const list = [];
  for (const w of WALKERS) { const bb = w.b + 1.2 * (t - T_SUN); const p = slabPoint(bb, w.x); list.push({ x: p[0], y: p[1], z: p[2], h: 270, col: w.col, noLod: 1, noShadow: 1, pose: walkPose((t - T_SUN) * 1.6 + w.ph, 20, 18, 6), scale: 1 }); }
  list.push({ x: hp[0], y: hp[1], z: hp[2], h: 270, col: HERO_COL, out: HERO_OUT, noLod: 1, noShadow: 1, pose: walkPose((t - T_SUN) * 1.7, 22, 20, 7) });
  const built = list.map(buildFigure).filter(Boolean).sort((a, b) => b.depth - a.depth);
  for (const Fg of built) { if (Fg.a.col === HERO_COL) additive(() => glow(GLOW_WARM, Fg.SJ[3], Fg.SJ[4], Fg.scale * 2.4, 0.45)); drawFigure(Fg); }
  ctx.fillStyle = 'rgba(255,140,90,0.05)'; ctx.fillRect(0, 0, W, H);
  if (t < T_SUN + 0.7) { ctx.fillStyle = `rgba(255,250,240,${1 - ease(seg(t, T_SUN, T_SUN + 0.7))})`; ctx.fillRect(0, 0, W, H); }
  endText(t);
  if (t > 52.45) { ctx.fillStyle = `rgba(0,0,0,${ease(seg(t, 52.45, 52.95))})`; ctx.fillRect(0, 0, W, H); }
}
function endText(t) {
  const t0 = 50.4; if (t < t0) return;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const [txt, sz, y, dl, gold] of [['START SMALL.', 104, 262, 0, 0], ['FINISH BIG.', 128, 378, 0.4, 1]]) {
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
