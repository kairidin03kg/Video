// 8. Sixty years later her eyes have moved.
import * as K from './k.js'; import * as L from './lieux.js'; import * as L2 from './lieux2.js';
const{Q,cam,T,Z,LEN,RUE,CLIP,PP,ZF,TRI,VOIT,DOUX,FORT,INS,N,mix,mixv,clamp,ss,add,sub,mul,norm,PR,S_,euler,hand,cue,mus,sm,out,inn,rn,TALK,lef,dirY,PI,act,RN,LUM,mv,mm,headOf,palm,VERS,U,GAP,GOUTTES}=K,H=PI/2;
const LOI=(c,r=.6)=>p=>Math.hypot(p[0]-c[0],p[2]-c[2])<r;
const R=(y,o={})=>RUE(y,{bus:0,fumee:1.2,...o});
const AS=[.30,0,.55],YA=-1.985,G0={gc:[-.2,1.2,.4],vide:LOI([.2,0,.45],.75)};
const SI=(n,l,o={},fc=ZF,x)=>PP(n,CLIP('assis',(o.a||3)+l*.4,{p:AS,yaw:YA,tete:.25,...o}),fc,o.pins||[],x);
cue(0,'silence',-14,{end:LEN});mus('labeur2',0,T(4)-.3);mus('regard',T(5)-.2,LEN);
Q('h1',T(1)-.12,'rue',{dof:.3,cam:cam([0,[2.75,.95,-.28],[-.35,.82,-.28],30,0],[1.2,[2.55,.95,-.28],[-.35,.82,-.28],30,0]),go:()=>R(60,{gc:[0,1.2,.2]})});
Q('h2',T(2)-.12,'rue',{dof:.6,cam:cam([0,[-.35,1.02,2.55],[.55,1.02,1.0],38,0],[1.6,[-.32,1.42,2.55],[.55,1.56,1.0],36,0],[3.2,[-.28,1.44,2.48],[.55,1.58,1.0],37,0]),go:(t,l)=>{R(60,{gc:[.4,1.2,1.4],vide:LOI([.55,0,1.0],.6)});const k=sm((l-.4)/.5),d=sm((l-.9)/1.3);PP('z60',CLIP('regarde',4+l,{p:[.55,0,1.0],yaw:-.45,tete:.3,head:[.05,mix(.18,-.02,sm((l-1.4)/.6)),.03]}),ZF,[['R',hand('R',[mix(.48,.44,d),mix(1.32,1.02,d),mix(1.22,1.25,d)],[.8,-.1,.35],[.35,-.1,-1],[.7,.75,.8,.85,.4],[-.6,-1,0]),k]],{blink:K.clin(l,1.9)})}});
// thirty tonnes
cue(T(2),'effort',-7);cue(T(2)+.35,'bus_grince',-9);
Q('h3',T(3)-.12,'rue',{dof:.2,cam:cam([0,[-3.9,.62,9.6],[2.3,1.95,12.6],22,0],[1.6,[-3.7,.55,9.3],[2.3,2.05,12.6],22,0]),go:(t,l)=>{R(60,{nina:0,auto:0,gc:[.8,1.6,11],vide:p=>Math.hypot(p[0]-2.0,p[2]-13)<.9||p[1]>1.6&&p[0]>.3});const c=5.4+l*.55,y=1.93+.012*Math.sin(l*23)+.02*Math.sin(l*2.4),q=[2.0,0,13.0],rr=.012*Math.sin(l*2.1);PR('bus',S_.bus,[2.0,y-.40,7.0],euler(PI,0,rr),1,2);K.AUTO(0,[2.0,0,13.6],PI,y-.40+3.26);
  PP('z60',CLIP('haltere',c,{p:q,yaw:-H-.4,tete:.3,ici:1,head:[0,-.05,0]}),{...FORT,lid:.60+.04*Math.sin(l*23)},[['L',hand('L',[1.98,y-.01,13.34],[-1,0,.2],[0,1,0],[.1,.08,.1,.15,.3],[-.2,-.3,1]),1],['R',hand('R',[2.02,y-.01,12.66],[-1,0,-.2],[0,1,0],[.1,.08,.1,.15,.3],[-.2,-.3,-1]),1]])}});
// one blow would be enough, he thinks
cue(T(3)+1.55,'coup',-7);
Q('h4',T(4)-.18,'rue',{dof:.35,cam:cam([0,[2.45,1.38,.02],[-.02,1.37,.02],30,0],[3.3,[2.20,1.38,.10],[-.02,1.39,.06],31,0]),go:(t,l)=>{R(60,{nina:0,gc:[-.4,1.2,.4],vide:LOI([-.1,0,.25],.8)});const a=sm((l-.55)/.6),b=clamp((l-1.42)/.13),c=sm((l-2.15)/.7),z=-GAP(60)+.05,px=mix(mix(.02,.18,a),-.02,b)+.05*c;const rz=mix(mix(-.05,.38,a),z,out(b)),rs=mixv([.02+.0,mix(1.05,1.18,a),rz],[-.16,1.18,.42],c);PP('z60',CLIP('regarde',6+l,{p:[.02,0,mix(.44,.36,b)+.06*c],yaw:mix(PI+.25,PI-.05,a),ici:1,tete:.25,lean:mix(.04,.12,b)-.06*c,twist:mix(-.35*a,.22,b)*(1-c),head:[.20*a-.35*c,.04,0]}),{...FORT,lid:mix(.45,.58,a),teeth:0,m:.075,bend:mix(-.01,.018,c)},[['R',hand('R',rs,[-.05,.15*(1-b)+.0,-1],[-1,0,0],mix(0,1,1)?[1.45,1.5,1.5,1.5,.9]:0,[.7,-.9,.3]),Math.max(a*.9,b)]])}});
// that morning, like every morning
cue(T(4)+.3,'pas_nus',-14,{end:T(4)+1.2});
Q('h5',T(5)-.14,'rue',{dof:.35,cam:cam([0,[-2.75,1.42,2.22],[-.02,1.20,.42],30,0],[.8,[-2.75,1.42,2.22],[-.02,1.20,.42],30,0],[2.7,[-1.95,1.24,1.70],[-.08,.86,.28],31,0],[3.5,[-1.90,1.23,1.68],[-.08,.86,.28],31,0]),go:(t,l)=>{R(60,{...G0,vide:LOI([.4,0,.65],.9)});const w_=clamp(l/1.0),k=sm((l-.85)/1.85),[tx,tz]=K.TRAJ('z60','releve',4.7),P0=add(AS,add(mul(lef(YA),tx),mul(dirY(YA),tz)));PP('z60',K.KEY([[.75,RN('z60','pas',w_*.75+1,{p:add(P0,mul(dirY(-H-.12),-.75*(1-w_))),yaw:-H-.12,head:[0,.14,0]})],[1.15,CLIP('releve',mix(4.7,1.7,k),{p:AS,yaw:YA,ici:1,tete:.3,head:[0,.05,0]})],[2.05,CLIP('releve',mix(4.7,1.7,k),{p:AS,yaw:YA,ici:1,tete:.3,head:[0,.05,0]})],[2.75,CLIP('assis',3+l*.4,{p:AS,yaw:YA,tete:.25})]],l),ZF)}});
// something
Q('h6',T(6)-.18,'rue',{dof:.7,cam:cam([0,[-.78,1.10,-.12],[.24,.97,.52],33,0],[3.6,[-.66,1.08,-.05],[.24,.98,.52],37,0]),go:(t,l)=>{R(60,{nina:0,...G0});const k=sm((l-.9)/.6),q=sm((l-2.3)/.7);SI('z60',l+1,{lean:mix(.04,.16,q),head:[mix(.12,-.02,k),mix(.16,-.04,k),.20*q]},{...VOIT,lid:mix(.46,.12,k),in:mix(0,.05,k),up:mix(-.03,.045,k),r:.03*k,m:.06},{blink:K.clin(l,.55,1.9)})}});
// the eyes: the first day, and now
const EY=(u)=>cam([0,[.06,1.03,.52],[-.862,.985,.0],84,0],[u,[-.04,1.02,.47],[-.862,.985,.0],90,0]);
Q('h7',T(7)-.22,'rue',{dof:.7,cam:EY(4.2),go:(t,l)=>R(0,{traits:0,oeil:0,gc:[-.3,1.2,.3],vide:LOI([-.3,0,.3],.7)})});cue(T(7)-.22,'coeur',-6,{end:T(8)-.3});
Q('h8',T(7)+3.0,'rue',{dof:.7,cam:EY(3.2),go:(t,l)=>R(60,{oeil:1,gc:[-.3,1.2,.3],vide:LOI([-.3,0,.3],.7)})});
Q('h8b',T(8)-.22,'rue',{dof:.3,cam:cam([0,[-.30,1.05,2.75],[-.30,.80,.15],35,0],[2.8,[-.30,1.02,2.55],[-.30,.80,.15],36,0]),go:(t,l)=>{R(60,G0);SI('z60',l+4,{head:[0,-.03,0]},{...VOIT,lid:.14,m:.055,r:.0},{blink:K.clin(l,1.5)})}});
// too fast to be seen: from where she stands
const NVU=cam([0,[-1.32,1.36,-.02],[.42,.98,.62],26,0],[8.6,[-1.28,1.32,-.0],[.42,.92,.60],28,0]);
const OU=[['regarde',5,[1.6,0,1.3],-2.2],['pousse',3,[.15,0,.35],PI],['ramasse',3,[.9,0,2.0],-.8],['regarde',9,[2.7,0,.5],-1.2],['craie3',2.6,[.50,0,.2],PI],['porte',4,[1.3,0,2.6],-1.7],['regarde',12,[.6,0,1.4],2.4],['lent',3,[2.0,0,1.7],-H],['pense',2,[1.1,0,.8],-1.9],['frappe',4,[.5,0,1.0],PI],['regarde',2,[3.0,0,2.2],-2.4],['vieux',8,[1.7,0,.6],-1.4]];
for(let i=0;i<8;i++)cue(T(8)-.1+i*.2,'cran',-13);
Q('h9',T(10)-.16,'rue',{dof:.2,cam:(u,l)=>NVU(u,l,l),go:(t,l)=>{R(60,{gc:[.8,1.2,1.0],nina:1,vide:LOI([.6,0,.9],1.0)});const T0=T(9)-T(8)+.35;if(l<T0){const i=Math.floor(l/.2)%OU.length,o=OU[i],m=(l/.2)%1;PP('z60',CLIP(o[0],o[1]+m*.45,{p:o[2],yaw:o[3],ici:1,tete:.4}),ZF)}else{const k=sm((l-T0)/.6);SI('z60',l,{head:[0,-.02,0]},{...DOUX,lid:.42},{blink:K.clin(l,T0+1.3)})}}});
// sixty years in the same place
const AGE=['zi','zi2','z35','z48','z60'],TA=[0,.85,1.65,2.45,3.25];for(const q of TA.slice(1))cue(T(10)-.16+q,'cran',-10);
Q('h10',T(11)-.12,'rue',{dof:.2,cam:(u,l)=>NVU(u,l+4.3,l+4.3),go:(t,l)=>{let i=0;while(i<4&&l>=TA[i+1])i++;R([1,11,26,48,60][i],{gc:[.8,1.2,1.0],vide:LOI([.6,0,.9],1.0)});SI(AGE[i],l*.8+i*1.1,{a:2.3,lean:[.0,.04,.02,.08,.10][i],head:[[.05,-.06,.04,-.02,0][i],[.0,.04,-.02,.05,.0][i],[.05,-.05,.03,0,0][i]]},[{...DOUX,lid:.35},{...DOUX,lid:.42},ZF,{...ZF,lid:.5},{...DOUX,lid:.45}][i])}});
Q('h11',T(12)-.12,'rue',{dof:.7,cam:cam([0,[.16,1.0,.70],[-.86,.97,.0],46,0],[1.3,[.12,1.0,.67],[-.86,.97,.0],47,0]),go:()=>R(60,{oeil:1,gc:[-.3,1.2,.3],vide:LOI([-.2,0,.3],.7)})});
Q('h12',T(13)-.22,'rue',{dof:.4,cam:cam([0,[-1.70,1.22,.92],[.02,.86,.42],35,0],[4.5,[-1.42,1.14,.86],[.06,.90,.44],42,0]),go:(t,l)=>{R(60,{...G0});const k=sm((l-1.9)/1.0);SI('z60',l+6,{lean:.10,head:[-.03,mix(.0,.10,k),0]},{...TRI,lid:mix(.30,.46,k),ly:-.03*k},{blink:K.clin(l,1.3,3.7)})}});
// a tear that was not there last year
Q('h13',T(14)-.16,'rue',{dof:.9,cam:cam([0,[-.50,1.03,.34],[-.852,.985,.004],72,0],[2.6,[-.54,1.025,.31],[-.858,.985,.008],84,0]),go:(t,l)=>{R(60,{oeil:1,g:0});LARME(1)}});
const LARME=k=>INS('larme',S_.goutte,[-1,0,1,2].map(i=>({p:add([-.868,.988,.018],mul([.697,.085,.713],.006*i)),s:[.40*k,.50*k,.40*k],r:[0,.8,0]})),1);
Q('h14',LEN,'rue',{dof:.4,cam:cam([0,[-.88,1.10,-.12],[.20,.90,.48],31,0],[2.6,[-.78,1.08,-.06],[.20,.91,.48],34,0],[4.6,[-.76,1.08,-.05],[.18,.93,.48],35,0]),go:(t,l)=>{R(60,{nina:0,...G0});const a=sm((l-.5)/.9),b=sm((l-1.75)/.7),e=sm((l-3.1)/.5);SI('z60',l+3,{lean:mix(.08,.14,a)+.08*e,head:[mix(0,-.42,e),mix(.03,-.02,a)-.04*e,.0],pins:[['R',hand('R',mixv([.02,.80,.20],[-.22,.94,.30],a*(1-b*.6)),[-1,.5,-.25],[0,-.4,-1],[.25,.3,.35,.4,.3],[-.2,-1,.4]),a*(1-b)]]},{...TRI,lid:mix(.30,.16,e),in:mix(.08,-.02,e),up:.02*e,r:.03*a*(1-e),lx:-.3*e},{blink:K.clin(l,1.6)})}});
