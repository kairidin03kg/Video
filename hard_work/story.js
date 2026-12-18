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
function pWalkCase(ph) { const P = pWalk(ph, .85); P.aru = 3 + 4 * Math.sin(TAU * ph); P.are = 2; P.alu = 44 + 3 * Math.sin(TAU * ph); P.ale = 76; P.lean = 2; P.ht = 12; return P; }
function pStandCase(t) { const P = pStand(t); P.aru = 2; P.are = 2; P.alu = 44 + 2 * Math.sin(t * 2); P.ale = 76; P.ht = 12; return P; }
function pPressCase(t) { const P = pStandCase(t); P.alu = 64; P.ale = 2; P.ht = -2; return P; }
// Hard Work at the gate
const P_PRESS_HW = PP({ lean: 2, lu: 5, lk: -3, ru: -5, rk: -3, aru: 64, are: 2, alu: 10, ale: 14 });
function pPull(t) { const j = Math.sin(t * 38) * 2; return PP({ lean: -16 + j, ht: -14, lu: 40, lk: -56, ru: 6, rk: -40, alu: 94, ale: 12, aru: 88, are: 16 }); }
const P_HOLD0 = PP({ lean: 8, ht: -12, lu: 94, lk: -132, ru: 80, rk: -124, alu: 168, ale: 10, aru: 174, are: 6 });
const P_HOLD1 = PP({ lean: 4, ht: -10, lu: 66, lk: -100, ru: 54, rk: -92, alu: 170, ale: 8, aru: 176, are: 4 });
function pHold(t) { const P = blendP(P_HOLD0, P_HOLD1, smooth(4.12, 4.45, t)); P.lean += Math.sin(t * 44) * 2; return P; }
function pKneelOne(t) { return PP({ lean: 10, ht: -14, lu: 84, lk: -84, ru: -2, rk: -92, alu: 30, ale: 40, aru: 50, are: 30 }); }

const hipH = P => manGeom(P).footY * S_MAN;
// hip position that puts a hand (local 'aR' or 'aL') at world (hx, hy)
function placeHand(P, hx, hy, which = 'aR', dir = 1) { const g = manGeom(P); const h = g[which][1]; return [hx - dir * h[0] * S_MAN, hy - h[1] * S_MAN]; }
// interpolate along keys [[t, x], ...]
const track = (t, keys, ease) => kf(t, keys, ease);

// ================= SCRIPT DATA =================
const UB = { x: 2900, y: -1045, r: 95 };
const STRIKES = [14.23, 14.77, 15.30, 15.84, 16.37, 17.09, 17.62, 18.16];
const BOULDER_X = 2855, BOULDER_R = 95;
const GATE = { x: 740, w: 46, h: 210 };   // same x in both lanes (lane coords)
const BTN_X = 720;
// Money's gate slides up on its own after he presses the button
function gateU(t) { return -410 - 250 * easeInOut(clamp((t - 2.95) / .4)); }
// Hard Work's gate stays shut: he lifts it with his own hands, slides under, it slams down
function hwHandY(t) { const st = hwState(t); const g = manGeom(st.P); return manXform(st.x, st.y, S_MAN, st.P, { anchor: st.anchor }, g.aR[1])[1]; }
function gateL(t) {
  if (t < 3.95) return { y: -110, shake: t > 3.25 ? Math.sin(t * 70) * 1.2 : 0 };
  if (t <= 4.6) return { y: Math.min(-110, lerp(-110, hwHandY(t) + 2, smooth(3.97, 4.2, t))), shake: Math.sin(t * 60) };
  const y0 = gateL(4.6).y;
  if (t < 4.8) return { y: y0, shake: 0 };
  return { y: lerp(y0, -110, easeIn(clamp((t - 4.8) / .1))), shake: 0 };
}
// money stacks: start (6) and final (12)
const STACKS0 = Array.from({ length: 6 }, (_, k) => ({ x: 110 + 32 * k, w: 32, h: 18.4 * (k + 1), t0: .24 + k * .075 }));
const STACKS1 = Array.from({ length: 12 }, (_, k) => ({ x: 4545 + 18 * k, w: 18, h: 22 * (k + 1), t0: 28.55 + k * .055 }));
function stackH(st, t, tEnd) {
  let h = st.h * easeOut(clamp((t - st.t0) / .14));
  if (tEnd && t > tEnd) h *= 1 - easeIn(clamp((t - tEnd) / .35));
  return h;
}
function stackTop(stacks, x, base, t, tEnd) {
  for (const s of stacks) if (x >= s.x - 2 && x < s.x + s.w) return base - stackH(s, t, tEnd);
  return base;
}
const PLANKS = Array.from({ length: 8 }, (_, k) => ({ x: 2400 + 25 * k, t0: 11.35 + k * .075 }));
// crates (lower): pivots, lengths, swing fns
const CRATES_L = [
  { px: 3400, py: -1120, L: 262, f: t => -.7 * Math.sin(2.6 * (t - 20.25)) },
  { px: 3348, py: -1120, L: 212, f: t => .8 * Math.sin(2.9 * (t - 21.27)) },
  { px: 3472, py: -1120, L: 262, f: t => -.7 * Math.sin(2.7 * (t - 21.6)) },
  { px: 3560, py: -1120, L: 250, f: t => .6 * Math.sin(2.4 * (t - 20.9)) },
];
const CRATES_U = [
  { px: 3360, py: -1520, L: 196, f: t => .55 * Math.sin(2.2 * t + 1) },
  { px: 3470, py: -1520, L: 196, f: t => .6 * Math.sin(2.5 * t + 2.4) },
  { px: 3580, py: -1520, L: 196, f: t => .55 * Math.sin(2.3 * t + .3) },
];
const LIFT = { x: 3705, w: 80, h: 150 };
function liftBottom(t) { return t < 23.05 ? -1130 : t < 24.55 ? lerp(-1130, -1550, easeInOut((t - 23.05) / 1.5)) : -1550; }

// ================= HARD WORK =================
function hwState(t) {
  const st = { dir: 1, anchor: 'feet', glow: 0, ghosts: null, hammer: null };
  let P, x, y;
  const standHip = hipH(pStand(0));
  if (t < .95) { x = lerp(40, 365, t / .95); y = floorL(x); P = pRun(x / 150); }
  else if (t < 1.15) {
    const k = (t - .95) / .2, e = easeOut(k);
    const Pa = pRun(365 / 150), Pb = pHang(t, .4);
    P = blendP(Pa, blendP(P_JUMP, Pb, k), e);
    const hb = placeHand(Pb, 412, -110);
    x = lerp(365, hb[0], e); y = lerp(-hipH(Pa), hb[1], e) - Math.sin(k * Math.PI) * 18; st.anchor = 'hip';
  } else if (t < 1.45) {
    const k = (t - 1.15) / .3;
    P = blendP(pHang(t, .3), pClimb(k * 1.2), .5);
    const hb = placeHand(P, 412, -110);
    x = hb[0]; y = hb[1]; st.anchor = 'hip';
  } else if (t < 1.75) {
    const k = (t - 1.45) / .3;
    const Pc = blendP(pHang(t, .3), pClimb(1.2), .5);
    const hb = placeHand(Pc, 412, -110);
    const crouchHip = [432, -110 - hipH(P_CROUCH)];
    if (k < .55) { const e = easeInOut(k / .55); P = blendP(Pc, P_CROUCH, e); x = lerp(hb[0], crouchHip[0], e); y = lerp(hb[1], crouchHip[1], e) - Math.sin(e * Math.PI) * 26; }
    else { const e = easeInOut((k - .55) / .45); const Pr = pRun(452 / 150); P = blendP(P_CROUCH, Pr, e); x = lerp(crouchHip[0], 452, e); y = lerp(crouchHip[1], -110 - hipH(Pr), e); }
    st.anchor = 'hip';
  } else if (t < 2.3) {
    const k = (t - 1.75) / .55; x = lerp(452, 655, easeOut(k) * .6 + k * .4); y = -110;
    P = blendP(pRun(x / 150), pWalk(x / 90), smooth(.55, 1, k));
  } else if (t < 2.6) { x = lerp(655, 676, (t - 2.3) / .3); y = -110; P = pWalk(x / 90); }
  else if (t < 2.95) { x = 676; y = -110; P = blendP(pStand(t), P_PRESS_HW, Math.sin(clamp((t - 2.6) / .35) * Math.PI)); }
  else if (t < 3.15) { const k = (t - 2.95) / .2; x = lerp(676, 706, k); y = -110; P = blendP(pWalk(x / 90), pPull(t), easeInOut(k)); }
  else if (t < 3.95) { x = 706 + Math.sin(t * 60) * .8; y = -110; P = pPull(t); }
  else if (t < 4.6) {
    const e = easeInOut(clamp((t - 3.95) / .22));
    x = lerp(706, GATE.x + GATE.w / 2 - 4, e); y = -110; P = blendP(pPull(t), pHold(t), e);
  } else if (t < 4.86) { // dives head first and slides under the gate
    const k = (t - 4.6) / .26, e = easeOut(k), P0 = pHold(4.6);
    P = blendP(P0, pLieFront(), smooth(0, .4, k)); st.anchor = 'hip';
    const x0 = GATE.x + GATE.w / 2 - 4, y0 = -110 - hipH(P0);
    x = lerp(x0, 905, e); y = lerp(y0, -119, smooth(0, .45, k));
  } else if (t < 5.1) {
    const k = (t - 4.86) / .24, e = easeInOut(k); st.anchor = 'hip';
    P = blendP(pLieFront(), P_CROUCH, e); x = lerp(905, 915, k); y = lerp(-119, -110 - hipH(P_CROUCH), e);
  } else if (t < 5.6) { const k = (t - 5.1) / .5; x = lerp(915, 1100, k); y = floorL(x); P = blendP(P_CROUCH, pRun(x / 150), smooth(0, .3, k)); }
  else if (t < 8.5) { // walking up an escalator that runs DOWN: barely moving
    const k = (t - 5.6) / 2.9; x = lerp(1100, 1290, k); y = floorL(x);
    P = pStairs((x + SURF_L[2].speed * (t - 5.6)) / 125); P.lean += 4;
  } else if (t < 10.9) {
    x = lerp(1290, 2000, (t - 8.5) / 2.4); y = floorL(x);
    P = blendP(pStairs(x / 80), pSprint(x / 80), .5);
    st.glow = smooth(8.5, 8.7, t) * (1 - smooth(10.7, 11.2, t));
    st.ghosts = [1, 2, 3].map(k => ({ P: blendP(pStairs((x - k * 9) / 80), pSprint((x - k * 9) / 80), .5), a: .22 - k * .06, dx: -k * 11, dy: k * 7 }));
  } else if (t < 12.15) { x = lerp(2000, 2345, (t - 10.9) / 1.25); y = floorL(x); P = pRun(x / 150); st.glow = 1 - smooth(10.7, 11.2, t); }
  else if (t < 12.95) { const k = (t - 12.15) / .8; x = lerp(2345, 2600, k); y = -670 - 130 * Math.sin(Math.PI * k); P = blendP(pRun(2345 / 150), P_JUMP, smooth(0, .2, k)); if (k > .75) P = blendP(P, P_CROUCH, smooth(.75, 1, k) * .6); }
  else if (t < 13.25) { const k = (t - 12.95) / .3; x = lerp(2600, 2612, k); y = -670; P = blendP(P_CROUCH, pStand(t), smooth(.4, 1, k)); }
  else if (t < 13.45) { x = lerp(2612, 2632, (t - 13.25) / .2); y = -670; P = pWalk(x / 90); }
  else if (t < 13.8) { // pick up the hammer
    const k = (t - 13.45) / .35, b = Math.sin(k * Math.PI);
    x = 2632; y = -670; P = blendP(pStand(t), PP({ lean: 52, ht: 10, lu: 50, lk: -70, ru: 10, rk: -40, aru: 40, are: 20, alu: 30, ale: 20 }), b);
    if (k > .5) st.hammer = { held: 1 };
  } else if (t < 18.3) {
    x = lerp(2632, 2660, smooth(13.8, 14.0, t)); y = -670;
    // hammer swing timing
    let tp = 13.84, tn = STRIKES[0];
    for (let i = 0; i < STRIKES.length; i++) { if (t >= STRIKES[i]) { tp = STRIKES[i]; tn = STRIKES[i + 1] || STRIKES[i] + .6; } }
    let p = (t - tp) / (tn - tp);
    if (t < STRIKES[0]) p = .16 + .84 * clamp((t - 13.84) / (STRIKES[0] - 13.84));
    if (t >= STRIKES[STRIKES.length - 1]) p = Math.min(.16, (t - STRIKES[STRIKES.length - 1]) * 1.2);
    P = pSwing(p); st.hammer = { held: 1 };
    if (t > 18.16) P = blendP(P, pStand(t), smooth(18.2, 18.3, t));
  } else if (t < 19.9) { const k = (t - 18.3) / 1.6; x = lerp(2660, 3300, k); y = floorL(x); P = x > 2960 && x < 3260 ? pStairs(x / 105) : pRun(x / 150); st.hammer = t < 18.5 ? { held: 1 } : null; }
  else if (t < 20.25) { x = lerp(3300, 3378, (t - 19.9) / .35); y = -790; P = pWalk(x / 90); }
  else if (t < 20.5) { const k = (t - 20.25) / .25; x = lerp(3378, 3325, easeOut(k)); P = blendP(pHit(k), pLieBack(t), easeIn(k)); y = lerp(-790 - hipH(pWalk(0)), -796, easeIn(k)) - Math.sin(k * Math.PI) * 30; st.anchor = 'hip'; }
  else if (t < 20.85) { x = 3325; y = -796; P = pLieBack(t); st.anchor = 'hip'; }
  else if (t < 21.1) { const k = (t - 20.85) / .25; x = lerp(3325, 3335, k); P = blendP(pLieBack(t), pStand(t), easeInOut(k)); y = lerp(-796, -790 - hipH(pStand(t)), easeInOut(k)); st.anchor = 'hip'; }
  else if (t < 21.15) { x = 3335; y = -790; P = pStand(t); }
  else if (t < 21.4) { x = 3340; y = -790; P = blendP(pStand(t), pDuck(t), Math.sin(clamp((t - 21.15) / .25) * Math.PI)); }
  else if (t < 21.6) { x = lerp(3340, 3440, (t - 21.4) / .2); y = -790; P = pRun(x / 150); }
  else if (t < 21.9) { const k = (t - 21.6) / .3; x = lerp(3440, 3420, k); P = blendP(pHit(k * .6), pLieFront(), easeIn(k)); y = lerp(-790 - hipH(pRun(0)), -797, easeIn(k)); st.anchor = 'hip'; }
  else if (t < 22.5) { x = lerp(3420, 3598, (t - 21.9) / .6); y = -797; P = pCrawl((t - 21.9) * 2.4); st.anchor = 'hip'; }
  else if (t < 22.75) { const k = (t - 22.5) / .25; x = lerp(3598, 3628, k); P = blendP(pCrawl(1.44), pClimb(0), easeInOut(k)); y = lerp(-797, -790 - hipH(pClimb(0)), easeInOut(k)); st.anchor = 'hip'; }
  else if (t < 25.15) {
    const k = (t - 22.75) / 2.4, n = 5, f = k * n, step = Math.floor(f), fr = f - step;
    const prog = (step + easeInOut(fr)) / n;
    x = 3628; P = pClimb(f * .5);
    y = lerp(-790 - hipH(pClimb(0)), placeHand(pHang(t, 0), 3640 - 4, -1130)[1] + 8, prog) + Math.sin(fr * Math.PI) * -3; st.anchor = 'hip';
  } else if (t < 25.5) {
    const k = (t - 25.15) / .35;
    const top = [3652, -1130 - hipH(P_CROUCH)], y0 = placeHand(pHang(t, 0), 3636, -1130)[1] + 8;
    if (k < .55) { const e = easeInOut(k / .55); P = blendP(pClimb(1.2), P_CROUCH, e); x = lerp(3628, top[0], e); y = lerp(y0, top[1], e) - Math.sin(e * Math.PI) * 24; }
    else { const e = easeInOut((k - .55) / .45); P = blendP(P_CROUCH, pRun(3670 / 150), e); x = lerp(top[0], 3670, e); y = lerp(top[1], -1130 - hipH(pRun(3670 / 150)), e); }
    st.anchor = 'hip';
  } else if (t < 28.6) {
    const k = (t - 25.5) / 3.1; x = lerp(3670, 4776, k < .9 ? k / .9 * .93 : .93 + easeOut((k - .9) / .1) * .07); y = floorL(x);
    P = x > 3900 && x < 4500 ? pStairs(x / 105) : pRun(x / 150);
    if (k > .9) P = blendP(P, pClimb(0), smooth(.9, 1, k));
  } else if (t < 34.0) {
    x = 4788; st.anchor = 'hip';
    const yStart = -1610 - hipH(pClimb(0)), yTop = placeHand(pHang(t, 0), 4796, -2150)[1] + 4;
    if (t < 33.7) { const k = (t - 28.6) / 5.1, n = 11, f = k * n, step = Math.floor(f), fr = f - step; P = pClimb(f * .5); y = lerp(yStart, yTop + 34, (step + easeInOut(fr)) / n); }
    else { const k = (t - 33.7) / .3; P = blendP(pClimb(5.5), pHang(t, .3), easeOut(k)); y = lerp(yTop + 34, yTop, easeOut(k)); }
  } else if (t < 34.55) { P = pHang(t, .5); const hb = placeHand(P, 4796, -2150); x = hb[0]; y = hb[1]; st.anchor = 'hip'; }
  else if (t < 35.3) {
    const k = (t - 34.55) / .75;
    const hb = placeHand(pHang(34.55, .5), 4796, -2150), top = [4822, -2150 - hipH(P_CROUCH)];
    const Pk = PP({ lean: 40, ht: -10, lu: 96, lk: -138, ru: 70, rk: -124, alu: 120, ale: 20, aru: 110, are: 20 });
    if (k < .6) { const e = easeInOut(k / .6); P = blendP(pHang(t, .5), Pk, e); x = lerp(hb[0], top[0], e); y = lerp(hb[1], top[1], e) - Math.sin(e * Math.PI) * 18; }
    else { const e = easeInOut((k - .6) / .4); P = blendP(Pk, P_CROUCH, e); x = top[0]; y = top[1]; }
    st.anchor = 'hip';
  } else if (t < 35.75) { const e = easeInOut((t - 35.3) / .45), PK = pKneelOne(t); P = blendP(P_CROUCH, PK, e); x = lerp(4822, 4838, e); y = lerp(-2150 - hipH(P_CROUCH), -2150 - hipH(PK), e); st.anchor = 'hip'; }
  else if (t < 36.25) { const e = easeInOut((t - 35.75) / .5), PK = pKneelOne(t); P = blendP(PK, pProud(t), e); x = lerp(4838, 4845, e); y = lerp(-2150 - hipH(PK), -2150 - hipH(pProud(t)), e); st.anchor = 'hip'; }
  else { x = 4845; y = -2150; P = pProud(t); }
  if (t > 35.0) st.glow = Math.max(st.glow, smooth(35.2, 36.0, t));
  st.x = x; st.y = y; st.P = P;
  return st;
}

// ================= MONEY =================
function moneyState(t) {
  const st = { dir: 1, anchor: 'feet', alpha: 1, caseGlow: 0, caseOpen: 0, phone: 1 };
  let P, x, y;
  if (t < .15) { x = 70; y = -300; P = pStandCase(t); }
  else if (t < .8) { x = 70; y = -300; const k = (t - .15) / .65; P = pStandCase(t); P.aru = lerp(2, 74, smooth(0, .25, k)) - 18 * smooth(.75, 1, k); P.are = lerp(2, -10, smooth(0, .25, k)); P.lean = -4; st.caseGlow = Math.sin(k * Math.PI); st.caseOpen = Math.sin(k * Math.PI); }
  else if (t < 1.5) { x = lerp(80, 300, (t - .8) / .7); y = stackTop(STACKS0, x, -300, t); if (x >= 300) y = -410; P = pWalkCase(x / 70); P.lu += 14; P.ru += 14; }
  else if (t < 2.45) { x = lerp(300, 674, (t - 1.5) / .95); y = -410; P = pWalkCase(x / 90); }
  else if (t < 2.95) { x = 674; y = -410; P = blendP(pStandCase(t), pPressCase(t), Math.sin(clamp((t - 2.45) / .5) * Math.PI)); }
  else if (t < 3.3) { x = 674; y = -410; P = pStandCase(t); st.caseGlow = .4; }
  else if (t < 5.7) { x = lerp(674, 1150, (t - 3.3) / 2.4); y = -410; P = pWalkCase(x / 90); }
  else if (t < 10.55) { x = lerp(1150, 2050, (t - 5.7) / 4.85); y = floorU(x) - 6; P = pStandCase(t); P.lean = 4; }
  else if (t < 11.15) { x = lerp(2050, 2355, (t - 10.55) / .6); y = -950; P = pWalkCase(x / 90); }
  else if (t < 11.95) { x = 2355; y = -950; const k = ((t - 11.15) / .8 * 3) % 1; P = pThrow(k); P.aru = 2; st.caseGlow = .7; }
  else if (t < 13.1) { x = lerp(2355, 2700, (t - 11.95) / 1.15); y = -950; P = pWalkCase(x / 90); }
  else if (t < 14.3) { x = 2700; y = -950; P = pStandCase(t); if (t > 14.0) st.caseGlow = smooth(14.0, 14.2, t); }
  else if (t < 15.6) { x = 2700; y = -950; const k = ((t - 14.3) / .5) % 1; P = pThrow(k); P.aru = 2; st.caseGlow = .7; }
  else if (t < 15.9) { x = 2700; y = -950; P = pStandCase(t); }
  else if (t < 22.75) { x = lerp(2700, 3745, (t - 15.9) / 6.85); y = floorU(x); if (x > 3700) y = -1130; P = pWalkCase(x / 90); }
  else if (t < 24.55) { x = 3745; y = liftBottom(t); P = pStandCase(t); st.caseGlow = .6; }
  else if (t < 26.15) { x = lerp(3745, 4080, (t - 24.55) / 1.6); y = -1550; P = pWalkCase(x / 90); }
  else if (t < 26.55) { x = lerp(4080, 4100, (t - 26.15) / .4); y = -1550; P = pWalkCase(x / 90); st.alpha = 1 - smooth(26.25, 26.55, t); }
  else if (t < 27.55) { x = 4300; y = -1890; P = pStandCase(t); st.alpha = 0; }
  else if (t < 28.45) { x = lerp(4300, 4520, easeOut((t - 27.55) / .9)); y = -1890; P = pWalkCase(x / 90); st.alpha = smooth(27.55, 27.85, t); }
  else if (t < 29.2) { x = 4520; y = -1890; const k = (t - 28.45) / .75; P = pStandCase(t); P.aru = lerp(2, 80, smooth(0, .2, k)) - 30 * smooth(.8, 1, k); P.are = -10; st.caseGlow = Math.sin(k * Math.PI); st.caseOpen = Math.sin(k * Math.PI); }
  else if (t < 31.12) { x = lerp(4520, 4738, (t - 29.2) / 1.92); y = stackTop(STACKS1, x, -1890, t); P = pWalkCase(x / 60); P.lu += 18; P.ru += 18; }
  else if (t < 31.2) { x = 4738; y = stackTop(STACKS1, 4738, -1890, 31.1); P = pShock(t); }
  else if (t < 31.95) {
    const k = (t - 31.2) / .75; const y0 = stackTop(STACKS1, 4738, -1890, 31.1);
    x = lerp(4738, 4590, k); y = lerp(y0 + 60, -1896, k * k) - Math.sin(k * Math.PI) * 60;
    P = blendP(pFall(k, t), pLieBack(t), smooth(.7, 1, k)); st.anchor = 'hip';
  } else if (t < 32.7) { x = 4590; y = -1896; P = pLieBack(t); st.anchor = 'hip'; }
  else if (t < 33.2) { const k = easeInOut((t - 32.7) / .5); x = lerp(4590, 4600, k); P = blendP(pLieBack(t), pKneel(t), k); y = lerp(-1896, -1890 - hipH(pKneel(t)), k); st.anchor = 'hip'; }
  else if (t < 35.4) { x = 4600; y = -1890; P = blendP(pKneel(t), pKneelReach(t), smooth(33.2, 33.6, t)); }
  else { x = 4600; y = -1890; P = blendP(pKneelReach(t), pKneelSad(t), smooth(35.4, 35.9, t)); }
  if ((t > .15 && t < .8) || (t > 11.15 && t < 11.95) || (t > 14.3 && t < 15.6) || (t > 28.45 && t < 29.2) || t > 31.12) st.phone = 0;
  st.x = x; st.y = y; st.P = P;
  st.label = 1;
  return st;
}
// workers hired by Money (upper layer)
function workers(t) {
  if (t < 14.05 || t > 16.8) return [];
  const a = smooth(14.05, 14.2, t) * (1 - smooth(16.4, 16.8, t));
  return [0, 1].map(i => {
    const x = 2738 + i * 36;
    let P;
    if (t < 14.3 || t > 15.62) P = pStand(t + i);
    else { const p = ((t - 14.3) * 2.4 + i * .5) % 1; P = pSwing(p); }
    return { x, y: -950, P, a, i };
  });
}

// ================= CAMERA =================
function charPos(st, layerU) {
  let x = st.x, y = st.anchor === 'hip' ? st.y : st.y - 62;
  x += O[0] * (WALK + (layerU ? 1 : 0)); y += O[1] * (WALK + (layerU ? 1 : 0));
  return [x, y];
}
function camRaw(t) {
  const h = charPos(hwState(t), false), m = charPos(moneyState(t), true);
  const w = kf(t, [[0, .5], [8.3, .5], [8.7, 1], [10.6, 1], [11.3, .5], [26.3, .5], [27.0, .62], [27.6, .5], [33.0, .5], [34.6, .66], [37, .66]], easeInOut);
  return [lerp(m[0], h[0], w), lerp(m[1], h[1], w)];
}
function camera(t) {
  let sx = 0, sy = 0, n = 0;
  for (let d = -.36; d <= .361; d += .09) { const p = camRaw(clamp(t + d, 0, 37)); sx += p[0]; sy += p[1]; n++; }
  const z = kf(t, [[0, 1.0], [8.3, 1.0], [8.75, 1.6], [10.6, 1.6], [11.3, 1.0], [13.4, 1.0], [13.9, .96], [18.3, .96], [18.9, 1.0], [28.3, 1.0], [29.4, .93], [33.6, .93], [35.4, .96], [37, 1.0]], easeInOut);
  const dy = kf(t, [[0, 0], [8.3, 0], [8.75, -10], [10.6, -10], [11.3, 0], [34.6, 0], [36.2, -40], [37, -50]], easeInOut);
  // camera shake on big hits
  let sh = 0;
  for (const [t0, a, d] of [[4.9, 7, .3], [12.97, 6, .25], [18.16, 12, .5], [20.25, 6, .3], [21.6, 6, .3], [31.17, 10, .45], [34.08, 9, .4], ...STRIKES.slice(0, 7).map(s => [s, 3.5, .18])]) { const age = t - t0; if (age >= 0 && age < d) sh += a * (1 - age / d); }
  const bx = kf(t, [[13.2, 0], [13.9, 75], [18.3, 75], [18.9, 0]], easeInOut);
  return { x: sx / n + bx + (hash(t * 91.7) - .5) * 2 * sh, y: sy / n + dy + (hash(t * 37.3) - .5) * 2 * sh, z };
}
