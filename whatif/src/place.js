import {THREE,hex,Batch,pair,toon,sky,U} from './engine.js'; import {rng} from './geo.js'; import {boulder} from './cast.js';
const T=(x,y,z,ry=0,rx=0,rz=0)=>new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z);
const Bx=(x,y,z)=>new THREE.BoxGeometry(x,y,z), SN=[.86,.91,.98], SNs=[.78,.84,.95];
export function place(){const G=new THREE.Group(),r=rng(5);let B=new Batch();
  const s=new THREE.Mesh(new THREE.IcosahedronGeometry(400,3),sky);s.frustumCulled=false;s.renderOrder=-10;s.userData.noshadow=1;G.add(s);
  {const F=new Batch(),g=new THREE.PlaneGeometry(170,170,4,4);F.add(g,{m:T(0,0,0,0,-Math.PI/2),pat:3,lw:0});G.add(pair(F.geo(),toon,false))}
  const wood=hex('#7a4650'),woodD=hex('#5a3546'),roofC=hex('#46547a'),stone=hex('#8189a4'),paper=hex('#ffd08a');
  // tiled roof: a curved profile pushed along the ridge
  const roof=(L,W,H,m,ov=1)=>{for(const sd of[1,-1]){const nu=34,nv=9,g=new THREE.PlaneGeometry(1,1,nu,nv),p=g.attributes.position,b=[];for(let i=0;i<p.count;i++){const u=p.getX(i)+.5,v=.5-p.getY(i),e=Math.pow(Math.abs(u-.5)*2,3)*.09*L*.35*v;const x=(u-.5)*L*(1+.06*v),z=sd*v*W,y=H*Math.pow(1-v,1.7)+e;p.setXYZ(i,x,y,z);b.push(x,v*W*1.2,0)}
      if(sd<0){const q=g.index.array;for(let i=0;i<q.length;i+=3){const t=q[i];q[i]=q[i+1];q[i+1]=t}}g.computeVertexNormals();const n0=B.b.length;B.add(g,{col:roofC,pat:4,lw:0,m});for(let i=0;i<b.length;i++)B.b[n0+i]=b[i];
      B.add(g,{col:hex('#241f38'),lw:0,m:m.clone().multiply(T(0,-.10,0))});{const a=B.i,n=g.index.count;for(let i=a.length-n;i<a.length;i+=3){const t=a[i];a[i]=a[i+1];a[i+1]=t}}
      // eave edge and rafters
      for(let i=0;i<nu;i+=1){const u=i/(nu-1),e=Math.pow(Math.abs(u-.5)*2,3)*.09*L*.35;B.add(Bx(.10,.12,.7),{col:woodD,lw:.012,m:m.clone().multiply(T((u-.5)*L*1.05,e-.14,sd*(W-.36)))});B.add(new THREE.CylinderGeometry(.075,.075,.10,8),{col:hex('#66749c'),lw:.012,m:m.clone().multiply(T((u-.5)*L*1.05,e+.0,sd*(W+.02),0,Math.PI/2))})}}
    B.add(Bx(L*.99,.34,.36),{col:hex('#53628c'),lw:.02,m:m.clone().multiply(T(0,H+.1,0))});B.add(Bx(L*.98,.10,.40),{col:SN,lw:.02,m:m.clone().multiply(T(0,H+.31,0))});for(const e of[1,-1])B.add(Bx(.35,.75,.42),{col:hex('#53628c'),lw:.02,m:m.clone().multiply(T(e*L*.5,H+.3,0,0,0,e*-.25))})};
  // main hall, on the side opposite the camera
  const hall=(x,z,ry,L)=>{const m=T(x,0,z,ry),a=(g,o,M)=>B.add(g,{...o,m:m.clone().multiply(M)});
    a(Bx(L+2.4,.9,7.5),{col:stone,pat:2,lw:.02},T(0,.45,0));for(let i=0;i<4;i++)a(Bx(4.4,.225,.36),{col:i%2?stone:hex('#8f97b2'),lw:.012},T(0,.11+.225*i,4.75-.33*i));for(let i=0;i<4;i++)a(Bx(4.0,.05,.26),{col:SNs,lw:0},T(.3,.235+.225*i,4.78-.33*i));
    a(Bx(L+2.2,.06,.7),{col:SN,lw:.012},T(0,.93,3.38));a(Bx(L,3.6,.2),{col:hex('#2b2740'),lw:0},T(0,2.7,.9));
    const n=7;for(let i=0;i<=n;i++){const X=(i/n-.5)*L;a(new THREE.CylinderGeometry(.21,.23,3.7,14),{col:wood,pat:1,lw:.016},T(X,2.75,2.7));a(Bx(.6,.2,.6),{col:stone,lw:.014},T(X,1.0,2.7));a(Bx(.34,.24,1.3),{col:woodD,lw:.014},T(X,4.5,2.7));a(Bx(1.0,.2,.34),{col:woodD,lw:.014},T(X,4.68,2.8));
      if(i<n){const w=L/n,X2=X+w/2,lit=[1,2,3,4,5].includes(i);a(Bx(w-.5,2.5,.08),{col:lit?(i===3?hex('#ffc470'):paper):hex('#3c3856'),pat:lit?5:0,lw:.012},T(X2,2.35,1.06));for(let k=1;k<4;k++)a(Bx(.05,2.5,.12),{col:woodD,lw:0},T(X2+(k/4-.5)*(w-.5),2.35,1.08));for(let k=0;k<5;k++)a(Bx(w-.5,.05,.12),{col:woodD,lw:0},T(X2,1.25+k*.55,1.08));
        if(i!==3){a(Bx(w-.4,.09,.09),{col:wood,lw:.01},T(X2,1.75,2.75));a(Bx(w-.4,.09,.09),{col:wood,lw:.01},T(X2,1.3,2.75))}
        a(new THREE.SphereGeometry(.24,14,10),{col:hex('#ff9d4a'),pat:5,lw:.014},T(X2,3.75,2.9).multiply(new THREE.Matrix4().makeScale(1,1.25,1)));a(new THREE.CylinderGeometry(.13,.13,.06,10),{col:woodD,lw:.01},T(X2,4.05,2.9))}}
    a(Bx(L+.8,.34,.3),{col:wood,pat:0,lw:.016},T(0,4.25,2.7));roof(L+3.4,5.6,3.1,m.clone().multiply(T(0,4.95,0)))};
  hall(-17,2.5,Math.PI/2,19);
  // courtyard walls with a tiled cap
  const wall=(x,z,ry,L)=>{const m=T(x,0,z,ry),a=(g,o,M)=>B.add(g,{...o,m:m.clone().multiply(M)});a(Bx(L,.6,.7),{col:stone,pat:2,lw:.018},T(0,.3,0));a(Bx(L,2.0,.45),{col:hex('#a9a9c0'),lw:.014},T(0,1.6,0));for(let X=-L/2;X<L/2;X+=2.6)a(Bx(.16,2.0,.52),{col:woodD,lw:.01},T(X,1.6,0));roof(L,.85,.42,m.clone().multiply(T(0,2.62,0)))};
  wall(-9,-14,0,17);wall(9,-14,0,11);wall(-10,21,0,16);wall(9.5,21,0,14);wall(16,3.5,Math.PI/2,34);
  // gate behind the hero
  const gate=(z,h)=>{for(const m of[1,-1]){B.add(new THREE.CylinderGeometry(.24,.28,h,14),{col:hex('#8d4650'),pat:1,lw:.018,m:T(m*2.2+1.4,h/2,z)});B.add(Bx(.8,.4,.8),{col:stone,lw:.016,m:T(m*2.2+1.4,.2,z)})}B.add(Bx(5.6,.32,.34),{col:hex('#8d4650'),lw:.016,m:T(1.4,h*.78,z)});B.add(Bx(6.6,.4,.5),{col:hex('#7a3d4a'),lw:.018,m:T(1.4,h*1.0,z)});B.add(Bx(7.0,.14,.66),{col:SN,lw:.02,m:T(1.4,h+.26,z)});B.add(Bx(.7,.9,.12),{col:hex('#3a3350'),lw:.014,m:T(1.4,h*.89,z+.12)})};gate(-14,4.6);
  // stone lanterns
  const L=[[-4.6,-2.6],[-4.6,6.6],[4.9,-4.2],[4.9,8.6]];L.forEach(([x,z],i)=>{const a=(g,y,o={},q={})=>B.add(g,{col:stone,pat:2,lw:.013,flat:1,...o,m:T(x,y,z,.4*i)});a(new THREE.CylinderGeometry(.34,.42,.25,6),.12);a(new THREE.CylinderGeometry(.13,.17,.85,8),.65);a(new THREE.CylinderGeometry(.34,.2,.2,6),1.15);a(new THREE.CylinderGeometry(.22,.22,.36,6),1.42,{col:hex('#ffb85a'),pat:5});for(let k=0;k<6;k++){const t=k/6*6.283+.4*i;B.add(Bx(.06,.38,.06),{col:stone,lw:.01,m:T(x+Math.sin(t)*.23,1.42,z+Math.cos(t)*.23)})}
    a(new THREE.ConeGeometry(.52,.36,6),1.78);a(new THREE.ConeGeometry(.45,.30,6),1.90,{col:SN,pat:0});a(new THREE.SphereGeometry(.09,8,6),2.10);U.uLamp.value[i].set(x,1.3,z,1.5)});
  for(let i=0;i<4;i++)U.uLamp.value[4+i].set(-12.6,2.4,-4.2+i*4.6,7);
  // pines
  const pine=(x,z,h)=>{const n=6;B.add(new THREE.CylinderGeometry(.06*h/4,.13*h/4,h*.5,7),{col:hex('#4a3546'),lw:.02,m:T(x,h*.2,z)});for(let i=0;i<n;i++){const t=i/n,R=h*.26*(1-t*.82),y=h*(.24+t*.66),k=15;const cone=(R,H,dy,col,jag)=>{const g=new THREE.ConeGeometry(R,H,k,1),p=g.attributes.position,js=[...Array(k)].map((_,q)=>1+(q%2?-.20:.08)+(r()-.5)*jag);for(let q=0;q<p.count;q++){if(p.getY(q)<0&&Math.hypot(p.getX(q),p.getZ(q))>.01){const a=(Math.round((Math.atan2(p.getX(q),p.getZ(q))/6.28318+1)*k)%k),f=js[a];p.setXYZ(q,p.getX(q)*f,p.getY(q)-(f-1)*H*.5,p.getZ(q)*f)}}B.add(g,{col,flat:1,lw:.03,m:T(x+(r()-.5)*.06*h,y+dy,z+(r()-.5)*.06*h,r()*6)})};
      cone(R,h*.30,0,hex(['#34506a','#2f4862','#3a5872'][i%3]),.35);cone(R*.72,h*.20,h*.065,SN,.7)}};
  for(const p of[[-9,-18,9],[-14,-17,11],[-4.5,-19,8],[7,-18,10],[12,-17,8.5],[-20,-13,12],[-6,25,9],[-12,24,11],[3,26,10],[10,25,9],[20,-6,10],[21,3,12],[20,11,9],[-25,16,13],[-26,-9,14],[-23,22,12],[16,-20,11],[-8.4,-9.5,5.2],[-9.5,15,5.6],[11,-9,5],[11.5,14,5.5]])pine(...p);
  // pagoda past the wall behind the guardian
  for(let i=0;i<4;i++){const w=5.2-i*.75,y=1.2+i*3.1;B.add(Bx(w,2.6,w),{col:hex('#7a4650'),lw:.03,m:T(-7.5,y+1.2,40)});for(let k=0;k<3;k++)B.add(Bx(w*.2,1.5,.1),{col:paper,pat:5,lw:.02,m:T(-7.5+(k-1)*w*.28,y+1.1,40-w/2-.03)});roof(w+2.6,(w+2.6)/2,1.3,T(-7.5,y+2.5,40))}B.add(new THREE.CylinderGeometry(.06,.16,3.6,8),{col:hex('#53628c'),lw:.03,m:T(-7.5,15.8,40)});
  // drifts, stones
  for(const[x,z,a,h]of[[-7.2,-1.6,1.6,.42],[-6.6,-6,2.8,.7],[-7,10,2.6,.6],[6.8,1.5,2.4,.5],[7.4,-6,3,.8],[7,9,3,.7],[-3.5,-12.6,3.5,.8],[6.5,-12.6,3.4,.8],[-5,19.8,4,.9],[6,19.8,4,.9]]){const g=new THREE.SphereGeometry(1,26,12,0,6.2832,0,1.5708),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=Math.atan2(p.getX(i),p.getZ(i)),f=1+.16*Math.sin(t*3+x)+.08*Math.sin(t*7+z);p.setXYZ(i,p.getX(i)*f*a,p.getY(i)*h-.04,p.getZ(i)*f*a*.7)}g.computeVertexNormals();B.add(g,{col:SN,lw:.016,m:T(x,0,z)})}
  for(let i=0;i<16;i++){const a=r()*6.28,R=5.2+r()*4,k=.12+r()*.34;if(Math.cos(a)>.35)continue;B.add(boulder(r,[k*1.3,k,k]),{col:stone,pat:2,flat:1,lw:.014,snow:.7,m:T(Math.cos(a)*R,k*.5,2+Math.sin(a)*R,r()*6)})}
  // broom leaning, buckets, weapon rack near the lens side
  G.yard=pair(B.geo());G.add(G.yard);
  // open country: a road between pines, drifts, stones and a far gate
  B=new Batch();{const q=rng(41);for(let i=0;i<46;i++){const sd=i%2?1:-1,z=-44+i*2.1+q()*1.4,x=sd*(5.2+q()*q()*13);pine(x,z,4.6+q()*6)}
    const drift=(x,z,a,h)=>{const g=new THREE.SphereGeometry(1,26,12,0,6.2832,0,1.5708),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=Math.atan2(p.getX(i),p.getZ(i)),f=1+.16*Math.sin(t*3+x)+.08*Math.sin(t*7+z);p.setXYZ(i,p.getX(i)*f*a,p.getY(i)*h-.04,p.getZ(i)*f*a*.7)}g.computeVertexNormals();B.add(g,{col:SN,lw:.016,m:T(x,0,z)})};
    for(let i=0;i<26;i++)drift((i%2?1:-1)*(3.9+q()*3),-42+i*3.4+q(),1.2+q()*1.6,.3+q()*.5);for(let i=0;i<40;i++){const k=.12+q()*.4;B.add(boulder(q,[k*1.3,k,k]),{col:stone,pat:2,flat:1,lw:.014,snow:.7,m:T((i%2?1:-1)*(2.6+q()*3),k*.5,-42+i*2.2,q()*6)})}
    gate(34,5.2)}
  G.field=pair(B.geo());G.field.visible=false;G.add(G.field);
  // frozen lake: pines on a far shore
  B=new Batch();{const q=rng(52);for(let i=0;i<52;i++){const a=i/52*6.283,R=17+q()*9;pine(Math.cos(a)*R,Math.sin(a)*R,5+q()*6)}for(let i=0;i<22;i++){const a=i/22*6.283+q()*.2,R=13.5+q()*2;const k=.2+q()*.5;B.add(boulder(q,[k*1.4,k,k]),{col:stone,pat:2,flat:1,lw:.016,snow:.6,m:T(Math.cos(a)*R,k*.4,Math.sin(a)*R,q()*6)})}}
  G.lake=pair(B.geo());G.lake.visible=false;G.add(G.lake);
  // mountains: two rings of ridges
  const M=new Batch();[[150,46,hex('#93a5cb'),3,1],[250,92,hex('#b3bfdc'),8,2]].forEach(([R,H,c,sd])=>{const nu=150,nv=7,g=new THREE.PlaneGeometry(1,1,nu,nv),p=g.attributes.position,q=rng(sd),ph=[...Array(9)].map(()=>q()*6.28);const f=a=>{let v=0,m=1;for(let k=0;k<6;k++){v+=m*(1-Math.abs(Math.sin(a*(2.5+k*3.1)+ph[k])));m*=.52}return v/2};
    for(let i=0;i<p.count;i++){const u=p.getX(i)+.5,v=p.getY(i)+.5,a=Math.round(u*nu)%nu/nu*6.2832,h=f(a)*H*(.75+.35*Math.sin(a*2+sd));const rr=R+(1-v)*-45+Math.sin(a*47+v*9)*9*(1-v);p.setXYZ(i,Math.sin(a)*rr,h*Math.pow(v,1.15)*(1+.12*Math.sin(a*61+v*17)*(1-v))-3,-Math.cos(a)*rr)}
    const g2=g.toNonIndexed();g2.computeVertexNormals();M.add(g2,{col:c,pat:12,lw:0})});{const o=pair(M.geo(),toon,false);o.children[0].material=new THREE.ShaderMaterial({uniforms:U,vertexShader:toon.vertexShader,fragmentShader:toon.fragmentShader,side:THREE.DoubleSide});o.traverse(x=>x.userData.noshadow=1);G.add(o)}
  return G}
