import * as T from 'three'; import {V} from './shade.js';
// surface nets mesher over a list of tagged primitives
export const cap=(a,b,ra,rb,bone,k=.03)=>{const ab=b.clone().sub(a),L=ab.lengthSq();return{bone,k,d:p=>{const x=p.x-a.x,y=p.y-a.y,z=p.z-a.z;let t=(x*ab.x+y*ab.y+z*ab.z)/L;t=t<0?0:t>1?1:t;const X=x-ab.x*t,Y=y-ab.y*t,Z=z-ab.z*t;return Math.sqrt(X*X+Y*Y+Z*Z)-(ra+(rb-ra)*t)}}};
export const ell=(c,r,bone,k=.03)=>({bone,k,d:p=>{const x=(p.x-c.x)/r.x,y=(p.y-c.y)/r.y,z=(p.z-c.z)/r.z;const l=Math.sqrt(x*x+y*y+z*z);const m=Math.sqrt((x/r.x)**2+(y/r.y)**2+(z/r.z)**2);return m<1e-6?-Math.min(r.x,r.y,r.z):l*(l-1)/m}});
export const rbox=(c,h,r,bone,k=.02)=>({bone,k,d:p=>{const x=Math.abs(p.x-c.x)-h.x+r,y=Math.abs(p.y-c.y)-h.y+r,z=Math.abs(p.z-c.z)-h.z+r;return Math.hypot(Math.max(x,0),Math.max(y,0),Math.max(z,0))+Math.min(Math.max(x,y,z),0)-r}});
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
export function field(prims,grow=0,cuts=[]){return p=>{let d=9;for(const q of prims)d=smin(d,q.d(p),q.k);d-=grow;for(const c of cuts)d=-smin(-d,-c(p),.012);return d}}
export function mesh(f,mn,mx,s,prims,kW=.022){
 const nx=Math.ceil((mx.x-mn.x)/s)+1,ny=Math.ceil((mx.y-mn.y)/s)+1,nz=Math.ceil((mx.z-mn.z)/s)+1,g=new Float32Array(nx*ny*nz),p=V();
 const I=(i,j,k)=>i+nx*(j+ny*k);for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){p.set(mn.x+i*s,mn.y+j*s,mn.z+k*s);g[I(i,j,k)]=f(p)}
 const vi=new Int32Array(g.length).fill(-1),P=[],Nn=[],ix=[];
 const E=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let n=0,x=0,y=0,z=0;const v=[];for(let c=0;c<8;c++)v.push(g[I(i+(c&1),j+(c>>1&1),k+(c>>2))]);
  for(const[a,b]of E)if((v[a]<0)!==(v[b]<0)){const t=v[a]/(v[a]-v[b]);x+=(a&1)+((b&1)-(a&1))*t;y+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;z+=(a>>2)+((b>>2)-(a>>2))*t;n++}
  if(n){vi[I(i,j,k)]=P.length/3;P.push(mn.x+(i+x/n)*s,mn.y+(j+y/n)*s,mn.z+(k+z/n)*s)}}
 const q=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?ix.push(a,b,c,a,c,d):ix.push(a,c,b,a,d,c)};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const o=g[I(i,j,k)]<0;
  if(o!==(g[I(i+1,j,k)]<0))q(vi[I(i,j-1,k-1)],vi[I(i,j,k-1)],vi[I(i,j,k)],vi[I(i,j-1,k)],o);
  if(o!==(g[I(i,j+1,k)]<0))q(vi[I(i-1,j,k-1)],vi[I(i-1,j,k)],vi[I(i,j,k)],vi[I(i,j,k-1)],o);
  if(o!==(g[I(i,j,k+1)]<0))q(vi[I(i-1,j-1,k)],vi[I(i,j-1,k)],vi[I(i,j,k)],vi[I(i-1,j,k)],o)}
 const e=s*.5,a=V();for(let i=0;i<P.length;i+=3){const q=(x,y,z)=>f(a.set(P[i]+x,P[i+1]+y,P[i+2]+z));let x=q(e,0,0)-q(-e,0,0),y=q(0,e,0)-q(0,-e,0),z=q(0,0,e)-q(0,0,-e),l=Math.hypot(x,y,z)||1;Nn.push(x/l,y/l,z/l)}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));G.setIndex(ix);
 if(prims){const si=[],sw=[];for(let i=0;i<P.length;i+=3){a.set(P[i],P[i+1],P[i+2]);const m={};let dm=9;const ds=prims.map(q=>{const d=q.d(a);if(d<dm)dm=d;return d});prims.forEach((q,n)=>{const w=Math.exp(-(ds[n]-dm)/kW);m[q.bone]=Math.max(m[q.bone]||0,w)});
   const L=Object.entries(m).sort((x,y)=>y[1]-x[1]).slice(0,4);while(L.length<4)L.push([0,0]);const s=L.reduce((t,x)=>t+x[1],0);L.forEach(x=>{si.push(+x[0]);sw.push(x[1]/s)})}
  G.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));G.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4))}
 return G}
