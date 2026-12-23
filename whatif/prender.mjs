// Быстрый рендер куска: node prender.mjs <world> <from> <to> <fps> <rs> <out.mp4>   (ss=1, mb=1)
import puppeteer from 'puppeteer-core';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {spawn} from 'node:child_process';
const [dir,from,to,fps,rs,out]=process.argv.slice(2),ROOT=path.resolve(dir);
const type=u=>/\.js/.test(u)?'text/javascript':/woff2/.test(u)?'font/woff2':'text/html';
const srv=http.createServer((q,r)=>fs.readFile(path.join(ROOT,path.normalize('/'+q.url.split('?')[0])),(e,d)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':type(q.url)});r.end(d);}));
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const br=await puppeteer.launch({executablePath:process.env.CHROME,headless:true,protocolTimeout:0,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),pg=await br.newPage();
pg.on('pageerror',e=>console.log('[err]',e.message));
await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html?ss=1&rs=${rs}&mb=1`,{timeout:0});await pg.waitForFunction('window.ready',{timeout:0});
const F=+fps,i0=Math.round(+from*F),i1=Math.round(+to*F);
const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-c:v','mjpeg','-framerate',fps,'-i','-','-vf','scale=1920:1080:flags=lanczos,unsharp=5:5:0.6','-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p',out],{stdio:['pipe','inherit','inherit']}),s=Date.now();
for(let i=i0;i<i1;i++){const b=Buffer.from(await pg.evaluate(t=>window.renderAt(t),i/F),'base64');if(!ff.stdin.write(b))await new Promise(r=>ff.stdin.once('drain',r));if((i-i0)%25===0)console.log(`${i-i0+1} / ${i1-i0}  ${Math.round((Date.now()-s)/(i-i0+1))} ms`);}
ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log('DONE',out);await br.close();srv.close();
