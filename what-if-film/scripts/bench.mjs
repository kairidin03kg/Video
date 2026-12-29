// node scripts/bench.mjs — время одного кадра при разных настройках (один браузер, без записи)
import { bundle } from "@remotion/bundler"; import { renderFrames, selectComposition } from "@remotion/renderer"; import path from "node:path"; import fs from "node:fs";
const X="/opt/pw-browsers/chromium_headless_shell"; const o={browserExecutable:X,chromiumOptions:{gl:"swangle"}};
const serveUrl=await bundle({entryPoint:path.resolve("src/index.ts"),publicDir:path.resolve("public")});
const composition=await selectComposition({serveUrl,id:"Film",...o});
const conc=+process.argv[2]; const T=[]; fs.mkdirSync("out/b",{recursive:true});
await renderFrames({composition,serveUrl,inputProps:{},outputDir:path.resolve("out/b"),imageFormat:"jpeg",jpegQuality:95,frameRange:[200,223],concurrency:conc,onStart(){},onFrameUpdate(){T.push(Date.now())},timeoutInMilliseconds:180000,logLevel:"error",...o});
const n=T.length,k=Math.floor(n/3); console.log("conc",conc,"steady s/frame",((T[n-1]-T[k])/1000/(n-1-k)).toFixed(2),"startup+first",0); process.exit(0);
