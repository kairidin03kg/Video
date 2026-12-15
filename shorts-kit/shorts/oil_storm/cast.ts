// Oil storm short · THE CAST: data only. Invented designs, 2-4 big saturated shapes each, at most one mark on the face.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

const SKIN = "#FFF3E3", SHADE: [number, number, number] = [0.82, 0.78, 0.94];
const BASE = { stripeA: "#E54826", stripeB: "#F9F0E7", bandana: "#E13525", dots: "#FBEDE6", skin: SKIN, skinShade: SHADE };
const GOLD = "#F2B92E";

export interface CastMember { id: string; style: Style3; face: Face }

/** the COOK (hero): chubby, bald with three loose hairs, a white smock, a sky-blue apron and a red neckerchief */
export const COOK: CastMember = {
  id: "cook",
  style: { ...BASE, width: 1.16, hat: null, hairs: 3,
    clothes: [{ t: "plain", color: "#F6F1E6" }, { t: "panel", s0: 0.02, s1: 0.86, a: 0.62, color: "#4FA3E0" }, { t: "band", s0: 0.88, s1: 1.02, color: "#E0442F" }] },
  face: { eyes: "O", mouth: "smile", eyesY: 0.03 },
};

/** the CAPTAIN (mocker): teal coat open over a cream shirt, gold buttons, a burgundy sash, a dark tricorn with gold trim and a big mustache */
export const CAPTAIN: CastMember = {
  id: "captain",
  style: { ...BASE, width: 1.1,
    clothes: [{ t: "plain", color: "#17716B" }, { t: "open", s0: 0.46, s1: 1.28, a0: 0.1, a1: 0.3, inner: "#F8EEDF" }, { t: "buttons", ang: 0.5, s0: 0.62, s1: 0.94, n: 3, r: 0.04, color: GOLD },
      { t: "buttons", ang: -0.5, s0: 0.62, s1: 0.94, n: 3, r: 0.04, color: GOLD }, { t: "band", s0: 0.28, s1: 0.46, color: "#8E2340" }],
    hat: { t: "tricorn", color: "#2B2438", trim: GOLD }, hair: { color: "#5A4036", theta: 0.75 }, mark: { t: "mustache" } },
  face: { eyes: "moon", lid: 0.42, mouth: "line", brows: { ang: -0.14, height: 0 }, eyesY: 0.035 },
};

/** the DECKHAND (the crew): red striped shirt and a yellow polka-dot bandana */
export const DECKHAND: CastMember = {
  id: "deckhand",
  style: { ...BASE, stripeA: "#D8402B", stripeB: "#F7F0E8", bandana: "#F5B72A", dots: "#FFF6E2", width: 0.98 },
  face: { eyes: "O", mouth: "smile", eyesY: 0.02 },
};

// ---------- faces ----------
export const F_DETERMINED: Face = { eyes: "moon", lid: 0.5, mouth: "smirk", mouthTilt: 0.1, brows: { ang: -0.12, height: -0.02 }, eyesY: 0.03 };
export const F_HAPPY: Face = { eyes: "arc", mouth: "smile", eyesY: 0.03, brows: { ang: 0.1, height: 0.04 } };
export const F_WORRIED: Face = { eyes: "O", mouth: "wavy", eyesY: 0.03, brows: { ang: 0.28, height: 0.06 } };
export const F_DISGUST: Face = { eyes: "line", mouth: "wavy", mouthTilt: -0.15, brows: { ang: -0.22, height: -0.03 }, eyesY: 0.035 };
export const F_ANGRY: Face = { eyes: "chevron", mouth: "teeth", mouthScale: 1.1, brows: { ang: -0.34, height: -0.05 }, eyesY: 0.035 };
export const F_STUNNED: Face = { eyes: "O", mouth: "o", mouthOpen: 0.9, brows: { ang: 0.3, height: 0.09 }, eyesY: 0.02 };
export const F_LAUGH: Face = { eyes: "arc", mouth: "laugh", mouthOpen: 0.9, brows: { ang: 0.16, height: 0.05 }, eyesY: 0.02 };
export const F_SKEPTIC: Face = { eyes: "moon", lid: 0.35, mouth: "smirk", mouthTilt: -0.12, brows: { ang: -0.2, height: 0.02 }, eyesY: 0.02 };
export const F_SMUG: Face = { eyes: "moon", lid: 0.55, mouth: "smirk", mouthTilt: 0.16, brows: { ang: 0.05, height: 0.03 }, eyesY: 0.03 };
export const F_LOVE: Face = { eyes: "arc", mouth: "smile", mouthScale: 1.15, brows: { ang: 0.2, height: 0.06 }, eyesY: 0.035 };
