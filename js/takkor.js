// Two bodies on the road: where they touch, how hard, and what it does to each of them.
// Everything is in road terms: s along the road, x to the left. A body is {s,x,y (heading),L,W}.
const C=Math.cos,Z=Math.sin,A=Math.abs,cl=(v,a,b)=>v<a?a:v>b?b:v;
export const heading=c=>(c.dir*(c.wrong?-1:1)>0?0:Math.PI)+(c.psi||0)*(c.wrong?-1:1)+(c.yaw0||0)+(c.yk||0);
export const body=(c,o={})=>{o.s=c.s;o.x=c.l*c.dir;o.y=heading(c);o.L=c.L;o.W=c.W;return o};
// how far a turned body reaches along and across the road
export const reach=(o,q={})=>{const c=A(C(o.y??o.psi)),z=A(Z(o.y??o.psi));q.l=c*o.L/2+z*o.W/2;q.w=c*o.W/2+z*o.L/2;return q};
// overlap of two turned boxes: null, or {m depth, n [s,x] from a to b, ps, px contact point}
export function overlap(a,b,skin=.05){const ds=b.s-a.s,dx=b.x-a.x,r=(a.L+b.L+a.W+b.W)/2;if(ds*ds+dx*dx>r*r)return null;
  const ca=C(a.y),za=Z(a.y),cb=C(b.y),zb=Z(b.y),ax=[[ca,za,0],[-za,ca,0],[cb,zb,1],[-zb,cb,1]],ex=(c,z,o,n)=>A(n[0]*c+n[1]*z)*(o.L/2-skin)+A(n[1]*c-n[0]*z)*(o.W/2-skin);let m=99,N=null,P=0;
  for(const n of ax){const d=ds*n[0]+dx*n[1],k=ex(ca,za,a,n)+ex(cb,zb,b,n)-A(d);if(k<=0)return null;if(k<m-.001){m=k;P=n[2];N=d<0?[-n[0],-n[1]]:[n[0],n[1]]}}
  // faces lying flat against each other touch along a line, take its middle; otherwise it is a corner
  const o=P?a:b,co=C(o.y),zo=Z(o.y),nf=N[0]*co+N[1]*zo,ns=N[1]*co-N[0]*zo,t=[-N[1],N[0]];let ps,px;
  if(Math.max(A(nf),A(ns))>.985){const ea=ex(ca,za,a,t),eb=ex(cb,zb,b,t),d=ds*t[0]+dx*t[1],q=(Math.max(-ea,d-eb)+Math.min(ea,d+eb))/2,h=ex(ca,za,a,N);ps=a.s+N[0]*h+t[0]*q;px=a.x+N[1]*h+t[1]*q}
  else{const g=P?1:-1,f=Math.sign(nf*g)*o.L/2,s=Math.sign(ns*g)*o.W/2;ps=o.s+co*f-zo*s;px=o.x+zo*f+co*s}
  return{m,n:N,ps,px}}
// blow between a (velocity as,ax, turn rate aw, mass ma) and b; returns the closing speed and what changes
export function blow(k,a,b,va,vb,ma,mb,e=.12,mu=.32){const[n0,n1]=k.n,ra=[k.ps-a.s,k.px-a.x],rb=[k.ps-b.s,k.px-b.x],vs=va[0]-va[2]*ra[1]-vb[0],vx=va[1]+va[2]*ra[0]-vb[1],vn=vs*n0+vx*n1;if(vn<=0)return null;
  const Ia=ma*(a.L*a.L+a.W*a.W)/12,Ib=mb*(b.L*b.L+b.W*b.W)/12,xa=ra[0]*n1-ra[1]*n0,xb=rb[0]*n1-rb[1]*n0,J=(1+e)*vn/(1/ma+1/mb+xa*xa/Ia+xb*xb/Ib),vt=-vs*n1+vx*n0,Jt=cl(vt/(1/ma+1/mb)*.5,-mu*J,mu*J),f=[J*n0-Jt*n1,J*n1+Jt*n0];
  return{vn,vt,a:[-f[0]/ma,-f[1]/ma,-(ra[0]*f[1]-ra[1]*f[0])/Ia],b:[f[0]/mb,f[1]/mb,(rb[0]*f[1]-rb[1]*f[0])/Ib]}}
// ---- the road under one wheel: painted speed breakers stand up, potholes go down
export const HUMP=.13,HALF=.75;export const deep=h=>.05+.075*h.r;
export const humpAt=(bumps,s)=>{for(const b of bumps){const d=(s-b)/HALF;if(d>-1&&d<1)return HUMP*(1-d*d)}return 0};
export function bumpy(bumps,holes,s,x){let y=humpAt(bumps,s);for(const h of holes){const ds=h.s-s;if(ds>1.2||ds<-1.2)continue;const q=Math.hypot(ds,h.x-x)/(h.r*.95);if(q<1)y-=deep(h)*Math.min(1,(1-q)*2.6)}return y}
