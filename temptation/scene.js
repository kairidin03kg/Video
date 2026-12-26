// scene.js — "TEMPTATION": Discipline climbs an endless staircase while Temptation throws everything at him.
'use strict';
ITEM = 'none';
const BT0 = 0.0304, BEAT = 0.3554, Bt = n => BT0 + BEAT * n, PH = k => BT0 + BEAT * 8 * k;
const T_DROP = Bt(24), T_END = 36.96;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const pulse = (t, t0, a = 0.06, d = 0.25) => t < t0 ? 0 : t < t0 + a ? easeOut((t - t0) / a) : 1 - ease(clamp((t - t0 - a) / d));
const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
let GLOW_GOLD = null, GLOW_PINK = null, GLOW_BLUE = null, GLOW_WARM = null, GLOW_GREEN = null;

// ---------------------------------------------------------------- stairs
const R = 0.30, U = 0.19, SW = 1.2, ZH = -0.25;
const VH = 0.55;
const STOPS = [[0.5, 1.5], [8.45, 8.85], [12.1, 13.3], [14.85, 16.95], [17.75, 19.2], [23.2, 24.5], [26.45, 27.35], [28.5, 31.0]];
function vHero(t) {
  let v = VH;
  for (const [a, b] of STOPS) v *= 1 - Math.min(ease(seg(t, a - 0.15, a)), 1 - ease(seg(t, b, b + 0.2)));
  v *= 1 - 0.75 * Math.min(ease(seg(t, 6.0, 6.4)), 1 - ease(seg(t, 8.2, 8.45)));
  if (t > 25.95 && t < 26.45) v = -0.95 * Math.sin(Math.PI * seg(t, 25.95, 26.45));
  if (t > 31.0) v = 1.05 * ease(seg(t, 31.0, 31.35));
  return v;
}
const XTAB = []; { let x = 0; for (let i = 0; i <= 37 * 120; i++) { XTAB.push(x); x += vHero(i / 120) / 120; } }
const xRaw = t => { const f = clamp(t, 0, 37) * 120, i = Math.floor(f); return lerp(XTAB[i], XTAB[Math.min(i + 1, XTAB.length - 1)], f - i); };
const KTOP = Math.round(xRaw(33.0) / R), XLAND = KTOP * R, YTOP = KTOP * U, XDOOR = XLAND + 1.2;
const T_DOOR = (() => { for (let i = 30 * 120; i < XTAB.length; i++) if (XTAB[i] >= XDOOR) return i / 120; return 36; })();
function xHero(t) { const x = xRaw(t); return t > 31 ? Math.min(x, XDOOR) : x; }
function surf(x) { return Math.min(x * U / R - U * 0.45, YTOP); }
function stepTop(x) { return x >= XLAND ? YTOP : Math.floor(x / R) * U; }

function drawCurtain(t) {
  const ZC = 6.5, fw = 0.62;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#07080b'); g.addColorStop(0.5, '#0e0f14'); g.addColorStop(1, '#060608');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const p0 = proj(C.x - 30, C.y, ZC); const i0 = Math.floor((C.x - 22) / fw), i1 = Math.ceil((C.x + 22) / fw);
  for (let i = i0; i < i1; i++) {
    const a = proj(i * fw, C.y, ZC), b = proj((i + 1) * fw, C.y, ZC); if (!a || !b) continue;
    if (b[0] < -5 || a[0] > W + 5) continue;
    const sh = 0.75 + 0.25 * hash(i * 3.7);
    const gg = ctx.createLinearGradient(a[0], 0, b[0], 0);
    gg.addColorStop(0, rgb([10, 11, 14].map(v => v * sh))); gg.addColorStop(0.45, rgb([42, 44, 52].map(v => v * sh))); gg.addColorStop(0.62, rgb([32, 34, 41].map(v => v * sh))); gg.addColorStop(1, rgb([9, 10, 13].map(v => v * sh)));
    ctx.fillStyle = gg; ctx.fillRect(a[0], 0, b[0] - a[0] + 1, H);
  }
  const v = ctx.createLinearGradient(0, 0, 0, H);
  v.addColorStop(0, 'rgba(4,4,6,0.82)'); v.addColorStop(0.35, 'rgba(4,4,6,0.25)'); v.addColorStop(0.7, 'rgba(4,4,6,0.3)'); v.addColorStop(1, 'rgba(4,4,6,0.85)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
function drawStairs(t, fx) {
  const k0 = Math.floor((C.x - 16) / R), k1 = Math.ceil((C.x + 16) / R);
  const bf = x => clamp(1.25 - Math.abs(x - fx) / 5.2, 0.08, 1);
  const yb = stepTop(k0 * R) - 12;
  // treads + risers
  for (let k = k0; k <= k1; k++) {
    const x0 = k * R, x1 = (k + 1) * R, top = stepTop(x0), prev = stepTop(x0 - 0.01);
    const b = bf(x0 + R / 2);
    if (top > prev + 0.001) fillPoly([[x0, prev, -SW], [x0, top, -SW], [x0, top, SW], [x0, prev, SW]], rgb(mix([10, 10, 13], [92, 94, 104], b)));
    fillPoly([[x0, top, -SW], [x1, top, -SW], [x1, top, SW], [x0, top, SW]], rgb(mix([12, 12, 15], [168, 170, 180], b)));
    if (top > prev + 0.001) line3([x0, top, -SW], [x0, top, SW], rgb(mix([18, 18, 22], [226, 228, 236], b)), Math.max(1, C.f / 10 * 0.02));
  }
  // near side face (sawtooth)
  const pts = [[k0 * R, yb, -SW]];
  for (let k = k0; k <= k1; k++) { const x0 = k * R, top = stepTop(x0); pts.push([x0, top, -SW], [x0 + R, top, -SW]); }
  pts.push([(k1 + 1) * R, yb, -SW]);
  const s = clipPoly(pts);
  if (s.length > 2) {
    pathPoly(s);
    const fp = proj(fx, surf(fx), -SW);
    const g = fp ? ctx.createRadialGradient(fp[0], fp[1], 10, fp[0], fp[1], 620) : null;
    if (g) { g.addColorStop(0, '#2a2b32'); g.addColorStop(0.5, '#15161a'); g.addColorStop(1, '#09090b'); }
    ctx.fillStyle = g || '#111216'; ctx.fill();
    // edge highlight along the sawtooth
    ctx.beginPath(); let first = true;
    for (let k = k0; k <= k1; k++) { const x0 = k * R, top = stepTop(x0); for (const q of [[x0, top], [x0 + R, top]]) { const p = proj(q[0], q[1], -SW); if (!p) continue; if (first) { ctx.moveTo(p[0], p[1]); first = false; } else ctx.lineTo(p[0], p[1]); } }
    ctx.strokeStyle = 'rgba(150,152,165,0.35)'; ctx.lineWidth = 1.2; ctx.stroke();
  }
}
function drawLightDoor(t) {
  const k = ease(seg(t, 30.4, 32.2));
  if (k <= 0) return;
  const x0 = XDOOR - 0.75, x1 = XDOOR + 0.75, y0 = YTOP, y1 = YTOP + 2.6, z = SW - 0.05;
  const c = proj(XDOOR, YTOP + 1.3, z); if (!c) return;
  const s = C.f / c[2];
  ctx.globalCompositeOperation = 'lighter';
  glow(GLOW_WARM, c[0], c[1], s * 5.5, 0.5 * k);
  // rays
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.28 + Math.sin(t * 0.7 + i) * 0.04, L = s * (3.5 + 1.5 * hash(i));
    const g = ctx.createLinearGradient(c[0], c[1], c[0] + Math.cos(a) * L, c[1] + Math.sin(a) * L);
    g.addColorStop(0, `rgba(255,236,200,${0.16 * k})`); g.addColorStop(1, 'rgba(255,236,200,0)');
    ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(c[0] + Math.cos(a - 0.06) * L, c[1] + Math.sin(a - 0.06) * L); ctx.lineTo(c[0] + Math.cos(a + 0.06) * L, c[1] + Math.sin(a + 0.06) * L); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  fillPoly([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], `rgba(255,246,226,${k})`);
  ctx.globalCompositeOperation = 'lighter';
  glow(GLOW_W, c[0], c[1], s * 1.8, 0.7 * k);
  const f = proj(XDOOR, YTOP, z - 0.8); if (f) glow(GLOW_WARM, f[0], f[1], s * 2.4, 0.5 * k);
  ctx.globalCompositeOperation = 'source-over';
}

// ---------------------------------------------------------------- poses (facing +x, up the stairs)
function climbPose(ph, amp = 1) {
  const a = Math.sin(ph * 2 * Math.PI), c = Math.cos(ph * 2 * Math.PI);
  return P({ lean: 9, neck: 2, lt: 16 + 30 * a * amp, rt: 16 - 30 * a * amp, lk: 12 + 52 * Math.max(0, c) * amp, rk: 12 + 52 * Math.max(0, -c) * amp,
    lsa: -26 * a * amp + 4, rsa: 26 * a * amp + 4, lea: 30, rea: 30, lab: 6, rab: 6 });
}
const GUARD = P({ lsa: 55, rsa: 45, lea: 118, rea: 122, lab: -18, rab: -18, lt: 20, lk: 24, rt: -6, rk: 14, lean: 8, neck: 0 });
const PUNCH_R = P({ rsa: 96, rea: 2, rab: -6, lsa: 42, lea: 112, lab: -16, lean: 16, neck: -6, lt: 26, lk: 18, rt: -20, rk: 10 });
const PUNCH_L = P({ lsa: 96, lea: 2, lab: -6, rsa: 42, rea: 112, rab: -16, lean: 16, neck: -6, rt: 26, rk: 18, lt: -20, lk: 10 });
const WIND_R = P({ rsa: 20, rea: 130, rab: 10, lsa: 60, lea: 100, lab: -16, lean: -4, lt: 14, lk: 20, rt: -10, rk: 14 });
const KICK = P({ rt: 104, rk: 6, lt: -6, lk: 18, lean: -12, lsa: 34, rsa: -28, lea: 50, rea: 40, lab: 30, rab: 30, neck: -8 });
const FLYKICK = P({ lt: 78, lk: 118, rt: 98, rk: 6, lean: -14, lsa: 60, rsa: -30, lea: 40, rea: 30, lab: 50, rab: 40, ground: 0 });
const SLEEPY = P({ lean: 28, neck: 64, lsa: -2, rsa: -4, lea: 10, rea: 8, lab: 4, rab: 4, lt: 8, lk: 16, rt: 2, rk: 14 });
const HOLD = P({ lsa: 32, rsa: 32, lea: 92, rea: 92, lab: -16, rab: -16, neck: 28, lean: 6, lt: 6, lk: 8, rt: -2, rk: 6 });
const SNAP = P({ lsa: 46, rsa: 46, lea: 30, rea: 30, lab: 46, rab: 46, neck: 6, lean: 2, lt: 10, lk: 12, rt: -6, rk: 8 });
const PUSH = P({ lsa: 84, rsa: 84, lea: 10, rea: 10, lab: -8, rab: -8, lean: 16, lt: 24, lk: 22, rt: -14, rk: 10 });
const PRESS = P({ lsa: 70, rsa: 128, lea: 22, rea: 18, lab: 42, rab: 36, lean: 0, neck: -10, lt: 14, lk: 30, rt: 30, rk: 50 });
const FLAIL = P({ lean: -22, neck: -12, lsa: 128, rsa: 98, lea: 30, rea: 50, lab: 30, rab: 22, lt: 34, lk: 44, rt: -24, rk: 18 });
const PULL = P({ lean: -24, neck: 22, lsa: 14, rsa: 10, lea: 40, rea: 34, lab: -6, rab: -6, lt: 32, lk: 30, rt: -18, rk: 14 });
const STOMP_UP = P({ lean: 6, neck: 30, lsa: 30, rsa: -10, lea: 60, rea: 40, lab: 30, rab: 30, lt: -4, lk: 10, rt: 72, rk: 96 });
const STOMP = P({ lean: 14, neck: 36, lsa: 40, rsa: -20, lea: 70, rea: 40, lab: 34, rab: 34, lt: 10, lk: 30, rt: 8, rk: 8 });
const GRAPPLE = P({ lsa: 82, rsa: 82, lea: 62, rea: 62, lab: -12, rab: -12, lean: 18, lt: 28, lk: 26, rt: -22, rk: 12 });
const LIFT = P({ lsa: 165, rsa: 165, lea: 18, rea: 18, lab: 4, rab: 4, lean: -10, neck: -20, lt: 14, lk: 24, rt: -6, rk: 20 });
const THROWN = P({ lsa: 60, rsa: 60, lea: 10, rea: 10, lab: 10, rab: 10, lean: 26, neck: 0, lt: 30, lk: 30, rt: -18, rk: 10 });
const LOOKSIDE = P({ lsa: 4, rsa: 4, lea: 14, rea: 14, lab: 6, rab: 6, lean: 2, neck: -2, lt: 10, lk: 12, rt: -4, rk: 8 });
const STANDP = P({ lsa: 6, rsa: 6, lea: 14, rea: 14, lab: 7, rab: 7, lt: 14, lk: 16, rt: -4, rk: 6, lean: 6, neck: 0 });
const VICTORY = P({ lsa: 8, rsa: 8, lea: 16, rea: 16, lab: 8, rab: 8, lt: 2, lk: 3, rt: -2, rk: 3, lean: -2, neck: -14 });
// temptation (faces -x, down the stairs)
const CAST = P({ rsa: 102, rea: 4, rab: -4, lsa: 18, lea: 30, lab: 12, lean: 6, neck: 4, lt: 8, lk: 10, rt: -6, rk: 8 });
const LAUGH = P({ lean: -16, neck: -28, lsa: 28, rsa: 28, lea: 104, rea: 104, lab: -24, rab: -24, lt: 6, lk: 8, rt: -4, rk: 8 });
const GESTURE = P({ lsa: 62, lea: 14, lab: 56, rsa: 12, rea: 20, rab: 10, lean: 4, neck: 10, lt: 6, lk: 8, rt: -4, rk: 6 });
const TSTAND = P({ lsa: 20, rsa: 20, lea: 40, rea: 40, lab: 14, rab: 14, lean: 4, neck: 6, lt: 6, lk: 10, rt: -6, rk: 10 });
const CHARGE = P({ lean: 30, neck: -10, lsa: 70, rsa: 70, lea: 50, rea: 50, lab: -10, rab: -10, lt: 40, lk: 40, rt: -20, rk: 30 });

// ---------------------------------------------------------------- hero
const ACTS = [];   // [t0, t1, fadeIn, fadeOut, poseFn]
const act = (a, b, fi, fo, f) => ACTS.push([a, b, fi, fo, typeof f === 'function' ? f : () => f]);
// E0 phone
act(0.35, 0.95, 0.2, 0.1, t => blend(GUARD, P(Object.assign({}, GUARD, { neck: 22, lean: 2 })), seg(t, 0.4, 0.7)));
act(0.85, 1.06, 0.06, 0.02, WIND_R); act(1.06, 1.45, 0.05, 0.3, PUNCH_R);
// E1 couch: jump + flying kick
act(4.0, 4.62, 0.12, 0.18, t => t < 4.22 ? blend(GUARD, P({ lt: 60, lk: 100, rt: 40, rk: 90, lean: 6, lsa: 40, rsa: 30, lea: 60, rea: 60, lab: 30, rab: 30, ground: 0 }), seg(t, 4.0, 4.15)) : FLYKICK);
// E2 snooze
act(6.25, 8.0, 0.4, 0.15, SLEEPY);
act(8.0, 8.5, 0.1, 0.05, t => blend(P(Object.assign({}, STANDP, { neck: -18, lean: -6, lsa: 40, rsa: 30, lea: 60, rea: 60, lab: 30, rab: 30 })), WIND_R, seg(t, 8.2, 8.45)));
act(8.5, 9.1, 0.05, 0.35, PUNCH_R);
// E3 food: left punch, kick, right punch
act(10.2, 10.5, 0.08, 0.08, PUNCH_L); act(10.56, 10.9, 0.08, 0.1, KICK); act(10.94, 11.3, 0.08, 0.2, PUNCH_R);
// E4 controller
act(12.0, 12.75, 0.15, 0.06, HOLD); act(12.75, 13.4, 0.05, 0.3, SNAP);
// E5 excuses
act(14.9, 15.95, 0.15, 0.08, t => { const n = noise1(t * 9); return P(Object.assign({}, GUARD, { lean: -14 + 10 * n, neck: 10, lsa: 30 + 20 * n, rsa: 70, lea: 60, rea: 40, lt: 24, lk: 40, rt: -16, rk: 30 })); });
act(15.95, 16.25, 0.05, 0.05, P(Object.assign({}, KICK, { rt: -60, rk: 40, lean: 24, lt: 10 })));
act(16.25, 16.6, 0.05, 0.05, P({ lsa: 150, rsa: 30, lea: 20, rea: 80, lab: 10, rab: -10, lean: -16, neck: -10, lt: 20, lk: 20, rt: -10, rk: 12 }));
act(16.6, 17.1, 0.05, 0.25, PUNCH_R);
// E6 elevator: look, shake head, push the doors shut
act(17.8, 18.7, 0.25, 0.1, t => P(Object.assign({}, LOOKSIDE, { neck: t > 18.25 ? -2 + 6 * Math.sin((t - 18.25) * 28) : -2 })));
act(18.7, 19.25, 0.08, 0.25, PUSH);
// E7 money: kick the bag
act(21.1, 21.3, 0.1, 0.02, P(Object.assign({}, GUARD, { rt: -30, rk: 60, lean: 4 }))); act(21.3, 21.75, 0.04, 0.25, KICK);
// E8 bubble
act(23.3, 24.05, 0.15, 0.08, t => P(Object.assign({}, PRESS, { lsa: PRESS.lsa + 8 * Math.sin(t * 13), rsa: PRESS.rsa - 6 * Math.sin(t * 11) })));
act(24.05, 24.17, 0.05, 0.02, WIND_R); act(24.17, 24.7, 0.04, 0.3, PUNCH_R);
// E9 chain
act(25.9, 26.5, 0.1, 0.1, FLAIL); act(26.5, 26.85, 0.1, 0.08, PULL); act(26.85, 27.0, 0.06, 0.02, STOMP_UP); act(27.0, 27.45, 0.04, 0.25, STOMP);
// E10 fight
act(28.5, 28.8, 0.12, 0.04, GUARD); act(28.8, 29.1, 0.04, 0.05, P(Object.assign({}, PUNCH_R, { lean: 22 })));
act(29.1, 29.9, 0.08, 0.06, t => P(Object.assign({}, GRAPPLE, { lean: GRAPPLE.lean + 6 * noise1(t * 7) })));
act(29.9, 30.24, 0.08, 0.02, LIFT); act(30.24, 30.7, 0.04, 0.3, THROWN);
// ending
function heroAt(t) {
  const x = xHero(t), v = vHero(t);
  const amp = clamp(Math.abs(v) / VH);
  let pose = blend(STANDP, climbPose(x / (2 * R) + (v < 0 ? 0.25 : 0), 1), amp);
  if (t > T_DOOR - 0.3) pose = blend(pose, STANDP, ease(seg(t, T_DOOR - 0.3, T_DOOR)));
  if (t > T_DOOR + 0.3) pose = blend(STANDP, climbPose((t - T_DOOR) * 1.4, 0.6), ease(seg(t, T_DOOR + 0.3, T_DOOR + 0.5)));
  for (const [a, b, fi, fo, f] of ACTS) {
    if (t < a - fi || t > b + fo) continue;
    const w = Math.min(ease(seg(t, a - fi, a)), 1 - ease(seg(t, b, b + fo)));
    pose = blend(pose, f(clamp(t, a, b)), w);
  }
  let y = surf(x) - 0.03, z = ZH, h = 0;
  // jump over the couch
  if (t > 4.08 && t < 4.6) y += 0.62 * Math.sin(Math.PI * seg(t, 4.08, 4.6));
  // bubble lift
  if (t > 23.1 && t < 24.35) y += 0.16 * Math.min(ease(seg(t, 23.1, 23.4)), 1 - ease(seg(t, 24.17, 24.35)));
  // elevator look
  if (t > 30.35 && t < 31.15) h = -150 * Math.min(ease(seg(t, 30.35, 30.6)), 1 - ease(seg(t, 30.85, 31.15)));
  if (t > 17.7 && t < 19.4) h = 38 * Math.min(ease(seg(t, 17.7, 18.0)), 1 - ease(seg(t, 19.15, 19.4)));
  if (t > T_DOOR) { h = 90 * ease(seg(t, T_DOOR, T_DOOR + 0.3)); z = ZH + Math.max(0, t - T_DOOR - 0.3) * 0.8; }
  const fade = 1 - ease(seg(t, T_DOOR + 0.7, T_DOOR + 1.6));
  return { x, y, z, h, pose, white: 1, glow: 1.1, id: 1, noShadow: true, label: t < T_DOOR + 0.2 ? 'DISCIPLINE' : '', lcol: '#ffffff', alpha: fade };
}

// ---------------------------------------------------------------- temptation
function tBaseX(t) { return xHero(t - 0.35) + 2.45; }
const THROW_T = 30.24;
function tempAt(t) {
  const o = { x: tBaseX(t), y: 0, z: ZH + 0.05, h: 180, pose: TSTAND, col: [96, 18, 32], outc: [22, 4, 8], id: 2, noShadow: true, eyes: true, label: 'TEMPTATION', lcol: '#ff5a6e' };
  const vx = (tBaseX(t + 0.05) - tBaseX(t - 0.05)) / 0.1;
  o.pose = blend(TSTAND, climbPose(-o.x / (2 * R), 0.8), clamp(Math.abs(vx) / VH));
  // casting on every phrase
  for (const [a, b] of [[-1, 0.3], [2.75, 3.3], [5.6, 6.15], [9.0, 9.4], [11.3, 11.85], [14.1, 14.6], [19.85, 20.35], [22.7, 23.1], [25.5, 25.95]]) {
    if (t > a - 0.15 && t < b + 0.25) o.pose = blend(o.pose, CAST, Math.min(ease(seg(t, a - 0.15, a)), 1 - ease(seg(t, b, b + 0.25))));
  }
  for (const [a, b] of [[1.25, 2.3], [4.45, 5.3], [8.7, 8.95], [13.3, 13.95], [21.5, 22.4], [24.4, 25.2], [27.2, 28.0]]) {
    if (t > a - 0.15 && t < b + 0.2) o.pose = blend(o.pose, t < a + 0.25 ? P(Object.assign({}, TSTAND, { lean: -6, lsa: 50, rsa: 50, lea: 80, rea: 80, lab: 40, rab: 40 })) : LAUGH, Math.min(ease(seg(t, a - 0.15, a)), 1 - ease(seg(t, b, b + 0.2))));
  }
  if (t > 17.2 && t < 18.7) o.pose = blend(o.pose, GESTURE, Math.min(ease(seg(t, 17.2, 17.45)), 1 - ease(seg(t, 18.4, 18.7))));
  // E10: charge, clash, grapple, thrown
  if (t >= 28.4 && t < THROW_T) {
    const xh = xHero(t);
    const k = ease(seg(t, 28.4, 28.8));
    o.x = lerp(tBaseX(t), xh + 0.78, k);
    if (t < 28.8) o.pose = blend(o.pose, CHARGE, k);
    else if (t < 29.1) { o.x = xh + 0.78 + 0.35 * Math.sin(Math.PI * seg(t, 28.8, 29.1)); o.pose = P(Object.assign({}, GRAPPLE, { lean: -18, neck: -20 })); }
    else if (t < 29.9) { o.x = xh + 0.72 + 0.06 * noise1(t * 7 + 3); o.pose = P(Object.assign({}, GRAPPLE, { lean: 20 + 6 * noise1(t * 6) })); }
    else { const q = ease(seg(t, 29.9, THROW_T)); o.x = xh + lerp(0.72, 0.15, q); o.pose = blend(GRAPPLE, fallPose(0, 0.4), q); o.y = 1.1 * q; o.rot = 0; }
  }
  if (t >= THROW_T) {
    const d = t - THROW_T, xh = xHero(THROW_T);
    const x = xh + 0.15 - (2.1 * d + 1.5 * d * d);
    let y = surf(xh) + 1.1 + 2.2 * d - 4.9 * d * d;
    const gs = surf(x) + 0.12;
    if (y < gs + 0.25 * Math.abs(Math.sin(d * 10))) y = gs + 0.25 * Math.abs(Math.sin(d * 10));
    o.x = x; o.y = y - surf(x); o.pose = fallPose(d * 0.9 + 0.2, 0.4); o.pose.ground = 0; o.pose.rot = 140 + d * 620;
    o.z = ZH + 0.05 - 0.25 * d;
  }
  o.y += surf(o.x) - 0.03;
  return o;
}

// ---------------------------------------------------------------- excuses (imps)
const IMPS = [
  { name: 'TOMORROW', dx: -0.34, dy: 0, dz: -0.28, ldy: 40, ldx: -38, h: 0, tf: 16.02, v: [-2.4, 2.8, -1.2], pose: P({ lsa: 92, rsa: 92, lea: 40, rea: 40, lab: -20, rab: -20, lean: 22, lt: 70, lk: 100, rt: 60, rk: 90 }) },
  { name: 'TOO TIRED', dx: -0.4, dy: 1.0, dz: 0.12, ldy: -2, ldx: -50, h: 0, tf: 16.38, v: [-2.8, 3.4, 0.4], pose: P({ lsa: 110, rsa: 110, lea: 30, rea: 30, lab: -10, rab: -10, lean: 10, lt: 60, lk: 80, rt: 60, rk: 80, ground: 0 }) },
  { name: 'NO TIME', dx: 0.5, dy: 0, dz: -0.32, h: 180, tf: 16.73, v: [2.4, 2.6, -1.6], pose: P({ lsa: 88, rsa: 88, lea: 8, rea: 8, lab: -6, rab: -6, lean: -22, neck: -10, lt: 30, lk: 40, rt: -20, rk: 20 }) }
];
function impsAt(t) {
  const out = [];
  if (t < 14.5 || t > 18.2) return out;
  IMPS.forEach((m, i) => {
    const t0 = 14.55 + i * 0.08, xh = xHero(t);
    const o = { x: xh + m.dx, y: surf(xh + m.dx) - 0.03 + m.dy, z: ZH + m.dz, h: m.h, pose: m.pose, scale: 0.62, col: [150, 26, 40], outc: [30, 5, 10], id: 20 + i, noShadow: true, eyes: true, label: m.name, lcol: '#ff7b8a', small: true, ldx: m.ldx || 0, ldy: m.ldy || 0 };
    if (t < t0) return;
    if (t < t0 + 0.4) {   // run in from the side
      const k = ease(seg(t, t0, t0 + 0.4));
      o.x = xh + m.dx + (1 - k) * (i === 2 ? 1.2 : -1.2); o.y = surf(o.x) - 0.03 + m.dy * k; o.pose = blend(climbPose(t * 3 + i, 1), m.pose, k);
    } else if (t < m.tf) {
      o.pose = Object.assign({}, m.pose, { lean: m.pose.lean + 8 * noise1(t * 8 + i * 5) });
    } else {
      const d = t - m.tf;
      o.x = xHero(m.tf) + m.dx + m.v[0] * d; o.z = ZH + m.dz + m.v[2] * d;
      o.y = surf(xHero(m.tf) + m.dx) + m.dy + m.v[1] * d - 4.9 * d * d;
      o.pose = fallPose(d + 0.1, i * 0.3); o.pose.ground = 0;
      if (d > 1.2) return;
    }
    out.push(o);
  });
  return out;
}

// ---------------------------------------------------------------- particles + effects
function burst(seed, n, t0, t, life, fn) {
  const d = t - t0; if (d < 0 || d > life) return;
  for (let i = 0; i < n; i++) fn(i, hash(seed + i * 7.1), hash(seed + i * 3.3), hash(seed + i * 5.9), d, d / life);
}
function drawShards(seed, n, p0, t0, t, opt = {}) {
  const sp = opt.speed || 3, cols = opt.cols || ['#ffffff'], size = opt.size || 0.06, g = opt.g === undefined ? 6 : opt.g;
  burst(seed, n, t0, t, opt.life || 1.2, (i, a, b, c, d, k) => {
    const th = a * Math.PI * 2, ph = (b - 0.5) * 1.6, v = sp * (0.4 + 0.6 * c);
    const x = p0[0] + Math.cos(th) * Math.cos(ph) * v * d + (opt.vx || 0) * d, y = p0[1] + Math.sin(ph) * v * d + 1.2 * d - 0.5 * g * d * d, z = p0[2] + Math.sin(th) * Math.cos(ph) * v * d * 0.6;
    const p = proj(x, y, z); if (!p) return;
    const s = C.f / p[2] * size * (0.6 + 0.8 * hash(seed + i));
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(d * 9 * (a - 0.5) + i); ctx.globalAlpha = 1 - k * k;
    ctx.fillStyle = cols[i % cols.length];
    if (opt.shape === 'coin') { ctx.beginPath(); ctx.ellipse(0, 0, s, s * Math.abs(Math.cos(d * 10 + i)), 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = Math.max(0.5, s * 0.2); ctx.stroke(); }
    else if (opt.shape === 'drop') { ctx.beginPath(); ctx.arc(0, 0, s, 0, 7); ctx.fill(); }
    else if (opt.shape === 'gear') { drawGear2D(s); }
    else { ctx.beginPath(); ctx.moveTo(-s, -s * 0.6); ctx.lineTo(s, -s * 0.2); ctx.lineTo(-s * 0.2, s); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  });
}
function drawGear2D(s) {
  ctx.beginPath();
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? s : s * 0.75; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  ctx.closePath(); ctx.fillStyle = '#c9ccd6'; ctx.fill(); ctx.strokeStyle = '#4a4c55'; ctx.lineWidth = Math.max(0.5, s * 0.12); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, s * 0.3, 0, 7); ctx.fillStyle = '#4a4c55'; ctx.fill();
}
function drawFlash(p0, t0, t, size = 1, col = GLOW_W) {
  const k = seg(t, t0, t0 + 0.42); if (k <= 0 || k >= 1) return;
  const p = proj(p0[0], p0[1], p0[2]); if (!p) return;
  const s = C.f / p[2] * size;
  ctx.save(); ctx.translate(p[0], p[1]); ctx.globalCompositeOperation = 'lighter';
  glow(GLOW_W, 0, 0, s * (0.5 + k * 0.8), 1 - k); glow(col, 0, 0, s * (0.9 + k * 1.4), 0.8 * (1 - k));
  ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2 + 0.3, r0 = s * (0.12 + k * 0.35), r1 = s * (0.4 + k * 0.7) * (i % 2 ? 0.6 : 1);
    ctx.lineWidth = Math.max(1.5, s * 0.035) * (1 - k * 0.6);
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke();
  }
  ctx.restore();
}
function drawRing(p0, t0, t, r1 = 1.6, col = '255,255,255') {
  const k = seg(t, t0, t0 + 0.5); if (k <= 0 || k >= 1) return;
  const p = proj(p0[0], p0[1], p0[2]); if (!p) return;
  const s = C.f / p[2];
  ctx.strokeStyle = `rgba(${col},${0.8 * (1 - k)})`; ctx.lineWidth = Math.max(1, s * 0.05 * (1 - k));
  ctx.beginPath(); ctx.arc(p[0], p[1], s * r1 * easeOut(k), 0, 7); ctx.stroke();
}
function drawPuff(p0, t0, t, size = 0.6, col = [120, 30, 50]) {
  burst(91 + Math.floor(t0 * 10), 10, t0, t, 0.7, (i, a, b, c, d, k) => {
    const th = a * Math.PI * 2, r = size * easeOut(k) * (0.5 + 0.6 * b);
    const p = proj(p0[0] + Math.cos(th) * r, p0[1] + Math.sin(th) * r * 0.8 + 0.2 * k, p0[2]); if (!p) return;
    const s = C.f / p[2] * size * (0.25 + 0.3 * c) * (0.6 + k);
    ctx.fillStyle = rgba(col, 0.55 * (1 - k)); ctx.beginPath(); ctx.arc(p[0], p[1], s, 0, 7); ctx.fill();
  });
}
function drawOrb(from, to, t0, t1, t) {
  if (t < t0 || t > t1) return;
  const k = seg(t, t0, t1);
  const draw = (kk, a) => {
    const q = L3(from, to, easeIn(kk)); q[1] += Math.sin(Math.PI * kk) * 0.4;
    const p = proj(q[0], q[1], q[2]); if (!p) return;
    const s = C.f / p[2];
    glow(GLOW_RED, p[0], p[1], s * 0.5, 0.9 * a); glow(GLOW_W, p[0], p[1], s * 0.12, a);
  };
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 5; i >= 0; i--) draw(Math.max(0, k - i * 0.05), (1 - i / 6) * 0.8);
  ctx.globalCompositeOperation = 'source-over';
}
function handPos(F, right = true) { const W3 = F.WJ, i = right ? 42 : 33; return [W3[i], W3[i + 1], W3[i + 2]]; }

// ---------------------------------------------------------------- billboard objects
function BB(x, y, z, rot, fn, a = 1) {
  const p = proj(x, y, z); if (!p) return;
  const s = C.f / p[2];
  ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(rot * DEG); ctx.scale(s, s); ctx.globalAlpha = a; fn(s); ctx.restore();
}
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function txt(s, x, y, size, col, font = 'Anton', align = 'center') { ctx.save(); ctx.scale(0.01, 0.01); ctx.font = `${size * 100}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, x * 100, y * 100); ctx.restore(); }
const OL = '#0b0b0f';
function phoneObj(crack, lit) {
  rr(-0.26, -0.48, 0.52, 0.96, 0.08); ctx.fillStyle = '#18191f'; ctx.fill(); ctx.lineWidth = 0.025; ctx.strokeStyle = OL; ctx.stroke();
  const g = ctx.createLinearGradient(0, -0.42, 0, 0.42); g.addColorStop(0, '#5b3cff'); g.addColorStop(1, '#e0307e');
  rr(-0.22, -0.42, 0.44, 0.84, 0.05); ctx.fillStyle = g; ctx.fill();
  const ic = ['#ff4d6d', '#ffd23f', '#3ddc97', '#4cc9f0', '#ffffff', '#ff8c42', '#b5179e', '#06d6a0', '#f72585', '#4361ee', '#ffbe0b', '#fb5607'];
  for (let i = 0; i < 12; i++) { rr(-0.17 + (i % 3) * 0.12, -0.3 + Math.floor(i / 3) * 0.14, 0.09, 0.09, 0.02); ctx.fillStyle = ic[i]; ctx.fill(); }
  ctx.beginPath(); ctx.arc(0.22, -0.44, 0.1, 0, 7); ctx.fillStyle = '#ff2a3d'; ctx.fill(); ctx.lineWidth = 0.02; ctx.strokeStyle = '#fff'; ctx.stroke();
  txt('99+', 0.22, -0.437, 0.085, '#fff');
  if (crack > 0) {
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 0.012;
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + 0.4; ctx.beginPath(); ctx.moveTo(-0.02, 0.05); ctx.lineTo(-0.02 + Math.cos(a) * 0.12, 0.05 + Math.sin(a) * 0.12); ctx.lineTo(-0.02 + Math.cos(a + 0.2) * 0.4 * crack, 0.05 + Math.sin(a + 0.2) * 0.4 * crack); ctx.stroke(); }
  }
}
function notif(kind) {
  rr(-0.2, -0.08, 0.4, 0.16, 0.06); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 0.015; ctx.strokeStyle = OL; ctx.stroke();
  if (kind === 0) { ctx.fillStyle = '#ff2a55'; ctx.beginPath(); ctx.arc(-0.13, -0.01, 0.035, Math.PI, 0); ctx.arc(-0.07, -0.01, 0.035, Math.PI, 0); ctx.lineTo(-0.1, 0.06); ctx.closePath(); ctx.fill(); txt('2.4K', 0.05, 0.003, 0.09, '#222'); }
  else if (kind === 1) { txt('NEW MSG', 0, 0.003, 0.085, '#3a56ff'); }
  else { txt('+1 LIKE', 0, 0.003, 0.085, '#ff2a55'); }
}
function couchObj(t) {
  // couch
  ctx.lineWidth = 0.03; ctx.strokeStyle = OL;
  rr(-0.85, -0.25, 1.7, 0.55, 0.1); ctx.fillStyle = '#7d2b3c'; ctx.fill(); ctx.stroke();
  rr(-0.75, -0.62, 1.5, 0.45, 0.12); ctx.fillStyle = '#933548'; ctx.fill(); ctx.stroke();
  for (const sx of [-0.95, 0.67]) { rr(sx, -0.42, 0.28, 0.7, 0.12); ctx.fillStyle = '#6e2433'; ctx.fill(); ctx.stroke(); }
  rr(-0.68, -0.22, 0.66, 0.2, 0.06); ctx.fillStyle = '#a84458'; ctx.fill(); ctx.stroke();
  rr(0.02, -0.22, 0.66, 0.2, 0.06); ctx.fillStyle = '#a84458'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2a1a14'; ctx.fillRect(-0.75, 0.3, 0.08, 0.1); ctx.fillRect(0.67, 0.3, 0.08, 0.1);
  // TV sitting on the couch
  rr(-0.5, -1.28, 1.0, 0.62, 0.04); ctx.fillStyle = '#16171c'; ctx.fill(); ctx.stroke();
  const g = ctx.createLinearGradient(0, -1.22, 0, -0.72); g.addColorStop(0, '#1b2b6b'); g.addColorStop(1, '#3d64ff');
  ctx.fillStyle = g; ctx.fillRect(-0.44, -1.22, 0.88, 0.5);
  txt('NEXT EPISODE', 0, -1.07, 0.11, '#ffffff');
  ctx.beginPath(); ctx.arc(0, -0.88, 0.07, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-0.022, -0.92); ctx.lineTo(0.035, -0.88); ctx.lineTo(-0.022, -0.84); ctx.closePath(); ctx.fillStyle = '#3d64ff'; ctx.fill();
  txt(String(Math.max(1, 5 - Math.floor(Math.max(0, t - 3.4) * 2.5))), 0.3, -0.88, 0.1, '#ffd23f');
}
function clockObj(t, ring) {
  const sh = ring ? Math.sin(t * 90) * 0.04 : 0;
  ctx.rotate(sh);
  ctx.lineWidth = 0.035; ctx.strokeStyle = OL;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 0.28, -0.4, 0.16, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#d8b13a'; ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-0.08, -0.5); ctx.lineTo(0.08, -0.5); ctx.stroke();
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 0.2, 0.36); ctx.lineTo(s * 0.3, 0.5); ctx.lineWidth = 0.05; ctx.stroke(); }
  ctx.lineWidth = 0.035;
  ctx.beginPath(); ctx.arc(0, 0, 0.42, 0, 7); ctx.fillStyle = '#e23b3b'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 0.33, 0, 7); ctx.fillStyle = '#fbf6ea'; ctx.fill(); ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 0.27, Math.sin(a) * 0.27); ctx.lineTo(Math.cos(a) * 0.31, Math.sin(a) * 0.31); ctx.lineWidth = 0.02; ctx.stroke(); }
  ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -0.22); ctx.moveTo(0, 0); ctx.lineTo(0.15, 0.05); ctx.stroke();
  txt('SNOOZE', 0, 0.15, 0.085, '#e23b3b');
  if (ring) {
    ctx.strokeStyle = 'rgba(255,240,200,0.9)'; ctx.lineWidth = 0.025;
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(s * 0.3, -0.42, 0.28 + k * 0.1 + (t * 3 % 0.1), s > 0 ? -1.2 : Math.PI + 0.2, s > 0 ? -0.2 : Math.PI + 1.2); ctx.stroke(); }
  }
}
function pizzaObj() {
  ctx.lineWidth = 0.025; ctx.strokeStyle = OL;
  ctx.fillStyle = '#c99a5b'; ctx.fillRect(-0.36, -0.36, 0.72, 0.72); ctx.strokeRect(-0.36, -0.36, 0.72, 0.72);
  ctx.beginPath(); ctx.arc(0, 0, 0.3, 0, 7); ctx.fillStyle = '#f0b44c'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 0.25, 0, 7); ctx.fillStyle = '#e5562f'; ctx.fill();
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, r = 0.08 + 0.1 * hash(i); ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 0.035, 0, 7); ctx.fillStyle = '#9b1d20'; ctx.fill(); }
  ctx.strokeStyle = 'rgba(80,30,10,0.6)'; ctx.lineWidth = 0.012; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 0.3, Math.sin(a) * 0.3); ctx.lineTo(-Math.cos(a) * 0.3, -Math.sin(a) * 0.3); ctx.stroke(); }
}
function donutObj() {
  ctx.lineWidth = 0.025; ctx.strokeStyle = OL;
  ctx.beginPath(); ctx.arc(0, 0, 0.24, 0, 7); ctx.arc(0, 0, 0.08, 0, 7, true); ctx.fillStyle = '#d8a15a'; ctx.fill('evenodd'); ctx.stroke();
  ctx.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * 6.28, r = 0.2 + 0.025 * Math.sin(i * 2.3); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.arc(0, 0, 0.1, 0, 7, true); ctx.fillStyle = '#ff7eb6'; ctx.fill('evenodd');
  const sc = ['#fff', '#ffd23f', '#4cc9f0', '#3ddc97'];
  for (let i = 0; i < 14; i++) { const a = i * 0.45, r = 0.13 + 0.05 * hash(i * 3); ctx.save(); ctx.translate(Math.cos(a) * r, Math.sin(a) * r); ctx.rotate(i); ctx.fillStyle = sc[i % 4]; ctx.fillRect(-0.02, -0.006, 0.04, 0.012); ctx.restore(); }
}
function sodaObj() {
  ctx.lineWidth = 0.025; ctx.strokeStyle = OL;
  ctx.beginPath(); ctx.moveTo(-0.13, -0.24); ctx.lineTo(0.13, -0.24); ctx.lineTo(0.1, 0.26); ctx.lineTo(-0.1, 0.26); ctx.closePath(); ctx.fillStyle = '#e8343a'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.fillRect(-0.11, -0.04, 0.22, 0.08);
  ctx.beginPath(); ctx.ellipse(0, -0.26, 0.15, 0.04, 0, 0, 7); ctx.fillStyle = '#f4f4f4'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0.03, -0.27); ctx.lineTo(0.09, -0.5); ctx.lineWidth = 0.03; ctx.strokeStyle = '#ffd23f'; ctx.stroke();
}
function screenObj(t, over) {
  ctx.lineWidth = 0.035; ctx.strokeStyle = OL;
  rr(-0.7, -0.45, 1.4, 0.9, 0.06); ctx.fillStyle = '#1a1b22'; ctx.fill(); ctx.stroke();
  const g = ctx.createLinearGradient(0, -0.38, 0, 0.38);
  if (over) { g.addColorStop(0, '#3a0610'); g.addColorStop(1, '#120205'); } else { g.addColorStop(0, '#5b21b6'); g.addColorStop(1, '#1e3a8a'); }
  ctx.fillStyle = g; ctx.fillRect(-0.63, -0.38, 1.26, 0.76);
  if (over) { txt('GAME OVER', (Math.random() < 0.0 ? 0 : 0), 0, 0.2, '#ff3344'); return; }
  txt('PLAY AGAIN?', 0, -0.12, 0.17, '#ffffff');
  const bl = Math.sin(t * 14) > 0;
  rr(-0.22, 0.04, 0.44, 0.18, 0.05); ctx.fillStyle = bl ? '#3ddc97' : '#2a9d6f'; ctx.fill();
  txt('YES ▶', 0, 0.13, 0.11, '#0b1a12');
  ctx.fillStyle = 'rgba(255,255,255,0.06)'; for (let y = -0.38; y < 0.38; y += 0.04) ctx.fillRect(-0.63, y, 1.26, 0.015);
}
function controllerObj(half) {
  ctx.lineWidth = 0.03; ctx.strokeStyle = OL;
  const body = () => { ctx.beginPath(); ctx.moveTo(-0.3, -0.1); ctx.quadraticCurveTo(0, -0.17, 0.3, -0.1); ctx.quadraticCurveTo(0.46, -0.06, 0.44, 0.12); ctx.quadraticCurveTo(0.4, 0.25, 0.3, 0.2); ctx.quadraticCurveTo(0.2, 0.08, 0, 0.08); ctx.quadraticCurveTo(-0.2, 0.08, -0.3, 0.2); ctx.quadraticCurveTo(-0.4, 0.25, -0.44, 0.12); ctx.quadraticCurveTo(-0.46, -0.06, -0.3, -0.1); ctx.closePath(); };
  ctx.save();
  if (half) { ctx.beginPath(); if (half === 1) { ctx.moveTo(-0.6, -0.4); ctx.lineTo(0.02, -0.4); ctx.lineTo(-0.04, -0.05); ctx.lineTo(0.03, 0.05); ctx.lineTo(-0.02, 0.4); ctx.lineTo(-0.6, 0.4); } else { ctx.moveTo(0.6, -0.4); ctx.lineTo(0.02, -0.4); ctx.lineTo(-0.04, -0.05); ctx.lineTo(0.03, 0.05); ctx.lineTo(-0.02, 0.4); ctx.lineTo(0.6, 0.4); } ctx.closePath(); ctx.clip(); }
  body(); ctx.fillStyle = '#2b2d36'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d9dbe3'; ctx.fillRect(-0.3, -0.03, 0.12, 0.035); ctx.fillRect(-0.26, -0.07, 0.035, 0.12);
  const bc = ['#3ddc97', '#ff4d6d', '#4cc9f0', '#ffd23f'];
  [[0.26, -0.07], [0.32, -0.01], [0.26, 0.05], [0.2, -0.01]].forEach((q, i) => { ctx.beginPath(); ctx.arc(q[0], q[1], 0.028, 0, 7); ctx.fillStyle = bc[i]; ctx.fill(); });
  ctx.restore();
}
function bagObj() {
  ctx.lineWidth = 0.035; ctx.strokeStyle = OL;
  ctx.beginPath(); ctx.moveTo(-0.12, -0.38); ctx.quadraticCurveTo(-0.45, -0.05, -0.38, 0.22); ctx.quadraticCurveTo(-0.3, 0.42, 0, 0.42); ctx.quadraticCurveTo(0.3, 0.42, 0.38, 0.22); ctx.quadraticCurveTo(0.45, -0.05, 0.12, -0.38); ctx.closePath();
  ctx.fillStyle = '#e0a526'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-0.16, -0.38); ctx.lineTo(0.16, -0.38); ctx.lineTo(0.22, -0.5); ctx.lineTo(-0.22, -0.5); ctx.closePath(); ctx.fillStyle = '#c98a12'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7a3e00'; ctx.fillRect(-0.18, -0.4, 0.36, 0.05);
  txt('$', 0, 0.08, 0.42, '#7a4a00');
  rr(-0.36, -0.28, 0.42, 0.13, 0.03); ctx.fillStyle = '#fff6d8'; ctx.fill(); ctx.lineWidth = 0.015; ctx.stroke();
  txt('EASY MONEY', -0.15, -0.215, 0.07, '#7a1f1f');
}
function billObj() {
  ctx.fillStyle = '#5fbf6a'; ctx.fillRect(-0.16, -0.075, 0.32, 0.15); ctx.lineWidth = 0.012; ctx.strokeStyle = '#1e5a27'; ctx.strokeRect(-0.16, -0.075, 0.32, 0.15);
  ctx.beginPath(); ctx.arc(0, 0, 0.045, 0, 7); ctx.fillStyle = '#9be3a4'; ctx.fill(); txt('$', 0, 0.003, 0.07, '#1e5a27');
}
function ballObj() {
  ctx.beginPath(); ctx.arc(0, 0, 0.3, 0, 7); ctx.fillStyle = '#1b1c22'; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = '#000'; ctx.stroke();
  ctx.beginPath(); ctx.arc(-0.1, -0.1, 0.1, 0, 7); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fill();
  txt('PAST', 0, 0.02, 0.15, '#e9e9ef');
}

// ---------------------------------------------------------------- event objects in world space
function ballistic(p0, v, d, g = 9.8) { return [p0[0] + v[0] * d, p0[1] + v[1] * d - 0.5 * g * d * d, p0[2] + v[2] * d]; }
function drawEvents(t, hero, temp, HF, TF, pass = 'front') {
  const xh = hero.x, yh = surf(xh);
  const tHand = TF ? handPos(TF, true) : [tBaseX(t) - 0.5, yh + 2.5, ZH];
  // ---- E0 phone
  if (t < 2.6) {
    const hov = [xHero(0.5) + 0.62, surf(xHero(0.5)) + 1.62, ZH - 0.2];
    let p, rot = 0, crack = 0;
    if (t < 0.45) { const k = easeOut(seg(t, -0.25, 0.45)); p = L3([xHero(0) + 2.3, surf(xHero(0)) + 2.4, ZH], hov, k); rot = (1 - k) * 160; }
    else if (t < 1.1) { p = [hov[0], hov[1] + 0.04 * Math.sin(t * 9), hov[2]]; rot = 8 * Math.sin(t * 5); }
    else { p = ballistic([hov[0] + 0.05, hov[1], hov[2]], [2.6, 2.4, -2.2], t - 1.1); rot = (t - 1.1) * 900; crack = 1; }
    const sc = t < 0.45 ? 0.6 + 0.4 * easeOut(seg(t, 0, 0.45)) : 1;
    BB(p[0], p[1], p[2], rot, () => { ctx.scale(sc, sc); phoneObj(crack); });
    if (t < 1.1) { const pp = proj(p[0], p[1], p[2]); if (pp) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_PINK, pp[0], pp[1], C.f / pp[2] * 0.8, 0.35); ctx.globalCompositeOperation = 'source-over'; } }
    for (let i = 0; i < 3; i++) {
      const t0 = 0.45 + i * 0.18; if (t < t0 || t > 1.12) continue;
      const k = easeOut(seg(t, t0, t0 + 0.4)), side = [-1, 1, 0.3][i];
      BB(hov[0] + side * 0.45 * k, hov[1] + 0.35 * k + i * 0.1, hov[2] - 0.05, 0, () => { const s = 0.4 + 0.6 * k; ctx.scale(s, s); notif(i); }, t > 1.1 ? 0 : 1);
    }
    drawFlash([hov[0], hov[1], hov[2] - 0.1], 1.1, t, 1.0, GLOW_PINK);
    drawShards(11, 18, [hov[0], hov[1], hov[2] - 0.1], 1.1, t, { cols: ['#ffffff', '#c9b8ff', '#ff6fb0', '#5b3cff'], speed: 3.2 });
  }
  if (pass === 'back') { drawCouch(t, tHand); return; }
  // ---- E1 couch + TV
  if (t > 2.87 && t < 6.2) {
    drawFlash([xHero(4.29) + 0.75, surf(xHero(4.29)) + 0.9, ZH - 0.2], 4.29, t, 1.1, GLOW_RED);
    drawShards(21, 12, [xHero(4.29) + 0.45, surf(xHero(4.29)) + 0.7, ZH - 0.2], 4.29, t, { cols: ['#933548', '#7d2b3c', '#fff'], speed: 2.6 });
  }
  if (false) {
    drawOrb(tHand, [xHero(3.25) + 2.0, surf(xHero(3.25) + 2.0) + 0.6, ZH], 2.9, 3.25, t);
    if (t > 3.25) {
      const xs = xHero(3.25) + 2.1, kx = t < 4.29 ? Math.pow(seg(t, 3.3, 4.29), 1.6) : 1;
      let x = lerp(xs, xHero(4.29) + 0.55, kx), p = [x, surf(x) + 0.42, ZH], rot = -30;
      if (t >= 4.29) { p = ballistic(p, [-0.3, 2.6, -3.4], t - 4.29); rot = -30 - (t - 4.29) * 260; }
    }
  }
  // ---- E2 snooze
  if (t > 5.72 && t < 9.8) {
    const cp = [xHero(6.1) + 0.85, surf(xHero(6.1)) + 2.3, ZH - 0.1];
    drawOrb(tHand, cp, 5.75, 6.1, t);
    if (t > 6.1 && t < 8.56) {
      const k = easeOut(seg(t, 6.1, 6.4)), ring = t > 7.82;
      const x = lerp(cp[0], xHero(8.4) + 0.62, ease(seg(t, 7.9, 8.45))), y = lerp(cp[1], surf(xHero(8.4)) + 1.6, ease(seg(t, 7.9, 8.45))) + 0.05 * Math.sin(t * 3);
      BB(x, y, cp[2], 0, () => { ctx.scale(k, k); clockObj(t, ring); });
      drawPuff(cp, 6.1, t, 0.7, [60, 70, 140]);
      // sleepy haze and Zzz
      const hz = Math.min(ease(seg(t, 6.2, 6.8)), 1 - ease(seg(t, 7.8, 8.1)));
      if (hz > 0) {
        const hp = proj(xh, yh + 1.4, ZH); if (hp) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_BLUE, hp[0], hp[1], C.f / hp[2] * 1.6, 0.45 * hz); ctx.globalCompositeOperation = 'source-over'; }
        for (let i = 0; i < 4; i++) {
          const ph = ((t - 6.3) * 0.7 + i / 4) % 1; if (t < 6.3 + i * 0.3) continue;
          BB(xh + 0.15 + ph * 0.5, yh + 1.85 + ph * 0.8, ZH - 0.1, -10, () => txt('Z', 0, 0, 0.16 + ph * 0.18, '#bcd0ff'), hz * Math.sin(Math.PI * ph));
        }
      }
      if (ring) BB(x + 0.05, y + 0.72, cp[2], -8, () => txt('RING!', 0, 0, 0.2, '#ffd23f'), 0.6 + 0.4 * Math.sin(t * 30));
    }
    const ip = [xHero(8.56) + 0.62, surf(xHero(8.56)) + 1.6, ZH - 0.1];
    drawFlash(ip, T_DROP, t, 1.8, GLOW_GOLD); drawRing(ip, T_DROP, t, 2.2);
    drawShards(31, 14, ip, T_DROP, t, { shape: 'gear', speed: 3.8, size: 0.1, life: 1.3 });
    drawShards(37, 14, ip, T_DROP, t, { cols: ['#e23b3b', '#d8b13a', '#fbf6ea'], speed: 4.2, life: 1.3 });
  }
  // ---- E3 junk food
  if (t > 8.9 && t < 12.2) {
    drawOrb(tHand, [xHero(9.4) + 1.3, surf(xHero(9.4)) + 1.9, ZH], 9.0, 9.4, t);
    const items = [[donutObj, 10.34, 1.38], [pizzaObj, 10.69, 0.62], [sodaObj, 11.05, 1.42]];
    items.forEach(([fn, th, hy], i) => {
      const float = [xHero(9.45) + 1.0 + i * 0.42, surf(xHero(9.45)) + 1.75 + (i % 2) * 0.35, ZH - 0.05];
      if (t < 9.45) return;
      const hitP = [xHero(th) + (i === 1 ? 0.75 : 0.58), surf(xHero(th)) + hy, ZH - 0.15];
      let p, rot = 0, a = 1;
      if (t < th - 0.3) { p = [float[0] + 0.08 * Math.sin(t * 4 + i), float[1] + 0.06 * Math.sin(t * 5 + i), float[2]]; rot = 10 * Math.sin(t * 3 + i); }
      else if (t < th) { p = L3(float, hitP, easeIn(seg(t, th - 0.3, th))); rot = 300 * seg(t, th - 0.3, th); }
      else { p = ballistic(hitP, [2.4 + i * 0.4, 2.4, -2.6], t - th); rot = (t - th) * 700; }
      const sc = easeOut(seg(t, 9.45, 9.75));
      BB(p[0], p[1], p[2], rot, () => { ctx.scale(sc, sc); fn(); }, a);
      drawFlash(hitP, th, t, 0.8, GLOW_GOLD);
      if (i === 2) drawShards(41, 16, hitP, th, t, { cols: ['#e8343a', '#7a1010', '#fff'], shape: 'drop', speed: 2.8 });
    });
    drawPuff([xHero(9.45) + 1.4, surf(xHero(9.45)) + 1.9, ZH], 9.45, t, 0.9);
  }
  // ---- E4 game
  if (t > 11.3 && t < 14.0) {
    const sp = [xHero(11.75) + 1.35, surf(xHero(11.75)) + 2.45, ZH + 0.3];
    drawOrb(tHand, sp, 11.35, 11.75, t);
    if (t > 11.75 && t < 13.5) {
      const k = easeOut(seg(t, 11.75, 12.0)), over = t > 12.85;
      BB(sp[0], sp[1] + 0.04 * Math.sin(t * 3), sp[2], 0, () => { ctx.scale(k, k * (over ? 1 + 0.03 * Math.sin(t * 60) : 1)); screenObj(t, over); }, t > 13.18 ? 0 : 1);
      drawPuff(sp, 11.75, t, 1.0);
    }
    drawShards(51, 22, sp, 13.18, t, { cols: ['#5b21b6', '#1e3a8a', '#ff3344', '#ffffff'], speed: 2.6, size: 0.09 });
    drawFlash(sp, 13.18, t, 1.0, GLOW_RED);
    // controller: floats to hands, snapped
    if (t > 11.85) {
      const hands = HF ? L3(handPos(HF, true), handPos(HF, false), 0.5) : [xh + 0.35, yh + 1.2, ZH];
      if (t < 12.82) {
        const k = ease(seg(t, 11.85, 12.15));
        const p = L3([sp[0] - 0.3, sp[1] - 0.6, sp[2] - 0.3], [hands[0] + 0.05, hands[1] + 0.02, hands[2] - 0.12], k);
        BB(p[0], p[1], p[2], 0, () => controllerObj(0));
      } else {
        const d = t - 12.82, c = [hands[0] + 0.05, hands[1] + 0.02, hands[2] - 0.12];
        for (const hf of [1, 2]) { const p = ballistic(c, [hf === 1 ? -1.8 : 1.8, 2.4, -1.4], d); if (d < 1.5) BB(p[0], p[1], p[2], (hf === 1 ? -1 : 1) * d * 500, () => controllerObj(hf)); }
        drawFlash(c, 12.82, t, 0.8, GLOW_W);
        drawShards(55, 10, c, 12.82, t, { cols: ['#ffd23f', '#ffffff'], speed: 2.4, size: 0.04 });
      }
    }
  }
  // ---- E5 excuses: three small orbs
  if (t > 14.2 && t < 17.3) {
    for (let i = 0; i < 3; i++) {
      const tgt = [xHero(14.55) + IMPS[i].dx + (i === 2 ? 1.2 : -1.2), surf(xHero(14.55)) + 0.6, ZH];
      drawOrb(tHand, tgt, 14.25 + i * 0.06, 14.55 + i * 0.08, t);
      drawPuff(tgt, 14.55 + i * 0.08, t, 0.5);
    }
    for (const m of IMPS) { const p = [xHero(m.tf) + m.dx, surf(xHero(m.tf)) + m.dy + 0.5, ZH + m.dz - 0.1]; drawFlash(p, m.tf, t, 0.7, GLOW_RED); }
  }
  // ---- E7 money
  if (t > 19.9 && t < 23.0) {
    drawOrb(tHand, [xHero(20.3) + 0.9, surf(xHero(20.3)) + 2.6, ZH], 19.95, 20.3, t);
    if (t > 20.3) {   // cash rain
      for (let i = 0; i < 26; i++) {
        const t0 = 20.3 + hash(i * 3.1) * 0.9, d = t - t0; if (d < 0 || d > 2.4) continue;
        const x = xHero(20.3) - 1.0 + hash(i * 7.7) * 3.6 + 0.3 * Math.sin(d * 3 + i), y = surf(xHero(20.3)) + 3.3 - 1.1 * d, z = ZH - 0.6 + hash(i * 5.5) * 1.2;
        BB(x, y, z, Math.sin(d * 4 + i) * 60, () => { ctx.scale(1, Math.abs(Math.cos(d * 5 + i)) * 0.8 + 0.2); billObj(); }, Math.min(1, 2.4 - d));
      }
    }
    if (t > 20.3) {
      const land = [xHero(20.64) + 0.7, surf(xHero(20.64) + 0.7) + 0.42, ZH - 0.05];
      let p, rot = 0;
      if (t < 20.64) { const k = easeIn(seg(t, 20.3, 20.64)); p = [land[0], land[1] + 2.2 * (1 - k), land[2]]; }
      else if (t < 21.35) { p = [land[0], land[1], land[2]]; }
      else { p = ballistic(land, [1.4, 3.0, -3.2], t - 21.35); rot = (t - 21.35) * 480; }
      const sq = t > 20.64 && t < 20.8 ? 1 - 0.15 * Math.sin(Math.PI * seg(t, 20.64, 20.8)) : 1;
      BB(p[0], p[1], p[2], rot, () => { ctx.scale(1 / sq, sq); bagObj(); });
      drawShards(61, 8, [land[0], land[1] - 0.2, land[2]], 20.64, t, { shape: 'coin', cols: ['#ffd23f'], speed: 1.6, size: 0.06 });
      drawShards(63, 26, land, 21.35, t, { shape: 'coin', cols: ['#ffd23f', '#f2b705'], speed: 3.6, size: 0.06, life: 1.4 });
      drawFlash(land, 21.35, t, 1.1, GLOW_GOLD);
    }
  }
  // ---- E8 comfort zone bubble
  if (t > 22.7 && t < 25.2) {
    drawOrb(tHand, [xh + 0.1, yh + 1.1, ZH], 22.75, 23.05, t);
    const grow = easeOut(seg(t, 23.05, 23.32)), pop = t >= 24.2;
    const c = [xh + 0.12, surf(xh) + 1.0 + (t > 23.1 ? 0.16 : 0), ZH], p = proj(c[0], c[1], c[2]);
    if (p && !pop && grow > 0) {
      const s = C.f / p[2], r = s * 1.12 * grow * (1 + 0.025 * Math.sin(t * 9));
      ctx.save();
      const g = ctx.createRadialGradient(p[0] - r * 0.3, p[1] - r * 0.35, r * 0.1, p[0], p[1], r);
      g.addColorStop(0, 'rgba(255,190,230,0.10)'); g.addColorStop(0.8, 'rgba(255,120,200,0.18)'); g.addColorStop(1, 'rgba(255,150,220,0.55)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(p[0], p[1], r, r * 1.05, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,200,240,0.85)'; ctx.lineWidth = Math.max(1.5, s * 0.025); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = Math.max(2, s * 0.04); ctx.beginPath(); ctx.arc(p[0], p[1], r * 0.82, -2.5, -1.9); ctx.stroke();
      ctx.restore();
      BB(c[0], c[1] + 1.32 * grow, c[2] - 0.2, 0, () => { rr(-0.62, -0.11, 1.24, 0.22, 0.1); ctx.fillStyle = '#ff7ac6'; ctx.fill(); ctx.lineWidth = 0.02; ctx.strokeStyle = '#3b0b2a'; ctx.stroke(); txt('COMFORT ZONE', 0, 0.005, 0.15, '#3b0b2a'); }, grow);
    }
    drawShards(71, 30, c, 24.2, t, { shape: 'drop', cols: ['rgba(255,170,225,0.9)', 'rgba(255,255,255,0.9)'], speed: 3.0, size: 0.05, g: 3 });
    drawRing(c, 24.2, t, 1.6, '255,170,225');
    drawFlash([xh + 0.6, surf(xh) + 1.45, ZH - 0.1], 24.2, t, 1.0, GLOW_PINK);
  }
  // ---- E9 chain of the past
  if (t > 25.55 && t < 28.6) {
    const footT = HF ? [HF.WJ[24], HF.WJ[25], HF.WJ[26]] : [xh, yh, ZH];
    drawOrb(tHand, footT, 25.62, 25.9, t);
    if (t > 25.9) {
      const xb0 = xHero(25.9) - 0.85;
      let xb = t < 26.45 ? xb0 - 1.0 * ease(seg(t, 25.9, 26.45)) : xb0 - 1.0;
      let rot = (xb0 - xb) * -190;
      if (t > 27.04) { const d = t - 27.04; xb -= 1.6 * d + 1.2 * d * d; rot -= d * 600; }
      const bp = [xb, stepTop(xb) + 0.3 + (t > 27.04 ? 0.08 * Math.abs(Math.sin((t - 27.04) * 9)) : 0), ZH + 0.05];
      // chain links
      const end = t < 27.04 ? footT : L3(footT, bp, Math.min(1, 0.5 + (t - 27.04) * 3));
      const n = 11;
      for (let i = 0; i <= n; i++) {
        const k = i / n, sag = (t < 26.5 ? 0.12 : 0.03) * Math.sin(Math.PI * k);
        if (t > 27.04 && k < 0.5) continue;
        const q = L3(end, bp, k); q[1] -= sag;
        BB(q[0], q[1], q[2] - 0.05, (i % 2) * 90 + 20, () => { ctx.beginPath(); ctx.ellipse(0, 0, 0.08, 0.05, 0, 0, 7); ctx.lineWidth = 0.05; ctx.strokeStyle = '#15161b'; ctx.stroke(); ctx.lineWidth = 0.028; ctx.strokeStyle = '#b9bcc8'; ctx.stroke(); });
      }
      if (t < 27.04) BB(footT[0], footT[1] + 0.05, footT[2] - 0.08, 0, () => { rr(-0.08, -0.05, 0.16, 0.1, 0.03); ctx.fillStyle = '#5a5d68'; ctx.fill(); ctx.lineWidth = 0.015; ctx.strokeStyle = '#111'; ctx.stroke(); });
      if (t < 29) BB(bp[0], bp[1], bp[2], rot, () => ballObj());
      drawFlash(footT, 25.9, t, 0.5, GLOW_RED);
      const brk = L3(footT, [xb0 - 1.0, stepTop(xb0 - 1) + 0.3, ZH], 0.45);
      drawFlash(brk, 27.04, t, 1.2, GLOW_W); drawRing(brk, 27.04, t, 1.4);
      drawShards(81, 12, brk, 27.04, t, { cols: ['#9a9da8', '#ffffff'], speed: 3, size: 0.05 });
    }
  }
  // ---- E10 clash and throw
  const cp = [xHero(28.82) + 0.4, surf(xHero(28.82)) + 1.35, ZH - 0.1];
  drawFlash(cp, 28.82, t, 1.6, GLOW_RED); drawRing(cp, 28.82, t, 2.0, '255,90,110');
  drawFlash([xHero(30.24) + 0.1, surf(xHero(30.24)) + 2.1, ZH - 0.1], 30.24, t, 1.4, GLOW_W);
}

function drawCouch(t, tHand) {
  if (t < 2.87 || t > 6.2) return;
  drawOrb(tHand, [xHero(3.25) + 2.0, surf(xHero(3.25) + 2.0) + 0.6, ZH], 2.9, 3.25, t);
  if (t < 3.25) return;
  const xs = xHero(3.25) + 2.1, kx = t < 4.29 ? Math.pow(seg(t, 3.3, 4.29), 1.6) : 1;
  const x = lerp(xs, xHero(4.29) + 1.05, kx), z = ZH + 0.35;
  let p = [x, surf(x) + 0.42, z], rot = -30;
  if (t >= 4.29) { p = ballistic(p, [0.6, 2.6, -3.4], t - 4.29); rot = -30 + (t - 4.29) * 260; }
  BB(p[0], p[1], p[2], rot, () => couchObj(t), 1);
  drawPuff([xs, surf(xs) + 0.6, z], 3.25, t, 0.9);
}
// ---------------------------------------------------------------- elevator "EASY WAY"
function drawElevator(t) {
  if (t < 17.3 || t > 19.8) return;
  const x0 = xHero(17.8) + 0.55, x1 = x0 + 1.25, z = SW - 0.2, yb = stepTop(x0 + 0.6), yt = yb + 2.35;
  const appear = ease(seg(t, 17.3, 17.5)), gone = ease(seg(t, 19.15, 19.6));
  const a = appear * (1 - gone);
  if (a <= 0.01) return;
  ctx.globalAlpha = a;
  fillPoly([[x0 - 0.12, yb, z + 0.02], [x1 + 0.12, yb, z + 0.02], [x1 + 0.12, yt + 0.12, z + 0.02], [x0 - 0.12, yt + 0.12, z + 0.02]], '#3c3f4a');
  const open = ease(seg(t, 17.45, 17.75)) * (1 - ease(seg(t, 18.86, 18.95)));
  // light inside
  fillPoly([[x0, yb, z], [x1, yb, z], [x1, yt, z], [x0, yt, z]], `rgba(255,236,190,${0.35 + 0.65 * open})`);
  const c = proj((x0 + x1) / 2, (yb + yt) / 2, z);
  if (c && open > 0) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_WARM, c[0], c[1], C.f / c[2] * 2.2, 0.5 * open * a); ctx.globalCompositeOperation = 'source-over'; }
  const xm = (x0 + x1) / 2, dw = (x1 - x0) / 2 * (1 - open);
  fillPoly([[x0, yb, z - 0.01], [x0 + dw, yb, z - 0.01], [x0 + dw, yt, z - 0.01], [x0, yt, z - 0.01]], '#9a9fae');
  fillPoly([[x1 - dw, yb, z - 0.01], [x1, yb, z - 0.01], [x1, yt, z - 0.01], [x1 - dw, yt, z - 0.01]], '#8a8f9e');
  if (dw > 0.01) line3([xm - (x1 - x0) / 2 * open, yb, z - 0.015], [xm - (x1 - x0) / 2 * open, yt, z - 0.015], '#4a4d58', 1.2);
  // big down arrow in the light
  if (open > 0.3) {
    const p = proj(xm, yb + 1.3, z - 0.02);
    if (p) { const s = C.f / p[2]; ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(s, s); ctx.globalAlpha = a * open; ctx.beginPath(); ctx.moveTo(-0.15, -0.3); ctx.lineTo(0.15, -0.3); ctx.lineTo(0.15, 0.02); ctx.lineTo(0.3, 0.02); ctx.lineTo(0, 0.32); ctx.lineTo(-0.3, 0.02); ctx.lineTo(-0.15, 0.02); ctx.closePath(); ctx.fillStyle = '#3ddc97'; ctx.fill(); ctx.restore(); }
  }
  // sign
  const fall = t > 18.9 ? ballistic([0, 0, 0], [0.4, 0.5, -0.8], t - 18.9, 7) : [0, 0, 0];
  const sp = [xm + fall[0], yt + 0.42 + fall[1], z - 0.05 + fall[2]];
  const flick = t > 18.9 ? (Math.sin(t * 70) > 0 ? 1 : 0.2) : 1;
  BB(sp[0], sp[1], sp[2], t > 18.9 ? (t - 18.9) * 120 : 0, () => {
    rr(-0.72, -0.2, 1.44, 0.4, 0.06); ctx.fillStyle = '#0c1410'; ctx.fill(); ctx.lineWidth = 0.03; ctx.strokeStyle = `rgba(61,220,151,${flick})`; ctx.stroke();
    ctx.save(); ctx.shadowColor = '#3ddc97'; ctx.shadowBlur = 20 * flick; txt('EASY WAY ↓', 0, 0.01, 0.24, flick > 0.5 ? '#bfffe2' : '#2a5a44'); ctx.restore();
  }, a);
  if (t > 18.86) drawFlash([xm, yb + 1.2, z - 0.1], 18.88, t, 1.3, GLOW_GREEN);
  drawShards(91, 14, [xm, yt + 0.4, z - 0.1], 18.9, t, { cols: ['#3ddc97', '#bfffe2', '#ffffff'], speed: 2.2, size: 0.04 });
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------- labels, eyes, aura
function figExtras(F) {
  const a = F.a, S = F.SJ, sc = F.scale;
  if (a.eyes) {
    const hx = S[6], hy = S[7], hr = SK.hr * sc;
    const sx = (F.fx * C.r0 + F.fz * C.r2), ff = -(F.fx * C.f0 + F.fz * C.f2);
    ctx.globalCompositeOperation = 'lighter';
    for (const e of [-1, 1]) {
      const ex = hx + sx * hr * 0.45 + e * hr * 0.3 * Math.max(0.3, ff + 0.4), ey = hy - hr * 0.12;
      glow(GLOW_RED, ex, ey, hr * 0.9, 0.9);
      ctx.fillStyle = '#ffd0d6'; ctx.beginPath(); ctx.arc(ex, ey, Math.max(1, hr * 0.12), 0, 7); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
}
function drawLabel(F) {
  const a = F.a; if (!a.label) return;
  const S = F.SJ, sc = F.scale, hr = SK.hr * sc;
  let x = S[6], y = S[7] - hr - (a.small ? 8 : 14);
  if (a.pose.rot && Math.abs(a.pose.rot) > 60) { x = S[0]; y = Math.min(S[1], S[7]) - hr * 2 - 10; }
  const fs = a.small ? 15 : 19;
  x += a.ldx || 0; y += a.ldy || 0;
  ctx.save(); ctx.globalAlpha = a.alpha === undefined ? 1 : a.alpha;
  ctx.font = `600 ${fs}px Oswald`; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.strokeText(a.label, x, y);
  ctx.fillStyle = a.lcol; ctx.fillText(a.label, x, y);
  ctx.restore();
}

// ---------------------------------------------------------------- camera
const HITS = [1.1, 4.29, T_DROP, 10.69, 12.82, 16.38, 18.88, 21.35, 24.2, 27.04, 28.82, 30.24];
function zoomK(t) { let z = 0; for (const h of HITS) z = Math.max(z, Math.min(ease(seg(t, h - 0.25, h - 0.02)), 1 - ease(seg(t, h + 0.25, h + 0.75)))); return z; }
function camAt(t) {
  const xh = xHero(t), yh = surf(xh);
  let tx = xh + 0.85, ty = yh + 1.3, dist = 1;
  dist *= 1 - 0.2 * zoomK(t);
  dist *= lerp(0.82, 1, ease(seg(t, 1.4, 2.4)));
  if (t > 28.4 && t < 30.3) dist *= 1 - 0.1 * Math.sin(Math.PI * seg(t, 28.4, 30.3));
  if (t > 30.2 && t < 31.9) {
    const w = Math.min(ease(seg(t, 30.25, 30.65)), 1 - ease(seg(t, 31.25, 31.85)));
    const tp = tempAt(Math.min(t, 31.5));
    tx = lerp(tx, (xh + tp.x) / 2 + 0.2, w); ty = lerp(ty, (yh + tp.y) / 2 + 1.0, w); dist *= 1 + 0.32 * w;
  }
  // ending: wider, look at the door
  if (t > 25.7 && t < 27.9) tx -= 0.7 * Math.min(ease(seg(t, 25.7, 26.1)), 1 - ease(seg(t, 27.3, 27.9)));
  const e = ease(seg(t, 31.2, 34.0));
  tx = lerp(tx, XDOOR - 0.3, e); ty = lerp(ty, YTOP + 1.4, e); dist *= lerp(1, 1.25, e);
  const off = [-2.4 * dist, 1.7 * dist, -9.6 * dist];
  return look(tx + off[0], ty + off[1], tz0(t) + off[2], tx, ty, tz0(t), 44);
}
const tz0 = t => 0;
function shake(t) {
  let s = 0;
  for (const h of HITS) { const k = t - h; if (k > 0 && k < 0.4) s = Math.max(s, Math.pow(1 - k / 0.4, 2) * (h === T_DROP || h === 28.82 ? 0.16 : 0.08)); }
  return [noise1(t * 41) * s, noise1(t * 37 + 5) * s];
}

// ---------------------------------------------------------------- frame
function renderFrame(t) {
  ctx.setTransform(1.5, 0, 0, 1.5, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  FOG.dens = 0.004; FOG.col = [16, 17, 22];
  const cam = camAt(t), sh = shake(t);
  cam.x += sh[0]; cam.y += sh[1]; cam.roll = sh[0] * 0.15;
  setCam(cam);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-(cam.roll || 0)); ctx.translate(-W / 2, -H / 2);
  drawCurtain(t);
  const hero = heroAt(t), temp = tempAt(t);
  drawStairs(t, hero.x + 0.6);
  drawLightDoor(t);
  drawElevator(t);
  // temptation aura
  const tp = proj(temp.x, temp.y + 1.0, temp.z);
  if (tp && t < THROW_T + 1.2) { ctx.globalCompositeOperation = 'lighter'; glow(GLOW_RED, tp[0], tp[1], C.f / tp[2] * 1.5, 0.22 + 0.06 * Math.sin(t * 6)); ctx.globalCompositeOperation = 'source-over'; }
  drawEvents(t, hero, temp, null, null, 'back');
  const list = [temp, ...impsAt(t)];
  const built = drawFigures(list, null);
  ctx.save(); ctx.globalAlpha = hero.alpha;
  const hb = drawFigures([hero], null);
  ctx.restore();
  const HF = hb.find(F => F.a.id === 1), TF = built.find(F => F.a.id === 2);
  drawEvents(t, hero, temp, HF, TF);
  for (const F of [...built, ...hb]) drawLabel(F);
  ctx.restore();
  // stage vignette around the hero
  const hp = proj(hero.x + 0.6, surf(hero.x) + 1.3, ZH);
  if (hp) {
    const g = ctx.createRadialGradient(hp[0], hp[1], 140, hp[0], hp[1], 760);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.72)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  endText(t);
  post(t);
}
function endText(t) {
  if (t < 34.1) return;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const L = [['EVERY STEP', Bt(96), 300, 92], ['IS A CHOICE.', Bt(98), 400, 92]];
  for (const [s, t0, y, sz] of L) {
    if (t < t0) continue;
    const q = t - t0, k = 1 + 0.25 * Math.exp(-q * 14);
    ctx.save(); ctx.translate(W / 2, y); ctx.scale(k, k); ctx.globalAlpha = clamp(q / 0.08) * (1 - seg(t, 36.4, 36.9));
    ctx.font = `${sz}px Anton`; ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = '#050506'; ctx.strokeText(s, 0, 0);
    ctx.shadowColor = 'rgba(255,230,180,0.8)'; ctx.shadowBlur = 24; ctx.fillStyle = '#ffffff'; ctx.fillText(s, 0, 0);
    ctx.restore();
  }
  ctx.restore();
}
function post(t) {
  ctx.globalAlpha = 0.05; ctx.globalCompositeOperation = 'overlay';
  const ox = (hash(Math.floor(t * 30)) * 256) | 0, oy = (hash(Math.floor(t * 30) + 7) * 256) | 0;
  for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) ctx.drawImage(GRAIN, x, y);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const f = seg(t, 36.3, 36.96); if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
}
function initScene() {
  GLOW_RED = makeGlow([255, 40, 70], 128, 0.05); GLOW_GOLD = makeGlow([255, 200, 90], 128, 0.05); GLOW_PINK = makeGlow([255, 90, 190], 128, 0.05);
  GLOW_BLUE = makeGlow([120, 150, 255], 128, 0); GLOW_WARM = makeGlow([255, 220, 160], 128, 0); GLOW_GREEN = makeGlow([61, 220, 151], 128, 0.05);
}
