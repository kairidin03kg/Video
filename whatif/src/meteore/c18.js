// Part 8, "11:04 - 11:32": the two of them in front of the sea, a second date, and the next morning in Paris.
import '../camion/a0.js'; const K=await import('./v.js'); import * as Core from '../maman.js';
const{P,son,V,E,FIN,PARLE,cam,PP,CLIP,ZF,ZF2,PI,PR,S_,euler,hand,add,sub,mul,mm,norm,cross,mix,mixv,clamp,sm,INS,ZC,FEU,LUM,LAMPE,rn,lef,dirY,TASSE,NOEUD,TT,clin,DEB,ASSIS,MARCHE,POSE,TIENT,FIL,CAFE,HAUT,MP,TBP,MAMIE,TRIC,ZOE,PSTONE,CENDRES}=K,H2=PI/2;
await K.BANQUE('t');const X=Core.MOOD;X.haut={...X.aubeB,fogK:.0016};X.hautI={...X.aubeI,fogK:.0016};X.matin={...X.parisJ};X.matinB={...X.parisB};X.toit={...X.parisB,fogK:.0009};
const BD=dirY(.42),BL=lef(.42),BB=(x,y,z=.02)=>add(TBP,add(mul(BL,x),add(mul(BD,z),[0,y,0])));
const COIFFE=a=>{const B=a.sk.B.head,h=K.headOf(a);PR('bonnet',S_.bonnet,h,B.R,1,2)};
// she rocks, he sits on a stone of the heap, both with a coffee
const Z8=add(MP,[.98,0,.02]);
const ELLE=(t,fc,z={})=>{PR('bercante',S_.bercante,add(MP,[0,0,-.24]),mm(euler(0),euler(0,.03*Math.sin(t*1.3))),1,1);const c=add(MP,[0,.80,.36]);PR('tasse2',S_.gobelet,c,euler(0),1,2);MAMIE(t*.6,MP,0,{n:'mamieD',chaise:0,tricot:0,z:{lean:.02*Math.sin(t*1.3),head:[0,.0,0],...z}},fc,TIENT(c,0,.055))};
const LUI=(t,fc,z={},c=add(Z8,[0,.84,.50]))=>{PR('siege',S_.rocheF,add(Z8,[0,.18,-.02]),euler(.4,.2),.31,1);TASSE(c);const a=ASSIS('zi',t,Z8,0,{head:[0,.0,0],...z},fc,TIENT(c,0,.055));NOEUD(a);COIFFE(a);return a};
const COL=(t,tab=1)=>{FEU(HAUT(t,tab?{}:{tab:0}));if(tab){PR('date2',S_.date2,BB(.50,1.40,.045),euler(.42,0,-.05),.95,2);PR('date4',S_.date4,BB(-.02,.575,.05),euler(.42,0,.03),1,2)}};
son(0,'mer_jour',-15,{end:11.4});
P(283,2.02,'haut',cam([0,TT(-.42,-1.5,1.62),TT(-.38,30,-3.2),36,0],[2.0,TT(-.42,-1.2,1.55),TT(-.38,30,-3.2),35,0]),(t,l)=>{COL(t,0);ELLE(t,{lid:.3,m:.1,bend:.02});LUI(t,ZF)},{dof:0});
P(284,3.32,'haut',cam([0,add(Z8,[-.10,1.24,1.75]),add(Z8,[0,1.18,.2]),34,0],[1.3,add(Z8,[-.10,1.24,1.60]),add(Z8,[0,1.18,.2]),34,0]),(t,l)=>{COL(t);const k=sm((l-.35)/.35);ELLE(t,{lid:.9,m:.1,bend:.02});LUI(t,ZF2({lid:mix(.46,.18,k),lx:-.5*k,ly:-.25*k,up:.03*k,m:.09,bend:.014*(1-k)}),{head:[-.62*k,.10*k,0]})},{dof:.4});
P(284,5.52,'haut',cam([0,BB(.30,1.30,1.30),BB(.22,1.22),35,0],[1.0,BB(.06,.86,1.05),BB(.0,.72),35,0],[2.2,BB(.0,.72,.84),BB(-.02,.61),34,0]),(t,l)=>{COL(t)},{dof:0});
const CZ_=(a,f=33)=>cam([0,add(Z8,[-.34,1.28,1.42]),add(Z8,[0,1.24,.22]),f,0],[a,add(Z8,[-.30,1.28,1.28]),add(Z8,[0,1.24,.22]),f,0]);
const CM_=(a,f=32,d=0)=>cam([0,add(MP,[.42,1.28,1.45-d]),add(MP,[.03,1.17,0]),f,0],[a,add(MP,[.36,1.28,1.28-d]),add(MP,[.03,1.17,0]),f,0]);
P(285,6.50,'haut',CZ_(1),(t,l)=>{COL(t);LUI(t,PARLE(ZF2({lid:.12,lx:-.4,in:.05,up:.03,m:.07}),t,285),{head:[-.42,.0,0]})},{dof:.5});
P(286,7.50,'haut',CM_(1),(t,l)=>{COL(t);ELLE(t,PARLE({lid:.62,in:.0,up:.0,m:.11,bend:.012},t,286),{head:[0,.02,0]})},{dof:.5});
P(287,8.80,'haut',CZ_(1.3),(t,l)=>{COL(t);LUI(t,PARLE(ZF2({lid:.22,lx:-.3,in:.09,up:.02,m:.09,bend:-.012}),t,287),{head:[-.34,.04+.05*sm((l-.8)/.3),.04]})},{dof:.5});
P(288,10.12,'haut',CM_(1.3,31,.12),(t,l)=>{COL(t);const k=sm((l-.55)/.4);ELLE(t,PARLE({lid:mix(.30,.36,k),in:-.01,up:.03,lx:.35,m:.12,bend:.014+.026*k},t,288),{head:[.42,-.02,.05*k]})},{dof:.5});
P(288,11.45,'haut',CZ_(1.3,31),(t,l)=>{COL(t);const k=sm((l-.35)/.18),q=sm((l-.75)/.25);LUI(t,ZF2({lid:mix(.24,-.04,k)+.14*q,lx:mix(-.3,.5,q),up:.06*k,in:.03,m:.06,open:.012*k*(1-q),bend:.02*q}),{head:[-.34+.62*q,.02,0]},add(Z8,[0,.84,.50]))},{dof:.5});
// ---------------------------------------------------------------- the next morning
son(11.45,'ville',-14,{end:FIN});
const GENS=t=>{[['papi25',-1.9,-2.2,.05,1.1],['onc78',-2.7,-6.4,.0,1.2],['serveur',1.7,-3.4,PI-.1,1.1],['mam78',-.6,-9.5,.05,1.15]].forEach(([n,x,z,y,v],i)=>{const d=v*(t-11.45),p=[x+Math.sin(y)*d,0,z+Math.cos(y)*d];MARCHE(n,d+i,p,y,{head:[.1*Math.sin(t+i),-.02,0]},{lid:.18,m:.11,bend:.014})})};
const ZS=[3.80,.17,3.24],YS=-1.2,DS=dirY(YS),TBL=[3.18,.757,3.62],CB=add(TBL,[.10,0,-.10]);
P(289,13.22,'matin',cam([0,[-1.6,2.4,8.6],[.6,3.4,-6],36,0],[1.8,[-1.5,1.9,7.6],[.8,2.6,-6],36,0]),(t,l)=>{CAFE();FEU([]);GENS(t);PR('chocZ',S_.gobelet,CB,euler(0),1,1);ZOE(t,ZS,YS,{assis:1})},{dof:0});
son(13.3,'reveil_tic',-6,{end:14.6});
const PETIT=(p,R,s=.032)=>{PR('petit',S_.galetL,p,R,s,2);const x=axisX(R),A=add(p,mul(x,s*.9)),L=[];FIL([A,add(A,add(mul(x,.045),[0,-.004,.01])),add(A,add(mul(x,.085),[0,-.012,-.012]))],{L,k:.03,r:.0032,m:6});INS('laine',S_.laine,L,2)};function axisX(R){return norm([mm(R,euler(0))[0][0],0,mm(R,euler(0))[0][2]])}
P(290,14.62,'matinB',cam([0,add(TBL,[-.58,.30,.62]),add(TBL,[-.02,.08,.0]),34,0],[1.4,add(TBL,[-.50,.26,.54]),add(TBL,[-.02,.085,.0]),33,0]),(t,l)=>{CAFE();FEU([]);LAMPE([2.5,1.9,2.6],1.5);PR('reveil712',S_.reveil712,add(TBL,[-.10,0,.07]),euler(-.62),.92,1);PR('chocZ',S_.gobelet,CB,euler(0),1,1);ZOE(t,ZS,YS,{assis:1,head:[0,.05,0]})},{dof:.5});
const TENU=(c,k=1)=>{const l=lef(YS),f=DS;return['L','R'].map(s=>{const m=s==='L'?1:-1;return[s,hand(s,add(c,add(mul(l,m*.055),add(mul(f,-.015),[0,-.01,0]))),norm(add(mul(f,.85),mul(l,-m*.45))),mul(l,-m),[.75,.8,.85,.9,.6],add(mul(l,m*.6),[0,-.8,0])),k]})};
son(15.4,'gorgee',-1);son(17.35,'tasse_pose',-5);
P(291,17.62,'matinB',cam([0,[2.42,1.36,2.86],[3.72,1.04,3.26],34,0],[3.0,[2.58,1.32,2.94],[3.72,1.05,3.26],33,0]),(t,l)=>{CAFE();FEU([]);LAMPE([2.5,1.9,2.6],1.5);const s=sm((l-.05)/.45)*(1-sm((l-1.55)/.45)),e=sm((l-2.15)/.5),c0=add(ZS,add(mul(DS,.36),[0,.66,0])),c1=add(ZS,add(mul(DS,.245),[0,.715,0])),c=mixv(mixv(c0,c1,s),add(CB,[0,.0,0]),e);PR('chocZ',S_.gobelet,c,mm(euler(YS),euler(0,-.75*s)),1,2);ZOE(t,ZS,YS,{assis:1,head:[0,.04-.16*s+.10*e,0]},{lid:mix(.12,.85,s),up:.02,m:.12,bend:.030},TENU(c),{blink:clin(l,2.0)})},{dof:.45});
// a very small one
const TP=19.55,PI_=add(CB,[-.078,.026,.078]),RP_=euler(.35,.12);son(TP-.55,'siffle',-14,{end:TP});son(TP,'plic',4);son(TP+.02,'tasse_tremble',-10);son(TP+.30,'plic',-6);
const CHUTE=t=>{const e=t-TP;if(e<-.5)return null;if(e<0)return[add(PI_,[-e*.9,-e*9.5,e*2.2]),euler(e*9,e*7)];const b=(q,h,d)=>q>0&&q<d?h*4*(q/d)*(1-q/d):0;return[add(PI_,[0,b(e,.085,.27)+b(e-.27,.022,.14),0]),euler(.35+(1-sm(e/.4))*5,.12+(1-sm(e/.4))*3)]};
P(292,20.92,'matinB',cam([0,add(CB,[-.95,.42,.12]),add(CB,[.28,.13,-.10]),35,0],[1.6,add(CB,[-.80,.36,.12]),add(CB,[.26,.12,-.10]),35,0],[3.3,add(CB,[-.70,.34,.12]),add(CB,[.24,.11,-.10]),35,0]),(t,l)=>{CAFE();FEU([]);LAMPE([2.5,1.9,2.6],1.5);const e=t-TP,j=e>0?Math.exp(-e*9)*Math.sin(e*70):0,q=CHUTE(t);PR('chocZ',S_.gobelet,add(CB,[0,.004*Math.abs(j),0]),euler(0,0,.03*j),1,1);if(q)PETIT(q[0],q[1]);if(e>0&&e<.6)INS('galets',S_.galets,[...Array(7)].map((_,i)=>{const a=i*.9,g=e;return{p:add(PI_,[Math.cos(a)*.35*g,Math.max(-.018,.9*g-4.9*g*g),Math.sin(a)*.35*g]),s:.004,r:[i,g*9,0]}}),2);
  const k=sm((e-.06)/.12),d=sm((e-.35)/.3);ZOE(t,ZS,YS,{assis:1,lean:-.05*k*(1-d)+.08*d,head:[.10*Math.sin(l*1.3)*(1-k),-.04*(1-d)+.24*d,0]},{lid:mix(.14,-.02,k),up:.02+.05*k,ly:-.3*d,m:mix(.12,.08,k),bend:.024*(1-k),open:.020*k},undefined,{blink:e<0?clin(l,.9):0})},{dof:.35,shake:[[TP,.25]]});
P(293,22.72,'matinB',cam([0,add(CB,[-.40,.34,.42]),add(CB,[-.03,.035,.03]),33,0],[1.8,add(CB,[-.28,.26,.32]),add(CB,[-.04,.03,.045]),32,0]),(t,l)=>{CAFE();FEU([]);LAMPE([2.5,1.9,2.6],1.5);PR('chocZ',S_.gobelet,CB,euler(0),1,1);PETIT(PI_,RP_);ZOE(t,ZS,YS,{assis:1,head:[0,.2,0]})},{dof:.4});
son(22.95,'pierre_prise',-8);
P(294,25.02,'matinB',cam([0,[2.56,1.22,2.98],[3.58,.98,3.32],32,0],[2.3,[2.76,1.18,3.02],[3.60,1.00,3.31],31,0]),(t,l)=>{CAFE();FEU([]);LAMPE([2.5,1.9,2.6],1.5);PR('chocZ',S_.gobelet,CB,euler(0),1,1);const u=sm((l-.05)/.5),up=sm((l-1.55)/.3),c=mixv(PI_,add(ZS,add(mul(DS,.40),[0,.70,0])),u);PETIT(c,mm(euler(YS+.3*Math.sin(l*2)),RP_),.036);const l_=lef(YS);ZOE(t,ZS,YS,{assis:1,lean:.05,head:[-.10*up,.10-.42*up,.04]},{lid:.02,up:.04,ly:-.3*(1-up)+.4*up,m:.08+.04*up,bend:.010+.024*up},[['R',hand('R',add(c,add(mul(l_,-.030),[0,-.030,0])),norm(add(mul(DS,.5),[0,.6,0])),norm(add(mul(l_,.7),mul(DS,-.4))),[.95,1.2,1.25,1.3,.9],add(mul(l_,-.6),[0,-.8,0])),1]])},{dof:.5});
// ---------------------------------------------------------------- who throws now
const TR=[-30,-228,215],ZR=add(TR,[.62,.13,0]),GR=add(TR,[-.42,.13,0]);son(25.1,'vent_haut',-18,{end:FIN});son(25.2,'tricote',-12,{end:FIN-.3});son(27.0,'gorgee',-1);
P(294,FIN,'toit',cam([0,add(TR,[.9,.95,3.0]),add(TR,[.28,1.30,0]),35,0],[1.2,add(TR,[1.0,.95,3.3]),add(TR,[.18,1.28,0]),36,0],[3.0,add(TR,[1.1,.90,4.3]),add(TR,[.0,1.22,0]),38,0]),(t,l)=>{K.set('paris');PR('tourP',S_.tourP,[-150,-285,-60],euler(.3),7,0);PR('toitZ',S_.toitZ,TR,euler(0),1,1);FEU([]);
  const s=sm((l-1.55)/.35),w_=.22*Math.sin(t*2.6),h=add(ZR,[-.36,.98,.16]),q=add(h,[w_*.55,-.52,.05]);PSTONE(q,euler(w_*2,.3),.045,'pg',1);const L=[];FIL([h,add(mixv(h,q,.5),[-.035,0,0]),add(q,[-.03,.04,0])],{L,k:.02,r:.006,m:7});FIL([h,add(mixv(h,q,.5),[.035,0,0]),add(q,[.03,.04,0])],{L,k:.02,r:.006,m:7});INS('laine',S_.laine,L,2);
  const a=ZC(t,ZR,0,{sip:.95*s,z:{head:[.06*(1-s),.16*(1-sm((l-.75)/.35))-.02,0]}},ZF2({lid:mix(mix(.24,.44,sm((l-.8)/.3)),.86,s),ly:-.4*(1-sm((l-.75)/.3)),m:.11,bend:.034}),{blink:clin(l,.82)},[['R',hand('R',h,[.1,-.5,.8],[.95,.1,.1],[1.1,1.15,1.2,1.25,.8],[-.7,-.6,-.2]),1]]);COIFFE(a);
  const T_=TRIC(t,GR,.12);DEB('mamieD',t,GR,.12,{head:[.30*Math.sin(t*.9)*.4,.06,0]},{lid:.34,in:.02,up:.02,m:.13,bend:.036},T_.pins)},{dof:0,fadeOut:.35});
