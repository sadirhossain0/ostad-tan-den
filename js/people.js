// The crowd: nine real human figures (body, face, clothes), instanced, walking on real hips and knees, each with their own colours and things to carry.
import * as THREE from 'three';
import {mtx,unpack} from './util.js';
import {ENV,build,coarse,box,ball,cyl,bar,tube,setFine,FINE,SKIN,SOFT,GLASS,CHROME} from './parts.js';
// 0 shirt and jeans, 1 lungi and gamcha, 2 salwar kameez, 3 sari, 4 panjabi and tupi, 5 police, 6 borka, 7 big uncle, 8 hijab
const NAMES=['shirt','lungi','kameez','sari','panjabi','police','borka','uncle','hijab'];export const PEOPLE=NAMES.length;
const url=f=>new URL('../people/'+f,import.meta.url).href,get=async(f,as)=>{for(let i=0;;i++)try{const r=await fetch(url(f));if(!r.ok)throw Error(f+' '+r.status);return await r[as]()}catch(e){if(i>2)throw e;await new Promise(r=>setTimeout(r,600))}};
const IDX=await get('people.json','json'),BIN=await Promise.all(NAMES.map(n=>get(n+'.json','json').then(unpack))),IMG=await Promise.all(NAMES.map(n=>new Promise((ok,no)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=()=>no(Error(n));i.src=url(n+'.webp')})));
// things carried; each shows only on the people who carry it: 11 backpack 12 glasses 13 shoulder bag 14 umbrella 15 head basket 16 mask 17 phone
function carried(k,J,F){const p=[],b=J.sho[1]-1.375,h=J.eye[1]-1.622,ez=J.eye[2]-.098,w=J.wri,add=(g,s,d=0,z=0)=>{const q={...g,...s};q.m=mtx(0,d,z).multiply(q.m||mtx(0,0,0));p.push(q)};
  if(k!=5&&k!=6&&k!=4){add(tube([[.93,.13,.05,0,-.19],[.98,.155,.085,0,-.23],[1.2,.155,.09,0,-.235],[1.36,.13,.07,0,-.2],[1.4,.08,.04,0,-.18]],0x2b3f5c),{t:11,k:SOFT},b);if(F){add(box(.2,.13,.03,0,1.07,-.335,0x22334b),{t:11,k:SOFT},b);for(const s of[1,-1])add(tube([[1.05,.02,.012,s*.115,.15],[1.3,.022,.012,s*.12,.152],[1.43,.022,.05,s*.11,.03]],0x1c2a3f,{n:6}),{t:11,k:SOFT},b)}}
  if(F&&k!=5){for(const s of[1,-1]){add({g:new THREE.TorusGeometry(.0185,.0017,4,14),m:mtx(s*.031,1.622,.121),l:10,c:0x15110e},{t:12,k:CHROME},h,ez);add(bar([s*.05,1.626,.118],[s*.073,1.622,.02],.0016,0x15110e,{l:10}),{t:12,k:CHROME},h,ez)}add(box(.024,.003,.003,0,1.626,.122,0x15110e,{l:10}),{t:12,k:CHROME},h,ez)}
  if(k!=5){add(box(.07,.2,.24,-.255,.93,-.02,0x5a2f1f),{t:13,k:SOFT},b);if(F){add(bar([-.23,1.03,.07],[.1,1.45,.05],.010,0x3a2015),{t:13,k:SOFT},b);add(bar([-.23,1.03,-.1],[.1,1.45,-.06],.010,0x3a2015),{t:13,k:SOFT},b)}
    add({g:new THREE.SphereGeometry(1,12,6,.25,Math.PI-.5,1.62,.85),m:mtx(0,1.600,.02,0,0,0,.080,.120,.150),l:10,c:0x9cc3dc},{t:16,k:SOFT},h,ez)}
  add({g:new THREE.SphereGeometry(.62,F?16:8,4,0,6.3,0,1.05),m:mtx(-.16,1.62,.12,0,0,0,1,.72,1),c:k==3||k==2?0x9c2f4f:0x17181c},{t:14,k:SOFT},b);add(bar([-.16,1.2,.2],[-.16,2.07,.12],.009,0x9a9a96),{t:14,k:CHROME},b);
  if(k<2){const y=J.top[1]-1.72;add(cyl(.2,.29,.17,0,1.8,-.01,0xa9803f,{n:F?14:8}),{t:15,k:SOFT},y);if(F)for(let i=0;i<9;i++)add(ball(.07,Math.cos(i*2.4)*.03*i*.8,1.89+(i<4?.04:0),Math.sin(i*2.4)*.03*i*.8,[0x4f7d2a,0xc7a02c,0x7f9e35][i%3],1,.8,1,{n:7,q:5}),{t:15,k:SOFT},y);else add(ball(.2,0,1.87,-.01,0x6f8a30,1,.5,1),{t:15,k:SOFT},y)}
  if(k==0||k==7||k==4)add({g:new THREE.SphereGeometry(.125,F?16:9,F?10:6,0,6.3,0,1.9),m:mtx(0,1.655,.025,-.1,0,0,.86,1.02,1.08),l:10,c:0xb02020},{t:18,k:CHROME},h);if(F&&(k==0||k==7||k==4))add({g:new THREE.SphereGeometry(.128,12,5,.45,2.24,1.2,.55),m:mtx(0,1.655,.03,-.05,0,0,.87,1.02,1.09),l:10,c:0x11161a},{t:18,k:GLASS},h);
  if(F)add(box(.012,.13,.065,0,0,0,0x0c0d10,{l:8}),{t:17,k:GLASS,m:mtx(-w[0]-.012,w[1]-.085,w[2]+.045,.25)});
  return build(p.map(q=>({...q,ao:undefined})))}
const FLAT=[762/1024,934/1024];
function figure(k,lv){const o=IDX[NAMES[k]],[off,n,ni]=o.lod[lv],D=new DataView(BIN[k]),ex=carried(k,o.joints,lv<2),en=ex.attributes.position.count,N=n+en,P=new Float32Array(N*3),Q=new Float32Array(N*3),U=new Float32Array(N*2),B=new Float32Array(N*4),W=new Float32Array(N*2),C=new Float32Array(N*3),I=new Uint16Array(ni+(ex.index?ex.index.count:en));
  for(let i=0;i<n;i++){const a=off+i*24;for(let j=0;j<3;j++){P[i*3+j]=D.getInt16(a+j*2,true)/12000;Q[i*3+j]=D.getInt8(a+10+j)/127;B[i*4+j]=D.getUint8(a+13+j);C[i*3+j]=(D.getUint8(a+19+j)/255)**2}U[i*2]=D.getUint16(a+6,true)/65535;U[i*2+1]=D.getUint16(a+8,true)/65535;W[i*2]=D.getUint8(a+16)/255;W[i*2+1]=D.getUint8(a+17)/255;B[i*4+3]=D.getUint8(a+18)}
  for(let i=0;i<ni;i++)I[i]=D.getUint16(off+n*24+i*2,true);const x=ex.attributes;for(let i=0;i<en;i++){const j=n+i;P.set([x.position.getX(i),x.position.getY(i),x.position.getZ(i)],j*3);Q.set([x.normal.getX(i),x.normal.getY(i),x.normal.getZ(i)],j*3);C.set([x.color.getX(i),x.color.getY(i),x.color.getZ(i)],j*3);U.set(FLAT,j*2);B.set([x.aL.getX(i),0,0,x.aT.getX(i)],j*4);W[j*2]=1}
  if(ex.index)for(let i=0;i<ex.index.count;i++)I[ni+i]=n+ex.index.getX(i);else for(let i=0;i<en;i++)I[ni+i]=n+i;
  const g=new THREE.BufferGeometry();for(const[a,v,z]of[['position',P,3],['normal',Q,3],['uv',U,2],['aB',B,4],['aW',W,2],['aC',C,3]])g.setAttribute(a,new THREE.BufferAttribute(v,z));g.setIndex(new THREE.BufferAttribute(I,1));return g}
const PRE=`attribute vec4 aB,iA,iX;attribute vec2 aW;attribute vec3 aC,iTop,iBot;attribute float iL;uniform float uT,uSt,uK;uniform vec2 uHip,uKn,uSh,uEl,uNe,uEy;varying vec3 vO;varying vec2 vI;
float g1[11],g2[11],g3[2];float gL,gY,gA,gI,gP;bool gS;
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
vec3 bend0(float b,vec3 p,float w){vec3 h;float a=0.,a2=0.;int i=int(b+.5);a=g1[i];
 if(i==0)return p;
 if(i<9){bool leg=i<3||i==5||i==6;h=leg?vec3(0.,uHip):vec3(0.,uSh);if(i>4){vec3 k=leg?vec3(0.,uKn):vec3(0.,uEl);p=rx(g2[i])*(p-k*w);if(!leg){float t=g3[i-7],c=cos(t),s=sin(t);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}p+=k*w;}return rx(a)*(p-h*w)+h*w;}
 if(i==10){float c=cos(a),s=sin(a);h=vec3(0.,uNe)*w;p-=h;p=rx(g2[10])*p;return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+h;}
 return p;}
vec3 bend(float b,vec3 p,float w){p=bend0(b,p,w);if(gL>.01&&!(b>.5&&b<2.5||b>4.5&&b<6.5||b>8.5&&b<9.5)){vec3 h=vec3(0.,uHip)*w;p=rx(gL)*(p-h)+h;if(gY!=0.){float c=cos(gY),s=sin(gY);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}}return p;}
vec3 skin(vec3 p,float w){return bend(aB.x,p,w)*aW.x+bend(aB.y,p,w)*aW.y+bend(aB.z,p,w)*max(0.,1.-aW.x-aW.y);}
void limbs(){float an=iA.x,am=iA.y*uSt,pose=iA.w,hang=step(9.,iA.z),over=max(iA.z-10.,0.)*hang,arm=min(iA.z,1.)*(1.-hang);float sit=step(.5,pose)*step(pose,1.5)+step(3.5,pose),tel=step(1.5,pose)*step(pose,2.5),arms_=step(2.5,pose),ride=arms_*step(pose,3.5),umb=iX.w;gS=sit>.5||ride>.5;gL=ride*.24+over;gY=iL*hang;
 // how they stand about when nothing is happening: loose, hands together in front, one hand held at the waist, looking at the phone; weight on one leg
 float r=fract(iX.x*11.3),r2=fract(iX.x*23.9),lazy=gI=(1.-smoothstep(.0,.12,iA.y))*step(pose,.5)*(1.-hang),fold=step(.80,r),join=step(.56,r)*(1.-fold),side=r2<.5?0.:1.;gP=lazy*step(.44,r)*step(r,.56)*step(iA.z,.05)*(1.-umb);
 // a full double step is 1.21 m on the ground whatever the pace, so the hips open by what that needs
 gA=asin(min(.6,.285/uHip.x))*smoothstep(.0,.35,iA.y)*mix(.86,1.,step(.9,uSt));for(int i=0;i<11;i++){g1[i]=0.;g2[i]=0.;}
 for(int s=0;s<2;s++){float w=an+(s==1?3.14159:0.),sg=s==0?1.:-1.;
  float a=-sin(w)*gA,b=am*(.08+.90*max(0.,cos(w)))+.03,rest=lazy*(float(s)==side?1.:0.);a-=.17*rest;b=mix(b,.33,rest);a=mix(a,-1.47,sit);b=mix(b,1.42-.98*step(4.5,pose),sit);a=mix(a,-1.12-.32*sin(w)*step(.01,am),ride);b=mix(b,1.55+.38*sin(w)*step(.01,am),ride);g1[1+s]=g1[5+s]=a;g2[5+s]=b;
  a=sin(w)*am*.40;b=-.10-am*.34;float yw=0.,f2=r2+float(s)*.5;a+=lazy*(.05*sin(uT*.8+iX.x*60.+float(s))-.10*fract(f2*3.));b-=lazy*.35*fract(f2*7.);
  a=mix(a,-.09-.03*sg-(abs(uK-7.)<.1?.14:0.),lazy*join);b=mix(b,-.70,lazy*join);yw+=.64*lazy*join;if(s==1){a=mix(a,.10,lazy*fold);b=mix(b,-1.45,lazy*fold);yw+=.95*lazy*fold;a=mix(a,-.24,gP);b=mix(b,-1.22,gP);yw+=.45*gP;}a=mix(a,-.14-.10*fract(f2*5.)-.05*sg*sin(iX.x*40.),sit);b=mix(b,-.70-.16*fract(f2*9.),sit);yw+=.22*sit*(1.-arms_)*(1.-hang);a=mix(a,-.98,arms_);b=mix(b,-.32,arms_);
  if(s==1){a=mix(a,-.55,tel);b=mix(b,-2.1,tel);a=mix(a,-.35,umb);b=mix(b,-1.6,umb);float up=arm*step(.16,fract(iX.x*5.9)),lw=step(.45,fract(iX.x*17.3));a=mix(a,mix(-2.55,-1.38,lw)+sin(an*1.7+iX.x*9.)*.1,up);b=mix(b,mix(-.45,-.22,lw)+sin(an*3.1+uT*(4.5+3.*r)+iX.x*9.)*.30,up);yw*=1.-up;}else if(iA.z>1.5&&hang<.5){a=-2.5+sin(uT*6.+iX.x*9.)*.3;b=-.5;}
  a=mix(a,-.30-over*.80,hang);b=mix(b,-.50,hang);g1[3+s]=g1[7+s]=a;g2[7+s]=b;g3[s]=-sg*yw*(1.-max(umb,tel));}
 g1[10]=iL*(1.-hang)+lazy*(1.-gP)*.42*sin(uT*.27+iX.x*70.)*sin(uT*.11+iX.x*31.);g2[10]=.55*min(1.,over)+.05*sin(uT*.9+iX.x*50.)+(tel>.5?.12:0.)+.38*gP;}
`,BEND=`vO=position;vI=vec2(iX.x,aB.w);limbs();vec3 P_=transformed;
// the scalp keeps under the prayer cap
if(abs(uK-4.)<.1&&abs(aB.w-3.)<.3&&position.y>uEy.x+.045)P_-=normal*.012;
if(abs(aB.w-3.)<.3&&position.y>uHip.x-.05&&position.y<uSh.x+.03&&abs(position.x)<.21)P_-=normal*.011;else if(aB.w>.6&&aB.w<1.4)P_+=normal*(uK>7.5&&position.y>uSh.x-.34&&abs(position.x)<.23?-.030:.003);else if(aB.w>5.6&&aB.w<6.4||aB.w>1.6&&aB.w<2.4&&position.y>uHip.x+.12&&position.y<uNe.x)P_+=normal*.016;
if(aB.x>8.5&&aB.x<9.5||aB.y>8.5&&aB.y<9.5){float w=aB.x>8.5?aW.x:aW.y,t=uHip.x+.05-P_.y;vec3 q=P_;if(gS){float f=min(max(t,0.),.46);q=vec3(P_.x*1.04,uHip.x+.05-max(t-.46,0.)+(t<.46?P_.z*.8:0.)-.02,(t<.46?0.:P_.z*.7+.02)+f);}else{float sd=clamp(P_.x*9.,-1.,1.);q.z+=sin(iA.x)*-sd*iA.y*uSt*-.40*smoothstep(0.,.85,t)*sign(-1.)*-1.;q.x*=1.+.06*sin(iA.x*2.)*iA.y*max(t,0.);q.x+=.012*sin(uT*2.3+iX.x*31.+P_.y*5.)*max(t,0.);}P_=mix(P_,q,w);}
else P_=skin(P_,1.);
float code=aB.w-10.;if(code>.5){float ac=iX.y,um=iX.w,tl=step(1.5,iA.w)*step(iA.w,2.5);bool on=abs(code-ac)<.1||(abs(code-4.)<.1&&um>.5)||(abs(code-7.)<.1&&tl+gP>.5);if(!on)P_=vec3(0.,.9,0.);}
if(gS)P_.y+=.9-uHip.x;else{P_.y-=uHip.x*.5*gA*gA*(1.-abs(cos(iA.x)));float u=smoothstep(uHip.x-.12,uSh.x,P_.y),t=u*(sin(iA.x)*gA*.34+gI*.10*sin(iX.x*90.)),c=cos(t),s=sin(t),sd=fract(iX.x*23.9)<.5?-1.:1.;P_=vec3(c*P_.x+s*P_.z,P_.y,-s*P_.x+c*P_.z);
 // the hip goes out over the leg that carries, the shoulders come back over it
 P_.x+=gI*sd*(.045+.008*sin(uT*.5+iX.x*40.))*smoothstep(.05,uHip.x,P_.y)*(1.-.55*u);}P_.xz*=iX.z;transformed=P_;`;
export function makePeople(scene,max=170){
  const T={value:0},was=FINE,tex=IMG.map(im=>{const t=new THREE.Texture(im);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=was?8:2;t.needsUpdate=true;return t});
  const mk=(k,dep)=>{const J=IDX[NAMES[k]].joints,mat=dep?new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide}):new THREE.MeshStandardMaterial({map:tex[k],roughness:.85,side:THREE.DoubleSide});if(dep){mat.map=tex[k];mat.alphaTest=.3}
    const v=j=>({value:new THREE.Vector2(J[j][1],J[j][2])}),U={uT:T,uSt:{value:[1,.62,.85,.6,.8,1,.62,1,.8][k]},uHip:v('hip'),uKn:v('knee'),uSh:v('sho'),uEl:v('elb'),uNe:v('neck'),uEy:v('eye'),uK:{value:k},uWt:ENV.wet};
    mat.customProgramCacheKey=()=>'folk'+dep;mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+PRE+'varying vec3 vCl,vTp,vBt;');
      if(!dep)s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nlimbs();if(aB.x<8.5||aB.x>9.5)objectNormal=normalize(skin(objectNormal,0.)+vec3(0.,1e-5,0.));else if(gS)objectNormal=normalize(mix(objectNormal,vec3(objectNormal.x,max(objectNormal.z,0.)+.2,-objectNormal.y*.3),step(position.y,uHip.x)));');
      s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+BEND+'vCl=aC;vTp=iTop;vBt=iBot;');
      if(!dep)s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vO,vCl,vTp,vBt;varying vec2 vI;uniform float uK,uWt;uniform vec2 uEy;float gT;float h3(vec3 p){return fract(sin(dot(p,vec3(17.1,61.7,9.3)))*4375.5);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}
float ln(float v,float w){float f=fract(v),e=fwidth(v);return mix(smoothstep(w-e,w+e,f)*(1.-smoothstep(1.-e,1.,f)),1.-w,min(1.,e*1.6));}`)
        .replace('#include <map_fragment>',`vec4 tx=texture2D(map,vMapUv);gT=floor(vI.y+.5);float sd=vI.x;vec3 cc=tx.rgb*vCl;
if(gT>3.5&&gT<4.5){if(uK!=4.&&uK!=5.&&uK!=7.&&uK!=1.&&tx.a<.42||tx.a<(uK==2.?.16:.36)||uK==4.&&vO.y>uEy.x+.035)discard;if(uK<1.5||uK>6.5&&uK<7.5){vec2 mq=vec2(vO.x,vO.y-uEy.x+.058);if(vO.z>uEy.y-.03&&abs(mq.x)<.055&&abs(mq.y)<.020){float hh=.0085*(1.-pow(abs(mq.x)/.036,2.))+.0025*n3(vec3(mq.x*900.,mq.y*160.,sd));if(abs(mq.y+mq.x*mq.x*5.)>hh)discard;}}float g=fract(sd*7.31);vec3 hc=uK==4.?mix(vec3(.30,.29,.28),vec3(.06),step(.6,g)):uK==1.||uK==7.?mix(vec3(.030,.024,.022),vec3(.33,.32,.31),smoothstep(.55,.95,g)):vec3(.026,.019,.017);cc=hc*(.35+1.5*tx.g*tx.g)*vCl.r;}
else if(gT>2.5&&gT<3.5){{vec2 e=(vMapUv*1024.-vec2(295.,vMapUv.y*1024.<484.?434.:533.))/vec2(27.,36.);tx.rgb/=mix(vec3(1.),vec3(.40,.33,.26),1.-smoothstep(.50,1.22,length(e)));}cc=tx.rgb*(vCl/max(vCl.g,.001))*pow(max(vCl.g,.001),.38)*mix(vec3(.62,.56,.52),vec3(1.28,1.25,1.2),fract(sd*3.17+.13));cc*=.96+.08*n3(vO*60.);cc*=mix(vec3(.80,.74,.70),vec3(1.10,1.03,.99),smoothstep(.25,.75,n3(vO*17.+sd*9.)*.6+n3(vO*43.)*.4));if(uK<3.5||uK==5.||uK==7.){float dz=uEy.y-vO.z,hy=vO.y-uEy.x-.066+max(0.,dz-.035)*1.05+.006*n3(vO*260.);float hm=smoothstep(-.004,.008,hy)*(1.-smoothstep(.070,.074,abs(vO.x)));cc=mix(cc,(uK==1.||uK==7.?mix(vec3(.030,.022,.019),vec3(.20,.18,.165),smoothstep(.55,.95,fract(sd*7.31))):vec3(.030,.022,.019))*(.7+.6*n3(vO*vec3(420.,60.,420.))),hm*.93);}}
else if(gT>.5&&gT<2.5||gT>5.5&&gT<6.5){float a=atan(vO.x,vO.z)*.19,y=vO.y,q=fract(sd*13.7);bool top=gT<1.5;vec3 b=top?vTp:vBt,w=vec3(.78,.74,.66);
 if(gT>5.5){b=mix(vec3(.62,.06,.05),vec3(.72,.60,.42),.0);float u=ln(vO.x*38.,.5),v=ln(y*30.,.5);b=mix(b,w,(u+v)*.33);b*=mix(.55,1.,ln(vO.x*9.5,.16));}
 else if(top&&(uK<1.5||uK>6.5&&uK<7.5)){if(q<.24)b*=mix(.55,1.,ln(a*44.,.45));else if(q<.52){b*=mix(.5,1.,ln(a*17.,.32))*mix(.55,1.,ln(y*17.,.32));b=mix(b,w,(1.-ln(a*34.,.12))*.35+(1.-ln(y*34.,.12))*.35);}else if(q<.62)b=mix(b,w,1.-ln(y*8.,.22));}
 else if(top&&uK!=5.&&uK!=4.&&uK!=6.){vec2 g=vec2(a,y)*(q<.5?17.:29.);g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g)-.5;float r=length(f),p=q<.75?1.-smoothstep(.16,.24,r*(1.+.14*cos(atan(f.y,f.x)*5.))):0.;b=mix(b,mix(w,vec3(.75,.55,.12),step(.4,q)),p*.7*(1.-min(1.,fwidth(g.x)*1.2)));if(y<uEy.x-.98)b=mix(b,vec3(.6,.42,.1),step(.55,fract(q*7.))*.7);}
 else if(!top&&uK==1.){b*=mix(.42,1.,ln(a*11.,.3))*mix(.45,1.,ln(y*11.,.3));b=mix(b,w,(1.-ln(a*22.+.3,.09))*.5+(1.-ln(y*22.+.3,.09))*.5);}
 else if(!top&&uK==3.){vec2 g=vec2(a,y)*15.;vec2 f=fract(g)-.5;b=mix(b,vec3(.80,.60,.16),(1.-smoothstep(.12,.2,length(f)))*step(.4,q)*.8*(1.-min(1.,fwidth(g.x))));b=mix(b,mix(vec3(.75,.52,.12),vec3(.5,.03,.05),step(.5,q)),step(y,.13)*ln(y*50.,.3));}
 float f=n3(vec3(vO.x*8.,y*4.,vO.z*8.))*.6+n3(vO*21.)*.4;cc=b*tx.rgb*vCl*(.74+.46*f);if(!top&&uK==1.||uK==0.||uK==7.)cc=mix(cc,vec3(.20,.16,.12),smoothstep(.55,.9,n3(vO*5.+sd*40.))*.28*fract(sd*5.7));}
// soaked cloth is darker, first on the shoulders and the hem
if(gT>.5&&gT<2.5&&uWt>0.)cc*=mix(1.,.56+.16*n3(vO*9.+sd*20.),uWt*mix(.55,1.,max(smoothstep(uEy.x-.50,uEy.x-.26,vO.y),1.-smoothstep(.10,.55,vO.y))));
diffuseColor.rgb*=cc;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=gT>.5&&gT<2.5?mix(.9,.52,uWt):gT>2.5&&gT<3.5?.68:gT>3.5&&gT<4.5?.5:gT<.5&&vMapUv.x>.5&&vMapUv.x<.61&&vMapUv.y>.88?.12:gT>4.5&&gT<5.5?.4:.9;');
      // cotton that has been worn all day: long soft drapes that hang from the shoulders and hips, sharp creases across the elbows, waist and behind the knees, and the weave itself
      if(!dep&&FINE)s.fragmentShader=s.fragmentShader.replace('void main() {',`float rdg(float v){v=2.*v-1.;return 1.-v*v/(.12+abs(v))*1.12;}
float folkH(vec3 p,float wv){if(gT>2.5&&gT<5.5)return .0016*n3(p*150.)+.0009*n3(p*420.);
  float an=atan(p.x,p.z),low=smoothstep(uEy.x-.62,.1,p.y);vec3 q=p+vec3(vI.x*7.);
  float w=n3(q*vec3(5.,2.2,5.)),drape=max(0.,rdg(n3(vec3(an*2.6+w*1.3,p.y*1.1,vI.x*9.)))),cr=max(0.,rdg(n3(vec3(p.x*6.+w*2.,p.y*12.+abs(p.x)*13.,p.z*6.+vI.x*5.))));
  float waist=exp(-pow((p.y-uEy.x+.62)*7.,2.)),arm=smoothstep(.17,.24,abs(p.x));
  return .017*drape*drape*(.35+low)+.0085*cr*cr*cr*(.30+.9*waist+.8*arm)+.0022*n3(q*31.)+wv*.00045*(sin(p.y*1900.)+sin((p.x+p.z)*1900.));}
void main() {`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
if(vViewPosition.z<16.&&gT>.5&&gT<6.5&&!(gT>3.5&&gT<5.5)){float fd=1.-smoothstep(9.,16.,vViewPosition.z),wv=1.-smoothstep(1.,2.6,vViewPosition.z),H=folkH(vO,wv);vec2 dH=vec2(folkH(vO+dFdx(vO),wv),folkH(vO+dFdy(vO),wv))-H;
 vec3 dpx=dFdx(-vViewPosition),dpy=dFdy(-vViewPosition),R1=cross(dpy,normal),R2=cross(normal,dpx);float dt=dot(dpx,R1);vec3 gr=sign(dt)*(dH.x*R1+dH.y*R2);normal=normalize(abs(dt)*normal-gr*fd);}
`)};return mat};
  const tris=was?[8,30,62]:[5,16,34],kinds=NAMES.map((_,k)=>{const mat=mk(k,0),dm=mk(k,1);return[0,1,2,3].map(lv=>{const g=lv>2?coarse(figure(k,2),.075):figure(k,lv),n=[was?26:12,was?60:40,max,max][lv],m=new THREE.InstancedMesh(g,mat,n);m.customDepthMaterial=dm;m.count=0;m.castShadow=lv<3;m.receiveShadow=true;m.frustumCulled=false;for(const[a,z]of[['iA',4],['iTop',3],['iBot',3],['iX',4],['iL',1]]){const b=new THREE.InstancedBufferAttribute(new Float32Array(n*z),z);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(a,b)}scene.add(m);return m})}),all=kinds.flat();
  const back=[];let nb=0;
  // whoever stands behind the camera waits for the end of the list, so that only a mirror draws them
  return{kinds,all,rain:0,cam:null,dir:null,begin(t){T.value=t%999;nb=0;for(const m of all)m.count=0},put(k,matrix,...r){const e=matrix.elements,c=this.cam,x=c?e[12]-c.x:0,z=c?e[14]-c.z:0,d=Math.hypot(x,z);if(this.dir&&d>4&&x*this.dir.x+z*this.dir.z<-2.5){const q=back[nb]||(back[nb]={m:new THREE.Matrix4()});nb++;q.k=k;q.m.copy(matrix);q.d=d;q.r=r}else this.add(k,matrix,d,...r)},
  add(k,matrix,d,ph,am,arm,pose,top,bot,sd=.37,look=0,ac=-1){let lv=d<tris[0]?0:d<tris[1]?1:d<tris[2]?2:3,m;for(;;lv++){m=kinds[k][lv];if(m.count<m.instanceMatrix.count)break;if(lv>2)return}const i=m.count++;m.setMatrixAt(i,matrix);const g=m.geometry.attributes,q=sd*7.13%1,sits=pose==1||pose>2,um=this.rain&&!sits&&arm<.4&&k!=5&&sd*3.7%1<.55?1:0;g.iA.setXYZW(i,ph,am,arm,pose);g.iTop.setXYZ(i,...(k==5?POL:k==6?ROBE[Math.floor(sd*17.7)%4]:k==4&&sd*9.1%1<.7?WHITE:top));g.iBot.setXYZ(i,...(k==5?NAVY:k==4?CREAM:k==6?ROBE[Math.floor(sd*17.7)%4]:k==0||k==7?JEAN[Math.floor(sd*23.3)%5]:bot));
    g.iX.setXYZW(i,sd,ac>=0?ac:sits?(q<.3?2:0):k==1&&q>.86?5:q<.17?(k==0?1:0):q<.32?2:q<.46?3:q<.52?6:0,.95+(sd*5.7%1)*.12,um);g.iL.setX(i,look)},end(){for(const m of all)m.fore=m.count;for(let i=0;i<nb;i++){const q=back[i];this.add(q.k,q.m,Math.max(q.d,tris[1]),...q.r)}for(const m of all){m.all=m.count;m.count=m.fore;m.visible=m.all>0;m.instanceMatrix.needsUpdate=true;for(const n of['iA','iTop','iBot','iX','iL'])m.geometry.attributes[n].needsUpdate=true}}}}
const POL=[.035,.125,.125],NAVY=[.018,.024,.042],WHITE=[.78,.76,.70],CREAM=[.66,.62,.52],ROBE=[[.012,.012,.015],[.02,.022,.05],[.06,.02,.03],[.03,.03,.034]],JEAN=[[.05,.085,.16],[.03,.035,.05],[.10,.08,.055],[.022,.024,.028],[.13,.17,.24]];
