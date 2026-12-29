// Camera motion blur: a 180-degree shutter for the camera only. Every pixel is put back in the world from the depth buffer and
// projected with the previous camera. Below 8 px per frame nothing blurs, and nothing near the lens or in the centre blurs.
import * as THREE from "three";
import { Effect, EffectAttribute } from "postprocessing";

const FRAG = `
uniform mat4 uPrevVP;
uniform mat4 uInvVP;
uniform vec3 uCam;
uniform float uOn;
void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
  if (uOn < 0.01) { outputColor = inputColor; return; }   // uOn is the shutter's strength 0..1 (soft ramps)
  vec4 wp = uInvVP * vec4(uv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0); wp /= wp.w;
  vec4 pp = uPrevVP * wp; pp /= pp.w;
  vec2 mot = uv - (pp.xy * 0.5 + 0.5);
  float px = length(mot * resolution) * (1080.0 / min(resolution.x, resolution.y));
  float k = smoothstep(8.0, 14.0, px) * min(1.0, 80.0 / max(px, 1e-3)) * smoothstep(6.0, 14.0, length(wp.xyz - uCam));   // the shutter caps the smear at 60 px; near things stay sharp
  // the centre of the frame never smears: full smear only in the outer ring
  k *= smoothstep(0.16, 0.46, length(vec2((uv.x - 0.5) * 0.75, uv.y - 0.5)));
  vec2 v = mot * 0.5 * k * min(uOn, 1.0);
  if (k <= 0.0) { outputColor = inputColor; return; }
  vec4 acc = vec4(0.0); float wsum = 0.0;
  for (int i = 0; i < 12; i++) { vec2 su = uv + v * (float(i) / 11.0 - 0.5);
    vec4 sp = uInvVP * vec4(su * 2.0 - 1.0, readDepth(su) * 2.0 - 1.0, 1.0); sp /= sp.w;
    float w = smoothstep(5.0, 6.0, length(sp.xyz - uCam)); acc += texture2D(inputBuffer, su) * w; wsum += w; }
  outputColor = wsum > 0.5 ? acc / wsum : inputColor;
}`;

export class CamBlurEffect extends Effect {
  constructor() {
    super("CamBlurEffect", FRAG, { attributes: EffectAttribute.CONVOLUTION | EffectAttribute.DEPTH,
      uniforms: new Map<string, THREE.Uniform>([["uPrevVP", new THREE.Uniform(new THREE.Matrix4())], ["uInvVP", new THREE.Uniform(new THREE.Matrix4())], ["uCam", new THREE.Uniform(new THREE.Vector3())], ["uOn", new THREE.Uniform(1)]]) });
  }
  get prevVP() { return this.uniforms.get("uPrevVP")!.value as THREE.Matrix4; }
  get invVP() { return this.uniforms.get("uInvVP")!.value as THREE.Matrix4; }
  get camPos() { return this.uniforms.get("uCam")!.value as THREE.Vector3; }
  set on(v: boolean) { this.uniforms.get("uOn")!.value = v ? 1 : 0; }
  /** the shutter as a strength (0 = off) */
  set k(v: number) { this.uniforms.get("uOn")!.value = v; }
}
