// Ombre: набор деталей для декораций (мультяшная заливка + контур).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, toonRGB, inkAll } from '../part2/toon.js';
export { toon, toonRGB, inkAll };

let seed = 777; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; export const rr = (a, b) => a + (b - a) * rnd();
export function setSeed(s) { seed = s; }
export function canvasTex(w, h, fn, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; return t; }
const mcache = new Map();
export const M = c => { if (typeof c !== 'number') return c; if (!mcache.has(c)) mcache.set(c, toon(c, { soft: 1 })); return mcache.get(c); };
export const B = c => new THREE.MeshBasicMaterial({ color: c });
export function mesh(geo, mat, x = 0, y = 0, z = 0, parent) { const o = new THREE.Mesh(geo, M(mat)); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (parent) parent.add(o); return o; }
export const box = (w, h, d, mat, x, y, z, p, r = 0) => mesh(r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d), mat, x, y, z, p);
export const cyl = (r0, r1, h, mat, x, y, z, p, seg = 20) => mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat, x, y, z, p);
export const sph = (r, mat, x, y, z, p, w = 24, h = 16) => mesh(new THREE.SphereGeometry(r, w, h), mat, x, y, z, p);
export const grp = (x = 0, y = 0, z = 0, p) => { const g = new THREE.Group(); g.position.set(x, y, z); if (p) p.add(g); return g; };
export function finish(g, th = .012) { g.traverse(o => { if (o.isMesh && o.castShadow !== false) { o.castShadow = true; o.receiveShadow = true; } }); inkAll(g, th, o => !o.material.isMeshBasicMaterial && !o.userData.noInk && !o.material.transparent); return g; }
export function label(text, w, h, o = {}) { const t = canvasTex(512 * w / h | 0, 512, (g, W, H) => { g.fillStyle = o.bg || '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = o.fg || '#222'; g.font = `bold ${o.size || 260}px Inter, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H / 2 + 10); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: !!o.transparent })); return m; }

// ---------- комната: пол, 3 стены (+ четвёртая по запросу), потолок; окна-проёмы
export function room(p, o) {
  const { w = 5, d = 4.5, h = 2.7, wall = 0xf3dcc0, floor = 0xc89a6a, ceil = 0xfaf4ea } = o; const g = grp(0, 0, 0, p);
  const flT = canvasTex(512, 512, (x, W, H) => { x.fillStyle = '#' + floor.toString(16).padStart(6, '0'); x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(80,40,20,.25)'; x.lineWidth = 4; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(0, i * 64); x.lineTo(W, i * 64); x.stroke(); for (let j = 0; j < 3; j++) { const xx = ((i * 97 + j * 171) % 512); x.beginPath(); x.moveTo(xx, i * 64); x.lineTo(xx, i * 64 + 64); x.stroke(); } } }, [w / 2, d / 2]);
  const fl = mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshToonMaterial({ map: flT }), 0, 0, 0, g); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
  const wm = o.wallTex ? new THREE.MeshToonMaterial({ map: o.wallTex }) : M(wall);
  const back = mesh(new THREE.PlaneGeometry(w, h), wm, 0, h / 2, -d / 2, g); back.castShadow = false;
  const L = mesh(new THREE.PlaneGeometry(d, h), wm, -w / 2, h / 2, 0, g); L.rotation.y = Math.PI / 2; L.castShadow = false;
  const R = mesh(new THREE.PlaneGeometry(d, h), wm, w / 2, h / 2, 0, g); R.rotation.y = -Math.PI / 2; R.castShadow = false;
  if (o.front) { const F = mesh(new THREE.PlaneGeometry(w, h), wm, 0, h / 2, d / 2, g); F.rotation.y = Math.PI; F.castShadow = false; g.userData.front = F; }
  const c = mesh(new THREE.PlaneGeometry(w, d), M(ceil), 0, h, 0, g); c.rotation.x = Math.PI / 2; c.castShadow = false;
  // плинтус
  box(w, .1, .03, 0xffffff, 0, .05, -d / 2 + .015, g); box(.03, .1, d, 0xffffff, -w / 2 + .015, .05, 0, g); box(.03, .1, d, 0xffffff, w / 2 - .015, .05, 0, g);
  Object.assign(g.userData, { w, d, h, back, L, R }); return g;
}
// окно на стене (рамка + стекло-свет), стена смотрит в +Z (локально)
export function windowOn(p, x, y, z, w = 1.2, h = 1.2, o = {}) { const g = grp(x, y, z, p); if (o.ry) g.rotation.y = o.ry;
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: o.sky || 0xbfe4ff })); glass.position.z = .005; g.add(glass);
  box(w + .12, .08, .08, 0xffffff, 0, h / 2, .03, g); box(w + .12, .08, .12, 0xffffff, 0, -h / 2, .05, g); box(.08, h, .08, 0xffffff, -w / 2, 0, .03, g); box(.08, h, .08, 0xffffff, w / 2, 0, .03, g); box(.05, h, .05, 0xffffff, 0, 0, .03, g); box(w, .05, .05, 0xffffff, 0, 0, .03, g);
  if (o.curtain !== false) for (const sx of [-1, 1]) { const c = box(.3, h + .3, .05, o.curtain || 0x6aa0e0, sx * (w / 2 + .12), .05, .09, g); c.scale.x = 1; }
  g.userData.glass = glass; return g; }
export function bed(p, x, z, ry = 0, col = 0x5a8ae0) { const g = grp(x, 0, z, p); g.rotation.y = ry;
  box(1.0, .3, 2.0, 0xb07a4a, 0, .2, 0, g, .03); box(.95, .16, 1.9, 0xffffff, 0, .42, 0, g, .06); box(.97, .1, 1.3, col, 0, .5, .3, g, .05); box(.55, .12, .32, 0xffffff, 0, .55, -.72, g, .06); box(1.04, .8, .08, 0xb07a4a, 0, .5, -1.0, g, .03); return g; }
export function table(p, x, z, w = 1.4, d = .8, h = .75, col = 0xc8905a) { const g = grp(x, 0, z, p); box(w, .06, d, col, 0, h, 0, g, .02); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(.06, h, .06, col, sx * (w / 2 - .07), h / 2, sz * (d / 2 - .07), g); return g; }
export function chair(p, x, z, ry = 0, col = 0xd8a060, h = .45) { const g = grp(x, 0, z, p); g.rotation.y = ry; box(.42, .05, .42, col, 0, h, 0, g, .015); box(.42, .45, .05, col, 0, h + .25, -.19, g, .015); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(.04, h, .04, col, sx * .18, h / 2, sz * .18, g); return g; }
export function shelf(p, x, y, z, w = 1, ry = 0) { const g = grp(x, y, z, p); g.rotation.y = ry; box(w, .04, .25, 0xe0b080, 0, 0, 0, g, .01); return g; }
export function lamp(p, x, y, z, col = 0xffd27a) { const g = grp(x, y, z, p); cyl(.08, .1, .04, 0x555a66, 0, .02, 0, g); cyl(.012, .012, .3, 0x555a66, 0, .17, 0, g); const sh = cyl(.06, .13, .14, col, 0, .34, 0, g); sh.material = new THREE.MeshBasicMaterial({ color: col }); return g; }

// ---------- реквизит
export function flashlight() { const g = new THREE.Group(); const cu = toon(0xc8743a); const b = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .16, 16), cu); b.rotation.x = Math.PI / 2; g.add(b);
  const h = new THREE.Mesh(new THREE.CylinderGeometry(.04, .026, .06, 16), cu); h.rotation.x = Math.PI / 2; h.position.z = .1; g.add(h);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(.036, 18), new THREE.MeshBasicMaterial({ color: 0xfff2b0 })); lens.position.z = .131; g.add(lens); g.userData.lens = lens;
  for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(.023, .004, 6, 16), toon(0x8a4a20)); r.position.z = -.05 + i * .04; g.add(r); } finish(g, .004); return g; }
export function beam(len = 3, r = .5, col = 0xfff2b0, op = .22) { const geo = new THREE.ConeGeometry(r, len, 24, 1, true); geo.translate(0, -len / 2, 0); geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); m.userData.noInk = true; m.castShadow = false; return m; }
export function mug(col = 0xff7a5a) { const g = new THREE.Group(); cyl(.045, .04, .1, col, 0, .05, 0, g); const t = mesh(new THREE.TorusGeometry(.03, .008, 8, 16), col, .05, .05, 0, g); t.rotation.y = 0; const choc = cyl(.04, .04, .01, 0x6a3a1a, 0, .095, 0, g); return finish(g, .004); }
export function toast() { const g = new THREE.Group(); box(.11, .02, .11, 0xe8b060, 0, .01, 0, g, .006); box(.09, .005, .09, 0xffe070, 0, .022, 0, g); return finish(g, .003); }
export function plate(col = 0xffffff) { const g = new THREE.Group(); cyl(.11, .08, .02, col, 0, .01, 0, g, 28); return finish(g, .003); }
export function alarm() { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(.08, .08, .05, 24), 0xff4a5a, 0, .1, 0, g); b.rotation.x = Math.PI / 2;
  const f = new THREE.Mesh(new THREE.CircleGeometry(.065, 24), new THREE.MeshBasicMaterial({ color: 0xffffff })); f.position.set(0, .1, .027); g.add(f);
  for (const sx of [-1, 1]) { sph(.035, 0xffd040, sx * .055, .18, 0, g); box(.015, .05, .015, 0x333333, sx * .05, .025, 0, g); } box(.004, .045, .003, 0x222222, 0, .115, .03, g); box(.035, .004, .003, 0x222222, .015, .1, .03, g); return finish(g, .004); }
export function moonLamp(lit = true, broken = 0) { const g = new THREE.Group(); const m = lit ? new THREE.MeshBasicMaterial({ color: 0xfff1a8 }) : toon(0xf0e6c0);
  if (!broken) { const s = new THREE.Mesh(new THREE.SphereGeometry(.09, 24, 16), m); s.position.y = .13; g.add(s); }
  else for (const sx of [-1, 1]) { const s = new THREE.Mesh(new THREE.SphereGeometry(.09, 24, 16, sx > 0 ? 0 : Math.PI, Math.PI), m); s.position.set(sx * .09, .05, 0); s.rotation.z = sx * 1.4; g.add(s); }
  if (!broken) cyl(.05, .06, .04, 0x8a9ab0, 0, .02, 0, g); g.userData.moon = m; return finish(g, .004); }
export function sandwich() { const g = new THREE.Group(); const br = mesh(new THREE.CapsuleGeometry(.035, .2, 6, 12), 0xe8a050, 0, 0, 0, g); br.rotation.z = Math.PI / 2; box(.2, .012, .06, 0xff8aa0, 0, .02, 0, g); box(.2, .008, .065, 0x7ad060, 0, .03, 0, g); return finish(g, .003); }
export function phone(lit = false) { const g = new THREE.Group(); box(.04, .08, .008, 0x2a2a33, 0, 0, 0, g, .004); const s = new THREE.Mesh(new THREE.PlaneGeometry(.034, .07), new THREE.MeshBasicMaterial({ color: lit ? 0xffffff : 0x3a5a9a })); s.position.z = .005; g.add(s);
  if (lit) { const fl = new THREE.Mesh(new THREE.CircleGeometry(.008, 12), new THREE.MeshBasicMaterial({ color: 0xffffff })); fl.position.set(.01, .03, -.005); fl.rotation.y = Math.PI; g.add(fl); } return g; }
export function ball() { const t = canvasTex(256, 128, (g, W, H) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#222'; for (let i = 0; i < 7; i++) { g.beginPath(); const x = (i * 37) % W, y = (i * 53) % H; for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28; g.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16); } g.fill(); } });
  const m = new THREE.Mesh(new THREE.SphereGeometry(.11, 24, 16), new THREE.MeshToonMaterial({ map: t })); m.castShadow = true; return m; }
export function note(text = 'Bon appétit, papa', w = .2, h = .14) { const t = canvasTex(512, 360, (g, W, H) => { g.fillStyle = '#fff7a8'; g.fillRect(0, 0, W, H); g.fillStyle = '#3040a0'; g.font = 'italic bold 52px Comic Sans MS, cursive'; g.textAlign = 'center'; const ls = text.split('\n'); ls.forEach((l, i) => g.fillText(l, W / 2, 110 + i * 80)); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide })); return m; }
export function bike(col = 0xe03a6a) { const g = new THREE.Group(); const tm = toon(0x222222);
  for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.TorusGeometry(.3, .025, 8, 28), tm); w.position.set(0, .32, sx * .5); w.rotation.y = Math.PI / 2; g.add(w); }
  const bar = (a, b) => { const v = new THREE.Vector3().subVectors(b, a); const m = mesh(new THREE.CylinderGeometry(.02, .02, v.length(), 8), col); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); g.add(m); };
  const V = (x, y, z) => new THREE.Vector3(x, y, z); bar(V(0, .32, -.5), V(0, .55, -.05)); bar(V(0, .55, -.05), V(0, .32, .5)); bar(V(0, .55, -.05), V(0, .75, .38)); bar(V(0, .62, .4), V(0, .32, .5)); bar(V(0, .55, -.05), V(0, .72, -.12));
  box(.12, .04, .22, 0x222222, 0, .75, -.14, g, .015); box(.45, .03, .03, 0x333333, 0, .8, .4, g); return finish(g, .006); }
// собака Бискотт: маленькая, рыжая, уши-лопухи; анимация бега/лая через update(t, speed, bark)
export function dog(col = 0xd89a50) { const g = new THREE.Group(); const body = grp(0, .22, 0, g); const c = M(col), w = M(0xfff0dc);
  const tor = mesh(new THREE.CapsuleGeometry(.1, .22, 8, 16), c, 0, 0, 0, body); tor.rotation.x = Math.PI / 2; mesh(new THREE.SphereGeometry(.085, 16, 12), w, 0, -.03, .1, body).scale.set(.9, .7, 1);
  const head = grp(0, .1, .2, body); sph(.11, c, 0, 0, 0, head); sph(.06, w, 0, -.03, .085, head).scale.set(1.1, .8, 1); sph(.02, 0x1a1418, 0, -.01, .145, head);
  for (const sx of [-1, 1]) { const e = sph(.022, 0x1a1418, sx * .045, .03, .09, head); e.userData.noInk = true; const ear = mesh(new THREE.SphereGeometry(.06, 12, 10), M(0xa86a30), sx * .1, .02, -.01, head); ear.scale.set(.45, 1, .8); ear.userData.ear = sx; }
  const tongue = box(.03, .01, .05, 0xff6a8a, 0, -.07, .12, head); tongue.visible = false;
  const legs = []; for (const [lx, lz] of [[.06, .12], [-.06, .12], [.06, -.12], [-.06, -.12]]) { const L = grp(lx, -.05, lz, body); const m = mesh(new THREE.CapsuleGeometry(.03, .1, 6, 10), c, 0, -.08, 0, L); legs.push(L); }
  const tail = grp(0, .04, -.2, body); const tm = mesh(new THREE.CapsuleGeometry(.022, .12, 6, 8), c, 0, .06, 0, tail); tail.rotation.x = -.6;
  finish(g, .005); const ears = []; head.traverse(o => { if (o.userData.ear) ears.push(o); });
  g.userData.update = (t, spd = 0, bark = 0, leash = 0) => { const ph = t * (spd > .1 ? 14 : 0); legs.forEach((L, i) => L.rotation.x = spd > .1 ? Math.sin(ph + (i % 2 ? Math.PI : 0) + (i > 1 ? .8 : 0)) * .7 : 0);
    body.position.y = .22 + (spd > .1 ? Math.abs(Math.sin(ph)) * .04 : .005 * Math.sin(t * 3)); tail.rotation.z = Math.sin(t * (spd > .1 ? 16 : 9)) * .6; head.rotation.x = -bark * .4 * Math.abs(Math.sin(t * 18)); tongue.visible = spd > .5 || bark > .2;
    ears.forEach(e => e.rotation.z = e.userData.ear * (.2 + (spd > .1 ? .4 * Math.sin(ph * .5) : 0))); };
  g.userData.head = head; return g; }
export function duck() { const g = new THREE.Group(); const b = sph(.12, 0xfafafa, 0, .1, 0, g); b.scale.set(1, .8, 1.4); const h = sph(.07, 0x2a8a4a, 0, .22, .12, g); const bk = mesh(new THREE.ConeGeometry(.03, .08, 10), 0xffa020, 0, .21, .2, g); bk.rotation.x = Math.PI / 2;
  for (const sx of [-1, 1]) { const e = sph(.012, 0x111111, sx * .04, .24, .17, g); e.userData.noInk = true; } return finish(g, .004); }
export function cat(col = 0x555560) { const g = new THREE.Group(); const b = mesh(new THREE.CapsuleGeometry(.08, .2, 6, 12), col, 0, .16, 0, g); b.rotation.x = Math.PI / 2; const h = sph(.08, col, 0, .24, .16, g);
  for (const sx of [-1, 1]) { const e = mesh(new THREE.ConeGeometry(.03, .06, 6), col, sx * .045, .31, .16, g); }
  const t = mesh(new THREE.CapsuleGeometry(.018, .2, 6, 8), col, 0, .25, -.2, g); t.rotation.x = -.5; return finish(g, .004); }
export function lampPost(p, x, z, ry = 0, o = {}) { const g = grp(x, 0, z, p); g.rotation.y = ry; const pm = M(o.col || 0x4a5060);
  mesh(new THREE.CylinderGeometry(.06, .09, 4.4, 10), pm, 0, 2.2, 0, g); const arm = mesh(new THREE.CylinderGeometry(.035, .035, .9, 8), pm, 0, 4.3, .4, g); arm.rotation.x = Math.PI / 2;
  const head = box(.32, .14, .5, o.col || 0x4a5060, 0, 4.25, .85, g, .03); const lg = new THREE.Mesh(new THREE.BoxGeometry(.26, .03, .42), new THREE.MeshBasicMaterial({ color: 0xfff0c0 })); lg.position.set(0, 4.17, .85); g.add(lg);
  g.userData.lamp = lg; g.userData.top = new THREE.Vector3(0, 4.2, .85); finish(g, .015); return g; }
export function car(col = 0x3a8ad8) { const g = new THREE.Group(); box(1.8, .55, 3.8, col, 0, .55, 0, g, .12); box(1.55, .5, 2.0, col, 0, 1.05, -.2, g, .12);
  const gl = toonRGB(0x9ad0f0, [[90, 140, 190], [200, 235, 255]]); box(1.5, .4, .05, gl, 0, 1.05, .82, g); box(1.5, .38, .05, gl, 0, 1.05, -1.22, g); for (const sx of [-1, 1]) box(.05, .36, 1.7, gl, sx * .78, 1.05, -.2, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = mesh(new THREE.CylinderGeometry(.33, .33, .25, 18), 0x222228, sx * .85, .33, sz * 1.25, g); w.rotation.z = Math.PI / 2; }
  const hl = []; for (const sx of [-1, 1]) { const l = new THREE.Mesh(new THREE.CircleGeometry(.12, 16), new THREE.MeshBasicMaterial({ color: 0xfff4c8 })); l.position.set(sx * .6, .65, 1.91); g.add(l); hl.push(l); box(.3, .12, .05, 0xd02a2a, sx * .65, .65, -1.91, g); }
  g.userData.lights = hl; return finish(g, .012); }
// дерево (простое)
export function tree(p, x, z, s = 1) { const g = grp(x, 0, z, p); g.scale.setScalar(s); cyl(.12, .18, 1.6, 0x7a5030, 0, .8, 0, g); for (const [a, b, c, r] of [[0, 2.1, 0, .9], [-.5, 1.8, .2, .65], [.5, 1.85, -.1, .7], [0, 2.6, -.1, .6]]) sph(r, 0x4aa84a, a, b, c, g, 16, 12); return finish(g, .02); }
export function bush(p, x, z, s = 1, col = 0x3f9a40) { const g = grp(x, 0, z, p); g.scale.setScalar(s); for (const [a, c, r] of [[0, 0, .45], [-.35, .1, .32], [.35, -.05, .35]]) sph(r, col, a, r * .7, c, g, 14, 10); return finish(g, .015); }
// силуэты для театра теней (плоские тёмные фигуры)
export function silhouette(kind, w = .6, col = 'rgba(18,12,28,.92)') {
  const t = canvasTex(512, 512, (g, W, H) => { g.fillStyle = col; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round';
    const E = (x, y, rx, ry, r = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, 7); g.fill(); }; const P = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
    const eye = (x, y, r = 12) => { g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); };
    if (kind === 'lapin') { E(256, 330, 110, 80); E(340, 260, 70, 60); E(320, 140, 22, 90, -.2); E(370, 145, 22, 90, .25); E(150, 340, 30, 28); eye(360, 250); }
    if (kind === 'canard') { E(240, 320, 130, 80); E(350, 220, 60, 55); P([[400, 210], [480, 225], [400, 245]]); P([[110, 300], [60, 260], [120, 330]]); eye(360, 205); }
    if (kind === 'dino') { E(220, 320, 140, 90); P([[90, 330], [10, 420], [120, 370]]); g.lineWidth = 50; g.beginPath(); g.moveTo(320, 280); g.quadraticCurveTo(380, 200, 380, 140); g.stroke(); E(410, 125, 80, 45, .2);
      P([[420, 150], [500, 150], [490, 175], [420, 170]]); for (let i = 0; i < 5; i++) P([[150 + i * 45, 240], [170 + i * 45, 190], [190 + i * 45, 240]]); E(170, 420, 25, 60); E(270, 420, 25, 60); eye(420, 110); }
    if (kind === 'dragon') { E(250, 300, 120, 70); g.lineWidth = 40; g.beginPath(); g.moveTo(330, 270); g.quadraticCurveTo(380, 180, 420, 170); g.stroke(); E(440, 160, 55, 35);
      P([[200, 250], [120, 90], [300, 230]]); P([[260, 250], [330, 60], [350, 240]]); P([[130, 310], [20, 260], [60, 360]]); eye(450, 150); }
    if (kind === 'papillon') { E(200, 220, 90, 70, -.4); E(312, 220, 90, 70, .4); E(210, 320, 60, 50, .3); E(302, 320, 60, 50, -.3); E(256, 270, 16, 90); }
    if (kind === 'baleine') { E(230, 230, 170, 100); P([[60, 220], [0, 140], [20, 260], [0, 320]]); g.lineWidth = 12; g.beginPath(); g.moveTo(300, 140); g.lineTo(300, 70); g.stroke(); E(280, 70, 30, 14); E(320, 70, 30, 14); eye(340, 220);
      g.lineWidth = 16; for (const cx of [150, 350]) { g.beginPath(); g.arc(cx, 420, 60, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(150, 420); g.lineTo(250, 330); g.lineTo(350, 420); g.stroke(); }
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.userData.noInk = true; return m; }
