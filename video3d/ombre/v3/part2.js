// Часть 2 (90.6–243 с): автобус и датчик двери, Инес в автобусе, урок математики и тени на стене,
// сломанная луна Ноэ и код «тук-тук-тук», прыжки по огням, бутерброд для папы.
import * as THREE from 'three';
import { buildStreet, buildBusInside, buildClass, buildNoeRoom, buildDepot, glow } from './sets_b.js';
import { buildBedroom } from './sets_a.js';
import { buildKitchen } from './kitchen5.js';
import { cloud } from './props.js';
import { std, ctex, plane, rbox, sph, grp } from './mat.js';
import { dolly, follow, orbit, still, bubble } from './film.js';
import { PI, stand, face, walker, hop, speak, dayCard, sfxWord, K, open, blink, idle, walk, talk, merge, path, io, sm, seg, lerp, cl, outBack, outQ } from './common.js';
import { CHARS, shadowOf } from './rig2d.js';

let AMP = () => 0; const say = (t, a, b) => speak(AMP, t, a, b);
const sets = {
  street: () => { const S = buildStreet(); return S; },
  busIn: () => { const S = buildBusInside(); S.cloudH = cloud(0, 0, 0, .09, S.root); S.cloudH.children.forEach(c => c.material = std(0xb8c0d0, { r: 1 })); return S; },
  class: () => { const S = buildClass();
    // стена для «китайских теней» (правая стена) — плоскость с рисованными силуэтами
    const c = document.createElement('canvas'); c.width = 512; c.height = 384; const tx = new THREE.CanvasTexture(c); S.pupC = c; S.pupT = tx;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false })); m.position.set(3.97, 1.6, .2); m.rotation.y = -PI / 2; S.root.add(m); S.pup = m;
    return S; },
  noe: buildNoeRoom,
  bedroomN: () => { const S = buildBedroom(); S.light = { bg: 0x101430, sunI: .6, sunC: 0x8a9ae8, sunPos: [1.4, 3.2, -5.4], hemi: [0x4a5ab0, 0x2a2030, .35], key: .15, keyC: 0x8a9ae0, lamp: { pos: [-.82, .95, -2.0], col: 0xffc070, i: 2.6, d: 4 }, exposure: 1.0, tint: 0xc0bce0, env: .1 }; return S; },
  kitchenE: () => { const S = buildKitchen(); S.light = { bg: 0x2a2a50, sunI: .4, sunC: 0x8a9ae0, hemi: [0x8a8ac8, 0x3a2a2a, .45], key: .3, keyC: 0xffd8b0, lamp: { pos: [0, 1.95, .4], col: 0xffd090, i: 9, d: 7 }, exposure: .95, tint: 0xfff0e0 };
    const sw = grp(.3, .797, .35, S.root); rbox(.32, .06, .09, .04, std(0xe8a64a, { r: .7 }), 0, .04, 0, sw); rbox(.3, .015, .085, .01, std(0xff9ab0), 0, .045, .0, sw); rbox(.3, .01, .088, .008, std(0x7ad04a), 0, .06, 0, sw); S.sand = sw; return S; },
  depot: buildDepot,
};
const S = []; const shot = (t0, set, cam, act, o = {}) => S.push({ t0, set, cam, act, ...o });

// ================= УЛИЦА / АВТОБУС 90.6–119.8
const BUSZ = 1.6, DOOR = [2.55, 2.77]; // дверь автобуса (x, z)
const doorOpen = t => { if (t < 95.6) return 1; const k = [[95.6, 1], [97.9, .55], [108.4, .55], [109.2, 0], [109.9, 0], [110.4, 1], [110.96, 1], [111.5, 0], [112.16, 0], [112.6, 1], [118.3, 1]]; return K(t, k); };
const stTick = (t, ctx) => { const S0 = ctx.S; S0.bus.setDoor(doorOpen(t)); S0.bus.sensor.material.emissiveIntensity = t > 107.5 && t < 113 ? 1.5 + Math.sin(t * 20) : .6; S0.night(false); };
const stHero = t => {
  if (t < 101.0) { // завязывает шнурок у угла
    const P = stand(t, 1, { lean: .55, bob: -70, armL: [.25 + Math.sin(t * 9) * .1, -.4], armR: [.15 - Math.sin(t * 9) * .1, -.5], legL: .9, legLLift: 90, legR: -.2, headTilt: .15, face: face(t, 1, { lookY: -1, squint: .3, smile: .1 }) });
    return { x: -7.6, z: 4.4, yaw: PI / 2, P }; }
  if (t < 102.6) { const u = sm(seg(t, 101.0, 101.3)); const sp = say(t, 101.1, 101.9); const P = merge(stand(t, 1), talk(t, sp, 1)); P.armR = open([lerp(.2, 1.5, u), -.2]); P.face = face(t, 1, { open: sp + .3 * u, wide: .6, brow: .8 }); return { x: -7.6, z: 4.4, yaw: PI / 2 - .2, P }; }
  if (t < 118.3) { const w = walker(t, [[-7.6, 4.4], [-1.0, 4.0]], 103.5, 107.5, 1, 2.2, { run: .5 }); w.P.face = face(t, 1, { smile: .6, open: .2 }); return { ...w, yawStop: PI / 2 }; }
  const w = walker(t, [[-1.0, 4.0], [2.2, 3.4], [DOOR[0], 2.95]], 118.3, 119.8, 1, 2.0); w.P.face = face(t, 1, { smile: .9, squint: .4 }); return w;
};
const stShadow = t => {
  if (t < 102.6) return { x: -7.4, z: 4.5, yaw: PI / 2, flat: 1, P: stand(t, 2), blob: false };
  if (t < 102.9) { const u = sm(seg(t, 102.6, 102.9)); return { x: -7.4, z: 4.5, yaw: PI / 2, flat: 1 - u, P: stand(t, 2), blob: false }; }
  if (t < 104.6) { const w = walker(t, [[-7.4, 4.5], [1.7, 3.6]], 102.9, 104.6, 2, 3.2, { run: 1 }); w.P.face = face(t, 2, { smile: .7, squint: .5 }); return w; }
  if (t < 105.7) { const h = hop(t, [1.7, 0, 3.6], [DOOR[0], .32, 2.95], 104.6, 105.7, .6); const P = stand(t, 2, { armL: [1.6, .2], armR: [1.6, .2], legL: .5, legR: -.4, face: face(t, 2, { smile: .9 }) }); return { x: h.x, y: h.y, z: h.z, yaw: .3, P, blob: false }; }
  // стоит перед датчиком, руки в боки, довольный
  const P = stand(t, 2, { armL: [.7, -1.28], armR: [.7, -1.28], face: face(t, 2, { smile: .8, squint: .4, lookX: t > 109 ? Math.sin(t * 1.4) : 0 }) }); if (t > 117.8) { P.armR = open([2.5 + Math.sin(t * 9) * .15, .3]); }
  return { x: DOOR[0], y: .32, z: 2.95, yaw: 0, P, blob: false };
};
const stDad = t => ({ x: 3.25, z: 1.0, y: .3, yaw: PI / 2, P: stand(t, 3, { armL: [.9, -1.5], armR: [.9, -1.5], face: face(t, 3, { smile: .5 }) }) });
const stAct = t => ({ hero: stHero(t), shadow: stShadow(t), kid3: { x: 1.5, z: 5.6, yaw: 0, P: stand(t, 9, { face: face(t, 9) }) } });
const ST = (t0, cam, o = {}) => shot(t0, 'street', cam, stAct, { tick: stTick, ...o });
ST(90.6, dolly([12, 2.2, 10], [1, 1.3, 2], [8, 1.8, 8.5], [1, 1.2, 2], 38), { fadeIn: .5, hud: (g, t, W, H) => dayCard(g, W, H, t, 90.9, 'LUNDI') });
// водитель — папа (салон)
shot(94.0, 'busIn', dolly([1.8, 1.4, .5], [3.3, 1.15, -.6], [2.0, 1.35, .4], [3.3, 1.15, -.6], 38), t => ({ dad: { x: 3.3, z: -.6, sitY: .5, yaw: -PI / 2 + .5, P: stand(t, 3, { armL: open([2.4 + Math.sin(t * 8) * .15, .3]), armR: [.9, -1.4], face: face(t, 3, { smile: .9, squint: .3 }) }) } }));
ST(95.6, dolly([4.6, 1.3, 6.0], [2.6, 1.3, 2.7], [4.3, 1.25, 5.4], [2.6, 1.25, 2.7], 34), { hud: (g, t, W, H) => sfxWord(g, W, H, t, 95.6, 'PCHHH !', .5, .2) });
ST(98.5, dolly([-8.8, .8, 6.8], [-7.6, .45, 4.4], [-8.6, .85, 6.3], [-7.6, .5, 4.4], 34));
ST(100.9, dolly([-9.0, 1.1, 6.6], [-7.6, .85, 4.4], [-8.8, 1.1, 6.2], [-7.6, .9, 4.4], 32), { hud: (g, t, W, H) => sfxWord(g, W, H, t, 101.15, 'RETIENS LE BUS !', .5, .18, '#ffd23a', 76) });
ST(102.6, (t, u, ctx) => { const s = stShadow(t); return { p: [s.x - 1.2, 1.1, 8.0], l: [s.x + .8, .7, s.z], fov: 38 }; });
ST(105.6, dolly([5.0, 1.5, 6.2], [2.55, 1.2, 2.9], [4.6, 1.45, 5.6], [2.55, 1.15, 2.9], 34));
ST(108.4, dolly([3.6, 1.15, 4.6], [2.55, 1.1, 2.85], [3.4, 1.12, 4.3], [2.55, 1.1, 2.85], 30), { hud: (g, t, W, H) => { for (const tt of [109.2, 111.5]) sfxWord(g, W, H, t, tt - .3, 'PCHH', .78, .3, '#ffffff', 70); for (const tt of [110.0, 112.2]) sfxWord(g, W, H, t, tt, 'PCHH', .22, .3, '#9af0ff', 70); } });
// папа стучит по панели
shot(113.5, 'busIn', dolly([2.5, 1.45, .3], [3.4, 1.05, -.4], [2.65, 1.4, .2], [3.4, 1.05, -.4], 34), t => { const sp = say(t, 115.68, 117.48); const tap = t > 113.6 && t < 115.5 ? Math.abs(Math.sin(t * 9)) : 0;
  const P = merge(stand(t, 3), talk(t, sp, 3)); P.armR = [1.25 - tap * .25, -.9 + tap * .2]; P.armL = t > 115.6 ? open([1.4, -.8]) : [.9, -1.4]; P.face = face(t, 3, { open: sp, browIn: .8, brow: .3, squint: .3, smile: -.2, lookX: .6 }); return { dad: { x: 3.3, z: -.6, sitY: .5, yaw: -PI / 2 + .6, P } }; }, { hud: (g, t, W, H) => { for (const tt of [113.7, 114.3, 114.9]) sfxWord(g, W, H, t, tt, 'TAP', .72, .62, '#ffd23a', 60); } });
ST(118.2, dolly([5.0, 1.6, 7.0], [1.5, 1.0, 3.2], [4.3, 1.5, 6.3], [1.8, 1.0, 3.0], 36));

// ================= САЛОН: Инес 119.8–144.4
const IN = { x: -1.1, z: .62 }, HR = { x: -1.1, z: -.62 };
const busIns = t => { let P = stand(t, 8, { armL: [.5, -1.5], armR: [.5, -1.5], holdR: t < 140.7 ? { k: 'case' } : null, face: face(t, 8, { smile: .5, lookX: .8 }) });
  const sp = say(t, 130.18, 132.4); if (sp > 0 || (t > 130 && t < 132.5)) { P = merge(P, talk(t, sp, 8)); P.face = face(t, 8, { open: sp, smile: .6, squint: .5, lookX: 1 }); P.armL = open([1.0, -1.1]); }
  if (t > 135.6 && t < 137.9) { P.headTilt -= .12; P.face = face(t, 8, { squint: .2, wide: .3, lookX: -.5 }); }
  let yaw = PI / 2 - .3; if (t > 137.9 && t < 140.6) { yaw = lerp(PI / 2 - .3, -PI / 2 - .2, sm(seg(t, 137.9, 138.3))); P.face = face(t, 8, { wide: 1, open: .35, brow: 1 }); }
  if (t >= 140.6) { yaw = PI / 2 - .3; P.armL = [.7 + Math.sin(t * 14) * .15, -1.7]; P.armR = [.7 - Math.sin(t * 14) * .15, -1.7]; P.holdR = { k: 'case' }; P.face = face(t, 8, { browIn: .8, smile: -.4, lookY: -.8, squint: .2 }); }
  return { ...IN, sitY: .52, yaw, P, pull: .2 }; };
const busHero = t => { const P = stand(t, 1, { armL: [.5, -1.5], armR: [.5, -1.5], face: face(t, 1, { smile: .5, lookX: -.8 }) }); if (t > 140.5) P.face = face(t, 1, { smile: .9, squint: .5, lookX: -1 }); if (t > 124 && t < 130) P.face = face(t, 1, { smile: .2, lookY: .6, browIn: .3 }); return { ...HR, sitY: .52, yaw: PI / 2 - .35, P, pull: .2 }; };
const busShadow = t => { if (t < 133.1) return { x: -2.15, z: .62, sitY: .52, yaw: PI / 2, P: stand(t, 2, { face: face(t, 2, { smile: .6, lookX: 1 }) }) };
  let lean = sm(seg(t, 133.2, 134.6)); const P = stand(t, 2, { lean: .25 * lean, face: face(t, 2, { smile: .8, squint: .5, lookX: 1 }) });
  if (t > 135.4 && t < 137.6) { P.armL = K(t, [[135.4, [.2, -.2]], [136.0, [2.0, -.7]], [136.6, [1.9, -.5]], [137.0, [2.0, -.8]], [137.5, [1.6, -.4]]]); }
  let flat = 0, x = lerp(-2.15, -1.7, lean), z = lerp(.62, .45, lean), sitY = .52; if (t > 137.6 && t < 140.4) { flat = sm(seg(t, 137.6, 137.85)); sitY = null; } if (t > 140.4) { flat = 1 - sm(seg(t, 140.4, 140.8)); x = -2.15; z = .62; lean = 0; }
  return { x, z, sitY: flat > .01 ? null : sitY, y: flat > .01 ? .55 : 0, yaw: PI / 2, flat, P, blob: false }; };
const bTick = (t, ctx) => { const h = ctx.A('hero'); const hd = h.head(1.35); ctx.S.cloudH.position.set(hd[0], hd[1] + .02 + Math.sin(t * 2) * .01, hd[2]); ctx.S.cloudH.visible = t > 126.3 && t < 132.5; ctx.S.tick(t); };
const busAct = t => ({ ines: busIns(t), hero: busHero(t), shadow: busShadow(t), kid1: { x: -2.15, z: -.62, sitY: .52, yaw: -PI / 2 + .3, P: stand(t, 11, { face: face(t, 11) }) }, kid4: { x: -3.2, z: .62, sitY: .52, yaw: PI / 2, P: stand(t, 12, { face: face(t, 12) }) } });
const BI = (t0, cam, o = {}) => shot(t0, 'busIn', cam, busAct, { tick: bTick, ...o });
const busHud = (g, t, W, H) => { if (t > 121.7 && t < 125.9) { const items = [['20/20', '#3ac05a'], ['20/20', '#3ac05a'], ['20/20', '#3ac05a']]; items.forEach(([s, c], i) => { const a = outBack(seg(t, 121.9 + i * .35, 122.3 + i * .35)) * (1 - seg(t, 125.4, 125.8)); if (a <= 0) return; g.save(); g.translate(W * (.62 + i * .1), H * (.18 + (i % 2) * .08)); g.scale(a, a); g.rotate(-.12 + i * .1); g.fillStyle = '#fff'; g.strokeStyle = '#211a5a'; g.lineWidth = 6; g.beginPath(); g.roundRect(-90, -45, 180, 90, 16); g.fill(); g.stroke(); g.fillStyle = c; g.font = 'bold 56px "Arial Black"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, 4); g.restore(); }); }
  if (t > 126.3 && t < 129.6) bubble(g, W * .3, H * .16, 420, 100, '« LA MÉTÉO »', { s: outBack(seg(t, 126.4, 126.8)) * (1 - seg(t, 129.2, 129.6)), col: '#3a5ad8' }); };
BI(119.8, dolly([1.9, 1.6, 0], [-1.4, .95, 0], [1.4, 1.5, 0], [-1.4, .95, 0], 40), { hud: busHud });
BI(121.7, dolly([.1, 1.2, .1], [-1.1, 1.0, .62], [-.05, 1.18, .15], [-1.1, 1.0, .62], 32), { hud: busHud });
BI(126.3, dolly([.1, 1.2, -.1], [-1.1, 1.05, -.62], [-.05, 1.18, -.15], [-1.1, 1.05, -.62], 32), { hud: busHud });
BI(130.1, dolly([.2, 1.2, -.3], [-1.1, 1.0, .5], [.05, 1.18, -.3], [-1.1, 1.0, .5], 34), { hud: busHud });
BI(133.1, dolly([.4, 1.35, -.2], [-1.6, 1.0, .5], [.25, 1.32, -.2], [-1.6, 1.0, .5], 36));
BI(135.4, dolly([-.3, 1.2, -.2], [-1.4, 1.1, .55], [-.4, 1.18, -.2], [-1.4, 1.1, .55], 32));
BI(137.9, dolly([.2, 1.3, -.1], [-1.5, 1.0, .4], [.1, 1.28, -.1], [-1.5, 1.0, .4], 36));
BI(140.6, dolly([.8, 1.45, 0], [-1.3, .95, 0], [.6, 1.42, 0], [-1.3, .95, 0], 38), { fadeOut: .4 });

// ================= КЛАСС 144.4–170.8
const prof = t => { const turn = sm(seg(t, 157.8, 158.1)); let yaw = t < 157.8 ? lerp(-.6, PI - .2, sm(seg(t, 147.6, 148.2))) : lerp(PI - .2, .1, turn);
  let P = stand(t, 6, { face: face(t, 6, { smile: .4 }) }); const sp = say(t, 147.76, 149.3); if (t < 157.8) { P = merge(P, talk(t, sp * .6, 6)); P.armR = t > 148 ? open([2.2 + Math.sin(t * 2) * .1, .2]) : [.2, -.2]; P.face = face(t, 6, { open: sp, smile: .5 }); }
  if (t >= 157.8 && t < 167) { P.face = face(t, 6, { squint: .6, browIn: .8, smile: -.2, lookX: .3 }); P.armL = [.7, -1.28]; P.armR = [.7, -1.28]; }
  if (t >= 167.3) { P.face = face(t, 6, { wide: .5, open: .3, brow: .9 }); }
  return { x: .3, z: -2.6, yaw, P }; };
const profSh = t => { if (t < 163.0 || t > 167.4) return null; const sc = Math.sin(t * 9); const P = stand(t, 6, { armR: [2.7 + sc * .12, 1.6 + sc * .15], face: { blink: 0 } }); return { x: .55, z: -3.38, yaw: PI, P, alpha: .55 * sm(seg(t, 163.1, 163.5)), blob: false, cast: false, tint: 0x302848 }; };
const clKids = t => { const o = {}; const laugh = t > 167.3; const spots = [[-1.87, -.15], [-1.33, -.15], [-.27, -.15], [1.33, -.15], [1.87, -.15], [-1.87, 1.1], [-1.33, 1.1], [.27, 1.1], [1.33, 1.1], [1.87, 1.1]];
  spots.forEach(([x, z], i) => { const P = stand(t, 20 + i, { face: face(t, 20 + i, laugh ? { happy: 1, open: .6 + Math.sin(t * 12 + i) * .2, smile: 1 } : { smile: .3, lookX: (i % 3 - 1) * .4 }) }); if (laugh) { P.bob += Math.abs(Math.sin(t * 10 + i)) * 10; P.headTilt += Math.sin(t * 9 + i) * .1; } o['kid' + (i + 4)] = { x, z, sitY: .44, yaw: PI, P }; }); return o; };
const clHero = t => { const P = stand(t, 1, { face: face(t, 1, { smile: .4, lookX: .6 }) }); if (t > 151 && t < 157.8) P.face = face(t, 1, { smile: .8, squint: .4, lookX: 1 }); if (t > 157.8 && t < 167) P.face = face(t, 1, { wide: .7, smile: -.1, open: .2 }); if (t > 167.3) P.face = face(t, 1, { happy: 1, open: .5, smile: 1 }); return { x: .27, z: -.15, sitY: .44, yaw: PI, P }; };
const clInes = t => { const P = stand(t, 8, { face: face(t, 8, { smile: .3, lookY: -.3 }) }); if (t > 169.6) { P.face = face(t, 8, { happy: 1, open: .5, smile: 1 }); P.bob += Math.abs(Math.sin(t * 11)) * 8; } return { x: -.27, z: 1.1, sitY: .44, yaw: PI, P }; };
const clShadow = t => { const P = stand(t, 2, { face: face(t, 2, { smile: .3, squint: .3 }) }); let x = 3.35, z = .9, yaw = -PI / 2 + .3;
  if (t < 151.1) { P.lean = .08; P.armL = [.5, -2.0]; P.headTilt += .15; P.face = face(t, 2, { lid: 1, squint: .7, smile: -.2, lookY: -.5 }); x = 1.85; z = -.15; return { x, z, sitY: .44, yaw: PI, P }; }
  // китайские тени руками
  const pose = t < 154.4 ? 0 : t < 155.5 ? 1 : 2; const w = Math.sin(t * 6) * .1;
  P.armL = [[1.6, -.9], [1.9, -.4], [1.5, -.2]][pose].map((v, i) => v + (i ? w : 0)); P.armR = [[1.6, -.6], [1.8, -.8], [1.9, .1]][pose].map(v => v + w); P.armL.open = pose > 0; P.armR.open = true; P.face = face(t, 2, { smile: .9, squint: .5, lookX: 1 });
  if (t >= 157.8) { const f = outBack(seg(t, 157.9, 158.2)); P.armL = [.02, 0]; P.armR = [.02, 0]; P.face = face(t, 2, { smile: 0, blink: 0, wide: .3 }); P.bob = 6 * f; P.lean = 0; P.headTilt = 0; P.headDX = 0; }
  if (t >= 167.3) { P.face = face(t, 2, { happy: 1, smile: 1, open: .5 }); }
  return { x, z, yaw, P }; };
const pupDraw = (S0, t) => { const c = S0.pupC, g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); if (t < 153.4 || t > 157.9) { S0.pup.visible = false; return; } S0.pup.visible = true; g.fillStyle = 'rgba(40,30,80,.72)'; const w = Math.sin(t * 6) * 6;
  const pose = t < 154.4 ? 0 : t < 155.5 ? 1 : 2; g.save(); g.translate(256, 210);
  if (pose === 0 || pose === 2) { const rx = pose === 2 ? -110 + seg(t, 155.6, 157.2) * 60 : 0; g.save(); g.translate(rx, 0); g.beginPath(); g.ellipse(0, 30, 70, 46, 0, 0, 7); g.fill(); g.beginPath(); g.arc(60, -10, 34, 0, 7); g.fill(); g.beginPath(); g.ellipse(50, -80, 12, 44 + w, -.2, 0, 7); g.fill(); g.beginPath(); g.ellipse(76, -76, 12, 40 - w, .25, 0, 7); g.fill(); g.restore(); }
  if (pose === 1) { g.beginPath(); g.ellipse(0, 30, 80, 44, 0, 0, 7); g.fill(); g.beginPath(); g.arc(70, -30, 34, 0, 7); g.fill(); g.beginPath(); g.moveTo(96, -36); g.lineTo(150, -24 + w); g.lineTo(98, -14); g.fill(); g.beginPath(); g.moveTo(-70, 20); g.lineTo(-120, -10); g.lineTo(-76, 44); g.fill(); }
  if (pose === 2) { const open = (Math.sin(t * 8) * .5 + .5) * .5 + .2; g.save(); g.translate(110, -10); g.beginPath(); g.ellipse(0, 40, 80, 60, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-40, 0); g.lineTo(-150, -40 - open * 60); g.lineTo(-150, -30); g.lineTo(-40, 30); g.fill(); g.beginPath(); g.moveTo(-40, 30); g.lineTo(-150, 30 + open * 50); g.lineTo(-150, 40); g.lineTo(-40, 50); g.fill(); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-60 + i * 30, -10); g.lineTo(-45 + i * 30, -40); g.lineTo(-30 + i * 30, -10); g.fill(); } g.fillRect(-30, 90, 20, 50); g.fillRect(30, 90, 20, 50); g.beginPath(); g.moveTo(70, 40); g.lineTo(150, 80); g.lineTo(60, 80); g.fill(); g.restore(); }
  g.restore(); S0.pupT.needsUpdate = true; };
const clAct = t => ({ prof: prof(t), profShadow: profSh(t), hero: clHero(t), ines: clInes(t), shadow: clShadow(t), ...clKids(t) });
const clTick = (t, ctx) => pupDraw(ctx.S, t);
const CL = (t0, cam, o = {}) => shot(t0, 'class', cam, clAct, { tick: clTick, ...o });
const pupHud = (g, t, W, H) => { const words = [[153.54, 'UN LAPIN'], [154.4, 'UN CANARD'], [155.52, 'UN DINOSAURE !']]; for (const [tt, s] of words) { const a = outBack(seg(t, tt, tt + .25)) * (1 - seg(t, tt + .85, tt + 1.0)); if (a > 0) { g.save(); g.translate(W * .5, H * .13); g.scale(a, a); g.font = 'bold 60px "Arial Black"'; g.textAlign = 'center'; g.lineWidth = 10; g.strokeStyle = '#211a5a'; g.strokeText(s, 0, 0); g.fillStyle = '#fff'; g.fillText(s, 0, 0); g.restore(); } } };
CL(144.4, dolly([2.8, 2.2, 3.4], [-.2, 1.2, -1.5], [2.3, 2.0, 2.9], [-.1, 1.2, -1.6], 40), { fadeIn: .4 });
CL(147.6, dolly([-1.0, 1.4, -.6], [.4, 1.45, -2.9], [-.8, 1.38, -.8], [.4, 1.45, -2.9], 36));
CL(149.6, dolly([2.6, 1.0, .6], [1.85, .85, -.15], [2.45, .98, .5], [1.85, .85, -.15], 32));
CL(151.1, dolly([1.6, 1.5, 2.8], [3.6, 1.3, .5], [1.75, 1.45, 2.5], [3.65, 1.3, .5], 38), { hud: pupHud });
CL(157.7, dolly([-.6, 1.5, 2.6], [1.6, 1.1, -1.2], [-.4, 1.45, 2.3], [1.6, 1.1, -1.2], 38));
CL(159.6, dolly([2.3, 1.3, 2.4], [3.35, 1.0, .9], [2.4, 1.28, 2.2], [3.35, 1.0, .9], 32));
CL(163.1, dolly([.5, 1.4, -1.0], [.45, 1.3, -3.3], [.48, 1.38, -1.3], [.45, 1.3, -3.3], 38));
CL(167.2, dolly([.3, 2.0, -2.2], [0, .9, .6], [.3, 1.9, -1.9], [0, .9, .6], 42), { fadeOut: .4 });

// ================= НОЭ 170.8–202.8
const noeN = t => { let P = stand(t, 13, { face: face(t, 13, { smile: -.3, browIn: .7, lookY: -.6 }) }); P.armL = [.4, -1.0]; P.armR = [.4, -1.0];
  if (t < 180.4) return { x: -.5, z: -.7, yaw: .4, P: merge(P, { lean: .1, face: face(t, 13, { smile: -.5, browIn: 1, lookY: -1, open: .1 }) }) };
  if (t < 184.4) { P.face = face(t, 13, { wide: .6, browIn: 1, smile: -.4, lookX: -.6 }); P.armL = [.5, -2.0]; P.armR = [.5, -2.0]; return { x: -1.4, z: -.8, sitY: .45, yaw: .3, P }; }
  const knock = (a) => t > a && t < a + 1.2 ? Math.abs(Math.sin((t - a) * 8 * PI / 3)) : 0; const k = Math.max(knock(186.6), knock(197.1));
  P.armR = [1.6 - k * .25, -.5 + k * .3]; P.armR.open = false; P.face = face(t, 13, { browIn: .6, smile: t > 199.7 ? .5 : -.1, lookX: -1 }); return { x: -1.55, z: -1.3, sitY: .45, yaw: -PI / 2 + .2, P }; };
const noeHero = t => { const P = stand(t, 1, { face: face(t, 1, { smile: .2, browIn: .3, lookX: -1 }) }); if (t > 176 && t < 184) { P.armR = [1.0, -1.2]; P.holdR = { k: 'mug', col: '#fff2a8', steam: false }; } return { x: .5, z: -.7, yaw: -1.0, P }; };
const noeTick = (t, ctx) => { const S0 = ctx.S; S0.halves.forEach(h => h.visible = true); };
const NO = (t0, cam, o = {}) => shot(t0, 'noe', cam, t => ({ noe: noeN(t), hero: t < 184.4 ? noeHero(t) : null }), { tick: noeTick, ...o });
NO(170.8, dolly([1.6, 1.5, 2.2], [-.5, .6, -1.0], [1.3, 1.4, 1.9], [-.5, .6, -1.0], 38), { fadeIn: .5 });
NO(173.4, dolly([.2, .55, -.3], [-.2, .12, -1.1], [.15, .5, -.45], [-.2, .12, -1.1], 30, 28));
NO(178.9, dolly([.6, 1.15, .9], [-.5, .8, -.7], [.5, 1.1, .7], [-.5, .8, -.7], 32));
NO(181.6, dolly([-.2, 1.0, .5], [-1.4, .9, -.8], [-.3, .98, .3], [-1.4, .9, -.8], 32));
NO(184.4, dolly([.0, 1.1, .6], [-1.6, .9, -1.3], [-.2, 1.05, .4], [-1.6, .9, -1.3], 34), { hud: (g, t, W, H) => { [186.7, 187.1, 187.5].forEach((tt, i) => sfxWord(g, W, H, t, tt, 'TOC', .2 + i * .17, .25 + i * .07, '#ffd23a', 70)); } });
// ответ героя (его комната, ночь)
const hHero = t => { const knock = (a) => t > a && t < a + 1.2 ? Math.abs(Math.sin((t - a) * 8 * PI / 3)) : 0; const k = Math.max(knock(190.6), knock(200.0)); const P = stand(t, 1, { armR: [1.6 - k * .25, -.5 + k * .3], face: face(t, 1, { smile: .7, lookX: 1 }) }); return { x: -1.62, z: -1.55, sitY: .6, yaw: .9, P }; };
shot(190.0, 'bedroomN', dolly([.3, 1.1, .2], [-1.4, .95, -1.7], [.15, 1.08, 0], [-1.4, .95, -1.7], 34), t => ({ hero: hHero(t) }), { hud: (g, t, W, H) => { [190.7, 191.1, 191.5].forEach((tt, i) => sfxWord(g, W, H, t, tt, 'TOC', .5 + i * .17, .25 + i * .07, '#9af0ff', 70)); } });
NO(195.0, dolly([1.2, 1.6, 1.8], [-1.0, .7, -1.2], [1.0, 1.5, 1.6], [-1.0, .7, -1.2], 38), { lightN: 1, hud: (g, t, W, H) => { [197.2, 197.75, 198.3].forEach((tt, i) => sfxWord(g, W, H, t, tt, 'TOC', .2 + i * .17, .25, '#ffd23a', 66)); } });
shot(199.6, 'bedroomN', dolly([.4, 1.15, .4], [-1.4, .95, -1.7], [.25, 1.1, .2], [-1.4, .95, -1.7], 34), t => ({ hero: hHero(t) }), { fadeOut: .4, hud: (g, t, W, H) => { [200.1, 200.9, 201.7].forEach((tt, i) => sfxWord(g, W, H, t, tt, 'TOC', .5 + i * .17, .25, '#9af0ff', 66)); } });

// ================= МАРДИ: прыжки с огня на огонь 202.8–213.7
const jumpSh = t => { const pts = [[-10, .2, 4.6], [-6.5, 1.0, -5.3], [-2.0, 1.0, -5.3], [5.5, .8, -1.5], [9.5, .2, 4.6]]; const tt = [203.8, 206.6, 209.0, 211.1, 213.0, 213.7];
  let i = 0; while (i < 3 && t > tt[i + 1]) i++; const h = hop(t, pts[i], pts[i + 1], tt[i] + .3, tt[i + 1], 1.2); const air = h.u > 0 && h.u < 1;
  const P = stand(t, 2, air ? { armL: [2.6, .2], armR: [2.6, .2], legL: .6, legR: -.5, legLLift: 60, face: face(t, 2, { happy: 1, smile: 1 }) } : { face: face(t, 2, { smile: .9, squint: .4 }) });
  return { x: h.x, y: h.y, z: h.z, yaw: Math.atan2(pts[i + 1][0] - pts[i][0], pts[i + 1][2] - pts[i][2]), P, blob: !air }; };
shot(202.8, 'street', (t, u) => { const s = jumpSh(t); return { p: [s.x - 2.5, 2.4, 9.5], l: [s.x + 1.5, 1.4, 0], fov: 42 }; }, t => ({ shadow: jumpSh(t) }), { tick: (t, ctx) => { ctx.S.night(false); ctx.S.bus.g.visible = false; ctx.S.vitrines.forEach(v => v.material.emissiveIntensity = .5); }, hud: (g, t, W, H) => dayCard(g, W, H, t, 202.85, 'MARDI') });

// ================= БУТЕРБРОД 213.7–243
const kE = t => { const sp = say(t, 220.62, 221.9); let P = merge(stand(t, 1), talk(t, sp, 1)); P.face = face(t, 1, { smile: .3, lookX: -.5, open: sp }); if (t > 219.3) { P.armR = open([1.4, -.4]); P.holdR = t < 222.4 ? { k: 'sandwich' } : null; } return { x: 1.2, z: .95, yaw: -1.3, P, pull: .45 }; };
const kEs = t => { const P = stand(t, 2, { face: face(t, 2, { smile: .7, lookX: 1 }) }); P.armL = t > 222.3 ? [1.4, -.4] : [.2, -.2]; P.holdL = t > 222.4 ? { k: 'sandwich' } : null; if (t > 222.4) P.armL = [.6, -1.6]; const x = t < 223 ? .4 : lerp(.4, -1.8, sm(seg(t, 223, 224))); return { x, z: .95, yaw: t < 223 ? 1.3 : -PI / 2, P }; };
shot(213.7, 'kitchenE', dolly([-.7, 1.1, 1.4], [.3, .82, .35], [-.55, 1.05, 1.2], [.3, .82, .35], 32), t => ({}), { fadeIn: .4, tick: (t, ctx) => { ctx.S.steam(t, ctx.cam); } });
// вставка-карта: дом → депо
shot(216.8, 'kitchenE', still([0, 1.5, 2], [0, 1, 0]), t => ({}), { hud: (g, t, W, H) => { g.fillStyle = '#ffe7b8'; g.fillRect(0, 0, W, H); g.save(); g.strokeStyle = '#e8c890'; g.lineWidth = 30; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(0, 120 + i * 130); g.lineTo(W, 60 + i * 140); g.stroke(); g.beginPath(); g.moveTo(140 + i * 250, 0); g.lineTo(220 + i * 240, H); g.stroke(); }
  const u = seg(t, 217.0, 218.8); g.setLineDash([26, 20]); g.strokeStyle = '#e83a3a'; g.lineWidth = 12; g.beginPath(); g.moveTo(W * .18, H * .7); for (let k = 0; k <= 40 * u; k++) { const s = k / 40; g.lineTo(W * (.18 + s * .64), H * (.7 - s * .42) + Math.sin(s * 9) * 60); } g.stroke(); g.setLineDash([]);
  const pin = (x, y, s, c) => { g.fillStyle = c; g.strokeStyle = '#211a5a'; g.lineWidth = 6; g.beginPath(); g.arc(x, y - 60, 40, PI, 0); g.lineTo(x, y); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#211a5a'; g.font = 'bold 44px "Arial Black"'; g.textAlign = 'center'; g.fillText(s, x, y + 60); };
  pin(W * .18, H * .7, 'MAISON', '#3a8ae0'); pin(W * .82, H * .28, 'DÉPÔT', '#ffc21a'); g.restore(); } });
shot(219.3, 'kitchenE', dolly([1.0, 1.25, 2.7], [.7, 1.0, .8], [.95, 1.22, 2.45], [.7, 1.0, .8], 34), t => ({ hero: kE(t), shadow: kEs(t) }), { tick: (t, ctx) => { ctx.S.sand.visible = t < 219.4; ctx.S.steam(t, ctx.cam); } });
// полёт по фонарям ночью
const LMP = [[-21, 3.5, 2.8], [-15, 3.5, 2.8], [-9, 3.5, 2.8], [-3, 3.5, 2.8], [3, 3.5, 2.8], [9, 3.5, 2.8], [15, 3.5, 2.8], [21, 3.5, 2.8]];
const flySh = t => { const tt = [224.1, 226.1, 227.4, 228.7, 230.0, 231.3, 232.6, 233.9]; let i = 0; while (i < 6 && t > tt[i + 1]) i++; const h = hop(t, LMP[i], LMP[i + 1], tt[i] + .25, tt[i + 1], -1.6 * 0 + 1.4); const air = h.u > 0 && h.u < 1;
  const swing = Math.sin(h.u * PI); const P = stand(t, 2, air ? { armR: [2.9, .1], armL: [1.4, -1.3], legL: .5 + swing * .3, legR: -.3, holdL: { k: 'sandwich' }, face: face(t, 2, { happy: 1, smile: 1, open: .4 }) } : { armL: [1.0, -1.4], holdL: { k: 'sandwich' }, face: face(t, 2, { smile: .9 }) });
  return { x: h.x, y: h.y - 1.0, z: h.z, yaw: PI / 2, P, blob: false }; };
const nightTick = (t, ctx) => { ctx.S.night(true); ctx.S.bus.g.visible = false; };
shot(222.3, 'street', dolly([-23, 1.6, 9], [-20, 3.0, 2.8], [-22, 1.8, 8.5], [-19, 3.0, 2.8], 40), t => ({ shadow: t > 223.9 ? flySh(t) : { x: -21.5, z: 4.3, yaw: PI / 2, P: stand(t, 2, { armL: [1.0, -1.4], holdL: { k: 'sandwich' } }) } }), { light: 'lightNight', tick: nightTick, fadeIn: .3 });
shot(225.2, 'street', (t, u) => { const s = flySh(t); return { p: [s.x - 3.0, 2.2, 10.5], l: [s.x + 1.5, 2.6, 2.8], fov: 40 }; }, t => ({ shadow: flySh(t) }), { light: 'lightNight', tick: nightTick, hud: (g, t, W, H) => { if (t > 231.5 && t < 234) bubble(g, W * .3, H * .2, 520, 100, 'COMME TARZAN !', { s: outBack(seg(t, 231.6, 232)) * (1 - seg(t, 233.6, 234)), col: '#e83a3a' }); } });
// депо
const dpDad = t => { const u = seg(t, 235.0, 236.0); const P = stand(t, 3, { face: face(t, 3, { wide: u * .7, open: u * .3, brow: u, smile: t > 238.5 ? .9 : .2, lookY: -.5 }) }); if (t > 236) { P.armR = [1.4, -1.2]; P.holdR = { k: 'sandwich' }; } if (t > 238.5) P.face.squint = .5; return { x: 3.2, z: -1.0, yaw: -PI / 2 + .3, P }; };
shot(234.4, 'depot', dolly([7, 2.2, 4.5], [2.5, 1.2, -2], [5.8, 2.0, 3.6], [2.6, 1.2, -2], 40), t => ({ dad: dpDad(t) }), { fadeIn: .3 });
shot(237.6, 'depot', dolly([4.6, 1.75, .6], [3.2, 1.45, -1.0], [4.4, 1.72, .4], [3.2, 1.45, -1.0], 34), t => ({ dad: dpDad(t) }), { fadeOut: .5, hud: (g, t, W, H) => { const a = outBack(seg(t, 237.8, 238.3)) * (1 - seg(t, 242.4, 242.9)); if (a <= 0) return; g.save(); g.translate(W * .3, H * .55); g.scale(a, a); g.rotate(-.06); g.fillStyle = '#fff8d0'; g.strokeStyle = '#211a5a'; g.lineWidth = 6; g.beginPath(); g.roundRect(-300, -150, 600, 300, 14); g.fill(); g.stroke();
  g.fillStyle = '#2a3a8a'; g.font = 'bold 52px "Comic Sans MS", cursive'; g.textAlign = 'center'; g.fillText('Bon appétit, papa !', 0, -50); const n = seg(t, 240.2, 241.6); if (n > 0) { g.globalAlpha = n; g.font = '40px "Comic Sans MS", cursive'; g.fillText('Signé : ton ombre préférée', 0, 30); g.fillStyle = '#e83a5a'; g.font = '60px Arial'; g.fillText('♥', 0, 110); } g.restore(); } });

export const story = { sets, shots: S, start: 90.6, end: 243.2, setAmp: f => { AMP = f; }, cast: { profShadow: [shadowOf(CHARS.prof), 1.72, { opacity: .6 }] } };
