// ===== эпизод «невидимость»: прозрачный мерцающий герой, поиск взглядом, парящие предметы, новые вставки =====
// Подключается после ep_mind.js.
// Разметка строки:
//   флаг invis        — герой невидим весь план
//   act:vanish        — герой исчезает во время строки
//   act:appear        — герой проявляется
//   act:glitch        — невидимость сбоит (мигает)
//   act:search        — остальные ищут героя взглядом
//   act:float_<item>  — предмет парит в воздухе перед невидимым героем
//   act:jumpscare     — все, кроме героя, подпрыгивают от испуга

let INV_A = 1, INV_FX = 0, _invN = 0;
function invAlpha(line, lt, tm) {
  const a = line.acts, lo = 0.12;
  if (a.includes('vanish')) { const k = clamp((lt - 0.35) / 1.1); return { a: lerp(1, lo, eo(k)) * (k > 0 && k < 1 ? 0.75 + 0.25 * Math.sin(tm * 40) : 1), fx: k > 0 && k < 1 ? 1 : 0.3 }; }
  if (a.includes('appear')) { const k = clamp((lt - 0.3) / 1.0); return { a: lerp(lo, 1, eo(k)) * (k > 0 && k < 1 ? 0.75 + 0.25 * Math.sin(tm * 40) : 1), fx: k > 0 && k < 1 ? 1 : 0 }; }
  if (a.includes('glitch')) { const on = Math.sin(tm * 9) + Math.sin(tm * 23.7) > 0.4; return { a: on ? 1 : lo, fx: 0.8 }; }
  if (line.flags.includes('invis')) return { a: lo + 0.03 * Math.sin(tm * 3), fx: 0 };
  return { a: 1, fx: 0 };
}

const _poseChar2 = poseChar;
poseChar = function (id, emo, line, lt, dur, T, p, sp, acts) {
  const o = _poseChar2(id, emo, line, lt, dur, T, p, sp, acts);
  const has = a => acts.includes(a);
  if (id === 'hero') { o.invA = INV_A; o.invFx = INV_FX; o.invT = T; }
  else {
    if (has('search')) { const sd = hashStr(id); o.look = [Math.sin(T * 1.6 + sd), 0.15 * Math.sin(T * 2.3 + sd)]; o.turn = 0.5 * Math.sin(T * 0.9 + sd); o.eyes = o.eyes === 'happy' ? 'normal' : o.eyes; }
    if (has('jumpscare')) { const k = clamp(lt / 0.5); o.y -= Math.sin(Math.PI * k) * 70 * o.s; o.eyes = 'wide'; o.mouth = 'o'; o.brow = -16; o.fx = 'shock'; o.fxT = T; o.armL = [150, 30]; o.armR = [150, 30]; }
  }
  return o;
};

const _char3 = char;
char = function (o) {
  const a = o.invA === undefined ? 1 : o.invA;
  if (a >= 0.999) return _char3(o);
  const id = 'invF' + (_invN++), seed = Math.floor((o.invT || 0) * 12) % 97;
  const edge = clamp((1 - a) * 1.1) * 0.9;
  const body = _char3({ ...o, invA: 1, shadow: a > 0.6, hold: a < 0.5 ? null : o.hold, holdL: a < 0.5 ? null : o.holdL });
  let s = `<defs><filter id="${id}" x="-40%" y="-20%" width="180%" height="140%">` +
    `<feTurbulence type="fractalNoise" baseFrequency="0.016" numOctaves="1" seed="${seed}" result="n"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="n" scale="${10 + 16 * (1 - a)}" xChannelSelector="R" yChannelSelector="G" result="d"/>` +
    `<feComponentTransfer in="d" result="d2"><feFuncA type="linear" slope="${a.toFixed(3)}"/></feComponentTransfer>` +
    `<feMorphology in="d" operator="dilate" radius="4" result="m"/>` +
    `<feComposite in="m" in2="d" operator="out" result="e"/>` +
    `<feFlood flood-color="#c9f6ff" flood-opacity="${edge.toFixed(3)}"/><feComposite in2="e" operator="in" result="ce"/>` +
    `<feGaussianBlur in="ce" stdDeviation="2.2" result="ceb"/>` +
    `<feMerge><feMergeNode in="d2"/><feMergeNode in="ceb"/></feMerge></filter></defs>`;
  s += `<g filter="url(#${id})">${body}</g>`;
  // искры во время перехода
  if (o.invFx > 0) {
    const tm = o.invT || 0;
    for (let i = 0; i < 14; i++) {
      const ph = (tm * 0.9 + rnd(i + 11)) % 1, x = o.x + (rnd(i) - 0.5) * 220 * o.s, y = o.y - (40 + rnd(i + 4) * 480) * o.s - ph * 120 * o.s;
      s += sparkle(x, y, (10 + 10 * rnd(i + 7)) * o.s, Math.sin(ph * Math.PI) * o.invFx, ph * 180, '#dff9ff');
    }
  }
  return s;
};

const _renderScene2 = renderScene;
renderScene = function (sh, T) {
  const line = sh.line, lt = T - line.start;
  const r0 = invAlpha(line, lt, T);
  INV_A = r0.a; INV_FX = r0.fx; _invN = 0;
  const r = _renderScene2(sh, T);
  INV_A = 1; INV_FX = 0;
  // парящий предмет перед невидимым героем
  const fl = line.acts.find(a => a.startsWith('float_'));
  if (fl && sh.kind !== 'insert') {
    const pos = placeChars(line.loc, ids(line)), p = pos.hero;
    if (p) {
      const s = p[2], x = p[0] + 70 * s + Math.sin(T * 2.1) * 10 * s, y = p[1] - 210 * s + Math.sin(T * 2.7) * 14 * s;
      const item = holdItem(fl.slice(6), 0, 0, {}, 1);
      const [X, Y, S] = r.cam || [960, 540, 1];
      // предмет рисуем поверх в экранных координатах, чтобы его не закрывали
      r.over = `<g transform="translate(${960 + (x - X) * S},${540 + (y - Y) * S}) scale(${S * s * 1.15}) rotate(${Math.sin(T * 1.7) * 12})">${item}</g>` + (r.over || '');
    }
  }
  return r;
};

// --- вставки ---
function bathTiles() { let s = R(-500, -400, 2900, 1900, '#bfe3e6'); for (let x = -480; x < 2400; x += 120) s += `<line x1="${x}" y1="-400" x2="${x}" y2="1500" stroke="#9cc9cd" stroke-width="5"/>`; for (let y = -380; y < 1500; y += 120) s += `<line x1="-500" y1="${y}" x2="2400" y2="${y}" stroke="#9cc9cd" stroke-width="5"/>`; return s; }
Object.assign(INSERTS, {
  // зеркало: в отражении никого, только зубная щётка в воздухе
  mirror(lt, d, T0, line) {
    let s = bathTiles();
    s += `<g transform="translate(960,470)">${R(-430, -420, 860, 840, '#000', 'rx="40" opacity="0.25" filter="url(#blur14)" transform="translate(14,20)"')}${R(-430, -420, 860, 840, '#e9d3a8', 'rx="40" stroke="#b08d56" stroke-width="10"')}`;
    s += R(-390, -380, 780, 760, '#d8eef0', 'rx="26"') + `<g opacity="0.9">${R(-390, -380, 780, 760, '#a9cfd4', 'rx="26" opacity="0.5"')}`;
    for (let x = -360; x < 390; x += 120) s += `<line x1="${x}" y1="-380" x2="${x}" y2="380" stroke="#8fbcc1" stroke-width="4"/>`;
    s += `</g><path d="M-300,-340 L-120,-340 L-380,60 L-390,-120Z" fill="#fff" opacity="0.25"/>`;
    const k = clamp(lt / 0.6), bx = 30 + Math.sin(lt * 5) * 40, by = 120 + Math.sin(lt * 3) * 16;
    s += `<g transform="translate(${bx},${by}) rotate(${-20 + Math.sin(lt * 9) * 25})" opacity="${k}"><rect x="-8" y="-150" width="16" height="190" rx="8" fill="#3bb3ff"/><rect x="-12" y="-170" width="24" height="44" rx="6" fill="#fff" stroke="#ccc" stroke-width="3"/></g>`;
    s += `</g>${R(-500, 940, 2900, 700, '#f3f3f1')}${R(600, 900, 720, 60, '#e5e5e2', 'rx="20"')}`;
    return { svg: s, cam: [960, 520, lerp(1.0, 1.12, eo(lt / d))] };
  },
  // вид от первого лица: руки исчезают
  hands(lt, d, T0, line) {
    let s = R(-500, -400, 2900, 1900, '#2a2440') + C(960, 540, 700, '#5fd3f0', 'opacity="0.25" filter="url(#blur24)"');
    const k = clamp((lt - 0.3) / 1.4), a = lerp(1, 0.08, eo(k));
    s += `<g opacity="${a}">${bigHand(760, 640 + Math.sin(lt * 3) * 8, -112, CAST.hero.hoodie)}${bigHand(1160, 640 + Math.cos(lt * 3) * 8, -68, CAST.hero.hoodie)}</g>`;
    for (let i = 0; i < 26; i++) { const ph = (lt * 0.8 + rnd(i)) % 1; s += sparkle(600 + rnd(i + 3) * 720, 820 - ph * 600, 14 + 14 * rnd(i + 5), Math.sin(ph * Math.PI) * clamp(k * 3) * (1 - clamp((k - 0.9) * 10)), ph * 200, '#dff9ff'); }
    return { svg: s, cam: [960, 540, lerp(1.0, 1.1, eo(lt / d))], shake: k > 0 && k < 1 ? 2 : 0 };
  },
});

// --- кадрирование: гэги невидимости должны быть видны целиком ---
const _chooseFraming0 = chooseFraming;
chooseFraming = function (line, p, locChanged, ctr) {
  const a = line.acts;
  if (a.includes('fall') || a.includes('jumpscare')) return { type: 'wide' };
  if (a.some(x => x.startsWith('float_'))) return p % 2 ? { type: 'wide' } : { type: 'medium' };
  return _chooseFraming0(line, p, locChanged, ctr);
};
