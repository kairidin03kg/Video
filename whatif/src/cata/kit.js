// Everything a chapter of the catacombs film needs: people, Madame, the kings, light, cameras.
import * as Core from '../maman.js'; import * as L from '../maman/lib.js'; import * as Bs from '../dino/beasts.js'; import * as D from '../dino/kit.js';
export const{w,W,A,M,prop,put,face,MOOD,moodMix,FACE,act,at,head,palm,talk,blink,crack,set,fx,rain,embers,snow,shot,cue,mus,E,K,now,S_,T,Z,LEN,U,THREE}=Core;
export const{add,sub,mul,norm,cross,mix,mixv,clamp,ss,euler,hand,G,B,br,DOWN,HIP,FALL,FLY,SIT,CROUCH,UP,CHEER,TABLE,FISTDN,PALMUP,POINT,BACK,CHEST,FACEP,LAPS,SCARE,KNEEL,PULL,STRAP,SHRUG,dir,runTo,walkTo,front,setMood}=L;
export const{mm,mv,axis,len}=M,{P,PR,way,fast,fall,lin,path,warp,float,spin,TUMBLE,RUN,PUSH,SITF,reachQ,qp}=D,{gaitQ,posedQ}=Bs;
export const PI=Math.PI,H2=PI/2,FR=1/24,f24=x=>Math.round(x*24)/24,out=x=>1-Math.exp(-Math.max(0,x)),R3=(a,b,c)=>euler(a,b,c);
export const back=u=>{u=clamp(u);return 1+2.7*Math.pow(u-1,3)+1.7*Math.pow(u-1,2)};// overshoots a little
// ---- one shot: name, end, place, light, the rest
export const SH=(name,to,set,mood,o)=>shot(name,to,{set,mood,dof:.55,...o});
// ---- Madame
const bst=(n,mk,ps)=>{const get=()=>prop(n,()=>{const a=mk();a.g.A=a;return a.g}).A,f=q=>{const a=get();ps(a,q);return a};f.a=get;return f};
export const MAD=bst('madame',()=>S_.crocodile({}),posedQ),BEBC=bst('bebeC',()=>S_.crocodile({s:.20,col:'#8fd06a',iris:'#ffc93f',lid:'#6aa84a'}),posedQ);
export const SNT=f=>qp(f,'head',0,1.0,4.12),MEY=(f,s)=>qp(f,'eye'+s,(s==='L'?1:-1)*.30,1.26,2.78),TOP=f=>qp(f,'head',0,1.32,2.75),JW=f=>qp(f,'jaw',0,.86,3.7);
// her eyes shine; k = how much
export const YEUX=(f=MAD,k=1,s=.55)=>{for(const e of['L','R'])LUM('yx'+e,MEY(f,e),s,'#ff2a3a',.85*k)};
// walking or galloping crocodile along yaw
export const CRW=(ph,o={},f=0)=>MAD({...gaitQ(ph,f?1.5:.95,f?.34:.20,f),neck:.05,wag:.4,...o});
// she stands with her front high: chin over a man. tgt = where the tip of the nose goes
export const LOOM=(tgt,o={})=>reachQ(MAD,{yaw:0,neck:-.42,pitch:-.20,h:.42,jaw:.18,...o},tgt,SNT);
// ---- the kings
const RC=['#9a8fb8','#b98a6a','#7f8fc0','#a8a0a8','#c49a7a','#8a7ab0','#b0a890','#7a9ab0','#c08a90','#9aa88a','#fff1e0'];
export const RAT=(i,t,p,yaw=0,s=1,q={})=>{const g=prop('rat'+i,S_.rat({col:RC[i%11]}));S_.poseRat(g,t,q);W.mat4(g,p,q.R||euler(yaw,0,0),[s,s,s]);return g};
// ---- light
export const LUM=(n,p,s,col='#ffd070',a=.8,r=0)=>{const g=prop('lum'+n+col,S_.halo(col,a),0);g.mat.uniforms.a.value=a;w.bill.push([g,p,s,r]);return g};
export const lampe=(i,p,k)=>U.uLamp.value[i].set(p[0],p[1],p[2],k);
export const RAY=(n,p,d,L_=5,wd=1,a=.42,col='#ffe08a')=>{const z=norm(d),x=norm(cross([0,1,.001],z)),y=cross(z,x),g=prop('ray'+n+col,S_.rayon(col,a),0);g.mat.uniforms.a.value=a;W.mat4(g,p,[x,y,z],[L_*wd,L_*wd,L_]);return g};
// a torch in a hand: d = where it points, k = 0..1 how bright
export const TORCHE=(a,s,d,k=1,o={})=>{const p=o.p||palm(a,s,.055,.030),z=norm(d),x=norm(cross([0,1,.001],z)),y=cross(z,x),R=[x,y,z];PR('torche'+(o.n||''),S_.lampeT,p,R,o.s||1.15);const e=add(p,mul(z,.12));if(k>.01){RAY('t'+(o.n||''),e,z,o.L||7,o.w||1.2,.50*k);LUM('t'+(o.n||''),e,.30+.35*k,'#ffe7a0',.95*k);lampe(o.i||0,add(e,mul(z,1.0)),(o.pw??1.5)*k)}return e};
// a tongue click: the wave runs over the walls. d = seconds since the click
export const CLAC=(p,d,v=13,max=26)=>{const r=d*v;U.uClac.value.set(p[0],p[1],p[2],d>0&&r<max?Math.max(.01,r):0)};
export const DIAM=(p,s,t,o={})=>{const g=PR('diamant',S_.diamant,p,o.R||euler(t*(o.v??.9),.12,0),s);LUM('d',p,s*4.2,'#7af0ff',.55);for(let i=0;i<3;i++){const k=Math.max(0,Math.sin(t*3.1+i*2.1));const e=prop('ecl'+i,S_.eclat,0);w.bill.push([e,add(p,[s*(1.0*Math.sin(i*2.3+.6)),s*(.55*Math.cos(i*3.1)),s*.7]),s*(.15+1.0*k*k),t*.6+i])}return g};
// ---- cameras: round a point. a = angle from +z, r, h; all pairs [from,to]
export const orb=(c,a,r,h,m,ro=[0,0],ez=E,dy=0)=>(u,l,t)=>{const k=ez(u),C=typeof c==='function'?c(t,l):c,A_=mix(a[0],a[1],k),R=mix(r[0],r[1],k);return[add(C,[Math.sin(A_)*R,mix(h[0],h[1],k),Math.cos(A_)*R]),add(C,[0,dy,0]),mix(m[0],m[1]??m[0],k),mix(ro[0],ro[1],k)]};
export const dol=(a,b,c,d,m,ro=[0,0],ez=E)=>u=>{const k=ez(u);return[mixv(a,b,k),mixv(c,d,k),mix(m[0],m[1]??m[0],k),mix(ro[0],ro[1],k)]};
export const punch=u=>.80*K(clamp(u*3.4))+.20*u,rush=u=>u*u*(3-2*u)*.35+.65*Math.pow(u,2.2),late=u=>u*u*u;
export const V=(...a)=>a;
// blink of a whole scene between two moods
export const LM=(a,b,k)=>setMood(k<=0?MOOD[a]:k>=1?MOOD[b]:moodMix(a,b,k));
export const dust=(t,t0,p,o={})=>({k:'puff',t:t0,p,n:26,r:1.0,r0:.15,s:.12,h:.3,life:.8,...o});
export const stand=(t,o={})=>({...br(t),...o});
export const ARMX={aL:{w:[-.05,-.30,.30],f:[-1,.05,.25],a:[0,1,0],pole:[.7,-.7,.1],curl:G},aR:{w:[-.02,-.38,.26],f:[-1,.05,.25],a:[0,1,0],pole:[.7,-.7,.1],curl:G}};
export const HOLDUP=(t=0)=>({hk:.93+.006*Math.sin(t*40),lean:.05,lL:[.12,0,0,.10],lR:[-.12,0,0,.10],aL:{w:[.10,.93,.04],f:[-.3,.1,1],a:[-.6,0,-.2],pole:[1,.1,-.1],curl:[.1,.1,.1,.1,.1]},aR:{w:[.10,.93,.04],f:[-.3,.1,1],a:[-.6,0,-.2],pole:[1,.1,-.1],curl:[.1,.1,.1,.1,.1]},head:[0,.12,0]});
// ---- the chase: he runs along +z, she gallops behind. v metres a second
export const RUNZ=(n,ph,z,x=0,o={},fc='scared',xx)=>P(n,RUN(ph,{p:[x,0,z],lean:.38,...o}),fc,xx);
export const GALOP=(ph,z,o={})=>CRW(ph,{p:[0,z],jaw:.55+.25*Math.sin(ph*12.6),neck:-.10,pitch:-.04,...o},1);
// rings on water: d seconds since the drop
export const RONDS=(p,d,s=1,n=3)=>{for(let i=0;i<n;i++){const e=d-i*.16;const g=prop('rond'+i,S_.rond7,0);const r=e>0&&e<1.3?s*(.06+.9*Math.sqrt(e/1.3)):0;W.mat4(g,add(p,[0,.004*i,0]),M.I3,[r||1e-4,1,r||1e-4])}};
// a wall across the gallery at z
export const MURZ=(z,o={})=>PR('murz'+(o.n||''),S_.pierre7,[o.x||0,o.y||0,z],euler(o.yaw||0,0,0),[1.82,1.19,1]);
export const ECLATE=(t0,z,o={})=>[{k:'plate',t:t0,p:[0,1.2,z],n:70,v:3.2,up:3.4,d:[0,.6,o.d??5],r0:1.1,s:.26,life:2.2,seed:3},{k:'puff',t:t0,p:[0,.9,z],n:70,r:2.2,r0:.6,s:.42,h:1.1,d:[0,.3,o.d?o.d*.5:2.4],life:1.4,seed:4},{k:'plate',t:t0,p:[0,1.6,z],n:40,v:2.2,up:2.0,d:[0,.4,o.d??6],r0:.9,s:.14,life:2,seed:9}];
export const BLOCS=(q,z,seed=1,n=16,v=6)=>{const r=M.rng?M.rng(seed):null;for(let i=0;i<n;i++){const a=(Math.sin(i*12.9+seed)*43758.5)%1,b=(Math.sin(i*78.2+seed)*12543.1)%1,c=(Math.sin(i*37.7+seed)*9871.3)%1,x=a*1.3,y0=1.15+b*1.0,vz=v*(.5+.5*Math.abs(c)),vy=1.6+2.2*Math.abs(b);let y=y0+vy*q-4.9*q*q,T_=q;if(y<.13){T_=(vy+Math.sqrt(vy*vy+19.6*(y0-.13)))/9.8;y=.13}PR('bl'+i,S_.caisse7,[x+a*2.4*T_,y,z+vz*T_],euler(a*7*T_,b*9*T_+.2,c*6*T_),.75+.45*Math.abs(c))}};

// ---- hands and small poses the chapters share
export const TEND=(y=.0,z=.60,x=.02)=>({w:[x,y,z],f:[0,.05,1],a:[0,1,0],pole:[.7,-.7,-.1],curl:G}),OUVR=(y=.0,z=.55,x=.05)=>({w:[x,y,z],f:[0,.2,1],a:[1,.2,0],pole:[.7,-.7,-.1],curl:[.1,.1,.1,.15,.1]}),HAUT=(x=.10,c=.1)=>({w:[x,.66,.10],f:[0,1,.1],a:[-1,.1,.1],pole:[.9,-.1,-.3],curl:[c,c,c,c,c]});
export const WK=(t,p,yaw=0,r=1.4,o={},S_=1)=>L.walkTo(t,0,p,yaw,r,S_,o).P,WI=(t,p,yaw=0,r=1.4,o={})=>A.walk(t*r,{...o,p,yaw}),DANSE=(t,i=0)=>{const a=t*9.4+i*1.3,k=Math.abs(Math.sin(a/2));return{hk:.86+.12*k,hz:0,yaw:.5*Math.sin(a*.5+i),roll:.10*Math.sin(a),lL:[.25*Math.max(0,Math.sin(a)),.22*Math.max(0,Math.sin(a)),.1,.06],lR:[.25*Math.max(0,-Math.sin(a)),.22*Math.max(0,-Math.sin(a)),.1,.06],aL:{...UP,w:[.22,.55+.2*Math.sin(a),.12]},aR:{...UP,w:[.22,.55-.2*Math.sin(a),.12]},head:[.12*Math.sin(a),0,.14*Math.sin(a)]}};
export const TALK=(i,t,o={})=>({talk:talk(i,t),...o});
// a cube of light and warmth for a night-light, a pan of the lens past a flat thing
export const VEIL=(p,on=1,s=1.4)=>{PR(on?'veilA':'veilE',on?S_.veilleuse:S_.veilleE,p,null,s,0);if(on)LUM('vl',add(p,[0,.13*s,-.05]),.60*s,'#ff9a4a',.62*on)};
export const PLAF=(q)=>q;
