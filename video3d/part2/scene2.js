// Часть 2 «Тучка в автобусе»: 30 с, 30 к/с, 1920×1080. renderFrame(n) детерминирован.
import * as THREE from 'three';
import { makeHero, applyPose } from './hero2.js';
import { makeBus2, BUS } from './bus2.js';
import { buildHero, buildKids, buildDriver, KIDS, poseAt, W, EV, FPS, DUR, FRAMES, busX, busV, busBody, BUS_STOP_X, HZ } from './motion2.js';
import { makeWorld, ROADY } from './world2.js';
import { cl, smooth, smoother, seg, easeOut, easeIn, springStep } from './pose.js';
import { toon, toonRGB, inkAll, ink } from './toon.js';

export function createScene(canvas, opts = {}) {
  const WIDTH = opts.width || 1920, HEIGHT = opts.height || 1080;
  const r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  r.setPixelRatio(1); r.setSize(WIDTH, HEIGHT, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.0; r.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xcfe8ff, 70, 300);
  const cam = new THREE.PerspectiveCamera(35, WIDTH / HEIGHT, .03, 900);
  const sunDir = new THREE.Vector3(.45, .7, .55).normalize();
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 90 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = 2;
  scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(0xcfe6ff, 0x86c860, 1.05); scene.add(hemi);
  const rim = new THREE.DirectionalLight(0xbfe0ff, .7); rim.position.set(-6, 5, -8); scene.add(rim);

  // --- раскладка: дорога вдоль X, автобус дверью к тротуару (+Z)
  const BUSZ = -.4 - .17 - BUS.Wd / 2, X0 = -12;
  const stopW = X0 + BUS_STOP_X; // мировой X автобуса после остановки
  const schoolX = stopW + BUS.doorX + .4, schoolZ = BUSZ + 11.25; // дверь школы (мир)
  const world = makeWorld(scene, { noGrass: (x, z) => (Math.abs(x - schoolX) < 13 && z > schoolZ - .6 && z < schoolZ + 12) || (Math.abs(x - schoolX) < .9 && z > 1.2 && z < schoolZ) });
  world.skyM.uniforms.sunDir.value.copy(sunDir);
  // дома, деревья, заборы, фонари вдоль всей дороги (с разрывом у школы)
  const nearSchool = (x, w = 14) => Math.abs(x - schoolX) < w;
  for (let x = -30, i = 0; x < 150; x += 12 + (i * 37 % 5), i++) { if (!nearSchool(x + 2, 16)) world.house(x, 14.5 + (i % 2) * 1.2, Math.PI, i); world.house(x + 6.5, -20 - (i % 3) * .8, 0, i + 2); }
  for (let x = -30, i = 0; x < 150; x += 6 + (i * 13 % 5), i++) { if (!nearSchool(x + 2, 15)) world.tree(x + 2, 8.5 + (i % 3) * 1.6, .85 + (i % 4) * .1); world.tree(x + 5.5, -12.5 - (i % 2) * 2, .9 + (i % 3) * .1); }
  const fGaps = []; for (let x = -30; x < 150; x += 15) fGaps.push([x, x + 1.4]); fGaps.push([schoolX - 14, schoolX + 14]);
  world.fence(6.5, -30, 150, fGaps); world.fence(-11, -30, 150, fGaps.slice(0, -1));
  const poleM = toon(0x9aa4b0), lampM = new THREE.MeshBasicMaterial({ color: 0xfff6d0 });
  for (let x = -26; x < 150; x += 11) { if (Math.abs(x - schoolX) < 3) continue; const g = new THREE.Group(); g.position.set(x, 0, 1.05); scene.add(g);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(.05, .07, 4.2, 10), poleM); p.position.y = 2.1; g.add(p); const a = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 1.0, 8), poleM); a.rotation.x = Math.PI / 2; a.position.set(0, 4.15, -.45); g.add(a);
    const l = new THREE.Mesh(new THREE.BoxGeometry(.25, .1, .45), poleM); l.position.set(0, 4.1, -.95); g.add(l); const lg = new THREE.Mesh(new THREE.BoxGeometry(.2, .02, .38), lampM); lg.position.set(0, 4.04, -.95); g.add(lg);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); inkAll(g, .02, o => o.material !== lampM); }
  // яма на дороге (сюда попадает переднее колесо)
  const bumpX = X0 + busX(EV.bump) + BUS.L / 2 + .1;
  { const pit = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshBasicMaterial({ color: 0x2a2a30 })); pit.scale.set(.55, .35, 1); pit.rotation.x = -Math.PI / 2; pit.position.set(bumpX, ROADY + .006, BUSZ + BUS.Wd / 2 - .2); scene.add(pit);
    const rimP = new THREE.Mesh(new THREE.RingGeometry(1, 1.25, 28), toon(0x6a6a72)); rimP.scale.set(.55, .35, 1); rimP.rotation.x = -Math.PI / 2; rimP.position.copy(pit.position).y += .002; scene.add(rimP); }

  // --- школа
  const school = new THREE.Group(); school.position.set(schoolX, 0, schoolZ); scene.add(school);
  const SD = {}; {
    const brick = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#e8875a'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8744a'; for (let y = 0; y < h; y += 32) for (let x = (y / 32 % 2) * 32; x < w; x += 64) g.fillRect(x + 2, y + 2, 60, 28); });
    brick.wrapS = brick.wrapT = THREE.RepeatWrapping; brick.repeat.set(6, 3);
    const wallM = new THREE.MeshToonMaterial({ map: brick }), trimM = toon(0xfaf4e8), roofM = toon(0x5a6a8a), glassM = toonRGB(0x7fc0f0, [[90, 140, 200], [200, 235, 255]]), doorM = toon(0x2f7f5a), goldM = toon(0xffc230);
    const add = (geo, m, x, y, z, p = school) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); p.add(o); o.castShadow = o.receiveShadow = true; return o; };
    add(new THREE.BoxGeometry(24, 7.2, 9), wallM, 0, 3.6, 4.5);
    add(new THREE.BoxGeometry(24.6, .5, 9.6), trimM, 0, 7.4, 4.5); add(new THREE.BoxGeometry(24, 1.4, 9), roofM, 0, 8.2, 4.5).scale.set(1, 1, 1);
    for (const sx of [-1, 1]) add(new THREE.BoxGeometry(1.7, 8.8, .6), trimM, sx * 1.65, 4.4, -.1); add(new THREE.BoxGeometry(5, 6.2, .6), trimM, 0, 5.7, -.1); // портал входа с проёмом
    for (const fl of [0, 1]) for (let i = -5; i <= 5; i++) { if (Math.abs(i) < 1.5) continue; const x = i * 2.0;
      add(new THREE.BoxGeometry(1.3, 1.6, .1), trimM, x, 2.2 + fl * 3.2, -.02); add(new THREE.BoxGeometry(1.1, 1.4, .1), glassM, x, 2.2 + fl * 3.2, -.06); add(new THREE.BoxGeometry(1.1, .06, .12), trimM, x, 2.2 + fl * 3.2, -.08); }
    const sign = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#2f5aa8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd24a'; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#fff'; g.font = 'bold 150px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ШКОЛА', w / 2, h / 2 + 8); });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.05), new THREE.MeshBasicMaterial({ map: sign })); sg.position.set(0, 6.9, -.42); sg.rotation.y = Math.PI; school.add(sg);
    // часы
    const clock = canvasTex(256, 256, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#222'; g.stroke(); g.fillStyle = '#222'; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.fillRect(128 + Math.cos(a) * 95 - 5, 128 + Math.sin(a) * 95 - 5, 10, 10); }
      g.lineCap = 'round'; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 50); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(190, 128); g.stroke(); });
    const ck = new THREE.Mesh(new THREE.CircleGeometry(.6, 32), new THREE.MeshBasicMaterial({ map: clock })); ck.position.set(0, 5.4, -.42); ck.rotation.y = Math.PI; school.add(ck);
    // крыльцо, ступени, проём, дверь (петля справа, если смотреть снаружи)
    add(new THREE.BoxGeometry(4.6, .12, 1.6), trimM, 0, .06, -.6); add(new THREE.BoxGeometry(4.6, .1, .5), trimM, 0, .16, -.15);
    add(new THREE.BoxGeometry(1.6, 2.6, .1), toon(0x1c1c24), 0, 1.3, .25); for (const sx of [-1, 1]) add(new THREE.BoxGeometry(.1, 2.6, .6), toon(0xd8cfc0), sx * .8, 1.3, -.05);
    const hinge = new THREE.Group(); hinge.position.set(-.72, 0, -.45); school.add(hinge); SD.door = hinge; // школа повёрнута: локальный −X = мировой... (см. rotation ниже)
    add(new THREE.BoxGeometry(1.44, 2.4, .08), doorM, .72, 1.3, 0, hinge); add(new THREE.BoxGeometry(1.0, .9, .1), glassM, .72, 1.75, 0, hinge); add(new THREE.BoxGeometry(.08, .35, .14), goldM, 1.3, 1.2, -.05, hinge);
    // звонок на стене
    const bell = new THREE.Group(); bell.position.set(1.7, 3.0, -.5); school.add(bell); SD.bell = bell;
    add(new THREE.BoxGeometry(.3, .3, .12), toon(0x555a66), 0, 0, .1, bell); const bc = add(new THREE.SphereGeometry(.26, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), goldM, 0, -.05, -.12, bell); bc.rotation.x = -Math.PI / 2;
    SD.hammer = add(new THREE.SphereGeometry(.06, 12, 8), toon(0x333333), .2, -.05, -.25, bell);
    // флагшток, клумбы, дорожка
    const fp = add(new THREE.CylinderGeometry(.05, .06, 9, 10), toon(0xd0d6de), 9, 4.5, -3.5); const flagG = new THREE.Group(); flagG.position.set(9, 8.3, -3.5); school.add(flagG); SD.flag = [];
    for (let k = 0; k < 6; k++) { const f = add(new THREE.BoxGeometry(.3, 1.0, .02), toon([0xffffff, 0x2f6fd0, 0xe33a3a][Math.floor(k / 2) % 3]), .15 + k * .3, 0, 0, flagG); SD.flag.push(f); }
    const pathM = toon(0xd8d2c2); const pth = add(new THREE.BoxGeometry(1.6, .02, schoolZ - 1.3), pathM, 0, .012, -(schoolZ - 1.3) / 2 - .6); pth.castShadow = false;
    for (const sx of [-1, 1]) for (let k = 0; k < 8; k++) { const b = add(new THREE.SphereGeometry(.38, 14, 10), toon(0x3f9a40), sx * (3.2 + k * 1.1), .28, -.9); b.scale.y = .8;
      for (let f = 0; f < 3; f++) add(new THREE.SphereGeometry(.07, 8, 6), toon([0xff5a7a, 0xffe14a, 0xffffff][(k + f) % 3]), sx * (3.2 + k * 1.1) + (f - 1) * .2, .55, -1.05 - f * .05); }
    school.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); inkAll(school, .025, o => !o.material.isMeshBasicMaterial && o !== pth);
  }
  // знак школьной остановки
  { const g = new THREE.Group(); g.position.set(stopW + BUS.L / 2 + 2.6, 0, 1.0); scene.add(g);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 2.6, 10), toon(0xcfd6de)); pole.position.y = 1.3; g.add(pole);
    const t = canvasTex(256, 256, (x) => { x.fillStyle = '#ffd21a'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#16161e'; x.font = 'bold 64px Inter, sans-serif'; x.textAlign = 'center'; x.fillText('ДЕТИ', 128, 110); x.font = 'bold 44px Inter, sans-serif'; x.fillText('ШКОЛА', 128, 190); });
    const sg = new THREE.Mesh(new THREE.BoxGeometry(.04, .62, .62), toon(0xffd21a)); sg.position.y = 2.45; g.add(sg); const face = new THREE.Mesh(new THREE.PlaneGeometry(.6, .6), new THREE.MeshBasicMaterial({ map: t })); face.position.set(.025, 2.45, 0); face.rotation.y = Math.PI / 2; g.add(face);
    const f2 = face.clone(); f2.position.x = -.025; f2.rotation.y = -Math.PI / 2; g.add(f2); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); }

  // --- автобус и люди внутри
  const bus = makeBus2(); scene.add(bus.root); bus.root.position.set(X0, ROADY, BUSZ);
  const cabin = new THREE.Group(); bus.body.add(cabin);
  const hero = makeHero(); cabin.add(hero.root); hero.space = cabin;
  const HP = buildHero(); const KP = buildKids(HP); const DP = buildDriver();
  const kids = KP.map(k => { const A = makeHero(Object.assign({ noPack: true, scale: .92 }, k.K.look)); cabin.add(A.root); A.space = cabin; return { A, P: k.P, K: k.K }; });
  const driver = makeHero({ hair: 'short', hairCol: 0x6a6a6a, hood: 0x2a4a7a, hoodD: 0x1a3a6a, jog: 0x2a2a36, skin: 0xf0c8a8, skinHex: '#f0c8a8', eye: ['#3a2010', '#6a4a30', '#a08060'], noPack: true, scale: 1.12 }); cabin.add(driver.root); driver.space = cabin;
  // кепка водителя
  { const cap = new THREE.Mesh(new THREE.SphereGeometry(.235, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon(0x2a4a7a)); cap.position.set(0, .07, -.01); driver.J.head.add(cap); const vis = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .02, 20, 1, false, -Math.PI / 2, Math.PI), toon(0x1a2a4a)); vis.position.set(0, .08, .16); driver.J.head.add(vis); ink(cap, .006); }
  // рюкзаки детей на коленях/сиденьях: сумка Гоши на сиденье рядом
  const bagM = toon(0xff8a20); const gBag = new THREE.Mesh(new THREE.BoxGeometry(.3, .34, .16), bagM); gBag.castShadow = true; cabin.add(gBag); ink(gBag, .01);
  { const s = KIDS[1].seat; const x = -BUS.L / 2 + .75 + s[0] * .84; gBag.userData.p0 = [x, BUS.FLOOR + .3, -(BUS.Wd / 2 - .5) - .22]; }
  const vikaBag = new THREE.Mesh(new THREE.BoxGeometry(.3, .34, .16), toon(0xa070ff)); vikaBag.castShadow = true; cabin.add(vikaBag); ink(vikaBag, .01);
  vikaBag.position.set(-BUS.L / 2 + .75 + 4 * .84, BUS.FLOOR + .62, (BUS.Wd / 2 - .5) - .22); vikaBag.rotation.z = .2;
  const inLight = new THREE.PointLight(0xfff2dc, 0, 7, 1); inLight.position.set(0, 2.1, 0); bus.body.add(inLight);
  const inLight2 = inLight.clone(); inLight2.position.x = -3; bus.body.add(inLight2);

  const busWX = w => X0 + busX(w);
  function doorOpen(w) { if (w < EV.doorsClose + .4) return 1 - smooth(seg(w, EV.doorsClose, EV.doorsClose + .28)) + .06 * Math.sin(Math.max(0, w - EV.doorsClose - .28) * 40) * Math.exp(-Math.max(0, w - EV.doorsClose - .28) * 12) * (w > EV.doorsClose + .28 ? 1 : 0);
    return smooth(seg(w, EV.doorsOpen, EV.doorsOpen + .45)); }
  function updBus(w) {
    bus.root.position.x = busWX(w); const b = busBody(w); bus.body.position.y = b.y; bus.body.rotation.set(b.roll, 0, b.pitch);
    const o = cl(doorOpen(w), 0, 1.05);
    // складные створки: каждая створка поворачивается к своему краю и складывается гармошкой
    bus.doors.forEach(h => { h.rotation.y = h.userData.s * o * 1.5; });
    bus.wheels.forEach(wh => { wh.rotation.z = -busX(w) / .5; });
    bus.wheelG.rotation.x = Math.sin(Math.PI * seg(w, EV.sway - .2, EV.swayEnd)) * 1.4;
    const stopped = w > EV.stopped - .3; bus.stopArm.rotation.y = stopped ? Math.PI / 2 * smooth(seg(w, EV.stopped - .3, EV.stopped + .1)) : 0;
    const fl = stopped || w < EV.busGo ? (Math.floor(w * 3) % 2) : -1; bus.flashers.forEach((f, i) => { f.material.emissive = f.material.emissive || new THREE.Color(); });
  }
  // мигалки: свой материал на каждую лампу
  bus.flashers.forEach((f, i) => { f.material = f.material.clone(); f.userData.base = f.material.color.clone(); f.userData.i = i; });
  function updFlash(w) { const on = (w < EV.busGo || w > EV.stopped - .3); bus.flashers.forEach(f => { const ph = (Math.floor(w * 3) + (f.position.z > 0 ? 0 : 1)) % 2; const lit = on && ph === 0; f.material.color.copy(f.userData.base).multiplyScalar(lit ? 1.8 : .6); }); }

  // --- частицы: пыль, листья, птицы
  const puffMax = 200, leafMax = 160;
  const puffs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.1, 2), toon(0xf3eee4), puffMax); puffs.frustumCulled = false; scene.add(puffs);
  const leafG = new THREE.PlaneGeometry(.09, .06); const leaves = new THREE.InstancedMesh(leafG, new THREE.MeshToonMaterial({ color: 0x9adf4a, side: THREE.DoubleSide }), leafMax); leaves.frustumCulled = false; scene.add(leaves);
  const birds = []; for (let i = 0; i < 7; i++) { const g = new THREE.Group(); const m = toon(0x2a2a3a); for (const s of [-1, 1]) { const wg = new THREE.Mesh(new THREE.BoxGeometry(.34, .02, .12), m); wg.position.x = s * .17; const piv = new THREE.Group(); piv.add(wg); g.add(piv); g.userData[s] = piv; } const bd = new THREE.Mesh(new THREE.SphereGeometry(.06, 8, 6), m); bd.scale.set(1, 1, 2); g.add(bd); scene.add(g); birds.push(g); }
  const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), E = new THREE.Euler();
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  function updParticles(w, camP) {
    let np = 0; const pp = (x, y, z, s) => { if (np >= puffMax || s <= 0) return; m4.compose(V.set(x, y, z), q0, S.set(s, s * .8, s)); puffs.setMatrixAt(np++, m4); };
    // выхлоп и пыль из-под колёс при старте и торможении
    const ex = busWX(w) - BUS.L / 2 - .3;
    for (const [w0, dur, n] of [[EV.busGo, 2.2, 14], [EV.brake, 1.6, 10], [EV.bump, 1.0, 10]]) { const a = w - w0; if (a < 0 || a > dur) continue;
      for (let k = 0; k < n; k++) { const b = a - k * .08; if (b < 0) continue; const bx = w0 === EV.bump ? bumpX : w0 === EV.brake ? busWX(w0 + k * .08) + BUS.L / 2 : busWX(w0 + k * .08) - BUS.L / 2 - .3;
        pp(bx - b * .6 + hash(k) * .4, .1 + b * .6 + ROADY + hash(k * 3) * .2, BUSZ + (hash(k * 7) - .5) * 2.4, (.6 + b * 2.4) * (1 - b / dur)); } }
    // пыль от бега к школе
    if (w > EV.hopLand && w < EV.inside) { for (let k = 0; k < 12; k++) { const w0 = EV.hopLand + k * .2, a = w - w0; if (a < 0 || a > .6) continue; const p = poseAt(HP, w0); const wp = cabin.localToWorld(V.set(p.x, .12, p.z)).clone(); pp(wp.x + (hash(k) - .5) * .3, .04 + a * .3, wp.z - a * .4, (.3 + a * 1.5) * (1 - a / .6)); } }
    puffs.count = np; puffs.instanceMatrix.needsUpdate = true;
    // листья кружат в воздухе вокруг камеры (вторичное движение всегда в кадре)
    let nl = 0; for (let i = 0; i < leafMax; i++) { const cx = Math.floor(camP.x / 10) * 10, cz = Math.floor(camP.z / 10) * 10;
      const bx = cx + (hash(i) * 30 - 15), bz = cz + (hash(i + 99) * 30 - 15); const fall = ((w * (.35 + hash(i * 3) * .3) + hash(i * 5)) % 1);
      const x = bx + Math.sin(w * 1.3 + i) * .6 + w * .4, z = bz + Math.cos(w * 1.1 + i * 2) * .5, y = 6 - fall * 6.2;
      if (y < 0) continue; if (z > BUSZ - 1.4 && z < BUSZ + 1.4 && Math.abs(x - busWX(w)) < 5.5 && y < 3) continue; // не внутри автобуса
      E.set(w * 3 + i, w * 2 + i * .7, w * 2.5); q0.setFromEuler(E); m4.compose(V.set(x, y, z), q0, S.set(1.3, 1.3, 1.3)); leaves.setMatrixAt(nl++, m4); }
    q0.identity(); leaves.count = nl; leaves.instanceMatrix.needsUpdate = true;
    birds.forEach((g, i) => { const a = w * .35 + i * .9; g.position.set(camP.x + 14 * Math.cos(a) + i * 2 - 7, 9 + 2 * Math.sin(w * .5 + i), camP.z + 18 + 6 * Math.sin(a)); g.rotation.y = -a; const f = Math.sin(w * 14 + i) * .7; g.userData[-1].rotation.z = -f; g.userData[1].rotation.z = f; });
  }
  function updSchool(w) {
    // дверь: открыта, захлопывается за героем, потом приоткрывается
    let o = 1.35; if (w > EV.schoolDoorClose) o = 1.35 * (1 - smooth(seg(w, EV.schoolDoorClose, EV.schoolDoorClose + .55))) + .25 * (1 - smooth(seg(w, EV.inside, EV.hide)));
    if (w > EV.hide) o = 0; if (w > EV.peek - .1) o = .75 * smooth(seg(w, EV.peek - .1, EV.peekOut + .1));
    SD.door.rotation.y = -o;
    const ring = w > EV.bell && w < EV.bell + 1.6 ? 1 : 0; SD.bell.rotation.z = ring * .12 * Math.sin(w * 60); SD.hammer.position.x = .2 + ring * .06 * Math.sin(w * 60);
    SD.flag.forEach((f, k) => { f.rotation.y = Math.sin(w * 4 - k * .8) * .25 * (k / 5 + .2); f.position.z = Math.sin(w * 4 - k * .8) * .06 * k; });
  }

  // --- титры
  const hud = new THREE.Scene(), hudCam = new THREE.OrthographicCamera(-960, 960, 540, -540, -10, 10);
  function textTex(lines, center, stroke) { const c = document.createElement('canvas'); c.width = 2048; c.height = 512; const g = c.getContext('2d'); g.textBaseline = 'middle'; g.lineJoin = 'round';
    const cx = center ? 1024 : 40; g.textAlign = center ? 'center' : 'left';
    lines.forEach(([t, sz, col], i) => { g.font = `800 ${sz}px "Inter", "DejaVu Sans", sans-serif`; const y = (center ? 256 : 150) + i * (sz * .95 + 20);
      g.lineWidth = sz * .2; g.strokeStyle = stroke; g.strokeText(t, cx, y + 8); g.strokeText(t, cx, y); g.fillStyle = col; g.fillText(t, cx, y); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
  const titles = [
    { t0: .7, t1: 2.3, lines: [['ЧАСТЬ 2', 150, '#ffffff'], ['в автобусе', 76, '#ffd34a']], x: -880, y: 330 },
    { t0: 5.5, t1: 6.7, lines: [['ДЕРЖИСЬ!', 200, '#ffd34a']], x: 0, y: 330, center: true },
    { t0: 8.15, t1: 9.6, lines: [['ЯМА!', 230, '#ff8a5a']], x: 0, y: 330, center: true },
    { t0: 12.9, t1: 13.9, lines: [['ДАЙ ПЯТЬ!', 190, '#8fe0ff']], x: 0, y: 330, center: true },
    { t0: 23.2, t1: 24.4, lines: [['ДЗЫНЬ!', 230, '#ffd34a']], x: 0, y: 300, center: true },
    { t0: 27.4, t1: 30.5, lines: [['УСПЕЛА!', 250, '#ffd34a']], x: 0, y: -330, center: true },
  ].map(T => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1024, 256), new THREE.MeshBasicMaterial({ map: textTex(T.lines, T.center, '#1b1230'), transparent: true, depthTest: false, toneMapped: false }));
    m.position.set(T.center ? 0 : T.x + 742, T.y, 0); hud.add(m); T.m = m; return T; });
  const vign = new THREE.Mesh(new THREE.PlaneGeometry(1920, 1080), new THREE.ShaderMaterial({ transparent: true, depthTest: false, toneMapped: false,
    vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy/vec2(960.,540.),0.,1.); }',
    fragmentShader: 'varying vec2 vU; void main(){ vec2 d=vU-.5; float v=smoothstep(.45,.95,length(d*vec2(1.25,1.))); gl_FragColor=vec4(0.05,0.02,0.12,v*.35); }' })); vign.renderOrder = -1; hud.add(vign);
  // линии скорости (рисованные штрихи по краям кадра) — в рывках и полёте
  const speedM = new THREE.ShaderMaterial({ transparent: true, depthTest: false, toneMapped: false, uniforms: { k: { value: 0 }, tt: { value: 0 } },
    vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy/vec2(960.,540.),0.,1.); }',
    fragmentShader: 'uniform float k,tt; varying vec2 vU; float h(float n){return fract(sin(n*91.7)*4375.5);} void main(){ vec2 d=(vU-.5)*vec2(1.78,1.); float a=atan(d.y,d.x); float r=length(d); float id=floor(a*60./6.2832); float on=step(.82,h(id+floor(tt*12.)*7.)); float m=on*smoothstep(.42,.75,r)*k; gl_FragColor=vec4(1.,1.,1.,m*.75); }' });
  const speedL = new THREE.Mesh(new THREE.PlaneGeometry(1920, 1080), speedM); hud.add(speedL);
  const flash = new THREE.Mesh(new THREE.PlaneGeometry(1920, 1080), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthTest: false, toneMapped: false })); hud.add(flash);
  // круг удара на «дай пять»
  const ringM = new THREE.MeshBasicMaterial({ color: 0xfff2a0, transparent: true, opacity: 0, depthTest: false, toneMapped: false }); const ring = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 48), ringM); hud.add(ring);
  const T_FIVE = tOf(EV.five), T_BUMP = tOf(EV.bump), T_BELL = tOf(EV.bell);
  function tOf(w) { let lo = 0, hi = DUR; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (W(m) < w) lo = m; else hi = m; } return lo; }
  function updHud(t) { titles.forEach(T => { const a = seg(t, T.t0, T.t0 + .2), b = 1 - seg(t, T.t1 - .2, T.t1); const v = Math.min(a, b); T.m.visible = v > 0;
      const pop = T.center ? (1 + .3 * Math.exp(-(t - T.t0) * 6) * Math.cos((t - T.t0) * 18)) : 1; T.m.scale.setScalar((T.center ? 1.1 : 1.45) * pop * (.8 + .2 * easeOut(a)));
      T.m.material.opacity = v; if (!T.center) T.m.position.x = T.x + 742 - 60 * (1 - easeOut(a)); });
    flash.material.opacity = Math.max(0, .55 - Math.abs(t - T_BUMP) * 3) + Math.max(0, .45 - Math.abs(t - T_FIVE) * 2.5) + Math.max(0, .35 - Math.abs(t - T_BELL) * 3);
    const rf = seg(t, T_FIVE, T_FIVE + .6); ring.visible = rf > 0 && rf < 1; ring.scale.setScalar(120 + 520 * easeOut(rf)); ringM.opacity = (1 - rf) * .9; ring.position.set(ringPos.x, ringPos.y, 0);
    speedM.uniforms.k.value = Math.max(seg(t, T_BUMP - .1, T_BUMP) * (1 - seg(t, T_BUMP + 1.4, T_BUMP + 2.2)), seg(t, tOf(EV.run), tOf(EV.run) + .3) * (1 - seg(t, tOf(EV.inside) - .3, tOf(EV.inside))) * .7);
    speedM.uniforms.tt.value = t; }
  const ringPos = new THREE.Vector2();

  // --- камеры
  const H = new THREE.Vector3(), Lk = new THREE.Vector3(), Pc = new THREE.Vector3(), tmp = new THREE.Vector3();
  const lerp = (a, b, u) => a + (b - a) * u;
  const hw = BUS.Wd / 2, FL = BUS.FLOOR, DX = BUS.doorX;
  const Lc = (v, x, y, z) => cabin.localToWorld(v.set(x, y, z)); // точка в осях автобуса → мир
  const kidHead = (i, v) => kids[i].A.J.head.getWorldPosition(v);
  const kidI = n => KIDS.findIndex(k => k.name === n);
  const KM = kidI('Миша'), KG = kidI('Гоша'), KS = kidI('Соня'), KL = kidI('Лёва');
  const V2 = new THREE.Vector3(), V3 = new THREE.Vector3();
  let shake = 0, inside = false;
  const shots = [
    { t0: 0, t1: .62, name: 'Двери хлоп', ins: false, f: (t) => { const u = t / .62; Lc(Pc, DX + .25 - .1 * u, 1.25, hw + 2.3 - 1.0 * easeOut(u)); Lc(Lk, DX - .05, 1.45, hw); shake = t > .3 ? .03 * Math.exp(-(t - .3) * 8) : 0; return 34; } },
    { t0: .62, t1: 1.35, name: 'Испуг лицо', ins: true, f: (t) => { Lc(Pc, DX + .18, FL + 1.12, hw - .14); Lk.copy(H); Lk.y -= .05; shake = .012 * Math.exp(-(t - .62) * 5); return 30 - (t - .62) * 4; } },
    { t0: 1.35, t1: 2.25, name: 'Зеркало старт', ins: false, f: (t) => { const u = (t - 1.35) / .9; Lc(Pc, BUS.L / 2 + 1.1, 1.95 + .05 * u, hw + 1.15 + .05 * u); Lc(Lk, -BUS.L / 2 + 1, 1.15, hw + .15); return 42; } },
    { t0: 2.25, t1: 3.45, name: 'Проход', ins: true, f: (t, w, p) => { const u = (t - 2.25) / 1.2; Lc(Pc, p.x - 2.3 + .2 * u, FL + 1.15, -.05); Lc(Lk, p.x, FL + .95, .05); return 36; } },
    { t0: 3.45, t1: 4.15, name: 'Гоша сумка', ins: true, f: (t, w, p) => { const s = kids[KG].P[0]; Lc(Pc, s.x + 1.1, FL + 1.55, .2 - (t - 3.45) * .15); kidHead(KG, Lk); Lk.lerp(H, .4); return 34; } },
    { t0: 4.15, t1: 5.0, name: 'Соня нет', ins: true, f: (t, w, p) => { const s = kids[KS].P[0]; Lc(Pc, s.x + .95, FL + 1.05, s.z - .55); kidHead(KS, Lk); Lk.y -= .08; return 28 + (t - 4.15) * 4; } },
    { t0: 5.0, t1: 5.45, name: 'Поворот снаружи', ins: false, f: (t, w) => { const bx = busWX(w); const u = (t - 5) / .45; Pc.set(bx + 7 - 2 * u, .6, BUSZ - 5.2); Lk.set(bx + 1 - 3 * u, 1.4, BUSZ); return 42; } },
    { t0: 5.45, t1: 6.75, name: 'Шатается', ins: true, f: (t, w, p) => { Lc(Pc, p.x - 2.0, FL + 1.45, 0); Lk.copy(H); Lk.y -= .35; shake = .025; return 38; } },
    { t0: 6.75, t1: 7.6, name: 'Идёт дальше', ins: true, f: (t, w, p) => { Lc(Pc, p.x + .25, FL + 1.1, -hw + .45); Lc(Lk, p.x - .2, FL + .95, .2); return 34; } },
    { t0: 7.6, t1: 8.08, name: 'Колесо в яму', ins: false, f: (t, w) => { Pc.set(bumpX + 2.6, .55, BUSZ + hw + 2.6); Lk.set(bumpX - .3, .3, BUSZ + hw - .2); shake = t > 7.98 ? .06 : 0; return 30; } },
    { t0: 8.08, t1: 9.35, name: 'Полёт облёт', ins: true, f: (t, w, p) => { const u = (t - 8.08) / 1.27; Lc(Pc, p.x + 1.7 - .3 * u, FL + 1.55, -.25 + .4 * smooth(u)); Lk.copy(H); Lk.y -= .25; return 40; } },
    { t0: 9.35, t1: 10.45, name: 'Плюх на место', ins: true, f: (t, w, p) => { Lc(Pc, -2.21 + 1.05, FL + 1.6, .05); Lc(Lk, -2.21, FL + .85, .55); shake = t > 10.28 ? .03 * Math.exp(-(t - 10.28) * 6) : 0; return 36; } },
    { t0: 10.45, t1: 11.05, name: 'Миша шок', ins: true, f: (t) => { kidHead(KM, Lk); Lc(Pc, -2.21 + .85, FL + 1.32, .4); Lk.y -= .04; return 26; } },
    { t0: 11.05, t1: 12.25, name: 'Вдвоём', ins: true, f: (t) => { const u = (t - 11.05) / 1.2; Lc(Pc, -2.21 + 1.45 - .3 * u, FL + 1.5, .5); Lc(Lk, -2.21, FL + 1.05, .62); return 34; } },
    { t0: 12.25, t1: 13.55, name: 'Дай пять', ins: true, f: (t, w) => { const hl = hero.J.wristL.getWorldPosition(V2), hr = kids[KM].A.J.wristR.getWorldPosition(V3); Lk.copy(hl).lerp(hr, .5); Lk.y -= .02; Lc(Pc, -2.21 + 1.0 - .12 * seg(t, 12.25, 13.5), FL + 1.38, -.3); shake = t > T_FIVE ? .02 * Math.exp(-(t - T_FIVE) * 5) : 0; return 34; } },
    { t0: 13.55, t1: 15.05, name: 'Смех в окне', ins: false, f: (t) => { const u = (t - 13.55) / 1.5; Lc(Pc, -2.21 + 1.1 - .35 * u, FL + 1.3, hw + 1.25); Lc(Lk, -2.21, FL + 1.05, .7); return 32; } },
    { t0: 15.05, t1: 16.35, name: 'В окно', ins: true, f: (t) => { Lc(Pc, -2.21 - .55, FL + 1.05, .05); Lc(Lk, -2.21 + .6, FL + 1.2, hw + 3); return 44; } },
    { t0: 16.35, t1: 17.45, name: 'Дрон', ins: false, f: (t, w) => { const bx = busWX(w), u = (t - 16.35) / 1.1; Pc.set(bx - 9 + 5 * u, 6.5 - 1.5 * u, BUSZ - 9 + 1.5 * u); Lk.set(bx + 6 + 8 * u, .8, BUSZ + 3 * u); return 44; } },
    { t0: 17.45, t1: 18.25, name: 'Подъезжает', ins: false, f: (t, w) => { Pc.set(stopW + BUS.L / 2 + 4.4, .45, BUSZ + 3.0); Lk.set(busWX(w) + 1.5, 1.4, BUSZ); return 34; } },
    { t0: 18.25, t1: 19.25, name: 'Тормоз', ins: true, f: (t, w) => { Lc(Pc, 2.35, FL + 1.45, -.2); Lc(Lk, -1.6, FL + .75, .25); shake = .015; return 46; } },
    { t0: 19.25, t1: 19.95, name: 'Двери открылись', ins: false, f: (t) => { const u = (t - 19.25) / .7; Lc(Pc, DX + .7 + .3 * u, 1.35, hw + 1.6 - .25 * u); Lc(Lk, DX, 1.25, hw); return 36; } },
    { t0: 19.95, t1: 21.45, name: 'Бежит к двери', ins: true, f: (t, w, p) => { Lc(Pc, DX - .95, FL + 1.2, -.3); Lk.copy(H); Lk.y -= .35; const lim = Lc(V2, DX - 3.5, FL + .9, .1); if (Lk.x < lim.x) Lk.x = lim.x; return 38; } },
    { t0: 21.45, t1: 22.4, name: 'Прыжок наружу', ins: false, f: (t, w, p) => { Lc(Pc, DX + 1.6, .55, hw + 2.6); Lk.copy(H); Lk.y -= .5; return 34; } },
    { t0: 22.4, t1: 23.2, name: 'Бег к школе', ins: false, f: (t, w, p) => { Lc(Pc, p.x + 2.4, .7, p.z + .2); Lk.copy(H); Lk.y -= .45; return 34; } },
    { t0: 23.2, t1: 23.75, name: 'Звонок', ins: false, f: (t) => { SD.bell.getWorldPosition(Lk); const u = (t - 23.2) / .55; Pc.set(Lk.x - .4, Lk.y - .3, Lk.z - 3.4 + 1.2 * easeOut(u)); shake = .01; return 28; } },
    { t0: 23.75, t1: 25.15, name: 'Проскочила', ins: false, f: (t, w, p) => { Pc.set(schoolX - 1.4, .55, schoolZ - 3.4 + (t - 23.75) * .4); Lk.set(schoolX - .2, 1.0, schoolZ + .2); return 36; } },
    { t0: 25.15, t1: 26.5, name: 'Автобус и школа', ins: false, f: (t, w) => { const u = (t - 25.15) / 1.35; Pc.set(schoolX - 7 + 1.2 * u, 4.6 + .4 * u, BUSZ - 5.5 + u * .5); Lk.set(schoolX - .5, 1.6, schoolZ - 2); return 40; } },
    { t0: 26.5, t1: 30.01, name: 'Палец вверх', ins: false, f: (t) => { const u = smooth((t - 26.5) / 3.5); Pc.set(schoolX + .35, 1.3, schoolZ - 4.0 + .9 * u); Lk.set(schoolX + .2, 1.1, schoolZ); return 34 - 4 * u; } },
  ];
  const shotAt = t => shots.find(s => t >= s.t0 && t < s.t1) || shots[shots.length - 1];

  function poseScene(t) {
    const w = W(t);
    updBus(w); updFlash(w); bus.root.updateMatrixWorld(true);
    const p = poseAt(HP, w); hero.root.visible = !p.hidden; applyPose(hero, p);
    kids.forEach(k => applyPose(k.A, poseAt(k.P, w)));
    applyPose(driver, poseAt(DP, w));
    // сумка Гоши: снимает её с сиденья, ставит обратно
    { const b = gBag.userData.p0, up = Math.sin(Math.PI * seg(w, EV.walk + 1.85, EV.walk + 2.45)); gBag.position.set(b[0], b[1] + .25 * up, b[2] + .12 * up); gBag.rotation.set(0, .3 * up, .15 * up); }
    hero.J.head.getWorldPosition(H); H.y += .12;
    updSchool(w);
    world.anim.forEach(a => { if (a.type === 'tree') a.o.rotation.z = Math.sin(w * .9 + a.ph) * .015; });
    const sh = shotAt(t); shake = 0; const fov = sh.f(t, w, p);
    inside = sh.ins;
    // ручная камера: шум + тряска на событиях
    const n = t * 1.3; const amp = inside ? 1.6 : 1; Pc.x += Math.sin(n * 1.7) * .01 * amp + shake * (Math.sin(t * 61) + .5 * Math.sin(t * 97)); Pc.y += Math.sin(n * 2.3 + 1) * .008 * amp + shake * Math.sin(t * 73 + 1); Pc.z += shake * .6 * Math.sin(t * 83 + 2);
    cam.position.copy(Pc); cam.fov = fov; cam.updateProjectionMatrix(); cam.up.set(0, 1, 0); cam.lookAt(Lk);
    if (inside) { const b = busBody(w); cam.rotateZ(b.roll * .8); }
    hemi.intensity = inside ? 1.55 : 1.05; inLight.intensity = inLight2.intensity = inside ? 5 : 0;
    const fx = Lk.x * .5 + Pc.x * .5, fz = Math.max(-8, Math.min(12, Lk.z * .5 + Pc.z * .5)); sun.target.position.set(fx, 0, fz); sun.position.set(fx + sunDir.x * 45, sunDir.y * 45, fz + sunDir.z * 45);
    const wide = sh.name === 'Дрон' || sh.name === 'Автобус и школа' ? 24 : 13; Object.assign(sun.shadow.camera, { left: -wide, right: wide, top: wide, bottom: -wide }); sun.shadow.camera.updateProjectionMatrix();
    updParticles(w, Pc);
    if (Math.abs(t - T_FIVE) < .7) { const hl = hero.J.wristL.getWorldPosition(V2); hl.project(cam); ringPos.set(hl.x * 960, hl.y * 540); }
    return { w, p };
  }

  // --- накопление подкадров
  const rtOpt = { type: THREE.HalfFloatType, colorSpace: THREE.LinearSRGBColorSpace, depthBuffer: true };
  const rtS = new THREE.WebGLRenderTarget(WIDTH, HEIGHT, rtOpt), rtA = new THREE.WebGLRenderTarget(WIDTH, HEIGHT, rtOpt), rtB = new THREE.WebGLRenderTarget(WIDTH, HEIGHT, rtOpt);
  const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
  const blendM = new THREE.ShaderMaterial({ uniforms: { a: { value: null }, b: { value: null }, k: { value: 1 } }, depthTest: false, toneMapped: false,
    vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform sampler2D a,b; uniform float k; varying vec2 vU; void main(){ gl_FragColor = mix(texture2D(a,vU), texture2D(b,vU), k); }' });
  const outM = new THREE.MeshBasicMaterial({ map: null, depthTest: false }); const fsBlend = new THREE.Mesh(fsGeo, blendM), fsOut = new THREE.Mesh(fsGeo, outM);
  const fsS1 = new THREE.Scene(); fsS1.add(fsBlend); const fsS2 = new THREE.Scene(); fsS2.add(fsOut);
  let SUB = opts.sub || 4;
  const jit = [[.25, .25], [-.25, -.25], [.25, -.25], [-.25, .25], [0, .4], [.4, 0], [0, -.4], [-.4, 0]];
  function renderFrame(n) {
    const t0 = n / FPS; let acc = rtA, oth = rtB;
    for (let i = 0; i < SUB; i++) { const ts = t0 + (SUB > 1 ? (i / SUB - .5) * .5 / FPS : 0);
      const sh0 = shotAt(t0); const tt = Math.max(sh0.t0, Math.min(sh0.t1 - 1e-4, ts));
      poseScene(tt);
      const [jx, jy] = SUB > 1 ? jit[i % 8] : [0, 0]; cam.setViewOffset(WIDTH, HEIGHT, jx, jy, WIDTH, HEIGHT);
      r.setRenderTarget(rtS); r.render(scene, cam);
      blendM.uniforms.a.value = oth.texture; blendM.uniforms.b.value = rtS.texture; blendM.uniforms.k.value = 1 / (i + 1);
      r.setRenderTarget(acc); r.render(fsS1, fsCam); [acc, oth] = [oth, acc]; }
    cam.clearViewOffset();
    outM.map = oth.texture; r.setRenderTarget(null); r.autoClear = true; r.render(fsS2, fsCam);
    r.autoClear = false; updHud(t0); r.render(hud, hudCam); r.autoClear = true;
  }
  return { renderer: r, scene, camera: cam, renderFrame, shots: shots.map(s => ({ name: s.name, start: Math.round(s.t0 * FPS), end: Math.round(s.t1 * FPS) })), FPS, FRAMES, WIDTH, HEIGHT, tOf };
}
function canvasTex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
