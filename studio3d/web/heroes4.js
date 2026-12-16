// Герои v4: плоская заливка, контур индиго, детали простые и читаемые в маленьком превью.
import { INK, tone } from './hero4.js';
const fi = (x, P, c, w = 4.5) => { x.fillStyle = c; x.fill(P); x.strokeStyle = INK; x.lineWidth = w; x.lineJoin = 'round'; x.lineCap = 'round'; x.stroke(P); };
const shade = (x, P, c, dx, dy) => { x.save(); x.clip(P); x.fillStyle = tone(c, -.18); x.fill(P); x.translate(dx, dy); x.fillStyle = c; x.fill(P); x.restore(); };

export const HEROES = {
  // НОВА — оранжевая шапка-бини с помпоном, фиолетовое худи, джинсы
  NOVA: { top: '#7a45ee', pants: '#2f4f98', shoes: '#f3f1f8', shoeStripe: '#ff8a1f', hood: 1, strings: '#ffd08a',
    logo: x => { const P = new Path2D(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 6 : 14, a = -Math.PI / 2 + i * Math.PI / 5; P.lineTo(Math.cos(a) * r, Math.sin(a) * r); } P.closePath(); fi(x, P, '#ffffff', 3.5); },
    hat(x, R, t) { x.save(); x.translate(0, -R * .1); const o = t * 10, c = '#ff7d1c';
      const d = new Path2D(); d.moveTo(-R * .97 + o, -R * .3); d.bezierCurveTo(-R * .98 + o, -R * 1.22, R * .98 + o, -R * 1.22, R * .97 + o, -R * .3); d.closePath();
      x.fillStyle = c; x.fill(d); shade(x, d, c, R * .12, -R * .04);
      x.save(); x.clip(d); x.strokeStyle = tone(c, -.14); x.lineWidth = 3; for (let i = -4; i <= 4; i++) { x.beginPath(); x.moveTo(i * R * .22 + o, -R * .36); x.quadraticCurveTo(i * R * .18 + o, -R * .8, i * R * .08 + o, -R * 1.06); x.stroke(); } x.restore();
      x.strokeStyle = INK; x.lineWidth = 4.5; x.stroke(d);
      const cf = new Path2D(); cf.roundRect(-R * 1.03 + o, -R * .56, R * 2.06, R * .3, R * .12); fi(x, cf, '#ff9a3c');
      x.save(); x.clip(cf); x.strokeStyle = tone('#ff9a3c', -.16); x.lineWidth = 3; for (let i = -12; i <= 12; i++) { x.beginPath(); x.moveTo(i * R * .085 + o, -R * .56); x.lineTo(i * R * .085 + o, -R * .26); x.stroke(); } x.restore(); x.strokeStyle = INK; x.lineWidth = 4.5; x.stroke(cf);
      const pm = new Path2D(); for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 2, r = R * (.18 + .022 * Math.cos(a * 9)); pm.lineTo(o * .6 + Math.cos(a) * r, -R * 1.07 + Math.sin(a) * r); } pm.closePath(); fi(x, pm, '#fff6e8', 4); x.restore(); } },
  // РЕКС — растрёпанные тёмные волосы, жёлтая футболка с молнией и тёмными манжетами, шорты, красные кеды
  REX: { top: '#ffc21f', sleeve: .5, trim: '#2b2350', pants: '#3b3570', shorts: 1, shoes: '#ff4d5e', shoeStripe: '#ffffff', band: null,
    logo: x => { const P = new Path2D(); [[5, -22], [-12, 3], [0, 3], [-5, 24], [14, -4], [2, -4], [10, -22]].forEach(p => P.lineTo(...p)); P.closePath(); fi(x, P, '#ff4d5e', 3.5); },
    hat(x, R, t) { const o = t * 12, P = new Path2D(); P.moveTo(-R * .96 + o, -R * .12);
      [[-1.04, -.62], [-.86, -.74], [-.92, -1.02], [-.6, -.88], [-.55, -1.22], [-.25, -.98], [-.08, -1.3], [.15, -1.0], [.42, -1.24], [.5, -.92], [.86, -1.04], [.8, -.7], [1.04, -.6], [.97, -.15]].forEach(([a, b]) => P.lineTo(a * R + o, b * R));
      P.bezierCurveTo(R * .8 + o, -R * .52, R * .2 + o, -R * .62, -R * .2 + o, -R * .5); P.bezierCurveTo(-R * .6 + o, -R * .42, -R * .8 + o, -R * .5, -R * .96 + o, -R * .12); P.closePath();
      x.fillStyle = '#2b2350'; x.fill(P); x.save(); x.clip(P); x.fillStyle = '#4a3f80'; x.beginPath(); x.ellipse(-R * .35 + o, -R * .92, R * .26, R * .09, -.35, 0, 7); x.fill(); x.restore();
      x.strokeStyle = INK; x.lineWidth = 4.5; x.lineJoin = 'round'; x.stroke(P); } },
  // МАКС — наушники, бирюзовое худи, серые джоггеры
  MAX: { top: '#14a8a2', pants: '#4b4f6e', shoes: '#f3f1f8', shoeStripe: '#ffb21e', hood: 1, strings: '#ffe08a',
    logo: x => { const P = new Path2D(); P.ellipse(-6, 10, 8, 6, -.4, 0, 7); P.rect(1, -16, 5, 26); fi(x, P, '#fff', 3); },
    hat(x, R, t) { const o = t * 14; const band = new Path2D(); band.arc(o * .4, -R * .02, R * 1.05, Math.PI * 1.1, Math.PI * 1.9);
      x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = 26; x.stroke(band); x.strokeStyle = '#3d4266'; x.lineWidth = 16; x.stroke(band);
      for (const s of [-1, 1]) { const cup = new Path2D(); cup.roundRect(s * R * .98 - 20 + o * .4, -R * .34, 40, 72, 17); x.fillStyle = '#ffb21e'; x.fill(cup); shade(x, cup, '#ffb21e', 7, -3); x.strokeStyle = INK; x.lineWidth = 4.5; x.stroke(cup); } } },
};
