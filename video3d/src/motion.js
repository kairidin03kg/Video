// Движение Аси. Всё считается заранее в «мировом» времени w с шагом 1/120 с:
// бег с настоящей фазой шага и прибитыми к земле стопами, прыжок по баллистике, поскальзывание,
// остановка, одышка, вздох, рывок, посадка. Потом поверх — пружины (хвост, рюкзак).
import { basePose, clonePose, mixPose, patchPose, cl, smooth, smoother, easeOut, easeIn, seg, springStep, keyTrack, ANK } from './pose.js';

export const FPS = 30, DUR = 30, FRAMES = DUR * FPS;
// --- время: выход (t) → мир (w). Замедления: брызги в начале и прыжок.
const WARP = [[0, 0], [1.0, .2], [6.1, 5.3], [7.9, 5.57], [11.18, 8.85], [12.18, 9.1], [17.48, 14.4], [19.48, 15.0], [30, 25.52]];
export function W(t) { for (let i = 0; i < WARP.length - 1; i++) { const [a, wa] = WARP[i], [b, wb] = WARP[i + 1]; if (t <= b || i === WARP.length - 2) return wa + (t - a) * (wb - wa) / (b - a); } }
export function Winv(w) { for (let i = 0; i < WARP.length - 1; i++) { const [a, wa] = WARP[i], [b, wb] = WARP[i + 1]; if (w <= wb || i === WARP.length - 2) return a + (w - wa) * (b - a) / (wb - wa); } }
export const timeSpeed = t => { const d = .01; return (W(t + d) - W(t - d)) / (2 * d); };
export const WDUR = W(DUR);
const HZ = 120, N = Math.ceil(WDUR * HZ) + 2;

// --- ключевые моменты (мир)
export const EV = {
  splash: .11,          // правая нога бьёт в лужу (выход ~0.55 с)
  takeoff: 5.22, land: 5.74,
  slipEnd: 6.95,
  stop: 8.95, slap: 9.05,
  doorsClose1: 8.72, busLeave: 9.55,
  knees0: 9.35, knees1: 10.85, straight: 11.45, sigh0: 11.55, sigh1: 12.45,
  busBrake: 12.55, look: 12.85, doorsOpen: 13.3, smile: 13.45, dash: 13.85,
  board: 16.95, turn: 17.35, thumb: 17.55, thumbEnd: 18.35, doorsClose2: 18.6, busGo: 19.1,
};
// --- скорость по времени (м/с); путь вдоль +X
function speed(w) {
  if (w < EV.takeoff) return 4.3;
  if (w < EV.land) return 4.5;
  if (w < EV.slipEnd) { const u = seg(w, EV.land, EV.land + .45); const r = seg(w, EV.land + .45, EV.slipEnd); return 4.5 - 3.9 * smooth(u) + 3.5 * smooth(r); }
  if (w < EV.stop - .6) return 4.1;
  if (w < EV.stop) return 4.1 * (1 - smooth(seg(w, EV.stop - .6, EV.stop))) ;
  if (w < EV.dash) return 0;
  if (w < EV.board - .25) return 4.1 * smooth(seg(w, EV.dash, EV.dash + .45));
  if (w < EV.board) return 4.1 * (1 - seg(w, EV.board - .25, EV.board)) + .8;
  return 0;
}
// путь: s → (x, z). z = 0.65 (тротуар), у посадки уходит к двери автобуса.
export const LANE = .3;
let BOARD_X = 0;
export function pathXZ(s) { const zz = BOARD_X ? LANE - (LANE + .3) * smooth(seg(s, BOARD_X - 2.4, BOARD_X)) : LANE; return [s, zz]; }
// --- предварительный проход: путь S(w)
const S = new Float64Array(N); { let s = 0; for (let i = 0; i < N; i++) { S[i] = s; s += speed(i / HZ) / HZ; } }
const sAt = w => { const f = cl(w * HZ, 0, N - 1.001), i = Math.floor(f); return S[i] + (S[i + 1] - S[i]) * (f - i); };
export const STOP_X = sAt(EV.stop);            // тут она останавливается у первой двери
export const BUS2_X = sAt(EV.board) + .15;     // где автобус встал второй раз (передняя дверь)
BOARD_X = sAt(EV.board);

// --- плавный шум (для «жизни» в паузах, вместо синуса)
function vnoise(seed) { const R = []; let s = seed * 9301 + 49297; for (let i = 0; i < 400; i++) { s = (s * 16807) % 2147483647; R.push(s / 2147483647 * 2 - 1); }
  return x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); const a = R[((i % 400) + 400) % 400], b = R[(((i + 1) % 400) + 400) % 400]; return a + (b - a) * u; }; }
const nz = [1, 2, 3, 4, 5, 6, 7, 8].map(vnoise);

// --- шаговый движок
function gait() {
  const out = []; let phi = .62; // фаза цикла (0 = удар левой)
  const plant = { L: null, R: null }, lift = { L: null, R: null }, prevIn = { L: true, R: true };
  for (let i = 0; i < N; i++) {
    const w = i / HZ, v = speed(w);
    const run = cl((v - 1.6) / 1.4), c = v < .05 ? 0 : (1.7 + .55 * v) * (1 - run) + (3.45 + .15 * v) * run; // шагов в секунду
    const duty = .62 * (1 - run) + .36 * run;
    phi += c / 2 / HZ;
    const T = c > 0 ? 2 / c : 1;
    const g = { phi, v, run, duty, c, feet: {} };
    for (const [f, off, lat] of [['L', 0, 1], ['R', .5, -1]]) {
      const pf = ((phi - off) % 1 + 1) % 1, inSt = pf < duty;
      const sNow = sAt(w);
      const latW = (.05 * run + .085 * (1 - run)) * lat;
      if (inSt && (!prevIn[f] || !plant[f])) { // удар стопы: точка опоры = середина опоры корпуса
        const sp = sAt(w + duty * T / 2); plant[f] = { s: sp + .02, lat: latW };
      }
      if (!inSt && prevIn[f]) lift[f] = { s: plant[f] ? plant[f].s : sNow, lat: latW, w };
      prevIn[f] = inSt;
      let fs, fy = ANK, pitch = 0, flat = latW;
      if (inSt) { fs = plant[f].s; flat = plant[f].lat; const u = pf / duty;
        // перекат: пятка → вся стопа → носок
        pitch = u < .15 ? -(.18 + .12 * (1 - run)) * (1 - u / .15) : u > .55 ? (.85 * run + .5 * (1 - run)) * smooth((u - .55) / .45) : 0;
        if (pitch > 0) { fy = ANK + .115 * Math.sin(pitch); fs -= .115 * (1 - Math.cos(pitch)); }
        else fy = ANK + .06 * Math.sin(-pitch);
      } else { const u = (pf - duty) / (1 - duty), wNext = w + (1 - pf) * T;
        const sNext = sAt(wNext + duty * T / 2) + .02, s0 = lift[f] ? lift[f].s : sNow;
        const uu = smoother(u); fs = s0 + (sNext - s0) * uu;
        const h = .1 + .16 * run; fy = ANK + .115 * Math.sin(.85 * run + .5 * (1 - run)) * (1 - u) + h * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.08)), .9) * (1 + .5 * run * (1 - u));
        pitch = (.85 * run + .5 * (1 - run)) * (1 - smooth(u * 1.6)) - .25 * smooth((u - .7) / .3);
      }
      g.feet[f] = { s: fs, y: fy, pitch, lat: flat, inSt, pf };
    }
    out.push(g);
  }
  return out;
}

// --- позы
export function build() {
  const G = gait();
  const P = new Array(N);
  const blinkT = [1.9, 4.1, 7.4, 9.9, 11.0, 12.0, 12.86, 15.2, 17.1, 19.9, 21.6, 23.9, 26.2];
  // треки эмоций и действий (мир)
  const T = (keys) => keyTrack(keys);
  const wKnees = T([[EV.knees0 - .3, 0], [EV.knees0 + .15, 1], [EV.knees1, 1], [EV.straight, 0]]);
  const wSigh = T([[EV.sigh0 - .1, 0], [EV.sigh0 + .3, 1], [EV.sigh1 + .8, 1], [EV.look, 0]]);
  const sighIn = T([[EV.sigh0, 0], [EV.sigh0 + .35, 1], [EV.sigh0 + .6, .9], [EV.sigh1, -.6], [EV.sigh1 + .6, -.5]]);
  const smileT = T([[0, -.1], [EV.land, -.1], [EV.slap, -.3], [EV.sigh0, -.5], [EV.sigh1, -.8], [EV.look, -.6], [EV.smile, .2], [EV.smile + .35, .9], [EV.dash, .6], [EV.board, .7], [EV.thumb, 1], [WDUR, 1]]);
  const browT = T([[0, -.4], [EV.land, -.2], [EV.land + .1, .8], [EV.land + .9, .3], [EV.slap, .2], [EV.sigh0, .4], [EV.sigh1, -.2], [EV.look, .1], [EV.look + .15, 1], [EV.smile + .5, .4], [EV.dash, -.2], [EV.thumb, .5], [WDUR, .4]]);
  const browInT = T([[0, .7], [EV.land, .4], [EV.land + .1, 0], [EV.stop, .5], [EV.sigh0, .8], [EV.sigh1, .9], [EV.look, .2], [EV.look + .1, 0], [EV.dash, .4], [EV.thumb, 0], [WDUR, 0]]);
  for (let i = 0; i < N; i++) {
    const w = i / HZ, g = G[i], p = basePose();
    const s = sAt(w), [x, z] = pathXZ(s), [x2, z2] = pathXZ(s + .05);
    let yaw = Math.atan2(x2 - x, z2 - z);
    const run = g.run, fwd = Math.cos(2 * Math.PI * (g.phi - .03)), act = cl(g.v / 1.2); // act: доля локомоции
    // --- корпус в шаге
    const bob = Math.cos(4 * Math.PI * (g.phi - g.duty / 2));
    const acc = (speed(w + .1) - speed(w - .1)) / .2; // ускорение → наклон
    patchPose(p, {
      x, z, yaw,
      hipY: act * (-(.025 + .03 * run) - (.022 + .018 * run) * bob),
      hipYaw: act * -(.07 + .06 * run) * fwd, hipRoll: act * .045 * Math.cos(4 * Math.PI * (g.phi - .1)) * (1 - .5 * run),
      hipPitch: act * (.05 + .06 * run),
      spineX: act * (.04 + .1 * run) + cl(acc * .03, -.15, .15), chestX: act * (.03 + .07 * run),
      chestY: act * (.1 + .08 * run) * fwd, neckY: act * -(.06 + .05 * run) * fwd,
      neckX: -act * (.05 + .12 * run), headX: -act * .03 * bob,
      armL: { swing: act * (.95 * run + .4 * (1 - run)) * fwd + act * .05 * run, out: .12 + .06 * run, elbow: .25 + act * (1.25 * run + .15) + .25 * run * Math.max(0, -fwd), curl: .4 + .55 * run, twist: .25 * run },
      armR: { swing: -act * (.95 * run + .4 * (1 - run)) * fwd + act * .05 * run, out: .12 + .06 * run, elbow: .25 + act * (1.25 * run + .15) + .25 * run * Math.max(0, fwd), curl: .4 + .55 * run, twist: .25 * run },
      face: { open: .25 * run + .1, smile: smileT(w), brow: browT(w), browIn: browInT(w), lookY: -.05 },
    });
    // стопы: из шагового движка (мир)
    const c = Math.cos(yaw), sn = Math.sin(yaw);
    for (const f of ['L', 'R']) { const ft = g.feet[f], [fx, fz] = pathXZ(ft.s), [ax, az] = pathXZ(ft.s + .05); const fy2 = Math.atan2(ax - fx, az - fz);
      p['foot' + f] = { x: fx + Math.cos(fy2) * ft.lat, y: ft.y, z: fz - Math.sin(fy2) * ft.lat, pitch: ft.pitch, roll: 0, yaw: 0, knee: 0 }; }
    // --- стоя (скорость ~0): ступни в стойке, жизнь от шума
    const st = 1 - act;
    if (st > 0) {
      const life = (k, sc) => nz[k](w * sc);
      patchPose(p, { hipX: .012 * life(0, .5), hipRoll: .025 * life(1, .45), hipY: -.012 + .006 * life(2, .7), chestX: .015 * life(3, .9), headY: .06 * life(4, .35), headZ: .03 * life(5, .4),
        armL: { swing: .04 * life(6, .6), elbow: .2 }, armR: { swing: .04 * life(7, .6), elbow: .2 }, face: { open: .08, lookX: .25 * life(4, .5) } }, st);
    }
    // (стойка: ступни подтягиваются к корпусу после остановки — см. ниже, после поворота)
    // --- прыжок (через лужу)
    const jW = smooth(seg(w, EV.takeoff - .2, EV.takeoff - .05)) * (1 - smooth(seg(w, EV.land + .05, EV.land + .2)));
    if (jW > 0) {
      const tf = cl((w - EV.takeoff) / (EV.land - EV.takeoff)); // 0..1 полёт
      const pre = seg(w, EV.takeoff - .2, EV.takeoff);
      const air = w > EV.takeoff && w < EV.land ? 1 : 0;
      const y = air ? 2.55 * (w - EV.takeoff) - 4.905 * (w - EV.takeoff) ** 2 : 0;
      const jp = basePose(); patchPose(jp, p);
      const sT = sAt(EV.takeoff), sL = sAt(EV.land);
      const [tx, tz] = pathXZ(sT - .05), [lx, lz] = pathXZ(sL + .32);
      // подготовка: таз ниже, руки назад → толчок: руки вперёд-вверх; в полёте «шпагат»-шаг; приземление
      const crouch = Math.sin(Math.PI * cl(pre * 1.1)) * (1 - air);
      patchPose(jp, {
        hipY: -.09 * crouch + y - .02 * air + -.12 * springStep(w - EV.land, .5, 18) * (w > EV.land ? 1 : 0) * (1 - seg(w, EV.land + .1, EV.land + .2)),
        spineX: .18 + .12 * crouch - .1 * air * tf, chestX: .08, hipPitch: .1 + .08 * crouch, neckX: -.22 - .1 * air, headX: -.05,
        armL: { swing: mix3(pre, tf, .9, -1.9, -1.2), out: .25 + .4 * air, elbow: .5 + .3 * air, curl: .2 },
        armR: { swing: mix3(pre, tf, .7, .9, .5), out: .3 + .35 * air, elbow: .7, curl: .3 },
        chestY: -.2 * air, face: { open: .2 + .5 * air, brow: .9 * air, wide: .7 * air, browIn: 0, smile: -.1 + .3 * air },
      });
      if (air) { // ноги в полёте: ведущая вперёд почти прямая, толчковая сзади согнута
        const lead = 'R', trail = 'L';
        const [rx, rz] = pathXZ(sAt(w)); const fwdX = Math.sin(yaw), fwdZ = Math.cos(yaw);
        const hipH = ANK + .59 + y - .02;
        jp['foot' + lead] = { x: rx + fwdX * (.25 + .2 * smooth(tf * 1.5)) + Math.cos(yaw) * -.06, y: Math.max(ANK, hipH - .52 + .1 * Math.sin(Math.PI * tf)), z: rz + fwdZ * (.25 + .2 * smooth(tf * 1.5)) - Math.sin(yaw) * -.06, pitch: -.25 + .2 * tf, roll: 0, yaw: 0, knee: 0 };
        jp['foot' + trail] = { x: rx - fwdX * (.32 - .2 * tf) + Math.cos(yaw) * .06, y: Math.max(ANK, hipH - .35 - .1 * tf), z: rz - fwdZ * (.32 - .2 * tf) - Math.sin(yaw) * .06, pitch: .9 - .4 * tf, roll: 0, yaw: 0, knee: 0 };
      }
      mixPose(p, jp, jW, p);
    }
    // --- поскальзывание на люке после приземления
    const sl = seg(w, EV.land, EV.slipEnd);
    const slW = w > EV.land - .02 && w < EV.slipEnd + .3 ? smooth(seg(w, EV.land - .02, EV.land + .06)) * (1 - smooth(seg(w, EV.slipEnd - .25, EV.slipEnd + .2))) : 0;
    if (slW > 0) {
      const sp = basePose(); patchPose(sp, p);
      const u = w - EV.land;
      const [lx, lz] = pathXZ(sAt(EV.land) + .3); const fwdX = Math.sin(yaw), fwdZ = Math.cos(yaw);
      const slide = .4 * easeOut(cl(u / .35)); // правая нога уезжает вперёд по мокрому металлу
      const catchU = seg(u, .24, .46); // левая нога делает шаг-ловлю
      const back = .8 * Math.sin(Math.PI * cl(u / .75)) * (1 - seg(u, .5, .9)); // откинулась назад
      const wind = u * 13; // руки-мельница, затухает
      const windA = 1.5 * Math.exp(-u * 2.6) * cl(u / .06);
      const [rx, rz] = pathXZ(sAt(w));
      patchPose(sp, {
        hipY: -.08 * back - .03, hipPitch: -.18 * back, spineX: -.28 * back + .1, chestX: -.2 * back, neckX: .35 * back, hipRoll: .12 * back * Math.sin(u * 6),
        armL: { swing: -windA * Math.sin(wind) - .6 * back, out: .9 * back + .3, elbow: .4, curl: .1 },
        armR: { swing: -windA * Math.sin(wind + 2.2) - .6 * back, out: .9 * back + .3, elbow: .5, curl: .1 },
        face: { open: .7 * back + .1, wide: 1 * back, brow: 1, browIn: 0, smile: -.4 * back },
      });
      const fsR = sAt(Math.min(w, EV.land + .45)) + .3 - .22 * seg(u, .2, .45); const [sx2, sz2] = pathXZ(fsR);
      sp.footR = { x: sx2 - Math.cos(yaw) * .07, y: ANK + .03 * back, z: sz2 + Math.sin(yaw) * .07, pitch: -.45 * back, roll: 0, yaw: 0, knee: 0 };
      const [cx, cz] = pathXZ(sAt(EV.land + .46) + .08);
      const lStart = [rx - fwdX * .35, rz - fwdZ * .35];
      const lx2 = lStart[0] + (cx - lStart[0]) * smoother(catchU), lz2 = lStart[1] + (cz - lStart[1]) * smoother(catchU);
      sp.footL = { x: u < .24 ? pathXZ(sAt(EV.land) - .2)[0] + Math.cos(yaw) * .07 : lx2 + Math.cos(yaw) * .07, y: ANK + .18 * Math.sin(Math.PI * catchU), z: (u < .24 ? pathXZ(sAt(EV.land) - .2)[1] : lz2) - Math.sin(yaw) * .07, pitch: .4 * (1 - catchU) * cl(u / .2), roll: 0, yaw: 0, knee: 0 };
      mixPose(p, sp, slW, p);
    }
    // --- у двери: последний рывок рукой, ладонь по стеклу
    const turnDoor = smooth(seg(w, EV.stop - .35, EV.stop + .1)) * (1 - smooth(seg(w, EV.look - .1, EV.look + .3)));
    p.yaw += turnDoor * -.9; // поворот к двери (дверь со стороны -Z)
    const slapW = smooth(seg(w, EV.stop - .25, EV.slap)) * (1 - smooth(seg(w, EV.slap + .2, EV.knees0 + .1)));
    if (slapW > 0) patchPose(p, { armR: { swing: -1.45, out: .25, elbow: .25, curl: 0, wristX: -.6 }, spineX: .2, chestY: .2, face: { open: .5, browIn: .9, brow: .6 } }, slapW);
    // --- после остановки: два шажка в стойку; перед рывком — обратно в шаг
    { const set = [[EV.stop - .05, 1]];
      for (const [t0, dirn] of set) {
        if (!(w >= t0 && w < EV.dash + .3)) continue; const out = 1 - smoother(seg(w, EV.dash - .05, EV.dash + .28));
        const cy = Math.cos(p.yaw), sy = Math.sin(p.yaw), sx0 = sAt(Math.min(w, EV.dash));
        const [bx, bz] = pathXZ(sx0);
        for (const [f, lat, d0] of [['L', 1, 0], ['R', -1, .18]]) {
          const u = smoother(seg(w, t0 + d0, t0 + d0 + .26)) * out;
          const tg = { x: bx + cy * .085 * lat - sy * (lat > 0 ? .03 : -.02), y: ANK, z: bz - sy * .085 * lat - cy * (lat > 0 ? .03 : -.02), pitch: 0 };
          const F = p['foot' + f]; const lift = w < EV.dash - .1 ? .07 * Math.sin(Math.PI * u) : 0;
          F.x += (tg.x - F.x) * u; F.z += (tg.z - F.z) * u; F.y += (tg.y - F.y) * u + lift; F.pitch *= (1 - u);
        } } }
    // --- руки на коленях, одышка
    const kW = wKnees(w);
    if (kW > .001) {
      const br = breath(w, EV.knees0, 2.6);
      patchPose(p, { hipY: -.11, hipZ: -.05, hipPitch: .45, spineX: .32 + .03 * br, chestX: .25 + .05 * br, neckX: -.75, headX: -.15, chestY: 0,
        armL: { swing: -.55, out: .15, elbow: .45, curl: .5, wristX: .3 }, armR: { swing: -.55, out: .15, elbow: .45, curl: .5, wristX: .3 },
        face: { open: .35 + .45 * Math.max(0, br), squint: .4, browIn: .8, brow: .3, lookY: .2, lookX: .3 } }, kW);
    }
    // --- вздох и опущенные плечи
    const sW = wSigh(w);
    if (sW > .001) { const si = sighIn(w);
      patchPose(p, { chestX: -.06 * si + .1 * Math.max(0, -si), spineX: .08 * Math.max(0, -si), neckX: .15 * Math.max(0, -si) + -.05 * si, headX: .25 * Math.max(0, -si),
        armL: { out: .08 + .05 * si, swing: .05, elbow: .15 }, armR: { out: .08 + .05 * si, swing: .05, elbow: .15 }, hipY: -.015 * Math.max(0, -si),
        face: { open: .3 * Math.max(0, -si) + .2 * Math.max(0, si), squint: .3 * Math.max(0, -si), lookY: -.5 * Math.max(0, -si), lookX: .4 } }, sW);
      J_shoulders(p, .03 * si * sW);
    }
    // --- взгляд на автобус: голова вскидывается раньше тела
    const lookW = smooth(seg(w, EV.look, EV.look + .12)) * (1 - smooth(seg(w, EV.dash, EV.dash + .3)));
    if (lookW > 0) { const ov = springStep(w - EV.look, .4, 22);
      patchPose(p, { neckY: .55 * ov, headY: .35 * ov, headX: -.1, chestY: .25 * smooth(seg(w, EV.look + .08, EV.look + .4)), face: { wide: .9 * (1 - seg(w, EV.smile, EV.smile + .5)), lookX: .8, open: .25 } }, lookW);
    }
    // --- посадка: прыжок на ступеньку, разворот, большой палец
    const bW = smooth(seg(w, EV.board - .2, EV.board));
    if (bW > 0) {
      const [bx, bz] = pathXZ(BOARD_X); const upY = .32 * easeOut(seg(w, EV.board, EV.board + .25)); const hop = Math.sin(Math.PI * seg(w, EV.board, EV.board + .3)) * .12;
      const turn = smoother(seg(w, EV.turn, EV.turn + .45));
      const by = Math.PI + turn * Math.PI * .75; // лицом в салон → разворот к камере (наружу, +Z)
      const bp = basePose(); patchPose(bp, p);
      bp.x = bx; bp.z = bz - .35 * easeOut(seg(w, EV.board, EV.board + .3)); bp.yaw = by;
      const c2 = Math.cos(by), s2 = Math.sin(by);
      bp.hipY = upY + hop - .03 - .06 * springStep(w - EV.board - .25, .5, 16) * (w > EV.board + .25 ? 1 : 0);
      bp.footL = { x: bp.x + c2 * .09, y: ANK + upY, z: bp.z - s2 * .09, pitch: 0, roll: 0, yaw: 0, knee: 0 };
      bp.footR = { x: bp.x - c2 * .09, y: ANK + upY, z: bp.z + s2 * .09, pitch: 0, roll: 0, yaw: 0, knee: 0 };
      const th = smooth(seg(w, EV.thumb, EV.thumb + .2)) * (1 - smooth(seg(w, EV.thumbEnd, EV.thumbEnd + .3)));
      const wave = smooth(seg(w, EV.busGo - .3, EV.busGo)) ;
      patchPose(bp, { spineX: .02, chestX: -.04, neckX: 0, chestY: 0, neckY: 0, headY: 0, hipPitch: 0, hipYaw: 0, hipRoll: .04, spineY: 0,
        armR: { swing: -1.35 * th - wave * 0, out: .25 + .2 * th, elbow: 1.6 * th, curl: 1 * th, thumbUp: th, twist: .4 * th, wristX: 0 },
        armL: { swing: .05, out: .15, elbow: .3, curl: .4 },
        face: { smile: 1, open: .25 + .2 * th, squint: .35 * th, lookX: 0, lookY: 0, wide: 0, brow: .5 } });
      if (wave > 0) { const wv = nz[7](w * 3.5); patchPose(bp, { armL: { swing: -2.2, out: .5 + .35 * wv, elbow: .5 + .2 * wv, curl: 0 } }, wave); }
      mixPose(p, bp, bW, p);
    }
    // --- моргание (быстро закрыть, медленнее открыть)
    let bl = 0; for (const b of blinkT) { const d = w - b; if (d > -.06 && d < .16) bl = Math.max(bl, d < 0 ? 1 + d / .06 : 1 - d / .16); }
    p.face.blink = cl(bl);
    p.w = w; P[i] = p;
  }
  springs(P);
  return P;
}
const mix3 = (pre, tf, a, b, c) => tf <= 0 ? a * Math.sin(Math.PI * cl(pre * 1.1)) : b + (c - b) * tf; // руки: назад при подготовке, вверх в полёте
function J_shoulders(p, v) { p.armL.out += v * 2; p.armR.out += v * 2; p.chestX -= v; }
// дыхание: частое после бега, реже со временем; неровное
function breath(w, w0, dur) { const u = Math.max(0, w - w0); const f = 2.6 - 1.2 * cl(u / dur); const ph = u * f + .15 * nz[2](u * 1.3); const x = ph % 1; return x < .35 ? Math.sin(Math.PI * x / .35) : -.4 * Math.sin(Math.PI * (x - .35) / .65); }

// --- пружины: хвост волос и рюкзак реагируют на ускорения головы/корпуса
function springs(P) {
  const n = P.length, dt = 1 / HZ;
  const st = { t: [0, 0, 0, 0], tv: [0, 0, 0, 0], tz: [0, 0, 0, 0], tzv: [0, 0, 0, 0], px: 0, pxv: 0, pz: 0, pzv: 0, py: 0, pyv: 0 };
  const pos = i => { const p = P[Math.max(0, Math.min(n - 1, i))]; return [p.x, p.hipY, p.z, p.yaw, p.chestX + p.spineX]; };
  for (let i = 0; i < n; i++) {
    const a = pos(i - 1), b = pos(i), c = pos(i + 1);
    const ax = (c[0] - 2 * b[0] + a[0]) / dt / dt, ay = (c[1] - 2 * b[1] + a[1]) / dt / dt, az = (c[2] - 2 * b[2] + a[2]) / dt / dt;
    const yaw = b[3], fA = ax * Math.sin(yaw) + az * Math.cos(yaw), sA = ax * Math.cos(yaw) - az * Math.sin(yaw);
    const yawRate = (c[3] - a[3]) / (2 * dt), lean = b[4];
    // хвост: каждое звено догоняет предыдущее (запаздывание по цепочке)
    for (let k = 0; k < 4; k++) {
      const target = (k === 0 ? .15 : 0) - lean * (k === 0 ? .9 : 0) + (k ? st.t[k - 1] * .25 : 0);
      const drive = (k === 0 ? 1 : .35) * (fA * .018 - ay * .012);
      const kk = [90, 70, 55, 45][k], cc = [5, 4.5, 4, 3.6][k];
      st.tv[k] += (-(st.t[k] - target) * kk - st.tv[k] * cc + drive * kk * .5) * dt; st.t[k] += st.tv[k] * dt;
      const dz = (k === 0 ? 1 : .35) * (-sA * .016 + yawRate * .05);
      st.tzv[k] += (-(st.tz[k] - (k ? st.tz[k - 1] * .25 : 0)) * kk - st.tzv[k] * cc + dz * kk * .5) * dt; st.tz[k] += st.tzv[k] * dt;
    }
    st.pxv += (-(st.px) * 160 - st.pxv * 9 + fA * .01 * 160 * .4) * dt; st.px += st.pxv * dt;
    st.pzv += (-(st.pz) * 160 - st.pzv * 9 - sA * .01 * 160 * .4) * dt; st.pz += st.pzv * dt;
    st.pyv += (-(st.py) * 260 - st.pyv * 11 - ay * .003 * 260 * .4) * dt; st.py += st.pyv * dt;
    P[i].sec = { tailX: st.t.map(v => cl(v, -1.2, 2.2)), tailZ: st.tz.map(v => cl(v, -1, 1)), packX: cl(st.px, -.35, .35), packZ: cl(st.pz, -.25, .25), packY: cl(st.py, -.04, .04) };
  }
}
// поза для мирового времени w (интерполяция между шагами)
export function poseAt(P, w) { const f = cl(w * HZ, 0, P.length - 1.0001), i = Math.floor(f), u = f - i; return mixPose(P[i], P[i + 1], u, clonePose(P[i])); }
