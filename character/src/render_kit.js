// node character/src/render_kit.js — рендерит модельный лист и ключевой арт героя «Кит»
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd(), __dirname, '/home/user/Video/project'] }));
const path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => console.log('console:', m.text()));
  await p.goto('file://' + path.resolve(__dirname, 'kit_sheet.html') + '?render');
  for (const [mode, name] of [['sheet', 'Кит_модельный_лист.png'], ['keyart', 'Кит_ключевой_арт.png']]) {
    const d = await p.evaluate(m => window.render(m), mode);
    fs.writeFileSync(path.resolve(__dirname, '..', name), Buffer.from(d.split(',')[1], 'base64'));
    console.log('ok', name);
  }
  await b.close();
})();
