// 3D-локации эпизода 5 (toon + контур): стадион, класс, столовая, спальня. Разнесены по X.
import * as THREE from './three.js';
import { mesh } from './rig.js';
import { box, tree, house } from './world.js';

const flat = (w, d, color, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshToonMaterial({ color })); m.rotation.x = -Math.PI / 2; m.rotation.z = ry; m.position.set(x, y, z); m.receiveShadow = true; return m; };
const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const wallTex = (w, h, color, draw) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshToonMaterial({ map: tex(1024, Math.round(1024 * h / w), (x, W, H) => { x.fillStyle = color; x.fillRect(0, 0, W, H); draw && draw(x, W, H); }) })); m.receiveShadow = true; return m; };
export const SETS = {
  track: { x: 0, sky: '#7cc8ff' }, class: { x: 100, sky: '#cfe8ff' }, cafe: { x: 200, sky: '#cfe8ff' }, bed: { x: 300, sky: '#ffd9a8' },
};
export const BLEACH = { z0: -9.2, dz: .9, h: .42, n: 5 };
export function build(s) {
  // ---------- СТАДИОН ----------
  const g = new THREE.Group(); s.add(g);
  g.add(flat(300, 300, '#79c05a', 0, 0, 0));
  g.add(flat(140, 9.4, '#e2643a', 0, .01, 0));
  for (let i = 0; i <= 6; i++) g.add(flat(140, .07, '#ffffff', 0, .015, -4.5 + i * 1.5));
  g.add(flat(.22, 9.2, '#ffffff', 0, .016, 0));
  // клетчатая полоса старта
  const ck = new THREE.Mesh(new THREE.PlaneGeometry(.5, 9.2), new THREE.MeshToonMaterial({ map: tex(64, 1024, (x, W, H) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 32; j++) { x.fillStyle = (i + j) % 2 ? '#ffffff' : '#2b2350'; x.fillRect(i * 32, j * 32, 32, 32); } }) }));
  ck.rotation.x = -Math.PI / 2; ck.position.set(-.45, .016, 0); g.add(ck);
  const curb = box(140, .1, .18, '#f4f1e6', .01); curb.position.set(0, 0, 4.8); g.add(curb);
  const curb2 = box(140, .1, .18, '#f4f1e6', .01); curb2.position.set(0, 0, -4.8); g.add(curb2);
  // трибуны
  for (let i = 0; i < BLEACH.n; i++) { const b = box(30, BLEACH.h * (i + 1), BLEACH.dz, i % 2 ? '#6d7fbf' : '#8494d2', .015); b.position.set(0, 0, BLEACH.z0 - i * BLEACH.dz); g.add(b); }
  const back = box(30, 3.2, .2, '#55639c', .02); back.position.set(0, 0, BLEACH.z0 - BLEACH.n * BLEACH.dz - .2); g.add(back);
  // флагшток («столб»)
  const pole = mesh(new THREE.CylinderGeometry(.07, .07, 4.2, 14).translate(0, 2.1, 0), '#c9ccd8', .012); pole.position.set(2.62, 0, 2.6); g.add(pole);
  const flag = box(.9, .55, .03, '#e2463c', .01); flag.position.set(3.07, 3.5, 2.6); g.add(flag);
  // фон: деревья, школа, холмы
  for (let i = 0; i < 24; i++) { const t = tree(3.2 + (i * 1.3 % 1.5), i % 3 ? '#4fae52' : '#5fbf4a'); t.position.set(-40 + i * 3.4, 0, -21 - (i * 2.7 % 3)); g.add(t); }
  for (let i = 0; i < 6; i++) { const t = tree(2.6, '#5bbf4a'); t.position.set(-22 + i * 2.2 + (i > 2 ? 30 : 0), 0, -7.5); g.add(t); }
  const sch = house(16, 6, 6, '#f1d3a8', '#c85a3a', { shutter: '#3e78c8', doorColor: '#8a3a2a' }); sch.position.set(-26, 0, -16); g.add(sch);
  const sch2 = house(10, 4.5, 6, '#e8c9a0', '#b84a3a', { shutter: '#3e78c8' }); sch2.position.set(24, 0, -15); g.add(sch2);
  [[-30, -24, -70, 34], [20, -26, -80, 40], [60, -22, -75, 30]].forEach(([x, y, z, r]) => { const h = mesh(new THREE.SphereGeometry(r, 32, 16), '#8cc86a', 0); h.position.set(x, y, z); g.add(h); });

  // ---------- КЛАСС ----------
  const C = new THREE.Group(); C.position.x = 100; s.add(C);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), new THREE.MeshToonMaterial({ map: tex(1024, 768, (x, W, H) => { x.fillStyle = '#c8935c'; x.fillRect(0, 0, W, H); x.strokeStyle = '#a97640'; x.lineWidth = 4; for (let i = 0; i < 24; i++) { x.beginPath(); x.moveTo(0, i * 32); x.lineTo(W, i * 32); x.stroke(); } }) }));
  fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; C.add(fl);
  const bw = wallTex(16, 4.2, '#efe6cf', (x, W, H) => { x.fillStyle = '#8fb6cc'; x.fillRect(0, H * .72, W, H * .28); x.fillStyle = '#6e93aa'; x.fillRect(0, H * .7, W, 10);
    x.fillStyle = '#7a5230'; x.fillRect(W * .26, H * .14, W * .48, H * .44); x.fillStyle = '#2f5d4a'; x.fillRect(W * .27, H * .16, W * .46, H * .4);
    x.strokeStyle = '#e8f3ea'; x.lineWidth = 5; x.font = 'bold 44px Inter'; x.fillStyle = '#e8f3ea'; x.fillText('POP QUIZ!', W * .33, H * .3); x.fillText('2 + 2 = ?', W * .55, H * .45);
    x.beginPath(); x.moveTo(W * .31, H * .4); x.quadraticCurveTo(W * .4, H * .5, W * .48, H * .38); x.stroke();
    x.fillStyle = '#ffffff'; x.beginPath(); x.arc(W * .85, H * .25, 40, 0, 7); x.fill(); x.strokeStyle = '#2b2350'; x.lineWidth = 6; x.stroke(); x.beginPath(); x.moveTo(W * .85, H * .25); x.lineTo(W * .85, H * .25 - 26); x.moveTo(W * .85, H * .25); x.lineTo(W * .85 + 18, H * .25); x.stroke();
    ['#e2463c', '#3e78c8', '#ffc21f'].forEach((c, i) => { x.fillStyle = c; x.fillRect(W * .05 + i * 70, H * .2, 50, 70); }); });
  bw.position.set(0, 2.1, -4); C.add(bw);
  const sw = wallTex(12, 4.2, '#e9dfc6', (x, W, H) => { x.fillStyle = '#8fb6cc'; x.fillRect(0, H * .72, W, H * .28); for (let i = 0; i < 3; i++) { x.fillStyle = '#ffffff'; x.fillRect(W * (.12 + i * .3), H * .14, W * .2, H * .46); x.fillStyle = '#a8dcff'; x.fillRect(W * (.13 + i * .3), H * .16, W * .18, H * .42); } });
  sw.rotation.y = Math.PI / 2; sw.position.set(-7.5, 2.1, 1); C.add(sw);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const d = box(1.1, .75, .7, '#d9a86a', .015); d.position.set(-4.5 + i * 2.6 + r * .9, 0, -2.4 + r * 1.5); C.add(d); }

  // ---------- СТОЛОВАЯ ----------
  const F = new THREE.Group(); F.position.x = 200; s.add(F);
  const ff = new THREE.Mesh(new THREE.PlaneGeometry(18, 14), new THREE.MeshToonMaterial({ map: tex(1024, 1024, (x, W, H) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { x.fillStyle = (i + j) % 2 ? '#f1ece2' : '#d6e2ee'; x.fillRect(i * 64, j * 64, 64, 64); } }) }));
  ff.rotation.x = -Math.PI / 2; ff.receiveShadow = true; F.add(ff);
  const fw = wallTex(18, 4.5, '#ffd9a0', (x, W, H) => { x.fillStyle = '#e88a5a'; x.fillRect(0, H * .7, W, H * .3);
    x.fillStyle = '#3a3460'; x.fillRect(W * .35, H * .1, W * .3, H * .3); x.fillStyle = '#ffffff'; x.font = 'bold 56px Inter'; x.fillText('LUNCH', W * .43, H * .2); x.font = '34px Inter'; x.fillText('pizza · tacos · peas', W * .4, H * .32);
    for (let i = 0; i < 5; i++) { x.fillStyle = ['#ffc21f', '#7cc48a', '#6fb1e8', '#e07c7c', '#b28ef0'][i]; x.beginPath(); x.arc(W * (.08 + i * .045), H * .3, 22, 0, 7); x.fill(); } });
  fw.position.set(0, 2.25, -4.5); F.add(fw);
  const ctr = box(6, 1.0, .8, '#b7c2d6', .02); ctr.position.set(5, 0, -3.8); F.add(ctr);
  for (let i = 0; i < 3; i++) { const tb = box(3.2, .72, 1.0, '#e2b071', .015); tb.position.set(-5 + i * 4, 0, -2.2); F.add(tb); }

  // ---------- СПАЛЬНЯ ----------
  const B = new THREE.Group(); B.position.x = 300; s.add(B);
  B.add(flat(14, 12, '#9aa6d6', 0, 0, 0));
  const bwl = wallTex(14, 4.2, '#c6d2f4', (x, W, H) => {
    x.fillStyle = '#ffffff'; x.fillRect(W * .55, H * .14, W * .26, H * .42); x.fillStyle = '#ffe9b0'; x.fillRect(W * .56, H * .16, W * .24, H * .38);
    x.fillStyle = '#ffd36b'; x.beginPath(); x.arc(W * .7, H * .42, 50, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.fillRect(W * .675, H * .14, 14, H * .42); x.fillRect(W * .55, H * .34, W * .26, 12);
    x.fillStyle = '#e2463c'; x.fillRect(W * .12, H * .16, 140, 190); x.fillStyle = '#ffc21f'; x.beginPath(); [[.17, .2], [.13, .32], [.16, .32], [.14, .42], [.2, .27], [.17, .27], [.19, .2]].forEach(([a, b]) => x.lineTo(W * a, H * b)); x.fill();
    x.fillStyle = '#3e78c8'; x.fillRect(W * .28, H * .2, 120, 150); });
  bwl.position.set(0, 2.1, -4); B.add(bwl);
  const bed = new THREE.Group(); bed.add(box(2.2, .45, 3.0, '#8a5a3a', .02)); const mat = box(2.1, .25, 2.9, '#ffffff', .015); mat.position.y = .45; bed.add(mat);
  const bl = box(2.15, .12, 1.9, '#5b6fd0', .015); bl.position.set(0, .7, .5); bed.add(bl); const pil = box(1.2, .2, .5, '#ffffff', .015); pil.position.set(0, .7, -1.1); bed.add(pil);
  const hb = box(2.3, 1.3, .15, '#8a5a3a', .02); hb.position.set(0, 0, -1.5); bed.add(hb);
  bed.position.set(-3, 0, -2.4); B.add(bed);
  const ds = box(1.6, .8, .7, '#d9a86a', .015); ds.position.set(3.8, 0, -3.4); B.add(ds);
}
