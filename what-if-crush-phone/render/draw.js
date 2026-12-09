// Drawing toolkit: pebble-head characters, backgrounds, props. Original style for the channel.
const { GlobalFonts } = require('@napi-rs/canvas');
const FD = __dirname + '/../../what-if-episode-01/engine/fonts/';
GlobalFonts.registerFromPath(FD + 'Inter-800.ttf', 'Inter800');
GlobalFonts.registerFromPath(FD + 'Inter-700.ttf', 'Inter700');
GlobalFonts.registerFromPath(FD + 'Inter-400.ttf', 'Inter400');
GlobalFonts.registerFromPath(FD + 'Bungee-Regular.ttf', 'Bungee');
GlobalFonts.registerFromPath(FD + 'PatrickHand-Regular.ttf', 'Patrick');

const W = 1920, H = 1080, GY = 930;
const CYAN = '#3FE0FF', CORAL = '#FF6B5A', HEAD = '#232838', HEAD2 = '#141722';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = { out: t => 1 - Math.pow(1 - clamp(t), 3), inout: t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }, back: t => { t = clamp(t); const c = 2.2; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); } };
function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function fillRR(ctx, x, y, w, h, r, c) { rr(ctx, x, y, w, h, r); ctx.fillStyle = c; ctx.fill(); }
function circ(ctx, x, y, r, c) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); }
function ell(ctx, x, y, rx, ry, c, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); }
function line(ctx, x1, y1, x2, y2, c, w) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); }
function text(ctx, s, x, y, { size = 40, font = 'Inter800', color = '#fff', align = 'center', stroke = 0, sc = '#000', base = 'middle', maxW } = {}) {
  ctx.font = `${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = base;
  if (maxW) { const w = ctx.measureText(s).width; if (w > maxW) { ctx.font = `${size * maxW / w}px ${font}`; } }
  if (stroke) { ctx.lineJoin = 'round'; ctx.strokeStyle = sc; ctx.lineWidth = stroke; ctx.strokeText(s, x, y); }
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}
function wrap(ctx, s, maxW, size, font = 'Inter700') {
  ctx.font = `${size}px ${font}`; const words = s.split(' '); const lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}

// ---------------- CAST ----------------
const CH = {
  you: { top: CORAL, sleeve: CORAL, under: '#9AA3B2', pants: '#2E3A55', shoes: '#F4F4F4', hair: 'you', stripe: CYAN, jacket: 1 },
  maya: { top: '#F2B84B', sleeve: '#F2B84B', under: '#F7F1E3', pants: '#3B4A6B', shoes: '#8A5A44', hair: 'maya', cardigan: 1, pin: 1 },
  theo: { top: '#E9EEF5', sleeve: '#E9EEF5', stripes: '#5B7BD5', pants: '#6B5240', shoes: '#E2E2E2', hair: 'beanie', beanie: '#4CC38A', phones: 1 },
  brandon: { top: '#F5F5F5', sleeve: '#C8303A', under: '#C8303A', pants: '#2B2F3A', shoes: '#FFFFFF', hair: 'quiff', letter: 'B' },
  dad: { top: '#5C8FD6', sleeve: '#5C8FD6', pants: '#3A3F4B', shoes: '#3B2A22', hair: 'dad', tie: '#7A2E3B', glasses: 1, stache: 1 },
  dunn: { top: '#8B5E3C', sleeve: '#F0EAD8', under: '#F0EAD8', pants: '#4A4033', shoes: '#2B2018', hair: 'bald', bow: '#C8303A', glasses: 1 },
  okafor: { top: '#2C3550', sleeve: '#2C3550', under: '#F0F0F0', pants: '#2C3550', shoes: '#111', hair: 'short', tie: '#E2B33C' },
  coach: { top: '#D8473A', sleeve: '#D8473A', pants: '#2B2F3A', shoes: '#fff', hair: 'cap', cap: '#1F2A44', whistle: 1 },
  repair: { top: '#3E4A5C', sleeve: '#3E4A5C', under: '#2C3442', pants: '#2B2F3A', shoes: '#111', hair: 'capback', cap: '#E0703E' },
  cashier: { top: '#E86A8D', sleeve: '#E86A8D', pants: '#3B4A6B', shoes: '#fff', hair: 'pony', visor: '#F2B84B' },
  nurse: { top: '#7FCFC0', sleeve: '#7FCFC0', pants: '#7FCFC0', shoes: '#fff', hair: 'bun' },
  c1: { top: '#8E6CCF', sleeve: '#8E6CCF', pants: '#2B3A55', shoes: '#fff', hair: 'short' },
  c2: { top: '#3FA89B', sleeve: '#3FA89B', pants: '#38404F', shoes: '#ddd', hair: 'long', hc: '#6A4028' },
  c3: { top: '#E2B33C', sleeve: '#E2B33C', pants: '#3D5A8C', shoes: '#fff', hair: 'curly' },
  c4: { top: '#E8718D', sleeve: '#E8718D', pants: '#2B3A55', shoes: '#fff', hair: 'pony', hc: '#2A1A14' },
  c5: { top: '#6FA8DC', sleeve: '#6FA8DC', pants: '#4A3A2A', shoes: '#fff', hair: 'buzz' },
  c6: { top: '#B9532A', sleeve: '#B9532A', pants: '#27305C', shoes: '#fff', hair: 'short' },
};

function pebble(ctx, w, h) {
  ctx.beginPath(); ctx.moveTo(0, -h / 2);
  ctx.bezierCurveTo(w * .56, -h / 2, w * .6, h * .08, w * .48, h * .32);
  ctx.bezierCurveTo(w * .36, h * .54, -w * .36, h * .54, -w * .48, h * .32);
  ctx.bezierCurveTo(-w * .6, h * .08, -w * .56, -h / 2, 0, -h / 2); ctx.closePath();
}

// expression table: lid (0..1), brows (angle of inner end, raise), mouth
const EX = {
  n: { lid: .12, bA: 0, bR: 0, m: 'flat' }, h: { lid: .05, bA: -.1, bR: 4, m: 'smile', blush: 1 },
  l: { lid: .3, bA: -.15, bR: 6, m: 'laugh', blush: 1, squint: 1 }, s: { lid: .42, bA: .25, bR: 0, m: 'smirk', asym: 1 },
  x: { lid: 0, bA: -.25, bR: 16, m: 'o', small: 1 }, sad: { lid: .35, bA: -.45, bR: 2, m: 'frown', tear: 0 },
  g: { lid: .3, bA: -.35, bR: 4, m: 'wavy', sweat: 1 }, w: { lid: .15, bA: -.4, bR: 8, m: 'wavy', sweat: 1 },
  a: { lid: .3, bA: .5, bR: -4, m: 'grit' }, d: { lid: .28, bA: .3, bR: -2, m: 'firm' },
  cringe: { lid: .3, bA: -.3, bR: 6, m: 'grit', sweat: 1 }, ooh: { lid: 0, bA: -.2, bR: 12, m: 'o' },
  sadlaugh: { lid: .3, bA: -.45, bR: 4, m: 'smile' },
};

// draw head at (0,0) local; opts: expr, talk (0..1), gaze {x,y}, t, blinkSeed, back
function drawHead(ctx, c, o) {
  const w = 240, h = 220; const e = EX[o.expr] || EX.n;
  // hair behind head
  hairBack(ctx, c, o);
  // head
  pebble(ctx, w, h);
  const g = ctx.createLinearGradient(-60, -110, 40, 110); g.addColorStop(0, '#343A50'); g.addColorStop(1, HEAD2);
  ctx.fillStyle = g; ctx.fill();
  ctx.save(); pebble(ctx, w, h); ctx.clip();
  ctx.globalAlpha = .55; ctx.lineWidth = 7; ctx.strokeStyle = CYAN; pebble(ctx, w - 4, h - 4); ctx.stroke(); ctx.globalAlpha = 1;
  ctx.restore();
  ell(ctx, -55, -62, 46, 24, 'rgba(255,255,255,.16)', -.5);
  ell(ctx, -78, -48, 10, 7, 'rgba(255,255,255,.35)', -.5);
  if (o.back) { hairFront(ctx, c, o); return; }
  // eyes
  const blink = ((o.t * 0.27 + o.seed * 0.37) % 1) < 0.035 ? 1 : 0;
  let lid = Math.max(e.lid, blink); if (o.closed) lid = 1;
  const gx = (o.gaze ? o.gaze.x : 0), gy = (o.gaze ? o.gaze.y : 0);
  for (const s of [-1, 1]) {
    const ex = s * 48 + gx * 6, ey = -6;
    const ry = e.small ? 40 : 37, rx = e.small ? 30 : 31;
    ell(ctx, ex, ey, rx, ry, '#FFFFFF');
    const pr = o.expr === 'x' ? 11 : 15;
    ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2); ctx.clip();
    circ(ctx, ex + gx * 12, ey + gy * 10 + 4, pr, '#0B0D12');
    circ(ctx, ex + gx * 12 - 5, ey + gy * 10 - 2, 5, '#FFFFFF');
    if (lid > 0) {
      let l = lid; if (e.asym && s < 0) l = Math.max(0, l - .25);
      ctx.fillStyle = '#272C3E'; ctx.fillRect(ex - rx - 2, ey - ry - 2, rx * 2 + 4, (ry * 2 + 4) * l);
      if (e.squint) { ctx.fillStyle = '#272C3E'; ctx.fillRect(ex - rx, ey + ry * .35, rx * 2, ry); }
    }
    ctx.restore();
    // brows
    const bA = e.bA * s, br = -58 - e.bR - (e.asym && s < 0 ? 10 : 0);
    ctx.save(); ctx.translate(ex, br); ctx.rotate(bA);
    line(ctx, -24, 0, 24, 0, '#D9E2F2', 9); ctx.restore();
  }
  // cheeks
  if (e.blush || o.blush) { ell(ctx, -88, 34, 22, 11, 'rgba(255,110,120,.45)'); ell(ctx, 88, 34, 22, 11, 'rgba(255,110,120,.45)'); }
  // mouth
  const my = 56; const tk = o.talk || 0;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (tk > 0.06) {
    const oh = 6 + tk * 30, ow = e.m === 'o' ? 18 : 26 + tk * 6;
    ell(ctx, 0, my, ow, oh, '#FFFFFF'); ell(ctx, 0, my + 2, ow - 6, Math.max(2, oh - 6), '#5A1E2A');
    if (oh > 14) ell(ctx, 0, my + oh - 10, ow * .45, 5, '#E5707E');
  } else {
    const m = e.m;
    if (m === 'flat') line(ctx, -16, my, 16, my, '#FFF', 7);
    else if (m === 'firm') line(ctx, -18, my + 2, 18, my - 2, '#FFF', 8);
    else if (m === 'smile') { ctx.beginPath(); ctx.moveTo(-30, my - 6); ctx.quadraticCurveTo(0, my + 30, 30, my - 6); ctx.quadraticCurveTo(0, my + 10, -30, my - 6); ctx.fillStyle = '#FFF'; ctx.fill(); }
    else if (m === 'laugh') { ctx.beginPath(); ctx.moveTo(-36, my - 10); ctx.lineTo(36, my - 10); ctx.quadraticCurveTo(34, my + 40, 0, my + 40); ctx.quadraticCurveTo(-34, my + 40, -36, my - 10); ctx.fillStyle = '#5A1E2A'; ctx.fill(); ctx.fillStyle = '#FFF'; ctx.fillRect(-34, my - 10, 68, 10); ell(ctx, 0, my + 30, 16, 7, '#E5707E'); }
    else if (m === 'smirk') { ctx.beginPath(); ctx.moveTo(-22, my + 4); ctx.quadraticCurveTo(10, my + 12, 30, my - 10); ctx.strokeStyle = '#FFF'; ctx.lineWidth = 7; ctx.stroke(); }
    else if (m === 'o') { ell(ctx, 0, my + 4, 15, 19, '#FFF'); ell(ctx, 0, my + 6, 9, 13, '#5A1E2A'); }
    else if (m === 'frown') { ctx.beginPath(); ctx.moveTo(-24, my + 10); ctx.quadraticCurveTo(0, my - 12, 24, my + 10); ctx.strokeStyle = '#FFF'; ctx.lineWidth = 7; ctx.stroke(); }
    else if (m === 'wavy') { ctx.beginPath(); ctx.moveTo(-26, my); for (let i = 1; i <= 4; i++) ctx.quadraticCurveTo(-26 + i * 13 - 6.5, my + (i % 2 ? -7 : 7), -26 + i * 13, my); ctx.strokeStyle = '#FFF'; ctx.lineWidth = 6; ctx.stroke(); }
    else if (m === 'grit') { fillRR(ctx, -28, my - 9, 56, 20, 6, '#FFF'); line(ctx, -28, my + 1, 28, my + 1, '#272C3E', 3); for (const x of [-14, 0, 14]) line(ctx, x, my - 9, x, my + 11, '#272C3E', 2); }
  }
  if (e.sweat || o.sweat) { ctx.beginPath(); ctx.moveTo(104, -60); ctx.quadraticCurveTo(122, -30, 110, -18); ctx.quadraticCurveTo(94, -26, 104, -60); ctx.fillStyle = '#9FE8FF'; ctx.fill(); }
  if (o.tears) { for (const s of [-1, 1]) { ell(ctx, s * 48, 42 + (o.t * 60 % 40), 6, 9, '#9FE8FF'); } }
  hairFront(ctx, c, o);
}

function hairBack(ctx, c, o) {
  if (c.hair === 'maya') {
    ctx.fillStyle = '#5A3420';
    ctx.beginPath(); ctx.moveTo(-120, -40); ctx.quadraticCurveTo(-150, 60, -120, 130); ctx.quadraticCurveTo(-90, 150, -70, 110); ctx.lineTo(70, 110); ctx.quadraticCurveTo(90, 150, 120, 130); ctx.quadraticCurveTo(150, 60, 120, -40); ctx.closePath(); ctx.fill();
  }
  if (c.hair === 'long') { ctx.fillStyle = c.hc; ctx.beginPath(); ctx.ellipse(0, 20, 135, 150, 0, Math.PI, 0); ctx.lineTo(135, 140); ctx.lineTo(-135, 140); ctx.fill(); }
  if (c.hair === 'pony' && o.back) { ell(ctx, 0, 60, 30, 80, c.hc || '#3A2418'); }
}
function hairFront(ctx, c, o) {
  const k = c.hair;
  if (k === 'you') { ctx.fillStyle = '#3A2A22'; ctx.beginPath(); ctx.moveTo(-80, -88); ctx.quadraticCurveTo(-20, -150, 70, -96); ctx.quadraticCurveTo(30, -120, 10, -100); ctx.quadraticCurveTo(-10, -130, -40, -100); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(10, -108); ctx.quadraticCurveTo(30, -150, 50, -140); ctx.quadraticCurveTo(30, -125, 25, -104); ctx.fill(); }
  if (k === 'maya') {
    ctx.fillStyle = '#5A3420';
    ctx.beginPath(); ctx.moveTo(-122, -10); ctx.quadraticCurveTo(-120, -118, 0, -116); ctx.quadraticCurveTo(120, -118, 122, -10); ctx.quadraticCurveTo(90, -80, 20, -76); ctx.quadraticCurveTo(-20, -70, -60, -92); ctx.quadraticCurveTo(-100, -70, -122, -10); ctx.fill();
    circ(ctx, 10, -138, 48, '#5A3420');
    ctx.save(); ctx.translate(10, -138); ctx.rotate(.6); fillRR(ctx, -60, -6, 120, 12, 4, '#F2C94C'); ctx.fillStyle = '#F7B0A0'; ctx.fillRect(48, -6, 14, 12); ctx.restore();
    if (!o.back && c.pin) { }
  }
  if (k === 'beanie') { ctx.fillStyle = c.beanie; ctx.beginPath(); ctx.moveTo(-122, -40); ctx.quadraticCurveTo(-120, -150, 0, -150); ctx.quadraticCurveTo(120, -150, 122, -40); ctx.closePath(); ctx.fill(); fillRR(ctx, -128, -58, 256, 34, 14, '#3AA373'); circ(ctx, 0, -158, 20, '#3AA373'); }
  if (k === 'quiff') { ctx.fillStyle = '#7A4E2A'; ctx.beginPath(); ctx.moveTo(-100, -70); ctx.quadraticCurveTo(-60, -150, 40, -150); ctx.quadraticCurveTo(120, -150, 100, -60); ctx.quadraticCurveTo(80, -110, 0, -100); ctx.quadraticCurveTo(-60, -96, -100, -70); ctx.fill(); }
  if (k === 'dad' || k === 'bald') { ctx.fillStyle = k === 'dad' ? '#8A8A92' : '#6A6A72'; ell(ctx, -112, -20, 16, 34, ctx.fillStyle); ell(ctx, 112, -20, 16, 34, ctx.fillStyle); if (k === 'dad') { ctx.beginPath(); ctx.moveTo(-90, -80); ctx.quadraticCurveTo(0, -130, 90, -80); ctx.quadraticCurveTo(0, -100, -90, -80); ctx.fill(); } }
  if (k === 'short') { ctx.fillStyle = '#1E1A1A'; ctx.beginPath(); ctx.moveTo(-110, -50); ctx.quadraticCurveTo(-100, -125, 0, -122); ctx.quadraticCurveTo(100, -125, 110, -50); ctx.quadraticCurveTo(60, -95, 0, -92); ctx.quadraticCurveTo(-60, -95, -110, -50); ctx.fill(); }
  if (k === 'curly') { for (let i = 0; i < 9; i++) circ(ctx, -100 + i * 25, -100 - Math.sin(i * 1.3) * 12, 26, '#2A1A14'); }
  if (k === 'buzz') { ctx.fillStyle = '#4A3A30'; ctx.beginPath(); ctx.moveTo(-100, -70); ctx.quadraticCurveTo(0, -128, 100, -70); ctx.quadraticCurveTo(0, -100, -100, -70); ctx.fill(); }
  if (k === 'long') { ctx.fillStyle = c.hc; ctx.beginPath(); ctx.moveTo(-122, 0); ctx.quadraticCurveTo(-120, -118, 0, -116); ctx.quadraticCurveTo(120, -118, 122, 0); ctx.quadraticCurveTo(80, -90, 0, -80); ctx.quadraticCurveTo(-80, -90, -122, 0); ctx.fill(); }
  if (k === 'pony') { ctx.fillStyle = c.hc || '#3A2418'; ctx.beginPath(); ctx.moveTo(-115, -30); ctx.quadraticCurveTo(-110, -122, 0, -118); ctx.quadraticCurveTo(110, -122, 115, -30); ctx.quadraticCurveTo(60, -95, -115, -30); ctx.fill(); if (!o.back) { ell(ctx, 120, -60, 22, 50, ctx.fillStyle, .3); } if (c.visor) { fillRR(ctx, -125, -70, 250, 26, 12, c.visor); ell(ctx, 40, -46, 110, 16, c.visor); } }
  if (k === 'bun') { circ(ctx, 0, -130, 34, '#3A2418'); fillRR(ctx, -60, -120, 120, 34, 10, '#FFFFFF'); }
  if (k === 'cap') { ctx.fillStyle = c.cap; ctx.beginPath(); ctx.moveTo(-118, -48); ctx.quadraticCurveTo(-110, -145, 0, -142); ctx.quadraticCurveTo(110, -145, 118, -48); ctx.closePath(); ctx.fill(); ell(ctx, 70, -48, 100, 18, c.cap); }
  if (k === 'capback') { ctx.fillStyle = c.cap; ctx.beginPath(); ctx.moveTo(-118, -48); ctx.quadraticCurveTo(-110, -145, 0, -142); ctx.quadraticCurveTo(110, -145, 118, -48); ctx.closePath(); ctx.fill(); ell(ctx, -110, -52, 50, 14, c.cap); }
  if (c.phones && !o.back) { ctx.strokeStyle = '#2B2F3A'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(0, 40, 128, Math.PI * .12, Math.PI * .88); ctx.stroke(); fillRR(ctx, -140, 70, 32, 56, 12, '#E84A5F'); fillRR(ctx, 108, 70, 32, 56, 12, '#E84A5F'); }
  if (c.glasses && !o.back) { ctx.strokeStyle = '#E9E2D0'; ctx.lineWidth = 6; for (const s of [-1, 1]) { ctx.beginPath(); ctx.roundRect(s * 48 - 38, -46, 76, 76, 20); ctx.stroke(); } line(ctx, -10, -10, 10, -10, '#E9E2D0', 6); }
  if (c.stache && !o.back) { ctx.fillStyle = '#8A8A92'; ctx.beginPath(); ctx.moveTo(-40, 44); ctx.quadraticCurveTo(0, 22, 40, 44); ctx.quadraticCurveTo(20, 38, 0, 42); ctx.quadraticCurveTo(-20, 38, -40, 44); ctx.fill(); }
}

// pose -> arm angles [upperL, lowerL, upperR, lowerR] (0 = down, + = outward; lower relative)
function armPose(pose, t, talk) {
  const sw = Math.sin(t * 2.2) * .04;
  switch (pose) {
    case 'talk': case 'talkhood': return [.15 + sw, .1, .55 + Math.sin(t * 5) * .25 * (talk > .05 ? 1 : .3), -1.3];
    case 'point': return [.15, .1, 1.45, 0];
    case 'armsup': return [2.5 + Math.sin(t * 7) * .15, .3, 2.5 + Math.sin(t * 7 + 1) * .15, .3];
    case 'phone': case 'hidephone': case 'bedphone': return [.15 + sw, .1, .25, -2.3];
    case 'poke': return [.15, .1, 1.25, -.5 + Math.sin(t * 9) * .2];
    case 'cup': case 'taco': case 'book': case 'paper': case 'trophy': case 'charger': case 'handphone': case 'holdscreen': return [.4, -1.7, .4, -1.7];
    case 'guitar': return [.5, -1.35, .25, -1.0 + Math.sin(t * 10) * .25];
    case 'wave': return [.15, .1, 2.6, .4 * Math.sin(t * 8)];
    case 'knock': return [.15, .1, 1.1, -1.4 + Math.abs(Math.sin(t * 8)) * .5];
    case 'phoneear': case 'talkphone': return [.15, .1, .45, -2.7];
    case 'freeze': return [2.1 + Math.sin(t * 40) * .03, .7, 2.1, .7];
    case 'draw': case 'write': return [.15, .1, .35, -1.4 + Math.sin(t * 6) * .1];
    case 'tie': return [.45, -2.5, .45, -2.5];
    case 'run': return [.9 * Math.sin(t * 12), -1.4, -.9 * Math.sin(t * 12), -1.4];
    case 'walk': return [.3 * Math.sin(t * 6), -.2, -.3 * Math.sin(t * 6), -.2];
    case 'kneel': return [.15, .1, .9, -1.0];
    case 'drop': return [.9, -.4, .9, -.4];
    case 'hood': return [.12, .05, .12, .05];
    default: return [.15 + sw, .1, .15 + sw, .1];
  }
}

// main character draw. x,y = feet position in world. sc scale.
function drawChar(ctx, id, x, y, expr, pose, t, o = {}) {
  const c = Object.assign({}, CH[id] || CH.c1);
  if (id === 'you' && o.crocs) c.shoes = '#6BD36B';
  const sc = o.sc || 1; const talk = o.talk || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  if (o.flip) ctx.scale(-1, 1);
  const back = pose === 'back' || pose === 'sitback';
  const sitting = /^sit|bedsit|bedphone|car/.test(pose) || pose === 'cartalk';
  let hip = -140; let bob = Math.sin(t * 2.2 + (o.seed || 0)) * 3;
  if (pose === 'walk') bob = -Math.abs(Math.sin(t * 6)) * 10;
  if (pose === 'run') bob = -Math.abs(Math.sin(t * 12)) * 18;
  if (sitting) hip = -100;
  if (pose === 'kneel') hip = -90;
  if (pose === 'freeze') { ctx.translate(Math.sin(t * 50) * 3, 0); }
  const lean = pose === 'run' ? .15 : 0;
  // legs
  const legW = 46;
  const legs = (pose === 'sitdesk' || pose === 'sitback' || /car/.test(pose)) ? null : true;
  if (legs) {
    ctx.save(); ctx.translate(0, bob * .3);
    if (sitting) {
      fillRR(ctx, -60, hip - 10, 130, legW, 20, c.pants); fillRR(ctx, 20 + 0, hip - 10, 50, 110, 20, c.pants);
      fillRR(ctx, -70, hip - 10, 50, 110, 20, c.pants);
      ell(ctx, -45, hip + 100, 38, 16, c.shoes); ell(ctx, 45, hip + 100, 38, 16, c.shoes);
    } else if (pose === 'kneel') {
      fillRR(ctx, -60, hip, legW, 90, 20, c.pants); fillRR(ctx, 10, hip, 110, legW, 20, c.pants); fillRR(ctx, 90, hip, legW, 90, 20, c.pants);
      ell(ctx, -38, -6, 36, 15, c.shoes); ell(ctx, 120, -6, 36, 15, c.shoes);
    } else {
      const ph = pose === 'run' ? Math.sin(t * 12) * .7 : pose === 'walk' ? Math.sin(t * 6) * .35 : 0;
      for (const s of [-1, 1]) {
        ctx.save(); ctx.translate(s * 34, hip); ctx.rotate(ph * s);
        fillRR(ctx, -legW / 2, -10, legW, -hip + 4, 20, c.pants);
        ell(ctx, 8, -hip - 2, 40, 17, c.shoes);
        if (c.shoes === '#6BD36B') for (let i = 0; i < 3; i++) circ(ctx, -8 + i * 14, -hip - 6, 3.5, '#2E7A2E');
        ctx.restore();
      }
    }
    ctx.restore();
  }
  // torso
  ctx.save(); ctx.translate(0, hip + bob); ctx.rotate(lean);
  const tw = 170, th = 190;
  const [aL1, aL2, aR1, aR2] = armPose(pose, t, talk);
  const arm = (side, a1, a2, front) => {
    const sx = side * (tw / 2 - 16), sy = -th + 30, L = 82;
    const ex = sx + side * Math.sin(a1) * L, ey = sy + Math.cos(a1) * L;
    const hx = ex + side * Math.sin(a1 + a2) * L, hy = ey + Math.cos(a1 + a2) * L;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = c.sleeve || c.top; ctx.lineWidth = 40;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();
    if (c.stripe) { ctx.strokeStyle = c.stripe; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(sx + side * 4, sy + 10); ctx.lineTo(ex + side * 4, ey); ctx.stroke(); }
    circ(ctx, hx, hy, 23, HEAD); return [hx, hy];
  };
  // back arms first when back view
  const torsoPath = () => { ctx.beginPath(); ctx.moveTo(-tw / 2 + 12, -th); ctx.quadraticCurveTo(-tw / 2 - 6, -th / 2, -tw / 2 + 4, 0); ctx.lineTo(tw / 2 - 4, 0); ctx.quadraticCurveTo(tw / 2 + 6, -th / 2, tw / 2 - 12, -th); ctx.closePath(); };
  torsoPath(); ctx.fillStyle = c.top; ctx.fill();
  if (!back) {
    if (c.jacket) { ctx.fillStyle = c.under; ctx.beginPath(); ctx.moveTo(-28, -th); ctx.lineTo(28, -th); ctx.lineTo(18, 0); ctx.lineTo(-18, 0); ctx.fill(); line(ctx, -tw / 2 + 6, -8, tw / 2 - 6, -8, '#E3584A', 14); if (o.shirt === 'PL') { fillRR(ctx, -26, -140, 52, 70, 10, '#1C2233'); ell(ctx, 0, -105, 14, 22, '#FFC857'); text(ctx, 'PL', 0, -78, { size: 14, color: '#FFC857' }); } }
    if (c.cardigan) { ctx.fillStyle = c.under; ctx.beginPath(); ctx.moveTo(-34, -th); ctx.lineTo(34, -th); ctx.lineTo(22, 0); ctx.lineTo(-22, 0); ctx.fill(); for (let i = 0; i < 4; i++) circ(ctx, 28, -th + 40 + i * 38, 5, '#C98A2A'); ctx.fillStyle = '#E07A3A'; ctx.beginPath(); ctx.moveTo(-60, -150); ctx.lineTo(-50, -168); ctx.lineTo(-44, -150); ctx.lineTo(-36, -168); ctx.lineTo(-30, -146); ctx.quadraticCurveTo(-45, -128, -60, -150); ctx.fill(); }
    if (c.stripes) { ctx.save(); torsoPath(); ctx.clip(); for (let i = 0; i < 6; i++) { ctx.fillStyle = c.stripes; ctx.fillRect(-tw, -th + 20 + i * 34, tw * 2, 14); } ctx.restore(); }
    if (c.letter) { ctx.fillStyle = c.under; ctx.beginPath(); ctx.moveTo(-30, -th); ctx.lineTo(30, -th); ctx.lineTo(0, -th + 40); ctx.fill(); text(ctx, c.letter, -42, -110, { size: 52, font: 'Bungee', color: '#C8303A' }); }
    if (c.tie) { ctx.fillStyle = '#F0F0F0'; ctx.beginPath(); ctx.moveTo(-26, -th); ctx.lineTo(26, -th); ctx.lineTo(0, -th + 34); ctx.fill(); ctx.fillStyle = c.tie; ctx.beginPath(); ctx.moveTo(-9, -th + 8); ctx.lineTo(9, -th + 8); ctx.lineTo(13, -60); ctx.lineTo(0, -44); ctx.lineTo(-13, -60); ctx.fill(); }
    if (c.bow) { ctx.fillStyle = c.under; ctx.fillRect(-28, -th, 56, 120); ctx.fillStyle = c.bow; ctx.beginPath(); ctx.moveTo(0, -th + 12); ctx.lineTo(-22, -th + 2); ctx.lineTo(-22, -th + 24); ctx.closePath(); ctx.moveTo(0, -th + 12); ctx.lineTo(22, -th + 2); ctx.lineTo(22, -th + 24); ctx.fill(); }
    if (c.whistle) { line(ctx, -30, -th, 0, -th + 70, '#ddd', 3); line(ctx, 30, -th, 0, -th + 70, '#ddd', 3); fillRR(ctx, -10, -th + 66, 22, 14, 5, '#C0C6D0'); }
    if (id === 'repair') { fillRR(ctx, -50, -120, 100, 120, 10, '#2C3442'); text(ctx, 'FIX', 0, -80, { size: 26, color: '#E0703E' }); }
    if (id === 'nurse') { line(ctx, -10, -150, 10, -150, '#fff', 6); line(ctx, 0, -160, 0, -140, '#fff', 6); }
  }
  // arms
  let handR = null, handL = null;
  if (!back) { handL = arm(-1, aL1, aL2); handR = arm(1, aR1, aR2); }
  else { arm(-1, .15, .1); arm(1, .15, .1); }
  // props in hands
  const pr = o.propHand || pose;
  if (handR && handL) {
    const mx = (handL[0] + handR[0]) / 2, my = (handL[1] + handR[1]) / 2;
    if (['phone', 'hidephone', 'bedphone', 'phoneear', 'talkphone'].includes(pr)) { ctx.save(); ctx.translate(handR[0] - 10, handR[1] - 30); ctx.rotate(pr === 'hidephone' ? 1.2 : -.1); fillRR(ctx, -22, -40, 44, 80, 8, '#151821'); fillRR(ctx, -18, -35, 36, 68, 5, pr === 'hidephone' ? '#2A3040' : CYAN); ctx.restore(); }
    if (pr === 'cup') { ctx.save(); ctx.globalAlpha = .6; fillRR(ctx, mx - 34, my - 70, 68, 80, 8, '#DDF6FF'); ctx.restore(); }
    if (pr === 'taco') { for (const dx of [-36, 36]) { ctx.beginPath(); ctx.arc(mx + dx, my - 10, 34, Math.PI, 0); ctx.fillStyle = '#F2C14E'; ctx.fill(); ell(ctx, mx + dx, my - 18, 26, 8, '#6BBF59'); } }
    if (pr === 'book') { fillRR(ctx, mx - 60, my - 70, 120, 80, 6, '#3D6FD6'); text(ctx, 'CH. 9', mx, my - 30, { size: 26 }); }
    if (pr === 'paper') { ctx.save(); ctx.translate(mx, my - 50); ctx.rotate(-.08); fillRR(ctx, -60, -70, 120, 150, 4, '#FFFFFF'); text(ctx, '100', 0, -20, { size: 46, color: '#D8303A', font: 'Bungee' }); text(ctx, '✓ Dunn', 0, 40, { size: 22, color: '#333', font: 'Patrick' }); ctx.restore(); }
    if (pr === 'trophy') { ctx.fillStyle = '#F2C14E'; ctx.beginPath(); ctx.moveTo(mx - 45, my - 120); ctx.lineTo(mx + 45, my - 120); ctx.quadraticCurveTo(mx + 40, my - 50, mx, my - 40); ctx.quadraticCurveTo(mx - 40, my - 50, mx - 45, my - 120); ctx.fill(); fillRR(ctx, mx - 28, my - 40, 56, 30, 4, '#C99A2E'); }
    if (pr === 'charger') { fillRR(ctx, mx - 75, my - 80, 150, 90, 14, '#E9EEF5'); fillRR(ctx, mx - 55, my - 62, 90, 20, 4, '#6BD36B'); text(ctx, '20,000', mx, my - 18, { size: 24, color: '#232838' }); }
    if (pr === 'handphone') { fillRR(ctx, mx - 32, my - 110, 64, 110, 10, '#151821'); fillRR(ctx, mx - 27, my - 104, 54, 98, 6, '#FFD9A0'); }
    if (pr === 'holdscreen') { ctx.save(); ctx.globalAlpha = .85; fillRR(ctx, mx - 55, my - 150, 110, 190, 10, '#1A2030'); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; for (let k = 0; k < 8; k++) { const a = k * .8; line(ctx, mx, my - 55, mx + Math.cos(a) * 70, my - 55 + Math.sin(a) * 90, 'rgba(255,255,255,.6)', 2); } circ(ctx, mx, my - 55, 8 + Math.sin(t * 6) * 2, CYAN); ctx.restore(); }
    if (pr === 'draw' || pr === 'write') { line(ctx, handR[0], handR[1], handR[0] + 20, handR[1] - 40, '#F2C94C', 8); }
    if (pr === 'guitar') { ctx.save(); ctx.translate(0, -70); ctx.rotate(-.4); ell(ctx, 20, 20, 70, 58, '#B5652A'); circ(ctx, 20, 20, 18, '#3A2010'); fillRR(ctx, 60, 6, 160, 24, 4, '#6B3A1A'); ctx.restore(); }
  }
  // head
  const hy = -th - 92 + (pose === 'lookdown' ? 10 : 0);
  ctx.save(); ctx.translate(pose === 'lookdown' ? 4 : 0, hy);
  if (pose === 'lookdown') ctx.rotate(.12);
  if (pose === 'hood' || pose === 'talkhood') { ell(ctx, 0, 0, 150, 140, '#3AA373'); }
  drawHead(ctx, c, { expr: expr, talk, t, seed: o.seed || 0, back, gaze: pose === 'lookdown' ? { x: 0, y: 1 } : o.gaze, closed: pose === 'sleep', crocs: o.crocs });
  ctx.restore();
  ctx.restore();
  ctx.restore();
  return { headX: x + (pose === 'lookdown' ? 4 : 0) * sc, headY: y + (hip - th - 92) * sc, sc };
}

module.exports = { W, H, GY, CYAN, CORAL, HEAD, clamp, lerp, ease, hash, rr, fillRR, circ, ell, line, text, wrap, drawChar, drawHead, CH, pebble };
