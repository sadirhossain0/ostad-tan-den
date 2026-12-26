// A thin street dog asleep on its side: every part is one skin drawn round a line of [x,y,z,half height,half width].
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
function skin(P,n,col){const V=[],C=[],I=[],U=[],curve=new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(p[0],p[1],p[2]))),m=(P.length-1)*3,T=new THREE.Vector3(),A=new THREE.Vector3(),B=new THREE.Vector3(),O=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
  for(let i=0;i<=m;i++){const f=i/m*(P.length-1),k=Math.min(P.length-2,f|0),q=f-k,e=q*q*(3-2*q),ry=P[k][3]+(P[k+1][3]-P[k][3])*e,rx=P[k][4]+(P[k+1][4]-P[k][4])*e;curve.getPoint(i/m,O);curve.getTangent(i/m,T);A.crossVectors(UP,T).normalize();B.crossVectors(T,A);
    for(let j=0;j<=n;j++){const a=j/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a),x=O.x+A.x*c*rx+B.x*s*ry,y=Math.max(.004,O.y+A.y*c*rx+B.y*s*ry),z=O.z+A.z*c*rx+B.z*s*ry;V.push(x,y,z);U.push(j/n,i/m);C.push(...col(i/m,c,s,x,y,z))}}
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+n+1;I.push(a,a+1,b,b,a+1,b+1)}
  for(const e of[0,m]){const c=V.length/3,o=e*(n+1);V.push(P[e?P.length-1:0][0],P[e?P.length-1:0][1],P[e?P.length-1:0][2]);U.push(0,0);C.push(...col(e/m,0,0,0,0,0));for(let j=0;j<n;j++)e?I.push(c,o+j,o+j+1):I.push(c,o+j+1,o+j)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*Math.min(1,Math.max(0,t))),TAN=[.30,.165,.075],BACK=[.155,.085,.042],PALE=[.42,.32,.21],DARK=[.055,.042,.036],PINK=[.36,.20,.16];
const patch=(x,y,z)=>.88+.12*Math.sin(x*37+z*23)*Math.sin(z*41-y*31);
export function dog(){
  const body=skin([[0,.075,-.37,.045,.05],[-.01,.10,-.29,.092,.112],[0,.088,-.14,.078,.098],[.005,.108,.02,.104,.132],[0,.102,.15,.094,.124],[-.03,.080,.255,.058,.074],[-.04,.066,.325,.042,.050],[-.03,.074,.385,.062,.070],[-.005,.068,.440,.055,.060],[.025,.050,.487,.032,.034],[.052,.041,.527,.026,.028],[.070,.038,.550,.017,.020]],12,(t,c,s,x,y,z)=>{const k=patch(x,y,z);let q=mix(TAN,BACK,-c*1.1-.1);q=mix(q,PALE,(c-.35)*1.6*(t<.62?1:.5));if(t>.80)q=mix(q,DARK,(t-.80)*6);
    // ribs show a little
    if(t>.24&&t<.42)q=q.map(v=>v*(.90+.10*Math.cos(z*150)));return q.map(v=>v*k)});
  const leg=P=>skin(P,7,t=>t>.93?mix(PALE,DARK,.5):mix(TAN,PALE,(t-.35)*1.7));
  const p=[body,leg([[.05,.07,.15,.05,.06],[.14,.055,.20,.032,.038],[.24,.034,.17,.020,.022],[.34,.024,.10,.016,.017],[.40,.022,.09,.018,.022],[.435,.018,.10,.012,.018]]),leg([[.05,.12,.13,.045,.055],[.15,.105,.16,.030,.034],[.24,.066,.09,.019,.021],[.32,.030,.01,.015,.016],[.38,.022,0,.017,.021],[.41,.018,.01,.012,.017]]),
    leg([[.02,.08,-.27,.06,.085],[.13,.062,-.21,.050,.062],[.21,.044,-.24,.028,.034],[.23,.032,-.33,.018,.019],[.32,.024,-.40,.015,.016],[.385,.020,-.40,.018,.021],[.42,.016,-.39,.012,.017]]),leg([[.02,.12,-.27,.055,.080],[.13,.112,-.18,.044,.055],[.20,.080,-.17,.026,.030],[.21,.050,-.26,.017,.018],[.29,.030,-.31,.015,.015],[.35,.022,-.30,.017,.020],[.385,.018,-.29,.012,.016]]),
    skin([[0,.075,-.37,.028,.03],[.045,.05,-.45,.026,.028],[.13,.032,-.495,.022,.024],[.22,.024,-.485,.017,.018],[.28,.018,-.45,.008,.009]],6,t=>mix(TAN,BACK,t)),
    // the one ear you see, folded; the other lies under the head
    skin([[-.05,.115,.375,.016,.036],[-.085,.134,.350,.010,.030],[-.115,.122,.330,.004,.008]],6,t=>mix(TAN,DARK,.35+t*.5)),skin([[-.06,.045,.40,.016,.03],[-.105,.028,.40,.010,.024],[-.135,.016,.395,.004,.008]],6,t=>mix(PINK,DARK,t)),
    new THREE.SphereGeometry(.0135,6,5).translate(.080,.040,.560),new THREE.SphereGeometry(.010,6,4).scale(1.7,.5,.28).rotateY(-.6).translate(.012,.118,.442)];
  for(const g of p.slice(-2)){const n=g.attributes.position.count;g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(n*3).fill(.012),3))}
  return mergeGeometries(p.map(g=>{const q=g.toNonIndexed();return q}))}
