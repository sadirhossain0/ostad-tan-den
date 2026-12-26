// Dhaka-Aricha Highway at Manikganj: paddy to the horizon, ponds, tin houses, a bazaar.
import * as THREE from 'three';
import {rng,lerp,canvasTex} from './util.js';
import {street,at,toRoad,KERB,FRONT,ground as groundAt} from './street.js';
import {Bag,T,roadMesh,plantTrees,plantPalms} from './city.js';
import * as P from './paint.js';
import {decorate} from './deshi.js';
import {dirt} from './dirt.js';
import {furnish,poles} from './furn.js';
import {yard} from './bari.js';
import {dokan} from './dokan.js';
import {fixed,clearProps,solids,makeLamps,makeStalls,post,stalls} from './props.js';
import {buildPlaces,cleared,places} from './landmarks.js';
import {worn} from './city.js';
import {tufts} from './ground.js';
import {maal} from './deyal.js';import {plotLand,crops,avenue,plant} from './green.js';import {para,trunks} from './para.js';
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
  mats.mud=lam(T('brown_mud_leaves_01_d',1));mats.earth=lam(T('concrete_layers_d',1));
  const water=new THREE.MeshStandardMaterial({color:0x3d4a35,roughness:.08,metalness:.15}),wet=[];
  for(const p of street.ponds){const q=[];for(let i=0;i<p.p.length;i+=2)q.push(new THREE.Vector2(p.p[i],p.p[i+1]));const m=new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(q.map(v=>new THREE.Vector2(v.x,-v.y)))).rotateX(-Math.PI/2),water);m.position.y=-1.02;m.receiveShadow=true;scene.add(m);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const v of q){x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);z0=Math.min(z0,v.y);z1=Math.max(z1,v.y)}wet.push([x0,x1,z0,z1])}
  const pond=(x,z)=>wet.some(w=>x>w[0]-1&&x<w[1]+1&&z>w[2]-1&&z<w[3]+1),trees=[],lane=(s,sd,w=5)=>street.junctions.some(j=>j[1]==sd&&Math.abs(j[0]-s)<w);
  // houses on their real footprints: tin walls and tin roofs, some brick
  const rs=rng(4242),pickC=v=>[[.05,.17,.13],[.06,.12,.26],[.25,.05,.04],[.20,.12,.05]][Math.abs(Math.round(v*3))%4];const yards=[[],[]];function house(b){const n=b.p.length/2,o={...at(b.s,0)};let cx=0,cz=0,e=0,bl=0;for(let i=0;i<n;i++){cx+=b.p[i*2]/n;cz+=b.p[i*2+1]/n}for(let i=0;i<n;i++){const j=(i+1)%n,dx=b.p[j*2]-b.p[i*2],dz=b.p[j*2+1]-b.p[i*2+1],l=Math.hypot(dx,dz);if(l>bl){bl=l;o.dx=dx/l;o.dz=dz/l}}
    let u=0,v=0;for(let i=0;i<n;i++){const x=b.p[i*2]-cx,z=b.p[i*2+1]-cz;u=Math.max(u,Math.abs(x*o.dx+z*o.dz));v=Math.max(v,Math.abs(x*o.dz-z*o.dx))}o.x=cx;o.z=cz;const l=Math.min(u*2,24),w=Math.min(v*2,14),br=b.l>1||r()<.3,h=b.l>1?b.l*3:2.7,c=br?pick([[1,.97,.85],[.82,.95,.95],[1,.86,.78],[.9,1,.85]]):pick([[.75,.95,1.1],[.7,1,.8],[1,1,1],[1,.75,.6]]),m=br?(r()<.4?'brick':'wall'):'tin',y=b.d<14?-.35:-1.15;
    const doors=new Set;bag.box(m,b.s,o,y-.6,y+h,w,l,c,[0,0,l/3,h/3],'lrfb');const side=(a,k)=>[o.x+o.dz*a+o.dx*k,o.z-o.dx*a+o.dz*k];
    for(const sd of[1,-1])for(let k=-l/2+1.2;k<l/2-.8;k+=2.4){const dr=r()<.35;if(dr)doors.add(sd+'|'+k.toFixed(1));const[x,z]=side(sd*(w/2+.02),k);bag.box('plain',b.s,{...o,x,z},y+(dr?0:.9),y+(dr?2:1.9),.05,dr?.9:.8,dr?[.3,.16,.08]:[.08,.09,.09],undefined,'lrt')}
    // seen from the road: mud splashed up the foot of the wall, nailing rails on tin, bars in the windows
    if(b.d<90&&b.l<2){bag.box(m,b.s,o,y-.6,y+.42,w+.02,l+.02,c.map((v,i)=>v*[.72,.58,.44][i]),[0,0,l/3,.34],'lrfb');if(m=='tin')for(const a of[.5,1.45,2.4])bag.box('plain',b.s,o,y+a,y+a+.045,w+.034,l+.034,[.27,.19,.11],undefined,'tlrfb');
      for(const sd of[1,-1])for(let k=-l/2+1.2;k<l/2-.8;k+=2.4)if(!doors.has(sd+'|'+k.toFixed(1)))for(let i=-2;i<=2;i++){const[x,z]=side(sd*(w/2+.055),k+i*.14);bag.box('plain',b.s,{...o,x,z},y+.9,y+1.9,.018,.022,[.13,.12,.11],undefined,'lrfb')}}
    // upper floors: grilled windows under concrete lintels, a floor band, painted here and there
    if(b.l>1)for(let f=1;f<b.l;f++){bag.box('plain',b.s,o,y+f*3-.10,y+f*3+.06,w+.16,l+.16,[.42,.40,.36],undefined,'tlrfbu');for(const sd of[1,-1])for(let k=-l/2+1.2;k<l/2-.8;k+=2.4){const wx=(a,kk=k)=>{const[x,z]=side(sd*(w/2+a),kk);return{...o,x,z}},Y=y+f*3+.95;bag.box('plain',b.s,wx(.02),Y,Y+1.25,.05,1.2,[.05,.055,.06],undefined,'lrt');bag.box('plain',b.s,wx(.2),Y+1.32,Y+1.40,.45,1.5,[.40,.38,.34],undefined,'tlrfbu');if(b.d<90)for(let i=-2;i<=2;i++)bag.box('plain',b.s,wx(.07,k+i*.24),Y,Y+1.25,.02,.025,[.10,.16,.13],undefined,'lrfb');if(r()<.3){const a=.5+r()*.5;bag.box('plain',b.s,wx(.10,k+(r()-.5)*.5),Y+.95-a,Y+.95,.02,.45,pick([[.45,.08,.08],[.10,.20,.40],[.60,.42,.10],[.55,.52,.46]]),undefined,'lrfb')}}}
    // near the road: raised mud plinth, corner posts, painted shutters, a veranda on bamboo posts and the yard in front
    if(b.d<75){const rd=toRoad(cx,cz),fs=[1,-1].map(sd=>{const[x,z]=side(sd*w/2,0);return Math.abs(toRoad(x,z).x)}),sd=fs[0]<fs[1]?1:-1,V=1.7,gy=b.d<14?0:-.8,at2=(a,k)=>{const[x,z]=side(a,k);return{...o,x,z}};
      if(l>4&&w>3){bag.box('plain',b.s,at2(sd*V/2,0),y-.6,y+.05,w+V+.5,l+.7,[.27,.19,.12],undefined,'tlrfb');bag.box('plain',b.s,at2(sd*(w/2+V+.45),0),y-.6,y-.17,.5,1.5,[.23,.16,.10],undefined,'tlrfb');
        for(const a of[-1,1])for(const e of[-1,1])bag.box('plain',b.s,at2(a*w/2,e*l/2),y,y+h,.13,.13,[.14,.08,.04]);
        for(let k=-l/2+1.2;k<l/2-.8;k+=2.4)if(!doors.has(sd+'|'+k.toFixed(1)))for(const e of[-1,1]){bag.box('plain',b.s,at2(sd*(w/2+.06),k+e*.62),y+.9,y+1.9,.04,.40,pickC(b.s+k));bag.box('plain',b.s,at2(sd*(w/2+.05),k+e*.41),y+.85,y+1.95,.07,.05,[.14,.08,.04])}
        if(b.l<2){const n=Math.max(2,Math.round(l/2.2));for(let i=0;i<=n;i++)bag.box('plain',b.s,at2(sd*(w/2+V),-l/2+i*l/n),y,y+h-.55,.09,.09,[.26,.17,.08]);const[a,A]=side(sd*(w/2-.05),-l/2-.3),[c1,C]=side(sd*(w/2-.05),l/2+.3),[d,D]=side(sd*(w/2+V+.4),l/2+.3),[e1,E]=side(sd*(w/2+V+.4),-l/2-.3);for(const nn of[1,-1])bag.q('tin',b.s,[e1,y+h-.62,E],[d,y+h-.62,D],[c1,y+h-.16,C],[a,y+h-.16,A],[o.dz*sd*.25*nn,.95*nn,-o.dx*sd*.25*nn],[0,0,l/2.5,.8],nn>0?1:.4,nn>0?1:.4,[.86,.72,.6])}
        const[x,z]=side(sd*(w/2+V+.7),0),q=toRoad(x,z),[x2,z2]=side(sd*(w/2+V+4.2),0),q2=toRoad(x2,z2),[x3,z3]=side(sd*(w/2+V+8),0),q3=toRoad(x3,z3);
        if(b.l<2&&Math.min(Math.abs(q3.x),Math.abs(q2.x))>FRONT+2&&!pond(x2,z2)&&!pond(x3,z3)&&!lane(q2.s,Math.sign(q2.x),7)&&!yards.flat().some(t=>Math.hypot(t[0]-q2.s,t[7]-q2.x)<9)&&!street.buildings.some(t=>t!==b&&Math.hypot(t.p[0]-x2,t.p[1]-z2)<6.5)){const n=[-(o.dz*sd),o.dx*sd],f=at(q.s,0,{}),yaw=Math.atan2(-n[1],n[0])-f.yaw;yards[yards.flat().length&1].push([q.s,q.x,y-.02,yaw,1,,,q2.x])}}}
    if(b.l>1){bag.box('plain',b.s,o,y+h,y+h+.12,w+.3,l+.3,[.55,.54,.5],undefined,'tlrfbu')}else{const rt=y+h+w*.28,ov=.45,ti=pick([[1,.62,.45],[.9,.9,.92],[.8,.5,.38],[.7,.85,.95]]);for(const sd of[1,-1]){const[a,A]=side(sd*(w/2+ov),-l/2-ov),[c1,C]=side(sd*(w/2+ov),l/2+ov),[d,D]=side(0,l/2+ov),[e1,E]=side(0,-l/2-ov);const M=b.d<90?Math.max(3,Math.round(l/1.7)):1,mx=(p,q,t)=>p+(q-p)*t;for(let i=0;i<M;i++){const t=i/M,u=Math.min(1,(i+1)/M+.012),q=(i%2)*.014,v=M>1?.74+rs()*.36:1,tc=M>1&&rs()<.2?[.70*v,.40*v,.27*v]:ti.map(e=>e*v);for(const nn of[1,-1])bag.q('tin',b.s,[mx(a,c1,t),y+h-.12+q,mx(A,C,t)],[mx(a,c1,u),y+h-.12+q,mx(A,C,u)],[mx(e1,d,u),rt+q,mx(E,D,u)],[mx(e1,d,t),rt+q,mx(E,D,t)],[o.dz*sd*.4*nn,.9*nn,-o.dx*sd*.4*nn],[0,0,l/2.5/M,w/4],nn>0?1:.4,nn>0?1:.4,tc)}
      if(M>1)for(const[p,P2,g,G2]of[[a,A,e1,E],[c1,C,d,D]])for(const nn of[1,-1])bag.q('plain',b.s,[p,y+h-.30,P2],[g,rt-.17,G2],[g,rt+.02,G2],[p,y+h-.10,P2],[o.dx*nn,0,o.dz*nn],[0,0,1,1],.9,.9,[.26,.17,.09])}if(b.d<90)bag.box('plain',b.s,{...o,x:cx,z:cz},rt-.03,rt+.045,.42,l+ov*2,ti.map(e=>e*.5),undefined,'tlrfb');for(const k of[-l/2,l/2]){const[a,A]=side(w/2,k),[d,D]=side(-w/2,k),[t,Q]=side(0,k);bag.q('tin',b.s,[a,y+h-.02,A],[d,y+h-.02,D],[t,rt-.05,Q],[t,rt-.05,Q],[o.dx*Math.sign(k),0,o.dz*Math.sign(k)],[0,0,1,1],.8,.8,c)}}
    if(r()<.7){const t=toRoad(cx,cz);for(let i=0;i<2+r()*3;i++){const a=r()*6.3,x=t.x+Math.cos(a)*(w/2+4+r()*4),s=t.s+Math.sin(a)*(l/2+3+r()*4);if(Math.abs(x)>FRONT+1)trees.push([s,x,.7+r()*.7])}}}
  street.buildings.forEach(b=>{const q=toRoad(b.p[0],b.p[1]);if(!cleared(q.s,q.x,4))house(b)});
  {const m=worn(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));yards.forEach((l,i)=>l.length&&fixed(scene,yard(i),m,l,null,180))}
  const inYard=(s,x,d)=>yards.some(l=>l.some(t=>Math.hypot(t[0]-s,t[7]-x)<d));
  // roadside bazaars: a row of tin shops tight to the shoulder
  const GD=[],gd=rng(909),wob=(s,k)=>Math.sin(s*.31+k)*.28+Math.sin(s*.83+k*2.1)*.17;
  for(const[c,len]of[[120,150],[1210,190],[2480,170],[L-90,150]])for(const sd of[1,-1]){const row=[];
    // earth trodden bare in front of the shops
    for(let s=c-len/2-6;s<c+len/2+6;s+=2){const e=(q,z)=>{const o=at(q,sd*z);return[o.x,.006,o.z]},n=6.1+wob(s,sd),n2=6.1+wob(s+2,sd);bag.q('earth',s,e(s,n),e(s,FRONT-1.2),e(s+2,FRONT-1.2),e(s+2,n2),[0,1,0],[n/5,s/5,(FRONT-1.2)/5,s/5+.4],1,1,[1.72,1.46,1.10])}
for(let s=c-len/2;s<c+len/2;s+=3.7){if(r()<.13||lane(s,sd,4))continue;const x=sd*(FRONT-1.6),o=at(s+1.8,x+sd*2),p=(a,y,z)=>{const e=at(s+a,x+sd*z);return[e.x,y,e.z]},N=[-o.dz*sd,0,o.dx*sd],k0=r()*16|0,k=k0%3==1&&k0<13&&row.length&&row.at(-1).k%3==1?k0+1:k0,uv=[(k%8)/8+.002,k<8?.504:.004,(k%8+1)/8-.002,k<8?.996:.496],a0=sd>0?0:3.6,a1=sd>0?3.6:0;
    row.push({s,x,k,m:'tin'});bag.q('shop',s,p(a0,0,-.03),p(a1,0,-.03),p(a1,2.7,-.03),p(a0,2.7,-.03),N,uv,.75,1);const g=r()*64|0;bag.q('sign',s,p(a0,2.65,-.35),p(a1,2.65,-.35),p(a1,3.6,-.25),p(a0,3.6,-.25),N,[(g%4)/4+.002,1-((g/4|0)+1)/16+.001,(g%4+1)/4-.002,1-(g/4|0)/16-.001]);
    {const h=(s*3|0)%7;if(![1,4,7,10].includes(k)&&gd()<.55)GD.push([s+(h<3?.95:1.9),x-sd*(h<3?.42:.5),.01]);if(h<3&&![1,4,7,10].includes(k))post(s+2.75,x-sd*.45,{y:.02,yaw:-sd*1.57+(h-1)*.25})}if(r()<.4&&(post(s+1.3,x-sd*1.3,{y:.42,pose:1,yaw:-sd*1.57}),(s|0)%2&&post(s+2.2,x-sd*1.3,{y:.42,pose:1,yaw:-sd*1.4}),1))bag.box('plain',s,at(s+1.8,x-sd*1.3),.3,.42,.35,1.6,[.4,.27,.16],undefined,'tlrfb')}
    row.forEach((q,i)=>dokan(bag,{...q,sd,seed:q.s|0,open:[!row[i-1]||q.s-row[i-1].s>4,!row[i+1]||row[i+1].s-q.s>4],gy:()=>-.05}))}
  // sellers in front of the shops and a few alone on the shoulder
  {const q=rng(77),st=[];for(const[c,len]of[[120,150],[1210,190],[2480,170],[L-90,150]])for(const sd of[1,-1])for(let s=c-len/2+4;s<c+len/2;s+=11+q()*16)if(!lane(s,sd,6))st.push([s,sd*(7.0+q()*.5),[0,4,4,5,1,7,6,2,4,8,0,3][q()*12|0]]);for(let s=330;s<L-260;s+=190+q()*170){const sd=q()<.5?1:-1;if(!lane(s,sd,7)&&![120,1210,2480,L-90].some(c=>Math.abs(c-s)<120)&&!places().some(p=>p.sd==sd&&Math.abs(p.s-s)<p.half+6))st.push([s,sd*7.1,[6,4,0,7][q()*4|0]])}makeStalls(scene,st);maal(scene,GD.filter(g=>!st.some(t=>t[1]*g[1]>0&&Math.abs(t[0]-g[0])<2.5)));furnish(scene,{lane,bazaar:s=>[120,1210,2480,L-90].some(c=>Math.abs(c-s)<105)});dirt(scene,{lane,bazaar:s=>[120,1210,2480,L-90].some(c=>Math.abs(c-s)<105)})}
  // big shade trees, both sides, as on every old highway
  const bz=s=>[120,1210,2480,L-90].some(c=>Math.abs(c-s)<100);for(let s=-120;s<L+200;s+=8+r()*9)for(const sd of[1,-1]){if(r()<(bz(s)?.75:.12)||lane(s,sd,5)||places().some(p=>p.sd==sd&&Math.abs(p.s-s)<16))continue;const x=sd*(8.4+r()*2.6),o=at(s,x);if(!pond(o.x,o.z)&&r()<.16)trees.push([s,x,1.05+r()*.75])}
  for(let i=0;i<1500;i++){const s=r()*(L+300)-150,x=(r()<.5?1:-1)*(60+r()*r()*420),o=at(s,x);if(!pond(o.x,o.z)&&!cleared(s,x,3)&&Math.sin(o.x/47)+Math.cos(o.z/61)>.5)trees.push([s,x,.8+r()*1.1])}
  for(const p of places())for(let i=0;i<30;i++)trees.push([p.s+(r()-.5)*p.half*2.1,p.sd*(p.d+38+r()*30),1.1+r()*.8]);const palms=[];for(let i=trees.length-1;i>=0;i--)if(Math.abs(trees[i][1])>12&&i%5<2){const t=trees.splice(i,1)[0];palms.push([t[0],t[1],.75+(i%7)*.07])}plantTrees(scene,trees.filter(t=>!inYard(t[0],t[1],5)));plantPalms(scene,palms.filter(t=>!inYard(t[0],t[1],5)));
  const near=(s,x)=>places().some(p=>p.sd*x>0&&Math.abs(p.s-s)<p.half+4),free=(s,sd)=>!lane(s,sd,5)&&!near(s,sd),by=avenue(scene,L,free,bz,pond);
  street.buildings.forEach((b,i)=>{const t=toRoad(b.p[0],b.p[1]);if(Math.abs(t.x)<FRONT+4||cleared(t.s,t.x,4))return;const k=['bamboo','banana','mango','banana','bambooB','mahogany','tal'][i%7];for(let j=0;j<(k=='banana'?4:2);j++)by[k].push([t.s+(r()-.5)*13,t.x+Math.sign(t.x)*(r()*9-1),-1.2,r()*6.3,.75+r()*.4])});plant(scene,by);
  crops(scene,L,(s,x,w)=>!lane(s,Math.sign(x),5)&&!near(s,x)&&!(w&&bz(s))&&!cleared(s,x,1)&&!inYard(s,x,6.6)&&(o=>!pond(o.x,o.z))(at(s,x)));
  {const q=rng(5),near=[],reed=[];for(let s=-140;s<L+180;s+=.62)for(const sd of[1,-1]){if(lane(s,sd,4)||bz(s)&&q()<.93||q()<.25)continue;const x=6.9+q()*q()*2.6;near.push([s,sd*x,x>8.3?-.5:-.03,q()*6.3,[.7+q()*.7,.45+q()*.75,.7+q()*.7]])}
  for(let s=-140;s<L+180;s+=1.1)for(const sd of[1,-1]){if(lane(s,sd,4))continue;const x=8.8+q()*4.6;near.push([s,sd*x,x<9.6?-.45:-.95,q()*6.3,[1+q()*.8,.8+q()*.9,1+q()*.8]]);if(!bz(s)&&Math.sin(s*.05+sd)>.35&&q()<.5)reed.push([s,sd*(9.2+q()*3),-.95,q()*6.3,.7+q()*.5])}tufts(scene,near,'grass',85);tufts(scene,reed,'reed',150)}
  // poles, two wires, kilometre posts, brick kilns
  const W=[];let prev=null;for(let s=-80;s<L+120;s+=42){const o=at(s,-9.4);poles.push([s,-9.4,0]);const c=[-.88,0,.88].map(x=>{const e=at(s,-9.4+x);return[e.x,9.93,e.z]});if(prev)c.forEach((b,i)=>{const a=prev[i];let p=a;for(let k=1;k<=8;k++){const t=k/8,q=[lerp(a[0],b[0],t),lerp(a[1],b[1],t)-3.2*t*(1-t),lerp(a[2],b[2],t)];W.push(...p,...q);p=q}});prev=c}
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(W,3));const ln=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x1a1713}));ln.frustumCulled=false;scene.add(ln);
  for(const[s,x]of[[380,230],[700,-310],[1650,270],[1980,-240],[2900,300],[3150,-280]]){const o=at(s,x),m=new THREE.Mesh(new THREE.CylinderGeometry(1.1,2.3,34,14),new THREE.MeshLambertMaterial({map:mats.brick.map,color:0xd8a088}));m.position.set(o.x,16,o.z);scene.add(m);bag.box('brick',s,o,-1.2,2.6,26,52,[1,.8,.7],[0,0,14,1])}
  // straw stacks
  for(let i=0;i<70;i++){const s=r()*L,x=(r()<.5?1:-1)*(17+r()*60),o=at(s,x);if(pond(o.x,o.z)||cleared(s,x))continue;const m=new THREE.Mesh(stack,straw),k=.8+r()*.7;m.scale.set(k,k*(.8+r()*.5),k);m.position.set(o.x,-1.2,o.z);m.castShadow=m.receiveShadow=true;scene.add(m)}
  for(let s=60;s<L;s+=200)solids.push({s,x:6.4,r:.25});const lp=[];for(const c of[120,1210,2480,L-90])for(let s=c-90;s<c+90;s+=30)for(const sd of[1,-1])lp.push([s+(sd>0?0:15),sd*(KERB+2.4)]);makeLamps(scene,lp);const marks=buildPlaces(scene);bag.build(mats,scene);roadMesh(scene);decorate(scene,lane);{const T=Object.entries(by).filter(([k])=>/koroi|mahogany|mango|gum/.test(k)).flatMap(e=>e[1]).filter(t=>Math.abs(t[1])<12);trunks(scene,by);para(scene,{trees:T,town:bz,y:(s,x)=>groundAt(s,Math.abs(x)),ok:(s,x)=>!lane(s,Math.sign(x),4)&&!near(s,x)&&!stalls.some(t=>t.x*x>0&&Math.abs(t.s-s)<2.6)&&!bz(s)})}return{lane,mats,marks}
}
const stack=new THREE.LatheGeometry([[0,0],[1.5,0],[1.9,.9],[1.7,1.8],[.9,2.9],[.12,3.6],[0,3.65]].map(p=>new THREE.Vector2(...p)),12),straw=new THREE.MeshLambertMaterial({color:0xb08f4a});
