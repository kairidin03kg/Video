// 7. Le pont
import {act,w,W,A,M,D,FPS,put,at,head,palm,face,talk,blink,wear,bagAt,bagIn,crack,set,prop,busAt,inBus,fx,snow,words,say,end,mid,shot,cue,events,E,K,now,S_} from '../maman.js';
import * as L from './lib.js';import{GEL,busE,tiltOf,RB,SAM,R0,gens,tire,givre,platre}from'./pont.js';const{add,sub,mul,norm,mix,mixv,clamp,ss,euler,hand,G,B,mv2,cf,lin,punch,late,walkTo,runTo,trail,br,SHRUG,STRAP,PALMUP,POINT,DOWN,HIP,FALL,CROUCH,FLY,SIT,UP,SCARE,KNEEL}=L;
const PI=Math.PI,H2=PI/2,I=M.I3,PT='pont',st='street',GR='grey';const P=(n,o,fc,x)=>{const a=put(n,o,fc);if(x)face(a,fc,x);return a},HERO=(o,fc,x)=>P('hero',o,fc,x);
const pr=(n,p,R=I,k=1)=>{const g=prop(n,S_[n]);W.mat4(g,p,R,[k,k,k]);return g};const puff=(t,p,n=30,r=.9,s=.1,seed=1)=>({k:'puff',t,p,n,r,s,life:.9,seed});
const PO=(name,to,o)=>{const g=o.go;shot(name,to,{set:PT,mood:GEL,...o,go(t,l,u){w.sets.pont&&(w.sets.pont.fix.visible=!!o.fix);if(!o.nosnow)snow(t,[w.cam.position.x,0,w.cam.position.z],o.wind??.8);g(t,l,u)}})};
// street, Friday -------------------------------------------------------------------
say(0,.40);const BX=-1.75,BZ=4.30;const BUS=(x=BX,sp=0)=>busAt(x,BZ,0,{spin:sp});const DRV=b=>put('driver',{...SIT,p:inBus(b,[-2.62,.42,.55]),yaw:-H2,aL:{w:[-.1,-.35,.6],f:[-.3,.1,.9],a:[-.9,.2,0],curl:G},aR:{w:[-.1,-.35,.6],f:[-.3,.1,.9],a:[-.9,.2,0],curl:G}},'calm');
const SEAT=(t,b,l=['k1','k2','k3'])=>l.forEach((n,i)=>P(n,{...SIT,p:inBus(b,[-1.45+i*1.35,.47,-.62]),yaw:-H2+.4,...{hk:.585},head:[.3*Math.sin(t+i),0,0]},'happy'));
shot('vendredi',mid(0,.46),{set:st,mood:GR,label:['VENDREDI','8H00'],cam:mv2([2.8,1.6,-.4],[2.0,1.5,-.2],[-3.0,1.1,4.0],[-3.2,1.2,3.8],30,32,lin),go(t){const b=BUS();DRV(b);SEAT(t,b,['k3']);P('k1',{...walkTo(t,-.6,[-2.6,0,2.35],-H2,.9).P},'happy');P('k2',{...walkTo(t,-.6,[-1.6,0,2.3],-H2,.9).P},'happy');P('k4',{p:inBus(b,[-3.15,.62,-.3]),yaw:0,...br(t)},'happy');P('prof',{p:[-5.7,0,2.0],yaw:.9,...br(t),aL:L.POINT},'calm')}});cue(.1,'engine',-14);cue(.2,'crowd',-20,{end:3});
shot('monte',mid(0,.70),{set:st,mood:GR,cam:mv2([-6.8,1.1,1.2],[-6.6,1.2,1.4],[-4.6,1.3,3.4],[-4.7,1.4,3.6],34,37),go(t,l){const b=BUS();DRV(b);SEAT(t,b);const k=ss(.2,.7,l);SAM({p:mixv([BX-3.15,0,2.3],inBus(b,[-3.15,.62,-.45]),k),yaw:0,hk:.985-.1*Math.sin(3.14*k),lL:[.05+.3*Math.sin(3.14*k),.3*Math.sin(3.14*k),0],aR:DOWN},'sad')}});
shot('platre',end(0)+.12,{set:st,mood:GR,cam:mv2([-4.0,1.45,1.35],[-4.05,1.42,1.65],[-4.85,1.18,2.9],[-4.9,1.12,2.9],35,40,punch),go(t,l){const b=BUS();DRV(b);SAM({p:[BX-3.15,0,2.75],yaw:PI-.6,...br(t),head:[.1,.15,0]},'sad',0);face(act.samir,'sad',{blink:blink(l,.6)})}});
say(1,now()+.10);const HP=[-.6,0,.7];
shot('trottoir',end(1)+.12,{set:st,mood:GR,cam:mv2([5.2,1.5,5.6],[4.8,1.45,5.4],[-1.4,1.1,1.8],[-1.3,1.1,1.8],27,28,lin),go(t){HERO({p:HP,yaw:.3,...br(t),aL:L.CHEST,aR:L.CHEST,head:[0,.16,0]},'sad')}});
say(2,now()+.05);
shot('partez',end(2)+.20,{set:st,mood:GR,cam:cf([HP[0],1.44,HP[2]],.3,.35,.22,1.15,1.0,.0,42,46),go(t,l){HERO({p:HP,yaw:.3,...br(t),aL:L.CHEST,aR:L.CHEST,head:[0,.08,0]},'sad',{talk:talk(2,t),blink:blink(l,.9)})}});
say(3,now()+.12);
shot('vitre',mid(3,.62),{set:st,mood:GR,cam:mv2([-.95,1.75,1.55],[-1.2,1.78,1.8],[-1.25,1.92,3.5],[-1.35,1.95,3.5],36,42),go(t,l){const b=BUS();SAM({p:inBus(b,[.45,.62,-.50]),yaw:PI,...br(t),aR:DOWN,head:[0,.08,0]},'sad');face(act.samir,'sad',{blink:blink(l,.9)})}});
shot('part',end(3)+.25,{set:st,mood:GR,cam:mv2([1.1,1.45,-.35],[1.0,1.45,-.25],[-1.6,1.4,4.0],[-2.6,1.4,4.0],31,32,late),go(t,l){const b=BUS(BX-1.2*l*l-1.6*l*l*l,-l*l*4);DRV(b);SEAT(t,b,['k2','k3']);SAM({p:inBus(b,[.45,.62,-.50]),yaw:PI,...br(t),aR:DOWN},'sad');HERO({p:[-.2,0,1.1],yaw:-.1,...br(t)},'sad');fx(t,[0,1,2].map(i=>puff(now0+.3+i*.3,[2.4-i*.4,-.05,4.8],12,.5,.08,i)))}});const now0=mid(3,.62);cue(now0,'engine',-8);
// the mountain ---------------------------------------------------------------------
say(4,now()+.12);const LZ=2.4;const RUL=(t,x,z=LZ,yaw=0)=>{const b=busAt(x,z,0,{spin:t*10});W.mat4(b,[x,.02*Math.sin(t*17),z],euler(yaw,0,0));return b};
const CREW=(t,b,yaw,fc='happy')=>{put('driver',{...SIT,p:inBus(b,[-2.62,.42,.55]),yaw:-H2+yaw,aL:{w:[-.1,-.35,.6],f:[-.3,.1,.9],a:[-.9,.2,0],curl:G},aR:{w:[-.1,-.35,.6],f:[-.3,.1,.9],a:[-.9,.2,0],curl:G}},fc);SAM({p:inBus(b,[1.2,.62,.45]),yaw:-H2+yaw+.8,...br(t),aR:DOWN},'sad');['k1','k2','k3','k4'].forEach((n,i)=>P(n,{...SIT,p:inBus(b,[-1.45+i*1.1,.47,i%2?-.6:.6]),yaw:-H2+yaw},fc))};
PO('montagne',mid(4,.42),{fix:1,cam:mv2([-6,8,40],[-3,7,37],[15,-3,0],[9,-2,0],29,31,lin),go(t,l){const b=RUL(t,34-10*l);CREW(t,b,0)}});cue(now()-1.8,'wind',-12,{end:now()+4});cue(end(3)+.3,'engine',-14);
PO('pont',mid(4,.74),{fix:1,cam:u=>{const x=22-9*u;return[[x-9.5,1.0,6.0-1.2*u],[x-3,1.5,LZ],30,-.02]},go(t,l,u){const b=RUL(t,22-9*u);CREW(t,b,0)}});
PO('gelee',end(4)+.18,{fix:1,cam:u=>{const x=12-7*u;return[[x-5.0,.22,LZ+2.2],[x-2.9,.42,LZ+1.0],36,.05]},go(t,l,u){const x=12-7*u,b=RUL(t,x);CREW(t,b,0);fx(t,[0,1,2,3,4,5].map(i=>({k:'ice',t:now5+i*.16,p:[12-7*i*.16/(end(4)+.18-now5)-2.8,.03,LZ+1.1],n:12,v:1.1,up:1.2,s:.02,r0:.05,life:.8,seed:i})))}});const now5=mid(4,.74);cue(now5+.5,'icecrack',-8);
say(5,now()+.02);const s0=now(),rb=mid(6-1,1)+.02;
PO('glisse',end(5)+.12,{fix:1,shakeC:.25,cam:mv2([-7.5,3.6,9.6],[-7.8,3.4,9.4],[2.5,.8,1.6],[.6,.8,.4],33,35),go(t,l){const k=clamp(l/1.05),yaw=-H2*ss(0,1,k)*.92,x=5-4.6*k,z=mix(LZ,.7,k*k);const b=RUL(t,x,z,yaw);CREW(t,b,yaw,'scared');fx(t,[0,1,2,3,4,5,6].map(i=>({k:'ice',t:s0+i*.13,p:[5-4.6*i*.13+2.5,.03,mix(LZ,1.2,i/7)],n:16,v:1.8,up:1.6,s:.03,r0:.3,life:.9,seed:i})))}});cue(s0,'brake',-3);
say(6,now()+.02);const ca=mid(6,.55);
PO('barriere',end(6)+.18,{fix:0,shake:[[ca,2.6]],cam:mv2([-3.6,.9,-7.6],[-4.0,.7,-8.4],[0,.9,-3.4],[0,.8,-3.8],34,32,K),go(t){const q=t-ca,c=q<0?mix(1.6,-.05,clamp((t-now6)/(ca-now6))):-.05-3.4*(1-Math.exp(-q*4));w.sets.pont.fix.visible=q<0;const b=busE(c,q<0?0:.10*ss(.1,.5,q)*(c<-3?1:.7));gens(t,b);if(q>0)pr('barriere',[.6*q,.55+2.0*q-5*q*q,-4.2-7*q],euler(q*1.2,q*4,q*2));fx(t,[{k:'plate',t:ca,p:[0,.7,-4.1],n:40,v:3.2,up:3,s:.09,r0:.5,life:2.4,fl:-60},{...puff(ca,[0,.3,-4.1],60,1.6,.14)}])}});const now6=end(5)+.12;cue(ca,'HIT',0);cue(ca,'metal',-3);
say(7,now()+.10);const sw=t=>.018*Math.sin(t*2.3);
const C0=-4.2;const SUSP=(t,c=C0,o)=>{const b=busE(c,tiltOf(c)+sw(t));gens(t,b,'scared',o);return b};
PO('arrete',mid(7,.40),{cam:mv2([15,2.2,-10.5],[13,2.0,-9.5],[0,.6,-3.6],[0,.4,-3.8],29,30,lin),go(t){SUSP(t)}});cue(now()-1.0,'creak',-6);
PO('moitie',mid(7,.70),{cam:mv2([8.4,1.4,6.8],[7.6,1.3,6.4],[.2,1.3,-1.2],[.2,1.3,-1.4],32,33),go(t){SUSP(t)}});
PO('vide',end(7)+.20,{wind:2,cam:mv2([-3.4,-7.5,-15.5],[-3.0,-8.5,-14.5],[0,.6,-5.0],[0,.4,-5.0],32,34,lin,.04),go(t,l){SUSP(t);fx(t,[{k:'plate',t:mid(7,.72),p:[.4,-.2,-4.4],n:16,v:.4,up:.2,s:.14,r0:.7,life:3,fl:-70}])}});cue(mid(7,.75),'crumble',-8);cue(mid(7,.9),'creak',-8);
// ---------------------------------------------------------------------------------- the run
say(8,now()+.12);const ec=mid(8,.52);
shot('entends',end(8)+.12,{set:st,mood:GR,cam:cf([HP[0],1.46,HP[2]],.3,-.55,-.30,1.45,1.0,.0,38,46,punch),go(t,l){const k=ss(ec-.05,ec+.12,t);HERO({p:HP,yaw:.3,...br(t),head:[-.55*k,.16*(1-k)-.05,0]},t<ec?'sad':'shock')}});cue(ec-.1,'cris',-8);
say(9,now()+.02);const r0=now();
{const e=end(9)+.12,a=r0,q=(e-a)/3;
shot('cours1',a+q,{set:st,mood:GR,lines:2,shake:[[a,2.0]],cam:mv2([-3.6,.5,3.4],[-4.2,.5,3.6],[-.4,1,1],[-1.4,1.1,1],35,32,K),go(t,l){crack(0,HP[0],HP[2],1.8*(1-Math.exp(-l*20)));const r=runTo(t,a,[0,0,0],-H2,3.2);HERO({...r.P,p:[HP[0]-l*l*9,r.P.p[1],.9],lean:.5},'angry');fx(t,[puff(a,[HP[0],0,.9],60,1.6,.15),...[1,2,3,4].map(i=>puff(a+i*.09,[HP[0]-Math.pow(i*.09,2)*9,0,.9],14,.7,.1,i))])}});
shot('cours2',a+2*q,{set:'ville0',mood:GR,lines:1,smear:[0,.5],cam:u=>{const x=30-52*u;return[[x-3.0,.7,10.8],[x-.2,1.0,7.2],32,.05]},go(t,l,u){const r=runTo(t,0,[0,0,0],-H2,3.4);HERO({...r.P,p:[30-52*u,r.P.p[1],7.2],lean:.5},'angry')}});
PO('cours3',e,{lines:2,cam:mv2([-4.6,.55,3.4],[-3.8,.6,3.2],[6,.9,3.6],[1.5,1.1,3.0],36,31,K),go(t,l,u){SUSP(t);const r=runTo(t,0,[0,0,0],-H2,3.4);HERO({...r.P,p:[mix(26,1.2,u),r.P.p[1],3.2],lean:.5},'angry');fx(t,[0,1,2,3,4,5].map(i=>puff(a+2*q+i*q/6,[mix(26,1.2,i/6),0,3.2],14,.8,.13,i)))}});
cue(a,'HIT',-3);cue(a+.02,'whooshlong',-2);cue(a+q,'whooshmid',-6);cue(a+2*q,'whooshmid',-5)}
say(10,now()+.04);const gb=mid(10,.30);
PO('attrape',mid(10,.52),{shake:[[gb,1.4]],cam:mv2([2.6,1.25,1.9],[2.2,1.25,1.6],[0,1.15,.5],[0,1.2,.4],34,38,punch),go(t,l){const b=SUSP(t),k=ss(gb,gb+.2,t),z=RB(b)[2];tire(t,b,{k,fc:'strain'});if(t<gb){const p=RB(b),a=ss(gb-.28,gb,t);HERO({p:[0,0,z+mix(2.4,.60,a)],yaw:PI,hk:.93,lean:.3*(1-a),lL:[.4*(1-a),0,0],lR:[-.4*(1-a),.1,.4*(1-a)],aL:{w:[-.02,-.12,.6],f:[0,0,1],a:[-1,.2,0]},aR:{w:[-.02,-.12,.6],f:[0,0,1],a:[-1,.2,0]}},'angry')}fx(t,[puff(gb,[0,.05,z+.8],18,.6,.07)])}});cue(gb,'grab',-3);
PO('tires',end(10)+.12,{cam:mv2([-3.6,.7,3.6],[-3.3,.75,3.3],[0,1.2,-.2],[0,1.25,-.2],34,36),go(t,l){const b=SUSP(t);tire(t,b,{k:1})}});cue(now()-1.2,'strain',-7);cue(now()-1.0,'creak',-9);
say(11,now()+.06);
PO('fort',mid(11,.52),{cam:mv2([1.62,1.50,.10],[1.50,1.48,.18],[0,1.34,1.02],[0,1.34,1.02],41,46),go(t,l){const b=SUSP(t);tire(t,b,{k:1,fc:'strain'})},nosnow:0});
PO('biensur',end(11)+.12,{shakeC:.10,cam:mv2([1.3,.55,1.5],[1.15,.6,1.35],[0,1.35,.25],[0,1.38,.25],42,46),go(t){const b=SUSP(t);tire(t,b,{k:1,fc:'angry'})}});cue(now()-1.3,'strain',-6);
say(12,now()+.08);const kA=mid(12,.10),kB=mid(12,.70);
PO('cinquante',mid(12,.55),{cam:mv2([3.6,1.2,2.6],[3.4,1.15,2.4],[-.5,1.15,.3],[-.5,1.15,.3],33,35),go(t){const b=SUSP(t);tire(t,b,{k:1})},over:(c,t)=>t>kA&&words(c,'50 KG',t-kA,{x:.74,y:.24,size:210,col:'#ffc93f'})});cue(kA+.1,'drumhit',-8);
PO('douze',end(12)+.16,{cam:mv2([-10.5,3.4,5.5],[-11.0,3.5,5.7],[0,.9,-3.2],[0,.9,-3.2],33,32,lin),go(t){const b=SUSP(t);tire(t,b,{k:1})},over:(c,t)=>t>kB&&words(c,'12 000 KG',t-kB,{x:.30,y:.22,size:240,col:'#ff6a4a'})});cue(kB+.05,'boom',-4);
// sliding --------------------------------------------------------------------------
say(13,now()+.08);const sl=now()+.1,C=t=>{const a=clamp((t-sl)/(end(13)-sl)),m1=ss(voiceAt(14),voiceAt(14)+.35,t),m2=ss(voiceAt(15),voiceAt(15)+.4,t);return C0-.35*a-.85*m1-.8*m2};let v14=0,v15=0;function voiceAt(i){return i===14?v14:v15}
const PZ=t=>RB(busEraw(C(t)))[2]+.35;function busEraw(c){return busE(c,tiltOf(c))}
const GLI=(t,fc='strain',o={})=>{const b=SUSP(t,C(t),o);tire(t,b,{k:1,fc});const z=RB(b)[2]+.30;fx(t,Array.from({length:6},(_,i)=>{const t1=Math.floor((t-i*.09)/.09)*.09;return{k:'ice',t:t1,p:[i%2?.13:-.13,.02,z],n:7,v:.9,up:1.2,s:.016,r0:.04,life:.5,seed:Math.round(t1*100)%97}}));return b};
PO('pieds',mid(13,.46),{cam:mv2([1.5,.28,1.5],[1.4,.26,1.2],[0,.30,.55],[0,.28,.25],36,38,lin),go(t){GLI(t)}});cue(sl,'slide',-4);
PO('emmene',end(13)+.12,{cam:mv2([6.4,1.1,2.2],[6.0,1.0,1.8],[0,1.0,-1.8],[0,.95,-2.2],31,32,lin),go(t){GLI(t,'scared')}});cue(now()-1.4,'creak',-6);
say(14,now()+.12);v14=end(14)-D[14];
PO('unmetre',end(14)+.32,{shakeC:.22,cam:mv2([2.6,.7,2.2],[2.5,.65,1.4],[0,.95,.2],[0,.9,-.8],36,38,lin),go(t){GLI(t,'wowbig')},over:(c,t)=>words(c,'1 M',t-v14,{x:.78,y:.24,size:250,col:'#ff6a4a'})});cue(v14,'slide',-2);cue(v14+.1,'drumhit',-6);
say(15,now()+.05);v15=end(15)-D[15];
PO('deuxmetres',end(15)+.40,{shakeC:.28,cam:mv2([-4.2,1.2,-6.6],[-4.6,1.1,-7.4],[0,.8,-3.2],[0,.6,-3.8],33,34,lin,-.05),go(t){GLI(t,'wowbig')},over:(c,t)=>words(c,'2 M',t-v15,{x:.22,y:.24,size:270,col:'#ff6a4a'})});cue(v15,'slide',-1);cue(v15+.1,'boom',-6);
say(16,now()+.15);const CE=C0-2.0;const FIN=(t,fc,o={},sm='cry',x)=>{const b=SUSP(t,CE,{sam:sm});tire(t,b,{k:.8,fc,...o,x});return b};
PO('samir',end(16)+.20,{cam:mv2([.32,1.75,.15],[.22,1.82,-.25],[0,2.35,-2.3],[0,2.38,-2.3],38,46),go(t,l){const b=SUSP(t,CE,{sam:'cry',all:0,o:{aR:{w:[.02,-.02,.40],f:[.05,1,.1],a:[-1,0,.1],curl:[.1,.1,.1,.1,.1]}}});face(act.samir,'cry',{tear:1+(l*.6)%1})}});cue(now()-1.8,'wind',-10,{end:now()+4});
say(17,now()+.12);
PO('leger',end(17)+.28,{cam:cf([0,1.36,-1.30],PI,1.32,1.22,1.25,1.10,.0,38,42),go(t,l){const b=FIN(t,'cry',{},'cry',{tear:1+(l*.6)%1,blink:blink(l,.5)})}});
say(18,now()+.40);const pas=[.05,.40,.70,.90].map(k=>mid(18,k));pas.forEach((p,i)=>cue(p,'heavy',-6+2*i));cue(now(),'drone',-10,{end:end(19)});
const MZ=[2.2,0,5.0];
PO('entendspas',mid(18,.36),{shake:pas.slice(0,1).map(p=>[p,.9]),cam:cf([0,1.36,-1.30],PI,-1.35,-1.25,1.25,1.15,.0,38,41),go(t,l){FIN(t,'sad',{o:{head:[-.45*ss(.3,.55,l),0,0]}})}});
{const a=mid(18,.36),Q=t=>walkTo(t,pas[1]-.55,[3.4,0,5.6],-2.55,.95,1.10);
PO('lourds',end(18)+.12,{shake:pas.slice(1).map(p=>[p,1.6]),cam:mv2([1.1,.30,2.0],[1.0,.28,1.7],[2.7,.45,4.6],[2.3,.42,3.8],36,38,lin),go(t){const q=Q(t);P('mum',q.P,'calm');const h=bagIn(act.mum,'R',-1.2,.04*Math.sin(t*5));pas.forEach((p,i)=>{if(t>p&&i)crack(i,3.4-.62*(i)*.56-.05,5.6-.62*i*.83,.75*(1-Math.exp(-(t-p)*18)))});fx(t,pas.slice(1).map((p,i)=>puff(p,[3.4-.35*(i+1),0,5.6-.5*(i+1)],16,.5,.06,i)))}})}
say(19,now()+.28);
const MB={p:[1.05,0,1.55],yaw:PI+.55};export const MUMSAC=(t,o={},fc='tender',x)=>{const m=P('mum',{...MB,...br(t),aR:{w:[.14,-.55,.42],f:[.1,-.3,1],a:[-.9,.2,0],curl:G},aL:DOWN,head:[0,.05,0],...o},fc,x);bagIn(m,'R',MB.yaw,.03*Math.sin(t*3));return m};
PO('tonsac',end(19)+1.1,{fade:.45,cam:mv2([.15,.75,-.45],[.25,.85,-.20],[.95,1.26,1.3],[.95,1.36,1.3],32,36,lin),go(t,l){crack(0,1.05,1.55,1.3);MUMSAC(t,{},'tender',{talk:talk(19,t),blink:blink(l,1.2)})}});
