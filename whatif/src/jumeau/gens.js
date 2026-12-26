// Grown-up people with real heads: skull, brow, nose, lips, ears; hair in locks; eyes and mouth drawn on the skin.
import {THREE,hex,Actor,U} from '../engine.js';
import {add,sub,mul,norm,cross,dot,len,mix,mixv,clamp,ss,rng,cap,ell,box,field} from '../geo.js';
import {Skeleton} from '../body.js'; import {PD} from './dims.js'; import {piece,top,legs,hands,arm,n3} from './corps.js';
const H=hex,PI=Math.PI;
export const FH=.125;// half the width of the drawn face, in metres
const two=f=>[-1,1].flatMap(f);
const HC=sk=>add(sk.o.head,[0,.090,.012]);// between the eyes, inside the head
// ---------------------------------------------------------------- the head
const smax=(a,b,k)=>{const q=Math.max(k-Math.abs(a-b),0)/k;return Math.max(a,b)+q*q*k*.25};
export function tete(A,sk,v){const c=HC(sk),t=(x,y,z)=>add(c,[x,y,z]),w=v.w||1,j=v.jaw||1,cl=v.chin||1,nl=v.nose||1,fem=v.fem?1:0,SK=H(v.skin),L=v.long||1;
  const pr=[ell('head',t(0,.040,-.014),[.0765*w,.086,.098]),ell('head',t(0,.046,.026),[.066*w,.056,.056]),ell('head',t(0,-.022,.022),[(fem?.0595:.0635)*w,.070,.058]),...two(s=>[ell('head',t(s*.042*w,-.020,.040),[.024,.021,.032]),ell('head',t(s*(fem?.034:.041)*w*j,-.064*L,-.002),[(fem?.016:.018)*j,.028,.032]),cap('head',t(s*.012,.028,.079),t(s*.044*w,.027,.063),.0095-.0015*fem,.0095)]),
    ell('head',t(0,-.072*L,.020),[(fem?.042:.050)*w*j,.034,.058]),ell('head',t(0,-.100*L,.0575),[.024*cl,.0165,.0185]),
    ell('head',t(0,-.0610*L,.0750),[.0265,.0066,.0088]),ell('head',t(0,-.0712*L,.0730),[.0235,.0076,.0090])];
  const nw=(fem?.84:1)*(v.nw||1),nf=field([cap('h',t(0,.018,.0785),t(0,-.010,.0900),.0066,.0082),cap('h',t(0,-.010,.0900),t(0,-.0345*nl,.1035),.0082,.0082),ell('h',t(0,-.0375*nl,.1050),[.0092*nw,.0078,.0088]),cap('h',t(0,-.0415*nl,.1030),t(0,-.0465*nl,.0890),.0034,.0036),ell('h',t(0,-.0405*nl,.0880),[.0150*nw,.0062,.0095]),...two(s=>[ell('h',t(s*.0122*nw,-.0400*nl,.0930),[.0056,.0066,.0090])])],.0042),smin=(a,b,k)=>{const q=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-q*q*k*.25};
  const eye=(x,y,z)=>{const X=Math.abs(x-c[0]),Y=y-c[1],Z=z-c[2],a=(X-.0315*w)/.0215,b=(Y-.004)/.0135,d=(Z-.096)/.0225;return(Math.sqrt(a*a+b*b+d*d)-1)*.0145};
  piece(A,pr,{k:.0085,cell:.0029,wk:.03,color:()=>SK,cut:(x,y,z,d)=>{d=smax(d,-eye(x,y,z),.010);return z>c[2]+.055&&Math.abs(x-c[0])<.034?smin(d,nf(x,y,z),.0150):d}},{pat:24,lw:.0034,thin:(x,y,z)=>{const X=Math.abs(x-c[0]),Y=y-c[1],Z=z-c[2];return Z>.066&&X<.030&&Y>-.052&&Y<.034?.22:1},cell:v.cell,off:c,cr:0,nor:(p,n)=>{const q=sub(p,c),e=norm([q[0]/.0052,(q[1]+.005)/.0135,(q[2]+.010)/.0088]),nose=clamp(1.5*Math.exp(-Math.pow(q[0]/.019,2)-Math.pow((q[1]+.026)/.027,2)))*ss(.070,.084,q[2]),low=ss(-.085,-.115,q[1]);return norm(mixv(e,n,clamp((fem?.30:.40)+.60*nose+.30*low)))}});
  // ears
  for(const s of[-1,1])piece(A,[ell('head',t(s*.0745*w,-.004,-.014),[.0080,.026,.0160]),ell('head',t(s*.0790*w,.005,-.018),[.0065,.018,.0115]),ell('head',t(s*.0755*w,-.023,-.007),[.0060,.009,.008])],{k:.004,cell:.0036,color:()=>SK},{pat:25,lw:.0042,line:(x,y,z)=>{const Y=(y-c[1]-.004)/.0165,Z=(z-c[2]+.013)/.0095,r=Math.hypot(Y,Z);return Math.abs(r-.85)<.17&&s*(x-c[0])>.079*w&&Z<.7?1:0}});
  // neck
  const nr=(v.neck||1)*(fem?.0375:.053),D=sk.D,ch=[cap('neck',[0,D.neckY-.06,-.012],[0,D.headY+.012,-.010],nr*1.05,nr),ell('chest',[0,D.neckY-.045,-.004],[.098,.050,.058]),...two(s=>[cap('neck',[s*nr*.98,D.headY-.005,-.022],[s*.013,D.neckY-.032,.040],.0125,.0085),cap('chest',[s*.018,D.neckY-.038,.046],[s*.12,D.neckY-.028,.022],.0085,.0085)])];
  piece(A,ch,{k:.009,cell:.0056,wk:.03,color:()=>SK},{pat:25,lw:.0048,ca:26,cb:40})}
// ---------------------------------------------------------------- hair
const R0=[.0765,.086,.098],SC=(c,w,a,e,h=1.05)=>add(c,[Math.sin(a)*Math.cos(e)*R0[0]*w*h,.040+Math.sin(e)*R0[1]*h,-.014+Math.cos(a)*Math.cos(e)*R0[2]*h]);
// how low the hair grows at the angle a round the head
const HL=(a,f=0)=>{a=Math.abs(a);const K=[[0,.52],[.45,.55],[.80,.40],[1.05,.12],[1.28,f?-.06:-.22],[1.52,f?.02:-.12],[1.75,-.10],[2.2,-.55],[PI,-.72]];for(let i=1;i<K.length;i++)if(a<=K[i][0])return mix(K[i-1][1],K[i][1],(a-K[i-1][0])/(K[i][0]-K[i-1][0]));return-.72};
const chain=(P,r)=>P.slice(1).map((p,i)=>cap('head',P[i],p,r((i)/(P.length-1)),r((i+1)/(P.length-1))));
const base=(A,sk,v,h=1.022,low=0)=>{const c=HC(sk),w=v.w||1,C=H(v.hc);piece(A,[ell('head',add(c,[0,.040,-.014]),R0.map((q,i)=>q*h*(i?1:w)))],{k:0,cell:.0044,color:()=>C,cut:(x,y,z,d)=>{const X=(x-c[0])/w/R0[0],Y=(y-c[1]-.040)/R0[1],Z=(z-c[2]+.014)/R0[2],a=Math.atan2(X,Z),e=Math.atan2(Y,Math.hypot(X,Z));return Math.max(d,(HL(a,v.fem)+low-e)*.08)}},{pat:27,lw:.004,off:c,cr:0})};
export const CHEV={
  // cropped very short
  ras:(A,sk,v)=>{const c=HC(sk),r=rng(2),C=H(v.hc),w=v.w||1,pr=[];base(A,sk,v,1.052);for(let i=0;i<46;i++){const a=(r()-.5)*2.3,e=mix(HL(a)+.03,1.35,Math.pow(r(),1.3)),p=SC(c,w,a,e,1.03),q=SC(c,w,a*.96,e+.05,1.095);pr.push(cap('head',p,q,.013,.0055))}piece(A,pr,{k:.004,cell:.0044,color:()=>C},{pat:27,lw:.0046,ca:60,cb:80,off:c})},
  // tousled: thick locks thrown forward and to one side
  meche:(A,sk,v)=>{const c=HC(sk),w=v.w||1,r=rng(v.seed||12),C=H(v.hc),C2=H(v.hc2||v.hc),pr=[];base(A,sk,v);const put=(a0,e0,a1,e1,lift,rad,tip)=>{const P=[];let da=a1-a0;if(da<-PI)da+=2*PI;if(da>PI)da-=2*PI;for(let k=0;k<=5;k++){const t=k/5;P.push(SC(c,w,a0+da*t,mix(e0,e1,t),1.045+lift*Math.sin(PI*Math.min(1,.06+t*.86))+tip*t*t))}pr.push(...chain(P,t=>mix(rad,.0022,t*t)))};
    // the crown lies close; the sides are short
    for(let i=0;i<64;i++){const a1=-PI+2*PI*(i+.8*r())/64,q=Math.abs(a1);if(q<.62)continue;const e1=HL(a1)+.02+.10*r(),sd=ss(1.0,1.5,q);put(a1+.25*(r()-.5),mix(1.15,.95,r()),a1+.18,e1,.055*(1-sd*.55)+.03*r(),.0100*(.8+.5*r()),.012)}
    for(let i=0;i<26;i++){const a=-PI+2*PI*r();put(a,1.45,a+.5+.5*r(),.62+.25*r(),.06+.03*r(),.0125*(.8+.4*r()),.01)}
    // the front goes up, over, and falls to one side; a few locks escape
    for(let i=0;i<34;i++){const u=(i+.6*r())/34,a0=mix(.72,-.62,u),a1=a0-.42-.30*r(),up=.16+.05*Math.sin(u*PI)+.05*r();put(a0+.12,1.12+.15*r(),a1,mix(.50,.36,r())-(u>.8?.22:0),up,.0122*(.75+.5*r()),.055+.03*r())}
    for(const[a0,a1,e1]of[[.30,-.02,.24],[.18,-.20,.17],[-.05,-.42,.22],[.45,.16,.34],[-.25,-.66,.12]])put(a0,.98,a1,e1,.17,.0078,.05);
    piece(A,pr,{k:.0022,cell:.0038,color:(x,y,z)=>n3((x-c[0])*70,y*30,z*60)>.70?C2:C},{pat:27,lw:.0044,ca:44,cb:60,off:c})},
  // pulled back and tied; tail = a plait or a knot
  attache:(A,sk,v)=>{const c=HC(sk),w=v.w||1,r=rng(v.seed||7),C=H(v.hc),C2=v.hc2?H(v.hc2):C,pr=[],tie=add(c,v.knot?[0,.070,-.122]:[0,.078,-.118]);base(A,sk,v,1.022);
    for(let i=0;i<54;i++){let a1=-PI+2*PI*(i+.6*r())/54;const e1=HL(a1,1)+.01,P=[],lf=.03*r();for(let k=0;k<=5;k++){const t=k/5,s0=SC(c,1,a1,e1,1),u=norm(sub(s0,add(c,[0,.040,-.014]))),v1=norm(sub(tie,add(c,[0,.040,-.014])));let q=norm(mixv(u,v1,t));const top_=Math.sin(PI*t)*(.075+lf*2.2);q=norm(add(q,[0,Math.sin(PI*t)*.18*(Math.abs(a1)<1.3?1:0),0]));P.push(add(add(c,[0,.040,-.014]),[q[0]*R0[0]*w*(1.055+top_),q[1]*R0[1]*(1.055+top_),q[2]*R0[2]*(1.055+top_)]))}P[5]=mixv(P[5],tie,.55);pr.push(...chain(P,t=>.0082+.0065*Math.sin(PI*Math.min(1,t+.15))))}
    if(v.knot){const o=add(tie,[0,.014,-.030]);for(let i=0;i<15;i++){const a=i/15*2*PI,P=[];for(let k=0;k<=5;k++){const t=k/5,b=a+t*2.1,R=.046*Math.sin(.35+t*2.2);P.push(add(o,[Math.cos(b)*R,Math.sin(b)*R,-.024+.050*Math.cos(.35+t*2.2)*-1+.012]))}pr.push(...chain(P,t=>.0125-.003*t))}}
    else{const D=[[0,.0,0],[0,.004,-.045],[.004,-.045,-.078],[.010,-.115,-.080],[.016,-.190,-.064],[.020,-.262,-.052],[.020,-.318,-.060]].map(p=>add(tie,p));for(let i=0;i<8;i++){const a=i/8*2*PI;pr.push(...chain(D.map((p,k)=>add(p,mul([Math.cos(a+k*.35),0,Math.sin(a+k*.35)],[.012,.022,.030,.032,.027,.018,.006][k]))),t=>.016*(1-.55*t)))}}
    piece(A,pr,{k:.0030,cell:.0042,color:(x,y,z)=>v.hc2&&n3((x-c[0])*60,y*14,z*30)>.70?C2:C},{pat:27,lw:.0048,ca:46,cb:60,off:c});
    // loose locks round the face
    const lo=[];for(const[s,a,l]of v.meches||[[1,1.12,.085],[-1,1.16,.075]]){const p=SC(c,w,s*a,HL(a,1)+.03,1.06);lo.push(...chain([p,add(p,[s*.012,-.012,.014]),add(p,[s*.018,-.045*l/.1,.010]),add(p,[s*.010,-.080*l/.1,.004]),add(p,[s*.016,-1.05*l,.002])],t=>.0046*(1-t*.80)))}for(let i=0;i<(v.frange||0);i++){const u=i/(v.frange-1),a0=.34+.05*Math.sin(i*2.1),a1=mix(.55,-1.12,u),e1=mix(.10,.26,Math.sin(PI*Math.min(1,u*1.1)))-(u>.8?.30:0),P=[];for(let k=0;k<=5;k++){const t=k/5;P.push(SC(c,w,mix(a0,a1,Math.pow(t,.85)),mix(.80,e1,t*t*.6+t*.4),1.09+.07*Math.sin(PI*Math.min(1,t*1.15))))}lo.push(...chain(P,t=>.0105*(1-.78*t*t)))}piece(A,lo,{k:.0025,cell:.0034,color:()=>C},{pat:27,lw:.0040,ca:80,cb:80,off:c});
    if(!v.knot)piece(A,[...Array(10)].map((_,i)=>{const a=i/10*2*PI,b=(i+1)/10*2*PI,p=q=>add(tie,[Math.cos(q)*.020,Math.sin(q)*.018,-.012]);return cap('head',p(a),p(b),.0085)}),{cell:.0042,color:()=>H(v.tie||'#e8553f')},{lw:.0042})}};
// a short beard and a moustache; g = grey in it
export function barbeP(A,sk,v){const c=HC(sk),w=v.w||1,r=rng(9),C=H(v.bc),C2=H(v.bc2||v.bc),pr=[],L=v.long||1;for(let i=0;i<34;i++){const u=i/33*2-1,s=Math.sign(u),k=Math.abs(u),x=s*.0725*w*Math.pow(k,.72),y=mix(-.105*L,-.018,Math.pow(k,2.0)),z=mix(.066,-.006,Math.pow(k,1.7)),p=add(c,[x,y+.020*(1-k),z+.004]);for(let j=0;j<2;j++){const q=add(p,[x*.05,-.014*j-.004,.004*j-.002]);pr.push(cap('head',q,add(q,[x*.06,-.020-.014*(1-k)-.006*r(),.006*(1-k)-.001]),.0115,.0045))}}
  for(const s of[-1,1])for(let j=0;j<5;j++)pr.push(cap('head',add(c,[s*(.002+.006*j),-.0475*L-.0010*j,.0985-.0018*j]),add(c,[s*(.015+.0078*j),-.0565*L-.0026*j,.0945-.0040*j]),.0062,.0030));
  piece(A,pr,{k:.0026,cell:.0038,wk:.03,color:(x,y,z)=>n3((x-c[0])*70,y*24,z*40)>.60?C2:C},{pat:27,lw:.0042,ca:50,cb:70,off:c})}
// ---------------------------------------------------------------- whole people
const PF={...PD,shX:.158,hipX:.086};
export function gens(v){const D={...(v.fem?PF:PD),...(v.D||{})},sk=new Skeleton(D),A=new Actor(sk);tete(A,sk,v);CHEV[v.hair](A,sk,v);if(v.bc)barbeP(A,sk,v);const SK=H(v.skin);hands(A,sk,SK);
  const bust=v.fem?two(s=>[ell('chest',[s*.066,D.shY-.150,.066],[.060,.058,.050])]):[ell('chest',[0,D.shY-.11,.045],[.135,.07,.06])];
  v.habit(A,sk,D,bust,SK);if(v.bas)legs(A,sk,{cell:.009,...v.bas});A.kind='p';return A}
export const HABITS={
  // sailor's jersey, sleeves pushed up
  mariniere:(A,sk,D,b,SK)=>{const N=H('#2c3c60');top(A,sk,{col:'#e9e2d4',more:b,belly:.020,neck:.010,nr:.080,vee:.20,sl:D.ua+.10,loose:.006,color:(x,y,z,t,C)=>{if(t>D.ua+.082)return mul(C,.9);const q=t>=0?t:y+.035*Math.max(0,z)*0;return((q/.034)%1+1)%1<.40&&(t>=0?t>.03:y<D.shY-.045)?N:C}});avant(A,sk,SK,.55)},
  // cardigan open on a cream blouse, apron
  gilet:(A,sk,D,b,SK)=>{const G=H('#6f8d80'),CR=H('#ece2d0');top(A,sk,{col:'#6f8d80',more:b,waist:.90,hips:1.12,neck:.022,fold:.0055,nr:.082,vee:.75,loose:.007,sl:D.ua+.13,hem:D.hipY-.10,color:(x,y,z,t,C)=>{if(t>D.ua+.112)return mul(C,.8);if(t<0&&z>.02&&Math.abs(x)<.030+.10*Math.max(0,y-D.waistY-.05))return CR;return C},line:(x,y,z)=>z>.02&&Math.abs(Math.abs(x)-(.030+.10*Math.max(0,y-D.waistY-.05)))<.0042?1:0});avant(A,sk,SK,.62);
    piece(A,[ell('pelvis',[0,D.hipY+.02,0],[D.shX*.98,.13,D.shX*.70]),cap('pelvis',[0,D.hipY-.05,.01],[0,D.hipY-.36,.02],D.shX*.88,D.shX*1.02),ell('chest',[0,D.waistY+.02,0],[D.shX*.80,.10,D.shX*.62])],{k:.03,grow:.024,cell:.0085,wk:.04,color:(x,y,z)=>y>D.waistY+.012&&y<D.waistY+.05?H('#cfc2aa'):CR,cut:(x,y,z,d)=>{if(d<.03)d-=.006*Math.sin(Math.atan2(x,z)*11+n3(x*8,y*5,z*8)*4)*ss(D.waistY,D.hipY-.2,y);return Math.max(d,y-(D.waistY+.05),D.hipY-.34-y,y>D.waistY+.004?-1:-z-.02+Math.abs(x)*.2)}},{lw:.005,ca:20,cb:40,line:(x,y,z)=>Math.abs(y-D.waistY-.010)<.002?1:0})},
  // wide yellow jersey with a rolled collar
  pull:(A,sk,D,b)=>{top(A,sk,{col:'#cf9f52',more:b,waist:1.0,neck:0,loose:.011,fold:.0085,hem:D.hipY-.06,nr:.075,color:(x,y,z,t,C)=>t>D.ua+D.fa-.055||(t<0&&y<D.hipY-.018)?mul(C,.84):C,line:(x,y,z)=>0});col(A,sk,'#cf9f52',.034,1.18)},
  // dark coat over a high collar; nobody at this table takes his coat off but he
  manteau:(A,sk,D,b)=>{const K=H('#343b58');top(A,sk,{col:'#343b58',more:b,waist:1.1,neck:.024,vee:.85,nr:.092,loose:.008,fold:.007,hem:D.hipY-.32,skirt:1.12,line:(x,y,z)=>z>.02&&(Math.abs(x-.006)<.0036&&y<D.shY-.12||Math.abs(Math.abs(x)-.052)<.007&&Math.abs(((y*9)%1+1)%1-.5)<.055&&y<D.shY-.13&&y>D.hipY-.1)?1:0});col(A,sk,'#7d8096',.062,1.0);
    const pr=[];for(const s of[-1,1])pr.push(box('chest',[s*.070,D.shY-.025,.088],[.026,.070,.0075],.007,rot(s*-.42,-.36,s*.34)),box('chest',[s*.082,D.neckY-.008,.024],[.012,.034,.050],.009,rot(s*-.30,0,s*.45)));pr.push(box('chest',[0,D.neckY+.002,-.082],[.062,.032,.010],.009,rot(0,.25,0)));piece(A,pr,{k:.012,grow:.006,cell:.0058,wk:.03,color:()=>mul(K,.82)},{lw:.005,ca:30,cb:50})}};
const rot=(y,x,z)=>{const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(x,y,z,'YXZ')).elements;return[[m[0],m[1],m[2]],[m[4],m[5],m[6]],[m[8],m[9],m[10]]]};
// bare forearms out of a pushed-up sleeve
function avant(A,sk,SK,f){const D=sk.D;for(const s of['L','R'])piece(A,arm(sk,s,.62+f*.5).slice(4),{k:.0085,cell:.0055,wk:.02,color:()=>SK},{pat:25,lw:.0048,ca:26,cb:42})}
function col(A,sk,c,h,r){const D=sk.D,C=H(c),pr=[];for(let j=0;j<2;j++)for(let i=0;i<18;i++){const a=i/18*2*PI,b=(i+1)/18*2*PI,p=q=>[Math.sin(q)*(.060-.004*j)*r,D.neckY-.012+h*(.25+.55*j)-.012*Math.cos(q),Math.cos(q)*(.057-.004*j)*r-.010];pr.push(cap(j?'neck':'chest',p(a),p(b),h*.42+.004))}piece(A,pr,{k:.006,cell:.0052,wk:.03,color:()=>C,cut:(x,y,z,d)=>d-.0016*Math.sin(Math.atan2(x,z)*46)},{lw:.0048,ca:40,cb:60})}
// ---------------------------------------------------------------- the drawn face. One cell each in a wide texture, 1 unit = FH
export const VN=4,VC=1024;let ctx=null,tex=null;const key=[];
export function faceTex(){const c=document.createElement('canvas');c.width=VC*VN;c.height=VC;ctx=c.getContext('2d');tex=new THREE.CanvasTexture(c);tex.colorSpace='';tex.anisotropy=8;tex.premultiplyAlpha=true;tex.minFilter=THREE.LinearMipmapLinearFilter;U.uFaceR.value=tex;U.uFaceRN.value=VN}
// lid 0 open .. 1 shut, m half width of the mouth, bend up at the corners, in/up brows, ly looks up
export const MINE={calme:{lid:.24,m:.185,bend:.004},doux:{lid:.34,m:.195,bend:.026,up:.010,in:.018},parle:{lid:.26,m:.165,open:.03},rire:{lid:.80,hap:1,m:.225,open:.115,up:.03,rides:1},rire2:{lid:.52,hap:.6,m:.215,open:.080,up:.022,rides:1},sourire:{lid:.36,m:.220,bend:.036,up:.012,rides:.6},dents:{lid:.44,hap:.4,m:.215,open:.045,up:.018,rides:.7},dur:{lid:.38,in:-.034,up:-.020,m:.175,bend:-.010},doute:{lid:.32,in:-.02,up:-.004,m:.170,bend:-.006,tilt:.02},choc:{lid:-.10,in:.024,up:.052,m:.125,open:.052},grave:{lid:.30,in:.020,up:-.004,m:.178,bend:-.012},froid:{lid:.42,in:-.020,up:-.012,m:.215,bend:.030,rides:.3},effort:{lid:.46,in:-.040,up:-.026,m:.180,open:.022},clin:{lid:.26,clin:1,m:.215,bend:.034,up:.018,rides:.5}};
const rad=(c,x,y,rx,ry,col,a)=>{c.save();c.translate(x,y);c.scale(rx,ry);const q=c.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,`rgba(${col},${a})`);q.addColorStop(.55,`rgba(${col},${a*.55})`);q.addColorStop(1,`rgba(${col},0)`);c.fillStyle=q;c.beginPath();c.arc(0,0,1,0,7);c.fill();c.restore()};
const mixF=(a,b,t)=>{const o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)]))o[k]=mix(a[k]||0,b[k]||0,t);return o};
export function visage(n,v,e,x={}){if(!ctx)return;if(typeof e==='string')e=MINE[e];if(Array.isArray(e))e=mixF(MINE[e[0]],MINE[e[1]],clamp(e[2]));e={...e,...x};const id=v.cell,k=JSON.stringify(e);if(key[id]===k)return;key[id]=k;const c=ctx,h=VC/2,w=v.w||1,F=v.fem?1:0,L=v.long||1,INK='#1c1220',lx=e.lx||0,ly=e.ly||0;
  c.setTransform(1,0,0,1,0,0);c.clearRect(id*VC,0,VC,VC);c.save();c.beginPath();c.rect(id*VC,0,VC,VC);c.clip();c.setTransform(h,0,0,-h,id*VC+h,h);c.lineCap=c.lineJoin='round';c.fillStyle=c.strokeStyle=INK;
  const sk=(a)=>{c.strokeStyle=`rgba(${v.line||'112,52,48'},${a})`},qd=(a,b,d)=>{c.beginPath();c.moveTo(...a);c.quadraticCurveTo(...b,...d);c.stroke()};
  const EX=.252*w,EY=.030,LN=v.line||'112,52,48',RG=v.rouge||'196,84,72',M0=(e.m||.18);
  // painted flesh: warm cheeks, nose and ears of the light; hollows of the sockets, the temples, under the lip
  for(const s of[-1,1]){rad(c,s*.33,-.16,.22,.17,RG,F?.20:.15);rad(c,s*.125,.040,.085,.14,LN,F?.16:.24);rad(c,s*.46*w,.06,.10,.22,LN,.12);rad(c,s*.40,-.36,.17,.20,LN,(v.age||0)*.10+.05);rad(c,s*(M0+.035),-.52*L,.05,.055,LN,.17)}rad(c,0,-.29,.13,.075,RG,.17);rad(c,0,-.655*L,.13,.040,LN,.20);rad(c,0,.30,.34,.13,'255,240,214',.13);rad(c,-.010,-.12,.022,.17,'255,244,226',.26);rad(c,-.010,-.285*(v.nose||1),.026,.022,'255,248,236',.36);rad(c,0,-.76*L,.09,.05,'255,236,214',.12);
  if(v.taches){const q=rng(77);c.fillStyle=`rgba(${RG},.42)`;for(let i=0;i<54;i++){const x=(q()-.5)*.86,y=-.06-.17*q()+.05*Math.abs(x);c.beginPath();c.arc(x,y,.0035+.0045*q(),0,7);c.fill()}}
  for(const s of[-1,1]){const lid=clamp(Math.max(e.lid||0,e.blink||0,s>0?(e.clin||0):0),-.2,1),X=q=>s*(EX+q),hw=.116,ih=.058*(v.eyeH||1),I=[X(-hw),EY-.016],O=[X(hw),EY+.010+.012*F],tp=EY+ih*(1.75-2.05*lid)+(e.hap?.018:0),bt=EY-ih*(1.05-(e.hap||0)*.75);
    // soft shade of the socket
    c.fillStyle=`rgba(${v.line||'112,52,48'},.13)`;c.beginPath();c.moveTo(X(-hw-.03),EY+.02);c.quadraticCurveTo(X(-.02),EY+.15,X(hw+.04),EY+.05);c.quadraticCurveTo(X(.02),EY+.04,X(-hw-.03),EY+.02);c.fill();
    if(lid>.9||e.hap>.85){c.strokeStyle=INK;c.lineWidth=.026;const b=e.hap>.85?.070:-.040;qd([I[0],I[1]+.004],[X(0),EY+b],[O[0],O[1]-.004]);if(F){c.lineWidth=.016;qd([O[0],O[1]],[X(hw+.02),O[1]+.004],[X(hw+.045),O[1]+.030])}}
    else{const sh=()=>{c.beginPath();c.moveTo(...I);c.quadraticCurveTo(X(-.030),tp+.012,X(.030),tp-.004);c.quadraticCurveTo(X(hw*.80),mix(tp,O[1],.35),...O);c.quadraticCurveTo(X(.02),bt,...I);c.closePath()};
      c.save();sh();c.clip();c.fillStyle='#eee6e2';c.fillRect(-1,-1,2,2);rad(c,X(-hw),EY-.01,.055,.05,'205,110,104',.55);rad(c,X(hw),EY+.01,.05,.06,'150,110,120',.35);const ix=X(0)+lx*.060,iy=EY+.003+ly*.045,R=.0585;
      {const q=c.createRadialGradient(ix,iy-R*.25,R*.1,ix,iy,R);q.addColorStop(0,v.iris2||'#b9c9b0');q.addColorStop(.55,v.iris||'#5b7f8f');q.addColorStop(1,'#1f2a34');c.fillStyle=q;c.beginPath();c.arc(ix,iy,R,0,7);c.fill()}
      c.lineWidth=.0022;for(let i=0;i<44;i++){const a=i/44*6.283+.05*Math.sin(i*7),r0=R*(.42+.10*Math.sin(i*5.3)),r1=R*(.84+.08*Math.sin(i*3.1));c.strokeStyle=i%2?'rgba(255,250,225,.30)':'rgba(20,24,34,.32)';c.beginPath();c.moveTo(ix+Math.cos(a)*r0,iy+Math.sin(a)*r0);c.lineTo(ix+Math.cos(a)*r1,iy+Math.sin(a)*r1);c.stroke()}
      c.strokeStyle='rgba(22,20,34,.85)';c.lineWidth=.0072;c.beginPath();c.arc(ix,iy,R-.003,0,7);c.stroke();c.fillStyle='#120c16';c.beginPath();c.arc(ix,iy,(e.pup||1)*.0235,0,7);c.fill();c.fillStyle='rgba(16,10,26,.38)';c.beginPath();c.ellipse(ix,iy+R*.78,R*1.15,R*.62,0,0,7);c.fill();c.fillStyle='rgba(255,255,255,.96)';c.beginPath();c.arc(ix-.021,iy+.020-.024*Math.max(0,lid),.0118,0,7);c.fill();c.fillStyle='rgba(255,255,255,.40)';c.beginPath();c.arc(ix+.022,iy-.024,.0062,0,7);c.fill();c.fillStyle='rgba(60,30,60,.26)';c.beginPath();c.moveTo(I[0],I[1]);c.quadraticCurveTo(X(0),tp+.02,O[0],O[1]);c.quadraticCurveTo(X(0),tp-.030,I[0],I[1]);c.fill();c.restore();
      // upper lid, thicker outside; lower lid, thin
      c.fillStyle=INK;c.beginPath();c.moveTo(...I);c.quadraticCurveTo(X(-.030),tp+.012,X(.030),tp-.004);c.quadraticCurveTo(X(hw*.80),mix(tp,O[1],.35),O[0]+s*.012,O[1]-.002);c.quadraticCurveTo(X(hw*.80),mix(tp,O[1],.30)+.026+.006*F,X(.028),tp+.022+.004*F);c.quadraticCurveTo(X(-.034),tp+.030,...I);c.fill();
      if(F){c.strokeStyle=INK;c.lineWidth=.014;qd([O[0]-s*.004,O[1]],[X(hw+.018),O[1]+.004],[X(hw+.042),O[1]+.030]);c.lineWidth=.010;qd([X(hw*.72),mix(tp,O[1],.3)+.016],[X(hw*.9),tp+.03],[X(hw+.018),tp+.040])}
      sk(.75);c.lineWidth=.0095;c.beginPath();c.moveTo(X(-hw*.55),bt*.5+EY*.5-.010);c.quadraticCurveTo(X(.02),bt-.004,X(hw*.85),mix(bt,O[1],.55));c.stroke();
      sk(.70);c.lineWidth=.0095;qd([X(-hw*.70),tp+.030],[X(0),tp+.062],[X(hw*.95),tp+.018])}
    if(v.age){sk(.42*v.age);c.lineWidth=.0085;qd([X(-hw*.6),EY-.085],[X(.02),EY-.118],[X(hw*.75),EY-.070]);if(e.rides)for(let i=0;i<3;i++)qd([X(hw+.035),EY+.022-.028*i],[X(hw+.065),EY+.030-.034*i],[X(hw+.095),EY+.036-.045*i])}
    // brow, a shape with a thick start and a thin end
    const by=EY+.150+(e.up||0)+(e.tilt||0)*s,bi=e.in||0,bw=v.brow||.034;c.fillStyle=v.browC||v.hc||INK;c.beginPath();c.moveTo(s*(.105*w),by+bi-.010);c.quadraticCurveTo(X(.0),by+.030-bi*.1,X(hw+.045),by-.018-bi*.35);c.quadraticCurveTo(X(.01),by+.034+bw*1.0-bi*.1,s*(.100*w),by+bi+bw);c.closePath();c.globalAlpha=.72;c.fill();c.globalAlpha=1;c.save();c.strokeStyle=c.fillStyle;c.lineWidth=.0052;for(let i=0;i<30;i++){const t=i/29,x0=mix(.100*w,EX+hw+.035,t),y0=t<.5?mix(by+bi-.004,by+.026-bi*.1,t*2):mix(by+.026-bi*.1,by-.014-bi*.35,t*2-1),l=bw*(1.15-.55*t);if(v.cicatrice&&s>0&&t>.60&&t<.72)continue;c.beginPath();c.moveTo(s*x0,y0-.004);c.quadraticCurveTo(s*(x0+.010),y0+l*.6,s*(x0+.026+.012*t),y0+l*(1.05-.4*t));c.stroke()}c.restore();
    if(v.cicatrice&&s>0){c.strokeStyle='#e9b9a0';c.lineWidth=.0125;qd([X(.040),by+.085],[X(.052),by+.03],[X(.070),by-.030]);c.strokeStyle=`rgba(${LN},.55)`;c.lineWidth=.0045;qd([X(.048),by+.083],[X(.060),by+.03],[X(.078),by-.028])}
    // nostril, and the fold where the wing meets the cheek
    const nb=(v.nose||1),nx=(F?.84:1)*(v.nw||1);c.fillStyle='rgba(70,26,30,.80)';c.beginPath();c.ellipse(s*.052*nx,-.364*nb,.021,.0085,s*.42,0,7);c.fill();sk(.50);c.lineWidth=.0075;qd([s*.128*nx,-.292*nb],[s*.158*nx,-.330*nb],[s*.122*nx,-.366*nb]);
    if(v.age){sk(.16+.30*Math.max((v.age||0)*.7,e.rides||0));c.lineWidth=.0105;qd([s*.165,-.315],[s*(.215+.02*(e.rides||0)),-.330],[s*(.215+.03*(e.rides||0)),-.455*L])}
    if(F){c.fillStyle='rgba(226,104,96,.17)';c.beginPath();c.ellipse(s*.34,-.17,.105,.055,0,0,7);c.fill()}}
  // shade under the nose, the groove above the lip, one soft side of the bridge
  rad(c,0,-.395*(v.nose||1),.115,.040,LN,.42);rad(c,0,-.435*L,.022,.045,LN,.22);rad(c,.062,-.10,.030,.16,LN,.20);
  if(v.age){sk(.30*v.age);c.lineWidth=.009;qd([-.24,.40],[0,.425],[.24,.40]);qd([-.19,.465],[0,.485],[.19,.465])}
  // mouth
  const my=-.522*L,tk=e.talk||0,op=Math.max(e.open||0,tk*.075),m=(e.m||.18)*(1-.20*tk),b=e.bend||0,LP=v.lips||'#b9625c';
  if(op>.012){const u=my+.010+.35*op,dn=my-op*1.25;c.fillStyle=LP;c.beginPath();c.moveTo(-m-.012,my+b+.016);c.quadraticCurveTo(-m*.35,u+.034,0,u+.020);c.quadraticCurveTo(m*.35,u+.034,m+.012,my+b+.016);c.quadraticCurveTo(m*.62,dn-.044,0,dn-.050);c.quadraticCurveTo(-m*.62,dn-.044,-m-.012,my+b+.016);c.fill();
    const mp=()=>{c.beginPath();c.moveTo(-m,my+b+.012);c.quadraticCurveTo(0,u-.006,m,my+b+.012);c.quadraticCurveTo(m*.62,dn-.012,0,dn-.016);c.quadraticCurveTo(-m*.62,dn-.012,-m,my+b+.012);c.closePath()};c.fillStyle='#4a1620';mp();c.fill();c.save();mp();c.clip();c.fillStyle='#fbf5ee';c.fillRect(-.3,my+.012-Math.min(.040,op*.55),.6,.1);if(op>.05){c.fillStyle='#cf5f66';c.beginPath();c.ellipse(0,dn-.012,m*.55,op*.55,0,0,7);c.fill()}c.restore();c.strokeStyle=INK;c.lineWidth=.0125;mp();c.stroke()}
  else{c.fillStyle=LP;c.globalAlpha=F?.92:.52;c.beginPath();c.moveTo(-m*.92,my+b);c.quadraticCurveTo(-m*.34,my+.052-b*.2,0,my+.030);c.quadraticCurveTo(m*.34,my+.052-b*.2,m*.92,my+b);c.quadraticCurveTo(0,my-.098-b*.6,-m*.92,my+b);c.fill();c.globalAlpha=1;c.strokeStyle=INK;c.lineWidth=.0150;c.beginPath();c.moveTo(-m,my+b);c.quadraticCurveTo(-m*.4,my-b*.6,0,my-b*.5-.004);c.quadraticCurveTo(m*.4,my-b*.6,m,my+b);c.stroke();sk(.45);c.lineWidth=.009;qd([-m*.42,my-.072],[0,my-.086],[m*.42,my-.072])}
  if(b>.015||e.rides)for(const s of[-1,1]){sk(.6);c.lineWidth=.010;qd([s*(m+.010),my+b+.030],[s*(m+.030),my+b+.004],[s*(m+.016),my+b-.022])}
  sk(.30);c.lineWidth=.009;qd([-.045,my-.150],[0,my-.162],[.045,my-.150]);
  if(v.poil){const r=rng(5);c.fillStyle=v.poil;for(let i=0;i<900;i++){const a=(r()-.5)*2.5,q=.40+.34*r(),x=Math.sin(a)*q*.80,y=-.24-Math.cos(a)*q*.62;if(y>-.36&&Math.abs(x)<.20||Math.abs(x)<m*1.10&&Math.abs(y-my)<.055)continue;c.globalAlpha=.30;c.fillRect(x,y,.006,.014)}c.globalAlpha=1}
  c.restore();tex.needsUpdate=true}
