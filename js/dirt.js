// What lies about: litter, leaves, brickbats, and the heaps every footpath has. Modelled on news photographs of Dhaka footpaths.
import * as THREE from 'three';
import {mtx,rng} from './util.js';
import {at,street,KERB,FRONT,CITY,HILLY} from './street.js';
import {build,box,cyl,ball,bar,FINE,SOFT} from './parts.js';
import {fixed,solids,stalls} from './props.js';
const S={k:SOFT},A=[1,-1],pk=(r,a)=>a[r()*a.length|0];
// a crumpled thing: a ball with its skin pushed about and hard folds
const crum=(q,x,y,z,c,o={})=>{const g=new THREE.IcosahedronGeometry(1,FINE&&q>.15?3:FINE&&q>.09?2:1),P=g.attributes.position,k=o.k??.42,sd=(x*91+z*57)%7;for(let i=0;i<P.count;i++){const a=P.getX(i),b=P.getY(i),d=P.getZ(i),f=1+k*(Math.sin(a*5.1+sd)*Math.sin(b*4.3+sd*2)+.6*Math.sin(d*9.7+a*7+sd*3))*.6;P.setXYZ(i,a*f,b*f,d*f)}g.computeVertexNormals();return{g,c,k:SOFT,m:mtx(x,y,z,o.rx||0,o.ry||0,0,q*(o.sx||1),q*(o.sy||.6),q*(o.sz||1))}};
const DUST=[0x8a7c68,0x9a8c76,0x75695a,0xa3957e],BRK=[0x7d5444,0x87604e,0x6e4a3c,0x85705f],PLA=[0xaaa698,0x5a6a80,0x7a4440,0x34332f,0x56695a,0x97835a,0xa89f8c,0xb5b0a2,0x8f8876,0x3f3d38];
function bits(kind,seed){const r=rng(seed),p=[],sc=(R=.5)=>{const a=r()*6.3,d=Math.sqrt(r())*R;return[Math.cos(a)*d,Math.sin(a)*d]};
  if(kind==0)for(let i=0;i<(FINE?13:7);i++){const[x,z]=sc(.75),c=pk(r,PLA);r()<.45?p.push(box(.07+r()*.09,.006,.05+r()*.08,x,.012+r()*.012,z,c,{...S,ry:r()*6,rx:(r()-.5)*.5,rz:(r()-.5)*.5})):p.push(crum(.04+r()*.05,x,.022,z,c,{sy:.42,sx:1.35,ry:r()*6,k:.7}))}
  if(kind==1)for(let i=0;i<(FINE?34:14);i++){const[x,z]=sc(.9);p.push({g:new THREE.PlaneGeometry(.045+r()*.05,.025+r()*.025),c:pk(r,[0x6a4a24,0x8a6a30,0x57401f,0x7a7a34,0x94703a]),k:SOFT,m:mtx(x,.012+r()*.012,z,-Math.PI/2+(r()-.5)*.7,(r()-.5)*.6,r()*6.3)})}
  if(kind==2)for(let i=0;i<(FINE?15:8);i++){const[x,z]=sc(.7),q=.03+r()*r()*.13;p.push(box(q*1.5,q*.75,q,x,q*.33,z,pk(r,r()<.35?BRK:DUST),{...S,ry:r()*6,rx:(r()-.5)*.6,rz:(r()-.5)*.5}))}
  if(kind==3){for(let i=0;i<5;i++){const[x,z]=sc(.5);p.push(cyl(.024,.030,.06,x,.026,z,pk(r,[0xe9e4d8,0xd9d2c0,0xe4e0d8]),{n:8,rx:1.5,ry:r()*6}))}for(let i=0;i<3;i++){const[x,z]=sc(.55);p.push(ball(.085,x,.05,z,0x86784c,1.1,.7,1,{...S,n:8,q:5}))}for(let i=0;i<3;i++){const[x,z]=sc(.55);p.push(cyl(.028,.028,.17,x,.028,z,0xa9c4c9,{n:7,rx:1.57,ry:r()*6}),cyl(.014,.014,.03,x,.028,z+.1,0x2f62a0,{n:6,rx:1.57}))}}
  if(kind==4)for(let i=0;i<3;i++){const x=(r()-.5)*.5,z=(r()-.5)*.8,w=.35+r()*.25;p.push(box(w,.06,w*(.6+r()*.5),x,.05+i*.035,z,pk(r,[0x8f8a7e,0xa39d90,0x7d786c]),{...S,ry:r()*3,rx:(r()-.5)*.35,rz:(r()-.5)*.35}))}
  return build(p)}
const lump=(p,r,n,R,H,cs,q0,q1,o={})=>{for(let i=0;i<n;i++){const a=r()*6.3,d=Math.sqrt(r()),q=q0+r()*(q1-q0);p.push(crum(q,Math.cos(a)*d*R,H*(1-d*d)*.95+q*.2,Math.sin(a)*d*R*(o.l||1.3),pk(r,cs),{sx:1.15,sy:.72,ry:r()*6,rx:r()}))}};
const mound=(R,H,c,l=1.3)=>{const g=new THREE.SphereGeometry(1,FINE?22:12,FINE?9:5,0,6.3,0,1.57),P=g.attributes.position;for(let i=0;i<P.count;i++){const a=Math.atan2(P.getZ(i),P.getX(i)),y=P.getY(i),k=1+.12*Math.sin(a*3+1)+.07*Math.sin(a*7);const d=Math.hypot(P.getX(i),P.getZ(i));P.setXYZ(i,P.getX(i)*k*R,Math.max(0,1-d**1.3)*H,P.getZ(i)*k*R*l)}g.computeVertexNormals();return{g,c,k:SOFT,m:mtx(0,0,0),ao:0}};
export function heap(kind){const r=rng(kind*7+3),p=[];
  if(kind==0){p.push(mound(.95,.42,0x4a4234));lump(p,r,FINE?26:14,.8,.42,[0x24262a,0x2a2c31,0xa9a698,0x4a5c74,0x9a8c6a,0x4a6350,0x33322e],.10,.24);lump(p,r,FINE?44:16,1.1,.36,PLA,.03,.08);for(let i=0;i<5;i++)p.push(box(.5+r()*.5,.025,.25,(r()-.5)*1.1,.30+r()*.25,(r()-.5)*1.3,pk(r,[0xb0303a,0xa8894a,0x9a8a70,0xc9b48a]),{...S,ry:r()*6,rx:(r()-.5)*1.1,rz:(r()-.5)*.9}))}
  if(kind==1){// river sand, dug into with a shovel and trodden out thin over the paving
    const m=mound(1.15,.62,0x8e7c60),P=m.g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),e=y/.62,a=Math.atan2(z,x),n=Math.sin(x*9+z*5)*Math.sin(z*11-x*4),bite=Math.max(0,1-Math.hypot(x-.62,z-.5)/.55);const k=e<.16?1.0+.42*Math.abs(Math.sin(a*4.3+2))+.16*Math.sin(a*11):1;P.setXYZ(i,x*k,Math.max(.004,y*(1-.75*bite)+n*.035*Math.min(1,e*3)),z*k)}m.g.computeVertexNormals();p.push(m);
    for(let i=0;i<(FINE?70:26);i++){const a=r()*6.3,d=1.0+r()*r()*.95;p.push(crum(.018+r()*.05,Math.cos(a)*d*1.1,.008,Math.sin(a)*d*1.5,pk(r,[0x8e7c60,0x9a8869,0x7c6b52]),{sx:1.6,sy:.4,ry:r()*6}))}
    // cement bags: squashed under each other, grey with dust, a printed band across
    for(let i=0;i<12;i++){const u=i/6|0,x=-.95+u*.05+(r()-.5)*.06,y=.095+u*.165,z=-.95+(i%6)*.38,ry=(r()-.5)*.35,c=[0x7f7d72,0x8d8878,0x6e6d64][i%3];p.push(box(.56,.15,.33,x,y,z,c,{...S,ry,rz:(r()-.5)*.12}),ball(.30,x,y+.012,z,c,.97,.30,.60,{...S,n:9,q:6,ry}));if(i%2)p.push(box(.20,.004,.24,x,y+.092,z,0x5b6f86,{...S,ry}))}p.push(bar([.2,.35,.3],[.55,1.25,.75],.018,0x7a5c3a,S),box(.24,.03,.30,.13,.36,.18,0x55504a,{...S,rx:.9}));lump(p,r,14,1.35,.02,DUST,.02,.06)}
  if(kind==2){for(let y=0;y<6;y++)for(let i=0;i<4;i++)for(let j=0;j<7;j++)if(y<4||r()<.55&&i>0)p.push(box(.235,.068,.112,-.38+i*.25+(r()-.5)*.012,.04+y*.074,-.42+j*.122,pk(r,BRK),{...S,ry:(r()-.5)*.06}));lump(p,r,18,1.0,.03,BRK,.03,.07)}
  if(kind==3){const R=.30,pipe=(x,y,z)=>{for(const[a,f]of[[R,1],[R-.05,-1]]){const g=new THREE.CylinderGeometry(a,a,1.5,18,1,true);if(f<0)g.scale(1,1,-1);p.push({g,c:f>0?0x9c978a:0x5a564d,k:SOFT,m:mtx(x,y,z,Math.PI/2,0,0),ao:0})}for(const e of A)p.push({g:new THREE.RingGeometry(R-.05,R,18),c:0xa8a396,k:SOFT,m:mtx(x,y,z+e*.75,0,e>0?0:Math.PI,0),ao:0})};pipe(-.31,R,0);pipe(.31,R,.1);pipe(0,R*2.72,.05);lump(p,r,16,1.0,.03,DUST,.03,.08)}
  if(kind==4){for(let i=0;i<(FINE?46:20);i++)p.push(bar([(r()-.5)*.5,.03+r()*.22,-1.9+r()*.2],[(r()-.5)*.6,.03+r()*.22,1.8+r()*.3],.009,pk(r,[0x6a3a24,0x54413a,0x7a4a30]),{...S,n:4}));for(const z of[-1.1,.9])p.push(box(.62,.05,.06,0,.02,z,0x7a5c3a,S));for(let i=0;i<9;i++)p.push(box(1.0,.035,1.4,.95+(r()-.5)*.06,.05+i*.05,(r()-.5)*.12,pk(r,[0x5a4a38,0x6a4a3a,0x7a6a54]),{...S,ry:(r()-.5)*.07}))}
  if(kind==5){for(let i=0;i<7;i++)p.push(box(.62,.07,.92,-.15+i*.085,.40-i*.012,(r()-.5)*.05,pk(r,[0x9c978a,0xa8a294,0x8a857a]),{...S,rz:-.95+i*.03}));lump(p,r,18,1.0,.05,DUST,.03,.09)}
  return build(p)}
export function dirt(scene,{lane,bazaar}){const r=rng(414),L=street.length,m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),y=CITY?.225:.02;
  const B=[0,1,2,3,4].flatMap(k=>[bits(k,k*5+1),bits(k,k*5+2)]),li=B.map(()=>[]),put=(k,s,x,yy)=>li[k*2+(r()*2|0)].push([s,x,yy,r()*6.3,.75+r()*.6]);
  const D=FINE?1:.5;for(const sd of A){for(let s=-20;s<L+40;s+=(CITY?1.5:2.4)/D){const hot=CITY||bazaar(s);if(!hot&&r()<.86)continue;if(lane&&lane(s,sd,5))continue;const u=r();
      if(CITY){// gutter, footpath, foot of the wall
        put(pk(r,[0,1,1,2,0,3,1]),s,sd*(KERB-.12-r()*r()*1.3),.008);if(u<.75)put(pk(r,[0,1,0,3,2]),s+r(),sd*(KERB+.5+r()*3.4),y);if(u<.5)put(pk(r,[1,0,2,1]),s+r(),sd*(FRONT-.45-r()*.5),y);if(u<.12)put(4,s+r(),sd*(KERB+.55+r()*2.6),y-.02)}
      else put(pk(r,[0,1,0,3,2,1]),s,sd*((HILLY?5.0:5.7)+r()*1.7),y)}}
  B.forEach((g,i)=>li[i].length&&fixed(scene,g,m,li[i],null,i<8?48:80,false));
  const H=[0,1,2,3,4,5].map(heap),hp=H.map(()=>[]),busy=s=>stalls.some(t=>Math.abs(t.s-s)<3.6);for(const sd of A)for(let s=46;s<L-30;s+=CITY?17+r()*26:40+r()*70){if(!CITY&&!bazaar(s)&&r()<.65||lane&&lane(s,sd,8))continue;let q=s;for(let k=0;k<6&&stalls.some(t=>t.x*sd>0&&Math.abs(t.s-q)<3.4);k++)q+=1.8;if(stalls.some(t=>t.x*sd>0&&Math.abs(t.s-q)<3.0))continue;
    const k=pk(r,HILLY?[0,1,2]:CITY?[0,0,1,2,3,4,5,0]:[0,1,2,3,1,2]),x=sd*(CITY?KERB+(k==4?2.6:1.35+r()*.5):HILLY?6.1:7.3);hp[k].push([q,x,CITY?.215:.0,r()<.5?0:Math.PI,.85+r()*.35]);solids.push({s:q,x,r:.55})}
  H.forEach((g,i)=>hp[i].length&&fixed(scene,g,m,hp[i],null,FINE?85:60,true))}
