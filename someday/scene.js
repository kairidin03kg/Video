// scene.js — "SOMEDAY": an endless queue to a door that never opens. Everyone ages in line; one man steps out.
'use strict';
ITEM = 'ticket';
const BEAT0 = 0.69, BEAT = 0.3048, Bt = n => BEAT0 + BEAT * n;   // intro kick grid
const G0 = 22.67, BAR = 0.6096, Gt = n => G0 + BAR * n;          // post-drop grid
const T_DROP = 22.38, T_BREAK = 31.82, T_BACK = 32.36, T_HIT = 42.13, T_TXT = 41.6;
const T_HOOK = 5.57, T_G1 = 17.2, T_TRIP = 19.3, T_CLEAR = Gt(3), T_BLACK = Gt(26), TW0 = 33.6;
const AGE_HOOK = 30, AGE_RATE = 0.7;
let CUR_T = 0, GLOW_GOLD = null, GLOW_PINK = null, GLOW_WARM = null;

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
function hookK(t) { let k = 0; for (let n = 0; n < 8; n++) k += ease((t - Bt(n)) / 0.12); return k / 8; }
const HOOKPOP = t => { let m = 0; for (let n = 0; n < 8; n++) m = Math.max(m, pulse(t, Bt(n), 0.04, 0.2)); return m; };
const yearsAt = t => AGE_HOOK * hookK(t) + AGE_RATE * clamp(t - T_HOOK, 0, T_DROP - T_HOOK);

// ---------------------------------------------------------------- poses
const STRAIGHT = P(Object.assign({}, STAND, { neck: -4, lean: -1 }));
function alivePose(age, ph, t) {
  const o = clamp((age - 25) / 55), cane = age > 72;
  const sway = Math.sin(t * 0.9 + ph * 6.3) * 1.5;
  return P({ lsa: 18, rsa: cane ? 24 : 18, lea: 78, rea: cane ? 14 : 78, lab: -12, rab: cane ? 4 : -12,
    lt: 3 + 10 * o, rt: -1 + 12 * o, lk: 3 + 22 * o, rk: 4 + 22 * o, lean: 3 + 20 * o + sway, neck: 26 + 16 * o });
}
const BUCKLE = P({ lean: 26, neck: 55, lt: 34, lk: 72, rt: 26, rk: 66, lsa: 8, rsa: -6, lea: 15, rea: 15, lab: 8, rab: 8 });
const LIEF = P({ rot: 86, neck: 8, lt: 10, lk: 25, rt: -5, rk: 15, lsa: 160, rsa: 30, lea: 20, rea: 40, lab: 30, rab: 22 });
const SK_STAND = P({ lean: 12, neck: 52, lsa: 6, rsa: 4, lea: 12, rea: 14, lab: 6, rab: 6, lt: 5, rt: 3, lk: 10, rk: 8 });
const SK_SIT = P({ rot: -10, lean: 22, neck: 60, lt: 85, lk: 82, rt: 75, rk: 70, lsa: 8, rsa: 4, lea: 30, rea: 26, lab: 12, rab: 12 });
const SK_POSE = [SK_STAND, SK_SIT, LIEF];
const STARTLE = P({ lean: -10, neck: 14, lsa: 48, rsa: 48, lea: 62, rea: 62, lab: 30, rab: 30, lt: 6, rt: -4, lk: 8, rk: 12 });
const HANDS = P({ lsa: 64, rsa: 64, lea: 104, rea: 104, lab: -28, rab: -28, neck: 36, lean: 13, lk: 15, rk: 15, lt: 8, rt: 8 });
const LOOKUP = P(Object.assign({}, STAND, { neck: -40, lean: -8, lab: 16, rab: 16, lsa: 14, rsa: 14, lea: 26, rea: 26 }));
const RIP = P({ lsa: 112, lab: 78, lea: 18, rsa: 24, rea: 30, rab: 20, lean: -6, neck: 2, lt: -10, lk: 6, rt: 12, rk: 8 });

// ---------------------------------------------------------------- queue layout
const Q = { X0: -55, RL: 110, NR: 44, Z0: 0.8, RS: 1.5, SP: 0.74 };
const rowZ = r => Q.Z0 + r * Q.RS, bndZ = b => Q.Z0 + (b - 0.5) * Q.RS;
const IH = 67, XT = Q.X0 + 0.4 + IH * Q.SP;
const XD = 0, ZD = rowZ(Q.NR - 1) + 16, ZOUT = -0.62;
const QA = [], QROW = [], EVS = [];
let G1 = null, G2 = null;
const waveAt = (x, z) => TW0 + 0.42 * Math.sqrt(Math.max(0, Math.hypot(x - XT, z - 0.8) - 4));
function deathTime(a) {
  if (a.age0 >= a.th) return -1;
  const k = (a.th - a.age0) / AGE_HOOK;
  if (k <= 1) return Bt(Math.max(0, Math.ceil(k * 8 - 1e-6) - 1)) + 0.05;
  const t = T_HOOK + (a.th - a.age0 - AGE_HOOK) / AGE_RATE;
  return t < T_DROP - 0.2 ? t : 1e9;
}
function agentAt(r, x) { let b = null, bd = 1e9; for (const a of QROW[r]) { const d = Math.abs(a.x - x); if (d < bd && !a.ev && a.role === undefined) { bd = d; b = a; } } return b; }
function scriptDeath(r, x, td, dt) {
  const a = agentAt(r, x); if (!a) return;
  a.role = 'death'; a.td = td; a.dt = dt; a.th = 90 + a.sd * 6; a.age0 = a.th - AGE_HOOK - AGE_RATE * Math.max(0, td - T_HOOK);
}
function initQueue() {
  let id = 10;
  for (let r = 0; r < Q.NR; r++) {
    QROW.push([]);
    const n = Math.floor((Q.RL - 0.8) / Q.SP) + 1;
    for (let i = 0; i < n; i++) {
      id++;
      if (r === 0 && i === IH) continue;
      const near = r === 0 && Math.abs(i - IH) <= 10;
      const u = 0.4 + i * Q.SP + (near ? 0 : (hash(id * 1.7) - 0.5) * 0.24);
      const x = Q.X0 + u, z = rowZ(r) + (near ? 0 : (hash(id * 2.3) - 0.5) * 0.24);
      const s = r * Q.RL + (r % 2 === 0 ? u : Q.RL - u), q = s / (Q.NR * Q.RL);
      let age0 = 18 + 40 * q + (hash(id * 3.1) * 16 - 2);
      if (r <= 3 && Math.abs(x - XT) < 14) age0 = Math.min(age0, 36);
      const hh = hash(id * 8.3), th = 88 + hash(id * 4.7) * 10;
      if (q > 0.8 && hash(id * 11.7) < (q - 0.8) * 4.5) age0 = th;
      const a = { id, r, i, x, z, h: (r % 2 === 0 ? 0 : 180) + (hash(id * 9.1) - 0.5) * 16, q, age0, th, td: 1e9,
        dt: hh < 0.38 ? 0 : hh < 0.72 ? 1 : 2, ph: hash(id * 5.3), sd: hash(id * 6.1), jit: hash(id * 7.9) * 0.3, ev: null, tw: 1e9 };
      QA.push(a); QROW[r].push(a);
    }
  }
  // scripted people around the hero
  G1 = QROW[0].find(a => a.i === IH + 1); G1.role = 'g1'; G1.td = T_G1; G1.dt = 2; G1.th = 94; G1.age0 = 94 - AGE_HOOK - AGE_RATE * (T_G1 - T_HOOK); G1.h = 0;
  G2 = QROW[0].find(a => a.i === IH - 1); G2.role = 'g2'; G2.age0 = 27; G2.h = 0;
  G2.ev = { tf: T_CLEAR, hand: true, next: 28.16 };
  const tfs = [28.16, 28.77, 29.38, 29.99, 30.60, 31.21];
  for (let k = 0; k < 6; k++) {
    const a = QROW[0].find(b => b.i === IH - 2 - k); a.role = 'chain'; a.age0 = 21 + hash(k * 3.7) * 18; a.h = 0;
    a.ev = { tf: tfs[k], next: k < 5 ? tfs[k + 1] : 0 };
  }
  for (const a of QROW[0]) if (a.i < IH && IH - a.i <= 10) a.x -= 0.3;
  // deaths on the beat close to the cameras
  const sx = t => lerp(XT + 13, XT + 5, seg(t, T_HOOK, 8.31));
  scriptDeath(1, sx(Bt(18)) + 0.4, Bt(18), 1); scriptDeath(2, sx(Bt(20)) - 0.9, Bt(20), 2); scriptDeath(1, sx(Bt(22)) - 1.6, Bt(22), 2); scriptDeath(3, sx(Bt(24)) + 0.2, Bt(24), 1);
  scriptDeath(2, XT + 2.96, 13.2, 1); scriptDeath(1, XT + 2.46, 14.6, 2); scriptDeath(3, XT + 6.55, 15.4, 0); scriptDeath(2, XT + 1.6, 18.4, 1);
  for (const a of QA) {
    if (a.role !== 'g1' && a.role !== 'death') a.td = (a.ev ? 1e9 : deathTime(a));
    a.tw = a.ev ? a.ev.tf : waveAt(a.x, a.z) + a.jit;
    a.tWalk = 38.75 + a.jit * 2.2 + hash(a.id * 13.3) * 0.4;
  }
}

// ---------------------------------------------------------------- belts and posts
const BND = [];
function initBelts() {
  for (let b = 0; b <= Q.NR; b++) {
    const z = bndZ(b);
    let x0 = Q.X0 - 1.2, x1 = Q.X0 + Q.RL + 1.2;
    if (b > 0 && b < Q.NR) { if ((b - 1) % 2 === 0) x1 = Q.X0 + Q.RL - 2.4; else x0 = Q.X0 + 2.4; }
    const n = Math.ceil((x1 - x0) / 2.6), posts = [];
    for (let k = 0; k <= n; k++) {
      const x = lerp(x0, x1, k / n);
      const tf = b === 0 && Math.abs(x - XT) < 30 ? T_DROP + 0.04 + Math.abs(x - XT) * 0.05 : waveAt(x, z) - 0.12 + hash(b * 31 + k) * 0.1;
      posts.push({ x, tf, dir: b === 0 ? -1 : (hash(b * 7 + k * 3) > 0.5 ? 1 : -1) });
    }
    BND.push({ b, z, posts });
  }
}
function postTop(pt, z, t) {
  const k = seg(t, pt.tf, pt.tf + 0.32);
  let ang = Math.PI / 2 * easeIn(k);
  if (k >= 1) ang -= 0.07 * Math.abs(Math.sin((t - pt.tf - 0.32) * 16)) * Math.exp(-(t - pt.tf - 0.32) * 6);
  const L = 0.95;
  return [pt.x, Math.max(0.03, L * Math.cos(ang)), z + pt.dir * L * Math.sin(ang), ang];
}
function drawBoundary(bd, t, far) {
  const z = bd.z, ps = bd.posts;
  const tops = ps.map(p => postTop(p, z, t));
  // belt
  for (let k = 0; k < ps.length - 1; k++) {
    const a = tops[k], b = tops[k + 1];
    const mx = (a[0] + b[0]) / 2, d = Math.hypot(mx - C.x, z - C.z, C.y * 0.3);
    if (d > far) continue;
    const pa = proj(a[0], a[1], a[2]), pb = proj(b[0], b[1], b[2]); if (!pa || !pb) continue;
    if (Math.max(pa[0], pb[0]) < -20 || Math.min(pa[0], pb[0]) > W + 20) continue;
    const up = Math.min(a[3], b[3]) < 1.2 ? 1 : 0, sag = 0.07 * up;
    const pm = proj(mx, Math.max(0.02, (a[1] + b[1]) / 2 - sag), (a[2] + b[2]) / 2); if (!pm) continue;
    const s = C.f / pm[2], fk = fogK(pm[2]);
    ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.quadraticCurveTo(2 * pm[0] - (pa[0] + pb[0]) / 2, 2 * pm[1] - (pa[1] + pb[1]) / 2, pb[0], pb[1]);
    if (0.05 * s > 1.2) {
      ctx.strokeStyle = rgb(mix([60, 12, 16], FOG.col, fk)); ctx.lineWidth = 0.06 * s; ctx.stroke();
      ctx.strokeStyle = rgb(mix([196, 40, 48], FOG.col, fk)); ctx.lineWidth = Math.max(0.6, 0.04 * s); ctx.stroke();
    } else { ctx.strokeStyle = rgb(mix([226, 50, 58], FOG.col, fk * 0.6)); ctx.lineWidth = Math.max(1.6, 0.07 * s); ctx.stroke(); }
  }
  // posts
  for (let k = 0; k < ps.length; k++) {
    const p = ps[k], tp = tops[k], d = Math.hypot(p.x - C.x, z - C.z, C.y * 0.5);
    if (d > far * 0.62) continue;
    const pb = proj(p.x, 0, z), pt = proj(tp[0], tp[1], tp[2]); if (!pb || !pt) continue;
    if (pb[0] < -30 || pb[0] > W + 30) continue;
    const s = C.f / pb[2], fk = fogK(pb[2]);
    if (s * 0.2 > 3) { ctx.fillStyle = rgb(mix([20, 21, 24], FOG.col, fk)); ctx.beginPath(); ctx.ellipse(pb[0], pb[1], s * 0.17, s * 0.17 * Math.max(0.15, Math.abs(Math.sin(C.pitch + 0.25))), 0, 0, 7); ctx.fill(); }
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(pb[0], pb[1]); ctx.lineTo(pt[0], pt[1]);
    ctx.strokeStyle = rgb(mix([22, 23, 27], FOG.col, fk)); ctx.lineWidth = Math.max(0.9, 0.055 * s); ctx.stroke();
    if (0.04 * s > 1.2) { ctx.strokeStyle = rgb(mix([150, 156, 168], FOG.col, fk)); ctx.lineWidth = 0.032 * s; ctx.stroke(); }
    if (s * 0.05 > 1.5) { ctx.fillStyle = rgb(mix([170, 175, 186], FOG.col, fk)); ctx.beginPath(); ctx.arc(pt[0], pt[1], s * 0.04, 0, 7); ctx.fill(); }
  }
}

// ---------------------------------------------------------------- age tags
const TC = { g: [110, 232, 130], y: [250, 206, 70], o: [255, 142, 52], r: [255, 64, 52], dead: [128, 126, 120], gold: [255, 206, 90] };
const ageCol = a => a < 35 ? TC.g : a < 55 ? TC.y : a < 75 ? TC.o : TC.r;
function ticketPath(x0, y0, w, h) {
  const n = h * 0.22, ym = y0 + h / 2, r = h * 0.14;
  ctx.beginPath(); ctx.moveTo(x0 + r, y0); ctx.lineTo(x0 + w - r, y0); ctx.arcTo(x0 + w, y0, x0 + w, y0 + r, r);
  ctx.lineTo(x0 + w, ym - n); ctx.arc(x0 + w, ym, n, -Math.PI / 2, Math.PI / 2, true); ctx.lineTo(x0 + w, y0 + h - r); ctx.arcTo(x0 + w, y0 + h, x0 + w - r, y0 + h, r);
  ctx.lineTo(x0 + r, y0 + h); ctx.arcTo(x0, y0 + h, x0, y0 + h - r, r); ctx.lineTo(x0, ym + n); ctx.arc(x0, ym, n, Math.PI / 2, -Math.PI / 2, true);
  ctx.lineTo(x0, y0 + r); ctx.arcTo(x0, y0, x0 + r, y0, r); ctx.closePath();
}
function tagIcon(x, y, z, tg) {
  const p = proj(x, y, z); if (!p) return;
  const s = C.f / p[2], big = (tg.big || 1) * (1 + 0.35 * (tg.pop || 0)), wide = tg.label ? 1.9 : (tg.free ? 1.35 : 1);
  let w = 0.28 * big * wide * s, h = 0.13 * big * s;
  if (w < 2) return;
  const cap = (tg.label || tg.big ? 230 : 88) * (1 + 0.35 * (tg.pop || 0));
  if (w > cap) { h *= cap / w; w = cap; }
  const fk = fogK(p[2]) * 0.8, al = (tg.a === undefined ? 1 : tg.a) * (1 - fk * 0.75);
  if (al < 0.02) return;
  let col = tg.free ? TC.gold : tg.dead ? TC.dead : ageCol(tg.age);
  if (tg.mix) col = mix(col, TC.gold, tg.mix);
  const x0 = p[0] - w / 2, y0 = p[1] - h / 2;
  ctx.save(); ctx.globalAlpha = al;
  if (tg.free || tg.mix) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_GOLD, p[0], p[1], w * 1.1, 0.55 * (tg.free ? 1 : tg.mix)); ctx.globalCompositeOperation = 'source-over'; }
  ticketPath(x0, y0, w, h); ctx.fillStyle = rgb(mix(col, FOG.col, fk * 0.45)); ctx.fill();
  ctx.lineWidth = Math.max(1, h * 0.09); ctx.strokeStyle = 'rgba(12,12,14,0.85)'; ctx.stroke();
  if (w > (tg.txt ? 26 : 58)) {
    const txt = tg.free ? 'TODAY' : tg.dead ? 'RIP' : (tg.label ? 'AGE ' : '') + Math.floor(tg.age);
    ctx.font = `${Math.round(h * 0.74)}px Anton`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(22,18,16,0.92)'; ctx.fillText(txt, p[0], p[1] + h * 0.04);
  }
  ctx.restore();
}
function tagAnchor(F) {
  const Wj = F.WJ, a = F.a;
  if (a.lying) return [Wj[0], 0.55, Wj[2]];
  if (a.sitting) return [Wj[6], Wj[7] + 0.36, Wj[8]];
  return [Wj[6], Wj[7] + 0.4, Wj[8]];
}
function drawDust(F, k) {
  if (k <= 0 || k >= 1) return;
  const Wj = F.WJ, cx = (Wj[0] + Wj[3]) / 2, cy = (Wj[1] + Wj[4]) / 2, cz = (Wj[2] + Wj[5]) / 2;
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * 6.28 + F.a.id, r = 0.12 + 0.55 * easeOut(k) * (0.6 + 0.5 * hash(i + F.a.id));
    const q = proj(cx + Math.cos(a) * r, cy + Math.sin(a * 1.3) * r * 0.7 + 0.25 * k, cz + Math.sin(a) * r * 0.6); if (!q) continue;
    const s = C.f / q[2];
    ctx.fillStyle = `rgba(150,146,138,${0.42 * (1 - k)})`; ctx.beginPath(); ctx.arc(q[0], q[1], s * (0.1 + 0.16 * k), 0, 7); ctx.fill();
  }
}
function drawCane(F) {
  const Wj = F.WJ, hx = Wj[42], hy = Wj[43], hz = Wj[44];
  const gx = hx + F.fx * 0.1, gz = hz + F.fz * 0.1;
  const a = proj(hx, hy + 0.06, hz), b = proj(gx, 0, gz); if (!a || !b) return;
  const s = C.f / a[2], fk = fogK(a[2]);
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
  ctx.strokeStyle = rgb(mix([16, 14, 12], FOG.col, fk)); ctx.lineWidth = Math.max(1, s * 0.035); ctx.stroke();
  ctx.strokeStyle = rgb(mix([110, 78, 50], FOG.col, fk)); ctx.lineWidth = Math.max(0.6, s * 0.02); ctx.stroke();
  const c = proj(hx + F.fx * 0.07, hy + 0.1, hz + F.fz * 0.07);
  if (c && s * 0.05 > 2) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(c[0], c[1] - s * 0.05, c[0], c[1] + s * 0.02); ctx.strokeStyle = rgb(mix([110, 78, 50], FOG.col, fk)); ctx.stroke(); }
}
function figExtras(F) {
  const a = F.a;
  if (a.cane) drawCane(F);
  if (a.dust) drawDust(F, a.dust);
  if (a.tag) { const q = tagAnchor(F); tagIcon(q[0], q[1], q[2], a.tag); }
  if (a.white > 0.02 && a.white < 0.98 && a.pop !== false) {
    const p = proj(F.WJ[3], F.WJ[4], F.WJ[5]); if (p) {
      const s = C.f / p[2], k = a.white;
      ctx.globalCompositeOperation = 'lighter'; glow(GLOW_GOLD, p[0], p[1], s * (0.6 + 1.6 * k), 0.75 * (1 - k));
      ctx.strokeStyle = `rgba(255,220,140,${0.35 * (1 - k)})`; ctx.lineWidth = Math.max(1, s * 0.03); ctx.beginPath(); ctx.arc(p[0], p[1], s * (0.3 + 1.4 * k), 0, 7); ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
    }
  }
}
function tinyExtras(list) {
  const B = new Map(), glows = [];
  for (const F of list) {
    const tg = F.a.tag; if (!tg) continue;
    const S = F.SJ, sc = F.scale, fk = fogK(F.depth); if (fk > 0.92) continue;
    const w = Math.max(2.2, 0.3 * sc * (tg.free ? 1.3 : 1)), h = Math.max(1.3, w * 0.42);
    let x = S[6], y = S[7] - 0.4 * sc;
    if (F.a.lying) { x = S[0]; y = S[1] - 0.45 * sc; }
    const col = tg.free ? TC.gold : tg.dead ? TC.dead : ageCol(tg.age);
    const key = (tg.free ? 'f' : tg.dead ? 'd' : col === TC.g ? 'g' : col === TC.y ? 'y' : col === TC.o ? 'o' : 'r') + Math.round(fk * 6);
    let L = B.get(key); if (!L) { L = { col, fk: Math.round(fk * 6) / 6, e: [] }; B.set(key, L); } L.e.push([x - w / 2, y - h / 2, w, h]);
    if (tg.free && fk < 0.8) glows.push([x, y, w, fk]);
  }
  ctx.globalCompositeOperation = 'lighter';
  for (const g of glows) glow(GLOW_GOLD, g[0], g[1], Math.max(3, g[2] * 1.6), 0.3 * Math.pow(1 - g[3], 3));
  ctx.globalCompositeOperation = 'source-over';
  for (const L of B.values()) { ctx.fillStyle = rgb(mix(L.col, FOG.col, L.fk * 0.75)); for (const e of L.e) ctx.fillRect(e[0], e[1], e[2], e[3]); }
  ctx.globalCompositeOperation = 'lighter';
  for (const F of list) { const k = F.a.white; if (k > 0.02 && k < 0.98 && F.scale > 5) { const q = 1 - fogK(F.depth); glow(GLOW_GOLD, F.SJ[3], F.SJ[4], F.scale * (0.5 + 1.2 * k), 0.7 * (1 - k) * q * q); } }
  ctx.globalCompositeOperation = 'source-over';
  for (const F of list) if (F.a.dust > 0 && F.a.dust < 1 && F.scale > 4) {
    const k = F.a.dust; ctx.fillStyle = `rgba(150,146,138,${0.4 * (1 - k)})`; ctx.beginPath(); ctx.arc(F.SJ[0], F.SJ[1] - F.scale * 0.4, F.scale * (0.25 + 0.5 * k), 0, 7); ctx.fill();
  }
}

// ---------------------------------------------------------------- tickets that fall out of hands
function ticketFall(p0, t0, t, seed) {
  const k = t - t0; if (k < 0) return null;
  const T = (p0[1] - 0.012) / 0.62, kk = Math.min(k, T);
  return { x: p0[0] + 0.22 * Math.sin(kk * 2.7 + seed * 6) + 0.16 * kk, y: Math.max(0.012, p0[1] - 0.62 * kk), z: p0[2] + 0.18 * Math.sin(kk * 2.1 + seed * 4) - 0.12 * kk,
    tilt: k >= T ? 0 : 40 + 50 * Math.sin(kk * 6 + seed * 5), spin: kk * 160 + seed * 360, h: seed * 360 };
}
const heroTicket = t => t < 19.42 ? null : ticketFall([XT + 0.3, 1.1, 0.8], 19.42, t, 0.31);
function fallingTickets(t) {
  const out = [], h = heroTicket(t); if (h) out.push(h);
  for (const a of QA) {
    if (a.role === 'g1' || a.role === 'death') { const p = ticketFall([a.x + 0.28, 1.0, a.z], a.td + 0.18, t, a.sd); if (p) out.push(p); }
    else if (a.ev) { const p = ticketFall([a.x + 0.3, 1.1, a.z], a.ev.tf, t, a.sd); if (p) out.push(p); }
  }
  return out;
}

// ---------------------------------------------------------------- people
function freedPose(base, t, tf, a) {
  const k = ease(seg(t, tf, tf + 0.4));
  return blend(base, STRAIGHT, k);
}
function walkOut(o, t, tWalk, ph) {
  if (t < tWalk) return o;
  const k = ease(seg(t, tWalk, tWalk + 0.45));
  let dh = -90 - o.h; while (dh > 180) dh -= 360; while (dh < -180) dh += 360;
  o.h = o.h + dh * k;
  const tw = Math.max(0, t - tWalk - 0.3);
  o.z -= 0.95 * tw;
  o.pose = blend(o.pose, walkPose(tw * 1.38 + ph, 0, 20, -6), k);
  return o;
}
function agentSpec(a, t) {
  if (a.ev) return eventSpec(a, t);
  const o = { x: a.x, y: 0, z: a.z, h: a.h, pose: null, phone: 1, white: 0, glow: 0.6, tglow: 0.3, id: a.id, scale: 0.97 + a.sd * 0.06 };
  const dead = a.td < 1e8 && t >= a.td;
  if (!dead) {
    const age = a.age0 + yearsAt(t);
    o.pose = alivePose(age, a.ph, t);
    o.cane = age > 72; o.oneHand = o.cane;
    if (t >= a.tw) {
      o.white = ease(seg(t, a.tw, a.tw + 0.4)); o.phone = 1 - seg(t, a.tw, a.tw + 0.12); o.cane = o.cane && t < a.tw + 0.1;
      o.pose = freedPose(o.pose, t, a.tw, a);
      o.tag = { free: true, pop: pulse(t, a.tw, 0.05, 0.25) };
      walkOut(o, t, a.tWalk, a.ph);
    } else o.tag = { age, pop: t < 3.2 ? HOOKPOP(t) * 0.6 : 0 };
    return o;
  }
  // dead: falls and turns to bones
  const td = a.td, fin = SK_POSE[a.dt];
  if (td < 0) { o.pose = fin; o.skel = true; }
  else {
    const alive = alivePose(a.age0 + yearsAt(td), a.ph, td);
    if (a.dt === 0) o.pose = blend(alive, fin, ease(seg(t, td, td + 0.4)));
    else { const k1 = seg(t, td, td + 0.25), k2 = seg(t, td + 0.25, td + 0.6); o.pose = k2 <= 0 ? blend(alive, BUCKLE, ease(k1)) : blend(BUCKLE, fin, easeIn(k2)); }
    o.skel = t > td + 0.14; o.dust = seg(t, td + 0.05, td + 1.0); o.phone = t < td + 0.18 ? 1 : 0;
  }
  o.lying = a.dt === 2 && (td < 0 || t > td + 0.45); o.sitting = a.dt === 1;
  o.tag = o.skel ? { dead: true } : { age: a.age0 + yearsAt(td) };
  return o;
}
function eventSpec(a, t) {
  const ev = a.ev, tf = ev.tf, age = a.age0 + yearsAt(Math.min(t, tf));
  const o = { x: a.x, y: 0, z: a.z, h: a.h, pose: alivePose(age, a.ph, t), phone: 1, white: 0, glow: 0.8, id: a.id, tag: { age } };
  if (ev.hand) {   // reaches for the hero's hand
    const r = ease(seg(t, 24.15, 24.5)), rel = ease(seg(t, 25.55, 25.85));
    o.h = lerp(0, -61, r);
    o.pose = Object.assign({}, o.pose, { lsa: lerp(o.pose.lsa, 82, r * (1 - rel)), lea: lerp(o.pose.lea, 12, r * (1 - rel)), lab: lerp(o.pose.lab, 22, r * (1 - rel)) });
  }
  if (t < tf) return o;
  o.white = ease(seg(t, tf + 0.02, tf + 0.4)); o.phone = 0;
  o.pose = blend(o.pose, STRAIGHT, ease(seg(t, tf, tf + 0.4)));
  if (ev.hand && t < 25.62) { o.pose.lsa = lerp(82, STRAIGHT.lsa, ease(seg(t, 25.55, 25.85))); o.pose.lea = 12; o.pose.lab = 22; }
  o.tag = { free: true, pop: pulse(t, tf, 0.05, 0.25) };
  const s0 = tf + (ev.hand ? 1.12 : 0.42), m = seg(t, s0, s0 + 0.7);
  const h0 = ev.hand ? -61 : 0;
  if (t >= s0) {
    o.x = a.x - 0.16 * ease(m); o.z = lerp(a.z, ZOUT, ease(m));
    o.h = lerp(h0, -90, ease(seg(t, s0, s0 + 0.2))) - 90 * ease(seg(t, s0 + 0.7, s0 + 1.05));
    if (m > 0 && m < 1) o.pose = blend(o.pose, walkPose(t * 2.2, 0, 18, -4), Math.sin(Math.PI * m) * 0.9);
  } else o.h = h0;
  if (ev.next) o.pose = freerArm(o.pose, t, ev.next, -1);
  return walkOut(o, t, a.tWalk, a.ph);
}
function freerArm(base, t, tf, side) {
  const k = seg(t, tf - 0.25, tf + 0.02), r = seg(t, tf + 0.18, tf + 0.5);
  if (k <= 0 || r >= 1) return base;
  const o = Object.assign({}, base), key = side < 0 ? 'lsa' : 'rsa', ab = side < 0 ? 'lab' : 'rab', el = side < 0 ? 'lea' : 'rea';
  o[key] = lerp(lerp(base[key], 88, easeOut(k)), base[key], ease(r)); o[ab] = lerp(lerp(base[ab], 34, easeOut(k)), base[ab], ease(r)); o[el] = lerp(10, base[el], ease(r));
  o.lean = (base.lean || 0) + 5 * (1 - r);
  return o;
}
function heroAt(t) {
  const age = 18 + yearsAt(t);
  const o = { x: XT, y: 0, z: 0.8, h: 0, pose: null, phone: 1, white: 0, glow: 1, role: 'hero', id: 1, pop: false,
    tag: { age, big: 1.0, label: true, txt: true, pop: t < 3.2 ? HOOKPOP(t) : 0 } };
  const base = alivePose(age, 0.3, t);
  if (t < T_TRIP) { o.pose = base; return o; }
  if (t < 19.6) { o.pose = blend(base, STARTLE, ease(seg(t, T_TRIP, 19.45))); o.phone = t < 19.42 ? 1 : 0; return o; }
  o.phone = 0;
  if (t < 20.3) { o.x = XT - 0.16 * ease(seg(t, 19.6, 20.1)); o.pose = blend(STARTLE, base, ease(seg(t, 19.6, 20.2))); return o; }
  o.x = XT - 0.16;
  if (t < 21.2) { o.pose = blend(base, HANDS, ease(seg(t, 20.3, 20.65))); return o; }
  if (t < 21.8) { o.pose = blend(HANDS, Object.assign({}, base, { neck: 50, lsa: 6, rsa: 6, lea: 20, rea: 20 }), ease(seg(t, 21.2, 21.6))); return o; }
  if (t < T_DROP) {
    const k = ease(seg(t, 21.8, 22.25)), b2 = Object.assign({}, base, { neck: 50, lsa: 6, rsa: 6, lea: 20, rea: 20 });
    o.pose = blend(b2, LOOKUP, k);
    let g = 0; for (const tp of [21.92, 22.08, 22.23]) g = Math.max(g, pulse(t, tp, 0.03, 0.12));
    o.tag.mix = g * 0.9;
    return o;
  }
  o.white = 1; o.glow = 1.2; o.tag = { free: true, big: 1.0, label: false, txt: true, pop: pulse(t, T_DROP, 0.05, 0.4) };
  if (t < 22.75) { o.pose = blend(LOOKUP, RIP, ease(seg(t, T_DROP - 0.04, T_DROP + 0.08))); o.pose = blend(o.pose, STRAIGHT, ease(seg(t, 22.5, 22.75))); return o; }
  if (t < 23.25) {
    const m = seg(t, 22.75, 23.25); o.x = lerp(XT - 0.16, XT - 0.25, ease(m)); o.z = lerp(0.8, ZOUT, ease(m)); o.h = -90 * ease(seg(t, 22.75, 22.95));
    o.pose = blend(STRAIGHT, walkPose(t * 2.2, 0, 20, -4), Math.sin(Math.PI * m) * 0.9); return o;
  }
  o.x = XT - 0.25; o.z = ZOUT;
  o.h = lerp(-90, -241, ease(seg(t, 23.25, 23.85)));
  o.pose = STRAIGHT;
  const r = ease(seg(t, 24.15, 24.5)) * (1 - ease(seg(t, 25.55, 25.9)));
  if (r > 0) o.pose = Object.assign({}, STRAIGHT, { rsa: lerp(STRAIGHT.rsa, 84, r), rea: lerp(STRAIGHT.rea, 10, r), rab: lerp(STRAIGHT.rab, 18, r), lean: 3 * r });
  if (t > 26.9) o.h = lerp(-241, -180, ease(seg(t, 26.9, 27.4)));
  return walkOut(o, t, 38.7, 0.3);
}

// ---------------------------------------------------------------- the door that never opens
function drawDoor(t) {
  const d = Math.hypot(XD - C.x, ZD - C.z, C.y), fk = fogK(d), fe = fk * 0.4;
  const on = t < T_BLACK + 0.15 ? 1 : t < T_BLACK + 0.6 ? (Math.sin(t * 75) > 0.2 ? 0.75 : 0.08) : 0;
  fillPoly([[XD - 9, 0, ZD], [XD + 9, 0, ZD], [XD + 9, 23, ZD], [XD - 9, 23, ZD]], rgb(mix([16, 16, 20], FOG.col, fk * 0.75)));
  fillPoly([[XD - 6, 0, ZD - 0.05], [XD + 6, 0, ZD - 0.05], [XD + 6, 19.5, ZD - 0.05], [XD - 6, 19.5, ZD - 0.05]], rgb(mix([44, 38, 36], FOG.col, fk * 0.7)));
  // light leaking around the closed leaves
  const warm = [255, 226, 170];
  for (const [a, b] of [[[XD, 0.05, ZD - 0.1], [XD, 19.45, ZD - 0.1]], [[XD - 6, 0.05, ZD - 0.1], [XD + 6, 0.05, ZD - 0.1]]]) {
    const pa = proj(a[0], a[1], a[2]), pb = proj(b[0], b[1], b[2]); if (!pa || !pb) continue;
    const s = C.f / pa[2];
    ctx.strokeStyle = rgba(mix(warm, FOG.col, fe), 0.95 * (1 - fe)); ctx.lineWidth = Math.max(1.2, s * 0.16);
    ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]); ctx.stroke();
  }
  const pc = proj(XD, 9, ZD - 0.2);
  if (pc) { const s = C.f / pc[2]; ctx.globalCompositeOperation = 'lighter'; glow(GLOW_WARM, pc[0], pc[1], s * 13, 0.32 * (1 - fe)); const pg = proj(XD, 0.05, ZD - 2); if (pg) glow(GLOW_WARM, pg[0], pg[1], s * 7, 0.3 * (1 - fe)); ctx.globalCompositeOperation = 'source-over'; }
  // neon sign
  const TL = proj(XD - 12.5, 31.5, ZD), TR = proj(XD + 12.5, 31.5, ZD), BL = proj(XD - 12.5, 25.4, ZD);
  if (!TL || !TR || !BL) return;
  const pk = [255, 72, 168], sw = Math.hypot(TR[0] - TL[0], TR[1] - TL[1]);
  const cx = (TR[0] + BL[0]) / 2, cy = (TR[1] + BL[1]) / 2;
  if (on > 0.01) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_PINK, cx, cy, sw * 0.9, 0.55 * on * (1 - fe)); ctx.globalCompositeOperation = 'source-over'; }
  ctx.save(); ctx.transform((TR[0] - TL[0]) / 440, (TR[1] - TL[1]) / 440, (BL[0] - TL[0]) / 108, (BL[1] - TL[1]) / 108, TL[0], TL[1]);
  ctx.font = '96px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = rgb(mix(on > 0.01 ? pk : [70, 40, 55], FOG.col, fe)); ctx.lineWidth = 7; ctx.strokeText('SOMEDAY', 220, 56);
  ctx.fillStyle = rgb(mix(on > 0.01 ? [255, 200, 235] : [40, 30, 36], FOG.col, fe)); ctx.fillText('SOMEDAY', 220, 56);
  ctx.strokeStyle = rgba(mix(pk, FOG.col, fe), on > 0.01 ? 0.9 : 0.25); ctx.lineWidth = 5; ctx.strokeRect(4, 4, 432, 100);
  ctx.restore();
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
    line3([x, 0, gz - 90], [x, 0, gz + 90], rgba([78, 82, 92], 0.16 * (1 - fogK(d * 3))), 1);
    const z = gz + k * 3, d2 = Math.abs(z - C.z) + 6;
    line3([gx - 90, 0, z], [gx + 90, 0, z], rgba([78, 82, 92], 0.16 * (1 - fogK(d2 * 3))), 1);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- shots
const FINALCAM = t => lookK(t, T_BLACK, 41.6, [XT + 1.2, 1.75, -4.6], [XT + 1.2, 2.25, -6.7], [XT + 1.0, 3.0, 40], [XT + 1.0, 5.4, 40], 54, 54);
const SHOTS = [
  { t0: 0, t1: T_HOOK, cam: t => {
    const k = ease(seg(t, 3.15, T_HOOK));
    const a = lookK(t, 0, 3.15, [XT - 0.1, 1.66, -1.55], [XT - 0.12, 1.64, -1.38], [XT + 0.02, 1.82, 0.8], [XT + 0.02, 1.8, 0.8], 46, 44, x => x);
    if (k <= 0) return a;
    const b = look(XT - 2, 13, -10, XT + 3, 4, 24, 62);
    return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k), yaw: lerp(a.yaw, b.yaw, k), pitch: lerp(a.pitch, b.pitch, k), fov: lerp(a.fov, b.fov, k) };
  } },
  { t0: T_HOOK, t1: 8.31, cam: t => { const x = lerp(XT + 13, XT + 5, seg(t, T_HOOK, 8.31)); return look(x, 1.75, -3.3, x - 0.6, 1.25, 2.6, 50); } },
  { t0: 8.31, t1: 9.22, cam: t => lookK(t, 8.31, 9.22, [XT + 12, 15, 10], [XT + 13, 15, 11.5], [XT + 18, 0, 24], [XT + 19, 0, 25.5], 56, 56, e => e) },
  { t0: 9.22, t1: 10.4, cam: t => lookK(t, 9.22, 10.4, [XT + 20, 16, 6], [XT + 17, 15, 9], [XD, 9, 72], [XD, 9, 72], 58, 58, e => e) },
  { t0: 10.4, t1: 12.6, cam: t => lookK(t, 10.4, 12.6, [10, 3.2, 44], [8, 3.1, 48], [XD, 13, ZD], [XD, 13, ZD], 64, 64, e => e) },
  { t0: 12.6, t1: 16.0, cam: t => lookK(t, 12.6, 16.0, [XT - 1.0, 2.7, -0.6], [XT - 0.85, 2.65, -0.55], [XT + 2.6, 0.9, 2.6], [XT + 2.6, 0.88, 2.6], 54, 52, e => e) },
  { t0: 16.0, t1: T_TRIP, cam: t => lookK(t, 16.0, T_TRIP, [XT + 2.7, 1.4, -3.1], [XT + 2.5, 1.3, -2.8], [XT + 0.6, 1.0, 0.8], [XT + 0.6, 0.9, 0.8], 48, 48, e => e) },
  { t0: T_TRIP, t1: 20.6, cam: t => lookK(t, T_TRIP, 20.6, [XT + 2.1, 1.35, -1.7], [XT + 1.9, 1.3, -1.55], [XT + 0.1, 1.25, 0.8], [XT + 0.05, 1.25, 0.8], 50, 50, e => e) },
  { t0: 20.6, t1: T_DROP, cam: t => lookK(t, 20.6, T_DROP, [XT + 1.5, 0.5, -1.7], [XT + 1.35, 0.55, -1.55], [XT - 0.15, 1.3, 0.8], [XT - 0.15, 1.55, 0.8], 50, 48) },
  { t0: T_DROP, t1: 24.48, cam: t => t < 22.95 ? lookK(t, T_DROP, 22.95, [XT + 1.3, 1.2, -2.2], [XT + 1.2, 1.22, -2.1], [XT - 0.7, 1.15, 0.55], [XT - 0.8, 1.15, 0.5], 52, 52, e => e)
    : lookK(t, 22.95, 24.48, [XT + 0.6, 1.55, -3.1], [XT + 0.4, 1.45, -2.8], [XT - 0.5, 1.1, 0.1], [XT - 0.6, 1.1, 0.1], 50, 48, e => e) },
  { t0: 24.48, t1: 25.62, cam: t => lookK(t, 24.48, 25.62, [XT - 3.9, 1.5, -2.6], [XT - 3.75, 1.46, -2.48], [XT - 0.52, 1.2, -0.04], [XT - 0.52, 1.2, -0.04], 42, 41, e => e) },
  { t0: 25.62, t1: 27.55, cam: t => lookK(t, 25.62, 27.55, [XT + 1.3, 1.5, -3.3], [XT + 1.0, 1.55, -3.5], [XT - 0.7, 1.0, 0.0], [XT - 0.9, 1.0, 0.0], 50, 50, e => e) },
  { t0: 27.55, t1: 29.99, cam: t => lookK(t, 27.55, 29.99, [XT + 1.0, 1.85, -3.7], [XT + 0.2, 1.8, -3.5], [XT - 2.0, 1.0, 0.1], [XT - 3.4, 1.0, 0.1], 50, 50, e => e) },
  { t0: 29.99, t1: T_BREAK, cam: t => lookK(t, 29.99, T_BREAK, [XT - 8.6, 1.5, -2.6], [XT - 8.0, 1.6, -2.4], [XT - 3.8, 1.0, 0.1], [XT - 4.2, 1.0, 0.1], 52, 52, e => e) },
  { t0: T_BREAK, t1: T_BACK, kind: 'break' },
  { t0: T_BACK, t1: 36.0, cam: t => lookK(t, T_BACK, 36.0, [XT - 2.4, 2.4, -5.0], [XT - 6.5, 15, -12], [XT - 2.6, 0.9, 3.5], [XT - 3, 0, 14], 56, 58) },
  { t0: 36.0, t1: T_TXT, cam: t => t < T_BLACK ? lookK(t, 36.0, T_BLACK, [XT + 6, 17, -5], [XT + 12, 27, -10], [XT - 6, 0, 16], [XT - 2, 0, 40], 58, 58) : FINALCAM(t) },
  { t0: T_TXT, t1: 43, kind: 'end' }
];

// ---------------------------------------------------------------- world render
function renderWorld(t, cam) {
  setCam(cam);
  const wide = cam.y > 8 || t >= T_BLACK;
  FOG.dens = 0.011 + 0.004 * ease(seg(t, 36.5, 38.5));
  CITYK = t < T_BLACK + 0.18 ? 1 : t < T_BLACK + 0.5 ? (Math.sin(t * 70) > 0 ? 1 : 0.15) : 0;
  DAWN = ease(seg(t, T_BLACK + 0.1, 41.4));
  drawBackdrop(t);
  drawGround();
  drawDoor(t);
  // bucket people by row, draw rows and belts far to near
  const buckets = new Map(), far = wide ? 170 : 90;
  const put = (k, spec) => { let L = buckets.get(k); if (!L) { L = []; buckets.set(k, L); } L.push(spec); };
  for (let r = 0; r < Q.NR; r++) {
    const zr = rowZ(r), dz = Math.abs(zr - C.z);
    if (dz > far + 20) continue;
    for (const a of QROW[r]) {
      const p = proj(a.x, 0.9, a.z); if (!p) continue;
      const ps = C.f / p[2], pm = 120 + ps * 1.3;
      if (p[0] < -pm || p[0] > W + pm || p[1] < -pm || p[1] > H + pm + ps) { if (!a.ev || t < 38) continue; }
      const sp = agentSpec(a, t); if (!sp) continue;
      put(sp.z < bndZ(0) ? -1 : Math.round((sp.z - Q.Z0) / Q.RS), sp);
    }
  }
  const hero = heroAt(t);
  put(hero.z < bndZ(0) ? -1 : 0, hero);
  const els = [];
  for (const [k, L] of buckets) els.push({ z: k < 0 ? ZOUT - 0.3 : rowZ(k), L });
  for (const bd of BND) if (Math.abs(bd.z - C.z) < far) els.push({ z: bd.z, bd });
  els.sort((p, q) => Math.abs(q.z - C.z) - Math.abs(p.z - C.z));
  const tickets = fallingTickets(t);
  for (const e of els) {
    if (e.bd) drawBoundary(e.bd, t, far);
    else drawFigures(e.L, null);
  }
  for (const p of tickets) { const q = proj(p.x, p.y, p.z); if (q) drawTicket3D(p.x, p.y, p.z, p.h, p.tilt, 1, fogK(q[2]), p.spin); }
  if (wide) {   // atmospheric haze hides the far ground
    const hz = horizonY(), hc = mix(FOG.col, [190, 140, 130], DAWN * 0.6), ext = clamp(C.y * 11, 50, 340) / 340;
    const g = ctx.createLinearGradient(0, hz - 50 * ext - 10, 0, hz + 340 * ext);
    g.addColorStop(0, rgba(hc, 0)); g.addColorStop(0.13, rgba(hc, 0.9)); g.addColorStop(0.5, rgba(hc, 0.55)); g.addColorStop(1, rgba(hc, 0));
    ctx.fillStyle = g; ctx.fillRect(0, hz - 50 * ext - 10, W, 390 * ext + 10);
  }
  if (t < 3.6) {   // spotlight on the hero during the hook
    const k = 1 - seg(t, 3.0, 3.6);
    const top = proj(hero.x - 0.5, 7, hero.z), bl = proj(hero.x - 0.55, 0, hero.z), br = proj(hero.x + 0.55, 0, hero.z);
    if (top && bl && br) {
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(top[0], top[1], (bl[0] + br[0]) / 2, bl[1]);
      g.addColorStop(0, 'rgba(255,240,210,0)'); g.addColorStop(0.45, `rgba(255,240,210,${0.07 * k})`); g.addColorStop(1, `rgba(255,240,210,${0.16 * k})`);
      ctx.beginPath(); ctx.moveTo(top[0] - 6, top[1]); ctx.lineTo(top[0] + 6, top[1]); ctx.lineTo(br[0], br[1]); ctx.lineTo(bl[0], bl[1]); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
      const hp = proj(hero.x, 1.3, hero.z); if (hp) glow(GLOW_WARM, hp[0], hp[1], C.f / hp[2] * 1.1, 0.22 * k);
      ctx.globalCompositeOperation = 'source-over';
    }
  }
  // light from above while he decides
  if (t > 21.7 && t < 24.0) {
    const k = ease(seg(t, 21.8, 22.3)) * (1 - ease(seg(t, 23.2, 24.0)));
    const top = proj(hero.x - 1.0, 9, hero.z + 0.6), bl = proj(hero.x - 0.6, 0, hero.z), br = proj(hero.x + 0.6, 0, hero.z);
    if (top && bl && br && k > 0) {
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(top[0], top[1], (bl[0] + br[0]) / 2, bl[1]);
      g.addColorStop(0, 'rgba(255,230,180,0)'); g.addColorStop(0.5, `rgba(255,230,180,${0.10 * k})`); g.addColorStop(1, `rgba(255,236,200,${0.24 * k})`);
      ctx.beginPath(); ctx.moveTo(top[0] - 8, top[1]); ctx.lineTo(top[0] + 8, top[1]); ctx.lineTo(br[0], br[1]); ctx.lineTo(bl[0], bl[1]); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
      const hp = proj(hero.x, 1.7, hero.z); if (hp) glow(GLOW_WARM, hp[0], hp[1], C.f / hp[2] * 0.9, 0.35 * k);
      ctx.globalCompositeOperation = 'source-over';
    }
  }
  // drop shockwave
  if (t > T_DROP && t < T_DROP + 0.9) {
    const k = seg(t, T_DROP, T_DROP + 0.9);
    ctx.strokeStyle = `rgba(255,220,150,${0.8 * (1 - k)})`; ctx.lineWidth = 3 * (1 - k) + 1;
    ctx.beginPath(); let first = true;
    for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2, r = 0.3 + 7 * easeOut(k); const q = proj(hero.x + Math.cos(a) * r, 0.02, hero.z + Math.sin(a) * r); if (!q) { first = true; continue; } if (first) { ctx.moveTo(q[0], q[1]); first = false; } else ctx.lineTo(q[0], q[1]); }
    ctx.stroke();
    const hp = proj(hero.x, 1.2, hero.z); if (hp) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_W, hp[0], hp[1], C.f / hp[2] * (1 + 3 * k), 0.9 * (1 - k)); glow(GLOW_GOLD, hp[0], hp[1], C.f / hp[2] * (1.5 + 4 * k), 0.6 * (1 - k)); ctx.globalCompositeOperation = 'source-over'; }
  }
  // the hands meet
  if (t > T_CLEAR - 0.04 && t < T_CLEAR + 0.5) { const p = proj(XT - 0.64, 1.26, 0.06); if (p) drawImpact(p[0], p[1], C.f / p[2] * 0.34, seg(t, T_CLEAR - 0.02, T_CLEAR + 0.45)); }
  return hero;
}
function drawImpact(x, y, s, k) {
  if (k <= 0 || k >= 1) return;
  ctx.save(); ctx.translate(x, y); ctx.globalCompositeOperation = 'lighter';
  glow(GLOW_W, 0, 0, s * (1 + k * 1.5), 1 - k); glow(GLOW_GOLD, 0, 0, s * (1.6 + k * 2), 0.7 * (1 - k));
  ctx.strokeStyle = `rgba(255,236,190,${1 - k})`; ctx.lineWidth = Math.max(1.5, s * 0.06) * (1 - k * 0.6); ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + 0.2; const r0 = s * (0.25 + k * 0.6), r1 = s * (0.55 + k * 1.1) * (i % 2 ? 0.7 : 1); ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke(); }
  ctx.restore();
}
function renderBreak(t) {
  const k = seg(t, T_BREAK, T_BACK), p = heroTicket(t);
  const ha = p.h * DEG, ax = Math.cos(ha), az = Math.sin(ha), d = 0.3 - 0.04 * k;
  setCam(look(p.x - az * d * 0.3 - ax * d, 0.34 - 0.04 * k, p.z + ax * d * 0.3 - az * d, p.x, 0.01, p.z, 40 - 4 * k));
  drawBackdrop(t); drawGround();
  const L = []; for (let r = 0; r < 3; r++) for (const a of QROW[r]) if (Math.abs(a.x - p.x) < 5) L.push(agentSpec(a, t));
  drawBoundary(BND[0], t, 30); drawBoundary(BND[1], t, 30);
  drawFigures(L, null);
  drawTicket3D(p.x, p.y, p.z, p.h, p.tilt, 1, 0, p.spin);
  const q = proj(p.x, 0.02, p.z);
  if (q) { const g = ctx.createRadialGradient(q[0], q[1], 60, q[0], q[1], 620); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.75)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
}
function renderEnd(t) {
  const k = seg(t, T_TXT, T_TXT + 0.25);
  renderWorld(t, FINALCAM(T_TXT));
  ctx.fillStyle = `rgba(3,3,4,${0.5 + 0.5 * ease(k)})`; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const q1 = t - T_TXT, s1 = 1 + 0.25 * Math.exp(-q1 * 14);
  ctx.save(); ctx.translate(W / 2, H / 2 - 95); ctx.scale(s1, s1);
  ctx.globalAlpha = clamp(q1 / 0.08) * (t > T_HIT ? 0.5 : 1);
  ctx.font = '104px Anton'; ctx.lineJoin = 'round'; ctx.shadowColor = 'rgba(255,72,168,0.8)'; ctx.shadowBlur = 26;
  ctx.strokeStyle = '#ff48a8'; ctx.lineWidth = 6; ctx.strokeText('SOMEDAY', 0, 0); ctx.fillStyle = '#ffd0ec'; ctx.fillText('SOMEDAY', 0, 0);
  const sk = ease(seg(t, 41.78, 41.98));
  if (sk > 0) { ctx.shadowBlur = 0; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-178, 8); ctx.lineTo(-178 + 356 * sk, -6); ctx.stroke(); }
  ctx.restore();
  if (t >= T_HIT) {
    const q = t - T_HIT, s = 1 + 0.4 * Math.exp(-q * 14);
    ctx.save(); ctx.translate(W / 2, H / 2 + 70); ctx.scale(s, s);
    ctx.globalCompositeOperation = 'lighter'; glow(GLOW_GOLD, 0, 0, 430, 0.38 * Math.exp(-q * 3) + 0.16); ctx.globalCompositeOperation = 'source-over';
    ctx.font = '170px Anton'; ctx.fillStyle = '#ffffff'; ctx.shadowColor = 'rgba(255,200,110,0.85)'; ctx.shadowBlur = 34;
    ctx.fillText('TODAY.', 0, 0); ctx.restore();
    if (q < 0.1) { ctx.fillStyle = `rgba(255,255,255,${0.75 * (1 - q / 0.1)})`; ctx.fillRect(0, 0, W, H); }
  }
}
function initScene() {
  GLOW_GOLD = makeGlow([255, 200, 90], 128, 0.05); GLOW_PINK = makeGlow([255, 70, 170], 128, 0.05); GLOW_WARM = makeGlow([255, 220, 160], 128, 0);
  initQueue(); initBelts();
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
    const sh = [[T_DROP, 0.09, 0.6], [T_CLEAR, 0.06, 0.4], [T_BACK, 0.06, 0.45], [T_G1 + 0.55, 0.03, 0.3]];
    for (let n = 0; n < 8; n++) sh.push([Bt(n), 0.012, 0.2]);
    for (const [t0, a, d] of sh) { const s = shake(t, t0, a, d); cam.x += s[0]; cam.y += s[1]; cam.roll = (cam.roll || 0) + s[2] * 12; }
    renderWorld(t, cam);
  }
  post(t);
}
function caption(t) {
  if (t > 3.6) return;
  const fade = 1 - seg(t, 3.15, 3.55);
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const L = [['I\'LL START', 0, 985, 80, '#ffffff'], ['SOMEDAY...', Bt(3), 1078, 96, '#ff5fb4']];
  for (const [tx, t0, y, sz, col] of L) {
    if (t < t0) continue;
    const q = t - t0, s = 1 + 0.3 * Math.exp(-q * 16);
    ctx.save(); ctx.translate(W / 2, y); ctx.scale(s, s); ctx.globalAlpha = fade * clamp(q / 0.05 + (t0 === 0 ? 1 : 0));
    ctx.font = `${sz}px Anton`; ctx.lineWidth = 12; ctx.strokeStyle = '#050506'; ctx.strokeText(tx, 0, 0);
    ctx.fillStyle = col; ctx.fillText(tx, 0, 0); ctx.restore();
  }
  ctx.restore();
}
function post(t) {
  caption(t);
  for (const tc of [T_HOOK, 8.31, 10.4, T_DROP, T_CLEAR, T_BACK, 36.0]) { const k = (t - tc) / 0.12; if (k >= 0 && k < 1) { ctx.fillStyle = `rgba(255,255,255,${(tc === T_DROP || tc === T_BACK ? 0.55 : tc === T_CLEAR ? 0.4 : 0.22) * (1 - k)})`; ctx.fillRect(0, 0, W, H); } }
  const g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.28, W / 2, H * 0.5, H * 0.78);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.045; ctx.globalCompositeOperation = 'overlay';
  const ox = (hash(Math.floor(t * 30)) * 256) | 0, oy = (hash(Math.floor(t * 30) + 7) * 256) | 0;
  for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) ctx.drawImage(GRAIN, x, y);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
