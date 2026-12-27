// The camp on the ridge (one unit = ten metres), the road tunnel and the cave under the ice (metres), the hand under the mountain (ten metres).
import {THREE,hex,Batch,pair,U,sdfGeo,toon} from '../engine.js'; import {rng,mul,mix,mixv,add,sub,norm,mesh,cap,ell,box,clamp,ss} from '../geo.js';
import {T,Bx,Cy,Sp,noSh,tableau} from '../cata/lieux.js'; import {LAV} from '../jumeau/corps.js'; import {inst} from './lieux.js';
const PI=Math.PI,H2=PI/2,H=hex,S=(m,a,b,c)=>m.multiply(new THREE.Matrix4().makeScale(a,b,c)),Tor=(R,r,n=20,m=8)=>new THREE.TorusGeometry(R,r,m,n),Con=(r,h,n=20)=>new THREE.ConeGeometry(r,h,n,1);
const I=(B,g,col,m,lw=.012,pat=30,x={})=>B.add(g,{col:typeof col==='string'?H(col):col,pat,lw,m,...x});
const G_=(...B)=>{const G=new THREE.Group();for(const b of B)G.add(pair(b.geo()));return G};
const hh=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return mix(mix(hh(i,j),hh(i+1,j),f),mix(hh(i,j+1),hh(i+1,j+1),f),g)},fb=(x,y,n=4)=>{let a=.5,s=0;for(let i=0;i<n;i++){s+=a*vn(x,y);[x,y]=[1.6*x+1.2*y,-1.2*x+1.6*y];a*=.5}return s};
const tube=(P,r,n=40,m=6)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(...p))),n,r,m);
// a grid i,j -> point, painted with one of the ground patterns
const drap=(nx,nz,f,col,pat,flip)=>{const p=[],c=[],ix=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){p.push(...f(i/(nx-1),j/(nz-1)));c.push(...(typeof col==='function'?col(i/(nx-1),j/(nz-1)):col))}for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i;flip?ix.push(a,a+1,a+nx,a+1,a+nx+1,a+nx):ix.push(a,a+nx,a+1,a+1,a+nx,a+nx+1)}const g=new THREE.BufferGeometry(),F=(k,v,s)=>g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(v),s)),n=nx*nz;F('position',p,3);g.setIndex(ix);g.computeVertexNormals();F('aCol',c,3);F('aBind',p,3);F('aPat',new Float32Array(n).fill(pat),1);F('aLW',new Float32Array(n),1);g.setAttribute('aOut',g.attributes.normal.clone());const m=new THREE.Mesh(g,toon);m.frustumCulled=false;return m};
// ================================================================ the camp, seen from the ridge
export const poste=()=>{const G=new THREE.Group(),B=new Batch(),r=rng(5),w=.0014;G.add(drap(40,40,(u,v)=>{const x=(u-.5)*1.7,z=(v-.5)*1.7,d=Math.hypot(x,z);return[x,-.9*Math.pow(Math.max(0,d-.55),1.25)+.018*(fb(x*5+3,z*5)-.45)*(d>.18?1:.3),z]},[1,0,0],34));
  // a low wall of snow bags
  for(let i=0;i<13;i++)for(let k=0;k<2;k++){const a=-1.25+(i+.5*k)*.21,R=.40;I(B,Bx(.082,.034,.050),k?'#8d8a72':'#7d7b66',T(Math.sin(a)*R,.018+.033*k,-Math.cos(a)*R,-a,0,(r()-.5)*.1),w)}
  // a tent, a mast, a table with a map and a radio
  const t=(x,y,z,...q)=>T(-.36+x,y,.10+z,.5).multiply(T(0,0,0,...q));for(const s of[-1,1])I(B,Bx(.30,.004,.235),'#7f8a78',T(-.36,.105,.10,.5).multiply(T(0,0,s*.078,0,s*.86)),w);I(B,new THREE.CylinderGeometry(.001,.155,.19,4,1),'#6e7968',T(-.36,.09,.10,.5+PI/4),w);
  I(B,Cy(.0035,.0045,.62,8),'#4b566c',T(.31,.31,-.20),w);for(let i=0;i<3;i++)I(B,Bx(.10-.02*i,.003,.003),'#4b566c',T(.31,.44+.05*i,-.20,.6),w);for(const[i,c]of['#3a5796','#eef1f4','#c8443a'].entries())I(B,Bx(.036,.066,.002),c,T(.33+.036*i,.565-.003*i,-.20-.004*Math.sin(i*2),.1*i),w*.6);
  I(B,Bx(.15,.005,.085),'#8a6550',T(.20,.082,-.05,.5),w);for(const x of[-.065,.065])for(const z of[-.034,.034])I(B,Bx(.006,.08,.006),'#5d4438',T(.20,.04,-.05,.5).multiply(T(x,0,z)),w);I(B,Bx(.088,.001,.060),'#e8dfc8',T(.20,.0852,-.05,.5).multiply(T(-.022,0,0,.1)),w*.5);I(B,Bx(.040,.028,.022),'#4b5548',T(.20,.099,-.05,.5).multiply(T(.045,0,-.012)),w);I(B,Cy(.0008,.0008,.11,5),'#2a3040',T(.20,.16,-.05,.5).multiply(T(.058,0,-.018)),w*.5);G.add(pair(B.geo()));return G};
// binoculars: the eye side is at the origin, they look to +z. 1 = ten metres
export const jumelles=()=>{const B=new Batch(),w=.0010;for(const s of[-1,1]){I(B,Cy(.0026,.0024,.0050,16),'#23283a',T(s*.0033,0,.0025,0,H2),w);I(B,Cy(.0032,.0028,.0060,16),'#3d4a3f',T(s*.0036,0,.0078,0,H2),w);I(B,Cy(.0042,.0033,.0062,18),'#4b5a4c',T(s*.0043,0,.0138,0,H2),w);I(B,Cy(.0036,.0036,.0064,18),'#8fc0dc',T(s*.0043,0,.0139,0,H2),0,5)}I(B,Bx(.0050,.0030,.0066),'#2a3040',T(0,.0004,.0075),w);return G_(B)};
// ================================================================ the road tunnel. It runs to +z; at the end there is something white and round
export const TL=66,TA=3.5,TB=3.1,TY0=1.35;
export const tunnel=()=>{const G=new THREE.Group(),B=new Batch(),F=new Batch(),r=rng(9);
  const pt=(u,v)=>{const a=mix(-.45,PI+.45,u),z=mix(-9,TL+4,v),k=1+.13*(fb(a*2.2+7,z*.45)-.45);return[Math.cos(a)*TA*k,Math.max(-.02,TY0+Math.sin(a)*TB*k),z]};
  const w=drap(56,300,pt,[0,0,0],34);w.userData.noshadow=1;G.add(w);
  F.add(new THREE.PlaneGeometry(9,TL+16),{col:H('#8f8b90'),pat:32,lw:0,m:T(0,0,TL/2-2,0,-H2)});for(let z=-6;z<TL-6;z+=4)I(F,Bx(.14,.012,1.9),'#d9d3c4',T(0,.006,z),0);G.add(noSh(pair(F.geo())));
  // steel ribs, lamps on a cable
  for(let z=-6;z<TL-2;z+=6){const g=new THREE.TorusGeometry(1,.028,6,40,PI+.6);I(B,g,'#66718a',S(T(0,TY0,z,0,0,-.3),TA*.965,TB*.965,2.6),.016)}
  for(const s of[-1,1])for(let z=-6;z<TL-6;z+=6)I(B,tube([[s*1.5,3.93,z],[s*1.52,3.70,z+3],[s*1.5,3.93,z+6]],.016,14,5),'#2a3040',undefined,.004);
  for(let i=0;i<LAMPES.length;i++){const[x,y,z]=LAMPES[i];I(B,Cy(.05,.13,.12,14),'#4b566c',T(x,y+.10,z),.010);I(B,Sp(14),'#ffeec0',S(T(x,y,z),.085,.10,.085),0,5)}
  // charges in the wall with their red wires
  const RC='#b5423a';for(const s of[-1,1])for(let k=0,z=3;z<TL-6;z+=2.6,k++){const y=1.35+.55*((k*7)%3)/2,a=Math.asin((y-TY0)/TB),x=s*(Math.cos(a)*TA*.955);for(let i=0;i<3;i++)I(B,Cy(.052,.052,.42,12),RC,T(x-s*.02,y+(i===1?.09:0),z+(i-1)*.056*2*.95,0,0,H2),.010);I(B,Bx(.10,.22,.28),'#3b4356',T(x-s*.05,y+.03,z),.010);I(B,Sp(8),'#ff6a4a',S(T(x-s*.12,y+.05,z),.022,.022,.022),0,5);I(B,tube([[x-s*.10,y-.06,z],[x-s*.25,y-.55,z+.5],[s*2.55,.05,z+1.2]],.013,14,5),'#c8352c',undefined,.004)}
  for(const s of[-1,1]){const P=[];for(let z=-4;z<=TL-4;z+=2)P.push([s*(2.5+.12*Math.sin(z*1.3)),.03,z]);I(B,tube(P,.020,180,5),'#c8352c',undefined,.005)}
  // boxes of explosive, barrels
  const cx=(x,y,z,ry,s=1)=>{const m=()=>T(x,y,z,ry);caisseB(B,m,s)};const pile=(x,z,n,s)=>{for(let i=0;i<n;i++){const k=i%2,h=(i/2|0);cx(x+(r()-.5)*.08,h*.47*s,z+(k-.5)*.98*s,(r()-.5)*.16,s)}};
  for(const[x,z,n]of[[-2.25,7,4],[2.2,12,5],[-2.3,17,6],[2.25,23,4],[-2.2,29,5],[2.3,34,6],[-2.25,41,6],[2.2,46,5]])pile(x,z,n,1);
  for(const[x,z]of[[2.35,4.4],[2.0,5.1],[-2.35,12.4],[2.4,28.2],[-2.0,35.4],[-2.45,36.0]]){I(B,Cy(.29,.29,.86,22),'#5d7488',T(x,.43,z),.014);for(const y of[.28,.58])I(B,Tor(.292,.014,24,6),'#46586b',T(x,y,z,0,H2),.006);I(B,Cy(.293,.293,.12,22),'#b5423a',T(x,.43,z),.006)}
  // the stack at the end
  for(let i=0;i<3;i++)for(let k=0;k<5-i;k++)cx((k-(4-i)/2)*.86,i*.47,TL-5.4+.10*(r()-.5),H2+(r()-.5)*.1);G.add(pair(B.geo()));
  // what the tunnel runs into
  const W=new Batch();W.add(new THREE.SphereGeometry(1,64,40),{col:LAV,pat:25,lw:.03,m:S(T(0,2.2,TL+3.6),9,6.5,6.0)});G.add(pair(W.geo()));
  const K=new Batch();for(let i=0;i<34;i++){const a=mix(-.2,PI+.2,i/33),s=.32+.5*r();K.add(new THREE.IcosahedronGeometry(s,0),{col:[.0,0,0],pat:34,lw:.012,flat:1,m:T(Math.cos(a)*3.25,Math.max(.1,TY0+Math.sin(a)*2.95),TL-2.6+.5*r(),r()*6,r()*6)})}G.add(pair(K.geo()));return G};
export const LAMPES=[];for(let z=-3;z<TL-4;z+=6)LAMPES.push([(LAMPES.length%2?1:-1)*1.52,3.52,z]);
function caisseB(B,m,s=1){const W1='#b98f62',W2='#9a7450',l=.011*s;I(B,Bx(.66*s,.40*s,.90*s),W1,m().multiply(T(0,.225*s,0)),l);for(const z of[-.36,.36])I(B,Bx(.70*s,.44*s,.07*s),W2,m().multiply(T(0,.225*s,z*s)),l);for(const y of[.045,.405])I(B,Bx(.69*s,.055*s,.92*s),W2,m().multiply(T(0,y*s,0)),l*.8);for(const q of[-1,1]){I(B,Bx(.012,.17*s,.40*s),'#b8362c',m().multiply(T(q*.334*s,.225*s,0)),l*.5);I(B,new THREE.ConeGeometry(.062*s,.11*s,4),'#f2e6c8',S(m().multiply(T(q*.344*s,.225*s,0)),.12,1,1),0,5);I(B,Bx(.40*s,.17*s,.012),'#b8362c',m().multiply(T(0,.225*s,q*.452*s)),l*.5)}}
export const caisse=()=>{const B=new Batch();caisseB(B,()=>T(0,-.225*.82,0),.82);return G_(B)};
// a panel on two legs: how many days are left
export const jours=()=>{const G=new THREE.Group(),B=new Batch();for(const s of[-1,1])I(B,Bx(.05,1.75,.05),'#4b566c',T(s*.42,.87,0),.010);I(B,Bx(1.20,.72,.10),'#2a3040',T(0,1.62,0),.014);G.add(pair(B.geo()));const t=tableau(1.06,.58,(g,W,h)=>{g.fillStyle='#161a26';g.fillRect(0,0,W,h);g.fillStyle='#ff5a40';g.font=`700 ${h*.80}px "DejaVu Sans Mono", monospace`;g.textAlign='center';g.textBaseline='middle';g.fillText('J-6',W/2,h*.54)});t.position.set(0,1.62,-.056);t.rotation.y=PI;G.add(t);return G};
// ================================================================ under the mountain: the rock, the little lit tunnel, and the hand that is round it. One unit = ten metres
export const sousmont=()=>{const G=new THREE.Group(),B=new Batch(),r=rng(3);
  const fond=(x,y)=>-3.4-1.8*fb(x*.22+4,y*.22)-1.3*fb(x*.7,y*.7+3)+(y>5.2?ss(5.2,7.5,y+.8*fb(x*.4,2))*6.2:0);
  const m=drap(170,110,(u,v)=>{const x=(u-.5)*58,y=(v-.5)*32-1.5;return[x,y,fond(x,y)]},[0,0,0],34,true);m.userData.noshadow=1;G.add(m);
  // the ceiling the hand holds
  G.add(drap(150,40,(u,v)=>{const x=(u-.5)*58,z=mix(-5,7,v);return[x,5.1+.9*(fb(x*.4+9,z*.4)-.45)+.5*(fb(x*1.3,z*1.3)-.45)+.030*z*z*(z>0?1:0),z]},[0,0,0],34));
  for(let i=0;i<44;i++){const x=(r()-.5)*36,s=.25+.6*r();B.add(new THREE.IcosahedronGeometry(s,0),{col:[0,0,0],pat:34,lw:.02,flat:1,m:S(T(x,5.0,-2+5*r(),r()*6,r()*6),1,1.5,1)})}
  // the tunnel, open on our side
  const R=.62,Y=.35,Z=-1.1;const sh=(x0,x1,a0,a1,q,c,p)=>{const g=new THREE.CylinderGeometry(q,q,x1-x0,40,1,true,a0,a1-a0).rotateZ(H2);if(c==='in')g.scale(1,1,1);return g};
  const OP=[.55,2.05];{const a=new THREE.Shape();const o=[];for(let i=0;i<=30;i++){const t=mix(.80,2*PI-.62,i/30);o.push([Math.cos(t)*R,Math.sin(t)*R])}const o2=[...o].reverse().map(([x,y])=>[x*1.22,y*1.22]);a.setFromPoints([...o,...o2].map(p=>new THREE.Vector2(...p)));const g=new THREE.ExtrudeGeometry(a,{depth:44,bevelEnabled:false,steps:1}).translate(0,0,-22).rotateY(-H2);I(B,g,'#7a6e6b',T(0,Y,Z),.014);const a2=new THREE.Shape([...o.map(([x,y])=>[x*.995,y*.995]),...[...o].reverse().map(([x,y])=>[x*.955,y*.955])].map(p=>new THREE.Vector2(...p)));I(B,new THREE.ExtrudeGeometry(a2,{depth:44,bevelEnabled:false,steps:1}).translate(0,0,-22).rotateY(-H2),'#efc48a',T(0,Y,Z),0)}
  I(B,Bx(44,.05,.96),'#8d8a92',T(0,Y-.40,Z),.008);for(let x=-21;x<21;x+=1.05){I(B,Sp(10),'#ffe9b0',S(T(x,Y+.42,Z),.055,.055,.055),0,5);if(r()<.75){const n=1+(r()*3|0);for(let i=0;i<n;i++)I(B,Bx(.11,.075,.08),i%2?'#b98f62':'#a97f54',T(x+.35+.0*i,Y-.335+.078*i,Z+.05+.16*r(),r()*.3),.006);I(B,Bx(.112,.026,.082),'#b8362c',T(x+.35,Y-.335,Z+.09),.0)}}
  G.add(pair(B.geo()));return G};
// four fingers and a thumb, pressed under the rock on both sides of the tunnel
export const main=()=>{const D=[],F=[[-5.2,-1.9,.98,.0],[-1.9,.95,1.12,.2],[1.75,-2.0,1.12,.1],[5.1,.85,1.0,-.1]];for(const[x,z,q,b]of F){const s=z>0?1:-1,zz=z>0?1.30:-3.35;D.push(cap('x',[x*.70,-7.6,-.6],[x*.96,-3.2,zz*1.12],q*1.16,q*1.06),cap('x',[x*.96,-3.2,zz*1.12],[x*1.05,.9,zz],q*1.04,q*.98),cap('x',[x*1.05,.9,zz],[x*1.10+b,4.30,zz*.80],q*.97,q*.88),ell('x',[x*1.10+b,4.75,zz*.78],[q*1.12,q*.62,q*1.06]))}D.push(ell('x',[0,-9.2,-.8],[5.6,3.6,3.0]),cap('x',[4.2,-9.6,.4],[8.6,-5.6,1.9],1.45,1.25),cap('x',[8.6,-5.6,1.9],[10.4,-1.9,1.5],1.22,1.05));const g=mesh(D,{k:.60,cell:.22,color:(x,y,z)=>LAV});const G=new THREE.Group();G.add(pair(sdfGeo(g,{pat:25,lw:.03})));return G};
// ================================================================ the cave under the glacier (metres)
const RW=(x,y)=>{const f=Math.min(1,Math.hypot(x-PAUME[0],y-PAUME[1])/.7);return(-.10+.55*(fb(x*.5+2,y*.5)-.47)+.16*(fb(x*1.7,y*1.7+4)-.47))*(.12+.88*f*f)+.9*Math.pow(Math.max(0,.55-y),2)*(f>.6?1:0)};
export const PAUME=[.33,1.05,0];
export const grotte=()=>{const G=new THREE.Group(),B=new Batch(),r=rng(14);G.add(drap(230,130,(u,v)=>{const x=(u-.5)*30,y=v*14-.2;return[x,y,RW(x,y)+.018*x*x+(y>7?.12*(y-7)*(y-7):0)]},[.5,1,0],35,true));
  G.add(drap(90,90,(u,v)=>{const x=(u-.5)*30,z=v*20-.6;return[x,.05*(fb(x*.7,z*.7)-.45)+.020*Math.max(0,Math.abs(x)-2)**2*.6,z]},[1,0,0],34));
  // side walls and roof of ice, behind the lens
  for(let i=0;i<34;i++){const s=i%2?1:-1,z=1+r()*14,x=s*(6.6+2.4*r()),q=.6+1.5*r();B.add(new THREE.IcosahedronGeometry(q,0),{col:[.5,1,0],pat:34,lw:.018,flat:1,m:S(T(x,q*.5,z,r()*6,r()*6),1,1.5,1)})}
  for(let i=0;i<46;i++){const x=(r()-.5)*15,z=.3+1.2*r(),l=.5+1.7*r()*r();I(B,Con(.05+.07*l,l,9),'#cfeaf4',T(x,6.4+.3*r()-l/2+.05*x*x*.3,z,0,PI),.010)}
  for(let i=0;i<26;i++){const x=(r()-.5)*9;if(Math.abs(x)<1.1)continue;const s=.08+.26*r();B.add(new THREE.IcosahedronGeometry(s,0),{col:[.5,1,0],pat:34,lw:.010,flat:1,m:T(x,s*.4,.35+.6*r()+Math.abs(x)*.05,r()*6,r()*6)})}
  // planks down to the ice, a prop, her little sledge
  for(let i=0;i<13;i++)I(B,Bx(1.05,.045,.24),i%3?'#a07a56':'#8b6748',T(.03*Math.sin(i*2.2),.045,1.35+i*.32,(r()-.5)*.08),.009);for(const s of[-1,1])I(B,Bx(.07,.05,4.2),'#6b4c38',T(s*.40,.012,3.2),.008);
  G.add(pair(B.geo()));return G};
export const lanterne=()=>{const B=new Batch();I(B,Cy(.085,.10,.05,18),'#4b566c',T(0,.025,0),.007);I(B,Cy(.062,.062,.17,18),'#ffdf9a',T(0,.13,0),0,5);for(let i=0;i<4;i++){const a=i*H2+.4;I(B,Cy(.006,.006,.18,6),'#39435a',T(Math.sin(a)*.07,.13,Math.cos(a)*.07),.003)}I(B,Con(.095,.07,18),'#4b566c',T(0,.25,0),.007);I(B,Tor(.055,.007,20,6),'#39435a',T(0,.31,0),.003);return G_(B)};
export const MOODG2={
  camp:{env:[1.02,1.02,1.04],fog:'#b4c8dc',tint:[.56,.60,.78],sun:[.72,.58,.38],sky:3,fogK:.0036,rimD:[-.6,.35,-.5],rim:[1,1,1,.55],key:[1.5,.92,.50],dust:[1,1,1],shade:.34},
  galerie:{env:[.98,.95,.94],fog:'#6a5a5c',tint:[.60,.52,.62],sun:[.28,.86,-.42],sky:3,fogK:.010,rimD:[-.5,.4,.6],rim:[1,.86,.62,.55],key:[1.62,1.10,.62],dust:[1,.9,.75],shade:.34},
  dessous:{env:[.96,.95,1.0],fog:'#4c4a60',tint:[.55,.55,.74],sun:[.34,.62,.70],sky:3,fogK:.004,rimD:[-.7,.3,.3],rim:[1,.90,.72,.6],key:[1.6,1.05,.58],dust:[1,.92,.8],shade:.34},
  glace:{env:[1.02,1.04,1.07],fog:'#a5cbdc',tint:[.55,.64,.82],sun:[.46,.74,.52],sky:3,fogK:.010,rimD:[.6,.35,-.6],rim:[1,.93,.80,.65],key:[1.52,1.02,.58],dust:[1,1,1],shade:.34}};
