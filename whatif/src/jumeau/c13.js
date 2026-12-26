// Ten years, "one minute, then". You, rescuer for real. Gerard in the bath. Five plates. And over there, in prison, it is a little cold.
import {w,W,A,M,U,S_,prop,fx,rain,talk,E,K,T,LEN,P,PR,LUM,RAY,lampe,way,path,add,sub,mul,norm,mix,mixv,clamp,ss,euler,G,br,DOWN,PI,H2,out,back,setMood,MOOD,moodMix,punch,stand,palm,at,S,NET,OUV,LAP,POING,DOIGT,TIENS,FROID,TBL,eclat,tete,SC,PY,sin,cos,ASSIS,HIP,LAMPES,HALOS,dedans,chaises,vapeur,PLACES,yT,zT,xH,zH,SMILE,bateau,gerbe,GER,VB,mouettes,late} from './scenes.js';
// 1. the judge gave him ten years
const CO=1.34;
S('juge',1.66,'tribunal9','pieceJ',{dof:.60,shake:[[CO,.9]],cam:(u)=>[[mix(-.95,-.45,E(u)),mix(1.35,1.62,E(u)),mix(2.55,1.75,E(u))],[mix(-.05,.08,u),mix(1.80,1.72,E(u)),-.55],mix(34,39,E(u)),mix(.14,-.05,E(u))],
 go(t,l){const k=t<CO?ss(CO-.75,CO-.30,t)*(1-Math.pow(clamp((t-CO+.12)/.12),2)):.04*Math.exp(-(t-CO)*9)*sin((t-CO)*50);const a=P('juge',{...stand(t),p:[0,.42,-.62],yaw:0,lean:.10+.05*(1-k),aL:TBL(.04,.60,-.36),aR:{w:[.10,mix(-.30,.30,k),mix(.62,.42,k)],f:[0,mix(.1,.9,k),1],a:[-1,0,0],pole:[1,-.3,0],curl:POING},head:[0,.06,0]},t<CO-.2?'parle':'dur',t<CO-.2?{open:.01+.04*talk(0,t)}:{});PR('ma',S_.marteau9,add(palm(a,'R',.10,0),[0,.03,.05]),euler(0,mix(H2*.95,.15,k),0),1.15)}});
// 2. one minute, then
S('quoi',2.84,'tribunal9','pieceJ',{dof:.75,focus:NET(.2),cam:(u)=>[[mix(.45,.15,E(u)),mix(1.45,1.50,u),mix(3.75,3.40,punch(u))],[0,1.47,2.3],mix(35,45,punch(u)),mix(-.08,.03,E(u))],
 go(t,l){P('gend',{...stand(t),p:[-.85,0,1.95],yaw:.15,aL:DOWN,aR:DOWN},'dur');const b=l>.18&&l<.30;P('hugoP',{...stand(t),p:[0,0,2.3],yaw:.05,aL:DOWN,aR:DOWN,head:[0,.02,.10*ss(.35,.7,l)]},'calm',b?{lid:1}:{lid:.18})}});
// 3. you, you are a sea rescuer, for real
S('sauveteur',4.24,'merX','mer9',{dof:.35,eclat:eclat(.6,.16),shakeC:.25,cam:(u,l)=>{const z=150+VB*1.1*l;return[[mix(-3.6,-1.9,E(u)),mix(.75,1.55,E(u)),z+mix(6.2,4.4,E(u))],[0,mix(1.35,1.55,u),z],mix(29,36,u),mix(.14,-.06,E(u))]},
 go(t,l){const z=150+VB*1.1*l,b=bateau(t,[0,0,z],0,1.1);fx(t,gerbe(t,l,[0,0,z],0,10,1.25));P('toiF',{...stand(t),hk:.92,p:b.q([.02,.20,-.30]),yaw:-.10,lean:.16,aR:TIENS(-.20,.44,.08),aL:{w:[.16,.22,.22],f:[-.8,.5,.1],a:[-.2,.4,-1],pole:[1,.1,-.2],curl:[.05,.05,.05,.05,.2]},head:[-.05,-.03,0]},'happy');mouettes(t,[0,5.5,z-3],4,4,.9)}});
S('vrai',5.62,'port9','jour9',{dof:.55,shC:[-9.6,2.4,-4],shQ:5,cam:(u)=>[[mix(-8.2,-8.75,E(u)),PY+mix(1.05,1.42,E(u)),mix(-2.0,-2.45,E(u))],[mix(-9.65,-9.55,u),PY+mix(1.50,1.46,u),-4.4],mix(31,38,punch(u)),mix(-.12,.04,E(u))],
 go(t,l){PR('aff',S_.affiche9,[-9.05,PY+1.55,-5.02],null,1.0);const k=back(clamp((l-.15)/.28));P('toiF',{...stand(t),p:[-10.0,PY,-4.15],yaw:.30,aR:HIP,aL:{w:[mix(.1,.18,k),mix(-.7,.02,k),mix(.1,-.30,k)],f:[.7,.1,-1],a:[0,1,0],pole:[1,-.3,0],curl:[.0,.0,1.3,1.3,1.3]},head:[0,-.04,-.06*k]},'grin')}});
// 4. Gerard sleeps in the bath and nobody dares to talk to him about it
const RONF=t=>.5+.5*sin(t*3.6);
S('bain',7.38,'bain9','pieceJ',{dof:.55,cam:(u)=>[[mix(1.95,1.75,E(u)),mix(1.55,1.15,E(u)),mix(1.35,.45,E(u))],[mix(.25,.62,u),mix(.55,.66,u),-.78],mix(30,37,E(u)),mix(-.12,.05,E(u))],
 go(t,l){const b=RONF(t);PR('bn',S_.baignoire,[0,0,-.8],null);GER('sol',t,[0,.16+.02*b,-.8],H2,{lid:1,jaw:.06+.20*b,head:[.0,-.12-.05*b,.10],ronfle:1});for(let i=0;i<3;i++){const u=((t*.6+i*.33)%1);LUM('zz'+i,[1.0+.10*u*i,.95+.40*u,-.70+.2*u],.05+.09*u,'#e8eef4',.45*(1-u))}}});
S('nosent',9.22,'bain9','pieceJ',{dof:.45,cam:(u)=>[[mix(-1.75,-1.35,E(u)),mix(1.32,1.42,u),mix(1.75,1.55,u)],[mix(.95,.90,u),mix(1.05,1.10,u),-.35],mix(27,31,punch(u)),mix(.10,-.04,E(u))],
 go(t,l){const b=RONF(t);PR('bn',S_.baignoire,[0,0,-.8],null);GER('sol',t,[0,.16+.02*b,-.8],H2,{lid:1,jaw:.06+.20*b,head:[.0,-.12-.05*b,.10],ronfle:1});const k=back(clamp((l-.75)/.22));
  P('pere',{...stand(t),p:[1.42,0,.22],yaw:-H2-.45,lean:.06,aL:{w:[-.02,-.26,.34],f:[-.9,.1,.4],a:[0,1,.2],pole:[.8,-.5,0],curl:G},aR:{w:[mix(.0,.06,ss(.2,.5,l)),mix(-.26,.12,ss(.2,.5,l)*(1-k)),.38],f:[-.3,.8,.4],a:[-.3,0,-1],pole:[.8,-.5,0],curl:[0,1.3,1.3,1.3,1]},head:[.45*k,.10,0]},l<.75?'parle':'choc',l<.75?{open:.02*ss(.25,.6,l)}:{});
  P('soeur',{...stand(t),p:[1.62,0,-.72],yaw:-H2+.10,lean:.04,aR:DOWN,aL:{w:[mix(.05,-.10,k),mix(-.5,.02,k),mix(.1,.30,k)],f:[-.2,1,-.1],a:[-1,0,-.3],pole:[.9,-.5,0],curl:[0,1.4,1.4,1.4,1.1]},head:[.35*k,.04,0]},'grave')}});
// 5. and every evening your mother lays five plates
const PL=[[.62,-2.35],[.95,-2.72],[2.05,-2.72],[2.88,-2.35],[1.45,-1.98]];
const TABLE=(n)=>PL.forEach(([x,z],i)=>{if(i<n)PR('pa'+i,S_.assiette0,[x,yT+.004,z],null,1.1)});
S('assiettes',10.62,'maison','souper',{dof:.50,cam:(u)=>[[mix(.35,1.25,E(u)),mix(1.55,2.30,E(u)),mix(-.95,-1.35,E(u))],[mix(1.55,1.70,u),yT,mix(-2.35,-2.40,u)],mix(28,30,u),mix(-.14,.05,E(u))],
 go(t,l){LAMPES(1);HALOS();chaises();const n=Math.min(5,1+Math.floor(l/.27));PL.forEach(([x,z],i)=>{const e=l-(i-1)*.27;if(e>0)PR('pa'+i,S_.assiette0,[x,yT+.004+.10*Math.exp(-e*16),z],null,1.1)})}});
S('cinquieme',11.92,'maison','souper',{dof:.70,cam:(u)=>[[mix(.72,.92,E(u)),mix(1.52,1.48,u),mix(-.85,-1.00,u)],[mix(1.42,1.46,u),mix(1.32,1.14,E(u)),mix(-2.75,-2.45,E(u))],mix(33,35,punch(u)),mix(.10,-.04,E(u))],
 go(t,l){LAMPES(1);HALOS();chaises();vapeur(t);PL.slice(0,4).forEach(([x,z],i)=>PR('pa'+i,S_.assiette0,[x,yT+.004,z],null,1.1));const k=ss(.05,.7,l);P('mere',{...stand(t),p:[1.46,0,-3.08],yaw:0,lean:.32,head:[0,.18,0],aR:{w:[-.02,mix(-.34,-.50,k),mix(.42,.60,k)],f:[-.1,-.2,1],a:[0,1,0],pole:[.8,-.4,0],curl:OUV},aL:TBL(.05,.52,-.40)},'doux');PR('pa4',S_.assiette0,[1.45,yT+.004+.05*(1-k),mix(-2.42,-1.98,k)],null,1.1)}});
// 6. "Mum, there are four of us." "I know."
S('quatre',13.62,'maison','souper',{dof:.70,focus:NET(.2),cam:(u)=>[[mix(1.55,1.78,E(u)),mix(1.34,1.40,u),mix(-1.70,-1.88,E(u))],[2.05,1.37,-3.20],mix(34,40,E(u)),mix(.08,-.03,E(u))],
 go(t,l){dedans(t,{hugo:0,inconnu:0,mere:0,lou:0,pere:0,soeur:0});TABLE(5);P('toiF',ASSIS({p:[xH,.10,zH],yaw:0,aL:TBL(.0,.80,-.28),aR:TBL(.0,.78,-.28),lean:.05,head:[-.35*ss(.5,.9,l),mix(.18,-.10,ss(.2,.6,l)),0]}),'calm',{talk:talk(5,t)})}});
S('jesais',15.20,'maison','souper',{dof:.80,focus:NET(.13),cam:(u)=>[[mix(1.18,1.26,u),mix(1.40,1.44,u),mix(-1.85,-2.12,u)],[1.44,1.50,-3.22],mix(38,45,u),mix(.02,0,u)],
 go(t,l){LAMPES(1);HALOS();vapeur(t);P('mere',{...stand(t),p:[1.46,0,-3.24],yaw:-.12,lean:.02,head:[.10,mix(.10,.0,ss(.0,.3,l)),0]},l<.85?'parle':'sourire',l<.85?{open:.008+.03*talk(6,t),lid:.34}:{lid:.42})}});
// 7. and over there, in prison, it is a little cold
const BUEE=(t,p,n='',q=1)=>{for(let i=0;i<2;i++){const u=((t*.75+i*.5)%1);LUM('bu'+n+i,[p[0]+.05*i,p[1]+.05*u,p[2]+.10+.35*u],.06+.16*u,'#dfe8f0',.42*q*sin(PI*u))}};
const HP=(t,o={},f='cold',x,p=[0,0,-.22])=>P('hugoP',{...stand(t),p,yaw:0,aL:FROID(t),aR:FROID(t+.1),head:[.008*sin(t*63),.03,0],...o},f,x);
S('prison',16.72,'prison9','pieceF',{dof:.35,vig:.2,cam:(u)=>[[mix(2.6,1.25,E(u)),mix(2.05,1.62,E(u)),mix(3.25,2.75,E(u))],[mix(-.2,.0,u),mix(1.15,1.28,u),.2],mix(26,31,E(u)),mix(.10,-.05,E(u))],
 go(t,l){lampe(0,[.5,2.1,-1.2],1.1);HP(t,{},'cold',null,[0,0,.42]);BUEE(t,[0,1.36,.60]);P('gardien',{...stand(t),p:[-1.20,0,1.75],yaw:H2+.5,aL:DOWN,aR:DOWN},'dur')}});
S('froid',17.96,'prison9','pieceF',{dof:.70,vig:.2,focus:NET(.2),cam:(u)=>[[mix(-.58,-.30,E(u)),mix(1.36,1.44,u),mix(.88,.74,E(u))],[0,1.42,-.22],mix(30,35,E(u)),mix(-.08,.03,E(u))],
 go(t,l){lampe(0,[.5,2.1,-.8],1.1);HP(t,{head:[.012*sin(t*63),mix(.18,.02,ss(.4,.8,l)),0]});BUEE(t,[0,1.36,-.02])}});
// 8. Hugo looks at the guard, he shivers, and he smiles
S('regarde',19.22,'prison9','pieceF',{dof:.60,vig:.18,cam:(u)=>[[mix(-.22,-.12,E(u)),mix(1.52,1.54,u),mix(-.95,-.80,u)],[mix(-.05,-.22,E(u)),mix(1.44,1.48,u),1.2],mix(30,34,punch(u)),mix(.06,-.03,E(u))],
 go(t,l){HP(t,{yaw:-.75,p:[.40,0,.35]});P('gardien',{...stand(t),p:[-.62,0,1.72],yaw:PI-.25,aL:DOWN,aR:DOWN,head:[mix(-.4,.0,ss(.5,.8,l)),0,0]},'dur')}});
S('grelotte',20.16,'prison9','pieceF',{dof:.65,vig:.2,cam:(u)=>[[mix(.60,.42,E(u)),mix(1.05,1.15,u),mix(.90,.86,punch(u))],[0,mix(1.24,1.28,u),-.30],mix(25,29,punch(u)),mix(-.10,.04,E(u))],
 go(t,l){lampe(0,[.5,2.1,-.8],1.1);const r=.018*sin(t*66);HP(t,{p:[r,0,-.30],aL:FROID(t,2.2),aR:FROID(t+.1,2.2),head:[2*r,.06,r]},'scared');BUEE(t,[0,1.36,-.10])}});
S('sourit',21.52,'prison9','pieceF',{dof:.75,vig:.2,focus:NET(.2),cam:(u)=>[[mix(.26,.08,E(u)),mix(1.44,1.46,u),mix(.88,.62,E(u))],[0,1.46,-.22],mix(33,41,E(u)),mix(.06,-.02,E(u))],
 go(t,l){const k=ss(.30,.85,l);HP(t,{head:[0,mix(.06,.03,k),.07*k]},'calm',SMILE(k));BUEE(t,[0,1.34,-.05],'',.35)}});
// 9. "Give me your jacket. Just one minute."
S('taveste',22.66,'prison9','pieceF',{dof:.60,vig:.18,cam:(u)=>[[mix(-.72,-.52,E(u)),mix(1.42,1.48,u),mix(.80,.70,u)],[mix(-.02,.0,u),1.42,-.22],mix(30,36,punch(u)),mix(.08,-.03,E(u))],
 go(t,l){const k=ss(.1,.4,l);HP(t,{yaw:-.10,aL:FROID(t),aR:{w:[mix(-.1,.0,k),mix(-.24,.04,k),mix(.30,.56,k)],f:[0,.05,1],a:[0,1,0],pole:[.8,-.6,0],curl:OUV},head:[0,0,.07]},'calm',{...SMILE(.7),talk:talk(9,t)})}});
S('uneminute',23.72,'prison9','pieceF',{dof:.75,vig:.22,focus:NET(.2),cam:(u)=>[[mix(.14,.02,E(u)),mix(1.46,1.47,u),mix(.80,.56,punch(u))],[-.03,1.46,-.22],mix(33,40,punch(u)),0],
 go(t,l){const k=back(clamp((l-.12)/.2));HP(t,{aL:DOWN,aR:DOIGT(mix(-.2,.40,k),mix(.15,.34,k),.20),head:[0,.02,.09*k]},'calm',{...SMILE(1),talk:l>.15?talk(10,t)*.7:0})}});
// 10. the guard looks at his jacket
S('hesite',25.62,'prison9','pieceF',{dof:.70,vig:.22,cam:(u)=>[[mix(.10,-.12,E(u)),mix(1.42,1.52,E(u)),mix(.10,.42,E(u))],[mix(-.60,-.62,u),mix(1.34,1.50,E(u)),1.72],mix(35,43,E(u)),mix(-.06,.02,E(u))],
 go(t,l){const a=ss(.15,.45,l)-ss(.80,1.05,l),k=ss(1.05,1.40,l);P('gardien',{...stand(t),p:[-.62,0,1.72],yaw:PI-.35,aL:DOWN,aR:{w:[mix(.1,-.10,k),mix(-.5,-.10,k),mix(.1,.27,k)],f:[-.8,.5,.1],a:[0,.1,-1],pole:[.8,-.6,0],curl:G},head:[0,.42*a,0]},l>1.0?'doute':'dur',{ly:-.3*a})}});
S('noir',LEN,'prison9','pieceF',{fadeIn:1e6,cam:()=>[[0,1.4,2],[0,1.4,0],40,0],go(t,l){}});
