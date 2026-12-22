// Мир: солнечная улица пригорода. Мультяшная заливка (2–3 тона) + чернильный контур.
// Оси: улица вдоль +X. Тротуар z ∈ [-0.4, 1.3], дорога z ∈ [-7, -0.4] (ниже на 0.12), газоны по обе стороны.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toon, toonRGB, ink, inkAll, inkMat } from './toon.js';

let seed = 12345; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const rr = (a, b) => a + (b - a) * rnd();
function canvasTex(w, h, fn, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; return t; }
const named = (o, n) => { o.userData.vz = n; return o; };
const ROADY = -.12;

export function makeWorld(scene, opts = {}) {
  const W = { group: new THREE.Group(), anim: [], noGrass: opts.noGrass }; scene.add(W.group); const G = W.group;
  const add = (o, parent = G) => { parent.add(o); o.traverse(c => { if (c.isMesh) { c.castShadow = c.castShadow !== false; c.receiveShadow = true; } }); return o; };

  // ---------- небо: градиент + облака
  const skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { top: { value: new THREE.Color(0x3d8fe6) }, mid: { value: new THREE.Color(0x7dc0ff) }, bot: { value: new THREE.Color(0xd8efff) }, sunDir: { value: new THREE.Vector3(.4, .5, .6).normalize() } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top,mid,bot,sunDir; varying vec3 vP; void main(){ float h=vP.y; vec3 c = h>0.18 ? mix(mid,top,smoothstep(.18,.7,h)) : mix(bot,mid,smoothstep(-.02,.18,h)); float s=max(dot(vP,sunDir),0.); c += vec3(1.,.95,.8)*(pow(s,40.)*.9+pow(s,6.)*.12); gl_FragColor=vec4(c,1.); }' });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 24), skyM); sky.renderOrder = -10; sky.castShadow = false; sky.receiveShadow = false; G.add(sky); W.sky = sky; W.skyM = skyM;
  const cloudM = toonRGB(0xffffff, [[175, 195, 240], [235, 242, 255], [255, 255, 255]]);
  W.clouds = [];
  for (let i = 0; i < 14; i++) { const c = new THREE.Group(); const n = 4 + Math.floor(rnd() * 4);
    for (let k = 0; k < n; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), cloudM); const r = rr(2.2, 4); m.scale.set(r * 1.3, r * .8, r); m.position.set((k - n / 2) * 3.2 + rr(-1, 1), rr(0, 1.8) + (k % 2) * 1.2, rr(-1, 1)); c.add(m); }
    const flat = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 24), cloudM); flat.scale.set(n * 1.8, .5, 3); flat.position.y = -.4; c.add(flat);
    const ang = rr(-1.2, 2.6), dist = rr(110, 200); c.position.set(25 + Math.cos(ang) * dist, rr(28, 60), Math.sin(ang) * dist * (i % 2 ? 1 : -1)); c.lookAt(25, c.position.y, 0);
    inkAll(c, .08); c.traverse(o => { o.castShadow = false; }); G.add(c); W.clouds.push(c); }

  // ---------- земля: газон с пятнами (два зелёных), тротуар, бордюр, дорога
  const lawnTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#7fd04e'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) { g.fillStyle = i % 3 ? 'rgba(150,226,96,.85)' : 'rgba(104,190,64,.7)'; g.beginPath(); g.ellipse(rr(0, w), rr(0, h), rr(25, 70), rr(14, 40), rr(0, 3), 0, 7); g.fill(); } }, [37, 12]);
  const lawnM = new THREE.MeshToonMaterial({ map: lawnTex, gradientMap: toonRGB(0xffffff, [[120, 150, 175], [255, 255, 255]]).gradientMap });
  for (const [z0, z1] of [[1.3, 40], [-60, -8.3]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(320, z1 - z0), lawnM); m.rotation.x = -Math.PI / 2; m.position.set(95, -.002, (z0 + z1) / 2); m.receiveShadow = true; m.castShadow = false; named(m, 'газон'); G.add(m); }
  const walkTex = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#d9d4cc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a9a298'; g.lineWidth = 3; for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(120,110,100,${rnd() * .12})`; g.fillRect(rr(0, w), rr(0, h), 3, 3); } }, [80, 1]);
  const walkM = toon(0xffffff, { extra: { map: walkTex } });
  for (const [z0, z1] of [[-.4, 1.3], [-8.3, -7]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(320, z1 - z0), walkM); m.rotation.x = -Math.PI / 2; m.position.set(95, 0, (z0 + z1) / 2); m.castShadow = false; named(m, 'тротуар'); G.add(m); }
  const curbM = toon(0xbdb6ad);
  for (const z of [-.4, -7]) { const c = new THREE.Mesh(new THREE.BoxGeometry(320, .14, .16), curbM); c.position.set(95, -.06, z + (z < -1 ? -.0 : 0)); named(c, 'бордюр'); add(c); }
  const roadTex = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#5d6170'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '255,255,255' : '20,20,30'},${rnd() * .08})`; g.fillRect(rr(0, w), rr(0, h), 2, 2); }
    g.fillStyle = '#f3c623'; for (let x = 0; x < w; x += 128) g.fillRect(x, h * .5 - 4, 70, 8); g.fillStyle = '#eeeeee'; g.fillRect(0, 10, w, 5); g.fillRect(0, h - 15, w, 5); }, [32, 1]);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(320, 6.6), toon(0xffffff, { extra: { map: roadTex } })); road.rotation.x = -Math.PI / 2; road.position.set(95, ROADY, -3.7); road.castShadow = false; named(road, 'дорога'); G.add(road);

  // ---------- трава (пучки) и цветы — InstancedMesh + контур тем же instanceMatrix
  const bladeGeo = (() => { const parts = []; for (let b = 0; b < 5; b++) { const h = rr(.14, .3), a = b / 5 * Math.PI * 2 + rr(-.3, .3), lean = rr(.15, .45), r0 = .012;
      const g = new THREE.CylinderGeometry(0, r0, h, 3, 3, false); g.translate(0, h / 2, 0); const pa = g.attributes.position;
      for (let i = 0; i < pa.count; i++) { const y = pa.getY(i) / h; pa.setX(i, pa.getX(i) + Math.cos(a) * lean * y * y * h); pa.setZ(i, pa.getZ(i) + Math.sin(a) * lean * y * y * h); }
      g.translate(Math.cos(a) * .025, 0, Math.sin(a) * .025); parts.push(g); } const m = mergeGeometries(parts); m.computeVertexNormals(); return m; })();
  // градиент по высоте: тёмный низ → светлый верх
  { const pa = bladeGeo.attributes.position, col = new Float32Array(pa.count * 3); for (let i = 0; i < pa.count; i++) { const y = Math.min(1, pa.getY(i) / .25); const c0 = [.24, .55, .2], c1 = [.55, .85, .32]; for (let k = 0; k < 3; k++) col[i * 3 + k] = c0[k] + (c1[k] - c0[k]) * y; } bladeGeo.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
  const grassM = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: toonRGB(0xffffff, [[150, 175, 190], [255, 255, 255]]).gradientMap });
  function scatter(geo, mat, list, inkTh, name) {
    const im = new THREE.InstancedMesh(geo, mat, list.length); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    list.forEach((p, i) => { e.set(p.rx || 0, p.ry || 0, p.rz || 0); q.setFromEuler(e); m4.compose(new THREE.Vector3(p.x, p.y || 0, p.z), q, new THREE.Vector3(p.s, p.sy || p.s, p.s)); im.setMatrixAt(i, m4); });
    im.castShadow = true; im.receiveShadow = true; named(im, name); G.add(im);
    if (inkTh) { const ik = new THREE.InstancedMesh(geo, inkMat(inkTh), list.length); ik.instanceMatrix = im.instanceMatrix; ik.castShadow = false; ik.receiveShadow = false; G.add(ik); }
    return im; }
  const grassList = []; const okGrass = (x, z) => !(z > -8.6 && z < 1.45) && !(Math.abs(z - 6.5) < .25) && !(W.noGrass && W.noGrass(x, z));
  for (let i = 0; i < 22000; i++) { const x = rr(-40, 240), z = rnd() < .62 ? 1.45 + Math.pow(rnd(), 1.6) * 14 : -8.6 - Math.pow(rnd(), 1.4) * 16; if (!okGrass(x, z)) continue;
    grassList.push({ x, z, s: rr(.8, 1.6), ry: rr(0, 6.3) }); }
  scatter(bladeGeo, grassM, grassList, .006, 'трава');
  // цветы: стебель + 5 лепестков + серединка
  const petalGeo = (() => { const parts = []; for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; const g = new THREE.SphereGeometry(.03, 10, 6); g.scale(1, .3, .6); g.translate(.032, 0, 0); g.rotateY(a); parts.push(g); }
    const m = mergeGeometries(parts); m.rotateX(-.35); m.translate(0, .32, 0); return m; })();
  const centerGeo = new THREE.SphereGeometry(.018, 10, 8).scale(1, .6, 1).translate(0, .33, .01);
  const stemGeo = new THREE.CylinderGeometry(.005, .006, .32, 4).translate(0, .16, 0);
  const flowerCols = [0x8a62f0, 0xffc93a, 0xffffff, 0xff7bb0];
  const flowers = flowerCols.map(() => []);
  for (let i = 0; i < 2200; i++) { const x = rr(-40, 240), z = rnd() < .6 ? 1.5 + Math.pow(rnd(), 1.5) * 12 : -8.7 - Math.pow(rnd(), 1.5) * 14; if (!okGrass(x, z)) continue; flowers[i % 4].push({ x, z, s: rr(.8, 1.5), ry: rr(0, 6.3) }); }
  const allF = flowers.flat();
  flowerCols.forEach((c, i) => scatter(petalGeo, toon(c, { soft: 1 }), flowers[i], .005, 'цветы'));
  scatter(centerGeo, toon(0x7a4a1c), allF, 0, 'цветы'); scatter(stemGeo, toon(0x3f9a3a), allF, .004, 'цветы');

  // ---------- деревья: ствол с ветками + шапка из пятнистых шаров
  const leafTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#5cb043'; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { g.fillStyle = i % 2 ? 'rgba(40,110,40,.75)' : 'rgba(120,200,80,.6)'; g.beginPath(); g.ellipse(rr(0, w), rr(0, h), rr(8, 22), rr(6, 16), rr(0, 3), 0, 7); g.fill(); } }, [2, 2]);
  const leafM = new THREE.MeshToonMaterial({ map: leafTex, gradientMap: toonRGB(0xffffff, [[110, 140, 150], [210, 230, 200], [255, 255, 255]]).gradientMap });
  const barkM = toon(0x7a5236, { soft: 1 });
  function tree(x, z, s = 1) { const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); t.rotation.y = rr(0, 6.3);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(.13, .24, 2.6, 10), barkM); tr.position.y = 1.3; t.add(tr);
    for (const [a, l] of [[.7, 1.3], [-.8, 1.1], [.2, 1.0]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.05, .1, l, 8), barkM); b.position.set(Math.sin(a) * l * .35, 2.3 + l * .3, 0); b.rotation.z = -a; t.add(b); }
    const n = 7; for (let k = 0; k < n; k++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), leafM); const r = rr(.8, 1.2); m.scale.set(r * 1.1, r * .85, r);
      const a = k / n * Math.PI * 2; m.position.set(Math.cos(a) * rr(.6, 1.1), 3.4 + rr(-.3, .6) + (k % 3 === 0 ? .7 : 0), Math.sin(a) * rr(.6, 1.1)); t.add(m); }
    const topM = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2, 3), leafM); topM.position.y = 4.1; t.add(topM);
    inkAll(t, .035); named(t, 'дерево'); add(t); W.anim.push({ type: 'tree', o: t, ph: rnd() * 6 }); return t; }

  // ---------- дома
  const sidingTex = (col, line) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = line; for (let y = 0; y < h; y += 16) g.fillRect(0, y + 13, w, 3); }, [3, 2]);
  const roofTex = (col, line) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.strokeStyle = line; g.lineWidth = 3; for (let y = 0; y < h; y += 20) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = (y / 20) % 2 * 16; x < w; x += 32) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 20); g.stroke(); } } }, [4, 3]);
  const palettes = [['#9b8ec4', '#7f72a8', '#5a4466', '#47364f'], ['#e9dcc4', '#cbbd9f', '#7a3f3a', '#5c2e2a'], ['#a8c7e6', '#8aaad0', '#4a4a6a', '#383852'], ['#f2c9a0', '#d9ad80', '#6a4a5a', '#4e3644'], ['#c6e0b4', '#a6c493', '#5a4a6e', '#433656']];
  const whiteM = toon(0xfbfaf6), glassM = toonRGB(0x9fd0ff, [[150, 190, 230], [255, 255, 255]]), doorM = toon(0x8a3b4a);
  function house(x, z, face, pi) { const [wc, lc, rc, rl] = palettes[pi % palettes.length]; const h = new THREE.Group(); h.position.set(x, 0, z); h.rotation.y = face;
    const Wd = rr(7, 9), D = 6.5, Ht = rr(3.2, 3.8);
    const body = new THREE.Mesh(new THREE.BoxGeometry(Wd, Ht, D), toon(0xffffff, { extra: { map: sidingTex(wc, lc) } })); body.position.y = Ht / 2; h.add(body);
    const sh = new THREE.Shape(); sh.moveTo(-D / 2 - .4, 0); sh.lineTo(0, 2.4); sh.lineTo(D / 2 + .4, 0); sh.lineTo(-D / 2 - .4, 0);
    const rg = new THREE.ExtrudeGeometry(sh, { depth: Wd + .6, bevelEnabled: false }); rg.translate(0, 0, -(Wd + .6) / 2); rg.rotateY(Math.PI / 2);
    const roof = new THREE.Mesh(rg, toon(0xffffff, { extra: { map: roofTex(rc, rl) } })); roof.position.y = Ht; h.add(roof);
    const ch = new THREE.Mesh(new THREE.BoxGeometry(.6, 1.6, .6), toon(0x9a5040)); ch.position.set(Wd * .28, Ht + 1.6, -1); h.add(ch);
    // окна и дверь на фасаде (+z локально)
    for (const wx of [-Wd * .3, Wd * .3]) { const fr = new THREE.Mesh(new RoundedBoxGeometry(1.3, 1.3, .12, 2, .03), whiteM); fr.position.set(wx, Ht * .55, D / 2 + .02); h.add(fr);
      const gl = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.08, .06), glassM); gl.position.set(wx, Ht * .55, D / 2 + .07); h.add(gl);
      const cr = new THREE.Mesh(new THREE.BoxGeometry(.06, 1.08, .08), whiteM); cr.position.set(wx, Ht * .55, D / 2 + .1); h.add(cr); const cr2 = cr.clone(); cr2.scale.set(18, .055, 1); h.add(cr2); }
    const door = new THREE.Mesh(new RoundedBoxGeometry(1, 2.1, .12, 2, .03), doorM); door.position.set(0, 1.05, D / 2 + .03); h.add(door);
    // крыльцо
    const porch = new THREE.Mesh(new THREE.BoxGeometry(Wd * .55, .14, 1.6), whiteM); porch.position.set(0, .07, D / 2 + .8); h.add(porch);
    const pr = new THREE.Mesh(new THREE.BoxGeometry(Wd * .6, .12, 1.8), toon(0xffffff, { extra: { map: roofTex(rc, rl) } })); pr.position.set(0, 2.55, D / 2 + .85); pr.rotation.x = .15; h.add(pr);
    for (const px of [-Wd * .26, Wd * .26]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 2.5, 8), whiteM); p.position.set(px, 1.25, D / 2 + 1.5); h.add(p); }
    inkAll(h, .03); named(h, 'дом'); add(h); return h; }

  // ---------- забор: штакетник
  const picketGeo = (() => { const s = new THREE.Shape(); s.moveTo(-.055, 0); s.lineTo(.055, 0); s.lineTo(.055, .78); s.lineTo(0, .9); s.lineTo(-.055, .78); s.lineTo(-.055, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: .035, bevelEnabled: true, bevelThickness: .008, bevelSize: .008, bevelSegments: 1 }); g.translate(0, 0, -.017); return g; })();
  function fence(z, x0, x1, gaps = []) { const list = []; for (let x = x0; x < x1; x += .2) { if (gaps.some(([a, b]) => x > a && x < b)) continue; list.push({ x, z, s: 1 }); }
    scatter(picketGeo, whiteM, list, .009, 'забор');
    for (const y of [.25, .62]) { let a = x0; const cuts = [...gaps, [x1, x1]]; for (const [g0, g1] of cuts) { const L = g0 - a; if (L > .3) { const r = new THREE.Mesh(new THREE.BoxGeometry(L, .07, .03), whiteM); r.position.set(a + L / 2, y, z - .04); add(r); ink(r, .008); } a = g1; } } }

  W.tree = tree; W.house = house; W.fence = fence;

  // ---------- школьный автобус (нос к +X, дверь справа = сторона +Z)


  // ---------- вода: лужи, капли, разбрызгиватель
  W.waterM = toonRGB(0x6fc3ff, [[150, 200, 240], [255, 255, 255]]);
  W.puddle = (x, z, rx, rz) => { const g = new THREE.Group(); g.position.set(x, .004, z);
    const m = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: 0x8fd3ff })); m.rotation.x = -Math.PI / 2; m.scale.set(rx, rz, 1); m.castShadow = false; g.add(m);
    const e = new THREE.Mesh(new THREE.RingGeometry(.97, 1.04, 40), new THREE.MeshBasicMaterial({ color: 0x2a5f8a })); e.rotation.x = -Math.PI / 2; e.scale.set(rx, rz, 1); e.position.y = .001; g.add(e);
    for (let k = 0; k < 3; k++) { const s = new THREE.Mesh(new THREE.CircleGeometry(1, 20), new THREE.MeshBasicMaterial({ color: 0xffffff })); s.rotation.x = -Math.PI / 2; s.scale.set(rx * rr(.12, .3), rz * .06, 1); s.position.set(rx * rr(-.4, .4), .002, rz * rr(-.4, .3)); g.add(s); }
    named(g, 'лужа'); G.add(g); return g; };
  return W;
}

// ---------- автобус
function makeBus() {
  const B = { root: new THREE.Group() }; const R = B.root; named(R, 'автобус');
  const yel = toon(0xffc21a, { soft: 1 }), blk = toon(0x23232d), gls = toonRGB(0x2c4a7a, [[120, 140, 190], [255, 255, 255]]), wht = toon(0xf6f6f6), red = toon(0xe33a3a), chrome = toon(0xcfd6de);
  const L = 9.2, Wd = 2.45, H = 2.35, y0 = .55;
  const glsT = toonRGB(0x6f9fd8, [[120, 140, 190], [255, 255, 255]]); glsT.transparent = true; glsT.opacity = .28; glsT.depthWrite = false;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(L - .4, H - .3, Wd - .3), new THREE.MeshToonMaterial({ color: 0x5a6688, side: THREE.BackSide })); cabin.position.set(0, y0 + H / 2, 0); // кузов от y0 до y0+H
  const body = new THREE.Mesh(new RoundedBoxGeometry(L, H, Wd, 4, .22), yel); body.position.set(0, y0 + H / 2, 0); R.add(body);
  const hood = new THREE.Mesh(new RoundedBoxGeometry(1.6, 1.1, Wd - .15, 4, .2), yel); hood.position.set(L / 2 + .65, y0 + .55, 0); R.add(hood);
  const grill = new THREE.Mesh(new RoundedBoxGeometry(.1, .7, 1.3, 2, .03), chrome); grill.position.set(L / 2 + 1.45, y0 + .45, 0); R.add(grill);
  for (const s of [-1, 1]) { const hl = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .08, 16), new THREE.MeshBasicMaterial({ color: 0xfff6c8 })); hl.rotation.z = Math.PI / 2; hl.position.set(L / 2 + 1.46, y0 + .62, s * .85); R.add(hl); }
  const bump = new THREE.Mesh(new RoundedBoxGeometry(.25, .25, Wd + .1, 2, .06), blk); bump.position.set(L / 2 + 1.5, y0 - .05, 0); R.add(bump);
  const bumpB = bump.clone(); bumpB.position.set(-L / 2 - .08, y0 - .05, 0); R.add(bumpB);
  for (const y of [y0 + .95, y0 + 1.25]) for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.BoxGeometry(L - .3, .06, .02), blk); st.position.set(0, y, s * (Wd / 2 + .005)); R.add(st); }
  R.add(cabin); cabin.userData.noInk = true;
  // окна по бокам
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const x = -L / 2 + 1.0 + i * 1.08; if (s > 0 && x > L / 2 - 1.6) continue;
    const w = new THREE.Mesh(new RoundedBoxGeometry(.9, .75, .06, 2, .05), gls); w.position.set(x, y0 + 1.75, s * (Wd / 2 + .01)); R.add(w); }
  const ws = new THREE.Mesh(new RoundedBoxGeometry(.08, .95, Wd - .3, 2, .06), gls); ws.position.set(L / 2 + .02, y0 + 1.7, 0); ws.rotation.z = -.08; R.add(ws);
  const rear = new THREE.Mesh(new RoundedBoxGeometry(.06, .7, 1.6, 2, .05), gls); rear.position.set(-L / 2 - .01, y0 + 1.7, 0); R.add(rear);
  for (const s of [-1, 1]) { const tl = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .05, 14), red); tl.rotation.z = Math.PI / 2; tl.position.set(-L / 2 - .02, y0 + .7, s * .9); R.add(tl); }
  B.brakeL = new THREE.MeshBasicMaterial({ color: 0xff2020, transparent: true, opacity: 0 });
  for (const s of [-1, 1]) { const g = new THREE.Mesh(new THREE.CircleGeometry(.22, 16), B.brakeL); g.rotation.y = -Math.PI / 2; g.position.set(-L / 2 - .06, y0 + .7, s * .9); R.add(g); }
  // надпись на борту
  const txt = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#16161e'; g.font = 'bold 92px "Inter", "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ШКОЛЬНЫЙ АВТОБУС', 512, 68); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(5.2, .65), new THREE.MeshBasicMaterial({ map: txt, transparent: true })); p.position.set(-.6, y0 + 1.1, s * (Wd / 2 + .02)); if (s < 0) p.rotation.y = Math.PI; p.castShadow = false; R.add(p); }
  // колёса
  B.wheels = []; for (const x of [L / 2 - .5, -L / 2 + 1.6]) for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(x, .5, s * (Wd / 2 - .15)); R.add(w);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .36, 24), blk); t.rotation.x = Math.PI / 2; w.add(t);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .38, 6), chrome); hub.rotation.x = Math.PI / 2; w.add(hub); B.wheels.push(w); }
  // передняя дверь (сторона +Z): две створки, складываются внутрь
  const doorX = L / 2 - .85; B.doorX = doorX; B.doors = [];
  const inner = toonRGB(0x8a93b8, [[120, 120, 150], [255, 255, 255]]);
  const dframe = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.05, .05), inner); dframe.position.set(doorX, y0 + .95, Wd / 2 - .3); R.add(dframe);
  const steps = new THREE.Mesh(new THREE.BoxGeometry(1.1, .3, .5), toon(0x4a4f66)); steps.position.set(doorX, y0 + .05, Wd / 2 - .3); R.add(steps);
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 1.4, 8), chrome); rail.position.set(doorX - .45, y0 + 1.0, Wd / 2 - .2); R.add(rail);
  const seat = new THREE.Mesh(new RoundedBoxGeometry(.5, .9, .7, 2, .08), toon(0x2f6fb0)); seat.position.set(doorX - 1.0, y0 + .8, Wd / 2 - .65); R.add(seat);
  for (const s of [-1, 1]) { const hinge = new THREE.Group(); hinge.position.set(doorX + s * .55, y0 + .95, Wd / 2 + .03); R.add(hinge);
    const leaf = new THREE.Mesh(new RoundedBoxGeometry(.53, 1.95, .05, 2, .02), gls); leaf.position.set(-s * .27, 0, 0); hinge.add(leaf);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(.56, .1, .06), yel); rim.position.set(-s * .27, -.9, .01); hinge.add(rim);
    hinge.userData.s = s; B.doors.push(hinge); }
  const step = new THREE.Mesh(new THREE.BoxGeometry(1.0, .12, .4), blk); step.position.set(doorX, y0 - .12, Wd / 2 - .1); R.add(step);
  // знак «СТОП» на рычаге (выдвигается на остановке), сторона −Z (водительская)… у нас — к тротуару: +Z
  const arm = new THREE.Group(); arm.position.set(L / 2 - 2.3, y0 + 1.25, Wd / 2 + .04); R.add(arm); B.stopArm = arm;
  const oct = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .04, 8), red); oct.rotation.x = Math.PI / 2; oct.rotation.y = Math.PI / 8; oct.position.set(.38, 0, 0); arm.add(oct);
  const stopTxt = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.font = 'bold 76px "Inter", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('СТОП', 128, 68); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const st = new THREE.Mesh(new THREE.PlaneGeometry(.5, .25), new THREE.MeshBasicMaterial({ map: stopTxt, transparent: true })); st.position.set(.38, 0, .03); st.castShadow = false; arm.add(st);
  // дети в окнах (головы) и водитель
  const skins = [0xffd6b8, 0xe8b48c, 0xc68a5e, 0xffe1c8], hairs = [0x3a2214, 0x111111, 0x8a4a1a, 0xe0b040];
  B.kids = []; for (let i = 0; i < 5; i++) { const x = -L / 2 + 1.0 + (i + 1) * 1.08; if (x > L / 2 - 1.6) continue; const k = new THREE.Group(); k.position.set(x, y0 + 1.6, Wd / 2 + .03); k.scale.setScalar(1.05); R.add(k);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(.2, 20, 16), toon(skins[i % 4], { soft: 1 })); k.add(hd);
    const hr = new THREE.Mesh(new THREE.SphereGeometry(.21, 20, 12, 0, Math.PI * 2, 0, Math.PI * .5), toon(hairs[(i + 1) % 4])); hr.position.y = .02; hr.rotation.x = -.3; k.add(hr);
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.03, 10, 8), new THREE.MeshBasicMaterial({ color: 0x111122 })); e.position.set(sx * .07, .02, .18); k.add(e); }
    const hand = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 10), toon(skins[i % 4])); hand.position.set(.22, .05, .15); k.add(hand); k.userData.hand = hand; k.userData.ph = i * 1.7; B.kids.push(k); }
  const drv = new THREE.Group(); drv.position.set(L / 2 - .5, y0 + 1.55, -.55); R.add(drv);
  drv.add(new THREE.Mesh(new THREE.SphereGeometry(.22, 20, 16), toon(0xe8b48c, { soft: 1 }))); const cp = new THREE.Mesh(new THREE.SphereGeometry(.23, 20, 12, 0, Math.PI * 2, 0, Math.PI * .45), toon(0x2a4a8a)); cp.position.y = .03; drv.add(cp);
  R.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  inkAll(R, .022, o => !(o.material && o.material.isMeshBasicMaterial));
  B.L = L; B.Wd = Wd;
  return B;
}
export { ROADY };
