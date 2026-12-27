// Rain that lands on things, and storms: crowns of water on the road and on roofs, drips off every edge, lightning and the wait for thunder.
import * as THREE from 'three';
import {HILL,HILLGLSL} from './hill.js';
const R=Math.random,N=14;
export const ROOF={bus:3.05,double:4.2,coach:3.3,mini:2.75,truck:2.5,covered:3.0,leguna:2.0,chander:2.05,micro:1.92,amb:2.0,car:1.42,wagon:1.46,jeep:1.72,pickup:1.72,cng:1.71,auto:1.75};
export function makeBadol(scene,{touch}){
  // k: 0 falls on the road, 1 lands on a roof, 2 runs off the edge of one
  const n=touch?520:1500,a=[],b=[];for(let i=0;i<n;i++){const k=i%10<5?0:i%10<8?2:1;a.push(R(),R(),R());b.push(k,(i/10|0)%N,.75+R()*.5)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.setAttribute('b',new THREE.Float32BufferAttribute(b,3));
  const box=Array.from({length:N},()=>new THREE.Vector4()),dim=Array.from({length:N},()=>new THREE.Vector4());
  const u={t:{value:0},h:{value:700},c:{value:new THREE.Vector3()},f:{value:new THREE.Vector2(0,1)},box:{value:box},dim:{value:dim},l:{value:1},uHill:{value:HILL.v}};
  const m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:HILLGLSL+`attribute vec3 b;uniform float t,h,l;uniform vec3 c;uniform vec2 f;uniform vec4 box[${N}],dim[${N}];varying float a,k,q;
float r1(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4758.5);}
void main(){vec3 s=position,p;k=b.x;q=0.;a=1.;float sz=.062;
 if(k<.5){float T=t*(3.4+s.z*1.6)+s.x*9.,i=floor(T);q=fract(T);vec2 o=vec2(r1(vec2(i,s.x)),r1(vec2(i,s.y+3.)));float d=1.6+17.*o.x*sqrt(o.x),w=(o.y-.5)*(2.2+d*1.5);p=vec3(c.x+f.x*d+f.y*w,.035,c.z+f.y*d-f.x*w);a=smoothstep(19.,9.,d);}
 else{int j=int(b.y+.5);vec4 B=box[j],D=dim[j];if(D.w<.5){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}vec2 e;float y;
  if(k<1.5){float T=t*(3.6+s.z*1.8)+s.y*9.,i=floor(T);q=fract(T);e=vec2(r1(vec2(i,s.x+b.y))-.5,r1(vec2(i,s.y))-.5)*D.xy*vec2(.80,.74);y=D.z;if(D.w>1.5)a=0.;}
  else{float T=t*(.95+s.z*.5)+s.x*7.+s.y*3.,i=floor(T),z=r1(vec2(i,s.y)),sd=s.x<.5?-1.:1.;q=fract(T);e=s.z>.80?vec2(sd*D.x*.5,(z-.5)*D.y):vec2((z-.5)*D.x,sd*D.y*.5);float w=max(0.,q-.25);y=D.z-.06-w*w*9.;if(y<.03)a=0.;sz=.045;a*=.8;}
  p=vec3(B.x+B.z*e.x+B.w*e.y,y,B.y+B.w*e.x-B.z*e.y);}
 vec4 v=viewMatrix*vec4(p,1.);v.xyz+=viewMatrix[1].xyz*hillY(p.xz);gl_Position=projectionMatrix*v;float z=min(sz*b.z*h/max(.4,-v.z),60.);a*=l*smoothstep(.5,1.2,-v.z)*min(1.,z/1.2);gl_PointSize=max(z,1.2);}`,
  fragmentShader:`varying float a,k,q;void main(){vec2 p=gl_PointCoord*2.-1.;p.y=-p.y;float o;
 if(k>1.5)o=smoothstep(.34,.0,abs(p.x))*smoothstep(1.,.5,abs(p.y))*.55;
 else{float w=.22+.75*q,r=abs(p.x)/w,base=smoothstep(.16,.02,abs(length(vec2(p.x,(p.y+.62)*3.2))-w))*.8,up=(1.-q)*1.35*(1.-.45*r*r),th=.65+.35*sin(p.x*13.+q*5.);o=base*.55+step(r,1.)*smoothstep(up,up-.8,p.y+.62)*step(-.62,p.y)*th*.40;o*=(1.-q)*.34;}
 o*=a;if(o<.01)discard;gl_FragColor=vec4(vec3(.80,.85,.88),o);}`}));m.frustumCulled=false;m.visible=false;m.renderOrder=3;scene.add(m);
  const st={next:6+R()*8,t:9,far:1,az:0},D=new THREE.Vector3(.7,.2,.7);
  return{mesh:m,u,n:N,flash:0,dir:D,seed:0,bolt:0,
    set(i,x,z,yaw,L,W,H,on){box[i].set(x,z,Math.sin(yaw),Math.cos(yaw));dim[i].set(L,W,H,on)},
    // storm: once for each stroke it says how long until the thunder and how near it was
    step(dt,on,look){if(!on){this.flash=this.bolt=0;return null}st.next-=dt;st.t+=dt;let o=null;if(st.next<0){st.next=11+R()*24;st.t=0;st.far=R();st.az=Math.atan2(look.z,look.x)+(R()-.5)*1.5;this.seed=R()*90;this.bolt=st.far<.55?1:0;D.set(Math.cos(st.az),.22,Math.sin(st.az)).normalize();o={wait:.5+st.far*5.2,near:1-st.far}}
      // two or three beats, softer the farther away it is
      const t=st.t,b=(s,w)=>t<s?0:Math.exp(-(t-s)*w);this.flash=(b(0,16)*.7+b(.13,9)+b(.34,6)*.45)*(1-.55*st.far);if(this.flash<.004)this.flash=0;if(t>.42)this.bolt=0;return o},
    strike(far=.1){st.next=0;return far}}}
