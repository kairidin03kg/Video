// Two the same. The bicycle, the teacher, the dog who is never wrong. Eighteen years. The cash box. "Have you forgotten nothing?"
import {w,W,A,M,U,S_,prop,fx,talk,E,K,T,LEN,P,PR,LAMPES,HALOS,LUM,lampe,BISOU,SURTETE,way,path,add,sub,mul,norm,mix,mixv,clamp,ss,euler,G,br,DOWN,PI,H2,out,back,setMood,MOOD,moodMix,punch,stand,palm,at,S,NET,OUV,LAP,TBL,POING,DOIGT,MONTRE,JOIE,TIENS,POCHE,bateau,eclat,tete,CHIEN,COURT,MARCHE,SC,PY,sin,cos,GYRO,REG,FEUILLE,TUMBLE,float,ASSIS,WI,late,FALL,HIP,mouettes} from './scenes.js';
const KN=(a,s,n)=>{const o=a.sk.o['shin'+s];PR(n,S_.cicatrice9,at(a,'shin'+s,add(o,[0,-.01,.066])),a.sk.B['shin'+s].R,.95*a.S/.64)};
// 1. shoulder to shoulder; the two heads turn like one
S('pareils',2.02,'port9','jour9',{dof:.7,eclat:eclat(.9,.25),shC:[0,2.4,-1],shQ:4,cam:(u,l)=>[[mix(-.9,.10,E(u)),PY+mix(1.25,1.46,E(u)),mix(1.75,.72,punch(u))],[0,PY+mix(1.40,1.42,u),-1.1],mix(33,40,E(u)),mix(-.14,.02,E(u))],
 go(t,l){const k=ss(.55,.80,l)-ss(1.15,1.38,l);P('toi',{...stand(t),p:[-.27,PY,-1.1],yaw:.05,head:[1.15*k,0,.10*sin(l*3)]},l>1.35?'grin':'calm');P('hugo',{...stand(t),p:[.27,PY,-1.1],yaw:-.05,head:[-1.15*k,0,-.10*sin(l*3)]},l>1.35?'grin':'calm')}});
// 2. the same nose (there is none)
S('nez',3.00,'port9','jour9',{dof:.8,shC:[0,2.4,-1],shQ:4,cam:(u)=>[[mix(.18,-.06,E(u)),PY+1.46,mix(.46,.32,punch(u))],[0,PY+1.42,-1.1],mix(40,47,punch(u)),mix(.08,-.03,E(u))],
 go(t,l){const k=ss(.12,.34,l),q=l>.35?.10:0;for(const[n,s]of[['toi',-1],['hugo',1]])P(n,{...stand(t),p:[s*.27,PY,-1.1],yaw:-s*.02,[s<0?'aR':'aL']:{w:[-.10,mix(-.4,.33,k),.40],f:[-.35,.9,-.30],a:[-.2,-.2,-1],pole:[.8,-.7,0],curl:[.0,1.4,1.4,1.4,1.1]}},'puzzled',{ly:mix(0,-.10,k),in:.05*k})}});
// 3. the same voice
S('voix',3.92,'port9','jour9',{dof:.6,shC:[0,2.4,-1],shQ:4,shake:[[3.2,.35]],cam:(u)=>[[mix(-.75,.75,E(u)),PY+mix(.95,1.25,u),mix(.55,.40,punch(u))],[0,PY+1.38,-1.1],mix(30,34,u),mix(.12,-.12,E(u))],
 go(t,l){const m=.075+.055*Math.abs(sin(l*13));for(const[n,s]of[['toi',-1],['hugo',1]])P(n,{...stand(t),p:[s*.27,PY,-1.1],yaw:s*.55,lean:.10,head:[0,-.18,0],aL:JOIE,aR:JOIE},'shout',{r:m})}});
// 4. the same scar on the knee: along two pairs of legs
S('genou',5.46,'chambre9','pieceJ',{dof:.9,cam:(u,l)=>{const a=ss(.0,.42,u),b=ss(.52,1,u);return[[mix(-.30,.06,a),mix(mix(.22,.30,a),.95,b),mix(mix(1.22,1.10,a),1.62,b)],[mix(-.06,.0,a),mix(.27,.74,b),.30],mix(mix(50,58,a),34,b),mix(-.10,.06,E(u))]},
 go(t,l){const k=ss(.0,.25,l),q=ss(.75,1.0,l);const a=P('toiE',{...stand(t),p:[-.20,0,.25],yaw:.06,lean:.30*(1-q),head:[0,.25*(1-q),0],lL:[.06,0,0,.0],aL:{w:[.05,-.62,.30],f:[-.2,-1,.4],a:[-.3,.2,1],curl:[0,1.3,1.4,1.4,1]}},q>.5?'grin':'calm');const b=P('hugoE',{...stand(t),p:[.20,0,.25],yaw:-.06,lean:.30*(1-q),head:[0,.25*(1-q),0],aR:{w:[.05,-.62,.30],f:[-.2,-1,.4],a:[-.3,.2,1],curl:[0,1.3,1.4,1.4,1]}},q>.5?'grin':'calm');KN(a,'L','ci1');KN(b,'R','ci2')}});
// 5. because you fell off the same bicycle
const CB=6.72;
S('velo',7.36,'lande9','jour9',{dof:.35,shake:[[CB,1.4]],shakeC:.25,cam:(u,l,t)=>{const z=-34+9.5*l,k=ss(.65,.9,u);return[[mix(1.5,-.5,E(u)),mix(.50,.42,u),z+mix(3.3,1.9,ss(0,.7,u))+1.5*k],[mix(.0,.0,u),mix(.75,1.25,k),z],mix(27,24,k),mix(-.16,.14,E(u))]},
 go(t,l){const v=9.5,q=CB-t+l,c=t<CB,z=-34+v*Math.min(l,q),e=Math.max(0,t-CB),wb=.10*sin(l*15)*(c?1:0),R=c?euler(wb,0,wb*1.2):euler(.4,1.2*Math.min(1,e*4),.6);PR('velo',S_.velo,[0,c?.02:.10+.8*e-2*e*e,z+(c?0:e*3)],R,1.15);
  const ped=sin(l*22),fl=(n,x,h,s)=>{const p=[x*(1+3*e),.78+h+3.2*e-4.6*e*e,z+.1+8.5*e];float(n,p,euler(s*.6*e,3.6*e+.3,s*2*e),TUMBLE(t*2),'scared')};
  if(c){P('toiE',{p:[.0,.10,z-.10],yaw:wb,hk:.80,lean:.34,lL:[.16+.14*ped,.10+.10*ped,.1,-.03],lR:[.16-.14*ped,.10-.10*ped,.1,-.03],aL:{w:[.04,-.32,.62],f:[0,-.2,1],a:[0,1,0],pole:[1,-.3,-.2],curl:G},aR:{w:[.04,-.32,.62],f:[0,-.2,1],a:[0,1,0],pole:[1,-.3,-.2],curl:G},head:[0,-.25,0]},l>1.0?'scared':'happy');
   P('hugoE',{p:[.0,.30,z-.46],yaw:wb,hk:.93,lean:.22,aL:{...JOIE,w:[.30,.55+.1*sin(l*14),.1]},aR:{...JOIE,w:[.30,.55-.1*sin(l*14),.1]},head:[.0,-.10,.1*sin(l*9)]},l>1.0?'scared':'laugh')}
  else{fl('toiE',-.25,0,-1);fl('hugoE',.30,.28,1);fx(t,[{k:'puff',t:CB,p:[0,.1,-34+v*(CB-5.46)],n:40,r:1.0,r0:.2,s:.10,h:.6,life:.7,seed:3},{k:'plate',t:CB,p:[0,.1,-34+v*(CB-5.46)],n:16,v:2.6,up:2.4,d:[0,.4,2],r0:.2,s:.05,life:.8,seed:5}])}}});
// 6. a plain DNA test sees one man, not two
const ADN=(t,k)=>{for(const[n,s,m]of[['adR',-1,S_.adnR],['adB',1,S_.adnB]])PR(n,m,[s*.62*(1-k),1.15,0],euler(t*1.9+(1-k)*(s>0?.8:0),0,s*.10*(1-k)),1.0);LUM('ad',[0,1.15,.0],1.5*k+.01,'#fff1d0',.38*k)};
S('adn',9.42,'fond9','pieceF',{dof:.45,cam:(u)=>[path([[0,[-1.7,.15,2.2]],[.5,[-.3,1.0,2.9]],[1,[.9,1.9,2.4]]],u),[0,mix(.8,1.2,u),0],mix(30,34,u),mix(-.22,.10,E(u))],go(t,l){ADN(t,0)}});
S('adn2',11.52,'fond9','pieceF',{dof:.4,shake:[[10.62,.5]],cam:(u)=>[[mix(1.4,-.35,E(u)),mix(1.5,1.15,E(u)),mix(2.9,1.75,punch(u))],[0,1.15,0],mix(32,36,u),mix(.10,-.06,E(u))],go(t,l){ADN(t,ss(.25,1.12,l))}});
// 7. as children you swapped jackets behind the desk
S('echange',13.42,'classe9','pieceJ',{dof:.45,cam:(u)=>[[mix(-1.5,.9,E(u)),mix(.55,1.15,E(u)),mix(3.0,2.5,E(u))],[mix(-.1,.05,u),.92,1.05],mix(26,30,u),mix(.14,-.08,E(u))],
 go(t,l){const F=(a,b)=>clamp((l-a)/(b-a)),h=F(.30,1.25),q=h<.5?.5*Math.pow(2*h,.72):1-.5*Math.pow(2-2*h,.72),ar=sin(PI*q);P('maitresse',{...stand(t),p:[.5,0,-1.75],yaw:PI+.1,aR:{w:[.12,.30,.42],f:[0,1,.2],a:[0,0,1],pole:[1,-.3,0],curl:[1,1.1,1.2,1.2,.8]}},'calme');
  const ar1={w:[.06,mix(-.05,.12,q),.62],f:[0,.4,1],a:[0,1,0],pole:[.6,-1,-.2],curl:OUV};P(h>=1?'toiEB':'toiE',{...stand(t),p:[-.62,0,1.25],yaw:H2-.55,lean:.08,aL:ar1,aR:ar1},'grin');P(h>=1?'hugoER':'hugoE',{...stand(t),p:[.62,0,1.25],yaw:-H2+.55,lean:.08,aL:ar1,aR:ar1},'mock');if(h>0&&h<1){PR('vr',S_.vesteR,[mix(-.45,.45,q),.72+.42*ar,1.30],euler(-.5+q*1.6,.2*ar,-.4+q*1.6),.52);PR('vb',S_.vesteBl,[mix(.45,-.45,q),.66+.06*ar,1.16],euler(.5-q*1.6,.1,.5-q*1.5),.52)}}});
// 8. the teacher looks at one, at the other, at the first again
S('maitresse',14.86,'classe9','pieceJ',{dof:.7,cam:(u)=>[[mix(.55,-.55,E(u)),mix(1.05,1.22,u),mix(1.70,1.25,E(u))],[0,mix(1.20,1.34,E(u)),-.35],mix(30,38,punch(u)),mix(-.10,.08,E(u))],
 go(t,l){const k=Math.sign(sin(l*8.2))*Math.min(1,Math.abs(sin(l*8.2))*2.2);P('maitresse',{...stand(t),p:[0,0,-.55],yaw:0,lean:.34,head:[.62*k,.10,.10*k],aL:HIP,aR:HIP},l>1.05?'choc':'doute',{lx:.3*k});P('toiEB',{...stand(t),p:[-.50,0,.22],yaw:PI-.35,head:[-.2,-.25,0]},'grin');P('hugoER',{...stand(t),p:[.50,0,.22],yaw:PI+.35,head:[.2,-.25,0]},'grin')}});
// 9. red is you, blue is him
const UN=(n,to,x,rk,f)=>S(n,to,'classe9','pieceJ',{dof:.75,focus:NET(.13),cam:(u)=>[[x*mix(.55,.05,E(u)),mix(.78,.94,E(u)),mix(1.55,1.02,punch(u))],[0,mix(.86,.89,u),.10],mix(36,42,punch(u)),x*mix(.14,-.03,E(u))],
 go(t,l){const q=back(clamp((l-.12)/.22));P(rk,{...stand(t),p:[0,0,.10],yaw:0,head:[0,-.03,x*.10*q],aR:{w:[mix(.1,-.10,q),mix(-.6,-.12,q),mix(.2,.24,q)],f:[-1,.25,-.3],a:[0,.1,-1],pole:[.8,-.7,.1],curl:[0,1.35,1.4,1.4,.9]}},[f,'grin',ss(.5,.7,l)])}});
UN('rouge',16.10,-1,'toiE','happy');UN('bleue',17.46,1,'hugoE','mock');
// 10. it worked on everybody
S('marchait',18.98,'classe9','pieceJ',{dof:.4,cam:(u)=>[[mix(2.4,1.2,E(u)),mix(1.7,.95,E(u)),mix(2.5,2.3,u)],[mix(.3,0,u),.85,.6],mix(24,31,E(u)),mix(.10,-.06,E(u))],
 go(t,l){const k=K(clamp((l-.35)/.25)),j=.10*Math.max(0,sin((l-.35)*7))*(l>.35);MARCHE('maitresse',t,17.46,[-.2,0,-.9],-.9,1.0,{head:[0,.12,0]},'doute');const cl={w:[mix(.1,.02,k),mix(-.4,.40,k),mix(.2,.50,k)],f:[0,1,.3],a:[0,.1,-1],pole:[.8,-.6,0],curl:OUV};P('toiEB',{...stand(t),p:[-.36,j,.8],yaw:H2-.35,aL:cl},'laugh');P('hugoER',{...stand(t),p:[.36,j,.8],yaw:-H2+.35,aR:cl},'laugh')}});
// 11. except on Biscuit
S('biscuit',20.80,'lande9','jour9',{dof:.5,shake:[[19.55,.6]],cam:(u)=>[[mix(.70,.30,E(u)),mix(.18,.40,E(u)),mix(1.05,.52,punch(u))],[mix(.06,.05,u),mix(.55,.63,u),-.2],mix(26,31,punch(u)),mix(-.14,.05,E(u))],
 go(t,l){const g=ss(.45,.62,l);CHIEN(t,[0,0,-.55],0,{jaw:.55*g*(.6+.4*sin(t*31)),crocs:g>.3,head:[mix(.5,.06,g),mix(-.1,.14,g)+.02*sin(t*53)*g,0],tail:-.5*g,y:0});P('hugoE',{...stand(t),p:[.62,0,-1.75],yaw:-.35-.25*g,lean:-.12*g,aL:{w:[.2,.05,.4],f:[0,1,.2],a:[-1,0,.2],pole:[.8,-.6,0],curl:OUV},aR:{w:[.2,.05,.4],f:[0,1,.2],a:[-1,0,.2],pole:[.8,-.6,0],curl:OUV}},g>.4?'scared':'grin');P('toiE',{...stand(t),p:[-.55,0,-1.55],yaw:.25,head:[.4*g,0,0]},'happy')}});
// 12. a police dog can tell two real twins by the smell
S('odeur',22.55,'port9','jour9',{dof:.8,shC:[0,1.9,-1],shQ:3,cam:(u)=>{const k=ss(.36,.62,u);return[[mix(-.42,.42,k),PY+mix(.34,.38,u),mix(-.30,-.34,u)],[mix(-.16,.16,k),PY+.62,-1.05],mix(38,42,u),mix(-.08,.08,k)]},
 go(t,l){const k=ss(.55,1.0,l),sn=.02*sin(t*38);P('toi',{...stand(t),p:[-.62,PY,-1.15],yaw:.3},'calm');P('hugo',{...stand(t),p:[.62,PY,-1.15],yaw:-.3},'worried');const g=CHIEN(t,[mix(-.06,.06,k),PY,-1.42],mix(-.55,.55,k),{head:[mix(-.55,.55,k),-.10+sn,0],wag:1});SURTETE('kep',S_.kepi9,g,[0,.088,.015],[0,-.12,0],.74)}});
S('kepi',24.42,'port9','jour9',{dof:.5,shC:[0,1.9,-1],shQ:3.5,cam:(u)=>[[mix(1.5,.35,E(u)),PY+mix(.35,.62,E(u)),mix(.9,.55,E(u))],[mix(.1,.0,u),PY+mix(.80,.66,E(u)),-1.3],mix(27,36,E(u)),mix(.12,-.05,E(u))],
 go(t,l){P('gend',{...stand(t),p:[-.62,PY,-1.7],yaw:.15,aL:HIP},'dur');P('gend2',{...stand(t),p:[.66,PY,-1.7],yaw:-.15,aR:{w:[.20,.22,.16],f:[-.8,.5,.1],a:[-.2,.4,-1],pole:[1,.1,-.2],curl:[.05,.05,.05,.05,.2]}},'sourire');PR('fg',S_.fourgon,[3.6,PY,-4.2],euler(.2));const g=CHIEN(t,[0,PY,-1.35],.1,{sit:1,wag:1,head:[0,-.06,.08*sin(t*3)]});SURTETE('kep',S_.kepi9,g,[0,.088,.015],[0,-.12,0],.74)}});
// 13. Biscuit is not a policeman; but he has a nose
S('pas',26.02,'lande9','jour9',{dof:.7,cam:(u)=>[[mix(-.62,.30,E(u)),mix(.42,.60,E(u)),mix(.95,.72,E(u))],[0,.60,.0],mix(34,42,punch(u)),mix(-.10,.06,E(u))],
 go(t,l){const f=ss(.35,.62,l),e=.10*sin(l*26)*(1-ss(.6,1.1,l))*f;const g=CHIEN(t,[0,0,-.12],0,{sit:1,head:[.1*sin(l*5),mix(-.02,.06,f),mix(0,.28,ss(.8,1.1,l))]});SURTETE('kep',S_.kepi9,g,[.008*f,mix(.088,.050,f),mix(.015,.040,f)],[e,mix(-.12,.40,f),.10*f],.80)}});
S('dunez',27.10,'lande9','jour9',{dof:1.0,cam:(u)=>[[mix(.18,.01,E(u)),mix(.36,.54,E(u)),mix(.72,.46,punch(u))],[0,mix(.55,.60,u),.0],mix(36,34,punch(u)),mix(.10,.0,E(u))],
 go(t,l){const s=.045*sin(l*30)*ss(.1,.3,l);CHIEN(t,[0,0,-.32],0,{head:[0,-.10+s,.03*sin(l*13)],wag:1,jaw:.12})}});
// 14. today you are eighteen: two children jump, two young men land
S('dixhuit',29.12,'lande9','jour9',{dof:.35,shake:[[28.46,.7]],cam:(u,l)=>{const a=mix(-.76,.75,E(u)),r=mix(3.1,2.9,u);return[[r*sin(a),mix(.35,.75,u),r*cos(a)],[0,mix(.95,1.25,ss(.3,.6,u)),0],mix(26,28,u),mix(-.14,.10,E(u))]},
 go(t,l){const j=clamp((l-.35)/1.01),y=1.05*4*j*(1-j)*(l>.35?1:0),g=l>.86,o={...stand(t),aL:JOIE,aR:JOIE,hk:j>0&&j<1?.86:.90,lL:[.18*sin(l*9),.1*(y>.05),.3],lR:[-.18*sin(l*9),.1*(y>.05),.3]};if(l>.80&&l<.98)LUM('jm',[0,1.0+y*.6,.1],2.2,'#fff4dc',.9*(1-Math.abs(l-.88)/.10));P(g?'toi':'toiE',{...o,p:[-.45,y*.8,0],yaw:.10},'happy');P(g?'hugo':'hugoE',{...o,p:[.45,y*.8,0],yaw:-.10},'happy');if(l>1.35)fx(t,[{k:'puff',t:28.46,p:[0,.05,0],n:30,r:1.1,r0:.4,s:.09,h:.3,life:.6,seed:8}])}});
// 15. tomorrow you start with the sea rescuers
S('sauveteur',31.62,'port9','jour9',{dof:.35,shC:[-9.6,2.4,-4],shQ:5,cam:(u)=>[path([[0,[-6.4,PY+.55,-1.4]],[.45,[-9.0,PY+1.35,-1.5]],[1,[-10.0,PY+1.55,-2.0]]],u),[mix(-10.2,-10.0,u),mix(PY+2.6,PY+1.62,E(u)),mix(-5.3,-4.2,E(u))],mix(24,30,E(u)),mix(.14,-.04,E(u))],
 go(t,l){const k=back(clamp((l-1.0)/.25));P('toi',{...stand(t),p:[-9.95,PY,-4.1],yaw:.05,lean:-.04,aL:HIP,aR:{w:[mix(.1,.18,k),mix(-.7,.24,k),.16],f:[-.8,.5,.1],a:[-.2,.4,-1],pole:[1,.1,-.2],curl:[.05,.05,.05,.05,.2]},head:[0,-.05,0]},'happy');mouettes(t,[-10,7.5,-4],4,3,.9)}});
// 16. Hugo has stolen the cash box of the harbour
S('vole',33.68,'port9','jour9',{dof:.35,shakeC:.3,shC:[2,2,-1.5],shQ:7,cam:(u,l)=>{const x=-3+4.6*l;return[[x+mix(3.4,2.0,E(u)),PY+mix(.45,1.2,E(u)),mix(.4,.7,u)],[x,PY+mix(.95,1.15,u),-1.7],mix(26,30,u),mix(-.14,.08,E(u))]},
 go(t,l){const x=-3+4.6*l,a=COURT('hugo',t,31.62,[-3,PY,-1.7],H2,4.6,{aL:TIENS(-.30,.36,-.12),aR:TIENS(-.30,.36,-.12),lean:.26,head:[l>.9&&l<1.4?1.1:.0,-.05,0]},l>.9&&l<1.4?'scared':'grin');const h=mixv(palm(a,'L'),palm(a,'R'),.5);PR('caisse',S_.caisse9,add(h,[0,-.10,0]),euler(H2+.2*sin(t*9),.15*sin(t*17),0),1.05);for(let i=0;i<3;i++)PR('bil'+i,S_.billets9,[x-1.0-i*1.1,PY+1.15+.25*sin(t*3+i)+.1*i,-1.7],euler(t*2+i,t*1.4,i),.55)}});
// 17. and the gendarmes are looking for him: he is behind the crates
S('cherchent',35.22,'port9','jour9',{dof:.35,shC:[6,2.2,-2],shQ:6,cam:(u)=>[[mix(7.4,6.5,E(u)),PY+mix(.55,.80,u),mix(-.1,-.35,u)],[mix(4.6,5.0,u),PY+mix(1.0,.85,u),-3.2],mix(24,28,u),mix(.08,-.06,E(u))],
 go(t,l){P('hugo',{...stand(t),hk:.54,lean:.42,p:[5.95,PY,-1.55],yaw:.4,lL:[.12,0,0,.06],lR:[.02,0,0,.06],aL:TIENS(-.34,.32,-.1),aR:TIENS(-.34,.32,-.1),head:[mix(-.9,.7,ss(.5,.8,l)),-.05,0]},l>.8?'mock':'scared');PR('caisse',S_.caisse9,[6.08,PY+.46,-1.20],euler(.4),1);PR('fg',S_.fourgon,[-3.2,PY,-4.6],euler(0));GYRO(t,[-2.2,PY+2.3,-4.6]);for(const[n,x,k]of[['gend',2.2,0],['gend2',.9,.3]])COURT(n,t,33.68,[x,PY,-3.6-k],H2,2.9,{ph:k},'dur')}});
// 18. that, he forgot to tell you: a foot, a bag, a coin
S('oublie',37.02,'chambre9','pieceJ',{dof:.7,shC:[-.4,0,-.7],shQ:3.5,cam:(u,l)=>[[mix(.78,.86,u),mix(.14,.20,u),mix(-.35,.25,E(u))],[mix(-1.0,-.35,E(u)),mix(.24,.50,E(u)),mix(-.95,-.75,u)],mix(25,23,u),mix(.12,-.05,E(u))],
 go(t,l){const k=K(clamp((l-.14)/.35)),c=out(clamp((l-.35)/1.05)*2.4)*1.03;P('hugo',{...stand(t),p:[-.42,0,-.80],yaw:-H2+.5*ss(.6,.9,l),lL:[mix(-.08,.46,k)*(1-ss(.6,.9,l)),.13*k*(1-k)*4,0,.05],head:[mix(0,.9,ss(.6,.85,l)),-.05,.06]},['calm','mock',ss(.7,.9,l)]);PR('sac',S_.sac9,[mix(-.86,-1.55,k),0,mix(-.98,-1.05,k)],euler(H2+.2),1);if(c>.01)PR('piece',S_.piece9,[mix(-.80,.72,c),.033,mix(-.95,-.42,c)],euler(-H2+.35+c*c*1.5,0,0),1.15)}});
// 19. come, we go and see the old lighthouse, like when we were small
S('viens',38.22,'chambre9','pieceJ',{dof:.6,cam:(u)=>[[mix(-.9,.25,E(u)),mix(1.20,1.42,E(u)),mix(1.75,1.30,punch(u))],[.05,1.34,-.35],mix(30,38,punch(u)),mix(-.12,.06,E(u))],
 go(t,l){const k=K(clamp(l/.22));P('toi',{...stand(t),p:[.36,0,-.35],yaw:-.30,head:[-.45*k,0,.10*k]},'puzzled');P('hugo',{...stand(t),p:[-.28,0,-.35],yaw:.45,lean:.12,aL:{w:[mix(.1,.08,k),mix(-.5,.02,k),mix(.2,.52,k)],f:[.5,.1,1],a:[0,1,0],pole:[.7,-.8,0],curl:OUV},head:[.25,0,.08]},'grin',{talk:talk(13,t)})}});
S('levieux',40.18,'chambre9','pieceJ',{dof:.35,cam:(u)=>[[mix(.10,.0,u),mix(1.55,1.50,u),mix(1.55,-.95,rushE(u))],[mix(.0,.10,u),1.46,-2.3],mix(26,34,u),mix(.08,-.02,E(u))],
 go(t,l){const k=back(clamp(l/.25));P('hugo',{...stand(t),p:[-.52,0,-.75],yaw:PI-.35,aL:MONTRE(.05,.12*k,.72),aR:DOWN},'happy',{talk:talk(13,t)});P('toi',{...stand(t),p:[.55,0,-.70],yaw:PI+.35,head:[.1,0,0]},'smile')}});
// 20. at the door your mother asks, like every day
const LJ=()=>{LAMPES(.8);PR('bat',S_.battant9,[-1.95,0,-.12],euler(1.45))},MER=(t,o={},f='doux',x)=>P('mere',{...stand(t),p:[-1.45,.0,-.22],yaw:0,...o},f,x);
S('porte',42.98,'maisonO','jourM',{dof:.35,shQ:4.5,shC:[-1.2,1,1],cam:(u)=>[path([[0,[3.4,.45,5.6]],[.5,[.9,1.0,4.2]],[1,[-.75,1.42,2.5]]],E(u)),[mix(-.6,-1.42,E(u)),mix(1.2,1.42,u),mix(.6,-.1,u)],mix(26,33,u),mix(.12,-.05,E(u))],
 go(t,l){LJ();MER(t,{aR:{w:[-.05,-.30,.30],f:[-1,.1,.2],a:[0,1,0],pole:[.7,-.7,0],curl:G},aL:{w:[-.02,-.38,.26],f:[-1,.1,.2],a:[0,1,0],pole:[.7,-.7,0],curl:G},head:[.3*sin(l*1.3),.05,0]},'sourire');COURT('hugo',t,40.18,[-1.1,0,.9],1.0,3.0,{},'grin');COURT('toi',t,40.18,[-1.4,0,.25],.92,2.8,{ph:.3},'happy')}});
S('question',44.26,'maisonO','jourM',{dof:.75,focus:NET(.13),shQ:3,shC:[-1.4,1,0],cam:(u)=>[[mix(-1.05,-1.30,E(u)),mix(1.34,1.42,E(u)),mix(1.35,.78,punch(u))],[-1.45,1.42,-.18],mix(36,44,punch(u)),mix(.08,-.02,E(u))],
 go(t,l){LJ();MER(t,{lean:.06,head:[.08,-.03,.07],aR:{w:[.02,.02,.42],f:[0,1,.3],a:[-1,0,.2],pole:[.8,-.7,0],curl:[.2,.3,.4,.5,.3]}},'parle',{open:.012+.050*talk(15,t),m:.18})}});
// 21. no! shouts Hugo, and does not look round
S('non',45.66,'maisonO','jourM',{dof:.45,shakeC:.2,shQ:5,shC:[1,1,4],cam:(u,l)=>{const p=[.2+1.7*l,0,2.4+2.6*l];return[[p[0]+mix(1.0,.55,u),mix(1.05,1.40,u),p[2]+mix(1.8,1.35,E(u))],[p[0]-.05,1.42,p[2]],mix(30,33,u),mix(-.12,.08,E(u))]},
 go(t,l){LJ();MER(t,{},'doux');COURT('hugo',t,44.26,[.2,0,2.4],.58,3.1,{},'shout',{r:.05+.07*Math.max(talk(16,t),talk(17,t)*.4)});COURT('toi',t,44.26,[-1.0,0,1.7],.50,2.9*(1-.0),{ph:.4},'happy')}});
// 22. you stop. "I have!"
S('si',46.42,'maisonO','jourM',{dof:.7,shQ:4,shC:[1,1,4],cam:(u)=>[[mix(1.95,1.62,punch(u)),1.42,mix(4.9,4.50,punch(u))],[1.0,1.47,3.6],mix(36,42,punch(u)),mix(.10,-.02,E(u))],
 go(t,l){LJ();MER(t,{},'doux');const k=K(clamp(l/.18));P('toi',{...stand(t),p:[1.0,0,3.6],yaw:mix(-.5,.55,k)+.05,lean:mix(-.16,0,k),aR:DOIGT(.18*k,.40),head:[mix(-1.2,.12,k),0,0]},'happy',talk(18,t)>.05?{hap:0,lid:.08,r:.04+.06*talk(18,t)}:{})}});
// 23. and you come running back; like every day too
S('courant',48.12,'maisonO','jourM',{dof:.35,shakeC:.25,shQ:6,shC:[-.4,1,2],cam:(u,l)=>{const k=clamp(l/1.55);return[[mix(3.0,-.35,E(k)),mix(.42,1.25,E(k)),mix(5.6,2.35,E(k))],[mix(.8,-1.40,E(k)),mix(1.1,1.35,u),mix(2.8,.2,E(k))],mix(27,34,u),mix(-.14,.05,E(u))]},
 go(t,l){LJ();MER(t,{p:[-1.45,0,mix(.10,.85,ss(0,.7,l))],lean:.03,head:[.15,.02,0]},'sourire');const k=clamp(l/1.42),d=[-2.15,0,-1.85],q=add([.70,0,3.55],mul(d,k*.97)),ph=l*3.6;P('toi',{...(k<1?A.run(ph,{}):stand(t)),p:q,yaw:Math.atan2(d[0],d[2]),lean:.22*(1-ss(.8,1,k))},'happy');P('hugo',{...stand(t),p:[3.4,0,7.5],yaw:.5,head:[.6,0,0]},'calm')}});
// 24. the kiss. One second; nobody says a word about it
S('bisou',LEN,'maisonO','jourM',{dof:.65,bloom:.6,shQ:3,shC:[-1.4,1,1.2],cam:(u)=>{const a=mix(1.25,1.72,E(u)),r=mix(1.75,1.20,E(u));return[[-1.45+r*sin(a),mix(1.36,1.50,u),1.12+r*cos(a)],[-1.45,1.47,1.08],mix(36,42,E(u)),mix(-.06,.02,u)]},
 go(t,l){LJ();BISOU(t,'toi',[-1.45,0,.85],0,ss(0,.32,l))}});
function rushE(u){return u*u*(3-2*u)}
