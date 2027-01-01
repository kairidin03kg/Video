// CHARACTERS BY PARAMETERS. One rig draws everybody; `character()` turns a few choices into a full spec with the proportions of the style.
import type { Extra, Garment, HairStyle, Pose, Spec } from "./types";
/** the outline: dark purple, never black. The width is a share of the head, so it grows with the character */
export const INK = "#210063", INK_WIDTH = 0.02;

/** darker (k < 1) or lighter (k > 1) version of a colour: the painted shadows and lights of the clothes come from one base colour */
const tone = (hex: string, k: number, sat = 1): string => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0, h = !d ? 0 : M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
  const L = k < 1 ? l * k : l + (1 - l) * (k - 1), S = Math.min(1, s * sat), c = (1 - Math.abs(2 * L - 1)) * S, x = c * (1 - Math.abs((h % 2) - 1)), q = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h) % 6];
  return "#" + q.map((v) => Math.round((v + L - c / 2) * 255).toString(16).padStart(2, "0")).join("");
};
/** the four painted tones of a cloth. Give `dark` or `fold` by hand when the automatic ones are not the ones you want */
export const cloth = (base: string) => ({ base, dark: tone(base, 0.79, 1.06), light: tone(base, 1.27), fold: tone(base, 0.6, 1.08) });

export type Choices = {
  name: string;
  /** real height in metres, and height in heads: a kid is 2.6, an adult 3.4 */
  metres?: number; heads?: number;
  garment: Garment; color: string; trim?: string; stripe?: string; under?: string;
  hair: HairStyle; hairColor: string; hairLight?: string;
  legs: string; sole?: string; shoe?: string; skin?: string;
  glasses?: boolean; whistle?: boolean; backpack?: string; sign?: string; moustache?: string; brow?: string; old?: boolean; choco?: boolean; party?: [string, string]; plaster?: boolean; bruise?: boolean; feather?: boolean; wet?: boolean; x?: Extra;
};
export const character = (o: Choices): Spec => {
  const H = o.heads ?? 2.63, t = Math.min(1.1, Math.max(-0.25, (H - 2.63) / 0.8)), m = (kid: number, adult: number) => kid + (adult - kid) * t, hood = o.garment === "hoodie", top = cloth(o.color), legs = cloth(o.legs);
  return {
    name: o.name, H, heightM: o.metres ?? 1.4 + t * 0.38, neck: 0, ink: INK, inkW: INK_WIDTH, skin: { base: o.skin ?? "#FFF9F5", edge: "#D5B9F9" },
    hair: { style: o.hair, color: o.hairColor, hi: o.hairLight ?? tone(o.hairColor, 1.28) },
    top: { kind: o.garment, ...top, trim: o.trim ?? "#FFF1C9", stripe: o.stripe, under: o.under },
    legs: { base: legs.base, dark: legs.dark, light: legs.light }, shoe: { sole: o.sole ?? o.color, body: o.shoe },
    // shoulders and sleeves are wider and puffier than a real body: that is where the volume comes from
    body: { hem: m(hood ? 0.5 : 0.57, 1.12), sh: 1.58 + (H - 2.63), shx: m(hood ? 0.385 : 0.365, 0.363), wTop: m(0.354, 0.316), wHem: m(hood ? 0.485 : 0.43, 0.43), prof: 0.8, hip: m(hood ? 0.6 : 0.67, 1.25), lu: m(0.43, 0.55), ll: m(0.4, 0.5), armW: m(hood ? 0.345 : o.garment === "tee" ? 0.292 : 0.31, 0.288), legW: 0.275 },
    glasses: o.glasses, whistle: o.whistle, backpack: o.backpack, sign: o.sign, moustache: o.moustache, brow: o.brow, old: o.old, choco: o.choco, party: o.party, plaster: o.plaster, bruise: o.bruise, feather: o.feather, wet: o.wet, x: o.x,
  };
};

/** default stance: arms hanging, lids a little down, one brow a little higher. `lid: 0.4` is the bored face of the style */
export const REST: Pose = {
  yaw: 0, armL: { a: 18, f: 4, a2: -8, f2: 12, hand: "relaxed" }, armR: { a: 18, f: 4, a2: -8, f2: 12, hand: "relaxed" },
  legL: { toe: 24 }, legR: { toe: 24 }, face: { lid: 0.17, browL: { h: 0.02, r: 3 }, browR: { h: -0.01, r: -3 }, mouth: "rest" },
};
export const pose = (p: Pose): Pose => ({ ...REST, ...p, armL: p.armL ?? REST.armL, armR: p.armR ?? REST.armR, face: { ...REST.face, ...p.face } });
/** the same with both hands tucked in the hoodie pocket: the hero's own default (hoodies only) */
export const inPocket = (p: Pose): Pose => pose({ ...p, armL: { ...REST.armL, pocket: 1, ...p.armL }, armR: { ...REST.armR, pocket: 1, ...p.armR } });
/** the resting pose of a hero: hands in the pocket when there is one, arms hanging when there is not */
export const stance = (S: Spec) => (S.top.kind === "hoodie" ? inPocket : pose);
