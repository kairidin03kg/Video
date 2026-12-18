'use strict';
// ================= POSES (facing right) =================
function pStand(t) { const b = Math.sin(t * 2.2); return PP({ lean: 1 + b, lu: 5, lk: -3, ru: -5, rk: -3, alu: 8 + b, ale: 10, aru: -6 - b, are: 8 }); }
function pWalk(ph, A = 1) {
  const th = TAU * ph, s = Math.sin(th), cA = Math.cos(th), cB = -cA;
  return PP({ lean: 4, lu: 24 * s * A, lk: -(6 + 42 * Math.max(0, cA)) * A, ru: -24 * s * A, rk: -(6 + 42 * Math.max(0, cB)) * A, alu: -20 * s * A + 4, ale: 14, aru: 20 * s * A - 2, are: 14, yOff: -1.5 * Math.abs(cA) * A });
}
function pRun(ph) {
  const th = TAU * ph, s = Math.sin(th), cA = Math.cos(th), cB = -cA;
  return PP({ lean: 14, ht: -4, lu: 42 * s + 10, lk: -(18 + 92 * Math.max(0, cA)), ru: -42 * s + 10, rk: -(18 + 92 * Math.max(0, cB)), alu: -52 * s, ale: 85, aru: 52 * s, are: 85, yOff: -3 * Math.abs(cA) });
}
function pSprint(ph) {
  const th = TAU * ph, s = Math.sin(th), cA = Math.cos(th), cB = -cA;
  return PP({ lean: 26, ht: -10, lu: 56 * s + 26, lk: -(26 + 104 * Math.max(0, cA)), ru: -56 * s + 26, rk: -(26 + 104 * Math.max(0, cB)), alu: -72 * s, ale: 92, aru: 72 * s, are: 92, yOff: -4 * Math.abs(cA) });
}
function pStairs(ph) {
  const th = TAU * ph, s = Math.sin(th), cA = Math.cos(th), cB = -cA;
  return PP({ lean: 15, ht: -6, lu: 40 * s + 30, lk: -(30 + 82 * Math.max(0, cA)), ru: -40 * s + 30, rk: -(30 + 82 * Math.max(0, cB)), alu: -42 * s, ale: 78, aru: 42 * s, are: 78, yOff: -3 * Math.abs(cA) });
}
const P_JUMP = PP({ lean: 20, ht: -8, lu: 78, lk: -48, ru: -28, rk: -78, alu: 150, ale: 20, aru: 122, are: 28 });
const P_CROUCH = PP({ lean: 34, ht: -14, lu: 96, lk: -138, ru: 70, rk: -124, alu: 52, ale: 30, aru: 72, are: 22 });
function pHang(t, kick = 1) { const s = Math.sin(t * 6); return PP({ lean: -2, ht: -12, lu: 10 + 14 * s * kick, lk: -16 - 10 * kick * Math.abs(s), ru: -8 - 14 * s * kick, rk: -18, alu: 176, ale: 0, aru: 172, are: 2 }); }
function pClimb(ph) { const th = TAU * ph, s = Math.sin(th); return PP({ lean: 3, ht: -16, aru: 158 + 16 * s, are: -6 - 18 * Math.max(0, -s), alu: 150 - 16 * s, ale: -6 - 18 * Math.max(0, s), lu: 52 + 26 * s, lk: -100 + 10 * s, ru: 26 - 26 * s, rk: -82 - 10 * s }); }
function pLieBack(t) { return PP({ rot: -90, lean: 0, ht: 6, lu: 10, lk: -22, ru: -4, rk: -10, alu: 40, ale: 40, aru: 112, are: 30 }); }
function pLieFront() { return PP({ rot: 86, lean: 0, ht: -30, lu: 6, lk: -14, ru: -6, rk: -8, alu: 160, ale: 10, aru: 170, are: 4 }); }
function pCrawl(ph) { const s = Math.sin(TAU * ph); return PP({ rot: 72, lean: 0, ht: -30, aru: 96 + 34 * s, are: 18, alu: 96 - 34 * s, ale: 18, lu: 78 + 20 * s, lk: -92, ru: 78 - 20 * s, rk: -92 }); }
function pDuck(t) { const j = Math.sin(t * 30); return PP({ lean: 36 + j, ht: 24, lu: 98, lk: -140, ru: 82, rk: -132, alu: 172, ale: 74, aru: 164, are: 82 }); }
function pHit(k) { return PP({ lean: -38, ht: -24, rot: -24 * k, lu: 36, lk: -26, ru: -30, rk: -12, alu: -70, ale: 20, aru: 128, are: 26 }); }
const P_IMPACT = PP({ lean: 24, ht: 8, lu: 34, lk: -24, ru: -28, rk: -6, aru: 84, are: 4, alu: 80, ale: 8 });
const P_RECOIL = PP({ lean: 14, ht: 2, lu: 30, lk: -20, ru: -26, rk: -6, aru: 104, are: 10, alu: 98, ale: 12 });
const P_OVER = PP({ lean: -8, ht: -8, lu: 26, lk: -14, ru: -24, rk: -4, aru: 204, are: 18, alu: 198, ale: 22 });
function pSwing(p) { // p 0..1 between strikes, 0 = impact
  if (p < .16) return blendP(P_IMPACT, P_RECOIL, easeOut(p / .16));
  if (p < .78) return blendP(P_RECOIL, P_OVER, easeInOut((p - .16) / .62));
  return blendP(P_OVER, P_IMPACT, easeIn((p - .78) / .22));
}
function pThrow(k) { const e = easeOut(clamp(k)); return PP({ lean: lerp(-8, 10, e), ht: -6, lu: 16, lk: -6, ru: -14, rk: -4, alu: lerp(-50, 140, e), ale: lerp(40, 10, e), aru: 6, are: 4 }); }
function pPress(t) { return PP({ lean: 3, lu: 5, lk: -3, ru: -5, rk: -3, alu: 84, ale: 4, aru: -4, are: 4 }); }
function pKneel(t) { return PP({ lean: 8, ht: 12, lu: 4, lk: -88, ru: -4, rk: -92, alu: 14, ale: 20, aru: 20, are: 30 }); }
function pKneelReach(t) { const s = Math.sin(t * 3); return PP({ lean: -4, ht: -24, lu: 4, lk: -88, ru: -4, rk: -92, alu: 128 + 10 * s, ale: -6, aru: 16, are: 20 }); }
function pKneelSad(t) { return PP({ lean: 24, ht: 36, lu: 6, lk: -90, ru: -2, rk: -94, alu: 30, ale: 20, aru: 34, are: 16 }); }
function pProud(t) { const b = Math.sin(t * 2); return PP({ lean: -3, ht: -20 + b, lu: 12, lk: -2, ru: -12, rk: -2, alu: 22, ale: 6, aru: -18, are: 6 }); }
function pFall(k, t) { const f = Math.sin(t * 24); return PP({ rot: -k * 115, lean: -10, ht: -20, lu: 30 + 20 * f, lk: -40, ru: -20 - 20 * f, rk: -30, alu: 150 + 30 * f, ale: 20, aru: 120 - 30 * f, are: 30 }); }
function pShock(t) { const j = Math.sin(t * 50) * 3; return PP({ lean: -14 + j, ht: -20, lu: 14, lk: -10, ru: -12, rk: -6, alu: 150, ale: 20, aru: 140, are: 24 }); }
const hipH = P => manGeom(P).footY * S_MAN;
// hip position that puts a hand (local 'aR' or 'aL') at world (hx, hy)
function placeHand(P, hx, hy, which = 'aR', dir = 1) { const g = manGeom(P); const h = g[which][1]; return [hx - dir * h[0] * S_MAN, hy - h[1] * S_MAN]; }
// interpolate along keys [[t, x], ...]
const track = (t, keys, ease) => kf(t, keys, ease);

// ---- extra poses for this story ----
function pKneelOne(t) { return PP({ lean: 10, ht: -14, lu: 84, lk: -84, ru: -2, rk: -92, alu: 30, ale: 40, aru: 50, are: 30 }); }
function pJog(ph) { return blendP(pWalk(ph, 1.1), pRun(ph), .55); }
const P_POWER = PP({ lean: -6, ht: -16, lu: 16, lk: -6, ru: -16, rk: -4, alu: 150, ale: 34, aru: 136, are: 46 });
function pTired(t) { const b = Math.sin(t * 13); return PP({ lean: 44 + 3 * b, ht: 6, lu: 26, lk: -40, ru: 6, rk: -34, alu: 26, ale: -4, aru: 34, are: -8, yOff: 1.2 * b }); }
// sitting on a stair facing down it (dir -1), phone in the near hand, thumb scrolling
function pSitPhone(t) { const j = Math.sin(t * 11) * (Math.sin(t * 2.3) > 0 ? 1 : 0); return PP({ lean: 10, ht: 26, lu: 100, lk: -96, ru: 92, rk: -90, alu: 40, ale: 30, aru: 58, are: 96 + 6 * j }); }
function pSitFloor(t) { const j = Math.sin(t * 11) * (Math.sin(t * 2.1) > 0 ? 1 : 0); return PP({ lean: 6, ht: 24, lu: 88, lk: -18, ru: 80, rk: -40, alu: 30, ale: 20, aru: 56, are: 98 + 6 * j }); }
function pLiePhone(t) { const j = Math.sin(t * 10) * (Math.sin(t * 1.9) > 0 ? 1 : 0); return PP({ rot: -90, lean: 0, ht: 8, lu: 14, lk: -26, ru: 62, rk: -118, alu: 28, ale: 30, aru: 104 + 3 * j, are: 14 }); }
const P_SAD_SIT = PP({ lean: 22, ht: 34, lu: 88, lk: -18, ru: 80, rk: -40, alu: 22, ale: 34, aru: 28, are: 34 });
const P_PUNCH0 = PP({ lean: -4, ht: -6, lu: 24, lk: -12, ru: -20, rk: -8, aru: -30, are: 110, alu: 40, ale: 70 });
const P_PUNCH1 = PP({ lean: 12, ht: -4, lu: 30, lk: -10, ru: -24, rk: -6, aru: 92, are: 2, alu: 20, ale: 80 });
function pOuch(t) { const h = Math.abs(Math.sin(t * 13)); return PP({ lean: -6, ht: 14, lu: 34, lk: -78, ru: -4, rk: -6, aru: 40, are: 118, alu: 48, ale: 92, yOff: -5 * h }); }

// ================= SCRIPT DATA =================
const STRIKES = [14.23, 14.77, 15.30, 15.84, 16.37, 17.09, 17.62, 18.16];
const WALL = { x: 2760, w: 70, h: 280 };
const CRATES_L = [
  { px: 3400, py: -810, L: 262, f: t => -.7 * Math.sin(2.6 * (t - 20.25)) },
  { px: 3348, py: -810, L: 212, f: t => .8 * Math.sin(2.9 * (t - 21.27)) },
  { px: 3472, py: -810, L: 262, f: t => -.7 * Math.sin(2.7 * (t - 21.6)) },
  { px: 3560, py: -810, L: 250, f: t => .6 * Math.sin(2.4 * (t - 20.9)) },
];
// Motivation's fire (size) and battery (%) over time
const FIRE_K = [[0, .25], [.18, 1.5], [.5, 1.15], [2.0, 1.0], [4.2, .42], [5.0, .16], [5.12, 0], [8.45, 0], [8.55, 1.55], [8.9, 1.15], [10.9, 1.05], [10.91, 0], [15.6, 0], [15.68, .5], [16.3, .36], [16.48, .3], [16.5, 0], [24.3, 0], [24.38, .45], [24.6, .22], [24.65, 0], [37, 0]];
const fireK = t => kf(t, FIRE_K);
const BATT = [[0, 100], [.6, 100], [2.0, 88], [4.2, 34], [5.0, 12], [5.4, 6], [8.45, 4], [8.6, 100], [10.9, 86], [10.92, 0], [15.6, 0], [15.7, 40], [16.5, 0], [24.3, 0], [24.38, 30], [24.65, 0], [37, 0]];
const batt = t => Math.round(kf(t, BATT));
const CHARGES = [8.45, 15.6, 24.3];            // a motivational video on the phone
const EXTINGUISH = [5.12, 10.91, 16.5, 24.65];  // fire goes out -> smoke
function phoneFlash(t) { let f = 0; for (const t0 of CHARGES) f = Math.max(f, smooth(t0 - .03, t0 + .05, t) * (1 - smooth(t0 + .12, t0 + .4, t))); return f; }
const dayAt = t => Math.max(1, Math.round(kf(t, [[0, 1], [.6, 1], [5, 8], [8.5, 22], [13.9, 48], [18.16, 100], [23.6, 150], [28.6, 215], [34.0, 330], [35.3, 365]])));
const BUBBLES = [[.06, 1.3, "LET'S GOOO!"], [4.35, 5.3, 'so tired...'], [8.55, 9.45, "I'M BACK!!!"], [16.42, 17.15, 'OUCH!'], [24.5, 25.35, 'tomorrow...']];

// ================= DISCIPLINE (front lane) =================
const DV = 203, DS0 = 60;
function dsRunX(t) { const u = t - .5; if (u <= 0) return DS0; if (u < .5) return DS0 + DV * u * u; return DS0 + DV * .25 + DV * (u - .5); }
function onStairsL(x) { for (const s of SURF_L) if (s.k === 'stairs' && x >= s.x0 && x <= s.x1) return true; return false; }
function dsState(t) {
  const st = { dir: 1, anchor: 'feet', glow: 0, hammer: null };
  let P, x, y;
  if (t < 13.3) {
    x = dsRunX(t); y = floorL(x);
    const Pm = onStairsL(x) ? pStairs(x / 105) : pJog(x / 130);
    P = t < .5 ? pStand(t) : blendP(pStand(t), Pm, smooth(.5, .9, t));
  } else if (t < 13.65) { x = lerp(dsRunX(13.3), 2632, (t - 13.3) / .35); y = -360; P = blendP(pJog(x / 130), pWalk(x / 90), smooth(13.3, 13.45, t)); }
  else if (t < 14.0) { // picks up the sledgehammer
    const k = (t - 13.65) / .35, b = Math.sin(k * Math.PI);
    x = 2632; y = -360; P = blendP(pStand(t), PP({ lean: 52, ht: 10, lu: 50, lk: -70, ru: 10, rk: -40, aru: 40, are: 20, alu: 30, ale: 20 }), b);
    if (k > .5) st.hammer = { held: 1 };
  } else if (t < 18.3) {
    x = lerp(2632, 2660, smooth(14.0, 14.12, t)); y = -360;
    let tp = 14.0, tn = STRIKES[0];
    for (let i = 0; i < STRIKES.length; i++) { if (t >= STRIKES[i]) { tp = STRIKES[i]; tn = STRIKES[i + 1] || STRIKES[i] + .6; } }
    let p = (t - tp) / (tn - tp);
    if (t < STRIKES[0]) p = .16 + .84 * clamp((t - 14.0) / (STRIKES[0] - 14.0));
    if (t >= STRIKES[STRIKES.length - 1]) p = Math.min(.16, (t - STRIKES[STRIKES.length - 1]) * 1.2);
    P = pSwing(p); st.hammer = { held: 1 };
    if (t > 18.16) P = blendP(P, pStand(t), smooth(18.2, 18.3, t));
  } else if (t < 19.9) { const k = (t - 18.3) / 1.6; x = lerp(2660, 3300, k); y = floorL(x); P = x > 2960 && x < 3260 ? pStairs(x / 105) : pRun(x / 150); st.hammer = t < 18.5 ? { held: 1 } : null; }
  else if (t < 20.25) { x = lerp(3300, 3378, (t - 19.9) / .35); y = -480; P = pWalk(x / 90); }
  else if (t < 20.5) { const k = (t - 20.25) / .25; x = lerp(3378, 3325, easeOut(k)); P = blendP(pHit(k), pLieBack(t), easeIn(k)); y = lerp(-480 - hipH(pWalk(0)), -486, easeIn(k)) - Math.sin(k * Math.PI) * 30; st.anchor = 'hip'; }
  else if (t < 20.85) { x = 3325; y = -486; P = pLieBack(t); st.anchor = 'hip'; }
  else if (t < 21.1) { const k = (t - 20.85) / .25; x = lerp(3325, 3335, k); P = blendP(pLieBack(t), pStand(t), easeInOut(k)); y = lerp(-486, -480 - hipH(pStand(t)), easeInOut(k)); st.anchor = 'hip'; }
  else if (t < 21.15) { x = 3335; y = -480; P = pStand(t); }
  else if (t < 21.4) { x = 3340; y = -480; P = blendP(pStand(t), pDuck(t), Math.sin(clamp((t - 21.15) / .25) * Math.PI)); }
  else if (t < 21.6) { x = lerp(3340, 3440, (t - 21.4) / .2); y = -480; P = pRun(x / 150); }
  else if (t < 21.9) { const k = (t - 21.6) / .3; x = lerp(3440, 3420, k); P = blendP(pHit(k * .6), pLieFront(), easeIn(k)); y = lerp(-480 - hipH(pRun(0)), -487, easeIn(k)); st.anchor = 'hip'; }
  else if (t < 22.5) { x = lerp(3420, 3598, (t - 21.9) / .6); y = -487; P = pCrawl((t - 21.9) * 2.4); st.anchor = 'hip'; }
  else if (t < 22.75) { const k = (t - 22.5) / .25; x = lerp(3598, 3628, k); P = blendP(pCrawl(1.44), pClimb(0), easeInOut(k)); y = lerp(-487, -480 - hipH(pClimb(0)), easeInOut(k)); st.anchor = 'hip'; }
  else if (t < 25.15) {
    const k = (t - 22.75) / 2.4, n = 5, f = k * n, step = Math.floor(f), fr = f - step;
    const prog = (step + easeInOut(fr)) / n;
    x = 3628; P = pClimb(f * .5);
    y = lerp(-480 - hipH(pClimb(0)), placeHand(pHang(t, 0), 3636, -820)[1] + 8, prog) + Math.sin(fr * Math.PI) * -3; st.anchor = 'hip';
  } else if (t < 25.5) {
    const k = (t - 25.15) / .35;
    const top = [3652, -820 - hipH(P_CROUCH)], y0 = placeHand(pHang(t, 0), 3636, -820)[1] + 8;
    if (k < .55) { const e = easeInOut(k / .55); P = blendP(pClimb(1.2), P_CROUCH, e); x = lerp(3628, top[0], e); y = lerp(y0, top[1], e) - Math.sin(e * Math.PI) * 24; }
    else { const e = easeInOut((k - .55) / .45); P = blendP(P_CROUCH, pRun(3670 / 150), e); x = lerp(top[0], 3670, e); y = lerp(top[1], -820 - hipH(pRun(3670 / 150)), e); }
    st.anchor = 'hip';
  } else if (t < 28.6) {
    const k = (t - 25.5) / 3.1; x = lerp(3670, 4776, k < .9 ? k / .9 * .93 : .93 + easeOut((k - .9) / .1) * .07); y = floorL(x);
    P = x > 3900 && x < 4500 ? pStairs(x / 105) : pRun(x / 150);
    if (k > .9) P = blendP(P, pClimb(0), smooth(.9, 1, k));
  } else if (t < 34.0) {
    x = 4788; st.anchor = 'hip';
    const yStart = -1300 - hipH(pClimb(0)), yTop = placeHand(pHang(t, 0), 4796, -1840)[1] + 4;
    if (t < 33.7) { const k = (t - 28.6) / 5.1, n = 11, f = k * n, step = Math.floor(f), fr = f - step; P = pClimb(f * .5); y = lerp(yStart, yTop + 34, (step + easeInOut(fr)) / n); }
    else { const k = (t - 33.7) / .3; P = blendP(pClimb(5.5), pHang(t, .3), easeOut(k)); y = lerp(yTop + 34, yTop, easeOut(k)); }
  } else if (t < 34.55) { P = pHang(t, .5); const hb = placeHand(P, 4796, -1840); x = hb[0]; y = hb[1]; st.anchor = 'hip'; }
  else if (t < 35.3) {
    const k = (t - 34.55) / .75;
    const hb = placeHand(pHang(34.55, .5), 4796, -1840), top = [4822, -1840 - hipH(P_CROUCH)];
    const Pk = PP({ lean: 40, ht: -10, lu: 96, lk: -138, ru: 70, rk: -124, alu: 120, ale: 20, aru: 110, are: 20 });
    if (k < .6) { const e = easeInOut(k / .6); P = blendP(pHang(t, .5), Pk, e); x = lerp(hb[0], top[0], e); y = lerp(hb[1], top[1], e) - Math.sin(e * Math.PI) * 18; }
    else { const e = easeInOut((k - .6) / .4); P = blendP(Pk, P_CROUCH, e); x = top[0]; y = top[1]; }
    st.anchor = 'hip';
  } else if (t < 35.75) { const e = easeInOut((t - 35.3) / .45), PK = pKneelOne(t); P = blendP(P_CROUCH, PK, e); x = lerp(4822, 4838, e); y = lerp(-1840 - hipH(P_CROUCH), -1840 - hipH(PK), e); st.anchor = 'hip'; }
  else if (t < 36.25) { const e = easeInOut((t - 35.75) / .5), PK = pKneelOne(t); P = blendP(PK, pProud(t), e); x = lerp(4838, 4845, e); y = lerp(-1840 - hipH(PK), -1840 - hipH(pProud(t)), e); st.anchor = 'hip'; }
  else { x = 4845; y = -1840; P = pProud(t); }
  if (t > 35.0) st.glow = smooth(35.2, 36.0, t);
  st.x = x; st.y = y; st.P = P;
  return st;
}

// ================= MOTIVATION (back lane) =================
const M0 = 60, MSIT_X = 1230, M_HIT = 2722;
function mtSprintX(t) { const k = clamp((t - .6) / 1.4); return M0 + 460 * (k * k * .9 + k * .1); }
function mtStairX(t) { const k = clamp((t - 2.0) / 2.2); return 520 + 710 * (1 - (1 - k) * (1 - k)); }
function mtDashX(t) { const k = clamp((t - 8.6) / 2.3); return MSIT_X + (M_HIT - MSIT_X) * (k * k * .3 + k * .7); }
function mtState(t) {
  const st = { dir: 1, anchor: 'feet', phone: 0, fire: fireK(t), trail: 0, ghosts: null, dizzy: 0, soot: smooth(31.17, 31.3, t) };
  let P, x, y;
  if (t < .6) { x = M0; y = -300; P = blendP(pStand(t), P_POWER, easeOut(clamp(t / .12))); P.yOff = -7 * Math.sin(clamp(t / .3) * Math.PI); }
  else if (t < 2.0) {
    x = mtSprintX(t); y = floorU(x); P = blendP(P_POWER, pSprint(x / 85), smooth(.6, .72, t)); st.trail = 1;
    st.ghosts = [1, 2, 3].map(k => ({ P: pSprint((x - k * 14) / 85), a: .34 - k * .09, dx: -k * 15, dy: 0 }));
  } else if (t < 4.2) { const k = (t - 2) / 2.2; x = mtStairX(t); y = floorU(x); P = x < 760 ? blendP(pSprint(x / 85), pRun(x / 150), k * 2) : pStairs(x / 95); P.lean += 8 * k; P.ht += 10 * k; st.trail = .9 * (1 - k); }
  else if (t < 5.0) { x = MSIT_X; y = floorU(x); P = blendP(pStairs(MSIT_X / 95), pTired(t), smooth(4.2, 4.42, t)); }
  else if (t < 5.4) { // turns round and sits down on the step
    const k = easeInOut((t - 5.0) / .4), Pt = pTired(t), Ps = pSitPhone(t);
    x = MSIT_X; st.anchor = 'hip'; st.dir = t < 5.12 ? 1 : -1;
    P = blendP(Pt, Ps, k); y = lerp(floorU(x) - hipH(Pt), floorU(x) - 6, k); st.phone = k > .6 ? 1 : 0;
  } else if (t < 8.6) {
    x = MSIT_X; y = floorU(x) - 6; st.anchor = 'hip'; st.dir = -1; P = pSitPhone(t); st.phone = 1;
    const s = smooth(8.45, 8.6, t); P.lean = lerp(P.lean, -12, s); P.ht = lerp(P.ht, -12, s);
  } else if (t < 8.8) { // jumps up and dashes
    const k = easeOut((t - 8.6) / .2), xb = mtDashX(8.8), Pb = pSprint(xb / 85);
    x = lerp(MSIT_X, xb, k); P = blendP(pSitPhone(8.6), Pb, k); st.anchor = 'hip';
    y = lerp(floorU(MSIT_X) - 6, floorU(x) - hipH(Pb), k) - Math.sin(k * Math.PI) * 18; st.trail = 1.2 * k;
  } else if (t < 10.9) {
    x = mtDashX(t); y = floorU(x); P = pSprint(x / 85); st.trail = 1.3;
    st.ghosts = [1, 2, 3, 4].map(k => ({ P: pSprint((x - k * 16) / 85), a: .36 - k * .08, dx: -k * 18, dy: 0 }));
  } else if (t < 11.25) { // smashes into the wall and bounces back
    const k = (t - 10.9) / .35; x = lerp(M_HIT, 2640, easeOut(k)); P = blendP(pHit(k), pLieBack(t), easeIn(k));
    y = lerp(-660 - hipH(pSprint(0)), -666, easeIn(k)) - Math.sin(k * Math.PI) * 34; st.anchor = 'hip';
  } else if (t < 13.2) { x = 2640; y = -666; P = pLieBack(t); st.anchor = 'hip'; st.dizzy = 1; }
  else if (t < 13.7) { const k = easeInOut((t - 13.2) / .5); x = lerp(2640, 2650, k); P = blendP(pLieBack(t), pSitFloor(t), k); y = lerp(-666, -664, k); st.anchor = 'hip'; st.phone = k > .5 ? 1 : 0; st.dizzy = 1 - k; }
  else if (t < 15.75) { x = 2650; y = -664; st.anchor = 'hip'; P = pSitFloor(t); st.phone = 1; if (t > 15.6) { P.ht = lerp(P.ht, -6, smooth(15.6, 15.72, t)); } }
  else if (t < 16.15) { const k = easeInOut((t - 15.75) / .4); x = lerp(2650, 2690, k); P = blendP(pSitFloor(t), pStand(t), k); y = lerp(-664, -660 - hipH(pStand(t)), k); st.anchor = 'hip'; st.phone = k < .4 ? 1 : 0; }
  else if (t < 16.45) {
    x = 2690 + 18 * smooth(16.2, 16.37, t); y = -660; const k = clamp((t - 16.15) / .22);
    P = t > 16.37 ? P_PUNCH1 : k < .7 ? blendP(pStand(t), P_PUNCH0, easeOut(k / .7)) : blendP(P_PUNCH0, P_PUNCH1, easeIn((k - .7) / .3));
  } else if (t < 17.05) { x = lerp(2708, 2684, smooth(16.45, 16.8, t)); y = -660; P = blendP(P_PUNCH1, pOuch(t), smooth(16.45, 16.55, t)); }
  else if (t < 17.6) { const k = easeInOut((t - 17.05) / .55), Po = pOuch(t); x = lerp(2684, 2660, k); P = blendP(Po, pLiePhone(t), k); y = lerp(-660 - hipH(Po), -666, k); st.anchor = 'hip'; st.phone = k > .6 ? 1 : 0; }
  else if (t < 31.17) {
    x = 2660; y = -666; st.anchor = 'hip'; P = pLiePhone(t); st.phone = 1;
    const s = smooth(24.3, 24.42, t) * (1 - smooth(24.62, 25.0, t)); // a spark that dies at once
    if (s > 0) { P = blendP(P, pSitFloor(t), s * .5); }
  } else if (t < 31.6) { x = 2660; y = -666; st.anchor = 'hip'; P = pLiePhone(31.17); P.rot += Math.sin(t * 70) * 7 * (1 - smooth(31.2, 31.6, t)); P.aru = 160; P.are = 10; P.alu = 150; P.ale = 20; P.rk = -60; }
  else if (t < 32.1) { const k = easeInOut((t - 31.6) / .5); x = lerp(2660, 2668, k); P = blendP(pLiePhone(t), P_SAD_SIT, k); y = lerp(-666, -664, k); st.anchor = 'hip'; st.dizzy = k; }
  else { x = 2668; y = -664; st.anchor = 'hip'; P = P_SAD_SIT; st.dizzy = 1; }
  st.x = x; st.y = y; st.P = P;
  return st;
}

// ================= CAMERA =================
function charPos(st, layerU) {
  let x = st.x, y = st.anchor === 'hip' ? st.y : st.y - 62;
  x += O[0] * (WALK + (layerU ? 1 : 0)); y += O[1] * (WALK + (layerU ? 1 : 0));
  return [x, y];
}
function smoothPos(fn, t, layerU) { let sx = 0, sy = 0, n = 0; for (let d = -.3; d <= .301; d += .075) { const p = charPos(fn(clamp(t + d, 0, 37)), layerU); sx += p[0]; sy += p[1]; n++; } return [sx / n, sy / n]; }
const W_KEYS = [[0, .5], [1.0, .5], [2.0, .44], [7.8, .42], [8.3, .5], [8.65, 0], [10.9, 0], [11.7, .4], [13.4, .5], [18.3, .5], [19.3, 1], [23.65, 1], [23.95, 0], [25.3, 0], [25.6, 1], [30.8, 1], [31.05, 0], [32.15, 0], [32.45, 1], [37, 1]];
const Z_KEYS = [[0, 1.0], [1.0, 1.0], [2.0, .8], [7.6, .8], [8.3, 1.0], [8.7, 1.45], [10.85, 1.45], [11.5, 1.0], [13.4, 1.0], [13.9, .96], [18.3, .96], [18.9, 1.0], [23.65, 1.0], [23.95, 1.3], [25.3, 1.3], [25.6, 1.0], [28.3, 1.0], [29.4, .93], [30.8, .93], [31.05, 1.3], [32.15, 1.3], [32.45, .93], [33.6, .93], [35.4, .96], [37, 1.0]];
function camera(t) {
  const h = smoothPos(dsState, t, false), m = smoothPos(mtState, t, true);
  const w = kf(t, W_KEYS, easeInOut);
  const z = kf(t, Z_KEYS, easeInOut);
  const dy = kf(t, [[0, 0], [8.3, 0], [8.75, -10], [10.6, -10], [11.3, 0], [34.6, 0], [36.2, -40], [37, -50]], easeInOut);
  let sh = 0;
  for (const [t0, a, d] of [[.06, 5, .3], [8.5, 6, .3], [10.9, 11, .45], [16.37, 3, .15], [18.16, 12, .5], [20.25, 6, .3], [21.6, 6, .3], [31.17, 10, .45], [34.08, 9, .4], ...STRIKES.slice(0, 7).map(s => [s, 3.5, .18])]) { const age = t - t0; if (age >= 0 && age < d) sh += a * (1 - age / d); }
  const bx = kf(t, [[10.9, 0], [11.6, 60], [18.3, 60], [18.9, 0]], easeInOut);
  return { x: lerp(m[0], h[0], w) + bx + (hash(t * 91.7) - .5) * 2 * sh, y: lerp(m[1], h[1], w) + dy + (hash(t * 37.3) - .5) * 2 * sh, z };
}
