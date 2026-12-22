// Общая библиотека мультяшных 3D-предметов и уличный вид за окном.
import * as THREE from 'three';
import { std, grp, rbox, cyl, sph, tor, cap, lathe, tube, plane, smoothProfile, wood, ctex, contact, gingham } from './mat.js';

export const PAL = { wall: '#f7dca0', wallB: '#cfe6f2', floor: ['#cf9356', '#b97c42'], white: 0xf8f6f0, cream: 0xfaf1dc, oak: '#d9a466', oakD: '#a8733e', ink: 0x2a2a34 };

// небо-купол с градиентом
export function sky(p, top = '#5fb8ff', hor = '#d8f2ff', r = 60) {
  const t = ctex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(.48, hor); gr.addColorStop(.5, hor); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, toneMapped: false, fog: false })); p.add(m); return m;
}
// облако из шаров
export function cloud(x, y, z, s, p) { const g = grp(x, y, z, p); const m = std(0xffffff, { r: 1, emissive: 0xffffff, ei: .55 }); for (const [a, b, c, r] of [[0, 0, 0, 1], [1, .2, 0, .8], [-1, .1, .1, .75], [.4, .5, 0, .7], [-.5, .45, -.1, .6]]) { const o = sph(r * s, m, a * s, b * s, c * s, g, 18); o.castShadow = false; } g.scale.y = .7; return g; }
// мультяшное дерево: ствол + три-пять крон-шаров с подсветкой
export function tree(x, z, s = 1, p, col = 0x4cb84a, kind = 0) {
  const g = grp(x, 0, z, p); g.scale.setScalar(s); const bark = std(0x8a5a32, { r: .8 });
  lathe(smoothProfile([[0, 0], [.2, 0], [.13, .2], [.11, 1.2], [.0, 1.25]], 2), bark, 0, 0, 0, g, 12);
  const lm = std(col, { r: .75 }), lm2 = std(new THREE.Color(col).offsetHSL(0, .02, .07).getHex(), { r: .75 });
  if (kind === 1) { for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(.9 - i * .22, 1.1, 14), lm); c.position.y = 1.3 + i * .6; c.castShadow = true; g.add(c); } return g; }
  for (const [a, b, c, r, m] of [[0, 1.9, 0, .85, lm], [.6, 1.6, .15, .6, lm2], [-.6, 1.65, .1, .62, lm], [.1, 2.45, -.1, .6, lm2], [-.2, 1.55, .55, .5, lm2]]) sph(r, m, a, b, c, g, 22);
  return g;
}
export function bush(x, z, s, p, col = 0x3fae4a) { const g = grp(x, 0, z, p); g.scale.setScalar(s); const m = std(col, { r: .8 }); for (const [a, c, r] of [[0, 0, .5], [.45, .1, .38], [-.42, .05, .4]]) sph(r, m, a, r * .7, c, g, 18); return g; }
export function flowerBed(x, z, n, p) { const g = grp(x, 0, z, p); for (let i = 0; i < n; i++) { const a = i * 2.4, r = .1 + (i % 4) * .08; cyl(.006, .006, .22, std(0x3a9a3a), Math.cos(a) * r, .11, Math.sin(a) * r, g, 6); sph(.035, std([0xff5a7a, 0xffd23a, 0xffffff, 0xff8a3a][i % 4]), Math.cos(a) * r, .23, Math.sin(a) * r, g, 10); } return g; }
// домик
export function house(x, z, ry, p, wall = 0xf6e6c8, roof = 0xd8604a, s = 1) {
  const g = grp(x, 0, z, p); g.rotation.y = ry; g.scale.setScalar(s);
  rbox(3, 2.4, 2.6, .06, std(wall, { r: .8 }), 0, 1.2, 0, g);
  const rf = new THREE.Mesh(new THREE.CylinderGeometry(0, 2.25, 1.3, 4, 1), std(roof, { r: .6 })); rf.rotation.y = Math.PI / 4; rf.scale.set(1.0, 1, .85); rf.position.y = 3.05; rf.castShadow = true; g.add(rf);
  for (const sx of [-.8, .8]) { rbox(.55, .6, .06, .03, std(0x8ac8ff, { r: .1 }), sx, 1.55, 1.31, g); rbox(.65, .7, .04, .03, std(0xffffff), sx, 1.55, 1.3, g); }
  rbox(.6, 1.1, .06, .05, std(0x8a5434), 0, .55, 1.31, g); rbox(.3, .5, .3, .04, std(0xb85a4a), .8, 3.3, -.2, g);
  return g;
}
export function fence(x0, x1, z, p, col = 0xffffff) { const g = grp(0, 0, z, p); const m = std(col, { r: .6 }); for (let x = x0; x <= x1; x += .28) { rbox(.1, .6, .04, .02, m, x, .3, 0, g); } rbox(x1 - x0 + .2, .06, .03, .015, m, (x0 + x1) / 2, .45, .03, g); rbox(x1 - x0 + .2, .06, .03, .015, m, (x0 + x1) / 2, .2, .03, g); return g; }

// вид за окном: трава, деревья, кусты, забор, дома, небо, облака (объёмно)
export function outside(p, cx, cz, dir = 1, o = {}) {
  const g = grp(cx, 0, cz, p); g.rotation.y = dir < 0 ? Math.PI : 0;
  sky(g, o.top || '#4fb0ff', o.hor || '#d6f1ff', 40);
  plane(60, 40, std(o.grass || 0x7ccc5a, { r: .95 }), 0, -.02, -18, g, 0, -Math.PI / 2);
  fence(-6, 6, -2.2, g);
  tree(-3.2, -4.2, 1.1, g); tree(2.8, -5.5, 1.3, g, 0x45ad48); tree(-.6, -9, 1.5, g, 0x52b84e); tree(6.5, -8, 1.2, g, 0x3c9e44, 1); tree(-7, -7, 1.3, g, 0x3c9e44, 1);
  bush(-1.4, -3, 1, g); bush(1.3, -3.2, .9, g, 0x48b852); flowerBed(.2, -2.7, 14, g);
  house(4.5, -12, -.3, g, 0xfff0d8, 0xe0604a, 1.2); house(-5, -14, .4, g, 0xd8ecff, 0x5a7ad8, 1.1);
  cloud(-6, 9, -22, 1.6, g); cloud(5, 11, -26, 2, g); cloud(14, 8, -24, 1.4, g);
  return g;
}

// окно с рамой, подоконником и шторами; проём в стене делается отдельно
export function windowFrame(p, x, y, z, w, h, ry = 0, curt = '#ff6a6a') {
  const g = grp(x, y, z, p); g.rotation.y = ry; const wf = std(0xfdfbf6, { r: .45 });
  for (const [a, b, c, d] of [[w + .14, .09, 0, h / 2 + .02], [w + .14, .09, 0, -h / 2 - .02], [.09, h + .12, -w / 2 - .02, 0], [.09, h + .12, w / 2 + .02, 0]]) rbox(a, b, .14, .03, wf, c, d, 0, g);
  rbox(.05, h, .06, .02, wf, 0, 0, 0, g); rbox(w, .05, .06, .02, wf, 0, h * .12, 0, g); rbox(w + .3, .05, .26, .02, wf, 0, -h / 2 - .07, .1, g);
  if (curt) { const cur = gingham('#ffffff', curt, [3, 6]); for (const sx of [-1, 1]) { const geo = new THREE.PlaneGeometry(.42, h + .25, 24, 2); const pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, Math.sin(pa.getX(i) * 48) * .025); geo.computeVertexNormals();
      const c = new THREE.Mesh(geo, std(0xffffff, { map: cur, r: .9 })); c.material.side = THREE.DoubleSide; c.position.set(sx * (w / 2 + .22), .02, .12); c.castShadow = c.receiveShadow = true; g.add(c); }
    cyl(.015, .015, w + 1.0, std(0xc8a060, { r: .35, m: .5 }), 0, h / 2 + .14, .14, g).rotation.z = Math.PI / 2; }
  return g;
}
// стена с прямоугольным проёмом (вдоль X, толщина по Z)
export function wallWithHole(p, W, H, z, hx, hy, hw, hh, m, x0 = 0) {
  const wb = (w, h, x, y) => rbox(w, h, .12, .004, m, x0 + x, y, z, p);
  wb(hx - hw / 2 + W / 2, H, (-W / 2 + hx - hw / 2) / 2, H / 2); wb(W / 2 - (hx + hw / 2), H, (hx + hw / 2 + W / 2) / 2, H / 2);
  wb(hw, hy - hh / 2, hx, (hy - hh / 2) / 2); wb(hw, H - (hy + hh / 2), hx, (H + hy + hh / 2) / 2);
}
export function picture(p, w, h, fn, x, y, z, ry = 0, frame = 0x9a6a3a) { const f = grp(x, y, z, p); f.rotation.y = ry; rbox(w + .07, h + .07, .035, .01, std(frame, { r: .5 }), 0, 0, 0, f); plane(w, h, std(0xffffff, { map: ctex(256, Math.round(256 * h / w), fn), r: .8 }), 0, 0, .02, f); return f; }
export function plant(x, y, z, s, p, pot = 0xd8764a) { const g = grp(x, y, z, p); g.scale.setScalar(s); lathe(smoothProfile([[0, 0], [.09, 0], [.12, .2], [.13, .22], [0, .22]], 1), std(pot, { r: .7 }), 0, 0, 0, g);
  for (let k = 0; k < 9; k++) { const lf = sph(.08, std([0x3e9a4a, 0x4cb052, 0x37904a][k % 3], { r: .7 }), Math.cos(k * 2.4) * .07, .3 + (k % 3) * .06, Math.sin(k * 2.4) * .07, g, 12); lf.scale.set(.55, 1.5, .3); lf.rotation.set(Math.cos(k) * .7, k, Math.sin(k) * .7); } return g; }
export function books(x, y, z, n, p, ry = 0) { const g = grp(x, y, z, p); g.rotation.y = ry; let px = 0; const cols = [0xe84a4a, 0x3a7ad8, 0xffc23a, 0x4ab86a, 0x8a5ad8, 0xff8a3a, 0x2ab8c8]; for (let i = 0; i < n; i++) { const w = .035 + (i % 3) * .01, h = .2 + ((i * 7) % 5) * .02; rbox(w, h, .15, .006, std(cols[(i * 3) % 7], { r: .6 }), px + w / 2, h / 2, 0, g); px += w + .003; } return g; }
export function rug(p, w, d, x, z, c1 = '#ffffff', c2 = '#e8743a', c3 = '#3aa8c8') { const t = ctex(512, Math.round(512 * d / w), (g, W, H) => { g.fillStyle = c1; g.fillRect(0, 0, W, H); g.strokeStyle = c2; g.lineWidth = 24; g.strokeRect(20, 20, W - 40, H - 40); g.strokeStyle = c3; g.lineWidth = 9; for (let i = 0; i < 4; i++) { const x = 110 + i * 100; g.beginPath(); g.moveTo(x, H / 2 - 36); g.lineTo(x + 36, H / 2); g.lineTo(x, H / 2 + 36); g.lineTo(x - 36, H / 2); g.closePath(); g.stroke(); } });
  return plane(w, d, std(0xffffff, { map: t, r: .95 }), x, .006, z, p, 0, -Math.PI / 2); }
// табличка/наклейка с текстом
export function label(w, h, fn, srgb = true) { return std(0xffffff, { map: ctex(256, Math.round(256 * h / w), fn), r: .8 }); }
// медная лампа-фонарик (символ истории)
export function flashlight(p, o = {}) {
  const g = grp(0, 0, 0, p); const cu = std(0xd07a3a, { r: .28, m: .85 }), cuD = std(0xa85a28, { r: .35, m: .85 });
  const body = lathe(smoothProfile([[0, 0], [.022, 0], [.024, .004], [.024, .14], [.03, .15], [.038, .19], [.038, .22], [.034, .222], [0, .222]], 1), cu, 0, 0, 0, g, 32);
  for (const y of [.03, .06, .09, .12]) tor(.0245, .0025, cuD, 0, y, 0, g).rotation.x = Math.PI / 2;
  const lens = cyl(.033, .033, .004, std(0xfff6c8, { emissive: 0xfff0a0, ei: 0, r: .1 }), 0, .222, 0, g); g.userData.lens = lens;
  rbox(.012, .012, .02, .004, std(0xd04030, { r: .4 }), 0, .16, .026, g);
  // этикетка
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(.0252, .0252, .1, 24, 1, true, -.9, 1.8), std(0xffffff, { map: ctex(128, 288, (q, w, h) => { q.fillStyle = '#f2dc9a'; q.fillRect(0, 0, w, h); q.save(); q.translate(w / 2, h / 2); q.rotate(Math.PI / 2); q.fillStyle = '#6a3a1a'; q.font = 'bold 34px Georgia'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('NE JAMAIS', 0, -34); q.fillText("L'ALLUMER", 0, 2); q.font = 'italic 26px Georgia'; q.fillText("sur quelqu'un", 0, 36); q.restore(); }), r: .9 }));
  lab.position.y = .075; g.add(lab); g.userData.label = lab;
  return g;
}
