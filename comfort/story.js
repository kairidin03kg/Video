'use strict';
// DISCIPLINE (white) vs COMFORT (purple): timings follow the reference track (drop 8.4 s, snare every ~0.535 s).
const S_MAN = 1.5;
const BED = { x0: -150, x1: 30, top: -60 };          // bedroom bed
const PBED = { x0: 722, x1: 930, top: -58 };          // conjured pink bed in gym
const TV = { x: 512, y: -196, w: 118, h: 66 };
const TABLE = { x: 452 };
const CHAIR1 = { x: 556 };
const SHOWER = { x: 1205 };
const TUB = { x0: 1360, x1: 1500 };
const KTABLE = { x: 1716 };
const FIRE = { x: 2186 };
const WALLC = { x: 2196 };
const T = {
  alarm: 0, sitTry: .35, slam: .8, kick: 2.8, phone: 3.45, toss: 4.5, walk1: 4.62,
  tv: 6.38, chair: 6.62, table: 6.86, ctrl: 7.05, drop: 8.40, tkick: 9.14, tvpunch: 9.68, chairHit1: 10.39, chairHit2: 10.75, kick1: 11.42,
  push1: 12.53, bed: 13.24, burst: 17.16, kick2: 17.42, shower: 18.3, robe: 21.08, robeOff: 22.5,
  pillow: 23.6, swat: 23.92, kchair: 24.64, kbreak: 25.34, fire: 26.42, robe2: 26.77, robe2Off: 28.55, cwall: 28.86,
  p1: 29.37, p2: 29.91, p3: 30.33, wbreak: 30.68, kick3: 31.40, band: 33.0, dissolve: 34.15, jog: 35.1,
};
const STRUGGLE = [13.95, 14.30, 14.84, 15.38, 16.09, 16.44];

// ---------- poses ----------
const P_STAND = PP({ alu: 8, ale: 12, aru: -6, are: 12 });
const P_FIGHT = PP({ lean: 6, lu: 18, lk: -12, ru: -14, rk: -8, alu: 50, ale: 110, aru: 35, are: 115 });
const P_CAST = PP({ lean: 6, lu: 14, lk: -6, ru: -12, rk: -6, alu: 70, ale: 14, aru: 82, are: 4 });
const P_CASTUP = PP({ lean: -6, lu: 14, ru: -12, alu: 150, ale: 10, aru: 168, are: 4 });
const P_HOLD = PP({ ht: 22, alu: 40, ale: 85, aru: 34, are: 88 });
const P_LIE = PP({ rot: -90, lu: 2, lk: 0, ru: -2, rk: 0, alu: 8, ale: 6, aru: 4, are: 6, ht: -4 });
const P_CROUCH = PP({ lean: 22, lu: 72, lk: -118, ru: 52, rk: -104, alu: 30, ale: 90, aru: 10, are: 95 });
const P_PUNCH = PP({ lean: 16, lu: 26, lk: -14, ru: -24, rk: -6, alu: 45, ale: 110, aru: 96, are: 0 });
const P_PUNCHUP = PP({ lean: 6, lu: 20, lk: -10, ru: -22, rk: -6, alu: 45, ale: 110, aru: 140, are: 0, ht: -20 });
const P_KICK = PP({ lean: -20, lu: -6, lk: -4, ru: 104, rk: 0, alu: -40, ale: 40, aru: 60, are: 50 });
const P_WIND = PP({ lean: 10, lu: 30, lk: -40, ru: -30, rk: -30, alu: -30, ale: 80, aru: -50, are: 70 });
const P_SIT = PP({ lean: -6, lu: 88, lk: -88, ru: 82, rk: -84, alu: 30, ale: 40, aru: 26, are: 44 });
const P_FLING = PP({ lean: -6, alu: 150, ale: 20, aru: 160, are: 10, lu: 12, ru: -12 });
const P_SLEEPY = PP({ ht: 34, lean: 4, alu: 4, ale: 4, aru: -2, are: 4 });
const P_BAND = PP({ ht: -6, alu: 150, ale: 120, aru: 146, are: 126 });
const P_BEACKON = PP({ lean: -4, alu: 10, ale: 10, aru: 70, are: 80 });
const P_FLY = PP({ lean: -30, lu: 30, lk: -40, ru: 60, rk: -20, alu: 140, ale: 30, aru: 170, are: 30 });

function walkP(ph, amp = 1, lean = 4) {
  const s = Math.sin(ph), cph = Math.cos(ph);
  return PP({ lean, lu: 26 * s * amp, lk: -(8 + 26 * Math.max(0, -s)) * amp, ru: -26 * s * amp, rk: -(8 + 26 * Math.max(0, s)) * amp,
    alu: -20 * s * amp, ale: 22, aru: 20 * s * amp, are: 22, yOff: -Math.abs(cph) * 1.8 * amp });
}
function runP(ph, amp = 1) {
  const s = Math.sin(ph), cph = Math.cos(ph);
  return PP({ lean: 14, lu: 40 * s * amp, lk: -(12 + 60 * Math.max(0, -s)) * amp, ru: -40 * s * amp, rk: -(12 + 60 * Math.max(0, s)) * amp,
    alu: -42 * s * amp, ale: 75, aru: 42 * s * amp, are: 75, yOff: -Math.abs(cph) * 4 * amp });
}
const breathe = (P, t, a = 1) => Object.assign({}, P, { yOff: (P.yOff || 0) + Math.sin(t * 3.2) * .5 * a, ale: P.ale + Math.sin(t * 3.2) * 2 * a });
const sp = (a, b, t) => easeInOut(clamp((t - a) / (b - a)));
const hitK = (t, th, up = .06, down = .25) => t < th - up ? 0 : t < th ? (t - (th - up)) / up : Math.max(0, 1 - (t - th) / down);

// segment runner: list of [t0, t1, fn(k, t)]
function seg(t, list) {
  for (const s of list) if (t < s[1]) return s[2](clamp((t - s[0]) / (s[1] - s[0])), t);
  const s = list[list.length - 1]; return s[2](1, t);
}
const S = (x, y, P, dir = 1, o = {}) => Object.assign({ x, y, P, dir, anchor: 'feet' }, o);
const LYING = (x, y, P, dir = 1, o = {}) => Object.assign({ x, y, P, dir, anchor: 'hip' }, o);

// ---------- DISCIPLINE ----------
function dState(t) {
  return seg(t, [
    [0, T.sitTry, (k, t) => LYING(-58, -70, breathe(P_LIE, t))],
    [T.sitTry, .62, k => LYING(-58, -70, blendP(P_LIE, PP({ rot: -52, lu: 0, ru: 0, lk: 0, rk: 0, alu: 40, ale: 30, aru: 50, are: 20, ht: 6 }), easeOut(k)))],
    [.62, T.slam, k => LYING(-58, -70, blendP(PP({ rot: -52, lu: 0, ru: 0, lk: 0, rk: 0, alu: 40, ale: 30, aru: 50, are: 20, ht: 6 }), P_LIE, easeIn(k)))],
    [T.slam, 2.62, (k, t) => { const w = STRUG(t, [1.33, 1.86, 2.3]); return LYING(-58, -70 + w * 1.5, Object.assign({}, P_LIE, { rot: -90 + w * 4, lu: 2 + w * 14, ru: -2 - w * 10, alu: 8 + w * 30 })); }],
    [2.62, 2.95, k => LYING(-58, -70, blendP(P_LIE, PP({ rot: -84, lu: 70, lk: -20, ru: 96, rk: 0, alu: 40, ale: 10, aru: 30, are: 10 }), easeOut(k)))],
    [2.95, 3.22, k => { const e = easeOut(k); const pose = blendP(PP({ rot: -84, lu: 70, lk: -20, ru: 96, rk: 0, alu: 40, aru: 30 }), Object.assign({}, P_CROUCH, { rot: 0 }), e);
      return LYING(lerp(-58, -24, e), lerp(-70, BED.top - 36, e) - Math.sin(Math.PI * k) * 26, pose); }],
    [3.22, 3.48, k => { const x = lerp(-24, 46, k), y = lerp(BED.top, FY, k) - Math.sin(Math.PI * k) * 34; return S(x, y, blendP(P_CROUCH, PP({ lean: 6, lu: 20, lk: -30, ru: -20, rk: -30, alu: 70, ale: 30, aru: 60, are: 30 }), Math.sin(Math.PI * k))); }],
    [3.48, 3.68, k => S(46, FY, blendP(P_CROUCH, P_STAND, easeOut(k)))],
    [3.68, T.toss, (k, t) => S(46, FY, blendP(P_STAND, breathe(P_HOLD, t), sp(0, .25, k * .82)))],
    [T.toss, T.walk1, k => S(46, FY, blendP(P_HOLD, PP({ lean: -8, aru: -120, are: 20, alu: 10, ale: 20 }), easeOut(k)))],
    [T.walk1, 6.28, (k, t) => { const x = lerp(46, 342, easeInOut(k)); return S(x, FY, walkP(x / 22)); }],
    [6.28, T.ctrl, (k, t) => S(342, FY, blendP(walkP(342 / 22), breathe(P_STAND, t), sp(0, .3, k)))],
    [T.ctrl, 8.26, (k, t) => S(342, FY, Object.assign(breathe(P_HOLD, t), { ht: 4 }))],
    [8.26, 8.46, k => S(342, FY, k < .45 ? blendP(P_HOLD, PP({ lean: -10, alu: 160, ale: 20, aru: 168, are: 10 }), easeOut(k / .45)) : blendP(PP({ lean: -10, alu: 160, ale: 20, aru: 168, are: 10 }), PP({ lean: 22, alu: 40, ale: 10, aru: 50, are: 10, lu: 20, lk: -20, ru: -20 }), easeIn((k - .45) / .55)))],
    [8.46, 8.98, (k, t) => { const x = lerp(342, 396, easeInOut(k)); return S(x, FY, blendP(walkP(x / 18, 1, 10), P_FIGHT, .4)); }],
    [8.98, 9.32, k => S(396, FY, k < .45 ? blendP(P_FIGHT, P_WIND, k / .45) : blendP(P_WIND, P_KICK, easeOut(clamp((k - .45) / .25))))],
    [9.32, 9.56, k => { const x = lerp(396, 450, easeInOut(k)); return S(x, FY, blendP(P_KICK, P_FIGHT, easeOut(k))); }],
    [9.56, 9.86, k => S(450, FY, k < .4 ? blendP(P_FIGHT, P_CROUCH, k / .4 * .5) : blendP(blendP(P_FIGHT, P_CROUCH, .5), P_PUNCHUP, easeOut(clamp((k - .4) / .2))))],
    [9.86, 10.26, k => S(450, FY, blendP(P_PUNCHUP, P_CROUCH, easeOut(clamp(k / .5))))],
    [10.26, 10.44, k => { const x = lerp(450, 520, easeOut(k)); return S(x, FY - Math.sin(Math.PI * k) * 20, blendP(P_CROUCH, P_PUNCH, easeOut(clamp((k - .3) / .5)))); }],
    [10.44, 10.66, k => S(520, FY, blendP(P_PUNCH, P_FIGHT, easeOut(k)))],
    [10.66, 10.86, k => S(520, FY, k < .45 ? blendP(P_FIGHT, P_WIND, k / .45) : blendP(P_WIND, Object.assign({}, P_PUNCH, { aru: 80, alu: 96, ale: 0, are: 110 }), easeOut((k - .45) / .3)))],
    [10.86, 11.30, k => S(520, FY, blendP(Object.assign({}, P_PUNCH, { aru: 80, alu: 96, ale: 0, are: 110 }), P_WIND, easeInOut(k)))],
    [11.30, 11.58, k => S(lerp(520, 540, k), FY, blendP(P_WIND, P_KICK, easeOut(clamp((k - .2) / .3))))],
    [11.58, 12.30, (k, t) => { const x = lerp(540, 800, easeInOut(k)); return S(x, FY, blendP(blendP(P_KICK, runP(x / 26), clamp(k * 4)), P_CROUCH, sp(.8, 1, k))); }],
    [12.30, 12.46, k => pushup(800, blendP(PP({}), PP({}), 0), 0, k)],
    [12.46, T.bed, (k, t) => pushup(800, null, pushK(t), 1)],
    [T.bed, 16.86, (k, t) => { const w = STRUG(t, STRUGGLE); return LYING(818, -70 - w * 3, Object.assign({}, P_LIE, { rot: 90 + w * 6, lu: w * 18, ru: -w * 12, alu: 8 + w * 50, aru: 4 + w * 40, ht: 4 })); }],
    [16.86, T.burst, k => LYING(818, lerp(-70, -96, easeOut(k)), blendP(Object.assign({}, P_LIE, { rot: 90 }), Object.assign({}, P_CROUCH, { rot: 0 }), easeOut(k)))],
    [T.burst, 17.30, k => S(lerp(818, 846, k), FY - 70 * Math.sin(Math.PI * (.5 + k * .5)), blendP(P_CROUCH, P_FLING, easeOut(k)))],
    [17.30, 17.50, k => S(lerp(846, 912, easeOut(k)), FY - Math.sin(Math.PI * k) * 26, blendP(P_FLING, P_KICK, easeOut(clamp(k / .55))))],
    [17.50, 18.36, (k, t) => { const x = lerp(912, SHOWER.x, easeInOut(k)); return S(x, FY, blendP(P_KICK, walkP(x / 22), clamp(k * 4))); }],
    [18.36, T.robe, (k, t) => S(SHOWER.x + Math.sin(t * 70) * .8, FY, PP({ lean: 2, ht: -10, alu: 26, ale: 100, aru: 22, are: 104, lu: 8, ru: -8 }))],
    [T.robe, T.robeOff - .1, (k, t) => S(SHOWER.x, FY, blendP(PP({ lean: 2, ht: -10, alu: 26, ale: 100, aru: 22, are: 104 }), Object.assign({}, P_SLEEPY, { ht: 30 + Math.sin(t * 2.4) * 6 }), sp(.05, .3, k)))],
    [T.robeOff - .1, T.robeOff + .12, k => S(SHOWER.x, FY, blendP(P_SLEEPY, P_FLING, easeOut(k)))],
    [T.robeOff + .12, 23.46, (k, t) => { const x = lerp(SHOWER.x, KTABLE.x - 52, easeInOut(k)); return S(x, FY, blendP(P_FLING, walkP(x / 22), clamp(k * 5))); }],
    [23.46, T.kchair - .12, (k, t) => { const sw = hitK(t, T.swat, .08, .3); const base = PP({ lean: 26, ht: 18, alu: 60, ale: 40, aru: 70 + 6 * Math.sin(t * 9), are: 36, lu: 6, ru: -6 });
      return S(KTABLE.x - 52, FY, blendP(base, PP({ lean: 0, ht: -10, alu: 60, ale: 40, aru: 160, are: 0 }), sw)); }],
    [T.kchair - .12, T.kbreak, (k, t) => { const e = easeOut(clamp(k / .25)); const w = Math.sin(t * 34) * (k > .3 ? 1 : 0);
      return LYING(KTABLE.x - 58 - 6 * e, lerp(FY - 63, FY - 33, e), blendP(PP({ lean: 26, ht: 18, alu: 60, ale: 40, aru: 70, are: 36 }), Object.assign({}, P_SIT, { alu: 30 + w * 20, aru: 40 - w * 20, lean: -10 + w * 3 }), e)); }],
    [T.kbreak, 25.56, k => S(KTABLE.x - 64, FY - Math.sin(Math.PI * k) * 46, blendP(P_SIT, P_FLING, easeOut(k)))],
    [25.56, 26.40, (k, t) => { const x = lerp(KTABLE.x - 64, 2096, easeInOut(k)); return S(x, FY, blendP(P_FLING, walkP(x / 22), clamp(k * 5))); }],
    [26.40, T.robe2, (k, t) => S(2096, FY, breathe(blendP(walkP(2096 / 22), P_STAND, sp(0, .5, k)), t))],
    [T.robe2, T.robe2Off - .12, (k, t) => S(2096, FY, blendP(P_STAND, Object.assign({}, P_SLEEPY, { ht: 32 + Math.sin(t * 2) * 7, lean: 4 + Math.sin(t * 2) * 3 }), sp(.02, .15, k)))],
    [T.robe2Off - .12, T.robe2Off + .14, k => S(2096, FY, blendP(P_SLEEPY, P_FLING, easeOut(k)))],
    [T.robe2Off + .14, 29.2, k => S(2096, FY, blendP(P_FLING, P_FIGHT, easeOut(clamp(k * 2))))],
    [29.2, 30.9, (k, t) => S(2104, FY, comboPose(t))],
    [30.9, 31.30, k => { const x = lerp(2104, 2300, easeIn(k)); return S(x, FY, blendP(runP(x / 24), P_WIND, sp(.6, 1, k))); }],
    [31.30, 31.62, k => S(lerp(2300, 2330, k), FY, blendP(P_WIND, P_KICK, easeOut(clamp(k / .35))))],
    [31.62, 32.16, (k, t) => { const x = lerp(2330, 2452, easeInOut(k)); return S(x, FY, blendP(P_KICK, walkP(x / 22), clamp(k * 4))); }],
    [32.16, 32.50, (k, t) => S(2452, FY, breathe(blendP(walkP(2452 / 22), P_STAND, easeOut(k)), t))],
    [32.50, 33.40, (k, t) => S(2452, FY, blendP(P_STAND, P_BAND, sp(0, .3, k) * (1 - sp(.75, 1, k))))],
    [33.40, 34.62, (k, t) => S(2452, FY, breathe(blendP(P_STAND, Object.assign({}, P_FIGHT, { lean: 2 }), sp(0, .4, k)), t))],
    [34.62, T.jog, k => { const x = lerp(2452, 2540, k); const y = x < 2494 ? FY : x < 2516 ? 3 : x < 2538 ? 13 : 23; return S(x, lerp(FY, 23, k), walkP(x / 22, 1, 6)); }],
    [T.jog, 37.2, (k, t) => { const x = 2540 + (t - T.jog) * 175; return S(x, 23, runP(x / 26, .9), 1, { band: 1 }); }],
  ]);
}
function STRUG(t, beats) { let w = 0; for (const b of beats) w = Math.max(w, hitK(t, b, .05, .22)); return w * (Math.sin(t * 40) > 0 ? 1 : .6); }
function pushK(t) { // 0 = up, 1 = down
  return Math.max(hitK(t, T.push1, .12, .3), hitK(t, 13.02, .12, .25));
}
function pushup(x, _, down, intoK) {
  const r = lerp(62, 76, down);
  const P = PP({ rot: r, lean: 0, ht: 8, lu: 0, lk: 0, ru: 4, rk: 0, alu: r - 4 - down * 46, ale: down * 96, aru: r - 6 - down * 46, are: down * 96 });
  const legDrop = (MR.thigh + MR.shin) * Math.cos(rad(r)) * S_MAN;
  const st = LYING(x, FY - legDrop + 2, P);
  if (intoK < 1) { st.P = blendP(Object.assign({}, P_CROUCH, { rot: 0 }), P, easeOut(intoK)); st.y = lerp(FY - 39, st.y, easeOut(intoK)); }
  return st;
}
function comboPose(t) {
  const hits = [[T.p1, 'p'], [T.p2, 'p2'], [T.p3, 'p'], [T.wbreak, 'k']];
  let P = P_FIGHT;
  for (const [th, ty] of hits) {
    const k = hitK(t, th, .08, .3);
    if (k > 0) P = blendP(P_FIGHT, ty === 'k' ? P_KICK : ty === 'p2' ? Object.assign({}, P_PUNCH, { aru: 50, are: 110, alu: 96, ale: 0 }) : P_PUNCH, k);
  }
  return P;
}

// ---------- COMFORT ----------
function cState(t) {
  return seg(t, [
    [0, .58, (k, t) => S(124, FY, breathe(P_STAND, t), -1, { glow: .35 })],
    [.58, .78, k => S(124, FY, blendP(P_STAND, P_CASTUP, easeOut(k)), -1, { glow: .4 + .6 * k })],
    [.78, 2.70, (k, t) => S(124, FY, blendP(P_CASTUP, Object.assign({}, P_CAST, { lean: 10 + Math.sin(t * 7) * 2 }), easeOut(clamp(k * 5))), -1, { glow: 1, beam: 'bed' })],
    [2.70, 3.30, k => S(lerp(124, 150, easeOut(k)), FY, blendP(P_CAST, PP({ lean: -14, alu: 30, ale: 60, aru: 40, are: 60 }), easeOut(clamp(k * 2.5))), -1, { glow: .4 })],
    [3.30, 3.70, k => S(150, FY, blendP(PP({ lean: -14, alu: 30, ale: 60, aru: 40, are: 60 }), P_CAST, easeOut(clamp(k * 3))), -1, { glow: 1 })],
    [3.70, T.walk1 + .1, (k, t) => S(150, FY, breathe(Object.assign({}, P_CAST, { alu: 40, ale: 50 }), t), -1, { glow: .8 })],
    [T.walk1 + .1, 6.0, (k, t) => { const x = lerp(150, 604, easeInOut(k)); return S(x, FY, walkP(x / 22), 1, { glow: .35 }); }],
    [6.0, 6.25, (k, t) => S(604, FY, blendP(walkP(604 / 22), P_STAND, k), -1, { glow: .4 })],
    [6.25, 7.22, (k, t) => S(604, FY, blendP(P_STAND, P_CASTUP, easeOut(clamp(k * 4))), -1, { glow: 1 })],
    [7.22, 8.36, (k, t) => S(604, FY, blendP(P_CASTUP, Object.assign({}, P_BEACKON, { are: 70 + Math.sin(t * 12) * 30 }), easeOut(clamp(k * 3))), -1, { glow: .7 })],
    [8.36, 9.9, (k, t) => S(lerp(604, 616, easeOut(clamp(k * 2))), FY, PP({ lean: -16, ht: -10, alu: 40, ale: 70, aru: 60, are: 70, lu: 14, ru: -20 }), -1, { glow: .3 })],
    [9.9, 11.40, (k, t) => S(616, FY, blendP(PP({ lean: -16, alu: 40, ale: 70, aru: 60, are: 70 }), Object.assign({}, P_CAST, { alu: 110, aru: 120 }), easeOut(clamp(k * 4))), -1, { glow: 1, beam: k < .6 ? 'chair' : null })],
    [11.40, 12.0, k => flyBack(616, 990, k, 11.40)],
    [12.0, 12.36, k => getUp(990, FY, k)],
    [12.36, T.bed, (k, t) => S(990, FY, blendP(P_STAND, P_CASTUP, sp(.6, 1, k)), -1, { glow: .3 + .7 * sp(.6, 1, k) })],
    [T.bed, T.burst, (k, t) => { const w = STRUG(t, STRUGGLE); return S(976 - w * 6, FY, Object.assign({}, P_CAST, { lean: 16 - w * 10, alu: 64 + Math.sin(t * 9) * 4, aru: 76 - Math.sin(t * 9) * 4, lu: 24, lk: -14, ru: -26 }), -1, { glow: 1, beam: 'pbed' }); }],
    [T.burst, T.kick2, k => S(976, FY, blendP(P_CAST, PP({ lean: -20, ht: -14, alu: 60, ale: 80, aru: 70, are: 80 }), easeOut(k)), -1, { glow: .3 })],
    [T.kick2, 18.06, k => flyBack(976, 1440, k, T.kick2)],
    [18.06, 18.4, k => getUp(1440, FY, k)],
    [18.4, 20.9, (k, t) => S(1440, FY, Object.assign({}, P_BEACKON, { are: 70 + Math.sin(t * 9) * 32 }), -1, { glow: .7 })],
    [20.9, T.robeOff, (k, t) => S(1440, FY, blendP(P_BEACKON, P_CAST, easeOut(clamp(k * 4))), -1, { glow: 1, beam: k < .15 ? 'robe' : null })],
    [T.robeOff, 23.3, (k, t) => { const x = lerp(1440, 1872, easeInOut(k)); return S(x, FY, walkP(x / 22), 1, { glow: .35 }); }],
    [23.3, T.pillow - .15, k => S(1872, FY, blendP(walkP(1872 / 22), P_STAND, k), -1, { glow: .4 })],
    [T.pillow - .15, 24.3, k => S(1872, FY, k < .25 ? blendP(P_STAND, P_WIND, k / .25) : blendP(P_WIND, PP({ lean: 14, aru: 100, are: 0, alu: 20 }), easeOut(clamp((k - .25) / .2))), -1, { glow: .4 })],
    [24.3, T.kbreak, (k, t) => S(1872, FY, blendP(PP({ lean: 14, aru: 100, are: 0 }), P_CAST, easeOut(clamp(k * 4))), -1, { glow: 1, beam: 'kchair' })],
    [T.kbreak, 25.6, k => S(lerp(1872, 1886, k), FY, blendP(P_CAST, PP({ lean: -18, ht: -12, alu: 40, ale: 60, aru: 50, are: 60 }), easeOut(k)), -1, { glow: .3 })],
    [25.6, 26.30, (k, t) => { const x = lerp(1886, 2290, easeInOut(k)); return S(x, FY, walkP(x / 22), 1, { glow: .35 }); }],
    [26.30, 28.62, (k, t) => S(2290, FY, k < .2 ? blendP(walkP(2290 / 22), P_CAST, k / .2) : breathe(Object.assign({}, P_CAST, { alu: 50, ale: 40 }), t), -1, { glow: 1, beam: (t > T.fire - .12 && t < T.robe2 + .1) ? 'fire' : null })],
    [28.62, 28.9, k => S(2290, FY, blendP(P_CAST, P_CASTUP, easeOut(k)), -1, { glow: 1 })],
    [28.9, T.wbreak, (k, t) => S(2290, FY, Object.assign({}, P_CAST, { lean: 10 + Math.sin(t * 13) * 3 }), -1, { glow: 1, beam: 'wall' })],
    [T.wbreak, T.kick3, k => S(lerp(2290, 2392, easeOut(k)), FY, PP({ lean: -18, ht: -12, alu: 40, ale: 70, aru: 60, are: 70, lu: 14, ru: -20 }), -1, { glow: .3 })],
    [T.kick3, 31.98, k => { const st = flyBack(2392, 2650, k, T.kick3, true); return st; }],
    [31.98, T.dissolve, (k, t) => crawl(t)],
    [T.dissolve, 35.2, (k, t) => Object.assign(crawl(T.dissolve), { fade: k })],
  ]);
}
function flyBack(x0, x1, k, t0, outside) {
  const e = 1 - (1 - k) * (1 - k);
  const x = lerp(x0, x1, e);
  const yEnd = outside ? H.street - 4 : FY;
  if (k < .78) {
    const kk = k / .78;
    const y = lerp(FY, yEnd, kk) - Math.sin(Math.PI * kk) * (outside ? 70 : 52);
    return LYING(x, y - 40, Object.assign({}, P_FLY, { rot: -40 - kk * 330 }), -1, { glow: .2, speed: 1 });
  }
  const kk = (k - .78) / .22;
  return LYING(x, yEnd - 12 + 4 * kk, Object.assign({}, P_LIE, { rot: lerp(-10, -90, easeOut(kk)), lu: 20, ru: 40, alu: 120, aru: 150 }), -1, { glow: .2 });
}
const P_DOWN = Object.assign({}, P_LIE, { rot: -90, lu: 20, ru: 40, alu: 120, aru: 150 });
function getUp(x, yG, k) {
  let P, hy;
  if (k < .5) { const e = easeInOut(k / .5); P = blendP(P_DOWN, P_CROUCH, e); hy = lerp(yG - 8, yG - 39, e); }
  else { const e = easeOut((k - .5) / .5); P = blendP(P_CROUCH, P_STAND, e); hy = lerp(yG - 39, yG - manGeom(P_STAND).footY * S_MAN, e); }
  return LYING(x, hy, P, -1, { glow: .3 });
}
// scrambles backwards on his back, away from DISCIPLINE, still looking at him
function crawl(t) {
  const k = t - 31.98, x = 2650 + k * 24, s = Math.sin(t * 6);
  const P = PP({ rot: -76, ht: 38, lu: 70 + s * 14, lk: -112 - s * 10, ru: 52 - s * 14, rk: -92 + s * 10, alu: -88 + s * 12, ale: 14, aru: -82 - s * 12, are: 14 });
  const e = easeInOut(clamp(k / .35));
  return LYING(x, H.street - lerp(8, 13, e), blendP(P_DOWN, P, e), -1, { glow: .15 });
}
