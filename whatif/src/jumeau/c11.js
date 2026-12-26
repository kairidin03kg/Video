// Your mother has not said a word. She wipes her hands and asks the question of every evening. "Yes." The kiss was the thirteenth line. And the plate too many was yours.
import {w,W,A,M,U,S_,prop,fx,rain,talk,E,K,T,LEN,P,PR,LUM,RAY,lampe,ECLAIR,way,path,add,sub,mul,norm,mix,mixv,clamp,ss,euler,G,br,DOWN,PI,H2,out,back,setMood,MOOD,moodMix,punch,stand,palm,at,S,NET,OUV,LAP,POING,DOIGT,MONTRE,JOIE,TIENS,POCHE,FROID,TBL,eclat,tete,CHIEN,COURT,MARCHE,SC,PY,sin,cos,REG,FEUILLE,ASSIS,HIP,LAMPES,HALOS,dedans,famille,chaises,vapeur,PLACES,yT,zT,xH,zH,SMILE,GYRO,PORTL,pluie,dehors,late,BISOU,cuil,PHI} from './scenes.js';
const LN=(k=1)=>{LAMPES(k);HALOS();lampe(1,[-1.35,2.05,-1.25],2.4)},LJ=()=>PR('bat',S_.battant9,[-1.95,0,-.12],euler(1.45));
// you, hands in front of you, the cuffs on
const MN=(y=-.30,z=.40)=>({w:[-.10,y,z],f:[-.25,.15,1],a:[-1,0,0],pole:[.8,-.7,0],curl:POING});
const CUFS=(a,yaw)=>PR('me',S_.menottes9,add(mixv(palm(a,'R',-.03,0),palm(a,'L',-.03,0),.5),[0,.0,0]),euler(yaw,0,0),1.15);
const TOI=(t,p,yaw,f,o={},x)=>{const a=P('toi10',{...stand(t),p,yaw,aL:MN(),aR:MN(),...o},f,x);CUFS(a,yaw);return a};
const MER=(t,p,yaw,f,q={},x)=>P('mere',{...stand(t),p,yaw,aL:{w:[.02,-.34,.26],f:[-.8,-.1,.5],a:[-.2,.3,-1],pole:[.8,-.5,-.2],curl:G},aR:{w:[.02,-.36,.28],f:[-.8,-.1,.5],a:[-.2,.3,-1],pole:[.8,-.5,-.2],curl:G},...q},f,x);
// where everybody is: you and Hugo by the door, your mother in the middle of the room
const MP=[-.45,0,-2.70],MY=-.72,TP=[-2.25,0,-1.05],HP=[-1.00,0,-.75];
const rel=(p,yaw,r,x,y,z)=>[p[0]+cos(yaw)*x+sin(yaw)*z,y,p[2]-sin(yaw)*x+cos(yaw)*z];
// 1. she has not said a word
S('muette',1.44,'maison','souper',{dof:.75,focus:NET(.15),cam:(u)=>[[mix(.75,.95,E(u)),mix(1.44,1.50,u),mix(-1.60,-1.92,E(u))],[1.38,1.52,-3.12],mix(33,41,E(u)),mix(.08,-.03,E(u))],
 go(t,l){dedans(t,{pere:0,soeur:0,inconnu:0,hugo:0,louche:0,lou:0,mere:{f:'grave',x:{lx:-.35},q:{p:[1.42,0,-3.18],yaw:-.55,lean:.0,head:[.05,.02,0]}}})}});
// 2. she wipes her hands, she looks at both of you
S('essuie',2.92,'maisonO','souper',{dof:.70,cam:(u)=>[[mix(-1.35,-1.05,E(u)),mix(.92,1.12,E(u)),mix(-1.65,-1.75,u)],[-.45,mix(1.00,1.40,E(u)),-2.68],mix(32,37,E(u)),mix(-.10,.04,E(u))],
 go(t,l){LN();const s=.05*sin(l*13);MER(t,MP,MY,'grave',{head:[0,mix(.30,.02,ss(.7,1.1,l)),0],aL:{w:[-.02+s,-.36,.27],f:[-.9,-.2,.3],a:[-.2,.2,-1],pole:[.8,-.5,-.2],curl:G},aR:{w:[-.02-s,-.38,.30],f:[-.9,-.2,.3],a:[-.2,.2,-1],pole:[.8,-.5,-.2],curl:G}})}});
S('deux',4.18,'maisonO','souperF',{dof:.55,cam:(u)=>{const k=E(ss(.15,.85,u));return[[mix(-.95,-1.05,u),1.50,mix(-3.05,-2.95,u)],[mix(-.85,-2.30,k),1.42,mix(-.75,-1.05,k)],mix(30,34,u),mix(.05,-.04,u)]},
 go(t,l){LN();LJ();P('hugoR',{...stand(t),p:HP,yaw:PI+.10,aL:DOWN,aR:DOWN},'smile');TOI(t,TP,PI-.45,'sad')}});
S('pose',5.56,'maisonO','souper',{dof:.70,focus:NET(.15),cam:(u)=>[[mix(-1.62,-1.42,E(u)),mix(1.42,1.48,u),mix(-1.95,-2.02,punch(u))],[-.47,1.51,-2.66],mix(33,41,punch(u)),mix(-.06,.02,E(u))],
 go(t,l){LN();MER(t,MP,MY,'calme',{head:[mix(.28,-.22,ss(.3,.8,l)),.0,0]},{lx:mix(.4,-.35,ss(.25,.7,l))})}});
// 3. the same one as every evening: the light changes, she does not
const SOIRS=[['souper',[1.45,0,-3.15],.0],['pieceJ',[-.6,0,-2.7],-.5],['nuitC',[2.75,0,-1.05],-1.75],['souperF',[.35,0,-3.45],.35],['jourM',[-1.6,0,-3.2],.45]];
const SOIR=(t,l,i,o={})=>{const [m,p,yaw]=SOIRS[i%5];if(m!=='souper')setMood(MOOD[m]);LAMPES(m==='pieceJ'||m==='jourM'?0:.9);if(m[0]==='s')HALOS();MER(t,p,yaw,o.f||'parle',{head:[-.06,-.02,.02],...o.q},{open:.02+.04*Math.abs(sin(l*17)),...o.x})};
const CS=(i,l,d)=>{const [,p,yaw]=SOIRS[i%5],q=clamp(l/d);return[rel(p,yaw,0,mix(-.30,-.16,q),1.50,mix(1.36,1.18,q)),rel(p,yaw,0,0,1.51,0),39,0]};
S('soirs',7.18,'maison','souper',{dof:.75,focus:NET(.15),cam:(u,l)=>CS(Math.min(2,Math.floor(l/.54)),l%.54,.54),go(t,l){const i=Math.min(2,Math.floor(l/.54));chaises();SOIR(t,l,i)}});
// 4. "Have you forgotten nothing?" "No, Mum." At once. Out of habit
S('question',8.36,'maisonO','souper',{dof:.80,focus:NET(.13),cam:(u)=>[[mix(-1.22,-1.10,E(u)),mix(1.47,1.50,u),mix(-1.92,-2.06,E(u))],[-.47,1.52,-2.66],mix(38,48,E(u)),mix(.03,0,u)],
 go(t,l){LN();MER(t,MP,MY,'parle',{head:[-.05,-.01,.02]},{open:.012+.042*talk(4,t)})}});
S('nonmaman',9.98,'maisonO','souperF',{dof:.70,focus:NET(.2),shake:[[8.5,.25]],cam:(u)=>[[mix(-1.45,-1.20,E(u)),mix(1.38,1.46,u),mix(-2.35,-2.02,punch(u))],[-1.0,1.46,-.75],mix(34,43,punch(u)),mix(-.10,.04,E(u))],
 go(t,l){LN();LJ();const k=back(clamp(l/.2));P('hugoR',{...stand(t),p:HP,yaw:PI+.10,aL:DOWN,aR:{w:[mix(.1,.30,k),mix(-.5,-.06,k),.30],f:[.6,.5,.4],a:[0,1,0],pole:[1,-.4,0],curl:OUV},head:[.10*sin(l*14)*(l<.8),-.03,.05]},'grin',{talk:talk(5,t)})}});
S('direct',10.84,'maisonO','souper',{dof:.65,cam:(u)=>[[mix(-.35,.05,E(u)),mix(1.40,1.48,u),mix(-1.95,-1.85,u)],[mix(-1.05,-1.35,u),1.42,-.85],mix(33,38,punch(u)),mix(.10,-.04,E(u))],
 go(t,l){LN();LJ();P('hugoR',{...stand(t),p:HP,yaw:PI+.10,aL:HIP,aR:HIP,head:[-.2,-.05,.04]},'grin');TOI(t,TP,PI-.45,'puzzled',{head:[mix(0,.45,ss(.1,.4,l)),0,0]})}});
S('habitude',11.82,'maison','souper',{dof:.65,cam:(u)=>[[mix(1.7,1.2,E(u)),mix(1.10,1.22,u),mix(-3.65,-3.55,u)],[mix(-.02,.0,u),1.22,-2.35],mix(33,39,punch(u)),mix(-.08,.03,E(u))],
 go(t,l){dedans(t,{lou:0,mere:0,hugo:0,inconnu:0,soeur:0,pere:{f:'doute',q:{head:[mix(-.3,-1.0,ss(.2,.7,l)),0,0]}}})}});
// 5. and you say
S('toi',13.24,'maisonO','souper',{dof:.55,cam:(u)=>{const k=E(u);return[[mix(-.10,-1.55,k),mix(1.72,1.52,k),mix(-3.35,-2.55,k)],[mix(-1.75,-2.22,k),mix(1.30,1.44,k),mix(-1.0,-1.06,k)],mix(29,36,k),mix(.10,0,k)]},
 go(t,l){LN();LJ();P('hugoR',{...stand(t),p:HP,yaw:PI+.10,aL:HIP,aR:HIP,head:[ss(.2,.6,l)*.75,0,0]},'grin');TOI(t,TP,PI-.45,'sad',{head:[0,mix(.22,.0,ss(.5,1.0,l)),0]})}});
// 6. "Yes." For the first time in the film the camera does not move
S('si',15.32,'maisonO','souper',{dof:.75,focus:NET(.2),vig:.2,cam:()=>[[-1.72,1.50,-2.20],[-2.23,1.50,-1.07],44,0],
 go(t,l){LN();LJ();const k=ss(.95,1.03,l);TOI(t,TP,PI-.45,'calm',{head:[0,.0,0]},{r:mix(0,.030,k*(1-ss(1.25,1.4,l)))})}});
// 7. you cross the room, you bend, because now you are tall
const D=norm([TP[0]-MP[0],0,TP[2]-MP[2]]),KY=Math.atan2(D[0],D[2]);
S('traverse',16.86,'maisonO','souper',{dof:.50,shQ:4,cam:(u)=>[[mix(-.55,.35,E(u)),mix(.75,1.30,E(u)),mix(-.55,-1.05,u)],[mix(-1.85,-.85,E(u)),mix(1.05,1.30,E(u)),mix(-1.35,-2.25,E(u))],mix(30,34,u),mix(.12,-.05,E(u))],
 go(t,l){LN();const k=E(clamp(l/1.45)),p=add(TP,mul(sub(MP,TP),k*.62));const a=P('toi10',{...A.walk(l*1.75,{}),p,yaw:KY+PI,aL:MN(-.36,.36),aR:MN(-.36,.36)},'calm');CUFS(a,KY+PI);MER(t,MP,KY,'calme',{head:[0,mix(.02,-.08,k),0]})}});
S('penches',18.92,'maisonO','souper',{dof:.60,cam:(u)=>{const a=KY+mix(1.95,1.30,E(u)),r=mix(2.1,1.65,E(u));return[[MP[0]+.25*D[0]+r*sin(a),mix(.62,1.46,E(u)),MP[2]+.25*D[2]+r*cos(a)],[MP[0]+.25*D[0],mix(1.35,1.52,E(u)),MP[2]+.25*D[2]],mix(35,38,u),mix(.10,-.03,E(u))]},
 go(t,l){LN();const a=BISOU(t,'toi10',MP,KY,.55*ss(.7,1.9,l),{f:'calm',fm:'calme',q:{aL:MN(-.36,.36),aR:MN(-.36,.36)},xm:{lid:.1},hm:-.16+.08*ss(.8,1.8,l),d:.56});CUFS(a,KY+PI)}});
// 8. the kiss on the forehead
S('baiser',20.62,'maisonO','souper',{dof:.70,bloom:.6,cam:(u)=>{const a=KY+mix(1.25,1.60,E(u)),r=mix(1.55,1.12,E(u));return[[MP[0]+.23*D[0]+r*sin(a),mix(1.42,1.52,u),MP[2]+.23*D[2]+r*cos(a)],[MP[0]+.23*D[0],1.50,MP[2]+.23*D[2]],mix(37,42,E(u)),mix(-.05,.01,u)]},
 go(t,l){LN();const k=ss(0,.42,l);const a=BISOU(t,'toi10',MP,KY,mix(.55,1,k),{f:'calm',x:{lid:.85*k},q:{aL:MN(-.36,.36),aR:MN(-.36,.36)},d:.53});CUFS(a,KY+PI)}});
// 9. like every day, before: the same picture, ten years earlier, by daylight
S('avant',22.24,'maisonO','jourM',{dof:.65,bloom:.6,shQ:3,shC:[-1.4,1,1.2],cam:(u)=>{const a=mix(1.60,1.85,E(u)),r=mix(1.20,1.42,E(u));return[[-1.45+r*sin(a),mix(1.50,1.44,u),1.10+r*cos(a)],[-1.45,1.48,1.08],mix(41,38,E(u)),mix(.0,-.04,u)]},
 go(t,l){LJ();BISOU(t,'toi',[-1.45,0,.85],0,1-ss(1.0,1.4,l))}});
S('courant',23.92,'maisonO','jourM',{dof:.35,shakeC:.25,shQ:6,shC:[-.4,1,2],cam:(u,l)=>[[mix(-3.6,-2.75,E(u)),mix(.45,1.15,E(u)),mix(4.4,2.7,E(u))],[mix(.6,-1.30,E(u)),mix(1.0,1.35,u),mix(3.0,.9,E(u))],mix(27,34,u),mix(.14,-.05,E(u))],
 go(t,l){LJ();MER(t,[-1.45,0,.70],.25,'sourire',{aL:DOWN,aR:DOWN,head:[.15,.02,0]});const k=clamp(l/1.45),d=[-2.05,0,-3.10],q=add([.85,0,4.2],mul(d,k*.95)),ph=l*3.7;P('toi',{...(k<1?A.run(ph,{}):stand(t)),p:q,yaw:Math.atan2(d[0],d[2]),lean:.22*(1-ss(.8,1,k))},'happy')}});
// 10. that was it, the thirteenth line
const yL=i=>1.40+.63-1.26*(.112+i*.068);
S('ligne13',25.90,'fond9','phareN',{dof:.25,vig:.24,cam:(u)=>{const k=E(ss(.0,.62,u));return[[mix(-.20,.02,k),mix(yL(6),yL(10.6),k),mix(1.05,.98,k)],[mix(-.06,.0,k),mix(yL(6.5),yL(11.0),k),0],mix(38,41,u),mix(-.08,.02,E(u))]},
 go(t,l){lampe(0,[.35,1.6,1.2],1.8);PR('liv',S_.listeV,[0,1.40,0],euler(.0,-.06,0),3.0);const b=ss(.95,1.35,l);LUM('l13',[.02,yL(12)-.01,.03],.42,'#ffd9a0',.38*b)}});
// 11. "The first evening he answered no", says your mother. "You never said no."
S('premier',28.00,'maisonO','souper',{dof:.75,focus:NET(.15),cam:(u)=>[[mix(-1.45,-1.22,E(u)),mix(1.44,1.49,u),mix(-1.72,-1.92,E(u))],[-.52,1.52,-2.62],mix(35,43,E(u)),mix(-.06,.02,E(u))],
 go(t,l){LN();P('toi10',{...stand(t),p:[-1.62,0,-2.55],yaw:1.4,aL:DOWN,aR:DOWN},'calm');MER(t,MP,KY,'parle',{head:[-.12,0,.03]},{open:.010+.040*talk(14,t),lid:.32})}});
S('repondnon',29.52,'maisonO','souperF',{dof:.60,eclat:eclat(.5,.14),cam:(u)=>[[mix(-.92,-1.06,E(u)),mix(1.55,1.50,u),mix(-3.15,-2.90,punch(u))],[mix(-1.22,-1.28,u),1.42,-.75],mix(33,39,punch(u)),mix(.10,-.04,E(u))],
 go(t,l){LN();LJ();P('mere',{...stand(t),p:[-.72,0,-1.85],yaw:-.45,head:[0,.0,0]},'calme');P('hugoR',{...stand(t),p:[-1.45,0,-.72],yaw:PI-.42,aL:FROID(t),aR:FROID(t+.1),head:[.32*sin(l*11)*(1-ss(.8,1.1,l)),.0,0]},l<.9?'calm':'smile',{talk:.0})}});
S('jamais',31.42,'maisonO','souper',{dof:.65,cam:(u)=>{const a=KY+mix(.75,1.15,E(u)),r=mix(1.75,1.35,E(u));return[[MP[0]+.25*D[0]+r*sin(a),mix(1.40,1.48,u),MP[2]+.25*D[2]+r*cos(a)],[MP[0]+.18*D[0],1.50,MP[2]+.18*D[2]],mix(37,43,E(u)),mix(.06,-.02,u)]},
 go(t,l){LN();const k=ss(.1,.55,l);TOI(t,add(MP,mul(D,.62)),KY+PI,l>.9?'sad':'calm',{head:[0,.10,0],aL:MN(-.38,.34),aR:MN(-.38,.34)});MER(t,MP,KY,'parle',{head:[0,-.10,0],aL:{w:[mix(.02,-.04,k),mix(-.34,.10,k),mix(.26,.44,k)],f:[mix(-.8,.0,k),mix(-.1,1,k),.5],a:[-1,.0,.2],pole:[.8,-.6,0],curl:OUV}},{open:.010+.038*talk(15,t),lid:.36})}});
// 12. she knew at once
S('su',32.86,'maisonO','souperF',{dof:.85,focus:NET(.12),shake:[[31.7,.2]],cam:(u)=>[[mix(-1.02,-.96,u),1.51,mix(-1.00,-1.14,punch(u))],[-.78,1.53,-1.95],mix(38,52,punch(u)),0],
 go(t,l){LN();P('mere',{...stand(t),p:[-.78,0,-1.95],yaw:-.25,head:[0,.0,0]},l<.32?'sourire':'grave',{lid:l<.32?.36:-.02})}});
// 13. but if she spoke, he would be silent; and he alone knew where you were
S('taisait',34.62,'maisonO','souperF',{dof:.60,cam:(u)=>{const k=ss(.42,.60,u);return[[mix(-1.75,-1.62,E(u)),1.50,mix(-1.62,-1.50,u)],[mix(-.80,-1.05,k),1.47,mix(-1.95,-.78,k)],mix(37,41,u),mix(-.06,.05,k)]},
 go(t,l){LN();LJ();const k=ss(.12,.3,l)-ss(.5,.7,l);P('mere',{...stand(t),p:[-.78,0,-1.95],yaw:-.45,head:[0,.02,0],aR:{w:[-.06,mix(-.5,-.02,ss(.45,.8,l)),.30],f:[-.4,1,.2],a:[-.2,0,-1],pole:[.8,-.5,0],curl:G}},'grave',{open:.03*k});P('hugoR',{...stand(t),p:[-1.05,0,-.72],yaw:PI+.35,aL:DOWN,aR:DOWN},'calm',SMILE(ss(.8,1.2,l)))}});
S('savait',37.08,'mer','nuitM',{dof:.12,bloom:.9,cam:(u)=>[[mix(-17,-9,E(u)),mix(4.2,7.0,E(u)),mix(46,36,E(u))],[mix(-1,.5,u),mix(13,15.5,E(u)),-10.5],mix(41,38,u),mix(.10,-.04,E(u))],
 go(t,l){const o=[0,28.3,-10.5],a=mix(-1.2,.9,E(l/2.4));LUM('ll',o,3.4,'#ffe9b0',.95);RAY('b1',o,norm([sin(a),-.045,cos(a)]),200,.055,.75,'#ffe9b0');RAY('b2',o,norm([-sin(a),-.03,-cos(a)]),120,.055,.40,'#ffe9b0');P('toiN',{...stand(t),p:[1.2,1.45,.9],yaw:.15,aL:DOWN,aR:DOWN},'sad')}});
// 14. so for ten years she asked the same question, and she waited for a mistake
S('dixans',39.62,'maison','souper',{dof:.75,focus:NET(.15),cam:(u,l)=>CS(Math.min(4,Math.floor(l/.508))+0,l%.508,.508),go(t,l){const i=Math.min(4,Math.floor(l/.508));chaises();SOIR(t,l,i,{f:i>2?'calme':'parle'})}});
S('attend',40.74,'maison','souper',{dof:.65,cam:(u)=>[[mix(2.62,2.45,E(u)),mix(1.30,1.36,u),mix(-3.95,-3.80,u)],[mix(1.75,1.62,u),mix(1.35,1.42,u),-3.35],mix(33,38,E(u)),mix(-.08,.03,E(u))],
 go(t,l){dedans(t,{lou:0,pere:0,soeur:0,inconnu:0,hugo:{f:'calm',q:{aR:{...TBL(.02,.70,-.20+.10*Math.abs(sin(l*5))),curl:G}}},mere:{f:'calme',x:{lx:.5,ly:-.25},q:{p:[1.42,0,-3.62],yaw:.35,lean:.02,head:[.35,.12,0]}}})}});
S('erreur',41.92,'maison','souper',{dof:.85,focus:NET(.12),cam:(u)=>[[mix(1.62,1.56,u),1.48,mix(-2.55,-2.72,E(u))],[1.42,1.50,-3.42],mix(42,52,E(u)),mix(.03,0,u)],
 go(t,l){dedans(t,{lou:0,pere:0,soeur:0,inconnu:0,hugo:0,mere:{f:'calme',x:{lx:mix(.1,.55,ss(.2,.35,l)),ly:mix(0,-.4,ss(.2,.35,l))},q:{p:[1.42,0,-3.42],yaw:0,lean:.02,head:[mix(0,.10,ss(.2,.4,l)),mix(0,.06,ss(.2,.4,l)),0]}}})}});
// 15. the evening of the lighthouse a fork fell
S('soirphare',43.14,'maison','nuit9',{dof:.30,bloom:.9,cam:(u)=>[[mix(1.62,1.72,u),mix(1.50,1.53,u),mix(-1.35,-.62,E(u))],[mix(1.70,1.88,u),mix(1.60,1.84,u),3],mix(32,44,E(u)),mix(.05,-.02,u)],
 go(t,l){setMood({...MOOD.nuit9,fogK:.0025});LAMPES(.8);const q=[7.5,-14,170];PR('tL',S_.tour9,q,null,1.35);const o=[q[0],q[1]+1.35*28.2,q[2]],s=.5+.5*sin(t*2.6);LUM('tl',o,9+9*Math.pow(s,8),'#ffe9b0',.95);RAY('bm',o,norm([sin(t*1.3)*.8,-.02,-1]),120,.10,.40,'#ffe9b0');P('hugoR',{...stand(t),p:[1.22,0,-.52],yaw:.20,aL:DOWN,aR:DOWN},'choc')}});
S('fourch',44.46,'maison','souper',{dof:.8,shake:[[43.78,.35]],cam:(u)=>[[mix(2.62,2.46,E(u)),mix(1.40,1.30,u),mix(-1.98,-2.08,u)],[2.10,mix(1.10,.82,E(u)),-2.72],mix(37,42,u),mix(.12,-.05,E(u))],
 go(t,l){dedans(t,{lou:0,pere:0,soeur:0,inconnu:0,hugo:{f:'scared',q:{aR:{...TBL(.0,.74,-.10),curl:OUV}}},mere:{f:'grave',x:{ly:-.4},q:{p:[1.55,0,-3.5],lean:.0,head:[.2,.10,0]}}});const F=.60,q=clamp(l/F),e=Math.max(0,l-F),y=l<F?mix(1.20,.765,q*q):.765+Math.abs(.09*sin(e*16))*Math.exp(-e*7);PR('fo',S_.fourchette,[2.10+.1*e,y,-2.60+.05*e],euler(.6+e*3,mix(.3,H2,clamp(q*1.05)),q*2.2+e*2),1.45)}});
// 16. the next day she invited a gendarme to dinner
S('invite',45.80,'lande9','jour9',{dof:.50,shC:[0,1,0],shQ:4,cam:(u)=>[[mix(-1.7,-.9,E(u)),mix(1.05,1.42,E(u)),mix(2.4,2.0,punch(u))],[mix(.0,.05,u),1.38,0],mix(30,37,punch(u)),mix(-.12,.04,E(u))],
 go(t,l){PR('fg',S_.fourgon,[2.2,0,-2.6],euler(-.45),1);P('gend',{...stand(t),p:[.48,0,0],yaw:-H2+.45,aL:DOWN,aR:{w:[-.02,mix(-.4,.10,ss(.5,.9,l)),.24],f:[-.3,1,0],a:[-.3,0,-1],pole:[1,-.4,0],curl:G},head:[0,.10,0]},'doute');P('mere',{...stand(t),p:[-.42,0,0],yaw:H2-.45,aR:{w:[.02,-.12,.42],f:[-.1,.2,1],a:[0,1,0],pole:[.8,-.6,0],curl:OUV},head:[0,-.10,0]},'parle',{open:.01+.04*talk(20,t)})}});
S('diner',47.14,'maison','souper',{dof:.65,cam:(u)=>[[mix(2.20,2.40,E(u)),mix(1.15,1.28,u),mix(-1.20,-1.32,u)],[mix(3.22,3.18,u),mix(1.24,1.30,u),-2.62],mix(36,41,punch(u)),mix(.10,-.04,E(u))],
 go(t,l){dedans(t,{lou:0,pere:0,soeur:0,hugo:0,inconnu:{f:'calme',q:{head:[.0,.18,0]}},mere:0});const a=P('mere',{...stand(t),p:[2.88,0,-3.18],yaw:.35,lean:.20,head:[.2,.12,0],aL:{w:[.10,-.34,.40],f:[-.3,0,1],a:[0,1,0],pole:[.8,-.5,0],curl:G},aR:{w:[.06,mix(-.24,-.36,ss(.1,.6,l)),.48],f:[-.1,0,1],a:[0,1,0],pole:[.8,-.5,0],curl:G}},'calme',{lx:.3});PR('as',S_.assiette0,add(palm(a,'R',.09,0),[0,.01,.06]),null,1)}});
// 17. you put an old sheet of paper on the table
const FL=[1.20,yT+.006,-1.98];
S('feuille',48.72,'maison','souper',{dof:.60,cam:(u)=>[[mix(.35,.62,E(u)),mix(1.55,1.42,u),mix(-2.75,-2.62,E(u))],[mix(1.18,1.20,u),mix(1.05,.86,E(u)),mix(-1.70,-1.90,u)],mix(35,40,punch(u)),mix(-.10,.04,E(u))],
 go(t,l){dedans(t,{lou:0,mere:0,soeur:0,pere:0,hugo:0});const k=ss(.15,.75,l),a=TOI(t,[1.20,0,-1.42],PI,'calm',{lean:.30*k,head:[0,.18,0],aL:MN(mix(-.20,-.34,k),mix(.40,.56,k)),aR:MN(mix(-.20,-.34,k),mix(.40,.56,k))});const h=add(mixv(palm(a,'L'),palm(a,'R'),.5),[0,.02,-.12]);PR('liv',S_.listeV,mixv(h,FL,ss(.45,.8,l)),euler(0,mix(-.6,-H2,ss(.3,.8,l)),0),1)}});
S('lisent',49.90,'maison','souper',{dof:.55,cam:(u)=>[[mix(2.45,2.20,E(u)),mix(1.42,1.46,u),mix(-1.55,-1.62,u)],[mix(.55,.48,u),mix(1.10,1.14,u),-2.80],mix(35,40,punch(u)),mix(.08,-.04,E(u))],
 go(t,l){const k=ss(.1,.6,l);dedans(t,{lou:0,mere:0,hugo:0,pere:{f:'choc',q:{lean:.10+.18*k,head:[-.2,.25*k,0]}},inconnu:0,soeur:{f:'choc',q:{lean:.08+.18*k,head:[.2,.25*k,0]}}});PR('liv',S_.listeV,FL,euler(0,-H2,0),1)}});
// 18. twelve lines, and his handwriting
S('douze',52.00,'maison','souper',{dof:.35,vig:.18,cam:(u)=>[[mix(1.02,1.24,E(u)),mix(yT+.34,yT+.28,u),mix(-1.88,-1.70,E(u))],[mix(1.10,1.21,E(u)),yT,mix(-2.12,-1.90,E(u))],mix(38,42,u),mix(-.12,.04,E(u))],
 go(t,l){LAMPES(.9);chaises();lampe(1,[1.5,1.7,-1.5],1.0);PR('liv',S_.listeV,FL,euler(0,-H2,0),1)}});
// 19. the plate too many was yours
S('assiette',53.42,'maison','souper',{dof:.70,shake:[[53.0,.15]],cam:(u)=>[[mix(.62,.85,E(u)),mix(1.42,1.34,u),mix(-1.15,-1.30,u)],[mix(1.42,1.45,u),mix(1.20,.84,E(u)),mix(-2.5,-2.05,E(u))],mix(36,40,punch(u)),mix(.10,-.04,E(u))],
 go(t,l){const k=ss(.05,.75,l);dedans(t,{lou:0,pere:0,soeur:0,hugo:0,inconnu:0,mere:{f:'doux',q:{p:[1.46,0,-3.05],yaw:0,lean:.34,head:[0,.16,0],aR:{w:[-.02,mix(-.34,-.52,k),mix(.40,.62,k)],f:[-.1,-.2,1],a:[0,1,0],pole:[.8,-.4,0],curl:OUV},aL:TBL(.05,.52,-.40)}}});PR('as0',S_.assiette0,[1.45,yT+.004+.05*(1-k),mix(-2.42,-1.98,k)],null,1.1)}});
S('tienne',LEN,'maison','souper',{dof:.55,cam:(u)=>[[mix(2.75,2.35,E(u)),mix(1.22,1.38,u),mix(-3.55,-3.30,E(u))],[mix(1.25,1.10,u),mix(1.20,1.28,u),mix(-1.75,-1.45,u)],mix(33,38,E(u)),mix(-.08,.03,E(u))],
 go(t,l){dedans(t,{lou:0,pere:0,soeur:0,hugo:0,inconnu:0,mere:0,sansCh:{}});PR('as0',S_.assiette0,[1.45,yT+.004,-1.98],null,1.1);PR('liv',S_.listeV,FL,euler(0,-H2,0),1);TOI(t,[1.45,0,-1.30],PI,l>.7?'happy':'sad',{hk:.60,lean:.05,head:[0,mix(.35,-.02,ss(.4,.9,l)),0],aL:MN(-.12,.46),aR:MN(-.12,.46)});P('mere',{...stand(t),p:[.78,0,-1.25],yaw:PI-.5,aL:{w:[.05,-.02,.42],f:[.2,.2,1],a:[0,1,0],pole:[.9,-.4,0],curl:OUV},aR:DOWN,head:[-.3,.05,0]},'doux');P('hugoR',{...stand(t),p:[-1.0,0,-.75],yaw:PI-.7,aL:DOWN,aR:DOWN},l>.6?'angry':'calm')}});
