// node render.js page.html out.png — рисует страницу в Chrome и сохраняет canvas
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const [page, out] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage();
  p.on('console', (m) => console.log('console:', m.text())); p.on('pageerror', (e) => console.log('ERROR:', e.message));
  await p.goto('file://' + path.resolve(page)); await p.waitForFunction('window.DONE === true', null, { timeout: 15000 });
  const data = await p.evaluate(() => document.getElementById('c').toDataURL('image/png'));
  fs.writeFileSync(out, Buffer.from(data.split(',')[1], 'base64')); await b.close(); console.log('saved', out);
})();
