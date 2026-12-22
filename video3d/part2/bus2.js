// Школьный автобус v2: настоящие проёмы окон и двери, складные стеклянные створки, зеркала, салон.
// Оси автобуса: нос к +X, дверь со стороны +Z. Пол салона на высоте FLOOR (локально).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, toonRGB, inkAll } from './toon.js';

export const BUS = { L: 9.2, Wd: 2.45, y0: .55, FLOOR: .66, wb: 1.5, wt: 2.36, top: 2.9, doorX: 3.72, doorW: 1.12 };

function canvasTex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

export function makeBus2(O = {}) { const TX = Object.assign({ kids: 'ДЕТИ', bus: 'ШКОЛЬНЫЙ АВТОБУС', stop: 'СТОП', plate: null }, O.text || {});
  const B = { root: new THREE.Group(), body: new THREE.Group() }; const R = B.root; R.userData.vz = 'автобус'; R.add(B.body); const Bd = B.body;
  const { L, Wd, y0, FLOOR, wb, wt, top, doorX, doorW } = BUS; const hw = Wd / 2, t = .06;
  const yel = toon(0xffc21a, { soft: 1 }), yelD = toon(0xf0a810, { soft: 1 }), blk = toon(0x23232d), chrome = toonRGB(0xd8dee6, [[120, 130, 150], [220, 228, 238], [255, 255, 255]]), red = toon(0xe33a3a), amber = toon(0xffa020);
  const cream = toonRGB(0xf1ead8, [[175, 165, 150], [255, 250, 240]]), seatM = toonRGB(0x2f6fb0, [[60, 80, 140], [140, 175, 230], [255, 255, 255]]), seatD = toon(0x24548a), floorM = toon(0x4a4f5e), rubber = toon(0x15151a);
  const refl = canvasTex(256, 256, (g, w, h) => { g.fillStyle = 'rgba(190,225,255,.35)'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.75)'; g.save(); g.translate(w / 2, h / 2); g.rotate(-.6); g.fillRect(-w, -40, w * 2, 26); g.fillRect(-w, 0, w * 2, 10); g.restore(); });
  const glassM = new THREE.MeshBasicMaterial({ map: refl, transparent: true, opacity: .5, depthWrite: false, side: THREE.DoubleSide });
  const box = (w, h, d, m, x, y, z, p = Bd) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
  const rbox = (w, h, d, r, m, x, y, z, p = Bd) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m); o.position.set(x, y, z); p.add(o); return o; };
  const cyl = (r0, r1, h, m, x, y, z, p = Bd, seg = 16) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); o.position.set(x, y, z); p.add(o); return o; };

  // --- кузов: пол-рама, боковые панели (внутри кремовые), крыша-короб, перед и зад
  rbox(L, FLOOR - y0 + .08, Wd, .06, yel, 0, (y0 + FLOOR) / 2 - .04, 0);
  const sideMat = (inner) => [yel, yel, yel, yel, inner ? cream : yel, inner ? yel : cream]; // +z грань = индекс 4
  const panelH = wb - FLOOR + .02, panelY = (FLOOR + wb) / 2;
  // сторона −Z (водительская): целая
  box(L, panelH, t, sideMat(false).map((m, i) => i === 4 ? cream : i === 5 ? yel : m), 0, panelY, -hw + t / 2);
  // сторона +Z: разрыв под дверь
  const dx0 = doorX - doorW / 2, dx1 = doorX + doorW / 2;
  { const a = -L / 2, la = dx0 - a; box(la, panelH, t, sideMat(false).map((m, i) => i === 4 ? yel : i === 5 ? cream : m), a + la / 2, panelY, hw - t / 2);
    const lb = L / 2 - dx1; box(lb, panelH, t, sideMat(false).map((m, i) => i === 4 ? yel : i === 5 ? cream : m), dx1 + lb / 2, panelY, hw - t / 2); }
  // крыша: от верха окон до верха кузова, скруглённая
  rbox(L, top - wt + .02, Wd, .2, yel, 0, (wt + top) / 2, 0);
  const ceil = box(L - .12, .02, Wd - .14, cream, 0, wt - .005, 0); ceil.userData.noInk = true;
  // стойки между окнами
  const winX = []; for (let i = 0; i < 8; i++) winX.push(-L / 2 + .75 + i * 1.0);
  for (const s of [-1, 1]) { const xs = [-L / 2 + .12, ...winX.map(x => x + .5)]; xs.forEach(x => { if (s > 0 && x > dx0 - .15 && x < dx1 + .15) return; if (x > L / 2 - .3) return; box(.16, wt - wb + .02, t, yel, x, (wb + wt) / 2, s * (hw - t / 2)); }); }
  // стекло окон (полупрозрачное) + чёрная резиновая рамка
  B.windows = [];
  for (const s of [-1, 1]) winX.forEach(x => { if (s > 0 && x + .45 > dx0 - .1) return; if (x + .45 > L / 2 - .3) return;
    const g = box(.82, wt - wb - .04, .01, glassM, x + .0, (wb + wt) / 2, s * (hw - .01)); g.userData.noInk = true; g.castShadow = false;
    const fr = new THREE.Mesh(new THREE.TorusGeometry(1, .03, 6, 4), rubber); fr.scale.set(.58, .6, .4); fr.rotation.z = Math.PI / 4; fr.position.set(x, (wb + wt) / 2, s * (hw + .005)); Bd.add(fr);
    // фрамуга: верхняя половина стекла опущена
    const sash = box(.82, .025, .03, chrome, x, (wb + wt) / 2 + .05, s * (hw - .02)); B.windows.push(g); });
  // перед: нижняя часть, лобовое стекло, верх
  box(t, wb - FLOOR, Wd - .1, yel, L / 2 - t / 2, (FLOOR + wb) / 2, 0);
  const ws = box(.01, wt - wb - .02, Wd - .3, glassM, L / 2 - .02, (wb + wt) / 2, 0); ws.userData.noInk = true; ws.castShadow = false;
  box(.1, wt - wb, .12, blk, L / 2 - .03, (wb + wt) / 2, 0); // разделитель лобового
  for (const s of [-1, 1]) box(.1, wt - wb, .1, yel, L / 2 - .05, (wb + wt) / 2, s * (hw - .06));
  // зад: аварийная дверь с окном
  box(t, wt - FLOOR, Wd - .1, sideMat(false).map(() => yel), -L / 2 + t / 2, (FLOOR + wt) / 2, 0);
  const rw = box(.012, .75, .9, glassM, -L / 2 - .005, 1.95, 0); rw.userData.noInk = true;
  rbox(.03, 1.75, 1.05, .02, yelD, -L / 2 - .02, 1.5, 0); // контур аварийной двери
  const rw2 = box(.04, .7, .85, toonRGB(0x2c4a7a, [[90, 110, 160], [255, 255, 255]]), -L / 2 - .03, 1.95, 0);
  box(.06, .06, .3, chrome, -L / 2 - .06, 1.3, .3); // ручка
  // капот, решётка, фары, бампер, номер
  rbox(1.6, 1.15, Wd - .15, .22, yel, L / 2 + .7, y0 + .55, 0);
  rbox(.08, .75, 1.35, .03, chrome, L / 2 + 1.5, y0 + .45, 0);
  for (let k = 0; k < 6; k++) box(.09, .025, 1.25, blk, L / 2 + 1.52, y0 + .16 + k * .11, 0);
  for (const s of [-1, 1]) { const hl = cyl(.15, .15, .1, new THREE.MeshBasicMaterial({ color: 0xfff6c8 }), L / 2 + 1.47, y0 + .68, s * .88); hl.rotation.z = Math.PI / 2; const rim = cyl(.18, .18, .06, chrome, L / 2 + 1.44, y0 + .68, s * .88); rim.rotation.z = Math.PI / 2; }
  rbox(.28, .26, Wd + .12, .06, blk, L / 2 + 1.55, y0 - .05, 0); rbox(.28, .26, Wd + .1, .06, blk, -L / 2 - .1, y0 - .05, 0);
  const plate = canvasTex(256, 96, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 6; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#111'; g.font = 'bold 56px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(TX.plate || 'А 123 ВС', w / 2, h / 2 + 3); });
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(.5, .19), new THREE.MeshBasicMaterial({ map: plate })); pl.rotation.y = Math.PI / 2; pl.position.set(L / 2 + 1.7, y0 - .05, 0); Bd.add(pl);
  // табличка над лобовым стеклом
  const sign = canvasTex(1024, 160, (g, w, h) => { g.fillStyle = '#ffc21a'; g.fillRect(0, 0, w, h); g.fillStyle = '#16161e'; g.font = 'bold 110px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(TX.kids, w / 2, h / 2 + 6); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .2), new THREE.MeshBasicMaterial({ map: sign })); sg.rotation.y = Math.PI / 2; sg.position.set(L / 2 + .015, top - .22, 0); Bd.add(sg);
  // полосы и надписи
  for (const y of [wb - .12, y0 + .45]) for (const s of [-1, 1]) { const st = box(L - .2, .055, .015, blk, 0, y, s * (hw + .01)); if (s > 0) { st.scale.x = 1; } }
  const txt = canvasTex(1024, 128, (g, w, h) => { g.fillStyle = '#16161e'; g.font = 'bold 92px Inter, "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(TX.bus, 512, 68); });
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(4.6, .58), new THREE.MeshBasicMaterial({ map: txt, transparent: true })); p.position.set(-1.3, (wb - .12 + y0 + .45) / 2 + .03, s * (hw + .02)); if (s < 0) p.rotation.y = Math.PI; p.castShadow = false; Bd.add(p); }
  // мигалки на крыше
  B.flashers = []; for (const xx of [L / 2 - .12, -L / 2 + .12]) for (const s of [-1, 1]) for (const [dz, m] of [[.55, red], [.25, amber]]) { const f = cyl(.09, .09, .06, m, xx, top - .25, s * dz); f.rotation.z = Math.PI / 2; B.flashers.push(f); }
  rbox(.7, .06, .6, .02, yelD, -1.5, top + .01, 0); // люк
  // колёса, арки, брызговики
  B.wheels = []; for (const x of [L / 2 + .1, -L / 2 + 1.7]) for (const s of [-1, 1]) {
    const w = new THREE.Group(); w.position.set(x, .5, s * (hw - .2)); R.add(w);
    const tyre = new THREE.Mesh(new THREE.TorusGeometry(.38, .14, 12, 28), blk); w.add(tyre); const disc = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .3, 24), blk); disc.rotation.x = Math.PI / 2; w.add(disc);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .32, 24), chrome); hub.rotation.x = Math.PI / 2; w.add(hub);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; const lug = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .34, 8), blk); lug.rotation.x = Math.PI / 2; lug.position.set(Math.cos(a) * .14, Math.sin(a) * .14, 0); w.add(lug); }
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .36, 12), red); cap.rotation.x = Math.PI / 2; w.add(cap); B.wheels.push(w);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(.6, .06, 8, 24, Math.PI), blk); arch.position.set(x, .5, s * (hw + .01)); Bd.add(arch);
    const flap = box(.04, .32, .5, rubber, x - .7, .28, s * (hw - .2)); }
  // --- передняя дверь: проём, ступени, поручень, две складные стеклянные створки
  const stepCol = toon(0x3d4150);
  // ступенька наружу: пол салона .66 → ступенька .40 → тротуар (.12 локально)
  box(doorW - .04, .16, .32, stepCol, doorX, .32, hw + .06); box(doorW - .04, .025, .035, amber, doorX, .41, hw + .21);
  box(doorW - .04, .025, .035, amber, doorX, FLOOR + .005, hw - .04);
  box(.06, wt - y0 + .1, .1, yel, dx0 - .03, (y0 + wt) / 2, hw - .05); box(.06, wt - y0 + .1, .1, yel, dx1 + .03, (y0 + wt) / 2, hw - .05);
  box(doorW + .12, .1, .1, yel, doorX, wt - .02, hw - .05);
  const rail = new THREE.Group(); rail.position.set(dx0 + .12, 0, hw - .35); Bd.add(rail);
  { const r1 = cyl(.022, .022, 1.2, chrome, 0, y0 + .9, 0, rail, 10); r1.rotation.x = -.5; const r2 = cyl(.022, .022, .9, chrome, 0, FLOOR + 1.0, -.35, rail, 10); }
  B.doors = [];
  for (const s of [-1, 1]) { const hinge = new THREE.Group(); hinge.position.set(doorX + s * (doorW / 2 - .02), (y0 + wt) / 2 - .02, hw - .03); Bd.add(hinge);
    const lw = doorW / 2 - .02, lh = wt - y0 - .1;
    const leaf = new THREE.Group(); leaf.position.x = -s * lw / 2; hinge.add(leaf);
    box(lw, .07, .05, blk, 0, lh / 2 - .035, 0, leaf); box(lw, .07, .05, blk, 0, -lh / 2 + .035, 0, leaf); box(lw, .06, .05, blk, 0, -.15, 0, leaf);
    box(.06, lh, .05, blk, s * (lw / 2 - .03), 0, 0, leaf); box(.07, lh, .07, rubber, -s * (lw / 2 - .01), 0, .01, leaf); // резиновая кромка на стыке
    const g1 = box(lw - .1, lh / 2 + .1, .012, glassM, 0, lh / 4 - .07, 0, leaf); const g2 = box(lw - .1, lh / 2 - .3, .012, glassM, 0, -lh / 4 - .1, 0, leaf); g1.userData.noInk = g2.userData.noInk = true;
    box(lw - .1, .03, .03, chrome, 0, -.15, .03, leaf); // ручка-перекладина
    hinge.userData.s = s; B.doors.push(hinge); }
  // знак СТОП на рычаге (сторона −Z, как у настоящих автобусов)
  const arm = new THREE.Group(); arm.position.set(L / 2 - 2.0, y0 + 1.25, -hw - .04); R.add(arm); B.stopArm = arm;
  const oct = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .04, 8), red); oct.rotation.x = Math.PI / 2; oct.rotation.y = Math.PI / 8; oct.position.set(-.38, 0, 0); arm.add(oct);
  const stopTxt = canvasTex(256, 128, (g) => { g.fillStyle = '#fff'; g.font = 'bold 76px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(TX.stop, 128, 68); });
  const stp = new THREE.Mesh(new THREE.PlaneGeometry(.5, .25), new THREE.MeshBasicMaterial({ map: stopTxt, transparent: true })); stp.position.set(-.38, 0, -.03); stp.rotation.y = Math.PI; arm.add(stp);
  // --- зеркала: большие боковые на кронштейнах + обзорные шары на крыльях капота
  const mirM = toonRGB(0xbfe4ff, [[150, 180, 210], [255, 255, 255]]);
  B.mirrors = [];
  for (const s of [-1, 1]) { const m = new THREE.Group(); m.position.set(L / 2 - .05, 2.0, s * (hw + .02)); Bd.add(m);
    const a1 = cyl(.02, .02, .45, chrome, .05, 0, s * .2, m, 8); a1.rotation.x = Math.PI / 2; const a2 = cyl(.02, .02, .5, chrome, .05, -.25, s * .44, m, 8);
    rbox(.12, .55, .28, .04, blk, .08, -.25, s * .5, m); const glass = box(.012, .48, .22, mirM, .15, -.25, s * .5, m); glass.userData.noInk = true;
    const a3 = cyl(.015, .015, .55, chrome, .25, -.7, s * .12, m, 8); a3.rotation.z = .9;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(.12, 20, 14, 0, Math.PI), mirM); ball.position.set(1.95, -.85, s * .85); ball.rotation.y = -Math.PI / 2; m.add(ball);
    const bh = new THREE.Mesh(new THREE.SphereGeometry(.125, 20, 14, 0, Math.PI), blk); bh.position.set(1.94, -.85, s * .85); bh.rotation.y = Math.PI / 2; m.add(bh);
    const st = cyl(.015, .015, .5, chrome, 1.85, -1.05, s * .82, m, 8); st.rotation.z = .4; B.mirrors.push(m); }
  // дворники
  for (const s of [-1, 1]) { const wpr = box(.02, .7, .03, blk, L / 2 + .02, wb + .3, s * .45); wpr.rotation.x = s * .5; }
  // --- салон: пол с ребристой дорожкой, сиденья, водитель, плафоны, поручни
  const floorTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#4a4f5e'; g.fillRect(0, 0, w, h); g.fillStyle = '#3c404d'; for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 6); });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(20, 3);
  const fl = box(L - .14, .02, Wd - .14, new THREE.MeshToonMaterial({ map: floorTex }), 0, FLOOR + .005, 0); fl.userData.noInk = true;
  B.seats = []; // места: {x, z, side}
  const rows = 8, pitch = .84, x0 = -L / 2 + .75;
  for (let i = 0; i < rows; i++) { const x = x0 + i * pitch; for (const s of [-1, 1]) { if (s > 0 && x > dx0 - .7) continue; if (x > L / 2 - 1.6) continue;
    const zc = s * (hw - .5);
    rbox(.42, .12, .86, .05, seatM, x + .02, FLOOR + .38, zc); // подушка
    rbox(.1, .62, .86, .05, seatM, x - .2, FLOOR + .68, zc).rotation.z = -.12; // спинка
    rbox(.12, .06, .88, .03, seatD, x - .23, FLOOR + 1.0, zc); // верх спинки
    box(.05, .35, .05, chrome, x, FLOOR + .17, s * .4); // ножка у прохода
    B.seats.push({ x, z: s * .7, zc, s, row: i }); } }
  // водитель: кресло, руль, приборная панель
  rbox(.5, .14, .5, .05, toon(0x30333d), L / 2 - .95, FLOOR + .45, -.6); rbox(.12, .7, .5, .05, toon(0x30333d), L / 2 - 1.18, FLOOR + .8, -.6);
  rbox(.55, .55, Wd - .2, .08, toon(0x2a2d36), L / 2 - .3, FLOOR + .55, 0);
  B.wheelG = new THREE.Group(); B.wheelG.position.set(L / 2 - .58, FLOOR + .98, -.6); B.wheelG.rotation.z = -1.0; Bd.add(B.wheelG);
  { const sw = new THREE.Mesh(new THREE.TorusGeometry(.2, .025, 10, 32), blk); sw.rotation.y = Math.PI / 2; B.wheelG.add(sw); const col = cyl(.03, .03, .4, blk, 0, -.2, 0, B.wheelG, 8); }
  for (let i = 0; i < 5; i++) { const lamp = rbox(.4, .04, .16, .02, new THREE.MeshBasicMaterial({ color: 0xfff6dc }), -L / 2 + 1.2 + i * 1.6, wt - .03, 0); lamp.userData.noInk = true; }
  for (const s of [-1, 1]) { const gr = cyl(.018, .018, L - 1.5, chrome, -.3, wt - .15, s * (hw - .45), Bd, 8); gr.rotation.z = Math.PI / 2; }
  const stan = cyl(.025, .025, wt - FLOOR, chrome, dx0 - .25, (FLOOR + wt) / 2, .45, Bd, 10);
  R.traverse(o => { if (o.isMesh) { o.castShadow = o.castShadow !== false && !o.material.transparent; o.receiveShadow = true; } });
  inkAll(R, .018, o => !(o.material && (o.material.isMeshBasicMaterial || o.material.transparent)) && !o.userData.noInk);
  B.L = L; B.Wd = Wd; B.doorX = doorX;
  return B;
}
