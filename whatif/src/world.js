import {THREE,hex,Batch,pair,U,toon,toon2,ink,Renderer} from './engine.js';
import {hero,guardian,cup,CS,rod,RR,HD,GD} from './cast.js'; import {place} from './place.js';
import {add,sub,mul,norm,cross,dot,len,mix,mixv,clamp,ss,rng,axis,euler,mv,mm,frame,I3} from './geo.js';
export const CY=1.222,NR=.066,SC=2.75,GZ=3.45; // height of the blow, neck radius, where on the staff it lands
export const U0=U,RR0=RR;
export const FLY={b:[[2.3,-.15,1.0],[-.25,1,.10],-4.6],c:[[-1.69,1.366,-2.642],[-.031,1,-.175],13.641]};
const out=x=>1-Math.exp(-x);
export function build(W,H){const S=new THREE.Scene(),w={S,R:new Renderer(W,H),W,H};
  w.bg=place();w.hero=hero();w.gu=guardian();w.cup=cup();w.fig=new THREE.Group();w.heroG=new THREE.Group();w.heroG.add(w.hero.g,w.cup);w.rodG=new THREE.Group();w.fx=new THREE.Group();
  w.rod=rod(0,3.35,1);w.rA=rod(0,1.55,2,0,1);w.rB=rod(1.55,SC,3,1,1);w.rC=rod(SC,3.35,4,1,0);w.rodG.add(w.rod,w.rA,w.rB,w.rC);
  const inst=(g,o,n,mat=toon,iw=true)=>{const B=new Batch();B.add(g,o);const q=B.geo(),a=new THREE.InstancedMesh(q,mat,n),b=iw?new THREE.InstancedMesh(q,ink,n):null;a.frustumCulled=false;const G=new THREE.Group();G.add(a);if(b){b.frustumCulled=false;b.instanceMatrix=a.instanceMatrix;b.userData.ink=1;G.add(b)}G.a=a;G.b=b;return G};
  w.puff=inst(new THREE.IcosahedronGeometry(1,4),{col:[.88,.92,.98],pat:13,lw:0},420,toon,false);w.shard=inst(new THREE.ConeGeometry(.35,2,4),{col:hex('#c98f5e'),flat:1,pat:11,lw:.004},110);w.flake=inst(new THREE.IcosahedronGeometry(.010,1),{col:[.97,.98,1],pat:5,lw:0},900,toon,false);w.flake.a.userData.noshadow=1;w.puff.a.userData.noshadow=0;
  w.chunk=inst(new THREE.BoxGeometry(1,1,1),{col:[.45,.50,.62],lw:.008},14);
  w.fx.add(w.puff,w.shard,w.flake,w.chunk);S.add(w.bg,w.heroG,w.gu.g,w.rodG,w.fx);
  w.face=document.createElement('canvas');w.face.width=w.face.height=1024;w.ft=new THREE.CanvasTexture(w.face);w.ft.colorSpace='';w.ft.anisotropy=8;U.uFace.value=w.ft;w.ft.premultiplyAlpha=true;
  w.cam=new THREE.PerspectiveCamera(40,W/H,.03,900);return w}
// face ------------------------------------------------------------------------
// e: lid 0..1, brow (inner end shift), browUp, mouth width/round, look x,y, wide
export const FACES={calm:{lid:.12,in:0,up:0,m:.10,r:0},bored:{lid:.45,in:.012,up:-.03,m:.085,r:0,bend:-.02},angry:{lid:.25,in:-.09,up:-.02,m:.09,r:0,bend:-.03},wow:{lid:0,in:.02,up:.09,m:.05,r:.06,wide:1},worried:{lid:.05,in:.09,up:.02,m:.08,r:0,bend:-.035},sip:{lid:1,in:.02,up:.03,m:.03,r:0},pleased:{lid:.52,in:.02,up:.04,m:.10,r:0,bend:.035}};
export function face(w,name,blink=0,lx=0,ly=0){const e=FACES[name],c=w.face.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,1024,1024);c.setTransform(512,0,0,-512,512,512);c.fillStyle=c.strokeStyle='#0d0a17';c.lineCap='round';c.lineJoin='round';
  const lid=Math.max(e.lid,blink);
  for(const s of[-1,1]){const x=s*.27+lx,y=.02+ly;if(lid>.93){c.lineWidth=.036;c.beginPath();c.moveTo(x-.10,y-.01);c.quadraticCurveTo(x,y-.06,x+.10,y-.01);c.stroke()}
    else{c.save();c.beginPath();c.rect(x-.2,y-.3,.4,.3+.135-.27*lid);c.clip();c.beginPath();c.ellipse(x,y,.098,.135,0,0,7);c.fill();c.fillStyle='#3a3558';c.beginPath();c.ellipse(x,y-.055,.066,.062,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.ellipse(x-.026,y+.035-.06*lid,.036,.042,0,0,7);c.fill();c.fillStyle='#0d0a17';c.restore();
      if(lid>.05){c.lineWidth=.034;const ly2=y+.135-.27*lid,hw=.098*Math.sqrt(Math.max(.1,1-((ly2-y)/.135)**2))+.024;c.beginPath();c.moveTo(x-hw,ly2-.006);c.quadraticCurveTo(x,ly2+.014,x+hw,ly2-.006);c.stroke()}
      if(lid>.3){c.lineWidth=.011;c.globalAlpha=.5;c.beginPath();c.moveTo(x-.07,y-.185);c.quadraticCurveTo(x,y-.205,x+.07,y-.185);c.stroke();c.globalAlpha=1}}
    const by=.255+e.up+ly*.7;c.lineWidth=.056;c.beginPath();c.moveTo(s*.135+lx*.8,by+e.in);c.quadraticCurveTo(s*.27+lx*.8,by+.022,s*.41+lx*.8,by-e.in*.35-.012);c.stroke()}
  c.lineWidth=.040;const my=-.23+ly*.8,mx=lx*.9;c.beginPath();if(e.r){c.ellipse(mx,my,e.m,e.r+.01,0,0,7);c.fill()}else{c.moveTo(mx-e.m,my+(e.bend||0));c.quadraticCurveTo(mx,my-(e.bend||0),mx+e.m,my+(e.bend||0));c.stroke()}
  w.ft.needsUpdate=true}
export const mat4=(o,p,R,s=[1,1,1])=>{o.matrixAutoUpdate=false;o.matrix.makeBasis(...[0,1,2].map(i=>new THREE.Vector3(...mul(R[i],s[i]))));o.matrix.setPosition(...p);o.matrixWorldNeedsUpdate=true};
export const pose=(o,p,dir,roll=0)=>{const f=frame(dir,Math.abs(dir[1])>.95?[1,0,0]:[0,1,0]);const x=f[2],z=f[1];mat4(o,p,mm(axis(dir,roll),[x,dir,cross(x,dir)]))};
// everything that happens is a function of w seconds around the blow (w=0 = contact)
export function swing(t){// staff angle, 0 = on the neck, + = towards the camera side
  let phi,wd;const P0=1.25,P1=2.5;if(t<-.18){const k=ss(-2.9,-.75,t);phi=mix(P0,P1,k)+.05*Math.sin(t*3)*k;wd=mix(.38,1,k)}else if(t<0){const k=clamp((t+.18)/.18);phi=P1*(1-k);wd=1-ss(0,.72,k)}else{phi=.16*out(t*7)*(1+.35*Math.sin(t*46)*Math.exp(-t*5));wd=0}
  return{phi,wd}}
export function state(w,t,o={}){const A=w.hero,g=w.gu,q=o;U.uT.value=t;
  // --- guardian
  const{phi,wd}=swing(t),back=t>0?1.0*out(t*4.2):0,look=t>0?ss(1.0,1.7,t):0,shock=t>0?ss(0,.25,t)*(1-look):0;
  const Gp=[NR+RR,0,GZ+back],dirh=a=>[Math.sin(a),0,-Math.cos(a)];
  const chY=Math.PI-(phi*.60),pY=Math.PI-(phi*.30),lean=mix(.20,-.06,wd)-shock*.34+look*.14;
  const pel=[Gp[0]-.05*wd,GD.hipY-.085-.05*(1-wd)-.05*shock,Gp[2]+.10*wd+.08*shock];
  const reach=mix(1.22,1.02,wd),gh=mix(CY+.09*2.25,2.62,wd)+look*.36+shock*.28;const gc=add([Gp[0],gh,Gp[2]],mul(dirh(phi*.80),reach-look*.18));
  const E=mix(-.09,.62,wd)+shock*.35+look*.75;const rd=norm([Math.sin(phi)*Math.cos(E),Math.sin(E),-Math.cos(phi)*Math.cos(E)]);
  let butt=sub(gc,mul(rd,.5));if(t<=0&&t>-.18&&wd<.02){const p=add(butt,mul(rd,SC));butt=add(butt,[NR+RR-p[0],CY-p[1],0])}
  const sk=g.sk,k=GD.hs,arm=(s,at)=>{const p=add(butt,mul(rd,at)),m=s==='L'?-1:1;const shp=[Gp[0]+m*Math.cos(phi*.6)*.8,2.5,Gp[2]+m*Math.sin(phi*.6)*.8];let f=sub(p,shp);f=norm(sub(f,mul(rd,dot(f,rd))));const n=s==='L'?cross(f,rd):cross(rd,f);return{wrist:sub(sub(p,mul(n,.0235*k+RR)),mul(f,.050*k)),f,a:rd,pole:[m*.9,-.6,.35],n}};
  let L=arm('L',.26),R=arm('R',.72);
  const ft=(m,z)=>({ankle:[Gp[0]*.4+m*.50,.10,Gp[2]+z],R:euler(Math.PI+m*-.25),pole:[m*.35,0,-1]});
  // keep both hands on the staff: bring it closer to the shoulders until neither arm is overstretched
  const body={pelvis:pel,pelvisR:euler(pY,lean*.35),chestR:euler(chY,lean),neckR:I3,headR:I3};if(t<-.004||t>0){sk.solve(body);const mx=(GD.ua+GD.fa)*.985;for(let i=0;i<120;i++){let mv_=0;for(const[s,at]of[['L',.26],['R',.72]]){const A=arm(s,at),d=sub(sk.at('chest',sk.o['uarm'+s]),A.wrist),e=len(d)-mx;if(e>0){butt=add(butt,mul(norm(d),e*.7));mv_=1}}if(!mv_)break}L=arm('L',.26);R=arm('R',.72)}
  sk.solve({pelvis:pel,pelvisR:euler(pY,lean*.35),chestR:euler(chY,lean),neckR:euler(mix(chY,Math.PI,.8),lean*.5+.02),headR:euler(Math.PI-.05,.22+look*.12-shock*.35+(q.gHead||0)),armL:L,armR:R,legL:ft(-1,-.42),legR:ft(1,.44)});w.gWarn=sk.warn;
  const rs=p=>{const v=sub(p,butt);return len(sub(v,mul(rd,dot(v,rd))))-RR};if(!q.noGrip){sk.grip('L',rs,.0105*k);sk.grip('R',rs,.0105*k)}g.update();
  w.plow=[GZ-.7,GZ+back+.35];U.uPlow.value.set(back>.01?GZ-.80:99,GZ+back-.1,0,0);U.uPlowX.value.set(Gp[0]*.4-.5,Gp[0]*.4+.5);
  // --- staff
  const br=t>.0001;w.rod.visible=!br;w.rA.visible=w.rB.visible=w.rC.visible=br;pose(w.rod,butt,rd);w.butt=butt;w.rd=rd;
  if(br){pose(w.rA,butt,rd);const fly=(o,s0,s1,v,ax,sp)=>{const rd0=norm([0,-.09,-1]),b0=sub([NR+RR,CY,0],mul(rd0,SC)),c=add(b0,mul(rd0,(s0+s1)/2));const tt=t;let p=add(c,[v[0]*tt,v[1]*tt-4.9*tt*tt,v[2]*tt]);let d=mv(axis(ax,sp*tt),rd0);if(p[1]<.04){p[1]=.04;d=norm([d[0],0,d[2]])}pose(o,sub(p,mul(d,(s0+s1)/2)),d)};
    fly(w.rB,1.55,SC,...FLY.b);fly(w.rC,SC,3.35,...FLY.c)}
  // --- hero
  const h=A.sk,br1=Math.sin(t*1.9)*.004,walk=q.walk||0,st=q.step||0;const yaw=q.yaw||0;
  const root=[0,HD.hipY+.036+br1*.5+(q.dip||0),(q.pz||0)];const hd=q.head||[0,0,0];
  const cupBase=[.150,1.005+br1,.262];const sip=q.sip||0;const headR=euler(yaw+hd[0],hd[1]-.10*sip,hd[2]);
  const pre={pelvis:root,pelvisR:euler(yaw,0,(q.hipRoll||0)),chestR:euler(yaw+(q.cy||0),.015+(q.chest||0)),headR};
  const rA=q.brush||0;const wr=mixv([-.275,.655,.045],[.02,1.20,.20],rA),fr=norm(mixv([-.12,-1,.14],[.95,.15,-.35],rA)),ar=norm(mixv([.15,.12,1],[0,.9,.4],rA));
  const foot=(m,z,y=0,p=0)=>({ankle:[m*.092,.06+y,z],R:euler(yaw+m*.16,p),pole:[m*.12,0,1]});
  pre.legL=foot(1,.02+(q.lz||0),q.ly||0,q.lp||0);pre.legR=foot(-1,-.03+(q.rz||0),q.ry||0,q.rp||0);
  h.solve(pre);const mouth=h.at('head',add(h.o.head,[0,-.052,.219]));
  const tilt=sip*.62;const cu=[0,Math.cos(tilt),-Math.sin(tilt)];const cp=mixv(add(cupBase,[0,0,q.pz||0]),add(mouth,add(mul(cu,-.041*CS),[0,0,.040*CS])),sip);
  const f=norm(mixv([-.35,0,.94],[-.80,0,.55],sip)),fa=norm(sub(f,mul(cu,dot(f,cu)))),n=cross(fa,cu);const P=sub(add(cp,mul(cu,-.012)),mul(n,.0155+.0385*CS));
  pre.armL={wrist:sub(P,mul(fa,.050)),f:fa,a:cu,pole:norm([.75,-.8,-.5])};pre.armR={wrist:add(wr,[0,br1*.5,q.pz||0]),f:fr,a:ar,pole:[-.35,-.1,-1],curl:q.curl||[.42,.46,.52,.58,.35]};
  h.solve(pre);w.hWarn=h.warn;const cs=p=>{const v=sub(p,cp),y=dot(v,cu);return Math.max(len(sub(v,mul(cu,y)))-.0375*CS,Math.abs(y)-.043*CS)};h.grip('L',cs,.0098);A.update();w.cupP=cp;
  mat4(w.cup,cp,(()=>{const z=norm(sub([-.6,0,-.8],mul(cu,dot([-.6,0,-.8],cu))));return[cross(cu,z),cu,z]})());
  // --- fx
  const m4=new THREE.Matrix4(),qn=new THREE.Quaternion(),eu=new THREE.Euler(),v3=(a)=>new THREE.Vector3(...a);
  {const r=rng(31);let i=0;const I=w.puff.a;const put=(p,s)=>{m4.compose(v3(p),qn.setFromEuler(eu.set(i,i*2,0)),new THREE.Vector3(s,s*.86,s));I.setMatrixAt(i++,m4)};
    const burst=(n,t0,fn,life,cut=1e9)=>{for(let j=0;j<n;j++){const a=r(),b=r(),c=r(),d=r(),e=r();const u=t-t0-e*.05;if(u<=0||u>life){put([0,-50,0],.001);continue}const k=out(u*5.5),x=fn(a,b,c,k,u);const sz=(.055+.15*d*d+.03*c)*(j>=cut?.72:1)*Math.pow(k,.6)*(1-ss(life*.35,life,u))*(q.pf||1);put(add(x,[0,.10*u,0]),Math.max(sz,.001))}};
    const life=q.dustLife||1.5;
    burst(120,.0,(a,b,c,k)=>{const s=a<.5?-1:1,z0=GZ-.55+b*(back+.2);return[Gp[0]*.4+s*.5+(c-.5)*.9*k,.02+b*.32*k,z0-(.25+.5*a)*k*b]},life);
    burst(70,.0,(a,b,c,k)=>{const an=a*6.283,R=.30+.75*k*(.5+b);return[Math.cos(an)*R,.03+.10*c*k,Math.sin(an)*R]},life*.6);
    burst(26,.0,(a,b,c,k)=>[.05+(a-.5)*.34,CY+.05+(b*.30)*k,(c-.5)*.32],.0001);
    const tc=q.crackT;if(tc!=null)burst(150,tc,(a,b,c,k)=>{const an=a*6.283,R=.40+.75*k*(.3+b);return[Math.cos(an)*R*1.1,.01+.12*c*k,Math.sin(an)*R+(q.pz||0)]},1.5,0);
    while(i<420)put([0,-50,0],.001);I.instanceMatrix.needsUpdate=true}
  {const r=rng(8),I=w.shard.a;for(let j=0;j<110;j++){const a=r(),b=r(),c=r(),d=r(),e=r(),f=r();const hand=j<24;if(t<=0){m4.makeScale(0,0,0)}else{const p0=hand?[NR+RR,CY+.10,1.15+e*.1]:[NR+RR,CY,(e-.5)*.16];const v=[(a-.12)*4.6,(b-.62)*(hand?-3.4:3.0),hand?1+c*3:(c-.42)*5.6];const p=[p0[0]+v[0]*t,Math.max(.02,p0[1]+v[1]*t-4.9*t*t),p0[2]+v[2]*t];const s=(.010+.020*d*d)*(Math.hypot(p[0]-.1,p[1]-1.47,p[2]-.1)<.42&&t>.03?0:1);m4.compose(v3(p),qn.setFromEuler(eu.set(a*6+f*14*t,b*6+t*9,c*6)),new THREE.Vector3(s*.8,s*(1.4+2.6*f),s*.6))}I.setMatrixAt(j,m4)}I.instanceMatrix.needsUpdate=true}
  {const r=rng(4),I=w.flake.a,ft=q.snowT??t;for(let j=0;j<900;j++){const a=r(),b=r(),c=r(),d=r();const y=((b*5-ft*(.45+.3*d))%5+5)%5;m4.makeTranslation((a-.5)*13+.25*Math.sin(ft*1.3+j),y,(c-.5)*14+2);const px=m4.elements,cd=Math.hypot(px[12]-w.cam.position.x,px[13]-w.cam.position.y,px[14]-w.cam.position.z);const s=(.7+d*.9)*ss(.9,1.8,cd);m4.scale(new THREE.Vector3(s,s,s));I.setMatrixAt(j,m4)}I.instanceMatrix.needsUpdate=true}
  {const r=rng(12),I=w.chunk.a,tc=q.crackT,u=tc!=null?t-tc:-1;for(let j=0;j<14;j++){const an=j/14*6.283+r()*.3,R=.42+r()*.42,s=.10+r()*.13;if(u<=0)m4.makeScale(0,0,0);else{const k=1-Math.exp(-u*14);m4.compose(v3([Math.cos(an)*R,-.02+.06*k*r(),Math.sin(an)*R+(q.pz||0)]),qn.setFromEuler(eu.set((r()-.5)*.9*k,an,(r()-.3)*.7*k)),new THREE.Vector3(s*1.3,.09,s))}I.setMatrixAt(j,m4)}I.instanceMatrix.needsUpdate=true;U.uCrack.value=u>0?1.25*(1-Math.exp(-u*16)):0}
  w.t=t}
export function setCam(w,p,tg,mm_=35,roll=0){const c=w.cam;c.fov=2*Math.atan(10.125/mm_)*180/Math.PI;c.position.set(...p);c.up.set(0,1,0);c.lookAt(...tg);c.rotateZ(roll);c.updateProjectionMatrix();c.updateMatrixWorld()}
export function draw(w,ctx,{pass=1,smear=null,shC,post=null}={}){const R=w.R;U.uPost.value=post?1:0;const J=pass===1?[[0,0]]:[[.25,.12],[-.25,-.12]];
  for(let i=0;i<J.length;i++){w.cam.setViewOffset(w.W,w.H,J[i][0],J[i][1],w.W,w.H);if(!i)R.shadow(w.S,null,shC);
    if(smear){const vis=[w.heroG,w.gu.g,w.rodG,w.fx];const v=vis.map(x=>x.visible);vis.forEach(x=>x.visible=false);R.r.setRenderTarget(R.bg);R.r.setClearColor(0x8899bb,1);R.r.clear();R.r.render(w.S,w.cam);vis.forEach((x,j)=>x.visible=v[j]);R.qu.uDir.value=smear.dir;R.qu.uLen.value=smear.len;R.qu.uSeed.value=smear.seed;
      R.r.setRenderTarget(R.rt);R.r.clear();R.quad(R.smear,R.bg.texture,R.rt);R.r.clearDepth();w.bg.visible=false;R.r.setRenderTarget(R.rt);R.r.render(w.S,w.cam);w.bg.visible=true}
    else{R.r.setRenderTarget(R.rt);R.r.setClearColor(0x8899bb,1);R.r.clear();R.r.render(w.S,w.cam)}
    R.r.setRenderTarget(null);if(post)R.post(w.cam,post);else R.quad(R.copy,R.rt.texture,null);ctx.globalAlpha=i?.5:1;ctx.drawImage(R.r.domElement,0,0);ctx.globalAlpha=1}
  w.cam.clearViewOffset();U.uPost.value=0}
export const project=(w,p)=>{const v=new THREE.Vector3(...p).project(w.cam);return[(v.x*.5+.5)*w.W,(.5-v.y*.5)*w.H,v.z]};
