// Oil storm short · CHECKS WITHOUT RENDERING: camera path and contacts on every frame.
//   esbuild shorts/oil_storm/checks.ts --bundle --platform=node --outfile=out/oil_checks.cjs && node out/oil_checks.cjs
// Exit 0 = all PASS, 1 = something FAILS.
import * as THREE from "three";
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, lathe, capsuleAir, plane, type P3 } from "../../checkers/contacts";
import { solvePose, DIM, type Pose3, type V3 } from "../../kit/character/skeleton";
import { camAt, CUTS, FRAMES, HEIGHT, D_SCALE, SHOTS, MAST_AT, MAST_R, BARREL_STORM, BARREL_DAY, BARREL_RAIL, barrelRadius, barrelLid, STOVE, wordAt, shotById, type ShotId } from "./layout";
import { cookPose, captainPose, deckhandPose, HAND_R } from "./acting";
import { COOK, CAPTAIN, DECKHAND } from "./cast";

const m = (p: V3 | THREE.Vector3): P3 => (Array.isArray(p) ? [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE] : [p.x * D_SCALE, p.y * D_SCALE, p.z * D_SCALE]);
const joints = (pose: Pose3, F: number) => { const c = camAt(F).pos.map((v) => v / D_SCALE);
  return solvePose(pose, new THREE.Vector3(c[0] - pose.hips[0], c[1] - pose.hips[1] - 1.5, c[2] - pose.hips[2]).normalize()); };
type Cap = { x: number; z: number; y0: number; y1: number; r: number };
const body = (pose: Pose3 | null, width = 1): Cap[] => { if (!pose) return []; const x = pose.hips[0] * D_SCALE, z = pose.hips[2] * D_SCALE, y = pose.hips[1], hr = DIM.headR + DIM.inkHead;
  return [{ x, z, y0: y * D_SCALE, y1: (y + 1.3) * D_SCALE, r: 0.365 * width * D_SCALE }, { x, z, y0: (y + 1.5) * D_SCALE, y1: (y + 2.2 - hr) * D_SCALE, r: hr * D_SCALE }]; };
const air = (A: Cap[], B: Cap[]) => { let w = Infinity; for (const a of A) for (const b of B) w = Math.min(w, capsuleAir(a, b)); return w; };
const barrel = (at: [number, number]): Cap[] => [{ x: at[0], z: at[1], y0: 0, y1: 0.9, r: barrelRadius(0.45) }];
const mast: Cap[] = [{ x: MAST_AT[0], z: MAST_AT[1], y0: 0, y1: 12, r: MAST_R }];
const stove: Cap[] = [{ x: STOVE.at[0], z: STOVE.at[1], y0: 0, y1: STOVE.h, r: Math.hypot(STOVE.w, STOVE.d) / 2 }];
const ANKLE = 0.034 * D_SCALE;

const span = (id: ShotId) => ({ from: shotById(id).f0, to: shotById(id).f1 - 1 });
const people = [
  { name: "cook", pose: cookPose, w: COOK.style.width },
  { name: "captain", pose: captainPose, w: CAPTAIN.style.width },
  { name: "deckhand", pose: deckhandPose, w: DECKHAND.style.width },
] as const;
const castOf = (n: string) => SHOTS.filter((s) => s.space === "deck" && (s.cast as string[]).includes(n));

// stance(): one foot carries the weight (flat on the deck), the other is relaxed with the heel up, resting on its TOE
const weightKey = (q: Pose3) => (q.footR.p[1] <= q.footL.p[1] ? "R" : "L") as "R" | "L";
const feet = people.flatMap((p) => castOf(p.name).map((s) => ({
  name: `${p.name} weight foot (${s.id})`, ...span(s.id), ground: ANKLE,
  foot: (F: number) => { const q = p.pose(F); return q ? m(q[weightKey(q) === "R" ? "footR" : "footL"].p) : ([0, ANKLE, 0] as P3); },
  // the cook pivots towards the barrel on "grabbed": a quick turn on the spot, the foot swivels with him
  maxSlide: p.name === "cook" && s.id === "buckets" ? 0.03 : undefined })));
const toes = people.flatMap((p) => castOf(p.name).map((s) => ({
  name: `${p.name} free toe on the deck (${s.id})`, ...span(s.id), surface: plane(ANKLE), maxGap: 0.01,
  point: (F: number) => { const q = p.pose(F)!; const j = joints(q, F); return m(weightKey(q) === "R" ? j.toeL : j.toeR); } })));

const grab = wordAt("grabbed", 1) + 4;
const touches = (["handR", "handL"] as const).map((k) => ({ name: `cook ${k} on the barrel (buckets, after the grab)`, from: grab, to: shotById("buckets").f1 - 1,
  point: (F: number) => m(joints(cookPose(F)!, F)[k]), radius: HAND_R, surface: lathe([BARREL_STORM[0], 0, BARREL_STORM[1]], barrelLid(), (h) => barrelRadius(h)), maxGap: 0.03 }));

const barrelFor = (id: ShotId) => (id === "galley" || id === "ladle" ? BARREL_DAY : id === "buckets" || id === "roar" ? BARREL_STORM : BARREL_RAIL);
const clear = SHOTS.filter((s) => s.space === "deck").flatMap((s) => {
  const cs = people.filter((p) => (s.cast as string[]).includes(p.name)), out: { name: string; from: number; to: number; air: (F: number) => number; minAir?: number }[] = [];
  for (let i = 0; i < cs.length; i++) {
    const a = cs[i];
    out.push({ name: `${a.name} ↔ mast (${s.id})`, ...span(s.id), air: (F) => air(body(a.pose(F), a.w), mast) });
    out.push({ name: `${a.name} ↔ stove (${s.id})`, ...span(s.id), air: (F) => air(body(a.pose(F), a.w), stove) });
    if (!(a.name === "cook" && s.id === "buckets")) out.push({ name: `${a.name} ↔ barrel (${s.id})`, ...span(s.id), air: (F) => air(body(a.pose(F), a.w), barrel(barrelFor(s.id))) });
    for (let j = i + 1; j < cs.length; j++) { const b = cs[j]; out.push({ name: `${a.name} ↔ ${b.name} (${s.id})`, ...span(s.id), minAir: 0.05, air: (F) => air(body(a.pose(F), a.w), body(b.pose(F), b.w)) }); }
  }
  return out; });

const cam = checkCamera({ frames: FRAMES, height: HEIGHT, shot: (F) => camAt(Math.min(F, FRAMES - 1)), cuts: CUTS.filter((f) => f !== shotById("film").f0) /* ripples → film is one continuous push-in, not a cut */, limits: { maxCuts: 12 } });
const con = checkContacts({ frames: FRAMES, touches: [...touches, ...toes], feet, clear });
console.log(["CAMERA", ...cam.lines, "", "CONTACTS", ...con.lines, "", `RESULT: ${cam.pass && con.pass ? "PASS" : "FAIL"}`].join("\n"));
process.exit(cam.pass && con.pass ? 0 : 1);
