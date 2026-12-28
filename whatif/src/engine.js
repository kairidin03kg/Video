import * as THREE from 'three';
import {skin} from './body.js'; import {smoothNormals} from './geo.js';
THREE.ColorManagement.enabled=false;
export const hex=h=>{const n=parseInt(h.slice(1),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]};
export const INK=hex('#0d0a17');
export const U={uSun:{value:new THREE.Vector3(.75,.62,.22).normalize()},uShadow:{value:null},uSM:{value:new THREE.Matrix4()},uFog:{value:new THREE.Color(...hex('#6c80ae'))},uFogK:{value:.02},uMouil:{value:1},
  uLamp:{value:[...Array(8)].map(()=>new THREE.Vector4(0,-99,0,0))},uFlat:{value:new THREE.Vector4(0,0,0,0)},uTint:{value:new THREE.Vector3(.60,.59,.76)},uH:{value:1080},uFace:{value:null},
  uCrack:{value:0},uPlow:{value:new THREE.Vector4(0,0,0,0)},uPlowX:{value:new THREE.Vector2(9,9)},uT:{value:0},uWash:{value:0},uGnd:{value:0},uCr:{value:[...Array(8)].map(()=>new THREE.Vector3(0,0,0))},uEnv:{value:new THREE.Vector3(.62,.67,.81)},uFaceN:{value:1},uSign:{value:null},uSky:{value:0},uPost:{value:0},uShade:{value:.30},uDust:{value:new THREE.Vector3(1,1,1)},uClac:{value:new THREE.Vector4(0,0,0,0)},uClacC:{value:new THREE.Vector3(.62,1,1)},uHeadE:{value:0},uFaceR:{value:null},uFaceRN:{value:1},uRimD:{value:new THREE.Vector3(0,.3,-1)},uRimC:{value:new THREE.Vector4(1,1,1,0)},uKeyC:{value:new THREE.Vector3(1.55,.86,.42)},uKey7:{value:new THREE.Vector3(0,0,0)},uFoam:{value:new THREE.Vector4(0,0,-1,0)},uEclair:{value:0},uSeaA:{value:new THREE.Vector3(.20,.72,.74)},uSeaB:{value:new THREE.Vector3(.08,.40,.62)},uOeil:{value:new THREE.Vector4(0,0,0,0)},uOeilL:{value:new THREE.Vector4(0,0,1,0)},uNet:{value:new THREE.Vector4(0,0,0,0)},uSB:{value:1},uBD:{value:0},uDos:{value:0},uInkW:{value:1},uDp:{value:new THREE.Vector3(.21,.25,.49)},uCiel:{value:[...Array(5)].map(()=>new THREE.Vector3())},uLune2:{value:new THREE.Vector4(0,.3,-1,0)},uCielK:{value:new THREE.Vector3(1,.6,0)}};export const HEROF={value:1},BGF={value:0};export const FLAGS={skip:0};
const NOISE=`
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+3.7));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float vedge(vec2 p){vec2 n=floor(p),f=fract(p),mg,mr;float md=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+h2(n+g)*.9-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
 md=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(i,j),r=g+h2(n+g)*.9-f;if(dot(mr-r,mr-r)>1e-5)md=min(md,dot(.5*(mr+r),normalize(r-mr)));}return md;}
float st(float e,float x){float w=fwidth(x)*.7+1e-5;return smoothstep(e-w,e+w,x);}`;
const VERT=`attribute vec3 aCol,aBind;attribute float aPat,aCell;varying vec3 vW,vN,vC,vB;varying float vP,vCell;
#ifdef USE_INSTANCING_COLOR
#endif
void main(){mat4 M=modelMatrix;
#ifdef USE_INSTANCING
M=M*instanceMatrix;
#endif
vec4 w=M*vec4(position,1.);vW=w.xyz;vN=mat3(M)*normal;vC=aCol;
#ifdef USE_INSTANCING_COLOR
vC*=instanceColor;
#endif
vB=aBind;vP=aPat;vCell=aCell;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG=`precision highp float;varying vec3 vW,vN,vC,vB;varying float vP,vCell;uniform vec3 uSun,uFog,uTint;uniform float uMouil,uFogK,uCrack,uT,uWash,uGnd;uniform vec3 uCr[8];uniform vec3 uEnv;uniform vec4 uFlat,uLamp[8],uPlow;uniform vec2 uPlowX;uniform sampler2D uShadow,uFace,uSign;uniform float uFaceN,uPost,uHero,uShade;uniform vec3 uDust;uniform mat4 uSM;uniform vec4 uCut,uClac;uniform vec3 uClacC;uniform float uHeadE,uFaceRN;uniform sampler2D uFaceR;uniform vec3 uRimD,uKeyC,uKey7,uSeaA,uSeaB;uniform vec4 uLune2;uniform vec4 uRimC,uFoam,uOeil,uOeilL,uNet;uniform float uSB;
${NOISE}
float shadow(vec3 w,vec3 n){vec4 p=uSM*vec4(w+n*.026*uSB,1.);vec3 q=p.xyz*.5+.5;if(q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return 1.;float s=0.;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)s+=step(q.z-.0012,texture2D(uShadow,q.xy+vec2(i,j)*.00045).r);return smoothstep(.3,.7,s/9.);}
// a cell of broken rock: which one, and how far to its border
vec3 vfac(vec2 p){vec2 n=floor(p),f=fract(p),g0;float a=8.,b=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+h2(n+g)*.9-f;float d=dot(r,r);if(d<a){b=a;a=d;g0=g;}else if(d<b)b=d;}return vec3(n+g0,sqrt(b)-sqrt(a));}
vec3 h3(vec2 p){return vec3(h1(p+1.3),h1(p+5.9),h1(p+9.1))-.5;}
// the comic light: lit, shadow, deep shadow, pen strokes where the light turns, fires in three hard steps, a bright edge
uniform float uBD;uniform vec3 uDp;
float ln(float d,float w){float p=fwidth(d)*.8+1e-5;return 1.-smoothstep(w-p,w+p,abs(d));}
vec3 bd(vec3 b,vec3 N,vec3 V,vec3 q,float wf,float s,float D,float K,float mk){float d=dot(N,uSun)+wf*.7;float l=st(.17,d)*s,m=st(-.36,d);vec3 c=b*mix(mix(uDp,uTint,m),uEnv,l);
 if(K>0.){float tr=(1.-l)*(1.-smoothstep(.02,.36,abs(d+.02)))*smoothstep(K>10.?9.:60.,2.,D);float hs=abs(fract((q.x+q.y*1.3+q.z*.6)*K)-.5);mk=max(mk,(1.-st(.11*tr,hs))*step(.05,tr)*.34);}
 for(int i=0;i<8;i++){vec4 L=uLamp[i];if(L.y<-50.)continue;vec3 e=L.xyz-vW;float r=length(e),a=1.15*max(0.,1.-r/L.w);a=a*(.42+.72*dot(N,e/r))+wf*.12;float w=.30*st(.10,a)+.34*st(.27,a)+.42*st(.50,a);c=mix(c,c*.60,clamp(w*1.2,0.,1.))+b*uKeyC*w;}
 c=mix(c,vec3(.035,.030,.085),clamp(mk,0.,1.));
 if(uRimC.a>0.){vec3 nv=normalize((viewMatrix*vec4(N,0.)).xyz);vec2 rd=normalize((viewMatrix*vec4(uRimD,0.)).xy+vec2(1e-4,0.));float f=1.-max(dot(N,V),0.),e=dot(nv.xy,rd);float k=st(.62,f+.42*e)*st(.15,e);c=mix(c,(b*.5+.5)*uRimC.rgb,k*uRimC.a);}
 return c;}
void main0(){if(uFlat.a>.5){gl_FragColor=vec4(uFlat.rgb,1.);return;}
 int P=int(vP+.5);vec3 N=normalize(vN),b=vC,V=normalize(cameraPosition-vW);float D=distance(cameraPosition,vW);
 if(P==14){vec4 q=texture2D(uSign,vB.xy);float l=st(.0,dot(N,uSun));gl_FragColor=vec4(uBD>.5?bd(q.rgb,N,V,vB,0.,1.,D,0.,0.):q.rgb*mix(uTint,vec3(1.),l*.5+.5)*uEnv,1.);return;}
 if(P==5){gl_FragColor=vec4(mix(b,uFog,.0),1.);return;}
 float bias=.12;vec3 tint=uTint;float sh=shadow(vW,N);
 if(uBD>.5&&(P==13||P==11||P==2||P==7||P==16||P==0)){float g=fbm(vB.xy*3.+vB.z*2.3);if(P==13)b=uDust;vec3 c=bd(b,N,V,vB,(g-.5)*.30,sh,D,P==13?0.:20.,0.);float fg=1.-exp(-max(D-14.,0.)*uFogK);c=mix(c,uFog,clamp(fg,0.,.90));gl_FragColor=vec4(c,1.);return;}
 if(P==12){float l=st(.25,dot(N,uSun));gl_FragColor=vec4(mix(b*vec3(.80,.82,.93),b,l)*uEnv,1.);return;}
 if(P==10){ // the ball head: lavender crescent and a face drawn on the front
  vec3 nv=normalize((viewMatrix*vec4(N,0.)).xyz),lv=(viewMatrix*vec4(uSun,0.)).xyz;vec2 l=normalize(lv.xy+vec2(.0001));
  float cr=st(1.,length(nv.xy-l*uShade)*.985+.0);vec3 c=mix(vec3(.973,.965,.949),vec3(.70,.66,.82),cr);
  float rim=st(.955,length(nv.xy))*st(.35,dot(nv.xy,l));c=mix(c,vec3(1.,.93,.84),rim);
  if(vB.z>0.){float fi=floor((1.-vC.r)*16.+.5);vec4 f=texture2D(uFace,vec2((clamp(vB.x*.5+.5,.002,.998)+fi)/uFaceN,vB.y*.5+.5));c=mix(c,f.rgb/max(f.a,.001),f.a);}
  gl_FragColor=vec4(c*mix(vec3(1.),uEnv,uHeadE),1.);return;}
 if(P==1){float g=vn(vec2(atan(vB.x,vB.z)*9.+vB.x*30.,vB.y*2.2));b*=1.-.22*st(.62,g);}
 if(P==2){float g=fbm(vB.xy*2.6+vB.z*3.1);b*=1.+.10*st(.52,g)-.10*st(.62,1.-g);float e=vedge(vB.xz*1.1+vB.y*.7+g);b*=1.-.35*(1.-st(.018,e))*st(.45,g);}
 if(P==4){float sn=vB.y*.33+fbm(vec2(vB.x*.55,vB.y*.9))*1.5;float s1=st(1.42,2.-sn+.35*vn(vec2(vB.x*2.3,1.)));float r=fract(vB.x*3.2);b*=1.-.38*(1.-st(.16,r))-.18*(1.-st(.12,fract(vB.y*2.6)));b=mix(b,vec3(.72,.78,.91),st(1.34,2.-sn+.35*vn(vec2(vB.x*2.3,1.))));b=mix(b,vec3(.86,.91,.98),s1);}
 if(P==6){float r=fract(vB.x*14.+vB.y*2.);b*=1.-.35*(1.-st(.25,r));}
 if(P==7){float g=abs(N.y)>.985?vn(vec2(vB.x*2.6,vB.z*30.)):vn(vec2(atan(vB.x,vB.z)*2.4,vB.y*5.));b*=1.-(abs(N.y)>.985?.13:.25)*st(.6,g);}
 if(P==9){float g=fbm(vec2(vB.x*9.+vB.z*5.,vB.y*5.));b*=1.-.0*g;}
 if(P==3){vec2 p=vW.xz;float n=fbm(p*.55),n2=fbm(p*2.7+9.);float row=floor(p.x/.92),off=h1(vec2(row,3.));vec2 tc=vec2(p.x/.92,p.y/1.35+off);vec2 id=floor(tc),f=fract(tc);
  float gap=min(min(f.x,1.-f.x)*.92,min(f.y,1.-f.y)*1.35)+(.5-n2)*.02;float tone=h1(id+1.7);
  vec3 stone=mix(vec3(.40,.45,.58),vec3(.50,.55,.68),tone);stone*=1.-.13*st(.55,n2)+.08*st(.66,1.-n2);float gl=1.-st(.018,gap);stone=mix(stone,vec3(.20,.21,.32),gl);
  float lane=smoothstep(1.5,3.4,abs(p.x+.3+sin(p.y*.5)*.4));float s=n*.75+n2*.25+lane*.42-.06;
  float plow=0.;for(int k=0;k<2;k++){float px=k==0?uPlowX.x:uPlowX.y;float e=abs(p.x-px)+(n2-.5)*.10;float in1=step(uPlow.x-.1,p.y)*step(p.y,uPlow.y+.1);plow=max(plow,(1.-st(.21,e))*in1);}
  s+=.17*smoothstep(1.6,2.4,p.y)*(1.-smoothstep(4.6,6.,p.y));
  float sn=st(.52,s)*(1.-plow),sn2=st(.555,s)*(1.-plow);b=mix(stone,vec3(.70,.76,.89),sn);b=mix(b,vec3(.86,.91,.98),sn2);b=mix(b,vec3(.80,.86,.95),sn2*st(.6,n2));
  b=mix(b,vec3(.24,.25,.36),plow*st(.35,n2));
  if(uGnd>.5){float a=fbm(p*vec2(.35,.9)+3.),e=vedge(p*.42+a*.5),e2=vedge(p*1.3+7.);b=mix(vec3(.50,.68,.80),vec3(.62,.79,.88),st(.5,a));b=mix(b,vec3(.80,.91,.96),(1.-st(.012,e))*.9+(1.-st(.010,e2))*.35);b=mix(b,vec3(.88,.93,.98),st(.60,n*.7+n2*.3+smoothstep(7.,13.,length(p))*.5));}
  {float cc=0.;float e=vedge(p*3.4+11.),e2=vedge(p*8.+3.);for(int k=0;k<8;k++){float R=uCr[k].z;if(R<=0.)continue;float r=length(p-uCr[k].xy)+(.5-n2)*.3*R;cc=max(cc,max(1.-st(.05*(1.5-r/R),e),(1.-st(.07,e2))*(1.-st(R*.5,r)))*(1.-st(R,r)));}b=mix(b,uGnd>.5?vec3(.16,.30,.42):vec3(.10,.09,.17),cc);}
  if(uCrack>0.){float r=length(p)+(.5-n2)*.3;float e=vedge(p*2.6+11.),e2=vedge(p*6.+3.);float in1=1.-st(uCrack,r);float c=max((1.-st(.035*(1.6-r/uCrack),e)),(1.-st(.05,e2))*(1.-st(uCrack*.45,r)));b=mix(b,vec3(.10,.09,.17),c*in1);}
  bias=.05;}
 // 20 hide: vP carries how far up the back the point is; belly, back, dark stripes, scales near the lens
 if(P==20){float k=(vP-19.55)/.9,g=fbm(vB.zy*1.7+vB.x*.6),e=k+(g-.5)*.22;vec3 be=mix(b,vec3(.95,.86,.68),.72);float s1=sin(vB.z*5.2+g*5.5+vB.y*1.1)*.5+.5;float str=st(.60+.30*(1.-smoothstep(.50,.95,k)),s1)*step(.5,k);vec3 bk=mix(b,b*vec3(.60,.62,.72),str);bk=mix(bk,b*1.10,st(.66,vn(vB.zy*2.3+7.))*.5*(1.-str));b=mix(be,bk,st(.36,e));
  float ed=vedge(vB.zy*7.+vB.x*4.);b*=1.-.14*(1.-st(.05,ed))*(1.-smoothstep(5.,16.,D))*step(.45,vn(vB.zy*1.4+3.));}
 // 15 asphalt, 16 floor boards, 17 paving tiles, 18 grass, 19 plaster
 if(P>=15&&P<=19){vec2 p=P==19?vec2(vW.x+vW.z,vW.y):vW.xz;float n=fbm(p*.7),n2=fbm(p*3.1+9.);
  if(P==15)b*=1.-.10*st(.55,n)+.07*st(.62,n2);
  if(P==16){float r=floor(p.y/.17),o=h1(vec2(r,3.))*2.,k=floor(p.x/1.9+o),f=fract(p.y/.17),g=fract(p.x/1.9+o);b*=.90+.16*h1(vec2(r,k));b*=1.-.20*st(.60,vn(vec2(p.x*1.3+r*7.,p.y*16.)));b*=1.-.42*(1.-st(.055,min(f,1.-f)))*1.-.0;b*=1.-.4*(1.-st(.006,min(g,1.-g)));}
  if(P==17){vec2 t=p/.62;t.x+=.5*mod(floor(t.y),2.);vec2 id=floor(t),f=fract(t);b*=.93+.12*h1(id+.7);b*=1.-.10*st(.58,n2);float g=min(min(f.x,1.-f.x),min(f.y,1.-f.y))+(.5-n2)*.02;b=mix(b,b*vec3(.52,.50,.62),1.-st(.026,g));}
  if(P==18){float g=fbm(vec2(p.x*2.2,p.y*7.));b*=1.-.16*st(.55,n)+.12*st(.60,g);}
  if(P==19){b*=1.-.035*st(.60,fbm(p*vec2(.8,.6)));}
  else{float cc=0.,e=vedge(p*3.4+11.),e2=vedge(p*8.+3.);for(int k=0;k<8;k++){float R=uCr[k].z;if(R<=0.)continue;float r=length(p-uCr[k].xy)+(.5-n2)*.3*R;cc=max(cc,max(1.-st(.05*(1.5-r/R),e),(1.-st(.07,e2))*(1.-st(R*.5,r)))*(1.-st(R,r)));}b=mix(b,vec3(.12,.09,.16),cc);}
  bias=.05;}

 // ---- the look of the twin film. 24 a real face, 25 skin, 26 cloth, 27 hair, 28 the hero's ball, 29 the sea, 30 painted things, 31 rubble wall, 32 wet concrete, 33 steel panels
 if(P>=24&&P<=33||P==37||P==38){float cr=clamp((vP-float(P)+.4)/.8,0.,1.),nl=dot(N,uSun),sf=shadow(vW,N),lit;vec3 c;vec3 q=vB;
  if(uBD>.5&&P==29){vec2 p=vW.xz;float far=smoothstep(30.,260.,D);vec2 u=p*mix(vec2(.34,.95),vec2(.05,.22),far);float n=fbm(u+vec2(uT*.10,uT*.05)),n2=fbm(u*2.3+vec2(-uT*.16,uT*.07)+n*1.4);c=mix(uSeaB,uSeaA,st(.52,n));c=mix(c,uSeaA*1.45+.03,st(.60,n2)*.85);c=mix(c,vec3(.035,.030,.085),ln(n-.52,.004)*.55*(1.-far));
   vec3 L=normalize(uLune2.xyz);vec2 a=normalize(vW.xz-cameraPosition.xz),bm=normalize(L.xz);float az=1.-smoothstep(.0,.11+.10*(1.-far),length(a-bm));c=mix(c,vec3(.80,.88,1.),st(.60-.16*az,n2)*step(.02,az)*.9*uLune2.w);
   for(int i=0;i<8;i++){vec4 L=uLamp[i];if(L.y<-50.)continue;float r=length(L.xyz-vW),k=max(0.,1.-r/(L.w*1.8));c=mix(c,uKeyC*vec3(1.,.72,.55),st(.70-.34*k,n2)*step(.02,k));}
   if(uFoam.z>0.){float r=length(p-uFoam.xy)-uFoam.z+(n-.5)*1.6;c=mix(c,vec3(.80,.90,1.05),(1.-st(.30,r)));}
   float fg=1.-exp(-max(D-20.,0.)*uFogK);c=mix(c,uFog,clamp(fg,0.,.9));gl_FragColor=vec4(c,1.);return;}
  if(P==29){vec2 p=vW.xz;float d=smoothstep(4.,150.,D);vec2 w=vec2(fbm(p*.35+uT*.12),fbm(p*.35-uT*.10+7.));float f1=vedge(p*.55+w*1.6+vec2(uT*.10,0.)),f2=vedge(p*1.5+w*2.2-vec2(0.,uT*.16));float big=fbm(p*.09+uT*.02);
   c=mix(uSeaA,uSeaB,clamp(d+(big-.5)*.7,0.,1.));c*=1.-.13*st(.52,fbm(p*vec2(.5,1.3)+w));c=mix(c,c*1.22+.05,st(.60,fbm(p*vec2(.7,2.1)-w))*.7);float k=1.-smoothstep(8.,46.,D);c=mix(c,vec3(.90,1.,.99),(1.-st(.030,f1))*st(.46,w.x)*.75*k+(1.-st(.035,f2))*st(.52,w.y)*.35*k);
   if(uFoam.z>0.){float r=length(p-uFoam.xy)-uFoam.z+(w.x-.5)*1.6+.18*sin(uT*2.2);float g=(1.-st(.35,r))+(1.-st(.12,abs(r-.95-.25*sin(uT*1.6))))*st(.42,w.y)*.9;c=mix(c,vec3(.95,1.,1.),clamp(g,0.,1.));}
   float gl=st(.80,vn(p*vec2(1.2,5.)+uT*vec2(.6,1.3)))*smoothstep(12.,60.,D);c=mix(c,vec3(1.,1.,.96),gl*.55);c*=mix(vec3(1.),uEnv,.85)*mix(.86,1.,sf);
   float fg=1.-exp(-max(D-20.,0.)*uFogK);c=mix(c,uFog,clamp(fg,0.,.9));gl_FragColor=vec4(c,1.);return;}
  float w1=fbm(q.xy*7.+q.z*5.),wf=0.;vec3 sh3;bool hum=vC.r-vC.b>.10;
  if(P==24||P==25||P==28){sh3=hum?(uMouil<.5?vec3(.80,.66,.67):vec3(.70,.50,.52)):vec3(.70,.67,.86);}else sh3=uTint;
  if(P==26){float g=fbm(vec2(q.x*16.+q.z*9.,q.y*5.));wf=(g-.5)*.34;b*=1.-.05*st(.58,w1);}
  if(P==27){float an=atan(q.x,q.z+.02),g=vn(vec2(an*26.+q.y*9.,q.y*3.))*.6+vn(vec2(an*60.,q.y*7.))*.4;wf=(g-.5)*.55;b*=1.-.26*st(.60,g);}
  if(P==30){float n2=fbm(vec2(q.x*2.3+q.z*1.9,q.y*2.3+q.z*.7)*1.6),n3=fbm(vec2(q.x*7.+q.z*6.,q.y*1.6)*1.3);b*=.92+.16*n2;b*=1.+.09*st(.58,n3)-.08*st(.62,1.-n3);wf=(n2-.5)*.30;}
  if(P==31){vec2 u=q.xy*vec2(1.75,2.9);u+=.22*vec2(vn(u*1.7),vn(u*1.7+5.));float e=vedge(u);vec2 n=floor(u);float bd=8.;vec2 id=n;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+h2(n+g)*.9-fract(u);float d=dot(r,r);if(d<bd){bd=d;id=n+g;}}float t=h1(id+3.1),n2=fbm(q.xy*5.+t*9.);b*=.74+.44*t;b=mix(b,b*vec3(1.10,.97,.84),st(.62,h1(id+8.7)));b*=1.-.14*st(.56,n2);b*=1.+.12*(1.-st(.18,e))*0.+.10*st(.62,1.-n2);b=mix(vec3(.50,.47,.50)*.72,b,st(.055+.03*(n2-.5),e));wf=(n2-.5)*.3;}
  if(P==32){vec2 p=vW.xz;float n=fbm(p*vec2(.34,.20)+3.7),n2=fbm(p*1.7+9.),pu=st(.505,n+.16*(n2-.5)),ed=st(.480,n+.16*(n2-.5));vec2 g=abs(fract(p/3.4)-.5);float sm=st(.4945,max(g.x,g.y));b*=.93+.13*st(.52,n2);b*=1.-.30*sm*(1.-pu);b=mix(b,b*.80,ed);
   vec3 we=mix(b*vec3(.40,.43,.54),uFog*.62,.30);float rf=vn(vec2(p.x*1.15,p.y*.16+4.))+.35*vn(vec2(p.x*3.3,p.y*.7));we=mix(we,we*1.55+.045,st(.80,rf));we=mix(we,we*1.9+.09,st(1.02,rf)*.8);b=mix(b,we,pu);
   float cc=0.,e=vedge(p*3.4+11.),e2=vedge(p*8.+3.);for(int k=0;k<8;k++){float R=uCr[k].z;if(R<=0.)continue;float r=length(p-uCr[k].xy)+(.5-n2)*.3*R;cc=max(cc,max(1.-st(.05*(1.5-r/R),e),(1.-st(.07,e2))*(1.-st(R*.5,r)))*(1.-st(R,r)));}b=mix(b,vec3(.07,.07,.13),cc);wf=0.;}
  if(P==37){vec2 p=vW.xz;float n=fbm(p*vec2(.42,.17)+3.7),n2=fbm(p*1.7+9.),g=vn(p*75.),k=1.-smoothstep(3.,12.,D),pu=uMouil*st(.555,n+.16*(n2-.5)),ed=uMouil*st(.525,n+.16*(n2-.5));b*=.95+.11*st(.55,g)*k;b*=1.-.10*st(.56,n2);b=mix(b,b*.84,ed);
   vec3 we=mix(b*vec3(.58,.62,.72),uFog*.92,.46);float rf=vn(vec2(p.x*1.15,p.y*.16+4.))+.35*vn(vec2(p.x*3.3,p.y*.7));we=mix(we,uFog*1.03,st(.86,rf)*.75);b=mix(b,we,pu);
   float cc=0.,e=vedge(p*3.4+11.),e2=vedge(p*8.+3.);for(int k=0;k<8;k++){float R=uCr[k].z;if(R<=0.)continue;float r=length(p-uCr[k].xy)+(.5-n2)*.3*R;cc=max(cc,max(1.-st(.05*(1.5-r/R),e),(1.-st(.07,e2))*(1.-st(R*.5,r)))*(1.-st(R,r)));}b=mix(b,vec3(.12,.11,.17),cc);wf=0.;}
  if(P==33){float n2=fbm(q.xy*vec2(1.3,.55)+2.),x=q.x/1.55,y=q.y/2.7;float t=h1(vec2(floor(x),floor(y)+3.));vec2 g=vec2(min(fract(x),1.-fract(x))*1.55,min(fract(y),1.-fract(y))*2.7);b*=.90+.17*t;b*=1.-.10*st(.56,n2);b*=1.-.10*st(.60,vn(vec2(q.x*5.,q.y*.45)));b=mix(b,b*.45,1.-st(.022,min(g.x,g.y)));b*=1.+.18*(1.-st(.055,min(g.x,g.y)))*st(.022,min(g.x,g.y));
   float hz=1.+q.z*2.2,fr=(q.y/hz+.9*fbm(vec2(q.x*1.5,q.y*1.1)/hz)-1.35);vec3 fz=q.z>.5?vec3(.80,.17,.19):uFog;b=mix(b,mix(b,fz*1.22+.03,.42),1.-st(.0,fr));b=mix(b,mix(b,fz*1.30+.05,.40),1.-st(-.45,fr));wf=(n2-.5)*.2;}
  float mk=0.,hot=0.;if(P==38){vec2 p=vW.xz;float n=fbm(p*.9),n2=fbm(p*3.1+4.),e=vC.r+(n2-.5)*.42,u=vC.g+(n2-.5)*.30;b=mix(vec3(1.,.83,.60),vec3(.88,.70,.53),st(.53,n));float h=vW.y*2.1+n*2.6,cr=abs(fract(h)-.5);mk=(1.-smoothstep(.014,.014+fwidth(h)*1.6,cr))*st(.52,vn(p*1.3+9.))*.6*smoothstep(46.,9.,D);
   vec3 gr=mix(vec3(.36,.60,.44),vec3(.27,.49,.42),st(.52,fbm(p*1.7+3.)));b=mix(b,gr,st(.5,e));mk=max(mk,ln(e-.5,.012)*.75*smoothstep(70.,12.,D));float bl=abs(fract(p.x*7.+n2*3.)-.5);mk=max(mk,(1.-st(.07,bl))*st(.62,vn(p*vec2(3.,1.6)))*st(.56,e)*.35*smoothstep(26.,6.,D));
   b=mix(b,vec3(.37,.30,.36),st(.42,u));b=mix(b,vec3(.20,.16,.24),st(.72,u));mk=max(mk,ln(u-.42,.014)*.85*smoothstep(80.,12.,D));float w=vW.y+.05*sin(uT*1.3+n*9.)+(n-.5)*.12;b=mix(b,b*vec3(.62,.66,.80),1.-st(.30,w));b=mix(b,vec3(1.05,1.08,1.1),1.-st(.13,w));mk*=st(.30,w);wf=(n2-.5)*.16;hot=vC.b>.02?(1.-st(.05+.10*vC.b,vedge(p*2.3+n2*.6)))*st(.34,vC.b+(n2-.5)*.4):0.;}
  if(uBD>.5){float sf2=P==24||P==28?mix(1.,sf,.55):sf;if(P==37)mk=0.;if(cr>.001&&P>=24&&P<=27)mk=max(mk,st(.52,cr)*.62);float g=fbm(q.xy*5.+q.z*4.);
   c=bd(b*(P==28?vec3(1.04):vec3(1.)),N,V,q,P==28||P==24?0.:wf+(g-.5)*.10,sf2,D,P==28||P==24||P==38||P==37?0.:P==25||P==26||P==27?26.:9.,mk);c=mix(c,vec3(1.,.56,.17),hot);}
  // light
  else if(P==28){vec3 nv=normalize((viewMatrix*vec4(N,0.)).xyz),lv=(viewMatrix*vec4(uSun,0.)).xyz;vec2 l=normalize(lv.xy+vec2(.0001));float k=st(1.,length(nv.xy-l*uShade)*.985);c=mix(b,b*sh3,k);c=mix(c,c*vec3(.94,.93,.97),st(.62,fbm(vB.xy*2.1+4.))*.5*k);lit=1.-k;}
  else if(P<=25){float hl=nl+.02;lit=smoothstep(-.02,.26,hl)*sf;c=mix(b*sh3,b,lit);float bd=exp(-pow((hl-.10)/.15,2.))*sf;c=mix(c,c*vec3(1.13,.93,.84),bd*.55*(hum?1.:0.));c*=1.-.15*(1.-smoothstep(-.9,.0,hl));c*=.965+.07*smoothstep(.1,.95,hl)*lit;vec3 hv=normalize(uSun+V);c+=vec3(.16,.15,.13)*pow(max(dot(N,hv),0.),26.)*lit*(P==24?1.:.6);c*=.985+.03*vn(q.xy*260.+q.z*190.);}
  else{float ed=P>=30?.10:0.;lit=ed>0.?smoothstep(.10-ed,.10+ed,nl+wf):st(.10,nl+wf*.5);lit*=P>=30?mix(.0,1.,sf):sf;c=mix(b*sh3,b,lit);if(P<=26)c=mix(c,c*vec3(.86,.84,.93),(1.-st(-.52,nl+wf*.4))*.8);if(P==26)c=mix(c,min(c*1.09+.012,vec3(1.)),st(.80,nl+wf)*lit);if(P==27)c=mix(c,c*1.35+.05,st(.70,nl+wf)*lit*.8);if(P<=25)c=mix(c,min(c*1.045+.01,vec3(1.)),st(.84,nl)*lit*.7);}
  if(uBD<.5&&(P==24||P==25||P==26||P==27))c=mix(c,hum||P>25?c*vec3(.42,.30,.36):c*vec3(.44,.40,.58),st(.52,cr)*(P==27?.75:.85));
  if(uBD<.5){c*=uEnv;
  // warm lamps, in soft painted steps
  for(int i=0;i<8;i++){vec4 L=uLamp[i];if(L.y<-50.)continue;vec3 d=L.xyz-vW;float r=length(d),wr=max(dot(N,d/r)*.75+.25+wf*.4,0.);float a=L.w/(1.+r*r)*wr;float k=P>=30?smoothstep(.03,.55,a)*.95:st(.12,a)*.34+st(.26,a)*.30+st(.55,a)*.22;vec3 kc=i==7&&uKey7.x>0.?uKey7:uKeyC;c=mix(c,b*kc+kc*vec3(.05,.03,.02),k*(P==28?.34:.72));}
  // a line of light along the edge that looks away
  if(uRimC.a>0.&&P<=28){float f=1.-max(dot(N,V),0.);float k=st(.56,f+.30*max(dot(N,uRimD),0.)-.10)*st(.12,dot(N,uRimD));c=mix(c,uRimC.rgb,k*uRimC.a*(P==24||P==25?.30:1.));}}
  if(P==24&&q.z>.012){vec2 uvf=clamp(q.xy/.25+.5,.002,.998);float fi=floor(vCell+.5);vec4 f=texture2D(uFaceR,vec2((uvf.x+fi)/uFaceRN,uvf.y));vec3 fc=f.rgb/max(f.a,.001);c=mix(c,fc*mix(vec3(1.),c/max(b,vec3(.05)),.80),f.a);}
  if(P==28&&vB.z>0.){float fi=floor(vCell+.5);vec4 f=texture2D(uFace,vec2((clamp(vB.x*.5+.5,.002,.998)+fi)/uFaceN,vB.y*.5+.5));vec3 fc=f.rgb/max(f.a,.001);c=mix(c,fc*mix(vec3(1.),c/max(b,vec3(.05)),.6),f.a);}
  float fg=1.-exp(-max(D-14.,0.)*uFogK);c=mix(c,uFog,clamp(fg,0.,.90));gl_FragColor=vec4(c,1.);return;}

 // ---- the film of the last giant. 34 a mountain (colour = how much snow, ice, forest), 35 the wall of the ice cave with an eye behind it, 36 fire that turns to smoke (colour = heat, grey)
 if(P==34){float sf=shadow(vW,N),sa=vC.r,ic=vC.g,fo=vC.b;vec2 p=vec2(vW.x+vW.z*.42,vW.y*.40+vW.z*.26);float n=fbm(vW.xz*.20+vW.y*.09),n2=fbm(p*.8+3.);vec3 f1=vfac(p*.42+n2*.7),f2=vfac(p*1.55+n2*1.2+5.);
  vec3 a1=h3(f1.xy),a2=h3(f2.xy);float nr=1.-smoothstep(70.,260.,D);vec3 M=normalize(N+a1*.85+a2*.50*nr);
  float sn=smoothstep(-.03,.035,M.y+.34*(n-.5)+sa*.62-.86);
  vec3 rk=mix(vec3(.40,.375,.40),vec3(.585,.515,.475),a1.x+.5);rk*=.88+.24*(a2.y+.5);rk*=1.-.42*(1.-smoothstep(.02,.07,f2.z))*nr;
  float lr=smoothstep(.0,.22,dot(M,uSun))*sf;vec3 c=mix(rk*vec3(.50,.52,.72),rk,lr);
  vec3 Q=normalize(N+(vec3(fbm(vW.xz*.42),.5,fbm(vW.xz*.42+9.))-.5)*.9);float ls=smoothstep(-.03,.26,dot(Q,uSun))*mix(.0,1.,sf);vec3 cs=mix(vec3(.535,.635,.825),vec3(.945,.965,.995),ls);cs*=1.-.05*st(.58,fbm(vW.xz*vec2(1.1,.5)))*ls;c=mix(c,cs,sn);
  if(ic>.02){vec2 q=vec2(vW.x*.15+.35*n2,vW.z*.24+vW.y*.21+.006*vW.x*vW.x)+n*.4;float e=vedge(q),e2=vedge(q*2.7+4.);vec3 fi=vfac(q*1.9);float li=smoothstep(-.05,.34,dot(normalize(N+h3(fi.xy)*.7),uSun))*sf;vec3 I=mix(vec3(.335,.560,.720),vec3(.780,.900,.955),li);I=mix(I,vec3(.90,.95,.985),st(.56,n2)*.6*li);I=mix(I,vec3(.225,.430,.600),(1.-smoothstep(.018,.055,e))*.72);I=mix(I,vec3(.30,.53,.69),(1.-smoothstep(.014,.045,e2))*.42*nr);c=mix(c,I,smoothstep(.35,.62,ic+(n2-.5)*.5));}
  if(fo>.02){vec3 g=mix(vec3(.17,.235,.30),vec3(.335,.425,.375),smoothstep(-.02,.24,dot(N,uSun))*sf);g=mix(g,vec3(.72,.79,.88),st(.66,fbm(vW.xz*.9+vW.y*.5))*.35);c=mix(c,g,smoothstep(.35,.60,fo+(n-.5)*.7));}
  c*=uEnv;for(int i=0;i<8;i++){vec4 L=uLamp[i];if(L.y<-50.)continue;vec3 d=L.xyz-vW;float r=length(d),a=L.w/(1.+r*r*(uFogK>.008?.34:.05))*max(dot(M,d/r)*.7+.3,0.);c=mix(c,c*uKeyC+uKeyC*.10,clamp(a,0.,.85));}
  float fg=1.-exp(-max(D-34.,0.)*uFogK);c=mix(c,uFog,clamp(fg,0.,.92));gl_FragColor=vec4(c,1.);return;}
 if(P==35){vec2 q=vB.xy;float sf=shadow(vW,N),n=fbm(q*.75+2.),n2=fbm(q*3.1+7.);vec3 f1=vfac(q*.62+n*1.1),f2=vfac(q*2.3+n2*.8);vec3 M=normalize(N+h3(f1.xy)*.62+h3(f2.xy)*.22);float l=smoothstep(-.10,.55,dot(M,uSun)),dp=clamp(.42+1.0*(n-.5)+.055*(q.y-1.2)+.16*h3(f1.xy).x,0.,1.);
  float cl=uNet.w>0.?1.-smoothstep(uNet.z*.62,uNet.z,length((q-uNet.xy)*vec2(1.,.92))+.20*(n2-.5)):0.;// where a sleeve has wiped the frost away
  vec3 c=mix(vec3(.165,.355,.495),vec3(.520,.755,.845),dp);c*=mix(.82,1.12,l);float vis=0.;
  if(uOeil.w>0.){vec2 rf=.10*(h3(f1.xy).xy)+.035*(vec2(n2,fbm(q*3.1+19.))-.5);vec2 g=(q-uOeil.xy+rf*(1.-cl))/uOeil.w;float R=length(q-uOeil.xy)/uOeil.w;vis=uOeilL.z*(1.-smoothstep(1.55,3.1,R+.5*(n-.5)));vec3 sk=mix(vec3(.60,.60,.735),vec3(.905,.900,.935),smoothstep(-1.3,.9,g.y+.35*g.x));
   vec2 k=vec2(g.x/.735,g.y);float lid=clamp(1.-uOeil.z,0.,1.),yl=1.-2.*lid,inr=length(k);float bend=yl-(.055+.13*lid*lid)*(1.-min(k.x*k.x,1.6))-.13*k.x*(1.-lid);float ey=(1.-smoothstep(.985,1.015,inr))*(1.-smoothstep(bend-.012,bend+.012,k.y));vec3 pc=vec3(.045,.036,.085);vec2 v=k-vec2(0.,-.40)-uOeilL.xy;pc=mix(pc,vec3(.225,.205,.36),1.-smoothstep(.97,1.03,length(v/vec2(.68,.47))));vec2 hh=k-vec2(-.27,.27-.30*lid)-uOeilL.xy*.7;pc=mix(pc,vec3(1.),1.-smoothstep(.95,1.05,length(hh/vec2(.36,.31))));vec2 h_=k-vec2(.30,-.42)-uOeilL.xy;pc=mix(pc,vec3(.93,.95,1.),(1.-smoothstep(.93,1.07,length(h_/vec2(.13,.115))))*.8);
   sk*=1.-.16*(1.-smoothstep(1.0,1.42,inr));sk=mix(sk,pc,ey);float hw=.30+sqrt(max(.03,1.-yl*yl));float ex=max(abs(k.x)-hw,0.);float ln=1.-smoothstep(.060,.085,length(vec2(ex*.735,k.y-bend)));sk=mix(sk,vec3(.055,.040,.095),ln);vec3 th=mix(sk*vec3(.62,.82,.92)+vec3(.0,.03,.05),sk*vec3(.93,.98,1.),cl);c=mix(c,th,vis*mix(.80,.97,cl));}
  float e=vedge(q*.42+n*.8),e2=vedge(q*1.25+n2*.5+3.);float kc=(1.-cl*.85);c=mix(c,vec3(.80,.93,.97),(1.-smoothstep(.003,.012,e))*.42*kc);c=mix(c,vec3(.74,.90,.95),(1.-smoothstep(.003,.010,e2))*.16*kc);
  vec2 bq=q*5.5;vec2 bi=floor(bq);float br=.05+.13*h1(bi+3.);c=mix(c,vec3(.86,.95,.98),(1.-smoothstep(br*.75,br,length(fract(bq)-.25-.5*h2(bi))))*step(.80,h1(bi+7.))*.55*kc);
  c=mix(c,vec3(.93,.98,1.),st(.62,vn(vec2(q.x*2.2+q.y*.7,q.y*.55)+f1.xy))*l*.16*kc);c=mix(c,vec3(.86,.93,.97),smoothstep(.45,.05,q.y+.25*(n2-.5))*.75);
  c*=uEnv;for(int i=0;i<8;i++){vec4 L=uLamp[i];if(L.y<-50.)continue;vec3 d=L.xyz-vW;float r=length(d),a=L.w/(1.+r*r)*max(dot(M,d/r)*.6+.4,0.);c=mix(c,c*uKeyC+uKeyC*.06,smoothstep(.03,.6,a)*.75);}
  c*=mix(.80,1.,sf);float fg=1.-exp(-max(D-9.,0.)*uFogK);c=mix(c,uFog,clamp(fg,0.,.85));gl_FragColor=vec4(c,1.);return;}
 if(P==36){float f=max(dot(N,V),0.),n=fbm(vB.xy*2.1+vB.z*1.7+vC.b*17.),h=vC.r*1.35+(f-.55)*.55+(n-.5)*.95;float l=smoothstep(-.35,.55,dot(N,uSun)+.7*(n-.5));vec3 g=mix(vec3(.46,.47,.60),vec3(1.,.985,.97),l)*vC.g*uEnv;if(uBD>.5){float dd=dot(N,uSun)+.7*(n-.5);g=vec3(1.02)*vC.g*mix(mix(uDp,uTint,st(-.30,dd)),uEnv,st(.22,dd));for(int i=0;i<8;i++){vec4 L=uLamp[i];if(L.y<-50.)continue;vec3 e=L.xyz-vW;float r=length(e),a=1.15*max(0.,1.-r/L.w)*(.42+.72*dot(N,e/r));g+=vC.g*uKeyC*(.22*st(.12,a)+.26*st(.34,a));}}vec3 c=g;
  c=mix(c,vec3(.36,.13,.12),smoothstep(.10,.24,h)*step(.02,vC.r));c=mix(c,vec3(.86,.30,.11),smoothstep(.26,.38,h)*step(.02,vC.r));float ht=step(.02,vC.r);c=mix(c,vec3(.985,.60,.17),smoothstep(.50,.62,h)*ht);c=mix(c,vec3(1.,.86,.42),smoothstep(.76,.88,h)*ht);c=mix(c,vec3(1.,.975,.84),smoothstep(1.06,1.20,h)*ht);
  float fg=1.-exp(-max(D-34.,0.)*uFogK);c=mix(c,uFog,clamp(fg,0.,.90)*(1.-smoothstep(.2,.6,h)));gl_FragColor=vec4(c,1.);return;}
 // 21 cut stone, 22 a wall of skulls and thigh bones, 23 water; vB.xy = metres along the wall and up
 if(P==21){vec2 p=vB.xy;float r=floor(p.y/.40),o=h1(vec2(r,7.))*1.3,L=.72+.5*h1(vec2(r,1.)),x=p.x/L+o;vec2 id=vec2(floor(x),r),f=vec2(fract(x)*L,fract(p.y/.40)*.40);float n2=fbm(p*3.1+9.),g=min(min(f.x,L-f.x),min(f.y,.40-f.y))+(.5-n2)*.022,tn=h1(id+2.3);
  b*=.86+.24*tn;b=mix(b,b*vec3(1.05,.93,.88),st(.72,h1(id+9.1)));b*=1.-.10*st(.60,n2);b*=1.+.13*(1.-st(.050,.40-f.y))*st(.03,g);b=mix(b,b*vec3(.50,.40,.50),1.-st(.020,g));}
 if(P==22){vec2 p=vB.xy;float H=.64,yy=mod(p.y,H),bd=floor(p.y/H);vec3 gap=vec3(.42,.24,.34),iv=b;vec3 lv=vec3(-.45,.62,0.);b=gap;
  if(yy<.40){float c=.094;float r=floor(yy/.08);vec2 q=vec2(p.x/c+.5*mod(r,2.),yy/.08);vec2 id=vec2(floor(q.x),r+bd*9.),f=fract(q)-.5;f+=(h2(id)-.5)*.14;float d=min(length(f-vec2(-.17,.02)),length(f-vec2(.17,.02))),t=.84+.22*h1(id+3.);float k=1.-st(.31,d);vec3 c0=iv*vec3(.95,.86,.70)*t;c0=mix(c0,c0*vec3(.72,.62,.74),st(.17,dot(f,-lv.xy)));b=mix(gap,c0,k);}
  else{float c=.235;float o=h1(vec2(bd,4.));vec2 q=vec2(p.x/c+o,(yy-.40)/.24);vec2 id=vec2(floor(q.x),bd),f=vec2(fract(q.x)-.5,q.y-.5);float a=(h1(id+5.)-.5)*.5;f=mat2(cos(a),-sin(a),sin(a),cos(a))*f;f.x*=.98;float t=.90+.16*h1(id+8.);
   float cr=length((f-vec2(0.,.09))*vec2(1.,1.06)),jw=max(abs(f.x)*1.05-.02,abs(f.y+.26)-.15);float k=max(1.-st(.415,cr),1.-st(.235,jw+.0));vec3 c0=iv*t;c0=mix(c0,c0*vec3(.74,.64,.78),st(.415,length((f-vec2(0.,.09)-lv.xy*.16))));
   float ey=min(length((f-vec2(-.165,.0))*vec2(1.,.92)),length((f-vec2(.165,.0))*vec2(1.,.92)));c0=mix(c0,vec3(.20,.10,.20),1.-st(.112,ey));c0=mix(c0,vec3(.24,.12,.22),(1.-st(.05,abs(f.x)+.45*abs(f.y+.17)))*step(-.23,f.y));c0=mix(c0,vec3(.36,.22,.30),step(f.y,-.27)*(1.-st(.016,abs(fract(f.x*9.)-.5)*.11)));b=mix(gap,c0,k);}}
 if(P==23){vec2 p=vW.xz;float w=vn(p*vec2(.55,1.6)+vec2(uT*.35,uT*.12))+.45*vn(p*vec2(1.3,4.2)+vec2(-uT*.5,uT*.2));b=mix(b*.86,b,st(.62,w));b=mix(b,b*1.16+.03,st(.86,w));b=mix(b,vec3(.92,1.,1.),st(1.08,w)*.85);bias=-1.;sh=1.;}
 float lit=st(bias,dot(N,uSun))*sh;
 vec3 c=mix(b*tint,b,lit);
 if(P==13){float d=dot(N,uSun);c=mix(vec3(.50,.55,.74),vec3(.70,.76,.90),st(-.28,d));c=mix(c,vec3(.93,.96,1.),st(.22,d))*uDust;}
 if(P==11)c=mix(b*vec3(.60,.50,.66),b,lit);
 if(P==9)c=mix(vec3(.70,.66,.82),vec3(.973,.965,.949),lit)*mix(vec3(.13,.11,.20),vec3(1.),st(.17,vC.r));else c*=P==11?vec3(.98,.95,.98):P==13?mix(vec3(dot(uEnv,vec3(.3333))),uEnv,.55)*1.28/max(1.,dot(uEnv,vec3(.3333))*1.28):uEnv*(D<9.&&P!=3&&P<15?1.12:1.);
 if(P!=3&&P!=9&&P!=13&&P!=11&&P<15){vec3 mo=normalize(vec3(-.55,.30,-.78));float k=st(.42,dot(N,mo))*(1.-lit);c=mix(c,b*vec3(.86,.94,1.18)*uEnv*1.18,k*.75);}
 for(int i=0;i<8;i++){vec4 L=uLamp[i];vec3 d=L.xyz-vW;float r=length(d);float n=P==3?(fbm(vW.xz*1.8+uLamp[i].z)-.5)*.9:0.;float a=L.w/(1.+r*r)*(.35+.65*max(dot(N,d/r),0.));a*=1.+n;
  float q=st(.10,a)*.30+st(.22,a)*.28+st(.45,a)*.3;c=mix(c,(P==9?vec3(.75):b)*vec3(1.55,.86,.42)+vec3(.08,.02,0.),q*(P==9?.25:.62));}
 c=mix(c,c*vec3(1.25,1.05,.85)+vec3(.1,.06,.02),uWash);
 float fg=1.-exp(-max(D-14.,0.)*uFogK);c=mix(c,uFog,clamp(fg,0.,.86));if(uClac.w>0.){float r=distance(vW,uClac.xyz)-uClac.w,k=(1.-smoothstep(.0,.42,abs(r)))*.95+(r<0.?.42*exp(r*.55):0.);c=mix(c,(c*.55+.45)*uClacC*1.05,clamp(k,0.,1.));}gl_FragColor=vec4(c,1.);}
void main(){if(uHero>.5&&dot(vW,uCut.xyz)<uCut.w)discard;main0();if(uPost>.5&&uFlat.a<.5)gl_FragColor.a=.5*uHero+.49/(1.+distance(cameraPosition,vW)*.1);}`;
const OV=`attribute vec3 aOut;attribute float aLW;uniform float uH,uInkW;uniform vec4 uFlat;varying float vD;varying vec3 vWo;void main(){mat4 M=modelMatrix;
#ifdef USE_INSTANCING
M=M*instanceMatrix;
#endif
vec4 w=M*vec4(position,1.);vec3 n=normalize(mat3(M)*aOut);float z=-(viewMatrix*w).z;vD=z;vWo=w.xyz;if(aLW<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
float px=aLW*projectionMatrix[1][1]/max(z,.01)*uH*.5;px*=uInkW;w.xyz+=n*aLW*uInkW*clamp(px,1.2*uInkW,6.5*uInkW)/px;gl_Position=projectionMatrix*viewMatrix*w;}`;
const OF=`precision highp float;varying vec3 vWo;uniform vec4 uCut;uniform float uPost,uHero;uniform vec4 uFlat;uniform vec3 uFog;uniform float uFogK;varying float vD;void main(){if(uHero>.5&&dot(vWo,uCut.xyz)<uCut.w)discard;if(uFlat.a>.5){gl_FragColor=vec4(uFlat.rgb,1.);return;}float fg=1.-exp(-max(vD-14.,0.)*uFogK);gl_FragColor=vec4(mix(vec3(.051,.039,.09),uFog,clamp(fg*1.05,0.,.86)),uPost>.5?.5*uHero+.49/(1.+vD*.1):1.);}`;
export const CUT={value:new THREE.Vector4(0,0,0,-1e9)};U.uCut=CUT;const UB={...U,uHero:BGF},UH={...U,uHero:HEROF};export const toon=new THREE.ShaderMaterial({uniforms:UB,vertexShader:VERT,fragmentShader:FRAG});
export const toon2=new THREE.ShaderMaterial({uniforms:UB,vertexShader:VERT,fragmentShader:FRAG,side:THREE.DoubleSide});
export const ink=new THREE.ShaderMaterial({uniforms:UB,vertexShader:OV,fragmentShader:OF,side:THREE.BackSide});
// the same materials for whoever must stay sharp while the place around them is blurred
const twin=new Map([[toon,new THREE.ShaderMaterial({uniforms:UH,vertexShader:VERT,fragmentShader:FRAG})],[toon2,new THREE.ShaderMaterial({uniforms:UH,vertexShader:VERT,fragmentShader:FRAG,side:THREE.DoubleSide})],[ink,new THREE.ShaderMaterial({uniforms:UH,vertexShader:OV,fragmentShader:OF,side:THREE.BackSide})]]);
export const sharp=g=>g.traverse(o=>{const m=twin.get(o.material);if(m)o.material=m});
const DV=`void main(){mat4 M=modelMatrix;
#ifdef USE_INSTANCING
M=M*instanceMatrix;
#endif
gl_Position=projectionMatrix*viewMatrix*M*vec4(position,1.);}`;
const depth=new THREE.ShaderMaterial({vertexShader:DV,fragmentShader:'precision highp float;void main(){gl_FragColor=vec4(gl_FragCoord.z,0.,0.,1.);}',side:THREE.DoubleSide});
export const sky=new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,vertexShader:`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`,
 fragmentShader:`precision highp float;varying vec3 vD;uniform vec4 uFlat;uniform vec3 uEnv;uniform float uSky,uPost,uEclair,uMouil,uT;uniform vec3 uCiel[5];uniform vec4 uLune2;uniform vec3 uCielK;uniform float uDos;${NOISE}
 float ln(float d,float w){float p=fwidth(d)*.8+1e-5;return 1.-smoothstep(w-p,w+p,abs(d));}
 // a drawn sky: flat bands of colour, flat clouds with a pen line, a big moon with two rings, small square stars
 // the noise of the sky all the way round: near the place where the turn closes, both ends are mixed, so that no straight edge cuts a cloud
 float tour(vec2 p,vec2 k,vec2 o){float a=fbm(p*k+o),w=smoothstep(5.0,7.5398,abs(p.x))*.5;if(w<=0.)return a;float b=fbm((p-vec2(sign(p.x)*15.0796,0.))*k+o),m=mix(a,b,w);return .5+(m-.5)/sqrt(w*w+(1.-w)*(1.-w));}
 vec3 bdciel(vec3 d){float y=d.y;vec2 p=vec2((uDos>.5?atan(-d.x,d.z):atan(d.x,-d.z))*2.4,y*4.2);float n=tour(p,vec2(1.,1.7),vec2(uT*.02,0.));vec3 c=mix(uCiel[2],uCiel[1],st(.10+.05*n,y+.02));c=mix(c,uCiel[0],st(.42,y+n*.22));
  if(uCielK.z>0.){float b=y+.05*n;vec3 e=mix(vec3(1.,.83,.52),vec3(1.,.62,.46),st(.05,b));e=mix(e,vec3(.86,.45,.58),st(.13,b));e=mix(e,vec3(.50,.38,.72),st(.25,b));e=mix(e,vec3(.25,.29,.66),st(.42,b));c=mix(c,e,uCielK.z);}
  if(uCielK.y>0.){vec2 g=p*13.,i=floor(g),f=fract(g)-.5;float r=h1(i);float s=step(.90,r)*st(-.13*fract(r*37.),-(abs(f.x)+abs(f.y)));c=mix(c,vec3(.92,.96,1.),s*uCielK.y*st(.10,y));}
  if(uLune2.w>0.){float ms=uLune2.w;float a=acos(clamp(dot(d,normalize(uLune2.xyz)),-1.,1.));c=mix(c,c+vec3(.10,.13,.20),st(-ms*2.6,-a));c=mix(c,c+vec3(.10,.13,.18),st(-ms*1.7,-a));if(a<ms*1.1){float k=fbm(d.xy*24./ms*.12);c=mix(c,mix(vec3(.95,.97,1.),vec3(.74,.81,.98),st(.50,k)),st(-ms,-a));c=mix(c,vec3(.05,.05,.12),ln(a-ms,.0018)*.6);}}
  if(uCielK.x>0.){float q=tour(p,vec2(.9,1.9),vec2(uT*.035,4.)+.5*n)+uCielK.x*.35-.12-.12*uCielK.x*st(.55,y);float a1=st(.55,q),a2=st(.66,q);vec3 k=mix(uCiel[4],uCiel[3],a2);k=mix(k,uCiel[3]*.75,st(.76,q));c=mix(c,k,a1);c=mix(c,vec3(.035,.030,.085),ln(q-.55,.0024)*.75);c=mix(c,vec3(.035,.030,.085),ln(q-.66,.0015)*.45);}
  return c;}
 void main0(){vec3 d=normalize(vD);float y=d.y;if(uSky>6.5){gl_FragColor=vec4(bdciel(d),1.);return;}vec3 c=mix(vec3(.90,.76,.76),vec3(.62,.69,.84),smoothstep(0.,.16,y));c=mix(c,vec3(.30,.40,.62),smoothstep(.12,.75,y));
 if(uSky>2.5){float a=atan(d.z,-d.x);bool nu=uSky>3.5;
  c=nu?mix(vec3(.20,.27,.46),vec3(.08,.11,.26),smoothstep(0.,.6,y)):mix(vec3(.80,.93,.96),vec3(.42,.74,.93),smoothstep(-.02,.20,y));if(!nu)c=mix(c,vec3(.16,.47,.80),smoothstep(.12,.85,y));
  vec2 p=vec2(a*2.1,y*4.6);float q=fbm(p*.9+2.),lo=smoothstep(.015,.07,y),k=lo*(1.-smoothstep(.16,.52+.25*q,y));
  float n=fbm(p*1.5+vec2(0.,q))+.22*fbm(p*5.5),e=.74-.30*k+(nu?-.12:0.);float m=st(e,n);
  float l=fbm(p*1.5+vec2(-.16,.20)+vec2(0.,q))+.22*fbm(p*5.5+vec2(-.5,.6)),sd=st(e+.055,l);float md=st(e+.0,l);
  vec3 c1=nu?vec3(.17,.22,.40):vec3(.70,.76,.92),c2=nu?vec3(.24,.30,.50):vec3(.88,.90,.98),c3=nu?vec3(.33,.40,.62):vec3(1.,.99,.97);vec3 cc=mix(c3,c2,md);cc=mix(cc,c1,sd*st(.42,fbm(p*2.6+9.)));cc=mix(cc,c,(1.-smoothstep(0.,.10,y))*.45);
  c=mix(c,cc,m);c+=uEclair*(nu?vec3(.34,.40,.52)*(.35+.65*m):vec3(0.));gl_FragColor=vec4(c*mix(vec3(1.),uEnv,.35),1.);return;}
 if(uSky>1.5){float a=atan(d.z,-d.x);vec2 p=vec2(a*2.2,y*7.);float w=fbm(p*1.2)*1.3,n=fbm(p+vec2(0.,w));c=mix(vec3(.66,.72,.82),vec3(.30,.36,.48),smoothstep(0.,.55,y));c=mix(c,c*vec3(.74,.76,.82),st(.50,n));c=mix(c,c*vec3(.80,.82,.88),st(.62,fbm(p+vec2(.1,.35)+vec2(0.,w))));gl_FragColor=vec4(c*uEnv*1.05,1.);return;}
 if(uSky>.5){float a=atan(d.z,-d.x);c=mix(vec3(.99,.88,.74),vec3(.72,.86,.95),smoothstep(-.02,.22,y));c=mix(c,vec3(.36,.62,.88),smoothstep(.15,.8,y));vec2 p=vec2(a*2.4,y*9.);if(uMouil<.5)p.x+=(fbm(vec2(p.x*1.3+p.y*.55,p.y*1.4)+11.)-.5)*1.7;float w=fbm(p*1.3)*1.2,n=fbm(p+vec2(0.,w)),k=smoothstep(.03,.14,y)*(1.-smoothstep(.45,.8,y))*.17;
  float c1=st(.60-k,n),c2=st(.63-k,fbm(p+vec2(.08,.30)+vec2(0.,w)));c=mix(c,vec3(.80,.85,.94),c1);c=mix(c,vec3(1.,.985,.95),c1*c2);gl_FragColor=vec4(c*mix(vec3(1.),uEnv,.6),1.);return;}
 float a=atan(d.z,-d.x);vec3 m=normalize(vec3(-.86,.30,-.42));float md=distance(d,m);c=mix(c,vec3(.80,.80,.90),(1.-st(.165,md))*.35);c=mix(c,vec3(.98,.95,.90),1.-st(.098,md));c=mix(c,vec3(.90,.88,.88),(1.-st(.098,md))*st(.56,fbm(d.yz*22.)));
 vec2 p=vec2(a*3.2,y*13.);float n=fbm(p+vec2(0.,fbm(p*1.3)*1.4)),k=smoothstep(.02,.12,y)*(1.-smoothstep(.42,.72,y))*.15;
 float c1=st(.60-k,n),c2=st(.64-k,fbm(p+vec2(.10,.42)+vec2(0.,fbm(p*1.3)*1.4)));
 c=mix(c,vec3(.55,.60,.79),c1*.85);c=mix(c,vec3(.93,.85,.87),c1*(1.-c2)*.9);float mo=1.-st(.098,md);gl_FragColor=vec4(c*mix(uEnv*.95,vec3(.93),mo),1.);}
 void main(){main0();if(uPost>.5&&uFlat.a<.5)gl_FragColor.a=0.;}`});

export class Batch{constructor(){this.p=[];this.n=[];this.c=[];this.b=[];this.t=[];this.l=[];this.i=[];this.bn=[];this.v=0}
  add(g,{col=[1,1,1],m,pat=0,lw=.012,bone,flat,snow,wall}={}){g=g.clone();if(flat&&g.index)g=g.toNonIndexed();const lp=g.attributes.position.clone();if(m)g.applyMatrix4(m);if(flat)g.computeVertexNormals();
    const P=g.attributes.position,N=g.attributes.normal,k=P.count;for(let i=0;i<k;i++){this.p.push(P.getX(i),P.getY(i),P.getZ(i));this.n.push(N.getX(i),N.getY(i),N.getZ(i));
      let c=col;if(flat){const f=i-i%3,r=Math.sin((P.getX(f)*37+P.getY(f)*71+P.getZ(f)*13)*9)*.5;c=col.map(q=>q*(1+.11*r))}if(snow&&N.getY(i)>snow)c=[.86,.91,.98];
      this.c.push(...c);wall?this.b.push(...wall(P.getX(i),P.getY(i),P.getZ(i),i)):this.b.push(lp.getX(i),lp.getY(i),lp.getZ(i));this.t.push(pat);this.l.push(lw);if(bone)this.bn.push(bone)}
    if(g.index)for(const q of g.index.array)this.i.push(q+this.v);else for(let i=0;i<k;i++)this.i.push(i+this.v);this.v+=k;return this}
  geo(){const g=new THREE.BufferGeometry(),f=(n,a,s)=>g.setAttribute(n,new THREE.BufferAttribute(a instanceof Float32Array?a:new Float32Array(a),s));f('position',this.p,3);f('normal',this.n,3);f('aCol',this.c,3);f('aBind',this.b,3);f('aPat',this.t,1);f('aLW',this.l,1);
    f('aOut',smoothNormals(this.p,this.n),3);g.setIndex(new THREE.BufferAttribute(new Uint32Array(this.i),1));return g}
  sk(){const g=this.geo(),bones=[...new Set(this.bn)],n=this.v,wi=new Uint8Array(n*4),ww=new Float32Array(n*4);for(let i=0;i<n;i++){wi[i*4]=bones.indexOf(this.bn[i]);ww[i*4]=1}
    return{geo:g,m:{pos:new Float32Array(this.p),nor:new Float32Array(this.n),smo:g.attributes.aOut.array.slice(),wi,ww,bones,idx:g.index.array}}}}
export function pair(g,mat=toon,inkOn=true){const o=new THREE.Group();const a=new THREE.Mesh(g,mat);a.frustumCulled=false;o.add(a);if(inkOn){const b=new THREE.Mesh(g,ink);b.frustumCulled=false;b.userData.ink=1;o.add(b)}return o}
export function sdfGeo(m,{pat=11,lw=.0065,bindOff=[0,0,0]}={}){const g=new THREE.BufferGeometry(),n=m.pos.length/3;const b=m.pos.slice();for(let i=0;i<n;i++)for(let j=0;j<3;j++)b[i*3+j]-=bindOff[j];
  g.setAttribute('position',new THREE.BufferAttribute(m.pos.slice(),3));g.setAttribute('normal',new THREE.BufferAttribute(m.nor.slice(),3));g.setAttribute('aOut',g.attributes.normal);g.setAttribute('aCol',new THREE.BufferAttribute(m.col,3));g.setAttribute('aBind',new THREE.BufferAttribute(b,3));
  g.setAttribute('aPat',new THREE.BufferAttribute(new Float32Array(n).fill(pat),1));g.setAttribute('aLW',new THREE.BufferAttribute(new Float32Array(n).fill(lw),1));g.setIndex(new THREE.BufferAttribute(m.idx,1));return g}
export class Actor{constructor(sk){this.sk=sk;this.parts=[];this.g=new THREE.Group()}
  part(geo,m){m.smoOut=m.smo?geo.attributes.aOut.array:null;this.parts.push([geo,m]);this.g.add(pair(geo));return geo}
  update(){if(FLAGS.skip)return;for(const[g,m]of this.parts){skin(m,this.sk,g.attributes.position.array,g.attributes.normal.array);g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true;if(m.smo)g.attributes.aOut.needsUpdate=true}}}

export class Renderer{constructor(W,H){this.W=W;this.H=H;const r=this.r=new THREE.WebGLRenderer({antialias:false,alpha:true,preserveDrawingBuffer:true,premultipliedAlpha:false});r.setSize(W,H,false);r.outputColorSpace=THREE.LinearSRGBColorSpace;r.autoClear=false;U.uH.value=H;
    this.rt=new THREE.WebGLRenderTarget(W,H,{samples:4});this.bg=new THREE.WebGLRenderTarget(W,H,{samples:4});this.srt=new THREE.WebGLRenderTarget(2048,2048,{type:THREE.FloatType,format:THREE.RedFormat,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});U.uShadow.value=this.srt.texture;
    this.sc=new THREE.OrthographicCamera(-6.5,6.5,6.5,-6.5,1,40);this.qs=new THREE.Scene();this.qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.qu={t:{value:null},uDir:{value:0},uLen:{value:.3},uSeed:{value:0},uAsp:{value:W/H}};
    const qv='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
    this.copy=new THREE.ShaderMaterial({uniforms:this.qu,vertexShader:qv,fragmentShader:'uniform sampler2D t;varying vec2 u;void main(){gl_FragColor=texture2D(t,u);}',depthTest:false,depthWrite:false});
    // painted smear: rows of dashes along the way the background runs
    this.smear=new THREE.ShaderMaterial({uniforms:this.qu,vertexShader:qv,depthTest:false,depthWrite:false,fragmentShader:`precision highp float;uniform sampler2D t;uniform float uDir,uLen,uSeed,uAsp;varying vec2 u;${NOISE}
     vec3 lay(vec2 q,float rows,float s){float r=floor(q.y*rows);float L=uLen*mix(.55,1.45,h1(vec2(r,s)));float x=q.x/L+h1(vec2(r,s+5.))*7.;float k=floor(x);vec3 c=vec3(0.);float cs=cos(uDir),sn=sin(uDir);
      for(int i=0;i<10;i++){float xx=(k+(float(i)+.5)/10.-h1(vec2(r,s+5.))*7.)*L;vec2 p=vec2(cs*xx-sn*(r+.5)/rows,sn*xx+cs*(r+.5)/rows);p.x/=uAsp;p+=.5;p=abs(p);p=1.-abs(1.-p);c+=texture2D(t,p).rgb;}return c/10.*(1.+.05*(h1(vec2(k,r+s))-.5));}
     void main(){vec2 p=(u-.5)*vec2(uAsp,1.);float cs=cos(uDir),sn=sin(uDir);vec2 q=vec2(cs*p.x+sn*p.y,-sn*p.x+cs*p.y);gl_FragColor=vec4(lay(q,90.,uSeed)*.42+lay(q,46.,uSeed+3.)*.30+lay(q,210.,uSeed+8.)*.28,1.);}`});
    this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),this.copy);this.q.frustumCulled=false;this.qs.add(this.q)}
  // blur of whatever moves past the camera or lies out of focus; people and dust (alpha over a half) stay sharp.
  initPost(){const{W,H}=this,qv='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';this.half=new THREE.WebGLRenderTarget(W>>1,H>>1,{depthBuffer:false});const V2=()=>new THREE.Vector2(),M=()=>new THREE.Matrix4();
    this.pu={t:this.qu.t,h:{value:null},uAsp:this.qu.uAsp,uInv:{value:M()},uV0:{value:M()},uV1:{value:M()},uCam:{value:new THREE.Vector3()},uF:{value:5},uAp:{value:.01},uSh:{value:.8},uRH:{value:H},uImp:{value:0},uImpC:{value:V2()},uImpS:{value:0},uVig:{value:.25},uGl:{value:new THREE.Vector4(0,0,0,0)},uGp:{value:V2()},uGrade:{value:new THREE.Vector4(1,1,1,0)},uFl:{value:new THREE.Vector4(0,0,0,0)},uDoux:{value:0},bl:{value:null},uBl:{value:0},uBt:{value:.72}};
    const C=`precision highp float;uniform sampler2D t,h;varying vec2 u;uniform mat4 uInv,uV0,uV1;uniform vec3 uCam;uniform float uAsp,uF,uAp,uSh,uRH;
     float dist(float a){float k=fract(min(a,.9995)*2.)*.5/.49;return (1./max(k,.002)-1.)*10.;}
     float coc(float D){return clamp(uAp*(abs(1.-uF/D)-.12),0.,.022);}
     vec2 vel(vec2 q,float D){vec4 p=uInv*vec4(q*2.-1.,1.,1.);vec3 w=uCam+normalize(p.xyz/p.w-uCam)*min(D,400.);vec4 a=uV0*vec4(w,1.),b=uV1*vec4(w,1.);if(b.w<.02||a.w<.02)return vec2(0.);vec2 v=(a.xy/a.w-b.xy/b.w)*.5*uSh;float l=length(v*vec2(uAsp,1.));return v*min(1.,.16/max(l,1e-4));}`;
    this.gather=new THREE.ShaderMaterial({uniforms:this.pu,vertexShader:qv,depthTest:false,depthWrite:false,fragmentShader:C+`
     void main(){vec4 c0=texture2D(t,u);bool he=c0.a>.5;float D=dist(c0.a),c=coc(D);vec2 v=vec2(0.);if(!he)v=vel(u,D);bool fill=he&&c*uRH<1.;if(fill)c=5./uRH;vec3 s=vec3(0.);float n=0.;
      for(int i=0;i<18;i++){float f=float(i),a=f*2.39996,r=sqrt((mod(f*7.,18.)+.5)/18.);vec2 o=v*((f+.5)/18.-.5)+vec2(cos(a)/uAsp,sin(a))*r*c;vec4 q=texture2D(t,clamp(u+o,.001,.999));float w=(q.a>.5)!=he||(fill)?(q.a>.5?0.:1.):1.;s+=q.rgb*w;n+=w;}
      gl_FragColor=vec4(n>.5?s/n:c0.rgb,1.);}`});
    this.comp=new THREE.ShaderMaterial({uniforms:this.pu,vertexShader:qv,depthTest:false,depthWrite:false,fragmentShader:C+`uniform float uImp,uImpS,uVig,uBl,uDoux;uniform sampler2D bl;uniform vec4 uGrade;uniform vec2 uImpC,uGp;uniform vec4 uGl,uFl;
     float h1(float n){return fract(sin(n*91.7)*4373.5);}
     void main(){vec2 px=vec2(1./uAsp,1.)/uRH;vec4 c0=texture2D(t,u);float a=c0.a;bool he=a>.5;vec3 c=c0.rgb;float D=dist(a),b=coc(D);if(!he){b=max(b,length(vel(u,D)*vec2(uAsp,1.))*.5);float m=max(max(texture2D(t,u+vec2(px.x,0.)).a,texture2D(t,u-vec2(px.x,0.)).a),max(texture2D(t,u+vec2(0.,px.y)).a,texture2D(t,u-vec2(0.,px.y)).a));if(m>.5)b=0.;}
      float k=smoothstep(.8,3.,b*uRH);if(k>0.){vec3 q=texture2D(h,u).rgb*.4+(texture2D(h,u+px*1.7).rgb+texture2D(h,u-px*1.7).rgb+texture2D(h,u+px*vec2(1.7,-1.7)).rgb+texture2D(h,u+px*vec2(-1.7,1.7)).rgb)*.15;c=mix(c,q,k);}
      vec2 p=(u-.5)*vec2(uAsp,1.);if(uGl.a>0.&&!he){float g=uGl.a*exp(-length((u-uGp)*vec2(uAsp,1.))*2.6);c=1.-(1.-c)*(1.-uGl.rgb*g);}
      c=pow(max(c,0.),vec3(uGrade.z))*uGrade.y;{float l=dot(c,vec3(.3,.59,.11));c=max(mix(vec3(l),c,uGrade.x),0.);c=mix(c,c*c*(3.-2.*c),uGrade.w);}c*=1.-uVig*smoothstep(.35,1.05,length(p));
      if(uImp>.5){float L=dot(c0.rgb,vec3(.3,.59,.11));vec2 d=(u-uImpC)*vec2(uAsp,1.);float r=length(d),an=atan(d.y,d.x)*9.549,n=floor(an)+uImpS,f=abs(fract(an)-.5),ry=step(f,.10+.34*h1(n))*step(.10+.5*h1(n+7.),r)*step(.35,h1(n+3.));float core=1.-smoothstep(.05,.055,r*(1.+.5*sin(an*3.)));
       float ln=he?step(.30,L):0.;vec3 K=vec3(.035,.025,.09),Wt=vec3(.97,.96,1.);if(uImp<1.5)c=he?mix(K,Wt,ln):mix(K,Wt,max(ry,core));else c=he?mix(Wt,K,step(.42,L)):mix(Wt,K,ry*(1.-core));}
      if(uBl>0.){vec3 B=texture2D(bl,u).rgb;c=1.-(1.-clamp(c,0.,1.))*(1.-clamp(B*uBl,0.,1.));}if(uDoux>0.){c=clamp(c,0.,1.);float l=dot(c,vec3(.3,.59,.11));vec3 q=mix(vec3(l),c,.80);float ch=max(max(q.r,q.g),q.b)-min(min(q.r,q.g),q.b);q=mix(vec3(l),q,1./(1.+max(0.,ch-.20)*1.35));float d=1.-smoothstep(0.,.46,l);q=mix(q,vec3(.085,.095,.215)+l*vec3(.62,.62,.86),d*.42);q=mix(q,q*vec3(1.004,1.,.985)+vec3(.006,.004,.004),smoothstep(.55,.95,l));c=mix(c,q,uDoux);}c=mix(c,uFl.rgb,uFl.a);gl_FragColor=vec4(c,1.);}`});
    this.q1=new THREE.WebGLRenderTarget(W>>2,H>>2,{depthBuffer:false});this.q2=new THREE.WebGLRenderTarget(W>>2,H>>2,{depthBuffer:false});this.blu={t:this.qu.t,uD:{value:new THREE.Vector2()},uK:{value:0},uBt:this.pu.uBt};this.blurM=new THREE.ShaderMaterial({uniforms:this.blu,vertexShader:qv,depthTest:false,depthWrite:false,fragmentShader:`precision highp float;uniform sampler2D t;uniform vec2 uD;uniform float uK,uBt;varying vec2 u;void main(){vec3 s=vec3(0.);float n=0.;for(int i=-12;i<=12;i++){float f=float(i),w=exp(-f*f/50.);vec3 q=texture2D(t,clamp(u+uD*f,.001,.999)).rgb;if(uK>.5){float l=max(q.r,max(q.g,q.b));q*=smoothstep(uBt,uBt+.30,l);}s+=q*w;n+=w;}gl_FragColor=vec4(s/n,1.);}`})}
  post(cam,o){if(!this.pu)this.initPost();const p=this.pu;p.uInv.value.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse).invert();p.uCam.value.copy(cam.position);p.uV0.value.copy(o.v0);p.uV1.value.copy(o.v1);p.uF.value=o.focus;p.uAp.value=o.ap;p.uSh.value=o.sh;p.uImp.value=o.imp||0;p.uImpC.value.set(...(o.impC||[.5,.5]));p.uImpS.value=o.seed||0;p.uVig.value=o.vig??.25;p.uDoux.value=o.doux||0;const g=o.glow;p.uGl.value.set(...(g?[...g[0],g[1]]:[0,0,0,0]));if(g)p.uGp.value.set(...g[2]);p.uFl.value.set(...(o.flash||[0,0,0,0]));p.uGrade.value.set(...(o.grade||[1,1,1,0]));
    p.uBl.value=o.bloom||0;if(o.bloom){const z=o.bloomR||1,y=1/this.H*4*1.6*z,x=y*this.H/this.W;p.uBt.value=o.bloomT??.72;this.blu.uK.value=1;this.blu.uD.value.set(x,0);this.quad(this.blurM,this.rt.texture,this.q1);this.blu.uK.value=0;this.blu.uD.value.set(0,y);this.quad(this.blurM,this.q1.texture,this.q2);this.blu.uD.value.set(x*2.4,0);this.quad(this.blurM,this.q2.texture,this.q1);this.blu.uD.value.set(0,y*2.4);this.quad(this.blurM,this.q1.texture,this.q2);p.bl.value=this.q2.texture}this.quad(this.gather,this.rt.texture,this.half);p.h.value=this.half.texture;this.quad(this.comp,this.rt.texture,null)}
  shadow(scene,hide,c=[0,0,1.6]){const s=U.uSun.value;this.sc.position.set(c[0]+s.x*20,c[1]+s.y*20,c[2]+s.z*20);this.sc.lookAt(...c);this.sc.updateMatrixWorld();U.uSM.value.multiplyMatrices(this.sc.projectionMatrix,this.sc.matrixWorldInverse);
    const vis=[];scene.traverse(o=>{if(o.userData.ink||o.userData.noshadow){vis.push([o,o.visible]);o.visible=false}});scene.overrideMaterial=depth;this.r.setRenderTarget(this.srt);this.r.setClearColor(0xffffff,1);this.r.clear();this.r.render(scene,this.sc);scene.overrideMaterial=null;for(const[o,v]of vis)o.visible=v}
  quad(m,t,target){this.q.material=m;this.qu.t.value=t;this.r.setRenderTarget(target);this.r.render(this.qs,this.qc)}
  flat(scene,cam,rgb){U.uFlat.value.set(...rgb,1);this.r.setRenderTarget(this.rt);this.r.setClearColor(0,0);this.r.clear();this.r.render(scene,cam);U.uFlat.value.w=0;this.r.setClearColor(0,0);this.r.setRenderTarget(null);this.r.clear();this.quad(this.copy,this.rt.texture,null)}}
export {THREE};
