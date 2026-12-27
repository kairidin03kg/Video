// 2. Ten seconds before: the school, the hand pressed three times, the paper, the wind.
import * as K from './k.js'; import * as L from './lieux.js';
const{Q,cam,T,Z,LEN,RUE,VIVE,NINA,NINAP,CRI,NEYE,CLIP,PP,ZF,ZF2,PEUR,DOUX,ROUTE,VA,GOUTTES,INS,N,mix,mixv,clamp,ss,add,sub,mul,PR,S_,euler,hand,cue,mus,MEL,sm,out,inn,rn,CAST,DUO,AVANT,PASSANT,CLK,TALK,PAPIER,lef,dirY,PI,THREE}=K,H=PI/2,GA=.15;
const SN={lid:.22,m:.215,bend:.036,up:.016,rides:.4,hap:.1};
const SOUR={lid:.36,in:.02,up:.0,m:.095,bend:.034};
cue(0,'retour',-6);cue(.9,'pluie',-15,{end:LEN});cue(1.0,'ecole',-13,{end:24});cue(1.35,'cloche',-9);mus('tendre',1.2,24.8);
// everything goes back
Q('b1',T(1)-.12,'rue',{cam:(u,l)=>[[mix(1.4,3.4,inn(u)),mix(1.3,1.6,u),mix(1.6,2.4,u)],[mix(-.9,-.3,u),mix(1.2,1.0,u),mix(-.4,-3.0,u)],mix(30,24,u),0],go:(t,l,u)=>{const e=u*u;VIVE(mix(1.0,17,e),60-9*e,{bus:0,nina:0,go:{file:3*ss(0,.3,u)},fumee:1.4*(1-u)+.01,ca:{roule:9*e}});const p=[-.95+1.9*e*1.6,0,-.05*e];PP('nina',u<.12?NINAP():K.RN('nina','run',-3*e+3,{p,yaw:-H}),u<.12?{...CRI,...NEYE(0)}:{lid:.05,m:.1})}});
const kids=t=>{PASSANT('e1',[10.6,GA,-1.1],-H-.10,.95,t);PASSANT('e2',[11.0,GA,.5],-H+.18,1.05,t,'walk');};
Q('b2',T(2)-.15,'rue',{cam:cam([0,[11.6,2.3,.8],[17.4,4.75,-.6],33,0],[1.3,[11.9,2.35,.7],[17.4,4.8,-.6],35,0]),go:(t,l)=>{AVANT(t,{gc:[14.5,2.5,0]});CLK([17.36,5.25,-.6],euler(-H),16,32,l*1+3,2.3)}});
// out of the gate
const R0=ROUTE([[11.6,GA,-.55],[8.4,GA,-.55],[7.4,GA,-1.4],[7.0,GA,-6]],1.12);
Q('b3',T(3)-.20,'rue',{cam:cam([0,[5.9,1.55,-4.4],[10.3,1.15,-.5],26,0],[2.7,[5.7,1.5,-4.6],[8.9,1.1,-.7],28,0]),go:(t,l)=>{AVANT(t,{gc:[8,1.2,-1.5]});kids(l+.4);PP('ami',CLIP('regarde',l+1,{p:[8.55,GA,2.6],yaw:H+.5,head:[.35,.05,0]}),{lid:.15,m:.08,bend:.02});const r=R0.at(l+.5);DUO(r.p,r.yaw,r.d,{zf:SOUR,zo:{head:[.18,.05,0]},no:{head:[-.35,-.25,0]},nf:SN})}});
Q('b4',T(4)-.18,'rue',{dof:.6,cam:(u,l)=>{const r=R0.at(l+3.6);return[add(r.p,[-.95,1.22,-2.35+.15*u]),add(r.p,[.10,1.08,0]),35,0]},go:(t,l)=>{AVANT(t,{gc:[7.5,1.2,-2.5]});const r=R0.at(l+3.6);DUO(r.p,r.yaw,r.d,{zf:{...SOUR,lx:.10,ly:-.06},zo:{head:[.40,.16,-.04]},no:{head:[-.50,-.38,.05]},nf:{...SN,lx:-.25,ly:.25},zx:{blink:K.clin(l,1.0)}})}});
// the hand
const SER=(t,a,b)=>{let k=0;for(let i=0;i<3;i++)k=Math.max(k,Math.sin(PI*clamp((t-a-i*(b-a)/3)/((b-a)/3*.85))));return k};
const S1=[T(5)-.05,T(5)+1.0],S2=[T(7)+.15,Z(7)+.35];for(let i=0;i<3;i++){cue(S1[0]+i*.35,'serre',-9);cue(S2[0]+.1+i*(S2[1]-S2[0])/3,'serre2',-10)}
const pr=(t)=>({sr:SER(t,...S1),sn:SER(t,...S2)});
Q('b5',T(6)-.12,'rue',{dof:1,cam:(u,l)=>{const r=R0.at(l*.55+4.6),c=add(r.p,add(mul(lef(r.yaw),.27),[0,.80,0]));return[add(c,[mix(-.28,-.22,u),.12,-.95+.10*u]),add(c,[0,-.02,0]),mix(45,52,u),0]},go:(t,l)=>{AVANT(t,{gc:[7.3,1.2,-3]});const r=R0.at(l*.55+4.6);DUO(r.p,r.yaw,r.d,{...pr(t),zf:SOUR})}});
Q('b6',T(7)-.12,'rue',{dof:.7,cam:(u,l)=>{const r=R0.at(l*.8+5.2);return[add(r.p,[1.0,1.12,-1.55]),add(r.p,[.10,1.33,0]),38,0]},go:(t,l)=>{AVANT(t,{gc:[7.3,1.2,-4]});const r=R0.at(l*.8+5.2);DUO(r.p,r.yaw,r.d,{zf:{...SOUR,lx:.12,ly:-.10},zo:{head:[.48,.26,-.06]},no:{head:[-.2,-.1,0]},zx:{blink:K.clin(l,.5)}})}});
Q('b7',T(8)-.12,'rue',{dof:.8,cam:(u,l)=>{const r=R0.at(l*.7+5.6),c=add(r.p,add(mul(lef(r.yaw),.44),[0,.90,0]));return[add(c,[-.55,.10,-1.10+.1*u]),add(c,[-.10,-.02,0]),mix(40,45,u),0]},go:(t,l)=>{AVANT(t,{gc:[7.3,1.2,-4]});const r=R0.at(l*.7+5.6);DUO(r.p,r.yaw,r.d,{...pr(t),zf:SOUR,no:{head:[-.52,-.42,.06]},nf:{...SN,lid:.34,hap:.25,lx:-.25,ly:.25}})}});
const RB=ROUTE([[7.0,GA,-1.0],[7.0,GA,-9]],1.1);
Q('b8',T(9)-.18,'rue',{cam:(u,l)=>{const r=RB.at(l);return[add(r.p,[.35,1.25,2.9]),add(r.p,[.25,.98,0]),32,0]},go:(t,l)=>{AVANT(t,{gc:[7.2,1.2,-3],bus:0});const r=RB.at(l);DUO(r.p,r.yaw,r.d+1,{h:.80+.05*Math.sin(l*5),zf:SOUR,no:{head:[-.3,-.25,0]}})}});
// the paper behind her back
const STOP=[6.05,GA,-1.1],YS=-H;// they wait at the edge of the pavement and look at the road
const DOS=(k=1)=>['L',hand('L',[STOP[0]+.17,GA+.62,STOP[2]+.52],[.1,-.55,-.7],[-1,-.1,0],[1.0,1.1,1.15,1.2,.7],[.6,-.2,1]),k];
const ARR=(t,o={})=>DUO(STOP,YS,0,{arret:1,T:t,...o,no:{tete:.25,...(o.no||{})},zo:{tete:.4,...(o.zo||{})}});
Q('b9',T(10)-.12,'rue',{dof:.8,cam:cam([0,[7.9,1.05,.35],[6.18,.80,-.62],38,0],[2.7,[7.45,.98,.25],[6.18,.78,-.58],45,0]),go:(t,l)=>{AVANT(t,{gc:[6,1.2,-1.5]});const d=ARR(l,{zf:ZF,zo:{head:[.0,0,0]},np:[DOS()],no:{head:[-.25,-.3,0]}});PAPIER(d.ni,'L',1.5)}});
cue(T(10),'rire_petite',-16);
Q('b10',T(12)-.20,'rue',{dof:.7,cam:cam([0,[4.75,1.02,-1.35],[6.02,1.02,-.70],38,0],[1.8,[4.85,1.02,-1.28],[6.02,1.02,-.70],41,0]),go:(t,l)=>{AVANT(t,{gc:[6,1.2,-1.5]});const tk=Math.max(TALK(10,t),TALK(11,t));const d=ARR(l+2,{zf:{...SOUR,ly:-.08,lx:.1},zo:{head:[.45,.22,-.05]},np:[DOS()],no:{head:[-.48+.1*Math.sin(l*4),-.36,.08*Math.sin(l*3)]},nf:{...SN,open:.012+.055*tk,m:.20-.03*tk,lx:-.25,ly:.25,up:.03}});}});
cue(T(12)-.05,'vibre',-6,{end:Z(12)+.3});
const TEL=(p,R)=>{PR('telephone',S_.telephone,p,R,1.25);PR('telE',S_.telE,add(p,K.mv(R,[0,.012,.0095])),R,1.25)};
const PHO=[5.74,1.22,-1.28];
Q('b11',T(13)-.12,'rue',{dof:.9,cam:cam([0,[6.42,1.74,-1.82],[5.80,1.28,-1.26],40,-.05],[1.4,[6.38,1.70,-1.76],[5.80,1.28,-1.26],44,-.03]),go:(t,l)=>{AVANT(t,{gc:[5,1.2,-1.5]});const v=.004*Math.sin(l*110)*(l%.7<.45?1:0),p=add(PHO,[v,0,v]),R=euler(H+.35,-.75,0);const tr=K.mv(R,[0,0,1]);ARR(l+4,{zf:{...ZF,ly:-.12},zo:{head:[-.25,.42,0]},zp:[['R',hand('R',add(p,mul(tr,-.012)),K.mv(R,[-.55,.8,0]),tr,[.35,.40,.45,.5,.2],[-.3,-1,0]),1]]});TEL(p,R)}});
// he lets go
Q('b12',T(14)-.12,'rue',{dof:1,cam:cam([0,[5.0,.98,-1.35],[6.02,.90,-.83],50,0],[1.0,[4.98,.98,-1.30],[6.02,.90,-.83],52,0]),go:(t,l)=>{AVANT(t,{gc:[6,1.2,-1.5]});const k=sm((l-.15)/.55),c=[6.02,.915,-.84];PP('zi',CLIP('regarde',5+l,{p:STOP,yaw:YS,tete:.4}),ZF,[['L',hand('L',add(c,[-.10*k,-.01*k,-.02-.03*k]),[-.4,-1,0],[0,-.15,1],[1.0-.6*k,1.05-.6*k,1.1-.6*k,1.1-.6*k,.55-.3*k],[.4,-.2,-.6]),1]]);PP('nina',CLIP('regarde',8+l,{p:add(STOP,[0,0,.44]),yaw:YS,tete:.3}),{lid:.16,m:.18},[['R',hand('R',add(c,[0,-.12*k,.02+.05*k]),[-1,.25-.5*k,0],[0,.2,-1],[1-.6*k,1.05-.6*k,1.1-.6*k,1.15-.6*k,.6-.2*k],[0,-1,-.2]),1]])}});
// one second: he looks at the screen, the wind takes the paper
cue(T(14)+.7,'vent',-7);
const VOL=[[0,[6.0,.86,-.18]],[.35,[5.6,1.10,-.05]],[.9,[4.4,1.55,-.35]],[1.5,[2.8,1.35,.05]],[2.3,[1.2,1.65,-.25]],[3.2,[-.1,1.35,.02]],[4.0,[-.75,1.32,-.12]]];
const VP=t=>N(VOL.map(([a,p],i)=>[a,p,'lin']),t),W0=T(14)+.75;
const VOLE=t=>{const l=t-W0;if(l<0)return;const p=add(mixv(VP(l-.1),VP(l+.15),.5),[0,.05*Math.sin(l*6),.06*Math.sin(l*4.3)]);PR('papier',S_.papier,p,euler(.6+l*2.6,.5*Math.sin(l*3.1),.4*Math.sin(l*2.3)),2.1)};
Q('b13',T(15)-.10,'rue',{dof:.5,cam:cam([0,[4.35,1.34,-2.1],[6.0,1.20,-.75],35,0],[1.0,[4.35,1.34,-2.0],[5.9,1.20,-.60],35,0],[2.1,[3.9,1.36,-2.2],[5.45,1.22,-.35],30,0]),go:(t,l)=>{AVANT(t,{gc:[5.4,1.2,-1]});const k=sm((t-W0)/.5);const p=PHO,R=euler(H+.35,-.75,0),tr=K.mv(R,[0,0,1]);PP('zi',CLIP('regarde',6+l,{p:STOP,yaw:YS,head:[-.15,.40,0]}),{...ZF,ly:-.12},[['R',hand('R',add(p,mul(tr,-.012)),K.mv(R,[-.55,.8,0]),tr,[.35,.40,.45,.5,.2],[-.3,-1,0]),1]]);TEL(p,R);const n=PP('nina',CLIP('regarde',9+l,{p:add(STOP,[0,0,.60]),yaw:YS+.1,tete:.3,head:[mix(-.1,.0,k),mix(.1,-.35,k),0]}),{lid:.02,open:.05*k,m:.09,up:.05*k,ly:.2*k},[['L',hand('L',mixv([5.80,.86,-.20],[5.52,1.12,-.25],k),[-1,mix(.1,.7,k),0],[0,-1,.2],[mix(1.1,.15,k),mix(1.1,.15,k),mix(1.1,.2,k),mix(1.1,.25,k),.3],[.2,-1,.4]),1]]);if(t<W0)PAPIER(n,'L',1.5);else VOLE(t)}});
Q('b14',T(16)-.15,'rue',{cam:(u,l)=>{const p=VP(l+T(15)-.10-W0);return[[p[0]+.9,1.35,-2.4],[p[0]-.1,1.32,0],32,-.02]},go:(t,l)=>{AVANT(t,{gc:[3,1.2,0],bus:1});VOLE(t);const p=[mix(5.4,3.4,sm(l/1.7)),mix(.10,0,ss(.2,.8,l)),-.35];PP('nina',K.RN('nina','run',l*2.2,{p,yaw:-H+.1,head:[0,-.4,0]}),{lid:.05,open:.04,m:.18,up:.03,ly:.3})}});
// she runs after it and catches it in the middle of the road
cue(T(16),'pas_course',-9,{end:T(16)+2});cue(T(16)+2.02,'attrape',-7);
const XC=T(16)+2.0;
Q('b15',T(17)-.22,'rue',{cam:(u,l)=>{const x=mix(3.4,-.95,sm(l/2.2));return[[x-1.9+1.3*u,1.15-.2*u,2.6-.3*u],[x,1.0,0],mix(28,30,u),.02]},shakeC:.35,go:(t,l)=>{const e=clamp((t-(T(16)-.15))/(XC-T(16)+.15)),p=[mix(3.4,-.95,e),0,mix(-.35,0,e)],k=ss(XC-.35,XC,t),j=Math.sin(PI*clamp((t-XC+.38)/.62)),aft=ss(XC+.1,XC+.5,t);AVANT(t,{gc:[p[0],1.2,0],bus:0,camion:mix(30,16,l/2.8),ca:{phares:1.2}});const a=K.RN('nina','run',l*2.35+2,{p:add(p,[0,.18*j,0]),yaw:mix(-H+.08,-H+.30,aft),head:[0,-.45,0]}),b={...NINAP({lR:[-.05,0,0,.02],lL:[.06,0,0,.02]}),p,yaw:mix(-H+.08,-.3,aft),head:[0,-.35,0]};const n=PP('nina',MEL(a,b,ss(XC-.1,XC+.28,t)),{lid:.05,open:.045,m:.19,up:.03,ly:.25},[['L',hand('L',add(p,[-.18,1.22+.16*j,.12]),[-.2,1,.1],[-1,.1,0],[mix(.2,1.5,ss(XC-.04,XC+.05,t)),mix(.2,1.5,ss(XC-.04,XC+.05,t)),mix(.2,1.5,ss(XC-.04,XC+.05,t)),1.4*ss(XC-.04,XC+.05,t)+.2,.6],[.6,-.5,.3]),k*(1-aft)]]);if(t<XC)PR('papier',S_.papier,mixv(VP(t-W0+.2),add(p,[-.18,1.30+.16*j,.12]),ss(XC-.7,XC,t)),euler(l*5,l*6,l*3),1.7);else PAPIER(n,'L',1.5)}});
// proud
cue(T(17)+.15,'youpi',-9);
Q('b16',T(18)-.16,'rue',{dof:.6,cam:cam([0,[.75,.72,1.30],[-.90,.92,-.05],32,-.03],[2.7,[.45,.78,1.05],[-.92,.95,-.05],38,0]),go:(t,l)=>{AVANT(t,{gc:[-.5,1.2,0],bus:0,camion:mix(16,11.5,l/2.7),ca:{phares:1.3}});const b=.03*Math.sin(l*8)*ss(1.3,.2,l);const n=PP('nina',{...NINAP({head:[-.12,-.12+b,.04],lR:[-.06,0,0,.03],lL:[.05,0,0,.02],raide:0}),p:[L.NX,Math.max(0,b)*1.2,0],yaw:1.25},{lid:.24,hap:.25,m:.225,open:.060,up:.024,rides:.5,lx:.02});PAPIER(n,'L',1.5)}});
// the horn
cue(T(18)-.1,'klaxon',-5);cue(T(18)-.1,'moteur',-9,{end:LEN});
Q('b17',LEN,'rue',{dof:.6,cam:cam([0,[.10,.98,1.15],[-.90,1.00,-.30],36,0],[2.6,[.02,1.0,.98],[-.88,1.02,-.45],38,.03]),go:(t,l)=>{const k=sm((l-.25)/.7);AVANT(t,{gc:[-.5,1.2,0],bus:0,camion:mix(11.5,5.0,l/2.7),ca:{phares:1.6}});const n=PP('nina',{...NINAP({head:[mix(-.12,.70,k),-.12,mix(.04,-.05,k)],lR:[-.06,0,0,.03],lL:[.05,0,0,.02],raide:0}),yaw:1.25},{lid:mix(.24,-.10,k),hap:.25*(1-k),in:.04*k,m:mix(.225,.12,k),open:mix(.055,.05,k),up:.04,lx:mix(.02,.6,k)});PAPIER(n,'L',1.5)}});
