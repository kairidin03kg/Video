// ===== style2: персонажи в стиле референса (худые тела, тонкая цветная обводка, круглые глаза) =====
// Подключается последним и переопределяет char()/ik(). Система координат прежняя:
// ступни y=0, голова (0,-392) r70, плечи (±38,-306), бёдра y=-196.
const SH_X = 38, SH_Y = -306, HIP_Y = -196;
let _s2id = 0;
const _grad = {};
function clothGrad(col) {
  const id = 'cg' + col.slice(1);
  _grad[id] = `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(col, 0.14)}"/><stop offset="0.5" stop-color="${col}"/><stop offset="1" stop-color="${shade(col, -0.16)}"/></linearGradient>`;
  return id;
}
function gradDefs() { const s = Object.values(_grad).join(''); return s ? `<defs>${s}</defs>` : ''; }

ik = function (side, hx, hy, turn = 0, pref = [0.75, 0.6]) {
  const sx = side * SH_X * (1 - 0.2 * Math.abs(turn)) + turn * 8, sy = SH_Y, L1 = ARM_L1, L2 = ARM_L2;
  const u = side * (hx - sx), v = hy - sy; let d = Math.hypot(u, v); d = clamp(d, 24, L1 + L2 - 0.5);
  const phi = Math.atan2(u, v), al = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const tu = Math.sin(phi) * d, tv = Math.cos(phi) * d;
  let best = null, bs = -9;
  for (const a0 of [phi + al, phi - al]) { const eu = Math.sin(a0) * L1, ev = Math.cos(a0) * L1; const sc = eu / L1 * pref[0] + ev / L1 * pref[1]; if (sc > bs) { bs = sc; best = [a0, Math.atan2(tu - eu, tv - ev)] } }
  return [best[0] / D2R, (best[1] - best[0]) / D2R];
};
// жесты под узкие плечи
Object.assign(G, {
  rest: s => [s * 58, -140, [0.8, 0.6]],
  hip: s => [s * 52, -200, [1, 0]],
  fists: s => [s * 70, -196, [0.3, 1]],
  palms: s => [s * 105, -262, [0.6, 0.9]],
  shrug: s => [s * 115, -330, [0.5, 1]],
  forward: s => [s * 70, -272, [0.4, 1]],
  guard: s => [s * 60, -336, [0.6, 0.9]],
  cheeks: s => [s * 56, -372, [0.9, 0.5]],
  crossed: s => [-s * 30, -258, [1, 0.5]],
});

char = function (o) {
  const d = { x: 960, y: 900, s: 1, hoodie: '#1fb5a8', pants: '#262d4a', shoe: '#f6f5f1', hair: null, hairColor: '#4a3020', acc: null, outfit: 'hoodie',
    look: [0, 0], blink: 0, eyes: 'normal', mouth: 'smile', brow: 0, armL: [12, 8], armR: [12, 8], legL: 0, legR: 0, lean: 0, glow: 0, glowT: 0, glowCol: 'cyan',
    bob: 0, seated: false, hold: null, holdL: null, flip: 1, cheek: true, headTilt: 0, tears: 0, talk: 0, blushK: 1, shadow: true, turn: 0, sq: 0, fx: null, fxT: 0, rim: 1 };
  o = { ...d, ...o };
  const R0 = 70, neckY = -330, hcy = -392, turn = o.turn;
  const tr = `translate(${o.x},${o.y + o.bob}) scale(${o.s * o.flip * (1 - o.sq * 0.55)},${o.s * (1 + o.sq)}) rotate(${o.lean})`;
  const hOut = shade(o.hoodie, -0.5), pOut = shade(o.pants, -0.45), gid = clothGrad(o.hoodie);
  let g = `<g transform="${tr}">`;
  if (!o.seated && o.shadow) g += `<ellipse cx="0" cy="6" rx="86" ry="14" fill="#1e1308" opacity="0.30" filter="url(#blur6)"/><ellipse cx="0" cy="3" rx="50" ry="7" fill="#120b05" opacity="0.30" filter="url(#blur3)"/>`;
  if (o.glow > 0) { const pr = 1 + 0.06 * Math.sin(o.glowT * 5); g += `<circle cx="0" cy="${hcy}" r="${150 * pr}" fill="url(#${o.glowCol === 'gold' ? 'glowGold' : 'glowCyan'})" opacity="${o.glow}"/>`; }
  // ноги: тонкие трубки + белые кеды
  if (!o.seated) {
    [[-14, o.legL], [14, o.legR]].forEach(([lx, a]) => {
      const L = 192, ex = lx + Math.sin(a * D2R) * L, ey = HIP_Y + Math.cos(a * D2R) * L, dir = turn >= 0 ? 1 : -1;
      g += `<line x1="${lx}" y1="${HIP_Y}" x2="${ex}" y2="${ey}" stroke="${pOut}" stroke-width="25" stroke-linecap="round"/><line x1="${lx}" y1="${HIP_Y}" x2="${ex}" y2="${ey}" stroke="${o.pants}" stroke-width="20" stroke-linecap="round"/>`;
      const sx = ex + dir * 9;
      g += `<path d="M${sx - 24},${ey + 10} Q${sx - 24},${ey - 9} ${sx - 6},${ey - 9} L${sx + 16},${ey - 4} Q${sx + 27},${ey + 1} ${sx + 26},${ey + 10} Z" fill="${o.shoe}" stroke="#9b9893" stroke-width="2.5" stroke-linejoin="round"/>` +
        `<path d="M${sx - 23},${ey + 6} L${sx + 25},${ey + 6}" stroke="#d3cec6" stroke-width="4"/>`;
    });
  }
  const arm = (side, ang) => {
    const sx = side * SH_X * (1 - 0.2 * Math.abs(turn)) + turn * 8, sy = SH_Y, L1 = ARM_L1, L2 = ARM_L2;
    const ex = sx + side * Math.sin(ang[0] * D2R) * L1, ey = sy + Math.cos(ang[0] * D2R) * L1, a2 = ang[0] + ang[1];
    const hx = ex + side * Math.sin(a2 * D2R) * L2, hy = ey + Math.cos(a2 * D2R) * L2;
    let s = `<polyline points="${sx},${sy} ${ex},${ey} ${hx},${hy}" fill="none" stroke="${hOut}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<polyline points="${sx},${sy} ${ex},${ey} ${hx},${hy}" fill="none" stroke="${o.hoodie}" stroke-width="25" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<polyline points="${sx - side * 5},${sy + 4} ${ex - side * 5},${ey}" fill="none" stroke="#fff" stroke-opacity="0.13" stroke-width="6" stroke-linecap="round"/>`;
    if (o.outfit === 'track') s += `<polyline points="${sx},${sy} ${ex},${ey} ${hx},${hy}" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" transform="translate(${side * 7},0)"/>`;
    const handX = hx + side * Math.sin(a2 * D2R) * 8, handY = hy + Math.cos(a2 * D2R) * 8;
    const item = side === 1 ? o.hold : o.holdL;
    if (item) s += holdItem(item, handX, handY, o, side);
    s += `<circle cx="${handX}" cy="${handY}" r="17" fill="url(#handGrad)"/><ellipse cx="${handX - 5}" cy="${handY - 6}" rx="5" ry="3.5" fill="#fff" opacity="0.35"/>`;
    return s;
  };
  g += arm(-1, o.armL);
  // торс: короткое узкое худи с градиентом и тонкой цветной обводкой
  const w = 46 - Math.abs(turn) * 5, top = neckY + 6, bot = HIP_Y + 18;
  g += `<path d="M${-w + 2},${top + 26} Q${-w + 2},${top} ${-w + 24},${top} L${w - 24},${top} Q${w - 2},${top} ${w - 2},${top + 26} L${w + 2},${bot - 10} Q${w + 2},${bot} ${w - 10},${bot} L${-w + 10},${bot} Q${-w - 2},${bot} ${-w - 2},${bot - 10} Z" fill="url(#${gid})" stroke="${hOut}" stroke-width="3"/>`;
  g += `<path d="M${-w},${bot - 40} L${w},${bot - 40} L${w + 1},${bot - 3} L${-w - 1},${bot - 3} Z" fill="${shade(o.hoodie, -0.25)}" opacity="0.35"/>`;
  g += `<g transform="translate(${turn * 10},0)">`;
  if (o.outfit === 'hoodie') {
    g += `<path d="M${-w},${bot - 16} L${w},${bot - 16}" stroke="${hOut}" stroke-width="2" opacity="0.55"/>` +
      `<path d="M-26,${bot - 18} L-20,${bot - 54} L20,${bot - 54} L26,${bot - 18}" fill="none" stroke="${shade(o.hoodie, -0.28)}" stroke-width="2.5"/>` +
      `<path d="M-38,${top + 2} Q0,${top + 30} 38,${top + 2}" fill="${shade(o.hoodie, -0.2)}" stroke="${hOut}" stroke-width="2.5"/>` +
      `<path d="M-9,${top + 14} L-10,${top + 50} M9,${top + 14} L10,${top + 50}" stroke="#f3f1ea" stroke-width="3.5" stroke-linecap="round"/>` +
      C(-10, top + 53, 3.5, '#f3f1ea') + C(10, top + 53, 3.5, '#f3f1ea');
  } else {
    g += `<g transform="scale(0.68,1) translate(0,8)">`;
    if (o.outfit === 'suit') g += `<path d="M-22,${neckY - 6} L0,${neckY + 60} L22,${neckY - 6}Z" fill="#f4f4f6"/><path d="M-48,${neckY - 8} L-20,${neckY - 6} L0,${neckY + 70} L-30,${neckY + 40}Z M48,${neckY - 8} L20,${neckY - 6} L0,${neckY + 70} L30,${neckY + 40}Z" fill="${shade(o.hoodie, -0.25)}"/>` + C(0, neckY + 92, 4, shade(o.hoodie, 0.3)) + C(0, neckY + 112, 4, shade(o.hoodie, 0.3));
    else if (o.outfit === 'cardigan') g += `<path d="M-4,${neckY - 6} L-4,${HIP_Y + 18} M4,${neckY - 6} L4,${HIP_Y + 18}" stroke="${shade(o.hoodie, -0.3)}" stroke-width="3"/><path d="M-20,${neckY - 8} L0,${neckY + 30} L20,${neckY - 8}Z" fill="#f3e9da"/>` + [0, 1, 2].map(i => C(-12, neckY + 50 + i * 30, 4, shade(o.hoodie, 0.35))).join('');
    else if (o.outfit === 'uniform') g += `<path d="M-24,${neckY - 8} L0,${neckY + 16} L24,${neckY - 8}Z" fill="${shade(o.hoodie, 0.3)}"/>${[0, 1, 2, 3].map(i => C(0, neckY + 30 + i * 26, 4.5, '#e6c46a')).join('')}<rect x="-50" y="${neckY + 26}" width="28" height="22" rx="3" fill="${shade(o.hoodie, -0.15)}"/><rect x="22" y="${neckY + 26}" width="28" height="22" rx="3" fill="${shade(o.hoodie, -0.15)}"/><rect x="-66" y="${HIP_Y}" width="132" height="12" fill="#1d1f27"/><rect x="-10" y="${HIP_Y}" width="20" height="12" fill="#e6c46a"/>`;
    else if (o.outfit === 'track') g += `<path d="M0,${neckY - 6} L0,${HIP_Y + 18}" stroke="#e8e8e8" stroke-width="4"/><rect x="-50" y="${neckY - 10}" width="100" height="16" rx="8" fill="${shade(o.hoodie, -0.2)}"/>`;
    else if (o.outfit === 'jacket') g += `<path d="M-26,${neckY - 8} L0,${neckY + 40} L26,${neckY - 8}Z" fill="#e9e4da"/><path d="M0,${neckY + 40} L0,${HIP_Y + 18}" stroke="${shade(o.hoodie, -0.35)}" stroke-width="4"/><path d="M-56,${neckY - 6} L-30,${neckY - 10} L-14,${neckY + 30}Z M56,${neckY - 6} L30,${neckY - 10} L14,${neckY + 30}Z" fill="${shade(o.hoodie, -0.2)}"/>`;
    if (o.acc === 'tie') g += `<path d="M-7,${neckY + 4} L7,${neckY + 4} L10,${neckY + 60} L0,${neckY + 74} L-10,${neckY + 60}Z" fill="#c0392b"/>`;
    if (o.acc === 'bowtie') g += `<path d="M-20,${neckY + 2} L0,${neckY + 10} L20,${neckY + 2} L20,${neckY + 20} L0,${neckY + 12} L-20,${neckY + 20}Z" fill="#e23b6a"/>`;
    if (o.acc === 'mustache_whistle') g += `<line x1="0" y1="${neckY - 6}" x2="10" y2="${neckY + 60}" stroke="#ddd" stroke-width="2"/><rect x="2" y="${neckY + 58}" width="22" height="12" rx="5" fill="#c9ccd3"/>`;
    g += `</g>`;
  }
  if (o.acc === 'phones') g += `<path d="M-40,${neckY - 2} Q0,${neckY + 34} 40,${neckY - 2}" fill="none" stroke="#2b2f3f" stroke-width="7" stroke-linecap="round"/><rect x="-58" y="${neckY - 26}" width="24" height="36" rx="10" fill="#ff8a3d" stroke="#c45f1d" stroke-width="2.5" transform="rotate(-14 -46 ${neckY - 8})"/><rect x="34" y="${neckY - 26}" width="24" height="36" rx="10" fill="#ff8a3d" stroke="#c45f1d" stroke-width="2.5" transform="rotate(14 46 ${neckY - 8})"/>`;
  g += `</g>`;
  // голова: чёрный глянцевый шар без обводки, блик и светлый ободок сбоку
  g += `<g transform="translate(0,${hcy}) rotate(${o.headTilt})">`;
  if (o.hair === 'long' || o.hair === 'ponytail' || o.hair === 'pigtails') g += hairBack(o);
  g += `<circle r="${R0}" fill="url(#headGrad)"/>`;
  const rs = turn >= 0 ? -1 : 1;
  if (o.rim) g += `<path d="M${rs * R0 * 0.25},${R0 * 0.96} A${R0 - 3},${R0 - 3} 0 0,${rs > 0 ? 0 : 1} ${rs * R0 * 0.96},${-R0 * 0.25}" stroke="#7d7d8e" stroke-width="4" fill="none" opacity="0.75"/>`;
  g += `<ellipse cx="-27" cy="-36" rx="22" ry="11" transform="rotate(-32 -27 -36)" fill="#fff" opacity="0.16"/>`;
  g += hair(o);
  g += `<g transform="translate(${turn * 26},0) scale(${1 - 0.12 * Math.abs(turn)},1)">`;
  const lx = o.look[0], ly = o.look[1];
  if (o.cheek) g += `<ellipse cx="-40" cy="26" rx="${13 * o.blushK}" ry="${7 * o.blushK}" fill="#ff8fab" opacity="0.55" filter="url(#blur3)"/><ellipse cx="40" cy="26" rx="${13 * o.blushK}" ry="${7 * o.blushK}" fill="#ff8fab" opacity="0.55" filter="url(#blur3)"/>`;
  [-1, 1].forEach(sd => {
    const er0 = (sd < 0 ? 17 : 19) * (1 + sd * turn * 0.12), ex = sd * 21 + lx * 3, ey = -10 + ly * 2;
    if (o.eyes === 'happy') { g += `<path d="M${ex - er0},${ey + 5} Q${ex},${ey - er0 - 4} ${ex + er0},${ey + 5}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`; }
    else {
      const big = o.eyes === 'wide' ? 1.18 : 1, er = er0 * big, sy = Math.max(0.08, 1 - o.blink);
      const id = 'e' + (++_s2id);
      g += `<g transform="translate(${ex},${ey}) scale(1,${sy})"><clipPath id="${id}"><circle r="${er}"/></clipPath><circle r="${er}" fill="#fff"/>`;
      const pr = er * (o.eyes === 'wide' ? 0.4 : 0.56), px = lx * er * 0.38, py = ly * er * 0.38;
      g += `<circle cx="${px}" cy="${py}" r="${pr}" fill="#0b0b10"/><circle cx="${px - pr * 0.35}" cy="${py - pr * 0.4}" r="${Math.max(2.5, pr * 0.3)}" fill="#fff"/>`;
      const lid = o.eyes === 'half' ? 0.42 : o.eyes === 'sleepy' ? 0.6 : 0;
      if (lid) g += `<rect clip-path="url(#${id})" x="${-er - 2}" y="${-er - 2}" width="${er * 2 + 4}" height="${er * 2 * lid + 2}" fill="#0b0b10"/>`;
      if (o.brow >= 14 && !lid) g += `<rect clip-path="url(#${id})" x="${-er * 2}" y="${-er * 2.6}" width="${er * 4}" height="${er * 2}" fill="#0b0b10" transform="rotate(${-sd * 22})"/>`;
      g += `</g>`;
    }
    const by = ey - er0 - 13, ba = o.brow * sd;
    g += `<path d="M${ex - 13},${by + 3} Q${ex},${by - 4} ${ex + 13},${by + 3}" fill="none" stroke="#f1f1f5" stroke-width="4.5" stroke-linecap="round" transform="rotate(${ba} ${ex} ${by})"/>`;
  });
  if (o.acc === 'glasses') g += `<g fill="none" stroke="#e9eaf2" stroke-width="3.5"><circle cx="-21" cy="-10" r="24"/><circle cx="21" cy="-10" r="24"/><line x1="-2" y1="-12" x2="2" y2="-12"/></g>`;
  if (o.tears > 0) g += `<path d="M-21,10 q-4,${18 * o.tears} 0,${32 * o.tears}" stroke="#8fd3ff" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M21,10 q4,${18 * o.tears} 0,${32 * o.tears}" stroke="#8fd3ff" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  if (o.acc === 'mustache' || o.acc === 'mustache_whistle') g += `<path d="M-24,28 Q-11,17 0,24 Q11,17 24,28 Q11,32 0,28 Q-11,32 -24,28Z" fill="#d8d8de"/>`;
  g += `<g transform="translate(0,-2) scale(0.85)">` + (o.talk > 0.12 ? talkMouth(o.talk) : mouth(o.mouth)) + `</g>`;
  g += `</g>`;
  if (o.fx) g += emoFX(o.fx, o.fxT, turn);
  g += `</g></g>`;
  return g + `<g transform="${tr}">` + arm(1, o.armR) + `</g>`;
};
// градиенты одежды добавляются в кадр после рендера
const _renderFrame0 = renderFrame;
renderFrame = function (T) { const r = _renderFrame0(T); document.getElementById('stage').insertAdjacentHTML('afterbegin', gradDefs()); return r; };
