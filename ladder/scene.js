// Motivation Fades — story, people, cameras, captions
const KT = [[0, 1], [37.40, 1], [37.50, 0.22], [37.76, 0.22], [37.86, 1], [99, 1]];
const tauOf = t => integ(KT, t);
const storyTau = t => t < 2.95 ? 28.0 + 0.8 * t : tauOf(t);
const FL = [];
let LG = null;
const VENDOR = { x: STALL.x + 0.2, z: STALL.z - 0.45 };
const SUITC = [34, 36, 46];

function initScene() {
  initCliff(); initGround(); initClouds(); initProps();
  const greys = [[46, 50, 66], [62, 64, 78], [80, 78, 92], [54, 58, 70], [70, 60, 66]];
  for (let k = 0; k < 30; k++) {
    const h = i => hash(k * 7.13 + i * 1.91);
    const f = { k, ph: h(1) * 6.28, col: greys[k % greys.length],
      gx: STALL.x + (h(2) - 0.5) * 5.5, gz: STALL.z + 1.8 + h(3) * 5,
      tl: 3.0 + k * 0.08 + h(4) * 0.08,
      xa: (h(5) - 0.5) * 30, za: 3 + h(6) * 18, v: 2.4 + h(7) * 1.2,
      yc: 132 + h(8) * 30, ys: 104 + h(9) * 16,
      n: 2 + Math.floor(h(10) * 3), cols: [Math.floor(h(11) * 6), Math.floor(h(12) * 6), Math.floor(h(13) * 6), Math.floor(h(14) * 6)], seed: h(15) * 6,
      tp: k < 5 ? 28.05 + k * 0.04 : G(Math.floor(h(16) * 11)) + h(17) * 0.25 };
    if (Math.abs(f.xa) < 2) f.xa += 4 * Math.sign(f.xa || 1);
    FL.push(f);
  }
  // close passers for the laugh shot
  [[1, -1.8, 2.6, 3.1, 97.0, 3.4], [2, 1.6, 3.0, 4.6, 98.2, 2.9], [3, -2.6, 3.8, 3.2, 99.5, 3.4], [4, 2.8, 2.2, 3.9, 96.2, 2.9]].forEach(([i, xa, za, tl, ys, v]) => { FL[i].xa = xa; FL[i].za = za; FL[i].tl = tl; FL[i].v = v; FL[i].ys = ys; });
  // floaters near the camera in the "above you" shot
  [[6, 4, 21, 168], [7, 8, 25, 166], [8, 2.5, 19, 167], [9, 7, 19, 170], [10, 5.5, 24, 165]].forEach(([i, xa, za, yc]) => { FL[i].xa = xa; FL[i].za = za; FL[i].yc = yc; });
  [[5, -3.2, 4.0, G(1), 101], [11, 3.6, 5.0, G(3), 103], [12, -4.6, 6.0, G(5), 105], [13, 2.2, 4.2, G(7), 106]].forEach(([i, xd, zd, tp, ys]) => Object.assign(FL[i], { xd, zd, tp, ys }));
  LG = FL[0];
  Object.assign(LG, { col: LG_COL, xa: 1.2, za: 2.6, tl: 4.2, v: 2.6, yc: 160, ys: 112, n: 3, cols: [0, 1, 2], tp: G(11), lg: 1, keepNear: 1, gx: STALL.x - 1.4, gz: STALL.z + 2.6 });
}

// ---------------------------------------------------------------- the hero's height
function heroPy(tau) {
  if (tau < 7.6) return 0.91;
  if (tau < 8.9) return 0.91 + 0.6 * (tau - 7.6);
  if (tau < 11.2) return 14 + 0.6 * (tau - 8.9);
  if (tau < 13.9) return lerp(16, 64, seg(tau, 11.2, 13.9));
  if (tau < 15.62) return 66 + 0.6 * (tau - 13.9);
  if (tau < 28.05) return 88 + 0.35 * (tau - 15.62) - 0.3 * slipK(tau);
  if (tau < 37.25) return 92.35 + 1.5 * (tau - 28.05);
  if (tau < 38.7) return 106.15;
  if (tau < TA) return 106.15 + 1.3 * (tau - 38.7);
  if (tau < TB) return 116 + 1.3 * (tau - TA);
  if (tau < TC) return 150 + 1.2 * (tau - TB);
  return CLIFF_H - 1.4 + 0.9 * Math.min(0.8, tau - TC);
}
const TA = 41.35 - 0.2807, TB = 43.4 - 0.2807, TC = 45.2 - 0.2807;
const slipK = tau => ease(seg(tau, 25.55, 25.7)) * (1 - ease(seg(tau, 27.55, 28.0)));
const PY_CATCH = 106.15;
const CATCH_HAND = [0.55, PY_CATCH + 0.18, 0.82];
const T_POP_LG = G(11);
let TAU_CATCH = 0;

// ---------------------------------------------------------------- floaters
function riseY(f, s) { return s <= 0 ? 0 : f.v * s * s / (s + 0.4); }
const warpS = t => t < 11.2 ? t : t < 13.9 ? 11.2 + (t - 11.2) * 30 : 92.2 + (t - 13.9);
function softCap(y, yc) { return y < yc - 20 ? y : yc - 20 * Math.exp(-(y - (yc - 20)) / 20); }
// state of floater f at story time tau: {p: anchor (hand) point, mode, def, alive, fall}
function floaterState(f, tau, t) {
  if (tau < f.tl) return { ground: 1 };
  const s = warpS(tau) - f.tl;
  const kx = 1 - Math.exp(-s / 2.5);
  let x = lerp(f.gx, f.xa, kx), z = lerp(f.gz, f.za, kx);
  let y = softCap(riseY(f, s), f.yc) + 1.12 + 0.9 * (1 - Math.exp(-s * 4)) * 0;
  y = Math.max(y, 1.12 + 0.95 * clamp(s / 0.2));
  let def = 0, mode = 'happy';
  if (tau > T_QUIET) {
    const y0 = softCap(riseY(f, warpS(T_QUIET) - f.tl), f.yc) + 1.12;
    def = ease(seg(tau, 16.2 + f.ph * 0.25, 26.5)) * 0.6;
    y = lerp(y0, f.ys, ease(seg(tau, 16.0 + f.ph * 0.2, 27.5)));
    if (f.xd !== undefined) { const kd = ease(seg(tau, 16, 26)); x = lerp(x, f.xd, kd); z = lerp(z, f.zd, kd); }
    const swa = f.k >= 1 && f.k <= 4 ? 0.3 : 1;
    x += 1.6 * swa * Math.sin(tau * 0.9 + f.ph) * WX.storm; z += 0.8 * swa * Math.sin(tau * 0.7 + f.ph * 2) * WX.storm;
    mode = 'scared';
  }
  if (f.lg && tau > 29) { const k = ease(seg(tau, 29, 35.6)); x = lerp(x, CATCH_HAND[0], k); z = lerp(z, CATCH_HAND[2], k); y = lerp(y, PY_CATCH - 1.08 + 0.5 * 9 * Math.pow(TAU_CATCH - T_POP_LG, 2) + 1.12, k); }
  const pops = f.tp;
  if (tau < pops) {
    let alive = f.n;
    if (f.lg) alive = tau < G(5) ? 3 : tau < G(9) ? 2 : 1;
    if (!f.lg && f.tl > tau - 0.25 && tau < 9) mode = 'happy';
    return { p: [x, y, z], mode, def, alive };
  }
  const dt = tau - pops;
  return { p: [x, y - 0.5 * 9 * dt * dt, z], fall: 1, dt, def, pop: [x, y, z] };
}
function laughNear(f, tau) { return tau > 8.9 && tau < 11.4 && (f.lg || (f.k >= 1 && f.k <= 4)); }

// ---------------------------------------------------------------- hero
const HERO_BASE = { col: HERO_COL, out: HERO_OUT, noLod: 1, keepNear: 1, noShadow: 1 };
const WALK = [[2.95, 11.5, 15.5], [5.9, 3.0, 7.2], [7.3, 0.0, 0.55]];
function walkAt(t) {
  if (t <= WALK[0][0]) return [WALK[0][1], WALK[0][2], 0];
  for (let i = 0; i < WALK.length - 1; i++) { const a = WALK[i], b = WALK[i + 1]; if (t <= b[0]) { const k = (t - a[0]) / (b[0] - a[0]); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), Math.atan2(b[2] - a[2], b[1] - a[1]) / DEG]; } }
  return [WALK[2][1], WALK[2][2], -90];
}
function heroSpec(t, tau) {
  if (t >= 2.95 && tau < 7.3) {
    const [x, z, h] = walkAt(tau);
    const dist = Math.hypot(x - 11.5, z - 15.5);
    return Object.assign({ x, y: 0, z, h, pose: walkPose(dist / 1.35, 26, 22, 5) }, HERO_BASE, { noShadow: 0 });
  }
  if (t >= 2.95 && tau < 7.6) {
    const c = climbSpec(heroPy(7.6), HERO_BASE), k = ease(seg(tau, 7.3, 7.6));
    const sp = Object.assign({ x: 0, y: 0.91, z: BODY_Z, h: -90, pose: P(Object.assign({}, STAND, { ground: 0, neck: -20 * k })) }, HERO_BASE);
    sp.ik = { R: c.ik.R, L: c.ik.L, wR: k, wL: k, poleR: c.ik.poleR, poleL: c.ik.poleL, FR: L3([0.08, 0.02, BODY_Z + 0.02], c.ik.FR, k * k), FL: L3([-0.08, 0.02, BODY_Z - 0.02], c.ik.FL, k * k), poleFR: [0, 0, -1], poleFL: [0, 0, -1] };
    return sp;
  }
  const py = heroPy(tau);
  if (tau > 37.2 && tau < 38.7) return catchSpec(tau, py);
  if (t > 46.0) {        // over the top
    const k = ease(seg(t, 46.0, 46.75)), ty = topY(0), c = climbSpec(CLIFF_H - 0.68, HERO_BASE);
    const sp = Object.assign({ x: 0, y: lerp(CLIFF_H - 0.68, ty + 0.35, k), z: lerp(BODY_Z, -0.35, k), h: -90 }, HERO_BASE);
    sp.pose = blend(c.pose, P({ ground: 0, lean: 38, neck: 10, lt: 80, lk: 110, rt: 25, rk: 60 }), k);
    sp.ik = { L: L3(c.ik.L, [-0.25, ty + 0.02, -0.3], k), R: L3(c.ik.R, [0.25, ty + 0.02, -0.3], k), poleL: [-1, -1, 0], poleR: [1, -1, 0] };
    if (k < 0.5) Object.assign(sp.ik, { FL: c.ik.FL, FR: c.ik.FR, poleFL: c.ik.poleFL, poleFR: c.ik.poleFR });
    return sp;
  }
  const sp = climbSpec(tau > 25.55 && tau < 28.0 ? 92.0 : py, Object.assign({}, HERO_BASE, { neck: tau > 28 && tau < 37 ? -30 : -14 }));
  sp.y = py;
  if (tau > 25.55 && tau < 28.0) {     // the slip: feet off, hanging, then reaching up
    const k = slipK(tau), sw = Math.sin(tau * 5);
    delete sp.ik.FR; delete sp.ik.FL;
    sp.pose = P({ ground: 0, lean: 2, neck: -40, lt: 10 + 12 * sw, lk: 24 + 10 * sw, rt: 4 - 12 * sw, rk: 18, lsa: 160, rsa: 160 });
    const rung = Math.round((py + 0.72) / RS);
    sp.ik.L = [-0.17, rung * RS + 0.03, LAD_Z + 0.03];
    const reach = ease(seg(tau, 27.1, 27.85));
    sp.ik.R = L3([0.17, rung * RS + 0.03, LAD_Z + 0.03], [0.17, (rung + 2) * RS + 0.03 + 0.1 * Math.sin(Math.PI * reach), LAD_Z + 0.03 + 0.12 * Math.sin(Math.PI * reach)], reach);
    if (tau > 27.85) { const fk = ease(seg(tau, 27.85, 28.0)); sp.ik.FR = [0.12, (rung - 3) * RS + 0.04, LAD_Z + 0.07]; sp.ik.FL = [-0.12, (rung - 3) * RS + 0.04, LAD_Z + 0.07]; sp.pose.lk = lerp(sp.pose.lk, 60, fk); }
  }
  return sp;
}
function catchSpec(tau, py) {
  const sp = climbSpec(PY_CATCH, Object.assign({}, HERO_BASE, { neck: -6 }));
  sp.y = py;
  const reach = ease(seg(tau, 37.2, TAU_CATCH));
  const pull = ease(seg(tau, 37.9, 38.6));
  const hold = [CATCH_HAND[0], CATCH_HAND[1] - 0.08 * Math.sin(Math.PI * clamp((tau - TAU_CATCH) / 0.3)), CATCH_HAND[2]];
  sp.ik.R = L3(L3(sp.ik.R, hold, reach), [0.28, PY_CATCH - 0.35, 0.62], pull);
  sp.ik.poleR = [1, -0.4, 1];
  sp.pose.neck = 20 * reach * (1 - pull);
  sp.pose.lean = 9 - 10 * reach * (1 - pull);
  return sp;
}
function lgSpec(st, tau, t) {
  const base = { col: LG_COL, noLod: 1, noShadow: 1, keepNear: 1, ph: LG.ph };
  if (tau >= TAU_CATCH && tau < 38.7) {
    const hs = catchSpec(tau, PY_CATCH), hand = hs.ik.R;
    const k = ease(seg(tau, 37.9, 38.45));
    const sw = Math.sin((tau - TAU_CATCH) * 5) * Math.exp(-(tau - TAU_CATCH) * 1.5);
    const cl = climbSpec(PY_CATCH - 2.0, { col: LG_COL, ph: 0.6 });
    const sp = Object.assign({}, base, { x: lerp(hand[0] + 0.1 * sw, cl.x, k), y: lerp(hand[1] - 1.08, cl.y, k), z: lerp(hand[2] + 0.1 * sw, cl.z, k), h: lerp(-60, -90, k) });
    sp.pose = blend(P({ ground: 0, lean: -4, neck: -40, lt: 20 + 20 * sw, lk: 40, rt: 6 - 20 * sw, rk: 30, lsa: 170, rsa: 120 + 30 * sw, lea: 10, rea: 40, lab: 10, rab: 30 }), cl.pose, k);
    sp.ik = { L: L3(hand, cl.ik.L, k), wL: 1, poleL: [-1, -1, 0.5] };
    if (k > 0) Object.assign(sp.ik, { R: cl.ik.R, wR: k, poleR: cl.ik.poleR, FR: k > 0.5 ? cl.ik.FR : undefined, FL: k > 0.5 ? cl.ik.FL : undefined, poleFR: cl.ik.poleFR, poleFL: cl.ik.poleFL });
    return sp;
  }
  if (tau >= 38.7) { const c = climbSpec(heroPy(tau) - 2.0, { col: LG_COL, ph: 0.6, neck: -20 }); c.ph = LG.ph; return c; }
  return null;
}

// ---------------------------------------------------------------- people list for a frame
function peopleSpecs(t, tau) {
  const out = [];
  let launched = 0;
  for (const f of FL) {
    if (f.lg && tau >= TAU_CATCH) { const s = lgSpec(null, tau, t); if (s) out.push({ sp: s }); continue; }
    const st = floaterState(f, tau, t);
    if (st.ground) {
      if (tau > 9) continue;
      const h = Math.atan2(STALL.z - f.gz, STALL.x - f.gx) / DEG;
      const hop = Math.max(0, Math.sin(t * 9 + f.ph)) * 0.05;
      const cheer = hash(f.k * 3.3) > 0.5;
      out.push({ sp: { x: f.gx, y: hop, z: f.gz, h, col: f.col, noLod: 1, pose: P(Object.assign({}, STAND, cheer ? { rsa: 150 + 15 * Math.sin(t * 8 + f.ph), rea: 20, rab: 20 } : { rsa: 40, rea: 60, lsa: 40, lea: 60 })) } });
      continue;
    }
    launched++;
    if (st.fall) {
      if (st.p[1] < -5) continue;
      out.push({ sp: fallSpec(st.p, tau, { ph: f.ph, col: f.col, h: 90 + f.ph * 30, keepNear: f.keepNear }), pop: st.pop, dt: st.dt, f });
      continue;
    }
    let mode = st.mode;
    if (laughNear(f, tau)) mode = 'laugh';
    const hp = [0, heroPy(tau) + 0.6, BODY_Z];
    let h = mode === 'laugh' ? Math.atan2(hp[2] - st.p[2], hp[0] - st.p[0]) / DEG : 90 + 40 * Math.sin(f.ph);
    const sp = hangSpec(st.p, tau, { ph: f.ph, col: f.col, h, keepNear: f.keepNear }, mode);
    out.push({ sp, bundle: { A: st.p, def: st.def, alive: st.alive ?? f.n }, f });
  }
  return { list: out, launched };
}

// ---------------------------------------------------------------- frame rendering of the world
function renderWorld(t, tau, opt = {}) {
  FOG.col = fogColor();
  drawSky(t);
  if (WX.gold < 0.5) drawMountains();
  const cl = []; const dens = opt.dens ?? 1;
  for (let i = 0; i < CLOUDS.length; i++) { if (hash(i * 9.1) > dens) continue; const it = cloudItem(CLOUDS[i], t); cl.push(it); }
  const back = cl.filter(c => c.z < 0).sort((a, b) => b.depth - a.depth);
  for (const c of back) c.draw();
  if (opt.seaY) drawSea(opt.seaY);
  if (!opt.noGround) drawGround();
  drawCliff();
  drawLadder();
  const items = cl.filter(c => c.z >= 0);
  if (C.y < 40) { for (const tr of TREES) items.push(treeItem(tr)); items.push(stallItem(t, opt.taken || 0)); items.push(discSignItem()); }
  // people
  const { list } = peopleSpecs(t, tau);
  const hs = heroSpec(t, tau); list.push({ sp: hs, hero: 1 });
  if (opt.vendor) list.push({ sp: opt.vendor, vendorBundle: 1 });
  for (const e of list) {
    const F = buildFigure(e.sp);
    const anchor = e.bundle ? e.bundle.A : null;
    if (!F && !anchor) continue;
    if (!e.hero && !e.sp.keepNear) { const pc = F ? [F.WJ[3], F.WJ[4], F.WJ[5]] : anchor; const near = e.dt !== undefined ? 2.2 : 2.4; if (dist3(...pc) < near || (anchor && dist3(anchor[0], anchor[1] + 1.1, anchor[2]) < 1.6)) continue; }
    const dpt = F ? dist3(F.WJ[3], F.WJ[4], F.WJ[5]) : dist3(...anchor);
    items.push({ depth: dpt, draw() {
      if (F) {
        if (!e.sp.noShadow && C.y < 30) drawShadow(e.sp.x, 0, e.sp.z, 0.42, 0.6);
        if (e.hero && F.scale * 1.8 < 40) additive(() => glow(GLOW_WARM, F.SJ[3], F.SJ[4], Math.max(14, F.scale * 2.5), 0.6));
        if (F.scale * 1.8 < 2.5) { ctx.fillStyle = rgb(figColors(F).body); ctx.fillRect(F.SJ[3] - 1, F.SJ[4] - 1, 2, 2); }
        else drawFigure(F);
      }
      if (e.bundle) drawBundle(e.bundle.A, { n: e.f.n, cols: e.f.cols, seed: e.f.seed, r: 0.3 }, tau, { def: e.bundle.def, alive: e.bundle.alive, wind: WX.storm * 0.3 * Math.sin(tau + e.f.ph) });
      if (e.vendorBundle && e.sp.offer) drawBundle(e.sp.offer, { n: 2, cols: [0, 1], seed: 1, r: 0.24, L: 0.7 }, t);
      if (e.f && e.f.lg && !e.pop && e.bundle && e.bundle.alive < 3) {    // LG's pops
        for (const [tp, i] of [[G(5), 2], [G(9), 1]]) { const k = (tau - tp) / 0.32; if (k > 0 && k < 1) { const pts = bundlePts(e.bundle.A, 3, tau, e.f.seed); drawPop(pts[i], k, BAL_COLS[e.f.cols[i]]); } }
      }
      if (e.pop && e.dt < 0.4) { const pts = bundlePts(e.pop, e.f.n, tau, e.f.seed); pts.forEach((p, i) => drawPop(p, (e.dt - i * 0.04) / 0.32, BAL_COLS[e.f.cols[i % 4]])); }
    } });
  }
  items.sort((a, b) => b.depth - a.depth);
  for (const it of items) it.draw();
}
function drawSea(y) {
  const s = clipPoly([[-4000, y, -4000], [4000, y, -4000], [4000, y, 4000], [-4000, y, 4000]]);
  if (s.length < 3) return;
  pathPoly(s);
  const hz = horizonY(), g = ctx.createLinearGradient(0, hz, 0, H);
  g.addColorStop(0, rgb(mix([255, 214, 170], FOG.col, 0.5))); g.addColorStop(0.3, rgb([240, 176, 164])); g.addColorStop(1, rgb([176, 120, 140]));
  ctx.fillStyle = g; ctx.fill();
}

// ---------------------------------------------------------------- cameras
function camAt(t, tau) {
  const py = heroPy(tau);
  let cam;
  if (t < 2.95) {                    // hook: storm, pops above, people falling past
    const k = t / 2.95;
    cam = look(lerp(4.0, 3.4, k), py - lerp(1.4, 0.8, k), lerp(7.8, 7.0, k), -0.2, py + 3.0, 0.4, 60);
  } else if (t < 4.3) {
    cam = lookK(t, 2.95, 4.3, [1.0, 4.2, 22], [1.8, 4.3, 20.4], [6.2, 2.4, 5.0], [6.4, 2.7, 5.0], 44, 42);
  } else if (t < 5.6) {
    cam = lookK(t, 4.3, 5.6, [13.5, 0.6, 18.5], [13.3, 0.7, 18.2], [6, 5, 6.5], [5.5, 9, 6], 60, 62);
  } else if (t < 7.0) {
    cam = lookK(t, 5.6, 7.0, [-2.8, 1.6, 10.5], [-2.8, 1.6, 8.0], [4.2, 1.4, 7.4], [1.4, 1.4, 2.8], 52, 52, x => x);
  } else if (t < 8.9) {
    cam = lookK(t, 7.0, 8.9, [1.6, 0.9, 5.2], [1.4, 1.8, 4.6], [0, 2.6, 0.2], [0, 3.6, 0.2], 62, 64);
    if (t > 7.6) cam = look(cam.x0 ?? lerp(1.6, 1.4, seg(t, 7, 8.9)), lerp(0.9, 1.8, seg(t, 7, 8.9)), lerp(5.2, 4.6, seg(t, 7, 8.9)), 0, py + 1.7, 0.2, 63);
  } else if (t < 11.2) {
    cam = lookK(t, 8.9, 11.2, [-5.2, 14.6, 10.2], [-4.8, 15.4, 9.8], [0.4, 15.2, 1.5], [0.4, 16.2, 1.5], 50, 50, x => x);
  } else if (t < 13.9) {
    const k = seg(t, 11.2, 13.9), cy = lerp(14, 30, k);
    cam = look(1.3, cy, 3.2, -0.1, py + 0.8, 0.2, 60);
  } else if (t < T_QUIET) {
    cam = lookK(t, 13.9, T_QUIET, [5, 176, 23.5], [5.2, 175, 23], [1, 67, 0.5], [1, 68, 0.5], 56, 54, x => x);
  } else if (t < 18.4) {
    cam = lookK(t, T_QUIET, 18.4, [3.6, py - 5.5, 6.4], [3.2, py - 4.8, 6.0], [-0.6, py + 12, -2], [-0.6, py + 13, -2], 64, 64, x => x);
  } else if (t < 21.4) {
    const st = floaterState(LG, tau, t), p = st.p;
    cam = look(p[0] + 2.4, p[1] - 0.4, p[2] + 3.4, p[0], p[1] - 0.1, p[2], 52);
  } else if (t < 23.4) {
    cam = lookK(t, 21.4, 23.4, [0.5, py + 1.85, 1.45], [0.45, py + 1.8, 1.35], [0.0, py + 0.7, 0.15], [0.0, py + 0.75, 0.15], 52, 50, x => x);
  } else if (t < 25.5) {
    cam = lookK(t, 23.4, 25.5, [1.1, py - 1.8, 2.4], [1.0, py - 1.6, 2.2], [0, py + 2.6, 0.2], [0, py + 2.8, 0.2], 60, 60, x => x);
  } else if (t < 26.45) {
    cam = look(-2.6, 91.6, 3.4, 0, 91.4, 0.3, 54);
  } else if (t < 27.1) {
    const p = floaterState(LG, tau, t).p;
    cam = look(p[0] - 2.2, p[1] + 1.4, p[2] + 2.8, p[0], p[1] + 0.6, p[2], 54);
  } else if (t < T_DROP) {
    cam = lookK(t, 27.1, T_DROP, [-1.4, 92.4, 1.7], [-1.35, 92.5, 1.65], [0.05, 92.5, 0.2], [0.05, 92.6, 0.2], 48, 46, x => x);
  } else if (t < G(0)) {
    cam = look(1.4, py - 2.4, 3.0, -0.2, py + 4, 0.3, 64);
  } else if (t < G(2)) {
    cam = look(-4.5, py + 0.5, 6.5, 0.5, py + 2.5, 0.5, 58);
  } else if (t < G(4)) {
    cam = look(0.5, py + 4.5, 1.6, 0, py - 6, 0.6, 62);
  } else if (t < G(6)) {
    cam = look(1.6, py - 0.8, 3.4, 0, py + 1.2, 0.3, 56);
  } else if (t < G(8)) {
    const k = seg(t, G(6), G(8));
    cam = look(lerp(-24, -20, k), py + lerp(5, 8, k), lerp(38, 33, k), 0, py + 5, 0, 56);
  } else if (t < G(10)) {
    cam = look(-2.6, py + 0.6, 1.8, 0, py + 0.8, 0.4, 50);
  } else if (t < 37.45) {
    cam = look(1.5, py - 1.0, 2.8, 0.4, py + (t > 36.6 ? 3.5 : 6), 0.6, 62);
  } else if (t < 37.86) {
    cam = look(-2.6, PY_CATCH - 0.4, 3.2, 0.35, PY_CATCH - 0.3, 0.6, 50);
  } else if (t < 39.6) {
    cam = lookK(t, 37.86, 39.6, [-3.4, PY_CATCH - 0.6, 4.4], [-3.0, PY_CATCH - 0.2, 4.0], [0.2, PY_CATCH - 0.6, 0.4], [0.2, PY_CATCH - 0.2, 0.4], 50, 50, x => x);
  } else if (t < 41.35) {
    cam = look(2.6, py - 4.6, 5.0, 0, py + 2.0, 0.2, 58);
  } else if (t < 43.4) {
    cam = look(-1.4, py - 0.5, 2.6, 0, py + 1.2, 0.3, 54);
  } else if (t < 45.2) {
    cam = lookK(t, 43.4, 45.2, [-9, 149.5, 5.2], [-8.4, 150.5, 4.8], [1.5, 152.5, 2.2], [1.5, 154, 2.2], 52, 50, x => x);
  } else {
    cam = lookK(t, 45.2, T_WHITE, [1.4, CLIFF_H + 2.2, -2.2], [2.4, CLIFF_H + 3.8, -4.4], [0, CLIFF_H - 1.5, 0.4], [0, CLIFF_H, 0.2], 54, 54, x => x);
  }
  let sh = [0, 0, 0];
  for (const [tc, a] of [[0.06, 0.35], [1.62, 0.2], [T_DROP, 0.5], [G(4), 0.25], [G(10), 0.25], [37.46, 0.2], [25.55, 0.25]]) { const s = shake(t, tc, a); sh = vadd(sh, s); }
  cam.x += sh[0] * 0.3; cam.y += sh[1] * 0.3; cam.yaw += sh[0] * 1.2; cam.pitch += sh[1] * 1.2;
  return cam;
}

// ---------------------------------------------------------------- weather per frame
const BOLTS = [[0.06, 1], [1.62, 0.8], [17.1, 0.4], [23.9, 0.5], [T_DROP, 1], [G(4), 0.8], [G(7), 0.9], [G(10), 0.8], [38.95, 0.6], [40.6, 0.5]];
function setWeather(t, tau) {
  WX.storm = t < 2.95 ? 1 : t < T_QUIET ? 0 : t < 41.35 ? ease(seg(t, T_QUIET, 18.0)) : t < 43.4 ? 1 - ease(seg(t, 41.35, 43.4)) : 0;
  WX.night = t > 11.2 && t < 13.9 ? Math.pow(0.5 - 0.5 * Math.cos(2 * Math.PI * (t - 11.2) / 0.9), 1.4) : 0;
  WX.gold = t >= 43.4 ? 1 : t > 41.35 ? ease(seg(t, 42.4, 43.4)) * 0.6 : 0;
  WX.cloudIn = t > 41.35 && t < 43.4 ? 1 : 0;
  let fl = 0;
  for (const [tb, a] of BOLTS) { const k = (t - tb); if (k >= 0 && k < 0.5) fl = Math.max(fl, a * Math.exp(-k * 9) * (k < 0.12 ? (Math.sin(k * 120) > -0.3 ? 1 : 0.4) : 1)); }
  WX.flash = fl * Math.max(WX.storm, t < 2.95 ? 1 : 0);
  FOG.dens = WX.cloudIn ? 0.12 : WX.gold > 0.5 ? 0.003 : lerp(0.0035, 0.009, WX.storm);
}

// ---------------------------------------------------------------- captions
function caption(text, t, t0, t1, y = 300, size = 46, noAnim) {
  if (t < t0 || t > t1) return;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let sz = size; ctx.font = `800 ${sz}px Inter`;
  const meas = s => { ctx.font = `800 ${s}px Inter`; const ch = [...text]; return ch.reduce((a, c) => a + ctx.measureText(c).width, 0) + s * 0.16 * (ch.length - 1); };
  while (meas(sz) > 640 && sz > 24) sz -= 2;
  ctx.font = `800 ${sz}px Inter`;
  const sp = sz * 0.16, chars = [...text];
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
  for (const [tc, a] of [[T_DROP, 0.8], [2.95, 0.6], [T_BRKE, 0.2]]) { const k = (t - tc) / 0.16; if (k >= 0 && k < 1) { ctx.fillStyle = `rgba(255,255,255,${a * (1 - k)})`; ctx.fillRect(0, 0, W, H); } }
  const g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H * 0.5, H * 0.8);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.035; ctx.globalCompositeOperation = 'overlay';
  const ox = (hash(Math.floor(t * 30)) * 256) | 0, oy = (hash(Math.floor(t * 30) + 7) * 256) | 0;
  for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) ctx.drawImage(GRAIN, x, y);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}

// ---------------------------------------------------------------- frame
function vendorSpec(t) {
  const sp = { x: VENDOR.x, y: 0, z: VENDOR.z, h: 90, col: SUITC, suit: 1, tie: [200, 30, 60], noLod: 1 };
  const offer = t > 5.5 && t < 6.9 ? ease(seg(t, 5.5, 5.8)) * (1 - ease(seg(t, 6.6, 6.9))) : 0;
  const hand = t < 5.5 ? (Math.sin(t * 6) > 0 ? 1 : 0.4) : offer;
  if (offer > 0) { const [hx, hz] = walkAt(Math.min(t, 6.2)); sp.h = lerp(90, Math.atan2(hz - VENDOR.z, hx - VENDOR.x) / DEG, offer); }
  const hr = sp.h * DEG, fx = Math.cos(hr), fz = Math.sin(hr);
  sp.pose = P(Object.assign({}, STAND, { lean: 4, neck: 6 }));
  const hp = [VENDOR.x + fx * 0.55 * hand, 1.25 + 0.15 * hand, VENDOR.z + fz * 0.55 * hand];
  sp.ik = { R: hp, wR: 1, poleR: [0, -1, 0] };
  sp.offer = t < 7 ? hp : null;
  return sp;
}
function renderFrame(t) {
  if (t >= T_WHITE && t < T_SUN) { ctx.fillStyle = '#fffaf0'; ctx.fillRect(0, 0, W, H); return; }
  if (t >= T_SUN) { renderSummit(t); post(t); return; }
  const tau = storyTau(t);
  TAU_CATCH = tauOf(37.46);
  setWeather(t, tau);
  const cam = camAt(t, tau); setCam(cam);
  const dens = t < T_QUIET && t >= 2.95 ? 0.3 : 1;
  const launched = FL.filter(f => f.tl < tau).length;
  renderWorld(t, tau, { dens, taken: Math.min(22, launched * 0.8), vendor: t < 9 && t >= 2.95 ? vendorSpec(t) : null, seaY: t > 43.3 ? 132 : 0, noGround: t > 43.3 });
  // rain + lightning
  if (WX.storm > 0.05 && !WX.cloudIn) {
    for (const [tb, a, sd] of BOLTS.map((b, i) => [b[0], b[1], i])) { const k = t - tb; if (k >= 0 && k < 0.16 && WX.storm > 0.3) drawBolt(sd * 17 + 3, 120 + hash(sd) * 480, -20, 380 + hash(sd * 2) * 300, a * (Math.sin(k * 140) > -0.2 ? 1 : 0.3)); }
    drawRain(t, WX.storm, 0.22);
  }
  if (WX.flash > 0.01) { ctx.fillStyle = `rgba(220,230,255,${0.35 * WX.flash})`; ctx.fillRect(0, 0, W, H); }
  if (WX.cloudIn) { const k = seg(t, 41.35, 43.4); ctx.fillStyle = `rgba(255,${lerp(236, 214, k) | 0},${lerp(220, 170, k) | 0},${0.25 + 0.2 * k})`; ctx.fillRect(0, 0, W, H); }
  if (t > 46.3 && t < T_WHITE) { ctx.fillStyle = `rgba(255,250,240,${easeIn(seg(t, 46.3, T_WHITE))})`; ctx.fillRect(0, 0, W, H); }
  caption('THEY ALL FELL.', t, 0.25, 1.45, 560, 56);
  caption('EXCEPT ONE.', t, 1.55, 2.85, 560, 56);
  caption('MOTIVATION WAS FREE.', t, 3.2, 5.45);
  caption('HE CHOSE THE LADDER.', t, 5.8, 8.75);
  caption('THEY LAUGHED.', t, 9.2, 11.1);
  caption('ONE STEP A DAY.', t, 11.5, 13.8);
  caption('THEN THE STORM CAME.', t, 15.9, 18.2);
  caption('THE FEELING FADED.', t, 18.8, 21.2);
  caption('HE KEPT CLIMBING.', t, 21.8, 25.3);
  post(t);
}

// ---------------------------------------------------------------- summit above the clouds
function renderSummit(t) {
  WX.storm = 0; WX.night = 0; WX.gold = 1; WX.cloudIn = 0; WX.flash = 0;
  FOG.col = [255, 200, 160]; FOG.dens = 0.0025;
  const k = ease(seg(t, 49.2, T_END));
  const ty = topY(0);
  const cam = look(lerp(-0.6, -5, k), ty + lerp(1.6, 6, k), lerp(-4.6, -15, k), lerp(2.2, 4, k), ty + lerp(1.0, -1, k), 30, lerp(52, 56, k));
  setCam(cam);
  const hz = horizonY();
  const g = ctx.createLinearGradient(0, hz - 1250, 0, hz + 6);
  g.addColorStop(0, '#29356e'); g.addColorStop(0.4, '#6b4c8a'); g.addColorStop(0.66, '#d8697a'); g.addColorStop(0.86, '#ff9e6a'); g.addColorStop(0.96, '#ffcf86'); g.addColorStop(1, '#fff0c0');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const sp = proj(C.x + SUN_DIR[0] * 3000, C.y + 120, C.z + SUN_DIR[2] * 3000);
  if (sp) { additive(() => { glow(GLOW_WARM, sp[0], sp[1], 480, 0.8); glow(GLOW_W, sp[0], sp[1], 140, 0.95);
      for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.32 + Math.sin(t * 0.4 + i) * 0.04, L = 1400, wd = 0.05; ctx.beginPath(); ctx.moveTo(sp[0], sp[1]); ctx.lineTo(sp[0] + Math.cos(a - wd) * L, sp[1] + Math.sin(a - wd) * L); ctx.lineTo(sp[0] + Math.cos(a + wd) * L, sp[1] + Math.sin(a + wd) * L); ctx.closePath(); ctx.fillStyle = `rgba(255,220,170,${0.05 + 0.03 * hash(i)})`; ctx.fill(); } });
    ctx.beginPath(); ctx.arc(sp[0], sp[1], 42, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,250,232,0.97)'; ctx.fill(); }
  drawSea(132);
  const cl = CLOUDS.map(c => cloudItem(c, t)).sort((a, b) => b.depth - a.depth);
  for (const c of cl) c.draw();
  drawCliff();
  // hero + LG on the summit, others climbing over the edge
  const list = [];
  list.push(Object.assign({ x: 0.2, y: ty, z: -1.4, h: 90 + 12, pose: P(Object.assign({}, STAND, { neck: -6, lsa: 8, rsa: 8 })) }, HERO_BASE));
  const lk = ease(seg(t, 48.2, 49.2));
  list.push({ x: lerp(-0.3, -1.3, lk), y: ty, z: lerp(-0.2, -1.0, lk), h: 90 + 25, col: LG_COL, noLod: 1, noShadow: 1, pose: blend(P({ lean: 50, neck: 30, lt: 90, lk: 110, rt: 30, rk: 90, lsa: 60, rsa: 60, ground: 1 }), P(Object.assign({}, STAND, { neck: -4 })), lk) });
  const built = list.map(buildFigure).filter(Boolean).sort((a, b) => b.depth - a.depth);
  for (const F of built) { if (F.a.col === HERO_COL) additive(() => glow(GLOW_WARM, F.SJ[3], F.SJ[4], F.scale * 2.4, 0.5)); drawFigure(F); }
  ctx.fillStyle = 'rgba(255,140,90,0.05)'; ctx.fillRect(0, 0, W, H);
  if (t < T_SUN + 0.7) { ctx.fillStyle = `rgba(255,250,240,${1 - ease(seg(t, T_SUN, T_SUN + 0.7))})`; ctx.fillRect(0, 0, W, H); }
  endText(t);
  if (t > 52.45) { ctx.fillStyle = `rgba(0,0,0,${ease(seg(t, 52.45, 52.95))})`; ctx.fillRect(0, 0, W, H); }
}
function endText(t) {
  const t0 = 50.4; if (t < t0) return;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const [txt, sz0, y, dl, gold] of [['MOTIVATION FADES.', 96, 250, 0, 0], ['DISCIPLINE STAYS.', 112, 362, 0.45, 1]]) {
    const k = easeOut3(seg(t, t0 + dl, t0 + dl + 0.45)); if (k <= 0) continue;
    let sz = sz0; ctx.font = `${sz}px Anton`; while (ctx.measureText(txt).width > 650) { sz -= 2; ctx.font = `${sz}px Anton`; }
    const s = 1 + 0.22 * (1 - k);
    ctx.save(); ctx.translate(W / 2, y); ctx.scale(s, s); ctx.globalAlpha = k;
    ctx.shadowColor = 'rgba(60,15,45,0.7)'; ctx.shadowBlur = 30;
    ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(58,18,48,0.9)'; ctx.lineWidth = sz * 0.1; ctx.strokeText(txt, 0, 0); ctx.shadowBlur = 0;
    if (gold) { const g = ctx.createLinearGradient(0, -sz / 2, 0, sz / 2); g.addColorStop(0, '#fff3c8'); g.addColorStop(1, '#ffc35a'); ctx.fillStyle = g; } else ctx.fillStyle = '#ffffff';
    ctx.fillText(txt, 0, 0); ctx.restore();
  }
  ctx.restore();
}
