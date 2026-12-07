// ===== эпизод «чтение мыслей»: пузыри мыслей, шум голосов, передача предметов, глубина резкости, новые вставки =====
// Подключается после style2.js.

// --- герой в утверждённом виде: бирюзовое худи + оранжевая шапка ---
Object.assign(CAST.hero, { hoodie: '#2fb7a8', hair: 'beanie', hairColor: '#f07a2b', acc: null });
// головные уборы выше, чтобы брови и глаза всегда были видны (как у референса)
const _hair0 = hair;
hair = function (o) { const s = _hair0(o); return ['cap', 'beanie', 'policecap', 'flatcap'].includes(o.hair) ? `<g transform="translate(0,-20)">${s}</g>` : s; };

// --- позы: мысль (рот закрыт), записывает, головная боль, передача предмета ---
const _poseChar1 = poseChar;
poseChar = function (id, emo, line, lt, dur, T, p, sp, acts) {
  const o = _poseChar1(id, emo, line, lt, dur, T, p, sp, acts);
  const has = a => acts.includes(a);
  if (line.flags.includes('thought') && sp && sp.id === id) { o.talk = 0; o.headTilt += Math.sin(T * 1.3) * 3; }
  if (has('write') && id === 'hero') { o.holdL = 'notebook'; o.armL = ik(-1, -40, -262, o.turn, [0.4, 1]); o.armR = ik(1, -6 + Math.sin(T * 14) * 10, -250 + Math.cos(T * 11) * 6, o.turn, [0.4, 1]); o.look = [-0.3, 0.9]; }
  if ((has('headache') || (has('noise') && id === 'hero')) && id === 'hero') {
    const k = eo(clamp(lt / 0.3)), sh = Math.sin(T * 30) * 4 * k;
    o.armL = ik(-1, -66 + sh, -440, o.turn, [1, -0.1]); o.armR = ik(1, 66 - sh, -440, o.turn, [1, -0.1]);
    o.eyes = 'half'; o.mouth = 'wavy'; o.brow = -14; o.fx = 'shock'; o.fxT = T; o.headTilt += Math.sin(T * 9) * 4;
  }
  if (has('fall') && id === 'boss') { const k = eo(clamp(lt / 0.5)); o.lean = 70 * k; o.y += 40 * k; o.eyes = 'wide'; o.mouth = 'o'; o.fx = 'shock'; o.fxT = T; }
  // передача: первый в разметке отдаёт второму
  const g = acts.find(a => a.startsWith('give_'));
  if (g) {
    const order = Object.keys(line.chars), giver = order[0], recv = order[1], item = g.slice(5);
    if (id === giver || id === recv) {
      const pos = placeChars(line.loc, ids(line)), pg = pos[giver], pr = pos[recv];
      if (pg && pr) {
        const k = clamp(lt / Math.min(dur, 2.4)), mid = (pg[0] + pr[0]) / 2, me = id === giver ? pg : pr, side = Math.sign(mid - me[0]) || 1;
        const reach = id === giver ? eio(clamp(k / 0.4)) * (1 - eio(clamp((k - 0.62) / 0.3))) : eio(clamp((k - 0.22) / 0.3)) * (1 - eio(clamp((k - 0.7) / 0.3)) * 0.6);
        const lx = (mid - o.x) / o.s, rest = [side * 58, -150];
        const hx = lerp(rest[0], lx, reach), hy = lerp(rest[1], -262, reach);
        const a = ik(side, hx, hy, o.turn, [0.5, 1]);
        if (side > 0) o.armR = a; else o.armL = a;
        const holding = id === giver ? k < 0.5 : k >= 0.5;
        const key = side > 0 ? 'hold' : 'holdL';
        o.hold = side > 0 ? null : o.hold; o.holdL = side < 0 ? null : o.holdL;
        if (holding) o[key] = item === 'money' ? 'money' : item === 'ball' ? 'ball' : item === 'phone' ? 'phone' : 'notebook';
        o.turn = clamp(side * 0.5, -0.7, 0.7); o.look = [side, 0.2];
      }
    }
  }
  return o;
};

// --- глубина резкости: фон размыт на средних и крупных планах ---
let DOF = 0, _dofDepth = 0;
Object.keys(LOC).forEach(k => {
  const d0 = LOC[k].draw;
  LOC[k].draw = function (t, st) { _dofDepth++; const s = d0.call(this, t, st); _dofDepth--; return DOF && !_dofDepth ? `<g filter="url(#dof${DOF})">${s}</g>` : s; };
});
const _extras0 = extras;
extras = function (loc, T) { const s = _extras0(loc, T); return DOF && s ? `<g filter="url(#dof${DOF})">${s}</g>` : s; };
const DOF_DEFS = `<defs><filter id="dof3" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="3.2"/></filter><filter id="dof5" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5"/></filter></defs>`;

// --- пузырь мысли (в экранных координатах, всегда в кадре) ---
function wrapText(t, n) { const w = t.split(' '), L = ['']; w.forEach(x => { if ((L[L.length - 1] + ' ' + x).trim().length > n) L.push(x); else L[L.length - 1] = (L[L.length - 1] + ' ' + x).trim(); }); return L; }
function thoughtBubble(hx, hy, text, lt, dur, seed = 0) {
  const a = back(clamp(lt / 0.32)), fade = 1 - clamp((lt - dur + 0.15) / 0.15);
  if (a <= 0 || fade <= 0) return '';
  const lines = wrapText(text, 22), fs = 48, lh = 58, w = Math.max(...lines.map(l => l.length)) * fs * 0.52 + 100, h = lines.length * lh + 76;
  let bx = hx + (hx < 960 ? 160 : -160), by = hy - 150 - h / 2;
  bx = clamp(bx, w / 2 + 40, 1920 - w / 2 - 40); by = clamp(by, h / 2 + 40, 1080 - h / 2 - 40);
  const shown = Math.floor(text.length * clamp((lt - 0.12) / Math.min(0.9, Math.max(0.35, dur * 0.3))));
  let s = `<g opacity="${fade}" transform="translate(${bx},${by}) scale(${a})" filter="url(#soft)">`;
  // облако из кругов
  const n = Math.max(7, Math.round(w / 60));
  for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, r = 46 + 12 * rnd(i + seed); s += C(Math.cos(t) * (w / 2 - 20), Math.sin(t) * (h / 2 - 14), r, '#fff', 'stroke="#1a1a24" stroke-width="5"'); }
  s += `<rect x="${-w / 2 + 6}" y="${-h / 2 + 4}" width="${w - 12}" height="${h - 8}" rx="${h / 2 - 4}" fill="#fff"/>`;
  for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, r = 46 + 12 * rnd(i + seed) - 5; s += C(Math.cos(t) * (w / 2 - 20), Math.sin(t) * (h / 2 - 14), r, '#fff'); }
  let rest = shown;
  lines.forEach((l, i) => { const part = l.slice(0, Math.max(0, rest)); rest -= l.length + 1; s += T(0, -((lines.length - 1) * lh) / 2 + i * lh + 14, fs, part.replace(/&/g, '&amp;').replace(/</g, '&lt;'), '#1a1a24', 'font-weight="800" text-anchor="middle" font-style="italic"'); });
  s += `</g>`;
  // хвост из кружков к голове
  for (let i = 0; i < 3; i++) { const k = (i + 1) / 4, x = lerp(bx, hx, 0.55 + k * 0.4), y = lerp(by + h / 2, hy - 60, 0.55 + k * 0.4), r = 18 - i * 5; s += C(x, y, r * a, '#fff', `stroke="#1a1a24" stroke-width="4" opacity="${fade}"`); }
  return s;
}
const NOISE_WORDS = ['late again…', 'pizza?', 'why me', 'so tired', 'rent!!', 'he looks weird', 'is it Friday?', 'my feet…', 'cute dog!', 'forgot keys', 'I hate Mondays', 'call mom', 'what time is it', 'so hungry', 'did I lock it?', 'ugh', 'nobody cares', 'that shirt…'];
function noiseOverlay(lt, tm) {
  let s = '';
  const n = Math.min(16, 4 + Math.floor(lt * 5));
  for (let i = 0; i < n; i++) {
    const ph = ((lt * 0.7 + rnd(i) * 3) % 1.6) / 1.6, a = Math.sin(ph * Math.PI);
    const x = 160 + rnd(i + 3) * 1600, y = 110 + rnd(i + 9) * 640, txt = NOISE_WORDS[i % NOISE_WORDS.length], w = txt.length * 22 + 60;
    s += `<g transform="translate(${x},${y}) scale(${0.7 + 0.3 * a}) rotate(${(rnd(i + 5) - 0.5) * 10})" opacity="${Math.min(1, a * 1.3)}"><rect x="${-w / 2}" y="-36" width="${w}" height="70" rx="35" fill="#fff" stroke="#1a1a24" stroke-width="5"/>${T(0, 12, 36, txt, '#1a1a24', 'font-weight="800" text-anchor="middle" font-style="italic"')}</g>`;
  }
  return s + R(0, 0, 1920, 1080, '#ff3d6a', `opacity="${0.05 + 0.04 * Math.sin(tm * 9)}"`);
}

const _renderScene1 = renderScene;
renderScene = function (sh, T) {
  const t = sh.fr.type;
  DOF = t === 'close' || t === 'ots' ? 5 : t === 'medium' ? 3 : 0;
  const r = _renderScene1(sh, T);
  DOF = 0;
  r.inner = DOF_DEFS + r.inner;
  const line = sh.line, lt = T - line.start, dur = line.dur + 0.3;
  if (line.flags.includes('thought') && line.speaker) {
    const pos = placeChars(line.loc, ids(line)), p = pos[line.speaker];
    const [X, Y, S] = r.cam;
    let hx = 960, hy = 300;
    if (p && !(t === 'ots' && sh.fr.listener === line.speaker)) { const h = headPos(line.speaker, p); hx = 960 + (h[0] - X) * S; hy = 540 + (h[1] - Y) * S; }
    r.over = (r.over || '') + thoughtBubble(hx, hy, line.text, lt, dur, hashStr(line.text) % 50);
  }
  if (line.acts.includes('noise') || line.flags.includes('noise')) r.over = (r.over || '') + noiseOverlay(lt, T);
  return r;
};

// --- новые вставки ---
function deskBG() { let s = R(-500, -400, 2900, 1900, 'url(#deskTop)'); for (let i = 0; i < 18; i++) { const y = -200 + i * 80; s += `<path d="M-400,${y} Q600,${y + 20 * rnd(i)} 2320,${y + 8}" stroke="#9b6131" stroke-width="3" fill="none" opacity="0.3"/>`; } return s; }
Object.assign(INSERTS, {
  test_paper(lt, d, T0, line) {
    let s = deskBG();
    s += `<g filter="url(#dof5)">${C(380, 220, 110, '#d9342b')}${C(400, 130, 26, '#3a8a3a')}${C(1600, 860, 120, '#f2f0ea')}${C(1600, 860, 90, '#6b3f22')}</g>`;
    s += `<g transform="translate(960,560) rotate(-3)">${R(-380, -460, 760, 920, '#000', 'opacity="0.22" filter="url(#blur14)" transform="translate(14,18)"')}${R(-380, -460, 760, 920, 'url(#paperGrad)', 'rx="8"')}`;
    for (let i = 0; i < 12; i++) s += `<line x1="-330" y1="${-300 + i * 62}" x2="330" y2="${-300 + i * 62}" stroke="#9db7e0" stroke-width="2"/>`;
    s += T(-330, -360, 44, 'MATH TEST', '#1f3a8a', 'font-weight="900"');
    for (let i = 0; i < 10; i++) s += T(-320, -258 + i * 62, 34, `${i + 1}. ${'BCADBACDBA'[i]}`, '#1f3a8a', `font-style="italic" font-weight="700" opacity="${clamp(lt * 6 - i * 0.4)}"`) + `<path d="M-120,${-270 + i * 62} l12,14 l26,-30" stroke="#d9342b" stroke-width="7" fill="none" opacity="${clamp(lt * 6 - i * 0.4)}"/>`;
    const k = back(clamp((lt - 0.7) / 0.35));
    if (k > 0) s += `<g transform="translate(190,-250) rotate(-14) scale(${k})">${C(0, 0, 150, 'none', 'stroke="#d9342b" stroke-width="12"')}${T(0, 34, 110, line.param || '100', '#d9342b', 'font-weight="900" text-anchor="middle"')}${T(0, 92, 34, 'A+', '#d9342b', 'font-weight="900" text-anchor="middle"')}</g>`;
    s += `</g>`;
    return { svg: s, cam: [960, 540, lerp(1.05, 1.18, eo(lt / d))], shake: lt > 0.7 && lt < 0.9 ? 6 : 0 };
  },
  stat(lt, d, T0, line) {
    const [label, val, suf = ' m'] = (line.param || 'STAT:10').split(':');
    let s = R(-500, -400, 2900, 1900, '#1d1838') + C(960, 540, 700, '#7a5cff', 'opacity="0.3" filter="url(#blur24)"');
    s += `<g transform="translate(960,520)">${char({ ...CAST.hero, x: -420, y: 420, s: 1.6, eyes: 'half', mouth: 'smirk', brow: -8, armL: [12, 8], armR: [12, 8], look: [0.6, -0.2], glow: 0.6, glowT: T0, turn: 0.3 })}</g>`;
    s += statPlate(1200, 460, label, val * eo(clamp(lt / 0.8)), clamp(lt / 0.3), +val, 2.2, '#5fd3f0', suf);
    for (let i = 0; i < 6; i++) s += ring(960 - 420, 300, clamp((lt - i * 0.35) % 2.1 / 1.2), 380, '#bff3ff');
    return { svg: s, cam: [960, 540, lerp(1.0, 1.08, eo(lt / d))] };
  },
  cash(lt, d, T0, line) {
    const tgt = +(line.param || 1000000), v = Math.round(tgt * eo(clamp(lt / 1.1)));
    let s = R(-500, -400, 2900, 1900, '#1a3a2a') + C(960, 540, 700, '#3dff7a', 'opacity="0.18" filter="url(#blur24)"');
    for (let i = 0; i < 16; i++) { const a = (T0 * 40 + i * 26) % 360; s += `<g transform="translate(${200 + rnd(i) * 1520},${((lt * 300 + rnd(i + 5) * 1200) % 1300) - 150}) rotate(${a})">${R(-70, -34, 140, 68, '#c9d9b6', 'rx="5" stroke="#7f9a6c" stroke-width="3"')}${T(0, 12, 30, '$', '#5d7a4a', 'font-weight="900" text-anchor="middle"')}</g>`; }
    const inner = `${R(-206, -396, 412, 140, '#2fb7a8', 'rx="44"')}${T(0, -300, 30, 'MY BANK', '#fff', 'font-weight="800" text-anchor="middle"')}${T(0, -150, 28, 'Balance', '#6b7186', 'text-anchor="middle"')}${T(0, -60, tgt >= 1e6 ? 54 : 62, '$' + v.toLocaleString('en-US'), '#14161e', 'font-weight="900" text-anchor="middle"')}${R(-160, 20, 320, 70, '#e8f8f3', 'rx="35"')}${T(0, 66, 28, '+ deposit', '#1a8a6a', 'font-weight="800" text-anchor="middle"')}`;
    s += phoneScreen(960, 560, inner);
    return { svg: s, cam: [960, 500, lerp(1.1, 1.25, eo(lt / d))] };
  },
  news(lt, d, T0, line) {
    let s = wallpaper('#e9dcc8', '#dccdb4') + R(-500, 760, 2900, 800, '#c08a58');
    s += `<g transform="translate(960,700) scale(1.9)">${tvSet(0, 0, '', 1, T0)}</g>`;
    s += `<g transform="translate(960,250)">${R(-560, -40, 1120, 170, '#14102a', 'rx="10"')}${R(-560, -40, 220, 50, '#d9342b', 'rx="6"')}${T(-450, -4, 30, 'BREAKING', '#fff', 'font-weight="900" text-anchor="middle"')}${T(0, 70, 36, line.param || '', '#fff', 'font-weight="900" text-anchor="middle"')}</g>`;
    return { svg: s, cam: [960, 420, lerp(1.15, 1.3, eo(lt / d))] };
  },
});

// в кадре после рендера: градиенты одежды уже добавляет style2
