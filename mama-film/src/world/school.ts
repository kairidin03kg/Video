// Maple Street School and its yard (z = 0 is the facade, +z is towards the street, x to the right). Metres.
import * as THREE from "three";
import type { Builder } from "./build";
import { rng } from "./tex";
const TEAL = "#1F7A7A", TEAL_D = "#155B60", CREAM = "#FFF3D6", BRICK = "#D0714C", ROOF = "#E2603A", WHITE = "#FFF6E6";

function schoolWindow(B: Builder, x: number, y: number, z: number, w: number, h: number, box: boolean) {
  B.box("stone", w + 0.5, 0.22, 0.34, x, y - 0.24, z + 0.06, { col: "#FFF3D8" }); B.box("stone", w + 0.42, 0.34, 0.2, x, y + h + 0.02, z + 0.06, { col: "#FFF3D8" }); B.box("stone", 0.4, 0.46, 0.26, x, y + h - 0.02, z + 0.08, { col: "#F3C98E" });
  B.quad("win0", w, h, x, y + h / 2, z + 0.03); const f = 0.11; // frame
  for (const s of [-1, 1]) B.box("metal", f, h, 0.14, x + s * (w / 2 - f / 2), y, z + 0.08, { col: TEAL }); B.box("metal", w, f, 0.14, x, y, z + 0.08, { col: TEAL }); B.box("metal", w, f, 0.14, x, y + h - f, z + 0.08, { col: TEAL });
  B.box("metal", 0.07, h, 0.1, x, y, z + 0.075, { col: TEAL }); B.box("metal", w, 0.07, 0.1, x, y + h * 0.62, z + 0.075, { col: TEAL });
  if (box) { B.box("planks", w * 0.92, 0.26, 0.34, x, y - 0.5, z + 0.22, { col: "#C06A3A" }); return [x, y - 0.24, z + 0.24, w * 0.86] as const; } return null;
}
export type FlowerRow = readonly [number, number, number, number];
export function school(B: Builder): { flowers: FlowerRow[] } {
  const fl: FlowerRow[] = [], W = 30, H = 7.6, D = 13;
  B.box("stone", W, H - 0.9, D, 0, 0.9, -D / 2, { col: CREAM }); B.box("brick", W + 0.16, 1.0, D + 0.16, 0, 0, -D / 2, { col: BRICK }); B.box("stone", W + 0.34, 0.16, D + 0.34, 0, 1.0, -D / 2, { col: "#FFF3D8" });
  B.box("stone", W + 0.22, 0.24, D + 0.22, 0, 4.18, -D / 2, { col: "#F5D7A0" }); for (const s of [-1, 1]) for (const z of [0, -D]) for (let i = 0; i < 9; i++) B.box("stone", i % 2 ? 0.7 : 1.0, 0.72, 0.16, s * (W / 2 - (i % 2 ? 0.33 : 0.48)), 1.2 + i * 0.72, z + (z ? -0.05 : 0.05), { col: "#F6CF93" });
  B.box("stone", W + 0.5, 0.35, D + 0.5, 0, H - 0.3, -D / 2, { col: "#FFF3D8" });
  // windows: 8 on the front, more on the sides and the back
  for (const x of [-12.1, -6.7, 6.7, 12.1]) { fl.push(schoolWindow(B, x, 1.75, 0, 2.9, 1.95, true)!); schoolWindow(B, x, 5.05, 0, 2.9, 1.8, false); }
  for (const s of [-1, 1]) B.frame((s * W) / 2, 0, -D / 2, (s * Math.PI) / 2, () => { for (const x of [-3.6, 0, 3.6]) { schoolWindow(B, x, 1.75, 0, 2.2, 1.95, false); schoolWindow(B, x, 5.05, 0, 2.2, 1.8, false); } });
  B.frame(0, 0, -D, Math.PI, () => { for (const x of [-12, -7, 7, 12, -2.4, 2.4]) { schoolWindow(B, x, 1.75, 0, 2.6, 1.95, false); schoolWindow(B, x, 5.05, 0, 2.6, 1.8, false); } });
  // roof with everything the high shot sees
  B.hip("roof", W + 1.5, D + 1.5, 3.7, 0, H + 0.05, -D / 2, { col: ROOF }); B.box("planks", W + 1.5, 0.12, D + 1.5, 0, H - 0.02, -D / 2, { col: "#F6E3C0" });
  for (const z of [0.82, -D - 0.82]) { B.bar("metal", [-W / 2 - 0.8, H + 0.06, z], [W / 2 + 0.8, H + 0.06, z], 0.1, { col: TEAL }); } for (const x of [-W / 2 - 0.8, W / 2 + 0.8]) B.bar("metal", [x, H + 0.06, 0.82], [x, H + 0.06, -D - 0.82], 0.1, { col: TEAL });
  for (const x of [-W / 2 + 0.22, W / 2 - 0.22, -3.6, 3.6]) { B.bar("metal", [x, 0.2, 0.2], [x, H - 0.45, 0.2], 0.065, { col: TEAL }); B.bar("metal", [x, H - 0.45, 0.2], [x, H + 0.02, 0.78], 0.065, { col: TEAL }); for (const y of [1.6, 3.6, 5.8]) B.box("metal", 0.2, 0.07, 0.2, x, y, 0.17, { col: TEAL_D }); }
  const ry = (z: number) => H + 0.05 + 3.7 * (1 - Math.abs(z + D / 2) / ((D + 1.5) / 2));
  for (const x of [-9.5, 9.5]) { B.box("brick", 1.1, 2.6, 0.9, x, ry(-8.6) - 0.5, -8.6, { col: BRICK }); B.box("stone", 1.4, 0.18, 1.2, x, ry(-8.6) + 2.05, -8.6, { col: "#FFF3D8" }); for (const s of [-0.28, 0.28]) B.cyl("roof", 0.16, 0.2, 0.5, x + s, ry(-8.6) + 2.2, -8.6, { col: "#E8875A" }); }
  const a = Math.atan2(3.7, (D + 1.5) / 2); for (const x of [-11, -6.8, 6.8, 11]) B.frame(x, ry(-2.6) + 0.02, -2.6, 0, () => { B.box("metal", 1.5, 0.16, 1.9, 0, 0, 0, { rx: a, col: TEAL }); B.add("win2", new THREE.PlaneGeometry(1.24, 1.62), 0, 0.2, 0.08, { rx: a - Math.PI / 2, uv: "keep", col: "#D8ECFF" }); });
  for (const x of [-4.6, 4.9]) { B.cyl("metal", 0.22, 0.28, 0.6, x, ry(-9) - 0.1, -9, { col: "#C9D3DA" }); B.cyl("metal", 0.38, 0.38, 0.12, x, ry(-9) + 0.55, -9, { col: "#AEBBC6" }); }
  B.bar("metal", [7.4, ry(-6.6) - 0.1, -6.5], [7.4, ry(-6.6) + 2.4, -6.5], 0.035, { col: "#8E93A8" }); for (const [y, w] of [[2.3, 0.5], [2.0, 0.7], [1.7, 0.9]]) B.bar("metal", [7.4 - w, ry(-6.6) + y, -6.5], [7.4 + w, ry(-6.6) + y, -6.5], 0.025, { col: "#8E93A8" });
  // entrance bay with clock, sign, doors, bell gable
  const bw = 6.6, bz = 1.5, bh = 8.6; B.box("stone", bw, bh - 0.9, 4, 0, 0.9, bz - 2, { col: "#FFF6DF" }); B.box("brick", bw + 0.16, 1.0, 4.1, 0, 0, bz - 2, { col: BRICK }); B.box("stone", bw + 0.3, 0.16, 4.2, 0, 1.0, bz - 2, { col: "#FFF3D8" });
  for (const s of [-1, 1]) for (let i = 0; i < 10; i++) B.box("stone", i % 2 ? 0.55 : 0.8, 0.74, 0.14, s * (bw / 2 - (i % 2 ? 0.26 : 0.38)), 1.2 + i * 0.74, bz + 0.04, { col: "#F6CF93" });
  B.frame(0, bh, bz - 3.6, Math.PI / 2, () => B.gable("roof", 8.4, bw + 1.1, 2.6, -1.1, 0, 0, { wall: "stone", wallCol: "#FFEFC9", over: 0.5, col: ROOF }));
  for (const s of [-1, 1]) B.bar("planks", [s * (bw / 2 + 0.55), bh + 0.04, bz + 0.56], [0, bh + 2.72, bz + 0.56], 0.13, { col: TEAL });
  B.box("stone", bw + 0.3, 0.26, 0.4, 0, bh - 0.35, bz + 0.02, { col: "#FFF3D8" });
  B.cyl("metal", 1.12, 1.12, 0.2, 0, 7.02 - 0.1, bz + 0.09, { rx: Math.PI / 2, col: TEAL, seg: 48 }); B.add("clock", new THREE.CircleGeometry(0.98, 48), 0, 7.02, bz + 0.2, { uv: "keep" }); B.tor("metal", 1.0, 0.07, 0, 7.02, bz + 0.2, { col: "#FFD88A" });
  B.rbox("metal", 5.9, 1.0, 0.16, 0.06, 0, 4.85, bz + 0.1, { col: TEAL }); B.quad("sign", 5.66, 0.8, 0, 5.35, bz + 0.19);
  // bell in the gable
  B.box("metal", 0.95, 1.15, 0.1, 0, bh + 0.35, bz + 0.02, { col: "#3A3F6B" }); B.cyl("metal", 0.13, 0.36, 0.5, 0, bh + 0.62, bz + 0.14, { col: "#F5B63A" }); B.ball("metal", 0.09, 0, bh + 0.58, bz + 0.14, { col: "#C27A1E" }); B.bar("metal", [-0.42, bh + 1.18, bz + 0.14], [0.42, bh + 1.18, bz + 0.14], 0.045, { col: TEAL_D });
  // porch: steps, columns, canopy, double doors
  for (let i = 0; i < 3; i++) B.box("slabs", 5.4 - i * 0.7, 0.2, 2.6 - i * 0.55, 0, i * 0.2, bz + 1.3 - i * 0.275, { col: "#FFF1D4" });
  for (const s of [-1, 1]) { B.box("planks", 1.28, 1.98, 0.12, s * 0.67, 0.62, bz + 0.05, { col: "#2A9390" }); B.quad("win0", 0.8, 0.72, s * 0.67, 2.14, bz + 0.13); B.box("planks", 1.28, 0.62, 0.1, s * 0.67, 2.78, bz + 0.05, { col: "#2A9390" }); B.quad("win0", 1.08, 0.44, s * 0.67, 3.09, bz + 0.12); for (const [y, h] of [[0.86, 0.9]]) { B.box("planks", 0.86, h, 0.05, s * 0.67, y, bz + 0.12, { col: "#1C6D70" }); } B.bar("metal", [s * 0.17, 1.55, bz + 0.19], [s * 0.17, 2.1, bz + 0.19], 0.035, { col: "#FFD15A" }); B.box("stone", 0.34, 3.0, 0.3, s * 1.52, 0.6, bz + 0.08, { col: "#FFF3D8" });
    B.cyl("stone", 0.17, 0.21, 2.95, s * 2.15, 0.62, bz + 1.15, { col: "#FFF3D8" }); B.box("stone", 0.56, 0.2, 0.56, s * 2.15, 0.6, bz + 1.15, { col: "#FFF3D8" }); B.box("stone", 0.56, 0.18, 0.56, s * 2.15, 3.5, bz + 1.15, { col: "#FFF3D8" }); B.ball("glow", 0.16, s * 1.95, 2.9, bz + 0.3, { col: "#FFF2C0" }); B.cyl("metal", 0.05, 0.13, 0.16, s * 1.95, 3.04, bz + 0.3, { col: TEAL_D });
    B.cyl("roof", 0.36, 0.25, 0.55, s * 2.95, 0, bz + 1.7, { col: "#E8875A" }); fl.push([s * 2.95, 0.5, bz + 1.7, 0.42]); }
  B.box("stone", 2.74, 0.2, 0.3, 0, 2.6, bz + 0.08, { col: "#FFF3D8" });   // low lintel under the transom: anyone over 2.4 m meets it with the forehead
  B.box("stone", 3.4, 0.3, 0.34, 0, 3.4, bz + 0.1, { col: "#FFF3D8" }); B.box("metal", 5.2, 0.2, 1.75, 0, 3.68, bz + 0.75, { col: TEAL }); B.box("metal", 5.3, 0.08, 1.85, 0, 3.88, bz + 0.77, { col: "#F2EBDC" });
  B.quad("mat", 1.9, 0.9, 0, 0.612, bz + 0.75, { rx: -Math.PI / 2 });
  return { flowers: fl };
}

function bike(B: Builder, x: number, z: number, col: string, ry: number) {
  B.frame(x, 0, z, ry, () => { const r = 0.31, p = (a: number, b: number) => [a, b, 0]; for (const wx of [-0.5, 0.5]) { B.tor("metal", r, 0.032, wx, r + 0.03, 0, { col: "#3A3558" }); B.tor("metal", r - 0.045, 0.012, wx, r + 0.03, 0, { col: "#E9E6F2" }); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI; B.bar("metal", [wx - Math.cos(a) * r, r + 0.03 - Math.sin(a) * r, 0], [wx + Math.cos(a) * r, r + 0.03 + Math.sin(a) * r, 0], 0.005, { col: "#D9D6E6" }); } }
    const crank = p(-0.05, 0.3), seat = p(-0.2, 0.78), head = p(0.34, 0.82), rear = p(-0.5, 0.34), front = p(0.5, 0.34); for (const [a, b] of [[crank, seat], [crank, head], [seat, head], [rear, crank], [rear, seat], [head, front]]) B.bar("metal", a, b, 0.026, { col }); B.bar("metal", seat, p(-0.225, 0.9), 0.018, { col: "#C9C6DA" }); B.rbox("metal", 0.26, 0.065, 0.15, 0.03, -0.23, 0.89, 0, { col: "#3A3558" }); B.bar("metal", head, p(0.32, 0.98), 0.018, { col: "#C9C6DA" }); B.bar("metal", [0.32, 0.98, -0.24], [0.32, 0.98, 0.24], 0.017, { col: "#C9C6DA" }); for (const s of [-1, 1]) B.bar("metal", [0.32, 0.98, s * 0.17], [0.27, 0.98, s * 0.28], 0.026, { col: "#3A3558" }); B.cyl("metal", 0.09, 0.09, 0.02, -0.05, 0.29, 0.04, { rx: Math.PI / 2, col: "#C9C6DA" }); B.bar("metal", [-0.05, 0.3, 0.05], [0.04, 0.18, 0.05], 0.012, { col: "#8E8AA5" }); B.box("metal", 0.1, 0.025, 0.08, 0.04, 0.16, 0.09, { col: "#3A3558" }); if (col === "#FF6FA0") { B.box("planks", 0.24, 0.19, 0.28, 0.52, 0.72, 0, { col: "#E8B06A" }); } });
}
export function bench(B: Builder, x: number, z: number, ry: number) { B.frame(x, 0, z, ry, () => { for (const s of [-0.75, 0.75]) { B.box("metal", 0.07, 0.42, 0.42, s, 0, 0, { col: TEAL_D }); B.box("metal", 0.07, 0.5, 0.06, s, 0.42, -0.2, { rx: -0.12, col: TEAL_D }); } for (let i = 0; i < 4; i++) B.rbox("planks", 1.9, 0.05, 0.1, 0.02, 0, 0.42, -0.14 + i * 0.12, { col: "#E9A15A" }); for (let i = 0; i < 3; i++) B.rbox("planks", 1.9, 0.1, 0.045, 0.02, 0, 0.54 + i * 0.14, -0.19 - i * 0.02, { col: "#E9A15A" }); }); }
export function bin(B: Builder, x: number, z: number) { B.cyl("metal", 0.28, 0.24, 0.78, x, 0.04, z, { col: "#2A9390" }); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; B.box("metal", 0.05, 0.7, 0.03, x + Math.sin(a) * 0.275, 0.08, z + Math.cos(a) * 0.275, { ry: a, col: "#1C6D70" }); } B.tor("metal", 0.28, 0.035, x, 0.82, z, { rx: Math.PI / 2, col: "#FFD15A" }); B.cyl("metal", 0.26, 0.26, 0.02, x, 0.8, z, { col: "#2C2A4A" }); B.box("glow", 0.16, 0.16, 0.01, x, 0.45, z + 0.29, { col: "#FFF6E0" }); }

export const FLAGPOLE: [number, number] = [-9.2, 9.5];
export const STUCK_BALL: [number, number, number] = [1.75, 4.22, 2.86];
export function yard(B: Builder): { flowers: FlowerRow[]; hedges: number[][] } {
  const fl: FlowerRow[] = [], hedges: number[][] = [], R = rng(41);
  // checker path from the porch to the gate, with kerb stones
  B.box("checker", 3, 0.06, 20.2, 0, -0.02, 13.95); for (const s of [-1, 1]) for (let i = 0; i < 27; i++) B.rbox("stone", 0.2, 0.13, 0.7, 0.03, s * 1.62, -0.02, 4.25 + i * 0.75, { col: "#FFF0D2" });
  B.box("checker", 9, 0.055, 2.4, 0, -0.02, 4.0);
  // flagpole on a round flower bed
  const [px, pz] = FLAGPOLE; B.cyl("stone", 1.35, 1.42, 0.34, px, 0, pz, { col: "#FFF0D2", seg: 28 }); B.cyl("planks", 1.16, 1.16, 0.06, px, 0.3, pz, { col: "#7A4A2E", seg: 28 }); B.cyl("stone", 0.3, 0.38, 0.4, px, 0.3, pz, { col: "#FFF3D8" }); B.cyl("metal", 0.04, 0.075, 6.0, px, 0.3, pz, { col: "#F4F2FA" }); B.ball("metal", 0.12, px, 6.38, pz, { col: "#FFC93A" }); B.box("metal", 0.12, 0.06, 0.04, px, 1.5, pz + 0.08, { col: "#C9C6DA" }); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; fl.push([px + Math.cos(a) * 0.82, 0.34, pz + Math.sin(a) * 0.82, 0.25]); }
  // basketball half court
  B.box("asphalt", 8.6, 0.05, 8.2, 14.6, -0.01, 8.4, { col: "#D98A62" }); for (const [w, d, x, z] of [[8.2, 0.09, 14.6, 4.5], [8.2, 0.09, 14.6, 12.3], [0.09, 7.8, 10.5, 8.4], [0.09, 7.8, 18.7, 8.4], [3.4, 0.09, 17.0, 6.9], [3.4, 0.09, 17.0, 9.9], [0.09, 3.0, 15.3, 8.4]]) B.box("plaster", w, 0.012, d, x, 0.036, z, { col: "#FFF6E6" }); B.tor("plaster", 1.5, 0.045, 15.3, 0.03, 8.4, { rx: Math.PI / 2, arc: 6.283, col: "#FFF6E6" });
  B.cyl("metal", 0.09, 0.11, 3.3, 18.95, 0, 8.4, { col: TEAL }); B.bar("metal", [18.95, 3.2, 8.4], [18.0, 3.3, 8.4], 0.06, { col: TEAL }); B.rbox("plaster", 0.08, 1.15, 1.8, 0.03, 17.95, 2.75, 8.4, { col: "#FFFFFF" }); for (const [h, d, y, z] of [[0.07, 1.8, 2.75, 8.4], [0.07, 1.8, 3.83, 8.4], [1.15, 0.07, 2.75, 7.53], [1.15, 0.07, 2.75, 9.27], [0.06, 0.6, 3.05, 8.4], [0.06, 0.6, 3.45, 8.4], [0.46, 0.06, 3.05, 8.1], [0.46, 0.06, 3.05, 8.7]]) B.box("metal", 0.03, h, d, 17.9, y, z, { col: "#E8482E" }); B.tor("metal", 0.24, 0.022, 17.6, 3.05, 8.4, { rx: Math.PI / 2, col: "#FF5A1F" }); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283, b = a + 0.5; for (const q of [b, a - 0.5]) B.bar("glow", [17.6 + Math.cos(a) * 0.24, 3.04, 8.4 + Math.sin(a) * 0.24], [17.6 + Math.cos(q) * 0.15, 2.62, 8.4 + Math.sin(q) * 0.15], 0.007, { col: "#F6F4FC" }); }
  // bike rack with 4 bikes
  B.box("slabs", 5.6, 0.05, 2.3, -11.2, -0.01, 3.4); for (let i = 0; i < 5; i++) { B.tor("metal", 0.36, 0.03, -13.2 + i, 0.32, 3.1, { ry: Math.PI / 2, arc: Math.PI, col: TEAL }); for (const s of [-0.36, 0.36]) B.bar("metal", [-13.2 + i, 0, 3.1 + s], [-13.2 + i, 0.33, 3.1 + s], 0.03, { col: TEAL }); } ["#E5482A", "#3E8FE0", "#FF6FA0", "#43A85A"].forEach((c, i) => bike(B, -12.7 + i * 1.02, 3.45, c, Math.PI / 2 + (R() - 0.5) * 0.16));
  bench(B, 5.4, 6.3, 0.0); bin(B, 6.9, 6.2); bench(B, -5.6, 7.0, 0.35); bench(B, 11.6, 14.6, -2.7);
  // flower beds along the facade and the path
  for (const [x, w] of [[-12, 4.6], [-6.4, 4.4], [6.4, 4.4], [12, 5.2]]) { B.box("planks", w, 0.12, 0.95, x, 0, 0.72, { col: "#7A4A2E" }); for (let i = 0; i < w / 0.4; i++) B.rbox("stone", 0.36, 0.24, 0.2, 0.05, x - w / 2 + 0.2 + i * 0.4, 0, 1.26, { col: i % 2 ? "#FFF0D2" : "#F3D5A4" }); fl.push([x, 0.1, 0.72, w * 0.92]); }
  for (const s of [-1, 1]) for (const z of [12, 17.5]) { B.box("planks", 0.7, 0.1, 2.6, s * 2.25, -0.02, z, { col: "#7A4A2E" }); for (let i = 0; i < 5; i++) fl.push([s * 2.25, 0.07, z - 1.0 + i * 0.5, 0.45]); }
  // low stone wall with gate piers, and hedges on both sides
  for (const s of [-1, 1]) { const x0 = s * 12.6; B.box("stone", 20.4, 0.78, 0.45, x0, 0, 24.2, { col: "#F0DDB8" }); for (let i = 0; i < 26; i++) B.rbox("stone", 0.76, 0.17, 0.62, 0.05, x0 - 9.8 + i * 0.784, 0.77, 24.2, { col: i % 3 ? "#FFF0D2" : "#EBCF9E" }); B.box("stone", 0.75, 1.5, 0.75, s * 2.45, 0, 24.2, { col: "#FFE9BD" }); B.box("stone", 0.95, 0.16, 0.95, s * 2.45, 1.5, 24.2, { col: "#FFF6E0" }); B.ball("stone", 0.27, s * 2.45, 1.9, 24.2, { col: "#FFF0D2" }); hedges.push([s * 22.6, 12, 0.95, 1.35, 23.6]); }
  // stepping stones to the bench, a hopscotch, a drinking fountain and a notice board
  for (let i = 0; i < 6; i++) B.cyl("stone", 0.34, 0.36, 0.06, 2.4 + i * 0.62, -0.01, 7.4 + 0.18 * Math.sin(i * 1.7), { col: "#FFF0D2", seg: 9 });
  B.cyl("stone", 0.22, 0.28, 0.85, -4.2, 0, 3.4, { col: "#F3D5A4" }); B.cyl("stone", 0.42, 0.3, 0.16, -4.2, 0.85, 3.4, { col: "#FFF3D8" }); B.cyl("metal", 0.34, 0.34, 0.02, -4.2, 1.0, 3.4, { col: "#8FD3F0" }); B.tor("metal", 0.07, 0.018, -4.2, 1.06, 3.3, { arc: Math.PI, col: "#C9C6DA" });
  for (const s of [-0.75, 0.75]) B.box("planks", 0.1, 1.75, 0.1, 4.0 + s, 0, 3.2, { col: TEAL }); B.box("planks", 1.6, 0.95, 0.08, 4.0, 0.8, 3.2, { col: "#D9A05E" }); B.gable("roof", 1.9, 0.6, 0.22, 4.0, 1.75, 3.2, { col: ROOF, t: 0.05 }); for (const [x, y, w, h, c] of [[-0.45, 1.2, 0.4, 0.5, "#FFF9EE"], [0.05, 1.32, 0.42, 0.32, "#FFD15A"], [0.5, 1.18, 0.36, 0.46, "#9ED8F0"], [0.05, 0.95, 0.4, 0.26, "#FF9A7A"]] as const) B.box("glow", w, h, 0.01, 4 + x, y - h / 2 + 0.1, 3.25, { col: c });
  return { flowers: fl, hedges };
}
