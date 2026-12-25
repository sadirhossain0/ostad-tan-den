// Dhaka-Aricha Highway at Manikganj: paddy to the horizon, ponds, tin houses, a bazaar.
import * as THREE from 'three';
import {rng,lerp,canvasTex} from './util.js';
import {street,at,toRoad,KERB,FRONT} from './street.js';
import {Bag,T,roadMesh,plantTrees,plantPalms} from './city.js';
import * as P from './paint.js';
import {decorate} from './deshi.js';
import {dirt} from './dirt.js';
import {furnish,poles} from './furn.js';
import {clearProps,solids,makeLamps,makeStalls,post} from './props.js';
import {buildPlaces,cleared,places} from './landmarks.js';
import {worn} from './city.js';
import {tufts} from './ground.js';
import {plotLand,crops,avenue,plant} from './green.js';
export function buildCountry(scene){
  const r=rng(71),pick=a=>a[r()*a.length|0],bag=new Bag(),L=street.length,lam=(map,o={})=>new THREE.MeshLambertMaterial({map,vertexColors:true,...o});
  clearProps();const mats={plain:worn(lam(null)),shop:lam(P.shops()),sign:lam(P.signs()),post:lam(P.posters()),tin:lam(T('corrugated_iron_02_d',1)),wall:lam(T('plastered_wall_04_d',1)),brick:lam(T('brick_wall_006_d',1)),wire:new THREE.MeshBasicMaterial({color:0x14120f})};
  // land: plots of paddy, mustard and stubble with raised mud paths between them
  const pos=[],aR=[],col=[],idx=[],X=[-900,-300,-90,-24,-13,-8.2,-5,5,8.2,13,24,90,300,900];let row=0;
  for(let s=-700;s<=L+700;s+=20,row++){for(const x of X){const o=at(s,x),a=Math.abs(x);pos.push(o.x,a<=8.3?-.03:a<14?-.9:a<25?-1.15:-1.2,o.z);aR.push(s,x);col.push(...(a<14?[.55,.62,.42]:[1,1,1]))}if(row)for(let i=0;i<X.length-1;i++){const a=(row-1)*X.length+i,b=a+X.length;idx.push(a,b,a+1,a+1,b,b+1)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aR',new THREE.Float32BufferAttribute(aR,2));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();if(g.attributes.normal.getY(20)<0){for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+1]]=[idx[i+1],idx[i]];g.setIndex(idx);g.computeVertexNormals()}
  const land=new THREE.Mesh(g,plotLand(new THREE.MeshLambertMaterial()));land.receiveShadow=true;land.frustumCulled=false;scene.add(land);
  // grassy shoulder
  for(let s=-160;s<L+200;s+=8)for(const sd of[1,-1]){const a=at(s,sd*5.6),b=at(s,sd*8.3),c=at(s+8,sd*8.3),d=at(s+8,sd*5.6);bag.q('mud',s,[a.x,.0,a.z],[b.x,-.02,b.z],[c.x,-.02,c.z],[d.x,.0,d.z],[0,1,0],[0,s/5,.6,s/5+1.6],1,1,[1.25,1.3,.9])}
  mats.mud=lam(T('brown_mud_leaves_01_d',1));
  const water=new THREE.MeshStandardMaterial({color:0x3d4a35,roughness:.08,metalness:.15}),wet=[];
  for(const p of street.ponds){const q=[];for(let i=0;i<p.p.length;i+=2)q.push(new THREE.Vector2(p.p[i],p.p[i+1]));const m=new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(q.map(v=>new THREE.Vector2(v.x,-v.y)))).rotateX(-Math.PI/2),water);m.position.y=-1.02;m.receiveShadow=true;scene.add(m);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const v of q){x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);z0=Math.min(z0,v.y);z1=Math.max(z1,v.y)}wet.push([x0,x1,z0,z1])}
  const pond=(x,z)=>wet.some(w=>x>w[0]-1&&x<w[1]+1&&z>w[2]-1&&z<w[3]+1),trees=[],lane=(s,sd,w=5)=>street.junctions.some(j=>j[1]==sd&&Math.abs(j[0]-s)<w);
  // houses on their real footprints: tin walls and tin roofs, some brick
  function house(b){const n=b.p.length/2,o={...at(b.s,0)};let cx=0,cz=0,e=0,bl=0;for(let i=0;i<n;i++){cx+=b.p[i*2]/n;cz+=b.p[i*2+1]/n}for(let i=0;i<n;i++){const j=(i+1)%n,dx=b.p[j*2]-b.p[i*2],dz=b.p[j*2+1]-b.p[i*2+1],l=Math.hypot(dx,dz);if(l>bl){bl=l;o.dx=dx/l;o.dz=dz/l}}
    let u=0,v=0;for(let i=0;i<n;i++){const x=b.p[i*2]-cx,z=b.p[i*2+1]-cz;u=Math.max(u,Math.abs(x*o.dx+z*o.dz));v=Math.max(v,Math.abs(x*o.dz-z*o.dx))}o.x=cx;o.z=cz;const l=Math.min(u*2,24),w=Math.min(v*2,14),br=b.l>1||r()<.3,h=b.l>1?b.l*3:2.7,c=br?pick([[1,.97,.85],[.82,.95,.95],[1,.86,.78],[.9,1,.85]]):pick([[.75,.95,1.1],[.7,1,.8],[1,1,1],[1,.75,.6]]),m=br?(r()<.4?'brick':'wall'):'tin',y=b.d<14?-.35:-1.15;
    bag.box(m,b.s,o,y-.6,y+h,w,l,c,[0,0,l/3,h/3],'lrfb');const side=(a,k)=>[o.x+o.dz*a+o.dx*k,o.z-o.dx*a+o.dz*k];
    for(const sd of[1,-1])for(let k=-l/2+1.2;k<l/2-.8;k+=2.4){const dr=r()<.35,[x,z]=side(sd*(w/2+.02),k);bag.box('plain',b.s,{...o,x,z},y+(dr?0:.9),y+(dr?2:1.9),.05,dr?.9:.8,dr?[.3,.16,.08]:[.08,.09,.09],undefined,'lrt')}
    if(b.l>1){bag.box('plain',b.s,o,y+h,y+h+.12,w+.3,l+.3,[.55,.54,.5],undefined,'tlrfbu')}else{const rt=y+h+w*.28,ov=.45,ti=pick([[1,.62,.45],[.9,.9,.92],[.8,.5,.38],[.7,.85,.95]]);for(const sd of[1,-1]){const[a,A]=side(sd*(w/2+ov),-l/2-ov),[c1,C]=side(sd*(w/2+ov),l/2+ov),[d,D]=side(0,l/2+ov),[e1,E]=side(0,-l/2-ov);for(const nn of[1,-1])bag.q('tin',b.s,[a,y+h-.12,A],[c1,y+h-.12,C],[d,rt,D],[e1,rt,E],[o.dz*sd*.4*nn,.9*nn,-o.dx*sd*.4*nn],[0,0,l/2.5,w/4],nn>0?1:.4,nn>0?1:.4,ti)}for(const k of[-l/2,l/2]){const[a,A]=side(w/2,k),[d,D]=side(-w/2,k),[t,Q]=side(0,k);bag.q('tin',b.s,[a,y+h-.02,A],[d,y+h-.02,D],[t,rt-.05,Q],[t,rt-.05,Q],[o.dx*Math.sign(k),0,o.dz*Math.sign(k)],[0,0,1,1],.8,.8,c)}}
    if(r()<.7){const t=toRoad(cx,cz);for(let i=0;i<2+r()*3;i++){const a=r()*6.3,x=t.x+Math.cos(a)*(w/2+4+r()*4),s=t.s+Math.sin(a)*(l/2+3+r()*4);if(Math.abs(x)>FRONT+1)trees.push([s,x,.7+r()*.7])}}}
  street.buildings.forEach(b=>{const q=toRoad(b.p[0],b.p[1]);if(!cleared(q.s,q.x,4))house(b)});
  // roadside bazaars: a row of tin shops tight to the shoulder
  for(const[c,len]of[[120,150],[1210,190],[2480,170],[L-90,150]])for(const sd of[1,-1])for(let s=c-len/2;s<c+len/2;s+=3.7){if(r()<.13||lane(s,sd,4))continue;const x=sd*(FRONT-1.6),o=at(s+1.8,x+sd*2),p=(a,y,z)=>{const e=at(s+a,x+sd*z);return[e.x,y,e.z]},N=[-o.dz*sd,0,o.dx*sd],k=r()*16|0,uv=[(k%8)/8+.002,k<8?.504:.004,(k%8+1)/8-.002,k<8?.996:.496],a0=sd>0?0:3.6,a1=sd>0?3.6:0;
    bag.box('tin',s,o,-1.2,3,3.9,3.6,pick([[.9,.9,.95],[.7,.9,.8],[1,.8,.65]]),[0,0,1.4,1.4],'lrfb');bag.q('shop',s,p(a0,0,-.03),p(a1,0,-.03),p(a1,2.7,-.03),p(a0,2.7,-.03),N,uv,.75,1);const g=r()*64|0;bag.q('sign',s,p(a0,2.65,-.35),p(a1,2.65,-.35),p(a1,3.6,-.25),p(a0,3.6,-.25),N,[(g%4)/4+.002,1-((g/4|0)+1)/16+.001,(g%4+1)/4-.002,1-(g/4|0)/16-.001]);
    for(const nn of[1,-1]){bag.q('tin',s,p(-.1,2.5,-1.9),p(3.7,2.5,-1.9),p(3.7,2.85,0),p(-.1,2.85,0),[0,nn,0],[0,0,1.4,.8],nn>0?1:.45,nn>0?1:.45,pick([[1,.65,.5],[.85,.88,.92]]));bag.q('tin',s,p(-.1,3.05,-.1),p(3.7,3.05,-.1),p(3.7,3.6,4.1),p(-.1,3.6,4.1),[0,nn,0],[0,0,1.4,1.4],nn>0?.9:.4,nn>0?.9:.4)}
    bag.box('plain',s,at(s+.2,x-sd*1.8),0,2.5,.08,.08,[.35,.25,.15]);{const h=(s*3|0)%7;if(h<3&&![1,4,7,10].includes(k))post(s+1.8,x-sd*.45,{y:.02,yaw:-sd*1.57+(h-1)*.25})}if(r()<.4&&(post(s+1.3,x-sd*1.3,{y:.42,pose:1,yaw:-sd*1.57}),(s|0)%2&&post(s+2.2,x-sd*1.3,{y:.42,pose:1,yaw:-sd*1.4}),1))bag.box('plain',s,at(s+1.8,x-sd*1.3),.3,.42,.35,1.6,[.4,.27,.16],undefined,'tlrfb')}
  // sellers in front of the shops and a few alone on the shoulder
  {const q=rng(77),st=[];for(const[c,len]of[[120,150],[1210,190],[2480,170],[L-90,150]])for(const sd of[1,-1])for(let s=c-len/2+4;s<c+len/2;s+=11+q()*16)if(!lane(s,sd,6))st.push([s,sd*(7.0+q()*.5),[0,4,4,5,1,7,6,2,4,8,0,3][q()*12|0]]);for(let s=330;s<L-260;s+=190+q()*170){const sd=q()<.5?1:-1;if(!lane(s,sd,7)&&![120,1210,2480,L-90].some(c=>Math.abs(c-s)<120)&&!places().some(p=>p.sd==sd&&Math.abs(p.s-s)<p.half+6))st.push([s,sd*7.1,[6,4,0,7][q()*4|0]])}makeStalls(scene,st);furnish(scene,{lane,bazaar:s=>[120,1210,2480,L-90].some(c=>Math.abs(c-s)<105)});dirt(scene,{lane,bazaar:s=>[120,1210,2480,L-90].some(c=>Math.abs(c-s)<105)})}
  // big shade trees, both sides, as on every old highway
  const bz=s=>[120,1210,2480,L-90].some(c=>Math.abs(c-s)<100);for(let s=-120;s<L+200;s+=8+r()*9)for(const sd of[1,-1]){if(r()<(bz(s)?.75:.12)||lane(s,sd,5)||places().some(p=>p.sd==sd&&Math.abs(p.s-s)<16))continue;const x=sd*(8.4+r()*2.6),o=at(s,x);if(!pond(o.x,o.z)&&r()<.16)trees.push([s,x,1.05+r()*.75])}
  for(let i=0;i<1500;i++){const s=r()*(L+300)-150,x=(r()<.5?1:-1)*(60+r()*r()*420),o=at(s,x);if(!pond(o.x,o.z)&&!cleared(s,x,3)&&Math.sin(o.x/47)+Math.cos(o.z/61)>.5)trees.push([s,x,.8+r()*1.1])}
  for(const p of places())for(let i=0;i<30;i++)trees.push([p.s+(r()-.5)*p.half*2.1,p.sd*(p.d+38+r()*30),1.1+r()*.8]);const palms=[];for(let i=trees.length-1;i>=0;i--)if(Math.abs(trees[i][1])>12&&i%5<2){const t=trees.splice(i,1)[0];palms.push([t[0],t[1],.75+(i%7)*.07])}plantTrees(scene,trees);plantPalms(scene,palms);
  const near=(s,x)=>places().some(p=>p.sd*x>0&&Math.abs(p.s-s)<p.half+4),free=(s,sd)=>!lane(s,sd,5)&&!near(s,sd),by=avenue(scene,L,free,bz,pond);
  street.buildings.forEach((b,i)=>{const t=toRoad(b.p[0],b.p[1]);if(Math.abs(t.x)<FRONT+4||cleared(t.s,t.x,4))return;const k=['bamboo','banana','mango','banana','bambooB','mahogany','tal'][i%7];for(let j=0;j<(k=='banana'?4:2);j++)by[k].push([t.s+(r()-.5)*13,t.x+Math.sign(t.x)*(r()*9-1),-1.2,r()*6.3,.75+r()*.4])});plant(scene,by);
  crops(scene,L,(s,x,w)=>!lane(s,Math.sign(x),5)&&!near(s,x)&&!(w&&bz(s))&&!cleared(s,x,1)&&(o=>!pond(o.x,o.z))(at(s,x)));
  {const q=rng(5),near=[],reed=[];for(let s=-140;s<L+180;s+=.62)for(const sd of[1,-1]){if(lane(s,sd,4)||bz(s)&&q()<.93||q()<.25)continue;const x=6.9+q()*q()*2.6;near.push([s,sd*x,x>8.3?-.5:-.03,q()*6.3,[.7+q()*.7,.45+q()*.75,.7+q()*.7]])}
  for(let s=-140;s<L+180;s+=1.1)for(const sd of[1,-1]){if(lane(s,sd,4))continue;const x=8.8+q()*4.6;near.push([s,sd*x,x<9.6?-.45:-.95,q()*6.3,[1+q()*.8,.8+q()*.9,1+q()*.8]]);if(!bz(s)&&Math.sin(s*.05+sd)>.35&&q()<.5)reed.push([s,sd*(9.2+q()*3),-.95,q()*6.3,.7+q()*.5])}tufts(scene,near,'grass',85);tufts(scene,reed,'reed',150)}
  // poles, two wires, kilometre posts, brick kilns
  const W=[];let prev=null;for(let s=-80;s<L+120;s+=42){const o=at(s,-9.4);poles.push([s,-9.4,0]);const c=[-.88,0,.88].map(x=>{const e=at(s,-9.4+x);return[e.x,9.93,e.z]});if(prev)c.forEach((b,i)=>{const a=prev[i];let p=a;for(let k=1;k<=8;k++){const t=k/8,q=[lerp(a[0],b[0],t),lerp(a[1],b[1],t)-3.2*t*(1-t),lerp(a[2],b[2],t)];W.push(...p,...q);p=q}});prev=c}
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(W,3));const ln=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x1a1713}));ln.frustumCulled=false;scene.add(ln);
  for(const[s,x]of[[380,230],[700,-310],[1650,270],[1980,-240],[2900,300],[3150,-280]]){const o=at(s,x),m=new THREE.Mesh(new THREE.CylinderGeometry(1.1,2.3,34,14),new THREE.MeshLambertMaterial({map:mats.brick.map,color:0xd8a088}));m.position.set(o.x,16,o.z);scene.add(m);bag.box('brick',s,o,-1.2,2.6,26,52,[1,.8,.7],[0,0,14,1])}
  // straw stacks
  for(let i=0;i<70;i++){const s=r()*L,x=(r()<.5?1:-1)*(17+r()*60),o=at(s,x);if(pond(o.x,o.z)||cleared(s,x))continue;const m=new THREE.Mesh(stack,straw),k=.8+r()*.7;m.scale.set(k,k*(.8+r()*.5),k);m.position.set(o.x,-1.2,o.z);m.castShadow=m.receiveShadow=true;scene.add(m)}
  for(let s=60;s<L;s+=200)solids.push({s,x:6.4,r:.25});const lp=[];for(const c of[120,1210,2480,L-90])for(let s=c-90;s<c+90;s+=30)for(const sd of[1,-1])lp.push([s+(sd>0?0:15),sd*(KERB+2.4)]);makeLamps(scene,lp);const marks=buildPlaces(scene);bag.build(mats,scene);roadMesh(scene);decorate(scene,lane);return{lane,mats,marks}
}
const stack=new THREE.LatheGeometry([[0,0],[1.5,0],[1.9,.9],[1.7,1.8],[.9,2.9],[.12,3.6],[0,3.65]].map(p=>new THREE.Vector2(...p)),12),straw=new THREE.MeshLambertMaterial({color:0xb08f4a});
