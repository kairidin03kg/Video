// Parallel frame renderer. node tools/render.js scene outDir duration [width=1080] [workers=3] [t1,t2,... preview]
// Resumable: finished frames are skipped. Serves scene/ on loopback and blocks external requests.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path')
const [,,sc,out,dur,w='1080',nw='3',prev]=process.argv,root=path.resolve(sc),FPS=30,N=Math.ceil(+dur*FPS-1e-7)
fs.mkdirSync(out,{recursive:true});const M={'.js':'text/javascript','.html':'text/html','.jpg':'image/jpeg'}
const s=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),p=path.join(root,u==='/'?'index.html':u);if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':M[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(r)})
s.listen(0,'127.0.0.1',async()=>{const o='http://127.0.0.1:'+s.address().port
 const jobs=prev?prev.split(',').map(t=>[+t,`t${(+t).toFixed(2).padStart(5,'0')}.jpg`]):Array.from({length:N},(_,i)=>[i/FPS,String(i).padStart(6,'0')+'.jpg'])
 const todo=jobs.filter(j=>!fs.existsSync(path.join(out,j[1])));let k=0;const t0=Date.now()
 await Promise.all(Array.from({length:+nw},async()=>{const b=await chromium.launch(),g=await b.newPage();g.on('pageerror',e=>{console.error(e.message);process.exit(1)})
  await g.route('**/*',r=>r.request().url().startsWith(o+'/')?r.continue():r.abort());await g.goto(`${o}/?w=${w}`);await g.waitForFunction('window.ready===true',null,{timeout:120000})
  while(k<todo.length){const [t,n]=todo[k++],d=Buffer.from(await g.evaluate(t=>window.frame(t),t),'base64');fs.writeFileSync(path.join(out,n+'.tmp'),d);fs.renameSync(path.join(out,n+'.tmp'),path.join(out,n));if(k%60==0)console.log(k,'/',todo.length,((Date.now()-t0)/1000|0)+'s')}
  await b.close()}));console.log('done',todo.length,((Date.now()-t0)/1000|0)+'s');s.close()})
