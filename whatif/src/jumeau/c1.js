// The hook of the twin film. The fist stops a finger from the door. The window. Supper: mother, father, sister, a man nobody named, and on your chair, you.
// He lifts his eyes. He smiles. Ten years earlier: "lend me your jacket, one minute". Then the plates: five people, six plates.
import {w,W,A,M,U,S_,THREE,prop,put,face,fx,rain,talk,E,K,T,LEN,P,PR,V,LAMPES,HALOS,ECLAIR,LUM,ASSIS,DOOR,WIN,TAB,PLACES,PH,QY,GAL,FOND,way,path,add,sub,mul,norm,mix,mixv,clamp,ss,euler,G,br,DOWN,PI,H2,out,back,setMood,MOOD,moodMix,punch,stand,palm,S,yT,zT,xH,zH,NET,OUV,LAP,TBL,POING,DOIGT,famille,dedans,dehors,pluie,VB,bateau,gerbe,eclat,u01,tete} from './scenes.js';
// ================================================================ 1. the fist: it comes at the door and stops a finger away
const T0=.40;
S('poing',1.36,'maison','nuit9',{shQ:2.3,shC:[-1.4,1.3,.3],dof:.9,vig:.2,shake:[[T0,.8]],cam:(u,l)=>{const k=K(clamp(l/.55));return[[mix(-.30,-.72,k),mix(1.78,1.56,k),mix(1.75,.74,k)],[mix(-1.30,-1.38,k),mix(1.66,1.46,k),mix(.36,.04,k)],mix(24,34,k)+4*u,mix(.16,-.04,k)]},
 go(t,l){LAMPES();HALOS();const k=l<T0?Math.pow(l/T0,2.6):1-.05*Math.sin((l-T0)*46)*Math.exp(-(l-T0)*7),tr=l>T0?.006*Math.sin(t*61):0;dehors(t,[-1.60,.16,.62],PI,{lean:mix(-.12,.10,k),aR:{world:{wrist:[mix(-1.10,-1.37,k)+tr,mix(1.96,1.46,k),mix(.72,.062,k)],f:norm([0,mix(.75,.02,k),-1]),a:norm([-1,.25,mix(.5,0,k)]),pole:[.6,-.7,.3]},curl:POING},head:[0,-.02,0]},'angry');
  pluie(t,[-1.2,1.4,1.2],{n:240,slow:l>T0?.35:1})}});
// 2. your face: ten years of beard, water running down; the eyes go to the window
S('visage',2.16,'maison','nuit9',{dof:.7,focus:()=>.80,vig:.16,cam:(u,l)=>[[mix(-1.05,-.86,E(u)),mix(1.56,1.72,E(u)),mix(.13,.17,u)],[-1.60,1.80,.98],mix(27,31,u),mix(-.10,.05,E(u))],
 go(t,l){LAMPES();HALOS();const k=K(clamp((l-.28)/.22));dehors(t,[-1.62,.16,.98],PI-.35-k*.55,{head:[-.38*k,-.02,.03]},'calm',{lx:mix(0,-.13,k),in:-.03});pluie(t,[-1.3,1.6,.7],{n:200,box:5});ECLAIR(t,[1.86],.7)}});
// 3. along the wall like a whip, and in through the window
S('fenetre',3.24,'maison','nuit9',{dof:.35,vig:.12,cam:(u,l)=>{const a=ss(0,.42,u),b=K(clamp((u-.30)/.70));return[[mix(mix(-.9,1.15,a),WIN[0],b),mix(1.75,1.50,a),mix(mix(1.55,1.75,a),-.75,b*b*(3-2*b))],[mix(mix(-1.5,1.6,a),1.62,b),mix(1.6,1.32,a),mix(.1,-3.1,a)],mix(22,27,b),mix(-.20,0,a)]},
 go(t,l){const u=l/1.08;if(u>.45)setMood(moodMix('nuit9','souper',ss(.45,.80,u)));dedans(t,{louche:ss(.5,1.3,l),rire:.2});if(u<.55)pluie(t,[.6,1.5,1.2],{n:320})}});
// 4. your mother serves the soup
S('soupe',4.80,'maison','souper',{dof:1.0,cam:(u,l)=>{const k=ss(.30,.62,u);return[path([[0,[1.86,1.02,-1.72]],[.35,[1.80,1.08,-1.76]],[1,[1.30,1.36,-1.90]]],u),[mix(1.42,1.50,k),mix(.93,1.50,k),mix(-2.60,-3.02,k)],mix(38,36,k),mix(.09,-.03,E(u))]},
 go(t,l){dedans(t,{louche:ss(.05,.62,l),pere:0,inconnu:0,mere:{f:['calme','doux',ss(.5,.7,l)],q:{head:[-.22*ss(.55,.9,l),.10,.02]}}});}});
// 5. your father laughs
S('pere',5.96,'maison','souper',{dof:1.0,cam:(u,l)=>[[mix(.98,.82,punch(u)),mix(1.14,1.30,E(u)),mix(-1.72,-2.02,E(u))],[mix(.06,.04,u),1.31,-2.36],mix(38,46,punch(u)),mix(-.10,.05,E(u))],
 go(t,l){dedans(t,{rire:ss(.02,.18,l),pere:{f:['dents','rire',ss(.04,.16,l)],q:{yaw:H2+.18}},louche:1})}});
// 6. your little sister grew up: from the pencil marks on the door frame down to her
S('soeur',7.62,'maison','souper',{dof:.8,sh:.5,cam:(u,l)=>{const k=K(clamp((u-.36)/.34)),m=ss(0,.36,u);return[[mix(mix(-.42,-.36,m),.74,k),mix(mix(.70,1.52,m),1.24,k),mix(-4.36,-2.36,k)],[mix(-.80,PLACES.soeur[0]-.0,k),mix(mix(.62,1.48,m),1.19,k),mix(-5.24,PLACES.soeur[1],k)],mix(30,46,k),mix(.05,-.05,E(u))]},
 go(t,l){const k=ss(.75,1.05,l);if(l<.9)U.uLamp.value[4].set(-.3,1.3,-4.5,.85);dedans(t,{louche:1,soeur:{f:['calme','rire2',k],q:{head:[mix(-.45,-.12,k),mix(.12,-.02,k),.06*k]}},pere:{q:{}}})}});
// 7. at the end of the table there is a man you do not know: along the plates to a hand, up to the face
S('inconnu',10.40,'maison','souper',{dof:.95,cam:(u,l)=>{const a=ss(0,.44,u),b=ss(.46,.66,u),c=ss(.66,1,u);return[[mix(mix(.35,2.10,a),2.52,b)+.10*c,mix(mix(1.02,1.00,a),1.24,b)+.03*c,mix(mix(-2.02,-2.10,a),-2.16,b)],[mix(mix(1.8,3.1,a),3.46,b),mix(mix(.80,.92,a),1.36,b),mix(-2.40,-2.35,a)],mix(mix(26,36,a),44,b)+5*c,mix(mix(-.10,.04,a),0,b)]},
 go(t,l){const g=ss(1.15,1.5,l);dedans(t,{louche:1,rire:.3,mere:0,inconnu:{f:['calme','dur',ss(1.4,1.7,l)],x:{lx:mix(.4,-.15,ss(2.15,2.35,l)),ly:mix(-.5,.1,ss(1.45,1.75,l))},q:{head:[mix(0,.18,ss(2.1,2.4,l)),mix(.30,.02,ss(1.35,1.8,l)),0],aR:{...TBL(.05,.80,-.42+.008*Math.sin(t*50)*g),curl:POING.map(q=>mix(.3,q,g))}}}});if(l>1.3)LAMPES(mix(1,.72,ss(1.3,1.8,l)))}});
// 8. and on your chair there is somebody with your face: round him, from the back of the red jacket to the front
const CH=13.54;
S('chaise',CH,'maison','souper',{dof:.8,focus:NET(.21),cam:(u,l)=>{const k=.10*u+.90*ss(.10,.74,u),a=mix(PI+.30,.10,k),r=mix(.95,1.16,Math.sin(k*PI))-.16*ss(.75,1,u);return[[xH+Math.sin(a)*r,mix(1.46,1.27,k)+.12*Math.sin(k*PI),zH+Math.cos(a)*r],[xH,mix(1.20,1.24,k),zH+.02],mix(26,30,k),mix(-.10,.0,k)]},
 go(t,l){dedans(t,{louche:1,mere:l>.4&&l<2.0?0:{q:{p:[1.28,0,-3.30]}},soeur:{q:{head:[.35,.05,0]},f:'sourire'},hugo:{f:'calm',x:{lid:.62},q:{head:[0,mix(.20,.24,l/3),0]}},inconnu:{f:'dur'}});if(l>.2&&l<2.1)LAMPES(1.1)}});
// 9. he lifts his eyes
S('leveyeux',14.70,'maison','souper',{dof:.55,focus:()=>.70,cam:(u)=>[[xH+mix(.16,.05,E(u)),mix(1.20,1.27,E(u)),zH+mix(1.05,.88,punch(u))],[xH,1.27,zH],mix(34,40,punch(u)),mix(.05,0,u)],
 go(t,l){const k=K(clamp((l-.22)/.12));dedans(t,{mere:0,louche:1,hugo:{f:['calm','cold',k],x:{lid:mix(.66,.05,k),ly:mix(-.06,.05,k)},q:{head:[0,mix(.24,-.03,k),0]}}});LAMPES(mix(1,.8,k))}});
// 10. he has seen you: over his shoulder, the window, you, and the sky goes white
const EC=14.90;
S('vu',15.64,'maison','souperF',{dof:.85,shake:[[EC,.7]],cam:(u,l)=>[[mix(2.60,2.50,u),mix(1.52,1.50,u),mix(-4.05,-3.86,E(u))],[mix(1.90,1.84,u),1.50,.2],mix(30,37,punch(u)),mix(-.05,.03,u)],
 go(t,l){const e=ECLAIR(t,[EC,15.24],1.25);if(e>.02)setMood({...MOOD.souperF,env:mixv(MOOD.souperF.env,[1.0,1.12,1.42],e),tint:mixv(MOOD.souperF.tint,[.8,.86,1.1],e*.7)});dedans(t,{mere:0,pere:0,soeur:0,inconnu:0,hugo:{f:'cold',q:{head:[.03,-.02,0]}}});dehors(t,[1.70,.10,.78],PI,{head:[-.05,.0,0],aL:DOWN,aR:DOWN},'wow');LUM('d2',[1.7,1.7,.2],.9,'#cfe0ff',.45*e);pluie(t,[1.75,1.5,2.4],{n:110,box:3.2,wind:[1.4,0]})}});
// 11. and he smiles
S('sourit',17.12,'maison','souper',{dof:.55,focus:(t,l)=>mix(.85,.52,E(l/1.4)),bloom:.5,cam:(u)=>[[xH+mix(-.20,.0,E(u)),mix(1.24,1.27,u),zH+mix(1.05,.74,.25*u+.75*E(u))],[xH,mix(1.27,1.26,u),zH],mix(36,42,E(u)),mix(-.10,.05,E(u))],
 go(t,l){const k=ss(.28,.72,l);dedans(t,{mere:0,louche:1,hugo:{f:'calm',x:{lid:mix(.12,.36,k),in:mix(0,-.05,k),up:mix(0,.01,k),m:mix(.08,.185,k),bend:.075*k,ly:.02},q:{head:[0,mix(-.03,.03,k),.07*k]}}});LAMPES(mix(.85,.70,u01(l/1.35)))}});
// ================================================================ ten years earlier. The boat jumps from wave to wave towards the lighthouse
S('dixans',19.0,'mer','mer9',{dof:.55,eclat:eclat(1,.34),shakeC:.25,cam:(u,l)=>{const z=20-VB*l*.62,k=E(u);return[[mix(2.9,-2.1,k),mix(.80,1.70,k),z-mix(5.0,2.7,k)],[mix(.2,.05,k),mix(1.10,1.30,k),z+.5],mix(26,33,u),mix(.12,-.08,k)]},
 go(t,l){const z=20-VB*l*.62,b=bateau(t,[0,0,z],PI,1);fx(t,gerbe(t,l,[0,0,z],PI,12));const p1=b.q([-.34,.20,-1.30]),p2=b.q([.36,.20,.12]);
  P('hugo',ASSIS({p:[p1[0],p1[1]-.02,p1[2]],yaw:PI+.35,lean:.05,aR:{w:[.20,-.30,-.42],f:[0,-.3,-1],a:[0,1,0],pole:[.8,-.4,0],curl:G},aL:LAP,head:[-.30,-.04,0]}),'laugh');
  P('toi',ASSIS({p:[p2[0],p2[1]-.02,p2[2]],yaw:PI-.55,aL:LAP,aR:LAP,head:[.45,-.02,0]}),'happy');for(let i=0;i<3;i++)PR('mo'+i,S_.mouette,[mix(-4,3,(i*.37+l*.3)%1),3.0+.7*i+.2*Math.sin(t*3+i),z-6-3*i],euler(PI+.3,0,.25*Math.sin(t*4+i)),1)}});
// your brother asks: the two of you on the quay, he leans in, one finger up
S('service',20.86,'mer','mer9',{shQ:4,shC:[0,1.8,.4],dof:.9,cam:(u,l)=>[[mix(1.75,1.05,E(u)),mix(QY+1.05,QY+1.42,E(u)),mix(3.2,2.55,E(u))],[mix(.10,-.12,E(u)),QY+1.36,mix(.4,.3,u)],mix(30,36,E(u)),mix(-.10,.04,E(u))],
 go(t,l){const k=ss(.25,.55,l);P('toi',{...stand(t),p:[.62,QY,.42],yaw:-.95,head:[.05,.0,-.05*k]},'puzzled');P('hugo',{...stand(t),p:[-.52,QY,.35],yaw:1.02,lean:.12*k,aR:{w:[.16,mix(-.55,.02,k),.34],f:[0,1,.25],a:[-1,0,.2],pole:[.7,-.6,0],curl:[.0,1.4,1.4,1.4,1.1]},head:[0,.02,.06*k]},'grin',talk?.(0,10)?{talk:talk(0,10)}:{});bateau(t,[2.3,0,4.6],.9,.5,0)}});
// lend me your jacket: the two jackets cross in the air
S('veste',21.92,'mer','mer9',{shQ:4.5,shC:[0,1.8,.2],dof:.55,cam:(u,l)=>[[mix(-.55,.55,E(u)),QY+mix(.55,1.15,E(u)),mix(3.6,3.0,E(u))],[mix(.0,.04,u),QY+1.22,.35],mix(24,27,u),mix(.12,-.08,E(u))],
 go(t,l){const F=(a,b)=>clamp((l-a)/(b-a)),h=F(.16,.98),slow=h<.5?.5*Math.pow(2*h,.72):1-.5*Math.pow(2-2*h,.72),q=slow,ar=Math.sin(PI*q);
  P('toiN',{...stand(t),p:[1.18,QY,.35],yaw:-H2+.45,lean:.06,aR:{w:[mix(.05,.22,q),mix(-.10,.08,q),mix(.55,.74,q)],f:[0,.4,1],a:[0,1,0],pole:[.6,-1,-.2],curl:OUV},aL:{w:[.10,.02,.72],f:[0,.4,1],a:[0,1,0],pole:[.6,-1,-.2],curl:OUV}},'wow');P('hugoN',{...stand(t),p:[-1.18,QY,.35],yaw:H2-.45,lean:.06,aL:{w:[.10,.02,.72],f:[0,.4,1],a:[0,1,0],pole:[.6,-1,-.2],curl:OUV},aR:{w:[mix(.05,.22,q),mix(-.05,.08,q),mix(.55,.74,q)],f:[0,.4,1],a:[0,1,0],pole:[.6,-1,-.2],curl:OUV}},'grin');
  PR('vr',S_.vesteR,[mix(.80,-.80,q),QY+1.10+.50*ar,.66+.10*ar],euler(.5-q*.9,-.1+.2*ar,.5-q*1.3),.80);PR('vb',S_.vesteBl,[mix(-.80,.80,q),QY+.96+.10*ar,.34],euler(-.5+q*.9,.15,-.6+q*1.2),.80);bateau(t,[2.6,0,4.7],.9,.5,0)}});
// just one minute
S('uneminute',23.0,'mer','mer9',{shQ:3.2,shC:[-.2,2.2,.2],dof:.6,focus:NET(.20),cam:(u)=>[[mix(.62,.40,punch(u)),QY+mix(1.18,1.32,E(u)),mix(2.05,1.62,punch(u))],[-.18,QY+1.36,.35],mix(38,46,punch(u)),mix(.08,-.03,E(u))],
 go(t,l){const k=back(clamp((l-.30)/.20));P('hugoR',{...stand(t),p:[-.30,QY,.35],yaw:.42,lean:.06,aR:{w:[.10,mix(-.50,.16,k),mix(.15,.46,k)],f:[0,1,.18],a:[-1,0,.2],pole:[.7,-.6,0],curl:[.0,1.4,1.4,1.4,1.1]},aL:{w:[.10,-.12,.24],f:[-1,.3,.1],a:[0,0,-1],pole:[.8,-.5,0],curl:G},head:[.05,.0,.10*k]},l>.75?'happy':'grin',{})}});
// he put it on, he went back into the boat
S('remonte',25.52,'mer','mer9',{dof:.45,shake:[[23.92,.7]],cam:(u,l)=>{const g=ss(.45,1,u);return[[mix(4.9,5.6,E(u)),mix(1.25,1.65,E(u)),mix(7.4,10.6,E(u))+2.5*g],[mix(1.0,1.6,E(u)),mix(1.85,1.25,E(u)),mix(2.4,5.6,E(u))+6.4*g*g],mix(26,27,u),mix(-.10,.06,u)]},
 go(t,l){const j=clamp(l/.90),g=Math.max(0,l-1.15),zb=4.7+4.6*g*g+1.2*g,b=bateau(t,[1.75,0,zb],.10*Math.min(1,g*2),mix(.5,1,ss(0,.6,g)),g>0?Math.min(1,.15+g*.7):0);if(g>0)fx(t,gerbe(t,g,[1.75,0,zb-3],.1,7));
  const st=b.q([.0,.20,-.55]);if(j<1){const y=mix(QY,st[1],j)+.62*Math.sin(PI*j)*(1-.3*j),x=mix(.75,st[0],j),z=mix(.7,st[2],j);P('hugoR',{hk:.86,p:[x,y,z],yaw:.25,lean:.22,lL:[.42,.35,.3],lR:[-.30,.30,-.4],aL:{w:[.40,.10,.1],f:[1,.2,0],a:[0,1,0],curl:OUV},aR:{w:[.40,.16,-.05],f:[1,.2,0],a:[0,1,0],curl:OUV}},'grin')}
  else P('hugoR',{...stand(t),hk:.90,p:st,yaw:.10,lean:.10,aR:{w:[.12,-.18,.42],f:[-.2,.1,1],a:[0,1,0],curl:G},aL:{w:[.12,-.18,.42],f:[-.2,.1,1],a:[0,1,0],curl:G}},'calm');
  P('toiB',{...stand(t),p:[-.55,QY,.55],yaw:.6,aR:{w:[.34,.42,.12],f:[.1,1,.1],a:[0,0,1],pole:[1,-.3,0],curl:OUV}},'smile');if(l>.86)fx(t,[{k:'puff',t:23.92,p:[1.75,.1,5.0],n:34,r:1.5,r0:.7,s:.13,h:.8,life:.75,seed:9}])}});
// and he did not turn round: his face near, you far behind, smaller and smaller
S('retourne',27.08,'mer','mer9',{dof:.35,shakeC:.2,cam:(u,l)=>{const z=16+VB*l*.9;return[[mix(.95,.50,E(u)),mix(1.80,1.72,u),z+mix(2.0,1.65,E(u))],[mix(-.10,.0,u),mix(1.60,1.66,u),z-1.5],mix(30,33,u),mix(.05,-.03,u)]},
 go(t,l){const z=16+VB*l*.9,b=bateau(t,[0,0,z],0,.8);fx(t,gerbe(t,l,[0,0,z],0,9));const st=b.q([.02,.20,-.42]);P('hugoR',{...stand(t),hk:.95,p:st,yaw:0,lean:.05,aR:{w:[.12,-.20,.42],f:[-.2,.1,1],a:[0,1,0],curl:G},aL:{w:[.12,-.20,.42],f:[-.2,.1,1],a:[0,1,0],curl:G},head:[0,.02,0]},['calm','mock',ss(.8,1.15,l)],{lid:.2});
  const j=Math.abs(Math.sin(t*6));P('toiB',{...stand(t),p:[.95,QY+.18*j,.9],yaw:0,aR:{w:[.20,.62,.1],f:[0,1,0],a:[0,0,1],pole:[1,-.3,0],curl:OUV},aL:{w:[.24,.58+.05*j,.1],f:[0,1,0],a:[0,0,1],pole:[1,-.3,0],curl:OUV}},'shout')}});
// a dead lighthouse in the open sea: from your shoulder straight up and away until you are a dot
S('phare',30.68,'mer','mer9',{dof:.22,vig:.12,cam:(u,l)=>{const k=ss(.10,.98,u),e=k*k*(3-2*k);return[[mix(1.5,19,e),mix(QY+1.5,36,e),mix(3.0,36,e)],[mix(.1,0,e),mix(QY+1.3,11.5,e),mix(.4,-8,e)],mix(30,25,e),mix(.06,-.10,e)]},
 go(t,l){P('toiB',{...stand(t),p:[.3,QY,.5],yaw:mix(.35,.1,ss(0,1,l)),head:[0,-.02,0]},l<.8?'puzzled':'worried');U.uFoam.value.set(0,-10.5,11.2,0);const z=60+VB*l*1.2;bateau(t,[4,0,z],.05,1);for(let i=0;i<7;i++){const a=t*.5+i*.9;PR('mo'+i,S_.mouette,[Math.sin(a)*(6+i),14+2.2*i,-10.5+Math.cos(a)*(6+i)],euler(a+H2,0,.35),1.3)}}});
// and his minute lasted ten years: days and nights over the rock, the jacket goes to rags, the beard comes down, the eyes find the lens
const AN=[30.68,31.38,32.0];
S('minute',32.86,'mer','mer9',{shQ:4,shC:[0,1.8,.4],dof:.75,vig:.18,cam:(u,l)=>{const k=ss(.52,.80,u);return[[mix(mix(-1.9,-.5,E(u/.55)),.34,k),mix(QY+1.05,QY+1.50,E(u)),mix(mix(3.0,2.5,u),1.96,k)],[mix(.15,.02,k),QY+mix(1.15,1.58,k),.45],mix(mix(28,32,u),38,k),mix(.10,-.02,E(u))]},
 go(t,l){const i=t<AN[1]?0:t<AN[2]?1:2,d=t*2.0,s=.5+.5*Math.cos(d*6.283*(i<2?1:.35)),n=i<2?ss(.25,.75,s):.0;setMood(i<2?moodMix('nuitM',i?'soir9':'mer9',n):MOOD.soir9);if(i<2){const a=d*6.283;U.uSun.value.set(Math.sin(a)*.8,.55,.45).normalize()}U.uFoam.value.set(0,-10.5,11.2,0);
  const c=[.05,QY,.45],bz={...stand(t),p:c,yaw:mix(-.35,-.05,ss(.45,.6,l/2.8))};if(i===0)P('toiB',{...bz,lean:.03},'worried');else if(i===1)P('toi5',{...bz,lean:.05,head:[-.25,0,0]},'cold');else{const q=ss(32.18,32.42,t);P('toi10',{...bz,head:[mix(-.45,-.06,q),mix(.12,-.02,q),0]},['calm','angry',ss(32.25,32.6,t)],{lx:mix(-.12,.0,q),lid:mix(.4,.10,q)})}
  if(i<2)rain(t,[0,QY+1.4,1],{n:Math.round(240*(1-n))+1,wind:[3,.6]})}});
// ================================================================ now count the plates: from the rain through the glass, straight up under the lamp, looking down
S('compte',34.70,'maison','souper',{dof:.30,vig:.14,shQ:4,cam:(u,l)=>{const a=ss(0,.34,u),b=ss(.30,1,u);return[[mix(1.75,1.75,a),mix(mix(1.52,1.62,a),1.93,b),mix(mix(1.35,-.55,a),-1.62,b)],[1.75,mix(1.30,.745,b),mix(-2.6,-2.24,b)],mix(mix(28,22,a),15,b),mix(-.08,.32*b,a)]},
 go(t,l){dedans(t,{lou:0,mere:{q:{lean:.02,p:[1.50,0,-3.40]}},pere:{f:'rire2'},hugo:{f:'happy'}});if(l<.5)pluie(t,[1.7,1.5,1.2],{n:200})}});
// five round the table
S('cinq',35.62,'maison','souper',{dof:.35,cam:(u,l)=>[[mix(3.9,-.65,E(u)),mix(1.50,1.62,u),mix(-1.10,-.85,E(u))],[mix(1.9,1.55,E(u)),1.12,-2.7],mix(24,27,u),mix(.06,-.06,E(u))],
 go(t,l){dedans(t,{louche:.6,rire:.5,hugo:{f:'happy'}})}});
// six plates, one after the other; the last is empty
const AS=[[.52,zT],[.95,zT-.32],[2.05,zT-.32],[2.98,zT],[2.35,zT+.33],[1.45,zT+.33]],AT=[35.62,35.84,36.05,36.25,36.44,36.62,37.26];
AS.forEach(([x,z],i)=>S('assiette'+(i+1),AT[i+1],'maison','souper',{dof:.9,shake:i===5?[[36.64,.5]]:null,cam:(u)=>{const e=i===5?E(u):u,a=[.3,-.5,.4,.8,-2.6,2.9][i]+.35*u;return[[x+.34*Math.sin(a),yT+mix(.44,i===5?.30:.36,e),z+.34*Math.cos(a)],[x,yT+.02,z],mix(38,i===5?50:42,e),(i%2?-.12:.12)*(1-e*.5)]},
 go(t){dedans(t,{louche:.3,lou:0,mere:{q:{p:[1.50,0,-3.5],lean:0}}})}}));
// somebody in this room knows it is not you: mother, father, sister, the man
const QV=[37.26,37.92,38.54,39.16,40.06],QUI=[['mere',[1.50,-3.10],1.50,-.35,'grave'],['pere',PLACES.pere,1.27,1.25,'doute'],['soeur',PLACES.soeur,1.20,.30,'doute'],['inconnu',PLACES.inconnu,1.33,-1.25,'dur']];
QUI.forEach(([n,p,y,a],i)=>S('qui_'+n,QV[i+1],'maison','souperF',{dof:.8,vig:.22,focus:NET(.13),cam:(u)=>{const r=mix(.92,.70,E(u)),q=a+mix(-.12,.12,u);return[[p[0]+r*Math.sin(q),y+.05,p[1]+r*Math.cos(q)],[p[0],y,p[1]],mix(38,42,u),mix(-.03,.03,u)]},
 go(t,l){const g=k=>({f:QUI.find(q=>q[0]===k)[4]});dedans(t,{lou:n==='mere'?1:0,louche:0,mere:{f:'grave',x:{lx:n==='mere'?.35*ss(.2,.4,l):0},q:{lean:.04,head:[0,.02,0]}},pere:{f:'doute',x:{lx:n==='pere'?-.4*ss(.2,.4,l):0},q:{head:[0,0,0]}},soeur:{f:'doute',x:{lx:n==='soeur'?.4*ss(.2,.4,l):0},q:{head:[0,-.02,0]}},inconnu:{f:'dur',x:{lx:n==='inconnu'?-.45*ss(.3,.5,l):0},q:{head:[0,.02,0]}},hugo:{f:'calm'}},.82)}}));
// since the first evening: a hand closes on a spoon; whose it is, the light does not say
S('cuillere',LEN,'maison','souperF',{dof:1.1,vig:.30,shake:[[41.1,.25]],cam:(u,l)=>[[mix(1.20,1.26,E(u)),mix(1.36,1.28,E(u)),mix(-2.16,-2.26,E(u))],[1.40,1.215,-2.72],mix(86,108,E(u)),mix(.10,-.02,E(u))],
 go(t,l){const g=ss(.85,1.1,l);dedans(t,{pere:0,soeur:0,inconnu:0,hugo:0,louche:0,mere:{f:'grave',q:{lean:.10,aR:{w:[-.02,-.26+.004*Math.sin(t*70)*g,.40],f:[-.2,-.2,1],a:[0,1,.1],pole:[.8,-.4,-.2],curl:POING.map(q=>mix(.95,q,g))}}}},mix(.95,.62,ss(.8,1.8,l)))}});
// the sounds of this chapter are in jumeau/son/c1.py
