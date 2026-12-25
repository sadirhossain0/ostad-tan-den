import * as THREE from 'three';
export const clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
export const bn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
export const bnNum=n=>bn(Math.round(n).toLocaleString('en-IN'));
export function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const h2=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export function noise(x,y){const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);
  return lerp(lerp(h2(i,j),h2(i+1,j),u),lerp(h2(i,j+1),h2(i+1,j+1),u),v)}
export const seedOf=(x,y)=>(h2(x,y)*4294967296)>>>0;

// Merge parts into one geometry: each part is {g, c:color, m:matrix, ao}
export function merge(parts){
  const P=[],N=[],C=[],U=[],col=new THREE.Color(),nm=new THREE.Matrix3(),v=new THREE.Vector3();
  for(const p of parts){
    const g=p.g.index?p.g.toNonIndexed():p.g,a=g.attributes;
    if(p.m)nm.getNormalMatrix(p.m);
    col.set(p.c??0xffffff);
    for(let i=0;i<a.position.count;i++){
      v.fromBufferAttribute(a.position,i);if(p.m)v.applyMatrix4(p.m);P.push(v.x,v.y,v.z);
      v.fromBufferAttribute(a.normal,i);if(p.m)v.applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);
      if(a.color)C.push(a.color.getX(i)*col.r,a.color.getY(i)*col.g,a.color.getZ(i)*col.b);else C.push(col.r,col.g,col.b);
      if(p.uv)U.push(p.uv[0],p.uv[1]);else U.push(a.uv?a.uv.getX(i):0,a.uv?a.uv.getY(i):0);
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
  return g;
}
const _e=new THREE.Euler(),_q=new THREE.Quaternion();
export const mtx=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));
export function canvasTex(w,h,draw,opt={}){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);t.colorSpace=opt.linear?THREE.NoColorSpace:THREE.SRGBColorSpace;t.anisotropy=8;
  if(opt.repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}

// meshes travel as base64 inside JSON, so that every host serves them as plain data
export const unpack=j=>{const b=atob(j.b),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer};
