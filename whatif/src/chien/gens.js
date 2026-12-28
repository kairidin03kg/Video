// The beast and the people of the film. The people come from camion/gens.js; here only the postman on his scooter, and Rex.
import {hex} from '../engine.js'; import {add,mul,cap,ell,box} from '../geo.js'; import {gens,HABITS} from '../jumeau/gens.js'; import {COIFFE} from '../gateau/gens.js';
export const REXV={s:1,head:1.0,col:'#5a9080',lid:'#c98f74',eye:1.30,pupil:.92,iris:'#e0a93c',seed:5,quill:0,cell:1};
export function troupe(C){const Q=(n,S,v)=>C[n]={S,v,mk:gens,gens:1,k:v.kind||'p'};
  Q('fac',1.03,{cell:1,w:1.0,jaw:1.02,chin:1.05,nose:1.12,nw:1.04,skin:'#d6a480',hair:'ras',hc:'#5a3a28',bc:'#5a3a28',bc2:'#7a5236',iris:'#5f7f98',age:.5,brow:.042,habit:HABITS.uniforme('#3f5f8f','#d9ad48'),bas:{col:'#2f3a56',shoe:'#23232c'},plus:COIFFE.casque,cc:'#d9ad48'})}
