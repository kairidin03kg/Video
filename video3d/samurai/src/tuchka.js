// ТУЧКА-САМУРАЙ — 3D-персонаж по «Якорю персонажа» (самурай_продакшн.md, часть 2.1).
// Оси: вперёд +Z, вверх +Y, левая рука персонажа в сторону +X. Рост ≈ 0.98 м (половина взрослого самурая).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const TAU = Math.PI * 2;
function canvasTex(w, h, fn, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }

// лакированные пластины, связанные красными шнурами (одоси)
export function lameTex(base = '#1d2d52', cord = '#b51f2b', bands = 6, cols = 9) {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const bh = h / bands;
    for (let b = 0; b < bands; b++) {
      const y = b * bh; const gr = g.createLinearGradient(0, y, 0, y + bh); gr.addColorStop(0, 'rgba(255,255,255,.10)'); gr.addColorStop(.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.35)');
      g.fillStyle = gr; g.fillRect(0, y, w, bh);
      g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, y + bh - 3, w, 3);
      // шнуры: короткие вертикальные стежки
      for (let c = 0; c < cols; c++) { const x = (c + .5) * w / cols; g.fillStyle = cord; g.fillRect(x - 3.5, y + bh * .1, 7, bh * .55); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 2, y + bh * .1, 1.5, bh * .55); }
      // перекрестья по низу пластины
      
    }
  });
}
const wrapTex = () => canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#e9e2cf'; g.fillRect(0, 0, w, h); g.fillStyle = '#151515';
  for (let y = -32; y < h + 32; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w / 2, y + 14); g.lineTo(w, y); g.lineTo(w, y + 18); g.lineTo(w / 2, y + 32); g.lineTo(0, y + 18); g.fill(); } });
const domeTex = () => canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#1b2a4c'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 32; i++) { const x = i * w / 32; g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x, 0, 3, h); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x + 3, 0, 4, h);
    for (let y = 30; y < h; y += 34) { g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(x + 16, y, 3.2, 0, TAU); g.fill(); } } });
const strawTex = () => canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#c7a467'; g.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { g.strokeStyle = `rgba(${90 + Math.random() * 60},${70 + Math.random() * 40},30,.5)`; g.lineWidth = 1; const y = Math.random() * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (Math.random() - .5) * 6); g.stroke(); } });

export function makeTuchka() {
  const M = {
    cloud: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .82, sheen: 1, sheenColor: new THREE.Color(0xdde8ff), sheenRoughness: .45, emissive: 0xffffff, emissiveIntensity: .06 }),
    eye: new THREE.MeshPhysicalMaterial({ color: 0x3b2414, roughness: .18, clearcoat: 1, clearcoatRoughness: .05 }),
    eyeIris: new THREE.MeshPhysicalMaterial({ color: 0x6a3f1f, roughness: .3, clearcoat: 1 }),
    white: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    brow: new THREE.MeshStandardMaterial({ color: 0x2e2018, roughness: .7 }),
    mouth: new THREE.MeshStandardMaterial({ color: 0x4a1c22, roughness: .6 }),
    lacq: new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: lameTex(), roughness: .32, clearcoat: 1, clearcoatRoughness: .12 }),
    lacq2: new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: lameTex('#1d2d52', '#b51f2b', 1, 12), roughness: .32, clearcoat: 1, clearcoatRoughness: .12, side: THREE.DoubleSide }),
    navy: new THREE.MeshPhysicalMaterial({ color: 0x1d2d52, roughness: .3, clearcoat: 1, clearcoatRoughness: .1 }),
    dome: new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: domeTex(), roughness: .35, clearcoat: .7, clearcoatRoughness: .3, metalness: .1 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xc98f22, metalness: 1, roughness: .34 }),
    red: new THREE.MeshStandardMaterial({ color: 0xc8202c, roughness: .55 }),
    obi: new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: .8 }),
    saya: new THREE.MeshPhysicalMaterial({ color: 0x0c0c0e, roughness: .2, clearcoat: 1, clearcoatRoughness: .05 }),
    tsuka: new THREE.MeshStandardMaterial({ map: wrapTex(), roughness: .75 }),
    straw: new THREE.MeshStandardMaterial({ map: strawTex(), roughness: .9 }),
    tabi: new THREE.MeshStandardMaterial({ color: 0xf7f5ef, roughness: .85 }),
    bolt: new THREE.MeshStandardMaterial({ color: 0xffe14a, emissive: 0xffc400, emissiveIntensity: 1.6, roughness: .4 }),
    iron: new THREE.MeshStandardMaterial({ color: 0x6d6f73, metalness: .85, roughness: .45 }),
  };
  const J = {};
  const joint = (name, parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.name = name; g.position.set(x, y, z); parent.add(g); J[name] = g; return g; };
  const add = (parent, geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const sph = (r, a = 48, b = 32) => new THREE.SphereGeometry(r, a, b);
  const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 10, 24);

  const root = new THREE.Group(); root.name = 'Тучка'; root.userData.vz = 'Тучка';
  const hips = joint('hips', root, 0, .225, 0);
  const body = joint('body', hips, 0, .02, 0);
  // тело-облачко (под доспехом)
  add(body, sph(.13), M.cloud, 0, .14, 0, 1, 1.08, .9);
  // до (кираса)
  const doPts = [[.137, -.02], [.15, .04], [.158, .12], [.156, .2], [.138, .25], [.11, .275]].map(p => new THREE.Vector2(p[0], p[1]));
  const doM = add(body, new THREE.LatheGeometry(doPts, 64), M.lacq, 0, 0, 0, 1, 1, .86); M.lacq.side = THREE.DoubleSide;
  M.lacq.map.repeat.set(2, 1);
  // герб-круг на груди
  const mon = new THREE.Group(); mon.position.set(0, .16, .136); body.add(mon); mon.rotation.x = -.08;
  add(mon, new THREE.TorusGeometry(.03, .006, 12, 40), M.gold); add(mon, new THREE.CircleGeometry(.03, 40), M.navy, 0, 0, -.001);
  add(mon, new THREE.CircleGeometry(.012, 30), M.gold, 0, 0, .001);
  // пояс-оби
  add(body, new THREE.TorusGeometry(.142, .02, 14, 64), M.obi, 0, .0, 0, 1, 1, .86).rotation.x = Math.PI / 2;
  // кусадзури: 5 пластин-юбок
  for (let i = 0; i < 5; i++) { const th = i * TAU / 5; const g = new THREE.CylinderGeometry(.146, .172, .1, 16, 1, true, th - .58, 1.16);
    const k = add(body, g, M.lacq, 0, -.06, 0, 1, 1, .88); k.material = M.lacq; }
  // мечи на ЛЕВОМ бедре (+X): катана сверху, вакидзаси снизу
  const swords = joint('swords', body, .118, .0, .035); swords.rotation.set(-.26, .1, .08);
  const sword = (len, tl, y, s) => { const g = new THREE.Group(); g.position.y = y; swords.add(g);
    const path = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -.006 * s, -len * .5), new THREE.Vector3(0, -.002 * s, -len)]);
    add(g, new THREE.TubeGeometry(path, 24, .013 * s, 12), M.saya); add(g, sph(.0135 * s, 16, 12), M.saya, 0, -.002 * s, -len);
    add(g, new THREE.CylinderGeometry(.03 * s, .03 * s, .007, 32), M.gold, 0, 0, .008).rotation.x = Math.PI / 2; // цуба
    const ts = add(g, new THREE.CylinderGeometry(.012 * s, .013 * s, tl, 16), M.tsuka, 0, 0, .012 + tl / 2); ts.rotation.x = Math.PI / 2; ts.material.map.repeat.set(1, 3);
    add(g, sph(.0135 * s, 16, 12), M.gold, 0, 0, .014 + tl, 1, 1, .6); return g; };
  J.katana = sword(.46, .14, .012, 1); J.wakizashi = sword(.32, .1, -.03, .85);
  // --- плечи и руки
  const chest = joint('chest', body, 0, .22, 0);
  for (const s of [1, -1]) { const n = s > 0 ? 'L' : 'R';
    const sh = joint('sh' + n, chest, s * .16, .02, 0);
    add(sh, sph(.052), M.cloud, 0, -.01, 0);
    add(sh, cap(.042, .05), M.cloud, 0, -.055, 0);
    // содэ: три пластины на плече
    const sode = new THREE.Group(); sode.position.set(s * .012, .005, 0); sh.add(sode); J['sode' + n] = sode;
    const sg = new THREE.CylinderGeometry(.062, .074, .11, 20, 1, true, s > 0 ? Math.PI / 2 - .9 : -Math.PI / 2 - .9, 1.8);
    add(sode, sg, M.lacq, -s * .03, -.045, 0);
    const el = joint('el' + n, sh, 0, -.1, 0);
    add(el, cap(.04, .045), M.cloud, 0, -.04, 0);
    add(el, new THREE.CylinderGeometry(.045, .041, .06, 24, 1), M.navy, 0, -.045, 0); // котэ (наручь)
    add(el, new THREE.TorusGeometry(.044, .005, 8, 30), M.gold, 0, -.016, 0).rotation.x = Math.PI / 2;
    const hand = joint('hand' + n, el, 0, -.092, 0);
    add(hand, sph(.036), M.cloud, 0, -.018, 0, 1, .95, .8);
    const fingers = []; for (let f = 0; f < 3; f++) { const fg = joint('f' + n + f, hand, (f - 1) * .02, -.04, .005); add(fg, cap(.011, .02), M.cloud, 0, -.015, 0); fingers.push(fg); }
    const th = joint('th' + n, hand, s * -.03, -.02, .022); add(th, cap(.011, .018), M.cloud, 0, -.012, 0); th.rotation.z = s * .6;
    J['fingers' + n] = fingers; }
  { const mp = new THREE.Group(); mp.visible = false; J.handR.add(mp); mp.position.set(0, -.05, .045); J.masuProp = mp; const mw = new THREE.MeshStandardMaterial({ color: 0xd8b98a, roughness: .7 });
    for (const [x, z, sx, sz] of [[0, .035, .08, .008], [0, -.035, .08, .008], [.035, 0, .008, .08], [-.035, 0, .008, .08], [0, 0, .08, .08]]) { const b = add(mp, new THREE.BoxGeometry(sx, sz === .08 && sx === .08 ? .006 : .05, sz), mw, x, sz === .08 && sx === .08 ? -.022 : 0, z); }
    add(mp, new THREE.SphereGeometry(.034, 16, 8, 0, TAU, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf7f3e8, roughness: .7 }), 0, .005, 0, 1, .5, 1); }
  // --- ноги
  for (const s of [1, -1]) { const n = s > 0 ? 'L' : 'R';
    const hp = joint('hip' + n, hips, s * .066, 0, 0);
    add(hp, cap(.048, .05), M.cloud, 0, -.045, 0);
    const kn = joint('kn' + n, hp, 0, -.095, 0);
    add(kn, cap(.044, .04), M.cloud, 0, -.04, 0);
    add(kn, new THREE.CylinderGeometry(.05, .045, .07, 20, 1, true, -1.1, 2.2), M.lacq, 0, -.04, .004); // сунэатэ
    const ft = joint('ft' + n, kn, 0, -.088, 0);
    add(ft, new RoundedBoxGeometry(.068, .045, .11, 4, .02), M.tabi, 0, .005, .025);
    add(ft, new RoundedBoxGeometry(.074, .012, .122, 2, .005), M.straw, 0, -.022, .025);
    add(ft, new THREE.TorusGeometry(.034, .004, 6, 20, Math.PI), M.straw, 0, -.02, .05, 1, .9, 1).rotation.y = Math.PI / 2; }
  // --- голова-облако
  const neck = joint('neck', chest, 0, .03, 0);
  const head = joint('head', neck, 0, .16, .005);
  const headCloud = new THREE.Group(); head.add(headCloud); J.headCloud = headCloud;
  add(headCloud, sph(.172, 64, 48), M.cloud, 0, 0, 0, 1.08, 1, 1);
  for (const [x, y, z, r] of [[.15, -.085, .02, .075], [-.15, -.085, .02, .075], [.09, -.12, .07, .06], [-.09, -.12, .07, .06], [0, -.125, -.06, .09], [.13, -.06, -.09, .08], [-.13, -.06, -.09, .08], [0, -.05, -.14, .09]])
    add(headCloud, sph(r), M.cloud, x, y, z);
  // облако из макушки шлема (живое)
  const top = joint('cloudTop', head, 0, .28, -.015);
  for (const [x, y, z, r] of [[0, 0, 0, .078], [.06, -.014, .03, .056], [-.062, -.008, .02, .06], [.012, .045, -.012, .055], [-.025, -.012, -.06, .058], [.05, .024, -.04, .048], [-.035, .03, .04, .045]])
    add(top, sph(r), M.cloud, x, y, z);
  // глаза
  const face = joint('face', head, 0, 0, 0);
  J.eyes = [];
  for (const s of [1, -1]) { const eg = new THREE.Group(); eg.position.set(s * .066, .005, .158); eg.rotation.y = s * .36; face.add(eg);
    const e = add(eg, sph(.05, 40, 30), M.eye, 0, 0, 0, .82, 1.08, .38);
    add(eg, sph(.03, 30, 20), M.eyeIris, 0, -.016, .011, .8, .7, .25);
    add(eg, sph(.0125, 16, 12), M.white, s * .012, .02, .022);
    add(eg, sph(.0065, 12, 10), M.white, -s * .012, -.018, .022);
    const lid = new THREE.Group(); lid.visible = false; eg.add(lid); eg.userData.lid = lid;
    const lc = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.036, .004, .02), new THREE.Vector3(0, -.018, .026), new THREE.Vector3(.036, .004, .02));
    add(lid, new THREE.TubeGeometry(lc, 20, .0055, 8), M.brow);
    for (const k of [-1, 1]) { const ls = add(lid, new THREE.CylinderGeometry(.0028, .0015, .014, 6), M.brow, s * .036 * (k > 0 ? 1 : .55) * (k > 0 ? 1 : 1), k > 0 ? .006 : -.004, .021); ls.rotation.z = s * (k > 0 ? -1.1 : -.6); }
    J.eyes.push(eg); }
  // брови: тонкие дуги
  J.brows = [];
  for (const s of [1, -1]) { const bg = new THREE.Group(); bg.position.set(s * .068, .076, .156); bg.rotation.y = s * .38; face.add(bg);
    const crv = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.028, -.004, 0), new THREE.Vector3(0, .012, .004), new THREE.Vector3(.028, -.004, 0));
    add(bg, new THREE.TubeGeometry(crv, 16, .0055, 8), M.brow); J.brows.push(bg); }
  // рот: улыбка / открытый «о»
  const mouth = joint('mouth', face, 0, -.064, .16); mouth.rotation.x = -.35;
  const mcrv = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.02, .004, 0), new THREE.Vector3(0, -.01, .002), new THREE.Vector3(.02, .004, 0));
  J.mSmile = add(mouth, new THREE.TubeGeometry(mcrv, 16, .0045, 8), M.mouth);
  J.mO = add(mouth, sph(.018, 24, 16), M.mouth, 0, -.004, -.004, 1, 1.2, .45);
  // шлем кабуто
  const helm = joint('helmet', head, 0, .1, 0); J.kabuto = helm;
  const dg = new THREE.SphereGeometry(.2, 72, 24, 0, TAU, .17 * Math.PI, .33 * Math.PI);
  add(helm, dg, M.dome, 0, 0, 0, 1.03, .96, 1).material.side = THREE.DoubleSide;
  add(helm, new THREE.TorusGeometry(.034, .007, 10, 30), M.gold, 0, .19, 0).rotation.x = Math.PI / 2; // тэхэн (кольцо макушки)
  add(helm, new THREE.TorusGeometry(.205, .008, 10, 80), M.gold, 0, .005, 0, 1.03, 1, 1).rotation.x = Math.PI / 2;
  // козырёк
  const vis = add(helm, new THREE.CylinderGeometry(.212, .235, .018, 48, 1, true, -1.0, 2.0), M.navy, 0, -.006, .004, 1.03, 1, 1);
  // сикоро: 5 пластин, открыты спереди
  for (let i = 0; i < 4; i++) { const g = new THREE.CylinderGeometry(.203 + i * .009, .214 + i * .009, .036, 64, 1, true, 1.15, TAU - 2.3);
    add(helm, g, M.lacq2, 0, -.014 - i * .03, -.005, 1.03, 1, 1); }
  // фукигаэси: отвороты
  for (const s of [1, -1]) { const f = add(helm, new RoundedBoxGeometry(.075, .06, .012, 3, .005), M.lacq, s * .19, -.02, .1); f.rotation.set(0, s * 1.05, s * -.25); }
  // маэдатэ: золотой полумесяц
  const cres = new THREE.Shape(); cres.absarc(0, 0, .1, Math.PI * 1.04, Math.PI * 1.96, false); cres.absarc(0, .036, .09, Math.PI * 1.9, Math.PI * 1.1, true);
  const md = add(helm, new THREE.ExtrudeGeometry(cres, { depth: .006, bevelEnabled: true, bevelSize: .0025, bevelThickness: .0025, curveSegments: 48 }), M.gold, 0, .175, .18); md.rotation.x = -.3;
  add(helm, new THREE.CylinderGeometry(.02, .024, .022, 6), M.gold, 0, .085, .19).rotation.x = Math.PI / 2 - .3; // основание
  // шлем викинга (для кадра 52), скрыт
  const vik = joint('viking', head, 0, .1, 0); vik.visible = false;
  add(vik, new THREE.SphereGeometry(.205, 64, 24, 0, TAU, .17 * Math.PI, .33 * Math.PI), M.iron, 0, 0, 0, 1.03, .98, 1).material.side = THREE.DoubleSide;
  add(vik, new THREE.TorusGeometry(.208, .014, 10, 80), M.iron, 0, .0, 0, 1.03, 1, 1).rotation.x = Math.PI / 2;
  add(vik, new THREE.TorusGeometry(.036, .008, 10, 30), M.iron, 0, .19, 0).rotation.x = Math.PI / 2;
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4; const r = add(vik, new THREE.TorusGeometry(.2, .009, 8, 40, Math.PI * .34), M.iron, 0, .0, 0, 1.03, 1, 1); r.rotation.set(0, a, Math.PI / 2 + .26); }
  add(vik, new RoundedBoxGeometry(.03, .1, .012, 2, .005), M.iron, 0, -.04, .205).rotation.x = .12; // наносник
  // молния злости
  const bs = new THREE.Shape(); [[0, 0], [.03, .05], [.015, .052], [.04, .1], [-.002, .045], [.014, .043], [-.012, 0]].forEach((p, i) => i ? bs.lineTo(p[0], p[1]) : bs.moveTo(p[0], p[1]));
  const bolt = joint('bolt', head, .2, .33, .08); bolt.visible = false;
  add(bolt, new THREE.ExtrudeGeometry(bs, { depth: .01, bevelEnabled: false }), M.bolt, 0, -.05, 0, 1.3, 1.3, 1).rotation.z = -.3;
  add(bolt, new THREE.ExtrudeGeometry(bs, { depth: .01, bevelEnabled: false }), M.bolt, -.3, -.04, 0, 1, 1, 1).rotation.z = .4;

  return { root, J, M, pose: P => applyPose({ J, M }, P) };
}

// --- поза. Все поля необязательны.
const WHITE = new THREE.Color(0xffffff), GREY = new THREE.Color(0x737c8e);
export function applyPose(A, P = {}) {
  const { J, M } = A; const r = (o, v = [0, 0, 0]) => o.rotation.set(v[0] || 0, v[1] || 0, v[2] || 0);
  r(J.hips, P.hips); J.hips.position.y = .225 + (P.drop || 0);
  r(J.body, P.body); r(J.chest, P.chest); r(J.neck, P.neck); r(J.head, P.head);
  for (const n of ['L', 'R']) { const s = n === 'L' ? 1 : -1;
    const a = P['arm' + n] || [0, 0, .2 * s]; r(J['sh' + n], a); r(J['el' + n], [-(P['elbow' + n] ?? .25), 0, 0]);
    r(J['hand' + n], P['hand' + n]); const g = P['grip' + n] ?? .3; J['fingers' + n].forEach(f => f.rotation.x = g * 1.4);
    J['sode' + n].rotation.z = -(a[2] - .2 * s) * .5; J['sode' + n].rotation.x = -(a[0] || 0) * .3;
    const l = P['leg' + n] || [0, 0, 0]; r(J['hip' + n], l); r(J['kn' + n], [P['knee' + n] || 0, 0, 0]); r(J['ft' + n], [P['foot' + n] ?? -(l[0] || 0) - (P['knee' + n] || 0), 0, 0]); }
  // лицо
  const F = Object.assign({ lookX: 0, lookY: 0, blink: 0, brow: 0, browIn: 0, mouth: 'smile', open: 0, smile: .5 }, P.face || {});
  J.eyes.forEach((e, i) => { const s = i ? -1 : 1; const shut = F.blink > .8; e.children.forEach(c => { if (c !== e.userData.lid) c.visible = !shut; }); e.userData.lid.visible = shut; e.scale.y = shut ? 1 : Math.max(.15, 1 - F.blink); e.children.slice(1).forEach(c => { c.position.x = (c.userData.x0 ??= c.position.x) + F.lookX * .009; c.position.y = (c.userData.y0 ??= c.position.y) + F.lookY * .009; }); });
  J.brows.forEach((b, i) => { const s = i ? -1 : 1; b.position.y = .076 + (F.brow + (i ? F.browR || 0 : F.browL || 0)) * .012; b.rotation.z = s * F.browIn * .45; });
  const o = F.mouth === 'o'; J.mSmile.visible = !o; J.mO.visible = o; J.mO.scale.set(.8 + F.open * .5, (.8 + F.open * .9) * 1.2, .45);
  J.mSmile.scale.set(1, F.mouth === 'frown' ? -1 : (F.mouth === 'flat' ? .15 : 1) * (.4 + F.smile), 1);
  // облако-эмоция
  const E = Object.assign({ grey: 0, expand: 0, bolt: 0, bright: 0 }, P.cloud || {});
  M.cloud.color.copy(WHITE).lerp(GREY, E.grey); M.cloud.emissiveIntensity = .06 + E.bright * .25 - E.grey * .05;
  M.cloud.sheenColor.set(E.grey > .3 ? 0xa0a8b8 : 0xdde8ff);
  const ex = 1 + E.expand * .25 + E.bright * .08; J.cloudTop.scale.setScalar(ex); J.headCloud.scale.setScalar(1 + E.expand * .04);
  J.bolt.visible = E.bolt > 0; J.bolt.scale.setScalar(Math.max(.01, E.bolt));
  J.masuProp.visible = !!P.masu;
  J.kabuto.visible = !P.viking; J.viking.visible = !!P.viking;
  if (P.root) { A.root?.position?.set(...P.root); }
}
