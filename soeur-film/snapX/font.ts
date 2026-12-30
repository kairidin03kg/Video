import { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
let done = false;
export const useFont = () => { const [ok, set] = useState(done), [h] = useState(() => (done ? null : delayRender("font")));
  useEffect(() => { if (done) return; const f = new FontFace("Poppins", `url(${staticFile("fonts/Poppins-ExtraBold.ttf")})`, { weight: "800" }); const g = new FontFace("Poppins", `url(${staticFile("fonts/rubik-cyrillic-900-normal.woff2")})`, { weight: "800", unicodeRange: "U+0400-04FF" }); Promise.all([f.load(), g.load()]).then((l) => { l.forEach((q) => document.fonts.add(q)); done = true; set(true); if (h !== null) continueRender(h); }); }, [h]); return ok; };
