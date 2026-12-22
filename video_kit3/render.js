// node video_kit2/render.js [full|preview]  — кадры в video_kit2/frames/
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd(), __dirname, '/home/user/Video/project'] }));
const path = require('path'), fs = require('fs'), { execSync } = require('child_process');
const mode = process.argv[2] || 'full';
(async () => {
  const dur = {}; for (let i = 0; i < 13; i++) dur[i] = +execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 ${__dirname}/vo/vo_${i}.wav`).toString();
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.resolve(__dirname, 'index.html') + '?render'); const talk = JSON.parse(fs.readFileSync(path.join(__dirname, 'talk.json'))); await p.evaluate(([d, tk]) => { window.VODUR = d; window.TALK = tk; return window.ready(); }, [dur, talk]);
  const patch = mode === 'patch'; const dir = path.join(__dirname, mode === 'preview' ? 'preview' : 'frames'); if (!patch) { fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir); }
  let list = mode === 'full' ? [...Array(900).keys()] : process.argv.slice(3).map(Number);
  let from = 0; if (patch) { const [a, z] = list; from = Math.max(0, a - 90); list = []; for (let i = a; i <= z; i++) list.push(i); } // patch A Z: перерисовать отрезок, разогрев 3 с
  let last = -1;
  for (let i = from; i <= Math.max(...list); i++) { // всегда по порядку: пружины и события
    const want = list.includes(i);
    const d = await p.evaluate(([i, w]) => w ? window.frame(i) : (window.frame(i), ''), [i, want]);
    if (want) fs.writeFileSync(path.join(dir, `f${String(i).padStart(4, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64'));
    if (mode === 'full' && i % 150 === 0) console.log('frame', i);
  }
  if (!patch) fs.writeFileSync(path.join(__dirname, 'events.json'), JSON.stringify(await p.evaluate(() => window.EV)));
  await b.close(); console.log('done');
})();
