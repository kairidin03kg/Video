// Tyrannosaurs: one plan for the mother, the two brothers and the one-eyed rival. Metres, facing +z, left = +x.
import {THREE,hex,Batch,Actor,sdfGeo} from '../engine.js'; import {add,sub,mul,norm,cross,dot,len,mix,mixv,clamp,ss,rng,axis,euler,mm,mv,mt,I3,frame,mesh,cap,ell,box} from '../geo.js';
const INKC=hex('#1d2a35'),X=[1,0,0];
// skeleton of any animal: bones with a parent, legs solved from the ball of the foot
export class Beast{constructor(o,par,legs){this.o=o;this.par=par;this.legs=legs;this.B={};this.order=Object.keys(par)}
  at(b,p){const T=this.B[b];return add(mv(T.R,sub(p,this.o[b])),T.p)}
  // P: p (root), R (root), rot {bone: matrix in its parent's frame}, legs {name:{ball,yaw,lift,toe,pole}}
  solve(P){const B=this.B,o=this.o,root=this.root||'pelvis';B[root]={R:P.R||I3,p:P.p||o[root]};this.warn=0;
    for(const b of this.order){const q=this.par[b],r=P.rot?.[b];B[b]={R:r?mm(B[q].R,r):B[q].R,p:this.at(q,o[b])}}
    for(const n in this.legs){const[a,k,m,t,q]=this.legs[n],L=P.legs?.[n];if(!L)continue;const Y=mm(axis([0,1,0],L.yaw||0),I3),RM=mm(Y,axis(X,L.lift||0)),S=this.at(q,o[a]),ank=add(L.ball,mv(RM,sub(o[m],o[t])));
      const l1=len(sub(o[k],o[a])),l2=len(sub(o[m],o[k]));let v=sub(ank,S),D=len(v),mx=(l1+l2)*.997,A=ank;if(D>mx){this.warn=Math.max(this.warn,D-mx);A=add(S,mul(norm(v),mx));D=mx;v=sub(A,S)}
      const f=L.front?-1:1,pole=mv(Y,L.pole||[0,.15,f]),d=norm(v),c=clamp((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1),p=norm(sub(pole,mul(d,dot(pole,d)))),E=add(S,add(mul(d,l1*c),mul(p,l1*Math.sqrt(1-c*c))));
      const F=(d0,p0)=>mt(frame(d0,p0)),p0=[0,.15,f];B[a]={p:S,R:mm(frame(sub(E,S),p),F(sub(o[k],o[a]),p0))};B[k]={p:E,R:mm(frame(sub(A,E),p),F(sub(o[m],o[k]),p0))};B[m]={p:A,R:RM};B[t]={p:add(A,mv(RM,sub(o[t],o[m]))),R:mm(Y,axis(X,L.toe||0))}}
    return this}}
// aPat 19.55..20.45 carries "how far up the back" to the skin shader: below .35 the belly, above it the stripes
export const hide=(m,k,lw)=>{const g=sdfGeo(m,{lw}),p=g.attributes.aPat,b=m.pos;for(let i=0;i<p.count;i++)p.setX(i,19.55+.9*clamp(k(b[i*3],b[i*3+1],b[i*3+2])));return[g,m]};
const M4=(c,R)=>{const m=new THREE.Matrix4();if(R)m.makeBasis(...R.map(q=>new THREE.Vector3(...q)));return m.setPosition(...c)};
export const cone=(B,bone,a,b,r,col,o={})=>{const d=sub(b,a),l=len(d),y=norm(d),x=norm(cross(y,Math.abs(y[1])>.9?[0,0,1]:[0,1,0])),g=new THREE.ConeGeometry(r,l,o.n||7,1);g.translate(0,l/2,0);B.add(g,{m:M4(a,[x,y,cross(x,y)]),bone,col,lw:o.lw??.010,pat:11})};
export function rex(v={}){const S=v.s||1,hk=(v.head||1)*1.24,lk=v.leg||1,w=v.fat||1,ak=v.arm||1,col=hex(v.col||'#5c9482'),c=v.cell||1;
  const o={pelvis:[0,3.35,0],chest:[0,3.42,.9],neck1:[0,3.70,2.05],neck2:[0,4.25,2.72],head:[0,4.72,3.10],jaw:[0,4.52,3.46],tail1:[0,3.45,-.75],tail2:[0,3.46,-1.85],tail3:[0,3.46,-2.95],tail4:[0,3.46,-4.0],tail5:[0,3.46,-5.0]},par={chest:'pelvis',neck1:'chest',neck2:'neck1',head:'neck2',jaw:'head',tail1:'pelvis',tail2:'tail1',tail3:'tail2',tail4:'tail3',tail5:'tail4'},legs={};
  const h=(x,y,z)=>add(o.head,mul(sub([x,y,z],o.head),hk));o.jaw=h(...o.jaw);const EYE=.128*(v.eye||1);
  for(const s of['L','R']){const m=s==='L'?1:-1;Object.assign(o,{['thigh'+s]:[m*.52*w,3.22,.02],['shin'+s]:[m*.62*w,2.22,.74],['meta'+s]:[m*.62*w,1.28,-.28],['toe'+s]:[m*.62*w,.34,.10],['uarm'+s]:[m*.50*w,3.12,2.06],['farm'+s]:[m*(.50*w+.12*ak),3.12-.38*ak,2.06+.06*ak],['hand'+s]:[m*(.50*w+.10*ak),3.12-.56*ak,2.06+.38*ak],['eye'+s]:h(m*.335,5.02,3.80),['lid'+s]:h(m*.335,5.02,3.80)});
    Object.assign(par,{['uarm'+s]:'chest',['farm'+s]:'uarm'+s,['hand'+s]:'farm'+s,['eye'+s]:'head',['lid'+s]:'head'});legs[s]=['thigh'+s,'shin'+s,'meta'+s,'toe'+s,'pelvis']}
  const sk=new Beast(o,par,legs),A=new Actor(sk);A.S=S;A.v=v;const lw=(v.lw||.021)*Math.pow(S,.6);
  // body, neck, tail, arms and legs as one skin
  const pr=[ell('pelvis',[0,3.40,-.05],[.66*w,.80,1.08]),ell('chest',[0,3.18,1.06],[.86*w,1.00,1.26]),ell('chest',[0,3.40,1.86],[.68*w,.80,.80]),ell('chest',[0,2.76,.72],[.62*w,.56,1.12]),cap('neck1',[0,3.62,1.92],[0,4.20,2.66],.66,.54),cap('neck2',[0,4.20,2.62],[0,4.74,3.20],.54,.46)];
  const T=['pelvis','tail1','tail2','tail3','tail4','tail5'],R=[.70,.60,.47,.34,.22,.12,.04],Z=[-.1,-.75,-1.85,-2.95,-4.0,-5.0,-6.35];for(let i=1;i<6;i++)pr.push(cap(T[i],[0,3.46-(i<2?.04:0),Z[i]+.05],[0,3.46+(i===5?.05:0),Z[i+1]],R[i],R[i+1]));
  for(const s of['L','R']){const q=k=>o[k+s],m=s==='L'?1:-1;pr.push(ell('thigh'+s,add(mixv(q('thigh'),q('shin'),.36),[m*.03,0,-.04]),[.42*lk,.86*lk,.66*lk],axis(X,-.55)),cap('thigh'+s,mixv(q('thigh'),q('shin'),.3),q('shin'),.44*lk,.29*lk),cap('shin'+s,q('shin'),q('meta'),.28*lk,.150*lk),ell('shin'+s,add(mixv(q('shin'),q('meta'),.30),[0,-.02,-.10]),[.25*lk,.46,.31*lk],axis(X,.8)),cap('meta'+s,q('meta'),q('toe'),.150*lk,.155*lk));
    const t=q('toe'),y=.125;pr.push(ell('toe'+s,[t[0],.20,t[2]+.10],[.24*lk,.17,.27*lk]));for(const[a,l]of[[0,.80],[.46,.68],[-.46,.66]])pr.push(cap('toe'+s,[t[0]+Math.sin(a)*.12,y+.03,t[2]+.18],[t[0]+Math.sin(a)*l,y-.02,t[2]+.10+Math.cos(a)*l],.135*lk,.095*lk));pr.push(cap('meta'+s,[t[0]-m*.10,.42,t[2]-.10],[t[0]-m*.16,.26,t[2]-.26],.07,.05));
    pr.push(cap('uarm'+s,q('uarm'),q('farm'),.135,.095),cap('farm'+s,q('farm'),q('hand'),.095,.065),cap('hand'+s,q('hand'),add(q('hand'),[m*.05,-.07,.17]),.055,.035),cap('hand'+s,q('hand'),add(q('hand'),[-m*.05,-.09,.15]),.055,.035))}
  const line=z=>z<-.6?3.40-.10*clamp((-z-.6)/4):z<2.2?3.02+.05*z:3.25+(z-2.2)*.95;// where the belly starts
  const up=(x,y,z)=>.35+(y-line(z)+.06*Math.sin(z*5))*(z<-.6?1.4:.72);
    A.part(...hide(mesh(pr,{k:.05,cell:.050*c,wk:.10,pad:.2,color:()=>col}),(x,y,z)=>{const n=ss(-1.0,-.45,z)*(1-ss(.95,1.35,z-.25*(y-2.6)))*ss(.36,.56,Math.abs(x)/w),l=y<2.35?.60:up(x,y,z);return mix(l,Math.max(l,.60),y<2.35?1:n)},lw));
  // skull and lower jaw; the lips follow one line, so the mouth closes
  const lip=(z)=>{const u=(z-o.head[2])/hk;return h(0,4.60+.045*Math.sin(u*3.1)-.02*u,0)[1]},sc=p=>{if(p.t==='cap')return{...p,a:h(...p.a),b:h(...p.b),ra:p.ra*hk,rb:p.rb*hk};return p.t==='ell'?{...p,c:h(...p.c),r:mul(p.r,hk)}:{...p,c:h(...p.c),h:mul(p.h,hk),rd:p.rd*hk}};
  const sn=v.snout||1,GUM=hex('#7c2f3e'),GUM2=hex('#a4485a'),sk1=[ell('head',[0,4.84,3.46],[.44,.42,.52]),box('head',[0,4.79,4.18],[.265,.235,.66*sn],.17),ell('head',[0,4.80,4.72+.3*(sn-1)],[.25,.22,.24]),cap('head',[0,5.03,3.7],[0,4.95,4.6],.13,.10)];
  for(const m of[1,-1])sk1.push(ell('head',[m*.30,4.72,3.58],[.17,.27,.36]),cap('head',[m*.285,5.17,3.62],[m*.23,5.12,4.02],.105,.075),cap('head',[m*.17,4.99,4.70],[m*.15,4.97,4.80],.055,.045));
  const top=(x,y,z)=>.35+((y-o.head[1])/hk+.08)*1.6;
  A.part(...hide(mesh(sk1.map(sc),{k:.035*hk,cell:.027*c*hk,wk:.06,pad:.1,cut:(x,y,z,d)=>Math.max(d,z>o.jaw[2]-.10*hk?lip(z)-y:-9),color:(x,y,z)=>z>o.jaw[2]-.06*hk&&y<lip(z)+.02*hk?GUM:col}),(x,y,z)=>z>o.jaw[2]-.06*hk&&y<lip(z)+.02*hk?1:Math.max(.36,top(x,y,z)),lw*.9));
  const jw=[box('jaw',[0,4.47,4.06],[.235,.135,.70*sn],.11),ell('jaw',[0,4.45,4.62+.3*(sn-1)],[.215,.135,.24]),cap('jaw',[.24,4.52,3.46],[.20,4.47,3.9],.15,.12),cap('jaw',[-.24,4.52,3.46],[-.20,4.47,3.9],.15,.12)];
  A.part(...hide(mesh(jw.map(sc),{k:.03*hk,cell:.027*c*hk,pad:.1,cut:(x,y,z,d)=>Math.max(d,y-lip(z)+.012*hk),color:(x,y,z)=>y>lip(z)-.035*hk?GUM:col}),(x,y,z)=>y>lip(z)-.035*hk?1:.30+((y-h(0,4.44,0)[1])/hk)*1.2,lw*.9));
  A.part(...(m=>[sdfGeo(m,{lw:lw*.5}),m])(mesh([sc(ell('jaw',[0,4.575,4.02],[.135,.05,.46])),sc(ell('jaw',[0,4.60,4.40],[.11,.045,.20]))],{k:.02,cell:.022*hk,color:()=>GUM2})));
  // teeth, claws, eyes, the sprout of quills he will recognise
  const B=new Batch(),r=rng(v.seed||5),IV=hex('#f6eedb'),CL=hex('#3a3440'),miss=v.miss||[];let id=0;
  for(const m of[1,-1]){for(let i=0;i<10;i++){const u=i/9,z=3.80+u*1.02*sn,x=m*(.235-.11*u*u*u),L=(.10+.13*Math.sin(Math.min(1,u*1.5+.25)*3.1)*(.75+.5*r()))*(i%2?.72:1);if(!miss.includes(id++))cone(B,'head',[h(x,0,0)[0],lip(h(0,0,z)[2])+.03*hk,h(0,0,z)[2]],[h(x*.97,0,0)[0],lip(h(0,0,z)[2])-L*hk,h(0,0,z-.03)[2]],.040*hk,IV,{lw:lw*.35})}
    for(let i=0;i<9;i++){const u=i/8,z=3.86+u*.88*sn,x=m*(.195-.10*u*u*u),L=(.08+.07*r())*(i%2?.7:1);cone(B,'jaw',[h(x,0,0)[0],lip(h(0,0,z)[2])-.05*hk,h(0,0,z)[2]],[h(x*1.04,0,0)[0],lip(h(0,0,z)[2])+L*hk,h(0,0,z)[2]],.034*hk,IV,{lw:lw*.35})}}
  for(const x of[-.055,.055])cone(B,'head',[x*hk,lip(h(0,0,4.88)[2])+.03*hk,h(0,0,4.86+.3*(sn-1))[2]],[x*hk,lip(h(0,0,4.88)[2])-.10*hk,h(0,0,4.85+.3*(sn-1))[2]],.034*hk,IV,{lw:lw*.35});
  for(const s of['L','R']){const m=s==='L'?1:-1,t=o['toe'+s];for(const[a,l]of[[0,.80],[.46,.68],[-.46,.66]]){const e=[t[0]+Math.sin(a)*(l+.02),.13,t[2]+.10+Math.cos(a)*(l+.02)];cone(B,'toe'+s,e,add(e,[Math.sin(a)*.22,-.10,Math.cos(a)*.22]),.075*lk,CL,{lw:lw*.5})}cone(B,'meta'+s,[t[0]-m*.16,.27,t[2]-.25],[t[0]-m*.20,.12,t[2]-.38],.045,CL,{lw:lw*.4});
    const H=o['hand'+s];for(const k of[1,-1])cone(B,'hand'+s,add(H,[m*k*.05,-.07-.01*(k<0),.16]),add(H,[m*k*.06,-.17-.08*(ak-1),.24+.10*(ak-1)]),.032*Math.sqrt(ak),CL,{lw:lw*.35});
    if(v.sickle)cone(B,'toe'+s,[t[0]-m*.13,.30,t[2]+.30],[t[0]-m*.14,.52,t[2]+.62],.085,CL,{lw:lw*.5});if(v.plume){const pc=hex(v.plume),pf=(bone,p,d,L,wd,c)=>{const y=norm(d),x=norm(cross(y,[.01,1,0])),g=new THREE.SphereGeometry(1,12,8);g.scale(wd,L*.5,wd*.28);B.add(g,{m:M4(add(p,mul(y,L*.5)),[x,y,cross(x,y)]),bone,col:c||pc,pat:11,lw:lw*.55})};const a=o['uarm'+s],b=o['farm'+s];for(let i=0;i<6;i++)pf('farm'+s,mixv(b,H,i/5),[m*(.35-.05*i),-.10-.05*i,-1],.50+.42*Math.sin((i+1)/7*3.1),.085,i%2?mul(pc,.78):pc);for(let i=0;i<3;i++)pf('uarm'+s,mixv(a,b,.3+i*.3),[m*.3,-.05,-1],.40,.08);
      for(let i=0;i<3;i++)pf('tail5',[0,3.47,-5.5-.28*i],[m*(.75-.12*i),.02,-1],.62,.10,i%2?mul(pc,.78):pc);for(let i=0;i<4;i++)pf('head',h(m*.05*i,5.12-.03*i,3.30+.05*i),[m*(.10+.16*i),.75-.18*i,-.8],.42*hk,.07*hk,i%2?mul(pc,.78):pc)}
    // eye: amber ball, tall pupil, light; the lid is a cap that turns over it
    const E=o['eye'+s],r0=EYE*hk,out=norm([m*.86,.10,.50]),blind=v.blind===s,at=(d,k)=>add(E,mul(norm(d),r0*k));
    B.add(new THREE.SphereGeometry(r0,26,18),{m:M4(E),bone:'eye'+s,col:hex(blind?'#b9b2c0':v.iris||'#f2b632'),pat:5,lw:lw*.5});
    const fr=(d)=>{const z=norm(d),x=norm(cross([0,1,0],z));return[x,cross(z,x),z]};
    if(!blind){const g=new THREE.SphereGeometry(r0*1.02,20,14,0,6.3,0,.62);g.rotateX(Math.PI/2);g.scale(v.pupil||.62,1,1);B.add(g,{m:M4(E,fr(out)),bone:'eye'+s,col:hex('#14111c'),pat:5,lw:0});
      const q=add(out,mul([0,1,0],.42)),g2=new THREE.SphereGeometry(r0*1.035,12,8,0,6.3,0,.24);g2.rotateX(Math.PI/2);B.add(g2,{m:M4(E,fr(add(q,[0,0,.16]))),bone:'eye'+s,col:[1,1,1],pat:5,lw:0})}
    const lg=new THREE.SphereGeometry(r0*1.12,26,12,0,6.3,0,1.62);B.add(lg,{m:M4(E,fr(out)),bone:'lid'+s,col:v.lid?hex(v.lid):mul(col,.82),pat:11,lw:lw*.6})}
  for(const m of[1,-1]){const n=norm([m*.62,.52,.42]),x=norm(cross([0,1,0],n)),g=new THREE.SphereGeometry(1,14,10);g.scale(.050*hk,.030*hk,.022*hk);B.add(g,{m:M4(h(m*.185,4.985,4.845+.25*(sn-1)),[x,cross(n,x),n]),bone:'head',col:mul(col,.28),pat:5,lw:0})}
  if(v.scar){const m=v.blind==='L'?1:-1;for(let i=0;i<3;i++)cone(B,'head',h(m*(.40-.03*i),5.24-.02*i,3.66+.10*i),h(m*(.42-.02*i),4.70,3.78+.10*i),.016*hk,hex('#d9a59c'),{lw:0})}
  if(v.quill!==0){const q=v.quill||1;for(const[a,l]of[[-.55,.34],[.50,.42]]){const p=h(0,5.18,3.34),d=[Math.sin(a)*l*q,Math.cos(a)*l*q,-.14*q],g=new THREE.SphereGeometry(1,14,10);const y=norm(d),x=norm(cross(y,[0,0,1]));g.scale(.075*hk*q,len(d)*.55*hk,.045*hk*q);B.add(g,{m:M4(add(p,mul(d,.55*hk)),[x,y,cross(x,y)]),bone:'head',col:INKC,pat:11,lw:lw*.5})}}
  const k=B.sk();A.part(k.geo,k.m);A.g.scale.setScalar(S);return A}
// ---------------------------------------------------------------- posing
// q: p [x,z], y (drop of the hips), yaw, pitch, roll, neck, head, turn, tilt, jaw, lid, look, tail (side), tailUp, wag, arms, legs {L:{ball,lift,toe}}; all in metres of the animal
export function posed(A,q={}){const o=A.sk.o,S=A.S,Y=axis([0,1,0],q.yaw||0),R=mm(Y,mm(axis(X,q.pitch||0),axis([0,0,1],q.roll||0))),p=q.p||[0,0],P0=[p[0]/S,0,p[1]/S],up=(q.y||0)+(q.h||0)/S,wd=v=>add(P0,mv(Y,v)),rx=a=>axis(X,a),ry=a=>axis([0,1,0],a),rz=a=>axis([0,0,1],a),n=q.neck||0,hd=q.head||0,tn=q.turn||0,tl=q.tilt||0,ts=q.tail||0,tu=q.tailUp||0;
  const tb=(i)=>mm(ry(ts*.30+(q.wag||0)*Math.sin((q.ph||0)-i*.75)),rx(tu*.22)),lid=clamp(q.lid??.18,0,1),rot={chest:mm(ry(tn*.12),rx(q.chest||0)),neck1:mm(ry(tn*.30),rx(n*.6)),neck2:mm(ry(tn*.30),rx(n*.4)),head:mm(mm(ry(tn*.35),rx(hd-n-(q.chest||0)-(q.level===0?0:q.pitch||0))),rz(tl)),jaw:rx((q.jaw||0)*.78),tail1:tb(0),tail2:tb(1),tail3:tb(2),tail4:tb(3),tail5:tb(4)};
  for(const s of['L','R']){const m=s==='L'?1:-1,a=q.arms||0,lk=q.look||[0,0];rot['uarm'+s]=rx(-a);rot['farm'+s]=rx(-a*.6);rot['lid'+s]=rx(-1.15+lid*1.75);rot['lid'+s]=mm(rz(m*(q.brow||0)),mm(axis([0,1,0],m*1.04),mm(rx(-1.0+lid*1.55),axis([0,1,0],-m*1.04))));rot['eye'+s]=mm(ry(lk[0]*.7),rx(-lk[1]*.6))}
  const legs={};for(const s of['L','R']){const b=q.legs?.[s]||{},t=o['toe'+s],B=b.world?mul(b.world,1/S):wd(b.ball?[t[0]+(b.ball[0]||0),t[1]+(b.ball[1]||0)+up*0,b.ball[2]||0]:[t[0],t[1],t[2]]);legs[s]={ball:B,yaw:(q.yaw||0)+(b.yaw||0),lift:b.lift||0,toe:b.toe||0}}
  const c=[0,o.pelvis[1]+up,0];A.sk.solve({p:add(P0,mv(Y,c)),R,rot,legs});A.update();A.g.visible=true;return A}
// stride: ph 0..1; both feet in metres of the animal; f = 1 run, 0 walk
export function gait(ph,len_=2.6,h=.75,f=0){const leg=u=>{u=((u%1)+1)%1;const st=f?.36:.60;if(u<st){const k=u/st;return{ball:[0,0,len_*(.5-k)+.1],lift:ss(.55,1,k)*.75,toe:0}}const k=(u-st)/(1-st);return{ball:[0,h*Math.sin(Math.PI*Math.min(1,k*1.08)),mix(-.5,.5,ss(0,1,k))*len_+.1],lift:mix(.95,-.25,ss(.1,1,k)),toe:mix(.9,-.15,ss(0,.8,k))}};return{legs:{L:leg(ph),R:leg(ph+.5)},y:(f?-.28:-.16)+(f?.12:.06)*Math.cos(ph*4*Math.PI+(f?2.4:0)),roll:.05*Math.sin(ph*2*Math.PI),tail:.35*Math.sin(ph*2*Math.PI),ph:ph*6.283}}
export const REX={mum:{col:'#4f9384',lid:'#d98f78',eye:1.08,seed:5},croc:{s:.62,head:1.12,leg:.95,col:'#5a8f56',iris:'#f0c640',eye:1.2,seed:9,cell:1.1},miette:{s:.40,head:1.30,leg:.88,col:'#7fb0a0',iris:'#f5cf57',eye:1.55,pupil:.85,seed:12,snout:.86,cell:1.2},borgne:{s:1.16,head:1.08,fat:1.12,leg:1.08,col:'#5a4a63',iris:'#e8492f',pupil:.34,lid:'#3a2f45',blind:'R',scar:1,quill:0,seed:21,miss:[3,14]}};
