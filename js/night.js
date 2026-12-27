// Lamps that really light the road: a few point lights hop to whichever street lamps are closest, plus the headlights.
import * as THREE from 'three';
import {at,CITY} from './street.js';
import {lamps} from './props.js';
import {HILL} from './hill.js';
// in the hills the land is raised in the picture only, so a lamp has to be raised with it
const up=(x,z)=>HILL.on?HILL.up(x,z):0;
export function makeNight(scene,n){const g=new THREE.Group(),pts=Array.from({length:n},()=>{const l=new THREE.PointLight(0xffe2b8,0,34,CITY?1.9:1.6);g.add(l);return l}),beam=new THREE.SpotLight(0xfff0cc,0,60,.56,.75,1.05);g.add(beam,beam.target);g.visible=false;scene.add(g);let t=0;const W={};
  // phones draw no second picture, so there the light under a lamp is a plain cone of haze
  const cone=new THREE.InstancedMesh(new THREE.CylinderGeometry(.16,3.6,8.6,14,1,true).translate(0,-4.3,0),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{a:{value:.16}},vertexShader:'varying float y,f;void main(){y=-position.y/8.6;vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*mat3(instanceMatrix)*normal);f=abs(dot(n,normalize(p.xyz)));gl_Position=projectionMatrix*p;}',fragmentShader:'varying float y,f;uniform float a;void main(){gl_FragColor=vec4(vec3(1.,.74,.42)*a*f*f*pow(1.-y,1.6),1.);}'}),8);cone.count=0;cone.frustumCulled=false;g.add(cone);const M=new THREE.Matrix4();
  return{near:[],cone,rain(w){this.w=w;cone.material.uniforms.a.value=w?.30:.15},set(on){g.visible=on},step(dt,P,ahead){if(!g.visible||(t-=dt)>0&&!P)return;if(t<=0){t=.25;const near=lamps.map(l=>[Math.abs(l.s-P.s-ahead),l]).sort((a,b)=>a[0]-b[0]).slice(0,8);this.near=near.filter(q=>q[0]<110).map(q=>{at(q[1].s,q[1].x,W);return[W.x,9.0,W.z]});this.near.forEach((q,i)=>cone.setMatrixAt(i,M.makeTranslation(...q)));cone.count=this.near.length;cone.instanceMatrix.needsUpdate=true;pts.forEach((p,i)=>{const q=near[i];if(!q||q[0]>75){p.intensity=0;return}at(q[1].s,q[1].x,W);p.position.set(W.x,8.3+up(W.x,W.z),W.z);p.decay=CITY?1.95:1.6;p.intensity=CITY?250:110})}
    at(P.s,P.x,W);const a=W.yaw+P.psi,y=P.L>6?1:.8,f=P.L/2+.1;const S=Math.sin(a),C=Math.cos(a),aim=(o,r,h)=>o.set(W.x+S*r,h+up(W.x+S*r,W.z+C*r),W.z+C*r);aim(beam.position,f,y);aim(beam.target.position,f+17,0);beam.intensity=P.L>1?(CITY?62:this.w?300:230):0}}}
