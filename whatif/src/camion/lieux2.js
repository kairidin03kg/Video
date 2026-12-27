// More places: mist, and what the later chapters need.
import {THREE,hex,Batch,toon,pair} from '../engine.js'; import {rng,mul,mix,mixv,add} from '../geo.js'; import {inst,I,G_,P,T,Bx,Cy,Sp,S,Tor,tableau,grave,noSh,carnet} from './lieux.js';
import {vague9} from '../jumeau/lieux2.js'; import {maison,battant9,chaise9,assiette,cuillere,mouette} from '../jumeau/lieux.js';
const quad=P=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P.flat()),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(8),2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();return g};
const PI=Math.PI,H2=PI/2,H=hex;
export const brumeG=()=>{const B=new Batch();I(B,new THREE.IcosahedronGeometry(1,3),'#c6ccd8',T(0,0,0),0,13);return inst(B.geo(),64,toon,false)};
export const voileG=()=>{const B=new Batch();I(B,new THREE.IcosahedronGeometry(1,2),'#b4c4d6',T(0,0,0),0,13);return inst(B.geo(),1300,toon,false)};
// half an apple, its heap of flesh, crumbs
export const pommeM=P(B=>{const g=new THREE.SphereGeometry(1,18,12,-Math.PI/2,Math.PI);I(B,g,'#c4473c',S(T(0,.042,0),.046,.042,.046),.004);I(B,new THREE.CircleGeometry(1,22),'#f0dcae',S(T(.001,.042,0,Math.PI/2),.045,.041,1),.003);I(B,new THREE.CircleGeometry(1,14),'#d9b878',S(T(.0016,.042,0,Math.PI/2),.012,.016,1),.0015);I(B,Sp(6),'#4a3026',S(T(.002,.045,.003),.002,.005,.003),0)});
export const pommeC=P(B=>{for(let i=0;i<16;i++){const a=i*2.4,q=.012+.045*((i*37%10)/10);I(B,Sp(8),i%2?'#ecd39a':'#d9b36a',S(T(Math.cos(a)*q,.009,Math.sin(a)*q),.016,.011,.015),.0025)}});
export const pulpe=()=>{const B=new Batch();I(B,new THREE.IcosahedronGeometry(1,1),'#e6c888',T(0,0,0),.05,30);return inst(B.geo(),60,toon,false)};
// a notebook with notes, a pencil, glass on the ground
export const carnetN=carnet(['pain : 3 ans','baguette : 3 ans','brioche : 4 ans','scooter : 40 min','ne rien poser','trop vite','voiture : casse','au bout d\'un an'],{});
export const crayon=P(B=>{I(B,Cy(.0042,.0042,.13,6),'#d8a23f',T(0,.065,0),.002);I(B,new THREE.ConeGeometry(.0042,.016,6),'#e9cfa4',T(0,-.008,0,0,PI),.0015);I(B,Cy(.0045,.0045,.014,6),'#c4574c',T(0,.136,0),.0015)});
export const eclatsV=P(B=>{const r=rng(17);for(let i=0;i<34;i++){const a=r()*6.28,q=1.35*Math.sqrt(r());I(B,Bx(.03+.05*r(),.008,.02+.04*r()),i%3?'#b9d2de':'#dfeaf0',T(Math.cos(a)*q,.008,Math.sin(a)*q*.8,r()*3),.002)}});
// the bar of the strongest man in the world: five plates a side
export const barre=P(B=>{I(B,Cy(.016,.016,2.3,12),'#aeb4be',T(0,0,0,0,0,H2),.005);for(const s of[-1,1]){I(B,Cy(.030,.030,.40,14),'#aeb4be',T(s*.98,0,0,0,0,H2),.005);for(let i=0;i<5;i++){I(B,Cy(.235,.235,.052,32),['#a8453e','#3f5f86','#a8453e','#c09a45','#4d5a4f'][i],T(s*(.76+i*.060),0,0,0,0,H2),.010);I(B,Cy(.10,.10,.056,22),'#3a3e4a',T(s*(.76+i*.060),0,0,0,0,H2),0)}I(B,Cy(.045,.045,.05,16),'#d8dbe2',T(s*1.07,0,0,0,0,H2),.005)}});
// a hall with a curtain, a platform, faces in the dark
export const salle=()=>{const W=new Batch(),B=new Batch(),r=rng(23);I(W,new THREE.PlaneGeometry(30,26),'#6d5a52',T(0,-.22,0,0,-H2),0,30);for(let i=0;i<46;i++)I(B,Cy(.19,.21,5.2,9),i%2?'#8e4a44':'#7d3f3b',T(-7+i*.31,2.4,-3.0+.05*Math.sin(i*1.7)),.012);
  I(B,Bx(3.6,.20,3.0),'#b98d5e',T(0,-.10,0),.014);for(let i=0;i<8;i++)I(B,Bx(3.56,.004,.012),'#8d6843',T(0,.002,-1.3+i*.37),0);I(B,Bx(3.9,.06,3.3),'#4d5268',T(0,-.18,0),.012);
  for(const s of[-1,1]){I(B,Bx(.06,1.1,.06),'#4d5268',T(s*2.8,.33,-1.9),.008);I(B,Bx(.06,1.1,.06),'#4d5268',T(s*3.9,.33,-1.9),.008);I(B,Bx(1.3,.06,.5),'#6a7086',T(s*3.35,.62,-1.9),.010);for(let i=0;i<5;i++)I(B,Cy(.20,.20,.05,24),['#a8453e','#3f5f86','#c09a45'][i%3],T(s*(2.95+i*.20),.85,-1.9,0,0,H2),.008)}
  for(let i=0;i<44;i++){const s=i%2?1:-1,x=s*(3.4+3.2*r()),z=-1.2+4.4*r(),y=.55+.35*r(),c=['#5f7288','#8a6a5a','#6f7f6a','#7a6078','#a08a5f'][Math.floor(r()*5)];if(z<-.8)continue;I(B,Sp(12),c,S(T(x,y,z),.24,.36,.17),.010);I(B,Sp(12),['#d9a384','#b98565','#8a5f48','#e6b898'][Math.floor(r()*4)],S(T(x,y+.52,z),.105,.13,.115),.008);I(B,Sp(10),['#3a2f2c','#6a4a38','#8f8a8a'][Math.floor(r()*3)],S(T(x,y+.57,z-.012),.112,.115,.118),.007)}
  const G=G_(W,B),t=grave(['CHAMPIONNAT DU MONDE'],4.6,.52,{col:'#f3e6cf',hi:'#5a2a28',size:[.62],k:300});t.position.set(0,3.05,-2.72);G.add(t);return G};
// ================================================================ the sea that stands still
export {battant9,chaise9,assiette,cuillere,mouette};
export const VZ=-6.5,VS=1.75;// the wave he climbs: middle of its foot, scale; crest at VS metres
export const merF=()=>{const W=new Batch(),B=new Batch(),F=new Batch(),r=rng(12);I(W,new THREE.PlaneGeometry(1400,900),[.4,.7,.7],T(0,0,-449,0,-H2),0,29);
  // sand: dry, wet, the slope of the beach
  const L=(z0,y0,z1,y1,c,pat=30)=>I(B,quad([[-170,y0,z0],[170,y0,z0],[170,y1,z1],[-170,y1,z1]].reverse()),c,T(0,0,0),0,pat);L(-3,-.35,.8,.05,'#a9966f');L(.8,.05,3.4,.28,'#bba67c');L(3.4,.28,15,1.35,'#d8c497');L(15,1.35,40,4.0,'#d2bd8e');
  // the last line of foam, stopped on the sand
  for(let i=0;i<330;i++){const x=-34+68*r(),z=1.15+.42*Math.sin(x*.42)+.22*Math.sin(x*1.3)+(r()-.5)*.14;I(F,Sp(8),'#eef3f2',S(T(x,.085+.075*(z-.8),z),.07+.10*r(),.018+.02*r(),.05+.05*r()),.005,13)}for(let i=0;i<150;i++){const x=-30+60*r(),z=.4-3.2*r();I(F,Sp(7),'#dfeaea',S(T(x,.02,z),.05+.22*r(),.012,.03+.06*r()),0,13)}
  // dunes, dry grass, a fence, stones, a forgotten bucket
  for(let i=0;i<20;i++){const x=-80+i*8.4;I(B,Sp(14),i%2?'#cdb888':'#c4b083',S(T(x,3.0+1.2*r(),27+5*r()),9,2.4+1.6*r(),5),.03)}for(let i=0;i<340;i++){const x=-40+80*r(),z=21+7*r();I(B,new THREE.ConeGeometry(.03,.5+.4*r(),3),mul(H('#8f9a66'),.8+.4*r()),T(x,2.7+(z-21)*.16+.5*r(),z,r()*6,.3*(r()-.5),.3*(r()-.5)),0)}
  for(let i=0;i<26;i++){const x=-14+i*.62;I(B,Cy(.022,.026,.95,6),'#a08a68',T(x,2.0+.02*(r()-.5),17.4+.15*r(),0,.06*(r()-.5),.10*(r()-.5)),.007)}for(let i=0;i<34;i++){const x=-30+60*r(),z=2+6*r(),q=.05+.12*r();I(B,new THREE.IcosahedronGeometry(q,1),mul(H('#8d888c'),.8+.4*r()),T(x,.15+(z-2)*.085,z),.008)}
  I(B,Cy(.13,.10,.20,16),'#c4574c',T(3.6,.50,4.6,0,.2,.5),.007);
  // rocks on the left, the headland far away with its light, two sails
  for(let i=0;i<14;i++){const q=.6+1.6*r();I(B,new THREE.IcosahedronGeometry(q,1),mul(H('#7d7a80'),.8+.35*r()),S(T(-24-9*r(),.2,-9+13*r(),r()*6),1,.75,1),.03,30)}for(let i=0;i<13;i++)I(B,Sp(14),mul(H('#7d9184'),.9+.2*r()),S(T(-190+i*13,-2,-215-10*r()),17,8+5*r(),10),.12);I(B,Cy(1.3,1.8,16,14),'#e9e4da',T(-48,15,-214),.09);I(B,Cy(1.5,1.5,2.4,14),'#b5574a',T(-48,24,-214),.09);
  for(const[x,z,k]of[[34,-150,1],[62,-190,.9]]){I(B,Sp(12),'#4f5f7c',S(T(x,.6,z),4.2*k,.9,1.2),.05);const sh=new THREE.Shape([[0,0],[4.6*k,0],[.2,9*k]].map(p=>new THREE.Vector2(...p)));I(B,new THREE.ShapeGeometry(sh),'#f1ece0',T(x-.6,1.6,z),.0,5);I(B,Cy(.06,.08,9.6*k,6),'#6a5a4a',T(x-.6,5.6,z),.03)}
  // swell, standing: long low backs of water
  for(let i=0;i<46;i++){const z=-11-i*2.6-3*r(),x=-46+92*r(),w=5+11*r();I(B,Sp(14),mixv(H('#4f8792'),H('#7fb0b8'),r()),S(T(x,-.05,z),w,.20+.35*r(),.75+.5*r()),0,30);if(i%2)for(let j=0;j<16;j++)I(F,Sp(7),'#e9f0f0',S(T(x+(j/15-.5)*w*1.3,.28+.1*r(),z+.35*r()),.16+.18*r(),.05,.07),.0,13)}
  const G=G_(B,F);G.add(noSh(pair(W.geo(),undefined,false)));
  // the waves: the one he climbs, its neighbours
  for(const[x,z,k,kx]of[[0,VZ,VS,VS*1.25],[-9.4,VZ+.9,1.25,1.9],[9.8,VZ-.7,1.45,2.0],[2.5,-15.5,1.7,2.4],[-13,-17,1.5,2.3],[17,-19,1.5,2.4]]){const V=vague9();V.position.set(x,0,z);V.scale.set(kx,k,k);G.add(V)}
  return G};
// ================================================================ a quay in 1978: houses, plane trees, a river with a slope down to it
export const QZ=-3.4,PENTE=[4.6,0,QZ];
export const quai=()=>{const R=new Batch(),B=new Batch(),V=new Batch(),r=rng(19),pav=(x0,x1,z0,z1,y,c,pat=17)=>I(R,new THREE.PlaneGeometry(x1-x0,z1-z0),c,T((x0+x1)/2,y,(z0+z1)/2,0,-H2),0,pat);
  pav(-60,60,QZ,5.4,0,'#c2b7a2');pav(-60,60,3.3,5.4,.004,'#cfc4b0');I(R,Bx(120,.14,.16),'#d6cdbd',T(0,.02,3.3),.012);
  I(R,new THREE.PlaneGeometry(300,60),[.4,.7,.7],T(0,-1.35,-33.4,0,-H2),0,29);
  // the wall of the quay, broken by the slope
  for(const[a,b]of[[-60,3.4],[5.8,60]]){I(B,Bx(b-a,.62,.42),'#b9a992',T((a+b)/2,.31,QZ+.1),.018,31,{wall:(x,y,z)=>[x,y,.4]});I(B,Bx(b-a,.10,.54),'#cbbfae',T((a+b)/2,.66,QZ+.1),.012);I(B,Bx(b-a,2.0,.3),'#a3947f',T((a+b)/2,-1.0,QZ-.1),.02,31,{wall:(x,y,z)=>[x,y,.5]})}
  I(B,quad([[3.4,0,QZ+.1],[5.8,0,QZ+.1],[5.8,-1.7,QZ-4.6],[3.4,-1.7,QZ-4.6]]),'#b3a791',T(0,0,0),0,17);for(const x of[3.4,5.8])I(B,Bx(.24,1.5,4.9),'#9c8d78',T(x,-1.47,QZ-2.2,0,-.346),.014,31,{wall:(x,y,z)=>[z,y,.4]});
  // the house with the blue door, its neighbours
  const im=(x0,x1,n,c,o={})=>{const w=x1-x0,h=n*2.9+.5,x=(x0+x1)/2;I(B,Bx(w,h,7),c,T(x,h/2,5.4+3.5),.04);I(B,Bx(w,.4,7.05),mul(H(c),.8),T(x,.2,8.9),.01);const nb=Math.max(2,Math.round(w/2.1));for(let j=0;j<n;j++)for(let i=0;i<nb;i++){const X=x0+(i+.5)*w/nb;if(j===0&&o.porte===i)continue;I(B,Bx(1.10,1.55,.10),'#ece6da',T(X,j*2.9+1.75,5.38),.012);for(const e of[-.25,.25])I(B,Bx(.46,1.38,.08),'#66788c',T(X+e,j*2.9+1.75,5.34),.008);for(const e of[-1,1])I(B,Bx(.44,1.55,.06),o.v||'#7f9aa3',T(X+e*.80,j*2.9+1.75,5.35),.010);I(B,Bx(1.3,.09,.22),'#cbb79a',T(X,j*2.9+.93,5.32),.010)}
    I(B,new THREE.CylinderGeometry(.01,4.4,2.2,4,1),'#a8644f',S(T(x,h+1.1,8.9,PI/4),w/6.1,1,1.2),.04)};
  im(-5.0,1.4,2,'#dcc7a4',{porte:1,v:'#5f86a0'});im(-12,-5.0,3,'#c9b2a0');im(1.4,9,3,'#d3ccbc',{v:'#8f7a6a'});im(9,16,2,'#cfb79a');im(-20,-12,2,'#d2c4ae');im(16,26,3,'#c7ab96');im(-32,-20,3,'#d0c2ac');
  I(B,Bx(1.24,2.3,.10),'#e6ddcb',T(-1.8,1.15,5.38),.014);I(B,Bx(1.0,2.08,.08),'#4d7390',T(-1.8,1.04,5.33),.010);for(let i=0;i<5;i++)I(B,Bx(.010,2.0,.012),'#33526c',T(-2.15+i*.175,1.04,5.285),0);I(B,Sp(10),'#b08a55',S(T(-1.45,1.0,5.27),.034,.034,.034),.006);I(B,Bx(1.5,.14,.6),'#b8ab99',T(-1.8,.07,5.1),.012);
  // trees on the quay
  for(const[x,s]of[[-7.5,3],[-.8,8],[10.6,12],[17,15],[-15,21]]){const q=rng(s);I(V,Cy(.13,.20,3.2,9),'#8a7a64',T(x,1.6,-2.2),.016);for(let i=0;i<9;i++){const a=q()*6.3,R_=1.35*q();I(V,Sp(11),mul(H('#8f9c5c'),.82+.4*q()),S(T(x+Math.cos(a)*R_,4.0+1.5*q(),-2.2+Math.sin(a)*R_,q()*3),.95,.72,.9),.022,30)}}
  // the other bank
  for(let i=0;i<14;i++){const x=-52+i*8,h=5+4*r();I(B,Bx(7.6,h,5),['#cdbda4','#c2ad97','#d6cab4','#bfb09c'][i%4],T(x,h/2-.9,-41),.05);for(let j=0;j<Math.floor(h/2.4);j++)for(let k=0;k<3;k++)I(B,Bx(.9,1.2,.1),'#7a8794',T(x-2.3+k*2.3,.6+j*2.3,-38.45),.012);I(B,new THREE.CylinderGeometry(.01,5.3,1.8,4,1),'#a5705c',S(T(x,h,-41,PI/4),1,1,.7),.04)}I(B,Bx(130,1.6,1),'#a3947f',T(0,-.8,-37.8),.03);
  // a small round car of that time
  {const x=-7.6,z=4.4-1.9,c='#b9a45c',m=(px,py,sx,sy,sz)=>S(T(x+px,py,z),sx,sy,sz);I(B,Sp(20),c,m(0,.62,1.72,.36,.70),.014);I(B,Sp(18),c,m(-.10,.98,1.0,.52,.60),.014);I(B,Sp(16),'#66788c',S(T(x-.10,1.05,z),.90,.40,.615),.006);I(B,Bx(.06,.9,1.24),c,T(x-.12,1.05,z),.004);for(const a of[-1.05,1.05])for(const s of[-1,1]){I(B,Cy(.30,.30,.14,20),'#2b2c36',T(x+a,.30,z+s*.60,0,H2),.010);I(B,Cy(.16,.16,.15,16),'#d8d2c4',T(x+a,.30,z+s*.605,0,H2),.005)}for(const s of[-1,1])I(B,Sp(10),'#f6e6b4',S(T(x+1.55,.74,z+s*.45),.10,.11,.11),.008,5)}
  return G_(R,B,V)};
// ================================================================ the cellar: rubble walls, a low vault, a slit of daylight, shelves
export const CM=-2.2;// the wall with the lines looks to +z
export const caveF=()=>{const R=new Batch(),B=new Batch(),r=rng(44),wl=(b,p,c,k)=>I(R,Bx(...b),c,T(...p),.02,31,{wall:k?(x,y,z)=>[z,y,.36]:(x,y,z)=>[x,y,.36]});
  I(R,new THREE.PlaneGeometry(9,8),'#857a70',T(0,0,0,0,-H2),0,30);wl([7,3,.5],[0,1.5,CM-.25],'#a49684');wl([.5,3,6],[-3.0,1.5,.6],'#94877a',1);wl([.5,3,6],[3.2,1.5,.6],'#94877a',1);wl([7,3,.5],[0,1.5,3.4],'#8d8073');
  for(let i=0;i<13;i++){const a=PI*(i+.5)/13,t=Math.atan2(.95*Math.cos(a),-2.95*Math.sin(a));I(R,Bx(.80,.18,6),'#978a7c',T(2.98*Math.cos(a),1.95+.95*Math.sin(a),.6,0,0,t),.012,31,{wall:(x,y,z)=>[z,x,.40]})}
  // the slit on the right, light on its sill
  I(B,Bx(.12,.34,.95),'#fff0c8',T(2.93,1.92,-.4),.012,5);for(const e of[-.16,.16])I(B,Cy(.012,.012,.36,6),'#3a3f4c',T(2.86,1.92,-.4+e),.004);
  // barrels, a crate, sacks, bottles, a broom, a pram under a sheet
  for(const[x,z,k]of[[2.45,1.9,1],[2.5,1.05,.85]]){I(B,Cy(.30*k,.27*k,.42*k,18),'#8a6444',T(x,.63*k,z),.012);I(B,Cy(.27*k,.30*k,.42*k,18),'#8a6444',T(x,.21*k,z),.012);for(const y of[.10,.42,.74])I(B,Cy(.305*k,.305*k,.03,20),'#4a4e58',T(x,y*k,z),.004)}for(let i=0;i<3;i++)I(B,Sp(12),'#b5a182',S(T(-2.35+.1*i,.22+.02*i,1.4+i*.55),.34,.26,.30),.012);I(B,Bx(.62,.36,.44),'#a0805a',T(-2.3,.18,.35,.2),.012);for(let i=0;i<5;i++){I(B,Cy(.036,.040,.20,12),'#5e7a62',T(-2.48+i*.095,.46,.30+.08*(i%2)),.005);I(B,Cy(.013,.028,.10,10),'#5e7a62',T(-2.48+i*.095,.61,.30+.08*(i%2)),.004)}
  // the bricked patch and the hole behind one brick
  for(let j=0;j<5;j++)for(let i=0;i<5;i++){if(i===2&&j===2)continue;I(B,Bx(.215,.066,.06),mul(H('#a5614a'),.82+.3*r()),T(1.30+(i-2)*.228+(j%2?.0:.06),1.02+j*.078,CM+.02),.005)}I(B,Bx(.225,.070,.01),'#1c1a24',T(1.36,1.176,CM+.012),0,5);
  return G_(R,B)};
export const brique=P(B=>I(B,Bx(.21,.064,.11),'#ad664d',T(0,0,0),.005));
export const etag=P(B=>{const r=rng(3);for(const x of[-.72,.72])for(const z of[-.16,.16])I(B,Bx(.06,1.95,.05),'#7c5f46',T(x,.98,z),.010);for(const y of[.18,.72,1.26,1.80])I(B,Bx(1.56,.045,.40),'#8d6e52',T(0,y,0),.010);for(const y of[.18,.72,1.26])for(let i=0;i<8;i++){const x=-.62+i*.175,h=.16+.10*r();if(r()<.14)continue;I(B,Cy(.062,.062,h,14),['#b5574a','#c9a25a','#7f9a56','#8a6a94','#c98a4e'][Math.floor(r()*5)],T(x,y+.022+h/2,.02),.006);I(B,Cy(.050,.050,.03,14),'#cfd3d9',T(x,y+.04+h,.02),.005)}I(B,Bx(.40,.20,.28),'#a0805a',T(.3,1.93,0),.010);for(let i=0;i<2;i++)I(B,Bx(.04,2.05,.02),'#7c5f46',T(0,1.0,-.18,0,0,i?.62:-.62),.006)});
// strokes of chalk on a wall, upright
export const traitV=()=>{const B=new Batch(),r=rng(6);for(let i=0;i<6;i++)I(B,Bx(.0085+.004*r(),.030,.0025),'#efebe0',T((r()-.5)*.002,-.075+i*.030,0,0,0,(r()-.5)*.05),0,5);return inst(B.geo(),64,toon,false)};
const PAG={al:'center',z:.105,y0:.30,li:1.75};export const carnet1=carnet(['La poussette','roule vers','la rivière.',"J'ai le temps."],PAG),carnetF=carnet(['Ils ne me','reconnaîtront','pas. Je le fais','quand même.'],PAG),carnetC=P(B=>{I(B,Bx(.155,.030,.215),'#6a4a3c',T(0,0,0),.005);I(B,Bx(.150,.022,.217),'#eadfc4',T(.004,0,0),0);I(B,Bx(.02,.032,.217),'#53392e',T(-.07,0,0),.003)});
// ================================================================ the family house
export const chezM=()=>maison({porte:0,table:0});
export const tableM=P(B=>{I(B,Bx(2.1,.050,1.0),'#9a6f50',T(0,.725,0),.010);for(const a of[-.94,.94])for(const b of[-.40,.40])I(B,Bx(.075,.70,.075),'#855e44',T(a,.35,b),.009);I(B,Bx(1.5,.008,.72),'#dfe4dc',T(0,.754,0),.005);for(const s of[-1,1])I(B,Bx(1.5,.004,.03),'#6f93a8',T(0,.7595,s*.31),0)});
export const chapeauF=P(B=>{I(B,new THREE.ConeGeometry(.075,.19,20),'#6d92a8',T(0,.095,0),.005);for(let i=0;i<3;i++)I(B,Tor(.060-.017*i,.0065,20,6),'#f0e6d2',T(0,.036+i*.045,0,0,H2),0);I(B,Sp(10),'#d8ac45',S(T(0,.195,0),.017,.017,.017),.003)});
export const eclatI=()=>{const B=new Batch();I(B,Bx(1,.12,.7),'#cfe2ea',T(0,0,0),0,5);return inst(B.geo(),60,toon,false)};
// a piece of a white chalk arrow on the road, one step long
export const fleche=()=>{const B=new Batch();I(B,Bx(.16,.004,.30),'#efe9dc',T(0,0,0),0,5);return inst(B.geo(),40,toon,false)};
// the brake pedal: wide steel, rubber ribs, an arm that goes up under the dashboard
export const pedale=()=>{const B=new Batch();I(B,Bx(.36,.030,.17),'#b9c0ca',T(0,0,0),.008,5);for(let i=0;i<5;i++)I(B,Bx(.32,.012,.014),'#4a4f5c',T(0,.018,-.062+i*.031),0,5);I(B,Bx(.05,.05,.50),'#8f97a4',T(0,.10,.29,0,-.42),.008);I(B,Cy(.032,.032,.12,12),'#c4574c',T(0,-.05,.0),.006);return pair(B.geo())};
// the ring a drop leaves on the wet road
export const rond=()=>{const B=new Batch();I(B,Tor(.05,.0035,18,4),'#dfe8ee',T(0,0,0,0,H2),0,5);return inst(B.geo(),260,toon,false)};
// the voucher, as it comes out of a fist that has been closed for a hundred years
export const froisse=()=>{const B=new Batch(),r=rng(17),g=new THREE.IcosahedronGeometry(.030,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.78+.34*Math.abs(Math.sin(x*190+y*140)*Math.cos(z*170+x*90));p.setXYZ(i,x*k*1.2,y*k*.72,z*k)}g.computeVertexNormals();I(B,g,'#f6f0de',T(0,0,0),.003);I(B,Bx(.022,.004,.004),'#4f7f9a',T(.004,.0235,.002,.4,0,.1),0);I(B,Bx(.014,.004,.004),'#c4473c',T(-.010,.0225,.010,-.5,0,0),0);return pair(B.geo())};
// the photograph of the grandfather with the pram, framed
const PAPI=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src='./camion/photo_papi.jpg'});
export const cadre=()=>{const B=new Batch(),G=new THREE.Group();for(const s of[-1,1]){I(B,Bx(.035,.555,.034),'#6b4a3c',T(s*.350,0,0),.006);I(B,Bx(.735,.035,.034),'#6b4a3c',T(0,s*.275,0),.006)}I(B,Bx(.69,.53,.012),'#4d352c',T(0,0,-.010),0);G.add(pair(B.geo()));if(PAPI){const p=tableau(.68,.524,(g,w,h)=>g.drawImage(PAPI,0,0,w,h),1300);p.position.z=.004;G.add(p)}return G};
// the driver's door, hinged at its front edge
export const portiere=P(B=>{const C='#2f6f7c';I(B,Bx(.06,1.24,1.18),'#3f7583',T(0,1.12,-.60),.014);for(const z of[-.03,-1.17])I(B,Bx(.05,.98,.06),'#3f7583',T(0,2.22,z),.010);I(B,Bx(.05,.06,1.18),'#3f7583',T(0,2.70,-.60),.010);I(B,Bx(.02,.90,1.0),'#4c5260',T(-.035,1.18,-.60),.006);I(B,Bx(.05,.05,.60),'#33363f',T(-.06,1.42,-.55),.006)});
// leaves in the air, chalk dust on the fingers, a ball
const feuille_=c=>()=>{const B=new Batch();I(B,Sp(7),c,S(T(0,0,0),.036,.0045,.021),.0022);I(B,Cy(.0022,.0022,.03,4),'#6a5a42',T(-.045,0,0,0,0,H2),0);return inst(B.geo(),64,toon,true)};
export const feuilleI=feuille_('#8fa04e'),feuilleJ=feuille_('#cb9443');
export const poudre=()=>{const B=new Batch();I(B,Sp(7),'#fbfaf6',T(0,0,0),0);return inst(B.geo(),40,toon,true)};
export const ballon=P(B=>{I(B,Sp(24),'#b8493f',S(T(0,0,0),.115,.115,.115),.008);I(B,Tor(.1155,.010,30,6),'#f0e6d2',T(0,0,0,.4,0),0);I(B,Tor(.1155,.010,30,6),'#f0e6d2',T(0,0,0,H2,.5),0)});
export const steto=P(B=>{I(B,Tor(.082,.006,26,6),'#2e3440',S(T(0,.0,.0,0,H2-.62),1,1.25,1),.002);I(B,Cy(.006,.006,.10,7),'#2e3440',T(0,-.108,.092),.002);I(B,Cy(.021,.021,.012,16),'#b4bac2',T(0,-.165,.096,0,H2),.003)});
