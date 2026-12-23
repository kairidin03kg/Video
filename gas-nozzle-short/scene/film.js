// "The Pump That Knows" - deterministic Three.js timeline. window.frame(seconds) -> JPEG base64.
import * as T from './lib/three.js'
import {GLTFLoader} from './lib/loaders/GLTFLoader.js'
const q=new URLSearchParams(location.search),W=+(q.get('w')||720),H=W*16/9
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H);document.body.append(R.domElement)
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.localClippingEnabled=true;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.92
const S=new T.Scene(),C=new T.PerspectiveCamera(30,9/16,.01,200)
const V=(...a)=>new T.Vector3(...a),{sin,cos,PI:pi,abs,min,max,sqrt}=Math,cl=x=>max(0,min(1,x)),ss=(a,b,t)=>{t=cl((t-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t
let seed=7;const rand=()=>(seed=seed*16807%2147483647)/2147483647
const std=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.7,...o})
const add=(p,g,m,x=0,y=0,z=0,sh=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=sh;p.add(o);return o}
const box=(p,m,x,y,z,a,b,c)=>add(p,new T.BoxGeometry(a,b,c),m,x,y,z)
const cyl=(p,m,x,y,z,r,h,n=32,r2=r)=>add(p,new T.CylinderGeometry(r2,r,h,n),m,x,y,z)
const tube=(p,m,pts,r,n=80,k=16)=>add(p,new T.TubeGeometry(pts.getPoint?pts:new T.CatmullRomCurve3(pts),n,r,k,false),m)
const canvas=(w,h,f,rx=1,ry=1,color=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(color)t.colorSpace=T.SRGBColorSpace;return t}
// ---------- light
const sky=await new T.TextureLoader().loadAsync('sky.jpg');sky.mapping=T.EquirectangularReflectionMapping;sky.colorSpace=T.SRGBColorSpace
S.background=sky;S.backgroundRotation.y=1.2;S.environmentRotation.y=1.2;S.environment=new T.PMREMGenerator(R).fromEquirectangular(sky).texture;S.environmentIntensity=.8
const sun=new T.DirectionalLight(0xfff0d8,3.1);S.add(sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=3
function shadowBox(c,r){sun.target.position.copy(c);sun.position.copy(c).add(V(5,9,7.5));Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:.5,far:26});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=r*.004;sun.shadow.bias=-.0002}
S.add(new T.HemisphereLight(0xdbe8f5,0x8c8478,.75))
// ---------- station
const st=new T.Group(),far=new T.Group();S.add(st,far)
const speck=(base,amp,n)=>(g,w,h)=>{g.fillStyle=`rgb(${base},${base},${base+2})`;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){const v=base+(rand()-.5)*amp|0;g.fillStyle=`rgba(${v},${v},${v-2},.8)`;const s=.6+rand()*2.2;g.fillRect(rand()*w,rand()*h,s,s)}for(let i=0;i<14;i++){const x=rand()*w,y=rand()*h,r=40+rand()*130,gr=g.createRadialGradient(x,y,0,x,y,r);const d=rand()>.5?'20,20,20':'170,170,165';gr.addColorStop(0,`rgba(${d},.10)`);gr.addColorStop(1,`rgba(${d},0)`);g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}}
const asph=canvas(1024,1024,speck(98,58,90000),16,16),asphB=canvas(1024,1024,speck(128,200,60000),16,16,false)
const ground=add(st,new T.PlaneGeometry(60,60),std(0xffffff,{map:asph,bumpMap:asphB,bumpScale:.6,roughness:.93}));ground.rotation.x=-pi/2;ground.castShadow=false
const conc=canvas(512,512,speck(172,50,14000),4,1),concM=std(0xffffff,{map:conc,roughness:.9})
for(const x of [-7,-1.2,5])box(st,std(0xe9e4d4),x,.003,-6.1,.1,.004,3.4)
// kiosk, canopy
const white=std(0xeceae4,{roughness:.55}),teal=std(0x0f6f78,{roughness:.4}),dark=std(0x22262a,{roughness:.5}),steel=std(0xb9bfc4,{metalness:.85,roughness:.32})
box(far,std(0xd9d2c4),-2,1.7,-12.5,13,3.4,4);box(far,teal,-2,3.15,-10.42,13.05,.55,.2)
const shop=canvas(1024,256,(g,w,h)=>{g.fillStyle='#39464c';g.fillRect(0,0,w,h);for(let s=0;s<3;s++)for(let x=0;x<w;x+=13){g.fillStyle=`hsl(${[8,28,45,195,215,120][rand()*6|0]},${22+rand()*22}%,${40+rand()*30}%)`;const a=34+rand()*22;g.fillRect(x,68+s*70+(56-a),10,a)}g.fillStyle='rgba(255,244,214,.55)';for(let i=0;i<6;i++)g.fillRect(40+i*170,12,110,9)})
add(far,new T.PlaneGeometry(10.4,2.1),new T.MeshPhysicalMaterial({map:shop,roughness:.12,clearcoat:1}),-2.6,1.45,-10.48,false)
for(let i=0;i<=6;i++)box(far,white,-7.8+i*1.733,1.45,-10.42,.07,2.2,.09)
box(far,white,0,5,-6.6,17,.5,6.6);box(far,teal,0,5,-3.27,17.05,.2,.06);for(const x of [-5.6,4.6])box(far,white,x,2.4,-6.6,.32,4.8,.32)
for(const x of [-5.6,4.6]){box(far,concM,x,.08,-6.6,3.2,.16,1.1);pump(far,x+1,.16,-6.6)}
const leaf=[0x4c6b33,0x5d7b3c,0x3e5a2b].map(c=>std(c,{roughness:1,flatShading:true}))
for(let i=0;i<26;i++){const x=-22+i*1.8+rand(),z=-19-rand()*5,h=2.4+rand()*2.6;cyl(far,std(0x5b4a38),x,h*.3,z,.12,h*.7,8);for(let k=0;k<10;k++){const s=add(far,new T.IcosahedronGeometry(.55+rand()*.6,5),leaf[k%3],x+(rand()-.5)*1.7,h*.75+rand()*1.7,z+(rand()-.5)*1.5);const p=s.geometry.attributes.position;for(let j=0;j<p.count;j++){const f=.8+.22*abs(sin(p.getX(j)*9+p.getY(j)*7)*cos(p.getZ(j)*8))+.16*rand();p.setXYZ(j,p.getX(j)*f,p.getY(j)*f,p.getZ(j)*f)}}}
function pump(p,x,y,z,ry=0){const g=new T.Group();p.add(g);g.position.set(x,y,z);g.rotation.y=ry
 box(g,white,0,.8,0,.62,1.6,.42);box(g,teal,0,1.72,0,.66,.24,.46);box(g,dark,0,1.28,.212,.46,.34,.012);box(g,dark,0,.06,0,.64,.12,.44)
 const lcd=canvas(256,160,(c,w,h)=>{c.fillStyle='#b9c6a8';c.fillRect(0,0,w,h);c.fillStyle='#1b211a';c.font='bold 54px monospace';c.fillText('46.20',56,66);c.fillText('31.7',88,132);c.font='16px sans-serif';c.fillText('TOTAL',10,28);c.fillText('LITRES',10,96)})
 add(g,new T.PlaneGeometry(.36,.23),std(0xffffff,{map:lcd,roughness:.25}),0,1.3,.222,false)
 box(g,std(0xd8a21c),0,.95,.215,.3,.1,.012);box(g,dark,.33,.95,0,.07,.32,.16);return g}
box(st,concM,2.35,.08,.75,1.2,.16,2.6);pump(st,2.25,.16,.75,-pi/2)
// ---------- car: lofted hatchback. Side plane z~0, front at -x
const car=new T.Group();S.add(car)
const clipCar=new T.Plane(V(-1,0,0),1e3)
const paint=new T.MeshPhysicalMaterial({color:0x7d0f16,metalness:.35,roughness:.34,clearcoat:1,clearcoatRoughness:.06,side:T.DoubleSide,clippingPlanes:[clipCar]})
const glass=new T.MeshPhysicalMaterial({color:0x263038,roughness:.05,metalness:.1,clearcoat:1,side:T.DoubleSide,clippingPlanes:[clipCar]}),blk=std(0x15171a,{roughness:.65,side:T.DoubleSide,clippingPlanes:[clipCar]})
const curve=(pts)=>x=>{let i=0;while(i<pts.length-2&&x>pts[i+1][0])i++;const a=pts[i],b=pts[i+1];let t=cl((x-a[0])/(b[0]-a[0]));const pa=pts[max(0,i-1)],pb=pts[min(pts.length-1,i+2)],m0=(b[1]-pa[1])/(b[0]-pa[0]||1)*(b[0]-a[0]),m1=(pb[1]-a[1])/(pb[0]-a[0]||1)*(b[0]-a[0]);const t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*a[1]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*b[1]+(t3-t2)*m1}
const X0=-3.05,X1=1.12,rw=.35,fw=-2.2,wr=.315
const belt=curve([[X0,.62],[-2.9,.74],[-2.4,.87],[-1.7,.95],[-.8,.98],[.4,1.02],[.95,1.03],[X1,.98]])
const roof=curve([[-1.95,.93],[-1.5,1.16],[-1.05,1.38],[-.6,1.47],[0,1.48],[.5,1.44],[.82,1.32],[1.04,1.02]])
const plan=x=>.2*Math.pow(cl((x+2.35)/(X0+2.35)),2.4)*(x<-2.35)+.12*Math.pow(cl((x-.55)/(X1-.55)),2.6)*(x>.55)
const arch=x=>{let b=.2+.1*Math.pow(cl((x-.75)/.37),2)+.05*cl((-2.8-x)/.25);for(const c of [rw,fw]){const d=abs(x-c);if(d<.37)b=max(b,.315+sqrt(.37*.37-d*d)*1.0)}return b}
const side=y=>.075*Math.pow((y-.72)/.4,2)*(y>.72?1:.9)-.012*Math.exp(-Math.pow((y-.86)/.03,2))*0
const WID=1.74
function loft(sec,nx,ny,x0,x1,m){const p=[],id=[];for(let i=0;i<=nx;i++){const x=mix(x0,x1,i/nx);for(let j=0;j<=ny;j++)p.push(...sec(x,j/ny))}for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const a=i*(ny+1)+j,b=a+ny+1;id.push(a,b,a+1,b,b+1,a+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(id);g.computeVertexNormals();return add(car,g,m)}
const bodySec=(x,s)=>{const b=arch(x),tp=belt(x),hw=WID/2;const m=s<.5?s*2:(1-s)*2,sg=s<.5?0:1;let y,ins;if(m<.72){const k=m/.72;y=mix(b,tp-.045,k);ins=side(y)}else{const k=(m-.72)/.28,a=min(1,k*3)*pi/2;y=tp-.045+.045*sin(a)+.02*max(0,k-.33);ins=side(tp-.045)+.05*(1-cos(a))+max(0,k-.33)/.67*(hw-.2-side(tp-.045)+.1)}
 let z=-(ins+plan(x));return [x,y,sg?-WID-z:z]}
loft(bodySec,420,64,X0,X1,paint)
const capF=(x,m)=>{const g=[],id=[],n=64;for(let j=0;j<=n;j++)g.push(...bodySec(x,j/n));g.push(x,.6,-WID/2);for(let j=0;j<n;j++)id.push(j,j+1,n+1);const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(g,3));b.setIndex(id);b.computeVertexNormals();add(car,b,m)};capF(X0,paint);capF(X1,paint)
const gh=(x,s,o=0)=>{const y0=belt(x)-.02,y1=roof(x)+o*.4,m=s<.5?s*2:(1-s)*2,sg=s<.5?0:1,base=.115+plan(x)*.6-o;let y,ins;if(m<.6){const k=m/.6;y=mix(y0,max(y0,y1-.05),k);ins=base+.17*Math.pow(k,1.3)*cl((y1-y0)/.45)}else{const k=(m-.6)/.4,a=min(1,k*3)*pi/2;y=max(y0,y1-.05)+.05*sin(a)*cl((y1-y0)/.1);ins=base+.17*cl((y1-y0)/.45)+.06*(1-cos(a))+max(0,k-.33)/.67*(WID/2-base-.23)}return [x,y,sg?-WID+ins:-ins]}
loft((x,s)=>gh(x,s),160,60,-1.95,1.04,glass)
const roofSkin=(x0,x1,s0,s1)=>loft((x,s)=>gh(x,mix(s0,s1,s),.006),60,30,x0,x1,paint)
roofSkin(-1.12,.86,.262,.738)
for(const [a,b] of [[-1.95,-1.05]]){}
// pillars follow the glass surface
const pil=(xa,xb,w,sg,m=paint)=>loft((x,s)=>{const k=(x-0)/1;const v=.02+.26*k;const xx=mix(xa,xb,k)+(s-.5)*w;const p=gh(xx,v,.007);if(sg)p[2]=-WID-p[2];return p},16,4,0,1,m)
for(const sg of [0,1]){pil(-1.72,-1.02,.09,sg);pil(-.62,-.58,.09,sg,blk);pil(.86,.62,.3,sg)}
// trims: sill, door seams, handles, lamps, bumper
const onSide=(x,y,o=.002)=>V(x,y,-(side(y)+plan(x))+o)
const seam=q=>{const c=new T.CatmullRomCurve3(q.map(p=>V(p[0],p[1],0)));tube(car,blk,c.getPoints(70).map(p=>onSide(p.x,p.y,.0004)),.0026,200,6)}
seam([[-1.7,.93],[-1.72,.6],[-1.66,.34],[-1.5,.27],[-1,.26],[-.62,.27]]);seam([[-.6,.96],[-.61,.6],[-.62,.27]]);seam([[-.6,.27],[-.2,.28],[-.1,.45],[-.12,.62],[-.2,.96]].map(p=>[p[0]-.08,p[1]]))
for(const x of [-.82,-.42])add(car,new T.CapsuleGeometry(.014,.13,6,12),paint,x,.86,.01).rotation.z=pi/2
const tail=add(car,new T.SphereGeometry(1,24,16),new T.MeshPhysicalMaterial({color:0xb01018,roughness:.15,clearcoat:1,emissive:0x300000,clippingPlanes:[clipCar]}),1.02,.88,-.13);tail.scale.set(.1,.085,.08)
const lamp=add(car,new T.SphereGeometry(1,24,16),new T.MeshPhysicalMaterial({color:0xdfe6ea,roughness:.08,metalness:.3,clearcoat:1,clippingPlanes:[clipCar]}),-2.8,.72,-.17);lamp.scale.set(.2,.07,.09)
const mir=add(car,new T.SphereGeometry(1,20,14),paint,-1.38,1.02,.0);mir.scale.set(.08,.065,.09)
box(car,blk,-.95,.42,-WID/2,3.6,.3,WID-.35)
for(const c of [rw,fw])for(const z of [-.13,-WID+.13]){const g=new T.Group();car.add(g);g.position.set(c,wr,z);const s=z>-.5?1:-1
 const tire=add(g,new T.TorusGeometry(.245,.073,20,56),std(0x191a1b,{roughness:.9}));tire.scale.z=1.35
 const d=cyl(g,std(0x2a2d30,{metalness:.6,roughness:.5}),0,0,.0,.2,.1,40);d.rotation.x=pi/2;const rim=add(g,new T.TorusGeometry(.19,.013,12,56),steel,0,0,s*.075)
 for(let i=0;i<10;i++){const a=i*pi/5+.2,b=box(g,steel,cos(a)*.1,sin(a)*.1,s*.068,.17,.026,.018);b.rotation.z=a}cyl(g,steel,0,0,s*.075,.034,.02).rotation.x=pi/2
 const well=add(car,new T.CylinderGeometry(.385,.385,.3,40,1,true),blk,c,.33,z-s*.05);well.rotation.x=pi/2}
car.traverse(o=>{if(o.isMesh&&!o.material.clippingPlanes){o.material=o.material.clone();o.material.clippingPlanes=[clipCar]}})
// ---------- filler + nozzle. Group N: local x = into the car, y = up, z = toward cutaway camera (+x world)
const Y0=.85,Z0=-side(.85)
const N=new T.Group();S.add(N);N.position.set(0,Y0,Z0);N.rotation.y=pi/2;N.updateMatrixWorld(true)
const halfC=new T.Plane(V(-1,0,0),1e3),lvl=new T.Plane(V(0,-1,0),Y0),front=new T.Plane(V(1,0,0),0)
const L=(x,y)=>V(x,y,0),D=[.819,-.574],along=s=>[D[0]*s,D[1]*s]
const neckC=new T.CatmullRomCurve3([[0,0],...[.1,.2,.3,.36].map(along)].map(p=>L(...p)).concat([L(.335,-.26),L(.35,-.36)]),false,'catmullrom',.3)
const TIP=.09,spoutC=new T.CatmullRomCurve3([L(-.225,.060),L(-.17,.060),L(-.12,.060),L(-.085,.052),L(-.045,.0315),L(0,0),L(...along(.045)),L(...along(TIP))],false,'catmullrom',.5)
const sub=(c,a,b,n=60)=>new T.CatmullRomCurve3(Array.from({length:n+1},(_,i)=>c.getPointAt(mix(a,b,i/n))))
const off=(c,u,o)=>{const p=c.getPointAt(cl(u)),t=c.getTangentAt(cl(u));return V(p.x-t.y*o,p.y+t.x*o,0)}
function ribbon(p,c,o1,o2,z,m,a=0,b=1,n=120){const f=x=>typeof x==='function'?x:()=>x;const q=[],id=[];for(let i=0;i<=n;i++){const u=mix(a,b,i/n),A=off(c,u,f(o1)(u)),B=off(c,u,f(o2)(u));q.push(A.x,A.y,z,B.x,B.y,z);if(i<n){const k=i*2;id.push(k,k+2,k+1,k+1,k+2,k+3)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q,3));g.setIndex(id);g.computeVertexNormals();const o=add(p,g,m);o.castShadow=false;return o}
const cutG=new T.Group();N.add(cutG)
const cutMetal=std(0xe3ddd2,{metalness:0,roughness:.6,envMapIntensity:.6,side:T.DoubleSide}),cutSteel=std(0x8f979d,{metalness:.5,roughness:.4,side:T.DoubleSide}),cavity=std(0x2b3136,{roughness:.8,side:T.DoubleSide})
const amberP={color:0xffa616,roughness:.12,emissive:0xd06a00,emissiveIntensity:.55,side:T.DoubleSide,transparent:true}
const fuelM=new T.MeshPhysicalMaterial({...amberP,opacity:.93,clearcoat:1}),fuelL=new T.MeshPhysicalMaterial({...amberP,opacity:.9,clearcoat:1,clippingPlanes:[lvl]}),fuelB=new T.MeshPhysicalMaterial({...amberP,color:0xc87208,opacity:1,clippingPlanes:[lvl,halfC]})
// neck
const neckM=std(0x5d666d,{metalness:.5,roughness:.42,side:T.DoubleSide,clippingPlanes:[halfC]}),neckIn=std(0x7b858c,{roughness:.6,side:T.DoubleSide,clippingPlanes:[halfC]})
const nk=new T.Group();N.add(nk);tube(nk,neckM,neckC,.0285,140,40);tube(nk,neckIn,neckC,.0262,140,40).castShadow=false
ribbon(cutG,neckC,.0262,.0285,.0002,cutSteel);ribbon(cutG,neckC,-.0285,-.0262,.0002,cutSteel)
const nf=ribbon(cutG,neckC,-.0261,.0261,-.004,fuelL),nfb=tube(cutG,fuelB,neckC,.0259,140,40);nfb.castShadow=false
const surf=add(cutG,new T.CircleGeometry(1,64),new T.MeshPhysicalMaterial({color:0xffbf45,roughness:.08,clearcoat:1,emissive:0xc06a00,emissiveIntensity:.4,side:T.DoubleSide,clippingPlanes:[halfC]}));surf.rotation.x=-pi/2;surf.castShadow=false
// recess, flap, cap (exterior)
const ext=new T.Group();S.add(ext)
const rec=add(ext,new T.CircleGeometry(.072,56),std(0x0d0e10,{roughness:.9}),0,Y0,Z0+.0035);rec.castShadow=false
const ring=add(ext,new T.TorusGeometry(.073,.0045,12,64),blk.clone(),0,Y0,Z0+.003);ring.material.clippingPlanes=[]
const mouth=add(ext,new T.TorusGeometry(.0285,.0035,12,48),steel,0,Y0,Z0+.006);mouth.scale.y=1.12
const flapG=new T.Group();ext.add(flapG);flapG.position.set(-.078,Y0,Z0+.006);flapG.rotation.y=-1.95;{const f=cyl(flapG,paint.clone(),.078,0,0,.073,.006,56);f.material.clippingPlanes=[];f.rotation.x=pi/2;const inn=cyl(flapG,std(0x202326,{roughness:.75}),.078,0,-.0035,.066,.004,56);inn.rotation.x=pi/2;const c=cyl(flapG,dark,.078,0,-.018,.033,.03,24);c.rotation.x=pi/2;box(flapG,dark,.078,0,-.036,.052,.012,.012)}
// nozzle body shell
const outline=[[-.108,.045],[-.13,.040],[-.24,.040],[-.268,.058],[-.36,.064],[-.375,.066],[-.375,.106],[-.36,.108],[-.268,.110],[-.225,.114],[-.203,.120],[-.194,.146],[-.146,.146],[-.114,.134],[-.106,.080]]
function rounded(pts,r){const s=new T.Shape(),n=pts.length;for(let i=0;i<n;i++){const a=pts[(i+n-1)%n],b=pts[i],c=pts[(i+1)%n],d1=Math.hypot(a[0]-b[0],a[1]-b[1]),d2=Math.hypot(c[0]-b[0],c[1]-b[1]),k1=min(r,d1*.45)/d1,k2=min(r,d2*.45)/d2;const p=[mix(b[0],a[0],k1),mix(b[1],a[1],k1)],e=[mix(b[0],c[0],k2),mix(b[1],c[1],k2)];i?s.lineTo(...p):s.moveTo(...p);s.quadraticCurveTo(...b,...e)}s.closePath();return s}
const inset=(pts,d)=>{const n=pts.length;return pts.map((b,i)=>{const a=pts[(i+n-1)%n],c=pts[(i+1)%n];let t=[c[0]-a[0],c[1]-a[1]];const l=Math.hypot(...t);return [b[0]+t[1]/l*d,b[1]-t[0]/l*d]})}
const shellP={color:0x15898f,roughness:.38,clearcoat:.6,clearcoatRoughness:.25,metalness:.05}
const shellB=new T.MeshPhysicalMaterial({...shellP,clippingPlanes:[halfC],side:T.DoubleSide}),shellF=new T.MeshPhysicalMaterial({...shellP,clippingPlanes:[front],transparent:true})
const bs=rounded(inset(outline,.006),.012),bg=new T.ExtrudeGeometry(bs,{depth:.028,bevelEnabled:true,bevelThickness:.009,bevelSize:.006,bevelSegments:8,curveSegments:16});bg.translate(0,0,-.014)
add(N,bg,shellB);const frontMeshes=[add(N,bg,shellF)]
// spout + collar + swivel + hose
const alu={color:0xc4c9cc,metalness:.85,roughness:.28},aluB=std(0,{...alu,clippingPlanes:[halfC],side:T.DoubleSide}),aluF=std(0,{...alu,clippingPlanes:[front],transparent:true})
const spOut=sub(spoutC,.33,1,70);tube(N,aluB,spOut,.0105,120,28);frontMeshes.push(tube(N,aluF,spOut,.0105,120,28))
for(const m of [aluB,aluF]){const c=add(N,new T.CylinderGeometry(.0165,.0165,.02,32,1,true),m,-.099,.0575,0);c.rotation.z=pi/2-.28;if(m===aluF)frontMeshes.push(c)}
const sw=cyl(N,steel,-.385,.086,0,.019,.03,28);sw.rotation.z=pi/2
const w2n=(x,y,z)=>V(-(z-Z0),y-Y0,x),rubber=std(0x17181a,{roughness:.62})
tube(N,rubber,[V(-.39,.086,0),V(-.43,.075,.0),V(-.475,.0,.01),w2n(.05,.55,.5),w2n(.25,.25,.56),w2n(.75,.09,.66),w2n(1.35,.14,.74),w2n(1.75,.55,.76),w2n(1.93,.95,.75)],.0125,160,16)
// guard + lever
tube(N,std(0x24282b,{roughness:.5}),[V(-.146,.045,0),V(-.147,-.005,0),V(-.165,-.032,0),V(-.24,-.037,0),V(-.32,-.03,0),V(-.348,.0,0),V(-.352,.066,0)],.0052,90,14)
box(N,std(0x24282b),-.334,-.002,0,.02,.006,.012).rotation.z=.25
const lever=new T.Group();N.add(lever)
{const s=rounded([[0,.006],[.004,-.005],[-.06,-.008],[-.165,-.030],[-.170,-.022],[-.06,.003]].reverse(),.004);const g=new T.ExtrudeGeometry(s,{depth:.014,bevelEnabled:true,bevelThickness:.002,bevelSize:.0015,bevelSegments:3});g.translate(0,0,-.007);add(lever,g,std(0xd9dcde,{metalness:.7,roughness:.35}));const c=cyl(lever,steel,0,0,0,.004,.022,20);c.rotation.x=pi/2}
// ---------- cut internals
const plate=new T.Shape(outline.length?bs.getPoints(16):[]);const H1=(pts,r=.002)=>plate.holes.push(new T.Path(rounded(pts,r).getPoints(8)))
// one connected fuel gallery: hose -> upper channel -> seat -> lower channel -> venturi -> spout
const gallery=[[-.364,.078],[-.236,.078],[-.236,.0505],[-.150,.0505],[-.139,.0562],[-.133,.0562],[-.120,.0503],[-.1147,.0495],[-.1147,.0685],[-.120,.0695],[-.133,.0638],[-.139,.0638],[-.150,.0695],[-.214,.0695],[-.214,.078],[-.205,.080],[-.205,.096],[-.364,.096]]
H1(gallery,.0015)
const chamber=[[-.189,.106],[-.189,.135],[-.184,.139],[-.154,.139],[-.149,.135],[-.149,.106]];H1(chamber,.004)
const cutPl=add(cutG,new T.ExtrudeGeometry(plate,{depth:.012,bevelEnabled:false,curveSegments:12}),cutMetal,0,0,-.0119)
const back=add(cutG,new T.ShapeGeometry(bs),cavity,0,0,-.0122)
const flat=(pts,m,z,r=.0008)=>{const o=add(cutG,new T.ShapeGeometry(rounded(pts,r)),m,0,0,z);o.castShadow=false;return o}
const fuelUp=flat([[-.364,.078],[-.205,.078],[-.205,.096],[-.364,.096]],fuelM,-.0035)
const fuelD=fuelM.clone();const fuelLo=flat(gallery.slice(1,15),fuelD,-.0036)
const spIn=sub(spoutC,.42,1,70)
ribbon(cutG,spIn,.009,.0105,.0003,cutSteel);ribbon(cutG,spIn,-.0105,-.009,.0003,cutSteel);ribbon(cutG,spIn,-.009,.009,-.0085,cavity)
const fuelSp=ribbon(cutG,spIn,-.009,.0033,-.0035,fuelD)
// air line: tip hole -> tube in spout -> riser -> chamber; short port from chamber to throat
const airM=std(0xd6efff,{roughness:.5,emissive:0x5fb4e6,emissiveIntensity:.35,side:T.DoubleSide}),airC=std(0x35566b,{roughness:.6,side:T.DoubleSide})
const tubePts=[];for(let i=0;i<=40;i++)tubePts.push(off(spIn,1-i/40*.985,.0060))
tubePts.push(V(-.1235,.074,0),V(-.1235,.082,0),V(-.1235,.112,0),V(-.128,.1215,0),V(-.139,.1235,0),V(-.152,.1235,0))
const airP=new T.CatmullRomCurve3(tubePts,false,'centripetal')
const brass=std(0xe0b04a,{metalness:.6,roughness:.3,side:T.DoubleSide})
ribbon(cutG,airP,-.0027,.0027,.0006,brass,0,1,260);ribbon(cutG,airP,-.0017,.0017,.0008,airC,0,1,260)
const portP=new T.CatmullRomCurve3([V(-.152,.115,0),V(-.141,.115,0),V(-.1363,.111,0),V(-.136,.100,0),V(-.136,.080,0),V(-.136,.0625,0)],false,'centripetal')
ribbon(cutG,portP,-.0016,.0016,.0007,airC,0,1,80)
const holeR=add(cutG,new T.TorusGeometry(.0032,.0007,10,30),brass,airP.getPointAt(0).x,airP.getPointAt(0).y,.001)
const vacM=std(0x2b3136,{roughness:.7,emissive:0x2a7fd0,emissiveIntensity:0});flat(chamber,vacM,-.0095,.004)
// diaphragm, stem, spring, valve
const diaM=std(0xd2502c,{roughness:.55,side:T.DoubleSide}),dia=add(cutG,new T.BufferGeometry(),diaM),Nd=40;dia.castShadow=false
{const id=[];for(let i=0;i<Nd;i++)id.push(i*2,i*2+2,i*2+1,i*2+1,i*2+2,i*2+3);dia.geometry.setAttribute('position',new T.Float32BufferAttribute(new Float32Array((Nd+1)*6),3));dia.geometry.setIndex(id)}
const stemG=new T.Group(),valG=new T.Group();cutG.add(stemG,valG)
box(cutG,cutSteel,-.169,.0600,-.001,.0125,.0185,.006);box(cutG,cavity,-.169,.0725,.0004,.0075,.066,.0006)
cyl(stemG,steel,-.169,.0765,.0012,.0024,.074,16);cyl(stemG,steel,-.169,.1125,.001,.008,.0022,24);cyl(stemG,brass,-.169,.052,.0012,.0036,.006,16)
const latchL=box(cutG,brass,-.1755,.0475,.0025,.006,.0045,.004),latchR=box(cutG,brass,-.1625,.0475,.0025,.006,.0045,.004)
const hang=new T.Group();cutG.add(hang);cyl(hang,steel,-.169,.039,.0012,.0028,.018,16)
cyl(valG,std(0x3a4046,{metalness:.5,roughness:.4}),-.225,.0805,-.001,.0128,.0045,28);cyl(valG,std(0x141414),-.225,.0776,-.001,.0125,.0016,28);cyl(valG,steel,-.225,.052,.0005,.0024,.056,16)
const vs=add(cutG,new T.BufferGeometry(),steel)
// stream from the tip, streaks in flow, air dots
const streamM=new T.MeshPhysicalMaterial({...amberP,opacity:.95,clearcoat:1})
const E=along(TIP),stream=tube(cutG,streamM,[L(E[0]-.004,E[1]+.001),L(E[0]+.02,E[1]-.017),L(E[0]+.045,E[1]-.042),L(...along(.165)).add(L(-.0125,-.0185)),L(...along(.3)).add(L(-.0125,-.0185))],.006,60,14);stream.castShadow=false
const dotG=new T.SphereGeometry(1,12,8),airDots=[],streaks=[]
const dotM=new T.MeshBasicMaterial({color:0xeafaff}),stM=new T.MeshBasicMaterial({color:0xffe9a8,transparent:true,opacity:.75})
for(let i=0;i<46;i++){const o=add(cutG,dotG,dotM,0,0,0,false);o.castShadow=false;airDots.push(o)}
for(let i=0;i<46;i++){const o=add(cutG,dotG,stM,0,0,0,false);o.castShadow=false;streaks.push(o)}
const flowP=new T.CatmullRomCurve3([V(-.36,.087,0),V(-.3,.087,0),V(-.236,.088,0),V(-.2185,.082,0),V(-.2185,.066,0),V(-.205,.060,0),V(-.15,.060,0),V(-.136,.060,0),V(-.12,.0585,0),...[0,.12,.3,.5,.7,.85,1].map(u=>off(spIn,.12+u*.88,-.003))],false,'centripetal')
const port2=new T.CatmullRomCurve3([...Array.from({length:8},(_,i)=>portP.getPointAt(i/7)),V(-.131,.0602,0),V(-.122,.059,0)],false,'centripetal')
// interior backdrop + cut car skin edge
const skin=new T.Group();N.add(skin)
add(skin,new T.PlaneGeometry(1.4,1.5),std(0x262b30,{roughness:.95}),.709,0,-.09,false)
{const pts=[];for(let i=0;i<=30;i++){const y=.42+i*.02;pts.push(V(-Z0*0+(side(y)+Z0),y-Y0,0))}const c=new T.CatmullRomCurve3(pts);for(const [a,b] of [[0,.665],[.785,1]])ribbon(skin,c,-.0055,.0005,.0001,std(0xa61b22,{side:T.DoubleSide,roughness:.4}),a,b)
}
// ---------- driver
const man=new T.Group();S.add(man);const body=(await new GLTFLoader().loadAsync('sailor.glb')).scene;man.add(body)
const B={},rest={};body.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.material.metalness=0}if(o.isBone){B[o.name]=o;rest[o.name]=o.quaternion.clone()}})
{man.updateMatrixWorld(true);let b=new T.Box3().setFromObject(body,true);body.scale.multiplyScalar(1.79/(b.max.y-b.min.y));body.updateMatrixWorld(true);b=new T.Box3().setFromObject(body,true);body.position.set(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2)}
man.position.set(-.55,0,.6)
const Q=()=>new T.Quaternion()
function turn(n,ax,a){const o=B[n];if(!o)return;man.updateMatrixWorld(true);const p=o.parent.getWorldQuaternion(Q()),r=man.getWorldQuaternion(Q());o.quaternion.premultiply(p.clone().invert().multiply(Q().setFromAxisAngle(ax.clone().applyQuaternion(r),a)).multiply(p))}
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1)
function pose(t,look,down,lean){for(const n in B)B[n].quaternion.copy(rest[n])
 man.rotation.y=.35
 const br=sin(t*1.7)
 turn('Spine02',X,.012*br+.06*down);turn('Spine02',Y,.22*look);turn('Spine01',Z,-.03*lean+.008*sin(t*.8))
 turn('neck',Y,.3*look-.32*(1-look)+.03*sin(t*.9)*(1-look));turn('Head',Y,.42*look-.42*(1-look));turn('neck',X,.16*look+.28*down);turn('Head',X,.14*look+.38*down+.012*br)
 for(const j of [1,-1]){const k=j>0?'Left':'Right';turn(k+'Arm',Z,-j*(.50+.01*br));turn(k+'Arm',X,-.06-.03*j);turn(k+'ForeArm',X,-.22-.05*j);turn(k+'ForeArm',Z,-j*.14)}}
// ---------- background blur
const rt=()=>new T.WebGLRenderTarget(W/2,H/2,{type:T.HalfFloatType}),A1=rt(),A2=rt(),qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1)
const bm=new T.ShaderMaterial({uniforms:{t:{value:null},d:{value:new T.Vector2()}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D t;uniform vec2 d;void main(){vec4 s=vec4(0.);float w=0.;for(int i=-12;i<=12;i++){float k=exp(-float(i*i)/60.);s+=min(texture2D(t,u+d*float(i)),vec4(6.))*k;w+=k;}gl_FragColor=s/w;}',depthTest:false});qs.add(new T.Mesh(new T.PlaneGeometry(2,2),bm))
function blur(px){for(const [a,b,x,y] of [[A1,A2,px,0],[A2,A1,0,px],[A1,A2,px*.45,0],[A2,A1,0,px*.45]]){bm.uniforms.t.value=a.texture;bm.uniforms.d.value.set(x/(W/2),y/(H/2));R.setRenderTarget(b);R.render(qs,qc)}R.setRenderTarget(null)}
// ---------- timeline
const HOLE=-.0445
// returns physical state at t. Times follow audio/cues.json
function state(t){let s={flow:1,level:-.1,suck:0,lever:0,slack:0,air:1}
 if(t<10.1){s.level=mix(-.070,-.0405,cl(t/4.78));const c=t-4.80;if(c>0){s.flow=0;s.lever=ss(0,.07,c);s.slack=ss(.04,.2,c)+.12*Math.exp(-c*7)*sin(c*38)*(c>.2);s.suck=1;s.air=0}}
 else if(t<18.55){s.level=-.165+.002*sin(t*3)}
 else if(t<28){s.level=mix(-.105,HOLE,ss(18.6,20.85,t)*.999)+ .0045*ss(20.8,22.4,t);s.air=1-ss(20.55,20.75,t);s.suck=ss(22.9,24.9,t);s.lever=ss(25.15,26.75,t)*.0+ss(25.15,26.0,t)*.45+ss(26.45,26.72,t)*.55;s.flow=1-ss(26.5,26.75,t);s.slack=ss(26.6,27.0,t)}
 else if(t<30.42)s.level=-.165
 else{s.level=-.0405;s.flow=0;s.lever=1;s.slack=1;s.air=0;s.suck=1}
 return s}
const nz=(u,v,z)=>V(u,v,z).applyMatrix4(N.matrixWorld)
// shots: [start,end,mode,[[k,pos,target,fov],...]]
const shots=[
[0,2.02,'cut',[[0,nz(.07,-.03,.40),nz(.052,-.052,0),30],[2,nz(.02,.03,.62),nz(.015,-.022,0),30]]],
[2.02,4.62,'ext',[[2.02,V(.95,1.5,4.3),V(-.27,.98,.3),32],[3.0,V(.85,1.25,3.9),V(-.27,.9,.35),32],[4.4,V(.45,.55,2.3),V(-.40,.10,.45),32]]],
[4.62,6.55,'ext',[[4.62,V(.50,.90,.72),V(.01,.875,.20),32],[5.1,V(.49,.90,.70),V(.01,.875,.20),32],[6.5,V(.62,.98,.95),V(-.02,.88,.2),32]]],
[6.55,10.1,'ext',[[6.55,V(.95,1.45,3.7),V(-.26,1.18,.3),32],[10.1,V(.75,1.5,2.95),V(-.28,1.3,.35),32]]],
[10.1,18.55,'cut',[[10.1,nz(-.26,.08,1.42),nz(-.14,.03,0),30],[11.55,nz(-.2,.06,1.25),nz(-.13,.035,0),30],[12.35,nz(.05,-.02,.36),nz(.066,-.044,0),30],[13.3,nz(.06,-.02,.31),nz(.06,-.040,0),30],[15.6,nz(-.13,.10,.34),nz(-.115,.085,0),30],[16.2,nz(-.03,.03,.40),nz(-.01,.012,0),30],[18.5,nz(-.12,.085,.36),nz(-.125,.082,0),30]]],
[18.55,22.65,'cut',[[18.55,nz(.10,-.03,.42),nz(.065,-.052,0),30],[21.0,nz(.085,-.03,.25),nz(.072,-.046,0),30],[22.6,nz(.085,-.03,.225),nz(.072,-.045,0),30]]],
[22.65,28.0,'cut',[[22.65,nz(-.15,.13,.27),nz(-.163,.108,0),30],[24.8,nz(-.155,.12,.235),nz(-.166,.105,0),30],[25.7,nz(-.18,.06,.33),nz(-.185,.056,0),30],[26.4,nz(-.205,.075,.27),nz(-.208,.070,0),30],[28,nz(-.21,.075,.31),nz(-.212,.066,0),30]]],
[28.0,30.42,'cut',[[28,nz(-.12,.08,.24),nz(-.136,.074,0),30],[30.4,nz(-.125,.075,.19),nz(-.134,.069,0),30]]],
[30.42,99,'ext',[[30.42,V(.8,1.4,3.5),V(-.27,1.2,.35),32],[31.2,V(.75,1.3,3.4),V(-.27,1.1,.38),32],[32.77,V(.5,.7,2.6),V(-.33,.27,.42),32]]]
]
function camera(t){const s=shots.find(s=>t<s[1]),k=s[3];let i=0;while(i<k.length-2&&t>k[i+1][0])i++;const a=k[i],b=k[i+1],e=ss(a[0],b[0],t);C.position.lerpVectors(a[1],b[1],e);C.lookAt(a[2].clone().lerp(b[2],e));C.fov=mix(a[3],b[3],e);C.near=s[2]=='cut'?.02:.1;C.updateProjectionMatrix();return s}
let bgKey=''
window.frame=t=>{const sh=camera(t),cut=sh[2]=='cut',s=state(t)
 // reveal: shell is opaque at 10.1 and fades through 'electronics'; always open in other cut shots
 const op=cut?(t>=10.1&&t<18?1-ss(10.75,11.65,t):0):1
 halfC.constant=cut?0:1e3;clipCar.constant=cut?-.09:1e3;lvl.constant=Y0+s.level
 for(const m of frontMeshes)m.visible=op>.01&&cut;shellF.opacity=aluF.opacity=op;shellF.depthWrite=aluF.depthWrite=op>.98
 cutG.visible=cut;skin.visible=cut;ext.visible=!cut
 // lever: front pivot drops when latch lets go, then goes slack
 const drop=.0125*s.lever,ang=-.0+.082*s.lever*(1-0)*-1+.16*s.slack;lever.position.set(-.169,.030-drop,0);lever.rotation.z=ang
 hang.position.y=-drop;const lift=.0085*(1-s.lever);valG.position.y=lift
 const up=.0115*s.suck;stemG.position.y=up;latchL.position.x=-.1755-.004*ss(.75,1,s.suck);latchR.position.x=-.1625+.004*ss(.75,1,s.suck)
 vacM.emissiveIntensity=.9*s.suck;
 {const p=dia.geometry.attributes.position;for(let i=0;i<=Nd;i++){const k=i/Nd,x=mix(-.189,-.149,k),w=cl(min(k,1-k)/.32),y=.1125+(up-.0)*w*w*(3-2*w)+.0008*sin(k*60)*(1-w)*w*4*(1-s.suck);p.setXYZ(i*2,x,y-.0009,.0004);p.setXYZ(i*2+1,x,y+.0009,.0004)}p.needsUpdate=true;dia.geometry.computeVertexNormals()}
 // fuel visibility and dots
 const fl=s.flow;stream.visible=fl>.02;stream.scale.set(1,1,max(.05,fl));fuelLo.visible=fuelSp.visible=fl>.02;fuelD.opacity=.93*cl(fl*1.3);
 const su=s.level/D[1];surf.position.set(D[0]*su,s.level+.0002+.0004*sin(t*21)*fl,0);surf.scale.set(.0259/abs(D[1]),.0259,1)
 const spd=.42;streaks.forEach((o,i)=>{const u=(i/streaks.length+t*spd)%1;o.visible=cut&&fl>.5;const p=flowP.getPointAt(u),g=flowP.getTangentAt(u);const thr=Math.exp(-Math.pow((p.x+.136)/.012,2)),j=((i*7)%5-2)*.0021*(1-.75*thr);o.position.set(p.x-g.y*j,p.y+g.x*j,.0008);o.rotation.z=Math.atan2(g.y,g.x);o.scale.set(.0026*(1+1.7*thr),.00055,.0004)})
 airDots.forEach((o,i)=>{const n=36;let p;if(i<n){const u=(i/n+t*.3)%1;p=airP.getPointAt(u)}else{const u=((i-n)/10+t*.9)%1;p=port2.getPointAt(u)}o.visible=cut&&s.air>.5&&(t>11.5||t<3);const r=i<n?.00115:.001;o.position.set(p.x,p.y,.0016);o.scale.setScalar(r)})
 // driver acting
 const look=t<6?ss(4.95,5.5,t):t<30.4?1:1,down=t<30?ss(9.2,9.9,t)*.15:ss(30.6,31.3,t)
 pose(t,t>30?mix(1,.35,down):look,down,1-ss(4.9,5.5,t))
 man.visible=!cut
 if(cut){shadowBox(nz(-.08,.02,0),.42)
  // blurred forecourt behind a sharp mechanism
  N.visible=false;far.visible=st.visible=car.visible=true;S.background=sky;R.setRenderTarget(A1);R.render(S,C);blur(1.5)
  N.visible=true;far.visible=st.visible=car.visible=false;S.background=A1.texture;R.render(S,C)
 }else{shadowBox(V(-.2,.6,.2),t>4.62&&t<6.55?.9:3.2);far.visible=st.visible=true;N.visible=car.visible=ext.visible=man.visible=false;S.background=sky;R.setRenderTarget(A1);R.render(S,C);blur(.42)
  far.visible=false;N.visible=car.visible=ext.visible=man.visible=true;S.background=A1.texture;R.render(S,C)}
 return R.domElement.toDataURL('image/jpeg',.954).split(',')[1]}
window.ready=true
