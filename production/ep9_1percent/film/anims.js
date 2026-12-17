// Библиотека движений: (tl — секунды от начала кадра, o — опции актёра) → поза для Toon.draw.
// Спец-поля: _dx/_dy — сдвиг таза в единицах рига; _rot — наклон всего тела.
(function () {
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, { clamp, hash, ease, lerp } = U;
  const br = (tl, k = 1) => sin(tl * 2.3) * 0.025 * k;
  const shake = (tl, a) => (hash(Math.floor(tl * 30), 7) - 0.5) * a;
  const M = (a, b, u) => Toon.mix(a, b, clamp(u));
  const POSE = {
    stand: { armL: [-0.12, -0.05, 'fist'], armR: [0.12, 0.05, 'fist'], legL: [-0.12, -0.03, 0], legR: [0.12, 0.03, 0] },
    squat: { torsoSq: 0.62, headScale: 1, legL: [-0.85, -0.06, 0], legR: [0.85, 0.06, 0], armL: [-0.03, -0.01, 'fist'], armR: [0.03, 0.01, 'fist'] },
    holdBar: { legL: [-0.2, -0.05, 0], legR: [0.2, 0.05, 0], armL: [-0.05, -0.02, 'fist'], armR: [0.05, 0.02, 'fist'] },
    overhead: { legL: [-0.42, -0.08, 0], legR: [0.42, 0.08, 0], armL: [PI + 0.5, PI + 0.14, 'open'], armR: [PI - 0.5, PI - 0.14, 'open'] },
    overheadLow: { torsoSq: 0.92, legL: [-0.6, -0.1, 0], legR: [0.6, 0.1, 0], armL: [PI + 0.62, PI + 0.3, 'open'], armR: [PI - 0.62, PI - 0.3, 'open'] },
    hands: { armL: [-0.45, 1.75, 'open'], armR: [0.45, -1.75, 'open'], legL: [-0.12, -0.03, 0], legR: [0.12, 0.03, 0] },
    flex: { armL: [-1.5, 2.9, 'fist'], armR: [1.5, -2.9, 'fist'], legL: [-0.3, -0.06, 0], legR: [0.3, 0.06, 0] },
    guard: { view: 'three', armL: [0.5, 2.5, 'fist'], armR: [0.3, 2.7, 'fist'], legL: [-0.4, -0.15, 0], legR: [0.38, 0.12, 0] },
  };
  function walk(tl, o = {}, run = false) {
    const f = run ? 1.45 : 0.95, ph = tl * PI * 2 * f + (o.ph || 0);
    const A = run ? 0.75 : 0.42, B = run ? 1.25 : 0.65;
    const leg = (p) => { const th = A * sin(p); return [th, th - B * Math.max(0, cos(p)) - 0.08, 0]; };
    const arm = (p) => { const u = -(run ? 0.75 : 0.35) * sin(p); return [u, u + (run ? 1.7 : 0.35), 'fist']; };
    return { view: 'three', legL: leg(ph + PI), legR: leg(ph), armL: arm(ph), armR: arm(ph + PI), lean: run ? 0.2 : 0.04, _dy: -Math.abs(cos(ph)) * (run ? 14 : 6) };
  }
  const ANIM = {
    stand: (tl, o) => ({ ...POSE.stand, armL: [-0.12 - br(tl), -0.05 - br(tl)], armR: [0.12 + br(tl), 0.05 + br(tl)], _dy: sin(tl * 2.3) * 1.5 }),
    stand3: (tl, o) => ({ ...ANIM.stand(tl, o), view: 'three' }),
    walk: (tl, o) => walk(tl, o),
    run: (tl, o) => walk(tl, o, true),
    // попытка поднять гриф: присед, тряска, ничего не двигается
    liftFail: (tl, o) => ({ ...POSE.squat, expr: 'strain', sweat: tl, _dx: shake(tl, 6), _dy: shake(tl + 3, 3) }),
    // становая: u 0→1 за o.dur секунд (o.from — задержка)
    deadlift: (tl, o) => { const u = ease.inOutCubic(clamp((tl - (o.from || 0)) / (o.dur || 1.2))); return { ...M(POSE.squat, POSE.holdBar, u), expr: u > 0.95 ? (o.endExpr || 'determined') : 'strain', _dx: shake(tl, 3 * (1 - u)) }; },
    holdBar: (tl, o) => ({ ...POSE.holdBar, expr: o.expr || 'determined', _dy: sin(tl * 2.3) * 1.5 }),
    overhead: (tl, o) => ({ ...POSE.overhead, expr: o.expr || 'determined', _dy: sin(tl * 1.8) * 2, _dx: shake(tl, o.shake || 0) }),
    overheadLow: (tl, o) => ({ ...POSE.overheadLow, expr: o.expr || 'strain', _dx: shake(tl, o.shake || 4) }),
    hands: (tl, o) => ({ ...POSE.hands, expr: o.expr || 'sad', look: [0, 0.9], tilt: 0.05, _dy: sin(tl * 2) * 1.5 }),
    blush: (tl, o) => ({ ...POSE.stand, armR: [PI - 0.35, -2.4, 'open'], expr: 'sad', blush: 1, look: [-0.3, 0.6], tilt: -0.1, wet: 0.3 }),
    laugh: (tl, o) => ({ ...POSE.stand, view: 'three', armL: [0.5, 1.9, 'fist'], armR: [1.45, 1.55, 'open'], expr: 'grin', tilt: -0.1 + sin(tl * 14) * 0.04, _dy: Math.abs(sin(tl * 14)) * -5 }),
    talk: (tl, o) => ({ ...POSE.stand, view: o.view || 'three', armR: [0.5 + sin(tl * 2) * 0.15, 1.6, 'open'], expr: 'talk', _dy: sin(tl * 2.3) * 1.5 }),
    flex: (tl, o) => ({ ...POSE.flex, expr: 'grin', _dy: sin(tl * 6) * 2, armL: [-1.5, 2.9 + sin(tl * 6) * 0.08, 'fist'], armR: [1.5, -2.9 - sin(tl * 6) * 0.08, 'fist'] }),
    shove: (tl, o) => { const u = ease.outCubic(clamp(tl / 0.25)); return { view: 'three', lean: 0.25 * u, armL: [lerp(0.4, 1.45, u), lerp(1.2, 1.5, u), 'open'], armR: [lerp(0.3, 1.35, u), lerp(1.0, 1.45, u), 'open'], legL: [-0.3, -0.4, 0], legR: [0.4, 0.1, 0], expr: 'grin' }; },
    fallBack: (tl, o) => { const u = ease.outQuad(clamp(tl / 0.5)); return { view: 'three', armL: [PI - 0.8, PI - 0.4, 'open'], armR: [PI - 0.3, PI + 0.2, 'open'], legL: [0.6, 0.3, 0], legR: [0.2, 0.0, 0], expr: 'scared', _rot: -1.1 * u, _dy: 60 * u }; },
    sitFloor: (tl, o) => ({ view: 'three', legL: [1.42, 1.62, -0.2], legR: [1.32, 1.75, -0.3], armL: [-0.45, -0.25, 'open'], armR: [-0.35, -0.15, 'open'], lean: -0.12, expr: o.expr || 'sad', footFront: false }),
    write: (tl, o) => ({ view: 'three', legL: [1.42, 1.62, -0.2], legR: [1.32, 1.75, -0.3], armL: [0.9, 1.9, 'fist'], armR: [0.75 + Math.sin(tl * 7) * 0.06, 1.75 + Math.sin(tl * 11) * 0.1, 'fist'], lean: 0.32, expr: o.expr || 'determined', look: [0.5, 0.9], footFront: false }),
    sitEdge: (tl, o) => ({ view: 'three', legL: [1.45, 0.05, 0], legR: [1.55, 0.1, 0], armL: [0.6, 1.4, 'fist'], armR: [0.7 + sin(tl * 7) * 0.08, 1.5 + sin(tl * 9) * 0.12, 'fist'], lean: 0.12, expr: o.expr || 'determined', look: [0.4, 0.7], footFront: false }),
    sitChair: (tl, o) => ({ view: 'three', legL: [1.45, 0.05, 0], legR: [1.55, 0.1, 0], armL: [0.3, 1.4, 'fist'], armR: [0.5, 2.0 + sin(tl * 0.8) * 0.1, 'fist'], lean: -0.05, expr: o.expr || 'calm', footFront: false, _dy: 0 }),
    reach: (tl, o) => { const u = ease.inOutQuad(clamp((tl - (o.from || 0)) / (o.dur || 0.8))); return { view: 'three', armR: [lerp(0.2, 1.25, u), lerp(0.4, 1.45, u), 'open'], armL: [0.2, 0.6, 'fist'], expr: o.expr || 'smile' }; },
    pullAway: (tl, o) => { const u = ease.outCubic(clamp((tl - (o.from || 0)) / 0.35)); return { view: 'three', armR: [lerp(1.2, -0.5, u), lerp(1.4, 1.6, u), 'open'], armL: [0.2, 0.6, 'fist'], lean: -0.08 * u, expr: u > 0.3 ? 'sad' : 'calm', look: [0.6, 0.4] }; },
    push: (tl, o) => ({ view: 'three', lean: 0.55, legL: [-0.75, -0.95, -0.4], legR: [0.45, -0.2, 0], armL: [1.35, 1.45, 'open'], armR: [1.25, 1.4, 'open'], expr: 'strain', _dx: shake(tl, 4), _dy: 20 }),
    guard: (tl, o) => ({ ...POSE.guard, expr: o.expr || 'determined', _dy: sin(tl * 5) * 3 }),
    block: (tl, o) => ({ view: 'three', armL: [0.5, 2.5, 'fist'], armR: [PI - 0.9, PI - 0.3, 'fist'], legL: [-0.35, -0.12, 0], legR: [0.35, 0.12, 0], expr: o.expr || 'determined' }),
    punch: (tl, o) => { const u = ease.outCubic(clamp((tl - (o.from || 0)) / 0.12)); return { view: 'three', lean: 0.18 * u, armL: [0.5, 2.5, 'fist'], armR: [lerp(0.3, PI / 2 - 0.05, u), lerp(2.7, PI / 2, u), 'fist'], legL: [-0.45, -0.2, 0], legR: [0.45, 0.15, 0], expr: 'shout' }; },
    lie: (tl, o) => ({ view: 'front', armL: [-0.25, -0.15, 'open'], armR: [0.25, 0.15, 'open'], expr: o.expr || 'awake', look: [0, -0.6], _rot: -PI / 2, shadow: false }),
    cry: (tl, o) => ({ ...POSE.hands, armL: [-0.2, 2.5, 'open'], armR: [0.2, -2.5, 'open'], expr: 'cry', tilt: 0.1, tear: (tl * 0.6) % 1 }),
    carry: (tl, o) => { const p = walk(tl, o); return { ...p, armL: [PI + 0.3, PI + 0.05, 'open'], armR: [PI - 0.1, PI - 0.05, 'open'], expr: o.expr || 'sad' }; },
    catchUp: (tl, o) => ({ legL: [-0.7, -0.1, 0], legR: [0.7, 0.1, 0], torsoSq: 0.9, armL: [PI + 0.75, PI + 0.35, 'open'], armR: [PI - 0.75, PI - 0.35, 'open'], expr: o.expr || 'strain', _dx: shake(tl, o.shake || 5), _dy: 30 }),
    kneel: (tl, o) => ({ view: 'three', legL: [1.4, 0.05, 0], legR: [0.15, -1.45, -1.2], armL: [0.3, 0.9, 'open'], armR: [0.6, 1.3, 'open'], lean: 0.1, expr: o.expr || 'sad', _dy: 92 }),
    point: (tl, o) => ({ view: 'three', armR: [PI / 2 - 0.15, PI / 2 - 0.1, 'open'], armL: [-0.1, 0.1, 'fist'], expr: o.expr || 'talk' }),
    phone: (tl, o) => ({ view: 'front', armL: [-0.1, 2.6, 'fist'], armR: [0.1, -2.6, 'fist'], expr: o.expr || 'calm', look: [0, 0.8], tilt: 0.06 }),
    film: (tl, o) => ({ view: 'three', armL: [1.0, 2.3, 'fist'], armR: [1.15, 2.2, 'fist'], expr: o.expr || 'smile', look: [0.8, -0.1], _dy: Math.sin(tl * 2.3) * 1.5 }),
    pullBack: (tl, o) => ({ view: 'three', lean: -0.22, legL: [0.55, 0.25, 0], legR: [-0.35, -0.1, 0], armL: [1.45, 1.55, 'fist'], armR: [1.35, 1.5, 'fist'], expr: o.expr || 'determined', _dx: shake(tl, 2) }),
    swing: (tl, o) => { const u = ease.inCubic(clamp((tl - (o.from || 0.3)) / 0.22)); const ua = lerp(PI - 0.2, PI / 2 - 0.5, u), fa = lerp(PI + 0.4, PI / 2 - 0.9, u); return { view: 'three', lean: 0.12 * u, armL: [0.4, 1.2, 'fist'], armR: [ua, fa, 'fist'], legL: [-0.35, -0.15, 0], legR: [0.35, 0.1, 0], expr: 'shout', _fa: fa }; },
    hideHands: (tl, o) => ({ ...POSE.stand, armL: [0.35, 0.55, 'fist'], armR: [-0.35, -0.55, 'fist'], armLBehind: true, armRBehind: true, expr: o.expr || 'sad', look: [0.5, -0.2], blush: 0.6 }),
    leanTable: (tl, o) => ({ view: 'three', lean: 0.38, armL: [1.0, 1.75, 'fist'], armR: [0.9, 1.65, 'fist'], expr: o.expr || 'calm', look: [0.6, 0.6] }),
    eat: (tl, o) => { const k = (Math.sin(tl * 3) + 1) / 2; return { view: 'three', armL: [0.5, 1.6, 'fist'], armR: [lerp(0.6, 0.2, k), lerp(1.6, 2.9, k), 'fist'], expr: 'calm', look: [0.4, 0.5] }; },
    nod: (tl, o) => ({ ...POSE.stand, tilt: Math.sin(clamp(tl / 0.9) * PI * 2) * 0.12, expr: o.expr || 'determined' }),
  };
  globalThis.Anim = { ANIM, POSE, walk };
})();
