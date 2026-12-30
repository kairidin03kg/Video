// npm run check : looks at the framing of every shot of src/film/film.ts without rendering it. It projects heads, feet and shadows through the camera of the shot.
// It warns about: a head cut by the edge, a figure in the air or under the ground, figures piled up, a face that is hidden or too small, a witness nobody can read,
// a figure beside the picture, a shot without a visible shadow. Fix every warning before anybody sees the stills. It cannot see hands or props: look at the stills too.
import { FILM as P1 } from "../src/film/film";
import type { Film as FT } from "../src/direct";
const FILM = process.env.PART ? require("../src/film/p" + process.env.PART)["P" + process.env.PART] as FT : P1;
import { HERO } from "../src/film/cast";
import { READABLE } from "../src/acting";
import { soil } from "../src/anim";
import { lean, sunFor, type Actor, type V3 } from "../src/stage";
const R2 = Math.PI / 180, sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
/** height of the ground: grass, path and the three steps of the porch */
const ground = (x: number, z: number) => 0;
type Cam = ReturnType<(typeof FILM.cuts)[number]["cam"]>;
/** world to picture: x and y from -1 to 1 (edges), d = distance along the lens */
const lens = (c: Cam) => { const f = unit(sub(c.look as V3, c.pos as V3)), r = unit(cross(f, [0, 1, 0])), u = cross(r, f), k = Math.tan((c.fov / 2) * R2); return (p: V3) => { const q = sub(p, c.pos as V3), d = dot(q, f); return { x: dot(q, r) / (d * k * (16 / 9)), y: dot(q, u) / (d * k), d }; }; };
const measure = (a: Actor, c: Cam) => { const S = a.spec!, h = a.h ?? S.heightM, m = h / S.H, P = a.pose ?? {}, az = Math.atan2(c.pos[0] - a.at[0], c.pos[2] - a.at[2]), t = lean(a.at, h, c.pos as V3), L = -(P.lean ?? 0) * R2, hip = P.hip ?? [0, 0], X0 = (P.head?.[0] ?? 0), Y0 = S.H - 0.5 + (P.head?.[1] ?? 0) - S.body.hip, X = hip[0] + X0 * Math.cos(L) - Y0 * Math.sin(L), Y = S.body.hip + hip[1] + X0 * Math.sin(L) + Y0 * Math.cos(L);
  const w = (x: number, y: number): V3 => [a.at[0] + (Math.cos(az) * x - Math.sin(az) * Math.sin(t) * y) * m, a.at[1] + Math.cos(t) * y * m, a.at[2] + (-Math.sin(az) * x - Math.cos(az) * Math.sin(t) * y) * m], pr = lens(c), o = pr(w(X, Y)), e = pr(w(X, Y + 0.5)), r = Math.hypot((e.x - o.x) * (16 / 9), e.y - o.y);
  let seen = 0, all = 0; for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) if (i * i + j * j <= 81) { all++; if (o.d > 0.05 && Math.abs(o.x + (i / 9) * r * (9 / 16)) <= 1 && Math.abs(o.y + (j / 9) * r) <= 1) seen++; }
  const yaw = (((P.yaw ?? 0) + (P.headYaw ?? 0) + 540) % 360) - 180, B = pr(w(0, S.body.hem + 0.5));
  return { a, name: S.name, h, x: o.x, y: o.y, d: o.d, size: r, seen: o.d > 0.05 ? seen / all : 0, back: Math.abs(yaw) > 100, body: B.d > 0.05 && Math.abs(B.x) < 1 && Math.abs(B.y) < 1, feet: pr(a.at) }; };
type M = ReturnType<typeof measure>;
const pct = (v: number) => Math.round(v * 100) + " %"; let total = 0;
FILM.cuts.forEach((c, i) => { const end = FILM.cuts[i + 1]?.from ?? FILM.dur, n = end - c.from, warn = new Map<string, number>(), add = (k: string) => warn.set(k, (warn.get(k) ?? 0) + 1), times = [0.1, 0.35, 0.67, 0.95], small: number[] = []; let shade = 0, worst: { p: number } = { p: 1 }, need = false;
  for (const q of times) { const t = Math.min(n - 1, Math.round(n * q)), f = c.from + t, s = c.shot(f, t), C = c.cam(f, t), acts = (s.actors ?? []).filter((a) => a.spec && !a.ghost), all = acts.map((a) => measure(a, C)), vis = all.filter((m) => m.seen > 0.04 || m.body), face = vis.filter((m) => !m.back), close = c.size === "close" || c.size === "insert";
    const main: M | undefined = face.find((m) => m.name === HERO.name && m.seen > 0) ?? [...face].sort((a, b) => b.size - a.size)[0], heroes = face.filter((m) => m.name === HERO.name), lead = heroes.length ? heroes.reduce((a, b) => (b.size > a.size ? b : a)) : main;
    for (const m of vis) { if (!m.back && m.seen > 0.04 && m.seen < 0.96) add(`${m.name}: the head is cut by the ${Math.abs(m.x) + m.size * 0.5625 > 1 && Math.abs(m.x) - 1 > Math.abs(m.y) - 1 ? (m.x > 0 ? "right" : "left") : m.y > 0 ? "top" : "bottom"} edge (${pct(m.seen)} of it is in the picture). Show the whole head or none of it`);
      else if (!m.back && m.seen <= 0.04 && c.size !== "insert") add(`${m.name}: the body is in the picture but the head is not. Tilt or move the camera, or frame only the hand with insert()`); }
    for (const m of all) { const g = ground(m.a.at[0], m.a.at[2]), up = m.a.at[1] - g; if (!m.a.on && up > 0.25) add(`${m.name}: the feet are ${up.toFixed(1)} m above the ground. Put him on the ground, or write on: "the bench" in the actor if he really stands on something`); if (up < -0.12) add(`${m.name}: the feet are ${(-up).toFixed(1)} m under the ground`); }
    if (acts.length > 1) for (const a of all) for (const b of all) if (a !== b && Math.hypot(a.a.at[0] - b.a.at[0], a.a.at[2] - b.a.at[2]) < 0.35 * Math.min(a.h, b.h)) { if (b.a.at[1] - a.a.at[1] > 0.3) add(`${b.name} stands on top of ${a.name}. Figures are never piled up: use copies() or crowd(), on the ground and in depth`); else if (a.a.at[1] <= b.a.at[1] && all.indexOf(a) < all.indexOf(b)) add(`${a.name} and ${b.name} stand in the same place. Move one of them about 1 m`); }
    if (lead && c.size !== "insert") { if (lead.size < (c.size === "wide" ? READABLE.main * 0.75 : READABLE.main) - 0.004) add(`${lead.name}: the main face is ${pct(lead.size)} of the height of the picture, too small to read (at least ${pct(c.size === "wide" ? READABLE.main * 0.75 : READABLE.main)}). Move the camera closer`);
      for (const m of vis) if (m !== lead && m.d < lead.d && Math.hypot((m.x - lead.x) * (16 / 9), m.y - lead.y) < m.size * 0.95) add(`${lead.name}: the main face is hidden behind the head of ${m.name}. Move one of them to the side`); }
    if (!close) { const w = face.filter((m) => m !== lead && m.seen > 0.5), bad = w.filter((m) => m.size < READABLE.witness - 0.002 && m.h > 0.8 * m.a.spec!.heightM); if (bad.length) { small.push(bad.length); worst.p = Math.min(worst.p, ...bad.map((m) => m.size)); }
      const hid = w.filter((m) => vis.some((q2) => q2 !== m && q2.d < m.d && Math.hypot((q2.x - m.x) * (16 / 9), q2.y - m.y) < q2.size * 0.7)).length; if (hid > w.length * 0.34) add(`${hid} of ${w.length} witnesses have the face hidden behind another head. Put the hero at one end of the group, open the gap or raise the camera`);
      for (const m of all) if (!vis.includes(m) && c.size !== "wide") add(`${m.name} is in the shot but outside the picture. Move him in, or take him out`);
      const pr = lens(C), sun = s.sun ?? sunFor(Math.max(0, ...acts.map((a) => a.h ?? a.spec!.heightM))), k = 1 / Math.tan(sun.el * R2); if ((lead?.size ?? 0) < 0.3 && acts.length) { need = true;
        if (!s.flat && acts.some((a) => { const h = a.h ?? a.spec!.heightM; return !a.noShadow && [0, 0.12, 0.25, 0.4, 0.6, 0.8].some((q2) => { const p = pr([a.at[0] - Math.sin(sun.az * R2) * h * k * q2, a.at[1], a.at[2] - Math.cos(sun.az * R2) * h * k * q2]); return p.d > 0 && Math.abs(p.x) < 0.98 && Math.abs(p.y) < 0.98; }); })) shade++; } } }
  if (small.length) add(`${Math.max(...small)} witness${Math.max(...small) > 1 ? "es" : ""} too small to read (the smallest face is ${(worst.p * 100).toFixed(1)} % of the height of the picture, at least ${pct(READABLE.witness)}). Fewer of them, closer, or crowdCam()`);
  if (need && !shade) add("no shadow of anybody can be seen. Show the feet and the ground beside them (wide() or a camera that looks lower), and do not switch the shadow off");
  // the same warning with slightly different numbers is one warning
  const seen = new Set<string>(), list = [...warn.keys()].filter((k) => { const id = k.replace(/[\d.]+/g, "#"); if (seen.has(id)) return false; seen.add(id); return true; }); total += list.length;
  console.log(`${String(i + 1).padStart(2)}  ${list.length ? "FIX" : "ok "}  ${c.name}`); for (const k of list) console.log(`         - ${k}`); });
console.log(total ? `\n${total} warning${total > 1 ? "s" : ""}. Fix them, run npm run check again, and only then take the stills.` : "\nNo warnings: no cut heads, nobody in the air, faces and shadows can be seen. Now look at the stills yourself.");
