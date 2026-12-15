// Oil storm short · STORM PIECES on top of the kit (the kit is not edited; its sea shader is patched here):
//  · patchSea: an oil SLICK on the water (capsule in world x/z): no ripples, no painted crests, no foam on the crests, a glassy look and a thin-film rainbow sheen;
//    plus a ripple-strength uniform for the macro shots.
//  · setStorm: the swell grows with the storm (the same waves the ship floats on).
//  · Rain: streaks around the camera, a pure function of the frame.
import * as THREE from "three";
import type { Sea, Wave } from "../../kit/sea";
import type { Slick } from "./layout";

export const STORM_WAVES = (): Wave[] => [
  { ang: 0.35, len: 23, amp: 0.2, phase: 0 }, { ang: -0.5, len: 13.5, amp: 0.12, phase: 1.7 }, { ang: 1.2, len: 8.2, amp: 0.07, phase: 4.1 }, { ang: -1.4, len: 5.1, amp: 0.04, phase: 2.4 },
];
const BASE = STORM_WAVES().map((w) => w.amp);
/** gain per wave at full storm: the long swell grows most (house-high crests), the short chop less */
const GAIN = [4.6, 4.2, 3.4, 2.6];

export function patchSea(sea: Sea) {
  const M = sea.mat, U = M.uniforms;
  U.uSlA = { value: new THREE.Vector4(0, 0, 0, 0) }; U.uSlR = { value: 0 }; U.uSlK = { value: 0 }; U.uSheen = { value: 0 }; U.uRip = { value: 1 };
  let f = M.fragmentShader;
  const rep = (a: string, b: string) => { if (!f.includes(a)) throw new Error(`patchSea: missing "${a.slice(0, 40)}"`); f = f.replace(a, b); };
  f = "uniform vec4 uSlA; uniform float uSlR, uSlK, uSheen, uRip;\n" + f;
  rep("vec2 p = vW.xz; vec2 pw = p - uDrift; float fade = 1.0 - smoothstep(120.0, 420.0, vDist);",
    "vec2 p = vW.xz; vec2 pw = p - uDrift; float fade = 1.0 - smoothstep(120.0, 420.0, vDist);\n  float slD = dSeg(p, uSlA.xy, uSlA.zw) - uSlR; float sl = uSlK * (1.0 - smoothstep(-1.2, 1.2, slD));");
  // no water inside the hull: a storm crest would otherwise show through the deck (ellipse inside the hull capsule uE[0])
  rep("  vec3 N = normalize(vec3(-g.x, 1.0, -g.y));", "  if (uNE > 0) { vec2 ha = uE[0].xy, hb = uE[0].zw, hc = 0.5 * (ha + hb), hd = normalize(hb - ha + 1e-5); vec2 q = p - hc; float hu = dot(q, hd) / (0.5 * length(hb - ha) + 0.4), hv = dot(q, vec2(-hd.y, hd.x)) / 2.1; if (hu * hu + hv * hv < 1.0) discard; }\n  vec3 N = normalize(vec3(-g.x, 1.0, -g.y));");
  rep("* (0.35 + 0.65 * rz) * L * 0.6; }", "* (0.35 + 0.65 * rz) * L * 0.6 * uRip * (1.0 - 0.96 * sl); }");
  rep("float tz = uStroke *", "float tz = (1.0 - 0.94 * sl) * uStroke *");
  rep("float foamCr = smoothstep(0.8, 1.0, cr)", "float foamCr = (1.0 - sl) * smoothstep(0.8, 1.0, cr)");
  rep("  // air: far things melt into the sky fog", `  // the oil film: glassy (more sky in it), with a thin-film rainbow that swirls and brightens at the spreading edge
  if (sl > 0.001) { float th = fbm(pw * 0.32 + vec2(uT * 0.02, 0.0)) * 2.4 + (1.0 - max(dot(N, V), 0.0)) * 1.6;
    vec3 rb = 0.5 + 0.5 * cos(6.2831853 * (th + vec3(0.0, 0.33, 0.67)));
    float edge = (1.0 - smoothstep(0.0, 2.2, abs(slD))) * uSlK;
    c = mix(c, sky * 1.08, sl * 0.22);
    c += (sl * 0.55 + edge * 0.8) * uSheen * 0.16 * (rb - 0.3) * (1.0 - smoothstep(60.0, 220.0, vDist)); }
  // air: far things melt into the sky fog`);
  M.fragmentShader = f; M.needsUpdate = true;
}

/** storm 0..1: the swell (shader and float) grows; ripple strength and the slick for this frame */
export function setStorm(sea: Sea, waves: Wave[], k: number, slick: Slick | null, ripple: number) {
  const U = sea.mat.uniforms, W = U.uWave.value as THREE.Vector4[];
  waves.forEach((w, i) => { w.amp = BASE[i] * (1 + (GAIN[i] - 1) * k); W[i].z = w.amp; });
  U.uRip.value = ripple * (1 + 0.8 * k);
  if (slick) { (U.uSlA.value as THREE.Vector4).set(slick.a[0], slick.a[1], slick.b[0], slick.b[1]); U.uSlR.value = slick.r; U.uSlK.value = slick.k; U.uSheen.value = slick.sheen; }
  else U.uSlK.value = 0;
}

// ---------------- RAIN: streaks in a box that follows the camera (pattern fixed in the world, so it does not slide with the lens) ----------------
const hs = (i: number, s: number) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
export class Rain {
  mesh: THREE.LineSegments; private N: number; private pos: Float32Array; private mat: THREE.LineBasicMaterial;
  constructor(parent: THREE.Object3D, N = 2600) {
    this.N = N; this.pos = new Float32Array(N * 6);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
    this.mat = new THREE.LineBasicMaterial({ color: "#dce8ff", transparent: true, opacity: 0.5, fog: false, depthWrite: false, toneMapped: false });
    this.mesh = new THREE.LineSegments(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 5; parent.add(this.mesh);
  }
  /** k = 0..1 rain strength; box = half size (m) around the camera */
  update(F: number, cam: THREE.Camera, k: number, box = 9) {
    this.mesh.visible = k > 0.01; if (!this.mesh.visible) return;
    const t = F / 30, v = 16, wind = new THREE.Vector3(0.28, -1, 0.42).normalize(), len = 0.55, H = 2 * box, c = cam.position;
    const wrap = (x: number, m: number) => ((x % m) + m) % m;
    for (let i = 0; i < this.N; i++) {
      const fall = v * t + hs(i, 3) * H;
      const x0 = hs(i, 1) * H, z0 = hs(i, 2) * H, y0 = H - wrap(fall, H);
      const x = c.x - box + wrap(x0 - c.x + wind.x * fall, H), z = c.z - box + wrap(z0 - c.z + wind.z * fall, H), y = c.y - box + wrap(y0 - c.y, H);
      const o = i * 6; this.pos[o] = x; this.pos[o + 1] = y; this.pos[o + 2] = z; this.pos[o + 3] = x - wind.x * len; this.pos[o + 4] = y - wind.y * len; this.pos[o + 5] = z - wind.z * len;
    }
    (this.mesh.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    this.mat.opacity = 0.55 * k;
  }
}

// ---------------- WIND: fast white streaks skimming the water (the mechanism shots) ----------------
export class Wind {
  mesh: THREE.InstancedMesh; private N: number; private m = new THREE.Matrix4(); private mat: THREE.MeshBasicMaterial;
  constructor(parent: THREE.Object3D, N = 90) {
    this.N = N; this.mat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.6, depthWrite: false, fog: false, toneMapped: false });
    this.mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), this.mat, N); this.mesh.frustumCulled = false; this.mesh.renderOrder = 6; parent.add(this.mesh);
  }
  /** streaks around (cx, cz) blowing along dir (world x/z), at height y0 above `ground(x, z)` */
  update(F: number, k: number, cx: number, cz: number, dir: [number, number], ground: (x: number, z: number) => number, eye?: THREE.Vector3) {
    this.mesh.visible = k > 0.01; if (!this.mesh.visible) return;
    const t = F / 30, v = 9, box = 7, d = new THREE.Vector2(...dir).normalize(), side = new THREE.Vector2(-d.y, d.x), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.atan2(d.y, d.x));
    for (let i = 0; i < this.N; i++) {
      const along = ((hs(i, 5) * 2 * box + v * (0.7 + 0.6 * hs(i, 6)) * t) % (2 * box)) - box, across = (hs(i, 7) - 0.5) * 2 * box;
      const x = cx + d.x * along + side.x * across, z = cz + d.y * along + side.y * across, y = ground(x, z) + 0.12 + 0.7 * hs(i, 8);
      const len = 0.8 + 1.4 * hs(i, 9);
      // fade in/out along the box, and never close to the lens: a streak 1-2 m from the camera crosses the frame in a few frames and reads as a flicker
      const near = eye ? THREE.MathUtils.smoothstep(Math.hypot(x - eye.x, y - eye.y, z - eye.z), 3.5, 6) : 1;
      const fade = Math.sin(Math.PI * ((along + box) / (2 * box))) ** 2 * near;
      this.m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(len * fade, 0.018 * Math.sqrt(fade), 0.018 * Math.sqrt(fade))); this.mesh.setMatrixAt(i, this.m);
    }
    this.mesh.instanceMatrix.needsUpdate = true; this.mat.opacity = 0.65 * k;
  }
}
