// AI-тест (1 мин): холодное открытие EP8 на картинках OpenAI. Звук — готовый микс EP8 (голос + музыка + SFX), обрезанный.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const FPS = 24, FORMAT = '16:9', STYLE = 'flat';
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const DURATION = 58.1;
  const S = { 'COLD OPEN': [0, 44.02], 'FLASHBACK': [44.02, DURATION] };
  const markers = { flash: { t: 36.97, sync: 'v' }, flashback: { t: 44.02, sync: 'v' } };
  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, S, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
