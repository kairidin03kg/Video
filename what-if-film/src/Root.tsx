import React from "react";
import { Composition } from "remotion";
import { FilmComp, SetPicture } from "./Film";
import { HeroSheet } from "./HeroSheet";
import { FILM } from "./film/film";
export const Root: React.FC = () => (<>
  <Composition id="Film" component={FilmComp} durationInFrames={FILM.dur} fps={30} width={1920} height={1080} />
  <Composition id="Hero" component={HeroSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="Set" component={SetPicture} durationInFrames={1} fps={30} width={1920} height={1080} />
</>);
