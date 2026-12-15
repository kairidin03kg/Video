// Строитель локаций: улица, дома, деревья, фонари — toon-стиль с контуром
import * as THREE from './three.js';
import { mesh, shade } from './rig.js';

export function box(w, h, d, color, out = .02) { return mesh(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), color, out); }

export function house(w, h, d, wall, roof, opt = {}) {
  const g = new THREE.Group();
  g.add(box(w, h, d, wall, .03));
  const rg = new THREE.CylinderGeometry(.01, d * .62, w * 1.06, 4, 1).rotateZ(Math.PI / 2).rotateX(Math.PI / 4);
  rg.scale(1, .55, 1); const r = mesh(rg, roof, .03); r.position.y = h + d * .17; g.add(r);
  const win = shade(opt.glass || '#9fd3ff', 0), sh = opt.shutter || '#3e78c8';
  const floors = Math.max(1, Math.round(h / 1.6)), cols = Math.max(1, Math.round(w / 1.5));
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
    const x = -w / 2 + (c + .5) * w / cols, y = .55 + f * 1.55 + (f ? .2 : 0);
    if (f === 0 && c === Math.floor(cols / 2) && opt.door !== false) { const dr = box(.6, 1.15, .06, opt.doorColor || '#3a5fae', .015); dr.position.set(x, 0, d / 2); g.add(dr); continue; }
    const wi = box(.55, .75, .05, win, .015); wi.position.set(x, y, d / 2); g.add(wi);
    for (const s of [-1, 1]) { const t = box(.2, .78, .04, sh, .012); t.position.set(x + s * .4, y, d / 2 + .01); g.add(t); }
  }
  return g;
}
export function tree(h = 2.4, col = '#5bbf4a') {
  const g = new THREE.Group();
  const t = mesh(new THREE.CylinderGeometry(.08, .12, h * .55, 10).translate(0, h * .275, 0), '#8a5a3a', .015); g.add(t);
  [[0, h * .7, 0, .62], [.35, h * .6, .1, .45], [-.32, h * .62, -.05, .48], [.05, h * .92, .05, .45]].forEach(([x, y, z, r]) => {
    const b = mesh(new THREE.IcosahedronGeometry(r, 2), shade(col, (Math.random() - .5) * .08), .025); b.position.set(x, y, z); g.add(b); });
  return g;
}
export function lamp() { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(.04, .06, 3, 10).translate(0, 1.5, 0), '#2d3550', .012));
  const l = mesh(new THREE.SphereGeometry(.14, 16, 12), '#fff3c4', .015); l.position.y = 3.05; g.add(l); return g; }

export function street(s, opt = {}) {
  const g = new THREE.Group(); s.add(g);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshToonMaterial({ color: opt.grass || '#8fd06a' })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; g.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(6, 200), new THREE.MeshToonMaterial({ color: '#4a4d5c' })); road.rotation.x = -Math.PI / 2; road.position.set(-4.5, .005, 0); road.receiveShadow = true; g.add(road);
  for (let z = -100; z < 100; z += 3) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.18, 1.4), new THREE.MeshBasicMaterial({ color: '#f4f1e6' })); m.rotation.x = -Math.PI / 2; m.position.set(-4.5, .01, z); g.add(m); }
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(4, 200), new THREE.MeshToonMaterial({ color: '#e7d9bf' })); walk.rotation.x = -Math.PI / 2; walk.position.set(0, .012, 0); walk.receiveShadow = true; g.add(walk);
  const curb = box(.25, .12, 200, '#cfc6b6', .01); curb.position.set(-2.1, 0, 0); g.add(curb);
  const walls = ['#f6e3b4', '#f3c7a8', '#d9e8f0', '#f7d7d0', '#e8e2c8'], roofs = ['#d9603b', '#b84a3a', '#5d6f8f'], shut = ['#3e78c8', '#c84a3e', '#4aa36a', '#7a5ad0'];
  let z = 8;
  for (let i = 0; z > -60; i++) { const w = 3.2 + (i * 1.7 % 1.6), h = 3.2 + (i * 2.3 % 2.2);
    const hs = house(w, h, 3, walls[i % 5], roofs[i % 3], { shutter: shut[i % 4] }); hs.rotation.y = -Math.PI / 2; hs.position.set(3.6, 0, z - w / 2); g.add(hs); z -= w + .05; }
  for (let zz = 6; zz > -60; zz -= 7) { const t = tree(2.6); t.position.set(-1.6, 0, zz); g.add(t); const l = lamp(); l.position.set(-1.7, 0, zz - 3.5); g.add(l); }
  for (let i = 0; i < 18; i++) { const t = tree(3 + Math.random() * 2, '#4fae52'); t.position.set(-10 - Math.random() * 20, 0, 10 - i * 4.5); g.add(t); }
  const hill = mesh(new THREE.SphereGeometry(30, 32, 16), '#7cc25e', 0); hill.position.set(-20, -24, -90); g.add(hill);
  return g;
}
