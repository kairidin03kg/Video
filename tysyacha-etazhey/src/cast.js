// Own characters on top of the kit's limb()/mat(): Tyoma (tuft + red scarf), Nika (bob + orange coat), the stone-and-steel guard.
import {THREE,mat} from './engine.js';import {V,cvs,limb} from './ball.js';
const INK='#1a1430',PI=Math.PI;export const HR=.215;
export function drawFace(T,f={},skin='#e2e3f0'){const{g,w,h}=T.userData,k=w/2048;g.setTransform(1,0,0,1,0,0);g.fillStyle=skin;g.fillRect(0,0,w,h);g.setTransform(k,0,0,k,512*k,512*k);
 const F={x:0,y:0,lid:0,brow:0,sad:0,ang:0,m:0,open:0,tear:0,blush:0,wide:0,lash:0,scuff:0,...f};g.lineCap=g.lineJoin='round';g.strokeStyle=INK;
 if(F.blush){g.fillStyle=`rgba(255,110,100,${.45*F.blush})`;for(const s of[-1,1]){g.beginPath();g.ellipse(s*215,88,48,26,0,0,7);g.fill();}}
 if(F.scuff){g.lineWidth=7;g.strokeStyle='#b05a78';for(let i=0;i<3;i++){g.beginPath();g.moveTo(195+i*22,62);g.lineTo(178+i*22,96);g.stroke();}g.strokeStyle=INK;}
 for(const s of[-1,1]){const x=s*122+F.x*46,y=-6+F.y*34,rx=33+F.wide*7,ry=52+F.wide*13;
  if(F.lid>.82){g.lineWidth=15;g.beginPath();g.moveTo(x-44,y+12);g.quadraticCurveTo(x,y+36,x+44,y+12);g.stroke();}
  else{g.save();g.beginPath();g.rect(x-90,y-ry+ry*2*F.lid,180,ry*2+20);g.clip();g.fillStyle=INK;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(x+10,y-20+F.lid*22,11,15,0,0,7);g.fill();if(F.tear){g.fillStyle='rgba(190,215,255,.85)';g.beginPath();g.ellipse(x,y+ry-13,rx*.62,9,0,0,7);g.fill();}g.restore();
   if(F.lid>.08){g.lineWidth=12;const yy=y-ry+ry*2*F.lid;g.beginPath();g.moveTo(x-46,yy+4);g.lineTo(x+46,yy+4);g.stroke();}
   g.lineWidth=5;g.globalAlpha=.4;g.beginPath();g.moveTo(x-28,y+ry+18);g.quadraticCurveTo(x,y+ry+27,x+28,y+ry+18);g.stroke();g.globalAlpha=1;}
  if(F.lash){g.lineWidth=10;for(const a of[0,18]){g.beginPath();g.moveTo(x+s*(rx-4),y-ry*.5+a);g.lineTo(x+s*(rx+24),y-ry*.5-14+a);g.stroke();}}
  g.lineWidth=17;const by=y-94-F.brow*30-F.wide*12;g.beginPath();g.moveTo(x-s*42,by-F.sad*26+F.ang*24);g.quadraticCurveTo(x,by-15+F.sad*3,x+s*44,by+F.sad*18-F.ang*10+6);g.stroke();
  if(F.tear){g.strokeStyle='#8fb2f2';g.lineWidth=20;const L=F.tear*230;const p=()=>{g.beginPath();g.moveTo(x+s*8,y+ry+2);g.quadraticCurveTo(x+s*26,y+ry+L*.5,x+s*10,y+ry+L);g.stroke();};p();g.strokeStyle='#e8f2ff';g.lineWidth=11;p();g.strokeStyle=INK;}}
 const my=140,mx=F.x*50;g.lineWidth=14;
 if(F.open>.08){g.fillStyle='#4a1a2c';g.beginPath();g.ellipse(mx,my+4,26+20*F.open+10*Math.max(0,F.m),9+38*F.open,0,0,7);g.fill();g.stroke();}
 else{g.beginPath();g.moveTo(mx-34,my-F.m*10);g.quadraticCurveTo(mx,my+F.m*26,mx+34,my-F.m*10);g.stroke();}
 T.needsUpdate=true;}
const TOR=(l,a,b)=>{const g=new THREE.LatheGeometry([[0,0],[a,0],[a*1.04,.03],[a*.95,l*.35],[b*1.05,l*.7],[b*.95,l*.88],[.055,l],[0,l+.01]].map(p=>new THREE.Vector2(...p)),32);g.scale(1,1,.74);return g;};
export function kid(o){const root=new THREE.Group(),m=c=>mat({c}),top=m(o.top),top2=m(o.top2),pants=m(o.pants),shoe=m(o.shoe),skin=m(o.skin),body=new THREE.Group(),head=new THREE.Group();root.add(body);body.add(head);
 const add=(p,g,mm,x=0,y=0,z=0,r=[0,0,0],s=[1,1,1])=>{const q=new THREE.Mesh(g,mm);q.position.set(x,y,z);q.rotation.set(...r);q.scale.set(...s);p.add(q);return q;},S=new THREE.SphereGeometry(1,28,20);
 const TL=.40;add(body,TOR(TL,o.coat?.165:.128,.115),top);if(o.coat){add(body,new THREE.CylinderGeometry(.007,.007,.34,6),top2,0,.18,.112,[-.12,0,0]);add(body,S,top2,0,.36,-.09,[0,0,0],[.11,.08,.055]);}else add(body,new THREE.TorusGeometry(.128,.016,8,32),top2,0,.015,0,[PI/2,0,0],[1,.76,1]);
 add(body,new THREE.CylinderGeometry(.042,.05,.16,16),skin,0,TL+.05,0);
 const T=cvs(1536,768);add(head,new THREE.SphereGeometry(HR,64,40),mat({map:T,kind:1,id:o.fid}),0,HR*.95,0);head.position.y=TL+.075;const tail=[];
 if(o.scarf){const sc=m(o.scarf);add(body,new THREE.TorusGeometry(.075,.036,12,28),sc,0,TL+.01,.005,[PI/2+.12,0,0]);const l=limb(.03,.05,sc);body.add(l);tail.push(l);}
 const hm=m(o.hair);if(o.bob){const sh=(r,p,l,t0,t1,sx,sy,sz,y,z)=>{const q=add(head,new THREE.SphereGeometry(HR*r,44,28,p,l,t0,t1),hm,0,HR*y,z,[0,0,0],[sx,sy,sz]);return q;};sh(1.10,PI/2+.98,2*PI-1.96,0,2.22,1.03,1.06,1.03,.94,-.012);sh(1.10,PI/2-1.05,2.10,0,1.0,1.03,1.05,1.03,.95,-.008);add(head,S,hm,-.045,HR*1.66,.165,[.55,.15,.42],[.105,.038,.035]);add(head,S,hm,.09,HR*1.64,.150,[.5,-.2,-.5],[.07,.034,.035]);}
 else{for(const[a,x,l]of[[-.5,-.03,.085],[.05,0,.125],[.62,.03,.08]]){const q=limb(.017,.004,hm);q.set(V(x,HR*1.9,0),V(x+a*.05,HR*1.9+l*.7,0),V(x+a*.16,HR*1.9+l,.02));head.add(q);}}
 const arm=()=>{const u=limb(.044,.036,top);root.add(u);return u;},leg=()=>{const u=limb(.056,.046,pants);root.add(u);return u;},A=[arm(),arm()],G=[leg(),leg()];
 const hand=s=>{const g=new THREE.Group();root.add(g);add(g,S,skin,0,.026,0,[0,0,0],[.034,.042,.020]);for(let i=0;i<4;i++)add(g,new THREE.CapsuleGeometry(.0095,.034-.004*Math.abs(i-1.4),4,8),skin,(i-1.5)*.0175,.080-.004*Math.abs(i-1.4),0,[0,0,-(i-1.5)*.10]);add(g,new THREE.CapsuleGeometry(.0105,.026,4,8),skin,-s*.040,.036,.006,[0,0,s*.75]);return g;},H=[hand(1),hand(-1)];
 const foot=()=>add(root,S,shoe,0,0,0,[0,0,0],[.056,.044,.095]),Fo=[foot(),foot()];
 const P={root,head,body,T,H,skin:o.face??'#e2e3f0'};let last='';
 P.face=f=>{const k=JSON.stringify(f);if(k!==last){drawFace(T,{lash:o.lash??0,...f},P.skin);last=k;}};
 P.pose=(p={})=>{const hip=p.hip??.50,l=p.lean??[0,0],h=p.head??[0,0,0];root.position.set(p.x??0,p.y??0,p.z??0);root.rotation.set(p.pitch??0,p.yaw??0,p.roll??0,'YXZ');root.scale.setScalar(p.s??1);body.position.set(p.sway??0,hip,p.push??0);body.rotation.set(l[0],p.twist??0,l[1],'YXZ');head.rotation.set(h[0],h[1],h[2],'YXZ');body.updateMatrix();
  [1,-1].forEach((s,i)=>{const a=V(s*.105,.345,0).applyMatrix4(body.matrix),b=V(...(i?p.R??[-.19,hip-.02,.05]:p.L??[.19,hip-.02,.05])),d=b.clone().sub(a),n=d.length(),LEN=.42;if(n>LEN)b.copy(a).addScaledVector(d,LEN/n);const D=Math.min(n,LEN),c=a.clone().lerp(b,.5).addScaledVector(V(...((i?p.pR:p.pL)??[s*.6,-.4,-.5])).normalize(),Math.sqrt(LEN*LEN-D*D)*.95);A[i].set(a,c,b);H[i].position.copy(b);const dir=b.clone().sub(c).normalize();const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir);H[i].quaternion.copy(q);H[i].rotateY((i?p.rR:p.rL)??(s*1.3));
   const f=(i?p.FR:p.FL)??[s*.075,0,0],A2=V(s*.066,.03,0).applyMatrix4(body.matrix),B2=V(f[0],f[1]+.05,f[2]-.02),dd=B2.distanceTo(A2),c2=A2.clone().lerp(B2,.5);c2.z+=Math.sqrt(Math.max(0,.50*.50-dd*dd))*.95;G[i].set(A2,c2,B2);Fo[i].position.set(f[0],f[1]+.036,f[2]+.03);Fo[i].rotation.x=f[3]??0;});
  const w=p.wind??.3,t=p.t??0;tail.forEach(q=>q.set(V(-.05,TL,-.05),V(-.09-.05*w,TL-.10+.10*w+.02*Math.sin(t*6),-.14-.08*w),V(-.11-.10*w+.03*Math.sin(t*7+1),TL-.24+.24*w+.05*w*Math.sin(t*8),-.10-.32*w)));P.face(p.face??{});};
 P.gait=(t,p={})=>{const run=p.run??0,a=t*(run?13:7.5),st=run?.27:.17,f=s=>{const q=a+(s>0?0:PI);return[s*.07,Math.max(0,Math.sin(q))*(run?.17:.07),-Math.cos(q)*st,Math.sin(q)>0?.6*Math.cos(q):0];},ar=run?.24:.13,hy=run?.62:.50;P.pose({t,hip:(run?.47:.49)+.02*Math.abs(Math.sin(a)),lean:[run?.26:.05,.03*Math.sin(a)],FL:f(1),FR:f(-1),L:[.19,hy,.06+Math.cos(a)*ar],R:[-.19,hy,.06-Math.cos(a)*ar],wind:run?1:.4,...p});};
 P.pose();return P;}
export function giant(){const root=new THREE.Group(),st=mat({c:0x4a4658,c2:0x37334a,kind:6,k1:1.3}),dk=mat({c:0x25212f}),red=mat({c:0xff3020,emi:.95}),B=(p,w,h,d,x,y,z,m=st,r=[0,0,0])=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(x,y,z);q.rotation.set(...r);p.add(q);return q;},G=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g;};
 const hips=G(root,0,1.35,0);B(hips,.95,.42,.65,0,0,0,dk);const tr=G(hips,0,.2,0);B(tr,1.15,.5,.75,0,.3,0,dk);B(tr,1.85,.95,1.05,0,.95,.03);B(tr,1.3,.32,.2,0,.95,.58);B(tr,.5,.5,.12,0,1.0,.66,dk);const core=B(tr,.26,.26,.06,0,1.0,.74,red,[0,0,PI/4]);
 const hd=G(tr,0,1.45,.22);B(hd,.62,.5,.6,0,.2,0);B(hd,.70,.12,.66,0,.42,.02,dk);const eye=B(hd,.40,.085,.05,0,.22,.31,red);B(hd,.5,.14,.1,0,.02,.29,dk);
 const arms=[1,-1].map(s=>{const a=G(tr,s*1.15,1.2,0);B(a,.62,.62,.75,0,.05,0);B(a,.34,.75,.38,0,-.52,0,dk);const f=G(a,0,-.9,0);B(f,.60,.72,.62,0,-.35,0);const h=G(f,0,-.78,0);B(h,.66,.46,.66,0,-.18,0,dk);for(let i=0;i<4;i++)B(h,.145,.30,.2,(i-1.5)*.16,-.22,.34);return{a,f};});
 const legs=[1,-1].map(s=>{const a=G(hips,s*.34,-.1,0);B(a,.40,.60,.46,0,-.28,0,dk);const f=G(a,0,-.58,0);B(f,.54,.55,.62,0,-.22,0);B(f,.62,.2,.95,0,-.57,.1,dk);return{a,f};});
 return{root,eye,pose(p={}){root.position.set(p.x??0,p.y??0,p.z??0);root.rotation.set(p.pitch??0,p.yaw??0,p.roll??0,'YXZ');root.scale.setScalar(p.s??1);tr.rotation.set(p.bend??.12,p.twist??0,p.tilt??0);hd.rotation.set(p.nod??0,p.look??0,0);arms.forEach((q,i)=>{const r=(i?p.R:p.L)??[-.15,0,(i?-1:1)*.10,-.35];q.a.rotation.set(r[0],r[1],r[2]);q.f.rotation.x=r[3];});legs.forEach((q,i)=>{const r=(i?p.LR:p.LL)??[0,0];q.a.rotation.x=r[0];q.f.rotation.x=r[1];});}};}
