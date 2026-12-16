// EP8 (10 мин, 2D): "What If You Ran a Marathon Every Day for a Year?"
// Единый источник времени — озвучка (../audio/out10/lines.json -> timeline.js через make_timeline.py).
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const TL = node ? require('./timeline.js') : globalThis.TIMELINE;
  const FPS = 24;
  const FORMAT = '16:9';
  const STYLE = 'flat';
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const DURATION = Math.round(TL.duration * 100) / 100;
  const SHOTS = TL.shots;
  // разделы (для музыки и board)
  const S = {};
  for (const sh of SHOTS) { if (!S[sh.sec]) S[sh.sec] = [sh.t0, sh.t1]; S[sh.sec][1] = sh.t1; }
  // маркеры: вспышки и удары
  const markers = {};
  SHOTS.forEach((sh, i) => { if ((sh.p.fx || '').includes('flash') && !sh.p.cut) markers['flash' + i] = { t: sh.t0, sync: 'v' }; });
  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, SHOTS, LINES: TL.lines, S, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
