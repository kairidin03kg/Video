// What the chapters of the twin film share: supper, the boat, swimming, the dog, the seal, lamps of the harbour, cameras round a head.
import {w,W,A,M,U,S_,THREE,prop,put,face,fx,rain,talk,E,K,T,LEN,SH,P,PR,V,LAMPES,HALOS,ECLAIR,LUM,RAY,lampe,ASSIS,DOOR,WIN,TAB,PLACES,PH,QY,GAL,FOND,way,fast,lin,path,add,sub,mul,norm,mix,mixv,clamp,ss,euler,hand,G,br,DOWN,FISTDN,PI,H2,out,back,setMood,MOOD,moodMix,orb,dol,punch,rush,late,stand,palm,at,head,float,RUN,WI} from './kit.js';
import {poseChien,posePhoque} from './betes.js'; import {CAST} from '../maman.js';
export * from './kit.js'; export {CAST};
export const S=SH,yT=TAB[1],zT=TAB[2],xH=PLACES.hugo[0],zH=PLACES.hugo[1],SC=n=>CAST[n].S,sin=Math.sin,cos=Math.cos,u01=x=>clamp(x),PY=1.70;
// sharp on the front of the head, not on its middle
export const NET=k=>()=>{const c=w.cam.position;return Math.max(.35,Math.hypot(w.tg[0]-c.x,w.tg[1]-c.y,w.tg[2]-c.z)-k)};
// ---- arms
export const OUV=[.06,.05,.08,.12,.10],LAP={w:[.10,-.40,.30],f:[-.3,-.1,1],a:[0,1,.1],pole:[.8,-.5,-.2],curl:[.3,.35,.4,.45,.3]},TBL=(x=.02,z=.80,y=-.44)=>({w:[x,y,z],f:[-.22,-.06,1],a:[-1,.08,-.2],pole:[.7,-1,-.2],curl:[.16,.18,.22,.26,.2]}),POING=[1.45,1.5,1.5,1.5,1.2];
export const DOIGT=(y=.16,z=.46,x=.10)=>({w:[x,y,z],f:[0,1,.18],a:[-1,0,.2],pole:[.7,-.6,0],curl:[.0,1.4,1.4,1.4,1.1]}),MONTRE=(x=.0,y=.0,z=.72)=>({w:[x,y,z],f:[0,.05,1],a:[0,1,0],pole:[.6,-.8,-.2],curl:[0,1.4,1.4,1.4,1]}),POCHE={w:[.06,-.72,.06],f:[-.35,-1,.35],a:[-.3,.2,1],pole:[1,-.2,-.5],curl:[.6,.7,.8,.8,.4]},FROID=(t,s=1)=>({w:[-.24,-.24+.012*sin(t*62)*s,.30],f:[-1,.25,.05],a:[.1,.3,-1],pole:[.7,-.8,.1],curl:[.4,.45,.5,.55,.3]}),TIENS=(y=-.18,z=.52,x=-.02)=>({w:[x,y,z],f:[-.12,.45,1],a:[0,1,-.3],pole:[.75,-.7,-.1],curl:[.9,1.0,1.05,1.1,.7]}),JOIE={w:[.24,.62,.1],f:[0,1,0],a:[0,0,1],pole:[1,-.3,0],curl:OUV};
export const LUIRE=1;
// ---- cameras: round a head. p = feet, yaw = where the person looks; a = angle from there, r = distance, h = height over the head's middle
export const tete=(p,yaw,s,a,r,h,m,ro=[0,0],ez=E,dy=0)=>(u,l,t)=>{const q=typeof p==='function'?p(t,l):p,k=ez(u),A_=yaw+mix(a[0],a[1],k),R=mix(r[0],r[1],k),c=[q[0],q[1]+1.45*s+dy,q[2]];return[[c[0]+sin(A_)*R,c[1]+mix(h[0],h[1],k),c[2]+cos(A_)*R],c,mix(m[0],m[1]??m[0],k),mix(ro[0],ro[1],k)]};
// ---- supper
export const chaises=(no={})=>{for(const k of['soeur','hugo','pere','inconnu'])if(!no[k])PR('ch'+k,S_.chaise9,[PLACES[k][0],0,PLACES[k][1]],euler(PLACES[k][2]));if(!no.moi)PR('chmoi',S_.chaise9,[PLACES.moi[0],0,PLACES.moi[1]+.30],euler(PI-.25))};
export const cuil=(a,s='R',n='cu')=>{const p=palm(a,s,.075,.012);PR(n,S_.cuillere,add(p,[0,-.02,0]),euler(a.yaw||0,2.0,.3),1)};
export const famille=(t,m={})=>{chaises(m.sansCh);const s=Math.sin;
  if(m.soeur!==0)P('soeur',ASSIS({p:[PLACES.soeur[0],0,PLACES.soeur[1]],yaw:0,aL:TBL(),aR:TBL(.0,.76),lean:.08,...m.soeur?.q}),m.soeur?.f||'sourire',m.soeur?.x);
  if(m.pere!==0){const r=m.rire||0;P('pere',ASSIS({p:[PLACES.pere[0],0,PLACES.pere[1]],yaw:H2,lean:mix(.04,-.16,r)+.02*s(t*17)*r,head:[mix(-.35,-.1,r),mix(0,-.20,r)+.03*s(t*17)*r,0],aL:TBL(.05,.78),aR:{...TBL(.05,mix(.80,.66,r),mix(-.44,-.34+.05*s(t*17),r))},...m.pere?.q}),m.pere?.f||'rire2',m.pere?.x)}
  if(m.inconnu!==0){const a=P('inconnu',ASSIS({p:[PLACES.inconnu[0],0,PLACES.inconnu[1]],yaw:-H2,aL:TBL(.05,.82),aR:TBL(.05,.80,-.42),lean:.06,head:[0,.10,0],...m.inconnu?.q}),m.inconnu?.f||'dur',m.inconnu?.x);if(m.cuil!==0)cuil(a,'R','cui')}
  if(m.hugo!==0)P(m.hugo?.n||'hugoR',ASSIS({p:[xH,.10,zH],yaw:0,aL:TBL(.0,.82,-.28),aR:TBL(.0,.78,-.28),lean:.06,head:[0,.16,0],...m.hugo?.q}),m.hugo?.f||'calm',m.hugo?.x);
  if(m.mere!==0){const L=m.louche??0,q=m.mere?.q||{},a=P('mere',{...stand(t),p:[1.50,0,-3.12],yaw:.0,lean:.16,head:[.0,.16,0],aL:{w:[.16,-.34,.34],f:[-.5,-.1,1],a:[0,1,.2],pole:[.8,-.5,-.2],curl:G},aR:{w:[mix(-.02,.18,L),mix(-.26,-.20,ss(0,.5,L)-ss(.6,1,L)),mix(.40,.46,L)],f:[-.2,-.2,1],a:[0,1,.1],pole:[.8,-.4,-.2],curl:G},...q},m.mere?.f||'doux',m.mere?.x);if(m.lou!==0){const h=palm(a,'R',.070,.012);PR('louche',S_.louche,add(h,[0,-.20,.05]),euler(0,.12,0),1)}}};
export const vapeur=(t,k=1)=>{for(const[i,[x,z]]of[[1.50,zT-.02],[1.45,zT-.05],[xH,zT-.32],[PLACES.soeur[0],zT-.32],[1.56,zT]].entries()){const u=((t*.42+i*.23)%1);LUM('va'+i,[x+.03*Math.sin(t*2+i*2),yT+.16+.30*u,z],.10+.16*u,'#e8dcd0',.20*k*Math.sin(PI*u))}};
export const dedans=(t,m,k=1)=>{LAMPES(k);HALOS();famille(t,m);vapeur(t)};
export const dehors=(t,p,yaw,o={},f='calm',x)=>P('toi10',{...stand(t),p,yaw,...o},f,x);
export const pluie=(t,c,o={})=>rain(t,c,{n:330,wind:[1.8,-.6],...o});
// ---- the boat
export const VB=11,flot=(t,k=1)=>({y:.04+.11*k*sin(t*5.2)+.05*k*sin(t*8.7+1),p:-.05*k-.055*k*sin(t*5.2+1.1),r:.05*k*sin(t*3.6)});
export const bateau=(t,p,yaw,k=1,wake=1,x={})=>{const f=flot(t,k),R=x.R||euler(yaw,f.p,f.r),y=(p[1]||0)+f.y;PR('canot',S_.canot,[p[0],y,p[2]],R);if(wake)PR('sil',S_.sillage,[p[0],0,p[2]],euler(yaw),[.9,1,wake]);const q=v=>add([p[0],y,p[2]],M.mv(R,v));return{q,R,f}};
export const gerbe=(t,l,p,yaw,n=1,s=1)=>{const L=[];for(let i=0;i<n;i++){const t1=t-l+i*.16;for(const e of[-1,1])L.push({k:'puff',t:t1,p:add(p,M.mv(euler(yaw),[e*.80*s,.10,1.0*s])),n:7,r:.55*s,r0:.05,s:.085*s,h:.42,d:M.mv(euler(yaw),[e*.9,.2,-1.4]),life:.50,seed:i*2+(e>0?1:0)})}return L};
export const eclat=(a,b=.30)=>(t,l)=>l<b?[1,.99,.97,a*Math.pow(1-l/b,1.6)]:null;
// ---- the beasts
const MAT=(g,p,R,s)=>W.mat4(g,p,R,Array.isArray(s)?s:[s,s,s]);
export const CHIEN=(t,p,yaw,q={},o={})=>{const g=prop('chien'+(o.old?'V':'')+(o.n||''),S_.chien9({old:o.old}),1);poseChien(g,t,q);MAT(g,p,o.R||euler(yaw),o.s||1);return g};
export const GER=(pose,t,p,yaw,q={},o={})=>{const g=prop('gerard'+pose+(o.n||''),S_.phoque(pose),1);posePhoque(g,t,q);MAT(g,p,o.R||euler(yaw,o.pitch||0,o.roll||0),o.s||1);return g};
// ---- swimming. c = middle of the chest, ph = strokes, d = [yaw, pitch up]; the head is first
export const NAGE=(n,t,c,yaw,ph,o={},fc='strain',x)=>{const a=ph*6.283,br_=(f,s)=>({w:[.20,.80*cos(f),.72*sin(f)+(cos(f)>0?.06:-.05)],f:norm([0,cos(f)*.9+.1,sin(f)]),a:[-1,0,.1],pole:[.9,-.1,-.4],curl:[.1,.08,.08,.1,.2]}),R=o.R||euler(yaw,H2-(o.pitch??.10),(o.roll??.30)*sin(a));const k=(o.kick??1)*.20,b=t*(o.vk||17);
  return float(n,c,R,{hk:.99,lean:-.04,lL:[k*sin(b),.02,-.5,.02],lR:[-k*sin(b),.02,-.5,.02],aL:br_(a),aR:br_(a+PI),head:[.25*sin(a),-(o.lift??.62),0],...o.q},fc,x)};
export const ECLA=(t,c,yaw,o={})=>{const L=[],f=[sin(yaw),0,cos(yaw)],d=o.dt||.15,n0=Math.floor(t/d);for(let i=0;i<5;i++){const t1=(n0-i)*d,v=(t-t1)*(o.v||0),e=(n0-i)%2?1:-1,b=add(c,mul(f,-v));L.push({k:'puff',t:t1,p:[b[0]-f[0]*.95+f[2]*.1*e,.03,b[2]-f[2]*.95-f[0]*.1*e],n:9,r:.36,r0:.06,s:.055*(o.s||1),h:.42,life:.5,seed:n0-i},{k:'puff',t:t1,p:[b[0]+f[0]*.75+f[2]*.24*e,.03,b[2]+f[2]*.75-f[0]*.24*e],n:8,r:.30,r0:.05,s:.05*(o.s||1),h:.34,life:.42,seed:n0-i+50})}return L};
// under water: rays from the surface, bubbles
export const SOUS=(t,c=[0,0,0],k=1)=>{for(let i=0;i<7;i++){const a=i*2.1,x=c[0]+7*sin(a)+.6*sin(t*.5+i),z=c[2]+5*cos(a*1.3)-3;RAY('s'+i,[x,.1,z],[.22+.05*sin(t*.4+i),-1,.10],13,.75,.10*k*(.7+.3*sin(t*1.7+i*2)),'#d8fff8')}};
export const BULLES=(t,p,s=1,v=1.4,n='')=>PR('bul'+n,S_.bulles9,add(p,[0,((t*v/s)%4)*s,0]),null,s,0);
// ---- light of places
export const PORTL=(k=1)=>{[-5.2,3.6,12.4].forEach((x,i)=>{lampe(i,[x,PY+3.3,-.9],3.0*k);LUM('pl'+i,[x,PY+3.97,-1.30],.95,'#ffd9a0',.62*k)})};
export const GYRO=(t,p,k=1)=>{const a=.5+.5*sin(t*13);LUM('gy',p,1.5,'#6fa8ff',.75*a*k);lampe(3,add(p,[0,-.4,.8]),1.6*a*k)};
export const POELE=(t,k=1)=>{const f=1+.07*sin(t*23)+.05*sin(t*37+1);lampe(0,[1.30,.75,.35],2.3*k*f);LUM('po',[1.72,.42,.2],.65,'#ff9a4a',.5*k*f);lampe(1,[-.2,2.2,-1.2],1.1*k)};
export const NOIR=(a,b)=>({fade:a,fadeIn:b});
// the beam of the lamp, from the top of the lighthouse
export const FAISCEAU=(p,d,L=60,k=.6,w_=.10,n='')=>RAY('ph'+n,p,d,L,w_,k,'#ffe9b0');
// ---- the wave
export const VAGUE=(p,yaw,s)=>PR('vague',S_.vague9,p,euler(yaw),s,1);
// somebody walks / runs so that at time t0 they are at p
export const MARCHE=(n,t,t0,p,yaw,v=1.35,o={},fc,x)=>{const s=SC(n),d=[sin(yaw),0,cos(yaw)],q=add(p,mul(d,(t-t0)*v)),ph=(t-t0)*v/(A.STRIDE.walk*.69*s);return P(n,A.walk(ph+(o.ph||0),{...o,p:q,yaw}),fc,x)};
export const COURT=(n,t,t0,p,yaw,v=4.2,o={},fc,x)=>{const s=SC(n),d=[sin(yaw),0,cos(yaw)],q=add(p,mul(d,(t-t0)*v)),ph=(t-t0)*v/(A.STRIDE.run*.69*s*1.15);return P(n,RUN(ph+(o.ph||0),{...o,p:q,yaw}),fc,x)};
// a paper in a hand, facing b (a point)
export const FEUILLE=(n,mk,p,vers,s=1,roll=0)=>{const z=norm(sub(vers,p)),x=norm(M.cross([0,1,.001],z)),y=M.cross(z,x),k=cos(roll),q=sin(roll);return PR(n,mk,p,[add(mul(x,k),mul(y,q)),add(mul(y,k),mul(x,-q)),z],s)};
export const REG=(a,b)=>Math.atan2(b[0]-a[0],b[2]-a[2]);
export const mouettes=(t,c,n=4,r=6,s=1.2)=>{for(let i=0;i<n;i++){const a=t*.5+i*1.7;PR('mo'+i,S_.mouette,[c[0]+sin(a)*(r+i),c[1]+.8*i+.2*sin(t*3+i),c[2]+cos(a)*(r+i)],euler(a+H2,0,.3+.2*sin(t*4+i)),s)}};
// something worn on the head of the dog (or the seal): offset and turn in the head's own space
export const SURTETE=(n,mk,g,o,R=[0,0,0],k=1)=>{const h=g.parts.h;h.updateMatrix();const q=prop(n,mk,1),m=new THREE.Matrix4().multiplyMatrices(g.matrix,h.matrix);m.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(R[1],R[0],R[2],'YXZ')).setPosition(...o));m.multiply(new THREE.Matrix4().makeScale(k,k,k));q.matrixAutoUpdate=false;q.matrix.copy(m);return q};
// the kiss on the forehead. p = her feet, yaw = where she looks, k = 0..1
export const BISOU=(t,n,p,yaw,k,o={})=>{const s=SC(n),d=[sin(yaw),0,cos(yaw)],e=o.d??.50;P('mere',{...stand(t),p,yaw,lean:.0,head:[0,o.hm??-.04*k,0],aL:{w:[.02,-.52,.18],f:[-.8,-.3,.4],a:[-.2,.4,.8],pole:[.8,-.4,-.3],curl:G.map(v=>v*.4)},aR:{w:[.02,-.52,.18],f:[-.8,-.3,.4],a:[-.2,.4,.8],pole:[.8,-.4,-.3],curl:G.map(v=>v*.4)},...o.m},o.fm||['sourire','doux',k],{lid:mix(.3,.95,k),...o.xm});return P(n,{...stand(t),p:add(p,mul(d,e*s+.30*(1-k))),yaw:yaw+PI,lean:mix(.02,o.lean??.14,k),head:[0,mix(0,o.hd??.10,k),0],aL:{w:[mix(.1,-.02,k),mix(-.6,-.10,k),mix(.2,.44,k)],f:[-.1,.2,1],a:[0,1,0],pole:[.8,-.7,0],curl:OUV},aR:{w:[mix(.1,-.02,k),mix(-.6,-.10,k),mix(.2,.44,k)],f:[-.1,.2,1],a:[0,1,0],pole:[.8,-.7,0],curl:OUV},...o.q},o.f||'happy',o.x)};
// the smile of the hook, always the same: k = 0..1
export const SMILE=(k=1)=>({lid:mix(.12,.36,k),in:mix(0,-.05,k),up:mix(0,.01,k),m:mix(.08,.185,k),bend:.075*k,ly:.02});
// a sheet of paper held in both hands at the height of the chest (or nearer the eyes)
export const LIT=(a,mk,n='li',s=1,d=[0,.10,.02],roll=0)=>{const h=add(mixv(palm(a,'L'),palm(a,'R'),.5),d),R=a.sk?.B?.head?.p||add(h,[0,.3,-.5]);return FEUILLE(n,mk,h,[2*h[0]-0+(R[0]-h[0]),R[1]+.05,R[2]],s,roll)};
export const FURCH=(a,R,o=[0,0,0],k=1.75,n='fo')=>{const h=palm(a,'R',.060,.02);return PR(n,S_.fourchette,add(h,o),R,k)};
// the round room of the lighthouse: door leaf turned by a (0 = shut), blanket, stove; a jet of water through the door
export const PHI=(t,a=0,k=1,o={})=>{PR('po',S_.porteP,[-.56,0,2.62],euler(-a));if(o.couv!==0)PR('couv',S_.couverture9,o.cp||[-1.75,.50,-.1],o.cr||null,o.cs||1);POELE(t,k)};
export const JET=(t,n,p,yaw,pitch,s=1)=>PR('jet'+n,S_.jet9,p,euler(yaw,pitch,t*7+n),[s,s,s*(1+.25*sin(t*31+n))]);
// the current: white lines along x, v metres a second; CRL = thick ones for the views from high up
export const CR=(t,z=60,v=6,x0=0,n='',s=1)=>PR('cour'+n,S_.courant9,[x0+((((t*v)%30)+30)%30)-15,.035,z],null,[s,1,1]);
export const CRL=(x,z=60,n='')=>PR('courL'+n,S_.courantL,[(((x%30)+30)%30)-15,.05,z],null,1);
export const ECUME=(r=11.6)=>U.uFoam.value.set(0,-10.5,r,0);
// a splash where somebody dives in at time T0
export const PLOUF=(T0,p,s=1)=>[{k:'puff',t:T0,p,n:44,r:1.4*s,r0:.3,s:.13*s,h:1.5*s,life:.8,seed:3},{k:'drop',t:T0,p:add(p,[0,.1,0]),n:36,v:2.4*s,up:4.2*s,r0:.2,s:.030,life:.9,seed:5}];
// he dives from a to b; j = 0..1
export const SAUT=(n,j,a,b,h=1.05,fc='angry')=>{const p=mixv(a,b,j);p[1]=mix(a[1],b[1],j)+h*sin(PI*j)*(1-.2*j);const y=REG(a,b);return float(n,p,euler(y,mix(.9,2.45,j)),{hk:.98,lL:[.02,0,-.4],lR:[-.02,0,-.4],aL:{w:[-.10,.90,.16],f:[0,1,.1],a:[-1,0,0],pole:[1,0,-.2],curl:OUV},aR:{w:[-.10,.90,.16],f:[0,1,.1],a:[-1,0,0],pole:[1,0,-.2],curl:OUV},head:[0,-.2,0]},fc)};
export const GRIMPE=(n,t,k,o={},fc,x)=>{const q=S_.marche(k),f=Math.floor(k),e=k-f;return P(n,{...stand(t),p:[q.p[0],(f+ss(.25,.85,e))*S_.HM,q.p[2]],yaw:q.yaw,hk:.90,lean:.30,lL:[.12*sin(k*PI),.12*Math.max(0,sin(k*PI)),.2],lR:[-.12*sin(k*PI),.12*Math.max(0,-sin(k*PI)),.2],...o},fc,x)};
