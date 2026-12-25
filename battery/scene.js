// scene.js — "PHONE 100%. YOU 1%.": every head carries a battery; the phones are full, the people are empty.
// One man loses his phone, recharges, and recharges the crowd.
'use strict';
const BEAT0 = 0.69, BEAT = 0.3048, Bt = n => BEAT0 + BEAT * n;   // intro kick grid
const G0 = 22.67, BAR = 0.6096, Gt = n => G0 + BAR * n;          // post-drop grid
const T_DROP = 22.38, T_BREAK = 31.82, T_BACK = 32.36, T_HIT = 42.13, T_TXT = 41.6;
const V = 1.15, STRIDE = 1.38;
const T_G1 = 17.2, T_TRIP = 19.3, T_CLEAR = Gt(3), T_BLACK = Gt(26), TW0 = 34.0, WS = 8.5;
const LANE0 = 0.8, LANE1 = 0.8 + 1.05;
let CUR_T = 0, GLOW_G = null;

// ---------------------------------------------------------------- helpers
const seg = (t, a, b) => clamp((t - a) / (b - a));
const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
function lookK(t, t0, t1, p0, p1, q0, q1, f0, f1, e = ease) { const k = e(seg(t, t0, t1)); const p = L3(p0, p1, k), q = L3(q0, q1, k); return look(p[0], p[1], p[2], q[0], q[1], q[2], lerp(f0, f1, k)); }
function shake(t, t0, amp, dur = 0.45) {
  const k = t - t0; if (k < 0 || k > dur) return [0, 0, 0];
  const e = Math.pow(1 - k / dur, 2) * amp;
  return [noise1(t * 40) * e, noise1(t * 43 + 9) * e, noise1(t * 37 + 3) * e * 3];
}
const pulse = (t, t0, a = 0.06, d = 0.22) => t < t0 ? 0 : t < t0 + a ? easeOut((t - t0) / a) : 1 - ease((t - t0 - a) / d);
function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function phoneBallistic(p0, vel, t0, t) {
  const k = t - t0; if (k < 0) return null;
  const y = p0[1] + vel[1] * k - 4.9 * k * k;
  if (y > 0.012) return { x: p0[0] + vel[0] * k, y, z: p0[2] + vel[2] * k, spin: k * 900, landed: false };
  const a = -4.9, b = vel[1], c = p0[1] - 0.012, tl = (-b - Math.sqrt(b * b - 4 * a * c)) / (2 * a);
  const sl = Math.min(0.5, (k - tl) * 3);
  return { x: p0[0] + vel[0] * tl + vel[0] * 0.12 * easeOut(sl * 2), y: 0.012, z: p0[2] + vel[2] * tl + vel[2] * 0.1 * easeOut(sl * 2), spin: 720 * tl + 40, landed: true };
}

// ---------------------------------------------------------------- global walking (everyone shares one stride clock)
function vAt(t) { return V * ease(seg(t, 5.2, 5.95)) * (1 - easeOut(seg(t, T_DROP, T_DROP + 0.7))); }
const XWT = new Float64Array(4502);
(function () { let x = 0; for (let i = 0; i <= 4501; i++) { XWT[i] = x; x += vAt(i * 0.01 + 0.005) * 0.01; } })();
function XW(t) { const f = clamp(t, 0, 44.99) * 100, i = Math.floor(f); return lerp(XWT[i], XWT[i + 1], f - i); }
const SF = t => vAt(t) / V;

// ---------------------------------------------------------------- poses
const STANDP = P(Object.assign({}, STAND, PHONE_ARMS, { neck: 44, lean: 5 }));
function walkAt(t, ph0, phone = 1) { return blend(phone > 0.5 ? STANDP : P(Object.assign({}, STAND, { neck: 2 })), walkPose(XW(t) / STRIDE + ph0, phone), SF(t)); }
const TEET = P({ lean: 24, neck: 30, rt: 30, rk: 4, lt: -22, lk: 18, lsa: 95, rsa: 70, lea: 20, rea: 25, lab: 45, rab: 40, rot: 10 });
const BACKP = P({ lean: -6, neck: 24, rt: 14, rk: 4, lt: -10, lk: 8, lsa: 40, rsa: 40, lea: 20, rea: 20, lab: 25, rab: 25, rot: -4 });
const LOOKUP = P(Object.assign({}, STAND, { neck: -42, lean: -10, lab: 18, rab: 18, lsa: 14, rsa: 14, lea: 28, rea: 28 }));
const KNEEL = P({ lean: 30, neck: 34, lt: 92, lk: 92, rt: -6, rk: 84, lsa: 52, rsa: 52, lea: 14, rea: 14, lab: 7, rab: 7 });
const SITBACK = P({ lean: 4, neck: 22, lt: 92, lk: 100, rt: -6, rk: 84, lsa: 12, rsa: 12, lea: 30, rea: 30, lab: 10, rab: 10 });
const BUCKLE = P({ lean: 24, neck: 52, lt: 32, lk: 70, rt: 24, rk: 64, lsa: 8, rsa: -6, lea: 15, rea: 15, lab: 8, rab: 8 });
const LIEU = P({ rot: -90, neck: -6, lt: 12, lk: 18, rt: 4, rk: 10, lsa: 95, rsa: 70, lea: 25, rea: 30, lab: 62, rab: 55 });
const LIEF = P({ rot: 86, neck: 8, lt: 10, lk: 25, rt: -5, rk: 15, lsa: 160, rsa: 30, lea: 20, rea: 40, lab: 30, rab: 22 });
const SIT = P({ rot: -12, lean: 12, neck: 0, lt: 80, lk: 75, rt: 70, rk: 60, lsa: 20, rsa: -30, lea: 20, rea: 10, lab: 15, rab: 15 });
const KNEELUP = P({ lean: 40, neck: 10, lt: 88, lk: 92, rt: -4, rk: 86, lsa: 40, rsa: 40, lea: 20, rea: 20, lab: 10, rab: 10 });

// ---------------------------------------------------------------- battery icon
const BC = { red: [255, 62, 50], yel: [255, 204, 58], grn: [86, 240, 118] };
const battCol = l => l < 0.2 ? BC.red : l < 0.5 ? BC.yel : BC.grn;
const blinkK = ph => (Math.sin(CUR_T * 7.5 + ph * 23) > -0.35 ? 1 : 0.28);
function bolt(cx, cy, s, col) {
  ctx.beginPath(); ctx.moveTo(cx + 0.15 * s, cy - 0.5 * s); ctx.lineTo(cx - 0.25 * s, cy + 0.08 * s); ctx.lineTo(cx + 0.02 * s, cy + 0.08 * s);
  ctx.lineTo(cx - 0.12 * s, cy + 0.5 * s); ctx.lineTo(cx + 0.28 * s, cy - 0.12 * s); ctx.lineTo(cx + 0.02 * s, cy - 0.12 * s); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}
function battIcon(x, y, z, b) {
  const p = proj(x, y, z); if (!p) return;
  const s = C.f / p[2], big = b.big || 1, w = 0.3 * big * s, h = w * 0.46;
  if (w < 2) return;
  const fk = fogK(p[2]) * 0.8, lvl = clamp(b.lvl), low = lvl < 0.2 && !b.chg && !b.noBlink;
  let al = (b.a === undefined ? 1 : b.a) * (1 - fk * 0.75);
  if (low || b.dead) al *= blinkK(b.ph || 0);
  if (al < 0.02) return;
  const col = b.dead ? BC.red : battCol(lvl);
  const x0 = p[0] - w / 2, y0 = p[1] - h / 2, r = h * 0.24, lw = Math.max(1, h * 0.1);
  ctx.save(); ctx.globalAlpha = al;
  ctx.globalCompositeOperation = 'lighter';
  glow(col === BC.grn ? GLOW_G : col === BC.red ? GLOW_RED : GLOW_W, p[0], p[1], w * (lvl > 0.97 ? 1.25 : 0.85), (col === BC.grn ? 0.5 : 0.34) * (col === BC.yel ? 0.4 : 1));
  ctx.globalCompositeOperation = 'source-over';
  rrect(x0, y0, w, h, r); ctx.fillStyle = 'rgba(8,9,12,0.8)'; ctx.fill();
  const oc = b.dead ? rgb(BC.red) : rgb(mix([236, 238, 245], FOG.col, fk * 0.5));
  ctx.strokeStyle = oc; ctx.lineWidth = lw; ctx.stroke();
  ctx.fillStyle = oc; ctx.fillRect(x0 + w + lw * 0.2, p[1] - h * 0.2, Math.max(1, w * 0.065), h * 0.4);
  const pad = lw * 1.5, fw = (w - pad * 2) * (b.dead ? 0 : Math.max(lvl, 0.035));
  if (fw > 0.4) { rrect(x0 + pad, y0 + pad, fw, h - pad * 2, Math.min(r * 0.6, fw / 2)); ctx.fillStyle = rgb(mix(col, FOG.col, fk * 0.4)); ctx.fill(); }
  if (b.chg && w > 14) bolt(p[0], p[1], h * 0.9, '#ffffff');
  if (b.dead && w > 14) { ctx.strokeStyle = rgb(BC.red); ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(p[0] - h * 0.25, p[1] - h * 0.25); ctx.lineTo(p[0] + h * 0.25, p[1] + h * 0.25); ctx.moveTo(p[0] + h * 0.25, p[1] - h * 0.25); ctx.lineTo(p[0] - h * 0.25, p[1] + h * 0.25); ctx.stroke(); }
  if (w > (b.txt ? 30 : 95)) {
    const txt = (b.label ? b.label + ' ' : '') + Math.round(lvl * 100) + '%';
    const fs = Math.round(h * (b.label ? 0.9 : 0.85));
    ctx.font = `${fs}px Anton`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.lineWidth = Math.max(2, fs * 0.16); ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineJoin = 'round';
    ctx.strokeText(txt, p[0], y0 - h * 0.28); ctx.fillStyle = rgb(b.dead ? BC.red : col); ctx.fillText(txt, p[0], y0 - h * 0.28);
  }
  ctx.restore();
}
function iconAnchor(F) {
  const Wj = F.WJ, a = F.a, s = a.scale || 1;
  if (a.lying) return [Wj[0] - (Wj[6] - Wj[0]) * 0.35, 0.5 * s, Wj[2] - (Wj[8] - Wj[2]) * 0.35];
  return [Wj[6], Wj[7] + 0.42 * s, Wj[8]];
}
function figExtras(F) {
  const a = F.a;
  if (a.drain) drainStream(F, a.drain);
  if (a.batt) { const q = iconAnchor(F); battIcon(q[0], q[1], q[2], a.batt); }
  if (a.white > 0.02 && a.white < 0.98 && a.pop !== false) {
    const p = proj(F.WJ[3], F.WJ[4], F.WJ[5]); if (p) {
      const s = C.f / p[2], k = a.white;
      ctx.globalCompositeOperation = 'lighter'; glow(GLOW_W, p[0], p[1], s * (0.6 + 1.6 * k), 0.8 * (1 - k));
      ctx.strokeStyle = `rgba(160,255,190,${0.35 * (1 - k)})`; ctx.lineWidth = Math.max(1, s * 0.035); ctx.beginPath(); ctx.arc(p[0], p[1], s * (0.3 + 1.5 * k), 0, 7); ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
    }
  }
}
function tinyExtras(list) {
  const R = [], Y = [], Gn = [], D = [];
  for (const F of list) {
    const b = F.a.batt; if (!b) continue;
    const S = F.SJ, sc = F.scale, w = Math.max(2.4, 0.34 * sc), h = Math.max(1.4, w * 0.46);
    let x = S[6], y = S[7] - 0.42 * sc;
    if (F.a.lying) { x = S[0]; y = S[1] - 0.5 * sc; }
    const low = b.lvl < 0.2 && !b.chg;
    if ((low || b.dead) && blinkK(b.ph || 0) < 0.5) continue;
    const fk = fogK(F.depth); if (fk > 0.9) continue;
    const e = [x - w / 2, y - h / 2, w, h, fk];
    (b.dead ? D : b.lvl < 0.2 ? R : b.lvl < 0.5 ? Y : Gn).push(e);
  }
  ctx.globalCompositeOperation = 'lighter';
  for (const [L, img, a] of [[R, GLOW_RED, 0.75], [Gn, GLOW_G, 0.8], [D, GLOW_RED, 0.3]]) for (const e of L) { if (e[4] > 0.8) continue; glow(img, e[0] + e[2] / 2, e[1] + e[3] / 2, Math.max(4, e[2] * 2.0), a * Math.pow(1 - e[4], 2)); }
  ctx.globalCompositeOperation = 'source-over';
  for (const [L, c] of [[R, BC.red], [Y, BC.yel], [Gn, BC.grn], [D, [150, 40, 36]]]) {
    if (!L.length) continue;
    const buck = new Map();
    for (const e of L) { const k = Math.round(e[4] * 6); let q = buck.get(k); if (!q) { q = []; buck.set(k, q); } q.push(e); }
    for (const [k, q] of buck) { ctx.fillStyle = rgb(mix(c, FOG.col, k / 6 * 0.75)); for (const e of q) ctx.fillRect(e[0], e[1], e[2], e[3]); }
  }
  // charge pops
  ctx.globalCompositeOperation = 'lighter';
  for (const F of list) { const k = F.a.white; if (k > 0.02 && k < 0.98 && F.a.pop !== false && F.scale > 5) { const q = 1 - fogK(F.depth); glow(GLOW_W, F.SJ[3], F.SJ[4], F.scale * (0.5 + 1.2 * k), 0.7 * (1 - k) * q * q); } }
  ctx.globalCompositeOperation = 'source-over';
}
// cyan particles flowing from the head into the phone
function drainStream(F, k) {
  const Wj = F.WJ, hd = [Wj[6], Wj[7] - 0.03, Wj[8]], ph = [(Wj[33] + Wj[42]) / 2 + F.fx * 0.03, (Wj[34] + Wj[43]) / 2 + 0.05, (Wj[35] + Wj[44]) / 2 + F.fz * 0.03];
  ctx.globalCompositeOperation = 'lighter';
  const N = 9;
  for (let i = 0; i < N; i++) {
    const u = (CUR_T * 1.35 + i / N + (F.a.id || 0) * 0.17) % 1;
    const w = Math.sin(u * Math.PI);
    const q = proj(lerp(hd[0], ph[0], u) + F.lx * 0.03 * Math.sin(u * 9 + i), lerp(hd[1], ph[1], u) + 0.05 * w, lerp(hd[2], ph[2], u) + F.lz * 0.03 * Math.sin(u * 9 + i));
    if (!q) continue;
    const s = C.f / q[2];
    ctx.fillStyle = `rgba(170,245,255,${0.9 * k * w})`; ctx.beginPath(); ctx.arc(q[0], q[1], Math.max(0.8, s * 0.012), 0, 7); ctx.fill();
    glow(GLOW_CY, q[0], q[1], Math.max(3, s * 0.06), 0.55 * k * w);
  }
  ctx.globalCompositeOperation = 'source-over';
}
// phone screen content (100 x 200 units mapped onto the screen quad)
function drawScreen(TL, TR, BL, scr, on) {
  ctx.save();
  ctx.transform((TR[0] - TL[0]) / 100, (TR[1] - TL[1]) / 100, (BL[0] - TL[0]) / 200, (BL[1] - TL[1]) / 200, TL[0], TL[1]);
  ctx.globalAlpha = on;
  ctx.fillStyle = scr.dead ? '#020203' : '#06121a'; ctx.fillRect(0, 0, 100, 200);
  if (scr.dead) { ctx.restore(); return; }
  if (scr.mode === 'batt') {
    const l = clamp(scr.lvl), c = battCol(l), bl = l < 0.2 ? blinkK(1.7) : 1;
    ctx.globalAlpha = on * bl;
    rrect(16, 70, 62, 34, 6); ctx.strokeStyle = '#e8ecf3'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#e8ecf3'; ctx.fillRect(80, 80, 6, 14);
    rrect(22, 76, Math.max(3, 50 * l), 22, 3); ctx.fillStyle = rgb(c); ctx.fill();
    ctx.font = '44px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = rgb(c);
    ctx.fillText(Math.round(l * 100) + '%', 50, 160);
  } else if (scr.mode === 'feed') {
    const off = (CUR_T * 95) % 64;
    for (let i = -1; i < 5; i++) {
      const y = 26 + i * 64 - off;
      rrect(8, y, 84, 56, 6); ctx.fillStyle = i % 2 ? '#123444' : '#0e2a38'; ctx.fill();
      ctx.fillStyle = '#5fd6f0'; ctx.fillRect(14, y + 8, 40, 6); ctx.fillStyle = '#2f7f96'; ctx.fillRect(14, y + 20, 64, 22);
      ctx.fillStyle = '#ff4d6a'; ctx.font = '14px Anton'; ctx.textAlign = 'left'; ctx.fillText('♥ ' + (120 + ((i * 37 + Math.floor(CUR_T * 3)) % 900)), 14, y + 53);
    }
    ctx.fillStyle = '#06121a'; ctx.fillRect(0, 0, 100, 20);
    rrect(58, 5, 26, 11, 2); ctx.strokeStyle = '#e8ecf3'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.fillStyle = rgb(BC.grn); ctx.fillRect(60, 7, 22, 7);
    ctx.fillStyle = rgb(BC.grn); ctx.font = '11px Anton'; ctx.textAlign = 'right'; ctx.fillText('100%', 56, 15);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- crowd lattice
const CR = { P: 300, nz: 150, Z0: LANE0, sp: 1.05 };
const LAT = [], LHIDE = new Set(), LHIDE2 = new Set();
const wrapX = x => { let s = (x + CR.P) % CR.P; if (s < 0) s += CR.P; return s - CR.P; };
function initLattice() {
  const nx = Math.round(CR.P / CR.sp); let id = 0;
  for (let iz = 0; iz < CR.nz; iz++) for (let ix = 0; ix < nx; ix++) {
    id++;
    const a = { id, ix, iz, x0: ix * CR.sp + (hash(id * 1.3) - 0.5) * 0.6 - CR.P, z: CR.Z0 + iz * CR.sp + (hash(id * 2.7) - 0.5) * 0.34, ph: hash(id * 4.1), sd: hash(id * 5.9), sc: 0.96 + hash(id * 8.3) * 0.08, l0: 0.04 + hash(id * 6.1) * 0.15, tc: 1e9, tw: 1e9, bl: hash(id * 3.3), jit: hash(id * 12.1) * 0.35 };
    if (iz >= 2 && hash(id * 9.7) < 0.05) a.tc = 5.9 + hash(id * 10.3) * 15;
    LAT.push(a);
  }
}
const latX = (a, t) => wrapX(a.x0 + XW(t));
function setCollapse(a, tc) { a.tc = tc; a.xc = latX(a, tc); a.hd = (a.sd - 0.5) * 50; }
function nearestLat(x, iz, t, used) {
  let best = null, bd = 1e9;
  for (const a of LAT) { if (a.iz !== iz || a.tc < 1e8 || (used && used.has(a.id))) continue; const d = Math.abs(latX(a, t) - x); if (d < bd) { bd = d; best = a; } }
  return best;
}
function latAt(t, opt = {}) {
  const out = [], X = XW(t), sf = SF(t), maxIz = opt.maxIz || CR.nz, blockers = opt.blockers || [];
  const lookUp = ease(seg(t, 39.4, 40.6)), late = t >= T_DROP;
  let wc = null; if (opt.wide) { const hl = Math.hypot(C.f0, C.f2) || 1; wc = C.x + C.f0 / hl * 110; }
  for (const a of LAT) {
    if (a.iz >= maxIz || LHIDE.has(a.id) || (late && LHIDE2.has(a.id))) continue;
    const dead = t >= a.tc;
    let x = dead ? a.xc : wrapX(a.x0 + X), z = a.z;
    if (wc !== null) x = wc + ((((x - wc + CR.P / 2) % CR.P) + CR.P) % CR.P) - CR.P / 2;
    a.tw = twAt(a, x);
    const p = proj(x + (dead ? 0.6 : 0), 0.9, z); if (!p) continue;
    const ps = C.f / p[2], pm = 120 + ps * 1.3;
    if (p[0] < -pm || p[0] > W + pm || p[1] < -pm || p[1] > H + pm + ps) continue;
    const wk = ease(seg(t, a.tw, a.tw + 0.35));
    let pose, h = 0, phone = 1, lying = false;
    if (!dead) {
      for (const b of blockers) {
        const dx = x - b.x; if (dx > b.r || dx < -b.r) continue;
        const dz = z - b.z, need = Math.sqrt(b.r * b.r - dx * dx);
        if (Math.abs(dz) < need) z = b.z + (b.side ? b.side : (dz >= 0 ? 1 : -1)) * need;
      }
      const standing = blend(STANDP, P(Object.assign({}, STAND, { neck: lerp(-2, -34, lookUp), lean: lerp(0, -6, lookUp) })), wk);
      pose = sf > 0.001 ? blend(standing, walkPose(X / STRIDE + a.ph, 1 - wk), sf) : standing;
      phone = 1 - wk;
    } else {
      const k1 = seg(t, a.tc, a.tc + 0.28), k2 = seg(t, a.tc + 0.28, a.tc + 0.6);
      const walk = walkPose(XW(a.tc) / STRIDE + a.ph, 1);
      pose = k2 <= 0 ? blend(walk, BUCKLE, ease(k1)) : blend(BUCKLE, LIEF, easeIn(k2));
      h = a.hd * ease(k1); phone = k2 > 0.3 ? 0 : 1; lying = k2 > 0.5;
      if (wk > 0) {
        const g = seg(t, a.tw, a.tw + 1.0);
        pose = g < 0.5 ? blend(LIEF, KNEELUP, ease(g * 2)) : blend(KNEELUP, P(Object.assign({}, STAND, { neck: lerp(-2, -34, lookUp) })), ease(g * 2 - 1));
        lying = g < 0.25; h = a.hd * (1 - ease(g));
      }
    }
    const lvl0 = dead ? 0 : a.tc < 1e8 ? clamp(0.014 * (a.tc - t), 0, 0.16) : Math.max(0.02, a.l0 - 0.0015 * t);
    const lvl = lerp(lvl0, 1, ease(seg(t, a.tw + 0.1, a.tw + 0.6)));
    out.push({ x, y: 0, z, h, pose, phone, white: wk, tglow: 0.32, glow: 0.55, scale: a.sc, id: a.id, lying,
      batt: { lvl, dead: dead && wk <= 0, chg: wk > 0 && lvl < 0.98, ph: a.bl } });
  }
  return out;
}
function twAt(a, x) { return TW0 + 0.42 * Math.sqrt(Math.max(0, Math.hypot(x - XC, a.z - LANE0) - 3)) + a.jit; }
function latPhones(t) {
  const out = [];
  for (const a of LAT) {
    if (t < a.tc + 0.45 || LHIDE.has(a.id) || (t >= T_DROP && LHIDE2.has(a.id))) continue;
    const x = a.xc + 0.95, z = a.z + (a.sd - 0.5) * 0.5;
    if (Math.abs(x - C.x) + Math.abs(z - C.z) > 45) continue;
    const tw = twAt(a, a.xc);
    out.push({ x, y: 0.012, z, spin: a.sd * 360, landed: true, on: t > tw ? 1 - seg(t, tw, tw + 0.5) * 0.7 : 1 });
  }
  return out;
}

// ---------------------------------------------------------------- hero, g1 and the rescue chain
let XH0 = 0, XT = 0, XGC = 0, XK = 0, XC = 0;
function hookK(t) { let k = 0; for (let n = 0; n < 8; n++) k += ease((t - Bt(n)) / 0.12); return k / 8; }
function heroAt(t) {
  const o = { x: XH0, y: 0, z: LANE0, h: 0, pose: STANDP, phone: 1, white: 0, glow: 1, role: 'hero', id: 1, batt: { lvl: 0.01, ph: 0.3, txt: true }, pop: false };
  if (t < 5.57) {
    const k = hookK(t);
    o.white = 1 - k; o.glow = 1.3;
    o.batt = { lvl: 1 - 0.99 * k, ph: 0.3, big: 1.15, label: 'YOU', noBlink: k < 0.999, txt: true };
    o.screen = { mode: 'batt', lvl: 0.01 + 0.99 * k, ps: 1.45 };
    o.pose = P(Object.assign({}, STAND, PHONE_ARMS, { neck: lerp(12, 46, k), lean: lerp(1, 9, k) }));
    if (t > 3.2) { o.x = XH0 + XW(t); o.pose = walkAt(t, 0.37, 1); o.pose.neck = 46; }
    return o;
  }
  if (t < T_TRIP) {
    o.x = XH0 + XW(t); o.pose = walkAt(t, 0.37, 1);
    if (t > 12.4) { o.screen = { mode: 'feed', ps: 1.35 }; o.drain = ease(seg(t, 12.7, 13.4)); }
    o.batt.big = t > 12.4 ? 1.2 : 1;
    return o;
  }
  o.batt.big = 1.2;
  const phT = XW(T_TRIP) / STRIDE + 0.37;
  if (t < 19.6) { const k = seg(t, T_TRIP, 19.6); o.x = XT + 0.12 * easeOut(k); o.pose = blend(walkPose(phT, 1), TEET, ease(k)); return o; }
  o.phone = 0;
  if (t < 20.3) {
    const k = t - 19.6; o.x = XT + 0.12;
    o.pose = P(Object.assign({}, TEET, { lsa: 100 + 75 * Math.sin(k * 2 * Math.PI * 2.4), rsa: 100 + 75 * Math.sin(k * 2 * Math.PI * 2.4 + 2.4), rot: 12 + 7 * Math.sin(k * 2 * Math.PI * 1.6), lean: 22 + 4 * Math.sin(k * 9) }));
    return o;
  }
  if (t < 20.65) { o.x = XT + 0.12; o.pose = blend(P(Object.assign({}, TEET, { lsa: 100, rsa: 100 })), BACKP, ease(seg(t, 20.3, 20.65))); return o; }
  if (t < 21.25) { const k = seg(t, 20.65, 21.25); o.x = XT + 0.12 - 0.55 * ease(k); const bp = walkPose(-k + 0.25, 0, 16); bp.neck = 24; o.pose = blend(BACKP, bp, ease(k * 3)); return o; }
  o.x = XT - 0.43;
  if (t < 21.8) { const k = ease(seg(t, 21.25, 21.7)); o.pose = P(Object.assign({}, STAND, { neck: lerp(24, 44, k), lean: lerp(0, 9, k) })); return o; }
  if (t < T_DROP) {
    const k = ease(seg(t, 21.8, 22.3));
    o.pose = blend(P(Object.assign({}, STAND, { neck: 44, lean: 9 })), LOOKUP, k); o.pose.neck = lerp(44, -42, k);
    o.batt = { lvl: lerp(0.01, 0.07, seg(t, 21.9, T_DROP)), chg: t > 21.9, ph: 0.3, big: 1.2 };
    return o;
  }
  o.white = 1; o.glow = 1.2;
  o.batt = { lvl: lerp(0.07, 1, easeOut(seg(t, T_DROP, T_DROP + 0.32))), chg: t < T_DROP + 0.32, ph: 0.3, big: 1.2 };
  if (t < 22.75) { o.pose = LOOKUP; return o; }
  if (t < 23.25) {
    const k = ease(seg(t, 22.75, 23.25)), m = seg(t, 22.75, 23.15); o.x = lerp(XT - 0.43, XK, ease(m)); o.z = lerp(LANE0, 1.36, ease(m)); o.h = -90 * ease(m);
    o.pose = blend(blend(LOOKUP, walkPose(t * 2.2, 0, 18), Math.sin(Math.PI * m) * 0.8), KNEEL, ease(seg(t, 22.95, 23.25))); return o;
  }
  if (t < T_CLEAR + 0.15) {
    o.x = XK; o.z = 1.36; o.h = -90;
    let pr = 0; for (const tp of [Gt(1), Gt(1.5), Gt(2), Gt(2.5)]) pr = Math.max(pr, pulse(t, tp, 0.05, 0.2));
    const big = pulse(t, T_CLEAR - 0.06, 0.06, 0.3);
    o.pose = P(Object.assign({}, KNEEL, { lean: KNEEL.lean + 9 * pr + 14 * big, lsa: KNEEL.lsa + 6 * pr + 10 * big, lea: KNEEL.lea * (1 - 0.7 * Math.max(pr, big)) }));
    return o;
  }
  o.x = XK; o.z = 1.36; o.h = -90;
  if (t < 25.45) { o.pose = blend(KNEEL, SITBACK, ease(seg(t, T_CLEAR + 0.15, 24.9))); return o; }
  if (t < 26.05) { o.pose = blend(SITBACK, P(Object.assign({}, STAND, { neck: 18 })), ease(seg(t, 25.45, 26.05))); return o; }
  if (t < 27.5) {
    const k = ease(seg(t, 26.3, 27.0)); o.z = lerp(1.36, LANE0, k);
    o.pose = P(Object.assign({}, STAND, { neck: lerp(18, -2, k) }));
    if (k > 0 && k < 1) o.pose = blend(o.pose, walkPose(t * 1.4, 0, 10), Math.sin(Math.PI * k) * 0.7);
    o.h = lerp(-90, -180, ease(seg(t, 26.3, 27.4))); return o;
  }
  o.z = LANE0; o.h = 180; o.x = XC;
  o.pose = freerArm(P(Object.assign({}, STAND, { neck: -2 })), t, 28.77, 1);
  if (t > 39.4) o.pose = blend(o.pose, P(Object.assign({}, STAND, { neck: -34, lean: -6 })), ease(seg(t, 39.4, 40.6)));
  return o;
}
function g1At(t) {
  const o = { x: 0, y: 0, z: LANE0, h: 0, pose: STANDP, phone: 1, white: 0, glow: 1, role: 'g1', id: 2, pop: true };
  o.batt = { lvl: clamp(0.0105 * (T_G1 - t), 0, 0.12), ph: 0.8 };
  if (t < T_G1) { o.x = XGC - (XW(T_G1) - XW(t)); o.pose = walkAt(t, 0.81, 1); return o; }
  o.x = XGC; o.batt = { lvl: 0, dead: true, ph: 0.8 };
  const walk = walkPose(XW(T_G1) / STRIDE + 0.81, 1);
  if (t < T_G1 + 0.3) { const k = ease(seg(t, T_G1, T_G1 + 0.3)); o.pose = blend(walk, BUCKLE, k); o.h = -14 * k; o.phone = t < T_G1 + 0.22 ? 1 : 0; return o; }
  o.phone = 0;
  if (t < T_G1 + 0.62) { const k = easeIn(seg(t, T_G1 + 0.3, T_G1 + 0.62)); o.pose = blend(BUCKLE, LIEU, k); o.h = lerp(-14, 0, k); o.lying = k > 0.6; return o; }
  o.h = 0; o.lying = true;
  if (t < T_CLEAR) {
    const b = Math.max(0, Math.sin((t - T_G1 - 0.62) * 22)) * Math.exp(-(t - T_G1 - 0.62) * 9) * 5;
    o.pose = P(Object.assign({}, LIEU, { rot: -90 + b })); return o;
  }
  // jolt + recharge
  o.white = ease(seg(t, T_CLEAR + 0.02, T_CLEAR + 0.4));
  const cl = seg(t, T_CLEAR + 0.08, T_CLEAR + 0.6);
  o.batt = { lvl: easeOut(cl), chg: cl > 0 && cl < 1, ph: 0.8 };
  const j = pulse(t, T_CLEAR, 0.05, 0.3);
  if (t < 25.62) { o.pose = P(Object.assign({}, LIEU, { lean: -22 * j, dy: 0.1 * j, lsa: LIEU.lsa + 30 * j, rsa: LIEU.rsa + 30 * j })); return o; }
  if (t < 26.15) { const k = seg(t, 25.62, 26.15); o.pose = k < 0.5 ? blend(LIEU, SIT, ease(k * 2)) : blend(SIT, P(Object.assign({}, STAND, { neck: 10 })), ease(k * 2 - 1)); o.lying = k < 0.3; return o; }
  o.lying = false;
  const tx = XC - 0.25, tz = LANE1;
  if (t < 26.6) { o.pose = P(Object.assign({}, STAND, { neck: 8 })); o.h = lerp(0, 60, ease(seg(t, 26.15, 26.6))); return o; }
  if (t < 27.45) {
    const k = ease(seg(t, 26.6, 27.45)); o.x = lerp(XGC, tx, k); o.z = lerp(LANE0, tz, k); o.h = lerp(60, 140, ease(seg(t, 26.6, 26.9)));
    o.pose = blend(P(Object.assign({}, STAND, { neck: 4 })), walkPose(t * 1.6, 0, 16), Math.sin(Math.PI * k)); return o;
  }
  o.x = tx; o.z = tz; o.h = lerp(140, 180, ease(seg(t, 27.45, 27.7)));
  o.pose = freerArm(P(Object.assign({}, STAND, { neck: -2 })), t, 29.38, 1);
  if (t > 39.4) o.pose = blend(o.pose, P(Object.assign({}, STAND, { neck: -34, lean: -6 })), ease(seg(t, 39.4, 40.6)));
  return o;
}
function freerArm(base, t, tf, side) {
  const k = seg(t, tf - 0.2, tf + 0.05), r = seg(t, tf + 0.15, tf + 0.45);
  if (k <= 0 || r >= 1) return base;
  const o = Object.assign({}, base), key = side < 0 ? 'lsa' : 'rsa', ab = side < 0 ? 'lab' : 'rab', el = side < 0 ? 'lea' : 'rea';
  o[key] = lerp(lerp(base[key], 140, easeOut(k)), base[key], ease(r)); o[ab] = lerp(30, base[ab], ease(r)); o[el] = 8; o.lean = (base.lean || 0) + 6 * (1 - r);
  return o;
}
const EVENTS = [];
function addFree(z, xs, tf, opt = {}) { const e = Object.assign({ z, xs, tf, id: EVENTS.length + 10, l0: 0.03 + hash(EVENTS.length * 7.7) * 0.12 }, opt); EVENTS.push(e); return e; }
function freedActor(e, t) {
  const ph0 = hash(e.id * 3.3);
  let x, pose, phone = 1, white = 0, h = 0;
  if (t < e.tf) { x = e.xs - (XW(e.tf) - XW(t)); pose = walkAt(t, ph0, 1); }
  else {
    x = e.xs + 0.05 * easeOut(seg(t, e.tf, e.tf + 0.25));
    const k = ease(seg(t, e.tf + 0.03, e.tf + 0.45));
    pose = blend(walkPose(XW(e.tf) / STRIDE + ph0, 1), P(Object.assign({}, STAND, { neck: lerp(44, -6, k), lean: lerp(5, -3, k) })), easeOut(seg(t, e.tf, e.tf + 0.22)));
    pose.neck = lerp(44, -6, k);
    phone = 0; white = ease(seg(t, e.tf + 0.12, e.tf + 0.42));
    if (e.turn !== false) { const tk = ease(seg(t, e.tf + 0.75, e.tf + 1.1)); h = 180 * tk; if (tk > 0 && tk < 1) pose = blend(pose, walkPose(t * 1.6, 0, 10), Math.sin(Math.PI * tk) * 0.8); }
    if (t > 39.4) pose = blend(pose, P(Object.assign({}, STAND, { neck: -34, lean: -6 })), ease(seg(t, 39.4, 40.6)));
  }
  const cl = seg(t, e.tf + 0.1, e.tf + 0.55);
  return { x, y: 0, z: e.z, h, pose, phone, white, glow: 0.8, id: e.id, batt: { lvl: lerp(e.l0, 1, easeOut(cl)), chg: cl > 0 && cl < 1, ph: hash(e.id) } };
}
function eventPhone(e, t) {
  if (t < e.tf || t > e.tf + 8) return null;
  const vx = 1.2 + hash(e.id * 7) * 1.0, vz = (hash(e.id * 11) - 0.5) * 1.6;
  const p = phoneBallistic([e.xs + 0.4, 1.22, e.z], [vx, 2.4 + hash(e.id) * 0.8, vz], e.tf, t);
  return p && Object.assign(p, { on: 1, crack: e.id + 1 });
}
const WAVE_LANES = [2, 3, 4, 5, 6, 7, 8];
function initScene() {
  GLOW_G = makeGlow(BC.grn, 128, 0.05);
  initLattice();
  XH0 = -70 - XW(T_TRIP); XT = XH0 + XW(T_TRIP); XGC = XT + 1.12; XK = XGC - 0.42; XC = XK;
  // gap in the hero lane between the hero and g1
  for (const a of LAT) { if (a.iz !== 0) continue; const x = latX(a, 10), hx = XH0 + XW(10), gx = XGC - (XW(T_G1) - XW(10)); if (x > hx - 7 && x < gx + 0.75) LHIDE.add(a.id); }
  // the rescue zone stays clear of wanderers in the two front lanes once the chain starts
  // scripted collapses on beats near the cameras
  const used = new Set();
  const col = (t, dx, iz) => { const a = nearestLat(XH0 + XW(t) + dx, iz, t, used); if (a) { used.add(a.id); setCollapse(a, t); } };
  col(Bt(20), 2.2, 2); col(Bt(22), -1.5, 3); col(Bt(24), 4.0, 2); col(Bt(26), 1.0, 4); col(Bt(28), -3.0, 2); col(Bt(29), 6.0, 3); col(Bt(30), 3.5, 5);
  col(11.2, 2.8, 2); col(13.0, -2.2, 3); col(15.1, 1.5, 2); col(Bt(52), -4, 2);
  for (const a of LAT) if (a.tc < 1e8 && a.xc === undefined) setCollapse(a, a.tc);
  // rescue chain
  addFree(LANE0, XC - 0.66, 28.77, { by: 'hero' });
  addFree(LANE1, XC - 0.25 - 0.66, 29.38, { by: 'g1' });
  addFree(LANE0, XC - 1.32, 30.60, {});
  addFree(LANE1, XC - 0.25 - 1.32, 31.21, {});
  const xs0 = { 2: -1.14, 3: -2.14, 4: -2.64, 5: -1.84, 6: -2.34, 7: -1.64, 8: -2.84 };
  let tt = 32.43;
  for (let r = 0; r < 3; r++) for (const L of WAVE_LANES) { addFree(CR.Z0 + L * CR.sp, XC + xs0[L] - r * 0.66, tt, { wave: true }); tt += BEAT * 0.5; }
  for (const a of LAT) a.tw = twAt(a, a.tc < 1e8 ? a.xc : latX(a, 30));
  // lattice agents standing where the scripted rescuers stand are replaced by them once the crowd has stopped
  const occ = [[XC - 0.25, LANE1], [XK, 1.36]];
  for (const e of EVENTS) occ.push([e.xs, e.z]);
  for (const L of WAVE_LANES) { const z = CR.Z0 + L * CR.sp, f = EVENTS.find(e => e.wave && Math.abs(e.z - z) < 0.05); occ.push([f.xs + 0.66, z]); }
  for (const a of LAT) {
    if (a.iz > 10) continue;
    const x = a.tc < 1e8 ? a.xc + 0.5 : latX(a, 30);
    for (const o of occ) if (Math.abs(a.z - o[1]) < 0.6 && Math.abs(x - o[0]) < (a.tc < 1e8 ? 1.3 : 0.8)) { LHIDE2.add(a.id); break; }
  }
}
function actorsAt(t) {
  const list = [heroAt(t), g1At(t)];
  for (const e of EVENTS) { if (t < T_DROP) continue; const a = freedActor(e, t); for (const e2 of EVENTS) if (e2 !== e && Math.abs(e2.z - e.z) < 0.05 && e2.tf > e.tf && Math.abs(e2.xs - (e.xs - 0.66)) < 0.05) a.pose = freerArm(a.pose, t, e2.tf, 1); list.push(a); }
  if (t >= T_DROP) for (const L of WAVE_LANES) {
    const z = CR.Z0 + L * CR.sp, first = EVENTS.find(e => e.wave && Math.abs(e.z - z) < 0.05);
    if (t < T_BREAK) { list.push({ x: first.xs + 0.66, y: 0, z, h: 0, pose: STANDP, phone: 1, white: 0, glow: 0.55, id: 100 + L, batt: { lvl: 0.04 + 0.1 * hash(L), ph: hash(L * 3) } }); continue; }
    let pose = freerArm(P(Object.assign({}, STAND, { neck: -2 })), t, first.tf, 1);
    if (t > 39.4) pose = blend(pose, P(Object.assign({}, STAND, { neck: -34, lean: -6 })), ease(seg(t, 39.4, 40.6)));
    list.push({ x: first.xs + 0.66, y: 0, z, h: 180, pose, phone: 0, white: 1, glow: 0.8, id: 100 + L, batt: { lvl: 1, ph: 0 } });
  }
  return list;
}
function heroPhone(t) {
  if (t < 19.62) return null;
  const p = phoneBallistic([XT + 0.12 + 0.42, 1.25, LANE0], [1.55, 2.1, -0.32], 19.62, t);
  if (!p) return null;
  const lvl = t < T_DROP ? 1 : lerp(1, 0.01, easeOut(seg(t, T_DROP, T_DROP + 0.4)));
  return Object.assign(p, { on: t > T_BACK - 0.06 ? 0.15 : 1, crack: 3, scr: { mode: 'batt', lvl, dead: t > T_BACK - 0.06 } });
}
function g1Phone(t) {
  if (t < T_G1 + 0.22) return null;
  const p = phoneBallistic([XGC + 0.25, 1.1, LANE0 - 0.1], [0.9, 1.2, -0.7], T_G1 + 0.22, t);
  return p && Object.assign(p, { on: t > T_CLEAR ? 0.5 : 1, crack: 5 });
}
function scriptedPhones(t) {
  const out = []; const a = heroPhone(t); if (a) out.push(a); const b = g1Phone(t); if (b) out.push(b);
  for (const e of EVENTS) { const p = eventPhone(e, t); if (p) out.push(p); }
  return out;
}
function drawPhoneObjects(list) {
  for (const p of list) {
    if (p.landed) drawPhone3D(p.x, p.y, p.z, 30 + p.spin, 0, p.on * (0.85 + 0.15 * Math.sin(p.x * 50)), 0, p.crack || 0, 0, p.scr || null);
    else {
      drawPhone3D(p.x, p.y, p.z, p.spin * 0.7, 40 + p.spin * 0.3, p.on, 0, 0, p.spin);
      const c = proj(p.x, p.y, p.z); if (c) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_CY, c[0], c[1], C.f / c[2] * 0.6, 0.6); ctx.globalCompositeOperation = 'source-over'; }
    }
  }
}

// ---------------------------------------------------------------- ground
function drawGround() {
  if (C.y <= 0.01) return;
  const s = clipPoly([[-1500, 0, -1500], [1500, 0, -1500], [1500, 0, 1500], [-1500, 0, 1500]]);
  if (s.length < 3) return;
  let top = H; for (const p of s) top = Math.min(top, p[1]);
  pathPoly(s); ctx.fillStyle = groundGradient(Math.max(-H, top)); ctx.fill();
  ctx.save(); pathPoly(s); ctx.clip();
  const gx = Math.floor(C.x / 3) * 3, gz = Math.floor(C.z / 3) * 3, R = C.y > 20 ? 30 : 18;
  for (let k = -R; k <= R; k++) {
    const x = gx + k * 3, d = Math.abs(x - C.x) + 6;
    line3([x, 0, gz - 90], [x, 0, gz + 90], rgba([78, 82, 92], 0.2 * (1 - fogK(d * 3))), 1);
    const z = gz + k * 3, d2 = Math.abs(z - C.z) + 6;
    line3([gx - 90, 0, z], [gx + 90, 0, z], rgba([78, 82, 92], 0.2 * (1 - fogK(d2 * 3))), 1);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- shots
const hx = t => heroAt(t).x;
const FINALCAM = t => lookK(t, T_BLACK, 41.6, [XC + 2.4, 1.85, -2.1], [XC + 3.4, 3.4, -3.4], [XC - 30, 2.6, 25], [XC - 30, 7.5, 25], 56, 56);
const SHOTS = [
  { t0: 0, t1: 5.57, cam: t => {
    const k = ease(seg(t, 3.15, 5.57)), x0 = XH0 + XW(t);
    const a = lookK(t, 0, 3.15, [x0 - 1.75, 2.2, LANE0 - 1.55], [x0 - 1.55, 2.15, LANE0 - 1.4], [x0 + 0.25, 1.72, LANE0 + 0.1], [x0 + 0.25, 1.7, LANE0 + 0.1], 38, 36, x => x);
    if (k <= 0) return a;
    const b = look(x0 - 12, 9.5, LANE0 - 11, x0 + 9, 0, LANE0 + 13, 54);
    return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k), yaw: lerp(a.yaw, b.yaw, k), pitch: lerp(a.pitch, b.pitch, k), fov: lerp(a.fov, b.fov, k) };
  } },
  { t0: 5.57, t1: 8.31, cam: t => { const k = seg(t, 5.57, 8.31), x = hx(t); return lookK(t, 5.57, 8.31, [x + 2.0, 1.9, -2.9], [x + 1.5, 2.0, -3.3], [x + 0.2, 1.4, 1.6], [x + 0.1, 1.4, 1.7], 52, 52, e => e); } },
  { t0: 8.31, t1: 9.22, cam: t => { const k = seg(t, 8.31, 9.22), x = hx(t); return lookK(t, 8.31, 9.22, [x - 9, 24, -6], [x - 8, 23, -5.5], [x + 4, 0, 10], [x + 5, 0, 10], 58, 58, e => e); } },
  { t0: 9.22, t1: 10.4, cam: t => { const x = hx(t); return lookK(t, 9.22, 10.4, [x + 26, 24, -9], [x + 23, 21, -8], [x - 8, 0, 15], [x - 8, 0, 15], 58, 58, e => e); } },
  { t0: 10.4, t1: 12.6, cam: t => { const k = seg(t, 10.4, 12.6), x = hx(t); return { x: x + 8 - 1.5 * k, y: 3.0 + 0.5 * k, z: -7.2 + 0.8 * k, yaw: -40, pitch: 7, fov: 54 }; } },
  { t0: 12.6, t1: 16.0, cam: t => { const k = seg(t, 12.6, 16.0), x = hx(t); return lookK(t, 12.6, 16.0, [x - 1.7, 2.15, LANE0 - 1.5], [x - 1.5, 2.1, LANE0 - 1.35], [x + 0.3, 1.66, LANE0 + 0.1], [x + 0.3, 1.66, LANE0 + 0.1], 38, 36, e => e); } },
  { t0: 16.0, t1: T_TRIP, cam: t => { const x = hx(t); return lookK(t, 16.0, T_TRIP, [x + 6.7, 1.4, -3.4], [x + 5.9, 1.2, -3.0], [x + 2.75, 1.0, 0.8], [x + 2.0, 0.85, 0.8], 50, 48, e => e); } },
  { t0: T_TRIP, t1: 20.6, cam: t => lookK(t, T_TRIP, 20.6, [XT + 1.8, 1.2, -1.5], [XT + 1.55, 1.15, -1.35], [XT + 0.2, 1.1, 0.8], [XT + 0.3, 1.05, 0.8], 52, 52, e => e) },
  { t0: 20.6, t1: T_DROP, cam: t => lookK(t, 20.6, T_DROP, [XT + 0.6, 0.55, -1.6], [XT + 0.3, 0.6, -1.25], [XT - 0.3, 1.45, 0.8], [XT - 0.42, 1.75, 0.8], 50, 44) },
  { t0: T_DROP, t1: 24.48, cam: t => t < 22.95 ? lookK(t, T_DROP, 22.95, [XT - 0.2, 0.8, -2.0], [XT - 0.2, 0.85, -2.1], [XT - 0.4, 1.55, 0.8], [XT - 0.38, 1.5, 0.8], 40, 42, e => e) : lookK(t, 22.95, 24.48, [XGC - 0.1, 1.55, -2.5], [XGC - 0.2, 1.35, -2.2], [XGC - 0.3, 0.55, 1.0], [XGC - 0.32, 0.5, 1.0], 50, 48, e => e) },
  { t0: 24.48, t1: 25.62, cam: t => lookK(t, 24.48, 25.62, [XGC - 0.2, 0.95, -1.45], [XGC - 0.2, 0.9, -1.35], [XGC - 0.35, 0.5, 1.0], [XGC - 0.35, 0.5, 1.0], 52, 50, e => e) },
  { t0: 25.62, t1: 27.55, cam: t => lookK(t, 25.62, 27.55, [XGC - 0.1, 1.45, -2.9], [XGC - 0.4, 1.55, -3.3], [XGC - 0.4, 0.9, 1.0], [XGC - 0.5, 1.0, 1.2], 52, 52, e => e) },
  { t0: 27.55, t1: 29.99, cam: t => lookK(t, 27.55, 29.99, [XC - 1.2, 1.85, -3.3], [XC - 1.5, 1.8, -3.1], [XC - 0.55, 1.0, 1.2], [XC - 0.75, 1.0, 1.2], 50, 50, e => e) },
  { t0: 29.99, t1: T_BREAK, cam: t => lookK(t, 29.99, T_BREAK, [XC + 2.3, 1.5, -1.7], [XC + 2.0, 1.7, -1.5], [XC - 1.9, 1.0, 1.4], [XC - 2.0, 1.0, 1.4], 54, 54, e => e) },
  { t0: T_BREAK, t1: T_BACK, kind: 'break' },
  { t0: T_BACK, t1: 36.0, cam: t => lookK(t, T_BACK, 36.0, [XC - 2.4, 2.4, -5.0], [XC - 6.5, 14, -11], [XC - 2.6, 0.9, 3.5], [XC - 3.5, 0, 6], 56, 58) },
  { t0: 36.0, t1: T_TXT, cam: t => t < T_BLACK ? lookK(t, 36.0, T_BLACK, [XC + 6, 17, -4], [XC + 12, 27, -9], [XC - 13, 0, 14], [XC - 28, 0, 23], 58, 58) : FINALCAM(t) },
  { t0: T_TXT, t1: 43, kind: 'end' }
];

// ---------------------------------------------------------------- world render
function renderWorld(t, cam) {
  setCam(cam);
  const wide = cam.y > 8 || t >= T_BLACK;
  FOG.dens = 0.011 + 0.007 * ease(seg(t, 36.5, 39.5));
  CITYK = t < T_BLACK + 0.18 ? 1 : t < T_BLACK + 0.5 ? (Math.sin(t * 70) > 0 ? 1 : 0.15) : 0;
  DAWN = ease(seg(t, T_BLACK + 0.1, 41.2));
  drawBackdrop(t);
  drawGround();
  const actors = actorsAt(t);
  const blockers = [];
  for (const a of actors) {
    if (a.role === 'g1' && a.lying) { blockers.push({ x: a.x - 0.2, z: 0.8, r: 1.25, side: 1 }); continue; }
    if (a.role === 'hero' && t > T_TRIP && t < 27.5) { blockers.push({ x: a.x, z: a.z, r: 1.0, side: 1 }); continue; }
    if (a.role || a.white > 0.01 || a.phone === 0 || Math.abs(a.x - XC) < 3) blockers.push({ x: a.x, z: a.z, r: 0.62, side: a.z < 1.5 ? 1 : 0 });
  }
  const crowd = latAt(t, { blockers, maxIz: wide ? CR.nz : 26, wide });
  const phones = scriptedPhones(t).concat(latPhones(t));
  const landed = phones.filter(p => p.landed), flying = phones.filter(p => !p.landed);
  if (landed.length) drawPhoneObjects(landed);
  drawFigures(crowd.concat(actors), null);
  if (flying.length) drawPhoneObjects(flying);
  if (wide) {   // atmospheric haze hides the far end of the crowd
    const hz = horizonY(), hc = mix(FOG.col, [190, 140, 130], DAWN * 0.6);
    const ext = clamp(C.y * 11, 50, 340) / 340;
    const g = ctx.createLinearGradient(0, hz - 50 * ext - 10, 0, hz + 340 * ext);
    g.addColorStop(0, rgba(hc, 0)); g.addColorStop(0.13, rgba(hc, 0.97)); g.addColorStop(0.5, rgba(hc, 0.85)); g.addColorStop(1, rgba(hc, 0));
    ctx.fillStyle = g; ctx.fillRect(0, hz - 50 * ext - 10, W, 390 * ext + 10);
  }
  // energy orbs during the hook (head -> phone on every kick)
  if (t < 3.1) {
    const h = actors[0], F = buildFigure(h);
    if (F) for (let n = 0; n < 8; n++) {
      const k = seg(t, Bt(n) - 0.16, Bt(n) + 0.01); if (k <= 0 || k >= 1) continue;
      const Wj = F.WJ, a = [Wj[6], Wj[7], Wj[8]], b = [(Wj[33] + Wj[42]) / 2 + 0.03, (Wj[34] + Wj[43]) / 2 + 0.05, (Wj[35] + Wj[44]) / 2];
      const u = easeIn(k), q = proj(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + 0.08 * Math.sin(Math.PI * u), lerp(a[2], b[2], u));
      if (q) { const s = C.f / q[2]; ctx.globalCompositeOperation = 'lighter'; glow(GLOW_CY, q[0], q[1], s * 0.22, 1); glow(GLOW_W, q[0], q[1], s * 0.07, 1); ctx.globalCompositeOperation = 'source-over'; }
    }
    // phone flash on arrival
    for (let n = 0; n < 8; n++) { const k = (t - Bt(n)) / 0.2; if (k > 0 && k < 1 && F) { const Wj = F.WJ, q = proj((Wj[33] + Wj[42]) / 2, (Wj[34] + Wj[43]) / 2 + 0.05, (Wj[35] + Wj[44]) / 2); if (q) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_CY, q[0], q[1], C.f / q[2] * (0.2 + 0.3 * k), 0.9 * (1 - k)); ctx.globalCompositeOperation = 'source-over'; } } }
  }
  // light from above while he recharges
  if (t > 21.7 && t < 24.0) {
    const k = ease(seg(t, 21.8, 22.3)) * (1 - ease(seg(t, 23.2, 24.0))), h = actors[0];
    const top = proj(h.x - 1.0, 9, h.z + 0.6), bl = proj(h.x - 0.6, 0, h.z), br = proj(h.x + 0.6, 0, h.z);
    if (top && bl && br && k > 0) {
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(top[0], top[1], (bl[0] + br[0]) / 2, bl[1]);
      g.addColorStop(0, 'rgba(200,255,220,0)'); g.addColorStop(0.5, `rgba(200,255,220,${0.10 * k})`); g.addColorStop(1, `rgba(220,255,230,${0.24 * k})`);
      ctx.beginPath(); ctx.moveTo(top[0] - 8, top[1]); ctx.lineTo(top[0] + 8, top[1]); ctx.lineTo(br[0], br[1]); ctx.lineTo(bl[0], bl[1]); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
      const hp = proj(h.x, 1.7, h.z); if (hp) glow(GLOW_W, hp[0], hp[1], C.f / hp[2] * 0.9, 0.35 * k);
      ctx.globalCompositeOperation = 'source-over';
    }
  }
  // drop shockwave on the ground
  if (t > T_DROP && t < T_DROP + 0.9) {
    const k = seg(t, T_DROP, T_DROP + 0.9), h = actors[0];
    ctx.strokeStyle = `rgba(170,255,200,${0.8 * (1 - k)})`; ctx.lineWidth = 3 * (1 - k) + 1;
    ctx.beginPath(); let first = true;
    for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2, r = 0.3 + 7 * easeOut(k); const q = proj(h.x + Math.cos(a) * r, 0.02, h.z + Math.sin(a) * r); if (!q) { first = true; continue; } if (first) { ctx.moveTo(q[0], q[1]); first = false; } else ctx.lineTo(q[0], q[1]); }
    ctx.stroke();
    const hp = proj(h.x, 1.2, h.z); if (hp) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_W, hp[0], hp[1], C.f / hp[2] * (1 + 3 * k), 0.9 * (1 - k)); glow(GLOW_G, hp[0], hp[1], C.f / hp[2] * (1.5 + 4 * k), 0.6 * (1 - k)); ctx.globalCompositeOperation = 'source-over'; }
  }
  // defibrillation spark
  if (t > T_CLEAR - 0.04 && t < T_CLEAR + 0.45) { const p = proj(XGC - 0.45, 0.28, 0.85); if (p) drawImpact(p[0], p[1], C.f / p[2] * 0.42, seg(t, T_CLEAR - 0.02, T_CLEAR + 0.4)); }
  return actors;
}
function drawImpact(x, y, s, k) {
  if (k <= 0 || k >= 1) return;
  ctx.save(); ctx.translate(x, y); ctx.globalCompositeOperation = 'lighter';
  glow(GLOW_W, 0, 0, s * (1 + k * 1.5), 1 - k); glow(GLOW_G, 0, 0, s * (1.6 + k * 2), 0.7 * (1 - k));
  ctx.strokeStyle = `rgba(220,255,230,${1 - k})`; ctx.lineWidth = Math.max(1.5, s * 0.06) * (1 - k * 0.6); ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + 0.2; const r0 = s * (0.25 + k * 0.6), r1 = s * (0.55 + k * 1.1) * (i % 2 ? 0.7 : 1); ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke(); }
  ctx.restore();
}

function renderBreak(t) {
  const k = seg(t, T_BREAK, T_BACK), p = heroPhone(t);
  const ha = (30 + p.spin) * DEG, ax = Math.cos(ha), az = Math.sin(ha), d = 0.3 - 0.04 * k;
  setCam(look(p.x - ax * d, 0.4 - 0.05 * k, p.z - az * d, p.x + ax * 0.02, 0.01, p.z + az * 0.02, 40 - 4 * k));
  drawBackdrop(t); drawGround();
  const crowd = latAt(t, { maxIz: 10 });
  drawPhoneObjects([p]);
  drawFigures(crowd.filter(a => !a.lying), null);
  const q = proj(p.x, 0.02, p.z);
  if (q) { const g = ctx.createRadialGradient(q[0], q[1], 60, q[0], q[1], 620); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.7)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
}
function renderEnd(t) {
  const k = seg(t, T_TXT, T_TXT + 0.25);
  renderWorld(t, FINALCAM(T_TXT));
  ctx.fillStyle = `rgba(3,3,4,${0.5 + 0.5 * ease(k)})`; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const q1 = t - T_TXT, s1 = 1 + 0.25 * Math.exp(-q1 * 14);
  ctx.save(); ctx.translate(W / 2, H / 2 - 95); ctx.scale(s1, s1);
  ctx.font = '96px Anton'; ctx.fillStyle = rgb(BC.red); ctx.shadowColor = 'rgba(255,60,50,0.7)'; ctx.shadowBlur = 26;
  ctx.globalAlpha = clamp(q1 / 0.08) * (t > T_HIT ? 0.55 : 1); ctx.fillText('PHONE 1%', 0, 0); ctx.restore();
  if (t >= T_HIT) {
    const q = t - T_HIT, s = 1 + 0.4 * Math.exp(-q * 14);
    ctx.save(); ctx.translate(W / 2, H / 2 + 60); ctx.scale(s, s);
    ctx.globalCompositeOperation = 'lighter'; glow(GLOW_G, 0, 0, 420, 0.35 * Math.exp(-q * 3) + 0.15); ctx.globalCompositeOperation = 'source-over';
    ctx.font = '150px Anton'; ctx.fillStyle = '#ffffff'; ctx.shadowColor = 'rgba(120,255,160,0.8)'; ctx.shadowBlur = 34;
    ctx.fillText('YOU 100%', 0, 0); ctx.restore();
    if (q < 0.1) { ctx.fillStyle = `rgba(255,255,255,${0.75 * (1 - q / 0.1)})`; ctx.fillRect(0, 0, W, H); }
  }
}

function renderFrame(t) {
  CUR_T = t;
  const shot = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  ctx.setTransform(1.5, 0, 0, 1.5, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (shot.kind === 'break') renderBreak(t);
  else if (shot.kind === 'end') renderEnd(t);
  else {
    const cam = Object.assign({}, shot.cam(t));
    const sh = [[T_DROP, 0.09, 0.6], [T_CLEAR, 0.07, 0.4], [T_BACK, 0.06, 0.45], [T_BLACK, 0.05, 0.4], [T_TRIP + 0.05, 0.03, 0.3]];
    for (let n = 0; n < 8; n++) sh.push([Bt(n), 0.012, 0.2]);
    for (const [t0, a, d] of sh) { const s = shake(t, t0, a, d); cam.x += s[0]; cam.y += s[1]; cam.roll = (cam.roll || 0) + s[2] * 12; }
    renderWorld(t, cam);
  }
  post(t);
}
function post(t) {
  for (const tc of [5.57, 8.31, 10.4, T_DROP, T_CLEAR, T_BACK, 36.0]) { const k = (t - tc) / 0.12; if (k >= 0 && k < 1) { ctx.fillStyle = `rgba(255,255,255,${(tc === T_DROP || tc === T_BACK ? 0.55 : tc === T_CLEAR ? 0.4 : 0.22) * (1 - k)})`; ctx.fillRect(0, 0, W, H); } }
  const g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.28, W / 2, H * 0.5, H * 0.78);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.045; ctx.globalCompositeOperation = 'overlay';
  const ox = (hash(Math.floor(t * 30)) * 256) | 0, oy = (hash(Math.floor(t * 30) + 7) * 256) | 0;
  for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) ctx.drawImage(GRAIN, x, y);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
