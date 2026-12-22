// Кухня в стиле «мультяшное 3D»: мягкий свет из окна, скруглённая мебель, дерево, плитка, ткань.
import * as THREE from 'three';
import { std, grp, rbox, cyl, sph, tor, cap, lathe, tube, plane, smoothProfile, wood, herringbone, subway, gingham, plaster, ctex, contact, edgeAO } from './mat.js';

export function buildKitchen() {
  const root = new THREE.Group(); const S = { root };
  const W = 7, D = 5.2, Hh = 2.8, BZ = -D / 2;
  const wallM = std(0xffffff, { map: plaster('#ffb840', [3, 1.5]), r: .9 });
  // пол — ёлочка
  plane(W, D, std(0xffffff, { map: herringbone('#e8843a', '#d06a28', [W / 1.4, D / 1.4]), r: .55 }), 0, 0, 0, root, 0, -Math.PI / 2);
  // стены (задняя — с проёмом окна, чтобы солнце падало внутрь)
  const WX = -1.65, WY = 1.78, WW = 1.3, WH = 1.0;
  const wb = (w, h, x, y) => rbox(w, h, .12, .005, wallM, x, y, BZ - .06, root);
  wb(WX - WW / 2 + W / 2, Hh, (-W / 2 + WX - WW / 2) / 2, Hh / 2); wb(W / 2 - (WX + WW / 2), Hh, (WX + WW / 2 + W / 2) / 2, Hh / 2);
  wb(WW, WY - WH / 2, WX, (WY - WH / 2) / 2); wb(WW, Hh - (WY + WH / 2), WX, (Hh + WY + WH / 2) / 2);
  const L = plane(D, Hh, wallM, -W / 2, Hh / 2, 0, root, Math.PI / 2); const R = plane(D, Hh, wallM, W / 2, Hh / 2, 0, root, -Math.PI / 2);
  plane(W, D, std(0xfff6e6, { r: .95 }), 0, Hh, 0, root, 0, Math.PI / 2);
  // плинтус и тени по углам
  const bb = std(0xfaf2e2, { r: .5 });
  rbox(W, .1, .025, .008, bb, 0, .05, BZ + .012, root); rbox(.025, .1, D, .008, bb, -W / 2 + .012, .05, 0, root); rbox(.025, .1, D, .008, bb, W / 2 - .012, .05, 0, root);
  edgeAO(W, .5, 0, .004, BZ + .25, root, 0, -Math.PI / 2, .35); edgeAO(D, .5, -W / 2 + .25, .004, 0, root, Math.PI / 2, -Math.PI / 2, .35); edgeAO(D, .5, W / 2 - .25, .004, 0, root, -Math.PI / 2, -Math.PI / 2, .35);
  // вид за окном (сад, домик) — далеко, светится сам
  const view = ctex(1024, 640, (g, w, h) => { const sk = g.createLinearGradient(0, 0, 0, h * .6); sk.addColorStop(0, '#7cc8ff'); sk.addColorStop(1, '#d4f0ff'); g.fillStyle = sk; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.95)'; for (const [x, y, s] of [[200, 110, 1.2], [700, 80, 1]]) for (const [a, b, r] of [[0, 0, 40], [40, -14, 50], [86, 4, 38], [40, 16, 40]]) { g.beginPath(); g.arc(x + a * s, y + b * s, r * s, 0, 7); g.fill(); }
    g.fillStyle = '#9fd47a'; g.fillRect(0, h * .55, w, h); g.fillStyle = '#86c060'; g.beginPath(); g.ellipse(w * .5, h * .56, w * .7, 40, 0, 0, 7); g.fill();
    g.fillStyle = '#f4e4c8'; g.fillRect(560, 250, 220, 150); g.fillStyle = '#d8664a'; g.beginPath(); g.moveTo(540, 258); g.lineTo(670, 170); g.lineTo(800, 258); g.fill(); g.fillStyle = '#6a9ad8'; g.fillRect(590, 290, 44, 44); g.fillRect(710, 290, 44, 44); g.fillStyle = '#b06a3a'; g.fillRect(650, 330, 40, 70);
    for (const [x, r, c] of [[110, 90, '#5ab05a'], [330, 70, '#4aa04a'], [930, 85, '#5ab860']]) { g.fillStyle = '#7a5434'; g.fillRect(x - 10, 300, 20, 110); g.fillStyle = c; g.beginPath(); g.arc(x, 270, r, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.15)'; g.beginPath(); g.arc(x - r * .3, 240, r * .5, 0, 7); g.fill(); }
    g.fillStyle = '#ffffff'; for (let i = 0; i < 30; i++) g.fillRect(i * 36, 400, 12, 70); g.fillRect(0, 418, w, 10); g.fillRect(0, 450, w, 10); });
  const vm = new THREE.MeshBasicMaterial({ map: view, toneMapped: false }); const vw = new THREE.Mesh(new THREE.PlaneGeometry(7, 4.4), vm); vw.position.set(WX + .3, 1.6, BZ - 3.2); root.add(vw);
  // окно: рама с профилем, створки, подоконник
  const wf = std(0xfdfbf6, { r: .45 }); const win = grp(WX, WY, BZ, root);
  rbox(WW + .14, .09, .14, .03, wf, 0, WH / 2 + .02, 0, win); rbox(WW + .14, .09, .14, .03, wf, 0, -WH / 2 - .02, 0, win); rbox(.09, WH + .12, .14, .03, wf, -WW / 2 - .02, 0, 0, win); rbox(.09, WH + .12, .14, .03, wf, WW / 2 + .02, 0, 0, win);
  rbox(.05, WH, .06, .02, wf, 0, 0, 0, win); rbox(WW, .05, .06, .02, wf, 0, .12, 0, win); cyl(.012, .012, .08, std(0xd8c070, { r: .3, m: .7 }), .06, -.1, .05, win).rotation.x = Math.PI / 2;
  rbox(WW + .3, .05, .26, .02, wf, 0, -WH / 2 - .07, .1, win);
  // шторы со складками
  const cur = gingham('#ffffff', '#ff3a5a', [3, 6]);
  for (const sx of [-1, 1]) { const geo = new THREE.PlaneGeometry(.42, 1.25, 24, 2); const pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i); pa.setZ(i, Math.sin(x * 48) * .025); } geo.computeVertexNormals();
    const c = new THREE.Mesh(geo, std(0xffffff, { map: cur, r: .9 })); c.material.side = THREE.DoubleSide; c.position.set(sx * (WW / 2 + .22), .02, .12); c.castShadow = c.receiveShadow = true; win.add(c);
    tor(.05, .012, std(0xe88a7a), sx * (WW / 2 + .22), -.25, .14, win); }
  cyl(.015, .015, WW + 1.0, std(0xc8a060, { r: .35, m: .5 }), 0, WH / 2 + .14, .14, win).rotation.z = Math.PI / 2;
  for (let i = 0; i < 3; i++) { const pp = grp(-.4 + i * .4, -WH / 2 - .045, .1, win); lathe(smoothProfile([[0, 0], [.055, 0], [.065, .1], [.07, .11], [0, .11]], 1), std(0xd8764a, { r: .7 }), 0, 0, 0, pp);
    for (let k = 0; k < 7; k++) { const lf = sph(.04, std([0x4aa44a, 0x5ab84e, 0x3e9a52][i]), Math.cos(k * 2.4) * .04, .14 + (k % 3) * .03, Math.sin(k * 2.4) * .04, pp, 14); lf.scale.set(.6, 1.3, .35); lf.rotation.set(Math.cos(k) * .6, k, Math.sin(k) * .6); }
    if (i === 1) for (let k = 0; k < 4; k++) sph(.022, std(0xff6aa0), Math.cos(k * 1.6) * .045, .23, Math.sin(k * 1.6) * .045, pp, 12); }

  // ---------- гарнитур
  const sage = std(0x2ec48a, { r: .5 }), sageL = std(0x3ad69a, { r: .45 }), brass = std(0xe0b860, { r: .3, m: .8 });
  const topW = std(0xffffff, { map: wood('#ffa040', '#d06a1a', [3, 1]), r: .45 });
  const cnt = grp(-1.05, 0, BZ + .32, root);
  rbox(4.9, .08, .6, .01, std(0x3a3430), 0, .04, -.02, cnt); // цоколь
  for (let i = 0; i < 7; i++) { const x = -2.1 + i * .7; rbox(.68, .78, .58, .02, sage, x, .47, 0, cnt); rbox(.6, .7, .03, .02, sageL, x, .47, .29, cnt); rbox(.48, .58, .02, .012, sage, x, .47, .305, cnt);
    if (i === 4) { rbox(.5, .3, .02, .02, std(0x2a2a30, { r: .2 }), x, .45, .31, cnt); } // духовка
    cap(.012, .1, brass, x + (i % 2 ? -.22 : .22), .62, .33, cnt); }
  rbox(4.98, .06, .66, .02, topW, 0, .89, .02, cnt);
  plane(4.9, .62, std(0xffffff, { map: subway([10, 2.2]), r: .3 }), 0, 1.23, -.295, cnt);
  // мойка + кран
  rbox(.66, .05, .46, .02, std(0xdfe4ea, { r: .25, m: .6 }), -.6, .925, 0, cnt); rbox(.54, .03, .36, .02, std(0xaab2be, { r: .3, m: .6 }), -.6, .93, 0, cnt);
  const chrome = std(0xe6eaf0, { r: .18, m: .9 });
  tube([[-.6, .92, -.22], [-.6, 1.18, -.22], [-.6, 1.25, -.16], [-.6, 1.18, -.06]], .018, chrome, cnt); cyl(.035, .035, .04, chrome, -.6, .94, -.22, cnt); cap(.012, .06, chrome, -.52, 1.0, -.22, cnt).rotation.z = Math.PI / 2;
  // варочная панель, чайник, кастрюля
  rbox(.62, .015, .5, .01, std(0x1e1e24, { r: .15 }), .75, .925, 0, cnt);
  for (const [a, b] of [[-.15, -.1], [.15, -.1], [-.15, .12], [.15, .12]]) tor(.07, .006, std(0x55555e, { r: .3 }), .75 + a, .934, b, cnt).rotation.x = Math.PI / 2;
  const ket = grp(.6, .93, -.1, cnt); const red = std(0xf05a48, { r: .3 });
  lathe(smoothProfile([[0, 0], [.1, 0], [.13, .06], [.12, .16], [.06, .21], [0, .22]], 2), red, 0, 0, 0, ket); sph(.025, std(0x2a2a30, { r: .4 }), 0, .225, 0, ket);
  tube([[.1, .06, 0], [.17, .12, 0], [.2, .17, 0]], .018, red, ket); const kh = tor(.08, .014, std(0x2a2a30, { r: .4 }), 0, .2, 0, ket, Math.PI); kh.rotation.y = Math.PI / 2;
  const pot = grp(.9, .93, .12, cnt); const steel = std(0xd8dde6, { r: .25, m: .75 });
  lathe([[0, 0], [.13, 0], [.135, .005], [.135, .14], [.125, .14], [.125, .01], [0, .01]], steel, 0, 0, 0, pot); for (const s of [-1, 1]) cap(.012, .05, std(0x2a2a30), s * .16, .11, 0, pot).rotation.z = Math.PI / 2;
  cyl(.125, .125, .01, std(0xf2a040, { r: .6 }), 0, .12, 0, pot); S.pot = pot;
  // вытяжка
  lathe([[.0, .0], [.36, 0], [.36, .04], [.12, .3], [.12, .7], [0, .7]], std(0xf2f0ea, { r: .35, m: .2 }), .75, 1.7, -.08, cnt, 4).rotation.y = Math.PI / 4;
  // верхние шкафы с рамками
  for (const x of [-2.2, .6, 1.3, 2.0]) { rbox(.66, .66, .34, .02, sage, x, 2.05, -.13, cnt); rbox(.58, .58, .02, .015, sageL, x, 2.05, .045, cnt); rbox(.46, .46, .015, .01, sage, x, 2.05, .055, cnt); cap(.01, .06, brass, x + .2, 1.82, .065, cnt); }
  // открытая полка с банками
  rbox(1.0, .04, .24, .01, topW, -1.6, 1.62, -.17, cnt);
  const jarLid = [0xf06a5a, 0xf0b840, 0x6aa8e8, 0x86c868];
  for (let i = 0; i < 4; i++) { const j = grp(-1.95 + i * .23, 1.64, -.17, cnt); lathe(smoothProfile([[0, 0], [.07, 0], [.075, .02], [.075, .16 - i * .015], [.06, .17 - i * .015], [0, .17 - i * .015]], 1), std(0xfbf6ea, { r: .2 }), 0, 0, 0, j);
    cyl(.068, .068, .1 - i * .01, std([0xe8c070, 0x8a5a2a, 0xffffff, 0xd84a3a][i], { r: .8 }), 0, .065, 0, j); cyl(.072, .072, .03, std(jarLid[i], { r: .4 }), 0, .18 - i * .015, 0, j); }
  // хлебница + багет, доска, тостер, миска с фруктами
  const bb2 = grp(-1.35, .92, -.1, cnt); rbox(.38, .2, .26, .06, std(0xffffff, { map: wood('#c88a50', '#9a6030') }), 0, .1, 0, bb2);
  const board = rbox(.42, .025, .26, .012, std(0xffffff, { map: wood('#e0b070', '#b07a40') }), .05, .93, .08, cnt); const baguette = cap(.035, .32, std(0xe0a050, { r: .7 }), .05, .97, .08, cnt); baguette.rotation.z = Math.PI / 2;
  const tst = grp(1.6, .92, -.12, cnt); rbox(.3, .2, .18, .07, std(0xf6f4f0, { r: .25, m: .3 }), 0, .1, 0, tst); for (const z of [-.035, .035]) rbox(.2, .01, .025, .01, std(0x222), 0, .2, z, tst); rbox(.02, .03, .04, .01, std(0x333), .16, .08, 0, tst);
  const fb = grp(2.05, .92, .02, cnt); lathe(smoothProfile([[0, 0], [.08, 0], [.17, .07], [.18, .08], [.165, .08], [.07, .015], [0, .015]], 1), std(0x1a7aff, { r: .3 }), 0, 0, 0, fb);
  for (const [x, z, c, r] of [[-.06, .02, 0xe8403a, .06], [.06, .04, 0xffa22a, .058], [0, -.06, 0x8acc44, .055], [.04, -.02, 0xe8403a, .055]]) { sph(r, std(c, { r: .4 }), x, .1, z, fb); cyl(.004, .004, .025, std(0x6a4020), x, .1 + r, z, fb); }
  tube([[-.12, .16, .05], [-.04, .12, .08], [.06, .13, .06], [.12, .19, .02]], .022, std(0xffe048, { r: .5 }), fb);
  // рейлинг с половниками
  cyl(.008, .008, 1.1, chrome, -1.7, 1.48, -.26, cnt).rotation.z = Math.PI / 2;
  for (let i = 0; i < 4; i++) { const u = grp(-2.1 + i * .27, 1.48, -.25, cnt); cyl(.005, .005, .26, chrome, 0, -.13, 0, u); const k = [() => sph(.04, chrome, 0, -.27, 0, u), () => rbox(.07, .1, .01, .005, std(0x2a2a30), 0, -.29, 0, u), () => sph(.035, std(0xc8904a), 0, -.27, 0, u), () => rbox(.05, .09, .012, .005, std(0xd8a868), 0, -.29, 0, u)][i]; k(); }

  // ---------- холодильник
  const fr = grp(2.45, 0, BZ + .4, root); const cream = std(0xff5a7a, { r: .3, m: .05 });
  rbox(.84, 1.96, .7, .1, cream, 0, .98, 0, fr); rbox(.8, .012, .02, .005, std(0xd8cfbe), 0, 1.32, .35, fr);
  cap(.018, .3, chrome, -.32, 1.55, .38, fr); cap(.018, .22, chrome, -.32, 1.04, .38, fr);
  for (const [x, y] of [[-.32, 1.73], [-.32, 1.37], [-.32, 1.17], [-.32, .91]]) cyl(.014, .014, .04, chrome, x, y, .365, fr).rotation.x = Math.PI / 2;
  const paper = (w, h, fn, x, y, rz = 0) => { const t = ctex(256, Math.round(256 * h / w), fn); const m = plane(w, h, std(0xffffff, { map: t, r: .9 }), x, y, .352, fr); m.rotation.z = rz; return m; };
  paper(.26, .26, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffcf3a'; g.beginPath(); g.arc(200, 50, 30, 0, 7); g.fill(); g.lineCap = 'round'; g.lineWidth = 9; g.strokeStyle = '#8a4aff'; g.beginPath(); g.arc(80, 110, 24, 0, 7); g.stroke(); g.beginPath(); g.moveTo(80, 134); g.lineTo(80, 190); g.moveTo(52, 156); g.lineTo(108, 156); g.moveTo(80, 190); g.lineTo(60, 230); g.moveTo(80, 190); g.lineTo(100, 230); g.stroke(); g.strokeStyle = '#f0a83a'; g.beginPath(); g.arc(160, 120, 22, 0, 7); g.stroke(); g.beginPath(); g.moveTo(160, 142); g.lineTo(160, 200); g.stroke(); g.fillStyle = '#6ac04a'; g.fillRect(0, 234, w, 22); }, -.1, 1.62, .04);
  paper(.2, .26, (g, w, h) => { g.fillStyle = '#fff6a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#c03050'; g.font = 'bold 40px Comic Sans MS, cursive'; g.fillText('Courses', 24, 54); g.fillStyle = '#2a3a8a'; g.font = '30px Comic Sans MS, cursive'; ['- lait', '- pain', '- confiture', '- œufs'].forEach((s, i) => g.fillText(s, 24, 104 + i * 48)); }, .2, 1.42, -.05);
  paper(.22, .17, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#8ad0ff'; g.fillRect(12, 12, w - 24, h - 44); g.fillStyle = '#9ad06a'; g.fillRect(12, 120, w - 24, h - 152); for (const [x, c] of [[70, '#8a4aff'], [130, '#f0a83a'], [190, '#3a6ad0']]) { g.fillStyle = c; g.fillRect(x - 16, 90, 32, 40); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, 74, 20, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 3; g.stroke(); } }, .06, 1.05, .06);
  for (const [x, y, c] of [[-.1, 1.76, 0xff4a6a], [.2, 1.56, 0x4ac0ff], [.06, 1.14, 0xffd030], [-.22, .82, 0x8ad04a], [.22, .92, 0xff8a30]]) { const m = sph(.028, std(c, { r: .3 }), x, y, .36, fr); m.scale.z = .5; }
  contact(1.2, .9, 0, .1, fr, .9);

  // ---------- правая стена: дверь, часы, картина
  const door = grp(W / 2 - .03, 0, .9, root); door.rotation.y = -Math.PI / 2; const blue = std(0x2a7aff, { r: .45 }), blueL = std(0x4a90ff, { r: .45 });
  rbox(.94, 2.04, .05, .02, blue, 0, 1.02, 0, door); for (const [y, h] of [[1.48, .74], [.56, .7]]) { rbox(.72, h, .02, .02, blueL, 0, y, .03, door); rbox(.6, h - .12, .02, .015, blue, 0, y, .04, door); }
  for (const [w, h, x, y] of [[1.08, .08, 0, 2.08], [.08, 2.12, -.5, 1.06], [.08, 2.12, .5, 1.06]]) rbox(w, h, .08, .02, wf, x, y, .02, door);
  sph(.035, brass, .36, 1.0, .07, door); rbox(.05, .14, .01, .01, brass, .36, 1.0, .03, door);
  const clockT = ctex(256, 256, (g) => { g.fillStyle = '#fffdf6'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = '#2a2a3a'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * 6.283; g.fillText(String(i), 128 + Math.sin(a) * 98, 128 - Math.cos(a) * 98); } g.lineCap = 'round'; g.strokeStyle = '#2a2a3a'; g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 55 * Math.sin(3.8), 128 - 55 * Math.cos(3.8)); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 48); g.stroke(); g.strokeStyle = '#e03a3a'; g.lineWidth = 3; g.beginPath(); g.moveTo(128, 128); g.lineTo(190, 150); g.stroke(); });
  const clk = grp(W / 2 - .03, 2.05, -.7, root); clk.rotation.y = -Math.PI / 2; const ring = tor(.25, .03, std(0xa06a3a, { r: .4 }), 0, 0, 0, clk); cyl(.25, .25, .01, std(0xffffff, { map: clockT, r: .6 }), 0, 0, .005, clk).rotation.x = Math.PI / 2;
  const art = (w, h, fn, x, y, z, ry, p) => { const f = grp(x, y, z, p); f.rotation.y = ry; rbox(w + .07, h + .07, .035, .01, std(0x9a6a3a, { r: .5 }), 0, 0, 0, f); plane(w, h, std(0xffffff, { map: ctex(256, Math.round(256 * h / w), fn), r: .8 }), 0, 0, .02, f); return f; };
  art(.5, .38, (g, w, h) => { const sk = g.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, '#ffb86a'); sk.addColorStop(1, '#ffe8b0'); g.fillStyle = sk; g.fillRect(0, 0, w, h); g.fillStyle = '#4a8ad8'; g.fillRect(0, h * .65, w, h); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(90, h * .65); g.lineTo(130, 70); g.lineTo(130, h * .65); g.fill(); g.fillStyle = '#e85a4a'; g.fillRect(80, h * .65, 70, 12); }, W / 2 - .03, 1.55, -1.75, -Math.PI / 2, root);
  // ---------- левая стена: буфет с посудой, календарь
  const buf = grp(-W / 2 + .3, 0, -.5, root); buf.rotation.y = Math.PI / 2; const wd = std(0xffffff, { map: wood('#ff9a3a', '#c8601a', [2, 1]), r: .5 });
  rbox(1.5, .84, .5, .03, wd, 0, .44, 0, buf); for (let i = 0; i < 3; i++) { rbox(.44, .66, .02, .015, wd, -.49 + i * .49, .44, .255, buf); sph(.022, brass, -.49 + i * .49 + .15, .55, .275, buf); }
  rbox(1.56, .04, .54, .015, wd, 0, .88, 0, buf); rbox(1.5, .035, .26, .01, wd, 0, 1.55, -.12, buf); rbox(1.5, .035, .26, .01, wd, 0, 1.95, -.12, buf);
  for (let i = 0; i < 5; i++) { const pl = lathe([[0, 0], [.08, 0], [.11, .012], [.12, .02], [0, .006]], std([0xffffff, 0xf8a090, 0xffffff, 0x90c8f0, 0xffffff][i], { r: .25 }), -.55 + i * .27, 1.7, -.14, buf); pl.rotation.x = Math.PI / 2 - .25; }
  const mugM = c => { const g = new THREE.Group(); lathe(smoothProfile([[0, 0], [.04, 0], [.045, .005], [.045, .09], [.04, .09], [.04, .01], [0, .01]], 1), std(c, { r: .3 }), 0, 0, 0, g); tor(.028, .008, std(c, { r: .3 }), .05, .05, 0, g).rotation.z = 0; cyl(.04, .04, .005, std(0x5a2e10, { r: .3 }), 0, .08, 0, g); return g; };
  for (let i = 0; i < 6; i++) { const c = mugM([0xff7a5a, 0x5ab0ff, 0xffd030, 0x8ad04a, 0xff7aa0, 0xb08aff][i]); c.position.set(-.6 + i * .24, 1.97, -.1); buf.add(c); }
  const rad = grp(.45, .9, 0, buf); rbox(.36, .2, .14, .05, std(0xff5a1a, { r: .4 }), 0, .1, 0, rad); cyl(.06, .06, .02, std(0xf6e8d0), -.08, .1, .07, rad).rotation.x = Math.PI / 2; rbox(.1, .06, .02, .01, std(0xfff2c0, { emissive: 0xfff0b0, ei: .4 }), .1, .12, .07, rad); cyl(.004, .004, .25, chrome, .14, .32, 0, rad).rotation.z = -.4;
  const vase = grp(-.4, .9, 0, buf); lathe(smoothProfile([[0, 0], [.06, 0], [.08, .08], [.04, .18], [.05, .22], [0, .22]], 2), std(0x00a8ff, { r: .25 }), 0, 0, 0, vase);
  for (let k = 0; k < 5; k++) { cyl(.004, .004, .2, std(0x3a8a3a), Math.cos(k) * .025, .3, Math.sin(k) * .025, vase); sph(.035, std([0xffd030, 0xff6a8a, 0xffffff, 0xff8a30, 0xd06aff][k], { r: .6 }), Math.cos(k) * .05, .41, Math.sin(k) * .05, vase); }
  const calT = ctex(256, 320, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#f05a5a'; g.fillRect(0, 0, w, 70); g.fillStyle = '#fff'; g.font = 'bold 44px Arial'; g.textAlign = 'center'; g.fillText('MARS', w / 2, 50); g.fillStyle = '#2a2a5a'; g.font = '24px Arial'; for (let i = 0; i < 30; i++) g.fillText(String(i + 1), 30 + (i % 7) * 33, 110 + Math.floor(i / 7) * 46); g.strokeStyle = '#ff3a6a'; g.lineWidth = 4; g.beginPath(); g.arc(30 + 3 * 33, 102 + 46, 20, 0, 7); g.stroke(); });
  plane(.32, .4, std(0xffffff, { map: calT, r: .85 }), -W / 2 + .02, 1.55, .95, root, Math.PI / 2);
  contact(1.8, .9, -W / 2 + .3, -.5, root, .8);

  // ---------- стол: скатерть, токарные ножки
  const tb = grp(0, 0, .4, root); S.table = tb;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) lathe(smoothProfile([[0, 0], [.03, 0], [.035, .05], [.025, .2], [.032, .4], [.025, .6], [.04, .68], [.04, .74], [0, .74]], 2), wd, sx * .74, 0, sz * .38, tb, 24);
  rbox(1.72, .05, .97, .02, wd, 0, .76, 0, tb);
  const cloth = std(0xffffff, { map: gingham('#ffffff', '#ff4a6a', [7, 4]), r: .9 });
  rbox(1.86, .012, 1.1, .005, cloth, 0, .79, 0, tb); rbox(1.86, .2, .012, .005, cloth, 0, .69, .55, tb); rbox(.012, .2, 1.1, .005, cloth, .93, .69, 0, tb); rbox(.012, .2, 1.1, .005, cloth, -.93, .69, 0, tb);
  contact(2.3, 1.6, 0, .4, root, .9);
  // стулья с балясинами
  const chair = (x, z, ry, cush) => { const c = grp(x, 0, z, root); c.rotation.y = ry; rbox(.44, .045, .42, .02, wd, 0, .45, 0, c); rbox(.38, .04, .36, .02, std(cush, { r: .85 }), 0, .49, 0, c);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(.018, .016, .45, wd, sx * .19, .225, sz * .18, c, 16);
    for (const sx of [-1, 1]) cyl(.018, .018, .5, wd, sx * .19, .7, -.19, c, 16); rbox(.44, .07, .04, .02, wd, 0, .93, -.19, c); for (let i = -1; i <= 1; i++) cyl(.01, .01, .38, wd, i * .1, .7, -.19, c, 12);
    contact(.6, .6, 0, 0, c, .6); return c; };
  chair(-.3, -.42, 0, 0xff3a3a); chair(-1.2, .45, Math.PI / 2, 0x1a8aff); chair(1.25, .5, -Math.PI / 2, 0xffc400);
  // посуда и завтрак
  const plateG = (c, x, z) => lathe(smoothProfile([[0, 0], [.07, 0], [.075, .006], [.12, .014], [.13, .022], [.12, .02], [.07, .01], [0, .01]], 1), std(c, { r: .2 }), x, .797, z, root);
  S.plateH = plateG(0xffffff, .42, .55); plateG(0x9ad0f0, -.3, .1);
  const toast = grp(.42, .815, .55, root); const tb2 = rbox(.13, .022, .12, .012, std(0xd89040, { r: .8 }), 0, 0, 0, toast); rbox(.105, .01, .095, .006, std(0xe8384a, { r: .4 }), 0, .014, 0, toast); toast.rotation.y = .3; S.toastH = toast;
  const mugH = mugM(0xf27a4a); mugH.scale.setScalar(1.3); mugH.position.set(.66, .797, .35); root.add(mugH); S.mugH = mugH;
  const mugS = mugM(0x8ac8ff); mugS.scale.setScalar(1.2); mugS.position.set(-.12, .797, .02); root.add(mugS);
  const jam = grp(.02, .797, .35, root); lathe(smoothProfile([[0, 0], [.05, 0], [.055, .02], [.055, .09], [.045, .1], [0, .1]], 1), std(0xe84a6a, { r: .15 }), 0, 0, 0, jam); cyl(.05, .05, .03, std(0xffffff, { map: gingham('#ffffff', '#e84a4a', [2, 1]) }), 0, .11, 0, jam);
  const jc = grp(-.55, .797, .45, root); rbox(.1, .24, .08, .015, std(0xffe000, { r: .4 }), 0, .12, 0, jc); rbox(.1, .04, .08, .01, std(0xff8a30), 0, .24, 0, jc); sph(.03, std(0xff8a30), 0, .15, .041, jc).scale.z = .2;
  const glass = lathe([[0, 0], [.035, 0], [.04, .11], [.036, .11], [.031, .004], [0, .004]], std(0xffffff, { r: .05, transparent: true, opacity: .35 }), -.4, .797, .62, root); cyl(.033, .03, .07, std(0xffa02a, { r: .3 }), -.4, .84, .62, root);
  const bsk = grp(-.05, .797, -.05, root); lathe(smoothProfile([[0, 0], [.1, 0], [.15, .08], [.14, .08], [.09, .01], [0, .01]], 1), std(0xffffff, { map: ctex(128, 64, (g, w, h) => { g.fillStyle = '#c8904a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9a6a30'; g.lineWidth = 3; for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(i * 8, 0); g.lineTo(i * 8 + 4, h); g.stroke(); } for (let j = 0; j < 8; j++) { g.beginPath(); g.moveTo(0, j * 8); g.lineTo(w, j * 8); g.stroke(); } }, [4, 1]), r: .9 }), 0, 0, 0, bsk);
  for (const [x, rz] of [[-.04, .3], [.05, -.4]]) { const b = cap(.03, .1, std(0xe0a050, { r: .7 }), x, .09, 0, bsk); b.rotation.z = Math.PI / 2 + rz; }
  for (let i = 0; i < 2; i++) { const kn = rbox(.016, .006, .18, .003, chrome, .22 + i * .44, .8, .55, root); }
  // подвесная лампа
  const pend = grp(0, Hh, .4, root); cyl(.005, .005, .6, std(0x333333), 0, -.3, 0, pend);
  lathe(smoothProfile([[.03, 0], [.05, -.04], [.25, -.24], [.27, -.26]], 2), std(0xffd400, { r: .4 }), 0, -.6, 0, pend).material.side = THREE.DoubleSide;
  sph(.06, std(0xfff6d0, { emissive: 0xfff2c8, ei: 2 }), 0, -.82, 0, pend);
  // коврик
  const rugT = ctex(512, 360, (g, w, h) => { g.fillStyle = '#fff2c0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ff4a2a'; g.lineWidth = 26; g.strokeRect(20, 20, w - 40, h - 40); g.strokeStyle = '#00b8d8'; g.lineWidth = 12; for (let i = 0; i < 4; i++) { const x = 110 + i * 100; g.beginPath(); g.moveTo(x, h / 2 - 40); g.lineTo(x + 40, h / 2); g.lineTo(x, h / 2 + 40); g.lineTo(x - 40, h / 2); g.closePath(); g.stroke(); } });
  plane(2.7, 1.9, std(0xffffff, { map: rugT, r: .95 }), 0, .006, .4, root, 0, -Math.PI / 2);
  // миска кота, рюкзак
  const bowl = grp(-2.6, 0, 1.6, root); lathe(smoothProfile([[0, 0], [.1, 0], [.13, .06], [.11, .06], [.08, .02], [0, .02]], 1), std(0xff7a9a, { r: .3 }), 0, 0, 0, bowl);
  const bag = grp(1.3, .5, .55, root); rbox(.32, .38, .18, .07, std(0x1a6aff, { r: .6 }), 0, .19, 0, bag); rbox(.24, .15, .05, .04, std(0x2e6ab8, { r: .7 }), 0, .11, .1, bag); rbox(.06, .02, .01, .01, std(0xffd040), 0, .19, .126, bag);

  root.traverse(o => { if (o.isMesh && o.material && !o.material.transparent && o.material.isMeshStandardMaterial) { o.castShadow = true; o.receiveShadow = true; } });
  // пар над кружкой героя
  const stc = document.createElement('canvas'); stc.width = 128; stc.height = 256; const stT = new THREE.CanvasTexture(stc); stT.colorSpace = THREE.SRGBColorSpace;
  const steam = new THREE.Mesh(new THREE.PlaneGeometry(.14, .28), new THREE.MeshBasicMaterial({ map: stT, transparent: true, depthWrite: false, toneMapped: false })); steam.position.set(.66, 1.08, .35); root.add(steam);
  S.steam = (t, cam) => { const g = stc.getContext('2d'); g.clearRect(0, 0, 128, 256); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 9; g.lineCap = 'round'; for (let k = -1; k <= 1; k++) { g.beginPath(); for (let j = 0; j < 14; j++) { const y = 240 - j * 16, x = 64 + k * 26 + Math.sin(j * .7 - t * 5 + k * 2) * 10; j ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } stT.needsUpdate = true; steam.lookAt(cam.position.x, steam.position.y, cam.position.z); };
  S.sun = { pos: [WX - .6, 3.4, BZ - 3.6], target: [-.6, 0, 1.2] };
  return S;
}
