// Hair for people who are not the hero: each returns [[primitives, mesh options], ...] around the head centre h
import {add,cap,ell,rng,norm,mul,box} from './geo.js'; import {hex} from './engine.js';
const at=(h,x,y,z)=>add(h,[x,y,z]);
// a shell over the ball with an opening for the face: open below yf(x) and in front of zf
const shell=(h,col,{r=.249,yf=()=>.10,zf=.02,low=-.10,cell=.0085,sm=0,extra=[]}={})=>[[ell('head',h,[r,r*1.02,r]),...extra],{k:.012,cell,color:()=>hex(col),cut:(x,y,z,d)=>{const X=x-h[0],Y=y-h[1],Z=z-h[2],c=Math.max(Math.min(Z-zf,yf(X,Z)-Y),low-Y+.6*Math.max(0,Z)),q=sm?Math.max(sm-Math.abs(d-c),0)/sm:0;return Math.max(d,c)+q*q*sm*.25}}];
export const mum=(c='#6e4636')=>h=>[shell(h,c,{yf:x=>.165-.42*Math.abs(x+.05),zf:.0,low:-.13,r:.253,cell:.0062,sm:.018,extra:[ell('head',at(h,-.05,.17,.13),[.12,.055,.07]),ell('head',at(h,.10,.15,.12),[.10,.05,.07])]}),
  [[ell('head',at(h,0,.17,-.20),[.095,.088,.085]),ell('head',at(h,.02,.235,-.22),[.045,.035,.04])],{k:.02,cell:.008,color:()=>hex(c)}],[[cap('head',at(h,-.07,.125,-.165),at(h,.07,.125,-.165),.026)],{k:0,cell:.007,color:()=>hex('#d9a441')}]];
export const spiky=(c)=>h=>{const r=rng(4),e=[];for(let i=0;i<13;i++){const a=i*2.4,b=.35+.75*r(),d=norm([Math.sin(a)*b,1,Math.cos(a)*b-.25]);e.push(cap('head',add(h,mul(d,.20)),add(h,mul(d,.30+.05*r())),.055,.008))}return[shell(h,c,{yf:x=>.13+.02*Math.sin(x*60),zf:.05,low:-.02,extra:e})]};
export const bob=(c)=>h=>[shell(h,c,{r:.254,yf:x=>.115-.05*Math.cos(x*8),zf:.03,low:-.20})];
export const pony=(c)=>h=>[shell(h,c,{cell:.0062,sm:.018,yf:x=>.14-.3*Math.abs(x),zf:.0,low:-.08,extra:[cap('head',at(h,0,.16,-.19),at(h,0,.03,-.36),.065,.05),cap('head',at(h,0,.03,-.36),at(h,.02,-.16,-.33),.05,.014)]}),[[cap('head',at(h,-.03,.15,-.225),at(h,.03,.15,-.225),.034)],{k:0,cell:.008,color:()=>hex('#e9b23c')}]];
export const curly=(c)=>h=>{const r=rng(8),e=[];for(let i=0;i<30;i++){const y=.30+.70*r(),a=r()*6.283,q=Math.sqrt(1-y*y),d=[Math.sin(a)*q,y+.10,Math.cos(a)*q-.22];e.push(ell('head',add(h,mul(norm(d),.225)),[.062,.062,.062]))}return[[e,{k:.006,cell:.009,color:()=>hex(c)}]]};
export const side=(c)=>h=>[shell(h,c,{cell:.0062,sm:.018,yf:x=>.11+.22*x,zf:.04,low:-.04,extra:[ell('head',at(h,-.06,.20,.10),[.15,.06,.11])]})];
export const capHat=(c,vis,hair='#4a3a3a')=>h=>[[[ell('head',at(h,0,.05,-.005),[.250,.225,.250])],{k:0,cell:.0085,color:(x,y,z)=>y-h[1]<.115?hex(vis):hex(c),cut:(x,y,z,d)=>Math.max(d,h[1]+.075-y)}],[[ell('head',at(h,0,.085,.20),[.17,.020,.15])],{k:0,cell:.008,color:()=>hex(vis)}],shell(h,hair,{r:.236,yf:()=>.3,zf:.0,low:-.05})];
