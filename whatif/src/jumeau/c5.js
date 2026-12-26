// The coast is right there. Between it and you runs the current. In your bed there is somebody: two hundred and forty kilos. Gerard shows the way out: the sea stops for one minute.
import {w,W,A,M,U,S_,prop,fx,rain,talk,E,K,T,LEN,P,PR,LUM,RAY,lampe,ECLAIR,way,path,add,sub,mul,norm,mix,mixv,clamp,ss,euler,G,br,DOWN,PI,H2,out,back,setMood,MOOD,moodMix,punch,stand,palm,at,S,NET,OUV,LAP,POING,DOIGT,MONTRE,JOIE,TIENS,POCHE,FROID,TBL,VB,eclat,tete,CHIEN,GER,CRL,NAGE,ECLA,SOUS,BULLES,COURT,MARCHE,SC,QY,PH,sin,cos,REG,ASSIS,HIP,VAGUE,POELE,SMILE,SURTETE,float,TUMBLE,FALL,mouettes} from './scenes.js';
const FO=()=>U.uFoam.value.set(0,-10.5,11.6,0),ONDE=()=>LUM;
// the current: white lines that run along x; v in metres a second
const CR=(t,z=60,v=6,x0=0,n='',s=1)=>PR('cour'+n,S_.courant9,[x0+((((t*v)%30)+30)%30)-15,.035,z],null,[s,1,1]);
const PHI=(t,a=0,k=1,o={})=>{PR('po',S_.porteP,[-.56,0,2.62],euler(-a));if(o.couv!==0)PR('couv',S_.couverture9,o.cp||[-1.75,.50,-.1],o.cr||null,o.cs||1);POELE(t,k)};
// 1. the next day you dive
S('plonge',1.60,'mer','mer9',{dof:.35,shake:[[1.12,.9]],shakeC:.2,cam:(u,l)=>[[mix(3.6,3.0,E(u)),mix(2.4,.9,E(u)),mix(2.2,7.2,E(u))],[mix(.3,.2,u),mix(2.3,1.0,E(u)),mix(.6,4.6,E(u))],mix(24,27,u),mix(-.12,.10,E(u))],
 go(t,l){FO();const J=.42,j=clamp((l-J)/.70);if(l<J)COURT('toiN',t,J,[.2,QY,2.0],0,5.2,{lean:.25},'angry');else if(j<1){const p=[.2,mix(QY+1.0,-.1,j)+1.05*sin(PI*j)*(1-.2*j),mix(2.2,5.2,j)];float('toiN',p,euler(0,mix(.9,2.45,j)),{hk:.98,lL:[.02,0,-.4],lR:[-.02,0,-.4],aL:{w:[-.10,.90,.16],f:[0,1,.1],a:[-1,0,0],pole:[1,0,-.2],curl:OUV},aR:{w:[-.10,.90,.16],f:[0,1,.1],a:[-1,0,0],pole:[1,0,-.2],curl:OUV},head:[0,-.2,0]},'angry')}
  if(l>1.10)fx(t,[{k:'puff',t:1.12,p:[.2,.1,5.3],n:44,r:1.4,r0:.3,s:.13,h:1.5,life:.8,seed:3},{k:'drop',t:1.12,p:[.2,.2,5.3],n:36,v:2.4,up:4.2,r0:.2,s:.035,life:.9,seed:5}])}});
// 2. the coast: you see it, it is right there
S('cote',2.92,'mer','mer9',{dof:.35,cam:(u,l)=>{const z=16+1.7*l;return[[mix(-1.4,-.4,E(u)),mix(.42,.75,u),z-mix(2.3,1.9,u)],[mix(.4,.1,u),mix(.62,1.4,u),z+3],mix(25,30,u),mix(.08,-.04,E(u))]},
 go(t,l){FO();const z=16+1.7*l;NAGE('toiN',t,[0,-.02,z],0,l*1.25,{lift:.75});fx(t,ECLA(t,[0,0,z],0,{v:1.7}))}});
S('justela',4.24,'mer','mer9',{dof:.8,focus:NET(.2),cam:(u,l)=>[[mix(.75,.30,E(u)),mix(.35,.52,u),mix(21.4,21.1,punch(u))],[0,.34,20],mix(31,40,punch(u)),mix(-.08,.04,E(u))],
 go(t,l){FO();const b=.05*sin(t*3.2);P('toiN',{...stand(t),p:[0,-1.08+b,20],yaw:.10,head:[mix(.5,0,ss(.2,.5,l)),-.08,0],aL:{w:[.30,.28+.05*sin(t*6),.40],f:[.8,.1,.5],a:[0,-1,0],pole:[1,.3,0],curl:OUV},aR:{w:[.30,.28+.05*sin(t*6+1),.40],f:[.8,.1,.5],a:[0,-1,0],pole:[1,.3,0],curl:OUV}},['smile','happy',ss(.5,.8,l)]);fx(t,ECLA(t,[0,0,19.6],0,{s:.6}))}});
// 3. but between it and you: from very high, the river in the sea
S('courant',6.46,'mer','mer9',{dof:.10,cam:(u)=>[[mix(5,-6,E(u)),mix(7,30,u*u),mix(17,12,u)],[mix(1,0,u),0,mix(23.5,40,E(u))],mix(24,21,u),mix(-.16,.08,E(u))],
 go(t,l){FO();CRL(t*9,60);CRL(t*8+11,88,'b');NAGE('toiN',t,[0,-.02,21+1.8*l],0,l*1.25,{});fx(t,ECLA(t,[0,0,21+1.8*l],0,{v:1.8,s:1.5}))}});
// 4. sixteen kilometres an hour: at the level of the water, across the lines; a crate goes by like a train
S('seize',8.20,'mer','mer9',{dof:.35,shakeC:.4,cam:(u,l)=>{const x=-14+4.6*l*2;return[[x-2.6,mix(.55,.85,u),mix(56,57.2,u)],[x+3,mix(.35,.3,u),mix(60,59,u)],mix(17,20,u),mix(.12,-.08,E(u))]},
 go(t,l){CR(t,60,10);CR(t+1.7,64,12,0,'b');const x=-14+9.2*l;PR('caisson',S_.caisse9,[x+.6+1.0*l,.10+.05*sin(t*7),58.6],euler(t*1.1,.2*sin(t*5),.2),2.6);fx(t,ECLA(t,[x+.6,0,58.6],H2,{v:9,s:1.6}));for(let i=0;i<4;i++)PR('bq'+i,S_.b100,[-6+7*i,-.1,66],null,1)}});
S('heure',9.94,'mer','mer9',{dof:.40,shakeC:.3,cam:(u,l)=>[[-7+10.5*l+mix(3.2,-1.2,E(u)),mix(.75,.60,u),mix(56.4,57.0,u)],[-7+10.5*l+mix(.4,.2,u),mix(.15,.25,u),59.6],mix(27,33,u),mix(-.12,.08,E(u))],
 go(t,l){CR(t,60,11);const x=-7+10.5*l;NAGE('toiN',t,[x,-.02,59.5],0,l*2.2,{lift:.55,roll:.4,vk:26},'scared');fx(t,ECLA(t,[x,0,59.5],0,{s:1.3}))}});
// 5. twice as fast as an Olympic champion
S('champion',11.28,'mer','mer9',{dof:.6,cam:(u,l)=>{const x=2.0*l;return[[x+mix(2.4,1.7,E(u)),mix(.35,.62,u),60+mix(1.9,1.4,E(u))],[x+.2,.12,60],mix(27,35,punch(u)),mix(.12,-.05,E(u))]},
 go(t,l){const x=2.0*l;CR(t,60,1);NAGE('champ',t,[x,-.01,60],H2,l*1.7,{lift:1.0,vk:30},'effort');fx(t,ECLA(t,[x,0,60],H2,{v:2,s:1.1}))}});
S('recule',12.50,'mer','mer9',{dof:.40,shakeC:.2,cam:(u,l)=>[[mix(3.2,1.2,E(u)),mix(1.5,1.1,u),mix(55.6,56,u)],[mix(2.4,-3.6,E(u)),.1,60],mix(33,38,u),mix(-.10,.06,E(u))],
 go(t,l){const x=2.6-6.2*l;CR(t,60,-9);NAGE('champ',t,[x,-.01,60],H2,l*2.4,{lift:1.1,vk:34},'choc');fx(t,ECLA(t,[x,0,60],H2,{v:2,s:1.2}))}});
// 6. you last nine seconds
S('neuf',13.94,'mer','mer9',{dof:.7,focus:NET(.2),shakeC:.3,cam:(u,l)=>[[mix(.55,.15,E(u)),mix(.42,.35,u),30+1.4*l+mix(2.3,1.95,punch(u))],[0,.12,30+1.4*l+.5],mix(30,37,punch(u)),mix(.14,-.10,E(u))],
 go(t,l){CR(t,50,9);NAGE('toiN',t,[0,-.02,30+1.4*l],0,l*2.1,{lift:1.75,vk:26},'strain');fx(t,ECLA(t,[0,0,30+1.4*l],0,{v:1.4}))}});
S('prend',14.94,'mer','mer9',{dof:.35,shakeC:.4,cam:(u,l)=>[[mix(2.6,1.0,u),mix(1.2,1.9,E(u)),mix(29.6,28.4,u)],[mix(.0,-5.0,u*u),mix(.2,.3,u),mix(33,31.6,u)],mix(27,30,u),mix(.10,-.14,E(u))],
 go(t,l){CR(t,42,-11);const q=l*l,x=-7.5*q,a=l*l*7;float('toiN',[x,-.05+.12*sin(l*9),33-1.6*q],euler(a,H2-.3,.8*sin(a)),TUMBLE(t*3),'scared');fx(t,ECLA(t,[x,0,33],a,{s:1.5}))}});
// 7. and it spits you out on your rock like an olive stone. Three times
const ARR=(t,l,T0,p1,sp,big)=>{const F=.34,j=clamp(l/F),a=[p1[0]+4.5,.2,p1[2]+6];if(j<1){const p=mixv(a,[p1[0],p1[1]+.35,p1[2]],j);p[1]+=2.1*sin(PI*j);float('toiN',p,euler(sp+l*7,l*13,.4),TUMBLE(t*3),'scared')}else{const e=l-F,s=.75*out(e*4);P('toiN',{hk:.12,p:[p1[0]-s*.7,p1[1]+.10,p1[2]-s],yaw:sp,lean:-1.35,lL:[.5,.30+.1*sin(e*18)*Math.exp(-e*4),.1,.10],lR:[.42,.16,.1,.14],aL:{w:[.55,-.05,.05],f:[1,0,0],a:[0,0,-1],pole:[.3,1,0],curl:OUV},aR:{w:[.55,-.05,.05],f:[1,0,0],a:[0,0,-1],pole:[.3,1,0],curl:OUV},head:[.1,-.1,.1]},e<.35?'pain':'ko')}
 fx(t,[{k:'puff',t:T0,p:[a[0],.1,a[2]],n:40,r:1.6,r0:.3,s:.16,h:2.0,life:.8,seed:2},{k:'puff',t:T0+F,p:p1,n:22,r:.9,r0:.2,s:.07,h:.3,life:.6,seed:4},{k:'drop',t:T0+F,p:[p1[0],p1[1]+.2,p1[2]],n:26,v:1.8,up:2.2,r0:.2,s:.026,life:.7,seed:6}])};
S('recrache',16.12,'mer','mer9',{dof:.40,shake:[[15.28,1.3]],cam:(u,l)=>[[mix(-2.6,-1.7,E(u)),QY+mix(.45,1.0,E(u)),mix(3.6,2.6,E(u))],[mix(1.6,-.25,E(clamp(u*2))),QY+mix(1.1,.25,E(clamp(u*2))),mix(3.0,.4,E(clamp(u*2)))],mix(20,27,E(u)),mix(.16,-.06,E(u))],go(t,l){FO();ARR(t,l,14.94,[.2,QY,.7],.4)}});
S('noyau2',16.72,'mer','mer9',{dof:.4,shake:[[16.46,1.2]],cam:(u)=>[[mix(2.3,1.9,u),QY+mix(1.5,1.2,u),mix(2.9,2.5,u)],[mix(.5,-.1,E(clamp(u*2.2))),QY+mix(.9,.2,E(clamp(u*2.2))),mix(1.6,.6,E(clamp(u*2.2)))],mix(22,27,u),mix(-.14,.05,u)],go(t,l){FO();setMood(moodMix('mer9','soir9',.4));ARR(t,l,16.12,[-.1,QY,.8],-.6)}});
S('noyau3',17.46,'mer','mer9',{dof:.4,shake:[[17.06,1.3]],cam:(u)=>[[mix(-.8,-.4,u),QY+mix(2.6,2.0,E(u)),mix(2.5,2.0,u)],[mix(.3,.0,u),QY+mix(.6,.1,u),mix(1.2,.5,E(clamp(u*2)))],mix(24,31,E(u)),mix(.18,-.04,u)],go(t,l){FO();setMood(MOOD.soir9);ARR(t,l,16.72,[.0,QY,.8],.1)}});
// 8. you go back to bed
S('remontes',18.80,'escalier9','phareJ',{dof:.45,cam:(u,l)=>{const k=20+3.4*l,q=S_.marche(k+4.6),v=S_.marche(k);return[[q.p[0]*1.18,q.p[1]+mix(1.0,1.45,u),q.p[2]*1.18],[v.p[0],v.p[1]+mix(.9,1.1,u),v.p[2]],mix(17,21,E(u)),mix(.08,-.08,E(u))]},
 go(t,l){const k=20+3.4*l,q=S_.marche(k),f=Math.floor(k),e=k-f;const y=f*S_.HM+S_.HM*ss(.25,.85,e);P('toiN',{...stand(t),p:[q.p[0],y,q.p[2]],yaw:q.yaw,hk:.88,lean:.34,lL:[.10*sin(k*PI),.10*Math.max(0,sin(k*PI)),.2],lR:[-.10*sin(k*PI),.10*Math.max(0,-sin(k*PI)),.2],aL:{w:[.04,-.66,.10],f:[0,-1,.1],a:[-1,0,0],pole:[.4,0,-1],curl:G.map(v=>v*.4)},aR:{w:[.04,-.66,.10],f:[0,-1,.1],a:[-1,0,0],pole:[.4,0,-1],curl:G.map(v=>v*.4)},head:[.1*sin(k*PI),.28,0]},'ko');fx(t,[0,1,2,3].map(i=>({k:'drop',t:17.6+i*.3,p:[q.p[0],y+.8,q.p[2]],n:5,v:.3,up:.2,r0:.2,s:.018,life:.6,seed:i+7})))}});
// 9. in your bed there is already somebody
S('dejala',20.02,'phareI','phareN',{dof:.45,vig:.22,cam:(u)=>[[mix(-2.15,-1.5,E(u)),mix(.95,1.15,u),mix(-1.7,-1.55,u)],[mix(-.3,-.6,u),mix(1.05,.95,u),mix(1.6,.9,u)],mix(17,22,E(u)),mix(-.10,.05,E(u))],
 go(t,l){const s=1+.06*sin(t*4.2);PHI(t,1.3*ss(0,.3,l)*(1-.0),1,{cs:[1.12,1.25*s,1.12]});MARCHE('toiN',t,18.80,[.0,0,1.9],-PI*.92,1.15,{lean:.10,head:[-.3,.05,0]},l>.75?'puzzled':'ko')}});
S('couverture',20.94,'phareI','phareN',{dof:.8,vig:.22,cam:(u)=>[[mix(-.10,-.55,E(u)),mix(1.35,1.12,E(u)),mix(1.75,1.55,E(u))],[-1.70,.66,mix(.25,.35,u)],mix(27,33,punch(u)),mix(.10,-.05,E(u))],
 go(t,l){const s=1+.09*sin(t*4.2);PHI(t,0,1,{cs:[1.12,1.30*s,1.12]});for(const e of[-1,1]){const q=[-1.75+.12*e,.60,.86];}PR('flq',S_.moust9,[-1.60,.60+.015*sin(t*4.2),.98],euler(.35,-.1,0),1.7)}});
// 10. two hundred and forty kilos; it snores; it smells of sardine
S('pese',22.62,'phareI','phareN',{dof:.55,vig:.2,shake:[[21.55,.25]],cam:(u)=>[[mix(.55,.35,E(u)),mix(.55,.85,u),mix(1.75,1.45,E(u))],[-1.10,mix(.72,.80,u),-.45],mix(25,29,E(u)),mix(-.14,.05,E(u))],
 go(t,l){const s=1+.10*sin(t*4.2);PHI(t,0,1,{cs:[1.16,1.35*s,1.15],cp:[-1.75,.47,-.1]});P('toiN',{...stand(t),p:[-.62,0,-1.35],yaw:-.9,lean:.24,aL:HIP,aR:{w:[.12,-.05,.46],f:[-.1,.1,1],a:[0,-1,0],pole:[.8,-.5,0],curl:[0,1.4,1.4,1.4,1.1]},head:[0,.15,0]},'puzzled')}});
S('ronfle',23.76,'phareI','phareN',{dof:1.0,vig:.22,cam:(u)=>[[mix(-1.25,-1.55,E(u)),mix(.85,.78,u),mix(1.95,1.55,punch(u))],[-1.75,mix(.86,.84,u),.75],mix(38,49,punch(u)),mix(.12,-.03,E(u))],
 go(t,l){const b=sin(t*4.2),s=1+.08*b;PHI(t,0,1,{cs:[1.12,1.2*s,1.0],cp:[-1.75,.50,-.42]});GER('sol',t,[-1.75,.46,-.32],0,{lid:1,jaw:.14+.16*Math.max(0,b),head:[.0,-.05-.05*b,.08],ronfle:1});for(let i=0;i<3;i++){const u=((t*.8+i*.33)%1);LUM('zz'+i,[-1.70+.10*u*i,.80+.35*u,1.15+.25*u],.05+.10*u,'#e8eef4',.45*(1-u))}}});
S('sardine',25.20,'phareI','phareN',{dof:.7,vig:.2,focus:NET(.2),cam:(u)=>[[mix(-1.55,-1.05,E(u)),mix(1.15,1.36,u),mix(.35,.10,punch(u))],[-.62,1.38,-1.0],mix(30,39,punch(u)),mix(-.10,.04,E(u))],
 go(t,l){PHI(t,0,1,{cs:[1.16,1.35,1.15]});const k=ss(.25,.45,l);P('toiN',{...stand(t),p:[-.62,0,-1.0],yaw:-.55,lean:mix(.18,-.14,k),aR:{w:[mix(.1,-.08,k),mix(-.5,.22,k),mix(.3,.36,k)],f:[-.35,.8,-.4],a:[-.2,-.2,-1],pole:[.8,-.7,0],curl:[.6,1.2,1.4,1.4,.4]},aL:{w:[mix(.1,.34,k),mix(-.5,.02,k),.34],f:[.3,1,.1],a:[0,0,1],pole:[.9,-.4,0],curl:OUV},head:[-.15*k,0,.10*k]},k>.5?'disgust':'puzzled')}});
// 11. it is a seal
S('phoque',26.22,'phareI','phareN',{dof:.5,vig:.18,shake:[[25.62,.6]],eclat:eclat(.0,.1),cam:(u)=>[[mix(-.35,-.75,E(u)),mix(.85,1.05,u),mix(1.95,1.65,punch(u))],[mix(-1.45,-1.55,u),mix(.80,.88,u),-.15],mix(27,36,punch(u)),mix(.12,-.05,E(u))],
 go(t,l){const k=ss(.10,.42,l);PHI(t,0,1,{cs:[1.12,mix(1.3,.7,k),1.1],cp:[mix(-1.75,-1.2,k),mix(.50,1.35,k),mix(-.1,-1.1,k)],cr:euler(.3*k,-.9*k,.5*k)});GER('sol',t,[-1.75,.46,-.20],mix(0,.35,ss(.4,.7,l)),{lid:l<.45?1:0,head:[.35*ss(.45,.65,l),-.18*ss(.4,.6,l),0],jaw:l>.5?.25:.05});P('toiN',{...stand(t),p:[-.70,0,-1.25],yaw:-.55,lean:-.12*k,aL:{w:[.20,.34,.34],f:[-.2,1,.1],a:[0,0,-1],pole:[.9,-.4,0],curl:G},aR:{w:[.20,.34,.34],f:[-.2,1,.1],a:[0,0,-1],pole:[.9,-.4,0],curl:G}},k>.5?'choc':'puzzled')}});
// 12. you call him Gerard
S('gerard',27.82,'phareI','phareN',{dof:.6,vig:.2,cam:(u)=>[[mix(-1.25,-1.0,E(u)),mix(1.10,1.12,u),mix(2.10,1.80,punch(u))],[mix(-1.0,-.98,u),mix(1.0,1.03,u),-.35],mix(29,36,punch(u)),mix(-.08,.04,E(u))],
 go(t,l){PHI(t,0,1,{cp:[-1.95,.50,-1.0],cs:.8});const k=back(clamp((l-.55)/.3));GER('assis',t,[-1.72,.44,-.35],1.25,{head:[0,-.02,.10*sin(t*2)],jaw:.12,fl:[.2,mix(0,1.0,k)]});P('toiN',{...stand(t),hk:.74,p:[-.30,0,-.35],yaw:-1.15,lean:.12,aR:{w:[mix(.1,.0,k),mix(-.5,-.08,k),mix(.2,.58,k)],f:[0,.1,1],a:[-1,0,0],pole:[.8,-.6,0],curl:OUV},aL:LAP,head:[0,.0,.06]},'smile')}});
// 13. and it is Gerard who shows you the way out
S('sortie',29.96,'phareI','phareJ',{dof:.40,vig:.16,cam:(u)=>[[mix(-.7,.55,E(u)),mix(1.45,1.10,E(u)),mix(-1.9,-1.2,E(u))],[mix(-.1,.0,u),mix(.65,.8,u),mix(1.6,2.8,E(u))],mix(19,25,E(u)),mix(.12,-.05,E(u))],
 go(t,l){PHI(t,1.45,.8,{cp:[-1.95,.50,-1.0],cs:.8});LUM('jr',[0,1.1,2.9],2.2,'#dff2f6',.5);const z=-.2+1.45*l,b=Math.abs(sin(l*7));GER('sol',t,[.0,.10*b,z],.08*sin(l*7),{head:[l>1.1&&l<1.7?-.9:0,-.1-.1*b,0],jaw:.1,fl:[b,b]},{pitch:-.10*b});P('toiN',{...stand(t),p:[-1.0,0,-.10],yaw:.55,head:[.1,.1,0]},'puzzled')}});
// 14. every day he sits down at the edge of the water, and he waits
S('assoit',31.62,'mer','mer9',{dof:.40,shQ:4,shC:[0,1.6,1],cam:(u)=>[[mix(2.9,1.9,E(u)),QY+mix(.45,.95,u),mix(-1.1,-1.4,u)],[mix(-.2,-.1,u),QY+mix(.6,.55,u),2.2],mix(22,26,E(u)),mix(-.10,.04,E(u))],
 go(t,l){FO();CR(t,60,9);const k=ss(.1,.75,l);GER(k<.9?'sol':'assis',t,[.35,QY+.06*sin(l*14)*(1-k),mix(.7,1.75,k)],0,{head:[0,k<.9?-.15:0,0]});P('toiN',{...stand(t),p:[-.75,QY,1.05],yaw:.6,aL:HIP,aR:HIP,head:[.1,.12,0]},'puzzled')}});
S('attend',32.96,'mer','mer9',{dof:.35,shQ:4,shC:[0,1.6,1.2],cam:(u)=>[[mix(.55,.2,u),QY+mix(1.05,.9,u),mix(-2.9,-2.1,E(u))],[0,QY+mix(.7,.75,u),4],mix(26,30,u),mix(.03,-.02,u)],
 go(t,l){FO();CR(t,60,9);const d=l*1.5,a=d*6.283,s=.5+.5*cos(a);setMood(moodMix('mer9','soir9',1-s));U.uSun.value.set(sin(a)*.8,.6,.45).normalize();const y=.02*sin(t*5);GER('assis',t,[.45,QY,1.75],0,{head:[.25*sin(t*4),-.02,.05*sin(t*6)],sw:.1*sin(t*5)});P('toiN',ASSIS({p:[-.45,QY-.42,1.85],yaw:0,lean:.10+y,aL:LAP,aR:LAP,lL:[.3,-.2,.2],lR:[.3,-.2,.2],head:[-.2*sin(t*4),.05,.05*sin(t*5)]}),'calm')}});
// 15. and all at once he dives, and he goes through
S('dplonge',34.30,'mer','mer9',{dof:.35,shake:[[33.90,.8]],cam:(u)=>[[mix(3.0,2.5,u),mix(1.5,.95,E(u)),mix(4.4,5.6,E(u))],[mix(.4,.45,u),mix(1.9,.55,E(clamp(u*1.4))),mix(2.0,4.0,E(clamp(u*1.4)))],mix(22,27,u),mix(-.12,.08,E(u))],
 go(t,l){FO();const j=clamp((l-.42)/.52);if(l<.42)GER('assis',t,[.45,QY,1.75],0,{head:[0,mix(-.1,.15,ss(.2,.4,l)),0]});else if(j<1)GER('nage',t,[.45,mix(QY+.55,-.3,j)+.9*sin(PI*j)*(1-.25*j),mix(1.9,4.7,j)],0,{sw:.2,fl:[.6,.6]},{pitch:mix(-.35,1.05,j)});P('toiN',{...stand(t),hk:mix(.6,.95,ss(.5,.9,l)),p:[-.75,QY,1.2],yaw:.7,lean:.1,aL:l>.6?{w:[.3,.1,.4],f:[.3,1,.1],a:[0,0,1],pole:[.9,-.4,0],curl:OUV}:LAP,aR:LAP},l>.55?'choc':'calm');if(l>.93)fx(t,[{k:'puff',t:33.90,p:[.45,.1,4.8],n:44,r:1.5,r0:.3,s:.14,h:1.6,life:.8,seed:3},{k:'drop',t:33.90,p:[.45,.2,4.8],n:40,v:2.6,up:4.4,r0:.2,s:.035,life:.9,seed:5}])}});
S('passe',35.76,'sousmer','sousE',{dof:.12,shakeC:.15,cam:(u,l)=>{const z=-6+8.5*l;return[[mix(2.6,1.6,E(u)),mix(-2.5,-2.1,u),z+mix(3.6,2.6,u)],[mix(0,.1,u),-1.85,z-.1],mix(27,31,u),mix(.18,-.12,E(u))]},
 go(t,l){const z=-6+8.5*l;SOUS(t,[0,0,z+2],1);GER('nage',t,[.15*sin(l*5),-1.8+.12*sin(l*6),z],.10*sin(l*5),{sw:.35*sin(t*9),fl:[.4+.3*sin(t*5),.4+.3*sin(t*5)],jaw:.05},{roll:.6*sin(l*3.2),pitch:.05*sin(l*6)});BULLES(t,[.1,-1.7,z-1.4],.7,1.4)}});
// 16. because four times a day, before it turns, the sea stops
S('quatre',37.62,'mer','mer9',{dof:.10,cam:(u)=>[[mix(-16,8,E(u)),mix(17,22,u),mix(22,26,E(u))],[0,0,mix(46,50,u)],mix(20,22,u),mix(.14,-.08,E(u))],
 go(t,l){FO();const v=9*cos(l*3.38),X=9*sin(l*3.38)/3.38*3.2;CRL(X,60);CRL(X*1.2+9,86,'b');const a=l*3.38;setMood(moodMix('mer9','soir9',.5-.5*cos(a*2)));U.uSun.value.set(sin(a)*.8,.6,.45).normalize()}});
S('sarrete',39.98,'mer','mer9',{dof:.30,cam:(u,l)=>[[mix(-7,2.5,E(u)),mix(1.1,.75,E(u)),mix(50,53.5,E(u))],[mix(2,.5,u),mix(.2,.35,u),62],mix(20,24,u),mix(-.12,.02,E(u))],
 go(t,l){const T1=1.75,q=Math.min(l,T1),X=10*(q-q*q/(2*T1)),k=ss(1.2,2.0,l);PR('cour',S_.courant9,[((X%30)+30)%30-15,mix(.035,-.05,k),60],null,1);PR('bou',S_.b100,[1.4+(X-8.7)*.6,-.12+.05*sin(t*4)*(1-k),58.2],euler(0,.25*(1-k)*sin(t*3),.35*(1-k)),1.1);PR('mou',S_.mouette,[-1.0,mix(1.4,.10,ss(.4,1.5,l)),57.4],euler(.8+.3*sin(l),0,.3*(1-k)*sin(t*9)),1.2)}});
// 17. sailors call it slack water
S('etale',42.02,'mer','mer9',{dof:.30,cam:(u)=>[[mix(-4.4,-3.0,E(u)),QY+mix(2.0,1.5,u),mix(-2.2,-2.6,u)],[mix(.3,.6,u),QY+mix(.2,.35,u),6],mix(21,24,u),mix(-.06,.02,E(u))],
 go(t,l){FO();P('toiN',{...stand(t),p:[-.65,QY,1.3],yaw:.1,head:[.05,-.03,0]},'wow');GER('assis',t,[.55,QY,1.55],.05,{head:[mix(-.9,0,ss(.7,1.1,l)),-.02,0]});PR('mou',S_.mouette,[2.6,.10,8.0],euler(-.7),1.2)}});
// 18. so you count how long it lasts here
S('comptes',43.38,'mer','mer9',{dof:.7,shQ:3,shC:[0,2,.8],focus:NET(.15),cam:(u)=>[[mix(.75,.15,E(u)),QY+mix(1.05,1.38,E(u)),mix(2.4,2.05,punch(u))],[-.05,QY+1.30,.8],mix(34,42,punch(u)),mix(.10,-.04,E(u))],
 go(t,l){FO();const n=1+Math.min(4,Math.floor(l*3.6)),b=Math.exp(-((l*3.6)%1)*6);P('toiN',{...stand(t),p:[0,QY,.8],yaw:.05,aR:{w:[.02,.10+.03*b,.50],f:[0,1,.10],a:[0,0,1],pole:[.8,-.6,0],curl:[n>0?0:1.4,n>1?0:1.4,n>2?0:1.4,n>3?0:1.4,n>4?0:1.2]},aL:HIP,head:[-.06,.10-.05*b,0]},'effort',{lx:-.35,ly:-.1})}});
S('combien',45.04,'mer','mer9',{dof:.45,shQ:3.5,shC:[0,1.8,1.2],cam:(u)=>[[mix(1.9,1.2,E(u)),QY+mix(.75,.95,u),mix(3.7,3.3,E(u))],[mix(.05,0,u),QY+.88,1.2],mix(27,33,E(u)),mix(-.08,.03,E(u))],
 go(t,l){FO();const b=Math.exp(-((l*2.2)%1)*5);P('toiN',{...stand(t),p:[-.55,QY,1.0],yaw:.12,aR:{w:[.02,.05+.05*b,.46],f:[0,1,.1],a:[0,0,1],pole:[.8,-.6,0],curl:OUV},aL:POCHE,head:[.12,.02-.06*b,0]},'calm');GER('assis',t,[.62,QY,1.25],.12,{head:[-.15,-.02-.06*b,0]})}});
// 19. one minute. Nothing moves, not even the picture
S('une',46.52,'mer','mer9',{dof:.35,vig:.16,cam:(u)=>[[mix(.0,.0,u),QY+mix(2.4,2.1,u),mix(-4.6,-3.9,E(u))],[0,QY+mix(.55,.7,u),6],mix(24,27,u),0],
 go(t,l){FO();P('toiN',{hk:.97,p:[-.55,QY,1.55],yaw:0},'calm');GER('assis',44.9,[.62,QY,1.65],0,{})}});
// just one minute: whose words are these
S('mots',47.72,'mer','mer9',{dof:.6,vig:.16,focus:NET(.20),eclat:eclat(.8,.22),cam:(u)=>[[mix(.62,.40,punch(u)),QY+mix(1.18,1.32,E(u)),mix(2.05,1.55,punch(u))],[-.18,QY+1.36,.35],mix(38,47,punch(u)),mix(.08,-.03,E(u))],
 go(t,l){FO();setMood(moodMix('mer9','soir9',.55));const k=back(clamp((l-.06)/.18));P('hugoR',{...stand(t),p:[-.30,QY,.35],yaw:.42,lean:.06,aR:DOIGT(mix(-.4,.16,k),mix(.15,.46,k)),aL:{w:[.10,-.12,.24],f:[-1,.3,.1],a:[0,0,-1],pole:[.8,-.5,0],curl:G},head:[.05,0,.10*k]},'grin')}});
S('oeil',LEN,'mer','mer9',{dof:.9,vig:.26,focus:NET(.2),cam:(u)=>[[mix(.22,-.03,E(u)),QY+mix(1.40,1.44,u),1.55+mix(.85,.42,E(u))],[-.02,QY+1.43,1.0],mix(42,52,E(u)),mix(.05,.0,u)],
 go(t,l){FO();P('toiN',{hk:.97,p:[0,QY,1.0],yaw:0,head:[0,mix(.05,-.02,ss(.1,.4,l)),0]},['calm','angry',.55*ss(.25,.6,l)],SMILE(.8*ss(.5,1.0,l)))}});
