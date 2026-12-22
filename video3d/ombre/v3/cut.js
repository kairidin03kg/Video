// Рисованный актёр в 3D-мире: плоскость с холстом, всегда повёрнута к камере;
// поворот тела (turn) и вид сзади вычисляются из направления взгляда относительно камеры.
// pull — сдвиг плоскости к камере (с перспективной компенсацией), чтобы руки не «уходили» в стол;
// flat — 0..1: фигура ложится на пол (тень-«наклейка»).
import * as THREE from 'three';
import { drawRig } from './rig2d.js';

const LW = 820, LH = 1140, HIPX = 410, HIPY = 690, RES = .9;
export function makeCut(C, height, o = {}) {
  const cv = document.createElement('canvas'); cv.width = Math.round(LW * RES); cv.height = Math.round(LH * RES);
  const g = cv.getContext('2d'); const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const units = C.torsoH + C.headR * 1.82 + C.legLen + 27; const s = height / units;
  const geo = new THREE.PlaneGeometry(LW * s, LH * s);
  const mat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: .5, side: THREE.DoubleSide, toneMapped: false, transparent: !!o.opacity, opacity: o.opacity ?? 1 });
  if (o.opacity) mat.alphaTest = .3;
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.renderOrder = o.order || 0;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: .5 });
  const root = new THREE.Group(), yawG = new THREE.Group(), piv = new THREE.Group(); root.add(yawG); yawG.add(piv); piv.add(m);
  const blob = new THREE.Mesh(new THREE.CircleGeometry(.26, 24), new THREE.MeshBasicMaterial({ color: 0x3a2a50, transparent: true, opacity: .22, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.position.y = .006; blob.scale.set(1, .55, 1); root.add(blob);
  const hipY0 = (C.legLen + 27) * s;
  m.position.y = hipY0 + (HIPY - LH / 2) * s;
  const X = { root, mesh: m, mat, C, s, blob, hipY0, height, pos: new THREE.Vector3(), yaw: 0, sitY: null, pull: o.pull ?? 0, flat: 0, scale: 1, alpha: 1, visible: true, shadowCast: true, blobOn: true,
    head(y = .82) { return [this.pos.x, (this.sitY != null ? this.sitY - hipY0 : 0) + (hipY0 + (C.torsoH + C.headR * y) * s) * this.scale, this.pos.z]; },
    update(P, cam) {
      root.visible = this.visible; if (!this.visible) return;
      root.position.copy(this.pos); if (this.sitY != null) root.position.y = this.sitY - hipY0 * this.scale + (P.sitDrop || 0);
      blob.visible = this.sitY == null && this.flat < .05 && this.blobOn; blob.material.opacity = .22 * this.alpha;
      const dx = cam.position.x - this.pos.x, dz = cam.position.z - this.pos.z, L = Math.hypot(dx, dz) || 1;
      yawG.rotation.y = this.flatYaw ?? Math.atan2(dx, dz);
      const pl = Math.min(this.pull, L * .6), k = (L - pl) / L;
      piv.position.set(0, (1 - k) * (cam.position.y - root.position.y) + this.flat * .02, pl); piv.scale.setScalar(k * this.scale);
      piv.rotation.x = -this.flat * Math.PI / 2;
      m.castShadow = this.shadowCast; mat.opacity = (o.opacity ?? 1) * this.alpha; mat.transparent = mat.opacity < .999;
      const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw); const tcx = dx / L, tcz = dz / L; const rx = tcz, rz = -tcx;
      P.turn = P.turn ?? Math.max(-1, Math.min(1, (fx * rx + fz * rz))); P.back = P.back ?? ((fx * tcx + fz * tcz) < -.3);
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(RES, 0, 0, RES, HIPX * RES, HIPY * RES);
      (o.draw || drawRig)(g, C, P); tex.needsUpdate = true;
    } };
  return X;
}
