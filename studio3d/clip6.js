// node clip6.js page.html startSec endSec fps out.mp4 — кусок видео через window.frame(t)
const { chromium } = require('playwright'); const { spawn } = require('child_process');
(async () => {
  const [page, a, b, fps, out] = process.argv.slice(2); const F = +fps, i0 = Math.round(+a * F), i1 = Math.round(+b * F);
  const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8765/' + page); await p.waitForFunction('window.done', { timeout: 60000 });
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', fps, '-i', '-', '-c:v', 'libx264', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-crf', '19', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = i0; i < i1; i++) { await p.evaluate(t => window.frame(t), i / F); const buf = await p.screenshot({ type: 'jpeg', quality: 93 });
    if (i % 300 === 0) console.log('f', i, i1); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await br.close(); console.log('done', out);
})();
