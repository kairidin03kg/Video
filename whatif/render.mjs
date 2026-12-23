// node render.mjs engine sheet "0.5,3,7" sheet.jpg      contact sheet (seconds), look at it before you render
// node render.mjs engine stills "0.5,3" stills/         single half-size frames
// node render.mjs engine preview preview.mp4 [from] [to] half size, about 4x faster
// node render.mjs engine video picture.mp4               full 1920x1080, 30 fps
// First argument = the world folder (engine, or examples/fight). Needs: npm install, Google Chrome, ffmpeg on the PATH. Set CHROME=path if Chrome is somewhere unusual.
import puppeteer from 'puppeteer-core';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {spawn} from 'node:child_process';
const [dir,mode,a,b,c]=process.argv.slice(2),half=mode!=='video',ROOT=path.resolve(dir||'');
if(!dir||!fs.existsSync(path.join(ROOT,'index.html'))||!['sheet','stills','preview','video'].includes(mode)||!a)throw Error('usage: node render.mjs <engine|examples/fight> sheet "1,2" out.jpg | stills "1,2" folder | preview out.mp4 [from] [to] | video out.mp4');
const exe=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome'].find(p=>p&&fs.existsSync(p));
if(!exe)throw Error('Google Chrome not found, set the CHROME variable');
const type=u=>/\.js/.test(u)?'text/javascript':/woff2/.test(u)?'font/woff2':'text/html';
const srv=http.createServer((q,r)=>fs.readFile(path.join(ROOT,path.normalize('/'+q.url.split('?')[0])),(e,d)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':type(q.url)});r.end(d);}));
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const br=await puppeteer.launch({executablePath:exe,headless:true,protocolTimeout:600000,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),pg=await br.newPage();
pg.on('console',m=>console.log('[page]',m.text()));pg.on('pageerror',e=>console.log('[err]',e.message));
await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html?ss=${process.env.SS||(mode==='preview'?1:2)}&rs=${half?.5:1}`,{timeout:600000});await pg.waitForFunction('window.ready',{timeout:600000});
const shot=t=>pg.evaluate(t=>window.renderAt(t),t),ts=()=>a.split(',').map(Number);
if(mode==='sheet'){const jpg=await pg.evaluate(async ts=>{const C=Math.min(4,ts.length),w=480,h=270,S=Object.assign(document.createElement('canvas'),{width:C*w,height:Math.ceil(ts.length/C)*h}),g=S.getContext('2d');
  for(const[i,t]of ts.entries()){const m=new Image();m.src='data:image/jpeg;base64,'+window.renderAt(t);await m.decode();const x=i%C*w,y=Math.floor(i/C)*h;g.drawImage(m,x,y,w,h);g.font='900 24px Arial';g.lineWidth=6;g.strokeStyle='#000';g.strokeText(t+'s',x+10,y+30);g.fillStyle='#fff';g.fillText(t+'s',x+10,y+30);}
  return S.toDataURL('image/jpeg',.9).slice(23);},ts());fs.writeFileSync(b||'sheet.jpg',Buffer.from(jpg,'base64'));console.log('saved',b||'sheet.jpg');}
else if(mode==='stills'){const o=b||'stills';fs.mkdirSync(o,{recursive:true});for(const t of ts()){fs.writeFileSync(path.join(o,`t_${t.toFixed(2)}.jpg`),Buffer.from(await shot(t),'base64'));console.log('saved',path.join(o,`t_${t.toFixed(2)}.jpg`));}}
else{const fps=30,D=await pg.evaluate('DURATION'),i0=Math.round((half&&+b||0)*fps),i1=Math.round((half&&+c||D)*fps);
  const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-c:v','mjpeg','-framerate',String(fps),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-colorspace','bt709','-movflags','+faststart',a],{stdio:['pipe','inherit','inherit']}),s=Date.now();
  for(let i=i0;i<i1;i++){if(!ff.stdin.write(Buffer.from(await shot(i/fps),'base64')))await new Promise(r=>ff.stdin.once('drain',r));if((i-i0)%30===0){const k=(Date.now()-s)/(i-i0+1);console.log(`frame ${i-i0+1} of ${i1-i0}   ${Math.round(k)} ms each   ${Math.ceil(k*(i1-i)/60000)} min left`);}}
  ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log('saved',a,Math.round((Date.now()-s)/1000)+' s');}
await br.close();srv.close();
