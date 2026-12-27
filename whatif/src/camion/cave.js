// The cellar of the family house and the 48 lines on its wall.
import * as K from './k.js'; import * as L2 from './lieux2.js';
const{S_,PR,INS,LUM,euler,mix}=K;
export const CM=L2.CM,ZE=CM+.30,XE=u=>mix(-.20,-1.86,u),TL=[];
for(let g=0;g<10;g++){const c=g%5,r=g<5?0:1,x0=-.92+c*.292,y=1.66-r*.30;for(let i=0;i<(g<9?4:3);i++)TL.push({p:[x0+i*.052+.004*Math.sin(g*5+i*3),y+.006*Math.sin(g*3+i*7),CM+.006],r:[0,0,.05*Math.sin(g*7+i*4)],s:[1.25,1.15,1]});if(g<9)TL.push({p:[x0+.078,y,CM+.008],r:[0,0,-.98],s:[1.25,1.40,1]})}
export const CAV=(o={})=>{K.set('caveF');INS('traitV',S_.traitV,TL,0);PR('etag',S_.etag,[o.x??-1.86,0,ZE],euler(0),1,o.mv?2:0);if(o.brique!==0)PR('brique',S_.brique,[1.36,1.176,CM+.03+(o.br||0)],euler(o.brR||0),1);if(o.carnet!==0)PR('carnetC',S_.carnetC,o.cP||[1.36,1.168,CM-.10],o.cR||euler(.1,0,0),o.cS||.72);LUM('jour',[2.7,1.9,-.4],.9,'#ffe6b0',.5)};
