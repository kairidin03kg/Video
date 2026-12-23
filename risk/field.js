// No Risk No Freedom — sunset field, house, car, end text
const BLADES = [];
function initField() {
  for (let k = 0; k < 3400; k++) {
    const z = 1.2 + Math.pow(hash(k * 1.37), 1.6) * 42, x = -12 + hash(k * 2.91) * 40;
    BLADES.push({ x, z, h: 0.32 + hash(k * 4.3) * 0.42, b: (hash(k * 5.1) - 0.5) * 0.35, c: hash(k * 7.7), ph: hash(k * 3.9) * 6.28 });
  }
  BLADES.sort((a, b) => b.z - a.z);
}
const HX = t => -0.7 + 1.3 * Math.min(t - T_FIELD, 1.4) + 0.25 * easeOut(seg(t, T_FIELD + 1.4, T_FIELD + 1.9));
function fieldHero(t) {
  const sp = { x: HX(t), z: 6.0, y: 0, h: 0, col: [238, 234, 250], out: [40, 34, 60], noFog: 1, noShadow: 1, noLod: 1 };
  const w = t - T_FIELD;
  const V = P({ lean: -4, neck: -14, lt: 3, rt: -3, lk: 3, rk: 3, lsa: 158, rsa: 158, lea: 8, rea: 8, lab: 32, rab: 32 });
  const k = ease(seg(t, 49.15, 49.6));
  sp.pose = blend(walkPose(w * 1.75), V, k);
  sp.h = 65 * ease(seg(t, 48.9, 49.5));
  if (t > 49.3 && t < 49.75) { const q = seg(t, 49.3, 49.75); sp.y = 0.22 * Math.sin(q * Math.PI); }
  return sp;
}
function fieldCam(t) {
  const hx = HX(t);
  if (t < 49.4) return look(hx - 0.6, 1.15, 1.6, hx + 0.3, 1.15, 6.5, 44);
  if (t < 50.8) return lookK(t, 49.4, 50.8, [HX(49.4) - 0.6, 1.15, 1.6], [2.4, 1.5, -1.0], [HX(49.4) + 0.3, 1.15, 6.5], [8.0, 2.2, 14], 44, 46);
  return lookK(t, 50.8, T_END, [2.4, 1.5, -1.0], [3.4, 2.2, -5.5], [8.0, 2.2, 14], [8.0, 2.6, 14], 46, 48, x => x);
}
function drawSky() {
  const hz = horizonY();
  const g = ctx.createLinearGradient(0, hz - 1100, 0, hz + 2);
  g.addColorStop(0, '#2a1a5c'); g.addColorStop(0.38, '#6c2f86'); g.addColorStop(0.62, '#d4508e'); g.addColorStop(0.8, '#ff8c6a'); g.addColorStop(0.92, '#ffc066'); g.addColorStop(1, '#ffe7a0');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const s = proj(C.x + 3, C.y + 6, C.z + 1000);
  if (s) additive(() => { glow(GLOW_WARM, s[0], s[1] + 8, 260, 0.6); glow(GLOW_W, s[0], s[1] + 8, 70, 0.9); });
  if (s) { ctx.beginPath(); ctx.arc(s[0], s[1] + 10, 34, 0, 7); ctx.fillStyle = 'rgba(255,248,220,0.95)'; ctx.fill(); }
  // drifting stars/specks high in the sky
  for (let k = 0; k < 30; k++) { const x = (hash(k) * W + CUR_T * 3) % W, y = hz - 300 - hash(k * 2.2) * 800; ctx.fillStyle = 'rgba(255,230,255,0.5)'; ctx.fillRect(x, y, 1.4, 1.4); }
}
function ridge(z, amp, base, col, seed) {
  const pts = []; for (let i = 0; i <= 60; i++) { const x = C.x - z * 1.2 + i / 60 * z * 2.4; const hgt = base + amp * (0.5 + 0.5 * noise1(x / z * 6 + seed)) + amp * 0.3 * noise1(x / z * 19 + seed); pts.push([x, hgt, C.z + z]); }
  pts.push([C.x + z * 1.2, -5, C.z + z], [C.x - z * 1.2, -5, C.z + z]);
  const s = clipPoly(pts); if (s.length > 2) { pathPts(s, true); ctx.fillStyle = col; ctx.fill(); }
}
function drawGround() {
  const hz = horizonY();
  const a = proj(C.x, 0, C.z + 1.2) || [0, H];
  const g = ctx.createLinearGradient(0, hz, 0, Math.max(hz + 10, a[1]));
  g.addColorStop(0, '#e9a76a'); g.addColorStop(0.15, '#d99a4c'); g.addColorStop(1, '#a8702c');
  fillPoly([[C.x - 900, 0, C.z + 0.6], [C.x + 900, 0, C.z + 0.6], [C.x + 900, 0, C.z + 900], [C.x - 900, 0, C.z + 900]], g);
  // far grass texture strokes
  ctx.strokeStyle = 'rgba(110,70,30,0.35)'; ctx.lineWidth = 1;
  ctx.beginPath();
  for (let k = 0; k < 700; k++) { const z = 42 + hash(k * 1.1) * 160, x = C.x + (hash(k * 2.3) - 0.5) * z * 1.4; const p = proj(x, 0, z), q = proj(x + 0.1, 0.6, z); if (p && q) { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); } }
  ctx.stroke();
}
function drawBlades(t, zmin, zmax) {
  ctx.lineCap = 'round';
  for (const b of BLADES) {
    if (b.z < zmin || b.z >= zmax) continue;
    const p = proj(b.x, 0, b.z); if (!p || p[0] < -40 || p[0] > W + 40) continue;
    const sw = b.b + 0.08 * Math.sin(t * 1.6 + b.ph + b.x * 0.3);
    const q = proj(b.x + sw, b.h, b.z); if (!q) continue;
    const m = proj(b.x + sw * 0.3, b.h * 0.55, b.z);
    const sc = C.f / p[2];
    const col = b.c < 0.33 ? [70, 46, 22] : b.c < 0.66 ? [96, 66, 30] : [150, 104, 44];
    const haze = clamp((b.z - 8) / 40) * 0.55;
    ctx.strokeStyle = rgb(mix(col, [226, 150, 110], haze)); ctx.lineWidth = Math.max(0.6, sc * 0.022);
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(m[0], m[1], q[0], q[1]); ctx.stroke();
  }
}
function drawHouse(t) {
  const lit = [255, 236, 214];
  const wallA = [238, 226, 208], wallB = [196, 160, 140];
  const z0 = 14;
  // tree behind
  for (let k = 0; k < 7; k++) { const p = proj(9.6 + hash(k) * 2.2, 4.6 + hash(k * 2) * 2.4, z0 + 4.5); if (!p) continue; const r = C.f / p[2] * (1.2 + hash(k * 3) * 0.6); ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fillStyle = k % 2 ? '#5f8c4a' : '#6f9e55'; ctx.fill(); }
  const tr = proj(10.5, 0, z0 + 4.5), tr2 = proj(10.5, 4.5, z0 + 4.5); if (tr && tr2) { ctx.strokeStyle = '#4a3324'; ctx.lineWidth = C.f / tr[2] * 0.3; ctx.beginPath(); ctx.moveTo(tr[0], tr[1]); ctx.lineTo(tr2[0], tr2[1]); ctx.stroke(); }
  // ground floor
  drawBox(9.4, 0, z0, 14.6, 3.0, z0 + 5, wallA, { front: 1.0, side: 0.78, top: 1.0, edge: 'rgba(120,90,80,0.35)' });
  // garage door (wood)
  fillPoly([[9.8, 0.02, z0 - 0.01], [12.4, 0.02, z0 - 0.01], [12.4, 2.4, z0 - 0.01], [9.8, 2.4, z0 - 0.01]], '#a8673a');
  for (let k = 1; k < 8; k++) line3([9.8, k * 0.3, z0 - 0.02], [12.4, k * 0.3, z0 - 0.02], 'rgba(90,50,25,0.6)', 1);
  // front door + window
  fillPoly([[12.9, 0.02, z0 - 0.01], [13.6, 0.02, z0 - 0.01], [13.6, 2.2, z0 - 0.01], [12.9, 2.2, z0 - 0.01]], '#5a3c2c');
  fillPoly([[13.8, 0.6, z0 - 0.01], [14.4, 0.6, z0 - 0.01], [14.4, 2.4, z0 - 0.01], [13.8, 2.4, z0 - 0.01]], '#ffd890');
  // upper floor (cantilever)
  drawBox(10.6, 3.0, z0 - 0.7, 15.6, 5.6, z0 + 4.2, wallA, { front: 1.0, side: 0.78, top: 1.0, edge: 'rgba(120,90,80,0.35)' });
  drawBox(10.4, 5.6, z0 - 0.85, 15.8, 5.85, z0 + 4.4, [70, 60, 66], { front: 1, top: 1.2 });
  drawBox(9.2, 3.0, z0 - 0.15, 14.8, 3.18, z0 + 5.2, [70, 60, 66], { front: 1, top: 1.2 });
  // big glowing windows
  for (const [a, b] of [[12.9, 15.3], [10.9, 12.5]]) {
    const s = fillPoly([[a, 3.4, z0 - 0.71], [b, 3.4, z0 - 0.71], [b, 5.3, z0 - 0.71], [a, 5.3, z0 - 0.71]], '#ffd98a');
    if (s) { line3([(a + b) / 2, 3.4, z0 - 0.72], [(a + b) / 2, 5.3, z0 - 0.72], 'rgba(120,90,60,0.8)', 1.5); }
  }
  additive(() => { const p = proj(13.4, 4.3, z0 - 0.8); if (p) glow(GLOW_WARM, p[0], p[1], C.f / p[2] * 3, 0.25); });
  // glass balcony on the roof of the ground floor
  drawBox(9.3, 3.18, z0 - 0.12, 10.55, 4.0, z0 + 2.2, [200, 230, 240], { alpha: 0.25, edge: 'rgba(230,240,250,0.7)' });
  drawBox(15.3, 5.85, z0 + 1.5, 15.7, 6.5, z0 + 2.0, [180, 170, 170], {});
  // warm side light
  additive(() => { const p = proj(9.4, 2.0, z0 + 2.5); if (p) glow(GLOW_WARM, p[0], p[1], C.f / p[2] * 3.5, 0.12); });
  // bushes
  for (let k = 0; k < 4; k++) { const p = proj(14.9 + k * 0.5, 0.35, z0 - 0.4); if (p) { ctx.beginPath(); ctx.arc(p[0], p[1], C.f / p[2] * 0.45, 0, 7); ctx.fillStyle = '#58803f'; ctx.fill(); } }
  // driveway
  fillPoly([[6.5, 0.01, z0 - 2.2], [12.6, 0.01, z0 - 2.2], [12.6, 0.01, z0], [6.5, 0.01, z0]], '#c9b8a8');
}
function drawCar(x, z) {
  const P2 = (u, v) => proj(x + u, v, z);
  const body = [[0, 0.32], [0.15, 0.62], [1.3, 0.72], [1.95, 1.12], [2.9, 1.15], [3.55, 0.82], [4.25, 0.7], [4.35, 0.36], [4.0, 0.25], [0.3, 0.25]].map(([u, v]) => P2(u, v));
  if (body.some(p => !p)) return;
  const sc = C.f / body[0][2];
  // shadow
  ctx.save(); const c = P2(2.15, 0.01); ctx.translate(c[0], c[1]); ctx.scale(1, 0.12); ctx.beginPath(); ctx.arc(0, 0, sc * 2.4, 0, 7); ctx.fillStyle = 'rgba(40,20,20,0.35)'; ctx.fill(); ctx.restore();
  pathPts(body, true);
  const g = ctx.createLinearGradient(0, body[3][1], 0, body[0][1]); g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#ece8ec'); g.addColorStop(1, '#b9b0b8');
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(60,50,60,0.6)'; ctx.lineWidth = Math.max(1, sc * 0.02); ctx.stroke();
  const win = [[1.45, 0.74], [2.0, 1.06], [2.85, 1.08], [3.35, 0.8]].map(([u, v]) => P2(u, v)); pathPts(win, true); ctx.fillStyle = '#2c2a3a'; ctx.fill();
  line3([x + 0.4, 0.55, z - 0.01], [x + 4.1, 0.55, z - 0.01], 'rgba(120,110,120,0.5)', Math.max(1, sc * 0.015));
  for (const u of [0.95, 3.45]) { const w = P2(u, 0.32); const r = sc * 0.33; ctx.beginPath(); ctx.arc(w[0], w[1], r, 0, 7); ctx.fillStyle = '#16151a'; ctx.fill(); ctx.beginPath(); ctx.arc(w[0], w[1], r * 0.55, 0, 7); ctx.fillStyle = '#9a98a4'; ctx.fill(); }
  const hl = P2(4.25, 0.6); additive(() => glow(GLOW_WARM, hl[0], hl[1], sc * 0.35, 0.6));
}
function renderField(t) {
  FOG.col = [230, 150, 120]; FOG.dens = 0.006;
  const cam = fieldCam(t);
  setCam(cam);
  drawSky();
  ridge(700, 60, 5, '#9a4f8e', 1.3);
  ridge(380, 30, 0, '#7d3d78', 4.1);
  drawGround();
  drawHouse(t);
  drawCar(6.9, 12.6);
  const hs = fieldHero(t);
  drawBlades(t, hs.z + 0.01, 99);
  // warm rim light behind the hero
  const hp = proj(hs.x, 1.1, hs.z); if (hp) additive(() => glow(GLOW_WARM, hp[0], hp[1], C.f / hp[2] * 1.4, 0.18));
  drawFigures([hs]);
  drawBlades(t, 0, hs.z + 0.01);
  // warm grade
  ctx.fillStyle = 'rgba(255,140,90,0.06)'; ctx.fillRect(0, 0, W, H);
  // fade in from white, end text, fade out
  if (t < T_FIELD + 0.7) { ctx.fillStyle = `rgba(255,252,244,${1 - ease(seg(t, T_FIELD, T_FIELD + 0.7))})`; ctx.fillRect(0, 0, W, H); }
  endText(t);
  if (t > 52.45) { ctx.fillStyle = `rgba(0,0,0,${ease(seg(t, 52.45, 52.95))})`; ctx.fillRect(0, 0, W, H); }
}
function endText(t) {
  const t0 = 50.75; if (t < t0) return;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const lines = [['NO RISK,', 112, -70, 0], ['NO FREEDOM.', 112, 50, 0.32]];
  for (const [txt, sz, dy, dl] of lines) {
    const k = easeOut3(seg(t, t0 + dl, t0 + dl + 0.45));
    if (k <= 0) continue;
    const s = 1 + 0.25 * (1 - k);
    ctx.save(); ctx.translate(W / 2, 330 + dy); ctx.scale(s, s);
    ctx.globalAlpha = k; ctx.font = `${sz}px Anton`;
    ctx.shadowColor = 'rgba(60,10,40,0.65)'; ctx.shadowBlur = 24; ctx.fillStyle = '#ffffff';
    ctx.fillText(txt, 0, 0);
    ctx.restore();
  }
  ctx.restore();
}
