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
