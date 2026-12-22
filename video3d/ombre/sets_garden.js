// Сад Папи: шезлонг, медная лампа, тени собаки и кошки гоняются по газону.
import * as THREE from 'three';
import { makeActor, attach, stage } from './act.js';
import { LOOK, SC } from './cast.js';
import { grp, box, cyl, sph, mesh, finish, canvasTex, tree, bush, dog, cat, flashlight, M } from './kit.js';
import { seg, smooth } from '../part2/pose.js';

const darkM = new THREE.MeshBasicMaterial({ color: 0x1a1226, transparent: true, opacity: .8, depthWrite: false });
function flatShadow(obj) { obj.traverse(m => { if (m.material && m.material.side === THREE.BackSide) m.visible = false; }); obj.traverse(m => { if (m.isMesh) { m.material = darkM; m.castShadow = false; m.userData.noInk = true; } }); return obj; }

export function setGarden(E) {
  const root = grp(); stage(root); const S = { root, cast: {}, targets: {} };
  const grassT = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#62b84e'; g.fillRect(0, 0, W, H); for (let i = 0; i < 700; i++) { g.fillStyle = Math.random() > .5 ? '#56aa44' : '#70c45a'; g.fillRect(Math.random() * W, Math.random() * H, 2, 4); } }, [12, 12]);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshToonMaterial({ map: grassT })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; root.add(gr);
  // дом сзади с террасой
  const h = grp(0, 0, -5, root); box(10, 3.6, .4, 0xf2c9a0, 0, 1.8, 0, h); const rf = box(10.6, .3, 2.0, 0x7a3f3a, 0, 3.75, .7, h); rf.rotation.x = .25;
  box(1.0, 2.1, .1, 0x8a3b4a, -1.5, 1.05, .22, h); for (const x of [1.2, 3.4]) { box(1.2, 1.1, .08, 0xffffff, x, 1.8, .24, h); box(1.0, .9, .06, 0x9fd0ff, x, 1.8, .28, h); }
  box(4, .15, 2.4, 0xc89a68, -1, .07, 1.3, h);
  // забор и сосед
  for (let x = -8; x <= 8; x += .22) box(.1, .9, .03, 0xffffff, x, .45, 4.5, root);
  box(16.4, .06, .04, 0xffffff, 0, .3, 4.48, root); box(16.4, .06, .04, 0xffffff, 0, .7, 4.48, root);
  for (const [x, z, s] of [[-6, -2, 1.3], [6.5, -1, 1.4], [-7, 3, 1.1], [7, 3.5, 1.2]]) tree(root, x, z, s);
  for (const [x, z] of [[-4, -3.6], [4.5, -3.6], [-3, 3.8], [3, 3.9]]) bush(root, x, z, 1.0, 0x4fa040);
  // шезлонг
  const dc = grp(-.6, 0, -1.2, root); dc.rotation.y = .35; const fr = 0x8a5a30;
  box(.62, .04, 1.1, 0x3a8ad8, 0, .32, 0, dc); const bk = box(.62, .04, .8, 0x3a8ad8, 0, .62, -.78, dc); bk.rotation.x = .9; for (const sx of [-.3, .3]) { cyl(.02, .02, .4, fr, sx, .16, .45, dc); cyl(.02, .02, .7, fr, sx, .3, -.6, dc); }
  // столик с лимонадом
  const tb = grp(.5, 0, -1.6, root); cyl(.3, .3, .03, 0xffffff, 0, .55, 0, tb); cyl(.03, .03, .55, 0xffffff, 0, .27, 0, tb); cyl(.05, .04, .14, 0xfff07a, 0, .63, 0, tb);
  finish(root, .015);
  // ---------- Папи в шезлонге
  const papi = makeActor({ model: LOOK.papi, scale: SC.adult, seed: 141, path: [[584, -.6, -1.25], [600.7, -.6, -1.25]], yaw: [[584, .35], [600.7, .35]], sit: [[584, 600.7, { y: .4, kick: .1 }]],
    acts: [['carry', 584, 600.7, { w: .5 }], ['laugh', 591.5, 593.4, { w: .6 }], ['shrug', 597.0, 598.4, {}], ['explain', 598.3, 600.4, { w: .5 }]],
    look: [[586.4, 589, 'hero'], [589.1, 593.5, 'shDog'], [595.9, 600.7, 'hero']], talk: [[598.3, 600.34]],
    face: [[584, { smile: .5, blink: .7 }], [586.4, { smile: .6 }], [589.1, { smile: .9, squint: .4 }], [595.9, { smile: .4, brow: .5 }], [597, { smile: .7, brow: .9 }], [598.3, { smile: 1, squint: .5 }]] });
  const fl = flashlight(); attach(papi, 'R', fl, [0, -.06, .04], [-1.5, 0, 0]); fl.scale.setScalar(1.2);
  const hero = makeActor({ model: LOOK.heroPack, seed: 142, path: [[584.9, -3.4, -3.6], [586.4, -2.0, -.8], [600.7, -2.0, -.8]], yaw: [[584.9, .5], [586.4, 1.2], [589, 1.2], [589.3, 2.2], [593.6, 2.2], [593.9, 1.4], [600.7, 1.4]],
    acts: [['wave', 586.4, 587.8, {}], ['surprise', 589.2, 591, { w: .6 }], ['laugh', 598.5, 600.6, { w: .7 }]],
    look: [[586.4, 589, 'papi'], [589.2, 593.6, 'shDog'], [593.7, 600.7, 'papi']], face: [[584.9, { smile: .5 }], [589.2, { wide: .8, smile: .6 }], [593.8, { wide: .6, smile: .2, browIn: .3 }], [598.4, { smile: 1, squint: .5 }]] });
  Object.assign(S.cast, { papi, hero });
  // настоящие Бискотт (спит) и кот соседа (на заборе)
  const dg = dog(); dg.position.set(.3, 0, -.3); dg.rotation.y = -1; root.add(dg); S.dg = dg;
  const ct = cat(); ct.position.set(2.5, .95, 4.5); ct.rotation.y = -1.57; root.add(ct); S.ct = ct;
  // их тени на газоне
  const sd = flatShadow(dog()); sd.scale.set(1.8, .02, 3.0); root.add(sd); S.sd = sd;
  const sc = flatShadow(cat()); sc.scale.set(1.8, .02, 3.0); root.add(sc); S.sc = sc;
  const run = t => { const a = (t - 589.1) * 1.9; return { c: [1.2 + 2.2 * Math.cos(a), .9 + 1.6 * Math.sin(a)], d: [1.2 + 2.2 * Math.cos(a - .7), .9 + 1.6 * Math.sin(a - .7)], a }; };
  S.targets = { hero: t => hero.head(t), papi: t => papi.head(t), shDog: t => { const r = run(t); return [r.d[0], .2, r.d[1]]; } };
  S.light = t => ({ sky: [0x4a7ad0, 0xffb07a, 0xffe0b0], fog: [0xffd0a0, 40, 120], sunDir: [.8, .45, .4], sunI: 1.9, sunC: 0xffc080, sunCol: 0xffa050, hemi: [0xffe0c0, 0x6ab050, 1.25], shadowW: 10 });
  S.update = t => {
    S.dg.userData.update(t, 0, 0); S.dg.position.y = -.12; S.dg.scale.y = .8; // спит, свернувшись
    const r = run(t); const on = t > 589.0;
    S.sd.visible = S.sc.visible = on; if (on) { S.sc.position.set(r.c[0], .02, r.c[1]); S.sd.position.set(r.d[0], .02, r.d[1]); S.sc.rotation.y = -r.a; S.sd.rotation.y = -r.a + .7; S.sd.userData.update(t, 3, t % 1 < .3 ? 1 : 0); }
  };
  return S;
}
