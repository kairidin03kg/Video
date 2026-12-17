// Сборка: сортирует шоты и отдаёт кадр движку.
(function () {
  Film.SHOTS.sort((a, b) => a.t0 - b.t0);
  Studio.film({
    post: { paper: 0, vignette: 0, grain: 0.03 },
    fadeOut: 1.2,
    draw(ctx, t) { Film.render(ctx, t); },
  });
})();
