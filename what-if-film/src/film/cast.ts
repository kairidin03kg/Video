// WHO IS IN THE FILM. Change this file first: the hero below is a neutral placeholder, grey on purpose. Make him, her or it yours.
//   garment: hoodie | cardigan | tee | track | jumper
//   hair:    locks (three loose pieces, the best one for a hero: the light on the head stays free) | helmet | bun | curly | pony | short | bob | spiky | cap
// Give the hero ONE strong colour nobody else wears. Never copy a character from an existing channel, film or game.
import { character } from "../puppet";
export const HERO = character({ name: "Hero", metres: 1.4, garment: "hoodie", color: "#E23B2E", trim: "#FFF3DC", hair: "locks", hairColor: "#4A2A1C", hairLight: "#8A5436", legs: "#2E5C8A", sole: "#FFFFFF" });
/** the witnesses: they react so that the hero does not have to */
export const FRIEND = character({ name: "Friend", metres: 1.34, heads: 2.65, garment: "jumper", color: "#2F9E8F", stripe: "#FFE1A8", hair: "bob", hairColor: "#2E2A44", legs: "#7A4A66", sole: "#FFFFFF" });
export const CLASSMATE = character({ name: "Classmate", metres: 1.46, heads: 2.75, garment: "tee", color: "#F2B32C", stripe: "#FFF3C4", hair: "short", hairColor: "#B8542E", legs: "#4C5C9E", sole: "#E5552E", backpack: "#C9485B" });
export const GROWN_UP = character({ name: "Grown-up", heads: 3.43, metres: 1.78, garment: "cardigan", color: "#5B7FB8", under: "#FFF1D2", trim: "#F6DFA8", hair: "bun", hairColor: "#5C3A2E", legs: "#5A4A5E", sole: "#4A3040", shoe: "#A8653A", glasses: true });
export const PILOT = character({ name: "Pilot", heads: 3.43, metres: 1.8, garment: "track", color: "#3C6E8F", stripe: "#FFE1A8", hair: "cap", hairColor: "#E5382E", legs: "#2D2A44" });
