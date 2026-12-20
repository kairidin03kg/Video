const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
 p.on('pageerror', e => console.log('ERR', e.message));
 await p.goto('file://' + path.resolve(__dirname, 'index.html') + '?render'); await p.evaluate(() => window.ready);
 const d = await p.evaluate(() => { drawSheet(); return document.getElementById('c').toDataURL('image/png'); });
 fs.mkdirSync(process.argv[2], { recursive: true }); fs.writeFileSync(path.join(process.argv[2], 'Тоша_модельный_лист.png'), Buffer.from(d.split(',')[1], 'base64')); await b.close(); })();
