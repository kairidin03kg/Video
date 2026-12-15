const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1280,height:720}}); p.on('console',m=>console.log(m.text())); p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/'+process.argv[2]); await p.waitForFunction('window.done',{timeout:60000});
const t=Date.now(); await p.screenshot({path:process.argv[3]}); console.log('ok',Date.now()-t,'ms'); await b.close();})();
