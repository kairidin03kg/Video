// 8 the drop he spilled.  9 quiet - and round again
import {W,A,U,F,THREE,GD,add,sub,mul,norm,len,mix,mixv,clamp,ss,rng,PI,E,K,out,at,act,mir,hero,guard,G,H,ATT,HITL,FIST,OPEN,SC,shot,cam,cr,fx,teaAt,spotAt,gring,sring,tr,I,mat4,axis,euler,mm,mv,CS,ICE,star,mood} from './core.js';
import {yard,ice,CUPT,D} from './s5.js';
const lin=at,HS=[0,0,-5.70],TF=1.02,FK=[.02,1.42,-4.92],AH=()=>A.KIND.g.ah;// he stands at HS; the brow meets the finger at TF
const scars=()=>{cr(3,0,-3,3.6);cr(4,0,-3,1.4)};
SC.rage=(w,t)=>{yard(w,1);scars();const p=[0,0,8.2];guard(w,act([[-.2,{...G.fold,hk:.66,p}],[.15,{...G.fight,hk:.70,lean:.60,p,head:[0,-.30,0]}],[.55,{...G.roar,p,lean:-.04,head:[-.15,.10,0]}],[.62,{...G.roar,p,lean:-.16,head:[-.15,.02,0]},'in'],[1.2,{...G.roar,p,lean:-.18,head:[-.15,.02,0]}]],t));cr(5,0,8.2,1.8*out(Math.max(0,t-.55)*9));fx(w,t,[{k:'puff',t:.55,p,n:80,r:2.8,r0:.6,s:.18,life:1.2,seed:501},{k:'plate',t:.55,p,n:70,v:2,up:4.4,s:.10,r0:.8,life:2,seed:502}])};
shot('rage',28,{size:'low front',sc:'rage',m:(u)=>.10+.95*u,mood:'red',cam:(w,u)=>W.setCam(w,mixv([1.6,1.15,5.0],[.95,1.55,5.5],E(u)),add(w.gH,[0,-.10-.25*(1-u),0]),33-3*u,-.07+.05*u),shakeT:.55,shakeK:2.6,shakeD:2,lines:u=>u>.5?2:0,sh:[0,0,7],snd:[['growl',0,-2],['roar',12,2]]});
// ---- he takes his cup back
SC.back=(w,t)=>{yard(w,0);scars();const h=[0,0,-6.75],dn={hk:.60,lean:.62,twist:.25,lL:[.30,0,0,.05],lR:[-.34,.06,.7,.04],aR:{w:[.20,-.70,.30],f:[.1,-.8,.4],a:[-.3,.2,1],curl:FIST},head:[-.1,.25,0]};guard(w,{...G.fight,p:[0,0,9]});
  const k=1-ss(.05,.5,t);hero(w,{...act([[0,{...dn,p:h}],[.55,{...H.stand,p:h}]],t),cup:true,level:1,cupW:CUPT,cupK:k});fx(w,t,[])};
shot('takes it back',13,{size:'close',sc:'back',m:lin(-.02,.40),face:'pleased',cam:cam([.02,.98,-4.75],[.05,1.12,-4.65],[.26,.74,-6.45],[.10,1.14,-6.60],36,38,-.02,.02),sh:[0,0,-6.5],snd:[['cupting',1,-5]]});
// ---- the charge. the right foot comes down on the frozen drop at t=0
const V=6.2,run0=t=>({...A.run(t*2.3+.02,{}),lean:.46});
export const slip=(w,t,fin=null)=>{const z=t<0?.80-V*t:.80;let P=t<0?{...run0(t),p:[0,0,z],head:[0,.0,0]}:null,pins=[];
  if(t<0){pins=[{b:'legR',p:[ICE[0],AH(),ICE[2]],pitch:0,k:ss(-.16,-.02,t)}];guard(w,P,pins);return}
  const q=t,wob=Math.sin(q*9),fl=ss(.05,.55,q);const air={hk:.93,lean:.10,twist:.10*wob,lL:[.05+.16*wob,.10,.5,.12],lR:[-.18-.16*wob,.06,.6,.12],aL:{w:[.72,.36+.16*wob,.30],f:[.4,.7,.3],a:[0,.3,-1],curl:OPEN,pole:[.4,-.3,-.9]},aR:{w:[.72,.36-.16*wob,.30],f:[.4,.7,.3],a:[0,.3,-1],curl:OPEN,pole:[.4,-.3,-.9]},head:[0,-1.00,0]};
  P={...act([[0,{...run0(0)}],[.42,air]],q),p:[0,0,z],rx:1.38*fl,y:.25*ss(.05,.5,q)};pins=q<.22?[{b:'legR',p:[ICE[0],AH()+1.5*q*q,ICE[2]+4.2*q],pitch:.9*ss(0,.2,q),k:1-ss(.10,.22,q)}]:[];
  guard(w,P,pins);const br=add(w.gH,[0,.12,-.16]),to=mixv([0,2.05,-1.6],FK,ss(.0,TF,q)*.5+.5*clamp(q/TF)),k=ss(.02,.45,q);P.p=add(P.p,mul(sub(to,br),k));guard(w,P,pins);w.brow=add(w.gH,[0,.12,-.16])};
const calm={...H.stand,p:HS,head:[.30,.02,0]};
SC.slip=(w,t)=>{yard(w,0);scars();ice(w);const fing=t>.25;slip(w,Math.min(t,TF));
  const back=t<-.02,ck=[1.45,1.5,1.5,1.5,1.0];
  hero(w,{...(back?{...calm,yaw:PI,head:[0,.05,0]}:calm),cup:true,sip:tr(t,[[-3,1],[.62,1],[.86,0]])},!back&&t>.62?[{b:'armR',p:add(FK,[.0,-.034,-.158]),f:[0,0,1],a:[0,1,0],k:ss(.62,.90,t),curl:ck,pole:[-.6,-.8,-.2]}]:[]);
  const L=[];for(let j=0;j<5;j++){const k=Math.floor((Math.min(t,0)+6)*4.6)-j,t0=k/4.6-6;if(t<.7)L.push({k:'puff',t:t0,p:[0,0,.80-V*t0],n:26,r:1.2,s:.18,d:[0,.4,1.8],life:.9,seed:510+k%40},{k:'plate',t:t0,p:[0,0,.80-V*t0],n:16,v:1.5,up:3.0,s:.09,d:[0,.3,1.8],life:1.2,seed:560+k%40})}
  if(t>=0)L.push({k:'shard',t:.0,p:[ICE[0],.03,ICE[2]],n:16,v:1.2,up:1.8,s:.010,r0:.12,life:.8,seed:520});fx(w,t,L)};
shot('he comes',36,{size:'close front, deep',sc:'slip',m:lin(-1.62,-.40),face:'sip',cam:cam([.95,1.30,-8.05],[.72,1.34,-7.75],[.10,1.42,-5.7],[.06,1.46,-5.7],36,38,.02,-.03),shakeC:.35,sh:[0,0,-4],snd:[['gsteps',0,0]]});
shot('feet',10,{size:'low tracking',sc:'slip',m:lin(-.62,-.20),face:'sip',smear:[0,.6],lines:1,cam:(w,u)=>{const z=w.gP[2];W.setCam(w,[2.9,.35,z-1.0],[0,.75,z+.1],29,.08)},shakeC:1.6,snd:[['gsteps',0,2]]});
shot('its face',10,{size:'close front',sc:'slip',m:lin(-.46,-.06),face:'sip',mood:'red',lines:2,cam:(w,u)=>W.setCam(w,add(w.gH,[.55,-.55,-2.3+.5*u]),add(w.gH,[0,-.05,0]),33,-.06+.08*u),shakeC:1.2,snd:[['rise',0,0]]});
shot('ice',12,{size:'macro',sc:'slip',m:(u,k)=>k<7?-.13+k*.018:(k-6)*.028,face:'sip',cam:cam([1.55,.30,-.75],[1.45,.26,-.60],[.36,.13,.36],[.36,.14,.50],33,35,.05,-.04),shakeT:0,shakeK:1.2,snd:[['slip',6,2]]});
shot('hangs',48,{size:'wide side slow',sc:'slip',m:(u,k)=>mix(.17,.60,1-Math.pow(1-u,1.6)),face:'sip',cam:cam([5.7,1.10,-1.2],[5.4,1.15,-1.7],[0,1.38,-3.0],[0,1.36,-3.5],37,35,-.03,.02),wind:.05,snd:[['hush',0,0]]});
shot('sip',18,{size:'close',sc:'slip',m:lin(.60,.90),face:u=>u<.40?'sip':'bored',cam:cam([1.65,1.42,-4.55],[1.45,1.44,-4.45],[.02,1.36,-5.40],[.02,1.38,-5.30],33,35,.02,-.01),wind:.05,snd:[['ahh',7,-4]]});
shot('finger again',16,{size:'extreme close',sc:'slip',m:lin(.92,TF),face:'bored',cam:cam([1.12,1.50,-5.18],[.96,1.48,-5.12],[.0,1.42,-5.0],[.0,1.42,-4.98],37,39,-.04,.02),wind:.05,snd:[['tension',0,-6]]});
// ---- flick. contact at 0
SC.flick=(w,t)=>{yard(w,0);scars();ice(w);const q=Math.max(0,t);slip(w,TF);const c=w.gP;
  if(q>0){const s=q<.10?0:q-.10,o=[0,3*s+26*s*s,.05*Math.min(1,q/.1)+30*s+16*s*s];const base={hk:.93,lean:-.30+.6*Math.sin(s*11),lL:[.3,.12,.3,.16],lR:[-.25,.1,.5,.16],aL:{w:[.75,.45,.35],f:[.5,.7,.3],a:[0,.3,-1],curl:OPEN},aR:{w:[.70,.55,.35],f:[.5,.7,.3],a:[0,.3,-1],curl:OPEN},head:[0,-1.0-.35*ss(0,.08,q),0]};
    guard(w,{...base,rx:1.38-11*s,p:[0,0,0]});const d=sub(add(c,o),w.gP);guard(w,{...base,rx:1.38-11*s,p:[0,0,0],y:0,p:d})}
  hero(w,{...calm,cup:true,sip:0,twist:t>0?.18:0,head:[.30,-.12*ss(.1,.5,t),0]},[{b:'armR',p:add(FK,[.0,-.034,-.158+(t>0?.03:0)]),f:[0,.04,1],a:[0,1,0],k:1-ss(.7,1.1,t),curl:t>=0?[0,1.5,1.5,1.5,1.1]:[1.45,1.5,1.5,1.5,1.0],pole:[-.6,-.8,-.2]}]);
  cr(5,0,-4.6,2.4*out(Math.max(0,t)*18));fx(w,t,[{k:'puff',t:0,p:[0,.05,-4.8],n:120,r:3.4,r0:.6,s:.18,h:.3,life:1,seed:601},{k:'plate',t:0,p:[0,.02,-4.4],n:100,v:2,up:5,d:[0,.3,2.4],s:.10,r0:1,life:2,seed:602},{k:'puff',t:.10,p:[0,1.4,-3.8],n:50,r:1.2,r0:.4,s:.16,h:.4,d:[0,.8,5],life:.8,seed:603}])};
shot('flick',5,{size:'side',sc:'flick',m:()=>.0005,face:'bored',imp:{at:()=>FK,r:150},cam:cam([4.4,1.1,-4.1],[4.4,1.1,-4.1],[0,1.45,-3.9],[0,1.45,-3.9],27),snd:[['flick',0,3]]});
shot('flick slow',12,{size:'side',sc:'flick',m:(u,k)=>.002+k/24*.62,face:'bored',shake:3,wash:.5,burst:()=>FK,br:150,cam:cam([4.4,1.1,-4.1],[4.8,1.0,-4.3],[0,1.45,-3.9],[0,1.7,-3.2],27,29,0,.05),post:(w,c,t,u,k)=>{sring(w,c,FK,k/9,1.4);gring(w,c,[0,.03,-4.6],.5+8*Math.sqrt(k/11),30*(1-k/11),1-k/12)}});
const SKY=(w)=>w.gP;
shot('gone',40,{size:'low wide, sky',sc:'flick',m:(u,k)=>k<17?.16+k/24:.16+17/24+(k-17)/24,face:'calm',cam:(w,u)=>W.setCam(w,[.95,.62,-7.75],[.0,1.40+1.15*E(clamp(u*1.9)),-4.2],37,-.03),shakeC:.1,post:(w,c,t,u,k)=>{const P=[0,0,0];if(k<20)w.sky=0;const s=k-20;if(s>=0&&s<12){const q=w.H/1080,[x,y]=W.project(w,flyAt(.16+20/24)),a=Math.sin(s/11*PI);c.save();c.translate(x,y);c.rotate(s*.05);c.fillStyle='#fffbe6';for(const[r,l,b]of[[0,190,11],[PI/2,190,11],[PI/4,80,8],[-PI/4,80,8]]){c.save();c.rotate(r);c.beginPath();c.moveTo(-l*a*q,0);c.lineTo(0,b*a*q);c.lineTo(l*a*q,0);c.lineTo(0,-b*a*q);c.fill();c.restore()}c.restore()}},snd:[['whooshup',0,0],['twinkle',20,0]]});
let G0=null;const flyAt=t=>{const s=t-.10;return add(G0||[0,1.4,-2.6],[0,3*s+26*s*s,.05+30*s+16*s*s])};
{const f=SC.flick;SC.flick=(w,t,o,u,k)=>{f(w,t);slipP(w);if(o.name==='gone'&&k>=20)w.gu.g.visible=false}}
function slipP(w){if(!G0){const v=w.gu.g.visible;G0=[0,1.45,-2.7];w.gu.g.visible=v}}
// ---- quiet
SC.calm=(w,t)=>{yard(w,0);scars();ice(w,.22);cr(5,0,-4.6,2.4);w.gu.g.visible=false;const tm=t>1.0?(t-1.0)*.004:0;hero(w,{...H.stand,cup:true,p:[0,0,0],yaw:PI-.55,sip:tr(t,[[0,0],[.35,0],[.75,1],[9,1]]),head:[0,.04,0]});fx(w,t,[])};
shot('quiet',55,{size:'very wide',sc:'calm',m:(u,k)=>k/24,face:'calm',mood:'calm',cam:cam([1.5,2.0,-13.2],[.95,1.55,-11.4],[-.05,1.15,0],[-.02,1.12,0],33,43,0,0),wind:.12,snd:[['wind',0,-4],['ahh',30,-8]]});
SC.ripple=(w,t)=>{yard(w,0);w.gu.g.visible=false;hero(w,{...H.stand,cup:true,sip:0,p:[0,Math.exp(-((t%.5))*14)*.010,0],head:[.2,.35,0]});fx(w,t,[])};
shot('ripples',22,{size:'macro',sc:'ripple',m:(u,k)=>k/24,face:'calm',mood:'calm',cam:(w,u)=>{const c=w.cupP;W.setCam(w,add(c,[-.10,.42,.20]),add(c,[0,.02,0]),40+3*u,.03)},post:(w,c,t)=>{const a=t%.5,R=.034*CS;for(const d of[0,.07]){const r=clamp((a-d)/.30);if(r>0&&r<1)gring(w,c,add(w.cupP,[0,.022*CS,0]),R*.92*r,12*(1-r)+3,1-r*.8,'#ffe2ac')}},snd:[['farstep',0,-3],['farstep',12,0]]});
// a second one, bigger - and the first picture again
SC.again=(w,t)=>{const p=[0,0,3.35];U.uCr.value.forEach(c=>c.set(0,0,0));guard(w,act([[-2.2,{...G.stand,p}],[-1.5,{...G.stand,p}],[-.80,{...G.wind,p}],[-.16,{...G.wind,p:[0,0,3.30],twist:-1.12}]],t));hero(w,{...H.stand,sip:tr(t,[[-1.6,0],[-.9,1]]),p:[0,0,0],head:[tr(t,[[-1.5,.35],[-.8,.80]]),.02,0]});fx(w,t,[])};
shot('again',34,{size:'low wide',sc:'again',m:lin(-1.95,-1.10),face:u=>u<.6?'bored':'calm',mood:u=>u<.35?'dusk':'red',cam:cam([.85,.40,-2.6],[.75,.45,-2.35],[.10,1.75,1.5],[.08,1.85,1.5],30,29,-.04,.03),shakeT:-1.95,shakeK:1.4,txt:[['ENCORE','#fffaf0'],['?','#ffc93f']],txtAt:7,snd:[['growl',0,0],['voice3',7,0]]});
shot('loop',11,{size:'close front',sc:'again',m:lin(-.62,-.155),face:'sip',cam:cam([2.55,1.02,1.55],[2.55,1.02,1.55],[-.02,1.50,.92],[-.02,1.50,.92],36,36,-.09,-.09),snd:[['rise',0,-6]]});
