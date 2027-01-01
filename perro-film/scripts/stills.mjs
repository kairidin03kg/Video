// npm run stills [-- half|full] : one still per shot into out/stills/, taken two thirds into the shot. Look at them before you render any video.
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
const scale = process.argv.includes("full") ? 1 : 0.5, out = path.resolve("out/stills"), gl = process.env.GL || "angle";
fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(out)) if (/^shot_\d+.*\.jpg$/.test(f)) fs.unlinkSync(path.join(out, f));
const starts = [...execSync("npx tsx scripts/shotlist.ts", { encoding: "utf8" }).matchAll(/^\s*\d+\s+frame\s+(\d+)\s/gm)].map((m) => +m[1]);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") }), browser = await openBrowser("chrome", { chromiumOptions: { gl } });
const composition = await selectComposition({ serveUrl, id: "Film", puppeteerInstance: browser });
for (let i = 0; i < starts.length; i++) {
  const end = starts[i + 1] ?? composition.durationInFrames, frame = Math.floor(starts[i] + (end - starts[i]) * 0.67), file = path.join(out, `shot_${String(i + 1).padStart(2, "0")}_f${frame}.jpg`);
  await renderStill({ composition, serveUrl, output: file, frame, imageFormat: "jpeg", jpegQuality: 92, scale, puppeteerInstance: browser, chromiumOptions: { gl }, timeoutInMilliseconds: 180000 });
  console.log(path.relative(process.cwd(), file));
}
await browser.close({ silent: true });
process.exit(0);
