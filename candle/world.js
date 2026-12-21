// world.js — a dark hall: thousands sit before a giant glowing feed, each with a candle burning on the head
'use strict';
const SCRX = 6, SCRZ = 46, SCRY0 = 2.5, SCRY1 = 40.5;          // the giant screen (faces -X)
const WALLX = -112, DOORW = 1.45, DOORH = 5.6;                   // back wall with the door at z = 0
const ROW0 = -8, ROWD = 1.2, NROW = 77, AISLE = 12.04, NSEAT = 16, SEATP = 0.72, SZ0 = 0.62;
const rowX = r => ROW0 - r * ROWD;
FOG.col = [7, 8, 14]; FOG.dens = 0.013;
SCREEN_LIGHT = x => clamp(0.55 + 0.45 * Math.exp((x - SCRX) / 45));

// ---------------------------------------------------------------- seats
const SEATS = [];
function initWorld() {
  let id = 0;
  for (let r = 0; r < NROW; r++) for (let m = -3; m < 3; m++) for (let c = 0; c < NSEAT; c++) {
    id++;
    const h0 = hash(id * 1.73 + 0.3);
    if (h0 > 0.93) continue;
    const z = m * AISLE + SZ0 + c * SEATP;
    const s = { id, r, m, c, x: rowX(r), z, sd: hash(id * 5.3), sc: 0.93 + hash(id * 6.7) * 0.11,
      L0: 0.07 + hash(id * 7.9) * 0.26, tb: Infinity, tw: Infinity, kind: hash(id * 8.3) };
    // some candles burn out during the film
    const q = hash(id * 9.7);
    if (q < 0.15) s.tb = q / 0.15 * 46 - 2;
    SEATS.push(s);
  }
}
function candleLen(s, t) {
  if (s.tb === Infinity) return Math.max(0.03, s.L0 - 0.0015 * t);
  const t0 = Math.min(-4, s.tb - 30);
  if (t >= s.tb) return Math.min(0.03, s.L0);
  return Math.max(Math.min(0.03, s.L0), s.L0 * clamp((s.tb - t) / (s.tb - t0)));
}

// ---------------------------------------------------------------- poses
// seated in a cinema chair (seat top at 0.42)
const SEATY = 0.47;
const SITP = P({ lean: -6, neck: -12, lt: 88, lk: 86, rt: 84, rk: 84, lsa: 22, rsa: 20, lea: 52, rea: 56, lab: 12, rab: 12, ground: 0, dy: SEATY });
const SITB = P({ lean: -17, neck: -4, lt: 78, lk: 70, rt: 74, rk: 64, lsa: 12, rsa: 10, lea: 34, rea: 38, lab: 18, rab: 18, ground: 0, dy: SEATY - 0.02 });
const SITS = P({ lean: 26, neck: -30, lt: 92, lk: 98, rt: 88, rk: 94, lsa: 40, rsa: 36, lea: 62, rea: 66, lab: 8, rab: 8, ground: 0, dy: SEATY });
const SITZ = P({ lean: 4, neck: 44, lt: 86, lk: 84, rt: 82, rk: 82, lsa: 6, rsa: 4, lea: 14, rea: 12, lab: 8, rab: 8, ground: 0, dy: SEATY });
function seatPose(s, t) {
  const b = Math.sin(t * 1.1 + s.sd * 9) * 1.5;
  const base = s.kind < 0.5 ? SITP : s.kind < 0.72 ? SITB : s.kind < 0.9 ? SITS : SITZ;
  return P(Object.assign({}, base, { neck: base.neck + b + (s.sd - 0.5) * 10, lean: base.lean + b * 0.5 }));
}
// chairs
function chairCol(c, x, y, z) { const d = Math.hypot(x - C.x, y - C.y, z - C.z); return rgb(mix(c, FOG.col, fogK(d) * 0.95)); }
function drawSeat(s) {
  const x = s.x, z = s.z, w = 0.23;
  const L = SCREEN_LIGHT(x);
  if (C.y > 0.42) fillPoly([[x - 0.22, 0.42, z - w], [x + 0.22, 0.42, z - w], [x + 0.22, 0.42, z + w], [x - 0.22, 0.42, z + w]], chairCol(mix([20, 21, 28], [44, 48, 66], L * 0.6), x, 0.4, z));
  if (C.x > x + 0.22) fillPoly([[x + 0.22, 0.42, z - w], [x + 0.22, 0.42, z + w], [x + 0.22, 0.1, z + w], [x + 0.22, 0.1, z - w]], chairCol(mix([14, 15, 20], [36, 40, 56], L * 0.7), x, 0.3, z));
  const sz = C.z > z ? z + w : z - w;
  if (Math.abs(C.z - z) > w) fillPoly([[x - 0.24, 0.1, sz], [x + 0.22, 0.1, sz], [x + 0.22, 0.42, sz], [x - 0.24, 0.42, sz]], chairCol([12, 13, 17], x, 0.3, sz));
}
function drawBack(s) {
  const x = s.x - 0.25, z = s.z, w = 0.24;
  const front = C.x > x;
  const L = SCREEN_LIGHT(x);
  const col = front ? mix([18, 19, 26], [40, 44, 62], L * 0.7) : [12, 13, 18];
  fillPoly([[x, 0.1, z - w], [x, 0.1, z + w], [x, 1.02, z + w], [x, 1.02, z - w]], chairCol(col, x, 0.6, z));
  const a = proj(x, 1.02, z - w), b = proj(x, 1.02, z + w);
  if (a && b) { ctx.strokeStyle = chairCol([46, 50, 66], x, 1.0, z); ctx.lineWidth = Math.max(0.6, C.f / a[2] * 0.03); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
}
function runPose(ph, amp = 1, lean = 0) {
  const a = Math.sin(ph * 2 * Math.PI), c = Math.cos(ph * 2 * Math.PI);
  return P({
    lean: 10 + 12 * amp + lean, neck: -10 - lean * 0.2, lt: 22 + 46 * a * amp, rt: 22 - 46 * a * amp,
    lk: 18 + 80 * Math.max(0, c) * amp, rk: 18 + 80 * Math.max(0, -c) * amp,
    lsa: 6 - 50 * a * amp, rsa: 6 + 50 * a * amp, lea: 40 + 45 * amp, rea: 40 + 45 * amp, lab: 9, rab: 9, dy: 0.06 * Math.abs(c) * amp
  });
}

// world joints without projection (for crumbling into dust)
function worldJoints(a) {
  const lift = solveLocal(a.pose);
  const h = a.h * DEG, fx = Math.cos(h), fz = Math.sin(h), lx = -Math.sin(h), lz = Math.cos(h), s = a.scale || 1;
  const out = new Float64Array(JN * 3), baseY = (a.y || 0) + lift * s;
  for (let i = 0; i < JN; i++) {
    const f = LJ[i * 3] * s, u = LJ[i * 3 + 1] * s, l = LJ[i * 3 + 2] * s;
    out[i * 3] = a.x + fx * f + lx * l; out[i * 3 + 1] = baseY + u; out[i * 3 + 2] = a.z + fz * f + lz * l;
  }
  return out;
}

// ---------------------------------------------------------------- candles
const WAX = [236, 222, 190];
function candleGeom(Wj, a) {
  const hx = Wj[6], hy = Wj[7], hz = Wj[8];
  let ux = hx - Wj[3], uy = hy - Wj[4], uz = hz - Wj[5]; const n = Math.hypot(ux, uy, uz) || 1; ux /= n; uy /= n; uz /= n;
  const s = a.scale || 1, r0 = SK.hr * s * 0.9, L = Math.max(0, a.cand) * s;
  const B = [hx + ux * r0, hy + uy * r0, hz + uz * r0], T = [B[0] + ux * L, B[1] + uy * L, B[2] + uz * L];
  return { B, T, u: [ux, uy, uz], s };
}
function flameAmt(a, t) { return a.flame === undefined ? 1 : a.flame; }
function drawCandle(F, col) {
  const a = F.a, g = candleGeom(F.WJ, a);
  const pb = proj(g.B[0], g.B[1], g.B[2]), pt = proj(g.T[0], g.T[1], g.T[2]); if (!pb || !pt) return;
  const sc = C.f / pb[2], fk = col.fk, w = Math.max(1, 0.084 * sc * g.s);
  let dx = pt[0] - pb[0], dy = pt[1] - pb[1]; const dl = Math.hypot(dx, dy);
  if (dl > 0.01) { dx /= dl; dy /= dl; } else { dx = 0; dy = -1; }
  const px = -dy, py = dx;
  const ow = Math.max(0.6, Math.min(3, sc * 0.016));
  const fl = flameAmt(a);
  const warm = clamp(fl);
  if (a.cand > 0.003 && w > 1.2) {
    const q = [[pb[0] + px * w / 2, pb[1] + py * w / 2], [pt[0] + px * w / 2, pt[1] + py * w / 2], [pt[0] - px * w / 2, pt[1] - py * w / 2], [pb[0] - px * w / 2, pb[1] - py * w / 2]];
    ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
    ctx.lineJoin = 'round'; ctx.strokeStyle = rgb(col.out); ctx.lineWidth = ow * 2; ctx.stroke();
    const top = mix(mix(WAX, [255, 240, 205], warm * 0.6), FOG.col, fk), bot = mix(mix(WAX, [120, 110, 100], 0.45), FOG.col, fk);
    if (w > 6) { const gr = ctx.createLinearGradient(pt[0], pt[1], pb[0], pb[1]); gr.addColorStop(0, rgb(top)); gr.addColorStop(1, rgb(bot)); ctx.fillStyle = gr; }
    else ctx.fillStyle = rgb(mix(top, bot, 0.4));
    ctx.fill();
    // melted rim and drips
    ctx.fillStyle = rgb(mix([255, 246, 222], FOG.col, fk));
    ctx.beginPath(); ctx.ellipse(pt[0], pt[1], w / 2, Math.max(0.6, w * 0.16), Math.atan2(py, px), 0, 7); ctx.fill();
    if (w > 4) {
      ctx.lineCap = 'round'; ctx.strokeStyle = rgb(mix([248, 236, 206], FOG.col, fk));
      for (let k = 0; k < 3; k++) {
        const o = (hash(a.id * 3.3 + k) - 0.5) * 0.8, len = Math.min(dl, (0.15 + hash(a.id * 5.1 + k * 7) * 0.5) * dl + w * 0.3);
        ctx.lineWidth = w * (0.16 + 0.1 * hash(k + a.id));
        ctx.beginPath(); ctx.moveTo(pt[0] + px * w * o / 2, pt[1] + py * w * o / 2); ctx.lineTo(pt[0] + px * w * o / 2 - dx * len, pt[1] + py * w * o / 2 - dy * len); ctx.stroke();
      }
      // wax spilled on the head
      ctx.beginPath(); ctx.ellipse(pb[0], pb[1] - dy * 0, w * 0.75, w * 0.32, Math.atan2(py, px), 0, 7); ctx.fill();
    }
  }
  if (fl > 0.01) {
    // flames always burn upward, whatever the tilt of the head
    const pu = proj(g.T[0], g.T[1] + 0.1, g.T[2]); let ux = 0, uy = -1;
    if (pu) { ux = pu[0] - pt[0]; uy = pu[1] - pt[1]; const n = Math.hypot(ux, uy) || 1; ux /= n; uy /= n; }
    drawFlame(pt, ux, uy, sc * g.s, fl, a, fk);
  }
}
// flame: teardrop with a hot core plus additive glow
function drawFlame(pt, dx, dy, sc, fl, a, fk) {
  const t = a.t || 0, fs = a.fs || 0;
  const flick = 1 + 0.16 * noise1(t * 11 + fs * 50) + 0.08 * noise1(t * 23 + fs * 13);
  const big = Math.max(0, fl - 1);
  const hgt = 0.085 * sc * Math.min(fl, 1) * flick * (1 + big * 1.6), wid = 0.03 * sc * Math.min(fl, 1) * (1 + big * 0.9);
  const sway = noise1(t * 3 + fs * 30) * 0.25;
  const bx = pt[0] - dx * 0.012 * sc, by = pt[1] - dy * 0.012 * sc;
  const tx = bx + (dx + sway * -dy) * hgt, ty = by + (dy + sway * dx) * hgt;
  const px = -dy, py = dx;
  const hot = clamp(big * 2 + (a.white || 0) * 0.5);
  const cOut = mix([255, 140, 40], [255, 236, 190], hot), cIn = mix([255, 236, 180], [255, 255, 255], hot);
  ctx.globalCompositeOperation = 'lighter';
  glow(hot > 0.3 ? GLOW_FW : GLOW_F, (bx + tx) / 2, (by + ty) / 2, Math.min(230, Math.max(3, sc * (0.32 + big * 0.7))), (0.55 + big * 0.2) * Math.min(fl, 1) * (1 - fk * 0.6));
  if (big > 0) glow(GLOW_FW, (bx + tx) / 2, (by + ty) / 2, Math.min(380, sc * (0.9 + big * 1.4)), 0.1 * Math.min(1, big) * (1 - fk * 0.6) * (a.glow || 1));
  ctx.globalCompositeOperation = 'source-over';
  if (hgt < 2) { ctx.fillStyle = rgb(cIn); ctx.fillRect(bx - 0.8, by - 0.8, 1.6, 1.6); return; }
  const tear = (k, col) => {
    const h2 = hgt * k, w2 = wid * k, bx2 = bx + dx * hgt * (1 - k) * 0.12, by2 = by + dy * hgt * (1 - k) * 0.12;
    const tx2 = bx2 + (tx - bx) * k, ty2 = by2 + (ty - by) * k;
    const mx = lerp(bx2, tx2, 0.35), my = lerp(by2, ty2, 0.35);
    ctx.beginPath(); ctx.moveTo(tx2, ty2);
    ctx.bezierCurveTo(mx + px * w2 * 0.9, my + py * w2 * 0.9, bx2 + px * w2 * 1.1 - dx * w2 * 0.2, by2 + py * w2 * 1.1 - dy * w2 * 0.2, bx2 - dx * w2 * 0.55, by2 - dy * w2 * 0.55);
    ctx.bezierCurveTo(bx2 - px * w2 * 1.1 - dx * w2 * 0.2, by2 - py * w2 * 1.1 - dy * w2 * 0.2, mx - px * w2 * 0.9, my - py * w2 * 0.9, tx2, ty2);
    ctx.fillStyle = col; ctx.fill();
  };
  tear(1, rgba(cOut, 0.92));
  tear(0.6, rgb(cIn));
  // blue root
  if (hgt > 8) { ctx.fillStyle = 'rgba(90,140,255,0.55)'; ctx.beginPath(); ctx.ellipse(bx - dx * wid * 0.3, by - dy * wid * 0.3, wid * 0.45, wid * 0.3, Math.atan2(py, px), 0, 7); ctx.fill(); }
}
function tinyCandles(list) {
  ctx.globalCompositeOperation = 'lighter';
  for (const F of list) {
    const a = F.a; if (a.cand === undefined) continue;
    const S = F.SJ; let dx = S[6] - S[3], dy = S[7] - S[4]; const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
    const sc = F.scale * (a.scale || 1), fk = fogK(F.depth);
    const hr = SK.hr * sc, L = Math.max(0, a.cand) * sc;
    const bx = S[6] + dx * hr, by = S[7] + dy * hr, tx = bx + dx * L, ty = by + dy * L;
    if (L > 1.2) { ctx.strokeStyle = rgba(mix(WAX, FOG.col, fk), 0.7); ctx.lineWidth = Math.max(0.8, 0.08 * sc); ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.stroke(); }
    const fl = flameAmt(a); if (fl < 0.02) continue;
    const big = Math.max(0, fl - 1), hot = clamp(big * 2 + (a.white || 0) * 0.5);
    const fx = tx + dx * 0.05 * sc, fy = ty + dy * 0.05 * sc;
    const flick = 1 + 0.2 * noise1((a.t || 0) * 9 + (a.fs || 0) * 40);
    const r = Math.max(1.25, 0.035 * sc) * flick;
    ctx.fillStyle = rgba(mix([255, 200, 120], [255, 250, 235], hot), Math.min(1, fl) * (1 - fk * 0.45));
    ctx.beginPath(); ctx.arc(fx, fy, r, 0, 7); ctx.fill();
    glow(hot > 0.3 ? GLOW_FW : GLOW_F, fx, fy, Math.max(5.5, sc * (0.3 + big * 0.45)) * flick, (hot > 0.3 ? 0.42 * (F.a.glow || 1) ** 0.5 : 0.62) * Math.min(1, fl) * (1 - fk * 0.5));
  }
  ctx.globalCompositeOperation = 'source-over';
}

// ---------------------------------------------------------------- smoke and dust (stateless: a function of time)
function drawSmoke(x, y, z, age, k = 1) {
  if (age < 0 || age > 3) return;
  for (let i = 0; i < 9; i++) {
    const u = age - i * 0.09; if (u < 0) continue;
    const hy = y + u * 0.32 + i * 0.012, sx = x + Math.sin(u * 3.2 + i) * 0.05 * u - u * 0.04, sz = z + Math.cos(u * 2.7 + i * 1.3) * 0.04 * u;
    const p = proj(sx, hy, sz); if (!p) continue;
    const s = C.f / p[2], r = (0.012 + u * 0.05) * s;
    const a = 0.32 * k * (1 - u / 3) * (1 - fogK(p[2]));
    if (r < 0.4 || a < 0.01) continue;
    ctx.fillStyle = `rgba(150,150,160,${a})`; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fill();
  }
}
function drawDust(Wj, t0, t, seed, wind = 0.25) {
  const age = t - t0; if (age < 0 || age > 3.2) return;
  const pts = [];
  for (const sg of SEGS) for (let k = 0; k <= 24; k++) { const u = k / 24; pts.push([lerp(Wj[sg[0] * 3], Wj[sg[1] * 3], u), lerp(Wj[sg[0] * 3 + 1], Wj[sg[1] * 3 + 1], u), lerp(Wj[sg[0] * 3 + 2], Wj[sg[1] * 3 + 2], u)]); }
  for (let k = 0; k < 90; k++) { const a = hash(seed + k * 9.1) * Math.PI * 2, r = Math.sqrt(hash(seed + k * 3.7)) * 0.15; pts.push([Wj[6] + Math.cos(a) * r, Wj[7] + Math.sin(a) * r, Wj[8] + (hash(k + seed) - 0.5) * 0.1]); }
  // ash cloud
  ctx.globalCompositeOperation = 'source-over';
  for (let k = 0; k < 7; k++) {
    const u = age - k * 0.06; if (u < 0 || u > 1.6) continue;
    const j = k % 4, px = lerp(Wj[0], Wj[6], j / 3) - wind * u * 0.6, py = lerp(Wj[1], Wj[7], j / 3) + u * 0.25, pz = lerp(Wj[2], Wj[8], j / 3) + (hash(seed + k) - 0.5) * 0.3 * u;
    const p = proj(px, py, pz); if (!p) continue; const s = C.f / p[2];
    glow(GLOW_ASH, p[0], p[1], (0.2 + u * 0.5) * s, 0.35 * (1 - u / 1.6));
  }
  for (let i = 0; i < pts.length; i++) {
    const h1 = hash(seed + i * 1.37), h2 = hash(seed + i * 2.91), h3 = hash(seed + i * 4.13);
    const wait = Math.max(0, (1.35 - pts[i][1]) * 0.42 + (h1 - 0.5) * 0.12);
    const tt = age - wait;
    let x = pts[i][0], y = pts[i][1], z = pts[i][2], fade = 1;
    if (tt > 0) {
      const vx = (h1 - 0.5) * 0.7 - wind, vz = (h2 - 0.5) * 0.7, vy = 0.35 * h3 + 0.1;
      x += vx * tt; z += vz * tt; y += vy * tt - 1.9 * tt * tt;
      if (y < 0.02) y = 0.02;
      fade = clamp(1 - (tt - 1.0) / 1.4);
    }
    if (fade <= 0) continue;
    const p = proj(x, y, z); if (!p) continue;
    const s = C.f / p[2], r = Math.max(0.6, 0.011 * s * (0.6 + h2 * 0.9));
    const c = tt > 0 ? mix([170, 172, 186], [70, 70, 78], clamp(tt * 0.8)) : [120, 126, 150];
    ctx.fillStyle = rgba(mix(c, FOG.col, fogK(p[2])), 0.95 * fade);
    ctx.fillRect(p[0] - r, p[1] - r, r * 2, r * 2);
  }
}
function drawAsh(x, y, z, k) {
  if (k <= 0.01) return;
  const p = proj(x, y, z); if (!p) return; const s = C.f / p[2];
  const el = Math.max(0.2, Math.abs(Math.asin(clamp((C.y - y) / Math.hypot(x - C.x, C.y - y, z - C.z), -1, 1))));
  const col = mix([58, 58, 64], FOG.col, fogK(p[2]));
  ctx.fillStyle = rgba(col, 0.95 * k);
  ctx.beginPath(); ctx.ellipse(p[0], p[1], 0.2 * s, 0.2 * s * Math.sin(el), 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(p[0], p[1] - 0.03 * s, 0.12 * s, 0.07 * s, 0, Math.PI, 0); ctx.fill();
}
// ---------------------------------------------------------------- the screen: an endless feed
const FEEDC = [[70, 150, 255], [255, 90, 170], [90, 230, 255], [235, 240, 255], [150, 100, 255], [255, 170, 80], [60, 200, 160]];
function screenBright(t) { return 0.86 + 0.1 * noise1(t * 2.3) + 0.04 * noise1(t * 9); }
function quadX(x, z0, y0, z1, y1, style) { return fillPoly([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], style); }
function drawScreen(t) {
  const br = screenBright(t);
  quadX(SCRX + 0.3, -SCRZ - 1.2, SCRY0 - 1.2, SCRZ + 1.2, SCRY1 + 1.2, '#050608');
  quadX(SCRX, -SCRZ, SCRY0, SCRZ, SCRY1, rgb(mix([10, 18, 40], [26, 44, 90], br)));
  const ncol = 6, cw = SCRZ * 2 / ncol, chh = 8.2, scroll = t * 2.6;
  const r0 = Math.floor(scroll / chh);
  for (let ri = r0 - 1; ri < r0 + 6; ri++) {
    const yb = SCRY0 + ri * chh - scroll + 0.0;
    for (let ci = 0; ci < ncol; ci++) {
      const z0 = -SCRZ + ci * cw + 0.7, z1 = z0 + cw - 1.4;
      const y0 = Math.max(SCRY0 + 0.4, yb + 0.6), y1 = Math.min(SCRY1 - 0.4, yb + chh - 0.6); if (y1 <= y0) continue;
      const hsh = hash(ri * 13.1 + ci * 7.7), col = FEEDC[Math.floor(hsh * FEEDC.length)];
      const pulse = 0.75 + 0.25 * Math.sin(t * 3 + hsh * 20);
      quadX(SCRX - 0.01, z0, y0, z1, y1, rgb(mix([18, 26, 52], col, 0.32 * br)));
      // image block + two text lines
      const iy0 = Math.max(y0, yb + 2.6), iy1 = Math.min(y1, yb + chh - 1.0);
      if (iy1 > iy0) quadX(SCRX - 0.02, z0 + 0.6, iy0, z1 - 0.6, iy1, rgb(mix([30, 40, 70], col, 0.85 * br * pulse)));
      for (let k = 0; k < 2; k++) { const ly = yb + 1.0 + k * 0.75; if (ly > y0 && ly + 0.35 < y1) quadX(SCRX - 0.02, z0 + 0.6, ly, z0 + 0.6 + (cw - 2.6) * (k ? 0.55 : 0.85), ly + 0.35, rgba([220, 230, 255], 0.55 * br)); }
    }
  }
  // light
  ctx.globalCompositeOperation = 'lighter';
  for (const [z, y, r] of [[0, 21, 40], [-26, 18, 30], [26, 18, 30]]) { const p = proj(SCRX, y, z); if (p) glow(GLOW_B, p[0], p[1], C.f / p[2] * r, 0.22 * br); }
  ctx.globalCompositeOperation = 'source-over';
}

// ---------------------------------------------------------------- floor, back wall and door
function drawFloor(t) {
  const xs = [SCRX + 2, 0, -6, -12, -20, -30, -42, -56, -72, -88, -100, WALLX];
  for (let i = 0; i < xs.length - 1; i++) {
    const xa = xs[i], xb = xs[i + 1], xm = (xa + xb) / 2;
    const L = Math.exp((xm - SCRX) / 22) * screenBright(t);
    const base = mix([9, 10, 15], [34, 46, 78], L);
    const d = Math.hypot(xm - C.x, C.y, 0 - C.z);
    fillPoly([[xa, 0, -70], [xb, 0, -70], [xb, 0, 70], [xa, 0, 70]], rgb(mix(base, FOG.col, fogK(d) * 0.9)));
  }
}
function doorOpen(t) { return t < T_BREAK ? 0.06 : lerp(0.06, 1, easeOut3(seg(t, T_BREAK, T_BACK + 0.3))); }
function drawBackWall(t) {
  const o = doorOpen(t), hw = DOORW * o;
  const wc = rgb(mix([12, 12, 16], FOG.col, 0.2));
  quadZ(WALLX, -90, 0, -hw, 120, wc); quadZ(WALLX, hw, 0, 90, 120, wc); quadZ(WALLX, -hw, DOORH, hw, 120, wc);
  // the light behind the door
  quadZ(WALLX - 0.01, -hw, 0, hw, DOORH, rgb([255, 246, 228]));
  const p = proj(WALLX, DOORH * 0.5, 0); if (!p) return;
  const s = C.f / p[2];
  ctx.globalCompositeOperation = 'lighter';
  glow(GLOW_FW, p[0], p[1], s * (1.5 + 6 * o), 0.35 + 0.4 * o);
  glow(GLOW_W, p[0], p[1], s * (0.8 + 3 * o), 0.3 + 0.5 * o);
  // light spilling across the floor
  if (o > 0.08) {
    const k = clamp((o - 0.08) / 0.9);
    fillPoly([[WALLX, 0.01, -hw], [WALLX, 0.01, hw], [WALLX + 26 * k, 0.01, hw + 9 * k], [WALLX + 26 * k, 0.01, -hw - 9 * k]], `rgba(255,236,200,${0.28 * k})`);
  } else fillPoly([[WALLX, 0.01, -hw], [WALLX, 0.01, hw], [WALLX + 9, 0.01, 0.5], [WALLX + 9, 0.01, -0.5]], 'rgba(255,230,190,0.12)');
  ctx.globalCompositeOperation = 'source-over';
}
function quadZ(x, z0, y0, z1, y1, style) { return fillPoly([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], style); }
