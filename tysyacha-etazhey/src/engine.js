// Toon renderer: G-buffer (albedo, normal+id, position) -> light + ink -> glow, blur, grade
import * as THREE from './assets/three.module.js'; export {THREE};
const GL3=THREE.GLSL3,F=THREE.FloatType,HF=THREE.HalfFloatType;
const VSG=`#include <common>
#include <skinning_pars_vertex>
in vec3 jaw; uniform float uJaw; out vec3 vN,vW,vR; out vec2 vUv;
#ifdef USE_INSTANCING_COLOR
out vec3 vC;
#endif
void main(){ vec3 transformed=position+jaw*uJaw; vec3 objectNormal=normal; vR=position; vUv=uv;
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
mat4 M=modelMatrix;
#ifdef USE_INSTANCING
 M=M*instanceMatrix;
#endif
#ifdef USE_INSTANCING_COLOR
 vC=instanceColor;
#endif
vec4 w=M*vec4(transformed,1.); vW=w.xyz; vN=mat3(M)*objectNormal; gl_Position=projectionMatrix*viewMatrix*w; }`;
const NOISE=`float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.55+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.15;}`;
const FSG=`precision highp float; uniform vec3 col,col2; uniform sampler2D map; uniform float id,emi,kind,k1,k2,fz; in vec3 vN,vW,vR; in vec2 vUv;
#ifdef USE_COLOR
in vec3 vC;
#endif
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2; ${NOISE}
void main(){ vec3 c=col; float e=emi,i=id; vec3 n=normalize(vN); if(!gl_FrontFacing)n=-n;
#ifdef USE_COLOR
 c*=vC; i+=fract(vC.x*7.3+vC.y*3.1+vC.z*5.7)*.004;
#endif
 int k=int(kind+.5);
 if(k==1){vec4 t=texture(map,vUv);c=t.rgb*col;if(t.a<.5)discard;}                                   // picture
 else if(k==2){vec2 q=vec2(vUv.x/.36+.5,(vUv.y-1.48)/.27);vec4 t=texture(map,q);c=mix(col,t.rgb,t.a*step(abs(vUv.x),.179)*step(0.,q.y)*step(q.y,1.));}   // drawn face
 else if(k==3){float s=fb(vec3(vUv.x*26.,vUv.y*2.2,1.));float b=smoothstep(.52,.56,s)*smoothstep(.0,.25,n.y);c=mix(col,col2,b);}         // hair cap
 else if(k==4){float y=vR.y;c=col*(1.-.22*step(.5,vUv.x));float r=vUv.x>.5?step(.55,fract((abs(vR.x)+vR.z)*110.)):0.;c*=1.-.25*r;     // hoodie + chest print
   vec2 q=vec2(vR.x/.20+.5,(vR.y-1.135)/.125);if(vR.z>.08&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 t=texture(map,q);c=mix(c,t.rgb,t.a);}}
 else if(k==5){vec3 p=vR*k1;float b=floor(p.x);float g=fb(vec3(p.x*3.,p.y*.5+b*7.,p.z*.5));c=mix(col,col2,smoothstep(.45,.5,g)*.55+.35*h1(vec3(b,1.,floor(p.z*.23+h1(vec3(b,3.,1.))*5.))));if(fract(p.x)<.035)c*=.45;}  // planks
 else if(k==6){float g=fb(vR*k1);c=mix(col,col2,smoothstep(.5,.53,g));}                          // painted patches
 else if(k==7){float lk=floor(vUv.x),a=fract(vUv.x),t=vUv.y,r=h1(vec3(lk,2.,5.)); c=mix(col*.86,col*1.14,r); float b=smoothstep(.0,.03,.085-abs(t-.30-.07*r-.05*sin(a*17.+lk)))*step(.34,fract(a*3.7+r*3.))*step(.25,a)*step(a,.8); c=mix(c,col2,b); if(fract(a*4.+r)<.07&&t>.12)c*=.62; i+=fract(r*7.)*.0045+.001;}
 c=mix(c,dot(c,vec3(.3,.55,.15))*vec3(.42,.60,.92)+vec3(.02,.04,.08),fz);
 o0=vec4(c,e); o1=vec4(n,i); o2=vec4(vW,1.); }`;
const FSQ=`out vec2 u;in vec3 position;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
const LIGHT=`precision highp float; in vec2 u; out vec4 o; uniform sampler2D A,N,P,S; uniform vec2 R; uniform mat4 sm; uniform vec3 kd,kc,amb,sky,eye; uniform float kOn,T,lw,ks; uniform vec4 lp[10]; uniform vec4 lc[10]; uniform int ln; uniform vec3 rimd,rimc,fogc,gd; uniform float fd,nz,gf; ${NOISE}
float sh(vec3 w,vec3 n){ vec4 q=sm*vec4(w+n*.012,1.); q.xyz=q.xyz/q.w*.5+.5; if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 1.; float s=0.; for(int i=0;i<9;i++){vec2 d=vec2(float(i%3)-1.,float(i/3)-1.)*.0011; s+=step(q.z-.0009,texture(S,q.xy+d).r);} return smoothstep(.40,.60,s/9.); }
void main(){ vec4 a=texture(A,u),n=texture(N,u),p=texture(P,u); if(p.w<.5){o=vec4(sky,1.);return;}
 vec3 w=p.xyz,nn=normalize(n.xyz); float dist=length(eye-w); vec3 v=(eye-w)/dist;
 float br=(fb(w*9.)-.5)*.16*nz+(fb(w*34.)-.5)*.07*nz; vec3 al=a.rgb*(1.+.10*(smoothstep(.47,.50,fb(w*3.1+4.))-.5));
 float isF=step(.0995,n.w)*step(n.w,.1105); br*=1.-.75*isF;
 // key light: hard toon edge + thin half tone
 float d=dot(nn,-kd)+br; float s=sh(w,nn); s*=mix(1.,smoothstep(.36,.40,fract(dot(w,gd))),gf); float k=smoothstep(.10,.13,d)*s, k2=smoothstep(-.10,-.07,d)*mix(.35,1.,s);
 vec3 L=amb*(.82+.30*smoothstep(-.35,.6,nn.y+br)); L+=kc*kOn*(k*.80+k2*.20);
 for(int i=0;i<ln;i++){ vec3 q=lp[i].xyz-w; float r=length(q),dd=dot(nn,q/r)+br*1.3; float f=1./(1.+pow(r/lp[i].w,2.)*3.); float b=smoothstep(.0,.05,dd)*.55+smoothstep(.42,.47,dd)*.45; f=f*.55+.45*floor(f*6.+br*3.+.5)/6.; L+=lc[i].rgb*max(f,0.)*b; }
 float fr=1.-max(dot(nn,v),0.); L+=rimc*smoothstep(.60,.66,fr+br*.5)*smoothstep(.05,.2,dot(nn,-rimd));
 // cheap contact shade from positions
 float ao=0.; float rr=min(.10/dist,.09)*1.0; float a0=6.2831*h1(vec3(floor(gl_FragCoord.xy/3.),1.)); for(int i=0;i<14;i++){float an=a0+float(i)*2.399,q=sqrt((float(i)+.5)/14.); vec3 g=texture(P,u+vec2(cos(an),sin(an)*R.x/R.y)*q*rr).xyz-w; float l=length(g); ao+=max(dot(nn,g/max(l,1e-4))-.18,0.)*smoothstep(.22,.05,l);} ao=smoothstep(.10,.42,ao/14.*2.4);
 L*=1.-.42*ao*(1.-.6*isF);
 vec3 c=mix(al*L,al*2.2*a.a+al*.15,step(.02,a.a)*clamp(a.a,0.,1.)); 
 // ink: id, normal and depth steps, with a slightly shaky hand
 vec2 px=1./R; vec2 wob=(vec2(fb(vec3(u*R.xy/90.,floor(T*8.)*3.)),fb(vec3(u*R.yx/90.+9.,floor(T*8.)*3.)))-.5)*lw*1.1*px; vec2 c0=u+wob; float g=0.,th=lw*clamp(1.25/pow(dist,.45),.55,1.7);
 vec4 nc=texture(N,c0),pc=texture(P,c0); float dc=length(eye-pc.xyz); vec3 vc=(eye-pc.xyz)/max(dc,1e-4);
 for(int i=0;i<8;i++){float an=float(i)*.7854; vec2 q=c0+vec2(cos(an),sin(an))*px*th*.5; vec4 n2=texture(N,q),p2=texture(P,q); float e=step(.0009,abs(n2.w-nc.w)); float pl=abs(dot(p2.xyz-pc.xyz,nc.xyz)); e=max(e,step(.018+.02*dc*(1.-abs(dot(nc.xyz,vc))),pl)*step(.012,abs(length(eye-p2.xyz)-dc))); float cr=smoothstep(.30,.55,1.-dot(n2.xyz,nc.xyz)); e=max(e,cr*(1.-isF)*.9); g+=e;}
 g=smoothstep(.9,2.6,g); g*=1.-.75*step(.5,a.a); vec3 ink=mix(c*.16,vec3(.075,.065,.22),.7);
 c=mix(c,ink,g*clamp(1.25-dist*.085,.35,1.)); float fog=1.-exp(-max(dist-2.5,0.)*fd); c=mix(c,fogc,fog*(1.-.8*step(.3,a.a)));
 o=vec4(c,dist); }`;
const DOWN=`precision highp float; in vec2 u; out vec4 o; uniform sampler2D A; uniform vec2 R; void main(){vec4 s=vec4(0.);for(int i=0;i<4;i++)s+=texture(A,u+(vec2(float(i&1),float(i>>1))-.5)/R*.5);o=s*.25;}`;
const BRIGHT=`precision highp float; in vec2 u; out vec4 o; uniform sampler2D A; void main(){vec3 c=texture(A,u).rgb;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(1.25,1.95,l),1.);}`;
const BLUR=`precision highp float; in vec2 u; out vec4 o; uniform sampler2D A; uniform vec2 d; void main(){vec3 s=vec3(0.);float w=0.;for(int i=-12;i<=12;i++){float g=exp(-float(i*i)/50.);s+=texture(A,u+d*float(i)).rgb*g;w+=g;}o=vec4(s/w,1.);}`;
const FIN=`precision highp float; in vec2 u; out vec4 o; uniform sampler2D A,B1,B2; uniform vec2 R; uniform float foc,ap,T,bars,flash; ${NOISE}
vec4 dof(vec2 q){ vec4 c=texture(A,q); float cc=clamp(abs(c.a-foc)/max(c.a,.2)*ap,0.,1.); if(ap<.001)return c; vec3 s=c.rgb;float w=1.; float mr=.016; for(int i=1;i<180;i++){float r=sqrt(float(i)/180.),an=float(i)*2.399; vec4 t=texture(A,q+vec2(cos(an),sin(an)*R.x/R.y)*r*mr); float ct=clamp(abs(t.a-foc)/max(t.a,.2)*ap,0.,1.); if(t.a>c.a)ct=min(ct,cc); float k=smoothstep(r-.12,r+.02,ct)*(1.+.8*smoothstep(.9,1.6,max(t.r,max(t.g,t.b)))); s+=textureLod(A,q+vec2(cos(an),sin(an)*R.x/R.y)*r*mr,2.2*ct).rgb*k;w+=k;} return vec4(s/w,c.a);}
void main(){ vec3 c=dof(u).rgb; c+=texture(B1,u).rgb*.55+texture(B2,u).rgb*.75; c=c/(1.+max(c-.75,0.)*.55); c=pow(max(c,0.),vec3(1./2.2)); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.14); c=mix(c,c*c*(3.-2.*c),.35); c+=vec3(.012,.004,.030)*(1.-l);
 vec2 q=u-.5; c*=1.-.55*dot(q,q)*1.3; c+=(h1(vec3(u*R,mod(T*24.,97.)))-.5)*.022; c=mix(c,vec3(1.),flash); float b=.5-R.x/R.y/2.*0.-0.; float bh=(1.-(R.x/R.y)/2.30)*.5*bars; if(u.y<bh||u.y>1.-bh)c=vec3(0.); o=vec4(c,1.); }`;
export const lin=h=>new THREE.Color(h);
let nid=.2; export const newId=()=>(nid+=.0061);
export function mat(o){const m=new THREE.ShaderMaterial({glslVersion:GL3,vertexShader:VSG,fragmentShader:FSG,side:THREE.DoubleSide,uniforms:{col:{value:lin(o.c??0xffffff)},col2:{value:lin(o.c2??o.c??0xffffff)},map:{value:o.map??null},id:{value:o.id??newId()},emi:{value:o.emi??0},kind:{value:o.kind??0},k1:{value:o.k1??1},k2:{value:o.k2??1},uJaw:{value:0},fz:{value:0}}});return m;}
export class Engine{ constructor(cv,W,H,SS){ const r=this.r=new THREE.WebGLRenderer({canvas:cv,preserveDrawingBuffer:true,antialias:false}); r.setPixelRatio(1); r.setSize(W,H,false); r.outputColorSpace=THREE.LinearSRGBColorSpace; r.autoClear=true; this.W=W;this.H=H; const w=W*SS,h=H*SS; const o={minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,type:F};
  this.g=new THREE.WebGLRenderTarget(w,h,{...o,count:3}); this.s=new THREE.WebGLRenderTarget(4096,4096,{...o,depthTexture:new THREE.DepthTexture(4096,4096,F)}); const t=(a,b)=>new THREE.WebGLRenderTarget(a,b,{type:HF,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false}); this.l=t(w,h);this.d=t(W,H);this.d.texture.generateMipmaps=true;this.d.texture.minFilter=THREE.LinearMipmapLinearFilter;this.b=[t(W/3|0,H/3|0),t(W/3|0,H/3|0),t(W/12|0,H/12|0),t(W/12|0,H/12|0)];
  this.sc=new THREE.OrthographicCamera(-3,3,3,-3,.1,12); this.q=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3))); this.q.frustumCulled=false; this.qs=new THREE.Scene().add(this.q);
  const M=(f,u)=>new THREE.RawShaderMaterial({glslVersion:GL3,vertexShader:'precision highp float;'+FSQ,fragmentShader:f,depthTest:false,depthWrite:false,uniforms:Object.fromEntries(Object.entries(u).map(([k,v])=>[k,{value:v}]))});
  const G=this.g.textures; this.mL=M(LIGHT,{A:G[0],N:G[1],P:G[2],S:this.s.depthTexture,R:new THREE.Vector2(w,h),sm:new THREE.Matrix4(),kd:new THREE.Vector3(),kc:lin(0xffffff),amb:lin(0x222244),sky:lin(0x0a0f22),eye:new THREE.Vector3(),kOn:1,T:0,lw:3.1*SS*H/1080,ks:1,lp:Array.from({length:10},()=>new THREE.Vector4()),lc:Array.from({length:10},()=>new THREE.Vector4()),ln:0,rimd:new THREE.Vector3(0,0,1),rimc:lin(0),fogc:lin(0),gd:new THREE.Vector3(),fd:.03,nz:.4,gf:0});
  this.mD=M(DOWN,{A:this.l.texture,R:new THREE.Vector2(W,H)});this.mB=M(BRIGHT,{A:this.d.texture});this.mU=M(BLUR,{A:null,d:new THREE.Vector2()});this.mF=M(FIN,{A:this.d.texture,B1:this.b[0].texture,B2:this.b[2].texture,R:new THREE.Vector2(W,H),foc:1,ap:0,T:0,bars:1,flash:0}); }
 pass(m,t){this.q.material=m;this.r.setRenderTarget(t);const a=performance.now();this.r.render(this.qs,this.sc);if(0){m.userData.seen=1;const g=this.r.getContext(),p=new Uint8Array(4);if(!t)g.finish();console.log('pass',(performance.now()-a)|0);}}
 render(scene,cam,L,t){ const r=this.r,u=this.mL.uniforms; scene.updateMatrixWorld(true); cam.updateMatrixWorld(true); const kd=new THREE.Vector3(...L.key.dir).normalize(),at=new THREE.Vector3(...L.key.at); this.sc.position.copy(at).addScaledVector(kd,-6); this.sc.up.set(0,1,.01); this.sc.lookAt(at); const e=L.key.ext??2.6; Object.assign(this.sc,{left:-e,right:e,top:e,bottom:-e}); this.sc.updateProjectionMatrix(); this.sc.updateMatrixWorld(true);
  const hid=[]; scene.traverse(o=>{if(o.userData.noShadow&&o.visible){o.visible=false;hid.push(o);}}); r.setClearColor(0,0); r.setRenderTarget(this.s); r.clear(); r.render(scene,this.sc); hid.forEach(o=>o.visible=true); r.setRenderTarget(this.g); r.clear(); r.render(scene,cam);
  u.sm.value.multiplyMatrices(this.sc.projectionMatrix,this.sc.matrixWorldInverse); u.kd.value.copy(kd); u.kc.value.set(...L.key.c); u.amb.value.set(...L.amb); u.sky.value.set(...(L.sky??[.02,.03,.08])); u.eye.value.setFromMatrixPosition(cam.matrixWorld); u.kOn.value=1;u.lw.value=(this.lw0??=u.lw.value)*(L.lw??1); u.T.value=t; u.ln.value=L.pts.length; L.pts.forEach((p,i)=>{u.lp.value[i].set(...p.p,p.r);u.lc.value[i].set(...p.c,0);}); u.rimd.value.set(...(L.rim?.dir??[0,0,1])).normalize(); u.rimc.value.set(...(L.rim?.c??[0,0,0]));
  u.fogc.value.set(...(L.fogc??L.amb.map(v=>v*.35)));u.fd.value=L.fd??.03;u.nz.value=L.nz??.4;u.gd.value.set(...(L.gob??[0,0,0]));u.gf.value=L.gob?1:0;this.pass(this.mL,this.l);this.pass(this.mD,this.d);this.pass(this.mB,this.b[0]);const bl=(a,b,n)=>{const q=this.mU.uniforms;for(let i=0;i<n;i++){q.A.value=a.texture;q.d.value.set(1/a.width,0);this.pass(this.mU,b);q.A.value=b.texture;q.d.value.set(0,1/a.height);this.pass(this.mU,a);}}; bl(this.b[0],this.b[1],1); {const q=this.mU.uniforms;q.A.value=this.b[0].texture;q.d.value.set(.5/this.b[0].width,0);this.pass(this.mU,this.b[2]);} bl(this.b[2],this.b[3],2);
  const f=this.mF.uniforms; f.foc.value=L.focus??1; f.ap.value=L.ap??0; f.T.value=t; f.bars.value=L.bars??1; f.flash.value=L.flash??0; this.pass(this.mF,null); } }
