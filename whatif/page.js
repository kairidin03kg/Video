// opens the film page in headless Chrome over a tiny local server
const http=require('http'),fs=require('fs'),path=require('path');const root=__dirname;
exports.open=async(w=1920,film=process.env.FILM||'')=>{const{chromium}=require('playwright');const s=http.createServer((q,r)=>{const f=path.normalize(path.join(root,decodeURIComponent(q.url.split('?')[0])));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.js':'text/javascript','.html':'text/html','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
 await new Promise(r=>s.listen(0,'127.0.0.1',r));const b=await chromium.launch(),p=await b.newPage();p.on('console',m=>{if(!/GPU stall/.test(m.text()))console.log('[page]',m.text().slice(0,900))});p.on('pageerror',e=>console.log('[error]',e.stack));
 await p.goto(`http://127.0.0.1:${s.address().port}/index.html?w=${w}&film=${film}`);await p.waitForFunction('window.ready',null,{timeout:60000});return{p,close:async()=>{await b.close();s.close()}}};
exports.save=(f,d)=>fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));
