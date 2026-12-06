// ===== anim v2: актёрская игра персонажей, глубина кадра, массовка, передний план =====
// Подключается после shots.js и переопределяет poseChar/placeChars.

// --- жесты: цель кисти в локальных координатах персонажа (плечи ±56,-298; голова 0,-392 r70; бёдра y -190) ---
const G = {
  rest: s => [s * 80, -142, [0.8, 0.6]],
  hip: s => [s * 72, -205, [1, 0]],
  chin: s => [s * 16, -334, [0.5, 0.9]],
  cheeks: s => [s * 62, -372, [0.9, 0.5]],
  mouth: s => [s * 4, -352, [0.6, 0.8]],
  eyes: s => [s * 30, -386, [0.8, 0.6]],
  headgrab: s => [s * 74, -448, [1, -0.1]],
  wave: (s, t) => [s * (150 + Math.sin(t * 9) * 32), -525, [1, 0.3]],
  point: s => [s * 205, -345, [0.3, 1]],
  fistup: s => [s * 92, -565, [1, 0]],
  palms: s => [s * 125, -262, [0.6, 0.9]],
  shrug: s => [s * 135, -335, [0.5, 1]],
  chest: s => [-s * 8, -282, [0.7, 0.8]],
  crossed: s => [-s * 42, -258, [1, 0.5]],
  forward: s => [s * 84, -272, [0.4, 1]],
  guard: s => [s * 78, -338, [0.6, 0.9]],
  fists: s => [s * 96, -196, [0.3, 1]],
  phoneEar: s => [s * 58, -404, [0.6, 0.9]],
  phoneLook: s => [s * 40, -300, [0.6, 0.9]],
};
// эмоция -> варианты [левая, правая], значок, наклон корпуса
const ACT = {
  neutral: { v: [['rest', 'hip'], ['rest', 'rest'], ['hip', 'rest']], lean: 0 },
  happy: { v: [['palms', 'palms'], ['rest', 'wave'], ['hip', 'fistup']], fx: 'sparkle', lean: -2, bounce: 1 },
  grin: { v: [['hip', 'point'], ['hip', 'fistup'], ['rest', 'point']], lean: -2, bounce: 1 },
  shock: { v: [['cheeks', 'cheeks'], ['rest', 'mouth'], ['headgrab', 'headgrab']], fx: 'shock', lean: -7, pop: 1 },
  scared: { v: [['guard', 'guard'], ['headgrab', 'headgrab'], ['mouth', 'guard']], fx: 'sweat', lean: -6, shake: 1, pop: 1 },
  angry: { v: [['fists', 'fists'], ['hip', 'point'], ['fists', 'fists']], fx: 'anger', lean: 6, pop: 1 },
  smug: { v: [['crossed', 'crossed'], ['hip', 'chin'], ['hip', 'hip']], lean: -3 },
  think: { v: [['crossed', 'chin'], ['hip', 'chin'], ['rest', 'chin']], fx: 'question', lean: 2 },
  sleepy: { v: [['rest', 'rest']], lean: 4 },
  cry: { v: [['eyes', 'eyes'], ['rest', 'eyes']], lean: 5, pop: 1 },
  love: { v: [['chest', 'chest'], ['chest', 'chest']], fx: 'hearts', lean: -3 },
  sad: { v: [['rest', 'rest'], ['chest', 'rest']], fx: 'gloom', lean: 5 },
};
const L2T = {}; // кэш: id+line -> вариант

function handTarget(name, side, t) { return (G[name] || G.rest)(side, t); }
function blendT(a, b, k) { return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), b[2]]; }
function envAt(line, T) { const e = line.env || []; const f = Math.floor((T - line.start) * 30); return e[f] || 0; }
function envSmooth(line, T) { let s = 0; for (let i = -3; i <= 3; i++) s += envAt(line, T + i / 30); return s / 7; }

function poseChar(id, emo, line, lt, dur, T, p, sp, acts) {
  const base = CAST[id] || CAST.npc1, face = FACE[emo] || FACE.neutral, seed = hashStr(id);
  const A = ACT[emo] || ACT.neutral;
  const tl = T - line.start;                       // время от начала реплики
  const o = { ...base, x: p[0], y: p[1], s: p[2] * base.s, eyes: face.eyes, mouth: face.mouth, brow: face.brow,
    look: (face.look || [0, 0]).slice(), tears: face.tears || 0, blushK: face.blushK || 1, sq: 0, turn: 0 };
  o.blink = blinkAt(T, seed);
  // дыхание и перенос веса — персонаж никогда не стоит «статуей»
  o.bob = Math.sin(T * 2.2 + seed) * 3;
  o.lean = Math.sin(T * 0.9 + seed) * 2.2 + (A.lean || 0) * eo(clamp(tl / 0.35));
  o.x += Math.sin(T * 0.6 + seed * 1.7) * 7;
  o.headTilt = Math.sin(T * 1.1 + seed) * 3 + (emo === 'sad' || emo === 'cry' ? 8 : 0) + (emo === 'love' ? -7 : 0);
  // поворот к партнёру
  let tx = p.focusX;
  if (sp && sp.pos && sp.id !== id) tx = sp.pos[0];
  if (tx !== undefined && Math.abs(tx - p[0]) > 40) o.turn = clamp((tx - p[0]) / 260, -0.7, 0.7);
  else o.turn = Math.sin(T * 0.45 + seed) * 0.25;
  // взгляд: в сторону партнёра + микродвижения глаз (саккады)
  const sk = Math.floor(T / 1.35 + rnd(seed) * 3);
  o.look[0] = clamp(o.look[0] + o.turn * 1.1 + (rnd(sk + seed) - 0.5) * 0.5, -1, 1);
  o.look[1] = clamp(o.look[1] + (rnd(sk * 3 + seed) - 0.5) * 0.35, -1, 1);
  // поза рук по эмоции, с переходом из покоя в начале реплики
  const key = id + '|' + line.start;
  if (L2T[key] === undefined) L2T[key] = Math.floor(rnd(seed + Math.round(line.start * 7)) * A.v.length);
  const [gl, gr] = A.v[L2T[key]];
  const kIn = eo(clamp(tl / 0.32));
  let hl = blendT(handTarget('rest', -1, T), handTarget(gl, -1, T), kIn);
  let hr = blendT(handTarget('rest', 1, T), handTarget(gr, 1, T), kIn);
  // «живые» руки: лёгкое покачивание
  hl[0] += Math.sin(T * 1.7 + seed) * 6; hl[1] += Math.sin(T * 2.3 + seed) * 5;
  hr[0] += Math.sin(T * 1.9 + seed * 2) * 6; hr[1] += Math.sin(T * 2.1 + seed * 3) * 5;
  // всплеск эмоции: сжатие -> вытягивание
  if (A.pop) o.sq = -0.09 * Math.cos(tl * 17) * Math.exp(-tl * 5.5);
  if (A.bounce) o.bob -= Math.abs(Math.sin(T * 6 + seed)) * 7;
  if (A.shake) { o.x += Math.sin(T * 41) * 3; hl[0] += Math.sin(T * 37) * 5; hr[0] += Math.sin(T * 43) * 5; }
  if (A.fx) { o.fx = A.fx; o.fxT = T; }
  if (emo === 'shock') { o.bob -= 26 * Math.sin(clamp(tl / 0.35) * Math.PI); }
  // говорящий: липсинк + жесты на ударных слогах + кивки
  if (sp && sp.id === id) {
    const e = envAt(sp.line, T), es = envSmooth(sp.line, T);
    o.talk = e;
    o.headTilt += Math.sin(T * 5.3) * 5 * es; o.bob -= es * 6;
    o.sq += es * 0.025;
    if (['neutral', 'happy', 'grin', 'smug', 'think', 'angry', 'love'].includes(emo)) {
      const beat = handTarget(Math.floor(tl / 1.6 + seed) % 2 ? 'palms' : 'shrug', 1, T);
      hr = blendT(hr, [beat[0], beat[1] - es * 60, beat[2]], clamp(es * 1.6));
    }
  } else if (sp && sp.id !== id) {
    o.headTilt += Math.sin(T * 2.2 + seed) * 3 * (emo === 'neutral' ? 1 : 0.4); // слушатель кивает
  }
  // предметы и действия
  const has = a => acts.includes(a);
  if (id === 'hero') {
    if (has('remote')) { o.hold = 'remote'; hr = handTarget('forward', 1, T); hr[1] -= 30; o.glow = 0.5; o.glowT = T; o.look = [0.6, 0.7]; }
    if (has('remote_broken')) { o.hold = 'remote_broken'; hr = handTarget('forward', 1, T); o.look = [0.6, 0.7]; }
    if (has('phone')) { o.hold = 'phone'; hr = handTarget('phoneLook', 1, T); o.look = [0.5, 0.8]; }
    if (has('cake')) { o.hold = 'cake'; hr = [70, -262, [0.4, 1]]; hl = [-70, -262, [0.4, 1]]; o.holdL = null; }
    if (has('tray')) { o.hold = 'tray'; hr = [96, -250, [0.4, 1]]; }
    if (has('pocket')) { hr = [62, -205, [0.5, 1]]; o.look = [0.5, 0.9]; o.turn = 0.4; }
    if (has('dodge')) { o.lean = -16 * eo(lt / 0.3); o.x -= 90 * eo(lt / 0.3); hl = handTarget('guard', -1); hr = handTarget('guard', 1); }
    if (has('jump')) { const k = eo(clamp(lt / 0.35)); o.lean = -55 * k; o.y -= 130 * Math.sin(clamp(lt / 0.6) * Math.PI); o.x -= 230 * k; hl = [-40, -600, [1, 0]]; hr = [40, -600, [1, 0]]; o.legL = 30; o.legR = -20; o.eyes = 'wide'; }
    if (has('catch')) { hl = [-30, -580, [1, 0]]; hr = [30, -580, [1, 0]]; o.hold = 'ball'; }
    if (has('shelf')) { hr = [240, -300, [0.2, 1]]; o.lean = -10; }
    if (has('drawer')) { hr = [110, -170, [0.3, 1]]; o.lean = 8; }
    if (has('bike') || has('radio') || has('soup')) { hl = handTarget('rest', -1); hr = handTarget('chin', 1); o.fx = 'question'; }
  }
  if (has('notebook') && (id === (sp && sp.id) || id === 'lyoha')) { o.hold = 'notebook'; hr = handTarget('forward', 1, T); hr[1] -= 20; }
  if (has('icecream') && id === 'sonya') { o.hold = 'icecream'; hr = [70, -330, [0.5, 1]]; }
  if (has('icecream_drop') && id === 'sonya') { hr = [150, -300, [0.3, 1]]; o.mouth = 'o'; o.eyes = 'wide'; }
  if (has('money') && id === 'boss') { o.hold = 'money'; hr = handTarget('forward', 1, T); }
  if (has('coffee') && id === 'mom') o.hold = 'coffee';
  if (has('hug') && id === 'mom') { hl = [-120, -330, [1, 0.3]]; hr = [120, -330, [1, 0.3]]; }
  if (has('crowd') && id !== 'hero') { hr = handTarget('fistup', 1, T); hr[1] += Math.sin(T * 8 + seed) * 25; }
  if (has('confetti') && id === 'host') { hl = handTarget('fistup', -1, T); hr = handTarget('fistup', 1, T); }
  // ходьба/бег
  let walking = (has('run') || has('walk')) && (id === 'hero' || (!line.chars.hero && id === ids(line)[0]) || id === 'sonya');
  if (has('walk_away') && id === 'lyoha') { walking = true; o.x += lt * 260; o.turn = 0.75; o.look = [1, 0.3]; }
  if (p.entry && id === 'hero') { const k = clamp(lt / 1.1); if (k < 1) { walking = true; o.x += (1 - eo(k)) * -520; o.turn = 0.7; } }
  if (walking) {
    const run = has('run'), ph = T * (run ? 12 : 8), a = run ? 32 : 20;
    o.legL = Math.sin(ph) * a; o.legR = -Math.sin(ph) * a;
    hl = [-70 - Math.sin(ph) * (run ? 70 : 40), run ? -230 : -160, [0.6, 0.8]]; hr = [70 + Math.sin(ph) * (run ? 70 : 40), run ? -230 : -160, [0.6, 0.8]];
    o.bob = -Math.abs(Math.sin(ph)) * (run ? 14 : 8); o.lean = run ? 10 : 3;
    if (!p.entry && !has('walk_away')) o.x += (lt - dur / 2) * (run ? 320 : 140);
    if (o.turn === 0 || Math.abs(o.turn) < 0.5) o.turn = 0.7;
  }
  if (has('kick') && id === 'npc1') { o.legR = lerp(-30, 75, eo(clamp(lt / 0.3))); hl = handTarget('palms', -1); }
  if (has('fall') && (id === 'gosha' || id === 'robber')) { const k = eo(clamp(lt / 0.5)); o.lean = 75 * k; o.y += 40 * k; o.eyes = 'wide'; o.mouth = 'o'; hl = [-60, -520, [1, 0]]; hr = [60, -520, [1, 0]]; o.fx = 'shock'; o.fxT = T; }
  // руки через IK
  o.armL = ik(-1, hl[0], hl[1], o.turn, hl[2]);
  o.armR = ik(1, hr[0], hr[1], o.turn, hr[2]);
  return o;
}

// --- расстановка с глубиной: второй ряд, перекрытие, разный масштаб ---
const _placeChars0 = placeChars;
placeChars = function (locName, list) {
  const pos = _placeChars0(locName, list);
  const others = list.filter(k => k !== 'hero');
  others.forEach((k, i) => {
    const p = pos[k]; if (!p) return;
    if (list.length >= 3 && i % 2 === 1) pos[k] = [p[0] + (i % 4 === 1 ? 70 : -70), p[1] - 70, p[2] * 0.86];
    else if (list.length === 2) pos[k] = [p[0], p[1] - 22, p[2] * 0.96];
  });
  return pos;
};

// --- массовка на заднем плане: прохожие ходят ---
const EXTRAS = { street_day: 3, city_day: 4, crosswalk: 2, school_hall: 3, village: 1, stadium: 0, city_night: 2 };
function extras(locName, T) {
  const n = EXTRAS[locName] || 0; if (!n) return '';
  const loc = LOC[locName]; const gy = (loc.slots[0] || [0, 880])[1] - 95;
  let s = '';
  for (let i = 0; i < n; i++) {
    const dir = i % 2 ? 1 : -1, sp = 70 + rnd(i + 3) * 60, span = 3200;
    let x = ((T * sp * dir + rnd(i + 11) * span) % span + span) % span - 640;
    const ph = T * 7 + i * 2, id = ['npc1', 'npc2', 'npc3'][i % 3];
    const o = { ...CAST[id], x, y: gy - i * 8, s: 0.6, hoodie: ['#c9785f', '#6a9bb5', '#b59a5a', '#8c79b5'][i % 4], legL: Math.sin(ph) * 20, legR: -Math.sin(ph) * 20,
      armL: [Math.sin(ph) * 22 + 6, 12], armR: [-Math.sin(ph) * 22 + 6, 12], bob: -Math.abs(Math.sin(ph)) * 5, turn: dir * 0.75, look: [dir, 0], blink: blinkAt(T, i + 50), mouth: 'small', eyes: 'normal', rim: 0 };
    s += `<g opacity="0.92" filter="url(#blur3)">${char(o)}</g>`;
  }
  return s;
}

// --- передний план: стол/стойка перед персонажами в средних и крупных планах (как у конкурента) ---
const FG_TABLE = { home_kitchen: ['#b9824f', '#8d5d33'], cafe: ['#c79567', '#8d5d33'], office: ['#3a3f52', '#24283a'], police: ['#6b5a48', '#4a3d30'],
  canteen: ['#c9ccd3', '#9aa0aa'], tv_studio: ['#5b2e8a', '#3a1a5c'] };
function fgTable(locName, fr, pos, list) {
  const c = FG_TABLE[locName]; if (!c || !(fr.type === 'medium' || fr.type === 'close')) return '';
  const tg = fr.type === 'close' && pos[fr.target] ? [fr.target] : list;
  let top = -9999; tg.forEach(k => { const p = pos[k]; if (p) top = Math.max(top, p[1] - 170 * p[2] * (CAST[k] ? CAST[k].s : 1)); });
  if (top < -2000) return '';
  return `<g>${R(-600, top, 3100, 900, c[0])}${R(-600, top, 3100, 14, shade(c[0], 0.18))}${R(-600, top + 14, 3100, 26, c[1], 'opacity="0.5"')}` +
    `${E(960, top + 4, 1500, 10, '#fff', 'opacity="0.12" filter="url(#blur6)"')}</g>`;
}

// --- свет локации поверх кадра: тёплые лучи днём, синий полумрак + тёплые пятна ночью ---
const LIGHT = { home_kitchen: 'sun', home_living: 'sun', classroom: 'sun', school_hall: 'sun', office: 'sunset', cafe: 'warm', canteen: 'sun', store: 'warm',
  police: 'cool', party: 'party', hero_room_night: 'night', city_night: 'night', rooftop_night: 'night', tv_studio: 'stage', street_day: 'day', city_day: 'day', crosswalk: 'day', village: 'sunset', stadium: 'day' };
function lightFX(locName, T) {
  const k = LIGHT[locName]; let s = '';
  if (k === 'sun' || k === 'sunset') {
    const col = k === 'sun' ? '#fff1c9' : '#ffb26b';
    for (let i = 0; i < 4; i++) { const x = 200 + i * 300 + Math.sin(T * 0.3 + i) * 20; s += `<path d="M${x},-300 L${x + 160},-300 L${x + 760},1500 L${x + 420},1500Z" fill="${col}" opacity="${0.08 + 0.03 * Math.sin(T * 0.7 + i)}" filter="url(#blur24)"/>`; }
    s += R(-600, -400, 3100, 1900, k === 'sun' ? '#ffcf8a' : '#ff8a4a', `opacity="${k === 'sun' ? 0.06 : 0.12}" style="mix-blend-mode:soft-light"`);
    for (let i = 0; i < 14; i++) { const x = (rnd(i) * 1900 + T * 12 * (1 + rnd(i + 1))) % 1900, y = (rnd(i + 5) * 900 + Math.sin(T * 0.8 + i) * 30); s += C(x, y, 2 + rnd(i + 2) * 3, '#fff6dc', `opacity="${0.25 + 0.25 * Math.sin(T * 2 + i)}"`); }
  } else if (k === 'night') {
    s += R(-600, -400, 3100, 1900, '#1c2a6b', 'opacity="0.22" style="mix-blend-mode:multiply"');
    s += C(1500, 300, 520, '#ffb45a', 'opacity="0.10" filter="url(#blur24)"') + C(300, 700, 420, '#7a5cff', 'opacity="0.10" filter="url(#blur24)"');
  } else if (k === 'party') {
    s += R(-600, -400, 3100, 1900, '#3a2a7a', 'opacity="0.16" style="mix-blend-mode:multiply"');
    for (let i = 0; i < 3; i++) { const x = 400 + i * 600 + Math.sin(T * 0.9 + i * 2) * 200; s += `<path d="M${x},-200 L${x - 120},1300 L${x + 120},1300Z" fill="${['#ff6bd6', '#6bd6ff', '#ffd66b'][i]}" opacity="0.08" filter="url(#blur14)"/>`; }
  } else if (k === 'warm') {
    s += R(-600, -400, 3100, 1900, '#ffb46b', 'opacity="0.08" style="mix-blend-mode:soft-light"') + C(960, 200, 600, '#ffd9a0', 'opacity="0.10" filter="url(#blur24)"');
  } else if (k === 'stage') {
    for (let i = 0; i < 2; i++) { const x = 600 + i * 720; s += `<path d="M${x},-300 L${x - 260},1300 L${x + 260},1300Z" fill="#fff4d6" opacity="0.10" filter="url(#blur24)"/>`; }
  } else if (k === 'cool') {
    s += R(-600, -400, 3100, 1900, '#6b8fd6', 'opacity="0.08" style="mix-blend-mode:soft-light"');
  } else if (k === 'day') {
    s += C(1700, -100, 700, '#fff2c4', 'opacity="0.14" filter="url(#blur24)"');
  }
  return s;
}
