// Oil storm short · THE FILM: 12 shots cut to the voice. Same world every frame; the shot table (layout.ts) says light, storm, slick, camera and cast.
// Order inside every frame: storm + the ship floats → the camera (deck space or world space) → light, sea, rain → characters and hand props.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { mountWorld } from "./world";
import { POSES, ladleAt, bucketAt, barrelAt, stinkAt, dropsAt } from "./acting";
import { aim } from "./galley";
import { camAt, shotAt, flashAt, WIDTH, HEIGHT, WORDS, D_SCALE, BARREL_H } from "./layout";

export type OilStormProps = { captions?: boolean };

const Inner: React.FC = () => {
  const F = useCurrentFrame();
  const { camera, scene, gl, advance, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const [handle] = useState(() => delayRender("skies and textures"));
  useEffect(() => { (async () => { try { await W.load(); } catch (e) { console.error(e); }
    advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); })(); }, [W, handle, advance]);

  const shot = shotAt(F);
  W.float(F);
  const s = camAt(F);
  let cp = new THREE.Vector3(...s.pos), tp = new THREE.Vector3(...s.target);
  if (shot.space === "deck") { const M = W.ship.deck.matrixWorld; cp = cp.applyMatrix4(M); tp = tp.applyMatrix4(M); }
  else { // world shots near the water: keep the lens above the swell under it
    const t = 3 + F / 30, h = W.sea.height(cp.x, cp.z, t); if (cp.y < h + 0.9) cp.y = h + 0.9; }
  const fwd = tp.clone().sub(cp).normalize(), up = new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(s.roll));
  cam.position.copy(cp); cam.up.copy(up); cam.lookAt(tp); cam.fov = s.fov; cam.near = 0.05; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const e = W.update(F, cam);

  // props on deck: the barrel, the stink, the oil drops
  const B = barrelAt(F); W.barrel.position.set(B.at[0], 0, B.at[1]); W.barrel.visible = B.visible;
  W.stink.update(F, new THREE.Vector3(B.at[0], BARREL_H, B.at[1]), stinkAt(F));
  W.drops.set(dropsAt(F).map((d) => ({ p: new THREE.Vector3(...d.p), r: d.r, stretch: d.stretch, dir: new THREE.Vector3(...d.dir) })));

  const camD = W.chars.worldToLocal(cam.position.clone()), qInv = W.chars.getWorldQuaternion(new THREE.Quaternion()).invert();
  const keyD = new THREE.Vector3(...e.character.key.dir).applyQuaternion(qInv);
  // the kit caches character materials by the light direction: the ship rolls, so round it, or every frame adds new materials and textures until the GPU runs out
  const q = (v: number) => Math.round(v * 20) / 20;
  const env: Env = { cam: [camD.x, camD.y, camD.z], light: [q(keyD.x), q(keyD.y), q(keyD.z)], shadow: e.character.shadow, shadowStrength: e.character.shadowStrength, shadowLength: e.character.shadowLength };
  // hand props in the characters' group (D)
  const L = ladleAt(F); W.ladle.visible = L.visible && shot.space === "deck";
  if (W.ladle.visible) { W.ladle.position.set(...L.grip); aim(W.ladle, new THREE.Vector3(...L.dir), new THREE.Vector3(...L.up)); const oil = W.ladle.getObjectByName("oil"); if (oil) oil.visible = L.full; }
  const K = bucketAt(F); W.bucket.visible = K.visible;
  if (K.visible) { W.bucket.position.set(...K.grip); W.bucket.rotation.set(0, K.turn, 0); W.bucket.rotateX(-1.9 * K.tilt); }

  useLayoutEffect(() => {
    const gs: THREE.Object3D[] = [];
    if (shot.space === "deck") for (const c of POSES) { if (!shot.cast.includes(c.id as never)) continue; const p = c.pose(F); if (!p) continue; gs.push(buildCharacter(p, c.style, env)); }
    gs.forEach((g) => W.chars.add(g));
    W.siteLight(W.chars, e);
    invalidate();
    return () => gs.forEach((g) => { W.chars.remove(g); disposeCharacter(g); });
  });
  return null;
};

/** word-by-word captions: chunks of up to 3 words (a chunk ends on punctuation), the word being said in yellow */
const CHUNKS = (() => { const out: (typeof WORDS)[] = []; let cur: typeof WORDS = [];
  for (const w of WORDS) { cur.push(w); if (cur.length >= 3 || /[.,!?]$/.test(w.t)) { out.push(cur); cur = []; } } if (cur.length) out.push(cur); return out; })();
const Captions: React.FC = () => {
  const F = useCurrentFrame(), i = CHUNKS.findIndex((c, k) => F >= c[0].f0 - 1 && F < (CHUNKS[k + 1]?.[0].f0 ?? c[c.length - 1].f1 + 12) - 1);
  if (i < 0) return null; const line = CHUNKS[i], pop = Math.min(1, (F - line[0].f0 + 1) / 3);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 560, pointerEvents: "none" }}>
      <div style={{ maxWidth: 960, textAlign: "center", fontFamily: "Arial Black, Arial, sans-serif", fontSize: 84, lineHeight: 1.12, fontWeight: 900, textTransform: "uppercase", transform: `scale(${0.88 + 0.12 * pop})` }}>
        {line.map((w, k) => { const on = F >= w.f0 && F < w.f1 + 2;
          return <span key={k} style={{ color: on ? "#ffd23a" : "#ffffff", WebkitTextStroke: "12px #140c0c", paintOrder: "stroke", marginRight: 22, display: "inline-block",
            textShadow: "0 6px 0 rgba(0,0,0,0.35)" }}>{w.t.replace(/[",]/g, "")}</span>; })}
      </div>
    </AbsoluteFill>
  );
};

/** lightning: a blue-white flash over the whole frame */
const Flash: React.FC = () => { const F = useCurrentFrame(), k = flashAt(F); if (k <= 0) return null;
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 60% at 40% 18%, rgba(235,242,255,1) 0%, rgba(200,215,255,0.6) 60%, rgba(160,180,240,0.35) 100%)", opacity: 0.55 * k, mixBlendMode: "screen", pointerEvents: "none" }} />; };

export const OilStorm: React.FC<OilStormProps> = ({ captions = true }) => (
  <AbsoluteFill style={{ backgroundColor: "#4a5f7e" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 70, near: 0.05, far: 2500 }}>
      <Inner />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 62%, rgba(20,15,30,0.3) 100%)", pointerEvents: "none" }} />
    <Flash />
    {captions && <Captions />}
  </AbsoluteFill>
);
export { D_SCALE };
