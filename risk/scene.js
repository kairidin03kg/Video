// No Risk No Freedom — timeline, cameras, captions, post
const Y1 = FL[1].y0, Y2 = FL[2].y0;
const CAM_F = { p: [-0.9, 2.1, -5.4], q: [0.1, 1.7, 4.5], f: 50 };
const CAM_M = { p: [0, Y1 + 2.95, -5.4], q: [0, Y1 + 1.25, 3.4], f: 50 };
const CAM_M2 = { p: [0.25, Y1 + 2.85, -4.9], q: [0.1, Y1 + 1.25, 3.4], f: 50 };
const CAM_C = { p: [0.1, Y2 + 1.55, -4.7], q: [0.1, Y2 + 1.15, 3.0], f: 52 };
const CAM_C2 = { p: [0.35, Y2 + 1.5, -4.1], q: [0.3, Y2 + 1.12, 3.0], f: 52 };
const CAM_C3 = { p: [0.75, Y2 + 1.35, -2.7], q: [0.65, Y2 + 1.05, 3.0], f: 48 };
const CAM_M3 = { p: [0, Y1 + 2.8, -4.6], q: [0, Y1 + 1.45, 3.4], f: 50 };
const CAM_F2 = { p: [-0.7, 2.5, -6.6], q: [0.1, 1.5, 5.0], f: 50 };
const CAM_F3 = { p: [0.95, 1.5, -2.5], q: [0.12, 1.25, 1.0], f: 44 };
const KK = (t, t0, t1, A, Bc, e) => lookK(t, t0, t1, A.p, Bc.p, A.q, Bc.q, A.f, Bc.f, e);
function towerCam(t) {
  if (t < 2.95) return lookK(t, 0, 2.95, [-1.25, 1.42, -3.2], CAM_F.p, [0.0, 1.25, 1.2], CAM_F.q, 46, 50, x => 1 - Math.pow(1 - x, 1.6));
  if (t < 3.85) return KK(t, 2.95, 3.85, CAM_F, CAM_M);
  if (t < 5.45) return KK(t, 3.85, 5.45, CAM_M, CAM_M2, x => x);
  if (t < 6.25) return KK(t, 5.45, 6.25, CAM_M2, CAM_C);
  if (t < 9.0) return KK(t, 6.25, 9.0, CAM_C, CAM_C2, x => x);
  if (t < 10.3) return KK(t, 9.0, 10.3, CAM_C2, CAM_C3);
  if (t < 11.1) return KK(t, 10.3, 11.1, CAM_C3, CAM_M);
  if (t < 12.35) return KK(t, 11.1, 12.35, CAM_M, CAM_M3, x => x);
  if (t < 14.1) return KK(t, 12.35, 14.1, CAM_M3, CAM_F2);
  return KK(t, 14.1, T_PAY, CAM_F2, CAM_F3, x => 1 - Math.pow(1 - x, 2));
}
// ---- trickle-down coins
function trickleCEO(t) {
  for (let k = 0; k < 3; k++) {
    const t0 = 9.98 + k * 0.07, tau = t - t0; if (tau < 0) continue;
    const f = CE.fun, y = f.top + 0.22 - 0.5 * 9.8 * tau * tau;
    if (y < f.bot) continue;
    const x = f.x + 0.05 - 0.04 * k + (y < f.top ? (f.x - (f.x + 0.05 - 0.04 * k)) * seg(f.top - y, 0, 0.3) : 0);
    drawCoin(x, y, f.z - 0.02 * k, 0.05, { glow: 0.7, rot: tau * 9 });
  }
}
function trickleMgmt(t) {
  const f = MG.fun;
  for (let k = 0; k < 3; k++) {
    const t0 = 11.15 + k * 0.16, tau = t - t0; if (tau < 0) continue;
    const y = f.top + 0.45 - 0.5 * 9.8 * tau * tau;
    if (k < 2) { // snatched into the front tanks
      if (y > f.top - 0.1) { drawCoin(f.x + 0.03 * (k - 0.5), y, f.z, 0.05, { glow: 0.7, rot: tau * 8 }); continue; }
      const tb = Math.sqrt(2 * 0.55 / 9.8), q = tau - tb; if (q > 0.55) continue;
      const tk = MG.tanks[2 + k], kk = q / 0.55;
      const x = lerp(f.x, tk.x, kk), z = lerp(f.z, tk.z, kk), yy = lerp(f.top - 0.1, Y1 + 1.4, kk) + Math.sin(kk * Math.PI) * 0.7;
      drawCoin(x, yy, z, 0.05, { glow: 0.7, rot: q * 10 });
    } else {
      if (y > f.bot) drawCoin(f.x, y, f.z, 0.05, { glow: 0.8, rot: tau * 8 });
    }
  }
}
function mgrSnatch(tk, t, o) {
  const s = managerAt(tk, t);
  if (o >= 2) { // front managers look at the funnel and reach
    const k = ease(seg(t, 11.2, 11.5)) * (1 - ease(seg(t, 12.0, 12.4)));
    if (k > 0) {
      const tgt = [lerp(tk.x, MG.fun.x, 0.55), Y1 + 2.0, lerp(tk.z, MG.fun.z, 0.5)];
      s.ik.R = L3(s.ik.R, tgt, k); s.pose = Object.assign({}, s.pose, { lean: 16 + 14 * k, neck: 14 - 30 * k });
      s.coinR = t > 11.65 && k > 0.5 ? 1 : 0;
    }
  }
  return s;
}
// payout coin falling onto the hero's machine
function payCoin(t) {
  const m = HERO_M, t0 = 14.62, tau = t - t0; if (tau < 0) return null;
  const y = FL[0].y1 - 0.5 * 9.8 * tau * tau * 0.85;
  if (y > 1.36) return [m.x - 0.05, y, m.z + 0.3, tau];
  if (t < 15.92) return [m.x - 0.05, 1.355, m.z + 0.27, 0, 1];
  return null;
}
// ---- hero in the factory
function heroFactory(t) {
  const m = HERO_M, base = workerAt(m, t);
  base.col = SILVER; base.noLod = 1;
  if (t < T_PAY) { base.coinR = 0; return base; }
  const th = crankAng(m, t), hp = handleAt(m, th);
  const sp = { x: base.x, z: base.z };
  // coin pick-up and look (15.62 - 17.4)
  const pick = [m.x - 0.05, 1.42, m.z + 0.25], face = [m.x + 0.08, 1.4, m.z - 0.64];
  const k1 = ease(seg(t, T_PAY, 15.95)), k2 = ease(seg(t, 15.95, 16.5)), k3 = ease(seg(t, 17.25, 17.7));
  let R = L3(L3(L3(hp, pick, k1), face, k2), [hp[0], hp[1], hp[2] - 0.03], k3);
  base.ik.R = R;
  base.coinR = t > 15.9 ? 1 : 0;
  base.pose = Object.assign({}, base.pose, { neck: 14 + 22 * k2 * (1 - k3), lean: base.pose.lean - 14 * k2 * (1 - k3) });
  base.h = 180 + 42 * k2 * (1 - k3);
  // stop and release (19.9 - 20.6)
  const r = ease(seg(t, 19.95, 20.45));
  if (r > 0) {
    base.ik.wR = 1 - r; base.ik.wL = 1 - r;
    base.pose = blend(base.pose, P({ lean: 2, neck: 6, lt: 4, rt: -4, lk: 3, rk: 3, lsa: 5, rsa: 22, lea: 10, rea: 40, lab: 8, rab: 10 }), r);
    if (t > 20.35) base.coinR = 0;
  }
  // straighten and turn toward camera, then walk away (+x)
  const s = ease(seg(t, 20.5, 21.1));
  if (s > 0) { base.pose = blend(base.pose, STAND, s); base.x = lerp(base.x, m.x + 0.55, s); base.z = lerp(base.z, m.z - 0.55, s); base.h = lerp(180, 270, s); }
  if (t > 21.25) {
    const w = t - 21.25, k = ease(seg(t, 21.25, 21.5));
    base.h = lerp(270, 360, k); base.x = m.x + 0.55 + Math.max(0, w - 0.1) * 1.3; base.pose = blend(STAND, walkPose(w * 1.7), k);
  }
  return base;
}
function droppedCoin(t) { // coin falls from his hand at 20.35
  if (t < 20.35) return;
  const m = HERO_M, tau = t - 20.35, x0 = m.x + 0.3, y0 = 1.0, z0 = m.z - 0.45;
  let y = y0 - 0.5 * 9.8 * tau * tau, x = x0 + 0.2 * tau, rot = tau * 12;
  const tf = Math.sqrt(2 * (y0 - 0.03) / 9.8);
  if (tau > tf) { const q = tau - tf; y = 0.03 + Math.abs(Math.sin(q * 9)) * 0.12 * Math.exp(-q * 5); x = x0 + 0.2 * tf + 0.25 * (1 - Math.exp(-q * 2)); rot = 0; }
  drawCoin(x, y, z0, 0.05, { glow: 0.7, rot, sq: tau > tf ? 0.35 : 0.8 });
}
function payFlash(t) {
  return m => {
    const k = (t - T_PAY) / 0.5; if (k < 0 || k > 1) return;
    const hp = handleAt(m, crankAng(m, t)), p = proj(hp[0], hp[1], hp[2]); if (!p) return;
    additive(() => glow(GLOW_G, p[0], p[1], C.f / p[2] * (0.25 + 0.6 * k), 0.9 * (1 - k)));
  };
}
// ---- captions
function caption(text, t, t0, t1, y = 300, size = 46) {
  if (t < t0 || t > t1) return;
  ctx.save(); ctx.font = `800 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const sp = size * 0.16, chars = [...text];
  const widths = chars.map(c => ctx.measureText(c).width), total = widths.reduce((a, b) => a + b, 0) + sp * (chars.length - 1);
  let x = W / 2 - total / 2;
  const out = ease(seg(t, t1 - 0.3, t1));
  chars.forEach((c, i) => {
    const k = easeOut3(seg(t, t0 + i * 0.03, t0 + i * 0.03 + 0.28));
    const a = k * (1 - out);
    ctx.globalAlpha = a;
    ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 14;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(c, x + widths[i] / 2, y + (1 - k) * 18 - out * 10);
    x += widths[i] + sp;
  });
  ctx.restore();
}
// ---- tower section
function renderTowerShot(t) {
  const cam = towerCam(t);
  if (t < 3) for (let n = 0; n < 10; n++) { const s = shake(t, B(n * 2), 0.018, 0.25); cam.x += s[0]; cam.y += s[1]; }
  setCam(cam);
  renderTower(t, {
    factory: { hero: heroFactory, payFlash: payFlash(t), after: { 0: () => { const c = payCoin(t); if (c) drawCoin(c[0], c[1], c[2], 0.05, { glow: 0.9, rot: c[3] * 8, sq: c[4] ? 0.35 : 0.8 }); droppedCoin(t); } } },
    mgmt: { funnelCoins: () => trickleMgmt(t), manager: mgrSnatch },
    ceo: { funnelCoins: () => trickleCEO(t) },
  });
  caption('EMPLOYEES', t, 0.35, 2.75);
  caption('MANAGEMENT', t, 4.0, 5.35);
  caption('CEO', t, 6.7, 9.3);
}
function renderFrame(t) {
  CUR_T = t;
  ctx.setTransform(1.5, 0, 0, 1.5, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (t < T_PAY) renderTowerShot(t);
  else if (t < 21.9) renderHeroFactory(t);
  else renderRest(t);
  post(t);
}
let CUR_T = 0;
function renderHeroFactory(t) {
  // 15.62 - 21.9 close coverage of the hero
  const m = HERO_M;
  let cam;
  if (t < 17.5) cam = lookK(t, T_PAY, 17.5, [1.2, 1.55, -2.1], [1.0, 1.52, -1.7], [0.15, 1.3, 0.7], [0.2, 1.32, 0.75], 44, 42, x => x);
  else if (t < 19.9) cam = lookK(t, 17.5, 19.9, [-1.1, 1.5, -2.6], [-0.6, 1.55, -2.9], [0.3, 1.35, 1.0], [0.3, 1.4, 1.2], 44, 46, x => x);
  else cam = lookK(t, 19.9, 21.9, [1.6, 1.45, -3.2], [2.6, 1.5, -3.9], [0.4, 1.25, 0.8], [1.6, 1.2, 0.9], 44, 48);
  setCam(cam);
  renderTower(t, { factory: { hero: heroFactory, payFlash: payFlash(t), after: { 0: () => { const c = payCoin(t); if (c) drawCoin(c[0], c[1], c[2], 0.05, { glow: 0.9, sq: 0.35 }); droppedCoin(t); } } } });
}
function renderRest(t) {
  if (t < 25.0) renderRisk(t);
  else if (t < 27.78) renderLeap(t);
  else if (t < T_WHITE) renderVoid(t);
  else if (t < T_FIELD) { ctx.fillStyle = '#fffcf4'; ctx.fillRect(0, 0, W, H); }
  else renderField(t);
}
function post(t) {
  for (const [tc, a] of [[T_LAND, 0.85], [25.0, 0.3], [27.6, 0.0], [21.9, 0.25], [G(14), 0.35], [39.78, 0.45]]) { const k = (t - tc) / 0.14; if (k >= 0 && k < 1 && a > 0) { ctx.fillStyle = `rgba(255,255,255,${a * (1 - k)})`; ctx.fillRect(0, 0, W, H); } }
  const g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H * 0.5, H * 0.8);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.04; ctx.globalCompositeOperation = 'overlay';
  const ox = (hash(Math.floor(t * 30)) * 256) | 0, oy = (hash(Math.floor(t * 30) + 7) * 256) | 0;
  for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) ctx.drawImage(GRAIN, x, y);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
function initScene() { initTower(); initField(); }
