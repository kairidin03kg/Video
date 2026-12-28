import * as T from 'three';
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const C=h=>new T.Color(h).convertLinearToSRGB(); // keep sRGB values raw
export const col=h=>{const c=new T.Color();c.setStyle(h,T.LinearSRGBColorSpace);return c};
export const G={ // global uniforms
 uSun:{value:V(-.5,.7,.4).normalize()},uLit:{value:col('#ffffff')},uSh:{value:col('#777799')},uAmb:{value:col('#000000')},
 uFog:{value:col('#8fa3b5')},uFogD:{value:new T.Vector2(25,120)},uTop:{value:col('#4d6076')},uCl:{value:col('#c4d0da')},uCs:{value:col('#6f8296')},
 uRim:{value:col('#cfe0ff')},uRimD:{value:V(.6,.3,-.7).normalize()},uShadow:{value:null},uSM:{value:new T.Matrix4()},uT:{value:0},uCrack:{value:0},uCam:{value:V()},uWet:{value:1},
 uHS:{value:V(0,1,0)},uHSh:{value:0},uFist:{value:V(0,99,0)},uFistR:{value:0},uGlow:{value:0},uCrackPos:{value:V()}
};
const noise=`
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}`;
const vs=`
#include <common>
#include <skinning_pars_vertex>
varying vec3 wP,wN,lP,lN; varying vec3 iC;
void main(){
 vec3 transformed=position; vec3 objectNormal=normal;
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 #include <skinning_vertex>
 mat4 M=modelMatrix; iC=vec3(1);
 #ifdef USE_INSTANCING
  M=modelMatrix*instanceMatrix;
 #endif
 #ifdef USE_INSTANCING_COLOR
  iC=instanceColor;
 #endif
 lP=position; lN=normal; vec4 w=M*vec4(transformed,1.); wP=w.xyz; wN=normalize(mat3(M)*objectNormal);
 gl_Position=projectionMatrix*viewMatrix*w;
}`;
const fs=`
precision highp float; precision highp sampler2D;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
varying vec3 wP,wN,lP,lN; varying vec3 iC;
uniform vec3 uHS; uniform float uHSh; uniform vec3 uSun,uLit,uSh,uAmb,uFog,uTop,uCl,uCs,uRim,uRimD,uCam,uFist,uCrackPos; uniform vec2 uFogD; uniform sampler2D uShadow; uniform mat4 uSM; uniform float uT,uCrack,uWet,uFistR,uGlow;
uniform vec3 uC; uniform float uId,uCls,uSeed; uniform sampler2D uMap; uniform vec3 uShC; uniform float uHasSh; uniform vec3 uSz;
${noise}
float shad(vec3 p,vec3 n){vec4 q=uSM*vec4(p+n*(uCls>.6&&uCls<.9?.16:.06),1.);vec3 c=q.xyz/q.w*.5+.5;if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;
 float s=0.;vec2 t=vec2(1.7/3072.);for(int i=0;i<9;i++){vec2 o=vec2(float(i%3)-1.,float(i/3)-1.)*t;s+=step(c.z-.0016,texture(uShadow,c.xy+o).r);}return step(4.5,s);}
void main(){
 vec3 N=normalize(wN); if(!gl_FrontFacing)N=-N; vec3 Vw=normalize(cameraPosition-wP); float dist=length(cameraPosition-wP);
 float id=uId; float cls=uCls; vec3 c=uC*iC; vec3 nOut=normalize((viewMatrix*vec4(N,0.)).xyz);
 float dn=dot(N,uSun); float lit=step(.08,dn); float fogK=1.;
 #if TYPE==7
  vec3 d=normalize(lP); float h=d.y; vec3 s=mix(uFog,uTop,smoothstep(-.02,.55,h));
  vec2 q=d.xz/(max(h,.02)+.18); float f=fbm(q*1.5+vec2(uT*.02,3.)); float f2=fbm(q*1.5+vec2(uT*.02,3.)+uSun.xz*-.12);
  float m=smoothstep(.50,.515,f)*smoothstep(.02,.1,h); float l=step(f2,f+.012);
  s=mix(s,mix(uCs,uCl,l),m*.85); float m2=smoothstep(.60,.612,f)*smoothstep(.02,.1,h); s=mix(s,mix(uCs*.93,uCl*1.03,l),m2);
  o0=vec4(s,1.); o1=vec4(0.,.5,.5,0.); return;
 #endif
 #if TYPE==4
  o0=vec4(c,1.); o1=vec4(id,nOut.xy*.5+.5,cls); return;
 #endif
 float sh=shad(wP,N); if(uCls>.9||(uCls>.4&&uCls<.6)){lit=step(-.12,dot(N,uHS)); lit*=mix(1.,sh,uHSh);} else if(uCls>.6){lit=step(.05,dot(N,normalize(mix(uSun,uHS,.45))))*max(sh,step(.82,dot(N,uHS)));} else lit*=sh;
 #if TYPE==1
  float a=fbm(wP.xz*.55+3.), b=fbm(wP.xz*vec2(2.2,1.3)); float r=length(wP.xz);
  c=mix(c,c*.84,step(.52,b)); 
  vec2 g=abs(fract(wP.xz/vec2(4.,3.))-.5); float jn=step(.4965,g.x)+step(.4955,g.y); c*=1.-.35*min(jn,1.)*smoothstep(45.,15.,dist);
  // road paint
  float ax=abs(wP.x); float pt=step(ax,.09)*step(.45,fract(wP.z/5.)); pt=max(pt,step(abs(ax-6.6),.07));
  pt=max(pt,step(abs(wP.z-13.),1.6)*step(.5,fract(wP.x/1.5+.25))*step(ax,6.2)); pt*=step(.36,fbm(wP.xz*5.)); c=mix(c,vec3(.80,.81,.84),pt*.85);
  // puddles (hard edged reflections of sky)
  float pd=step(.565,a+.05*b)*uWet; float rf=fbm(vec2(wP.x*1.1,wP.z*.35)+9.); vec3 pc=mix(uFog*.86,uTop*.8,step(.5,rf));
  // cracks
  float ck=0.; if(uCrack>0.){float an=atan(wP.z,wP.x); float k=an*2.55+ns(vec2(r*2.,an*3.))*1.1; float w=abs(fract(k)-.5); 
   ck=step(.5-.05/(r+.25)*(1.2-r/(uCrack+.01)),w)*step(r,uCrack*(.6+.6*h1(vec2(floor(k),3.))));
   float rg=abs(r-uCrack*.42-ns(vec2(an*4.,1.))*.35); ck=max(ck,step(rg,.025)*step(r,uCrack)); pd*=smoothstep(uCrack*.6,uCrack,r);}
  lit=max(lit,0.); vec3 L=c*uLit,S=c*uSh+uAmb; c=mix(S,L,lit); c=mix(c,mix(pc*.72,pc,sh),pd*.8); c=mix(c,vec3(.06,.05,.09),ck);
  // shadow of the falling fist
  float fr=length((wP.xz-uFist.xz)*vec2(1.,.8)); c=mix(c,c*.42,step(fr,uFistR)*.9);
  id+=pd*.0;
 #else
 #if TYPE==2
  // facade: windows / floors / grime
  vec3 an=abs(lN); vec2 uv=an.x>.5?vec2(lP.z*uSz.z,lP.y*uSz.y):vec2(lP.x*uSz.x,lP.y*uSz.y); float side=step(an.y,.5);
  float H=(lP.y+.5)*uSz.y; uv.y=H; vec2 cell=vec2(2.4+uSeed*.8,3.1); vec2 ci=floor(uv/cell); vec2 f=fract(uv/cell); 
  float win=step(.22,f.x)*step(f.x,.78)*step(.28,f.y)*step(f.y,.80)*side*step(4.2,H); 
  float ledge=step(f.y,.07)*side; float hsh=h1(ci+uSeed*17.);
  float mott=step(.5,fbm(uv*vec2(.6,.25)+uSeed*9.)); c=mix(c,c*.92,mott); 
  float drip=step(H,1.8+3.8*ns(vec2(uv.x*1.7,uSeed*5.))*ns(vec2(uv.x*6.,2.)))*side; c=mix(c,c*.72+vec3(.0,.01,.03),drip);
  c=mix(c,c*1.12,ledge);
  if(win>.5){ vec2 wv=(f-vec2(.22,.28))/vec2(.56,.52); vec3 gl=mix(vec3(.16,.19,.28),vec3(.30,.36,.47),step(wv.x*.6+wv.y,.75+.4*hsh)); 
    if(hsh>.86) gl=vec3(1.,.78,.45); c=gl; float mu=step(abs(wv.x-.5),.035)+step(abs(wv.y-.62),.03); c=mix(c,vec3(.12,.12,.18),min(mu,1.)); id+=.004+.004*mod(ci.x+ci.y,2.);}
  // shop fronts
  if(side>.5&&H<4.2&&H>.5){float s=fract(uv.x/5.);float k=step(.08,s)*step(s,.92)*step(H,3.1); if(k>.5){c=mix(vec3(.15,.17,.25),vec3(.27,.31,.42),step(fract(s*2.+H*.3),.45));id+=.006;} else if(H>3.2){c=mix(c,h1(vec2(floor(uv.x/5.),uSeed))>.5?vec3(.52,.24,.24):vec3(.25,.36,.42),1.);id+=.009;}}
 #endif
 #if TYPE==6
  float sc=fbm(lP.xy*vec2(1.3,2.7)+lP.z*1.7+uSeed*8.); c=mix(c,c*1.16,step(.56,sc)); c=mix(c,c*.80,step(sc,.36));
  float hl=step(.93,dot(reflect(-uSun,N),Vw)); c=mix(c,c*1.7+.05,hl*lit);
 #endif
 #if TYPE==8
  // cracked fist face : glowing fissure
  float sc=fbm(lP.xy*vec2(1.3,2.7)+uSeed*8.); c=mix(c,c*1.16,step(.56,sc)); c=mix(c,c*.80,step(sc,.36));
  vec3 cp=wP-uCrackPos; float r=length(cp); float an=atan(dot(cp,vec3(0.,.9,.4)),cp.x); float k=an*(1.6+1.6*step(.01,uGlow))+ns(vec2(r*(5.+5.*step(.01,uGlow)),an*2.))*1.5; float w=abs(fract(k)-.5);
  float R=mix(.36,.95,uGlow); float ck=step(.5-.022/(r+.05)*(1.15-r/R)*(1.+uGlow*1.2),w)*step(r,R*(.5+.7*h1(vec2(floor(k),5.)))); 
 #endif
 
 #if TYPE==3
 lit=step(.02,dn+.10*(ns(lP.xy*3.+lP.z*2.)-.5));
 #endif
 vec3 L=c*(uCls>.9?mix(uLit,vec3(1.02),.55):uLit), S=uHasSh>.5?uShC*mix(vec3(1),uSh*1.25+uAmb,.5):c*uSh+uAmb; 
 #if TYPE==3
  L=c*uLit; S=mix(c*uSh+uAmb,uFog*.8,.35);
 #endif
 #if TYPE==5
  vec4 fm=vec4(0); if(lP.z>0.){fm=texture(uMap,lP.xy/0.225*.5+.5);} 
 #endif
 c=mix(S,L,lit);
 #if TYPE==8
  c=mix(c,mix(vec3(.05,.03,.08),vec3(1.,.82,.45),step(.02,uGlow)),ck);
 #endif
 #if TYPE==5
  c=mix(c,fm.rgb*mix(vec3(.86,.84,.95),vec3(1),lit),fm.a);
 #endif
 if(uCls>.3){float fr=1.-max(dot(N,Vw),0.); float rm=step(uCls>.9?.80:.66,fr)*step(.25,dot(N,uRimD)); c=mix(c,uRim,rm*(uCls>.9?.55:.9));}
 #endif
 float fg=smoothstep(uFogD.x,uFogD.y,dist); fg=fg*(.75+.25*exp(-max(wP.y,0.)*.03)); 
 #if TYPE==3
  fg*=.6;
 #endif
 c=mix(c,uFog,fg);
 o0=vec4(c,1.); o1=vec4(id,nOut.xy*.5+.5,cls);
}`;
let idc=1;
const white=new T.DataTexture(new Uint8Array([0,0,0,0]),1,1);white.needsUpdate=true;
export const CLS={env:0,fx:.25,girl:.5,robot:.75,hero:1};
export function mat(hex,type=0,cls=0,o={}){const id=(o.id??((idc=(idc*37+11)%240)+4))/255;
 return new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:vs.replace(/varying/g,'out'),fragmentShader:fs.replace(/varying/g,'in'),defines:{TYPE:type},side:o.side??T.DoubleSide,
 uniforms:{...G,uC:{value:col(hex)},uId:{value:id},uCls:{value:cls},uSeed:{value:o.seed??0},uMap:{value:o.map??white},uShC:{value:col(o.sh??'#000000')},uHasSh:{value:o.sh?1:0},uSz:{value:o.sz??V(1,1,1)}}});}
export const depthMat=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:vs.replace(/varying/g,'out'),fragmentShader:'precision mediump float;layout(location=0) out vec4 o;void main(){o=vec4(1);}',side:T.DoubleSide});

const pfs=`
precision highp float; in vec2 v; out vec4 o; uniform sampler2D tC,tG,tD; uniform vec2 px; uniform float uTan,nr,fr,uInk,uSmear,uSAng,uBlur,uVig,uFlash,uSat,uCon,uSeedF,uDesat,uFocus; uniform int uImp; uniform vec3 uFlashC,uTintA,uTintB; uniform float uTint;
${noise}
float lz(vec2 u){float z=texture(tD,u).r*2.-1.;return 2.*nr*fr/(fr+nr-z*(fr-nr));}
vec3 env(vec2 u,vec3 c0,float cls,float z){
 if(cls>.1)return c0;
 if(uSmear>.002){vec2 d=vec2(cos(uSAng),sin(uSAng));vec2 n=vec2(-d.y,d.x);float asp=px.y/px.x;vec2 q=vec2(u.x*asp,u.y);float al=dot(q,d),ac=dot(q,n);vec3 s=vec3(0);float W=0.;
  for(int k=0;k<3;k++){float rows=k==0?90.:k==1?46.:210.;float row=floor(ac*rows);float r=h1(vec2(row,float(k)+uSeedF*.0));float len=uSmear*(.55+.9*r);float a0=(floor(al/len+r*7.)-r*7.)*len;a0=mix(al-len*.5,a0,.55);
   for(int i=0;i<6;i++){vec2 p=d*(a0+len*(float(i)+.5)/6.)+n*ac;vec2 t=vec2(p.x/asp,p.y);float ok=step(texture(tG,t).a,.1)*step(0.,t.x)*step(t.x,1.)*step(0.,t.y)*step(t.y,1.);s+=texture(tC,t).rgb*ok;W+=ok;}}
  return W>0.?s/W:c0;}
 float b=uBlur*smoothstep(uFocus,uFocus*3.,z); if(b>.3){vec3 s=c0;float W=1.;for(int i=0;i<16;i++){float a=float(i)*2.4,r=sqrt(float(i)+.5)*.25*b;vec2 t=u+vec2(cos(a),sin(a))*r*px;float ok=step(texture(tG,t).a,.1);s+=texture(tC,t).rgb*ok;W+=ok;}return s/W;}
 return c0;}
void main(){
 vec4 g=texture(tG,v);vec3 c=texture(tC,v).rgb;float z=lz(v);
 float e=0.,ec=0.; float zz=z;
 for(int i=0;i<4;i++){vec2 d=i==0?vec2(1,0):i==1?vec2(0,1):i==2?vec2(.7,.7):vec2(.7,-.7);
  for(int k=0;k<2;k++){float w=(k==0?.8:1.9)*uInk;vec2 a=v+d*px*w,b=v-d*px*w;vec4 ga=texture(tG,a),gb=texture(tG,b);float za=lz(a),zb=lz(b);
   float m=max(g.a,max(ga.a,gb.a)); float near=min(za,zb);
   float idd=max(step(.002,abs(ga.r-gb.r)),0.); float nd=step(.55,length(ga.gb-gb.gb)*2.); float dd=step(.045,abs(za+zb-2.*z)/z);
   float fxo=step(.2,m)*step(m,.3); if(fxo>.5){nd=0.;dd=step(.02,abs(za+zb-2.*z)/z)*.0+0.;}
   if((m>.9||(m>.4&&m<.6))&&z*uTan>.5){nd=0.;dd=0.;}
   float hit=max(max(idd,nd),dd); if((g.a>.12&&g.a<.18)||(ga.a>.12&&ga.a<.18)||(gb.a>.12&&gb.a<.18))hit=0.; if(k==0){e=max(e,hit);} else if(m>.3){ec=max(ec,max(idd,dd));} zz=min(zz,near);}}
 float line=max(e*mix(.75,1.,step(.3,g.a)),ec); float cls=g.a;
 if(uImp>0){vec3 bg=uImp==1?vec3(.11,.12,.19):vec3(.87,.81,.70);vec3 hero=uImp==1?vec3(.97,.92,.80):vec3(.80,.16,.16);vec3 rob=uImp==1?vec3(.03,.03,.06):vec3(.10,.09,.15);vec3 ed=uImp==1?vec3(.97,.92,.80):vec3(.10,.09,.15);
  c=cls>.9?hero:cls>.4?rob:bg; if(ec>.5&&max(cls,0.)>.3)c=cls>.9?ed:mix(rob,vec3(.97,.92,.80),1.); o=vec4(c,1.);return;}
 c=env(v,c,cls,z);
 float fade=smoothstep(110.,30.,zz); if(cls<.1){float sm=1.-smoothstep(.0,.05,uSmear);float bl=1.-smoothstep(.5,3.,uBlur*smoothstep(uFocus,uFocus*3.,z));line=max(e*.75*fade*sm*bl,ec);}
 c=mix(c,vec3(.055,.045,.085),line*mix(.55,1.,fade));
 float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,uSat); c=(c-.5)*uCon+.5; c=pow(max(c,0.),vec3(.78));
 vec2 q=v-.5; c*=1.-uVig*smoothstep(.25,.95,length(q*vec2(1.25,1.)));
 c=mix(c,c*mix(uTintB,uTintA,v.y),uTint);
 c=mix(c,uFlashC,uFlash);
 o=vec4(clamp(c,0.,1.),1.);
}`;
export class Pipe{
 constructor(w,h,ss){this.w=w;this.h=h;const W=Math.round(w*ss),H=Math.round(h*ss);this.W=W;this.H=H;
  const r=this.r=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});r.setSize(W,H,false);r.outputColorSpace=T.LinearSRGBColorSpace;r.autoClear=true;r.setClearColor(0,0);
  this.rt=new T.WebGLRenderTarget(W,H,{count:2,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthTexture:new T.DepthTexture(W,H,T.UnsignedIntType)});this.rt.textures[0].minFilter=this.rt.textures[0].magFilter=T.LinearFilter;
  this.srt=new T.WebGLRenderTarget(3072,3072,{depthTexture:new T.DepthTexture(3072,3072,T.UnsignedIntType),minFilter:T.NearestFilter,magFilter:T.NearestFilter});G.uShadow.value=this.srt.depthTexture;
  this.sc=new T.OrthographicCamera(-13,13,13,-13,1,90);
  this.pu={tC:{value:this.rt.textures[0]},tG:{value:this.rt.textures[1]},tD:{value:this.rt.depthTexture},px:{value:new T.Vector2(1/W,1/H)},uTan:{value:.36},nr:{value:.05},fr:{value:400},uInk:{value:1},uSmear:{value:0},uSAng:{value:0},uBlur:{value:0},uFocus:{value:8},uVig:{value:.35},uFlash:{value:0},uSat:{value:1},uCon:{value:1.06},uSeedF:{value:0},uDesat:{value:0},uImp:{value:0},uFlashC:{value:col('#ffffff')},uTintA:{value:col('#ffffff')},uTintB:{value:col('#ffffff')},uTint:{value:0}};
  this.q=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:this.pu,vertexShader:'out vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:pfs,depthTest:false}));this.q.frustumCulled=false;this.qs=new T.Scene();this.qs.add(this.q);this.qc=new T.Camera();this.ss=ss}
 render(scene,cam,center,noShadow=[]){const s=this.sc,r=this.r;s.position.copy(center).addScaledVector(G.uSun.value,45);s.lookAt(center);s.updateMatrixWorld();s.updateProjectionMatrix();G.uSM.value.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse);
  G.uHS.value.copy(cam.getWorldDirection(new T.Vector3()).negate());{const sd=new T.Vector3(1,0,0).applyQuaternion(cam.quaternion),k=Math.sign(sd.dot(G.uSun.value))||1;G.uHS.value.multiplyScalar(.62).addScaledVector(sd,k*.62).add(new T.Vector3(0,.62,0)).normalize()}
  scene.updateMatrixWorld();noShadow.forEach(o=>{o._v=o.visible;o.visible=false});scene.overrideMaterial=depthMat;r.setRenderTarget(this.srt);r.render(scene,s);scene.overrideMaterial=null;noShadow.forEach(o=>o.visible=o._v);
  this.pu.uTan.value=Math.tan(cam.fov*Math.PI/360);this.pu.nr.value=cam.near;this.pu.fr.value=cam.far;r.setRenderTarget(this.rt);r.render(scene,cam);r.setRenderTarget(null);const ink=this.pu.uInk.value;this.pu.uInk.value=ink*this.ss*1.0;const bl=this.pu.uBlur.value;this.pu.uBlur.value=bl*this.ss;r.render(this.qs,this.qc);this.pu.uInk.value=ink;this.pu.uBlur.value=bl}
}
