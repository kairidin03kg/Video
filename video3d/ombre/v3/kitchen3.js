// Светлая дневная кухня, набитая предметами быта (как у конкурента: каждая вещь читается).
import * as THREE from 'three';
import { box, cyl, sph, grp, mesh, canvasTex, finish, M, B, mug, plate, toast, chair } from '../kit.js';

const tex = (w, h, fn, rep) => canvasTex(w, h, fn, rep);
function plane(w, h, map, x, y, z, p, ry = 0, basic = false) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? new THREE.MeshBasicMaterial({ map, transparent: true }) : new THREE.MeshToonMaterial({ map, transparent: true })); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; m.userData.noInk = true; p.add(m); return m; }
const drawing = (fn) => tex(256, 256, (g, W, H) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); fn(g, W, H); g.strokeStyle = '#2a2a5a'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10); });

export function buildKitchen() {
  const root = new THREE.Group(); const S = { root };
  const W = 7, D = 5.2, Hh = 2.8;
  // пол: терракотовая плитка
  const floor = tex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#e0905a' : '#d47e4a'; g.fillRect(i * 64, j * 64, 64, 64); g.strokeStyle = '#f4d8b8'; g.lineWidth = 4; g.strokeRect(i * 64, j * 64, 64, 64); } }, [W / 1.6, D / 1.6]);
  const fl = mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshToonMaterial({ map: floor }), 0, 0, 0, root); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
  // обои с листочками + плитка-фартук
  const wall = tex(512, 512, (g, w, h) => { g.fillStyle = '#fbefd2'; g.fillRect(0, 0, w, h); g.fillStyle = '#9cc88a'; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const x = i * 86 + (j % 2) * 43 + 20, y = j * 86 + 30; g.save(); g.translate(x, y); g.rotate(.6); g.beginPath(); g.ellipse(0, 0, 6, 13, 0, 0, 7); g.fill(); g.rotate(-1.2); g.beginPath(); g.ellipse(8, 6, 5, 11, 0, 0, 7); g.fill(); g.restore(); } }, [4, 2]);
  const wm = new THREE.MeshToonMaterial({ map: wall });
  const back = mesh(new THREE.PlaneGeometry(W, Hh), wm, 0, Hh / 2, -D / 2, root); back.castShadow = false;
  const L = mesh(new THREE.PlaneGeometry(D, Hh), wm, -W / 2, Hh / 2, 0, root); L.rotation.y = Math.PI / 2; L.castShadow = false;
  const R = mesh(new THREE.PlaneGeometry(D, Hh), wm, W / 2, Hh / 2, 0, root); R.rotation.y = -Math.PI / 2; R.castShadow = false;
  const ce = mesh(new THREE.PlaneGeometry(W, D), M(0xfff8ec), 0, Hh, 0, root); ce.rotation.x = Math.PI / 2;
  const tiles = tex(256, 256, (g, w, h) => { g.fillStyle = '#e8f6f8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#bfe6ec' : '#e8f6f8'; g.fillRect(i * 64 + 3, j * 64 + 3, 58, 58); } }, [8, 1.2]);
  plane(4.9, .62, tiles, -1.05, 1.24, -D / 2 + .01, root);
  // плинтус
  box(W, .1, .03, 0xffffff, 0, .05, -D / 2 + .015, root); box(.03, .1, D, 0xffffff, -W / 2 + .015, .05, 0, root); box(.03, .1, D, 0xffffff, W / 2 - .015, .05, 0, root);

  // ---------- гарнитур у задней стены
  const sage = 0x7cc0a4, sageD = 0x5aa088, top = 0xf6f1e6;
  const cnt = grp(-1.05, 0, -D / 2 + .32, root);
  box(4.9, .86, .62, sage, 0, .45, 0, cnt, .02); box(5.0, .06, .68, top, 0, .9, .02, cnt, .01);
  for (let i = 0; i < 7; i++) { box(.66, .7, .02, sageD, -2.1 + i * .7, .47, .315, cnt, .01); sph(.025, 0xf0c050, -2.1 + i * .7 + (i % 2 ? -.24 : .24), .66, .335, cnt, 10, 8); }
  // верхние шкафчики (кроме окна)
  for (const x of [-2.15, -1.55, .35, .95, 1.6]) { box(.58, .62, .34, sage, x, 2.05, -.12, cnt, .02); box(.5, .54, .02, sageD, x, 2.05, .055, cnt, .01); sph(.022, 0xf0c050, x + .18, 1.85, .07, cnt, 10, 8); }
  // мойка и кран под окном
  box(.62, .04, .44, 0xc8d0dc, -.6, .93, 0, cnt, .01); box(.5, .03, .34, 0x9aa4b4, -.6, .935, 0, cnt);
  const tap = grp(-.6, .93, -.22, cnt); cyl(.02, .025, .26, 0xd8dce4, 0, .13, 0, tap); const sp = cyl(.016, .016, .16, 0xd8dce4, 0, .26, .07, tap); sp.rotation.x = Math.PI / 2;
  // плита, чайник, кастрюля
  const st = grp(.75, .93, 0, cnt); box(.62, .02, .5, 0x34343c, 0, 0, 0, st, .01); for (const [a, b] of [[-.15, -.1], [.15, -.1], [-.15, .12], [.15, .12]]) cyl(.08, .08, .012, 0x18181c, a, .012, b, st);
  const ket = grp(-.15, .02, -.1, st); sph(.12, 0xff5a4a, 0, .1, 0, ket, 20, 14).scale.set(1, .85, 1); cyl(.03, .02, .1, 0xff5a4a, .13, .12, 0, ket).rotation.z = -.9; const kh = mesh(new THREE.TorusGeometry(.08, .014, 8, 20, Math.PI), 0x2a2a30, 0, .18, 0, ket);
  const pot = grp(.15, .02, .12, st); cyl(.13, .12, .14, 0xd8dce8, 0, .07, 0, pot); cyl(.13, .13, .01, 0xe8a040, 0, .135, 0, pot); S.pot = pot;
  const spoon = grp(.15, .2, .12, st); cyl(.008, .008, .3, 0xb07a4a, 0, .05, 0, spoon).rotation.z = .3; S.spoon = spoon;
  // вытяжка
  box(.7, .3, .4, 0xe8e8ee, .75, 2.05, -.08, cnt, .03);
  // на столешнице: банки, хлебница, доска, тостер, цветы, миска с фруктами
  const jarC = [0xff6a6a, 0xffc040, 0x6ab0ff, 0x8ad06a];
  for (let i = 0; i < 4; i++) { const j = grp(-2.2 + i * .2, .93, -.15, cnt); cyl(.07, .07, .2 - i * .02, 0xf4f8ff, 0, .1 - i * .01, 0, j); cyl(.075, .075, .04, jarC[i], 0, .21 - i * .02, 0, j); }
  const bread = grp(-1.3, .93, -.12, cnt); box(.36, .18, .24, 0xd89a5a, 0, .09, 0, bread, .05); box(.36, .02, .24, 0xb87a40, 0, .19, 0, bread, .01);
  const tst = grp(1.6, .93, -.12, cnt); box(.3, .2, .18, 0xf4f4f8, 0, .1, 0, tst, .05); box(.2, .02, .03, 0x333, 0, .2, -.03, tst); box(.2, .02, .03, 0x333, 0, .2, .04, tst);
  box(.36, .025, .24, 0xd8a868, .05, .945, .08, cnt, .01);
  const fb = grp(2.05, .93, .02, cnt); cyl(.16, .1, .08, 0x5a9ad8, 0, .04, 0, fb, 24); sph(.06, 0xff4a4a, -.05, .11, 0, fb, 12, 10); sph(.06, 0xffb030, .06, .11, .03, fb, 12, 10); sph(.055, 0x8ad040, 0, .12, -.06, fb, 12, 10);
  const banana = mesh(new THREE.TorusGeometry(.08, .02, 8, 14, 2.2), 0xffe040, 2.05, 1.12, .04, cnt); banana.rotation.set(1.2, 0, .4);
  // подоконник с цветами
  for (let i = 0; i < 3; i++) { const pp = grp(-1.0 + i * .4, 1.33, -.28, cnt); cyl(.06, .045, .1, 0xe07a4a, 0, .05, 0, pp); sph(.08, [0x4aa84a, 0x6ac84a, 0x3a9a5a][i], 0, .16, 0, pp, 12, 10); if (i === 1) for (let k = 0; k < 4; k++) sph(.025, 0xff6aa0, Math.cos(k * 1.6) * .06, .22, Math.sin(k * 1.6) * .06, pp, 8, 6); }
  // рейлинг с половниками
  box(1.2, .02, .02, 0xb0b4c0, -1.75, 1.5, -.27, cnt); for (let i = 0; i < 4; i++) { const u = grp(-2.2 + i * .3, 1.5, -.26, cnt); cyl(.006, .006, .25, 0x9a9aa8, 0, -.13, 0, u); const hd = [() => sph(.04, 0x9a9aa8, 0, -.27, 0, u, 10, 8), () => box(.07, .09, .01, 0x3a3a44, 0, -.29, 0, u), () => sph(.035, 0xb07a4a, 0, -.27, 0, u, 10, 8), () => box(.05, .08, .01, 0xd8a868, 0, -.29, 0, u)][i]; hd(); }
  // окно с садом
  const win = grp(-1.65, 1.78, -D / 2 + .02, root);
  const view = tex(512, 384, (g, w, h) => { const sk = g.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, '#6ac0ff'); sk.addColorStop(1, '#c8ecff'); g.fillStyle = sk; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; for (const [x, y, s] of [[90, 70, 1], [380, 50, .8]]) { for (const [a, b, r] of [[0, 0, 30], [30, -10, 36], [62, 4, 28]]) { g.beginPath(); g.arc(x + a * s, y + b * s, r * s, 0, 7); g.fill(); } }
    g.fillStyle = '#9ad06a'; g.fillRect(0, 250, w, h); g.fillStyle = '#f2e0c0'; g.fillRect(300, 170, 120, 90); g.fillStyle = '#e0604a'; g.beginPath(); g.moveTo(290, 175); g.lineTo(360, 120); g.lineTo(430, 175); g.fill(); g.fillStyle = '#5a8ad0'; g.fillRect(320, 195, 26, 26); g.fillRect(374, 195, 26, 26);
    for (const [x, r] of [[60, 60], [160, 46], [470, 54]]) { g.fillStyle = '#7a5030'; g.fillRect(x - 6, 220, 12, 50); g.fillStyle = '#4aa84a'; g.beginPath(); g.arc(x, 200, r, 0, 7); g.fill(); }
    g.fillStyle = '#ffffff'; for (let i = 0; i < 14; i++) g.fillRect(i * 38, 268, 10, 50); g.fillRect(0, 282, w, 8); });
  plane(1.3, .95, view, 0, 0, .005, win, 0, true);
  box(1.42, .07, .08, 0xffffff, 0, .5, .03, win); box(1.5, .07, .14, 0xffffff, 0, -.5, .06, win); box(.07, 1.0, .08, 0xffffff, -.68, 0, .03, win); box(.07, 1.0, .08, 0xffffff, .68, 0, .03, win); box(.04, 1.0, .05, 0xffffff, 0, 0, .03, win);
  const gingham = tex(128, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(240,90,90,.55)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 32, 0, 16, h); g.fillRect(0, i * 32, w, 16); } }, [3, 3]);
  const gm = new THREE.MeshToonMaterial({ map: gingham });
  for (const sx of [-1, 1]) { const c = mesh(new THREE.BoxGeometry(.32, 1.15, .04), gm, sx * .86, .02, .1, win); }
  const val = mesh(new THREE.BoxGeometry(1.95, .22, .05), gm, 0, .6, .12, win);

  // ---------- холодильник с магнитами и записками
  const fr = grp(2.45, 0, -D / 2 + .4, root);
  box(.84, 1.95, .7, 0xfaf4e4, 0, .98, 0, fr, .07); box(.86, .015, .02, 0xd8d0c0, 0, 1.3, .355, fr); box(.04, .4, .05, 0xc8c0b0, -.34, 1.55, .37, fr, .01); box(.04, .3, .05, 0xc8c0b0, -.34, 1.0, .37, fr, .01);
  const kidDraw = drawing((g) => { g.fillStyle = '#ffd030'; g.beginPath(); g.arc(200, 60, 30, 0, 7); g.fill(); g.strokeStyle = '#3a6ad0'; g.lineWidth = 8; g.beginPath(); g.arc(80, 120, 26, 0, 7); g.stroke(); g.beginPath(); g.moveTo(80, 146); g.lineTo(80, 200); g.moveTo(50, 165); g.lineTo(110, 165); g.moveTo(80, 200); g.lineTo(60, 240); g.moveTo(80, 200); g.lineTo(100, 240); g.stroke(); g.strokeStyle = '#ff5a8a'; g.beginPath(); g.arc(160, 140, 20, 0, 7); g.stroke(); g.beginPath(); g.moveTo(160, 160); g.lineTo(160, 210); g.stroke(); g.fillStyle = '#4ab04a'; g.fillRect(0, 236, 256, 20); });
  plane(.3, .3, kidDraw, -.12, 1.62, .356, fr);
  const list = tex(256, 320, (g, w, h) => { g.fillStyle = '#fff7a0'; g.fillRect(0, 0, w, h); g.fillStyle = '#c03050'; g.font = 'bold 40px Comic Sans MS, cursive'; g.fillText('Courses', 30, 56); g.fillStyle = '#2a3a8a'; g.font = '32px Comic Sans MS, cursive'; ['- lait', '- pain', '- confiture', '- œufs'].forEach((s, i) => g.fillText(s, 30, 110 + i * 50)); });
  plane(.22, .28, list, .2, 1.45, .356, fr);
  const photo = tex(256, 200, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#8ad0ff'; g.fillRect(14, 14, w - 28, h - 50); g.fillStyle = '#f0d070'; g.fillRect(14, 110, w - 28, 40); for (const [x, c] of [[70, '#8a4aff'], [130, '#f0a83a'], [190, '#3a6ad0']]) { g.fillStyle = c; g.fillRect(x - 16, 80, 32, 40); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, 66, 20, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 3; g.stroke(); } });
  plane(.24, .19, photo, .05, 1.05, .356, fr);
  for (const [x, y, c] of [[-.12, 1.79, 0xff4a6a], [.2, 1.6, 0x4ac0ff], [.05, 1.15, 0xffd030], [-.25, .8, 0x8ad04a], [.25, .9, 0xff8a30]]) { const mg = sph(.03, c, x, y, .37, fr, 10, 8); mg.scale.z = .5; }

  // ---------- правая стена: дверь, часы, картина
  const door = grp(W / 2 - .02, 0, .9, root); door.rotation.y = -Math.PI / 2;
  box(.95, 2.05, .05, 0x5a9ae0, 0, 1.03, 0, door, .02); box(1.07, .07, .07, 0xffffff, 0, 2.08, .02, door); box(.07, 2.1, .07, 0xffffff, -.5, 1.05, .02, door); box(.07, 2.1, .07, 0xffffff, .5, 1.05, .02, door);
  box(.7, .7, .02, 0x4a8ad0, 0, 1.45, .03, door, .01); box(.7, .6, .02, 0x4a8ad0, 0, .55, .03, door, .01); sph(.04, 0xf0c050, .36, 1.0, .06, door, 10, 8);
  const clockT = tex(256, 256, (g, w, h) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = '#ff6a4a'; g.stroke(); g.fillStyle = '#2a2a5a'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.beginPath(); g.arc(128 + Math.sin(a) * 95, 128 - Math.cos(a) * 95, i % 3 ? 5 : 9, 0, 7); g.fill(); } g.lineCap = 'round'; g.strokeStyle = '#2a2a5a'; g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 50 * Math.sin(3.7), 128 - 50 * Math.cos(3.7)); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 50); g.stroke(); });
  const clk = new THREE.Mesh(new THREE.CircleGeometry(.24, 40), new THREE.MeshBasicMaterial({ map: clockT })); clk.position.set(W / 2 - .03, 2.05, -.6); clk.rotation.y = -Math.PI / 2; root.add(clk);
  const pic = drawing((g) => { const sk = g.createLinearGradient(0, 0, 0, 256); sk.addColorStop(0, '#ffb86a'); sk.addColorStop(1, '#ffe0a0'); g.fillStyle = sk; g.fillRect(0, 0, 256, 256); g.fillStyle = '#3a8ad8'; g.fillRect(0, 170, 256, 86); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(90, 170); g.lineTo(130, 90); g.lineTo(130, 170); g.fill(); g.fillStyle = '#ff5a4a'; g.fillRect(80, 170, 70, 14); });
  const pf = grp(W / 2 - .03, 1.55, -1.6, root); pf.rotation.y = -Math.PI / 2; box(.6, .48, .04, 0xc8904a, 0, 0, 0, pf, .01); plane(.5, .38, pic, 0, 0, .025, pf);
  // ---------- левая стена: буфет с посудой, календарь, радио
  const buf = grp(-W / 2 + .3, 0, -.4, root); buf.rotation.y = Math.PI / 2;
  box(1.5, .85, .5, 0xd8a868, 0, .43, 0, buf, .03); for (let i = 0; i < 3; i++) { box(.46, .7, .02, 0xc8945a, -.5 + i * .5, .43, .255, buf, .01); sph(.025, 0x8a5a2a, -.5 + i * .5 + .16, .55, .27, buf, 8, 6); }
  box(1.5, .04, .52, 0xe0b478, 0, .87, 0, buf); box(1.5, .04, .3, 0xd8a868, 0, 1.55, -.1, buf); box(1.5, .04, .3, 0xd8a868, 0, 1.95, -.1, buf);
  for (let i = 0; i < 5; i++) { const pl = cyl(.11, .11, .015, [0xffffff, 0xff9a8a, 0xffffff, 0x8ac8ff, 0xffffff][i], -.55 + i * .27, 1.69, -.12, buf, 24); pl.rotation.x = Math.PI / 2 - .2; }
  for (let i = 0; i < 6; i++) { const c = mug([0xff7a5a, 0x5ab0ff, 0xffd030, 0x8ad04a, 0xff7aa0, 0xb08aff][i]); c.position.set(-.6 + i * .24, 1.97, -.08); buf.add(c); }
  const rad = grp(.45, .89, 0, buf); box(.36, .2, .14, 0xff8a4a, 0, .1, 0, rad, .03); const spk = cyl(.06, .06, .02, 0x3a3a44, -.08, .1, .07, rad); spk.rotation.x = Math.PI / 2; box(.1, .06, .02, 0xfff2c0, .1, .12, .07, rad); cyl(.004, .004, .25, 0x9a9aa8, .14, .32, 0, rad).rotation.z = -.4;
  const vase = grp(-.4, .89, 0, buf); cyl(.07, .05, .2, 0x4a8ad0, 0, .1, 0, vase); for (let k = 0; k < 5; k++) { cyl(.004, .004, .2, 0x3a8a3a, Math.cos(k) * .03, .28, Math.sin(k) * .03, vase); sph(.035, [0xffd030, 0xff6a8a, 0xffffff, 0xff8a30, 0xd06aff][k], Math.cos(k) * .05, .4, Math.sin(k) * .05, vase, 10, 8); }
  const cal = tex(256, 320, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff5a5a'; g.fillRect(0, 0, w, 70); g.fillStyle = '#fff'; g.font = 'bold 44px Arial'; g.textAlign = 'center'; g.fillText('MARS', w / 2, 50); g.fillStyle = '#2a2a5a'; g.font = '24px Arial'; for (let i = 0; i < 30; i++) g.fillText(String(i + 1), 30 + (i % 7) * 33, 110 + Math.floor(i / 7) * 46); g.strokeStyle = '#ff3a6a'; g.lineWidth = 4; g.beginPath(); g.arc(30 + 3 * 33, 102 + 46, 20, 0, 7); g.stroke(); });
  plane(.32, .4, cal, -W / 2 + .02, 1.55, .9, root, Math.PI / 2);

  // ---------- стол с клетчатой скатертью, стулья, завтрак
  const tb = grp(0, 0, .4, root); S.table = tb;
  box(1.7, .06, .95, 0xd8a868, 0, .75, 0, tb, .02); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(.07, .75, .07, 0xc89058, sx * .75, .375, sz * .4, tb);
  const cloth = tex(256, 256, (g, w, h) => { g.fillStyle = '#fff8e8'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,190,60,.6)'; for (let i = 0; i < 8; i++) { g.fillRect(i * 32, 0, 16, h); g.fillRect(0, i * 32, w, 16); } }, [3, 2]);
  const cm = new THREE.MeshToonMaterial({ map: cloth });
  const top2 = mesh(new THREE.BoxGeometry(1.84, .012, 1.08), cm, 0, .786, 0, tb); top2.userData.noInk = true;
  const hang = mesh(new THREE.BoxGeometry(1.84, .22, .012), cm, 0, .68, .54, tb); const hang2 = mesh(new THREE.BoxGeometry(.012, .22, 1.08), cm, .92, .68, 0, tb); const hang3 = mesh(new THREE.BoxGeometry(.012, .22, 1.08), cm, -.92, .68, 0, tb);
  chair(root, -.3, -.42, 0, 0xe0b070); chair(root, -1.2, .45, Math.PI / 2, 0xe0b070); chair(root, 1.25, .5, -Math.PI / 2, 0xe0b070);
  // завтрак героя (справа) и тени (сзади)
  const pH = plate(0xffffff); pH.position.set(.42, .795, .55); root.add(pH); S.plateH = pH;
  const tH = toast(); tH.scale.setScalar(1.7); tH.position.set(.42, .805, .55); root.add(tH); S.toastH = tH;
  const mH = mug(0xff7a4a); mH.scale.setScalar(1.3); mH.position.set(.66, .795, .35); root.add(mH); S.mugH = mH;
  const pS = plate(0x8ac8ff); pS.position.set(-.3, .795, .1); root.add(pS);
  const jam = grp(.0, .795, .35, root); cyl(.05, .05, .1, 0xff5a7a, 0, .05, 0, jam); cyl(.055, .055, .03, 0xfff0e0, 0, .11, 0, jam);
  const jc = grp(-.55, .795, .45, root); box(.1, .22, .08, 0xffd040, 0, .11, 0, jc, .01); box(.1, .03, .08, 0xff8a30, 0, .235, 0, jc); S.juice = jc;
  const bsk = grp(-.05, .795, -.05, root); cyl(.14, .1, .08, 0xc8904a, 0, .04, 0, bsk, 20); box(.16, .06, .08, 0xe8b060, -.03, .1, 0, bsk, .03).rotation.z = .3; box(.14, .06, .08, 0xd89a50, .04, .1, .02, bsk, .03).rotation.z = -.4;
  for (let i = 0; i < 2; i++) { const kn = box(.015, .005, .18, 0xd8dce8, .2 + i * .45, .8, .55, root); }
  // коврик и лампа
  const rug = tex(256, 256, (g, w, h) => { g.fillStyle = '#5a9ae0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 10; g.strokeRect(20, 20, w - 40, h - 40); g.strokeStyle = '#ffd030'; g.lineWidth = 6; g.strokeRect(40, 40, w - 80, h - 80); });
  const rg = mesh(new THREE.PlaneGeometry(2.6, 1.8), new THREE.MeshToonMaterial({ map: rug }), 0, .004, .4, root); rg.rotation.x = -Math.PI / 2; rg.castShadow = false; rg.userData.noInk = true;
  const pend = grp(0, Hh, .4, root); cyl(.006, .006, .7, 0x333, 0, -.35, 0, pend); const shade = cyl(.08, .3, .22, 0xffd860, 0, -.8, 0, pend, 24); const bulb = sph(.06, 0xffffff, 0, -.9, 0, pend); bulb.material = B(0xfff6d0);
  // миска кота
  const bowl = grp(-2.6, 0, 1.6, root); cyl(.12, .09, .06, 0xff6a8a, 0, .03, 0, bowl, 20); cyl(.1, .1, .01, 0xc87a3a, 0, .055, 0, bowl);
  // рюкзак на стуле
  const bag = grp(1.3, .5, .55, root); box(.3, .36, .16, 0x3a8ad8, 0, .18, 0, bag, .06); box(.24, .14, .04, 0x2a6ab8, 0, .1, .09, bag, .03); box(.04, .3, .02, 0xffd030, -.08, .2, -.09, bag);
  finish(root, .007);
  // пар над кружкой героя (рисованный)
  const stc = document.createElement('canvas'); stc.width = 128; stc.height = 256; const stT = new THREE.CanvasTexture(stc); stT.colorSpace = THREE.SRGBColorSpace;
  const steam = new THREE.Mesh(new THREE.PlaneGeometry(.14, .28), new THREE.MeshBasicMaterial({ map: stT, transparent: true, depthWrite: false })); steam.position.set(.66, 1.08, .35); root.add(steam);
  S.steam = (t, cam) => { const g = stc.getContext('2d'); g.clearRect(0, 0, 128, 256); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 9; g.lineCap = 'round'; for (let k = -1; k <= 1; k++) { g.beginPath(); for (let j = 0; j < 14; j++) { const y = 240 - j * 16, x = 64 + k * 26 + Math.sin(j * .7 - t * 5 + k * 2) * 10; j ? g.lineTo(x, y) : g.moveTo(x, y); } g.globalAlpha = .9; g.stroke(); } stT.needsUpdate = true; steam.lookAt(cam.position.x, steam.position.y, cam.position.z); };
  S.light = { bg: 0xfdf3e0, sunDir: [-.35, .75, .55], sunI: 2.3, sunC: 0xfff0d0, hemi: [0xfffaf0, 0xe8c8a0, 1.7] };
  return S;
}
