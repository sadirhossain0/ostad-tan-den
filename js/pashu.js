// Cows, dogs and goats: one skin per limb drawn round a line of bones, legs that really step.
// A bone line is a list of [x,y,z, half depth, half width]; +z is where the animal is going.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rng} from './util.js';import {ENV} from './parts.js';import {at,CITY,HILLY,street,area} from './street.js';import {stroll} from './props.js';import {TZ} from './ghat.js';
const UP=new THREE.Vector3(0,1,0),FW=new THREE.Vector3(0,0,1),mix=(a,b,t)=>{t=t<0?0:t>1?1:t;return a.map((v,i)=>v+(b[i]-v)*t)},sm=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};
// part: 0 body, 1 leg (g=[pivot y, pivot z, knee y, phase, bend sign]), 2 head, 3 tail
function loft(P,n,col,{ref=UP,part=0,g=[0,0,0,0,0],k=3,sq=0}={}){const V=[],C=[],I=[],G=[],K=[],c=new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(p[0],p[1],p[2])),false,'centripetal'),N=P.length-1,m=N*k,T=new THREE.Vector3(),A=new THREE.Vector3(),B=new THREE.Vector3(),O=new THREE.Vector3(),h=(a,b,q)=>a+(b-a)*(q*q*(3-2*q));
  const cap=(i)=>{const p=P[i?N:0];V.push(p[0],p[1],p[2]);C.push(...col(i,0,0,p[0],p[1],p[2]));G.push(part,g[3],g[4]);K.push(g[0],g[1],g[2])};
  for(let i=0;i<=m;i++){const t=i/m,f=t*N,j=Math.min(N-1,f|0),q=f-j,ry=h(P[j][3],P[j+1][3],q),rx=h(P[j][4],P[j+1][4],q);c.getPoint(t,O);c.getTangent(t,T);A.crossVectors(ref,T).normalize();B.crossVectors(T,A);
    for(let a=0;a<=n;a++){const w=a/n*6.28318,s=Math.sin(w),e=Math.cos(w),z=sq?1+sq*(Math.abs(s*e)):1,x=O.x+(A.x*e*rx+B.x*s*ry)*z,y=O.y+(A.y*e*rx+B.y*s*ry)*z,d=O.z+(A.z*e*rx+B.z*s*ry)*z;V.push(x,y,d);C.push(...col(t,s,e,x,y,d));G.push(part,g[3],g[4]);K.push(g[0],g[1],g[2])}}
  for(let i=0;i<m;i++)for(let a=0;a<n;a++){const u=i*(n+1)+a,v=u+n+1;I.push(u,u+1,v,v,u+1,v+1)}const o=(m+1)*(n+1);cap(0);cap(1);for(let a=0;a<n;a++){I.push(o,a+1,a,o+1,m*(n+1)+a,m*(n+1)+a+1)}
  const q=new THREE.BufferGeometry();for(const[n_,d,z]of[['position',V,3],['color',C,3],['aG',G,3],['aK',K,3]])q.setAttribute(n_,new THREE.Float32BufferAttribute(d,z));q.setIndex(I);q.computeVertexNormals();
  // the seam where the skin closes should not show
  const nn=q.attributes.normal;for(let i=0;i<=m;i++){const u=i*(n+1),v=u+n,x=nn.getX(u)+nn.getX(v),y=nn.getY(u)+nn.getY(v),z=nn.getZ(u)+nn.getZ(v),l=Math.hypot(x,y,z)||1;nn.setXYZ(u,x/l,y/l,z/l);nn.setXYZ(v,x/l,y/l,z/l)}q.userData={P,ref,part,n,m};return q}
const orb=(x,y,z,r,c,part=2,s=[1,1,1])=>{const g=new THREE.SphereGeometry(r,10,8).scale(...s).translate(x,y,z);g.deleteAttribute('uv');const n=g.attributes.position.count,f=(v,k)=>{const a=new Float32Array(n*k);for(let i=0;i<a.length;i++)a[i]=v[i%k];return new THREE.BufferAttribute(a,k)};g.setAttribute('color',f(c,3));g.setAttribute('aG',f([part,0,0],3));g.setAttribute('aK',f([0,0,0],3));return g};
const mirror=P=>P.map(p=>[-p[0],...p.slice(1)]),both=(P,f)=>[f(P,1),f(mirror(P),-1)];
// distance to a loft: a chain of tapering ellipses. warp(x,y,z) squeezes the sides in, bump(x,y,z) lets bones push out
function field({P,ref},warp,bump){const S=[];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],T=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=T.length()||1e-6;T.divideScalar(l);const A=new THREE.Vector3().crossVectors(ref,T).normalize(),B=new THREE.Vector3().crossVectors(T,A);S.push([a,b,l,T.x,T.y,T.z,A.x,A.y,A.z,B.x,B.y,B.z])}
  const lo=[0,1,2].map(i=>Math.min(...P.map(p=>p[i]-Math.max(p[3],p[4])))-.14),hi=[0,1,2].map(i=>Math.max(...P.map(p=>p[i]+Math.max(p[3],p[4])))+.14);
  return(x,y,z)=>{if(x<lo[0]||y<lo[1]||z<lo[2]||x>hi[0]||y>hi[1]||z>hi[2])return 9;const h=bump?bump(x,y,z):0;if(warp)x/=warp(x,y,z);let m=9;for(const[a,b,l,tx,ty,tz,ax,ay,az,bx,by,bz]of S){const X=x-a[0],Y=y-a[1],Z=z-a[2],w=X*tx+Y*ty+Z*tz,t=w<0?0:w>l?1:w/l,o=w-t*l,ry=a[3]+(b[3]-a[3])*t,rx=a[4]+(b[4]-a[4])*t,u=X*ax+Y*ay+Z*az,v=X*bx+Y*by+Z*bz,r=Math.min(rx,ry),k=Math.hypot(u/rx,v/ry,o/r),d=k<1e-4?-r:Math.sqrt(u*u+v*v+o*o)*(1-1/k);if(d<m)m=d}return m-h}}
// grow the parts of one animal together: where two skins meet both are drawn out to one smooth surface with one normal, then the hollows are shaded
function knit(p,K,warp,bump){const F=p.map(g=>g.userData.P&&field(g.userData,g===p[0]?warp:0,g===p[0]?bump:0)),e=.004,D=[[1,-1,-1],[-1,-1,1],[-1,1,-1],[1,1,1]];
  p.forEach((g,i)=>{const own=F[i];if(!own)return;const leg=g.userData.part==1,O=F.filter((f,j)=>f&&j!=i&&!(leg&&p[j].userData.part==1)),ps=g.attributes.position,nr=g.attributes.normal,co=g.attributes.color,oth=(x,y,z)=>{let m=9;for(const f of O){const d=f(x,y,z);if(d<m)m=d}return m};
    for(let v=0;v<ps.count;v++){let x=ps.getX(v),y=ps.getY(v),z=ps.getZ(v),nx=nr.getX(v),ny=nr.getY(v),nz=nr.getZ(v);const b0=oth(x,y,z);
      if(b0<K&&b0>-K*1.2){const r0=own(x,y,z),f=(x,y,z)=>{const a=own(x,y,z)-r0,b=oth(x,y,z),h=Math.max(K-Math.abs(a-b),0)/K;return Math.min(a,b)-h*h*K*.25};let gx,gy,gz;for(let it=0;it<4;it++){gx=gy=gz=0;for(const[a,b,c]of D){const q=f(x+a*e,y+b*e,z+c*e);gx+=a*q;gy+=b*q;gz+=c*q}const l=Math.hypot(gx,gy,gz)||1;gx/=l;gy/=l;gz/=l;if(it<3){const q=Math.max(-.03,Math.min(.03,f(x,y,z)));x-=gx*q;y-=gy*q;z-=gz*q}}
        const w=sm(K,K*.45,b0);nx+=(gx-nx)*w;ny+=(gy-ny)*w;nz+=(gz-nz)*w;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;ps.setXYZ(v,x,y,z);nr.setXYZ(v,nx,ny,nz)}
      let ao=0;for(const[h,w]of[[K*.6,.45],[K*1.7,.55]]){const d=Math.min(own(x+nx*h,y+ny*h,z+nz*h),oth(x+nx*h,y+ny*h,z+nz*h));ao+=w*Math.max(0,Math.min(1,1-d/h))}ao=1-.62*ao;co.setXYZ(v,co.getX(v)*ao,co.getY(v)*ao,co.getZ(v)*ao)}});return p}
// push a loft about the same way field() does
const carve=(g,warp,bump)=>{const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const y=p.getY(i),z=p.getZ(i),x=p.getX(i)*warp(p.getX(i),y,z),h=bump(x,y,z);p.setXYZ(i,x+n.getX(i)*h,y+n.getY(i)*h,z+n.getZ(i)*h);const c=g.attributes.color,q=1+Math.max(-.34,Math.min(.10,h*4.5));c.setXYZ(i,c.getX(i)*q,c.getY(i)*q,c.getZ(i)*q)}g.computeVertexNormals();const{n:N,m}=g.userData;for(let i=0;i<=m;i++){const u=i*(N+1),v=u+N,x=n.getX(u)+n.getX(v),y=n.getY(u)+n.getY(v),z=n.getZ(u)+n.getZ(v),l=Math.hypot(x,y,z)||1;n.setXYZ(u,x/l,y/l,z/l);n.setXYZ(v,x/l,y/l,z/l)}return g};
const blob=(x,y,z,cx,cy,cz,r,h)=>h*Math.exp(-((Math.abs(x)-cx)**2+(y-cy)**2+(z-cz)**2)/(r*r));
const done=p=>mergeGeometries(p.filter(Boolean).map(g=>g.toNonIndexed()));
// a head is laid under a straight line from poll to nose: [how far along, half depth, half width]
// a colour below zero is the colour itself, not a shade of the coat (horn, hoof, nose, rope, eye)
const own=c=>c.map(v=>-v),pick=(c,d,w)=>w>.5?own(d):c;
const skull=(y0,z0,y1,z1,Q)=>{const l=Math.hypot(y1-y0,z1-z0),ny=(z1-z0)/l,nz=(y0-y1)/l;return Q.map(([t,ry,rx,o=0])=>[0,y0+(y1-y0)*t-ny*(ry+o),z0+(z1-z0)*t-nz*(ry+o),ry,rx])};
// made once, handed out as copies: the herd in the traffic wants the same animal
const made={};export const cow=lo=>(made[lo?1:0]||=cowSkin(lo)).clone();
function cowSkin(lo){const n=lo?8:20,k=lo?1:4,m=lo?6:11,HOOF=[.055,.045,.038],MUZ=[.035,.03,.03];
  // colours are shades of grey: the coat of each animal is multiplied in
  const coat=(t,s,e,x,y,z)=>{const v=.86+.22*sm(.0,-.95,s)*sm(1.0,.65,y)-.16*sm(.8,1.12,y)-.10*sm(-.45,-.7,z);return[v,v*.985,v*.955]};
  // narrow over the back, wide low in the belly
  const warp=(x,y,z)=>1-.30*sm(.86,1.14,y)*sm(-.66,-.30,z)*sm(.52,.30,z)-.10*sm(.80,.60,y);
  // hook bones, pin bones, shoulder blade and elbow push out; the flank, the rump and the hollow behind the shoulder fall in
  const bump=(x,y,z)=>blob(x,y,z,.165,1.08,-.425,.080,.040)+blob(x,y,z,.07,1.02,-.675,.05,.034)+blob(x,y,z,.13,1.04,.36,.10,.018)+blob(x,y,z,.15,.82,.49,.07,.016)+blob(x,y,z,.0,1.13,-.22,.07,.012)+blob(x,y,z,.0,1.13,-.05,.07,.010)-blob(x,y,z,.18,1.0,-.285,.105,.050)-blob(x,y,z,.14,1.03,-.555,.075,.034)-blob(x,y,z,.19,.90,.215,.10,.026)-blob(x,y,z,.12,.66,-.40,.10,.03);
  const body=carve(loft([[0,.965,-.715,.045,.05],[0,.955,-.675,.095,.112],[0,.945,-.56,.165,.178],[0,.92,-.42,.22,.205],[0,.875,-.20,.25,.222],[0,.85,.04,.265,.232],[0,.8625,.24,.268,.200],[0,.90,.40,.25,.165],[0,.955,.54,.195,.118],[0,1.015,.66,.150,.088],[0,1.075,.77,.120,.074],[0,1.135,.87,.10,.070],[0,1.165,.94,.07,.06]],n,coat,{k}),warp,bump);
  const hump=loft([[0,1.05,.06,.03,.04],[0,1.08,.15,.065,.075],[0,1.115,.25,.092,.075],[0,1.150,.340,.103,.070],[0,1.140,.43,.088,.058],[0,1.09,.53,.065,.048],[0,1.06,.62,.02,.03]],m,(t,s)=>{const v=.74+.06*s;return[v,v*.98,v*.95]},{k:lo?1:3});
  const lap=loft([[0,1.08,.95,.02,.022],[0,.985,.85,.060,.022],[0,.875,.735,.092,.019],[0,.765,.60,.108,.021],[0,.685,.44,.088,.030],[0,.635,.26,.045,.045],[0,.62,.10,.015,.035]],m,(t,s,e,x,y,z)=>{const v=.93+.07*Math.sin(z*60+y*30);return[v,v*.97,v*.93]},{k:lo?1:3,ref:FW.clone().add(UP)});
  // pale round the muzzle and the eye, wet black nose, dark line of the mouth
  const face=(t,s,e)=>{let c=[.84,.825,.79];c=mix(c,[.70,.68,.64],sm(.1,.9,s)*sm(.72,.4,t)*.6);c=mix(c,[1.75,1.70,1.60],sm(.50,.66,t)*.9);c=mix(c,[1.05,1.02,.96],sm(-.3,-.9,s)*.5);c=mix(c,[.25,.20,.18],sm(.62,.70,t)*sm(.16,.05,Math.abs(s+.52))*.8);return pick(c,MUZ,sm(.77,.83,t)*sm(-.30,.10,s+(t-.8)*1.2))};
  const HP=skull(1.325,.935,1.010,1.300,[[-.10,.05,.054,.02],[.02,.088,.082,.004],[.15,.108,.092],[.31,.114,.087],[.48,.096,.070],[.65,.078,.060],[.79,.068,.061],[.90,.066,.066,.001],[.975,.053,.057,.006],[1.0,.024,.032,.035]].filter((q,i)=>!lo||i%2==0||i==9));
  const head=loft(HP,lo?n:18,face,{part:2,k:lo?1:4,sq:.07});
  const leg=(P,g)=>loft(lo?P:P.slice(0,-1),m,(t,s,e,x,y,z)=>{const v=mix([.84,.82,.785],[.93,.90,.85],sm(.70,.3,y));return y<.05&&lo?own(HOOF):mix(v,[.60,.57,.53],sm(.09,.06,y)*.6)},{ref:FW,part:1,g,k:lo?1:3});
  const F=[[.095,.90,.39,.120,.062],[.115,.745,.405,.092,.058],[.120,.625,.415,.063,.046],[.121,.49,.415,.043,.037],[.121,.415,.420,.046,.042],[.121,.365,.416,.040,.037],[.121,.31,.410,.029,.027],[.121,.20,.408,.026,.0245],[.121,.13,.411,.034,.031],[.121,.085,.424,.029,.028],[.121,.045,.434,.036,.034],[.121,.0,.447,.050,.042]],
    H=[[.10,.95,-.47,.170,.080],[.122,.80,-.455,.150,.078],[.133,.67,-.465,.100,.056],[.137,.565,-.515,.057,.038],[.137,.49,-.560,.050,.035],[.137,.425,-.558,.041,.033],[.137,.35,-.545,.031,.027],[.137,.22,-.525,.0275,.0255],[.137,.13,-.514,.035,.032],[.137,.085,-.500,.030,.028],[.137,.045,-.490,.036,.034],[.137,0,-.478,.050,.042]];
  const G=[[.80,.40,.415,0,1],[.80,.40,.415,.5,1],[.84,-.44,.47,.75,-1],[.84,-.44,.47,.25,-1]],PP=[F,mirror(F),H,mirror(H)];
  const p=knit([body,hump,lap,head,...PP.map((P,i)=>leg(P,G[i])),
    loft([[0,1.045,-.665,.035,.036],[0,1.02,-.73,.026,.028],[0,.86,-.765,.016,.018],[0,.66,-.77,.012,.013],[0,.56,-.765,.022,.024],[0,.47,-.76,.030,.028],[0,.36,-.755,.006,.006]],lo?5:8,t=>t>.62?[-.045,-.035,-.03]:[.82,.80,.75],{ref:FW,part:3,k:lo?1:3})],.075,warp,bump);
  // two toes to a hoof
  if(!lo)PP.forEach((P,i)=>{const[x,,z]=P.at(-1);for(const s of[1,-1])p.push(loft([[x+s*.013,.066,z-.016,.026,.012],[x+s*.019,.045,z-.010,.036,.0165],[x+s*.021,.0,z+.004,.044,.019]],7,t=>t<.3?[.4,.36,.32]:own(HOOF),{ref:FW,part:1,g:G[i],k:1}))});
  p.push(...both([[.066,1.256,.955,.017,.016],[.105,1.258,.945,.029,.012],[.160,1.244,.928,.037,.007],[.212,1.222,.916,.028,.005],[.252,1.203,.912,.004,.003]],(P,q)=>loft(P,lo?5:8,(t,s,e)=>e*q<.1?mix([.98,.74,.66],[.62,.55,.5],sm(.6,1,t)):[.70,.67,.63],{part:2,k:lo?1:3})),
    // short grey horns, thick where they leave the skull
    ...both([[.040,1.285,.955,.026,.026],[.075,1.330,.945,.023,.022],[.100,1.362,.945,.0175,.017],[.110,1.396,.955,.011,.011],[.105,1.418,.963,.003,.003]],P=>loft(P,lo?5:9,t=>own(mix([.13,.115,.10],[.05,.045,.04],sm(.35,.95,t))),{part:2,k:lo?1:3,ref:FW})));
  if(!lo){const ex=.083,ey=1.187,ez=1.0;for(const s of[1,-1])p.push(orb(s*ex,ey,ez,.0195,[-.012,-.009,-.008]),orb(s*(ex-.001),ey+.010,ez-.001,.0235,[.24,.21,.20],2,[.6,.62,1.12]),orb(s*(ex-.002),ey-.010,ez,.023,[.20,.18,.17],2,[.55,.55,1.1]),orb(s*.034,.985,1.283,.013,[-.006,-.005,-.005],2,[.8,.9,.7]));
    // a jute halter, and the end of the rope hanging
    const R_=[.34,.27,.18],ring=(y,z,ry,rx,tl,part)=>{const P=Array.from({length:13},(_,i)=>{const a=i/12*6.283;return[Math.cos(a)*rx,y+Math.sin(a)*ry*Math.cos(tl),z+Math.sin(a)*ry*Math.sin(tl),.006,.006]});return loft(P,5,()=>own(R_),{part,k:1,ref:new THREE.Vector3(.1,.3,1)})};p.push(ring(1.070,1.115,.094,.076,.72,2));for(const q of[1,-1])p.push(loft([[q*.078,1.075,1.12,.006,.006],[q*.092,1.15,1.03,.006,.006],[q*.086,1.24,.935,.006,.006]],5,()=>own(R_),{part:2,k:2}));p.push(loft([[.0,.985,1.075,.011,.011],[.004,.94,1.08,.006,.006],[.012,.84,1.085,.0055,.0055],[.010,.74,1.085,.0055,.0055],[.012,.71,1.085,.011,.011]],5,()=>own(R_),{part:2,k:2}))}
  return done(p)}
export function dogUp(lo){const n=lo?7:14,k=lo?1:4,m=lo?5:8;const coat=(t,s,e,x,y,z)=>{const v=.80-.10*sm(.44,.54,y)*sm(.3,.1,z);let c=[v,v*.98,v*.94];return mix(c,[1.22,1.26,1.28],sm(-.35,-.95,s)*.7*sm(.62,.5,y))};
  const face=(t,s)=>{let c=[.82,.80,.77];c=mix(c,[.34,.30,.28],sm(.52,.86,t)*sm(-.7,.2,s));return mix(c,[1.12,1.15,1.15],sm(-.3,-1,s)*.6)};
  const warp=(x,y,z)=>1-.16*sm(.48,.55,y),bump=(x,y,z)=>blob(x,y,z,.045,.525,-.20,.04,.010)+blob(x,y,z,.055,.52,.16,.045,.009)-blob(x,y,z,.06,.47,-.09,.06,.012);
  const F=[[.045,.455,.180,.062,.034],[.056,.375,.176,.046,.030],[.060,.300,.165,.030,.023],[.060,.245,.172,.0225,.0195],[.060,.155,.178,.0175,.0165],[.060,.075,.180,.018,.017],[.060,.030,.186,.019,.019],[.060,.014,.202,.025,.023],[.060,.004,.216,.013,.015]],H=[[.035,.455,-.20,.080,.040],[.054,.375,-.185,.070,.039],[.062,.295,-.190,.046,.030],[.063,.230,-.235,.028,.021],[.063,.175,-.272,.021,.0175],[.063,.095,-.258,.0165,.016],[.063,.035,-.248,.0185,.018],[.063,.014,-.230,.025,.023],[.063,.004,-.215,.013,.015]];
  const leg=(P,g)=>loft(P,m,t=>mix([.82,.80,.77],[1.10,1.12,1.12],sm(.55,.95,t)),{ref:FW,part:1,g,k:lo?1:3});
  const HP=skull(.700,.335,.612,.590,[[-.06,.038,.040,.012],[.08,.063,.066,.003],[.28,.071,.070],[.45,.062,.058,.006],[.60,.046,.044,.018],[.78,.040,.038,.020],[.93,.034,.034,.021],[1.0,.015,.018,.032]]);
  const p=knit([carve(loft([[0,.485,-.30,.022,.025],[0,.478,-.265,.062,.056],[0,.468,-.18,.080,.068],[0,.470,-.07,.074,.063],[0,.455,.04,.094,.073],[0,.445,.13,.106,.075],[0,.462,.215,.094,.068],[0,.510,.270,.080,.063],[0,.560,.308,.070,.059],[0,.605,.342,.062,.055]],n,coat,{k}),warp,bump),loft(HP,n,face,{part:2,k}),
    leg(F,[.42,.18,.24,0,1]),leg(mirror(F),[.42,.18,.24,.5,1]),leg(H,[.43,-.20,.18,.5,-1]),leg(mirror(H),[.43,-.20,.18,0,-1]),
    loft([[0,.505,-.275,.026,.026],[0,.548,-.345,.023,.023],[0,.608,-.378,.025,.024],[0,.665,-.362,.024,.023],[0,.690,-.315,.018,.017],[0,.680,-.285,.004,.004]],lo?5:8,t=>mix([.78,.76,.72],[1.15,1.18,1.2],sm(.7,1,t)),{part:3,k:lo?1:3,ref:new THREE.Vector3(1,0,0)})],.034,warp,bump);
  p.push(...both([[.040,.672,.362,.032,.018],[.056,.708,.354,.033,.012],[.070,.742,.360,.025,.008],[.081,.750,.386,.016,.006],[.086,.733,.406,.004,.003]],P=>loft(P,lo?5:7,(t,s)=>mix([.60,.57,.54],[.35,.32,.30],t),{part:2,k:lo?1:3,ref:FW})),orb(0,.594,.585,.0155,[-.012,-.01,-.01],2,[1.15,.85,.8]));
  if(!lo)for(const s of[1,-1])p.push(orb(s*.0425,.634,.462,.0095,[-.012,-.008,-.006]),orb(s*.0435,.643,.458,.0095,[.35,.33,.31],2,[.8,.5,1.1]));return done(p)}
export function goat(lo){const n=lo?7:14,k=lo?1:3,m=lo?5:8,c=(t,s,e,x,y,z)=>{const v=.88+.06*Math.sin(z*70+y*40);return[v,v,v]};
  const warp=(x,y,z)=>1-.24*sm(.44,.56,y)*sm(.3,.15,z),bump=(x,y,z)=>blob(x,y,z,.065,.545,-.20,.04,.014)-blob(x,y,z,.09,.50,-.12,.06,.016);
  const F=[[.055,.43,.17,.066,.036],[.066,.34,.17,.045,.030],[.070,.25,.172,.026,.022],[.070,.215,.174,.025,.023],[.070,.12,.172,.016,.0155],[.070,.06,.174,.019,.018],[.070,.03,.180,.018,.017],[.070,0,.186,.023,.020]],H=[[.05,.44,-.20,.085,.045],[.068,.35,-.19,.066,.038],[.073,.26,-.215,.034,.026],[.073,.205,-.250,.024,.020],[.073,.12,-.238,.016,.0155],[.073,.06,-.232,.019,.018],[.073,.03,-.226,.018,.017],[.073,0,-.220,.023,.020]];
  const leg=(P,g)=>loft(P,m,(t,s,e,x,y)=>y<.03?[.6,.55,.5]:[.8,.8,.8],{ref:FW,part:1,g,k:lo?1:3});
  const HP=skull(.775,.335,.632,.520,[[-.05,.03,.03,.012],[.10,.046,.041],[.32,.050,.040],[.55,.038,.031,.004],[.76,.029,.026,.007],[.92,.025,.024,.010],[1.0,.011,.014,.02]].filter((q,i)=>!lo||i!=4));
  const p=knit([carve(loft([[0,.50,-.33,.03,.03],[0,.485,-.29,.085,.075],[0,.455,-.17,.112,.095],[0,.435,-.02,.130,.115],[0,.445,.11,.120,.092],[0,.475,.21,.098,.068],[0,.55,.275,.062,.046],[0,.635,.320,.048,.039],[0,.70,.350,.040,.036]],n,c,{k}),warp,bump),loft(HP,n,c,{part:2,k}),
    leg(F,[.40,.17,.21,0,1]),leg(mirror(F),[.40,.17,.21,.5,1]),leg(H,[.41,-.19,.21,.75,-1]),leg(mirror(H),[.41,-.19,.21,.25,-1]),
    loft([[0,.53,-.31,.022,.026],[0,.565,-.355,.018,.026],[0,.60,-.360,.004,.006]],lo?5:7,()=>[.75,.75,.75],{part:3,k:2,ref:FW})],.040,warp,bump);
  p.push(...both([[.034,.722,.362,.015,.012],[.066,.718,.358,.025,.007],[.106,.690,.362,.023,.005],[.132,.664,.365,.005,.003]],P=>loft(P,lo?5:7,()=>[.7,.7,.7],{part:2,k:lo?1:3})),
    ...both([[.020,.750,.352,.015,.013],[.027,.795,.330,.013,.011],[.036,.825,.292,.009,.008],[.044,.832,.262,.002,.002]],P=>loft(P,lo?5:7,()=>[-.13,-.11,-.09],{part:2,k:lo?1:3})),
    loft([[0,.600,.490,.014,.010],[0,.565,.485,.011,.008],[0,.525,.475,.002,.002]],5,()=>[.7,.7,.7],{part:2,k:2,ref:FW}));
  if(!lo)for(const s of[1,-1])p.push(orb(s*.036,.697,.408,.010,[-.45,-.30,-.10]),orb(s*.041,.697,.411,.006,[-.01,-.01,-.01]));return done(p)}
// the lean country-bred horse of the carriages and the beach. kit 1: collar, straps and plume of a carriage horse; kit 2: saddle with a bright cloth
export function horse(lo,kit=0){const n=lo?8:18,k=lo?1:4,m=lo?6:10,DK=[.06,.045,.036];
  const coat=(t,s,e,x,y,z)=>{const v=.90+.14*sm(0,-.95,s)*sm(1.1,.8,y)-.12*sm(1.1,1.4,y);return[v,v*.985,v*.96]};
  const warp=(x,y,z)=>1-.22*sm(1.12,1.38,y)*sm(-.62,-.3,z)*sm(.55,.3,z);
  const bump=(x,y,z)=>blob(x,y,z,.13,1.30,-.42,.08,.026)+blob(x,y,z,.05,1.38,.36,.11,.030)+blob(x,y,z,.15,1.05,.45,.10,.020)+blob(x,y,z,.14,1.12,-.60,.10,.018)-blob(x,y,z,.17,1.12,-.26,.10,.030)-blob(x,y,z,.16,1.08,.20,.09,.016)-blob(x,y,z,.0,1.35,-.05,.16,.022);
  const body=carve(loft([[0,1.20,-.80,.05,.05],[0,1.18,-.75,.12,.11],[0,1.155,-.62,.185,.170],[0,1.14,-.45,.215,.195],[0,1.09,-.22,.215,.198],[0,1.05,.02,.228,.205],[0,1.055,.24,.240,.188],[0,1.10,.42,.235,.165],[0,1.17,.56,.200,.130],[0,1.27,.66,.170,.098],[0,1.385,.75,.140,.078],[0,1.50,.845,.112,.066],[0,1.595,.935,.092,.060],[0,1.63,.99,.06,.05]],n,coat,{k}),warp,bump);
  const face=(t,s)=>{let c=[.92,.90,.87];c=mix(c,[.72,.69,.66],sm(.3,.9,s)*.4);return mix(c,[.30,.27,.26],sm(.70,.95,t)*.85)};
  const HP=skull(1.700,.945,1.300,1.345,[[-.05,.05,.05,.01],[.06,.090,.076],[.22,.112,.086,-.004],[.40,.098,.076],[.58,.074,.058],[.74,.062,.052],[.88,.058,.054,.002],[.97,.044,.046,.008],[1.0,.02,.028,.03]].filter((q,i)=>!lo||i%2==0));
  const leg=(P,g)=>loft(P,m,(t,s,e,x,y)=>y<.075?own(DK):[.86,.84,.81],{ref:FW,part:1,g,k:lo?1:3});
  const F=[[.11,1.12,.44,.135,.066],[.125,.96,.45,.100,.060],[.13,.80,.455,.066,.048],[.13,.64,.455,.048,.040],[.13,.585,.462,.052,.044],[.13,.53,.455,.043,.038],[.13,.40,.450,.031,.027],[.13,.24,.450,.029,.026],[.13,.175,.452,.038,.034],[.13,.115,.475,.032,.030],[.13,.075,.490,.044,.042],[.13,0,.510,.062,.055]],
    H=[[.10,1.16,-.55,.190,.085],[.13,1.00,-.54,.165,.082],[.14,.84,-.555,.110,.060],[.14,.71,-.615,.064,.044],[.14,.615,-.675,.052,.040],[.14,.54,-.665,.045,.037],[.14,.40,-.645,.034,.029],[.14,.24,-.630,.031,.028],[.14,.175,-.625,.039,.035],[.14,.115,-.600,.033,.030],[.14,.075,-.586,.044,.042],[.14,0,-.566,.062,.055]];
  const G=[[1.0,.45,.585,0,1],[1.0,.45,.585,.5,1],[1.04,-.55,.60,.75,-1],[1.04,-.55,.60,.25,-1]];
  const p=knit([body,loft(HP,lo?n:16,face,{part:2,k:lo?1:4,sq:.05}),...[F,mirror(F),H,mirror(H)].map((P,i)=>leg(P,G[i]))],.080,warp,bump);
  // mane, forelock and a long tail
  p.push(loft([[.012,1.45,.50,.03,.010],[.020,1.50,.62,.070,.016],[.026,1.585,.735,.085,.018],[.024,1.675,.84,.075,.017],[.010,1.735,.925,.04,.014],[0,1.71,1.01,.015,.010]],lo?6:9,(t,s,e,x,y,z)=>own(DK.map(v=>v*(.8+.5*Math.abs(Math.sin(z*90+y*70))))),{k:lo?1:4}),
    loft([[0,1.29,-.775,.03,.028],[0,1.24,-.865,.035,.036],[0,1.06,-.915,.050,.055],[0,.84,-.925,.056,.060],[0,.62,-.915,.042,.046],[0,.46,-.905,.010,.012]],lo?6:9,(t,s,e,x,y)=>own(DK.map(v=>v*(.8+.6*Math.abs(Math.sin(s*9+y*6))))),{ref:FW,part:3,k:lo?1:4}),
    ...both([[.040,1.735,.965,.022,.018],[.052,1.785,.965,.026,.014],[.058,1.835,.970,.016,.008],[.060,1.868,.976,.003,.003]],P=>loft(P,lo?5:7,()=>[.80,.78,.75],{part:2,k:lo?1:3,ref:FW})));
  if(!lo)for(const s of[1,-1])p.push(orb(s*.079,1.625,1.060,.0195,[-.012,-.009,-.008]),orb(s*.077,1.638,1.058,.022,[.5,.48,.46],2,[.6,.6,1.1]),orb(s*.030,1.325,1.352,.013,[-.02,-.016,-.015],2,[.8,.9,.7]));
  const RR=(c,P,part=0,q=7)=>p.push(loft(P,lo?5:q,()=>own(c),{part,k:lo?1:2,ref:new THREE.Vector3(.1,.3,1)})),ring=(c,y,z,ry,rx,tl,w,part=0)=>RR(c,Array.from({length:lo?9:15},(_,i)=>{const a=i/(lo?8:14)*6.283;return[Math.cos(a)*rx,y+Math.sin(a)*ry*Math.cos(tl),z+Math.sin(a)*ry*Math.sin(tl),w,w]}),part);
  if(kit){const LE=[.075,.040,.022],HR=[.35,.03,.045];
    // bridle: noseband, cheek straps, brow
    ring(kit==1?LE:HR,1.445,1.205,.088,.068,.86,.008,2);for(const s of[1,-1])RR(kit==1?LE:HR,[[s*.069,1.46,1.20,.007,.007],[s*.080,1.57,1.10,.007,.007],[s*.066,1.70,1.00,.007,.007]],2,5);RR(kit==1?LE:HR,[[.082,1.665,1.03,.007,.007],[0,1.715,1.075,.008,.008],[-.082,1.665,1.03,.007,.007]],2,5);
    if(kit==1){ring([.22,.025,.03],1.19,.545,.235,.178,-.42,.032);ring(LE,1.06,.18,.262,.214,0,.011);ring(LE,1.10,-.42,.236,.208,0,.009);RR(LE,[[0,1.335,.45,.010,.02],[0,1.305,.15,.010,.02],[0,1.315,-.2,.010,.02],[0,1.365,-.50,.010,.02]],0,5);for(const s of[1,-1])RR(LE,[[s*.18,1.10,.52,.012,.012],[s*.222,1.02,.1,.012,.012],[s*.225,.99,-.3,.012,.012],[s*.23,.92,-.95,.010,.010]],0,5);
      // plume and a row of bells on the brow
      RR([.55,.04,.06],[[0,1.76,.99,.012,.012],[0,1.86,.985,.045,.030],[0,1.96,.965,.05,.035],[0,2.02,.945,.01,.01]],2);if(!lo)for(let i=-2;i<=2;i++)p.push(orb(i*.032,1.695-Math.abs(i)*.012,1.082-Math.abs(i)*.012,.014,[-.62,-.42,-.10]))}
    else{const C2=[.50,.03,.05],Y2=[.68,.42,.05];
      // cloth over the back with a yellow edge, girth, leather saddle, stirrups
      const cl=(w,z0,z1,c)=>{const P=[];for(let i=0;i<=(lo?6:12);i++){const a=-1.45+2.9*i/(lo?6:12);P.push([Math.sin(a)*(w+.216),1.06+Math.cos(a)*(w+.243),(z0+z1)/2,(z1-z0)/2,.009])}const g=loft(P,6,()=>own(c),{part:0,k:1,ref:FW});return g};p.push(cl(0,-.34,.30,Y2),cl(.007,-.30,.26,C2));ring(LE,1.06,.10,.262,.222,0,.013);
      p.push(loft([[0,1.355,-.30,.02,.10],[0,1.375,-.24,.045,.15],[0,1.35,-.05,.030,.14],[0,1.375,.12,.045,.09],[0,1.42,.17,.03,.04],[0,1.42,.20,.01,.02]],lo?6:12,()=>own([.10,.05,.028]),{k:lo?1:3}));for(const s of[1,-1]){RR(LE,[[s*.20,1.27,.02,.008,.014],[s*.25,1.02,.02,.008,.012],[s*.25,.78,.02,.007,.010]],0,5);RR([.35,.34,.32],[[s*.25-.05,.70,.02,.008,.012],[s*.25,.78,.02,.008,.010],[s*.25+.05,.70,.02,.008,.012],[s*.25-.05,.70,.02,.008,.012]],0,5);RR(HR,[[s*.066,1.43,1.20,.006,.006],[s*.10,1.40,.75,.006,.006],[s*.03,1.44,.22,.006,.006]],0,5)}}}
  return done(p)}
// iV: metres walked, head down to graze 0..1, moving, who this is. The stride is given in metres per full step. kind 0 cow, 1 dog, 2 goat
export function hide(stride,swing,kind=0){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0,envMapIntensity:.6}),D=[.64,.52,.62,.58][kind],[ny,nz,nr,dn,up]=[[.93,.44,.30,1.25,.72],[.50,.22,.14,1.05,.55],[.50,.20,.14,1.30,.75],[1.18,.52,.34,1.45,.80]][kind],px=[.92,.36,.35,.985][kind],py=[1.22,.62,.70,1.63][kind],f=v=>v.toFixed(3);m.customProgramCacheKey=()=>'pashu'+kind;m.onBeforeCompile=s=>{s.uniforms.uT=ENV.t;s.uniforms.uWet=ENV.wet;s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute vec3 aG,aK;attribute vec4 iV;uniform float uT;varying vec3 vP;varying float vS,vA;
vec2 tr(vec2 p,vec2 c,float a){p-=c;float k=cos(a),q=sin(a);return vec2(k*p.x-q*p.y,q*p.x+k*p.y)+c;}
// a hoof on the ground stays where it is: it goes back as fast as the animal goes on, then swings forward with the knee bent
vec3 pose(vec3 p,bool n){float w=iV.x/${f(stride)}+iV.w*7.,go=min(1.,iV.z*2.),gz=max(iV.y,0.),zz=max(-iV.y,0.),o=n?0.:1.,on=0.;vec3 b=position;
 if(aG.x>.5&&aG.x<1.5){float u=fract(w+aG.y),A=${f(D*stride*.5)}/aK.x,sw=clamp((u-${f(D)})/${f(1-D)},0.,1.),tn=u<${f(D)}?A*(1.-2.*u/${f(D)}):-A*cos(sw*3.14159),kb=sin(sw*3.14159)*${f(swing*2.6)}*go;
  on=1.-smoothstep(aK.x*.70,aK.x*1.04,b.y);float th=atan(mix((fract(sin(dot(vec2(aG.y*9.+aG.z,iV.w),vec2(12.9,78.2)))*437.5)-.5)*.16,tn,go))*on;
  if(zz>0.){float dn=iV.w>.5?-1.:1.;th=mix(th,(aG.z>0.?.55:.75)+.25*aG.y,zz)*on;kb=mix(kb,aG.z>0.?1.5:1.1,zz);if(!n)p.x+=dn*.065*zz*on*(1.+dn*sign(-b.x)*1.);}

  p.yz=tr(p.yz,vec2(aK.z,aK.y)*o,kb*aG.z*smoothstep(aK.z+.04,aK.z-.04,b.y));if(!n)p.y=aK.x-(aK.x-p.y)/cos(th);p.yz=tr(p.yz,vec2(aK.x,aK.y)*o,-th);}
 else if(aG.x>2.5){if(!n){float l=abs(b.z)*1.1,k=pow(clamp((1.12-p.y)*1.2,0.,1.),1.5);p.x+=(sin(uT*(1.6+iV.w*2.)+iV.w*40.)+.6*sin(uT*4.7+iV.w*9.)*step(.6,sin(uT*.5+iV.w*20.)))*k*.13*l;}}
 else{float hd=aG.x>1.5?1.:smoothstep(${f(px-.12)},${f(px+.02)},b.z),nk=aG.x>1.5?1.:smoothstep(${f(nz-nr*.25)},${f(nz+nr)},b.z),nod=sin(w*12.566)*.022*go+(sin(uT*.7+iV.w*30.)*.035)*(1.-go),yw=(sin(uT*.31+iV.w*50.)+.5*sin(uT*.83+iV.w*20.))*(.24-.12*gz)*(1.-go*.8);
  p.yz=tr(p.yz,vec2(${f(py)},${f(px)})*o,hd*(-${f(up)}*gz+nod*1.5));p.yz=tr(p.yz,vec2(${f(ny)},${f(nz)})*o,nk*(${f(dn)}*gz+nod));p.zx=tr(p.zx,vec2(${f(nz)},0.)*o,nk*yw);}
 if(!n)p.y+=abs(sin(w*6.28318))*.012*go*(1.-on);return p;}`).replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=pose(objectNormal,true);').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vS=iV.w;transformed=pose(transformed,false);').replace('#include <color_vertex>','#include <color_vertex>\nvA=step(color.x,-1e-4);if(vA>.5)vColor.rgb=-color.rgb;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vP;varying float vS,vA;uniform float uWet;float gH;float hh(vec3 p){return fract(sin(dot(p,vec3(17.1,61.7,9.3)))*4375.5);}float hn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+1.),f.x),f.y),f.z);}`).replace('#include <color_fragment>',`#include <color_fragment>
{vec3 q=vP+vS*31.;float px=length(fwidth(vP)),near=1.-smoothstep(.004,.014,px),fur=mix(.5,.6*hn(vP*vec3(110.,85.,24.))+.4*hn(vP*vec3(260.,210.,60.)),near),big=hn(q*${f([4.5,7,6.5,4][kind])}),mid=hn(q*${f([13,24,22,12][kind])}),id=fract(vS*13.7);vec3 c=diffuseColor.rgb,c0=c;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,${f([.80,.86,1,.92][kind])})*${f([.62,.66,1,.80][kind])};c*=.70+.60*fur+.34*(mid-.5)+.34*(big-.5);
${[`float fore=smoothstep(.10,.62,vP.z)*smoothstep(.52,.80,vP.y),low=smoothstep(.44,.30,vP.y);
 // red ones have dark stockings, grey ones a dark neck and hump, some are patched
 if(id<.30)c=mix(c,vec3(.60,.55,.47)*(.8+.3*fur),smoothstep(.52,.60,big+.16*(mid-.5)+.05*(fur-.5)));else if(id<.66)c*=1.-.58*fore*(.75+.5*mid);else c*=1.-.30*fore;
 // ribs under the skin, loose folds down the neck, skin creased behind the elbow
 float rb=sin((vP.z+vP.y*.16)*88.)*smoothstep(-.32,-.16,vP.z)*smoothstep(.27,.14,vP.z)*smoothstep(.66,.76,vP.y)*smoothstep(1.06,.96,vP.y),fo=sin((vP.z*.80-vP.y*.25+.012*mid)*150.)*smoothstep(.44,.54,vP.z)*smoothstep(.90,.80,vP.z)*smoothstep(1.12,.95,vP.y)*smoothstep(.62,.7,vP.y);
 c*=1.+.10*rb+.07*fo;gH=(.0032*rb+.0022*fo)*(1.-smoothstep(.006,.02,px));`,`float sad=smoothstep(.43,.54,vP.y+.05*(mid-.5))*smoothstep(.34,.18,vP.z);
 if(id<.35)c*=mix(vec3(1.),vec3(.30,.27,.26),sad*(.6+.6*mid));else if(id<.62)c=mix(c,vec3(.60,.55,.47)*(.8+.3*fur),smoothstep(.54,.60,big+.1*(mid-.5)));gH=0.;`,`if(id<.26)c=mix(c,vec3(.58,.54,.47)*(.8+.3*fur),smoothstep(.55,.60,big+.1*(mid-.5)));gH=0.;`,`{float lw=smoothstep(.66,.44,vP.y),rb=sin((vP.z+vP.y*.12)*78.)*smoothstep(-.30,-.14,vP.z)*smoothstep(.26,.12,vP.z)*smoothstep(.88,.96,vP.y)*smoothstep(1.24,1.14,vP.y);if(id<.62)c*=1.-.72*lw;else c=mix(c,vec3(.58,.55,.50)*(.8+.3*fur),smoothstep(.40,.34,vP.y));c*=1.+.05*rb;gH=.0016*rb*(1.-smoothstep(.006,.02,px));}`][kind]}
 // old dirt rubbed into the coat, the dark of the back running down in streaks
 if(${kind}==0)c*=1.-.34*smoothstep(.50,.74,.6*hn(vec3(q.x*6.,q.y*3.,q.z*9.))+.4*mid);
 gH+=(fur*.0016+mid*.004*${f([1,.4,.4,.35][kind])})*near;
 // all are dusty underneath and muddy behind
 float mud=smoothstep(${['.60,.02','.24,.0','.26,.0','.55,.0'][kind]},vP.y)*.55+${['smoothstep(-.35,-.62,vP.z)*smoothstep(1.0,.7,vP.y)*.35','0.','0.','0.'][kind]};c=mix(c,vec3(.21,.165,.115),clamp(mud*(.35+1.1*mid)+.10*mid,0.,.8)*${f([1,.7,.6,.55][kind])}*(1.-.5*uWet));${kind==0?'if(id>=.66)c=mix(c,vec3(.045,.034,.027),low*.92);':kind==1?'if(fract(id*3.3+.2)<.6)c=mix(c,vec3(.50,.46,.39)*(.75+.4*fur),max(smoothstep(.16,.10,vP.y+.05*mid),smoothstep(.045,.02,abs(vP.x)+.02*mid)*smoothstep(.16,.24,vP.z)*smoothstep(.56,.48,vP.y)));':''}
 if(vA>.01)c=mix(c,c0,vA);diffuseColor.rgb=c*(1.-.35*uWet);}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);if(abs(dt)>1e-12)normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(gH)*r1+dFdy(gH)*r2));
 // short hair catches the light at the rim
 float rim=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);diffuseColor.rgb*=1.+.45*rim*rim*rim;}`)};return m}
// ---- those that are not traffic: dogs that trot about, goats that eat whatever is there
export const COAT={cow:[0xa8886a,0x8a5a3c,0xcfc7b8,0x74452c,0x4a3d35,0xb9a486,0xd6d0c4],dog:[0x9c7650,0xb5946c,0x3a322c,0x80593c,0xc9b898,0x5e4a38],goat:[0x1a1715,0x1a1715,0x231e1a,0x2c241e,0x6b4a30,0xa39782]};
const MAX={dog:14,goat:16,cow:9},NAG=[0x7a4a2a,0x4a2a1a,0xb8b0a4,0x8a5a34,0x352019,0xa39a8c].map(c=>new THREE.Color(c));
export const ponies=[];   // {s,x,yaw,go,id}: horses for hire on the beach, led to and fro
export function makePashu(scene,{road,kerb,ground,free}){const M={},r=rng(77),L=street.length,all=[];for(const[k,f,st,sw,kd]of[['dog',dogUp,.62,.36,1],['goat',goat,.52,.30,2],['cow',cow,1.02,.29,0]]){const g=f(0),m=new THREE.InstancedMesh(g,hide(st,sw,kd),MAX[k]);g.setAttribute('iV',new THREE.InstancedBufferAttribute(new Float32Array(MAX[k]*4),4).setUsage(THREE.DynamicDrawUsage));m.setColorAt(0,new THREE.Color());m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.count=0;scene.add(m);M[k]=m}
  const O={},E=new THREE.Euler(),Q=new THREE.Quaternion(),V=new THREE.Vector3(),S=new THREE.Vector3(),X=new THREE.Matrix4(),R=Math.random;
  // horses: two before every carriage, one saddled for every pony man
  const team=(kit,n)=>{const g=[0,1].map(lo=>horse(lo,kit)),ms=g.map((g,lo)=>{const m=new THREE.InstancedMesh(g,hide(1.62,.40,3),n);g.setAttribute('iV',new THREE.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(THREE.DynamicDrawUsage));m.setColorAt(0,NAG[0]);m.castShadow=!lo;m.receiveShadow=true;m.frustumCulled=false;m.count=0;scene.add(m);return m});return ms};
  const pair=area.OLD?team(1,24):null,herd=ponies.splice(0),hire=herd.length?team(2,herd.length):null,H=new THREE.Matrix4();
  const stand=(ms,s,x,yaw,dx,dz,y,ph,go,id,d,h=1)=>{const m=ms[d<26?0:1];if(m.count>=m.instanceMatrix.count)return;at(s,x,O);const w=O.yaw+yaw,c=Math.cos(w),q=Math.sin(w),i=m.count++;H.compose(V.set(O.x+c*dx+q*dz,y,O.z-q*dx+c*dz),Q.setFromEuler(E.set(0,w,0)),S.set(h,h,h));m.setMatrixAt(i,H);m.setColorAt(i,NAG[(id*53.7|0)%NAG.length]);m.geometry.attributes.iV.setXYZW(i,ph,0,go,id)};
  const send=ms=>{for(const m of ms){m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;m.geometry.attributes.iV.needsUpdate=true}};
  const dog=(s,sd)=>all.push({k:'dog',s,x:sd*(kerb+.3+r()*1.2),sd,v:0,y:r()*6,to:0,t:r()*4,ph:r()*9,id:.02+r()*.96,c:new THREE.Color(COAT.dog[r()*COAT.dog.length|0]),h:.9+r()*.25});
  for(let s=60;s<L-40;s+=CITY?48+r()*70:70+r()*110){const sd=r()<.6?1:-1,n=r()<.3?3:1;for(let i=0;i<n;i++)if(free(s+i*1.4,sd,2))dog(s+i*1.4,sd)}
  for(let s=90;s<L-40;s+=CITY?420+r()*300:120+r()*130){const sd=r()<.5?1:-1,n=2+(r()*4|0);if(!free(s,sd,4))continue;for(let i=0;i<n;i++)all.push({k:'goat',s:s+(r()-.5)*5,x:sd*(kerb+.5+r()*1.4),sd,v:0,y:r()*6,to:0,t:r()*6,ph:r()*9,id:.02+r()*.96,c:new THREE.Color(COAT.goat[r()*COAT.goat.length|0]),h:r()<.3?.6:.95+r()*.2})}
  if(!CITY)for(let s=150;s<L-60;s+=170+r()*160){const sd=r()<.5?1:-1,n=1+(r()*3|0);if(!free(s,sd,5))continue;for(let i=0;i<n;i++)all.push({k:'cow',s:s+i*2.6+r(),x:sd*(kerb+1.3+r()*1.2),sd,v:0,y:r()*6,to:0,t:r()*9,ph:r()*9,id:.02+r()*.96,c:new THREE.Color(COAT.cow[r()*COAT.cow.length|0]),h:.88+r()*.14})}
  for(const a of all){a.g=a.hd=a.id*7.7%1<(a.k=='dog'?.2:.6)?1:0;a.sl=a.zz=a.k=='dog'&&a.id*5.3%1<.4?1:0;if(a.zz)a.g=a.hd=0}
  const rest=a=>{a.zz=a.k=='dog'&&Math.abs(a.x)>kerb&&R()<.35?1:0;a.hd=!a.zz&&R()<(a.k=='dog'?.25:.65)?.75+R()*.25:0;if(a.zz)a.t+=12};
  return{all,M,yoke(cars,P,time){if(pair){for(const m of pair)m.count=0;for(const c of cars)if(c.k=='tomtom'){const d=c.s-P.s;if(d<-60||d>150)continue;const x=c.l*c.dir,yaw=(c.dir>0?0:Math.PI)+c.psi+(c.yk||0)+(c.yaw0||0),y=ground(c.s,x)+(c.up_||0),go=c.fly||c.wreck>0||c.dead?0:Math.min(1,Math.abs(c.v)*1.3);for(const q of[1,-1])stand(pair,c.s,x,yaw,q*.42,2.62-TZ,y,c.ph*(q>0?1:1.03)+(q>0?0:.7),go,(c.sd*(q>0?1:.61)+.013*q+1)%1,Math.abs(d))}send(pair)}
    if(hire){for(const m of hire)m.count=0;for(const p of herd){const g=p.go?stroll(time,p.go):[0,0,0,0],s=p.s+g[0],d=s-P.s,x=p.go?.x?p.go.x(s):p.x;if(d<-60||d>140)continue;stand(hire,s,x,p.yaw+g[1],0,0,p.y(s,x),g[3]/5.19/.9,g[2],p.id,Math.hypot(d,x-P.x),.90)}send(hire)}},near:(s,x,d)=>all.find(a=>a.k=='dog'&&Math.hypot(a.s-s,a.x-x)<d),scare(s,x,d){for(const a of all)if(Math.hypot(a.s-s,a.x-x)<d){a.run=1.6+R();a.t=a.run;const w=Math.abs(a.x)<kerb?Math.sign(a.x-x||a.sd):a.sd;a.sd=w>0?1:-1;a.tx=a.sd*(kerb+1+R());a.ts=a.s+(R()-.3)*7}},
    step(dt,P){for(const a of all){const d=a.s-P.s;if(d<-40||d>120)continue;a.t-=dt;if(a.run>0||a.tx!=null)a.zz=a.hd=0;a.g+=(a.hd-a.g)*Math.min(1,dt*1.6);a.sl+=(a.zz-a.sl)*Math.min(1,dt*(a.run>0?12:2.5));
      // it was asleep on its feet until the bumper was a metre away
      if(d>-1&&d<4+Math.abs(P.v)*.75&&Math.abs(a.x-P.x)<P.W/2+.7&&Math.abs(P.v)>1.5&&!a.run){a.run=1.3;a.t=1.6;const w=a.x>=P.x?1:-1;a.sd=w;a.tx=P.x+w*(P.W/2+1.9);a.ts=a.s+3;a.yelp=1}
      if(a.run>0)a.run-=dt;else if(a.t<0){a.run=0;if(a.v>.1||R()<.35){a.tx=null;a.t=2+R()*9;rest(a)}else{const cross=a.k=='dog'&&R()<.16;if(cross)a.sd*=-1;a.tx=a.sd*(kerb+(a.k=='cow'?1.3:.3)+R()*1.3);a.ts=a.s+(R()-.5)*(a.k=='dog'?16:4);a.t=cross?14:9}}
      let v=0;if(a.tx!=null){const ds=a.ts-a.s,dx=a.tx-a.x,q=Math.hypot(ds,dx);if(q<.25){a.tx=null;a.t=1.5+R()*7;rest(a)}else{v=a.run>0?4.6:a.k=='dog'?1.25:.55;const w=Math.atan2(dx,ds);let e=((w-a.y+9.42478)%6.28318)-3.14159;a.y+=Math.max(-6*dt,Math.min(6*dt,e));if(Math.abs(e)>1.2)v*=.25;if(a.sl>.25&&!(a.run>0))v=0}}
      a.v+=(v-a.v)*Math.min(1,dt*6);a.s+=Math.cos(a.y)*a.v*dt;a.x+=Math.sin(a.y)*a.v*dt;a.ph+=a.v*dt*(a.v>2?.62:1)}},
    draw(P,near){for(const k in M)M[k].count=0;for(const a of all){const d=a.s-P.s,m=M[a.k];if(d<(near?-12:-45)||d>85||m.count>=MAX[a.k])continue;at(a.s,a.x,O);const i=m.count++,h=a.h;X.compose(V.set(O.x,ground(a.s,a.x)+.07*h*Math.sin(Math.min(1,a.sl)*1.5),O.z),Q.setFromEuler(E.set(0,O.yaw+a.y,a.sl*1.5*(a.id>.5?1:-1))),S.set(h,h,h));m.setMatrixAt(i,X);m.setColorAt(i,a.c);m.geometry.attributes.iV.setXYZW(i,a.ph/h,a.sl>.02?-a.sl:a.g,Math.min(1,a.v*1.4),a.id)}
      for(const k in M){const m=M[k];m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.geometry.attributes.iV.needsUpdate=true}}}}
