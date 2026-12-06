// node render.js OUT_DIR [fps] [onlyTimes comma-separated]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const out = process.argv[2]; const fps = +(process.argv[3] || 30); const only = process.argv[4];
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) });
  await p.goto('file://' + path.resolve(__dirname, 'scene.html')); await p.waitForTimeout(300);
  const times = only ? only.split(',').map(Number) : null;
  const total = 34.0, n = times ? times.length : Math.round(total * fps);
  const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    const T = times ? times[i] : i / fps;
    await p.evaluate(t => renderFrame(t), T);
    await p.screenshot({ path: path.join(out, (times ? 't_' + T.toFixed(2) : String(i).padStart(5, '0')) + '.jpg'), type: 'jpeg', quality: 94 });
    if (!times && i % 150 === 0) console.log('frame', i, '/', n, ((Date.now() - t0) / 1000).toFixed(0) + 's');
  }
  if (errs.length) console.log('ERRORS', errs.slice(0, 5));
  await b.close();
})();
