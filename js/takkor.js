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
// ---- thrown: a vehicle that has been hit hard is nobody's to steer. It slides on locked wheels, turns, and goes over when the
// push is more than its width can hold. Tonnes, and half the width of the track and height of the weight in metres.
export const MASS={chander:2.4,covered:7,amb:2,mini:6,coach:12,thela:1.2,tomtom:1.3,rickshaw:.35,van:.35,bike:.3,cng:.9,auto:.75,leguna:2,car:1.3,wagon:1.4,jeep:1.9,micro:2,pickup:1.9,truck:11,bus:9,double:12,cow:.5};
const TIP={rickshaw:[.42,.72],van:[.48,.55],thela:[.55,.60],tomtom:[.72,.95],bike:[.20,.60],cng:[.58,.62],auto:[.52,.66],leguna:[.72,.85],chander:[.74,.80],car:[.74,.50],wagon:[.74,.52],jeep:[.78,.72],micro:[.78,.74],amb:[.78,.78],pickup:[.76,.66],mini:[.95,1.05],covered:[.95,1.30],truck:[1.0,1.35],bus:[1.05,1.25],coach:[1.05,1.30],double:[1.05,1.85]};
export const tippy=k=>TIP[k]||TIP.car;
// b = [change of speed along s, along x, turn rate]; true when it is thrown
export function launch(c,b,r=Math.random){if(c.k=='cow')return false;const d=c.dir*(c.wrong?-1:1),y=heading(c),dv=Math.hypot(b[0],b[1]);if(!c.fly&&dv<1.7&&A(b[2])<1.1)return false;
  const f=c.fly||(c.fly={vs:c.dead?0:c.v*d,vx:c.dead?0:(c.shove||0)*c.dir,w:0,t:0,rv:0});f.vs+=b[0];f.vx+=b[1];f.w=cl(f.w+b[2],-5,5);f.t=0;
  const lat=b[1]*C(y)-b[0]*Z(y),lon=b[0]*C(y)+b[1]*Z(y),[tr,hg]=tippy(c.k),q=hg/(hg*hg+tr*tr);f.rv+=lat*q*.62;
  // rickshaws, vans and bikes shunted hard along the road fall to one side
  if(/bike|rickshaw|van/.test(c.k)&&A(lon)>4)f.rv+=(A(lat)>.3?Math.sign(lat):r()<.5?1:-1)*(A(lon)-2)*q*(c.k=='bike'?.9:.5);c.v=0;c.shove=0;c.yk=c.yk||0;c.pkv=(c.pkv||0)+cl(-lon*.09,-.9,.9);return true}
// one step of it; true while it still moves
export function slide(c,dt,wet=0){const f=c.fly,[tr,hg]=tippy(c.k),bal=Math.atan2(tr,hg),n=Math.max(1,Math.ceil(dt*120)),h=dt/n,I=Math.max(1.2,(c.L*c.L+c.W*c.W)/12);let hit=0;
  for(let i=0;i<n;i++){const y=heading(c),co=C(y),z=Z(y);let lon=f.vs*co+f.vx*z,lat=f.vx*co-f.vs*z;const lying=A(c.tilt)>1.2,g=(wet?.72:1)*(lying?3.9:1),al=lying?g:3.6*(wet?.75:1),ap=lying?g:6.6*(wet?.65:1),v=Math.hypot(lon,lat)||1;
    const l0=lat;lon-=cl(lon,-al*h*(.35+.65*A(lon)/v),al*h*(.35+.65*A(lon)/v));lat-=cl(lat,-ap*h,ap*h);const wd=(lying?3.9:6.0)*c.L*.25/I*(c.L>6?1.6:1.15);f.w-=cl(f.w,-wd*h,wd*h);
    f.vs=lon*co-lat*z;f.vx=lon*z+lat*co;c.s+=f.vs*h;c.l+=f.vx*c.dir*h;c.yk=(c.yk||0)+f.w*h;
    // over the outer wheels: the drag of the tyres turns it over, its own weight pulls it back until it is past the balance
    const a=c.tilt||0,s=Math.sign(a||f.rv||lat)||1;if(A(a)>=1.56)f.rv=0;else{const drag=(lat-l0)/h,r=Math.hypot(tr,hg);if(a||f.rv||A(drag)*hg>9.8*tr){f.rv+=(-drag*hg*C(a)*.55-s*9.8*r*Math.sin(bal-A(a)))/(1.33*r*r)*h;let b=a+f.rv*h;if(a*b<0||!a&&s*b<0){b=0;f.rv=0}if(A(b)>=1.56){b=1.56*Math.sign(b);hit=Math.max(hit,A(f.rv));f.rv=0}c.tilt=b}}}
  f.t+=dt;const still=Math.hypot(f.vs,f.vx)<.12&&A(f.w)<.08&&!f.rv;return{on:!still,hit}}
// ---- the road under one wheel: painted speed breakers stand up, potholes go down
export const HUMP=.13,HALF=.75;export const deep=h=>.05+.075*h.r;
export const humpAt=(bumps,s)=>{for(const b of bumps){const d=(s-b)/HALF;if(d>-1&&d<1)return HUMP*(1-d*d)}return 0};
export function bumpy(bumps,holes,s,x){let y=humpAt(bumps,s);for(const h of holes){const ds=h.s-s;if(ds>1.2||ds<-1.2)continue;const q=Math.hypot(ds,h.x-x)/(h.r*.95);if(q<1)y-=deep(h)*Math.min(1,(1-q)*2.6)}return y}
