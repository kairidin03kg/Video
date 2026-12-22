// Тучка — 3D-герой: голова-шар с облачными пуфами, нарисованное аниме-лицо (канвас), худи, джоггеры.
// Устройство: скелет из суставов (Group). Скелет из суставов (Group), к ним прикреплены объёмы. Лицо управляется параметрами.
// Оси персонажа: вперёд +Z, вверх +Y, её левая рука в сторону +X.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, toonRGB, inkAll, gradRGB } from './toon.js';

// --- размеры (метры), стилизованный ребёнок 1.36 м
export const DIM = {
  hipY: 0.665,          // высота тазобедренного сустава стоя
  thigh: 0.30, shin: 0.29, ankleH: 0.065, footL: 0.19,
  hipW: 0.078,          // половина расстояния между бёдрами
  spine: 0.09, chest: 0.15, neck: 0.13, headR: 0.215,
  shoulderW: 0.125, upper: 0.195, fore: 0.175, hand: 0.075,
};

function noiseTex(size, base, amp, seed = 1) { // шероховатость с шумом, чтобы блик дробился
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  const img = g.createImageData(size, size); let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < size * size; i++) { const v = Math.max(0, Math.min(255, (base + (rnd() - .5) * amp) * 255)); img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255; }
  g.putImageData(img, 0, 0); // лёгкое размытие = крупное зерно
  g.filter = 'blur(1.2px)'; g.drawImage(c, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function fabricTex(size, col1, col2, seed) { // переплетение ткани (джинса)
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  g.fillStyle = col1; g.fillRect(0, 0, size, size); let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < size; y += 2) for (let x = 0; x < size; x += 2) { g.fillStyle = ((x + y) / 2) % 4 < 2 ? col2 : col1; g.globalAlpha = .35 + rnd() * .3; g.fillRect(x, y, 2, 2); }
  g.globalAlpha = 1; const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}


// --- нарисованное лицо: канвас 1024, центр лица = (512,512), радиус головы ≈ 445 px
function makeFace(EYE) {
  EYE = EYE || ['#173a9a', '#2f7ff0', '#8fd4ff'];
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const SKIN = EYE.skin || '#ffd6b8', INK = '#1b1220';
  let last = '';
  function eye(cx, cy, sx, F) {
    const w = 196, h = 205;                       // размер глаза
    const close = Math.max(F.blink, F.squint * .5), happy = Math.max(0, F.smile - .55) * 2 * (F.blink > .5 ? 1 : 0);
    g.save(); g.translate(cx, cy);
    if (close > .82) {                            // закрытый глаз: дуга с ресницами
      g.strokeStyle = INK; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath();
      if (F.smile > .4) g.arc(0, 30, w * .5, Math.PI * 1.15, Math.PI * 1.85); else g.arc(0, -40, w * .52, Math.PI * .15, Math.PI * .85);
      g.stroke();
      g.lineWidth = 6; for (const k of [-.7, -.35]) { const a = F.smile > .4 ? Math.PI * 1.5 + k * sx * -1 : Math.PI * .5 + k * sx; g.beginPath(); const r0 = w * .52; const oy = F.smile > .4 ? 30 : -40; g.moveTo(Math.cos(a) * r0, oy + Math.sin(a) * r0); g.lineTo(Math.cos(a) * (r0 + 22), oy + Math.sin(a) * (r0 + 22)); g.stroke(); }
      g.restore(); return; }
    const top = -h * .5 + close * h * .85 - F.wide * 16;   // верхнее веко
    // белок (миндаль)
    g.beginPath(); g.moveTo(-w * .5 * sx, 4); g.bezierCurveTo(-w * .45 * sx, top - 8, w * .4 * sx, top - 18, w * .52 * sx, top + 30);
    g.bezierCurveTo(w * .5 * sx, h * .45, -w * .2 * sx, h * .52, -w * .5 * sx, 4); g.closePath();
    g.fillStyle = '#fffdf8'; g.fill(); g.save(); g.clip();
    // радужка: градиент сверху тёмно-синий, снизу голубой
    const ix = F.lookX * 40, iy = -F.lookY * 34 + 14, ir = 74;
    const gr = g.createLinearGradient(0, iy - ir, 0, iy + ir); gr.addColorStop(0, EYE[0]); gr.addColorStop(.55, EYE[1]); gr.addColorStop(1, EYE[2]);
    g.fillStyle = gr; g.beginPath(); g.ellipse(ix, iy, ir, ir * 1.12, 0, 0, 7); g.fill();
    g.strokeStyle = '#0f2466'; g.lineWidth = 5; g.stroke();
    g.fillStyle = '#0a1030'; g.beginPath(); g.ellipse(ix, iy + 2, ir * .45, ir * .55, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(ix + 20 * sx, iy - 26, 17, 21, 0, 0, 7); g.fill();
    g.beginPath(); g.arc(ix - 18 * sx, iy + 26, 8, 0, 7); g.fill();
    g.fillStyle = 'rgba(20,10,40,.18)'; g.fillRect(-w, top - 40, w * 2, 52);   // тень от века
    g.restore();
    // верхняя линия ресниц с «крылом»
    g.strokeStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 15;
    g.beginPath(); g.moveTo(-w * .52 * sx, 10); g.bezierCurveTo(-w * .45 * sx, top - 8, w * .4 * sx, top - 18, w * .55 * sx, top + 26); g.lineTo(w * .72 * sx, top + 4); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(w * .52 * sx, top + 34); g.lineTo(w * .7 * sx, top + 30); g.stroke();
    // нижняя линия
    g.lineWidth = 5; g.beginPath(); g.moveTo(-w * .25 * sx, h * .4); g.quadraticCurveTo(w * .15 * sx, h * .47, w * .42 * sx, h * .3); g.stroke();
    g.restore();
  }
  function draw(F) {
    const key = [F.blink, F.squint, F.wide, F.lookX, F.lookY, F.brow, F.browIn, F.open, F.smile, F.wideM].map(v => Math.round((v || 0) * 40)).join(',');
    if (key === last) return; last = key;
    g.fillStyle = SKIN; g.fillRect(0, 0, 1024, 1024);
    // румянец со штрихами
    for (const sx of [-1, 1]) { const cx = 512 + sx * 262, cy = 668; const rg = g.createRadialGradient(cx, cy, 5, cx, cy, 70);
      rg.addColorStop(0, 'rgba(255,110,140,.55)'); rg.addColorStop(1, 'rgba(255,110,140,0)'); g.fillStyle = rg; g.beginPath(); g.ellipse(cx, cy, 80, 50, 0, 0, 7); g.fill();
      g.strokeStyle = 'rgba(220,60,90,.6)'; g.lineWidth = 4; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(cx + k * 22 - 8, cy + 12); g.lineTo(cx + k * 22 + 8, cy - 12); g.stroke(); } }
    eye(512 - 185, 540, -1, F); eye(512 + 185, 540, 1, F);
    // брови: толстые, сужаются к краю
    for (const sx of [-1, 1]) { g.save(); g.translate(512 + sx * 185, 380 - F.brow * 26 + F.browIn * 8); g.rotate(sx * (F.browIn * .32 - .06));
      g.fillStyle = '#2a1a14'; g.beginPath(); g.moveTo(-sx * 78, 10); g.quadraticCurveTo(-sx * 10, -26, sx * 80, -6); g.lineTo(sx * 78, 4); g.quadraticCurveTo(-sx * 10, -6, -sx * 74, 24); g.closePath(); g.fill(); g.restore(); }
    // нос — маленькая тень
    g.strokeStyle = 'rgba(180,100,80,.8)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(506, 655); g.quadraticCurveTo(516, 668, 526, 660); g.stroke();
    // рот
    const op = F.open || 0, sm = F.smile || 0, mw = 46 + Math.abs(sm) * 26 + (F.wideM || 0) * 30, my = 735;
    g.strokeStyle = '#1b1220'; g.lineWidth = 9; g.lineCap = 'round';
    if (op > .12) { const mh = 12 + op * 70; g.fillStyle = '#7a1e30'; g.beginPath();
      g.moveTo(512 - mw, my - sm * 10); g.quadraticCurveTo(512, my - 8 - (sm < 0 ? 10 : 0), 512 + mw, my - sm * 10); g.quadraticCurveTo(512, my + mh, 512 - mw, my - sm * 10); g.closePath(); g.fill(); g.stroke();
      g.save(); g.clip(); g.fillStyle = '#ff7a8e'; g.beginPath(); g.ellipse(512, my + mh * .8, mw * .6, mh * .45, 0, 0, 7); g.fill();
      if (sm > .3) { g.fillStyle = '#fff'; g.fillRect(512 - mw, my - 30, mw * 2, 22); } g.restore();
    } else { g.beginPath(); g.moveTo(512 - mw, my - sm * 22); g.quadraticCurveTo(512, my + sm * 30, 512 + mw, my - sm * 22); g.stroke(); }
    tex.needsUpdate = true;
  }
  draw({ blink: 0, squint: 0, wide: 0, lookX: 0, lookY: 0, brow: 0, browIn: 0, open: 0, smile: .3, wideM: 0 });
  return { tex, draw, canvas: c };
}


// --- лицо-шар (стиль «голова-мяч»): без носа и ушей, большие тёмные глаза, толстые брови
function makeBallFace(SK) {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const SKIN = SK.skin || '#f6f4ff', INK = SK.ink || '#2a1850', IR = SK.iris || ['#1a0e3a', '#4a2a9a']; let last = '';
  function draw(F) {
    const key = [F.blink, F.squint, F.wide, F.lookX, F.lookY, F.brow, F.browIn, F.open, F.smile, F.wideM, F.sweat].map(v => Math.round((v || 0) * 40)).join(',');
    if (key === last) return; last = key;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = SKIN; g.fillRect(0, 0, 1024, 1024); const SC_ = SK.faceK ?? 1.45; g.setTransform(SC_, 0, 0, SC_, 512 * (1 - SC_), 540 * (1 - SC_));
    for (const sx of [-1, 1]) { const cx = 512 + sx * 230, cy = 640; const rg = g.createRadialGradient(cx, cy, 5, cx, cy, 70); rg.addColorStop(0, 'rgba(255,130,170,.45)'); rg.addColorStop(1, 'rgba(255,130,170,0)'); g.fillStyle = rg; g.beginPath(); g.ellipse(cx, cy, 80, 46, 0, 0, 7); g.fill(); }
    const lid = Math.min(1, (SK.lid ?? .18) + Math.max(F.blink || 0, (F.squint || 0) * .6) - (F.wide || 0) * .3);
    for (const sx of [-1, 1]) { const cx = 512 + sx * 125, cy = 520, w = 62, h = 92;
      g.save(); g.translate(cx, cy);
      if (lid > .85) { g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); if ((F.smile || 0) > .4) g.arc(0, 30, w, Math.PI * 1.15, Math.PI * 1.85); else g.arc(0, -20, w, Math.PI * .15, Math.PI * .85); g.stroke(); g.restore(); continue; }
      g.beginPath(); g.ellipse(0, 0, w, h, 0, 0, 7); g.save(); g.clip();
      const ix = (F.lookX || 0) * 14, iy = -(F.lookY || 0) * 16;
      const gr = g.createLinearGradient(0, -h, 0, h); gr.addColorStop(0, IR[0]); gr.addColorStop(1, IR[1]); g.fillStyle = gr; g.fillRect(-w, -h, w * 2, h * 2);
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix + 18 * sx, iy - 30, 20, 26, 0, 0, 7); g.fill(); g.beginPath(); g.arc(ix - 16 * sx, iy + 34, 9, 0, 7); g.fill();
      const ly = -h + lid * h * 2; g.fillStyle = SKIN; g.fillRect(-w - 4, -h - 4, w * 2 + 8, ly + h + 4); g.restore();
      g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.ellipse(0, 0, w, h, 0, 0, 7); g.stroke();
      if (lid > .05) { g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); const ww = w * Math.sqrt(Math.max(0, 1 - ((ly) / h) ** 2)); g.moveTo(-ww - 6, ly); g.lineTo(ww + 6, ly); g.stroke(); }
      g.restore(); }
    for (const sx of [-1, 1]) { g.save(); g.translate(512 + sx * 128, 385 - (F.brow || 0) * 34 + (F.browIn || 0) * 10); g.rotate(sx * ((F.browIn || 0) * .35 - .08));
      g.fillStyle = INK; g.beginPath(); g.moveTo(-72, 14); g.quadraticCurveTo(0, -36, 74, 2); g.quadraticCurveTo(80, 22, 64, 26); g.quadraticCurveTo(0, 4, -66, 36); g.closePath(); g.fill(); g.restore(); }
    const op = F.open || 0, sm = F.smile || 0, mw = 26 + Math.abs(sm) * 26 + (F.wideM || 0) * 26, my = 690;
    g.strokeStyle = INK; g.lineWidth = 11; g.lineCap = 'round';
    if (op > .12) { const mh = 10 + op * 60; g.fillStyle = '#4a1a40'; g.beginPath(); g.moveTo(512 - mw, my - sm * 8); g.quadraticCurveTo(512, my - 6, 512 + mw, my - sm * 8); g.quadraticCurveTo(512, my + mh, 512 - mw, my - sm * 8); g.closePath(); g.fill(); g.stroke(); }
    else { g.beginPath(); g.moveTo(512 - mw, my - sm * 18); g.quadraticCurveTo(512, my + sm * 26, 512 + mw, my - sm * 18); g.stroke(); }
    if ((F.sweat || 0) > .2) { g.fillStyle = '#7ad0ff'; g.strokeStyle = INK; g.lineWidth = 5; for (const [x, y] of [[700, 330], [760, 400]]) { g.beginPath(); g.moveTo(x, y - 34); g.quadraticCurveTo(x + 22, y, x, y + 14); g.quadraticCurveTo(x - 22, y, x, y - 34); g.fill(); g.stroke(); } }
    tex.needsUpdate = true;
  }
  draw({ smile: .2 }); return { tex, draw, canvas: c };
}

export function makeHero(O = {}) {
  const D = DIM; const kid = !!O.hair;
  const rough = noiseTex(128, .5, .5, 7); rough.repeat.set(3, 3);
  const M = {
    skin: toonRGB(O.skin || 0xffd6b8, [[215, 140, 140], [255, 225, 215], [255, 255, 255], [255, 255, 255]]),
    hood: toon(O.hood || 0xe8344a, { soft: 1 }),      // худи: красный — главный акцент на зелёном
    hoodD: toon(O.hoodD || 0xc0223a, { soft: 1 }),
    jog: toon(O.jog || 0x40405e, { soft: 1 }),        // джоггеры
    cloud: toonRGB(0xf4f9ff, [[150, 175, 235], [205, 220, 255], [255, 255, 255], [255, 255, 255]]), cloudShade: toon(0xdbe8ff),
    shoe: toon(O.shoe || 0xfaf7f0), sole: toon(O.sole || 0x2ab8ff), lace: toon(0x2a2a33),
    pack: toon(O.pack || 0x22c3a0), strap: toon(0x1f2a33),
    string: toon(0xffffff),
  };
  const part = (mesh, name) => { mesh.userData.vzPart = name; mesh.castShadow = true; mesh.receiveShadow = true; return mesh; };
  const J = {}; const joint = (name, parent, x, y, z) => { const g = new THREE.Group(); g.name = name; g.position.set(x, y, z); parent.add(g); J[name] = g; return g; };
  const add = (parent, geo, mat, name, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const m = part(new THREE.Mesh(geo, mat), name); m.position.set(x, y, z); m.scale.set(sx, sy, sz); parent.add(m); return m; };
  const cap = (r, len, seg = 20) => new THREE.CapsuleGeometry(r, len, 8, seg);
  const sph = (r, w = 40, h = 28) => new THREE.SphereGeometry(r, w, h);
  // сужающийся сегмент конечности вдоль -Y (Lathe с круглыми концами)
  const limb = (r0, r1, len, seg = 28) => {
    const pts = []; const n = 10;
    for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + Math.PI / 2 * i / n; pts.push(new THREE.Vector2(r1 * Math.cos(a), -len + r1 * Math.sin(a))); }
    for (let i = 0; i <= n; i++) { const a = Math.PI / 2 * i / n; pts.push(new THREE.Vector2(r0 * Math.cos(a), r0 * Math.sin(a))); }
    return new THREE.LatheGeometry(pts, seg);
  };

  const root = new THREE.Group(); root.name = 'Тучка'; root.userData.vz = 'Тучка';
  const hips = joint('hips', root, 0, D.hipY, 0);
  // --- таз и низ куртки
  add(hips, new THREE.SphereGeometry(.105, 36, 24), M.jog, 'джоггеры', 0, -.02, 0, 1.05, .8, .85);
  const skirtPts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; skirtPts.push(new THREE.Vector2(.118 + .03 * u + .012 * Math.sin(u * 3), .1 - u * .2)); }
  skirtPts.push(new THREE.Vector2(.135, -.112)); skirtPts.push(new THREE.Vector2(.09, -.108));
  const skirt = add(hips, new THREE.LatheGeometry(skirtPts, 48), M.hood, 'худи', 0, .02, 0, 1, 1, .86); skirt.userData.noInk = true; M.hoodIn = M.hood.clone(); M.hoodIn.side = THREE.DoubleSide; skirt.material = M.hoodIn;
  const spine = joint('spine', hips, 0, .02, 0);
  const chest = joint('chest', spine, 0, D.spine, 0);
  // --- верх куртки: объём груди и плеч
  const torsoPts = [[.0, -.12], [.122, -.12], [.13, -.06], [.135, .0], [.132, .06], [.122, .11], [.095, .15], [.05, .168], [.0, .17]].map(p => new THREE.Vector2(p[0], p[1]));
  add(chest, new THREE.LatheGeometry(torsoPts, 48), M.hood, 'худи', 0, 0, 0, 1.08, 1, .82);
  for (const sx of [-1, 1]) { const st = add(chest, cap(.0055, .085, 6), M.string, 'завязки', sx * .03, .085, .118); st.rotation.x = -.15; }
  add(chest, new RoundedBoxGeometry(.17, .075, .03, 3, .012), M.hoodD, 'худи', 0, -.07, .102); // карман-кенгуру
  add(chest, new THREE.TorusGeometry(.066, .034, 14, 40), M.hood, 'худи', 0, .175, -.005, 1.05, 1.25, .9).rotation.x = Math.PI / 2; // воротник-стойка
  // капюшон, откинутый на спину
  const hood = add(chest, new THREE.SphereGeometry(.12, 32, 20, 0, Math.PI * 2, 0, Math.PI * .6), M.hood, 'худи', 0, .14, -.09, 1.2, .85, .6); hood.rotation.x = -1.9;
  // карманы
    // --- рюкзак (на пружине, качается отдельно)
  const pack = joint('pack', chest, 0, .05, -.11); if (O.noPack) pack.visible = false;
  add(pack, new RoundedBoxGeometry(.21, .25, .11, 4, .04), M.pack, 'рюкзак', 0, -.02, -.05);
  add(pack, new RoundedBoxGeometry(.15, .1, .04, 3, .015), M.pack, 'рюкзак', 0, -.08, -.11);
  add(pack, new THREE.TorusGeometry(.03, .008, 8, 20, Math.PI), M.strap, 'лямки', 0, .11, -.05);
  if (!O.noPack) for (const sx of [-1, 1]) { const s = add(chest, new RoundedBoxGeometry(.03, .26, .015, 2, .006), M.strap, 'лямки', sx * .085, .03, .11); s.rotation.x = -.12; s.rotation.z = sx * .08;
    const s2 = add(chest, new RoundedBoxGeometry(.03, .1, .015, 2, .006), M.strap, 'лямки', sx * .09, .16, .0); s2.rotation.x = 1.3; }
  // --- шея и голова
  if (O.scarf) { const smt = toon(O.scarf); const ring = add(chest, new THREE.TorusGeometry(.105, .045, 12, 32), smt, 'шарф', 0, D.chest - .01, .0); ring.rotation.x = Math.PI / 2;
    const tl = joint('scarfTail', chest, .05, D.chest - .02, -.1); J.scarf = tl; for (let i = 0; i < 3; i++) { const seg_ = add(tl, new THREE.BoxGeometry(.07, .08, .022), smt, 'шарф', i * .008, -.04 - i * .075, -.012 * i); seg_.rotation.z = .08; } }
  const neck = joint('neck', chest, 0, D.chest + .005, 0);
  add(neck, cap(.036, .05), M.skin, 'кожа', 0, .03, .005);
  const head = joint('head', neck, 0, .05, .012);
  const H = new THREE.Group(); H.position.set(0, D.headR * .95, .012); head.add(H); J.face = H;
  // голова: шар чуть вытянут по вертикали; лицо — нарисованная текстура с проекцией спереди
  const fe = O.eye ? [...O.eye] : null; if (fe) fe.skin = O.skinHex; const face = O.ball ? makeBallFace(O.ball) : makeFace(fe);
  const hg = sph(D.headR, 72, 56); { const pa = hg.attributes.position, uv = hg.attributes.uv; const k = 1 / (2.3 * D.headR);
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i);
      if (z > -D.headR * .15) uv.setXY(i, .5 + x * k, .5 + y * k); else uv.setXY(i, .02, .02); } }
  M.face = new THREE.MeshToonMaterial({ map: face.tex, gradientMap: O.ball ? gradRGB([[205, 200, 240], [255, 255, 255], [255, 255, 255], [255, 255, 255]]) : M.skin.gradientMap });
  add(H, hg, M.face, 'лицо', 0, 0, 0, 1, 1.06, .97);
  for (const sx of [-1, 1]) add(H, sph(.03, 20, 16), M.skin, 'кожа', sx * .208, -.02, -.01, .5, 1, .8); // уши
  // облачные пуфы вместо волос: 4 группы на пружинах (используют tailX/tailZ)
  // облако-шапка: шире головы, 4 части на пружинах (используют tailX/tailZ)
  // затылок: облачные пуфы закрывают голову сзади и по бокам (сзади больше не «лысый шар»)
  const backHair = joint('backHair', H, 0, 0, 0);
  if (!kid) { const bh = [[0, .12, -.14, .13], [-.12, .08, -.12, .11], [.12, .08, -.12, .11], [0, -.02, -.19, .12], [-.15, -.03, -.1, .1], [.15, -.03, -.1, .1], [-.08, -.1, -.16, .09], [.08, -.1, -.16, .09], [-.19, .06, -.02, .085], [.19, .06, -.02, .085]];
    bh.forEach(([x, y, z, r]) => add(backHair, sph(r, 30, 22), M.cloud, 'облако', x, y, z, 1, .92, 1)); }
  else { M.hair = toon(O.hairCol || 0x3a2214, { soft: 1 });
    const st = O.hair;
    if (st !== 'bald') { const cap = add(backHair, new THREE.SphereGeometry(D.headR * 1.06, 48, 32, 0, Math.PI * 2, 0, Math.PI * (st === 'bowl' ? .5 : st === 'tuft' ? .4 : .56)), M.hair, 'волосы', 0, .01, -.025, 1.02, 1.08, 1.04); cap.rotation.x = st === 'bowl' ? -.12 : st === 'tuft' ? -.55 : -.42; }
    if (st === 'tuft') { const tf = new THREE.Group(); tf.position.set(0, D.headR * 1.0, .02); backHair.add(tf); let y = 0, z = 0, a = -.25;
      for (let i = 0; i < 5; i++) { const r = .055 - i * .009; add(tf, sph(r, 18, 14), M.hair, 'хохолок', 0, y, z, 1, 1.25, 1); y += r * 1.3; z += Math.sin(a) * r * 1.4; a += .45; } }
    if (st === 'bowl') { const b = add(backHair, new THREE.SphereGeometry(D.headR * 1.1, 48, 24, 0, Math.PI * 2, 0, Math.PI * .42), M.hair, 'волосы', 0, .035, .0, 1.04, 1.0, 1.06); b.rotation.x = .2;
      const rim = add(backHair, new THREE.TorusGeometry(D.headR * .98, .03, 10, 48), M.hair, 'волосы', 0, .085, .03, 1.06, 1, 1.04); rim.rotation.x = Math.PI / 2 + .2; }
    if (st === 'afro') { for (const [x, y, z, r] of [[0, .16, -.04, .19], [-.15, .08, -.06, .14], [.15, .08, -.06, .14], [0, .1, -.16, .16], [-.1, .2, .05, .1], [.1, .2, .05, .1]]) add(backHair, sph(r, 28, 20), M.hair, 'волосы', x, y, z); }
    if (st === 'curly') { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; add(backHair, sph(.06, 16, 12), M.hair, 'волосы', Math.sin(a) * .2, .1 + .07 * Math.cos(a * 3), Math.cos(a) * .17 - .03); } }
    if (st === 'pony') { const t = add(backHair, cap(.055, .16, 14), M.hair, 'волосы', 0, .0, -.25); t.rotation.x = .5; add(backHair, sph(.04, 14, 10), toon(O.tie || 0xff3a8a), 'резинка', 0, .09, -.21); }
    if (st === 'bald') { for (const sx of [-1, 1]) add(backHair, sph(.075, 20, 14), M.hair, 'волосы', sx * .19, -.02, -.07, .7, 1.1, 1.1); add(backHair, sph(.1, 20, 14), M.hair, 'волосы', 0, -.02, -.17, 1.5, .8, .7); }
    // чёлка и пряди
    if (st !== 'bald' && st !== 'bowl' && st !== 'afro' && st !== 'tuft' && !O.beanie) for (let i = -3; i <= 3; i++) { const st = add(backHair, new THREE.ConeGeometry(.05, .14, 10), M.hair, 'волосы', i * .045, .17 - Math.abs(i) * .012, .14 - Math.abs(i) * .012); st.rotation.set(2.5 + Math.abs(i) * .05, 0, -i * .18); }
    if (O.hair === 'bun') add(backHair, sph(.085, 24, 18), M.hair, 'волосы', 0, .2, -.13);
    if (O.hair === 'spiky') for (let i = 0; i < 6; i++) { const c = add(backHair, new THREE.ConeGeometry(.045, .13, 8), M.hair, 'волосы', -.12 + i * .05, .21, -.02 - (i % 2) * .05); c.rotation.z = (i - 2.5) * -.2; }
    if (O.hair === 'tails') for (const sx of [-1, 1]) { const t = add(backHair, sph(.07, 20, 14), M.hair, 'волосы', sx * .22, .02, -.08, .8, 1.4, .8); t.rotation.z = sx * -.4; }
  }
  // аксессуары: усы, борода, очки, кепка
  if (O.mustache) { const mm = toon(O.mustache); for (const sx of [-1, 1]) { const m = add(H, sph(.045, 18, 12), mm, 'усы', sx * .045, -.075, .2, 1.5, .55, .7); m.rotation.z = sx * .35; } }
  if (O.beard) { add(H, sph(.15, 28, 20), toon(O.beard), 'борода', 0, -.16, .08, 1.15, .85, .9); }
  if (O.glasses) { const gm = toon(O.glasses); for (const sx of [-1, 1]) add(H, new THREE.TorusGeometry(.05, .009, 8, 28), gm, 'очки', sx * .075, .02, .205); add(H, cap(.006, .04, 6), gm, 'очки', 0, .03, .215).rotation.z = Math.PI / 2; }
  if (O.capCol) { const cm = toon(O.capCol); add(H, new THREE.SphereGeometry(D.headR * 1.08, 40, 20, 0, Math.PI * 2, 0, Math.PI * .45), cm, 'кепка', 0, .03, -.01); const br = add(H, new THREE.CylinderGeometry(.16, .16, .018, 32, 1, false, -Math.PI * .5, Math.PI), cm, 'кепка', 0, .1, .1, 1, 1, 1.1); br.rotation.y = Math.PI; }
  if (O.beanie) { const bm = toon(O.beanie); const bh_ = add(H, new THREE.SphereGeometry(D.headR * 1.1, 40, 20, 0, Math.PI * 2, 0, Math.PI * .5), bm, 'шапка', 0, .04, -.01, 1, 1.15, 1); bh_.rotation.x = -.15;
    const rim = add(H, new THREE.TorusGeometry(D.headR * 1.07, .035, 12, 48), toon(O.beanieRim ?? O.beanie), 'шапка', 0, .05, .0); rim.rotation.x = Math.PI / 2 - .15; add(H, sph(.07, 20, 14), toon(O.pom ?? 0xffffff), 'помпон', 0, .3, -.04); }
  if (O.animalHood) { const hm = toon(O.animalHood); const R = D.headR * 1.22; const DS = THREE.DoubleSide;
    const sh_ = add(H, new THREE.SphereGeometry(R, 48, 32, Math.PI / 2 + 1.05, Math.PI * 2 - 2.1, 0, Math.PI * .86), hm, 'капюшон', 0, .01, -.03); sh_.material = sh_.material.clone(); sh_.material.side = DS;
    const rim = add(H, new THREE.TorusGeometry(R * .9, .035, 12, 40), hm, 'капюшон', 0, .01, R * .42); rim.scale.set(.95, 1.08, 1);
    if (O.ears === 'frog') for (const sx of [-1, 1]) { add(H, sph(.085, 24, 18), hm, 'глаз-капюшон', sx * .12, R * .95, .02); add(H, sph(.062, 20, 14), toon(0xffffff), 'глаз-капюшон', sx * .12, R * .98, .07); add(H, sph(.032, 16, 12), toon(0x141018), 'глаз-капюшон', sx * .12, R * .99, .12); } }
  if (O.helmet) { const hm = toon(O.helmet); add(H, new THREE.SphereGeometry(D.headR * 1.14, 40, 20, 0, Math.PI * 2, 0, Math.PI * .5), hm, 'каска', 0, .05, -.01, 1, 1.05, 1.05);
    const br = add(H, new THREE.TorusGeometry(D.headR * 1.12, .025, 10, 48), hm, 'каска', 0, .055, -.01); br.rotation.x = Math.PI / 2; add(H, new THREE.BoxGeometry(.03, .05, .3), hm, 'каска', 0, .28, -.02);
    const lp = add(H, new THREE.CylinderGeometry(.05, .055, .05, 20), toon(0x3a3a44), 'фонарик', 0, .19, .2); lp.rotation.x = Math.PI / 2 - .3;
    const ln = add(H, new THREE.CircleGeometry(.04, 20), new THREE.MeshBasicMaterial({ color: 0xfff6a0 }), 'фонарик', 0, .197, .228); ln.rotation.x = -.3; }
  if (O.goggles) { const gm = toon(O.goggles); const band = add(H, new THREE.TorusGeometry(D.headR * 1.04, .018, 8, 48), toon(0x3a2a20), 'очки-пилот', 0, .11, 0); band.rotation.x = Math.PI / 2 - .25;
    for (const sx of [-1, 1]) { const g = add(H, new THREE.CylinderGeometry(.06, .06, .05, 24), gm, 'очки-пилот', sx * .075, .15, .17); g.rotation.x = Math.PI / 2 - .5; const l = add(H, new THREE.CircleGeometry(.045, 24), new THREE.MeshBasicMaterial({ color: O.lens ?? 0x6ae0ff }), 'очки-пилот', sx * .075, .163, .193); l.rotation.x = -.5; } }
  if (O.freckles) { const fm = toon(0xc0703a); for (const [x, y] of [[-.1, -.04], [-.08, -.06], [-.12, -.065], [.1, -.04], [.08, -.06], [.12, -.065]]) add(H, sph(.008, 8, 6), fm, 'веснушки', x, y, .2); }
  if (O.headS) head.scale.setScalar(O.headS);
  const cloudTop = joint('cloud', H, 0, .3, -.02); cloudTop.scale.setScalar(1.3); if (kid) cloudTop.visible = false;
  add(cloudTop, sph(.135, 40, 28), M.cloud, 'облако', 0, .01, 0, 1.25, .78, 1.1);
  J.tail = []; const P_ = [
    [0, -.015, .1, [[0, 0, 0, .085], [-.085, -.01, -.01, .07], [.085, -.01, -.01, .07]]],          // спереди (чёлка-пуф)
    [-.15, -.03, -.0, [[0, 0, 0, .1], [-.05, -.06, .02, .065]]],                                    // слева
    [.15, -.03, -.0, [[0, 0, 0, .1], [.05, -.06, .02, .065]]],                                      // справа
    [0, -.02, -.12, [[0, 0, 0, .105], [-.09, -.03, .0, .08], [.09, -.03, .0, .08]]]];              // сзади
  P_.forEach(([x, y, z, sub]) => { const g = new THREE.Group(); g.position.set(x, y, z); cloudTop.add(g); J.tail.push(g);
    sub.forEach(([a, b, c, rr]) => add(g, sph(rr, 30, 22), M.cloud, 'облако', a, b, c, 1, .88, 1)); });
  // маленькое облачко-спутник
  const mini = joint('miniCloud', cloudTop, .2, .16, -.02); add(mini, sph(.035, 20, 14), M.cloud, 'облако', 0, 0, 0, 1.3, .8, 1); add(mini, sph(.025, 16, 12), M.cloud, 'облако', .035, -.005, 0);
  if (O.ball) { backHair.visible = false; cloudTop.visible = false; H.children.forEach(o => { if (o.userData.vzPart === 'кожа') o.visible = false; }); neck.children.forEach(o => { if (o.isMesh) o.visible = false; });
    H.children.forEach(o => { if (o.userData.vzPart === 'лицо') o.scale.set(1, 1, 1); }); }
  if (O.plaster) { const pm = toon(0xffd8a8); const pl = add(H, new RoundedBoxGeometry(.13, .04, .02, 2, .008), pm, 'пластырь', .07, .15, .17); pl.rotation.set(-.7, .3, .5); }
  if (O.sprout) { const sm_ = toon(O.sprout); add(H, cap(.008, .06, 6), sm_, 'росток', 0, D.headR + .03, 0); for (const sx of [-1, 1]) { const lf = add(H, sph(.04, 16, 12), sm_, 'росток', sx * .04, D.headR + .07, 0, 1.3, .45, .8); lf.rotation.z = sx * .5; } }
  if (O.phones) { const pm = toon(O.phones); const arc = add(H, new THREE.TorusGeometry(D.headR * 1.04, .02, 10, 40, Math.PI), toon(0x2a2a3a), 'наушники', 0, 0, -.02); for (const sx of [-1, 1]) { const c_ = add(H, new THREE.CylinderGeometry(.07, .07, .06, 24), pm, 'наушники', sx * D.headR * 1.02, -.01, -.02); c_.rotation.z = Math.PI / 2; } }
  if (O.bandana) { const bm = toon(O.bandana); const b_ = add(H, new THREE.TorusGeometry(D.headR * .97, .035, 10, 48), bm, 'бандана', 0, .06, -.01, 1, 1, 1); b_.rotation.x = Math.PI / 2 - .32; b_.scale.z = 1;
    add(H, sph(.04, 14, 10), bm, 'бандана', 0, .14, -D.headR * .98); for (const sx of [-1, 1]) { const t_ = add(H, new THREE.BoxGeometry(.05, .1, .015), bm, 'бандана', sx * .035, .08, -D.headR * 1.02); t_.rotation.z = sx * .5; } }
  if (O.capBack) { const cm = toon(O.capBack); add(H, new THREE.SphereGeometry(D.headR * 1.06, 40, 20, 0, Math.PI * 2, 0, Math.PI * .42), cm, 'кепка', 0, .03, -.01); const br = add(H, new THREE.CylinderGeometry(.15, .15, .022, 32, 1, false, Math.PI * .5, Math.PI), cm, 'кепка', 0, .08, -.13, 1, 1, 1.25); br.rotation.x = -.2; }
  if (O.bigGlasses) { const gm = toon(O.bigGlasses); for (const sx of [-1, 1]) add(H, new THREE.TorusGeometry(.08, .009, 8, 32), gm, 'очки', sx * .1, .03, D.headR * .96); add(H, cap(.008, .03, 6), gm, 'очки', 0, .04, D.headR * 1.0).rotation.z = Math.PI / 2; }
  J.faceCanvas = face; if (O.scale) root.scale.setScalar(O.scale);

  // --- руки
  for (const [side, sx] of [['L', 1], ['R', -1]]) {
    const sh = joint('shoulder' + side, chest, sx * D.shoulderW, .115, -.005);
    add(sh, sph(.05, 28, 20), M.hood, 'худи', 0, -.005, 0);
    add(sh, limb(.047, .041, D.upper), M.hood, 'худи');
    const el = joint('elbow' + side, sh, 0, -D.upper, 0);
    add(el, limb(.041, .046, D.fore - .02), M.hood, 'худи');
    add(el, new THREE.TorusGeometry(.038, .012, 10, 28), M.hoodD, 'худи', 0, -D.fore + .03, 0).rotation.x = Math.PI / 2; // манжета
    const wr = joint('wrist' + side, el, 0, -D.fore, 0);
    add(wr, new RoundedBoxGeometry(.06, .07, .032, 3, .014), M.skin, 'кожа', 0, -.028, 0);
    const fingers = []; for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.position.set((i - 1.5) * .0145, -.06, 0); wr.add(f);
      add(f, cap(.0072, .028 - Math.abs(i - 1.2) * .004, 8), M.skin, 'кожа', 0, -.016, 0); fingers.push(f); }
    const th = new THREE.Group(); th.position.set(sx * .028, -.03, .012); wr.add(th); add(th, cap(.0085, .025, 8), M.skin, 'кожа', 0, -.014, 0); th.rotation.z = sx * .7;
    J['fingers' + side] = fingers; J['thumb' + side] = th;
  }
  // --- ноги
  for (const [side, sx] of [['L', 1], ['R', -1]]) {
    const th = joint('thigh' + side, hips, sx * D.hipW, -.035, 0);
    add(th, limb(.068, .054, D.thigh), M.jog, 'джоггеры');
    const kn = joint('knee' + side, th, 0, -D.thigh, 0);
    add(kn, sph(.054, 24, 18), M.jog, 'джоггеры');
    add(kn, limb(.052, .046, D.shin - .03), M.jog, 'джоггеры');
    add(kn, new THREE.CylinderGeometry(.052, .05, .035, 28), M.jog, 'джоггеры', 0, -D.shin + .04, 0); // подвёрнутая штанина
    const an = joint('ankle' + side, kn, 0, -D.shin, 0);
    // кроссовок: носок смотрит вперёд (+Z) в локальных осях стопы
    const shoe = new THREE.Group(); an.add(shoe); J['shoe' + side] = shoe;
    add(shoe, new RoundedBoxGeometry(.085, .07, .2, 4, .03), M.shoe, 'кроссовки', 0, -.03, .045);
    add(shoe, new RoundedBoxGeometry(.09, .024, .21, 3, .01), M.sole, 'подошва', 0, -.062, .045);
    add(shoe, new RoundedBoxGeometry(.05, .012, .07, 2, .005), M.lace, 'шнурки', 0, .004, .075).rotation.x = -.25;
    add(shoe, new THREE.CylinderGeometry(.043, .045, .05, 24), M.shoe, 'кроссовки', 0, .0, -.005);
  }
  // --- «дорогая» одежда: ткань, шнурки с наконечниками, строчка, резинки в рубчик, джинса со швами, часы
  if (O.rich) {
    const hx = c => '#' + new THREE.Color(c).getHexString();
    const knit = (col, dark) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = hx(col); g.fillRect(0, 0, 128, 128);
      let sd = 3; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 900; i++) { g.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,30,.07)'; g.fillRect(rnd() * 128, rnd() * 128, 2, 2); }
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(4, 4); return t; };
    const rib = col => { const c = document.createElement('canvas'); c.width = 64; c.height = 8; const g = c.getContext('2d'); g.fillStyle = hx(col); g.fillRect(0, 0, 64, 8);
      g.fillStyle = 'rgba(0,0,30,.28)'; for (let x = 0; x < 64; x += 4) g.fillRect(x, 0, 1.5, 8); const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(8, 1); return t; };
    M.hood.map = knit(0xffffff); M.hood.needsUpdate = true; M.hoodIn.map = M.hood.map;
    const ribM = new THREE.MeshToonMaterial({ color: O.hoodD || 0xc0223a, map: rib(0xffffff), gradientMap: M.hood.gradientMap });
    const cordM = toon(O.cord ?? 0xffffff), tipM = toon(O.cordTip ?? 0xf4f4f4), stM = toon(O.stitch ?? O.cord ?? 0xffffff);
    root.traverse(o => { if (o.isMesh && o.material === M.string) o.visible = false; });
    // шнурки капюшона: толстые, висят от ворота, с наконечниками
    for (const sx of [-1, 1]) { const g = new THREE.Group(); g.position.set(sx * .036, .15, .124); g.rotation.set(-.18, 0, sx * .1); chest.add(g);
      add(g, cap(.012, .15, 8), cordM, 'шнурок', 0, -.08, 0); add(g, new THREE.CylinderGeometry(.014, .014, .028, 10), tipM, 'наконечник', 0, -.17, 0); }
    { const rimH = add(chest, new THREE.TorusGeometry(.1, .05, 14, 40), M.hood, 'капюшон', 0, .16, .012, 1.12, 1, 1); rimH.rotation.x = Math.PI / 2 - .3; }
    // строчка вокруг кармана-кенгуру и на плечах
    const dash = (par, x0, y0, x1, y1, z, n) => { for (let i = 0; i < n; i++) { const u = (i + .5) / n; const d = add(par, new THREE.BoxGeometry(.011, .0035, .003), stM, 'строчка', x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z); d.rotation.z = Math.atan2(y1 - y0, x1 - x0); d.userData.noInk = true; } };
    chest.children.forEach(o => { if (o.isMesh && o.material === M.hoodD && o.geometry.type === 'RoundedBoxGeometry') o.visible = false; });
    { const sh = new THREE.Shape(); sh.moveTo(-.105, -.11); sh.lineTo(.105, -.11); sh.lineTo(.07, -.025); sh.lineTo(-.07, -.025); sh.closePath();
      const pk = add(chest, new THREE.ExtrudeGeometry(sh, { depth: .012, bevelEnabled: true, bevelThickness: .004, bevelSize: .004, bevelSegments: 2 }), M.hood, 'карман', 0, 0, .108); }
    const pz = .127; dash(chest, -.092, -.1, .092, -.1, pz, 14); dash(chest, -.092, -.1, -.062, -.035, pz, 6); dash(chest, .092, -.1, .062, -.035, pz, 6);
    skirt.scale.y = 1.5; skirt.position.y = .0;
    // резинки в рубчик: низ худи и манжеты
    add(hips, new THREE.CylinderGeometry(.152, .148, .05, 40, 1, true), ribM, 'резинка', 0, -.14, 0, 1, 1, .9).material.side = THREE.DoubleSide;
    for (const sd of ['L', 'R']) { const el = J['elbow' + sd]; el.children.forEach(o => { if (o.isMesh && o.geometry.type === 'TorusGeometry') o.visible = false; }); add(el, new THREE.CylinderGeometry(.052, .049, .05, 24), ribM, 'манжета', 0, -D.fore + .05, 0); }
    // джинсы: ткань-деним и светлый боковой шов
    M.jog.map = fabricTex(64, '#ffffff', '#c8d0e8', 5); M.jog.map.repeat.set(3, 6); M.jog.needsUpdate = true;
    const seamM = toon(O.seam ?? 0xc89a4a);
    for (const [sd, sx] of [['L', 1], ['R', -1]]) { const d1 = add(J['thigh' + sd], new THREE.BoxGeometry(.004, D.thigh * .9, .004), seamM, 'шов', sx * .06, -D.thigh * .5, 0); d1.userData.noInk = true; const d2 = add(J['knee' + sd], new THREE.BoxGeometry(.004, D.shin * .8, .004), seamM, 'шов', sx * .05, -D.shin * .45, 0); d2.userData.noInk = true; }
    // кроссовки: носок и задник другого цвета, белые шнурки
    for (const sd of ['L', 'R']) { const sh_ = J['shoe' + sd]; add(sh_, new THREE.SphereGeometry(.046, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon(O.toe ?? 0xffffff), 'носок', 0, -.04, .12, 1, .7, 1).rotation.x = .2;
      for (let i = 0; i < 3; i++) add(sh_, new THREE.BoxGeometry(.045, .006, .008), toon(0xffffff), 'шнурки', 0, .012 - i * .008, .06 + i * .025).rotation.x = -.3; }
    // часы / браслет на левой руке
    if (O.watch) { const w = new THREE.Group(); w.position.set(0, -D.fore + .1, 0); J.elbowL.add(w); add(w, new THREE.CylinderGeometry(.047, .047, .024, 20, 1, true), toon(0x2a2a3a), 'часы', 0, .012, 0).material.side = THREE.DoubleSide; const f = add(w, new RoundedBoxGeometry(.035, .05, .06, 2, .01), toon(O.watch), 'часы', .048, .012, 0); add(w, new THREE.BoxGeometry(.002, .034, .042), new THREE.MeshBasicMaterial({ color: 0x1a1a2a }), 'часы', .0665, .012, 0).userData.noInk = true; }
    // полосы по рукавам и штанинам (спортивный костюм)
    if (O.stripes) { const sm = toon(O.stripes); for (const [sd, sx] of [['L', 1], ['R', -1]]) { for (const [jn, len, r] of [['shoulder', D.upper, .047], ['elbow', D.fore - .02, .043]]) add(J[jn + sd], new THREE.BoxGeometry(.012, len, .01), sm, 'полоса', sx * r, -len * .5, 0).userData.noInk = true;
      for (const [jn, len, r] of [['thigh', D.thigh, .064], ['knee', D.shin - .03, .05]]) add(J[jn + sd], new THREE.BoxGeometry(.012, len, .01), sm, 'полоса', sx * r, -len * .5, 0).userData.noInk = true; } }
  }
  // контур: всё, кроме мелочей лица
  root.traverse(o => { if (o.isMesh) { o.userData.vz = 'Тучка'; if (o.material === M.string) o.userData.noInk = true; } });
  root.traverse(o => { if (o.userData.noInkTree) o.traverse(c => { c.userData.noInk = true; }); });
  if (O.ball) { const gl = toonRGB(0xffffff, [[200, 195, 235], [255, 255, 255], [255, 255, 255], [255, 255, 255]]); root.traverse(o => { if (o.isMesh && o.userData.vzPart === 'кожа' && o.visible) { o.material = gl; o.scale.multiplyScalar(1.7); } }); }
  if (O.bulk) { const b = O.bulk; const inHead = new Set(); H.traverse(o => inHead.add(o)); root.traverse(o => { if (o.isMesh && !inHead.has(o)) { o.scale.x *= b; o.scale.z *= b; o.position.x *= b; o.position.z *= b; } });
    for (const sd of ['L', 'R']) { J['shoulder' + sd].position.x *= b; J['thigh' + sd].position.x *= b; } }
  inkAll(root, O.ink ?? .0045, null, O.ball ? (O.ball.inkCol ?? 0x2a1850) : undefined);
  return { root, J, M };
}

// --- поза → суставы
const _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4();
const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();

// Две кости: thigh (длина a), knee (длина b). target и pole в мировых координатах.
function legIK(J, side, target, pole) {
  const th = J['thigh' + side], kn = J['knee' + side];
  const parent = th.parent; parent.updateMatrixWorld(true);
  const inv = _m.copy(parent.matrixWorld).invert();
  const hipW = _v.copy(th.position); // в системе родителя
  const tL = _v2.copy(target).applyMatrix4(inv).sub(hipW);
  const pL = pole.clone().transformDirection(inv);
  const a = DIM.thigh, b = DIM.shin;
  let d = tL.length(); d = Math.min(Math.max(d, .08), a + b - 1e-4);
  const dir = tL.normalize();
  const cosA = (a * a + d * d - b * b) / (2 * a * d), alpha = Math.acos(Math.min(1, Math.max(-1, cosA)));
  const n = pL.sub(dir.clone().multiplyScalar(pL.dot(dir))).normalize();
  const t = dir.clone().multiplyScalar(Math.cos(alpha)).add(n.clone().multiplyScalar(Math.sin(alpha)));
  Y.copy(t).negate(); Z.copy(n).multiplyScalar(Math.cos(alpha)).addScaledVector(dir, -Math.sin(alpha)).normalize();
  X.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y).normalize();
  _m.makeBasis(X, Y, Z); th.quaternion.setFromRotationMatrix(_m);
  const cosK = (a * a + b * b - d * d) / (2 * a * b); kn.rotation.set(Math.PI - Math.acos(Math.min(1, Math.max(-1, cosK))), 0, 0);
}
// стопа: задать мировой поворот (yaw героя + наклон pitch + крен)
function footWorld(J, side, yaw, pitch, roll) {
  const an = J['ankle' + side]; an.parent.updateMatrixWorld(true);
  _q.setFromEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ')); if (J._space) { J._space.getWorldQuaternion(_q2); _q.premultiply(_q2); }
  an.parent.getWorldQuaternion(_q2); an.quaternion.copy(_q2.invert().multiply(_q));
}

// поза: см. motion.js — все углы в радианах, ступни/цели в мире
export function applyPose(A, P) {
  const J = A.J, r = A.root; J._space = A.space || null;
  r.position.set(P.x, P.y || 0, P.z); r.rotation.set(P.rootX || 0, P.yaw, P.rootZ || 0, 'YXZ');
  J.hips.position.set(P.hipX || 0, DIM.hipY + P.hipY, P.hipZ || 0); J.hips.rotation.set(P.hipPitch, P.hipYaw, P.hipRoll, 'YXZ');
  J.spine.rotation.set(P.spineX, P.spineY, P.spineZ, 'YXZ'); J.chest.rotation.set(P.chestX, P.chestY, P.chestZ, 'YXZ');
  J.neck.rotation.set(P.neckX, P.neckY, P.neckZ, 'YXZ'); J.head.rotation.set(P.headX, P.headY, P.headZ, 'YXZ');
  for (const s of ['L', 'R']) {
    const a = P['arm' + s], sx = s === 'L' ? 1 : -1;
    J['shoulder' + s].rotation.set(a.swing, a.twist * sx, a.out * sx, 'XZY');
    J['elbow' + s].rotation.set(-a.elbow, a.foreTwist * sx || 0, 0);
    J['wrist' + s].rotation.set(a.wristX || 0, 0, (a.wristZ || 0) * sx);
    J['fingers' + s].forEach((f, i) => f.rotation.set(-(a.curl + (i - 1.5) * .05 * a.curl), 0, 0));
    J['thumb' + s].rotation.set(-a.curl * .6, 0, sx * (.7 - a.thumbUp * 1.6 || .7));
  }
  r.updateMatrixWorld(true);
  const pole = new THREE.Vector3();
  for (const s of ['L', 'R']) {
    const f = P['foot' + s];
    pole.set(Math.sin(P.yaw + (f.knee || 0)), 0, Math.cos(P.yaw + (f.knee || 0)));
    if (P.pole) pole.set(P.pole[0], P.pole[1], P.pole[2]);
    // цель для голеностопа: точка стопы + подъём на высоту голеностопа с учётом наклона стопы
    const yaw = P.yaw + (f.yaw || 0);
    const tgt = new THREE.Vector3(f.x, f.y + (P.fy || 0), f.z); if (A.space) tgt.applyMatrix4(A.space.matrixWorld);
    legIK(J, s, tgt, pole);
    footWorld(J, s, yaw, f.pitch, f.roll || 0);
  }
  // лицо
  A.J.faceCanvas.draw(P.face);
  // вторичные (пружины) — уже посчитаны в P.sec
  const S = P.sec;
  if (A.root.children.length) J.tail.forEach((g, i) => { g.rotation.set((S.tailX[i] - [.15, .1, .05, .05][i]) * .5, 0, S.tailZ[i] * .5); const sq = 1 + (S.tailX[i] - .1) * .15; g.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); });
  J.pack.rotation.set(S.packX, 0, S.packZ); J.pack.position.y = .05 + S.packY;
  r.updateMatrixWorld(true);
}
