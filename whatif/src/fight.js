// "Il a renversé son thé": the one-minute fight
import * as C from './fight/core.js';for(const n of(new URLSearchParams(location.search).get('ch')||'1,2,3,4,5,6').split(','))await import(`./fight/s${n}.js`);
export const FPS=24,shots=C.S,frames=C.total(),pose=C.pose,frame=C.frame,voice=[],events={},sfx=C.S.flatMap(s=>(s.snd||[]).map(([n,k,db])=>[n,(s.i0+k)/24,db,s.n/24]));export const build=(a,b)=>C.W.build(a,b);
