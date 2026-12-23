import {V,add,sub,mul,dot,cross,len,norm,mix,clamp,I3,mv,mm,mt,axis,euler,frame} from './geo.js';
// One skeleton for everybody; D = dimensions. Bind pose: arms 45 degrees down, palms in, facing +z. Left = +x.
export class Skeleton{
  constructor(D){this.D=D;const o=this.o={pelvis:[0,D.hipY+.04*D.s,0],chest:[0,D.waistY,0],neck:[0,D.neckY,D.neckZ||0],head:[0,D.headY,D.headZ||0]};this.f={};
    for(const s of['L','R']){const m=s==='L'?1:-1,d=norm([m*.7,-.714,0]);o['uarm'+s]=[m*D.shX,D.shY,0];o['farm'+s]=add(o['uarm'+s],mul(d,D.ua));const w=o['hand'+s]=add(o['farm'+s],mul(d,D.fa));
      const F={f:d,a:[0,0,1],n:norm([-m*.714,-.7,0])};this.f[s]=F;const h=D.hs,P=(f,a,n)=>add(w,add(mul(F.f,f*h),add(mul(F.a,a*h),mul(F.n,n*h))));
      this.f[s].P=P;const L=[.072,.082,.076,.058],A=[.0345,.0115,-.0115,-.0345];
      this.f[s].seg=[];for(let i=0;i<4;i++){let x=.086;for(let j=0;j<3;j++){const l=L[i]*[.42,.32,.26][j];o['f'+i+j+s]=P(x,A[i],0);F.seg.push(['f'+i+j+s,P(x,A[i],0),P(x+l,A[i],0),i,j]);x+=l}}
      const td=[.72,.69];o['t0'+s]=P(.022,.034,.004);o['t1'+s]=P(.022+.036*td[0],.034+.036*td[1],.006);F.seg.push(['t0'+s,o['t0'+s],o['t1'+s],4,0],['t1'+s,o['t1'+s],P(.022+.066*td[0],.034+.066*td[1],.006),4,1]);
      F.td=norm(add(mul(F.f,td[0]),mul(F.a,td[1])));
      o['thigh'+s]=[m*D.hipX,D.hipY,0];o['shin'+s]=[m*D.hipX,D.hipY-D.th,0];o['foot'+s]=[m*D.hipX,D.hipY-D.th-D.sh,0]}
    this.B={}}
  at(b,p){const T=this.B[b];return add(mv(T.R,sub(p,this.o[b])),T.p)}
  child(b,par,R){this.B[b]={R:R||this.B[par].R,p:this.at(par,this.o[b])}}
  solve(P){const D=this.D,B=this.B,o=this.o;this.warn=0;B.pelvis={R:P.pelvisR||I3,p:P.pelvis};this.child('chest','pelvis',P.chestR);this.child('neck','chest',P.neckR||P.chestR);this.child('head','neck',P.headR);
    for(const s of['L','R']){const A=P['arm'+s],F=this.f[s];
      if(A){B['uarm'+s]={R:I3,p:add(this.at('chest',o['uarm'+s]),A.sh||[0,0,0])};this.limb('uarm'+s,'farm'+s,A.wrist,A.pole,D.ua,D.fa,F.f,[0,0,-1]);
        const h=frame(A.f,A.a),h0=frame(F.f,F.a);B['hand'+s]={R:mm(h,mt(h0)),p:B['wrist']};
        if(D.hs===1){const ax=norm(mv(B['farm'+s].R,F.f)),pr=v=>norm(sub(v,mul(ax,dot(v,ax)))),u=pr(mv(B['farm'+s].R,F.a)),q=pr(mv(B['hand'+s].R,F.a)),an=Math.atan2(dot(cross(u,q),ax),dot(u,q));B['farm'+s].R=mm(axis(ax,an*.55),B['farm'+s].R)}
        const cu=A.curl||[.3,.3,.3,.3,.3];this.fingers(s,cu)}
      const L=P['leg'+s];if(L){B['thigh'+s]={R:I3,p:this.at('pelvis',o['thigh'+s])};this.limb('thigh'+s,'shin'+s,L.ankle,L.pole||[0,0,1],D.th,D.sh,[0,-1,0],[0,0,1]);B['foot'+s]={R:L.R||I3,p:B['wrist']}}}
    return this}
  fingers(s,cu){const F=this.f[s],B=this.B,ax=cross(F.f,F.n),tx=cross(F.td,F.n);
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){const par=j?'f'+i+(j-1)+s:'hand'+s,b='f'+i+j+s;this.child(b,par,mm(B[par].R,axis(ax,cu[i]*[.9,1.1,.8][j])))}
    const tw=mm(axis(F.f,0),axis(tx,cu[4]*.8));this.child('t0'+s,'hand'+s,mm(B['hand'+s].R,tw));this.child('t1'+s,'t0'+s,mm(B['t0'+s].R,axis(tx,cu[4]*.9)))}
  limb(a,b,T,pole,l1,l2,d0,p0){const B=this.B,S=B[a].p;let v=sub(T,S),L=len(v);const mx=(l1+l2)*.998;if(L>mx){this.warn=Math.max(this.warn,L-mx);L=mx;T=add(S,mul(norm(v),mx));v=sub(T,S)}
    const d=norm(v),c=clamp((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1),p=norm(sub(pole,mul(d,dot(pole,d)))),E=add(S,add(mul(d,l1*c),mul(p,l1*Math.sqrt(1-c*c))));
    const F0=mt(frame(d0,p0));B[a].R=mm(frame(sub(E,S),p),F0);B[b]={R:mm(frame(sub(T,E),p),F0),p:E};B.wrist=T}
  // close every finger until its skin meets a shape; sdf(p) = distance to the object
  grip(s,sdf,r,max=1.9){const cu=[0,0,0,0,0],F=this.f[s];for(let i=0;i<5;i++){for(let c=0;c<=max;c+=.02){cu[i]=c;this.fingers(s,cu);let m=1e9;for(const[b,p,q,fi,j]of F.seg)if(fi===i){for(const t of[.35,.7,1])m=Math.min(m,sdf(this.at(b,add(p,mul(sub(q,p),t))))-r)}if(m<.0008)break}}
    this.fingers(s,cu);return cu}
}
export function skin(m,sk,pos,nor){const n=m.pos.length/3,T=m.bones.map(b=>{const t=sk.B[b],o=sk.o[b];return[t.R,sub(t.p,mv(t.R,o))]}),P=m.pos,N=m.nor,S=m.smo,so=m.smoOut;
  for(let v=0;v<n;v++){let a=0,b=0,c=0,d=0,e=0,f=0,g=0,h=0,k=0;const x=P[v*3],y=P[v*3+1],z=P[v*3+2],p=N[v*3],q=N[v*3+1],r=N[v*3+2];
    for(let i=0;i<4;i++){const w=m.ww[v*4+i];if(w===0)continue;const[R,t]=T[m.wi[v*4+i]];
      a+=w*(R[0][0]*x+R[1][0]*y+R[2][0]*z+t[0]);b+=w*(R[0][1]*x+R[1][1]*y+R[2][1]*z+t[1]);c+=w*(R[0][2]*x+R[1][2]*y+R[2][2]*z+t[2]);
      d+=w*(R[0][0]*p+R[1][0]*q+R[2][0]*r);e+=w*(R[0][1]*p+R[1][1]*q+R[2][1]*r);f+=w*(R[0][2]*p+R[1][2]*q+R[2][2]*r);
      if(S){const u=S[v*3],l=S[v*3+1],j=S[v*3+2];g+=w*(R[0][0]*u+R[1][0]*l+R[2][0]*j);h+=w*(R[0][1]*u+R[1][1]*l+R[2][1]*j);k+=w*(R[0][2]*u+R[1][2]*l+R[2][2]*j)}}
    pos[v*3]=a;pos[v*3+1]=b;pos[v*3+2]=c;nor[v*3]=d;nor[v*3+1]=e;nor[v*3+2]=f;if(S){so[v*3]=g;so[v*3+1]=h;so[v*3+2]=k}}}
