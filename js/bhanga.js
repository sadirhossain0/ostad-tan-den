// What a crash leaves on the road: glass, bits of lamp, flakes of paint, a hub cap that rolls away, a length of bumper.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {at} from './street.js';
const R=Math.random,flat=g=>{g=g.index?g.toNonIndexed():g;for(const n of Object.keys(g.attributes))if(n!='position')g.deleteAttribute(n);g.computeVertexNormals();return g};
export const GLASS=[.52,.66,.66],AMBER=[.85,.30,.03],RED=[.50,.015,.02],CLEAR=[.80,.82,.80],BLACK=[.03,.03,.032];
export function makeBhanga(scene,max=260){const shard=new THREE.BufferGeometry();shard.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,-.35, .1,.05,.55, .5,0,-.2, -.5,0,-.35, .5,0,-.2, .0,-.05,-.5, -.5,0,-.35, .5,0,-.2, .1,.05,.55].map(v=>v),3));shard.computeVertexNormals();
  const mat=(o)=>new THREE.MeshStandardMaterial({side:THREE.DoubleSide,...o}),hub=mergeGeometries([flat(new THREE.CylinderGeometry(.17,.19,.022,22)),flat(new THREE.CylinderGeometry(.05,.06,.045,12).translate(0,.008,0)),...Array.from({length:7},(_,i)=>flat(new THREE.BoxGeometry(.022,.012,.10).translate(0,.017,.105).rotateY(i*.898)))]),
    bump=(()=>{const g=new THREE.BoxGeometry(1.25,.11,.045,14,2,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,p.getZ(i)-.10*x*x+(x>.15?(x-.15)*.45:0));p.setY(i,p.getY(i)+.025*Math.sin(x*9))}return flat(g)})(),
    mir=mergeGeometries([flat(new THREE.SphereGeometry(.085,12,8).scale(1.25,.8,.45)),flat(new THREE.CylinderGeometry(.011,.013,.13,7).rotateZ(1.2).translate(-.14,-.02,0))]);
  const K=[[shard,mat({roughness:.16,metalness:.1}),max],[hub,mat({roughness:.35,metalness:.75}),6],[bump,mat({roughness:.6}),6],[mir,mat({roughness:.4}),6]].map(([g,m,n])=>{const o=new THREE.InstancedMesh(g,m,n);o.setColorAt(0,new THREE.Color());o.count=0;o.frustumCulled=false;o.receiveShadow=true;o.castShadow=n<20;scene.add(o);return{o,n,L:[],i:0}});
  const O={},A={},B={},M=new THREE.Matrix4(),V=new THREE.Vector3(),S=new THREE.Vector3(),C=new THREE.Color(),q=new THREE.Quaternion(),X=new THREE.Vector3();let busy=0;
  const add=(k,a)=>{const G=K[k];if(G.L.length<G.n)G.L.push(a);else{G.L[G.i]=a;G.i=(G.i+1)%G.n}busy=6};
  return{K,
    // at road place s,x, height y, moving vs along and vx to the left
    burst(s,x,y,n,vs,vx,cols,pow=1){at(s,x,O);at(s+1,x,A);at(s,x+1,B);const fx=A.x-O.x,fz=A.z-O.z,lx=B.x-O.x,lz=B.z-O.z;for(let i=0;i<n;i++){const a=vs*(.3+R()*.7)+(R()-.5)*4.2*pow,b=vx+(R()-.5)*4.4*pow,c=cols[R()*cols.length|0],z=c===GLASS?.010+R()*.026:.016+R()*R()*.075;add(0,{x:O.x+(R()-.5)*.4,y:y+(R()-.5)*.35,z:O.z+(R()-.5)*.4,vx:fx*a+lx*b,vz:fz*a+lz*b,vy:R()*3*pow+.4,q:new THREE.Quaternion().random(),w:[(R()-.5)*22,(R()-.5)*22,(R()-.5)*22],s:[z,z,z*(.7+R()*1.2)],c,r:.10,f:.45})}},
    part(k,s,x,y,vs,vx,c){at(s,x,O);at(s+1,x,A);at(s,x+1,B);const fx=A.x-O.x,fz=A.z-O.z,lx=B.x-O.x,lz=B.z-O.z;add(k,{x:O.x,y,z:O.z,vx:fx*vs+lx*vx,vz:fz*vs+lz*vx,vy:1.6+R()*1.4,q:new THREE.Quaternion().random(),w:[(R()-.5)*9,(R()-.5)*14,(R()-.5)*9],s:[1,1,1],c,r:.3,f:k==1?.8:.5})},
    clear(){for(const G of K){G.L.length=0;G.i=0;G.o.count=0}},
    step(dt){if(busy<=0)return;busy-=dt;for(const G of K){G.L.forEach((a,i)=>{if(!a.still){a.vy-=9.8*dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.z+=a.vz*dt;const w=Math.hypot(...a.w);if(w>.01)a.q.premultiply(q.setFromAxisAngle(X.set(a.w[0]/w,a.w[1]/w,a.w[2]/w),w*dt));const g=.018;
          if(a.y<g){a.y=g;if(a.vy<-.7){a.vy*=-a.r;a.w=a.w.map(v=>v*.5+(R()-.5)*3)}else a.vy=0;const k=Math.exp(-dt/a.f*4);a.vx*=k;a.vz*=k;a.w=a.w.map(v=>v*k);
            // it lies down on its flat side
            X.set(0,1,0).applyQuaternion(a.q);const up=X.y<0?-1:1;q.setFromUnitVectors(X,S.set(0,up,0));a.q.premultiply(q.slerp(new THREE.Quaternion(),Math.exp(-dt*9)));if(Math.hypot(a.vx,a.vz)<.04&&Math.abs(X.y)>.995)a.still=1}}
        G.o.setMatrixAt(i,M.compose(V.set(a.x,a.y,a.z),a.q,S.set(...a.s)));G.o.setColorAt(i,C.setRGB(...a.c))});G.o.count=G.L.length;G.o.instanceMatrix.needsUpdate=true;G.o.instanceColor.needsUpdate=true}}}}
