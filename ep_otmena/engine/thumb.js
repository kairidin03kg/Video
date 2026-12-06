// ===== превью (thumbnail) в стиле канала: неон, толстые обводки, крупный текст в кавычках =====
// Варианты выбираются по location.hash: #A, #B, #C
LANG = 'en';
const TH_DEFS = `<filter id="ol" x="-30%" y="-30%" width="160%" height="160%">
  <feMorphology in="SourceAlpha" operator="dilate" radius="7" result="d"/>
  <feFlood flood-color="#ff4fd8"/><feComposite in2="d" operator="in" result="rimc"/>
  <feOffset in="rimc" dx="-12" dy="-4" result="rim"/><feGaussianBlur in="rim" stdDeviation="3" result="rimb"/>
  <feFlood flood-color="#08040f"/><feComposite in2="d" operator="in" result="o"/>
  <feMerge><feMergeNode in="rimb"/><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="olc" x="-30%" y="-30%" width="160%" height="160%">
  <feMorphology in="SourceAlpha" operator="dilate" radius="7" result="d"/>
  <feFlood flood-color="#3de0ff"/><feComposite in2="d" operator="in" result="rimc"/>
  <feOffset in="rimc" dx="12" dy="-4" result="rim"/><feGaussianBlur in="rim" stdDeviation="3" result="rimb"/>
  <feFlood flood-color="#08040f"/><feComposite in2="d" operator="in" result="o"/>
  <feMerge><feMergeNode in="rimb"/><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="neon" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="tsh" x="-20%" y="-40%" width="140%" height="180%"><feDropShadow dx="0" dy="10" stdDeviation="6" flood-color="#000" flood-opacity="0.75"/></filter>
<radialGradient id="thBg" cx="0.5" cy="0.45" r="0.75"><stop offset="0" stop-color="#5b1d8f" stop-opacity="0.15"/><stop offset="0.7" stop-color="#2a0b4d" stop-opacity="0.55"/><stop offset="1" stop-color="#0c0420" stop-opacity="0.95"/></radialGradient>`;

function bg(tint = '#ff2fb4', tint2 = '#3a6bff') {
  let s = `<g filter="url(#blur14)">${LOC.city_night.draw(1.0, {})}</g>`;
  s += R(-50, -50, 2020, 1180, tint, 'opacity="0.22" style="mix-blend-mode:color"');
  s += R(0, 0, 1920, 1080, 'url(#thBg)');
  for (let i = 0; i < 26; i++) {
    const c = [tint, tint2, '#ffcf3d', '#ff6bd6'][i % 4];
    s += C(rnd(i) * 1920, rnd(i + 40) * 760, 18 + rnd(i + 9) * 60, c, `opacity="${0.18 + rnd(i + 3) * 0.3}" filter="url(#blur6)"`);
  }
  return s;
}

// текст в кавычках: parts = [[текст, цвет], ...]
function title(x, y, size, parts, rot = -3) {
  const tsp = parts.map(([t, c]) => `<tspan fill="${c}">${t}</tspan>`).join('');
  return `<g transform="translate(${x},${y}) rotate(${rot})" filter="url(#tsh)"><text font-family="Inter Display" font-weight="900" font-size="${size}" letter-spacing="-4" stroke="#07030d" stroke-width="${size * 0.16}" stroke-linejoin="round" paint-order="stroke">${tsp}</text></g>`;
}

function hero(o) { return `<g filter="url(#ol)">${char({ ...CAST.hero, ...o })}</g>`; }
function remoteGlow(x, y, sc, rot) {
  return `<g transform="translate(${x},${y}) scale(${sc})">${C(0, -120, 330, '#ff2a2a', 'opacity="0.55" filter="url(#blur24)"')}<g filter="url(#ol)">${bigRemote(0, 0, rot, 0, 1, 0, 0.3)}</g></g>`;
}
function loopRing(x, y, r, col = '#ff3dd8') {
  const a0 = -30, a1 = 285, rad = a => [x + r * Math.cos(a * Math.PI / 180), y + r * Math.sin(a * Math.PI / 180)];
  const [sx, sy] = rad(a0), [ex, ey] = rad(a1);
  const arc = `M${sx},${sy} A${r},${r} 0 1,1 ${ex},${ey}`;
  const tip = rad(a1 + 4), t2 = (a1 + 90) * Math.PI / 180;
  const head = `M${tip[0] + 70 * Math.cos(t2)},${tip[1] + 70 * Math.sin(t2)} L${ex + 60 * Math.cos(t2 + 2.3)},${ey + 60 * Math.sin(t2 + 2.3)} L${ex + 60 * Math.cos(t2 - 2.3)},${ey + 60 * Math.sin(t2 - 2.3)}Z`;
  return `<g filter="url(#neon)"><path d="${arc}" stroke="${col}" stroke-width="34" fill="none" stroke-linecap="round"/><path d="${head}" fill="${col}"/></g>` +
    `<path d="${arc}" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity="0.85"/>`;
}
function qmarks(x, y, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})" filter="url(#tsh)">` +
    [[0, 0, 150, -12], [110, -70, 110, 14], [-90, -40, 90, -20]].map(([dx, dy, fs, r]) =>
      `<text x="${dx}" y="${dy}" font-family="Inter Display" font-weight="900" font-size="${fs}" fill="#fff" stroke="#07030d" stroke-width="16" paint-order="stroke" transform="rotate(${r} ${dx} ${dy})">?</text>`).join('') + `</g>`;
}
function arrow(x1, y1, x2, y2, col = '#ff2d2d') {
  const a = Math.atan2(y2 - y1, x2 - x1), mx = (x1 + x2) / 2 - (y2 - y1) * 0.25, my = (y1 + y2) / 2 + (x2 - x1) * 0.25;
  const h = (k, d) => `${x2 + d * Math.cos(a + k)},${y2 + d * Math.sin(a + k)}`;
  return `<g filter="url(#tsh)"><path d="M${x1},${y1} Q${mx},${my} ${x2},${y2}" stroke="#07030d" stroke-width="34" fill="none" stroke-linecap="round"/><path d="M${x1},${y1} Q${mx},${my} ${x2},${y2}" stroke="${col}" stroke-width="20" fill="none" stroke-linecap="round"/>` +
    `<path d="M${x2},${y2} L${h(2.6, 70)} L${h(-2.6, 70)}Z" fill="${col}" stroke="#07030d" stroke-width="8" stroke-linejoin="round"/></g>`;
}
function memPlate(x, y, v) {
  return `<g transform="translate(${x},${y}) rotate(4)" filter="url(#tsh)">${R(-210, -70, 420, 140, '#14060c', 'rx="26" stroke="#ff2d55" stroke-width="8"')}` +
    `<text x="-180" y="-12" font-family="Inter Display" font-weight="900" font-size="38" fill="#ff8aa0">MEMORY</text>` +
    R(-180, 14, 360, 30, '#3a1220', 'rx="15"') + R(-180, 14, 360 * v / 100, 30, '#ff2d55', 'rx="15"') +
    `<text x="185" y="-10" text-anchor="end" font-family="Inter Display" font-weight="900" font-size="54" fill="#fff">${v}%</text></g>`;
}

const V = {
  // A: «undo.» ×23 — герой + светящийся пульт в неоновом кольце перемотки, «призраки» прошлых попыток
  A() {
    let s = bg('#ff2fb4', '#7a3dff');
    s += loopRing(720, 620, 340);
    for (let i = 0; i < 3; i++) s += `<g opacity="${0.22 + i * 0.08}" filter="url(#blur3)">${char({ ...CAST.hero, x: 110 + i * 150, y: 1180, s: 1.15, ...FACE.scared, shadow: false })}</g>`;
    s += remoteGlow(720, 700, 0.9, -12);
    s += hero({ x: 1420, y: 1560, s: 2.55, eyes: 'half', mouth: 'grin', brow: -20, look: [-0.8, 0.1], armL: [40, 60], armR: [20, 30], headTilt: -8, glow: 0 });
    s += title(60, 250, 200, [['“undo.” ', '#ffffff'], ['×23', '#ffd400']]);
    return s;
  },
  // B: «do i know you?» — друг с блокнотом в шоке/грусти, герой с пультом, плашка MEMORY 3%
  B() {
    let s = bg('#7a3dff', '#ff2fb4');
    s += C(1350, 520, 420, '#7a5cff', 'opacity="0.35" filter="url(#blur24)"');
    s += `<g filter="url(#olc)">${char({ ...CAST.lyoha, x: 1420, y: 1500, s: 2.3, ...FACE.sad, look: [-0.8, 0], brow: 18, flip: -1, hold: 'notebook', armL: [30, 70], armR: [30, 70] })}</g>`;
    s += hero({ x: 470, y: 1640, s: 2.7, ...FACE.scared, brow: -22, look: [0.9, -0.1], shadow: false });
    s += remoteGlow(840, 830, 0.62, 14);
    s += qmarks(1560, 420, 1.6);
    s += memPlate(430, 430, 3);
    s += title(60, 220, 170, [['“do i know ', '#ffffff'], ['you?”', '#ffd400']], -3);
    return s;
  },
  // C: «no.» +$100,000,000 — герой отказывается, бизнесмен в шоке, зелёный денежный неон
  C() {
    let s = bg('#16c96a', '#ffcf3d');
    s += C(1400, 560, 460, '#3dff7a', 'opacity="0.35" filter="url(#blur24)"');
    for (let i = 0; i < 18; i++) {
      const x = 1050 + rnd(i + 5) * 800, y = 380 + rnd(i + 11) * 600, a = rnd(i) * 80 - 40;
      s += `<g transform="translate(${x},${y}) rotate(${a})" filter="url(#ol)">${R(-90, -44, 180, 88, '#8fd17a', 'rx="8" stroke="#3f7d35" stroke-width="5"')}${C(0, 0, 26, '#5fae4c')}<text x="0" y="14" text-anchor="middle" font-family="Inter Display" font-weight="900" font-size="38" fill="#2c5f24">$</text></g>`;
    }
    s += `<g filter="url(#olc)">${char({ ...CAST.boss, x: 1450, y: 1450, s: 2.1, ...FACE.shock, brow: -24, look: [-0.8, 0], flip: -1, hair: 'bald' })}</g>`;
    s += hero({ x: 520, y: 1600, s: 2.6, eyes: 'half', mouth: 'smirk', brow: -22, look: [0.9, 0], headTilt: 8 });
    s += arrow(930, 520, 1180, 760);
    s += title(50, 240, 165, [['“no.” ', '#ffffff'], ['+$100,000,000', '#4dff7c']], -3);
    return s;
  },
};

function renderThumb(k) {
  const d = document.getElementById('defs');
  if (d) d.outerHTML = DEFS.replace('</defs>', TH_DEFS + '</defs>');
  document.getElementById('stage').innerHTML = V[k]();
}
