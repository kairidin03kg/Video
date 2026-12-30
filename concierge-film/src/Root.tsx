import React from "react"; import { Composition } from "remotion"; import { Player } from "./Film"; import type { Film } from "./direct";
import { P0 } from "./film/lab"; import { P1 } from "./film/p1"; import { P2 } from "./film/p2"; import { P3 } from "./film/p3"; import { P4 } from "./film/p4"; import { P5 } from "./film/p5"; import { P6 } from "./film/p6"; import { P7 } from "./film/p7"; import { P8 } from "./film/p8";
const ALL: Film[] = [P0, P1, P2, P3, P4, P5, P6, P7, P8], V = ALL.map((f): React.FC => () => <Player film={f} />);
export const Root: React.FC = () => (<>{ALL.map((f, i) => <Composition key={i} id={"P" + i} component={V[i]} durationInFrames={f.dur} fps={30} width={1920} height={1080} />)}</>);
