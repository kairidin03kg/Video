'use strict';
// stick poses: a = action, lt = local time in action, k = 0..1 progress, t = global time, o = options
// legs stride while the digger advances (o.wph = phase from distance, o.wamt = 0..1)
function strideLegs(P, o) {
  const w = o.wamt || 0; if (!w) return P;
  const TAU = Math.PI * 2, ph = TAU * (o.wph || 0), s = Math.sin(ph);
  P.lu = lerp(P.lu, 12 + 30 * s, w); P.lk = lerp(P.lk, -36 * (.5 + .5 * Math.sin(ph - 1.4)), w);
  P.ru = lerp(P.ru, 12 - 30 * s, w); P.rk = lerp(P.rk, -36 * (.5 + .5 * Math.sin(ph + Math.PI - 1.4)), w);
  P.yOff = (P.yOff || 0) - 2.5 * Math.abs(Math.cos(ph)) * w;
  return P;
}
function stickPose(a, lt, k, t, o = {}) {
  const TAU = Math.PI * 2;
  const breathe = Math.sin(t * 3) * 1.5;
  switch (a) {
    case 'dig': case 'chip': case 'shovel': {
      const r = o.rate || (a === 'chip' ? 2.7 : 3.4);
      const ph = lt * r;
      const s = Math.sin(TAU * ph);
      const sw = .5 + .5 * Math.sin(TAU * ph - Math.PI / 2); // 0 = overhead, 1 = strike
      const strike = Math.pow(sw, 2.2);
      const P = SP({ lean: lerp(-8, 22, strike), lu: 34 + 3 * s, lk: -34 - 4 * s, ru: -30, rk: 12, aru: lerp(170, 62, strike), are: lerp(-40, -4, strike), alu: lerp(158, 56, strike), ale: lerp(-30, 6, strike), ht: lerp(-6, 10, strike), yOff: strike * 2 });
      return strideLegs(P, o);
    }
    case 'punch': {
      const r = o.rate || 6.5; const ph = lt * r;
      const a1 = Math.max(0, Math.sin(TAU * ph)), a2 = Math.max(0, Math.sin(TAU * ph + Math.PI));
      return strideLegs(SP({ lean: 16 + 4 * Math.sin(TAU * ph * 2), lu: 34, lk: -36, ru: -32, rk: 14, aru: lerp(40, 92, a1), are: lerp(110, -4, a1), alu: lerp(40, 92, a2), ale: lerp(110, -4, a2), ht: 6 }), o);
    }
    case 'headbutt': { const p = Math.max(0, Math.sin(TAU * lt * 3.4)); return SP({ lean: lerp(-12, 40, p), lu: 34, lk: -36, ru: -32, rk: 14, aru: -30, are: 20, alu: -20, ale: 20, ht: lerp(-10, 20, p) }); }
    case 'spoon': { const s = Math.sin(TAU * lt * 10); return SP({ lean: 34, lu: 74, lk: -118, ru: 20, rk: -80, aru: 78 + 16 * s, are: 14 - 10 * s, alu: 60, ale: 40, ht: 14, yOff: 0 }); }
    case 'chug': { const j = Math.sin(t * 30) * 1.5; return SP({ lean: -14, lu: 8, ru: -10, aru: 104, are: 84, alu: -30 + j, ale: 20, ht: -40, yOff: -Math.abs(Math.sin(t * 9)) * 3 }); }
    case 'selfie': { const q = Math.floor(lt / .32) % 3, b = Math.abs(Math.sin(lt * 10));
      const P = [{ lean: -8, alu: 150, ale: 16, ht: -14 }, { lean: 10, alu: -150, ale: -40, ht: 12 }, { lean: -2, alu: 100, ale: -90, ht: -4 }][q];
      return SP(Object.assign({ lu: 10 + b * 6, ru: -12 - b * 6, aru: 140, are: 6, yOff: -b * 4 }, P)); }
    case 'sitPhone': return SP({ lean: -6, lu: 86, lk: -86, ru: 80, rk: -80, alu: 38, ale: 95, aru: 32, are: 105 + Math.sin(t * 3) * 2, ht: 22 });
    case 'tug': { const j = Math.sin(t * 26) * 4; return SP({ lean: -26 + j * .5, lu: 36, lk: -4, ru: -6, rk: 24, aru: 78 + j, are: 4, alu: 74 - j, ale: 6, ht: -6 }); }
    case 'hug': return SP({ lean: -6, lu: 6, ru: -6, aru: 60, are: 80, alu: 54, ale: 84, ht: 14 + Math.sin(t * 4) * 4, yOff: -Math.abs(Math.sin(t * 5)) * 2 });
    case 'shh': { const ph = lt * 1.2, s = Math.sin(TAU * ph); return SP({ lean: 6, lu: 16 * s, lk: -20 - 10 * Math.abs(s), ru: -16 * s, rk: -20, aru: 104, are: 84, alu: -24 * s, ale: 30, ht: 0, yOff: -3 }); }
    case 'walk': case 'tiptoe': { const ph = (o.ph !== undefined ? o.ph : lt * 1.6); const s = Math.sin(TAU * ph); const k1 = -30 * (.5 + .5 * Math.sin(TAU * ph - 1.4)), k2 = -30 * (.5 + .5 * Math.sin(TAU * ph + Math.PI - 1.4)); return SP({ lean: 7, lu: 26 * s, lk: k1, ru: -26 * s, rk: k2, alu: -26 * s, ale: 25, aru: 26 * s, are: 25, yOff: -1.5 * Math.abs(Math.cos(TAU * ph)) }); }
    case 'run': { const ph = lt * 2.8, s = Math.sin(TAU * ph); return SP({ lean: 24, lu: 50 * s, lk: -72 * (.5 + .5 * Math.sin(TAU * ph - 1.5)), ru: -50 * s, rk: -72 * (.5 + .5 * Math.sin(TAU * ph + Math.PI - 1.5)), alu: -60 * s, ale: 80, aru: 60 * s, are: 80, yOff: -4 * Math.abs(Math.cos(TAU * ph)) }); }
    case 'scared': { const j = Math.sin(t * 60) * 1.5; return SP({ lean: -14 + j, lu: 12, lk: -10, ru: -12, rk: 8, alu: 160 + j * 3, ale: 20, aru: -160 + j * 3, are: -20, ht: -8 }); }
    case 'duck': { const d = Math.sin(clamp(k) * Math.PI); return SP({ lean: 20 + d * 30, lu: 34 + d * 40, lk: -34 - d * 70, ru: -30 + d * 30, rk: 12 - d * 60, aru: 120, are: 60, alu: 130, ale: 50, ht: 20 }); }
    case 'celebrate': { const b = Math.abs(Math.sin(lt * 7)); return SP({ lu: 10 + b * 20, lk: -b * 40, ru: -10 - b * 10, rk: -b * 30, alu: 165 - b * 20, ale: 10, aru: -165 + b * 20, are: -10, yOff: -b * 10 }); }
    case 'proud': return SP({ lean: -4 + breathe * .2, lu: 10, ru: -12, alu: 30, ale: -100, aru: -30, are: 100, ht: -8 });
    case 'lie': { const br = Math.sin(t * 2) * 2; return SP({ lying: 1, rot: -90, lu: 8, lk: -6, ru: -6, rk: 4, alu: 60 + br, ale: 20, aru: 150, are: 10 }); }
    case 'lieSad': return SP({ lying: 1, rot: -88, lu: 30, lk: -40, ru: 10, rk: -30, alu: 20, ale: 10, aru: 160, are: 0, ht: 20 });
    case 'dragged': { const j = Math.sin(t * 40) * 8; return SP({ lying: 1, rot: 90, lu: 4, ru: -8, alu: 170 + j, ale: 10, aru: 160 - j, are: -10 }); }
    case 'getup': { const e = easeOut(clamp(k)); return SP({ lying: e < .5 ? 1 : 0, rot: lerp(-88, 0, e), lean: lerp(0, 4, e), lu: lerp(30, 10, e), lk: lerp(-40, -10, e), ru: -8, rk: 6, alu: lerp(20, -30, e), ale: 20, aru: lerp(160, -30, e), are: 30, ht: lerp(20, 12, e) }); }
    case 'howl': { const j = Math.sin(t * 40) * 1.2; return SP({ lean: -18 + j, lu: 22, lk: -10, ru: -22, rk: 6, alu: -40, ale: -20, aru: -50, are: -20, ht: -55, yOff: -2 }); }
    case 'power': { const k2 = clamp(k); return SP({ lean: lerp(30, 0, easeOut(k2)), lu: 26, lk: -24, ru: -26, rk: 10, alu: lerp(40, 36, k2), ale: lerp(30, -70, k2), aru: lerp(-40, -36, k2), are: lerp(-30, 70, k2), ht: lerp(25, -10, k2) }); }
    case 'ride': { const b = Math.abs(Math.sin(lt * 9)); return SP({ lu: 64, lk: -52, ru: 40, rk: -38, alu: 60, ale: 40, aru: 150 + 18 * Math.sin(lt * 10), are: 20, lean: 14, yOff: -b * 3, seat: 1 }); }
    case 'rideHold': { const b = Math.abs(Math.sin(lt * 9)); return SP({ lu: 64, lk: -52, ru: 40, rk: -38, alu: 70, ale: 30, aru: 80, are: 30, lean: 30, yOff: -b * 3, ht: 10, seat: 1 }); }
    case 'frozen': return SP({ lean: 16, lu: 34, lk: -36, ru: -32, rk: 14, aru: 92, are: -4, alu: 50, ale: 90, ht: 6 });
    case 'trip': { const e = easeOut(clamp(k)); return SP({ rot: e * 80, lu: 30, lk: -40, ru: -30, alu: 120, aru: 150, lying: e > .6 ? 1 : 0 }); }
    case 'nap': return SP({ lying: 1, rot: -90, lu: 40 + Math.sin(t * 2.6) * 8, lk: -60 + Math.sin(t * 2.6) * 14, ru: -6, rk: 4, alu: 170, ale: 140, aru: 170 + Math.sin(t * 1.3) * 10, are: 140, ht: -10 + Math.sin(t * 2.6) * 6, yOff: Math.sin(t * 2.6) * 2 });
    case 'fly': return SP({ rot: lt * 720, lu: 30, lk: -20, ru: -30, alu: 150, aru: -150 });
    case 'throw': { const e = clamp(k * 1.6); return SP({ lean: lerp(-14, 16, e), lu: 24, lk: -20, ru: -24, rk: 8, aru: lerp(-160, -60, e), are: 0, alu: 40, ale: 20, ht: -6 }); }
    case 'pet': { const s = Math.sin(lt * 7); return SP({ lu: 55, lk: -95, ru: 20, rk: -50, lean: 22, aru: 75 + 12 * s, are: 10, alu: 20, ale: 30, ht: 10 }); }
    case 'rideCheer': { const b = Math.abs(Math.sin(lt * 8)); return SP({ lu: 64, lk: -52, ru: 40, rk: -38, alu: 160 - b * 25, ale: 10, aru: -160 + b * 25, are: -10, lean: 4, yOff: -b * 4, seat: 1 }); }
    case 'sitChill': return SP({ seat: 1, lean: -8 + Math.sin(t * 3) * 5, lu: 86, lk: -60 + Math.sin(t * 6) * 28, ru: 80, rk: -60 + Math.sin(t * 6 + 1.8) * 28, alu: 150, ale: 140, aru: 150 + Math.sin(t * 5) * 22, are: 60, ht: -6 + Math.sin(t * 2) * 3 });
    case 'eat': { const s = Math.abs(Math.sin(t * 12)); return SP({ lean: -6, lu: 10, ru: -8, aru: 110, are: 70 + s * 14, alu: 100, ale: 76, ht: 6 + s * 4, yOff: -Math.abs(Math.sin(t * 6)) * 2 }); }
    case 'hugged': { const cm = o.calm ? .12 : 1, j = Math.sin(t * (o.calm ? 6 : 34)) * cm, j2 = Math.sin(t * (o.calm ? 5 : 29) + 1) * cm; if (o.calm) return SP({ lean: -8, lu: 8 + j * 20, lk: -10, ru: -6, rk: -8, alu: 30, ale: 20, aru: 150, are: 30, ht: 18 + j * 10 }); return SP({ lean: -4, lu: 18 + j * 22, lk: -20 - Math.abs(j) * 30, ru: -14 - j * 22, rk: -16 - Math.abs(j2) * 30, alu: 120 + j2 * 30, ale: 30 + j * 20, aru: -120 - j * 30, are: -30 - j2 * 20, ht: -10 + j * 4, yOff: Math.sin(t * 17) * 1.5 }); }
    case 'stand': default: return SP({ lean: breathe * .3, alu: 14 + breathe, aru: -12 - breathe });
  }
}
// wolf pose from action
function bearPose(a, lt, k, t, base) {
  const p = Object.assign({ t, eyes: 'angry', jaw: .25 }, base || {});
  switch (a) {
    case 'sleep': p.lie = 1; p.eyes = 'closed'; p.jaw = 0; break;
    case 'wake': { const e = clamp(lt / .5); p.lie = 1 - easeOut(e); p.eyes = lt < .15 ? 'shock' : 'angry'; p.jaw = lt > .3 ? .5 + .4 * Math.abs(Math.sin(lt * 18)) : 0; p.pitch = -10 * e; break; }
    case 'chase': { const f = (lt * 2.3 + .17) % 1; const open = f < .62 ? easeOut(f / .62) : Math.max(0, 1 - (f - .62) / .07); p.jaw = .12 + 1.2 * open; p.lunge = f > .6 && f < .8 ? .5 * Math.sin((f - .6) / .2 * Math.PI) : 0; p.pitch = -7 * open + 3 * Math.sin(t * 9); p.drool = 1; break; }
    case 'bite': { const e = clamp(lt / .25); p.lunge = Math.sin(e * Math.PI); p.jaw = e < .5 ? 1 : lerp(1, 0, (e - .5) * 2); p.pitch = 6 * Math.sin(e * Math.PI); break; }
    case 'snap': { const s = Math.abs(Math.sin(lt * 9)); p.jaw = s; p.lunge = .4 * s; break; }
    case 'swipe': { const e = clamp(lt / .35); p.swipe = Math.sin(e * Math.PI); p.jaw = .7; p.pitch = -6; break; }
    case 'hold': p.jaw = .05; p.pitch = Math.sin(t * 22) * 8; p.lunge = .3; break; // holding something in jaws, shaking
    case 'tug': p.jaw = .05; p.pitch = -8 + Math.sin(t * 26) * 4; p.lunge = .2; p.tilt = -4; break;
    case 'drag': p.jaw = .05; p.pitch = 4 + Math.sin(t * 10) * 3; p.tilt = -3; break;
    case 'eat': { const s = Math.abs(Math.sin(t * 10)); p.pitch = 38 + s * 6; p.jaw = s * .5; p.eyes = 'happy'; break; }
    case 'confused': p.pitch = -16 + Math.sin(t * 2) * 3; p.jaw = 0; p.eyes = 'confused'; break;
    case 'happy': p.wag = 1; p.tongue = 1; p.jaw = .55; p.eyes = 'happy'; p.pitch = -6; break;
    case 'sniff': p.pitch = 26 + Math.sin(t * 16) * 3; p.jaw = 0; p.eyes = 'angry'; break;
    case 'yawn': { const e = Math.sin(clamp(lt / 1.2) * Math.PI); p.jaw = e; p.eyes = e > .4 ? 'closed' : 'angry'; p.pitch = -20 * e; break; }
    case 'howl': case 'roar': { const e = easeOut(clamp(lt / .25)); p.rear = .6 * e; p.pitch = -34 * e + Math.sin(t * 40) * 2; p.jaw = 1.7 * e; p.eyes = 'angry'; p.drool = 1; break; }
    case 'hug': { const e = easeOut(clamp(lt / .3)); p.sit = e; p.rear = .6 * e; p.hug = e; p.jaw = .04; p.pitch = 4 + 22 * e; p.eyes = lt > 1.6 ? 'closed' : 'happy'; break; }
    case 'standSleep': p.sit = 1; p.rear = .6; p.hug = 1; p.jaw = .04; p.pitch = 30 + Math.sin(t * 2.6) * 3; p.eyes = 'closed'; break;
    case 'lick': p.tongue = .6 + .4 * Math.sin(t * 14); p.jaw = .5; p.eyes = 'happy'; p.pitch = 6 + Math.sin(t * 7) * 10; p.lunge = .3 * Math.abs(Math.sin(t * 5)); p.wag = 1; break;
    case 'shock': p.eyes = 'shock'; p.jaw = .6; p.earsBack = 1; p.pitch = -8; break;
    case 'carry': p.jaw = .55; p.tongue = .5; p.eyes = base && base.eyes || 'happy'; break;
    case 'dig': p.jaw = .3; p.pitch = 18; break;
    case 'sit': p.jaw = .45 + .15 * Math.sin(t * 9); p.tongue = .7 + .3 * Math.sin(t * 9); p.wag = 1; p.eyes = 'happy'; p.pitch = Math.sin(t * 2.6) * 7; break;
  }
  return p;
}
