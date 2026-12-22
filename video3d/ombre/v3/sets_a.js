// Декорации части 1: спальня героя, чердак папи.
import * as THREE from 'three';
import { std, grp, rbox, cyl, sph, tor, cap, lathe, tube, plane, smoothProfile, wood, herringbone, plaster, ctex, contact, edgeAO, gingham } from './mat.js';
import { outside, windowFrame, wallWithHole, picture, plant, books, rug, flashlight, PAL } from './props.js';

function room(root, W, D, H, wallCol, floorTex, o = {}) {
  const wallM = std(0xffffff, { map: plaster(wallCol, [3, 1.5]), r: .9 });
  plane(W, D, std(0xffffff, { map: floorTex, r: .55 }), 0, 0, 0, root, 0, -Math.PI / 2);
  plane(D, H, wallM, -W / 2, H / 2, 0, root, Math.PI / 2); plane(D, H, wallM, W / 2, H / 2, 0, root, -Math.PI / 2);
  plane(W, D, std(0xfff8ec, { r: .95 }), 0, H, 0, root, 0, Math.PI / 2);
  const bb = std(0xfaf4ea, { r: .5 });
  rbox(W, .09, .025, .008, bb, 0, .045, -D / 2 + .012, root); rbox(.025, .09, D, .008, bb, -W / 2 + .012, .045, 0, root); rbox(.025, .09, D, .008, bb, W / 2 - .012, .045, 0, root);
  edgeAO(W, .45, 0, .004, -D / 2 + .22, root, 0, -Math.PI / 2, .3); edgeAO(D, .45, -W / 2 + .22, .004, 0, root, Math.PI / 2, -Math.PI / 2, .3); edgeAO(D, .45, W / 2 - .22, .004, 0, root, -Math.PI / 2, -Math.PI / 2, .3);
  return wallM;
}

// ===== СПАЛЬНЯ (утро): окно на заднюю стену, кровать слева, стол справа, дверь справа
export function buildBedroom() {
  const root = new THREE.Group(); const S = { root };
  const W = 5.6, D = 4.8, H = 2.7, BZ = -D / 2;
  const wallM = room(root, W, D, H, '#bfe0f6', herringbone('#d6a068', '#c48a52', [W / 1.4, D / 1.4]));
  const WX = .2, WY = 1.6, WW = 1.25, WH = 1.05;
  wallWithHole(root, W, H, BZ - .06, WX, WY, WW, WH, wallM);
  windowFrame(root, WX, WY, BZ, WW, WH, 0, '#ffb03a'); outside(root, WX, BZ - .5);
  const wd = std(0xffffff, { map: wood('#e2b07a', '#b47e48', [2, 1]), r: .5 }), wdL = std(0xffffff, { map: wood('#ecc08e', '#c08e58', [2, 1]), r: .5 });
  // кровать: изголовье, матрас, одеяло со складками, подушка
  const bed = grp(-1.75, 0, -1.25, root); S.bed = bed;
  rbox(1.1, .32, 2.05, .05, wd, 0, .2, 0, bed); rbox(1.14, .9, .08, .04, wd, 0, .55, -1.04, bed); rbox(1.0, .55, .06, .1, wdL, 0, .62, -1.0, bed);
  rbox(1.04, .18, 1.98, .08, std(0xffffff, { r: .9 }), 0, .44, 0, bed);
  rbox(.8, .16, .42, .08, std(0xffffff, { r: .9 }), 0, .6, -.72, bed);
  const blanketT = ctex(256, 256, (g, w, h) => { g.fillStyle = '#4a7ae0'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd040'; for (let i = 0; i < 18; i++) { const x = (i * 53) % w, y = (i * 97) % h; g.save(); g.translate(x, y); g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, r = k % 2 ? 7 : 16; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.restore(); } }, [2, 2]);
  const bg = new THREE.BoxGeometry(1.12, .1, 1.35, 20, 1, 20); const pa = bg.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i); pa.setY(i, pa.getY(i) + Math.sin(z * 9) * .015 + Math.cos(x * 6) * .01 - (Math.abs(x) > .5 ? (Math.abs(x) - .5) * 1.5 : 0)); } bg.computeVertexNormals();
  const blk = new THREE.Mesh(bg, std(0xffffff, { map: blanketT, r: .85 })); blk.position.set(0, .56, .3); blk.castShadow = blk.receiveShadow = true; bed.add(blk); S.blanket = blk;
  contact(1.5, 2.5, -1.75, -1.25, root, .7);
  // тумбочка с будильником и ночником
  const ns = grp(-.95, 0, -2.05, root); rbox(.46, .5, .4, .04, wd, 0, .25, 0, ns); rbox(.38, .16, .02, .02, wdL, 0, .33, .2, ns); sph(.018, std(0xe0b860, { r: .3, m: .8 }), 0, .33, .215, ns); rbox(.5, .03, .44, .015, wdL, 0, .515, 0, ns);
  contact(.7, .6, -.95, -2.05, root, .6);
  const ac = grp(-.98, .53, -2.02, root); S.alarm = ac; const red = std(0xf04a3a, { r: .3, m: .2 }), gold = std(0xf0c040, { r: .3, m: .8 });
  const clockFace = ctex(128, 128, (g) => { g.fillStyle = '#fffdf2'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.strokeStyle = '#2a2a3a'; g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.lineWidth = i % 3 ? 2 : 5; g.beginPath(); g.moveTo(64 + Math.sin(a) * 48, 64 - Math.cos(a) * 48); g.lineTo(64 + Math.sin(a) * 56, 64 - Math.cos(a) * 56); g.stroke(); } g.lineWidth = 6; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 26); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(64, 64); g.lineTo(86, 74); g.stroke(); });
  const body = grp(0, .1, 0, ac); S.alarmBody = body;
  cyl(.085, .085, .06, red, 0, 0, 0, body).rotation.x = Math.PI / 2; cyl(.07, .07, .062, std(0xffffff, { map: clockFace, r: .4 }), 0, 0, .002, body).rotation.x = Math.PI / 2;
  tor(.085, .008, gold, 0, 0, .031, body); for (const sx of [-1, 1]) { const b = sph(.04, gold, sx * .06, .085, 0, body, 18); b.scale.y = .7; S['bell' + sx] = b; cyl(.006, .006, .05, gold, sx * .05, -.085, 0, body).rotation.z = sx * .5; }
  cyl(.006, .006, .03, gold, 0, .1, 0, body); const ham = sph(.012, gold, 0, .115, 0, body); S.hammer = ham; S.alarmBtn = cyl(.014, .014, .02, gold, 0, .1, -.015, body);
  const nl = grp(-.82, .53, -2.15, root); lathe(smoothProfile([[0, 0], [.05, 0], [.04, .02], [.012, .03], [.012, .18], [0, .18]], 1), std(0x7ad0e0, { r: .4 }), 0, 0, 0, nl); lathe([[.03, .15], [.08, .26], [.05, .28]].map(([a, b]) => [a, b]), std(0xfff4d8, { r: .8 }), 0, 0, 0, nl).material.side = THREE.DoubleSide;
  // письменный стол, стул, лампа, книги, карандаши
  const dk = grp(1.55, 0, -1.95, root);
  rbox(1.3, .045, .62, .015, wdL, 0, .74, 0, dk); for (const sx of [-1, 1]) rbox(.05, .72, .58, .015, wd, sx * .6, .36, 0, dk); rbox(.42, .3, .56, .02, wd, .36, .55, 0, dk); for (let i = 0; i < 2; i++) { rbox(.38, .12, .02, .01, wdL, .36, .62 - i * .15, .29, dk); sph(.014, std(0xe0b860, { r: .3, m: .8 }), .36, .62 - i * .15, .305, dk); }
  const lampG = grp(-.45, .76, -.12, dk); cyl(.07, .08, .02, std(0x3a8ae0, { r: .3 }), 0, .01, 0, lampG); tube([[0, .02, 0], [.02, .3, 0], [.15, .42, .03]], .012, std(0x3a8ae0, { r: .3 }), lampG); const sh = lathe(smoothProfile([[.02, 0], [.05, -.02], [.1, -.1]], 1), std(0x3a8ae0, { r: .3 }), .17, .43, .03, lampG); sh.material.side = THREE.DoubleSide; sh.rotation.z = -.5;
  books(-.05, .76, -.18, 9, dk); const mug = grp(.35, .76, .08, dk); lathe(smoothProfile([[0, 0], [.04, 0], [.042, .1], [0, .1]], 1), std(0xff6a5a, { r: .3 }), 0, 0, 0, mug); for (let i = 0; i < 5; i++) cyl(.004, .004, .14, std([0xff3a3a, 0x3a8aff, 0x3ac05a, 0xffc020, 0x8a4aff][i]), Math.cos(i) * .02, .1, Math.sin(i) * .02, mug, 6).rotation.z = (i - 2) * .12;
  rbox(.32, .02, .23, .01, std(0xffffff, { map: ctex(128, 96, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9ac0ff'; for (let y = 12; y < h; y += 10) { g.beginPath(); g.moveTo(6, y); g.lineTo(w - 6, y); g.stroke(); } g.strokeStyle = '#3a3a8a'; g.lineWidth = 2; g.beginPath(); g.moveTo(14, 30); g.bezierCurveTo(40, 20, 60, 46, 90, 30); g.stroke(); }) }), .05, .77, .12, dk).rotation.y = .2;
  contact(1.6, .9, 1.55, -1.95, root, .6);
  const ch = grp(1.35, 0, -1.35, root); ch.rotation.y = Math.PI + .3; rbox(.42, .05, .4, .02, std(0xe8584a, { r: .6 }), 0, .46, 0, ch); for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(.016, .016, .46, std(0x3a3a48, { r: .3, m: .5 }), sx * .17, .23, sz * .16, ch, 12); rbox(.42, .32, .05, .04, std(0xe8584a, { r: .6 }), 0, .8, -.18, ch); cyl(.014, .014, .3, std(0x3a3a48, { r: .3, m: .5 }), 0, .62, -.18, ch, 8);
  // полка с игрушками, постеры
  const shf = grp(1.5, 1.55, -2.28, root); rbox(1.2, .035, .22, .01, wdL, 0, 0, .11, shf); books(-.55, .018, .11, 7, shf);
  const ball = sph(.09, std(0xffffff, { map: ctex(128, 64, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#222'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(i * 24 + 8, (i % 2) * 32 + 16, 9, 0, 7); g.fill(); } }), r: .5 }), .2, .108, .11, shf);
  const rob = grp(.45, .018, .11, shf); rbox(.1, .12, .08, .02, std(0xb8c4d8, { r: .3, m: .5 }), 0, .06, 0, rob); rbox(.08, .07, .07, .02, std(0xb8c4d8, { r: .3, m: .5 }), 0, .16, 0, rob); for (const sx of [-1, 1]) sph(.012, std(0x3ad0ff, { emissive: 0x3ad0ff, ei: .6 }), sx * .02, .17, .036, rob); cyl(.003, .003, .05, std(0x444), 0, .22, 0, rob); sph(.01, std(0xff3a3a), 0, .25, 0, rob);
  picture(root, .55, .75, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a1a5a'); gr.addColorStop(1, '#5a2a8a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) g.fillRect((i * 67) % w, (i * 131) % h, 3, 3); g.fillStyle = '#ff9a3a'; g.beginPath(); g.arc(160, 120, 50, 0, 7); g.fill(); g.strokeStyle = '#ffd08a'; g.lineWidth = 8; g.beginPath(); g.ellipse(160, 120, 80, 18, -.3, 0, 7); g.stroke(); g.fillStyle = '#e8e8f0'; g.save(); g.translate(80, 260); g.rotate(-.6); g.beginPath(); g.moveTo(0, -60); g.quadraticCurveTo(22, -20, 18, 40); g.lineTo(-18, 40); g.quadraticCurveTo(-22, -20, 0, -60); g.fill(); g.fillStyle = '#ff3a3a'; g.beginPath(); g.moveTo(-18, 20); g.lineTo(-34, 50); g.lineTo(-18, 40); g.fill(); g.beginPath(); g.moveTo(18, 20); g.lineTo(34, 50); g.lineTo(18, 40); g.fill(); g.fillStyle = '#ffb030'; g.beginPath(); g.moveTo(-10, 42); g.lineTo(0, 80); g.lineTo(10, 42); g.fill(); g.restore(); g.fillStyle = '#fff'; g.font = 'bold 34px Arial'; g.textAlign = 'center'; g.fillText('ESPACE', w / 2, h - 24); }, -1.0, 1.65, BZ + .01, 0, 0xffffff);
  picture(root, .6, .42, (g, w, h) => { g.fillStyle = '#3ab04a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(10, 10, w - 20, h - 20); g.beginPath(); g.moveTo(w / 2, 10); g.lineTo(w / 2, h - 10); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 30, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.font = 'bold 28px Arial'; g.textAlign = 'center'; g.fillText('FOOT', w / 2, 44); }, W / 2 - .01, 1.7, -.9, -Math.PI / 2, 0x2a2a3a);
  // шкаф
  const wr = grp(W / 2 - .32, 0, .9, root); wr.rotation.y = -Math.PI / 2; rbox(1.1, 2.0, .58, .04, std(0xfbf8f0, { r: .5 }), 0, 1.0, 0, wr); rbox(.012, 1.9, .02, .005, std(0xd8d0c0), 0, 1.0, .29, wr); for (const sx of [-1, 1]) cap(.01, .12, std(0xd0a050, { r: .3, m: .8 }), sx * .06, 1.05, .3, wr);
  contact(.8, 1.3, W / 2 - .32, .9, root, .6);
  // дверь (правая стена, ближе к зрителю)
  const door = grp(W / 2 - .02, 0, 2.0, root); door.rotation.y = -Math.PI / 2; S.door = door; const dm = std(0xfbf8f0, { r: .5 });
  rbox(.86, 2.02, .05, .02, dm, 0, 1.01, 0, door); for (const y of [1.45, .55]) rbox(.62, .7, .02, .02, std(0xf2ece0, { r: .5 }), 0, y, .03, door);
  for (const [w, h, x, y] of [[1.0, .07, 0, 2.06], [.07, 2.1, -.46, 1.05], [.07, 2.1, .46, 1.05]]) rbox(w, h, .07, .02, std(0xffffff, { r: .4 }), x, y, .02, door); sph(.03, std(0xd0a050, { r: .3, m: .8 }), .32, 1.0, .06, door);
  rug(root, 2.0, 1.4, .25, -.2, '#fff4e0', '#4a8ae0', '#ffb030');
  // тапочки, рюкзак, мяч на полу
  for (const sx of [-1, 1]) { const sl = rbox(.1, .05, .24, .05, std(0x5ac8a8, { r: .8 }), -1.05 + sx * .07, .025, -.15, root); sl.rotation.y = sx * .2; }
  const bp = grp(.9, 0, -1.5, root); rbox(.32, .4, .18, .08, std(0x2a7ae0, { r: .7 }), 0, .2, 0, bp); rbox(.24, .15, .05, .04, std(0x1e5ab0, { r: .7 }), 0, .12, .1, bp); bp.rotation.y = -.4; contact(.5, .4, .9, -1.5, root, .5);
  plant(-2.45, 0, -2.05, 1.4, root, 0xffffff);
  S.sun = { pos: [WX + 1.2, 3.2, BZ - 3.0], target: [-.4, 0, .4] };
  S.light = { bg: 0xcfe7f4, sunI: 7.0, sunC: 0xffdca8, hemi: [0xfff4e4, 0xc89060, .75], key: .8, keyC: 0xfff0dc, lamp: null, exposure: .95 };
  return S;
}

// ===== ЧЕРДАК (вечер): скаты крыши, балки, круглое окно на закат, сундук, коробки
export function buildAttic() {
  const root = new THREE.Group(); const S = { root };
  const W = 6, D = 5, H = 2.9;
  const boards = ctex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#d8a46c', '#c8945e', '#e0ae78', '#cc9a64'][i % 4]; g.fillRect(0, i * 64, w, 64); g.fillStyle = 'rgba(60,30,10,.35)'; g.fillRect(0, i * 64, w, 3); g.globalAlpha = .12; g.strokeStyle = '#5a3010'; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(0, i * 64 + 14 + k * 12); g.bezierCurveTo(w * .3, i * 64 + 10 + k * 12, w * .6, i * 64 + 20 + k * 12, w, i * 64 + 14 + k * 12); g.stroke(); } g.globalAlpha = 1; g.fillStyle = '#3a2410'; g.beginPath(); g.arc((i * 173) % w, i * 64 + 32, 3, 0, 7); g.fill(); } }, [2, 2.5]);
  plane(W, D, std(0xffffff, { map: boards, r: .7 }), 0, 0, 0, root, 0, -Math.PI / 2);
  const roofM = std(0xffffff, { map: wood('#e8c08a', '#c0905a', [3, 2]), r: .8 });
  // скаты
  const slope = Math.atan2(H - .7, W / 2); const sl = Math.hypot(W / 2, H - .7);
  const quad = (pts, m) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); const q = new THREE.Mesh(g, m); q.receiveShadow = true; q.material.side = THREE.DoubleSide; root.add(q); return q; };
  for (const sx of [-1, 1]) { quad([[sx * W / 2, .7, -D / 2], [sx * W / 2, .7, D / 2], [0, H, D / 2], [0, H, -D / 2]], roofM);
    plane(D, .7, std(0xffffff, { map: plaster('#e8d0a8', [2, 1]), r: .9 }), sx * W / 2, .35, 0, root, -sx * Math.PI / 2); }
  // задняя стена-фронтон с круглым окном
  const gable = new THREE.Shape(); gable.moveTo(-W / 2, 0); gable.lineTo(W / 2, 0); gable.lineTo(W / 2, .7); gable.lineTo(0, H); gable.lineTo(-W / 2, .7); gable.closePath();
  const hole = new THREE.Path(); hole.absarc(0, 1.75, .42, 0, Math.PI * 2, true); gable.holes.push(hole);
  const gm = new THREE.Mesh(new THREE.ShapeGeometry(gable), std(0xffffff, { map: plaster('#ecd4ac', [3, 2]), r: .9 })); gm.position.z = -D / 2; gm.receiveShadow = true; root.add(gm);
  const front = gm.clone(); front.geometry = new THREE.ShapeGeometry((() => { const s2 = new THREE.Shape(); s2.moveTo(-W / 2, 0); s2.lineTo(W / 2, 0); s2.lineTo(W / 2, .7); s2.lineTo(0, H); s2.lineTo(-W / 2, .7); s2.closePath(); return s2; })()); front.position.z = D / 2; front.rotation.y = Math.PI; root.add(front);
  tor(.44, .05, std(0xfdf6ea, { r: .4 }), 0, 1.75, -D / 2 + .02, root); for (const r of [0, Math.PI / 2]) { const b = rbox(.84, .04, .04, .01, std(0xfdf6ea, { r: .4 }), 0, 1.75, -D / 2 + .02, root); b.rotation.z = r; }
  outside(root, 0, -D / 2 - .5, 1, { top: '#ff8a5a', hor: '#ffd8a0', grass: 0x6aa84a });
  // балки
  const beam = std(0xffffff, { map: wood('#9a6a40', '#6a4020', [1, 4]), r: .7 });
  rbox(.16, .16, D, .02, beam, 0, H - .08, 0, root); for (const z of [-1.6, 0, 1.6]) { rbox(W * .9, .12, .12, .02, beam, 0, 1.9, z, root); for (const sx of [-1, 1]) { const r = rbox(.12, 1.25, .12, .02, beam, sx * .85, 2.35, z, root); r.rotation.z = sx * .9; } }
  // старый сундук
  const tr = grp(-.3, 0, -.9, root); S.trunk = tr; const trW = std(0xffffff, { map: wood('#a86a3a', '#7a4422', [2, 1]), r: .6 }), brass = std(0xd8a848, { r: .3, m: .85 });
  rbox(.9, .45, .5, .04, trW, 0, .225, 0, tr); const lid = grp(0, .45, -.25, tr); S.lid = lid; const lb = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, .9, 20, 1, false, 0, Math.PI), trW); lb.rotation.z = Math.PI / 2; lb.position.set(0, 0, .25); lb.castShadow = true; lid.add(lb);
  for (const x of [-.3, .3]) { rbox(.05, .46, .52, .01, brass, x, .23, 0, tr); } rbox(.1, .1, .02, .01, brass, 0, .4, .26, tr);
  contact(1.3, .9, -.3, -.9, root, .8);
  // коробки, чемоданы, лошадка, лампа с абажуром, рама, паутина
  const box = (x, z, w, h, d, ry, c = 0xd8a868) => { const b = rbox(w, h, d, .02, std(c, { r: .9 }), x, h / 2, z, root); b.rotation.y = ry; rbox(w * 1.01, .06, d * .2, .01, std(0xc8b088, { r: .8 }), x, h - .02, z, root).rotation.y = ry; contact(w * 1.6, d * 1.6, x, z, root, .7); return b; };
  box(-2.0, -1.4, .6, .5, .5, .2); box(-2.0, -1.4, .45, .4, .4, -.1).position.y = .7; box(1.9, -1.5, .7, .55, .55, -.3); box(2.2, -.5, .5, .4, .45, .4, 0xc8985a);
  const sc = rbox(.7, .22, .48, .05, std(0x5a8ac0, { r: .5 }), 1.4, .11, .4, root); sc.rotation.y = .3; rbox(.72, .2, .5, .05, std(0xc0503a, { r: .5 }), 1.4, .33, .4, root).rotation.y = .25;
  const rh = grp(-2.2, 0, .5, root); rh.rotation.y = .6; const rhM = std(0xf8f0e0, { r: .5 }); const bdy = cap(.12, .35, rhM, 0, .5, 0, rh); bdy.rotation.z = Math.PI / 2; const hd = rbox(.12, .25, .14, .05, rhM, .26, .7, 0, rh); hd.rotation.z = -.4; sph(.02, std(0x222), .3, .78, .07, rh); rbox(.14, .2, .04, .02, std(0xd84a3a), .2, .72, 0, rh);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { cyl(.02, .02, .4, std(0xd84a3a, { r: .5 }), sx * .14, .28, sz * .08, rh, 8).rotation.z = sx * .2; } tor(.4, .025, std(0xd84a3a, { r: .5 }), 0, .26, 0, rh, Math.PI).rotation.set(0, 0, Math.PI);
  const oldLamp = grp(1.3, 0, -1.8, root); cyl(.12, .14, .04, std(0x6a4a2a), 0, .02, 0, oldLamp); cyl(.015, .015, 1.3, std(0x6a4a2a), 0, .66, 0, oldLamp); lathe([[.12, 0], [.22, -.25], [.24, -.27]], std(0xf0d8a0, { r: .8 }), 0, 1.5, 0, oldLamp).material.side = THREE.DoubleSide;
  picture(root, .5, .4, (g, w, h) => { g.fillStyle = '#d8c8a0'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a6a4a'; for (const [x, s] of [[70, 1], [150, 1.2], [200, .8]]) { g.beginPath(); g.arc(x, 90, 22 * s, 0, 7); g.fill(); g.fillRect(x - 20 * s, 112, 40 * s, 70); } }, 2.2, .75, -1.05, -.5, 0x8a6a3a).rotation.x = -.15;
  // висячая лампочка
  const bulbG = grp(.4, H - .1, -.2, root); cyl(.004, .004, .7, std(0x222), 0, -.35, 0, bulbG); cyl(.022, .022, .05, std(0x444), 0, -.72, 0, bulbG); S.bulb = sph(.045, std(0xfff2c0, { emissive: 0xffd890, ei: 2 }), 0, -.78, 0, bulbG);
  // паутина в углу
  const web = ctex(256, 256, (g, w, h) => { g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; for (let a = 0; a < 7; a++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a * .26) * 250, Math.sin(a * .26) * 250); g.stroke(); } for (let r = 30; r < 250; r += 34) { g.beginPath(); for (let a = 0; a <= 6; a++) { const x = Math.cos(a * .26) * r, y = Math.sin(a * .26) * r; a ? g.quadraticCurveTo(Math.cos((a - .5) * .26) * r * .9, Math.sin((a - .5) * .26) * r * .9, x, y) : g.moveTo(x, y); } g.stroke(); } }, null, false);
  const wb = plane(.6, .6, new THREE.MeshBasicMaterial({ map: web, transparent: true, depthWrite: false }), -W / 2 + .5, 1.0, -D / 2 + .02, root); wb.rotation.z = Math.PI / 2;
  // луч света из круглого окна + пылинки
  const beamM = new THREE.MeshBasicMaterial({ color: 0xffd890, transparent: true, opacity: .055, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const sbeam = new THREE.Mesh(new THREE.CylinderGeometry(.42, .9, 4.2, 32, 1, true), beamM); sbeam.position.set(0, 1.0, -.6); sbeam.rotation.x = -1.2; root.add(sbeam); S.beam = sbeam;
  const dust = new THREE.Group(); root.add(dust); const dm = new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: .7 });
  for (let i = 0; i < 70; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.006, 6, 4), dm); d.userData.p = [Math.sin(i * 12.9) * .7, .3 + (i * .37) % 2, -2 + ((i * .61) % 3)]; dust.add(d); }
  S.tick = (t) => { dust.children.forEach((d, i) => { const p = d.userData.p; d.position.set(p[0] + Math.sin(t * .3 + i) * .08, p[1] + Math.sin(t * .2 + i * 2) * .1, p[2] + Math.cos(t * .25 + i) * .08); }); };
  // гирлянда лампочек под коньком
  for (let i = 0; i < 12; i++) { const z = -2.2 + i * .4; sph(.03, std([0xffd060, 0xff8a6a, 0x9ad8ff, 0xa8ff9a][i % 4], { emissive: [0xffd060, 0xff8a6a, 0x9ad8ff, 0xa8ff9a][i % 4], ei: 1.2 }), Math.sin(i) * .05, H - .32 - Math.abs(Math.sin(i * .8)) * .1, z, root, 10); }
  S.sun = { pos: [0, 2.0, -9], target: [0, .3, 1.5] };
  S.light = { bg: 0xffb878, sunI: 6, sunC: 0xffb070, hemi: [0xffe6c8, 0xb07a4a, .8], key: .7, keyC: 0xffe0c0, lamp: { pos: [.4, 1.95, -.2], col: 0xffcf88, i: 5, d: 8 }, exposure: .9 };
  S.lightNight = { bg: 0x1a1830, sunI: 0, sunC: 0x6a7ad8, hemi: [0x5a6ab0, 0x2a2030, .25], key: .1, lamp: { pos: [.4, 1.95, -.2], col: 0xffcf88, i: 0 }, exposure: .9 };
  return S;
}
