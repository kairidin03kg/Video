// What a chapter of the twin film needs: people, places, light, cameras.
import * as C from '../cata/kit.js'; import * as Core from '../maman.js'; import * as L from './lieux.js'; import {SIT as SIT0} from '../maman/lib.js';
export * from '../cata/kit.js'; export * from './lieux.js';
const{put,PR,U,add,mix,clamp,euler,S_,LUM,MOOD,K,PI,face,w,W,T}=C;
export const P=(n,o,fc,x)=>{const a=put(n,o);if(fc)face(a,fc,x);return a};
// sitting on a chair at the table
export const ASSIS=(o={})=>({...SIT0,hk:.535,...o});
// the lamp over the table and the lantern outside; k = strength
export const LAMPES=(k=1)=>{U.uLamp.value[0].set(L.TAB[0],1.92,L.TAB[2],2.1*k);U.uLamp.value[1].set(L.DOOR[0]+.92,2.2,.42,1.05*k);U.uLamp.value[2].set(L.WIN[0],1.55,.50,.75*k);U.uLamp.value[3].set(3.75,.6,L.FOND+1.0,.7*k)};
export const HALOS=()=>{LUM('lt',[L.DOOR[0]+.92,2.22,.31],.75,'#ffc987',.62);LUM('lp',[L.TAB[0],1.97,L.TAB[2]+.02],.55,'#ffdca4',.42);LUM('fe',[3.75,.5,L.FOND+.72],.55,'#e8874a',.45)};
export const ECLAIR=(t,T0,k=1)=>{let a=0;for(const b of T0){const d=t-b;if(d>=0&&d<.42)a=Math.max(a,d<.05?1:d<.10?.25:d<.15?.85:.85*(1-(d-.15)/.27))}U.uEclair.value=a*k;return a*k};
