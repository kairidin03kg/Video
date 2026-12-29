// Plays the film: finds the shot of the frame, gives the stage its camera, draws the number pill on top.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { bump } from "./anim";
import type { Film } from "./direct";
import { FILM } from "./film/film";
import { useFont } from "./font";
import { Stage, lightOf, type Shot } from "./stage";

/** one picture of the 3D stage. prev = camera one frame earlier in the same shot, so fast moves smear */
export const View: React.FC<{ shot: Shot; prev?: Shot["cam"] }> = ({ shot, prev }) => {
  const ref = useRef<HTMLCanvasElement>(null), stage = useRef<Stage | null>(null), { width: W, height: H } = useVideoConfig(), f = useCurrentFrame(), ready = useFont();
  useLayoutEffect(() => {
    if (!ready || !ref.current) return;
    if (!stage.current) stage.current = new Stage(ref.current, W, H);
    stage.current.render(shot, f, prev);
    const gl = stage.current.r.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); // wait until the picture is really drawn
  }, [ready, shot, f, W, H]);
  return <AbsoluteFill style={{ background: "#7EB2EB" }}><canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};

/** the only text on screen: a white pill for the number that changes. since = frames after the change (it bounces for 3 frames) */
export const Pill: React.FC<{ text: string; since: number; color?: string }> = ({ text, since, color = "#FF5A1F" }) => {
  const { width } = useVideoConfig(), k = [1.05, 1.13, 1.06, 1][Math.max(0, Math.min(3, since))];
  return <div style={{ position: "absolute", left: 56, top: 48, transform: `scale(${(k * width) / 1920})`, transformOrigin: "0 0", background: "#FFFFFF", borderRadius: 999, padding: "13px 34px 13px 28px", fontFamily: "Poppins", fontWeight: 800, fontSize: 34, lineHeight: "40px", color: "#1B1464", boxShadow: "0 5px 0 rgba(27,20,100,.22)", display: "flex", alignItems: "center", gap: 14, fontVariantNumeric: "tabular-nums" }}>
    <svg width="18" height="34" viewBox="0 0 18 34"><path d="M9 2v30M9 2L3 9M9 2l6 7M9 32l-6-7M9 32l6-7" stroke={color} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>{text}
  </div>;
};

export const Player: React.FC<{ film: Film }> = ({ film }) => {
  const f = useCurrentFrame(); let i = 0; film.cuts.forEach((c, k) => { if (f >= c.from) i = k; });
  const c = film.cuts[i], t = f - c.from, pill = film.pill?.(f);
  const cam = (q: number) => (c.quiet || !film.pill ? c.cam(q, q - c.from) : bump(c.cam(q, q - c.from), film.pill(q).since)); // the camera takes a 2-frame bump on every growth
  const last = (film.cuts[i + 1]?.from ?? film.dur) - 1, light = lightOf(c.shot(last, last - c.from)); // one light per shot, chosen by how tall he is at its end: the sun never jumps while he grows
  return <AbsoluteFill><View shot={{ ...light, ...c.shot(f, t), cam: cam(f) } as Shot} prev={t > 0 ? cam(f - 1) : undefined} />{pill ? <Pill {...pill} /> : null}</AbsoluteFill>;
};
export const FilmComp: React.FC = () => <Player film={FILM} />;
/** the set without anybody: it has to look good on its own */
export const SetPicture: React.FC = () => <View shot={{ cam: { pos: [-8.6, 1.7, 25.5], look: [1.2, 3.1, 4], fov: 44 }, sat: 1.1, roofCat: true }} />;
