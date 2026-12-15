// Renders several stills of a composition with ONE bundle (much faster than one `remotion still` per frame) and makes a contact sheet.
//   node scripts/stills.mjs <entry> <Composition> <scale> <frame> [frame ...]     → out/s_<frame>.png + out/sheet.jpg (via python3)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import path from "node:path";

const [entry, id, scale, ...frames] = process.argv.slice(2);
const browserExecutable = process.env.REMOTION_BROWSER || "/opt/pw-browsers/chromium_headless_shell";
const serveUrl = await bundle({ entryPoint: path.resolve(entry), publicDir: path.resolve("public") });
const browser = await openBrowser("chrome", { browserExecutable, chromiumOptions: { gl: "swangle" } });
const comp = await selectComposition({ serveUrl, id, puppeteerInstance: browser, browserExecutable, chromiumOptions: { gl: "swangle" } });
for (const f of frames) {
  await renderStill({ composition: comp, serveUrl, frame: Number(f), output: `out/s_${f}.png`, scale: Number(scale), puppeteerInstance: browser, browserExecutable, chromiumOptions: { gl: "swangle" }, timeoutInMilliseconds: 240000 });
  console.log("still", f);
}
await browser.close({ silent: true });
execFileSync("python3", ["-c", `
import sys
from PIL import Image, ImageDraw
fs=sys.argv[1:]; ims=[Image.open(f"out/s_{f}.png").convert("RGB") for f in fs]; w,h=ims[0].size; n=len(ims); cols=min(n,4); rows=(n+cols-1)//cols
S=Image.new("RGB",(w*cols,h*rows),"black")
for i,(f,im) in enumerate(zip(fs,ims)):
  S.paste(im,((i%cols)*w,(i//cols)*h)); ImageDraw.Draw(S).text(((i%cols)*w+10,(i//cols)*h+10),"f"+f,fill="yellow")
W=1000 if cols>2 else 700
S.resize((W,int(W*S.size[1]/S.size[0]))).save("out/sheet.jpg")
`, ...frames]);
