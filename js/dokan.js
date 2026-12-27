// Bazaar shops and hill houses, put together the way they are built: a timber or bamboo frame, woven bamboo or tin
// nailed over it, loose roof sheets held down with bricks, a propped-up shutter, and what people keep against the wall.
import * as THREE from 'three';
import {rng,mtx,canvasTex} from './util.js';
import {at} from './street.js';
import {build,box,cyl,ball,bar,SOFT,FINE} from './parts.js';
const A=[1,-1],S={k:SOFT},pst=i=>[(i%8)/8,1-((i/8|0)+1)/4,(i%8+1)/8,1-(i/8|0)/4],sgn=i=>[(i%4)/4+.002,1-((i/4|0)+1)/16+.001,(i%4+1)/4-.002,1-(i/4|0)/16-.001];
// split-bamboo matting: thin strips in a twill, greyed by rain and dark towards the seams. One tile is 2.4 m
export const cane=()=>canvasTex(FINE?1024:512,FINE?1024:512,(g,W)=>{const q=rng(12),n=64,c=W/n;g.fillStyle='#4a3a22';g.fillRect(0,0,W,W);
  const tone=Array.from({length:n*2},()=>[36+q()*9,22+q()*20,42+q()*19]);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const f=(x>>4)&1?-1:1,k=((x*f+y)%4+4)%4,over=k<2,[h,s,l]=tone[over?y:n+x],d=(k==0||k==3?-5:2)+q()*5;g.fillStyle=`hsl(${h},${s}%,${l+d-(over?0:7)}%)`;if(over)g.fillRect(x*c,y*c+c*.07,c+.5,c*.86);else g.fillRect(x*c+c*.07,y*c,c*.86,c+.5);
    g.fillStyle='rgba(255,240,205,.13)';if(over)g.fillRect(x*c,y*c+c*.2,c,c*.18);else g.fillRect(x*c+c*.2,y*c,c*.18,c);if(k==1||k==3){g.fillStyle='rgba(25,15,5,.38)';if(over)g.fillRect(x*c+c*.86,y*c,c*.14,c);else g.fillRect(x*c,y*c+c*.86,c,c*.14)}
    if(q()<.02){g.fillStyle='rgba(50,32,12,.6)';over?g.fillRect(x*c+c*.4,y*c,c*.14,c):g.fillRect(x*c,y*c+c*.4,c,c*.14)}if(q()<.004){g.fillStyle='#241a0e';g.fillRect(x*c,y*c,c*(1+q()*2),c)}}
  for(let i=0;i<46;i++){const x=q()*W,w=c*(.6+q()*3),y=q()*W,h=W*(.15+q()*.5),v=g.createLinearGradient(0,y,0,y+h);v.addColorStop(0,'rgba(70,64,54,0)');v.addColorStop(.3,`rgba(70,64,54,${.10+q()*.16})`);v.addColorStop(1,'rgba(70,64,54,0)');g.fillStyle=v;for(const o of[0,-W])g.fillRect(x,y+o,w,h)}},{repeat:true});
// sun grass thatch, bleached on top and dark between the layers. One tile is 2 m
export const thatch=()=>canvasTex(512,512,(g,W)=>{const q=rng(31);g.fillStyle='#5d4d31';g.fillRect(0,0,W,W);for(let b=0;b<5;b++){const y0=b*W/5;for(let i=0;i<900;i++){const x=q()*W,l=W/5*(.6+q()*.75),y=y0+q()*18;g.strokeStyle=`hsla(${34+q()*12},${18+q()*22}%,${30+q()*34}%,.75)`;g.lineWidth=1+q()*1.4;for(const o of[0,-W]){g.beginPath();g.moveTo(x,y+o);g.lineTo(x+(q()-.5)*9,y+l+o);g.stroke()}}const v=g.createLinearGradient(0,y0+W/5-24,0,y0+W/5);v.addColorStop(0,'rgba(24,16,8,0)');v.addColorStop(1,'rgba(24,16,8,.55)');g.fillStyle=v;g.fillRect(0,y0+W/5-24,W,24)}},{repeat:true});
const WOOD=[.245,.185,.125],BAM=[.47,.36,.19],DARK=[.030,.026,.022],IRON=[.10,.095,.09];
// One shop of a row. s: near end along the road, x: its front, sd: side of the road; m: wall material; open: is the
// near / far end free to see; gy(a,z): ground height there; k: which shopfront; stilts: hangs over a slope
export function dokan(bag,{s,x,sd,m,k,seed,open,gy,stilts}){const r=rng(seed*31+7),pick=a=>a[r()*a.length|0],W=3.6,D=3.9,H=2.9,y0=stilts?-.02:.0,E={};
  const P=(a,y,z)=>{at(s+a,x+sd*z,E);return[E.x,y,E.z]},O=(a,z)=>({...at(s+a,x+sd*z,{})}),o=O(W/2,D/2),F=[o.dx,0,o.dz],Z=[o.dz*sd,0,-o.dx*sd];
  const bx=(a,z,y,h,w,l,c,f='tlrfb',mat='plain',uv)=>bag.box(mat,s,O(a,z),y,y+h,w,l,c,uv,f);
  // a sheet seen from both sides, up / down given by ny
  const sheet=(mat,p,q,t,v,uv,c,n=[0,1,0],lo=.42)=>{bag.q(mat,s,p,q,t,v,n,uv,1,1,c);bag.q(mat,s,p,q,t,v,n.map(e=>-e),uv,lo,lo,c)};
  // a stick between two points of the shop
  const beam=(p,q,w,c)=>{const a=P(...p),b=P(...q),d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d),u=Math.abs(d[1])>l*.9?F:[0,1,0],c1=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],l1=Math.hypot(...c1),n1=c1.map(e=>e/l1),n2=[d[1]*n1[2]-d[2]*n1[1],d[2]*n1[0]-d[0]*n1[2],d[0]*n1[1]-d[1]*n1[0]].map(e=>e/l),h=w/2,g=(p,i,j)=>p.map((e,t)=>e+n1[t]*h*i+n2[t]*h*j);
    for(const[i,j,i2,j2,n]of[[1,-1,1,1,n1],[-1,-1,-1,1,n1.map(e=>-e)],[-1,1,1,1,n2],[-1,-1,1,-1,n2.map(e=>-e)]])bag.q('plain',s,g(a,i,j),g(b,i,j),g(b,i2,j2),g(a,i2,j2),n,[0,0,1,1],.9,.9,c)};
  // something round standing on the ground: rings [radius, height], and what fills it
  const turn=(a,z,y,R,c,top,n=FINE?10:7)=>{for(let j=0;j<R.length-1;j++)for(let i=0;i<n;i++){const u=i/n*6.2832,v=(i+1)/n*6.2832,e=[Math.cos((u+v)/2),Math.sin((u+v)/2)],k=.72+.28*Math.max(0,-e[1]),g=(t,q)=>P(a+Math.cos(t)*q[0],y+q[1],z+Math.sin(t)*q[0]);bag.q('plain',s,g(u,R[j]),g(v,R[j]),g(v,R[j+1]),g(u,R[j+1]),[F[0]*e[0]+Z[0]*e[1],.15,F[2]*e[0]+Z[2]*e[1]],[0,0,1,1],k,k,c)}
    const q=R[R.length-1];for(let i=0;i<n;i+=2){const g=t=>P(a+Math.cos(t/n*6.2832)*q[0]*.97,y+q[1],z+Math.sin(t/n*6.2832)*q[0]*.97);bag.q('plain',s,P(a,y+q[1]+(top?q[0]*.32:0),z),g(i),g(i+1),g(i+2),[0,1,0],[0,0,1,1],1,1,top||c)}};
  // one fruit: a five-sided bead
  const gem=(a,z,y,R,c)=>{for(let i=0;i<5;i++){const u=i*1.2566,v=u+1.2566,m_=u+.63,n=[F[0]*Math.cos(m_)+Z[0]*Math.sin(m_),0,F[2]*Math.cos(m_)+Z[2]*Math.sin(m_)],g=(t,k,h)=>P(a+Math.cos(t)*R*k,y+h*R,z+Math.sin(t)*R*k);bag.q('plain',s,g(u,.62,-.75),g(v,.62,-.75),g(v,1,.05),g(u,1,.05),[n[0],-.25,n[2]],[0,0,1,1],.55,.85,c);bag.q('plain',s,g(u,1,.05),g(v,1,.05),g(v,.5,.86),g(u,.5,.86),[n[0]*.8,.6,n[2]*.8],[0,0,1,1],.9,1.1,c);bag.q('plain',s,g(u,.5,.86),g(v,.5,.86),P(a,y+R,z),P(a,y+R,z),[0,1,0],[0,0,1,1],1.1,1.1,c)}};
  const wood=WOOD.map(e=>e*(.75+r()*.5)),pole=m=='cane'?BAM.map(e=>e*(.75+r()*.35)):wood,tint=m=='cane'?[1.02,.98,.92].map(e=>e*(.82+r()*.3)):pick([[.62,.9,.74],[.66,.78,1.0],[1,.74,.58],[.86,.88,.9],[.95,.93,.8]]),low=tint.map((e,i)=>e*[.74,.60,.46][i]),U=m=='cane'?1/2.4:.41;
  // walls: the bottom half metre is stained with splashed mud
  bag.box(m,s,o,y0,.5,D,W,low,[0,0,D*U,.5*U],'lrfb');bag.box(m,s,o,.5,H,D,W,tint,[0,.5*U,D*U,H*U],'lrfb');
  const roof=z=>2.99+z*.125;
  A.forEach((_,i)=>{const e=i?W:0,n=F.map(v=>v*(i?1:-1));bag.q(m,s,P(e,H-.01,0),P(e,H-.01,D),P(e,roof(D)-.03,D),P(e,roof(0)-.03,0),n,[0,H*U,D*U,(H+.4)*U],.8,.8,tint)});
  bag.q(m,s,P(0,H-.01,D),P(W,H-.01,D),P(W,roof(D)-.03,D),P(0,roof(D)-.03,D),Z.map(v=>v),[0,0,W*U,.4],.8,.8,tint);
  // floor and what it stands on
  if(stilts){bx(W/2,D/2,-.14,.12,D+.16,W+.14,wood,'tlrfbu');for(const z of[.35,D/2,D-.2])bx(W/2,z,-.30,.17,.12,W+.2,wood.map(e=>e*.75),'lrfbu');for(const a of[.15,W-.15])for(const z of[.35,D/2,D-.2])bx(a,z,-7.5,7.3,.15,.15,[.26,.185,.11],'lrfb');
    A.forEach((_,i)=>{if(!open[i])return;const a=i?W-.1:.1;beam([a,-.35,D/2],[a,-2.3,D-.2],.07,pole);beam([a,-.35,D-.2],[a,-2.3,D/2],.07,pole);for(let j=0;j<6;j++)bx(i?W+.09:-.09,.3+j*.68,-.12,.075,.08,.05,wood.map(e=>e*.6),'tlrfb')});for(const a of[.15,W-.15])for(const t of[0])beam([a,-.35,D-.15],[W-a,-2.4,D-.15],.06,pole)}
  else{bx(W/2,D/2,-1.3,1.32,D+.3,W+.12,[.36,.29,.21],'tlrfb');bx(W/2,-.28,-.2,.20,.5,W+.1,[.40,.36,.30],'tlrfb')}
  // the frame shows wherever an end is free
  A.forEach((_,i)=>{if(!open[i])return;const e=i?W:0,q=i?1:-1,a=t=>e+q*t;for(const z of[.04,1.3,2.6,D-.04])bx(a(.03),z,y0,roof(z)-y0-.05,.075,.075,pole);for(const y of[.48,1.52,2.52])bx(a(.045),D/2,y,.045,D,.035,pole.map(v=>v*.85));
    if(m=='tin')for(const z of[.65,1.95,3.25])for(const y of[.5,1.54,2.54])bx(a(.07),z,y,.02,.02,.02,IRON,'tlrfb');
    // window: dark room, bars, and a flap of the same wall held open with a stick
    const wz=r()<.5?1.95:3.2,sign=m=='tin'&&r()<.45,win=!sign&&r()<.8;
    if(win){bx(a(.02),wz,1.02,.88,.86,.05,DARK);for(const y of[.98,1.88])bx(a(.05),wz,y,.06,1.0,.07,wood);for(const z of[-.47,.47])bx(a(.05),wz+z,1.0,.92,.06,.07,wood);for(let j=-2;j<=2;j++)bx(a(.055),wz+j*.15,1.04,.84,.022,.022,m=='cane'?BAM:IRON);
      const f=(z,t,y)=>P(a(t),y,wz+z);sheet(m,f(-.5,.58,1.62),f(.5,.58,1.62),f(.5,.08,1.98),f(-.5,.08,1.98),[0,0,1*U,.62*U],tint.map(v=>v*.9),[F[0]*q*.5,.85,F[2]*q*.5]);beam([a(.06),1.08,wz+.38],[a(.55),1.64,wz+.38],.025,BAM)}
    // painted advert on tin, or bills pasted on the matting
    if(sign){const g=r()*64|0,u=sgn(g),f=(z,y)=>P(a(.078),y,z),z0=i==(sd>0)?.7:3.3,z1=4-z0;bag.q('sign',s,f(z0,1.15),f(z1,1.15),f(z1,1.95),f(z0,1.95),F.map(v=>v*q),u,.85,.9)}
    else for(let j=0,n=r()*4|0;j<n;j++){const z=.42+j*.42,y=1.2+r()*.5,u=pst(r()*32|0),f=(b,c)=>P(a(.05),y+c,z+b),[z0,z1]=(i==(sd>0))?[-.17,.17]:[.17,-.17];if(Math.abs(z-wz)>.75)bag.q('post',s,f(z0,0),f(z1,0),f(z1,.48),f(z0,.48),F.map(v=>v*q),u,.8,.9)}
    // against the wall: split firewood, a blue drum, sacks, a gas bottle
    const zf=.55,g0=gy(a(.4),zf),g1=gy(a(.4),1.7);if(g0>-.6){const c=r()*3|0;if(c==0&&g1>-1)for(let y=0;y<5;y++)for(let z=0;z<7;z++){const v=.5+r()*.5;bx(a(.30+r()*.06),1.0+z*.115,Math.min(g0,g1)+y*.105,.095,.10,.42,[.34*v,.23*v,.13*v])}
      else if(c==1){turn(a(.40),zf,g0,[[.28,-.1],[.29,.28],[.30,.295],[.29,.31],[.29,.57],[.30,.585],[.29,.60],[.29,.87]],r()<.5?[.055,.11,.20]:[.17,.075,.04],[.05,.05,.05]);turn(a(.36),zf+.60,g0,[[.12,-.1],[.13,.05],[.13,.26],[.09,.33],[.03,.35],[.03,.38]],[.38,.31,.12])}
      else for(let j=0;j<4;j++){const v=.8+r()*.3;bx(a(.36+r()*.05),.5+(j>>1)*.55,g0-.1+(j%2)*.30,.29,.5,.6,[.50*v,.45*v,.33*v])}}
    // washing on a string under the eave
    if(r()<.45){const y=2.36;beam([a(.34),y,.3],[a(.34),y,D-.2],.012,[.5,.48,.4]);let z=.5;for(let j=0;j<4&&z<3.1;j++){const w=.35+r()*.45,h=.45+r()*.5,c=pick([[.30,.06,.07],[.07,.14,.22],[.42,.30,.10],[.09,.18,.12],[.50,.47,.41],[.22,.09,.17]]);sheet('plain',P(a(.34),y-h,z),P(a(.38),y-h*(.94+r()*.06),z+w),P(a(.34),y,z+w),P(a(.34),y,z),[0,0,1,1],c,F.map(v=>v*q),.8);z+=w+.12}}
    // meter box and the wire that feeds it
    if(!stilts||r()<.4){bx(a(.09),.35,1.75,.26,.17,.10,[.42,.42,.40]);beam([a(.06),2.0,.35],[a(.06),roof(.35),.35],.018,[.02,.02,.02])}});
  // roof: overlapping sheets of different age on rafters, timber along the edges
  const e0=open[0]?-.38:-.07,e1=W+(open[1]?.38:.07),n=5,zf=-.12,zb=D+.32,base=pick([[.95,.62,.46],[.86,.88,.92],[.80,.52,.40],[.66,.80,.72]]);
  for(let j=0;j<n;j++){const a0=e0+(e1-e0)*j/n,a1=e0+(e1-e0)*(j+1)/n+.05,l=(j%2)*.014,v=.72+r()*.4,c=r()<.25?[.72*v,.40*v,.26*v]:base.map(t=>t*v),z=zb-(r()<.3?.14:0);sheet('tin',P(a0,roof(zf)+l,zf),P(a1,roof(zf)+l,zf),P(a1,roof(z)+l,z),P(a0,roof(z)+l,z),[0,0,.36,1.7],c)}
  for(const a of[e0+.03,e1-.03])beam([a,roof(zf)-.055,zf],[a,roof(zb)-.055,zb],.075,wood);beam([e0,roof(zb)-.06,zb-.05],[e1,roof(zb)-.06,zb-.05],.07,wood);A.forEach((_,i)=>{if(open[i])for(const z of[.5,1.9,3.3]){const a=i?W:0;beam([a,roof(z)-.04,z],[i?e1:e0,roof(z)-.04,z],.05,pole)}});
  for(let j=0,c=2+r()*4;j<c;j++){const a=.2+r()*3.2,z=.5+r()*3.2,v=.7+r()*.5;bx(a,z,roof(z)+.01,.08,.13,.25,r()<.7?[.42*v,.17*v,.10*v]:[.34*v,.32*v,.29*v])}
  if(r()<(stilts?.38:.16)){const a=.6+r()*1.4,z=1.1,f=(i,j,h=0)=>P(a+i*1.0,roof(z+j*.6)+.10+(j?.22:0)+h,z+j*.75);sheet('plain',f(0,0),f(1,0),f(1,1),f(0,1),[0,0,1,1],[.018,.030,.085],[0,1,0],.8);for(let j=0;j<=4;j++)beam([a+j*.25,roof(z)+.105,z],[a+j*.25,roof(z+.6)+.325,z+.75],.012,[.55,.56,.57]);for(const j of[0,.5,1])beam([a,roof(z+.6*j)+.105+.22*j,z+.75*j],[a+1,roof(z+.6*j)+.105+.22*j,z+.75*j],.014,[.55,.56,.57]);for(const j of[.1,.9])beam([a+j,roof(z+.7),z+.7],[a+j,roof(z+.7)+.22,z+.7],.03,IRON)}
  else if(r()<.22){const a=.6+r()*2.2,z=1+r()*2,y=roof(z);beam([a,y,z],[a,y+1.9,z],.035,BAM);beam([a-.45,y+1.75,z],[a+.45,y+1.75,z],.016,[.5,.5,.5]);for(let j=0;j<5;j++)beam([a-.4+j*.2,y+1.75,z-.3+j*.03],[a-.4+j*.2,y+1.75,z+.3-j*.03],.012,[.5,.5,.5])}
  // front: posts, awning on brackets, things hung up for sale
  for(const a of[.04,W-.04])bx(a,-.03,0,2.95,.08,.08,pole);bx(W/2,-.05,-.02,.10,.10,W,wood);
  const aw=pick([[.85,.88,.92],[.92,.60,.44],[.60,.80,.70]]),dz=stilts?1.0:1.9,ya=stilts?2.35:2.48;for(let j=0;j<4;j++){const a0=-.1+3.8*j/4,v=.78+r()*.32;sheet('tin',P(a0,ya+(j%2)*.012,-dz),P(a0+.99,ya+(j%2)*.012,-dz),P(a0+.99,2.78,0),P(a0,2.78,0),[0,0,.4,dz*.42],aw.map(t=>t*v))}
  beam([-.1,ya-.03,-dz+.04],[3.7,ya-.03,-dz+.04],.05,pole);for(const a of[.05,W/2,W-.05])beam([a,2.75,-.02],[a,ya-.03,-dz+.05],.045,pole);
  if(stilts)for(const a of[.05,W-.05])beam([a,1.95,-.05],[a,ya-.04,-dz+.12],.04,pole);else for(const a of open[1]?[.08,W-.08]:[.08])bx(a,-dz+.08,-.15,ya+.12,.085,.085,pole);
  if(![1,4,7,10,13].includes(k)){const C=[[.40,.07,.06],[.46,.33,.09],[.08,.22,.12],[.09,.16,.30],[.42,.20,.08],[.28,.08,.18],[.52,.50,.43]];
    for(let t=0,n=2+r()*3|0;t<n;t++){const a=.35+t*.72+r()*.3,z=-.42,c=pick(C);beam([a,2.6,z],[a,1.86,z],.008,[.5,.5,.45]);for(let j=0;j<6;j++){const y=2.42-j*.115,w=.052,d=(j%2)*.02;sheet('plain',P(a-w,y-.11,z+d),P(a+w,y-.11,z+d-.01),P(a+w,y,z),P(a-w,y,z),[0,0,1,1],j%3==2?C[(t+j)%7]:c,Z.map(v=>-v),.85)}}
    if(r()<.4){const a=2.9+r()*.3,z=-.45;beam([a,2.6,z],[a,1.72,z],.02,[.30,.27,.08]);for(let j=0;j<18;j++){const y=2.3-(j/6|0)*.17,g=j*1.05;bx(a+Math.cos(g)*.085,z+Math.sin(g)*.085,y-.15,.15,.042,.042,[.46,.36,.08])}}}
  // the bench put down before this shop, if there is one, gets its legs and a rail
  {const t=bag.b['plain|'+Math.floor(s/260)],c=P(1.8,.42,-1.3),B=WOOD.map(v=>v*1.1);let on=0;if(t&&!stilts)for(let i=0;i<t.p.length&&!on;i+=3)on=Math.abs(t.p[i+1]-.42)<1e-4&&Math.hypot(t.p[i]-c[0],t.p[i+2]-c[2])<.95;if(on){for(const e of[-.66,.66]){for(const z of[-.12,.12])bx(1.8+e,-1.3+z,-.08,.40,.05,.05,B,'lrfb');bx(1.8+e,-1.3,.12,.05,.26,.035,B)}beam([1.14,.15,-1.3],[2.46,.15,-1.3],.04,B)}}
  // the signboard is nailed to battens with the frame showing past it; a smaller, older board hangs under the eave
  if(!stilts){const c=wood.map(v=>v*1.15);for(const y of[2.63,3.60])beam([.0,y,y<3?-.355:-.255],[W,y,y<3?-.355:-.255],.045,c);for(const a of[.03,W-.03])beam([a,2.60,-.35],[a,3.66,-.245],.05,c);for(const a of[.6,W-.6])beam([a,3.30,-.26],[a,roof(.5),.5],.035,c);
    const near=sd>0?[0,1]:[1,0],hang=(a0,w,y,h,z,g,tilt)=>{const u=sgn(g),e=(a,b,o=0)=>P(a0+w*a,y+h*b+tilt*(a-.5),z+o);bag.q('sign',s,e(near[0],0),e(near[1],0),e(near[1],1),e(near[0],1),Z.map(v=>-v),u,.92,1);bag.q('plain',s,e(0,0,.02),e(1,0,.02),e(1,1,.02),e(0,1,.02),Z,[0,0,1,1],.5,.5,[.30,.27,.22]);for(const a of[.08,.92])beam([a0+w*a,y+h+tilt*(a-.5),z],[a0+w*a,ya+.02,z],.008,IRON)};
    if(r()<.42)hang(.35+r()*1.1,1.5+r()*.5,2.02+r()*.06,.38,-dz+.02,r()*64|0,(r()-.5)*.10);
    // a small board across the row, to be read from the road
    if(r()<.38){const g=r()*64|0,u=sgn(g),a=.16+r()*.5,y=1.72+r()*.25,e=(z,t)=>P(a,y+t*.30,-z);for(const d of[1,-1]){const m_=d*sd>0;bag.q('sign',s,e(m_?1.5:.42,0),e(m_?.42:1.5,0),e(m_?.42:1.5,1),e(m_?1.5:.42,1),F.map(v=>v*d),u,.9,1)}for(const z of[.5,1.42])beam([a,y+.30,-z],[a,2.75-z*.15,-z],.010,IRON)}
    // patched tarpaulin let down from the eave against the sun
    if(r()<.34){const a0=r()*1.2,n=FINE?12:6,w=1.7+r()*.6,c=pick([[.075,.105,.15],[.20,.18,.145],[.085,.12,.085],[.15,.10,.075]]),h=.34+r()*.24,pa=1+(r()*(n-2)|0);for(let i=0;i<n;i++){const p=t=>a0+w*t/n,z=t=>-dz-.02+Math.sin(t*2.1+seed)*.075,b=t=>ya-.05-h-Math.sin(t*1.1+seed)*.07-(t%2)*.03;sheet('plain',P(p(i),b(i),z(i)+.10),P(p(i+1),b(i+1),z(i+1)+.10),P(p(i+1),ya-.02,-dz),P(p(i),ya-.02,-dz),[0,0,1,1],c.map((v,j)=>i==pa?[.23,.20,.15][j]:v*(.70+.55*((i*7+seed*3|0)%5)/4)),Z.map(v=>-v),.8)}}
    // what the trade puts out in front, on planks and in sacks; only where country.js has not laid goods (maal) on the same half
    const T_={0:'dry',12:'dry',15:'dry',6:'hard',9:'fruit',8:'pots',5:'pots'}[k],G0=[.20,.165,.11],base_=gy(1.8,-.4);
    if(T_&&r()<.8&&(stilts||(s*3|0)%7<3)){const a0=2.0,y=base_+.04;if(T_=='dry'){for(let i=0;i<3;i++)turn(a0+.25+i*.46,-.34-(i%2)*.06,y-.06,[[.19,0],[.215,.10],[.205,.34],[.225,.40]],[.34,.27,.17].map(v=>v*(.8+r()*.4)),pick([[.62,.56,.42],[.46,.20,.07],[.30,.09,.05],[.55,.40,.16],[.20,.24,.10]]))}
      else if(T_=='fruit'){bx(a0+.6,-.42,y+.30,.05,.62,1.5,G0);for(const e of[-.6,.6])bx(a0+.6+e,-.42,y-.1,.40,.5,.06,G0,'lrfb');for(let i=0;i<3;i++){const c=pick([[.44,.17,.03],[.30,.05,.05],[.20,.26,.07],[.46,.35,.08]]),A0=a0+.13+i*.47;turn(A0,-.42,y+.35,[[.19,0],[.22,.07]],[.30,.23,.13],c.map(v=>v*.35));for(let j=0;j<(FINE?17:9);j++){const h=j<9?0:j<14?1:j<16?2:3,m_=[9,5,2,1][h],t=(j-[0,9,14,16][h])/m_*6.283+h,R=[.155,.085,.035,0][h],v=.75+r()*.45;gem(A0+Math.cos(t)*R,-.42+Math.sin(t)*R,y+.445+h*.07,.052,c.map(e=>e*v))}}}
      else if(T_=='hard'){for(let i=0;i<4;i++)turn(a0+.2+i*.05,-.34,y-.04+i*.075,[[.15,0],[.20,.22]],pick([[.09,.15,.22],[.26,.06,.05],[.08,.17,.10],[.08,.08,.08]]));for(let i=0;i<7;i++)beam([a0+.75+i*.05,y,-.35-r()*.1],[a0+.9+i*.05,y+1.9+r()*.3,-.09],.022,pick([[.40,.41,.40],[.17,.17,.16],[.42,.32,.18]]));for(let i=0;i<2;i++)turn(a0+.62,-.42+i*.02,y-.04+i*.17,[[.17,0],[.22,.03],[.22,.13],[.17,.16]],[.06,.06,.06])}
      else{turn(a0+.4,-.42,y-.04,[[.24,0],[.27,.06],[.265,.34],[.22,.40]],[.22,.12,.07]);turn(a0+.4,-.42,y+.36,[[.17,0],[.25,.08],[.25,.20],[.21,.27],[.24,.30]],[.34,.33,.30],[.32,.20,.06]);bx(a0+1.05,-.40,y+.55,.04,.45,.6,G0);for(const e of[-.25,.25])bx(a0+1.05+e,-.40,y-.1,.66,.4,.05,G0,'lrfb');turn(a0+.95,-.38,y+.59,[[.12,0],[.14,.16],[.05,.20]],[.36,.35,.32]);for(let i=0;i<4;i++)turn(a0+1.17+(i%2)*.09,-.34-(i>>1)*.10,y+.59,[[.025,0],[.03,.08]],[.20,.09,.03])}}}
}
// box with its texture laid in metres
const tb=(w,h,l,x,y,z,k,o={},c=0xffffff)=>{const g=new THREE.BoxGeometry(w,h,l),u=g.attributes.uv,D=[[l,h],[l,h],[w,l],[w,l],[w,h],[w,h]];for(let i=0;i<24;i++){const d=D[i>>2];u.setXY(i,u.getX(i)*d[0]*k,u.getY(i)*d[1]*k)}return{g,c,uv:1,ao:0,k:SOFT,m:mtx(x,y,z,o.rx||0,o.ry||0,o.rz||0)}};
// Bamboo house on stilts. Three meshes: frame, woven walls, roof (0 tin, 1 thatch). Front is +z, floor at 1.5 m
export function stiltHouse(v){const r=rng(61+v),p=[],q=[],t=[],w=v?2.5:3.1,l=v?3.4:4.2,B=0xb8a57c,Q=0x8b7a5a,K=0x66543a,wc=()=>new THREE.Color(1.38,1.34,1.22).multiplyScalar(.84+r()*.30),F=1.5,T=3.55,U=1/2.4,h=v?1.95:1.35;
  // legs, cross braces, joists and a floor of split bamboo that sticks out all round
  const zs=[-l,-l/2,0,l/2,l,l+1.6];for(const x of[-w,-w/3,w/3,w])for(const z of zs){const e=(r()-.5)*.16,d=(r()-.5)*.16;p.push(bar([x*.96+e,-4,z*.97+d],[x*.96,F,z*.97],.042+r()*.026,[Q,K,0x7a6a50][r()*3|0],{n:6,...S}))}for(const x of[-w,w])for(let i=0;i<4;i++)p.push(bar([x*.96,F-.1,zs[i]*.97],[x*.96,-.6,zs[i+1]*.97],.035,Q,S));for(const z of[-l,l/2])p.push(bar([-w*.96,F-.1,z*.97],[w*.96,-.9,z*.97],.035,Q,S));
  for(const z of zs)p.push(bar([-w-.25,F-.09,z*.97],[w+.25,F-.09,z*.97],.06,K,S));p.push(box(w*2+.24,.05,l*2+.2,0,F,0,Q,S));const n=FINE?26:12;for(let i=0;i<n;i++)p.push(box((w*2+.3)/n-.02,.045,1.75,-w-.15+(i+.5)*(w*2+.3)/n,F+.015,l+.87,i%3?B:0x9a8050,S));
  // woven walls, with the door and the windows left open into a dark room
  const y=(F+T)/2,H=T-F,dx=w*.36,dw=.92;q.push(tb(w*2,H,.05,0,y,-l,U,{},wc()),tb(w+dx-dw/2,H,.05,(-w+dx-dw/2)/2,y,l,U,{},wc()),tb(w-dx-dw/2,H,.05,(w+dx+dw/2)/2,y,l,U,{},wc()),tb(dw,.24,.05,dx,T-.12,l,U,{},wc()));
  p.push(box(w*1.9,H-.1,l*1.9,0,y,0,0x17120d,S));
  for(const sd of A){const wz=[-l*.45,l*.42],hw=.42,y1=F+.75,y2=F+1.5;let z0=-l;for(const z of[...wz,null]){const z1=z===null?l:z-hw;q.push(tb(.05,H,z1-z0,sd*w,y,(z0+z1)/2,U,{},wc()));if(z!==null){q.push(tb(.05,y1-F,hw*2,sd*w,(F+y1)/2,z,U,{},wc()),tb(.05,T-y2,hw*2,sd*w,(T+y2)/2,z,U,{},wc()),tb(.03,.82,hw*2.1,sd*(w+.27),y2-.16,z,U,{rz:sd*.72},wc()));p.push(bar([sd*(w+.03),y1+.1,z+.3],[sd*(w+.52),y2-.42,z+.3],.014,B,S));for(const a of[-1,1])p.push(box(.09,y2-y1+.1,.05,sd*(w+.02),(y1+y2)/2,z+a*(hw+.01),K,S));for(const a of[y1,y2])p.push(box(.09,.05,hw*2+.1,sd*(w+.02),a,z,K,S));for(let i=-2;i<=2;i++)p.push(bar([sd*(w+.01),y1,z+i*.14],[sd*(w+.01),y2,z+i*.14],.011,B,{n:4,...S}));z0=z+hw}}
    // halved bamboo tied over the matting
    for(let i=0;i<=8;i++){const z=-l+i*l/4;if(!wz.some(a=>Math.abs(a-z)<.5))p.push(bar([sd*(w+.045),F,z],[sd*(w+.045),T,z],.026,B,S))}for(const a of[F+.42,F+1.72])p.push(bar([sd*(w+.06),a,-l],[sd*(w+.06),a,l],.022,Q,S))}
  for(const z of[-l,l])for(let i=0;i<=6;i++){const x=-w+i*w/3;if(z<0||Math.abs(x-dx)>dw/2+.05)p.push(bar([x,F,z*1.012],[x,T,z*1.012],.026,B,S))}for(const a of[F+.42,F+1.35])p.push(bar([-w,a,-l*1.018],[w,a,-l*1.018],.022,Q,S),bar([-w,a,l*1.018],[dx-dw/2,a,l*1.018],.022,Q,S));
  for(const x of[-dw/2,dw/2])p.push(box(.07,H-.2,.10,dx+x,F+(H-.2)/2,l+.02,K,S));p.push(box(dw+.1,.07,.10,dx,T-.24,l+.02,K,S));q.push(tb(.035,H-.32,dw*.92,dx-dw/2-.05,F+(H-.3)/2,l+dw*.46,U,{},0xd8cdb8));for(const a of[.35,1.4])p.push(box(.05,.06,dw*.92,dx-dw/2-.02,F+a,l+dw*.46,K,S));
  for(const z of[-l,l]){const g=new THREE.BufferGeometry(),e=[-w,T,z,w,T,z,0,T+h*.93,z,w,T,z,-w,T,z,0,T+h*.93,z];g.setAttribute('position',new THREE.Float32BufferAttribute(e,3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,1,2,3,4,5].flatMap(i=>[e[i*3]*U,e[i*3+1]*U]),2));g.computeVertexNormals();q.push({g,c:wc(),uv:1,ao:0,k:SOFT});p.push(bar([-w,T,z*1.012],[w,T,z*1.012],.035,Q,S),bar([0,T,z*1.012],[0,T+h*.9,z*1.012],.028,Q,S))}
  // roof: tin sheets lapped over purlins, or layered thatch with a tied ridge
  const W2=w+.75,L2=l+1.05,an=Math.atan2(h,W2),ln=Math.hypot(h,W2),cz=.4;for(const sd of A){const at_=(u,o)=>[sd*(W2-u*Math.cos(an))+sd*o*Math.sin(an),T-.02+u*Math.sin(an)+o*Math.cos(an)];
    if(v){for(let i=0;i<4;i++){const u=ln*(i+.5)/4,[x,yy]=at_(u,.07+i*.02);t.push(tb(ln/4+.16,.17,L2*2+.9-i*.05,x,yy,cz,.5,{rz:-sd*an}))}}
    else{const m=9,s=(L2*2+.9)/m;for(let i=0;i<m;i++){const c=[0xb4a79c,0x9a8a80,0xc0b8b0,0xa06a4c,0xb0aca6][r()*5|0],[x,yy]=at_(ln/2,.05+(i%2)*.016),g=new THREE.PlaneGeometry(s+.07,ln+.1).rotateX(-Math.PI/2).rotateY(Math.PI/2),u=g.attributes.uv;for(let j=0;j<u.count;j++)u.setXY(j,u.getX(j)*.45,u.getY(j)*1.2);t.push({g,c,uv:1,ao:0,k:SOFT,m:mtx(x,yy,cz-L2-.45+(i+.5)*s,0,0,-sd*an)})}}
    for(let i=0;i<4;i++){const[x,yy]=at_(ln*(i+.12)/4,-.02);p.push(bar([x,yy,cz-L2-.35],[x,yy,cz+L2+.35],.03,Q,S))}for(let i=0;i<=5;i++){const z=cz-L2-.3+i*(L2*2+.6)/5,a=at_(0,-.06),b=at_(ln,-.06);p.push(bar([a[0],a[1],z],[b[0],b[1],z],.034,K,S))}}
  if(v){t.push(tb(.62,.16,L2*2+.95,0,T+h+.13,cz,.5));for(let i=0;i<7;i++){const z=cz-L2+i*L2/3;for(const sd of A)p.push(bar([sd*-.12,T+h+.36,z],[sd*.55,T+h-.12,z+.05],.022,Q,S))}}else{p.push(box(.42,.03,L2*2+.92,0,T+h+.075,cz,0x8f8a84,S));for(let i=0;i<6;i++)p.push(box(.24,.08,.12,(i%2?1:-1)*(.8+r()*1.3),0,0,0x8a4630,S)),p[p.length-1].m=(()=>{const sd=i%2?1:-1,u=.6+r()*(ln-1.2);return mtx(sd*(W2-u*Math.cos(an)),T+.1+u*Math.sin(an),cz-L2+.6+r()*(L2*2-1),0,r(),-sd*an)})()}
  // veranda rail, roof posts, ladder, and the things of the house
  const V=l+1.62;for(const x of[-w,-w*.35,w])p.push(bar([x,F,V],[x,T-.02,V],.05,Q,S));for(const a of[.38,.82])p.push(bar([-w,F+a,V],[-w*.02,F+a,V],.03,B,S));for(let i=0;i<9;i++)p.push(bar([-w+i*w*.12,F,V],[-w+i*w*.12,F+.82,V],.017,B,{n:5,...S}));
  for(const x of[-.42,.42])p.push(bar([dx+x,F+.02,V+.1],[dx+x,-.6,V+1.75],.05,Q,S));for(let i=0;i<8;i++)p.push(bar([dx-.46,F-.18-i*.26,V+.24+i*.205],[dx+.46,F-.18-i*.26,V+.24+i*.205],.035,B,S));
  p.push(bar([-w+.05,F+1.72,V-.06],[dx-.6,F+1.68,V-.06],.007,0xc9c2a8,{n:3,...S}));for(let i=0;i<5;i++){const a=.42+r()*.12,e=.55+r()*.5;p.push(box(a,e,.012,-w+.4+i*.55,F+1.68-e/2,V-.06,[0x7d2f38,0x3d5f6b,0xa98a48,0x4a6650,0xb5ae9e][i],{...S,ry:(r()-.5)*.2}))}
  for(const[x,z,b]of[[-w+.4,l+.45,1],[-w+.85,l+.38,.8]])p.push(ball(.18*b,x,F+.2*b,z,0x7d4630,1,.95,1,S),cyl(.07*b,.09*b,.07*b,x,F+.40*b,z,0x7d4630,S));p.push(cyl(.17,.25,.5,-w+1.45,F+.28,l+.32,0x9c7c45,{n:12,...S}),cyl(.255,.255,.04,-w+1.45,F+.53,l+.32,0x6b5230,{n:12,...S}));p.push(box(.3,.05,.9,w-.45,F+.32,l+.75,K,S),[-.35,.35].map(a=>box(.26,.3,.05,w-.45,F+.16,l+.75+a,K,S)));
  for(let i=0;i<(FINE?40:18);i++){const a=0x4d3a24+(i%3)*0x0c0906;p.push(bar([-w*.8,.05+(i/10|0)*.12,-l*.6+(i%10)*.13],[-w*.8+1.3,.06+(i/10|0)*.12,-l*.6+(i%10)*.13+r()*.05],.05,a,{n:5,...S}))}
  return[build(p.flat(9)),build(q),build(t)]}