// Рендер кадров: читает frames/*.svg (или список), пишет PNG в stdout для ffmpeg либо в файлы.
// node render.js <svgdir> <start> <end> <outpng|-> [workers]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const [dir, s, e, out, nw] = process.argv.slice(2);
  const start = +s, end = +e, W = +(nw || 4);
  const browser = await chromium.launch();
  const pages = [];
  for (let i = 0; i < W; i++) {
    const p = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
    await p.setContent('<html><body style="margin:0;background:#000"><div id="c"></div></body></html>');
    pages.push(p);
  }
  const results = new Map(); let next = start, written = start;
  const toStdout = out === '-';
  async function worker(p) {
    while (true) {
      const i = next++; if (i > end) return;
      const svg = fs.readFileSync(path.join(dir, String(i).padStart(5, '0') + '.svg'), 'utf8');
      await p.evaluate(s => { document.getElementById('c').innerHTML = s; }, svg);
      await p.evaluate(() => document.fonts.ready);
      const buf = await p.screenshot({ type: 'png', clip: { x: 0, y: 0, width: 1920, height: 1080 } });
      if (toStdout) {
        results.set(i, buf);
        while (results.has(written)) { const b = results.get(written); results.delete(written);
          if (!process.stdout.write(b)) await new Promise(r => process.stdout.once('drain', r)); written++; }
      } else fs.writeFileSync(out.replace('%d', String(i).padStart(5, '0')), buf);
    }
  }
  await Promise.all(pages.map(worker));
  await browser.close();
})();
