// node clip.js page.html?query dur fps out.mp4 — кадры через window.frame(t) → ffmpeg
const { chromium } = require('playwright'); const { spawn } = require('child_process');
(async () => {
  const [page, dur, fps, out] = process.argv.slice(2); const N = Math.round(+dur * +fps);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8765/' + page); await p.waitForFunction('window.done', { timeout: 60000 });
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', fps, '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < N; i++) { await p.evaluate(t => window.frame(t), i / +fps); const buf = await p.screenshot({ type: 'jpeg', quality: 95 });
    if (i % 150 === 0) console.log('f', i, N); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('done', N);
})();
