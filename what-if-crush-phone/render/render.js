// Frame compositor + parallel encoder.  node render.js still t1 t2 ...  |  node render.js video [workers]
const { createCanvas } = require('@napi-rs/canvas');
const fs = require('fs'); const { spawn, execFileSync } = require('child_process');
const D = require('./draw.js'); const SC = require('./scene.js');
const { W, H, GY, CYAN, clamp, lerp, ease, hash, fillRR, circ, ell, line, text, wrap, drawChar } = D;
const beats = require('./beats.js');
const TL = JSON.parse(fs.readFileSync(__dirname + '/out/timeline.json'));
const FPS = TL.fps, TOTAL = TL.total, SEG = TL.segs;

function beatAt(t) { let i = 0; while (i + 1 < SEG.length && SEG[i + 1].start <= t) i++; return i; }
function parseCast(arr) { return (arr || []).map(s => { const [id, x, expr, pose] = s.split(':'); return { id, x: +x * W, expr: expr || 'n', pose: pose || 'stand' }; }); }
const SPK = { maya: '#FFC857', you: '#FF8A7A', theo: '#7BE0A8', dad: '#9CC3FF', repair: '#D7B8FF' };

function charFeetY(c) { if (c.pose === 'bedsit' || c.pose === 'bedphone') return GY - 80; if (/car/.test(c.pose)) return GY - 70; return GY; }
function headPos(c) {
  const sitting = /^sit|bedsit|bedphone|car/.test(c.pose); const hip = sitting ? -100 : c.pose === 'kneel' ? -90 : -140;
  return { x: c.x, y: charFeetY(c) + hip - 190 - 92 };
}

function frame(ctx, t) {
  const i = beatAt(t); const s = SEG[i]; const b = beats[i];
  const end = i + 1 < SEG.length ? SEG[i + 1].start : TOTAL; const lt = t - s.start; const p = clamp(lt / (end - s.start));
  const pv = clamp((t - s.vstart) / Math.max(.1, s.vdur));
  const envI = Math.floor((t - s.vstart) * FPS); const amp = envI >= 0 && envI < s.env.length ? clamp(s.env[envI] * 1.6) : 0;
  const cast = parseCast(b.cast);
  let dayShown = null; for (let k = 0; k <= i; k++) if (beats[k].day != null) dayShown = Math.max(dayShown || 0, beats[k].day); if (b.day == null) dayShown = null;
  const spk = b.who !== 'nar' ? b.who : null;
  // ---- camera ----
  let cx = W / 2, cy = H / 2, z = 1; const cam = b.cam || 'wide'; const [cm, cid] = cam.split(':');
  const focusChar = cid ? cast.find(c => c.id === cid) : null;
  const scr = b.scr; let phonePos = null;
  if (scr && cast.find(c => c.id === scr.on)) {
    const c = cast.find(c => c.id === scr.on); const hp = headPos(c); const side = c.x < W * .62 ? 1 : -1;
    phonePos = { x: hp.x + side * 310, y: hp.y - 20, sc: .62 };
  } else if (scr && scr.on === 'window') phonePos = { x: 1490, y: 390, sc: .42 };
  if (focusChar) {
    const hp = headPos(focusChar);
    if (cm === 'med') { cx = hp.x; cy = hp.y + 150; z = 1.7; }
    else if (cm === 'close') { cx = hp.x; cy = hp.y + 30; z = 2.6; }
    else if (cm === 'push') { cx = hp.x; cy = hp.y + 40; z = lerp(1.5, 2.7, ease.inout(p)); }
  }
  if (focusChar && phonePos && scr.on === focusChar.id && (cm === 'med' || cm === 'close' || cm === 'push')) { cx = (cx + phonePos.x) / 2; z = Math.min(z, 1.45); cy = Math.min(cy, phonePos.y + 60); }
  if (cm === 'screen' && phonePos) { cx = phonePos.x; cy = phonePos.y; z = 860 / (740 * phonePos.sc); }
  if (cm === 'crowd') { cx = W / 2; cy = 820; z = 1.5; }
  if (cm === 'slowpan') { z = 1.2; cx = lerp(W * .42, W * .58, p); }
  if (cm === 'pullback') { const c = cast.find(c => c.id === 'you'); const hp = c ? headPos(c) : { x: W / 2, y: H / 2 }; cx = lerp(hp.x, W / 2, ease.inout(p)); cy = lerp(hp.y + 30, H / 2, ease.inout(p)); z = lerp(2.5, 1, ease.inout(p)); }
  if (cm === 'shirt') { const c = cast[0]; cx = c.x; cy = GY - 250; z = 2.7; }
  if (cm === 'feet') { const c = cast[0]; cx = c.x; cy = GY - 60; z = 2.6; }
  if (cm === 'window') { cx = 1210; cy = 380; z = 2.3; }
  if (cm === 'board') { cx = 960; cy = 380; z = 1.6; }
  if (cm === 'screen' && !phonePos) { z = 1; }
  z *= 1 + .045 * p; z *= 1 + .025 * (1 - ease.out(lt / .3));
  if (b.fx === 'zoomhit') z *= 1 + .18 * (1 - ease.out(lt / .35));
  let shx = 0, shy = 0; if (b.sfx === 'boom' && lt < .45) { const k = (1 - lt / .45) * 14; shx = (hash(t * 99) - .5) * k; shy = (hash(t * 77) - .5) * k; }
  cx = clamp(cx, W / 2 / z - 380, W + 380 - W / 2 / z); cy = clamp(cy, H / 2 / z - 180, H + 250 - H / 2 / z);
  const toScreen = (x, y) => [(x - cx) * z + W / 2 + shx, (y - cy) * z + H / 2 + shy];

  ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.translate(W / 2 + shx, H / 2 + shy); ctx.scale(z, z); ctx.translate(-cx, -cy);
  const st = { t, p, window: b.window, mayaTalk: spk === 'maya' ? amp : 0, mayaExpr: b.who === 'maya' ? 'w' : (b.window === 'closed' ? 'sad' : 'n') };
  if (b.sec === 'slow' || b.sec === 'outro') st.mayaExpr = 'h';
  const bgf = SC.BG[b.bg] || SC.BG.black; bgf(ctx, t, st);
  // hospital bed
  if (b.bed) { fillRR(ctx, 1150, GY - 260, 620, 70, 20, '#E9EEF5'); fillRR(ctx, 1150, GY - 200, 620, 200, 10, '#B8C6D6'); ctx.save(); ctx.translate(1300, GY - 300); ctx.rotate(-.25); ctx.scale(.75, .75); D.drawHead(ctx, D.CH.dad, { expr: b.sfx === 'laugh' ? 'l' : 'h', t, seed: 3, closed: b.sfx !== 'laugh' && p < .0 }); ctx.restore(); fillRR(ctx, 1230, GY - 250, 520, 90, 30, '#9FC3E8'); }
  // crowd back row
  if (b.crowd && cm !== 'crowd') for (let k = 0; k < 9; k++) drawChar(ctx, 'c' + (1 + k % 6), 120 + k * 210, H + 330, 'n', 'back', t, { sc: .75, seed: k });
  // cast
  for (const c of cast) {
    const y = charFeetY(c); const talk = spk === c.id ? amp : 0;
    let gaze = { x: 0, y: 0 }; const other = cast.find(o => o !== c && !/^c\d/.test(o.id)); if (other) gaze = { x: other.x > c.x ? .6 : -.6, y: .1 };
    if (c.pose === 'lookdown') gaze = { x: 0, y: 1 };
    if (c.pose === 'sleep') {
      ctx.save(); ctx.translate(560, GY - 250); ctx.rotate(-1.35); ctx.scale(.8, .8); D.drawHead(ctx, D.CH.you, { expr: 'n', t, closed: true, seed: 1 }); ctx.restore();
      fillRR(ctx, 600, GY - 300, 620, 130, 40, '#9C8AD0'); continue;
    }
    let pose = c.pose; if (pose === 'stand' && talk > .05) pose = 'talk';
    if (pose === 'bedsit') pose = 'sit';
    drawChar(ctx, c.id, c.x, y, c.expr, pose, t, { talk, gaze, seed: hash(c.x) * 10, shirt: b.shirt, crocs: b.shoes === 'crocs' && c.id === 'you' });
    if (c.pose === 'sitdesk' || c.pose === 'draw' || c.pose === 'write' && c.id !== 'dunn') { fillRR(ctx, c.x - 190, GY - 200, 380, 34, 8, '#B5835A'); fillRR(ctx, c.x - 170, GY - 170, 340, 170, 6, '#9C6E46'); }
    if (c.pose === 'sitback') { fillRR(ctx, c.x - 190, GY - 200, 380, 34, 8, '#B5835A'); }
    if (/car/.test(c.pose)) {
      ctx.fillStyle = '#C8303A'; ctx.beginPath(); ctx.roundRect(c.x - 420, GY - 330, 840, 330, 60); ctx.roundRect(c.x - 150, GY - 560, 330, 250, 40); ctx.fill();
      ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.restore();
      fillRR(ctx, c.x - 130, GY - 540, 290, 210, 30, 'rgba(180,220,255,.25)'); ctx.lineWidth = 16; ctx.strokeStyle = '#C8303A'; ctx.beginPath(); ctx.roundRect(c.x - 138, GY - 548, 306, 226, 34); ctx.stroke();
      circ(ctx, c.x - 250, GY - 10, 70, '#1A1A1A'); circ(ctx, c.x + 250, GY - 10, 70, '#1A1A1A'); circ(ctx, c.x - 250, GY - 10, 30, '#888'); circ(ctx, c.x + 250, GY - 10, 30, '#888');
    }
  }
  // redraw car-occupant head on top (inside window)
  for (const c of cast) if (/car/.test(c.pose)) { ctx.save(); ctx.beginPath(); ctx.roundRect(c.x - 130, GY - 540, 290, 210, 30); ctx.clip(); drawChar(ctx, c.id, c.x, GY - 150, c.expr, 'sit', t, { talk: spk === c.id ? amp : 0, gaze: { x: -.5, y: .1 } }); ctx.restore(); }
  // world props
  if (b.prop === 'moth') { const hp = headPos(cast[0]); const mx = hp.x + 160 + Math.sin(t * 3) * 20, my = hp.y - 80 + Math.cos(t * 4) * 15; const f = Math.abs(Math.sin(t * 25)); ell(ctx, mx - 18 * f, my, 22 * f + 4, 16, '#C9B79A'); ell(ctx, mx + 18 * f, my, 22 * f + 4, 16, '#C9B79A'); ell(ctx, mx, my, 5, 16, '#6A5A44'); }
  if (b.prop === 'backpack') fillRR(ctx, cast[0].x - 280, GY - 300, 130, 160, 30, '#E07A3A');
  if (b.prop === 'backpackmove') { const k = ease.inout(p * 1.5); fillRR(ctx, lerp(cast[0].x + 180, cast[0].x + 420, k), lerp(GY - 300, GY - 160, k), 130, 160, 30, '#E07A3A'); }
  if (b.anim === 'drop') { const k = clamp(p * 2.5); const c = cast[0]; const px = c.x + 90, py = lerp(GY - 300, GY - 20, k * k); ctx.save(); ctx.translate(px, py); ctx.rotate(k * 6); fillRR(ctx, -24, -44, 48, 88, 8, '#151821'); ctx.restore(); if (k >= 1) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; for (let q = 0; q < 6; q++) line(ctx, px, GY - 20, px + Math.cos(q) * 60, GY - 20 + Math.sin(q) * 20, '#fff', 3); } }
  if (b.kiosk !== false && b.bg === 'kiosk') { fillRR(ctx, 0, GY - 300, W, 70, 10, '#4A5A70'); fillRR(ctx, 0, GY - 240, W, 260, 0, '#3A4658'); text(ctx, 'PHONE REPAIR', 960, GY - 130, { size: 60, font: 'Bungee', color: '#3FE0FF' }); text(ctx, 'SCREEN REPLACEMENT  $89', 960, GY - 60, { size: 34, color: '#fff' }); }
  // screens above everyone
  if (b.screensAll) {
    let k = 0; for (const c of cast) { if (c.id === 'you') continue; const hp = headPos(c); const sx = hp.x + 150, sy = hp.y - 190; ctx.save(); ctx.translate(sx, sy); ctx.scale(.3, .3); const msg = b.secretsText ? b.secretsText[k % b.secretsText.length] : ['lol', 'ok', 'where r u', 'help', 'ugh'][k % 5]; SC.drawPhone(ctx, { k: 'chat', msgs: ['<' + msg], to: '' }, 0, 0, 1, 1, t); ctx.restore(); k++; }
  }
  if (b.sparkle || b.fx === 'sparkle') { const c = cast[0]; const hp = headPos(c); const sx = hp.x + 20, sy = hp.y + 60, r = 26 * (1 + Math.sin(t * 9) * .4); ctx.fillStyle = '#fff'; ctx.beginPath(); for (let q = 0; q < 8; q++) { const a = q * Math.PI / 4, rr2 = q % 2 ? r * .25 : r; ctx.lineTo(sx + Math.cos(a) * rr2, sy + Math.sin(a) * rr2); } ctx.fill(); }
  // world phone
  if (scr && phonePos) SC.drawPhone(ctx, scr, phonePos.x, phonePos.y, phonePos.sc, pv * 1.05 + (lt < .1 ? 0 : 0), t);
  // crowd front (facing camera)
  if (b.crowd && cm === 'crowd') for (let k = 0; k < 8; k++) drawChar(ctx, 'c' + (1 + k % 6), 200 + k * 220, H + 150 + (k % 2) * 60, b.crowdExpr || 'n', 'stand', t, { sc: .75, seed: k });
  if (b.crowd && cm !== 'crowd' && b.crowdExpr) { }
  ctx.restore();

  // ---- screen-space phone (air/desk/window close) ----
  if (scr && !phonePos) {
    if (cast.length) SC.drawPhone(ctx, scr, W * .7, 500, .95, pv * 1.05, t);
    else { if (scr.on === 'desk') { ctx.fillStyle = '#B5835A'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(0,0,0,.1)'; for (let k = 0; k < 12; k++) ctx.fillRect(0, k * 95, W, 4); } else { ctx.fillStyle = 'rgba(5,6,12,.55)'; ctx.fillRect(0, 0, W, H); } SC.drawPhone(ctx, scr, W / 2, 515, 1.12, pv * 1.05, t); }
  }
  // ---- screen-space props ----
  if (b.prop === 'crackedphone') { ctx.save(); if (cm === 'pushprop') { ctx.translate(W / 2, H / 2); ctx.scale(1 + .3 * ease.inout(p), 1 + .3 * ease.inout(p)); ctx.translate(-W / 2, -H / 2); } SC.cracked(ctx, b.propGlow || 0, p, t); ctx.restore(); }
  if (b.prop === 'yourphone') SC.yourPhone(ctx, Math.round(lerp(b.bat + (b.batFlash ? 1 : 0), b.bat, clamp(p * 2))), p, t);
  if (b.lanterns) { }

  // ---- grade ----
  const gr = b.grade;
  const G = { warm: ['overlay', 'rgba(255,184,112,.22)'], cold: ['multiply', 'rgba(150,180,235,.55)'], sick: ['multiply', 'rgba(205,220,140,.5)'], night: ['multiply', 'rgba(110,125,200,.5)'], red: ['multiply', 'rgba(255,130,130,.5)'], gold: ['overlay', 'rgba(255,190,90,.35)'] };
  if (gr === 'gray') { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'rgba(128,128,128,.8)'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(170,185,215,.5)'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  else if (G[gr] && !(scr && !phonePos && !cast.length)) { ctx.save(); ctx.globalCompositeOperation = G[gr][0]; ctx.fillStyle = G[gr][1]; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  const vg = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1150); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);

  // ---- fx ----
  if (b.fx === 'rain' || b.fx === 'rainwin' || b.fx === 'rainfreeze') {
    ctx.strokeStyle = 'rgba(200,220,255,.45)'; ctx.lineWidth = 2;
    const frozen = b.fx === 'rainfreeze' && lt > .25;
    for (let k = 0; k < (b.fx === 'rainwin' ? 60 : 160); k++) { const x = hash(k) * W, sp = 1400 + hash(k + 5) * 600; const y = ((hash(k + 9) * H + (frozen ? .25 : t) * sp) % (H + 60)) - 30; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + (frozen ? 6 : 30)); ctx.stroke(); }
  }
  if (b.fx === 'glitch' && lt < .7) { ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let k = 0; k < 14; k++) { const y = hash(k + Math.floor(t * 20)) * H; ctx.fillStyle = k % 2 ? 'rgba(63,224,255,.25)' : 'rgba(255,60,140,.2)'; ctx.fillRect((hash(k * 3 + t) - .5) * 80, y, W, 10 + hash(k) * 40); } ctx.restore(); }
  if (b.fx === 'hearts') for (let k = 0; k < 10; k++) { const x = W * .3 + hash(k) * W * .4, y = H - ((lt * 160 + hash(k + 3) * 600) % 800); ctx.save(); ctx.globalAlpha = .8; ctx.translate(x, y); ctx.fillStyle = '#FF6B8A'; ctx.beginPath(); ctx.moveTo(0, 12); ctx.bezierCurveTo(-30, -10, -12, -30, 0, -14); ctx.bezierCurveTo(12, -30, 30, -10, 0, 12); ctx.fill(); ctx.restore(); }
  if (b.fx === 'confetti') for (let k = 0; k < 80; k++) { const x = hash(k) * W, y = ((lt * (300 + hash(k + 1) * 300)) + hash(k + 2) * 400) % H; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 4 + k); ctx.fillStyle = ['#FFC857', CYAN, '#FF6B5A', '#7BE0A8'][k % 4]; ctx.fillRect(-8, -4, 16, 8); ctx.restore(); }

  // ---- special full-screen cards ----
  if (b.title) {
    const k = ease.back(clamp(lt * 2.5));
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(k, k);
    ctx.save(); ctx.shadowColor = CYAN; ctx.shadowBlur = 60; fillRR(ctx, -560, -95, 160, 280, 28, '#0F121A'); ctx.restore(); fillRR(ctx, -548, -83, 136, 256, 20, '#9BEFFF'); SC.fox(ctx, -480, 50, .5);
    text(ctx, 'WHAT IF YOU COULD SEE', 90, -110, { size: 74, font: 'Bungee', stroke: 14 });
    text(ctx, "YOUR CRUSH'S", 90, 0, { size: 104, font: 'Bungee', color: '#FFC857', stroke: 16 });
    text(ctx, 'PHONE SCREEN?', 90, 110, { size: 92, font: 'Bungee', color: CYAN, stroke: 16 });
    ctx.restore(); if (lt < .12) { ctx.fillStyle = `rgba(255,255,255,${1 - lt / .12})`; ctx.fillRect(0, 0, W, H); }
  }
  if (b.choice) { b.choice.forEach((c, k) => { const on = b.choiceHl === k; const x = W / 2 + (k ? 360 : -360), sc2 = on ? 1.08 + Math.sin(t * 6) * .02 : .92; ctx.save(); ctx.translate(x, H / 2 - 40); ctx.scale(sc2, sc2); ctx.globalAlpha = on ? 1 : .5; fillRR(ctx, -300, -170, 600, 340, 30, k ? '#1DB954' : '#3A3F55'); wrap(ctx, c, 520, 52, 'Bungee').forEach((l, j) => text(ctx, l, 0, 50 + j * 60, { size: 52, font: 'Bungee' })); ctx.restore(); }); text(ctx, 'OR', W / 2, H / 2 - 40, { size: 70, font: 'Bungee', color: '#FFC857', stroke: 12 }); }
  if (b.montage) { const n = b.montage.length; const k = Math.min(n - 1, Math.floor(pv * n)); const lk = pv * n - k; const sc2 = 1 + .25 * (1 - ease.out(lk * 3)); ctx.save(); ctx.translate(W / 2, H / 2 - 30); ctx.scale(sc2, sc2); text(ctx, b.montage[k], 0, 0, { size: 140, font: 'Bungee', color: k % 2 ? CYAN : '#FFC857', stroke: 18 }); ctx.restore(); for (let q = 0; q < n; q++) circ(ctx, W / 2 - (n - 1) * 20 + q * 40, H - 190, 9, q <= k ? '#fff' : 'rgba(255,255,255,.3)'); }
  if (b.bigT) { const sc2 = ease.back(clamp(lt * 3)); ctx.save(); ctx.translate(W / 2, H / 2 - 40); ctx.scale(sc2, sc2); const s2 = pv > .55 ? 'The' : 'T'; text(ctx, s2, 0, 0, { size: 300, font: 'Bungee', color: '#FFC857', stroke: 24 }); if (pv > .55) text(ctx, '…weird boy who sits behind me', 0, 210, { size: 56, font: 'Patrick', color: '#fff' }); ctx.restore(); }
  if (b.counter) { const v = Math.round(lerp(b.counter[0], b.counter[1], ease.out(pv))); text(ctx, String(v), W / 2 + 420, H / 2 - 60, { size: 220, font: 'Bungee', color: CYAN, stroke: 20 }); }
  if (b.timer) { const sec = Math.round(lerp(b.timer[0], b.timer[1], ease.out(clamp(pv * 1.2)))); text(ctx, `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`, W / 2, 200, { size: 120, font: 'Bungee', color: '#FFC857', stroke: 16 }); }
  if (b.tags) cast.forEach((c, k) => { if (!b.tags[k]) return; const hp = headPos(c); const [sx, sy] = toScreen(hp.x, hp.y - 170); const a = clamp(lt * 3 - k * .5); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; const tw = b.tags[k].length * 26 + 50; fillRR(ctx, sx - tw / 2, sy - 34, tw, 68, 34, b.tags[k] === 'THEO' ? '#FFC857' : '#fff'); text(ctx, b.tags[k], sx, sy, { size: 40, font: 'Bungee', color: '#1C2233' }); ctx.restore(); });
  if (b.tag1) { const c = cast[0]; const [sx, sy] = toScreen(c.x, GY - 40); fillRR(ctx, sx - 260, sy - 40, 520, 80, 16, '#C8303A'); text(ctx, b.tag1, sx, sy, { size: 50, font: 'Bungee' }); }
  if (b.end) { text(ctx, 'NEXT EPISODE →', W / 2, 130, { size: 60, font: 'Bungee', color: '#FFC857', stroke: 12 }); text(ctx, "WHAT IF YOU COULD HEAR EVERYONE'S THOUGHTS?", W / 2, 215, { size: 48, font: 'Bungee', color: '#fff', stroke: 10, maxW: 1700 }); const k = 1 + Math.sin(t * 5) * .04; ctx.save(); ctx.translate(W / 2, 330); ctx.scale(k, k); fillRR(ctx, -230, -50, 460, 100, 50, '#E5484D'); text(ctx, 'SUBSCRIBE', 0, 0, { size: 54, font: 'Bungee' }); ctx.restore(); }
  if (b.outroQ) { const a = clamp(lt * 2); ctx.globalAlpha = a; fillRR(ctx, W / 2 - 700, 120, 1400, 170, 30, 'rgba(10,12,20,.75)'); text(ctx, 'WOULD YOU WANT TO SEE IT?', W / 2, 205, { size: 72, font: 'Bungee', color: '#FFC857' }); ctx.globalAlpha = 1; }

  // ---- HUD ----
  if (b.day != null && !b.title && !b.end) { fillRR(ctx, 36, 34, 230, 74, 37, 'rgba(10,12,20,.7)'); ctx.lineWidth = 3; ctx.strokeStyle = CYAN; D.rr(ctx, 36, 34, 230, 74, 37); ctx.stroke(); text(ctx, `DAY ${dayShown}`, 151, 72, { size: 40, font: 'Bungee', color: '#fff' }); }
  if (b.bat != null && !b.title && !b.end) { const bat = b.bat; const col = bat < 15 ? '#E5484D' : bat < 40 ? '#F2B84B' : '#6BD36B'; fillRR(ctx, W - 270, 34, 234, 74, 37, 'rgba(10,12,20,.7)'); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; D.rr(ctx, W - 246, 54, 70, 34, 7); ctx.stroke(); fillRR(ctx, W - 176, 63, 8, 16, 3, '#fff'); fillRR(ctx, W - 241, 59, 60 * bat / 100, 24, 4, (b.batFlash && t % .5 < .25) ? '#fff' : col); text(ctx, bat + '%', W - 100, 72, { size: 38, font: 'Bungee', color: col }); }
  if (b.clock) { let s2 = b.clock; if (b.clockTo) { const m0 = +b.clock.split(':')[1].slice(0, 2), m1 = +b.clockTo.split(':')[1].slice(0, 2); const m = Math.round(lerp(m0, m1, pv)); s2 = b.clock.split(':')[0] + ':' + String(m).padStart(2, '0') + ' PM'; } fillRR(ctx, W / 2 - 190, 30, 380, 96, 20, 'rgba(10,12,20,.8)'); ctx.lineWidth = 4; ctx.strokeStyle = '#E5484D'; D.rr(ctx, W / 2 - 190, 30, 380, 96, 20); ctx.stroke(); text(ctx, s2, W / 2, 80, { size: 58, font: 'Bungee', color: (t % 1 < .5 || !/11:5/.test(s2)) ? '#fff' : '#E5484D' }); }
  if (b.pop) { const k = ease.back(clamp((lt - .1) * 3.5)); if (k > 0) { ctx.save(); ctx.translate(W / 2, b.clock ? 240 : 200); ctx.scale(k, k); ctx.rotate(-.03); text(ctx, b.pop, 0, 0, { size: 104, font: 'Bungee', color: '#FFC857', stroke: 18, maxW: 1600 }); if (b.sub) text(ctx, b.sub, 0, 92, { size: 44, font: 'Bungee', color: '#fff', stroke: 10 }); ctx.restore(); } }

  // ---- captions ----
  if (!b.title && !b.bigT && !b.montage && t >= s.vstart && t <= s.vstart + s.vdur + .25) {
    const words = b.text.replace(/\s+/g, ' ').split(' '); const chunks = []; let cur = [];
    for (const w of words) { cur.push(w); if (cur.length >= 6 || /[.?!,]$/.test(w) && cur.length >= 3) { chunks.push(cur.join(' ')); cur = []; } } if (cur.length) chunks.push(cur.join(' '));
    const tot = chunks.reduce((a, c) => a + c.length, 0); let acc = 0, ci = 0; const pos = pv * tot; for (ci = 0; ci < chunks.length; ci++) { acc += chunks[ci].length; if (acc >= pos) break; }
    const cap = chunks[Math.min(ci, chunks.length - 1)];
    text(ctx, cap, W / 2, 1000, { size: 54, font: 'Inter800', color: spk ? SPK[spk] || '#fff' : '#fff', stroke: 12, sc: '#000', maxW: 1700 });
  }
}

// ---------------- CLI ----------------
const mode = process.argv[2];
if (mode === 'still') {
  const cv = createCanvas(W, H); const ctx = cv.getContext('2d');
  for (const a of process.argv.slice(3)) {
    let t = a.startsWith('b') ? SEG[+a.slice(1)].start + Math.min(1.5, SEG[+a.slice(1)].dur * .6) : +a;
    frame(ctx, t); fs.writeFileSync(`out/still_${a}.png`, cv.toBuffer('image/png'));
  }
} else if (mode === 'chunk') {
  const f0 = +process.argv[3], f1 = +process.argv[4], out = process.argv[5];
  const cv = createCanvas(W, H); const ctx = cv.getContext('2d');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  (async () => {
    for (let f = f0; f < f1; f++) {
      frame(ctx, f / FPS); const buf = ctx.getImageData(0, 0, W, H).data;
      if (!ff.stdin.write(Buffer.from(buf.buffer, buf.byteOffset, buf.byteLength))) await new Promise(r => ff.stdin.once('drain', r));
      if ((f - f0) % 300 === 0) process.stdout.write(`[${out}] ${f - f0}/${f1 - f0}\n`);
    }
    ff.stdin.end(); ff.on('close', c => process.exit(c));
  })();
} else if (mode === 'video') {
  const nw = +(process.argv[3] || 4); const NF = Math.ceil(TOTAL * FPS); const per = Math.ceil(NF / nw); let done = 0;
  const parts = [];
  for (let k = 0; k < nw; k++) {
    const out = `out/part${k}.mp4`; parts.push(out);
    const pr = spawn('node', [__filename, 'chunk', k * per, Math.min(NF, (k + 1) * per), out], { stdio: 'inherit' });
    pr.on('close', c => { if (c) { console.error('worker failed', k); process.exit(1); } if (++done === nw) {
      fs.writeFileSync('out/parts.txt', parts.map(p => `file '${p.replace('out/', '')}'`).join('\n'));
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', 'out/parts.txt', '-i', 'out/mix.wav', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', 'out/final.mp4'], { stdio: 'inherit' });
      console.log('DONE out/final.mp4');
    } });
  }
}
