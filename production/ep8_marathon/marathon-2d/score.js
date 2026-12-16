// EP8 "What If You Ran a Marathon Every Day for a Year?" — 2D-версия (без Blender), первые 22.7 с.
// Звук: готовый микс (голос Kokoro + музыка/SFX) из ../audio/mix.m4a -> out/music.wav (см. song.js).
// Тайминги сцен = реплики диктора (../audio/lines.json), чтобы картинка и голос не расходились.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const FPS = 30;
  const FORMAT = '16:9';
  const STYLE = 'flat';
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const clock = MU.makeClock({ bpm: 120, offset: 0 });
  const { T, BEAT } = clock;
  const DURATION = 22.7;
  // сцены (секунды)
  const S = { s1: [0, 4.6], s2: [4.6, 8.4], s3: [8.4, 12.88], s4: [12.88, 16.5], s5: [16.5, 22.7] };
  // реплики (для подписей и рта тренера)
  const vo = [
    { at: 0.5, end: 4.3, text: 'Day three hundred sixty five. The whole stadium is on its feet.', who: 'narrator' },
    { at: 4.6, end: 7.6, text: 'You have run a full marathon. Every single day.', who: 'narrator' },
    { at: 8.4, end: 12.58, text: 'Rewind. Day one. Kilometer five. Your legs just quit.', who: 'narrator' },
    { at: 12.88, end: 14.7, text: "Your coach doesn't even look up.", who: 'narrator' },
    { at: 14.75, end: 16.2, text: 'Again tomorrow.', who: 'coach' },
    { at: 16.5, end: 21.9, text: 'One marathon burns about two thousand six hundred calories. A whole day of food.', who: 'narrator' },
  ];
  const ev = { flash: 8.4, cut2: 4.6, cut4: 12.88, cut5: 16.5, km5: 10.2, quit: 11.4, again: 14.75, kcal: 17.4 };
  const markers = {
    rewind: { t: ev.flash, sync: 'v' },
    coach: { t: ev.cut4, sync: 'v' },
    kcal: { t: ev.cut5, sync: 'v' },
  };
  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, clock, T, BEAT, S, vo, ev, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
