// WHAT IF… EPISODE 01: "What if you could hear everyone's thoughts?" (16:9, ~59s)
// Comic escalation: wake up → cat → bus → test → a city of voices → one quiet thought → next-episode tease.
// Every sound and every picture reads its timing from this file.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;

  const FPS = 30;
  const FORMAT = '16:9';
  const STYLE = 'paper';
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 100, offset: 0.3 });
  const { T, BEAT } = clock; // 1 beat = 0.6s, 1 bar = 2.4s
  const DURATION = T(24) + 1.2;

  // named sections (bars)
  const S = {
    hook: [0, T(3)], cat: [T(3), T(5)], bus: [T(5), T(9)], exam: [T(9), T(13)],
    chaos: [T(13), T(17)], friend: [T(17), T(21)], end: [T(21), DURATION],
  };
  const loop = ['C', 'G', 'Am', 'F'];
  const quiet = ['F', 'C', 'G', 'Am'];
  const rows = [];
  for (let b = 0; b < 24; b++) rows.push([b, 0, 4, b >= 17 && b < 21 ? quiet[(b - 17) % 4] : loop[b % 4]]);
  rows.push([24, 0, 4, 'C']);
  const { chords, chordAt } = makeChords(clock, {
    C: { notes: ['E3', 'G3', 'C4'], bass: 'C2' }, G: { notes: ['D3', 'G3', 'B3'], bass: 'G1' },
    Am: { notes: ['E3', 'A3', 'C4'], bass: 'A1' }, F: { notes: ['F3', 'A3', 'C4'], bass: 'F1' },
  }, rows);

  // the hits (cuts, stamps, drops): sound and picture both read these
  const ev = {
    title: T(0, 2),   // "WHAT IF…" stamps in
    cat: T(3),        // cut to the kitchen
    bus: T(5),        // cut to the bus
    exam: T(9),       // cut to the classroom
    aplus: T(12, 2),  // the A+ stamp
    chaos: T(13),     // the city: a wall of voices
    quiet: T(17),     // hard cut to the quiet park
    end: T(21),       // the next-episode card
  };

  // the narrator (~2.5 words a second, never on top of a big hit)
  const vo = [
    { at: T(1, 0), text: 'What if you could hear every thought around you?', who: 'narrator' },
    { at: T(3, 0.5), text: "At first, it's hilarious.", who: 'narrator' },
    { at: T(4, 1.5), text: 'Your cat has exactly one thought.', who: 'narrator' },
    { at: T(5, 1), text: 'On the bus, you learn what strangers really think.', who: 'narrator' },
    { at: T(8, 1.5), text: 'Mostly, pizza.', who: 'narrator' },
    { at: T(9, 0.5), text: 'In class, a surprise test.', who: 'narrator' },
    { at: T(10, 3), text: 'But the teacher keeps thinking the answers.', who: 'narrator' },
    { at: T(13, 1), text: "Then the city wakes up. A million voices, all at once.", who: 'narrator' },
    { at: T(15, 2), text: "You can't even hear yourself think.", who: 'narrator' },
    { at: T(17, 1), text: 'Until, in the quiet, one thought cuts through.', who: 'narrator' },
    { at: T(19, 2), text: "And it's the only one you needed to hear.", who: 'narrator' },
    { at: T(21, 1), text: 'Next time: what if you could pause time?', who: 'narrator' },
  ];

  // thought bubbles: [time, text, who] — each one pops with a sound
  const thoughts = {
    cat: [{ t: T(4, 0), text: 'Feed me.' }, { t: T(4, 1), text: 'FEED ME.' }],
    bus: [
      { t: T(6, 2), text: 'Did I leave the stove on?', who: 'granny' },
      { t: T(7, 1), text: 'Is he wearing pajamas?', who: 'suit' },
      { t: T(8, 0), text: 'Pizza. Pizza. PIZZA.', who: 'kid' },
    ],
    exam: [{ t: T(10, 2), text: 'Answer is B. Always B.' }],
    friend: [{ t: T(18, 2), text: "I hope he's okay." }],
  };
  // the chaos: a bubble every 8th note, from a seeded generator (identical for audio and video)
  const WORDS = ['late!!', 'coffee', 'taxes?!', 'is it Friday?', 'rent...', 'where is my phone', 'lol', 'so bored', 'hungry', 'WiFi?', 'nice shoes', 'ugh, Monday', 'did I lock it?', 'meeting at 3', 'tacos?', 'that pigeon...', 'hmm', 'call mom'];
  const rng = U.mulberry32(77);
  const chaos = [];
  for (let i = 0; i < 26; i++) {
    const t = T(13, 2) + i * (BEAT / 2) * (i < 10 ? 1.4 : 0.75);
    if (t > T(16, 3)) break;
    chaos.push({ t, text: WORDS[i % WORDS.length], x: 160 + rng() * 1600, y: 120 + rng() * 520, r: (rng() - 0.5) * 0.25, seed: i });
  }

  // the classroom clock ticks on every beat of bars 9–12
  const ticks = [];
  for (let b = 9; b < 13; b++) for (let k = 0; k < 4; k++) ticks.push(T(b, k));

  const markers = {
    title: { t: ev.title, sync: 'av' },
    bus: { t: ev.bus, sync: 'v' },
    aplus: { t: ev.aplus, sync: 'av' },
    chaos: { t: ev.chaos, sync: 'av' },
    quiet: { t: ev.quiet, sync: 'v' },
    end: { t: ev.end, sync: 'av' },
  };

  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, clock, T, BEAT, S, m, chords, chordAt, ev, vo, thoughts, chaos, ticks, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
