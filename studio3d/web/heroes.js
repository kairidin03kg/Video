// 3 варианта героя в технике v3 (все с белой головой — читается на любом фоне и в превью)
import { INK, tone } from './hero.js';
const fillInk = (x, P, c, w = 6) => { x.fillStyle = c; x.fill(P); x.strokeStyle = INK; x.lineWidth = w; x.lineJoin = 'round'; x.stroke(P); };
function star(c) { return x => { const P = new Path2D(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 10 : 24, a = -Math.PI / 2 + i * Math.PI / 5; P.lineTo(Math.cos(a) * r, Math.sin(a) * r); } P.closePath(); fillInk(x, P, c, 4); }; }
const SKIN = { skin: '#f4f1fb', skinD: '#cfc6e6', skinL: '#ffffff' };

export const HEROES = {
  // 1 — NOVA: оранжевая шапка с помпоном, фиолетовое худи со звездой
  NOVA: { ...SKIN, top: '#7b3ff2', pants: '#2e4f9a', shoes: '#e9e6f2', stripe: '#ff8a1f', strings: '#ffd08a', logo: star('#ffffff'), eyeY: .12, mouthY: .52,
    hat(x, R, t) { const o = t * R * .12, base = '#ff7a1a';
      const d = new Path2D(); d.moveTo(-R * .98 + o, -R * .36); d.bezierCurveTo(-R * 1.0 + o, -R * 1.3, R * 1.0 + o, -R * 1.3, R * .98 + o, -R * .36); d.closePath();
      x.save(); x.clip(d); x.fillStyle = base; x.fill(d); x.filter = 'blur(10px)'; x.fillStyle = tone(base, -.25); x.beginPath(); x.ellipse(R * .9 + o, -R * .6, R * .45, R * .7, 0, 0, 7); x.fill();
      x.fillStyle = tone(base, .45); x.globalAlpha = .6; x.beginPath(); x.ellipse(-R * .45 + o, -R * .95, R * .25, R * .12, -.5, 0, 7); x.fill(); x.restore();
      x.save(); x.clip(d); x.strokeStyle = tone(base, -.18); x.lineWidth = 4; for (let i = -5; i <= 5; i++) { x.beginPath(); x.moveTo(i * R * .19 + o, -R * .4); x.quadraticCurveTo(i * R * .16 + o, -R * .85, i * R * .08 + o, -R * 1.12); x.stroke(); } x.restore();
      x.strokeStyle = INK; x.lineWidth = 6; x.stroke(d);
      const c = new Path2D(); c.roundRect(-R * 1.06 + o, -R * .62, R * 2.12, R * .32, R * .14); fillInk(x, c, '#ff9a3c');
      x.save(); x.clip(c); x.strokeStyle = tone('#ff9a3c', -.2); x.lineWidth = 5; for (let i = -10; i <= 10; i++) { x.beginPath(); x.moveTo(i * R * .1 + o, -R * .6); x.lineTo(i * R * .1 + o, -R * .3); x.stroke(); } x.restore(); x.strokeStyle = INK; x.lineWidth = 6; x.stroke(c);
      const pm = new Path2D(); for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2, r = R * (.21 + .02 * Math.cos(a * 11)); pm.lineTo(o * .6 + Math.cos(a) * r, -R * 1.12 + Math.sin(a) * r); } pm.closePath(); fillInk(x, pm, '#fff6e6', 5); } },
  // 2 — REX: тёмные растрёпанные волосы-«пламя», бордовое худи с молнией
  REX: { ...SKIN, top: '#d8344a', pants: '#27355e', shoes: '#f1eef6', stripe: '#d8344a', strings: '#ffe1a6', eyeY: .05,
    logo: x => { const P = new Path2D(); [[6, -26], [-14, 4], [0, 4], [-6, 28], [16, -4], [2, -4], [12, -26]].forEach(p => P.lineTo(...p)); P.closePath(); fillInk(x, P, '#ffd84a', 4); },
    hat(x, R, t) { const o = t * R * .15, P = new Path2D(); P.moveTo(-R * .95 + o, -R * .2);
      [[-1.05, -.75], [-.8, -.9], [-.85, -1.25], [-.45, -1.0], [-.35, -1.38], [0, -1.05], [.2, -1.42], [.4, -1.02], [.75, -1.25], [.75, -.88], [1.05, -.8], [.95, -.3]].forEach(([a, b]) => P.lineTo(a * R + o, b * R));
      P.bezierCurveTo(R * .7 + o, -R * .55, -R * .7 + o, -R * .55, -R * .95 + o, -R * .2); P.closePath();
      x.save(); x.clip(P); x.fillStyle = '#2c2440'; x.fill(P); x.filter = 'blur(8px)'; x.fillStyle = '#5a4a80'; x.globalAlpha = .7; x.beginPath(); x.ellipse(-R * .4 + o, -R * 1.0, R * .3, R * .14, -.4, 0, 7); x.fill(); x.restore();
      x.strokeStyle = INK; x.lineWidth = 6; x.lineJoin = 'round'; x.stroke(P); } },
  // 3 — MAX: наушники на голове, бирюзовое худи с нотой
  MAX: { ...SKIN, top: '#14a5a0', pants: '#2b3a6e', shoes: '#f1eef6', stripe: '#ffb21e', strings: '#ffe08a', eyeY: .05,
    logo: x => { x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = 4; const P = new Path2D(); P.ellipse(-8, 14, 11, 8, -.4, 0, 7); P.rect(1, -22, 6, 36); P.moveTo(1, -22); P.quadraticCurveTo(20, -14, 18, 2); P.lineTo(14, 0); P.quadraticCurveTo(14, -10, 7, -12); fillInk(x, P, '#fff', 4); },
    hat(x, R, t) { const o = t * R * .2; const band = new Path2D(); band.arc(o * .5, -R * .05, R * 1.06, Math.PI * 1.08, Math.PI * 1.92);
      x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = 34; x.stroke(band); x.strokeStyle = '#3a3f5c'; x.lineWidth = 22; x.stroke(band);
      for (const s of [-1, 1]) { const cup = new Path2D(); cup.roundRect(s * R * 1.0 - 26 + o * .5, -R * .38, 52, 92, 22); fillInk(x, cup, '#ffb21e', 6);
        x.save(); x.clip(cup); x.filter = 'blur(5px)'; x.fillStyle = '#d27d00'; x.beginPath(); x.ellipse(s * R * 1.0 + 20 + o * .5, -R * .1, 18, 50, 0, 0, 7); x.fill(); x.restore(); } } },
};
