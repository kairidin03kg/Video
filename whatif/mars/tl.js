// Таймлайн и процедурный риг (основа — what-if-kit). Все времена — по озвучке.
const V=(...a)=>a,add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,s)=>a.map(x=>x*s),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),len=a=>Math.hypot(...a),nor=a=>mul(a,1/(len(a)||1));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix=(a,b,t)=>Array.isArray(a)?a.map((x,i)=>x+(b[i]-x)*t):a+(b-a)*t;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);},ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
// two-bone IK: knee/elbow bends toward pole
function ik(a,c,l1,l2,pole){let d=sub(c,a),L=len(d);const m=l1+l2-1e-3;if(L>m){d=mul(d,m/L);c=add(a,d);L=m;}const dir=mul(d,1/L),x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(l1*l1-x*x,0));
  const pp=nor(sub(pole,mul(dir,dot(pole,dir))));return add(add(a,mul(dir,x)),mul(pp,h));}
const rotAx=(v,k,a)=>{const c=Math.cos(a),s=Math.sin(a);return add(add(mul(v,c),mul(cross(k,v),s)),mul(k,dot(k,v)*(1-c)));};
// pose(o): root = pelvis pos, yaw (0 = facing +x), pitch (+ lean forward), hp/hy head pitch/yaw, feet/hands world targets
function pose(o){const F0=[Math.cos(o.yaw),0,Math.sin(o.yaw)],S=nor(cross([0,1,0],F0)),U0=[0,1,0];
  const U=rotAx(U0,S,o.pitch),F=rotAx(F0,S,o.pitch);const pel=o.root,ch=add(pel,mul(U,.31)),nk=add(ch,mul(U,.15));
  let hU=rotAx(U,S,(o.hp||0)),hF=rotAx(F,S,(o.hp||0));hU=rotAx(hU,[0,1,0],o.hy||0);hF=rotAx(hF,[0,1,0],o.hy||0);const hd=add(nk,mul(hU,.23));
  const shL=add(add(ch,mul(S,.20)),mul(U,-.02)),shR=add(add(ch,mul(S,-.20)),mul(U,-.02)),hpL=add(add(pel,mul(S,.095)),mul(U,-.05)),hpR=add(add(pel,mul(S,-.095)),mul(U,-.05));
  const fL=o.fL,fR=o.fR,knL=ik(hpL,fL,.39,.38,add(F,mul(S,.15))),knR=ik(hpR,fR,.39,.38,add(F,mul(S,-.15)));
  const hL=o.hL,hR=o.hR,elL=ik(shL,hL,.26,.25,add(add(mul(F,-.6),mul(S,.5)),[0,-.3,0])),elR=ik(shR,hR,.26,.25,add(add(mul(F,-.6),mul(S,-.5)),[0,-.3,0]));
  const J=[[...pel,.14],[...ch,.15],[...nk,.06],[...hd,.2],[...shL,.075],[...elL,.062],[...hL,.055],[...shR,.075],[...elR,.062],[...hR,.055],[...hpL,.09],[...knL,.078],[...fL,.068],[...hpR,.09],[...knR,.078],[...fR,.068]];
  return {J,bF:F,bU:U,hF,hU,gF:F0,S};}
// standing helper: feet under hips, hands at sides
function stand(x,z,yaw,o={}){const F=[Math.cos(yaw),0,Math.sin(yaw)],S=nor(cross([0,1,0],F)),y=o.y??.0,dip=o.dip||0,gy=o.gy??.05;
  const root=[x,gy+.80-dip+y,z],fy=gy+.075+y*.92,fL=o.fL||add([x,fy,z],mul(S,.12)),fR=o.fR||add([x,fy,z],mul(S,-.12));
  const sw=o.sw||0,ar=o.ar||0,ch=root[1]+.31;
  const hL=o.hL||add(add([x,ch-.46+ar*.5,z],mul(S,.27+ar*.25)),mul(F,.05+sw)),hR=o.hR||add(add([x,ch-.46+ar*.5,z],mul(S,-.27-ar*.25)),mul(F,.05-sw));
  return pose({root,yaw,pitch:o.pitch||0,hp:o.hp||0,hy:o.hy||0,fL,fR,hL,hR});}
// ---- «Et si tu te réveillais sur Mars ?» — времена из vo.js (голос задаёт часы)
export const DURATION=54.6;
export const CUTS=[6.7,12.3,20.2,27.8,35.1,40.2,46.2];
const Gm=3.71,SUN0=nor([.62,.50,.42]),SUNE=nor([-.42,.075,-1]),PHO=nor([-1.05,.55,-1.]);
function sit(x,z,yaw,o={}){const F=[Math.cos(yaw),0,Math.sin(yaw)],S=nor(cross([0,1,0],F)),at=(f,s,y)=>[x+F[0]*f+S[0]*s,y,z+F[2]*f+S[2]*s];
  return pose({root:[x,.20,z],yaw,pitch:o.pitch??-.12,hp:o.hp||0,hy:o.hy||0,fL:at(.70,.13,.12),fR:at(.66,-.15,.12),hL:o.hL||at(-.18,.30,.07),hR:o.hR||at(-.18,-.30,.07)});}
function walkAt(t,t0,x0,v,z=0){const s=Math.max(0,t-t0),x=x0+v*s,ph=s*2.6*Math.PI,a=Math.sin(ph),b=Math.cos(ph);const gy=.05,st=.22;
  const fL=[x+st*a,gy+.075+Math.max(0,b)*.10,z+.12],fR=[x-st*a,gy+.075+Math.max(0,-b)*.10,z-.12];return {x,fL,fR,y:.035*Math.abs(b),sw:.16*a,ph};}
export function state(t){
  const S={cam:{},props:[[0,0,0,0],[0,0,0,0],[0,0,0,0]],du:[],fp:[],blink:0,eyeW:1,mouth:0,squash:0,labels:[],sun:SUN0,ev:0};
  const bl=(t%3.7)>3.55?1:0;S.blink=bl;const puffs=[],prints=[];
  const talk=(a,b)=>t>a&&t<b?(Math.sin(t*19)>0?1:0):0;
  if(t<CUTS[0]){                                   // A: просыпается на спине, садится, смотрит на Фобос
    const k=ease(ss(.55,2.15,t)),x=0,z=0,pitch=mix(-1.48,-.12,k);
    const fL=[x+.72,.12,z-.13],fR=[x+.66,.12,z+.15],hL=mix([x-.05,.08,z-.30],[x-.18,.07,z-.30],k),hR=mix([x-.05,.08,z+.30],[x-.18,.07,z+.30],k);
    const up=ss(2.75,3.4,t);
    const P=pose({root:[x,.20,z],yaw:0,pitch,hp:mix(mix(0,-.25,ss(1.9,2.5,t)),-.75,up),hy:mix(.35*Math.sin(Math.min(t,1.2)*5.2)*(1-ss(.9,1.3,t)),2.2,up),fL,fR,hL,hR});
    Object.assign(S,P);S.eyeW=t<.6?.2+t:1+.3*ss(3.,3.4,t);S.blink=t<.25?1:t<.35?.5:(t>.62&&t<.72)?1:bl;S.mouth=t>2.3&&t<2.8?1:t>5.9?1:0;
    const kk=ease(ss(.75,2.45,t));const m1=[-.52,1.12,.02],m2=[.55,1.75,1.75],m3=[1.95,.75,2.15];const dr=[.10*t,.08*Math.sin(t*1.3),.07*t];
    const c1={pos:add(add(add(mul(m1,(1-kk)**2),mul(m2,2*kk*(1-kk))),mul(m3,kk*kk)),mul(dr,1-kk)),at:mix([-.74,.24,0],[.2,.62,0],kk),fov:mix(34,40,kk)};
    const kp=ease(ss(2.7,4.6,t)),c2={pos:add([1.25,.55,1.35],[.15*(t-2.7),.05*(t-2.7),0]),at:add([0,.75,0],mul(PHO,mix(2.,5.,kp))),fov:44};
    S.cam={pos:mix(c1.pos,c2.pos,kp),at:mix(c1.at,c2.at,kp),fov:mix(c1.fov,c2.fov,kp)};
    S.labels.push({k:'title',a:ss(.3,.6,t)*(1-ss(2.45,2.8,t))});
    S.labels.push({k:'sky',txt:'PHOBOS',dir:PHO,a:ss(5.9,6.15,t)});
  } else if(t<CUTS[1]){                            // B: весы 70 → 27 кг (время примера + 4,18 с)
    const tb=t-4.18,x=3,z=0,yaw=Math.PI/2;S.props[0]=[x,.05,z,1];
    const lookDown=ss(5.05,5.45,tb),h0=2.95,h1=3.75,k=cl((tb-h0)/(h1-h0)),zz=mix(-.5,0,ease(k)),hy=tb>h0&&tb<h1?.35*4*k*(1-k):0;
    const ld=tb>h1?.13*Math.exp(-(tb-h1)*5)*Math.sin(Math.min((tb-h1)*10,3.14)):0,wob=tb>h1?Math.exp(-(tb-h1)*1.8):0;
    const bz=[7.3,7.75].map(b=>{const q=(tb-b)/.42;return q>0&&q<1?.16*4*q*(1-q):0;}).reduce((a,b)=>a+b,0),look=.6*Math.sin((tb-3.9)*3.4)*ss(3.9,4.2,tb)*(1-ss(4.9,5.2,tb));
    const P=stand(x,zz,yaw,{hy:look,gy:.05+.07*ss(h0+.3*(h1-h0),h0+.7*(h1-h0),tb),y:hy+bz,hp:mix(-.05,.55,lookDown),dip:ld+.02*Math.sin(tb*2.1),ar:tb>h0?.5*ss(h0,h0+.25,tb)*(1-ss(h1+.2,h1+1.,tb))+.15*wob*Math.sin((tb-h1)*9)+.7*ss(7.05,7.25,tb):0});Object.assign(S,P);
    S.eyeW=1+.4*ss(6.9,7.1,tb);S.mouth=tb>6.95?1:0;
    if(tb<5.6){const kb=ease((tb-2.52)/3.1),ko=ease(ss(4.3,5.6,tb));S.cam={pos:add(mix([3.6,1.0,3.5],[3.35,.92,2.85],kb),[-.75*ko,.12*ko,-.30*ko]),at:[3,.88+hy*.65+.24*ko,0],fov:38};}
    else if(tb<7.05){const k2=ease((tb-5.6)/1.45);S.cam={pos:mix([3.22,.80,1.05],[2.95,.58,.72],k2),at:[3,.06,.12],fov:mix(42,38,k2)};}
    else{const k3=ease(ss(7.45,8.1,tb));S.cam={pos:mix([2.95,.58,.72],[4.1,1.0,2.6],k3),at:mix([3,.06,.12],[3,.9+bz*.6,0],k3),fov:40};}
    const kg=bz>.01?27:tb<6.1?70:tb>7.0?27:Math.round(mix(70,27,ease((tb-6.1)/.9)));S.labels.push({k:'scale',v:kg,at:[x,.125,z+.135],a:(tb>7.45?1-ss(7.45,7.7,tb):1)});
    if(tb>7.1)S.labels.push({k:'card',txt:'70 KG SUR TERRE  →  27 KG SUR MARS',a:ss(7.1,7.4,tb)});
  } else if(t<CUTS[2]){                            // C: прыжок 1,30 м (Марс: g = 3,71)
    const x=10.0,z=0;S.props[1]=[x+1.0,.03,-1.0,1];
    const tc=16.95,tj=17.45,H=1.3,v=Math.sqrt(2*Gm*H),tl=tj+2*v/Gm;
    let y=0,dip=0,ar=0,hp=-.1,tuck=0;
    if(t<tj){dip=.30*ss(tc,tj-.08,t);ar=-.4*ss(tc,tj-.1,t)+.12*Math.sin(t*2.3)*(1-ss(16.5,16.9,t));}
    else if(t<tl){const s=t-tj;y=v*s-.5*Gm*s*s;ar=1.1*ss(0,.25,s);hp=-.35*ss(0,.6,s);tuck=ss(.15,.5,s)*.25*(1-ss(.9,1.3,s));}
    else{const s=t-tl;dip=.30*Math.exp(-s*4)*Math.sin(Math.min(s*6,3.14));ar=.6*Math.exp(-s*2);}
    const gy=.05,fL=[x+.02,gy+.075+y+tuck*.9,.12],fR=[x+.02,gy+.075+y+tuck*.9,-.12],ch=gy+.80-dip+y+.31;
    const hL=t<tj?[x-.25*ss(tc,tj,t),ch-.48+.05,.27]:[x+.05,ch+.35*ar,.32],hR=t<tj?[x-.25*ss(tc,tj,t),ch-.48+.05,-.27]:[x+.05,ch+.35*ar,-.32];
    const look=t<16.4?-.9*ss(14.9,15.4,t)*(1-ss(15.9,16.3,t)):0;
    const P=stand(x,z,0,{y:y+tuck*.25,dip,fL,fR,hL,hR,pitch:.25*ss(tc,tj-.1,t)*(1-ss(tj-.1,tj+.1,t)),hp,hy:look,gy});Object.assign(S,P);S.eyeW=t>tj?1.4:1;S.mouth=t>tj+.2?1:talk(12.4,12.0);
    const C0={pos:add(mix(mix([8.6,.75,4.0],[8.4,.55,3.2],ease(ss(12.3,17.4,t))),[8.6,1.05,3.6],ease(ss(17.5,18.4,t))),[1.2*ease(ss(18.6,20.2,t)),.2*ss(18.6,20.2,t),-.9*ease(ss(18.6,20.2,t))]),at:add(mix([10.2,.95,-.2],[10.4,1.7,-.4],ease(ss(17.5,18.4,t))),[0,0,0]),fov:mix(42,46,ss(17.5,18.5,t))};S.cam=C0;
    if(t>tl)puffs.push([tl,x,0,10]);if(t>tj)puffs.push([tj,x,0,8]);prints.push([x+.02,.12,0],[x+.02,-.12,0]);
    S.labels.push({k:'pole',at:[x+1.0,0,-1.0],y,a:ss(15.9,16.2,t)});
    S.labels.push({k:'card',txt:'GRAVITÉ : 38 % DE CELLE DE LA TERRE',a:ss(12.7,13.0,t)*(1-ss(16.6,16.9,t))});
  } else if(t<CUTS[4]){                            // D/E: холод, потом воздух (крупно у шлема)
    const x=13.2,z=0,yaw=Math.PI/2;const shv=t<27.8?(.012+.01*ss(25.9,26.3,t))*Math.sin(t*47):0;
    let o={hp:.05,hy:0};
    if(t<27.8){const F=[0,0,1],Sd=[1,0,0],ch=.05+.80+.31;const hug=ss(20.5,21.1,t);
      const hL=mix(add(add([x,ch-.46,z],mul(Sd,.27)),mul(F,.05)),add(add([x,ch-.04,z],mul(Sd,-.13)),mul(F,.16)),hug),hR=mix(add(add([x,ch-.46,z],mul(Sd,-.27)),mul(F,.05)),add(add([x,ch-.07,z],mul(Sd,.13)),mul(F,.19)),hug);
      o={hL:add(hL,[shv,0,0]),hR:add(hR,[-shv,0,0]),dip:.05*hug,hp:.12*hug+.05*Math.sin(t*1.7),hy:.15*Math.sin(t*.9)};}
    else{const tap=ss(28.15,28.4,t)*(1-ss(29.3,29.7,t)),ch=.05+.80+.31;const hR=mix(add([x,ch-.46,z],[-.27,0,.05]),[x-.17,ch+.22,z+.18],tap);o={hR,hp:-.05,hy:.25*Math.sin((t-27.8)*.8)};}
    const P=stand(x+shv,z,yaw,o);Object.assign(S,P);
    S.mouth=t<27.8?(t>20.6?(Math.sin(t*30)>0?1:0)*.6:0):(t>31.7&&t<32.7?1:0);S.eyeW=t>25.95&&t<27.8?1.35:t>28.2&&t<30.4?1.25:1;
    if(t<27.8){const kd=ease(ss(20.2,23.8,t)),k2=ease(ss(23.9,26.2,t));S.cam={pos:mix(mix([x+1.8,1.2,z+4.2],[x+.9,1.25,z+2.5],kd),[x-1.1,1.0,z+2.3],k2),at:[x,1.05,z],fov:38};}
    else{const kc=ease(ss(27.8,34.8,t));S.cam={pos:mix([x+.55,1.58,z+1.05],[x+.15,1.5,z+.8],kc),at:[x,1.46,z],fov:34};}
    if(t<27.8){for(let i=0;i<14;i++){const ph=((t*.55+i*.137)%1),yy=.15+((i*37)%10)/10*1.6;S.du.push([x-3+ph*6,yy,z-1.2+((i*53)%10)/10*2.6,.012+.008*(i%3)]);}
      const big=t>25.97;S.labels.push({k:'temp',txt:big?'−153 °C':'−63 °C',at:[x+.55,1.55,z],big,a:ss(22.09,22.3,t)});
      if(t>24.3)S.labels.push({k:'card',txt:'PRÈS DES PÔLES',a:ss(24.3,24.6,t)});
      else S.labels.push({k:'card',txt:'TEMPÉRATURE MOYENNE',a:ss(22.0,22.3,t)});}
    else{S.labels.push({k:'co2',a:ss(31.73,31.95,t),t});if(t<31.6)S.labels.push({k:'card',txt:'SANS CASQUE : IMPOSSIBLE DE RESPIRER',a:ss(28.4,28.7,t)*(1-ss(31.4,31.6,t))});}
  } else if(t<CUTS[5]){                            // F: идёт по Марсу, сутки 24 ч 37 мин
    const W=walkAt(t,35.1,14.6,.95);const P=stand(W.x,0,0,{y:W.y,fL:W.fL,fR:W.fR,sw:W.sw,pitch:.08,hp:-.05,hy:.2*Math.sin(t*.7)});Object.assign(S,P);S.mouth=0;
    const cx=W.x;S.cam={pos:[cx+1.5,1.0,mix(3.9,3.2,ss(35.1,40.2,t))],at:[cx+.6,1.32,0],fov:40};
    for(let k=0;k<12;k++){const px=14.6+k*.47;if(px<W.x-.1)prints.push([px+.1,(k%2?.12:-.12),0]);}
    S.labels.push({k:'clock',h:t>36.3?24:0,m:t>37.37?37:0,a:ss(36.2,36.45,t)});
    if(t>38.5)S.labels.push({k:'card',txt:'SUR TERRE : 24 H',a:ss(38.5,38.8,t)});
  } else if(t<CUTS[6]){                            // G: Олимп — 22 км
    const W=walkAt(t,40.2,19.4,.95*(1-ss(40.2,40.9,t)));const xs=19.4+.4;const turn=ease(ss(40.4,41.2,t));
    const P=stand(xs,0,mix(0,-Math.PI/2,turn),{hp:-.25*ss(41.,41.6,t),ar:.0,hy:0,sw:0});Object.assign(S,P);S.mouth=t>44.6&&t<45.4?1:0;S.eyeW=t>42.1?1.3:1;
    const kg=ease(ss(40.2,46.2,t));S.cam={pos:[xs+mix(.7,.5,kg),mix(.8,1.0,kg),mix(3.0,3.6,kg)],at:mix([xs,1.2,-3],[33,8.5,-62],ease(ss(40.3,41.6,t))),fov:mix(46,42,kg)};
    S.labels.push({k:'peak',at:[34,18.6,-62],a:ss(42.11,42.35,t)});
    if(t>44.27)S.labels.push({k:'card',txt:'≈ 3 × L\u2019EVEREST (8,8 KM)',a:ss(44.27,44.55,t)});
  } else {                                         // H: синий закат, сидит и смотрит
    const x=20.6,z=-.3,e=ease(ss(46.3,48.7,t));S.ev=e;S.sun=nor(mix(SUN0,SUNE,e));
    const P=sit(x,z,-Math.PI/2,{hp:-.15,hy:.1*Math.sin(t*.6)});Object.assign(S,P);S.mouth=0;S.eyeW=1.1+.2*ss(48.7,49.1,t);
    const kh=ease(ss(46.2,54.6,t));S.cam={pos:[x+mix(1.4,2.2,kh),mix(.55,.9,kh),z+mix(1.6,3.0,kh)],at:[x-mix(1.6,2.6,kh),mix(.85,1.4,kh),z-6],fov:mix(46,52,kh)};
    S.labels.push({k:'end',a:ss(49.9,50.3,t)});S.labels.push({k:'fade',a:ss(53.7,54.6,t)});
  }
  for(const [at,px,pz,n] of puffs){const dt=t-at;if(dt<0||dt>1.5)continue;for(let i=0;i<n&&S.du.length<16;i++){const a=i/n*6.283+px,sp=.45+.35*((i*7%5)/5),vy=.45+.4*((i*3%4)/4);
    const y=.05+vy*dt-.5*Gm*dt*dt;if(y<.02)continue;S.du.push([px+Math.cos(a)*sp*dt,y,pz+Math.sin(a)*sp*dt*.8,.03+.02*((i*5%3)/3)]);}}
  for(const [x,z] of prints.slice(-16))S.fp.push([x,z,0,1]);
  S.t=t;return S;}
