// Timeline + rig for the anime fight clip. Times follow the narration (vo: L0 at .25, L1 at 3.0, L2 at 7.55).
export const DURATION=10.8;
export const CUTS=[3.0,5.5,7.35,8.15,9.05];
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,s)=>a.map(x=>x*s),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),len=a=>Math.hypot(...a),nor=a=>mul(a,1/(len(a)||1));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix=(a,b,t)=>Array.isArray(a)?a.map((x,i)=>x+(b[i]-x)*t):a+(b-a)*t;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);},ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,eo=t=>1-Math.pow(1-cl(t),3);
const hs=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
function ik(a,c,l1,l2,pole){let d=sub(c,a),L=len(d);const m=l1+l2-1e-3;if(L>m){d=mul(d,m/L);c=add(a,d);L=m;}const dir=mul(d,1/L),x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(l1*l1-x*x,0));
  const pp=nor(sub(pole,mul(dir,dot(pole,dir))));return add(add(a,mul(dir,x)),mul(pp,h));}
const rotAx=(v,k,a)=>{const c=Math.cos(a),s=Math.sin(a);return add(add(mul(v,c),mul(cross(k,v),s)),mul(k,dot(k,v)*(1-c)));};
// pose: root pelvis, yaw (0 = facing +x), pitch (+ = lean forward), hp/hy head, world targets for feet and hands, sc = body scale
function pose(o){const k=o.sc||1,F0=[Math.cos(o.yaw),0,Math.sin(o.yaw)],S=nor(cross([0,1,0],F0));
  const U=rotAx([0,1,0],S,o.pitch),F=rotAx(F0,S,o.pitch);const pel=o.root,ch=add(pel,mul(U,.31*k)),nk=add(ch,mul(U,.15*k));
  let hU=rotAx(U,S,o.hp||0),hF=rotAx(F,S,o.hp||0);hU=rotAx(hU,[0,1,0],o.hy||0);hF=rotAx(hF,[0,1,0],o.hy||0);const hd=add(nk,mul(hU,.23*k));
  const shL=add(add(ch,mul(S,.20*k)),mul(U,-.02*k)),shR=add(add(ch,mul(S,-.20*k)),mul(U,-.02*k)),hpL=add(add(pel,mul(S,.095*k)),mul(U,-.05*k)),hpR=add(add(pel,mul(S,-.095*k)),mul(U,-.05*k));
  const knL=ik(hpL,o.fL,.39*k,.38*k,add(F,mul(S,.15))),knR=ik(hpR,o.fR,.39*k,.38*k,add(F,mul(S,-.15)));
  const elL=ik(shL,o.hL,.26*k,.25*k,add(add(mul(F,-.6),mul(S,.5)),[0,-.3,0])),elR=ik(shR,o.hR,.26*k,.25*k,add(add(mul(F,-.6),mul(S,-.5)),[0,-.3,0]));
  const J=[[...pel,.14],[...ch,.15],[...nk,.06],[...hd,.2],[...shL,.075],[...elL,.062],[...o.hL,.055],[...shR,.075],[...elR,.062],[...o.hR,.055],[...hpL,.09],[...knL,.078],[...o.fL,.068],[...hpR,.09],[...knR,.078],[...o.fR,.068]].map(j=>[j[0],j[1],j[2],j[3]*k]);
  return {J,bF:F,bU:U,hF,hU,gF:F0,S,F:F0,sc:k};}
// local frame helper: point in body space (f = forward, u = up, s = left) around (x,z) with yaw
const L=(x,z,yaw,f,u,s)=>{const F=[Math.cos(yaw),0,Math.sin(yaw)],S=nor(cross([0,1,0],F));return add(add([x,u,z],mul(F,f)),mul(S,s));};
function fighter(o){const k=o.sc||1,{x,z,yaw}=o,y=o.y||0,dip=o.dip||0;const root=[x,.80*k-dip+y,z];
  const fL=o.fL||L(x,z,yaw,.20*k,.075*k+y,.17*k),fR=o.fR||L(x,z,yaw,-.22*k,.075*k+y,-.17*k);
  const ch=root[1]+.31*k;const hL=o.hL||L(x,z,yaw,.12*k,ch-.46*k,.27*k),hR=o.hR||L(x,z,yaw,.05*k,ch-.46*k,-.27*k);
  return pose({root,yaw,pitch:o.pitch||0,hp:o.hp||0,hy:o.hy||0,fL,fR,hL,hR,sc:k});}
// ---- layout: hero at x=-3 facing +x, rival (scale 1.14) at x=+3 facing -x
const HX=-3,RX=3,RS=1.14,PI=Math.PI;
const BALL_L=[2.25,1.55,0],BALL_C=[-2.5,1.28,.0],BALL_E=[-8.05,2.4,-8.05];
export const T={fire:5.3,swat:6.35,boom:6.9,dash:8.15,hit:8.55,crash:9.5};
export function state(t){
  const S={cam:{},J:[],du:[],cr:[[0,0,0,0],[0,0,0,0]],fa:[[0,1,0,0],[0,1,0,0]],eb:[0,0,0,0],labels:[],fx:{},t};
  const bl=(t%3.3)>3.17?1:0;
  let H,Rv;                                     // hero / rival poses
  // ---------------- rival
  if(t<CUTS[1]){                                // idle, then charge overhead and hurl
    const up=ss(3.25,3.7,t),hurl=ss(5.08,5.32,t),ch=.80*RS+.31*RS;
    const top=L(RX,0,PI,.05,ch+.62*RS,0);
    const hL=mix(mix(L(RX,0,PI,.10,ch-.46*RS,.30*RS),add(top,[0,0,.12]),up),L(RX,0,PI,.62*RS,ch-.05,.10),hurl);
    const hR=mix(mix(L(RX,0,PI,.06,ch-.46*RS,-.30*RS),add(top,[0,0,-.12]),up),L(RX,0,PI,.62*RS,ch-.05,-.10),hurl);
    Rv=fighter({x:RX,z:0,yaw:PI,sc:RS,dip:.04+.03*Math.sin(t*1.7)+.08*up-.06*hurl,pitch:-.12*up+.35*hurl,hp:-.25*up*(1-hurl)+.1*hurl,hL,hR});
    S.fa[1]=[0,1+.3*up,0,0];
    if(t>3.45&&t<T.fire){const g=ss(3.45,5.0,t);S.eb=[...mix(add(top,[0,.32*RS,0]),BALL_L,hurl),.06+.34*g];}
    S.fx.rAura=up*(1-ss(5.3,5.6,t));
  } else if(t<T.hit){                           // waits, guards when the hero dashes
    const g=ss(8.3,8.47,t),ch=.80*RS+.31*RS;
    const hL=mix(L(RX,0,PI,.18,ch-.40*RS,.30*RS),L(RX,0,PI,.42*RS,ch+.02,-.10),g),hR=mix(L(RX,0,PI,.15,ch-.40*RS,-.30*RS),L(RX,0,PI,.40*RS,ch+.08,.10),g);
    Rv=fighter({x:RX,z:0,yaw:PI,sc:RS,dip:.05+.03*Math.sin(t*1.7)+.08*g,pitch:.12*g,hp:-.05,hL,hR});S.fa[1]=[0,1+.5*g,0,0];
  } else if(t<T.crash){                         // knocked back: slow slide, then flies into the pillar
    const s=t-T.hit,slide=.25*eo(s/.5),fly=s>.5?Math.pow((s-.5)/(T.crash-T.hit-.5),1.6):0;const x=RX+slide+(11.0-RX-.25)*fly,y=.35*Math.sin(PI*fly)+.0;
    const ch=.80*RS+.31*RS+y;const hL=L(x,0,PI,.45-.6*fly,ch+.1+.25*fly,.25+.15*fly),hR=L(x,0,PI,.40-.6*fly,ch+.2+.3*fly,-.25-.1*fly);
    const fL=L(x,0,PI,.25+.5*fly,.08+y+.35*fly,.18),fR=L(x,0,PI,-.1+.6*fly,.08+y+.20*fly,-.18);
    Rv=fighter({x,z:0,yaw:PI,sc:RS,y,dip:.10,pitch:-.25-.75*fly,hp:-.3*fly,hL,hR,fL,fR});S.fa[1]=[0,1.6,0,.0];
  } else {                                      // slumped against the pillar
    const s=t-T.crash,x=11.0,y=Math.max(0,.6*(1-eo(s/.6))),dp=.45*eo(s/.6);
    Rv=fighter({x,z:0,yaw:PI,sc:RS,y,dip:dp,pitch:-.45,hp:.5*ss(0,.8,s),fL:L(x,0,PI,.55,.08,.2),fR:L(x,0,PI,.48,.08,-.2),hL:L(x,0,PI,.0,.35,.42),hR:L(x,0,PI,.0,.33,-.42)});S.fa[1]=[1,1,0,0];
  }
  // ---------------- hero
  if(t<CUTS[2]){                                // calm stance, then the swat
    const ch=.80+.31-.06;let hR=L(HX,0,0,.10,ch-.44,-.28),hL=L(HX,0,0,.12,ch-.44,.28);
    if(t<CUTS[0]){hR=L(HX,0,0,.28,ch-.12,-.16);hL=L(HX,0,0,.34,ch-.05,.10);}            // guard in the standoff
    const w=ss(6.0,6.28,t),sw=ss(6.28,6.42,t),rl=ss(6.6,7.1,t);
    hR=mix(hR,L(HX,0,0,.22,ch+.10,-.42),w*(1-rl));hR=mix(hR,L(HX,0,0,.42,ch+.22,.30),sw*(1-rl));
    const look=t>5.5?(t<6.4?.0:-.6*ss(6.45,6.85,t)*(1-ss(7.0,7.35,t)*.3)):0;
    H=fighter({x:HX,z:0,yaw:0,dip:t<CUTS[0]?.10+.035*Math.sin(t*4.4):.04,pitch:t<CUTS[0]?.10:0,hy:look+.08*sw,hp:-.03,hL,hR,fL:t<CUTS[0]?L(HX,0,0,.30,.075,.17):undefined,fR:t<CUTS[0]?L(HX,0,0,-.30,.075,-.17):undefined});
    S.fa[0]=t<CUTS[0]?[0,1.05,-1,0]:[0,.62,-1,0];if(t>6.8)S.fa[0]=[0,.62,0,0];
  } else if(t<T.dash){                          // power-up crouch: fist drawn back, cracks spread, aura
    const k=ss(7.35,7.8,t),ch=.80+.31-.22*k;
    H=fighter({x:HX,z:0,yaw:0,dip:.22*k,pitch:.35*k,hp:-.25*k,hL:L(HX,0,0,.32,ch-.10,.18),hR:mix(L(HX,0,0,.10,ch-.44,-.28),L(HX,0,0,-.22,ch-.25,-.30),k),fL:L(HX,0,0,.34,.075,.19),fR:L(HX,0,0,-.38,.075,-.19)});
    S.fa[0]=[.28,.85,-1,.0];S.cr[0]=[HX,0,0,.15+.95*ss(7.45,8.1,t)];S.fx.aura=ss(7.4,7.7,t);
  } else if(t<T.hit+.5){                        // dash + punch, then hold
    const s=cl((t-T.dash)/(T.hit-T.dash)),x=mix(HX,2.02,eo(s*1.1)),pk=ss(T.hit-.12,T.hit,t);const ch=.80+.31-.25;
    const hR=mix(L(x,0,0,-.30,ch-.15,-.30),L(x,0,0,.72,ch+.18,-.05),pk),hL=mix(L(x,0,0,.25,ch,.20),L(x,0,0,-.10,ch-.30,.25),pk);
    const air=t<T.hit-.05?.12*Math.sin(PI*s):0;
    H=fighter({x,z:0,yaw:0,y:air,dip:.25,pitch:mix(.62,.28,pk),hp:-.45*(1-pk)-.2*pk,hL,hR,fL:t<T.hit?L(x,0,0,.25,.075+air+.05,.19):L(x,0,0,.38,.075,.19),fR:t<T.hit?L(x,0,0,-.62,.20+air,-.17):L(x,0,0,-.45,.075,-.19)});
    S.fa[0]=[0,1.25,0,0];S.cr[0]=[HX,0,0,1.1];S.fx.aura=1;S.fx.speed=ss(T.dash,T.dash+.05,t)*(1-ss(T.hit+.02,T.hit+.15,t));
    if(t>T.hit)S.cr[1]=[2.3,0,0,.4+1.2*eo((t-T.hit)/.3)];
  } else {                                      // follow-through, relax, glance back
    const x=2.02,r=ss(9.7,10.25,t),ch=.80+.31-.25+.2*r;
    const hR=mix(L(x,0,0,.72,ch+.18,-.05),L(x,0,0,.08,ch-.44,-.28),r),hL=mix(L(x,0,0,-.10,ch-.30,.25),L(x,0,0,.10,ch-.44,.28),r);
    H=fighter({x,z:0,yaw:0,dip:.25*(1-r)+.04,pitch:.28*(1-r),hp:-.2*(1-r),hy:.55*ss(10.2,10.6,t),hL,hR,fL:L(x,0,0,.38,.075,.19),fR:L(x,0,0,-.45,.075,-.19)});
    S.fa[0]=[t>10.62&&t<10.72?1:0,1.0,t>10.3?0:-1,0];S.cr[0]=[HX,0,0,1.1];S.cr[1]=[2.3,0,0,1.6];S.fx.aura=1-ss(9.6,10.4,t);
  }
  if(S.fa[0][0]===0)S.fa[0][0]=bl&&t>3?1:0;
  // ball: flight to the hero, deflected into the far pillar
  if(t>=T.fire&&t<T.swat){const k=(t-T.fire)/(T.swat-T.fire);S.eb=[...add(mix(BALL_L,BALL_C,k),[0,.25*Math.sin(PI*k),0]),.40];}
  if(t>=T.swat&&t<T.boom){const k=(t-T.swat)/(T.boom-T.swat);S.eb=[...add(mix(BALL_C,BALL_E,k),[0,.8*Math.sin(PI*k),0]),.40-.05*k];}
  if(t>=T.boom&&t<T.boom+.55){const d=t-T.boom;S.eb=[...BALL_E,2.0*eo(d/.2)*(1-ss(.3,.55,d))+.001];}
  S.J=[...H.J,...Rv.J];S.fr=[H,Rv];
  // ---------------- cameras
  let cam;
  if(t<CUTS[0]){const k=ease(t/3.0);const q=t/3.0;cam={pos:[mix(-3.2,2.4,q),mix(.35,.75,q),mix(8.6,6.4,q)],at:[mix(-.9,.6,q),1.15,0],fov:40};S.labels.push({k:'title',a:ss(.35,.65,t)*(1-ss(2.6,2.95,t))});}
  else if(t<CUTS[1]){const k=ease((t-3)/2.5);cam={pos:mix([-.8,1.1,3.6],[.6,.75,2.3],(t-3)/2.5),at:mix([3,1.45,0],[3,1.85,0],ss(3.4,4.8,t)),fov:mix(40,43,k)};}
  else if(t<CUTS[2]){const k=ease((t-5.5)/1.85);cam={pos:mix([.2,1.1,3.4],[-1.3,1.0,2.6],(t-5.5)/1.85),at:mix([-2.7,1.12,-.4],[-3.4,1.25,-1.6],ss(6.4,7.0,t)),fov:44};}
  else if(t<CUTS[3]){const k=ease((t-7.35)/.8);cam={pos:mix([-1.3,.55,1.6],[-1.6,.50,1.25],k),at:[-2.95,.95-.08*k,0],fov:mix(46,41,k)};}
  else if(t<CUTS[4]){const k=(t-8.15)/.9;cam={pos:[mix(-.8,.4,ease(k)),.95,6.0-.4*k],at:[mix(-.5,1.6,ease(ss(8.15,8.55,t))),1.15,0],fov:44};}
  else {const k=ease((t-9.05)/1.75);cam={pos:mix([.4,1.85,3.1],[-.9,2.15,4.3],(t-9.05)/1.75),at:mix([6.0,1.05,-.4],[8.2,.85,-.6],ss(9.05,9.7,t)),fov:mix(46,43,k)};}
  // camera shake on impacts (decays fast, no strobe)
  let sh=0;for(const [a,amp] of [[T.hit,.07],[T.crash,.035],[T.boom,.015]]){const d=t-a;if(d>=0&&d<.6)sh+=amp*Math.exp(-d*7);}
  if(sh>0){const j=[Math.sin(t*91),Math.sin(t*77+1),Math.sin(t*83+2)];cam.pos=add(cam.pos,mul(j,sh));cam.at=add(cam.at,mul(j,sh*.6));}
  S.cam=cam;
  // ---------------- debris / dust grains (24)
  const push=g=>{if(S.du.length<24)S.du.push(g);};
  if(t<CUTS[0])for(let i=0;i<10;i++){const s=(t*.9+hs(i)*9)%9;push([-5+s*1.2,.08+.25*hs(i+3)+.05*Math.sin(t*3+i),-1.5+3*hs(i+7),.018+.012*hs(i+1)]);}
  const burst=(t0,p,n,sp,up,r,seed,life=1.4)=>{const d=t-t0;if(d<0||d>life)return;for(let i=0;i<n;i++){const a=hs(seed+i)*6.283,v=sp*(.5+.5*hs(seed+i+50)),vy=up*(.4+.6*hs(seed+i+90));
    const y=p[1]+vy*d-4.9*d*d;if(y<.02)continue;push([p[0]+Math.cos(a)*v*d,y,p[2]+Math.sin(a)*v*d,r*(.6+.6*hs(seed+i+20))]);}};
  if(t>=7.35&&t<T.dash+.1)for(let i=0;i<12;i++){const s=(t-7.4-hs(i)*.4);if(s<0)continue;push([HX+Math.cos(i*2.4)*(.5+.4*hs(i+5)),.03+.55*s*(.6+.4*hs(i+9)),Math.sin(i*2.4)*(.5+.4*hs(i+5)),.035+.03*hs(i+2)]);}
  burst(T.boom,BALL_E,12,3.2,4.0,.09,11);
  burst(T.hit,[2.4,.05,0],10,2.6,1.6,.05,31,.9);
  burst(T.crash,[10.9,1.3,0],14,2.4,3.0,.10,71,1.3);
  S.fx.boom=t-T.boom;S.fx.hit=t-T.hit;S.fx.crash=t-T.crash;
  return S;}
