// Ambient occlusion from depth (world only: puppets write alpha 0 and are left alone) and the final grade: light vignette, tiny grain.
import * as THREE from "three";
import { BlendFunction, Effect, EffectAttribute } from "postprocessing";
export class AOEffect extends Effect {
  constructor() { super("AOEffect", /* glsl */ `
uniform mat4 uP; uniform mat4 uIP; uniform float uR; uniform float uK;
vec3 vp(vec2 u) { float z = readDepth(u); vec4 p = uIP * vec4(u * 2.0 - 1.0, z * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
  outputColor = inputColor; if (depth > .99999 || inputColor.a < .02 || uK < .01) return;
  vec3 p = vp(uv); vec2 t = texelSize; vec3 r1 = vp(uv + vec2(t.x, 0)) - p, l1 = p - vp(uv - vec2(t.x, 0)), u1 = vp(uv + vec2(0, t.y)) - p, d1 = p - vp(uv - vec2(0, t.y));
  vec3 n = normalize(cross(abs(r1.z) < abs(l1.z) ? r1 : l1, abs(u1.z) < abs(d1.z) ? u1 : d1));
  float R = uR * clamp(-p.z / 14.0, .6, 5.0), rs = min(R * uP[1][1] / -p.z * .5, .16), ph = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715)))) * 6.283, ao = 0.0;
  for (int i = 0; i < 28; i++) { float k = (float(i) + .5) / 28.0, a = float(i) * 2.39996 + ph; vec2 s = uv + vec2(cos(a) * resolution.y / resolution.x, sin(a)) * sqrt(k) * rs; vec3 d = vp(s) - p; float L = length(d) + 1e-4; ao += max(dot(d / L, n) - .12, 0.0) * smoothstep(R * 1.6, R * .3, L); }
  ao *= smoothstep(260.0, 90.0, -p.z); ao = clamp(1.0 - ao / 28.0 * 2.6 * uK, 0.0, 1.0); outputColor.rgb = inputColor.rgb * mix(vec3(1.0), mix(vec3(.30, .24, .42), vec3(1.0), ao), inputColor.a);
}`, { attributes: EffectAttribute.DEPTH, blendFunction: BlendFunction.NORMAL, uniforms: new Map<string, THREE.Uniform>([["uP", new THREE.Uniform(new THREE.Matrix4())], ["uIP", new THREE.Uniform(new THREE.Matrix4())], ["uR", new THREE.Uniform(0.7)], ["uK", new THREE.Uniform(1)]]) }); }
  set(cam: THREE.PerspectiveCamera, k: number) { (this.uniforms.get("uP")!.value as THREE.Matrix4).copy(cam.projectionMatrix); (this.uniforms.get("uIP")!.value as THREE.Matrix4).copy(cam.projectionMatrixInverse); this.uniforms.get("uK")!.value = k; }
}
export class GradeEffect extends Effect {
  constructor() { super("GradeEffect", /* glsl */ `
uniform float uV; uniform float uSat; uniform float uE; uniform vec3 uW;
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 c = clamp(inputColor.rgb, 0.0, 1.0); float w = clamp(inputColor.a, 0.0, 1.0); float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(c, max(mix(vec3(l), c, uSat), 0.0) * uE * uW, w);   // the grade touches the world, never the drawn puppets
  vec2 q = (uv - .5) * vec2(1.0, .82); c *= 1.0 - uV * smoothstep(.36, .74, length(q)); outputColor = vec4(c, 1.0);
}`, { blendFunction: BlendFunction.NORMAL, uniforms: new Map<string, THREE.Uniform>([["uV", new THREE.Uniform(0.22)], ["uSat", new THREE.Uniform(1)], ["uE", new THREE.Uniform(1)], ["uW", new THREE.Uniform(new THREE.Vector3(1, 1, 1))]]) }); }
  set(v: number, sat: number, e = 1, wash: [number, number, number] = [1, 1, 1]) { (this.uniforms.get("uW")!.value as THREE.Vector3).set(...wash); this.uniforms.get("uE")!.value = e; this.uniforms.get("uV")!.value = v; this.uniforms.get("uSat")!.value = sat; }
}
