// Часть 3 (243–320.3 с): футбол на стадионе (крошечная тень в полдень, длинная тень-вратарь в 17 ч),
// представление теней у Ноэ, вопрос «она может остаться?», ночь без «тук-тук-тук».
import * as THREE from 'three';
import { buildStadium } from './sets_c.js';
import { buildNoeRoom } from './sets_b.js';
import { buildBedroom } from './sets_a.js';
import { flashlight } from './props.js';
import { dolly, follow, orbit, still, bubble, bigNum } from './film.js';
import { PI, stand, face, walker, hop, speak, dayCard, sfxWord, K, open, blink, idle, walk, talk, merge, path, io, sm, seg, lerp, cl, outBack, outQ } from './common.js';

let AMP = () => 0; const say = (t, a, b) => speak(AMP, t, a, b);
const sets = {
  stadium: buildStadium,
  noeW: () => { const S = buildNoeRoom(); S.light = S.lightWarm; S.halves.forEach(h => h.visible = false);
    const c = document.createElement('canvas'); c.width = 640; c.height = 400; const tx = new THREE.CanvasTexture(c); S.showC = c; S.showT = tx;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.2), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false })); m.position.set(2.28, 1.45, -.5); m.rotation.y = -PI / 2; S.root.add(m); S.show = m;
    const fl = flashlight(S.root); fl.position.set(-.48, .49, -1.58); fl.rotation.set(0, .3, PI / 2); S.flash = fl; return S; },
  bedroomN: () => { const S = buildBedroom(); S.light = { bg: 0x101430, sunI: .6, sunC: 0x8a9ae8, sunPos: [1.4, 3.2, -5.4], hemi: [0x4a5ab0, 0x2a2030, .35], key: .15, keyC: 0x8a9ae0, lamp: { pos: [-.82, .95, -2.0], col: 0xffc070, i: 2.6, d: 4 }, exposure: 1.0, tint: 0xc0bce0, env: .1 }; return S; },
};
const S = []; const shot = (t0, set, cam, act, o = {}) => S.push({ t0, set, cam, act, ...o });

// ================= СТАДИОН
// игроки: команда героя (красные кепки/майки детей kid0..4) и команда Инес (kid5..9)
const team = (t, i, cx, cz, R, sp) => { const a = t * sp + i * 1.7, x = cx + Math.cos(a) * R + Math.sin(a * .6 + i) * 1.4, z = cz + Math.sin(a) * R * .7; const x2 = cx + Math.cos(a + .05) * R + Math.sin((a + .05) * .6 + i) * 1.4, z2 = cz + Math.sin(a + .05) * R * .7;
  const P = merge(idle(t, 30 + i, .3), walk(t, 2.6, 1, .9)); P.face = face(t, 30 + i, { smile: .7, open: .3 }); return { x, z, yaw: Math.atan2(x2 - x, z2 - z), P }; };
const playAll = (t, skip = []) => { const o = {}; for (let i = 0; i < 10; i++) if (!skip.includes(i)) o['kid' + i] = team(t, i, i < 5 ? -3 : 3, (i % 5 - 2) * 1.5, 3 + (i % 3), .5 + (i % 4) * .08); return o; };
const ballAt = (t) => { if (t < 262) { const a = t * .9; return [Math.cos(a) * 4 + Math.sin(t * 1.7) * 2, .11 + Math.abs(Math.sin(t * 4)) * .3, Math.sin(a * 1.3) * 3]; }
  if (t < 264.0) return [8.6, .11, .8];
  if (t < 267.6) { const u = seg(t, 264.0, 267.6), e = outQ(u); return [lerp(8.6, 14.6, e), .11 + Math.sin(u * PI * .95) * 2.2 + u * .1, lerp(.8, -2.0, e)]; }
  if (t < 269.5) { const u = seg(t, 267.6, 269.5); return [lerp(14.6, 11.0, outQ(u)), .11 + Math.abs(Math.sin(u * PI * 2.5)) * 1.2 * (1 - u), lerp(-2.0, .3, u)]; }
  return [11.0, .11, .3]; };
const stTick = (t, ctx) => { const b = ballAt(t); ctx.S.ball.position.set(...b); ctx.S.ball.rotation.z = -t * 6; ctx.S.fans.forEach((f, i) => f.position.y = .5 + (i % 4) * .45 + Math.abs(Math.sin(t * 7 + i)) * (t > 267.6 && t < 270 ? .15 : .03)); ctx.S.setScore(t > 267.6 ? 'ARRÊT !' : '0 - 0'); };

// полдень: тень-«блинчик» под ногами
const noonHero = t => { const P = stand(t, 1, { face: face(t, 1, { smile: .6, lookY: -.8 }) }); return { x: -9, z: 5, yaw: -.4, P }; };
const noonSh = t => { const sc = .32 + Math.sin(t * 2) * .01; return { x: -9, z: 5.02, yaw: -.4, flat: 1, scale: sc, P: stand(t, 2, { armL: [.4 + Math.sin(t * 3) * .2, -.2], face: face(t, 2, { smile: .8 }) }), blob: false, cast: false }; };
// 17 ч: тень вытягивается
const lateGrow = t => sm(seg(t, 256.0, 261.0));
const lateHero = t => { const P = stand(t, 1, { face: face(t, 1, { smile: .4 + lateGrow(t) * .5, wide: lateGrow(t) * .4, lookY: -.3 }) }); return { x: 2, z: 0, yaw: PI / 2 + .3, P }; };
const lateSh = t => { const g = lateGrow(t); return { x: 2, z: 0, yaw: PI / 2 + .3, flat: 1, fy: -PI / 2 + .1, scale: 1 + g * 6, P: stand(t, 2, { armL: [.3 + g * 2.4, -.2], armR: [.3 + g * 2.4, -.2], face: face(t, 2, { smile: .9 }) }), blob: false, cast: false }; };
// тень-вратарь
const keeper = t => { let flat = 1, sc = 4.2, arm = [.5, -.3], x = 9.0, z = -.4, yaw = PI / 2;
  if (t > 266.6) { const u = outBack(seg(t, 266.7, 267.4)); flat = 1 - u * .82; sc = 3.6; x = 13.2; z = -1.2; arm = [lerp(.5, 2.95, u), .15]; }
  if (t > 268.5) { flat = .18 + sm(seg(t, 268.5, 269.4)) * .82; }
  return { x, z, yaw: t > 266.6 ? -PI / 2 + .4 : yaw, flat, fy: t > 266.6 ? null : -PI / 2, scale: sc, alpha: .9, P: stand(t, 2, { armR: arm, armL: t > 266.6 ? [lerp(.4, 2.2, seg(t, 266.7, 267.3)), .4] : [.4, -.3], face: face(t, 2, { smile: .8, squint: .4 }) }), blob: false, cast: false }; };
const inesKick = t => { let P = stand(t, 8, { face: face(t, 8, { browIn: .8, smile: .2, lookX: 1 }) }); let x = 7.2, z = 1.2;
  if (t < 263.6) { const w = walker(t, [[5.5, 1.6], [8.2, .95]], 262.7, 263.8, 8, 2.8, { run: 1 }); w.P.face = P.face; return w; }
  const k = seg(t, 263.6, 264.2); P.legR = lerp(-.6, 1.4, outBack(k)); P.legRLift = 40; P.armL = open([1.6, .3]); P.armR = [.9, .4]; P.lean = -.12 * k; P.face = face(t, 8, { browIn: 1, open: .4, squint: .5 });
  if (t > 267.6) { P = stand(t, 8, { face: face(t, 8, { wide: 1, open: .5, brow: 1 }) }); }
  return { x: 8.2, z: .95, yaw: PI / 2 - .3, P }; };
const ST = (t0, cam, act, o = {}) => shot(t0, 'stadium', cam, act, { tick: stTick, ...o });
ST(243.0, dolly([-20, 9, 18], [0, 0, 0], [-14, 7, 15], [2, 0, 0], 40), t => ({ ...playAll(t), hero: team(t, 11, -2, 0, 2.5, .55), ines: team(t, 12, 3, 0, 2.5, .6) }), { fadeIn: .4, hud: (g, t, W, H) => dayCard(g, W, H, t, 243.3, 'MERCREDI') });
ST(248.3, dolly([-7.2, 2.2, 7.6], [-9, .3, 5], [-7.6, 2.6, 6.8], [-9, .1, 5], 36), t => ({ hero: noonHero(t), shadow: noonSh(t), ...playAll(t, [0, 1, 2]) }), { hud: (g, t, W, H) => { bigNum(g, W, H, '12:00', 'LE SOLEIL TOUT EN HAUT', outBack(seg(t, 248.5, 249)) * (1 - seg(t, 252.8, 253.3))); } });
ST(253.9, dolly([.5, 2.4, 4.5], [3, .5, 0], [3.0, 6.0, 8.5], [6.5, 0, -.5], 44), t => ({ hero: lateHero(t), shadow: lateSh(t), ...playAll(t, [5, 6, 7, 8, 9]) }), { light: 'lightLate', hud: (g, t, W, H) => { bigNum(g, W, H, '17:00', 'LE SOLEIL DESCEND', outBack(seg(t, 254.1, 254.6)) * (1 - seg(t, 257.4, 257.9))); if (t > 259) bubble(g, W * .66, H * .78, 380, 90, '10 MÈTRES !', { s: outBack(seg(t, 259.2, 259.6)), col: '#e83a3a' }); } });
ST(260.96, dolly([8.5, 4.5, 7.5], [11.5, 0, -.4], [9.5, 4.8, 7.2], [12, 0, -.4], 42), t => ({ shadow: keeper(t), hero: { x: 5.2, z: 1.8, yaw: PI / 2, P: stand(t, 1, { armR: open([1.4, -.4]), face: face(t, 1, { smile: .9, squint: .4 }) }) }, ines: { x: 6.5, z: 1.4, yaw: PI / 2, P: stand(t, 8, { face: face(t, 8, { browIn: .6, lookX: 1 }) }) } }), { light: 'lightLate' });
ST(262.7, dolly([7.0, 1.1, 4.2], [9.5, .9, .2], [6.6, 1.15, 4.0], [10.5, .9, -.2], 36), t => ({ ines: inesKick(t), shadow: keeper(t) }), { light: 'lightLate', hud: (g, t, W, H) => sfxWord(g, W, H, t, 264.0, 'BOUM !', .62, .3, '#ffd23a', 90) });
ST(264.7, dolly([8.6, .8, 4.6], [14.0, 2.0, -1.3], [9.0, .85, 4.4], [14.0, 2.2, -1.3], 58), t => ({ shadow: keeper(t), ines: inesKick(t) }), { light: 'lightLate', shake: (t) => t > 267.5 && t < 267.9 ? .03 : 0, hud: (g, t, W, H) => sfxWord(g, W, H, t, 267.6, 'STOP !', .3, .78, '#b89aff', 110) });
ST(269.6, dolly([9.9, 1.3, -.4], [8.2, 1.0, .95], [9.8, 1.28, -.3], [8.2, 1.0, .95], 32), t => { const sp = say(t, 269.7, 271.7); const P = merge(stand(t, 8), talk(t, sp, 8)); P.armL = open([1.4, -.6]); P.armR = open([1.4, -.6]); P.face = face(t, 8, { open: sp, browIn: .3, brow: .8, lookX: Math.sin(t * 2.2) }); P.headTilt += Math.sin(t * 2.2) * .1; return { ines: { x: 8.2, z: .95, yaw: PI / 2 + .6, P }, kid6: { x: 9.2, z: 1.6, yaw: 0, P: stand(t, 36, { face: face(t, 36, { wide: .6 }) }) } }; }, { light: 'lightLate' });
const hero272 = t => { const sp = say(t, 273.3, 275.2); const P = merge(stand(t, 1), talk(t, sp, 1)); P.armR = t > 272.2 ? open([.9, .6]) : [.2, -.2]; P.face = face(t, 1, { open: sp, smile: .8, squint: .5, lookX: -.4 }); return { x: 6.0, z: 1.5, yaw: PI / 2 - .4, P }; };
const shy = t => { const P = stand(t, 2, { face: face(t, 2, { smile: .5, lookX: -1, squint: .2 }) }); if (t > 274.2) { P.armL = [2.0, -1.4]; P.armR = [2.0, -1.4]; P.headTilt = .2; P.face = face(t, 2, { smile: .7, lid: .6 }); } else P.armR = open([2.6 + Math.sin(t * 9) * .2, .2]); return { x: 6.0, z: 1.52, yaw: PI / 2 - .4, flat: 1, scale: 2.2, P, blob: false, cast: false }; };
ST(272.0, dolly([3.6, 3.4, 4.4], [6.4, .4, .4], [3.8, 3.6, 4.2], [6.5, .3, .2], 40), t => ({ hero: hero272(t), shadow: shy(t), ines: { x: 8.2, z: .95, yaw: -PI / 2, P: stand(t, 8, { face: face(t, 8, { wide: .5, lookY: -.8 }) }) } }), { light: 'lightLate' });
const ines276 = t => { const w = walker(t, [[8.2, .95], [7.0, 1.3]], 275.6, 276.9, 8, 1.6); const sp = say(t, 279.3, 280.7); w.P = merge(w.P, talk(t, sp, 8)); w.P.face = face(t, 8, { open: sp, smile: t > 278 ? .7 : .1, squint: t > 278 ? .3 : 0, lookX: -1 }); if (t > 278) { w.P.armL = [.8, -1.6]; w.P.armR = [.8, -1.6]; w.P.headTilt -= .1; } return { ...w, yawStop: -PI / 2 }; };
ST(275.6, dolly([6.3, 1.25, 3.6], [6.5, 1.0, 1.3], [6.4, 1.22, 3.3], [6.5, 1.0, 1.3], 34), t => ({ ines: ines276(t), hero: { x: 6.0, z: 1.5, yaw: PI / 2, P: stand(t, 1, { face: face(t, 1, { smile: .5, lookX: 1 }) }) } }), { light: 'lightLate', fadeOut: .4 });

// ================= ЧЕТВЕРГ: спектакль теней у Ноэ
const showDraw = (S0, t) => { const c = S0.showC, g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); const on = t > 287 && t < 298.2; S0.show.visible = on; if (!on) return;
  g.fillStyle = 'rgba(30,20,70,.75)'; g.save(); g.translate(320, 230);
  if (t < 293.6) { // дракон пугается бабочек
    const back = seg(t, 291.6, 293.4); g.save(); g.translate(-40 - back * 80, 0); g.scale(1 - back * .15, 1 - back * .15);
    g.beginPath(); g.ellipse(0, 40, 110, 60, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(80, 20); g.quadraticCurveTo(140, -60, 170, -60); g.lineTo(200, -40); g.lineTo(170, -20); g.quadraticCurveTo(140, -10, 110, 40); g.fill();
    g.beginPath(); g.moveTo(-20, 0); g.lineTo(-90, -110 - Math.sin(t * 8) * 20); g.lineTo(-10, -40); g.lineTo(30, -120 + Math.sin(t * 8) * 20); g.lineTo(50, 0); g.fill();
    g.beginPath(); g.moveTo(-100, 40); g.quadraticCurveTo(-180, 60, -200, 0); g.lineTo(-180, 20); g.quadraticCurveTo(-150, 50, -100, 60); g.fill(); g.fillRect(-60, 90, 24, 50); g.fillRect(40, 90, 24, 50); g.restore();
    for (let i = 0; i < 3; i++) { const bx = 150 + Math.sin(t * 2 + i * 2) * 60 - seg(t, 291.6, 293.4) * 60, by = -100 + i * 50 + Math.cos(t * 3 + i) * 20, f = Math.abs(Math.sin(t * 14 + i)); g.save(); g.translate(bx, by); g.beginPath(); g.ellipse(-12 * f, 0, 14 * f + 2, 18, -.4, 0, 7); g.ellipse(12 * f, 0, 14 * f + 2, 18, .4, 0, 7); g.fill(); g.restore(); }
  } else { // кит на велосипеде
    const x = -140 + seg(t, 293.6, 298) * 280; g.save(); g.translate(x, 0); const wr = t * 6;
    for (const wx of [-80, 80]) { g.save(); g.translate(wx, 110); g.lineWidth = 10; g.strokeStyle = 'rgba(30,20,70,.75)'; g.beginPath(); g.arc(0, 0, 46, 0, 7); g.stroke(); g.rotate(wr); g.lineWidth = 4; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-44, 0); g.lineTo(44, 0); g.stroke(); g.rotate(PI / 4); } g.restore(); }
    g.lineWidth = 10; g.strokeStyle = 'rgba(30,20,70,.75)'; g.beginPath(); g.moveTo(-80, 110); g.lineTo(0, 60); g.lineTo(80, 110); g.moveTo(0, 60); g.lineTo(60, 30); g.stroke();
    g.beginPath(); g.ellipse(0, -10, 130, 70, -.05, 0, 7); g.fill(); g.beginPath(); g.moveTo(-120, -20); g.lineTo(-200, -80 + Math.sin(t * 5) * 15); g.lineTo(-190, 20); g.fill();
    for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(90 + k * 6, -100 - k * 22, 7 + k * 2, 0, 7); g.fill(); } g.restore(); }
  g.restore(); S0.showT.needsUpdate = true; };
const showSh = t => { const sw = Math.sin(t * 5) * .15; const P = stand(t, 2, { armL: open([2.0 + sw, .2]), armR: open([1.8 - sw, .5]), face: face(t, 2, { smile: 1, squint: .5, lookX: 1 }) }); if (t > 291.6 && t < 293.4) { P.lean = -.15; P.face = face(t, 2, { wide: 1, open: .5, brow: 1 }); }
  if (t > 298.2) { P.armL = [.3, -.2]; P.armR = [.3, -.2]; P.face = face(t, 2, { smile: .3, lookX: -1 }); } return { x: 1.5, z: .8, yaw: PI / 2 + .5, P, blob: false }; };
const noeBed = t => { let P = stand(t, 13, { face: face(t, 13, { smile: .8, lookX: 1 }) }); P.armL = [.5, -2.0]; P.armR = [.5, -2.0];
  if (t > 295.4 && t < 298.2) { P.face = face(t, 13, { happy: 1, open: .6 + Math.sin(t * 14) * .2, smile: 1 }); P.bob += Math.abs(Math.sin(t * 12)) * 10; P.headTilt = Math.sin(t * 10) * .1; }
  const sp = say(t, 300.42, 302.44); if (t > 298.2) { P = merge(P, talk(t, sp, 13)); P.face = face(t, 13, { open: sp, smile: .2, brow: .6, wide: .3, lookX: 1, lookY: .3 }); }
  if (t > 311.4 && t < 314) { P.headTilt = Math.sin((t - 311.4) * 7) * .12 * (1 - seg(t, 312.3, 312.6)); P.face = face(t, 13, { smile: -.2, browIn: .6, lookY: -.6 }); }
  return { x: -1.4, z: -1.2, sitY: .45, yaw: .5, P }; };
const heroN = t => { const sp = say(t, 306.8, 310.94); let P = merge(stand(t, 1), talk(t, sp, 1)); P.face = face(t, 1, { open: sp, smile: t > 306.6 ? -.1 : .7, browIn: t > 302.8 ? .6 : 0, lookX: -1 }); if (t > 306.8) P.armR = open([1.2, -.6]); const hx = t < 298 ? -.55 : .4, hz = t < 298 ? -.2 : .2; return { x: hx, z: hz, yaw: t < 298 ? .9 : -1.3, P }; };
const noeAct = t => ({ noe: noeBed(t), shadow: showSh(t), hero: heroN(t) });
const NW = (t0, cam, o = {}) => shot(t0, 'noeW', cam, noeAct, { tick: (t, ctx) => showDraw(ctx.S, t), ...o });
NW(281.6, dolly([-.6, 1.8, 2.0], [.6, 1.0, -.8], [-.3, 1.7, 1.8], [.8, 1.0, -.8], 40), { fadeIn: .4, hud: (g, t, W, H) => dayCard(g, W, H, t, 281.8, 'JEUDI') });
NW(287.0, dolly([-1.0, 1.3, .9], [2.2, 1.3, -.4], [-.8, 1.3, .7], [2.2, 1.35, -.5], 38));
NW(295.4, dolly([.3, 1.1, .3], [-1.4, .85, -1.2], [.15, 1.08, .15], [-1.4, .85, -1.2], 34));
NW(298.2, dolly([-.3, 1.0, .1], [-1.4, .9, -1.2], [-.4, .98, 0], [-1.4, .9, -1.2], 30));
// лампа из меди — крупно, «правило №3»
NW(302.8, dolly([-.15, .72, -1.1], [-.48, .5, -1.58], [-.2, .7, -1.2], [-.48, .5, -1.58], 30), { hud: (g, t, W, H) => { const a = outBack(seg(t, 304.8, 305.2)) * (1 - seg(t, 306.3, 306.7)); if (a <= 0) return; g.save(); g.translate(W / 2, H * .14); g.scale(a, a); g.fillStyle = '#fff3d0'; g.strokeStyle = '#211a5a'; g.lineWidth = 7; g.beginPath(); g.roundRect(-430, -60, 860, 120, 20); g.fill(); g.stroke(); g.fillStyle = '#c0392b'; g.font = 'bold 50px "Arial Black"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RÈGLE N°3 : AVANT LE COUCHER', 0, 4); g.restore(); } });
NW(306.7, dolly([-.9, 1.15, .1], [.4, 1.05, .2], [-.8, 1.13, 0], [.4, 1.05, .2], 34));
NW(311.4, dolly([.1, 1.0, -.2], [-1.4, .9, -1.2], [0, .98, -.3], [-1.4, .9, -1.2], 30), { fadeOut: .3 });
// ночь: герой слушает у стены — тишина
shot(313.9, 'bedroomN', dolly([.2, 1.2, .3], [-1.5, 1.0, -1.7], [0, 1.15, .1], [-1.5, 1.0, -1.7], 34), t => ({ hero: { x: -1.62, z: -1.55, sitY: .6, yaw: .9, P: stand(t, 1, { lean: -.08, armR: [1.7, -.4], headTilt: -.15, face: face(t, 1, { lookX: 1, browIn: .7, smile: -.3 }) }) } }), { fadeIn: .3, hud: (g, t, W, H) => { const a = seg(t, 314.2, 314.6) * (1 - seg(t, 316.4, 316.8)); if (a > 0) { g.save(); g.globalAlpha = a; g.font = 'bold 64px "Arial Black"'; g.textAlign = 'center'; g.lineWidth = 10; g.strokeStyle = '#211a5a'; g.strokeText('. . .', W * .72, H * .3); g.fillStyle = '#9af0ff'; g.fillText('. . .', W * .72, H * .3); g.restore(); } } });
shot(316.8, 'noeW', dolly([.6, 1.6, .8], [-1.4, .7, -1.2], [.4, 1.5, .6], [-1.4, .7, -1.2], 38), t => ({ noe: { x: -1.4, z: -1.2, sitY: .45, yaw: .5, P: stand(t, 13, { lean: -.1, armL: [.5, -2.0], armR: [.5, -2.0], headTilt: .25, face: { blink: 1, smile: .1 } }) } }), { tick: (t, ctx) => showDraw(ctx.S, t), fadeOut: .6 });

export const story = { sets, shots: S, start: 243.0, end: 320.3, setAmp: f => { AMP = f; } };
