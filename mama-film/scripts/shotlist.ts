// npm run shotlist : prints the shot table of src/film/film.ts and checks it against the style: rhythm, camera, card angles and witnesses. No render needed.
import { FILM as P1 } from "../src/film/film";
import type { Film as FT } from "../src/direct";
const FILM = process.env.PART ? require("../src/film/p" + process.env.PART)["P" + process.env.PART] as FT : P1;
import { HERO } from "../src/film/cast";
const n = FILM.cuts.length, L = FILM.cuts.map((c, i) => ((FILM.cuts[i + 1]?.from ?? FILM.dur) - c.from) / 30), S = [...L].sort((a, b) => a - b), med = n % 2 ? S[(n - 1) / 2] : (S[n / 2 - 1] + S[n / 2]) / 2, pc = (k: number) => Math.round((100 * k) / n);
// the hero in the middle of the shot (or the biggest figure when he is not there), how much its face is turned to the camera, and how many other figures there are
const look = FILM.cuts.map((c, i) => { const t = Math.round(L[i] * 15), f = c.from + t, p = c.cam(f, t).pos, A = (c.shot(f, t).actors ?? []).filter((a) => a.spec), big = (a: (typeof A)[number]) => (a.h ?? a.spec!.heightM) / Math.hypot(p[0] - a.at[0], p[2] - a.at[2]), m = A.find((a) => a.spec!.name === HERO.name) ?? [...A].sort((a, b) => big(b) - big(a))[0];
  return { yaw: m ? Math.round((m.pose?.yaw ?? 0) + (m.pose?.headYaw ?? 0)) : null, others: Math.max(0, A.length - 1) }; });
const noWit: number[] = [];
FILM.cuts.forEach((c, i) => { const w = c.size !== "insert" && c.size !== "close" && !look[i].others; if (w) noWit.push(i + 1); console.log(`${String(i + 1).padStart(2)}  frame ${String(c.from).padStart(4)}  ${L[i].toFixed(2)} s  ${(c.size ?? "-").padEnd(6)}  push ${c.push ?? 0}  card ${look[i].yaw === null || c.size === "insert" ? "  - " : String(look[i].yaw).padStart(4)}  on "${c.on ?? "-"}"  ${c.name}${w ? "   <- no witness" : ""}`); });
const push = pc(FILM.cuts.filter((c) => c.push).length), ins = pc(FILM.cuts.filter((c) => c.size === "insert").length), front = pc(FILM.cuts.filter((c, i) => c.size !== "insert" && look[i].yaw !== null && Math.abs(look[i].yaw!) < 12).length);
console.log(`\n${n} shots, ${(FILM.dur / 30).toFixed(1)} s, middle shot ${med.toFixed(2)} s (style 1.4 to 1.8), longest ${S[n - 1].toFixed(2)} s, push-ins ${push} % (35 to 45), inserts ${ins} % (12 to 18), frontal ${front} % (15 or less)`);
console.log(noWit.length ? `Medium and wide shots without a witness: ${noWit.join(", ")}` : "Every medium and wide shot has a witness.");
console.log("Next: npm run check (cut heads, figures in the air, small faces, missing shadows).");
if (n < 10) console.log("Fewer than 10 shots: the percentages mean little in a clip this short.");
