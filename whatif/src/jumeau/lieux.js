// Places of the twin film: the house in Brittany (a night of rain, supper inside), the lighthouse in the open sea, the boat.
// Colours are quiet on purpose: dusty wood, slate, sage, navy; the only strong ones are the two jackets.
import {THREE,hex,Batch,pair,U,sdfGeo,toon2} from '../engine.js'; import {rng,mul,mix,mixv,add,sub,norm,mesh,cap,ell,box,clamp,ss} from '../geo.js';
import {T,Bx,Cy,Sp,tableau,noSh} from '../cata/lieux.js'; import {n3} from './corps.js';
const PI=Math.PI,H2=PI/2,H=hex,S=(m,a,b,c)=>m.multiply(new THREE.Matrix4().makeScale(a,b,c)),Tor=(R,r,n=20,m=8)=>new THREE.TorusGeometry(R,r,m,n);
const I=(B,g,col,m,lw=.008,pat=30,x={})=>B.add(g,{col:typeof col==='string'?H(col):col,pat,lw,m,...x});
const quad=P=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P.flat()),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(8),2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();return g};
// a wall in the plane z with holes. H_: [x0,x1,y0,y1]; dir 1 looks to +z
const pan=(B,z,x0,x1,y0,y1,holes,col,pat,dir=1)=>{const xs=[x0,x1,...holes.flatMap(h=>[h[0],h[1]])].sort((a,b)=>a-b),ys=[y0,y1,...holes.flatMap(h=>[h[2],h[3]])].sort((a,b)=>a-b);for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++){const a=xs[i],b=xs[i+1],c=ys[j],d=ys[j+1];if(b-a<.001||d-c<.001)continue;const mx=(a+b)/2,my=(c+d)/2;if(holes.some(h=>mx>h[0]&&mx<h[1]&&my>h[2]&&my<h[3]))continue;const P=dir>0?[[a,c,z],[b,c,z],[b,d,z],[a,d,z]]:[[b,c,z],[a,c,z],[a,d,z],[b,d,z]];B.add(quad(P),{col:H(col),pat,lw:0,wall:(x,y)=>[x,y,0]})}};
// ---------------------------------------------------------------- the house
export const DOOR=[-1.45,0,0],WIN=[1.75,1.52,0],TAB=[1.75,.745,-2.35],FOND=-5.3;const DW=.50,DH=2.08,WW=.95,WY=[.92,2.12],TH=.38,RX=[-2.9,4.7],CEIL=2.62;
export const PLACES={soeur:[.95,-3.22,0],hugo:[2.05,-3.22,0],pere:[-.02,-2.35,H2],inconnu:[3.52,-2.35,-H2],moi:[1.45,-1.46,PI]};
// the door leaf, hinge side to the left, middle of its foot at X; the table with what stands on it
const porteB=(B,X,Y,Z)=>{I(B,Bx(DW*2,DH,.07),'#4d7390',T(X,DH/2,Z),.010);for(let i=0;i<6;i++)I(B,Bx(.010,DH*.98,.012),'#33526c',T(X-DW+.166*(i+.5)+.0,DH/2,Z+.038),0);for(const y of[.30,1.78])I(B,Bx(DW*1.92,.13,.03),'#42657f',T(X,y,Z+.045),.007);for(const y of[.30,1.78])for(let i=0;i<5;i++)I(B,Sp(8),'#23303e',S(T(X-.38+i*.19,y,Z+.062),.014,.014,.010),0);
  I(B,Tor(.052,.011),'#2a2c36',T(X,1.30,Z+.065),.005);I(B,Bx(.05,.05,.03),'#2a2c36',T(X,1.352,Z+.054),.005);I(B,Sp(12),'#b08a55',S(T(X+.37,1.02,Z+.075),.034,.034,.034),.006);I(B,Bx(.05,.16,.02),'#4a3f38',T(X+.37,.94,Z+.045),.005);};
const tableB=(B,tx,ty,tz,plats)=>{// table and cloth
  I(B,Bx(2.75,.050,1.02),'#8a5f45',T(tx,ty-.025,tz),.010);for(const a of[-1.22,1.22])for(const b of[-.40,.40])I(B,Bx(.08,.70,.08),'#7a5340',T(tx+a,.35,tz+b),.009);I(B,Bx(1.95,.012,.40),'#d8cfbd',T(tx,ty+.005,tz),.006);for(const s of[-1,1])I(B,Bx(1.95,.004,.022),'#a35a52',T(tx,ty+.013,tz+s*.165),0);
  // six plates for five people
  const as=(x,z,full=1)=>{I(B,Cy(.128,.082,.024,24),'#e4ded2',T(x,ty+.013,z),.006);I(B,Cy(.095,.088,.006,22),full?'#c98247':'#d6d0c4',T(x,ty+.026,z),0);I(B,Tor(.108,.006,24,6),'#5f7a94',T(x,ty+.027,z,0,H2),0);I(B,Cy(.034,.028,.10,12),'#9fb4bd',T(x+.17,ty+.05,z-.12*Math.sign(z-tz+.001)),.005)};for(const[x,z,f]of plats||[[-.80,-.32,1],[.30,-.32,1],[-1.23,0,1],[1.23,0,1],[-.30,.33,0],[.60,.33,1]])as(tx+x,tz+z,f);
  // tureen, bread, bottle, candle
  I(B,new THREE.SphereGeometry(1,28,14,0,2*PI,PI*.36,PI*.64),'#e4ded2',S(T(tx-.25,ty+.100,tz-.02),.168,.100,.138),.008);I(B,Cy(.150,.150,.015,24),'#c98247',S(T(tx-.25,ty+.135,tz-.02),1,1,.82),.005);I(B,Tor(.152,.012,24,8),'#d5cebf',S(T(tx-.25,ty+.143,tz-.02,0,H2),1,.82,1),.005);for(const s of[-1,1])I(B,Tor(.030,.010,12,6),'#d5cebf',T(tx-.25+s*.175,ty+.10,tz-.02),.005);
  I(B,Sp(14),'#b07a48',S(T(tx+.75,ty+.065,tz-.05,.5),.20,.070,.085),.008);for(let i=0;i<4;i++)I(B,Bx(.012,.012,.11),'#8a5a34',T(tx+.65+i*.065,ty+.130,tz-.055,.5),0);I(B,Cy(.036,.040,.20,14),'#5e7a62',T(tx-.77,ty+.10,tz+.10),.006);I(B,Cy(.014,.030,.10,12),'#5e7a62',T(tx-.77,ty+.25,tz+.10),.005);};
export function maison(o={}){const G=new THREE.Group(),W=new Batch(),B=new Batch(),L=new Batch(),r=rng(11),dr=[DOOR[0]-DW,DOOR[0]+DW,0,DH],wi=[WIN[0]-WW,WIN[0]+WW,...WY],wj=[-6.2,-4.6,.92,2.12],up=[[-4.1,-3.0,3.35,4.6],[-.9,.2,3.35,4.6],[2.3,3.4,3.35,4.6]];
  // outside
  pan(W,0,-11,9,0,5.0,[dr,wi,wj,...up],'#77757c',31);for(const h of[dr,wi,wj,...up]){const lt='#a39d9a',k=.13;I(W,Bx(h[1]-h[0]+.5,.26,.12),lt,T((h[0]+h[1])/2,h[3]+.13,.03),.010);for(const s of[0,1])for(let y=h[2],i=0;y<h[3]-.05;y+=.30,i++)I(W,Bx(i%2?.22:.32,.285,.10),mul(H(lt),.88+.2*r()),T(h[s]+(s?1:-1)*(i%2?.11:.16),y+.15,.02),.008);if(h!==dr)I(W,Bx(h[1]-h[0]+.34,.10,.26),'#b0aaa6',T((h[0]+h[1])/2,h[2]-.05,.10),.010)}
  // the depth of the openings
  for(const h of[dr,wi]){for(const s of[0,1])I(W,Bx(.03,h[3]-h[2],TH),'#8b8583',T(h[s]+(s?.015:-.015),(h[2]+h[3])/2,-TH/2),0);I(W,Bx(h[1]-h[0],.03,TH),'#7c7678',T((h[0]+h[1])/2,h[3]+.015,-TH/2),0);if(h===wi)I(W,Bx(h[1]-h[0],.04,TH),'#b9a88e',T((h[0]+h[1])/2,h[2]-.02,-TH/2),0)}
  // window: a slim frame, one bar near the top, shutters thrown open
  for(const s of[-1,1])I(L,Bx(.055,WY[1]-WY[0],.06),'#dcd6c8',T(WIN[0]+s*(WW-.03),WIN[1],-.10),.006);for(const y of[WY[0]+.03,WY[1]-.03])I(L,Bx(WW*2,.055,.05),'#dcd6c8',T(WIN[0],y,-.10),.006);
  const volet=(x,y,w,h,ry=0)=>{I(B,Bx(w,h,.045),'#486b8c',T(x,y,.075,ry),.009);for(let i=0;i<4;i++)I(B,Bx(.008,h*.98,.012),'#32506e',T(x-w*.36+i*w*.24,y,.10,ry),0);for(const q of[-.3,.3])I(B,Bx(w*.98,.075,.02),'#3f6080',T(x,y+q*h,.105,ry),.005)};for(const s of[-1,1]){volet(WIN[0]+s*(WW+.55),WIN[1],.86,1.24);volet(-5.4+s*1.32,WIN[1],.74,1.24);for(const u of up)volet((u[0]+u[1])/2+s*.90,3.98,.60,1.28)}
  for(const u of[wj,...up]){I(W,Bx(u[1]-u[0],u[3]-u[2],.02),u===up[1]?'#e0b06a':'#2c3654',T((u[0]+u[1])/2,(u[2]+u[3])/2,-.10),0,u===up[1]?5:30);I(L,Bx(.05,u[3]-u[2],.04),'#cfc8ba',T((u[0]+u[1])/2,(u[2]+u[3])/2,-.06),.006);I(L,Bx(u[1]-u[0],.04,.04),'#cfc8ba',T((u[0]+u[1])/2,(u[2]+u[3])/2+.1,-.06),.006)}
  // the blue door: a leaf that can stand open is a prop (battant9)
  if(o.porte!==0)porteB(B,DOOR[0],0,-.12);I(W,Bx(1.4,.16,.55),'#9a9492',T(DOOR[0],.08,.28),.012);
  // lantern
  const lx=DOOR[0]+.92,ly=2.22;I(B,Bx(.05,.05,.30),'#23262f',T(lx,ly+.24,.15),.006);I(B,new THREE.ConeGeometry(.13,.10,6),'#23262f',T(lx,ly+.16,.30),.007);I(B,Cy(.075,.055,.20,6),'#ffe0a0',T(lx,ly,.30),.006,5);I(B,Cy(.06,.06,.03,6),'#23262f',T(lx,ly-.115,.30),.005);
  // roof, gutter, chimney
  for(let i=0;i<13;i++)for(let j=0;j<30;j++)I(W,Bx(.70,.035,.52),mul(H('#4d5468'),.82+.30*r()),T(-11.0+j*.69+(i%2)*.34,5.0+i*.30,.22-i*.36,0,-.70),.006);I(W,Bx(20.4,.13,.16),'#8d99a0',T(-1,4.96,.30),.010);for(const x of[-7.6,4.2])I(W,Cy(.05,.05,5,8),'#8d99a0',T(x,2.5,.10),.007);I(W,Bx(.9,1.8,.7),'#77757c',T(2.9,8.9,-3.8),.02,31,{wall:(x,y)=>[x,y,0]});
  // ground: wet gravel, flagstones to the door, grass, pools
  I(W,new THREE.PlaneGeometry(60,40),'#565c64',T(0,0,20,0,-H2),0);for(let i=0;i<12;i++)I(B,Cy(.42+.12*r(),.46,.05,7),mul(H('#8c888e'),.85+.3*r()),S(T(DOOR[0]+(i%2?.36:-.34)+.1*r(),.02,.95+i*.62,r()*3),1,1,.72),.010);for(let i=0;i<11;i++)I(W,new THREE.CircleGeometry(1,20),'#6d84a6',S(T(-4+r()*9,.008+i*.0005,.8+r()*6,0,-H2),.25+.5*r(),.14+.26*r(),1),0,23);
  for(let i=0;i<260;i++){const x=-9+18*r(),z=.35+9*r();if(Math.abs(x-DOOR[0])<1.1||(z<3&&x>.6&&x<3.0))continue;I(B,new THREE.ConeGeometry(.035,.18+.16*r(),3),mul(H('#4c6a55'),.7+.5*r()),T(x,.09,z,r()*6,.4*(r()-.5),.5*(r()-.5)),0)}
  // hydrangeas under the window and beside the door
  const hort=(x,z,s,c,sd)=>{const q=rng(sd);for(let i=0;i<22;i++){const a=q()*6.3,h=.12+.62*q();I(B,Sp(8),mul(H('#3f6350'),.72+.5*q()),S(T(x+Math.cos(a)*.42*s*(1-h*.35),h*s,z+Math.sin(a)*.24*s,q()*3,q(),q()),.16*s,.045*s,.10*s),.007)}for(let i=0;i<13;i++){const a=q()*6.3,h=.42+.44*q();const cx=x+Math.cos(a)*.40*s*(1.1-h*.5),cy=h*s,cz=z+Math.abs(Math.sin(a))*.26*s;for(let k=0;k<13;k++){const b=q()*6.3,e=q()*2-1,f=Math.sqrt(1-e*e);I(B,Sp(6),mul(H(c),.86+.28*q()),S(T(cx+Math.cos(b)*f*.085*s,cy+e*.07*s,cz+Math.sin(b)*f*.085*s),.046*s,.040*s,.046*s),k%3?0:.006)}}};
  hort(.70,.42,1.0,'#8790bb',1);hort(1.65,.40,.84,'#a28bb0',2);hort(2.75,.42,1.02,'#8790bb',3);hort(-2.75,.45,1.15,'#a28bb0',4);hort(-3.6,.42,.9,'#8790bb',5);hort(4.4,.5,1.2,'#a28bb0',6);
  // what is seen from inside, through the window: a low wall, a gate, black pines, the far light
  for(let i=0;i<26;i++)I(W,Bx(.86,.66+.18*r(),.45),mul(H('#5d6070'),.8+.3*r()),T(-11+i*.85+(i>9&&i<12?50:0),.36,9.4),.014);for(let i=0;i<13;i++){const x=-13+i*2.3+r(),z=13+5*r(),h=4+3.5*r();I(W,Cy(.10,.20,h,6),'#2a3148',T(x,h/2,z,0,0,.08*(r()-.5)),.02);for(let k=0;k<5;k++)I(W,Sp(9),mul(H('#2c3c50'),.8+.4*r()),S(T(x+1.5*(r()-.5),h*(.72+.09*k),z+(r()-.5)),1.25-.16*k,.42,1.0),.02)}
  // ---- the room
  const x0=RX[0],x1=RX[1],cx=(x0+x1)/2;pan(W,-TH,x0,x1,0,CEIL,[dr,wi],'#b7aa95',30,-1);pan(W,FOND,x0,x1,0,CEIL,[],'#b7aa95',30,1);
  for(const[x,d]of[[x0,1],[x1,-1]])I(W,new THREE.PlaneGeometry(-FOND-TH,CEIL),'#ae9f8b',T(x,CEIL/2,(FOND-TH)/2,d*H2),0);I(W,new THREE.PlaneGeometry(x1-x0,-FOND-TH),'#9d8f80',T(cx,CEIL,(FOND-TH)/2,0,H2),0);for(let i=0;i<7;i++)I(B,Bx(.17,.20,-FOND-TH),'#5d4438',T(x0+.6+i*1.1,CEIL-.09,(FOND-TH)/2),.010);
  for(let i=0;i<27;i++)I(W,Bx(x1-x0,.02,.182),mul(H('#8b6650'),.82+.32*r()),T(cx,-.008,-TH-.09-i*.184),.004);
  // panelling round the room
  for(const[z,d]of[[FOND+.02,1],[-TH-.02,-1]]){for(let i=0;i<38;i++){const x=x0+.1+i*.2;if(d<0&&x>dr[0]-.1&&x<dr[1]+.1)continue;I(B,Bx(.192,.86,.025),mul(H('#7d9186'),.92+.13*r()),T(x,.44,z),.005)}for(const s of d<0?[[x0,dr[0]],[dr[1],x1]]:[[x0,x1]])I(B,Bx(s[1]-s[0],.055,.06),'#6d8176',T((s[0]+s[1])/2,.90,z+d*.01),.007)}
  if(o.table!==0)tableB(B,TAB[0],TAB[1],TAB[2],o.plats);
  const[tx,,tz]=TAB;
  // hanging lamp
  I(B,Cy(.006,.006,.62,5),'#2a2c36',T(tx,CEIL-.33,tz),.003);I(B,new THREE.ConeGeometry(.25,.17,26,1,true),'#5c7f74',T(tx,2.02,tz),.010);I(B,Sp(14),'#ffeec0',S(T(tx,1.965,tz),.058,.058,.058),0,5);
  // dresser with plates, back wall
  const dx=1.52,dz=FOND+.26;I(B,Bx(1.75,.88,.46),'#6b4a3c',T(dx,.44,dz),.011);for(const s of[-1,0,1])I(B,Bx(.52,.62,.02),'#7b5747',T(dx+s*.565,.44,dz+.235),.008);I(B,Bx(1.62,1.25,.05),'#5a3e34',T(dx,1.55,dz-.18),.009);for(const y of[1.02,1.42,1.82])I(B,Bx(1.70,.035,.26),'#7b5747',T(dx,y+.06,dz-.06),.007);for(let j=0;j<3;j++)for(let i=0;i<6;i++){if(j===1&&i>3)continue;I(B,Cy(.115,.115,.016,20),i%2?'#d9d4c8':'#8da0b2',T(dx-.66+i*.265,1.215+j*.40,dz-.10,0,H2-.14),.006);I(B,Cy(.07,.07,.02,18),i%2?'#8da0b2':'#d9d4c8',T(dx-.66+i*.265,1.215+j*.40,dz-.096,0,H2-.14),0)}for(let i=0;i<3;i++)I(B,Cy(.05,.055,.15,12),['#a35a52','#7d9186','#c0a068'][i],T(dx+.42+i*.13,1.57,dz-.04),.006);
  // stove and pipe
  I(B,Bx(.78,.86,.55),'#3a3c48',T(3.75,.47,FOND+.36),.011);I(B,Bx(.46,.30,.03),'#e08a4a',T(3.75,.50,FOND+.645),.008,5);for(let i=0;i<4;i++)I(B,Bx(.02,.30,.03),'#2a2c36',T(3.60+i*.10,.50,FOND+.66),.004);I(B,Cy(.075,.075,1.75,12),'#333541',T(3.75,1.75,FOND+.25),.008);I(B,Cy(.11,.12,.15,16),'#a35a52',T(3.60,.98,FOND+.36),.007);
  // the door frame with the children's heights, back left
  const fx=-1.35;I(B,Bx(1.0,2.10,.05),'#5a463c',T(fx,1.05,FOND+.02),.009);for(const s of[-1,1])I(B,Bx(.22,2.16,.09),'#d8cbb2',T(fx+s*.56,1.08,FOND+.05),.008);I(B,Bx(1.36,.13,.09),'#cdbfa6',T(fx,2.18,FOND+.05),.008);
  const tm=tableau(.20,1.5,(g,w,h)=>{g.strokeStyle='#5a4038';g.fillStyle='#5a4038';g.lineWidth=5.5;g.font='italic 700 40px Georgia,serif';for(const[y,s]of[[.92,'3'],[.83,'4'],[.73,'6'],[.62,'8'],[.50,'10'],[.36,'13'],[.20,'16']]){g.beginPath();g.moveTo(4,h*y);g.lineTo(w*.46,h*y);g.stroke();g.fillText(s,w*.52,h*y+13)}},480);tm.position.set(fx+.56,1.02,FOND+.099);G.add(tm);
  // photographs
  const ph=(x,y,w,h,f,ry=0)=>{I(B,Bx(w+.07,h+.07,.03),'#6b4a3c',T(x,y,FOND+.02),.007);const p=tableau(w,h,f,420);p.position.set(x,y,FOND+.042);G.add(p)},two_=(g,w,h)=>{g.fillStyle='#8fb3c2';g.fillRect(0,0,w,h);g.fillStyle='#557f8c';g.fillRect(0,h*.62,w,h);for(const[x,c]of[[.32,'#b8443a'],[.68,'#46719f']]){g.fillStyle=c;g.beginPath();g.ellipse(x*w,h*1.02,w*.17,h*.36,0,0,7);g.fill();g.fillStyle='#e8e4f0';g.strokeStyle='#17121f';g.lineWidth=w*.014;g.beginPath();g.arc(x*w,h*.46,w*.155,0,7);g.fill();g.stroke();g.fillStyle='#17121f';for(const s of[-1,1]){g.beginPath();g.ellipse(x*w+s*w*.045,h*.45,w*.017,w*.026,0,0,7);g.fill()}g.beginPath();g.arc(x*w,h*.50,w*.05,.4,2.74);g.stroke()}},mer_=(g,w,h)=>{g.fillStyle='#c9cdd0';g.fillRect(0,0,w,h);g.fillStyle='#6f8f9c';g.fillRect(0,h*.6,w,h);g.fillStyle='#5b5560';g.fillRect(w*.56,h*.22,w*.07,h*.42);g.beginPath();g.ellipse(w*.6,h*.64,w*.16,h*.07,0,0,7);g.fill()};
  ph(-.18,1.62,.50,.38,two_);ph(.28,1.98,.26,.32,mer_);ph(2.78,1.66,.40,.30,mer_);
  // rug, coat pegs with a red scarf and oilskins, clock
  I(B,Cy(1.0,1.0,.012,30),'#7a5560',S(T(-1.2,.008,-2.3),1.2,1,.8),.008);for(let i=0;i<4;i++)I(B,Sp(8),'#3a3034',S(T(x0+.06,1.7,-1.2-i*.30),.03,.03,.03),.004);for(const[i,c]of[[0,'#c0a058'],[2,'#4d5a72']]){I(B,Bx(.10,.80,.34),c,T(x0+.09,1.26,-1.2-i*.30,0,0,.03),.010);I(B,Cy(.05,.06,.5,8),c,T(x0+.12,1.30,-1.2-i*.30+.18),.008)}
  I(B,Cy(.17,.17,.05,26),'#6b4a3c',T(-.0+4.0,2.05,FOND+.05,0,H2),.008);I(B,Cy(.14,.14,.056,26),'#e4ded2',T(4.0,2.05,FOND+.052,0,H2),0);I(B,Bx(.012,.10,.01),'#2a2c36',T(4.0,2.09,FOND+.085),0);I(B,Bx(.075,.012,.01),'#2a2c36',T(4.03,2.05,FOND+.085),0);
  const wg=pair(W.geo());G.add(wg,pair(B.geo()),pair(L.geo()));return G}
export const maisonO=()=>maison({porte:0}),maisonV=()=>maison({porte:0,table:0});
export const battant9=()=>{const B=new Batch();porteB(B,DW,0,0);const G=new THREE.Group();G.add(pair(B.geo()));return G};
export const table9=()=>{const B=new Batch();tableB(B,0,.745,0);const G=new THREE.Group();G.add(pair(B.geo()));return G};
export const tableQ=()=>{const B=new Batch();tableB(B,0,.745,0,[[-.80,-.32,1],[.30,-.32,1],[-1.23,0,1],[-.30,.33,1],[1.23,0,0]]);const G=new THREE.Group();G.add(pair(B.geo()));return G};
export const chaise9=()=>{const B=new Batch(),c='#80584a',d='#6b4a3f';for(const x of[-.18,.18]){I(B,Bx(.036,.46,.036),c,T(x,.23,.18),.007);I(B,Bx(.036,.98,.036),c,T(x,.49,-.19,0,-.05),.007)}I(B,Bx(.43,.035,.42),'#b89a68',T(0,.455,0),.008);for(const y of[.62,.76,.90])I(B,Bx(.36,.055,.018),d,T(0,y,-.20-(y-.5)*.05),.006);for(const z of[-.18,.18])I(B,Bx(.36,.026,.026),d,T(0,.20,z),.005);const G=new THREE.Group();G.add(pair(B.geo()));return G};
export const louche=()=>{const B=new Batch();I(B,Cy(.007,.009,.30,8),'#8a8f98',T(0,.15,0),.004);I(B,Sp(14),'#9aa0a8',S(T(0,-.010,.030),.044,.030,.044),.005);I(B,Cy(.036,.034,.006,14),'#c98247',T(0,.010,.030),0);const G=new THREE.Group();G.add(pair(B.geo()));return G};
export const cuillere=()=>{const B=new Batch();I(B,Cy(.0045,.006,.15,8),'#a8aeb6',T(0,.075,0),.003);I(B,Sp(12),'#b4bac2',S(T(0,-.018,.0),.017,.027,.007),.0035);const G=new THREE.Group();G.add(pair(B.geo()));return G};
export const assiette=()=>{const B=new Batch();I(B,Cy(.128,.082,.024,24),'#e4ded2',T(0,.013,0),.006);I(B,Cy(.095,.088,.006,22),'#c98247',T(0,.026,0),0);I(B,Tor(.108,.006,24,6),'#5f7a94',T(0,.027,0,0,H2),0);const G=new THREE.Group();G.add(pair(B.geo()));return G};
// ---------------------------------------------------------------- the sea, the rock and its lighthouse
export const QY=1.45,PH=[0,0,-10.5],GAL=26.2;
const tourB=(B,px,_,pz)=>{// tower: granite, wider below; blind windows, a bleached door
  const y0=2.9,h=22.5,R=y=>mix(3.15,2.02,Math.pow(clamp((y-y0)/h),.8));for(let i=0;i<18;i++){const a=y0+h*i/18,b=y0+h*(i+1)/18;B.add(Cy(R(b),R(a),b-a,40),{col:H(i%6===5?'#b3aba6':'#948d90'),pat:31,lw:.03,m:T(px,(a+b)/2,pz),wall:(x,y,z)=>[Math.atan2(x-px,z-pz)*2.6,y,0]})}
  I(B,Cy(3.55,3.75,.9,40),'#8d8688',T(px,y0+.1,pz),.03);for(let i=0;i<5;i++){const y=y0+4.2+i*4;I(B,Bx(.75,1.15,.3),'#b7afaa',T(px,y,pz+R(y)-.06),.015);I(B,Bx(.42,.80,.3),'#2e3650',T(px,y,pz+R(y)-.02),.008)}I(B,Bx(1.5,2.55,.5),'#b7afaa',T(px,y0+1.05,pz+3.02),.018);I(B,Bx(1.0,2.05,.5),'#5f7f8a',T(px,y0+.90,pz+3.07),.012);for(let i=0;i<4;i++)I(B,Bx(.02,2.0,.02),'#46636e',T(px-.36+i*.24,y0+.90,pz+3.33),0);
  // gallery and lantern
  const gy=y0+h;I(B,Cy(2.95,2.25,.7,40),'#b3aba6',T(px,gy+.30,pz),.03);I(B,Cy(3.0,3.0,.14,40),'#bdb5b0',T(px,gy+.72,pz),.025);for(let i=0;i<28;i++){const a=i/28*2*PI;I(B,Cy(.022,.022,1.05,6),'#4c5260',T(px+Math.sin(a)*2.85,gy+1.30,pz+Math.cos(a)*2.85),.010)}for(const y of[1.30,1.80])I(B,Tor(2.85,.028,60,6),'#4c5260',T(px,gy+y,pz,0,H2),.010);
  I(B,Cy(1.45,1.5,1.2,24),'#c8c1b8',T(px,gy+1.35,pz),.025);I(B,Cy(1.32,1.32,2.0,16),'#8fb0b6',T(px,gy+2.9,pz),.014);for(let i=0;i<12;i++){const a=i/12*2*PI;I(B,Bx(.06,2.0,.06),'#3f4754',T(px+Math.sin(a)*1.34,gy+2.9,pz+Math.cos(a)*1.34,a),.010)}I(B,Cy(.5,.5,1.2,16),'#d8cfae',T(px,gy+2.8,pz),.012);I(B,Tor(1.36,.05,40,6),'#3f4754',T(px,gy+2.9,pz,0,H2),.010);I(B,new THREE.SphereGeometry(1.55,28,12,0,2*PI,0,H2),'#5a6b70',S(T(px,gy+3.9,pz),1,.72,1),.03);I(B,Sp(12),'#4a565c',S(T(px,gy+5.12,pz),.17,.22,.17),.014);I(B,Cy(.02,.02,.9,6),'#4a565c',T(px,gy+5.6,pz),.010);};
export const merX=()=>mer({tour:0}),tour9=()=>{const B=new Batch();tourB(B,0,0,0);const G=new THREE.Group();G.add(pair(B.geo()));return G};
// the coast of Brittany, 430 m away: low hills, white houses, a pier light
const cote=G=>{const B=new Batch(),r=rng(8);for(let i=0;i<26;i++){const x=-420+i*34+20*r(),h=9+15*r();I(B,Sp(14),mul(H(i%3?'#5f7f72':'#6f8a70'),.85+.25*r()),S(T(x,-2,455+30*r()),46+20*r(),h,24),.10,11)}for(let i=0;i<34;i++){const x=-70+150*r(),z=436+14*r(),y=1+5*r(),w=5+4*r();I(B,Bx(w,5,4),'#e9e4da',T(x,y+2,z),.05,11);I(B,new THREE.ConeGeometry(w*.62,3.2,4),'#4d5468',S(T(x,y+6,z,PI/4),1,1,.7),.05,11)}for(let i=0;i<40;i++)I(B,Bx(16,2.6,3),'#a49d9b',T(-300+i*15,.6,430),.05,11);G.add(pair(B.geo()))};
export function mer(o={}){const G=new THREE.Group(),W=new Batch(),B=new Batch(),r=rng(31);W.add(new THREE.PlaneGeometry(1400,1400),{col:[.4,.7,.7],pat:29,lw:0,m:T(0,0,0,0,-H2)});G.add(noSh(pair(W.geo(),undefined,false)));
  // rock
  const pr=[ell('b',[0,-.6,-10.5],[9.5,2.5,8.2]),ell('b',[-5.5,-.2,-7.5],[4.2,1.7,3.6]),ell('b',[6.2,-.5,-9],[4.6,2.1,4.2]),ell('b',[2.5,.0,-16],[5.2,2.6,4]),ell('b',[-6.5,.2,-14],[4.4,2.4,4]),box('b',[0,-.2,-4.6],[3.2,1.3,3.6],.4)],rk=mesh(pr,{k:.9,cell:.24,pad:.6,color:(x,y,z)=>{const k=n3(x*.9,y*1.7,z*.9);return y<.34+.3*k?mul(H('#46544f'),.75+.45*k):mixv(H('#7a747c'),H('#a59c98'),ss(.35,.75,k))},cut:(x,y,z,d)=>{const f=.62*Math.abs(n3(x*.62,y*.9,z*.62)-.5)*2+.30*Math.abs(n3(x*1.6+9,y*2.2,z*1.6)-.5)*2+.10*n3(x*4,y*5,z*4);return Math.max(d+f-.25,-1.2-y)}});const RG=pair(sdfGeo(rk,{pat:30,lw:.02}));G.add(RG);
  // quay with its steps, ring, bollard
  I(B,Bx(5.4,1.6,5.2),'#a49d9b',T(0,QY-.8,-1.4),.018);for(let i=0;i<9;i++)I(B,Bx(.03,.012,5.2),'#7c7678',T(-2.4+i*.6,QY+.002,-1.4),0);for(let i=0;i<5;i++)I(B,Bx(1.5,.30,.36),'#948d8c',T(1.6,QY-.28-i*.30,1.36+i*.30),.012);I(B,Cy(.13,.16,.42,14),'#8a4a3e',T(-1.9,QY+.21,.75),.010);I(B,Cy(.19,.17,.09,14),'#8a4a3e',T(-1.9,QY+.45,.75),.010);I(B,Tor(.15,.022),'#6d5148',T(-.8,QY-.4,1.22),.007);for(let i=0;i<8;i++)I(B,Tor(.24-.004*i,.030,18,6),'#c9b48c',T(-1.45,QY+.03+.045*(i%4),-.2+(i>3?.62:0),0,H2),.006);
  for(let i=0;i<7;i++)I(B,Bx(2.2,.24,.44),'#9a9392',T(0,QY+.10+i*.22,-4.3-i*.42),.012);
  if(o.tour!==0)tourB(B,...PH);cote(G);
  G.add(pair(B.geo()));
  // gulls sit on the rail
  return G}
export const mouette=()=>{const B=new Batch();I(B,Sp(12),'#e6e2e4',S(T(0,0,0),.10,.09,.24),.010);I(B,Sp(10),'#ece8ea',S(T(0,.07,.22),.07,.07,.08),.008);I(B,new THREE.ConeGeometry(.022,.10,6),'#d59a50',T(0,.06,.33,0,H2),.005);for(const s of[-1,1]){I(B,Bx(.52,.022,.20),'#dcd8de',T(s*.32,.07,.0,s*-.10,0,s*.30),.010);I(B,Bx(.42,.018,.13),'#6d7080',T(s*.74,.12,-.05,s*.35,0,s*-.12),.009)}const G=new THREE.Group();G.add(pair(B.geo()));return G};
// ---------------------------------------------------------------- the boat: bow to +z, floats at y=0
export function canot(){const G=new THREE.Group(),B=new Batch(),pr=[box('b',[0,.35,.2],[1.05,.85,2.6],.02)],coque=(x,y,z)=>{const u=clamp((z+.5)/3.15),hw=.93*(1-Math.pow(u,2.4))*(.60+.40*ss(-.30,.75,y))*(1-.10*ss(-.9,-2.2,z)),bas=-.30+.62*Math.pow(u,2.6)+.16*Math.abs(x);return Math.max((Math.abs(x)-hw)*.82,bas-y,-2.15-z)};
  const m=mesh(pr,{k:0,cell:.042,color:(x,y,z)=>y>.62+.12*clamp((z+.5)/3.15)?H('#b08a68'):y>.50+.10*clamp((z+.5)/3.15)?H('#8a4a42'):y>.02?H('#dbd6cc'):H('#4d6a80'),cut:(x,y,z)=>{const d=coque(x,y,z),top=.70+.30*Math.pow(clamp((z+.5)/3.15),1.6),inn=Math.max(d+.075,.20-y);return Math.max(d,-inn,y-top)}});G.add(pair(sdfGeo(m,{pat:30,lw:.012})));
  for(const z of[-1.35,.05,1.25])I(B,Bx(z>1?1.18:1.60,.05,.34),'#9c7a5c',T(0,.52,z),.009);I(B,Bx(1.45,.62,.09),'#b9aa92',T(0,.44,-2.12),.010);
  // engine, wheel, a coil of rope, a crate, two buoys on the side
  I(B,Bx(.34,.40,.44),'#3f4a5c',T(0,.98,-2.32),.012);I(B,Bx(.36,.10,.46),'#a8a4a4',T(0,1.10,-2.32),.009);I(B,Bx(.13,.90,.16),'#4a5568',T(0,.35,-2.36),.009);I(B,Cy(.022,.022,.62,8),'#2c303c',T(.10,.96,-1.92,.2,H2),.006);
  I(B,Bx(.42,.55,.26),'#c5bcae',T(-.02,.76,.52),.010);I(B,Tor(.17,.020,22,7),'#4a3c38',T(-.02,1.08,.36,0,-.45),.007);for(let i=0;i<3;i++)I(B,Bx(.32,.018,.018),'#4a3c38',T(-.02,1.08,.36,0,-.45,i*2.09),.004);for(let i=0;i<4;i++)I(B,Tor(.17,.026,16,6),'#c9b48c',T(.2,.28+.04*i,1.55,0,H2),.006);
  for(const s of[-1,1]){for(const z of[-1.1,.5])I(B,Sp(12),s>0?'#c98a4e':'#a35a52',S(T(s*1.02,.42,z),.12,.17,.12),.008);I(B,Cy(.02,.02,.10,6),'#4a4e5a',T(s*.94,.80,.1),.005)}
  G.add(pair(B.geo()));return G}
// white water behind the boat: two long tongues and the churn between them
export function sillage(){const G=new THREE.Group(),B=new Batch(),r=rng(4),strip=(P,c)=>{for(let i=0;i<P.length-1;i++){const[a,b]=[P[i],P[i+1]];B.add(quad([[a[0]-a[2],a[3],a[1]],[a[0]+a[2],a[3],a[1]],[b[0]+b[2],b[3],b[1]],[b[0]-b[2],b[3],b[1]]]),{col:H(c),pat:5,lw:0})}};
  for(const s of[-1,1]){const P=[];for(let i=0;i<=34;i++){const z=1.4-i*.85;P.push([s*(.55+.32*i*.55),z,.03+.17*Math.sin(Math.min(1,i/9)*2.2)*(1-i/38)*(.45+.9*r()),.035])}strip(P,'#eef2f2')}{const P=[];for(let i=0;i<=30;i++)P.push([.25*(r()-.5),-2.0-i*.9,(.36+.020*i)*(1-.8*i/30)*(.45+.9*r()),.030]);strip(P,'#dfe9ea')}
  for(let i=0;i<70;i++){const z=-2-r()*24,x=(r()-.5)*(1.2+.45*-z*.5);B.add(new THREE.CircleGeometry(1,9),{col:H('#eef2f2'),pat:5,lw:0,m:S(T(x,.032,z,0,-H2,r()*3),.05+.22*r(),.10+.35*r(),1)})}
  G.add(noSh(pair(B.geo(),toon2,false)));return G}
// ---------------------------------------------------------------- a jacket on its own, in the air
export const veste9=c=>()=>{const C=H(c),FL=H('#eadfca'),pr=[box('b',[0,0,0],[.24,.27,.055],.055),cap('b',[-.24,.20,0],[-.46,.02,.05],.075,.062),cap('b',[-.46,.02,.05],[-.60,-.20,-.02],.064,.052),cap('b',[.24,.20,0],[.50,.18,-.03],.075,.062),cap('b',[.50,.18,-.03],[.66,-.02,.05],.064,.052),cap('b',[-.14,.27,0],[.14,.27,0],.055)];const G=new THREE.Group();
  const m=mesh(pr,{k:.05,cell:.011,color:(x,y,z)=>y<-.24||x<-.565||x>.635?mul(C,.68):Math.abs(x)<.012&&z>0?mul(C,.6):C,cut:(x,y,z,d)=>d-.0055*Math.sin(x*17+y*21+5*n3(x*6,y*6,z*6))-.003*n3(x*22,y*22,z*22)});G.add(pair(sdfGeo(m,{pat:26,lw:.006})));const q=[];for(let i=0;i<9;i++){const a=PI*i/8;q.push(ell('b',[.13*Math.cos(a),.30+.05*Math.sin(a),.02],[.042,.045,.052]))}const f=mesh(q,{k:.01,cell:.009,color:()=>FL,cut:(x,y,z,d)=>d-.004*Math.sin(x*160)*Math.sin(y*150)});G.add(pair(sdfGeo(f,{pat:26,lw:.006})));return G};
export const vesteR=veste9('#c2483f'),vesteBl=veste9('#46719f');
// ---------------------------------------------------------------- light
export const MOODS9={
  studio:{env:[1,1,1],fog:'#c9b9c9',tint:[.66,.60,.80],sun:[.55,.62,.62],sky:3},
  // night of rain: slate blue, plum shadows, one warm window
  nuit9:{env:[.74,.80,1.02],fog:'#2b3a62',tint:[.52,.50,.80],sun:[-.35,.70,.62],sky:4,fogK:.020,rimD:[.7,.35,-.5],rim:[.95,.74,.55,.42],key:[1.45,.98,.60],dust:[.6,.66,.85]},
  // supper: lamp over the table, cool corners
  souper:{env:[1.10,.99,.92],fog:'#5a4658',tint:[.62,.52,.66],sun:[.18,.86,.48],sky:4,fogK:.004,rimD:[-.2,.3,-1],rim:[.62,.72,.95,.40],key:[1.26,1.08,.88],dust:[1,.95,.88]},
  souperF:{env:[.98,.92,.94],fog:'#4a3e58',tint:[.58,.52,.70],sun:[.10,.72,-.55],sky:4,fogK:.004,rimD:[.4,.3,1],rim:[.60,.74,1.0,.8],key:[1.34,1.08,.80],dust:[1,.95,.88]},
  // ten years ago: high sun on the open sea
  mer9:{env:[1.06,1.05,1.03],fog:'#c2dbe6',tint:[.62,.62,.84],sun:[.52,.70,.50],sky:3,fogK:.0032,rimD:[-.6,.3,-.7],rim:[1,1,.98,.5],dust:[1,1,1]},
  soir9:{env:[1.05,.86,.80],fog:'#d8b0a0',tint:[.60,.50,.74],sun:[-.75,.30,.55],sky:3,fogK:.0045,rimD:[.7,.2,-.7],rim:[1,.82,.62,.7],dust:[1,.92,.86]},
  nuitM:{env:[.52,.60,.86],fog:'#2e4270',tint:[.55,.55,.85],sun:[-.40,.70,.45],sky:4,fogK:.006,rimD:[.7,.35,-.5],rim:[.75,.85,1,.7],dust:[.6,.66,.85]}};
