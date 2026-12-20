import React from "react";
import { Composition } from "remotion";
import { z } from "zod";
import { Shot } from "./Shot";
import { Film } from "./Film";
import { DEFAULT_PROPS } from "./direction";

// Drag these in Remotion Studio (right panel, Props). The defaults render the shot exactly as designed.
export const hookSchema = z.object({
  bodyTurn: z.number().min(0).max(1).step(0.01),
  lampX: z.number().min(-3).max(3).step(0.05),
  cameraAngle: z.number().min(-30).max(30).step(1),
});

export const Root: React.FC = () => (
  <>
  <Composition id="Film" component={Film} durationInFrames={900} fps={30} width={1080} height={1920} />
  <Composition id="Hook" component={Shot} schema={hookSchema} defaultProps={DEFAULT_PROPS} durationInFrames={120} fps={30} width={1080} height={1920} />
  </>
);
