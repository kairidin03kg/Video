// Plays the film: finds the shot of the frame, gives the stage its camera, draws the number pill on top.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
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

/** the only text on screen: the running score. since = frames after the change (it bounces for 3 frames) */
export const Pill: React.FC<{ papi: string; toi: string; day?: string; since: number }> = ({ papi, toi, day, since }) => {
  const { width } = useVideoConfig(), k = [1.05, 1.16, 1.08, 1.02, 1][Math.max(0, Math.min(4, since))], cell = (bg: string, fg: string): React.CSSProperties => ({ background: bg, color: fg, padding: "10px 24px", height: 40, display: "flex", alignItems: "center" });
  return <div style={{ position: "absolute", left: 56, top: 48, transform: `scale(${(k * width) / 1920})`, transformOrigin: "0 0", borderRadius: 20, overflow: "hidden", fontFamily: "Poppins", fontWeight: 800, fontSize: 36, lineHeight: "40px", color: "#1B1464", boxShadow: "0 6px 0 rgba(27,20,100,.28)", display: "flex", fontVariantNumeric: "tabular-nums" }}>
    {day ? <div style={cell("#FFC93A", "#1B1464")}>{day}</div> : null}
    <div style={cell("#3E8A5A", "#FFFFFF")}>PAPI</div><div style={cell("#FFFFFF", "#1B1464")}>{papi}<span style={{ opacity: 0.35, margin: "0 12px" }}>–</span>{toi}</div><div style={cell("#E23B2E", "#FFFFFF")}>TOI</div>
  </div>;
};

export const Player: React.FC<{ film: Film }> = ({ film }) => {
  const f = useCurrentFrame(); let i = 0; film.cuts.forEach((c, k) => { if (f >= c.from) i = k; });
  const c = film.cuts[i], t = f - c.from, pill = film.pill?.(f);
  const cam = (q: number) => c.cam(q, q - c.from);
  const last = (film.cuts[i + 1]?.from ?? film.dur) - 1, light = lightOf(c.shot(last, last - c.from)); // one light per shot, chosen by how tall he is at its end: the sun never jumps while he grows
  return <AbsoluteFill><View shot={{ ...light, ...c.shot(f, t), cam: cam(f) } as Shot} prev={t > 0 ? cam(f - 1) : undefined} />{pill ? <Pill {...pill} /> : null}</AbsoluteFill>;
};
export const FilmComp: React.FC = () => <Player film={FILM} />;
/** the set without anybody: it has to look good on its own */
export const SetPicture: React.FC = () => <View shot={{ cam: { pos: [3.5, 3.6, 21], look: [-0.8, 2.2, 3], fov: 46 }, sat: 1.1,  }} />;
