// 10. Forty centimetres. He gets in between, and pushes for forty years.
import * as K from './k.js'; import * as L from './lieux.js'; import * as L2 from './lieux2.js';
const{Q,cam,T,Z,LEN,RUE,CLIP,PP,ZF,TRI,VOIT,DOUX,FORT,INS,N,mix,mixv,clamp,ss,add,sub,mul,norm,PR,S_,euler,hand,cue,mus,sm,out,inn,rn,TALK,lef,dirY,PI,act,RN,LUM,mv,mm,headOf,palm,VERS,U,GAP}=K,H=PI/2;
const LOI=(c,r=.6)=>p=>Math.hypot(p[0]-c[0],p[2]-c[2])<r;
// her fist comes a little closer to her when the metal does
const NI=y=>{const k=ss(62,92,y);return{aL:{w:[mix(.26,.15,k),.86,mix(.10,.16,k)],f:[mix(-.05,-.02,k),1,.10],a:[-.35,0,1],curl:[1.5,1.5,1.5,1.5,.95],pole:[.9,-.1,-.3]}}};
const R=(y,o={})=>RUE(y,{bus:0,fumee:.9,gc:[-.3,1.2,.9],vide:LOI([-.35,0,.1],.62),ni:NI(y),...o});
const XH=y=>mix(-.30,-.41,ss(60,99,y));
// back to the grille, feet on the road, his face turned to her
const DOSM=(n,y,l,o={},fc=ZF,x)=>{const G=GAP(y),x0=o.px??XH(y),b=o.bas??0,e=(o.eff??0),tr=e*(.004*Math.sin(l*31)+.003*Math.sin(l*47+1)),re=.010*Math.sin(l*1.9),z=-G+(o.dz??.135),hk=mix(.90,.44,b)+tr+re*.4,yw=o.yaw??-mix(.22,.42,ss(60,95,y));
  const q9=ss(66,92,y),hh=s=>[x0+s*(s<0?mix(o.ec??.34,.19,q9):(o.ec??.34)),(o.hy??.98)-b*.30-(s<0?.05*q9:0),-G+.022],pk=o.prise??1;
  return PP(n,{p:[x0,0,z],yaw:yw,hk,lean:-.10+.05*b+(o.lean||0)+tr*2,twist:(o.twist||0)-.10,roll:o.roll||0,hz:0,head:o.head||[-.95,.10+.02*Math.sin(l*1.3),0],lL:o.lL||[.20+.34*b,0,-.05,.08],lR:o.lR||[.11+.34*b,0,-.05,-.06],kL:[.25,.1,1],kR:[-.25,.1,1],...(o.po||{})},fc,o.pins||[['L',hand('L',hh(1),[.75,-.55,0],[0,0,-1],[.12,.08,.10,.16,.25],[.9,-.2,.5]),pk],['R',hand('R',hh(-1),[mix(-.75,-.25,q9),mix(-.55,-.95,q9),0],[0,0,-1],[.12,.08,.10,.16,.25],[mix(-.9,-.35,q9),mix(-.2,-.8,q9),.5]),pk]],x)};
const HAUT=(px,y)=>[['L',hand('L',[px+.36,.80,-GAP(y)+.022],[.75,-.55,0],[0,0,-1],[.12,.08,.10,.16,.25],[.9,-.2,.5]),1],['R',hand('R',[px-.02,1.66,-GAP(y)+.022],[-.12,1,0],[0,0,-1],[.12,.10,.12,.18,.25],[-.9,.1,.6]),1]];
const EFF={...FORT,lid:.70,teeth:.040,m:.105};
cue(0,'silence',-15,{end:LEN});mus('labeur3',0,T(14)-.4);mus('dernier',T(14)-.2,LEN);
// forty centimetres
Q('j1',T(1)-.10,'rue',{dof:.35,cam:cam([0,[2.55,.98,-.12],[-.55,.96,-.12],36,0],[3.1,[2.15,.98,-.14],[-.55,.96,-.14],36,0]),go:(t,l)=>R(60,{vide:LOI([-.2,0,.1],.9),gc:[0,1.2,1.0]})});
cue(T(1)+.1,'pas_nus',-9,{end:T(1)+1.1});cue(T(2)+.15,'dos_metal',-6);
const FC=(a,b,dy=0,mm_=28)=>cam([0,[-.30,1.20+dy,2.55],[-.42,1.10+dy,-.1],mm_,0],[a,[-.34,1.18+dy,2.55-b],[-.44,1.10+dy,-.1],mm_+1,0]);
// over her shoulder: his face, his bent legs, the metal behind him
const F2=(a,b,dy=0,mm_=31)=>cam([0,[-2.20,1.22+dy,1.70],[-.42,.90+dy,-.02],mm_,0],[a,[-2.20+b,1.20+dy,1.70-b*.9],[-.42,.90+dy,-.02],mm_+1,0]);
Q('j2',T(2)-.06,'rue',{dof:.25,cam:FC(1.2,.10,.06),go:(t,l)=>{R(60,{vide:p=>Math.abs(p[2])<.75&&p[0]<1.3&&p[0]>-1.2});const k=sm(l/1.15),x=mix(.62,XH(60),k),w_=l*5.2;const c=Math.sin(w_),d=1-k;DOSM('z60',60,l,{px:x,prise:sm((l-.6)/.5),dz:mix(.20,.135,k),yaw:-.35,lL:[.06,Math.max(0,c)*.07*d,0,.07+.10*c*d],lR:[.03,Math.max(0,-c)*.07*d,0,-.06-.10*c*d],po:{roll:.05*Math.sin(w_)*d}},ZF)}});
Q('j3',T(3)-.20,'rue',{dof:.4,cam:F2(3.6,.26,.08,30),go:(t,l)=>{R(60);const k=sm((l-.7)/.9);DOSM('z60',60,l,{bas:.55*k,head:[mix(-.15,-1.02,sm((l-1.2)/.7)),.08,0]},{...DOUX,lid:.40},{blink:K.clin(l,2.6)})}});
// push
cue(T(3)+.05,'effort',-5);cue(T(3)+1.7,'glisse',-10,{end:T(3)+2.3});cue(T(3)+.4,'metal_lent',-9,{end:T(4)-.4});
Q('j4',T(3)+1.55,'rue',{dof:.45,shake:[[T(3)+.1,.25]],cam:cam([0,[-1.46,1.14,1.06],[-.34,1.12,-.10],30,0],[1.7,[-1.40,1.13,1.0],[-.35,1.11,-.10],32,0]),go:(t,l)=>{R(60);const k=sm(l/.5);DOSM('z60',60,l,{bas:.55+.10*k,eff:k,head:[mix(-1.0,-.50,k),-.10*k,0]},l<.15?ZF:EFF)}});
Q('j4b',T(4)-.18,'rue',{dof:.45,cam:cam([0,[.95,.26,1.35],[-.22,.24,.10],33,0],[2.3,[.88,.24,1.25],[-.24,.24,.10],35,0]),go:(t,l)=>{R(60,{nina:1});const g=.07*sm((l-.35)/.4)+.05*sm((l-1.35)/.35);DOSM('z60',60,l,{bas:.64,eff:1,lL:[.42+g,0,-.35,.08],lR:[.32+g*.6,0,-.25,-.06]},EFF)}});
// year seventy: seven millimetres
cue(T(4)+.05,'craie',-9,{end:T(4)+.9});cue(T(6)-.1,'craie',-9,{end:T(6)+.8});
Q('j5',T(5)-.14,'rue',{dof:.3,cam:F2(1.4,.14,.08,30),go:(t,l)=>{R(70);DOSM('z60',70,l+20,{bas:.62,eff:.8,head:[-.80,.0,0]},{...EFF,teeth:.02})}});
const TL=(y,k)=>{const G=GAP(y);INS('traits',S_.traitG,[...Array(Math.floor(y))].map((_,i)=>({p:[.52+.02*Math.sin(i*3.1),.0045,-GAP(i)],r:[0,.05*Math.sin(i*2.3),0],s:[1+.10*Math.sin(i*1.7),1,1]})).concat(k>0?[{p:[.24+.28*k,.0045,-G],r:[0,.01,0],s:[k,1,1]}]:[]),0)};
Q('j6',T(7)-.18,'rue',{dof:.45,cam:cam([0,[1.35,.86,.12],[.44,.0,-.40],36,0],[4.3,[1.20,.72,.02],[.44,.0,-.38],41,0]),go:(t,l)=>{const k=clamp((l-2.35)/.55);R(70,{traits:0,g:0,nina:0});TL(70,k);if(l>1.7&&l<3.9){const q=sm((l-1.7)/.5)*(1-sm((l-3.2)/.6)),tip=[.24+.56*k-.02,.012+.10*(1-q),-GAP(70)+.05*(1-q)];K.CRAIE('z60','craie3',2.6,{p:[.62,0,.42],yaw:PI,ici:1,tete:.2},tip,ZF,{})}}});
// year eighty
cue(T(7)+.05,'craie',-9,{end:T(7)+.8});cue(T(9)+.12,'genoux',-3);
Q('j7',T(9)-.10,'rue',{dof:.3,cam:F2(2.4,.22,.06,32),go:(t,l)=>{R(80);DOSM('z99',80,l+40,{bas:.66,eff:1,head:[-.70,.08,.05]},{...EFF,lid:.62})}});
// his knees give way
Q('j8',T(10)-.10,'rue',{dof:.3,shake:[[T(9)+.42,.5]],cam:cam([0,[.75,.80,2.05],[-.38,.74,-.05],28,0],[.5,[.73,.74,2.0],[-.36,.64,-.02],28,0],[1.2,[.70,.72,1.95],[-.36,.62,-.02],29,0]),go:(t,l)=>{R(80);const k=inn(clamp((l-.12)/.42)),s=l>.54?.02*Math.exp(-(l-.54)*8)*Math.sin((l-.54)*30):0;DOSM('z99',80,l,{bas:.66+.24*k,eff:1-k,hy:mix(.98,.86,k),dz:.135+.02*k,lean:.18*k,lL:[mix(.32,.10,k),0,.1,.10],lR:[mix(.22,-.02,k),.0,.6*k,-.08],po:{hk:mix(.60,.27,k)+s,kL:[.3,-.2,1],kR:[-.35,-.2,1]},head:[mix(-.7,-.25,k),mix(.08,.55,k),.06]},{...TRI,lid:mix(.62,.80,k)})}});
// she is looking at him
Q('j9',T(10)+1.02,'rue',{dof:.6,cam:cam([0,[-1.80,.95,1.16],[-.42,.80,-.02],30,0],[1.1,[-1.76,.95,1.12],[-.42,.86,-.02],31,0]),go:(t,l)=>{R(80);const k=sm((l-.35)/.7);DOSM('z99',80,l,{bas:.86,hy:.86,lean:.16*(1-k),lL:[.10,0,.1,.10],lR:[-.02,0,.6,-.08],po:{hk:mix(.27,.30,k),kL:[.3,-.2,1],kR:[-.35,-.2,1]},head:[mix(-.25,-1.05,k),mix(.50,-.22,k),.05]},{...TRI,lid:mix(.78,.34,k),in:.07})}});
Q('j10',T(10)+2.15,'rue',{dof:.7,cam:cam([0,[-.24,.80,.16],[-.875,.985,-.01],50,0],[1.2,[-.28,.82,.15],[-.875,.985,-.01],54,0]),go:(t,l)=>R(80,{g:0,oeil:1,nf:{lx:-.55,ly:-.02}})});
cue(T(11)-1.15,'effort',-7);
Q('j11',T(11)-.12,'rue',{dof:.3,cam:F2(1.2,.12,-.04,32),go:(t,l)=>{R(80);const k=sm((l-.05)/.85);DOSM('z99',80,l+3,{bas:mix(.90,.62,k),hy:mix(.86,.98,k),eff:1,lean:.16*(1-k),lL:[mix(.10,.30,k),0,.0,.09],lR:[mix(-.02,.20,k),0,.6*(1-k),-.07],po:{hk:mix(.30,.61,k)},head:[-.85,mix(-.15,.02,k),.05]},EFF)}});
// year ninety
Q('j12',T(12)-.12,'rue',{dof:.35,cam:F2(1.6,.16,.09,34),go:(t,l)=>{R(90);DOSM('z99',90,l+60,{bas:.60,eff:.8,head:[-.95,.02,.02]},{...ZF,lid:.55})}});
Q('j13',T(13)-.14,'rue',{dof:.7,cam:cam([0,[-.74,1.14,1.62],[-.78,1.10,.0],36,0],[3.3,[-.76,1.11,1.42],[-.80,1.06,.0],40,0]),go:(t,l)=>{R(90,{g:0});DOSM('z99',90,l+63,{bas:.76,px:-.715,eff:.3,yaw:-.62,pins:HAUT(-.715,90),head:[-.95,.18+.03*Math.sin(l*1.6),0]},{...DOUX,lid:.46},{blink:K.clin(l,1.6)})}});
Q('j14',T(14)-.20,'rue',{dof:.15,cam:cam([0,[-.20,4.1,.95],[-.50,.60,-.10],38,0],[4.4,[-.26,3.9,.80],[-.52,.60,-.10],41,0]),go:(t,l)=>{R(90,{fumee:.5});DOSM('z99',90,l+66,{bas:.60,eff:.9,head:[-.95,-.05,0]},EFF)}});
// year ninety-nine
Q('j15',T(15)-.14,'rue',{dof:.3,cam:F2(1.6,.12,.09,33),go:(t,l)=>{R(99);DOSM('z99',99,l+80,{bas:.60,eff:.7,head:[-1.0,.02,.03]},{...TRI,lid:.52})}});
Q('j16',T(16)-.18,'rue',{dof:.75,cam:cam([0,[-.77,1.10,1.30],[-.80,1.08,.0],42,0],[2.0,[-.775,1.09,1.20],[-.805,1.065,.0],45,0]),go:(t,l)=>{R(99,{g:0});DOSM('z99',99,l+82,{bas:.80,px:-.700,eff:.3,yaw:-.70,pins:HAUT(-.70,99),head:[-.90,.10,0]},{...DOUX,lid:.44})}});
// the same centimetre as on the first day
// (the edit puts here the picture of chapter 3: his hands, one centimetre from her cheeks)
Q('j17',T(17)-1.95,'rue',{dof:.25,cam:cam([0,[-.605,1.30,.11],[-.95,.985,.0],22,0],[3.2,[-.625,1.27,.105],[-.95,.985,.0],24,0]),go:()=>RUE(0,{bus:0,traits:0,g:0,fumee:0})});
Q('j18',T(17)-.12,'rue',{dof:.75,cam:cam([0,[-.775,1.09,1.20],[-.805,1.065,.0],45,0],[2.0,[-.78,1.085,1.12],[-.81,1.05,.0],48,0]),go:(t,l)=>{R(99,{g:0});DOSM('z99',99,l+84,{bas:.80,px:-.700,eff:.3,yaw:-.70,pins:HAUT(-.70,99),head:[-.90,.10,0]},{...TRI,lid:mix(.40,.52,sm(l/1.4))})}});
// nothing left in the arms, nothing in the legs
Q('j19',T(18)-.12,'rue',{dof:.4,cam:cam([0,[.82,1.10,1.55],[-.32,1.0,-.05],28,0],[1.6,[.78,1.08,1.50],[-.32,.97,-.05],29,0]),go:(t,l)=>{R(99);const k=sm((l-.35)/.7);DOSM('z99',99,l+86,{bas:.60,eff:1-.6*k,prise:1-k,head:[-.55,mix(.05,.30,k),.05],roll:.03*k},{...TRI,lid:mix(.55,.74,k)})}});
Q('j20',T(19)-.10,'rue',{dof:.4,cam:cam([0,[.80,.42,1.35],[-.28,.40,.05],34,0],[1.3,[.77,.41,1.30],[-.28,.38,.05],35,0]),go:(t,l)=>{R(99);const s=.010*Math.sin(l*34)+.007*Math.sin(l*51+2);DOSM('z99',99,l+88,{bas:.62+.05*l,eff:2,prise:0,lL:[.41,0,-.05,.08+s],lR:[.31,0,-.05,-.06-s],head:[-.5,.32,.05]},{...TRI,lid:.74})}});
cue(T(19)+.55,'souffle',-8);
Q('j21',T(20)-.10,'rue',{dof:.65,cam:cam([0,[-1.40,1.22,1.02],[-.40,1.235,-.05],33,0],[1.9,[-1.32,1.21,.94],[-.40,1.235,-.05],35,0]),go:(t,l)=>{R(99,{g:0});const k=sm((l-.25)/.6),c=sm((l-1.05)/.35);DOSM('z99',99,l+90,{bas:.62,eff:.6+.6*k,prise:.0,head:[mix(-.5,-.95,k),mix(.30,.0,k)-.10*c,0]},{...ZF,lid:mix(.72,mix(.30,1,c),k),in:.02,m:.07,bend:.006*k})}});
// (books, sea, song, birthdays: pictures of the years before, put here by the edit)
Q('flash',T(24)-.16,'rue',{dof:.65,cam:cam([0,[-1.40,1.22,1.02],[-.40,1.235,-.05],35,0],[4.9,[-1.32,1.21,.94],[-.40,1.235,-.05],40,0]),go:(t,l)=>{R(99,{g:0});DOSM('z99',99,l+92,{bas:.62,eff:1.2,prise:0,head:[-.95,-.10,0]},{...ZF,lid:1,m:.07,bend:.006})}});
// a hundred years
cue(T(24)-.05,'effort2',-5);cue(T(24)+.1,'metal_lent',-6,{end:LEN-.3});
Q('j22',T(24)+2.55,'rue',{dof:.2,shake:[[T(24)+.1,.3]],cam:cam([0,[1.6,.55,4.6],[-.75,1.20,-.6],29,0],[2.7,[1.25,.55,3.9],[-.72,1.15,-.5],30,0]),go:(t,l)=>{R(99);const k=sm(l/.6);DOSM('z99',99,l+97,{bas:.66,eff:1.6*k,prise:k,hy:1.0,head:[mix(-.95,-.25,k),mix(-.1,-.34,k),0]},EFF)}});
Q('j23',LEN,'rue',{dof:.6,cam:cam([0,[-1.40,1.22,1.02],[-.40,1.235,-.05],33,0],[2.6,[-1.32,1.21,.94],[-.40,1.235,-.05],37,0]),go:(t,l)=>{R(99,{g:0});const k=sm((l-1.0)/.7);DOSM('z99',99,l+100,{bas:.66,eff:1.6*(1-k),hy:1.0,head:[mix(-.25,-1.0,k),mix(-.34,.04,k),0]},{...EFF,lid:mix(.80,1,k),teeth:.04*(1-k),m:mix(.105,.06,k),in:mix(-.07,.03,k),up:0})}});
