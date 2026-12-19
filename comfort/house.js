'use strict';
// Night house cross-section: rooms side by side, attic truss on top, rain outside.
// World units: floor line y=0, ceiling y=-300. Rooms are 440 wide.
const H = { x0: -210, x1: 2430, ceil: -300, slabT: -318, atticTop: -412, roof: -430, floorBand: -16, slabB: 18, street: 30 };
const ROOMS = [
  { x0: -210, x1: 230, wall: [40, 42, 88], lamp: [10, [190, 200, 255], .16] },     // bedroom
  { x0: 230, x1: 670, wall: [46, 42, 86], lamp: [450, [200, 190, 255], .14] },     // living room
  { x0: 670, x1: 1110, wall: [74, 76, 86], lamp: [880, [255, 236, 200], .2] },   // gym
  { x0: 1110, x1: 1550, wall: [86, 108, 148], lamp: [1330, [210, 230, 255], .3] }, // bathroom
  { x0: 1550, x1: 1990, wall: [84, 78, 76], lamp: [1770, [255, 225, 190], .22] },  // kitchen
  { x0: 1990, x1: 2430, wall: [88, 70, 70], lamp: [2210, [255, 200, 160], .2] },  // lounge
];
const PARTS = [230, 670, 1110, 1550, 1990];
const FY = -7; // feet line inside

function drawSky(c, t) {
  const g = c.createLinearGradient(0, 0, 0, 1280);
  g.addColorStop(0, '#05060a'); g.addColorStop(.5, '#0b0c14'); g.addColorStop(1, '#101018');
  c.fillStyle = g; c.fillRect(0, 0, 720, 1280);
}

// city far behind (only right of the house matters)
function drawCity(c, t, camX) {
  // horizon glow
  const hx0 = 2380;
  const g = c.createLinearGradient(0, -420, 0, H.street);
  g.addColorStop(0, 'rgba(40,20,60,0)'); g.addColorStop(.55, 'rgba(96,40,96,.55)'); g.addColorStop(.85, 'rgba(170,70,110,.55)'); g.addColorStop(1, 'rgba(60,24,50,.6)');
  c.fillStyle = g; c.fillRect(hx0, -420, 2400, H.street + 420);
  const r = rng(91);
  let x = 2470;
  while (x < 4600) {
    const w = 60 + r() * 120, h = 120 + r() * 330, top = H.street - 10 - h;
    c.fillStyle = r() < .5 ? '#15121f' : '#1b1726';
    c.fillRect(x, top, w, h + 10);
    // lit windows
    for (let yy = top + 14; yy < H.street - 20; yy += 18) for (let xx = x + 8; xx < x + w - 8; xx += 14) {
      if (hash2(xx * .7, yy * 1.3) > .86) { c.fillStyle = `rgba(255,${190 + 40 * hash(xx)},${120 + 50 * hash(yy)},.55)`; c.fillRect(xx, yy, 5, 7); }
    }
    x += w + 6 + r() * 30;
  }
}

function roomLight(c, R) {
  const [lx, col, a] = R.lamp;
  const g = c.createRadialGradient(lx, H.ceil + 30, 10, lx, H.ceil + 120, 360);
  g.addColorStop(0, rgb(col, a)); g.addColorStop(1, rgb(col, 0));
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(R.x0, H.ceil, R.x1 - R.x0, -H.ceil); c.restore();
}

function drawRoomsBack(c, t, camX, vis) {
  for (const R of ROOMS) {
    if (R.x1 < vis[0] || R.x0 > vis[1]) continue;
    const g = c.createLinearGradient(0, H.ceil, 0, 0);
    g.addColorStop(0, rgb(mix(R.wall, [0, 0, 0], .25))); g.addColorStop(.45, rgb(R.wall)); g.addColorStop(1, rgb(mix(R.wall, [0, 0, 0], .2)));
    c.fillStyle = g; c.fillRect(R.x0, H.ceil, R.x1 - R.x0, -H.ceil);
  }
  // gym: right part blue tiles; bathroom tile grid; lounge wainscot
  if (vis[1] > 940 && vis[0] < 1110) { c.fillStyle = '#3e5378'; c.fillRect(1000, H.ceil, 110, -H.ceil); tiles(c, 1000, 1110, H.ceil, 0, 22, 'rgba(150,180,230,.16)'); }
  if (vis[1] > 1110 && vis[0] < 1550) tiles(c, 1110, 1550, H.ceil, 0, 26, 'rgba(200,225,255,.13)');
  if (vis[1] > 1550 && vis[0] < 1990) { c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(1550, -110, 440, 110); c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(1550, -112, 440, 3); }
  if (vis[1] > 1990 && vis[0] < 2430) { c.fillStyle = 'rgba(40,20,20,.25)'; c.fillRect(1990, -96, 440, 96); c.fillStyle = 'rgba(255,220,200,.08)'; c.fillRect(1990, -98, 440, 3); }
  for (const R of ROOMS) if (!(R.x1 < vis[0] || R.x0 > vis[1])) roomLight(c, R);
  // floor band (seen from the side, slight depth)
  for (const R of ROOMS) {
    if (R.x1 < vis[0] || R.x0 > vis[1]) continue;
    const fc = mix(R.wall, [8, 8, 14], .62);
    c.fillStyle = rgb(fc); c.fillRect(R.x0, H.floorBand, R.x1 - R.x0, -H.floorBand);
    c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(R.x0, H.floorBand, R.x1 - R.x0, 2);
  }
}
function tiles(c, x0, x1, y0, y1, s, col) {
  c.strokeStyle = col; c.lineWidth = 1.2; c.beginPath();
  for (let x = x0; x <= x1; x += s) { c.moveTo(x, y0); c.lineTo(x, y1); }
  for (let y = y1; y >= y0; y -= s) { c.moveTo(x0, y); c.lineTo(x1, y); }
  c.stroke();
}

// back-wall doors next to each partition (left side of it); open = 0..1
function drawDoor(c, x, open, col = [156, 104, 64]) {
  const w = 60, h = 186, y0 = -h - 4;
  c.fillStyle = '#121218'; c.fillRect(x - 3, y0 - 3, w + 6, h + 3);
  if (open > 0) { c.fillStyle = 'rgba(6,6,10,.92)'; c.fillRect(x, y0, w, h); }
  const ow = w * (1 - .72 * open), sk = 10 * open;
  c.fillStyle = rgb(col);
  c.beginPath(); c.moveTo(x, y0); c.lineTo(x + ow, y0 - sk); c.lineTo(x + ow, y0 + h + sk * .3); c.lineTo(x, y0 + h); c.closePath(); c.fill();
  c.strokeStyle = rgb(mix(col, [0, 0, 0], .45)); c.lineWidth = 2; c.stroke();
  if (open < .6) {
    c.strokeStyle = rgb(mix(col, [0, 0, 0], .25)); c.lineWidth = 1.6;
    rr(c, x + 8 * (1 - open), y0 + 12, ow - 16 * (1 - open), 64, 3); c.stroke();
    rr(c, x + 8 * (1 - open), y0 + 92, ow - 16 * (1 - open), 82, 3); c.stroke();
    c.fillStyle = '#e8d6a0'; c.beginPath(); c.arc(x + ow - 9, y0 + 98, 3.2, 0, 7); c.fill();
  }
}

function drawStructure(c, t, vis, frontDoorOpen) {
  // partitions: pillar from ceiling down to lintel
  for (const p of PARTS) {
    if (p < vis[0] - 40 || p > vis[1] + 40) continue;
    c.fillStyle = '#3a3c46'; c.fillRect(p - 7, H.ceil, 14, 98);
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(p + 3, H.ceil, 4, 98);
    c.fillStyle = '#4a4c58'; c.fillRect(p - 9, H.ceil + 92, 18, 7);
  }
  // ceiling slab
  c.fillStyle = '#4a4c56'; c.fillRect(H.x0 - 16, H.slabT, H.x1 - H.x0 + 32, H.ceil - H.slabT);
  c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(H.x0 - 16, H.slabT, H.x1 - H.x0 + 32, 2);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(H.x0 - 16, H.ceil - 3, H.x1 - H.x0 + 32, 3);
  // attic
  c.fillStyle = '#25262d'; c.fillRect(H.x0, H.atticTop, H.x1 - H.x0, H.slabT - H.atticTop);
  c.save(); c.beginPath(); c.rect(H.x0, H.atticTop, H.x1 - H.x0, H.slabT - H.atticTop); c.clip();
  c.strokeStyle = '#34353e'; c.lineWidth = 5; c.lineJoin = 'miter'; c.beginPath();
  for (let x = H.x0 - 20; x < H.x1 + 120; x += 120) { c.moveTo(x, H.slabT); c.lineTo(x + 60, H.atticTop + 6); c.lineTo(x + 120, H.slabT); }
  c.stroke();
  c.strokeStyle = '#2e2f37'; c.lineWidth = 4; c.beginPath(); c.moveTo(H.x0, H.atticTop + 8); c.lineTo(H.x1, H.atticTop + 8); c.stroke();
  c.restore();
  // roof
  c.fillStyle = '#3c3e47'; c.fillRect(H.x0 - 26, H.roof, H.x1 - H.x0 + 52, H.atticTop - H.roof);
  c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(H.x0 - 26, H.roof, H.x1 - H.x0 + 52, 2);
  // chimney above the lounge
  c.fillStyle = '#34363e'; c.fillRect(2170, H.roof - 86, 50, 86); c.fillStyle = '#41434c'; c.fillRect(2164, H.roof - 92, 62, 9);
  // outer walls
  for (const x of [H.x0 - 16, H.x1]) { c.fillStyle = '#41434d'; c.fillRect(x, H.roof, 16, -H.roof + H.slabB); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x + 11, H.roof, 5, -H.roof); }
  // front door hole in right wall
  c.fillStyle = frontDoorOpen > 0 ? '#0c0b10' : '#41434d'; c.fillRect(H.x1, -196, 16, 196);
  // floor slab
  c.fillStyle = '#4c4e58'; c.fillRect(H.x0 - 16, 0, H.x1 - H.x0 + 32, H.slabB);
  c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(H.x0 - 16, 0, H.x1 - H.x0 + 32, 2);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(H.x0 - 16, H.slabB - 4, H.x1 - H.x0 + 32, 4);
}

function drawGround(c, t, vis) {
  // dark wet ground under the house and outside
  c.fillStyle = '#17171c'; c.fillRect(vis[0] - 50, H.slabB, vis[1] - vis[0] + 100, 1400);
  // street outside, slightly lower
  c.fillStyle = '#1b1a22'; c.fillRect(H.x1 + 16, H.street, 3000, 1400);
  c.fillStyle = 'rgba(200,170,220,.06)'; c.fillRect(H.x1 + 16, H.street, 3000, 2);
  // porch + steps
  c.fillStyle = '#4c4e58'; c.fillRect(H.x1, 0, 64, H.slabB);
  c.fillStyle = '#44464f'; c.fillRect(H.x1 + 64, 10, 22, H.street - 10); c.fillRect(H.x1 + 86, 20, 22, H.street - 20);
  c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(H.x1, 0, 64, 2); c.fillRect(H.x1 + 64, 10, 22, 2); c.fillRect(H.x1 + 86, 20, 22, 2);
  // puddle reflections of room lights
  for (const R of ROOMS) {
    if (R.x1 < vis[0] || R.x0 > vis[1]) continue;
    const g = c.createLinearGradient(0, H.slabB, 0, H.slabB + 80);
    g.addColorStop(0, rgb(R.lamp[1], .05)); g.addColorStop(1, rgb(R.lamp[1], 0));
    c.fillStyle = g; c.fillRect(R.x0 + 30, H.slabB, R.x1 - R.x0 - 60, 80);
  }
  // splash dots
  for (let i = 0; i < 40; i++) {
    const x = vis[0] + hash(i * 3.3) * (vis[1] - vis[0]), ph = (t * 1.7 + hash(i * 7.1)) % 1, y = H.slabB + 30 + hash(i * 5.7) * 260;
    c.strokeStyle = `rgba(170,175,200,${.18 * (1 - ph)})`; c.lineWidth = 1.2;
    c.beginPath(); c.ellipse(x, y, 3 + ph * 12, 1 + ph * 3, 0, 0, 7); c.stroke();
  }
}

function drawStreetLamp(c, x, t, on = 1) {
  const top = -330;
  c.fillStyle = '#26262e'; c.fillRect(x - 4, top, 8, H.street - top);
  c.fillRect(x - 46, top, 46, 6);
  c.fillStyle = '#33333c'; c.beginPath(); c.moveTo(x - 58, top + 4); c.lineTo(x - 34, top + 4); c.lineTo(x - 38, top + 16); c.lineTo(x - 54, top + 16); c.closePath(); c.fill();
  c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(x - 46, top + 14, 2, x - 46, top + 14, 90); g.addColorStop(0, `rgba(255,190,110,${.75 * on})`); g.addColorStop(1, 'rgba(255,170,90,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x - 46, top + 14, 90, 0, 7); c.fill();
  const cg = c.createLinearGradient(0, top + 16, 0, H.street); cg.addColorStop(0, `rgba(255,180,100,${.2 * on})`); cg.addColorStop(1, 'rgba(255,170,90,0.02)');
  c.fillStyle = cg; c.beginPath(); c.moveTo(x - 56, top + 16); c.lineTo(x - 36, top + 16); c.lineTo(x + 40, H.street); c.lineTo(x - 132, H.street); c.closePath(); c.fill();
  c.restore();
  c.fillStyle = '#ffd9a0'; c.fillRect(x - 52, top + 14, 12, 3);
}
