// Пятница: парк, пруд, туннель под дорогой, закат → ночь. Кульминация 320–527.
import * as THREE from 'three';
import { makeActor, flatten, attach, stage } from './act.js';
import { LOOK, KIDLOOKS, SC } from './cast.js';
import { grp, box, cyl, sph, mesh, finish, canvasTex, tree, bush, lampPost, dog, duck, bike, phone, moonLamp, note, flashlight, beam, M } from './kit.js';
import { makeBus2, BUS } from '../part2/bus2.js';
import { seg, smooth, cl } from '../part2/pose.js';

const TX = -12.45, TZ = -3; // устье туннеля (смотрит в +x)
const glowM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false });
function glow(r = .25, col = 0xffffff, op = .35) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), glowM.clone()); m.material.color.set(col); m.material.opacity = op; m.userData.noInk = true; return m; }

export function setPark(E) {
  const root = grp(); stage(root); const S = { root, cast: {}, targets: {} };
  // ---------- земля, дорога, парк
  const grassT = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#5aae48'; g.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { g.fillStyle = Math.random() > .5 ? '#4e9e3e' : '#68bc54'; g.fillRect(Math.random() * W, Math.random() * H, 2, 4); } }, [30, 30]);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshToonMaterial({ map: grassT })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; root.add(gr);
  const roadT = canvasTex(512, 128, (g, W, H) => { g.fillStyle = '#5d6170'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffd23a'; for (let x = 0; x < W; x += 64) g.fillRect(x, 60, 36, 8); g.fillStyle = '#eee'; g.fillRect(0, 4, W, 5); g.fillRect(0, H - 9, W, 5); }, [14, 1]);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(80, 6), new THREE.MeshToonMaterial({ map: roadT })); road.rotation.x = -Math.PI / 2; road.position.set(27, .01, TZ); road.receiveShadow = true; root.add(road);
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(80, 1.4), M(0xd8d0c0)); walk.rotation.x = -Math.PI / 2; walk.position.set(27, .015, .7); walk.receiveShadow = true; root.add(walk);
  // холм с туннелем
  const hill = grp(0, 0, 0, root); const cliffT = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#9a9488'; g.fillRect(0, 0, W, H); g.strokeStyle = '#8a8478'; g.lineWidth = 3; for (let y = 0; y < H; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); for (let x = (y / 32 % 2) * 32; x < W; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } } }, [6, 2]);
  const cl1 = new THREE.Mesh(new THREE.BoxGeometry(1, 4.6, 26), new THREE.MeshToonMaterial({ map: cliffT })); cl1.position.set(TX - .5, 2.3, TZ); cl1.receiveShadow = true; hill.add(cl1);
  const top = new THREE.Mesh(new THREE.SphereGeometry(14, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshToonMaterial({ color: 0x4e9a40 })); top.scale.set(1, .35, 1.1); top.position.set(TX - 14, 4.5, TZ); hill.add(top);
  const hb = new THREE.Mesh(new THREE.BoxGeometry(28, 4.6, 30), new THREE.MeshToonMaterial({ color: 0x4e9a40 })); hb.position.set(TX - 15, 2.3, TZ); hill.add(hb);
  // отверстие + арка
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 3.2), new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const gr = g.createRadialGradient(128, 150, 10, 128, 140, 170); gr.addColorStop(0, '#1e1840'); gr.addColorStop(.45, '#3e3472'); gr.addColorStop(1, '#7a68b0'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(160,140,220,.35)'; g.lineWidth = 5; for (const r of [40, 75, 110]) { g.beginPath(); g.ellipse(128, 160, r, r * .9, 0, Math.PI, 0); g.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })() })); hole.rotation.y = Math.PI / 2; hole.position.set(TX + .03, 1.6, TZ); hole.userData.noInk = true; hill.add(hole);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(2.05, .22, 8, 24, Math.PI), M(0x7a7468)); arch.rotation.y = Math.PI / 2; arch.position.set(TX + .1, 1.2, TZ); hill.add(arch);
  for (const s of [-1, 1]) box(.4, 1.3, .44, 0x7a7468, TX + .1, .65, TZ + s * 2.05, hill);
  const sign = canvasTex(256, 96, (g, W, H) => { g.fillStyle = '#2a4aa0'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.font = 'bold 54px Arial'; g.textAlign = 'center'; g.fillText('TUNNEL', W / 2, 68); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .5), new THREE.MeshBasicMaterial({ map: sign })); sg.rotation.y = Math.PI / 2; sg.position.set(TX + .05, 3.7, TZ); hill.add(sg);
  // лунный свет внутри туннеля (появляется 482.6)
  const tGlow = glow(.5, 0xfff1a8, .0); tGlow.position.set(TX + .1, 1.0, TZ); root.add(tGlow); S.tGlow = tGlow;
  const wallL = new THREE.PointLight(0xfff0c0, 0, 7, 1.2); wallL.position.set(TX + 2.0, 1.6, TZ + 3.4); root.add(wallL); S.wallL = wallL;
  const tLight = new THREE.PointLight(0xfff0b0, 0, 6, 1.5); tLight.position.set(TX + .6, 1.2, TZ); root.add(tLight); S.tLight = tLight;
  // пруд
  const pond = new THREE.Mesh(new THREE.CircleGeometry(2.8, 40), new THREE.MeshToonMaterial({ color: 0x4aa0d8 })); pond.rotation.x = -Math.PI / 2; pond.position.set(5, .02, 7); pond.scale.set(1.3, 1, 1); root.add(pond);
  const rim = new THREE.Mesh(new THREE.RingGeometry(2.8, 3.05, 40), M(0xb8b0a0)); rim.rotation.x = -Math.PI / 2; rim.position.set(5, .025, 7); rim.scale.set(1.3, 1, 1); root.add(rim);
  const dk = duck(); dk.position.set(5, .02, 7); root.add(dk); S.duck = dk;
  // скамейка (смотрит на пруд, +z)
  const bench = grp(2.2, 0, 3.4, root); box(1.8, .06, .45, 0xb87a40, 0, .45, 0, bench); box(1.8, .4, .05, 0xb87a40, 0, .72, -.22, bench); for (const sx of [-.8, .8]) box(.06, .45, .4, 0x333338, sx, .22, 0, bench);
  for (const [x, z, s] of [[-4, 5, 1.3], [-6, 10, 1.2], [10, 3, 1.4], [12, 9, 1.2], [0, 12, 1.4], [-9, 3, 1.1], [8, 13, 1.3], [16, 6, 1.2], [-2, 16, 1.3], [20, 12, 1.4]]) tree(root, x, z, s);
  for (const [x, z] of [[-1, 6], [9, 5], [3, 10.5], [-5, 8], [13, 4.5]]) bush(root, x, z, 1.1);
  // дома за дорогой (крыши, за которые садится солнце)
  for (let i = 0; i < 7; i++) { const h = grp(-2 + i * 7.5, 0, -12 - (i % 2) * 2, root); box(5.5, 3.4 + (i % 3) * .5, 5, [0xe9dcc4, 0xa8c7e6, 0xf2c9a0, 0x9b8ec4][i % 4], 0, 1.7 + (i % 3) * .25, 0, h); const rf = mesh(new THREE.ConeGeometry(4.2, 2, 4), [0x7a3f3a, 0x4a4a6a, 0x6a4a5a][i % 3], 0, 4.4 + (i % 3) * .5, 0, h); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, .9); }
  // фонари (вдоль тротуара, рука над дорогой)
  const LX = [-8, -1, 6, 13, 20, 27]; const lamps = LX.map(x => lampPost(root, x, .4, Math.PI)); const lampTop = x => [x, 4.3, .4 - .85];
  const lampG = lamps.map(l => { const g = glow(.45, 0xffe6a0, 0); g.position.set(0, 4.12, .85); l.add(g); return g; });
  const lampLs = [-8, -1, 6].map(x => { const L = new THREE.PointLight(0xffd890, 0, 9, 1.3); L.position.set(x, 3.9, -.45); root.add(L); return L; });
  finish(root, .015);
  const sun = glow(5, 0xffc070, .9); sun.material.blending = THREE.NormalBlending; root.add(sun); const sunH = glow(10, 0xff9a50, .35); sun.add(sunH); S.sun = sun;
  // ---------- автобус (нос к −x) приезжает 415.4–419.6
  const bus = makeBus2({ text: { kids: 'ENFANTS', bus: 'TRANSPORT SCOLAIRE', stop: 'STOP', plate: 'AB-123-CD' } }); bus.root.rotation.y = Math.PI; root.add(bus.root); S.bus = bus;
  const busX = t => { if (t < 415.3) return 70; const u = seg(t, 415.3, 419.6); return 2 + 40 * (1 - u) ** 2; };
  const hb1 = beam(11, 2.2, 0xfff6c8, .0), hb2 = beam(11, 2.2, 0xfff6c8, .0); for (const [b, s] of [[hb1, -1], [hb2, 1]]) { b.position.set(BUS.L / 2 + .6, .95, s * .8); b.rotation.y = Math.PI / 2; bus.root.add(b); }
  const hlG = [-1, 1].map(s => { const g = glow(.25, 0xffffff, 0); g.position.set(BUS.L / 2 + .55, .95, s * .8); bus.root.add(g); return g; });
  const busL = new THREE.SpotLight(0xfff4d0, 0, 22, .45, .5, 1); busL.position.set(-3, 1.2, TZ); busL.target.position.set(TX, .8, TZ); root.add(busL, busL.target);
  // ---------- люди
  const HB = [2.6, 3.4], NB = [1.75, 3.4], TUN = [TX - .2, TZ], HM = [-10.8, -2.6];
  const hero = makeActor({ model: LOOK.hero, seed: 101,
    path: [[320, ...HB], [355.2, ...HB], [355.6, 2.6, 3.9], [364.3, 2.6, 3.9], [367.5, -2, -.6], [370.9, ...HM], [497.0, ...HM], [497.5, -9.75, -3.0], [527, -9.75, -3.0]],
    yaw: [[320, 0], [355.4, 0], [356, .4], [364.3, .4], [364.6, -2.3], [367.5, -1.75], [371, -1.57], [394.8, -1.57], [395.4, 1.4], [397.8, 1.4], [398.6, 1.28], [436.5, 1.28], [437.2, 1.57], [460.6, 1.57], [461.0, -1.57], [464, -1.57], [464.5, 1.57], [470.8, 1.57], [471.2, -1.57], [527, -1.57]],
    sit: [[320, 355.2, { y: .47 }]],
    acts: [['carry', 320, 356.6, { w: .6 }], ['reach', 333.2, 334.8, { up: .6, out: .6, L: true }], ['think', 339.9, 342.0, { w: .5 }], ['point', 345.4, 348.5, { up: 1.0 }], ['shock', 356.8, 358.6, {}], ['run', 364.3, 370.8, {}],
      ['reach', 366.4, 367.6, { up: 1.3, out: 1, L: false }], ['fear', 372.5, 374.0, { w: .6 }], ['flash', 381.0, 388.8, {}], ['fear', 389.6, 394.7, { w: .6 }], ['lookDown', 392.8, 394.7, { w: .6 }],
      ['surprise', 398.6, 400.4, { w: .6 }], ['explain', 406.84, 410.6, {}], ['surprise', 437.4, 440, { w: .5 }], ['lookDown', 459.2, 460.6, {}], ['point', 462.1, 463.6, { up: 1.2 }], ['sad', 474.5, 482.4, { w: .6 }],
      ['surprise', 482.6, 485, {}], ['hug', 497.6, 506.4, {}], ['tap', 506.6, 508.4, { ts: [506.9, 507.4, 507.9] }], ['hand', 509, 527, { w: .5 }], ['lookDown', 517.5, 521, {}]],
    look: [[320, 332.5, [5, .3, 7]], [333.1, 340, 'noe'], [345.4, 349, 'shadow'], [352, 356.6, 'duck'], [356.8, 364, 'dog'], [371, 394.7, [TX, 1.2, TZ]], [395.3, 397.8, [40, 3, -8]], [398.6, 436.5, 'ines'],
      [437.4, 452, 'shadow'], [452.1, 459.2, 'shadow'], [460.6, 462, [TX, 1, TZ]], [462.1, 470, 'shadow'], [471.2, 485, [TX, 1, TZ]], [485.2, 497, 'noe'], [509.7, 513, 'kidsC'], [513.2, 516, 'ines']],
    talk: [[366.54, 367.42], [406.84, 410.58], [462.1, 463.42], [508.76, 509.18]],
    face: [[320, { smile: .6 }], [333.1, { smile: .4, browIn: .3 }], [340, { smile: .3 }], [345.4, { smile: .7 }], [356.8, { wide: 1, open: .6, smile: -.4 }], [364.3, { wide: .8, smile: -.4, browIn: .9 }],
      [372.5, { wide: .6, smile: -.5, browIn: 1 }], [398.6, { wide: .7, smile: .2 }], [406.8, { browIn: .9, smile: -.3 }], [437.4, { wide: .8, smile: .4 }], [455, { browIn: .7, smile: -.2 }], [462, { browIn: .4, smile: .1, squint: .3 }],
      [474.5, { browIn: 1, smile: -.6 }], [482.6, { wide: 1, open: .5, smile: .3 }], [497.6, { smile: 1, squint: .7 }], [508.7, { smile: .9 }], [517.5, { wide: .3, smile: .1, browIn: .3 }]] });
  const noe = makeActor({ model: LOOK.noe, scale: SC.noe, seed: 102,
    path: [[320, ...NB], [333.0, ...NB], [333.6, 2.25, 4.2], [339.5, 2.25, 4.2], [340.2, ...NB], [355.6, ...NB], [356.0, 1.6, 3.9], [364.3, 1.6, 3.9], [366.2, -2, -1], [368.1, ...TUN],
      [485.1, ...TUN], [487.6, -10.25, -3.0], [527, -10.25, -3.0]],
    yaw: [[320, 0], [333, 0], [333.4, Math.PI], [339.5, Math.PI], [340, 0], [364.3, 0], [364.6, -2.4], [366.2, -1.7], [368, -1.6], [485, 1.57], [527, 1.57]],
    sit: [[320, 333.0, { y: .47 }], [340.2, 355.6, { y: .47 }]],
    acts: [['give', 333.3, 336.4, {}], ['explain', 337.0, 339.3, { w: .4 }], ['laugh', 352.2, 354.2, {}], ['shock', 356.8, 358.4, {}], ['run', 364.3, 368.1, {}], ['carry', 485.2, 497.4, {}], ['hug', 497.6, 506.4, {}], ['knock', 502.3, 506.1, { ts: [504.9, 505.4, 505.9], w: .4 }], ['hand', 509, 527, { L: false, w: .5 }]],
    look: [[320, 332, [5, .3, 7]], [333.3, 339.4, 'hero'], [352, 356, 'duck'], [356.8, 364, 'dog'], [487.6, 497, 'hero']], talk: [[337.0, 339.28]],
    face: [[320, { smile: .5 }], [333, { smile: -.2, browIn: .6 }], [337, { smile: .1, browIn: .5 }], [352, { smile: 1 }], [356.8, { wide: 1, open: .5 }], [485.2, { smile: .7, wide: .3 }], [497.6, { smile: 1, squint: .8 }]],
    hide: [[368.2, 485.0]] });
  // Тень
  const sh = []; const ph = (t, x, y, z) => sh.push([t, x, y, z]);
  const shadow = makeActor({ shadow: true, seed: 103, scale: 1.05, linear: true,
    path: [[320, 3.45, 3.4], [345.0, 3.45, 3.4], [345.4, 3.3, 4.1], [349.1, 3.3, 4.1], [349.6, 6, -.45], [350.4, 13, -.45], [351.2, 20, -.45], [351.7, 27, -.45],
      [437.3, 27, -.45], [438.4, 20, -.45], [439.4, 13, -.45], [440.4, 6, -.45], [441.8, -2.9, -3.6], [443.6, -7.3, -1.6], [444.6, -5.0, -5.3], [445.6, -6.8, -.7], [446.6, -8.4, -5.3], [447.8, -9.6, -2.4],
      [470.7, -9.6, -2.4], [472.4, TX - .3, TZ], [497.5, TX - .3, TZ], [497.6, -10.6, -3.7], [527, -10.6, -3.7]],
    yaw: [[320, 0], [345.2, 0], [345.4, -2.3], [349.1, -2.3], [349.3, 1.57], [437, 1.57], [437.2, -1.57], [527, -1.57]],
    y: [[320, 0], [349.1, 0], [349.6, 4.3], [351.7, 4.3], [437.3, 4.3], [440.4, 4.3], [441.8, .5], [443.6, 1.7], [444.6, 1.5], [445.6, 1.5], [446.6, 1.5], [447.8, 0], [527, 0]],
    sit: [[320, 345.0, { y: .47 }]],
    acts: [['giggle', 324, 326, { w: .5 }], ['nod', 347.3, 348.6, {}], ['leap', 349.1, 351.7, { fi: .1 }], ['leap', 437.3, 447.8, { fi: .1, fo: .2 }], ['carry', 447.8, 470.6, { L: true }], ['point', 455.6, 458.8, { up: -.6, out: .3 }],
      ['think', 463.8, 465.4, { w: .6 }], ['flash', 465.8, 470.5, { w: .6 }], ['run', 470.7, 472.4, {}], ['hand', 497.6, 527, { L: true, w: .4 }], ['wave', 512, 514, { w: .4 }]],
    look: [[345.4, 349, 'hero'], [448, 470, 'hero'], [497.6, 527, 'noe']], hide: [[351.75, 437.25], [472.5, 497.55]],
    post: (X, t) => { if (t > 349.1 && t < 351.75 || t > 437.2 && t < 447.8) X.A.root.scale.setScalar(1.3); } });
  // плоские тени на стене туннеля (491.5–497.5): тень Ноэ + Тень держит его за руку
  const wN = makeActor({ shadow: true, seed: 104, scale: SC.noe * 1.15, path: [[491, TX + .02, TZ + 2.6], [497.6, TX + .02, TZ + 3.4]], yaw: [[491, 0], [497.6, 0]], acts: [['hand', 491, 497.6, { L: true, w: .4 }]], hide: [[0, 491.4], [497.6, 1e9]], post: X => { flatten(X, 'x', .05); X.A.eyes && X.A.eyes.forEach(e => e.visible = false); } });
  const wS = makeActor({ shadow: true, seed: 105, scale: 1.05, path: [[491, TX + .02, TZ + 3.2], [497.6, TX + .02, TZ + 4.0]], yaw: [[491, 0], [497.6, 0]], acts: [['hand', 491, 497.6, { L: false, w: .4 }]], hide: [[0, 491.4], [497.6, 1e9]], post: X => flatten(X, 'x', .05) });
  // Инес на велосипеде
  const ines = makeActor({ model: LOOK.ines, scale: SC.ines, seed: 106,
    path: [[398.4, 14, -1.2], [403.8, -6.9, -1.5], [404.2, -7.5, -1.7], [527, -7.5, -1.7]], linear: true,
    yaw: [[398.4, -1.57], [403.8, -1.57], [404.2, -1.8], [527, -1.8]],
    sit: [[398.4, 403.9, { y: .74 }]],
    acts: [['phone', 398.4, 413.0, { w: .7 }], ['holdUp', 413.2, 482.0, { L: false }], ['shock', 437.4, 439.5, { w: .3 }], ['clap', 509.7, 512.9, {}], ['sigh', 513.3, 515.6, { w: .6 }]],
    look: [[404.2, 412, 'hero'], [437.4, 452, 'shadow'], [474, 482, [TX, 1, TZ]], [485, 512, 'noe'], [513.3, 527, 'hero']], talk: [[404.34, 406.24]],
    face: [[398.4, { smile: .2, browIn: .5 }], [404.3, { browIn: .7, smile: -.2 }], [411.3, { smile: .3, brow: .5 }], [437.4, { wide: 1, open: .4 }], [485, { smile: .8, wide: .3 }], [513.3, { smile: .7, wide: .4, browIn: .4 }]],
    hide: [[0, 398.35]] });
  const bk = bike(0x9a5ae0); root.add(bk); S.bk = bk;
  const ph1 = phone(true); attach(ines, 'R', ph1, [0, -.05, .05], [0, 0, 0]); const iG = glow(.07, 0xffffff, .45); ph1.add(iG); const iL = new THREE.PointLight(0xffffff, 0, 5, 1.6); ph1.add(iL); S.iL = iL;
  // папа: за рулём, потом у дверей
  const DR = [busX(999) - (BUS.L / 2 - 1.0), TZ + .6];
  const dad = makeActor({ model: LOOK.dad, scale: SC.adult, seed: 107, floor: (x, z, t) => t < 422.6 ? BUS.FLOOR + .02 : 0,
    path: [[415, DR[0] + 40, DR[1]], [419.6, ...DR], [422.6, ...DR], [422.8, -1.0, -5.1], [527, -1.0, -5.1]], linear: true,
    yaw: [[415, -Math.PI / 2], [422.6, -Math.PI / 2], [422.8, -2.6], [527, -2.6]], sit: [[415, 422.6, { y: .44, feet: 'floor' }]],
    acts: [['drive', 415, 422.6, {}], ['cheer', 423.0, 427.8, { w: .7 }], ['clap', 509.7, 512.9, {}]], look: [[420, 422.6, [TX, 1, TZ]], [423, 428, [-5, 1, -5]], [485, 527, 'noe']],
    talk: [[422.8, 427.82]], face: [[415, { smile: .2, browIn: .3 }], [422.8, { wide: .7, smile: .5, brow: .7 }], [485, { smile: .9 }]], hide: [[0, 414.9]] });
  // 20 детей с телефонами
  const KS = []; for (let i = 0; i < 20; i++) KS.push([-3.0 - i * .4, i % 2 ? -.6 : -5.4]);
  const kids = KS.map(([x, z], i) => { const t0 = 428.4 + i * .22; const tL = 430.1 + i * .14;
    return makeActor({ model: KIDLOOKS[i % 10], scale: SC.kid, seed: 120 + i,
      path: [[t0, -1.7, -5.0], [t0 + .6, -3.0, -5.3], [t0 + 1.8, x, z], [527, x, z]], yaw: [[t0, Math.PI], [t0 + 1.8, Math.PI], [t0 + 2.2, z > -3 ? -2.2 : -.9], [527, z > -3 ? -2.2 : -.9]],
      acts: [['holdUp', tL, 482.5, { L: false }], ['clap', 509.7 + (i % 4) * .1, 512.9, {}], ['cheer', 486 + (i % 3) * .2, 488, { w: i % 2 }]],
      look: [[437.4, 448, 'shadow'], [471, 482.5, [TX, 1, TZ]], [485.2, 527, 'noe']], face: [[t0, { smile: .4 }], [437.4, { wide: .9, open: .3 }], [485.2, { smile: 1 }]], hide: [[0, t0]] }); });
  const kidPh = kids.map((K, i) => { const p = phone(true); attach(K, 'R', p, [0, -.05, .05]); const g = glow(.16, 0xffffff, 0); p.add(g); return { g, tL: 430.1 + i * .14 }; });
  // Бискотт
  const dg = dog(); root.add(dg); S.dog = dg;
  const dogPath = [[320, 3.0, 4.5], [352, 3.0, 4.5], [355.3, 3.5, 5.2], [356.8, 3.6, 5.3], [358.5, 1.5, 2.5], [360.7, -2, -.9], [363.6, TX - .3, TZ], [488.6, TX - .3, TZ], [491.0, -10.0, -4.0], [527, -10.0, -4.0]];
  const P = (arr, t) => { if (t <= arr[0][0]) return arr[0].slice(1); for (let i = 1; i < arr.length; i++) if (t <= arr[i][0]) { const a = arr[i - 1], b = arr[i], u = (t - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; } return arr[arr.length - 1].slice(1); };
  // поводок (тонкий цилиндр)
  const leash = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, 1, 5), M(0xe03030)); leash.userData.noInk = true; root.add(leash); S.leash = leash;
  // ночник-луна в руках Тени, потом у Ноэ
  const mS = moonLamp(true); attach(shadow, 'L', mS, [0, -.05, .1], [0, 0, 0]); mS.scale.setScalar(1.3); const mSG = glow(.3, 0xfff1a8, 0); mS.add(mSG); const mSL = new THREE.PointLight(0xfff0b0, 0, 5, 1.5); mS.add(mSL);
  const mN = moonLamp(true); attach(noe, 'R', mN, [0, -.05, .12], [0, 0, 0]); mN.scale.setScalar(1.3); const mNG = glow(.3, 0xfff1a8, .4); mN.add(mNG); const mNL = new THREE.PointLight(0xfff0b0, 1.2, 4, 1.5); mN.add(mNL);
  // рисунок Ноэ
  const dr = note('☾  ma lune', .24, .17); attach(noe, 'R', dr, [0, -.06, .1], [0, Math.PI, Math.PI]); S.dr = dr;
  // медная лампа Тучки (почти разряжена)
  const fl = flashlight(); attach(hero, 'R', fl, [0, -.07, .03], [-1.5, 0, 0]); const flG = glow(.08, 0xff9a40, .6); fl.add(flG); flG.position.set(0, 0, .1); S.fl = fl;
  Object.assign(S.cast, { hero, noe, shadow, wN, wS, ines, dad }); kids.forEach((k, i) => S.cast['k' + i] = k);
  S.targets = { hero: t => hero.head(t), noe: t => noe.head(t), shadow: t => shadow.head(t), ines: t => ines.head(t), dad: t => dad.head(t), duck: t => [S.duck.position.x, .3, S.duck.position.z], dog: t => { const p = P(dogPath, t); return [p[0], .3, p[1]]; }, kidsC: t => [-6, 1.2, -3] };
  S.points = {}; S.dogAt = t => P(dogPath, t);
  // ---------- свет: золотой час → закат → сумерки → ночь
  const sunAt = t => { const u = seg(t, 320, 479); const el = .32 - .34 * u; return [.95, Math.max(.02, el), -.25]; };
  S.light = (t, shot) => {
    const u1 = seg(t, 474, 482.2), night = t > 515.6;
    const sd = sunAt(t); const sunI = t < 479 ? 2.0 - 1.0 * seg(t, 380, 479) : Math.max(0, 1 - seg(t, 479, 480.5)) * 1.0;
    const top = new THREE.Color(0x4a6ad0).lerp(new THREE.Color(0x2a1a5a), u1).lerp(new THREE.Color(0x2a2a62), seg(t, 500, 518));
    const mid = new THREE.Color(0xffa060).lerp(new THREE.Color(0xff6a40), seg(t, 470, 480)).lerp(new THREE.Color(0x8a4ab0), u1).lerp(new THREE.Color(0x1a1a40), seg(t, 500, 518));
    const bot = new THREE.Color(0xffd890).lerp(new THREE.Color(0xff8a50), seg(t, 470, 480)).lerp(new THREE.Color(0xb070c0), u1).lerp(new THREE.Color(0x2a2a50), seg(t, 500, 518));
    const L = { sky: [top.getHex(), mid.getHex(), bot.getHex()], fog: [bot.getHex(), 40, 150], sunDir: sd, sunI, sunC: t < 470 ? 0xffb070 : 0xff7a40, sunCol: t < 479 ? 0xffb060 : 0x000000,
      hemi: [mid.clone().lerp(new THREE.Color(0xffffff), .45).getHex(), 0x4a5a40, 1.35 - .35 * seg(t, 476, 518)], rimI: .6, rimC: 0xff9a60, exp: 1.08, shadowW: 14, stars: seg(t, 505, 520) };
    if (t > 482) { L.sunDir = [-.3, .9, .35]; L.sunI = .55; L.sunC = 0xa080d0; } // лунный/фонарный свет сверху для теней
    if (night) { L.sunI = .7; L.sunC = 0xffe0a0; L.sunDir = [.2, 1, .25]; L.hemi = [0x5a60a8, 0x2a2a40, .8]; L.rimC = 0x8090f0; }
    return L; };
  S.update = t => {
    { const sd = sunAt(t); const h = 4.5 + 26 * sd[1] - 10 * seg(t, 470, 479.5); S.sun.position.set(120, h, -40); S.sun.visible = t < 480; }
    // утка
    const da = t * .35; S.duck.position.set(5 + 2.2 * Math.cos(da), .02 + .01 * Math.sin(t * 3), 7 + 1.6 * Math.sin(da)); S.duck.rotation.y = -da; S.duck.scale.y = t > 352 && t < 354.2 ? 1 + .08 * Math.abs(Math.sin(t * 20)) : 1;
    // собака
    const dp = P(dogPath, t), dq = P(dogPath, t + .05); const spd = Math.hypot(dq[0] - dp[0], dq[1] - dp[1]) / .05;
    S.dog.position.set(dp[0], 0, dp[1]); if (spd > .2) S.dog.rotation.y = Math.atan2(dq[0] - dp[0], dq[1] - dp[1]); else if (t < 356) S.dog.rotation.y = Math.atan2(5 - dp[0], 7 - dp[1]); else if (t > 491) S.dog.rotation.y = -2.5;
    S.dog.visible = !(t > 363.7 && t < 488.6); S.dog.userData.update(t, spd, t > 354.4 && t < 356.8 ? 1 : 0);
    // поводок: рука Тучки → ошейник; после 356.8 волочится; после 488.6 в зубах
    const hd = new THREE.Vector3(); S.dog.userData.head.getWorldPosition(hd); let a;
    if (t < 356.8) a = hero.hand('L'); else a = new THREE.Vector3(hd.x - Math.sin(S.dog.rotation.y) * .9, .01, hd.z - Math.cos(S.dog.rotation.y) * .9);
    const b = hd.clone().add(new THREE.Vector3(0, -.08, 0)); S.leash.visible = S.dog.visible; const v = b.clone().sub(a); S.leash.position.copy(a).add(b).multiplyScalar(.5); S.leash.scale.set(1, v.length(), 1); S.leash.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize());
    // велосипед
    const ip = ines.last || ines.pose(t); if (t < 403.9) { S.bk.position.set(ip.x, 0, ip.z); S.bk.rotation.y = -Math.PI / 2; } else { S.bk.position.set(-6.6, 0, -1.0); S.bk.rotation.set(0, -1.3, .25); }
    S.bk.visible = t > 398.35;
    S.iL.intensity = t > 398.5 && t < 482 ? 2.2 : 0;
    // автобус, фары
    bus.root.position.set(busX(t), 0, TZ); bus.wheels.forEach(w => w.rotation.z = -busX(t) / .5); bus.root.visible = t > 415.2;
    const hl = t > 420.1 ? (t < 421.7 ? .5 : 1) : (t > 415.3 ? .25 : 0); hb1.material.opacity = hb2.material.opacity = .07 * hl; hlG.forEach(g => g.material.opacity = .7 * hl); busL.intensity = t > 420.1 && t < 482 ? (t < 421.7 ? 2.5 : 5) : 0;
    const o = t > 422.8 ? smooth(seg(t, 422.8, 423.4)) : 0; bus.doors.forEach(h => h.rotation.y = h.userData.s * o * 1.5);
    // телефоны детей
    kidPh.forEach(({ g, tL }) => g.material.opacity = t > tL && t < 482.5 ? .5 : 0);
    // фонари загораются в сумерках
    const lo = smooth(seg(t, 482, 486)); lampG.forEach(g => g.material.opacity = .5 * lo); lamps.forEach(l => l.userData.lamp.material.color.set(lo > .5 ? 0xffe6a0 : 0xd8d8d0)); lampLs.forEach(L => L.intensity = 2.5 * lo);
    // луна: в руках Тени (горит с 465.8), свет в туннеле, потом у Ноэ
    const lit = t > 465.8; mS.visible = t > 437.2 && t < 472.5; mSG.material.opacity = lit ? .4 : 0; mSL.intensity = lit ? 1.5 : 0;
    const tg = t > 470.7 && t < 472.6 ? .6 : (t > 482.6 && t < 485.4 ? .6 * seg(t, 482.6, 483.6) : 0); S.tGlow.material.opacity = tg; S.tGlow.scale.setScalar(.4 + 1.2 * seg(t, 482.6, 485.2)); S.tLight.intensity = tg * 3;
    S.wallL.intensity = t > 491 && t < 497.6 ? 4 : 0;
    mN.visible = t > 485.0; S.dr.visible = t > 333.1 && t < 340.2;
    S.fl.visible = t > 380.6 && t < 389.5; S.fl.children.forEach(c => { if (c.material && c.material.blending === THREE.AdditiveBlending) c.material.opacity = .3 + .3 * Math.abs(Math.sin(t * 7)) * (Math.sin(t * 2.3) > -.3 ? 1 : .1); });
    // после заката у Тучки нет тени
    const noSh = t > 515.6; hero.A.root.traverse(m => { if (m.isMesh) m.castShadow = !noSh; });
  };
  return S;
}
