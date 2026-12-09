// THE SOUNDTRACK: every sound comes from an event in score.js.   node song.js   (STEMS=1 writes stems)
// lofi bed → boom-bap on the bus and in class (with the wall clock ticking) → an EDM wall for the city →
// a hard silence → a music box for the quiet thought → a bright drop for the end card.
const path = require('path');
const { SR, Bus, reverb } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const Genre = require('./engine/audio/genres');
const Voice = require('./engine/audio/voice');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock, chordAt } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const buses = { drums: bus(), bass: bus(), pad: bus(), keys: bus() };
const lead = bus(), fx = bus(), verb = bus();
const box = (n, t, g = 0.22, pan = 0) => { const x = I.musicBox(m(n)); lead.addMono(x, t, g, pan); verb.addMono(x, t, g); };

// --- hook: a music-box question, the title stamps on beat 3
[['E5', 0], ['G5', 0.5], ['C6', 1], ['B5', 1.5]].forEach(([n, b]) => box(n, T(0, b)));
fx.addMono(I.thud(70, 0.14), ev.title, 0.8);
fx.addMono(I.crash(3), ev.title, 0.25);
fx.addMono(I.woodTick(0.8), ev.title, 0.4);
Genre.play('lofi', { clock, from: 1, to: 5, chordAt, buses, gain: 0.85 });
// cat: a boing per thought
for (const th of sc.thoughts.cat) { fx.addMono(I.pop(1500), th.t, 0.35); fx.addMono(I.boing(), th.t + 0.02, 0.18); }

// --- bus + class: boom-bap, a pop per thought, a swoosh on each cut
fx.addMono(I.noiseSweep(0.35, 600, 5000, { q: 1.2 }), ev.bus - 0.35, 0.25);
Genre.play('boombap', { clock, from: 5, to: 13, chordAt, buses, gain: 0.7 });
for (const th of [...sc.thoughts.bus, ...sc.thoughts.exam]) fx.addMono(I.pop(1700), th.t, 0.35, 0.2);
fx.addMono(I.noiseSweep(0.35, 600, 5000, { q: 1.2 }), ev.exam - 0.35, 0.25);
for (const t of sc.ticks) fx.addMono(I.woodTick(1.6), t, 0.22, -0.3); // the wall clock
// the A+ stamp
fx.addMono(I.thwack(), ev.aplus, 0.7);
fx.addMono(I.thud(90, 0.1), ev.aplus, 0.6);
[['C5', 0], ['E5', 0.25], ['G5', 0.5], ['C6', 0.75]].forEach(([n, b]) => { const x = I.pluck(m(n)); lead.addMono(x, ev.aplus + 0.1 + b * BEAT, 0.3); });

// --- chaos: an EDM wall, a pop for every voice, a riser into a hard silence
const { kicks } = Genre.play('edm', { clock, from: 13, to: 17, chordAt, buses, gain: 0.75, bassline: true });
fx.addMono(I.crash(7), ev.chaos, 0.4);
fx.addMono(I.subBoom(1, 90, 36), ev.chaos, 0.45);
sc.chaos.forEach((c, i) => fx.addMono(I.pop(1200 + (i % 7) * 180), c.t, 0.22, (c.x / 960 - 1) * 0.7));
fx.addMono(I.noiseSweep(BEAT * 3.5, 400, 9000, { q: 2 }), T(16, 0), 0.22);
MIX.sidechain([buses.pad, buses.keys], kicks, { depth: 0.45 });

// --- friend: silence, then a music box over a soft pad
const tune = [['A4', 17, 2], ['C5', 17, 3], ['E5', 18, 0], ['D5', 18, 1.5], ['C5', 18, 2], ['G4', 19, 0], ['A4', 19, 2], ['C5', 19, 3], ['E5', 20, 0], ['G5', 20, 1], ['E5', 20, 2]];
tune.forEach(([n, b, k]) => box(n, T(b, k), 0.2, 0.15));
for (let b = 17; b < 21; b++) { const c = chordAt(T(b)); for (const n of c.notes) { const { L, R } = I.padNote(n, sc.clock.BAR * 1.05, { cutoff: 1400, attack: 0.4, release: 0.6 }); buses.pad.addStereo(L, R, T(b), 0.07); } }
fx.addMono(I.pop(2200), sc.thoughts.friend[0].t, 0.25);

// --- end card: a bright drop
const end = Genre.play('edm', { clock, from: 21, to: 24, chordAt, buses, gain: 0.8 });
fx.addMono(I.crash(5), ev.end, 0.45);
fx.addMono(I.subBoom(1.2, 80, 34), ev.end, 0.5);
for (const n of ['C4', 'E4', 'G4', 'C5']) { const { L, R } = I.supersaw(m(n), 1.4, { release: 1 }); lead.addStereo(L, R, T(24), 0.08); }
buses.drums.addMono(I.kick({ punch: 1.2 }), T(24), 0.9);
MIX.sidechain([buses.pad, buses.keys], end.kicks, { depth: 0.45 });

// a hard silence: an 8th of breath before the quiet park (the music only, not the narrator)
const music = [buses.drums, buses.bass, buses.pad, buses.keys, lead, verb];
for (const b of music) MIX.gate(b, ev.quiet - BEAT / 2, ev.quiet + 0.05);
MIX.gate(buses.drums, ev.quiet, ev.end); MIX.gate(buses.bass, ev.quiet, ev.end); MIX.gate(buses.keys, ev.quiet, ev.end);

// the narrator; the music ducks under it
const vo = Voice.speak(sc.vo, { out: path.join(__dirname, 'out'), length: DURATION });
MIX.duck([buses.drums, buses.bass, buses.pad, buses.keys, lead], vo.bus, { depth: 0.6 });

const room = reverb(verb, { room: 0.7, damp: 0.4 });
const stems = { ...buses, lead, fx, voice: vo.bus, verb: room };
const GAIN = { drums: 0.75, bass: 0.7, pad: 0.9, keys: 0.8, lead: 1, fx: 0.9, voice: 1.9, verb: 0.35 };
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? path.join(__dirname, 'out') : null });
MIX.highpass(mix, 28);
MIX.fadeOut(mix, DURATION - 1, DURATION);
const res = MIX.master(mix, 0.8, undefined, { lufs: process.env.LUFS ? +process.env.LUFS : -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log(`out/music.wav  ${DURATION.toFixed(1)}s  ${res.lufs.toFixed(1)} LUFS  voice: ${vo.engine}`);
