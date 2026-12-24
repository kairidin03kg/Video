// Small things of the dinosaur film: the desk that breaks, the hoop, the chalk drawing, the star and the fireball.
import {THREE,hex,Batch,pair} from '../engine.js'; import {rng,mul,mix,mixv,clamp} from '../geo.js'; import {classroom,chairGeo} from '../sets.js';
const H=hex,T=(x,y,z,ry=0,rx=0,rz=0)=>new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z),S=(m,a,b,c)=>m.multiply(new THREE.Matrix4().makeScale(a,b,c));
const Bx=(x,y,z)=>new THREE.BoxGeometry(x,y,z),Cy=(a,b,h,n=12)=>new THREE.CylinderGeometry(a,b,h,n),STEEL=H('#5c6b80'),WHITE=H('#f4efe6');
export const classeD=()=>classroom({bare:1});
export const chaiseD=()=>{const B=new Batch();chairGeo(B,T(0,0,0));return pair(B.geo())};
// one half of the desk; the origin is the outer edge of the top, the broken side is on +x (s=1) or -x (s=-1)
const half=s=>()=>{const B=new Batch(),r=rng(5),p=[[0,-.29],[.565,-.29]];for(let i=1;i<9;i++)p.push([.575+(i%2?.055:-.045)+.03*(r()-.5),-.29+i*.0645]);p.push([.565,.29],[0,.29]);
  for(const[y,h,c,q]of[[.70,.045,'#d9ae78',1],[.585,.11,'#b98352',.92]]){const Sh=new THREE.Shape(p.map(([a,b])=>new THREE.Vector2(a*(q<1?.97:1)*s,b*q))),g=new THREE.ExtrudeGeometry(Sh,{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);B.add(g,{col:H(c),pat:7,lw:.009,flat:1,m:T(-.575*s*0,y-.72,0)})}
  for(const z of[-.23,.23])B.add(Bx(.035,.70,.035),{col:STEEL,lw:.006,m:T(s*.075,.35-.72,z)});return pair(B.geo())};
export const demiG=half(1),demiD=half(-1);
export const pupitre=()=>{const B=new Batch();B.add(Bx(1.15,.045,.58),{col:H('#d9ae78'),pat:7,lw:.009,m:T(0,.72,0)});B.add(Bx(1.05,.12,.50),{col:H('#b98352'),lw:.007,m:T(0,.64,0)});for(const a of[-.5,.5])for(const b of[-.23,.23])B.add(Bx(.035,.70,.035),{col:STEEL,lw:.006,m:T(a,.35,b)});return pair(B.geo())};
export const PANIER=[-11,3.02];
export const gorge=()=>{const B=new Batch();B.add(new THREE.SphereGeometry(1,20,14),{col:H('#3a1420'),pat:5,lw:0});return pair(B.geo())};
export const panier=()=>{const B=new Batch(),[x,y]=PANIER;B.add(Cy(.09,.11,3.6,12),{col:STEEL,lw:.012,m:T(x-1.35,1.8,0)});B.add(Bx(.95,.10,.10),{col:STEEL,lw:.010,m:T(x-.9,3.5,0)});B.add(Bx(.06,1.15,1.8),{col:WHITE,lw:.014,m:T(x-.47,3.55,0)});for(const[a,b,c,d]of[[.56,0,.05,.62],[-.0,0,.05,.62]])B.add(Bx(.02,c,d),{col:H('#d8402f'),lw:0,m:T(x-.43,3.2+a*.8,b)});for(const z of[-.29,.29])B.add(Bx(.02,.50,.05),{col:H('#d8402f'),lw:0,m:T(x-.43,3.42,z)});
  B.add(new THREE.TorusGeometry(.36,.026,8,30),{col:H('#e8743a'),lw:.010,m:T(x,y,0,0,Math.PI/2)});for(let i=0;i<14;i++)for(const q of[1,-1])for(let k=0;k<3;k++){const a=(i+q*k*.5)/14*6.283,b=(i+q*(k+1)*.5)/14*6.283,R=[.36,.31,.27,.25],A=new THREE.Vector3(x+Math.cos(a)*R[k],y-k*.17,Math.sin(a)*R[k]),E=new THREE.Vector3(x+Math.cos(b)*R[k+1],y-(k+1)*.17,Math.sin(b)*R[k+1]),d=E.clone().sub(A),m=new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize()));m.setPosition(...A.add(E).multiplyScalar(.5).toArray());B.add(Cy(.010,.010,d.length(),5),{col:WHITE,lw:.004,m})}return pair(B.geo())};
// ---- chalk: strokes in metres of the board (centre 0,0), drawn in order
const curve=(P,n)=>{const c=new THREE.CatmullRomCurve3(P.map(([x,y])=>new THREE.Vector3(x-.72,y-.02,0)),false,'catmullrom',.45);return c.getSpacedPoints(n).map(v=>[v.x,v.y])};
const ring=(x,y,r,n=18,k=1)=>[...Array(n+1)].map((_,i)=>[x+Math.cos(i/n*6.283*k+.6)*r,y+Math.sin(i/n*6.283*k+.6)*r]);
export const DINO=[curve([[.50,.27],[.62,.285],[.80,.275],[.95,.27],[.99,.33],[.96,.42],[.86,.47],[.72,.50],[.66,.55],[.57,.53],[.47,.45],[.36,.33],[.22,.27],[.02,.26],[-.18,.23],[-.42,.14],[-.72,.07],[-.98,.10],[-1.18,.20]],70),curve([[-1.18,.20],[-.95,.03],[-.66,-.05],[-.44,-.10],[-.40,-.22],[-.46,-.32],[-.36,-.43],[-.38,-.53],[-.20,-.53],[-.25,-.42],[-.21,-.29],[-.10,-.21],[.02,-.20],[.05,-.30],[-.01,-.40],[.08,-.53],[.25,-.53],[.18,-.40],[.21,-.26],[.28,-.12],[.38,.0],[.46,.12],[.58,.17],[.78,.165],[.93,.18],[.95,.24]],90),
  curve([[-.30,.14],[-.34,.04]],6),curve([[-.10,.20],[-.13,.08]],6),curve([[.06,.22],[.03,.08]],6),curve([[.36,.07],[.45,.01],[.50,.02],[.53,-.05]],12),[...Array(11)].map((_,i)=>[(.60+i*.036)-.72,(i%2?.215:.275)-.02]),ring(.73-.72,.42-.02,.034,12)];
export const BOULE=[ring(1.18,.20,.17,26),ring(1.18,.20,.10,18,1.4),...[[.02,.19,.62,.40],[.12,.14,.72,.27],[-.06,.18,.44,.46],[.17,.04,.60,.12],[-.14,.12,.24,.42]].map(([a,b,c,d])=>[[1.18+a,.20+b],[1.18+(a+c)*.5+.02,.20+(b+d)*.5-.01],[1.18+c,.20+d]])];
const PTS=L=>{const o=[];L.forEach(s=>s.forEach((p,i)=>o.push([p[0],p[1],i?1:0])));return o};
// how far the chalk has gone (0..1 of the way) and where its tip is
export const tip=(L,k)=>{const P=PTS(L),x=clamp(k)*(P.length-1),i=Math.min(P.length-2,x|0),f=x-i;return[mix(P[i][0],P[i+1][0],f),mix(P[i][1],P[i+1][1],f)]};
export const craie=(L,col='#f4efe6',wd=.026)=>()=>{const P=PTS(L),r=rng(3),p=[],ix=[],n=[],c=[];for(let i=1;i<P.length;i++){if(!P[i][2])continue;const[a,b]=[P[i-1],P[i]],d=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...d)||1,q=wd*.5*(.75+.5*r()),N=[-d[1]/l*q,d[0]/l*q],e=[d[0]/l*wd*.25,d[1]/l*wd*.25],k=p.length/3;p.push(a[0]-e[0]+N[0],a[1]-e[1]+N[1],0,a[0]-e[0]-N[0],a[1]-e[1]-N[1],0,b[0]+e[0]+N[0],b[1]+e[1]+N[1],0,b[0]+e[0]-N[0],b[1]+e[1]-N[1],0);ix.push(k,k+1,k+2,k+2,k+1,k+3);n.push([i/(P.length-1),Math.min(a[0],b[0])])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();const B=new Batch();B.add(g,{col:H(col),pat:5,lw:0});const G=pair(B.geo(),undefined,false),M=G.children[0];M.userData.noshadow=1;const full=M.geometry.index.array.slice();
  // k: part already drawn; gone(x): what the sponge has not reached yet
  G.show=(k,keep=()=>true)=>{const A=M.geometry.index.array;let j=0;n.forEach(([u,x],i)=>{if(u<=k&&keep(x)){for(let q=0;q<6;q++)A[j++]=full[i*6+q]}});M.geometry.index.needsUpdate=true;M.geometry.setDrawRange(0,j)};return G};
export const craieDino=craie(DINO),craieBoule=craie(BOULE,'#ffd27a',.030);
export const batonnet=()=>{const B=new Batch();B.add(Cy(.011,.011,.07,8),{col:WHITE,lw:.004});return pair(B.geo())};
export const eponge=()=>{const B=new Batch();B.add(Bx(.13,.26,.05),{col:H('#5b8fd0'),lw:.007});B.add(Bx(.125,.255,.03),{col:H('#d9cdb8'),lw:.004,m:T(0,0,-.035)});return pair(B.geo())};
// ---- light in the sky: flat shapes, unlit, that must be turned to the camera
const flat=(B,p,col,z)=>{const Sh=new THREE.Shape(p.map(([a,b])=>new THREE.Vector2(a,b)));B.add(new THREE.ShapeGeometry(Sh),{col:H(col),pat:5,lw:0,m:T(0,0,z)})};
const noSh=G=>{G.traverse(o=>{o.userData.noshadow=1});return G};
export const etoile=()=>{const B=new Batch(),s=(R,r,n)=>[...Array(n*2)].map((_,i)=>{const a=i/(n*2)*6.283+1.571,q=i%2?r:(i%4?R*.62:R);return[Math.cos(a)*q,Math.sin(a)*q]});B.add(new THREE.CircleGeometry(.62,30),{col:H('#5f78c4'),pat:5,lw:0,m:T(0,0,-.02)});B.add(new THREE.CircleGeometry(.40,30),{col:H('#8fa8e0'),pat:5,lw:0,m:T(0,0,-.01)});flat(B,s(1,.13,4),'#fffaf0',0);B.add(new THREE.CircleGeometry(.20,24),{col:H('#fffdf4'),pat:5,lw:0,m:T(0,0,.01)});return noSh(pair(B.geo(),undefined,false))};
// head at the origin, radius 1, tail towards +y; three drawings of the flames, shown in turn
export const feuD=()=>{const G=new THREE.Group();G.v=[0,1,2].map(j=>{const B=new Batch(),r=rng(30+j),sh=(R,L,n,c,z)=>{const p=[];for(let i=0;i<=20;i++){const a=Math.PI+Math.PI*i/20;p.push([Math.cos(a)*R,Math.sin(a)*R])}for(let i=1;i<n;i++){const u=i/n,x=R*(1-2*u),e=1-Math.abs(2*u-1);p.push([x*(i%2?1.02:.72)*(1-.25*e),i%2?L*(.30+.70*e)*(.72+.42*r()):L*(.10+.30*e)*(.8+.3*r())])}flat(B,p,c,z)};
    sh(1.28,5.4,13,'#d8402f',0);sh(1.10,4.0,11,'#f0803a',.03);sh(.88,2.7,9,'#ffc24a',.06);sh(.62,1.5,7,'#fff3c8',.09);const g=pair(B.geo(),undefined,false);G.add(g);return g});G.tick=i=>G.v.forEach((g,j)=>g.visible=(((i|0)%3)+3)%3===j);return noSh(G)};
// small fixed stars all round, thinner towards the horizon
export const astres=()=>{const B=new Batch(),r=rng(12);for(let i=0;i<260;i++){const a=r()*6.283,y=.10+.88*r(),q=Math.sqrt(1-y*y),p=new THREE.Vector3(Math.cos(a)*q,y,Math.sin(a)*q),m=new THREE.Matrix4().lookAt(new THREE.Vector3(),p,new THREE.Vector3(0,1,.01)).setPosition(p.clone().multiplyScalar(330));const s=.35+1.1*r()*r();B.add(new THREE.CircleGeometry(s,16),{col:H(i%5?'#e8eefc':'#ffe3b8'),pat:5,lw:0,m})}return noSh(pair(B.geo(),undefined,false))};
// the star, one evening after another
const etl=(x,y,R)=>[...Array(9)].map((_,i)=>{const a=Math.PI/2+i*Math.PI/4,q=i%2?R*.34:R;return[x+Math.cos(a)*q,y+Math.sin(a)*q]});
export const ETS=[etl(-1.62,.06,.055),etl(-1.28,.06,.10),etl(-.74,.06,.18),etl(.06,.06,.30)];
export const craieEts=craie(ETS,'#fff6d8',.028);
