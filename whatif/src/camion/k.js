// What all the chapters share: the frozen street at any year, Nina, the truck, the rain that hangs, him at every age.
import * as C from '../gateau/kit.js'; import * as Core from '../maman.js'; import * as L from './lieux.js'; import {CLIP,DUR,TRAJ,MEL} from './mouv.js'; import {PAS} from './pas.js';
export * from '../gateau/kit.js'; export{CLIP,DUR,TRAJ,MEL}; export * from './lieux.js';
const{PP,PR,INS,N,add,sub,mul,norm,mix,mixv,clamp,ss,euler,mv,mm,axis,hand,w,W,U,S_,LUM,lampe,rn,fx,way,PI,shot,face,dirY,lef}=C,now=()=>Core.shots.length?Core.shots[Core.shots.length-1].t1:0;
export const T=Core.T,Z=Core.Z,LEN=Core.LEN,CAST=Core.CAST,FLAGS=Core.FLAGS,TALK=Core.talk,at=Core.at,palm=Core.palm,headOf=Core.head,cue=Core.cue,rain=Core.rain,H2=PI/2;
export const lin=u=>u,sm=u=>{u=clamp(u);return u*u*(3-2*u)},out=u=>1-Math.pow(1-clamp(u),3),inn=u=>u*u*u;
// ---------------------------------------------------------------- shots. m = light, everything else goes to shot()
export const Q=(name,to,m,o)=>{m=m||'rue';if(/^(rue|pluie|mer|passe)$/.test(m)&&!o.sol){try{const[a,b]=o.cam(.5,(to-now())/2,now()+(to-now())/2);m+='ABCD'[(a[0]<b[0]?2:0)+(a[2]<b[2]?1:0)]}catch(e){}}else if(o.sol)m+=o.sol;return shot(name,to,{mood:m,dof:.35,shQ:9,...o,go:(t,...r)=>{PQ=[name,t*30];return o.go(t,...r)}})};
// little steps for the feet of somebody who turns on the spot (camion/pas.py)
let PQ=null;const UR=new URLSearchParams(location.search),PC_=UR.has('sanspas')||UR.get('film')!=='camion'?{}:PAS[UR.get('ch')]||{};
Core.FLAGS.pied=n=>{const q=PQ&&PC_[PQ[0]+':'+n];if(!q)return;const[a,d]=q,x=clamp(PQ[1]-a,0,d.length/6-1),i=Math.floor(x+1e-3),u=clamp(x-i),g=k=>(d[i*6+k]+(d[Math.min(i+1,d.length/6-1)*6+k]-d[i*6+k])*u)/1000;return{L:[g(0),g(1),g(2)],R:[g(3),g(4),g(5)]}};
export const cam=(...n)=>way(...n);
// ---------------------------------------------------------------- the truck
const GA=[[0,1],[60,.40],[70,.31],[80,.25],[90,.215],[99,.195],[100,.19]];
export const GAP=y=>{for(let i=1;i<GA.length;i++)if(y<=GA[i][0]){const u=(y-GA[i-1][0])/(GA[i][0]-GA[i-1][0]);return mix(GA[i-1][1],GA[i][1],u)}return GA[GA.length-1][1]};
export const CAMION=(gap,o={})=>{const g=PR('camion',S_.camion,[o.x??L.TX,o.y||0,-gap],euler(o.yaw||0,o.pitch??.006,o.rz||0),1,0);for(const r of g.roues){r.matrixAutoUpdate=true;r.rotation.set(o.roule||0,o.vire??-.34,0,'YXZ')}g.vol.rotation.z=o.volant??.9;if(o.vitre!==0){const v=PR('vitre',S_.vitre,add([o.x??L.TX,o.y||0,-gap],[0,2.30,-.075]),euler(0,-.10,0),1,0);v.mat.uniforms.a.value=o.vitre??1}
  if(o.phares!==0)for(const s of[-1,1])LUM('ph'+s,[(o.x??L.TX)+s*.93,.70,-gap+.03],.62*(o.phares||1),'#ffe9b0',.34);
  if(o.chauf!==0)CHAUF([o.x??L.TX,o.y||0,-gap],o);return g};
// the driver in his cab, standing on the pedal, arms pulling the wheel to the wall
export const FRN=(o={})=>({lid:.16,in:.055,up:.01,m:.17,open:.030,ly:-.25,lx:o.lx??.3,...o});
export const CHAUF=(p,o={})=>{const v=L.CAB.v,q=add(p,[v[0],1.05,-1.10]),t=o.T??2,V=add(p,v),R=euler(0,-.75,0),g=(a)=>add(V,mv(R,[Math.sin(a)*.225,Math.cos(a)*.225,.0])),A0=o.va??.75;
  PP('chauf',{p:q,yaw:0,raide:o.vif?0:1,hk:.86,hz:-.02,lean:.34,roll:.10,twist:-.12,head:[-.10,.16,.10],lL:[.38,.10,.45,.0],lR:[.40,.10,.45,-.02],kL:[.2,.3,1],...(o.chaufP||{})},o.fc||FRN(),[['L',hand('L',g(A0+PI*.5),[-.25,.75,.5],[0,.2,-1],[1.25,1.3,1.3,1.3,.8],[.9,-.6,-.4])],['R',hand('R',g(A0-PI*.42),[.25,.75,.5],[0,.2,-1],[1.25,1.3,1.3,1.3,.8],[-.9,-.6,-.4])]],o.fx)};
// ---------------------------------------------------------------- Nina: one foot in the air, the fist with the paper up, for a hundred years. r = how far her eyes have come round to him (0..1)
export const NP=[L.NX,0,0],NYAW=1.30;
export const NEYE=r=>({lx:mix(.66,-.80,r),ly:mix(.10,.14,r)});
export const NINAP=(o={})=>({p:NP,yaw:NYAW,raide:1,hk:.955,lean:-.07,twist:.16,roll:-.03,hroll:-.05,head:[.62,-.12,-.05],lR:[-.30,.26,.75,.02],lL:[.05,0,0,-.03],kR:[-.25,0,1],aL:{w:[.26,.86,.10],f:[-.05,1,.10],a:[-.35,0,1],curl:[1.5,1.5,1.5,1.5,.95],pole:[.9,-.1,-.3]},aR:{w:[.44,-.50,.42],f:[-.40,-.10,1],a:[.2,1,-.1],curl:[.15,.10,.12,.18,.10],pole:[.8,-.6,-.4]},...o});
export const CRI={lid:-.12,in:.045,up:.055,m:.120,open:.082};
export const NINA=(o={},f={},x)=>{const a=PP('nina',NINAP(o),{...CRI,...NEYE(0),...f},o.pins||[],x);if(o.papier!==0)PAPIER(a,'L');return a};
export const PAPIER=(a,s='L',k=1)=>{const p=palm(a,s,.055,.012),B=a.sk.B['hand'+s].R;PR('papier',S_.papier,add(p,mv(B,[0,0,0])),B,k)};
// ---------------------------------------------------------------- the rain in the air: drops fixed in the world, in a box round c. vide(p) = he has been there
export const GOUTTES=(c,o={})=>{if(FLAGS.skip)return;const n=[o.nx||18,8,o.nz||18],d=o.d||.60,L_=[],i0=c.map((v,i)=>Math.round(v/(i===1?.52:d))-Math.floor(n[i]/2));for(let i=0;i<n[0];i++)for(let k=0;k<n[2];k++)for(let j=0;j<n[1];j++){const a=i0[0]+i,b=Math.max(0,i0[1])+j,e=i0[2]+k,q=a*13.7+b*71.3+e*157.1,p=[(a+rn(q,1))*d,(((b+rn(q,2))*.52-(o.tombe||0))%4.16+4.16)%4.16+.03,(e+rn(q,3))*d];if(p[1]>4.3||p[0]<-6)continue;if(p[2]<-(o.gap??1)&&Math.abs(p[0]-L.TX)<1.35&&p[2]>-17)continue;const h=Math.hypot(p[0]-NP[0],p[2]-NP[2]);if(h<.36&&p[1]<1.5)continue;if(o.vide&&o.vide(p))continue;const cp=w.cam.position;if(Math.hypot(p[0]-cp.x,p[1]-cp.y,p[2]-cp.z)<(o.pres??.75))continue;const s=(.75+.75*rn(q,4))*(o.s||1);L_.push({p:o.chute?[p[0],p[1]+o.chute(q),p[2]]:p,s:[s,s*(1+(o.file||0)),s]})}INS('gouttes',S_.goutte,L_,0)};
// path he has cleared: a list of points on the ground
export const TUNNEL=(P,r=.55)=>p=>{if(p[1]>2.15)return false;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],d=[b[0]-a[0],b[2]-a[2]],l=d[0]*d[0]+d[1]*d[1]||1e-6,u=clamp(((p[0]-a[0])*d[0]+(p[2]-a[2])*d[1])/l);if(Math.hypot(p[0]-a[0]-d[0]*u,p[2]-a[2]-d[1]*u)<r)return true}return false};
// ---------------------------------------------------------------- chalk lines beside the truck, one a year
export const TRAITS=y=>{const L_=[];for(let k=0;k<=Math.floor(y+1e-6)&&k<=100;k++)L_.push({p:[.52+.02*Math.sin(k*3.1),.0045,-GAP(k)],r:[0,.05*Math.sin(k*2.3),0],s:[1+.10*Math.sin(k*1.7),1,1]});INS('traits',S_.traitG,L_,0)};
// ---------------------------------------------------------------- the whole street, y = the year
export const BUSP=y=>y<25?[L.BUSX,0,.8]:[L.BUSX-.75,0,.8];
export const RUE=(y=0,o={})=>{C.set('rue');U.uT.value=o.uT??4.2;CAMION(o.gap??GAP(y),{T:2,...(o.ca||{})});if(o.traces!==0)PR('traces',S_.traces,[L.TX,0,-(o.gap??GAP(y))-1.45-7],[[1,0,0],[0,1,0],[0,0,14]].map((v,i)=>i===2?[0,0,14]:v),1,0);
  if(o.bus!==0){const b=o.busP||BUSP(y);PR('bus',S_.bus,b,euler(PI+(o.busYaw||0),o.busPitch||0,o.busRoll||0),1,0)}
  if(o.auto!==0)AUTO(o.pli||0);if(o.scoot!==0)PR('scooter',S_.scooter,o.scP||[6.35,.14,7.6],o.scR||euler(1.2,0,.10),1,0);if(o.traits!==0&&y>0)TRAITS(y);if(o.nina!==0)NINA(o.ni,{...NEYE(o.oeil??(y>=60?1:y/70)),...(o.nf||{})});if(o.g!==0)GOUTTES(o.gc||[0,1.2,0],{gap:o.gap??GAP(y),vide:o.vide,...(o.go||{})});if(o.fumee!==0)FUMEE(o.gap??GAP(y),o.fumee||1);if(o.arc)PR('arc',S_.arc,[-6,-8,84],euler(PI),1.5,0)};
export const AUTP=[3.9,0,18.6];
export const AUTO=(k=0,p=AUTP,yaw=PI,y=0)=>{const g=PR('autoD',S_.autoD,add(p,[0,y,0]),euler(yaw),1,0);for(const[q,s]of[[g.a,1],[g.b,-1]]){q.matrixAutoUpdate=true;q.rotation.set(-s*k*.62,0,0);q.position.set(0,-k*.13,-s*k*.12)}return g};
// ---------------------------------------------------------------- mist where he has passed: soft balls along the points
export const BRUME=(P,o={})=>{const L_=[],n=o.n||9,rx=o.rx||.50,ry=o.ry||.82,cp=w.cam.position;P.forEach((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],d=norm(add(sub(b,a),[1e-5,0,0])),l=[d[2],0,-d[0]];for(let j=0;j<n;j++){const q=i*19+j,t=2*PI*(j+rn(q,1))/n,k=.86+.34*rn(q,2),y=1.0+Math.sin(t)*ry*k;if(y<.05)continue;const c=add(add(p,mul(l,Math.cos(t)*rx*k)),add([0,y,0],mul(d,(rn(q,3)-.5)*.2)));if(Math.hypot(c[0]-cp.x,c[1]-cp.y,c[2]-cp.z)<.55)continue;const s=(o.s||.042)*(.35+1.1*rn(q,4)*rn(q,5));L_.push({p:c,s:[s,s*.72,s*1.9],d:add(d,[0,.12*(rn(q,6)-.5),0])})}});INS('voile',S_.voileG,L_,0)};
// the smoke of the tyres, in balls that hang; g = where the front of the truck is, k = how much
export const FUMEE=(g,k=1,x=L.TX)=>{const L_=[];for(let i=0;i<64;i++){const s=i%2?1:-1,b=i%3===0,z0=b?-4.55:-1.42,u=rn(i,5),r=(.08+.24*u)*k;L_.push({p:[x+s*(1.10+.55*u*rn(i,1)),.10+.55*u*rn(i,2)+.05,-g+z0-.25-(b?3.4:2.4)*u*rn(i,3)+.35*rn(i,6)],s:[r,r*.82,r],r:[i,i*2,0]})}INS('fumeeT',S_.brumeG,L_,0)};
// ---------------------------------------------------------------- him. n = who (age), clip = piece of movement
export const ZF={lid:.42,in:-.01,up:-.035,m:.070,bend:-.010},ZF2=(o={})=>({...ZF,...o}),PEUR={lid:0,in:.10,up:.06,m:.085,r:.085},TRI={lid:.34,in:.075,up:-.01,m:.075,bend:-.030},FORT={lid:.62,in:-.075,up:-.05,m:.10,teeth:.038},DOUX={lid:.40,in:.03,up:-.01,m:.085,bend:.028};
export const X=(n,clip,t,o,fc,pins,x)=>PP(n,CLIP(clip,t,o),fc,pins,x);
// look of the head: extra yaw and pitch so that somebody at p (ground), turned by yaw, looks at the point c from the height h
export const VERS=(p,yaw,c,h=1.62)=>{const d=sub(c,[p[0],h,p[2]]);let a=Math.atan2(d[0],d[2])-yaw;while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return[clamp(a,-1.25,1.25),clamp(-Math.atan2(d[1],Math.hypot(d[0],d[2])),-.7,.8),0]};
// both hands flat on something in front: centre c, way he faces d (yaw), half distance w, k = how far
export const APPUI=(c,yaw,w_=.24,k=1,dy=0)=>[['L',hand('L',add(c,mul(lef(yaw),w_)),add([0,1,0],mul(dirY(yaw),.25)),mul(dirY(yaw),-1).map(v=>-v),[.10,.06,.06,.10,.15],add(mul(lef(yaw),.6),[0,-1,0])),k],['R',hand('R',add(c,add(mul(lef(yaw),-w_),[0,dy,0])),add([0,1,0],mul(dirY(yaw),.25)),dirY(yaw),[.10,.06,.06,.10,.15],add(mul(lef(yaw),-.6),[0,-1,0])),k]];
// run or walk along a road of points at v metres a second: where, which way, phase
export const ROUTE=(P,v)=>{const D=[0];for(let i=1;i<P.length;i++)D.push(D[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][2]-P[i-1][2]));const tot=D[D.length-1];const f=s=>{s=clamp(s,0,tot);let i=1;while(i<P.length-1&&s>D[i])i++;const u=(s-D[i-1])/(D[i]-D[i-1]||1);return mixv(P[i-1],P[i],u)};return{tot,at:t=>{const s=clamp(v*t,0,tot),e=.35,a=f(s-e),b=f(s+e),p=f(s);return{p:mixv(p,mixv(a,b,.5),.6),yaw:Math.atan2(b[0]-a[0],b[2]-a[2]),d:s,fin:s>=tot}}}};
export const VA=(n,g,R,t,o={},fc,pins,x)=>{const r=R.at(t);return PP(n,C.RN(n,g,r.d,{p:r.p,yaw:r.yaw,...o}),fc,pins,x)};
export const clin=(l,...a)=>Core.blink(l,...a);
// he pushes: the clip gives the body, the hands stay on the surface through o.plan (a point on it, in front of him). o.h = height of the hands
const act_=n=>C.act[n];export const act=C.act;
export const MAINS=(n,clip,t,o={})=>{const a=act_(n),r=C.A.body(a,a.kind||'h',{...CLIP(clip,t,{...o}),p:[0,0,0],yaw:0,R0:undefined}).pre;return['L','R'].map(s=>mul(r['arm'+s].wrist,CAST[n].S))};
export const POUSSE=(n,clip,t,o,fc,x)=>{const{plan,tm=4,h,ec,prise=1,dos,...q}=o,yaw=q.yaw||0,_=act_(n)||PP(n,CLIP(clip,t,q),fc),[l,r]=MAINS(n,clip,tm,{...q,p:undefined}),d=(l[2]+r[2])/2+.06,Y=h??(l[1]+r[1])/2,W2=ec??Math.max(.14,(l[0]-r[0])/2),p=add([plan[0],q.p?q.p[1]:0,plan[2]],mul(dirY(yaw),-d-(o.recul||0)));
  const pi=prise>0?APPUI([plan[0],Y,plan[2]],yaw,W2,prise):[],f=dirY(yaw),A=PP(n,CLIP(clip,t,{...q,p}),fc,pi,x);if(FLAGS.skip)return A;
  // the ball must stay in front of the sheet metal: he steps back as much as it needs, softly
  const hd=headOf(A),e=(hd[0]-plan[0])*f[0]+(hd[2]-plan[2])*f[2]+(o.jeu??.27),b=e>.06?e:e<-.06?0:(e+.06)*(e+.06)/.24;return b>1e-3?PP(n,CLIP(clip,t,{...q,p:add(p,mul(f,-b))}),fc,pi,x):A};
export const CRIE={lid:0,in:.10,up:.07,m:.115,r:.135},VOIT={lid:.10,in:.06,up:.05,m:.05,r:.045};
// the street alive: rain that falls, everything at the time t
export const VIVE=(gap,tombe,o={})=>RUE(0,{gap,go:{tombe,file:3.2,...(o.go||{})},...o});
// the two of them walking hand in hand: he is at p, she on his left. d = metres done, sr = how hard he presses, sn = how hard she presses
export const DUO=(p,yaw,d,o={})=>{const z=o.z||'zi',n=o.n||'nina',l=lef(yaw),f=dirY(yaw),q=add(p,mul(l,o.ec??.44)),sr=o.sr||0,sn=o.sn||0,c=add(add(p,mul(l,(o.ec??.44)*.60)),add([0,(o.h??.765)+.012*Math.sin(d*9),0],mul(f,.05+.05*Math.sin(d*4.4)))),pin=o.lache?0:1,g=o.g||'pas';
  const zi=PP(z,o.arret?CLIP('regarde',(o.T||0)+3,{p,yaw,ici:1,...(o.zo||{})}):C.RN(z,g,d,{p,yaw,...(o.zo||{})}),o.zf||ZF,[['L',hand('L',add(c,mul(l,-.020-.004*sr)),add([0,-1,0],mul(f,.45)),add(mul(l,1),[0,-.15,0]),[1.0+.16*sr,1.05+.18*sr,1.1+.18*sr,1.1+.18*sr,.55+.25*sr],add(mul(l,.5),mul(f,-.8))),pin],...(o.zp||[])],o.zx);
  const ni=PP(n,o.arret?CLIP('regarde',(o.T||0)+6.5,{p:q,yaw,...(o.no||{})}):C.RN(n,g,d*1.02,{p:q,yaw,...(o.no||{})}),{lid:.08,in:.01,up:.02,m:.10,bend:.022,...(o.nf||{})},[['R',hand('R',add(c,mul(l,.020)),add([0,.25,0],mul(f,1)),add(mul(l,-1),[0,.2,0]),[1.0+.2*sn,1.05+.2*sn,1.1+.2*sn,1.15+.2*sn,.6+.2*sn],add(mul(l,-.2),[0,-1,0])),pin],...(o.np||[])],o.nx);return{c,q,zi,ni}};
// the street ten seconds before: rain in the sun, the bus at its stop, children
export const AVANT=(t,o={})=>{C.set('rue');GOUTTES(o.gc||[5,1.2,0],{gap:-99,tombe:t*(o.vp??4.5),file:o.file??2.2,...(o.go||{})});if(o.bus!==0)PR('bus',S_.bus,o.busP||[L.BUSX,0,.8],euler(PI),1,2);if(o.auto!==0)AUTO(0);if(o.scoot!==0)PR('scooter',S_.scooter,[6.35,.14,7.6],euler(1.2,0,.10),1,0);if(o.camion)CAMION(o.camion,{vire:0,volant:0,roule:-t*20,...(o.ca||{})})};
export const PASSANT=(n,p,yaw,v,t,g='pas',o={})=>{const d=v*t+3;PP(n,C.RN(n,g,d,{p:add(p,mul(dirY(yaw),v*t)),yaw,...o}),o.fc||{lid:.10,m:.08})};
// a picture that is being written, from left to right
export const efface=(g,k)=>{const m=g.children[0].children?g.children[0]:g,q=m.isMesh?m:m.children[0],P=q.geometry.attributes.position,V=q.geometry.attributes.uv;q.userData.w??=P.getX(1);const W_=q.userData.w;for(const i of[1,3]){P.setX(i,-W_+2*W_*k);V.setX(i,k)}P.needsUpdate=V.needsUpdate=true};
// one new chalk line, one centimetre further: k = how much of it is drawn
export const L1=(y,k)=>INS('traits',S_.traitG,[{p:[.52,.0045,-GAP(y-1)],r:[0,.02,0],s:[1,1,1]},...(k>0?[{p:[.24+.28*k,.0045,-GAP(y)],r:[0,-.015,0],s:[k,1,1]}]:[])],0);
// one end of the car in his hands: h = how high
export const CARL=h=>{const a=Math.asin(clamp(h/3.28,0,.5));const g=PR('autoD',S_.autoD,[3.9,1.3*Math.sin(a),18.6-1.3*(1-Math.cos(a))],euler(PI,a),1,0);for(const q of[g.a,g.b]){q.matrixAutoUpdate=true;q.rotation.set(0,0,0);q.position.set(0,0,0)}return g};
// he stands on the bumper of the truck, face to the driver
export const SURPC=(n,l,o={},fc,y=25)=>{const g=GAP(y),p=[-.42,.60,-g+.16];return PP(n,{p,yaw:PI+.12,hk:.93,lean:.10,hz:-.03,lL:[.03,0,0,.05],lR:[-.02,0,0,.05],head:[.1,0,0],...o},fc,[['L',hand('L',[-.76,1.78,-g+.03],[.1,1,-.15],[0,.1,-1],[.12,.10,.12,.18,.2],[-.8,-.8,.2]),1],['R',hand('R',[-.04,1.80,-g+.03],[-.1,1,-.15],[0,.1,-1],[.12,.10,.12,.18,.2],[.8,-.8,.2]),1]])};
// he writes with a piece of chalk: its point is at tip; the other hand rests on the knee (g = point) if given
export const CRAIE=(n,clip,t,o,tip,fc,x={})=>{const f=dirY(o.yaw||0),dn=x.mur?[0,-.25,0]:[0,-.80,0],fw=norm(add(mul(f,x.mur?.9:.60),dn)),nn=norm(add(mul(f,x.mur?-.25:-.80),[0,x.mur?-.9:-.60,0])),c=add(tip,x.mur?mul(f,-.030):add([0,.030,0],mul(f,-.016))),p=add(c,add(mul(fw,-.066),mul(nn,-.030))),pi=[['R',hand('R',p,fw,nn,[.72,.78,1.15,1.25,.62],[-.5,-.9,.0]),x.k??1]];if(x.g)pi.push(['L',hand('L',x.g,add(f,[0,-.35,0]),[0,-1,0],[.35,.35,.4,.45,.3],[.7,-.6,.1]),1]);
  const A=PP(n,CLIP(clip,t,o),fc,pi,x.x),d=norm(add(mul(sub(c,tip),1),[.35*lef(o.yaw||0)[0]*-1,0,.35*lef(o.yaw||0)[2]*-1].map(v=>v*.05))),b=norm(M_cross(d,[.3,.1,1])),e=M_cross(d,b);PR('craie',S_.craie,add(tip,mul(d,.040)),[d,b,e],1.1);return A};
const M_cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const ORTH=(y,z)=>{z=norm(z);const x=norm(M_cross(y,z));return[x,M_cross(z,x),z]};
// a telephone in his right hand: at the ear (k=1) or low in front of him (k=0); a first pass finds the head
export const PHONE=(n,ps,fc,k,bas,x)=>{const A=PP(n,ps,fc,[],x),h=headOf(A),B=A.sk.B.head.R,q=v=>mv(B,v),ear=add(h,q([-.235,-.045,.03])),ez=q([1,0,0]),ey=q([.10,.92,-.38]),f=[B[2][0],0,B[2][2]],lz=add(mul(norm(f),-.75),[0,.8,0]),p=add(mixv(bas,ear,k),mul(q([-1,0,.6]),.10*Math.sin(k*PI))),R=ORTH(mixv(add(mul(norm(f),.8),[0,.55,0]),ey,k),mixv(lz,ez,k)),tr=R[2];
  const a=PP(n,ps,fc,[['R',hand('R',add(p,add(mul(tr,-.014),mul(R[1],-.012))),add(mul(R[1],.86),mul(R[0],k>.5?.30:-.35)),tr,[.38,.42,.48,.52,.28],add(mul(q([-1,0,0]),.8),[0,-1,0])),1]],x);PR('telephone',S_.telephone,p,R,1.2);PR('telE',S_.telE,add(p,mv(R,[0,.012,.0095])),R,1.2);return a};
