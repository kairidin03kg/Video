// Things and places of "Et si ton chien était un T-Rex ?": cars that fold, a lead, a paper cup, the Eiffel Tower (whole, broken, its top) and a narrow street that opens on a square.
import {THREE,hex,Batch,pair,toon,sdfGeo} from '../engine.js'; import {rng,mul,mix,mixv,add,sub,norm,cross,len,clamp,mesh,ell,cap} from '../geo.js';
import {I,G_,P,T,Bx,Cy,Sp,S,Tor,inst,grave,noSh,demi,façade,arbre,sol,prof} from '../camion/lieux.js';
const PI=Math.PI,H2=PI/2,H=hex;
// ---------------------------------------------------------------- cars in calm colours; the two halves can fold (g.a, g.b)
const auto=c=>()=>{const G=new THREE.Group();G.a=demi(1,c,.05);G.b=demi(-1,c,.05);G.add(G.a,G.b);return G};
export const autoB=auto('#6f8fa6'),autoV=auto('#7d9478'),autoR=auto('#a8605a'),autoC=auto('#c9bfae'),autoG=auto('#6a7080');
// ---------------------------------------------------------------- the lead: short pieces along a curve; the collar; the tag; the tongue (drawn in the rest pose of the beast, metres)
export const laisse=()=>{const B=new Batch();I(B,Cy(.030,.030,1.02,8),'#8a4038',T(0,0,0,0,H2),.012,26);return inst(B.geo(),40,toon,true)};
const M4=(c,x,y,z)=>new THREE.Matrix4().makeBasis(new THREE.Vector3(...x),new THREE.Vector3(...y),new THREE.Vector3(...z)).setPosition(...c);
export const COL={c:[0,4.36,2.86],a:.86,r:.60};// centre, slope of the axis, radius
export const collier=()=>{const B=new Batch(),{c,a,r}=COL,ax=[0,Math.cos(a),Math.sin(a)],up=[0,Math.sin(a),-Math.cos(a)],m=M4(c,[1,0,0],ax,cross([1,0,0],ax)),pf=[[0,-.13],[.07,-.13],[.10,-.09],[.10,.09],[.07,.13],[0,.13],[0,-.13]].map(p=>new THREE.Vector2(p[0]+r,p[1]));
  B.add(new THREE.LatheGeometry(pf,44),{m,col:H('#b23a32'),lw:.020,pat:26});for(let i=0;i<14;i++){const q=i/14*2*PI,d=add(mul([1,0,0],Math.cos(q)*(r+.10)),mul(up,Math.sin(q)*(r+.10)));if(Math.abs(q-PI*1.5)<.3)continue;I(B,Sp(8),'#d8b45a',S(T(...add(c,d)),.045,.045,.045),.010,11)}
  // the ring for the lead on the nape, the ring for the tag at the throat
  const n=add(c,mul(up,r+.16));B.add(new THREE.TorusGeometry(.09,.026,8,20),{m:M4(n,[1,0,0],up,cross([1,0,0],up)),col:H('#b9bec8'),lw:.010,pat:11});
  const G=G_(B);G.anneau=n;return G};
export const medaille=()=>{const B=new Batch();I(B,Cy(.25,.25,.05,30),'#d8ab4a',T(0,-.32,0,0,H2),.016,11);I(B,Tor(.222,.016,30,6),'#b98a30',T(0,-.32,.026),0,11);I(B,Tor(.07,.020,18,6),'#b9bec8',T(0,-.03,0,H2),.008,11);const G=G_(B);for(const s of[1,-1]){const g=grave(['REX'],.42,.20,{col:'#6a4518',hi:'#f4d98a',size:[.92],k:900,font:'"DejaVu Sans",sans-serif'});g.position.set(0,-.32,s*.030);if(s<0)g.rotation.y=PI;G.add(g)}return G};
const HK=1.24,hh=(x,y,z)=>[x*HK,4.72+(y-4.72)*HK,3.10+(z-3.10)*HK];
export const langue=()=>{const P0=[[.04,4.60,4.02],[.10,4.615,4.24],[.20,4.62,4.40],[.285,4.55,4.47],[.325,4.42,4.49],[.335,4.27,4.49],[.33,4.13,4.48]].map(p=>hh(...p)),pr=[];for(let i=1;i<P0.length;i++){const a=P0[i-1],b=P0[i];for(const u of[0,.5]){const p=mixv(a,b,u),w=i<3?.10:.13-.012*Math.max(0,i-4),d=norm(sub(b,a)),x=norm(cross(d,[0,0,1])),z=cross(x,d);pr.push(ell('b',p,[.075,.12,w*HK],[x,d,z]))}}pr.push(ell('b',P0[6],[.075,.12,.11*HK]));return pair(sdfGeo(mesh(pr,{k:.05,cell:.026,pad:.22,color:(x,y,z)=>H('#c4707a')}),{lw:.007,pat:5}))};
// ---------------------------------------------------------------- a paper cup with a sleeve; the coffee inside, seen from above
export const gobelet=P(B=>{I(B,Cy(.043,.032,.115,24),'#efe9dd',T(0,0,0),.005);I(B,Cy(.0425,.0375,.052,24),'#a9784f',T(0,.004,0),.003);I(B,Cy(.046,.046,.012,24),'#f7f3ea',T(0,.060,0),.004);I(B,Cy(.036,.040,.010,24),'#f7f3ea',T(0,.070,0),.003);I(B,Bx(.014,.004,.006),'#3a2a24',T(0,.076,.022),0)});
export const gobeletO=P(B=>{const g=new THREE.CylinderGeometry(.043,.032,.115,26,1,true);I(B,g,'#efe9dd',T(0,0,0),.005);I(B,Tor(.043,.003,28,6),'#f7f3ea',T(0,.057,0,0,H2),.002);I(B,Cy(.0425,.0375,.052,24),'#a9784f',T(0,.004,0),.003);I(B,Cy(.040,.040,.002,26),'#5a3524',T(0,.040,0),0,30)});
export const onde=()=>{const B=new Batch();I(B,Tor(1,.045,34,5),'#8a5a3c',T(0,0,0,0,H2),0,5);return inst(B.geo(),8,toon,false)};
export const flaque=P(B=>{const r=rng(4);for(let i=0;i<26;i++){const a=i*2.4,q=.30*Math.sqrt(i/26);I(B,Sp(8),'#5f3c2a',S(T(Math.cos(a)*q,.004,Math.sin(a)*q*.8),.05+.06*r(),.007,.05+.05*r()),0,30)}});
// drops of coffee, drool
export const gouttesC=()=>{const B=new Batch();I(B,Sp(8),'#6a4430',T(0,0,0),0,30);return inst(B.geo(),60,toon,false)};
export const bave=()=>{const B=new Batch();I(B,Sp(8),'#d9e8e6',T(0,0,0),0,5);return inst(B.geo(),60,toon,false)};
export const enjoliveur=P(B=>{I(B,Cy(.31,.31,.02,26),'#a7acb6',T(0,0,0,0,0,H2),.008);I(B,Cy(.12,.15,.05,16),'#c9ced6',T(.012,0,0,0,0,H2),.006);for(let i=0;i<8;i++){const a=i/8*2*PI;I(B,Bx(.026,.12,.035),'#6f7580',T(.008,Math.cos(a)*.21,Math.sin(a)*.21,0,a),.003)}});
export const eclatV=()=>{const B=new Batch();I(B,new THREE.TetrahedronGeometry(1,0),'#cfe2ea',T(0,0,0),.03,5);return inst(B.geo(),120,toon,false)};
// ---------------------------------------------------------------- the Eiffel Tower
const poutre=(B,a,b,t,c,lw=.02,t2)=>{const d=sub(b,a),l=len(d),y=norm(d),x=norm(cross(y,Math.abs(y[1])>.9?[0,0,1]:[0,1,0])),z=cross(x,y);B.add(new THREE.BoxGeometry(t,l,t2||t),{m:M4(mixv(a,b,.5),x,y,z),col:typeof c==='string'?H(c):c,lw,pat:30})};
const WE=y=>59.5*Math.exp(-y/88)+3.0,LG=y=>y<57?mix(25,15,y/57):y<115?mix(15,10.5,(y-57)/58):mix(10.5,5.2,(y-115)/161);
const eiffel=(top,bas=0)=>()=>{const B=new Batch(),c='#8a725f',c2='#9d8470',Y=[0,14,28,42,57,71,85,100,115,131,147,163,180,197,214,232,250,263,276].filter(y=>y<=top&&y>=bas);
  for(let i=1;i<Y.length;i++){const a=Y[i-1],b=Y[i],th=mix(2.6,1.1,a/276),q=(y)=>{const o=WE(y),n=Math.max(0,o-LG(y));return[o,n]};const[o0,n0]=q(a),[o1,n1]=q(b);
    for(const sx of[-1,1])for(const sz of[-1,1]){const p=(o,n,u,v,y)=>[sx*(u?o:n),y,sz*(v?o:n)];for(const[u,v]of[[1,1],[1,0],[0,1],[0,0]]){if(!u&&!v&&n0<2)continue;poutre(B,p(o0,n0,u,v,a),p(o1,n1,u,v,b),th,c,.25)}
      poutre(B,p(o0,n0,1,1,a),p(o1,n1,1,0,b),th*.6,c2,.18);poutre(B,p(o0,n0,1,0,a),p(o1,n1,1,1,b),th*.6,c2,.18);poutre(B,p(o0,n0,1,1,a),p(o1,n1,0,1,b),th*.6,c2,.18);poutre(B,p(o0,n0,0,1,a),p(o1,n1,1,1,b),th*.6,c2,.18);
      poutre(B,p(o1,n1,1,1,b),p(o1,n1,1,0,b),th*.6,c2,.18);poutre(B,p(o1,n1,1,1,b),p(o1,n1,0,1,b),th*.6,c2,.18)}}
  for(const[y,w,h]of[[57,36,6.5],[115,20.5,5.5],[276,8.6,5]])if(y<=top&&y>=bas){I(B,Bx(w*2,h,w*2),c,T(0,y,0),.30);I(B,Bx(w*2+2,1.4,w*2+2),c2,T(0,y+h*.5,0),.22)}
  if(!bas)for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const L=16,R=36,q=a=>dx?[dx*(WE(16)-2),8+Math.sin(a)*R*1.05,Math.cos(a)*R]:[Math.cos(a)*R,8+Math.sin(a)*R*1.05,dz*(WE(16)-2)];for(let i=0;i<L;i++)poutre(B,q(i/L*PI),q((i+1)/L*PI),2.6,c2,.22)}
  if(top>=276){I(B,Bx(11,6,11),c,T(0,281,0),.25);I(B,Cy(3.4,5.0,7,12),c2,T(0,288,0),.22);I(B,Sp(14),c,S(T(0,292,0),3.6,3.2,3.6),.22);poutre(B,[0,294,0],[0,324,0],1.7,c,.22)}
  else for(let i=0;i<7;i++){const a=i*2.3,q=WE(top)*.9;poutre(B,[Math.cos(a)*q,top-1,Math.sin(a)*q],[Math.cos(a)*(q+2+i%3),top+5+4*(i%3),Math.sin(a)*(q+1)],1.0,c,.2)}
  const G=G_(B);G.traverse(o=>{o.userData.noshadow=1});return G};
export const tourE=eiffel(276),tourC=eiffel(232),tourH=eiffel(276,232);
// its top, as a very long stick: the foot at y=0, the end of the mast at y=TOP
export const TOP=20.6;const tour_=(w=1.35,k=1.05)=>()=>{const B=new Batch(),c='#7f6858',c2='#957b67',W=y=>mix(1.55,.88,clamp(y/12.6)),Y=[0,1.8,3.6,5.4,7.2,9.0,10.8,12.6];
  for(let i=1;i<Y.length;i++){const a=Y[i-1],b=Y[i],u=W(a),v=W(b),Q=[[1,1],[1,-1],[-1,-1],[-1,1]];Q.forEach(([x,z],k)=>{const[n,m]=Q[(k+1)%4];poutre(B,[x*u,a,z*u],[x*v,b,z*v],.24,c,.022);poutre(B,[x*u,a,z*u],[n*v,b,m*v],.11,c2,.016);poutre(B,[n*u,a,m*u],[x*v,b,z*v],.11,c2,.016);poutre(B,[x*v,b,z*v],[n*v,b,m*v],.14,c2,.016)})}
  I(B,Bx(3.7,.34,3.7),c,T(0,12.75,0),.025);for(let k=0;k<4;k++)for(let i=0;i<7;i++){const a=k*H2,q=-1.7+i*.567,x=Math.cos(a)*1.75-Math.sin(a)*q,z=Math.sin(a)*1.75+Math.cos(a)*q;I(B,Bx(.07,.75,.07),c2,T(x,13.3,z),.010)}for(const y of[13.30,13.68])for(const s of[-1,1]){I(B,Bx(3.55,.07,.07),c2,T(0,y,s*1.75),.010);I(B,Bx(.07,.07,3.55),c2,T(s*1.75,y,0),.010)}
  I(B,Bx(2*k,1.35,2*k),c,T(0,13.6,0),.024);for(let k=0;k<4;k++){const a=k*H2;for(const q of[-.55,.55])I(B,Bx(.62,.62,.05),'#5f7282',T(Math.cos(a)*(k+.01)-Math.sin(a)*q*k/1.05,13.75,Math.sin(a)*(k+.01)+Math.cos(a)*q*k/1.05,-a+H2),.010)}
  I(B,Bx(2*w,.20,2*w),c2,T(0,14.35,0),.022);I(B,Cy(.62,.95,1.1,14),c,T(0,15.0,0),.022);I(B,Sp(16),c2,S(T(0,15.5,0),.68,.62,.68),.022);I(B,Cy(.10,.17,4.6,9),c,T(0,18.2,0),.016);for(const[y,l]of[[16.7,.9],[17.5,.7],[18.4,.5]]){I(B,Bx(l*2,.07,.07),c2,T(0,y,0,.4),.010);I(B,Bx(.07,.07,l*2),c2,T(0,y,0,.4),.010)}I(B,Cy(.02,.06,.7,7),c,T(0,20.3,0),.010);
  // the torn foot
  for(const[x,z,a,b]of[[1,1,.5,-.9],[1,-1,.9,-.6],[-1,-1,-.2,-1.2],[-1,1,-.7,-.7]]){const p=[x*1.55,0,z*1.55],q=add(p,[a*.6,b,z*.35]);poutre(B,p,q,.22,c,.020);poutre(B,q,add(q,[a*.7,b*.35,-z*.5]),.18,c,.018)}
  const G=G_(B);return G};
// tourZ: the same with a smaller hut at the top, so that somebody has room to stand
export const tourP=tour_(),tourZ=tour_(.90,.74);
// ---------------------------------------------------------------- a narrow street for people on foot; behind z=-14 it opens on a square, and the Tower stands over the roofs
export const LR=5.6,ZR=-14;
export const ruelle=()=>{const R=new Batch(),B=new Batch(),V=new Batch(),r=rng(12);sol(R,-80,80,-120,ZR,0,'#b9b1a4',37);sol(R,-LR,LR,ZR,60,0,'#aaa39a',37);
  for(let z=ZR;z<30;z+=.62)for(let i=0;i<9;i++)if(r()<.5)I(R,Bx(1.06+.1*r(),.012,.56),mul(H('#b3aba0'),.93+.13*r()),T(-LR+.7+i*1.23+(Math.round(z/.62)%2)*.5,.002,z),0,30);for(const s of[-1,1])I(R,Bx(.34,.03,74),'#8f8a86',T(s*(LR-1.15),.006,23),.008);
  const C=['#d8c7aa','#cdb8a2','#d5cdbd','#c9b09a','#d3c4ac','#cbbfae'];let k=0;for(const s of[-1,1]){let z=ZR;for(const l of[9.2,8.0,9.6,8.4,10,9]){façade(B,-s*LR,s,z,z+l,k%3===1?4:3,C[k++%6]);z+=l}}
  // the far side of the square, and streets that lead away
  for(const[x0,x1,n,c]of[[-62,-44,4,'#cfc0aa'],[-43,-30,5,'#d4c6ae'],[-29,-16,4,'#c8b7a2'],[17,31,4,'#d0c2ac'],[32,46,5,'#cab9a6'],[47,64,4,'#d3c7b2']]){const g=new Batch();const w=x1-x0,h=n*3.1+.5;I(B,Bx(w,h,8),c,T((x0+x1)/2,h/2,-78),.05);const nb=Math.round(w/2.6);for(let j=0;j<n;j++)for(let i=0;i<nb;i++){I(B,Bx(1.2,1.8,.2),'#ece6da',T(x0+(i+.5)*w/nb,j*3.1+1.95,-73.95),.02);I(B,Bx(1.0,1.6,.2),'#66788c',T(x0+(i+.5)*w/nb,j*3.1+1.95,-73.9),.01)}I(B,Bx(w+.6,1.9,7.4),'#7c8494',T((x0+x1)/2,h+.95,-78),.04)}
  for(const[x,z,q,sd]of[[-14,-30,1.5,3],[14.5,-28,1.6,8],[-19,-46,1.7,5],[20,-48,1.6,13],[-31,-34,1.5,4],[32,-36,1.6,6],[-9.5,-58,1.6,21],[11,-60,1.5,17]])arbre(V,x,z,q,sd);
  // lamps, flower boxes, a café on the left, tables
  for(const s of[-1,1])for(let i=0;i<4;i++){const z=-10+i*9.2;I(B,Bx(.05,.05,.7),'#4b5563',T(s*(LR-.4),3.35,z,H2),.010);I(B,Cy(.10,.14,.30,8),'#e9dcb8',T(s*(LR-.75),3.18,z),.012,5);I(B,Cy(.03,.16,.10,8),'#4b5563',T(s*(LR-.75),3.38,z),.010)}
  for(const[s,z]of[[1,-8.4],[1,-5.6],[-1,3.1],[-1,-9.6],[1,6.4]]){I(B,Bx(.28,.24,1.2),'#8a6a4e',T(s*(LR-.30),.92,z),.012);for(let i=0;i<9;i++)I(V,Sp(8),i%3?'#7f9a62':'#c4685e',S(T(s*(LR-.32)+(r()-.5)*.16,1.10+.10*r(),z-.5+i*.125),.10,.09,.10),.012)}
  for(let i=0;i<8;i++)I(B,Bx(1.5,.05,.55),i%2?'#e6e0d2':'#a8514a',T(LR-.75,2.72,-1.2+i*.55,0,0,.24),.010);I(B,Bx(.14,2.3,4.3),'#7a4c3e',T(LR-.04,1.2,.7),.02);I(B,Bx(.16,1.6,2.9),'#efdcae',T(LR-.08,1.45,.2),.012,5);
  const G=G_(R,B,V);return G};
export const banc=P(D=>{for(let i=0;i<4;i++)I(D,Bx(1.9,.04,.095),'#a87a54',T(0,.45,.17-i*.115),.008);for(let i=0;i<3;i++)I(D,Bx(1.9,.095,.035),'#a87a54',T(0,.59+i*.125,-.27-.03*i,0,-.18),.008);for(const e of[-.8,.8]){I(D,Bx(.06,.05,.46),'#4b5563',T(e,.405,0),.008);for(const q of[-.18,.2])I(D,Bx(.06,.42,.05),'#4b5563',T(e,.20,q),.008);I(D,Bx(.05,.50,.05),'#4b5563',T(e,.65,-.30,0,-.18),.008)}});
export const abri=P(B=>{I(B,Cy(.045,.045,2.8,10),'#5b6573',T(0,1.4,0),.012);I(B,Bx(.62,.62,.07),'#d8ac45',T(0,2.75,0),.014);I(B,Bx(.40,.26,.08),'#4a4048',T(0,2.75,.003),.008)});

// the roofs of Paris from very high
export const paris=()=>{const W=new Batch(),B=new Batch(),r=rng(33);I(W,new THREE.PlaneGeometry(6000,6000),'#b9b3a6',T(0,-285,0,0,-H2),0,30);for(let i=0;i<1500;i++){const a=r()*6.283,q=70+1500*Math.pow(r(),.8),x=Math.cos(a)*q,z=Math.sin(a)*q,h=16+16*r(),w=22+30*r(),d=18+22*r();const b=Math.round(r()*3)*.4;I(B,Bx(w,h,d),['#d8cab0','#cfc0ab','#d5cdbd','#c7b7a4'][Math.floor(r()*4)],T(x,-285+h/2,z,b),.25);I(B,Bx(w*.94,5,d*.9),'#8a93a2',T(x,-285+h+2.5,z,b),.2)}
  const G=G_(W,B);G.traverse(o=>{o.userData.noshadow=1});return G};
export const PLACE={env:[1.04,1.01,.985],fog:'#c8d6e0',tint:[.60,.60,.75],sun:[.20,.66,.72],sky:1,fogK:.0012,rimD:[-.5,.3,-.6],rim:[1,.97,.88,.55],key:[1.45,1.05,.72],dust:[.98,.99,1.04]};

// a street lamp, held like a stick: its middle at 0
export const reverbere=P(B=>{I(B,Cy(.055,.075,4.6,12),'#4b5563',T(0,0,0),.014);I(B,Cy(.16,.20,.30,12),'#4b5563',T(0,-2.25,0),.014);I(B,Cy(.09,.09,.10,12),'#5b6573',T(0,-1.2,0),.010);I(B,Cy(.05,.12,.14,10),'#4b5563',T(0,2.32,0),.012);I(B,Cy(.20,.13,.40,10),'#efe2b8',T(0,2.58,0),.012,5);I(B,Cy(.03,.25,.16,10),'#4b5563',T(0,2.85,0),.012);I(B,Sp(10),'#4b5563',S(T(0,2.98,0),.06,.07,.06),.010)});
// the tongue that licks: from the mouth along z, flat, one metre
export const langueL=()=>{const pr=[];for(let i=0;i<13;i++){const u=i/12;pr.push(ell('b',[0,-.10*Math.sin(u*PI)+.09*u*u*u,u*1.0],[mix(.15,.17,Math.sin(u*PI*.8)),.045,.10]))}return pair(sdfGeo(mesh(pr,{k:.05,cell:.022,pad:.22,color:(x,y,z)=>Math.abs(x)<.012&&y>0?H('#a9565f'):H('#c4707a')}),{lw:.007,pat:5}))};
export const traitE=()=>{const B=new Batch();I(B,Bx(1,.35,.35),'#fff6d8',T(0,0,0),0,5);return inst(B.geo(),2,toon,false)};
export const poudre=()=>{const B=new Batch();I(B,Sp(9),'#d9d6d2',T(0,0,0),0,30);return inst(B.geo(),40,toon,false)};
export const gobeletN=P(B=>{I(B,Cy(.040,.031,.115,24),'#e8d9ea',T(0,0,0),.005);I(B,Cy(.0405,.035,.050,24),'#a88ab0',T(0,.004,0),.003);I(B,Cy(.043,.043,.012,24),'#f7f3ea',T(0,.060,0),.004);I(B,Sp(12),'#f7f3ea',S(T(0,.064,0),.036,.030,.036),.004)});
