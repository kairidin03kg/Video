const { chromium } = require('playwright');
(async()=>{const [out,...qs]=process.argv.slice(2); const b=await chromium.launch();
for(const q of qs){const p=await b.newPage({viewport:{width:1600,height:900}}); p.on('pageerror',e=>console.log('ERR',q,e.message));
await p.goto('http://localhost:8765/sheet2d.html?'+q); await p.waitForFunction('window.done',{timeout:30000});
await p.screenshot({path:`${out}/${q.replace(/[&=]/g,'_')}.png`}); await p.close();} await b.close();})();
