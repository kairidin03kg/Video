// More places: mist, and what the later chapters need.
import {THREE,hex,Batch,toon} from '../engine.js'; import {rng,mul,mix,mixv,add} from '../geo.js'; import {inst,I,G_,P,T,Bx,Cy,Sp,S,Tor,tableau,grave,noSh,carnet} from './lieux.js';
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
