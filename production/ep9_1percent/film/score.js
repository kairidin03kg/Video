// EP9 «What If You Got 1% Stronger Every Day for 10 Years?» — 9:23, голос Kokoro (../audio/full/vo.wav)
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const LINES = node ? require('./lines.js') : globalThis.LINES;
  const FPS = 24, FORMAT = '16:9', STYLE = 'flat';
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const DURATION = Number(typeof process !== 'undefined' && process.env.EP9_DUR) || 563.4;
  const S = {};
  for (const l of LINES) { if (!S[l.sec]) S[l.sec] = [l.s, l.e]; S[l.sec][1] = l.e; }
  const markers = {};
  for (const k of Object.keys(S)) markers[k.replace(/\W+/g, '_').toLowerCase()] = { t: S[k][0], sync: 'v' };
  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, S, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
