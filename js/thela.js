// Thela gari and rickshaw van: planks on a rusty frame, leaf springs, chain, mudguards, and all the things tied on underneath.
import * as THREE from 'three';
import {mtx,rng} from './util.js';
import {box,cyl,ball,bar,path,spoke,FINE,SOFT,CHROME,HEAD} from './parts.js';
const A=[1,-1],S={k:SOFT},C={k:CHROME},RUST=0x33241b,IRON=0x4a3a30,ring=(R,r,x,y,z,c,o={})=>({g:new THREE.TorusGeometry(R,r,o.n||5,o.m||18,o.a||6.2832),c,k:o.k??SOFT,m:mtx(x,y,z,o.rx||0,o.ry||0,o.rz||0)});
// uneven sun-bleached boards with gaps, nail heads and a chewed edge
export function deck(p,w,z0,z1,y,seed=1){const r=rng(seed),n=Math.round((z1-z0)/.15);for(let i=0;i<n;i++){const z=z0+(i+.5)*(z1-z0)/n,c=[0x8b7a62,0x77654e,0x9a8a70,0x6a5842,0x84705a][r()*5|0],q=(r()-.5)*.05;p.push(box(w+q,.028+r()*.008,(z1-z0)/n-.012,q/2,y+(r()-.5)*.008,z,c,{...S,ry:(r()-.5)*.012}));if(FINE)for(const s of A)p.push(cyl(.007,.007,.006,s*(w/2-.07),y+.02,z,0x3a2a20,{n:5}))}
  for(const s of A)p.push(box(.06,.075,z1-z0+.04,s*(w/2-.09),y-.052,(z0+z1)/2,0x4f3d2c,S),box(.02,.055,z1-z0+.02,s*(w/2+.01),y-.01,(z0+z1)/2,0x6a5038,S));p.push(box(w-.1,.07,.05,0,y-.05,z0+.06,0x4f3d2c,S),box(w-.1,.07,.05,0,y-.05,z1-.06,0x4f3d2c,S))}
// leaf spring, shackles and hub on one side
const spring=(p,x,z,y,ax)=>{for(let i=0;i<4;i++){const L=.34-i*.07;p.push(path([[x,y-.02-i*.013+(i?.0:.02),z-L],[x,y-.075-i*.013,z],[x,y-.02-i*.013+(i?.0:.02),z+L]],.0075,IRON,{...S,n:4}))}p.push(box(.05,.085,.05,x,y-.10,z,0x2a211b,S),bar([x-.03,y+.02,z-.34],[x+.03,y+.02,z-.34],.012,IRON,S),bar([x-.03,y+.02,z+.34],[x+.03,y+.02,z+.34],.012,IRON,S))};
// a bunch of polythene bags on a hook, always
export const bags=(p,x,y,z,c=0x2a2c30)=>{for(let i=0;i<5;i++){const a=i*1.3;p.push({...cyl(.042+i%2*.012,.008,.19+i%3*.03,0,0,0,i%3?c:0x74787a,{n:5,k:SOFT,ao:0}),m:mtx(x+Math.cos(a)*.022,y-.085-i%3*.015,z+Math.sin(a)*.026,Math.sin(a)*.22,a,Math.cos(a)*.22,1,1,.34)})}p.push(bar([x,y,z],[x,y+.06,z],.004,0xc9b98a,{n:3}))};
export const crate=(p,x,y,z,c,ry=0)=>{const M=mtx(x,y,z,0,ry,0),q=[box(.44,.02,.30,0,.01,0,c)];for(const s of A){for(const h of[.06,.13,.20]){q.push(box(.44,.032,.014,0,h,s*.145,c),box(.014,.032,.29,s*.215,h,0,c))}for(const e of A)q.push(box(.025,.22,.025,s*.205,.11,e*.135,c))}p.push(...q.map(f=>({...f,m:M.clone().multiply(f.m)})))};
export const rag=(p,x0,x1,z,y0,y1,c,sd=0)=>{const g=new THREE.PlaneGeometry(1,1,8,3),P=g.attributes.position;for(let i=0;i<P.count;i++){const u=P.getX(i)+.5,v=P.getY(i)+.5;P.setXYZ(i,x0+(x1-x0)*u,y0+(y1-y0)*v+(1-v)*.05*Math.sin(u*17+sd),z+Math.sin(u*19+sd)*.022*(1-v*.6))}g.computeVertexNormals();for(const f of[g,(()=>{const h=g.clone(),I=h.index.array;for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}h.computeVertexNormals();return h})()])p.push({g:f,c,k:SOFT,m:mtx(0,0,0),ao:0})};
// three-wheeled cycle van; deck from z=-1.32 to .22, front wheel at z=1.05
export function cycleVan(o={}){const p=[],B=o.frame??RUST,own=o.own;p.push(spoke(0,1.05,.34,{steer:1}),spoke(.50,-.6,.34),spoke(-.50,-.6,.34));
  // fork with both legs, headset, down tube, top tube, long tail down to the axle
  for(const s of A)p.push(path([[s*.045,.34,1.05],[s*.045,.66,.98],[s*.022,.74,.955]],.012,B,S));p.push(bar([0,.72,.96],[0,1.0,.875],.019,B,S),bar([0,.94,.89],[0,.50,.16],.018,B,S),bar([0,.88,.91],[0,.84,.12],.016,B,S),bar([0,.46,.16],[0,1.0,.04],.017,B,S),box(.05,.05,.03,0,.92,.925,0x8a6a2a,C));
  for(const s of A)p.push(bar([0,.48,.16],[s*.30,.44,-.58],.015,B,S),bar([0,.82,.12],[s*.44,.66,.18],.014,B,S),bar([s*.44,.655,.20],[s*.44,.655,-1.28],.019,IRON,S),bar([s*.44,.655,-.2],[s*.30,.44,-.58],.012,IRON,S));
  p.push(bar([-.50,.34,-.6],[.50,.34,-.6],.021,IRON,S),bar([-.44,.655,-1.28],[.44,.655,-1.28],.018,IRON,S),bar([-.44,.655,.20],[.44,.655,.20],.018,IRON,S),bar([-.44,.655,-.5],[.44,.655,-.5],.015,IRON,S));for(const s of A)spring(p,s*.38,-.6,.60);
  // chain wheel, chain, freewheel, cranks and pedals, brake rod
  p.push(ring(.095,.010,.045,.46,.16,0x6a655c,{k:CHROME,ry:Math.PI/2}),ring(.045,.012,.05,.34,-.6,0x5a554c,{k:CHROME,ry:Math.PI/2}),bar([.047,.555,.16],[.052,.385,-.6],.006,0x2a2622,{...S,n:4}),bar([.047,.365,.16],[.052,.297,-.6],.006,0x2a2622,{...S,n:4}));if(FINE)for(let i=0;i<5;i++)p.push(bar([.045,.46,.16],[.045+0,.46+Math.sin(i*1.257)*.09,.16+Math.cos(i*1.257)*.09],.006,0x6a655c,{...C,n:4}));
  if(!own)for(const s of A){p.push(bar([s*.06,.46,.16],[s*.08,.46-s*.13,.16+s*.08],.010,0x8a857a,C),box(.10,.022,.07,s*.14,.46-s*.13,.16+s*.08,0x1a1816,S))}p.push(bar([.03,.98,.90],[.03,.36,.72],.004,0x8a857a,{...C,n:3}));
  // mudguards
  for(const[x,z,a0,a1,w]of[[0,1.05,.5,2.6,.075],[.50,-.6,.25,2.9,.085],[-.50,-.6,.25,2.9,.085]]){const n=FINE?9:5;for(let i=0;i<n;i++){const a=a0+(a1-a0)*(i+.5)/n;p.push(box(w,.007,.385*(a1-a0)/n+.006,x,.34+Math.sin(a)*.385,z+Math.cos(a)*.385,i%4==2?0x5a3a26:o.guard??0x57513f,{...S,rx:Math.PI/2-a}))}}
  // saddle on springs with a rag tied over it
  p.push({g:new THREE.SphereGeometry(.13,12,7),c:0x33201a,k:SOFT,m:mtx(0,1.045,-.01,-.06,0,0,.92,.34,1.2)},ball(.05,0,1.04,.16,0x33201a,1,.5,1.5,S),ball(.11,0,1.058,-.03,0x8a2a2a,.95,.30,1.05,{...S,n:9}));for(const s of A)for(let i=0;i<3;i++)p.push(ring(.022,.004,s*.055,.985+i*.013,-.08,0x5a554c,{k:CHROME,rx:Math.PI/2,m:9}));
  if(!own)p.push(path([[-.30,.985,.70],[-.20,1.035,.80],[0,1.045,.875],[.20,1.035,.80],[.30,.985,.70]],.012,0x8f8a7e,C),A.map(s=>bar([s*.285,.987,.715],[s*.335,.975,.655],.018,0x1a1816,S)),{...ball(.032,.12,1.07,.84,0xa8a59a,1,.8,1),k:CHROME});
  // lamp, number plate, reflectors, rope coil and pump under the deck
  p.push(cyl(.045,.055,.07,0,.90,1.02,0x6a655c,{...C,rx:Math.PI/2,n:12}),box(.20,.09,.008,0,.62,-1.34,0x1c6b43,S),A.map(s=>ball(.026,s*.40,.62,-1.345,0xb01515,1,1,.4,{k:5})),ring(.10,.020,-.18,.52,-.95,0xb7a070,{rx:.3,ry:.4}),ring(.085,.018,-.16,.50,-.93,0xa38c5c,{rx:.5,ry:.2}),bar([.20,.60,-1.15],[.20,.60,-.72],.020,0x2360b0,S),box(.22,.12,.30,.06,.55,-1.02,0x3d6b52,S));
  deck(p,1.08,-1.32,.24,.71,o.seed||3);return p.flat(9)}
// four-wheeled push cart, deck at .80, sides 14 cm high, things hung on and stuffed underneath
export function pushCart(o={}){const p=[],r=rng(o.seed||5),c=o.side||0x1f6a44,R=.27;for(const z of[-.66,.66]){for(const s of A){p.push(...spoke(s*.50,z,R));spring(p,s*.40,z,.50)}p.push(bar([-.52,R,z],[.52,R,z],.018,IRON,S),box(.92,.07,.07,0,.52,z,0x4f3d2c,S))}
  for(const s of A){p.push(box(.07,.09,1.95,s*.40,.60,0,0x4a3826,S));for(const z of[-.86,0,.86])p.push(box(.05,.16,.05,s*.44,.70,z,0x5f4a34,S))}deck(p,1.12,-1.0,1.0,.79,o.seed||5);
  for(const s of A){for(let i=0;i<2;i++)p.push(box(.022,.066,2.02,s*.565,.848+i*.072,0,i?c:o.side2||0xb8902c,{...S,rz:(r()-.5)*.02}));for(const z of[-.95,-.32,.32,.95])p.push(box(.03,.17,.045,s*.583,.865,z,0x5f4a34,S))}for(const s of A)for(let i=0;i<2;i++)p.push(box(1.12,.066,.022,0,.848+i*.072,s*1.005,i?c:o.side2||0xb8902c,S));
  // shafts to push by, worn shiny
  for(const s of A)p.push(bar([s*.44,.74,.95],[s*.40,.93,1.52],.024,0x6a5238,S));p.push(bar([-.43,.93,1.52],[.43,.93,1.52],.022,0x8a7050,S),box(.10,.12,.14,-.62,R*.5,-.66,0x8a3a26,{...S,ry:.3}),box(.10,.10,.14,.62,R*.45,.70,0x8a3a26,{...S,ry:-.2}));
  // tarpaulin skirt, crates, sack, bucket
  rag(p,-.58,-.02,-1.03,.34,.80,0x2c5a94,1);{const q=[];rag(q,-.95,.20,0,.40,.79,0x2c5a94,2);p.push(...q.map(f=>({...f,m:mtx(-.595,0,0,0,-Math.PI/2,0)})))}
  crate(p,.10,.10,.28,0xb0302a,.1);crate(p,.12,.32,.30,0x2360a0,-.08);p.push(ball(.21,.05,.20,-.30,0xa38f62,1.1,.95,.9,{...S,n:11,q:8}),ball(.05,.05,.40,-.30,0x8f7c52,1,1.1,1,S),cyl(.12,.10,.20,-.34,.12,.05,0x2f6fb0,{n:14}),ring(.115,.007,-.34,.22,.05,0x1f4f86,{rx:Math.PI/2}));bags(p,.60,.86,-.90,0x7c4650);
  return p.flat(9)}
// patched tarpaulin on four bamboo poles, tied with rope and sagging
export function tarp(p,w,l,y,c,z0=0){const bam=0xa8935a;for(const s of A)for(const e of A){p.push(bar([s*w*.44,.80,z0+e*l*.45],[s*w*.47,y-(s<0?.14:0),z0+e*l*.47],.019,bam,S));if(FINE)for(let i=1;i<4;i++)p.push(ring(.021,.004,s*w*(.44+.0075*i),.80+i*.33,z0+e*l*(.45+.005*i),0x7a6638,{rx:Math.PI/2,m:8}))}
  const N=10,M=8,V=[],I=[];for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const u=i/N*2-1,v=j/M*2-1,sag=.10*(1-u*u)*(1-v*v)+.02*Math.sin(u*9+v*5);V.push(u*w*.56,y+(u<0?u*.16:u*.02)-sag+.015,z0+v*l*.56)}for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i;I.push(a,a+N+1,a+1,a+1,a+N+1,a+N+2)}
  for(const f of[0,1]){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V.map((x,i)=>i%3==1?x-f*.006:x),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(Array.from({length:V.length/3*2},(_,i)=>i%2?((i>>1)/(N+1)|0)/M:((i>>1)%(N+1))/N),2));g.setIndex(f?I.map((_,i)=>I[i-i%3+[0,2,1][i%3]]):I);g.computeVertexNormals();p.push({g,c:f?c:c,k:SOFT,m:mtx(0,0,0),ao:0})}
  p.push(box(.42,.008,.36,w*.12,y+.0-.045,z0+l*.14,0xc9b24a,{...S,ry:.2,rz:.03}),bar([-w*.50,y-.10,z0-l*.5],[-w*.50,y-.10,z0+l*.5],.013,bam,S))}

// The real thela gari: a long ladder of bamboo on one axle and two lorry-thin tyres, no springs, no brakes, one man in the shafts
// and another behind. laden: jute sacks roped down; empty ones are left tipped with the tail on the ground.
export function thelaGari(o={}){const p=[],r=rng(o.seed||12),BM=[0x8f7c58,0x7a6848,0x9c8a68,0x6a5a42],y=.80;
  for(const s of A){p.push(...spoke(s*.60,0,.36));p.push({g:new THREE.TorusGeometry(.325,.042,7,FINE?26:14),c:0x171512,k:SOFT,w:[s*.60,.36,0,1],m:mtx(s*.60,.36,0,0,Math.PI/2,0)})}
  p.push(bar([-.70,.36,0],[.70,.36,0],.028,IRON,S),A.map(s=>[box(.09,.34,.16,s*.40,.58,0,0x5a4430,S),box(.10,.10,.9,s*.40,.74,0,0x5a4430,S),ring(.05,.014,s*.44,.36,0,0x2a211b,{ry:Math.PI/2})]));
  // two whole bamboos run right through and become the shafts
  const nodes=(a,b,R,c)=>{p.push(bar(a,b,R,c,{...S,n:FINE?8:5}));if(FINE){const n=Math.round(Math.hypot(b[0]-a[0],b[2]-a[2])/.42);for(let i=1;i<n;i++){const t=i/n;p.push(ring(R*1.04,.006,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,0x7a6638,{m:8,n:3}))}}};
  for(const s of A)nodes([s*.47,y,-1.85],[s*.40,y+.10,2.75],.040,0x84714c);nodes([-.46,y+.10,2.62],[.46,y+.10,2.62],.026,0x917a52);
  for(const x of[-.28,-.10,.10,.28])nodes([x,y,-1.78],[x,y+.02,1.70],.026,BM[(x*50+20|0)%4]);
  // split-bamboo slats, tied every one, some gone
  for(let z=-1.8;z<1.72;z+=.105){if(r()<.07)continue;const c=BM[r()*4|0];p.push(box(1.04+r()*.17,.016,.050+r()*.034,(r()-.5)*.08,y+.048,z+(r()-.5)*.02,new THREE.Color(c).multiplyScalar(.75+r()*.45),{...S,ry:(r()-.5)*.05,rz:(r()-.5)*.012}));if(FINE)for(const s of A)p.push(box(.05,.024,.022,s*.45,y+.050,z,0x6a5a34,{...S,ry:.7}))}
  p.push(path([[.30,.70,-.5],[.34,.52,-.6],[.22,.50,-.8],[.18,.72,-.9]],.010,0xb7a070,{...S,n:4}),box(.30,.05,.20,-.20,.70,-.7,0x7a3430,S));if(!o.laden){p.push(box(.62,.05,.44,-.12,y+.085,-1.1,0x8a7a58,{...S,ry:.12}),box(.56,.04,.40,-.10,y+.13,-1.08,0x7c6c4c,{...S,ry:-.10}));for(let i=0;i<4;i++)p.push(ring(.14-i*.012,.014,.26,y+.075+i*.022,-.55,0x9c8a62,{rx:Math.PI/2+.04*i,m:FINE?14:9}))}
  // rag and wire where the slats are bound, iron straps over the axle blocks
  for(const s of A){for(const z of[-1.5,-.4,.75,1.62])p.push(cyl(.047,.047,.09,s*.46,y+.01,z,[0x5a4a34,0x7a3a34,0x3c4a5c][(z*4+9|0)%3],{...S,n:7,rx:Math.PI/2}));p.push(box(.11,.03,.17,s*.40,.50,0,0x3a2f28,S))}bags(p,-.42,.80,1.75);
  if(o.laden){for(let i=0;i<15;i++){const k=i/6|0,n=i%6,z=-1.45+(n>>1)*.95+k*.25;if(k>1&&n>2)continue;p.push(ball(.42,(n%2?.27:-.27)*(1-k*.12),y+.22+k*.32,z,[0xa8946a,0xb7a77e,0x97835a,0xc9c3ae][(i*3)%4],.66,.44,1.08,{...S,n:12,q:8,ry:(r()-.5)*.2}),box(.09,.12,.05,(n%2?.27:-.27),y+.24+k*.32,z+.44,0x8f7c52,{...S,rz:.5}))}for(const z of[-1.2,-.3,.6])p.push(path([[-.54,y,z],[-.56,y+.30,z],[-.42,y+.80,z],[0,y+1.0,z],[.42,y+.80,z],[.56,y+.30,z],[.54,y,z]],.010,0xc9b07a,{...S,n:4}))}
  return p.flat(9)}
