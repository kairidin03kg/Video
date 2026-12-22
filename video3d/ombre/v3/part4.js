// Часть 4 (320.3–600.7 с): парк и Бискотт, тень бежит за луной-ночником, туннель, огни 20 детей,
// тень возвращает Ноэ, у героя больше нет тени, лазейка в правиле, понедельник в автобусе, сад дедушки.
import * as THREE from 'three';
import { buildPark, buildGarden, TZ, ball } from './sets_c.js';
import { buildStreet, buildBusInside, buildNoeRoom, glow } from './sets_b.js';
import { buildBedroom } from './sets_a.js';
import { flashlight } from './props.js';
import { std, sph } from './mat.js';
import { dolly, follow, orbit, still, bubble, bigNum } from './film.js';
import { PI, stand, face, walker, hop, speak, dayCard, sfxWord, K, open, blink, idle, walk, talk, merge, path, io, sm, seg, lerp, cl, outBack, outQ } from './common.js';
import { CHARS, shadowOf, DOG, drawDog, drawCat } from './rig2d.js';

let AMP = () => 0; const say = (t, a, b) => speak(AMP, t, a, b);
const SHC = { shadow: true, fill: '#5a4aa0', ink: '#251a5c' };
const cast = { dog: [DOG, .62, { draw: drawDog }], dogSh: [{ ...DOG, ...SHC }, .62, { draw: drawDog, opacity: .85 }], catSh: [{ ...DOG, ...SHC }, .5, { draw: drawCat, opacity: .85 }], papi: [CHARS.papi, 1.7] };

// ---------- время до заката (иконка в углу)
const minutesLeft = t => t < 330.4 ? 20 : t < 397.1 ? lerp(20, 10, seg(t, 330.4, 397.1)) : lerp(10, 0, seg(t, 397.1, 476));
function sunTimer(g, W, H, t) { if (t < 330.4 || t > 478) return; const a = seg(t, 330.4, 331) * (1 - seg(t, 476.5, 478)); const m = Math.ceil(minutesLeft(t)); const x = W - 210, y = 120;
  g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(33,26,90,.75)'; g.beginPath(); g.roundRect(x - 140, y - 70, 300, 140, 30); g.fill();
  g.save(); g.beginPath(); g.rect(x - 130, y - 70, 120, 92); g.clip(); const sy = y - 30 + (1 - m / 20) * 60; g.fillStyle = '#ffb020'; g.beginPath(); g.arc(x - 70, sy, 30, 0, 7); g.fill(); g.restore();
  g.fillStyle = '#4a3a8a'; for (let i = 0; i < 4; i++) g.fillRect(x - 130 + i * 30, y + 4 - (i % 2) * 18, 26, 60);
  g.fillStyle = m <= 5 ? '#ff6a5a' : '#ffffff'; g.font = 'bold 58px "Arial Black"'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(m + ' MIN', x - 2, y + 4); g.restore(); }

const sets = {
  park: () => { const S = buildPark(); S.mode('day'); return S; },
  streetE: () => { const S = buildStreet(); S.light = S.lightEve; return S; },
  noeM: () => { const S = buildNoeRoom(); S.light = { ...S.lightWarm, lamp: { pos: [-.65, .85, -1.6], col: 0xffe890, i: 5, d: 5 } }; S.halves.forEach(h => h.visible = false);
    const moon = sph(.11, std(0xfff2a8, { emissive: 0xffe680, ei: 2 }), -.65, .86, -1.75, S.root, 24); S.moon = moon; glow(S.root, -.65, .86, -1.75, .9, 0xffe890);
    const c = document.createElement('canvas'); c.width = 640; c.height = 400; const tx = new THREE.CanvasTexture(c); const g = c.getContext('2d');
    const gr = g.createRadialGradient(470, 120, 10, 470, 120, 140); gr.addColorStop(0, 'rgba(255,240,170,.85)'); gr.addColorStop(.35, 'rgba(255,230,140,.45)'); gr.addColorStop(1, 'rgba(255,230,140,0)'); g.fillStyle = gr; g.fillRect(0, 0, 640, 400); g.fillStyle = 'rgba(255,248,200,.95)'; g.beginPath(); g.arc(470, 120, 42, 0, 7); g.fill();
    g.fillStyle = 'rgba(30,20,70,.7)'; g.beginPath(); g.ellipse(200, 320, 150, 40, 0, 0, 7); g.fill(); g.beginPath(); g.arc(70, 290, 42, 0, 7); g.fill(); // спящий Ноэ
    g.beginPath(); g.ellipse(420, 270, 46, 70, 0, 0, 7); g.fill(); g.beginPath(); g.arc(420, 175, 44, 0, 7); g.fill(); g.beginPath(); g.ellipse(470, 205, 14, 10, 0, 0, 7); g.fill(); g.fillRect(392, 330, 22, 60); g.fillRect(428, 330, 22, 60); g.beginPath(); g.moveTo(380, 160); g.lineTo(460, 150); g.lineTo(450, 130); g.fill(); // сидящая тень в кепке
    g.beginPath(); g.moveTo(380, 250); g.quadraticCurveTo(320, 280, 250, 300); g.lineWidth = 22; g.strokeStyle = 'rgba(30,20,70,.7)'; g.lineCap = 'round'; g.stroke();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.38), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false })); m.position.set(-.6, 1.55, -2.09); S.root.add(m); return S; },
  bedroomM: () => { const S = buildBedroom(); return S; },
  busIn2: buildBusInside,
  street: () => { const S = buildStreet(); return S; },
  garden: () => { const S = buildGarden(); const fl = flashlight(S.root); fl.scale.setScalar(1); S.flash = fl; return S; },
};
const S = []; const shot = (t0, set, cam, act, o = {}) => S.push({ t0, set, cam, act, ...o });

// ================= ПАРК: координаты
const HOME = { hero: [1.0, 9.0], noe: [.0, 9.3], dog: [-.9, 9.0] };
const dogP = (t, run, o = {}) => ({ t, run, leash: true, ...o });
const parkHero = t => {
  if (t < 333) { const w = walker(t, [[1.0, 16], [.6, 9.0]], 320.3, 328.5, 1, 1.6); w.P.face = face(t, 1, { smile: .5, lookX: -.6 }); w.P.armL = [.9, -.6]; return { ...w, yawStop: -PI / 2 + .5 }; }
  if (t < 349) { const sp = Math.max(say(t, 339.8, 344.9), say(t, 345.4, 348.5)); let P = merge(stand(t, 1), talk(t, sp, 1)); P.face = face(t, 1, { open: sp, smile: .5, lookX: t < 339.6 ? -1 : t < 345 ? -1 : 1 }); if (t > 345.3) P.armR = open([1.6, .2]); if (t < 339.6) { P.armL = [1.1, -.9]; } return { x: .6, z: 9.0, yaw: t > 345.3 ? PI / 2 - .2 : -PI / 2 + .3, P }; }
  if (t < 356.8) { const P = stand(t, 1, { armL: [1.0 + (t > 355.3 ? Math.sin(t * 12) * .2 : 0), -.5], lean: t > 355.3 ? -.15 : 0, face: face(t, 1, { wide: t > 355.3 ? .8 : 0, smile: t > 352 ? -.1 : .4, lookX: -1 }) }); return { x: .6, z: 9.0, yaw: -PI / 2 - .4, P }; }
  if (t < 370.9) { const P = stand(t, 1, { armL: open([lerp(1.0, 2.0, seg(t, 356.8, 357.2)), .2]), face: face(t, 1, { wide: 1, open: .5, brow: 1, lookX: -.4 }) }); const sp = say(t, 366.5, 367.5); if (t > 366.3) { P.armR = open([2.4, .3]); P.face.open = .5 + sp * .5; } return { x: .6, z: 9.0, yaw: PI, P }; }
  if (t < 372.6) { const w = walker(t, [[.6, 9.0], [.6, -2.4]], 370.9, 372.6, 1, 3.6, { run: 1 }); w.P.face = face(t, 1, { browIn: 1, open: .4, squint: .3 }); return w; }
  return null; };

// туннель: герой у входа
const tunnelHero = t => { let P = stand(t, 1, { face: face(t, 1, { browIn: .8, smile: -.4, wide: .3, lookY: .2 }) });
  if (t > 380.9 && t < 389.5) { P.armR = [1.6, -.2]; P.holdR = { k: 'lamp', rot: -.1, on: t > 383.6 }; P.face = face(t, 1, { browIn: .6, smile: t > 384.2 ? -.6 : 0, lookX: .3 }); if (t > 383.6 && t < 384.0) P.armR = [1.5, -.15]; }
  if (t > 392.7 && t < 395.2) { P.face = face(t, 1, { lookY: -1, browIn: 1, smile: -.5 }); P.lean = .1; }
  if (t > 398.4 && t < 401.4) { P.face = face(t, 1, { wide: .8, lookX: 1 }); }
  const sp = say(t, 406.8, 410.6); if (t > 406.6 && t < 411) { P = merge(P, talk(t, sp, 1)); P.face = face(t, 1, { open: sp, browIn: .9, smile: -.3, lookX: 1 }); P.armL = open([1.3, -.5]); }
  if (t > 452) { P.face = face(t, 1, { browIn: .5, smile: -.2, lookX: .5 }); }
  if (t > 459.2 && t < 461.4) P.face = face(t, 1, { lookY: -1 }); if (t > 460.6 && t < 462) P.face = face(t, 1, { lookX: -1, lookY: .1 });
  const sp2 = say(t, 462.1, 463.42); if (t > 462 && t < 463.8) { P = merge(P, talk(t, sp2, 1)); P.armR = open([1.9, .3]); P.face = face(t, 1, { open: sp2, browIn: 1, smile: -.2, lookX: -1 }); }
  if (t > 474.4 && t < 486) { P.armL = [.9, -1.6]; P.armR = [.9, -1.6]; P.face = face(t, 1, { browIn: 1, smile: -.5, lookX: -1, lookY: .1 }); }
  return { x: .7, z: -2.6, yaw: t > 398.4 && t < 411 ? PI / 2 + .5 : PI + .3, P, cast: t < 457 }; };
const inesT = t => { if (t < 398.4) return null; const w = walker(t, [[3.5, 6], [-.7, -2.3]], 398.4, 400.8, 8, 2.4, { run: .3 }); const sp = Math.max(say(t, 404.3, 406.3)); w.P = merge(w.P, talk(t, sp, 8)); w.P.face = face(t, 8, { open: sp, browIn: .3, brow: .6, lookX: -1 });
  const up = seg(t, 412.6, 413.6); w.P.armR = [lerp(1.3, 2.9, up), lerp(-.5, .1, up)]; w.P.holdR = { k: 'phone', r: up * .4 }; if (t > 452) w.P.face = face(t, 8, { smile: .3, wide: .4, lookX: -1 }); if (t > 509) { w.P.face = face(t, 8, { happy: 1, smile: 1, open: .4 }); w.P.armL = [1.8 + Math.sin(t * 16) * .3, -.6]; } return { ...w, yawStop: -PI / 2 - .4 }; };
const SPOTS = Array.from({ length: 20 }, (_, i) => [i % 2 ? 1.0 : -1.0, 12.2 - i * .58]);
const kidT = (t, i) => { const t0 = 428.4 + i * .17; if (t < t0) return null; const [sx, sz] = SPOTS[i]; const w = walker(t, [[.45, 13.0], [sx, sz]], t0, t0 + 1.4 + i * .05, 40 + i, 2.6, { run: .6 }); const on = t > 430.1 + i * .24; w.P.armR = on ? [2.8, .1] : [.3, -.2]; w.P.holdR = { k: 'phone' }; w.P.face = face(t, 40 + i, { smile: .6, lookX: sx > 0 ? -1 : 1 }); if (t > 509.6) { w.P.face = face(t, 40 + i, { happy: 1, smile: 1, open: .5 }); w.P.armL = open([2.0 + Math.sin(t * 15 + i) * .4, .2]); } return { ...w, yawStop: sx > 0 ? -PI / 2 - .3 : PI / 2 + .3 }; };
const dadT = t => { if (t < 422.6) return null; const w = walker(t, [[.45, 13.2], [.3, 12.2]], 422.8, 423.8, 3, 1.6); const sp = say(t, 425.38, 427.82); w.P = merge(w.P, talk(t, sp, 3)); w.P.armR = t > 425 ? open([2.4, .2]) : w.P.armR; w.P.face = face(t, 3, { open: sp, smile: .6, brow: .7, lookX: 1 }); if (t > 509.6) { w.P.face = face(t, 3, { happy: 1, smile: 1, open: .4 }); w.P.armL = open([2.0 + Math.sin(t * 15) * .4, .2]); w.P.armR = open([2.0 - Math.sin(t * 15) * .4, .2]); } return { ...w, yawStop: PI }; };
// огни-ступеньки для прыжков тени: фонарь → фара → телефоны детей → Инес → перед героем
const HOPS = (() => { const a = [[6.0, 3.3, 15.3], [-1.3, 1.1, 14.4]]; for (let i = 0; i < 20; i += 3) a.push([SPOTS[i][0], 1.75, SPOTS[i][1]]); a.push([-.7, 1.9, -2.3]); a.push([.2, 0, -1.6]); return a; })();
const shHop = t => { const T0 = 440.4, T1 = 448.3; const n = HOPS.length - 1, u = seg(t, T0, T1) * n; const i = Math.min(n - 1, Math.floor(u)); const h = hop(u - i, HOPS[i], HOPS[i + 1], 0, 1, .9);
  const air = h.u > .05 && h.u < .95; const P = stand(t, 2, air ? { armL: [1.2, -1.3], armR: [2.8, .1], holdL: { k: 'lamp', rot: 1.2 }, legL: .5, legR: -.4, face: face(t, 2, { happy: 1, smile: 1 }) } : { armL: [1.0, -1.4], holdL: { k: 'lamp', rot: 1.2 }, face: face(t, 2, { smile: .9 }) });
  return { x: h.x, y: h.y, z: h.z, yaw: Math.atan2(HOPS[i + 1][0] - HOPS[i][0], HOPS[i + 1][2] - HOPS[i][2]), P, blob: false }; };
const shFront = t => { let P = stand(t, 2, { armL: [1.0, -1.4], holdL: { k: 'lamp', rot: 1.2 }, face: face(t, 2, { smile: .2, browIn: .5, lookX: 1 }) }); let x = .2, z = -1.6, yaw = 2.68;
  if (t > 455.6 && t < 459) { P.armR = open([.6, .7]); P.face = face(t, 2, { browIn: .8, lookY: -1 }); }
  if (t > 463.8 && t < 465.6) { P.face = face(t, 2, { wide: .4, browIn: .8, smile: -.3, lookX: -1 }); P.headTilt = Math.sin(t * 3) * .05; }
  if (t > 465.7) { P.armL = [1.9, -.3]; P.holdL = null; P.face = face(t, 2, { smile: .6, squint: .2, lookX: -1 }); }
  if (t > 470.6) { const w = walker(t, [[.2, -1.6], [0, -6.5]], 470.7, 472.6, 2, 3.0, { run: 1 }); w.P.armL = [2.3, -.1]; w.P.face = face(t, 2, { browIn: .8, smile: .3 }); return { ...w, alpha: 1 - seg(t, 472, 472.6) }; }
  return { x, z, yaw, P }; };
const moonPos = (t, ctx) => { if (t < 465.7) { const sh = ctx.A('shadow'); const hd = sh.head(.2); return [hd[0] + .1, hd[1] - .05, hd[2] + .05]; } if (t < 472.6) { const sh = ctx.A('shadow'); const hd = sh.head(1.7); return [hd[0], hd[1] + .15, hd[2]]; } if (t < 482.6) return null; return [lerp(0, .2, seg(t, 482.6, 487)), lerp(.9, .8, seg(t, 482.6, 487)), lerp(TZ - 7.5, -2.2, sm(seg(t, 482.6, 487)))]; };
const noeOut = t => { if (t < 485.0) return null; const w = walker(t, [[0, TZ - 1.0], [.1, -2.2]], 485.0, 487.2, 13, 1.6); w.P.armL = [.9, -1.6]; w.P.armR = [.9, -1.6]; w.P.face = face(t, 13, { smile: .5, wide: .3 }); if (t > 497.6) { w.P.armL = [1.4, -1.0]; w.P.armR = [1.4, -1.0]; w.P.face = face(t, 13, { happy: 1, smile: 1 }); } return { ...w, yawStop: 0 }; };
const dogOut = t => { if (t < 488.0) return null; const w = walker(t, [[-.2, TZ - 1.0], [-.9, -2.0]], 488.0, 490.4, 0, 2); return { x: w.x, z: w.z, yaw: w.yaw, P: dogP(t, w.moving ? .4 : 0, { leash: true }) }; };
const hug = t => { const h = tunnelHero(t); if (t > 497.5 && t < 509) { const P = stand(t, 1, { armL: [1.3, -1.0], armR: [1.3, -1.0], face: face(t, 1, { happy: 1, smile: 1, squint: .5 }) }); if (t > 506.6) { P.armR = [1.2, -1.2 + Math.abs(Math.sin((t - 506.6) * 8)) * .2]; } return { x: .3, z: -2.0, yaw: PI, P }; } return h; };

// парк до туннеля — Бискотт
const dogPark = t => { if (t < 352.0) { const w = walker(t, [[-.3, 16.2], [-.9, 9.0]], 320.3, 328.5, 0, 1.6); return { x: w.x, z: w.z, yaw: w.yaw, P: dogP(t, w.moving ? .3 : 0) }; }
  if (t < 356.8) { return { x: -.9, z: 9.0, yaw: -PI / 2, P: dogP(t, 0, { bark: t > 354.3 && t < 355.0 ? Math.abs(Math.sin(t * 20)) : 0, headTilt: -.1 }) }; }
  const w = walker(t, [[-.9, 9.0], [-3.5, 4.5], [-.4, -1], [0, TZ - 1.5]], 356.8, 363.8, 0, 3, { run: 1 }); return { x: w.x, z: w.z, yaw: w.yaw, P: dogP(t, 1), alpha: 1 - seg(t, 363.2, 363.8) }; };
const noePark = t => { if (t < 333) { const w = walker(t, [[0, 16.3], [0, 9.3]], 320.3, 328.5, 13, 1.9); w.P.face = face(t, 13, { smile: .6 }); return { ...w, yawStop: -PI / 2 }; }
  if (t < 364.3) { const sp = say(t, 337.0, 339.3); let P = merge(stand(t, 13), talk(t, sp, 13)); P.face = face(t, 13, { open: sp, smile: .4, lookX: 1, lookY: .4 }); if (t > 333.1 && t < 339.4) { P.armR = [1.4, -.4]; P.holdR = { k: 'plate', noflip: true }; } if (t > 352) P.face = face(t, 13, { wide: .6, lookX: -1 }); return { x: 0, z: 9.3, yaw: PI / 2, P }; }
  const w = walker(t, [[0, 9.3], [-2.5, 5], [-.2, -1], [0, TZ - 1.5]], 364.3, 369.6, 13, 2.8, { run: 1 }); w.P.face = face(t, 13, { open: .4, brow: .6 }); return { ...w, alpha: 1 - seg(t, 369.0, 369.6) }; };
const parkShadow = t => { if (t < 348.6) { const h = parkHero(t); return { x: h.x + .02, z: h.z + .02, yaw: h.yaw, flat: 1, P: stand(t, 2), blob: false, cast: false }; } if (t < 349.2) { return { x: .9, z: 9.2, yaw: 1, P: stand(t, 2, { armR: open([2.6, .2]), face: face(t, 2, { smile: .9 }) }) }; } return null; };

const parkLight = (t, L) => { const k = seg(t, 476, 482); if (t > 476) { L.bg = 0x8a5aa0; L.sunI = lerp(4.4, 1.0, k); L.sunC = 0xff7a5a; L.sunPos = [-30, lerp(5, 1, k), 10]; L.hemi = [0xb08ad0, 0x3a3a5a, lerp(.75, .5, k)]; L.tint = 0xe8d8f0; L.exposure = 1; } };
const parkTick = (t, ctx) => { const S0 = ctx.S; S0.mode(t > 479 ? 'dusk' : 'day'); if (t > 481) S0.skyM.material.color.set(0x8a6ad0);
  // фары автобуса и автобус
  const busIn = t > 415.3; S0.bus.g.visible = busIn; S0.bus.g.position.x = 3 + (1 - outQ(seg(t, 415.4, 419.4))) * -22 * -1; S0.bus.setDoor(seg(t, 422.6, 423.2)); const hl = t > 420.1 ? (t > 421.7 ? 3.2 : 1.6) : 0; S0.busHL.forEach(g => { g.scale.setScalar(hl); g.position.x = S0.bus.g.position.x - 4.25; });
  // телефоны детей + Инес
  let k = 0; for (let i = 0; i < 20; i++) { const g = S0.phones[k++]; const on = t > 430.1 + i * .24 && t < 527; g.visible = on; if (on) { const a = ctx.A('kid' + (i + 2)); if (a && a.visible) { const hd = a.head(2.1); g.position.set(hd[0], hd[1] + .12, hd[2]); g.scale.setScalar(.8 + Math.sin(t * 9 + i) * .05); } else g.visible = false; } }
  { const g = S0.phones[k++]; const on = t > 398.4 && t < 527; g.visible = on; if (on) { const a = ctx.A('ines'); if (a && a.visible) { const hd = a.head(t > 413.6 ? 2.3 : 1.2); g.position.set(hd[0] + .1, hd[1], hd[2]); g.scale.setScalar(1.1); } else g.visible = false; } }
  // ночник-луна
  const mp = ctx.moonOn ? moonPos(t, ctx) : null; S0.moonGlow.visible = !!mp; if (mp) { S0.moonGlow.position.set(...mp); S0.moonGlow.scale.setScalar(t > 465.7 ? 1.6 : .6); }
  S0.endGlow.scale.setScalar(t > 482.6 && t < 487 ? lerp(.2, 2.5, seg(t, 482.6, 484)) : 0);
  S0.dark.material.opacity = t > 465.7 && t < 472.6 ? .75 : .96;
  // силуэты на стене туннеля
  S0.wallM.visible = t > 491.4 && t < 497.6; if (S0.wallM.visible) { const g = S0.wallC.getContext('2d'); g.clearRect(0, 0, 512, 256); g.fillStyle = 'rgba(30,20,70,.7)'; const wob = Math.sin(t * 6) * 3;
    g.beginPath(); g.arc(170, 120 + wob, 34, 0, 7); g.fill(); g.beginPath(); g.ellipse(170, 190, 30, 42, 0, 0, 7); g.fill(); g.fillRect(150, 220, 14, 36); g.fillRect(176, 220, 14, 36);
    g.beginPath(); g.arc(300, 80 - wob, 42, 0, 7); g.fill(); g.beginPath(); g.moveTo(262, 66); g.lineTo(350, 58); g.lineTo(338, 40); g.fill(); g.beginPath(); g.ellipse(300, 170, 38, 60, 0, 0, 7); g.fill(); g.fillRect(278, 220, 16, 36); g.fillRect(306, 220, 16, 36);
    g.lineWidth = 16; g.lineCap = 'round'; g.strokeStyle = 'rgba(30,20,70,.7)'; g.beginPath(); g.moveTo(196, 180); g.quadraticCurveTo(235, 200, 266, 170); g.stroke(); S0.wallT.needsUpdate = true; }
  S0.duck.position.x = -6.4 + Math.sin(t * .5) * .8 - (t > 352 && t < 358 ? seg(t, 355, 358) * 2 : 0); };
const P_ = (t0, cam, act, o = {}) => shot(t0, 'park', cam, act, { tick: (t, ctx) => { ctx.moonOn = o.moon; parkTick(t, ctx); }, lightFn: parkLight, hud: (g, t, W, H) => { sunTimer(g, W, H, t); o.hud2 && o.hud2(g, t, W, H); }, ...o });
const park1 = t => ({ hero: parkHero(t), noe: noePark(t), dog: dogPark(t), shadow: parkShadow(t) });
P_(320.3, dolly([-8, 5.5, 22], [0, .8, 11], [-5, 3.5, 18.5], [0, .8, 10], 40), park1, { fadeIn: .5, hud2: (g, t, W, H) => dayCard(g, W, H, t, 320.5, 'VENDREDI') });
// папа в автобусе — последний рейс (вставка салона)
shot(322.6, 'busIn2', dolly([1.8, 1.4, .5], [3.3, 1.15, -.6], [2.0, 1.38, .4], [3.3, 1.15, -.6], 38), t => ({ dad: { x: 3.3, z: -.6, sitY: .5, yaw: -PI / 2 + .5, P: stand(t, 3, { armL: [1.2, -1.2], armR: [1.2, -1.3], face: face(t, 3, { smile: .5, lookX: .8 }) }) } }), { tick: (t, ctx) => ctx.S.tick(t) });
P_(324.9, dolly([3.6, 1.5, 12.5], [.2, .7, 9.2], [3.2, 1.45, 11.8], [.2, .7, 9.2], 36), park1);
P_(328.7, dolly([-2.4, 1.0, 13.0], [.3, .9, 9.0], [-2.1, 1.0, 12.6], [.3, .9, 9.0], 36), park1, { hud2: (g, t, W, H) => { const a = outBack(seg(t, 330.6, 331.1)) * (1 - seg(t, 332.4, 332.8)); if (a > 0) bigNum(g, W, H, '20 MIN', 'AVANT LE COUCHER DU SOLEIL', a); } });
P_(333.0, dolly([.9, 1.05, 10.6], [-.1, .75, 9.3], [.8, 1.0, 10.4], [-.1, .75, 9.3], 32), park1, { hud2: (g, t, W, H) => { const a = outBack(seg(t, 334.7, 335.2)) * (1 - seg(t, 339.0, 339.4)); if (a <= 0) return; g.save(); g.translate(W * .3, H * .32); g.scale(a, a); g.rotate(-.08); g.fillStyle = '#fffdf4'; g.strokeStyle = '#211a5a'; g.lineWidth = 6; g.fillRect(-170, -130, 340, 260); g.strokeRect(-170, -130, 340, 260);
  g.fillStyle = '#ffd84a'; g.strokeStyle = '#e09a10'; g.lineWidth = 8; g.beginPath(); g.arc(-25, 0, 70, PI * .5, PI * 1.5); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(35, 15, 70, -PI * .5, PI * .5); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#3a3a8a'; g.lineWidth = 5; g.beginPath(); g.moveTo(5, -80); g.lineTo(-5, -30); g.lineTo(10, 10); g.lineTo(0, 70); g.stroke(); g.restore(); } });
// карта: магазин игрушек на другом конце города
P_(339.7, still([0, 1.5, 12], [0, 1, 9]), t => ({}), { hud2: (g, t, W, H) => { g.fillStyle = '#ffe7b8'; g.fillRect(0, 0, W, H); g.strokeStyle = '#e8c890'; g.lineWidth = 30; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(0, 120 + i * 130); g.lineTo(W, 60 + i * 140); g.stroke(); g.beginPath(); g.moveTo(140 + i * 250, 0); g.lineTo(220 + i * 240, H); g.stroke(); }
  const pin = (x, y, s, c) => { g.fillStyle = c; g.strokeStyle = '#211a5a'; g.lineWidth = 6; g.beginPath(); g.arc(x, y - 60, 40, PI, 0); g.lineTo(x, y); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#211a5a'; g.font = 'bold 44px "Arial Black"'; g.textAlign = 'center'; g.fillText(s, x, y + 60); };
  const u = seg(t, 342.4, 344.6); g.setLineDash([24, 18]); g.strokeStyle = '#6a4ad8'; g.lineWidth = 12; g.beginPath(); g.moveTo(W * .15, H * .75); for (let k = 0; k <= 40 * u; k++) { const s = k / 40; g.lineTo(W * (.15 + s * .7), H * (.75 - s * .5) + Math.sin(s * 12) * 40); } g.stroke(); g.setLineDash([]);
  pin(W * .15, H * .75, 'PARC', '#3ac05a'); pin(W * .85, H * .25, 'JOUETS', '#e83a5a'); if (t > 342.4) { const x = W * (.15 + u * .7), y = H * (.75 - u * .5) + Math.sin(u * 12) * 40; g.fillStyle = '#5a4aa0'; g.strokeStyle = '#251a5c'; g.lineWidth = 5; g.beginPath(); g.arc(x, y - 30, 22, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(x, y + 8, 16, 24, 0, 0, 7); g.fill(); g.stroke(); bubble(g, W * .5, H * .12, 360, 90, '2 MINUTES !', { s: outBack(seg(t, 343, 343.4)), col: '#6a4ad8' }); } } });
P_(345.3, dolly([-.6, 1.2, 11.2], [.8, 1.0, 9.0], [-.5, 1.18, 11.0], [.8, 1.0, 9.0], 34), park1);
// тень по фонарям к магазину игрушек
const runSh = t => { const pts = [[-12, 3.5, 2.8], [-6, 3.5, 2.8], [0, 3.5, 2.8], [6, 3.5, 2.8], [10.5, .2, -4.4]]; const tt = [349.1, 349.7, 350.3, 350.9, 351.7]; let i = 0; while (i < 3 && t > tt[i + 1]) i++; const h = hop(t, pts[i], pts[i + 1], tt[i], tt[i + 1], 1.1); return { x: h.x, y: h.y - (i < 3 ? .6 : 0), z: h.z, yaw: PI / 2, P: stand(t, 2, { armR: [2.9, .1], armL: [1.6, -.6], legL: .5, legR: -.4, face: face(t, 2, { happy: 1, smile: 1 }) }), blob: false }; };
shot(349.1, 'streetE', (t) => { const s = runSh(t); return { p: [s.x - 2.5, 2.8, 7.5], l: [s.x + 1.5, 3.0, 2.8], fov: 42 }; }, t => ({ shadow: runSh(t) }), { tick: (t, ctx) => { ctx.S.night(false); ctx.S.skyTint(0xffc8a0); ctx.S.bus.g.visible = false; } });
// утка, лай, поводок
P_(351.9, dolly([-3.0, .9, 11.5], [-1.0, .4, 8.6], [-3.2, .85, 11.0], [-1.2, .4, 8.4], 34), park1, { hud2: (g, t, W, H) => { sfxWord(g, W, H, t, 354.4, 'OUAF !', .3, .3, '#ffd23a', 100); sfxWord(g, W, H, t, 354.75, 'OUAF !', .4, .22, '#ffd23a', 90); } });
P_(355.3, dolly([2.3, 1.1, 11.0], [-.2, .8, 9.0], [2.1, 1.05, 10.7], [-.4, .8, 8.9], 34), park1);
P_(358.5, (t) => { const d = dogPark(t); return { p: [d.x + 3.5, 1.8, d.z + 5], l: [d.x, .5, d.z], fov: 40 }; }, park1);
P_(364.2, dolly([3.5, 2.2, 7.5], [-.5, .6, 0], [3.0, 2.0, 5.5], [0, .8, -2.5], 40), park1);
P_(366.4, dolly([.4, 1.25, 7.4], [.6, 1.05, 9.0], [.4, 1.25, 7.6], [.6, 1.05, 9.0], 32), park1);
P_(368.0, dolly([3.5, 1.4, 2.5], [0, 1.1, TZ], [2.8, 1.35, 1.8], [0, 1.1, TZ], 38), park1);
P_(370.8, (t) => { const h = parkHero(t) || { x: .6, z: -2.4 }; return { p: [h.x + 1.5, 1.5, h.z + 4.5], l: [h.x, 1.0, h.z - 1], fov: 40 }; }, park1);
// у туннеля, темнота
const tun = t => ({ hero: tunnelHero(t), ines: inesT(t), dad: dadT(t), ...Object.fromEntries(Array.from({ length: 20 }, (_, i) => ['kid' + (i + 2), kidT(t, i)])) });
P_(372.5, dolly([2.6, 1.5, .8], [0, 1.2, TZ], [2.2, 1.45, .3], [0, 1.2, TZ], 38), tun, { hud2: (g, t, W, H) => { [378.5, 379.0, 379.5].forEach((tt, i) => sfxWord(g, W, H, t, tt, 'toc', .38 + i * .1, .42, '#9af0ff', 60)); } });
P_(380.9, dolly([1.6, 1.1, -1.3], [.6, .95, -2.6], [1.5, 1.08, -1.4], [.6, .95, -2.6], 30), tun, { hud2: (g, t, W, H) => { sfxWord(g, W, H, t, 383.6, 'CLIC', .62, .3, '#ffffff', 70); if (t > 384.2 && t < 386.4) bubble(g, W * .5, H * .14, 300, 90, 'RIEN...', { s: outBack(seg(t, 384.3, 384.7)), col: '#7a6a9a' }); } });
P_(389.5, dolly([-1.6, 1.0, -.6], [.5, .5, -3.0], [-1.4, 1.1, -.8], [.5, .4, -3.0], 40), tun);
P_(395.1, dolly([6, 2.8, 8], [-4, 3, -10], [5.5, 2.6, 7.5], [-6, 2.5, -12], 44), tun, { hud2: (g, t, W, H) => { const a = outBack(seg(t, 397.0, 397.4)) * (1 - seg(t, 398.0, 398.4)); if (a > 0) bigNum(g, W, H, '10 MIN', 'LE SOLEIL TOUCHE LES TOITS', a); } });
P_(398.4, dolly([.1, 1.5, -3.5], [1.6, 1.0, 3.0], [.2, 1.45, -3.4], [.6, 1.0, 0], 40), tun);
P_(401.3, dolly([.6, 1.25, .2], [-.6, 1.05, -2.3], [.5, 1.22, .05], [-.6, 1.05, -2.3], 32), tun);
P_(406.7, dolly([-1.6, 1.2, -.6], [.7, 1.05, -2.6], [-1.5, 1.18, -.75], [.7, 1.05, -2.6], 32), tun);
P_(411.3, dolly([.5, .7, .3], [-.7, 1.7, -2.3], [.45, .7, .2], [-.7, 1.8, -2.3], 36), tun);
P_(415.3, dolly([-4, 1.4, 17.8], [6, 1.2, 14.4], [-3.6, 1.4, 17.6], [3, 1.2, 14.4], 42), tun, { hud2: (g, t, W, H) => sfxWord(g, W, H, t, 418.2, 'PSCHHHH', .62, .3, '#ffffff', 80) });
P_(420.0, dolly([-5, 1.0, 12.8], [-1.3, 1.0, 14.4], [-4.6, 1.0, 12.9], [-1.3, 1.0, 14.4], 36), tun);
P_(422.7, dolly([1.6, 1.6, 10.6], [.4, 1.5, 12.6], [1.4, 1.58, 10.8], [.4, 1.5, 12.6], 34), tun, { hud2: (g, t, W, H) => { if (t > 425.3 && t < 428.3) bubble(g, W * .5, H * .13, 760, 100, 'TOUS VOS TÉLÉPHONES ! LAMPE ALLUMÉE !', { s: outBack(seg(t, 425.4, 425.8)), col: '#e83a3a' }); } });
P_(428.3, dolly([-3.5, 2.4, 14.5], [.5, .8, 7], [-3.8, 2.6, 12.5], [.2, .8, 4], 42), tun);
P_(432.9, dolly([0, 4.5, 16], [0, .8, 2], [0, 5.2, 14], [0, .8, 0], 44), tun);
P_(437.3, dolly([2.2, 1.6, -1.0], [0, 1.4, 10], [2.0, 1.5, -1.3], [0, 1.4, 10], 40), tun);
P_(440.4, (t) => { const s = shHop(t); return { p: [s.x + 4, s.y + 1.2, s.z + 2.5], l: [s.x, s.y + .5, s.z - 1], fov: 44 }; }, t => ({ ...tun(t), shadow: shHop(t) }));
P_(448.3, dolly([1.3, 1.25, -3.4], [.2, .95, -1.6], [1.25, 1.22, -3.3], [.2, .95, -1.6], 34), t => ({ ...tun(t), shadow: shFront(t) }));
P_(452.0, dolly([-1.2, 1.3, .2], [.5, .8, -2.2], [-1.0, 1.28, .05], [.5, .8, -2.2], 34), t => ({ ...tun(t), shadow: shFront(t) }));
P_(459.2, dolly([.5, 1.2, .9], [.6, .9, -2.7], [.4, 1.2, .7], [.6, .9, -2.7], 32), t => ({ ...tun(t), shadow: shFront(t) }));
P_(463.7, dolly([1.25, 1.25, -3.3], [.2, .95, -1.6], [1.2, 1.22, -3.25], [.2, .95, -1.6], 32), t => ({ ...tun(t), shadow: shFront(t) }), { moon: true });
P_(467.6, dolly([2.4, 1.4, .4], [0, 1.0, TZ - 1], [2.0, 1.35, 0], [0, 1.0, TZ - 1.5], 38), t => ({ ...tun(t), shadow: shFront(t) }), { moon: true });
P_(474.4, dolly([1.7, 1.25, -.8], [.7, 1.1, -2.6], [1.6, 1.22, -.95], [.7, 1.1, -2.6], 30), tun);
P_(476.0, dolly([8, 2.0, 10], [-6, 3.5, -12], [7, 2.5, 9], [-6, 4.5, -12], 44), tun);
P_(482.5, dolly([1.4, 1.1, 0], [0, 1.0, TZ - 3], [1.2, 1.05, -.4], [0, 1.0, TZ - 3], 36), t => ({ ...tun(t), noe: noeOut(t), dog: dogOut(t) }), { moon: true });
P_(488.5, dolly([2.4, .9, 1.0], [-.5, .5, -2.2], [2.2, .85, .7], [-.6, .5, -2.2], 36), t => ({ ...tun(t), noe: noeOut(t), dog: dogOut(t) }), { moon: true });
P_(491.4, dolly([-1.5, 1.1, -.5], [-2.8, .8, TZ], [-1.6, 1.08, -.7], [-2.8, .8, TZ], 36), t => ({ ...tun(t), noe: noeOut(t), dog: dogOut(t) }));
P_(497.5, dolly([1.3, 1.2, .2], [.2, .85, -2.1], [1.15, 1.18, .05], [.2, .85, -2.1], 30), t => ({ ...tun(t), hero: hug(t), noe: noeOut(t), dog: dogOut(t) }), { hud2: (g, t, W, H) => { [504.86, 505.3, 505.74].forEach((tt, i) => sfxWord(g, W, H, t, tt, 'toc', .62 + i * .08, .3, '#ffd23a', 56)); if (t > 508.7 && t < 509.6) bubble(g, W * .5, H * .14, 380, 90, 'JE SUIS LÀ.', { s: outBack(seg(t, 508.7, 509)), col: '#3a5ad8' }); } });
P_(509.6, dolly([-.5, 2.2, 3.5], [.2, .9, -1], [-.3, 2.6, 5], [.2, .9, 2], 42), t => ({ ...tun(t), hero: hug(t), noe: noeOut(t), dog: dogOut(t) }));
P_(513.2, dolly([-1.6, 1.25, -.4], [-.7, 1.1, -2.3], [-1.55, 1.24, -.5], [-.7, 1.12, -2.3], 30), t => ({ ...tun(t), hero: hug(t), noe: noeOut(t), dog: dogOut(t) }));
// закат прошёл: у всех тени, кроме тебя
const nightL = (t, L) => { L.bg = 0x2a2a60; L.sunI = 2.2; L.sunC = 0xa8b0ff; L.sunPos = [6, 9, 8]; L.sunTarget = [0, 0, 0]; L.hemi = [0x6a6ac8, 0x2a2a40, .55]; L.tint = 0xd8d0f0; L.exposure = 1; L.env = .1; L.key = .3; L.keyC = 0xa0a8ff; };
const nightTick = (t, ctx) => { parkTick(t, ctx); ctx.S.mode('night'); };
const fin = t => ({ ...tun(t), hero: { ...tunnelHero(t), x: .3, z: -1.4, cast: false, P: stand(t, 1, { face: face(t, 1, { lookY: t > 517.5 ? -1 : 0, smile: t > 525.6 ? -.2 : .3, browIn: t > 525.6 ? .4 : 0 }) }) }, noe: noeOut(t), dog: dogOut(t) });
shot(515.6, 'park', dolly([4, 3.0, 4], [0, .2, -1.4], [3.2, 2.6, 3.0], [0, .2, -1.4], 40), fin, { tick: nightTick, lightFn: nightL, hud: (g, t, W, H) => {} });
shot(518.8, 'park', dolly([.3, 3.4, 2.2], [.3, 0, -1.0], [.3, 3.0, 1.6], [.3, 0, -1.2], 46), fin, { tick: nightTick, lightFn: nightL, fadeOut: .5 });

// ================= НОЧЬ: две тени у Ноэ
const noeSleep = t => ({ x: -1.45, z: -1.35, sitY: .45, yaw: .5, P: stand(t, 13, { lean: -.12, armL: [.5, -2.0], armR: [.5, -2.0], headTilt: .28, face: { blink: 1, smile: .25 } }), blob: false });
const guard = t => ({ x: -.9, z: -.75, sitY: .48, yaw: -PI / 2 + .3, P: stand(t, 2, { armL: [.5, -1.6], armR: [.5, -1.6], headTilt: .1 + Math.sin(t * .8) * .03, face: face(t, 2, { smile: .6, lid: .5, lookX: -1, lookY: -.5 }) }), blob: false });
shot(527.2, 'noeM', dolly([1.8, 1.9, 2.2], [-.8, .9, -1.2], [1.5, 1.8, 1.9], [-.8, .9, -1.2], 40), t => ({}), { fadeIn: .5 });
shot(531.0, 'noeM', dolly([-.1, 1.0, -.9], [-.65, .86, -1.75], [-.15, .98, -1.0], [-.65, .86, -1.75], 30), t => ({}));
shot(532.9, 'noeM', dolly([.6, 1.5, 1.6], [-.6, 1.4, -2.0], [.4, 1.45, 1.3], [-.6, 1.45, -2.0], 40), t => ({ noe: noeSleep(t), shadow: guard(t) }));
shot(539.6, 'noeM', dolly([.9, 1.3, 1.0], [-1.1, .95, -1.0], [.8, 1.28, .85], [-1.1, .95, -1.0], 34), t => ({ noe: noeSleep(t), shadow: guard(t) }));
// лазейка в правиле
shot(542.8, 'noeM', still([0, 1.5, 2], [0, 1, 0]), t => ({}), { hud: (g, t, W, H) => { g.fillStyle = '#2a1f5e'; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, H / 2); const a = outBack(seg(t, 543.0, 543.6)); g.scale(a, a); g.rotate(-.02);
  g.fillStyle = '#fff3d0'; g.strokeStyle = '#8a5a2a'; g.lineWidth = 10; g.beginPath(); g.roundRect(-700, -300, 1400, 600, 30); g.fill(); g.stroke(); g.fillStyle = '#c0392b'; g.font = 'bold 66px "Arial Black"'; g.textAlign = 'center'; g.fillText('RÈGLE N°3', 0, -180);
  g.fillStyle = '#2a1f5e'; g.font = 'bold 52px "Comic Sans MS", cursive'; g.fillText('Elle doit revenir se coller', 0, -60); g.fillText('à des pieds avant le coucher du soleil.', 0, 20);
  if (t > 551.0) { const b = outBack(seg(t, 551.0, 551.5)); g.save(); g.translate(0, 180); g.scale(b, b); g.rotate(-.06); g.fillStyle = '#ffd23a'; g.strokeStyle = '#211a5a'; g.lineWidth = 8; g.beginPath(); g.roundRect(-340, -60, 680, 120, 20); g.fill(); g.stroke(); g.fillStyle = '#211a5a'; g.font = 'bold 60px "Arial Black"'; g.fillText('…À QUELS PIEDS ?', 0, 22); g.restore(); }
  if (t > 549.4) { const u = seg(t, 549.4, 550.2); g.strokeStyle = '#e83a3a'; g.lineWidth = 9; g.beginPath(); g.ellipse(-250, 6, 140 * u + 1, 50, 0, 0, 7); g.stroke(); } g.restore(); } });
// ночью — у Ноэ, утром — к кроссовкам
shot(553.0, 'noeM', dolly([1.2, 1.6, 1.4], [-.8, .9, -.9], [1.0, 1.5, 1.2], [-.8, .9, -.9], 38), t => ({ noe: noeSleep(t), shadow: guard(t) }));
const morning = { bg: 0xffe0b0, sunI: 6.5, sunC: 0xffd8a0, hemi: [0xfff4e4, 0xc89060, .8], key: .8, keyC: 0xfff0dc, exposure: .95 };
const mHero = t => ({ x: -.3, z: .2, yaw: .4, P: stand(t, 1, { armL: [.3, -.2], armR: [.3, -.2], face: face(t, 1, { smile: .8, squint: .4, lookY: -.6 }) }) });
const mSh = t => { const u = seg(t, 558.0, 559.6), e = sm(u); return { x: lerp(1.3, -.28, e), z: lerp(-.9, .22, e), yaw: -2.2, flat: e, P: stand(t, 2, { armR: open([2.6 * (1 - e), .3]), face: face(t, 2, { smile: 1 }) }), blob: false, cast: false }; };
shot(556.5, 'bedroomM', dolly([1.8, 1.4, 2.3], [-.3, .5, .2], [1.6, 1.3, 2.0], [-.3, .4, .2], 38), t => ({ hero: mHero(t), shadow: mSh(t) }), { lightFn: (t, L) => Object.assign(L, morning) });
// Ноэ стучит «спокойной ночи»
shot(560.4, 'noeM', dolly([.3, 1.1, .4], [-1.7, .9, -1.4], [.15, 1.08, .25], [-1.7, .9, -1.4], 34), t => { const k = t > 563.7 && t < 565.2 ? Math.abs(Math.sin((t - 563.7) * 8 * PI / 4.5)) : 0; return { noe: { x: -1.55, z: -1.3, sitY: .45, yaw: -PI / 2 + .2, P: stand(t, 13, { armR: [1.6 - k * .25, -.5 + k * .3], face: face(t, 13, { smile: .9, squint: .4, lookX: -1 }) }) } }; }, { fadeOut: .4, hud: (g, t, W, H) => { [563.8, 564.3, 564.8].forEach((tt, i) => sfxWord(g, W, H, t, tt, 'TOC', .2 + i * .15, .25, '#ffd23a', 60)); if (t > 565.0 && t < 566.8) bubble(g, W * .66, H * .16, 420, 90, 'BONNE NUIT !', { s: outBack(seg(t, 565, 565.4)), col: '#3a5ad8' }); } });

// ================= ПОНЕДЕЛЬНИК: автобус
const b2Ines = t => { const sp = Math.max(say(t, 570.42, 572.38), say(t, 574.46, 575.52), say(t, 576.92, 577.94)); let P = merge(stand(t, 8, { armL: [.5, -1.5], armR: [.5, -1.5] }), talk(t, sp, 8)); P.face = face(t, 8, { open: sp, smile: .8, squint: .4, lookX: 1 }); return { x: -1.1, z: .62, sitY: .52, yaw: PI / 2 - .3, P, pull: .2 }; };
const b2Hero = t => { const sp = say(t, 575.84, 576.64); let P = merge(stand(t, 1, { armL: [.5, -1.5], armR: [.5, -1.5] }), talk(t, sp, 1)); P.face = face(t, 1, { open: sp, smile: t > 573.5 ? .7 : 0, lid: t > 572.4 && t < 573.4 ? .7 : 0, lookX: -1 }); if (t > 572.4 && t < 573.3) P.bob -= 8; return { x: -1.1, z: -.62, sitY: .52, yaw: -PI / 2 + .35, P, pull: .2 }; };
const b2Sh = t => ({ x: -1.1, z: -.4, y: .52, flat: 1, scale: .9, yaw: -PI / 2, P: stand(t, 2, { face: face(t, 2, { smile: .9 }) }), blob: false, cast: false });
const busAct2 = t => ({ ines: b2Ines(t), hero: b2Hero(t), shadow: b2Sh(t), kid1: { x: -2.15, z: -.62, sitY: .52, yaw: -PI / 2 + .3, P: stand(t, 11, { face: face(t, 11) }) }, kid4: { x: -3.2, z: .62, sitY: .52, yaw: PI / 2, P: stand(t, 12, { face: face(t, 12) }) } });
shot(567.0, 'busIn2', dolly([1.6, 1.5, 0], [-1.3, .95, 0], [1.2, 1.45, 0], [-1.3, .95, 0], 40), busAct2, { tick: (t, ctx) => ctx.S.tick(t), fadeIn: .4, hud: (g, t, W, H) => dayCard(g, W, H, t, 567.2, 'LUNDI', '#7ae0ff') });
shot(570.3, 'busIn2', dolly([.2, 1.2, -.3], [-1.1, 1.0, .5], [.05, 1.18, -.3], [-1.1, 1.0, .5], 34), busAct2, { tick: (t, ctx) => ctx.S.tick(t) });
shot(572.3, 'busIn2', dolly([.1, 1.2, .2], [-1.1, 1.05, -.62], [-.05, 1.18, .2], [-1.1, 1.05, -.62], 32), busAct2, { tick: (t, ctx) => ctx.S.tick(t) });
shot(574.4, 'busIn2', dolly([.2, 1.25, 0], [-1.1, 1.0, 0], [.0, 1.22, 0], [-1.1, 1.0, 0], 38), busAct2, { tick: (t, ctx) => ctx.S.tick(t) });
shot(578.2, 'busIn2', dolly([2.4, 1.6, .1], [3.3, 1.35, -.6], [2.5, 1.58, 0], [3.3, 1.35, -.6], 30), t => ({ dad: { x: 3.3, z: -.6, sitY: .5, yaw: -PI / 2 - .3, P: stand(t, 3, { armL: [1.2, -1.2], armR: [1.2, -1.3], face: face(t, 3, { smile: t > 580.6 ? 1 : .3, squint: t > 580.6 ? .5 : 0, lookX: -1 }) }) } }), { tick: (t, ctx) => ctx.S.tick(t) });
shot(581.6, 'street', dolly([4.6, 1.3, 6.0], [2.6, 1.3, 2.7], [4.4, 1.28, 5.6], [2.6, 1.28, 2.7], 34), t => ({}), { tick: (t, ctx) => { ctx.S.night(false); ctx.S.bus.setDoor(1 - sm(seg(t, 581.95, 582.7))); ctx.S.bus.g.position.x = t > 583.4 ? ((t - 583.4) ** 2) * 1.5 : 0; }, fadeOut: .4, hud: (g, t, W, H) => { sfxWord(g, W, H, t, 581.95, 'PCH !', .5, .2, '#ffffff', 110); if (t > 582.8) bubble(g, W * .5, H * .82, 600, 90, 'DU PREMIER COUP !', { s: outBack(seg(t, 582.8, 583.2)), col: '#3ac05a' }); } });

// ================= САД ДЕДУШКИ
const papi = t => { const sp = say(t, 598.3, 600.34); let P = merge(stand(t, 7, { lean: -.35, armL: [.7, -1.6], armR: [.7, -1.6] }), talk(t, sp, 7)); P.face = face(t, 7, { open: sp, smile: .6, squint: .4, lookX: t > 595.9 ? 1 : -.5 });
  if (t > 597.0 && t < 598.2) { const s = Math.sin(seg(t, 597.0, 598.2) * PI); P.armL = open([.7 + s * .9, -.6]); P.armR = open([.7 + s * .9, -.6]); P.bob += s * 14; P.face = face(t, 7, { brow: s, smile: .7, squint: .3, lookX: 1 }); }
  return { x: -1.15, z: .25, sitY: .38, yaw: .5 + .3, P }; };
const chase = (t, off, r) => { const a = t * 1.6 + off; return { x: 1.2 + Math.cos(a) * r, z: 1.6 + Math.sin(a) * r * .6, yaw: Math.atan2(-Math.sin(a), Math.cos(a) * .6) }; };
const gHero = t => { const w = walker(t, [[3.5, 6], [1.0, 2.4]], 584.9, 587.6, 1, 1.6); w.P.holdR = null; w.P.face = face(t, 1, { smile: .7, lookX: -1 }); if (t > 596) w.P.face = face(t, 1, { smile: .9, squint: .5, open: t > 598.3 ? .3 : 0 }); return { ...w, yawStop: -PI / 2 - .4, cast: false }; };
const gAct = t => ({ papi: papi(t), hero: gHero(t), dog: { x: -1.95, z: .7, yaw: PI / 2, P: dogP(t, 0, { leash: false, headTilt: .3 }) }, dogSh: { ...chase(t, 0, 1.6), flat: 1, scale: 1.6, P: dogP(t, 1, { leash: false }), blob: false, cast: false }, catSh: { ...chase(t, .9, 1.6), flat: 1, scale: 1.6, P: { t, run: 1 }, blob: false, cast: false } });
const gTick = (t, ctx) => { const fl = ctx.S.flash; fl.position.set(-1.05, .62, .45); fl.rotation.set(0, .8, PI / 2); };
shot(584.9, 'garden', dolly([4.5, 2.6, 7], [0, .6, 0], [3.8, 2.2, 6], [0, .6, .3], 40), gAct, { tick: gTick, fadeIn: .5 });
shot(588.9, 'garden', dolly([-1.0, 2.6, 4.6], [1.2, 0, 1.6], [-.6, 2.3, 4.3], [1.2, 0, 1.6], 40), gAct, { tick: gTick });
shot(593.7, 'garden', dolly([.4, 1.0, 1.9], [-1.1, .7, .3], [.3, .98, 1.75], [-1.1, .7, .3], 32), gAct, { tick: gTick });
shot(597.0, 'garden', dolly([.1, 1.05, 1.7], [-1.15, .85, .25], [0, 1.03, 1.55], [-1.15, .85, .25], 30), gAct, { tick: gTick, fadeOut: 1.0, hud: (g, t, W, H) => { if (t > 598.3) bubble(g, W * .5, H * .13, 820, 100, 'ELLE AUSSI AVAIT LE DROIT DE S\'AMUSER !', { s: outBack(seg(t, 598.4, 598.8)), col: '#e8743a' }); } });

export const story = { sets, shots: S, start: 320.3, end: 600.7, setAmp: f => { AMP = f; }, cast };
