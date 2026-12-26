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
// koroi / rain tree: a wide flat umbrella on a few great arms
function koroi(seed){const r=rng(seed),p=[],b=0x6f6152;limb(p,V(0,-1,0),V(.35,4.4,.1),.62,.42,b);for(let i=0;i<7;i++){const a=i/7*TAU+r()*.6,R=4+r()*3.4,m=V(.35+Math.cos(a)*R*.45,6.6+r()*.9,Math.sin(a)*R*.45),e=V(Math.cos(a)*R,8.4+r()*1.7,Math.sin(a)*R);limb(p,V(.35,4.2,.1),m,.27,.17,b);limb(p,m,e,.17,.06,b);blob(p,r,e.x,e.y+.4,e.z,2.7,24,1,2.5,0xdde2b4,.38);blob(p,r,m.x*1.1,m.y+2.5,m.z*1.1,2.1,11,1,2.3,0xf0f0c8,.42);if(i%2)limb(p,m,V(m.x*1.5,m.y-.9,m.z*1.6),.05,.03,0x5f7a34)}blob(p,r,.3,10.2,0,3.1,24,1,2.6,0xf2f2ca,.36);return merge(p)}
// krishnachura: a low wide umbrella, feathery green under a roof of orange-red flowers
function gul(seed){const r=rng(seed),p=[],b=0x7a6a58,red=[new THREE.Color(5.2,.42,.10),new THREE.Color(6.2,.75,.16),new THREE.Color(4.2,.25,.10)];limb(p,V(0,-1,0),V(.25,2.9,.1),.34,.24,b);for(let i=0;i<7;i++){const a=i/7*TAU+r()*.6,R=i?2.2+r()*1.3:.2,m=V(.25+Math.cos(a)*R*.45,4.2,Math.sin(a)*R*.45),e=V(Math.cos(a)*R,5.2+r()*.7+(i?0:.5),Math.sin(a)*R);limb(p,V(.25,2.7,.1),m,.16,.1,b);limb(p,m,e,.1,.04,b);blob(p,r,e.x,e.y,e.z,1.75,20,1,1.75,0xf0f6c4,.48);blob(p,r,e.x,e.y+.62,e.z,1.7,26,1,1.0,red[i%3],.45)}return merge(p)}
// gum and akashmoni: a pale bare pole, thin leaves hanging in curtains
function gum(seed){const r=rng(seed),p=[],b=0xd9d0bd;let a=V(0,-1,0);const T=[V(.08,4,.05),V(.02,8,.12),V(.2,11.5,.05),V(.12,14.5,.1)];T.forEach((t,i)=>{limb(p,a,t,.21-i*.045,.17-i*.045,i%2?0xc4b8a2:b);a=t});for(let i=0;i<15;i++){const g=i*2.4+r(),y=5.8+i*.62,q=(.7+r()*1.2)*(i>11?.6:1),c=V(Math.cos(g)*q,y+.9,Math.sin(g)*q);limb(p,V(.1,y-.5,.05),c,.045,.02,b);for(let k=0;k<5;k++){const h=quad(2,1.25+r()*.5,1.9+r()*.8).translate(0,-.75,0);h.rotateX((r()-.5)*.5);h.rotateY(r()*TAU);p.push({g:up(h),c:[0xe6ecc4,0xc9d3a4,0xf4f2d0][k%3],m:mtx(c.x+(r()-.5)*1.3,c.y+(r()-.5)*.9,c.z+(r()-.5)*1.3)})}}return merge(p)}
function mahogany(seed){const r=rng(seed),p=[],b=0x5c4d40;limb(p,V(0,-1,0),V(.1,4.6,0),.25,.18,b);limb(p,V(.1,4.6,0),V(.15,9.6,.1),.17,.05,b);for(let i=0;i<9;i++){const a=i*2.4+r()*.5,y=4.9+i*.62,q=(1.5+r()*.5)*(1-Math.abs(i-3)/9);limb(p,V(.1,y-.7,0),V(Math.cos(a)*q,y+.2,Math.sin(a)*q),.06,.025,b);blob(p,r,Math.cos(a)*q,y+.4,Math.sin(a)*q,1.25,14,0,1.25,i%3?0xe4ecc0:0xffffdc,.9)}return merge(p)}
function mango(seed){const r=rng(seed),p=[],b=0x5a4b3e;limb(p,V(0,-1,0),V(.2,2.7,.1),.42,.32,b);for(let i=0;i<7;i++){const a=i/7*TAU+r()*.5,q=i?2.1+r()*.6:0,c=V(Math.cos(a)*q,i?4.6+r()*.8:6.6,Math.sin(a)*q);limb(p,V(.2,2.5,.1),c,.2,.07,b);blob(p,r,c.x,c.y,c.z,1.9,24,0,1.45,i%2?0xdbe6b8:0xf6f6cc,.82)}return merge(p)}
// tal: a dark ringed pole and a round head of stiff fans, dead ones hanging under it
function tal(seed){const r=rng(seed),p=[];let a=V(0,-.6,0);for(let i=0;i<7;i++){const b=V(.03*i,1.5+i*1.45,.02*i);limb(p,a,b,.24-i*.008,.215-i*.008,i%2?0x6d6459:0x595148);a=b}
  for(let i=0;i<26;i++){const dead=i>21,g=i*2.4,e=dead?-1.0-r()*.3:1.25-i*.075,L=.95+r()*.25,d=V(Math.cos(g)*Math.cos(e),Math.sin(e),Math.sin(g)*Math.cos(e)),c=a.clone().addScaledVector(d,L);limb(p,a,c,.03,.02,dead?0x9a8560:0x9aa858);const s=V(-Math.sin(g),0,Math.cos(g)),u=new THREE.Vector3().crossVectors(d,s);for(let k=-5;k<=5;k++){const t=k*.27,f=d.clone().multiplyScalar(Math.cos(t)).addScaledVector(s,Math.sin(t)),l=1.0-.02*k*k,h=quad(4,.17,l).translate(0,l/2,0),M=new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(f,u).normalize(),f,u);M.setPosition(c);p.push({g:h,c:dead?0xc9a870:k%2?0xaec08c:0x8ea674,m:M})}}return merge(p)}
// debdaru of the city dividers: a narrow cone of long hanging leaves, bright at the tips
function mast(seed){const r=rng(seed),p=[];limb(p,V(0,-.3,0),V(0,4.6,0),.075,.03,0x7d6c58);for(let i=0;i<64;i++){const t=i/64,y=.9+t*4.1,q=.72*(1-t*.86)*(.75+r()*.4),a=i*2.4,h=quad(2,.8,1.05+r()*.3).translate(0,-.42,0);h.rotateX(-.35);h.rotateY(a);p.push({g:up(h),c:[0xb6cf8a,0x8fb06c,0xeef2a8][i%5==0?2:i%2],m:mtx(Math.sin(a)*q*.75,y+.35,Math.cos(a)*q*.75)})}return merge(p)}
function card(w,h){const p=[];for(let i=0;i<2;i++){const g=up(quad(7,w,h).translate(0,h/2-.4,0));p.push({g,m:mtx(0,0,0,0,i*1.57,0)})}return merge(p)}
export const leafAtlas=atlas;
let SP;export const species=()=>SP??=({koroi:koroi(31),gum:gum(32),mahogany:mahogany(33),mango:mango(34),tal:tal(35),mast:mast(36),gul:gul(37),broadA:broad(11,8.5,3.6,0,0xffffff),broadB:broad(12,6.5,3,1,0xe8efc8),tall:tall(14),bamboo:bamboo(15),bambooB:bamboo(16),banana:banana(17),palm:palm(18),bush:bush(19,0xffffff,0),bushB:bush(20,0xdbe6ad,1),fern:fern(21),grass:grass(22,.62),reed:grass(23,1.75),far:card(9,9.5),farTall:card(6.5,15)});
