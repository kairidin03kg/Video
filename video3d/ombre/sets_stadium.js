// Стадион: полдень → 17:00, тень растёт, тень-вратарь.
import * as THREE from 'three';
import { makeActor, stage } from './act.js';
import { LOOK, KIDLOOKS, SC } from './cast.js';
import { grp, box, cyl, sph, finish, canvasTex, ball, tree, M } from './kit.js';
import { seg, smooth } from '../part2/pose.js';

// плоский силуэт человечка с облачной головой (для тени на земле)
export function groundShadow(len = 1.2) {
  const t = canvasTex(256, 512, (g, W, H) => { g.fillStyle = 'rgba(20,12,35,1)';
    const E = (x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
    for (const [x, y, r] of [[128, 80, 60], [80, 95, 40], [176, 95, 40], [100, 45, 38], [156, 45, 38], [128, 30, 34]]) E(x, y, r, r);
    g.fillRect(88, 140, 80, 170); g.lineCap = 'round'; g.strokeStyle = g.fillStyle; g.lineWidth = 30; g.beginPath(); g.moveTo(92, 160); g.lineTo(40, 290); g.moveTo(164, 160); g.lineTo(216, 290); g.stroke();
    g.lineWidth = 38; g.beginPath(); g.moveTo(108, 300); g.lineTo(96, 490); g.moveTo(148, 300); g.lineTo(160, 490); g.stroke(); });
  const geo = new THREE.PlaneGeometry(.55, len); geo.translate(0, len / 2, 0); geo.rotateX(-Math.PI / 2); // лежит на земле, ноги в (0,0), голова в −z
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: .85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.userData.noInk = true; m.renderOrder = 2; return m;
}

export function setStadium(E) {
  const root = grp(); stage(root); const S = { root, cast: {}, targets: {} };
  const grassT = canvasTex(512, 512, (g, W, H) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#5cb84a' : '#4eaa3e'; g.fillRect(0, i * 64, W, 64); } }, [6, 6]);
  const field = new THREE.Mesh(new THREE.PlaneGeometry(60, 80), new THREE.MeshToonMaterial({ map: grassT })); field.rotation.x = -Math.PI / 2; field.receiveShadow = true; root.add(field);
  const lineM = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const L = (w, d, x, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lineM); m.rotation.x = -Math.PI / 2; m.position.set(x, .01, z); m.userData.noInk = true; root.add(m); };
  L(14, .1, 0, -6); L(.1, 4, -7, -8); L(.1, 4, 7, -8); L(30, .1, 0, 8); { const c = new THREE.Mesh(new THREE.RingGeometry(2.9, 3, 48), lineM); c.rotation.x = -Math.PI / 2; c.position.set(0, .01, 8); root.add(c); }
  // ворота (z = −10, смотрят в +z)
  const goal = grp(0, 0, -10, root); const pM = 0xffffff; cyl(.06, .06, 2.2, pM, -3.2, 1.1, 0, goal); cyl(.06, .06, 2.2, pM, 3.2, 1.1, 0, goal); const cb = cyl(.06, .06, 6.5, pM, 0, 2.2, 0, goal); cb.rotation.z = Math.PI / 2;
  const net = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.2, 16, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: .5 })); net.position.set(0, 1.1, -1.0); net.userData.noInk = true; goal.add(net);
  // трибуны
  const st = grp(-11, 0, -2, root); for (let i = 0; i < 4; i++) box(2.0, .45, 24, [0x3a6ad8, 0xe85a5a, 0x3a6ad8, 0xe85a5a][i], -i * .9, .23 + i * .45, 0, st);
  for (let i = 0; i < 10; i++) tree(root, -20 + i * 4.5, -22 - (i % 2) * 2, 1.3);
  for (let i = 0; i < 6; i++) tree(root, 16 + (i % 2) * 2, -14 + i * 6, 1.2);
  const sb = grp(12, 0, -14, root); box(3.2, 1.6, .3, 0x222230, 0, 3.6, 0, sb); cyl(.1, .1, 3, 0x777777, -1.2, 1.5, 0, sb); cyl(.1, .1, 3, 0x777777, 1.2, 1.5, 0, sb);
  finish(root, .015);
  const bl = ball(); root.add(bl); S.ball = bl;
  // ---------- люди
  const hero = makeActor({ model: LOOK.hero, seed: 81, path: [[243, -5.5, -3], [248, -5.5, -3], [249.5, -4.5, -2], [281, -4.5, -2]], yaw: [[243, .6], [248, .6], [249.5, -.7], [262, -.7], [262.5, -2.6], [269.4, -2.6], [270, .4], [275.3, .4], [275.9, 1.5], [281, 1.5]],
    acts: [['wave', 245, 246.6, {}], ['lookDown', 248.4, 253.5, { w: .6 }], ['surprise', 255, 257, {}], ['cheer', 269.3, 270.8, { w: .6 }], ['shrug', 272.1, 274.6, {}], ['giggle', 278, 281, {}]],
    look: [[248.4, 253.5, [-4.3, 0, -2.6]], [253.6, 261, [-1, 0, -8]], [262.6, 269.5, 'ball'], [269.7, 271.9, 'kid0'], [272, 275, 'kid0'], [275.5, 281, 'ines']],
    talk: [[272.08, 275.12]], face: [[243, { smile: .6 }], [255, { wide: .8, smile: .3 }], [266.9, { wide: 1, open: .4, smile: .6 }], [272, { smile: .8, squint: .2 }], [276, { smile: .7 }]] });
  const ines = makeActor({ model: LOOK.ines, scale: SC.ines, seed: 82, path: [[243, 1.5, 3], [258, 1.5, 3], [260.5, .3, .4], [262.6, .1, -.8], [263.3, .2, -1.6], [274.6, .2, -1.6], [276.2, -3.6, -2.0], [281, -3.6, -2.0]],
    yaw: [[243, Math.PI], [262, Math.PI], [269.4, Math.PI], [270, Math.PI], [274.5, -1.6], [276.2, -1.7], [281, -1.7]],
    acts: [['run', 258.0, 262.5, { w: .5 }], ['shock', 266.9, 268.6, {}], ['think', 270.2, 274.4, { w: .6 }], ['hips', 276.4, 278.0, { w: .6 }], ['giggle', 279.0, 281, {}]],
    look: [[262.8, 269.4, 'ball'], [269.5, 274.5, 'giant'], [275, 281, 'hero']], talk: [[276.6, 279.4]],
    face: [[243, { smile: .5, browIn: .4 }], [262.5, { smile: .2, browIn: .9 }], [266.9, { wide: 1, open: .6, smile: -.4 }], [270, { browIn: .5, smile: .1 }], [276, { smile: .9, squint: .3 }]] });
  const kids = [[-1, 6, Math.PI], [3, 5, -2.6], [-3, 1.5, 2.8], [4, -.5, -2.5], [-10.5, -4, 1.57], [-11.4, 0, 1.57], [-12.3, 3, 1.57], [-10.5, 5, 1.57]].map(([x, z, y], i) => makeActor({ model: KIDLOOKS[i], scale: SC.kid, seed: 90 + i,
    path: [[243, x, z], [281, x, z]], yaw: [[243, y], [281, y]], sit: i >= 4 ? [[243, 281, { y: i === 4 ? .45 : i === 5 ? .9 : i === 6 ? 1.35 : .45 }]] : [],
    acts: [['cheer', 245 + i * .3, 247, { w: .6 }], ['shock', 266.9 + i * .05, 269, {}], ['laugh', 274.3, 277, {}], ...(i === 0 ? [['point', 269.6, 271.9, { up: 1.4 }]] : [])],
    look: [[262.8, 269.4, 'ball'], [269.5, 272, 'hero'], [272, 274, 'hero']], talk: i === 0 ? [[269.7, 271.7]] : [],
    face: [[243, { smile: .6 }], [266.9, { wide: 1, open: .5, smile: 0 }], [269.6, { browIn: .5, smile: .1 }], [274.3, { smile: 1 }]] }));
  // гигантская тень-вратарь
  const giant = makeActor({ shadow: true, seed: 95, scale: 3.4, path: [[260.9, -4.3, -2.6], [262.2, -.5, -9.0], [281, -.5, -9.0]], yaw: [[260.9, Math.PI], [262, 0], [281, 0]],
    acts: [['crouch', 262.3, 266.6, { w: .45 }], ['reach', 266.4, 269.3, { up: 1.6, out: 1.0, L: false }], ['cover', 272.1, 275.2, { w: .8 }], ['wave', 276.5, 278, { L: true, w: .5 }]],
    look: [[262.4, 269.3, 'ball'], [269.4, 281, [-4.5, 1, -2]]], hide: [[0, 260.95], [278.6, 1e9]],
    post: (X, t) => { const g = smooth(seg(t, 260.95, 262.2)); const k = .5 + 2.9 * g; X.A.root.scale.set(k, k * (t < 262.2 ? .1 + .9 * g : 1), k); } });
  Object.assign(S.cast, { hero, ines, giant }); kids.forEach((k, i) => S.cast['kid' + i] = k);
  // тень на земле от Тучки
  const gs = groundShadow(1); root.add(gs); S.gs = gs;
  const ballAt = t => { if (t < 262.74) return [.1, .11, -1.15]; if (t < 266.9) { const u = seg(t, 262.74, 266.9); const e = 1 - (1 - u) ** 2; return [.1 + 1.6 * e, .11 + 1.8 * Math.sin(Math.PI * .55 * e) + .5 * e, -1.15 - 8.0 * e]; }
    const u = seg(t, 266.9, 268.8); return [1.7 - 2.5 * u, 2.2 - 2.0 * u + 1.2 * Math.sin(Math.PI * u), -9.15 + 4 * u]; };
  S.targets = { ball: t => ballAt(t), ines: t => ines.head(t), hero: t => hero.head(t), kid0: t => kids[0].head(t), giant: t => giant.head(t) };
  S.points = { ball: [0, 0, 0] };
  const sunAt = t => { const u = smooth(seg(t, 253.6, 260.5)); const el = 1.35 - 1.12 * u, az = .3 - .62 * u; return [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)]; };
  S.light = t => { const u = smooth(seg(t, 253.6, 260.5)); const sd = sunAt(t);
    return { sky: [u > .5 ? 0x4a7ad0 : 0x3d8fe6, u > .5 ? 0xffb07a : 0x7dc0ff, u > .5 ? 0xffe0b0 : 0xd8efff], fog: [u > .5 ? 0xffd0a0 : 0xcfe8ff, 50, 160], sunDir: sd, sunI: 2.4 - .6 * u, sunC: u > .5 ? 0xffb070 : 0xfff4e0, sunCol: u > .5 ? 0xffa050 : 0xffffff,
      hemi: [u > .5 ? 0xffd0a0 : 0xcfe6ff, 0x6ab050, 1.0], shadowW: 14 }; };
  S.update = t => {
    S.ball.position.set(...ballAt(t)); S.ball.rotation.x = -t * 9;
    // тень на земле: длина по высоте солнца, направление от солнца
    const sd = sunAt(t); const len = Math.min(11, 1.3 / Math.tan(Math.asin(sd[1])) + .15); const hp = hero.last || hero.pose(t);
    S.gs.visible = t < 260.95; S.gs.position.set(hp.x, .02, hp.z); S.gs.rotation.y = Math.atan2(sd[0], sd[2]); S.gs.scale.set(1 + .3 * Math.min(1, len / 6), 1, Math.max(.25, len));
  };
  return S;
}
