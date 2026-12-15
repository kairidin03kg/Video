// 3D toon-риг персонажа impossibledays. Голова-сфера с рисованным лицом (canvas),
// худи, руки/ноги на суставах, контур (inverted hull), тени. Единицы ≈ метры.
import * as THREE from './three.js';

export const OUTLINE = '#1c1538';
const grad = (() => { // 3-тоновая ступенчатая заливка как в мультфильмах
  const d = new Uint8Array([150, 150, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
export function toon(color) { return new THREE.MeshToonMaterial({ color, gradientMap: grad }); }
const outMat = new THREE.MeshBasicMaterial({ color: OUTLINE, side: THREE.BackSide });
export function mesh(geo, color, out = 0.028) {
  const m = new THREE.Mesh(geo, toon(color)); m.castShadow = true; m.receiveShadow = true;
  if (out) { // контур: увеличенная копия с обратными гранями, толщина постоянна в «пикселях» ~ out
    geo.computeBoundingSphere(); const r = geo.boundingSphere.radius;
    const o = new THREE.Mesh(geo, outMat); o.scale.setScalar(1 + out / r); o.position.copy(geo.boundingSphere.center).multiplyScalar(-out / r); m.add(o);
  }
  return m;
}
function capsule(r, len, color, out) { const g = new THREE.CapsuleGeometry(r, len, 8, 24); g.translate(0, -len / 2 - r * 0.2, 0); return mesh(g, color, out); }

// ---------------- лицо ----------------
const FW = 1024, FH = 512;
export function drawFace(ctx, f, st) {
  // f: {lid, lidL, brow, browL, browR, look:[x,y], mouth, talk, sweat, blush, eyeShape}
  ctx.clearRect(0, 0, FW, FH);
  const ink = st.ink || OUTLINE, iris = st.iris || '#3b2a8a';
  const cx = FW / 2, ey = 250 + (st.faceDY || 0) + (f.eyeY || 0), sep = st.eyeSep || 150;
  const ew = st.eyeW || 80, eh = st.eyeH || 104;
  const look = f.look || [0, 0];
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const side of [-1, 1]) {
    const x = cx + side * sep, lid = side < 0 ? (f.lidL ?? f.lid ?? 0.2) : (f.lidR ?? f.lid ?? 0.2);
    ctx.save(); if (lid >= .9) { ctx.restore(); } else {
    ctx.beginPath(); ctx.ellipse(x, ey, ew, eh, 0, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.clip();
    // зрачок + блики
    const ix = x + look[0] * ew * .45, iy = ey + 8 + look[1] * eh * .35, ir = ew * (f.pupil || .62);
    ctx.beginPath(); ctx.ellipse(ix, iy, ir, ir * 1.18, 0, 0, Math.PI * 2); ctx.fillStyle = iris; ctx.fill();
    ctx.beginPath(); ctx.ellipse(ix, iy + 4, ir * .55, ir * .65, 0, 0, Math.PI * 2); ctx.fillStyle = '#120c2c'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(ix - ir * .35, iy - ir * .45, ir * .26, ir * .3, 0, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.beginPath(); ctx.arc(ix + ir * .4, iy + ir * .4, ir * .11, 0, Math.PI * 2); ctx.fill();
    // верхнее веко (цвет кожи) — уровень lid 0..1, наклон из brow
    const tilt = side * (f.lidTilt || 0) * 30;
    const ly = ey - eh + lid * eh * 2;
    ctx.beginPath(); ctx.moveTo(x - ew - 5, ly - tilt - 400); ctx.lineTo(x + ew + 5, ly + tilt - 400);
    ctx.lineTo(x + ew + 5, ly + tilt); ctx.quadraticCurveTo(x, ly + 10 * (1 - lid), x - ew - 5, ly - tilt); ctx.closePath();
    ctx.fillStyle = st.skin; ctx.fill();
    if (lid > 0.04) { ctx.beginPath(); ctx.moveTo(x - ew - 5, ly - tilt); ctx.quadraticCurveTo(x, ly + 10 * (1 - lid), x + ew + 5, ly + tilt); ctx.lineWidth = 12; ctx.strokeStyle = ink; ctx.stroke(); }
    // нижнее веко (улыбка глазами)
    if (f.lower) { const by = ey + eh - f.lower * eh * 1.2; ctx.beginPath(); ctx.moveTo(x - ew - 5, ey + eh + 40); ctx.lineTo(x - ew - 5, by + 10); ctx.quadraticCurveTo(x, by - 18, x + ew + 5, by + 10); ctx.lineTo(x + ew + 5, ey + eh + 40); ctx.fillStyle = st.skin; ctx.fill(); }
    ctx.restore(); }
    if (lid < .9) { ctx.beginPath(); ctx.ellipse(x, ey, ew, eh, 0, 0, Math.PI * 2); ctx.lineWidth = 10; ctx.strokeStyle = ink; ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(x - ew, ey + 10); ctx.quadraticCurveTo(x, ey + 40, x + ew, ey + 10); ctx.lineWidth = 13; ctx.strokeStyle = ink; ctx.stroke(); }
    // бровь
    const b = side < 0 ? (f.browL ?? f.brow ?? 0) : (f.browR ?? f.brow ?? 0); // + злая (внутр. вниз), - грустная
    const by = ey - eh - 26 - (f.browUp || 0) * (side < 0 ? (f.browUpL ?? 1) : (f.browUpR ?? 1)) * 30;
    ctx.beginPath(); ctx.moveTo(x - side * 70, by + b * 26); ctx.quadraticCurveTo(x, by - 16 - Math.abs(b) * 4, x + side * 66, by - b * 22);
    ctx.lineWidth = 26; ctx.strokeStyle = ink; ctx.stroke();
  }
  // румянец
  if (f.blush) { ctx.globalAlpha = f.blush * .5; ctx.fillStyle = '#ff6f8f'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * 175, ey + 105, 46, 22, 0, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
  // рот
  const my = 418 + (st.faceDY || 0) * .6 + (f.mouthY || 0), m = f.mouth || 'smirk', mx = cx + (f.mouthX || 0);
  ctx.save(); ctx.translate(mx, my); ctx.scale(1.45, 1.45); ctx.translate(-mx, -my);
  ctx.lineWidth = 11; ctx.strokeStyle = ink; ctx.fillStyle = '#7a1838';
  const open = f.talk ?? 0; // 0..1 открытость при речи
  ctx.beginPath();
  if (open > 0.05 && m !== 'grin') {
    const w = 50 + open * 12, h = 14 + open * 46;
    ctx.ellipse(mx, my + h * .3, w, h, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#ff7f96'; ctx.beginPath(); ctx.ellipse(mx + 6, my + h * 1.1, w * .7, h * .55, 0, 0, 7); ctx.fill(); ctx.restore();
  } else if (m === 'smile') { ctx.moveTo(mx - 70, my - 12); ctx.quadraticCurveTo(mx, my + 52, mx + 70, my - 12); ctx.stroke(); }
  else if (m === 'smirk') { ctx.moveTo(mx - 58, my + 4); ctx.quadraticCurveTo(mx + 10, my + 26, mx + 66, my - 20); ctx.stroke(); }
  else if (m === 'flat') { ctx.moveTo(mx - 40, my + 8); ctx.lineTo(mx + 40, my + 6); ctx.stroke(); }
  else if (m === 'frown') { ctx.moveTo(mx - 50, my + 24); ctx.quadraticCurveTo(mx, my - 14, mx + 50, my + 24); ctx.stroke(); }
  else if (m === 'o') { ctx.ellipse(mx, my + 10, 26, 34, 0, 0, 7); ctx.fill(); ctx.stroke(); }
  else if (m === 'grin') { ctx.moveTo(mx - 88, my - 22); ctx.quadraticCurveTo(mx, my + 92, mx + 88, my - 22); ctx.quadraticCurveTo(mx, my + 6, mx - 88, my - 22); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(mx - 90, my - 30, 180, 30); ctx.fillStyle = '#ff7f96'; ctx.beginPath(); ctx.ellipse(mx, my + 52, 46, 22, 0, 0, 7); ctx.fill(); ctx.restore(); }
  else if (m === 'wavy') { ctx.moveTo(mx - 56, my + 8); for (let i = 1; i <= 4; i++) ctx.quadraticCurveTo(mx - 56 + (i - .5) * 28, my + (i % 2 ? -10 : 26), mx - 56 + i * 28, my + 8); ctx.stroke(); }
  ctx.restore();
  // капля пота
  if (f.sweat) { const sx = cx + 250, sy = 120 + (f.sweatY || 0); ctx.beginPath(); ctx.moveTo(sx, sy - 40); ctx.quadraticCurveTo(sx + 30, sy + 10, sx, sy + 22); ctx.quadraticCurveTo(sx - 30, sy + 10, sx, sy - 40); ctx.fillStyle = '#6fc8ff'; ctx.fill(); ctx.lineWidth = 7; ctx.stroke(); }
}

export const EXPR = {
  neutral: { lid: .18, brow: 0, mouth: 'flat' },
  smug: { lid: .5, brow: .2, browL: -.1, browR: .5, mouth: 'smirk', look: [.3, 0] },
  happy: { lid: .1, lower: .45, brow: -.3, browUp: .5, mouth: 'smile', blush: .7 },
  laugh: { lid: .1, lower: .7, brow: -.3, browUp: .6, mouth: 'grin', blush: .8 },
  shock: { lid: 0, pupil: .32, brow: -.6, browUp: 1.6, mouth: 'o', eyeY: -6 },
  angry: { lid: .42, brow: 1.4, mouth: 'frown', lidTilt: .6, pupil: .5 },
  sad: { lid: .3, brow: -1.4, browUp: .4, mouth: 'frown', look: [0, .5] },
  nervous: { lid: .12, brow: -.7, browUp: .5, mouth: 'wavy', sweat: 1, look: [-.4, 0] },
  bored: { lid: .62, brow: 0, mouth: 'flat', look: [.4, .1] },
  think: { lid: .35, browL: -.2, browR: .6, browUp: .4, browUpL: 0, mouth: 'smirk', look: [.6, -.6], mouthX: 20 },
};

// ---------------- персонаж ----------------
export function makeCharacter(st) {
  const root = new THREE.Group(); root.userData.st = st;
  const S = st.scale || 1;
  const hip = new THREE.Group(); hip.position.y = .62; root.add(hip);
  const spine = new THREE.Group(); hip.add(spine);
  // торс-худи: сужающийся цилиндр с округлым низом
  const tor = new THREE.LatheGeometry([[0, 0], [.27, 0], [.31, .06], [.32, .22], [.30, .42], [.25, .56], [.12, .62], [0, .63]].map(p => new THREE.Vector2(p[0], p[1])), 40);
  tor.scale(1, 1, .82);
  const torso = mesh(tor, st.top); spine.add(torso);
  // карман-кенгуру
  const pk = mesh(new THREE.BoxGeometry(.34, .14, .04).translate(0, .16, .245), shade(st.top, -.12), .012); spine.add(pk);
  // капюшон (валик на плечах сзади)
  const hood = mesh(new THREE.TorusGeometry(.21, .075, 16, 40), shade(st.top, -.06), .02); hood.rotation.x = Math.PI / 2 - .35; hood.position.set(0, .6, -.04); hood.scale.set(1.05, 1, 1); spine.add(hood);
  // шнурки
  for (const s of [-1, 1]) { const l = mesh(new THREE.CylinderGeometry(.011, .011, .2, 8).translate(0, -.1, 0), st.strings || '#ffffff', .008); l.position.set(s * .07, .56, .235); l.rotation.x = -.12; spine.add(l);
    const tip = mesh(new THREE.SphereGeometry(.02, 10, 8), st.strings || '#fff', .008); tip.position.set(0, -.2, 0); l.add(tip); }
  // эмблема на груди (звезда)
  if (st.logo) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); st.logo(x);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const dec = new THREE.Mesh(new THREE.PlaneGeometry(.16, .16), new THREE.MeshBasicMaterial({ map: tx, transparent: true })); dec.position.set(-.12, .4, .262); dec.rotation.y = -.25; spine.add(dec); }
  // шея + голова
  const neck = new THREE.Group(); neck.position.y = .62; spine.add(neck);
  const head = new THREE.Group(); head.position.y = .40; neck.add(head);
  const R = st.headR || .44;
  const hg = new THREE.SphereGeometry(R, 64, 48); hg.scale(1, st.headSquash || .96, .94);
  const skull = mesh(hg, st.skin, .03); head.add(skull);
  // лицо — canvas-текстура на передней части сферы
  const fc = document.createElement('canvas'); fc.width = FW; fc.height = FH;
  const ftx = new THREE.CanvasTexture(fc); ftx.colorSpace = THREE.SRGBColorSpace; ftx.anisotropy = 8;
  const fg = new THREE.SphereGeometry(R * 1.004, 64, 32, Math.PI / 2 - 1.0, 2.0, .62, 1.5); fg.scale(1, st.headSquash || .96, .94);
  const face = new THREE.Mesh(fg, new THREE.MeshToonMaterial({ map: ftx, transparent: true, gradientMap: grad, alphaTest: .02 })); head.add(face);
  root.userData.face = { canvas: fc, tex: ftx, ctx: fc.getContext('2d') };
  // аксессуар на голове
  if (st.hat) st.hat(head, R);
  // руки
  const arms = [];
  for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * .30, .50, 0); spine.add(sh);
    const up = capsule(.075, .2, st.sleeve || st.top, .022); sh.add(up);
    const el = new THREE.Group(); el.position.y = -.33; sh.add(el);
    const lo = capsule(.068, .17, st.sleeve || st.top, .022); el.add(lo);
    const cuff = mesh(new THREE.CylinderGeometry(.075, .075, .05, 20).translate(0, -.29, 0), shade(st.top, -.1), .012); el.add(cuff);
    const hand = new THREE.Group(); hand.position.y = -.34; el.add(hand);
    const palm = mesh(new THREE.SphereGeometry(.085, 24, 18).scale(1, 1.05, .8), st.glove || st.skin, .02); palm.position.y = -.06; hand.add(palm);
    const th = mesh(new THREE.CapsuleGeometry(.03, .05, 6, 12), st.glove || st.skin, .014); th.position.set(-s * .07, -.03, .03); th.rotation.z = s * .9; hand.add(th);
    arms.push({ sh, el, hand });
  }
  // ноги
  const legs = [];
  for (const s of [-1, 1]) {
    const hp = new THREE.Group(); hp.position.set(s * .12, 0, 0); hip.add(hp);
    const th = capsule(.095, .17, st.pants, .022); hp.add(th);
    const kn = new THREE.Group(); kn.position.y = -.31; hp.add(kn);
    const sn = capsule(.085, .15, st.pants, .022); kn.add(sn);
    const ft = new THREE.Group(); ft.position.y = -.28; kn.add(ft);
    const shoe = mesh(new THREE.SphereGeometry(.12, 24, 16).scale(.95, .62, 1.45).translate(0, -.02, .06), st.shoes, .022); ft.add(shoe);
    const sole = mesh(new THREE.CylinderGeometry(.115, .115, .035, 24).scale(1, 1, 1.5).translate(0, -.075, .06), st.sole || '#ffffff', .012); ft.add(sole);
    legs.push({ hp, kn, ft });
  }
  root.userData.j = { hip, spine, neck, head, arms, legs };
  root.scale.setScalar(S);
  setFace(root, EXPR.neutral);
  return root;
}
export function setFace(ch, f) { const F = ch.userData.face; drawFace(F.ctx, f, ch.userData.st); F.tex.needsUpdate = true; }

// поза: углы в радианах
export function pose(ch, p = {}) {
  const j = ch.userData.j;
  j.hip.position.y = .62 + (p.bob || 0); j.hip.rotation.set(0, p.hipYaw || 0, 0);
  j.spine.rotation.set(p.lean || 0, p.twist || 0, p.side || 0);
  j.neck.rotation.set(p.nod || 0, p.turn || 0, p.tilt || 0);
  const A = [p.armL || [], p.armR || []];
  j.arms.forEach((a, i) => { const s = i ? 1 : -1, q = A[i];
    a.sh.rotation.set(q[0] ?? .05, q[2] ?? 0, s * (q[1] ?? .18)); a.el.rotation.set(-(q[3] ?? .15), 0, 0); a.hand.rotation.set(0, 0, 0); });
  const L = [p.legL || [], p.legR || []];
  j.legs.forEach((l, i) => { const s = i ? 1 : -1, q = L[i];
    l.hp.rotation.set(q[0] ?? 0, 0, s * (q[1] ?? .02)); l.kn.rotation.set(q[2] ?? 0, 0, 0); l.ft.rotation.set(q[3] ?? 0, 0, 0); });
}
// цикл ходьбы/бега: ph — фаза (0..1 = 1 цикл), k — 1 ходьба, 2 бег
export function walk(ph, k = 1) {
  const a = ph * Math.PI * 2, sw = .45 * k, run = k > 1.4;
  return {
    bob: Math.abs(Math.sin(a)) * .035 * k - .02 * k, lean: run ? .28 : .05, twist: Math.sin(a) * .12,
    legL: [Math.sin(a) * sw, .02, Math.max(0, -Math.cos(a)) * (run ? 1.6 : .7), 0],
    legR: [-Math.sin(a) * sw, .02, Math.max(0, Math.cos(a)) * (run ? 1.6 : .7), 0],
    armL: [-Math.sin(a) * sw * .9, .15, 0, run ? 1.5 : .35], armR: [Math.sin(a) * sw * .9, .15, 0, run ? 1.5 : .35],
    nod: run ? -.15 : 0,
  };
}

export function shade(hex, k) { const c = new THREE.Color(hex); const h = {}; c.getHSL(h); c.setHSL(h.h, h.s, Math.max(0, Math.min(1, h.l + k))); return '#' + c.getHexString(); }

// ---------------- сцена/свет ----------------
export function stage(W, H, bg = '#9fd8ff') {
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  r.setSize(W, H); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.outputColorSpace = THREE.SRGBColorSpace;
  document.body.appendChild(r.domElement);
  const s = new THREE.Scene(); s.background = new THREE.Color(bg);
  s.add(new THREE.HemisphereLight('#ffffff', '#8a7f9a', 1.5));
  const sun = new THREE.DirectionalLight('#fff3df', 2.4); sun.position.set(3, 7, 5); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = sun.shadow.camera.bottom = -6; sun.shadow.camera.right = sun.shadow.camera.top = 6; sun.shadow.bias = -.0005; sun.shadow.radius = 4;
  s.add(sun); s.add(sun.target);
  const cam = new THREE.PerspectiveCamera(32, W / H, .05, 300);
  return { r, s, cam, sun, THREE };
}
