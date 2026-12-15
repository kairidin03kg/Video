// Oil storm short · THE WORLD: sea (with storm swell and the oil slick) + four lights + the sloop with its galley stove, the oil barrel and deck props, rain.
//   const W = mountWorld(scene, gl);  await W.load();
//   every frame:  W.float(F);  …camera…;  const e = W.update(F, cam);  W.siteLight(W.chars, e);
import * as THREE from "three";
import { staticFile } from "remotion";
import { Sea } from "../../kit/sea";
import { inkOutline, INK } from "../../kit/ink";
import { texBase, texturesReady } from "../../kit/materials";
import { Ropes, ropeMat, ropeTime } from "../../kit/rope";
import { applySiteLight, type Lamp } from "../../kit/character/paint";
import { mountLights, skyUrls, type Hour, type Lights } from "./lights";
import { buildShip, SLOOP } from "./ship";
import { deckBarrel } from "./props";
import { galleyStove, ladle, bucket, Drops, Stink } from "./galley";
import { patchSea, setStorm, Rain, Wind, STORM_WAVES } from "./storm";
import { D_SCALE, STOVE, shotAt, slickAt, sailing, rippleAt, BARREL_H } from "./layout";

export type World = ReturnType<typeof mountWorld>;

export const mountWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  texBase(staticFile("tex/"));
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0; gl.localClippingEnabled = true;
  const root = new THREE.Group(), L: Lights = mountLights(scene, gl), waves = STORM_WAVES(), sea = new Sea(root, waves);
  patchSea(sea);
  const ship = buildShip(SLOOP); root.add(ship.g); ship.sides.forEach((m) => { m.castShadow = false; });

  // deck props (local to the deck: y = 0 is the planking)
  const C = ship.deck;
  const stove = galleyStove(); stove.position.set(STOVE.at[0], 0, STOVE.at[1]); C.add(stove);
  const barrel = deckBarrel(BARREL_H, "#c08038"); C.add(barrel);   // the oil barrel: moved per shot
  const small = deckBarrel(0.75, "#b97a38"); small.position.set(4.4, 0, 1.25); small.rotation.y = -2.0; C.add(small);
  const R = new Ropes(); R.coil([2.6, 0, 1.25], 0.4, 7, 0.02); R.coil([-2.2, 0, 1.0], 0.36, 6, 0.018); C.add(R.mesh(ropeMat("#c9a46a")));
  root.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).receiveShadow = true; });
  inkOutline(ship.g, { width: 0.02, min: 3.2, max: 7 });
  scene.add(root);
  // the characters' group (1 unit = 1 D) and the hand props (also in D, scaled back to metres)
  const chars = new THREE.Group(); chars.scale.setScalar(D_SCALE); C.add(chars);
  const theLadle = ladle(); theLadle.scale.setScalar(1 / D_SCALE); chars.add(theLadle);
  const theBucket = bucket(); theBucket.scale.setScalar(1 / D_SCALE); chars.add(theBucket);
  inkOutline(theLadle, { width: 0.006, min: 2, max: 4 }); inkOutline(theBucket, { width: 0.01, min: 2, max: 4 });
  const drops = new Drops(C), stink = new Stink(C), rain = new Rain(scene), wind = new Wind(scene);

  const hullFoam = () => { const a = new THREE.Vector3(-SLOOP.length / 2, 0, 0).applyMatrix4(ship.g.matrixWorld), b = new THREE.Vector3((SLOOP.length / 2) * 0.92, 0, 0).applyMatrix4(ship.g.matrixWorld);
    return { a: [a.x, a.z] as [number, number], b: [b.x, b.z] as [number, number], r: SLOOP.beam * 0.42 }; };

  return { root, L, sea, ship, chars, barrel, ladle: theLadle, bucket: theBucket, drops, stink, rain,
    load: async () => { await L.load(skyUrls(staticFile)); await texturesReady(); },
    /** 1) storm swell and drift for frame F, then the ship rides it (call BEFORE placing a camera mounted on the ship) */
    float: (F: number) => {
      const s = shotAt(F), t = 3 + F / 30, v = sailing(F);
      setStorm(sea, waves, s.storm, slickAt(F), rippleAt(F));
      sea.drift = v > 0 ? (tt: number) => [-v * tt, 0] : null;
      sea.wakes = v > 0 ? [{ c: [0, 0], dir: [1, 0], L: SLOOP.length, B: SLOOP.beam, vel: v }] : [];
      const f = sea.floatHull(0, 0, 0, SLOOP.length, SLOOP.beam, t);
      ship.g.position.set(0, f.y - 0.05, 0); ship.g.rotation.set(f.rx, 0, f.rz, "YXZ"); root.updateMatrixWorld(true);
    },
    /** 2) light, sea, sails, lanterns, rain, clouds for this camera */
    update: (F: number, cam: THREE.PerspectiveCamera) => {
      const s = shotAt(F), t = 3 + F / 30, h: Hour = s.hour, e = L.blend(h, h, 0), kN = h === "storm" || h === "night" ? 1 : 0;
      L.light.fit(cam, 26, 14); scene.userData.camera = cam;
      L.paint.uniforms.uDrift.value.set(t * 0.08 * (0.3 + s.storm), t * 0.02);
      sea.foam = [hullFoam()];
      sea.update(t, cam, { ...e.sea, sun: e.sun, sunCol: e.sunCol });
      ship.update(t, e.sun, e.sunCol, cam); ropeTime.value = t;
      ship.lanterns.forEach((l) => l.light(kN));
      INK.color.set("#24120a").lerp(new THREE.Color("#070b1e"), kN * 0.8);
      rain.update(F, cam, s.rain);
      { const mech = s.id === "ripples" || s.id === "film"; const tgt = new THREE.Vector3(); cam.getWorldDirection(tgt);
        const cx = cam.position.x + tgt.x * 5, cz = cam.position.z + tgt.z * 5; wind.update(F, mech ? 1 : 0, cx, cz, [-0.68, 0.74], (x, z) => sea.height(x, z, t), cam.position); }
      return { ...e, night: kN };
    },
    siteLight: (group: THREE.Object3D, e: { character: { color: string; ambient: string }; night: number }) => {
      const lamps: Lamp[] = e.night < 0.01 ? [] : ship.lanterns.map((l) => { const p = group.worldToLocal(l.getWorldPosition(new THREE.Vector3()));
        return { pos: [p.x, p.y, p.z] as [number, number, number], color: "#ffb050", strength: 1.0 * e.night, reach: 4 / D_SCALE, d: p.length() }; })
        .sort((a, b) => a.d - b.d).slice(0, 2).map(({ d: _d, ...q }) => q);
      applySiteLight(group, { color: e.character.color, ambient: e.character.ambient, lamps });
    },
  };
};
