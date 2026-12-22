// Класс: урок математики, солнце на доске, театр теней.
import * as THREE from 'three';
import { makeActor, flatten, stage } from './act.js';
import { LOOK, KIDLOOKS, SC } from './cast.js';
import { grp, box, cyl, mesh, room, windowOn, table, chair, finish, canvasTex, silhouette, M } from './kit.js';
import { seg, smooth } from '../part2/pose.js';

export function setSchool(E) {
  const root = grp(); stage(root); const S = { root, cast: {}, targets: {} };
  const wallT = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, W, H); g.fillStyle = '#e8d8b8'; g.fillRect(0, 170, W, 86); }, [4, 1]);
  room(root, { w: 9, d: 8, h: 3.0, wallTex: wallT, floor: 0xc8a070 });
  // доска с дробями
  const bT = canvasTex(1024, 400, (g, W, H) => { g.fillStyle = '#fbfdfc'; g.fillRect(0, 0, W, H); g.fillStyle = '#2a4aa0'; g.font = 'bold 90px Comic Sans MS, cursive'; g.fillText('1/2 + 1/4 = 3/4', 70, 150);
    g.fillStyle = '#c03030'; g.font = 'bold 70px Comic Sans MS, cursive'; g.fillText('2/3 = 4/6', 120, 290); g.strokeStyle = '#2a4aa0'; g.lineWidth = 6; g.beginPath(); g.arc(800, 220, 110, 0, 7); g.stroke(); g.beginPath(); g.moveTo(800, 110); g.lineTo(800, 330); g.moveTo(690, 220); g.lineTo(910, 220); g.stroke();
    g.fillStyle = 'rgba(255,190,90,.35)'; g.beginPath(); g.moveTo(300, 0); g.lineTo(620, 0); g.lineTo(520, H); g.lineTo(160, H); g.fill(); });
  const board = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.6), new THREE.MeshBasicMaterial({ map: bT })); board.position.set(.3, 1.7, -3.935); root.add(board);
  box(4.4, 1.8, .05, 0x8a9aa8, .3, 1.7, -3.99, root); box(4.4, .06, .14, 0x8a9aa8, .3, .78, -3.92, root);
  table(root, -2.6, -3.0, 1.4, .7, .76, 0xa87040); // стол учителя
  for (let i = 0; i < 3; i++) windowOn(root, -4.47, 1.8, -2.4 + i * 2.4, 1.6, 1.4, { ry: Math.PI / 2, sky: 0xd8f0ff, curtain: false });
  // лучи солнца из окон к доске
  for (let i = 0; i < 2; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 6), new THREE.MeshBasicMaterial({ color: 0xffe0a0, transparent: true, opacity: .08, depthWrite: false, blending: THREE.AdditiveBlending }));
    r.position.set(-1.4 + i * .3, 1.7, -2.4 + i * 1.2); r.rotation.y = -.9; r.userData.noInk = true; root.add(r); }
  // парты 3×3 (лицом к доске −Z)
  const desks = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const x = -1.8 + c * 1.9, z = -.6 + r * 1.5; table(root, x, z, 1.3, .55, .66, 0xd8b070); chair(root, x - .32, z + .55, Math.PI, 0x5a8ad8, .42); chair(root, x + .32, z + .55, Math.PI, 0x5a8ad8, .42); desks.push([x, z]); }
  // плакаты
  const pT = canvasTex(256, 256, (g) => { g.fillStyle = '#ffd23a'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#222'; g.font = 'bold 80px Arial'; g.textAlign = 'center'; g.fillText('π', 128, 120); g.font = 'bold 40px Arial'; g.fillText('3,14', 128, 200); });
  const pst = new THREE.Mesh(new THREE.PlaneGeometry(.9, .9), new THREE.MeshBasicMaterial({ map: pT })); pst.position.set(4.47, 1.8, -1.5); pst.rotation.y = -Math.PI / 2; root.add(pst);
  finish(root, .012);
  // силуэты театра теней (на стене справа от доски)
  const SX = 3.2, SZ = -3.96; const sil = {}; for (const [k, x] of [['lapin', 3.0], ['canard', 3.1], ['dino', 3.3]]) { const m = silhouette(k, .9); m.position.set(x, 2.1, SZ + .01); root.add(m); m.visible = false; sil[k] = m; }
  const sil2 = silhouette('lapin', .7); sil2.position.set(2.75, 2.15, SZ + .015); root.add(sil2); sil2.visible = false;
  // ---------- люди: сидят лицом к доске (yaw = π)
  const seatAt = (i, side) => { const [x, z] = desks[i]; return [x + side * .32, z + .55]; };
  const kidsSeat = [[0, -1], [0, 1], [1, -1], [1, 1], [2, -1], [2, 1], [3, 1], [5, -1], [6, -1], [6, 1], [8, -1], [8, 1]];
  const kids = kidsSeat.map((s, i) => { const [x, z] = seatAt(...s); return makeActor({ model: KIDLOOKS[i % 10], scale: SC.kid, seed: 60 + i, path: [[0, x, z], [999, x, z]], yaw: [[0, Math.PI], [999, Math.PI]], sit: [[0, 999, { y: .42 }]],
    acts: [['giggle', 153.6 + (i % 3) * .3, 157.5, { w: .7 }], ['laugh', 167.3 + (i % 4) * .1, 170.8, {}]], look: [[151, 158, [SX, 2.0, SZ]], [158, 163, [-1.5, 1.5, -3]], [163.2, 167.3, [.6, 1.9, -3.95]]],
    face: [[0, { smile: .3 }], [157.8, { wide: .6, smile: 0 }], [163.2, { wide: .8, open: .3, smile: .5 }]] }); });
  const [hx, hz] = seatAt(4, 1), [ix, iz] = seatAt(4, -1);
  // упс: место 4,-1 занято ребёнком — Инес сидит на месте 7,1
  const [ix2, iz2] = seatAt(7, 1);
  const hero = makeActor({ model: LOOK.hero, seed: 51, path: [[0, ...seatAt(4, 1)], [999, ...seatAt(4, 1)]], yaw: [[0, Math.PI], [999, Math.PI]], sit: [[0, 999, { y: .42 }]],
    acts: [['think', 147.8, 150.6, { w: .7 }], ['cover', 153.8, 157.6, { w: .6 }], ['laugh', 167.3, 170.8, {}]],
    look: [[147, 150.5, [.3, 1.7, -3.9]], [150.6, 157.7, 'shadow'], [157.8, 163, 'prof'], [163.2, 167, [.6, 1.9, -3.95]]], face: [[144, { smile: .2 }], [149.7, { smile: .1, squint: .3 }], [151, { smile: .9, wide: .4 }], [157.8, { wide: .9, smile: -.1 }], [163.2, { wide: 1, open: .4, smile: .5 }]] });
  const ines = makeActor({ model: LOOK.ines, scale: SC.ines, seed: 52, path: [[0, ix2, iz2], [999, ix2, iz2]], yaw: [[0, Math.PI], [999, Math.PI]], sit: [[0, 999, { y: .42 }]],
    acts: [['write', 144, 152, { w: .5 }], ['shake', 154, 156, { w: .5 }], ['laugh', 169.5, 170.8, {}]], look: [[152, 157.7, [SX, 2.0, SZ]], [163.2, 169.4, [.6, 1.9, -3.95]]],
    face: [[144, { smile: .3, browIn: .3 }], [154, { smile: -.2, browIn: .7 }], [169.5, { smile: 1 }]] });
  const prof = makeActor({ model: LOOK.prof, scale: SC.adult, seed: 53,
    path: [[144, -1.0, -3.4], [157.6, -1.0, -3.4], [170, -1.0, -3.4]], yaw: [[144, Math.PI], [157.7, Math.PI], [158.1, 0], [170, 0]],
    acts: [['write', 147.8, 157.6, {}], ['hips', 158.4, 163, {}], ['explain', 163.5, 165, { w: 0 }]],
    look: [[158.2, 163, [SX, 1.8, SZ]], [163.2, 170, [0, 1.2, 1]]], talk: [[147.8, 149.2]], face: [[144, { smile: .3 }], [157.8, { browIn: .9, squint: .5, smile: -.3 }], [167.3, { wide: .7, smile: -.2, browIn: .2 }]] });
  // её тень на доске (живёт своей жизнью: чешет голову)
  const pshadow = makeActor({ shadow: true, seed: 54, scale: SC.adult * 1.05, path: [[144, -.5, -3.91], [170, -.5, -3.91]], yaw: [[144, 0], [170, 0]],
    acts: [['write', 147.8, 157.6, { w: .3 }], ['hips', 158.4, 163.0, {}], ['scratch', 163.4, 168.5, {}]], hide: [[0, 157.75]], post: X => { flatten(X, 'z', .04); X.A.eyes.forEach(e => e.visible = false); } });
  // Тень Тучки — у стены справа от доски
  const shadow = makeActor({ shadow: true, seed: 55, scale: 1.05, path: [[144, 2.5, -3.93], [170, 2.5, -3.93]], yaw: [[144, 0], [170, 0]],
    acts: [['sigh', 149.6, 151, {}], ['puppet', 151.2, 157.6, {}], ['freeze', 157.8, 163, {}], ['laugh', 164.8, 170, { w: .8 }]],
    look: [[149, 151, [hx, 1.0, hz]]], post: X => flatten(X, 'z', .05) });
  Object.assign(S.cast, { hero, ines, prof, pshadow, shadow }); kids.forEach((k, i) => S.cast['k' + i] = k);
  S.targets = { shadow: t => [2.5, 1.4, -3.9], prof: t => prof.head(t) };
  S.light = () => ({ bg: 0xf8f0e0, sunDir: [-.9, .55, .35], sunI: 1.9, sunC: 0xfff0c8, hemi: [0xfff8ec, 0xc8a080, 1.4], rimI: .4, exp: 1.05, shadowW: 7 });
  S.update = t => {
    sil.lapin.visible = t > 153.5 && t < 154.4; sil.canard.visible = t > 154.4 && t < 155.5; sil.dino.visible = t > 155.5 && t < 157.8; sil2.visible = t > 155.5 && t < 156.6;
    if (sil2.visible) { const u = seg(t, 155.5, 156.6); sil2.position.x = 2.75 + .35 * u; sil2.scale.setScalar(1 - .9 * u); }
    const b = 1 + .05 * Math.sin(t * 9); for (const k in sil) sil[k].scale.set(b, 1 / b, 1);
  };
  return S;
}
