// node stills.js out_dir t1 t2 ... — контрольные кадры по времени
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const [out, ...ts] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('console', m => console.log('console:', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.resolve(__dirname, 'index.html') + '?render');
  await p.evaluate(() => window.ready);
  for (const t of ts) {
    const d = await p.evaluate(t => { renderAt(+t); return document.getElementById('c').toDataURL('image/png'); }, t);
    fs.writeFileSync(path.join(out, `t_${(+t).toFixed(2)}.png`), Buffer.from(d.split(',')[1], 'base64'));
  }
  await b.close();
})();
