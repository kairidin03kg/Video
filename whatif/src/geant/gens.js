// The people of "Le dernier géant": the giant himself (Ziko, only bigger), a girl of nine in a red hat, a colonel, his mountain soldiers.
import {hex,THREE} from '../engine.js'; import {add,sub,mul,mix,mixv,norm,ss,clamp,cap,ell,box,axis} from '../geo.js'; import {ED} from '../jumeau/dims.js';
import {piece,top} from '../jumeau/corps.js'; import {gens,HC} from '../jumeau/gens.js'; import {ziko,echarpe,gilet} from '../gateau/gens.js';
const H=hex,PI=Math.PI,two=f=>[['L',1],['R',-1]].flatMap(([s,m])=>f(s,m)),rx=a=>axis([1,0,0],a),rz=a=>axis([0,0,1],a);
export const GS=25;// how many times bigger than a man: one unit of his world is ten metres
// his little sprout has become a real fir tree, so it is left out here
export function geant(v={}){const A=ziko(v);A.parts.pop();A.g.remove(A.g.children[A.g.children.length-1]);for(const[g]of A.parts){const a=g.attributes.aLW.array;for(let i=0;i<a.length;i++)a[i]*=9;g.attributes.aLW.needsUpdate=true}return A}
// a warm jacket: thick, zipped, with a high collar of wool
export const parka=(c,o={})=>(A,sk,D,b)=>{const E=ED===D||o.petit;top(A,sk,{col:c,more:b,waist:1.10,neck:.006,loose:E?.006:.013,grow:E?.017:.020,fold:E?.0052:.0085,hem:D.hipY-(E?.075:.12),nr:E?.060:.082,arm:E?1.0:1.04,color:(x,y,z,t,C)=>t>D.ua+D.fa-.045?mul(C,.70):t<0&&y<D.hipY-(E?.055:.085)?mul(C,.72):o.bande&&t<0&&Math.abs(y-(D.shY-.13))<.022?H(o.bande):C,line:(x,y,z)=>z>.02&&Math.abs(x)<.0030||z>.03&&Math.abs(y-(D.waistY+.01))<.0028&&Math.abs(x)>.05&&Math.abs(x)<.13?1:0});if(o.gilet)gilet(A,sk,o.gilet);if(o.ech)echarpe(A,sk,o.ech)};
export const C2={
  // a wool hat with a bobble
  bonnet:(A,sk,v)=>{const c=HC(sk),w=v.w||1,C=H(v.cc);piece(A,[ell('head',add(c,[0,.054,-.018]),[.108*w,.113,.129]),ell('head',add(c,[0,.172,-.040]),[.036,.034,.036])],{k:.006,cell:.0044,color:(x,y,z)=>y>c[1]+.146?H('#efe6da'):y<c[1]+.070+(c[2]-z)*.24?mul(C,.76):C,cut:(x,y,z,d)=>{if(y>c[1]+.150)return d-.004*Math.sin(x*190)*Math.sin(y*170)*Math.sin(z*180);const y0=c[1]+.036+(z-c[2])*.12;d-=(y<y0+.036?.0075:0)+.0016*Math.sin(Math.atan2(x-c[0],z-c[2]+.018)*42);return Math.max(d,y0-y)}},{pat:26,lw:.0050,ca:60,cb:60,off:c})},
  // the wide beret of the mountain troops, pulled down on one side
  tarte:(A,sk,v)=>{const c=HC(sk),w=v.w||1,C=H('#1f2a44');piece(A,[ell('head',add(c,[-.030,.105,-.022]),[.132*w,.034,.138],rz(-.20)),ell('head',add(c,[0,.066,-.016]),[.0865*w,.052,.108])],{k:.018,cell:.0046,color:(x,y,z)=>y<c[1]+.060?H('#14182a'):C,cut:(x,y,z,d)=>Math.max(d,c[1]+.046+(z-c[2])*.10-y)},{pat:26,lw:.0052,ca:40,cb:50,off:c});piece(A,[ell('head',add(c,[.040*w,.088,.084]),[.013,.015,.007])],{k:0,cell:.0032,color:()=>H('#d2b05c')},{pat:30,lw:.003,cr:0,off:c})},
  casque:(A,sk,v)=>{const c=HC(sk),w=v.w||1,C=H(v.cc||'#dfe5ec');piece(A,[ell('head',add(c,[0,.048,-.016]),[.102*w,.106,.122]),...two((s,m)=>[box('head',add(c,[m*.094*w,-.012,-.018]),[.012,.034,.030],.010)])],{k:.004,cell:.0048,color:(x,y,z)=>Math.sin(x*61+y*37)*Math.sin(z*53-y*41)>.42?mul(C,.74):C,cut:(x,y,z,d)=>Math.max(d,z>c[2]+.03?c[1]+.040-y:-1)},{pat:30,lw:.0054,ca:30,cb:40,off:c});
    piece(A,[box('head',add(c,[0,.074,.098]),[.066*w,.021,.020],.014)],{k:0,cell:.0044,color:(x,y,z)=>z>c[2]+.108?H('#3b4a63'):H('#23283a')},{pat:30,lw:.0044,cr:0,off:c})}};
const BAS={col:'#c3cad4',shoe:'#3a3f4c',boot:.24,sole:'#1d2029',r:1.12,fold:.008},BASC={col:'#4b5548',shoe:'#23252c',boot:.24,sole:'#16161c',r:1.06};
export function troupe(C){C.zi={S:GS,mk:geant,v:{face:0,deb:'#c93a31'}};
  const Q=(n,S,v)=>C[n]={S,v,mk:gens,gens:1};
  Q('colonel',1.05,{cell:0,w:1.02,jaw:1.08,chin:1.12,nose:1.14,nw:1.04,long:1.04,skin:'#cf9f7f',hair:'ras',hc:'#a9a6aa',browC:'#7d787c',bc:'#8f8a8c',bc2:'#c2bfc0',iris:'#5f7f98',age:1,brow:.044,habit:parka('#59634f',{ech:'#39433a'}),bas:BASC,plus:C2.tarte});
  Q('s1',1.06,{cell:1,w:1.0,jaw:1.06,chin:1.05,nose:1.04,skin:'#c48f6e',hair:'ras',hc:'#3a2a24',iris:'#4a3a2c',age:.4,brow:.044,habit:parka('#c9d0d9',{gilet:'#8f99a6',ech:'#6b7482'}),bas:BAS,plus:C2.casque});
  Q('s2',.98,{cell:2,fem:1,w:.95,chin:.84,jaw:.90,skin:'#dcae8c',hair:'attache',knot:1,hc:'#5a3528',iris:'#5b7f6e',brow:.028,lips:'#bd6a62',habit:parka('#c9d0d9',{gilet:'#8f99a6',ech:'#6b7482'}),bas:BAS,plus:C2.casque});
  Q('s3',1.03,{cell:3,w:1.02,jaw:1.02,chin:1.0,nose:1.10,skin:'#8a5c42',hair:'ras',hc:'#1f1a1e',iris:'#3a2a22',age:.3,brow:.044,habit:parka('#c9d0d9',{gilet:'#8f99a6',ech:'#6b7482'}),bas:BAS,plus:C2.casque});
  Q('fille',.98,{cell:0,fem:1,D:ED,kind:'e',w:1.05,jaw:.86,chin:.52,nose:.60,nw:.84,long:.86,neck:.74,eyeH:1.55,eyeW:1.14,irisR:1.18,skin:'#efc9aa',hair:'attache',hc:'#5e3828',hc2:'#744a34',iris:'#6a4a2e',iris2:'#c99a6a',lips:'#cc786e',brow:.022,rouge:'218,104,86',tie:'#c4574c',habit:parka('#3f6d86',{petit:1,ech:'#d79a3c'}),bas:{col:'#46506a',shoe:'#8a5a3e',boot:.16,r:.92},plus:C2.bonnet,cc:'#c5382f'})}
// the same people, ten times smaller, for the places where one unit is ten metres
export function petits(C){const Q=(n,S,v)=>C[n]={S,v,mk:gens,gens:1};
  Q('v1',1.0,{cell:1,skin:'#d9a384',hair:'ras',hc:'#4a3020',iris:'#4a3a2c',brow:.04,habit:parka('#b8473a',{ech:'#3a4258'}),bas:{...BASC,col:'#3d4a66'},plus:C2.bonnet,cc:'#3f5d78'});
  Q('v2',.93,{cell:2,fem:1,w:.95,chin:.84,jaw:.9,skin:'#e2b492',hair:'attache',knot:1,hc:'#7a4a2c',iris:'#5b7f6e',brow:.028,habit:parka('#c99a45',{ech:'#8a3f52'}),bas:{...BASC,col:'#5a4a58'},plus:C2.bonnet,cc:'#8a3f52'});
const mk=v=>{const A=gens(v);A.g.traverse(o=>{const a=o.geometry?.attributes?.aLW;if(a&&!a.done){a.done=1;for(let i=0;i<a.array.length;i++)a.array[i]*=.1;a.needsUpdate=true}});return A};for(const[n,m]of[['colonel','colonel'],['p1','s1'],['p2','s3'],['v1','v1'],['v2','v2'],['v3','fille']])C[n]={...C[m],S:C[m].S*.1,mk,v:{...C[m].v}}}
