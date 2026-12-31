// (every second frame: the film moves on twos) node scripts/chunks2.mjs [с] [по]  — полный рендер кусками по 100 кадров в out/c/NNNN.mp4; готовые куски пропускаются
import { bundle } from "@remotion/bundler"; import { renderMedia, selectComposition, openBrowser } from "@remotion/renderer"; import path from "node:path"; import fs from "node:fs";
const o = { browserExecutable: "/opt/pw-browsers/chromium_headless_shell", chromiumOptions: { gl: "swangle" } }; const DIR = "out/c" + (process.env.PART ?? ""); fs.mkdirSync(DIR, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") }), b = await openBrowser("chrome", o), composition = await selectComposition({ serveUrl, id: process.env.PART ? "P" + process.env.PART : "Film", puppeteerInstance: b, ...o });
const N = composition.durationInFrames, A = +(process.argv[2] ?? 0), B = +(process.argv[3] ?? N);
for (let i = A; i < Math.min(B, N); i += 100) { const out = `${DIR}/${String(i).padStart(4, "0")}.mp4`; if (fs.existsSync(out)) continue; const t = Date.now();
  await renderMedia({ composition, serveUrl, codec: "h264", crf: 14, x264Preset: "veryfast", imageFormat: "jpeg", jpegQuality: 96, muted: true, frameRange: [i, Math.min(i + 98, N - 1)], outputLocation: out + ".part.mp4", concurrency: 3, everyNthFrame: 2, puppeteerInstance: b, timeoutInMilliseconds: 180000, logLevel: "error", ...o });
  fs.renameSync(out + ".part.mp4", out); console.log(new Date().toISOString().slice(11, 19), out, ((Date.now() - t) / 1000).toFixed(0) + "s"); }
console.log("ALL DONE", N); process.exit(0);
