import * as T from 'three'; import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {V,mat,col} from './shade.js'; import {cap,ell,rbox,field,mesh} from './sdf.js';
const Y=V(0,1,0);
export const lerp=(a,b,t)=>a+(b-a)*t, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export function seg(p,dir,hint,out=new T.Matrix4()){const y=dir.clone().normalize(),x=hint.clone().addScaledVector(y,-hint.dot(y));if(x.lengthSq()<1e-6)x.set(y.y,y.z,y.x).addScaledVector(y,-(y.y*y.x+y.z*y.y+y.x*y.z));x.normalize();const z=x.clone().cross(y);return out.makeBasis(x,y,z).setPosition(p)}
export function ik(s,t,l1,l2,pole){const d=t.clone().sub(s);let L=d.length();const m=(l1+l2)*.9995;if(L>m){L=m}if(L<Math.abs(l1-l2)+.01)L=Math.abs(l1-l2)+.01;d.normalize();const a=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(l1*l1-a*a,0));const n=pole.clone().addScaledVector(d,-pole.dot(d));if(n.lengthSq()<1e-6)n.set(0,0,-1);n.normalize();return{mid:s.clone().addScaledVector(d,a).addScaledVector(n,h),end:s.clone().addScaledVector(d,L)}}
// ---------- HERO
const HB=[['hips',V(0,.80,0)],['chest',V(0,.93,0)]];
const LA1=.26,LA2=.25,LT=.35,LS=.36;
const FP={fist:[1.45,1.6,1.0,1.1],relax:[.3,.4,.25,.3],open:[.06,.05,.04,0],point:[1.45,1.6,1.0,1.0],claw:[.5,.7,.5,.4]};
function bindJ(){const j={};j.hip=V(0,.80,0);j.ch=V(0,.95,0);j.neck=V(0,1.20,0);for(const[s,n]of[[1,'L'],[-1,'R']]){const S=V(.165*s,1.135,0),d=V(.72*s,-.70,0).normalize();j['s'+n]=S;j['e'+n]=S.clone().addScaledVector(d,LA1);j['w'+n]=S.clone().addScaledVector(d,LA1+LA2);j['h'+n]=V(.085*s,.79,0);j['k'+n]=V(.095*s,.79-LT,.0);j['a'+n]=V(.095*s,.79-LT-LS,0);}return j}
const segs=j=>{const o=[seg(j.hip,Y,V(1,0,0)),seg(j.ch,Y,V(1,0,0))];return o};
function handGeo(){const pr=[rbox(V(0,.048,0),V(.043,.046,.015),.014,0,.012)],L=[[.030,.026,.021],[.033,.029,.022],[.031,.027,.021],[.025,.021,.018]],X=[.0335,.0112,-.0112,-.0335],base=[.092,.096,.092,.084],r=[.0092,.0096,.0093,.0084];const J=[];
 for(let f=0;f<4;f++){let y=base[f]-.006;const jj=[];for(let k=0;k<3;k++){jj.push(V(X[f],y,0));pr.push(cap(V(X[f],y,0),V(X[f],y+L[f][k],0),r[f]*(1-.05*k),r[f]*(1-.05*(k+1)),1+f*3+k,.0035));y+=L[f][k]}J.push(jj)}
 const td=V(.72,.66,.18).normalize();let q=V(.026,.022,.006);const tj=[];[.036,.030,.026].forEach((l,k)=>{const n=q.clone().addScaledVector(td,l);tj.push(q.clone());pr.push(cap(q,n,.0135-.001*k,.0125-.001*k,13+k,.012));q=n});J.push(tj);
 pr.push(cap(V(0,-.03,0),V(0,.02,0),.027,.029,0,.02));
 return{g:mesh(field(pr),V(-.07,-.045,-.035),V(.115,.21,.045),.0031,pr,.0022),J,td}}
let HG;
class Hand{constructor(m,mir){HG=HG||handGeo();this.mir=mir;this.b=Array.from({length:16},()=>{const b=new T.Bone();b.matrixAutoUpdate=false;return b});this.root=new T.Group();this.root.matrixAutoUpdate=false;
  this.bind=[new T.Matrix4()];HG.J.forEach((jj,f)=>jj.forEach(p=>this.bind.push(f<4?seg(p,Y,V(1,0,0)):seg(p,HG.td,V(.6,-.7,.1)))));
  this.sk=new T.Skeleton(this.b,this.bind.map(m=>m.clone().invert()));this.mesh=new T.SkinnedMesh(HG.g,m);this.mesh.frustumCulled=false;this.mesh.bind(this.sk,new T.Matrix4());this.root.add(this.mesh);this.b.forEach(b=>this.root.add(b));this.pose('relax')}
 pose(n,mix,k=0){const c=typeof n==='string'?FP[n]:n,c2=mix?FP[mix]:c;this.b[0].matrix.identity();
  for(let f=0;f<4;f++){let M=new T.Matrix4().makeTranslation(HG.J[f][0]);for(let i=0;i<3;i++){let a=lerp(c[i],c2[i],k);if(n==='point'&&f===0)a=mix?lerp([.02,.03,.02][i],c2[i],k):[.02,.03,.02][i];if(mix==='point'&&f===0)a=lerp(c[i],[.02,.03,.02][i],k);if(i)M.multiply(new T.Matrix4().makeTranslation(0,HG.J[f][i].y-HG.J[f][i-1].y,0));const sp=i===0?(1.5-f)*(-.075)*(a<.8?1:.2):0;M.multiply(new T.Matrix4().makeRotationZ(sp)).multiply(new T.Matrix4().makeRotationX(a));this.b[1+f*3+i].matrix.copy(M)}}
  const th=lerp(c[3],c2[3],k);let R=new T.Matrix4().makeRotationAxis(V(.35,.75,-.3).normalize(),-th*1.05),p=HG.J[4][0].clone(),acc=new T.Matrix4();for(let i=0;i<3;i++){acc.multiply(new T.Matrix4().makeRotationAxis(V(.3,.6,-.75).normalize(),i?-th*.55*-1:0)).premultiply(i?new T.Matrix4():R);const M=acc.clone().multiply(new T.Matrix4().extractRotation(this.bind[13+i]));M.setPosition(p);this.b[13+i].matrix.copy(M);const d=i<2?HG.J[4][i+1].clone().sub(HG.J[4][i]).length():0;p=p.clone().addScaledVector(V(0,1,0).transformDirection(M),d)}}
 set(p,dir,palm){const y=dir.clone().normalize(),z=palm.clone().addScaledVector(y,-palm.dot(y)).normalize(),x=y.clone().cross(z);if(this.mir)x.negate();this.root.matrix.makeBasis(x,y,z).setPosition(p)}
}
export class Face{constructor(px=1024){this.c=new OffscreenCanvas(px,px);this.x=this.c.getContext('2d');this.t=new T.CanvasTexture(this.c);this.t.colorSpace=T.NoColorSpace;this.t.premultiplyAlpha=false;this.k=px/2;this.last=''}
 // units: half head; y up
 draw(e){const s=JSON.stringify(e);if(s===this.last)return;this.last=s;const x=this.x,k=this.k;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,k*2,k*2);x.setTransform(k,0,0,-k,k,k);const ink=e.ink||'#0d0a17';
  const{lid=0,low=0,look=[0,0],size=1,brow=0,ang=0,wow=0,mouth='line',mw=1,sweat=0,tear=0,blush=0,happy=0,dirt=0}=e;x.lineCap='round';x.lineJoin='round';
  const lx=look[0]*.16,ly=look[1]*.12;
  for(const s of[-1,1]){const cx=s*.275+lx,cy=.0+ly,w=.105*size,h=.155*size;
   if(wow>0){x.fillStyle='#fff';x.strokeStyle=ink;x.lineWidth=.028;x.beginPath();x.ellipse(cx,cy,w*1.55*wow,h*1.35*wow,0,0,7);x.fill();x.stroke();x.fillStyle=ink;x.beginPath();x.ellipse(cx+lx*.3,cy,w*.42,h*.42,0,0,7);x.fill()}
   else if(happy){x.strokeStyle=ink;x.lineWidth=.045;x.beginPath();x.arc(cx,cy-.05,w*1.05,.25,Math.PI-.25);x.stroke()}
   else if(lid>.93){x.strokeStyle=ink;x.lineWidth=.042;x.beginPath();x.moveTo(cx-w*1.1,cy-.02);x.quadraticCurveTo(cx,cy-.075,cx+w*1.1,cy-.02);x.stroke()}
   else{x.save();x.beginPath();x.rect(cx-w*2,cy-h*1.2+low*h*2,w*4,h*2.4-low*h*2-lid*h*2.05);x.clip();x.fillStyle=ink;x.beginPath();x.ellipse(cx,cy,w,h,0,0,7);x.fill();
     x.fillStyle='#4a4f68';x.beginPath();x.ellipse(cx,cy-h*.42,w*.62,h*.40,0,0,7);x.fill();x.fillStyle=ink;x.beginPath();x.ellipse(cx,cy-h*.12,w*.50,h*.42,0,0,7);x.fill();
     x.fillStyle='#fff';x.beginPath();x.ellipse(cx-w*.28,cy+h*(.42-lid*.75),w*.34,h*.24,0,0,7);x.fill();x.beginPath();x.arc(cx+w*.36,cy-h*.45,w*.14,0,7);x.fill();x.restore();
     if(lid>.05){x.strokeStyle=ink;x.lineWidth=.040;const yy=cy+h*1.2-lid*h*2.05;x.beginPath();x.moveTo(cx-w*1.25,yy-.01);x.quadraticCurveTo(cx,yy+.02,cx+w*1.25,yy-.01);x.stroke()}
     if(lid>.3){x.strokeStyle='#a9a3c2';x.lineWidth=.014;x.beginPath();x.moveTo(cx-w*.8,cy-h*1.25);x.quadraticCurveTo(cx,cy-h*1.42,cx+w*.8,cy-h*1.25);x.stroke()}}
   const by=.265+brow*.1+ly*.6;x.strokeStyle=ink;x.lineWidth=.062;const di=-ang*.10,dO=ang*.04;x.beginPath();x.moveTo(cx-s*.135,by+di);x.quadraticCurveTo(cx,by+.03+(di+dO)/2,cx+s*.15,by+dO);x.stroke()}
  x.strokeStyle=ink;x.fillStyle=ink;x.lineWidth=.045;const my=-.265+ly*.7,mx=lx*.9;x.beginPath();
  if(mouth==='line'){x.moveTo(mx-.075*mw,my);x.lineTo(mx+.075*mw,my);x.stroke()}
  else if(mouth==='o'){x.ellipse(mx,my-.02,.055*mw,.075*mw,0,0,7);x.fill()}
  else if(mouth==='sad'){x.moveTo(mx-.09,my-.03);x.quadraticCurveTo(mx,my+.045,mx+.09,my-.03);x.stroke()}
  else if(mouth==='smile'){x.moveTo(mx-.10,my+.025);x.quadraticCurveTo(mx,my-.06,mx+.10,my+.025);x.stroke()}
  else if(mouth==='grit'){x.fillStyle='#fff';x.lineWidth=.032;x.beginPath();x.roundRect(mx-.13,my-.05,.26,.10,.03);x.fill();x.stroke();x.lineWidth=.018;x.beginPath();x.moveTo(mx-.13,my);x.lineTo(mx+.13,my);for(const q of[-.06,0,.06]){x.moveTo(mx+q,my-.05);x.lineTo(mx+q,my+.05)}x.stroke()}
  else if(mouth==='open'){const o=e.o??1;x.ellipse(mx,my-.02*o,.075,.02+.055*o,0,0,7);x.fill();x.fillStyle='#b8465a';x.beginPath();x.ellipse(mx,my-.045*o,.045,.02*o,0,0,7);x.fill()}
  if(sweat){x.fillStyle='#bfe2f5';x.strokeStyle=ink;x.lineWidth=.014;x.beginPath();const sx=.56,sy=.30-sweat*.35;x.moveTo(sx,sy+.10);x.quadraticCurveTo(sx+.055,sy,sx,sy-.03);x.quadraticCurveTo(sx-.055,sy,sx,sy+.10);x.fill();x.stroke()}
  if(blush){x.strokeStyle='#e58a8a';x.lineWidth=.02;for(const s of[-1,1])for(let i=0;i<3;i++){x.beginPath();x.moveTo(s*.46+i*.045-.06,-.17);x.lineTo(s*.46+i*.045-.035,-.11);x.stroke()}}
  if(dirt){x.strokeStyle='#8f88a8';x.lineWidth=.022;for(const[a,b,c,d]of[[-.55,-.2,-.44,-.12],[-.52,-.27,-.40,-.19],[.42,.5,.50,.58],[.36,.53,.43,.60]]){x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()}}
  this.t.needsUpdate=true}}
export class Hero{constructor(){const g=this.g=new T.Group();const J=this.J=bindJ();const S='#b4acd0',SK='#f8f6f3';this.skin=mat(SK,0,1,{id:10,sh:S});const shirt=mat('#6d86ad',0,1,{id:20,sh:'#3f4a78'}),pants=mat('#3a3f5c',0,1,{id:30,sh:'#23233f'}),shoe=mat('#e9e4dc',0,1,{id:40,sh:'#a39cc0'});this.red=mat('#d8323c',0,1,{id:50,sh:'#8c1b3a'});this.inkM=mat('#15111f',4,1,{id:60});
  const pr=[cap(V(0,.98,0),V(0,1.25,0),.058,.052,1,.04)];const torso=[ell(V(0,.80,0),V(.125,.085,.092),0,.06),cap(V(-.03,.86,0),V(.03,.86,0),.098,.098,0,.08),ell(V(0,.98,.002),V(.128,.12,.088),1,.07),cap(V(-.12,1.105,0),V(.12,1.105,0),.062,.062,1,.07)];
  for(const[s,n,b]of[[1,'L',2],[-1,'R',4]]){pr.push(cap(J['s'+n],J['e'+n],.050,.040,b,.03),cap(J['e'+n],J['w'+n],.040,.029,b+1,.02))}
  const legs=[];for(const[s,n,b]of[[1,'L',6],[-1,'R',9]]){legs.push(cap(J['h'+n],J['k'+n],.080,.058,b,.045),cap(J['k'+n],J['a'+n],.057,.044,b+1,.02))}
  const feet=[];for(const[s,n,b]of[[1,'L',8],[-1,'R',11]]){feet.push(rbox(V(.095*s,.035,.045),V(.047,.034,.105),.032,b,.02),cap(V(.095*s,.06,0),V(.095*s,.12,0),.043,.045,b,.03))}
  const sl=[];for(const[s,n,b]of[[1,'L',2],[-1,'R',4]])sl.push(cap(J['s'+n],J['e'+n],.062,.064,b,.04));
  const cutS=(s,n)=>p=>{const a=J['s'+n],e=J['e'+n],d=e.clone().sub(a).normalize();return Math.min((p.x-a.x)*d.x+(p.y-a.y)*d.y+(p.z-a.z)*d.z-.155,s*p.x-.205)};
  const shirtP=[...torso,...sl,...[1,-1].map(s=>cap(V(.085*s,.82,0),V(.092*s,.70,0),.104,.108,0,.05))],sf=field(shirtP,.014,[p=>.725+.006*Math.sin(p.x*40)-p.y,p=>p.y-(1.185+.0*p.x),cutS(1,'L'),cutS(-1,'R')]);
  const pantP=[torso[0],...legs],pf=field(pantP,.010,[p=>p.y-.805,p=>.115-p.y]);
  const armsP=[...pr,torso[3]];
  const mk=(f,a,b,s,P,m)=>{const x=new T.SkinnedMesh(mesh(f,a,b,s,P),m);x.frustumCulled=false;x.bindMode='detached';g.add(x);return x};
  this.parts=[mk(field(pr),V(-.62,.70,-.08),V(.62,1.33,.08),.0115,pr,this.skin),mk(sf,V(-.36,.69,-.15),V(.36,1.24,.15),.0078,shirtP,shirt),mk(pf,V(-.22,.09,-.13),V(.22,.90,.13),.009,pantP,pants),mk(field(feet),V(-.17,-.01,-.08),V(.17,.17,.17),.0095,feet,shoe)];
  this.b=Array.from({length:12},()=>{const b=new T.Bone();b.matrixAutoUpdate=false;g.add(b);return b});
  const B=this.mats(J,{hipX:V(1,0,0),chX:V(1,0,0),chY:Y,pole:{L:V(0,0,-1),R:V(0,0,-1)},knee:V(0,0,1),footD:{L:V(0,0,1),R:V(0,0,1)}});this.sk=new T.Skeleton(this.b,B.map(m=>m.clone().invert()));this.parts.forEach(p=>p.bind(this.sk,new T.Matrix4()));
  this.hL=new Hand(this.skin,true);this.hR=new Hand(this.skin,false);g.add(this.hL.root,this.hR.root);
  this.face=new Face();this.head=new T.Group();this.head.matrixAutoUpdate=false;const hs=new T.Mesh(new T.SphereGeometry(.225,72,48),mat(SK,5,1,{id:70,sh:S,map:this.face.t}));this.head.add(hs);
  // mark: a two-blade sprout
  for(const[a,b,c,r]of[[-.02,-.10,.13,.013],[.015,.085,.095,.012]]){const cv=new T.CatmullRomCurve3([V(a,.205,0),V(a*1.4,.255,0),V(b*.6,.225+c*.75,-.005),V(b,.225+c,-.02)]);const gg=new T.TubeGeometry(cv,20,r,8,false);const P=gg.attributes.position,N=20,R=8;for(let i=0;i<=N;i++){const t=i/N,k=Math.sin(Math.PI*Math.min(1,.28+t*.76))*1.35+.02,ce=cv.getPoint(t);for(let j=0;j<=R;j++){const q=i*(R+1)+j;P.setXYZ(q,ce.x+(P.getX(q)-ce.x)*k,ce.y+(P.getY(q)-ce.y)*k,ce.z+(P.getZ(q)-ce.z)*k*.6)}}gg.computeVertexNormals();this.head.add(new T.Mesh(gg,this.inkM))}
  g.add(this.head);
  // scarf
  const tor=new T.TorusGeometry(.088,.040,12,36);tor.rotateX(Math.PI/2);tor.scale(1.08,1.0,1.0);this.ring=new T.Mesh(tor,this.red);this.ring.matrixAutoUpdate=false;g.add(this.ring);
  this.tails=[0,1].map(()=>{const n=22,ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(new Float32Array((n+1)*4*3),3));ge.setAttribute('normal',new T.Float32BufferAttribute(new Float32Array((n+1)*4*3),3));const ix=[];for(let i=0;i<n;i++)for(let j=0;j<4;j++){const a=i*4+j,b=i*4+(j+1)%4;ix.push(a,b,a+4,b,b+4,a+4)}ix.push(n*4,n*4+1,n*4+2,n*4,n*4+2,n*4+3);ge.setIndex(ix);const m=new T.Mesh(ge,this.red);m.frustumCulled=false;g.add(m);return m});}
 mats(j,o){const M=[seg(j.hip,j.ch.clone().sub(j.hip),o.hipX),seg(j.ch,o.chY,o.chX)];
  for(const n of['L','R']){const u=j['e'+n].clone().sub(j['s'+n]),f=j['w'+n].clone().sub(j['e'+n]);let h=u.clone().cross(f);if(h.lengthSq()<1e-7)h=u.clone().cross(o.pole[n]).negate();const flip=u.clone().cross(o.pole[n]).negate();if(h.dot(flip)<0)h.negate();M.push(seg(j['s'+n],u,h),seg(j['e'+n],f,h))}
  const o2=[M[0],M[1],M[2],M[3],M[4],M[5]];for(const n of['L','R']){const t=j['k'+n].clone().sub(j['h'+n]),s=j['a'+n].clone().sub(j['k'+n]);const x=o.kneeX?o.kneeX[n]:V(1,0,0);o2.push(seg(j['h'+n],t,x),seg(j['k'+n],s,x),seg(j['a'+n],o.footD[n],o.footX?o.footX[n]:V(1,0,0)))}
  return o2}
 // pose p: all positions local to root
 pose(p){const d=Object.assign({pos:V(),yaw:0,hip:.80,hipO:V(),lean:0,side:0,twist:0,hy:0,hp:0,hr:0,footL:V(.12,0,.03),footR:V(-.12,0,-.03),fyL:.25,fyR:-.25,fpL:0,fpR:0,handL:null,handR:null,poleL:V(.5,-.3,-1),poleR:V(-.5,-.3,-1),dirL:null,dirR:null,palmL:null,palmR:null,fL:'relax',fR:'relax',kL:0,kR:0,mL:null,mR:null,world:false,wind:V(.5,.05,-.8),wf:1,t:0,face:{},roll:0,scale:1,breathe:1,headLook:null},p);
  const R=new T.Matrix4().makeRotationY(d.yaw).setPosition(d.pos);if(d.pitch||d.roll)R.multiply(new T.Matrix4().makeTranslation(0,.8,0)).multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(d.pitch||0,0,d.roll||0))).multiply(new T.Matrix4().makeTranslation(0,-.8,0));
  const inv=R.clone().invert(),L=v=>d.world?v.clone().applyMatrix4(inv):v.clone(),LD=v=>d.world?v.clone().transformDirection(inv):v.clone();
  const br=Math.sin(d.t*1.9)*.004*d.breathe;const j={};j.hip=V(0,d.hip,0).add(d.hipO);const e=new T.Euler(d.lean*.55,d.twist*.35,d.side*.5,'YXZ'),e2=new T.Euler(d.lean,d.twist,d.side,'YXZ');const up1=V(0,1,0).applyEuler(e),chY=V(0,1,0).applyEuler(e2),chX=V(1,0,0).applyEuler(e2),chZ=V(0,0,1).applyEuler(e2);
  j.ch=j.hip.clone().addScaledVector(up1,.15);const at=(x,y,z)=>j.ch.clone().addScaledVector(chX,x).addScaledVector(chY,y+br).addScaledVector(chZ,z);j.neck=at(0,.25,0);
  const kneeX={},footD={},footX={},pole={};
  for(const[s,n]of[[1,'L'],[-1,'R']]){let S=at(.165*s,.185,0);let H=d['hand'+n]?L(d['hand'+n]):at(.27*s,-.27,.05+.0*s);let raise=clamp((H.y-S.y)*.35,-.02,.06);S=at(.165*s,.185+raise,0);const rel=H.clone().sub(S);if(rel.length()>.4)S.addScaledVector(rel.normalize(),.025);
   const pl=d['pole'+n].clone();pole[n]=pl;const r=ik(S,H,LA1,LA2,pl);j['s'+n]=S;j['e'+n]=r.mid;j['w'+n]=r.end;
   const hp=j.hip.clone().add(V(.085*s,-.01,0).applyEuler(new T.Euler(0,d.twist*.2,0)));const F=d.footW?d['foot'+n].clone().applyMatrix4(inv):d['foot'+n].clone();const fy=d['fy'+n],fp=d['fp'+n];const fd=V(Math.sin(fy)*Math.cos(fp),-Math.sin(fp),Math.cos(fy)*Math.cos(fp));const an=F.clone().add(V(0,.08,0)).addScaledVector(fd,-.0);if(fp)an.y+=Math.sin(Math.max(fp,0))*.10;const kn=ik(hp,an,LT,LS,V(Math.sin(fy)+.12*s,.15,Math.cos(fy)));j['h'+n]=hp;j['k'+n]=kn.mid;j['a'+n]=kn.end;
   const t=kn.mid.clone().sub(hp),bend=V(Math.sin(fy)+.12*s,.15,Math.cos(fy));kneeX[n]=bend.clone().cross(t).negate();footD[n]=fd;footX[n]=V(Math.cos(fy),0,-Math.sin(fy))}
  const M=this.mats(j,{hipX:V(1,0,0).applyEuler(e),chX,chY,pole,kneeX,footD,footX});M.forEach((m,i)=>this.b[i].matrix.copy(m).premultiply(R));
  for(const n of['L','R']){const s=n==='L'?1:-1,h=n==='L'?this.hL:this.hR;const fd=j['w'+n].clone().sub(j['e'+n]).normalize();const dir=d['dir'+n]?LD(d['dir'+n]):fd;const pm=d['palm'+n]?LD(d['palm'+n]):V(-s,0,-.25);h.set(j['w'+n],dir,pm);h.root.matrix.premultiply(R);h.pose(d['f'+n],d['m'+n],d['k'+n])}
  const hq=new T.Euler(d.hp,d.hy,d.hr,'YXZ');const hU=V(0,1,0).applyEuler(hq).multiplyScalar(.6).add(chY.clone().multiplyScalar(.4)).normalize();const hc=j.neck.clone().addScaledVector(chY,.03).addScaledVector(hU,.232);
  if(d.headLook){const l=L(d.headLook).sub(hc);const y=Math.atan2(l.x,l.z),pt=-Math.atan2(l.y,Math.hypot(l.x,l.z));hq.set(pt+d.hp,y+d.hy,d.hr,'YXZ')}
  this.head.matrix.makeRotationFromEuler(hq).setPosition(hc).premultiply(R);this.headC=hc.clone().applyMatrix4(R);this.wR=j.wR.clone().applyMatrix4(R);this.wL=j.wL.clone().applyMatrix4(R);
  this.ring.matrix.copy(seg(j.neck.clone().addScaledVector(chY,-.022).addScaledVector(chZ,.004),chY.clone().addScaledVector(chZ,.18).normalize(),chX)).premultiply(R);
  const w=d.wind.clone(),wl=w.length();this.tails.forEach((m,q)=>{const st=j.neck.clone().addScaledVector(chZ,-.085).addScaledVector(chX,q?.045:-.02).addScaledVector(chY,-.02).applyMatrix4(R);const n=22,LEN=(q?.62:.85),P=m.geometry.attributes.position,N=m.geometry.attributes.normal;let pt=st.clone(),pr=[];const dw=w.clone().normalize();const sd=V(-dw.z,0,dw.x).normalize();const ph=d.t*(5+wl*3)*d.wf;const hang=clamp(1-wl/1.2,0,1);
   for(let i=0;i<=n;i++){const u=i/n;const a=Math.sin(ph-u*6.5+q*1.3)*(.15+.75*u)*Math.min(1,.35+wl*.6),b=Math.sin(ph*.77-u*5+q*2+1)*(.1+.5*u)*Math.min(1,wl);const dir=dw.clone().multiplyScalar(wl).addScaledVector(V(0,1,0),a*.55*Math.min(1,wl)-(.25+hang*1.5)*(1-.2*u)).addScaledVector(sd,b*.7);dir.normalize();pr.push([pt.clone(),dir]);pt.addScaledVector(dir,LEN/n)}
   pr.forEach(([c,dir],i)=>{const u=i/n,wd=.034+.030*Math.sin(Math.min(1,u*1.6)*1.57),tw=Math.sin(ph*.5-u*4+q)*.5;let up=V(0,1,0).addScaledVector(sd,tw);up.addScaledVector(dir,-up.dot(dir)).normalize();const nn=dir.clone().cross(up).normalize(),th=.006;const v=[[1,1],[1,-1],[-1,-1],[-1,1]];v.forEach(([a,b],k)=>{P.setXYZ(i*4+k,c.x+up.x*a*wd+nn.x*b*th,c.y+up.y*a*wd+nn.y*b*th,c.z+up.z*a*wd+nn.z*b*th);N.setXYZ(i*4+k,nn.x*b,nn.y*b,nn.z*b)})});P.needsUpdate=N.needsUpdate=true});
  this.face.draw(d.face)}
}
// ---------- GIRL
export class Girl{constructor(){const g=this.g=new T.Group();const Yl=mat('#f2b52c',0,.5,{id:90,sh:'#b06f35'}),sk=mat('#f3cfae',0,.5,{id:95,sh:'#b98391'}),hair=mat('#33253a',0,.5,{id:100,sh:'#1d1628'}),boot=mat('#c8414b',0,.5,{id:105,sh:'#7d2440'});this.face=new Face();
  const P=[cap(V(0,.30,0),V(0,.70,0),.20,.095,0,.05),cap(V(-.09,.70,0),V(.09,.70,0),.06,.06,0,.05)];
  const body=new T.Mesh(mesh(field(P,0,[p=>.27+.008*Math.sin(Math.atan2(p.z,p.x)*7)-p.y]),V(-.27,.24,-.26),V(.27,.86,.26),.012),Yl);g.add(body);
  for(const s of[-1,1]){const l=new T.Mesh(new T.CapsuleGeometry(.038,.2,6,14),sk);l.position.set(s*.075,.24,0);g.add(l);const f=[cap(V(s*.075,.05,0),V(s*.075,.17,0),.048,.052,0,.02),rbox(V(s*.075,.035,.035),V(.046,.034,.088),.03,0,.03)];g.add(new T.Mesh(mesh(field(f),V(s*.075-.07,-.01,-.07),V(s*.075+.07,.24,.14),.009),boot))}
  const b1=new T.Mesh(new T.SphereGeometry(.016,12,8),mat('#5b3a22',0,.5,{id:108}));for(const y of[.46,.58,.69]){const c=b1.clone();c.position.set(0,y,.20-(y-.3)*.262+.004);g.add(c)}
  this.arm=(s,h)=>{};const mkArm=(a,e,w)=>{const Q=[cap(a,e,.052,.055,0,.03),cap(e,w,.055,.064,0,.02)];const d=w.clone().sub(e).normalize();const mn=V(Math.min(a.x,e.x,w.x)-.08,Math.min(a.y,e.y,w.y)-.08,Math.min(a.z,e.z,w.z)-.08),mx=V(Math.max(a.x,e.x,w.x)+.08,Math.max(a.y,e.y,w.y)+.08,Math.max(a.z,e.z,w.z)+.08);g.add(new T.Mesh(mesh(field(Q,0,[p=>p.clone().sub(w).dot(d)-.01]),mn,mx,.0105),Yl));const h=new T.Mesh(new T.SphereGeometry(.042,18,14),sk);h.position.copy(w).addScaledVector(d,.035);g.add(h);return h.position};
  this.hand=mkArm(V(-.11,.69,0),V(-.23,.60,.05),V(-.20,.78,.15)).clone();mkArm(V(.11,.69,0),V(.20,.55,.03),V(.215,.41,.06));
  const h=this.head=new T.Group();h.position.set(0,.93,.01);h.add(new T.Mesh(new T.SphereGeometry(.168,56,40),this.fm=mat('#f6d6b8',5,.5,{id:96,sh:'#c08e98',map:this.face.t})));this.fm.fragmentShader=this.fm.fragmentShader.replace('0.225','0.168');
  const hr=[ell(V(0,.012,-.012),V(.182,.182,.178),0,.02)];h.add(new T.Mesh(mesh(field(hr,0,[p=>Math.min(p.z-.05,.078+.016*Math.sin(p.x*70)-p.y)]),V(-.2,-.2,-.21),V(.2,.21,.2),.0065),hair));
  const hd=[ell(V(0,.018,-.03),V(.222,.222,.215),0,.02),cap(V(0,.20,-.10),V(0,.25,-.17),.05,.015,0,.08)];h.add(new T.Mesh(mesh(field(hd,0,[p=>p.z>0?.178-Math.hypot(p.x*1.02,p.y*.95):-1]),V(-.25,-.25,-.27),V(.25,.30,.21),.0068),Yl));
  g.add(h);
  // balloon
  this.bal=new T.Group();const bs=new T.SphereGeometry(.21,36,28);const bp=bs.attributes.position;for(let i=0;i<bp.count;i++){const y=bp.getY(i);if(y<0){const k=1-.25*(y/.21)*(y/.21);bp.setX(i,bp.getX(i)*k);bp.setZ(i,bp.getZ(i)*k);bp.setY(i,y*1.25)}}bs.computeVertexNormals();this.bal.add(new T.Mesh(bs,mat('#e2303b',6,.5,{id:110,sh:'#8d1838',seed:.3})));const kn=new T.Mesh(new T.ConeGeometry(.03,.04,10),mat('#c0252f',0,.5,{id:111}));kn.position.y=-.275;this.bal.add(kn);
  this.str=new T.Mesh(new T.BufferGeometry(),mat('#e8e4ee',4,.5,{id:112}));this.str.frustumCulled=false;}
 pose({pos=V(),yaw=0,hy=0,hp=0,face={},t=0,fly=0,wind=.3}){this.g.position.copy(pos);this.g.rotation.y=yaw;this.head.rotation.set(hp,hy,0,'YXZ');this.face.draw(face);this.g.updateMatrixWorld(true);const h=this.hand.clone().applyMatrix4(this.g.matrixWorld);
  this.bal.position.set(h.x+wind*.25+Math.sin(t*1.7)*.05+fly*.25,h.y+.95+Math.sin(t*2.1)*.03+fly*1.7,h.z+Math.cos(t*1.3)*.04-fly*.3);this.bal.rotation.z=-wind*.2+Math.sin(t*1.7)*.06;
  const e=this.bal.position.clone().add(V(0,-.29,0)),s=fly>0?e.clone().add(V(-.12,-.75,.05)):h;const m=s.clone().lerp(e,.5).add(V(-.05*Math.cos(t),-.02,.04));this.str.geometry.dispose();this.str.geometry=new T.TubeGeometry(new T.CatmullRomCurve3([s,m,e]),14,.0035,5)}
}
// ---------- ROBOT
export class Robot{constructor(){const g=this.g=new T.Group();const D='#6f749c',D2='#4b4e72',SH='#45456e',W='#a9aecb',OR='#e0702a';let sid=0;const M=(h,o={})=>mat(h,o.type??6,.75,{sh:o.sh??SH,seed:(sid=(sid*7+3)%11)/11,id:115+(sid=(sid+5)%60)*2});
  this.eye=mat('#ffb14a',4,.75,{id:250});
  const B=(p,w,h,d,x,y,z,m,r=.08,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.1,h/2.1,d/2.1)),m||M(D));o.position.set(x,y,z);o.rotation.set(rx,ry,rz);p.add(o);return o};
  const Cy=(p,r,h,x,y,z,ax,m,r2=r)=>{const q=new T.CylinderGeometry(r2,r,h,22);const o=new T.Mesh(q,m||M(D2));if(ax==='x')q.rotateZ(Math.PI/2);if(ax==='z')q.rotateX(Math.PI/2);o.position.set(x,y,z);p.add(o);return o};
  const grp=()=>{const q=new T.Group();q.matrixAutoUpdate=false;g.add(q);return q};
  this.pel=grp();B(this.pel,1.7,.8,1.2,0,0,0,M(D2),.15);B(this.pel,.7,1.0,.35,0,-.2,.65,M(D),.12);Cy(this.pel,.42,2.1,0,-.25,0,'x');
  this.tor=grp();{const q=this.tor;Cy(q,.62,.8,0,.35,0,'y');for(let i=0;i<3;i++)Cy(q,.70,.12,0,.12+.22*i,0,'y',M(W));B(q,3.1,1.7,1.9,0,1.75,0,M(D),.28);B(q,1.35,1.25,.35,-.78,1.85,.95,M(D),.12,-.12);B(q,1.35,1.25,.35,.78,1.85,.95,M(D),.12,-.12);B(q,1.2,.5,.3,0,1.0,.95,M(D2),.1);for(let i=0;i<4;i++)B(q,.9,.055,.1,0,.86+.09*i,1.11,M('#17172a'),.02);
   B(q,3.5,.55,1.7,0,2.65,-.05,M(D2),.2);Cy(q,.26,.9,-1.0,3.0,-.8,'y',M(D2));Cy(q,.26,.9,1.0,3.0,-.8,'y',M(D2));B(q,2.0,1.5,.7,0,1.8,-1.15,M(D2),.15);B(q,.5,.16,.1,.95,2.2,1.16,M(OR),.03,-.12);
   for(const s of[-1,1])for(const y of[1.4,2.3])for(const x of[.3,1.28])Cy(q,.06,.08,s*x,y,1.15-(y-1.85)*-.12*0+(y>2?-.07:.04),'z',M(W))}
  this.hd=grp();{const q=this.hd;B(q,1.05,.8,1.05,0,.35,0,M(D),.2);B(q,1.15,.3,.5,0,.62,.42,M(D2),.08,.1);B(q,.82,.13,.08,0,.38,.53,this.eye,.04);B(q,.7,.28,.35,0,.08,.45,M(W),.07);for(let i=0;i<4;i++)B(q,.05,.2,.05,-.24+.16*i,.08,.64,M('#17172a'),.02);for(const s of[-1,1])Cy(q,.2,.2,s*.58,.4,0,'x',M(W));Cy(q,.03,.8,.42,1.0,-.3,'y',M(W))}
  this.arm={};for(const s of[1,-1]){const n=s>0?'L':'R',a={};a.sh=grp();const sh=new T.Mesh(new T.SphereGeometry(.80,24,18,0,7,0,1.9),M(D));sh.scale.set(1,1.02,1.12);sh.rotation.z=-.5*s;a.sh.add(sh);const rg=new T.Mesh(new T.TorusGeometry(.76,.07,8,28),M(W));rg.rotation.x=1.57;rg.rotation.y=-.5*s;rg.position.set(-s*.12,-.22,0);a.sh.add(rg);
   a.up=grp();Cy(a.up,.36,2.5,0,1.25,0,'y');B(a.up,.9,1.35,.95,0,1.35,0,M(D),.16);B(a.up,.95,.12,1.0,0,1.0,0,M(OR),.03);
   a.fo=grp();Cy(a.fo,.50,1.1,0,0,0,'x',M(D2));Cy(a.fo,.27,1.24,0,0,0,'x',M(W));B(a.fo,1.15,1.7,1.2,0,1.2,0,M(D),.2);B(a.fo,1.28,.35,1.32,0,.62,0,M(D2),.1);B(a.fo,.6,1.1,.25,0,1.3,.64,M(D2),.08);Cy(a.fo,.09,1.5,.52,1.2,-.62,'y',M(W));Cy(a.fo,.09,1.5,-.52,1.2,-.62,'y',M(W));Cy(a.fo,.45,.5,0,2.2,0,'y',M(D2));
   a.fi=grp();{const q=a.fi;B(q,1.75,1.0,1.55,0,.55,0,M(D),.22);const fm=()=>{const m=M('#7c82ab',{type:8});return m};for(let i=0;i<4;i++){const x=-.66+.44*i;B(q,.42,.75,.95,x,1.22,.22,fm(),.13);B(q,.42,.62,.62,x,.95,.86,M(D),.13);B(q,.41,.42,.45,x,.52,.92,M(D2),.1);Cy(q,.10,.06,x,1.60,.22,'y',M(W))}
    B(q,.42,.5,1.2,s*-.75,.55,.75,M(D2),.14,0,s*.5);B(q,.45,.42,.55,s*-.42,.62,1.28,M(D),.12,0,s*1.1);B(q,1.5,.18,.12,0,.35,-.8,M(OR),.04)}
   this.arm[n]=a}
  this.leg={};for(const s of[1,-1]){const n=s>0?'L':'R',a={};a.th=grp();Cy(a.th,.4,2.1,0,1.05,0,'y');B(a.th,1.0,1.5,1.1,0,1.05,.02,M(D),.18);a.shn=grp();Cy(a.shn,.5,1.15,0,0,0,'x',M(D2));B(a.shn,1.05,1.75,1.15,0,1.15,.02,M(D),.18);B(a.shn,.8,.7,.4,0,.35,.6,M(D2),.12);Cy(a.shn,.1,1.6,.0,1.1,-.68,'y',M(W));a.ft=grp();B(a.ft,1.25,.5,2.1,0,.25,.3,M(D2),.15);for(let i=0;i<3;i++)B(a.ft,.36,.42,.7,-.42+.42*i,.21,1.45,M(D),.1);B(a.ft,1.0,.45,1.1,0,.62,.05,M(D),.15);this.leg[n]=a}
  this.meshes=[];g.traverse(o=>o.isMesh&&this.meshes.push(o));this.deb=this.meshes.map((m,i)=>{const c=new T.Mesh(m.geometry,m.material);c.matrixAutoUpdate=false;c.visible=false;return c})}
 // p: pos,yaw,hip h, lean, twist, fistR (world pos + dir), fistL ; feet
 pose(p){const d=Object.assign({pos:V(0,0,-7.5),yaw:0,hip:4.1,hipZ:0,lean:.2,twist:0,roll:0,hp:.2,hy:0,footL:V(1.6,0,.6),footR:V(-1.6,0,-.8),fistR:V(-2.5,6,2),dirR:V(0,-.5,1),fistL:V(3.6,3.2,1.4),dirL:V(.1,-1,.25),explode:0,poleR:V(-1,.4,-.6),poleL:V(1,-.2,-.6),eye:1},p);
  const R=new T.Matrix4().makeRotationY(d.yaw).setPosition(d.pos),inv=R.clone().invert();const set=(o,m)=>o.matrix.copy(m).premultiply(R);
  const hp=V(0,d.hip,d.hipZ);const e=new T.Euler(d.lean,d.twist,d.roll,'YXZ');const e0=new T.Euler(d.lean*.3,d.twist*.3,0,'YXZ');set(this.pel,seg(hp,V(0,1,0).applyEuler(e0),V(1,0,0).applyEuler(e0)));const X=V(1,0,0).applyEuler(e),U=V(0,1,0).applyEuler(e),Z=V(0,0,1).applyEuler(e);const tb=hp.clone().addScaledVector(U,.35);set(this.tor,seg(tb,U,X));const at=(x,y,z)=>tb.clone().addScaledVector(X,x).addScaledVector(U,y).addScaledVector(Z,z);
  const he=new T.Euler(d.hp,d.hy,0,'YXZ');set(this.hd,seg(at(0,2.75,.35),V(0,1,0).applyEuler(he),V(1,0,0).applyEuler(he)));
  for(const[s,n]of[[1,'L'],[-1,'R']]){const a=this.arm[n];const S=at(2.0*s,2.25,.05);const fw=d['fist'+n].clone();const F=fw.applyMatrix4(inv),D=d['dir'+n].clone().transformDirection(inv).normalize();const wr=F.clone().addScaledVector(D,-.2);const pl=d['pole'+n];const di=wr.clone().sub(S),mx=2.6+2.45;const st=Math.max(0,di.length()-mx+.05);if(st>0)S.addScaledVector(di.normalize(),Math.min(st,1.6));const k=ik(S,wr,2.6,2.45,pl);set(a.sh,seg(S,U,X));set(a.up,seg(S,k.mid.clone().sub(S),X));set(a.fo,seg(k.mid,k.end.clone().sub(k.mid),X));set(a.fi,seg(k.end,D,X));
   const l=this.leg[n];const H=hp.clone().add(V(.75*s,-.25,0));const ft=d['foot'+n];const kk=ik(H,ft.clone().add(V(0,.85,-.05)),2.15,2.15,V(.12*s,.1,1));set(l.th,seg(H,kk.mid.clone().sub(H),V(1,0,0)));set(l.shn,seg(kk.mid,kk.end.clone().sub(kk.mid),V(1,0,0)));l.shn.matrix.multiply(new T.Matrix4().makeRotationY(Math.PI));l.th.matrix.multiply(new T.Matrix4().makeRotationY(Math.PI));set(l.ft,seg(ft,Y,V(1,0,0)))}
  this.eye.uniforms.uC.value.set(d.eye>.5?1:.12,d.eye>.5?.62:.1,d.eye>.5?.22:.16)}
 explode(t,c,o={}){const on=t>0;this.g.visible=!on;this.g.updateMatrixWorld(true);this.deb.forEach((b,i)=>{b.visible=on;if(!on)return;const m=this.meshes[i];const h=n=>{const x=Math.sin(i*127.1+n*311.7)*43758.5453;return x-Math.floor(x)};const w=new T.Vector3().setFromMatrixPosition(m.matrixWorld);const r=w.clone().sub(c),L=r.length();const del=L*(o.wave??.035);const u=Math.max(0,t-del);const k=(o.k??1);const v=r.normalize().multiplyScalar(lerp(9,3.5,clamp(L/9))*k).add(V((h(1)-.5)*4,2.2+h(2)*4.5,-3.5-h(3)*4).multiplyScalar(k));const q=w.clone().addScaledVector(v,u);q.y-=4.9*u*u;const fl=.25+h(5)*.3;let land=1;if(q.y<fl){q.y=fl;land=.0;const tt=(v.y+Math.sqrt(v.y*v.y+19.6*Math.max(.01,w.y-fl)))/9.8;q.x=w.x+v.x*tt;q.z=w.z+v.z*tt;}const ra=(land?u:Math.min(u,(v.y+Math.sqrt(v.y*v.y+19.6*Math.max(.01,w.y-fl)))/9.8))*(1.5+h(6)*3)*k;const ax=V(h(7)-.5,h(8)-.5,h(9)-.5).normalize();const ro=new T.Matrix4().makeRotationAxis(ax,ra);const p0=m.matrixWorld.clone().setPosition(0,0,0);b.matrix.copy(ro.multiply(p0)).setPosition(q)})}
}
