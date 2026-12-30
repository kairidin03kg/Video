// THE CHARACTER INTERFACE. The film, the stage and the inserts reach the characters only through this file.
// To drop in a 3D implementation: write an object of type CharacterImpl and assign it to CHARACTER below. Nothing in src/film changes.
//
// Contract (types in src/puppet/types.ts: Spec = who, Pose = what):
//  - Unit D = head diameter; metres per D = actor.h / spec.H. Origin on the ground between the feet, y up.
//  - pose.yaw is a continuous angle in degrees RELATIVE TO THE CAMERA (0 = faces it, 90 = profile looking to screen right, 180 = back).
//    Shots compute it from world headings (direct.ts: head(), to()). Heading in the world = yaw + azimuth of the camera seen from the actor.
//  - headYaw adds to yaw; headTilt, lean in degrees; head, hip offsets in D.
//  - Arms: angles (a, f, a2, f2) are body-relative. `to` is a wrist target [right, up] in D on the camera-facing plane through the actor's axis;
//    front true/false = in front of / behind the body as seen by the camera; tk 0..1 blends angles -> target; pocket 0..1 blends -> kangaroo pocket.
//  - Legs f, k, a, foot, toe are body-relative degrees. Face values are in D and degrees (see Face).
import type * as THREE from "three";
import { drawPuppet } from "../puppet/draw"; import { drawHand, heldShape } from "../puppet/hands"; import type { P2, Pose, Spec } from "../puppet/types";
export type BuildCtx = {
  at: [number, number, number]; h: number;                 // ground point and height in metres
  prevH?: number;                                          // height one frame earlier: motion blur of the growth
  cam: THREE.PerspectiveCamera; sun: THREE.Vector3;        // sun = unit vector towards the light
  flat: boolean; shadow: boolean; order: number; band?: [number, number];   // band = only this height range is visible: [from D, half width D]
};
export type CharacterImpl = {
  name: string;
  /** 3D route: return an object already placed in the world, casting its own shadow (userData.free = dispose). Leave undefined to be drawn on cards by the stage */
  object?: (spec: Spec, pose: Pose, c: BuildCtx) => THREE.Object3D;
  /** flat route: the whole character on a 2D canvas, y up, unit D */
  paint: (x: CanvasRenderingContext2D, spec: Spec, pose: Pose, o: { K: number; L: P2 }) => void;
  /** single hand and held object of the inserts (inserts.ts) */
  hand: typeof drawHand; held: typeof heldShape;
};
export const PUPPET_2D: CharacterImpl = { name: "vector puppet", paint: drawPuppet, hand: drawHand, held: heldShape };
export const CHARACTER: CharacterImpl = PUPPET_2D;
