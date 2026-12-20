// "PROOF" — a 30 s pirate short on the rum deck. Every shot is a pure function of the frame:
// camera + both actors + props + effects. Shot boundaries are anchored to the narration words (audio/words.json).
import * as THREE from "three";
import { makeWorld, type World } from "./direction";
import { clamp, hash, hit, idle, lerp, minJerk, span, wobble } from "./anim";
import type { Face } from "./puppet";

export const FPS = 30;
export const FILM_FRAMES = 900;
const s2f = (s: number) => Math.round(s * FPS);

// ---------------------------------------------------------------- shot list (seconds -> frames)
export const CUTS = [0, 1.8, 3.8, 6.5, 8.2, 10, 11.2, 15.2, 17.2, 19.0, 22, 26, 30].map(s2f);
export const BOOM = s2f(19.0);
export function shotOf(f: number) {
  for (let i = CUTS.length - 2; i >= 0; i--) if (f >= CUTS[i]) return { i, t0: CUTS[i], t1: CUTS[i + 1], l: f - CUTS[i], n: CUTS[i + 1] - CUTS[i] };
  return { i: 0, t0: 0, t1: CUTS[1], l: f, n: CUTS[1] };
}

// ---------------------------------------------------------------- textures for effects
function radial(stops: [number, string][], size = 128) {
  if (typeof document === "undefined") return new THREE.Texture();
  const c = document.createElement("canvas"); c.width = c.height = size;
  const g = c.getContext("2d")!; const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [o, col] of stops) gr.addColorStop(o, col);
  g.fillStyle = gr; g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function puffTex() {
  if (typeof document === "undefined") return new THREE.Texture();
  const S = 256, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d")!;
  // cartoon cloud: several overlapping soft-edged circles, painted 3 tones
  const blobs = [[0.5, 0.55, 0.3], [0.33, 0.5, 0.2], [0.67, 0.5, 0.21], [0.45, 0.36, 0.2], [0.6, 0.38, 0.17], [0.5, 0.66, 0.2]];
  for (const [tone, dy] of [["#9b93a3", 0.03], ["#d9d3dc", 0], ["#f4f0f4", -0.035]] as [string, number][]) {
    g.fillStyle = tone;
    for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x * S, (y + dy) * S, r * S * (tone === "#f4f0f4" ? 0.6 : 1), 0, 7); g.fill(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function fireTex() {
  if (typeof document === "undefined") return new THREE.Texture();
  const S = 256, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d")!;
  const blobs = [[0.5, 0.52, 0.32], [0.3, 0.5, 0.2], [0.7, 0.5, 0.2], [0.42, 0.33, 0.2], [0.6, 0.35, 0.19], [0.5, 0.7, 0.2]];
  for (const [tone, k] of [["#d9461c", 1], ["#ff8a1f", 0.78], ["#ffd23a", 0.5], ["#fff6cf", 0.25]] as [string, number][]) {
    g.fillStyle = tone; for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x * S, y * S, r * S * k, 0, 7); g.fill(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------------------------------------------------------------- props
const wood = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 });
function barrel(h: number, r: number) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r * 0.92, h, 24, 4), wood("#8a5530"));
  // bulge the staves
  const p = body.geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / h; const k = 1 + 0.12 * (1 - 4 * y * y); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
  body.geometry.computeVertexNormals(); body.position.y = h / 2;
  const top = new THREE.Mesh(new THREE.CircleGeometry(r * 0.9, 24), wood("#a8703f")); top.rotation.x = -Math.PI / 2; top.position.y = h + 0.002;
  g.add(body, top);
  for (const y of [0.12, 0.88]) { const hoop = new THREE.Mesh(new THREE.TorusGeometry(r * 0.97, 0.012, 6, 32), new THREE.MeshStandardMaterial({ color: "#2f2a33", metalness: 0.5, roughness: 0.4 })); hoop.rotation.x = Math.PI / 2; hoop.position.y = y * h; g.add(hoop); }
  const ink = new THREE.Mesh(body.geometry, new THREE.MeshBasicMaterial({ color: "#2b1b24", side: THREE.BackSide })); ink.scale.setScalar(1.04); body.add(ink);
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}
function bottle(label: string) {
  const g = new THREE.Group();
  const glass = new THREE.MeshStandardMaterial({ color: "#3d6b2e", roughness: 0.15, metalness: 0.1, emissive: "#1c3014", emissiveIntensity: 0.4 });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.2, 16), glass);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.04, 0.1, 12), glass); neck.position.y = 0.15;
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.0605, 0.0605, 0.08, 16), new THREE.MeshStandardMaterial({ color: label, emissive: label, emissiveIntensity: 0.25 }));
  const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.018, 0.035, 8), wood("#c69a63")); cork.position.y = 0.21;
  g.add(b, neck, lab, cork);
  for (const m of [b, neck]) { const ink = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ color: "#2b1b24", side: THREE.BackSide })); ink.scale.setScalar(1.12); m.add(ink); }
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.castShadow = true; });
  return g; // origin = bottle centre; neck up (+y)
}
function bucket() {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.22, 18, 1, true), wood("#9a6a3c")); b.material.side = THREE.DoubleSide;
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.13, 18), new THREE.MeshStandardMaterial({ color: "#4aa3c7", emissive: "#1f5a73", emissiveIntensity: 0.5, roughness: 0.1 })); water.rotation.x = -Math.PI / 2; water.position.y = 0.06;
  g.add(b, water); g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.castShadow = true; });
  return g;
}
function match() {
  const g = new THREE.Group();
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 6), wood("#e9cf9a")); stick.position.y = -0.08;
  const headM = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), new THREE.MeshStandardMaterial({ color: "#b3262a" })); headM.position.y = -0.16;
  g.add(stick, headM); return g;
}
function makeSword() {
  const g = new THREE.Group();
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.8, 0.012), new THREE.MeshStandardMaterial({ color: "#dfe6ee", metalness: 0.85, roughness: 0.22 })); blade.position.y = -0.55;
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.03), new THREE.MeshStandardMaterial({ color: "#c9a23a", metalness: 0.7, roughness: 0.3 })); guard.position.y = -0.13;
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 8), wood("#5a3520"));
  g.add(blade, guard, grip); g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.castShadow = true; });
  return g;
}

// ---------------------------------------------------------------- the world
const TEST = new THREE.Vector3(0.42, 0, 1.55); // where the test barrel stands (between the actors, in front)
const CH = new THREE.Vector3(0.4, 0, 0.25); // open deck for the chase
const KEG = new THREE.Vector3(1.75, 0, 0.15);  // the seller's rum barrel at the back right

export function makeFilmWorld() {
  const W = makeWorld();
  const sc = W.set.scene;
  W.sword.visible = false; // the seller has no katana in this story
  const test = barrel(0.72, 0.24); test.position.copy(TEST); sc.add(test);
  const keg = barrel(0.95, 0.34); keg.position.copy(KEG); sc.add(keg);
  const powder = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.07, 18), new THREE.MeshStandardMaterial({ color: "#2a2628", roughness: 1 }));
  powder.position.y = 0.72 + 0.035; test.add(powder);
  const wet = new THREE.Mesh(new THREE.CircleGeometry(0.13, 18), new THREE.MeshStandardMaterial({ color: "#5a3a1e", roughness: 0.2 })); wet.rotation.x = -Math.PI / 2; wet.position.y = 0.725; test.add(wet);
  const fakeBottle = bottle("#e8e0cf"), realBottle = bottle("#f2b31d");
  const cMatch = match();
  W.captain.hand[1].add(fakeBottle, realBottle, cMatch);
  const cSword = makeSword(); W.captain.hand[1].add(cSword);
  const pail = bucket(); W.swordsman.hand[1].add(pail);
  // pour stream: a thin amber cylinder from the bottle mouth to the powder (positioned in world space each frame)
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 1, 8), new THREE.MeshStandardMaterial({ color: "#c77a1e", emissive: "#8a4a10", emissiveIntensity: 0.6, transparent: true, opacity: 0.9 }));
  sc.add(stream);
  // effects: sprites
  const glow = radial([[0, "rgba(255,240,200,1)"], [0.3, "rgba(255,170,60,0.8)"], [1, "rgba(255,120,20,0)"]]);
  const flameSpr = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  sc.add(flameSpr);
  const fireT = fireTex(), puffT = puffTex();
  const fire: THREE.Sprite[] = [], smoke: THREE.Sprite[] = [], sparks: THREE.Sprite[] = [];
  for (let i = 0; i < 26; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireT, transparent: true, depthWrite: false })); s.material.rotation = hash(i) * 6.28; fire.push(s); sc.add(s); }
  for (let i = 0; i < 22; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, transparent: true, depthWrite: false })); s.material.rotation = hash(i + 40) * 6.28; smoke.push(s); sc.add(s); }
  for (let i = 0; i < 40; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sparks.push(s); sc.add(s); }
  const boomLight = new THREE.PointLight("#ffa040", 0, 12, 1.6); sc.add(boomLight);
  const flameLight = new THREE.PointLight("#ffb050", 0, 4, 2); sc.add(flameLight);
  return { W, test, keg, powder, wet, fakeBottle, realBottle, cMatch, cSword, pail, stream, flameSpr, fire, smoke, sparks, boomLight, flameLight };
}
export type Film = ReturnType<typeof makeFilmWorld>;

// ---------------------------------------------------------------- camera
type Cam = { p: [number, number, number]; l: [number, number, number]; fov?: number };
const V = (a: [number, number, number]) => new THREE.Vector3(...a);
/** A move from A to B over the shot: starts already fast (the cut lands mid-move) and eases out — one bell. */
function move(cam: THREE.PerspectiveCamera, A: Cam, B: Cam, t: number, ease = 0.35) {
  const k = minJerk(lerp(ease, 1, clamp(t)));          // enter at speed
  const k0 = minJerk(ease), u = (k - k0) / (1 - k0);
  cam.position.copy(V(A.p).lerp(V(B.p), u));
  cam.lookAt(V(A.l).lerp(V(B.l), u));
  cam.fov = lerp(A.fov ?? 44, B.fov ?? 44, u);
}

// ---------------------------------------------------------------- helpers
function setSoot(W: World, k: number) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const head = (W.captain as any).head as THREE.Mesh; const m = head.material as THREE.MeshLambertMaterial;
  const c = new THREE.Color("#ffffff").lerp(new THREE.Color("#4a4048"), k);
  m.color.copy(c); m.emissive.copy(c);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const body = (W.captain as any).body as THREE.Mesh; const bm = body.material as THREE.MeshLambertMaterial;
  bm.color.set("#f4d2c2").lerp(new THREE.Color("#3a3036"), k * 0.8); bm.emissive.copy(bm.color);
}
const run = (f: number, speed = 1) => Math.abs(Math.sin(f * 0.9 * speed)); // hop cycle (~3.5 steps/s at 1)

/** Where the captain's right hand is, in world space, for the current pose. */
function handPos(W: World, i = 1) { W.captain.group.updateMatrixWorld(true); return W.captain.hand[i].getWorldPosition(new THREE.Vector3()); }

// ---------------------------------------------------------------- the direction
export function cameraFilm(f: number, cam: THREE.PerspectiveCamera) {
  const S = shotOf(f), t = S.l / S.n;
  switch (S.i) {
    case 0: move(cam, { p: [0.2, 1.5, 3.4], l: [0.1, 1.15, 0.9], fov: 48 }, { p: [0.05, 1.25, 2.3], l: [0.05, 1.12, 0.9], fov: 40 }, t, 0.25); break; // hook: fast push into the captain
    case 1: move(cam, { p: [-1.3, 1.05, 3.3], l: [0.5, 1.0, 1.1], fov: 50 }, { p: [1.6, 1.0, 3.4], l: [0.5, 1.0, 1.1], fov: 46 }, t, 0.3); break; // low fast orbit, both + barrel
    case 2: move(cam, { p: [2.9, 1.5, 3.4], l: [1.35, 0.95, 0.5], fov: 46 }, { p: [2.4, 1.3, 2.8], l: [1.4, 0.9, 0.45], fov: 42 }, t, 0.3); break; // sneaky seller at the keg
    case 3: move(cam, { p: [TEST.x + 0.25, 1.2, TEST.z + 1.3], l: [TEST.x, 0.8, TEST.z], fov: 42 }, { p: [TEST.x + 0.1, 1.0, TEST.z + 0.85], l: [TEST.x, 0.76, TEST.z], fov: 38 }, t, 0.3); break; // macro pour
    case 4: move(cam, { p: [TEST.x - 0.2, 1.0, TEST.z + 1.2], l: [TEST.x, 0.8, TEST.z], fov: 42 }, { p: [TEST.x - 0.35, 1.25, TEST.z + 1.75], l: [TEST.x - 0.1, 0.95, TEST.z - 0.3], fov: 44 }, t, 0.3); break; // match + fizzle, pull back to the faces
    case 5: move(cam, { p: [-0.6, 1.3, 2.9], l: [-0.1, 1.15, 0.9], fov: 44 }, { p: [-0.25, 1.22, 2.1], l: [-0.05, 1.15, 0.9], fov: 38 }, t, 0.35); break; // fake rum: push on angry captain
    case 6: { // CHASE: camera orbits the barrel fast while they run circles around it
      const a = lerp(-0.45, 0.3, minJerk(lerp(0.15, 1, t))), R = 2.7;
      cam.position.set(CH.x + R * Math.sin(a), 2.5 + 0.15 * Math.sin(t * 3), CH.z + R * Math.cos(a));
      cam.lookAt(CH.x, 0.45, CH.z); cam.fov = 58; break;
    }
    case 7: move(cam, { p: [-1.0, 1.3, 3.4], l: [0.5, 1.0, 1.2], fov: 48 }, { p: [-0.6, 1.2, 2.9], l: [0.5, 1.0, 1.2], fov: 44 }, t, 0.3); break; // nervous seller hands the real stuff
    case 8: move(cam, { p: [-0.7, 1.4, 3.5], l: [0.3, 1.05, 1.1], fov: 46 }, { p: [-0.45, 1.25, 2.9], l: [0.3, 1.0, 1.1], fov: 40 }, t, 0.1); break; // slow suspense push
    case 9: { // BOOM: wide, the camera is kicked back
      const kick = hit(f, BOOM - 1, { antic: 1, act: 2, settle: 14, dip: 0, over: 0.4 });
      move(cam, { p: [0.4, 1.4, 3.6], l: [0.4, 1.0, 1.2], fov: 52 }, { p: [0.4, 1.9, 5.0], l: [0.4, 1.1, 1.2], fov: 54 }, t, 0.2);
      cam.position.z += 0.5 * kick; cam.position.y += 0.03 * wobble(f, BOOM, 1.7, 6);
      break;
    }
    case 10: move(cam, { p: [-0.5, 1.35, 2.9], l: [-0.05, 1.15, 0.9], fov: 44 }, { p: [-0.15, 1.2, 2.0], l: [-0.02, 1.15, 0.9], fov: 36 }, t, 0.3); break; // soot face "that's proof"
    default: move(cam, { p: [0.4, 1.4, 3.0], l: [0.3, 1.0, 1.2], fov: 46 }, { p: [1.2, 4.2, 6.4], l: [0.3, 0.6, 0.8], fov: 50 }, t, 0.25); // crane up and away
  }
  // 1-frame zoom accent on each landing beat
  if ([s2f(2.68), s2f(8.3), s2f(11.86), BOOM, s2f(22.72)].includes(f)) cam.fov *= 0.97;
  cam.updateProjectionMatrix();
}

export function directFilm(f: number, F: Film, cam: THREE.PerspectiveCamera) {
  const { W } = F; const C = W.captain, Sw = W.swordsman;
  const S = shotOf(f), l = S.l;
  W.set.setLampX(-1.5);
  // defaults each frame
  F.fakeBottle.visible = F.realBottle.visible = F.cMatch.visible = F.cSword.visible = F.pail.visible = false;
  F.stream.visible = false; F.flameSpr.visible = false; F.flameLight.intensity = 0; F.boomLight.intensity = 0;
  for (const s of [...F.fire, ...F.smoke, ...F.sparks]) s.visible = false;
  F.wet.visible = f >= s2f(7.0);
  F.powder.visible = f < BOOM;
  setSoot(W, f >= BOOM ? 1 : 0);
  C.group.position.set(-0.05, 0, 1.0); Sw.group.position.set(1.05, 0, 1.3);
  C.group.position.y = 0; Sw.group.position.y = 0;
  F.test.rotation.set(0, 0, 0); F.test.position.copy(TEST);
  let cFace: Face = "calm", sFace: Face = "calm";
  let cPose: Parameters<typeof C.update>[1] = { headTilt: 0.04 * idle(f, 2) }, sPose: Parameters<typeof C.update>[1] = { headTilt: 0.04 * idle(f, 5) };

  // the captain's right hand over the barrel: arm straight out to the barrel side
  const pourArm = (lift: number): [number, number] => [1.25 + lift, 0.25];

  switch (S.i) {
    case 0: { // HOOK: captain sniffs the bottle, swordsman leans in suspicious
      F.fakeBottle.visible = true; F.fakeBottle.rotation.z = -0.4;
      const sniff = Math.sin(l * 1.1);
      cFace = l < 30 ? (Math.floor(l / 5) % 2 ? "chew" : "calm") : "smug";
      cPose = { armR: [2.2 + 0.1 * sniff, 2.0], armL: [-0.2, -0.3], sy: 1 + 0.03 * sniff, headTilt: 0.08 * sniff };
      sFace = "smug"; sPose = { lean: -0.06, armL: [-0.4, -1.2], armR: [0.2, 0.3] };
      break;
    }
    case 1: { // "pirates tested their rum with gunpowder": captain slams the bottle up, proud
      F.fakeBottle.visible = true;
      const up = hit(l, 4, { antic: 4, act: 2, settle: 8, over: 0.25 });
      cFace = up > 0.5 ? "grin" : "smug"; cPose = { armR: [lerp(0.6, 2.9, clamp(up)), 0.1], armL: [-0.6, -0.4], sy: 1 + 0.06 * Math.max(0, up - 1) + 0.03 * Math.sin(l * 0.6) };
      F.fakeBottle.rotation.z = 0.2 * wobble(l, 10, 1, 6);
      sFace = "grin"; sPose = { armL: [-0.5, -1.0], armR: [0.5, 1.0], sy: 1 + 0.04 * Math.abs(Math.sin(l * 0.5)) };
      break;
    }
    case 2: { // the seller waters the keg: looks around fast, pours the bucket
      Sw.group.position.set(KEG.x - 0.62, 0, KEG.z + 0.55);
      F.pail.visible = true;
      const tip = span(l, 26, 40), look = l < 24 ? Math.sign(Math.sin(l * 0.45)) : 0;
      sFace = l < 24 ? "smug" : "grin";
      sPose = { armR: [lerp(0.4, 2.0, tip), lerp(0.3, 1.2, tip)], armL: [-0.2, -0.3], headTilt: 0.15 * look, lean: -0.08 * tip, yaw: 0.3 * look };
      F.pail.rotation.z = lerp(0, 2.0, tip);
      // the captain in the background, unaware, swigging
      C.group.position.set(-0.9, 0, 0.2); F.fakeBottle.visible = true; cFace = Math.floor(l / 6) % 2 ? "chew" : "calm"; cPose = { armR: [2.4, 2.3], sy: 1 + 0.03 * Math.sin(l) };
      if (tip > 0.6) { // water falls
        Sw.group.updateMatrixWorld(true); const hp = Sw.hand[1].getWorldPosition(new THREE.Vector3());
        F.stream.visible = true; (F.stream.material as THREE.MeshStandardMaterial).color.set("#7cc6e6");
        placeStream(F, hp.clone().add(new THREE.Vector3(0.12, -0.05, 0)), new THREE.Vector3(KEG.x - 0.15, 0.95, KEG.z + 0.1));
      }
      break;
    }
    case 3: case 4: case 7: case 8: { // TEST SHOTS: the captain pours / lights over the barrel
      const second = S.i >= 7;
      if (S.i === 7) { // the seller rushes in with the real bottle, the captain snatches it
        const grab = hit(l, 26, { antic: 3, act: 2, settle: 8, over: 0.2 });
        Sw.group.position.set(lerp(1.7, 1.05, span(l, 0, 10)), 0, 1.3);
        Sw.group.position.y = 0.06 * run(l, 2) * (l < 10 ? 1 : 0);
        sFace = "shock"; sPose = { armL: [-0.3, -0.4], armR: [lerp(1.6, 0.3, clamp(grab)), 0.2], sy: 1 + 0.03 * Math.sin(l * 1.7), headTilt: 0.06 * Math.sin(l * 2.1) };
        cFace = "angry"; cPose = { armR: [lerp(0.4, 1.4, clamp(grab)), 0.2], armL: [-0.7, -0.9] };
        F.realBottle.visible = grab > 0.5; F.realBottle.rotation.z = 0;
        break;
      }
      // pose the captain, then anchor the barrel under his hand (computed against this frame's camera)
      const pour = S.i === 3 ? span(l, 4, 14) : 0;
      const lower = S.i === 4 ? hit(l, 2, { antic: 3, act: 2, settle: 6, dip: 0.1, over: 0.15 }) : S.i === 8 ? hit(l, 30, { antic: 6, act: 2, settle: 6, dip: 0.15, over: 0.1 }) : 0;
      cPose = { armR: pourArm(-0.25 * clamp(lower)), armL: [-0.3, -0.2], sy: 1 + 0.02 * Math.sin(l * 0.5) };
      cFace = S.i === 3 ? "smug" : S.i === 4 ? (l < 18 ? "smug" : l < 24 ? "shock" : "angry") : (l < 30 ? "smug" : "grin");
      C.update(cam, cPose);
      const hp = handPos(W);
      F.test.position.set(hp.x, 0, hp.z + 0.02);
      if (S.i === 3) {
        F.fakeBottle.visible = true; F.fakeBottle.rotation.z = lerp(0, -2.3, pour);
        if (pour > 0.7 && l < S.n - 4) { F.stream.visible = true; (F.stream.material as THREE.MeshStandardMaterial).color.set("#c77a1e"); placeStream(F, F.fakeBottle.localToWorld(new THREE.Vector3(0, 0.2, 0)), new THREE.Vector3(hp.x, 0.76, hp.z + 0.02)); }
      } else {
        F.cMatch.visible = true; F.cMatch.rotation.z = 0;
        const tip = F.cMatch.localToWorld(new THREE.Vector3(0, -0.17, 0));
        const lit = S.i === 4 ? l >= 1 : l >= 10;
        if (lit) { // the match flame
          F.flameSpr.visible = true; F.flameSpr.position.copy(tip); const fl = 0.09 + 0.015 * Math.sin(f * 2.3); F.flameSpr.scale.set(fl, fl * 1.4, 1);
          F.flameLight.position.copy(tip); F.flameLight.intensity = 1.2;
        }
        if (S.i === 4 && l > 8) fizzle(F, l - 8, new THREE.Vector3(hp.x, 0.78, hp.z + 0.02));
        if (S.i === 8 && l > 32) { // the powder catches: a growing hiss of sparks
          const k = l - 32; for (let i = 0; i < 16; i++) { const s = F.sparks[i]; s.visible = true; const a = hash(i) * 6.28 + k * 0.4, r = 0.03 + 0.06 * hash(i + k); s.position.set(hp.x + r * Math.cos(a), 0.79 + 0.12 * hash(i * 3 + k), hp.z + 0.02 + r * Math.sin(a)); const sz = 0.03 + 0.03 * hash(i + k * 7); s.scale.set(sz, sz, 1); }
          F.flameLight.intensity = 1.5 + k * 0.2;
        }
      }
      // seller watching nervously
      sFace = S.i === 4 && l > 18 ? "shock" : S.i === 8 ? "shock" : "smug";
      sPose = { armL: [-0.3, -0.6], armR: S.i === 8 ? [2.6, 2.6] : [0.3, 0.6], headDrop: S.i === 8 ? 0.25 * span(l, 20, 30) : 0, headTilt: 0.05 * Math.sin(l * 0.8) };
      if (S.i === 8) sPose.armL = [-2.6, -2.6]; // hands over his ears
      break;
    }
    case 5: { // "Fake rum!" captain turns on the seller, shaking with rage
      cFace = "angry"; const shake = 0.04 * Math.sin(l * 3.1);
      cPose = { armR: [0.6 + 0.2 * Math.sin(l * 1.3), 1.2], armL: [-1.0, -1.4], headTilt: shake, sy: 1 + 0.05 * hit(l, 2, { antic: 3, act: 2, settle: 8, over: 0.4 }) };
      sFace = "shock"; sPose = { headDrop: 0.4 * span(l, 10, 16), armL: [-0.6, -1.8], armR: [0.6, 1.8] };
      F.test.position.copy(TEST);
      break;
    }
    case 6: { // CHASE: the seller sprints in circles around the barrel, the captain right behind with a sword
      const t = l / S.n;
      const omega = 4.2;                                          // rad/s: very fast loops
      const a0 = (l / FPS) * omega;
      const R = 0.95;
      const sx = CH.x + R * Math.sin(a0), sz = CH.z + R * Math.cos(a0);
      const ca = a0 - 1.1 + 0.25 * Math.sin(l * 0.2);
      Sw.group.position.set(sx, 0.1 * run(l, 2.2), sz);
      C.group.position.set(CH.x + R * Math.sin(ca), 0.1 * run(l + 3, 2.2), CH.z + R * Math.cos(ca));
      F.cSword.visible = true;
      const draw = hit(l, -4, { antic: 2, act: 2, settle: 6, over: 0.2 });
      cFace = "angry"; cPose = { armR: [lerp(0.3, 2.8, clamp(draw)) + 0.5 * Math.sin(l * 1.9), 0.3], armL: [-0.9 - 0.4 * Math.sin(l * 1.9), -0.8], lean: 0.12, yaw: 0.9, headTilt: 0.08 * Math.sin(l * 1.9) };
      F.cSword.rotation.z = Math.PI + 0.4 * Math.sin(l * 1.9);
      sFace = "shock"; sPose = { armL: [-2.4 + 0.5 * Math.sin(l * 2), -0.6], armR: [2.4 - 0.5 * Math.sin(l * 2), 0.6], lean: 0.15, yaw: -0.9, headTilt: 0.12 * Math.sin(l * 2.2) };
      F.test.position.copy(TEST);
      // dust puffs kicked up behind the runners
      for (let i = 0; i < 10; i++) { const s = F.smoke[i]; const age = (l + i * 3) % 30; const at = l - age; if (at < 0) continue; const aa = (at / FPS) * omega; s.visible = true; s.position.set(CH.x + R * Math.sin(aa), 0.08 + age * 0.006, CH.z + R * Math.cos(aa)); const sz = 0.12 + age * 0.012; s.scale.set(sz, sz, 1); s.material.opacity = 0.7 * (1 - age / 30); }
      void t;
      break;
    }
    case 9: { // BOOM
      const k = f - BOOM;
      F.test.position.copy(TEST);
      F.test.position.y = Math.max(0, 1.6 * (k / FPS) - 4.9 * (k / FPS) ** 2 * 0.5) * (k < 20 ? 1 : 0);
      F.test.rotation.z = k < 20 ? k * 0.25 : 0;
      const blow = hit(k, -1, { antic: 1, act: 2, settle: 12, dip: 0, over: 0.3 });
      C.group.position.set(-0.05 - 0.35 * clamp(blow), 0, 1.0); Sw.group.position.set(1.05 + 0.5 * clamp(blow), 0, 1.3);
      cFace = "shock"; sFace = "shock";
      cPose = { lean: -0.35 * wobble(k, 0, 0.5, 10), armL: [-2.6, -0.4], armR: [2.6, 0.4], sy: 1 - 0.1 * wobble(k, 0, 0.8, 8) };
      sPose = { lean: -0.45 * wobble(k, 0, 0.45, 12), armL: [-2.8, -0.2], armR: [2.8, 0.2], headDrop: 0.3 };
      explosion(F, k, new THREE.Vector3(TEST.x, 0.8, TEST.z));
      break;
    }
    case 10: { // soot-black captain: "that's proof"
      cFace = l < 20 ? "shock" : "smug"; F.realBottle.visible = l > 40; F.realBottle.rotation.z = -0.3;
      cPose = { armR: l > 40 ? [2.0, 1.8] : [0.2, 0.1], armL: [-0.2, -0.1], headTilt: 0.06 * idle(f, 2), sy: 1 + 0.04 * hit(l, 40, { antic: 3, act: 2, settle: 8, over: 0.3 }) };
      sFace = "grin"; sPose = { sy: 1 + 0.05 * Math.abs(Math.sin(l * 0.6)), lean: -0.06 * Math.abs(Math.sin(l * 0.6)), armL: [-0.6, -1.4], armR: [0.6, 1.4] }; // laughing
      F.test.position.set(TEST.x + 0.9, 0, TEST.z + 0.5); F.test.rotation.z = Math.PI / 2; F.test.position.y = 0.24;
      lingerSmoke(F, f - BOOM);
      break;
    }
    default: { // ENDING: the seller laughs once too often — the chase is back on, the camera cranes away
      const run2 = clamp((l - 18) / 70);
      F.test.position.set(TEST.x + 0.9, 0.24, TEST.z + 0.5); F.test.rotation.z = Math.PI / 2;
      Sw.group.position.set(lerp(1.05, -2.4, run2), 0.1 * run(l, 2.4) * (l > 18 ? 1 : 0), lerp(1.3, 0.6, run2));
      C.group.position.set(lerp(-0.05, -1.9, clamp((l - 26) / 70)), 0.1 * run(l + 2, 2.4) * (l > 26 ? 1 : 0), lerp(1.0, 0.7, clamp((l - 26) / 70)));
      F.cSword.visible = l > 20; F.cSword.rotation.z = Math.PI + 0.4 * Math.sin(l * 1.9);
      sFace = l < 16 ? "grin" : "shock"; cFace = "angry";
      sPose = l < 16 ? { sy: 1 + 0.05 * Math.abs(Math.sin(l * 0.6)) } : { lean: 0.15, armL: [-2.4 + 0.5 * Math.sin(l * 2), -0.6], armR: [2.4 - 0.5 * Math.sin(l * 2), 0.6], yaw: 0.9 };
      cPose = { armR: [2.8 + 0.5 * Math.sin(l * 1.9), 0.3], armL: [-0.9, -0.8], lean: 0.12, yaw: 0.9 };
      lingerSmoke(F, f - BOOM);
    }
  }
  C.setFace(cFace); Sw.setFace(sFace);
  C.update(cam, cPose); Sw.update(cam, sPose);
  W.set.updateLife(f);
}

function placeStream(F: Film, a: THREE.Vector3, b: THREE.Vector3) {
  const d = b.clone().sub(a), L = d.length();
  F.stream.position.copy(a).add(b).multiplyScalar(0.5);
  F.stream.scale.set(1, L, 1);
  F.stream.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
}
function fizzle(F: Film, k: number, at: THREE.Vector3) {
  // a sad little puff and three dying sparks
  for (let i = 0; i < 4; i++) { const s = F.smoke[i]; const age = k - i * 3; if (age < 0) continue; s.visible = true; s.position.set(at.x + 0.05 * Math.sin(i * 2 + age * 0.1), at.y + 0.04 + age * 0.008, at.z); const sz = 0.06 + age * 0.006; s.scale.set(sz, sz, 1); s.material.opacity = clamp(1 - age / 40); }
  for (let i = 0; i < 3; i++) { const s = F.sparks[i]; if (k > 12) continue; s.visible = true; s.position.set(at.x + 0.03 * Math.sin(i * 2.1 + k), at.y + 0.02 + 0.01 * k, at.z); s.scale.setScalar(0.04 * (1 - k / 12)); }
}
function explosion(F: Film, k: number, at: THREE.Vector3) {
  if (k < 0) return;
  F.boomLight.position.copy(at).add(new THREE.Vector3(0, 0.4, 0.3));
  F.boomLight.intensity = 60 * Math.exp(-k / 8);
  for (let i = 0; i < F.fire.length; i++) {
    const s = F.fire[i]; const delay = Math.floor(hash(i) * 4); const age = k - delay; if (age < 0 || age > 40) continue;
    s.visible = true;
    const dir = new THREE.Vector3(hash(i * 3) - 0.5, hash(i * 5) * 0.9 + 0.2, hash(i * 7) - 0.5).normalize();
    const r = 1.4 * (1 - Math.exp(-age / 5));
    s.position.copy(at).addScaledVector(dir, r).add(new THREE.Vector3(0, age * 0.012, 0));
    const sz = (0.5 + 0.6 * hash(i * 11)) * (0.4 + 1.2 * (1 - Math.exp(-age / 4))) * (age > 18 ? 1 - (age - 18) / 22 : 1);
    s.scale.set(sz, sz, 1); s.material.opacity = 1; s.material.rotation = hash(i) * 6.28 + age * 0.03;
  }
  for (let i = 0; i < F.smoke.length; i++) {
    const s = F.smoke[i]; const age = k - 8 - Math.floor(hash(i + 9) * 8); if (age < 0) continue;
    s.visible = true;
    const dir = new THREE.Vector3(hash(i * 13) - 0.5, hash(i * 17) * 0.6 + 0.3, hash(i * 19) - 0.5).normalize();
    s.position.copy(at).addScaledVector(dir, 1.1 + 0.4 * (1 - Math.exp(-age / 15))).add(new THREE.Vector3(0, age * 0.01, 0));
    const sz = 0.7 + 0.6 * hash(i * 23) + age * 0.01; s.scale.set(sz, sz, 1); s.material.opacity = clamp(0.95 - age / 120);
  }
  for (let i = 0; i < F.sparks.length; i++) {
    const s = F.sparks[i]; if (k > 26) continue; s.visible = true;
    const v = new THREE.Vector3(hash(i * 29) - 0.5, hash(i * 31) * 1.2, hash(i * 37) - 0.5).multiplyScalar(5.5);
    const tt = k / FPS; s.position.copy(at).addScaledVector(v, tt).add(new THREE.Vector3(0, -4.9 * tt * tt, 0));
    const sz = 0.06 * (1 - k / 26); s.scale.set(sz, sz, 1);
  }
}
function lingerSmoke(F: Film, k: number) {
  for (let i = 0; i < 8; i++) {
    const s = F.smoke[12 + i]; s.visible = true; const age = k + i * 5;
    s.position.set(TEST.x - 0.6 + 0.3 * i + 0.1 * Math.sin(age * 0.03), 0.6 + (age % 90) * 0.012, TEST.z - 0.6 + 0.15 * Math.sin(i));
    const sz = 0.6 + 0.2 * hash(i); s.scale.set(sz, sz, 1); s.material.opacity = 0.55 * clamp(1 - (age % 90) / 90);
  }
}
