// node shots.js out_dir "query1" "query2" ... — рендер страниц sheet.html?query → PNG
const { chromium } = require('playwright');
(async()=>{const [out,...qs]=process.argv.slice(2); const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const q of qs){const p=await b.newPage({viewport:{width:1280,height:720}}); p.on('pageerror',e=>console.log('ERR',q,e.message));
await p.goto('http://localhost:8765/sheet.html?'+q); await p.waitForFunction('window.done',{timeout:60000});
await p.screenshot({path:`${out}/${q.replace(/[&=]/g,'_')}.png`}); await p.close();}
await b.close();})();
