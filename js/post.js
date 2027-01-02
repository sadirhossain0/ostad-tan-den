// The picture after the picture: soft contact shade worked out from depth alone (the city is only drawn once),
// light spilling round lamps and sun glints, warm haze towards the sun, and one shared colour grade.
import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {CITY} from './street.js';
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
  const sm=()=>new THREE.WebGLRenderTarget(1,1,H),aoA=sm(),aoB=sm(),sr=sm(),sq_=sm(),d1=sm(),d2=sm(),vl=sm(),vb=sm(),b1=sm(),b2=sm(),c1=sm(),c2=sm(),quad=new FullScreenQuad();quad._mesh.frustumCulled=false;
  const lens={D:v(rt.depthTexture),P:v(new THREE.Vector2()),O:v(new THREE.Vector2()),N:v(new THREE.Vector2()),px:v(new THREE.Vector2())},
  LIN='uniform sampler2D D;uniform vec2 P,O,N,px;float Z(vec2 q){float d=texture2D(D,q).r;return N.x*N.y/(N.y-d*(N.y-N.x));}vec3 pos(vec2 q){float z=Z(q);return vec3((q*2.-1.+O)*P*z,-z);}';
  const ao=mat(`varying vec2 u;uniform sampler2D T;${LIN}
void main(){vec3 p=pos(u);if(-p.z>90.){gl_FragColor=vec4(0.,0.,0.,1.);return;}
 vec3 a=pos(u+vec2(px.x,0.))-p,b=p-pos(u-vec2(px.x,0.)),c=pos(u+vec2(0.,px.y))-p,d=p-pos(u-vec2(0.,px.y));vec3 dx=abs(a.z)<abs(b.z)?a:b,dy=abs(c.z)<abs(d.z)?c:d,n=normalize(cross(dx,dy));
 ivec2 k=ivec2(gl_FragCoord.xy)&3;float t=float((k.x*5+k.y*3+k.x*k.y*7)&15)/16.;
 float R=mix(.16,.95,smoothstep(.6,5.,-p.z)),r=min(R/(-p.z*P.y*2.),.16),o=0.;
 for(int i=0;i<10;i++){float f=(float(i)+t*.9+.1)/10.,g=6.2832*(f*3.+t);vec2 q=u+vec2(cos(g)*px.x/px.y,sin(g))*r*f;vec3 s=pos(q)-p;float l=length(s);o+=max(0.,dot(n,s)/(l+1e-4)-.12)*smoothstep(R*1.6,R*.3,l);}
 float w=1.-clamp(o*.235,0.,1.);
 // one bounce: what the surfaces within a few metres send this way, sunlit road under a bus or a red shutter onto the step
 float R2=mix(.45,4.5,smoothstep(.8,9.,-p.z)),r2=min(R2/(-p.z*P.y*2.),.24);vec3 g=vec3(0.);
 for(int i=0;i<9;i++){float f=(float(i)+fract(t*5.3)+.15)/9.2,q0=6.2832*(f*2.+t*1.7);vec2 q=u+vec2(cos(q0)*px.x/px.y,sin(q0))*r2*f;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)continue;vec3 s=pos(q)-p;float l=length(s);vec3 e=texture2D(T,q).rgb;if(!(e.r<1e4&&e.g<1e4&&e.b<1e4))continue;e/=1.+max(e.r,max(e.g,e.b))*.35;g+=e*max(0.,dot(n,s)/(l+1e-3)-.04)*smoothstep(R2*1.5,R2*.2,l);}
 float far=smoothstep(45.,90.,-p.z);gl_FragColor=vec4(g/9.*(1.-far),mix(w,1.,far));}`,{...lens,T:v(rt.texture)});
  const blur=mat(`varying vec2 u;uniform sampler2D A;${LIN}void main(){float z=Z(u),w=0.;vec4 s=vec4(0.);for(int x=-2;x<2;x++)for(int y=-2;y<2;y++){vec2 q=u+(vec2(x,y)+.5)*px;float k=max(0.02,1.-abs(Z(q)-z)/(z*.035+.02));s+=texture2D(A,q)*k;w+=k;}gl_FragColor=s/w;}`,{...lens,A:v(aoA.texture)});
  // wet ground as a mirror: follow the bounced sight line through the picture until something stands in its way.
  // The road writes how wet it is into the spare channel; dry pixels cost nothing.
  const ssr=mat(`varying vec2 u;uniform sampler2D T;uniform mat4 cw;uniform vec3 up;uniform float tm,rn,sd;uniform vec3 sky;${LIN}
float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4758.5);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
vec2 scr(vec3 q){return (vec2(q.x/(P.x*-q.z),q.y/(P.y*-q.z))-O)*.5+.5;}
void main(){gl_FragColor=vec4(0.);float wet=clamp((1.-texture2D(T,u).a)*1.02,0.,1.);if(wet<.06)return;vec3 p=pos(u);if(-p.z>140.)return;
 vec3 a=pos(u+vec2(px.x,0.))-p,b=p-pos(u-vec2(px.x,0.)),c=pos(u+vec2(0.,px.y))-p,d=p-pos(u-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));if(dot(n,up)<.80)return;n=normalize(mix(n,up,.6));
 vec3 w=(cw*vec4(p,1.)).xyz,v=normalize(p);float near=1.-smoothstep(4.,40.,-p.z);vec2 rp=vec2(vn(w.xz*5.+tm*1.3)-.5,vn(w.zx*5.3-tm*1.1)-.5)*rn+vec2(vn(w.xz*.9)-.5,vn(w.zx*1.1+4.)-.5)*.5;
 n=normalize(n+(vec4(rp.x,0.,rp.y,0.)*cw).xyz*.030*(.35+near)*(1.4-wet));vec3 r=reflect(v,n);if(r.z>.2)return;float fr=.17+.83*pow(1.-max(dot(-v,n),0.),2.6),out_=1.;
 float j=h2(gl_FragCoord.xy+floor(tm*7.)),x=.12+.12*j,hit=0.,lx=0.;vec2 q=u;for(int i=0;i<34;i++){vec3 s=p+n*.03+r*x;if(s.z>-.1)break;q=scr(s);if(q.x<0.||q.x>1.||q.y<0.||q.y>1.){out_=q.y>1.?max(.55,sd):sd;break;}float df=-s.z-Z(q);if(df>0.&&df<.35+(x-lx)*1.5){hit=1.;break;}lx=x;x*=1.19+.04*j;x+=.05;if(x>150.)break;}
 if(hit<.5){float k=fr*wet*out_*(1.-smoothstep(90.,140.,-p.z));gl_FragColor=vec4(sky*k,k);return;}float lo=lx,hi=x;for(int i=0;i<5;i++){float m=(lo+hi)*.5;vec3 s=p+n*.03+r*m;q=scr(s);if(-s.z-Z(q)>0.)hi=m;else lo=m;}
 vec3 e=texture2D(T,q).rgb;if(!(e.r<1e4&&e.g<1e4&&e.b<1e4))return;e=min(e,vec3(12.));vec2 ed=smoothstep(vec2(0.),vec2(.07),q)*smoothstep(vec2(0.),vec2(.05),1.-q);float k=fr*wet*(1.-smoothstep(90.,140.,-p.z)),in_=ed.x*ed.y;e=mix(sky,e,in_);k*=mix(sd,1.,in_);gl_FragColor=vec4(e*k,k);}`,{...lens,T:v(rt.texture),cw:v(new THREE.Matrix4()),up:v(new THREE.Vector3()),tm:v(0),rn:v(0),sd:v(.35),sky:v(new THREE.Color())});
  // light hanging in the air: cones under the street lamps, headlight beams, and shafts from a low sun past whatever stands before it
  const NL=16,vol=mat(`varying vec2 u;uniform vec4 lp[${NL}],ld[${NL}];uniform vec3 lc[${NL}],sun,sc;uniform float amt,sk;${LIN}
void main(){vec3 p=pos(u);float D=min(length(p),160.);vec3 v=normalize(p),c=vec3(0.);float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));
 if(amt>0.)for(int i=0;i<${NL};i++){if(lp[i].w<=0.)continue;float R=ld[i].w,b=dot(lp[i].xyz,v),q=dot(lp[i].xyz,lp[i].xyz)-b*b;if(q>R*R)continue;float h=sqrt(R*R-q),a=max(b-h,0.),z=min(b+h,D);if(z<=a)continue;float st=(z-a)/9.,s=0.;for(int k=0;k<9;k++){float tt=a+st*(float(k)+j);vec3 e=v*tt-lp[i].xyz;float l=length(e)+1e-3,co=dot(e/l,ld[i].xyz);s+=smoothstep(.40,.92,co)*(1.-smoothstep(R*.35,R,l))/(l*l*.10+.55)*smoothstep(3.,16.,tt);}c+=lc[i]*s*st*lp[i].w;}
 c*=amt;if(sk>0.&&sun.z<-.05){vec2 t=(sun.xy/(P*-sun.z)-O)*.5+.5,d=(t-u)/22.,q=u+d*j;float s=0.,w=1.;for(int i=0;i<22;i++){if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)break;s+=step(900.,Z(q))*w;w*=.95;q+=d;}float a=max(dot(v,sun),0.);c+=sc*s/14.*sk*(pow(a,7.)*.75+pow(a,2.)*.09);}
 gl_FragColor=vec4(min(c,vec3(8.)),1.);}`,{...lens,lp:v(Array.from({length:NL},()=>new THREE.Vector4())),ld:v(Array.from({length:NL},()=>new THREE.Vector4(0,-1,0,1))),lc:v(Array.from({length:NL},()=>new THREE.Vector3())),sun:v(new THREE.Vector3()),sc:v(new THREE.Color(1,.72,.42)),amt:v(0),sk:v(0)});
  // wet tar smears a reflection up and down far more than sideways
  const smear=mat(`varying vec2 u;uniform sampler2D A;${LIN}void main(){float z=Z(u),w=0.;vec4 s=vec4(0.);for(int y=-4;y<=4;y++)for(int x=-1;x<=1;x++){vec2 q=u+vec2(float(x)*.9,float(y)*1.7)*px;float k=exp(-float(x*x)*.7-float(y*y)*.11)*max(.02,1.-abs(Z(q)-z)/(z*.12+.05));s+=texture2D(A,q)*k;w+=k;}gl_FragColor=s/w;}`,{...lens,A:v(sr.texture)});
  const OK='vec3 fine(vec3 c){return vec3(isnan(c.r)||isinf(c.r)?0.:c.r,isnan(c.g)||isinf(c.g)?0.:c.g,isnan(c.b)||isinf(c.b)?0.:c.b);}';
  const pick=mat(OK+'varying vec2 u;uniform sampler2D T;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i&1,i>>1)*2.-1.;vec3 s=min(fine(texture2D(T,u+o*px).rgb),vec3(14.));c+=s/(1.+max(s.r,max(s.g,s.b))*.25);}c*=.25;float m=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(th,th*2.2,m),1.);}',{T:v(rt.texture),px:v(new THREE.Vector2()),th:v(1.5)});
  const gau=mat('varying vec2 u;uniform sampler2D T;uniform vec2 d;void main(){vec3 c=texture2D(T,u).rgb*.227;c+=(texture2D(T,u+d*1.385).rgb+texture2D(T,u-d*1.385).rgb)*.316;c+=(texture2D(T,u+d*3.231).rgb+texture2D(T,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{T:v(null),d:v(new THREE.Vector2())});
  const fin=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'precision highp float;in vec3 position;in vec2 uv;out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',uniforms:{...lens,T:v(rt.texture),A:v(aoB.texture),B:v(b1.texture),C:v(c1.texture),E:v(d1.texture),L:v(vl.texture),gr:v(new THREE.Vector3()),S:v(sq_.texture),gi:v(1),ss:v(1),cw:v(new THREE.Matrix4()),pv:v(new THREE.Matrix4()),me:v(new THREE.Matrix4()),bx:v(new THREE.Vector3(0,0,0)),heat:v(0),ex:v(new THREE.Vector3()),tm:v(0),mb:v(0),toneMappingExposure:v(1),one:v(new THREE.Vector2()),sun:v(new THREE.Vector3()),haze:v(new THREE.Color(1,.86,.62)),hz:v(.0),gl:v(.10),aoK:v(1),t:v(0)},
    fragmentShader:`precision highp float;in vec2 u;out vec4 o;uniform sampler2D T,A,B,C,E,S,L;uniform vec3 gr;uniform float gi,ss,mb;uniform mat4 cw,pv,me;uniform vec3 bx,ex;uniform float heat,tm;bool mine(vec3 p){vec3 q=(me*vec4(p,1.)).xyz;return abs(q.x)<bx.x&&abs(q.z)<bx.z&&q.y>.07&&q.y<bx.y;}uniform vec2 one;uniform vec3 sun,haze;uniform float hz,gl,aoK,t;
${THREE.ShaderChunk.tonemapping_pars_fragment}
${THREE.ShaderChunk.colorspace_pars_fragment}
${LIN.replaceAll('texture2D','texture')}
${OK}
vec3 sq(vec3 c){c=fine(c);return c/(1.+c);}
void main(){vec2 U=u;
 // hot air: the far road swims on a clear day, and so does whatever is behind the exhaust
 {float hz_=0.;if(heat>0.){vec3 p=pos(u);float d=-p.z,y=(cw*vec4(p,1.)).y-cw[3].y;hz_=heat*smoothstep(38.,120.,d)*smoothstep(3.,-1.,y)*step(d,900.);}if(ex.z>0.){vec2 e=(u-ex.xy)*vec2(one.y/one.x,1.)/ex.z;e.y=e.y>0.?e.y*.45:e.y*1.6;hz_=max(hz_,1.6*smoothstep(1.,.2,length(e)));}if(hz_>0.)U+=hz_*vec2(sin(u.y*190.-tm*7.+sin(u.x*70.+tm*3.)*1.6),cos(u.y*260.-tm*9.+u.x*60.))*vec2(.00085,.0006);}
 vec3 c=fine(texture(T,U).rgb),m=sq(c),n=(sq(texture(T,U+vec2(one.x,0.)).rgb)+sq(texture(T,U-vec2(one.x,0.)).rgb)+sq(texture(T,U+vec2(0.,one.y)).rgb)+sq(texture(T,U-vec2(0.,one.y)).rgb))*.25;m=clamp(m+clamp((m-n)*.42,-.05,.05),0.,.98);c=m/(1.-m);
 // what rushes past smears along its own path; the vehicle one rides in stays sharp
 if(mb>0.){vec3 p=pos(u);if(!mine(p)){vec4 o=pv*(cw*vec4(p,1.));vec2 d=(u-(o.xy/o.w*.5+.5))*mb;float l=length(d);d*=min(1.,.022/max(l,1e-5));if(o.w>0.&&l>one.x*1.2){vec3 s=c;float w=1.,j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5;for(int i=0;i<7;i++){vec2 q=u+d*((float(i)+j)/6.-.5);if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||mine(pos(q)))continue;s+=fine(texture(T,q).rgb);w+=1.;}c=s/w;}}}
 if(ss>0.){vec4 r=texture(S,u);if(r.a==r.a)c=c*(1.-clamp(r.a,0.,1.))+fine(r.rgb);}
 c*=mix(vec3(1.),mix(vec3(.10,.085,.075),vec3(1.),texture(A,u).a),aoK);if(gi>0.){vec3 al=c/(dot(c,vec3(.3,.6,.1))+.12);c+=fine(texture(A,u).rgb)*min(al,vec3(2.2))*gi;}vec3 p=pos(u);float d=length(p),s=max(dot(p/d,sun),0.);
 c+=haze*hz*(1.-exp(-max(d-12.,0.)*.0055))*(pow(s,5.)*.55+.05);
 c+=texture(B,u).rgb*gl+texture(C,u).rgb*gl*1.5+texture(E,u).rgb*gl*1.3+fine(texture(L,u).rgb);vec2 q=u-.5;c*=1.-dot(q,q)*.38;
 c=CustomToneMapping(c);
 // the film stock: x night, green-blue shadows and amber lamps; y rain, cool and a little drained; z low sun, everything towards honey
 float lm=dot(c,vec3(.2126,.7152,.0722));vec3 g=c*mix(vec3(.66,1.02,1.16),vec3(1.13,1.0,.80),smoothstep(.03,.42,lm));c=mix(c,g*1.04,gr.x);
 // in the dark the eye loses colour before it loses shape
 c=mix(mix(vec3(lm)*vec3(.86,1.,1.2),c,smoothstep(.0,.06,lm)*.65+.35),c,1.-gr.x);c=mix(c,mix(vec3(lm),c,.86)*vec3(.94,1.0,1.05),gr.y);c=mix(c,c*mix(vec3(.90,.92,1.08),vec3(1.09,1.0,.86),smoothstep(.05,.55,lm)),gr.z);c=clamp(mix(c,c*c*(3.-2.*c),.09*max(gr.x,gr.y)),0.,1.);
 c=sRGBTransferOETF(vec4(c,1.)).rgb;c+=(fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.55)-.5)/170.;o=vec4(c,1.);}`});
  const go=(m,t)=>{quad.material=m;renderer.setRenderTarget(t);quad.render(renderer)};let W=1,Hh=1;
  return{rt,fin,ao:true,setSize(w,h){W=w;Hh=h;rt.setSize(w,h);const a=[Math.ceil(w/2),Math.ceil(h/2)],b=[Math.ceil(w/4),Math.ceil(h/4)],c=[Math.ceil(w/16),Math.ceil(h/16)];aoA.setSize(...a);aoB.setSize(...a);b1.setSize(...b);b2.setSize(...b);c1.setSize(...c);c2.setSize(...c);d1.setSize(Math.ceil(w/40),Math.ceil(h/40));d2.setSize(Math.ceil(w/40),Math.ceil(h/40));sr.setSize(...a);vl.setSize(...b);vb.setSize(...b);this.lit=1;sq_.setSize(...a);lens.px.value.set(1/a[0],1/a[1]);fin.uniforms.one.value.set(1/w,1/h)},
    wet:0,vol:vol.uniforms,mood(sky,dusk){ssr.uniforms.sd.value=CITY?.35:.85; // open country: what lies beyond the edge of the picture is mostly sky
     ssr.uniforms.sky.value.copy(sky);fin.uniforms.gr.value.z=dusk?.18:0;vol.uniforms.sk.value=dusk?dusk>1?.55:1.5:this.shaft},shaft:0,light(k,night,wet=0){fin.uniforms.gr.value.set(night?.85:0,wet&&!night?.75:0,0);this.shaft=k>.9?.42:0;fin.uniforms.heat.value=k>.9&&!night&&!wet?1:0;vol.uniforms.amt.value=night?(wet?.070:.026):0;this.wet=wet;ssr.uniforms.rn.value=wet;fin.uniforms.hz.value=k;fin.uniforms.gl.value=night?.27:wet?.20:.09;pick.uniforms.th.value=night?.55:wet?.95:1.6;fin.uniforms.gi.value=night?.9:wet?.8:1.15},
    render(sunDir){lens.N.value.set(cam.near,cam.far);const e=cam.projectionMatrix.elements;lens.P.value.set(1/e[0],1/e[5]);lens.O.value.set(e[8],e[9]);renderer.setRenderTarget(rt);renderer.render(scene,cam);const sh=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;
      if(this.ao){go(ao,aoA);go(blur,aoB)}const S=ssr.uniforms;S.cw.value.copy(cam.matrixWorld);S.up.value.set(0,1,0).transformDirection(cam.matrixWorldInverse);S.tm.value=performance.now()/1000%600;go(ssr,sr);go(smear,sq_);vol.uniforms.sun.value.copy(sunDir).transformDirection(cam.matrixWorldInverse);const vv=vol.uniforms;if(vv.amt.value>0||vv.sk.value>0){this.aim?.(vv);go(vol,vl);gau.uniforms.T.value=vl.texture;gau.uniforms.d.value.set(1/vl.width,0);go(gau,vb);gau.uniforms.T.value=vb.texture;gau.uniforms.d.value.set(0,1/vl.height);go(gau,vl);this.lit=1}else if(this.lit!==0){renderer.setRenderTarget(vl);renderer.clear();this.lit=0}if(!this.ao)fin.uniforms.gi.value=0;fin.uniforms.aoK.value=this.ao?1:0;
      pick.uniforms.px.value.set(1/W,1/Hh);go(pick,b1);const bl=(a,b,w,h)=>{gau.uniforms.T.value=a.texture;gau.uniforms.d.value.set(1/w,0);go(gau,b);gau.uniforms.T.value=b.texture;gau.uniforms.d.value.set(0,1/h);go(gau,a)};bl(b1,b2,b1.width,b1.height);gau.uniforms.T.value=b1.texture;gau.uniforms.d.value.set(1/b1.width,1/b1.height);go(gau,c1);bl(c1,c2,c1.width,c1.height);bl(c1,c2,c1.width,c1.height);gau.uniforms.T.value=c1.texture;gau.uniforms.d.value.set(1/c1.width,1/c1.height);go(gau,d1);bl(d1,d2,d1.width,d1.height);bl(d1,d2,d1.width,d1.height);
      fin.uniforms.sun.value.copy(sunDir).transformDirection(cam.matrixWorldInverse);{const F=fin.uniforms,now=performance.now(),dt=(now-(this.t0||0))/1000,e=cam.matrixWorld.elements;this.t0=now;F.cw.value.copy(cam.matrixWorld);const far=Math.hypot(e[12]-(this.ex??1e9),e[13]-(this.ey||0),e[14]-(this.ez||0));F.mb.value=this.own&&far<3&&dt<.12&&dt>.003?Math.min(1.6,.0125/dt):0;if(this.own)this.own(F.me.value,F.bx.value,F.ex.value);F.tm.value=now/1000%600;this.pv?F.pv.value.copy(this.pv):0;(this.pv||=new THREE.Matrix4()).multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);this.ex=e[12];this.ey=e[13];this.ez=e[14]}fin.uniforms.toneMappingExposure.value=renderer.toneMappingExposure;fin.uniforms.t.value=(fin.uniforms.t.value+1.7)%97;go(fin,null);renderer.shadowMap.autoUpdate=sh},
    dispose(){for(const r of[rt,aoA,aoB,b1,b2,c1,c2,d1,d2,sr,sq_,vl,vb])r.dispose();rt.depthTexture.dispose();for(const m of[ao,blur,pick,gau,fin,ssr,smear,vol])m.dispose();quad.dispose()}}}
