// Moon "What if" scene: one SDF raymarch G-buffer pass + toon/ink composite (same look pipeline as the dog engine).
export const VS=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
export const GB=`#version 300 es
precision highp float; precision highp int;
uniform vec2 R; uniform vec4 J[16],DU[16],FP[16],P[3]; uniform vec3 cP,cA,bF,bU,hF,hU,gF,SUNd; uniform float fov,blink,eyeW,mouth,squash,ev;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
#define SUN SUNd
const vec3 EARTH=normalize(vec3(-1.05,.55,-1.)); bool SH=false;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k/6.;}
float bn(vec3 p,vec4 a,vec4 b){vec3 q=p-a.xyz,d=b.xyz-a.xyz;float h=clamp(dot(q,d)/max(dot(d,d),1e-6),0.,1.);return length(q-d*h)-mix(a.w,b.w,h);}
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cy(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h)+e;return length(max(d,0.))+min(max(d.x,d.y),0.)-e;}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
// ---------- terrain: rolling regolith + craters (hand-placed big ones, hashed small ones); the walking strip stays flat
float crater(vec2 q,float R,float dep){float r=length(q)/R;return (r<1.?-dep*(1.-r*r):0.)+dep*.32*exp(-pow((r-1.)/.22,2.));}
float hgt(vec2 p){float h=.18*ns(p*.09)+.07*ns(p*.37)+.018*ns(p*1.6);
  h+=crater(p-vec2(4.,-9.),4.2,.9)+crater(p-vec2(-7.,-14.),6.5,1.3)+crater(p-vec2(17.,-11.),5.,1.)+crater(p-vec2(9.,6.5),2.6,.5)+crater(p-vec2(24.,-4.),3.,.6)+crater(p-vec2(-3.,7.),2.,.4);
  vec2 c=floor(p/3.);vec2 o=(vec2(h1(c),h1(c+5.3))*.6+.2)*3.;float rr=.35+.6*h1(c+9.1);h+=crater(p-c*3.-o,rr,rr*.28)*step(.45,h1(c+2.7));
  float om=length((p-vec2(34.,-62.))/vec2(1.,.85));h+=21.*exp(-pow(om/27.,2.))-2.6*exp(-pow(om/5.,2.));
  float fl=smoothstep(1.3,2.6,abs(p.y));return mix(.05+.01*ns(p*1.6),h,fl);}
float rock(vec3 p){vec2 c=floor(p.xz/2.2);if(h1(c+1.7)<.62)return 1e3;vec2 o=(vec2(h1(c),h1(c+3.1))*.6+.2)*2.2;vec3 q=p-vec3(c.x*2.2+o.x,0.,c.y*2.2+o.y);  float s=.08+.30*pow(h1(c+4.4),3.);if(abs(p.z)<1.8)s*=.35;q.y-=hgt(p.xz)-s*.25;return length(q*vec3(1.,1.35,1.1))/1.15-s+.03*ns(q.xz*14.+q.y*9.);}
vec2 ground(vec3 p){float d=(p.y-hgt(p.xz))*.55;vec2 r=vec2(d,1.);if(p.y<1.2){float k=rock(p);r=U(r,vec2(k*.8,2.));}return r;}
// ---------- character: round-head kid in a white suit (original design), joints in J
float limb(vec3 p,int a,int b,int c){return sm(bn(p,J[a],J[b]),bn(p,J[b],J[c]),.03);}
vec3 frm(vec3 p,vec3 o,vec3 f,vec3 u){p-=o;vec3 s=normalize(cross(f,u));return vec3(dot(p,f),dot(p,u),dot(p,s));}
vec2 kid(vec3 p){float bd=length(p-J[0].xyz)-1.25;if(bd>.15)return vec2(bd,10.);
  vec3 bl=frm(p,J[1].xyz,bF,bU);
  float t=sm(bn(p,J[0]+vec4(0,-.02,0,.02),J[1]),length((bl-vec3(0,-.06,0))/vec3(.95,1.05,1.15))-.20,.08);       // suit torso
  float ar=min(limb(p,4,5,6),limb(p,7,8,9)),lg=min(limb(p,10,11,12),limb(p,13,14,15));
  vec2 r=vec2(sm(t,min(ar,lg),.05),10.);
  float pk=bx(bl-vec3(-.22,-.02,0),vec3(.09,.19,.16),.05);r=U(r,vec2(pk,13.));                                      // backpack
  float gl=min(length(p-J[6].xyz)-.072,length(p-J[9].xyz)-.072);r=U(r,vec2(gl,12.));                                 // gloves
  for(int i=0;i<2;i++){int k=12+i*3;vec3 b=frm(p,J[k].xyz-vec3(0,.045,0),gF,vec3(0,1,0));float d=bx(b-vec3(.045,0,0),vec3(.12,.045,.065),.04);r=U(r,vec2(d,12.));}  // boots
  vec3 nl=frm(p,J[2].xyz,bF,bU);r=U(r,vec2(length(vec2(length(nl.xz)-.115,nl.y))-.035,14.));                        // helmet collar ring
  vec3 h=frm(p,J[3].xyz,hF,hU);vec3 hs=h/vec3(1.,1.-.10*squash,1.+.05*squash);
  float hd=length(hs/vec3(1.,.96,1.))-.215;hd=sm(hd,length(h-vec3(.215,-.03,0))-.022,.02);                          // head + tiny nose
  vec2 rh=vec2(hd,15.);
  float hr=length((h-vec3(-.03,.06,0))/vec3(1.,.9,1.))-.205;hr=max(hr,-(dot(h,normalize(vec3(.95,-.32,0)))-.07));     // hair cap, cut away over the face
  float tf=length(h-vec3(-.02,.235,.03))-.06;tf=sm(tf,length(h-vec3(.05,.225,.07))-.04,.04);hr=sm(hr,tf,.03);    // front tuft
  rh=U(rh,vec2(hr,16.));return U(r,rh);}
// ---------- props: P0 bathroom scale, P1 measuring pole, P2 flag; DU dust grains
vec2 props(vec3 p){vec2 r=vec2(1e3,0.);
  if(P[0].w>.5){vec3 q=p-P[0].xyz;r=U(r,vec2(bx(q-vec3(0,.035,0),vec3(.19,.035,.21),.03),20.));r=U(r,vec2(bx(q-vec3(0,.071,.135),vec3(.085,.004,.045),.006),21.));}
  if(P[1].w>.5){vec3 q=p-P[1].xyz;r=U(r,vec2(cy(q-vec3(0,1.85,0),.035,1.85,.01),22.));r=U(r,vec2(length(q-vec3(0,3.75,0))-.06,22.5));
    r=U(r,vec2(bx(q-vec3(.32,3.50,0),vec3(.30,.18,.006),.004),23.));}
  float d=1e3;for(int i=0;i<16;i++){if(DU[i].w>.002)d=min(d,length(p-DU[i].xyz)-DU[i].w);}r=U(r,vec2(d,30.));
  return r;}
vec2 map(vec3 p){vec2 r=ground(p);r=U(r,kid(p));r=U(r,props(p));return r;}
vec3 nrm(vec3 p,float e){vec3 n=vec3(0);for(int i=0;i<4;i++){vec3 k=.5773*(2.*vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))-1.);n+=k*map(p+k*e).x;}return normalize(n);}
float shade(vec3 p){float t=.02;SH=true;float o=1.;for(int i=0;i<56;i++){float d=map(p+SUN*t).x;if(d<.0015){o=0.;break;}t+=clamp(d,.01,.6);if(t>8.)break;}SH=false;return o;}
float ln(float x,float per,float w){float f=fract(x/per);return min(f,1.-f)*per<w?1.:0.;}
vec4 col(vec3 p,float id,vec3 n){
  if(id<1.5){float g=ns(p.xz*3.1)*.5+ns(p.xz*11.)*.3+ns(p.xz*.6)*.4;vec3 c=mix(vec3(.62,.29,.15),vec3(.84,.50,.28),smoothstep(.35,.85,g));
    c*=.86+.14*smoothstep(-.3,.15,p.y-hgt(p.xz)*0.+p.y*.0+ (hgt(p.xz)-.05));                                        // crater floors a touch darker
    for(int i=0;i<16;i++){if(FP[i].w<.01)continue;vec2 q=p.xz-FP[i].xy;float a=FP[i].z;q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;
      float e=length(q/vec2(.15,.065))-1.;if(e<0.){c*=mix(1.,.62,FP[i].w);if(ln(q.x,.045,.008)>0.)c*=mix(1.,.80,FP[i].w);}}
    return vec4(c,0);}
  if(id<2.5){float g=ns(p.xz*9.+p.y*7.);return vec4(mix(vec3(.38,.18,.11),vec3(.55,.28,.16),g),0);}
  if(id<10.5){vec3 bl=frm(p,J[1].xyz,bF,bU);vec3 c=vec3(.66,.52,.98);
    float s1=abs(dot(p-J[11].xyz,normalize(J[12].xyz-J[10].xyz)));float s2=abs(dot(p-J[14].xyz,normalize(J[15].xyz-J[13].xyz)));
    if((s1<.035&&length(p-J[11].xyz)<.13)||(s2<.035&&length(p-J[14].xyz)<.13))c=vec3(.96,.24,.24);
    if(abs(bl.y+.05)<.03&&bl.x>-.05)c=vec3(.96,.24,.24);                                                             // chest stripe
    float e1=abs(dot(p-J[5].xyz,normalize(J[6].xyz-J[4].xyz)));float e2=abs(dot(p-J[8].xyz,normalize(J[9].xyz-J[7].xyz)));if((e1<.03&&length(p-J[5].xyz)<.11)||(e2<.03&&length(p-J[8].xyz)<.11))c=vec3(.96,.24,.24);
    vec3 b=bl-vec3(.185,-.10,.07);if(length(b.yz)<.045&&bl.x>.1)c=vec3(.25,.85,1.);                                // flag patch
    if(abs(bl.y+.26)<.035)c=vec3(.42,.44,.50);return vec4(c,0);}                                                     // belt
  if(id<12.5)return vec4(.55,.57,.62,0);
  if(id<13.5){vec3 bl=frm(p,J[1].xyz,bF,bU);vec3 c=vec3(.92,.22,.22);if(abs(bl.y-.08)<.022)c=vec3(.98,.95,.95);return vec4(c,0);}
  if(id<14.5)return vec4(.42,.44,.50,0);
  if(id<15.5){vec3 h=frm(p,J[3].xyz,hF,hU);vec3 c=vec3(.99,.84,.70);vec3 m=vec3(h.x,h.y,abs(h.z));
    vec2 e=(m.yz-vec2(.035,.072))/vec2(.042*eyeW,.026);float lid=1.-blink*2.;
    if(h.x>.1&&length(e)<1.){if(e.x>lid)return vec4(c*.88,0);vec2 pu=e-vec2(-.05,.0);return length(pu*vec2(1.,1.25))<.62?(length(pu-vec2(.28,.22))<.22?vec4(1):vec4(.10,.08,.10,1)):vec4(1,1,1,1);}
    if(h.x>.15&&abs(m.y-.095-.04*(eyeW-1.))<.009&&abs(m.z-.075)<.034)return vec4(.30,.18,.12,1);                     // brows
    float my=-.085,mw=.05;vec2 q=vec2(m.z,h.y-my);
    if(h.x>.13){if(mouth<.5){if(abs(q.y-1.6*q.x*q.x)<.007&&q.x<mw)return vec4(.35,.14,.13,1);}
      else{if(length(vec2(q.x,q.y)/vec2(.024,.030*mouth))<1.)return vec4(.35,.12,.13,1);}}
    if(h.x>.11&&length(m.yz-vec2(-.035,.125))<.032)c=mix(c,vec3(1.,.62,.58),.55);                                    // cheeks
    return vec4(c,0);}
  if(id<16.5)return vec4(.92,.18,.18,0);
  if(id<20.5){vec3 q=p-P[0].xyz;return vec4(q.y>.06?vec3(.93,.95,.97):vec3(.80,.83,.87),0);}
  if(id<21.5)return vec4(.10,.14,.16,1);
  if(id<22.7){vec3 q=p-P[1].xyz;return vec4(mod(floor(q.y/.5),2.)<.5?vec3(.95,.30,.25):vec3(.97,.96,.94),0);}
  if(id<23.5){vec3 q=p-P[1].xyz;return vec4(q.y>3.44?vec3(.97,.52,.16):vec3(.97,.96,.94),0);}
  if(id<30.5)return vec4(.78,.46,.28,0);
  return vec4(1,0,1,1);}
vec3 sky(vec3 d){float y=clamp(d.y,0.,1.);
  vec3 day=mix(vec3(.93,.70,.50),vec3(.70,.44,.33),pow(y,.6)),eve=mix(vec3(.42,.30,.30),vec3(.08,.07,.13),pow(y,.5));vec3 c=mix(day,eve,ev);
  float sd=max(dot(d,SUN),0.);c+=mix(vec3(1.,.88,.7)*pow(sd,40.)*.45,vec3(.35,.62,1.)*(pow(sd,8.)*.9+pow(sd,90.)*.8),ev);
  if(sd>.9994)c=mix(vec3(1.,.98,.92),vec3(.85,.95,1.),ev);
  vec2 q=vec2(atan(d.x,-d.z),asin(clamp(d.y,-1.,1.)))*260.;float st=h1(floor(q));if(st>.992&&ev>.5)c+=vec3(.9)*smoothstep(.5,0.,length(fract(q)-.5))*(ev-.5)*1.6;
  float a=acos(clamp(dot(d,EARTH),-1.,1.)),ER=.045;vec3 x=normalize(cross(EARTH,vec3(0,1,0))),yy=cross(x,EARTH);vec2 u=vec2(dot(d-EARTH,x),dot(d-EARTH,yy))/ER;
  float ang=atan(u.y,u.x);float rr=1.+.16*sin(ang*2.+.6)+.08*sin(ang*3.+1.7);if(length(u*vec2(1.,1.35))<rr){float lit=smoothstep(-.6,.6,u.x*.7+u.y*.5);float cr=ns(u*5.)+.5*ns(u*11.);vec3 g=mix(vec3(.42,.36,.33),vec3(.70,.62,.55),cr*.6);if(length(u-vec2(-.35,.1))<.28)g*=.7;c=mix(c,g*(.35+.65*lit),.95);}
  return c;}
void main(){
  vec2 u=(gl_FragCoord.xy*2.-R)/R.y;vec3 f=normalize(cA-cP),r=normalize(cross(f,vec3(0,1,0))),up=cross(r,f);
  vec3 d=normalize(f+(u.x*r+u.y*up)*tan(radians(fov)*.5));float t=.05;vec2 h=vec2(1,0);bool hit=false;
  for(int i=0;i<220;i++){h=map(cP+d*t);if(h.x<.0004*t){hit=true;break;}t+=h.x*.9;if(t>90.)break;}
  if(!hit&&t<80.&&h.x<.03)hit=true;
  // glass helmet: analytic sphere, drawn on top
  vec3 hc=J[3].xyz+hU*.01;float HR=.30;vec3 oc=cP-hc;float bb=dot(oc,d),cc=dot(oc,oc)-HR*HR,disc=bb*bb-cc;float th=disc>0.?-bb-sqrt(disc):-1.;bool gl=th>0.&&(!hit||th<t);
  if(!hit){vec3 sc=sky(d);if(gl){vec3 gp=cP+d*th,gn=normalize(gp-hc);float fr=pow(1.-max(dot(gn,-d),0.),3.);sc=mix(sc,vec3(.75,.85,1.),.10+.5*fr);if(fr>.80)sc=vec3(.12,.12,.18);if(dot(reflect(d,gn),SUN)>.985)sc=vec3(1);o0=vec4(gn,th);o1=vec4(sc,29.75);return;}
    o0=vec4(-d,90.);o1=vec4(sc,199.75);return;}
  vec3 p=cP+d*t;vec3 n=nrm(p,h.y>9.5?.0008:max(.0008,.0006*t));
  vec4 c=col(p,h.y,n);float lit=1.;c.rgb*=mix(vec3(1),vec3(.66,.62,.80),ev);if(h.y<2.5){float hz=1.-exp(-max(t-6.,0.)*.022);c.rgb=mix(c.rgb,mix(vec3(.90,.66,.48),vec3(.36,.27,.30),ev),hz*.85);}
  if(c.a<.5){float nl=dot(n,SUN);lit=smoothstep(.06,.12,nl);if(lit>0.)lit*=shade(p+n*.006);}else lit=-1.;
  if(gl){vec3 gp=cP+d*th,gn=normalize(gp-hc);float fr=pow(1.-max(dot(gn,-d),0.),3.);
    c.rgb=mix(c.rgb,vec3(.80,.90,1.),.08+.45*fr);if(fr>.80){c.rgb=vec3(.12,.12,.18);lit=-1.;}
  }
  o0=vec4(n,t);o1=vec4(c.rgb,floor(h.y*2.+.5)+(lit<0.?.75:lit*.25));}`;
export const CP=`#version 300 es
precision highp float;uniform sampler2D A,B;uniform vec2 R;uniform float SS;out vec4 o;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec4 a(ivec2 p){return texelFetch(A,clamp(p,ivec2(0),ivec2(R*SS)-1),0);}
float I(ivec2 p){return floor(texelFetch(B,clamp(p,ivec2(0),ivec2(R*SS)-1),0).a);}
void main(){vec3 s=vec3(0);int K=int(SS);
  for(int y=0;y<K;y++)for(int x=0;x<K;x++){ivec2 p=ivec2(gl_FragCoord.xy)*K+ivec2(x,y);vec4 c=a(p),b=texelFetch(B,p,0);float id=floor(b.a),l=fract(b.a);
    vec3 k=b.rgb;if(l<.7){float L=l*4.;vec3 sh=id<4.5?k*vec3(.50,.36,.40):k*vec3(.60,.52,.70);k=L<=1.?mix(sh,k,L):k;k=mix(k,min(vec3(1),k*vec3(1.10,1.08,1.02)+.03),step(1.,L)*.0);}
    float w=SS*clamp(2.0/c.w+.6,.9,2.)*(.85+.3*ns(vec2(p)/SS/26.));float e=0.;bool sky=id==199.;
    for(int i=0;i<4;i++){float q=float(i)*.7854;ivec2 v=ivec2(round(vec2(cos(q),sin(q))*w));vec4 m=a(p+v),n=a(p-v);
      float dd=abs(m.w+n.w-2.*c.w)/c.w;float tk=mix(1.,3.5,smoothstep(3.,25.,c.w));e=max(e,smoothstep(.012*tk,.024*tk,dd));
      float i1=I(p+v),i2=I(p-v);if(i1!=id||i2!=id){bool ter=(id<4.5||id==199.)&&(i1<4.5||i1==199.)&&(i2<4.5||i2==199.);e=max(e,ter&&c.w>12.?.35:1.);}
      float nn=min(dot(m.xyz,n.xyz),min(dot(c.xyz,m.xyz),dot(c.xyz,n.xyz)));e=max(e,id<4.5?smoothstep(.30,.05,nn)*.7:smoothstep(.62,.45,nn));}
    if(sky)e=0.;if(id==59.)e*=.0;s+=mix(k,vec3(.06,.05,.08),e*.92);}
  s/=float(K*K);vec2 g=gl_FragCoord.xy;s*=.985+.03*ns(g/2.2);vec2 v=g/R-.5;s*=1.-.30*dot(v,v);o=vec4(pow(s,vec3(.98)),1);}`;
