// Рисованный актёр в 3D-мире: плоскость с холстом, всегда повёрнута к камере;
// поворот тела (turn) и вид сзади вычисляются из направления взгляда относительно камеры.
import * as THREE from 'three';
import { drawRig } from './rig2d.js';

const LW = 820, LH = 1140, HIPX = 410, HIPY = 690, RES = .9;
export function makeCut(C, height, o = {}) {
  const cv = document.createElement('canvas'); cv.width = Math.round(LW * RES); cv.height = Math.round(LH * RES);
  const g = cv.getContext('2d'); const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const units = C.torsoH + C.headR * 1.82 + C.legLen + 27; const s = height / units; // метров на единицу эскиза
  const geo = new THREE.PlaneGeometry(LW * s, LH * s);
  const mat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: .5, side: THREE.DoubleSide, toneMapped: false, transparent: !!o.opacity, opacity: o.opacity ?? 1 });
  if (o.opacity) { mat.alphaTest = .3; mat.depthWrite = true; }
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.renderOrder = o.order || 0;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: .5 });
  const root = new THREE.Group(); root.add(m);
  // мягкое пятно тени под ногами
  const blob = new THREE.Mesh(new THREE.CircleGeometry(.26, 24), new THREE.MeshBasicMaterial({ color: 0x3a2a50, transparent: true, opacity: .22, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.position.y = .006; blob.scale.set(1, .55, 1); root.add(blob);
  const hipY0 = (C.legLen + 27) * s;
  m.position.y = hipY0 + (HIPY - LH / 2) * s; // центр холста относительно бёдер
  const X = { root, mesh: m, C, s, blob, hipY0, pos: new THREE.Vector3(), yaw: 0, sitY: null,
    head() { return [this.pos.x, (this.sitY ?? 0) + hipY0 + (C.torsoH + C.headR * .82) * s, this.pos.z]; },
    update(P, cam) {
      root.position.copy(this.pos); if (this.sitY != null) root.position.y = this.sitY - hipY0 + (P.sitDrop || 0); blob.visible = this.sitY == null;
      // billboard
      const dx = cam.position.x - this.pos.x, dz = cam.position.z - this.pos.z; m.rotation.y = Math.atan2(dx, dz);
      const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw); const L = Math.hypot(dx, dz) || 1; const tcx = dx / L, tcz = dz / L;
      const rx = tcz, rz = -tcx; // правый вектор камеры в плоскости пола (смотрим на персонажа)
      P.turn = P.turn ?? Math.max(-1, Math.min(1, (fx * rx + fz * rz))); P.back = P.back ?? ((fx * tcx + fz * tcz) < -.3);
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(RES, 0, 0, RES, HIPX * RES, HIPY * RES);
      drawRig(g, C, P); tex.needsUpdate = true;
    } };
  return X;
}
