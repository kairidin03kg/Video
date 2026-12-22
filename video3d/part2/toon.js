// Мультяшная заливка «2 тона + чернильный контур» (приём конкурента).
import * as THREE from 'three';
function grad(steps) { const d = new Uint8Array(steps.length * 4); steps.forEach((v, i) => { d.set([v, v, v, 255], i * 4); }); const t = new THREE.DataTexture(d, steps.length, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; }
export const GRAD2 = grad([105, 255]);            // тень / свет
export const GRAD3 = grad([95, 200, 255, 255]);    // тень / полутон / свет
export function toon(color, o = {}) { return new THREE.MeshToonMaterial(Object.assign({ color, gradientMap: o.soft ? GRAD3 : GRAD2 }, o.extra || {})); }
const INK = new THREE.Color(0x1a1420);
const inkCache = new Map();
export function inkMat(th, col) {
  const key = th + '|' + (col ?? ''); if (inkCache.has(key)) return inkCache.get(key);
  const m = new THREE.MeshBasicMaterial({ color: col != null ? new THREE.Color(col) : INK, side: THREE.BackSide });
  m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${th.toFixed(4)};`); };
  m.customProgramCacheKey = () => 'ink' + th; inkCache.set(key, m); return m;
}
// добавить контур к мешу (обратные грани, раздутые по нормали)
export function ink(mesh, th = .006, col) {
  const s = mesh.scale, k = 1 / Math.max(.2, (s.x + s.y + s.z) / 3);
  const o = new THREE.Mesh(mesh.geometry, inkMat(+(th * k).toFixed(4), col)); o.userData.ink = true; o.castShadow = false; o.receiveShadow = false;
  mesh.add(o); return o;
}
export function inkAll(root, th, filter, col) { const list = []; root.traverse(o => { if (o.isMesh && !o.userData.ink && !o.userData.noInk && (!filter || filter(o))) list.push(o); }); list.forEach(m => ink(m, th, col)); }
// цветная лесенка: тень окрашена (облака — голубая тень, кожа — тёплая)
export function gradRGB(stops) { const d = new Uint8Array(stops.length * 4); stops.forEach((c, i) => d.set([c[0], c[1], c[2], 255], i * 4)); const t = new THREE.DataTexture(d, stops.length, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; }
export function toonRGB(color, stops) { return new THREE.MeshToonMaterial({ color, gradientMap: gradRGB(stops) }); }
