// The hills. The game keeps driving on flat ground; the graphics card lifts every point of the world by the height of
// the road there. The height is eight broad waves fitted to the real climb, so that both sides can work it out cheaply.
import * as THREE from 'three';
const N=8;
export const HILL={on:false,ref:0,v:new Float32Array((N+1)*4),w:[],
  set(w){this.on=!!w;this.w=w||[];this.v.fill(0);this.v[0]=w?1:0;this.w.forEach((a,i)=>this.v.set(a,(i+1)*4));this.ref=0},
  h(x,z){let y=0;for(const[a,b,c,d]of this.w)y+=c*Math.sin(x*a+z*b+d);return y},
  // height of a place compared with the camera's
  up(x,z){return this.on?this.h(x,z)-this.ref:0},
  see(x,z){if(this.on)this.v[1]=this.ref=this.h(x,z)}};
export const HILLGLSL=`uniform vec4 uHill[${N+1}];
float hillY(vec2 p){if(uHill[0].x<.5)return 0.;float y=-uHill[0].y;for(int i=1;i<${N+1};i++)y+=uHill[i].z*sin(p.x*uHill[i].x+p.y*uHill[i].y+uHill[i].w);return y;}
`;
const C=THREE.ShaderChunk,swap=(k,a,b)=>{if(!C[k].includes(a))console.error('hill: '+k);C[k]=C[k].replace(a,b)};
C.clipping_planes_pars_vertex+='\n'+HILLGLSL;
swap('project_vertex','mvPosition = modelViewMatrix * mvPosition;','vec2 hp_=(modelMatrix*mvPosition).xz;mvPosition=modelViewMatrix*mvPosition;mvPosition.xyz+=viewMatrix[1].xyz*hillY(hp_);');
swap('worldpos_vertex','worldPosition = modelMatrix * worldPosition;','worldPosition = modelMatrix * worldPosition;worldPosition.y+=hillY(worldPosition.xz);');
for(const k of['basic','lambert','phong','standard','physical','depth','distanceRGBA','points','dashed','normal','matcap','toon'])if(THREE.ShaderLib[k])THREE.ShaderLib[k].uniforms.uHill={value:HILL.v};
// what is out of sight has to be judged at the lifted height
const was=THREE.Frustum.prototype.intersectsSphere;
THREE.Frustum.prototype.intersectsSphere=function(s){if(!HILL.on)return was.call(this,s);const c=s.center,y=c.y,r=s.radius;c.y+=HILL.up(c.x,c.z);s.radius=r*1.12;const k=was.call(this,s);c.y=y;s.radius=r;return k};
