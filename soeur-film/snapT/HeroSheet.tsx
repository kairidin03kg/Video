// The model sheet: your hero from the front, three-quarter, side and back, on a flat colour. Approve this before you build any shot.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { HERO } from "./film/cast";
import { useFont } from "./font";
import { CHARACTER } from "./character";
import { pose, stance } from "./puppet";
export const HeroSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null), ready = useFont();
  useLayoutEffect(() => {
    const x = ref.current?.getContext("2d"); if (!x || !ready) return;
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = "#DCE6EE"; x.fillRect(0, 0, 1920, 1080);
    const K = 850 / (HERO.H + 0.25), P = stance(HERO);
    [P({ yaw: 0 }), P({ yaw: 40 }), pose({ yaw: 90 }), pose({ yaw: 180 })].forEach((p, i) => { x.setTransform(K, 0, 0, -K, 250 + i * 473, 990); CHARACTER.paint(x, HERO, p, { K, L: [-0.6, 0.8] }); });
  }, [ready]);
  return <AbsoluteFill><canvas ref={ref} width={1920} height={1080} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
