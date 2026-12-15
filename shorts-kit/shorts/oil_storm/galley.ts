// Oil storm short · GALLEY PROPS: the cast-iron stove with its pot, the soup ladle, the deckhand's bucket, oil drops and the barrel's stink.
// Flat painted materials (props.ts `mt`), metres, grip at the origin.
import * as THREE from "three";
import { paintedWood, paintedMetal } from "../../kit/painted_wood";
import { mt } from "./props";
import { STOVE, LADLE_LEN } from "./layout";

const msh = (geo: THREE.BufferGeometry, mat: THREE.Material, p: [number, number, number] = [0, 0, 0], r: [number, number, number] = [0, 0, 0]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); m.castShadow = true; m.receiveShadow = true; return m; };

/** STOVE standing on the deck (origin = centre of its base): iron box on four feet, a door with a glowing slot, a chimney pipe and a soup pot on top */
export const galleyStove = () => {
  const g = new THREE.Group(), iron = paintedMetal("#3b3f48", { rough: 0.5, metal: 0.4 }), edge = paintedMetal("#5d636e", { rough: 0.4, metal: 0.5 });
  const { w, d, h } = STOVE;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(msh(new THREE.CylinderGeometry(0.03, 0.04, 0.1, 8), iron, [sx * (w / 2 - 0.06), 0.05, sz * (d / 2 - 0.06)]));
  g.add(msh(new THREE.BoxGeometry(w, h - 0.1, d), iron, [0, 0.1 + (h - 0.1) / 2, 0]));
  g.add(msh(new THREE.BoxGeometry(w + 0.04, 0.035, d + 0.04), edge, [0, h, 0]));
  // the door faces +x (towards the bow) with a warm glowing slot
  g.add(msh(new THREE.BoxGeometry(0.02, 0.24, 0.3), edge, [w / 2 + 0.005, 0.34, 0]));
  const glow = new THREE.MeshStandardMaterial({ color: "#ffb347", emissive: new THREE.Color("#ff7a1a"), emissiveIntensity: 2.4 });
  g.add(msh(new THREE.BoxGeometry(0.022, 0.04, 0.22), glow, [w / 2 + 0.012, 0.3, 0]));
  // chimney pipe at the back corner
  g.add(msh(new THREE.CylinderGeometry(0.06, 0.06, 1.25, 14), iron, [-w / 2 + 0.12, h + 0.62, -d / 2 + 0.12]));
  g.add(msh(new THREE.CylinderGeometry(0.085, 0.07, 0.08, 14), edge, [-w / 2 + 0.12, h + 1.26, -d / 2 + 0.12]));
  // the soup pot, a little off centre
  const pot = paintedMetal("#646a74", { rough: 0.35, metal: 0.6 });
  g.add(msh(new THREE.CylinderGeometry(0.17, 0.15, 0.21, 22, 1, true), pot, [0.08, h + 0.12, 0.04]));
  g.add(msh(new THREE.CircleGeometry(0.16, 22), mt("#c98a3a", 0.3), [0.08, h + 0.19, 0.04], [-Math.PI / 2, 0, 0]));   // the soup
  g.add(msh(new THREE.TorusGeometry(0.17, 0.012, 6, 22), pot, [0.08, h + 0.225, 0.04], [Math.PI / 2, 0, 0]));
  return g;
};
/** top centre of the pot in the stove's frame */
export const POT_IN_STOVE: [number, number, number] = [0.08, STOVE.h + 0.2, 0.04];

/** SOUP LADLE: grip at the origin, handle along +y up to the bowl; the bowl opens towards local +z. Place it with `aim(ladle, dir, up)` */
export const ladle = () => {
  const g = new THREE.Group(), steel = paintedMetal("#b9c0c9", { rough: 0.25, metal: 0.8 }), wood = paintedWood({ base: "#8a5a32", metres: 0.3, box: false, width: 0.05, len: 0, nails: false });
  g.add(msh(new THREE.CylinderGeometry(0.018, 0.02, 0.18, 10), wood, [0, 0.03, 0]));
  g.add(msh(new THREE.CylinderGeometry(0.01, 0.012, LADLE_LEN - 0.12, 8), steel, [0, 0.12 + (LADLE_LEN - 0.2) / 2, 0]));
  // the bowl: a half sphere hanging under the end of the handle, open towards +z
  const bowl = msh(new THREE.SphereGeometry(0.075, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), steel, [0, LADLE_LEN, -0.03], [-Math.PI / 2, 0, 0]);
  (bowl.material as THREE.Material).side = THREE.DoubleSide; g.add(bowl);
  // a little oil in the bowl (shown while it is full)
  const oil = msh(new THREE.CircleGeometry(0.06, 16), new THREE.MeshStandardMaterial({ color: "#e0b53a", emissive: new THREE.Color("#6a4a08"), roughness: 0.2, metalness: 0.1 }), [0, LADLE_LEN, -0.012]);
  oil.name = "oil"; g.add(oil);
  return g;
};
/** points the object's +y along dir with its +z towards `up` (both in the parent's frame) */
export const aim = (o: THREE.Object3D, dir: THREE.Vector3, up: THREE.Vector3) => {
  const y = dir.clone().normalize(), z = up.clone().addScaledVector(y, -up.dot(y)).normalize(), x = y.clone().cross(z);
  o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
};

/** BUCKET: wooden staves, two iron hoops and a rope bail; origin = middle of the bail (where the hands hold it) */
export const bucket = () => {
  const g = new THREE.Group(), wood = paintedWood({ base: "#a2703c", metres: 0.5, box: false, vertical: true, width: 0.06, len: 0, nails: false }), iron = paintedMetal("#454b55", { rough: 0.4, metal: 0.4 });
  const body = msh(new THREE.CylinderGeometry(0.17, 0.13, 0.32, 18, 1, true), wood, [0, -0.36, 0]); (body.material as THREE.Material).side = THREE.DoubleSide; g.add(body);
  g.add(msh(new THREE.CircleGeometry(0.13, 18), wood, [0, -0.52, 0], [Math.PI / 2, 0, 0]));
  for (const y of [-0.24, -0.47]) g.add(msh(new THREE.TorusGeometry(y > -0.3 ? 0.168 : 0.14, 0.008, 6, 22), iron, [0, y, 0], [Math.PI / 2, 0, 0]));
  g.add(msh(new THREE.TorusGeometry(0.17, 0.01, 6, 20, Math.PI), mt("#c9a46a"), [0, -0.2, 0]));
  const water = msh(new THREE.CircleGeometry(0.155, 18), new THREE.MeshStandardMaterial({ color: "#3f8fa8", roughness: 0.1 }), [0, -0.25, 0], [-Math.PI / 2, 0, 0]); g.add(water);
  return g;
};

/** OIL DROPS: golden beads (instanced). set(points) places them (m, in the parent's frame) */
export class Drops {
  mesh: THREE.InstancedMesh; private m = new THREE.Matrix4();
  constructor(parent: THREE.Object3D, n = 80) {
    const mat = new THREE.MeshStandardMaterial({ color: "#f2c44a", emissive: new THREE.Color("#7a5208"), emissiveIntensity: 0.6, roughness: 0.15, metalness: 0.1 });
    this.mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), mat, n); this.mesh.frustumCulled = false; this.mesh.count = 0; parent.add(this.mesh);
  }
  set(pts: { p: THREE.Vector3; r: number; stretch: number; dir: THREE.Vector3 }[]) {
    const n = Math.min(pts.length, this.mesh.instanceMatrix.count); this.mesh.count = n;
    for (let i = 0; i < n; i++) { const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), pts[i].dir.clone().normalize());
      this.m.compose(pts[i].p, q, new THREE.Vector3(pts[i].r, pts[i].r * pts[i].stretch, pts[i].r)); this.mesh.setMatrixAt(i, this.m); }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

/** STINK: three wavy green ribbons rising from a point (the open barrel), rebuilt every frame */
export class Stink {
  g = new THREE.Group(); private mat = new THREE.MeshBasicMaterial({ color: "#8fd14f", transparent: true, opacity: 0.85, depthWrite: false, fog: false });
  constructor(parent: THREE.Object3D) { parent.add(this.g); }
  update(F: number, at: THREE.Vector3, k: number) {
    this.g.children.forEach((c) => (c as THREE.Mesh).geometry.dispose()); this.g.clear(); this.g.visible = k > 0.01; if (!this.g.visible) return;
    const t = F / 30;
    for (let j = 0; j < 3; j++) {
      const pts: THREE.Vector3[] = [], ph = j * 2.1, dx = (j - 1) * 0.12;
      for (let i = 0; i <= 16; i++) { const u = i / 16, y = 0.05 + u * 0.75 * k;
        pts.push(new THREE.Vector3(at.x + dx + 0.07 * Math.sin(u * 9 - t * 5 + ph), at.y + y, at.z + 0.05 * Math.cos(u * 7 - t * 4 + ph))); }
      const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.02, 6, false), this.mat); m.renderOrder = 4; this.g.add(m);
    }
    this.mat.opacity = 0.85 * k;
  }
}
