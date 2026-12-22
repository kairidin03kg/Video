// Мультяшное 3D как у конкурента: мягкий PBR-свет, скруглённые формы, фактуры дерева/ткани, без контуров.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const ctex = (w, h, fn, rep, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; return t; };
const mc = new Map();
export function std(col, o = {}) { const key = o.map || o.emissive != null || o.transparent ? null : col + '|' + (o.r ?? .62) + '|' + (o.m ?? 0); if (key && mc.has(key)) return mc.get(key);
  const m = new THREE.MeshStandardMaterial({ color: col, roughness: o.r ?? .62, metalness: o.m ?? 0, map: o.map || null, transparent: !!o.transparent, opacity: o.opacity ?? 1, envMapIntensity: o.env ?? 1 });
  if (o.emissive != null) { m.emissive = new THREE.Color(o.emissive); m.emissiveIntensity = o.ei ?? 1; } if (key) mc.set(key, m); return m; }
const asMat = m => (m && m.isMaterial) ? m : std(m);
function place(o, x, y, z, p) { o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (p) p.add(o); return o; }
export const grp = (x = 0, y = 0, z = 0, p) => { const g = new THREE.Group(); g.position.set(x, y, z); if (p) p.add(g); return g; };
export const rbox = (w, h, d, r, m, x, y, z, p) => place(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)), asMat(m)), x, y, z, p);
export const cyl = (r0, r1, h, m, x, y, z, p, s = 32) => place(new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, s), asMat(m)), x, y, z, p);
export const sph = (r, m, x, y, z, p, s = 28) => place(new THREE.Mesh(new THREE.SphereGeometry(r, s, Math.round(s * .7)), asMat(m)), x, y, z, p);
export const tor = (R, r, m, x, y, z, p, arc = Math.PI * 2) => place(new THREE.Mesh(new THREE.TorusGeometry(R, r, 14, 36, arc), asMat(m)), x, y, z, p);
export const cap = (r, l, m, x, y, z, p) => place(new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 8, 20), asMat(m)), x, y, z, p);
// токарная форма: профиль [[радиус, высота], ...]
export function lathe(pts, m, x, y, z, p, s = 48) { const v = pts.map(([r, h]) => new THREE.Vector2(r, h)); return place(new THREE.Mesh(new THREE.LatheGeometry(v, s), asMat(m)), x, y, z, p); }
export function tube(pts, r, m, p, closed = false) { const c = new THREE.CatmullRomCurve3(pts.map(a => new THREE.Vector3(...a)), closed); return place(new THREE.Mesh(new THREE.TubeGeometry(c, 48, r, 12, closed), asMat(m)), 0, 0, 0, p); }
export function plane(w, h, m, x, y, z, p, ry = 0, rx = 0) { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), asMat(m)); o.rotation.set(rx, ry, 0); o.receiveShadow = true; o.position.set(x, y, z); if (p) p.add(o); return o; }
// сгладить профиль: дуга скругления для токарных форм
export function smoothProfile(pts, n = 3) { let a = pts; for (let k = 0; k < n; k++) { const b = [a[0]]; for (let i = 0; i < a.length - 1; i++) { const [p, q] = [a[i], a[i + 1]]; b.push([p[0] * .75 + q[0] * .25, p[1] * .75 + q[1] * .25], [p[0] * .25 + q[0] * .75, p[1] * .25 + q[1] * .75]); } b.push(a[a.length - 1]); a = b; } return a; }

// ---------- фактуры
export function wood(base = '#c88a52', dark = '#a8693a', rep = [1, 1], w = 512) { return ctex(w, w, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { const y = Math.random() * H, a = .05 + Math.random() * .12; g.strokeStyle = dark; g.globalAlpha = a; g.lineWidth = 1 + Math.random() * 3; g.beginPath(); for (let x = 0; x <= W; x += 16) { const yy = y + Math.sin(x * .01 + i) * 6 + Math.sin(x * .043 + i * 2) * 2; x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }
  g.globalAlpha = .08; for (let i = 0; i < 6; i++) { g.fillStyle = dark; g.beginPath(); g.ellipse(Math.random() * W, Math.random() * H, 18, 6, 0, 0, 7); g.fill(); } g.globalAlpha = 1; }, rep); }
export function herringbone(c1 = '#c8884a', c2 = '#b87a40', rep = [3, 3]) { return ctex(512, 512, (g, W, H) => { g.fillStyle = c2; g.fillRect(0, 0, W, H); const L = 128, T = 32;
  for (let i = -6; i < 12; i++) for (let j = -6; j < 12; j++) for (const k of [0, 1]) { g.save(); g.translate(i * T * 2 + j * T * 2 + k * T, j * T * 2 - i * T * 2 + k * T); g.rotate(k ? Math.PI / 4 : -Math.PI / 4);
    const sh = ((i * 7 + j * 13 + k * 5) % 5) / 5; g.fillStyle = sh > .5 ? c1 : mixHex(c1, c2, sh); g.fillRect(0, 0, L * .7, T * .7); g.strokeStyle = 'rgba(80,40,10,.35)'; g.lineWidth = 2; g.strokeRect(0, 0, L * .7, T * .7);
    g.globalAlpha = .12; g.strokeStyle = '#6a3a10'; for (let q = 0; q < 3; q++) { g.beginPath(); g.moveTo(0, 4 + q * 7); g.lineTo(L * .7, 6 + q * 7); g.stroke(); } g.globalAlpha = 1; g.restore(); } }, rep); }
export function mixHex(a, b, t) { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
export function subway(rep = [6, 3]) { return ctex(256, 256, (g, W, H) => { g.fillStyle = '#d8d4cc'; g.fillRect(0, 0, W, H); for (let r = 0; r < 8; r++) for (let c = -1; c < 4; c++) { const x = c * 64 + (r % 2) * 32, y = r * 32; const gr = g.createLinearGradient(0, y, 0, y + 30); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#eeebe4'); g.fillStyle = gr; g.fillRect(x + 2, y + 2, 60, 28); } }, rep); }
export function gingham(a = '#f6f2e4', b = '#9cc8b0', rep = [6, 6]) { return ctex(128, 128, (g, W, H) => { g.fillStyle = a; g.fillRect(0, 0, W, H); g.fillStyle = b; g.globalAlpha = .5; for (let i = 0; i < 4; i++) { g.fillRect(i * 32, 0, 16, H); g.fillRect(0, i * 32, W, 16); } g.globalAlpha = 1; }, rep); }
export function plaster(base = '#f2d49a', rep = [2, 2]) { return ctex(512, 512, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H); for (let i = 0; i < 3000; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(120,80,30,.04)'; g.fillRect(Math.random() * W, Math.random() * H, 3, 3); } }, rep); }
// мягкое пятно (контактная тень / AO)
let blobT = null; export function blobTex() { if (blobT) return blobT; blobT = ctex(128, 128, (g, W, H) => { const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(40,24,10,.55)'); gr.addColorStop(1, 'rgba(40,24,10,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }, null, false); return blobT; }
export function contact(w, d, x, z, p, op = 1, y = .003) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: op })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 1; if (p) p.add(m); return m; }
let edgeT = null; export function edgeAO(w, h, x, y, z, p, ry = 0, rx = 0, op = .5) { if (!edgeT) edgeT = ctex(8, 128, (g, W, H) => { const gr = g.createLinearGradient(0, H, 0, 0); gr.addColorStop(0, 'rgba(60,34,14,.6)'); gr.addColorStop(1, 'rgba(60,34,14,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }, null, false);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: edgeT, transparent: true, depthWrite: false, opacity: op })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.renderOrder = 1; if (p) p.add(m); return m; }
