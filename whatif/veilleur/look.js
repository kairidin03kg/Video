// The look: light in 3 hard steps, ink outlines, haze, no blur.
import * as THREE from 'three';
THREE.ColorManagement.enabled=false;
export const C=h=>{const n=parseInt(h.slice(1),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]};
const v3=(x,y,z)=>({value:new THREE.Vector3(x,y,z)});
export const U={uT:{value:0},uMoon:v3(.4,.7,.5),uLit:v3(.80,.92,1.12),uSh:v3(.42,.48,.80),uDp:v3(.21,.25,.49),
 uSM:{value:new THREE.Matrix4()},uSMap:{value:null},uSB:{value:.03},
 uLP:v3(0,-99,0),uLC:v3(1.12,.74,.42),uLI:{value:0},uLR:{value:6},uSM2:{value:new THREE.Matrix4()},uSMap2:{value:null},uL2:{value:0},
 uRimC:v3(.62,.80,1.15),uRimD:v3(-.6,.5,0),uSkyA:v3(...C('#101842')),uSkyB:v3(...C('#2f427f')),uSkyC:v3(...C('#6783b8')),uCloud:v3(...C('#1c2857')),uCloud2:v3(...C('#384c8c')),uCloudK:{value:.5},uStar:{value:0},uAur:{value:0},uDawn:{value:0},uMoonV:v3(.3,.5,-1),uMoonS:{value:0},
 uFog:v3(...C('#41568f')),uFogK:{value:.016},uFogH:{value:.0},uFogM:{value:.92},uW:{value:1},uH:{value:1080},uRefl:{value:null},uReflK:{value:0},uPupil:{value:.27},uIrisA:v3(.42,.80,.96),uIrisB:v3(.10,.24,.50),uGaze:{value:new THREE.Vector2(0,0)},uTrail:{value:0}};
export const NOISE=`
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+3.7));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float fb2(vec2 p){return .65*vn(p)+.35*vn(p*2.3+7.);}
float st(float e,float x){float w=fwidth(x)*.75+1e-5;return smoothstep(e-w,e+w,x);}
float ln(float d,float w){float p=fwidth(d)*.8+1e-5;return 1.-smoothstep(w-p,w+p,abs(d));}`;
const VERT=`in vec3 aCol,aBind;in vec2 aUV;in float aMat,aSub;out vec3 vW,vN,vC,vB;out vec2 vUV;flat out float vM,vS;out float vD;uniform float uId;
void main(){mat4 M=modelMatrix;float o=0.;
#ifdef USE_INSTANCING
M=M*instanceMatrix;o=float(gl_InstanceID)*1.37;
#endif
vec4 w=M*vec4(position,1.);vW=w.xyz;vN=mat3(M)*normal;vC=aCol;
#ifdef USE_INSTANCING_COLOR
vC*=instanceColor;
#endif
vB=aBind+vec3(o,0.,o*.7);vUV=aUV;vM=aMat;vS=uId*16.+aSub;vec4 e=viewMatrix*w;vD=-e.z;gl_Position=projectionMatrix*e;}`;
const FRAG=`precision highp float;precision highp int;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;in vec3 vW,vN,vC,vB;in vec2 vUV;flat in float vM,vS;in float vD;
uniform float uFs,uT,uSB,uLI,uLR,uL2,uFogK,uFogH,uFogM,uRim,uSpec,uLift,uCloudK,uStar,uAur,uDawn,uMoonS,uReflK,uPupil,uTrail,uGlow,uThick;uniform vec3 uMoon,uLit,uSh,uDp,uLP,uLC,uRimC,uRimD,uSkyA,uSkyB,uSkyC,uCloud,uCloud2,uMoonV,uFog,uIrisA,uIrisB;uniform vec2 uGaze;uniform mat4 uSM,uSM2;uniform sampler2D uSMap,uSMap2,uTex,uRefl;
const vec3 INK=vec3(.035,.030,.085);
${NOISE}
float shad(sampler2D m,mat4 M,vec3 w,vec3 n,float b,float k){vec4 p=M*vec4(w+n*b,1.);if(p.w<=0.)return 1.;vec3 q=p.xyz/p.w*.5+.5;if(q.x<.005||q.x>.995||q.y<.005||q.y>.995||q.z>1.)return 1.;float s=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)s+=step(q.z-k,texture(m,q.xy+vec2(i,j)*.0005).r);return smoothstep(.36,.64,s/9.);}
vec3 sky(vec3 d){float y=d.y;vec2 p=vec2(atan(d.x,-d.z)*2.4,y*4.2);float n=fbm(p*vec2(1.,1.7)+vec2(uT*.02,0.));
 vec3 c=mix(uSkyC,uSkyB,st(.10+.05*n,y+.02));c=mix(c,uSkyA,st(.42,y+n*.22));
 if(uDawn>0.){float b=y+.05*n;vec3 e=mix(vec3(1.,.80,.50),vec3(.98,.55,.48),st(.05,b));e=mix(e,vec3(.62,.40,.68),st(.13,b));e=mix(e,vec3(.30,.32,.70),st(.25,b));e=mix(e,vec3(.17,.20,.52),st(.42,b));c=mix(c,e,uDawn);}
 if(uStar>0.){vec2 g=p*13.,i=floor(g),f=fract(g)-.5;float r=h1(i);float s=step(.90,r)*st(-.13*fract(r*37.),-(abs(f.x)+abs(f.y)));c=mix(c,vec3(.92,.96,1.),s*uStar*st(.12,y));}
 if(uAur>0.){float w=vn(vec2(p.x*.9+uT*.08,2.))*.24+.20;float q=(y-w)*2.2;float cur=st(.0,q)*(1.-st(1.15+.6*vn(vec2(p.x*5.,uT*.2)),q));float ray=st(.45,vn(vec2(p.x*11.+uT*.12,1.)));c=mix(c,c+vec3(.10,.42,.40)*(.55+.45*ray),cur*uAur);}
 if(uMoonS>0.){float m=dot(normalize(d),normalize(uMoonV));float a=acos(clamp(m,-1.,1.));c=mix(c,c+vec3(.10,.13,.20),st(-uMoonS*2.6,-a));c=mix(c,c+vec3(.10,.13,.18),st(-uMoonS*1.7,-a));if(a<uMoonS*1.1){float k=fbm(d.xy*38.);c=mix(c,mix(vec3(.93,.95,1.),vec3(.76,.82,.98),st(.52,k)),st(-uMoonS,-a));}}
 if(uCloudK>0.){float q=fbm(p*vec2(.9,1.9)+vec2(uT*.035,4.)+.5*n)+uCloudK*.35-.12-.12*uCloudK*st(.55,y);float a1=st(.55,q),a2=st(.66,q);vec3 k=mix(uCloud2,uCloud,a2);k=mix(k,uCloud*.75,st(.76,q));c=mix(c,k,a1);c=mix(c,INK,ln(q-.55,.0022)*.75);c=mix(c,INK,ln(q-.66,.0014)*.45);}
 return c;}
void main(){int M=int(vM+.5);vec3 N=normalize(vN);float face=gl_FrontFacing?1.:-1.;N*=face;vec3 V=normalize(cameraPosition-vW);vec3 b=vC;vec2 uv=vUV;
 vec3 nv=normalize((viewMatrix*vec4(N,0.)).xyz);o1=vec4(nv.xy,vS+uThick*.45,vD);
 if(M==11){o0=vec4(sky(normalize(vW-cameraPosition)),0.);o1=vec4(0.,0.,0.,900.);return;}
 if(M==7){o0=vec4(b,1.);return;}
 float g=fb2(vB.xz*9.+vB.y*7.),emi=0.,gloss=0.;vec3 ink=vec3(0.);float mk=0.,terr=.10;
 if(M==1){b*=.96+.08*st(.5,g);}
 else if(M==15){b=texture(uTex,uv).rgb;if(face<0.)b*=.22;}
 else if(M==2){ // snow
  float a=fbm(vW.xz*.42),c=fbm(vW.xz*1.7+3.);b*=1.-.07*st(.56,c);float q=vW.y*1.4+a*2.2;float cr=abs(fract(q)-.5);float brk=st(.52,vn(vW.xz*1.1+9.));mk=max(mk,(1.-smoothstep(.012,.012+fwidth(q)*1.6,cr))*brk*.62*smoothstep(40.,8.,vD));
  if(uTrail>0.){float x=vW.x-sin(vW.z*.18)*.9*smoothstep(3.,14.,abs(vW.z));float side=step(0.,x)*2.-1.;float z=vW.z*1.9+side*.25;vec2 f=vec2((x-side*.11)/.075,(fract(z)-.5)/.24);float e=length(f)+.25*(c-.5);if(vW.z<uTrail){float in1=1.-st(.95,e);b=mix(b,b*vec3(.50,.56,.80),in1);mk=max(mk,ln(e-.97,.06)*.8*smoothstep(16.,5.,vD));}}
  vec2 sc=vW.xz*26.,si=floor(sc);float sp=h1(si);vec2 sf=abs(fract(sc)-.5);b=mix(b,vec3(1.22),step(.985,sp)*(1.-st(.10+.12*fract(sp*91.),sf.x+sf.y))*smoothstep(9.,3.,vD));}
 else if(M==3||M==10){ // bark and antler
  float w=vn(vec2(uv.x*5.,uv.y*1.3+g*.6))+.5*vn(vec2(uv.x*13.,uv.y*2.6));b*=1.-.28*st(.80,w);mk=ln(w-.62,.016)*.85*smoothstep(46.,14.,vD);float sn=st(M==3?.45:.62,N.y+.35*(g-.5));b=mix(b,vec3(.80,.87,1.),sn);mk*=1.-sn;}
 else if(M==4){ // fur, combed along uv.y
  float f=vn(vec2(uv.x*26.,uv.y*2.2+vn(uv*vec2(7.,2.))*1.4));float f2=vn(vec2(uv.x*60.,uv.y*4.));b*=mix(1.,.72,st(.62,f));b*=mix(1.,1.16,st(.70,1.-f));mk=ln(f-.70,.018)*.55*smoothstep(40.,8.,vD)+ln(f2-.80,.02)*.35*smoothstep(9.,3.,vD);terr=.34;g=f;}
 else if(M==18){ // short fur : small strokes that follow the head
  vec2 q=uv*vec2(30.,5.2);q.x+=.5*mod(floor(q.y),2.);vec2 i=floor(q),f=fract(q)-.5;float r=h1(i+3.1);float da=ln(f.x+(r-.5)*.55+f.y*.18,.045)*(1.-st(.20+.22*fract(r*7.3),abs(f.y)))*step(.46,r);mk=da*.62*smoothstep(26.,5.,vD);float p=fb2(uv*vec2(5.,1.1)+2.);b*=mix(1.,.84,st(.60,p));b*=mix(1.,1.10,st(.66,1.-p));terr=.22;}
 else if(M==5){float f=vn(vec2(uv.x*9.,uv.y*.9));b*=mix(1.,.70,st(.60,f));mk=ln(f-.60,.02)*.55;b=mix(b,b*1.45+.05,st(.60,1.-f)*st(-.11,-abs(uv.y-.36+.08*f)));terr=.2;}
 else if(M==6){float f=vn(vec2(uv.x*7.,uv.y*18.));b*=1.-.25*st(.66,f);b=mix(b,vec3(.55,.24,.12),st(.68,fb2(vB.xz*60.+vB.y*50.))*.7);gloss=1.;}
 else if(M==8){vec2 k=uv*vec2(44.,30.);k.y+=abs(fract(k.x)-.5)*1.1;vec2 f=fract(k)-.5;float e=max(abs(f.x)*.9,abs(f.y));mk=st(.44,e)*.42;b*=1.-.10*st(.2,f.y);terr=.16;}
 else if(M==9){vec4 f=texture(uTex,clamp(vec2(vB.x,vB.y)/.4+.5,0.,1.));if(vB.z>0.){b=mix(b,f.rgb,f.a);emi=uLift*f.a*step(.62,min(f.r,min(f.g,f.b)))*.55;}terr=.05;}
 else if(M==12){float w=fb2(vB.xz*30.+vB.y*22.);b*=1.-.2*st(.58,w);gloss=.7;if(vB.z>1.95&&vB.y>-.62){float nq=length(vec3((abs(vB.x)-.215)/.105,(vB.y+.23)/.080,(vB.z-2.40)/.15));float ho=1.-st(1.22,nq);b*=mix(1.,.30,ho);gloss*=(1.-ho)*st(-.155,vB.y);}}
 else if(M==16){float x=abs(fract(uv.x)-.25);x=min(x,abs(fract(uv.x)-.75));mk=ln(x,.010*(1.-uv.y*.6))*.9;float sd=abs(fract(uv.y*6.-x*7.)-.5);mk=max(mk,(1.-st(.035,sd))*st(-.19,-x)*.55);b*=mix(1.,.80,st(.13,x));terr=.05;}
 else if(M==17){vec4 f=texture(uTex,clamp(vec2(vB.x,vB.y)/uFs+.5,0.,1.));if(vB.z>0.){b=mix(b,f.rgb,f.a);emi=uLift*f.a*step(.62,min(f.r,min(f.g,f.b)))*.30;}terr=.03;}
 else if(M==14){float r=fract(uv.x*6.);mk=max(1.-st(.05,r),ln(vn(vec2(uv.x*30.,uv.y*2.))-.6,.03)*.5)*.7;float sn=st(.5,N.y);b=mix(b,vec3(.84,.90,1.),sn);mk*=1.-sn;}
 else if(M==13){ // the eye of the beast : uv is centred on the iris
  vec2 q=(uv-uGaze);float r=length(q),a=atan(q.y,q.x);float ray=vn(vec2(a*13.,r*2.2+3.))*.6+vn(vec2(a*31.,r*5.))*.4;vec3 w=mix(vec3(.80,.84,.95),vec3(.46,.44,.66),st(.98,length(uv)));
  vec3 i=mix(uIrisB,uIrisA,st(.36+.42*(r-.2),ray));i=mix(i,uIrisA*1.18,st(.62,ray)*st(-.62,-r));i*=mix(1.,.45,st(.60,r+.05*ray));i=mix(i,INK,st(.735,r));float pu=length(q*vec2(.62,1.18));i=mix(i,uIrisA*1.12,1.-st(uPupil+.035+.05*ray,pu));i=mix(i,vec3(.02,.02,.05),1.-st(uPupil,pu));
  b=mix(w,i,1.-st(.77,r));
  if(uReflK>0.){vec2 z=vec2(.5-q.x*.55,.5+q.y*.55);vec4 e=texture(uRefl,z);float in1=(1.-st(.70,r))*uReflK;b=mix(b,e.rgb*1.15,in1*.80);}
  float rk=step(.01,uReflK);float h=length((uv-mix(vec2(-.30,.36),vec2(.06,.60),rk))*vec2(1.,1.35));b=mix(b,vec3(1.),1.-st(mix(.17,.12,rk),h));b=mix(b,vec3(1.),1.-st(mix(.07,.045,rk),length(uv-mix(vec2(.34,-.30),vec2(.52,.34),rk))));emi=.75;}
 // moon light: lit, shadow, deep shadow
 float d=dot(N,uMoon)+(g-.5)*terr;float s=shad(uSMap,uSM,vW,N,uSB,.0016);if(M==9||M==17)s=mix(1.,s,.55);float l=st(.20,d)*s,m=st(-.38,d);
 vec3 c=b*mix(mix(uDp,uSh,m),uLit,l);
 // pen strokes where the light turns
 float tr=l<.5?1.-smoothstep(.0,.34,abs(d+.02)):0.;if(M!=9&&M!=17&&M!=13&&M!=2&&M!=15){float hs=abs(fract((vB.x+vB.y*1.3+vB.z*.6)*26.)-.5);tr*=smoothstep(9.,2.,vD);mk=max(mk,(1.-st(.10*tr,hs))*step(.05,tr)*.30);}
 // warm light in 3 steps
 if(uLI>0.){vec3 L=uLP-vW;float r=length(L);float nl=dot(N,L/r);float q=uLI*max(0.,1.-r/uLR);q=q*(.42+.72*nl)+(g-.5)*.05;if(uL2>0.)q*=mix(1.,mix(.30,1.,shad(uSMap2,uSM2,vW,N,.012,.0006)),uL2);
  float w=.30*st(.10,q)+.34*st(.27,q)+.42*st(.50,q);if(M==2)w*=.60;if(M==9||M==17)w=mix(w,max(w,.42*st(.05,uLI*(1.-r/uLR))),.6);c=mix(c,c*.62,clamp(w*1.2,0.,1.))+b*uLC*w;}
 c+=b*emi;
 c=mix(c,INK,clamp(mk,0.,1.));
 if(uSpec*gloss>0.){vec3 H=normalize(uMoon+V);c=mix(c,vec3(.95,.98,1.1),st(.955,dot(N,H))*gloss*uSpec);vec3 H2=normalize(normalize(uLP-vW)+V);c=mix(c,vec3(1.2,1.,.7),st(.95,dot(N,H2))*gloss*min(1.,uLI));}
 // bright edge
 if(uRim>0.){float f=1.-max(dot(N,V),0.);float k=st(.60,f+.42*dot(nv.xy,normalize(uRimD.xy)));k*=st(.15,dot(nv.xy,normalize(uRimD.xy)));c=mix(c,(b*.55+.45)*uRimC,k*uRim);}
 c=mix(c,b*uLC*1.3,uGlow);
 float fg=uFogM*(1.-exp(-max(0.,vD-3.)*uFogK));fg=max(fg,uFogH*smoothstep(3.5,-.5,vW.y)*(1.-exp(-vD*.05)));c=mix(c,uFog,fg);o0=vec4(c,0.);}`;
let ids=1;
export function mat(o={}){return new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VERT,fragmentShader:FRAG,side:o.side??THREE.FrontSide,uniforms:{...U,uId:{value:o.id??ids++},uRim:{value:o.rim??0},uSpec:{value:o.spec??1},uLift:{value:o.lift??0},uGlow:{value:0},uThick:{value:o.thick??0},uTex:{value:o.tex??null},uFs:{value:o.fs??.4}}})}
export const nid=()=>ids++;
const FS=`in vec2 vU;precision highp float;layout(location=0) out vec4 o;`,QV=`out vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const quad=(fs,u)=>{const m=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:QV,fragmentShader:`precision highp float;in vec2 vU;layout(location=0) out vec4 o;${fs}`,uniforms:u,depthTest:false,depthWrite:false});const s=new THREE.Scene();s.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),m));s.children[0].frustumCulled=false;return s};
export class Look{
 constructor(w,h,ss=2,canvas){this.w=w;this.h=h;this.ss=ss;const r=this.r=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(w,h,false);r.outputColorSpace=THREE.LinearSRGBColorSpace;r.autoClear=true;
  const W=w*ss,H=h*ss;this.W=W;this.H=H;this.g=this.gb(W,H);this.i=new THREE.WebGLRenderTarget(W,H,{depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
  const dm=n=>{const t=new THREE.WebGLRenderTarget(n,n,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});t.depthTexture=new THREE.DepthTexture(n,n,THREE.UnsignedIntType);return t};this.s1=dm(3072);this.s2=dm(1536);U.uSMap.value=this.s1.depthTexture;U.uSMap2.value=this.s2.depthTexture;
  this.dm=new THREE.ShaderMaterial({vertexShader:`void main(){mat4 M=modelMatrix;
#ifdef USE_INSTANCING
M=M*instanceMatrix;
#endif
gl_Position=projectionMatrix*viewMatrix*M*vec4(position,1.);}`,fragmentShader:`void main(){gl_FragColor=vec4(1.);}`,side:THREE.DoubleSide});
  this.moon=new THREE.OrthographicCamera(-1,1,1,-1,.1,100);this.moon.layers.set(1);this.lamp=new THREE.PerspectiveCamera(130,1,.08,30);this.lamp.layers.set(1);
  this.ink=quad(`uniform sampler2D a,b;uniform vec2 px;uniform float uW,uF,uFM;uniform vec3 uFog;uniform float uH2;${NOISE}
float R(float d,float t){return uW*(.75+1.5*t)*clamp(pow(4./d,.55),.30,1.9);}
void main(){vec4 c=texture(a,vU),g=texture(b,vU);float e=0.,near=g.w;float wob=.72+.56*vn(gl_FragCoord.xy/uH2*34.);float idc=floor(g.z),mc=floor(idc/16.),tc=(g.z-idc)/.45;
 for(int k=0;k<4;k++){float rr=(k==0?.9:k==1?1.8:k==2?2.9:4.2)*uH2/1080.;for(int j=0;j<8;j++){float an=(float(j)+.5*float(k&1))*.7853982;vec2 q=vU+vec2(cos(an),sin(an))*rr*px;vec4 s=texture(b,q);float ids=floor(s.z),ms=floor(ids/16.);float df=min(g.w,s.w);float t=g.w<=s.w?tc:(s.z-ids)/.45;float w=R(df,t)*uH2/1080.*wob;float gap=abs(s.w-g.w)/df;float want=0.;
  if(ms!=mc)want=w;else if(ids!=idc)want=w*.62;else if(gap>.05)want=w*.80;else if(k<2){float nd=length(s.xy-g.xy);if(nd>.62&&gap>.004)want=w*.45;}
  float o=smoothstep(rr-.9*uH2/1080.,rr+.1,want);if(o>e){e=o;near=df;}}}
 vec3 I=vec3(.035,.030,.085);float f=uFM*(1.-exp(-max(0.,near-3.)*uF))*.86;I=mix(I,uFog,f);o=vec4(mix(c.rgb,I,e),c.a);}`,{a:{value:this.g.textures[0]},b:{value:this.g.textures[1]},px:{value:new THREE.Vector2(1/W,1/H)},uW:U.uW,uF:U.uFogK,uFM:U.uFogM,uFog:U.uFog,uH2:{value:H}});
  this.out=quad(`uniform sampler2D a;uniform float k,v,sat;uniform vec3 tint;void main(){vec3 c=texture(a,vU).rgb;float l=dot(c,vec3(.3,.55,.15));c=mix(vec3(l),c,sat);c=c*tint;c=mix(c,c*c*(3.-2.*c),.22);vec2 q=vU-.5;float r=dot(q*vec2(1.,.8),q*vec2(1.,.8));c*=1.-v*smoothstep(.12,.42,r);o=vec4(c*k,1.);}`,{a:{value:this.i.texture},k:{value:1},v:{value:.42},sat:{value:1.06},tint:{value:new THREE.Vector3(1,1,1)}});this.grade=this.out.children[0].material.uniforms;
  this.over=new THREE.Scene();this.qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.dg={value:this.g.textures[1]};this.ar={value:w/h}}
 gb(W,H){const g=new THREE.WebGLRenderTarget(W,H,{count:2,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,type:THREE.HalfFloatType});g.textures[1].type=THREE.FloatType;g.textures[0].type=THREE.HalfFloatType;return g}
 shadow(scene,center,size,depth=60){const c=this.moon,d=U.uMoon.value;c.left=c.bottom=-size;c.right=c.top=size;c.near=.1;c.far=depth*2;c.position.set(center[0]+d.x*depth,center[1]+d.y*depth,center[2]+d.z*depth);c.up.set(0,1,.01);c.lookAt(...center);c.updateMatrixWorld();c.updateProjectionMatrix();this.pass(scene,c,this.s1,U.uSM.value)}
 shadow2(scene,dir){const c=this.lamp,p=U.uLP.value;c.position.copy(p);c.up.set(0,1,.02);c.lookAt(p.x+dir[0],p.y+dir[1],p.z+dir[2]);c.updateMatrixWorld();c.updateProjectionMatrix();this.pass(scene,c,this.s2,U.uSM2.value)}
 pass(scene,c,t,M){scene.overrideMaterial=this.dm;const a=U.uSMap.value,b=U.uSMap2.value;U.uSMap.value=U.uSMap2.value=null;this.r.setRenderTarget(t);this.r.clear();this.r.render(scene,c);scene.overrideMaterial=null;U.uSMap.value=a;U.uSMap2.value=b;M.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)}
 // what the giant sees : the same scene, small, seen from its eye
 reflect(scene,cam){const n=640;if(!this.g2){this.g2=this.gb(n,n);this.i2=new THREE.WebGLRenderTarget(n,n,{depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});U.uRefl.value=this.i2.texture}const r=this.r,u=this.ink.children[0].material.uniforms,o=[u.a.value,u.b.value,u.px.value,u.uH2.value,U.uRefl.value];U.uRefl.value=null;r.setRenderTarget(this.g2);r.setClearColor(0,0);r.clear();r.render(scene,cam);u.a.value=this.g2.textures[0];u.b.value=this.g2.textures[1];u.px.value=new THREE.Vector2(1/n,1/n);u.uH2.value=n*1.5;r.setRenderTarget(this.i2);r.render(this.ink,this.qc);[u.a.value,u.b.value,u.px.value,u.uH2.value]=o;U.uRefl.value=this.i2.texture}
 draw(scene,cam,to=null){const r=this.r;r.setRenderTarget(this.g);r.setClearColor(0,1);r.clear();r.render(scene,cam);r.setRenderTarget(this.i);r.render(this.ink,this.qc);if(this.over.children.length){r.autoClear=false;r.render(this.over,cam);r.autoClear=true}
  if(to){r.setRenderTarget(to);r.render(this.out,this.qc);r.setRenderTarget(null);return}r.setRenderTarget(null);r.render(this.out,this.qc)}
}
