// 7. The bus he put down too fast.
import * as K from './k.js'; import * as L from './lieux.js'; import * as L2 from './lieux2.js'; import {CAV,CM} from './cave.js';
const{Q,cam,T,Z,LEN,RUE,CLIP,PP,ZF,TRI,VOIT,DOUX,FORT,INS,N,mix,mixv,clamp,ss,add,sub,mul,norm,PR,S_,euler,hand,cue,mus,sm,out,inn,rn,TALK,lef,dirY,PI,act,RN,LUM,mv,mm,headOf,palm,VERS,U,GAP}=K,H=PI/2,D2=PI/180;
const SOU={lid:.26,m:.205,bend:.034,up:.014,hap:.15,rides:.4};
const LOI=(c,r=.6)=>p=>Math.hypot(p[0]-c[0],p[2]-c[2])<r;
// the bus on its way down: a = how far it leans (radians), z = where its front is. It turns about the edge of its wheels, then about its lower edge
const AW=81.5*D2,PX=1.81,PXB=1.406;
const BUSA=(a,z,o={})=>{const c=Math.cos(a),s=Math.sin(a),p=a<=AW?[PX+1.19*c,1.19*s,z]:[PXB+1.25*c+.4*s,1.25*s-.4*c,z];if(o.p)p[0]+=o.p;PR(o.vd?'busV':'bus',o.vd?S_.busV:S_.bus,p,euler(PI,0,-a),1,o.mv?2:0);return p};
// a point of its side: q = how far up the side, n = how far out of it
const COTE=(a,q,z,n=0)=>{const c=Math.cos(a),s=Math.sin(a);return[PX-(.06*c+q*s)-n*c,-.06*s+q*c-n*s,z]};
const ZB=-.40;
const R=(y,o={})=>RUE(y,{bus:0,fumee:1.2,...o});
cue(0,'silence',-14,{end:LEN});mus('attente',0,T(5)-.4);
// year forty-eight
cue(.25,'craie',-7);
Q('g1',T(1)-.12,'rue',{dof:.5,cam:cam([0,[1.55,1.20,-1.75],[.50,.58,-.55],31,0],[1.2,[1.42,1.08,-1.66],[.50,.50,-.57],33,0]),go:(t,l)=>{R(47,{g:0});const k=clamp((l-.2)/.8),zz=-GAP(48),x=mix(.24,.80,k);if(k>0)INS('trait1',S_.traitG,[{p:[.24+.28*k,.0050,zz],r:[0,-.015,0],s:[k,1,1]}],0);K.CRAIE('z48','craie3',2.45+l*.18,{p:[.50,0,-.02],yaw:PI-.10,tete:.4,head:[0,.10,0]},[x,.006,zz],{...ZF,ly:-.1})}});
cue(T(1)+.15,'pas_cave',-14,{end:T(1)+1.2});
Q('g2',T(2)-.12,'cave',{dof:.35,cam:cam([0,[-.55,1.60,.10],[-.55,1.50,CM],31,0],[2.4,[.35,1.52,.02],[.42,1.42,CM],33,0]),go:(t,l)=>{CAV({x:-3.2});const k=sm((l-.5)/1.0);PP('z48',CLIP('mur',9+l*.5,{p:[.86,0,CM+.60],yaw:PI+.42,tete:.3,ici:1,head:[.12,.04,0]}),{...VOIT,lid:.25,r:0,m:.06},[['R',hand('R',[mix(.62,.40,k),1.36,CM+.045],[-.25,.95,-.25],[0,-.15,-1],[.05,.35,.7,.8,.35],[.7,-.9,.3]),k]])}});
Q('g3',T(3)-.12,'rue',{dof:.25,cam:cam([0,[2.85,1.05,1.75],[-.30,.98,-.75],27,0],[3.9,[2.25,1.0,1.55],[-.42,.96,-.70],28,0]),go:(t,l)=>{R(48,{gc:[.2,1.2,.2],vide:LOI([.72,0,-.35],.7)});const k=sm((l-.5)/.8),b=sm((l-2.3)/.8);PP('z48',CLIP('regarde',4+l,{p:[.62,0,-.32],yaw:-2.35,tete:.3,head:[mix(.0,-.32,b),mix(.10,-.18,k)+.26*b,0]}),{...ZF,lid:mix(.45,.30,k),in:.03*b,up:0},[['R',hand('R',[.02,1.22,-.50],[-.35,.95,-.05],[-.25,0,-1],[.15,.12,.14,.2,.3],[.6,-.9,.2]),k*(1-b*.0)]],{blink:K.clin(l,2.2)})}});
// the bus comes down a little too fast
const TB=T(3)+1.95;cue(T(3),'effort',-10);cue(TB,'bus_pose',-3);cue(TB+.15,'bus_grince',-9);
Q('g4',T(4)-.14,'rue',{dof:.3,shake:[[TB,.7]],cam:cam([0,[-2.5,1.05,4.1],[1.9,1.42,.65],25,0],[1.9,[-2.35,1.0,3.9],[1.9,1.42,.65],25,0],[3.0,[-2.3,1.0,3.8],[1.9,1.42,.65],25,0]),go:(t,l)=>{const s=t-TB,h=s<0?.34-.03*l:.28*Math.max(0,1-Math.pow(clamp((s+.0)/.12),2)),h2=s>.12?.03*Math.exp(-(s-.12)*7)*Math.abs(Math.cos((s-.12)*16)):0,H_=h+h2;R(48,{gc:[.5,1.2,2],vide:LOI([1.1,0,1.4],.9)});BUSA(-.02*(H_/.34),ZB,{mv:1});act.bus;const b=S_.bus;PR('bus',b,[PX+1.19,H_,ZB],euler(PI,0,.03*H_),1,2);const e=sm((s-.15)/.5);
  PP('z48',CLIP('leve2',mix(4.1-l*.25,2.7,ss(-.25,.12,s))+1.6*e,{p:[1.04,0,1.40],yaw:H,tete:.4,head:[-.25*e,-.10,0]}),s<.1?{...FORT,lid:.62}:VOIT,[['L',hand('L',[1.75,.50+H_,.98],[.9,.35,0],[.1,.9,0],[1.0,1.0,1.05,1.1,.6],[-.4,-.5,-.8]),1-e],['R',hand('R',[1.75,.50+H_,1.82],[.9,.35,0],[.1,.9,0],[1.0,1.0,1.05,1.1,.6],[-.4,-.5,.8]),1-e]])}});
Q('g5',T(5)-.18,'rue',{dof:.4,cam:cam([0,[-.25,1.44,3.7],[1.25,1.44,1.2],32,0],[1.2,[-.20,1.44,3.6],[1.25,1.44,1.2],32,0]),go:(t,l)=>{R(48,{gc:[.5,1.2,2],vide:LOI([1.0,0,1.4],.9)});BUSA(0,ZB);const k=sm((l-.30)/.75);PP('z48',CLIP('regarde',6+l,{p:[.95,0,1.45],yaw:mix(H-.3,-.15,k),ici:1,tete:.35,head:[mix(.25,-.35*(1-ss(.8,1,l)),k),mix(-.22,.02,k),0]}),{...VOIT,lid:mix(.12,.5,k),r:.04*(1-k),up:.05*(1-k),in:.05*(1-k)},[],{blink:K.clin(l,.5)})}});
// a year later, one morning
mus('tension',T(5)-.1,T(9)+2.6);cue(T(5)+.2,'bus_grince',-10,{});cue(T(7)-.1,'metal_craque',-13);
const A1=.60,A2=.86;
Q('g6',T(6)-.16,'rue',{dof:.2,cam:cam([0,[4.6,1.7,-7.4],[1.5,1.55,.2],25,0],[3.4,[3.2,1.35,-6.6],[.9,1.5,.2],26,0]),go:(t,l)=>{R(49,{gc:[1.4,1.4,-1],vide:LOI([2.6,0,-1.9],.7)});BUSA(A1,ZB);const d=Math.min(l,1.5)*1.0,k=sm((l-1.35)/.4);PP('z48',K.KEY([[1.25,RN('z48','pas',d+1,{p:[4.2-d,0,-1.9],yaw:-H,head:[0,.10,0]})],[1.80,CLIP('regarde',5+l,{p:[2.70,0,-1.9],yaw:-H+.6*k,ici:1,tete:.4,head:[.25*k,-.22*k,0]})]],l),k<.3?ZF:VOIT)}});
Q('g7',T(7)-.14,'rue',{dof:.35,cam:cam([0,[-2.35,.62,-.22],[.1,1.55,.55],22,0],[2.0,[-2.15,.55,-.20],[.1,1.62,.55],22,0]),go:(t,l)=>{R(49,{gc:[0,1.2,.6]});BUSA(A2-.06,ZB)}});
// one centimetre a day: the edge of the roof over her fist
cue(T(7)+.4,'metal_craque',-10);cue(T(7)+1.2,'metal_craque',-10);
Q('g8',T(8)-.14,'rue',{dof:.6,cam:cam([0,[-3.0,1.30,1.15],[-.75,1.42,.05],33,0],[2.2,[-2.85,1.28,1.08],[-.75,1.42,.05],35,0]),go:(t,l)=>{const d=Math.floor(l*3.2)+sm((l*3.2%1)/.35);R(49,{gc:[-.4,1.2,.4],vide:LOI([-.7,0,.0],.5)});BUSA(A2+d*.0062,ZB)}});
// too hard: it breaks
const TC=T(8)+1.35;cue(TC,'verre_fend',-5);cue(TC+.05,'metal_craque',-6);
Q('g9',T(9)-.12,'rue',{dof:.3,shake:[[TC,.35]],cam:cam([0,[-3.0,1.25,2.35],[-.55,1.28,.45],29,0],[1.4,[-2.85,1.25,2.2],[-.55,1.28,.45],31,0],[3.3,[-2.8,1.25,2.15],[-.52,1.26,.42],31,0]),go:(t,l)=>{const a=A2,s=t-TC,k=sm((l-.35)/.5),v=ss(0,.18,s),b=sm((s-.35)/.5),z=.55,E=COTE(a+.02*v,2.90,z,.03);R(49,{gc:[-.2,1.2,.8],vide:LOI([-.4,0,.6],.8)});BUSA(a+.02*v,ZB,{mv:1});
  PP('z48',CLIP('regarde',7+l,{p:[mix(-.40,-.62,b),0,z+.04],yaw:-H+.50,ici:1,tete:.4,lean:-.03+.10*b,head:[mix(0,.10,b),mix(-.24,-.34,b),0]}),s<0?{...FORT,lid:.5}:VOIT,[1,-1].map(q=>[q>0?'L':'R',hand(q>0?'L':'R',mixv(add(E,[0,0,q*.22]),[-.90,1.50-.05*q,z+.08+q*.26],b),[mix(-.75,-.4,b),mix(.1,1,b),0],[mix(0,-.9,b),mix(1,.2,b),0],[.12,.1,.12,.18,.2],[-.5,-.4,q]),k]));
  if(s>0){const L_=[];for(let i=0;i<46;i++){const u=rn(i,3),p=COTE(a,1.55+1.5*rn(i,1),z+1.5*(rn(i,2)-.5),.02);L_.push({p:[p[0]-.16*s*(u-.3),Math.max(.012,p[1]-4.9*Math.max(0,s-.16*u)**2),p[2]],s:[.03+.035*u,.03,.03+.03*rn(i,4)],r:[i,i*2+s*5*(u-.5),i*3]})}INS('eclatI',S_.eclatI,L_,1)}}});
// ---- under it, with his back
const DOS=(n,a,l,o={})=>{const zc=o.z??.36,q=o.q||1.46,M=COTE(a,q,zc,.150),fl=a+(o.dl??.06),hip=[M[0]+.20*Math.sin(fl),0,M[2]],hy=M[1]-.20*Math.cos(fl),e=.006*Math.sin(l*27)+.006*Math.sin(l*19+1),nn=[Math.cos(a),Math.sin(a),0],hh=s=>COTE(a,o.qh||1.18,zc+s*.36,.030),fd=s=>add([0,0,s*.9],[Math.sin(a)*-.35,Math.cos(a)*.35,0]);
  return PP(n,{p:o.km===undefined?hip:mixv(o.po.p,hip,o.km),yaw:-H,hk:mix(o.km===undefined?0:o.po.hk,(hy+e)/(.905*(K.CAST[n].S||1)),o.km??1),lean:fl,twist:.02*Math.sin(l*2.1),roll:.012*Math.sin(l*1.7),head:o.head||[0,-.10,0],lL:[.34,0,0,.10],lR:[-.18,.02,.25,-.10],...(o.km===undefined?o.po||{}:{})},o.fc||{...FORT,lid:.55},o.bras===0?[['L',hand('L',add(hip,[-.30,.50,.14]),[-.5,-.6,0],[-.3,-1,0],[.4,.45,.5,.5,.4],[.1,-.2,1]),1],['R',hand('R',add(hip,[-.30,.50,-.14]),[-.5,-.6,0],[-.3,-1,0],[.4,.45,.5,.5,.4],[.1,-.2,-1]),1]]:[['L',hand('L',hh(1),fd(1),nn,[.10,.08,.10,.16,.2],[.4,.3,1]),1],['R',hand('R',hh(-1),fd(-1),nn,[.10,.08,.10,.16,.2],[.4,.3,-1]),1]],o.x)};
cue(T(9)+1.25,'effort',-7);cue(T(9)+1.35,'metal_craque',-9);
Q('g10',T(10)-.12,'rue',{dof:.35,cam:cam([0,[-2.75,1.05,1.95],[.20,1.02,.12],27,0],[2.9,[-2.45,1.0,1.80],[.15,1.0,.12],29,0]),go:(t,l)=>{const a=A2,k=sm((l-.95)/.75),en=clamp(l/.95);R(49,{gc:[0,1.2,0],vide:LOI([.4,0,.1],.8)});BUSA(a-.012*ss(1.5,1.8,l),ZB,{mv:1});DOS('z48',a-.012*ss(1.5,1.8,l),l,{q:mix(1.22,1.46,k),km:k,po:{hk:.52,p:[mix(1.05,.62,sm(en)),0,.36+.25*(1-sm(en))]},fc:k<.6?ZF:{...FORT,lid:.66}})}});
const J=(name,to,a,c,o={})=>Q(name,to,'rue',{dof:o.dof??.4,cam:c,go:(t,l)=>{R(49,{gc:[0,1.2,0],vide:LOI([.3,0,.1],.8)});BUSA(a,ZB);DOS('z48',a,l+a*30,o)}});
cue(T(10)-.1,'coupe',-12);cue(T(11)-.1,'coupe',-12);cue(T(12)-.1,'coupe',-12);
J('g11',T(11)-.10,A2+.02,cam([0,[-1.65,1.05,1.75],[.18,.98,.12],33,0],[.8,[-1.60,1.05,1.70],[.18,.98,.12],33,0]));
J('g12',T(12)-.10,A2+.08,cam([0,[-1.30,.42,1.00],[.14,1.00,.10],29,0],[.9,[-1.26,.42,.96],[.14,1.00,.10],29,0]),{q:1.48,fc:{...FORT,lid:.70}});
J('g13',T(13)-.12,A2+.16,cam([0,[-3.4,2.1,3.0],[.2,.9,.2],28,0],[1.0,[-3.3,2.05,2.9],[.2,.9,.2],28,0]),{q:1.50,bras:0,head:[0,.08,0],fc:{...TRI,lid:.72}});
// without sleep
const FACE=(l0,lens,o={})=>(u,l)=>{const h=(()=>{try{return headOf(act.z48)}catch(e){return[-.15,1.05,.1]}})(),k=sm(u);return[add(h,[mix(o.d||-.95,o.d2||-.88,k),o.y??.02,o.z??-.30]),add(h,[0,-.03,0]),lens+2*k,0]};
Q('g14',T(14)-.12,'rue',{dof:.6,cam:cam([0,[-.92,.88,1.12],[-.04,.97,.38],36,0],[1.1,[-.88,.88,1.08],[-.04,.97,.38],37,0]),go:(t,l)=>{R(49,{gc:[0,1.2,0],vide:LOI([.0,0,.1],.9)});const a=A2+.17;BUSA(a,ZB);const d=sm(l/.55)*(1-ss(.62,.72,l));DOS('z48',a,l+40,{q:1.50,bras:0,head:[0,-.12+.32*d,.06*d],fc:{...TRI,lid:mix(.55,1,d)-.35*ss(.62,.72,l)*(1-ss(.8,1.1,l)),in:.05,m:.07}})}});
// he sings
const TS=T(14)+.2,CH=t=>{const l=t-TS;if(l<0)return 0;const b=l*2.1%1;return Math.pow(Math.sin(PI*clamp(b/.75)),.8)*(.55+.45*Math.abs(Math.sin(l*1.9)))};
cue(TS,'chanson',-9,{end:T(16)-.4});
Q('g15',T(15)+1.75,'rue',{dof:.55,cam:cam([0,[-2.02,.94,.98],[-.12,.93,.26],35,0],[3.6,[-1.82,.92,.92],[-.10,.93,.28],39,0]),go:(t,l)=>{R(49,{gc:[0,1.2,0],vide:LOI([.0,0,.1],.9)});const a=A2+.18;BUSA(a,ZB);const c=CH(t);DOS('z48',a,l+44,{q:1.50,bras:0,head:[.10*Math.sin(l*2.1),-.14+.05*Math.sin(l*4.2),.10*Math.sin(l*2.1)],fc:{...DOUX,lid:.45,r:.075*c,m:.07,in:.03,up:.03*c}})}});
Q('g16',T(16)-.14,'rue',{cam:cam([0,[-4.3,1.35,3.7],[.1,1.25,.3],26,0],[3.4,[-5.0,1.60,4.2],[.1,1.30,.3],26,0]),go:(t,l)=>{R(49,{gc:[0,1.4,0],vide:LOI([.0,0,.1],.9)});const a=A2+.19;BUSA(a,ZB);DOS('z48',a,l+50,{q:1.50,bras:0,head:[.10*Math.sin(l*2.1),-.14,.10*Math.sin(l*2.1)],fc:{...DOUX,r:.06*CH(t)}})}});
// the fortieth day: beside her
const TL_=T(16)+2.45;cue(T(16)+.2,'effort2',-8);cue(T(16)+.5,'metal_craque',-9);cue(TL_,'bus_couche',-4);
Q('g17',T(17)-.16,'rue',{dof:.3,shake:[[TL_,.5]],cam:cam([0,[-4.9,1.35,-.42],[-.6,1.12,.45],26,0],[2.4,[-4.6,1.25,-.36],[-.7,1.05,.45],26,0],[4.3,[-4.35,1.20,-.33],[-.85,1.0,.40],27,0]),go:(t,l)=>{const k=clamp((t-T(16)-.15)/(TL_-T(16)-.15)),u=k<1?k*k*(3-2*k)*.92+.08*k*k*k:1,a=mix(A2+.20,H,u),z=mix(ZB,.56,sm(k*1.25));R(49,{gc:[-.4,1.2,0],vide:LOI([-.2,0,.2],.9)});BUSA(a,z,{mv:1});
  const y=COTE(a,3.02,z,0),h=Math.max(.05,y[1]),px=y[0]-.50,e=sm((t-TL_-.35)/.8),c=mix(4.15,2.45,sm(k));PP('z48',CLIP('leve2',c+1.7*e,{p:[px,0,z+.95],yaw:H,tete:.4,head:[mix(.35,.55,e),-.05,0]}),e<.4?{...FORT,lid:.62}:{...TRI,lid:.5},[['L',hand('L',[y[0]+.04,h+.02,z+.60],[.95,.1,0],[0,1,0],[.6,.6,.65,.7,.5],[-.4,-.4,-.8]),1-e],['R',hand('R',[y[0]+.04,h+.02,z+1.30],[.95,.1,0],[0,1,0],[.6,.6,.65,.7,.5],[-.4,-.4,.8]),1-e]])}});
// it was full
const COU=(o={})=>{R(49,{gc:[-.6,1.2,-.4],...o});BUSA(H,.56,{vd:o.vd})};
Q('g18',T(18)-.14,'rue',{sol:'D',dof:.4,cam:cam([0,[-.02,1.36,1.92],[-.06,1.40,-.2],27,0],[.8,[-.02,1.38,1.92],[-.06,1.42,-.2],27,0],[1.7,[-.01,1.44,1.90],[-.02,1.50,-.2],27,0],[2.4,[-.01,1.44,1.87],[-.02,1.50,-.2],27,0]),go:(t,l)=>{COU({vide:LOI([.1,0,0],.6)});const k=sm((l-.8)/.8);PP('z48',CLIP('regarde',5+l,{p:[.12,0,mix(-.12,.06,k)],yaw:-.12,ici:1,tete:.3,lean:.10*k,head:[mix(-.35,.05,k),mix(.05,.02,k),.42*k]}),{...VOIT,lid:mix(.45,.10,k),r:.04*k,up:.05*k,in:.05*k})}});
const SE=[['e1',.48,-1.9,1.25,.1],['e3',.92,-1.9,1.25,-.3],['e2',-.48,-1.9,1.25,.35],['ami',-.92,-1.9,1.04,.25],['e4',.48,-2.88,1.25,.2],['dame',-.48,-2.88,1.06,-.2]];
const SF=[SOU,{lid:.18,m:.20,bend:.02,lx:-.3},{lid:.30,m:.215,bend:.036,open:.03,hap:.2,rides:.5},{lid:.30,m:.18},{lid:.12,m:.19,open:.02,lx:.4},{lid:.34,m:.185,ly:-.2}];
Q('g19',T(20)-.14,'rue',{dof:.3,cam:cam([0,[.02,1.22,.66],[-.12,1.24,3.0],25,-.45],[1.0,[-.02,1.24,.80],[-.14,1.24,3.0],25,-1.25],[2.1,[-.02,1.24,.92],[-.14,1.24,3.0],25,-1.50]),go:(t,l)=>{COU({g:0,vd:1});const P=[PXB+.4,1.25,.56],RB=euler(PI,0,-H);SE.forEach(([n,x,z,y,h],i)=>{if(!K.CAST[n])return;PP(n,{...CLIP('banc',2.1,{}),p:add(P,mv(RB,[x,y,z+.36])),R0:RB,yaw:0,raide:1,ici:1,head:[h,.04,0]},SF[i])});}});
// he sleeps, at last, beside her
cue(T(20)+2.7,'souffle',-12);
Q('g20',LEN,'rue',{dof:.45,cam:cam([0,[2.75,1.02,-.42],[-.42,.74,.14],36,0],[4.5,[2.45,.96,-.40],[-.40,.72,.14],38,0]),go:(t,l)=>{COU({vide:LOI([.1,0,.2],.8)});const s=sm((l-2.4)/.9),y=sm((l-.6)/.8);PP('z48',CLIP('assis',2.6+l*.35,{p:[.02,0,.30],yaw:PI+.10,ici:1,tete:.25,lean:-.10,head:[mix(.1,.45,y)-.15*s,mix(.0,.10,y)+.22*s,.16*s]}),{...DOUX,lid:mix(.42,1,s),in:.03})}});
