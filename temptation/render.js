// Usage: node render.js preview t1 t2 ...   -> PNGs in out/preview
//        node render.js video                -> out/frames.mp4 (silent, 30 fps)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const TL = { duration: 36.96, fps: 30 };

(async () => {
  const mode = process.argv[2] || 'preview';
  const out = path.join(__dirname, 'out');
  fs.mkdirSync(path.join(out, 'preview'), { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('console', m => console.log('[page]', m.text()));
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  await page.goto('file://' + path.join(__dirname, 'render.html'));
  await page.evaluate(() => window.ready);
  const grab = async t => {
    const data = await page.evaluate(t => { window.render(t); return document.getElementById('c').toDataURL('image/jpeg', 0.93); }, t);
    return Buffer.from(data.split(',')[1], 'base64');
  };
  if (mode === 'preview') {
    for (const a of process.argv.slice(3)) {
      fs.writeFileSync(path.join(out, 'preview', `t${a}.jpg`), await grab(parseFloat(a)));
    }
  } else {
    const n = process.argv[4] ? parseInt(process.argv[4]) : Math.round(TL.duration * TL.fps), f0 = process.argv[3] ? parseInt(process.argv[3]) : 0;
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(TL.fps), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', path.join(out, process.argv[5] || 'frames.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = f0; f < n; f++) {
      const buf = await grab(f / TL.fps);
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (f % 150 === 0) console.log('frame', f, '/', n);
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
  }
  await browser.close();
})();
