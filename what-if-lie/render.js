// node render.js full out.mp4   |   node render.js sheet out.jpg t1 t2 ...
const {chromium}=require('playwright'),{spawn,execFileSync}=require('child_process'),fs=require('fs'),path=require('path');
const FPS=30,tl=JSON.parse(fs.readFileSync(__dirname+'/timeline.json'));const [mode,out,...ts]=process.argv.slice(2);
async function page(b){const p=await b.newPage();p.on('pageerror',e=>{console.error('ERR',e.message);process.exit(1)});await p.goto('file://'+__dirname+'/index.html');await p.evaluate(t=>boot(t),tl);return p}
const shot=async(p,t)=>Buffer.from((await p.evaluate(t=>{draw(t);return cv.toDataURL('image/jpeg',.95)},t)).slice(23),'base64');
(async()=>{const tmp=fs.mkdtempSync(require('os').tmpdir()+'/wi-');
 if(mode=='sheet'){const b=await chromium.launch(),p=await page(b);for(let i=0;i<ts.length;i++)fs.writeFileSync(`${tmp}/${String(i).padStart(3,'0')}.jpg`,await shot(p,+ts[i]));await b.close();
  execFileSync('ffmpeg',['-v','error','-y','-i',tmp+'/%03d.jpg','-vf',`scale=800:-1,tile=3x${Math.ceil(ts.length/3)}`,'-frames:v','1',out])}
 else{const N=Math.round(tl.dur*FPS),K=4;await Promise.all([...Array(K).keys()].map(async k=>{const b=await chromium.launch(),p=await page(b);const f=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',`${tmp}/${k}.mp4`],{stdio:['pipe','inherit','inherit']});
  for(let i=Math.floor(N*k/K);i<Math.floor(N*(k+1)/K);i++){if(!f.stdin.write(await shot(p,i/FPS)))await new Promise(r=>f.stdin.once('drain',r))}f.stdin.end();await new Promise(r=>f.on('close',r));await b.close()}));
  fs.writeFileSync(tmp+'/l.txt',[0,1,2,3].map(k=>`file '${tmp}/${k}.mp4'`).join('\n'));execFileSync('ffmpeg',['-v','error','-y','-f','concat','-safe','0','-i',tmp+'/l.txt','-i',__dirname+'/audio/mix.wav','-c:v','copy','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',out])}
 fs.rmSync(tmp,{recursive:true})})();
