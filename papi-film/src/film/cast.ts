// WHO IS IN THE FILM «Papi». The hero keeps one strong red nobody else wears.
import { character } from "../puppet";
const red = { garment: "hoodie" as const, color: "#E23B2E", trim: "#FFF3DC", hair: "locks" as const, hairColor: "#4A2A1C", hairLight: "#8A5436", legs: "#2E5C8A", sole: "#FFFFFF" };
/** 15 years old, 5 years old with cake on his face, and the ages between */
export const HERO = character({ name: "Hero", metres: 1.55, heads: 2.8, ...red });
export const TOI5 = character({ name: "Hero", metres: 1.02, heads: 2.42, ...red, choco: true, party: ["#FFC93A", "#3E8FE0"] });
export const TOI5C = character({ name: "Hero", metres: 1.02, heads: 2.42, ...red, party: ["#FFC93A", "#3E8FE0"] });
export const TOI5B = character({ name: "Hero", metres: 1.02, heads: 2.42, ...red, choco: true });
export const PAPI = character({ name: "Papi", metres: 1.7, heads: 3.12, garment: "cardigan", color: "#3E8A5A", trim: "#F6DFA8", under: "#FFF3DC", hair: "beret", hairColor: "#E4E0F2", hairLight: "#FFFFFF", legs: "#6A5246", sole: "#E9A15A", shoe: "#C2402E", moustache: "#F4F1FB", brow: "#E9E5F6", old: true });
export const MAMAN = character({ name: "Maman", metres: 1.66, heads: 3.25, garment: "jumper", color: "#F2B32C", stripe: "#FFF3C4", hair: "curly", hairColor: "#8A4A2A", hairLight: "#C9783F", legs: "#4C5C9E", sole: "#FFFFFF" });
export const PAPA = character({ name: "Papa", metres: 1.8, heads: 3.4, garment: "tee", color: "#4A86C8", stripe: "#FFFFFF", hair: "short", hairColor: "#3A2A24", legs: "#5A4A5E", sole: "#FFFFFF", party: ["#5BC46A", "#FFFFFF"] });
export const MAMIE = character({ name: "Mamie", metres: 1.52, heads: 3.0, garment: "cardigan", color: "#A56CC8", trim: "#FFE9BD", under: "#FFF1F6", hair: "bun", hairColor: "#D9D4E8", hairLight: "#FFFFFF", legs: "#6A5A7E", sole: "#FFFFFF", shoe: "#FF6FA0", glasses: true, old: true });
export const COUSINE = character({ name: "Cousine", metres: 1.16, heads: 2.5, garment: "jumper", color: "#2F9E8F", stripe: "#FFE1A8", hair: "bob", hairColor: "#2E2A44", legs: "#FF8FC0", sole: "#FFFFFF", party: ["#FF5A8A", "#FFF3C4"] });
export const PILOT = character({ name: "Pilot", heads: 3.43, metres: 1.8, garment: "track", color: "#3C6E8F", stripe: "#FFE1A8", hair: "cap", hairColor: "#E5382E", legs: "#2D2A44" });
/** the same boy, one year after the other */
export const TOI6 = character({ name: "Hero", metres: 1.1, heads: 2.46, ...red });
export const TOI7 = character({ name: "Hero", metres: 1.17, heads: 2.5, ...red });
export const TOI8 = character({ name: "Hero", metres: 1.24, heads: 2.55, ...red });
export const TOI9 = character({ name: "Hero", metres: 1.3, heads: 2.6, ...red });
export const TOI11 = character({ name: "Hero", metres: 1.38, heads: 2.65, ...red });
export const TOI13 = character({ name: "Hero", metres: 1.46, heads: 2.72, ...red });
export const TOI14 = character({ name: "Hero", metres: 1.52, heads: 2.77, ...red });
export const PAPA2 = character({ name: "Papa", metres: 1.8, heads: 3.4, garment: "tee", color: "#4A86C8", stripe: "#FFFFFF", hair: "short", hairColor: "#3A2A24", legs: "#5A4A5E", sole: "#FFFFFF" });
export const INES = character({ name: "Ines", metres: 1.52, heads: 2.8, garment: "jumper", color: "#7B5BD6", stripe: "#FFD36A", hair: "bob", hairColor: "#2A2140", hairLight: "#5A4A8E", legs: "#3A3F7C", sole: "#FFFFFF" });
export const BRUNO = character({ name: "Bruno", metres: 1.86, heads: 2.62, garment: "tee", color: "#5A6B8E", stripe: "#FF9A3A", hair: "short", hairColor: "#3A241C", legs: "#3A3550", sole: "#FFFFFF", moustache: "#4A2E22", brow: "#4A2E22" });
export const PROF = character({ name: "Prof", metres: 1.78, heads: 3.35, garment: "track", color: "#2FA37A", stripe: "#FFFFFF", hair: "cap", hairColor: "#FFC93A", legs: "#2D3A54", whistle: true });
export const STU1 = character({ name: "Stu", metres: 1.5, heads: 2.75, garment: "jumper", color: "#5BC46A", stripe: "#FFFFFF", hair: "curly", hairColor: "#C9783F", legs: "#4C5C9E" });
export const STU2 = character({ name: "Stub", metres: 1.55, heads: 2.8, garment: "tee", color: "#3E8FE0", stripe: "#FFE27A", hair: "short", hairColor: "#2E2A44", legs: "#5A4A5E" });
export const STU3 = character({ name: "Stucc", metres: 1.48, heads: 2.72, garment: "jumper", color: "#FF9A3A", stripe: "#FFF3C4", hair: "bob", hairColor: "#F0C04A", legs: "#7A5AA8" });
export const VIKTOR = character({ name: "Viktor", metres: 2.25, heads: 2.95, garment: "tee", color: "#3B3F66", stripe: "#FFC93A", hair: "short", hairColor: "#15131F", legs: "#25233A", sole: "#FFC93A", brow: "#15131F" });
export const COMM = character({ name: "Comm", metres: 1.74, heads: 3.25, garment: "cardigan", color: "#FF8A3A", trim: "#FFF3DC", under: "#FFFFFF", hair: "curly", hairColor: "#5A2E1C", legs: "#3A3F7C", sole: "#FFFFFF", glasses: true });
export const ATH1 = character({ name: "Athl", metres: 1.88, heads: 3.4, garment: "tee", color: "#5BC46A", stripe: "#FFFFFF", hair: "short", hairColor: "#C9783F", legs: "#2D2A44", sole: "#FFFFFF" });
export const ATH2 = character({ name: "Athlb", metres: 1.92, heads: 3.45, garment: "tee", color: "#FFC93A", stripe: "#3E8FE0", hair: "short", hairColor: "#2A2140", legs: "#2D2A44", sole: "#FFFFFF" });
export const ATH3 = character({ name: "Athlcc", metres: 1.82, heads: 3.35, garment: "tee", color: "#FF8FC0", stripe: "#FFFFFF", hair: "curly", hairColor: "#4A2A1C", legs: "#2D2A44", sole: "#FFFFFF" });
export const LUCIEN = character({ name: "Lucien", metres: 1.8, heads: 3.2, garment: "tee", color: "#3E8A5A", stripe: "#FFFFFF", hair: "short", hairColor: "#3A241C", legs: "#3A3550", sole: "#FFFFFF", moustache: "#3A241C", brow: "#3A241C" });
export const TECH = character({ name: "Tech", metres: 1.72, heads: 3.2, garment: "track", color: "#6A5BD0", stripe: "#FFC93A", hair: "cap", hairColor: "#6A5BD0", legs: "#2D3A54", glasses: true });
export const PHOTO = character({ name: "Lucien", metres: 4.1, heads: 3.1, garment: "tee", color: "#8A6A48", stripe: "#E8D2A8", hair: "short", hairColor: "#3A2618", legs: "#4A3524", sole: "#E8D2A8", moustache: "#3A2618", brow: "#3A2618" });
