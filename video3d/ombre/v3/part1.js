// Часть 1 (0–90.6 с): хук, будильник, кухня, чердак и три правила, завтрак, призыв к комментариям.
import { buildBedroom, buildAttic } from './sets_a.js';
import { buildKitchen } from './kitchen5.js';
import { flashlight } from './props.js';
import { rbox, std, contact } from './mat.js';
import { dolly, follow, orbit, still, bubble, bigNum } from './film.js';
import { K, open, blink, idle, walk, talk, merge, path, io, sm, seg, lerp, cl, outBack, outQ } from './motion.js';

const PI = Math.PI;
const sets = {
  bedroom: buildBedroom,
  kitchen: () => { const S = buildKitchen(); S.light = { bg: 0xfbd98e, sunI: 5.2, sunC: 0xffdcaa, hemi: [0xfff2dc, 0xc08050, .62], key: .75, lamp: { pos: [0, 1.95, .4], col: 0xffd8a0, i: 2.5 }, exposure: .9 }; return S; },
  attic: () => { const S = buildAttic(); rbox(.42, .4, .36, .03, std(0xd8a868, { r: .9 }), .72, .2, -.55, S.root); contact(.7, .6, .72, -.55, S.root, .7);
    const f = flashlight(S.root); f.position.set(.83, .425, -.55); f.rotation.set(0, .5, PI / 2); S.flash = f; return S; },
};

// ---------- позы
const stand = (t, seed, o = {}) => merge(idle(t, seed), o);
const face = (t, seed, f = {}) => ({ blink: blink(t, seed), ...f });
function walker(t, pts, t0, t1, seed, rate = 1.8, extra = {}) { const p = path(t, pts, t0, t1); const base = p.moving ? merge(idle(t, seed, .3), walk(t, rate, p.k)) : idle(t, seed); return { x: p.x, z: p.z, yaw: p.moving ? p.yaw : (extra.yawStop ?? p.yaw), P: merge(base, extra.P || {}), moving: p.moving }; }

const S = []; const shot = (t0, set, cam, act, o = {}) => S.push({ t0, set, cam, act, ...o });

// =============== ХУК 0–3.0: тень отклеивается от пола рядом с героем
const hookAct = (t, c) => {
  const peel = outBack(seg(t, .35, 1.25)), turnH = sm(seg(t, 1.0, 1.4));
  const wave = t > 1.55 ? Math.sin((t - 1.55) * 10) : 0;
  return {
    hero: { x: .1, z: -.45, yaw: lerp(0, .9, turnH), P: stand(t, 1, { armL: K(t, [[1.1, [.12, -.12]], [1.4, [.5, -.6]]]), armR: K(t, [[1.1, [.12, -.12]], [1.4, [.4, -.4]]]), lean: -.04 * turnH, face: face(t, 1, { wide: turnH, open: turnH * .5, brow: turnH, smile: lerp(.4, -.2, turnH), lookX: turnH }) }) },
    shadow: { x: .72, z: -.25, yaw: lerp(0, -.6, sm(seg(t, 1.2, 1.6))), flat: 1 - peel, P: stand(t, 2, { armR: t > 1.55 ? open([2.6 + wave * .18, .25]) : K(t, [[.8, [.1, -.1]], [1.5, [.4, -.2]]]), face: face(t, 2, { smile: .8, happy: t > 1.6 ? 1 : 0 }) }) },
  };
};
shot(0, 'bedroom', dolly([.9, .9, 2.7], [.4, .75, -.6], [.6, 1.05, 1.55], [.45, .85, -.6], 40, 36), hookAct, { fadeIn: .3, hud: (g, t, W, H) => { const a = seg(t, .25, .55) * (1 - seg(t, 2.6, 2.95)); if (a > 0) { g.save(); g.globalAlpha = a; g.font = 'bold 66px "Arial Black", sans-serif'; g.textAlign = 'center'; g.lineWidth = 14; g.strokeStyle = '#211a5a'; g.strokeText('ET SI TON OMBRE…', W / 2, H * .13); g.fillStyle = '#ffffff'; g.fillText('ET SI TON OMBRE…', W / 2, H * .13); g.restore(); } } });

// =============== Будильник 3.0–15.4
const bedHero = (t) => {
  // 3.0–6.2 сонно тянется к будильнику; 6.9–10 рука зависла (тень выключила); 10.8+ смотрит, как тень уходит
  const reach = K(t, [[3.6, [.3, -1.2]], [4.6, [1.5, -.35]], [5.8, [1.75, -.15]], [6.9, [1.75, -.15]], [9.6, [1.7, -.2]], [10.4, [.4, -1.0]]]); reach.open = t > 4.4 && t < 10;
  const wake = seg(t, 7.2, 7.6);
  return { x: -1.62, z: -1.55, yaw: lerp(.3, .55, seg(t, 4.4, 5.4)), sitY: .6, P: merge(idle(t, 3, .6), { armR: reach, armL: [.2, -1.6], lean: lerp(.08, -.05, wake), headTilt: lerp(.15, 0, wake),
    face: face(t, 3, { lid: 0, squint: lerp(.9, 0, wake), blink: blink(t, 3) * (1 - wake), wide: wake * (t < 12 ? 1 : .6), brow: wake * .7, open: wake * (t < 10 ? .4 : .15), lookX: t > 10.8 ? lerp(.3, 1, seg(t, 12.5, 14.5)) : .8, smile: lerp(.1, -.2, wake) }) }) };
};
const bedShadow = (t) => {
  // стоит у тумбочки, выключает будильник, потягивается, зевает, уходит к двери
  if (t < 13.3) { const press = K(t, [[6.9, [.1, -.1]], [7.4, [1.2, -.5]], [7.75, [1.05, -.95]], [8.0, [1.15, -.6]], [8.8, [.2, -.2]]]);
    const str = seg(t, 10.8, 11.5), str2 = seg(t, 12.6, 13.2); const up = Math.max(0, sm(str) - sm(str2));
    const arms = up > 0 ? [lerp(.15, 2.9, up), lerp(-.1, .35, up)] : null;
    const yawn = sm(seg(t, 11.4, 11.8)) - sm(seg(t, 12.5, 12.9));
    return { x: -.5, z: -2.0, yaw: t < 9 ? -.9 : lerp(-.9, 0, sm(seg(t, 9, 9.6))), P: merge(idle(t, 4), { armR: arms || press, armL: arms ? arms.slice() : [.12, -.15], bob: up * 18, lean: -up * .05, headTilt: -yawn * .12, face: face(t, 4, { open: yawn * 1, blink: yawn > .3 ? 1 : blink(t, 4), smile: t < 9 ? .6 : .4, lookX: t < 9 ? -1 : 0 }) }) }; }
  const w = walker(t, [[-.5, -2.0], [.6, -.6], [2.35, 1.6], [2.9, 2.0]], 13.3, 15.4, 4, 1.9); return { x: w.x, z: w.z, yaw: w.yaw, P: merge(w.P, { face: face(t, 4, { smile: .5 }) }) };
};
const alarmTick = (S0) => (t, ctx) => { const S = ctx.S; const ring = t > 3.0 && t < 7.75; S.alarmBody.rotation.z = ring ? Math.sin(t * 70) * .08 : 0; S.alarmBody.position.y = .1 + (ring ? Math.abs(Math.sin(t * 35)) * .008 : 0); S.hammer.position.x = ring ? Math.sin(t * 90) * .05 : 0; };
const bedAct = t => ({ hero: bedHero(t), shadow: bedShadow(t) });
shot(3.0, 'bedroom', dolly([-.55, .78, -1.45], [-.98, .66, -2.02], [-.65, .74, -1.6], [-.98, .66, -2.02], 30, 28), bedAct, { tick: alarmTick(), shake: .004 });
shot(4.4, 'bedroom', dolly([.35, 1.25, .55], [-1.2, .8, -1.7], [.1, 1.15, .15], [-1.2, .82, -1.75], 38), bedAct, { tick: alarmTick() });
shot(6.8, 'bedroom', dolly([.1, 1.0, -.35], [-.8, .85, -2.0], [0, .98, -.55], [-.85, .85, -2.0], 34), bedAct, { tick: alarmTick() });
shot(9.4, 'bedroom', dolly([-.75, 1.02, -.45], [-1.6, .95, -1.6], [-.8, 1.0, -.6], [-1.6, .95, -1.6], 30), bedAct, { tick: alarmTick() });
shot(10.7, 'bedroom', dolly([.7, 1.1, .2], [-.5, .95, -2.0], [.5, 1.05, -.2], [-.5, .95, -2.0], 34), bedAct, { tick: alarmTick() });
shot(13.2, 'bedroom', (t, u, ctx) => { const s = bedShadow(t); const k = sm(u); return { p: [lerp(-1.4, -.6, k), 1.25, lerp(.6, 1.0, k)], l: [s.x, .75, s.z], fov: 40 }; }, bedAct, { tick: alarmTick(), fadeOut: .25 });

// =============== Кухня 15.4–31.0
const kHero = t => {
  if (t < 17.9) { const w = walker(t, [[3.2, 1.3], [1.25, .95]], 15.4, 17.9, 1, 1.75); return { ...w, pull: .2, P: merge(w.P, { face: face(t, 1, { smile: .55, lookX: -1 }) }) }; }
  const yaw = lerp(-PI / 2 - .15, -1.05, sm(seg(t, 17.9, 18.4))); let P = stand(t, 1, { face: face(t, 1, { smile: .55, lookX: -.6 }) });
  if (t >= 19.8 && t < 22.2) { const fr = seg(t, 20.45, 20.75); P.armL = K(t, [[19.85, [.12, -.12]], [20.15, [.95, -.55]], [20.4, [1.25, -.3]], [21.6, [1.25, -.3]], [22.1, [.3, -.6]]]); P.armL.open = true; P.lean = .06 * sm(seg(t, 19.9, 20.3)); P.face = face(t, 1, { wide: fr, open: fr * .4, smile: lerp(.55, -.15, fr), brow: fr * .9, lookX: -1 }); }
  if (t >= 22.2 && t < 24.2) P.face = face(t, 1, { wide: .7, open: .2, smile: -.2, brow: .7, lookX: -1 });
  if (t >= 24.2 && t < 27.7) { P.armL = K(t, [[24.2, [.3, -.6]], [24.5, [.35, -2.4]]]); P.face = face(t, 1, { chew: t < 26.3 ? t : 0, smile: .1, lookX: .5, squint: .2 }); P.headTilt += Math.sin(t * 7) * .03; }
  if (t >= 27.7) { const sp = ctxAmp(t, 27.7, 30.6); P = merge(P, talk(t, sp, 1)); P.armL = K(t, [[27.7, [.35, -2.4]], [28.1, [.3, -1.05]]]); P.armR = [.3, -1.05]; P.face = face(t, 1, { open: sp, smile: .75, squint: .3, sweat: 1, lookX: .6 }); P.headTilt -= .06; }
  return { x: 1.25, z: .95, yaw, P, pull: .45 };
};
let AMP = () => 0; const ctxAmp = (t, a, b) => (t > a && t < b) ? AMP(t) : 0;
const kShadow = t => {
  const P = stand(t, 5, { face: face(t, 5, { smile: .45, lookX: .7 }), armL: [.25, -.3], armR: [.25, -.3] });
  if (t >= 18.4 && t < 20.0) { P.armR = K(t, [[18.4, [.25, -.3]], [18.8, [.35, -2.3]]]); P.holdR = t > 18.7 ? { k: 'mug', t, steam: true } : null; P.face = face(t, 5, { squint: .3, smile: .6, lookX: .7 }); }
  if (t >= 20.0 && t < 20.9) { const a = K(t, [[20.0, [.35, -2.3]], [20.25, [1.3, -.35], outQ], [20.5, [1.35, -.25]], [20.85, [.35, -2.3]]]); P.armR = a; P.holdR = t > 20.4 ? { k: 'toast', bite: 0 } : null; P.lean = .08 * Math.sin(seg(t, 20, 20.9) * PI); }
  if (t >= 20.9 && t < 26.6) { const bite = seg(t, 21.0, 25.5); P.armR = [.35, -2.3 + Math.sin(t * 6) * .07]; P.holdR = bite < .98 ? { k: 'toast', bite } : null; P.face = face(t, 5, { chew: t, smile: .5, squint: .4, lookX: .3 }); P.headTilt += Math.sin(t * 3) * .05; }
  if (t >= 26.6) { P.armR = [.3, -1.6]; P.face = face(t, 5, { happy: 1, smile: .9 }); }
  if (t >= 28.6) { const w = Math.sin(t * 9); P.armL = open([2.5 + w * .15, .3]); P.face = face(t, 5, { happy: 1, smile: 1 }); }
  return { x: -.3, z: -.42, sitY: .47, yaw: .45, P, cast: false };
};
const kMom = t => {
  const w = walker(t, [[-1.65, -1.85], [-.2, -1.25], [2.05, -.75]], 22.4, 24.4, 2, 1.6);
  let yaw = t < 22.4 ? PI : w.moving ? w.yaw : lerp(w.yaw, -.6, sm(seg(t, 24.4, 24.8)));
  let P = w.P; P.face = face(t, 2, { smile: .5 });
  if (t < 22.4) { P.armR = [.3, -1.2 + Math.sin(t * 5) * .25]; P.armL = [.3, -1.3]; }
  else if (!w.moving) { P.armL = K(t, [[24.4, [.12, -.12]], [24.8, [.7, -1.28]]]); P.armR = P.armL.slice(); P.face = face(t, 2, { browIn: .7, smile: -.15, lookX: .6, squint: .3 }); }
  if (t >= 26.5) { const sp = ctxAmp(t, 26.72, 27.7); P = merge(P, talk(t, sp, 2)); P.face = face(t, 2, { open: sp, brow: .9, browIn: .2, smile: .15 }); P.armR = K(t, [[26.5, [.7, -1.28]], [26.8, open([1.2, -.9])]]); P.armR.open = true; P.headTilt += .08; }
  return { x: w.x, z: w.z, yaw, P };
};
const kAct = t => ({ hero: kHero(t), shadow: kShadow(t), mom: kMom(t) });
const kTick = (t, ctx) => { const S = ctx.S; S.toastH.visible = t < 20.4 || t > 74; S.steam(t, ctx.cam); };
shot(15.4, 'kitchen', dolly([1.6, 1.55, 4.3], [.6, .95, -.2], [.9, 1.45, 3.5], [.4, .95, -.2], 38), kAct, { tick: kTick, fadeIn: .25 });
shot(18.5, 'kitchen', dolly([.7, 1.05, 1.3], [.5, .84, .45], [.62, 1.0, 1.12], [.46, .84, .45], 30), kAct, { tick: kTick });
shot(19.8, 'kitchen', dolly([.4, 1.4, 3.4], [.35, .95, .1], [.45, 1.32, 3.0], [.35, .95, .1], 34), kAct, { tick: kTick });
shot(22.2, 'kitchen', dolly([-.55, 1.25, 1.45], [-.3, 1.0, -.42], [-.5, 1.22, 1.2], [-.3, 1.0, -.42], 36), kAct, { tick: kTick });
shot(24.2, 'kitchen', dolly([-1.8, 1.5, 2.9], [.9, 1.0, 0], [-1.3, 1.42, 2.6], [.9, 1.0, 0], 38), kAct, { tick: kTick });
shot(26.5, 'kitchen', dolly([1.05, 1.45, 1.4], [2.05, 1.45, -.75], [1.3, 1.47, 1.15], [2.05, 1.47, -.75], 34), kAct, { tick: kTick });
shot(27.7, 'kitchen', dolly([.25, 1.15, 2.7], [1.25, 1.05, .95], [.4, 1.15, 2.4], [1.25, 1.05, .95], 32), kAct, { tick: kTick });
shot(29.4, 'kitchen', dolly([.5, 1.45, 3.7], [.35, .95, .1], [.3, 1.4, 3.2], [.3, .95, .1], 38), kAct, { tick: kTick, fadeOut: .5 });

// =============== Чердак 31.0–75.0
const aH = { x: -.45, z: -.15 };
const atHero = t => {
  let P = stand(t, 6); let yaw = PI; let face0 = face(t, 6, { smile: .4 });
  // 31–33.4 открывает сундук (спиной), 33.4–36 достаёт фонарик, 36–40 читает этикетку, 40.6 улыбка, наводит на себя
  if (t < 33.4) { P.armL = K(t, [[31.5, [.2, -.2]], [32.2, [1.6, -.4]], [33.0, [2.4, -.2]]]); P.armR = P.armL.slice(); P.lean = .12; }
  else if (t < 40.4) { yaw = lerp(PI, .3, sm(seg(t, 33.4, 34.2))); P.armR = K(t, [[33.4, [1.2, -.4]], [34.2, [.6, -1.9]]]); P.holdR = { k: 'lamp', rot: -1.3 }; face0 = face(t, 6, { lookY: .6, lookX: .3, smile: .2, brow: t > 38 ? .6 : 0 }); P.headTilt -= .08; }
  else if (t < 43.1) { yaw = .3; P.armR = K(t, [[40.4, [.6, -1.9]], [41.4, [1.5, -1.9]], [42.6, [1.6, -2.2]]]); P.holdR = { k: 'lamp', rot: K(t, [[40.4, -1.3], [42.6, 1.6]]) }; face0 = face(t, 6, { smile: .9, squint: .5, brow: .3, lookX: .5 }); }
  else if (t < 53.4) { yaw = lerp(.3, -.2, sm(seg(t, 44, 45))); const s = seg(t, 43.1, 43.5); P.armR = K(t, [[43.1, [1.6, -2.2]], [44.0, [.8, -1.4]]]); P.holdR = { k: 'lamp', rot: lerp(1.6, .2, sm(seg(t, 43.4, 44.2))), on: true }; face0 = face(t, 6, { wide: t < 47 ? 1 : .4, open: t < 46 ? .6 * s : .15, brow: 1, smile: t < 47 ? -.2 : .5, lookX: -.6, lookY: t < 45 ? -.6 : 0 }); P.lean = -.06 * s; }
  if (t >= 48.4 && t < 53.4) { face0 = face(t, 6, { smile: .5, lookY: .6, lookX: .3, brow: .5 }); P.armR = [.6, -1.9]; P.holdR = { k: 'lamp', rot: -1.3, on: true }; yaw = .1; }
  // правила
  if (t >= 53.4 && t < 58.3) { yaw = -.7; P.holdR = { k: 'lamp', rot: 0, on: true }; P.armR = [.4, -.6]; const cmd = seg(t, 54.2, 54.5) - seg(t, 55.5, 55.9); P.armL = open([lerp(.2, 1.55, sm(cmd)), lerp(-.2, -.1, cmd), 0]); face0 = face(t, 6, { open: cmd > .5 ? .5 : 0, smile: t > 56 ? .9 : .4, brow: .5, lookX: -1 }); if (t > 56.5) face0.squint = .5; }
  if (t >= 58.3 && t < 66.9) { yaw = -.5; P.holdR = { k: 'lamp', rot: -.4, on: t < 64.7 || t > 66.3 }; P.armR = [.9, -.9]; const off = seg(t, 64.6, 64.8); face0 = face(t, 6, { smile: .5, lookX: -1, wide: t > 64.7 && t < 66.3 ? .7 : 0 }); if (t > 64.5 && t < 64.8) P.armL = [.9, -1.6]; }
  if (t >= 66.9) { yaw = PI * .9; P.holdR = { k: 'lamp', rot: -.4, on: true }; P.armR = [.5, -.9]; face0 = face(t, 6, { lookY: .4 }); }
  if (t >= 70.0) { yaw = lerp(PI * .9, .1, sm(seg(t, 70, 70.6))); face0 = face(t, 6, { lookY: -.7, smile: .2 }); }
  if (t >= 72.2) { face0 = face(t, 6, { wide: .5, brow: .9, browIn: .6, smile: -.3, open: .15, lookX: -.3 }); P.headTilt += .06; }
  P.face = face0; return { ...aH, yaw, P };
};
const atShadow = t => {
  if (t < 44.0) return null;
  const peel = outBack(seg(t, 44.1, 45.6)); let x = .45, z = .45, yaw = -.4, flat = 1 - peel, alpha = 1;
  let P = stand(t, 7, { face: face(t, 7, { smile: .6 }) });
  if (t > 45.4 && t < 48.4) { const w = Math.sin((t - 45.6) * 9); P.armR = t > 46.6 ? open([2.55 + w * .2, .25]) : K(t, [[45.4, [.2, -.2]], [46.6, open([2.5, .2])]]); P.face = face(t, 7, { smile: .9, happy: t > 46.8 ? 1 : 0 }); P.headTilt += .08; }
  if (t >= 48.4 && t < 53.4) { yaw = -1.2; P.face = face(t, 7, { lookX: -1, lookY: .4, smile: .6 }); }
  if (t >= 53.4 && t < 58.3) { yaw = lerp(-.4, .6, sm(seg(t, 53.4, 54))); const sal = outBack(seg(t, 54.5, 54.9)); P.armR = K(t, [[54.5, [.15, -.15]], [54.9, [1.7, -2.6, -.2], outBack]]); P.armL = [0, 0]; P.bob += sal * 6; P.lean = -.04 * sal; P.face = face(t, 7, { smile: .1, wide: .3, brow: .6 }); if (t > 56) { P.legLLift = 0; } }
  if (t >= 58.3 && t < 66.9) { x = lerp(.45, .55, sm(seg(t, 58.4, 59.4))); z = lerp(.45, -.35, sm(seg(t, 58.4, 59.4))); yaw = .6; if (t > 58.4 && t < 59.4) P = merge(P, walk(t, 1.8, 1)); P.face = face(t, 7, { smile: .7 });
    if (t >= 61.6) { P.armR = K(t, [[61.6, [.2, -.2]], [62.2, [1.0, -1.2]], [62.6, [.6, -2.2]]]); P.armL = K(t, [[61.6, [.2, -.2]], [62.2, [1.0, -1.2]], [62.6, [.6, -2.2]]]); P.holdR = t > 62.2 ? { k: 'bear' } : null; P.face = face(t, 7, { happy: 1, smile: 1 }); }
    alpha = 1 - sm(seg(t, 64.7, 65.0)) + sm(seg(t, 66.3, 66.6)); }
  if (t >= 66.9) { x = .55; z = -.35; yaw = .6; P.face = face(t, 7, { lookY: .4 }); }
  if (t >= 69.8) { // бежит и ложится к ногам героя
    const run = path(t, [[.55, -.35], [-.2, .1]], 69.9, 70.6); x = run.x; z = run.z; yaw = run.yaw; if (run.moving) P = merge(P, walk(t, 2.6, 1, .6)); flat = sm(seg(t, 70.6, 71.4)); P.face = face(t, 7, { smile: .5 });
    if (t >= 72.3) alpha = 1 - .55 * sm(seg(t, 72.4, 73.6)) * (.6 + .4 * Math.sin(t * 6)); }
  return { x, z, yaw, flat, alpha, P, blob: false };
};
const atAct = t => ({ hero: atHero(t), shadow: atShadow(t) });
const atTick = (t, ctx) => { const S = ctx.S; S.lid.rotation.x = -1.9 * sm(seg(t, 31.6, 32.8)); S.flash.visible = t < 33.6 || (t > 35.6 && t < 40.4) || (t > 48.4 && t < 53.4);
  const lens = S.flash.userData.lens; lens.material.emissiveIntensity = t > 48.4 && t < 53.4 ? 2 : 0; };
const atLight = (t, L) => { // темнота (правило 2) и закат (правило 3)
  const dark = sm(seg(t, 64.6, 64.85)) * (1 - sm(seg(t, 66.2, 66.5))); if (dark > 0) { L.sunI *= 1 - dark; L.hemi = [L.hemi[0], L.hemi[1], L.hemi[2] * (1 - dark * .8)]; L.key *= 1 - dark; L.lamp = { ...L.lamp, i: L.lamp.i * (1 - dark) }; L.exposure = lerp(L.exposure, .7, dark); L.bg = 0x1a1830; const v = Math.round(255 * (1 - dark * .82)); L.tint = (v << 16) | (v << 8) | Math.round(v * 1.05 > 255 ? 255 : v * 1.05); }
  const ss = seg(t, 66.9, 74.5); if (ss > 0) { L.sunPos = [0, lerp(2.0, 1.0, ss), -9]; L.sunC = 0xff7a40; L.sunI *= lerp(1, .7, ss); }
  if (t > 43.1 && t < 43.5) { L.lamp2 = { pos: [-.1, 1.1, .1], col: 0xfff2c0, i: 30 * (1 - seg(t, 43.1, 43.5)), d: 6 }; } };
const atHud = (g, t, W, H) => {
  if (t > 49.3 && t < 53.4) { const rules = ['1 · Elle obéit… à la lettre', '2 · Seulement dans la lumière', '3 · Retour avant le coucher du soleil']; g.save(); g.font = 'bold 46px Georgia, serif'; g.textAlign = 'left';
    rules.forEach((s, i) => { const a = seg(t, 49.6 + i * .9, 50.1 + i * .9) * (1 - seg(t, 53.0, 53.4)); if (a <= 0) return; g.globalAlpha = a; const y = H * .64 + i * 70; g.fillStyle = 'rgba(40,20,10,.55)'; g.fillRect(W * .07 - 20, y - 46, 820, 62); g.fillStyle = '#ffd890'; g.shadowColor = '#ffb040'; g.shadowBlur = 18; g.fillText(s, W * .07, y); g.shadowBlur = 0; }); g.restore(); }
  bigNum(g, W, H, '1', 'OBÉIT À LA LETTRE', seg(t, 53.5, 53.9) * (1 - seg(t, 57.8, 58.2)), .22, .2);
  bigNum(g, W, H, '2', 'SEULEMENT DANS LA LUMIÈRE', seg(t, 58.4, 58.8) * (1 - seg(t, 60.9, 61.3)), .26, .2);
  bigNum(g, W, H, '3', 'AVANT LE COUCHER DU SOLEIL', seg(t, 67.0, 67.4) * (1 - seg(t, 69.6, 70.0)), .5, .17);
};
const AT = (t0, cam, o = {}) => shot(t0, 'attic', cam, atAct, { tick: atTick, lightFn: atLight, hud: atHud, ...o });
AT(31.0, dolly([1.3, 1.55, 2.3], [-.4, .55, -.9], [.9, 1.4, 1.7], [-.4, .55, -.9], 40), { fadeIn: .5 });
AT(33.4, dolly([.55, 1.0, 1.4], [-.45, .85, -.15], [.45, .98, 1.15], [-.45, .87, -.15], 34));
AT(35.6, dolly([.84, .62, -.25], [.8, .44, -.55], [.82, .58, -.33], [.8, .44, -.55], 26, 24));
AT(40.4, dolly([.45, 1.05, 1.2], [-.45, .92, -.15], [.35, 1.0, .95], [-.45, .94, -.15], 32));
AT(43.08, dolly([1.2, 1.35, 2.3], [-.1, .7, -.1], [1.1, 1.3, 2.1], [-.1, .7, -.1], 40), { flash: 43.1, shake: t => .012 * (1 - seg(t, 43.1, 43.6)) });
AT(44.0, dolly([.5, .5, 2.4], [.15, .3, .3], [.45, .7, 2.2], [.15, .72, .3], 38));
AT(46.6, dolly([.6, 1.0, 1.9], [.1, .85, .2], [.55, .98, 1.7], [.1, .87, .2], 34));
AT(48.4, dolly([.84, .62, -.25], [.8, .44, -.55], [.82, .57, -.35], [.8, .44, -.55], 26, 22));
AT(53.4, orbit([.0, 0, .15], 2.1, 1.1, .2, -.25, 38, .75));
AT(58.3, dolly([-.9, 1.3, 2.2], [.1, .8, -.1], [-.75, 1.25, 1.95], [.1, .8, -.1], 38));
AT(61.6, dolly([1.4, 1.0, 1.2], [.4, .85, -.35], [1.25, .98, 1.0], [.4, .85, -.35], 34));
AT(64.6, dolly([.1, 1.2, 2.2], [.05, .8, -.2], [.1, 1.18, 2.0], [.05, .8, -.2], 38));
AT(66.9, dolly([-.75, 1.5, 1.3], [0, 1.6, -2.5], [-.65, 1.6, 1.0], [0, 1.7, -2.5], 34));
AT(69.8, dolly([.8, 1.05, 2.3], [0, .62, -.05], [.7, 1.05, 2.1], [-.15, .65, -.05], 38));
AT(72.2, dolly([.35, 1.05, 1.15], [-.45, .92, -.15], [.28, 1.02, .95], [-.45, .92, -.15], 30), { fadeOut: .5 });

// =============== Кухня: «Приготовь мне завтрак» 75.0–82.4
const bHero = t => { let P = stand(t, 1, { face: face(t, 1, { smile: .6, lookX: -1 }) }); const cmd = seg(t, 75.4, 75.8) - seg(t, 77.4, 77.8); P.armL = open([lerp(.2, 1.5, sm(cmd)), -.15]);
  if (t > 79.6) { P.armR = K(t, [[79.6, [.2, -.2]], [80.1, [2.6, 1.45]]]); P.face = face(t, 1, { squint: .7, smile: -.3, brow: .2, browIn: .6, lookX: -1 }); }
  return { x: 1.25, z: .95, yaw: -1.2, P, pull: .45 }; };
const bShadow = t => {
  if (t < 78.2) { const P = stand(t, 5, { armR: [.9 + Math.sin(t * 8) * .15, -1.2], holdR: { k: 'pan', egg: t > 76.5 }, armL: [.6, -1.4], face: face(t, 5, { smile: .7, lookX: 1 }) }); P.bob += Math.abs(Math.sin(t * 8)) * 4; return { x: .8, z: -1.35, yaw: PI * .95, P }; }
  if (t < 79.4) { const w = walker(t, [[.8, -1.35], [.2, -.8], [-.3, -.6]], 78.2, 79.4, 5, 2); w.P.armR = [.6, -1.5]; w.P.armL = [.6, -1.5]; w.P.holdR = { k: 'plate' }; return { x: w.x, z: w.z, yaw: w.yaw, P: w.P }; }
  const P = stand(t, 5, { armR: [.35, -2.3 + Math.sin(t * 6) * .07], holdR: { k: 'toast', bite: seg(t, 79.8, 82) }, face: face(t, 5, { chew: t, smile: .6, squint: .4 }) }); return { x: -.3, z: -.42, sitY: .47, yaw: .45, P, cast: false };
};
const bAct = t => ({ hero: bHero(t), shadow: bShadow(t) });
shot(75.0, 'kitchen', dolly([2.4, 1.55, 3.2], [.7, 1.0, -.6], [2.15, 1.5, 2.9], [.6, 1.0, -.6], 38), bAct, { tick: kTick, fadeIn: .4 });
shot(78.2, 'kitchen', dolly([-1.4, 1.35, 1.9], [-.1, .9, -.6], [-1.15, 1.3, 1.7], [-.2, .9, -.5], 36), bAct, { tick: kTick });
shot(79.6, 'kitchen', dolly([.4, 1.2, 2.6], [1.0, 1.0, .5], [.5, 1.18, 2.4], [1.0, 1.0, .5], 34), bAct, { tick: kTick });

// =============== Призыв 82.4–90.6: герой спрашивает зрителя, пузырь-комментарий
const ctaAct = t => { const sp = Math.max(ctxAmp(t, 82.4, 86.1), ctxAmp(t, 86.5, 89.6)); let P = merge(stand(t, 1), talk(t, sp * .6, 1));
  P.armL = K(t, [[82.4, [.2, -.2]], [83.0, open([1.0, -1.2])], [85.8, open([1.0, -1.2])], [86.4, [.4, -1.9]], [87.9, [.4, -1.9]], [88.4, open([1.5, -.4])]]); P.armR = K(t, [[82.4, [.2, -.2]], [83.0, open([1.0, -1.2])], [85.8, open([1.0, -1.2])], [86.4, [.2, -.2]]]);
  P.face = face(t, 1, { smile: .8, brow: .5, lookX: 0, squint: t > 87.9 ? .6 : 0 });
  const S2 = stand(t, 5, { face: face(t, 5, { smile: .8, lookX: 1 }), armR: K(t, [[86.6, [.2, -.2]], [87.0, [.6, -2.3]]]), holdR: t > 86.9 ? { k: 'pencil' } : null });
  return { hero: { x: 1.9, z: 1.25, yaw: 0, P }, shadow: { x: 2.4, z: .85, yaw: -.5, P: S2 } }; };
shot(82.4, 'kitchen', dolly([2.05, 1.2, 3.9], [2.05, 1.0, 1.0], [2.05, 1.15, 3.0], [2.05, 1.0, 1.0], 34), ctaAct, { tick: kTick, fadeOut: .5, hud: (g, t, W, H) => {
  const a = outBack(seg(t, 83.0, 83.5)) * (1 - seg(t, 89.9, 90.4)); if (a > 0) bubble(g, W * .27, H * .24, 560, 120, 'Tu lui demanderais quoi ?', { s: a });
  const b = outBack(seg(t, 86.6, 87.1)) * (1 - seg(t, 89.9, 90.4)); if (b > 0) { g.save(); g.translate(W * .26, H * .62); g.scale(b, b); g.fillStyle = '#ffffff'; g.strokeStyle = '#211a5a'; g.lineWidth = 6; g.beginPath(); g.roundRect(-300, -60, 600, 120, 20); g.fill(); g.stroke();
    g.fillStyle = '#ff3a3a'; g.beginPath(); g.arc(-240, 0, 36, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 40px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('💬', -240, 2);
    const txt = 'Range ma chambre !'; const n = Math.floor(seg(t, 87.3, 89.0) * txt.length); g.fillStyle = '#211a5a'; g.font = 'bold 40px "Comic Sans MS", sans-serif'; g.textAlign = 'left'; g.fillText(txt.slice(0, n) + (Math.floor(t * 3) % 2 ? '|' : ''), -180, 2); g.restore(); } } });

export const story = { sets, shots: S, end: 90.6, setAmp: f => { AMP = f; } };
