// Poses and camera moves shared by the chapters
import {mood as setMood,w,A,M,FPS,put,at,head,palm,talk,blink,cam,crack,E,K,f} from '../maman.js';
const{add,sub,mul,norm,cross,len,mix,mixv,clamp,ss,euler,mv}=M;
export const dir=y=>[Math.sin(y),0,Math.cos(y)];
// arm to a place in the world: p = where the middle of the palm is, fw = where fingers point, n = where the palm looks
export const hand=(s,p,fw,n,curl=[.25,.25,.25,.3,.2],pole)=>{fw=norm(fw);n=norm(sub(n,mul(fw,M.dot(n,fw))));const a=s==='L'?cross(n,fw):cross(fw,n);return{world:{wrist:sub(sub(p,mul(fw,.055)),mul(n,.02)),f:fw,a,pole:pole||[s==='L'?.4:-.4,-.8,-.5]},curl}};
export const G=[1.35,1.4,1.4,1.4,.9];
// arms in the body's own space
export const UP={w:[.20,.72,.10],f:[.1,1,.1],a:[-1,.1,.1],pole:[.9,-.1,-.3],curl:[.1,.08,.08,.1,.1]},PALMUP={w:[.34,-.50,.40],f:[.6,.1,.8],a:[.8,.1,-.6],pole:[.4,-.9,-.5],curl:[.2,.2,.25,.3,.1]},POINT={w:[.0,.05,.72],f:[0,.05,1],a:[0,1,0],pole:[.6,-.8,-.2],curl:[0,1.4,1.4,1.4,1]},BACK={w:[.02,-.72,-.30],f:[-.6,-.6,-.3],a:[-.3,.2,-1],pole:[.8,-.1,-.9]},STRAP={w:[-.12,-.12,.36],f:[-.55,.75,.25],a:[.2,.3,-.9],pole:[.6,-1,-.1],curl:G},HIP={w:[.12,-.56,.10],f:[-.75,-.35,.3],a:[-.2,.6,.75],pole:[1,-.2,-.6]},FISTDN={w:[.16,-.92,.10],f:[.05,-1,.1],a:[-.15,.12,1],curl:[1.35,1.4,1.4,1.4,1]},CHEER={w:[.34,.86,.12],f:[.2,1,.1],a:[-1,.1,.2],pole:[1,.2,-.2],curl:[1.35,1.4,1.4,1.4,1]},CHEST={w:[-.42,-.28,.42],f:[-.9,.25,.1],a:[.2,.95,.1],pole:[.6,-1,-.1]},FACEP={w:[-.10,.30,.42],f:[-.35,.9,.1],a:[-.8,-.3,.4],pole:[.7,-.8,.1],curl:[.25,.25,.3,.35,.2]},LAPS={w:[-.02,-.72,.42],f:[-.1,-.45,.9],a:[-.9,.2,0],pole:[.8,-.3,-.6]},TABLE={w:[-.08,-.52,.52],f:[-.35,-.15,.9],a:[-.9,.1,-.3],pole:[.8,-.5,-.6]},SCARE={w:[.05,-.10,.50],f:[.1,1,.25],a:[-1,.1,.2],pole:[.6,-1,-.2],curl:[.35,.3,.35,.4,.2]},DOWN={w:[.15,-.95,.09],f:[.12,-1,.14],a:[-.15,.12,1]};
export const SHRUG={aL:PALMUP,aR:PALMUP,head:[.05,.02,.12]},SIT={hk:.585,hz:-.02,lL:[.56,0,0],lR:[.52,0,0],aL:LAPS,aR:LAPS},KNEEL={hk:.50,hz:.02,lL:[.42,0,0],lR:[-.50,.06,1.2],lean:.12},FALL={hk:.145,hz:-.05,lean:-.22,lL:[.93,.10,-.75,.10],lR:[.88,.04,-.6,.12],aL:{w:[.34,-.70,-.30],f:[.35,-.8,-.3],a:[-.2,.1,1],pole:[.6,.1,-1]},aR:{w:[.34,-.70,-.30],f:[.35,-.8,-.3],a:[-.2,.1,1],pole:[.6,.1,-1]}},CROUCH={hk:.52,lean:.45,lL:[.12,0,0,.06],lR:[.02,0,0,.06],aL:{w:[.25,-.60,-.50],f:[.1,-.8,-.6],a:[-.15,.3,1]},aR:{w:[.25,-.60,-.50],f:[.1,-.8,-.6],a:[-.15,.3,1]}},FLY={hk:1,lean:-.02,lL:[.18,.30,.55],lR:[-.12,.10,.75],aL:{w:[.55,.62,.05],f:[.5,.9,0],a:[-.8,.4,.2],pole:[.6,-.6,-.6]},aR:{w:[.55,.62,.05],f:[.5,.9,0],a:[-.8,.4,.2],pole:[.6,-.6,-.6]}},PULL={hk:.80,lean:-.38,lL:[.55,0,-.12],lR:[-.12,0,.10]};
export const br=t=>({hk:.985-.006*(.5+.5*Math.sin(t*2.6))});// breathing
export const B=A.blend,W2=A.STRIDE.walk*.69,R2=A.STRIDE.run*.69;
// walking in a straight line: starts at p when t=t0; returns {pose, ph, p}
export function walkTo(t,t0,p,yaw,rate=1,S=1,o={},stop=1e9){const d=dir(yaw),tt=Math.min(t,stop)-t0,ph=tt*rate+(o.ph||0),q=add(p,mul(d,tt*rate*W2*S)),P=A.walk(ph,{...o,p:q,yaw});const k=ss(stop-.12,stop+.12,t);return{P:k>0?{...B(P,{...o,p:q,yaw,...br(t)},k)}:P,ph,p:q}}
export function runTo(t,t0,p,yaw,rate=1.7,S=1,o={}){const d=dir(yaw),ph=(t-t0)*rate+(o.ph||0),q=add(p,mul(d,(t-t0)*rate*R2*S*1.2)),P=A.run(ph,{...o,p:add(q,[0,.03*Math.max(0,Math.cos(12.566*(ph-.42))),0]),yaw});return{P,ph,p:q}}
// cracks under the last eight steps of a heavy walker
export function trail(t,t0,p,yaw,rate,r=.35,ph0=0){const d=dir(yaw),sd=[d[2],0,-d[0]],n=Math.floor(((t-t0)*rate+ph0)*2),L=[];for(let i=0;i<8;i++){const k=n-i;if(k<0)break;const t1=t0+(k/2-ph0)/rate,q=add(add(p,mul(d,(k/2-ph0)*W2+.27)),mul(sd,k%2?-.1:.1));crack(i,q[0],q[2],r*(1-Math.exp(-(t-t1)*18)));if(i<3)L.push({k:'puff',t:t1,p:[q[0],q[1]+.02,q[2]],n:14,r:.34,r0:.06,s:.045,life:.6,seed:k+9})}return L}
// camera from a to b (position), looking from c to d, lens m to n; ez = share of the move done quickly at the start
export const mv2=(a,b,c,d=c,m=35,n=m,ez=E,roll=0,r2=roll)=>u=>{const k=ez(u);return[mixv(a,b,k),mixv(c,d,k),mix(m,n,k),mix(roll,r2,k)]};
export const lin=u=>u,punch=u=>.72*K(u*3.2)+.28*u,late=u=>u*u*u;
// camera in front of somebody's head: a = angle round it, r = distance, h = height above it
export const front=(p,yaw,a,r,h=0)=>add(p,[Math.sin(yaw+a)*r,h,Math.cos(yaw+a)*r]);
export const cf=(p,yaw,a0,a1,r0,r1,h=0,m=40,m2=m,ez=lin,dy=0)=>u=>{const k=ez(u);return[front(p,yaw,mix(a0,a1,k),mix(r0,r1,k),h),add(p,[0,dy,0]),mix(m,m2,k),0]};
export {setMood};
export const talkF=(e,i,t,o={})=>[{},{talk:talk(i,t),...o}];
export {add,sub,mul,norm,cross,len,mix,mixv,clamp,ss,euler,mv};
