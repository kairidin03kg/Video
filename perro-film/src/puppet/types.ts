// "What if" puppet: types. Unit D = head diameter. Screen space: x right, y UP, origin on the ground between the feet.
export type P2 = [number, number];
export type HandPose = "relaxed" | "fist" | "open" | "point" | "pinch" | "grip" | "palmUp";
export type Mouth = "rest" | "line" | "o" | "half" | "smirk" | "open" | "teeth" | "m" | "f" | "smile" | "shock" | "sad";
export type HeldName = "ball" | "phone" | "marker" | "clipboard" | "megaphone";
export type Held = { name: HeldName; scale?: number; rot?: number; text?: string; mirror?: boolean; off?: P2 };   // off = moved away from the palm, in D of the picture (right, up)
/** a = outwards, f = forwards (degrees from "hanging straight down"). Upper arm (a,f), forearm (a2,f2); or `to` = wrist target in D (screen) with bend = +-1. */
export type Arm = { a?: number; f?: number; a2?: number; f2?: number; to?: P2; bend?: 1 | -1; hand?: HandPose; wrist?: number; flip?: boolean; front?: boolean; hold?: Held; pocket?: number; tk?: number };   // pocket 0..1 = hand inside the kangaroo pocket (blends with the rest of the arm)
/** f = thigh forwards, k = knee bend, a = outwards, foot = toe pitch (+ = toe down), toe = toe-out angle; lift = extra height in D */
export type Leg = { f?: number; k?: number; a?: number; foot?: number; toe?: number };
export type Brow = { h?: number; r?: number };             // h = raise in D, r = degrees (+ = inner end up)
export type Face = { browL?: Brow; browR?: Brow; lid?: number; lidL?: number; lidR?: number; lidRot?: number; eye?: number; mouth?: Mouth; mouthK?: number; gaze?: P2; ear?: number };
export type Pose = {
  yaw?: number;                                             // degrees: 0 front, 40 three-quarter, 90 profile looking right, 180 back
  headYaw?: number; headTilt?: number; head?: P2; lean?: number; squash?: number; hip?: P2;
  armL?: Arm; armR?: Arm; legL?: Leg; legR?: Leg; face?: Face; // L / R are the character's own left and right
  sway?: number;                                            // -1..1 drawstrings, hair tips, straps
};
export type HairStyle = "locks" | "helmet" | "bun" | "curly" | "pony" | "short" | "bob" | "spiky" | "cap" | "beret" | "couettes";
export type Garment = "hoodie" | "cardigan" | "tee" | "track" | "jumper";
export type Spec = {
  name: string; H: number; heightM: number;                 // total height in D (without hair) and real height in metres
  ink: string; inkW: number;                                // outline: colour and width in D (0.02)
  skin: { base: string; edge: string };
  hair: { style: HairStyle; color: string; hi: string };
  top: { kind: Garment; base: string; dark: string; light: string; fold: string; trim?: string; under?: string; stripe?: string };
  legs: { base: string; dark: string; light: string; stripe?: string };
  shoe: { sole: string; body?: string };
  body: { hem: number; sh: number; shx: number; wTop: number; wHem: number; prof: number; hip: number; lu: number; ll: number; armW: number; legW: number };
  moustache?: string; brow?: string; old?: boolean; choco?: boolean; party?: [string, string]; plaster?: boolean; bruise?: boolean; feather?: boolean; wet?: boolean;
  x?: Extra;
  neck?: number; glasses?: boolean; whistle?: boolean; backpack?: string; sign?: string;
};

/** curlers, scar, helmet, straw hat, long white gloves, skirt */
export type Extra = { curlers?: string; scar?: boolean; helmet?: string; sunhat?: string; glove?: boolean; skirt?: string; dots?: string; tie?: string; shirt?: string; fedora?: string; shades?: boolean; toque?: boolean; antifaz?: boolean; chain?: boolean };
