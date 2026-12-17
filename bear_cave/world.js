'use strict';
// ---------- layout ----------
const W = 720, H = 1280, K = 1080 / 720;
const LX = 14, LW = 692, LH = 190, GAP = 8, LY0 = 200;
const laneY = i => LY0 + i * (LH + GAP);
const GR = 172;            // lane-local floor y
const PXM = 40;            // world px per meter
const DIG0 = 170;          // world x of the dig face at 0 m
const digFront = m => DIG0 + m * PXM;
const STICK_SX = 420;      // stick screen x inside lane
const SS = 1.88;           // stick scale in lanes
const WS = 0.72;           // bear scale in lanes
const DEN_X = -40;         // where the bear sleeps (world x of its chest)
const M = m => DIG0 + m * PXM; // meters -> world x

// ---------- palettes ----------
const PAL = {
  dirt: { solid: [116, 78, 48], solid2: [92, 60, 36], strata: [140, 98, 62], back: [58, 40, 28], back2: [38, 26, 18], rim: [176, 128, 82] },
  meat: { solid: [138, 92, 38], solid2: [108, 70, 28], strata: [196, 142, 48], back: [78, 52, 22], back2: [50, 32, 14], rim: [236, 184, 80] },
  pups: { solid: [128, 92, 54], solid2: [100, 70, 40], strata: [160, 120, 72], back: [92, 66, 36], back2: [60, 42, 22], rim: [220, 170, 100] },
  ice: { solid: [150, 186, 220], solid2: [112, 150, 192], strata: [200, 226, 246], back: [40, 64, 104], back2: [24, 38, 70], rim: [220, 240, 255] },
};
function zoneMix(wx) {
  const m = (wx - DIG0) / PXM;
  // weights
  const meat = smooth(18, 21, m) * (1 - smooth(29, 32, m));
  const pups = smooth(31, 33, m) * (1 - smooth(42, 44, m));
  const ice = smooth(54, 62, m);
  return { meat, pups, ice };
}
function palAt(wx, key) {
  const z = zoneMix(wx);
  let c = PAL.dirt[key];
  c = mix(c, PAL.meat[key], z.meat);
  c = mix(c, PAL.pups[key], z.pups);
  c = mix(c, PAL.ice[key], z.ice);
  return c;
}
const ceilY = wx => 22 + Math.sin(wx * .021) * 5 + Math.sin(wx * .057) * 3 - zoneMix(wx).pups * 12 - (wx < DIG0 - 20 ? 10 : 0);
const floorY = wx => GR + 4 + Math.sin(wx * .033) * 2;

// ---------- world background for one lane ----------
// c is translated to lane origin, clipped. camX = world x at screen 0. front = dig face world x.
function drawWorld(c, camX, front, laneIdx, t, opt = {}) {
  const x0 = camX, x1 = camX + LW;
  const STEP = 16;
  // 1) solid material everywhere
  for (let x = Math.floor(x0 / STEP) * STEP; x < x1 + STEP; x += STEP) {
    const sx = x - camX;
    const g = c.createLinearGradient(0, 0, 0, LH);
    g.addColorStop(0, rgb(palAt(x, 'solid2'))); g.addColorStop(.5, rgb(palAt(x, 'solid'))); g.addColorStop(1, rgb(palAt(x, 'solid2')));
    c.fillStyle = g; c.fillRect(sx - .5, 0, STEP + 1, LH);
  }
  // strata (wavy horizontal bands)
  for (let b = 0; b < 6; b++) {
    const by = 14 + b * 30;
    c.beginPath();
    for (let x = Math.floor(x0 / STEP) * STEP; x < x1 + STEP; x += STEP) {
      const y = by + Math.sin(x * .013 + b * 2) * 6 + Math.sin(x * .041 + b) * 2;
      x === Math.floor(x0 / STEP) * STEP ? c.moveTo(x - camX, y) : c.lineTo(x - camX, y);
    }
    c.strokeStyle = rgb(palAt(camX + LW * .7, 'strata'), .35); c.lineWidth = 3; c.stroke();
  }
  // embedded stones / items (cells)
  const CELL = 50;
  for (let ci = Math.floor((x0 - 80) / CELL); ci <= Math.floor((x1 + 80) / CELL); ci++) {
    const h1 = hash2(ci, 3), h2 = hash2(ci, 7), h3 = hash2(ci, 11);
    const wx = ci * CELL + h1 * CELL, sy = 16 + h2 * (LH - 34);
    const z = zoneMix(wx);
    const sx = wx - camX;
    if (z.ice > .5) {
      if (h3 < .45) { c.save(); c.translate(sx, sy); c.rotate((h1 - .5) * .8); c.fillStyle = 'rgba(150,230,255,.85)'; c.strokeStyle = 'rgba(230,250,255,.9)'; c.lineWidth = 1.2; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(-5 + k * 5, 4); c.lineTo(-2 + k * 5, -10 - k * 3 - h2 * 6); c.lineTo(1 + k * 5, 4); c.closePath(); c.fill(); c.stroke(); } c.restore(); }
      else if (h3 < .6) { c.fillStyle = 'rgba(240,250,255,.6)'; c.beginPath(); c.ellipse(sx, sy, 8 + h1 * 10, 3, 0, 0, 7); c.fill(); }
      else if (h3 < .72) bigBone(c, sx, sy, .55 + h1 * .3, h2 * 3, '#dfeefa');
      else if (h3 < .8) bigSkull(c, sx, sy, .75, h2 - .5, '#e2f0fb');
    } else {
      if (h3 < .28) { c.fillStyle = rgb(mix(palAt(wx, 'solid2'), [0, 0, 0], .4), .95); c.beginPath(); c.ellipse(sx + 1, sy + 1.5, 6 + h1 * 8, 4 + h2 * 4, h3 * 3, 0, 7); c.fill(); c.fillStyle = rgb(mix(palAt(wx, 'solid2'), [0, 0, 0], .25), 1); c.beginPath(); c.ellipse(sx, sy, 5 + h1 * 7, 3.5 + h2 * 4, h3 * 3, 0, 7); c.fill(); c.fillStyle = rgb(palAt(wx, 'strata'), .55); c.beginPath(); c.ellipse(sx - 1.5, sy - 1.5, 2.5 + h1 * 3, 1.5, h3 * 3, 0, 7); c.fill(); }
      else if (h3 < .47) bigBone(c, sx, sy, .75 + h1 * .4, h2 * 3);
      else if (h3 < .55) ribcage(c, sx, sy - 8, .8 + h1 * .25, (h2 - .5) * .8);
      else if (h3 < .63) bigSkull(c, sx, sy, .95 + h1 * .3, (h2 - .5) * .8);
      else if (h3 < .69) { c.strokeStyle = rgb(mix(palAt(wx, 'solid2'), [0, 0, 0], .45), .85); c.lineWidth = 2.2; c.beginPath(); c.moveTo(sx, sy - 20); c.quadraticCurveTo(sx + 10, sy, sx - 4, sy + 18); c.moveTo(sx + 3, sy - 4); c.lineTo(sx + 12, sy + 4); c.stroke(); }
      if (z.meat > .5 && h3 > .7) drawMeat(c, sx, sy, h1, h2);
    }
  }
  // a full skeleton fossil every few cells
  for (let ci = Math.floor((x0 - 200) / 230); ci <= Math.floor((x1 + 200) / 230); ci++) {
    const h1 = hash2(ci, 91), h2 = hash2(ci, 93);
    if (h1 > .55) continue;
    const wx = ci * 230 + h2 * 120; if (zoneMix(wx).ice > .5) continue;
    drawSkeleton(c, wx - camX, 40 + hash2(ci, 95) * 100, 1.0 + h1 * .5, (h2 - .5) * .5, ci % 2 ? 1 : -1);
  }
  // 2) hollow tunnel (dug) — back wall where wx < front
  const fsx = front - camX;
  if (fsx > -40) {
    c.save();
    c.beginPath();
    const xs = Math.floor(x0 / STEP) * STEP;
    c.moveTo(xs - camX - 20, floorY(xs));
    for (let x = xs; x <= Math.min(front, x1 + STEP); x += STEP) c.lineTo(x - camX, ceilY(x));
    // rounded dig face
    const cy = ceilY(front), fy = floorY(front);
    c.lineTo(fsx, cy);
    c.bezierCurveTo(fsx + 26, cy + 20, fsx + 26, fy - 20, fsx, fy);
    for (let x = Math.min(front, x1 + STEP); x >= xs; x -= STEP) c.lineTo(x - camX, floorY(x));
    c.closePath();
    c.save(); c.clip();
    for (let x = xs; x < Math.min(front + 40, x1 + STEP); x += STEP) {
      const g = c.createLinearGradient(0, 0, 0, LH);
      g.addColorStop(0, rgb(palAt(x, 'back2'))); g.addColorStop(.55, rgb(palAt(x, 'back'))); g.addColorStop(1, rgb(palAt(x, 'back2')));
      c.fillStyle = g; c.fillRect(x - camX - .5, 0, STEP + 1, LH);
    }
    // back wall texture: pick marks / scratches
    for (let ci = Math.floor(x0 / 40); ci <= Math.floor(Math.min(front, x1) / 40); ci++) {
      const h1 = hash2(ci, 21), h2 = hash2(ci, 23);
      const sx = ci * 40 + h1 * 30 - camX, sy = 40 + h2 * 100;
      c.strokeStyle = rgb(mix(palAt(ci * 40, 'back'), [255, 255, 255], .12), .5); c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + 8, sy + 10); c.moveTo(sx + 5, sy - 2); c.lineTo(sx + 13, sy + 8); c.stroke();
    }
    // faded fossils in the back wall
    for (let ci = Math.floor(x0 / 140); ci <= Math.floor(Math.min(front, x1) / 140); ci++) {
      const h1 = hash2(ci, 61), h2 = hash2(ci, 63), sx = ci * 140 + h1 * 80 - camX, sy = 50 + h2 * 70;
      c.globalAlpha = .55;
      if (h1 < .35) ribcage(c, sx, sy, .85, (h2 - .5) * .6, '#cdbfa6'); else if (h1 < .6) bigBone(c, sx, sy + 10, .9, h2 * 3, '#cdbfa6'); else if (h1 < .75) bigSkull(c, sx, sy, 1.05, 0, '#d0c4ad');
      c.globalAlpha = 1;
    }
    c.restore();
    // rim around tunnel (lighter edge) + shadow
    c.strokeStyle = rgb(palAt(Math.min(front, camX + LW), 'rim'), .8); c.lineWidth = 3; c.stroke();
    c.restore();
    // dig face shading (crumbly edge)
    if (fsx < LW + 30) {
      c.save(); c.strokeStyle = rgb(mix(palAt(front + 20, 'solid2'), [0, 0, 0], .3), .9); c.lineWidth = 5;
      c.beginPath(); c.moveTo(fsx, ceilY(front)); c.bezierCurveTo(fsx + 26, ceilY(front) + 20, fsx + 26, floorY(front) - 20, fsx, floorY(front)); c.stroke();
      c.fillStyle = rgb(palAt(front + 20, 'strata'), .8);
      for (let k = 0; k < 7; k++) { const yy = ceilY(front) + 12 + k * 20; const xx = fsx + 18 * Math.sin(Math.PI * (yy - ceilY(front)) / (floorY(front) - ceilY(front))) + 2; c.beginPath(); c.arc(xx, yy, 2 + hash2(k, Math.floor(front / 30)) * 2.5, 0, 7); c.fill(); }
      c.restore();
    }
  }
  // 3) zone features in the tunnel (back layer)
  drawZoneFeatures(c, camX, front, laneIdx, t, opt);
  for (let ci = Math.floor(x0 / 70); ci <= Math.floor(Math.min(front - 20, x1) / 70); ci++) {
    const h1 = hash2(ci, 71), h2 = hash2(ci, 73), wx = ci * 70 + h1 * 40; if (wx > front - 20) continue;
    const sx = wx - camX, ice = zoneMix(wx).ice > .5;
    if (h2 < .35) bigBone(c, sx, GR + 3, .8, (h1 - .5) * .6, ice ? '#dfeefa' : '#e9dfcb');
    else if (h2 < .45) bigSkull(c, sx, GR - 5, .95, (h1 - .5) * .5, ice ? '#e2f0fb' : '#ece3d2');
    else if (h2 < .52) ribcage(c, sx, GR - 14, .7, .05, ice ? '#dfeefa' : '#e6dccb');
    else if (h2 < .75) { c.fillStyle = rgb(mix(palAt(wx, 'solid2'), [0, 0, 0], .3)); c.beginPath(); c.ellipse(sx, GR + 3, 4 + h1 * 6, 3 + h1 * 2, 0, 0, 7); c.fill(); }
  }
  // floor debris line
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, GR + 4, LW, LH - GR);
}
function drawSkeleton(c, x, y, s, a, dir) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s * dir, s); c.lineCap = 'round';
  for (const [w, col] of [[6, 'rgba(25,14,6,.75)'], [3.4, '#e3d8c3']]) {
    c.strokeStyle = col; c.lineWidth = w;
    c.beginPath(); c.moveTo(-40, 0); c.quadraticCurveTo(-5, -8, 28, -2); c.stroke();
    for (let k = 0; k < 5; k++) { const rx = -14 + k * 7; c.beginPath(); c.moveTo(rx, -4); c.quadraticCurveTo(rx + 6, 8, rx + 1, 16 - Math.abs(k - 2) * 2); c.stroke(); }
    c.beginPath(); c.moveTo(-34, 0); c.lineTo(-42, 18); c.lineTo(-36, 30); c.moveTo(-28, 0); c.lineTo(-22, 18); c.lineTo(-30, 30); c.moveTo(14, 4); c.lineTo(18, 20); c.lineTo(12, 30); c.stroke();
    c.beginPath(); c.moveTo(-40, 0); c.quadraticCurveTo(-52, 4, -58, 14); c.stroke();
  }
  c.restore();
  bigSkull(c, x + 34 * s * dir * Math.cos(a), y + 34 * s * Math.sin(a) - 2 * s, .8 * s, a * .5);
}
function drawBone(c, x, y, s, a) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
  c.strokeStyle = '#e6dccb'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-9, 0); c.lineTo(9, 0); c.stroke();
  c.fillStyle = '#e6dccb'; for (const sx of [-9, 9]) for (const sy of [-2, 2]) { c.beginPath(); c.arc(sx, sy, 2.4, 0, 7); c.fill(); }
  c.restore();
}
function drawSkull(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#ece3d2';
  c.beginPath(); c.arc(0, 0, 8, 0, 7); c.fill(); c.fillRect(-4.5, 4, 9, 6);
  c.fillStyle = '#1a120d'; c.beginPath(); c.arc(-3, 0, 2.3, 0, 7); c.arc(3, 0, 2.3, 0, 7); c.fill(); c.fillRect(-.6, 5, 1.2, 4); c.restore();
}
function hexPath(c, x, y, r) { c.moveTo(x + r, y); for (let k = 1; k < 6; k++) c.lineTo(x + r * Math.cos(k * Math.PI / 3), y + r * Math.sin(k * Math.PI / 3)); c.closePath(); }
// honeycomb chunk stuck in the dirt
function drawMeat(c, x, y, h1, h2) {
  c.save(); c.translate(x, y); c.rotate((h1 - .5) * 1.2);
  const r = 4.6, cells = [[0, 0], [7.8, 4.5], [7.8, -4.5], [0, 9], [-7.8, 4.5], [-7.8, -4.5], [0, -9]].slice(0, 4 + Math.floor(h2 * 4));
  c.fillStyle = '#e8a21c'; c.strokeStyle = '#6a3e08'; c.lineWidth = 1.6;
  c.beginPath(); for (const [cx, cy] of cells) hexPath(c, cx, cy, r + 1); c.fill(); c.stroke();
  c.fillStyle = '#ffc93a'; c.beginPath(); for (const [cx, cy] of cells) hexPath(c, cx, cy, r - 1.4); c.fill();
  c.fillStyle = 'rgba(255,245,200,.7)'; c.beginPath(); for (const [cx, cy] of cells) c.arc(cx - 1.4, cy - 1.4, 1.1, 0, 7); c.fill();
  c.restore();
}
// honey dripping from the ceiling
function drawHoneyDrip(c, x, y0, len, t, seed) {
  const ph = (t * (.35 + hash2(seed, 3) * .3) + hash2(seed, 4)) % 1;
  const L = len * (.6 + .4 * Math.sin(ph * Math.PI));
  c.fillStyle = '#f2a81c'; c.strokeStyle = 'rgba(90,50,6,.8)'; c.lineWidth = 1;
  c.beginPath(); c.moveTo(x - 5, y0); c.quadraticCurveTo(x - 1.5, y0 + L * .5, x - 2, y0 + L); c.arc(x, y0 + L, 3.4, Math.PI, 0, true); c.quadraticCurveTo(x + 1.5, y0 + L * .5, x + 5, y0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,240,190,.7)'; c.beginPath(); c.arc(x - 1, y0 + L - 1, 1, 0, 7); c.fill();
  // falling drop
  if (ph > .7) { const k = (ph - .7) / .3; c.fillStyle = '#f2a81c'; c.beginPath(); c.ellipse(x, y0 + L + 6 + k * k * 120, 2.4, 3.4, 0, 0, 7); c.fill(); }
}
function drawBeehive(c, x, y, t) {
  c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.6 + x) * .05);
  c.strokeStyle = '#3a2408'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -6); c.lineTo(0, 6); c.stroke();
  for (let k = 0; k < 5; k++) { const ry = 8 + k * 9, rw = 14 + Math.sin((k + .5) / 5 * Math.PI) * 12;
    c.fillStyle = k % 2 ? '#d89a2a' : '#e8b040'; c.strokeStyle = '#5a3608'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(0, ry, rw, 6, 0, 0, 7); c.fill(); c.stroke(); }
  c.fillStyle = '#2a1404'; c.beginPath(); c.ellipse(0, 34, 4.5, 3.5, 0, 0, 7); c.fill();
  // bees
  for (let b = 0; b < 5; b++) { const a = t * (2.4 + b * .3) + b * 1.7, bx = Math.cos(a) * (26 + b * 4), by = 26 + Math.sin(a * 1.3) * 18;
    c.fillStyle = '#ffd23a'; c.strokeStyle = '#1a1004'; c.lineWidth = 1; c.beginPath(); c.ellipse(bx, by, 3.2, 2.2, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = 'rgba(230,245,255,.8)'; c.beginPath(); c.ellipse(bx - 1, by - 3 + Math.sin(t * 60 + b) * .8, 1.8, 2.4, -.4, 0, 7); c.fill(); }
  c.restore();
}
function drawZoneFeatures(c, camX, front, laneIdx, t, opt) {
  const vis = wx => wx > camX - 120 && wx < camX + LW + 120;
  // den start: moonlight crack + nest of straw
  if (vis(DEN_X)) {
    const sx = DEN_X - camX;
    c.save(); c.globalCompositeOperation = 'lighter';
    const lg = c.createLinearGradient(sx + 60, 0, sx + 20, GR); lg.addColorStop(0, 'rgba(150,170,255,.35)'); lg.addColorStop(1, 'rgba(150,170,255,0)');
    c.fillStyle = lg; c.beginPath(); c.moveTo(sx + 40, 0); c.lineTo(sx + 90, 0); c.lineTo(sx + 120, GR); c.lineTo(sx - 30, GR); c.closePath(); c.fill(); c.restore();
    c.strokeStyle = 'rgba(210,170,90,.8)'; c.lineWidth = 1.6;
    for (let k = 0; k < 26; k++) { const a = hash2(k, 5) * 240 - 160; c.beginPath(); c.moveTo(sx + a, GR + 2); c.lineTo(sx + a + 10 - hash2(k, 6) * 20, GR - 4 - hash2(k, 7) * 6); c.stroke(); }
    // cave drawings
    c.strokeStyle = 'rgba(200,90,60,.45)'; c.lineWidth = 1.6;
    const cx = sx + 170, cy = 60;
    c.beginPath(); c.ellipse(cx, cy, 16, 7, 0, 0, 7); c.moveTo(cx + 14, cy - 2); c.lineTo(cx + 24, cy - 8); c.moveTo(cx - 10, cy + 6); c.lineTo(cx - 12, cy + 14); c.moveTo(cx + 8, cy + 6); c.lineTo(cx + 10, cy + 14); c.stroke();
    for (let k = 0; k < 3; k++) { const fx = cx + 40 + k * 12; c.beginPath(); c.arc(fx, cy - 4, 2.5, 0, 7); c.moveTo(fx, cy - 2); c.lineTo(fx, cy + 6); c.moveTo(fx - 4, cy + 2); c.lineTo(fx + 4, cy + 2); c.moveTo(fx, cy + 6); c.lineTo(fx - 3, cy + 12); c.moveTo(fx, cy + 6); c.lineTo(fx + 3, cy + 12); c.stroke(); }
  }
  // honey stash: dripping honey + hives from the tunnel ceiling (only where dug)
  for (let k = 0; k < 9; k++) {
    const wx = M(20.2 + k * 1.15);
    if (!vis(wx) || wx > front - 6) continue;
    if (k === 2 || k === 6) drawBeehive(c, wx - camX, ceilY(wx) - 2, t);
    else drawHoneyDrip(c, wx - camX, ceilY(wx) - 3, 14 + hash2(k, 9) * 22, t, k);
  }
  // cubs den: warm light rays + straw + sleeping cubs
  const pd = M(37);
  if (vis(pd)) {
    const sx = pd - camX;
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 4; k++) { const rx = sx - 120 + k * 80; const lg = c.createLinearGradient(rx, 0, rx - 30, GR); lg.addColorStop(0, 'rgba(255,210,120,.28)'); lg.addColorStop(1, 'rgba(255,210,120,0)'); c.fillStyle = lg; c.beginPath(); c.moveTo(rx, 0); c.lineTo(rx + 24, 0); c.lineTo(rx - 10, GR); c.lineTo(rx - 50, GR); c.closePath(); c.fill(); }
    c.restore();
    c.strokeStyle = 'rgba(230,190,100,.9)'; c.lineWidth = 1.6;
    for (let k = 0; k < 40; k++) { const a = hash2(k, 15) * 340 - 170; c.beginPath(); c.moveTo(sx + a, GR + 3); c.lineTo(sx + a + 12 - hash2(k, 16) * 24, GR - 3 - hash2(k, 17) * 7); c.stroke(); }
  }
  // icicles on ceiling in ice zone
  for (let ci = Math.floor(camX / 34) - 1; ci <= Math.floor((camX + LW) / 34) + 1; ci++) {
    const wx = ci * 34 + hash2(ci, 41) * 20;
    if (zoneMix(wx).ice < .6 || wx > front) continue;
    const L = 10 + hash2(ci, 43) * 22, sx = wx - camX, cy = ceilY(wx) - 2;
    c.fillStyle = 'rgba(210,240,255,.9)'; c.beginPath(); c.moveTo(sx - 5, cy); c.lineTo(sx, cy + L); c.lineTo(sx + 5, cy); c.closePath(); c.fill();
  }
}
// ice wall (block of clear ice between m a..b), cracks 0..1, broken
function drawIceWall(c, camX, a, b, cracks, t) {
  const x0 = M(a) - camX, x1 = M(b) - camX;
  if (x1 < -20 || x0 > LW + 20) return;
  c.save();
  const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, 'rgba(170,225,255,.95)'); g.addColorStop(.5, 'rgba(210,245,255,.95)'); g.addColorStop(1, 'rgba(150,205,245,.95)');
  c.fillStyle = g; c.beginPath(); c.moveTo(x0, 6); c.lineTo(x1, 4); c.lineTo(x1 + 4, LH); c.lineTo(x0 - 4, LH); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; c.stroke();
  // inner frozen thing: big fish skeleton
  c.globalAlpha = .45; c.strokeStyle = '#2a5a8a'; c.lineWidth = 2;
  const fx = (x0 + x1) / 2, fy = 90;
  c.beginPath(); c.moveTo(fx - 26, fy); c.lineTo(fx + 26, fy); for (let k = -3; k <= 3; k++) { c.moveTo(fx + k * 7, fy - 12); c.quadraticCurveTo(fx + k * 7 + 3, fy, fx + k * 7, fy + 12); } c.stroke();
  c.globalAlpha = 1;
  // shine
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0 + 10, 20); c.lineTo(x0 + 30, 50); c.moveTo(x0 + 16, 60); c.lineTo(x0 + 26, 76); c.stroke();
  // cracks
  if (cracks > 0) {
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 1.6;
    const n = Math.floor(cracks * 14);
    for (let k = 0; k < n; k++) {
      let px = x0 + 6, py = 70 + hash2(k, 51) * 60; c.beginPath(); c.moveTo(px, py);
      for (let s = 0; s < 4; s++) { px += 8 + hash2(k, s + 60) * 14 * cracks; py += (hash2(k, s + 70) - .5) * 34; c.lineTo(px, py); }
      c.stroke();
    }
  }
  c.restore();
}
// outdoor finish scene (night forest, moon, aurora)
function drawOutside(c, t, seed) {
  const g = c.createLinearGradient(0, 0, 0, LH); g.addColorStop(0, '#0b1635'); g.addColorStop(.6, '#1d3a6a'); g.addColorStop(1, '#3d5f8f');
  c.fillStyle = g; c.fillRect(0, 0, LW, LH);
  // aurora
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let b = 0; b < 3; b++) {
    c.beginPath();
    for (let x = 0; x <= LW; x += 12) { const y = 40 + b * 14 + Math.sin(x * .012 + t * .8 + b) * 14 + Math.sin(x * .03 + t * 1.3) * 5; x ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.strokeStyle = b === 1 ? 'rgba(120,80,255,.25)' : 'rgba(60,255,170,.28)'; c.lineWidth = 16 - b * 3; c.stroke();
  }
  c.restore();
  // stars
  c.fillStyle = '#fff'; for (let k = 0; k < 40; k++) { c.globalAlpha = .4 + .6 * Math.abs(Math.sin(t * 2 + k)); c.fillRect(hash2(k, seed) * LW, hash2(k, seed + 1) * 90, 1.6, 1.6); } c.globalAlpha = 1;
  // moon
  c.save(); c.shadowColor = '#fff7d0'; c.shadowBlur = 40; c.fillStyle = '#fff5d6'; c.beginPath(); c.arc(LW * .78, 52, 24, 0, 7); c.fill(); c.restore();
  c.fillStyle = 'rgba(200,190,160,.5)'; c.beginPath(); c.arc(LW * .78 - 8, 46, 5, 0, 7); c.arc(LW * .78 + 7, 60, 4, 0, 7); c.fill();
  // mountains
  c.fillStyle = '#26365c'; c.beginPath(); c.moveTo(0, LH); for (let x = 0; x <= LW + 40; x += 40) c.lineTo(x, 110 - hash2(Math.floor(x / 40), seed + 5) * 40); c.lineTo(LW, LH); c.fill();
  // pines
  for (let k = 0; k < 14; k++) { const x = hash2(k, seed + 9) * LW, s = 14 + hash2(k, seed + 10) * 16; c.fillStyle = '#132038'; c.beginPath(); c.moveTo(x, GR - s * 3.2); c.lineTo(x - s, GR); c.lineTo(x + s, GR); c.fill(); }
  // snow ground
  c.fillStyle = '#e8eefc'; c.beginPath(); c.moveTo(0, GR + 2); for (let x = 0; x <= LW; x += 20) c.lineTo(x, GR - 2 + Math.sin(x * .05) * 3); c.lineTo(LW, LH); c.lineTo(0, LH); c.fill();
  // falling snow
  c.fillStyle = 'rgba(255,255,255,.85)'; for (let k = 0; k < 30; k++) { const x = (hash2(k, 31) * LW + t * 20) % LW, y = (hash2(k, 32) * LH + t * (30 + hash2(k, 33) * 30)) % LH; c.beginPath(); c.arc(x, y, 1.4, 0, 7); c.fill(); }
}
