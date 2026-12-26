// The hook of the twin film. The fist stops a finger from the door. The window. Supper: mother, father, sister, a man nobody named, and on your chair, you.
// He lifts his eyes. He smiles. Ten years earlier: "lend me your jacket, one minute".
import {w,W,A,M,U,S_,THREE,prop,put,face,fx,rain,talk,cue,mus,E,K,T,LEN,SH,P,PR,V,LAMPES,HALOS,ECLAIR,LUM,ASSIS,DOOR,WIN,TAB,PLACES,PH,QY,GAL,FOND,way,fast,lin,path,add,sub,mul,norm,mix,mixv,clamp,ss,euler,hand,G,br,DOWN,FISTDN,PI,H2,out,back,setMood,MOOD,moodMix,orb,dol,punch,rush,late,stand,palm,at,head} from './kit.js';
const S=SH,yT=TAB[1],zT=TAB[2],xH=PLACES.hugo[0],zH=PLACES.hugo[1];
// ---- where a head is, for cameras
const HY=1.41,HD_=(k,y=HY)=>[PLACES[k][0],y,PLACES[k][1]];
// ---- the family at the table. m = what each is doing
// sharp on the front of the head, not on its middle
const NET=k=>()=>{const c=w.cam.position;return Math.max(.35,Math.hypot(w.tg[0]-c.x,w.tg[1]-c.y,w.tg[2]-c.z)-k)};
const OUV=[.06,.05,.08,.12,.10],LAP={w:[.10,-.40,.30],f:[-.3,-.1,1],a:[0,1,.1],pole:[.8,-.5,-.2],curl:[.3,.35,.4,.45,.3]},TBL=(x=.02,z=.80,y=-.44)=>({w:[x,y,z],f:[-.22,-.06,1],a:[-1,.08,-.2],pole:[.7,-1,-.2],curl:[.16,.18,.22,.26,.2]}),POING=[1.45,1.5,1.5,1.5,1.2];
const chaises=()=>{for(const k of['soeur','hugo','pere','inconnu'])PR('ch'+k,S_.chaise9,[PLACES[k][0],0,PLACES[k][1]],euler(PLACES[k][2]));PR('chmoi',S_.chaise9,[PLACES.moi[0],0,PLACES.moi[1]+.30],euler(PI-.25))};
const cuil=(a,s='R',n='cu')=>{const p=palm(a,s,.075,.012);PR(n,S_.cuillere,add(p,[0,-.02,0]),euler(a.yaw||0,2.0,.3),1)};
const famille=(t,m={})=>{chaises();const s=Math.sin;
  if(m.soeur!==0){const a=P('soeur',ASSIS({p:[PLACES.soeur[0],0,PLACES.soeur[1]],yaw:0,aL:TBL(),aR:TBL(.0,.76),lean:.08,...m.soeur?.q}),m.soeur?.f||'sourire',m.soeur?.x)}
  if(m.pere!==0){const r=m.rire||0,a=P('pere',ASSIS({p:[PLACES.pere[0],0,PLACES.pere[1]],yaw:H2,lean:mix(.04,-.16,r)+.02*s(t*17)*r,head:[mix(-.35,-.1,r),mix(0,-.20,r)+.03*s(t*17)*r,0],aL:TBL(.05,.78),aR:{...TBL(.05,mix(.80,.66,r),mix(-.44,-.34+.05*s(t*17),r))},...m.pere?.q}),m.pere?.f||'rire2',m.pere?.x)}
  if(m.inconnu!==0){const a=P('inconnu',ASSIS({p:[PLACES.inconnu[0],0,PLACES.inconnu[1]],yaw:-H2,aL:TBL(.05,.82),aR:TBL(.05,.80,-.42),lean:.06,head:[0,.10,0],...m.inconnu?.q}),m.inconnu?.f||'dur',m.inconnu?.x);if(m.cuil!==0)cuil(a,'R','cui')}
  if(m.hugo!==0)P('hugoR',ASSIS({p:[xH,.10,zH],yaw:0,aL:TBL(.0,.82,-.28),aR:TBL(.0,.78,-.28),lean:.06,head:[0,.16,0],...m.hugo?.q}),m.hugo?.f||'calm',m.hugo?.x);
  if(m.mere!==0){const L=m.louche??0,q=m.mere?.q||{},a=P('mere',{...stand(t),p:[1.50,0,-3.12],yaw:.0,lean:.16,head:[.0,.16,0],aL:{w:[.16,-.34,.34],f:[-.5,-.1,1],a:[0,1,.2],pole:[.8,-.5,-.2],curl:G},aR:{w:[mix(-.02,.18,L),mix(-.26,-.20,ss(0,.5,L)-ss(.6,1,L)),mix(.40,.46,L)],f:[-.2,-.2,1],a:[0,1,.1],pole:[.8,-.4,-.2],curl:G},...q},m.mere?.f||'doux',m.mere?.x);const h=palm(a,'R',.070,.012);PR('louche',S_.louche,add(h,[0,-.20,.05]),euler(0,.12,0),1)}};
// steam over the tureen and the plates
const vapeur=(t,k=1)=>{for(const[i,[x,z]]of[[1.50,zT-.02],[1.45,zT-.05],[xH,zT-.32],[PLACES.soeur[0],zT-.32],[1.56,zT]].entries()){const u=((t*.42+i*.23)%1);LUM('va'+i,[x+.03*Math.sin(t*2+i*2),yT+.16+.30*u,z],.10+.16*u,'#e8dcd0',.20*k*Math.sin(PI*u))}};
const dedans=(t,m,k=1)=>{LAMPES(k);HALOS();famille(t,m);vapeur(t)};
// you, outside, at the door or at the window
const dehors=(t,p,yaw,o={},f='calm',x)=>P('toi10',{...stand(t),p,yaw,...o},f,x);
const pluie=(t,c,o={})=>rain(t,c,{n:330,wind:[1.8,-.6],...o});
// ================================================================ 1. the fist: it comes at the door and stops a finger away
const T0=.40;
S('poing',1.32,'maison','nuit9',{shQ:2.3,shC:[-1.4,1.3,.3],dof:.9,vig:.2,shake:[[T0,.8]],cam:(u,l)=>{const k=K(clamp(l/.55));return[[mix(-.30,-.72,k),mix(1.78,1.56,k),mix(1.75,.74,k)],[mix(-1.30,-1.38,k),mix(1.66,1.46,k),mix(.36,.04,k)],mix(24,34,k)+4*u,mix(.16,-.04,k)]},
 go(t,l){LAMPES();HALOS();const k=l<T0?Math.pow(l/T0,2.6):1-.05*Math.sin((l-T0)*46)*Math.exp(-(l-T0)*7),tr=l>T0?.006*Math.sin(t*61):0;dehors(t,[-1.60,.16,.62],PI,{lean:mix(-.12,.10,k),aR:{world:{wrist:[mix(-1.10,-1.37,k)+tr,mix(1.96,1.46,k),mix(.72,.062,k)],f:norm([0,mix(.75,.02,k),-1]),a:norm([-1,.25,mix(.5,0,k)]),pole:[.6,-.7,.3]},curl:POING},head:[0,-.02,0]},'angry');
  pluie(t,[-1.2,1.4,1.2],{n:240,slow:l>T0?.35:1})}});
// 2. your face: ten years of beard, water running down; the eyes go to the window
S('visage',2.12,'maison','nuit9',{dof:.7,focus:()=>.80,vig:.16,cam:(u,l)=>[[mix(-1.05,-.86,E(u)),mix(1.56,1.72,E(u)),mix(.13,.17,u)],[-1.60,1.80,.98],mix(27,31,u),mix(-.10,.05,E(u))],
 go(t,l){LAMPES();HALOS();const k=K(clamp((l-.28)/.22));dehors(t,[-1.62,.16,.98],PI-.35-k*.55,{head:[-.38*k,-.02,.03]},'calm',{lx:mix(0,-.13,k),in:-.03});pluie(t,[-1.3,1.6,.7],{n:200,box:5});ECLAIR(t,[1.86],.7)}});
// 3. along the wall like a whip, and in through the window
S('fenetre',3.42,'maison','nuit9',{dof:.35,vig:.12,cam:(u,l)=>{const a=ss(0,.42,u),b=K(clamp((u-.30)/.70));return[[mix(mix(-.9,1.15,a),WIN[0],b),mix(1.75,1.50,a),mix(mix(1.55,1.75,a),-.75,b*b*(3-2*b))],[mix(mix(-1.5,1.6,a),1.62,b),mix(1.6,1.32,a),mix(.1,-3.1,a)],mix(22,27,b),mix(-.20,0,a)]},
 go(t,l){const u=l/1.3;if(u>.45)setMood(moodMix('nuit9','souper',ss(.45,.80,u)));dedans(t,{louche:ss(.5,1.3,l),rire:.2});if(u<.55)pluie(t,[.6,1.5,1.2],{n:320})}});
// 4. your mother serves the soup
S('soupe',4.66,'maison','souper',{dof:1.0,cam:(u,l)=>{const k=ss(.30,.62,u);return[path([[0,[1.86,1.02,-1.72]],[.35,[1.80,1.08,-1.76]],[1,[1.30,1.36,-1.90]]],u),[mix(1.42,1.50,k),mix(.93,1.50,k),mix(-2.60,-3.02,k)],mix(38,36,k),mix(.09,-.03,E(u))]},
 go(t,l){dedans(t,{louche:ss(.05,.62,l),pere:0,inconnu:0,mere:{f:['calme','doux',ss(.5,.7,l)],q:{head:[-.22*ss(.55,.9,l),.10,.02]}}});}});
// 5. your father laughs
S('pere',5.55,'maison','souper',{dof:1.0,cam:(u,l)=>[[mix(.98,.82,punch(u)),mix(1.14,1.30,E(u)),mix(-1.72,-2.02,E(u))],[mix(.06,.04,u),1.31,-2.36],mix(38,46,punch(u)),mix(-.10,.05,E(u))],
 go(t,l){dedans(t,{rire:ss(.02,.18,l),pere:{f:['dents','rire',ss(.04,.16,l)],q:{yaw:H2+.18}},louche:1})}});
// 6. your little sister grew up: from the pencil marks on the door frame down to her
S('soeur',7.06,'maison','souper',{dof:.8,sh:.5,cam:(u,l)=>{const k=K(clamp((u-.36)/.34)),m=ss(0,.36,u);return[[mix(mix(-.42,-.36,m),.74,k),mix(mix(.70,1.52,m),1.24,k),mix(-4.36,-2.36,k)],[mix(-.80,PLACES.soeur[0]-.0,k),mix(mix(.62,1.48,m),1.19,k),mix(-5.24,PLACES.soeur[1],k)],mix(30,46,k),mix(.05,-.05,E(u))]},
 go(t,l){const k=ss(.75,1.05,l);if(l<.9)U.uLamp.value[4].set(-.3,1.3,-4.5,.85);dedans(t,{louche:1,soeur:{f:['calme','rire2',k],q:{head:[mix(-.45,-.12,k),mix(.12,-.02,k),.06*k]}},pere:{q:{}}})}});
// 7. at the end of the table there is a man you do not know: along the plates to a hand, up to the face
S('inconnu',10.12,'maison','souper',{dof:.95,cam:(u,l)=>{const a=ss(0,.44,u),b=ss(.46,.66,u),c=ss(.66,1,u);return[[mix(mix(.35,2.10,a),2.52,b)+.10*c,mix(mix(1.02,1.00,a),1.24,b)+.03*c,mix(mix(-2.02,-2.10,a),-2.16,b)],[mix(mix(1.8,3.1,a),3.46,b),mix(mix(.80,.92,a),1.36,b),mix(-2.40,-2.35,a)],mix(mix(26,36,a),44,b)+5*c,mix(mix(-.10,.04,a),0,b)]},
 go(t,l){const g=ss(1.15,1.5,l);dedans(t,{louche:1,rire:.3,mere:0,inconnu:{f:['calme','dur',ss(1.4,1.7,l)],x:{lx:mix(.4,-.15,ss(2.15,2.35,l)),ly:mix(-.5,.1,ss(1.45,1.75,l))},q:{head:[mix(0,.18,ss(2.1,2.4,l)),mix(.30,.02,ss(1.35,1.8,l)),0],aR:{...TBL(.05,.80,-.42+.008*Math.sin(t*50)*g),curl:POING.map(q=>mix(.3,q,g))}}}});if(l>1.3)LAMPES(mix(1,.72,ss(1.3,1.8,l)))}});
// 8. and on your chair there is somebody with your face: round him, from the back of the red jacket to the front
const CH=13.30;
S('chaise',CH,'maison','souper',{dof:.8,focus:NET(.21),cam:(u,l)=>{const k=.10*u+.90*ss(.10,.74,u),a=mix(PI+.30,.10,k),r=mix(.95,1.16,Math.sin(k*PI))-.16*ss(.75,1,u);return[[xH+Math.sin(a)*r,mix(1.46,1.27,k)+.12*Math.sin(k*PI),zH+Math.cos(a)*r],[xH,mix(1.20,1.24,k),zH+.02],mix(26,30,k),mix(-.10,.0,k)]},
 go(t,l){dedans(t,{louche:1,mere:l>.4&&l<2.0?0:{q:{p:[1.28,0,-3.30]}},soeur:{q:{head:[.35,.05,0]},f:'sourire'},hugo:{f:'calm',x:{lid:.62},q:{head:[0,mix(.20,.24,l/3),0]}},inconnu:{f:'dur'}});if(l>.2&&l<2.1)LAMPES(1.1)}});
// 9. he lifts his eyes
S('leveyeux',14.30,'maison','souper',{dof:.55,focus:()=>.70,cam:(u)=>[[xH+mix(.16,.05,E(u)),mix(1.20,1.27,E(u)),zH+mix(1.05,.88,punch(u))],[xH,1.27,zH],mix(34,40,punch(u)),mix(.05,0,u)],
 go(t,l){const k=K(clamp((l-.22)/.12));dedans(t,{mere:0,louche:1,hugo:{f:['calm','cold',k],x:{lid:mix(.66,.05,k),ly:mix(-.06,.05,k)},q:{head:[0,mix(.24,-.03,k),0]}}});LAMPES(mix(1,.8,k))}});
// 10. he has seen you: over his shoulder, the window, you, and the sky goes white
const EC=14.52;
S('vu',15.24,'maison','souperF',{dof:.85,shake:[[EC,.7]],cam:(u,l)=>[[mix(2.60,2.50,u),mix(1.52,1.50,u),mix(-4.05,-3.86,E(u))],[mix(1.90,1.84,u),1.50,.2],mix(30,37,punch(u)),mix(-.05,.03,u)],
 go(t,l){const e=ECLAIR(t,[EC,14.86],1.25);if(e>.02)setMood({...MOOD.souperF,env:mixv(MOOD.souperF.env,[1.0,1.12,1.42],e),tint:mixv(MOOD.souperF.tint,[.8,.86,1.1],e*.7)});dedans(t,{mere:0,pere:0,soeur:0,inconnu:0,hugo:{f:'cold',q:{head:[.03,-.02,0]}}});dehors(t,[1.70,.10,.78],PI,{head:[-.05,.0,0],aL:DOWN,aR:DOWN},'wow');LUM('d2',[1.7,1.7,.2],.9,'#cfe0ff',.45*e);pluie(t,[1.75,1.5,2.4],{n:110,box:3.2,wind:[1.4,0]})}});
// 11. and he smiles
S('sourit',16.65,'maison','souper',{dof:.55,focus:(t,l)=>mix(.85,.52,E(l/1.4)),bloom:.5,cam:(u)=>[[xH+mix(-.20,.0,E(u)),mix(1.24,1.27,u),zH+mix(1.05,.74,.25*u+.75*E(u))],[xH,mix(1.27,1.26,u),zH],mix(36,42,E(u)),mix(-.10,.05,E(u))],
 go(t,l){const k=ss(.28,.72,l);dedans(t,{mere:0,louche:1,hugo:{f:'calm',x:{lid:mix(.12,.36,k),in:mix(0,-.05,k),up:mix(0,.01,k),m:mix(.08,.185,k),bend:.075*k,ly:.02},q:{head:[0,mix(-.03,.03,k),.07*k]}}});LAMPES(mix(.85,.70,u01(l/1.35)))}});
const u01=x=>clamp(x);
// ================================================================ ten years earlier. The boat jumps from wave to wave towards the lighthouse
const eclat=(a,b=.30)=>(t,l)=>l<b?[1,.99,.97,a*Math.pow(1-l/b,1.6)]:null;
const VB=11,flot=(t,k=1)=>({y:.04+.11*k*Math.sin(t*5.2)+.05*k*Math.sin(t*8.7+1),p:-.05*k-.055*k*Math.sin(t*5.2+1.1),r:.05*k*Math.sin(t*3.6)});
const bateau=(t,p,yaw,k=1,wake=1)=>{const f=flot(t,k),R=euler(yaw,f.p,f.r);PR('canot',S_.canot,[p[0],f.y,p[2]],R);if(wake)PR('sil',S_.sillage,[p[0],0,p[2]],euler(yaw),[.9,1,wake]);const q=v=>add([p[0],f.y,p[2]],M.mv(R,v));return{q,R,f}};
const gerbe=(t,l,p,yaw,n=1)=>{const L=[];for(let i=0;i<n;i++){const t1=t-l+i*.16;for(const s of[-1,1])L.push({k:'puff',t:t1,p:add(p,M.mv(euler(yaw),[s*.80,.10,1.0])),n:7,r:.55,r0:.05,s:.085,h:.42,d:M.mv(euler(yaw),[s*.9,.2,-1.4]),life:.50,seed:i*2+(s>0?1:0)})}fx(t,L)};
S('dixans',18.55,'mer','mer9',{dof:.55,eclat:eclat(1,.34),shakeC:.25,cam:(u,l)=>{const z=20-VB*l*.62,k=E(u);return[[mix(2.9,-2.1,k),mix(.80,1.70,k),z-mix(5.0,2.7,k)],[mix(.2,.05,k),mix(1.10,1.30,k),z+.5],mix(26,33,u),mix(.12,-.08,k)]},
 go(t,l){const z=20-VB*l*.62,b=bateau(t,[0,0,z],PI,1);gerbe(t,l,[0,0,z],PI,12);const p1=b.q([-.34,.20,-1.30]),p2=b.q([.36,.20,.12]);
  P('hugo',ASSIS({p:[p1[0],p1[1]-.02,p1[2]],yaw:PI+.35,lean:.05,aR:{w:[.20,-.30,-.42],f:[0,-.3,-1],a:[0,1,0],pole:[.8,-.4,0],curl:G},aL:LAP,head:[-.30,-.04,0]}),'laugh');
  P('toi',ASSIS({p:[p2[0],p2[1]-.02,p2[2]],yaw:PI-.55,aL:LAP,aR:LAP,head:[.45,-.02,0]}),'happy');for(let i=0;i<3;i++)PR('mo'+i,S_.mouette,[mix(-4,3,(i*.37+l*.3)%1),3.0+.7*i+.2*Math.sin(t*3+i),z-6-3*i],euler(PI+.3,0,.25*Math.sin(t*4+i)),1)}});
// your brother asks: the two of you on the quay, he leans in, one finger up
S('service',20.24,'mer','mer9',{shQ:4,shC:[0,1.8,.4],dof:.9,cam:(u,l)=>[[mix(1.75,1.05,E(u)),mix(QY+1.05,QY+1.42,E(u)),mix(3.2,2.55,E(u))],[mix(.10,-.12,E(u)),QY+1.36,mix(.4,.3,u)],mix(30,36,E(u)),mix(-.10,.04,E(u))],
 go(t,l){const k=ss(.25,.55,l);P('toi',{...stand(t),p:[.62,QY,.42],yaw:-.95,head:[.05,.0,-.05*k]},'puzzled');P('hugo',{...stand(t),p:[-.52,QY,.35],yaw:1.02,lean:.12*k,aR:{w:[.16,mix(-.55,.02,k),.34],f:[0,1,.25],a:[-1,0,.2],pole:[.7,-.6,0],curl:[.0,1.4,1.4,1.4,1.1]},head:[0,.02,.06*k]},'grin',talk?.(0,10)?{talk:talk(0,10)}:{});bateau(t,[2.3,0,4.6],.9,.5,0)}});
// lend me your jacket: the two jackets cross in the air
S('veste',21.62,'mer','mer9',{shQ:4.5,shC:[0,1.8,.2],dof:.55,cam:(u,l)=>[[mix(-.55,.55,E(u)),QY+mix(.55,1.15,E(u)),mix(3.6,3.0,E(u))],[mix(.0,.04,u),QY+1.22,.35],mix(24,27,u),mix(.12,-.08,E(u))],
 go(t,l){const F=(a,b)=>clamp((l-a)/(b-a)),h=F(.16,.98),slow=h<.5?.5*Math.pow(2*h,.72):1-.5*Math.pow(2-2*h,.72),q=slow,ar=Math.sin(PI*q);
  P('toiN',{...stand(t),p:[1.18,QY,.35],yaw:-H2+.45,lean:.06,aR:{w:[mix(.05,.22,q),mix(-.10,.08,q),mix(.55,.74,q)],f:[0,.4,1],a:[0,1,0],pole:[.6,-1,-.2],curl:OUV},aL:{w:[.10,.02,.72],f:[0,.4,1],a:[0,1,0],pole:[.6,-1,-.2],curl:OUV}},'wow');P('hugoN',{...stand(t),p:[-1.18,QY,.35],yaw:H2-.45,lean:.06,aL:{w:[.10,.02,.72],f:[0,.4,1],a:[0,1,0],pole:[.6,-1,-.2],curl:OUV},aR:{w:[mix(.05,.22,q),mix(-.05,.08,q),mix(.55,.74,q)],f:[0,.4,1],a:[0,1,0],pole:[.6,-1,-.2],curl:OUV}},'grin');
  PR('vr',S_.vesteR,[mix(.80,-.80,q),QY+1.10+.50*ar,.66+.10*ar],euler(.5-q*.9,-.1+.2*ar,.5-q*1.3),.80);PR('vb',S_.vesteBl,[mix(-.80,.80,q),QY+.96+.10*ar,.34],euler(-.5+q*.9,.15,-.6+q*1.2),.80);bateau(t,[2.6,0,4.7],.9,.5,0)}});
// just one minute
S('uneminute',23.00,'mer','mer9',{shQ:3.2,shC:[-.2,2.2,.2],dof:.6,focus:NET(.20),cam:(u)=>[[mix(.62,.40,punch(u)),QY+mix(1.18,1.32,E(u)),mix(2.05,1.62,punch(u))],[-.18,QY+1.36,.35],mix(38,46,punch(u)),mix(.08,-.03,E(u))],
 go(t,l){const k=back(clamp((l-.30)/.20));P('hugoR',{...stand(t),p:[-.30,QY,.35],yaw:.42,lean:.06,aR:{w:[.10,mix(-.50,.16,k),mix(.15,.46,k)],f:[0,1,.18],a:[-1,0,.2],pole:[.7,-.6,0],curl:[.0,1.4,1.4,1.4,1.1]},aL:{w:[.10,-.12,.24],f:[-1,.3,.1],a:[0,0,-1],pole:[.8,-.5,0],curl:G},head:[.05,.0,.10*k]},l>.75?'happy':'grin',{})}});
// he put it on, he went back into the boat
S('remonte',25.42,'mer','mer9',{dof:.45,shake:[[23.92,.7]],cam:(u,l)=>{const g=ss(.45,1,u);return[[mix(4.9,5.6,E(u)),mix(1.25,1.65,E(u)),mix(7.4,10.6,E(u))+2.5*g],[mix(1.0,1.6,E(u)),mix(1.85,1.25,E(u)),mix(2.4,5.6,E(u))+6.4*g*g],mix(26,27,u),mix(-.10,.06,u)]},
 go(t,l){const j=clamp(l/.90),g=Math.max(0,l-1.15),zb=4.7+4.6*g*g+1.2*g,b=bateau(t,[1.75,0,zb],.10*Math.min(1,g*2),mix(.5,1,ss(0,.6,g)),g>0?Math.min(1,.15+g*.7):0);if(g>0)gerbe(t,g,[1.75,0,zb-3],.1,7);
  const st=b.q([.0,.20,-.55]);if(j<1){const y=mix(QY,st[1],j)+.62*Math.sin(PI*j)*(1-.3*j),x=mix(.75,st[0],j),z=mix(.7,st[2],j);P('hugoR',{hk:.86,p:[x,y,z],yaw:.25,lean:.22,lL:[.42,.35,.3],lR:[-.30,.30,-.4],aL:{w:[.40,.10,.1],f:[1,.2,0],a:[0,1,0],curl:OUV},aR:{w:[.40,.16,-.05],f:[1,.2,0],a:[0,1,0],curl:OUV}},'grin')}
  else P('hugoR',{...stand(t),hk:.90,p:st,yaw:.10,lean:.10,aR:{w:[.12,-.18,.42],f:[-.2,.1,1],a:[0,1,0],curl:G},aL:{w:[.12,-.18,.42],f:[-.2,.1,1],a:[0,1,0],curl:G}},'calm');
  P('toiB',{...stand(t),p:[-.55,QY,.55],yaw:.6,aR:{w:[.34,.42,.12],f:[.1,1,.1],a:[0,0,1],pole:[1,-.3,0],curl:OUV}},'smile');if(l>.86)fx(t,[{k:'puff',t:23.92,p:[1.75,.1,5.0],n:34,r:1.5,r0:.7,s:.13,h:.8,life:.75,seed:9}])}});
// and he did not turn round: his face near, you far behind, smaller and smaller
S('retourne',27.04,'mer','mer9',{dof:.35,shakeC:.2,cam:(u,l)=>{const z=16+VB*l*.9;return[[mix(.95,.50,E(u)),mix(1.80,1.72,u),z+mix(2.0,1.65,E(u))],[mix(-.10,.0,u),mix(1.60,1.66,u),z-1.5],mix(30,33,u),mix(.05,-.03,u)]},
 go(t,l){const z=16+VB*l*.9,b=bateau(t,[0,0,z],0,.8);gerbe(t,l,[0,0,z],0,9);const st=b.q([.02,.20,-.42]);P('hugoR',{...stand(t),hk:.95,p:st,yaw:0,lean:.05,aR:{w:[.12,-.20,.42],f:[-.2,.1,1],a:[0,1,0],curl:G},aL:{w:[.12,-.20,.42],f:[-.2,.1,1],a:[0,1,0],curl:G},head:[0,.02,0]},['calm','mock',ss(.8,1.15,l)],{lid:.2});
  const j=Math.abs(Math.sin(t*6));P('toiB',{...stand(t),p:[.95,QY+.18*j,.9],yaw:0,aR:{w:[.20,.62,.1],f:[0,1,0],a:[0,0,1],pole:[1,-.3,0],curl:OUV},aL:{w:[.24,.58+.05*j,.1],f:[0,1,0],a:[0,0,1],pole:[1,-.3,0],curl:OUV}},'shout')}});
// a dead lighthouse in the open sea: from your shoulder straight up and away until you are a dot
S('phare',30.36,'mer','mer9',{dof:.22,vig:.12,cam:(u,l)=>{const k=ss(.10,.98,u),e=k*k*(3-2*k);return[[mix(1.5,19,e),mix(QY+1.5,36,e),mix(3.0,36,e)],[mix(.1,0,e),mix(QY+1.3,11.5,e),mix(.4,-8,e)],mix(30,25,e),mix(.06,-.10,e)]},
 go(t,l){P('toiB',{...stand(t),p:[.3,QY,.5],yaw:mix(.35,.1,ss(0,1,l)),head:[0,-.02,0]},l<.8?'puzzled':'worried');U.uFoam.value.set(0,-10.5,11.2,0);const z=60+VB*l*1.2;bateau(t,[4,0,z],.05,1);for(let i=0;i<7;i++){const a=t*.5+i*.9;PR('mo'+i,S_.mouette,[Math.sin(a)*(6+i),14+2.2*i,-10.5+Math.cos(a)*(6+i)],euler(a+H2,0,.35),1.3)}}});
// and his minute lasted ten years: days and nights over the rock, the jacket goes to rags, the beard comes down, the eyes find the lens
const AN=[30.36,31.02,31.62];
S('minute',LEN,'mer','mer9',{shQ:4,shC:[0,1.8,.4],dof:.75,vig:.18,cam:(u,l)=>{const k=ss(.52,.80,u);return[[mix(mix(-1.9,-.5,E(u/.55)),.34,k),mix(QY+1.05,QY+1.50,E(u)),mix(mix(3.0,2.5,u),1.96,k)],[mix(.15,.02,k),QY+mix(1.15,1.58,k),.45],mix(mix(28,32,u),38,k),mix(.10,-.02,E(u))]},
 go(t,l){const i=t<AN[1]?0:t<AN[2]?1:2,d=t*2.0,s=.5+.5*Math.cos(d*6.283*(i<2?1:.35)),n=i<2?ss(.25,.75,s):.0;setMood(i<2?moodMix('nuitM',i?'soir9':'mer9',n):MOOD.soir9);if(i<2){const a=d*6.283;U.uSun.value.set(Math.sin(a)*.8,.55,.45).normalize()}U.uFoam.value.set(0,-10.5,11.2,0);
  const c=[.05,QY,.45],bz={...stand(t),p:c,yaw:mix(-.35,-.05,ss(.45,.6,l/2.8))};if(i===0)P('toiB',{...bz,lean:.03},'worried');else if(i===1)P('toi5',{...bz,lean:.05,head:[-.25,0,0]},'cold');else{const q=ss(31.95,32.25,t);P('toi10',{...bz,head:[mix(-.45,-.06,q),mix(.12,-.02,q),0]},['calm','angry',ss(32.0,32.4,t)],{lx:mix(-.12,.0,q),lid:mix(.4,.10,q)})}
  if(i<2)rain(t,[0,QY+1.4,1],{n:Math.round(240*(1-n))+1,wind:[3,.6]})}});
// ================================================================ sounds: [second, name, loudness]
mus('drone',0,3.3,{f:46,db:3});cue(0,'rain',3,{end:T0});cue(T0,'rain',-6,{end:1.35});cue(1.35,'rain',2,{end:2.55});cue(0,'wind',0,{end:T0});cue(0,'riser',-3,{end:T0});cue(.12,'whooshmid',2);cue(T0,'boom',1);cue(T0,'heart',5);cue(.92,'heart',2);cue(1.32,'whip2',1);cue(1.60,'thunder',-1,{end:3.2});cue(1.62,'heart',2);cue(2.10,'whooshlong',4);cue(2.66,'glass',-14);
mus('warm',2.75,7.05,{prog:['F','C'],bpm:96,db:1});cue(2.70,'fire',-7,{end:13.2});cue(3.40,'whip2',0);cue(3.55,'pour',0);cue(4.30,'plate',-4);cue(4.64,'whip2',2);cue(4.74,'laughs',-3,{end:5.5});cue(5.54,'whip2',1);cue(5.98,'whooshmid',1);cue(6.35,'etoile',-4);
mus('drone',7.0,13.28,{f:44,db:3});cue(7.02,'whooshlong',2);cue(8.10,'heart',0);cue(8.52,'strain',-9);cue(8.60,'heart',1);cue(9.18,'boomfar',0);cue(9.25,'heart',2);cue(10.08,'whooshmid',2);cue(10.35,'whooshlong',1);[10.9,11.55,12.2,12.8].forEach((q,i)=>cue(q,'heart',i));cue(12.35,'riser',-4,{end:13.30});cue(13.29,'HIT',-5);cue(13.55,'gong',-3);
cue(14.28,'whip2',1);cue(EC,'thunder',4,{end:17});cue(EC,'boom',0);cue(14.3,'rain',0,{end:15.24});cue(14.86,'boomfar',0);cue(15.22,'whip2',2);[15.35,15.85,16.3].forEach(q=>cue(q,'heart',3));mus('drone',15.2,16.65,{f:41,db:5});cue(15.45,'riser',-1,{end:16.66});
cue(16.64,'whooshlong',4);cue(16.66,'splash',0);mus('warm',16.7,27.0,{prog:['F','C','Dm','Bb'],bpm:112,db:-2});cue(16.66,'engine',-7,{end:18.5});cue(16.7,'water',-5,{end:30.3});cue(17.4,'splash',-6);cue(18.0,'splash',-7);cue(18.54,'whip2',1);cue(18.85,'etoile',-8);cue(20.22,'whooshmid',2);cue(20.42,'whooshlong',1);cue(21.22,'snap',-3);cue(21.60,'whip2',1);cue(21.95,'bell',-4);
cue(22.98,'whooshmid',2);cue(23.90,'thud',2);cue(23.92,'splash',2);cue(24.15,'engine',0,{end:27.0});cue(24.3,'whooshlong',1);cue(25.40,'whip2',1);cue(25.9,'splash',-7);cue(26.6,'splash',-8);
mus('drone',27.0,30.4,{f:49,db:3});cue(27.02,'whip2',0);cue(27.1,'wind',4,{end:33.1});cue(27.5,'whooshlong',4);cue(29.0,'gong',-5);
cue(30.34,'boom',0);cue(30.36,'thunder',-3,{end:32});cue(30.40,'rain',2,{end:31.7});AN.forEach(q=>cue(q,'whooshmid',2));mus('drums',30.36,LEN,{bpm:132,db:0});cue(31.6,'riser',-2,{end:32.36});cue(32.34,'HIT',0);cue(32.36,'heart',4);cue(32.85,'heart',3);
