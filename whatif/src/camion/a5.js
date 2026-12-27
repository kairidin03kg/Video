// 5. Nina does not grow. He does. The books, the paper he cannot read, the sea that stands still.
import * as K from './k.js'; import * as L from './lieux.js'; import * as L2 from './lieux2.js';
const{Q,cam,T,Z,LEN,RUE,NINA,NINAP,CRI,NEYE,CLIP,PP,ZF,FORT,PEUR,TRI,VOIT,DOUX,INS,N,mix,mixv,clamp,ss,add,sub,mul,norm,PR,S_,euler,hand,cue,mus,MEL,sm,out,inn,rn,TALK,lef,dirY,PI,act,GAP,RN,LUM,mv,mm,headOf,palm,VERS,U,GOUTTES,POUSSE}=K,H=PI/2;
const LOI=(c,r=.6)=>p=>Math.hypot(p[0]-c[0],p[2]-c[2])<r;
cue(0,'silence',-14,{end:T(10)});mus('tendre2',.4,T(7)-.3);mus('manque',T(8)-.2,LEN);
const R=(y,o={})=>RUE(y,{fumee:1.2,...o});
const AS=[.30,0,.55],YA=-1.985,VA_=LOI([.2,0,.45],.75);
const G0={gc:[-.2,1.2,.4],bus:0,vide:VA_};
// she has not moved
Q('e1',T(1)-.10,'rue',{dof:.7,cam:cam([0,[.42,1.02,1.05],[-.92,.93,.0],46,0],[1.6,[.38,1.02,1.0],[-.92,.93,.0],47,0]),go:()=>R(8,{gc:[-.3,1.2,.3],bus:0,vide:LOI([.1,0,.9],.5)})});
Q('e2',T(2)-.12,'rue',{dof:.6,cam:cam([0,[-.80,1.50,1.72],[.42,1.46,.62],40,0],[1.2,[-.77,1.50,1.67],[.42,1.46,.62],41,0]),go:(t,l)=>{R(l<.55?1:14,{gc:[.4,1.2,.4],bus:0,vide:LOI([.45,0,.6],.6)});PP(l<.55?'zi':'z35',CLIP('regarde',3+l,{p:[.45,0,.6],yaw:-1.0,tete:.25,head:[.10,.05,0]}),l<.55?ZF:{...ZF,lid:.5,ly:-.03},[],{blink:K.clin(l,.9)})}});cue(T(2)-.72,'coupe',-14);
// a cake with seven candles, every year
const GAT=(p,on=1)=>{PR('gateauA',S_.gateauA,p,euler(0),1);for(let i=0;i<7;i++){const a=i/7*2*PI;PR('bougie'+i,S_.bougieA,add(p,[Math.cos(a)*.085,.122,Math.sin(a)*.085]),euler(0),1)}if(on)LUM('gat',add(p,[0,.24,0]),.34,'#ffd890',.35)};
const HAT=n=>{const a=act[n],B=a.sk.B.head;PR('chapeauF',S_.chapeauF,add(headOf(a),mv(B.R,[.03,.175,-.01])),mm(B.R,euler(0,-.08,-.14)),1.15)};
const CA=[T(2)-.12,T(2)+.62,T(2)+1.32];for(const c of CA.slice(1))cue(c,'coupe',-14);cue(T(2)+.1,'fete',-13);
Q('e3',T(3)-.14,'rue',{dof:.4,cam:cam([0,[-.10,1.02,2.45],[-.28,.76,.0],34,0],[2.5,[-.10,1.0,2.30],[-.28,.76,.0],35,0]),go:(t,l)=>{const i=t<CA[1]?0:t<CA[2]?1:2,n=i<2?'zi':'z35';R([2,6,17][i],{...G0,vide:LOI([.1,0,.0],.75)});const YA=-H+.22,p=[-.14,.41+.01*Math.sin(l*3),.02];PP(n,CLIP('assis',[2.2,3.2,4.0][i]+l*.5,{p:[.36,0,-.10],yaw:YA,tete:.3,head:[.0,[-.05,.02,-.02][i],[.06,-.05,.03][i]]}),{...DOUX,talk:0,r:[.02,.05,.0][i],bend:.036,m:.095},[['L',hand('L',add(p,mul(lef(YA),.15)),add(dirY(YA),[0,.2,0]),mul(lef(YA),-1),[.4,.4,.45,.5,.3],[.2,-1,.2]),1],['R',hand('R',add(p,mul(lef(YA),-.15)),add(dirY(YA),[0,.2,0]),lef(YA),[.4,.4,.45,.5,.3],[.2,-1,-.2]),1]]);GAT(p);HAT(n)}});
// every book of the library, and he does the voices
const CB=[T(3)-.14,T(3)+1.25,T(3)+2.35];for(const c of CB.slice(1))cue(c,'coupe',-14);cue(T(3)+.2,'page',-10);cue(CB[1]+.3,'page',-10);cue(CB[2]+.3,'page',-10);
const PILE=[[.95,0,.35],[1.28,0,.72],[.85,0,1.12],[-.05,0,1.35],[1.55,0,.30],[.35,0,1.62]];
const LIV=k=>{for(let i=0;i<PILE.length;i++){const n=[[0,4],[3,9,6],[7,16,12,9,14,8]][k][i];if(n)PR('liv'+n+'_'+i,K.livres(n),PILE[i],euler(i*1.3),1,0)}};
const LIT=(n,l,o={})=>{const d=dirY(YA),lf=lef(YA),p=add(add(AS,mul(d,.40)),[0,o.y??.56,0]),R_=euler(YA+PI,.22,0),g=o.g||0;PP(n,CLIP('assis',(o.a||3)+l*.5,{p:AS,yaw:YA,tete:.3,lean:o.lean||0,head:o.head||[0,.08,0]}),o.fc,[['L',hand('L',add(p,add(mul(lf,.10),[0,-.03,0])),add(d,[0,.5,0]),add([0,1,0],mul(d,-.4)),[.35,.35,.4,.45,.5],[.4,-1,.2]),1],['R',hand('R',g>0?add(add(AS,mul(lf,-.16)),add(mul(d,.50),[0,.93+.045*Math.sin(l*9),0])):add(p,add(mul(lf,-.12),[0,-.03,0])),g>0?add([0,1,0],mul(d,.5)):add(d,[0,.5,0]),g>0?d:add([0,1,0],mul(d,-.4)),g>0?[.6,.65,.7,.7,.4]:[.35,.35,.4,.45,.5],g>0?mul(lf,-1):[-.4,-1,.2]),1]],o.x);PR('livreO',S_.livreO,p,R_,1.05)};
Q('e4',T(4)-.16,'rue',{dof:.4,cam:cam([0,[-1.75,1.18,1.75],[.12,.66,.50],33,0],[3.4,[-1.60,1.16,1.65],[.12,.68,.50],35,0]),go:(t,l)=>{const i=t<CB[1]?0:t<CB[2]?1:2,n=i<1?'zi':'z35';R([4,13,24][i],{...G0,vide:LOI([.4,0,.7],1.1)});LIV(i);const v=Math.abs(Math.sin(l*15));LIT(n,l,{a:[2.2,3.4,4.4][i],g:i%2===1||i===2?1:0,lean:[0,.10,-.05][i],head:[[.10,-.04,.10],[-.12,-.08,-.12],[.05,-.12,.14]][i],fc:[{...VOIT,r:.03+.05*v,m:.07},{lid:.35,in:-.09,up:-.05,m:.12,teeth:.05,r:.02+.06*v},{lid:0,in:.10,up:.08,m:.06,r:.04+.07*v}][i]})}});
// she never laughs
Q('e5',T(5)-.18,'rue',{dof:.5,cam:cam([0,[.80,1.30,2.05],[-.30,.86,.20],33,0],[.9,[.78,1.29,2.0],[-.32,.86,.20],33,0],[3.4,[-.20,1.10,1.25],[-.86,.92,.02],42,0]),go:(t,l)=>{R(24,{...G0,vide:LOI([.4,0,.7],1.1)});LIV(2);const k=sm((l-.8)/1.4);LIT('z35',l,{a:4.4,y:mix(.56,.44,k),head:[0,mix(-.10,.12,k),0],fc:DOUX})}});
// each of her lashes
const OE=[-.862,.978,.0];
Q('e6',T(6)-.20,'rue',{dof:.8,cam:cam([0,[-.34,1.02,.46],[-.885,.985,-.005],96,0],[2.3,[-.38,1.01,.42],[-.885,.985,-.005],104,0]),go:()=>R(24,{gc:[-.3,1.2,.3],bus:0,vide:LOI([-.4,0,.4],.8)})});
// what is on the paper?
const FI=()=>{try{return palm(act.nina,'L',.055,.012)}catch(e){return[-.78,1.33,-.32]}};
Q('e7',T(7)-.60,'rue',{dof:.45,cam:(u,l)=>{const f=FI(),k=sm(u);return[add(f,[mix(-.46,-.40,k),mix(.02,-.01,k),mix(-.34,-.40,k)]),add(f,[.42,mix(.17,.20,k),.36]),mix(27,28,k),0]},go:(t,l)=>{R(24,{gc:[0,1.2,.6],bus:0,vide:LOI([.0,0,.1],.75)});const f=FI(),k=sm(l/1.8),b=[mix(.35,.12,k),0,mix(.35,.12,k)],v=.10*Math.sin(l*1.25);PP('z35',CLIP('regarde',4+l,{p:b,yaw:-1.95,tete:.2,lean:mix(.10,.34,k),head:[v,mix(.05,-.16,k),mix(0,.22,ss(1.6,2.4,l))-mix(0,.40,ss(3.0,3.7,l))]}),{...VOIT,lid:mix(.25,.42,k),in:-.03,r:.0,m:.05,lx:-v,ly:-.04},[],{blink:K.clin(l,2.6)})}});
// year thirty
Q('e8',T(8)-.15,'rue',{cam:cam([0,[-4.6,9.5,8.6],[.35,.2,.3],27,0],[1.6,[-4.4,9.2,8.2],[.35,.2,.3],27,0]),go:(t,l)=>{R(30,{gc:[1,2,2],go:{nx:26,nz:26}});PP('z35',CLIP('regarde',2+l,{p:[1.0,0,1.5],yaw:-2.2,tete:.4}),ZF)}});
// his mother's voice
const BA=L.BANC,ASB=(l,o={})=>K.PHONE('z35',CLIP('banc',1.75+.35*(1-Math.cos(l*.55)),{p:[BA[0]-.32,.15,BA[2]],yaw:-H,ici:1,tete:.3,lean:o.lean??.12,head:o.head}),o.fc,o.k,[BA[0]-.52,.93,BA[2]-.12],o.x);
Q('e9',T(9)-.20,'rue',{dof:.5,cam:cam([0,[5.15,1.36,2.70],[7.0,1.10,4.52],33,0],[4.4,[5.45,1.36,3.05],[7.0,1.16,4.52],37,0]),go:(t,l)=>{R(30,{bus:0,nina:0,gc:[6,1.2,4],vide:LOI([6.9,0,4.6],.75)});const k=sm((l-.05)/.75),d=ss(1.5,2.1,l);ASB(l,{k,head:[mix(0,-.05,k),mix(.26,.06,k)+.10*d,mix(0,-.10,k)],fc:{...ZF,lid:mix(.40,1,d),in:mix(-.01,.03,d),up:-.01*d,ly:-.10*(1-k)},lean:mix(.12,.08,k)})}});
Q('e10',T(10)-.22,'rue',{dof:.7,cam:cam([0,[5.92,1.50,3.80],[7.02,1.36,4.60],42,0],[2.3,[6.00,1.50,3.88],[7.02,1.36,4.60],45,0]),go:(t,l)=>{R(30,{bus:0,nina:0,gc:[6,1.2,4],vide:LOI([6.9,0,4.6],.85)});const k=ss(.30,.65,l),q=sm((l-.9)/.8);ASB(l+4.4,{k:1-q,head:[-.05+.05*q,mix(.16,.30,q),-.10*(1-q)],fc:{...TRI,lid:mix(1,.32,k),in:mix(.03,.085,k),ly:-.10*q,lx:0},lean:mix(.08,.14,q)})}});
// so he leaves
Q('e11',T(11)-.12,'rue',{dof:.4,cam:cam([0,[-1.75,1.22,-.42],[.35,1.05,4.2],28,0],[1.2,[-1.75,1.22,-.42],[.45,1.05,4.6],28,0]),go:(t,l)=>{R(30,{bus:0,gc:[.5,1.2,4],vide:p=>Math.abs(p[0]-1.2)<.5&&p[2]<5&&p[2]>1});PP('z35',RN('z35','pas',l*1.05+1,{p:[1.2,0,2.6+l*1.05],yaw:.04,head:[0,.16,0]}),ZF)}});
// the sea
const HB=z=>z<.8?0:z<3.4?mix(.05,.28,(z-.8)/2.6):z<15?mix(.28,1.35,(z-3.4)/11.6):mix(1.35,4.0,(z-15)/25);
const MER=(o={})=>{K.set('merF');U.uT.value=7.3;[[2.6,4.6,-4.2,.5],[-3.4,5.8,-8.5,-.7],[5.8,6.6,-12,1.2],[-7.4,4.0,-3.0,2.0],[.6,7.4,-15,-.2],[9.5,5.2,-7,.9]].forEach((g,i)=>PR('gull'+i,S_.mouette,[g[0],g[1],g[2]],euler(g[3],-.10+.05*i,.25*Math.sin(i*2.1)),1.05,0))};
cue(T(11)-.1,'pas_sable',-12,{end:T(12)+.2});
Q('e12',T(12)-.14,'mer',{cam:cam([0,[3.4,1.25,7.2],[.4,1.75,14.4],28,0],[1.8,[3.2,1.25,6.8],[.4,1.65,13.4],28,0]),go:(t,l)=>{MER();const z=14.6-l*1.0;PP('z35',RN('z35','pas',l*1.0+1,{p:[.5,HB(z),z],yaw:PI,head:[0,-.05,0]}),{...ZF,ly:.02})}});
Q('e13',T(13)-.16,'mer',{sol:'A',cam:cam([0,[1.35,2.15,6.6],[-.2,1.45,-4],24,0],[1.7,[1.55,2.75,7.0],[-.2,1.45,-5],24,0]),go:(t,l)=>{MER();PP('z35',CLIP('regarde',4+l,{p:[.15,HB(2.4),2.4],yaw:PI,tete:.4,head:[0,-.08,0]}),ZF)}});
// up the back of a wave
const VZ=L2.VZ,VS=L2.VS,DOS_=z=>{const q=(z-VZ)/VS,P=[[-1.9,-.05],[-1.45,.12],[-1.0,.36],[-.60,.66],[-.28,.90],[.02,1.0],[.3,1]];for(let i=1;i<P.length;i++)if(q<P[i][0])return VS*Math.max(0,mix(P[i-1][1],P[i][1],clamp((q-P[i-1][0])/(P[i][0]-P[i-1][0]))));return VS};
cue(T(13),'pas_verre',-13,{end:T(13)+1.5});
Q('e14',T(13)+1.35,'mer',{sol:'B',cam:cam([0,[5.6,1.9,-9.6],[.3,1.55,-7.4],30,0],[1.4,[5.3,2.1,-9.4],[.3,1.9,-7.0],30,0]),go:(t,l)=>{MER();const z=mix(VZ-2.4,VZ-.35,l/1.45);PP('z35',{...RN('z35','pas',l*1.3+1,{p:[.35,DOS_(z)-.02,z],yaw:0,head:[0,.10,0]}),lean:.30},ZF)}});
const SEA=(l,o={})=>PP('z35',CLIP('banc',1.95+.25*(1-Math.cos(l*.5)),{p:[.35,VS*1.02-.40+(o.y||0),VZ+.34],yaw:o.yaw||0,ici:1,tete:.3,lean:o.lean??.10,head:o.head||[0,.04,0],lL:[.30,.04,.15,.05],lR:[.24,.02,.10,.05]}),o.fc||ZF,[['L',hand('L',[.62,VS*1.03+.02,VZ+.16],[.4,0,1],[0,-1,0],[.2,.2,.2,.25,.3],[1,.2,-.6]),1],['R',hand('R',[.08,VS*1.03+.02,VZ+.16],[-.4,0,1],[0,-1,0],[.2,.2,.2,.25,.3],[-1,.2,-.6]),1]],o.x);
Q('e15',T(14)-.25,'mer',{sol:'A',dof:.3,cam:cam([0,[2.2,2.05,-2.4],[.40,2.05,VZ],33,0],[2.7,[1.9,2.10,-2.7],[.40,2.08,VZ],34,0]),go:(t,l)=>{MER();const k=sm((l-.1)/1.0);SEA(l,{y:.30*(1-k),lean:mix(.35,.10,k),head:[mix(.0,-.25,sm((l-1.1)/1.2)),mix(.25,.0,k),0]})}});
cue(T(14)-.2,'vide',-16,{end:T(16)-.2});
Q('e16',T(15)+2.0,'mer',{sol:'A',cam:cam([0,[-5.5,3.1,9.5],[.2,1.9,-9],26,0],[3.4,[-5.7,3.25,10.0],[.2,1.95,-9],26,0]),go:(t,l)=>{MER();SEA(l+3,{head:[-.2,0,0]})}});
Q('e17',T(16)-.20,'mer',{sol:'A',dof:.6,cam:cam([0,[1.30,2.46,-4.70],[.36,2.47,VZ+.3],41,0],[2.8,[1.20,2.46,-4.82],[.36,2.47,VZ+.3],43,0]),go:(t,l)=>{MER();const k=sm((l-1.0)/.8),d=sm((l-.1)/.6)*(1-sm((l-.9)/.5));SEA(l+6,{head:[mix(-.2,.30,k),mix(.0,.16,d)-.05*k,0],fc:{...TRI,lid:mix(.45,.26,k),in:mix(.06,.02,k),ly:-.05*d+.02*k,lx:.10*k},x:{blink:K.clin(l,.95,1.05)}})}});
// two centimetres while he was away
cue(T(16)+.1,'pas_course',-15,{end:T(16)+.7});cue(T(17)+1.18,'craie',-7);cue(T(17)+2.33,'craie',-7);
Q('e18',T(17)-.22,'rue',{dof:.6,cam:cam([0,[1.42,.62,-1.65],[.40,.22,-.62],36,0],[3.3,[1.22,.52,-1.50],[.44,.12,-.66],40,0]),go:(t,l)=>{R(32,{bus:0,g:0,traits:0});const k=clamp((l-1.40)/.62),k2=clamp((l-2.55)/.62),bk=sm((l-2.06)/.45),x=k2>0?mix(.24,.80,k2):mix(mix(.24,.80,k),.24,bk),zz=-mix(GAP(31),GAP(32),bk),yy=.006+.055*Math.sin(PI*bk);const L_=[];for(let i=0;i<=30;i++)L_.push({p:[.52+.02*Math.sin(i*3.1),.0045,-GAP(i)],r:[0,.05*Math.sin(i*2.3),0],s:[1,1,1]});if(k>0)L_.push({p:[.24+.28*k,.0045,-GAP(31)],r:[0,.02,0],s:[k,1,1]});if(k2>0)L_.push({p:[.24+.28*k2,.0045,-GAP(32)],r:[0,-.02,0],s:[k2,1,1]});INS('traits',S_.traitG,L_,0);K.CRAIE('z35','craie3',2.45+l*.18,{hx:-.17*(x-.24)/.56,lean:.05,p:[.32,0,-.27],yaw:PI-.10,tete:.4,head:[0,.10,0]},[x,yy,zz],{...TRI,ly:-.1})}});
// he asks her pardon
Q('e19',LEN,'rue',{dof:.6,cam:cam([0,[-1.95,1.30,1.15],[-.18,.84,.22],31,0],[4.6,[-1.80,1.24,1.08],[-.14,.84,.24],33,0]),go:(t,l)=>{R(32,{...G0,oeil:.5});const k=sm((l-1.6)/.9),b=sm((l-3.0)/.8);PP('z35',CLIP('assis',3.4+l*.4,{p:AS,yaw:YA,tete:.25,lean:mix(.05,.26,k),head:[0,mix(-.02,.36,k)-.30*b,0]}),{...TRI,lid:mix(.35,.62,k)-.25*b,ly:mix(.02,-.08,k),r:.035*TALK(17,t)*k},[],{blink:K.clin(l,1.4)})}});
