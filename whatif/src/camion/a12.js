// 12. The voucher.
import * as K from './k.js'; import * as L from './lieux.js'; import * as L2 from './lieux2.js'; import {DOSM,NI} from './dos.js';
const{Q,cam,T,Z,LEN,RUE,CLIP,PP,ZF,TRI,VOIT,DOUX,FORT,INS,N,mix,mixv,clamp,ss,add,sub,mul,norm,PR,S_,euler,hand,cue,mus,sm,out,inn,rn,TALK,lef,dirY,PI,act,RN,LUM,mv,mm,headOf,palm,U,GAP,GOUTTES,PAPIER}=K,H=PI/2,Y=100;
const LOI=(c,r=.6)=>p=>Math.hypot(p[0]-c[0],p[2]-c[2])<r;
// a softer rain, that thins out while they talk
const RONDS=(c,t,n=60,rx=3)=>{const L_=[];for(let i=0;i<n;i++){const u=t/.36+rn(i,1),k=Math.floor(u),a=u-k;L_.push({p:[c[0]+(rn(i*7+k,2)-.5)*2*rx,.012,c[2]+(rn(i*7+k,3)-.5)*2*rx],s:[(.35+1.2*a)*(a>.92?.01:1),(.35+1.2*a)*(a>.92?.01:1),1]})}INS('rond',S_.rond,L_,0)};
const R=(t,o={})=>{const q=1-.8*ss(2,20,t),c=o.gc||[-.3,1.2,.9];RUE(Y,{bus:0,pli:1,scoot:0,g:0,fumee:.7*(1-.7*ss(0,20,t)),nina:0,...o});if(q>.24)GOUTTES(c,{gap:GAP(Y),tombe:t*7.0+3,file:2.8,s:.8,pres:1.2,vide:p=>(o.vide&&o.vide(p))||rn(Math.round(p[0]*9)+Math.round(p[2]*9)*31,4)>q});RONDS([c[0],0,c[2]],t+3,Math.round(10+70*q))};
cue(0,'pluie_douce',-15,{end:LEN});mus('nina',T(5)-.3,T(17)-.4);mus('calin',T(17)-.3,LEN);
const HIP=[-.41,0,-.055],OU=LOI([-.55,0,.05],.75);
// him against the lorry, his hands on his knees
const LUI=(l,o={},fc,x)=>{DOSM('z99',99,l,{bas:.70,eff:.0,head:[-.80,.06,0],...o},fc);const B=act.z99.sk.B,a=B.shinL.p,b=B.shinR.p,g=[['L',hand('L',add(a,[.0,.080,.02]),[-.12,-.22,1],[0,-1,-.2],[.30,.26,.30,.36,.3],[1,-.1,-.3]),1],['R',hand('R',add(b,[.0,.080,.02]),[.12,-.22,1],[0,-1,-.2],[.30,.26,.30,.36,.3],[-1,-.1,-.3]),1]];(o.mains||(()=>{}))(g);return DOSM('z99',99,l,{bas:.70,eff:.0,head:[-.80,.06,0],...o,pins:g},fc||DOUX,x)};
// her, alive again, the fist with the paper against her
const POING=(o={})=>['L',hand('L',o.p||[-.74,.80,-.10],o.f||[.35,.60,.55],o.n||[-.5,.2,-.8],o.c||[1.5,1.5,1.5,1.5,.95],[-.1,-1,-.5]),o.k??1];
const ELLE=(l,o={},f={},x)=>{const a=PP('nina',CLIP('regarde',(o.c??2)+l*.8,{p:o.p||[-.95,0,0],yaw:o.yaw??1.42,ici:1,tete:.30,head:o.head||[0,-.14,0],lean:o.lean||0}),{lid:.12,m:.18,bend:.0,up:.02,in:.03,...f},[POING(o.g||{}),...(o.pins||[])],x);if(o.papier!==0)PAPIER(a,'L');return a};
const F2=(a,z=0,y=1.21,m0=33,m1=35)=>cam([0,[-1.44+z,1.22,1.05-z*.9],[-.40,y,-.03],m0,0],[a,[-1.36+z,1.21,.98-z*.9],[-.40,y,-.03],m1,0]);
const CLOS={...ZF,lid:1,in:.03,up:.02,m:.06};
Q('l1',T(1)-.10,'rue',{dof:.55,cam:F2(1.4),go:(t,l)=>{R(t,{vide:OU});ELLE(l);LUI(l+3,{head:[-.78,-.02,.03]},CLOS)}});
// (the edit puts here the last page of the notebook, chapter 6)
Q('l2',T(3)-1.75,'rue',{dof:.55,cam:F2(2.7,.06),go:(t,l)=>{R(t,{vide:OU});ELLE(l+1.4);LUI(l+4.4,{head:[-.78,-.02,.03]},CLOS)}});
Q('l3',T(4)-.10,'rue',{dof:.65,cam:F2(3.2,.16,1.22,36,40),go:(t,l)=>{R(t,{vide:OU});ELLE(l+4);const k=sm((t-T(3)-.25)/.55),b=clamp((t-T(3)-1.0)/.12)*(1-clamp((t-T(3)-1.12)/.12));LUI(l+7,{head:[mix(-.78,-.86,k),mix(.04,.0,k),.03]},{...ZF,lid:mix(1,.18,k)+.7*b,in:mix(.05,.075,k),up:mix(.0,.035,k),m:.06,r:.015*k})}});
// what she looks at
Q('l4',T(5)-.14,'rue',{dof:.55,cam:cam([0,[-.20,1.40,1.80],[-.62,1.17,.06],34,0],[1.5,[-.23,1.38,1.72],[-.62,1.17,.06],34.6,0]),go:(t,l)=>{R(t,{vide:OU});const k=sm((l-.05)/.5);ELLE(l+6,{head:[.04,mix(-.14,.34,k),0]},{lid:mix(.12,.22,k),in:.045,ly:-.10*k});LUI(l+10,{head:[-.86,.10,.03]})}});
Q('l5',T(6)-.12,'rue',{dof:.7,cam:cam([0,[-1.08,1.32,.62],[-.42,1.385,-.04],46,0],[.8,[-1.06,1.32,.60],[-.42,1.385,-.04],48,0]),go:(t,l)=>{R(t,{vide:OU});LUI(l+11.4,{head:[-.92,.02,.02]},{...DOUX,lid:.34,in:.05,bend:.0},{blink:0})}});
// her hand on the beard
cue(T(6)+1.0,'barbe',-14,{end:T(6)+2.6});
Q('l6',T(7)-.45,'rue',{dof:.45,cam:cam([0,[-.72,1.20,1.86],[-.62,1.12,.0],35,0],[3.5,[-.73,1.17,1.70],[-.64,1.11,.0],37,0]),go:(t,l)=>{R(t,{vide:OU});const k=sm((l-.55)/.75),d=sm((l-1.5)/1.3);const bp=[-.505,mix(1.02,.90,d),.090];ELLE(l+9,{lean:.05*k,head:[.0,mix(-.05,mix(-.24,-.10,d),k),0],pins:[['R',hand('R',mixv([-.80,.52,.20],bp,k),mixv([0,-1,.3],[.75,.55,-.30],k),mixv([-1,0,0],[.25,-.1,-1],k),[.35,.32,.36,.42,.3],[-.2,-1,.5]),1]]},{lid:.14,in:.05,up:.03,m:.16,open:.012*k});LUI(l+12.4,{px:-.44,head:[-1.0,mix(.08,.20,k),.02]},{...DOUX,lid:mix(.42,.55,k)},{blink:K.clin(l,1.2,3.0)})}});
// "Took you long enough."
Q('l7',T(7)+3.0,'rue',{dof:.75,cam:cam([0,[-.08,1.12,.46],[-.865,.975,.01],44,0],[3.4,[-.16,1.10,.42],[-.865,.975,.01],48,0]),go:(t,l)=>{R(t,{vide:OU});const tk=TALK(7,t),s=sm((t-T(7)-1.25)/.5);ELLE(l+13,{head:[.03+.03*Math.sin(l*1.7),mix(-.16,-.10,s),.06*s]},{lid:mix(.14,.28,s),in:mix(.02,.0,s),m:mix(.15,.215,s),bend:.030*s,up:.02,hap:.5*s,rides:.3*s,open:Math.max(tk*.062,.0),talk:tk},{blink:K.clin(l,.2,2.3)})}});
Q('l8',T(8)-.18,'rue',{dof:.6,cam:F2(2.3,.10,1.215,36,38),go:(t,l)=>{R(t,{vide:OU});const k=sm((l-.35)/.6),r=ss(.6,1.0,l)*ss(2.0,1.4,l);ELLE(l+16);LUI(l+16,{head:[-.92,.05+.03*r*Math.sin(l*13),.05*k],po:{roll:.01*r*Math.sin(l*13)}},{...DOUX,lid:mix(.24,.52,k),in:mix(.06,.02,k),bend:mix(-.006,.034,k),m:mix(.06,.09,k),up:.01},{blink:K.clin(l,1.7)})}});
// the fist opens
const PM=[-.70,.92,.13];cue(T(8)+.35,'papier_froisse',-4,{end:T(9)+.6});
Q('l9',T(10)-.20,'rue',{dof:.7,cam:cam([0,[-.52,1.22,.68],[-.72,.93,.10],52,0],[2.7,[-.54,1.18,.60],[-.72,.93,.11],58,0]),go:(t,l)=>{R(t,{vide:OU});const k=sm((l-.45)/.9),c=[1.5,1.5,1.5,1.5,.95].map((v,i)=>mix(v,[.22,.18,.20,.26,.30][i],k));ELLE(l+18,{papier:0,head:[-.05,.28,0],g:{p:PM,f:[.55,.10,.75],n:[-.05,1,.05],c}},{ly:-.10,lid:.22});BOULE(k);LUI(l+18,{head:[-.86,.24,0]},{...DOUX,lid:.5})}});
const BOULE=k=>{const a=act.nina,p=palm(a,'L',.045,mix(.018,.026,k));PR('froisse',S_.froisse,p,euler(.5,.3+.25*k,.2),mix(.75,1.05,k),1)};
// two spelling mistakes
const CARTE=(l,z0=0)=>{const c=[-.60,1.02,.42],w_=.006*Math.sin(l*2.3),Rk=euler(.42+PI*0,-.62,0);return{c:add(c,[0,w_,0]),Rk}};
const TIENS=(l,cp)=>{const c=[-.66,.96,.36],Rk=mm(euler(cp,0,0),euler(0,-.62+.01*Math.sin(l*1.7),.012*Math.sin(l*2.1))),X=mv(Rk,[1,0,0]),Yy=mv(Rk,[0,1,0]),Zz=mv(Rk,[0,0,1]);PR('bon',S_.bon,c,Rk,1.0,1);return{c,X,Yy,Zz}};
cue(T(10)-.15,'papier_deplie',-6,{end:T(10)+.8});
// she holds it up for him with both hands
const CB=[-.665,.895,.045],YB=1.42;
const CAR=(l,t,f={},hd=[0,-.20,0])=>{const Rk=mm(euler(YB,0,0),euler(0,-.22+.010*Math.sin(l*1.3),.012*Math.sin(l*1.9))),c=add(CB,[0,.004*Math.sin(l*2.2),0]);PR('bon',S_.bon,c,Rk,1.0,1);const X=mv(Rk,[1,0,0]),V=mv(Rk,[0,1,0]),W=mv(Rk,[0,0,1]),e=s=>add(c,add(mul(X,s*.112),add(mul(V,-.030),mul(W,-.022)))),dn=s=>add(mul(V,.85),mul(X,-s*.45)),cu=[.35,.30,.34,.40,.35];
  PP('nina',CLIP('regarde',5+l*.7,{p:[-.95,0,0],yaw:YB,ici:1,tete:.3,head:hd}),{lid:.13,m:.18,bend:.014,up:.035,in:.03,...f},[['L',hand('L',e(1),dn(1),W,cu,[.7,-1,-.2]),1],['R',hand('R',e(-1),dn(-1),W,cu,[-.7,-1,-.2]),1]],{blink:K.clin(l,1.1,2.8)})};
Q('l10',T(11)-.16,'rue',{dof:.35,cam:cam([0,[-.02,1.10,.17],[-.72,.935,.04],38,0],[3.5,[-.08,1.08,.15],[-.72,.935,.04],41,0]),go:(t,l)=>{R(t,{vide:OU});CAR(l,t)}});
Q('l11',T(12)+1.25,'rue',{dof:.35,cam:cam([0,[-.16,1.03,.13],[-.68,.912,.045],44,0],[2.6,[-.20,1.02,.12],[-.68,.910,.045],48,0]),go:(t,l)=>{R(t,{vide:OU});CAR(l+3.4,t,{bend:.024,m:.19})}});
Q('l12',T(13)-.16,'rue',{dof:.7,cam:cam([0,[-.10,1.12,.52],[-.865,.96,.01],40,0],[2.8,[-.16,1.10,.48],[-.865,.965,.01],43,0]),go:(t,l)=>{R(t,{vide:OU});const k=sm((l-.8)/.5);ELLE(l+3,{papier:0,head:[.0,mix(-.02,-.20,k),.10*k],g:{p:[-.76,.74,.10],f:[.3,-.5,.7],n:[-.8,0,0],c:[.6,.6,.65,.7,.4]}},{lid:.12,in:.04*k,up:.035*k,m:.17,bend:.012*k},{blink:K.clin(l,.5,2.1)})}});
// he counts the lines
Q('l13',T(15)-.22,'rue',{dof:.4,cam:cam([0,[-.10,1.18,.75],[.50,.02,-.62],30,0],[2.6,[.10,1.05,.52],[.50,.02,-.48],36,0]),go:(t,l)=>{R(t,{vide:OU,gc:[.6,1.2,.3]})}});for(let i=0;i<9;i++)cue(T(14)-.05+i*.075,'compte',-15);
Q('l14',T(17)-.35,'rue',{dof:.6,cam:F2(3.4,.06,1.215,34,37),go:(t,l)=>{R(t,{vide:OU});const k=sm((l-.55)/.6),h=sm((l-1.35)/.35);ELLE(l+6,{papier:0,head:[0,-.16,0]});LUI(l+24,{head:[mix(.15,-.92,k),mix(.30,.02,k)+.09*Math.sin(PI*clamp((l-1.3)/.7)),.05*h]},{...DOUX,lid:mix(.52,.36,h),bend:mix(.0,.036,h),m:mix(.06,.092,h),in:.03},{blink:K.clin(l,.7,2.4)})}});
// and he takes her in his arms
cue(T(17)+.55,'tissu',-7,{end:T(17)+1.5});
const AN=[-.86,0,.10],AZ=[-.50,0,.14];
Q('l15',LEN,'rue',{dof:.4,cam:cam([0,[-1.55,1.18,2.35],[-.62,.92,.05],31,0],[2.0,[-1.25,1.12,2.05],[-.66,.90,.08],34,0],[6.4,[-.82,1.10,1.86],[-.66,.96,.10],37,0]),go:(t,l)=>{R(t,{vide:LOI([-.65,0,.1],.9)});const k=sm((l-.15)/1.0),e=sm((l-.7)/.7),q=sm((l-2.2)/1.0),re=.006*Math.sin(l*2.0);
  const zp=mixv([-.36,0,.02],AZ,k),np=mixv([-.95,0,.02],AN,k);
  PP('z99',{p:zp,yaw:mix(-.7,-H,k),hk:mix(.52,.43,k)+re*.4,lean:mix(.02,.20,e),twist:0,roll:-.05*e,py:0,hroll:.0,head:[mix(-.7,.42,e),mix(.10,.16,e)+.03*q,mix(0,-.12,e)],lL:[mix(.40,.26,k),0,0,.12],lR:[mix(.2,-.30,k),.02*k,1.15*k,-.06],kL:[.2,.1,1],kR:[-.2,mix(.1,-1,k),mix(1,.5,k)]},{...DOUX,lid:mix(.40,1,sm((l-1.0)/.4)),in:.045*e,bend:mix(.02,.034,q),m:.085},[['L',hand('L',mixv([-.55,.75,.42],[-.965,.74,.150],e),mixv([-1,.1,-.2],[-.25,.30,-.9],e),mixv([-.2,0,-1],[1,0,.05],e),[.28,.22,.24,.30,.3],[.1,-.6,1]),1],['R',hand('R',mixv([-.60,.78,-.20],[-.975,.93,.035],e),mixv([-1,.1,.2],[-.20,.25,.9],e),mixv([-.2,0,1],[1,0,-.05],e),[.28,.22,.24,.30,.3],[.1,-.6,-1]),1]]);
  PP('nina',CLIP('regarde',4+l*.6,{p:np,yaw:H,ici:1,tete:.15,lean:mix(0,.16,e)+re,head:[mix(0,.45,e),mix(-.14,-.06,e),mix(0,.16,e)]}),{lid:mix(.14,1,sm((l-1.2)/.35)),m:.205,bend:.030*e,up:.02,hap:.4*e,rides:.4*e},[['L',hand('L',mixv([-.62,.85,-.15],[-.375,1.02,.035],e),mixv([1,.2,0],[.15,.25,.95],e),mixv([0,0,1],[-1,0,-.1],e),[.25,.2,.22,.3,.3],[-.1,-.8,-.8]),1],['R',hand('R',mixv([-.62,.85,.36],[-.365,.90,.215],e),mixv([1,.2,0],[.15,.25,-.95],e),mixv([0,0,-1],[-1,0,.1],e),[.25,.2,.22,.3,.3],[-.1,-.8,.8]),1]])}});
