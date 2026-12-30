// Cuts the big merged meshes and the instanced plants into tiles, so that only what the camera or the sun sees is drawn. The picture stays the same, it is only faster.
import * as THREE from "three";
const cell = (x: number, z: number) => { const s = Math.hypot(x, z) < 60 ? 9 : 45; return s + ":" + Math.floor(x / s) + ":" + Math.floor(z / s); };
export function tile(scene: THREE.Scene) {
  const M = new THREE.Matrix4(), c = new THREE.Color(), v = new THREE.Vector3();
  for (const o of [...scene.children]) {
    const I = o as THREE.InstancedMesh, m = o as THREE.Mesh; if (!m.isMesh) continue; const g = m.geometry;
    if (I.isInstancedMesh) {
      if (I.count < 20 || Object.values(g.attributes).some((a) => (a as THREE.InstancedBufferAttribute).isInstancedBufferAttribute)) continue;
      const T = new Map<string, number[]>(); for (let i = 0; i < I.count; i++) { I.getMatrixAt(i, M); const k = cell(M.elements[12], M.elements[14]); (T.get(k) ?? T.set(k, []).get(k)!).push(i); }
      for (const L of T.values()) { const n = new THREE.InstancedMesh(g, I.material, L.length); L.forEach((i, j) => { I.getMatrixAt(i, M); n.setMatrixAt(j, M); if (I.instanceColor) { I.getColorAt(i, c); n.setColorAt(j, c); } }); n.castShadow = I.castShadow; n.receiveShadow = I.receiveShadow; n.renderOrder = I.renderOrder; n.customDepthMaterial = I.customDepthMaterial; n.onBeforeRender = I.onBeforeRender; n.computeBoundingSphere(); n.boundingSphere!.radius += 0.6; n.frustumCulled = true; scene.add(n); }
      scene.remove(I); continue;
    }
    const pos = g.attributes.position, N = g.index ? g.index.count : pos.count; if (N < 9000 || !m.frustumCulled || ["ground", "mountains"].includes(m.name) || Array.isArray(m.material) || m.material.transparent || m.matrixWorld.elements[12]) continue;
    const T = new Map<string, number[]>(), ix = (i: number) => (g.index ? g.index.getX(i) : i);
    for (let i = 0; i < N; i += 3) { const a = ix(i), b = ix(i + 1), d = ix(i + 2), k = cell((pos.getX(a) + pos.getX(b) + pos.getX(d)) / 3, (pos.getZ(a) + pos.getZ(b) + pos.getZ(d)) / 3) + (pos.getY(a) > 90 ? "u" : ""); (T.get(k) ?? T.set(k, []).get(k)!).push(a, b, d); }
    for (const L of T.values()) { const n = new THREE.BufferGeometry(), B = new THREE.Box3(); for (const k in g.attributes) n.setAttribute(k, g.attributes[k]); n.setIndex(new THREE.BufferAttribute(new Uint32Array(L), 1)); for (const i of L) B.expandByPoint(v.fromBufferAttribute(pos, i)); n.boundingBox = B; n.boundingSphere = B.getBoundingSphere(new THREE.Sphere()); n.boundingSphere.radius += 0.1; const q = new THREE.Mesh(n, m.material); q.name = m.name; q.castShadow = m.castShadow; q.receiveShadow = m.receiveShadow; q.renderOrder = m.renderOrder; q.customDepthMaterial = m.customDepthMaterial; q.position.copy(m.position); q.rotation.copy(m.rotation); q.scale.copy(m.scale); q.onBeforeRender = m.onBeforeRender; scene.add(q); }
    scene.remove(m);
  }
}
/** inside the kitchen (y = 100) the village is not drawn at all, outside of it the kitchen is not */
export function level(scene: THREE.Scene, up: boolean, keep: THREE.Object3D[]) { for (const o of scene.children) { const m = o as THREE.Mesh; if (!m.isMesh || keep.includes(o)) continue; const s = (m as unknown as THREE.InstancedMesh).boundingSphere ?? m.geometry.boundingSphere ?? (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere!); if (s.radius > 1000) continue; o.visible = s.center.y + m.position.y > 90 === up; } }
