// Сборка миров для раскадровки и рендер ключевых кадров (9:16).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeTuchka } from './tuchka.js';
import * as JP from './japan.js';

export const PRESETS = {
  morning: { sky: { top: 0x3b77d4, hor: 0xf4dfc4, sun: new THREE.Vector3(.75, .32, -.3), sunCol: 0xffe2b8, glow: .9 }, sun: [0xffdcae, 2.7], hemi: [0xdbe8ff, 0x6f7f4a, .9], fog: [0xdbe3ea, 120, 1700], exp: 1.0 },
  fog: { sky: { top: 0x9fb6cc, hor: 0xe7ecef, sun: new THREE.Vector3(.5, .6, -.4), sunCol: 0xfff6e0, glow: .5 }, sun: [0xfff0d8, 1.1], hemi: [0xf2f6fa, 0x8a957a, 1.55], fog: [0xe3e8eb, 4, 75], exp: 1.05 },
  day: { sky: { top: 0x1f62cf, hor: 0xcfe2f4, sun: new THREE.Vector3(.35, .85, -.4), sunCol: 0xffffff, glow: .6 }, sun: [0xfff6e6, 3.0], hemi: [0xd6e6ff, 0x5f7a40, .85], fog: [0xd2e0ec, 200, 2200], exp: 1.0 },
  golden: { sky: { top: 0x3a68c0, hor: 0xffc58a, sun: new THREE.Vector3(-.8, .2, -.35), sunCol: 0xffc070, glow: 1.2 }, sun: [0xffb565, 2.8], hemi: [0xffe2c4, 0x5a5a3a, .8], fog: [0xf0cfa8, 150, 1600], exp: 1.0 },
  store: { sky: null, sun: [0xffe0a8, 2.2], hemi: [0xffe9cc, 0x4a3a2a, .7], fog: null, exp: 1.05 },
  town: { sky: { top: 0x2a6ad2, hor: 0xffe3bd, sun: new THREE.Vector3(-.5, .45, .6), sunCol: 0xffe0b0, glow: .9 }, sun: [0xffe1b3, 2.8], hemi: [0xe0ecff, 0x6a6a4a, .9], fog: [0xe9e2d6, 80, 900], exp: 1.0 },
  flash: { sky: { top: 0xffcf8a, hor: 0xfff2dc, sun: new THREE.Vector3(0, .3, 1), sunCol: 0xffffff, glow: 1.5 }, sun: [0xfff0d8, 2.4], hemi: [0xfff2e0, 0xffd9a8, 1.3], fog: null, exp: 1.05 },
};

export function createBoard(canvas, W = 720, H = 1280, SS = 1.25) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(Math.round(W * SS), Math.round(H * SS), false);
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.outputColorSpace = THREE.SRGBColorSpace;
  const envTex = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture;
  const cam = new THREE.PerspectiveCamera(40, W / H, .03, 5000);
  const T = makeTuchka(); T.root.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  const worlds = {};
  // свет мира
  function lights(scene) { const sun = new THREE.DirectionalLight(0xffffff, 2.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; scene.add(sun, sun.target);
    const hemi = new THREE.HemisphereLight(0xffffff, 0x555555, 1); scene.add(hemi); scene.environment = envTex; scene.environmentIntensity = .45; return { sun, hemi }; }
  function applyPreset(w, name, focus, shadowR) { const P = PRESETS[name]; w.preset = name;
    if (w.sky) w.scene.remove(w.sky); w.sky = P.sky ? JP.makeSky(w.scene, P.sky) : null;
    w.L.sun.color.set(P.sun[0]); w.L.sun.intensity = P.sun[1]; w.L.hemi.color.set(P.hemi[0]); w.L.hemi.groundColor.set(P.hemi[1]); w.L.hemi.intensity = P.hemi[2];
    w.scene.fog = P.fog ? new THREE.Fog(P.fog[0], P.fog[1], P.fog[2]) : null; R.toneMappingExposure = P.exp;
    const sd = (P.sky ? P.sky.sun : new THREE.Vector3(.3, .8, .5)).clone().normalize();
    w.L.sun.target.position.copy(focus); w.L.sun.position.copy(focus).addScaledVector(sd, 120);
    const sc = w.L.sun.shadow.camera; sc.left = sc.bottom = -shadowR; sc.right = sc.top = shadowR; sc.near = 1; sc.far = 400; sc.updateProjectionMatrix();
    if (w.fogFx) w.fogFx.visible = name === 'fog'; }

  // ===================== ГЛАВНЫЙ МИР: лагерь, долина Сэкигахара =====================
  function buildMain() { const scene = new THREE.Scene(); const L = lights(scene);
    const path = (x, z) => { if (z > 2 || z < -230) return 9; const cx = Math.sin(z * .04) * 4; return Math.abs(x - cx) / 2.6; };
    const terrain = JP.makeTerrain({ bumps: [[0, 0, 55, 9], [0, 45, 70, 6], [-130, -280, 48, 30], [170, -320, 80, 22], [-280, -90, 90, 26], [90, 140, 90, 15], [-90, 160, 110, 18], [300, -60, 110, 30], [0, -520, 160, 40]], path, seed: 3 });
    scene.add(terrain); const h = terrain.userData.h; const G = (x, z) => new THREE.Vector3(x, h(x, z), z);
    const far = new THREE.Group(); JP.mountains(far, 5, 1150, 16, 160, 380, 0x58796f); JP.mountains(far, 9, 1500, 12, 260, 520, 0x7f99a6); JP.cloudsFar(far, 4, 14); scene.add(far);
    // --- лагерь (центр 0,0)
    const camp = new THREE.Group(); scene.add(camp);
    const mk = (x, z, ry, len) => { const m = JP.maku(len, 1.7, 'west'); m.position.copy(G(x, z)).y -= .05; m.rotation.y = ry; camp.add(m); };
    mk(0, 8, 0, 16); mk(-8, 0, Math.PI / 2, 16); mk(8, 0, Math.PI / 2, 16); mk(-5.5, -8, 0, 5); mk(5.5, -8, 0, 5);
    for (const [x, z] of [[-8.4, 8.4], [8.4, 8.4], [-8.4, -8.4], [8.4, -8.4], [-3, -8.6], [3, -8.6], [-8.6, -3], [8.6, 3], [-14, -6], [12, -12], [-11, 14], [15, 6]]) { const n = JP.nobori('west', 4.4, x * 7 + z); n.position.copy(G(x, z)); n.rotation.y = .4 + x * .1; camp.add(n); }
    const mat = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .9), new THREE.MeshStandardMaterial({ map: (() => { const t = JP.flagTex('#b9b276', '#b9b276', 'none'); return t; })(), roughness: .9 })); mat.material = new THREE.MeshStandardMaterial({ color: 0xc2b882, roughness: .95 }); mat.rotation.x = -Math.PI / 2; mat.position.copy(G(0, 0)).y += .02; mat.receiveShadow = true; camp.add(mat);
    // стойка с копьями, бочонок, ящики
    const wood = new THREE.MeshStandardMaterial({ color: 0x5a3d26, roughness: .85 });
    const rack = new THREE.Group(); rack.position.copy(G(-5.5, 5.5)); camp.add(rack); for (const x of [-.8, .8]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.08, 1.4, .08), wood); p.position.set(x, .7, 0); rack.add(p); } const bar = new THREE.Mesh(new THREE.BoxGeometry(1.8, .08, .08), wood); bar.position.y = 1.2; rack.add(bar);
    for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, 3, 6), wood); s.position.set(-.7 + i * .28, 1.45, .05); s.rotation.x = .15; rack.add(s); }
    for (const [x, z] of [[4.8, 5.6], [5.6, 4.6]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.35, .32, .8, 16), new THREE.MeshStandardMaterial({ color: 0x7a5434 })); b.position.copy(G(x, z)).y += .4; b.castShadow = true; camp.add(b); }
    // помощник
    const helper = JP.makePerson({ armor: '#5a3b26', hair: 'topknot', helmet: 'none' }); scene.add(helper);
    // --- деревни и деревья
    const vill = [[38, 46, .3], [52, 30, -.4], [62, 58, .1], [-44, 40, .6], [-60, 22, -.2], [28, 70, .9], [-30, 72, -.6]];
    for (const [x, z, r] of vill) { const m = JP.minka(6 + (x % 3), 5, x); m.position.copy(G(x, z)).y -= .1; m.rotation.y = r; scene.add(m); }
    const rr = JP.rng(77);
    for (let i = 0; i < 46; i++) { const a = rr() * Math.PI * 2, d = 14 + rr() * 90; const x = Math.cos(a) * d, z = Math.sin(a) * d * .9 + 10; if (Math.abs(x) < 10 && z < 0 && z > -40) continue; const t = rr() > .45 ? JP.pine(.9 + rr() * .6, i) : JP.roundTree(.8 + rr() * .5, i, rr() > .5 ? 0x4d8a34 : 0x5d9a3a); t.position.copy(G(x, z)); t.rotation.y = rr() * 6; scene.add(t); }
    for (let i = 0; i < 70; i++) { const a = rr() * Math.PI * 2, d = 120 + rr() * 380; const x = Math.cos(a) * d, z = Math.sin(a) * d - 120; if (Math.abs(z + 160) < 60 && Math.abs(x) < 160) continue; const t = rr() > .5 ? JP.pine(1.4 + rr(), i + 100) : JP.roundTree(1.3 + rr() * .6, i + 100); t.position.copy(G(x, z)); scene.add(t); }
    // сосны на холме Кобаякавы
    for (let i = 0; i < 26; i++) { const a = rr() * Math.PI * 2, d = 18 + rr() * 30; const x = -130 + Math.cos(a) * d, z = -280 + Math.sin(a) * d; const t = JP.pine(1.2 + rr() * .5, i + 300); t.position.copy(G(x, z)); scene.add(t); }
    // трава и цветы
    scene.add(JP.grassField(terrain, 0, -2, 26, 14000, 1, (x, z) => Math.abs(x) < 8.2 && Math.abs(z) < 8.2, .38)); scene.add(JP.grassField(terrain, 0, 0, 8, 2500, 11, (x, z) => Math.abs(x) < 1.0 && Math.abs(z) < .7, .14));
    scene.add(JP.grassField(terrain, 0, -26, 18, 8000, 2, null, .45));
    scene.add(JP.grassField(terrain, -14, -160, 40, 18000, 3, (x, z) => path(x, z) < .9, .55));
    scene.add(JP.grassField(terrain, -130, -262, 30, 9000, 4, null, .6));
    scene.add(JP.flowers(terrain, 0, -4, 24, 500, 5)); scene.add(JP.flowers(terrain, -14, -160, 36, 700, 6));
    // --- армии (по состояниям)
    const S = {}; const mkS = (name, list) => { const g = new THREE.Group(); list.forEach(a => g.add(JP.army(terrain, a))); g.visible = false; scene.add(g); S[name] = g; };
    const W = Math.PI / 2, E = -Math.PI / 2, KF = Math.atan2(70, 80);
    const westPre = [[-38, -130], [-38, -175], [-62, -150], [-62, -205]].map(([x, z], i) => ({ side: 'west', cx: x, cz: z, w: 40, d: 18, rows: 7, cols: 30, face: W, seed: 10 + i }));
    const eastPre = [[38, -130], [38, -175], [62, -150], [62, -205]].map(([x, z], i) => ({ side: 'east', cx: x, cz: z, w: 40, d: 18, rows: 7, cols: 30, face: E, seed: 20 + i }));
    const kobaHill = { side: 'koba', cx: -130, cz: -278, w: 40, d: 26, rows: 10, cols: 34, face: KF, seed: 31, jitter: .15 };
    mkS('pre', [...westPre, ...eastPre]); mkS('koba', [kobaHill]);
    mkS('advance', [...westPre.map(a => ({ ...a, cx: a.cx + 16, seed: a.seed + 50 })), ...eastPre.map(a => ({ ...a, cx: a.cx - 14, seed: a.seed + 50 }))]);
    mkS('charge', [{ ...kobaHill, cx: -92, cz: -236, seed: 33, jitter: .35 }]);
    mkS('collapse', [...westPre.map((a, i) => ({ ...a, cx: a.cx - 4 - i * 6, face: i % 2 ? E : W, jitter: .8, seed: a.seed + 90 })), ...eastPre.map(a => ({ ...a, cx: a.cx - 30, seed: a.seed + 70 })), { ...kobaHill, cx: -60, cz: -205, seed: 34, jitter: .5 }]);
    // знамёна над армиями
    const bannerRow = (side, list) => { const g = new THREE.Group(); list.forEach(([x, z], i) => { const n = JP.nobori(side, 5, i + x); n.position.copy(G(x, z)); n.rotation.y = side === 'west' ? 0 : Math.PI; g.add(n); }); return g; };
    // туман
    const fogFx = new THREE.Group(); fogFx.add(JP.fogLayers(0, -160, 70, 60, .2, 3, .32)); fogFx.add(JP.fogLayers(-130, -270, 40, 20, 20, 4, .25)); scene.add(fogFx); fogFx.visible = false;
    // --- крупные персонажи сцены битвы (видимость по кадрам)
    const P = {};
    const line = (name, side, n, x0, z0, dz, face, opt) => { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const p = JP.makePerson(Object.assign({ armor: JP.SIDES[side].armor, helmet: i % 3 ? 'jingasa' : 'kabuto', sashimono: side, weapon: i % 2 ? 'yari' : null, stern: true }, opt)); const x = x0 + (i % 2) * .8 - .4, z = z0 + i * dz; p.position.copy(G(x, z)); p.rotation.y = face; g.add(p); } g.visible = false; scene.add(g); P[name] = g; return g; };
    line('westLine', 'west', 12, -22, -150, -1.4, W);
    line('eastLine', 'east', 12, 22, -150, -1.4, E);
    line('teppo', 'east', 10, 16, -152, -1.2, E, { helmet: 'jingasa', weapon: 'teppo', sashimono: null });
    P.teppo.children.forEach(p => p.userData.pose({ armR: [-1.45, 0, .1], elbowR: .1, armL: [-1.4, .4, -.1], elbowL: .6, head: [.05, 0, 0] }));
    line('westRun', 'west', 10, -6, -148, -1.6, W, { weapon: 'yari' });
    line('kobaFront', 'koba', 9, -118, -268, -1.3, KF, { helmet: 'kabuto', crest: null, weapon: 'yari' });
    const koba = JP.makePerson({ armor: '#2b2b2f', helmet: 'kabuto', crest: 'horns', beard: false, stern: true }); koba.position.copy(G(-120, -276)); koba.rotation.y = KF; koba.visible = false; scene.add(koba); P.koba = koba;
    // ставка Токугавы
    const toku = new THREE.Group(); scene.add(toku); toku.visible = false; P.tokuCamp = toku;
    const tm = (x, z, ry, len) => { const m = JP.maku(len, 1.7, 'east'); m.position.copy(G(x, z)); m.rotation.y = ry; toku.add(m); };
    tm(180, -134, 0, 12); tm(174, -140, Math.PI / 2, 12); tm(186, -140, Math.PI / 2, 12);
    for (const [x, z] of [[176, -133], [184, -133], [173, -144], [187, -144]]) { const n = JP.nobori('east', 4.4, x + z); n.position.copy(G(x, z)); toku.add(n); }
    const ieyasu = JP.makePerson({ armor: '#3a2a1e', helmet: 'kabuto', crest: 'fan', beard: true, age: 1, weapon: 'gunbai', stern: true, scale: 1.02 }); ieyasu.position.copy(G(180, -141)); ieyasu.rotation.y = -.2; toku.add(ieyasu); P.ieyasu = ieyasu;
    ieyasu.userData.pose({ armR: [-.5, 0, .25], elbowR: .9, chest: [0, 0, 0] });
    for (const s of [-1, 1]) { const a = JP.makePerson({ armor: '#4a2a1e', helmet: 'kabuto', crest: null, sashimono: 'east', stern: true }); a.position.copy(G(180 + s * 1.3, -140.4)); a.rotation.y = -.2; toku.add(a); }
    // пыль атаки
    const dust = new THREE.Group(); const dm = new THREE.MeshStandardMaterial({ color: 0xcdb898, roughness: 1, transparent: true, opacity: .55, depthWrite: false }); const dr = JP.rng(8);
    for (let i = 0; i < 70; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), dm); const sc = 1.5 + dr() * 3; s.scale.set(sc * 1.6, sc, sc); const x = -100 + dr() * 50, z = -250 + dr() * 50; s.position.copy(G(x, z)).y += sc * .5; dust.add(s); } dust.visible = false; scene.add(dust); P.dust = dust;
    const dust2 = dust.clone(); dust2.position.set(70, 0, 80); scene.add(dust2); P.dust2 = dust2; dust2.visible = false;
    // меч на земле (кадр 2)
    const kat = new THREE.Group(); { const blk = new THREE.MeshPhysicalMaterial({ color: 0x0c0c0e, roughness: .2, clearcoat: 1 }); const s1 = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .48, 12), blk); s1.rotation.z = Math.PI / 2; s1.position.x = -.12; kat.add(s1);
      const ts = new THREE.Mesh(new THREE.CylinderGeometry(.013, .013, .15, 12), T.M.tsuka); ts.rotation.z = Math.PI / 2; ts.position.x = .2; kat.add(ts); const tb = new THREE.Mesh(new THREE.CylinderGeometry(.032, .032, .007, 24), T.M.gold); tb.rotation.z = Math.PI / 2; tb.position.x = .12; kat.add(tb);
      kat.traverse(o => { if (o.isMesh) o.castShadow = true; }); kat.position.copy(G(-.42, -.25)).y += .03; kat.rotation.y = .35; scene.add(kat); kat.visible = false; P.katana = kat; }
    // бегущие самураи и знамя у края лагеря (кадр 16)
    { const g = new THREE.Group(); [[2.6, -11.4], [3.6, -12.6], [1.8, -13.2]].forEach(([x, z], i) => { const p = JP.makePerson({ armor: JP.SIDES.west.armor, helmet: i ? 'jingasa' : 'kabuto', sashimono: 'west', weapon: 'yari', stern: true }); p.position.copy(G(x, z)); p.rotation.y = -Math.PI / 2 + .2; const ph = i * 2; p.userData.pose({ legL: [-.8 * Math.cos(ph), 0, 0], legR: [.8 * Math.cos(ph), 0, 0], kneeL: .7, kneeR: .5, chest: [.25, 0, 0] }); g.add(p); }); g.visible = false; scene.add(g); P.campRun = g;
      const b = JP.nobori('west', 4.6, 99, .25); b.position.copy(G(1.6, -12.4)); b.rotation.y = .3; b.visible = false; scene.add(b); P.banner16 = b; }
    return { scene, L, terrain, h, G, S, P, helper, fogFx, camp }; }

  // ===================== СКЛАД РИСА =====================
  function buildStore() { const scene = new THREE.Scene(); scene.background = new THREE.Color(0x2a1e14); const L = lights(scene); const st = JP.riceStore(); scene.add(st);
    const off = JP.makePerson({ kimono: 0x4a4e55, hakama: 0x2c2c33, helmet: 'eboshi', hair: 'normal', swords: false }); off.position.set(0, 0, -.95); scene.add(off);
    off.userData.pose({ drop: -.55, legL: [-1.5, 0, .2], legR: [-1.5, 0, -.2], kneeL: 2.6, kneeR: 2.6, armR: [-.9, 0, .1], elbowR: .6, armL: [-.6, 0, -.2], elbowL: .8 });
    const stream = new THREE.Group(); const gm = new THREE.MeshStandardMaterial({ color: 0xfaf6ec, roughness: .6 }); const sr = JP.rng(3); const gg = new THREE.SphereGeometry(.006, 6, 4);
    for (let i = 0; i < 260; i++) { const m = new THREE.Mesh(gg, gm); m.scale.set(1, 1.8, 1); m.position.set(.25 + (sr() - .5) * .03, .56 + sr() * .5, -.25 + (sr() - .5) * .03); m.rotation.set(sr() * 3, sr() * 3, 0); stream.add(m); } scene.add(stream); stream.visible = false;
    return { scene, L, h: () => 0, G: (x, z) => new THREE.Vector3(x, 0, z), store: st, official: off, stream }; }

  // ===================== ГОРОД ЭДО =====================
  function buildTown() { const scene = new THREE.Scene(); const L = lights(scene);
    const terrain = JP.makeTerrain({ size: 900, seg: 120, rough: .2, color: 0x6a9a3e, path: (x, z) => Math.abs(x) / 3.2, seed: 9 }); scene.add(terrain);
    const far = new THREE.Group(); JP.mountains(far, 12, 600, 12, 90, 200, 0x6a8a7a); JP.cloudsFar(far, 6, 10, 500, 160); scene.add(far);
    const cols = ['#24407a', '#7a2430', '#2f5a3a', '#4a2a60'];
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const m = JP.machiya(5, 7, i, cols[(i + (s > 0 ? 1 : 0)) % 4]); m.position.set(s * 7.5, 0, 20 - i * 5.6); m.rotation.y = -s * Math.PI / 2; scene.add(m); }
    for (const [x, z] of [[-4, 26], [4.5, 8], [-4.6, -14], [4.4, -30]]) { const t = JP.roundTree(.75, x * 3 + z, 0x5b9a3c); t.position.set(x, 0, z); scene.add(t); }
    const people = new THREE.Group(); scene.add(people); const r = JP.rng(13); const kc = [0x3d5a80, 0x8a3b3b, 0x6b5a3a, 0x2f4f4f, 0x7a6a8a, 0xb07a3a];
    for (let i = 0; i < 11; i++) { const p = JP.makePerson({ kimono: kc[i % 6], hakama: 0x3a3530, helmet: 'none', hair: i % 3 ? 'topknot' : 'normal', swords: false }); p.position.set((r() - .5) * 5, 0, 16 - i * 4.2 + r()); p.rotation.y = r() > .5 ? 0 : Math.PI;
      const ph = r() * 6; p.userData.pose({ legL: [Math.sin(ph) * .4, 0, 0], legR: [-Math.sin(ph) * .4, 0, 0], armL: [-Math.sin(ph) * .3, 0, -.1], armR: [Math.sin(ph) * .3, 0, .1] }); people.add(p); }
    // прилавок торговца
    const stall = new THREE.Group(); stall.position.set(-4.3, 0, 4); scene.add(stall); const wd = new THREE.MeshStandardMaterial({ color: 0x6a4a2e });
    const tb = new THREE.Mesh(new THREE.BoxGeometry(1.8, .08, .8), wd); tb.position.y = .8; tb.castShadow = true; stall.add(tb); for (const [x, z] of [[-.8, -.3], [.8, -.3], [-.8, .3], [.8, .3]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(.06, .8, .06), wd); l.position.set(x, .4, z); stall.add(l); }
    const veg = [0xe0662a, 0x3e8a3a, 0xf1e6c8, 0x8a3a6a]; for (let i = 0; i < 24; i++) { const v = new THREE.Mesh(new THREE.SphereGeometry(.07 + r() * .04, 12, 8), new THREE.MeshStandardMaterial({ color: veg[i % 4], roughness: .6 })); v.position.set(-.75 + (i % 8) * .21, .89, -.25 + Math.floor(i / 8) * .22); v.castShadow = true; stall.add(v); }
    const merch = JP.makePerson({ kimono: 0x5a4a32, hakama: 0x3a3530, helmet: 'none', hair: 'topknot', swords: false }); merch.position.set(-4.3, 0, 3.3); scene.add(merch); merch.userData.pose({ armL: [-.9, 0, -.1], armR: [-.9, 0, .1], elbowL: .5, elbowR: .5, chest: [.25, 0, 0] });
    // дети со змеем
    const kids = new THREE.Group(); scene.add(kids); for (const [x, z, c] of [[1.6, 9, 0xd9476b], [2.4, 8.2, 0x3a7ac0]]) { const k = JP.makePerson({ kimono: c, hakama: 0x3a3530, child: true, helmet: 'none', hair: 'normal', swords: false }); k.position.set(x, 0, z); k.rotation.y = 2.6; k.userData.pose({ legL: [.6, 0, 0], legR: [-.5, 0, 0], kneeR: .6, armR: [-2.4, 0, .2], armL: [.5, 0, -.2] }); kids.add(k); }
    const kite = new THREE.Mesh(new THREE.PlaneGeometry(.7, .9), new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, map: JP.flagTex('#e8d24a', '#c8202c', 'circle') })); kite.position.set(4.2, 5.5, 4); kite.rotation.set(.3, -.6, .785); scene.add(kite);
    scene.add(JP.grassField(terrain, 0, 0, 30, 3000, 9, (x, z) => Math.abs(x) < 6.5, .5));
    return { scene, L, h: terrain.userData.h, G: (x, z) => new THREE.Vector3(x, terrain.userData.h(x, z), z) }; }

  // ===================== ВСПЫШКА (шлем викинга) =====================
  function buildFlash() { const scene = new THREE.Scene(); const L = lights(scene);
    const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#ffd59a'); gr.addColorStop(.6, '#fff3dd'); gr.addColorStop(1, '#ffc98a'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t;
    const bm = new THREE.MeshBasicMaterial({ color: 0xffe6b8, transparent: true, opacity: .5, depthWrite: false }); const r = JP.rng(5);
    for (let i = 0; i < 18; i++) { const b = new THREE.Mesh(new THREE.CircleGeometry(.2 + r() * .4, 32), bm); b.position.set((r() - .5) * 6, r() * 4, -4 - r() * 3); scene.add(b); }
    return { scene, L, h: () => 0, G: (x, z) => new THREE.Vector3(x, 0, z) }; }

  const builders = { main: buildMain, store: buildStore, town: buildTown, flash: buildFlash };
  const getWorld = (n) => worlds[n] ||= builders[n]();

  // ---------- HUD: таймер
  const out = document.createElement('canvas'); out.width = W; out.height = H; const og = out.getContext('2d');
  function hud(timer, flash) { if (flash) { og.fillStyle = `rgba(255,240,210,${flash})`; og.fillRect(0, 0, W, H); }
    if (!timer) return; const cx = W / 2, y = H * .08 + 40; og.textAlign = 'center'; og.lineJoin = 'round';
    og.font = '700 22px Inter'; og.lineWidth = 5; og.strokeStyle = 'rgba(10,12,20,.85)'; og.strokeText('ДО БИТВЫ', cx, y - 52); og.fillStyle = '#fff'; og.fillText('ДО БИТВЫ', cx, y - 52);
    og.font = '800 72px Inter'; og.lineWidth = 10; og.strokeText(timer, cx, y + 20); og.fillText(timer, cx, y + 20); }

  // ---------- рендер одного ключевого кадра
  // точка: массив (абсолютно) | {g:[x,dy,z]} над землёй | {t:[..]} в осях Тучки | {o:'имя[.i]', t:[..]} в осях объекта
  function objByName(w, n) { const [a, i] = n.split('.'); let o = a === 'helper' ? w.helper : (w.P && w.P[a]) || (a === 'official' ? w.official : null); if (a === 'ieyasu') o = w.P.ieyasu; if (o && i !== undefined) o = o.children[+i]; return o; }
  function pt(w, v) { if (Array.isArray(v)) return new THREE.Vector3(...v); if (v.g) return w.G(v.g[0], v.g[2]).add(new THREE.Vector3(0, v.g[1], 0));
    const o = v.o ? objByName(w, v.o) : T.root; o.updateMatrixWorld(true); const q = new THREE.Quaternion(); o.getWorldQuaternion(q); const e = new THREE.Euler().setFromQuaternion(q, 'YXZ'); const yq = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), e.y);
    const base = new THREE.Vector3(); o.getWorldPosition(base); return base.add(new THREE.Vector3(...v.t).applyQuaternion(yq)); }
  function render(shot, key) { const K = shot.k[key]; const envName = K.env || shot.env; const w = getWorld(envName); const scene = w.scene;
    // Тучка
    if (T.root.parent !== scene) scene.add(T.root);
    const tu = K.tu; T.root.visible = !!tu;
    if (tu) { const p = tu.at ? w.G(tu.at[0], tu.at[1]) : new THREE.Vector3(...tu.pos); p.y += tu.dy || 0; T.root.position.copy(p); T.root.rotation.set(tu.rx || 0, tu.ry || 0, tu.rz || 0); T.pose(Object.assign({ viking: !!tu.viking }, tu.pose || {})); }
    // мир-специфичное
    if (envName === 'main') { for (const k in w.S) w.S[k].visible = (K.armies || []).includes(k); for (const k in w.P) w.P[k].visible = (K.show || []).includes(k);
      w.helper.visible = !!K.helper; if (K.helper) { w.helper.position.copy(w.G(K.helper.at[0], K.helper.at[1])); w.helper.rotation.y = K.helper.ry || 0; w.helper.userData.pose(K.helper.pose || {}); }
      if (K.westRunPose) w.P.westRun.children.forEach((p, i) => { const ph = i * 1.7; p.userData.pose({ legL: [.7 * Math.sin(ph), 0, 0], legR: [-.7 * Math.sin(ph), 0, 0], kneeL: .6, kneeR: .6, armL: [-.6 * Math.sin(ph), 0, -.1], chest: [.2, 0, 0] }); });
      if (K.kobaPose) w.P.koba.userData.pose(K.kobaPose); }
    if (w.stream) { w.stream.visible = !!K.stream; w.store.userData.rice.scale.set(1, K.rice ?? .45, 1); }
    if (envName === 'store' && w.official) { w.official.userData.pose(K.official || { drop: -.55, legL: [-1.5, 0, .2], legR: [-1.5, 0, -.2], kneeL: 2.6, kneeR: 2.6, armR: [-.9, 0, .1], elbowR: .6, armL: [-.6, 0, -.2], elbowL: .8 }); }
    const camP = pt(w, K.cam), lookP = pt(w, K.look);
    const focus = K.focus ? pt(w, K.focus) : (tu ? T.root.position.clone() : lookP.clone());
    applyPreset(w, K.preset || shot.preset, focus, K.shadowR || 14);
    if (w.fogFx) w.fogFx.visible = (K.preset || shot.preset) === 'fog';
    cam.fov = K.fov || 40; cam.up.set(...(K.up || [0, 1, 0])); cam.position.copy(camP); cam.lookAt(lookP); if (K.roll) cam.rotateZ(K.roll); cam.updateProjectionMatrix();
    scene.traverse(o => { if (o.userData.billboard) o.quaternion.copy(cam.quaternion); });
    // доп. эффекты
    if (K.volley && !w.volley) { const pts = w.P.teppo.children.map(p => new THREE.Vector3().copy(p.position).add(new THREE.Vector3(-1.0, 1.45, 0))); w.volley = JP.volleyFX(pts); scene.add(w.volley); }
    if (w.volley) w.volley.visible = !!K.volley;
    R.render(scene, cam);
    og.drawImage(R.domElement, 0, 0, W, H); hud(K.timer, K.flash); return out.toDataURL('image/jpeg', .9); }
  return { render, T, worlds, getWorld, R };
}
