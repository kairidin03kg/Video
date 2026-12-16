// node ep5frames.js outdir mode   — mode=mid: 1 кадр на шот (середина)
const { chromium } = require('playwright');
(async () => { const [out, mode, ...ts] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => console.log('LOG', m.text()));
  await p.goto('http://localhost:8765/ep5.html'); await p.waitForFunction('window.done', { timeout: 60000 });
  let times = ts.map(Number);
  if (mode === 'mid') { const S = await p.evaluate('window.SHOTS'), D = await p.evaluate('window.DUR'); times = S.map((t, i) => (t + (S[i + 1] ?? D)) / 2); }
  let i = 0; for (const t of times) { const t0 = Date.now(); await p.evaluate(t => window.frame(t), t); await p.screenshot({ path: `${out}/f${String(i++).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 80 }); if (i < 3) console.log('ms', Date.now() - t0); }
  console.log('n', times.length); await b.close(); })();
