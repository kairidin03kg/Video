import {THREE,hex,INK,Batch,Actor,sdfGeo,pair} from './engine.js';
import {add,sub,mul,norm,cross,dot,mesh,cap,ell,box,rng,axis,mixv,mm,len} from './geo.js'; import {Skeleton} from './body.js';
const RED0=hex('#d8402f'),NAVY0=hex('#2f3558'),SHOE0=hex('#e9b23c'),SOLE=hex('#f3ead8');
export const HD={s:1,hipY:.75,waistY:.86,neckY:1.17,headY:1.475,shX:.20,shY:1.13,ua:.26,fa:.24,hs:1,hipX:.078,th:.34,sh:.35};
// v: shirt, pants, shoe colours; face = cell of the face atlas; low = coarser mesh for people in the back; long = long sleeves; coat; hair (see hair.js)
export function hero(v={}){const sk=new Skeleton(HD),o=sk.o,A=new Actor(sk),q=v.low||1,RED=v.shirt?hex(v.shirt):RED0,NAVY=v.pants?hex(v.pants):NAVY0,SHOE=v.shoe?hex(v.shoe):SHOE0,LG=v.long||v.coat,HEM=v.coat?.30:.735,SL=LG?.475:.165;
  const FO=v.fort||1;const trunk=[...(v.fort?[ell('chest',[0,1.09,-.03],[.205*FO,.115,.118])]:[]),ell('pelvis',[0,.80,0],[.150,.10,.104]),ell('chest',[0,.90,0],[.130,.13,.089]),ell('chest',[0,1.07,0],[.165,.125,.098])];
  const sh=s=>{const m=s==='L'?1:-1;return[cap('chest',[m*.10,1.115,0],[m*.17,1.125,0],.055,.052),cap('uarm'+s,o['uarm'+s],o['farm'+s],.053*(v.fort?1.22:1),(LG?.046:.041)*(v.fort?1.25:1)),...(LG?[cap('farm'+s,o['farm'+s],o['hand'+s],.046,.040)]:[])]};if(v.coat)trunk.push(cap('pelvis',[0,.84,0],[0,.36,0],.118,.200));
  const dl=sk.f.L.f;
  // the valley's own tailoring: a lizard hide over one shoulder, bare arms and feet, a baby's sock on the wrist
  if(v.wild){const HI=hex(v.wild===1?'#7f8f4e':v.wild),z6=(x,z)=>{const a=Math.atan2(x,z)*7/6.283,f=Math.abs(a-Math.floor(a)-.5);return f};A.part(...((m)=>[sdfGeo(m,{pat:20.12,lw:.0065}),m])(mesh([...trunk,cap('chest',[.10,1.10,0],[.135,1.150,0],.070,.060),cap('pelvis',[0,.80,0],[0,.66,0],.122,.168)],{k:.02,grow:.013,cell:.0072*q,wk:.022,color:(x,y,z)=>y>.868&&y<.902?mul(hex('#8a5a3c'),1):HI,cut:(x,y,z,d)=>Math.max(d,.615+.075*z6(x,z)-y,y-(1.075+.62*x+.012*Math.sin(x*70)))})));
    A.part(...((m)=>[sdfGeo(m,{pat:9}),m])(mesh([...trunk,...['L','R'].map(s=>cap('chest',[(s==='L'?1:-1)*.10,1.115,0],[(s==='L'?1:-1)*.165,1.125,0],.052,.048))],{k:.02,cell:.009*q,wk:.022,color:()=>[1,1,1],cut:(x,y,z,d)=>Math.max(d,.86-y)})));
    A.part(...((m)=>[sdfGeo(m,{lw:.0055}),m])(mesh([cap('farmL',mixv(o.farmL,o.handL,.62),mixv(o.farmL,o.handL,.93),.0385,.036),ell('farmL',add(mixv(o.farmL,o.handL,.80),[0,-.050,.014]),[.020,.030,.026])],{k:.012,cell:.005*q,wk:.02,color:(x,y,z)=>{const u=dot(sub([x,y,z],o.farmL),sub(o.handL,o.farmL))/dot(sub(o.handL,o.farmL),sub(o.handL,o.farmL));return u>.70&&u<.755||u>.82&&u<.875?hex('#f4efe6'):hex('#8fb8dd')}})))}
  else A.part(...((m,p)=>[sdfGeo(m,p),m])(mesh([...trunk,...sh('L'),...sh('R')],{k:.02,grow:.010,cell:(v.coat?.009:.0075)*q,wk:.022,color:(x,y,z)=>v.pieces&&[[.07,1.00,1,'#ffc93f'],[-.09,.85,1,'#3f9ad0'],[.02,.93,-1,'#4fb87a'],[-.10,1.10,-1,'#ff8a3a']].find(q=>Math.max(Math.abs(x-q[0]),Math.abs(y-q[1]))<.042&&z*q[2]>.02)?((q)=>Math.max(Math.abs(x-q[0]),Math.abs(y-q[1]))>.034?hex('#5a2a30'):hex(q[3]))([[.07,1.00,1,'#ffc93f'],[-.09,.85,1,'#3f9ad0'],[.02,.93,-1,'#4fb87a'],[-.10,1.10,-1,'#ff8a3a']].find(q=>Math.max(Math.abs(x-q[0]),Math.abs(y-q[1]))<.042&&z*q[2]>.02)):v.burnt&&(Math.sin(x*23+y*9)+Math.sin(y*31+z*17)+Math.sin(z*27-x*13)>1.62||y<.40+.045*Math.sin(x*41)+.03*Math.sin(z*67))?hex('#6e5f58'):v.coat?(y>.875&&y<.915&&Math.abs(x)<.2||y<.335||(Math.abs(x)<.12&&y>1.15)?mul(RED,.72):RED):y<.752||(Math.abs(x)<.12&&y>1.16)?mul(RED,.8):RED,
    cut:(x,y,z,d)=>{const a=(Math.abs(x)-.20)*dl[0]+(y-1.13)*dl[1]-SL;const hem=HEM+.007*Math.sin(Math.atan2(z,x)*5)-y;const nk=y-(1.170-.4*Math.max(0,z)*.12);return Math.max(d,Math.abs(x)>.2&&(!v.coat||y>.7)?a:-1,hem,nk)}}),{lw:.0065}));
  const leg=s=>[cap('thigh'+s,o['thigh'+s],o['shin'+s],.080,.062),cap('shin'+s,o['shin'+s],o['foot'+s],.062,.057)];
  const both=(a,b)=>{const j=(k,T)=>{const o=new T(a[k].length+b[k].length);o.set(a[k]);o.set(b[k],a[k].length);return o},n=a.pos.length/3,bones=[...new Set([...a.bones,...b.bones])],wi=j('wi',Uint8Array);for(let i=0;i<wi.length;i++)wi[i]=bones.indexOf(i<a.wi.length?a.bones[a.wi[i]]:b.bones[b.wi[i-a.wi.length]]);const idx=j('idx',Uint32Array);for(let i=a.idx.length;i<idx.length;i++)idx[i]+=n;return{pos:j('pos',Float32Array),nor:j('nor',Float32Array),col:j('col',Float32Array),ww:j('ww',Float32Array),wi,idx,bones,rigid:false}};
  const trousers=s=>(mesh([ell('pelvis',[0,.79,0],[.140,.085,.095]),...leg(s)],{k:.012,grow:.004,cell:.0075*q,wk:.034,cut:(x,y,z,d)=>Math.max(d,.105-y,y-.80),color:(x,y)=>y<.125?mul(NAVY,.7):NAVY}));if(v.wild)A.part(...((m)=>[sdfGeo(m,{pat:9}),m])(mesh([...['L','R'].flatMap(s=>[cap('thigh'+s,o['thigh'+s],o['shin'+s],.060,.050),cap('shin'+s,o['shin'+s],o['foot'+s],.050,.040),box('foot'+s,[(s==='L'?1:-1)*HD.hipX,.034,.045],[.046,.032,.098],.030)])],{k:.016,cell:.0075*q,wk:.030,color:()=>[1,1,1],cut:(x,y,z,d)=>Math.max(d,-y)})));
  else A.part(...((m)=>[sdfGeo(m),m])(both(trousers('L'),trousers('R'))));
  const skin=()=>[1,1,1];
  A.part(...((m)=>[sdfGeo(m,{pat:9}),m])(mesh([cap('neck',[0,1.10,0],[0,1.30,0],.066,.062),ell('chest',[0,1.10,0],[.115,.066,.07])],{k:.02,cell:.006*q,color:skin,wk:.03})));
  for(const s of['L','R']){const F=sk.f[s],m=s==='L'?1:-1;const pr=[cap('uarm'+s,mixv(o['uarm'+s],o['farm'+s],v.wild?.02:.52),o['farm'+s],v.wild?.046:.040,.038),cap('farm'+s,o['farm'+s],o['hand'+s],.040*(v.fort?1.3:1),.029*(v.fort?1.15:1)),box('hand'+s,F.P(.046,0,0),[.044,.037,.0155],.0145,[F.f,F.a,F.n]),
      cap('hand'+s,F.P(.012,.012,.002),F.P(.024,.032,.004),.017,.013)];
    for(const[b,p,q,i,j]of F.seg)pr.push(cap(b,p,q,i===4?.0118:.0098-j*.0004,i===4?.0105:.0094-j*.0004));
    pr.slice(0,4).forEach(p=>p.wk=.034);A.part(...((m)=>[sdfGeo(m,{pat:9,lw:.0055}),m])(mesh(pr,{k:.0022,cell:.0034*(q>1?1.6:1),wk:.007,color:(x,y,z)=>{const q=[x,y,z],d=[];for(let i=0;i<5;i++){let m=1;for(const[,a,b,fi]of F.seg)if(fi===i){const v=sub(b,a),w=sub(q,a);let h=dot(w,v)/dot(v,v);h=h<0?0:h>1?1:h;m=Math.min(m,len(sub(w,mul(v,h))))}d.push(m)}d.sort((a,b)=>a-b);const root=dot(sub(q,F.P(.082,0,0)),F.f);return[d[0]<.02?Math.min(1,Math.max((d[1]-d[0])/.009,-root/.01)):1,1,1]}})));
    if(!v.wild)A.part(...((m)=>[sdfGeo(m),m])(mesh([box('foot'+s,[m*HD.hipX,.042,.045],[.050,.040,.105],.036),cap('foot'+s,[m*HD.hipX,.07,-.005],[m*HD.hipX,.125,-.005],.06,.063)],{k:.02,cell:.0065*q,color:(x,y)=>y<.022?SOLE:SHOE,cut:(x,y,z,d)=>Math.max(d,-y,y-.135)})))}
  // head
  const g=new THREE.SphereGeometry(.225,72,48),B=new Batch();B.add(g,{pat:10,lw:.0125,bone:'head',col:[1-(v.face||0)/16,1,1],m:new THREE.Matrix4().makeTranslation(...o.head)});const n=B.b.length;for(let i=0;i<n;i++)B.b[i]/=.225;
  // his own mark: a two-leaf sprout, ink, rooted inside the ball
  const h=o.head,t=(x,y,z)=>add(h,[x,y,z]);
  const k=B.sk();A.part(k.geo,k.m);
  if(v.ruban)A.part(...((m)=>[sdfGeo(m,{lw:.005,pat:11}),m])(mesh([cap('farmR',mixv(o.farmR,o.handR,.62),mixv(o.farmR,o.handR,.92),.046,.041),ell('farmR',add(mixv(o.farmR,o.handR,.80),[-.030,.036,.030]),[.036,.018,.026]),ell('farmR',add(mixv(o.farmR,o.handR,.86),[-.012,.030,.050]),[.018,.034,.014])],{k:.006,cell:.005*q,color:()=>hex('#ff2a2a')})));
  if(v.barbe){const R=.225,bc=hex('#5a3a34'),pr=[],n=9;for(let i=0;i<=n;i++){const a=-1.32+2.64*i/n,f=Math.cos(a),y=-.30-.42*f*f,r=Math.sqrt(1-y*y*.92);pr.push(ell('head',add(h,[Math.sin(a)*r*R*1.0,y*R*1.02,f*r*R*.93]),[.040+.012*f,.050+.034*f,.040]))}pr.push(ell('head',add(h,[0,-.98*R,.10]),[.085,.075,.060]),ell('head',add(h,[0,-1.18*R,.10]),[.045,.055,.040]));A.part(...((m)=>[sdfGeo(m,{lw:.0075,pat:11}),m])(mesh(pr,{k:.012,cell:.0075*q,color:(x,y,z)=>bc})))}
  if(v.hair){for(const[pr,op]of v.hair(h))A.part(...((m)=>[sdfGeo(m,{lw:.0075,pat:11}),m])(mesh(pr,op)));return A}
  const LM=a=>{const c=Math.cos(a),s=Math.sin(a);return[[c,s,0],[-s,c,0],[0,0,1]]};
  A.part(...((m)=>[sdfGeo(m,{lw:.003,pat:11}),m])(mesh([cap('head',t(0,.20,0),t(.004,.275,0),.013,.010),ell('head',t(.052,.312,0),[.058,.021,.026],LM(.55)),ell('head',t(-.036,.302,0),[.042,.017,.022],LM(-.62))],{k:.006,cell:.004,color:()=>hex('#1d2a35')})));
  return A}
// stone guardian ------------------------------------------------------------
const G=1.12;
export const GD={s:G,hipY:1.30*G,waistY:1.52*G,neckY:2.40*G,neckZ:.10*G,headY:2.60*G,headZ:.36*G,shX:.80*G,shY:2.28*G,ua:.86*G,fa:.84*G,hs:2.55*G,hipX:.36*G,th:.60*G,sh:.58*G};
export function boulder(r,h){// angular block with a few flat faces
  const g=new THREE.BoxGeometry(h[0]*2,h[1]*2,h[2]*2,2,2,2),p=g.attributes.position,mp={};
  for(let i=0;i<p.count;i++){const v=[p.getX(i)/h[0],p.getY(i)/h[1],p.getZ(i)/h[2]],k=v.map(q=>Math.round(q)).join();const c=v.map(q=>Math.abs(Math.round(q))).reduce((a,b)=>a+b);
    if(!mp[k]){const s=(c===3?.80:c===2?.93:1.10);mp[k]=v.map(q=>q*s+(r()-.5)*.20)}p.setXYZ(i,mp[k][0]*h[0],mp[k][1]*h[1],mp[k][2]*h[2])}return g}
export function guardian(v={}){const sk=new Skeleton(GD),o=sk.o,r=rng(v.seed||77),B=new Batch(),A=new Actor(sk);
  const C=(v.col||['#6d7590','#626a86','#777e97','#5a617c','#6a6f86']).map(hex);
  const M=(c,R)=>{const m=new THREE.Matrix4();if(R)m.makeBasis(...R.map(q=>new THREE.Vector3(...q)));m.setPosition(...c);return m};
  const bl=(bone,c,h,R,col)=>B.add(boulder(r,h),{m:M(c,R),bone,col:col||C[r()*5|0],pat:2,lw:.016,flat:1,snow:R?.93:.86});
  const limb=(bone,a,b,ra,rb,n,seed)=>{const d=norm(sub(b,a)),x=norm(cross(d,[0.1,.2,1])),z=cross(x,d);for(let i=0;i<n;i++){const t=(i+.5)/n,c=mixv(a,b,t),w=ra+(rb-ra)*t,l=len(sub(b,a))/n*.56;const q=axis(d,r()*.5-.25);const R=[mm(q,[x,d,z])[0],d,mm(q,[x,d,z])[2]];bl(bone,add(c,mul(x,(r()-.5)*.05)),[w*(.95+r()*.15),l,w*(.9+r()*.15)],R);
      const s=add(c,add(mul(x,(r()<.5?-1:1)*w*.75),mul(z,(r()-.5)*w)));bl(bone,s,[w*.42,l*.6,w*.5],R)}};
  const s=G;
  bl('pelvis',[0,1.36*s,0],[.46*s,.19*s,.33*s]);bl('pelvis',[.22*s,1.22*s,.08],[.2*s,.14*s,.26*s]);bl('pelvis',[-.22*s,1.22*s,.08],[.2*s,.14*s,.26*s]);
  bl('chest',[0,1.68*s,.02],[.50*s,.20*s,.36*s]);bl('chest',[.26*s,1.98*s,.10],[.36*s,.24*s,.38*s]);bl('chest',[-.26*s,1.98*s,.10],[.36*s,.24*s,.38*s]);bl('chest',[0,2.22*s,-.10],[.62*s,.24*s,.40*s]);
  bl('chest',[.30*s,2.36*s,-.05],[.30*s,.14*s,.30*s]);bl('chest',[-.30*s,2.36*s,-.05],[.30*s,.14*s,.30*s]);bl('chest',[0,1.80*s,.34*s],[.17*s,.16*s,.12*s]);bl('chest',[0,2.05*s,-.45*s],[.40*s,.35*s,.18*s]);
  for(const q of['L','R']){const m=q==='L'?1:-1;bl('chest',add(o['uarm'+q],[m*.02,.05,-.06]),[.29*s,.23*s,.29*s]);bl('uarm'+q,add(o['uarm'+q],[m*.05,-.06,0]),[.24*s,.24*s,.24*s]);bl('chest',add(o['uarm'+q],[m*.22*s,.10*s,-.05]),[.18*s,.15*s,.22*s]);
    limb('uarm'+q,add(o['uarm'+q],mul(sk.f[q].f,.2*s)),o['farm'+q],.20*s,.17*s,3);limb('farm'+q,o['farm'+q],o['hand'+q],.20*s,.23*s,4);
    const F=sk.f[q],R=[F.f,F.a,cross(F.f,F.a)],k=GD.hs;B.add(boulder(r,[.050*k,.046*k,.021*k]),{m:M(F.P(.048,0,-.006),R),bone:'hand'+q,col:C[0],pat:2,flat:1,lw:.014});B.add(boulder(r,[.026*k,.044*k,.014*k]),{m:M(F.P(.05,0,-.026),R),bone:'hand'+q,col:C[2],pat:2,flat:1,lw:.012});
    for(const[b,p,e,i,j]of F.seg){const d=norm(sub(e,p)),R2=[d,F.a,cross(d,F.a)];B.add(boulder(r,[len(sub(e,p))*.56,.0105*k,.0105*k]),{m:M(mixv(p,e,.5),R2),bone:b,col:C[(i+j)%5],pat:2,flat:1,lw:.010})}
    limb('thigh'+q,o['thigh'+q],o['shin'+q],.24*s,.20*s,2);limb('shin'+q,o['shin'+q],add(o['foot'+q],[0,.05,0]),.21*s,.25*s,3);bl('shin'+q,add(o['shin'+q],[0,.02,.16*s]),[.15*s,.13*s,.10*s]);
    bl('foot'+q,[o['foot'+q][0],.10*s,.10*s],[.24*s,.12*s,.34*s]);for(let i=-1;i<2;i++)bl('foot'+q,[o['foot'+q][0]+i*.15*s,.06*s,.44*s],[.075*s,.07*s,.10*s])}
  // head: heavy brow, small bright eyes, jaw with teeth
  const h=o.head,H=(x,y,z)=>add(h,[x*s,y*s,z*s]);
  bl('head',H(0,.20,0),[.25*s,.16*s,.25*s]);bl('head',H(0,.02,-.02),[.23*s,.14*s,.21*s],0,hex('#3b4058'));bl('head',H(.12,.125,.20),[.135*s,.05*s,.10*s],axis([0,0,1],.20));bl('head',H(-.12,.125,.20),[.135*s,.05*s,.10*s],axis([0,0,1],-.20));
  bl('head',H(0,.02,.23),[.05*s,.09*s,.06*s]);bl('head',H(.17,-.02,.14),[.07*s,.08*s,.10*s]);bl('head',H(-.17,-.02,.14),[.07*s,.08*s,.10*s]);bl('head',H(0,-.17,.10),[.21*s,.075*s,.18*s]);
  for(const x of[-.09,-.03,.03,.09])bl('head',H(x,-.085,.225),[.022*s,.035*s,.02*s],0,hex('#c9cfdd'));
  const EY=new THREE.BoxGeometry(.10*s,.036*s,.04);for(const m of[1,-1])B.add(EY,{m:M(H(m*.105,.055,.195),axis([0,0,1],m*.16)),bone:'head',pat:5,col:hex(v.eye||'#ffb43d'),lw:.008});
  // two stone horns, a sacred rope with paper, a small pine on the shoulder
  for(const m of v.horn===1?[0]:[1,-1]){B.add(new THREE.ConeGeometry((v.horn===1?.10:.075)*s,(v.horn===1?.55:.36)*s,5),{m:M(v.horn===1?H(0,.48,.14):H(m*.21,.40,.02),v.horn===1?axis([1,0,0],.35):v.horn===3?axis([0,0,1],-m*1.25):axis([0,0,1],-m*.5)),bone:'head',col:C[3],pat:2,flat:1,lw:.012})}
  const T=new THREE.TorusGeometry(1,.17,10,44);{const p=T.attributes.position,u=T.attributes.uv;const m=M([0,1.53*s,.02],axis([1,0,0],Math.PI/2));m.scale(new THREE.Vector3(.53*s,.40*s,.5*s));const b0=B.v;B.add(T,{m,bone:'pelvis',col:hex('#d9c9a0'),pat:6,lw:.013});for(let i=0;i<p.count;i++){B.b[(b0+i)*3]=u.getX(i)*3;B.b[(b0+i)*3+1]=u.getY(i)*3}}
  for(const a of[-1.05,-.35,.35,1.05,2.2,-2.2]){const x=Math.sin(a)*.56*s,z=Math.cos(a)*.45*s+.03;for(let i=0;i<3;i++)B.add(new THREE.BoxGeometry(.11*s,.13*s,.012),{m:M([x+(i%2?.03:-.03)*s,(1.40-i*.12)*s,z],axis([0,1,0],a)),bone:'pelvis',col:hex('#eef0f6'),lw:.008})}
  const p0=add(o.uarmL,[.06*s,.30*s,-.16*s]);B.add(new THREE.CylinderGeometry(.02,.03,.2,6),{m:M(p0),bone:'chest',col:hex('#4a3340'),lw:.008});for(let i=0;i<3;i++)B.add(new THREE.ConeGeometry(.20-.05*i,.22,8),{m:M(add(p0,[.0,.16+i*.13,0])),bone:'chest',col:hex('#35566a'),flat:1,lw:.012,snow:.6});
  const k=B.sk();A.part(k.geo,k.m);return A}
// props -----------------------------------------------------------------------
export const CS=1.28;
export function cup(){const g=new THREE.Group(),B=new Batch(),pts=[[0,-.042],[.030,-.042],[.035,-.036],[.040,.043],[.036,.043],[.033,.030],[0,.030]].map(p=>new THREE.Vector2(...p));
  B.add(new THREE.LatheGeometry(pts,36),{col:hex('#f2c14a'),lw:.0045});B.add(new THREE.TorusGeometry(.021,.0052,8,20),{col:hex('#f2c14a'),lw:.0035,m:new THREE.Matrix4().makeTranslation(0,.0,.055).multiply(new THREE.Matrix4().makeRotationY(Math.PI/2))});
  B.add(new THREE.CylinderGeometry(.0405,.0405,.006,36,1,true),{col:hex('#fff3d8'),lw:0,m:new THREE.Matrix4().makeTranslation(0,.034,0)});B.add(new THREE.CircleGeometry(.0355,30),{col:hex('#8a4a2a'),lw:0,m:new THREE.Matrix4().makeTranslation(0,.0335,0).multiply(new THREE.Matrix4().makeRotationX(-Math.PI/2))});B.p=B.p.map(v=>v*CS);B.t=B.t.map(()=>11);g.add(pair(B.geo()));return g}
export const RR=.034;
export function rod(a,b,seed,ja,jb){// piece of the staff from a to b along +y; ja/jb = broken ends
  const r=rng(seed),L=b-a,g=new THREE.CylinderGeometry(RR,RR,L,14,Math.ceil(L*12)),p=g.attributes.position;const j=[...Array(15)].map(()=>r());j[14]=j[0];
  for(let i=0;i<p.count;i++){let y=p.getY(i)+L/2;const t=((Math.atan2(p.getX(i),p.getZ(i))/6.2832+1)%1)*14|0;if(jb&&y>L-.001)y+=(j[t]*.24-.10)*(Math.hypot(p.getX(i),p.getZ(i))>.001?1:.3);if(ja&&y<.001)y-=(j[t]*.24-.10)*(Math.hypot(p.getX(i),p.getZ(i))>.001?1:.3);p.setY(i,y+a)}g.computeVertexNormals();
  const B=new Batch();B.add(g,{col:hex('#a9714a'),pat:7,lw:.007});for(const y of[.03,.75,1.42,2.05,2.95,3.27])if(y>a+.02&&y<b-.02)B.add(new THREE.CylinderGeometry(RR*1.18,RR*1.18,.05,14),{col:hex('#d8a642'),lw:.007,m:new THREE.Matrix4().makeTranslation(0,y,0)});return pair(B.geo())}
