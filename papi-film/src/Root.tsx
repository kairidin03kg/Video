import React from "react";
import { Composition } from "remotion";
import { FilmComp, SetPicture } from "./Film";
import { HeroSheet } from "./HeroSheet";
import { FILM } from "./film/film";
import { P2 } from "./film/p2";
import { Player } from "./Film";
import { P7 } from "./film/p7";
const Part7: React.FC = () => <Player film={P7} />;
import { P6 } from "./film/p6";
const Part6: React.FC = () => <Player film={P6} />;
import { P5 } from "./film/p5";
const Part5: React.FC = () => <Player film={P5} />;
import { P4 } from "./film/p4";
const Part4: React.FC = () => <Player film={P4} />;
import { P3 } from "./film/p3";
const Part3: React.FC = () => <Player film={P3} />;
import { P9 } from "./film/p9";
const Part9: React.FC = () => <Player film={P9} />;
const Part2: React.FC = () => <Player film={P2} />;
export const Root: React.FC = () => (<>
  <Composition id="Film" component={FilmComp} durationInFrames={FILM.dur} fps={30} width={1920} height={1080} />
  <Composition id="P3" component={Part3} durationInFrames={P3.dur} fps={30} width={1920} height={1080} />
  <Composition id="P4" component={Part4} durationInFrames={P4.dur} fps={30} width={1920} height={1080} />
  <Composition id="P5" component={Part5} durationInFrames={P5.dur} fps={30} width={1920} height={1080} />
  <Composition id="P6" component={Part6} durationInFrames={P6.dur} fps={30} width={1920} height={1080} />
  <Composition id="P7" component={Part7} durationInFrames={P7.dur} fps={30} width={1920} height={1080} />
  <Composition id="P9" component={Part9} durationInFrames={60} fps={30} width={1920} height={1080} />
  <Composition id="P2" component={Part2} durationInFrames={P2.dur} fps={30} width={1920} height={1080} />
  <Composition id="Hero" component={HeroSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="Set" component={SetPicture} durationInFrames={1} fps={30} width={1920} height={1080} />
</>);
