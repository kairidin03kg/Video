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

// ---- Talent poses ----
function pFlip(k) { // tucked, rotation applied by caller
  const tk = Math.sin(clamp(k) * Math.PI);
  return blendP(PP({ lean: 0, ht: -6, lu: 20, lk: -20, ru: -10, rk: -20, alu: 160, ale: 10, aru: 150, are: 10 }), PP({ lean: 20, ht: 20, lu: 120, lk: -150, ru: 110, rk: -140, alu: 70, ale: 70, aru: 80, are: 60 }), tk);
}
const P_SUPER = PP({ lean: 6, ht: -14, lu: 12, lk: -22, ru: -22, rk: -40, alu: 172, ale: 2, aru: 166, are: 4 });
function pSwagger(ph) { const P = pWalk(ph, 1.1); P.lean = -3; P.ht = -12; P.alu *= 1.4; P.aru *= 1.4; return P; }
function pWave(t) { const w = Math.sin(t * 16); return PP({ lean: -4, ht: -12, lu: 6, lk: -2, ru: -8, rk: -2, aru: 160 + 18 * w, are: -14 - 10 * w, alu: 14, ale: 30 }); }
function pSleep(t) { const b = Math.sin(t * 2.4); return PP({ rot: -90, lean: 0, ht: -8 + b, lu: 8, lk: -10, ru: 22, rk: -44, alu: 168, ale: 150, aru: 162, are: 150, yOff: b * .8 }); }
// ---- Hard Work pushing a block ----
function pPush(t, step) { const s = Math.sin(step * Math.PI), j = Math.sin(t * 40) * .8; return PP({ lean: 42 + j, ht: -18, lu: 46 + 16 * s, lk: -70 - 10 * s, ru: -30 + 8 * s, rk: -8, alu: 76, ale: 6, aru: 80, are: 4 }); }

// ================= SCRIPT DATA =================
const FIN_X = 4845;
const CRATES_L = [
  { px: 3400, py: -780, L: 262, f: t => -.7 * Math.sin(2.6 * (t - 20.25)) },
  { px: 3348, py: -780, L: 212, f: t => .8 * Math.sin(2.9 * (t - 21.27)) },
  { px: 3472, py: -780, L: 262, f: t => -.7 * Math.sin(2.7 * (t - 21.6)) },
  { px: 3560, py: -780, L: 250, f: t => .6 * Math.sin(2.4 * (t - 20.9)) },
];
const LOUNGER = { x0: 1470, x1: 1650 };
const PUSHES = [12.09, 12.63, 13.16, 13.70, 14.23, 14.77];
const BLK = { x0: 2080, w: 120, h: 120 };
// block: left x, bottom y, rotation
function blockState(t) {
  let x = BLK.x0; for (const p of PUSHES) x += 220 / 6 * easeOut(clamp((t - p) / .3));
  if (t < 15.30) return { x, y: -330, rot: 0 };
  if (t < 15.84) { const k = (t - 15.30) / .54; return { x: lerp(2300, 2392, easeInOut(k)), y: -330, rot: .32 * smooth(.45, 1, k) }; }
  if (t < 16.37) { const k = easeIn((t - 15.84) / .53); return { x: lerp(2392, 2420, k), y: lerp(-330, -210, k), rot: .32 * (1 - k) }; }
  return { x: 2420, y: -210, rot: 0 };
}
const BUBBLES = [[.4, 1.3, 'EASY MONEY!'], [3.4, 4.25, 'SEE YA!'], [22.3, 23.15, 'WAIT... FAKE?!'], [24.38, 25.2, 'NOOO!']];
const progress = x => clamp((x - 60) / (FIN_X - 60));
const OVERTAKE = 9.17;

// ================= HARD WORK (front lane) =================
function pushReach(P) { const g = manGeom(P); return manXform(0, 0, S_MAN, P, {}, g.aR[1])[0]; }
function hwState(t) {
  const st = { dir: 1, anchor: 'feet', glow: 0, ghosts: null, flag: 0 };
  let P, x, y;
  if (t < 2.0) { x = 60 + 341 * (t < .3 ? t * t / .6 : t - .15); y = 0; P = blendP(pStand(t), pRun(x / 150), smooth(0, .25, t)); }
  else if (t < 2.25) { // jumps the gap, falls short, grabs the edge
    const k = (t - 2.0) / .25, e = easeOut(k), x0 = 60 + 341 * 1.85;
    const Pa = pRun(x0 / 150), Pb = pHang(t, .5);
    P = blendP(Pa, blendP(P_JUMP, Pb, k), e);
    const hb = placeHand(Pb, 806, 2);
    x = lerp(x0, hb[0], e); y = lerp(-hipH(Pa), hb[1], e) - Math.sin(k * Math.PI) * 30; st.anchor = 'hip';
  } else if (t < 2.55) { const k = (t - 2.25) / .3; P = blendP(pHang(t, .5), pClimb(k * 1.2), .5); const hb = placeHand(P, 806, 2); x = hb[0]; y = hb[1]; st.anchor = 'hip'; }
  else if (t < 2.85) {
    const k = (t - 2.55) / .3, Pc = blendP(pHang(t, .3), pClimb(1.2), .5), hb = placeHand(Pc, 806, 2), ch = [826, -hipH(P_CROUCH)];
    if (k < .55) { const e = easeInOut(k / .55); P = blendP(Pc, P_CROUCH, e); x = lerp(hb[0], ch[0], e); y = lerp(hb[1], ch[1], e) - Math.sin(e * Math.PI) * 26; }
    else { const e = easeInOut((k - .55) / .45), Pr = pRun(846 / 150); P = blendP(P_CROUCH, Pr, e); x = lerp(ch[0], 846, e); y = lerp(ch[1], -hipH(Pr), e); }
    st.anchor = 'hip';
  } else if (t < 5.55) { const k = (t - 2.85) / 2.7; x = lerp(846, 1328, k < .9 ? k / .9 * .95 : .95 + easeOut((k - .9) / .1) * .05); y = 0; P = pRun(x / 150); if (k > .9) P = blendP(P, pClimb(0), smooth(.9, 1, k)); }
  else if (t < 8.15) { // climbs the cliff
    const k = (t - 5.55) / 2.6, n = 5, f = k * n, step = Math.floor(f), fr = f - step, prog = (step + easeInOut(fr)) / n;
    x = 1328; P = pClimb(f * .5); st.anchor = 'hip';
    y = lerp(-hipH(pClimb(0)), placeHand(pHang(t, 0), 1336, -330)[1] + 8, prog) - Math.sin(fr * Math.PI) * 3;
  } else if (t < 8.5) {
    const k = (t - 8.15) / .35, top = [1352, -330 - hipH(P_CROUCH)], y0 = placeHand(pHang(t, 0), 1336, -330)[1] + 8;
    if (k < .55) { const e = easeInOut(k / .55); P = blendP(pClimb(1.2), P_CROUCH, e); x = lerp(1328, top[0], e); y = lerp(y0, top[1], e) - Math.sin(e * Math.PI) * 24; }
    else { const e = easeInOut((k - .55) / .45), Pr = pSprint(1370 / 85); P = blendP(P_CROUCH, Pr, e); x = lerp(top[0], 1370, e); y = lerp(top[1], -330 - hipH(Pr), e); }
    st.anchor = 'hip'; st.glow = smooth(8.35, 8.5, t);
  } else if (t < 11.0) { // second wind: glowing sprint past the sleeping Talent
    x = lerp(1370, 2000, (t - 8.5) / 2.5); y = -330; P = pSprint(x / 85);
    st.glow = 1 - smooth(10.7, 11.1, t);
    st.ghosts = [1, 2, 3].map(k => ({ P: pSprint((x - k * 12) / 85), a: .24 - k * .06, dx: -k * 14, dy: 0 }));
  } else if (t < 12.0) {
    const xb = BLK.x0 - pushReach(pPush(12, 0)), k = (t - 11.0) / 1.0;
    x = lerp(2000, xb, easeOut(k)); y = -330; P = blendP(pRun(x / 150), pPush(t, 0), smooth(.45, 1, k));
  } else if (t < 15.84) {
    let step = 0; for (const p of PUSHES.concat([15.30])) { const a = (t - p) / .3; if (a >= 0 && a < 1) step = a; }
    P = pPush(t, step); x = blockState(Math.min(t, 15.5)).x - pushReach(P); y = -330;
    if (t > 15.5) { P = blendP(P, pStand(t), smooth(15.5, 15.84, t)); x = 2380 - pushReach(pPush(15.5, 0)); }
  } else if (t < 16.7) { x = 2380 - pushReach(pPush(15.5, 0)); y = -330; P = blendP(pStand(t), pShock(t), .25 * (1 - smooth(16.4, 16.7, t))); }
  else if (t < 18.3) { const k = (t - 16.7) / 1.6; x = lerp(2380 - pushReach(pPush(15.5, 0)), 2660, k); y = x >= 2420 && x <= 2540 ? -330 : floorL(x); P = blendP(pWalk(x / 90), pRun(x / 150), smooth(.3, .8, k)); }
  else if (t < 19.9) { const k = (t - 18.3) / 1.6; x = lerp(2660, 3300, k); y = floorL(x); P = x > 2960 && x < 3260 ? pStairs(x / 105) : pRun(x / 150); }
  else if (t < 20.25) { x = lerp(3300, 3378, (t - 19.9) / .35); y = -450; P = pWalk(x / 90); }
  else if (t < 20.5) { const k = (t - 20.25) / .25; x = lerp(3378, 3325, easeOut(k)); P = blendP(pHit(k), pLieBack(t), easeIn(k)); y = lerp(-450 - hipH(pWalk(0)), -456, easeIn(k)) - Math.sin(k * Math.PI) * 30; st.anchor = 'hip'; }
  else if (t < 20.85) { x = 3325; y = -456; P = pLieBack(t); st.anchor = 'hip'; }
  else if (t < 21.1) { const k = (t - 20.85) / .25; x = lerp(3325, 3335, k); P = blendP(pLieBack(t), pStand(t), easeInOut(k)); y = lerp(-456, -450 - hipH(pStand(t)), easeInOut(k)); st.anchor = 'hip'; }
  else if (t < 21.15) { x = 3335; y = -450; P = pStand(t); }
  else if (t < 21.4) { x = 3340; y = -450; P = blendP(pStand(t), pDuck(t), Math.sin(clamp((t - 21.15) / .25) * Math.PI)); }
  else if (t < 21.6) { x = lerp(3340, 3440, (t - 21.4) / .2); y = -450; P = pRun(x / 150); }
  else if (t < 21.9) { const k = (t - 21.6) / .3; x = lerp(3440, 3420, k); P = blendP(pHit(k * .6), pLieFront(), easeIn(k)); y = lerp(-450 - hipH(pRun(0)), -457, easeIn(k)); st.anchor = 'hip'; }
  else if (t < 22.5) { x = lerp(3420, 3598, (t - 21.9) / .6); y = -457; P = pCrawl((t - 21.9) * 2.4); st.anchor = 'hip'; }
  else if (t < 22.75) { const k = (t - 22.5) / .25; x = lerp(3598, 3628, k); P = blendP(pCrawl(1.44), pClimb(0), easeInOut(k)); y = lerp(-457, -450 - hipH(pClimb(0)), easeInOut(k)); st.anchor = 'hip'; }
  else if (t < 25.15) {
    const k = (t - 22.75) / 2.4, n = 5, f = k * n, step = Math.floor(f), fr = f - step, prog = (step + easeInOut(fr)) / n;
    x = 3628; P = pClimb(f * .5); st.anchor = 'hip';
    y = lerp(-450 - hipH(pClimb(0)), placeHand(pHang(t, 0), 3636, -790)[1] + 8, prog) - Math.sin(fr * Math.PI) * 3;
  } else if (t < 25.5) {
    const k = (t - 25.15) / .35, top = [3652, -790 - hipH(P_CROUCH)], y0 = placeHand(pHang(t, 0), 3636, -790)[1] + 8;
    if (k < .55) { const e = easeInOut(k / .55); P = blendP(pClimb(1.2), P_CROUCH, e); x = lerp(3628, top[0], e); y = lerp(y0, top[1], e) - Math.sin(e * Math.PI) * 24; }
    else { const e = easeInOut((k - .55) / .45); P = blendP(P_CROUCH, pRun(3670 / 150), e); x = lerp(top[0], 3670, e); y = lerp(top[1], -790 - hipH(pRun(3670 / 150)), e); }
    st.anchor = 'hip';
  } else if (t < 28.6) {
    const k = (t - 25.5) / 3.1; x = lerp(3670, 4776, k < .9 ? k / .9 * .93 : .93 + easeOut((k - .9) / .1) * .07); y = floorL(x);
    P = x > 3900 && x < 4500 ? pStairs(x / 105) : pRun(x / 150);
    if (k > .9) P = blendP(P, pClimb(0), smooth(.9, 1, k));
  } else if (t < 34.0) {
    x = 4788; st.anchor = 'hip';
    const yStart = -1270 - hipH(pClimb(0)), yTop = placeHand(pHang(t, 0), 4796, -1810)[1] + 4;
    if (t < 33.7) { const k = (t - 28.6) / 5.1, n = 11, f = k * n, step = Math.floor(f), fr = f - step; P = pClimb(f * .5); y = lerp(yStart, yTop + 34, (step + easeInOut(fr)) / n); }
    else { const k = (t - 33.7) / .3; P = blendP(pClimb(5.5), pHang(t, .3), easeOut(k)); y = lerp(yTop + 34, yTop, easeOut(k)); }
    if (t > 31.17 && t < 31.6) { const j = (1 - (t - 31.17) / .43); P.lean += Math.sin(t * 60) * 8 * j; x -= 6 * j; }
  } else if (t < 34.55) { P = pHang(t, .5); const hb = placeHand(P, 4796, -1810); x = hb[0]; y = hb[1]; st.anchor = 'hip'; }
  else if (t < 35.3) {
    const k = (t - 34.55) / .75, hb = placeHand(pHang(34.55, .5), 4796, -1810), top = [4822, -1810 - hipH(P_CROUCH)];
    const Pk = PP({ lean: 40, ht: -10, lu: 96, lk: -138, ru: 70, rk: -124, alu: 120, ale: 20, aru: 110, are: 20 });
    if (k < .6) { const e = easeInOut(k / .6); P = blendP(pHang(t, .5), Pk, e); x = lerp(hb[0], top[0], e); y = lerp(hb[1], top[1], e) - Math.sin(e * Math.PI) * 18; }
    else { const e = easeInOut((k - .6) / .4); P = blendP(Pk, P_CROUCH, e); x = top[0]; y = top[1]; }
    st.anchor = 'hip';
  } else if (t < 35.75) { const e = easeInOut((t - 35.3) / .45), PK = pKneelOne(t); P = blendP(P_CROUCH, PK, e); x = lerp(4822, 4838, e); y = lerp(-1810 - hipH(P_CROUCH), -1810 - hipH(PK), e); st.anchor = 'hip'; }
  else if (t < 36.25) { const e = easeInOut((t - 35.75) / .5), PK = pKneelOne(t); P = blendP(PK, pProud(t), e); x = lerp(4838, 4845, e); y = lerp(-1810 - hipH(PK), -1810 - hipH(pProud(t)), e); st.anchor = 'hip'; }
  else { x = 4845; y = -1810; P = pProud(t); }
  if (t > 35.0) st.glow = Math.max(st.glow, smooth(35.2, 36.0, t));
  st.x = x; st.y = y; st.P = P;
  return st;
}

// ================= SHORTCUTS (back lane): jetpack, lounger, fake money =================
const T0 = 60;
const P_HOVER = PP({ lean: 4, ht: -10, lu: 10, lk: -26, ru: -8, rk: -34, alu: 64, ale: 34, aru: 52, are: 40 });
const P_FLY = PP({ lean: 0, ht: -62, lu: -4, lk: -10, ru: -12, rk: -16, alu: 172, ale: 4, aru: 160, are: 10 });
function pLounge(t) { const b = Math.sin(t * 2.4); return PP({ rot: -60, lean: 0, ht: -10 + b, lu: 30, lk: -8, ru: 64, rk: -72, alu: 168, ale: 150, aru: 162, are: 150, yOff: b * .6 }); }
function flyX(t) { const k = clamp((t - .75) / 2.25); return 90 + 1310 * (1 - Math.pow(1 - k, 1.6)); }
function flyY(t, hs) { const x = flyX(t), yb = lerp(-300, -630, smooth(1150, 1330, x)); return yb - hs - 72 - 6 * Math.sin(t * 8); }
function tlState(t) {
  const st = { dir: 1, anchor: 'feet', glow: .75, ghosts: null, crown: 1, sleep: 0, jet: 0 };
  let P, x, y;
  const hs = hipH(pStand(0));
  if (t < .3) { x = T0; y = -300; P = blendP(pStand(t), P_CROUCH, smooth(0, .25, t)); st.jet = smooth(.16, .3, t) * .6; }
  else if (t < .75) { // lift-off
    const k = (t - .3) / .45; x = lerp(T0, 90, easeInOut(k)); st.anchor = 'hip'; st.jet = 1;
    P = blendP(P_CROUCH, P_HOVER, smooth(0, .45, k)); y = lerp(-300 - hipH(P_CROUCH), flyY(.75, hs), easeOut(k));
  } else if (t < 3.0) { // flies way ahead: over the gap and up the cliff
    const e = smooth(.75, 1.05, t); x = flyX(t); y = flyY(t, hs); st.anchor = 'hip'; st.jet = 1;
    P = blendP(P_HOVER, P_FLY, e); P.rot = 64 * e + Math.sin(t * 7) * 3;
    st.ghosts = [1, 2, 3].map(j => { const tt = Math.max(.75, t - j * .045), Pg = blendP(P_HOVER, P_FLY, smooth(.75, 1.05, tt)); Pg.rot = 64 * smooth(.75, 1.05, tt); return { P: Pg, a: .3 - j * .08, x: flyX(tt), y: flyY(tt, hs) }; });
  } else if (t < 3.2) { // lands on top
    const k = easeInOut((t - 3.0) / .2); x = lerp(flyX(3.0), 1420, k); st.anchor = 'hip'; st.jet = 1 - k;
    P = blendP(P_FLY, P_CROUCH, k); P.rot = lerp(64, 0, k); y = lerp(flyY(3.0, hs), -630 - hipH(P_CROUCH), k);
  } else if (t < 3.42) { const k = (t - 3.2) / .22; x = 1420; st.anchor = 'hip'; P = blendP(P_CROUCH, pStand(t), easeInOut(k)); y = lerp(-630 - hipH(P_CROUCH), -630 - hs, easeInOut(k)); }
  else if (t < 3.95) { x = 1420; y = -630; st.dir = -1; P = blendP(pStand(t), pWave(t), smooth(3.42, 3.55, t)); }
  else if (t < 4.45) { // hops onto the sun lounger
    const k = (t - 3.95) / .5, e = easeInOut(k), Ps = pLounge(t); st.anchor = 'hip';
    x = lerp(1420, 1555, e); y = lerp(-630 - hs, -670, e) - Math.sin(k * Math.PI) * 40; P = blendP(pStand(t), Ps, e); P.rot = -60 * e;
  } else if (t < 21.6) { x = 1555; y = -670; st.anchor = 'hip'; P = pLounge(t); st.sleep = 1; st.glow = .3; }
  else if (t < 21.85) { x = 1555; y = -670; st.anchor = 'hip'; P = pLounge(t); P.alu = 120 + 40 * Math.sin(t * 50); P.aru = 140 - 40 * Math.sin(t * 50); P.ale = 20; P.are = 20; P.rot += Math.sin(t * 60) * 5; st.glow = .3; }
  else if (t < 22.15) { const k = easeIn((t - 21.85) / .3); x = lerp(1555, 1575, k); y = lerp(-670, -636, k); st.anchor = 'hip'; P = blendP(pLounge(t), pLieBack(t), k); P.rot = lerp(-60, -100, k); st.glow = .3; }
  else if (t < 22.45) { const k = easeInOut((t - 22.15) / .3); x = lerp(1565, 1575, k); st.anchor = 'hip'; P = blendP(pLieBack(t), pStand(t), k); y = lerp(-636, -630 - hs, k); st.glow = .4; }
  else if (t < 22.8) { x = 1575; y = -630; P = pShock(t); st.glow = .6; st.jet = smooth(22.6, 22.8, t) * .5; }
  else if (t < 24.0) { // jetpack dash for the finish
    const k = (t - 22.8) / 1.2, e = smooth(0, .18, k); x = lerp(1575, 2405, k * .85 + k * k * .15); st.anchor = 'hip'; st.jet = 1; st.glow = .85;
    P = blendP(pShock(t), P_FLY, e); P.rot = 64 * e; y = lerp(-630 - hs, -630 - hs - 40, e) - 4 * Math.sin(t * 9);
    st.ghosts = [1, 2, 3].map(j => { const Pg = Object.assign({}, P); return { P: Pg, a: .3 - j * .08, x: x - j * 20, y: y }; });
  } else if (t < 24.35) { // climbs to cross the pit... the jetpack starts coughing
    const k = (t - 24.0) / .35, e = easeOut(k), u = smooth(0, .6, k); x = lerp(2405, 2478, e); st.anchor = 'hip';
    P = blendP(P_FLY, P_JUMP, u); P.rot = lerp(64, 0, u); y = lerp(-630 - hs - 40, -630 - hs - 95, e);
    st.jet = k < .45 ? 1 : (Math.sin(t * 95) > 0 ? .7 : .08); st.glow = .85 * (1 - smooth(.6, 1, k));
  }
  else if (t < 24.52) { x = 2478; st.anchor = 'hip'; y = -630 - hs - 95 + Math.sin((t - 24.35) * 40) * 1.5; P = blendP(P_JUMP, pShock(t), smooth(24.35, 24.42, t)); st.glow = 0; } // cartoon pause in the air
  else if (t < 24.68) { const k = easeIn((t - 24.52) / .16); x = 2480; st.anchor = 'hip'; y = lerp(-630 - hs - 95, -480 - hipH(P_CROUCH), k); P = blendP(pShock(t), PP({ lean: 0, ht: -30, lu: 10, lk: -10, ru: -10, rk: -10, alu: 175, ale: 0, aru: 170, are: 0 }), k); st.glow = 0; }
  else if (t < 24.95) { const k = easeInOut((t - 24.68) / .27); x = 2480; st.anchor = 'hip'; P = blendP(P_CROUCH, P_SAD_SIT, k); y = lerp(-480 - hipH(P_CROUCH), -484, k); st.glow = 0; st.crown = 0; }
  else if (t < 25.4) { // tries to fly out: the jetpack only coughs
    const k = (t - 24.95) / .45; x = 2482; st.anchor = 'hip'; st.glow = 0; st.crown = 0;
    if (k < .3) { P = blendP(P_SAD_SIT, P_CROUCH, k / .3); y = lerp(-484, -480 - hipH(P_CROUCH), k / .3); }
    else { const j = (k - .3) / .7; P = blendP(P_CROUCH, PP({ lean: 0, ht: -30, lu: 10, lk: -20, ru: -10, rk: -20, alu: 172, ale: 0, aru: 168, are: 0 }), Math.sin(j * Math.PI)); y = -480 - hipH(P_CROUCH) - Math.sin(j * Math.PI) * 62; st.jet = Math.sin(j * Math.PI) > .3 && Math.sin(t * 80) > .3 ? .35 : 0; }
  } else { x = 2482; y = -480; P = blendP(P_CROUCH, pKneelSad(t), smooth(25.4, 25.7, t)); st.glow = 0; st.crown = 0; if (t < 25.7) { st.anchor = 'hip'; y = lerp(-480 - hipH(P_CROUCH), -480 - hipH(pKneelSad(t)), smooth(25.4, 25.7, t)); } }
  st.x = x; st.y = y; st.P = P;
  return st;
}
// crown after it falls off (lane coords): bounces in the pit
function crownState(t) {
  if (t < 24.68) return null;
  const k = t - 24.68;
  if (k < .45) return { x: 2480 + 60 * k / .45, y: -480 - 40 - Math.sin(k / .45 * Math.PI) * 30 + 40 * (k / .45), rot: k * 9 };
  return { x: 2540 - 14, y: -483, rot: 1.9 };
}

// ================= CAMERA =================
function charPos(st, layerU) {
  let x = st.x, y = st.anchor === 'hip' ? st.y : st.y - 62;
  x += O[0] * (WALK + (layerU ? 1 : 0)); y += O[1] * (WALK + (layerU ? 1 : 0));
  return [x, y];
}
function smoothPos(fn, t, layerU) { let sx = 0, sy = 0, n = 0; for (let d = -.3; d <= .301; d += .075) { const p = charPos(fn(clamp(t + d, 0, 37)), layerU); sx += p[0]; sy += p[1]; n++; } return [sx / n, sy / n]; }
const W_KEYS = [[0, .5], [8.3, .5], [8.65, 1], [21.25, 1], [21.55, 0], [25.35, 0], [25.65, 1], [37, 1]];
const Z_KEYS = [[0, 1.05], [1.4, 1.0], [2.4, .74], [4.6, .74], [5.6, .95], [8.3, .95], [8.75, 1.35], [10.9, 1.35], [11.6, 1.05], [16.6, 1.05], [17.5, 1.0], [21.25, 1.0], [21.55, 1.2], [25.35, 1.2], [25.65, 1.0], [28.3, 1.0], [29.4, .93], [33.6, .93], [35.4, .96], [37, 1.0]];
function camera(t) {
  const h = smoothPos(hwState, t, false), m = smoothPos(tlState, t, true);
  const w = kf(t, W_KEYS, easeInOut), z = kf(t, Z_KEYS, easeInOut);
  const dy = kf(t, [[0, 0], [8.3, 0], [8.75, -10], [10.9, -10], [11.6, 0], [34.6, 0], [36.2, -40], [37, -50]], easeInOut);
  let sh = 0;
  for (const [t0, a, d] of [[2.25, 4, .2], [3.2, 5, .25], [16.37, 10, .45], ...PUSHES.map(p => [p, 2.5, .15]), [20.25, 6, .3], [21.6, 6, .3], [22.15, 4, .2], [24.68, 8, .35], [31.17, 9, .4], [34.08, 9, .4]]) { const age = t - t0; if (age >= 0 && age < d) sh += a * (1 - age / d); }
  return { x: lerp(m[0], h[0], w) + (hash(t * 91.7) - .5) * 2 * sh, y: lerp(m[1], h[1], w) + dy + (hash(t * 37.3) - .5) * 2 * sh, z };
}
