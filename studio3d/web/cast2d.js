// Варианты героя в 2D-стиле
import { LINE, shade } from './char2d.js';
function star(c) { return x => { x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 9 : 22, a = -Math.PI / 2 + i * Math.PI / 5; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = LINE; x.lineWidth = 4; x.stroke(); }; }
function bolt(c) { return x => { x.beginPath(); [[6, -26], [-14, 4], [0, 4], [-6, 28], [16, -4], [2, -4], [12, -26]].forEach(p => x.lineTo(...p)); x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = LINE; x.lineWidth = 4; x.stroke(); }; }
const P = (x, f, c) => { x.fillStyle = c; x.fill(f); x.strokeStyle = LINE; x.lineWidth = 7; x.lineJoin = 'round'; x.stroke(f); };
export const CAST2D = {
  A: { name: 'ZERO', skin: '#352b45', skinD: '#241c31', iris: '#7b4dff', top: '#7a3cf0', pants: '#2f3456', shoes: '#ff4b4b', logo: star('#fff'), glove: '#fbfaff',
    hat(x, R, t) { const c = new Path2D(); c.moveTo(t * 10, -R * .95); c.bezierCurveTo(t * 10 - 6, -R * 1.25, t * 10 + 40, -R * 1.32, t * 10 + 36, -R * 1.12); c.bezierCurveTo(t * 10 + 30, -R * 1.02, t * 10 + 14, -R * 1.1, t * 10 + 22, -R * 1.16);
      x.strokeStyle = LINE; x.lineWidth = 20; x.lineCap = 'round'; x.stroke(c); x.strokeStyle = '#352b45'; x.lineWidth = 9; x.stroke(c); } },
  B: { name: 'NOVA', eyeY: .1, mouthY: .6, skin: '#fdf8f3', skinD: '#e9ddd6', iris: '#4b2fb0', top: '#7a3cf0', pants: '#2f3a63', shoes: '#ffb21e', logo: star('#fff'), glove: '#fdf8f3',
    hat(x, R, t) { const o = t * R * .12;
      const d = new Path2D(); d.moveTo(-R * 1.0 + o, -R * .38); d.bezierCurveTo(-R * 1.0 + o, -R * 1.28, R * 1.0 + o, -R * 1.28, R * 1.0 + o, -R * .38); d.closePath(); P(x, d, '#ff7a1a');
      x.save(); x.clip(d); x.fillStyle = shade('#ff7a1a', -.15); x.beginPath(); x.ellipse(R * .9 + o, -R * .5, R * .5, R * .7, 0, 0, 7); x.fill();
      x.strokeStyle = shade('#ff7a1a', -.2); x.lineWidth = 4; for (let i = -4; i <= 4; i++) { x.beginPath(); x.moveTo(i * R * .2 + o, -R * .5); x.quadraticCurveTo(i * R * .17 + o, -R * .8, i * R * .1 + o, -R * 1.05); x.stroke(); } x.restore();
      const c = new Path2D(); c.roundRect(-R * 1.07 + o, -R * .62, R * 2.14, R * .32, R * .13); P(x, c, '#ff9a3c');
      x.strokeStyle = shade('#ff9a3c', -.18); x.lineWidth = 5; for (let i = -9; i <= 9; i++) { x.beginPath(); x.moveTo(i * R * .11 + o, -R * .57); x.lineTo(i * R * .11 + o, -R * .36); x.stroke(); }
      const pm = new Path2D(); for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2, r = R * (.22 + .018 * Math.cos(a * 9)); pm.lineTo(o * .6 + Math.cos(a) * r, -R * 1.1 + Math.sin(a) * r); } pm.closePath(); P(x, pm, '#fff3dc'); } },
  C: { name: 'BLIP', skin: '#c4f5df', skinD: '#a3e0c7', iris: '#1f6e5c', top: '#ff7a2f', pants: '#2f3456', shoes: '#4fd1ff', logo: bolt('#ffe14a'), glove: '#c4f5df',
    hat(x, R, t) { [[-.32, -.3], [0, 0], [.32, .3]].forEach(([k, r]) => { const s = new Path2D(); const bx = k * R + t * 14, by = -R * .9 + Math.abs(k) * R * .25;
      s.moveTo(bx - 18, by + 10); s.lineTo(bx + Math.sin(r) * 50, by - 50); s.lineTo(bx + 18, by + 10); s.closePath(); P(x, s, '#2b8a72'); }); } },
};
