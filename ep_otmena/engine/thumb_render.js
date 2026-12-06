// node thumb_render.js OUT_DIR [A,B,C]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const out = process.argv[2], ks = (process.argv[3] || 'A,B,C').split(',');
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.join(__dirname, 'thumb.html'));
  for (const k of ks) {
    await p.evaluate(k => renderThumb(k), k);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: `${out}/thumb_${k}.png` });
    console.log('ok', k);
  }
  await b.close();
})();
