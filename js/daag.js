// Marks that stay: black rubber on tar after a slide, pressed ruts on an earth road. One ribbon of quads, reused round and round.
import * as THREE from 'three';
export function makeDaag(scene,max=600){const p=new Float32Array(max*18),c=new Float32Array(max*24),g=new THREE.BufferGeometry(),pa=new THREE.BufferAttribute(p,3),ca=new THREE.BufferAttribute(c,4);g.setAttribute('position',pa);g.setAttribute('color',ca);
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.frustumCulled=false;m.renderOrder=1;m.visible=false;scene.add(m);
  let n=0,used=0;const last=[{on:0},{on:0}],Y=.022,put=(o,x,z,r,q,b,a)=>{p[o*3]=x;p[o*3+1]=Y;p[o*3+2]=z;const k=o*4;c[k]=r;c[k+1]=q;c[k+2]=b;c[k+3]=a};
  // wheel i now at x,z, tyre half width w across (rx,rz), how black the mark is, and its colour
  return{mesh:m,wheel(i,x,z,rx,rz,w,k,col){const l=last[i];if(!(k>.02)){l.on=0;return}const ax=x-rx*w,az=z-rz*w,bx=x+rx*w,bz=z+rz*w;if(l.on){const d=Math.hypot(x-l.x,z-l.z);if(d<.22)return;if(d<4){const o=n*6,[r,q,b]=col;put(o,l.ax,l.az,r,q,b,l.k);put(o+1,ax,az,r,q,b,k);put(o+2,l.bx,l.bz,r,q,b,l.k);put(o+3,l.bx,l.bz,r,q,b,l.k);put(o+4,ax,az,r,q,b,k);put(o+5,bx,bz,r,q,b,k);
      pa.addUpdateRange(o*3,18);ca.addUpdateRange(o*4,24);pa.needsUpdate=ca.needsUpdate=true;n=(n+1)%max;used=Math.min(max,used+1);g.setDrawRange(0,used*6);m.visible=true}}
    const k0=l.on?k:k*.15;l.on=1;l.x=x;l.z=z;l.ax=ax;l.az=az;l.bx=bx;l.bz=bz;l.k=k0},
    clear(){n=used=0;m.visible=false;for(const l of last){l.on=0;l.k=0}}}}
