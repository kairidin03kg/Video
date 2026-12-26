// Distance-function meshing, block meshes, small vector helpers
export const V=(x,y,z)=>[x,y,z];
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
export const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const len=a=>Math.hypot(a[0],a[1],a[2]), norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
export const mix=(a,b,t)=>a+(b-a)*t, mixv=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// 3x3 matrices as column triplets [cx,cy,cz]
export const I3=[[1,0,0],[0,1,0],[0,0,1]];
export const mv=(M,v)=>[M[0][0]*v[0]+M[1][0]*v[1]+M[2][0]*v[2],M[0][1]*v[0]+M[1][1]*v[1]+M[2][1]*v[2],M[0][2]*v[0]+M[1][2]*v[1]+M[2][2]*v[2]];
export const mm=(A,B)=>[mv(A,B[0]),mv(A,B[1]),mv(A,B[2])];
export const mt=M=>[[M[0][0],M[1][0],M[2][0]],[M[0][1],M[1][1],M[2][1]],[M[0][2],M[1][2],M[2][2]]];
export function axis(a,t){a=norm(a);const c=Math.cos(t),s=Math.sin(t),k=1-c,[x,y,z]=a;return[[c+x*x*k,y*x*k+z*s,z*x*k-y*s],[x*y*k-z*s,c+y*y*k,z*y*k+x*s],[x*z*k+y*s,y*z*k-x*s,c+z*z*k]]}
export const euler=(yaw=0,pitch=0,roll=0)=>mm(axis([0,1,0],yaw),mm(axis([1,0,0],pitch),axis([0,0,1],roll)));
export function frame(d,p){d=norm(d);p=norm(sub(p,mul(d,dot(p,d))));return[d,p,cross(d,p)]}

function prim(q,x,y,z){
  if(q.t==='cap'){const a=q.a,bx=q.b[0]-a[0],by=q.b[1]-a[1],bz=q.b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2];
    let h=(px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz);h=h<0?0:h>1?1:h;return Math.hypot(px-bx*h,py-by*h,pz-bz*h)-(q.ra+(q.rb-q.ra)*h)}
  let px=x-q.c[0],py=y-q.c[1],pz=z-q.c[2];
  if(q.M){const m=q.M,a=px*m[0][0]+py*m[0][1]+pz*m[0][2],b=px*m[1][0]+py*m[1][1]+pz*m[1][2],c=px*m[2][0]+py*m[2][1]+pz*m[2][2];px=a;py=b;pz=c}
  if(q.t==='ell'){const r=q.r,k0=Math.hypot(px/r[0],py/r[1],pz/r[2]),k1=Math.hypot(px/r[0]/r[0],py/r[1]/r[1],pz/r[2]/r[2]);return k1<1e-9?-Math.min(...r):k0*(k0-1)/k1}
  const h=q.h,rd=q.rd,ax=Math.abs(px)-h[0]+rd,ay=Math.abs(py)-h[1]+rd,az=Math.abs(pz)-h[2]+rd;
  return Math.hypot(Math.max(ax,0),Math.max(ay,0),Math.max(az,0))+Math.min(Math.max(ax,ay,az),0)-rd}
export const cap=(bone,a,b,ra,rb=ra)=>({t:'cap',bone,a,b,ra,rb});
export const ell=(bone,c,r,M)=>({t:'ell',bone,c,r,M});
export const box=(bone,c,h,rd,M)=>({t:'box',bone,c,h,rd,M});
export function field(prims,k,grow=0,cut){return(x,y,z)=>{let s=0,m=1e9;const d=[];for(const q of prims){const v=prim(q,x,y,z);d.push(v);if(v<m)m=v}
  if(k>0){for(const v of d){const e=(m-v)/k;if(e>-12)s+=Math.exp(e)}m-=k*Math.log(s)}m-=grow;return cut?cut(x,y,z,m):m}}
// surface nets
// a person is sculpted once: the server of page.js keeps the result under the version of the source files (?mc=) and the order of the pieces
const MCV=typeof location!=='undefined'&&new URLSearchParams(location.search).get('mc');
export const MC={n:null,i:0};
export function mesh(prims,o={}){if(!MCV||!MC.n)return mesh_(prims,o);let h=5381;for(const c of JSON.stringify([prims,o.k,o.cell,o.pad,o.grow]))h=(h*33^c.charCodeAt(0))>>>0;const url=`/meshcache/${MCV}/${MC.n}-${MC.i++}-${h.toString(36)}`;
  try{const x=new XMLHttpRequest();x.open('GET',url,false);x.overrideMimeType('text/plain; charset=x-user-defined');x.send();if(x.status===200){const s=x.responseText,b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);const d=new DataView(b.buffer),L=d.getUint32(0,true),H=JSON.parse(new TextDecoder().decode(b.subarray(4,4+L)));let q=4+L;const N=H.N,f=n=>{const r=new Float32Array(b.buffer.slice(q,q+n*4));q+=n*4;return r},pos=f(N*3),nor=f(N*3),ww=f(N*4),col=f(N*3),idx=new Uint32Array(b.buffer.slice(q,q+H.I*4));q+=H.I*4;return{pos,nor,idx,bones:H.bones,wi:b.slice(q,q+N*4),ww,col,rigid:false}}}catch(e){}
  const m=mesh_(prims,o),head=new TextEncoder().encode(JSON.stringify({N:m.pos.length/3,I:m.idx.length,bones:m.bones})),l=new Uint8Array(4);new DataView(l.buffer).setUint32(0,head.length,true);fetch(url,{method:'POST',body:new Blob([l,head,m.pos,m.nor,m.ww,m.col,m.idx,m.wi])}).catch(()=>{});return m}
function mesh_(prims,{k=.012,grow=0,cut,cell=.008,wk=.018,pad=.05,color=()=>[1,1,1]}={}){
  const f=field(prims,k,grow,cut),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
  for(const q of prims){const ps=q.t==='cap'?[[q.a,q.ra],[q.b,q.rb]]:[[q.c,q.t==='ell'?Math.max(...q.r):len(q.h)]];
    for(const[p,r]of ps)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]-r-grow);hi[i]=Math.max(hi[i],p[i]+r+grow)}}
  for(let i=0;i<3;i++){lo[i]-=pad*.5;hi[i]+=pad*.5}
  const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/cell)+1),[nx,ny,nz]=n,g=new Float32Array(nx*ny*nz),id=(i,j,l)=>i+nx*(j+ny*l);
  for(let l=0;l<nz;l++)for(let j=0;j<ny;j++){for(let i=0;i<nx;){const v=f(lo[0]+i*cell,lo[1]+j*cell,lo[2]+l*cell);g[id(i,j,l)]=v;
      // skip through empty space conservatively
      let sk=Math.floor(Math.abs(v)*.6/cell)-2;i++;while(sk-->0&&i<nx){g[id(i,j,l)]=v;i++}}}
  const vi=new Int32Array(nx*ny*nz).fill(-1),pos=[],idx=[];
  const C=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for(let l=0;l<nz-1;l++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0;const v=[];for(let c=0;c<8;c++){const q=g[id(i+C[c][0],j+C[c][1],l+C[c][2])];v.push(q);if(q<0)m|=1<<c}
    if(m===0||m===255)continue;let s=[0,0,0],c=0;for(const[a,b]of E){if((v[a]<0)===(v[b]<0))continue;const t=v[a]/(v[a]-v[b]);for(let q=0;q<3;q++)s[q]+=C[a][q]+(C[b][q]-C[a][q])*t;c++}
    vi[id(i,j,l)]=pos.length/3;pos.push(lo[0]+(i+s[0]/c)*cell,lo[1]+(j+s[1]/c)*cell,lo[2]+(l+s[2]/c)*cell)}
  const quad=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?idx.push(a,b,c,a,c,d):idx.push(a,c,b,a,d,c)};
  for(let l=1;l<nz-1;l++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=g[id(i,j,l)]<0;
    if(s!==(g[id(i+1,j,l)]<0))quad(vi[id(i,j-1,l-1)],vi[id(i,j,l-1)],vi[id(i,j,l)],vi[id(i,j-1,l)],s);
    if(s!==(g[id(i,j+1,l)]<0))quad(vi[id(i-1,j,l-1)],vi[id(i-1,j,l)],vi[id(i,j,l)],vi[id(i,j,l-1)],s);
    if(s!==(g[id(i,j,l+1)]<0))quad(vi[id(i-1,j-1,l)],vi[id(i,j-1,l)],vi[id(i,j,l)],vi[id(i-1,j,l)],s)}
  const N=pos.length/3,nor=new Float32Array(N*3),bones=[...new Set(prims.map(p=>p.bone))],wi=new Uint8Array(N*4),ww=new Float32Array(N*4),col=new Float32Array(N*3),e=cell*.5;
  for(let v=0;v<N;v++){let x=pos[v*3],y=pos[v*3+1],z=pos[v*3+2];
    let q=norm([f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)]);const d=clamp(f(x,y,z),-cell,cell);
    x-=q[0]*d;y-=q[1]*d;z-=q[2]*d;pos[v*3]=x;pos[v*3+1]=y;pos[v*3+2]=z;nor.set(q,v*3);
    const w={};let m=1e9;const ds=prims.map(p=>{const t=prim(p,x,y,z);m=Math.min(m,t);return t});prims.forEach((p,i)=>{w[p.bone]=Math.max(w[p.bone]||0,Math.exp((m-ds[i])/(p.wk||wk)))});
    const o=Object.entries(w).sort((a,b)=>b[1]-a[1]).slice(0,4);const S=o.reduce((a,b)=>a+b[1],0);o.forEach(([b,t],i)=>{wi[v*4+i]=bones.indexOf(b);ww[v*4+i]=t/S});col.set(color(x,y,z),v*3)}
  return{pos:new Float32Array(pos),nor,idx:new Uint32Array(idx),bones,wi,ww,col,rigid:false}}
export function smoothNormals(pos,nor){const m=new Map(),k=i=>Math.round(pos[i*3]*2e3)+','+Math.round(pos[i*3+1]*2e3)+','+Math.round(pos[i*3+2]*2e3),n=pos.length/3,ks=[];
  for(let i=0;i<n;i++){const q=k(i);ks.push(q);const a=m.get(q)||[0,0,0,new Set()];const h=[0,1,2].map(j=>nor[i*3+j].toFixed(2)).join();if(!a[3].has(h)){a[3].add(h);for(let j=0;j<3;j++)a[j]+=nor[i*3+j]}m.set(q,a)}
  const o=new Float32Array(n*3);for(let i=0;i<n;i++)o.set(norm(m.get(ks[i])),i*3);return o}
