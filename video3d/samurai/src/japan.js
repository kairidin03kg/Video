// Япония 1600: небо, рельеф, трава, деревья, постройки, знамёна, лагерь, склад риса, армии, город, люди.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { lameTex } from './tuchka.js';

const TAU = Math.PI * 2;
export function rng(seed = 1) { let s = seed >>> 0 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function ctex(w, h, fn, rep = [1, 1], srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; }
const std = (o) => new THREE.MeshStandardMaterial(o);
const mesh = (g, m, cast = true) => { const x = new THREE.Mesh(g, m); x.castShadow = cast; x.receiveShadow = true; return x; };
function noise2(x, z) { return Math.sin(x * .13 + Math.sin(z * .07)) * .5 + Math.sin(z * .11 + x * .05) * .5 + Math.sin(x * .031 - z * .027) * 1.2; }

// ---------- текстуры
const T = {};
T.grass = () => T._g ||= ctex(512, 512, (g, w, h) => { g.fillStyle = '#4f8f2e'; g.fillRect(0, 0, w, h); const r = rng(3);
  for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h, s = 20 + r() * 70; const gr = g.createRadialGradient(x, y, 1, x, y, s); const c = r() > .5 ? '120,170,60' : '50,110,35'; gr.addColorStop(0, `rgba(${c},.45)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); }
  for (let i = 0; i < 9000; i++) { const x = r() * w, y = r() * h; g.strokeStyle = `rgba(${40 + r() * 60},${100 + r() * 70},${25 + r() * 30},.6)`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 3, y - 3 - r() * 4); g.stroke(); } }, [60, 60]);
T.planks = (col = '#7a5434') => ctex(512, 512, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); const r = rng(9);
  for (let y = 0; y < h; y += 32) { g.fillStyle = `rgba(0,0,0,${.15 + r() * .15})`; g.fillRect(0, y, w, 2); for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(${r() > .5 ? '255,230,200' : '30,15,5'},.12)`; g.beginPath(); const yy = y + r() * 30; g.moveTo(0, yy); g.bezierCurveTo(w * .3, yy + r() * 6 - 3, w * .6, yy + r() * 6 - 3, w, yy); g.stroke(); } } });
T.vplanks = (col = '#6b4a2e') => ctex(512, 512, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); const r = rng(11);
  for (let x = 0; x < w; x += 40) { g.fillStyle = `rgba(0,0,0,${.2 + r() * .2})`; g.fillRect(x, 0, 3, h); g.fillStyle = `rgba(255,255,255,${r() * .06})`; g.fillRect(x + 3, 0, 37, h); for (let i = 0; i < 20; i++) { g.strokeStyle = 'rgba(30,15,5,.15)'; const xx = x + r() * 38; g.beginPath(); g.moveTo(xx, 0); g.lineTo(xx + r() * 4 - 2, h); g.stroke(); } } });
T.thatch = () => T._th ||= ctex(512, 512, (g, w, h) => { g.fillStyle = '#9b8051'; g.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 6000; i++) { const x = r() * w, y = r() * h; g.strokeStyle = `rgba(${60 + r() * 90},${50 + r() * 60},${20 + r() * 30},.55)`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 4, y + 10 + r() * 14); g.stroke(); } for (let y = 0; y < h; y += 64) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, y, w, 4); } }, [3, 3]);
T.tiles = () => T._ti ||= ctex(512, 512, (g, w, h) => { g.fillStyle = '#3f444c'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { const gr = g.createLinearGradient(x, 0, x + 32, 0); gr.addColorStop(0, '#2c3036'); gr.addColorStop(.5, '#5a606a'); gr.addColorStop(1, '#2c3036'); g.fillStyle = gr; g.fillRect(x, 0, 32, h); } for (let y = 0; y < h; y += 40) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, y, w, 5); } }, [4, 3]);
T.plaster = () => T._pl ||= ctex(256, 256, (g, w, h) => { g.fillStyle = '#ece3cf'; g.fillRect(0, 0, w, h); const r = rng(2); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(120,100,70,${r() * .06})`; g.fillRect(r() * w, r() * h, 2, 2); } });
T.straw = () => T._st ||= ctex(256, 256, (g, w, h) => { g.fillStyle = '#c9a868'; g.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 2500; i++) { g.strokeStyle = `rgba(${110 + r() * 60},${85 + r() * 40},40,.5)`; const y = r() * h; g.beginPath(); g.moveTo(r() * w, y); g.lineTo(r() * w, y + (r() - .5) * 5); g.stroke(); } });
T.tatami = () => T._ta ||= ctex(256, 256, (g, w, h) => { g.fillStyle = '#b9b276'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(80,80,30,${.1 + (y % 6 ? .05 : .12)})`; g.fillRect(0, y, w, 1); } g.fillStyle = '#2b3a2a'; g.fillRect(0, 0, 14, h); g.fillRect(w - 14, 0, 14, h); }, [1, 1]);
// знамя с гербом
export function flagTex(bg, fg, kind = 'circle') { return ctex(128, 384, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.strokeStyle = fg;
  if (kind === 'circle') { g.lineWidth = 12; g.beginPath(); g.arc(w / 2, 80, 38, 0, TAU); g.stroke(); g.beginPath(); g.arc(w / 2, 80, 14, 0, TAU); g.fill(); }
  if (kind === 'diamond') { g.save(); g.translate(w / 2, 80); g.rotate(Math.PI / 4); g.fillRect(-30, -30, 60, 60); g.restore(); g.fillStyle = bg; g.save(); g.translate(w / 2, 80); g.rotate(Math.PI / 4); g.fillRect(-12, -12, 24, 24); g.restore(); }
  if (kind === 'bars') { g.fillRect(w / 2 - 34, 50, 68, 14); g.fillRect(w / 2 - 34, 78, 68, 14); g.fillRect(w / 2 - 34, 106, 68, 14); }
  g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 160; y < h; y += 60) g.fillRect(0, y, w, 4); }); }
export const SIDES = {
  west: { bg: '#1f3f8a', fg: '#ffffff', kind: 'circle', armor: '#1d2d52' },   // армия Тучки
  east: { bg: '#b8222c', fg: '#ffffff', kind: 'bars', armor: '#4a2a1e' },     // Токугава
  koba: { bg: '#f3f1ea', fg: '#151515', kind: 'diamond', armor: '#2b2b2f' },  // Кобаякава
};

// ---------- небо
export function makeSky(scene, preset) {
  const P = Object.assign({ top: 0x2f6fd0, hor: 0xcfe3f5, sun: new THREE.Vector3(.4, .55, .7), sunCol: 0xfff3d6, glow: .6 }, preset);
  const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color(P.top) }, hor: { value: new THREE.Color(P.hor) }, sd: { value: P.sun.clone().normalize() }, sc: { value: new THREE.Color(P.sunCol) }, gl: { value: P.glow } },
    vertexShader: 'varying vec3 vd; void main(){ vd = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top,hor,sc,sd; uniform float gl; varying vec3 vd; void main(){ float h=clamp(vd.y,0.,1.); vec3 c=mix(hor,top,pow(h,.55)); float s=max(dot(normalize(vd),sd),0.); c+=sc*(pow(s,300.)*2.+pow(s,8.)*.25*gl+pow(s,2.)*.08*gl); if(vd.y<0.) c=hor; gl_FragColor=vec4(c,1.); }' });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(3000, 48, 24), mat); sky.renderOrder = -1; sky.frustumCulled = false; scene.add(sky); return sky;
}
export function cloudsFar(group, seed, n = 12, R = 900, y = 260) { const r = rng(seed); const m = std({ color: 0xffffff, roughness: 1, emissive: 0xffffff, emissiveIntensity: .35 });
  for (let i = 0; i < n; i++) { const a = r() * TAU, d = R * (.7 + r() * .5); const c = new THREE.Group(); c.position.set(Math.cos(a) * d, y + r() * 120, Math.sin(a) * d);
    for (let k = 0; k < 7; k++) { const s = mesh(new THREE.SphereGeometry(1, 16, 12), m, false); const sr = 30 + r() * 40; s.scale.set(sr * 1.3, sr * .75, sr); s.position.set((r() - .5) * 160, r() * 25, (r() - .5) * 60); c.add(s); }
    c.lookAt(0, c.position.y, 0); group.add(c); } }

// ---------- рельеф: высота = база + бугры
export function makeTerrain({ size = 1600, seg = 260, bumps = [], base = 0, rough = 1, color = 0x5d9a35, path = null, seed = 1 }) {
  const h = (x, z) => { let y = base + noise2(x, z) * .35 * rough; for (const b of bumps) { const dx = x - b[0], dz = z - b[1]; y += b[3] * Math.exp(-(dx * dx + dz * dz) / (b[2] * b[2])); } return y; };
  const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2); const pa = g.attributes.position; const col = new Float32Array(pa.count * 3); const cc = new THREE.Color(); const r = rng(seed);
  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i); const y = h(x, z); pa.setY(i, y);
    cc.set(color); const v = .9 + .15 * Math.sin(x * .05) * Math.cos(z * .04) + (r() - .5) * .04; cc.multiplyScalar(v);
    if (path) { const d = path(x, z); if (d < 1) cc.lerp(new THREE.Color(0x7b6244), 1 - d); }
    col.set([cc.r, cc.g, cc.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = std({ map: T.grass(), vertexColors: true, roughness: .95 }); m.color.set(0xffffff);
  const t = mesh(g, m, false); t.userData.h = h; t.userData.isTerrain = true; return t;
}
// трава: пучки лезвий, инстансы
let bladeGeo = null;
function clumpGeo() { if (bladeGeo) return bladeGeo; const pos = [], col = [], idx = []; const r = rng(7); let vi = 0;
  for (let b = 0; b < 7; b++) { const a = r() * TAU, lean = .2 + r() * .35, hgt = .22 + r() * .28, w = .018 + r() * .012; const ox = (r() - .5) * .08, oz = (r() - .5) * .08; const dx = Math.cos(a), dz = Math.sin(a);
    for (let k = 0; k <= 4; k++) { const u = k / 4; const ww = w * (1 - u * .9); const y = hgt * u; const off = lean * u * u * hgt; const cx = ox + dx * off, cz = oz + dz * off; const px = -dz, pz = dx;
      pos.push(cx - px * ww, y, cz - pz * ww, cx + px * ww, y, cz + pz * ww); const c0 = [.16 + u * .3, .36 + u * .32, .1 + u * .1]; col.push(...c0, ...c0);
      if (k < 4) idx.push(vi, vi + 1, vi + 2, vi + 1, vi + 3, vi + 2); vi += 2; } vi = pos.length / 3; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return bladeGeo = g; }
export function grassField(terrain, cx, cz, R, n, seed = 1, avoid = null, scale = 1) {
  const m = std({ vertexColors: true, roughness: .9, side: THREE.DoubleSide }); const im = new THREE.InstancedMesh(clumpGeo(), m, n); im.receiveShadow = true; im.castShadow = false;
  const r = rng(seed), q = new THREE.Quaternion(), e = new THREE.Euler(), M = new THREE.Matrix4(), s = new THREE.Vector3(), p = new THREE.Vector3(); let k = 0;
  for (let i = 0; i < n * 2 && k < n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R; const x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (avoid && avoid(x, z)) continue;
    p.set(x, terrain.userData.h(x, z) - .02, z); e.set(0, r() * TAU, 0); q.setFromEuler(e); const sc = (.7 + r() * .8) * scale; s.set(sc, sc * (.8 + r() * .6), sc); M.compose(p, q, s); im.setMatrixAt(k++, M); }
  im.count = k; return im; }
// полевые цветы
export function flowers(terrain, cx, cz, R, n, seed = 2) { const g = new THREE.Group(); const r = rng(seed); const cols = [0xffffff, 0xf2d03b, 0xd9476b, 0x8a6bd1];
  for (const c of cols) { const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.028, 0), std({ color: c, roughness: .6 }), Math.ceil(n / 4)); const M = new THREE.Matrix4(); let k = 0;
    for (let i = 0; i < n / 4; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R; const x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; M.makeTranslation(x, terrain.userData.h(x, z) + .1 + r() * .1, z); im.setMatrixAt(k++, M); } g.add(im); } return g; }

// ---------- деревья
const leafMat = (c) => std({ color: c, roughness: .85, flatShading: false });
export function pine(s = 1, seed = 1) { const r = rng(seed); const g = new THREE.Group(); const bark = std({ color: 0x5a3b28, roughness: .95 });
  const pts = []; let x = 0, z = 0; for (let i = 0; i <= 6; i++) { pts.push(new THREE.Vector3(x, i * 1.1, z)); x += (r() - .5) * .6; z += (r() - .5) * .4; }
  const curve = new THREE.CatmullRomCurve3(pts); g.add(mesh(new THREE.TubeGeometry(curve, 30, .22, 10), bark));
  const lm = leafMat(0x2f5a2a); const lm2 = leafMat(0x3d6e30);
  for (let i = 0; i < 6; i++) { const u = .35 + i * .12; const p = curve.getPoint(Math.min(u, 1)); const a = r() * TAU, L = 1.2 + r() * 1.4 - i * .12; const end = new THREE.Vector3(p.x + Math.cos(a) * L, p.y + .3 + r() * .4, p.z + Math.sin(a) * L);
    g.add(mesh(new THREE.TubeGeometry(new THREE.LineCurve3(p, end), 2, .07, 6), bark));
    for (let k = 0; k < 3; k++) { const pad = mesh(new THREE.IcosahedronGeometry(1, 2), k ? lm : lm2); pad.scale.set(.9 + r() * .5, .32 + r() * .1, .8 + r() * .4); pad.position.copy(end).add(new THREE.Vector3((r() - .5) * .8, .1 + k * .05, (r() - .5) * .8)); g.add(pad); } }
  const topP = curve.getPoint(1); for (let k = 0; k < 3; k++) { const pad = mesh(new THREE.IcosahedronGeometry(1, 2), lm); pad.scale.set(1.2, .4, 1.1); pad.position.copy(topP).add(new THREE.Vector3((r() - .5), .2 + k * .2, (r() - .5))); g.add(pad); }
  g.scale.setScalar(s); return g; }
export function roundTree(s = 1, seed = 1, col = 0x4d8a34) { const r = rng(seed); const g = new THREE.Group(); const bark = std({ color: 0x6b4a30, roughness: .95 });
  g.add(mesh(new THREE.CylinderGeometry(.16, .26, 3, 10), bark)).position.y = 1.5; const lm = leafMat(col), lm2 = leafMat(new THREE.Color(col).multiplyScalar(.8));
  for (let k = 0; k < 9; k++) { const b = mesh(new THREE.IcosahedronGeometry(1, 2), k % 3 ? lm : lm2); const sc = 1 + r() * .9; b.scale.setScalar(sc); b.position.set((r() - .5) * 2.4, 3.4 + r() * 1.8, (r() - .5) * 2.4); g.add(b); }
  g.scale.setScalar(s); return g; }
export function mountains(group, seed, R = 1200, n = 14, hMin = 120, hMax = 320, col = 0x5f7f78) { const r = rng(seed); const m = std({ color: col, roughness: 1, flatShading: true });
  for (let i = 0; i < n; i++) { const a = i / n * TAU + r() * .3, d = R * (.85 + r() * .3); const hh = hMin + r() * (hMax - hMin); const g = new THREE.ConeGeometry(hh * 1.6, hh, 9, 4); const pa = g.attributes.position;
    for (let k = 0; k < pa.count; k++) { const y = pa.getY(k); if (y < hh / 2 - 1) { pa.setX(k, pa.getX(k) * (1 + (r() - .5) * .25)); pa.setZ(k, pa.getZ(k) * (1 + (r() - .5) * .25)); pa.setY(k, y + (r() - .5) * hh * .08); } }
    g.computeVertexNormals(); const mm = mesh(g, m, false); mm.position.set(Math.cos(a) * d, hh / 2 - 20, Math.sin(a) * d); group.add(mm); } }

// ---------- знамя нобори
const flagCache = {};
export function nobori(side, h = 4.2, seed = 1, wave = .12) { const S = SIDES[side]; const key = side; const g = new THREE.Group();
  const tex = flagCache[key] ||= flagTex(S.bg, S.fg, S.kind); const pole = std({ color: 0x1c1610, roughness: .6 });
  g.add(mesh(new THREE.CylinderGeometry(.025, .03, h, 8), pole)).position.y = h / 2;
  const bar = mesh(new THREE.CylinderGeometry(.018, .018, .62, 6), pole); bar.rotation.z = Math.PI / 2; bar.position.set(.31, h - .05, 0); g.add(bar);
  const cg = new THREE.PlaneGeometry(.6, 1.9, 6, 16); const pa = cg.attributes.position; const r = rng(seed);
  const ph = r() * 6; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i) + .3, y = pa.getY(i); pa.setZ(i, Math.sin(x * 5 + y * 1.3 + ph) * wave * x); } cg.computeVertexNormals();
  const cl = mesh(cg, std({ map: tex, roughness: .85, side: THREE.DoubleSide })); cl.position.set(.3, h - 1.02, 0); g.add(cl); return g; }

// ---------- занавес лагеря маку
export function maku(len = 8, h = 1.7, mon = 'west') { const g = new THREE.Group(); const S = SIDES[mon];
  const tex = ctex(1024, 256, (c, w, hh) => { c.fillStyle = '#f2efe6'; c.fillRect(0, 0, w, hh); c.fillStyle = 'rgba(0,0,0,.08)'; for (let y = 0; y < hh; y += 64) c.fillRect(0, y, w, 3); c.strokeStyle = S.bg; c.fillStyle = S.bg; c.lineWidth = 14; for (let x = 128; x < w; x += 256) { c.beginPath(); c.arc(x, hh / 2, 62, 0, TAU); c.stroke(); c.beginPath(); c.arc(x, hh / 2, 24, 0, TAU); c.fill(); } c.fillStyle = S.bg; c.fillRect(0, 0, w, 14); c.fillRect(0, hh - 14, w, 14); }, [len / 8, 1]);
  const cg = new THREE.PlaneGeometry(len, h, 40, 6); const pa = cg.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i); pa.setZ(i, Math.sin(x * 2.1) * .06 * (1 - (y + h / 2) / h * .4)); pa.setY(i, y - Math.abs(Math.sin(x / len * Math.PI * Math.ceil(len / 2.5))) * .06 * (y + h / 2) / h); } cg.computeVertexNormals();
  const cl = mesh(cg, std({ map: tex, roughness: .9, side: THREE.DoubleSide })); cl.position.y = h / 2 + .25; g.add(cl);
  const pole = std({ color: 0x2a1e14 }); for (let x = -len / 2; x <= len / 2 + .01; x += len / Math.ceil(len / 2.5)) { const p = mesh(new THREE.CylinderGeometry(.04, .045, h + .5, 8), pole); p.position.set(x, (h + .5) / 2, 0); g.add(p); }
  return g; }

// ---------- постройки
export function minka(w = 7, d = 5, seed = 1) { const g = new THREE.Group(); const wall = std({ map: T.vplanks('#6a4a2c'), roughness: .9 }); const pl = std({ map: T.plaster(), roughness: .95 });
  const body = mesh(new THREE.BoxGeometry(w, 2.4, d), [wall, wall, pl, pl, wall, wall]); body.position.y = 1.2; g.add(body);
  // соломенная вальмовая крыша
  const rh = 2.8, ov = .8; const rg = new THREE.BufferGeometry(); const X = w / 2 + ov, Z = d / 2 + ov, rx = w * .22;
  const v = [-X, 0, -Z, X, 0, -Z, X, 0, Z, -X, 0, Z, -rx, rh, 0, rx, rh, 0];
  const id = [3, 2, 5, 3, 5, 4, 1, 0, 4, 1, 4, 5, 2, 1, 5, 0, 3, 4];
  const uv = [0, 0, 1, 0, 0, 0, 1, 0, .35, 1, .65, 1];
  rg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); rg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); rg.setIndex(id); const rgn = rg.toNonIndexed(); rgn.computeVertexNormals();
  const roof = mesh(rgn, std({ map: T.thatch(), roughness: 1, side: THREE.DoubleSide })); roof.position.y = 2.4; roof.scale.y = 1; g.add(roof);
  const ridge = mesh(new THREE.BoxGeometry(rx * 2 + .6, .35, .5), std({ color: 0x3a2a1c })); ridge.position.y = 2.4 + rh; g.add(ridge);
  // двери-сёдзи и окно
  const sj = ctex(128, 256, (c, ww, hh) => { c.fillStyle = '#f4efe2'; c.fillRect(0, 0, ww, hh); c.strokeStyle = '#4a3420'; c.lineWidth = 5; for (let x = 0; x <= ww; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, hh); c.stroke(); } for (let y = 0; y <= hh; y += 42) { c.beginPath(); c.moveTo(0, y); c.lineTo(ww, y); c.stroke(); } });
  for (const s of [-1, 1]) { const dr = mesh(new THREE.PlaneGeometry(.9, 1.8), std({ map: sj, roughness: .9, emissive: 0xfff0d0, emissiveIntensity: .08 })); dr.position.set(s * .5, .95, d / 2 + .01); g.add(dr); }
  const veranda = mesh(new THREE.BoxGeometry(w, .12, 1), std({ map: T.planks('#7d5a3a') })); veranda.position.set(0, .35, d / 2 + .5); g.add(veranda);
  return g; }
export function machiya(w = 5, d = 7, seed = 1, norenCol = '#24407a') { const r = rng(seed); const g = new THREE.Group(); const wood = std({ map: T.vplanks('#4b3424'), roughness: .9 }); const pl = std({ map: T.plaster() });
  const b1 = mesh(new THREE.BoxGeometry(w, 2.6, d), [wood, wood, pl, pl, wood, wood]); b1.position.y = 1.3; g.add(b1);
  const b2 = mesh(new THREE.BoxGeometry(w, 1.8, d * .85), [pl, pl, pl, pl, pl, pl]); b2.position.set(0, 2.6 + .9 + .3, -d * .05); g.add(b2);
  const tiles = std({ map: T.tiles(), roughness: .6 });
  const eave = (y, dd, depth) => { const e = mesh(new THREE.BoxGeometry(w + .3, .12, depth), tiles); e.position.set(0, y, dd); e.rotation.x = .28; g.add(e); };
  eave(2.85, d / 2 + .45, 1.2);
  // крыша второго этажа (двускатная)
  const sh = new THREE.Shape(); sh.moveTo(-d * .55, 0); sh.lineTo(0, 1.4); sh.lineTo(d * .55, 0); sh.lineTo(-d * .55, 0);
  const rf = mesh(new THREE.ExtrudeGeometry(sh, { depth: w + .4, bevelEnabled: false }), tiles); rf.rotation.y = Math.PI / 2; rf.position.set(-(w + .4) / 2, 4.5, -d * .05); g.add(rf);
  // решётка кооси
  const lat = ctex(256, 256, (c, ww, hh) => { c.fillStyle = '#1e140c'; c.fillRect(0, 0, ww, hh); c.fillStyle = '#6a4a30'; for (let x = 0; x < ww; x += 16) c.fillRect(x, 0, 9, hh); });
  const L = mesh(new THREE.PlaneGeometry(w * .45, 1.6), std({ map: lat })); L.position.set(-w * .22, 1.2, d / 2 + .02); g.add(L);
  const L2 = mesh(new THREE.PlaneGeometry(w * .8, .8), std({ map: lat })); L2.position.set(0, 3.5, d * .375 + .02); g.add(L2);
  // норэн
  const nt = ctex(256, 128, (c, ww, hh) => { c.fillStyle = norenCol; c.fillRect(0, 0, ww, hh); c.fillStyle = '#f3efe4'; c.beginPath(); c.arc(ww / 2, hh / 2, 26, 0, TAU); c.fill(); c.fillStyle = norenCol; for (let x = ww / 3; x < ww; x += ww / 3) c.fillRect(x - 2, hh * .45, 4, hh); });
  const nr = mesh(new THREE.PlaneGeometry(1.5, .8), std({ map: nt, side: THREE.DoubleSide })); nr.position.set(w * .22, 2.1, d / 2 + .3); g.add(nr);
  const door = mesh(new THREE.PlaneGeometry(1.5, 2), std({ color: 0x1a120c })); door.position.set(w * .22, 1, d / 2 + .01); g.add(door);
  return g; }

// ---------- люди (взрослые, стилизованные)
const skinM = std({ color: 0xf1c7a0, roughness: .6 });
const eyeM = new THREE.MeshPhysicalMaterial({ color: 0x1d130c, roughness: .2, clearcoat: 1 });
const hairM = std({ color: 0x15110e, roughness: .5 });
const lameCache = {};
function lameMat(col) { return lameCache[col] ||= new THREE.MeshPhysicalMaterial({ map: lameTex(col, '#b51f2b', 6, 9), roughness: .35, clearcoat: .8, clearcoatRoughness: .2, side: THREE.DoubleSide }); }
// opts: armor (#hex) | kimono (#hex), helmet: 'kabuto'|'jingasa'|'none'|'eboshi', crest: 'crescent'|'horns'|null, hair: 'topknot'|'bald'|'grey', beard, sashimono: side, weapon: 'yari'|'teppo'|'gunbai'|'masu'|null, age, child
export function makePerson(o = {}) {
  const J = {}; const g = new THREE.Group(); const k = o.child ? .55 : 1; g.scale.setScalar(k * (o.scale || 1));
  const joint = (n, p, x, y, z) => { const j = new THREE.Group(); j.position.set(x, y, z); p.add(j); J[n] = j; return j; };
  const add = (p, geo, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const q = mesh(geo, m); q.position.set(x, y, z); q.scale.set(sx, sy, sz); p.add(q); return q; };
  const armored = !!o.armor; const cloth = std({ color: o.kimono || 0x3b4a5a, roughness: .85 }); const cloth2 = std({ color: o.hakama || 0x2a2a30, roughness: .85 });
  const plate = armored ? lameMat(o.armor) : cloth; const solid = armored ? new THREE.MeshPhysicalMaterial({ color: o.armor, roughness: .3, clearcoat: .8 }) : cloth;
  const hips = joint('hips', g, 0, .92, 0);
  // торс
  add(hips, new THREE.CylinderGeometry(.19, .17, .2, 20), cloth2, 0, 0, 0, 1, 1, .8);
  const chest = joint('chest', hips, 0, .1, 0);
  add(chest, new THREE.CylinderGeometry(.2, .19, .5, 24), armored ? plate : cloth, 0, .25, 0, 1, 1, .78);
  if (!armored) { const v = add(chest, new THREE.BoxGeometry(.06, .45, .02), std({ color: 0xf0ebe0 }), 0, .27, .155); v.rotation.z = .0; }
  add(chest, new THREE.TorusGeometry(.18, .035, 10, 40), std({ color: armored ? 0xe9e4d6 : 0x1e1e22, roughness: .8 }), 0, 0, 0, 1.05, 1, .82).rotation.x = Math.PI / 2;
  if (armored) for (let i = 0; i < 5; i++) { const th = i * TAU / 5; add(hips, new THREE.CylinderGeometry(.2, .25, .3, 14, 1, true, th - .58, 1.16), plate, 0, -.2, 0, 1, 1, .82); }
  else { add(hips, new THREE.CylinderGeometry(.2, .3, .7, 20, 1, true), cloth2, 0, -.42, 0, 1, 1, .85).material.side = THREE.DoubleSide; }
  // голова
  const neck = joint('neck', chest, 0, .52, 0); add(neck, new THREE.CylinderGeometry(.06, .07, .1, 12), skinM, 0, .04, 0);
  const head = joint('head', neck, 0, .2, .01); add(head, new THREE.SphereGeometry(.13, 32, 24), skinM, 0, 0, 0, .95, 1.08, 1);
  add(head, new THREE.SphereGeometry(.035, 12, 10), skinM, 0, -.015, .125, 1, .9, .8); // нос
  for (const s of [1, -1]) { add(head, new THREE.SphereGeometry(.022, 16, 12), eyeM, s * .045, .02, .112, 1, 1.15, .5);
    const br = add(head, new THREE.BoxGeometry(.05, .011, .012), hairM, s * .047, .058, .118); br.rotation.z = s * (o.stern ? -.25 : .08); add(head, new THREE.SphereGeometry(.03, 10, 8), skinM, s * .125, 0, 0, .5, 1, .8); }
  add(head, new THREE.BoxGeometry(.05, .008, .01), std({ color: 0x6b3530 }), 0, -.065, .118);
  if (o.beard) add(head, new THREE.SphereGeometry(.07, 16, 12), std({ color: o.age ? 0x9a948c : 0x1a1410 }), 0, -.1, .07, 1, .6, .6);
  if (o.hair !== 'none') { add(head, new THREE.SphereGeometry(.134, 28, 16, 0, TAU, 0, 1.4), std({ color: o.age ? 0x8f8a84 : 0x15110e, roughness: .6 }), 0, .012, -.012, .97, 1.06, 1.02);
    if (o.hair === 'topknot') { const tk = add(head, new THREE.CylinderGeometry(.02, .02, .09, 8), hairM, 0, .14, -.02); tk.rotation.x = 1.4; } }
  if (o.helmet === 'kabuto') { const hm = new THREE.MeshPhysicalMaterial({ color: o.armor || 0x222, roughness: .3, clearcoat: 1 });
    add(head, new THREE.SphereGeometry(.16, 32, 16, 0, TAU, 0, Math.PI / 2), hm, 0, .03, 0);
    for (let i = 0; i < 3; i++) add(head, new THREE.CylinderGeometry(.165 + i * .02, .18 + i * .02, .05, 32, 1, true, 1.0, TAU - 2), plate, 0, .02 - i * .045, 0);
    const gold = std({ color: 0xc98f22, metalness: 1, roughness: .35 });
    if (o.crest === 'horns') { for (const s of [1, -1]) { const hc = new THREE.TorusGeometry(.12, .012, 6, 20, 1.6); const h = add(head, hc, gold, s * .02, .14, .14); h.rotation.set(0, s * .3, s > 0 ? -.2 : Math.PI + .2); } }
    else if (o.crest === 'crescent') { const sh = new THREE.Shape(); sh.absarc(0, 0, .14, Math.PI * 1.05, Math.PI * 1.95); sh.absarc(0, .05, .125, Math.PI * 1.9, Math.PI * 1.1, true); add(head, new THREE.ExtrudeGeometry(sh, { depth: .006, bevelEnabled: false }), gold, 0, .3, .15).rotation.x = -.3; }
    else if (o.crest === 'fan') { const f = add(head, new THREE.CircleGeometry(.12, 20, 0, Math.PI), gold, 0, .19, .14); f.rotation.x = -.2; } }
  if (o.helmet === 'jingasa') { add(head, new THREE.ConeGeometry(.26, .1, 24, 1, true), std({ color: 0x1c1a18, roughness: .4, side: THREE.DoubleSide }), 0, .12, 0); }
  if (o.helmet === 'eboshi') { add(head, new THREE.CylinderGeometry(.09, .11, .16, 16), std({ color: 0x141414 }), 0, .17, -.02).rotation.x = -.3; }
  // руки
  for (const s of [1, -1]) { const n = s > 0 ? 'L' : 'R'; const sh = joint('sh' + n, chest, s * .23, .44, 0);
    add(sh, new THREE.SphereGeometry(.085, 16, 12), armored ? solid : cloth, 0, -.02, 0);
    if (armored) add(sh, new THREE.CylinderGeometry(.11, .13, .2, 14, 1, true, s > 0 ? Math.PI / 2 - .8 : -Math.PI / 2 - .8, 1.6), plate, s * .0, -.1, 0);
    add(sh, new THREE.CylinderGeometry(.06, .055, .3, 12), armored ? solid : cloth, 0, -.15, 0);
    if (!armored) add(sh, new THREE.CylinderGeometry(.08, .12, .35, 12, 1, true), cloth, s * .02, -.2, 0).material.side = THREE.DoubleSide;
    const el = joint('el' + n, sh, 0, -.3, 0); add(el, new THREE.CylinderGeometry(.052, .045, .26, 12), armored ? solid : skinM, 0, -.13, 0);
    const hd = joint('hand' + n, el, 0, -.28, 0); add(hd, new THREE.SphereGeometry(.05, 14, 10), skinM, 0, -.02, 0, .9, 1.1, .7); }
  // ноги
  for (const s of [1, -1]) { const n = s > 0 ? 'L' : 'R'; const hp = joint('hip' + n, hips, s * .1, -.05, 0);
    add(hp, new THREE.CylinderGeometry(.08, .07, .42, 12), armored ? cloth2 : cloth2, 0, -.21, 0);
    const kn = joint('kn' + n, hp, 0, -.43, 0); add(kn, new THREE.CylinderGeometry(.065, .055, .4, 12), armored ? solid : std({ color: 0xf0ece2 }), 0, -.2, 0);
    const ft = joint('ft' + n, kn, 0, -.42, 0); add(ft, new RoundedBoxGeometry(.1, .07, .22, 2, .02), std({ color: 0xf2efe6 }), 0, .0, .05); add(ft, new RoundedBoxGeometry(.11, .02, .24, 2, .006), std({ map: T.straw() }), 0, -.04, .05); }
  // мечи у самураев
  if (armored || o.swords) { const sw = joint('sw', hips, .2, .02, .05); sw.rotation.set(-.3, .1, .05); const blk = new THREE.MeshPhysicalMaterial({ color: 0x0c0c0e, roughness: .2, clearcoat: 1 });
    add(sw, new THREE.CylinderGeometry(.018, .018, .75, 10), blk, 0, 0, -.3).rotation.x = Math.PI / 2; add(sw, new THREE.CylinderGeometry(.018, .02, .25, 10), std({ color: 0x222 }), 0, 0, .2).rotation.x = Math.PI / 2; }
  // сасимоно — флажок за спиной
  if (o.sashimono) { const S = SIDES[o.sashimono]; const fl = joint('sashi', chest, 0, .3, -.18); add(fl, new THREE.CylinderGeometry(.012, .012, 1.4, 6), std({ color: 0x1a1a1a }), 0, .55, 0);
    add(fl, new THREE.PlaneGeometry(.3, .7), std({ map: flagCache[o.sashimono] ||= flagTex(S.bg, S.fg, S.kind), side: THREE.DoubleSide }), .16, .85, 0); }
  // оружие в правой руке
  if (o.weapon === 'yari') { const y = add(J.handR, new THREE.CylinderGeometry(.015, .015, 3, 8), std({ color: 0x3a2a1a }), 0, -.05, 0); y.rotation.x = Math.PI / 2 - .3; add(y, new THREE.ConeGeometry(.03, .25, 8), std({ color: 0xcfd3d8, metalness: 1, roughness: .2 }), 0, 1.6, 0); }
  if (o.weapon === 'teppo') { const t = new THREE.Group(); J.handR.add(t); t.position.set(0, -.04, .05); add(t, new THREE.CylinderGeometry(.012, .014, 1.1, 8), std({ color: 0x2b2b2b, metalness: .8, roughness: .4 }), 0, .45, 0); add(t, new RoundedBoxGeometry(.05, .5, .07, 2, .01), std({ color: 0x5a3a22 }), 0, -.1, -.01); J.teppo = t; }
  if (o.weapon === 'gunbai') { const f = new THREE.Group(); J.handR.add(f); f.position.y = -.05; add(f, new THREE.CylinderGeometry(.01, .01, .25, 6), std({ color: 0x2a1a10 }), 0, -.12, 0); const fan = add(f, new THREE.CircleGeometry(.14, 24), std({ color: 0x151515, side: THREE.DoubleSide }), 0, -.36, 0); add(f, new THREE.CircleGeometry(.07, 24), std({ color: 0xc98f22, metalness: .8, roughness: .3, side: THREE.DoubleSide }), 0, -.36, .002); }
  g.userData.J = J; g.userData.pose = (P) => personPose(J, P); personPose(J, {}); return g;
}
export function personPose(J, P = {}) { const r = (o, v) => o && o.rotation.set(...(v || [0, 0, 0]));
  r(J.hips, P.hips); r(J.chest, P.chest); r(J.head, P.head); r(J.neck, P.neck);
  r(J.shL, P.armL || [0, 0, .12]); r(J.shR, P.armR || [0, 0, -.12]); r(J.elL, [-(P.elbowL ?? .2), 0, 0]); r(J.elR, [-(P.elbowR ?? .2), 0, 0]);
  r(J.hipL, P.legL); r(J.hipR, P.legR); r(J.knL, [P.kneeL || 0, 0, 0]); r(J.knR, [P.kneeR || 0, 0, 0]);
  if (J.hips) J.hips.position.y = .92 + (P.drop || 0); }

// ---------- армии: тысячи силуэтов инстансами
export function army(terrain, { side, cx, cz, w, d, rows, cols, face = 0, seed = 1, jitter = .25, flagsEvery = 4, scale = 1 }) {
  const S = SIDES[side]; const g = new THREE.Group(); const n = rows * cols; const r = rng(seed);
  const bodyG = new THREE.CylinderGeometry(.2, .22, 1.1, 8); bodyG.translate(0, .95, 0);
  const legG = new THREE.CylinderGeometry(.16, .18, .5, 8); legG.translate(0, .25, 0);
  const headG = new THREE.SphereGeometry(.13, 10, 8); headG.translate(0, 1.65, 0);
  const hatG = new THREE.ConeGeometry(.28, .12, 12); hatG.translate(0, 1.78, 0);
  const poleG = new THREE.CylinderGeometry(.012, .012, 1.4, 4); poleG.translate(0, 2.0, -.2);
  const flagG = new THREE.PlaneGeometry(.32, .7); flagG.translate(.16, 2.2, -.2);
  const spearG = new THREE.CylinderGeometry(.012, .012, 3.2, 4); spearG.translate(.28, 1.8, .1);
  const mats = { body: new THREE.MeshStandardMaterial({ color: S.armor, roughness: .5 }), leg: std({ color: 0x2a2a2e }), head: skinM, hat: std({ color: 0x1c1a18, roughness: .4 }), pole: std({ color: 0x1a1a1a }), flag: std({ map: flagCache[side] ||= flagTex(S.bg, S.fg, S.kind), side: THREE.DoubleSide }), spear: std({ color: 0x4a3a2a }) };
  const parts = [['body', bodyG], ['leg', legG], ['head', headG], ['hat', hatG], ['pole', poleG], ['flag', flagG], ['spear', spearG]];
  const ims = parts.map(([k, geo]) => { const im = new THREE.InstancedMesh(geo, mats[k], n); im.castShadow = k !== 'flag' && k !== 'pole' && k !== 'spear'; im.receiveShadow = true; g.add(im); return im; });
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1); const ca = Math.cos(face), sa = Math.sin(face); let i = 0;
  for (let a = 0; a < rows; a++) for (let b = 0; b < cols; b++) { const lx = (b / (cols - 1) - .5) * w + (r() - .5) * jitter * w / cols, lz = (a / Math.max(1, rows - 1) - .5) * d + (r() - .5) * jitter * d / rows;
    const x = cx + lx * ca + lz * sa, z = cz - lx * sa + lz * ca; p.set(x, terrain.userData.h(x, z), z); q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), face + (r() - .5) * .3); s.setScalar(scale * (.92 + r() * .16)); M.compose(p, q, s);
    ims.forEach((im, k) => { const pk = parts[k][0]; if ((pk === 'pole' || pk === 'flag') && (i % flagsEvery)) { im.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0)); } else if (pk === 'spear' && i % 3 !== 1) im.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0)); else im.setMatrixAt(i, M); }); i++; }
  return g; }

// ---------- склад риса (интерьер)
export function riceStore() { const g = new THREE.Group(); const W = 9, D = 7, H = 3.4;
  const wall = std({ map: T.vplanks('#6e4c30'), roughness: .9, side: THREE.BackSide }); wall.map.repeat.set(4, 1);
  const floor = std({ map: T.planks('#80603f'), roughness: .8 }); floor.map.repeat.set(4, 3);
  const room = mesh(new THREE.BoxGeometry(W, H, D), [wall, wall, std({ color: 0x3a2a1c, side: THREE.BackSide }), floor, wall, wall], false); room.material[3].side = THREE.BackSide; room.position.y = H / 2; room.receiveShadow = true; g.add(room);
  // балки
  const beam = std({ color: 0x3b2818, roughness: .8 }); for (let x = -W / 2 + 1; x < W / 2; x += 2) { const b = mesh(new THREE.BoxGeometry(.25, .3, D), beam); b.position.set(x, H - .2, 0); g.add(b); }
  // решётчатые окна на задней стене с солнцем
  for (const x of [-2.5, 0, 2.5]) { const fr = new THREE.Group(); fr.position.set(x, 2.2, -D / 2 + .02); g.add(fr);
    fr.add(mesh(new THREE.PlaneGeometry(1.2, .8), new THREE.MeshBasicMaterial({ color: 0xfff1cf })));
    for (let i = -2; i <= 2; i++) { const b = mesh(new THREE.BoxGeometry(.06, .8, .06), beam); b.position.set(i * .26, 0, .03); fr.add(b); } }
  // лучи
  const shaft = new THREE.MeshBasicMaterial({ color: 0xffe2a8, transparent: true, opacity: .13, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  for (const x of [-2.5, 0, 2.5]) { const sg = new THREE.CylinderGeometry(.6, 1.3, 4.2, 4, 1, true); const sm = mesh(sg, shaft, false); sm.position.set(x + .3, 1.3, -D / 2 + 1.6); sm.rotation.set(.85, Math.PI / 4, 0); sm.receiveShadow = false; g.add(sm); }
  // мешки тавара штабелями
  const straw = std({ map: T.straw(), roughness: .95 }); const rope = std({ color: 0x7a6038, roughness: 1 });
  const tawara = (x, y, z, ry) => { const t = new THREE.Group(); t.position.set(x, y, z); t.rotation.y = ry; const b = mesh(new THREE.CylinderGeometry(.3, .3, .8, 20), straw); b.rotation.z = Math.PI / 2; b.scale.set(1, 1, 1); t.add(b);
    for (const xx of [-.3, 0, .3]) { const rr = mesh(new THREE.TorusGeometry(.305, .02, 6, 24), rope); rr.rotation.y = Math.PI / 2; rr.position.x = xx; t.add(rr); }
    for (const s of [-1, 1]) { const cap = mesh(new THREE.CircleGeometry(.3, 20), std({ map: T.straw(), side: THREE.DoubleSide })); cap.rotation.y = s * Math.PI / 2; cap.position.x = s * .4; t.add(cap); } g.add(t); };
  for (let row = 0; row < 3; row++) for (let i = 0; i < 5 - row; i++) { tawara(-3.8 + .02 * row, .3 + row * .55, -2.6 + i * .62 + row * .31, Math.PI / 2); tawara(3.6, .3 + row * .55, -2.6 + i * .62 + row * .31, Math.PI / 2); }
  for (let i = 0; i < 4; i++) tawara(-1.8 + i * .85, .3, -3.0, 0);
  // бочки
  const brl = std({ map: T.vplanks('#8a6440'), roughness: .8 }); for (const [x, z] of [[2.4, -1.2], [2.9, -.4], [-2.6, 1.6]]) { const b = mesh(new THREE.CylinderGeometry(.4, .36, .9, 20), brl); b.position.set(x, .45, z); g.add(b);
    for (const y of [.15, .75]) { const rr = mesh(new THREE.TorusGeometry(.4, .018, 6, 24), std({ color: 0x222 })); rr.rotation.x = Math.PI / 2; rr.position.set(x, y, z); g.add(rr); } }
  // низкий стол чиновника и мера
  const desk = mesh(new THREE.BoxGeometry(1.4, .35, .7), std({ map: T.planks('#5a3d26') })); desk.position.set(0, .3, -.3); g.add(desk);
  const tat = mesh(new THREE.PlaneGeometry(1.8, .9), std({ map: T.tatami() })); tat.rotation.x = -Math.PI / 2; tat.position.set(0, .012, -1.05); g.add(tat);
  const masu = new THREE.Group(); masu.position.set(.25, .5, -.25); g.add(masu); g.userData.masu = masu;
  const mw = std({ color: 0xd8b98a, roughness: .7 }); for (const [x, z, sx, sz] of [[0, .09, .2, .02], [0, -.09, .2, .02], [.09, 0, .02, .2], [-.09, 0, .02, .2]]) { const p = mesh(new THREE.BoxGeometry(sx, .12, sz), mw); p.position.set(x, 0, z); masu.add(p); }
  const rice = mesh(new THREE.SphereGeometry(.09, 16, 8, 0, TAU, 0, Math.PI / 2), std({ color: 0xf7f3e8, roughness: .7 })); rice.scale.set(1, .45, 1); rice.position.y = .03; masu.add(rice); g.userData.rice = rice;
  // тёплый свет внутри
  const lt = new THREE.PointLight(0xffd9a0, 6, 12, 1.5); lt.position.set(0, 2.6, 1); g.add(lt);
  return g; }

// ---------- вспышки залпа и дым
export function volleyFX(points) { const g = new THREE.Group(); const fm = new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false });
  const sm = std({ color: 0xf2f2f0, roughness: 1, transparent: true, opacity: .75 }); const r = rng(41);
  for (const p of points) { const f = new THREE.Mesh(new THREE.SphereGeometry(.18, 12, 8), fm); f.scale.set(1, 1, 2.4); f.position.copy(p); g.add(f);
    const L = new THREE.PointLight(0xffa040, 3, 6, 2); L.position.copy(p); g.add(L);
    for (let k = 0; k < 6; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.25 + r() * .25, 12, 8), sm); s.position.copy(p).add(new THREE.Vector3((r() - .5) * .5, (r() - .2) * .4, .3 + k * .25)); g.add(s); } }
  return g; }
// туман: полупрозрачные плоскости-слои
export function fogLayers(cx, cz, R, n, y0 = .3, seed = 1, op = .35) { const g = new THREE.Group(); const r = rng(seed);
  const tex = ctex(256, 256, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }, [1, 1], false);
  const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: op, depthWrite: false, color: 0xeef2f4, fog: false });
  for (let i = 0; i < n; i++) { const s = 8 + r() * 14; const p = new THREE.Mesh(new THREE.PlaneGeometry(s * 2, s), m); p.position.set(cx + (r() - .5) * R * 2, y0 + r() * 2.5, cz + (r() - .5) * R * 2); p.userData.billboard = true; g.add(p); }
  return g; }
