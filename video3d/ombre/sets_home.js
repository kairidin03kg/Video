// Дом: две спальни через стену (Тучка | Ноэ), кухня, чердак.
import * as THREE from 'three';
import { makeActor, flatten, attach, stage } from './act.js';
import { LOOK, SC } from './cast.js';
import { grp, box, cyl, sph, mesh, room, windowOn, bed, table, chair, shelf, lamp, finish, flashlight, beam, mug, toast, plate, alarm, moonLamp, M, canvasTex, label, sandwich, silhouette } from './kit.js';
import { cl, smooth, seg } from '../part2/pose.js';

const DAY = { bg: 0xf8e8d0, sunDir: [.5, .8, .9], sunI: 1.6, sunC: 0xfff0d8, hemi: [0xfff4e8, 0xc8a080, 1.5], rimI: .4, exp: 1.05, shadowW: 5 };
const NIGHT = { bg: 0x3a3470, sunDir: [-.4, .9, .5], sunI: .8, sunC: 0x8a9ae8, hemi: [0x7080c8, 0x302848, 1.05], rimI: .5, rimC: 0x7a8ae8, exp: 1.1, shadowW: 5 };

// ---------------- СПАЛЬНИ ----------------
export function setHome(E) {
  const root = grp(); stage(root); const S = { root, cast: {}, targets: {} };
  const wallT = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#f6dcc4'; g.fillRect(0, 0, W, H); g.fillStyle = '#efcfb2'; for (let x = 0; x < W; x += 32) g.fillRect(x, 0, 12, H); }, [6, 2]);
  const wallN = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#cfe4f6'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff6b0'; for (let i = 0; i < 18; i++) { const x = (i * 71) % W, y = (i * 113) % H; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28, r = k % 2 ? 5 : 12; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); } }, [5, 2]);
  // комната Тучки: x ∈ [-5, 0]
  const A = grp(-2.5, 0, 0, root); room(A, { w: 5, d: 4.4, h: 2.7, wallTex: wallT, floor: 0xc8956a });
  A.children.forEach(o => { if (o.isMesh && o.rotation.y === -Math.PI / 2) o.position.x -= .06; });
  bed(A, 1.9, -1.2, 0, 0xe8344a); // у общей стены
  const ns = grp(1.05, 0, -1.95, A); box(.45, .5, .4, 0xd8a060, 0, .25, 0, ns, .02); box(.4, .04, .02, 0xb07a40, 0, .35, .21, ns);
  const clock = alarm(); clock.position.set(.05, .5, .02); ns.add(clock); S.alarm = clock;
  windowOn(A, -1.2, 1.5, -2.19, 1.3, 1.1, { sky: 0xbfe4ff, curtain: 0xe8a040 });
  // дверь (на левой стене)
  const door = grp(-2.48, 0, .6, A); box(.06, 2.1, .95, 0xf6f0e6, 0, 1.05, 0, door); box(.08, .1, .1, 0xd0a030, .03, 1.0, -.35, door);
  // постер, полки, ковёр
  const post = new THREE.Mesh(new THREE.PlaneGeometry(.7, .9), new THREE.MeshBasicMaterial({ map: canvasTex(256, 330, (g, W, H) => { g.fillStyle = '#3a6ad0'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 140, 70, 0, 7); g.fill(); g.beginPath(); g.arc(80, 110, 45, 0, 7); g.arc(176, 110, 45, 0, 7); g.fill(); g.fillStyle = '#ffd23a'; g.font = 'bold 44px Arial'; g.textAlign = 'center'; g.fillText('MÉTÉO', 128, 290); }) }));
  post.position.set(-2.46, 1.6, -1.2); post.rotation.y = Math.PI / 2; A.add(post);
  shelf(A, -.2, 1.7, -2.07, 1.1); for (let i = 0; i < 5; i++) box(.06, .22, .16, [0xe85a5a, 0x5ab0e8, 0xffd23a, 0x6ad06a, 0xb07ad0][i], -.6 + i * .09, 1.83, -2.07, A);
  const rug = mesh(new THREE.CircleGeometry(1, 32), 0x6ab0e0, -.6, .005, .4, A); rug.rotation.x = -Math.PI / 2; rug.castShadow = false;
  // комната Ноэ: x ∈ [0, 4]
  const Bn = grp(2, 0, 0, root); room(Bn, { w: 4, d: 4.4, h: 2.7, wallTex: wallN, floor: 0xb8865a });
  Bn.children.forEach(o => { if (o.isMesh && o.rotation.y === Math.PI / 2) o.position.x += .06; });
  bed(Bn, -1.45, -1.2, 0, 0x3a7ad8);
  const ns2 = grp(-.6, 0, -1.95, Bn); box(.45, .5, .4, 0xd8a060, 0, .25, 0, ns2, .02); const lmp = lamp(ns2, .05, .5, 0); S.lamp = lmp;
  windowOn(Bn, 1.0, 1.5, -2.19, 1.1, 1.0, { sky: 0xbfe4ff, curtain: 0x6ad0a0 });
  shelf(Bn, .1, 1.35, -2.07, .9); const moon = moonLamp(true); moon.position.set(.1, 1.37, -2.05); Bn.add(moon); S.moon = moon;
  const moonB = moonLamp(false, 1); moonB.position.set(.0, .0, -1.7); Bn.add(moonB); moonB.visible = false; S.moonB = moonB;
  const moon2 = moonLamp(true); moon2.position.set(-.6, .5, -1.92); Bn.add(moon2); moon2.visible = false; S.moon2 = moon2; // новая — на тумбочке
  const toys = grp(1.2, 0, .8, Bn); box(.3, .3, .3, 0xff6a5a, 0, .15, 0, toys, .03); sph(.12, 0x5ad0ff, .35, .12, .1, toys); box(.18, .18, .18, 0xffd23a, .1, .39, 0, toys, .02);
  finish(root, .01);
  // свет: ночник/лампа Ноэ (тёплый точечный)
  const lampL = new THREE.PointLight(0xffc070, 0, 6, 1.6); lampL.position.set(1.45, .95, -1.9); root.add(lampL); S.lampL = lampL;
  const moonL = new THREE.PointLight(0xfff1a8, 0, 5, 1.8); moonL.position.set(1.4, .8, -1.6); root.add(moonL);
  const heroL = new THREE.PointLight(0xa0b8ff, 0, 7, 1.5); heroL.position.set(-1.2, 1.8, -1.0); root.add(heroL);

  // ---------- актёры
  const tN = t => t > 160; // ночь/вечер
  const hero = makeActor({ model: LOOK.hero, seed: 1,
    path: [[0, -.6, -.25], [9.2, -.6, -.25], [9.4, -.95, -.6], [15, -.95, -.6],
      [184, -.6, -.25], [203, -.6, -.25], [297.5, .55, -.35], [312, .55, -.35], [527, 4.3, 1.4], [530.5, 3.3, 1.2], [566, 3.3, 1.2]],
    yaw: [[0, 0], [9.3, 0], [9.4, -Math.PI / 2], [15, -Math.PI / 2], [184, 0], [203, 0], [297.5, Math.PI / 2], [312, Math.PI / 2], [527, -2.0], [530.5, -2.2], [566, -2.2]],
    lie: [[0, 9.25, { y: .5 }], [184, 203, { y: .5 }]],
    sit: [[9.4, 15, { y: .5 }], [297.5, 312.2, { y: .5, kick: .05 }]],
    acts: [['reach', 4.4, 6.3, { up: .3, out: 1.2, L: false }], ['shock', 9.4, 11, { w: .7 }], ['shock', 11.2, 13, { w: .6 }], ['cover', 13.4, 15, { w: .5 }],
      ['knockSide', 199.7, 202.4, { ts: [200.2, 201.0, 201.8], L: true }], ['lookDown', 302.6, 306.4, { w: .5 }], ['nod', 309.6, 311.4, { w: .6 }],
      ['hand', 556, 566, { w: 0 }]],
    look: [[6.8, 15, 'shadow'], [298, 300.5, 'noe'], [300.4, 302.8, 'noe'], [306.6, 312, 'noe'], [531, 545, 'noe2']],
    talk: [[306.8, 311.0]], face: [[0, { blink: 1, smile: .2 }], [3.3, { blink: 0, smile: -.2, browIn: .4 }], [7, { wide: .5, smile: -.1 }], [9.5, { wide: 1, open: .5, smile: -.2 }], [15, {}], [306, { smile: -.1, browIn: .5 }], [312, {}], [531, { smile: .8 }]],
    hide: [[15.1, 183.9], [203.1, 297.5], [312.2, 526.8], [566.2, 1e9]] });
  // Тень на стене — потом выходит из стены
  const shadow = makeActor({ shadow: true, seed: 2, scale: 1.05,
    path: [[0, -1.75, -2.17], [10.5, -1.75, -2.17], [11.0, -1.75, -1.6], [13.5, -2.6, -.6], [14.9, -4.6, .6], [15.5, -5.3, .7],
      [282, 3.96, -.8], [312.5, 3.96, -.8]],
    yaw: [[0, 0], [10.5, 0], [11, 0], [282, -Math.PI / 2], [312.5, -Math.PI / 2]],
    acts: [['reach', 6.9, 8.6, { up: 1.0, out: .9, L: true }], ['stretch', 10.6, 12.2, {}], ['yawn', 12.0, 13.2, {}],
      ['puppet', 284, 297.6, {}]],
    face: [], hide: [[15.4, 281.5], [312.5, 1e9]],
    post: (X, t) => { let f = .06; if (t > 6.6 && t < 9) f = .06 + .5 * Math.sin(Math.PI * seg(t, 6.6, 9)); if (t > 10.5 && t < 16) f = .06 + .94 * smooth(seg(t, 10.6, 11.3)); flatten(X, 'z', f); } });
  // Ноэ
  const noe = makeActor({ model: LOOK.noe, scale: SC.noe, seed: 3,
    path: [[170, 2.6, .5], [175.6, 2.6, .5], [177.2, 2.05, -1.0], [190, 2.05, -1.0], [194, .55, -.3], [203, .55, -.3],
      [282, .55, -1.05], [312.4, .55, -1.05], [312.6, .55, -.3], [320, .55, -.3], [527, .55, -.3], [566, .55, -.3]],
    yaw: [[170, -2.4], [175.6, -2.4], [177.2, Math.PI], [190, Math.PI], [194, 0], [203, 0], [282, Math.PI / 2], [312.4, Math.PI / 2], [312.6, 0], [320, 0], [527, 0], [566, 0]],
    lie: [[194.4, 203, { y: .5 }], [312.6, 320, { y: .5 }], [527, 566, { y: .5 }]],
    sit: [[282, 312.4, { y: .5, kick: .15 }]],
    acts: [['sad', 177.2, 186, { w: .8 }], ['fear', 181.8, 184, { w: .7 }], ['knockSide', 196.8, 199.6, { ts: [197.4, 198.2, 199.0], L: false }], ['knockSide', 563.8, 566.4, { ts: [564.4, 565.1, 565.8], L: false }],
      ['laugh', 295.5, 298.0, {}], ['giggle', 291.5, 295.4, {}], ['nod', 311.4, 312.4, {}], ['sad', 312.4, 313.5, { w: .6 }], ['sleep', 527, 566, {}]],
    look: [[282, 297.8, [3.9, 1.1, -.8]], [298.2, 312, 'hero'], [174.0, 176.5, [2.2, .6, -1.9]], [177.2, 186, [2.0, 0, -1.7]]], talk: [[300.42, 302.44]],
    face: [[170, { smile: .4 }], [174, { wide: 1, open: .5, smile: -.4 }], [177, { smile: -.6, browIn: .9 }], [186, { smile: -.2 }], [291, { smile: .9 }], [298, { smile: .3, wide: .3 }], [306, { smile: -.4, browIn: .7 }], [312.4, { blink: 1, smile: .2 }], [527, { blink: 1, smile: .4 }]],
    hide: [[203.1, 281.8], [320.2, 526.5]] });
  // Тень у кровати Ноэ (финал): сидит на краю кровати, сторожит
  const shadow2 = makeActor({ shadow: true, seed: 4, scale: 1.0, linear: true, path: [[527, 1.2, -.9], [556.6, 1.2, -.9], [558.4, 2.9, 1.0], [559.9, 3.25, 1.15], [560.3, 1.2, -.9], [566, 1.2, -.9]], yaw: [[527, Math.PI / 2], [556.6, Math.PI / 2], [556.9, .7], [559.9, .7], [560.3, Math.PI / 2], [566, Math.PI / 2]], sit: [[527, 556.6, { y: .5 }], [560.3, 566, { y: .5 }]],
    acts: [['hand', 540, 566, { L: false, w: .6 }]], look: [[527, 566, 'noe']], hide: [[0, 534.5], [559.95, 560.3], [566.5, 1e9]] });
  Object.assign(S.cast, { hero, shadow, noe, shadow2 });
  const PS = {}; for (const [k, z, w] of [['lapin', -1.3, .9], ['dragon', -1.4, 1.2], ['papillon', -.6, .45], ['papillon2', -.35, .35], ['baleine', -1.2, 1.2]]) { const m = silhouette(k.replace('2', ''), w); m.position.set(3.95, 1.55, z); m.rotation.y = -Math.PI / 2; root.add(m); m.visible = false; PS[k] = m; }
  S.PS = PS;
  const mw = new THREE.Mesh(new THREE.CircleGeometry(.32, 40), new THREE.MeshBasicMaterial({ color: 0xfff1b0, transparent: true, opacity: .9, depthWrite: false })); mw.position.set(1.4, 1.95, -2.46); mw.userData.noInk = true; root.add(mw); S.mw = mw;
  const wsN = makeActor({ shadow: true, seed: 5, scale: SC.noe, path: [[527, .55, -2.44], [566, .55, -2.44]], yaw: [[527, 0], [566, 0]], lie: [[527, 566, { y: .9, dir: 1 }]], hide: [[0, 531], [566.5, 1e9]], post: X => { flatten(X, 'z', .04); X.A.eyes && X.A.eyes.forEach(e => e.visible = false); } });
  const wsS = makeActor({ shadow: true, seed: 6, scale: 1.0, path: [[527, 1.25, -2.43], [566, 1.25, -2.43]], yaw: [[527, 0], [566, 0]], sit: [[527, 566, { y: .9 }]], acts: [['hand', 531, 566, { L: true, w: .5 }]], hide: [[0, 534.5], [556.6, 560.3], [566.5, 1e9]], post: X => flatten(X, 'z', .04) });
  S.cast.wsN = wsN; S.cast.wsS = wsS;
  S.targets = { shadow: t => shadow.head(t), noe: t => noe.head(t), hero: t => hero.head(t), noe2: t => noe.head(t) };
  // предметы в руках
  // ---------- обновление сцены
  S.light = t => {
    if (t < 160) return { ...DAY };
    if (t > 556.6 && t < 560.4) return { ...DAY };
    if (t > 282 && t < 320) return { ...NIGHT, hemi: [0x8090d0, 0x403040, 1.15], exp: 1.12 };
    return { ...NIGHT };
  };
  S.update = t => {
    // будильник дрожит до 7.6 с
    const ring = t > 3.0 && t < 7.65; S.alarm.rotation.z = ring ? .12 * Math.sin(t * 60) : 0; S.alarm.position.y = .5 + (ring ? .006 * Math.abs(Math.sin(t * 60)) : 0);
    const night = t > 160; lampL.intensity = night && ((t > 282 && t < 318.6) || (t > 312 && t < 320)) ? 2.2 : (t > 170 && t < 203 ? 1.3 : 0);
    // ночник: стоит на полке → падает (173.4–174.2) → разбит на полу
    const fall = seg(t, 173.5, 174.3); S.moon.visible = t < 174.3; S.moonB.visible = t >= 174.3 && t < 527; S.moon.position.set(.1 + .3 * fall, 1.37 - 1.25 * fall * fall, -2.05 + .35 * fall); S.moon.rotation.z = fall * 3;
    S.moon2.visible = t > 527; S.mw.visible = t > 527 && !(t > 556.6 && t < 560.4); moonL.intensity = t > 527 ? 1.6 : (t > 170 && t < 174.3 ? .8 : 0);
    heroL.intensity = night && t < 567 ? .6 : 0;
    { const P = S.PS; P.lapin.visible = t > 286.5 && t < 291.4; P.dragon.visible = t > 291.6 && t < 293.5; P.papillon.visible = P.papillon2.visible = t > 291.9 && t < 293.5; P.baleine.visible = t > 293.68 && t < 297.4;
      const w = Math.sin(t * 14); P.papillon.scale.set(1 + .3 * w, 1, 1); P.papillon2.scale.set(1 - .3 * w, 1, 1); P.papillon.position.z = -.6 + .15 * Math.sin(t * 3); P.papillon.position.y = 1.7 + .1 * Math.sin(t * 5);
      P.dragon.position.z = -1.4 + .5 * seg(t, 291.6, 293.5); P.baleine.position.z = -1.6 + .8 * seg(t, 293.68, 297.4); P.baleine.position.y = 1.45 + .05 * Math.abs(Math.sin(t * 8)); }
  };
  return S;
}

// ---------------- КУХНЯ ----------------
export function setKitchen(E) {
  const root = grp(); stage(root); const S = { root, cast: {}, targets: {} };
  const tile = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#fdf6e6'; g.fillRect(0, 0, W, H); g.strokeStyle = '#e8dcc0'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, H); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(W, i * 32); g.stroke(); } }, [6, 3]);
  const R = room(root, { w: 6, d: 5, h: 2.7, wallTex: tile, floor: 0xd8b080 });
  // кухонный гарнитур вдоль задней стены
  const cnt = grp(0, 0, -2.2, root); box(4.2, .9, .6, 0x5ab0a0, 0, .45, 0, cnt, .02); box(4.3, .05, .65, 0xf4efe6, 0, .92, 0, cnt);
  for (let i = 0; i < 6; i++) box(.02, .7, .02, 0x3a8a80, -1.75 + i * .7, .45, .305, cnt);
  box(4.2, .7, .35, 0x5ab0a0, 0, 1.95, -.1, cnt, .02); const stove = grp(.9, .95, 0, cnt); box(.6, .02, .5, 0x333338, 0, 0, 0, stove); for (const sx of [-1, 1]) cyl(.1, .1, .01, 0x111111, sx * .15, .015, 0, stove);
  const pan = grp(.75, .97, .05, cnt); cyl(.13, .11, .04, 0x2a2a30, 0, .02, 0, pan); const hdl = box(.25, .02, .03, 0x2a2a30, -.25, .03, 0, pan); S.pan = pan;
  const fridge = grp(2.55, 0, -2.1, root); box(.8, 1.9, .7, 0xf4f8fc, 0, .95, 0, fridge, .05); box(.04, .5, .04, 0x9aa4b0, -.3, 1.2, .37, fridge);
  windowOn(root, -1.3, 1.6, -2.48, 1.2, .8, { sky: 0xbfe4ff, curtain: 0xffb0a0 });
  // стол со стульями
  table(root, -.2, .3, 1.5, .9, .75, 0xd8a868);
  const tc = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), M(0xffffff)); tc.rotation.x = -Math.PI / 2; tc.position.set(-.2, .785, .3); root.add(tc);
  chair(root, -.75, .3, Math.PI / 2); chair(root, .35, .3, -Math.PI / 2); chair(root, -.2, 1.05, Math.PI);
  const pl = plate(); pl.position.set(-.5, .79, .3); root.add(pl); const tst = toast(); tst.position.set(-.5, .8, .3); root.add(tst); S.toast = tst;
  const mg = mug(); mg.position.set(-.38, .79, .1); root.add(mg); S.mug = mg;
  const pl2 = plate(0xffe0a0); pl2.position.set(.1, .79, .35); root.add(pl2);
  // фрукты, банка, часы
  for (let i = 0; i < 3; i++) sph(.05, [0xff4a4a, 0xffa030, 0x8ad040][i], -.05 + i * .07, .83, .55, root);
  const ck = new THREE.Mesh(new THREE.CircleGeometry(.25, 32), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#e85a5a'; g.stroke(); g.lineCap = 'round'; g.strokeStyle = '#222'; g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 60); g.stroke(); g.beginPath(); g.moveTo(128, 128); g.lineTo(80, 150); g.stroke(); }) }));
  ck.position.set(-2.98, 2.0, -.5); ck.rotation.y = Math.PI / 2; root.add(ck);
  finish(root, .01);
  // ---------- актёры
  const hero = makeActor({ model: LOOK.hero, seed: 11,
    path: [[15.2, -2.7, 1.9], [16.0, -2.7, 1.9], [18.0, -1.5, 1.4], [31, -1.4, 1.35], [75, -1.6, 1.2], [90.6, -1.6, 1.2]],
    yaw: [[18, -2.6], [19, 2.6], [31, 2.6], [75, 2.4], [82.2, 2.4], [82.6, 0.35], [90.6, .35]],
    acts: [['shock', 19.9, 23.5, { w: .8 }], ['chew', 24.3, 26.1, {}], ['shrug', 27.7, 29.4, {}], ['scratch', 79.6, 81.8, {}], ['point', 82.6, 87.6, { up: 1.3 }], ['wink', 88, 89.6, {}]],
    look: [[18.5, 23.8, 'shadow'], [24.3, 26.0, 'mom'], [26.7, 30.6, 'mom'], [75, 82, 'shadow'], [82.4, 90.6, 'cam']],
    talk: [[27.7, 30.58], [82.46, 89.54]], face: [[18, { wide: .6, smile: 0 }], [20, { wide: 1, open: .4, smile: -.2 }], [24, { smile: .3 }], [27.7, { smile: .6, squint: .2 }], [31, {}], [79, { browIn: .7, smile: -.3 }], [82.3, { smile: .9 }]],
    hide: [[31.1, 74.9]] });
  const shadow = makeActor({ shadow: true, seed: 12, scale: 1.03,
    path: [[15, -.75, .3], [31, -.75, .3], [75, .6, -1.5], [78.3, .6, -1.5], [79.2, -.75, .3], [82, -.75, .3], [82.6, -.55, 1.3], [90.6, -.55, 1.3]],
    yaw: [[15, Math.PI / 2], [31, Math.PI / 2], [75, Math.PI], [78.3, Math.PI], [79.2, Math.PI / 2], [82, Math.PI / 2], [82.6, .2], [90.6, .2]],
    sit: [[15, 31, { y: .47, feet: 'floor' }], [79.4, 82.1, { y: .47, feet: 'floor' }]],
    acts: [['eat', 19.0, 26.6, {}], ['hips', 26.7, 27.6, { w: 0 }], ['wave', 28.3, 30.4, { L: true }], ['write', 75.2, 78.2, {}], ['eat', 79.6, 82.0, {}], ['point', 84.0, 87.6, { up: 1.2, L: true }], ['wave', 88.0, 90.4, { L: true }]],
    look: [[19, 23.8, 'hero'], [27.7, 30.6, 'hero'], [82.6, 90.6, 'cam']], hide: [[31.1, 74.9]] });
  const mom = makeActor({ model: LOOK.mom, scale: SC.adult, seed: 13,
    path: [[15, .9, -1.6], [24.0, .9, -1.6], [25.5, .3, -.6], [31, .3, -.6]], yaw: [[15, Math.PI], [24.2, Math.PI], [25.4, -.72], [31, -.72]],
    acts: [['write', 15.5, 23.8, { w: .7 }], ['hips', 26.0, 30.6, {}]],
    look: [[24.3, 31, 'hero']], talk: [[26.72, 27.7]], face: [[15, { smile: .5 }], [24.3, { browIn: .6, smile: 0 }], [27.7, { brow: .8, smile: .2 }]], hide: [[31.1, 1e9]] });
  const mom2 = makeActor({ model: LOOK.mom, scale: SC.adult, seed: 14, path: [[213, .9, -1.6], [216.5, .9, -1.6], [218.2, .2, -1.2], [223, .2, -1.2]], yaw: [[213, Math.PI], [216.4, Math.PI], [217, -1.0], [223, -1.0]],
    acts: [['write', 213.5, 216.2, { w: .6 }], ['give', 219.0, 221.0, {}], ['point', 221.2, 222.4, { up: 1.5, L: true }]], look: [[216.6, 223, 'shadow3']], talk: [[219.36, 221.86]],
    face: [[213, { browIn: .6, smile: -.2 }], [219.3, { brow: .8, wide: .5, smile: .3 }]], hide: [[0, 212.9]] });
  const shadow3 = makeActor({ shadow: true, seed: 15, scale: 1.03, path: [[213, -1.0, -.4], [221.4, -1.0, -.4], [222.0, -1.3, -1.9], [222.6, -1.3, -2.4]], yaw: [[213, 2.14], [221.3, 2.14], [221.6, Math.PI], [223, Math.PI]],
    y: [[221.7, 0], [222.0, .8], [222.4, 1.3]], acts: [['hips', 214, 218.6, { w: .5 }], ['reach', 219.4, 220.6, { up: 1.0, out: .7 }], ['nod', 220.6, 221.4, {}], ['leap', 221.6, 222.6, { fi: .1 }]],
    look: [[213.5, 221.4, 'mom2']], hide: [[0, 212.9], [222.5, 1e9]] });
  Object.assign(S.cast, { hero, shadow, mom, mom2, shadow3 });
  S.points = { cam: [0, 1.2, 4] };
  S.targets = { shadow: t => shadow.head(t), hero: t => hero.head(t), mom: t => mom.head(t), cam: t => [-1.1, 1.2, 4], mom2: t => mom2.head(t), shadow3: t => shadow3.head(t) };
  const sw1 = sandwich(); attach(mom2, 'R', sw1, [0, -.07, .05], [0, 0, 1.4]); const sw2 = sandwich(); attach(shadow3, 'R', sw2, [0, -.07, .05], [0, 0, 1.4]); S.sw1 = sw1; S.sw2 = sw2;
  // тост в руке тени
  const tHand = toast(); attach(shadow, 'R', tHand, [0, -.08, .03], [1.2, 0, 0]); S.tHand = tHand;
  S.light = t => t > 200 ? ({ ...DAY, bg: 0x2a1a30, sunDir: [-.5, .5, -.8], sunI: .9, sunC: 0xff9a60, hemi: [0xffc890, 0x6a4050, 1.1], rimI: .6, rimC: 0xff8a50 }) : ({ ...DAY, bg: 0xfdf0dc, hemi: [0xfff8ec, 0xd0a880, 1.55], sunDir: [.3, .9, .8] });
  S.update = (t) => {
    S.sw1.visible = t > 213 && t < 220.4; S.sw2.visible = t >= 220.4 && t < 223;
    const eaten = seg(t, 19.5, 25.5); S.toast.visible = t < 19.2; S.tHand.visible = (t > 19.2 && t < 26.0) || (t > 79.6 && t < 81.8); S.tHand.scale.setScalar(t < 31 ? Math.max(.05, 1 - eaten) : Math.max(.05, 1 - seg(t, 79.8, 81.6)));
    // тень жарит: сковородка подбрасывает тост
    const f = (t - 75.2) % 1.2; S.pan.position.y = .97 + (t > 75.2 && t < 78.2 ? .05 * Math.max(0, Math.sin(f * 5)) : 0);
    S.camPos = E.cam.position.toArray();
  };
  return S;
}

// ---------------- ЧЕРДАК ----------------
export function setAttic(E) {
  const root = grp(); stage(root); const S = { root, cast: {}, targets: {} };
  const wood = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#a8784a'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(60,30,10,.35)'; g.lineWidth = 3; for (let y = 0; y < H; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } }, [4, 2]);
  const R = room(root, { w: 6, d: 5, h: 2.6, wallTex: wood, floor: 0x9a6a40, ceil: 0x7a5030 });
  // скаты крыши (балки)
  for (let i = -2; i <= 2; i++) { box(.14, .14, 5, 0x6a4020, i * 1.3, 2.45, 0, root); }
  for (const sx of [-1, 1]) { const r = box(6, .1, 3.2, 0x7a5030, 0, 2.1, sx * 1.9, root); r.rotation.x = sx * .55; }
  // круглое окно — луч заката
  const win = grp(0, 1.65, -2.48, root); const g0 = new THREE.Mesh(new THREE.CircleGeometry(.45, 32), new THREE.MeshBasicMaterial({ color: 0xffb070 })); win.add(g0); const fr = mesh(new THREE.TorusGeometry(.47, .05, 8, 32), 0xffffff, 0, 0, .02, win);
  box(.05, .9, .05, 0xffffff, 0, 0, .03, win); box(.9, .05, .05, 0xffffff, 0, 0, .03, win);
  const ray = new THREE.Mesh(new THREE.CylinderGeometry(.45, .9, 4.2, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xffc890, transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  ray.position.set(.2, 1.0, -.6); ray.rotation.x = Math.PI / 2 - .45; ray.userData.noInk = true; root.add(ray); S.ray = ray;
  // сундук, коробки, старьё
  const trunk = grp(-.2, 0, -1.1, root); box(1.1, .55, .6, 0x7a3a1a, 0, .28, 0, trunk, .04); for (const sx of [-1, 1]) box(.06, .58, .62, 0xc8a040, sx * .4, .29, 0, trunk);
  const lid = grp(0, .56, -.3, trunk); box(1.1, .12, .6, 0x6a3018, 0, .06, .3, lid, .04); S.lid = lid;
  for (let i = 0; i < 5; i++) box(.5 + (i % 2) * .2, .4 + (i % 3) * .15, .5, [0xc8a070, 0xb89060, 0xd8b080][i % 3], -2.3 + i * .35, .25 + (i % 3) * .07, -1.9 + (i % 2) * .4, root, .02);
  const rock = grp(2.0, 0, -1.3, root); box(.6, .06, .6, 0x8a5a3a, 0, .45, 0, rock); box(.6, .8, .06, 0x8a5a3a, 0, .8, -.3, rock); for (const sx of [-1, 1]) { const rk = box(.05, .05, .9, 0x6a4020, sx * .3, .05, 0, rock); }
  const mirror = grp(2.6, 0, .2, root); box(.6, 1.6, .06, 0xd0a060, 0, .9, 0, mirror); const mg = new THREE.Mesh(new THREE.PlaneGeometry(.5, 1.4), new THREE.MeshBasicMaterial({ color: 0x9ab8d0 })); mg.position.set(0, .9, .04); mirror.add(mg); mirror.rotation.y = -.8;
  // плюшевый мишка — его поднимает Тень (правило 2)
  const bear = grp(1.2, 0, .3, root); sph(.13, 0xb07a4a, 0, .13, 0, bear); sph(.1, 0xb07a4a, 0, .3, 0, bear); for (const sx of [-1, 1]) sph(.04, 0xb07a4a, sx * .08, .38, 0, bear); S.bear = bear;
  // пыль в луче
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 600 }, (_, i) => [(Math.sin(i * 12.9) * .5 + .5) * 2 - .8, (Math.sin(i * 7.7) * .5 + .5) * 2, (Math.sin(i * 3.1) * .5 + .5) * 3 - 2][i % 3]), 3)),
    new THREE.PointsMaterial({ color: 0xffe0b0, size: .018, transparent: true, opacity: .8, depthWrite: false })); root.add(dust); S.dust = dust;
  finish(root, .01);
  // ---------- актёры
  const hero = makeActor({ model: LOOK.hero, seed: 21,
    path: [[31, -1.8, 1.2], [33.0, -.35, -.35], [43, -.35, -.35], [44, -.4, .4], [75, -.4, .4]],
    yaw: [[31, 2.4], [33, Math.PI], [40, Math.PI], [40.6, 0], [43.5, .3], [44.5, .5], [52, .5], [53.4, .6], [75, .6]],
    acts: [['reach', 33.2, 35.6, { up: .9, out: .2 }], ['flash', 35.6, 40.4, { L: false }], ['flash', 40.6, 43.3, { L: false }], ['surprise', 44.0, 46.4, {}],
      ['point', 53.4, 56.2, { up: .8 }], ['flash', 58.3, 66.4, {}], ['point', 67.0, 70.0, { up: 1.6 }], ['shrug', 72.3, 74.0, {}]],
    look: [[31, 33.3, [-.2, .5, -1.1]], [33.3, 40.4, 'lamp'], [40.6, 43.2, 'lampFace'], [44, 53, 'shadow'], [53.4, 66.4, 'shadow'], [67, 71, [0, 1.65, -2.5]], [71, 75, 'shadow']],
    face: [[31, { smile: .3, wide: .3 }], [33.5, { wide: .7, open: .3, smile: .5 }], [37, { squint: .5, smile: .1, lookY: -.3 }], [40.6, { smile: .9, squint: .4 }], [43.2, { blink: 1 }], [43.6, { wide: 1, open: .5, smile: -.2 }], [46.5, { smile: .8, wide: .5 }], [58, { smile: .7 }], [67, { browIn: .5, smile: 0 }], [72, { smile: .4 }]] });
  const shadow = makeActor({ shadow: true, seed: 22, scale: 1.05,
    path: [[43, -.4, .6], [47.0, -.4, 1.2], [53, .2, 1.3], [57, .2, 1.3], [62, .75, .55], [66.2, .9, 1.2], [75, .9, 1.2]],
    yaw: [[43, Math.PI], [47, -2.6], [53, -2.4], [57, -2.4], [62.5, -2.4], [66, -2.6], [75, -2.6]],
    acts: [['wave', 46.9, 48.4, {}], ['freeze', 53.6, 55.0, {}], ['point', 54.2, 57.6, { up: 2.4, out: .1 }], ['carry', 63.1, 66.3, {}], ['point', 70.2, 74.2, { up: .2, out: .4 }]],
    look: [[46.8, 53, 'hero'], [57, 58.3, 'hero'], [70, 75, 'hero']], hide: [[0, 43.75], [60.4, 61.6]],
    post: (X, t) => { // отклеивается от пола, как наклейка: сначала лежит плоско, потом встаёт
      const u = smooth(seg(t, 44.0, 46.3)); const r = X.A.root; if (u < 1) { r.rotation.x = -Math.PI / 2 * (1 - u); r.scale.y = X.k * (.05 + .95 * u); } } });
  Object.assign(S.cast, { hero, shadow });
  S.targets = { shadow: t => shadow.head(t), hero: t => hero.head(t), lamp: t => { const h = hero.last; return h ? [h.x + Math.sin(h.yaw) * .35, .95, h.z + Math.cos(h.yaw) * .35] : [0, 1, 0]; }, lampFace: t => [-.35, 1.0, .2] };
  // фонарик в руке, бирка
  const fl = flashlight(); const flG = attach(hero, 'R', fl, [0, -.07, .03], [-1.5, 0, 0]); S.fl = fl; S.flG = flG;
  const bm = beam(3.0, .55); fl.add(bm); bm.position.z = .13; S.bm = bm;
  const tag = label('Ne jamais l\u2019allumer\nsur quelqu\u2019un.', .14, .08, { bg: '#f4e2b0', fg: '#5a2a10', size: 60 }); 
  const tagT = canvasTex(512, 300, (g, W, H) => { g.fillStyle = '#f2dca6'; g.fillRect(0, 0, W, H); g.strokeStyle = '#8a5a2a'; g.lineWidth = 8; g.strokeRect(8, 8, W - 16, H - 16); g.fillStyle = '#5a2a10'; g.font = 'italic bold 54px Georgia, serif'; g.textAlign = 'center'; g.fillText('Ne jamais l\u2019allumer', W / 2, 125); g.fillText('sur quelqu\u2019un.', W / 2, 200); });
  const tg = new THREE.Mesh(new THREE.PlaneGeometry(.12, .07), new THREE.MeshBasicMaterial({ map: tagT, side: THREE.DoubleSide })); tg.position.set(.03, -.04, 0); tg.rotation.y = -Math.PI / 2; fl.add(tg); S.tag = tg;
  // свечение «Клик»
  const glow = new THREE.PointLight(0xfff0c0, 0, 6, 1.5); root.add(glow); S.glow = glow;
  const warm = new THREE.PointLight(0xffa860, 1.6, 7, 1.4); warm.position.set(.2, 1.6, -1.8); root.add(warm);
  S.light = t => ({ bg: 0x7a5a48, sunDir: [-.15, .6, 1.0], sunI: 2.3 * (1 - .4 * seg(t, 66, 74)), sunC: 0xffb070, hemi: [0xffe0c0, 0xa07050, 1.4 - .5 * seg(t, 60.5, 61.5) * (1 - seg(t, 61.5, 62))], rimI: .5, rimC: 0xffa060, exp: 1.45, shadowW: 5 });
  S.update = t => {
    S.lid.rotation.x = -1.9 * smooth(seg(t, 32.2, 33.2));
    const on = (t > 43.08 && t < 60.4) || (t > 61.6 && t < 75);
    S.bm.visible = on; S.fl.userData.lens.material.color.set(on ? 0xfff2b0 : 0x6a5a40);
    // фонарик в руке только после того, как достала из сундука
    S.fl.parent.visible = t > 34.6; S.tag.visible = t < 43;
    const hp = hero.hand('R'); S.glow.position.copy(hp); S.glow.intensity = on ? 1.1 : 0; if (t > 43.08 && t < 43.5) S.glow.intensity = 10 * (1 - seg(t, 43.08, 43.5)) + 2.5;
    // мишка: в руках тени 63.1–66.3
    if (t > 63.1 && t < 66.4) { const v = shadow.hand('R'); const v2 = shadow.hand('L'); S.bear.position.set((v.x + v2.x) / 2, (v.y + v2.y) / 2 - .2, (v.z + v2.z) / 2); } else if (t >= 66.4) S.bear.position.set(1.0, 0, 1.3); else S.bear.position.set(1.2, 0, .3);
    S.dust.rotation.y = t * .02; S.dust.position.y = Math.sin(t * .3) * .05;
    S.ray.material.opacity = .12 * (1 - .7 * seg(t, 66, 74));
  };
  return S;
}
