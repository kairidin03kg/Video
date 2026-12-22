// Улица + школьный автобус (снаружи и внутри). Автобус стоит на месте, при езде движется мир.
import * as THREE from 'three';
import { makeActor, flatten, attach, stage } from './act.js';
import { LOOK, KIDLOOKS, SC } from './cast.js';
import { grp, box, cyl, sph, mesh, finish, lampPost, car, sandwich, note, beam, canvasTex, M, B, tree, bush } from './kit.js';
import { makeWorld, ROADY } from '../part2/world2.js';
import { makeBus2, BUS } from '../part2/bus2.js';
import { cl, smooth, seg } from '../part2/pose.js';

export const BUSZ = -.4 - .17 - BUS.Wd / 2; const HW = BUS.Wd / 2; export const FLY = ROADY + BUS.FLOOR;
export const bw = (x, y, z) => [x, ROADY + y, BUSZ + z]; // точка в осях автобуса → мир
export const SEAT = (row, side, pos) => { const x = -BUS.L / 2 + .75 + row * .84 - .04; const zc = side * (HW - .5); return [x, BUSZ + zc + side * (pos === 'win' ? .22 : -.22)]; };
const DAYL = { sky: [0x3d8fe6, 0x7dc0ff, 0xd8efff], fog: [0xcfe8ff, 60, 260], sunDir: [.45, .7, .55], sunI: 2.4, hemi: [0xcfe6ff, 0x86c860, 1.05], shadowW: 12 };
const NIGHTL = { sky: [0x2a2a6a, 0x4a4a9a, 0x6a62b0], stars: 1, fog: [0x4a4a8a, 20, 140], sunDir: [-.3, .8, .4], sunI: .45, sunC: 0x8090e0, sunCol: 0x000000, hemi: [0x6a7ac8, 0x2a2a48, 1.0], rimI: .7, rimC: 0x8090f0, exp: 1.15, shadowW: 12 };

// автобус: положение мира (смещение) по времени
function busDrive(t) { const seg1 = (a, b, v) => { if (t <= a) return 0; const d = Math.min(t, b) - a; const acc = 2.5; const ta = v / acc; return d < ta ? .5 * acc * d * d : .5 * acc * ta * ta + v * (d - ta); };
  if (t < 200) return seg1(119.3, 144.5, 7); if (t > 560) { let d = 0; for (let x = 560; x < t; x += .05) d += .05 * 6 * Math.min(1, (x - 560) / 2) * Math.max(0, 1 - Math.max(0, x - 576.5) / 2.6); return d; } if (t > 1e9) { const s = seg1(560, 580.2, 6); const stop = t > 579.0 ? (t - 579.0) : 0; return s - (stop > 0 ? 3 * Math.min(stop, 1.2) ** 2 / 2 * 0 : 0); } return 0; }
const busV = t => (busDrive(t + .05) - busDrive(t - .05)) / .1;

export function setStreet(E) {
  const root = grp(); stage(root); const S = { root, cast: {}, targets: {} };
  // ---------- мир (сдвигается при езде)
  const wg = grp(0, 0, 0, root); const world = makeWorld(wg, {}); world.sky.visible = false; world.clouds.forEach(c => c.visible = false);
  for (let x = -60, i = 0; x < 240; x += 12 + (i * 37 % 5), i++) { world.house(x, 14.5 + (i % 2) * 1.2, Math.PI, i); world.house(x + 6.5, -20 - (i % 3) * .8, 0, i + 2); }
  for (let x = -60, i = 0; x < 240; x += 7 + (i * 13 % 5), i++) { world.tree(x + 2, 8.5 + (i % 3) * 1.6, .85 + (i % 4) * .1); world.tree(x + 5.5, -12.5 - (i % 2) * 2, .9 + (i % 3) * .1); }
  const fg = []; for (let x = -60; x < 240; x += 15) fg.push([x, x + 1.4]); world.fence(6.5, -60, 240, fg); world.fence(-11, -60, 240, fg);
  const lamps = []; for (let x = -55; x < 240; x += 11) { const l = lampPost(wg, x, 1.05, Math.PI); lamps.push(l); }
  // фонари ночью: световые конусы
  const cones = lamps.map(l => { const c = beam(4.1, 1.6, 0xfff0b0, .13); c.rotation.x = Math.PI / 2; c.position.set(0, 4.15, .85); l.add(c); return c; });
  // магазин с витриной (вторник: прыжок в витрину) и машина с фарами
  const shop = grp(16, 0, 4.0, wg); box(7, 3.6, 3, 0xf0d0a0, 0, 1.8, 0, shop); box(7.3, .3, 3.3, 0xd85a4a, 0, 3.7, 0, shop);
  const vitT = canvasTex(512, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#bfe8ff'); gr.addColorStop(1, '#7fb8e0'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.moveTo(60, 0); g.lineTo(140, 0); g.lineTo(40, H); g.lineTo(-40, H); g.fill(); g.fillStyle = '#ff6a8a'; g.fillRect(300, 150, 60, 80); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(420, 190, 40, 0, 7); g.fill(); });
  const vit = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.0), new THREE.MeshBasicMaterial({ map: vitT })); vit.position.set(-.6, 1.4, -1.52); vit.rotation.y = Math.PI; shop.add(vit);
  const signT = canvasTex(512, 128, (g, W, H) => { g.fillStyle = '#d85a4a'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.font = 'bold 84px Arial'; g.textAlign = 'center'; g.fillText('JOUETS', W / 2, 95); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(3, .7), new THREE.MeshBasicMaterial({ map: signT })); sg.position.set(0, 3.0, -1.53); sg.rotation.y = Math.PI; shop.add(sg);
  finish(shop, .02);
  const cr = car(0x3a8ad8); cr.position.set(24, ROADY, -1.6); cr.rotation.y = -Math.PI / 2; wg.add(cr); S.car = cr;
  const crB = []; for (let i = 0; i < 6; i++) { const c = car([0xe85a5a, 0xffd23a, 0x6ad06a, 0xf0f0f0, 0x8a62f0, 0xff9a40][i]); c.position.set(40 + i * 23, ROADY, -5.3); c.rotation.y = Math.PI / 2; wg.add(c); crB.push(c); }
  // ---------- автобус
  const bus = makeBus2({ text: { kids: 'ENFANTS', bus: 'TRANSPORT SCOLAIRE', stop: 'STOP', plate: 'AB-123-CD' } }); root.add(bus.root); bus.root.position.set(0, ROADY, BUSZ); S.bus = bus;
  const sandW = sandwich(); sandW.position.set(BUS.L / 2 - .58, BUS.FLOOR + 1.04, -.6); sandW.rotation.y = Math.PI / 2; bus.body.add(sandW); S.sandW = sandW;
  const nt = note('Bon appétit, papa\n- ton ombre préférée', .22, .14); nt.position.set(BUS.L / 2 - .45, BUS.FLOOR + 1.12, -.6); nt.rotation.y = Math.PI / 2; nt.rotation.x = .3; bus.body.add(nt); S.note = nt;
  // свет в салоне
  const inL = new THREE.PointLight(0xfff4e0, 0, 7, 1.2); inL.position.set(...bw(-1, 2.2, 0)); root.add(inL); const inL2 = new THREE.PointLight(0xfff4e0, 0, 7, 1.2); inL2.position.set(...bw(2.5, 2.2, 0)); root.add(inL2);

  // ---------- люди
  const DOOR = bw(BUS.doorX, 0, HW); // мир: x 3.72, z −0.57
  const hero = makeActor({ model: LOOK.heroPack, seed: 31,
    path: [[94, -15.5, .8], [101.0, -15.5, .8], [108.4, -15.5, .8], [116.6, DOOR[0] - .3, .2], [117.6, DOOR[0], -.25], [118.6, DOOR[0], -.42], [119.4, DOOR[0], -.42]],
    yaw: [[94, 1.2], [101, 1.2], [101.4, 1.57], [116.6, 1.57], [117.6, 3.1], [119, 3.1]],
    y: [[117.5, 0], [118.3, .2], [118.8, .3]],
    acts: [['crouch', 96.0, 100.6, {}], ['tap', 96.2, 100.4, { ts: [96.6, 97.3, 98, 98.7, 99.4, 100.1] }], ['wave', 101.1, 102.8, {}], ['open', 101.2, 102.4, { w: .3 }]],
    look: [[94, 100.5, [-15.3, 0, 1.3]], [100.6, 108.4, [3.7, 1.2, -.6]], [116.5, 119, [3.7, 1.4, -1.3]]],
    talk: [[101.14, 101.82]], face: [[94, { smile: .2, browIn: .3 }], [100.6, { wide: 1, open: .6, brow: 1 }], [103, { smile: .3, wide: .4 }], [116, { smile: .9 }]],
    hide: [[0, 93.5], [119.3, 1e9]] });
  const shadow = makeActor({ shadow: true, seed: 32, scale: 1.05, linear: true,
    path: [[102.5, -15.2, .6], [102.68, -15.2, .6], [105.3, DOOR[0] - .7, -.2], [105.7, DOOR[0] - .1, -.45], [106.2, DOOR[0], -.5], [118.3, DOOR[0], -.5], [118.8, DOOR[0] + .2, -.9]],
    yaw: [[102.5, 1.57], [105.6, 1.57], [106.2, 0], [118, 0]],
    y: [[105.5, 0], [105.75, .45], [106.0, .28], [118, .28]],
    acts: [['leap', 105.45, 105.95, { fi: .1, fo: .1 }], ['hips', 106.4, 113.4, {}], ['wave', 118.0, 119.0, { L: true }]],
    look: [[106.3, 113, [3.7, 1.6, -.6]], [113.5, 118, 'dad']],
    hide: [[0, 102.5], [119.0, 1e9]] });
  const dad = makeActor({ model: LOOK.dad, scale: SC.adult, seed: 33, floor: FLY + .02,
    path: [[0, ...[BUS.L / 2 - 1.0, BUSZ - .6]], [999, BUS.L / 2 - 1.0, BUSZ - .6]], yaw: [[0, Math.PI / 2], [999, Math.PI / 2]],
    sit: [[0, 999, { y: .44, feet: 'floor' }]],
    acts: [['drive', 0, 999, {}], ['tap', 113.4, 115.3, { ts: [113.8, 114.3, 114.8] }], ['scratch', 115.6, 117.6, { w: .7 }], ['nod', 580.4, 581.6, {}]],
    look: [[90, 96, [DOOR[0], 1.3, 1.2]], [106, 113, [DOOR[0], .9, -.5]], [115.6, 118.6, [DOOR[0], .9, -.5]], [234.5, 242.5, [BUS.L / 2 - .5, 1.6, BUSZ - .6]], [578.3, 581.4, [BUS.L / 2 - .2, 2.4, BUSZ - .9]]],
    talk: [[115.68, 117.48]], face: [[0, { smile: .5 }], [113.4, { browIn: .7, smile: -.1 }], [118.3, { smile: .8 }], [236, { wide: .7, smile: .3 }], [239, { smile: 1, squint: .3 }], [578, { smile: .9 }]],
    hide: [[144.6, 233.8], [242.6, 566.5]] });
  // внутри: Тучка идёт по проходу и садится (ряд 3, проход, справа)
  const hs = SEAT(3, 1, 'aisle'), is = SEAT(4, 1, 'win'), hs2 = SEAT(3, 1, 'aisle'), is2 = SEAT(3, 1, 'win');
  const heroIn = makeActor({ model: LOOK.heroPack, seed: 34, floor: FLY,
    path: [[118.9, DOOR[0] - .1, BUSZ + .45], [119.6, DOOR[0] - .5, BUSZ + .1], [121.6, hs[0] + .1, BUSZ + .05], [122.3, hs[0], hs[1]], [144.6, hs[0], hs[1]], [566, hs2[0], hs2[1]], [585, hs2[0], hs2[1]]],
    yaw: [[121.6, Math.PI / 2], [122.3, Math.PI / 2], [144.6, Math.PI / 2], [566, Math.PI / 2], [585, Math.PI / 2]],
    sit: [[122.3, 144.6, { y: .43 }], [566, 585, { y: .43 }]],
    acts: [['wave', 119.8, 121.0, { w: .6 }], ['giggle', 135.8, 137.5, { w: .7 }], ['sigh', 572.3, 573.6, {}], ['point', 576.0, 577.9, { up: 2.2, out: .5 }]],
    look: [[122.4, 133, 'ines'], [133, 137.5, 'shadowIn'], [137.6, 144, 'ines'], [567, 576, 'ines2'], [576, 578, [hs2[0] + 2, 2.5, hs2[1] + 1.5]], [578.2, 581.5, [BUS.L / 2 - .3, 2.4, BUSZ - .9]], [581.5, 585, 'ines2']],
    talk: [[575.84, 577.94]], face: [[118.9, { smile: .9 }], [126, { smile: .1, browIn: .3 }], [130, { smile: -.2, browIn: .6 }], [133, { smile: .7, squint: .3 }], [139, { smile: .8 }], [567, { smile: .4 }], [572.4, { smile: .1 }], [575.8, { smile: 1 }]],
    hide: [[0, 118.85], [144.7, 565.8]] });
  const ines = makeActor({ model: LOOK.ines, scale: SC.ines, seed: 35, floor: FLY,
    path: [[110, is[0], is[1]], [145, is[0], is[1]], [566, is2[0], is2[1]], [585, is2[0], is2[1]]], yaw: [[110, Math.PI / 2], [145, Math.PI / 2], [566, Math.PI / 2], [585, Math.PI / 2]],
    sit: [[110, 145, { y: .43 }], [566, 585, { y: .43 }]],
    acts: [['carry', 119, 140.7, { w: .8 }], ['hips', 126.3, 129.6, { w: .3 }], ['fear', 140.8, 144.6, { w: .5 }], ['giggle', 573.4, 574.4, {}]],
    look: [[121, 128, [is[0] + 1, .9, is[1]]], [128.0, 132.6, 'heroIn'], [137.8, 139.0, [is[0] - 1.2, 1.4, is[1] - .3]], [139.0, 140.6, [is[0] - 1.2, 1.4, is[1] + .3]], [567, 575.6, 'heroIn2'], [576, 584, 'heroIn2']],
    talk: [[130.18, 132.36], [570.42, 572.38], [574.46, 575.52]],
    face: [[110, { smile: .6 }], [128, { smile: .8, squint: .4, brow: .4 }], [133, { smile: .5 }], [137.9, { wide: 1, open: .4, smile: -.3 }], [140.7, { wide: .8, smile: -.4, browIn: .7 }], [567, { smile: .7 }], [573.4, { smile: 1 }]],
    hide: [[145.1, 565.8]] });
  const shadowIn = makeActor({ shadow: true, seed: 36, scale: 1.0, floor: FLY,
    path: [[121, hs[0] - .6, BUSZ + .05], [132.6, hs[0] - .6, BUSZ + .05], [133.6, is[0] - .5, BUSZ + .15], [137.4, is[0] - .5, BUSZ + .15], [138.2, hs[0] - .75, BUSZ - .1], [145, hs[0] - .75, BUSZ - .1]],
    yaw: [[121, Math.PI / 2], [132.6, Math.PI / 2], [133.6, 1.2], [137.4, 1.2], [138.2, Math.PI / 2], [145, Math.PI / 2]],
    acts: [['crouch', 133.6, 135.3, { w: .4 }], ['reach', 135.4, 137.3, { up: 1.6, out: .5, L: true }], ['freeze', 138.0, 141, {}], ['laugh', 141.2, 144.4, { w: .7 }]],
    look: [[121, 133, 'ines'], [133.6, 137.4, 'ines']], hide: [[0, 120.9], [145, 1e9]] });
  // дети в автобусе
  const KS = [[7, 1, 'win'], [6, -1, 'aisle'], [5, 1, 'aisle'], [4, -1, 'win'], [5, -1, 'win'], [2, 1, 'win'], [2, -1, 'aisle'], [6, 1, 'win'], [1, -1, 'win'], [0, 1, 'win']];
  const kids = KS.map((s, i) => { const [x, z] = SEAT(...s); return makeActor({ model: KIDLOOKS[i], scale: SC.kid, seed: 40 + i, floor: FLY, path: [[0, x, z], [999, x, z]], yaw: [[0, Math.PI / 2], [999, Math.PI / 2]], sit: [[0, 999, { y: .43 }]],
    acts: [['laugh', 167, 170, {}], ['wave', 120 + i * .3, 121.2 + i * .3, { w: i % 3 ? 0 : 1 }], ['giggle', 136 + i * .1, 137.5, { w: i % 2 }]],
    look: [[119.5, 122.5, 'heroIn'], [133, 137.5, 'shadowIn']], face: [[0, { smile: .5 }]], hide: [[145, 565.5]] }); });
  Object.assign(S.cast, { hero, shadow, dad, heroIn, ines, shadowIn }); kids.forEach((k, i) => S.cast['kid' + i] = k);
  S.targets = { dad: t => dad.head(t), ines: t => ines.head(t), heroIn: t => heroIn.head(t), ines2: t => ines.head(t), heroIn2: t => heroIn.head(t), shadowIn: t => shadowIn.head(t) };
  // ---------- ночь: Тень летит от фонаря к фонарю с бутербродом (222–234)
  const lx = i => -55 + 11 * i; const top = (i) => [lx(i), 4.35, 1.05 - .85];
  const hops = []; { let t = 223.9; for (let i = 7; i <= 15; i++) { hops.push([t, ...top(i)]); t += i < 10 ? 1.4 : .95; } }
  const fly = makeActor({ shadow: true, seed: 37, scale: 1.0, linear: true,
    path: hops.map(h => [h[0], h[1], h[3]]), yaw: [[222, 1.57], [240, 1.57]], y: hops.flatMap((h, i) => i < hops.length - 1 ? [[h[0], 4.3], [(h[0] + hops[i + 1][0]) / 2, 6.2]] : [[h[0], 4.3]]),
    acts: [['leap', 222, 234, { fi: .05 }]], hide: [[0, 222.0], [234.3, 1e9]], post: X => X.A.root.scale.setScalar(1.5) });
  S.cast.fly = fly;
  const sandF = sandwich(); attach(fly, 'R', sandF, [0, -.08, .04], [0, 0, 1.4]);
  // ---------- вторник днём: прыжок из солнечного пятна в витрину, потом в фару
  const hop2 = makeActor({ shadow: true, seed: 38, scale: 1.0, linear: true,
    path: [[204, 14, 1.3], [206.6, 14, 1.3], [207.4, 15.4, 2.4], [209.0, 15.4, 2.45], [210.0, 15.4, 2.45], [211.2, 23.0, -.2], [213.2, 23.0, -.2]],
    yaw: [[204, 0], [206.5, .8], [207.4, Math.PI], [210, Math.PI], [210.6, -1.4], [213, -1.4]],
    y: [[206.6, 0], [207.0, 1.0], [207.4, .3], [210.0, .3], [210.6, 1.8], [211.2, .2], [213, .2]],
    acts: [['wave', 204.3, 205.8, {}], ['leap', 206.6, 207.3, { fi: .1, fo: .1 }], ['hips', 207.8, 209.8, {}], ['leap', 210.0, 211.1, { fi: .1, fo: .1 }]],
    hide: [[0, 203.6], [213.3, 1e9]], post: (X, t) => { if (t > 207.3 && t < 210.1) flatten(X, 'z', .07); if (t > 211.1) X.A.root.scale.setScalar(.6); } });
  S.cast.hop2 = hop2;
  S.light = (t, sh) => {
    const night = t > 213 && t < 260; const L = night ? { ...NIGHTL } : { ...DAYL };
    if (sh && sh.ins) { L.hemi = night ? [0x8090c0, 0x3a3040, 1.2] : [0xfff4e8, 0xb09070, 1.3]; L.fog = null; }
    return L; };
  S.update = (t, sh) => {
    const off = busDrive(t); wg.position.x = -off; const v = busV(t);
    bus.wheels.forEach(w => w.rotation.z = -off / .5);
    // двери: открыты → начинают закрываться → Тень держит → открыто → закрыто
    let o = 1; if (t > 96.5 && t < 106.2) o = 1 - .7 * seg(t, 96.5, 106.2); else if (t >= 106.2 && t < 108.5) o = .3 + .7 * seg(t, 106.2, 106.6);
    else if (t >= 108.5 && t < 113.6) { const c = (tt, a) => smooth(seg(tt, a, a + .35)); o = 1 - .8 * c(t, 108.5) + .8 * c(t, 109.9) - .8 * c(t, 110.96) + .8 * c(t, 112.16); }
    else if (t >= 119.1 && t < 200) o = 1 - smooth(seg(t, 119.1, 119.5)); else if (t > 200 && t < 560) o = 0; else if (t >= 560) o = t < 579.3 ? 0 : t < 582.76 ? smooth(seg(t, 579.3, 579.8)) : 1 - smooth(seg(t, 582.76, 583.25));
    if (t > 90 && t < 96.5) o = 1; S.bus.doors.forEach(h => h.rotation.y = h.userData.s * o * 1.5);
    bus.body.position.y = .008 * Math.sin(t * 13) * cl(v / 6); bus.body.rotation.x = .004 * Math.sin(t * 7.3) * cl(v / 6);
    S.sandW.visible = t > 230 && t < 300; S.note.visible = t > 230 && t < 300;
    lamps.forEach(l => l.userData.lamp.material.color.set(t > 213 && t < 260 ? 0xfff0b0 : 0xd8d8d0)); cones.forEach(c => c.visible = t > 213 && t < 260);
    const ins = sh && sh.ins; inL.intensity = inL2.intensity = ins ? (t > 213 && t < 260 ? 2.2 : .7) : 0;
    cr.userData.lights.forEach(l => l.material.color.set(t > 209 && t < 213 ? 0xffffff : 0xfff4c8));
    crB.forEach((c, i) => { c.position.x = 40 + i * 23 - ((t * 9) % 200) * (t < 200 ? 1 : 0); });
  };
  return S;
}
