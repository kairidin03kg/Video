// Papi's place: stone village house, garage with chalk door and the locked wardrobe, garden with the birthday table. z = 0 is the facade, +z towards the street. Metres.
import * as THREE from "three";
import type { Builder } from "./build";
import { house } from "./street";
import { rng } from "./tex";
export const DOOR_X = -1.63, BAG: [number, number, number] = [-0.62, 0.0, 1.55], ROUND: [number, number, number] = [-0.55, 0, 6.6], PARTY: [number, number, number] = [-5.6, 0, 6.4];
export const LEAF = { x: 2.8, y: 1.32, z: 0.27, w: 2.16, h: 2.42 }, GAR = { x: 6.1, back: -6.4 }, WARD: [number, number, number] = [6.1, 0, -5.75];
const WOOD = "#D9904E", BLUE = "#3F7FB8";
export type Fl = readonly [number, number, number, number];
const chair = (B: Builder, x: number, z: number, ry: number, col = "#F4E3C0") => B.frame(x, 0, z, ry, () => { for (const a of [-0.19, 0.19]) for (const b of [-0.19, 0.19]) B.box("planks", 0.045, 0.44, 0.045, a, 0, b, { col }); B.rbox("planks", 0.46, 0.05, 0.46, 0.02, 0, 0.44, 0, { col }); for (const a of [-0.19, 0.19]) B.box("planks", 0.045, 0.5, 0.045, a, 0.48, -0.2, { col }); for (const y of [0.62, 0.82]) B.rbox("planks", 0.42, 0.1, 0.03, 0.012, 0, y, -0.2, { col }); });
const plate = (B: Builder, x: number, y: number, z: number, cake = true) => { B.cyl("metal", 0.125, 0.09, 0.02, x, y, z, { col: "#FFFFFF", seg: 24 }); if (cake) { B.add("metal", new THREE.CylinderGeometry(0.1, 0.1, 0.075, 6, 1, false, 0, 1.05), x - 0.03, y + 0.055, z - 0.04, { col: "#8A4A2A" }); B.add("metal", new THREE.CylinderGeometry(0.103, 0.103, 0.02, 6, 1, false, 0, 1.05), x - 0.03, y + 0.1, z - 0.04, { col: "#FFF3E2" }); } };
const glass = (B: Builder, x: number, y: number, z: number, col: string) => B.cyl("metal", 0.036, 0.03, 0.11, x, y, z, { col });
const pot = (B: Builder, x: number, z: number, s = 1, fl: Fl[] = []) => { B.cyl("roof", 0.26 * s, 0.18 * s, 0.4 * s, x, 0, z, { col: "#E07A4A" }); B.cyl("roof", 0.29 * s, 0.29 * s, 0.07 * s, x, 0.36 * s, z, { col: "#E8875A" }); fl.push([x, 0.38 * s, z, 0.36 * s]); };

export function papi(B: Builder): { flowers: Fl[]; hedges: number[][] } {
  const fl: Fl[] = [], hedges: number[][] = [], R = rng(8);
  // ---- the house
  B.frame(-5, 0, 0, 0, () => house(B, { w: 11, d: 9, h: 5.6, wall: "stone", wc: "#FFE6B8", roof: "#E2603A", door: BLUE, near: true, win: "win1" }));
  for (const x of [-8.38, -5]) { B.box("planks", 1.5, 0.24, 0.3, x, 0.72, 0.24, { col: "#A9603A" }); fl.push([x, 0.94, 0.26, 1.35]); }
  for (const x of [-8.38, -5, DOOR_X]) { B.box("planks", 1.2, 0.2, 0.26, x, 3.42, 0.2, { col: "#A9603A" }); fl.push([x, 3.6, 0.22, 1.1]); }
  pot(B, DOOR_X - 1.15, 0.85, 1.1, fl); pot(B, DOOR_X + 1.2, 0.7, 0.9, fl); B.quad("mat", 0.9, 0.5, DOOR_X, 0.215, 0.52, { rx: -Math.PI / 2 });
  // ---- the garage: front wall with an opening of 4.4 m, two leaves swung open against the wall
  const gx = GAR.x, x0 = 1.55, x1 = 10.65, gh = 3.2, wc = "#FFD9A6"; const W = (w: number, h: number, x: number, y: number) => B.box("stone", w, h, 0.3, x, y, 0, { col: wc });
  W(3.9 - x0, gh, (x0 + 3.9) / 2, 0); W(x1 - 8.3, gh, (x1 + 8.3) / 2, 0); W(4.4, gh - 2.62, gx, 2.62); B.box("planks", 4.8, 0.22, 0.2, gx, 2.6, 0.16, { col: "#A9603A" });
  for (const x of [x0 + 0.15, x1 - 0.15]) B.box("stone", 0.3, gh, 6.6, x, 0, -3.3, { col: wc }); B.box("stone", x1 - x0, gh, 0.3, gx, 0, GAR.back - 0.35, { col: wc });
  B.box("planks", x1 - x0 - 0.6, gh, 0.05, gx, 0, GAR.back - 0.14, { col: "#C98A55" }); for (const s of [-1, 1]) B.box("planks", 0.05, gh, 6.1, gx + s * (x1 - x0 - 0.66) / 2, 0, -3.3, { col: "#D79A62" });
  B.box("planks", x1 - x0, 0.1, 6.9, gx, gh, -3.3, { col: "#A86E42" }); for (let i = 0; i < 4; i++) B.box("planks", x1 - x0 - 0.6, 0.2, 0.18, gx, gh - 0.2, -1 - i * 1.6, { col: "#8A5432" });
  B.box("slabs", x1 - x0 - 0.3, 0.05, 6.6, gx, -0.02, -3.2, { col: "#D9CFC0" }); B.gable("roof", x1 - x0 + 0.9, 8.0, 2.2, gx, gh, -3.3, { col: "#D4532F", wall: "stone", wallCol: wc, over: 0.45 });
  const leaf = (x: number) => { B.box("planks", 2.3, 2.6, 0.07, x, 0.02, 0.2, { col: "#1F5E50" }); for (const y of [0.02, 2.5]) B.box("planks", 2.34, 0.13, 0.05, x, y, 0.245, { col: "#8A5432" }); for (const s of [-1, 1]) B.box("planks", 0.13, 2.6, 0.05, x + s * 1.12, 0.02, 0.245, { col: "#8A5432" }); }; leaf(LEAF.x); leaf(9.42);
  B.box("slabs", 5.2, 0.05, 3.4, gx, -0.02, 1.85, { col: "#F2E6CC" });
  // wardrobe at the back with chains; the padlock itself moves and is an actor
  B.frame(WARD[0], 0, WARD[2], 0, () => { const C1 = "#8A4A2E", C2 = "#A85E38"; B.rbox("planks", 2.1, 2.5, 0.8, 0.04, 0, 0.08, 0, { col: C1 }); B.rbox("planks", 2.36, 0.16, 0.96, 0.05, 0, 2.54, 0.02, { col: C2 }); B.rbox("planks", 1.7, 0.16, 0.7, 0.05, 0, 2.7, 0.02, { col: C1 }); B.rbox("planks", 2.3, 0.18, 0.92, 0.04, 0, 0.0, 0.02, { col: C2 });
    for (const s of [-1, 1]) { B.rbox("planks", 0.95, 2.16, 0.06, 0.03, s * 0.5, 0.24, 0.41, { col: C2 }); for (const [y, h] of [[0.38, 0.8], [1.34, 0.9]]) B.rbox("planks", 0.68, h, 0.04, 0.03, s * 0.5, y, 0.445, { col: C1 }); B.ball("metal", 0.05, s * 0.1, 1.62, 0.5, { col: "#F5C64A" }); }
    B.quad("glowgap", 0.05, 2.1, 0, 1.3, 0.452); const N = 17; for (const k of [0, 1]) for (let i = 0; i < N; i++) { const t = i / (N - 1), x = -1.02 + t * 2.04, y = (k ? 1.78 - t * 1.05 : 0.73 + t * 1.05); B.tor("metal", 0.062, 0.02, x, y, 0.5 + (i % 2) * 0.012, { rz: (k ? -0.47 : 0.47), ry: i % 2 ? 1.1 : 0, col: i % 2 ? "#C9CDDC" : "#9EA6BE" }); } });
  // shelves, tools, tyres, boxes under a sheet
  for (const y of [1.25, 1.95]) { B.box("planks", 2.2, 0.07, 0.42, 3.15, y, -6.15, { col: "#E0A368" }); for (let i = 0; i < 6; i++) B.cyl("metal", 0.1, 0.1, 0.16 + R() * 0.12, 2.3 + i * 0.34, y + 0.07, -6.15, { col: ["#E5482A", "#3E8FE0", "#F2B32C", "#5BB56A", "#FFFFFF", "#8E6EC0"][(i + Math.round(y)) % 6] }); }
  B.box("planks", 2.1, 0.09, 0.8, 9.2, 0.86, -5.9, { col: "#E0A368" }); for (const x of [8.25, 10.1]) B.box("planks", 0.1, 0.86, 0.7, x, 0, -5.9, { col: "#A86E42" }); B.rbox("metal", 0.6, 0.26, 0.3, 0.04, 9.1, 0.95, -5.9, { col: "#E5482A" }); B.tor("metal", 0.1, 0.02, 9.1, 1.24, -5.9, { arc: Math.PI, col: "#3A3558" }); for (let i = 0; i < 5; i++) B.box("metal", 0.05, 0.42 + (i % 2) * 0.14, 0.03, 8.5 + i * 0.32, 1.6, -6.42, { col: i % 2 ? "#C9CDDC" : "#F2B32C" });
  for (let i = 0; i < 3; i++) B.tor("metal", 0.3, 0.1, 2.5, 0.12 + i * 0.2, -4.6, { rx: Math.PI / 2, col: "#3A3558" }); B.rbox("planks", 0.7, 0.55, 0.6, 0.02, 3.5, 0, -5.8, { col: "#D9A566" }); B.rbox("planks", 0.55, 0.42, 0.5, 0.02, 3.45, 0.55, -5.85, { col: "#C98A4A" });
  B.bar("metal", [gx, gh, -3.4], [gx, 2.75, -3.4], 0.012, { col: "#3A3558" }); B.cyl("metal", 0.06, 0.26, 0.16, gx, 2.6, -3.4, { col: "#1F7A7A" }); B.ball("glow", 0.09, gx, 2.6, -3.4, { col: "#FFF2C0" });
  // ---- the garden: gravel path, low wall, fence, washing line with bunting
  B.box("checker", 1.9, 0.05, 23, DOOR_X, -0.02, 12.6); B.box("slabs", 10.5, 0.045, 5.2, -3.9, -0.02, 6.4, { col: "#FFF1D4" }); B.box("slabs", 5.4, 0.04, 2.2, 2.6, -0.02, 1.5, { col: "#FFF1D4" });
  for (const [a, b] of [[-22, -3.4], [0.2, 22]]) { const w = b - a; B.box("stone", w, 0.78, 0.45, (a + b) / 2, 0, 24.2, { col: "#F0DDB8" }); const k = Math.round(w / 0.78); for (let i = 0; i < k; i++) B.rbox("stone", w / k - 0.02, 0.17, 0.62, 0.05, a + (i + 0.5) * (w / k), 0.77, 24.2, { col: i % 3 ? "#FFF0D2" : "#EBCF9E" }); }
  hedges.push([-21.8, 12, 0.95, 1.35, 23.6], [21.8, 12, 0.95, 1.35, 23.6]); for (const [x, w] of [[-9.6, 1.6], [-6.7, 1.5]]) { B.box("planks", w, 0.1, 0.8, x, 0, 0.7, { col: "#7A4A2E" }); fl.push([x, 0.08, 0.7, w]); }
  const post = (x: number, z: number, h: number) => { B.cyl("planks", 0.055, 0.07, h, x, 0, z, { col: "#FFF6E6" }); B.ball("metal", 0.09, x, h + 0.04, z, { col: "#FFC93A" }); };
  const flags = (a: number[], b: number[], sag: number, n: number) => { const P = (t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t], ry = Math.atan2(-(b[2] - a[2]), b[0] - a[0]); for (let i = 0; i < n; i++) { const p = P(i / n), q = P((i + 1) / n); B.bar("metal", p, q, 0.012, { col: "#FFFFFF" }); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-0.15, 0, 0, 0, -0.36, 0.03, 0.15, 0, 0, 0.15, 0, -0.004, 0, -0.36, 0.026, -0.15, 0, -0.004], 3)); g.computeVertexNormals(); const m = P((i + 0.5) / n); B.add("metal", g, m[0], m[1], m[2], { ry, col: ["#FF5A4A", "#FFC93A", "#3E8FE0", "#5BC46A", "#FF8FC0"][i % 5] }); } };
  // ---- the famous suitcase
  pot(B, 1.05, 1.1, 1.15, fl); pot(B, -9.9, 2.0, 1.2, fl); for (let i = 0; i < 9; i++) fl.push([5 + R() * 13, 0, 12 + R() * 9, 0.4], [-18 + R() * 7, 0, 5 + R() * 15, 0.4]);
  return { flowers: fl, hedges };
}
export function bag(B: Builder, x: number, z: number, ry: number) { B.frame(x, 0, z, ry, () => { const C = "#B5652E", D = "#7A3E1E"; B.rbox("metal", 0.72, 0.5, 0.24, 0.05, 0, 0.02, 0, { col: C, col2: "#8F4C22" }); for (const s of [-0.22, 0.22]) { B.rbox("metal", 0.07, 0.52, 0.26, 0.02, s, 0.01, 0, { col: D }); B.rbox("metal", 0.1, 0.07, 0.03, 0.01, s, 0.36, 0.13, { col: "#F5C64A" }); } for (const a of [-1, 1]) for (const b of [0, 1]) B.rbox("metal", 0.12, 0.1, 0.26, 0.03, a * 0.31, 0.01 + b * 0.42, 0, { col: "#F0C48A" }); B.tor("metal", 0.1, 0.02, 0, 0.53, 0, { arc: Math.PI, col: D }); B.quad("tag0", 0.2, 0.14, 0.02, 0.2, 0.127); B.cyl("metal", 0.06, 0.06, 0.006, -0.11, 0.12, 0.127, { rx: Math.PI / 2, col: "#3E8FE0" }); }); }
