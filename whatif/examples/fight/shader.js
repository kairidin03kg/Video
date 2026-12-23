// Fantasy anime fight: same SDF G-buffer + toon/ink pipeline as the Moon clip, two characters (hero o=0, rival o=16), stone arena at sunset.
export const VS=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
export const GB=`#version 300 es
precision highp float; precision highp int;
uniform vec2 R; uniform vec4 J[32],DU[24],CR[2],FA[2],EB; uniform vec3 cP,cA,bF[2],bU[2],hF[2],hU[2],gF[2]; uniform float fov,SC[2];
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
const vec3 SUN=normalize(vec3(-.30,.55,.78)); vec3 RD; bool SH=false;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k/6.;}
float bn(vec3 p,vec4 a,vec4 b){vec3 q=p-a.xyz,d=b.xyz-a.xyz;float h=clamp(dot(q,d)/max(dot(d,d),1e-6),0.,1.);return length(q-d*h)-mix(a.w,b.w,h);}
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec3 frm(vec3 p,vec3 o,vec3 f,vec3 u){p-=o;vec3 s=normalize(cross(f,u));return vec3(dot(p,f),dot(p,u),dot(p,s));}
// ---------- arena: tiled stone disc, dirt outside, 8 broken pillars on a ring of radius 12
float hgt(vec2 p){float r=length(p);return r<10.6?0.:-.04+.10*ns(p*.35)+.03*ns(p*1.7);}
vec2 pillar(vec3 p){float a=atan(p.z,p.x),st=6.2832/8.;float k=floor(a/st+.5);vec2 c=12.*vec2(cos(k*st),sin(k*st));vec3 q=p-vec3(c.x,0,c.y);
  float hh=2.6+2.4*h1(vec2(k,3.1));float ang=atan(q.z,q.x);float rr=.55+.035*abs(sin(ang*8.));
  float d=max(length(q.xz)-rr,abs(q.y-hh*.5)-hh*.5);d=max(d,dot(q-vec3(0,hh,0),normalize(vec3(.35*h1(vec2(k,7.)),1,.3)))); // broken tilted top
  d=min(d,bx(q-vec3(0,.18,0),vec3(.78,.18,.78),.03));return vec2(d*.9,3.);}
vec2 ground(vec3 p){vec2 r=vec2((p.y-hgt(p.xz))*.7,1.);float rr=length(p.xz);if(rr>10.5&&rr<13.5)r=U(r,pillar(p));else r=U(r,vec2(max(10.5-rr,rr-13.5)+.05,3.));return r;}
// ---------- characters (o = joint offset, c = 0 hero / 1 rival)
float limb(vec3 p,int a,int b,int c){return sm(bn(p,J[a],J[b]),bn(p,J[b],J[c]),.03);}
vec2 fighter(vec3 p,int o,int c){float s=SC[c];float bd=length(p-J[o].xyz)-1.35*s;if(bd>.15)return vec2(bd,10.);
  float ib=float(c)*30.;vec3 bl=frm(p,J[o+1].xyz,bF[c],bU[c]);
  float t=sm(bn(p,J[o]+vec4(0,-.02,0,.02),J[o+1]),length((bl-vec3(0,-.06,0)*s)/(vec3(.95,1.05,1.15)*s))-.20*s,.08);
  float ar=min(limb(p,o+4,o+5,o+6),limb(p,o+7,o+8,o+9)),lg=min(limb(p,o+10,o+11,o+12),limb(p,o+13,o+14,o+15));
  vec2 r=vec2(sm(t,min(ar,lg),.05),10.+ib);
  float gl=min(length(p-J[o+6].xyz)-.075*s,length(p-J[o+9].xyz)-.075*s);r=U(r,vec2(gl,12.+ib));
  for(int i=0;i<2;i++){int k=o+12+i*3;vec3 b=frm(p,J[k].xyz-vec3(0,.045,0),gF[c],vec3(0,1,0));float d=bx(b-vec3(.045,0,0),vec3(.12,.045,.065)*s,.04);r=U(r,vec2(d,12.+ib));}
  if(c==1){for(int i=0;i<2;i++){int k=o+4+i*3;vec3 q=p-J[k].xyz-bU[c]*.05;float d=length(q/vec3(1.,.62,1.))-.15;            // pauldrons + spikes
      d=min(d,bn(p,vec4(J[k].xyz+bU[c]*.10,.05),vec4(J[k].xyz+bU[c]*.33+(J[k].xyz-J[o+1].xyz)*.6,.0)));r=U(r,vec2(d*.8,42.));}}
  vec3 h=frm(p,J[o+3].xyz,hF[c],hU[c]);float sq=FA[c].w;vec3 hs=h/vec3(1.,1.-.10*sq,1.+.05*sq);
  float hd=length(hs/vec3(1.,.96,1.)/s)*s-.215*s;hd=sm(hd,length(h-vec3(.215,-.03,0)*s)-.022,.02);vec2 rh=vec2(hd,15.+ib);
  if(c==0){float hr=length((h-vec3(-.03,.06,0))/vec3(1.,.9,1.))-.205;hr=max(hr,-(dot(h,normalize(vec3(.95,-.32,0)))-.07));
    float tf=length(h-vec3(-.02,.235,.03))-.06;tf=sm(tf,length(h-vec3(.05,.225,.07))-.04,.04);hr=sm(hr,tf,.03);rh=U(rh,vec2(hr,16.));}
  else{float hr=length((h-vec3(-.05,.07,0)*s)/vec3(1.,.9,1.))-.215*s;hr=max(hr,-(dot(h,normalize(vec3(.95,-.25,0)))-.06*s));     // swept-back white spikes
    hr=sm(hr,length((h-vec3(-.12,.10,0)*s)/vec3(1.25,.85,1.05))-.17*s,.05);
    for(int i=0;i<5;i++){float ph=(float(i)-2.)*.55;vec3 a0=vec3(-.12,.12,0)*s,a1=a0+vec3(-.30*cos(ph)-.08,.18*cos(ph)+.10,.30*sin(ph))*s;hr=sm(hr,bn(h,vec4(a0,.085*s),vec4(a1,.0)),.02);}
    rh=U(rh,vec2(hr*.85,46.));
    for(int i=0;i<2;i++){float z=i==0?1.:-1.;vec3 a=vec3(.07,.15,.11*z)*s,b=vec3(.11,.29,.17*z)*s,e=vec3(.01,.43,.13*z)*s;   // horns
      rh=U(rh,vec2(sm(bn(h,vec4(a,.05*s),vec4(b,.036*s)),bn(h,vec4(b,.036*s),vec4(e,.0)),.02)*.85,47.));}}
  return U(r,rh);}
vec2 fx(vec3 p){vec2 r=vec2(1e3,0.);if(EB.w>.001&&!SH)r=vec2(length(p-EB.xyz)-EB.w,50.);
  float d=1e3;for(int i=0;i<24;i++){float w=DU[i].w;if(w>.002){vec3 q=p-DU[i].xyz;float a=float(i)*1.7;q.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xz;d=min(d,bx(q,vec3(w,w*.65,w*.85),w*.35));}}return U(r,vec2(d,31.));}
vec2 map(vec3 p){vec2 r=ground(p);r=U(r,fighter(p,0,0));r=U(r,fighter(p,16,1));r=U(r,fx(p));return r;}
vec3 nrm(vec3 p,float e){vec3 n=vec3(0);for(int i=0;i<4;i++){vec3 k=.5773*(2.*vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))-1.);n+=k*map(p+k*e).x;}return normalize(n);}
float shade(vec3 p){float t=.02;float o=1.;SH=true;for(int i=0;i<56;i++){float d=map(p+SUN*t).x;if(d<.0015){o=0.;break;}t+=clamp(d,.01,.6);if(t>14.)break;}SH=false;return o;}
float crack(vec2 q,float amt){float r=length(q);if(r>amt*2.2)return 0.;float a=atan(q.y,q.x);float w=ns(vec2(a*2.,r*3.))*.9;float k=abs(fract(a*7./6.2832+w*.35+r*.06)-.5);
  return (k<.035*(1.-r/(amt*2.2))+.006?1.:0.)+(r<amt*.35?.6:0.);}
vec4 col(vec3 p,float id,vec3 n){
  if(id<1.5){vec3 c;float r=length(p.xz);
    if(r<10.6){float ring=r/1.25,a=atan(p.z,p.x),seg=a*6.2832/(6.2832)*(floor(ring)*3.+6.)/6.2832;vec2 cell=vec2(floor(ring),floor(seg));
      float m=min(abs(fract(ring)-.5),abs(fract(seg)-.5)*max(r,1.)/(floor(ring)*3.+6.)*6.2832/1.25);
      c=mix(vec3(.62,.56,.52),vec3(.74,.68,.60),h1(cell))*(.92+.16*ns(p.xz*2.3));if(m>.47)c*=.55;if(abs(r-10.4)<.2)c=vec3(.52,.46,.44);
      if(abs(r-3.)<.06)c=mix(c,vec3(.86,.60,.30),.55);}                                                                           // gold inlay ring
    else{c=mix(vec3(.42,.46,.30),vec3(.52,.50,.36),ns(p.xz*.8))*(.85+.2*ns(p.xz*4.));}
    for(int i=0;i<2;i++){if(CR[i].w>.01){float k=crack(p.xz-CR[i].xz,CR[i].w);if(k>0.)c*=1.-.62*min(k,1.);}}
    return vec4(c,0);}
  if(id<3.5){float g=ns(p.xz*3.+p.y*5.)*.5+ns(vec2(atan(p.z-0.,p.x)*20.,p.y*2.))*.2;vec3 c=mix(vec3(.66,.60,.55),vec3(.78,.72,.64),g);if(p.y<.37)c*=.82;return vec4(c,0);}
  if(abs(id-31.)<.5)return vec4(.55,.50,.46,0);
  if(id>49.5)return vec4(1,.95,1.,1);
  bool rv=id>39.5;int o=rv?16:0,ci=rv?1:0;float l=rv?id-30.:id;vec3 bl=frm(p,J[o+1].xyz,bF[ci],bU[ci]);
  if(l<10.5){vec3 c=rv?vec3(.21,.17,.30):vec3(.16,.23,.42);float leg=bl.y<-.27*SC[ci]?1.:0.;
    if(!rv){if(leg>.5)c=vec3(.22,.22,.28);if(abs(bl.y+.26)<.04)c=vec3(.97,.52,.16);                                                     // belt
      if(bl.x>.05&&abs(abs(bl.z)-(.02+.45*max(0.,.06-bl.y)))<.025&&bl.y>-.25)c=vec3(.95,.93,.88);}                                       // V lapels
    else{if(leg>.5)c=vec3(.15,.12,.20);if(abs(bl.y+.29)<.035||(bl.x>.08&&abs(bl.z)<.02&&bl.y>-.27))c=vec3(.78,.14,.18);}               // crimson trim
    return vec4(c,0);}
  if(l<12.5)return vec4(rv?vec3(.30,.25,.38):vec3(.97,.52,.16),0);
  if(l<15.5){vec3 h=frm(p,J[o+3].xyz,hF[ci],hU[ci])/SC[ci];vec3 c=rv?vec3(.80,.78,.90):vec3(.99,.84,.70);vec3 m=vec3(h.x,h.y,abs(h.z));vec4 F=FA[ci];
    if(rv){vec2 e=(m.yz-vec2(.03,.072))/vec2(.017*F.y,.034);if(h.x>.1&&length(e)<1.)return vec4(1.,.25,.22,1);
      if(h.x>.14&&abs(m.y-(.062+(m.z-.04)*.75))<.010&&m.z>.03&&m.z<.115)return vec4(.25,.18,.30,1);
      vec2 q=vec2(m.z,h.y+.085);if(h.x>.13&&abs(q.y+1.4*q.x*q.x-.004)<.007&&q.x<.045)return vec4(.30,.10,.14,1);return vec4(c,0);}
    vec2 e=(m.yz-vec2(.035,.072))/vec2(.042*F.y,.026);float lid=1.-F.x*2.;
    if(h.x>.1&&length(e)<1.){if(e.x>lid)return vec4(c*.88,0);vec2 pu=e-vec2(-.05,.0);return length(pu*vec2(1.,1.25))<.62?(length(pu-vec2(.28,.22))<.22?vec4(1):vec4(.10,.08,.10,1)):vec4(1,1,1,1);}
    if(h.x>.15&&abs(m.y-.095-.04*(F.y-1.)-(F.z<-.5?(m.z-.075)*.55-.006:0.))<.009&&abs(m.z-.075)<.034)return vec4(.30,.18,.12,1);
    float my=-.085,mw=.05;vec2 q=vec2(m.z,h.y-my);
    if(h.x>.13){if(F.z<.5){if(abs(q.y-1.6*q.x*q.x*(F.z<-.5?-.6:1.))<.007&&q.x<mw)return vec4(.35,.14,.13,1);}
      else{if(length(vec2(q.x,q.y)/vec2(.024,.030*F.z))<1.)return vec4(.35,.12,.13,1);}}
    if(h.x>.11&&length(m.yz-vec2(-.035,.125))<.032)c=mix(c,vec3(1.,.62,.58),.55);return vec4(c,0);}
  if(rv&&l>15.5&&l<16.5)return vec4(.94,.94,.98,0);
  if(l<16.5)return vec4(.33,.20,.14,0);
  if(l<42.5)return vec4(.30,.24,.40,0);
  if(l<46.5)return vec4(.93,.93,.97,0);
  {vec3 h=frm(p,J[19].xyz,hF[1],hU[1])/SC[1];return vec4(h.y>.35?vec3(.30,.16,.20):vec3(.93,.88,.76),0);}}
vec3 sky(vec3 d){float y=d.y;vec3 c=mix(vec3(1.,.62,.36),vec3(.36,.30,.55),smoothstep(-.02,.45,y));c=mix(c,vec3(.16,.16,.36),smoothstep(.45,.95,y));
  float sd=dot(d,normalize(vec3(-.55,.10,-.72)));c+=vec3(1.,.55,.25)*pow(max(sd,0.),24.)*.7;if(sd>.9985)c=vec3(1.,.93,.75);
  float a=atan(d.x,-d.z);float cl=ns(vec2(a*3.,y*14.))*.6+ns(vec2(a*9.,y*30.))*.4;if(y>.08&&y<.42&&cl>.62+.5*abs(y-.22))c=mix(c,mix(vec3(1.,.70,.50),vec3(.62,.42,.62),smoothstep(.1,.4,y)),.85);
  float m1=.035+.05*ns(vec2(a*2.2,1.))+.02*ns(vec2(a*7.,2.)),m2=.012+.03*ns(vec2(a*3.7,5.))+.012*ns(vec2(a*13.,6.));
  if(y<m1)c=mix(vec3(.50,.40,.58),c,.25);if(y<m2)c=vec3(.33,.28,.44);return c;}
void main(){
  vec2 u=(gl_FragCoord.xy*2.-R)/R.y;vec3 f=normalize(cA-cP),r=normalize(cross(f,vec3(0,1,0))),up=cross(r,f);
  vec3 d=normalize(f+(u.x*r+u.y*up)*tan(radians(fov)*.5));RD=d;float t=.05;vec2 h=vec2(1,0);bool hit=false;
  for(int i=0;i<240;i++){h=map(cP+d*t);if(h.x<.0004*t){hit=true;break;}t+=h.x*.9;if(t>120.)break;}
  if(!hit&&t<110.&&h.x<.03)hit=true;
  if(!hit){o0=vec4(-d,120.);o1=vec4(sky(d),199.75);return;}
  vec3 p=cP+d*t;vec3 n=nrm(p,h.y>9.5?.0008:max(.0008,.0006*t));
  vec4 c=col(p,h.y,n);float lit=1.;
  if(h.y>49.5){float fr=pow(1.-max(dot(n,-d),0.),1.6);c=vec4(mix(vec3(1.,.96,1.),vec3(.70,.32,1.),fr),1);}
  if(c.a<.5){float nl=dot(n,SUN);lit=smoothstep(.06,.12,nl);if(lit>0.)lit*=shade(p+n*.006);}else lit=-1.;
  o0=vec4(n,t);o1=vec4(c.rgb,floor(h.y*2.+.5)+(lit<0.?.75:lit*.25));}`;
export const CP=`#version 300 es
precision highp float;uniform sampler2D A,B;uniform vec2 R;uniform float SS,TM;uniform vec4 AU;out vec4 o;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec4 a(ivec2 p){return texelFetch(A,clamp(p,ivec2(0),ivec2(R*SS)-1),0);}
float I(ivec2 p){return floor(texelFetch(B,clamp(p,ivec2(0),ivec2(R*SS)-1),0).a);}
void main(){vec3 s=vec3(0);int K=int(SS);
  for(int y=0;y<K;y++)for(int x=0;x<K;x++){ivec2 p=ivec2(gl_FragCoord.xy)*K+ivec2(x,y);vec4 c=a(p),b=texelFetch(B,p,0);float id=floor(b.a),l=fract(b.a);
    vec3 k=b.rgb;if(l<.7){float L=l*4.;vec3 sh=id<6.5?k*vec3(.42,.36,.52):k*vec3(.58,.50,.74);k=L<=1.?mix(sh,k*vec3(1.06,.98,.90),L):k;}
    float w=SS*clamp(2.0/c.w+.6,.9,2.)*(.85+.3*ns(vec2(p)/SS/26.));float e=0.;bool sky=id==199.;
    for(int i=0;i<4;i++){float q=float(i)*.7854;ivec2 v=ivec2(round(vec2(cos(q),sin(q))*w));vec4 m=a(p+v),n=a(p-v);
      float dd=abs(m.w+n.w-2.*c.w)/c.w;float tk=mix(1.,3.5,smoothstep(3.,25.,c.w));e=max(e,smoothstep(.012*tk,.024*tk,dd));
      float i1=I(p+v),i2=I(p-v);if(i1!=id||i2!=id){bool ter=(id<2.5||id==199.)&&(i1<2.5||i1==199.)&&(i2<2.5||i2==199.);e=max(e,ter&&c.w>12.?.35:1.);}
      float nn=min(dot(m.xyz,n.xyz),min(dot(c.xyz,m.xyz),dot(c.xyz,n.xyz)));e=max(e,id<2.5?smoothstep(.30,.05,nn)*.7:smoothstep(.62,.45,nn));}
    if(sky||id==100.)e=0.;s+=mix(k,vec3(.07,.05,.09),e*.92);}
  s/=float(K*K);vec2 g=gl_FragCoord.xy;
  // ki aura: flame glow just outside a fighter's silhouette (found from the id buffer), rising and flickering
  for(int c=0;c<2;c++){float amt=c==0?AU.x:AU.y,Rp=(c==0?AU.z:AU.w)*SS;if(amt<.01)continue;float lo=c==0?20.:80.,hi=c==0?33.5:95.5;
    ivec2 p0=ivec2(g)*K;float id0=I(p0);bool on=id0>=lo&&id0<=hi;float md=1e3;
    if(!on){for(int i=0;i<16;i++){float q=float(i)*.3927;vec2 dv=vec2(cos(q),sin(q));for(int j=1;j<=3;j++){float r=Rp*float(j)/3.;vec2 off=dv*r*vec2(1.,dv.y<0.?1.9:.8);float ii=I(p0+ivec2(off));if(ii>=lo&&ii<=hi){md=min(md,r);break;}}}}
    vec3 hot=c==0?vec3(1.,.55,.12):vec3(.62,.25,1.),core=c==0?vec3(1.,.95,.62):vec3(1.,.82,1.);
    float rr=Rp/SS;float n=ns(vec2(g.x/(rr*.22),g.y/(rr*.40)-TM*5.5))*.65+ns(vec2(g.x/(rr*.09),g.y/(rr*.16)-TM*9.))*.35;
    if(on)s+=hot*.10*amt;else if(md<1e3){float k=1.-md/Rp;float a=smoothstep(.15,.55,k*1.25-n*.55+.15);s=mix(s,s+mix(hot,core,smoothstep(.55,.9,k)),a*amt*.75);}}
s*=.985+.03*ns(g/2.2);vec2 v=g/R-.5;s*=1.-.30*dot(v,v);o=vec4(pow(s,vec3(.98)),1);}`;
