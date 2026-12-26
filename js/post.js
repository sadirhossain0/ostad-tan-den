// The picture after the picture: soft contact shade worked out from depth alone (the city is only drawn once),
// light spilling round lamps and sun glints, warm haze towards the sun, and one shared colour grade.
import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
// phones draw straight to the screen, so the grade lives inside the tone curve and both get the same look
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',`vec3 CustomToneMapping( vec3 color ) {
 vec3 c=ACESFilmicToneMapping(color);float l=dot(c,vec3(.2126,.7152,.0722));
 c=mix(vec3(l),c,.98);                                          // dust takes the colour down a touch
 c=mix(c,c*c*(3.-2.*c),.32);                                    // and a little more bite
 c*=mix(vec3(.965,.99,1.05),vec3(1.03,1.0,.955),smoothstep(.05,.75,l)); // cool shade, warm light
 return clamp(c,0.,1.); }`);
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',mat=(fs,un)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:un,depthTest:false,depthWrite:false,toneMapped:false,blending:THREE.NoBlending}),v=x=>({value:x});
export function makePost(renderer,scene,cam){
  const H={type:THREE.HalfFloatType,depthBuffer:false},rt=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,samples:4});rt.depthTexture=new THREE.DepthTexture(1,1,THREE.UnsignedIntType);
  const sm=()=>new THREE.WebGLRenderTarget(1,1,H),aoA=new THREE.WebGLRenderTarget(1,1,{depthBuffer:false}),aoB=aoA.clone(),b1=sm(),b2=sm(),c1=sm(),c2=sm(),quad=new FullScreenQuad();quad._mesh.frustumCulled=false;
  const lens={D:v(rt.depthTexture),P:v(new THREE.Vector2()),N:v(new THREE.Vector2()),px:v(new THREE.Vector2())},
  LIN='uniform sampler2D D;uniform vec2 P,N,px;float Z(vec2 q){float d=texture2D(D,q).r;return N.x*N.y/(N.y-d*(N.y-N.x));}vec3 pos(vec2 q){float z=Z(q);return vec3((q*2.-1.)*P*z,-z);}';
  const ao=mat(`varying vec2 u;${LIN}
void main(){vec3 p=pos(u);if(-p.z>90.){gl_FragColor=vec4(1.);return;}
 vec3 a=pos(u+vec2(px.x,0.))-p,b=p-pos(u-vec2(px.x,0.)),c=pos(u+vec2(0.,px.y))-p,d=p-pos(u-vec2(0.,px.y));vec3 dx=abs(a.z)<abs(b.z)?a:b,dy=abs(c.z)<abs(d.z)?c:d,n=normalize(cross(dx,dy));
 ivec2 k=ivec2(gl_FragCoord.xy)&3;float t=float((k.x*5+k.y*3+k.x*k.y*7)&15)/16.;
 float R=mix(.16,.95,smoothstep(.6,5.,-p.z)),r=min(R/(-p.z*P.y*2.),.16),o=0.;
 for(int i=0;i<10;i++){float f=(float(i)+t*.9+.1)/10.,g=6.2832*(f*3.+t);vec2 q=u+vec2(cos(g)*px.x/px.y,sin(g))*r*f;vec3 s=pos(q)-p;float l=length(s);o+=max(0.,dot(n,s)/(l+1e-4)-.12)*smoothstep(R*1.6,R*.3,l);}
 float w=1.-clamp(o*.235,0.,1.);gl_FragColor=vec4(mix(w,1.,smoothstep(45.,90.,-p.z)),0.,0.,1.);}`,lens);
  const blur=mat(`varying vec2 u;uniform sampler2D A;${LIN}void main(){float z=Z(u),s=0.,w=0.;for(int x=-2;x<2;x++)for(int y=-2;y<2;y++){vec2 q=u+(vec2(x,y)+.5)*px;float k=max(0.02,1.-abs(Z(q)-z)/(z*.035+.02));s+=texture2D(A,q).r*k;w+=k;}gl_FragColor=vec4(s/w,0.,0.,1.);}`,{...lens,A:v(aoA.texture)});
  const OK='vec3 fine(vec3 c){return vec3(isnan(c.r)||isinf(c.r)?0.:c.r,isnan(c.g)||isinf(c.g)?0.:c.g,isnan(c.b)||isinf(c.b)?0.:c.b);}';
  const pick=mat(OK+'varying vec2 u;uniform sampler2D T;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i&1,i>>1)*2.-1.;vec3 s=min(fine(texture2D(T,u+o*px).rgb),vec3(14.));c+=s/(1.+max(s.r,max(s.g,s.b))*.25);}c*=.25;float m=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(th,th*2.2,m),1.);}',{T:v(rt.texture),px:v(new THREE.Vector2()),th:v(1.5)});
  const gau=mat('varying vec2 u;uniform sampler2D T;uniform vec2 d;void main(){vec3 c=texture2D(T,u).rgb*.227;c+=(texture2D(T,u+d*1.385).rgb+texture2D(T,u-d*1.385).rgb)*.316;c+=(texture2D(T,u+d*3.231).rgb+texture2D(T,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{T:v(null),d:v(new THREE.Vector2())});
  const fin=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'precision highp float;in vec3 position;in vec2 uv;out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',uniforms:{...lens,T:v(rt.texture),A:v(aoB.texture),B:v(b1.texture),C:v(c1.texture),toneMappingExposure:v(1),one:v(new THREE.Vector2()),sun:v(new THREE.Vector3()),haze:v(new THREE.Color(1,.86,.62)),hz:v(.0),gl:v(.10),aoK:v(1),t:v(0)},
    fragmentShader:`precision highp float;in vec2 u;out vec4 o;uniform sampler2D T,A,B,C;uniform vec2 one;uniform vec3 sun,haze;uniform float hz,gl,aoK,t;
${THREE.ShaderChunk.tonemapping_pars_fragment}
${THREE.ShaderChunk.colorspace_pars_fragment}
${LIN.replaceAll('texture2D','texture')}
${OK}
vec3 sq(vec3 c){c=fine(c);return c/(1.+c);}
void main(){vec3 c=fine(texture(T,u).rgb),m=sq(c),n=(sq(texture(T,u+vec2(one.x,0.)).rgb)+sq(texture(T,u-vec2(one.x,0.)).rgb)+sq(texture(T,u+vec2(0.,one.y)).rgb)+sq(texture(T,u-vec2(0.,one.y)).rgb))*.25;m=clamp(m+clamp((m-n)*.42,-.05,.05),0.,.98);c=m/(1.-m);
 c*=mix(vec3(1.),mix(vec3(.10,.085,.075),vec3(1.),texture(A,u).r),aoK);vec3 p=pos(u);float d=length(p),s=max(dot(p/d,sun),0.);
 c+=haze*hz*(1.-exp(-max(d-12.,0.)*.0055))*(pow(s,5.)*.55+.05);
 c+=texture(B,u).rgb*gl+texture(C,u).rgb*gl*1.5;vec2 q=u-.5;c*=1.-dot(q,q)*.38;
 c=CustomToneMapping(c);c=sRGBTransferOETF(vec4(c,1.)).rgb;c+=(fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.55)-.5)/170.;o=vec4(c,1.);}`});
  const go=(m,t)=>{quad.material=m;renderer.setRenderTarget(t);quad.render(renderer)};let W=1,Hh=1;
  return{rt,fin,ao:true,setSize(w,h){W=w;Hh=h;rt.setSize(w,h);const a=[Math.ceil(w/2),Math.ceil(h/2)],b=[Math.ceil(w/4),Math.ceil(h/4)],c=[Math.ceil(w/16),Math.ceil(h/16)];aoA.setSize(...a);aoB.setSize(...a);b1.setSize(...b);b2.setSize(...b);c1.setSize(...c);c2.setSize(...c);lens.px.value.set(1/a[0],1/a[1]);fin.uniforms.one.value.set(1/w,1/h)},
    light(k,night){fin.uniforms.hz.value=k;fin.uniforms.gl.value=night?.30:.085;pick.uniforms.th.value=night?.55:1.7},
    render(sunDir){lens.N.value.set(cam.near,cam.far);const e=cam.projectionMatrix.elements;lens.P.value.set(1/e[0],1/e[5]);renderer.setRenderTarget(rt);renderer.render(scene,cam);const sh=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;
      if(this.ao){go(ao,aoA);go(blur,aoB)}fin.uniforms.aoK.value=this.ao?1:0;
      pick.uniforms.px.value.set(1/W,1/Hh);go(pick,b1);const bl=(a,b,w,h)=>{gau.uniforms.T.value=a.texture;gau.uniforms.d.value.set(1/w,0);go(gau,b);gau.uniforms.T.value=b.texture;gau.uniforms.d.value.set(0,1/h);go(gau,a)};bl(b1,b2,b1.width,b1.height);gau.uniforms.T.value=b1.texture;gau.uniforms.d.value.set(1/b1.width,1/b1.height);go(gau,c1);bl(c1,c2,c1.width,c1.height);bl(c1,c2,c1.width,c1.height);
      fin.uniforms.sun.value.copy(sunDir).transformDirection(cam.matrixWorldInverse);fin.uniforms.toneMappingExposure.value=renderer.toneMappingExposure;fin.uniforms.t.value=(fin.uniforms.t.value+1.7)%97;go(fin,null);renderer.shadowMap.autoUpdate=sh},
    dispose(){for(const r of[rt,aoA,aoB,b1,b2,c1,c2])r.dispose();rt.depthTexture.dispose();for(const m of[ao,blur,pick,gau,fin])m.dispose();quad.dispose()}}}
