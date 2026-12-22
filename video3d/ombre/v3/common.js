// Общие помощники поз для частей фильма.
import { K, open, blink, idle, walk, talk, merge, path, io, sm, seg, lerp, cl, outBack, outQ } from './motion.js';
export const PI = Math.PI;
export const stand = (t, seed, o = {}) => merge(idle(t, seed), o);
export const face = (t, seed, f = {}) => ({ blink: blink(t, seed), ...f });
export function walker(t, pts, t0, t1, seed, rate = 1.8, extra = {}) { const p = path(t, pts, t0, t1); const base = p.moving ? merge(idle(t, seed, .3), walk(t, rate, p.k, extra.run || 0)) : idle(t, seed); return { x: p.x, z: p.z, yaw: p.moving ? p.yaw : (extra.yawStop ?? p.yaw), P: merge(base, extra.P || {}), moving: p.moving }; }
// прыжок по дуге между точками (x,y,z), возвращает позицию
export function hop(t, a, b, t0, t1, h = 1) { const u = seg(t, t0, t1), e = io(u); return { x: lerp(a[0], b[0], e), y: lerp(a[1], b[1], e) + Math.sin(u * PI) * h, z: lerp(a[2], b[2], e), u }; }
// говорит по огибающей голоса
export const speak = (amp, t, a, b) => (t > a && t < b) ? amp(t) : 0;
// подпись дня недели (крупно, слева сверху)
export function dayCard(g, W, H, t, t0, text, col = '#ffd23a') { const a = outBack(seg(t, t0, t0 + .4)) * (1 - seg(t, t0 + 2.4, t0 + 2.8)); if (a <= 0) return; g.save(); g.translate(W * .14, H * .14); g.scale(a, a); g.rotate(-.06);
  g.fillStyle = col; g.strokeStyle = '#211a5a'; g.lineWidth = 8; g.beginPath(); g.roundRect(-190, -62, 380, 124, 24); g.fill(); g.stroke(); g.fillStyle = '#211a5a'; g.font = 'bold 72px "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 4); g.restore(); }
// звук-слово (TOC TOC, PCH!) крупными буквами
export function sfxWord(g, W, H, t, t0, text, x, y, col = '#ffffff', size = 90) { const a = outBack(seg(t, t0, t0 + .25)) * (1 - seg(t, t0 + .9, t0 + 1.2)); if (a <= 0) return; g.save(); g.translate(W * x, H * y); g.scale(a, a); g.rotate(Math.sin(t0 * 7) * .12);
  g.font = `bold ${size}px "Arial Black", Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = size * .14; g.strokeStyle = '#211a5a'; g.strokeText(text, 0, 0); g.fillStyle = col; g.fillText(text, 0, 0); g.restore(); }
export { K, open, blink, idle, walk, talk, merge, path, io, sm, seg, lerp, cl, outBack, outQ };
