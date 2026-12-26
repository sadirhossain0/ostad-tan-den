// Lamps that really light the road: a few point lights hop to whichever street lamps are closest, plus the headlights.
import * as THREE from 'three';
import {at} from './street.js';
import {lamps} from './props.js';
export function makeNight(scene,n){const g=new THREE.Group(),pts=Array.from({length:n},()=>{const l=new THREE.PointLight(0xffc27a,0,30,1.35);g.add(l);return l}),beam=new THREE.SpotLight(0xfff0cc,0,52,.52,.65,1.1);g.add(beam,beam.target);g.visible=false;scene.add(g);let t=0;const W={};
  return{set(on){g.visible=on},step(dt,P,ahead){if(!g.visible||(t-=dt)>0&&!P)return;if(t<=0){t=.25;const near=lamps.map(l=>[Math.abs(l.s-P.s-ahead),l]).sort((a,b)=>a[0]-b[0]).slice(0,n);pts.forEach((p,i)=>{const q=near[i];if(!q||q[0]>75){p.intensity=0;return}at(q[1].s,q[1].x,W);p.position.set(W.x,8.3,W.z);p.intensity=46})}
    at(P.s,P.x,W);const a=W.yaw+P.psi,y=P.L>6?1:.8,f=P.L/2+.1;beam.position.set(W.x+Math.sin(a)*f,y,W.z+Math.cos(a)*f);beam.target.position.set(W.x+Math.sin(a)*(f+17),0,W.z+Math.cos(a)*(f+17));beam.intensity=P.L>1?110:0}}}
