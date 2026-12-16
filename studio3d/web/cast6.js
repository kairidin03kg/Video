// Персонажи EP6: РЕКС (молодой/седой), Мия (молодая/седая), Проводник.
import { INK, tone } from './hero4.js';
import { HEROES } from './heroes4.js';
import { HAIR, MIA as MIA5 } from './cast5.js';
const fi = (x, P, c, w = 4.5) => { x.fillStyle = c; x.fill(P); x.strokeStyle = INK; x.lineWidth = w; x.lineJoin = 'round'; x.lineCap = 'round'; x.stroke(P); };
export const REX = HEROES.REX;
const rexHair = (col, hi) => (x, R, t) => { const o = t * 12, P = new Path2D(); P.moveTo(-R * .96 + o, -R * .12);
  [[-1.04, -.62], [-.86, -.74], [-.92, -1.02], [-.6, -.88], [-.55, -1.22], [-.25, -.98], [-.08, -1.3], [.15, -1.0], [.42, -1.24], [.5, -.92], [.86, -1.04], [.8, -.7], [1.04, -.6], [.97, -.15]].forEach(([a, b]) => P.lineTo(a * R + o, b * R));
  P.bezierCurveTo(R * .8 + o, -R * .52, R * .2 + o, -R * .62, -R * .2 + o, -R * .5); P.bezierCurveTo(-R * .6 + o, -R * .42, -R * .8 + o, -R * .5, -R * .96 + o, -R * .12); P.closePath();
  x.fillStyle = col; x.fill(P); x.save(); x.clip(P); x.fillStyle = hi; x.beginPath(); x.ellipse(-R * .35 + o, -R * .92, R * .26, R * .09, -.35, 0, 7); x.fill(); x.restore(); x.strokeStyle = INK; x.lineWidth = 4.5; x.lineJoin = 'round'; x.stroke(P); };
// борода/усы (рисуются поверх лица в системе головы)
const beard = (col) => (x, R, t) => { const ox = t * 40 + 6; const P = new Path2D(); P.moveTo(ox - 70, 20); P.bezierCurveTo(ox - 70, 120, ox + 70, 120, ox + 70, 20); P.bezierCurveTo(ox + 40, 70, ox - 40, 70, ox - 70, 20); fi(x, P, col, 4);
  const m = new Path2D(), my = 48; m.moveTo(ox - 36, my + 6); m.bezierCurveTo(ox - 30, my - 14, ox - 4, my - 10, ox, my - 2); m.bezierCurveTo(ox + 4, my - 10, ox + 30, my - 14, ox + 36, my + 6); m.bezierCurveTo(ox + 16, my + 2, ox - 16, my + 2, ox - 36, my + 6); fi(x, m, col, 4); };
export const REX_OLD = { ...REX, hat: (x, R, t) => { rexHair('#e4e2ee', '#ffffff')(x, R, t); }, beard: beard('#f0eef7') };
export const MIA = MIA5;
export const MIA_OLD = { ...MIA5, hat: HAIR.bangs('#dcdaea'), hatBack: HAIR.bobBack('#dcdaea') };
// Проводник: тёмно-синяя форма с золотыми пуговицами, фуражка с кокардой, белые усы
const conHat = (x, R, t) => { const o = t * 18;
  const C = new Path2D(); C.moveTo(-R * 1.0 + o * .3, -R * .42); C.lineTo(-R * 1.06 + o * .3, -R * .98); C.quadraticCurveTo(o * .3, -R * 1.28, R * 1.06 + o * .3, -R * .98); C.lineTo(R * 1.0 + o * .3, -R * .42); C.closePath(); fi(x, C, '#24306e');
  const Bd = new Path2D(); Bd.roundRect(-R * 1.02 + o * .3, -R * .6, R * 2.04, R * .2, 6); fi(x, Bd, '#16204f');
  const V = new Path2D(); V.ellipse(o * 1.2, -R * .42, R * .82, R * .14, 0, 0, Math.PI); V.closePath(); fi(x, V, '#111836');
  const Bg = new Path2D(); Bg.ellipse(o * .6, -R * .8, 15, 12, 0, 0, 7); fi(x, Bg, '#ffcf3a', 3.5);
  const m = new Path2D(), mx = t * 40 + t * 10 + 6, my = R * .45; m.moveTo(mx - 40, my + 10); m.bezierCurveTo(mx - 34, my - 18, mx - 4, my - 12, mx, my - 2); m.bezierCurveTo(mx + 4, my - 12, mx + 34, my - 18, mx + 40, my + 10);
  m.bezierCurveTo(mx + 20, my + 2, mx + 6, my + 6, mx, my + 4); m.bezierCurveTo(mx - 6, my + 6, mx - 20, my + 2, mx - 40, my + 10); fi(x, m, '#f4f2fb', 4); };
export const CON = { top: '#2b3a8a', pants: '#24306e', shoes: '#2b2350', shoeStripe: null, sleeve: 1, scale: [1.08, 1.04], hat: conHat, band: null,
  logo: x => { for (let i = 0; i < 3; i++) { const P = new Path2D(); P.arc(0, -40 + i * 34, 7, 0, 7); fi(x, P, '#ffcf3a', 3); } const T = new Path2D(); T.roundRect(-58, -70, 20, 12, 3); fi(x, T, '#ffcf3a', 3); } };
// фонарь (в руке; рисуется в координатах кисти)
export function lantern(x, glow = 1, t = 0) { x.save();
  if (glow) { const G = x.createRadialGradient(0, 70, 0, 0, 70, 220); G.addColorStop(0, `rgba(255,210,110,${.45 * glow})`); G.addColorStop(1, 'rgba(255,210,110,0)'); x.fillStyle = G; x.fillRect(-240, -150, 480, 440); }
  x.strokeStyle = INK; x.lineWidth = 5; x.beginPath(); x.arc(0, 10, 22, Math.PI, 0); x.stroke();
  const B = new Path2D(); B.roundRect(-34, 22, 68, 92, 10); x.fillStyle = '#3a3f5c'; x.fill(B); x.stroke(B);
  const Gl = new Path2D(); Gl.roundRect(-24, 34, 48, 66, 8); x.fillStyle = '#ffd86a'; x.fill(Gl); x.lineWidth = 3.5; x.stroke(Gl);
  x.fillStyle = '#fff6d0'; x.beginPath(); x.ellipse(0, 72 + Math.sin(t * 9) * 2, 9, 15, 0, 0, 7); x.fill();
  x.fillStyle = '#3a3f5c'; x.beginPath(); x.roundRect(-38, 108, 76, 14, 5); x.fill(); x.stroke(); x.restore(); }
