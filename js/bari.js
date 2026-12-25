// The yard of a village homestead: swept mud court, kitchen shed with its clay stove, straw stack round a pole,
// washing on a line, water pots, dung cakes drying on sticks, a gourd trellis and a few hens.
// The house wall stands at x=0 and the yard runs towards -x.
import * as THREE from 'three';
import {build,box,cyl,ball,bar,FINE,SOFT} from './parts.js';
import {rng,mtx} from './util.js';
const S={k:SOFT,ao:0},A=[1,-1];
const cloth=(x,z,w,h,y,c,r)=>{const g=new THREE.PlaneGeometry(w,h,FINE?10:4,2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*9+r*6)*.035*(1-p.getY(i)/h));g.computeVertexNormals();const o=[];for(const s of A){const q=s>0?g:g.clone().rotateY(Math.PI);o.push({g:q,c,k:SOFT,ao:0,m:mtx(x+s*.004,y-h/2,z,0,Math.PI/2,0)})}return o};
export function yard(k=0){const r=rng(41+k*17),p=[],f=k%2?-1:1;
  p.push({g:new THREE.CylinderGeometry(1,1.06,.10,FINE?26:12),c:0x8a6f4e,k:SOFT,ao:0,m:mtx(-3.4,.0,0,0,0,0,4.6,1,6.1)});
  // kitchen: four posts, woven half walls black with smoke, a lean tin roof, the two-mouth clay stove and its pots
  {const X=-4.4,Z=f*3.5;for(const a of A)for(const b of A)p.push(bar([X+a*.95,0,Z+b*1.1],[X+a*.95,a>0?2.15:1.75,Z+b*1.1],.045,0x7a5c38,S));p.push(box(2.5,.035,2.9,X,2.02,Z,0x6e655d,{...S,rz:.2}),box(1.9,1.2,.035,X,.65,Z+f*1.1,0x8f7548,S),box(.035,1.2,2.2,X-.95,.65,Z,0x7f683f,S));
    if(FINE)for(let i=0;i<12;i++)p.push(box(.05,1.2,.012,X-.88+i*.16,.65,Z+f*1.08,i%2?0xa58a58:0x6f5a36,S));for(let i=0;i<9;i++)p.push(bar([X-1.2,1.80,Z-1.4+i*.35],[X+1.2,2.28,Z-1.4+i*.35],.012,0x5e574f,S));
    p.push(ball(.36,X-.2,.12,Z+f*.45,0x8a5a3c,1.35,.62,.8,{k:SOFT,n:12,q:7}),cyl(.12,.13,.03,X-.40,.34,Z+f*.45,0x15110e,{n:10}),ball(.17,X+.02,.42,Z+f*.45,0x2a2725,1,.8,1,{n:12,q:8}),cyl(.12,.12,.02,X+.02,.55,Z+f*.45,0xa9a69c,{n:12}));for(let i=0;i<9;i++)p.push(bar([X+.3+r()*.5,.08+i%3*.05,Z-f*.2-r()*.4],[X+.5+r()*.4,.10+i%3*.05,Z-f*.8],.02,0x6b4c2e,{n:5,...S}))}
  // straw stack: a tall dome round a bamboo pole
  {const X=-5.3,Z=-f*2.9,c=[0x9c7f42,0x8c7038,0xab8e50];for(const[y,a,b,h]of[[.45,1.05,1.22,.9],[1.25,1.22,1.12,.7],[1.9,1.12,.78,.6],[2.4,.78,.18,.55]])p.push({g:new THREE.CylinderGeometry(b,a,h,FINE?18:10,1),c:c[y>1?y>2?2:1:0],k:SOFT,m:mtx(X,y,Z)});p.push(bar([X,0,Z],[X,3.15,Z],.035,0x8d7440,S));for(let i=0;i<(FINE?170:30);i++){const a=r()*6.283,y=.1+r()*2.1,R=y<1.6?1.2:1.2-(y-1.6)*.7;p.push(bar([X+Math.cos(a)*R*.97,y+.14,Z+Math.sin(a)*R*.97],[X+Math.cos(a+.1)*(R+.07),y-.16,Z+Math.sin(a+.1)*(R+.07)],.009,c[i%3],{n:3,...S}))}}
  // line of washing between two bamboos
  {const X=-2.1,z0=-f*.2,z1=-f*4.1;for(const z of[z0,z1])p.push(bar([X,0,z],[X+.05,2.0,z],.03,0x9a8450,S));p.push(bar([X,1.88,z0],[X,1.88,z1],.006,0xc9c2a8,{n:3,...S}));const C=[0xb0283c,0x2a6a5a,0xd9a12c,0x35508a,0xe6e0d0,0x8a3a6a];for(let i=0,z=.45;i<4;i++){const w=[.95,.6,.72,.55][(i+k)%4];p.push(cloth(X,-f*(.2+z+w/2),w,[1.25,.65,.95,.6][(i+k)%4],1.88,C[(i*2+k)%6],r()));z+=w+.12}}
  // pots by the step, a low stool, a broom, a winnowing tray, sandals
  for(const[x,z,s,c]of[[-1.6,1.25,1,0x8f4a2c],[-1.95,1.05,.85,0x9c5634],[-1.62,.80,.8,0xb7b6ae]])p.push(ball(.19*s,x,.05+.17*s,z*f,c,1,.88,1,{n:14,q:9,k:c>0xb00000?2:SOFT}),cyl(.075*s,.10*s,.08*s,x,.05+.36*s,z*f,c,{n:12}));
  p.push(box(.42,.05,.26,-2.7,.27,.9*f,0x7b5635,S),[-.16,.16].map(a=>box(.04,.22,.22,-2.7+a,.15,.9*f,0x6a4929,S)),cyl(.27,.24,.05,-3.1,.09,1.6*f,0xb89a5e,{n:16,...S}));for(let i=0;i<14;i++)p.push(bar([-1.25,1.0,-.9*f],[-1.30+(r()-.5)*.22,.06,-.9*f+(r()-.5)*.22],.004,0xb79c5a,{n:3,...S}));
  // jute sticks wrapped in dung, stood up to dry
  for(let i=0;i<(FINE?22:12);i++){const z=f*(-1.0-i*.12);p.push(bar([-6.75,0,z],[-6.5,1.15,z+.03],.028,i%3?0x4f3d28:0x5d4930,{n:5,...S}))}p.push(bar([-6.5,1.1,-f*.9],[-6.5,1.1,-f*3.8],.025,0x9a8450,S));
  // bottle gourd trellis
  {const X=-6.1,Z=f*1.0;for(const a of[-.9,.9])for(const b of[-.75,.75])p.push(bar([X+a,0,Z+b],[X+a,1.6,Z+b],.025,0x8d7440,S));for(let i=0;i<5;i++)p.push(bar([X-1,1.6,Z-.75+i*.38],[X+1,1.6,Z-.75+i*.38],.014,0x8d7440,{n:4,...S}));for(let i=0;i<(FINE?60:22);i++)p.push(ball(.15+r()*.09,X-1+r()*2,1.64+r()*.09,Z-.85+r()*1.7,[0x4d7a33,0x5d8a3a,0x3f6a2e][i%3],1,.16,1,{n:6,q:3,rx:(r()-.5)*.7,rz:(r()-.5)*.7,k:SOFT}));for(let i=0;i<4;i++)p.push(ball(.085,X-.6+i*.4,1.32,Z-.4+(i%2)*.7,0x9fbe78,1,2.0,1,{n:9,q:7,k:SOFT}))}
  // hens
  for(let i=0;i<4;i++){const x=-2.9-r()*1.8,z=(r()-.5)*3,a=r()*6.283,c=[0x8a3a1c,0x2b2622,0xe6dfcd,0xa5672e][i],h=[Math.cos(a),Math.sin(a)];p.push(ball(.10,x,.24,z,c,1.35,.95,.85,{n:9,q:6,ry:-a,k:SOFT}),ball(.045,x+h[0]*.15,.38,z+h[1]*.15,c,1,1.1,1,{n:7,q:5,k:SOFT}),ball(.018,x+h[0]*.15,.435,z+h[1]*.15,0xb8202a,1.4,1,1,{n:5,q:4}),bar([x+h[0]*.09,.27,z+h[1]*.09],[x+h[0]*.15,.38,z+h[1]*.15],.035,c,{n:6,...S}),bar([x-h[0]*.11,.27,z-h[1]*.11],[x-h[0]*.22,.40,z-h[1]*.22],.03,c,{n:5,r1:.045,...S}),A.map(s=>bar([x-h[1]*.03*s,.06,z+h[0]*.03*s],[x-h[1]*.03*s,.17,z+h[0]*.03*s],.007,0xc98a2c,{n:3})))}
  return build(p.flat(9))}
