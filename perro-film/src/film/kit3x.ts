import { model } from "../things"; import { car } from "../world/street"; import type { V3 } from "../direct";
export const carM = (at: V3, s: number) => model("car4", (B) => car(B, 0, 0, 0, "#E23B2E"), { at, s: s * 0.45 });
