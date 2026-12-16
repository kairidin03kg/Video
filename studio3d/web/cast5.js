// Второстепенные персонажи эпизода 5 + причёски для массовки (тот же стиль v4)
import { INK, tone } from './hero4.js';
import { HEROES } from './heroes4.js';
const fi = (x, P, c, w = 4.5) => { x.fillStyle = c; x.fill(P); x.strokeStyle = INK; x.lineWidth = w; x.lineJoin = 'round'; x.lineCap = 'round'; x.stroke(P); };
const shine = (x, P, c, R) => { x.save(); x.clip(P); x.fillStyle = tone(c, .25); x.beginPath(); x.ellipse(-R * .3, -R * .85, R * .25, R * .07, -.3, 0, 7); x.fill(); x.restore(); };

// ---- причёски (рисуются в системе головы, R=100) ----
export const HAIR = {
  short: c => (x, R, t) => { const o = t * 12, P = new Path2D();
    P.moveTo(-R * .99 + o * .3, -R * .1); P.bezierCurveTo(-R * 1.08, -R * 1.2, R * 1.08, -R * 1.2, R * .99 + o * .3, -R * .1);
    P.bezierCurveTo(R * .85, -R * .42, R * .5 + o, -R * .5, R * .25 + o, -R * .44); P.quadraticCurveTo(R * 0 + o, -R * .6, -R * .3 + o, -R * .46);
    P.bezierCurveTo(-R * .6 + o, -R * .5, -R * .88, -R * .45, -R * .99 + o * .3, -R * .1); P.closePath(); fi(x, P, c); shine(x, P, c, R); },
  buzz: c => (x, R, t) => { const P = new Path2D(); P.moveTo(-R * .97, -R * .25); P.bezierCurveTo(-R * 1.02, -R * 1.12, R * 1.02, -R * 1.12, R * .97, -R * .25);
    P.bezierCurveTo(R * .7, -R * .62, -R * .7, -R * .62, -R * .97, -R * .25); P.closePath(); fi(x, P, c); },
  curly: c => (x, R, t) => { const P = new Path2D(); for (let i = 0; i <= 15; i++) { const a = Math.PI * (1.02 + i / 15 * .96), r = R * 1.08; const px = Math.cos(a) * r, py = Math.sin(a) * r - R * .05;
      if (!i) P.moveTo(px, py); else { const am = a - Math.PI * .032; P.quadraticCurveTo(Math.cos(am) * r * 1.13, Math.sin(am) * r * 1.13 - R * .05, px, py); } }
    P.bezierCurveTo(R * .6, -R * .5, -R * .6, -R * .5, -R * 1.06, -R * .12); P.closePath(); fi(x, P, c); shine(x, P, c, R); },
  bobBack: c => (x, R) => { const P = new Path2D(); P.moveTo(-R * 1.12, R * .55); P.bezierCurveTo(-R * 1.35, -R * 1.45, R * 1.35, -R * 1.45, R * 1.12, R * .55);
    P.quadraticCurveTo(R * .9, R * .66, R * .75, R * .5); P.lineTo(-R * .75, R * .5); P.quadraticCurveTo(-R * .9, R * .66, -R * 1.12, R * .55); P.closePath(); fi(x, P, tone(c, -.15)); },
  bangs: c => (x, R, t) => { const o = t * 14, P = new Path2D(); P.moveTo(-R * 1.0, R * .05); P.bezierCurveTo(-R * 1.08, -R * 1.25, R * 1.08, -R * 1.25, R * 1.0, R * .05);
    P.quadraticCurveTo(R * .92, -R * .3, R * .7 + o, -R * .42); P.quadraticCurveTo(R * .3 + o, -R * .3, R * .05 + o, -R * .46); P.quadraticCurveTo(-R * .35 + o, -R * .3, -R * .7 + o, -R * .42);
    P.quadraticCurveTo(-R * .92, -R * .3, -R * 1.0, R * .05); P.closePath(); fi(x, P, c); shine(x, P, c, R); },
  ponyBack: c => (x, R, t) => { const s = t > 0 ? -1 : 1, P = new Path2D(); P.moveTo(s * R * .6, -R * .75); P.bezierCurveTo(s * R * 1.5, -R * .9, s * R * 1.55, R * .2, s * R * 1.15, R * .6);
    P.bezierCurveTo(s * R * 1.25, R * .1, s * R * 1.05, -R * .5, s * R * .5, -R * .45); P.closePath(); fi(x, P, tone(c, -.1)); },
};
const both = (...f) => (x, R, t) => f.forEach(g => g && g(x, R, t));

const kid = (top, pants, hair, hairBack, o = {}) => ({ top, pants, shoes: o.shoes || '#f3f1f8', shoeStripe: o.stripe || null, hood: o.hood ?? 0, strings: '#fff1c4', sleeve: o.sleeve ?? 1, shorts: o.shorts || 0, trim: o.trim, hat: hair, hatBack: hairBack, logo: null });

export const REX = HEROES.REX;
// Тренер Брик: кепка, усы, свисток, серый костюм
export const COACH = { top: '#7d8296', pants: '#7d8296', shoes: '#2b2350', shoeStripe: '#ffffff', sleeve: 1, scale: [1.18, 1.06],
  logo: x => { x.strokeStyle = '#ffffff'; x.lineWidth = 3; x.beginPath(); x.moveTo(-34, -55); x.quadraticCurveTo(0, 10, 34, -55); x.stroke();
    const P = new Path2D(); P.roundRect(-14, -4, 28, 16, 7); fi(x, P, '#d8dce8', 3.5); },
  hat(x, R, t) { const o = t * 20, P = new Path2D(); P.moveTo(-R * .98, -R * .3); P.bezierCurveTo(-R * 1.0, -R * 1.18, R * 1.0, -R * 1.18, R * .98, -R * .3); P.closePath(); fi(x, P, '#e2463c');
    x.save(); x.clip(P); x.fillStyle = '#c4362e'; x.fillRect(R * .3, -R * 1.2, R, R); x.restore(); x.strokeStyle = INK; x.lineWidth = 4.5; x.stroke(P);
    const B = new Path2D(); B.ellipse(o * 1.4, -R * .32, R * .78, R * .16, 0, Math.PI, 0); B.closePath(); fi(x, B, '#c4362e');
    const btn = new Path2D(); btn.arc(0, -R * 1.0, 7, 0, 7); fi(x, btn, '#c4362e', 3.5);
    // усы
    const m = new Path2D(), mx = t * 40 + t * 10 + 6, my = R * .45; m.moveTo(mx - 34, my + 8); m.bezierCurveTo(mx - 30, my - 16, mx - 4, my - 10, mx, my - 2); m.bezierCurveTo(mx + 4, my - 10, mx + 30, my - 16, mx + 34, my + 8);
    m.bezierCurveTo(mx + 18, my + 2, mx + 6, my + 6, mx, my + 4); m.bezierCurveTo(mx - 6, my + 6, mx - 18, my + 2, mx - 34, my + 8); fi(x, m, '#5a3a2a', 4); } };
// Мия: каре с чёлкой, розовое худи
export const MIA = { ...kid('#ff7eb6', '#3a4f9a', HAIR.bangs('#5b3424'), HAIR.bobBack('#5b3424'), { hood: 1, stripe: '#ff7eb6' }), strings: '#ffffff',
  logo: x => { const P = new Path2D(); P.moveTo(0, 8); P.bezierCurveTo(-18, -6, -8, -20, 0, -8); P.bezierCurveTo(8, -20, 18, -6, 0, 8); fi(x, P, '#ffffff', 3); } };
// массовка
const TOPS = ['#9aa0b4', '#c9cbd6', '#8f7bd0', '#6fb1e8', '#e8a35a', '#7cc48a', '#b5b9c9', '#e07c7c', '#d8cfe8', '#a0a6ba'];
const HAIRC = ['#2b2350', '#5b3424', '#8a5a2b', '#d9a441', '#1f1a2e', '#b8562b'];
export function crowdKid(i) {
  const h = HAIRC[i % HAIRC.length], k = i % 5, top = TOPS[(i * 3) % TOPS.length];
  if (k === 0) return kid(top, '#3c3f58', HAIR.short(h), null, { shorts: 1, sleeve: .5, trim: '#ffffff' });
  if (k === 1) return kid(top, '#2f4f98', HAIR.bangs(h), HAIR.bobBack(h), { hood: 1 });
  if (k === 2) return kid(top, '#3c3f58', HAIR.curly(h), null, { sleeve: .5, shorts: 1, trim: '#c9cbd6' });
  if (k === 3) return kid(top, '#4b4f6e', both(HAIR.bangs(h)), HAIR.ponyBack(h), { sleeve: .5 });
  return kid(top, '#2f4f98', HAIR.buzz(h), null, { hood: 1 });
}
