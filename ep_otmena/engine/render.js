// node render.js TIMELINE.json OUT [chunk chunks] | --preview "t1,t2,..." OUTDIR
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const { spawn } = require('child_process');
const GRADE = "eq=saturation=0.8:gamma=0.97:contrast=0.95,colorbalance=rs=0.05:gs=0.0:bs=-0.05:rm=0.04:gm=-0.01:bm=-0.04,curves=all='0/0.06 0.5/0.52 1/0.96',split[a][b];[b]gblur=sigma=26,curves=all='0/0 0.7/0.05 1/0.5'[g];[a][g]blend=all_mode=screen:all_opacity=0.3,vignette=PI/5,noise=alls=5:allf=t,format=yuv420p";
(async () => {
  const tl = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, 'engine.html')); await p.waitForTimeout(200);
  const nShots = await p.evaluate(t => plan(t), tl);
  if (process.argv[3] === '--preview') {
    const times = process.argv[4].split(',').map(Number), out = process.argv[5]; fs.mkdirSync(out, { recursive: true });
    for (const T of times) { await p.evaluate(t => renderFrame(t), T); await p.screenshot({ path: path.join(out, 't_' + String(T.toFixed(2)).padStart(8, '0') + '.jpg'), type: 'jpeg', quality: 90 }); }
    console.log('shots', nShots, 'errors', errs.slice(0, 5)); await b.close(); return;
  }
  const out = process.argv[3], ci = +(process.argv[4] || 0), cn = +(process.argv[5] || 1), fps = 30;
  const total = Math.round(tl.total * fps), per = Math.ceil(total / cn), f0 = ci * per, f1 = Math.min(total, f0 + per);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-filter_complex', GRADE, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-r', String(fps), out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = f0; f < f1; f++) {
    await p.evaluate(t => renderFrame(t), f / fps);
    const buf = await p.screenshot({ type: 'jpeg', quality: 93 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if ((f - f0) % 600 === 0) console.log(`chunk ${ci}: ${f - f0}/${f1 - f0} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  console.log(`chunk ${ci} done ${((Date.now() - t0) / 1000).toFixed(0)}s errors`, errs.slice(0, 3)); await b.close();
})();
