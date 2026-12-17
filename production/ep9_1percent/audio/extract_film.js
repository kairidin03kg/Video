// выгружает шоты/удары/слова фильма в JSON (для звука)
const R = process.cwd();
global.U = require(R + '/engine/util'); global.LINES = require(R + '/lines.js'); global.SCORE = require(R + '/score.js');
globalThis.LINES = global.LINES;
global.SetKit = new Proxy({ P: new Proxy({}, { get: () => () => {} }), roadY: () => 900, slope: 0.16 }, { get: (o, k) => k in o ? o[k] : () => {} });
global.Props = new Proxy({}, { get: (o, k) => String(k).startsWith('titan') ? () => [0, 0] : () => () => {} });
global.Toon = { wristPos: () => [0, 0], groundY: () => 200, DEF: {}, head() {}, mix: () => ({}) };
global.Anim = new Proxy({ ANIM: {}, POSE: {} }, { get: (o, k) => k in o ? o[k] : () => {} });
require(R + '/core.js');
for (const f of ['part1.js', 'part2.js', 'part3.js', 'part4.js', 'part5.js']) require(R + '/' + f);
const F = globalThis.Film;
const num = (x) => (typeof x === 'number' ? x : null);
const shots = F.SHOTS.slice().sort((a, b) => a.t0 - b.t0).map((s) => ({ t0: +s.t0.toFixed(3), set: s.set, v: s.v || '', fx: s.fx || '', shakeAt: num(s.shakeAt), flashAt: num(s.flashAt) }));
const hits = F.HITS.map((h) => ({ t: +h.t.toFixed(3), amp: h.amp || 40 }));
const words = F.WORDS.map((w) => ({ t: +w.t0.toFixed(3), d: +(w.t1 - w.t0).toFixed(2), text: typeof w.text === 'string' ? w.text : '' }));
const tags = F.TAGS.map((w) => ({ t: +w.t0.toFixed(3), text: String(w.text) }));
require('fs').writeFileSync(process.argv[2], JSON.stringify({ shots, hits, words, tags }));
console.log(shots.length, 'shots', hits.length, 'hits', words.length, 'words', tags.length, 'tags');
