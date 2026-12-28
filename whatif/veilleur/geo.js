// Shapes: vectors, tubes and locks that bend every frame, sculpted meshes.
import * as THREE from 'three';
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],mad=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(a[0],a[1],a[2]),norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},mix3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const rotAx=(v,k,a)=>{const c=Math.cos(a),s=Math.sin(a),d=dot(k,v)*(1-c),x=cross(k,v);return[v[0]*c+x[0]*s+k[0]*d,v[1]*c+x[1]*s+k[1]*d,v[2]*c+x[2]*s+k[2]*d]};
const geom=(n,idx)=>{const g=new THREE.BufferGeometry(),A=(k,s)=>{const a=new THREE.BufferAttribute(new Float32Array(n*s),s);g.setAttribute(k,a);return a.array};const o={g,p:A('position',3),n:A('normal',3),c:A('aCol',3),b:A('aBind',3),u:A('aUV',2),m:A('aMat',1),s:A('aSub',1)};g.setIndex(idx);return o};
export const touch=g=>{g.attributes.position.needsUpdate=true;g.attributes.normal.needsUpdate=true};
// a bundle of bent tubes with one drawing call. spec:{col,mat,sub,tip,len}
export class Strands{
 constructor(specs,rings=8,segs=8){this.N=specs.length;this.R=rings;this.S=segs;this.specs=specs;const vs=(rings+1)*(segs+1),I=[];for(let k=0;k<this.N;k++)for(let r=0;r<rings;r++)for(let s=0;s<segs;s++){const a=k*vs+r*(segs+1)+s,b=a+segs+1;I.push(a,b,a+1,b,b+1,a+1)}
  Object.assign(this,geom(this.N*vs,I));this.vs=vs;specs.forEach((q,k)=>{const L=q.len||1,rd=q.rad||.1;for(let r=0;r<=rings;r++)for(let s=0;s<=segs;s++){const i=k*vs+r*(segs+1)+s,a=s/segs*6.28319,v=r/rings;const cc=typeof q.col==='function'?q.col(v,a):q.col;this.c.set(cc,i*3);this.b.set([Math.cos(a)*rd+k*.37,v*L,Math.sin(a)*rd],i*3);this.u.set([s/segs+k*1.7,q.uvl?v*q.uvl:v],i*2);this.m[i]=q.mat??1;this.s[i]=q.sub??0}});this.mesh=null}
 // pts : (R+1) points, rad(v,a)->[rx,rz] or number, hint : direction of the flat side
 set(k,pts,rad,hint){const R=this.R,S=this.S,o0=k*this.vs;let T,X,Z;const fr=[];for(let r=0;r<=R;r++){T=norm(sub(pts[Math.min(R,r+1)],pts[Math.max(0,r-1)]));if(hint){Z=norm(mad(hint,T,-dot(hint,T)))}else if(!X){Z=norm(Math.abs(T[1])<.9?cross(T,[0,1,0]):cross(T,[1,0,0]))}else Z=norm(mad(Z,T,-dot(Z,T)));X=cross(T,Z);fr.push([T,X,Z])}
  for(let r=0;r<=R;r++){const v=r/R,[T,X,Z]=fr[r];for(let s=0;s<=S;s++){const a=s/S*6.28319,q=rad(v,a),rx=q.length?q[0]:q,rz=q.length?q[1]:q,i=(o0+r*(S+1)+s)*3,c=Math.cos(a),d=Math.sin(a);const e=mad(mul(X,c*rx),Z,d*rz);this.p[i]=pts[r][0]+e[0];this.p[i+1]=pts[r][1]+e[1];this.p[i+2]=pts[r][2]+e[2];
    const q1=rad(Math.min(1,v+.02),a),q0=rad(Math.max(0,v-.02),a),L=len(sub(pts[R],pts[0]))||1e-3;const dr=((q1.length?q1[0]:q1)-(q0.length?q0[0]:q0))/(L*(Math.min(1,v+.02)-Math.max(0,v-.02)));let nn=mad(mul(X,c/Math.max(rx,1e-5)*Math.min(rx,rz)),Z,d/Math.max(rz,1e-5)*Math.min(rx,rz));nn=norm(mad(norm(nn),T,-cl(dr,-4,4)));this.n[i]=nn[0];this.n[i+1]=nn[1];this.n[i+2]=nn[2]}}}
 done(){touch(this.g)}
}
// curve through points (Catmull-Rom), n+1 samples
export const curve=(P,n)=>{const o=[],m=P.length-1;for(let i=0;i<=n;i++){const x=i/n*m,k=Math.min(m-1,Math.floor(x)),t=x-k,a=P[Math.max(0,k-1)],b=P[k],c=P[k+1],d=P[Math.min(m,k+2)];const f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([f(0),f(1),f(2)])}return o};
// a bent limb with a round elbow
export const limb=(A,E,W,n,k=.32)=>{const a=mix3(E,A,k),b=mix3(E,W,k),L=[];const la=len(sub(a,A)),lb=len(sub(W,b)),lc=(len(sub(a,E))+len(sub(b,E)))*.8,T=la+lb+lc;for(let i=0;i<=n;i++){let s=i/n*T;if(s<la)L.push(mix3(A,a,s/la));else if(s<la+lc){const t=(s-la)/lc;L.push(mix3(mix3(a,E,t),mix3(E,b,t),t))}else L.push(mix3(b,W,Math.min(1,(s-la-lc)/lb)))}return L};
// two bones: where is the elbow
export const ik=(A,W,l1,l2,pole)=>{let d=sub(W,A),L=len(d);const M=(l1+l2)*.998;if(L>M){W=mad(A,d,M/L);d=sub(W,A);L=M}const u=norm(d),x=cl((l1*l1-l2*l2+L*L)/(2*L),-l1,l1),h=Math.sqrt(Math.max(0,l1*l1-x*x));let p=mad(pole,u,-dot(pole,u));p=norm(p);return{E:mad(mad(A,u,x),p,h),W}};
// signed distance helpers
export const sm=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
export const sx=(a,b,k)=>-sm(-a,-b,k);
export const ell=(p,c,r)=>{const x=(p[0]-c[0])/r[0],y=(p[1]-c[1])/r[1],z=(p[2]-c[2])/r[2],k0=Math.hypot(x,y,z),k1=Math.hypot(x/r[0],y/r[1],z/r[2]);return k1<1e-9?-Math.min(...r):k0*(k0-1)/k1};
export const cap=(p,a,b,ra,rb)=>{const ab=sub(b,a),t=cl(dot(sub(p,a),ab)/dot(ab,ab));return len(sub(p,mad(a,ab,t)))-mix(ra,rb,t)};
export const box=(p,c,h,r)=>{const x=Math.abs(p[0]-c[0])-h[0]+r,y=Math.abs(p[1]-c[1])-h[1]+r,z=Math.abs(p[2]-c[2])-h[2]+r;return Math.hypot(Math.max(x,0),Math.max(y,0),Math.max(z,0))+Math.min(Math.max(x,y,z),0)-r};
// surface nets : f(p)->distance, paint(p,n)->{c,m,s,u}
export function sculpt(f,lo,hi,h,paint){const nx=Math.ceil((hi[0]-lo[0])/h)+1,ny=Math.ceil((hi[1]-lo[1])/h)+1,nz=Math.ceil((hi[2]-lo[2])/h)+1,F=new Float32Array(nx*ny*nz),id=(i,j,k)=>i+nx*(j+ny*k);
 // coarse skip
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++){let i=0;while(i<nx){const d=f([lo[0]+i*h,lo[1]+j*h,lo[2]+k*h]);F[id(i,j,k)]=d;const sk=Math.floor(Math.abs(d)/h*.45);for(let q=1;q<sk&&i+q<nx;q++)F[id(i+q,j,k)]=d>0?d-q*h*.4:d+q*h*.4;i+=Math.max(1,sk)}}
 const V=[],map=new Int32Array(nx*ny*nz).fill(-1),I=[];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0,x=0,y=0,z=0,c=0;const v=[];for(let q=0;q<8;q++){const w=F[id(i+(q&1),j+(q>>1&1),k+(q>>2))];v.push(w);if(w<0)m|=1<<q}if(m===0||m===255)continue;for(let a=0;a<8;a++)for(const b of[1,2,4]){if(a&b)continue;const e=a|b;if((v[a]<0)===(v[e]<0))continue;const t=v[a]/(v[a]-v[e]);x+=(a&1)+(b===1?t:0);y+=(a>>1&1)+(b===2?t:0);z+=(a>>2)+(b===4?t:0);c++}map[id(i,j,k)]=V.length;V.push([lo[0]+(i+x/c)*h,lo[1]+(j+y/c)*h,lo[2]+(k+z/c)*h])}
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const a=F[id(i,j,k)]<0;const Q=(b,p,q,r,s)=>{if(a===b)return;const l=[map[p],map[q],map[r],map[s]];if(l.includes(-1))return;a?I.push(l[0],l[1],l[2],l[0],l[2],l[3]):I.push(l[0],l[2],l[1],l[0],l[3],l[2])};
  Q(F[id(i+1,j,k)]<0,id(i,j-1,k-1),id(i,j,k-1),id(i,j,k),id(i,j-1,k));Q(F[id(i,j+1,k)]<0,id(i-1,j,k-1),id(i-1,j,k),id(i,j,k),id(i,j,k-1));Q(F[id(i,j,k+1)]<0,id(i-1,j-1,k),id(i,j-1,k),id(i,j,k),id(i-1,j,k))}
 const o=geom(V.length,I),e=h*.6;V.forEach((p,i)=>{for(let q=0;q<2;q++){const d=f(p),g=[f([p[0]+e,p[1],p[2]])-f([p[0]-e,p[1],p[2]]),f([p[0],p[1]+e,p[2]])-f([p[0],p[1]-e,p[2]]),f([p[0],p[1],p[2]+e])-f([p[0],p[1],p[2]-e])],l=len(g)||1;var n=mul(g,1/l);if(Math.abs(d)<h)p=mad(p,n,-d*.9)}const q=paint(p,n);o.p.set(p,i*3);o.n.set(n,i*3);o.b.set(q.b||p,i*3);o.c.set(q.c,i*3);o.u.set(q.u||[p[0],p[1]],i*2);o.m[i]=q.m??1;o.s[i]=q.s??0});return o.g}
// any three geometry -> ours
export const own=(g,q)=>{g=g.index?g.toNonIndexed():g;if(!q.flat){g.deleteAttribute('uv');g=weld(g);g.computeVertexNormals()}const n=g.attributes.position.count,P=g.attributes.position.array,I=g.index?[...g.index.array]:[...Array(n).keys()],o=geom(n,I);o.p.set(P);o.n.set(g.attributes.normal.array);for(let i=0;i<n;i++){const p=[P[i*3],P[i*3+1],P[i*3+2]];o.c.set(typeof q.c==='function'?q.c(p):q.c,i*3);o.b.set(p,i*3);o.u.set(q.u?q.u(p):[Math.atan2(p[0],p[2])/6.283+.5,p[1]],i*2);o.m[i]=q.m??1;o.s[i]=q.s??0}return o.g};
const weld=g=>{const P=g.attributes.position.array,M=new Map,V=[],I=[];for(let i=0;i<P.length;i+=3){const k=[P[i],P[i+1],P[i+2]].map(x=>Math.round(x*2e4)).join();let j=M.get(k);if(j===undefined){j=V.length/3;M.set(k,j);V.push(P[i],P[i+1],P[i+2])}I.push(j)}const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(V,3));o.setIndex(I);return o};
export const moved=(g,M)=>{g=g.clone();g.applyMatrix4(M);return g};
export function merge(L){let n=0,m=0;for(const g of L){n+=g.attributes.position.count;m+=g.index.count}const I=new Uint32Array(m),o=geom(n,new THREE.BufferAttribute(I,1));let a=0,b=0;const K=['position','normal','aCol','aBind','aUV','aMat','aSub'];for(const g of L){for(const k of K){const s=g.attributes[k];o.g.attributes[k].array.set(s.array,a*s.itemSize)}const x=g.index.array;for(let i=0;i<x.length;i++)I[b+i]=x[i]+a;a+=g.attributes.position.count;b+=x.length}return o.g}
// a wedge of fur or hair as a small solid : root at 0, tip at +y, front +z
export const tuft=(L,w,t,bend=.3,seg=6,q={})=>{const S=new Strands([{col:q.c||[1,1,1],mat:q.m??4,sub:q.s??0,len:L,rad:w}],seg,7),pts=[];for(let i=0;i<=seg;i++){const v=i/seg;pts.push([0,L*v,bend*L*v*v])}S.set(0,pts,v=>{const k=(v<.3?.62+.38*Math.sin(v/.3*1.57):Math.max(0,Math.cos((v-.3)/.7*1.5708))**.8);return[w*k+.0004,t*k+.0004]},[0,0,1]);return S.g};
export const M4=(p,x,y,z,s=1)=>{const m=new THREE.Matrix4();m.set(x[0]*s,y[0]*s,z[0]*s,p[0],x[1]*s,y[1]*s,z[1]*s,p[1],x[2]*s,y[2]*s,z[2]*s,p[2],0,0,0,1);return m};
export const mesh=(g,m,cast=1)=>{const o=new THREE.Mesh(g,m);o.frustumCulled=false;if(cast)o.layers.enable(1);return o};
