// Oil storm short · the compositions: the film with captions, and without them (for checkers/flaw_scan.py).
import React from "react";
import { Composition } from "remotion";
import { OilStorm } from "./OilStorm";
import { FRAMES, FPS, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    <Composition id="OilStorm" component={OilStorm} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true }} />
    <Composition id="OilStormNoCaptions" component={OilStorm} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: false }} />
  </>
);
