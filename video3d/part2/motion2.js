// Часть 2: движение. Всё в координатах автобуса (нос +X, дверь +Z), мировое время w, шаг 1/120 с.
// Герой: ходьба/бег с прибитыми стопами, толчки, полёт на кочке, посадка, «дай пять», бег в школу.
// Дети: сидят, следят головой за героем, реагируют на события.
import { basePose, clonePose, mixPose, patchPose, cl, smooth, smoother, easeOut, easeIn, seg, springStep, keyTrack, ANK } from './pose.js';
import { BUS } from './bus2.js';

export const FPS = 30, DUR = 30, FRAMES = DUR * FPS;
// замедления: полёт на кочке и «дай пять»
const WARP = [[0, 0], [8.0, 8.0], [10.4, 8.75], [12.25, 10.6], [13.55, 10.95], [30, 27.4]];
export function W(t) { for (let i = 0; i < WARP.length - 1; i++) { const [a, wa] = WARP[i], [b, wb] = WARP[i + 1]; if (t <= b || i === WARP.length - 2) return wa + (t - a) * (wb - wa) / (b - a); } }
export const WDUR = W(DUR);
export const HZ = 120; const N = Math.ceil(WDUR * HZ) + 4;
const { doorX, Wd, FLOOR } = BUS; const hw = Wd / 2;

export const EV = {
  doorsClose: .25, startle: .52, busGo: 1.0, turn: 1.2, walk: 1.6, sway: 5.4, swayEnd: 6.6, bump: 8.0, land: 8.72,
  lookKid: 9.3, kidGrin: 9.75, kidHand: 10.0, heroHand: 10.3, five: 10.78, laugh0: 10.95, laugh1: 12.3, lookOut: 12.5,
  brake: 15.6, stopped: 16.55, doorsOpen: 16.7, standUp: 17.0, run: 17.35, toStep: 18.9, hop: 19.15, hopLand: 19.5, school: 19.5,
  bell: 20.6, schoolDoorClose: 21.75, inside: 22.15, hide: 22.4, peek: 24.0, peekOut: 24.3, thumb: 24.7,
};
// --- скорость автобуса и путь
function busSpeed(w) { if (w < EV.busGo) return 0; if (w < 5.0) return 9 * smooth(seg(w, EV.busGo, 5.0)); if (w < EV.brake) return 9; if (w < EV.stopped) return 9 * (1 - smooth(seg(w, EV.brake, EV.stopped)) ** .8); return 0; }
const BX = new Float64Array(N); { let x = 0; for (let i = 0; i < N; i++) { BX[i] = x; x += busSpeed(i / HZ) / HZ; } }
export const busX = w => { const f = cl(w * HZ, 0, N - 1.001), i = Math.floor(f); return BX[i] + (BX[i + 1] - BX[i]) * (f - i); };
export const busV = w => busSpeed(w);
export const BUS_STOP_X = busX(EV.stopped + 1);
export const BUMP_X = busX(EV.bump) + BUS.L / 2 + .1; // где переднее колесо попало в яму (мир, от старта автобуса)
// качка кузова: подпрыгивание на яме (перед, потом зад), крен в повороте, клевок при торможении
export function busBody(w) {
  const ft = w - EV.bump, rt = w - EV.bump - (BUS.L / 2 + .1 - (-BUS.L / 2 + 1.7)) / 9;
  const bf = ft > 0 ? Math.exp(-ft * 4) * Math.sin(ft * 22) * .16 : 0, br = rt > 0 ? Math.exp(-rt * 4) * Math.sin(rt * 22) * .16 : 0;
  const y = (bf + br) * .5 + .006 * Math.sin(w * 13) * cl(busSpeed(w) / 9);
  const pitch = (bf - br) * .06 + .045 * Math.sin(Math.PI * seg(w, EV.brake + .4, EV.stopped + .3)) * (w > EV.brake + .4 ? 1 : 0) - .025 * springStep(w - EV.stopped, .3, 9) * (w > EV.stopped ? 1 : 0) * Math.exp(-(w - EV.stopped) * 2);
  const roll = -.05 * Math.sin(Math.PI * seg(w, EV.sway, EV.swayEnd)) + .004 * Math.sin(w * 7.3) * cl(busSpeed(w) / 9);
  return { y, pitch, roll };
}

// --- плавный шум
function vnoise(seed) { const R = []; let s = seed * 9301 + 49297; for (let i = 0; i < 400; i++) { s = (s * 16807) % 2147483647; R.push(s / 2147483647 * 2 - 1); }
  return x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); const a = R[((i % 400) + 400) % 400], b = R[(((i + 1) % 400) + 400) % 400]; return a + (b - a) * u; }; }
const nz = Array.from({ length: 24 }, (_, i) => vnoise(i + 1));

// --- места
export const SEAT = (row, side, pos) => { const x = -BUS.L / 2 + .75 + row * .84; const zc = side * (hw - .5); return { x: x - .04, z: zc + side * (pos === 'win' ? .22 : -.22), yaw: Math.PI / 2 }; };
const HERO_SEAT = SEAT(2, 1, 'aisle');
export const floorAt = (x, z) => z > hw + .22 ? .12 : (z > hw - .06 && Math.abs(x - doorX) < .56 ? .40 : FLOOR);

// --- путь героя (ключи времени): ходьба по салону и бег к школе
const PATH = [
  [0, doorX - .02, .55], [.45, doorX - .02, .55], [.75, doorX - .1, .42], [1.6, doorX - .12, .4],
  [2.2, 3.0, .18], [2.8, 2.4, .02], [3.6, 1.6, 0], [4.6, .5, 0], [5.4, -.3, 0],
  [5.8, -.45, -.12], [6.25, -.52, -.1], [6.6, -.6, 0], [7.9, -1.5, 0], [8.0, -1.56, 0],
];
const PATH2 = [
  [EV.standUp, HERO_SEAT.x, HERO_SEAT.z], [EV.run, HERO_SEAT.x + .2, .32], [17.6, HERO_SEAT.x + .7, .05], [18.6, doorX - .65, .05], [EV.toStep, doorX - .12, hw - .42],
  [EV.hop, doorX, hw + .06], [EV.hopLand, doorX + .1, hw + .85], [20.6, doorX + .25, 5.4], [EV.inside, doorX + .4, 11.1], [EV.hide, doorX + .4, 12.2],
];
function track(keys, k) { return keyTrack(keys.map(r => [r[0], r[k]])); }
const P1x = track(PATH, 1), P1z = track(PATH, 2), P2x = track(PATH2, 1), P2z = track(PATH2, 2);
function rootXZ(w) { if (w <= EV.bump) return [P1x(w), P1z(w)]; if (w < EV.standUp) return [HERO_SEAT.x, HERO_SEAT.z]; return [P2x(w), P2z(w)]; }
const YAW = keyTrack([[0, 0], [1.2, .05], [1.6, -1.0], [2.3, -1.62], [5.4, -1.57], [5.65, -1.15], [6.15, -1.95], [6.6, -1.57], [8.0, -1.57]]);
const YAW2 = keyTrack([[EV.standUp, Math.PI / 2], [17.6, 1.45], [18.6, 1.5], [EV.toStep, .55], [EV.hop, .1], [EV.hopLand, .02], [21.8, .05], [21.95, .85], [EV.inside, .3]]);
export const heroRootXZ = rootXZ;
export const HERO_SEAT_POS = HERO_SEAT;

// --- шаговый движок по ключевому пути (две ноги, перекат, прибитые стопы)
function gait(posAt, wA, wB) {
  const n = Math.ceil((wB - wA) * HZ) + 1; const S = new Float64Array(n + 1), PX = new Float64Array(n + 1), PZ = new Float64Array(n + 1);
  let s = 0; for (let i = 0; i <= n; i++) { const [x, z] = posAt(wA + i / HZ); if (i) s += Math.hypot(x - PX[i - 1], z - PZ[i - 1]); S[i] = s; PX[i] = x; PZ[i] = z; }
  const at = w => { const f = cl((w - wA) * HZ, 0, n - .001), i = Math.floor(f), u = f - i; return [S[i] + (S[i + 1] - S[i]) * u, PX[i] + (PX[i + 1] - PX[i]) * u, PZ[i] + (PZ[i + 1] - PZ[i]) * u]; };
  const posS = (s0) => { let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] < s0) lo = m; else hi = m; } const u = S[hi] > S[lo] ? (s0 - S[lo]) / (S[hi] - S[lo]) : 0; return [PX[lo] + (PX[hi] - PX[lo]) * u, PZ[lo] + (PZ[hi] - PZ[lo]) * u]; };
  const spd = w => (at(w + .04)[0] - at(w - .04)[0]) / .08;
  const out = []; let phi = .62; const plant = {}, lift = {}, prev = { L: true, R: true };
  for (let i = 0; i <= n; i++) { const w = wA + i / HZ, v = spd(w);
    const run = cl((v - 1.6) / 1.4), c = v < .05 ? 0 : (1.7 + .55 * v) * (1 - run) + (3.45 + .15 * v) * run, duty = .62 * (1 - run) + .36 * run; phi += c / 2 / HZ; const T = c > 0 ? 2 / c : 1;
    const g = { v, run, phi, duty, feet: {} };
    for (const [f, off, lat] of [['L', 0, 1], ['R', .5, -1]]) { const pf = ((phi - off) % 1 + 1) % 1, inSt = pf < duty, latW = (.05 * run + .085 * (1 - run)) * lat;
      if (inSt && (!prev[f] || !plant[f])) plant[f] = { s: at(Math.min(wB, w + duty * T / 2))[0] + .02, lat: latW };
      if (!inSt && prev[f]) lift[f] = { s: plant[f] ? plant[f].s : at(w)[0] }; prev[f] = inSt;
      let fs, fy = 0, pitch = 0, fl = latW;
      if (inSt) { fs = plant[f].s; fl = plant[f].lat; const u = pf / duty; pitch = u < .15 ? -(.18 + .12 * (1 - run)) * (1 - u / .15) : u > .55 ? (.85 * run + .5 * (1 - run)) * smooth((u - .55) / .45) : 0;
        if (pitch > 0) { fy = .115 * Math.sin(pitch); fs -= .115 * (1 - Math.cos(pitch)); } else fy = .06 * Math.sin(-pitch); }
      else { const u = (pf - duty) / (1 - duty), wn = w + (1 - pf) * T, sN = at(Math.min(wB, wn + duty * T / 2))[0] + .02, s0 = lift[f] ? lift[f].s : at(w)[0]; fs = s0 + (sN - s0) * smoother(u);
        fy = .115 * Math.sin(.85 * run + .5 * (1 - run)) * (1 - u) + (.1 + .16 * run) * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.08)), .9); pitch = (.85 * run + .5 * (1 - run)) * (1 - smooth(u * 1.6)) - .25 * smooth((u - .7) / .3); }
      const [fx, fz] = posS(fs), [ax, az] = posS(fs + .05), fyw = Math.atan2(ax - fx, az - fz);
      g.feet[f] = { x: fx + Math.cos(fyw) * fl, z: fz - Math.sin(fyw) * fl, y: fy, pitch, inSt }; }
    out.push(g); }
  return w => out[Math.round(cl((w - wA) * HZ, 0, n))];
}
const G1 = gait(w => [P1x(w), P1z(w)], 0, EV.bump), G2 = gait(w => [P2x(w), P2z(w)], EV.standUp, EV.hide);

// --- служебное: точка в осях персонажа → мир (автобуса)
const toW = (x, z, yaw, lx, lz) => [x + Math.cos(yaw) * lx + Math.sin(yaw) * lz, z - Math.sin(yaw) * lx + Math.cos(yaw) * lz];
function feetLocal(p, x, z, yaw, floor, L, R) { // L/R: [lx, ly, lz, pitch] в осях персонажа (lx — влево)
  for (const [f, d] of [['L', L], ['R', R]]) { const [wx, wz] = toW(x, z, yaw, d[0], d[2]); p['foot' + f] = { x: wx, y: floor + d[1], z: wz, pitch: d[3] || 0, roll: 0, yaw: 0, knee: d[4] || 0 }; } }
// сидячая поза (общая для детей и героя): ноги свисают
function seatedPose(p, s, w, life, kick = 0) {
  p.x = s.x; p.z = s.z; p.yaw = s.yaw; p.y = FLOOR;
  patchPose(p, { hipY: -.135, hipZ: -.02, hipPitch: -.06, spineX: .06, chestX: .02, neckX: -.02,
    armL: { swing: -.55, out: .18, elbow: .85, curl: .5 }, armR: { swing: -.55, out: .18, elbow: .85, curl: .5 } });
  const k1 = kick * Math.sin(w * 9 + life), k2 = kick * Math.sin(w * 9 + life + 2.6);
  feetLocal(p, s.x, s.z, s.yaw, FLOOR, [.09, .29 + .05 * k1, .3 + .06 * k1, -.3 + .3 * k1], [-.09, .29 + .05 * k2, .3 + .06 * k2, -.3 + .3 * k2]);
}

// ================= ГЕРОЙ =================
export function buildHero() {
  const P = new Array(N); const T = keyTrack; let yS = FLOOR;
  const blinkT = [1.9, 3.3, 4.9, 7.1, 9.05, 9.9, 12.6, 14.0, 15.3, 16.9, 18.3, 20.2, 23.1, 24.15, 26.6];
  const smileT = T([[0, .9], [EV.doorsClose + .3, .9], [EV.startle, -.2], [1.6, .1], [2.4, .35], [3.4, .25], [4.2, .4], [5.4, .2], [5.6, -.3], [6.6, -.1], [7.9, .2], [EV.bump, -.2], [EV.land + .1, -.3], [EV.lookKid, 0], [EV.kidGrin + .2, .5], [EV.five, 1], [EV.laugh1, 1], [EV.lookOut, .8], [EV.brake, .6], [EV.brake + .3, -.2], [EV.standUp, .3], [EV.run, .2], [EV.bell, -.2], [EV.inside, .2], [EV.peek, .6], [EV.thumb, 1], [WDUR, 1]]);
  const browT = T([[0, .3], [EV.startle, 1], [1.4, .4], [2.4, .6], [3.6, .7], [5.4, .3], [5.55, 1], [6.6, .5], [EV.bump, 1], [EV.land + .3, 1], [EV.lookKid, .5], [EV.five, .8], [EV.laugh1, .5], [EV.brake + .2, 1], [EV.standUp, -.2], [EV.run, -.3], [EV.bell, 1], [EV.bell + .4, -.3], [EV.inside, .5], [EV.peek, .4], [WDUR, .5]]);
  const browInT = T([[0, 0], [EV.startle, 0], [2.4, -.2], [3.6, -.3], [EV.bump, 0], [EV.lookKid, 0], [EV.brake, 0], [EV.standUp, .7], [EV.run, .9], [EV.bell, 0], [EV.bell + .4, .9], [EV.inside, .2], [EV.peek, 0], [WDUR, 0]]);
  // взгляд по сторонам при проходе: смотрит на детей то влево, то вправо
  const glance = T([[1.6, 0], [2.3, .7], [2.9, .7], [3.3, -.8], [3.9, -.8], [4.3, .6], [4.9, .2], [5.4, 0]]);
  for (let i = 0; i < N; i++) {
    const w = i / HZ; let p = basePose();
    const [x, z] = rootXZ(w);
    const inA = w <= EV.bump, inD = w >= EV.standUp && w < EV.hide;
    const g = inA ? G1(w) : inD ? G2(w) : null;
    const v = g ? g.v : 0, run = g ? g.run : 0, act = cl(v / 1.0);
    const yaw = inA ? YAW(w) : inD ? YAW2(w) : HERO_SEAT.yaw;
    const fwd = g ? Math.cos(2 * Math.PI * (g.phi - .03)) : 0, bob = g ? Math.cos(4 * Math.PI * (g.phi - g.duty / 2)) : 0;
    const floor = floorAt(x, z); yS += (floor - yS) * (w > EV.toStep - .1 && w < EV.hopLand + .2 ? .08 : .2);
    patchPose(p, { x, z, yaw, y: yS,
      hipY: act * (-(.025 + .03 * run) - (.022 + .018 * run) * bob), hipYaw: act * -(.07 + .06 * run) * fwd, hipRoll: act * .045 * Math.cos(4 * Math.PI * ((g ? g.phi : 0) - .1)) * (1 - .5 * run), hipPitch: act * (.05 + .07 * run),
      spineX: act * (.04 + .12 * run), chestX: act * (.03 + .08 * run), chestY: act * (.1 + .08 * run) * fwd, neckY: act * -(.06 + .05 * run) * fwd, neckX: -act * (.05 + .13 * run), headX: -act * .03 * bob,
      armL: { swing: act * (.95 * run + .4 * (1 - run)) * fwd, out: .12 + .06 * run, elbow: .25 + act * (1.25 * run + .15) + .25 * run * Math.max(0, -fwd), curl: .4 + .55 * run, twist: .25 * run },
      armR: { swing: -act * (.95 * run + .4 * (1 - run)) * fwd, out: .12 + .06 * run, elbow: .25 + act * (1.25 * run + .15) + .25 * run * Math.max(0, fwd), curl: .4 + .55 * run, twist: .25 * run },
      face: { open: .2 * run + .08, smile: smileT(w), brow: browT(w), browIn: browInT(w) } });
    // стопы: из шагового движка, а стоя — стойка вокруг корпуса
    const st = 1 - smooth(act);
    if (g) for (const f of ['L', 'R']) { const ft = g.feet[f]; const fl = floorAt(ft.x, ft.z); p['foot' + f] = { x: ft.x, y: fl + ANK + ft.y, z: ft.z, pitch: ft.pitch, roll: 0, yaw: 0, knee: 0 }; }
    if (st > 0 && g) { const pS = basePose(); feetLocal(pS, x, z, yaw, floor, [.085, ANK, -.01], [-.085, ANK, .02]); for (const f of ['L', 'R']) p['foot' + f] = mixPose(p['foot' + f], pS['foot' + f], st, {}); }
    // жизнь в паузах
    const life = (k, sc) => nz[k](w * sc);
    patchPose(p, { hipX: .01 * life(0, .5), hipRoll: .02 * life(1, .45), chestX: .012 * life(3, .9), headY: .05 * life(4, .35), headZ: .03 * life(5, .4), face: { lookX: .2 * life(4, .5) } }, st);
    // --- 0. двери захлопнулись перед носом: отпрыгнула, руки вверх
    if (w < 1.7) { const a = springStep(w - EV.startle, .35, 16) * (w > EV.startle ? 1 : 0), d = 1 - smooth(seg(w, 1.0, 1.5)), k = a * d;
      const pre = smooth(seg(w, 0, .2)) * (1 - smooth(seg(w, EV.doorsClose, EV.startle)));
      patchPose(p, { armR: { swing: -1.35 * pre, out: .25, elbow: 1.6 * pre, curl: pre, thumbUp: pre, twist: .4 * pre } }, pre);
      patchPose(p, { hipY: -.05 * k, spineX: -.25 * k, chestX: -.15 * k, neckX: .2 * k, armL: { swing: -1.2 * k, out: .7 * k + .1, elbow: 1.2 * k, curl: .05 }, armR: { swing: -1.2 * k, out: .7 * k + .1, elbow: 1.2 * k, curl: .05, thumbUp: 0 },
        face: { wide: 1 * k, open: .6 * k, brow: 1, smile: -.3 * k } }, cl(k * 1.2)); }
    // --- 1. в проходе: держится за лямки рюкзака, смотрит на детей
    const strap = smooth(seg(w, 1.6, 2.1)) * (1 - smooth(seg(w, EV.sway, EV.sway + .15))) + smooth(seg(w, 6.6, 7.0)) * (1 - smooth(seg(w, 7.85, EV.bump)));
    if (strap > 0) patchPose(p, { armL: { swing: -.35, out: .05, elbow: 2.0, curl: 1, twist: .3 }, armR: { swing: -.35, out: .05, elbow: 2.0, curl: 1, twist: .3 }, chestX: .05, neckY: glance(w) * .6, headY: glance(w) * .4, face: { lookX: glance(w) * .7 } }, strap);
    // --- 2. поворот автобуса: шатается, руки мельницей, хватается за спинку справа
    if (w > EV.sway - .1 && w < EV.swayEnd + .3) { const u = w - EV.sway, k = smooth(seg(w, EV.sway, EV.sway + .12)) * (1 - smooth(seg(w, EV.swayEnd - .2, EV.swayEnd + .25)));
      const lean = Math.sin(Math.PI * seg(w, EV.sway, EV.swayEnd)), grab = smooth(seg(w, EV.sway + .45, EV.sway + .65));
      patchPose(p, { hipRoll: -.15 * lean, spineZ: .22 * lean, chestZ: .15 * lean, neckZ: -.2 * lean, hipY: -.04 * lean, spineX: .1,
        armL: { swing: -1.4 * Math.sin(u * 11) * (1 - grab * .3), out: .9 + .3 * Math.sin(u * 9), elbow: .5, curl: .1 },
        armR: { swing: -1.0 * (1 - grab) + -.9 * grab + -1.3 * Math.sin(u * 11 + 2) * (1 - grab), out: .6 * (1 - grab) + 1.0 * grab, elbow: .5 - .2 * grab, curl: .1 + .9 * grab, wristX: -.3 * grab },
        face: { wide: .9 * (1 - grab * .5), open: .55, brow: 1, smile: -.3 } }, k); }
    // --- 3. полёт на кочке: подбросило, разворот в воздухе, плюх на сиденье
    if (w > EV.bump - .05 && w < EV.land + .6) {
      const u = cl((w - EV.bump) / (EV.land - EV.bump)), [sx, sz] = rootXZ(EV.bump);
      const fp = basePose(); patchPose(fp, p);
      const fy = FLOOR + .72 * Math.sin(Math.PI * Math.min(1, u * 1.08)) * (1 - .2 * u);
      const ry = -Math.PI / 2 + Math.PI * smoother(u);
      fp.x = sx + (HERO_SEAT.x - sx) * smoother(u); fp.z = sz + (HERO_SEAT.z - sz) * smoother(u); fp.yaw = ry; fp.y = fy;
      const sit = smooth(seg(u, .55, 1));
      patchPose(fp, { hipY: -.135 * sit - .05 * Math.sin(Math.PI * u), hipPitch: -.06 * sit - .2 * Math.sin(Math.PI * u), spineX: .2 * Math.sin(Math.PI * u), chestX: .1, neckX: -.1, headX: -.15 * Math.sin(Math.PI * u),
        armL: { swing: -2.5 + 2.0 * sit, out: .9 - .7 * sit, elbow: .4 + .4 * sit, curl: 0 }, armR: { swing: -2.3 + 1.8 * sit, out: 1.0 - .8 * sit, elbow: .4 + .4 * sit, curl: 0, thumbUp: 0, twist: 0, wristX: 0 },
        face: { wide: 1, open: .9 - .3 * sit, brow: 1.1, smile: -.2, browIn: 0 } });
      const tuck = Math.sin(Math.PI * cl(u * 1.1));
      feetLocal(fp, fp.x, fp.z, ry, fy, [.1, -.04 + .25 * tuck + (.29 - (-.04)) * sit * 0, .1 + .25 * tuck, .3], [-.1, -.04 + .3 * tuck, .05 + .2 * tuck, .4]);
      if (u >= 1) { seatedPose(fp, HERO_SEAT, w, 1.3, 0); const b = springStep(w - EV.land, .3, 18); fp.hipY = -.135 + -.06 * (1 - b) * Math.exp(-(w - EV.land) * 3); patchPose(fp, { armL: { swing: -1.3, out: .6, elbow: .5, curl: .1 }, armR: { swing: -1.3, out: .6, elbow: .5, curl: .1 }, face: { wide: 1, open: .5, brow: 1, smile: -.2 } }, 1 - smooth(seg(w, EV.land + .15, EV.land + .55))); }
      const k = smooth(seg(w, EV.bump - .05, EV.bump + .02)); mixPose(p, fp, k, p);
    }
    // --- 4. сидит: смотрит на соседа, «дай пять», смех, смотрит в окно; торможение
    if (w >= EV.land + .6 && w < EV.run + .25) {
      const sp = basePose(); patchPose(sp, p); seatedPose(sp, HERO_SEAT, w, 1.3, (w > EV.laugh0 && w < EV.laugh1 + .5 ? .35 : .12));
      const lk = smooth(seg(w, EV.lookKid, EV.lookKid + .25)) * (1 - smooth(seg(w, EV.lookOut, EV.lookOut + .4)));
      const hand = smooth(seg(w, EV.heroHand, EV.five - .05)) * (1 - smooth(seg(w, EV.five + .25, EV.laugh0 + .4)));
      const hit = springStep(w - EV.five, .25, 30) * (w > EV.five ? 1 : 0) * Math.exp(-(w - EV.five) * 4);
      const laugh = smooth(seg(w, EV.laugh0, EV.laugh0 + .2)) * (1 - smooth(seg(w, EV.laugh1, EV.laugh1 + .4)));
      const lo = smooth(seg(w, EV.lookOut, EV.lookOut + .5)) * (1 - smooth(seg(w, EV.brake, EV.brake + .2)));
      const lurch = w > EV.brake ? Math.sin(Math.PI * seg(w, EV.brake + .2, EV.stopped + .2)) - .4 * springStep(w - EV.stopped - .2, .3, 10) * Math.exp(-(w - EV.stopped) * 2.5) * (w > EV.stopped + .2 ? 1 : 0) : 0;
      const stand = smooth(seg(w, EV.standUp, EV.run + .2));
      patchPose(sp, { neckY: -.5 * lk, headY: -.35 * lk, chestY: -.15 * lk, face: { lookX: -.8 * lk } }, 1);
      if (hand > 0) patchPose(sp, { armL: { swing: -2.3, out: .55, elbow: .35 - .2 * hit, curl: 0, wristX: -.2, twist: .3 }, chestY: .25, chestZ: .1 * hit, face: { open: .4, wide: .4 + .5 * hit } }, hand);
      if (laugh > 0) { const lb = Math.abs(Math.sin(w * 10)); patchPose(sp, { spineX: -.12 - .06 * lb, chestX: -.08, neckX: -.18 - .08 * lb, headX: -.1, hipY: -.135 + .015 * lb, armL: { swing: -.9, out: .35, elbow: 1.3, curl: .7 }, armR: { swing: -.9, out: .35, elbow: 1.3, curl: .7 }, face: { blink: 1, smile: 1, open: .5 + .3 * lb } }, laugh); }
      if (lo > 0) patchPose(sp, { neckY: -.75, headY: -.45, chestY: -.3, spineX: .1, face: { lookX: -.9, wide: .5, open: .35, smile: .9 } }, lo);
      if (lurch) patchPose(sp, { spineX: .06 + .55 * lurch, chestX: .25 * lurch, neckX: -.3 * lurch, armL: { swing: -.55 - .9 * lurch, out: .3, elbow: .4 }, armR: { swing: -.55 - .9 * lurch, out: .3, elbow: .4 }, face: { wide: .9 * Math.abs(lurch), open: .6 * Math.abs(lurch) } }, 1);
      // встаёт: руки упираются в сиденье, толчок
      if (stand > 0) { const sp2 = basePose(); patchPose(sp2, p); patchPose(sp2, { armL: { swing: .3, out: .3, elbow: .2, curl: .2 }, armR: { swing: .3, out: .3, elbow: .2, curl: .2 }, spineX: .35 * (1 - stand), face: { browIn: .7, brow: -.2, open: .3 } }, 1); mixPose(sp, sp2, stand, sp); }
      const k = w < EV.standUp ? 1 : 1 - smooth(seg(w, EV.standUp + .05, EV.run + .25)); mixPose(p, sp, w < EV.standUp ? 1 : Math.max(k, 0), p);
    }
    // --- 5. прыжок со ступеньки на тротуар
    if (w > EV.hop - .15 && w < EV.hopLand + .35) { const u = cl((w - EV.hop) / (EV.hopLand - EV.hop)), pre = smooth(seg(w, EV.hop - .15, EV.hop));
      const air = w > EV.hop && w < EV.hopLand; const yA = .40 + (.12 - .40) * u + (air ? .35 * Math.sin(Math.PI * u) : 0);
      const land = w > EV.hopLand ? springStep(w - EV.hopLand, .4, 16) : 0, lk = w > EV.hopLand ? Math.exp(-(w - EV.hopLand) * 6) : 0;
      const hp = basePose(); patchPose(hp, p); if (air) { hp.y = yA; feetLocal(hp, p.x, p.z, p.yaw, yA, [.1, ANK + .18 * Math.sin(Math.PI * u), .12], [-.1, ANK + .1 * Math.sin(Math.PI * u), -.15, .5]); }
      patchPose(hp, { hipY: -.08 * pre * (air ? 0 : 1) - .12 * lk, spineX: .2, armL: { swing: air ? -2.2 : -.5, out: .6, elbow: .4 }, armR: { swing: air ? -2.0 : -.5, out: .6, elbow: .4 }, face: { wide: .6, open: .5, smile: .6 } }, 1);
      mixPose(p, hp, smooth(seg(w, EV.hop - .15, EV.hop)) * (1 - smooth(seg(w, EV.hopLand + .1, EV.hopLand + .35))), p); }
    // --- 6. бег к школе: звонок — глаза круглые, ускорение; протиснулась боком в дверь
    if (w > EV.bell && w < EV.hide) { const k = smooth(seg(w, EV.bell, EV.bell + .15)) * (1 - smooth(seg(w, EV.bell + .5, EV.bell + .8)));
      patchPose(p, { neckX: -.2, face: { wide: 1, open: .7, brow: 1.1 } }, k);
      const sq = smooth(seg(w, 21.8, 21.95)) * (1 - smooth(seg(w, EV.inside, EV.hide)));
      patchPose(p, { armL: { swing: .2, out: .05, elbow: .6 }, armR: { swing: .2, out: .05, elbow: .6 }, chestY: -.3, face: { squint: .6, open: .3, smile: -.2 } }, sq); }
    // --- 7. выглядывает из двери школы, палец вверх, подмигивает
    if (w >= EV.peek) { const pk = basePose(); const px = doorX + .55, pz = 11.15; patchPose(pk, { x: px, z: pz, yaw: Math.PI, y: .12 });
      feetLocal(pk, px, pz, Math.PI, .12, [.09, ANK, -.05], [-.09, ANK, .08]);
      const out = smooth(seg(w, EV.peekOut, EV.peekOut + .35)), th = smooth(seg(w, EV.thumb, EV.thumb + .25)), bob = Math.sin((w - EV.thumb) * 5) * th;
      patchPose(pk, { hipRoll: .1 * out, spineZ: -.25 * out, chestZ: -.2 * out, neckZ: .3 * out, headZ: .1 * out, spineX: .08 * out,
        armR: { swing: -1.35 * th, out: .3 + .2 * th, elbow: 1.6 * th, curl: th, thumbUp: th, twist: .4 * th }, armL: { swing: -.2, out: .1, elbow: .4 },
        hipY: .01 * bob, face: { smile: 1, open: .25 + .2 * th, squint: .5 * th, brow: .6, lookX: 0 } });
      p = pk; }
    // --- моргание
    let bl = 0; for (const b of blinkT) { const d = w - b; if (d > -.06 && d < .16) bl = Math.max(bl, d < 0 ? 1 + d / .06 : 1 - d / .16); }
    p.face.blink = Math.max(p.face.blink || 0, cl(bl)); p.w = w; p.hidden = w > EV.hide && w < EV.peek; P[i] = p;
  }
  springs(P);
  return P;
}

// ================= ДЕТИ =================
// описание: место, внешность, действия (события)
export const KIDS = [
  { name: 'Лёва', seat: [7, 1, 'win'], look: { hair: 'short', hairCol: 0x2a1a10, hood: 0x3a7bd5, hoodD: 0x2a5aa5, jog: 0x6a5a40, skin: 0xe8b48c, skinHex: '#e8b48c', eye: ['#3a2010', '#7a4a20', '#c08a50'] }, acts: [['wave', 1.7, 3.0]] },
  { name: 'Гоша', seat: [6, -1, 'aisle'], look: { hair: 'spiky', hairCol: 0xe0a030, hood: 0x44b05a, hoodD: 0x2f8a44, jog: 0x30364a, skin: 0xffd6b8, skinHex: '#ffd6b8', eye: ['#1d5a2a', '#3aa050', '#9fe0a0'] }, acts: [['bag', 3.55, 3.9]] },
  { name: 'Соня', seat: [5, 1, 'aisle'], look: { hair: 'tails', hairCol: 0x5a2a12, hood: 0xf08ac0, hoodD: 0xd06aa0, jog: 0x4a3a6a, skin: 0xffe1c8, skinHex: '#ffe1c8', eye: ['#5a2a8a', '#9a5ad0', '#d8b0ff'] }, acts: [['no', 4.2, 5.0]] },
  { name: 'Тимур', seat: [4, -1, 'win'], look: { hair: 'short', hairCol: 0x111111, hood: 0xffb020, hoodD: 0xe09010, jog: 0x2a2a3a, skin: 0xc68a5e, skinHex: '#c68a5e', eye: ['#2a1608', '#5a3818', '#a07040'] }, acts: [] },
  { name: 'Вика', seat: [4, 1, 'win'], look: { hair: 'bun', hairCol: 0x2a1a10, hood: 0x8a62f0, hoodD: 0x6a42d0, jog: 0x30304a, skin: 0xe8b48c, skinHex: '#e8b48c', eye: ['#1a2a6a', '#3a5ad0', '#a0c0ff'] }, acts: [['bagseat', 0, 0]] },
  { name: 'Миша', seat: [2, 1, 'win'], look: { hair: 'spiky', hairCol: 0x8a4a1a, hood: 0x22b8c8, hoodD: 0x1890a0, jog: 0x3a3a52, skin: 0xffd6b8, skinHex: '#ffd6b8', eye: ['#1a4a2a', '#2a9a5a', '#90e0b0'] }, acts: [['misha', 0, 0]] },
  { name: 'Даша', seat: [2, -1, 'aisle'], look: { hair: 'tails', hairCol: 0xe0b040, hood: 0xff7060, hoodD: 0xe05040, jog: 0x2a3a5a, skin: 0xffe1c8, skinHex: '#ffe1c8', eye: ['#1a3a8a', '#3a7ae0', '#a0d0ff'] }, acts: [['laugh', EV.laugh0 + .1, EV.laugh1]] },
  { name: 'Артём', seat: [3, -1, 'aisle'], look: { hair: 'short', hairCol: 0x3a2214, hood: 0x5a6a7a, hoodD: 0x404e5c, jog: 0x2a2a30, skin: 0xffd6b8, skinHex: '#ffd6b8', eye: ['#3a2010', '#7a4a20', '#c08a50'] }, acts: [] },
  { name: 'Ника', seat: [1, -1, 'win'], look: { hair: 'bun', hairCol: 0x111111, hood: 0xffd040, hoodD: 0xe0b020, jog: 0x5a3a2a, skin: 0xc68a5e, skinHex: '#c68a5e', eye: ['#2a1608', '#5a3818', '#a07040'] }, acts: [] },
  { name: 'Олег', seat: [0, 1, 'win'], look: { hair: 'spiky', hairCol: 0x2a1a10, hood: 0xe8344a, hoodD: 0xc0223a, jog: 0x2a2a40, skin: 0xe8b48c, skinHex: '#e8b48c', eye: ['#3a2010', '#7a4a20', '#c08a50'] }, acts: [] },
];
export function buildKids(HP) {
  const heroHead = w => { const p = HP[Math.round(cl(w * HZ, 0, HP.length - 1))]; return [p.x, (p.y || FLOOR) + 1.25 + (p.hipY || 0), p.z]; };
  return KIDS.map((K, ki) => {
    const s = SEAT(...K.seat); const P = new Array(N); const blinkOff = ki * .73;
    for (let i = 0; i < N; i++) { const w = i / HZ, p = basePose(); seatedPose(p, s, w, ki * 1.7, .08 + .06 * ((ki * 7) % 3));
      const life = (k, sc) => nz[(k + ki * 3) % 24](w * sc);
      patchPose(p, { chestX: .02 * life(0, .6), headZ: .05 * life(1, .4), chestY: .05 * life(2, .3), armL: { swing: -.55 + .1 * life(3, .5) }, armR: { swing: -.55 + .1 * life(4, .5) }, face: { smile: .3 + .2 * life(5, .3) } });
      // следит головой за героем (с запаздыванием), пока она в салоне
      const hh = heroHead(w - .22), dx = hh[0] - s.x, dz = hh[2] - s.z; const ang = Math.atan2(dx, dz) - s.yaw; const a = Math.atan2(Math.sin(ang), Math.cos(ang));
      const inBus = w < EV.toStep && !(w > EV.land + .6 && w < EV.standUp) ? 1 : 0; const dist = Math.hypot(dx, dz);
      const track = inBus * cl(1.6 - dist * .28) * (w < 1.2 ? smooth(seg(w, .6, 1.2)) : 1);
      const ty = cl(a, -1.9, 1.9) * track;
      patchPose(p, { neckY: ty * .55, headY: ty * .35, chestY: ty * .2, face: { lookX: cl(ty, -1, 1) * .6, wide: .4 * track * (w < 2.5 ? 1 : 0) } }, 1);
      // кочка: всех подбрасывает (задние ряды сильнее)
      const bt = w - EV.bump - (s.x < -1 ? .09 : 0); if (bt > 0 && bt < 1.2) { const b = Math.exp(-bt * 3.5) * Math.abs(Math.sin(bt * 11)) * (s.x < -1 ? 1 : .7);
        patchPose(p, { y: FLOOR + .1 * b, armL: { swing: -1.6 * b - .55, out: .5 * b + .18, elbow: .5 }, armR: { swing: -1.6 * b - .55, out: .5 * b + .18, elbow: .5 }, face: { wide: 1 * Math.min(1, b * 3), open: .6 * Math.min(1, b * 3), brow: 1 } }, 1); }
      // торможение: все клюют вперёд
      if (w > EV.brake) { const l = Math.sin(Math.PI * seg(w, EV.brake + .2, EV.stopped + .2)); patchPose(p, { spineX: .06 + .4 * l, neckX: -.25 * l, armL: { swing: -.55 - .6 * l }, armR: { swing: -.55 - .6 * l } }, 1); }
      for (const [a0, t0, t1] of K.acts) {
        if (a0 === 'wave') { const k = smooth(seg(w, t0, t0 + .2)) * (1 - smooth(seg(w, t1 - .2, t1))); patchPose(p, { armL: { swing: -2.6, out: .4 + .35 * Math.sin(w * 12), elbow: .5 + .3 * Math.sin(w * 12), curl: 0 }, face: { smile: 1, open: .4 } }, k); }
        if (a0 === 'bag') { const k = smooth(seg(w, t0 - .25, t0)) * (1 - smooth(seg(w, t1 + .6, t1 + 1.0))); patchPose(p, { chestY: -.5, spineX: .15, armR: { swing: -.9, out: .9, elbow: .3, curl: .2 }, armL: { swing: -.8, out: .6, elbow: .6, curl: .2 }, face: { smile: -.3, browIn: .9, brow: -.3, squint: .4 } }, k); }
        if (a0 === 'no') { const k = smooth(seg(w, t0, t0 + .15)) * (1 - smooth(seg(w, t1 - .2, t1))); patchPose(p, { headY: p.headY + .35 * Math.sin((w - t0) * 14), armL: { swing: -1.0, out: .2, elbow: 1.8, curl: 1 }, armR: { swing: -1.0, out: .2, elbow: 1.8, curl: 1 }, face: { smile: -.2, browIn: .6, squint: .3 } }, k); }
        if (a0 === 'laugh') { const k = smooth(seg(w, t0, t0 + .2)) * (1 - smooth(seg(w, t1, t1 + .4))); const lb = Math.abs(Math.sin(w * 10 + 1)); patchPose(p, { spineX: -.1 - .05 * lb, neckX: -.15, armL: { swing: -.9, out: .3, elbow: 1.4 }, face: { blink: 1, smile: 1, open: .5 + .3 * lb } }, k); }
        if (a0 === 'misha') { // сосед: шок → улыбка → ладонь → «дай пять» → смех → окно
          const shock = smooth(seg(w, EV.land, EV.land + .1)) * (1 - smooth(seg(w, EV.lookKid + .2, EV.kidGrin)));
          const lkH = smooth(seg(w, EV.land, EV.land + .2)) * (1 - smooth(seg(w, EV.lookOut, EV.lookOut + .4)));
          const hand = smooth(seg(w, EV.kidHand, EV.kidHand + .3)) * (1 - smooth(seg(w, EV.five + .25, EV.laugh0 + .4))), hit = springStep(w - EV.five, .25, 30) * (w > EV.five ? 1 : 0) * Math.exp(-(w - EV.five) * 4);
          const laugh = smooth(seg(w, EV.laugh0, EV.laugh0 + .2)) * (1 - smooth(seg(w, EV.laugh1, EV.laugh1 + .4))), lo = smooth(seg(w, EV.lookOut, EV.lookOut + .5)) * (1 - smooth(seg(w, EV.brake, EV.brake + .2)));
          if (lkH > 0) patchPose(p, { neckY: .45, headY: .3, chestY: .15, face: { lookX: .7 } }, lkH);
          if (shock > 0) patchPose(p, { spineX: -.15, armL: { swing: -1.2, out: .5, elbow: 1.2, curl: .1 }, armR: { swing: -1.2, out: .5, elbow: 1.2, curl: .1 }, face: { wide: 1, open: .7, brow: 1.1, smile: -.2 } }, shock);
          patchPose(p, { face: { smile: .3 + .7 * smooth(seg(w, EV.kidGrin, EV.kidGrin + .3)) } }, w > EV.kidGrin && w < EV.brake ? 1 : 0);
          if (hand > 0) patchPose(p, { armR: { swing: -2.3, out: .55, elbow: .35 - .2 * hit, curl: 0, wristX: -.2, twist: .3 }, chestY: -.3, face: { open: .4, wide: .3 + .5 * hit } }, hand);
          if (laugh > 0) { const lb = Math.abs(Math.sin(w * 10 + .7)); patchPose(p, { spineX: -.12 - .06 * lb, neckX: -.18, armR: { swing: -.9, out: .35, elbow: 1.3 }, face: { blink: 1, smile: 1, open: .5 + .3 * lb } }, laugh); }
          if (lo > 0) patchPose(p, { neckY: -.5, headY: -.3, chestY: -.2, face: { lookX: -.8, wide: .5, open: .35, smile: .9 } }, lo);
        }
      }
      // моргание
      const bp = 2.3 + (ki % 3) * .6; const ph = ((w + blinkOff) % bp) / bp; p.face.blink = Math.max(p.face.blink || 0, ph > .96 ? 1 - Math.abs(ph - .98) / .02 : 0);
      p.w = w; P[i] = p; }
    springs(P);
    return { K, seat: s, P };
  });
}
// водитель: руки на руле, голова к двери на остановках
export function buildDriver() {
  const s = { x: BUS.L / 2 - 1.0, z: -.6, yaw: Math.PI / 2 }; const P = new Array(N);
  for (let i = 0; i < N; i++) { const w = i / HZ, p = basePose(); seatedPose(p, s, w, 0, 0); p.y = FLOOR + .02;
    const look = Math.max(1 - smooth(seg(w, .9, 1.4)), smooth(seg(w, EV.stopped, EV.stopped + .3)) * (1 - smooth(seg(w, 19.5, 20))));
    const steer = Math.sin(Math.PI * seg(w, EV.sway, EV.swayEnd)) * .6;
    patchPose(p, { armL: { swing: -1.35, out: .25, elbow: .7, curl: .9 }, armR: { swing: -1.35, out: .25, elbow: .7, curl: .9 }, chestZ: .05 * steer, neckY: -.9 * look, headY: -.4 * look, face: { smile: .5 } });
    feetLocal(p, s.x, s.z, s.yaw, FLOOR, [.09, ANK, .42], [-.09, ANK, .42]);
    p.face.blink = ((w % 3.1) > 3.0) ? 1 : 0; p.w = w; P[i] = p; }
  springs(P); return P;
}
export const DRIVER_STEER = w => Math.sin(Math.PI * seg(w, EV.sway, EV.swayEnd)) * 1.2;

// --- пружины: облако и рюкзак
function springs(P) {
  const n = P.length, dt = 1 / HZ; const st = { t: [0, 0, 0, 0], tv: [0, 0, 0, 0], tz: [0, 0, 0, 0], tzv: [0, 0, 0, 0], px: 0, pxv: 0, pz: 0, pzv: 0, py: 0, pyv: 0 };
  const pos = i => { const p = P[Math.max(0, Math.min(n - 1, i))]; const b = busBody(p.w || 0); return [p.x, (p.y || 0) + p.hipY + b.y, p.z, p.yaw, p.chestX + p.spineX]; };
  for (let i = 0; i < n; i++) { const a = pos(i - 1), b = pos(i), c = pos(i + 1);
    const ax = (c[0] - 2 * b[0] + a[0]) / dt / dt, ay = (c[1] - 2 * b[1] + a[1]) / dt / dt, az = (c[2] - 2 * b[2] + a[2]) / dt / dt;
    const yaw = b[3], fA = ax * Math.sin(yaw) + az * Math.cos(yaw), sA = ax * Math.cos(yaw) - az * Math.sin(yaw), yawRate = (c[3] - a[3]) / (2 * dt), lean = b[4];
    for (let k = 0; k < 4; k++) { const target = (k === 0 ? .15 : 0) - lean * (k === 0 ? .9 : 0) + (k ? st.t[k - 1] * .25 : 0), drive = (k === 0 ? 1 : .35) * (fA * .018 - ay * .012);
      const kk = [90, 70, 55, 45][k], cc = [5, 4.5, 4, 3.6][k]; st.tv[k] += (-(st.t[k] - target) * kk - st.tv[k] * cc + drive * kk * .5) * dt; st.t[k] += st.tv[k] * dt;
      const dz = (k === 0 ? 1 : .35) * (-sA * .016 + yawRate * .05); st.tzv[k] += (-(st.tz[k] - (k ? st.tz[k - 1] * .25 : 0)) * kk - st.tzv[k] * cc + dz * kk * .5) * dt; st.tz[k] += st.tzv[k] * dt; }
    st.pxv += (-(st.px) * 160 - st.pxv * 9 + fA * .01 * 160 * .4) * dt; st.px += st.pxv * dt; st.pzv += (-(st.pz) * 160 - st.pzv * 9 - sA * .01 * 160 * .4) * dt; st.pz += st.pzv * dt;
    st.pyv += (-(st.py) * 260 - st.pyv * 11 - ay * .003 * 260 * .4) * dt; st.py += st.pyv * dt;
    P[i].sec = { tailX: st.t.map(v => cl(v, -1.2, 2.2)), tailZ: st.tz.map(v => cl(v, -1, 1)), packX: cl(st.px, -.35, .35), packZ: cl(st.pz, -.25, .25), packY: cl(st.py, -.04, .04) }; }
}
export function poseAt(P, w) { const f = cl(w * HZ, 0, P.length - 1.0001), i = Math.floor(f), u = f - i; const o = mixPose(P[i], P[i + 1], u, clonePose(P[i])); o.hidden = P[i].hidden; return o; }
