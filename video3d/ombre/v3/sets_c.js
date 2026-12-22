// Декорации частей 3–4: стадион, парк с туннелем под дорогой, сад дедушки.
import * as THREE from 'three';
import { std, grp, rbox, cyl, sph, tor, cap, lathe, tube, plane, smoothProfile, wood, ctex, contact } from './mat.js';
import { tree, bush, house, fence, cloud, sky, flowerBed } from './props.js';
import { makeBus, glow } from './sets_b.js';

// мяч
export function ball(p) { const t = ctex(256, 128, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#22222a'; for (let i = 0; i < 10; i++) { const x = (i * 53) % w, y = 20 + (i * 37) % (h - 40); g.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 2 * Math.PI / 5; g.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); } g.fill(); } });
  return sph(.11, std(0xffffff, { map: t, r: .4 }), 0, .11, 0, p, 24); }

// ===== СТАДИОН
export function buildStadium() {
  const root = new THREE.Group(); const S = { root };
  S.skyM = sky(root, '#5ab0ff', '#ffe6c0', 90);
  const L = 30, Wd = 18;
  const grass = ctex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#5cc04a' : '#6ccc56'; g.fillRect(i * 64, 0, 64, h); } }, [2, 1]);
  plane(70, 50, std(0x7cc45a, { r: .95 }), 0, -.02, 0, root, 0, -Math.PI / 2);
  plane(L, Wd, std(0xffffff, { map: grass, r: .9 }), 0, 0, 0, root, 0, -Math.PI / 2);
  const lm = std(0xffffff, { r: .6 }); const line = (w, d, x, z) => rbox(w, .008, d, .002, lm, x, .004, z, root);
  line(L, .1, 0, Wd / 2); line(L, .1, 0, -Wd / 2); line(.1, Wd, L / 2, 0); line(.1, Wd, -L / 2, 0); line(.1, Wd, 0, 0);
  const circ = new THREE.Mesh(new THREE.RingGeometry(2.4, 2.5, 64), lm); circ.rotation.x = -Math.PI / 2; circ.position.y = .005; root.add(circ);
  for (const sx of [-1, 1]) { line(.1, 7, sx * (L / 2 - 4), 0); line(4, .1, sx * (L / 2 - 2), 3.5); line(4, .1, sx * (L / 2 - 2), -3.5); }
  // ворота (у +X) — S.goal
  const netT = ctex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3; for (let i = 0; i <= 16; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 16); g.lineTo(w, i * 16); g.stroke(); } }, [3, 1]);
  const netM = new THREE.MeshStandardMaterial({ map: netT, transparent: true, alphaTest: .3, side: THREE.DoubleSide, roughness: .8 });
  const goal = (x, dir) => { const G = grp(x, 0, 0, root); G.rotation.y = dir > 0 ? 0 : Math.PI; const pm = std(0xffffff, { r: .3 }); const gw = 5, gh = 2;
    cyl(.06, .06, gh, pm, 0, gh / 2, -gw / 2, G, 12); cyl(.06, .06, gh, pm, 0, gh / 2, gw / 2, G, 12); const cb = cyl(.06, .06, gw, pm, 0, gh, 0, G, 12); cb.rotation.x = Math.PI / 2;
    const back = new THREE.Mesh(new THREE.PlaneGeometry(gw, gh), netM); back.position.set(1.2, gh / 2, 0); back.rotation.y = Math.PI / 2; G.add(back);
    for (const sz of [-1, 1]) { const sd = new THREE.Mesh(new THREE.PlaneGeometry(1.2, gh), netM); sd.position.set(.6, gh / 2, sz * gw / 2); G.add(sd); }
    const top = new THREE.Mesh(new THREE.PlaneGeometry(1.2, gw), netM); top.rotation.x = Math.PI / 2; top.position.set(.6, gh, 0); G.add(top); return G; };
  S.goal = goal(L / 2, 1); goal(-L / 2, -1);
  // трибуны с детьми-болельщиками (простые цветные фигурки)
  const st = grp(0, 0, -Wd / 2 - 2.5, root); const stepM = std(0xd8d4cc, { r: .8 });
  for (let r = 0; r < 4; r++) { rbox(24, .45, .8, .03, stepM, 0, .22 + r * .45, -r * .8, st); rbox(24, .08, .6, .02, std([0xe84a4a, 0x3a8ae0, 0xffc21a, 0x3ac05a][r], { r: .5 }), 0, .47 + r * .45, -r * .8 + .05, st); }
  S.fans = []; for (let i = 0; i < 36; i++) { const r = i % 4, x = -11 + (i * 2.9) % 22; const f = grp(x, .5 + r * .45, -r * .8, st); const col = [0xff5a5a, 0x5a8aff, 0xffd030, 0x5ad06a, 0xff8ad0, 0xffffff][i % 6];
    cap(.12, .22, std(col, { r: .6 }), 0, .25, 0, f); sph(.13, std(0xffe0c4, { r: .7 }), 0, .55, 0, f); sph(.135, std([0x3a2a1a, 0xffd060, 0x8a4a2a, 0x1a1a1a][i % 4], { r: .8 }), 0, .6, -.02, f).scale.set(1, .7, 1); S.fans.push(f); }
  contact(26, 4, 0, -Wd / 2 - 3.6, root, .5);
  // ограждение, прожекторы, табло
  for (let x = -16; x <= 16; x += 2) rbox(2, .8, .05, .02, std(x % 4 ? 0x3a8ae0 : 0xffffff, { r: .6 }), x, .4, Wd / 2 + 1.5, root);
  for (const [x, z] of [[-17, -11], [17, -11], [-17, 11], [17, 11]]) { const P = grp(x, 0, z, root); cyl(.15, .2, 12, std(0x8a8e98, { m: .5, r: .4 }), 0, 6, 0, P, 10); rbox(2, 1.2, .3, .05, std(0x5a5e68), 0, 12, 0, P).lookAt(0, 0, 0); }
  const sc = ctex(512, 256, (g, w, h) => { g.fillStyle = '#1a1a2a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd030'; g.font = 'bold 120px "Arial Black"'; g.textAlign = 'center'; g.fillText('0 - 0', w / 2, 170); }); S.scoreT = sc;
  const board = grp(-17.5, 0, -3, root); cyl(.1, .1, 4, std(0x5a5e68), 0, 2, 0, board); rbox(.2, 2, 4, .05, std(0x2a2a3a), 0, 4.5, 0, board); plane(3.8, 1.8, std(0xffffff, { map: sc, emissive: 0xffffff, ei: .2 }), .11, 4.5, 0, board, Math.PI / 2);
  for (let i = 0; i < 9; i++) tree(-28 + i * 7, -20 - (i % 2) * 2, 1.4, root); for (let i = 0; i < 6; i++) tree(-25 + i * 10, 17, 1.2, root);
  house(-22, 14, .4, root, 0xf6e0c0, 0xc85a3a, 1.2); house(24, 15, -.5, root, 0xe0f0ff, 0x5a6ab0, 1.1);
  S.ball = ball(root);
  S.shadowBox = 18; S.sun = { pos: [0, 30, 4], target: [0, 0, 0] };
  S.light = { bg: 0x7ac4ff, sunI: 5.5, sunC: 0xfff6e8, sunPos: [1, 30, 2], hemi: [0xe6f4ff, 0x7aa858, .9], key: .4, exposure: .9 };  // полдень
  S.lightLate = { bg: 0xffb070, sunI: 4.6, sunC: 0xffb060, sunPos: [-24, 4.5, 3], sunTarget: [6, 0, 0], hemi: [0xffd8b0, 0x6a7a5a, .7], key: .35, keyC: 0xffc8a0, exposure: .95, tint: 0xfff0e0 };  // 17 ч
  S.setScore = s => { const g = sc.image.getContext('2d'); g.fillStyle = '#1a1a2a'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#ffd030'; g.font = 'bold 120px "Arial Black"'; g.textAlign = 'center'; g.fillText(s, 256, 170); sc.needsUpdate = true; };
  return S;
}

// ===== ПАРК: газон, дорожка, пруд с уткой, насыпь с дорогой и тёмный туннель, фонари
// туннель: ось вдоль Z, вход у z = TZ, x = 0; дорога на насыпи идёт вдоль X над туннелем
export const TZ = -4;
export function buildPark() {
  const root = new THREE.Group(); const S = { root };
  S.skyM = sky(root, '#ff9a5a', '#ffe0a8', 90);
  plane(80, 60, std(0x6cc04a, { r: .95 }), 0, -.02, 0, root, 0, -Math.PI / 2);
  const path = ctex(256, 256, (g, w, h) => { g.fillStyle = '#e8c89a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(160,120,70,.25)' : 'rgba(255,255,255,.2)'; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 3, 0, 7); g.fill(); } }, [1, 6]);
  plane(2.2, 22, std(0xffffff, { map: path, r: .9 }), 0, .005, 6, root, 0, -Math.PI / 2);
  plane(14, 2.0, std(0xffffff, { map: path, r: .9 }), -6, .006, 6, root, 0, -Math.PI / 2);
  // насыпь (трапеция) с дорогой наверху и туннелем
  const emb = new THREE.Shape(); emb.moveTo(-4.5, 0); emb.lineTo(4.5, 0); emb.lineTo(1.8, 3); emb.lineTo(-1.8, 3); emb.lineTo(-4.5, 0);
  const hole = new THREE.Path(); hole.moveTo(-1.2, 0); hole.lineTo(-1.2, 1.3); hole.absarc(0, 1.3, 1.2, Math.PI, 0, true); hole.lineTo(1.2, 0); hole.lineTo(-1.2, 0);
  // насыпь — экструдированная по X форма с вырезанной аркой в профиле (смотрим с +Z): делаем из двух частей
  const embM = std(0x5cb444, { r: .95 });
  const side = new THREE.Shape(); side.moveTo(-40, 0); side.lineTo(40, 0); side.lineTo(40, 3); side.lineTo(-40, 3); side.lineTo(-40, 0); side.holes.push(hole);
  const front = new THREE.Mesh(new THREE.ShapeGeometry(side, 24), std(0xb8b2a8, { r: .85 })); front.position.set(0, 0, TZ); root.add(front); front.receiveShadow = true;
  // откос травы перед стеной (полоса) и дорога наверху
  const slope = plane(80, 1.2, embM, 0, 3.0, TZ - .3, root, 0, -Math.PI / 2); rbox(80, .15, 6, .02, std(0x5a5c66, { r: .85 }), 0, 3.05, TZ - 3, root);
  for (let x = -38; x < 40; x += 3) rbox(1.4, .01, .12, .005, std(0xffffff), x, 3.13, TZ - 3, root);
  rbox(80, .5, .12, .02, std(0xc8ccd4, { m: .5, r: .3 }), 0, 3.4, TZ - .1, root); // отбойник
  rbox(80, 3, 6, .02, std(0x8a8478, { r: .9 }), 0, 1.5, TZ - 3.05, root).visible = false;
  // каменная облицовка портала
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.28, .14, 10, 32, Math.PI), std(0x9a948a, { r: .8 })); arch.position.set(0, 1.3, TZ + .05); root.add(arch);
  for (const sx of [-1.28, 1.28]) rbox(.28, 1.3, .2, .03, std(0x9a948a, { r: .8 }), sx, .65, TZ + .05, root);
  // внутренность туннеля: тёмная труба
  const tin = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 8, 24, 1, true, -Math.PI / 2, Math.PI), std(0x3a3a40, { r: .9, env: 0 })); tin.material.side = THREE.BackSide; tin.rotation.x = -Math.PI / 2; tin.position.set(0, 1.3, TZ - 4); root.add(tin);
  for (const sx of [-1.2, 1.2]) rbox(.05, 1.3, 8, .01, std(0x3a3a40, { r: .9 }), sx, .65, TZ - 4, root);
  plane(2.4, 8, std(0x2a2a30, { r: .95 }), 0, .01, TZ - 4, root, 0, -Math.PI / 2);
  S.dark = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.6), new THREE.MeshBasicMaterial({ color: 0x050508, transparent: true, opacity: .96, depthWrite: false })); S.dark.position.set(0, 1.25, TZ - .9); root.add(S.dark);
  S.endGlow = glow(root, 0, 1.0, TZ - 7.5, 0, 0xfff0a0);
  // граффити рядом
  const gr = ctex(256, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = 'bold 64px "Arial Black"'; g.fillStyle = '#ff5ab0'; g.strokeStyle = '#2a1a5a'; g.lineWidth = 8; g.strokeText('NOÉ', 30, 90); g.fillText('NOÉ', 30, 90); });
  const gm = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .7), new THREE.MeshStandardMaterial({ map: gr, transparent: true, roughness: .9 })); gm.position.set(2.8, 1.2, TZ + .01); root.add(gm);
  // фонари по краю дорожки (S.lamps)
  S.lamps = []; for (const [x, z] of [[1.6, 9], [1.6, 3], [-8, 7.4], [6, 1.5], [-3, 3.5]]) { const L = grp(x, 0, z, root); const pm = std(0x2a3a4a, { r: .4, m: .5 }); cyl(.05, .07, 3.2, pm, 0, 1.6, 0, L, 10); lathe([[0, 0], [.18, -.02], [.2, -.3], [0, -.32]], std(0x2a3a4a), 0, 3.5, 0, L, 12); const b = sph(.12, std(0xfff2c0, { emissive: 0xffe2a0, ei: .1 }), 0, 3.3, 0, L, 12); S.lamps.push({ b, pos: [x, 3.3, z] }); }
  // пруд с уткой
  const pond = new THREE.Mesh(new THREE.CircleGeometry(2.6, 40), std(0x5ab0e0, { r: .1, m: .1 })); pond.rotation.x = -Math.PI / 2; pond.scale.set(1.5, 1, 1); pond.position.set(-7.5, .01, 1.5); root.add(pond);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.6, .12, 8, 40), std(0xc8c0b0, { r: .8 })); rim.rotation.x = Math.PI / 2; rim.scale.set(1.5, 1, 1); rim.position.set(-7.5, .02, 1.5); root.add(rim);
  const duck = grp(-6.4, .02, 1.6, root); S.duck = duck; const dm = std(0xffffff, { r: .5 }); sph(.18, dm, 0, .12, 0, duck).scale.set(1.3, .8, 1); sph(.1, std(0x2a8a4a, { r: .4 }), .16, .28, 0, duck); const bk = cap(.03, .06, std(0xffa020), .26, .27, 0, duck); bk.rotation.z = Math.PI / 2;
  // деревья, кусты, скамейки, клумбы
  for (const [x, z, s] of [[-12, -1, 1.3], [-4, 11, 1.1], [5, 10, 1.4], [8, 4, 1.2], [-13, 9, 1.2], [12, -1, 1.5], [-15, 3, 1.1], [14, 9, 1.2]]) tree(x, z, s, root);
  for (const [x, z] of [[-3, -2], [3.5, -2.5], [-10, -2.5], [9, -2.4]]) bush(x, z, 1.1, root);
  flowerBed(3.5, 7, 16, root); flowerBed(-4, 5, 14, root);
  const bench = (x, z, ry) => { const b = grp(x, 0, z, root); b.rotation.y = ry; const w = std(0xffffff, { map: wood('#d89a5a', '#a86a3a') }); rbox(1.6, .06, .45, .02, w, 0, .45, 0, b); rbox(1.6, .3, .05, .02, w, 0, .75, -.22, b); for (const sx of [-.7, .7]) rbox(.06, .45, .4, .01, std(0x2a2a30), sx, .22, 0, b); contact(1.8, .7, x, z, root, .6); return b; };
  bench(2.3, 6, -Math.PI / 2); bench(-5, 4.6, 0);
  // дома города за дорогой, на горизонте
  for (let i = 0; i < 10; i++) house(-30 + i * 6.5, TZ - 12 - (i % 3) * 2, (i % 2) * .3, root, [0xf6d6a8, 0xe0f0ff, 0xffe0c8, 0xd8f0c8][i % 4], [0xc85a3a, 0x5a6ab0, 0xd07a3a, 0x4a8a5a][i % 4], 1.4);
  // улица у парка (внизу) — сюда приезжает автобус папы
  rbox(60, .02, 5, .01, std(0x5a5c66, { r: .85 }), 0, .01, 14.6, root); for (let x = -28; x < 30; x += 3) rbox(1.4, .01, .12, .005, std(0xffffff), x, .025, 14.6, root);
  S.bus = makeBus(root, 3, 14.4, Math.PI); S.busHL = [glow(root, -1.25, 1.05, 13.65, 0, 0xfff6d0), glow(root, -1.25, 1.05, 15.15, 0, 0xfff6d0)];
  S.phones = []; for (let i = 0; i < 24; i++) { const gl = glow(root, 0, -5, 0, .9, 0xe8f4ff); gl.visible = false; S.phones.push(gl); }
  S.moonGlow = glow(root, 0, -5, 0, 1.2, 0xffe890); S.moonGlow.visible = false;
  // стена туннеля — холст для силуэтов «рука в руке»
  { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const tx = new THREE.CanvasTexture(c); S.wallC = c; S.wallT = tx; const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false })); m.position.set(-2.8, .62, TZ + .02); root.add(m); S.wallM = m; m.visible = false; }
  S.clouds = [cloud(-20, 18, -40, 3, root), cloud(15, 20, -45, 4, root)];
  S.shadowBox = 16; S.sun = { pos: [-20, 5, 10], target: [0, 0, 2] };
  S.light = { bg: 0xffa060, sunI: 4.4, sunC: 0xffb060, hemi: [0xffd8b0, 0x5a7a4a, .75], key: .4, keyC: 0xffc8a0, exposure: .95, tint: 0xfff0e0 };      // низкое солнце
  S.lightDusk = { bg: 0x8a5aa0, sunI: 1.4, sunC: 0xff7a5a, sunPos: [-30, 1.2, 10], hemi: [0xb08ad0, 0x3a3a5a, .55], key: .25, keyC: 0xd0a0ff, exposure: 1.0, tint: 0xe8d8f0, env: .15 };
  S.lightNight = { bg: 0x1a1e48, sunI: .5, sunC: 0x7a8ae0, sunPos: [10, 14, 10], hemi: [0x4a5ab0, 0x1a1a2a, .45], key: .2, keyC: 0x9aaaf0, exposure: 1.0, tint: 0xb0b0e0, env: .1 };
  S.mode = m => { // 'day' | 'dusk' | 'night'
    S.skyM.material.color.set(m === 'night' ? 0x2a3070 : m === 'dusk' ? 0xb08ad8 : 0xffffff); S.clouds.forEach(c => c.visible = m !== 'night');
    const on = m !== 'day'; S.lamps.forEach(L => L.b.material.emissiveIntensity = on ? 3 : .1); if (!S._g) S._g = S.lamps.map(L => glow(root, ...L.pos, 1.5)); S._g.forEach(g => g.visible = on); };
  return S;
}

// ===== САД ДЕДУШКИ (вечер)
export function buildGarden() {
  const root = new THREE.Group(); const S = { root };
  S.skyM = sky(root, '#6a7ae0', '#ffb88a', 60);
  plane(50, 40, std(0x6cc04a, { r: .95 }), 0, -.01, 0, root, 0, -Math.PI / 2);
  house(0, -6, 0, root, 0xfff0d8, 0xd8604a, 1.6); fence(-10, 10, 4.5, root); fence(-10, 10, -10, root);
  for (const [x, z, s] of [[-6, -2, 1.3], [6.5, -3, 1.5], [-8, 3, 1.1], [8, 2.5, 1.2]]) tree(x, z, s, root);
  flowerBed(-3, -3.6, 18, root); flowerBed(3, -3.6, 18, root); bush(-4.5, 3.6, 1, root); bush(4.5, 3.8, 1.1, root);
  // шезлонг
  const dc = grp(-1.2, 0, .2, root); dc.rotation.y = .5; S.chair = dc; const fr = std(0xffffff, { map: wood('#d8a060', '#a8703a') }); const cl = std(0xffffff, { map: ctex(64, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#3a8ae0'; g.fillRect(i * 8, 0, 8, h); } }), r: .8 });
  rbox(.6, .04, .9, .01, cl, 0, .32, .1, dc); const bk = rbox(.6, .04, .8, .01, cl, 0, .62, -.6, dc); bk.rotation.x = -1.0; for (const sx of [-.32, .32]) { rbox(.04, .04, 1.6, .01, fr, sx, .3, -.1, dc).rotation.x = .2; rbox(.04, .5, .04, .01, fr, sx, .25, .5, dc); }
  contact(1.2, 1.8, -1.2, .2, root, .5);
  // столик с лампой в саду, гирлянда
  const lm = []; for (let i = 0; i < 12; i++) { const x = -5 + i * .9, y = 2.6 - Math.sin(i / 11 * Math.PI) * .5; lm.push(sph(.07, std([0xff5a5a, 0xffd030, 0x5ad06a, 0x5a8aff][i % 4], { emissive: [0xff5a5a, 0xffd030, 0x5ad06a, 0x5a8aff][i % 4], ei: 1.5 }), x, y, -3.3, root, 10)); }
  tube(lm.map(m => [m.position.x, m.position.y + .05, -3.3]), .01, std(0x2a2a2a), root);
  S.shadowBox = 10; S.sun = { pos: [-14, 3.5, 8], target: [0, 0, 0] };
  S.light = { bg: 0xff9a6a, sunI: 3.8, sunC: 0xff9a50, hemi: [0xffc8a0, 0x5a6a4a, .75], key: .4, keyC: 0xffb890, exposure: .95, tint: 0xffeedd };
  return S;
}
