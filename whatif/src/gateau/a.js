// 0 - 11.6 s : he runs in with the cake, a fighter with a blade, the glass wall, three guns, the corridor
import {Z,PP,GT,CK,HL,MR,RR_,KEY,ACT,N,ATT,HIT,BO,BOF,COLD,SM,POING,LT,ARME,FEU,RAF,INS,ETIN,PF,PL,CLK,SI,rn,RT,XY,dirY,lef,fr,SAB,LAME,SIL,TETE,HALL,PH,RN} from './kit.js';
import {way,add,sub,mul,norm,mix,mixv,clamp,ss,euler,hand,A,B,w,W,U,S_,PR,LUM,lampe,PI,K,E,fx,crack,now,G,LM,prop,br,mv,rain,MOOD,set,at,M,path} from './kit.js';
const H2=PI/2,lin=u=>u,FUM={...MOOD.froid,dust:[.72,.76,.86]},FUMF={...MOOD.froidF,dust:[.78,.82,.92]};
// ---- poses of the giant, in lengths of his own arms and legs
const O5=[.35,.4,.4,.45,.3];
export const TP={air:{hk:.86,lean:.10,lL:[.34,.30,.2,.06],lR:[.05,.16,.6,.06],aL:{w:[.45,.62,.30],f:[.2,.9,.4],a:[-.8,.2,.3],curl:G,pole:[.9,.1,-.3]},aR:{w:[.45,.62,.30],f:[.2,.9,.4],a:[-.8,.2,.3],curl:G,pole:[.9,.1,-.3]},head:[0,.35,0]},
 land:{hk:.50,lean:.72,lL:[.40,0,0,.20],lR:[-.30,.04,.5,.20],aL:{w:[.42,-.62,.45],f:[.2,-.6,.7],a:[-.4,.6,.2],curl:G,pole:[.9,.1,-.4]},aR:{w:[.42,-.62,.45],f:[.2,-.6,.7],a:[-.4,.6,.2],curl:G,pole:[.9,.1,-.4]},head:[0,.10,0]},
 wind:{hk:.84,lean:-.12,twist:-.95,hz:-.12,lL:[.44,0,0,.12],lR:[-.42,0,.1,.12],aL:{w:[-.05,.05,.86],f:[0,.2,1],a:[-.3,.9,0],curl:O5,pole:[.8,-.5,-.2]},aR:{w:[.42,.66,-.46],f:[.0,.9,-.2],a:[-.4,.2,.7],curl:G,pole:[.8,.2,-.6]},head:[.2,.30,0]},
 hit:{hk:.78,lean:.46,twist:.62,hz:.12,lL:[.50,0,0,.14],lR:[-.52,.04,.5,.12],aL:{w:[.45,-.35,-.25],f:[.2,.1,.8],a:[-.3,.8,.2],curl:G,pole:[.7,-.2,-1]},aR:{w:[-.2,-.1,.95],f:[0,-.3,1],a:[0,1,.2],curl:G,pole:[.7,.4,-.3]},head:[-.1,.28,0]},
 knee:{hk:.42,lean:.42,twist:.30,hz:.05,lL:[.50,0,0,.12],lR:[-.45,.04,1.2,.10],aL:{w:[.30,-.55,.50],f:[.1,-.4,.9],a:[-.5,.6,.1],curl:O5,pole:[.8,-.2,-.6]},aR:{w:[-.1,.1,.9],f:[0,.2,1],a:[0,1,-.1],curl:O5},head:[.1,.05,.12]},
 mou:{hk:.90,lean:.28,lL:[-.20,.05,.7,.06],lR:[-.34,.02,.8,.06],aL:{w:[.24,-.88,.18],f:[.05,-1,.2],a:[-.2,.2,1],curl:O5},aR:{w:[.24,-.88,.18],f:[.05,-1,.2],a:[-.2,.2,1],curl:O5},head:[.1,.55,.15]},
 vol:{hk:.86,lean:-.35,lL:[.42,.20,-.3,.12],lR:[.10,.10,.3,.14],aL:{w:[.80,.30,.30],f:[.8,.4,.3],a:[0,.6,-.8],curl:O5,pole:[.3,-.5,-.8]},aR:{w:[.80,.20,.35],f:[.8,.2,.5],a:[0,.6,-.8],curl:O5,pole:[.3,-.5,-.8]},head:[0,-.35,0]},
 plat:{hk:.96,lean:-.04,lL:[.10,.02,-.2,.18],lR:[-.02,.06,.2,.20],aL:{w:[.85,-.20,-.10],f:[1,-.1,0],a:[0,.2,-1],curl:O5,pole:[.2,.2,-1]},aR:{w:[.80,.35,-.10],f:[.9,.4,0],a:[0,.2,-1],curl:O5,pole:[.2,.2,-1]},head:[.25,-.05,.1]}};
export const VO=(j=0,t=0)=>({hk:.84,lean:-.30+.1*j,lL:[.42,.24,-.3,.05],lR:[.05,.12,.4,.06],aL:{w:[.62,.42+.1*Math.sin(t*9+j),.30],f:[.7,.6,.2],a:[-.2,.3,-.9],curl:O5,pole:[.4,-.6,-.6]},aR:{w:[.66,.10-.1*Math.sin(t*8+j),.35],f:[.8,.2,.4],a:[-.2,.3,-.9],curl:O5,pole:[.4,-.6,-.6]},head:[.1,-.25,.15]});
const OUV=[.15,.12,.12,.15,.2],GR=[.95,.9,.9,.95,.75];
const blink_=(l,...T)=>{let b=0;for(const a of T)if(Math.abs(l-a)<.05)b=1;return b};
const YZ=a=>[0,Math.sin(a),-Math.cos(a)];// a direction for somebody who looks to -z: 0 = straight ahead, PI/2 = up
// ---- poses of the blade fighter, in lengths of the arms and legs
const LP={tombe:{hk:.80,lean:.20,lL:[.30,.22,.1,.10],lR:[.10,.10,.5,.10],head:[0,.20,0]},
 pose:{hk:.80,lean:.34,lL:[.44,0,0,.14],lR:[-.34,.02,.35,.14],aL:{w:[.55,-.25,.10],f:[.8,.1,.3],a:[0,.6,-.8],curl:OUV,pole:[.3,-.2,-1]},head:[0,-.10,0]},
 leve:{hk:.90,lean:-.16,twist:-.30,lL:[.40,.04,-.1,.10],lR:[-.36,0,.3,.10],aL:{w:[.45,.10,.45],f:[.4,.4,.8],a:[0,.8,-.4],curl:OUV,pole:[.6,-.5,-.4]},head:[0,.10,0]},
 fend:{hk:.62,lean:1.18,twist:.42,hz:.28,lL:[.80,0,0,.08],lR:[-.86,.10,.95,.08],aL:{w:[.60,.20,-.50],f:[.7,.4,-.5],a:[0,.6,.7],curl:OUV,pole:[.2,.3,-1]},head:[0,-.62,0]},
 pousse:{hk:.70,hz:-.10,lean:.36,twist:.20,lL:[.66,.0,-.35,.12],lR:[.30,.0,-.25,.14],aL:{w:[.62,.10,.35],f:[.7,.4,.4],a:[0,.5,-.8],curl:OUV,pole:[.4,.2,-.9]},head:[0,-.62,0]},
 pend:{hk:.66,lean:.62,hz:-.05,lL:[.06,.0,.02,.08],lR:[-.26,.13,.80,.10],aL:{w:[.18,-.92,.16],f:[.02,-1,.1],a:[-.2,.1,1],curl:[.4,.4,.45,.5,.3],pole:[.6,.1,-1]},head:[.12,.42,.10]},
 plat:{hk:.96,lean:-.06,lL:[.10,.04,-.2,.20],lR:[-.04,.07,.2,.24],aL:{w:[.85,.25,-.05],f:[.9,.3,0],a:[0,.2,-1],curl:OUV,pole:[.2,.2,-1]},aR:{w:[.80,.35,-.10],f:[.9,.4,0],a:[0,.2,-1],curl:OUV,pole:[.2,.2,-1]},head:[.2,-.05,.1]}};
// ================================================================ 1. one take: he runs at us, the camera flies back through the red gate, a blade comes out of the dark, one hand is enough
const V0=6.6,ZA=-37.4,TB_=1.50,ZG=-28.2;
const zH=t=>t<TB_?ZA+V0*t:t<1.93?ZA+V0*TB_+1.35*(1-Math.pow(1-(t-TB_)/.43,2)):(q=>ZA+V0*TB_+1.35+(q<.2?25*q*q*1.0:1.0+10*(q-.2)))(t-1.93);
{const TF=1.74,TK=1.99;const HP={bas:{hk:.40,hz:-.10,lean:1.02,twist:.50,lL:[.52,0,0,.14],lR:[-.62,.05,.9,.10],head:[-.10,-.74,.06]},prend:{hk:.66,lean:.46,twist:.50,hz:.06,lL:[.50,0,0,.08],lR:[-.56,.05,.75,.06],head:[-.22,-.30,.06]}};
const FZ=-24.35,FX=.62;// where the fighter waits
const zF=t=>t<1.42?FZ:mix(FZ,zH(1.80)+1.72,K((t-1.42)/.30));
SI('sprint',3.0,null,'froid',{shake:[[TF,1.5],[TK,.8]],shakeC:.30,shQ:7.5,shC:null,dof:.42,go(t,l){HALL();PR('portique',S_.portique,[0,0,ZG],null,1,0);const z=zH(l),run=l<TB_,pu=ss(TK-.02,TK+.14,l),ph=.05+PH('zi','sprint',V0*l)/1.10;
  // the hero
  const dodge=.20*ss(1.40,1.66,l)*(1-ss(1.9,2.1,l)),p=[dodge,0,z];const rn_=A.run(ph,{g:'sprint',lean:.14,head:[0,-.02,0]}),rp=A.run(.62+PH('zi','charge',7.8*Math.max(0,l-1.93)),{g:'charge',lean:.60,twist:.45,hk:.84,head:[-.30,-.36,.06]});
  let pose=l<1.46?rn_:l<1.93?B(rn_,HP.bas,ss(1.46,1.64,l)):l<2.07?B(HP.bas,HP.prend,ss(1.88,TK,l)):B(HP.prend,rp,ss(2.04,2.20,l));
  const ck0=CK(p,0,{h:1.12+.02*Math.sin(l*31),f:.40,l:.36}),ck1=add(p,[.62,1.06,-.10]),ck2=add(p,[.42,1.30,-.52]);const c=mixv(mixv(ck0,ck1,ss(1.44,1.62,l)),ck2,ss(1.92,2.12,l)),cy=mix(mix(0,.6,ss(1.44,1.62,l)),1.9,ss(1.92,2.12,l));
  // his right hand: on the floor, then on the mask
  const sol=[-.34+dodge,.05,zH(1.62)+.36],mq=add(p,[-.30+.0*l,mix(1.30,1.44,pu)+.02*Math.sin(l*40)*pu,mix(.80,.78,pu)]);
  const pins=[['L',HL(c,cy)]];if(l>1.50&&l<1.96)pins.push(['R',hand('R',sol,[-.25,-.1,1],[0,-1,0],[.1,.08,.08,.1,.1],[-.8,.3,-.6]),ss(1.50,1.62,l)*(1-ss(1.86,1.95,l))]);if(l>1.88)pins.push(['R',hand('R',mq,[.10,.72,.62],[.12,-.35,.94],GR,[-.7,-.6,-.2]),ss(1.88,TK,l)]);
  PP('zi',{...pose,p,yaw:0},l>1.70&&l<1.98?BOF(-.10,.04,{lid:.36}):BO,pins,{blink:l>.62&&l<.72?1:0});GT(c,{yaw:.4,lean:-1.25-.25*Math.sin(l*27),k:1.45,halo:.42,ha:.7,lamp:.8});
  // the fighter
  if(l>.90){const y=2.3*(1-Math.pow(clamp((l-.86)/.18),1.6)),F=[FX*(1-ss(1.42,1.68,l)*.62),0,zF(l)];
   if(l<TK){const th=l<1.56?N([[1.30,2.35],[1.56,2.55]],l):mix(2.55,-.66,Math.pow(clamp((l-1.56)/(TF-1.56)),1.6)),dr=ss(1.05,1.22,l),up=ss(1.26,1.42,l),st=ss(1.56,1.70,l);
    const sh=mixv([F[0]+.16,1.72+.02,F[2]-.10],[F[0]-.02,1.20,F[2]-.98],st),g1=add(F,mixv([-.12,1.02,-.30],[.50,1.30,-.48],dr)),d1=norm(mixv([-.5,-.6,.75],[-1,.26,-.10],dr)),g2=add(sh,mul(YZ(mix(th,th+.25,.5)),.62)),d2=add(YZ(th),[-.16,0,0]),g=add(mixv(g1,g2,up),[0,Math.max(0,y),0]),d=norm(mixv(d1,d2,up)),e=norm(mixv([0,-1,-.2],[0,-Math.cos(th),-Math.sin(th)],up));
    const pz=KEY([[1.00,LP.tombe],[1.06,LP.pose,'out'],[1.26,LP.pose],[1.42,LP.leve,'s'],[1.56,LP.leve],[1.71,LP.fend,'in'],[1.90,LP.fend]],l);PP('lame',{...pz,p:F,yaw:PI,y},null,[SAB(g,d,e,[.8,-.4,.3])]);
    if(l>1.55&&l<1.86)INS('traits',S_.traits,SIL(Math.min(l,TF),(q,r)=>{const h=mix(2.55,-.66,Math.pow(clamp((q-1.56)/(TF-1.56)),1.6)),s_=ss(1.56,1.70,q),S0=mixv([F[0]+.16,1.72,zF(q)-.10],[F[0]-.02,1.20,zF(q)-.98],s_);return add(add(S0,mul(YZ(h+.12),.62)),mul(norm(add(YZ(h),[-.16,0,0])),LAME*r))},{n:30,dt:1/200,r:[.55,.75,.9,1],k:1.5*(1-ss(TF,1.85,l))}));
    const gl=l-1.20;if(gl>0&&gl<.17)FEU(1,add(g,mul(d,.62)),.42*Math.sin(PI*gl/.17),.4+l*2)}
   else{const tr=add(p,[-.42,.52,.28]),d=norm([-.10,-.40,-1.15]);TETE('lame',{...LP.pousse,lean:.36+.05*Math.sin(l*31),yaw:PI,p:[0,0,z+1.4],rx:-.38},add(mq,[.10,.03,.10]),[0,.07,.08],[SAB(tr,d,[-.2,-1,.4],[.5,.5,.6])]);const tip=add(tr,mul(d,LAME-.02));ETIN(l,[...Array(5)].map((_,i)=>{const a=Math.floor(l*30)/30-i*.034;return[a,[tip[0],.04,zH(a)-1.16],[-.35,.85,-.9],11,7.5,.95]}))}}
  if(l<TK)ETIN(l,[[TF,[-.40,.05,zH(1.80)-.52],[-.3,1,-.6],34,7.5,1.1],[TF+.05,[-.40,.05,zH(1.80)-.52],[-.2,1,-.9],20,6]]);
  if(l<TK)crack(0,-.40,zH(1.80)-.55,.95*ss(TF-.01,TF+.04,l));else crack(0,0,0,0);
  const FL=[];for(let i=0;i<9;i++){const a=.2075+i*.2305;if(l>a&&l<a+.7&&a<1.5)FL.push(PF(a,[(i%2?.06:-.06),.02,zH(a)],{n:8,r:.6,r0:.08,s:.10,h:.3,life:.6,seed:i+3}))}
  FL.push(PF(1.04,[FX,.02,FZ],{n:16,r:1.0,r0:.2,s:.12,h:.25,life:.7}),PF(TF,[-.3,.03,zH(1.80)-.5],{n:22,r:1.1,r0:.1,s:.17,h:.6,life:.8}),PL(TF,[-.35,0,zH(1.80)-.5],{n:16,v:2.4,up:3.0,s:.07}));for(let i=0;i<9;i++){const a=2.02+i*.11;FL.push(PF(a,[-.05,.03,zH(a)+.55],{n:9,r:.7,r0:.15,s:.13,h:.35,life:.7,seed:i+30}))}fx(l,FL);
  rain(t,[0,1.2,z+3],{n:150,box:9,wind:[.6,-1.2],v:9,len:.20})},
 cam:way([0,l=>[-.34,1.18,zH(l)+3.55],l=>[.12,1.18,zH(l)],36,.015,lin],[.42,l=>[-.36,1.02,zH(l)+4.9],l=>[.10,1.16,zH(l)],35,-.01,u=>u*u*(1.6-.6*u)],[1.0,l=>[-.42,.70,mix(zH(1.0)+9.0,-21.9,.5)],l=>[.28,1.18,zH(l)],35,.0],[1.26,[-.62,.62,-21.7],l=>[.42,1.18,zH(l)],33,.02,lin],[1.52,[-3.0,.78,-23.1],l=>[.35,1.12,zH(l)+.8],26,.03,u=>u*u*(3-2*u)],[1.72,l=>[-4.3,.84,zH(l)+1.0],l=>[0,1.06,zH(l)+.78],26,.0],[1.98,l=>[-4.2,.90,zH(l)+.75],l=>[0,1.04,zH(l)+.62],28,-.02],[2.45,l=>[-3.75,.86,zH(l)+.35],l=>[0,1.02,zH(l)+.42],31,.02,lin],[3.0,l=>[-1.95,1.46,zH(l)+.42],l=>[-.05,1.50,zH(l)+.36],38,.0,u=>u*u*(3-2*u)])})}
// ================================================================ 2. from inside: they come through the glass wall
{const T0=3.0,TI=3/30,zp=l=>l<TI?-14.55-9.5*(TI-l):-14.55+(1-Math.exp(-(l-TI)*2.2))/2.2*8.2;SI('vitre',fr(3.5667),null,'froid',{shake:[[T0+TI,2.2]],impact:[[T0+TI,[0,1.5,-14],2]],shC:[0,0,-13],shQ:6,dof:.3,go(t,l){HALL();set('couloirO');PR('vitrage',S_.vitrage,[0,0,-14],null,1,0);if(l<TI)PR('carreaux',S_.carreaux,[0,0,-14],null,1,0);const z=zp(l),e=l-TI,p=[.30,0,z-.10];
  if(e>=0&&e<.20)PR('fiss',S_.fissures,[.05,1.45,-13.9],euler(0,0,.3),1+.5*ss(0,.06,e),0);
  const mq=add(p,[-.34,1.46,.74]);Z({...A.run(.3+PH('zi','charge',z+15.4),{g:'charge',lean:.55,twist:.5,head:[.0,-.30,0]}),p,yaw:0},BO,add(p,[.44,1.42,-.20]),[['R',hand('R',mq,[.10,.72,.62],[.12,-.35,.94],GR,[-.7,-.6,-.2])]],{},{lean:-1.2,k:1.4});
  const gr=add(p,[.55,1.30,1.30]);TETE('lame',{...LP.pousse,yaw:PI,p:[0,0,z+1.4],rx:-.50-.35*ss(0,.4,e),lean:.50,aL:{w:[.75,.30,-.10],f:[.8,.5,.0],a:[0,.5,-.9],curl:OUV,pole:[.3,-.4,-.8]}},add(mq,[.10,.03,.10]),[0,.07,.08],[SAB(gr,[.55,.60+.5*e,.45],[0,-1,.6],[.8,.2,.3])]);
  if(e>0){const V=[];for(let i=0;i<300;i++){const a=rn(i)*2*PI,r=.15+1.5*Math.sqrt(rn(i,2)),x0=[Math.cos(a)*r,1.55+Math.sin(a)*Math.min(r,1.4),-14],v=[Math.cos(a)*(1.2+2.4*rn(i,3)),Math.sin(a)*2.0+2.2*rn(i,4),3.0+8.5*rn(i,5)*rn(i,8)],y=x0[1]+v[1]*e-4.9*e*e;V.push({p:[x0[0]+v[0]*e,Math.max(.03,y),x0[2]+v[2]*e],r:y<.04?[-PI/2,0,i]:[i+e*7*(rn(i,6)-.3),i*2+e*6*(rn(i,7)-.5),i],s:.05+.22*Math.pow(rn(i,9),2.2)})}INS('verres',S_.verres,V)}
  fx(l,[PF(TI,[0,1.0,-14.4],{n:90,r:2.0,r0:.6,s:.42,h:1.6,d:[0,.4,1.6],life:1.6,sp:5}),PL(TI,[0,1.6,-14],{n:50,v:2.2,up:2.8,d:[0,.4,5],s:.10,r0:1.0})])},
 cam:way([0,[.05,1.05,-9.0],[.05,1.60,-14],30,.03],[.1,[.05,1.05,-9.1],[.05,1.60,-14],30,.03],[.5667,l=>[-.10,.95,-8.6],l=>[.10,1.45,zp(l)+.8],32,-.03])})}
// ================================================================ 3. his face, very tired, and the black mask in his hand
{SI('visage',fr(4.0667),null,'froid',{dof:.55,shakeC:.25,go(t,l){HALL();set('couloirO');PR('vitrage',S_.vitrage,[0,0,-14],null,1,0);const z=-11.4+1.3*l,p=[0,0,z],mq=add(p,[-.50,1.58,.42]);const pp=MR(1.3*l,{lean:.05,twist:.12,head:[-.05,.04,.05]});
  Z({...pp,p},l<.22?BOF(-.12,-.02):BOF(-.02,-.02,{lid:.50}),CK(p,0,{h:1.30,f:.36,l:.46}),[['R',hand('R',mq,[.25,.90,.10],[-.80,-.20,.20],[.8,.75,.75,.8,.6],[-.5,-.9,-.2])]],{blink:blink_(l,.30)},{lean:-.35,k:1.35,halo:.36,ha:.6});
  TETE('lame',{hk:.6,lean:.30,p:[0,0,z],yaw:-1.2,vol:1,head:[.1,.35,.25],aL:LP.pend.aL,aR:LP.pend.aL,lL:[.1,.05,.4],lR:[-.2,.05,.7]},add(mq,[-.15,-.02,.02]),[0,.07,0]);
  const V=[];for(let i=0;i<70;i++){const e=l+.45+rn(i),a=rn(i,2);const q=((l*1.5+rn(i,3)*1.7)%1.7);V.push({p:[(rn(i)-.5)*2.6,3.2-1.5*q-2.6*q*q,z-1.6+3.0*rn(i,4)],r:[i+l*6,i*2+l*5,i],s:.03+.10*rn(i,5)*rn(i,6)})}INS('verres',S_.verres,V.filter(v=>v.p[1]>.05&&(v.p[2]<z-.5||Math.abs(v.p[0])>.55)));
  fx(l+.5,[PF(0,[0,.3,-14.6],{n:150,r:1.75,r0:.8,s:.62,h:3.0,d:[0,.4,-.6],life:3})])},cam:way([0,l=>[.02,1.56,-11.4+1.3*l+2.42],l=>[-.13,1.62,-11.4+1.3*l],46,.03],[.5,l=>[-.10,1.54,-11.4+1.3*l+2.22],l=>[-.13,1.62,-11.4+1.3*l],47,-.01,lin])})}
// ================================================================ 4. behind them the smoke comes down like snow from a mountain
{SI('fumee',fr(4.7334),null,'froid',{dof:.2,shQ:7,shC:null,go(t,l){HALL();set('couloirO');const z=-9.6+1.5*l,p=[-.45,0,z];Z({...MR(1.5*l,{lean:.06}),p},BO,CK(p,0,{h:1.12,l:.42}),[['R',hand('R',add(p,[-.66,1.40,.20]),[.1,.8,.5],[-.4,-.7,.3],GR,[-.7,-.6,-.4])]],{},{lean:-.5,k:1.4});
  TETE('lame',{...LP.pend,yaw:-.25,p:[0,0,z]},add(p,[-.80,1.46,.34]),[0,.05,-.06],[SAB(add(p,[-1.05,.52,.55]),[-.25,-.62,.75],[0,-1,-.6])]);
  const V=[];for(let i=0;i<60;i++)V.push({p:[(rn(i)-.5)*5.4,.02,-10.5+6.5*rn(i,2)],r:[-PI/2+.2*(rn(i,3)-.5),0,i*2],s:.05+.20*Math.pow(rn(i,4),2)});INS('verres',S_.verres,V);
  // two waves of smoke: high ones that roll over, low ones that run along the floor
  const S5=[],k=l/.667;for(let i=0;i<9;i++)S5.push({k:'puff',t:-.55-.02*i,p:[(rn(i)-.5)*4.4,1.2+2.6*rn(i,2)*(1-.1*k)-1.7*k,-13.4+(3.4+4.6*rn(i,3))*k*1.25],n:40,r:1.35,r0:.5,s:.62,h:1.3,life:5,sp:3,seed:i+11});fx(l,S5)},
 cam:way([0,[.95,.42,-3.9],[-.25,1.35,-9.6],27,-.05],[.667,[.80,.40,-3.7],[-.20,1.30,-8.8],28,-.03,lin])})}
// ================================================================ 5. bare feet stop. Beside them hangs the black hand. And the smoke begins to flash
{const T0=fr(4.7334);SI('pas',fr(6.6334),null,'froid',{dof:.35,shakeC:.1,shQ:4,shC:null,go(t,l){HALL();set('couloirO');const TS=.62,z=l<TS?-7.0+1.5*l:-7.0+1.5*TS,p=[.30,0,z],st=ss(TS-.14,TS+.06,l);Z({...B(MR(1.5*l+.35,{}),{...br(t),lL:[.10,0,0,.02],lR:[-.08,0,0,.02]},st),p},BO,CK(p,0),[['R',hand('R',add(p,[-.62,1.42,.20]),[.1,.8,.5],[-.4,-.7,.3],GR,[-.7,-.6,-.4])]]);
  const sw=.05*Math.sin(l*7)*Math.exp(-Math.max(0,l-TS)*1.4);TETE('lame',{...LP.pend,lean:1.20,yaw:0,p:[0,0,z],aL:{...LP.pend.aL,w:[.05,-.80,.72],f:[0,-1,.05]},head:[0,.75,0]},add(p,[-.78,1.42,.40]),[0,.05,-.06],[SAB(add(p,[-.92+sw,.50,.86]),[.06+sw,-1,.18],[0,-.2,-1],[-.6,.3,-.6])]);
  const F=Math.floor(t*30),L=[];const fi=l>1.05;if(fi)for(let j=0;j<3;j++){const on=j===1||rn(F>>1,j)<.6;if(on)LUM('fl'+j,[-1.25+1.15*j+.5*(rn(F,j+4)-.5),.62+.34*rn(F,j+7),z+.75],1.0+.5*rn(F>>1,j+9),'#ffc860',(j===1?.55:.75)*ss(1.05,1.15,l))}
  for(let i=0;i<6;i++)L.push({k:'puff',t:-1.2,p:[-2.6+1.0*i,1.20+.25*rn(i,3)+.10*Math.sin(l*1.3+i),z-1.2-1.4*rn(i)],n:32,r:.95,r0:.4,s:.46,h:.50,life:9,sp:3,seed:i+31});for(let i=0;i<7;i++)L.push({k:'puff',t:-1.2,p:[-1.75+.56*i+.12*Math.sin(l*1.1+i),.80+.08*rn(i,5)+.05*Math.sin(l*1.7+i*2)-.10*ss(0,1.9,l),z+.42+.15*rn(i,6)],n:32,r:.40,r0:.2,s:.17,h:.34,life:9,sp:3,seed:i+131});L.push(PF(TS-.05,[.3,.02,z+.1],{n:14,r:.7,r0:.12,s:.07,h:.15,life:.8}));fx(l,L);
  if(l>1.55){const w_=ss(1.55,1.9,l);LUM('gf',[0,1.2,z+.9],2.6,'#ffe2a0',.55*w_)}},
 cam:way([0,l=>[.30,.17,-4.75+1.1*Math.min(l,.62)],[-.10,.40,-7.0],35,-.02],[.75,[.02,.15,-3.90],[-.16,.40,-6.0],38,-.02],[1.9,[-.10,.14,-4.0],[-.17,.42,-6.0],40,0,lin])})}
// ================================================================ 6. from behind three guards: every gun is seen, every shot, and who they shoot at
const GN=['g1','g2','g3'],GP3=[[-1.38,0,3.45],[-.98,0,2.2],[1.45,0,3.3]],zB=l=>-6.6+3.4*l;
const CORPS=(n,p,o={})=>PP(n,o,null);
// he walks behind a black body that hangs from his right hand
const BOUCL=(z,l,o={})=>{const p=[o.x??.10,0,z],nuque=add(p,[-.16,1.50+.015*Math.sin(l*11),.62]),q=o.q??9;
  Z({...MR(o.d??3.4*l,{g:o.g||'jog',lean:.14,twist:.22,...(o.pose||{})}),p,yaw:0},o.fc||BO,o.ck?add(p,o.ck):CK(p,0,{h:1.08,f:.10,l:.62}),[...(o.ck?[['L',HL(add(p,o.ck),2.7)]]:[]),['R',hand('R',nuque,[.05,.75,.62],[-.10,-.45,.85],GR,[-.8,-.7,-.3])]],o.x_||{},{lean:-.45-.25*Math.sin(l*19),k:1.4,halo:.36,ha:.6});
  const gr=add(p,[-.62,.62,1.02]);const sw=.06*Math.sin(l*13);TETE('lame',{...LP.pend,yaw:.06,p:[0,0,z],lean:.62+.10*Math.sin(l*47)*Math.exp(-q*16),lL:[.06,.0,.5,.10],lR:[-.26,.02,.95,.12]},add(nuque,[.0,.05,.12]),[0,.03,-.10],[SAB(gr,[-.30+sw,-.42,.80],[0,-1,-.4],[-.7,.2,-.4])]);return p};
{const T0=fr(6.6334);SI('gardes',fr(8.1),null,'froidF',{shakeC:.30,shC:[0,0,-2],shQ:8,dof:.12,go(t,l){HALL();set('couloirO');const z=zB(l),q=RAF(l,0,9,.09);BOUCL(z,l,{q,x:.22});const TR=[],F=Math.floor(t*30);
  GN.forEach((n,i)=>{const per=[.133,.1,.1667][i],a=RAF(l,.02+.034*i,9,per),rec=Math.exp(-a*26),[,m]=ARME(n,i,GP3[i],PI+[-.12,.0,.13][i],{rec,h:[1.42,1.08,1.46][i],l:[-.12,-.12,-.10][i],pose:{lean:.16-.05*rec,...(i===1?{hk:.52,lL:[.42,0,0,.05],lR:[-.38,.05,1.1,.05]}:{})}},'dur');const k=Math.floor((l-.02-.034*i)/per),c=[.08+(rn(k,i)-.5)*.60,.80+.95*rn(k,i+3),z+1.05];
   if(a<.055)FEU(i,m,.36+.12*rn(F,i),rn(F,i+5)*3);if(a<.10){const d=sub(c,m),n_=Math.hypot(...d),w_=a<.034?2.4:a<.068?1.7:1.0;TR.push({p:c,d,s:[w_,w_,n_*(a<.034?1:a<.068?.8:.45)]})}
   if(a>.02&&a<.10)FEU(10+i,c,.22+.12*rn(k,i+8),k*1.7,1,.12)});INS('traitB',S_.traits,TR);
  // where the balls end: stars of sparks on the armour
  const E=[];GN.forEach((n,i)=>{const per=[.133,.1,.1667][i];for(let j=0;j<4;j++){const k=Math.floor((l-.02-.034*i)/per)-j;if(k>=0)E.push([.02+.034*i+k*per+.02,[.08+(rn(k,i)-.5)*.60,.80+.95*rn(k,i+3),z+1.05],[rn(k)-.5,.5,.9],9,4.5,1.5])}});ETIN(l,E);
  LUM('fond',[0,2.2,z-2.6],2.6,'#ffe3a4',.26+.18*rn(F,2));
  const L=[];for(let i=0;i<8;i++)L.push({k:'puff',t:-1.6,p:[-2.1+.6*i,.5+1.9*rn(i,2),-9.6+.9*rn(i)+1.2*l],n:44,r:1.0,r0:.4,s:.50,h:1.2,life:9,sp:3,seed:i+51});fx(l,L)},
 cam:way([0,[.02,2.02,6.4],[0,1.22,-3],31,.012],[1.4667,[.0,1.92,6.0],[0,1.18,-3],34,-.012,lin])})}
// ================================================================ 7. from the side: the balls break on the black body; then he swings it round like a hammer
{const T0=fr(8.1),TW=.78,PB=e=>.15+5*e+10.7*e*e;SI('bouclier',fr(9.7),null,'froid',{shakeC:.35,shC:null,shQ:7,dof:.35,go(t,l){HALL();set('couloirO');const z0=zB(1.4667)+.6,z=z0+1.5*Math.min(l,TW),F=Math.floor(t*30),L=[],TR=[],E=[];const per=.0667;
  if(l<TW+.10){const q=RAF(l,0,9,per);BOUCL(z,l,{x:.35,d:1.5*l,g:'pas',q,ck:[.04,1.50,-.58],fc:l>.20&&l<.66?BOF(-.16,-.02):BO,pose:{head:[-.38*ss(.12,.24,l)*(1-ss(.62,.74,l)),.02,.03]},x_:{blink:blink_(l,.40)}});
   for(let j=0;j<7;j++){const k=Math.floor(l/per)-j;if(k<0)continue;const a=l-k*per,c=[.24+(rn(k)-.5)*.55,.75+1.25*rn(k,2),z+1.16+.12*rn(k,4)],far=add(c,[(rn(k,5)-.5)*1.6,.10+.25*rn(k,6),7.5]);if(a<.075){const d=sub(c,far),n_=Math.hypot(...d);TR.push({p:c,d,s:[1.3,1.3,n_*(a<.034?1:.5)]})}if(a<.10)FEU(j,add(c,[-.05,0,.04]),(.40+.18*rn(k,7))*(1-a*5),k*1.3,1,.10);E.push([k*per,c,[-.4,.45,.8],9,4.2,.9])}}
  else{const e=l-TW-.10,ph=PB(e),p=[.0,0,z],c=add(p,[.0,1.06,0]),dr=dirY(ph);
   const g=add(c,mul(dr,.62));PP('zi',{hk:.60,lean:.10,hz:-.10,lL:[.34,0,0,.16],lR:[-.18,0,.1,.16],p,yaw:ph,head:[0,.05,0]},BO,[['R',hand('R',g,dr,[0,-1,0],GR,[-.6,-.6,.2])],['L',HL(add(c,add(mul(dr,-.52),[0,.40,0])),ph+PI*.8)]]);GT(add(c,add(mul(dr,-.52),[0,.40,0])),{yaw:ph,lean:.9*Math.cos(ph),k:1.35,halo:.36,ha:.6});
   const vo=ss(-.06,.22,e);TETE('lame',{...B(LP.pend,LP.plat,ss(0,.2,e)),lL:[mix(.22,.16,vo),mix(.70,.02,ss(-.04,.16,e)),.5,.12],lR:[mix(.02,.04,vo),mix(.60,.03,ss(-.04,.16,e)),.7,.10],p,yaw:ph,rx:mix(-.12,-PI/2+.06,vo),vol:1,aL:{w:[.75,.45,-.05],f:[.7,.7,0],a:[0,.2,-1],curl:OUV,pole:[.2,.2,-1]}},add(g,add(mul(dr,.12),[0,.04,0])),[0,.03,-.10],[SAB(add(add(p,[0,mix(.62,.90,vo),0]),add(mul(dr,mix(1.05,1.45,vo)),mul(dirY(ph+PI/2),-.62))),add(add(dr,[0,-.5*(1-vo),0]),mul(dirY(ph+PI/2),-.9*vo-.2)),mixv([0,-1,-.2],dirY(ph+PI/2),vo),[0,.6,0])]);
   TR.push(...SIL(l,(q,r_)=>{const f=PB(q-TW-.10);return add(add(p,[0,.80+.25*r_,0]),mul(dirY(f),2.0+.55*r_))},{n:26,dt:1/220,r:[0,.5,1],k:1.8}));
   for(let i=0;i<8;i++){const a=.02+i*.07;L.push({...PF(TW+.10+a,add([p[0],.03,p[2]],mul(dirY(PB(a)),1.5)),{n:12,r:.8,r0:.2,s:.13,h:.25,life:.8}),seed:i+70})}L.push(PF(TW+.12,[p[0],.03,p[2]],{n:26,r:1.5,r0:.3,s:.10,h:.12,life:.9}));
   if(e>.02)for(let j=0;j<3;j++){const k=F-j,a=j/30;if(rn(k,3)<.55){const c2=add(p,[(rn(k)-.5)*1.4,.7+.6*rn(k,2),1.0]);TR.push({p:c2,d:[.02,-.02,-1],s:[1.1,1.1,7*(j?.3:1)]})}}}
  INS('traitG',S_.traits,TR);ETIN(l,E);LUM('fond',[.4,1.9,z-2.6],2.8,'#ffe3a4',.30+.20*rn(F,2)*(l<TW?1:.3));
  for(let i=0;i<7;i++)L.push({k:'puff',t:-1.6,p:[-1.5+.65*i,.6+1.9*rn(i,2),z0-3.0-1.2*rn(i)+.5*l],n:40,r:1.0,r0:.4,s:.50,h:1.2,life:9,sp:3,seed:i+51});fx(l,L)},
 cam:(u,l)=>{const z0=zB(1.4667)+.6,k=ss(TW-.12,TW+.22,l),z=z0+1.5*Math.min(l,TW);return[[mix(-2.25,-1.95,k),mix(1.34,1.30,k),z+mix(1.62,4.35,k)],[mix(.42,.0,k),mix(1.24,1.02,k),z+mix(.66,.15,k)],mix(28,30,k),mix(.02,-.05,k)]}})}
// ================================================================ 8. straight from above: the black body flies over the floor, turns, and takes three men with it
const ZL=0,XB=l=>ZL+1.6+(l<.62?13.0*l:13.0*.62+(1-Math.exp(-(l-.62)*3.2))/3.2*8.0),AB=l=>1.2+14*Math.min(l,.62)+(1-Math.exp(-Math.max(0,l-.62)*4))/4*12;
{const T0=fr(9.7),TH=.50,G8=[[-1.25,0,8.6],[.25,0,8.0],[1.35,0,8.9]];SI('quilles',fr(10.7334),null,{...MOOD.froid,env:[1.10,1.14,1.22],fogK:.003,sun:[-.30,.86,.40]},{sh:.30,shake:[[T0+TH,1.4]],shC:[0,0,5],shD:.01,shQ:10,dof:.05,go(t,l){HALL();set('couloirH');const zb=XB(l),a=AB(l),F=Math.floor(t*30),TR=[],hz=ZL-.6+7.4*Math.max(0,l-.10)+.0,p=[-.10,0,hz];
  Z({...B({hk:.80,lean:.5,twist:.9,lL:[.5,0,0,.08],lR:[-.5,.05,.7,.08]},RR_(7.4*(l-.1)+1.2,{g:'charge',lean:.50}),ss(.02,.24,l)),p},BO,CK(p,0,{h:1.10,f:.30,l:.56}),[],{},{lean:-1.2,k:1.7,halo:.5,ha:.65});
  PP('lame',{...LP.plat,p:[.05*Math.sin(l*9),0,zb],yaw:a,rx:PI/2-.04,y:-1.02+.10*Math.sin(PI*clamp(l/.3))},null,[SAB(add([.0,.24,zb],mul(dirY(a+2.2),.95)),dirY(a+2.5),[0,-1,0],[0,.8,0])]);
  // the scratches: the point of the blade and the back of the armour
  const R_=[];for(let i=0;i<150;i++){const q0=i*.0075,q1=q0+.0085;if(q1>l)break;const tip=q=>add([0,.012,XB(q)],add(mul(dirY(AB(q)+2.2),.95),mul(dirY(AB(q)+2.5),1.30))),A0=tip(q0),B0=tip(q1);if(Math.abs(A0[0])<2.9){const d=sub(B0,A0);R_.push({p:mixv(A0,B0,.5),d,s:[.075,1,Math.hypot(...d)*1.05]})}const m0=[.08*Math.sin(q0*30)-.05,.010,XB(q0)],m1=[.08*Math.sin(q1*30)-.05,.010,XB(q1)],d2=sub(m1,m0);if(i%2===0)R_.push({p:mixv(m0,m1,.5),d:d2,s:[.13+.09*rn(i),1,Math.hypot(...d2)*2.1]})}INS('rayes',S_.rayes,R_);
  GN.forEach((n,i)=>{const h=l-TH-.03*[1,0,2][i],g=G8[i];if(h<0){const per=[.1,.0667,.133][i],q=RAF(l,.0+.03*i,9,per),rec=Math.exp(-q*26),aim=sub([0,.3,zb],g),yw=Math.atan2(aim[0],aim[2]),[,m]=ARME(n,i,g,yw,{rec,up:-.16-.3*ss(.2,.5,l),h:1.32,pose:{lean:.22}},l>.36?'choc':'dur');if(q<.05){FEU(i,add(m,[0,.12,0]),.62,rn(F,i)*3,1,.35);const c=[(rn(F,i)-.5)*.8,.35,zb+.3],d=sub(c,m);TR.push({p:c,d,s:[2.8,2.8,Math.hypot(...d)*(q<.034?1:.5)]});FEU(10+i,add(c,[0,.35,0]),.42,F,1,.12)}}
   else{const v=[[-4.6,4.6],[.8,8.2],[3.4,5.2]][i],q=(1-Math.exp(-h*2.6))/2.6,x=clamp(g[0]+v[0]*q,-2.45,2.45);PP(n,{...VO(i,l),p:[x,0,g[2]+v[1]*q],yaw:PI+[1.6,-1.0,-1.8][i]*h*2.2,rx:-1.35*ss(0,.2,h),rz:[.5,0,-.5][i]*ss(0,.3,h),y:1.0*Math.sin(PI*clamp(h/.5))-.55*ss(.3,.55,h)},'choc');const y=1.3+2.6*h-4.9*h*h;PR('fu'+i,S_.fusil,[clamp(g[0]+v[0]*q*1.35,-2.8,2.8),Math.max(.07,y),g[2]+v[1]*q*1.45],euler(h*8+i,y>.08?h*7:0,0),1.12)}});
  INS('traitH',S_.traits,TR);const L=[PF(TH,[.1,.3,8.3],{n:44,r:2.0,r0:.5,s:.17,h:.6,d:[0,0,2.4],life:.9}),PL(TH,[0,.3,8.2],{n:26,v:3,d:[0,1,4],s:.10})];for(let i=0;i<9;i++)L.push({...PF(.02+i*.06,[(rn(i)-.5)*.6,.03,XB(.02+i*.06)-.2],{n:8,r:.7,r0:.2,s:.12,h:.2,life:.6}),seed:i+90});fx(l,L);ETIN(l,[...Array(6)].map((_,i)=>{const q=Math.floor(l*30)/30-i*.034;return[q,add([0,.05,XB(Math.max(0,q))],mul(dirY(AB(Math.max(0,q))+2.4),2.0)),mul(dirY(AB(Math.max(0,q))+4),1),l<.7?7:0,5,1.1]}))},
 cam:way([0,l=>[-.06,12.6,3.7],l=>[0,0,3.7],35,.0],[TH,l=>[-.06,12.2,6.2],l=>[0,0,6.2],35,.02,u=>u],[1.0334,l=>[-.06,11.6,8.6],l=>[0,0,8.6],35,-.03,u=>1-Math.pow(1-u,2)])})}
// ================================================================ 9. low, at the other end: they try to get up, he walks between them
{const T0=fr(10.7334);SI('bout',fr(11.6334),'couloir','froid',{shake:[[T0+.12,1.0]],shC:[0,0,9.5],shQ:7,dof:.2,go(t,l){const e=l,z=5.1+2.0*l,p=[.05,0,z];Z({...MR(2.0*l+.4,{}),p},BO,CK(p,0),[],{},{lean:-.35});
  PP('lame',{...LP.plat,p:[-.15,0,9.0],yaw:2.4,rx:PI/2-.04,y:-1.06},null,[SAB([.75,.10,8.75],[.75,.02,.55],[0,-.2,1],[.3,.8,0])]);
  const k=ss(.05,.75,l),up=(a,b)=>B(a,b,k),SOLg={hk:.30,hz:-.1,lean:1.05,lL:[.10,.02,.6,.06],lR:[-.40,.05,1.1,.06],aL:{w:[.10,-.75,.55],f:[.1,-.6,.7],a:[-.8,.2,.3],curl:OUV},aR:{w:[.10,-.75,.55],f:[.1,-.6,.7],a:[-.8,.2,.3],curl:OUV},head:[0,-.20,0]},LEV={...SOLg,hk:.52,lean:.75,lL:[.42,0,0,.08],head:[0,-.35,0]};
  const f=1-ss(0,.16,l);PP('g1',{...B(VO(0,l),up(SOLg,LEV),1-f),p:[-1.75-.2*f,0,10.4],yaw:.9,rx:-.7*f,y:.35*f},'effort');PP('g3',{...B(VO(2,l),up(SOLg,LEV),1-f),p:[1.80,0,10.9],yaw:-1.9,rx:-.9*f,y:.4*f},'effort');PP('g2',{...B(VO(1,l),{hk:.22,hz:-.05,lean:-.10,lL:[.66,.02,-.3,.10],lR:[.60,0,-.2,.12],aL:{w:[.26,-.70,-.20],f:[.2,-.6,-.4],a:[-.3,.2,.9]},aR:{w:[.26,-.70,-.20],f:[.2,-.6,-.4],a:[-.3,.2,.9]},head:[.2+.2*Math.sin(l*6),.05,.1]},1-f),p:[2.35,0,8.2],yaw:-1.6,rx:-.5*f,y:.4*f},'choc');
  GN.forEach((n,i)=>PR('fu'+i,S_.fusil,[[-.95,.07,11.0],[.9,.07,10.2],[1.2,.07,11.8]][i],euler([1.1,2.4,.3][i],0,PI/2),1.12));
  crack(0,-.1,9.0,1.6);const V=[];for(let i=0;i<40;i++){const q=l+.25*rn(i,3),y=3.6*rn(i,2)+1.2-4.9*q*q*.5;V.push({p:[(rn(i)-.5)*4.4,Math.max(.03,y),7.4+3.4*rn(i,4)],r:y<.05?[-PI/2,0,i]:[i+l*6,i+l*4,i],s:.03+.10*rn(i,5)*rn(i,6)})}INS('verres',S_.verres,V);
  fx(l+.35,[PF(0,[-.1,.03,9.0],{n:34,r:2.5,r0:.9,s:.12,h:.35,life:1.4}),PF(0,[0,.3,-.5],{n:110,r:2.0,r0:.8,s:.55,h:2.6,life:3,seed:5})])},
 cam:way([0,[.42,.42,13.6],[.05,.98,7.4],25,-.04],[.9,[.25,.52,13.0],[.05,1.05,6.4],28,.02,lin])})}
