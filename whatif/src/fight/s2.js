// 3 the stone lantern comes and goes back.  4 on the roof, against the moon
import {W,A,U,F,THREE,GD,add,sub,mul,norm,mix,mixv,clamp,ss,rng,PI,E,K,out,at,act,mir,hero,guard,G,H,ATT,HITL,FIST,OPEN,SC,shot,cam,cr,fx,teaAt,gring,sring,tr,LAN,I,mat4,axis,euler,mm,mv,rays,star} from './core.js';
const lin=at;
// ---- lantern: grabbed at -1.0, leaves his hands at 0, meets the foot at TK, comes home at TB
const TK=.62,TB=1.06,GP=[-.1,0,5.2],KP=[-.05,1.42,.62],HP=[.0,2.12,4.35];
const carry=w=>{const a=w.gR,b=w.gL,c=mixv(a,b,.5),d=norm(sub(b,a));return[c,d]};
const lay=(w,c,R)=>mat4(w.lan,sub(c,mv(R,[0,1.05,0])),R);
SC.lan=(w,t)=>{const lift=ss(-1.55,-1.1,t),rip=t>-1.5;
  const hug=(y,z)=>({aL:{w:[-.25,y,z],f:[-.6,.1,.7],a:[0,1,0],curl:[.6,.6,.6,.6,.4],pole:[.9,-.3,-.2]},aR:{w:[-.25,y,z],f:[-.6,.1,.7],a:[0,1,0],curl:[.6,.6,.6,.6,.4],pole:[.9,-.3,-.2]}});
  const gx=GP[0],grab={...G.fight,hk:.66,lean:.95,yaw:-2.30,p:[GP[0]+.0,0,GP[2]+.2],...hug(-.35,.80)},over={...G.up,yaw:0,p:[gx,0,GP[2]],hk:.95,lean:-.38,...hug(.80,.30)},rel={...G.smash,hk:.80,lean:.72,p:[gx,0,GP[2]-.35],yaw:0,...hug(.02,.98)};
  const hitp={...G.fling,hk:.90,lean:-.55,p:[gx,0,GP[2]+.35],lL:[.30,0,0,.1],lR:[-.45,0,0,.1],head:[.35,-1.0,.2],aL:{w:[.75,.15,.35],f:[.6,.3,.5],a:[0,.9,-.1],curl:OPEN},aR:{w:[.80,.30,.20],f:[.6,.3,.5],a:[0,.9,-.1],curl:OPEN}};
  const L=t<TB?[[-2.3,{...G.fight,yaw:-.4,p:[gx,0,GP[2]]}],[-1.75,grab],[-1.52,{...grab,hk:.62}],[-.75,over],[-.22,{...over,lean:-.52}],[0,rel,'in'],[.30,{...rel,lean:.85}],[TB-.1,{...G.stand,p:[gx,0,GP[2]-.3],lean:.25,head:[0,.05,0]}]]:[[TB,{...G.stand,p:[gx,0,GP[2]-.3],lean:.25}],[TB+.16,hitp,'out'],[TB+.55,{...hitp,p:[gx,0,GP[2]+.8]}],[TB+.95,{...G.fight,hk:.72,lean:.5,p:[gx,0,GP[2]+.8]}]];
  guard(w,act(L,t,t<TB?ATT:HITL));
  const kk={...H.kick,p:[0,0,.05]},wd={...H.stand,hk:.86,lean:.1,twist:-.6,lL:[.02,0,0],lR:[-.30,.22,.9],p:[0,0,0],aR:{w:[.35,-.5,-.35],f:[.4,-.5,0],a:[0,.3,1],curl:FIST},head:[.5,-.05,0]};
  const hs=hero(w,{...act([[-1,{...H.stand,sip:1,head:[.55,.05,0]}],[.12,{...H.stand,sip:1,head:[.55,.05,0]}],[.30,{...H.stand,sip:0,head:[.55,-.05,0]}],[TK-.13,wd],[TK,kk,'in'],[TK+.12,{...kk,lR:[.96,1.05,-1.2,.0]},'out'],[TB+.35,{...kk,lR:[.94,.98,-1.2,0]}],[TB+.85,{...H.stand,head:[.55,.34,0]}]],t),cup:true},[{b:'legR',p:sub(KP,[.02,.04,.12]),pitch:-1.15,k:ss(TK-.05,TK,t)*(1-ss(TB+.25,TB+.6,t))}]);
  // where the lantern is
  if(t<-1.52)mat4(w.lan,LAN,I);else if(t<0){const[c,d]=carry(w),k=ss(-1.52,-.95,t),R=mm(axis([0,0,1],mix(0,1.5708,k)),I);lay(w,mixv(add(LAN,[0,1.05,0]),c,ss(-1.52,-1.2,t)),R);w.lanC=c}
  else if(t<TK){const u=t/TK,c=mixv(HP,add(KP,[0,.0,.34]),u);c[1]+=.45*Math.sin(u*PI);lay(w,c,mm(axis([1,0,0],-9.4*u),axis([0,0,1],1.5708*(1-u)+PI*2*u*0)));w.lanC=c}
  else if(t<TB){const u=(t-TK)/(TB-TK),c=mixv(add(KP,[0,0,.34]),[gx,2.52,4.05],u);c[1]+=.25*Math.sin(u*PI);lay(w,c,axis([1,0,0],-9.4+13*u));w.lanC=c}else w.lan.visible=false;
  cr(0,0,.1,1.9);if(t>-1.5)cr(1,LAN[0],LAN[2],1.1*out((t+1.5)*12));if(t>TK)cr(2,0,0,.7);
  fx(w,t,[{k:'plate',t:-1.5,p:LAN,n:34,v:1.5,up:3.4,s:.085,r0:.4,life:2.4,seed:51},{k:'puff',t:-1.5,p:LAN,n:36,r:1.1,r0:.3,s:.14,life:.9,seed:52},{k:'puff',t:0,p:[gx,0,GP[2]-.8],n:26,r:1.0,s:.14,life:.8,seed:53},{k:'puff',t:TK,p:KP,n:34,r:.9,r0:.2,s:.10,h:.6,d:[0,.2,1.4],life:.5,seed:54},{k:'plate',t:TK,p:add(KP,[0,0,.3]),n:16,v:1.6,up:2.0,d:[0,.5,2],s:.05,r0:.2,life:1.5,seed:55},
    {k:'plate',t:TB,p:[gx,2.5,4.2],n:90,v:3.2,up:3.6,d:[0,.2,-1.6],s:.14,r0:.3,life:2.5,seed:56},{k:'puff',t:TB,p:[gx,2.4,4.2],n:60,r:1.6,r0:.3,s:.18,h:.9,d:[0,.1,-1.0],life:.8,seed:57},{k:'shard',t:TB,p:[gx,2.5,4.2],n:50,v:3.4,up:4,s:.03,r0:.2,life:1.5,seed:58}])};
shot('rip',20,{size:'medium low',sc:'lan',m:lin(-1.78,-1.18),face:'calm',whip:1,cam:cam([4.3,.75,3.4],[4.0,.95,3.1],[.55,1.15,6.0],[.40,1.55,5.8],23,24,.06,-.04),shakeT:-1.5,shakeK:1.8,snd:[['growl',0,-6],['ripstone',9,0]]});
shot('overhead',13,{size:'low wide',sc:'lan',m:lin(-1.10,-.24),face:'bored',cam:cam([.95,.55,-1.55],[.75,.70,-1.35],[.0,2.0,4.0],[0,2.15,4.0],27,30,-.03,.05),lines:u=>u>.7?2:0,snd:[['rise',0,-8]]});
shot('throw',7,{size:'low front',sc:'lan',m:lin(-.12,.06),face:'bored',cam:cam([1.6,.9,1.3],[1.4,.95,1.2],[-.1,2.35,4.6],[-.1,2.25,4.3],21,22,-.05,.06),shakeC:.7,snd:[['bigwhoosh',1,-2]]});
shot('spin',10,{size:'on the weapon',sc:'lan',m:lin(.12,.46),face:'bored',smear:[0,.7],cam:(w,u)=>{const c=w.lanC;W.setCam(w,[c[0]+3.6-.4*u,c[1]-.25,c[2]-.35],[c[0],c[1],c[2]-.35],26,.08-.12*u)},lines:1,snd:[['spin',0,-4]]});
shot('last sip',11,{size:'medium side',sc:'lan',m:lin(.12,TK-.05),face:u=>u<.45?'sip':'angry',cam:cam([3.0,1.0,.75],[2.7,.95,.65],[0,1.15,.45],[0,1.10,.35],27,29,.02,-.04),snd:[['swish',7,-6]]});
shot('kick',4,{size:'side',sc:'lan',m:()=>TK+.0005,face:'angry',imp:{at:()=>add(KP,[0,.02,.10]),g:'lan',r:130},cam:cam([3.7,1.0,.9],[3.7,1.0,.9],[0,1.20,.55],[0,1.20,.55],25),snd:[['hitbig',0,-1]]});
shot('kick slow',9,{size:'side slow',sc:'lan',m:(u,k)=>TK+.001+k/24*.34,face:'angry',shake:1.6,wash:.3,burst:()=>add(KP,[0,.02,.10]),cam:cam([3.7,1.0,.9],[3.9,.95,1.1],[0,1.20,.55],[0,1.25,.85],25,25,0,.04),post:(w,c,t,u,k)=>sring(w,c,add(KP,[0,.1,.4]),k/8)});
shot('home',6,{size:'over shoulder',sc:'lan',m:lin(TK+.15,TB-.02),face:'angry',cam:cam([1.15,1.15,-1.6],[1.0,1.2,-1.4],[0,1.7,3.5],[0,1.9,4.0],25,28,.04,0),lines:2,shakeC:.4,snd:[['bigwhoosh',0,-4]]});
shot('face',4,{size:'close side',sc:'lan',m:()=>TB+.002,face:'angry',imp:{at:()=>[-.1,2.45,4.15],r:170},cam:cam([3.4,1.7,3.3],[3.4,1.7,3.3],[-.1,2.05,4.7],[-.1,2.05,4.7],25),snd:[['crash',0,0]]});
shot('face slow',14,{size:'medium low',sc:'lan',m:(u,k)=>TB+.004+k/24*.62,face:'angry',shake:2,wash:.3,burst:()=>[-.1,2.45,4.15],br:170,cam:cam([3.4,1.7,3.3],[3.5,1.35,3.0],[-.1,2.05,4.7],[-.1,2.0,5.0],25,24,0,-.06)});
shot('not a drop',22,{size:'medium',sc:'lan',m:(u)=>mix(TB+.30,TB+1.05,u),face:u=>u<.45?'worried':'pleased',cam:cam([1.55,1.42,1.55],[1.2,1.55,1.25],[.03,1.16,.12],[.05,1.20,.12],31,36,.03,-.02),snd:[['cupting',11,-8]]});
// ---- the uppercut that sends him to the roof: contact at 0
const UB=[.0,1.06,.62];
const hR=(t)=>t;
SC.upper=(w,t)=>{const p0=[0,0,2.35];const wd={...G.wind,hk:.62,lean:.62,twist:-1.1,p:[0,0,2.55],aR:{w:[.40,-.72,-.45],f:[.1,-.2,1],a:[-.2,.9,.2],curl:FIST,pole:[.6,-.1,-1]}},up={...G.punch,hk:.96,lean:.02,twist:.9,p:[0,0,2.0],aR:{w:[-.32,.62,.72],f:[-.2,.95,.35],a:[0,.1,-1],curl:FIST,pole:[.7,-.6,.2]},head:[0,-.35,0]};
  guard(w,act([[-1.2,{...G.punch,p:[0,0,4.8],lean:.6}],[-.55,{...wd,p:[0,0,3.0]}],[-.14,wd],[0,{...wd,p:[0,0,2.30],twist:.2,hk:.78,lean:.45},'in'],[.09,up,'out'],[.6,up]],t,{chest:0,arm:0}),[{b:'armR',tip:add(UB,[0,-.05+(t>0?Math.min(2.2,9*t):0),.10]),f:[0,.9,-.45],a:[0,.4,.9],k:t<0?ss(-.07,0,t):1-ss(.02,.09,t)}]);
  const q=Math.max(0,t),y=q>0?15*q:0;const bl={...H.guard,hk:.86,p:[0,0,.05],aR:{w:[-.35,-.55,.62],f:[-.7,-.2,.5],a:[0,1,.4],curl:OPEN,pole:[.6,-.5,-.3]},hold:[.16,1.12,.24]};
  hero(w,{...act([[-1.2,{...H.stand,head:[.5,.3,0]}],[-.35,{...H.stand,head:[.5,.3,0]}],[-.12,bl,'out'],[0,bl],[.12,{...H.fly,cup:true,hk:.80,lean:.30,lL:[.10,.20,.6],lR:[-.10,.05,.9],aR:bl.aR}],[.6,{...H.fly,hk:.85,lean:.3,lL:[.1,.2,.6],lR:[-.1,.05,.9],aR:bl.aR}]],t),cup:true,y,hold:bl.hold});
  cr(0,0,.1,1.9);if(t>-.05)cr(1,0,1.2,1.5*out((t+.05)*20));
  fx(w,t,[{k:'puff',t:-.02,p:[0,0,.4],n:90,r:2.0,r0:.4,s:.17,h:.5,life:1,seed:61},{k:'plate',t:-.02,p:[0,.02,.6],n:70,v:1.9,up:6.0,s:.10,r0:.8,life:2,seed:62},{k:'puff',t:.0,p:[0,.8,.3],n:50,r:.5,r0:.2,s:.13,h:2.4,d:[0,3.2,0],life:.7,seed:63}])};
shot('surprise',10,{size:'medium side',sc:'upper',m:lin(-.62,-.10),face:u=>u<.5?'pleased':'wow',cam:cam([3.6,.85,.9],[3.3,.75,.95],[0,1.25,1.2],[0,1.10,1.0],24,26,.03,-.03),shakeC:.4,lines:u=>u>.6?1:0,snd:[['bigwhoosh',2,-3]]});
shot('uppercut',4,{size:'side',sc:'upper',m:()=>.001,face:'wow',imp:{at:()=>UB,r:150},cam:cam([3.9,.8,1.1],[3.9,.8,1.1],[0,1.40,1.1],[0,1.40,1.1],24),snd:[['hitbig',0,0]]});
shot('launched',10,{size:'low wide',sc:'upper',m:(u,k)=>.004+k/24*.62,face:'wow',shake:1.6,wash:.3,burst:()=>UB,cam:(w,u)=>W.setCam(w,[4.1,.6,1.0+.3*u],[0,1.5+2.6*K(u),.9],23,-.05),snd:[['whooshup',0,-2]]});
// ---- the roof. ridge along z at x=-17, height 8.05+; he keeps to the slope that faces the lens
const RX=-16.35,RY=7.98,rz0=-4.6;
const cap=(z)=>[RX,RY,z];
const V=3.6,TLh=0,TLg=.75;// he lands at 0, the giant at .75, then both run along the ridge towards -z
const RT=[1.66,1.98,2.30,2.60,2.90,3.18,3.40,3.60];const TX=3.30;
SC.roof=(w,t)=>{const run0=1.25,zh=t<run0?1.2:1.2-(t-run0)*V,zg=t<run0?4.4:4.4-(t-run0)*V-.35*ss(run0,run0+.5,t);w.zh=zh;w.zg=zg;
  const R=axis([0,1,0],0);
  // hero: falls in, one foot, one knee; then runs backwards-facing? no: side by side along the ridge
  let ph={...H.crouch,hk:.60,yaw:0,p:cap(zh),head:[.9,-.05,0]};const land=act([[-.5,{...H.fly,hk:.9,p:add(cap(zh),[0,3.4,0]),lean:.1,yaw:.4}],[0,{...H.crouch,hk:.62,yaw:.2,p:cap(zh)},'in'],[.16,{...H.crouch,hk:.52,yaw:.2,p:cap(zh)},'out'],[.75,{...H.guard,yaw:.1,p:cap(zh)}],[run0,{...H.guard,yaw:0,p:cap(zh)}]],t,{});
  const clash=RT.map(T=>t-T),near=RT.reduce((m,T)=>Math.abs(t-T)<Math.abs(t-m)?T:m,RT[0]),dn=t-near,ix=RT.indexOf(near);
  if(t<run0)hero(w,{...land,cup:true},[]);else{const phs=(t-run0)*3.0,r=A.run(phs,{});// runs to -z while looking back at him
    const pu=ss(.10,.0,Math.abs(dn));const base={...r,cup:true,yaw:PI-.95,p:cap(zh),lean:.18,head:[1.0,-.05,0],hk:r.hk-.02};hero(w,base,[{b:'armR',tip:[RX+.05,RY+1.42+.18*Math.sin(ix*2.1),mix(zh,zg,.40)],f:[0,.1,1],a:[0,1,0],k:pu,curl:FIST,pole:[-.4,-.8,0]}])}
  const gp=t<TLg+.02?act([[TLg-.55,{...G.up,p:add(cap(zg),[0,3.8,0]),lL:[.4,.3,-.2,.1],lR:[.1,.2,.3,.1]}],[TLg,{...G.fight,hk:.78,p:cap(zg)},'in']],t,{}):t<run0?act([[TLg,{...G.fight,hk:.78,p:cap(zg)}],[TLg+.12,{...G.fight,hk:.58,lean:.75,p:cap(zg)},'out'],[run0,{...G.fight,hk:.80,p:cap(zg)}]],t,{}):null;
  if(gp)guard(w,gp);else{const r=A.run((t-run0)*2.1,{});const s=ix%2?'armL':'armR',pu=ss(.12,0,Math.abs(dn));guard(w,{...r,p:cap(zg),lean:.44,twist:r.twist*.5+(s==='armR'?.6:-.6)*pu,head:[0,.05,0]},[{b:s,tip:[RX+.05,RY+1.42+.18*Math.sin(ix*2.1),mix(zh,zg,.40)],f:[0,-.2,-1],a:[0,1,0],k:pu}])}
  w.cl=dn>=0&&dn<.12?[RX+.05,RY+1.42+.18*Math.sin(ix*2.1),mix(zh,zg,.40),dn,ix]:null;
  const L=[{k:'puff',t:0,p:cap(1.2),n:40,r:1.1,r0:.2,s:.12,life:.8,seed:71,fl:RY},{k:'puff',t:TLg,p:cap(4.4),n:80,r:2.2,r0:.4,s:.20,h:.5,life:1.0,seed:72},{k:'plate',t:TLg,p:cap(4.4),n:44,v:2.4,up:4.4,s:.13,r0:.6,life:2,seed:73,fl:RY-1}];
  if(t>run0)for(let j=0;j<5;j++){const k=Math.floor((t-run0)*4.2)-j;if(k<0)break;const t0=run0+k/4.2,z=4.4-(t0-run0)*V;L.push({k:'puff',t:t0,p:cap(z),n:22,r:.9,s:.17,d:[0,.4,1.4],life:.8,seed:80+k});L.push({k:'plate',t:t0,p:cap(z),n:12,v:1.6,up:3.2,d:[0,.3,2.2],s:.11,r0:.4,life:1.2,seed:120+k,fl:RY-2})}
  fx(w,t,L)};
const RSH=[-15,7,-1];
shot('roof land',12,{size:'wide low',sc:'roof',m:lin(-.22,.28),mood:'dusk',face:'angry',sh:RSH,cam:cam([-9.6,7.7,-1.6],[-10.2,8.0,-1.0],[RX,9.2,1.2],[RX,9.0,1.3],27,29,.05,.0),shakeT:0,snd:[['landsoft',5,-4]]});
shot('roof giant',18,{size:'wide low',sc:'roof',m:lin(TLg-.28,TLg+.42),face:'bored',sh:RSH,cam:cam([-9.4,7.5,.2],[-9.8,7.8,.4],[RX,9.9,3.2],[RX,9.5,3.0],23,23,-.04,.03),shakeT:TLg,shakeK:3,snd:[['landbig',7,0]]});
shot('roof run',44,{size:'wide tracking',sc:'roof',m:lin(1.25,3.04),face:'angry',sh:RSH,gh:[2,.012],cam:(w,u)=>{const z=mix(w.zh,w.zg,.45);W.setCam(w,[-7.4,8.7-.3*u,z-.4+.8*u],[RX,9.25,z],30+2*u,.03-.05*u)},shakeC:.35,lines:1,post:(w,c,t,u,k)=>{if(w.cl){const[x,y]=W.project(w,w.cl);star(w,c,x,y,110-500*w.cl[3],31+w.cl[4]);sring(w,c,w.cl,w.cl[3]/.12,.55)}},snd:[['hitmid',10,-3],['hitmid',18,-2],['hitmid',25,-2],['hitmid',32,-1],['hitmid',40,0]]});
shot('roof close',16,{size:'close tracking',sc:'roof',m:lin(3.06,3.70),face:'angry',sh:RSH,gh:[2,.012],smear:[0,.55],cam:(w,u)=>{const z=w.zh;W.setCam(w,[RX+3.6-.3*u,9.0,z-.75+.5*u],[RX,9.55,z+1.0],23,-.06+.1*u)},shakeC:.6,post:(w,c,t,u,k)=>{if(w.cl){const[x,y]=W.project(w,w.cl);star(w,c,x,y,170-700*w.cl[3],41+w.cl[4]);sring(w,c,w.cl,w.cl[3]/.12)}},snd:[['hitmid',3,0],['hitmid',8,1],['hitmid',13,2]]});
