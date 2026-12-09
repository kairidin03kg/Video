// Backgrounds, phone screens, HUD, captions, overlays.
const D = require('./draw.js');
const { W, H, GY, CYAN, CORAL, clamp, lerp, ease, hash, rr, fillRR, circ, ell, line, text, wrap, drawChar } = D;

function grad(ctx, y0, y1, c0, c1) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; }
function floor(ctx, c0, c1) { ctx.fillStyle = grad(ctx, GY - 40, H, c0, c1); ctx.fillRect(-400, GY - 40, W + 800, H - GY + 440); }

// ---------------- BACKGROUNDS ----------------
const BG = {
  class(ctx, t) {
    ctx.fillStyle = grad(ctx, 0, GY, '#F6E7CC', '#EBD3AE'); ctx.fillRect(-400, -200, W + 800, GY + 200);
    fillRR(ctx, 520, 150, 880, 400, 14, '#E9EEF0'); ctx.lineWidth = 16; ctx.strokeStyle = '#9C7A55'; rr(ctx, 520, 150, 880, 400, 14); ctx.stroke();
    ctx.globalAlpha = .25; text(ctx, 'HISTORY — CH. 12', 960, 260, { size: 40, font: 'Patrick', color: '#2B4C7E' }); line(ctx, 600, 330, 1100, 330, '#2B4C7E', 4); line(ctx, 600, 390, 1250, 390, '#2B4C7E', 4); ctx.globalAlpha = 1;
    for (const wx of [60, 1540]) { fillRR(ctx, wx, 120, 320, 460, 10, '#FFE9B8'); ctx.fillStyle = 'rgba(255,200,120,.35)'; ctx.beginPath(); ctx.moveTo(wx, 580); ctx.lineTo(wx + 320, 580); ctx.lineTo(wx + 520, GY); ctx.lineTo(wx + 100, GY); ctx.fill(); line(ctx, wx + 160, 120, wx + 160, 580, '#C9A27A', 10); line(ctx, wx, 350, wx + 320, 350, '#C9A27A', 10); ctx.strokeStyle = '#C9A27A'; ctx.lineWidth = 14; rr(ctx, wx, 120, 320, 460, 10); ctx.stroke(); }
    circ(ctx, 960, 90, 40, '#fff'); ctx.strokeStyle = '#555'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(960, 90, 40, 0, 7); ctx.stroke(); line(ctx, 960, 90, 960, 64, '#333', 5); line(ctx, 960, 90, 980, 98, '#333', 5);
    floor(ctx, '#C89B6A', '#A97C4E');
  },
  art(ctx, t) {
    BG.class(ctx, t);
    for (const ex of [200, 1650]) { line(ctx, ex - 70, GY, ex, 520, '#8A5A34', 12); line(ctx, ex + 70, GY, ex, 520, '#8A5A34', 12); fillRR(ctx, ex - 90, 540, 180, 220, 6, '#FFFFFF'); ell(ctx, ex, 650, 50, 40, '#F28C38'); }
  },
  hall(ctx, t) {
    ctx.fillStyle = grad(ctx, 0, GY, '#DDE6EE', '#C9D5E0'); ctx.fillRect(-400, -200, W + 800, GY + 200);
    for (let i = -3; i < 16; i++) { const x = i * 150; fillRR(ctx, x + 8, 260, 134, GY - 300, 6, i % 5 === 2 ? '#E07A5F' : '#3FA8A0'); line(ctx, x + 30, 300, x + 120, 300, 'rgba(0,0,0,.2)', 5); line(ctx, x + 30, 316, x + 120, 316, 'rgba(0,0,0,.2)', 5); fillRR(ctx, x + 110, 520, 12, 50, 4, '#D6DDE3'); }
    for (let i = 0; i < 4; i++) fillRR(ctx, 150 + i * 480, 40, 300, 26, 12, '#FFFDE8');
    floor(ctx, '#B9C2CB', '#9AA4AE');
    for (let i = -2; i < 14; i++) line(ctx, i * 160, GY - 40, i * 160 - 200, H, 'rgba(255,255,255,.25)', 3);
  },
  cafe(ctx, t) {
    ctx.fillStyle = grad(ctx, 0, GY, '#FBE3C4', '#F2CFA0'); ctx.fillRect(-400, -200, W + 800, GY + 200);
    fillRR(ctx, 640, 90, 640, 200, 12, '#2C3A2E'); text(ctx, "TODAY: MYSTERY STEW", 960, 160, { size: 44, font: 'Patrick', color: '#F2E8C8' }); text(ctx, 'TACO TUESDAY ★', 960, 225, { size: 36, font: 'Patrick', color: '#F2C14E' });
    for (const x of [100, 1520]) { fillRR(ctx, x, 120, 300, 300, 10, '#BFE3F2'); ctx.strokeStyle = '#E2B07A'; ctx.lineWidth = 12; rr(ctx, x, 120, 300, 300, 10); ctx.stroke(); }
    floor(ctx, '#E7D7BF', '#CDBB9E');
    for (let i = 0; i < 14; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) { ctx.fillStyle = 'rgba(0,0,0,.05)'; ctx.fillRect(i * 150 - 100, GY - 40 + j * 60, 150, 60); }
  },
  bed(ctx, t) {
    ctx.fillStyle = grad(ctx, 0, GY, '#2B3566', '#1E2550'); ctx.fillRect(-400, -200, W + 800, GY + 200);
    fillRR(ctx, 1260, 140, 420, 360, 10, '#0E1433'); circ(ctx, 1560, 240, 50, '#FFF6D6'); for (let i = 0; i < 12; i++) circ(ctx, 1290 + hash(i) * 360, 170 + hash(i + 9) * 300, 2.5, '#fff'); ctx.strokeStyle = '#46508A'; ctx.lineWidth = 16; rr(ctx, 1260, 140, 420, 360, 10); ctx.stroke(); line(ctx, 1470, 140, 1470, 500, '#46508A', 10);
    fillRR(ctx, 120, 330, 300, 200, 8, '#3A447A'); ell(ctx, 200, 420, 40, 50, '#F28C38'); ell(ctx, 330, 430, 50, 40, '#7FCFC0');
    // bed
    fillRR(ctx, 420, GY - 230, 820, 60, 20, '#5C4A8A'); fillRR(ctx, 400, GY - 190, 860, 150, 24, '#7A68B0'); fillRR(ctx, 440, GY - 250, 180, 80, 30, '#E9E4F5');
    floor(ctx, '#3A3260', '#2A2448');
  },
  bed2(ctx, t) {
    ctx.fillStyle = grad(ctx, 0, GY, '#5A3A6E', '#40284F'); ctx.fillRect(-400, -200, W + 800, GY + 200);
    for (let i = 0; i < 6; i++) { const x = 160 + i * 270, y = 150 + (i % 2) * 60; ctx.save(); ctx.translate(x, y); ctx.rotate((hash(i) - .5) * .2); fillRR(ctx, 0, 0, 200, 160, 4, '#FFF8EC'); ell(ctx, 100, 85, 50, 40, '#F28C38'); ctx.fillStyle = '#F28C38'; ctx.beginPath(); ctx.moveTo(60, 60); ctx.lineTo(70, 20); ctx.lineTo(90, 55); ctx.moveTo(140, 60); ctx.lineTo(130, 20); ctx.lineTo(110, 55); ctx.fill(); ctx.restore(); }
    fillRR(ctx, 420, GY - 230, 1080, 60, 20, '#3A6E8A'); fillRR(ctx, 400, GY - 190, 1120, 150, 24, '#4F8FB0');
    floor(ctx, '#4A3456', '#33223E');
  },
  home(ctx, t) {
    ctx.fillStyle = grad(ctx, 0, GY, '#F3DDB8', '#E6C79A'); ctx.fillRect(-400, -200, W + 800, GY + 200);
    fillRR(ctx, 1500, 200, 260, GY - 200, 16, '#E9EEF0'); line(ctx, 1500, 480, 1760, 480, '#C3CBD3', 6); fillRR(ctx, 1720, 300, 14, 120, 6, '#9AA4AE');
    line(ctx, 960, 0, 960, 120, '#5A4632', 6); ctx.fillStyle = '#E2B33C'; ctx.beginPath(); ctx.moveTo(880, 190); ctx.lineTo(1040, 190); ctx.lineTo(1000, 120); ctx.lineTo(920, 120); ctx.fill(); ctx.fillStyle = 'rgba(255,220,140,.25)'; ctx.beginPath(); ctx.moveTo(880, 190); ctx.lineTo(1040, 190); ctx.lineTo(1400, GY); ctx.lineTo(520, GY); ctx.fill();
    fillRR(ctx, 140, 180, 300, 220, 8, '#9FD3E8'); ctx.strokeStyle = '#B88A5A'; ctx.lineWidth = 12; rr(ctx, 140, 180, 300, 220, 8); ctx.stroke();
    floor(ctx, '#B98A5A', '#9A6E44');
  },
  bus(ctx, t) {
    ctx.fillStyle = grad(ctx, 0, GY, '#8A97AA', '#6E7A8C'); ctx.fillRect(-400, -200, W + 800, GY + 200);
    for (let i = 0; i < 6; i++) fillRR(ctx, i * 360 - 100, 220 + hash(i) * 80, 260, 500, 6, '#5F6B7D');
    ctx.fillStyle = 'rgba(200,230,255,.25)'; ctx.fillRect(500, 260, 920, 520); line(ctx, 500, 260, 1420, 260, '#3D4756', 16); line(ctx, 510, 260, 510, GY, '#3D4756', 14); line(ctx, 1410, 260, 1410, GY, '#3D4756', 14);
    fillRR(ctx, 1330, 120, 120, 80, 10, '#2F6FD6'); text(ctx, 'BUS', 1390, 160, { size: 34, font: 'Bungee' }); line(ctx, 1390, 200, 1390, 260, '#3D4756', 8);
    fillRR(ctx, 600, 740, 720, 30, 8, '#46505E');
    floor(ctx, '#4E5664', '#3A414C');
  },
  busin(ctx, t) {
    ctx.fillStyle = grad(ctx, 0, GY, '#C9D2DC', '#AEB9C6'); ctx.fillRect(-400, -200, W + 800, GY + 200);
    for (let i = 0; i < 5; i++) { fillRR(ctx, i * 420 - 60, 150, 340, 260, 20, '#5E6E84'); ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fillRect(i * 420 - 40, 170, 300, 60); }
    for (let i = 0; i < 4; i++) { fillRR(ctx, 80 + i * 470, 560, 260, 300, 26, '#3D5A8C'); fillRR(ctx, 60 + i * 470, 790, 300, 80, 20, '#2F4A78'); }
    line(ctx, -100, 110, W + 100, 110, '#E2B33C', 12);
    floor(ctx, '#5A6372', '#454C58');
  },
  yard(ctx, t) {
    ctx.fillStyle = grad(ctx, 0, GY, '#9FD8F2', '#D6F0FA'); ctx.fillRect(-400, -200, W + 800, GY + 200);
    for (let i = 0; i < 4; i++) { ell(ctx, 200 + i * 300, 120 + (i % 2) * 30, 110, 40, 'rgba(255,255,255,.8)'); }
    fillRR(ctx, -100, 360, W + 200, 300, 0, '#E8B98A'); for (let i = 0; i < 14; i++) fillRR(ctx, i * 150, 420, 70, 90, 6, '#BFE3F2');
    for (const tx of [120, 1780]) { fillRR(ctx, tx - 22, 500, 44, GY - 500, 10, '#8A5A34'); circ(ctx, tx, 460, 130, '#5DB86A'); circ(ctx, tx - 80, 520, 90, '#4FA65C'); circ(ctx, tx + 80, 520, 90, '#4FA65C'); }
    floor(ctx, '#7CC46E', '#5FA554');
  },
  lawn(ctx, t, st) {
    ctx.fillStyle = grad(ctx, 0, GY, '#141C3E', '#26305C'); ctx.fillRect(-400, -200, W + 800, GY + 200);
    for (let i = 0; i < 30; i++) circ(ctx, hash(i) * W, hash(i + 3) * 300, 2, 'rgba(255,255,255,.6)');
    // house
    fillRR(ctx, 560, 180, 900, GY - 180, 0, '#3E4A78'); ctx.fillStyle = '#2A3358'; ctx.beginPath(); ctx.moveTo(520, 190); ctx.lineTo(1010, -40); ctx.lineTo(1500, 190); ctx.fill();
    // window
    const wx = 1060, wy = 260, ww = 300, wh = 230;
    const lit = st.window !== 'closed' || clamp((st.p || 0) * 2) < 1;
    fillRR(ctx, wx, wy, ww, wh, 8, lit ? '#FFD98A' : '#22294A');
    if (st.window === 'maya' || st.window === 'closed') {
      ctx.save(); rr(ctx, wx, wy, ww, wh, 8); ctx.clip();
      drawChar(ctx, 'maya', wx + ww / 2, wy + wh + 190, st.mayaExpr || 'w', st.mayaTalk > .05 ? 'phoneear' : 'phoneear', st.t, { sc: .7, talk: st.mayaTalk || 0, gaze: { x: -.4, y: .6 } });
      if (st.window === 'closed') { const k = ease.inout((st.p || 0) * 1.6); fillRR(ctx, wx - ww / 2 + k * ww / 2, wy, ww / 2, wh, 0, '#B8607A'); fillRR(ctx, wx + ww - k * ww / 2, wy, ww / 2, wh, 0, '#B8607A'); }
      ctx.restore();
    }
    ctx.strokeStyle = '#E9E4F5'; ctx.lineWidth = 14; rr(ctx, wx, wy, ww, wh, 8); ctx.stroke(); if (!st.window) line(ctx, wx + ww / 2, wy, wx + ww / 2, wy + wh, '#E9E4F5', 8);
    fillRR(ctx, 640, 560, 220, GY - 560, 6, '#2A2240'); circ(ctx, 900, 560, 18, '#FFE9A8'); ctx.fillStyle = 'rgba(255,230,150,.18)'; ctx.beginPath(); ctx.arc(900, 560, 160, 0, 7); ctx.fill();
    fillRR(ctx, 640, 300, 260, 190, 8, '#22294A');
    floor(ctx, '#244A3A', '#183428');
  },
  street(ctx, t, st) {
    ctx.fillStyle = grad(ctx, 0, GY, '#101634', '#222B55'); ctx.fillRect(-400, -200, W + 800, GY + 200);
    const off = (t * 900) % 600;
    for (let i = -1; i < 6; i++) { const x = i * 600 - off; fillRR(ctx, x, 260, 380, GY - 260, 0, i % 2 ? '#2C3566' : '#343E72'); for (let j = 0; j < 3; j++) fillRR(ctx, x + 40 + j * 110, 330, 70, 90, 4, hash(i * 3 + j) > .5 ? '#FFD98A' : '#1A2044'); }
    for (let i = -1; i < 5; i++) { const x = i * 500 - (t * 1400) % 500; line(ctx, x, GY, x, 300, '#4A5070', 12); circ(ctx, x, 300, 22, '#FFE9A8'); ctx.fillStyle = 'rgba(255,230,150,.15)'; ctx.beginPath(); ctx.moveTo(x - 20, 310); ctx.lineTo(x + 20, 310); ctx.lineTo(x + 140, GY); ctx.lineTo(x - 140, GY); ctx.fill(); }
    floor(ctx, '#2A2F44', '#1C2030');
    for (let i = -1; i < 10; i++) { const x = i * 260 - (t * 1400) % 260; fillRR(ctx, x, GY + 60, 140, 14, 6, '#E2B33C'); }
  },
  kiosk(ctx, t) {
    ctx.fillStyle = grad(ctx, 0, GY, '#F2F0F7', '#DCD8E8'); ctx.fillRect(-400, -200, W + 800, GY + 200);
    for (let i = 0; i < 5; i++) fillRR(ctx, i * 420 - 80, 100, 340, 340, 12, ['#F7C6D0', '#C6E3F7', '#FFF0B8', '#D8F2D0', '#E8D6F7'][i]);
    fillRR(ctx, 1420, 220, 380, 90, 12, '#E2B33C'); text(ctx, 'PRETZELS', 1610, 265, { size: 46, font: 'Bungee', color: '#7A3A10' });
    floor(ctx, '#CFC9DA', '#B7B0C6');
    // counter (drawn after chars via fg)
  },
  hosp(ctx, t, st) {
    ctx.fillStyle = grad(ctx, 0, GY, '#E3F1EE', '#CFE5E0'); ctx.fillRect(-400, -200, W + 800, GY + 200);
    fillRR(ctx, 1380, 160, 380, 300, 10, '#1E2A50'); circ(ctx, 1600, 260, 34, '#FFF6D6');
    fillRR(ctx, 120, 200, 200, 150, 12, '#222'); ctx.strokeStyle = '#6BD36B'; ctx.lineWidth = 4; ctx.beginPath(); for (let i = 0; i < 180; i++) { const x = 130 + i, ph = (i + t * 120) % 60; ctx.lineTo(x, 280 - (ph > 40 && ph < 46 ? 40 : 0)); } ctx.stroke();
    floor(ctx, '#BFD6D0', '#A6C2BB');
  },
  lot(ctx, t) {
    ctx.fillStyle = grad(ctx, 0, GY, '#A9C4DE', '#D6E4F0'); ctx.fillRect(-400, -200, W + 800, GY + 200);
    fillRR(ctx, 200, 180, 1500, 440, 0, '#C9B89A'); for (let i = 0; i < 6; i++) { fillRR(ctx, 260 + i * 240, 260, 70, 360, 0, '#E9E2D0'); } ctx.fillStyle = '#9A876A'; ctx.beginPath(); ctx.moveTo(150, 190); ctx.lineTo(950, 60); ctx.lineTo(1750, 190); ctx.fill(); text(ctx, 'PUBLIC LIBRARY', 950, 150, { size: 44, font: 'Bungee', color: '#4A3A2A' });
    floor(ctx, '#6E747E', '#5A6068'); for (let i = 0; i < 8; i++) fillRR(ctx, i * 300, GY + 30, 10, 120, 3, '#E9E9E9');
  },
  assembly(ctx, t) {
    ctx.fillStyle = grad(ctx, 0, GY, '#3E2F5C', '#5A3F6E'); ctx.fillRect(-400, -200, W + 800, GY + 200);
    ctx.fillStyle = '#A8324A'; for (let i = 0; i < 12; i++) { ctx.fillRect(i * 180 - 100, 0, 90, GY); } ctx.fillStyle = 'rgba(0,0,0,.15)'; for (let i = 0; i < 12; i++) ctx.fillRect(i * 180 - 10, 0, 90, GY);
    ctx.fillStyle = 'rgba(255,240,200,.2)'; ctx.beginPath(); ctx.moveTo(860, 0); ctx.lineTo(1060, 0); ctx.lineTo(1260, GY); ctx.lineTo(660, GY); ctx.fill();
    fillRR(ctx, -100, GY - 60, W + 200, 400, 0, '#8A5A34'); line(ctx, -100, GY - 60, W + 100, GY - 60, '#C98A54', 10);
    fillRR(ctx, 1240, GY - 280, 160, 220, 10, '#5A3A20'); text(ctx, 'NHS', 1320, GY - 180, { size: 30, font: 'Bungee', color: '#E2B33C' });
  },
  school(ctx, t, st) {
    ctx.fillStyle = grad(ctx, 0, H, '#0B1030', '#1C2452'); ctx.fillRect(-400, -200, W + 800, H + 400);
    for (let i = 0; i < 60; i++) circ(ctx, hash(i) * W, hash(i + 3) * 400, 2, 'rgba(255,255,255,.5)');
    fillRR(ctx, 260, 420, 1400, 520, 0, '#2A2F52'); ctx.fillStyle = '#20254A'; ctx.beginPath(); ctx.moveTo(220, 430); ctx.lineTo(960, 280); ctx.lineTo(1700, 430); ctx.fill();
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) fillRR(ctx, 320 + i * 150, 480 + j * 140, 90, 90, 4, '#141836');
    // lanterns: floating screens
    for (let i = 0; i < 70; i++) {
      const x = hash(i) * W, y = 120 + hash(i + 7) * 760 + Math.sin(t + i) * 10, s = .5 + hash(i + 11) * .8;
      ctx.save(); ctx.globalAlpha = .55 + .45 * Math.sin(t * 2 + i); ctx.shadowColor = CYAN; ctx.shadowBlur = 20; fillRR(ctx, x, y, 26 * s, 46 * s, 5 * s, i % 5 ? '#9BEFFF' : '#FFD98A'); ctx.restore();
    }
    floor(ctx, '#151935', '#0E1128');
  },
  black(ctx, t) { const g = ctx.createRadialGradient(W / 2, H / 2, 50, W / 2, H / 2, 1000); g.addColorStop(0, '#1C2134'); g.addColorStop(1, '#07080D'); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800); },
};
BG.choice = BG.black; BG.title = BG.black; BG.end = BG.black;

// ---------------- PHONE SCREENS ----------------
// draws a phone in local coords: center 0,0, height 720 (width 360)
function phoneFrame(ctx, glow = 1, dark = false) {
  ctx.save(); ctx.shadowColor = CYAN; ctx.shadowBlur = 50 * glow; fillRR(ctx, -190, -370, 380, 740, 52, '#0F121A'); ctx.restore();
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(63,224,255,.9)'; rr(ctx, -190, -370, 380, 740, 52); ctx.stroke();
  fillRR(ctx, -172, -352, 344, 704, 40, dark ? '#05060A' : '#F7F8FB');
  ctx.beginPath(); ctx.roundRect(-172, -352, 344, 704, 40); ctx.clip();
}
function statusBar(ctx, batt = 62, color = '#111') {
  text(ctx, '1:47', -130, -326, { size: 20, font: 'Inter700', color, align: 'left' });
  ctx.strokeStyle = color; ctx.lineWidth = 2.5; rr(ctx, 100, -336, 44, 20, 5); ctx.stroke(); fillRR(ctx, 103, -333, 38 * batt / 100, 14, 3, batt < 15 ? '#E5484D' : color);
  text(ctx, batt + '%', 92, -326, { size: 17, font: 'Inter700', color: batt < 15 ? '#E5484D' : color, align: 'right' });
}
function fox(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#F28C38'; ctx.beginPath(); ctx.moveTo(-70, -40); ctx.lineTo(-50, -110); ctx.lineTo(-10, -55); ctx.lineTo(10, -55); ctx.lineTo(50, -110); ctx.lineTo(70, -40); ctx.quadraticCurveTo(80, 30, 0, 70); ctx.quadraticCurveTo(-80, 30, -70, -40); ctx.fill();
  ctx.fillStyle = '#FFF4E6'; ctx.beginPath(); ctx.moveTo(-50, 10); ctx.quadraticCurveTo(-20, 0, 0, 70); ctx.quadraticCurveTo(20, 0, 50, 10); ctx.quadraticCurveTo(30, 60, 0, 70); ctx.quadraticCurveTo(-30, 60, -50, 10); ctx.fill();
  circ(ctx, -26, -14, 8, '#1C1C1C'); circ(ctx, 26, -14, 8, '#1C1C1C'); circ(ctx, 0, 52, 9, '#1C1C1C');
  ctx.restore();
}
function bubble(ctx, s, y, mine, size = 22) {
  const lines = wrap(ctx, s, 230, size, 'Inter700'); const h = lines.length * (size + 8) + 24;
  const w = Math.min(260, Math.max(...lines.map(l => { ctx.font = `${size}px Inter700`; return ctx.measureText(l).width; })) + 32);
  const x = mine ? 160 - w : -160;
  fillRR(ctx, x, y, w, h, 20, mine ? '#2F8CFF' : '#E4E7EE');
  lines.forEach((l, i) => text(ctx, l, x + 16, y + 22 + i * (size + 8), { size, font: 'Inter700', color: mine ? '#fff' : '#111', align: 'left' }));
  return h + 12;
}
function screenContent(ctx, s, p, t) {
  const k = s.k;
  if (k === 'boot') { phoneFrame(ctx, p, true); ctx.globalAlpha = clamp(p * 1.5); ctx.fillStyle = '#9BEFFF'; for (let i = 0; i < 40; i++) ctx.fillRect(-172, -352 + ((i * 37 + t * 600) % 704), 344, 3); ctx.globalAlpha = 1; return; }
  if (k === 'dark') { phoneFrame(ctx, 1 - p, true); ctx.fillStyle = `rgba(247,248,251,${clamp(1 - p * 3)})`; ctx.fillRect(-200, -400, 400, 800); return; }
  if (k === 'lock' || k === 'notif') {
    phoneFrame(ctx);
    ctx.fillStyle = grad(ctx, -352, 352, k === 'notif' ? '#1A1F35' : '#FFB46B', k === 'notif' ? '#0A0C14' : '#E8638C'); ctx.fillRect(-180, -360, 360, 720);
    if (s.fox !== false && k === 'lock') fox(ctx, 0, 90, 1.1);
    statusBar(ctx, s.batt || 62, '#fff');
    text(ctx, k === 'notif' ? '3:33' : '1:47', 0, -220, { size: 96, font: 'Inter800', color: '#fff' });
    if (s.hl === 'batt') { ctx.strokeStyle = '#FFE14D'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(110, -326, 46 + Math.sin(t * 8) * 4, 0, 7); ctx.stroke(); }
    if (k === 'notif') { const a = ease.back(p * 3); ctx.save(); ctx.translate(0, -60); ctx.scale(a, a); fillRR(ctx, -150, -60, 300, 120, 24, 'rgba(255,255,255,.92)'); text(ctx, s.title, -120, -26, { size: 18, color: '#666', align: 'left' }); text(ctx, s.body, -120, 18, { size: 46, color: '#111', align: 'left' }); ctx.restore(); }
    return;
  }
  phoneFrame(ctx); statusBar(ctx, s.batt || 62);
  if (k === 'chat' || k === 'dm') {
    fillRR(ctx, -172, -310, 344, 70, 0, '#F0F2F6'); circ(ctx, -120, -275, 22, k === 'dm' ? '#F28C38' : '#8E6CCF'); text(ctx, k === 'dm' ? '@foxlight' : (s.to || 'Jess'), -86, -275, { size: 26, color: '#111', align: 'left' });
    let y = -220; const msgs = (s.msgs || []).slice();
    for (const m of msgs) { const mine = k === 'dm' ? m[0] === '>' : m[0] !== '<'; y += bubble(ctx, m.replace(/^[<>]/, ''), y, mine); }
    if (s.stamp) { text(ctx, s.stamp, 0, y + 6, { size: 18, color: '#888' }); y += 30; }
    if (s.type) { const n = Math.floor(s.type.length * clamp(p * 1.15)); if (n >= s.type.length) bubble(ctx, s.type, y, true); else { fillRR(ctx, -160, 250, 320, 60, 30, '#EEF0F4'); text(ctx, s.type.slice(0, n) + (t % .6 < .3 ? '|' : ''), -140, 280, { size: 20, font: 'Inter700', color: '#111', align: 'left', maxW: 290 }); } }
    if (s.draft) {
      const shown = p > .35 && p < .75 ? s.draft : '';
      for (let i = 0; i < 3; i++) circ(ctx, -130 + i * 22, y + 24, 7 + 3 * Math.sin(t * 8 + i), '#B0B6C2');
      fillRR(ctx, -160, 250, 320, 60, 30, '#EEF0F4'); text(ctx, shown + (t % .6 < .3 ? '|' : ''), -140, 280, { size: 28, font: 'Inter800', color: '#111', align: 'left' });
    }
    return;
  }
  if (k === 'search') {
    text(ctx, 'Search', 0, -270, { size: 30, color: '#4285F4' });
    fillRR(ctx, -150, -230, 300, 56, 28, '#F0F2F6'); ctx.strokeStyle = '#DDE1E8'; ctx.lineWidth = 2; rr(ctx, -150, -230, 300, 56, 28); ctx.stroke();
    const q = s.q || ''; const n = Math.floor(q.length * clamp(p * 1.6));
    const ql = wrap(ctx, q.slice(0, n), 250, 20, 'Inter700'); ql.slice(-1).forEach(l => text(ctx, l + (t % .6 < .3 ? '|' : ''), -128, -202, { size: 20, font: 'Inter700', color: '#111', align: 'left', maxW: 260 }));
    let y = -140;
    for (const h of (s.hist || [])) { text(ctx, '• ' + h, -150, y, { size: 17, font: 'Inter700', color: '#777', align: 'left', maxW: 300 }); y += 36; }
    if (p > .5) for (let i = 0; i < 5; i++) { fillRR(ctx, -150, y + 10 + i * 90, 220, 14, 6, '#1A0DAB'); fillRR(ctx, -150, y + 36 + i * 90, 290, 10, 5, '#DDD'); fillRR(ctx, -150, y + 54 + i * 90, 240, 10, 5, '#DDD'); }
    if (s.saved && p > .6) { text(ctx, '♥ SAVED ALL 24 SONGS', 0, 300, { size: 22, color: '#1DB954' }); }
    if (s.batt) { fillRR(ctx, -100, 260, 200, 60, 16, '#FFE5E5'); text(ctx, 'BATTERY 2%', 0, 290, { size: 30, color: '#E5484D' }); }
    return;
  }
  if (k === 'notes') {
    fillRR(ctx, -172, -310, 344, 70, 0, '#FFE58A'); text(ctx, 'Notes', 0, -275, { size: 26, color: '#7A5A00' });
    const tl = wrap(ctx, s.title, 300, 30, 'Inter800'); tl.forEach((l, i) => text(ctx, l, -150, -200 + i * 38, { size: 30, color: '#111', align: 'left' }));
    (s.items || []).forEach((it, i) => {
      const a = clamp(p * (s.items.length + 1) - i); if (a <= 0) return;
      const y = -110 + i * 70; ctx.globalAlpha = a;
      if (s.hl === i) fillRR(ctx, -160, y - 28, 320, 56, 10, 'rgba(229,72,77,.18)');
      const lines = wrap(ctx, it, 300, 24, 'Patrick'); lines.forEach((l, j) => text(ctx, l, -148, y + j * 28, { size: 30, font: 'Patrick', color: s.hl === i ? '#D8303A' : '#222', align: 'left' }));
      ctx.globalAlpha = 1;
    });
    return;
  }
  if (k === 'music') {
    ctx.fillStyle = grad(ctx, -352, 352, '#1E2A3A', '#0E1218'); ctx.fillRect(-180, -360, 360, 720); statusBar(ctx, 62, '#fff');
    fillRR(ctx, -110, -290, 220, 220, 12, '#F2B84B'); ell(ctx, 0, -180, 44, 66, '#FFF1C8'); line(ctx, 0, -250, 0, -114, '#C98A2A', 5);
    text(ctx, s.artist, 0, -40, { size: 26, color: '#fff', maxW: 320 }); text(ctx, s.listeners || '4,012 monthly listeners', 0, -6, { size: 17, font: 'Inter400', color: '#9AA' });
    (s.songs || []).forEach((sg, i) => { const y = 50 + i * 62; fillRR(ctx, -150, y - 22, 44, 44, 6, '#2C3A4E'); text(ctx, sg, -94, y, { size: 21, font: 'Inter700', color: '#fff', align: 'left' }); text(ctx, s.own ? (i === 0 ? '▶ 1' : '') : '♥', 140, y, { size: 22, color: '#1DB954', align: 'right' }); });
    return;
  }
  if (k === 'profile') {
    circ(ctx, 0, -230, 56, '#FFE9D2'); fox(ctx, 0, -225, .45);
    text(ctx, s.name, 0, -150, { size: 28, color: '#111' }); text(ctx, `${s.followers} followers`, 0, -116, { size: 20, font: 'Inter700', color: '#666' });
    for (let i = 0; i < 9; i++) { const x = -165 + (i % 3) * 112, y = -80 + Math.floor(i / 3) * 112; fillRR(ctx, x, y, 106, 106, 4, ['#FFE9D2', '#E9F2FF', '#FFF6D6'][i % 3]); fox(ctx, x + 53, y + 58, .32 + (i % 2) * .05); }
    return;
  }
  if (k === 'chess') {
    text(ctx, s.opp ? 'vs ' + s.opp : 'Chess', 0, -270, { size: 24, color: '#111' });
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { ctx.fillStyle = (i + j) % 2 ? '#769656' : '#EEEED2'; ctx.fillRect(-160 + i * 40, -220 + j * 40, 40, 40); }
    for (let i = 0; i < 9; i++) circ(ctx, -140 + hash(i) * 280, -200 + hash(i + 4) * 280, 12, i % 2 ? '#111' : '#fff');
    fillRR(ctx, -150, 140, 300, 90, 14, '#E5484D'); text(ctx, 'CHECKMATE', 0, 172, { size: 30, color: '#fff' }); text(ctx, (s.opp || 'Bella_age8') + ' wins', 0, 208, { size: 18, font: 'Inter700', color: '#fff' });
    if (s.lost) text(ctx, `Losses this week: ${s.lost}`, 0, 280, { size: 22, color: '#E5484D' });
    return;
  }
  if (k === 'battery') { text(ctx, 'Battery', 0, -260, { size: 28, color: '#111' }); ctx.strokeStyle = '#111'; ctx.lineWidth = 10; rr(ctx, -110, -160, 220, 360, 30); ctx.stroke(); fillRR(ctx, -40, -190, 80, 30, 8, '#111'); fillRR(ctx, -94, 150 + Math.sin(t * 6) * 2, 188, 34, 10, '#E5484D'); text(ctx, (s.batt || 2) + '%', 0, 270, { size: 64, color: '#E5484D' }); return; }
  if (k === 'mail') {
    text(ctx, 'Inbox', -150, -270, { size: 32, color: '#111', align: 'left' });
    for (let i = 0; i < 8; i++) { const y = -210 + i * 74, a = clamp(p * 6 - i * .5); ctx.globalAlpha = a; circ(ctx, -130, y + 20, 22, ['#4285F4', '#E5484D', '#1DB954', '#F2B84B'][i % 4]); text(ctx, ['Acme Corp', 'Brightline', 'NorthStar', 'Pinewood Inc'][i % 4], -96, y + 6, { size: 20, color: '#111', align: 'left' }); text(ctx, 'Thank you for applying. Unfortunately…', -96, y + 34, { size: 15, font: 'Inter400', color: '#555', align: 'left', maxW: 250 }); ctx.globalAlpha = 1; }
    fillRR(ctx, -70, 300, 140, 40, 20, '#E5484D'); text(ctx, `${s.n || 14} unread`, 0, 320, { size: 18, color: '#fff' });
    return;
  }
  if (k === 'site' || k === 'submitted') {
    fillRR(ctx, -172, -310, 344, 90, 0, '#2B2540'); text(ctx, 'HALVERSON', 0, -280, { size: 26, font: 'Bungee', color: '#F2B84B' }); text(ctx, 'ART INSTITUTE', 0, -246, { size: 16, color: '#fff' });
    if (k === 'submitted') { circ(ctx, 0, -40, 90, '#1DB954'); line(ctx, -40, -40, -10, -10, '#fff', 16); line(ctx, -10, -10, 45, -70, '#fff', 16); text(ctx, 'APPLICATION', 0, 100, { size: 30, color: '#111' }); text(ctx, 'RECEIVED', 0, 140, { size: 30, color: '#111' }); text(ctx, 'Fri 11:58 PM', 0, 190, { size: 22, font: 'Inter700', color: '#666' }); return; }
    text(ctx, 'Summer Scholarship', 0, -190, { size: 24, color: '#111' }); text(ctx, 'Deadline: Fri 11:59 PM', 0, -158, { size: 18, font: 'Inter700', color: '#E5484D' });
    fillRR(ctx, -150, -130, 300, 22, 11, '#E4E7EE'); fillRR(ctx, -150, -130, 300 * (s.pct || 90) / 100, 22, 11, '#2F8CFF'); text(ctx, (s.pct || 90) + '%', 0, -96, { size: 18, color: '#2F8CFF' });
    for (let i = 0; i < 12; i++) { const x = -160 + (i % 4) * 80, y = -70 + Math.floor(i / 4) * 80; fillRR(ctx, x, y, 74, 74, 4, '#FFF1E2'); fox(ctx, x + 37, y + 42, .22); }
    const pressed = s.press && p > .6;
    const pulse = s.hl === 'submit' || s.press ? 1 + Math.sin(t * 8) * .04 : 1;
    ctx.save(); ctx.translate(0, 230); ctx.scale(pulse * (pressed ? .92 : 1), pulse * (pressed ? .92 : 1)); fillRR(ctx, -120, -36, 240, 72, 36, pressed ? '#1DB954' : '#2B2540'); text(ctx, pressed ? 'SENT ✓' : 'SUBMIT', 0, 0, { size: 30, color: '#fff' }); ctx.restore();
    if (s.press && p > .3 && p < .7) { circ(ctx, 30, 250, 26, 'rgba(0,0,0,.25)'); }
    return;
  }
  if (k === 'trash') {
    text(ctx, 'Trash', -150, -270, { size: 30, color: '#111', align: 'left' });
    const dy = s.drag ? lerp(-150, 0, ease.inout(p * 1.4)) : 0;
    fillRR(ctx, -150, -200 + dy + 150 * (s.drag ? 0 : 1), 300, 80, 14, '#F0F2F6'); text(ctx, 'Halverson_Application.pdf', -130, -160 + dy + 150 * (s.drag ? 0 : 1), { size: 18, color: '#111', align: 'left', maxW: 270 });
    if (s.hover) { fillRR(ctx, -40, 50, 200, 120, 14, '#fff'); ctx.strokeStyle = '#DDD'; ctx.lineWidth = 2; rr(ctx, -40, 50, 200, 120, 14); ctx.stroke(); text(ctx, 'Restore', -20, 85, { size: 20, font: 'Inter700', color: '#111', align: 'left' }); fillRR(ctx, -34, 112, 188, 48, 10, 'rgba(229,72,77,.15)'); text(ctx, 'Delete forever', -20, 136, { size: 20, color: '#E5484D', align: 'left' }); const cx = 120 + Math.sin(t * 2) * 8; ctx.fillStyle = '#111'; ctx.beginPath(); ctx.moveTo(cx, 130); ctx.lineTo(cx, 166); ctx.lineTo(cx + 10, 156); ctx.lineTo(cx + 22, 170); ctx.lineTo(cx + 26, 166); ctx.lineTo(cx + 16, 152); ctx.lineTo(cx + 28, 150); ctx.closePath(); ctx.fill(); }
    return;
  }
  if (k === 'newacct') {
    text(ctx, 'Create account', 0, -260, { size: 28, color: '#111' }); circ(ctx, 0, -150, 60, '#DDE1E8'); circ(ctx, 0, -170, 22, '#B0B6C2'); ell(ctx, 0, -115, 40, 22, '#B0B6C2');
    fillRR(ctx, -150, -50, 300, 56, 12, '#F0F2F6'); const n = Math.floor(s.name.length * clamp(p * 1.5)); text(ctx, '@' + s.name.slice(0, n) + (t % .6 < .3 ? '|' : ''), -130, -22, { size: 22, font: 'Inter700', color: '#111', align: 'left' });
    text(ctx, '0 posts · 0 followers', 0, 50, { size: 20, font: 'Inter700', color: '#888' }); text(ctx, 'created today', 0, 84, { size: 18, font: 'Inter400', color: '#888' });
    return;
  }
  if (k === 'quiz') {
    text(ctx, 'POP_QUIZ_ch12.pdf', 0, -270, { size: 22, color: '#111' });
    for (let i = 0; i < 5; i++) { const y = -210 + i * 100; text(ctx, `${i + 1}. ________________`, -150, y, { size: 20, font: 'Inter700', color: '#333', align: 'left' }); text(ctx, ['1776', 'Jefferson', 'Boston', 'Treaty of Paris', 'Yorktown'][i], -130, y + 36, { size: 22, font: 'Patrick', color: '#2F8CFF', align: 'left' }); }
    return;
  }
}
function drawPhone(ctx, s, cx, cy, scale, p, t) {
  const a = ease.back(clamp(p * 4)); ctx.save(); ctx.translate(cx, cy); ctx.scale(scale * a, scale * a);
  screenContent(ctx, s, p, t); ctx.restore();
  ctx.save(); ctx.translate(cx, cy); ctx.scale(scale * a, scale * a); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(63,224,255,.9)'; rr(ctx, -190, -370, 380, 740, 52); ctx.stroke(); ctx.restore();
}

function cracked(ctx, glow, p, t) {
  ctx.save(); ctx.translate(W / 2, H / 2 + 10);
  fillRR(ctx, -200, -390, 400, 780, 56, '#0F121A'); fillRR(ctx, -180, -370, 360, 740, 42, '#161B28');
  ctx.strokeStyle = 'rgba(220,240,255,.7)'; ctx.lineWidth = 2.5;
  for (let i = 0; i < 31; i++) { const a = i / 31 * Math.PI * 2 + hash(i) * .2, L = 120 + hash(i + 2) * 260; ctx.beginPath(); ctx.moveTo(0, -40); let x = 0, y = -40; for (let j = 0; j < 4; j++) { x += Math.cos(a + (hash(i * 4 + j) - .5) * .6) * L / 4; y += Math.sin(a + (hash(i * 4 + j) - .5) * .6) * L / 4; ctx.lineTo(clamp(x, -175, 175), clamp(y, -365, 365)); } ctx.stroke(); }
  for (let r = 1; r < 4; r++) { ctx.beginPath(); ctx.arc(0, -40, r * 40, 0, 7); ctx.stroke(); }
  let g = glow; if (glow < 0) g = Math.max(0, 1 - p * 2);
  const R = [14, 22, 60, 120, 240][Math.min(4, Math.max(0, Math.round(Math.abs(g))))] * (glow < 0 ? g : 1) + Math.sin(t * 5) * 3;
  if (R > 1) { ctx.save(); ctx.shadowColor = CYAN; ctx.shadowBlur = 60; circ(ctx, 0, -40, R, 'rgba(160,245,255,.95)'); ctx.restore(); ctx.globalAlpha = .35; circ(ctx, 0, -40, R * 2.2, CYAN); ctx.globalAlpha = 1; }
  ctx.restore();
}
function yourPhone(ctx, bat, p, t) {
  ctx.save(); ctx.translate(W / 2, H / 2 + 10);
  fillRR(ctx, -200, -390, 400, 780, 56, '#0F121A'); fillRR(ctx, -180, -370, 360, 740, 42, '#0D1220');
  ctx.strokeStyle = 'rgba(220,240,255,.35)'; ctx.lineWidth = 2; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(Math.cos(i) * 170, -40 + Math.sin(i) * 300); ctx.stroke(); }
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 12; rr(ctx, -110, -170, 220, 360, 30); ctx.stroke(); fillRR(ctx, -40, -200, 80, 30, 8, '#fff');
  const h = 330 * bat / 100; fillRR(ctx, -94, 175 - h, 188, h, 16, bat < 15 ? '#E5484D' : bat < 40 ? '#F2B84B' : '#6BD36B');
  text(ctx, bat + '%', 0, 270, { size: 80, color: bat < 15 ? '#E5484D' : '#fff' });
  ctx.restore();
}

module.exports = { BG, drawPhone, cracked, yourPhone, fox, grad };
