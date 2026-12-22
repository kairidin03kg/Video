// Декорации части 2: улица с остановкой и жёлтый автобус, салон автобуса, класс, комната Ноэ, автобусный парк.
import * as THREE from 'three';
import { std, grp, rbox, cyl, sph, tor, cap, lathe, tube, plane, smoothProfile, wood, herringbone, plaster, ctex, contact, edgeAO, gingham } from './mat.js';
import { tree, bush, house, fence, cloud, sky, flowerBed, windowFrame, wallWithHole, picture, plant, books, rug, outside } from './props.js';

const glowTex = (() => { let t; return () => t || (t = ctex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 2, 64, 64, 62); gr.addColorStop(0, 'rgba(255,240,190,1)'); gr.addColorStop(.3, 'rgba(255,220,140,.5)'); gr.addColorStop(1, 'rgba(255,200,100,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }, null, false)); })();
export function glow(p, x, y, z, s = 1, col = 0xffe0a0) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); m.position.set(x, y, z); m.scale.setScalar(s); p.add(m); return m; }

// ===== жёлтый школьный автобус (вдоль оси X, перед смотрит в +X, дверь справа по ходу = сторона +Z)
export function makeBus(p, x, z, ry = 0) {
  const g = grp(x, 0, z, p); g.rotation.y = ry; const B = { g };
  const yel = std(0xffc21a, { r: .35 }), blk = std(0x22222a, { r: .5 }), glass = std(0x9fd4f0, { r: .08, m: .1 }), chrome = std(0xe0e4ea, { r: .2, m: .9 });
  rbox(6.2, 1.9, 2.3, .28, yel, 0, 1.45, 0, g); rbox(1.3, 1.1, 2.24, .22, yel, 3.55, 1.0, 0, g); // корпус + капот
  rbox(6.25, .1, 2.34, .04, blk, 0, 1.0, 0, g); rbox(6.25, .1, 2.34, .04, blk, 0, 1.55, 0, g); // чёрные полосы
  for (let i = 0; i < 6; i++) { rbox(.8, .62, .04, .08, glass, -2.4 + i * .9, 2.0, 1.16, g); rbox(.8, .62, .04, .08, glass, -2.4 + i * .9, 2.0, -1.16, g); }
  rbox(.06, .75, 2.0, .1, glass, 3.12, 2.0, 0, g); rbox(.04, .5, 2.1, .06, glass, -3.12, 2.0, 0, g);
  // дверь-гармошка (две створки) у переднего правого угла
  const door = grp(2.55, 0, 1.165, g); B.door = door; for (const sx of [-1, 1]) { const leaf = grp(sx * .22, 0, 0, door); rbox(.4, 1.7, .04, .04, std(0x1e1e26, { r: .4 }), 0, 1.25, 0, leaf); rbox(.3, .9, .02, .04, glass, 0, 1.6, .02, leaf); B['leaf' + sx] = leaf; }
  rbox(.95, .08, .45, .03, std(0x3a3a44), 2.55, .32, 1.3, g); // ступенька
  B.sensor = sph(.035, std(0xff3a3a, { emissive: 0xff2020, ei: 1 }), 2.95, 2.25, 1.19, g);
  // колёса
  for (const wx of [-2.2, 2.6]) for (const sz of [-1, 1]) { const w = cyl(.45, .45, .32, blk, wx, .45, sz * 1.08, g, 28); w.rotation.x = Math.PI / 2; const hub = cyl(.2, .2, .34, chrome, wx, .45, sz * 1.09, g, 20); hub.rotation.x = Math.PI / 2; }
  // фары, бампер, решётка, табличка
  for (const sz of [-.75, .75]) { const h = cyl(.14, .14, .06, std(0xfff8d0, { emissive: 0xfff0b0, ei: .3 }), 4.21, 1.05, sz, g, 20); h.rotation.z = Math.PI / 2; B['head' + (sz > 0 ? 'R' : 'L')] = h; }
  rbox(.15, .2, 2.3, .06, chrome, 4.25, .62, 0, g); rbox(.04, .5, 1.0, .03, std(0x2a2a30), 4.21, 1.05, 0, g);
  const sign = ctex(512, 96, (q, w, h) => { q.fillStyle = '#ffc21a'; q.fillRect(0, 0, w, h); q.fillStyle = '#1a1a22'; q.font = 'bold 66px Arial Black, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('ÉCOLE', w / 2, h / 2 + 4); });
  for (const sz of [-1, 1]) { const sp = plane(2.2, .4, std(0xffffff, { map: sign, r: .5 }), .3, 2.55, sz * 1.161, g, sz < 0 ? Math.PI : 0); }
  rbox(.3, .3, .05, .05, std(0xe02a2a), 3.1, 1.7, -1.2, g); // знак стоп
  rbox(.12, .25, .08, .03, blk, 3.0, 2.15, 1.25, g); sph(.12, chrome, 3.0, 2.0, 1.35, g).scale.set(.4, 1, .6); // зеркало
  contact(7.5, 3.0, 0, 0, g, .9);
  B.setDoor = o => { B['leaf-1'].position.x = -.22 - o * .18; B['leaf1'].position.x = .22 + o * .18; B['leaf-1'].rotation.y = o * 1.3; B['leaf1'].rotation.y = -o * 1.3; };
  return B;
}

// ===== УЛИЦА: тротуар, дорога, остановка, дома, лавки с витриной, фонари, деревья
export function buildStreet() {
  const root = new THREE.Group(); const S = { root };
  S.skyM = sky(root, '#58b4ff', '#dff4ff', 90);
  plane(80, 60, std(0x7cc45a, { r: .95 }), 0, -.03, 0, root, 0, -Math.PI / 2);
  const asph = ctex(256, 256, (g, w, h) => { g.fillStyle = '#5a5c66'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.06)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }, [20, 2]);
  plane(60, 6, std(0xffffff, { map: asph, r: .85 }), 0, 0, 0, root, 0, -Math.PI / 2);
  for (let x = -29; x < 30; x += 3) rbox(1.6, .01, .14, .005, std(0xffffff, { r: .6 }), x, .005, 0, root);
  const side = ctex(256, 256, (g, w, h) => { g.fillStyle = '#d8d2c8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b8b0a4'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }, [30, 2]);
  rbox(60, .15, 3.2, .02, std(0xffffff, { map: side, r: .8 }), 0, .075, 4.6, root); rbox(60, .15, 3.0, .02, std(0xffffff, { map: side, r: .8 }), 0, .075, -4.5, root);
  rbox(60, .17, .2, .03, std(0xc8c2b8), 0, .085, 3.0, root); rbox(60, .17, .2, .03, std(0xc8c2b8), 0, .085, -3.0, root);
  // остановка (козырёк, лавка, табличка)
  const stop = grp(1.5, .15, 5.4, root); S.stop = stop; const stM = std(0x3a8ae0, { r: .4 }), glassM = std(0xcfefff, { r: .05, transparent: true, opacity: .35 });
  for (const sx of [-1.2, 1.2]) cyl(.05, .05, 2.3, stM, sx, 1.15, .4, stop, 12); rbox(2.8, .08, 1.1, .03, stM, 0, 2.3, 0, stop); rbox(2.6, 1.6, .04, .02, glassM, 0, 1.3, .45, stop);
  rbox(1.6, .06, .35, .02, std(0xffffff, { map: wood('#d8a060', '#a87040') }), 0, .5, .2, stop); for (const sx of [-.6, .6]) rbox(.06, .5, .3, .02, stM, sx, .25, .2, stop);
  const bs = grp(-1.8, 0, -.3, stop); cyl(.04, .04, 2.4, std(0x8a8a94, { m: .6, r: .3 }), 0, 1.2, 0, bs, 10); const bsT = ctex(128, 128, (g, w, h) => { g.fillStyle = '#1e6ad8'; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 60px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BUS', 64, 66); });
  cyl(.3, .3, .03, std(0xffffff, { map: bsT }), 0, 2.4, 0, bs).rotation.x = Math.PI / 2;
  // дома вдоль улицы (за тротуаром)
  const facade = (x, w, h, col, roofCol, shop) => { const f = grp(x, 0, -6.4, root); rbox(w, h, 2, .05, std(col, { r: .85 }), 0, h / 2, -1, f);
    const rf = rbox(w + .3, .25, 2.3, .05, std(roofCol, { r: .6 }), 0, h + .1, -1, f);
    for (let fl = 1; fl < Math.floor(h / 1.6); fl++) for (let i = 0; i < Math.floor(w / 1.4); i++) { const wx = -w / 2 + .9 + i * 1.4; rbox(.7, .9, .05, .03, std(0x9ad4f0, { r: .1 }), wx, .8 + fl * 1.6, .01, f); rbox(.8, 1.0, .03, .03, std(0xffffff), wx, .8 + fl * 1.6, 0, f); rbox(.9, .06, .15, .02, std(0xffffff), wx, .3 + fl * 1.6, .06, f); }
    if (shop) { const sw = rbox(w * .7, 1.5, .05, .03, std(0xbfe8ff, { r: .05, emissive: 0xfff2c0, ei: shop.glow || 0 }), -.2, 1.0, .02, f); S.vitrines = S.vitrines || []; S.vitrines.push(sw);
      const aw = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, w * .8, 16, 1, false, 0, Math.PI), std(0xffffff, { map: ctex(256, 32, (g, W2, H2) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : shop.col; g.fillRect(i * 32, 0, 32, H2); } }), r: .8 })); aw.rotation.set(0, 0, Math.PI / 2); aw.position.set(-.2, 1.95, .2); aw.scale.set(1, 1, .6); aw.castShadow = true; f.add(aw);
      plane(w * .6, .35, std(0xffffff, { map: ctex(512, 64, (g, W2, H2) => { g.fillStyle = shop.col; g.fillRect(0, 0, W2, H2); g.fillStyle = '#fff'; g.font = 'bold 44px Arial Black'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(shop.name, W2 / 2, H2 / 2 + 2); }) }), -.2, 2.55, .03, f);
      rbox(.8, 1.7, .05, .03, std(0x8a5434), w / 2 - .7, .85, .02, f); }
    else rbox(.9, 1.8, .05, .03, std(0x6a8ad8), 0, .9, .02, f);
    return f; };
  let x = -24; const cols = [[0xf6d6a8, 0xc85a3a, { col: '#e83a5a', name: 'JOUETS' }], [0xcfe6f6, 0x5a6ab0, null], [0xffe8c0, 0xd07a3a, { col: '#3aa85a', name: 'BOULANGERIE' }], [0xf2c8c0, 0x8a4a3a, null], [0xe0f0d0, 0x4a8a5a, { col: '#3a7ae0', name: 'PHARMACIE' }], [0xfff0e0, 0xc04a3a, null], [0xd8d0f0, 0x6a5aa0, { col: '#ff8a2a', name: 'CAFÉ' }], [0xf6e0b0, 0xa85a3a, null]];
  for (let i = 0; x < 26; i++) { const c = cols[i % cols.length], w = 4 + (i % 3) * .8, h = 5 + (i % 4) * 1.2; facade(x + w / 2, w, h, c[0], c[1], c[2]); x += w + .1; }
  // фонари вдоль тротуаров
  S.lamps = []; for (let lx = -21; lx <= 24; lx += 6) for (const lz of [3.4, -3.4]) { const L = grp(lx + (lz < 0 ? 3 : 0), .15, lz, root); const pm = std(0x3a4a5a, { r: .4, m: .5 }); cyl(.06, .08, 3.6, pm, 0, 1.8, 0, L, 10); tube([[0, 3.5, 0], [0, 3.8, 0], [0, 3.85, -.3 * Math.sign(lz)], [0, 3.7, -.6 * Math.sign(lz)]], .04, pm, L);
    const head = lathe(smoothProfile([[0, 0], [.18, -.02], [.22, -.12], [0, -.14]], 1), pm, 0, 3.72, -.6 * Math.sign(lz), L, 16); const bulb = sph(.1, std(0xfff2c0, { emissive: 0xffe2a0, ei: .2 }), 0, 3.58, -.6 * Math.sign(lz), L, 14);
    S.lamps.push({ g: L, bulb, pos: [L.position.x, 3.5, lz - .6 * Math.sign(lz)] }); }
  // деревья, кусты, клумбы, скамья, урна, велосипедная стойка, машины
  for (let tx = -22; tx < 24; tx += 7.5) { tree(tx + 1.5, 4.9 + (tx % 2) * .1, 1.1, root, 0x4cb84a); }
  for (const bx of [-12, 5.5, 16]) bush(bx, -4.9, 1, root); flowerBed(-5, 5.9, 18, root); flowerBed(9, 5.9, 18, root);
  const bin = cyl(.22, .2, .7, std(0x3aa85a, { r: .5 }), 4.0, .5, 5.8, root, 16);
  const car = (cx, cz, col, ry = 0) => { const c = grp(cx, 0, cz, root); c.rotation.y = ry; rbox(3.4, .8, 1.6, .3, std(col, { r: .3 }), 0, .65, 0, c); rbox(1.9, .7, 1.45, .3, std(col, { r: .3 }), -.2, 1.25, 0, c); rbox(1.75, .55, 1.48, .2, std(0xa8d8f0, { r: .08 }), -.2, 1.27, 0, c);
    for (const wx of [-1.1, 1.1]) for (const sz of [-1, 1]) { const w = cyl(.32, .32, .25, std(0x22222a), wx, .32, sz * .75, c, 20); w.rotation.x = Math.PI / 2; } for (const sz of [-.5, .5]) { const h = cyl(.1, .1, .05, std(0xfff8d0, { emissive: 0xfff0b0, ei: .2 }), 1.71, .7, sz, c, 12); h.rotation.z = Math.PI / 2; } contact(4, 2.2, 0, 0, c, .8); return c; };
  S.car1 = car(-9, -1.4, 0xe84a4a); S.car2 = car(12, -1.5, 0x3ab0a8, Math.PI);
  S.bus = makeBus(root, 0, 1.6);
  S.clouds = [cloud(-15, 18, -40, 3, root), cloud(10, 22, -45, 4, root), cloud(30, 17, -38, 3, root)];
  S.shadowBox = 12; S.sun = { pos: [-8, 14, 9], target: [0, 0, 1] };
  S.light = { bg: 0x8acfff, sunI: 4.8, sunC: 0xfff0d8, hemi: [0xdff2ff, 0x7aa858, .9], key: .5, exposure: .92 };
  S.lightNight = { bg: 0x141a38, sunI: .5, sunC: 0x6a7ad8, sunPos: [10, 14, -6], hemi: [0x4a5aa8, 0x1a1a2a, .45], key: .15, keyC: 0x8a9ae0, exposure: 1.0, tint: 0x9aa0d0, env: .1 };
  S.lightEve = { bg: 0xff9a6a, sunI: 3.5, sunC: 0xff9a50, sunPos: [-14, 4, 6], hemi: [0xffc8a0, 0x6a4a6a, .7], key: .4, keyC: 0xffb890, exposure: .95, tint: 0xffe8d8 };
  S.skyTint = c => { S.skyM.material.color.set(c); };
  S.night = on => { S.skyTint(on ? 0x262c66 : 0xffffff); S.clouds.forEach(c => c.visible = !on); for (const L of S.lamps) L.bulb.material.emissiveIntensity = on ? 3 : .2; if (!S._glows) { S._glows = S.lamps.map(L => glow(root, ...L.pos, 1.6)); } S._glows.forEach(g => g.visible = on); for (const v of S.vitrines) v.material.emissiveIntensity = on ? 1.1 : 0; };
  return S;
}

// ===== САЛОН АВТОБУСА: ряды сидений, окна, проход, место водителя
export function buildBusInside() {
  const root = new THREE.Group(); const S = { root };
  const L = 8, Wd = 2.3, Hh = 2.1;
  plane(L, Wd, std(0x3a3e4a, { r: .8 }), 0, 0, 0, root, 0, -Math.PI / 2); rbox(L, .01, .5, .005, std(0x2a2e38), 0, .005, 0, root);
  plane(L, Wd, std(0xf6f4ee, { r: .6 }), 0, Hh, 0, root, 0, Math.PI / 2);
  const wallM = std(0xffc21a, { r: .5 }), inner = std(0xeef0f2, { r: .6 });
  for (const sz of [-1, 1]) { const z = sz * Wd / 2; rbox(L, .95, .06, .02, inner, 0, .475, z, root); rbox(L, .35, .06, .02, inner, 0, Hh - .175, z, root);
    for (let i = 0; i < 8; i++) { rbox(.1, .8, .06, .02, inner, -3.6 + i * 1.0, 1.35, z, root); } rbox(L, .05, .1, .02, std(0xc8ccd4, { m: .6, r: .3 }), 0, .97, z - sz * .02, root); }
  // вид за окнами: проносящийся город (простые цветные блоки и деревья, двигаются в tick)
  const scen = grp(0, 0, 0, root); S.scen = scen; for (let i = 0; i < 24; i++) { const x = -14 + i * 1.3; const sz = i % 2 ? 1 : -1; if (i % 3 === 0) tree(x, sz * 3.6, .8, scen); else rbox(1.1, 2 + (i % 4) * .8, 1, .05, std([0xf6d6a8, 0xcfe6f6, 0xffe0c0, 0xd8f0c8][i % 4], { r: .9 }), x, 1, sz * 4.2, scen); }
  sky(root, '#6ac0ff', '#e6f6ff', 30);
  const seatM = std(0x3a6ad0, { r: .65 }), seatD = std(0x2e58b4, { r: .65 });
  S.seats = [];
  for (let r = 0; r < 6; r++) for (const sz of [-1, 1]) { const x = -3.2 + r * 1.05, z = sz * .62; const s = grp(x, 0, z, root); rbox(.48, .14, .82, .06, seatM, 0, .45, 0, s); rbox(.12, .46, .86, .06, seatD, -.27, .72, 0, s); rbox(.1, .45, .1, .03, std(0x8a8e98, { m: .6 }), 0, .2, -sz * .3, s); S.seats.push([x, z]); }
  // водитель: руль, приборная панель
  const dr = grp(3.3, 0, -.6, root); rbox(.5, .14, .5, .06, std(0x2a2a30), 0, .48, 0, dr); rbox(.12, .6, .5, .06, std(0x2a2a30), -.25, .82, 0, dr);
  rbox(.6, .5, 2.2, .1, std(0x2a2e36, { r: .5 }), 3.85, .75, 0, root); const wheel = tor(.2, .025, std(0x1a1a20), 3.6, 1.05, -.6, root); wheel.rotation.set(0, Math.PI / 2, -.5); S.wheel = wheel;
  for (let i = 0; i < 4; i++) cyl(.04, .04, .02, std([0x3ad0ff, 0xffd030, 0xff4a4a, 0x5ae05a][i], { emissive: [0x3ad0ff, 0xffd030, 0xff4a4a, 0x5ae05a][i], ei: .8 }), 3.62, 1.02, .2 + i * .12, root).rotation.z = Math.PI / 2 - .5;
  rbox(.04, .9, 2.1, .02, std(0xb8e4f8, { r: .05, transparent: true, opacity: .3 }), 4.1, 1.45, 0, root);
  for (const sz of [-1, 1]) cyl(.02, .02, L, std(0xc8ccd4, { m: .8, r: .2 }), 0, Hh - .1, sz * .35, root, 8).rotation.z = Math.PI / 2;
  S.tick = t => { scen.position.x = ((t * 6) % 31.2) - 15.6; };
  S.sun = { pos: [-2, 6, 6], target: [0, 0, 0] }; S.shadowBox = 6;
  S.light = { bg: 0x9ad8ff, sunI: 3.6, sunC: 0xfff4e0, hemi: [0xf2f8ff, 0xa0a8b0, 1.0], key: .8, exposure: .92 };
  return S;
}

// ===== КЛАСС: доска, парты, окна с солнцем, учительский стол, плакаты
export function buildClass() {
  const root = new THREE.Group(); const S = { root };
  const W = 8, D = 7, H = 3; const wallM = std(0xffffff, { map: plaster('#f6e6b8', [3, 1.5]), r: .9 });
  plane(W, D, std(0xffffff, { map: herringbone('#d8a46a', '#c8925a', [5, 5]), r: .6 }), 0, 0, 0, root, 0, -Math.PI / 2);
  plane(W, H, wallM, 0, H / 2, -D / 2, root); plane(D, H, wallM, W / 2, H / 2, 0, root, -Math.PI / 2); plane(W, D, std(0xfffaf0), 0, H, 0, root, 0, Math.PI / 2); plane(W, H, wallM, 0, H / 2, D / 2, root, Math.PI);
  // левая стена с тремя окнами
  const lw = grp(-W / 2, 0, 0, root); lw.rotation.y = Math.PI / 2; for (let i = 0; i < 3; i++) { /* проёмы */ }
  const LW = D; const holes = [-2.2, 0, 2.2];
  { const z0 = -W / 2; const m = wallM; const wb = (w, h, x, y) => rbox(w, h, .12, .004, m, x, y, 0, lw);
    let prev = -LW / 2; for (const hx of holes) { wb(hx - .6 - prev, H, (prev + hx - .6) / 2, H / 2); wb(1.2, .9, hx, .45); wb(1.2, H - 2.4, hx, (H + 2.4) / 2); prev = hx + .6; } wb(LW / 2 - prev, H, (prev + LW / 2) / 2, H / 2);
    for (const hx of holes) windowFrame(lw, hx, 1.65, 0, 1.2, 1.5, 0, null); }
  outside(root, -W / 2 - 1, 0, 1).rotation.y = Math.PI / 2;
  // белая доска
  const board = grp(.3, 1.6, -D / 2 + .03, root); rbox(3.6, 1.4, .05, .02, std(0xb8bcc4, { m: .5, r: .3 }), 0, 0, 0, board);
  const bT = ctex(1024, 400, (g, w, h) => { g.fillStyle = '#fbfcfd'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a4ab0'; g.font = 'bold 80px "Comic Sans MS", sans-serif'; g.fillText('Les fractions', 60, 100);
    g.font = 'bold 110px "Comic Sans MS"'; g.fillStyle = '#d03030'; g.fillText('1', 120, 240); g.fillRect(100, 260, 100, 8); g.fillText('2', 120, 370); g.fillStyle = '#2a2a2a'; g.fillText('+', 250, 310); g.fillStyle = '#d03030'; g.fillText('1', 360, 240); g.fillRect(340, 260, 100, 8); g.fillText('4', 360, 370); g.fillStyle = '#2a2a2a'; g.fillText('=  ?', 490, 310);
    g.strokeStyle = '#2a8a4a'; g.lineWidth = 8; g.beginPath(); g.arc(860, 270, 100, 0, 7); g.stroke(); g.fillStyle = 'rgba(42,138,74,.4)'; g.beginPath(); g.moveTo(860, 270); g.arc(860, 270, 100, -Math.PI / 2, Math.PI); g.closePath(); g.fill(); });
  plane(3.45, 1.28, std(0xffffff, { map: bT, r: .25 }), 0, 0, .03, board); S.board = board;
  rbox(3.4, .05, .12, .01, std(0xb8bcc4, { m: .5 }), 0, -.73, .06, board); for (let i = 0; i < 3; i++) cyl(.012, .012, .12, std([0xd03030, 0x2a4ab0, 0x2a8a4a][i]), -1.2 + i * .15, -.69, .06, board).rotation.z = Math.PI / 2;
  // стол учителя
  const td = grp(-1.8, 0, -2.4, root); const wd = std(0xffffff, { map: wood('#c88a52', '#9a6030', [2, 1]), r: .5 }); rbox(1.5, .06, .7, .02, wd, 0, .76, 0, td); rbox(1.4, .7, .05, .02, wd, 0, .4, .3, td); for (const sx of [-1, 1]) rbox(.05, .74, .65, .02, wd, sx * .7, .37, 0, td);
  const apple = sph(.06, std(0xe83a3a, { r: .3 }), .4, .85, 0, td); books(-.5, .79, 0, 5, td); const globe = grp(.0, .79, -.1, td); cyl(.06, .08, .03, std(0x6a4a2a), 0, .015, 0, globe); sph(.13, std(0xffffff, { map: ctex(256, 128, (g, w, h) => { g.fillStyle = '#4a9ae8'; g.fillRect(0, 0, w, h); g.fillStyle = '#5ac05a'; for (const [x, y, rx, ry] of [[50, 50, 30, 25], [120, 60, 25, 40], [190, 45, 40, 22], [210, 90, 18, 14]]) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); } }), r: .4 }), 0, .2, 0, globe);
  contact(2, 1.2, -1.8, -2.4, root, .7);
  // парты учеников: 3 ряда по 3
  S.desks = []; const dM = std(0xffffff, { map: wood('#e0b07a', '#b88050', [1, 1]), r: .5 }), dLeg = std(0x5a6a8a, { m: .5, r: .4 }), chM = std(0x3a8ae0, { r: .5 });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const x = -1.6 + c * 1.6, z = -.6 + r * 1.25; const d = grp(x, 0, z, root); rbox(1.1, .04, .5, .015, dM, 0, .7, 0, d); for (const sx of [-1, 1]) rbox(.04, .68, .45, .01, dLeg, sx * .5, .34, 0, d);
    rbox(.3, .02, .22, .005, std([0xffffff, 0xfff4c0, 0xd8ecff][(r + c) % 3]), -.2, .725, .02, d); cyl(.006, .006, .14, std(0xffc020), .1, .725, 0, d, 6).rotation.z = Math.PI / 2;
    for (const sx of [-.27, .27]) { const ch = grp(sx, 0, .45, d); rbox(.36, .04, .34, .015, chM, 0, .42, 0, ch); rbox(.36, .3, .03, .015, chM, 0, .7, .17, ch); for (const a of [-1, 1]) for (const b of [-1, 1]) cyl(.012, .012, .42, dLeg, a * .15, .21, b * .14, ch, 6); }
    contact(1.5, 1.1, x, z + .2, root, .5); S.desks.push([x, z]); }
  // плакаты, часы, полка
  picture(root, .9, .6, (g, w, h) => { g.fillStyle = '#fff6d8'; g.fillRect(0, 0, w, h); g.font = 'bold 40px Arial'; g.fillStyle = '#2a4ab0'; g.textAlign = 'center'; g.fillText('A B C D E', w / 2, 60); g.fillStyle = '#d03030'; g.fillText('1 2 3 4 5', w / 2, 120); }, 2.9, 2.0, -D / 2 + .02, 0, 0xd8a050);
  picture(root, .8, .6, (g, w, h) => { g.fillStyle = '#e8f6ff'; g.fillRect(0, 0, w, h); g.fillStyle = '#5ac05a'; g.beginPath(); g.ellipse(70, 100, 50, 40, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(170, 80, 40, 50, 0, 0, 7); g.fill(); g.fillStyle = '#2a4ab0'; g.font = 'bold 26px Arial'; g.fillText('LA TERRE', 60, 180); }, W / 2 - .02, 1.9, -1.2, -Math.PI / 2, 0x3a8ae0);
  books(W / 2 - .25, 1.1, 1.0, 12, root, -Math.PI / 2); rbox(.3, .03, 1.6, .01, wd, W / 2 - .15, 1.09, 1.4, root);
  plant(W / 2 - .4, 0, -3.1, 1.6, root);
  S.sun = { pos: [-W / 2 - 4, 4.5, 1.5], target: [.5, .8, -1.5] }; S.shadowBox = 6;
  S.light = { bg: 0xfff0c8, sunI: 6.5, sunC: 0xffe8c0, hemi: [0xfff6e8, 0xc89a6a, .75], key: .7, exposure: .92 };
  return S;
}

// ===== КОМНАТА НОЭ (ночь): маленькая кровать, полка, сломанная лампа-луна, стена со смежной комнатой
export function buildNoeRoom() {
  const root = new THREE.Group(); const S = { root };
  const W = 4.6, D = 4.2, H = 2.6; const wallM = std(0xffffff, { map: ctex(512, 512, (g, w, h) => { g.fillStyle = '#bfe0ff'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; for (let i = 0; i < 40; i++) { const x = (i * 97) % w, y = (i * 61) % h; g.save(); g.translate(x, y); g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, r = k % 2 ? 4 : 10; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.restore(); } }, [3, 1.5]), r: .9 });
  plane(W, D, std(0xffffff, { map: herringbone('#d0a070', '#bc8c5c', [3, 3]), r: .6 }), 0, 0, 0, root, 0, -Math.PI / 2);
  plane(W, H, wallM, 0, H / 2, -D / 2, root); plane(D, H, wallM, -W / 2, H / 2, 0, root, Math.PI / 2); plane(D, H, wallM, W / 2, H / 2, 0, root, -Math.PI / 2); plane(W, D, std(0xf4f8ff), 0, H, 0, root, 0, Math.PI / 2);
  const wd = std(0xffffff, { map: wood('#f0c890', '#c89860'), r: .5 });
  const bed = grp(-1.4, 0, -1.1, root); rbox(.95, .28, 1.75, .06, wd, 0, .18, 0, bed); rbox(.98, .75, .07, .05, wd, 0, .45, -.9, bed); rbox(.9, .15, 1.7, .07, std(0xffffff, { r: .9 }), 0, .38, 0, bed); rbox(.65, .14, .38, .07, std(0xffffff), 0, .52, -.62, bed);
  const blkT = ctex(256, 256, (g, w, h) => { g.fillStyle = '#ffcf5a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff8a5a'; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) g.fillRect(i * 43, j * 43, 43, 43); }, [2, 2]);
  rbox(.98, .08, 1.15, .04, std(0xffffff, { map: blkT, r: .85 }), 0, .48, .28, bed); S.bed = bed; contact(1.3, 2.1, -1.4, -1.1, root, .7);
  // тумбочка и ночник (луна) + полка
  const ns = grp(-.65, 0, -1.75, root); rbox(.4, .45, .36, .04, wd, 0, .225, 0, ns); S.lampN = grp(-.65, .47, -1.75, root); const ln = S.lampN; cyl(.06, .07, .03, std(0x6a8ae0), 0, .015, 0, ln); cyl(.01, .01, .2, std(0x6a8ae0), 0, .12, 0, ln); lathe([[.05, .2], [.11, .33], [.06, .36]], std(0xfff0c0, { emissive: 0xffe0a0, ei: .8 }), 0, 0, 0, ln).material.side = THREE.DoubleSide;
  const shelf = grp(-.2, 1.35, -D / 2 + .01, root); rbox(1.1, .035, .2, .01, wd, 0, 0, .1, shelf); books(-.5, .018, .1, 5, shelf);
  // половинки лунного ночника (сломан) на полу; целая луна — S.moonWhole
  const moonM = std(0xfff2a8, { emissive: 0xffe680, ei: .25, r: .5 });
  const half = (x, z, ry) => { const h = new THREE.Mesh(new THREE.SphereGeometry(.12, 24, 16, 0, Math.PI), moonM); h.position.set(x, .12, z); h.rotation.set(0, ry, Math.PI / 2); h.castShadow = true; root.add(h); return h; };
  S.halves = [half(-.3, -1.2, .4), half(-.12, -1.0, 2.6)]; S.moonM = moonM;
  rug(root, 1.6, 1.1, .3, -.2, '#ffffff', '#6ac0ff', '#ffb030');
  // игрушки
  const blk = (x, z, c, s = .14) => rbox(s, s, s, .02, std(c, { r: .6 }), x, s / 2, z, root); blk(.9, -.8, 0xff4a4a); blk(1.05, -.75, 0x3a8aff); blk(.97, -.78, 0xffd030, .12).position.y = .2;
  const dino = grp(1.3, 0, .2, root); dino.rotation.y = -.6; const dm = std(0x5ad06a, { r: .5 }); cap(.1, .25, dm, 0, .2, 0, dino).rotation.z = Math.PI / 2; sph(.09, dm, .22, .32, 0, dino); for (let i = 0; i < 4; i++) cyl(.03, .03, .14, dm, -.12 + (i % 2) * .2, .07, i < 2 ? -.06 : .06, dino, 8); cap(.04, .2, dm, -.28, .22, 0, dino).rotation.z = 1.2;
  // окно с ночным небом
  const WX = 1.0; wallWithHole(root, W, H, -D / 2 - .06, WX, 1.5, .9, .9, wallM); windowFrame(root, WX, 1.5, -D / 2, .9, .9, 0, '#6a7ae0');
  const night = sky(grp(WX, 0, -D / 2 - 1, root), '#0e1236', '#2a3a7a', 20); const moon = sph(.4, std(0xfff6d0, { emissive: 0xfff0c0, ei: 1.2 }), WX + 1.5, 3.2, -D / 2 - 9, root);
  for (let i = 0; i < 30; i++) sph(.03, new THREE.MeshBasicMaterial({ color: 0xffffff }), WX + Math.sin(i * 3.7) * 4, 2 + (i * .37) % 3, -D / 2 - 8 - (i % 3), root, 6);
  S.sun = { pos: [WX + 1.5, 4, -D / 2 - 6], target: [-.5, 0, .5] }; S.shadowBox = 4;
  S.light = { bg: 0x101430, sunI: 1.2, sunC: 0x8a9ae8, hemi: [0x4a5ab0, 0x2a2030, .4], key: .2, keyC: 0x8a9ae0, lamp: { pos: [-.65, .85, -1.6], col: 0xffc878, i: 3.5, d: 4.5 }, exposure: 1.0, tint: 0xc8c0e8, env: .12 };
  S.lightWarm = { bg: 0x101430, sunI: .8, sunC: 0x8a9ae8, hemi: [0x5a5ab0, 0x2a2030, .45], key: .25, keyC: 0xffd0a0, lamp: { pos: [-.65, .85, -1.6], col: 0xffc878, i: 6, d: 5 }, exposure: 1.0, tint: 0xfff0dc, env: .15 };
  return S;
}

// ===== АВТОБУСНЫЙ ПАРК (ночь): ангар, автобусы, лампы
export function buildDepot() {
  const root = new THREE.Group(); const S = { root };
  plane(30, 20, std(0x6a6e78, { r: .8 }), 0, 0, 0, root, 0, -Math.PI / 2);
  for (let i = -3; i <= 3; i++) rbox(.15, .01, 12, .005, std(0xffd030), i * 3.2 + 1.6, .005, 0, root);
  const wallM = std(0xd8d4cc, { r: .9 }); plane(30, 8, wallM, 0, 4, -8, root); plane(20, 8, wallM, -12, 4, 0, root, Math.PI / 2); plane(20, 8, wallM, 12, 4, 0, root, -Math.PI / 2);
  for (let x = -10; x <= 10; x += 4) rbox(.3, 8, .3, .03, std(0x8a8e98, { m: .5 }), x, 4, -7.8, root);
  const sign = ctex(1024, 128, (g, w, h) => { g.fillStyle = '#1e4ab0'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd030'; g.font = 'bold 84px Arial Black'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DÉPÔT DES BUS', w / 2, h / 2 + 4); });
  plane(6, .75, std(0xffffff, { map: sign, emissive: 0x223366, ei: .4 }), 0, 5.5, -7.7, root);
  S.bus = makeBus(root, -.5, -2.4, 0); makeBus(root, -.5, 1.6, 0).g.position.x = -9.5; makeBus(root, 0, 0, 0).g.position.set(-8, 0, -4.4);
  S.lampsPos = [[-4, 6.5, -1], [4, 6.5, -1]]; for (const [x, y, z] of S.lampsPos) { lathe([[0, 0], [.5, -.3], [.55, -.35], [0, -.33]], std(0x2a2a30, { r: .4 }), x, y, z, root, 20).material.side = THREE.DoubleSide; glow(root, x, y - .4, z, 2.2); }
  S.sun = { pos: [-4, 6.5, -1], target: [0, 0, 0] }; S.shadowBox = 9;
  S.light = { bg: 0x1a1e30, sunI: 2.2, sunC: 0xffe8c0, hemi: [0x8a9ac8, 0x2a2a30, .55], key: .35, keyC: 0xb0c0ff, lamp: { pos: [4, 6, -1], col: 0xffe0b0, i: 12, d: 18 }, exposure: .95, tint: 0xe8e8f8 };
  return S;
}
