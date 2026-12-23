// Timeline + procedural rig for "What if you woke up on the Moon?". All times = narration times (vo/words.json).
export const DURATION=22.0;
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
// ---- shots (start times) ----
export const CUTS=[2.85,5.6,8.2,13.0,17.5];
const Gm=1.62;
export function state(t){
  const S={cam:{},props:[[0,0,0,0],[0,0,0,0],[0,0,0,0]],du:[],fp:[],blink:0,eyeW:1,mouth:0,squash:0,labels:[]};
  const bl=(t%3.7)>3.55?1:0;S.blink=bl;
  const puffs=[];const prints=[];
  if(t<CUTS[0]){                                   // A: lying on back, sits up, looks up at the Earth
    const k=ease(ss(.55,2.15,t)),x=0,z=0;const pitch=mix(-1.48,-.12,k);
    const root=[x,.20,z],F=[1,0,0],S2=[0,0,-1];
    const fL=[x+.72,.12,z-.13],fR=[x+.66,.12,z+.15];
    const hL=mix([x-.05,.08,z-.30],[x-.18,.07,z-.30],k),hR=mix([x-.05,.08,z+.30],[x-.18,.07,z+.30],k);
    const P=pose({root,yaw:0,pitch,hp:mix(0,-.45,ss(1.9,2.5,t)),hy:mix(.35*Math.sin(Math.min(t,1.2)*5.2)*(1-ss(.9,1.3,t)),.75,ss(1.9,2.5,t)),fL,fR,hL,hR});
    Object.assign(S,P);S.eyeW=t<.6?.2+t:1+.25*ss(2.,2.4,t);S.blink=t<.25?1:t<.35?.5:(t>.62&&t<.72)?1:bl;S.mouth=t>2.25?1:0;
    const kk=ease(ss(.75,2.45,t));const m1=[-.52,1.12,.02],m2=[.55,1.75,1.75],m3=[1.95,.75,2.15];const dr=[.10*t,.08*Math.sin(t*1.3),.07*t];S.cam={pos:add(add(add(mul(m1,(1-kk)**2),mul(m2,2*kk*(1-kk))),mul(m3,kk*kk)),mul(dr,1-kk)),at:mix([-.74,.24,0],[.2,.62,0],kk),fov:mix(34,40,kk)};
    S.labels.push({k:'title',a:ss(1.0,1.3,t)*(1-ss(2.45,2.8,t))});
  } else if(t<CUTS[2]){                            // B: standing on the scale
    const x=3,z=0,yaw=Math.PI/2;S.props[0]=[x,hgt0(x,z)+.0,z,1];
    const lookDown=ss(5.05,5.45,t);
    const h0=2.95,h1=3.75,k=cl((t-h0)/(h1-h0)),zz=mix(-.5,0,ease(k)),hy=t>h0&&t<h1?.35*4*k*(1-k):0,onS=t>=h0+.5*(h1-h0);
    const ld=t>h1?.13*Math.exp(-(t-h1)*5)*Math.sin(Math.min((t-h1)*10,3.14)):(t<h0+.12?.10*ss(2.85,h0,t)*(1-ss(h0,h0+.12,t)):0),wob=t>h1?Math.exp(-(t-h1)*1.8):0;
    const bz=[7.3,7.85].map(b=>{const q=(t-b)/.42;return q>0&&q<1?.10*4*q*(1-q):0;}).reduce((a,b)=>a+b,0),look=.6*Math.sin((t-3.9)*3.4)*ss(3.9,4.2,t)*(1-ss(4.9,5.2,t));
    const P=stand(x,zz,yaw,{hy:look,gy:hgt0(x,z)+.07*ss(h0+.3*(h1-h0),h0+.7*(h1-h0),t),y:hy+bz,hp:mix(-.05,.55,lookDown),dip:ld+.02*Math.sin(t*2.1)+([7.3,7.85].some(b=>t>b-.12&&t<b)?.06:0),ar:t>h0?.5*ss(h0,h0+.25,t)*(1-ss(h1+.2,h1+1.,t))+.15*wob*Math.sin((t-h1)*9):0});Object.assign(S,P);
    S.eyeW=1+.35*ss(6.9,7.1,t);S.mouth=t>6.95?1:0;
    if(t<CUTS[1]){const kb=ease((t-CUTS[0])/2.75),ko=ease(ss(4.3,5.6,t));S.cam={pos:add(mix([3.6,1.0,3.5],[3.35,.92,2.85],kb),[-.75*ko,.12*ko,-.30*ko]),at:[3,.88+hy*.65+.24*ko,0],fov:38};}
    else{const k=ease((t-CUTS[1])/2.6);const ro=.35*Math.sin((t-CUTS[1])*1.6);S.cam={pos:add(mix([3.22,.80,1.05],[2.95,.58,.72],k),[ro,0,-.25*Math.abs(ro)]),at:[3,.06+bz*.5,.12],fov:mix(42,38,k)};}
    const kg=bz>.01?0:t<6.1?70:t>7.0?12:Math.round(mix(70,12,ease((t-6.1)/.9)));S.labels.push({k:'scale',v:kg,at:[x,hgt0(x,z)+.075,z+.135],a:1});
    if(t>CUTS[1]+.3)S.labels.push({k:'card',txt:'1/6 OF EARTH GRAVITY',a:ss(CUTS[1]+.3,CUTS[1]+.6,t)});
  } else if(t<CUTS[3]){                            // C: one step = over a second in the air
    const t0=9.45,ta=10.0,air=1.28,tl=ta+air,LX=5.64+1.25*1.28;let x=5.0,y=0,dip=0,ph=0,fLx,fRx,sw=0,ar=0,pitch=.05;
    const vx=1.25;
    if(t<t0){x=5+.10*(t-CUTS[2]);dip=.03+.03*Math.sin((t-8.2)*4.2);sw=.08*Math.sin((t-8.2)*4.2);ph=0;}
    else if(t<ta){const k=(t-t0)/(ta-t0);x=5+.14+ .5*k*k;dip=.10*Math.sin(k*Math.PI);ph=k;}
    else if(t<tl){const s=t-ta;x=5.64+vx*s;y=1.0*s-.5*Gm*s*s;y=Math.max(0,y*(.33/.31));ph=1;sw=.12;ar=.35*ss(0,.4,s);pitch=.12;}
    else{const s=t-tl;x=LX+.20*(1-Math.exp(-s*4));dip=.20*Math.exp(-s*3)*Math.sin(Math.min(s*7,3.14));ar=.35*Math.exp(-s*2);ph=2;}
    const gx=x,gy=.05;let fL=[x+.05,gy+.075,.12],fR=[x+.05,gy+.075,-.12];
    if(ph===1||(t>t0&&t<ta)){const k=t<ta?(t-t0)/(ta-t0):1;fL=[x+.30*k,gy+.075+y+.10*k,.11];fR=[x-.25*k,gy+.075+y+.16*k,-.11];}
    if(t>=tl){fL=[LX+.30,gy+.075,.11];fR=[LX+.06,gy+.075,-.11];}
    const P=stand(gx,0,0,{y,dip,sw,ar,pitch,fL,fR,hp:-.1,hy:-1.0*ss(11.8,12.3,t)});Object.assign(S,P);S.eyeW=t>ta&&t<tl?1.3:t>12.2?1.25:1;S.mouth=(t>ta+.2&&t<tl)||t>12.3?1:0;
    const cx=Math.min(x,8.2),zc=mix(4.6,3.2,ease(ss(8.2,10.0,t)))-.9*ease(ss(11.6,13.0,t));S.cam={pos:[cx+.2,.95+y*.6,zc],at:[cx+.15,.78+y*.75,0],fov:38};
    if(t>ta-.05){const tt=Math.min(t,tl)-ta;S.labels.push({k:'timer',txt:(Math.max(0,tt)).toFixed(1)+' s',at:[x+.75,gy+1.45+y,0],a:ss(ta-.05,ta+.15,t)*(1-ss(12.6,12.95,t)),big:t>=tl});}
    if(t>tl)puffs.push([tl,5.64+vx*air+.2,0,10]);if(t>ta-.02)puffs.push([ta-.02,5.32,0,6]);
    prints.push([5.06,.12,0],[5.06,-.12,0]);if(t>ta)prints.push([5.32,.11,0],[5.10,-.11,0]);if(t>tl)prints.push([5.64+vx*air+.34,.11,0],[5.64+vx*air+.06,-.11,0]);
  } else if(t<CUTS[4]){                            // D: standing jump clears 3 m (pole with 1 m bands)
    const x=10.0,z=0;S.props[1]=[x+1.15,hgt0(x+1.15,-1.2)-.02,-1.2,1];
    const tc=13.25,tj=13.75,ap=16.3,H=3.0,g=2*H/((ap-tj)**2),v=g*(ap-tj);
    let y=0,dip=0,ar=0,hp=-.15,tuck=0;
    if(t<tj){dip=.30*ss(tc,tj-.08,t)-.30*ss(tj-.08,tj,t)*0;ar=-.4*ss(tc,tj-.1,t);}
    if(t>=tj){const s=t-tj;y=v*s-.5*g*s*s;ar=1.1*ss(0,.25,s);hp=-.35*ss(0,1.2,s);tuck=ss(.2,.8,s)*.22*(1-ss(2.0,2.6,s));dip=.30*(1-ss(0,.12,s));}
    const gy=.05,bc=t>tj?Math.sin((t-tj)*6.5)*.22*ss(tj+.4,tj+.9,t):0;const fL=[x+.02+bc,gy+.075+y+tuck*.9+Math.max(0,bc)*.5,.12],fR=[x+.02-bc,gy+.075+y+tuck*.9+Math.max(0,-bc)*.5,-.12];
    const F=[1,0,0],Sd=[0,0,-1];const ch=gy+.80-dip+y+.31;
    const hL=t<tj?[x-.25*ss(tc,tj,t),ch-.48+.05,.27]:[x+.05+.18*Math.sin((t-tj)*4.5),ch+.35*ar+.12*Math.cos((t-tj)*4.5),.32],hR=t<tj?[x-.25*ss(tc,tj,t),ch-.48+.05,-.27]:[x+.05-.18*Math.sin((t-tj)*4.5),ch+.35*ar-.12*Math.cos((t-tj)*4.5),-.32];
    const P=stand(x,z,0,{y:y+tuck*.25,dip,fL,fR,hL,hR,pitch:.25*ss(tc,tj-.1,t)*(1-ss(tj-.1,tj+.1,t)),hp,gy});Object.assign(S,P);S.eyeW=t>tj?1.35:1;S.mouth=t>tj+.3?1:0;
    const hy=gy+.8+y;const C0={pos:add(mix(mix([8.9,.40,4.4],[8.2,.45,3.1],ease(ss(13.0,13.75,t))),[8.5,1.25,3.7],ease(ss(13.8,16.0,t))),[2.0*ease(ss(14.8,17.5,t)),.35*ss(14.8,17.5,t),-1.8*ease(ss(14.8,17.5,t))]),at:add(mix([10.1,.85,0],[10.5,2.75,-.4],ease(ss(13.8,16.0,t))),[0,.35*ss(14.6,15.9,t)+.2*ss(15.9,17.5,t),0]),fov:mix(44,52,ss(13.8,16.6,t))};C0.at[1]=Math.max(C0.at[1],hy*.82+.3);S.cam=C0;
    if(t>tj)puffs.push([tj,x,0,10]);prints.push([x+.02,.12,0],[x+.02,-.12,0]);
    S.labels.push({k:'pole',at:[x+1.15,0,-1.2],h:hy,a:ss(13.9,14.3,t)});
  } else {                                          // E: Apollo hop, wide
    const t0=17.7,T=1.22,n=3,dx=1.55;let s=t-t0,i=Math.floor(s/T),f=s-i*T;let x=13.6,y=0,dip=0;
    if(s<0){x=13.6;dip=.12*ss(17.5,17.7,t);}else if(i<n){x=13.6+dx*(i+f/T);const hh=.42;y=4*hh*(f/T)*(1-f/T);dip=.15*Math.exp(-f*14);}
    else{x=13.6+dx*n;const q=s-n*T;dip=.18*Math.exp(-q*4)*Math.sin(Math.min(q*7,3.14));}
    const gy=.05,tuck=Math.sin(Math.PI*Math.min(1,Math.max(0,f/T)))*(i<n&&s>0?.12:0);
    const fL=[x+.04,gy+.075+y+tuck,.11],fR=[x+.04,gy+.075+y+tuck,-.11];
    const P=stand(x,0,0,{y,dip,fL,fR,ar:.25,sw:.12,pitch:.15,hp:-.05});Object.assign(S,P);S.mouth=s>n*T+.2?0:1;S.eyeW=1.15;
    const ex=mix(13.9,x+.4,.85);S.cam={pos:[ex+.3,1.15+.1*y,mix(5.2,4.4,(t-17.5)/4.5)],at:[ex,1.0+.25*y,0],fov:38};
    for(let k=0;k<=Math.min(i,n);k++){const lt=t0+k*T,lx=13.6+dx*k;if(t>=lt){puffs.push([lt,lx,0,8]);prints.push([lx+.04,.11,0],[lx+.04,-.11,0]);}}
    S.labels.push({k:'card',txt:'APOLLO ASTRONAUTS HOPPED',a:ss(18.7,19.0,t)});
  }
  // dust: ballistic grains (no air on the Moon: they arc and fall, no clouds)
  for(const [at,px,pz,n] of puffs){const dt=t-at;if(dt<0||dt>1.5)continue;for(let i=0;i<n&&S.du.length<16;i++){const a=i/n*6.283+px,sp=.55+.45*((i*7%5)/5),vy=.55+.5*((i*3%4)/4);
    const y=.05+vy*dt-.5*Gm*dt*dt;if(y<.02)continue;S.du.push([px+Math.cos(a)*sp*dt,y,pz+Math.sin(a)*sp*dt*.8,.035+.02*((i*5%3)/3)]);}}
  for(const [x,z] of prints.slice(-16))S.fp.push([x,z,0,1]);
  S.t=t;return S;}
// ground height for props (matches shader hgt() on the flat strip)
function hgt0(x,z){return .05;}
