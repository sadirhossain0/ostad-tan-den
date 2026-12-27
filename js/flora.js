// Plants: one atlas of photographed leaves (from Poly Haven, CC0), many species grown in code.
import * as THREE from 'three';
import {rng,merge,mtx} from './util.js';
import {img} from './paint.js';
import {FINE} from './parts.js';
const TAU=Math.PI*2;
// atlas cells, 4x2: 0 broadleaf 1 fine leaf 2 bamboo 3 frond | 4 banana leaf 5 grass 6 bark 7 whole tree
// The photographs show one sprig each. A card two metres wide needs a whole bough of them, so boughs are laid out here,
// small sprigs along forking twigs, dark ones deep inside and pale ones on the outside.
let AT;function atlas(){if(AT)return AT;const src=img['leaf.webp'],c=document.createElement('canvas');c.width=2048;c.height=1024;const g=c.getContext('2d'),r=rng(77);g.drawImage(src,0,0);
  const sprig=(sx,sy,sw,sh,z,tint)=>tint.map(([col,a])=>{const k=document.createElement('canvas');k.width=k.height=z;const q=k.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(src,sx,sy,sw,sh,0,0,z,z);q.globalCompositeOperation='source-atop';q.globalAlpha=a;q.fillStyle=col;q.fillRect(0,0,z,z);return k});
  const big=sprig(86,44,352,412,170,[['#0c1a08',.50],['#1d3210',.22],['#4f6a2c',.20],['#8a9a50',.24],['#8a7440',.26]]),fine=sprig(516,36,492,436,150,[['#0e1c0a',.45],['#22381a',.16],['#55703a',.26],['#8c9c58',.28],['#96803e',.24]]);
  const put=(k,x,y,a,z,sh=.42)=>{g.save();g.translate(x,y);g.rotate(a);g.drawImage(k,-z/2,-z/2,z,z);g.restore()},under=(X,Y,x,y,a,z)=>{g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=.5;g.translate(x+z*.10,y+z*.15);g.rotate(a);g.drawImage(big[0],-z*.54,-z*.54,z*1.08,z*1.08);g.restore()};
  // twigs fork outwards with sky between them: a crown is ragged, never a ball
  const bough=(X,set,z,lim,n,gap)=>{g.clearRect(X,0,512,512);g.save();g.beginPath();g.rect(X,0,512,512);g.clip();const at=[];const go=(px,py,d,L,w,lv)=>{const m=lv?3:5;for(let k=1;k<=m;k++){d+=(r()-.5)*.5;const x=px+Math.cos(d)*L/m,y=py+Math.sin(d)*L/m;g.strokeStyle='#4a3a28';g.lineWidth=w*(1-k/m*.55);g.beginPath();g.moveTo(px,py);g.lineTo(x,y);g.stroke();px=x;py=y;const q=Math.hypot(x-X-256,y-256)/240;for(let j=0;j<n;j++)if(r()<.94)at.push([x+(r()-.5)*gap,y+(r()-.5)*gap,q]);if(!lv&&k<m)go(x,y,d+(k%2?1:-1)*(.6+r()*.6),L*(.24+r()*.22),w*.5,1)}};for(let i=0;i<lim;i++)go(X+256,256,i/lim*TAU+r()*.5,150+r()*104,6,0);
    at.sort((a,b)=>a[2]-b[2]+(r()-.5)*.9);at.forEach(([x,y,q],i)=>{const t=i/at.length,s=t<.30?0:t<.60?1:r()<.10?4:r()<.34+q*.2?3:2,Z=z*(.62+r()*.75),a=r()*TAU;x=Math.min(X+506-Z/2,Math.max(X+6+Z/2,x));y=Math.min(506-Z/2,Math.max(6+Z/2,y));under(X,0,x,y,a,Z);put(set[s],x,y,a,Z)});g.restore()};
  bough(0,big,58,9,1,26);bough(512,fine,48,11,1,30);
  // a whole tree for the distance: broken crown, dark underneath, light only on the shoulders
  {const X=1536,Y=512;g.clearRect(X,Y,512,512);g.save();g.beginPath();g.rect(X,Y,512,512);g.clip();g.strokeStyle='#4c4034';g.lineCap='round';for(const[a,b,w]of[[[256,511],[248,330],15],[[250,360],[150,250],9],[[250,340],[352,220],9],[[250,330],[262,130],8],[[180,284],[84,240],5],[[330,250],[430,234],5],[[258,200],[190,110],5]]){g.lineWidth=w;g.beginPath();g.moveTo(X+a[0],Y+a[1]);g.lineTo(X+b[0],Y+b[1]);g.stroke()}
    const L=[];for(const[cx,cy,R]of[[132,236,58],[78,262,34],[196,164,60],[268,92,62],[330,150,56],[402,216,60],[446,250,32],[238,232,62],[330,254,50],[168,298,36],[384,292,30],[214,74,34]])for(let i=0;i<R*.95;i++){const a=r()*TAU,q=Math.sqrt(r())*R*(.8+r()*.45);L.push([cx+Math.cos(a)*q,cy+Math.sin(a)*q*.66,(-Math.sin(a)*q/R+1)/2*.65+.35*(1-cy/300)])}L.sort((a,b)=>a[2]-b[2]+(r()-.5)*.5);
    for(const[x,y,h]of L){const Z=24+r()*18;put((r()<.7?big:fine)[h<.40?0:h<.62?1:r()<.66?2:3],X+Math.min(494,Math.max(18,x)),Y+Math.max(18,y),r()*TAU,Z)}g.restore()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.premultiplyAlpha=true;t.userData.leafy=1;return AT=t}
// light through leaves, dust on the lower ones, and crowns that stay full in the distance
export const LEAFY={map:`#include <map_fragment>
{float am=max(diffuseColor.a,.02);diffuseColor.rgb/=am;vec2 dx=dFdx(vMapUv)*2048.,dy=dFdy(vMapUv)*1024.;float ld=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))));diffuseColor.a=min(1.,diffuseColor.a*(1.+ld*.13));}`,
  color:`#include <color_fragment>
float bk_=step(.5,vMapUv.x)*step(vMapUv.x,.75)*step(vMapUv.y,.5);{float h1=fract(sin(dot(vTr.xz,vec2(12.98,78.23)))*4375.5),h2=fract(h1*37.7);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),.16*(1.-bk_));vec3 tn=(h1<.13?vec3(1.16,.96,.60):h1<.46?mix(vec3(.90,.95,.66),vec3(1.05,1.0,.70),h2):h1<.76?vec3(.68,.84,.64):vec3(.84,.93,.78))*mix(.74,1.10,fract(h2*7.3));diffuseColor.rgb*=mix(tn,vec3(1.),bk_);float du=(1.-smoothstep(.4,5.5,vTr.y))*vTr.w*(1.-bk_);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.235,.200,.135)*(.45+1.9*dot(diffuseColor.rgb,vec3(.3,.6,.1))),du*.27);}`,
  light:`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS>0
{vec3 L_=directionalLights[0].direction;float th=max(dot(-geometryViewDir,L_),0.),op=1.-bk_;reflectedLight.directDiffuse+=RECIPROCAL_PI*directLight.color*diffuseColor.rgb*vec3(1.05,1.18,.42)*(.07+1.35*th*th*th)*op;reflectedLight.indirectDiffuse*=1.+bk_*2.1+op*.62;}
#endif`};
const cellUV=(g,i)=>{const u=g.attributes.uv,x=(i%4)/4,y=i<4?.5:0;for(let k=0;k<u.count;k++)u.setXY(k,x+.004+u.getX(k)*.242,y+.004+u.getY(k)*.492);return g};
const quad=(i,w=1,h=1,sx=1,sy=1)=>cellUV(new THREE.PlaneGeometry(w,h,sx,sy),i);
const trunk=(h,r0,r1,seg=6)=>cellUV(new THREE.CylinderGeometry(r1,r0,h,seg,1,true).translate(0,h/2,0),6);
// a ball of leaf cards whose normals point outward, so that it is lit as one soft volume
let W=null; // the whole crown a cluster belongs to [x,y,z,radius,half height]: light and shade follow it, not the cluster alone
function blob(parts,r,cx,cy,cz,R,n,cell,size,c=0xffffff,flat=.75){
  if(FINE){n=Math.round(n*1.5);size*=.84}
  for(let i=0;i<n;i++){
    const y=1-2*(i+.5)/n,a=i*2.39996+r(),k=Math.sqrt(1-y*y),d=new THREE.Vector3(Math.cos(a)*k,y,Math.sin(a)*k),q=quad(cell,size*(.8+r()*.5),size*(.8+r()*.5));
    q.rotateZ(r()*TAU);q.lookAt(new THREE.Vector3(d.x+(r()-.5)*1.1,d.y*.6+.25+(r()-.5)*.8,d.z+(r()-.5)*1.1));{const e=i%4?.46+r()*.46:1.0+r()*.20;q.translate(cx+d.x*R*e,cy+d.y*R*flat*e,cz+d.z*R*e)}
    const p=q.attributes.position,N=q.attributes.normal,C=new Float32Array(p.count*3),v=new THREE.Vector3();
    for(let j=0;j<p.count;j++){v.set(p.getX(j)-cx,(p.getY(j)-cy)/flat,p.getZ(j)-cz);const l=v.length()/R,ao=Math.min(1.05,.20+.62*l*l+.34*v.y/R+(i%5?0:.10));v.normalize();let A=ao;if(W){const x=(p.getX(j)-W[0])/W[3],y=(p.getY(j)-W[1])/W[4],z=(p.getZ(j)-W[2])/W[3],e=Math.hypot(x,y,z)||1;A=Math.min(1.10,Math.max(.27,(.30+.46*Math.min(1.25,e*e)+.26*y)*(.74+.40*ao)));v.multiplyScalar(.75).add(U_.set(x/e,y/e,z/e));v.normalize()}v.y+=.35;v.normalize();N.setXYZ(j,v.x,v.y,v.z);C[j*3]=C[j*3+1]=C[j*3+2]=A}
    q.setAttribute('color',new THREE.BufferAttribute(C,3));parts.push({g:q,c});
  }
}
const U_=new THREE.Vector3(),limb=(parts,a,b,r0,r1,c)=>{const d=b.clone().sub(a),h=d.length();parts.push({g:trunk(h,r0,r1,5),c,m:new THREE.Matrix4().compose(a,new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()),new THREE.Vector3(1,1,1))})};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
// hill forest: a clear bole, a few rising limbs, and many unequal clusters in one ragged crown
function broad(seed,h,R,cell,c,n=13,b=0x7d6f5e){const r=rng(seed),p=[],y0=h*.46,f=V(.25,y0,.1);limb(p,V(0,-1,0),f,.30,.20,b);W=[.2,h*.76,0,R*1.05,h*.34];const F=[0,1,2,3].map(i=>{const a=i*1.65+r(),e=V(.25+Math.cos(a)*R*.38,h*(.60+r()*.14),Math.sin(a)*R*.38);limb(p,f,e,.15,.09,b);return e});
  for(let i=0;i<n;i++){const a=i*2.4+r()*.9,q=Math.sqrt((i+.4)/n)*R*(.72+r()*.5),x=Math.cos(a)*q,z=Math.sin(a)*q,y=h*(1.04-.44*(q/R)**2*(.55+r()*.9)-r()*.10);limb(p,F.reduce((m,e)=>e.distanceTo(U_.set(x,y,z))<m.distanceTo(U_)?e:m),V(x,y,z),.07,.025,b);blob(p,r,x,y,z,R*(.20+r()*r()*.24),i%3?8:12,cell,R*(.36+r()*.12),c,.62)}W=null;return merge(p)}
// what the axe left standing: a tall pale pole with a small broken crown at the very top
function tall(seed){const r=rng(seed),p=[],b=0xb0a48e;limb(p,V(0,-1,0),V(.35,9.5,0),.33,.22,b);limb(p,V(.35,9.5,0),V(.1,14.6,.3),.22,.09,b);W=[.2,13.4,.1,3.3,3.0];
  for(let i=0;i<9;i++){const a=i*2.4+r()*.8,q=(i==8?.3:.9+r()*2.1),y=i==8?15.6:10.6+i*.52+r()*.7;limb(p,V(.25,y-1.5,.1),V(Math.cos(a)*q,y,Math.sin(a)*q),.09,.03,b);blob(p,r,Math.cos(a)*q,y+.1,Math.sin(a)*q,.8+r()*.75,8,i%3?0:1,1.45,0xdfe3c4,.6)}W=null;return merge(p)}
function bamboo(seed){const r=rng(seed),p=[];for(let i=0;i<13;i++){const a=r()*TAU,l=1.4+r()*2.6,h=7.5+r()*4.5,bx=Math.cos(a)*r()*.7,bz=Math.sin(a)*r()*.7;let q=V(bx,-.4,bz);
    for(let k=1;k<=4;k++){const t=k/4,n=V(bx+Math.cos(a)*l*t*t,h*(t-.13*t*t*t),bz+Math.sin(a)*l*t*t);limb(p,q,n,.065*(1.15-t*.5),.05*(1.15-t*.6),0x9fb04a);q=n;
      if(k>1)for(let j=0;j<2;j++){const g=quad(2,1.9,2.1).translate(0,-.8,0);g.rotateY(r()*TAU);p.push({g:up(g),c:k==4?0xc9e0b4:0x9db892,m:mtx(n.x,n.y,n.z)})}}}return merge(p)}
const up=g=>{const n=g.attributes.normal;for(let i=0;i<n.count;i++){const x=n.getX(i)*.5,z=n.getZ(i)*.5,l=Math.hypot(x,.85,z);n.setXYZ(i,x/l,.85/l,z/l)}return g};
function arch(cell,w,len,droop,seg=5){const g=new THREE.PlaneGeometry(w,1,2,seg);cellUV(g,cell);const p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)+.5,x=p.getX(i);p.setXYZ(i,x,Math.sin(t*1.25)*len*.62-droop*t*t*t+Math.abs(x)*.3,t*len*.86)}g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<n.count;i++)if(n.getY(i)<0)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));return g}
function banana(seed){const r=rng(seed),p=[];for(let k=0;k<2;k++){const ox=k*1.1,h=k?1.5:2.6;limb(p,V(ox,-.3,0),V(ox+.1,h,.05),.17,.1,0xa9b56a);for(let i=0;i<8;i++)p.push({g:arch(4,.75,2.3+r()*.7,1.3+r()*.8),c:i%3?0xffffff:0xd9e0a0,m:mtx(ox+.1,h-.1,.05,-(.1+r()*.25),i*2.4+r()*.4,0,k?.75:1)})}return merge(p)}
function palm(seed){const r=rng(seed),p=[],h=9;limb(p,V(0,-.4,0),V(.35,h,0),.13,.09,0xb9ad98);limb(p,V(.35,h,0),V(.36,h+.9,0),.11,.08,0x7f9a3c);for(let i=0;i<11;i++)p.push({g:arch(3,1.3,2.5,1.8+r()),m:mtx(.36,h+.7,0,-.2+r()*.3,i*2.4,0)});return merge(p)}
function bush(seed,c,cell){const r=rng(seed),p=[];W=[0,.35,0,1.7,1.15];for(let i=0;i<4;i++)blob(p,r,(r()-.5)*2.1,.30+r()*.75,(r()-.5)*2.1,.45+r()*.5,5,cell,.95,c,.85);W=null;for(let i=0;i<7;i++)p.push({g:shade(up(quad(i%3?5:2,i%3?1.0:.9,1.2+r()*.8).rotateZ(i%3?0:Math.PI).translate(0,.62,0)),0,1.5,.35,1.0),c:i%2?0xc9cda0:0xd8d0a4,m:mtx((r()-.5)*2.2,0,(r()-.5)*2.2,(r()-.5)*.35,r()*TAU,(r()-.5)*.35)});return merge(p)}
// dark at the root, light at the tip
function shade(g,y0,y1,a,b){const p=g.attributes.position,C=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const t=Math.min(1,Math.max(0,(p.getY(i)-y0)/(y1-y0))),k=a+(b-a)*t;C[i*3]=k;C[i*3+1]=k*(.97+.03*t);C[i*3+2]=k*(.86+.14*t)}g.setAttribute('color',new THREE.BufferAttribute(C,3));return g}
function fern(seed){const r=rng(seed),p=[];for(let i=0;i<8;i++)p.push({g:arch(3,.5,1.15+r()*.4,.9),m:mtx(0,0,0,-r()*.4,i*2.4,0)});return merge(p)}
function grass(seed,h){const r=rng(seed),p=[];for(let i=0;i<4;i++)p.push({g:shade(up(quad(5,1.35,h*(.8+r()*.4)).translate(0,h/2-.06,0)),0,h*.75,.34,1.06),c:[0xffffff,0xe2d3a2,0xd4dcb4,0xf0dcae][i],m:mtx((r()-.5)*.6,0,(r()-.5)*.6,(r()-.5)*.25,i*.8+r()*.4,(r()-.5)*.3)});return merge(p)}
// koroi / rain tree: a wide flat umbrella on a few great arms
function koroi(seed){const r=rng(seed),p=[],b=0x6f6152;limb(p,V(0,-1,0),V(.35,4.4,.1),.62,.42,b);for(let i=0;i<7;i++){const a=i/7*TAU+r()*.6,R=4+r()*3.4,m=V(.35+Math.cos(a)*R*.45,6.6+r()*.9,Math.sin(a)*R*.45),e=V(Math.cos(a)*R,8.4+r()*1.7,Math.sin(a)*R);limb(p,V(.35,4.2,.1),m,.27,.17,b);limb(p,m,e,.17,.06,b);blob(p,r,e.x,e.y+.4,e.z,2.7,24,1,2.5,0xdde2b4,.38);blob(p,r,m.x*1.1,m.y+2.5,m.z*1.1,2.1,11,1,2.3,0xf0f0c8,.42);if(i%2)limb(p,m,V(m.x*1.5,m.y-.9,m.z*1.6),.05,.03,0x5f7a34)}blob(p,r,.3,10.2,0,3.1,24,1,2.6,0xf2f2ca,.36);return merge(p)}
// krishnachura: a low wide umbrella, feathery green under a roof of orange-red flowers
function gul(seed){const r=rng(seed),p=[],b=0x7a6a58,red=[new THREE.Color(5.2,.42,.10),new THREE.Color(6.2,.75,.16),new THREE.Color(4.2,.25,.10)];limb(p,V(0,-1,0),V(.25,2.9,.1),.34,.24,b);for(let i=0;i<7;i++){const a=i/7*TAU+r()*.6,R=i?2.2+r()*1.3:.2,m=V(.25+Math.cos(a)*R*.45,4.2,Math.sin(a)*R*.45),e=V(Math.cos(a)*R,5.2+r()*.7+(i?0:.5),Math.sin(a)*R);limb(p,V(.25,2.7,.1),m,.16,.1,b);limb(p,m,e,.1,.04,b);blob(p,r,e.x,e.y,e.z,1.75,20,1,1.75,0xf0f6c4,.48);blob(p,r,e.x,e.y+.62,e.z,1.7,26,1,1.0,red[i%3],.45)}return merge(p)}
// gum and akashmoni: a pale bare pole, thin leaves hanging in curtains
function gum(seed){const r=rng(seed),p=[],b=0xd9d0bd;let a=V(0,-1,0);const T=[V(.08,4,.05),V(.02,8,.12),V(.2,11.5,.05),V(.12,14.5,.1)];T.forEach((t,i)=>{limb(p,a,t,.21-i*.045,.17-i*.045,i%2?0xc4b8a2:b);a=t});for(let i=0;i<15;i++){const g=i*2.4+r(),y=5.8+i*.62,q=(.7+r()*1.2)*(i>11?.6:1),c=V(Math.cos(g)*q,y+.9,Math.sin(g)*q);limb(p,V(.1,y-.5,.05),c,.045,.02,b);for(let k=0;k<5;k++){const h=quad(2,1.25+r()*.5,1.9+r()*.8).translate(0,-.75,0);h.rotateX((r()-.5)*.5);h.rotateY(r()*TAU);p.push({g:up(h),c:[0xb4c9a6,0x8fae88,0xd0d8b0][k%3],m:mtx(c.x+(r()-.5)*1.3,c.y+(r()-.5)*.9,c.z+(r()-.5)*1.3)})}}return merge(p)}
function mahogany(seed){const r=rng(seed),p=[],b=0x5c4d40;limb(p,V(0,-1,0),V(.1,4.6,0),.25,.18,b);limb(p,V(.1,4.6,0),V(.15,9.6,.1),.17,.05,b);for(let i=0;i<9;i++){const a=i*2.4+r()*.5,y=4.9+i*.62,q=(1.5+r()*.5)*(1-Math.abs(i-3)/9);limb(p,V(.1,y-.7,0),V(Math.cos(a)*q,y+.2,Math.sin(a)*q),.06,.025,b);blob(p,r,Math.cos(a)*q,y+.4,Math.sin(a)*q,1.25,14,0,1.25,i%3?0xe4ecc0:0xffffdc,.9)}return merge(p)}
function mango(seed){const r=rng(seed),p=[],b=0x5a4b3e;limb(p,V(0,-1,0),V(.2,2.7,.1),.42,.32,b);for(let i=0;i<12;i++){const a=i/7*TAU+r()*.5,q=i?1.5+r()*1.7:0,c=V(Math.cos(a)*q,i?4.0+r()*2.3:6.9,Math.sin(a)*q);limb(p,V(.2,2.5,.1),c,.2,.07,b);blob(p,r,c.x,c.y,c.z,1.0+r()*.55,14,0,1.25,i%2?0xdbe6b8:0xf6f6cc,.72)}return merge(p)}
// tal: a dark ringed pole and a round head of stiff fans, dead ones hanging under it
function tal(seed){const r=rng(seed),p=[];let a=V(0,-.6,0);for(let i=0;i<7;i++){const b=V(.03*i,1.5+i*1.45,.02*i);limb(p,a,b,.24-i*.008,.215-i*.008,i%2?0x6d6459:0x595148);a=b}
  for(let i=0;i<26;i++){const dead=i>21,g=i*2.4,e=dead?-1.0-r()*.3:1.25-i*.075,L=.95+r()*.25,d=V(Math.cos(g)*Math.cos(e),Math.sin(e),Math.sin(g)*Math.cos(e)),c=a.clone().addScaledVector(d,L);limb(p,a,c,.03,.02,dead?0x9a8560:0x9aa858);const s=V(-Math.sin(g),0,Math.cos(g)),u=new THREE.Vector3().crossVectors(d,s);for(let k=-5;k<=5;k++){const t=k*.27,f=d.clone().multiplyScalar(Math.cos(t)).addScaledVector(s,Math.sin(t)),l=1.0-.02*k*k,h=quad(4,.17,l).translate(0,l/2,0),M=new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(f,u).normalize(),f,u);M.setPosition(c);p.push({g:h,c:dead?0xc9a870:k%2?0xaec08c:0x8ea674,m:M})}}return merge(p)}
// debdaru of the city dividers: a narrow cone of long hanging leaves, bright at the tips
function mast(seed){const r=rng(seed),p=[];limb(p,V(0,-.3,0),V(.03,4.6,0),.07,.025,0x6a5a48);for(let i=0;i<62;i++){const t=(i+r()*.8)/62,y=1.35+t*3.6,q=.80*Math.sin(Math.min(1,.30+t*1.0)*Math.PI*.93)**.8*(.55+r()*.6),a=i*2.4+r()*.5,h=quad(2,.62+r()*.3,.75+r()*.45).translate(0,-.36,0);h.rotateX(-.25-r()*.45);h.rotateY(a);shade(up(h),-.8,.05,.34,.98);p.push({g:h,c:[0x8fb277,0x6c9058,0xd6e58e,0x7fa566][i%6==0?2:i%2?1:(i>>1)%2*3],m:mtx(Math.sin(a)*q*.8,y+.3+(r()-.5)*.25,Math.cos(a)*q*.8)})}for(let i=0;i<5;i++)blob(p,r,Math.cos(i*1.26)*.45,.28+(i%2)*.14,Math.sin(i*1.26)*.45,.32,4,i%2,.6,i%2?0xb4c494:0xd4dab4,.8);return merge(p)}
function card(w,h){const p=[];for(let i=0;i<2;i++){const g=shade(up(quad(7,w,h).translate(0,h/2-.4,0)),0,h*.95,.38,.92);p.push({g,m:mtx(0,0,0,0,i*1.57,0)})}return merge(p)}
export const leafAtlas=atlas;
let SP;export const species=()=>SP??=({koroi:koroi(31),gum:gum(32),mahogany:mahogany(33),mango:mango(34),tal:tal(35),mast:mast(36),gul:gul(37),broadA:broad(11,9.6,3.5,0,0xf4f2dc),broadB:broad(12,6.8,3.3,1,0xdfe4c4,12,0x6b5e4e),tall:tall(14),bamboo:bamboo(15),bambooB:bamboo(16),banana:banana(17),palm:palm(18),bush:bush(19,0xffffff,0),bushB:bush(20,0xdbe6ad,1),fern:fern(21),grass:grass(22,.62),reed:grass(23,1.75),far:card(9,9.5),farTall:card(6.5,15)});
