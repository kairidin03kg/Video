// The people of the film. Ziko in three ages: a bud on the head (day 1), one leaf, two leaves; his grandmother.
import {hex,Actor,Batch,THREE} from '../engine.js'; import {add,mul,mix,ss,cap,ell,box,axis} from '../geo.js'; import {Skeleton} from '../body.js';
import {piece,top,legs,hands,torse,n3,LAV} from '../jumeau/corps.js'; import {gens,HABITS,HC} from '../jumeau/gens.js'; import {ZD} from '../gateau/gens.js';
const H=hex,PI=Math.PI,two=f=>[['L',1],['R',-1]].flatMap(([s,m])=>f(s,m));
const balle=(A,sk,cell,r,n)=>{const g=new THREE.SphereGeometry(r,72,48),B=new Batch(),h=sk.o.head;B.add(g,{pat:28,lw:.0105,bone:'head',col:LAV,m:new THREE.Matrix4().makeTranslation(...h)});for(let i=0;i<B.b.length;i++)B.b[i]/=r;const k=B.sk();k.geo.setAttribute('aCell',new THREE.BufferAttribute(new Float32Array(B.v).fill(cell),1));A.part(k.geo,k.m);
  const t=(x,y,z)=>add(h,[x,y,z]),LM=a=>{const c=Math.cos(a),s=Math.sin(a);return[[c,s,0],[-s,c,0],[0,0,1]]};
  piece(A,n===0?[cap('head',t(0,r-.025,0),t(.002,r+.022,0),.012,.009),ell('head',t(.004,r+.034,0),[.013,.020,.013])]:[cap('head',t(0,r-.025,0),t(.004,r+.050,0),.013,.010),ell('head',t(.052,r+.087,0),[.058,.021,.026],LM(.55)),...(n>1?[ell('head',t(-.036,r+.077,0),[.042,.017,.022],LM(-.62))]:[])],{k:.006,cell:.004,color:()=>H(n===0?'#4f7a4a':'#24343c')},{lw:.003,ca:60,cb:60})};
// v.n leaves, v.use marks of fire on the clothes, v.nu bare feet
const zik=v=>{const D=ZD,sk=new Skeleton(D),A=new Actor(sk),f=v.f||.70,sl=D.ua*.66;hands(A,sk,LAV);torse(A,sk,LAV,f,sl-.02,{waist:1.04,bras:1});
  top(A,sk,{col:v.col,sl,hem:D.hipY-.045,waist:1.14,neck:.018,nr:.082,vee:.22,loose:.008,arm:1.02,fold:.0052,cell:.0056,more:[ell('pelvis',[0,D.hipY+.06,0],[D.shX*.86,.12,D.shX*.62]),...two((s,m)=>[cap('chest',[m*.030,D.neckY+.006,-.026],[m*D.shX*.90,D.shY+.018,-.016],.036,.036)])],color:(x,y,z,t,C)=>{if(v.use&&n3(x*19+3,y*19,z*19)>.83)return mul(C,.66);if(t>sl-.035)return mul(C,.82);if(t<0&&Math.hypot(x,(z+.01)*1.05)<.098&&y>D.neckY-.055-Math.max(0,z)*.25)return mul(C,.80);return C}});
  piece(A,[cap('neck',[0,D.neckY-.05,-.008],[0,D.neckY+.12,.002],.052,.048),...two((s,m)=>[cap('neck',[m*.046,D.neckY+.080,-.010],[m*.013,D.neckY-.036,.042],.011,.008)])],{k:.0085,cell:.0056,wk:.028,color:()=>LAV},{pat:25,lw:.0050,ca:26,cb:40});
  legs(A,sk,{col:'#46587c',hem:v.use?.12:.075,torn:v.use?1:0,feet:0,shoe:v.use?'#cfc6b6':'#e4ddcf',sole:'#f3ede0',fold:.0068,r:.95});balle(A,sk,v.face||0,.200,v.n);A.kind='z';return A};
// round glasses on a real nose
const lunettes=(A,sk,v)=>{const c=HC(sk),w=v.w||1,pr=[],N=14;for(const s of[1,-1]){const q=[c[0]+s*.0335*w,c[1]-.004,c[2]+.092];for(let i=0;i<N;i++){const a=i/N*2*PI,b=(i+1)/N*2*PI,p=t=>[q[0]+Math.cos(t)*.0245,q[1]+Math.sin(t)*.0225,q[2]-.012*Math.pow(Math.abs(q[0]-c[0]+Math.cos(t)*.0245)/.058,2)];pr.push(cap('head',p(a),p(b),.0022))}pr.push(cap('head',[q[0]+s*.0245,q[1]+.004,q[2]-.012],[c[0]+s*.078*w,c[1]+.004,c[2]+.010],.0022))}
  pr.push(cap('head',[c[0]-.009,c[1]+.001,c[2]+.092],[c[0]+.009,c[1]+.001,c[2]+.092],.0022));piece(A,pr,{k:.0006,cell:.0020,color:()=>H('#6a4a34')},{lw:.0016,cr:0,pat:26})};
export function troupe(C){const Z=(n,v)=>C[n]={S:.99,v:{face:0,...v},mk:zik,k:'z'};
  Z('zi',{col:'#c4473c',n:2,use:1});Z('zi0',{col:'#cc4a3e',n:0});Z('zi1',{col:'#c84a3e',n:1,use:1});
  C.mamie={S:.92,mk:gens,gens:1,k:'p',v:{cell:3,fem:1,w:.98,chin:.86,jaw:.94,nose:1.0,nw:1.0,eyeH:1.02,skin:'#e6bb9c',hair:'attache',knot:1,hc:'#cfcace',hc2:'#e6e2e4',browC:'#a8a2a6',iris:'#5a7a8e',iris2:'#a8c4d2',age:1.25,lips:'#b8685f',brow:.024,rouge:'214,110,96',habit:HABITS.gilet,bas:{col:'#5a4c60',shoe:'#7a5a4c'},plus:lunettes}};
}
