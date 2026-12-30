// Builder: collects simple geometry per material, tints it by vertex colour, projects UVs in metres and merges everything into a few meshes.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { TILE, type Tex } from "./tex";

const NOISE = /* glsl */ `
varying vec3 vWp; varying vec3 vWn;
float wh(vec3 p) { p = fract(p * 0.3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float wn(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(wh(i), wh(i + vec3(1,0,0)), f.x), mix(wh(i + vec3(0,1,0)), wh(i + vec3(1,1,0)), f.x), f.y), mix(mix(wh(i + vec3(0,0,1)), wh(i + vec3(1,0,1)), f.x), mix(wh(i + vec3(0,1,1)), wh(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
/** the painted look: brushy value changes over every surface and a soft darkening near the ground */
export const paint = (m: THREE.Material, extra = "", k = 1) => { m.onBeforeCompile = (s) => {
  s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp; varying vec3 vWn;").replace("#include <project_vertex>", `#include <project_vertex>
  { vec4 q = vec4(transformed, 1.0); vec3 nn = objectNormal;
  #ifdef USE_INSTANCING
    q = instanceMatrix * q; nn = mat3(instanceMatrix) * nn;
  #endif
    vWp = (modelMatrix * q).xyz; vWn = normalize(mat3(modelMatrix) * nn); }`);
  s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>" + NOISE).replace("#include <color_fragment>", `#include <color_fragment>
  { float a = wn(vWp * vec3(.55, .8, .55)), b = wn(vWp * vec3(2.3, 3.4, 2.3) + 7.0), c = wn(vWp * vec3(9.0, 5.0, 9.0) + 3.0);
    float v = (a - .5) * .17 + (b - .5) * .10 + (c - .5) * .055; diffuseColor.rgb *= 1.0 + v * ${k.toFixed(2)};
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.05, 1.0, .92), (a - .5) * .8);
    if (abs(vWn.y) < .6) diffuseColor.rgb *= mix(vec3(.74, .72, .84), vec3(1.0), smoothstep(-.05, .85, vWp.y)); ${extra} }`); };
  m.customProgramCacheKey = () => "paint" + extra + k; return m; };

type Rec = { pos: number[]; nor: number[]; uv: number[]; col: number[] };
export type At = { rx?: number; ry?: number; rz?: number; col?: string; uv?: "keep"; tile?: number; col2?: string; s?: [number, number, number] };
const C = new THREE.Color(), C2 = new THREE.Color(), V = new THREE.Vector3(), N3 = new THREE.Vector3();
export class Builder {
  rec = new Map<string, Rec>(); stack: THREE.Matrix4[] = [new THREE.Matrix4()];
  constructor(public tex: Tex) {}
  /** run f inside a moved / turned frame */
  frame(x: number, y: number, z: number, ry: number, f: () => void, s = 1) { const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(s, s, s)); this.stack.push(this.stack[this.stack.length - 1].clone().multiply(m)); f(); this.stack.pop(); }
  add(mat: string, g0: THREE.BufferGeometry, x: number, y: number, z: number, o: At = {}) {
    const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, T = o.tile ?? TILE[mat] ?? 1;
    const m = this.stack[this.stack.length - 1].clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0)), new THREE.Vector3(...(o.s ?? [1, 1, 1])))), nm = new THREE.Matrix3().getNormalMatrix(m);
    let r = this.rec.get(mat); if (!r) this.rec.set(mat, (r = { pos: [], nor: [], uv: [], col: [] })); C.set(o.col ?? "#ffffff"); C2.set(o.col2 ?? o.col ?? "#ffffff"); g.computeBoundingBox(); const bb = g.boundingBox!, hy = Math.max(1e-4, bb.max.y - bb.min.y);
    for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i); N3.fromBufferAttribute(n, i); const t = (V.y - bb.min.y) / hy;
      if (o.uv === "keep" && u) r.uv.push(u.getX(i), u.getY(i)); else { const ax = Math.abs(N3.x), ay = Math.abs(N3.y), az = Math.abs(N3.z), X = V.x + x, Y = V.y + y, Z = V.z + z; if (ay >= ax && ay >= az) r.uv.push(X / T, -Z / T); else if (ax > az) r.uv.push(Z / T, Y / T); else r.uv.push(X / T, Y / T); }
      V.applyMatrix4(m); N3.applyMatrix3(nm).normalize(); r.pos.push(V.x, V.y, V.z); r.nor.push(N3.x, N3.y, N3.z); r.col.push(C2.r + (C.r - C2.r) * t, C2.g + (C.g - C2.g) * t, C2.b + (C.b - C2.b) * t); }
  }
  box(mat: string, w: number, h: number, d: number, x: number, y: number, z: number, o: At = {}) { this.add(mat, new THREE.BoxGeometry(w, h, d), x, y + h / 2, z, o); }
  rbox(mat: string, w: number, h: number, d: number, r: number, x: number, y: number, z: number, o: At = {}) { this.add(mat, new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w * 0.49, h * 0.49, d * 0.49)), x, y + h / 2, z, o); }
  cyl(mat: string, r0: number, r1: number, h: number, x: number, y: number, z: number, o: At & { seg?: number } = {}) { this.add(mat, new THREE.CylinderGeometry(r0, r1, h, o.seg ?? 18), x, y + h / 2, z, o); }
  ball(mat: string, r: number, x: number, y: number, z: number, o: At = {}) { this.add(mat, new THREE.SphereGeometry(r, 24, 16), x, y, z, o); }
  tor(mat: string, r: number, t: number, x: number, y: number, z: number, o: At & { arc?: number } = {}) { this.add(mat, new THREE.TorusGeometry(r, t, 10, 36, o.arc ?? Math.PI * 2), x, y, z, o); }
  quad(mat: string, w: number, h: number, x: number, y: number, z: number, o: At = {}) { this.add(mat, new THREE.PlaneGeometry(w, h), x, y, z, { uv: "keep", ...o }); }
  /** bar between two points */
  bar(mat: string, a: number[], b: number[], r: number, o: At = {}) { const A = new THREE.Vector3(...(a as [number, number, number])), B = new THREE.Vector3(...(b as [number, number, number])), d = B.clone().sub(A), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), e = new THREE.Euler().setFromQuaternion(q), m = A.add(B).multiplyScalar(0.5); this.add(mat, new THREE.CylinderGeometry(r, r, d.length(), 10), m.x, m.y, m.z, { ...o, rx: e.x, ry: e.y, rz: e.z }); }
  /** gabled roof: ridge along x; w,d = footprint with overhang, h = rise */
  gable(mat: string, w: number, d: number, h: number, x: number, y: number, z: number, o: At & { wall?: string; wallCol?: string; over?: number; t?: number } = {}) {
    const L = Math.hypot(d / 2, h), a = Math.atan2(h, d / 2), t = o.t ?? 0.14; for (const s of [1, -1]) { const g = new THREE.BoxGeometry(w, t, L); this.frame(x, y, z, o.ry ?? 0, () => this.slope(mat, g, 0, h / 2, (s * d) / 4, s * a, s, L, o.col)); }
    this.frame(x, y, z, o.ry ?? 0, () => { this.add(mat, new THREE.CylinderGeometry(0.13, 0.13, w + 0.06, 10), 0, h + 0.05, 0, { rz: Math.PI / 2, col: o.col });
      if (o.wall) { const ov = o.over ?? 0.35, W = w / 2 - ov, D = d / 2 - ov, H = h * (D / (d / 2)); for (const s of [1, -1]) { const g = new THREE.BufferGeometry(); const v = s > 0 ? [W, 0, D, W, 0, -D, W, H, 0] : [-W, 0, -D, -W, 0, D, -W, H, 0]; g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); this.add(o.wall, g, 0, 0, 0, { col: o.wallCol }); } } }); }
  /** roof plane whose tile rows run along the eave: u along the ridge, v up the slope */
  slope(mat: string, g0: THREE.BoxGeometry, x: number, y: number, z: number, rx: number, s: number, L: number, col?: string) { const g = g0.toNonIndexed(), p = g.attributes.position, uv: number[] = [], T = TILE[mat] ?? 1; for (let i = 0; i < p.count; i++) uv.push((p.getX(i) + x) / T, (-s * p.getZ(i) + L) / T); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); this.add(mat, g, x, y, z, { rx, uv: "keep", col }); }
  /** hip roof */
  hip(mat: string, w: number, d: number, h: number, x: number, y: number, z: number, o: At = {}) { const W = w / 2, D = d / 2, r = Math.max(0, W - D), T = TILE[mat] ?? 1, S = Math.hypot(D, h) / T; const face = (v: number[], uv: number[]) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); this.add(mat, g, x, y, z, { ...o, uv: "keep" }); };
    for (const s of [1, -1]) { face([-W * s, 0, D * s, W * s, 0, D * s, r * s, h, 0, -W * s, 0, D * s, r * s, h, 0, -r * s, h, 0], [-W / T, 0, W / T, 0, r / T, S, -W / T, 0, r / T, S, -r / T, S]); face([W * s, 0, D * s, W * s, 0, -D * s, r * s, h, 0], [-D / T, 0, D / T, 0, 0, S]); }
    for (const s of [1, -1]) for (const q of [1, -1]) this.bar(mat, [x + W * s, y + 0.02, z + D * q], [x + r * s, y + h + 0.02, z], 0.12, { col: o.col }); if (r > 0) this.bar(mat, [x - r, y + h + 0.03, z], [x + r, y + h + 0.03, z], 0.14, { col: o.col }); }
  mats(): Record<string, THREE.Material> { const t = this.tex, M = (map: THREE.Texture | null, o: THREE.MeshLambertMaterialParameters = {}, k = 1) => paint(new THREE.MeshLambertMaterial({ map, vertexColors: true, ...o }), "", k); const r: Record<string, THREE.Material> = {};
    for (const k of ["stone", "brick", "roof", "planks", "plaster", "siding", "asphalt", "slabs", "checker"]) r[k] = M(t[k]); r.metal = M(null, {}, 1.2); r.glow = new THREE.MeshBasicMaterial({ vertexColors: true });
    for (const k of Object.keys(t)) if (!r[k] && !["leaves", "grass", "fl0", "fl1", "fl2", "fl3"].includes(k)) r[k] = M(t[k], { side: THREE.DoubleSide }, 0.4); return r; }
  finish(root: THREE.Object3D, noShadow: string[] = []) { const M = this.mats(); for (const [k, r] of this.rec) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(r.pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(r.nor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(r.uv, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(r.col, 3)); const m = new THREE.Mesh(g, M[k]); if (!M[k]) throw new Error("no material " + k); m.name = k; m.castShadow = !noShadow.includes(k); m.receiveShadow = true; root.add(m); } this.rec.clear(); }
}
