// The 30 s short: 3D film + word-by-word captions + flash on the boom + a light colour grade.
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { assetsReady } from "./anim";
import { BOOM, cameraFilm, directFilm, makeFilmWorld } from "./film";
import words from "./words.json";

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const { scene, camera, gl, advance } = useThree();
  const F = useMemo(makeFilmWorld, []);
  const [h] = useState(() => delayRender("film assets"));
  useEffect(() => { assetsReady().then(() => { advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(h); }); }); }, [h, advance]);
  gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05;
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  scene.background = F.W.set.scene.background; scene.fog = F.W.set.scene.fog ?? null;
  if (!scene.children.includes(F.W.set.scene)) scene.add(F.W.set.scene);
  const cam = camera as THREE.PerspectiveCamera;
  cameraFilm(f, cam);
  directFilm(f, F, cam);
  return null;
};

type Word = { w: string; s: number; e: number };
const Caption: React.FC = () => {
  const f = useCurrentFrame(); const t = f / 30;
  const W = words as Word[];
  let cur: Word | null = null;
  for (const w of W) if (t >= w.s - 0.03) cur = w;
  if (!cur) return null;
  const next = W[W.indexOf(cur) + 1];
  if (t > Math.max(cur.e + 0.25, cur.s + 0.3) && (!next || t < next.s - 0.03)) return null;
  const age = t - cur.s, pop = 1 + 0.18 * Math.exp(-age * 18);
  const boom = cur.w.startsWith("BOOM");
  const key = /proof|gunpowder|fizzles|runs|fake|boom|1700s/i.test(cur.w);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: boom ? 640 : 1150 }}>
      <div style={{ fontFamily: "Inter", fontWeight: 800, fontSize: boom ? 210 : 92, color: key ? "#ffd84a" : "#ffffff", transform: `scale(${pop}) rotate(${boom ? -4 : 0}deg)`,
        WebkitTextStroke: boom ? "14px #2b1b24" : "8px #111", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.55)", letterSpacing: -1 }}>{cur.w}</div>
    </AbsoluteFill>
  );
};

export const Film: React.FC = () => {
  const f = useCurrentFrame();
  const flash = f >= BOOM ? Math.exp(-(f - BOOM) / 3) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ filter: "saturate(1.3) contrast(1.08) brightness(1.03)" }}>
        <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 44, near: 0.05, far: 3000 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
          <Scene />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(40,10,30,0.35) 100%)" }} />
      <AbsoluteFill style={{ backgroundColor: "#fff6dc", opacity: flash }} />
      <Caption />
    </AbsoluteFill>
  );
};
