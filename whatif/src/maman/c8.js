// 8. Elle
import {act,w,W,A,M,D,FPS,put,at,head,palm,face,talk,blink,wear,bagAt,bagIn,crack,set,prop,busAt,inBus,fx,snow,words,say,end,mid,shot,cue,events,E,K,now,S_} from '../maman.js';
import * as L from './lib.js';import{GEL,busE,tiltOf,RB,SAM,R0,gens,tire,platre}from'./pont.js';const{add,sub,mul,norm,mix,mixv,clamp,ss,euler,hand,G,B,mv2,cf,lin,punch,late,walkTo,runTo,trail,br,SHRUG,STRAP,PALMUP,POINT,DOWN,HIP,FALL,CROUCH,FLY,SIT,UP,SCARE,KNEEL,CHEER}=L;
const PI=Math.PI,H2=PI/2,I=M.I3,PT='pont',st='street';const P=(n,o,fc,x)=>{const a=put(n,o,fc);if(x)face(a,fc,x);return a},HERO=(o,fc,x)=>P('hero',o,fc,x);
const pr=(n,p,R=I,k=1)=>{const g=prop(n,S_[n]);W.mat4(g,p,R,[k,k,k]);return g};const puff=(t,p,n=30,r=.9,s=.1,seed=1)=>({k:'puff',t,p,n,r,s,life:.9,seed});
const PO=(name,to,o)=>{const g=o.go;shot(name,to,{set:PT,mood:GEL,...o,go(t,l,u){if((o.set||PT)===PT){w.sets.pont.fix.visible=false;snow(t,[w.cam.position.x,0,w.cam.position.z],.35)}g(t,l,u)}})};
const CE=-6.2,sw=t=>.014*Math.sin(t*2.1),SUSP=(t,c=CE,o)=>{const b=busE(c,tiltOf(c)+sw(t));gens(t,b,'scared',o);return b};
const MB={p:[1.05,0,1.0],yaw:PI+.55},MSAC=(t,o={},fc='tender',x)=>{const m=P('mum',{...MB,...br(t),aR:{w:[.14,-.55,.42],f:[.1,-.3,1],a:[-.9,.2,0],curl:G},aL:DOWN,head:[0,.05,0],...o},fc,x);bagIn(m,'R',MB.yaw,.03*Math.sin(t*3));crack(5,MB.p[0],MB.p[2],1.2);return m};
say(0,.45);const kk=mid(0,.50);
PO('elle',mid(0,.40),{fadeIn:.3,cam:mv2([3.5,.7,-3.5],[3.2,.75,-3.0],[.8,1.05,.2],[.8,1.1,.2],30,32,lin),go(t){const b=SUSP(t);tire(t,b,{k:.8,o:{head:[-.8,0,0]}});MSAC(t)}});cue(.1,'wind',-14,{end:4});
PO('unemain',end(0)+.16,{cam:mv2([1.95,.75,-.45],[1.8,.7,-.25],[1.22,.72,.8],[1.2,.75,.8],36,42,punch),go(t){MSAC(t)},over:(c,t)=>t>kk&&words(c,'800 KG',t-kk,{x:.24,y:.22,size:210,col:'#ffc93f'})});cue(kk+.05,'boom',-6);
say(1,now()+.10);
PO('question',end(1)+.20,{cam:cf([0,1.36,-1.30],PI,-1.35,-1.24,1.25,1.12,.0,38,42),go(t,l){const b=SUSP(t);tire(t,b,{k:.7,fc:'puzzled',o:{head:[-.45,0,0]},x:{blink:blink(l,.5)}})}});
// every morning
say(2,now()+.06);
{const T=[['bebe',.40,-.02],['petit',.60,.0],['moyen',.80,.0],['hero',1,0]],a=now(),e=end(2)+.40;T.forEach(([n,S],i)=>PO('matin'+i,a+(e-a)*(i+1)/4,{set:st,mood:i<3?'past':'morning',flash:1,cam:mv2([.10+.25*(i%2),.85+.16*i,3.0],[.08+.2*(i%2),.85+.16*i,2.65],[.05,.62+.5*S,.3],[.05,.62+.5*S,.3],36,40,punch,i%2?.04:-.04),go(t,l){const m=P('mum',{...(S<.7?KNEEL:br(t)),p:[-.52,0,.0],yaw:.75,lean:.12,aL:{w:[.02,-.38,.62],f:[-.3,-.35,.9],a:[-.95,.1,-.25],pole:[.7,-.9,-.3],curl:G},aR:DOWN,head:[0,.12,0]},'tender');bagIn(m,'L',-.5,.05*Math.sin(l*7)*Math.exp(-l*2));P(n,{p:[.48,0,.42],yaw:-1.5,...br(t),aL:PALMUP,aR:PALMUP,head:[0,-.10,0]},['happy','happy','smile','calm'][i])}}));for(let i=0;i<4;i++)cue(a+(e-a)*i/4,'shutter',-9)}
// the bag goes on
say(3,now()+.12);const on=mid(3,.24),fe=mid(3,.40);const FEET=k=>-.10*k;
const HB=(t,k,b,o={},fc='calm',x)=>{const z=RB(b)[2]+.60;const a=tire(t,b,{k:.55,fc,o:{p:[0,FEET(k),z],...o},x});return a};
PO('pose',mid(3,.36),{shake:[[on,1.2]],cam:mv2([2.3,1.35,-2.5],[2.0,1.4,-2.2],[.2,1.2,-.7],[.15,1.2,-.7],35,38,punch),go(t){const b=SUSP(t,CE,{all:0}),a=HB(t,0,b,{head:[-.3,0,0]},'puzzled'),k=ss(on-.35,on,t);P('mum',{p:[.32,0,-.28],yaw:PI+.25,...br(t),lean:.10,aL:{w:[-.08,-.12,.62],f:[-.2,.1,1],a:[-.9,.2,.2]},aR:{w:[-.08,-.12,.62],f:[-.2,.1,1],a:[-.9,.2,.2]},head:[0,.12,0]},'tender');if(t>on)wear(a);else{const q=at(a,'chest',[0,.985,-.215]);bagAt(add(q,[.10*(1-k),.35*(1-k),.35*(1-k)]),euler(PI,0,0))}}});cue(on,'thud',-3);
PO('enfoncent',mid(3,.76),{shake:[[fe,2.4]],cam:mv2([1.05,.30,.55],[.95,.24,.35],[0,.16,-1.15],[0,.12,-1.15],38,43,punch),go(t){const b=SUSP(t,CE,{all:0}),k=1-Math.exp(-Math.max(0,t-fe)*16);const a=HB(t,k,b);wear(a);const z=RB(b)[2]+.45;crack(0,0,z,1.7*k);fx(t,[puff(fe,[0,.02,z],40,1.1,.09),{k:'plate',t:fe,p:[0,.02,z],n:30,v:1.6,up:2.6,s:.05,r0:.2,life:1.8}])}});cue(fe,'HIT',1);
PO('glisseplus',end(3)+.25,{cam:cf([0,1.29,-1.32],PI,1.32,1.22,1.25,1.12,-.02,38,42),go(t,l){const b=SUSP(t,CE,{all:0});crack(0,0,-1.1,1.7);wear(HB(t,1,b,{},['wow','calm',ss(.3,.6,l)],{blink:blink(l,.75)}))}});
say(4,now()+.12);
PO('droit',end(4)+.35,{cam:mv2([-.95,1.62,-1.55],[-.80,1.60,-1.45],[.32,1.55,-.35],[.32,1.57,-.35],40,45),go(t,l){const b=SUSP(t,CE,{all:0});crack(0,0,-1.1,1.7);wear(HB(t,1,b,{head:[-.3,0,0]},'calm'));P('mum',{p:[.62,0,-.45],yaw:PI+.55,...br(t),aL:{w:[-.02,-.05,.55],f:[-.2,.1,1],a:[-.4,-.9,0]},aR:DOWN,head:[0,.08,0]},'tender',{talk:talk(4,t),blink:blink(l,1.2)})}});
// the pull --------------------------------------------------------------------------
say(5,now()+.30);const p0=mid(5,.62),wh=()=>mid(7,.35);
const TIR=(t,b,fc='angry',o={})=>{const z=RB(b)[2]+.60;const a=tire(t,b,{k:1,fc,o:{p:[.006*Math.sin(t*44),-.05,z],...o}});wear(a);return a};
PO('tires',end(5)+.30,{shake:[[p0,2.4]],lines:2,cam:mv2([1.5,.50,.9],[1.7,.55,1.2],[0,1.15,-1.1],[0,1.15,-1.0],38,34,K),go(t){const c=CE+.5*ss(p0,p0+.5,t),b=SUSP(t,c);crack(0,0,-1.1,1.7);crack(1,0,-.9,2.2*ss(p0,p0+.1,t));TIR(t,b,'angry');fx(t,[puff(p0,[0,.05,-1.0],50,1.5,.12),{k:'plate',t:p0,p:[0,.05,-1],n:30,v:2,up:3,s:.06,r0:.3,life:2}])}});cue(p0,'HIT',2);cue(p0-.5,'strain',-5);
say(6,now()+.05);const m1=mid(6,.52),m2=mid(6,.82);const CC=t=>CE+.5+1.0*ss(end(5)+.3,m1,t)+1.0*ss(m1,m2,t)+.5*ss(m2,m2+.6,t);
const PAS=(t)=>{for(let i=0;i<5;i++){const c=CE+.6+i*.62;if(CC(t)>c)crack(i,i%2?.14:-.14,c+4.75,1.0)}};
PO('remonte',m1-.05,{shakeC:.15,cam:mv2([9.4,1.3,-9.6],[8.8,1.3,-8.8],[0,.9,-3.6],[0,1.0,-3.2],30,31,lin),go(t){const b=SUSP(t,CC(t));PAS(t);TIR(t,b)}});cue(now()-1.2,'metal',-7);cue(now()-1.0,'heavy',-4);
PO('unm',m2-.05,{shakeC:.12,cam:mv2([-2.4,.6,1.6],[-2.3,.65,2.2],[0,1.1,-.4],[0,1.1,.3],34,35,lin),go(t){const b=SUSP(t,CC(t));PAS(t);TIR(t,b)},over:(c,t)=>words(c,'1 M',t-m1,{x:.22,y:.24,size:250,col:'#7fe08a'})});cue(m1,'heavy',-2);cue(m1+.05,'drumhit',-6);
PO('deuxm',end(6)+.35,{shakeC:.12,cam:mv2([2.5,1.35,1.9],[2.4,1.35,2.9],[0,1.15,.55],[0,1.15,1.5],38,41,lin),go(t){const b=SUSP(t,CC(t));PAS(t);TIR(t,b,'strain')},over:(c,t)=>words(c,'2 M',t-m2,{x:.80,y:.24,size:270,col:'#7fe08a'})});cue(m2,'heavy',-1);cue(m2+.05,'drumhit',-5);
say(7,now()+.10);const wt=mid(7,.55),CD=t=>mix(-3.2,-.3,ss(now7,wt,t));const now7=end(6)+.35;const BR=t=>{const c=CD(t),b=busE(c,t<wt?.10*(1-ss(now7,wt,t)):-.02*Math.sin((t-wt)*20)*Math.exp(-(t-wt)*5)*0);return b};
PO('quatre',end(7)+.35,{shake:[[wt,2.6]],cam:mv2([6.2,.65,-2.4],[6.6,.8,-1.8],[0,.95,-1.2],[0,1.0,.2],33,32,K),go(t){const b=BR(t);gens(t,b,t<wt?'scared':'happy',{sam:t<wt?'sad':'happy'});TIR(t,b,t<wt?'angry':'strain');fx(t,[0,1].map(i=>puff(wt,[.6,.05,i?2.0:-3.0],30,1.0,.11,i)))}});cue(wt,'HIT',-2);cue(wt+.1,'metal',-8);
// Samir --------------------------------------------------------------------------------
const BP=()=>{const b=busE(-.3,0);return b};const SP=[2.30,0,1.4],HQ=[2.95,0,1.4];// they stand beside the bus, camera from +z
const KIDS=(t,fc='smile')=>[['k1',.9,-3.2,.6],['k4',4.4,-1.8,-.4],['k2',3.4,-2.6,-.1],['k3',1.9,-2.4,.2]].forEach(([n,x,z,y],i)=>P(n,{p:[x+.6,0,z],yaw:y,...br(t+i)},fc));
const SA=(t,o={},fc='smile',x)=>{SAM({p:SP,yaw:H2,...br(t),...o},fc);if(x)face(act.samir,fc,x)},HE=(t,o={},fc='smile',x)=>{const a=HERO({p:HQ,yaw:-H2,...br(t),...o},fc,x);wear(a);crack(0,HQ[0],HQ[2],1.1);return a};
say(8,now()+.10);
PO('sort',mid(8,.44),{cam:mv2([6.6,1.25,1.2],[6.2,1.3,.9],[1.5,1.2,-2.6],[1.7,1.2,-1.8],31,33,lin),go(t,l){BP();KIDS(t,'happy');SAM({...walkTo(t,now8-.4,[1.3,0,-3.4],.36,1.0,.98).P,aR:DOWN,aL:{w:[-.22,-.40,.40],f:[-.8,.25,.35],a:[-.2,.9,.2],pole:[.6,-1,-.2],curl:[.6,.6,.6,.6,.5]}},'smile')}});const now8=end(7)+.35;
const PM=[2.63,1.42,1.62],RH=()=>hand('R',[PM[0]-.03,PM[1],PM[2]],[-.10,1,.05],[1,0,0],[.05,.05,.05,.05,.1]);
PO('lautre',end(8)+.20,{cam:mv2([2.75,1.58,2.95],[2.72,1.57,2.75],[2.36,1.38,1.45],[2.36,1.40,1.45],38,42,punch),go(t,l){BP();KIDS(t);const k=ss(.35,.6,l);SA(t,{aR:k>.02?hand('R',mixv([2.45,.95,1.70],[PM[0]-.03,PM[1],PM[2]],k),[-.10,1,.05],[1,0,0],[.05,.05,.05,.05,.1]):DOWN},'smile',{blink:blink(l,1.2)});HE(t,{},'sad')}});
say(9,now()+.15);
PO('doucement',end(9)+.25,{cam:mv2([2.50,1.55,2.85],[2.55,1.55,2.65],[2.90,1.38,1.45],[2.90,1.40,1.45],38,43),go(t,l){BP();SA(t,{aR:RH()},'smile',{talk:talk(9,t)});HE(t,{aL:L.CHEST,aR:DOWN},'sad',{blink:blink(l,.6)})}});
say(10,now()+.10);const tc=mid(10,.40);
const DG=k=>hand('L',[mix(2.86,PM[0]+.115,k),PM[1]-.01,PM[2]],[-1,.06,0],[0,-1,0],[0,.85,.95,1.0,.7]);
PO('doigt',mid(10,.52),{cam:mv2([2.72,1.46,2.30],[2.70,1.45,2.18],[2.67,1.43,1.6],[2.67,1.43,1.6],44,50,lin),go(t){BP();SA(t,{aR:RH()},'smile');HE(t,{aL:DG(ss(tc-.7,tc,t))},'smile')}});cue(tc,'bell',-10);
PO('plusbeau',end(10)+.45,{cam:mv2([2.65,1.35,5.3],[2.65,1.35,4.8],[2.65,1.15,1.4],[2.65,1.15,1.4],33,34,lin),go(t,l){BP();KIDS(t,'happy');SA(t,{aR:RH()},'laugh');HE(t,{aL:DG(1)},'happy')}});
// the coat --------------------------------------------------------------------------------
const CO=[5.08,0,2.98],MQ=[4.6,0,2.4],MY=-.9;const MU=(t,o={},fc='tender',x,n='mum')=>P(n,{p:MQ,yaw:MY,...br(t),head:[0,.05,0],...o},fc,x),HM=(t,o={},fc='calm',x)=>{const a=HERO({p:[3.45,0,3.25],yaw:PI-.95,...br(t),...o},fc,x);wear(a);return a};
say(11,now()+.15);
PO('deboutonne',mid(11,.48),{cam:mv2([3.55,1.35,4.0],[3.65,1.32,3.8],[4.55,1.18,2.45],[4.55,1.12,2.45],36,41),go(t,l){BP();const y=1.16-.16*ss(.2,1.5,l),d=[Math.sin(MY),0,Math.cos(MY)],c=[MQ[0]+d[0]*.20,y,MQ[2]+d[2]*.20],s=[Math.cos(MY),0,-Math.sin(MY)];MU(t,{aL:hand('L',add(c,mul(s,.05)),[-s[0],.35,-s[2]],mul(d,-1),[.5,.7,.8,.8,.5]),aR:hand('R',add(c,mul(s,-.05)),[s[0],.35,s[2]],mul(d,-1),[.5,.7,.8,.8,.5]),head:[0,.25,0]},'calm')}});for(let i=0;i<3;i++)cue(end(10)+.8+i*.45,'button',-14);
PO('vieux',end(11)+.15,{cam:mv2([3.0,1.25,5.75],[3.1,1.25,5.5],[4.1,1.1,2.8],[4.1,1.1,2.8],33,35),go(t,l){BP();HM(t,{},'puzzled');MU(t,{aL:{w:[-.10,-.14,.30],f:[-.6,.6,.2],a:[.2,.3,-.9],curl:G},aR:{w:[-.10,-.14,.30],f:[-.6,.6,.2],a:[.2,.3,-.9],curl:G}},'tender')}});
say(12,now()+.12);const cb=mid(12,.34);events.coat=cb;
const M2=(t,o={},fc='tender',x)=>{pr('manteau',CO,euler(.5,0,0));pr('barres',[CO[0]+.15,.02,CO[2]-.1]);crack(1,CO[0],CO[2],2.6);return MU(t,o,fc,x,'mum2')};
PO('tombe',mid(12,.60),{shake:[[cb,3.4]],lines:0,cam:mv2([3.5,.55,4.6],[3.4,.6,4.9],[4.75,.85,2.4],[4.75,.9,2.4],33,30,K),go(t){BP();const q=t-cb;if(q<0){MU(t,{aL:L.BACK,aR:L.BACK},'calm');act.mum&&0;const g=pr('manteau',[CO[0],Math.max(0,1.0*(1-Math.pow((t-now12)/(cb-now12),2))),CO[2]],euler(.5,.3,0));if((t-now12)>.06){act.mum.g.visible=false;P('mum2',{p:MQ,yaw:MY,...br(t),aL:L.BACK,aR:L.BACK},'calm')}}else{M2(t,{},'calm');crack(1,CO[0],CO[2],2.6*(1-Math.exp(-q*20)))}HM(t,{},q<0?'puzzled':'shock');fx(t,[puff(cb,CO,90,2.2,.16),{k:'plate',t:cb,p:[CO[0],.02,CO[2]],n:50,v:2.8,up:4.2,s:.09,r0:.4,life:2.4}])}});const now12=end(11)+.15;cue(cb,'HIT',3);
PO('tremble',end(12)+.40,{shakeC:.9,cam:mv2([26,5.5,27],[25,5.2,26],[0,-3,0],[0,-3,0],28,28,lin),go(t,l){const b=busE(-.3,0);W.mat4(b,[0,.10*Math.abs(Math.sin(l*16))*Math.exp(-l*1.6),-.3],euler(-H2,0,0));M2(t);HM(t,{},'wow');KIDS(t,'scared');fx(t,[{k:'plate',t:mid(12,.6),p:[0,-1.2,5.6],n:40,v:1.2,up:.4,s:.30,r0:7,life:3,fl:-70},...[-8,-3,3,8].map((x,i)=>puff(mid(12,.62)+.05*i,[x,-1.4,6.4],26,1.4,.34,i))])}});cue(mid(12,.6),'rumble',-2);
say(13,now()+.12);
PO('grandmere',end(13)+.20,{cam:cf([MQ[0],1.62,MQ[2]],MY,.35,.22,1.2,1.05,.0,42,46),go(t,l){BP();M2(t,{aR:L.CHEST},'tender',{talk:talk(13,t),blink:blink(l,1.0)})}});
say(14,now()+.15);const op=mid(14,.10);
const BRAS={aL:{w:[.38,-.02,.42],f:[.3,.1,1],a:[-.9,.3,.3],pole:[.6,-1,-.3],curl:[.1,.12,.12,.15,.1]},aR:{w:[.38,-.02,.42],f:[.3,.1,1],a:[-.9,.3,.3],pole:[.6,-1,-.3],curl:[.1,.12,.12,.15,.1]}};
PO('bras',end(14)+.20,{cam:mv2([3.85,1.5,5.1],[3.95,1.5,4.8],[4.4,1.2,2.5],[4.4,1.22,2.5],36,38),go(t,l){BP();const k=ss(op,op+.4,t);HM(t,{},'sad');M2(t,B({aL:DOWN,aR:DOWN},BRAS,k),'happy',{talk:t>mid(14,.55)?talk(14,t):0})}});
say(15,now()+.15);
PO('casse',end(15)+.35,{cam:cf([3.45,1.46,3.25],PI-.95,-.40,-.28,1.15,1.0,.0,43,47),go(t,l){BP();HM(t,{aL:L.CHEST,aR:L.CHEST,head:[0,-.02,0]},'cry',{talk:talk(15,t),tear:1+(l*.5)%1})}});
say(16,now()+.15);
PO('tunepeux',end(16)+.40,{cam:cf([MQ[0],1.62,MQ[2]],MY,-.32,-.20,1.15,.92,-.02,43,49),go(t,l){BP();M2(t,{...BRAS},'happy',{talk:talk(16,t),blink:blink(l,.9)})}});
// the hug: she kneels a little, he runs into her arms
say(17,now()+.12);const hg=mid(17,.22),d=[Math.sin(MY),0,Math.cos(MY)],sd=[Math.cos(MY),0,-Math.sin(MY)],HH=add(add(MQ,mul(d,.40)),mul(sd,-.15));
const HUG=(t,k=1,mf='tender',hf='asleep',sq=0)=>{const hp=mixv([3.45,0,3.25],HH,k),c=mixv(hp,MQ,.5);const m=M2(t,{lean:.07,p:MQ,aL:B(1,1,1)&&hand('L',add(HH,add(mul(d,.15),add(mul(sd,.02),[0,1.02,0]))),[-sd[0]*.9,.25,-sd[2]*.9],mul(d,-1),[.2,.2,.2,.2,.2]),aR:hand('R',add(HH,add(mul(d,.16),add(mul(sd,-.03),[0,.90,0]))),[sd[0]*.9,.2,sd[2]*.9],mul(d,-1),[.2,.2,.2,.2,.2]),head:[0,.10,.16]},mf);
  const h=HERO({p:HH,yaw:MY+PI,hk:.985,lean:.07,aL:hand('L',add(MQ,add(mul(d,-.15),add(mul(sd,-.02),[0,1.12+.0*sq,0]))),[sd[0]*.9,.25,sd[2]*.9],d,[.3,.3,.3,.3,.2]),aR:hand('R',add(MQ,add(mul(d,-.15),add(mul(sd,.03),[0,1.00,0]))),[-sd[0]*.9,.2,-sd[2]*.9],d,[.3,.3,.3,.3,.2]),head:[0,.05,.22]},hf);w.bag.g.visible=w.bag.worn.visible=false;bagAt([3.2,.20,3.7],euler(.6,-.15,0));return[m,h]};
PO('elan',hg,{cam:mv2([5.7,1.2,5.4],[5.8,1.2,5.1],[4.0,1.1,2.8],[4.3,1.1,2.6],33,36,lin),go(t,l){BP();const k=ss(0,1,(t-now17)/(hg-now17)),r=runTo(t,now17,[0,0,0],MY+PI,1.5);M2(t,BRAS,'happy');const hp=mixv([3.45,0,3.25],HH,k*.72);HERO({...r.P,p:[hp[0],r.P.p[1],hp[2]],yaw:MY+PI,aL:BRAS.aL,aR:BRAS.aR},'cry');bagAt([3.2,.20,3.7],euler(.6,-.15,0))}});const now17=end(16)+.40;
PO('serres',mid(17,.62),{shake:[[hg,.8]],cam:mv2([4.0,1.72,4.35],[4.02,1.72,4.15],[4.46,1.40,2.5],[4.46,1.42,2.5],37,41,punch),go(t,l){BP();HUG(t,1,'happy','cry')}});cue(hg,'hug',-8);
PO('quinzeans',end(17)+.30,{cam:mv2([4.35,1.62,.75],[4.25,1.60,.85],[4.35,1.36,2.6],[4.35,1.36,2.6],38,42,lin),go(t){BP();HUG(t,1,'tender','happy')}});
say(18,now()+.55);
PO('rien',end(18)+1.5,{fade:.5,cam:mv2([1.8,1.7,9.6],[.6,2.3,12.6],[3.4,1.2,1.4],[2.8,1.6,.4],30,29,lin),go(t,l){BP();HUG(t,1,'tender','happy');KIDS(t,'happy');SAM({p:[1.7,0,1.2],yaw:.9,...br(t),aR:DOWN},'happy')}});
// Monday ----------------------------------------------------------------------------------
say(19,now()+.35);const HM2=[.42,0,.56];
const GIV=(t,o={},x)=>{const m=P('mum',{p:[-.42,0,.05],yaw:.62,...br(t),lean:.05,aL:{w:[.02,-.38,.62],f:[-.3,-.35,.9],a:[-.95,.1,-.25],pole:[.7,-.9,-.3],curl:G},aR:DOWN,head:[.1,.08,0],...o},'tender',x);bagIn(m,'L',-.58,.03*Math.sin(t*3));return m};
PO('lundi',mid(19,.52),{set:st,mood:'morning',fadeIn:.35,label:['LUNDI','7H42'],cam:mv2([2.6,1.25,5.6],[2.2,1.25,5.0],[.1,1.05,.3],[.1,1.08,.3],31,33,lin),go(t){GIV(t);HERO({p:[.62,0,.62],yaw:-1.9,...br(t),aL:PALMUP,aR:PALMUP,head:[0,-.05,0]},'smile')}});cue(end(18)+1.6,'birds',-14);
PO('tusais',end(19)+.18,{set:st,mood:'morning',cam:cf([.62,1.46,.62],-1.3,.55,.40,1.15,1.0,.0,42,46),go(t,l){GIV(t);HERO({p:[.62,0,.62],yaw:-1.3,...br(t),head:[0,.05,0]},'smile',{blink:blink(l,.7)})}});
say(20,now()+.12);
const TIEN=(t,l,fc,o={},x)=>{const p=[.45,1.05,1.0],g=prop('pl_s801',S_.plaque('s801'));W.mat4(g,p,euler(0,-.25,0));HERO({p:[.45,0,.55],yaw:0,...br(t),head:[0,.30,0],aL:hand('L',add(p,[.165,-.02,-.02]),[-.3,.6,.5],[0,0,1],[.8,.9,.9,.9,.4]),aR:hand('R',add(p,[-.165,-.02,-.02]),[.3,.6,.5],[0,0,1],[.8,.9,.9,.9,.4]),...o},fc,x)};
PO('etiquette',end(20)+.12,{set:st,mood:'morning',cam:mv2([.75,1.5,2.3],[.68,1.45,2.1],[.45,1.28,.7],[.45,1.26,.7],38,42),go(t,l){TIEN(t,l,'calm')}});cue(now()-.8,'plate',-12);
say(21,now()+.10);
PO('s801',mid(21,.66),{set:st,mood:'morning',cam:mv2([.47,1.12,1.60],[.45,1.08,1.48],[.45,1.05,1.0],[.45,1.05,1.0],40,46,lin),go(t,l){TIEN(t,l,'smile')}});
PO('decides',end(21)+.40,{set:st,mood:'morning',cam:mv2([1.05,1.55,2.0],[.95,1.52,1.85],[-.0,1.50,.3],[-.0,1.52,.3],38,42),go(t,l){TIEN(t,l,'smile',{head:[-.55*ss(.1,.4,l),.05,0]});P('mum',{p:[-.42,0,.15],yaw:.75,...br(t),head:[0,.08,0]},'happy',{talk:talk(21,t),blink:blink(l,.8)})}});
say(22,now()+.10);const pz=mid(22,.55);
PO('surdos',end(22)+.30,{set:st,mood:'morning',shake:[[pz,1.4]],cam:mv2([1.7,.75,3.6],[1.5,.8,3.3],[.1,1.05,.5],[.1,1.1,.5],34,37,punch),go(t){const k=ss(pz-.25,pz,t);P('mum',{p:[-.62,0,.05],yaw:.75,...br(t)},'happy');const h=HERO({p:[.35,0,.62],yaw:.15,hk:.985-.10*Math.sin(3.14*clamp((t-pz)/.35)),aL:STRAP,aR:STRAP,head:[0,-.05,0]},'grin');wear(h);if(t<pz)w.bag.g.position?.set&&0;crack(0,.35,.62,1.0*(t>pz?1-Math.exp(-(t-pz)*18):0));fx(t,[puff(pz,[.35,0,.62],24,.8,.07)])}});cue(pz,'heavy',-1);
say(23,now()+.35);
PO('ettoi',end(23)+1.9,{set:st,mood:'morning',fade:.8,cam:mv2([.35,1.46,2.35],[.35,1.46,1.62],[.35,1.40,.62],[.35,1.42,.62],38,44,lin),go(t,l){crack(0,.35,.62,1.0);const h=HERO({p:[.35,0,.62],yaw:0,...br(t),aL:STRAP,aR:STRAP,head:[0,.0,.07*ss(D[23]-.6,D[23]-.2,l)]},l>D[23]+.1?'grin':'smile',{talk:0,blink:blink(l,1.0,D[23]+.4)});wear(h)}});
