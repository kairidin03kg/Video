// node char2_sheet.js OUT_DIR — лист персонажа v2 (поворот, эмоции, позы, сцена)
const { chromium } = require('playwright');
const { char2, C2_DEFS } = require('./char2.js');
const out = process.argv[2] || '.';

const HERO = { hoodie: '#2fb7a8', hat: 'beanie', hatCol: '#f07a2b' };
const W = 1920, H = 1080;

function wall(extra = '') {
  return `<rect width="${W}" height="${H}" fill="#efe4cf"/>` +
    `<rect y="0" width="${W}" height="${H * 0.66}" fill="url(#wallg)"/>` +
    `<rect y="${H * 0.66}" width="${W}" height="${H * 0.34}" fill="#c99a6b"/>` +
    `<rect y="${H * 0.66 - 8}" width="${W}" height="10" fill="#a87d55"/>` + extra;
}
function label(x, y, t, size = 30) {
  return `<text x="${x}" y="${y}" text-anchor="middle" font-family="Inter, Arial" font-weight="800" font-size="${size}" fill="#3a2f28">${t}</text>`;
}
function page(svg) {
  return `<html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>${C2_DEFS}<linearGradient id="wallg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6ecd9"/><stop offset="1" stop-color="#e6d6b9"/></linearGradient>
<radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2a1a0a" stop-opacity="0.35"/></radialGradient></defs>
${svg}<rect width="${W}" height="${H}" fill="url(#vig)"/></svg></body></html>`;
}

const sheets = {
  // 1) поворот + базовые пропорции
  turnaround() {
    let s = wall();
    const turns = [[-0.7, 'три четверти ←'], [-0.3, ''], [0, 'анфас'], [0.3, ''], [0.7, 'три четверти →']];
    turns.forEach(([t, l], i) => {
      const x = 260 + i * 350;
      s += char2({ ...HERO, x, y: 960, s: 2.3, turn: t, look: [t * 1.2, 0], armL: [8, 4], armR: [8, 4] });
      if (l) s += label(x, 1045, l, 26);
    });
    s += label(W / 2, 70, 'ГЕРОЙ — поворот головы и тела', 44);
    return s;
  },
  // 2) эмоции (крупный план)
  emotions() {
    let s = wall();
    const E = [
      ['радость', { eyes: 'open', mouth: 'grin', brow: -6, look: [0.2, -0.2] }],
      ['смех', { eyes: 'happy', mouth: 'grin', brow: -8 }],
      ['шок', { eyes: 'wide', mouth: 'scream', brow: -18, look: [0, 0], sweat: 1 }],
      ['страх', { eyes: 'wide', mouth: 'wavy', brow: -16, sweat: 1, look: [-0.6, 0.2] }],
      ['злость', { eyes: 'angry', mouth: 'frown', brow: 22, blush: 0 }],
      ['грусть', { eyes: 'sad', mouth: 'frown', brow: -14, tears: 1, look: [0, 0.6] }],
      ['хитрость', { eyes: 'half', mouth: 'smirk', brow: 10, look: [0.8, 0] }],
      ['удивление', { eyes: 'open', mouth: 'o', brow: -16, look: [0, -0.4] }],
      ['спокойствие', { eyes: 'open', mouth: 'line', brow: 0, look: [0.3, 0] }],
      ['говорит', { eyes: 'open', mouth: 'open', brow: -4, mouthOpen: 0.5, look: [0.4, 0] }],
    ];
    E.forEach(([n, f], i) => {
      const col = i % 5, row = (i / 5) | 0, cx = 52 + col * 368, cy = 110 + row * 480, w = 340, h = 440;
      s += `<clipPath id="cp${i}"><rect x="${cx}" y="${cy}" width="${w}" height="${h}" rx="24"/></clipPath>`;
      s += `<rect x="${cx}" y="${cy}" width="${w}" height="${h}" rx="24" fill="#f7eedd" stroke="#c9b48f" stroke-width="3"/>`;
      s += `<g clip-path="url(#cp${i})">${char2({ ...HERO, ...f, x: cx + w / 2, y: cy + 1000, s: 2.9, turn: 0.15, shadow: false })}</g>`;
      s += `<rect x="${cx + w / 2 - 110}" y="${cy + h - 62}" width="220" height="48" rx="24" fill="#3a2f28"/>` + `<text x="${cx + w / 2}" y="${cy + h - 28}" text-anchor="middle" font-family="Inter, Arial" font-weight="800" font-size="28" fill="#fff">${n}</text>`;
    });
    s = s.replace(wall(), wall()) ;
    return s;
  },
  // 3) позы
  poses() {
    let s = wall();
    const P = [
      ['машет', { armR: { to: [70, -335] }, armL: [10, 6], mouth: 'grin', turn: 0.2, look: [0.3, -0.2] }],
      ['показывает', { armR: { to: [128, -215] }, armL: [10, 6], mouth: 'open', mouthOpen: 0.3, turn: 0.5, look: [1, 0] }],
      ['пульт UNDO', { armR: { to: [74, -196], bend: 'down' }, armL: { to: [-46, -146] }, prop: 'remote', propHand: 'R', eyes: 'half', mouth: 'smirk', brow: 10, turn: 0.3, look: [0.7, -0.4] }],
      ['шок', { armR: { to: [38, -268], bend: 'down' }, armL: { to: [-38, -268], bend: 'down' }, eyes: 'wide', mouth: 'scream', brow: -18, sweat: 1, turn: 0 }],
      ['думает', { armR: { to: [22, -252], bend: 'down' }, armL: { to: [30, -178], bend: 'down' }, eyes: 'open', mouth: 'line', look: [0.6, -0.8], brow: 8, turn: 0.3, headTilt: -6 }],
      ['руки в боки', { armR: { to: [42, -150] }, armL: { to: [-42, -150] }, eyes: 'half', mouth: 'smirk', brow: 8, turn: 0.1 }],
      ['пожимает плечами', { armR: { to: [82, -230], bend: 'down' }, armL: { to: [-82, -230], bend: 'down' }, mouth: 'wavy', brow: -14, turn: 0, headTilt: 6 }],
      ['идёт', { armR: [-28, -12], armL: [28, 14], legL: [-24, 16], legR: [22, 4], turn: 0.6, look: [1, 0], bob: -3, mouth: 'smile' }],
      ['кофе', { armR: { to: [34, -222], bend: 'down' }, armL: [10, 6], prop: 'mug', propHand: 'R', eyes: 'happy', mouth: 'smile', turn: 0.3 }],
    ];
    P.forEach(([n, f], i) => {
      const x = 120 + i * 210;
      s += char2({ ...HERO, ...f, x, y: 930, s: 1.7 });
      s += label(x, 1030, n, 22);
    });
    s += label(W / 2, 70, 'ПОЗЫ И ЖЕСТЫ', 44);
    return s;
  },
  // 4) сцена: герой + друзья, как кадр из видео
  scene() {
    let s = wall();
    // окно и картина на стене
    s += `<rect x="1180" y="120" width="420" height="380" rx="6" fill="#9fd0f0" stroke="#7a5a3a" stroke-width="14"/><path d="M1390,120 V500 M1180,310 H1600" stroke="#7a5a3a" stroke-width="10"/>`;
    s += `<path d="M1220,140 l60,0 l-80,340 l-60,0z" fill="#fff" opacity="0.25"/>`;
    s += `<rect x="260" y="170" width="260" height="180" fill="#6a8fb8" stroke="#7a5a3a" stroke-width="12"/><path d="M270,340 l80,-90 l60,60 l40,-40 l60,70z" fill="#e7a25b"/>`;
    s += char2({ hoodie: '#e8c23a', hair: 'curly', hairCol: '#6b4423', x: 520, y: 1000, s: 2.4, turn: 0.55, look: [1, 0], eyes: 'open', mouth: 'open', mouthOpen: 0.4, armR: { to: [110, -250], bend: 'down' }, armL: [10, 6] });
    s += char2({ ...HERO, x: 960, y: 1020, s: 2.6, turn: -0.2, look: [-0.8, 0], eyes: 'half', mouth: 'smirk', brow: 10, armR: { to: [78, -200], bend: 'down' }, armL: { to: [-44, -148] }, prop: 'remote', propHand: 'R', glow: 0.8 });
    s += char2({ hoodie: '#d9506a', hair: 'long', hairCol: '#3e2618', x: 1420, y: 1000, s: 2.4, turn: -0.5, look: [-1, 0], eyes: 'wide', mouth: 'o', brow: -14, armL: { to: [-38, -266], bend: 'down' }, armR: { to: [38, -266], bend: 'down' }, sweat: 1 });
    return s;
  },
};

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  for (const k of Object.keys(sheets)) {
    await p.setContent(page(sheets[k]()));
    await p.screenshot({ path: `${out}/char2_${k}.png` });
    console.log('ok', k);
  }
  await b.close();
})();
