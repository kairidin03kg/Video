// ===== Персонаж v2 в стиле референса =====
// Голова — чёрный глянцевый шар (диаметр D=100), тонкое тело ~3.3 головы, рукава-трубки с тонкой обводкой,
// кисти — чёрные шарики, ноги — тёмные трубки, белые кеды. Глаза — два белых круга, большие зрачки с бликом.
// Координаты: (0,0) — точка между ступнями на полу. o.s — масштаб.

const C2 = {
  line: '#16141d', skin: '#0b0b0f', legs: '#1f2438', shoe: '#f4f2ee', shoeSole: '#c9c4bd',
};

function _shade(hex, k) { // k<0 темнее, k>0 светлее
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  return '#' + [f(r), f(g), f(b)].map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
}
const _rad = a => a * Math.PI / 180;
let _c2id = 0;

// трубка с обводкой по ломаной (рукав / нога)
function _tube(pts, w, col, line = _shade(col, -0.55)) {
  const d = 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' L');
  return `<path d="${d}" stroke="${line}" stroke-width="${w + 3.5}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function _ball(x, y, r) { // чёрный шарик-кисть
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#c2ball)"/>` +
    `<ellipse cx="${x - r * 0.35}" cy="${y - r * 0.4}" rx="${r * 0.32}" ry="${r * 0.22}" fill="#fff" opacity="0.35"/>`;
}
// рука: плечо (sx,sy), углы: a1 — плечо (0 = вниз, + = наружу), a2 — локоть относительно плеча
// a: [угол плеча, угол локтя] ИЛИ {to:[x,y], bend:'out'|'down'|'in'} — цель кисти в координатах персонажа
function _arm(side, sx, sy, a, col, L1 = 50, L2 = 47) {
  let ex, ey, hx, hy;
  if (Array.isArray(a)) {
    const t1 = _rad(a[0]) * side, t2 = _rad(a[0] + a[1]) * side;
    ex = sx + Math.sin(t1) * L1; ey = sy + Math.cos(t1) * L1;
    hx = ex + Math.sin(t2) * L2; hy = ey + Math.cos(t2) * L2;
  } else {
    const [tx, ty] = a.to, dx = tx - sx, dy = ty - sy;
    const d = Math.max(8, Math.min(Math.hypot(dx, dy), L1 + L2 - 0.5)), ang = Math.atan2(dy, dx);
    const c = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    const cand = [ang + c, ang - c].map(e => [sx + Math.cos(e) * L1, sy + Math.sin(e) * L1]);
    const bend = a.bend || 'out';
    const score = ([x, y]) => bend === 'down' ? y : bend === 'in' ? -x * side : x * side + y * 0.3;
    [ex, ey] = score(cand[0]) > score(cand[1]) ? cand[0] : cand[1];
    hx = sx + Math.cos(ang) * d; hy = sy + Math.sin(ang) * d;
  }
  return { svg: _tube([[sx, sy], [ex, ey], [hx, hy]], 20, col), hx, hy };
}

function char2(o) {
  o = Object.assign({
    x: 0, y: 0, s: 1, flip: 1, turn: 0.25, look: [0.3, 0], eyes: 'open', brow: 0, mouth: 'smile', blush: 0.55,
    hoodie: '#2fb7a8', pants: C2.legs, hat: null, hatCol: '#e2553a', hair: null, hairCol: '#5a3a22',
    armL: [12, 8], armR: [12, 8], legL: [0, 0], legR: [0, 0], bob: 0, lean: 0, glow: 0, prop: null, propHand: 'R',
    sweat: 0, tears: 0, shadow: true, headTilt: 0, mouthOpen: 0,
  }, o);
  const t = o.turn, col = o.hoodie, dark = _shade(col, -0.22), lite = _shade(col, 0.18);
  let s = '';
  // тень
  if (o.shadow) s += `<ellipse cx="0" cy="2" rx="62" ry="10" fill="#000" opacity="0.22" filter="url(#c2soft)"/>`;

  // ---- ноги ----
  const hipY = -134 + o.bob;
  const leg = (side, [a, k]) => {
    const hx = side * 12 + t * 3, kx = hx + Math.sin(_rad(a)) * 66 * side, ky = hipY + Math.cos(_rad(a)) * 66;
    const fx = kx + Math.sin(_rad(a + k)) * 64 * side, fy = Math.min(-6, ky + Math.cos(_rad(a + k)) * 64);
    return { svg: _tube([[hx, hipY], [kx, ky], [fx, fy]], 15, o.pants), fx, fy };
  };
  const lL = leg(-1, o.legL), lR = leg(1, o.legR);
  const shoe = (fx, fy, side) => {
    const dir = t >= 0 ? 1 : -1, w = 34, sx = fx + dir * 7;
    return `<path d="M${sx - w / 2},${fy + 8} Q${sx - w / 2},${fy - 6} ${sx - 4},${fy - 6} L${sx + w / 2 - 6},${fy - 2} Q${sx + w / 2 + 2},${fy + 2} ${sx + w / 2},${fy + 8} Z" fill="${C2.shoe}" stroke="#8d8a86" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M${sx - w / 2 + 1},${fy + 5} L${sx + w / 2 - 1},${fy + 5}" stroke="${C2.shoeSole}" stroke-width="3"/>`;
  };
  s += lL.svg + lR.svg + shoe(lL.fx, lL.fy, -1) + shoe(lR.fx, lR.fy, 1);

  // ---- корпус (наклон вокруг таза) ----
  let body = '';
  const tw = 70 - Math.abs(t) * 10, top = -240, bot = -126;
  const shL = [-tw / 2 + 6 + t * 4, top + 16], shR = [tw / 2 - 6 + t * 4, top + 16];
  const aBack = (t >= 0 ? 'L' : 'R'), backArm = aBack === 'L' ? _arm(-1, ...shL, o.armL, col) : _arm(1, ...shR, o.armR, col);
  const frontArm = aBack === 'L' ? _arm(1, ...shR, o.armR, col) : _arm(-1, ...shL, o.armL, col);
  body += backArm.svg + _ball(backArm.hx, backArm.hy, 11.5);
  // торс худи
  const gid = 'c2g' + col.slice(1), ol = _shade(col, -0.55);
  body += `<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${lite}"/><stop offset="0.45" stop-color="${col}"/><stop offset="1" stop-color="${_shade(col, -0.12)}"/></linearGradient>`;
  body += `<path d="M${-tw / 2},${top + 22} Q${-tw / 2},${top} ${-tw / 2 + 20},${top} L${tw / 2 - 20},${top} Q${tw / 2},${top} ${tw / 2},${top + 22} L${tw / 2 + 2},${bot - 8} Q${tw / 2 + 2},${bot} ${tw / 2 - 8},${bot} L${-tw / 2 + 8},${bot} Q${-tw / 2 - 2},${bot} ${-tw / 2 - 2},${bot - 8} Z" fill="url(#${gid})" stroke="${ol}" stroke-width="1.8" stroke-linejoin="round"/>`;
  // мягкая тень снизу и блик сбоку (cel-shading)
  body += `<path d="M${-tw / 2 + 1},${bot - 30} L${tw / 2 + 1},${bot - 30} L${tw / 2},${bot - 2} L${-tw / 2},${bot - 2} Z" fill="${dark}" opacity="0.45"/>`;
  body += `<path d="M${-tw / 2 + 5},${top + 18} L${-tw / 2 + 11},${top + 18} L${-tw / 2 + 11},${bot - 36} L${-tw / 2 + 5},${bot - 36} Z" fill="${lite}" opacity="0.55"/>`;
  // резинка снизу
  body += `<path d="M${-tw / 2 - 1},${bot - 12} L${tw / 2 + 1},${bot - 12}" stroke="${ol}" stroke-width="1.6" opacity="0.6"/>`;
  // карман-кенгуру
  const px = t * 8;
  body += `<path d="M${px - 22},${bot - 14} L${px - 16},${bot - 40} L${px + 16},${bot - 40} L${px + 22},${bot - 14}" fill="none" stroke="${dark}" stroke-width="2.2"/>`;
  // капюшон-воротник + шнурки
  const cx = t * 6;
  body += `<path d="M${cx - 30},${top + 4} Q${cx},${top + 24} ${cx + 30},${top + 4}" fill="${dark}" stroke="${ol}" stroke-width="1.8"/>`;
  body += `<path d="M${cx - 7},${top + 14} L${cx - 8},${top + 40}" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle cx="${cx - 8}" cy="${top + 42}" r="2.6" fill="#fff"/>`;
  body += `<path d="M${cx + 7},${top + 14} L${cx + 8},${top + 40}" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle cx="${cx + 8}" cy="${top + 42}" r="2.6" fill="#fff"/>`;

  // ---- голова ----
  const hy = -290, R = 50;
  let head = '';
  if (o.glow) head += `<circle cx="0" cy="${hy}" r="${R + 22}" fill="#ffd76a" opacity="${0.45 * o.glow}" filter="url(#c2glow)"/>`;
  if (o.hair === 'curly') {
    for (let i = 0; i < 14; i++) {
      const a = _rad(-200 + i * 17), r = R + 4;
      head += `<circle cx="${(Math.cos(a) * r - t * 10).toFixed(1)}" cy="${(hy + Math.sin(a) * r).toFixed(1)}" r="11" fill="${o.hairCol}" stroke="${_shade(o.hairCol, -0.5)}" stroke-width="1.6"/>`;
    }
  } else if (o.hair === 'long') {
    head += `<path d="M${-R - 6 - t * 10},${hy} Q${-R - 10},${hy - R - 8} 0,${hy - R - 8} Q${R + 10},${hy - R - 8} ${R + 6 - t * 10},${hy} L${R + 10 - t * 10},${hy + 62} L${-R - 10 - t * 10},${hy + 62} Z" fill="${o.hairCol}" stroke="${_shade(o.hairCol, -0.5)}" stroke-width="1.8"/>`;
  }
  head += `<circle cx="0" cy="${hy}" r="${R}" fill="url(#c2head)"/>`;
  // ободок-рефлекс (свет сзади) со стороны, противоположной взгляду
  const rs = t >= 0 ? -1 : 1;
  head += `<path d="M${rs * R * 0.2},${hy + R * 0.97} A${R - 2},${R - 2} 0 0,${rs > 0 ? 0 : 1} ${rs * R * 0.97},${hy - R * 0.2}" stroke="#6d6d7c" stroke-width="3" fill="none" opacity="0.7"/>`;
  head += `<ellipse cx="${-R * 0.38}" cy="${hy - R * 0.5}" rx="${R * 0.3}" ry="${R * 0.16}" transform="rotate(-30 ${-R * 0.38} ${hy - R * 0.5})" fill="#fff" opacity="0.13"/>`;

  // лицо смещено поворотом
  const fx = t * 22, fy = hy - 2 + o.look[1] * 3;
  const eR = [13.5 - t * 1.8, 14.5 + t * 1.8], eX = [fx - 15 - Math.abs(t) * 2, fx + 15 - Math.abs(t) * 2 * 0];
  const lx = o.look[0] * 5, ly = o.look[1] * 4;
  let face = '';
  // румянец
  if (o.blush) face += `<ellipse cx="${fx - 27}" cy="${fy + 22}" rx="9" ry="5" fill="#ff8fab" opacity="${0.8 * o.blush}" filter="url(#c2soft)"/><ellipse cx="${fx + 27}" cy="${fy + 22}" rx="9" ry="5" fill="#ff8fab" opacity="${0.8 * o.blush}" filter="url(#c2soft)"/>`;
  for (let i = 0; i < 2; i++) {
    const ex = eX[i], er = eR[i], side = i ? 1 : -1;
    if (o.eyes === 'closed') {
      face += `<path d="M${ex - er},${fy + 2} Q${ex},${fy + 9} ${ex + er},${fy + 2}" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
    } else if (o.eyes === 'happy') {
      face += `<path d="M${ex - er},${fy + 4} Q${ex},${fy - 10} ${ex + er},${fy + 4}" stroke="#fff" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
    } else if (o.eyes === 'angry' || o.eyes === 'half' || o.eyes === 'sad') {
      const id = 'c2e' + (++_c2id);
      face += `<clipPath id="${id}"><circle cx="${ex}" cy="${fy}" r="${er}"/></clipPath><circle cx="${ex}" cy="${fy}" r="${er}" fill="#fff"/>`;
      face += `<circle cx="${ex + lx}" cy="${fy + ly + 3}" r="${er * 0.55}" fill="#0b0b0f"/><circle cx="${ex + lx - 2.5}" cy="${fy + ly}" r="2.2" fill="#fff"/>`;
      // веко: злость — внутренний край ниже, грусть — внешний ниже, полуприкрытые — ровно
      const a = o.eyes === 'angry' ? -side * 22 : o.eyes === 'sad' ? side * 22 : 0, cut = o.eyes === 'half' ? 0.1 : -0.15;
      face += `<rect clip-path="url(#${id})" x="${ex - er * 2}" y="${fy - er * 3 + er * (1 + cut)}" width="${er * 4}" height="${er * 2}" fill="#0b0b0f" transform="rotate(${a} ${ex} ${fy})"/>`;
    } else {
      const k = o.eyes === 'wide' ? 1.2 : 1, pk = o.eyes === 'wide' ? 0.38 : 0.55;
      face += `<circle cx="${ex}" cy="${fy}" r="${er * k}" fill="#fff"/>`;
      face += `<circle cx="${ex + lx * k}" cy="${fy + ly}" r="${er * k * pk}" fill="#0b0b0f"/><circle cx="${ex + lx * k - 2.5}" cy="${fy + ly - 2.5}" r="${o.eyes === 'wide' ? 1.6 : 2.4}" fill="#fff"/>`;
    }
    // бровь
    const by = fy - er - 9, bw = er * 0.95, ba = -o.brow * side;
    face += `<path d="M${ex - bw},${by + 2} Q${ex},${by - 3} ${ex + bw},${by + 2}" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" transform="rotate(${ba} ${ex} ${by})"/>`;
  }
  // рот
  const mx = fx + 2, my = fy + 27;
  const M = {
    line: `<path d="M${mx - 7},${my} L${mx + 7},${my}" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
    smile: `<path d="M${mx - 10},${my - 3} Q${mx},${my + 6} ${mx + 10},${my - 3}" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    smirk: `<path d="M${mx - 9},${my} Q${mx + 2},${my + 3} ${mx + 11},${my - 6}" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    frown: `<path d="M${mx - 9},${my + 3} Q${mx},${my - 5} ${mx + 9},${my + 3}" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    wavy: `<path d="M${mx - 11},${my} q3.6,-4 7.3,0 t7.3,0 t7.3,0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    grin: `<path d="M${mx - 14},${my - 5} Q${mx},${my - 2} ${mx + 14},${my - 5} Q${mx + 10},${my + 12} ${mx},${my + 12} Q${mx - 10},${my + 12} ${mx - 14},${my - 5} Z" fill="#7a1f2e" stroke="#fff" stroke-width="2.5"/><path d="M${mx - 12},${my - 3} Q${mx},${my} ${mx + 12},${my - 3} L${mx + 11},${my + 1} Q${mx},${my + 3} ${mx - 11},${my + 1} Z" fill="#fff"/><ellipse cx="${mx + 2}" cy="${my + 8}" rx="6" ry="3" fill="#ff7a8a"/>`,
    open: `<ellipse cx="${mx}" cy="${my + 3}" rx="${8 + o.mouthOpen * 3}" ry="${9 + o.mouthOpen * 4}" fill="#7a1f2e" stroke="#fff" stroke-width="2.5"/><ellipse cx="${mx}" cy="${my + 8 + o.mouthOpen * 2}" rx="5" ry="3" fill="#ff7a8a"/>`,
    o: `<ellipse cx="${mx}" cy="${my + 2}" rx="5" ry="6.5" fill="#7a1f2e" stroke="#fff" stroke-width="2.5"/>`,
    scream: `<path d="M${mx - 13},${my - 4} Q${mx},${my - 9} ${mx + 13},${my - 4} Q${mx + 11},${my + 20} ${mx},${my + 20} Q${mx - 11},${my + 20} ${mx - 13},${my - 4} Z" fill="#7a1f2e" stroke="#fff" stroke-width="2.5"/><ellipse cx="${mx}" cy="${my + 14}" rx="7" ry="4" fill="#ff7a8a"/>`,
  };
  face += M[o.mouth] || M.smile;
  head += `<g>${face}</g>`;
  // слёзы / пот
  if (o.tears) head += `<path d="M${eX[0]},${fy + 12} q-3,14 0,30" stroke="#7cc8ff" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.9"/><path d="M${eX[1]},${fy + 12} q3,14 0,30" stroke="#7cc8ff" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.9"/>`;
  if (o.sweat) head += `<path d="M${R * 0.78},${hy - R * 0.55} q-8,14 0,18 q8,-4 0,-18 Z" fill="#8fd3ff" stroke="${C2.line}" stroke-width="2"/>`;
  // головной убор
  if (o.hat === 'beanie') {
    const bY = hy - 34;
    head += `<path d="M${-R + 6},${bY} Q${-R + 2},${hy - R - 22} ${t * 6},${hy - R - 20} Q${R - 2},${hy - R - 22} ${R - 6},${bY} Z" fill="${o.hatCol}" stroke="${_shade(o.hatCol, -0.5)}" stroke-width="1.8"/>`;
    head += `<path d="M${-R * 0.25 + t * 6},${hy - R - 14} Q${-R * 0.2},${hy - R} ${-R * 0.28},${bY - 4} M${R * 0.25 + t * 6},${hy - R - 14} Q${R * 0.3},${hy - R} ${R * 0.28},${bY - 4}" stroke="${_shade(o.hatCol, -0.2)}" stroke-width="2.2" fill="none"/>`;
    head += `<rect x="${-R + 1}" y="${bY - 8}" width="${2 * R - 2}" height="14" rx="7" fill="${_shade(o.hatCol, -0.15)}" stroke="${_shade(o.hatCol, -0.5)}" stroke-width="1.8"/>`;
    head += `<circle cx="${t * 6}" cy="${hy - R - 24}" r="9" fill="${_shade(o.hatCol, 0.25)}" stroke="${_shade(o.hatCol, -0.5)}" stroke-width="1.8"/>`;
  } else if (o.hat === 'cap') {
    head += `<path d="M${-R + 2},${hy - 16} A${R - 2},${R - 2} 0 0,1 ${R - 2},${hy - 16} Z" fill="${o.hatCol}" stroke="${C2.line}" stroke-width="2.5"/>`;
    head += `<path d="M${-R + 2 + t * 20},${hy - 16} L${R + 18 * Math.sign(t || 1) + t * 20},${hy - 18}" stroke="${C2.line}" stroke-width="7" stroke-linecap="round"/><path d="M${-R + 2 + t * 20},${hy - 16} L${R + 18 * Math.sign(t || 1) + t * 20},${hy - 18}" stroke="${_shade(o.hatCol, -0.2)}" stroke-width="3.5" stroke-linecap="round"/>`;
    head += `<circle cx="0" cy="${hy - R + 1}" r="3.5" fill="#fff"/>`;
  }

  body += `<g transform="rotate(${o.headTilt} 0 ${top})">${head}</g>`;
  // передняя рука поверх корпуса
  body += frontArm.svg;
  const ph = o.propHand === (aBack === 'L' ? 'R' : 'L') ? frontArm : backArm;
  if (o.prop) body += PROP2[o.prop](ph.hx, ph.hy, o);
  body += _ball(frontArm.hx, frontArm.hy, 11.5);
  s += `<g transform="rotate(${o.lean} 0 ${hipY})">${body}</g>`;
  return `<g transform="translate(${o.x},${o.y}) scale(${o.s * o.flip},${o.s})">${s}</g>`;
}

const PROP2 = {
  remote(x, y) { // пульт с красной кнопкой UNDO
    return `<g transform="translate(${x},${y - 4}) rotate(-12)"><rect x="-11" y="-46" width="22" height="58" rx="7" fill="#2b2d3a" stroke="${C2.line}" stroke-width="2.5"/>` +
      `<circle cx="0" cy="-32" r="7.5" fill="#ff3b3b" stroke="${C2.line}" stroke-width="2"/><circle cx="-2" cy="-34" r="2.2" fill="#fff" opacity="0.7"/>` +
      `<rect x="-6" y="-18" width="5" height="4" rx="1" fill="#8a8fa8"/><rect x="1" y="-18" width="5" height="4" rx="1" fill="#8a8fa8"/><rect x="-6" y="-10" width="5" height="4" rx="1" fill="#8a8fa8"/><rect x="1" y="-10" width="5" height="4" rx="1" fill="#8a8fa8"/></g>`;
  },
  phone(x, y) {
    return `<g transform="translate(${x},${y - 6}) rotate(-8)"><rect x="-10" y="-34" width="20" height="36" rx="4" fill="#1d1f2b" stroke="${C2.line}" stroke-width="2.5"/><rect x="-7" y="-30" width="14" height="27" rx="2" fill="#7fd0ff"/></g>`;
  },
  mug(x, y) {
    return `<g transform="translate(${x + 4},${y - 6})"><rect x="-10" y="-16" width="20" height="22" rx="3" fill="#f2f0ea" stroke="${C2.line}" stroke-width="2.5"/><path d="M10,-10 q8,0 8,6 q0,6 -8,6" fill="none" stroke="${C2.line}" stroke-width="2.5"/>` +
      `<path d="M-4,-22 q-4,-8 2,-14 M4,-22 q-4,-8 2,-14" stroke="#fff" stroke-width="2" fill="none" opacity="0.6"/></g>`;
  },
};

const C2_DEFS = `<radialGradient id="c2head" cx="0.36" cy="0.3" r="0.8"><stop offset="0" stop-color="#2c2c36"/><stop offset="0.55" stop-color="#101015"/><stop offset="1" stop-color="#060608"/></radialGradient>
<radialGradient id="c2ball" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#3a3a46"/><stop offset="0.6" stop-color="#121218"/><stop offset="1" stop-color="#060608"/></radialGradient>
<filter id="c2soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="c2glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>`;

if (typeof module !== 'undefined') module.exports = { char2, C2_DEFS, PROP2 };
