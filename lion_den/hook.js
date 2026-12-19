'use strict';
// ---------- HOOK (0 .. LS): full-bleed illustrated scene, no frame ----------
// Scene space ("H"): 720 x 860. Camera maps H -> screen: (h - focus) * zoom + (360, 600).
const HFLOOR = 712;          // floor line in the scene
const HSX = 575;             // stick x (scene) at start
const HSS = 3.5;             // stick scale in the hook
const HWS = 1.75;            // lion scale in the hook
let HOOK_BG = null, HOOK_FG = null, HOOK_BOLT = null;

function jagPath(c, pts, amp, seed, close) {
  const r = rng(seed);
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 12));
    for (let k = 1; k <= n; k++) {
      const u = k / n, j = k < n ? 1 : 0;
      c.lineTo(x0 + (x1 - x0) * u + (r() - .5) * 2 * amp * j, y0 + (y1 - y0) * u + (r() - .5) * 2 * amp * j);
    }
  }
  if (close) c.closePath();
}
function hStone(c, x, y, rx, ry, base, hi, a) {
  c.save(); c.translate(x, y); c.rotate(a || 0);
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(1.5, 2.5, rx, ry, 0, 0, 7); c.fill();
  c.fillStyle = base; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 7); c.fill();
  c.fillStyle = hi; c.beginPath(); c.ellipse(-rx * .25, -ry * .35, rx * .55, ry * .4, 0, 0, 7); c.fill();
  c.restore();
}
function bigBone(c, x, y, s, a, col = '#e9dfcb') {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
  c.strokeStyle = 'rgba(20,12,6,.7)'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, 0); c.lineTo(14, 0); c.stroke();
  c.fillStyle = 'rgba(20,12,6,.7)'; for (const sx of [-14, 14]) for (const sy of [-3.2, 3.2]) { c.beginPath(); c.arc(sx, sy, 4.6, 0, 7); c.fill(); }
  c.strokeStyle = col; c.lineWidth = 4.6; c.beginPath(); c.moveTo(-14, 0); c.lineTo(14, 0); c.stroke();
  c.fillStyle = col; for (const sx of [-14, 14]) for (const sy of [-3.2, 3.2]) { c.beginPath(); c.arc(sx, sy, 3.4, 0, 7); c.fill(); }
  c.restore();
}
function bigSkull(c, x, y, s, a, col = '#ece3d2') {
  c.save(); c.translate(x, y); c.rotate(a || 0); c.scale(s, s);
  c.fillStyle = 'rgba(15,10,6,.75)'; c.beginPath(); c.arc(0, 0, 12, 0, 7); c.fill(); rr(c, -8, 4, 16, 11, 3); c.fill();
  c.fillStyle = col; c.beginPath(); c.arc(0, -1, 10.5, 0, 7); c.fill(); rr(c, -6.5, 4, 13, 9.5, 2.5); c.fill();
  c.fillStyle = 'rgba(120,100,80,.35)'; c.beginPath(); c.arc(3, 2, 8, 0, 7); c.fill();
  c.fillStyle = '#1a120d'; c.beginPath(); c.ellipse(-4, 0, 3.2, 3.6, 0, 0, 7); c.ellipse(4, 0, 3.2, 3.6, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(0, 4); c.lineTo(-1.6, 7); c.lineTo(1.6, 7); c.closePath(); c.fill();
  c.strokeStyle = '#1a120d'; c.lineWidth = 1; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(k * 2.4, 10); c.lineTo(k * 2.4, 13); c.stroke(); }
  c.restore();
}
function ribcage(c, x, y, s, a, col = '#e6dccb') {
  c.save(); c.translate(x, y); c.rotate(a || 0); c.scale(s, s); c.lineCap = 'round';
  for (const [w, cl] of [[6, 'rgba(20,12,6,.7)'], [3.6, col]]) {
    c.strokeStyle = cl; c.lineWidth = w;
    c.beginPath(); c.moveTo(-26, 0); c.lineTo(26, 0); c.stroke();
    for (let k = 0; k < 6; k++) { const rx = -20 + k * 8; c.beginPath(); c.moveTo(rx, 0); c.quadraticCurveTo(rx + 6, 12, rx + 1, 22 - Math.abs(k - 2.5) * 2); c.stroke(); }
  }
  c.restore();
}

// jagged lightning bolt with branches
function boltPath(c, x0, y0, x1, y1, seed, amp, depth) {
  const r = rng(seed); const n = 14; const pts = [[x0, y0]];
  for (let k = 1; k < n; k++) { const u = k / n; pts.push([lerp(x0, x1, u) + (r() - .5) * 2 * amp, lerp(y0, y1, u) + (r() - .5) * amp * .5]); }
  pts.push([x1, y1]);
  c.moveTo(pts[0][0], pts[0][1]); for (const q of pts) c.lineTo(q[0], q[1]);
  if (depth > 0) for (let b = 0; b < 3; b++) { const q = pts[2 + Math.floor(r() * (n - 4))]; const L = 40 + r() * 70, a = (r() < .5 ? -1 : 1) * (.4 + r() * .6) + Math.PI / 2; boltPath(c, q[0], q[1], q[0] + Math.cos(a) * L, q[1] + Math.sin(a) * L, seed * 7 + b, amp * .6, depth - 1); }
}
function drawBolts(c, alpha) {
  const bolts = [[70, 40, 40, 700, 3, 22], [150, 300, 120, 690, 4, 18], [270, 290, 300, 640, 5, 16], [22, 160, 60, 520, 6, 12], [330, 120, 316, 470, 7, 10]];
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [x0, y0, x1, y1, sd, am] of bolts) {
    c.beginPath(); boltPath(c, x0, y0, x1, y1, sd, am, 1);
    c.strokeStyle = `rgba(120,160,255,${.35 * alpha})`; c.lineWidth = 12; c.shadowColor = '#9fc0ff'; c.shadowBlur = 24; c.stroke();
    c.shadowBlur = 0; c.strokeStyle = `rgba(200,220,255,${.7 * alpha})`; c.lineWidth = 4.5; c.stroke();
    c.strokeStyle = `rgba(255,255,255,${alpha})`; c.lineWidth = 2; c.stroke();
  }
  c.restore();
}
// big lion paw on the floor (side view, faces right), origin = ground under the toes
function hookPaw(c, x, y, s, t, blood) {
  const L = LION; c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
  // forearm lying flat on the floor, coming in from the left
  let g = c.createLinearGradient(0, -84, 0, 0); g.addColorStop(0, rgb(L.light)); g.addColorStop(.45, rgb(L.mid)); g.addColorStop(1, rgb(mix(L.mid, L.dark, .6)));
  c.fillStyle = g; c.strokeStyle = L.line; c.lineWidth = 4.5;
  c.beginPath(); c.moveTo(-300, -2); c.lineTo(-300, -84); furPath(c, [[-300, -84], [-200, -80], [-110, -70], [-50, -52]], 4, 4, 71); c.lineTo(-40, -2); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = rgb(L.light, .6); c.lineWidth = 2.4;
  for (let i = 0; i < 9; i++) { const fx = -280 + i * 26, fy = -70 + i * 1.6; c.beginPath(); c.moveTo(fx, fy); c.quadraticCurveTo(fx + 9, fy + 4, fx + 14, fy + 12); c.stroke(); }
  c.strokeStyle = rgb(mix(L.dark, [30, 14, 4], .3), .6);
  for (let i = 0; i < 7; i++) { const fx = -270 + i * 32, fy = -30 + (i % 2) * 6; c.beginPath(); c.moveTo(fx, fy); c.quadraticCurveTo(fx + 8, fy + 5, fx + 12, fy + 14); c.stroke(); }
  g = c.createLinearGradient(0, -56, 0, 0); g.addColorStop(0, rgb(L.light)); g.addColorStop(1, rgb(mix(L.mid, L.dark, .3)));
  c.fillStyle = g; c.strokeStyle = L.line; c.lineWidth = 4.5;
  c.beginPath(); c.moveTo(-62, -2); c.bezierCurveTo(-74, -34, -52, -58, -14, -56); c.bezierCurveTo(22, -56, 50, -40, 52, -16); c.quadraticCurveTo(52, 0, 38, 2); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = L.line; c.lineWidth = 2.6;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(2 + i * 14, -52 + i * 5); c.quadraticCurveTo(8 + i * 14, -28, 5 + i * 14, -4); c.stroke(); }
  for (let i = 0; i < 4; i++) {
    const bx = 18 + i * 9, by = -26 + i * 6;
    const path = () => { c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + 22, by - 4, bx + 26, by + 18 - i * 3); };
    path(); c.strokeStyle = L.line; c.lineWidth = 8; c.stroke();
    path(); c.strokeStyle = '#f4ecd8'; c.lineWidth = 4.5; c.stroke();
    if (blood) { c.beginPath(); c.moveTo(bx + 20, by + 2); c.quadraticCurveTo(bx + 25, by + 6, bx + 26, by + 18 - i * 3); c.strokeStyle = `rgba(200,16,34,${blood})`; c.lineWidth = 4.5; c.stroke(); }
  }
  c.restore();
}

function buildHookBG() {
  const mk = () => { const cv = document.createElement('canvas'); cv.width = 1440; cv.height = 1720; const c = cv.getContext('2d'); c.scale(2, 2); return [cv, c]; };
  const [cv, c] = mk();
  const r = rng(777);
  c.fillStyle = '#07080d'; c.fillRect(0, 0, 720, 860);
  // --- moonlit cave (left) ---
  let g = c.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, '#3c4a86'); g.addColorStop(.45, '#283262'); g.addColorStop(1, '#0f1326');
  c.fillStyle = g; c.fillRect(0, 0, 460, 760);
  // rock facets
  for (let k = 0; k < 46; k++) {
    const x = r() * 440, y = 60 + r() * 640, w = 30 + r() * 70, h = 40 + r() * 110, l = r();
    c.fillStyle = l < .5 ? `rgba(150,170,235,${.05 + r() * .08})` : `rgba(5,8,20,${.12 + r() * .15})`;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * .6, y - h * .1); c.lineTo(x + w, y + h * .5); c.lineTo(x + w * .3, y + h); c.closePath(); c.fill();
  }
  // vertical cracks
  for (let k = 0; k < 16; k++) {
    let x = 20 + r() * 400, y = 80 + r() * 300; c.beginPath(); c.moveTo(x, y);
    for (let s = 0; s < 6; s++) { x += (r() - .5) * 14; y += 20 + r() * 30; c.lineTo(x, y); }
    c.strokeStyle = 'rgba(8,10,22,.7)'; c.lineWidth = 2.4; c.stroke(); c.strokeStyle = 'rgba(170,190,250,.25)'; c.lineWidth = 1; c.stroke();
  }
  // --- opening to the night sky ---
  const hole = [[40, 70], [95, 28], [160, 52], [215, 10], [270, 36], [318, 20], [352, 78], [330, 150], [350, 215], [300, 290], [250, 268], [190, 322], [130, 290], [70, 312], [34, 240], [58, 170], [22, 120], [40, 70]];
  c.save(); c.beginPath(); jagPath(c, hole, 7, 5, true); c.save(); c.clip();
  g = c.createRadialGradient(190, 140, 10, 190, 160, 330); g.addColorStop(0, '#f4f7ff'); g.addColorStop(.18, '#b9c8f4'); g.addColorStop(.45, '#5f73bd'); g.addColorStop(1, '#1d2a64');
  c.fillStyle = g; c.fillRect(0, 0, 400, 360);
  // stars
  for (let k = 0; k < 40; k++) { c.fillStyle = `rgba(255,255,255,${.3 + r() * .6})`; c.fillRect(r() * 380, r() * 220, 1.6, 1.6); }
  // moon
  c.save(); c.shadowColor = '#e8efff'; c.shadowBlur = 70; c.fillStyle = '#fbfcff'; c.beginPath(); c.arc(185, 138, 54, 0, 7); c.fill(); c.restore();
  c.fillStyle = 'rgba(150,160,200,.22)'; for (const [mx, my, mr] of [[166, 120, 12], [206, 150, 9], [180, 165, 6], [214, 118, 5], [160, 152, 4]]) { c.beginPath(); c.arc(mx, my, mr, 0, 7); c.fill(); }
  // distant mountains + pines
  c.fillStyle = '#4a5a9c'; c.beginPath(); c.moveTo(0, 330); for (let x = 0; x <= 400; x += 30) c.lineTo(x, 238 - Math.abs(Math.sin(x * .021)) * 40 - r() * 14); c.lineTo(400, 330); c.fill();
  c.fillStyle = '#26326a';
  for (let k = 0; k < 22; k++) { const x = k * 18 + r() * 10, h = 40 + r() * 50, b = 300; c.beginPath(); c.moveTo(x, b - h); c.lineTo(x - h * .28, b); c.lineTo(x + h * .28, b); c.fill(); }
  // mist
  g = c.createLinearGradient(0, 220, 0, 330); g.addColorStop(0, 'rgba(200,215,255,0)'); g.addColorStop(1, 'rgba(200,215,255,.55)'); c.fillStyle = g; c.fillRect(0, 220, 400, 120);
  c.restore();
  // fractured rim of the opening
  c.beginPath(); jagPath(c, hole, 7, 5, true);
  c.strokeStyle = '#0a0d1c'; c.lineWidth = 10; c.stroke();
  c.strokeStyle = '#a9b8ea'; c.lineWidth = 3.5; c.stroke();
  c.restore();
  // falling light (waterfall-like) + shafts
  c.save(); c.globalCompositeOperation = 'lighter';
  g = c.createLinearGradient(0, 280, 0, 712); g.addColorStop(0, 'rgba(190,210,255,.30)'); g.addColorStop(1, 'rgba(190,210,255,0)');
  c.fillStyle = g; c.beginPath(); c.moveTo(120, 290); c.lineTo(290, 280); c.lineTo(400, 712); c.lineTo(40, 712); c.closePath(); c.fill();
  for (let k = 0; k < 7; k++) { const x = 150 + k * 16 + r() * 8; g = c.createLinearGradient(0, 300, 0, 620); g.addColorStop(0, 'rgba(235,242,255,.32)'); g.addColorStop(1, 'rgba(235,242,255,0)'); c.fillStyle = g; c.fillRect(x, 300, 2 + r() * 3, 300 + r() * 120); }
  c.restore();
  drawBolts(c, .45);
  // --- brown dirt wall (right) with fractured edge ---
  const wall = [[380, -10], [342, 70], [366, 150], [326, 228], [356, 300], [332, 384], [356, 470], [334, 560], [356, 640], [340, HFLOOR], [740, HFLOOR], [740, -10]];
  c.save(); c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 30; c.shadowOffsetX = -14;
  g = c.createLinearGradient(0, 0, 0, HFLOOR); g.addColorStop(0, '#73502f'); g.addColorStop(.5, '#58391f'); g.addColorStop(1, '#3a2414');
  c.fillStyle = g; c.beginPath(); jagPath(c, wall, 6, 9, true); c.fill(); c.restore();
  c.save(); c.beginPath(); jagPath(c, wall, 6, 9, true); c.clip();
  // speckle texture
  for (let k = 0; k < 2600; k++) { const x = 320 + r() * 400, y = r() * HFLOOR, l = r(); c.fillStyle = l < .5 ? `rgba(20,10,4,${.15 + r() * .3})` : `rgba(210,160,110,${.08 + r() * .15})`; c.fillRect(x, y, 1 + r() * 2.2, 1 + r() * 2.2); }
  // strata
  for (let b = 0; b < 9; b++) { c.beginPath(); for (let x = 320; x <= 720; x += 10) { const y = 30 + b * 76 + Math.sin(x * .02 + b) * 8; x === 320 ? c.moveTo(x, y) : c.lineTo(x, y); } c.strokeStyle = 'rgba(150,105,65,.25)'; c.lineWidth = 3; c.stroke(); }
  // pebbles
  for (let k = 0; k < 70; k++) { const x = 340 + r() * 380, y = 10 + r() * 690; hStone(c, x, y, 4 + r() * 9, 3 + r() * 6, '#3a2617', '#7c5a3c', r() * 3); }
  // roots
  c.strokeStyle = 'rgba(30,18,8,.8)'; c.lineWidth = 3;
  for (let k = 0; k < 5; k++) { let x = 380 + r() * 320, y = 0; c.beginPath(); c.moveTo(x, y); for (let s = 0; s < 5; s++) { x += (r() - .5) * 40; y += 18 + r() * 20; c.lineTo(x, y); } c.stroke(); }
  // bones & skulls embedded
  bigBone(c, 600, 60, 1.6, -.35); bigBone(c, 470, 150, 1.3, .5); bigBone(c, 680, 250, 1.2, 1.2); bigBone(c, 420, 300, 1.1, -.2);
  ribcage(c, 520, 210, 1.5, -.1); bigSkull(c, 650, 140, 1.9, .2); bigSkull(c, 410, 70, 1.3, -.3);
  c.restore();
  // moonlit fractured edge
  c.beginPath(); jagPath(c, wall.slice(0, 10), 6, 9, false); c.strokeStyle = '#1a0f07'; c.lineWidth = 8; c.stroke(); c.strokeStyle = 'rgba(205,190,170,.85)'; c.lineWidth = 3; c.stroke();
  // --- tunnel dug into the wall ---
  const tun = new Path2D();
  tun.moveTo(386, HFLOOR); tun.lineTo(376, 560); tun.bezierCurveTo(372, 430, 420, 356, 500, 350); tun.bezierCurveTo(560, 340, 620, 352, 660, 372);
  tun.bezierCurveTo(712, 410, 716, 560, 700, HFLOOR); tun.closePath();
  c.save(); c.clip(tun);
  g = c.createRadialGradient(560, 560, 30, 560, 560, 260); g.addColorStop(0, '#5e3627'); g.addColorStop(1, '#25130c'); c.fillStyle = g; c.fillRect(360, 330, 360, 400);
  for (let k = 0; k < 900; k++) { c.fillStyle = r() < .5 ? `rgba(10,4,2,${.2 + r() * .3})` : `rgba(200,140,110,${.06 + r() * .1})`; c.fillRect(370 + r() * 340, 340 + r() * 380, 1.5 + r() * 2, 1.5 + r() * 2); }
  // claw scratches on the back wall
  c.strokeStyle = 'rgba(210,150,120,.28)'; c.lineWidth = 2.4;
  for (let k = 0; k < 9; k++) { const x = 400 + r() * 280, y = 380 + r() * 260; for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(x + j * 8, y); c.lineTo(x + j * 8 + 12, y + 46); c.stroke(); } }
  bigBone(c, 470, 640, 1.1, .3, '#cfc2ab'); bigSkull(c, 640, 460, 1.2, -.2, '#d6ccb8');
  c.restore();
  c.save();
  c.strokeStyle = 'rgba(12,6,3,.9)'; c.lineWidth = 12; c.stroke(tun); c.strokeStyle = '#a3805e'; c.lineWidth = 4; c.stroke(tun);
  c.restore();
  // crumbly rim pebbles
  for (let k = 0; k < 46; k++) { const u = k / 46; const x = u < .3 ? lerp(380, 430, u / .3) : u < .8 ? lerp(430, 680, (u - .3) / .5) : lerp(680, 706, (u - .8) / .2); const y = u < .3 ? lerp(640, 375, u / .3) : u < .8 ? 352 + Math.sin(u * 9) * 6 : lerp(380, 620, (u - .8) / .2); hStone(c, x + (r() - .5) * 10, y + (r() - .5) * 10, 3 + r() * 5, 2.5 + r() * 4, '#4a301c', '#a07d58', r() * 3); }
  // --- floor rubble ---
  g = c.createLinearGradient(0, HFLOOR - 10, 0, 860); g.addColorStop(0, '#221a14'); g.addColorStop(.4, '#120d0a'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, HFLOOR - 4, 720, 160);
  for (let k = 0; k < 150; k++) {
    const x = r() * 720, y = HFLOOR - 6 + r() * 34, left = x < 360;
    hStone(c, x, y, 3 + r() * 10, 2 + r() * 6, left ? '#3c4670' : '#4b3322', left ? '#9aa8d8' : '#9b7656', r() * 3);
  }
  for (let k = 0; k < 400; k++) { const x = r() * 720; c.fillStyle = x < 360 ? 'rgba(150,165,220,.35)' : 'rgba(170,130,95,.3)'; c.fillRect(x, HFLOOR - 6 + r() * 36, 1.6, 1.6); }
  bigSkull(c, 70, HFLOOR - 4, 1.5, -.2, '#cfd6ef'); bigSkull(c, 250, HFLOOR + 6, 1.15, .4, '#c4cbe6');
  bigBone(c, 150, HFLOOR + 8, 1.3, .15, '#c9d0ea'); bigBone(c, 320, HFLOOR - 2, 1, -.5, '#c9d0ea'); ribcage(c, 190, HFLOOR - 18, 1.1, .05, '#c4cbe6');
  bigBone(c, 520, HFLOOR + 10, 1.2, -.1); bigBone(c, 640, HFLOOR + 4, 1, .7);
  // grain over everything
  for (let k = 0; k < 5000; k++) { c.fillStyle = r() < .5 ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.035)'; c.fillRect(r() * 720, r() * 860, 1.5, 1.5); }
  HOOK_BG = cv;
  { const [bv, b] = mk(); drawBolts(b, 1); HOOK_BOLT = bv; }
  // --- foreground silhouettes ---
  const [fv, f] = mk();
  f.fillStyle = '#030304';
  f.beginPath(); f.moveTo(0, 860); for (let x = 0; x <= 720; x += 24) f.lineTo(x, 800 - Math.abs(Math.sin(x * .013)) * 28 - r() * 12); f.lineTo(720, 860); f.closePath(); f.fill();
  for (let k = 0; k < 9; k++) { const x = r() * 720, h = 60 + r() * 70; f.beginPath(); f.moveTo(x, 860 - h - 40); f.lineTo(x - h * .32, 860); f.lineTo(x + h * .32, 860); f.fill(); }
  HOOK_FG = fv;
}

// stateless blood: droplets fly (streaks), then stick as splats
function bloodFX(c, x, y, t0, t, o) {
  const age = t - t0; if (age < 0) return;
  const r = rng(o.seed || 1), n = o.n || 24, g = o.g || 1100, floor = o.floor || 1e9;
  for (let i = 0; i < n; i++) {
    const a = (o.ang || 0) + (r() - .5) * (o.spread || 2), v = (o.spd || 300) * (.35 + r() * .9);
    const vx = Math.cos(a) * v, vy = Math.sin(a) * v, L = .12 + r() * (o.life || .45), sz = (o.size || 4) * (.3 + r() * .6);
    const pos = s => [x + vx * s, y + vy * s + .5 * g * s * s];
    if (age < L) {
      const [px, py] = pos(age); const cvx = vx, cvy = vy + g * age, sp = Math.hypot(cvx, cvy);
      c.save(); c.translate(px, py); c.rotate(Math.atan2(cvy, cvx)); c.fillStyle = r() < .3 ? '#ff2a3a' : '#c4081f';
      c.beginPath(); c.ellipse(0, 0, sz * (1 + sp / 520), sz * .8, 0, 0, 7); c.fill(); c.restore();
    } else if (o.splat !== false) {
      let [px, py] = pos(L); if (py > floor) py = floor;
      c.fillStyle = 'rgba(165,6,24,.9)'; c.beginPath(); c.ellipse(px, py, sz * 1.1, sz * (py >= floor ? .4 : .85), r() * 3, 0, 7); c.fill();
      c.beginPath(); c.arc(px + sz * 1.6, py - sz * .4, sz * .35, 0, 7); c.arc(px - sz * 1.3, py + sz * .5, sz * .3, 0, 7); c.fill();
    }
  }
}

// stick poses for the hook (facing right)
function hookPose(a, t) {
  const T = Math.PI * 2;
  if (a === 'hdig') { const s = Math.sin(T * t * 7.5), s2 = Math.sin(T * t * 7.5 + Math.PI); return SP({ lean: 22 + 4 * s, lu: 34, lk: -42, ru: -30, rk: 16, aru: 98 + 62 * s, are: -24 - 26 * Math.max(0, s), alu: 98 + 62 * s2, ale: -24 - 26 * Math.max(0, s2), ht: 8, yOff: -Math.abs(s) * 2 }); }
  if (a === 'caught') { const f = t * 26; return SP({ lean: 30 + 6 * Math.sin(f * .8), lu: -72, lk: 0, ru: 26, rk: -18, aru: 112 + 62 * Math.sin(f), are: -34 + 26 * Math.sin(f + 1), alu: 100 + 62 * Math.sin(f + 2.3), ale: -26 + 20 * Math.sin(f + 3), ht: -8 + 10 * Math.sin(f * .5) }); }
  if (a === 'stumble') return SP({ lean: 40, lu: -36, lk: -24, ru: 46, rk: -46, aru: 128, are: -10, alu: 108, ale: -20, ht: 6 });
  if (a === 'cdig') { const s = Math.sin(T * t * 9), s2 = Math.sin(T * t * 9 + Math.PI); return SP({ lean: 38, lu: 64, lk: -104, ru: -8, rk: -64, aru: 92 + 58 * s, are: -20 - 26 * Math.max(0, s), alu: 92 + 58 * s2, ale: -20 - 26 * Math.max(0, s2), ht: 14, yOff: -Math.abs(s) * 1.5 }); }
  if (a === 'bkick') return SP({ lean: 52, lu: -100, lk: 0, ru: 18, rk: -14, aru: 120, are: -20, alu: 140, ale: -10, ht: 16 });
  return SP({});
}
function hookStickState(t) {
  if (t < .40) return { a: 'hdig', x: HSX };
  if (t < 1.30) return { a: 'caught', x: HSX - 30 * easeOut(clamp((t - .4) / .87)) };
  if (t < 1.45) return { a: 'stumble', x: lerp(HSX - 30, HSX + 4, easeOut(clamp((t - 1.3) / .15))) };
  if (t < 1.86) return { a: 'cdig', x: HSX + 4 };
  return { a: 'bkick', x: HSX + 8 };
}
// point in lion-head local space -> scene coords for a lion drawn at (x, gy)
function lionHeadPt(x, gy, s, p, lx, ly) {
  const F = lionFrame(p), rear = p.rear || 0, lie = F.lie;
  const shx = 22 + F.stretch * .5;
  const hx = shx + 46 + (p.lunge || 0) * 34, hy = -140 + lie * 70 + (p.lunge || 0) * 10;
  const a = rad((p.pitch || 0) + lie * 14 + (p.lunge || 0) * 6 + rear * 40), ca = Math.cos(a), sa = Math.sin(a);
  let px = hx + (lx * ca - ly * sa) * 1.18, py = hy + (lx * sa + ly * ca) * 1.18;
  const ra = F.rearA, dx = px - LION_HIP[0], dy = py - LION_HIP[1];
  px = LION_HIP[0] + dx * Math.cos(ra) - dy * Math.sin(ra); py = LION_HIP[1] + dx * Math.sin(ra) + dy * Math.cos(ra);
  const ta = rad(p.tilt || 0), tx = px * Math.cos(ta) - py * Math.sin(ta), ty = px * Math.sin(ta) + py * Math.cos(ta);
  return [x + tx * s * (p.dir || 1), gy + (ty + F.bob + F.lieY) * s];
}
function hookLionPose(t) {
  const p = { t, eyes: 'angry', detail: 1, drool: 1, blood: 0, jaw: .3, pitch: 8 };
  if (t < .27) { p.jaw = .25 + .75 * Math.pow(Math.abs(Math.sin(t * 16)), .6); p.pitch = 6 + 4 * Math.sin(t * 16); p.blood = .5; }
  else if (t < .40) { const k = (t - .27) / .13; p.jaw = k < .6 ? 1.8 : lerp(1.8, .16, (k - .6) / .4); p.pitch = lerp(0, 14, k); p.blood = .5; }
  else if (t < 1.30) { p.jaw = .32; p.pitch = 14 + 11 * Math.sin(t * 32); p.tilt = 3 * Math.sin(t * 32 + 1); p.blood = 1; }
  else if (t < 1.45) { const k = (t - 1.3) / .15; p.jaw = lerp(.16, 1.3, easeOut(k)); p.pitch = lerp(14, -14, k); p.blood = 1; p.eyes = 'shock'; }
  else if (t < 1.74) { const k = (t - 1.45) / .29; p.rear = .45 * easeOut(clamp(k / .4)); p.jaw = 1.85 + .05 * Math.sin(t * 60); p.pitch = -22 + 3 * Math.sin(t * 50); p.blood = 1; p.earsBack = .6; }
  else if (t < 1.88) { const k = (t - 1.74) / .14; p.rear = .45 * (1 - easeIn(k)); p.jaw = lerp(1.85, 1.5, k); p.pitch = lerp(-22, 6, easeIn(k)); p.blood = 1; }
  else { const k = clamp((t - 1.88) / .12); p.jaw = .55; p.pitch = lerp(6, -24, easeOut(k)); p.eyes = 'shock'; p.earsBack = 1; p.blood = 1; }
  return p;
}
function drawHook(c, t) {
  if (!HOOK_BG) buildHookBG();
  const st = hookStickState(t);
  const pose = hookPose(st.a, t);
  const g0 = stickGeom(pose);
  // caught foot (back leg) in scene coords
  const footAt = (sx, ps) => { const g = stickGeom(ps); return [sx + g.lL[1][0] * HSS, HFLOOR + (g.lL[1][1] - g.hipH + (ps.yOff || 0)) * HSS]; };
  const anchorFoot = footAt(HSX - 15, hookPose('caught', .4));
  // lion base: mouth (head-local 58,8) on the caught foot
  const wp = hookLionPose(t);
  const refP = Object.assign({}, wp, { pitch: 14, tilt: 0 });
  const m0 = lionHeadPt(0, 0, HWS, refP, 58, 8);
  const WGY = anchorFoot[1] - m0[1];
  const ax = anchorFoot[0] - m0[0];
  let wx;
  if (t < .27) wx = ax - 230 + 50 * easeOut(t / .27);
  else if (t < .40) wx = lerp(ax - 180, ax, easeIn((t - .27) / .13));
  else if (t < 1.30) { const f = footAt(st.x, pose); const m = lionHeadPt(0, 0, HWS, refP, 58, 8); wx = f[0] - m[0]; }
  else if (t < 1.45) wx = lerp(ax - 30, ax - 110, easeOut((t - 1.3) / .15));
  else if (t < 1.74) wx = ax - 110 - (t - 1.45) * 30;
  else if (t < 1.88) wx = lerp(ax - 119, ax - 20, easeIn((t - 1.74) / .14));
  else wx = lerp(ax - 20, ax - 70, easeOut(clamp((t - 1.88) / .12)));
  const wgy = WGY + (t >= 1.3 && t < 1.45 ? -10 * Math.sin((t - 1.3) / .15 * Math.PI) : 0);
  // stick follows wolf shake while caught
  let sx = st.x;
  if (t >= .40 && t < 1.30) { const want = lionHeadPt(wx, wgy, HWS, wp, 58, 8), have = footAt(sx, pose); sx += (want[0] - have[0]) * .85; }
  // ---- camera ----
  const z = kf(t, [[0, 1.0], [.27, 1.06], [.40, 1.55], [1.28, 1.62], [1.45, 1.36], [1.74, 1.3], [1.88, 1.46], [2.1, 1.5]], easeInOut);
  const fx = kf(t, [[0, 375], [.27, 380], [.40, 470], [1.28, 455], [1.45, 470], [1.74, 420], [1.88, 455], [2.1, 455]], easeInOut);
  const fy = kf(t, [[0, 452], [.27, 455], [.40, 585], [1.28, 585], [1.45, 560], [1.74, 540], [1.88, 575], [2.1, 575]], easeInOut);
  let shake = 1.2;
  if (t > .40 && t < 1.30) shake += 7 * (1 - (t - .4) / .9) + 2;
  if (t > 1.30 && t < 1.45) shake += 6;
  if (t > 1.45 && t < 1.74) shake += 4;
  if (t > 1.88) shake += 10 * (1 - clamp((t - 1.88) / .15));
  const shx = (hash(t * 91.7) - .5) * 2 * shake, shy = (hash(t * 37.3) - .5) * 2 * shake;
  c.save();
  c.translate(360 + shx, 600 + shy); c.scale(z, z); c.translate(-fx, -fy);
  c.drawImage(HOOK_BG, 0, 0, 720, 860);
  // red tint over the scene while the wolf holds on
  const redA = t > .40 && t < 1.30 ? .13 + .05 * Math.sin(t * 20) : t >= 1.3 && t < 1.6 ? .14 * (1 - (t - 1.3) / .3) : 0;
  // dust in the light
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 40; k++) { const x = 60 + hash2(k, 1) * 330 + Math.sin(t * 1.5 + k) * 8, y = 300 + ((hash2(k, 2) * 400 + t * (12 + hash2(k, 3) * 20)) % 400); c.fillStyle = `rgba(220,230,255,${.25 + .3 * hash2(k, 4)})`; c.beginPath(); c.arc(x, y, 1 + hash2(k, 5) * 1.6, 0, 7); c.fill(); }
  c.restore();
  // dig dirt flying from the face
  const digging = st.a === 'hdig' || st.a === 'cdig';
  if (digging) { dirtSpray(c, 690, 560, t, 1, 1, ['#8c6038', '#6a4426', '#b08050', '#4a2e18'], 5, 46); dirtSpray(c, 694, 610, t + .2, 1, 1, ['#8c6038', '#6a4426', '#b08050'], 6, 36); }
  const caughtNow = t >= .38 && t < 1.30;
  const pawX = (t >= .40 && t < 1.30) ? anchorFoot[0] - 185 : wx + m0[0] - 185;
  const pawY = HFLOOR + 8 - (wp.rear || 0) * 70;
  const drawW = () => { c.save(); drawLion(c, wx, wgy, HWS, wp); c.restore(); hookPaw(c, pawX, pawY, 1.05, t, t > .4 ? 1 : .6); };
  if (!caughtNow) drawW();
  // ---- stick ----
  const ghosts = [];
  if (st.a === 'hdig' || st.a === 'cdig' || st.a === 'caught') for (let k = 1; k <= 3; k++) ghosts.push({ p: hookPose(st.a, t - k / 60), col: '#d0102a', a: .55 - k * .14, legs: st.a === 'caught' });
  drawStick(c, sx, HFLOOR, pose, { scale: HSS, face: st.a === 'bkick' ? 'determined' : 'scared', wounds: true, bloodHead: true, stripes: '#d0102a', ghosts, t, w: 5 });
  if (caughtNow) drawW();
  // ---- fx ----
  const foot = footAt(sx, pose);
  const bite = [foot[0], foot[1]];
  bloodFX(c, bite[0], bite[1], .40, t, { n: 40, seed: 11, ang: -2.2, spread: 2.6, spd: 520, size: 5, floor: HFLOOR + 8 });
  impact(c, bite[0], bite[1], t - .40, 2.2, '#ffffff', .45);
  for (let k = 0; k < 6; k++) bloodFX(c, bite[0] + 6, bite[1] - 6, .55 + k * .13, t, { n: 10, seed: 30 + k, ang: -1.6 + (k % 2 ? .6 : -.6), spread: 1.6, spd: 360, size: 4, floor: HFLOOR + 8, life: .3 });
  // pull free: big spray up-right
  if (t >= 1.30) { const p0 = footAt(lerp(HSX - 30, HSX + 4, .2), hookPose('stumble', 1.3)); bloodFX(c, p0[0] - 30, p0[1], 1.30, t, { n: 44, seed: 77, ang: -1.2, spread: 1.9, spd: 640, size: 5, floor: HFLOOR + 8, life: .5 }); }
  // roar: saliva + blood spray from the mouth
  if (t >= 1.5) { const mp = lionHeadPt(wx, wgy, HWS, wp, 62, 12); bloodFX(c, mp[0], mp[1], 1.50, t, { n: 26, seed: 91, ang: -.4, spread: 1.4, spd: 420, size: 3.6, floor: HFLOOR + 8, life: .4 }); }
  // kick on the nose
  if (t >= 1.86) { const np = lionHeadPt(wx, wgy, HWS, wp, 88, -10); impact(c, np[0], np[1], t - 1.89, 2.4, '#ffffff', .4); bloodFX(c, np[0], np[1], 1.89, t, { n: 30, seed: 123, ang: Math.PI + .3, spread: 2.2, spd: 460, size: 4.5, floor: HFLOOR + 8, life: .35 }); }
  // lightning flashes (start, flicker, roar)
  const fl = Math.max(t < .14 ? 1 - t / .14 : 0, t > .2 && t < .27 ? .6 * Math.sin((t - .2) / .07 * Math.PI) : 0, t > 1.46 && t < 1.62 ? (1 - (t - 1.46) / .16) * (.7 + .3 * Math.sin(t * 90)) : 0);
  if (fl > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = fl; c.drawImage(HOOK_BOLT, 0, 0, 720, 860); c.fillStyle = `rgba(120,150,255,${.16 * fl})`; c.fillRect(0, 0, 720, 800); c.restore(); }
  // foreground silhouettes
  c.drawImage(HOOK_FG, 0, 0, 720, 860);
  if (redA > 0) { c.fillStyle = `rgba(200,0,24,${redA})`; c.fillRect(0, 0, 720, 800); }
  if (t > 1.25 && t < 1.42) { c.fillStyle = `rgba(255,40,70,${.45 * (1 - Math.abs(t - 1.28) / .14)})`; c.fillRect(0, 0, 720, 800); }
  if (t > 1.87 && t < 2.0) { c.fillStyle = `rgba(255,255,255,${.3 * (1 - (t - 1.87) / .13)})`; c.fillRect(0, 0, 720, 800); }
  c.restore();
  // ---- screen-space finishing ----
  // vignette + fade to black (no frame)
  let vg = c.createRadialGradient(360, 620, 200, 360, 620, 640); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(.7, 'rgba(0,0,0,.35)'); vg.addColorStop(1, 'rgba(0,0,0,.95)');
  c.fillStyle = vg; c.fillRect(0, 0, W, H);
  vg = c.createLinearGradient(0, 120, 0, 330); vg.addColorStop(0, 'rgba(0,0,0,1)'); vg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = vg; c.fillRect(0, 0, W, 330);
  vg = c.createLinearGradient(0, 900, 0, 1080); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,1)'); c.fillStyle = vg; c.fillRect(0, 900, W, H - 900);
  // short shouted caption
  if (t > .46 && t < 1.28) { const k = easeBack(clamp((t - .46) / .12)); c.save(); c.translate(520, 400); c.rotate(-.05); c.scale(k, k); c.font = '60px Anton'; c.lineJoin = 'round'; c.lineWidth = 10; c.strokeStyle = '#000'; c.textAlign = 'center'; c.strokeText('LET GO!!!', 0, 0); c.fillStyle = '#ff2a3c'; c.fillText('LET GO!!!', 0, 0); c.restore(); }
}
