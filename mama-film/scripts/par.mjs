// PART=2 node scripts/par.mjs [workers] [chunk] : every second frame, several browsers (each has its own GPU process), finished chunks are skipped
import { bundle } from "@remotion/bundler"; import { renderMedia, selectComposition, openBrowser } from "@remotion/renderer"; import path from "node:path"; import fs from "node:fs";
const o = { browserExecutable: "/opt/pw-browsers/chromium_headless_shell", chromiumOptions: { gl: "swangle" } }, id = "P" + process.env.PART, DIR = "out/c" + process.env.PART; fs.mkdirSync(DIR, { recursive: true });
const K = +(process.argv[2] ?? 4), S = +(process.argv[3] ?? 200), serveUrl = await bundle({ entryPoint: path.resolve((process.env.SRC ?? "src") + "/index.ts"), publicDir: path.resolve("public") }); let next = 0;
await Promise.all([...Array(K)].map(async () => { const b = await openBrowser("chrome", o), composition = await selectComposition({ serveUrl, id, puppeteerInstance: b, ...o }), N = composition.durationInFrames;
  for (;;) { const i = next; next += S; if (i >= N) break; const out = `${DIR}/${String(i).padStart(5, "0")}.mp4`; if (fs.existsSync(out)) continue; const t = Date.now();
    await renderMedia({ composition, serveUrl, codec: "h264", crf: 14, x264Preset: "veryfast", imageFormat: "jpeg", jpegQuality: 95, muted: true, everyNthFrame: 2, frameRange: [i, Math.min(i + S - 1, N - 1)], outputLocation: out + ".part.mp4", concurrency: 1, puppeteerInstance: b, timeoutInMilliseconds: 240000, logLevel: "error", ...o });
    fs.renameSync(out + ".part.mp4", out); console.log(new Date().toISOString().slice(11, 19), out, ((Date.now() - t) / 1000).toFixed(0) + "s"); } }));
console.log("ALL DONE"); process.exit(0);
