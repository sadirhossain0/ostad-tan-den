// Plants: one atlas of photographed leaves (from Poly Haven, CC0), many species grown in code.
import * as THREE from 'three';
import {rng,merge,mtx} from './util.js';
import {img} from './paint.js';
const TAU=Math.PI*2;
// atlas cells, 4x2: 0 broadleaf 1 fine leaf 2 bamboo 3 frond | 4 banana leaf 5 grass 6 bark 7 whole tree
function atlas(){const t=new THREE.Texture(img['leaf.webp']);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return t}
const cellUV=(g,i)=>{const u=g.attributes.uv,x=(i%4)/4,y=i<4?.5:0;for(let k=0;k<u.count;k++)u.setXY(k,x+.004+u.getX(k)*.242,y+.004+u.getY(k)*.492);return g};
const quad=(i,w=1,h=1,sx=1,sy=1)=>cellUV(new THREE.PlaneGeometry(w,h,sx,sy),i);
const trunk=(h,r0,r1,seg=6)=>cellUV(new THREE.CylinderGeometry(r1,r0,h,seg,1,true).translate(0,h/2,0),6);
// a ball of leaf cards whose normals point outward, so that it is lit as one soft volume
function blob(parts,r,cx,cy,cz,R,n,cell,size,c=0xffffff,flat=.75){
  for(let i=0;i<n;i++){
    const y=1-2*(i+.5)/n,a=i*2.39996+r(),k=Math.sqrt(1-y*y),d=new THREE.Vector3(Math.cos(a)*k,y,Math.sin(a)*k),q=quad(cell,size*(.8+r()*.5),size*(.8+r()*.5));
    q.rotateZ(r()*TAU);q.lookAt(new THREE.Vector3(d.x+(r()-.5)*1.1,d.y*.6+.25+(r()-.5)*.8,d.z+(r()-.5)*1.1));q.translate(cx+d.x*R*.8,cy+d.y*R*flat*.8,cz+d.z*R*.8);
    const p=q.attributes.position,N=q.attributes.normal,C=new Float32Array(p.count*3),v=new THREE.Vector3();
    for(let j=0;j<p.count;j++){v.set(p.getX(j)-cx,(p.getY(j)-cy)/flat,p.getZ(j)-cz);const l=v.length()/R,ao=Math.min(1,.38+.5*l+.28*v.y/R);v.normalize();v.y+=.35;v.normalize();N.setXYZ(j,v.x,v.y,v.z);C[j*3]=C[j*3+1]=C[j*3+2]=ao}
    q.setAttribute('color',new THREE.BufferAttribute(C,3));parts.push({g:q,c});
  }
}
const limb=(parts,a,b,r0,r1,c)=>{const d=b.clone().sub(a),h=d.length();parts.push({g:trunk(h,r0,r1,5),c,m:new THREE.Matrix4().compose(a,new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()),new THREE.Vector3(1,1,1))})};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function broad(seed,h,R,cell,c,n=5){const r=rng(seed),p=[];limb(p,V(0,-1,0),V(.3,h*.55,.1),.34,.22,0x8d7a62);
  for(let i=0;i<n;i++){const a=i/n*TAU+r(),q=i?R*(.55+r()*.35):0,x=Math.cos(a)*q,z=Math.sin(a)*q,y=h*(i?.62+r()*.22:.95);limb(p,V(.3,h*.5,.1),V(x,y,z),.15,.05,0x8d7a62);blob(p,r,x,y,z,R*(i?.62:.7),i?24:30,cell,R*.75,c)}return merge(p)}
function tall(seed){const r=rng(seed),p=[];limb(p,V(0,-1,0),V(.4,11,0),.36,.24,0xb7a88e);limb(p,V(.4,11,0),V(.1,15,.3),.24,.1,0xb7a88e);
  for(let i=0;i<5;i++){const a=i*1.4+r(),q=1.2+r()*1.7,y=11.5+i*.95;limb(p,V(.3,y-1.4,.1),V(Math.cos(a)*q,y,Math.sin(a)*q),.1,.04,0xb7a88e);blob(p,r,Math.cos(a)*q,y,Math.sin(a)*q,1.7,15,1,1.9,0xd8e2b8,.6)}return merge(p)}
function bamboo(seed){const r=rng(seed),p=[];for(let i=0;i<13;i++){const a=r()*TAU,l=1.4+r()*2.6,h=7.5+r()*4.5,bx=Math.cos(a)*r()*.7,bz=Math.sin(a)*r()*.7;let q=V(bx,-.4,bz);
    for(let k=1;k<=4;k++){const t=k/4,n=V(bx+Math.cos(a)*l*t*t,h*(t-.13*t*t*t),bz+Math.sin(a)*l*t*t);limb(p,q,n,.065*(1.15-t*.5),.05*(1.15-t*.6),0x9fb04a);q=n;
      if(k>1)for(let j=0;j<2;j++){const g=quad(2,1.9,2.1).translate(0,-.8,0);g.rotateY(r()*TAU);p.push({g:up(g),c:k==4?0xffffff:0xc4cfae,m:mtx(n.x,n.y,n.z)})}}}return merge(p)}
const up=g=>{const n=g.attributes.normal;for(let i=0;i<n.count;i++){const x=n.getX(i)*.5,z=n.getZ(i)*.5,l=Math.hypot(x,.85,z);n.setXYZ(i,x/l,.85/l,z/l)}return g};
function arch(cell,w,len,droop,seg=5){const g=new THREE.PlaneGeometry(w,1,2,seg);cellUV(g,cell);const p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)+.5,x=p.getX(i);p.setXYZ(i,x,Math.sin(t*1.25)*len*.62-droop*t*t*t+Math.abs(x)*.3,t*len*.86)}g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<n.count;i++)if(n.getY(i)<0)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));return g}
function banana(seed){const r=rng(seed),p=[];for(let k=0;k<2;k++){const ox=k*1.1,h=k?1.5:2.6;limb(p,V(ox,-.3,0),V(ox+.1,h,.05),.17,.1,0xa9b56a);for(let i=0;i<8;i++)p.push({g:arch(4,.75,2.3+r()*.7,1.3+r()*.8),c:i%3?0xffffff:0xd9e0a0,m:mtx(ox+.1,h-.1,.05,-(.1+r()*.25),i*2.4+r()*.4,0,k?.75:1)})}return merge(p)}
function palm(seed){const r=rng(seed),p=[],h=9;limb(p,V(0,-.4,0),V(.35,h,0),.13,.09,0xb9ad98);limb(p,V(.35,h,0),V(.36,h+.9,0),.11,.08,0x7f9a3c);for(let i=0;i<11;i++)p.push({g:arch(3,1.3,2.5,1.8+r()),m:mtx(.36,h+.7,0,-.2+r()*.3,i*2.4,0)});return merge(p)}
function bush(seed,c,cell){const r=rng(seed),p=[];for(let i=0;i<3;i++)blob(p,r,(r()-.5)*1.7,.45+r()*.4,(r()-.5)*1.7,.85+r()*.35,9,cell,1.15,c,.8);return merge(p)}
function fern(seed){const r=rng(seed),p=[];for(let i=0;i<8;i++)p.push({g:arch(3,.5,1.15+r()*.4,.9),m:mtx(0,0,0,-r()*.4,i*2.4,0)});return merge(p)}
function grass(seed,h){const r=rng(seed),p=[];for(let i=0;i<4;i++)p.push({g:up(quad(5,1.35,h).translate(0,h/2-.06,0)),m:mtx((r()-.5)*.6,0,(r()-.5)*.6,0,i*.8+r()*.4,0)});return merge(p)}
function card(w,h){const p=[];for(let i=0;i<2;i++){const g=up(quad(7,w,h).translate(0,h/2-.4,0));p.push({g,m:mtx(0,0,0,0,i*1.57,0)})}return merge(p)}
export const leafAtlas=atlas;
export const species=()=>({broadA:broad(11,8.5,3.6,0,0xffffff),broadB:broad(12,6.5,3,1,0xe8efc8),tall:tall(14),bamboo:bamboo(15),bambooB:bamboo(16),banana:banana(17),palm:palm(18),bush:bush(19,0xffffff,0),bushB:bush(20,0xdbe6ad,1),fern:fern(21),grass:grass(22,.62),reed:grass(23,1.75),far:card(9,9.5),farTall:card(6.5,15)});
