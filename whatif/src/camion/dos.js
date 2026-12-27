// His back against the metal, his face turned to her: forty years of it, and what comes after.
import * as K from './k.js';
const{PP,ZF,FORT,mix,ss,hand,PI,GAP}=K;
// her fist comes a little closer to her when the metal does
export const NI=y=>{const k=ss(62,92,y);return{aL:{w:[mix(.26,.15,k),.86,mix(.10,.16,k)],f:[mix(-.05,-.02,k),1,.10],a:[-.35,0,1],curl:[1.5,1.5,1.5,1.5,.95],pole:[.9,-.1,-.3]}}};
export const XH=y=>mix(-.30,-.41,ss(60,99,y));
// back to the grille, feet on the road, his face turned to her
export const DOSM=(n,y,l,o={},fc=ZF,x)=>{const G=GAP(y),x0=o.px??XH(y),b=o.bas??0,e=(o.eff??0),tr=e*(.004*Math.sin(l*31)+.003*Math.sin(l*47+1)),re=.010*Math.sin(l*1.9),z=-G+(o.dz??.135),hk=mix(.90,.44,b)+tr+re*.4,yw=o.yaw??-mix(.22,.42,ss(60,95,y));
  const q9=ss(66,92,y),hh=s=>[x0+s*(s<0?mix(o.ec??.34,.19,q9):(o.ec??.34)),(o.hy??.98)-b*.30-(s<0?.05*q9:0),-G+.022],pk=o.prise??1;
  return PP(n,{p:[x0,0,z],yaw:yw,hk,lean:-.10+.05*b+(o.lean||0)+tr*2,twist:(o.twist||0)-.10,roll:o.roll||0,hz:0,head:o.head||[-.95,.10+.02*Math.sin(l*1.3),0],lL:o.lL||[.20+.34*b,0,-.05,.08],lR:o.lR||[.11+.34*b,0,-.05,-.06],kL:[.25,.1,1],kR:[-.25,.1,1],...(o.po||{})},fc,o.pins||[['L',hand('L',hh(1),[.75,-.55,0],[0,0,-1],[.12,.08,.10,.16,.25],[.9,-.2,.5]),pk],['R',hand('R',hh(-1),[mix(-.75,-.25,q9),mix(-.55,-.95,q9),0],[0,0,-1],[.12,.08,.10,.16,.25],[mix(-.9,-.35,q9),mix(-.2,-.8,q9),.5]),pk]],x)};
export const HAUT=(px,y)=>[['L',hand('L',[px+.36,.80,-GAP(y)+.022],[.75,-.55,0],[0,0,-1],[.12,.08,.10,.16,.25],[.9,-.2,.5]),1],['R',hand('R',[px-.02,1.66,-GAP(y)+.022],[-.12,1,0],[0,0,-1],[.12,.10,.12,.18,.25],[-.9,.1,.6]),1]];
export const EFF={...FORT,lid:.70,teeth:.040,m:.105};
