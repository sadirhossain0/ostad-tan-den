// Clouds with a body: a slab of air 1.4 to 2.7 km up is marched through, with light worked out through the cloud towards the
// sun. The result is kept as a map of the sky (round the horizon x height), drawn a strip at a time, so phones can have it too.
// Channels: r light from the sun, g light from the sky, b how far off, a cover. The sky shader gives them their colours.
import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {rng} from './util.js';
export const MEGH={a:{value:null},b:{value:null},k:{value:0}};
// 32 cubed, repeating: r soft lumps, g billows (distance to scattered points, turned over)
function volume(){const N=32,d=new Uint8Array(N*N*N*2),r=rng(4242),lat=[4,8,16].map(n=>({n,v:Float32Array.from({length:n**3},r)})),W=[4,8].map(n=>({n,p:Float32Array.from({length:n**3*3},r)}));
  const val=(L,x,y,z)=>{const n=L.n,X=x*n/N,Y=y*n/N,Z=z*n/N,i=X|0,j=Y|0,k=Z|0,s=t=>t*t*(3-2*t),fx=s(X-i),fy=s(Y-j),fz=s(Z-k),g=(a,b,c)=>L.v[(a%n)+(b%n)*n+(c%n)*n*n],m=(a,b,t)=>a+(b-a)*t;return m(m(m(g(i,j,k),g(i+1,j,k),fx),m(g(i,j+1,k),g(i+1,j+1,k),fx),fy),m(m(g(i,j,k+1),g(i+1,j,k+1),fx),m(g(i,j+1,k+1),g(i+1,j+1,k+1),fx),fy),fz)};
  const wor=(L,x,y,z)=>{const n=L.n,X=x*n/N,Y=y*n/N,Z=z*n/N,i=X|0,j=Y|0,k=Z|0;let b=9;for(let c=-1;c<2;c++)for(let e=-1;e<2;e++)for(let a=-1;a<2;a++){const q=(((i+a+n)%n)+((j+e+n)%n)*n+((k+c+n)%n)*n*n)*3,u=i+a+L.p[q]-X,v=j+e+L.p[q+1]-Y,w=k+c+L.p[q+2]-Z,t=u*u+v*v+w*w;if(t<b)b=t}return 1-Math.min(1,Math.sqrt(b))};
  for(let z=0,o=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){d[o++]=255*(val(lat[0],x,y,z)*.55+val(lat[1],x,y,z)*.30+val(lat[2],x,y,z)*.15);d[o++]=255*(wor(W[0],x,y,z)*.65+wor(W[1],x,y,z)*.35)}
  const t=new THREE.Data3DTexture(d,N,N,N);t.format=THREE.RGFormat;t.type=THREE.UnsignedByteType;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t}
export function makeMegh(renderer,light){const W=light?1024:2048,H=light?192:320,STR=light?48:40,mk=()=>new THREE.WebGLRenderTarget(W,H,{depthBuffer:false,wrapS:THREE.RepeatWrapping}),R=[mk(),mk(),mk()];
  const m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,blending:THREE.NoBlending,uniforms:{V:{value:volume()},s:{value:new THREE.Vector3(0,1,0)},t:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`precision highp sampler3D;varying vec2 u;uniform sampler3D V;uniform vec3 s;uniform float t;
const float LO=1400.,HI=2700.;
float dens(vec3 p,bool fine){float h=(p.y-LO)/(HI-LO);if(h<0.||h>1.)return 0.;vec3 q=p+vec3(t*9.,0.,t*4.);
 float big=texture(V,vec3(q.xz/17000.,.31)).r*.60+texture(V,vec3(q.zx/8200.,.77)).r*.40,cov=smoothstep(.49,.63,big);
 float top=.13+.62*cov*cov,shape=smoothstep(0.,.07,h)*(1.-smoothstep(top*.45,top,h));if(cov*shape<.01)return 0.;
 vec2 a=texture(V,q/2900.).rg;float d=cov*shape-(1.-(a.g*.68+a.r*.32))*.62;if(fine&&d>-.1){vec2 b=texture(V,q/760.+.4).rg;d-=(1.-(b.g*.6+b.r*.4))*.50*(1.-d*.6);}return clamp(d*2.6,0.,1.);}
void main(){float az=u.x*6.2831853,y=max(u.y*u.y,.0012);vec3 v=vec3(cos(az)*sqrt(1.-y*y),y,sin(az)*sqrt(1.-y*y));
 // the layer bends down with the earth, so that far clouds sink behind the horizon instead of piling up
 float k=y+.055,t0=LO/k,t1=min(HI/k,t0+9000.);if(t0>42000.){gl_FragColor=vec4(0.);return;}
 const int N=30;float st=(t1-t0)/float(N),x=t0+st*fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.55),T=1.,sun=0.,sk=0.,dist=0.,w=0.;vec3 l=normalize(vec3(s.x,max(s.y,.16),s.z));
 for(int i=0;i<N;i++){vec3 p=vec3(v.x*x,k*x,v.z*x);float d=dens(p,true);if(d>.004){float o=0.,g=90.;vec3 q=p;for(int j=0;j<5;j++){q+=l*g;o+=dens(q,j<2)*g;g*=1.55;}
   float ex=d*st*.0052,a=T*(1.-exp(-ex)),h=(p.y-LO)/(HI-LO),b=exp(-o*.0062)*.80+exp(-o*.0014)*.20;b*=1.-.55*exp(-d*7.);sun+=a*b;sk+=a*(.35+.65*h);dist+=a*x;w+=a;T*=exp(-ex);if(T<.02)break;}x+=st;}
 float n=max(w,1e-4);gl_FragColor=vec4(clamp(sun/n*1.25,0.,1.),sk/n,clamp(dist/n/30000.,0.,1.),1.-T);}`});
  const quad=new FullScreenQuad(m);quad._mesh.frustumCulled=false;let i=0,cur=0;const T=m.uniforms.t;
  const strip=(r,a,n)=>{const c=renderer.getRenderTarget(),ac=renderer.autoClear;renderer.autoClear=false;r.scissorTest=true;r.scissor.set(Math.floor(a*W/n),0,Math.ceil(W/n)+1,H);renderer.setRenderTarget(r);quad.render(renderer);renderer.setRenderTarget(c);renderer.autoClear=ac};
  const show=()=>{MEGH.a.value=R[cur].texture;MEGH.b.value=R[(cur+1)%3].texture;MEGH.k.value=i/STR};
  // all of it at once behind the loading picture, afterwards one strip a frame into the third map while the other two cross-fade
  return{all(sun){m.uniforms.s.value.copy(sun);cur=0;i=0;for(const r of[R[0],R[1]]){for(let a=0;a<8;a++)strip(r,a,8);T.value+=1}show()},step(sun,dt){if(i==0)m.uniforms.s.value.copy(sun);strip(R[(cur+2)%3],i,STR);if(++i>=STR){i=0;cur=(cur+1)%3;T.value+=1}show()}}}
