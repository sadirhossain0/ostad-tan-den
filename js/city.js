// The avenue: road, footpath, median, metro line, real buildings, and all the clutter in front of them.
import * as THREE from 'three';
import {makeBhaban} from './bhaban.js';
import {rng,clamp,lerp,canvasTex} from './util.js';
import {street,at,toRoad,KERB,FRONT,CITY,HILLY,TRACK,GAPS,gapAt,area} from './street.js';
import * as P from './paint.js';
import {decorate,paintPiers,painted} from './deshi.js';
import {ENV,FINE} from './parts.js';
import {plant} from './green.js';import {para,trunks} from './para.js';import {deyal,maal} from './deyal.js';
import {earth,tufts,G as GT} from './ground.js';
import {dirt} from './dirt.js';
import {furnish,poles,POLE} from './furn.js';
import {post,plantTrees,makeStalls,makeLamps,makeBeds,solids,clearProps,stalls} from './props.js';
import {buildPlaces,cleared,overbridge,places} from './landmarks.js';
export {plantTrees};
const CH=260;
export const T=(n,srgb,rp)=>{const t=new THREE.Texture(P.img[n]);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t};
export const RAIN=ENV.wet;
// world-space wear: concrete with formwork lines and rain stains, or just a little unevenness on everything else
export const worn=(m,conc)=>{const tx=conc&&{value:T('concrete_layers_d',1)};m.customProgramCacheKey=()=>'worn'+!!conc;m.onBeforeCompile=s=>{if(conc)s.uniforms.uC=tx;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vN_;varying vec2 vQ_;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ_=uv;vW=position;vN_=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vW,vN_;varying vec2 vQ_;${conc?'uniform sampler2D uC;':''}float h2(vec2 p){return fract(sin(dot(p,vec2(27.1,61.7)))*4375.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}`).replace('#include <color_fragment>',conc?`#include <color_fragment>
vec2 q=abs(vN_.y)>.5?vW.xz:vec2(dot(vW.xz,normalize(vec2(-vN_.z,vN_.x)+1e-4)),vW.y);vec3 cc=texture2D(uC,q*.16).rgb;float g_=dot(cc,vec3(.33));diffuseColor.rgb*=.55+1.05*g_;float st=smoothstep(.45,.85,n2(vec2(q.x*2.3,q.y*.11)))*step(abs(vN_.y),.5);diffuseColor.rgb*=1.-.42*st;diffuseColor.rgb*=1.-.25*smoothstep(.985,1.,abs(fract(q.y/2.4)*2.-1.))-.3*smoothstep(1.6,.1,vW.y);if(vN_.y<-.5){diffuseColor.rgb*=vec3(.62,.70,.84);vec2 e_=abs(fract(vec2(vQ_.x*3.,vQ_.y)+vec2(0.,.0))*2.-1.);float r_=smoothstep(.80,.84,abs(fract(vQ_.x*3.+.5)*2.-1.));diffuseColor.rgb*=1.-.42*r_;diffuseColor.rgb*=1.-.55*smoothstep(.975,.99,e_.y);diffuseColor.rgb*=1.-.34*smoothstep(.45,.9,n2(vec2(vQ_.x*7.,vW.x*.35+vW.z*.35)))*smoothstep(.55,1.,e_.y)-.12*n2(vW.xz*.6);}`:`#include <color_fragment>
diffuseColor.rgb*=.80+.34*n2(vW.xz*1.7+vW.y*2.3)*.6+.2*n2(vec2((vW.x+vW.z)*6.,vW.y*.7));`)};return m};
const litWin=m=>{m.customProgramCacheKey=()=>'fac';m.onBeforeCompile=s=>{s.uniforms.uNight=ENV.night;s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n{vec3 g_=texture2D(map,vMapUv).rgb;float w_=smoothstep(.13,.05,dot(g_,vec3(.33)))*step(g_.r,g_.b*1.04);roughnessFactor=mix(roughnessFactor,.16,w_);}');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uNight;float h2(vec2 p){return fract(sin(dot(p,vec2(27.1,61.7)))*4375.5);}').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
if(uNight>.01){vec2 u=vMapUv*4.,c=floor(u),f=fract(u);float r=h2(c+floor(vViewPosition.zz*0.)),l=dot(texture2D(map,vMapUv).rgb,vec3(.33));float w=step(.18,f.x)*step(f.x,.82)*step(.28,f.y)*step(f.y,.80)*step(.52,r)*smoothstep(.10,.02,l);totalEmissiveRadiance+=mix(vec3(1.,.72,.36),vec3(.8,.92,1.),step(.8,r))*w*uNight*(.55+1.1*fract(r*13.7));}`)};return m};
export class Bag{ // triangles by material and by 260 m block, so that far blocks are culled
  constructor(){this.b={}}
  q(mat,s,a,b,c,d,n,uv,c0=1,c1=c0,tint=[1,1,1]){const k=mat+'|'+Math.floor(s/CH),t=this.b[k]||(this.b[k]={p:[],n:[],u:[],c:[]});
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],f=(uy*vz-uz*vy)*n[0]+(uz*vx-ux*vz)*n[1]+(ux*vy-uy*vx)*n[2]>0;
    const V=[a,b,c,d],[u0,v0,u1,v1]=uv,UV=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],S=[c0,c0,c1,c1];
    for(const i of f?[0,1,2,0,2,3]:[0,2,1,0,3,2]){t.p.push(...V[i]);t.n.push(...n);t.u.push(...UV[i]);t.c.push(S[i]*tint[0],S[i]*tint[1],S[i]*tint[2])}}
  // box in the road frame of o (from at()), w across, l along
  box(mat,s,o,y0,y1,w,l,tint,uv=[0,0,1,1],faces='tlrfb'){const L=[o.dz,0,-o.dx],F=[o.dx,0,o.dz],p=(a,y,b)=>[o.x+L[0]*a*w/2+F[0]*b*l/2,y,o.z+L[2]*a*w/2+F[2]*b*l/2],Z=[0,0,1,1];
    const side=(n,a,b)=>this.q(mat,s,p(a[0],y0,a[1]),p(b[0],y0,b[1]),p(b[0],y1,b[1]),p(a[0],y1,a[1]),n,uv,.75,1,tint);
    if(faces.includes('l'))side(L,[1,-1],[1,1]);if(faces.includes('r'))side(L.map(v=>-v),[-1,1],[-1,-1]);if(faces.includes('f'))side(F,[1,1],[-1,1]);if(faces.includes('b'))side(F.map(v=>-v),[-1,-1],[1,-1]);
    if(faces.includes('t'))this.q(mat,s,p(-1,y1,-1),p(1,y1,-1),p(1,y1,1),p(-1,y1,1),[0,1,0],uv,1,1,tint);if(faces.includes('u'))this.q(mat,s,p(-1,y0,-1),p(1,y0,-1),p(1,y0,1),p(-1,y0,1),[0,-1,0],uv,.8,.8,tint)}
  build(mats,scene){for(const k in this.b){const t=this.b[k],m=k.split('|')[0],g=new THREE.BufferGeometry();for(const[a,b,n]of[['position',t.p,3],['normal',t.n,3],['uv',t.u,2],['color',t.c,3]])g.setAttribute(a,new THREE.Float32BufferAttribute(b,n));const o=new THREE.Mesh(g,mats[m]);o.castShadow=m!='bg';o.receiveShadow=true;scene.add(o)}}
}
const sgn=i=>[(i%4)/4+.002,1-((i/4|0)+1)/16+.001,(i%4+1)/4-.002,1-(i/4|0)/16-.001];
const shp=i=>[(i%8)/8+.002,i<8?.504:.004,(i%8+1)/8-.002,i<8?.996:.496];
const pst=i=>[(i%8)/8,1-((i/8|0)+1)/4,(i%8+1)/8,1-(i/8|0)/4];
// paint colours seen on Dhaka fronts: cream, off-white, mint, salmon, pale blue, ochre, bare cement, pink
const TINT=[[1.42,1.32,1.08],[1.42,1.42,1.38],[1.05,1.30,1.12],[1.42,1.08,.92],[1.05,1.24,1.42],[1.45,1.20,.78],[1.12,1.10,1.05],[1.38,1.12,1.14],[1.45,1.38,1.20],[1.30,1.18,1.0]];
// grille of a balcony railing: thin bars, two rails, a little scroll in the middle
const railTex=()=>canvasTex(256,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#fff';g.strokeStyle='#fff';g.fillRect(0,2,w,9);g.fillRect(0,h-14,w,8);g.fillRect(0,30,w,4);for(let x=6;x<w;x+=16)g.fillRect(x,4,4.5,h-8);g.lineWidth=4;for(let x=32;x<w;x+=64){g.beginPath();g.arc(x,66,17,0,7);g.stroke();g.beginPath();g.arc(x,66,7,0,7);g.stroke()}},{repeat:true});
export function buildCity(scene){
  const BH=makeBhaban();
  const r=rng(2024),bag=new Bag(),pick=a=>a[r()*a.length|0],L=street.length;
  const lam=(map,o={})=>new THREE.MeshLambertMaterial({map,vertexColors:true,...o});
  clearProps();const mats={plain:worn(lam(null)),conc:worn(lam(null),1),shop:lam(P.shops()),sign:lam(P.signs()),post:lam(P.posters())};mats.shop.emissiveMap=mats.shop.map;mats.shop.emissive=new THREE.Color(.5,.46,.36);mats.sign.emissiveMap=mats.sign.map;mats.sign.emissive=new THREE.Color(0,0,0);mats.rail=lam(railTex(),{alphaTest:.4,side:THREE.DoubleSide,alphaToCoverage:true});
  for(let i=0;i<6;i++){const f=P.facade(i);mats['f'+i]=litWin(new THREE.MeshStandardMaterial({map:f,bumpMap:f,bumpScale:i==2?.4:2.2,vertexColors:true,roughness:i==2?.32:.9,metalness:i==2?.35:0}))}
  
  // ---- buildings
  const occ={1:[],[-1]:[]};
  function building(b){
    const n=b.p.length/2,pts=[];for(let i=0;i<n;i++)pts.push([b.p[i*2],b.p[i*2+1]]);
    let A=0;pts.forEach((p,i)=>{const q=pts[(i+1)%n];A+=p[0]*q[1]-q[0]*p[1]});if(A<0)pts.reverse();A=Math.abs(A/2);
    const st=b.l>=9&&r()<.45?2:b.l>8?pick([3,4,3]):b.l<3?pick([0,1,5]):pick([0,0,1,3,4,4,5]),t=pick(TINT),k=.74+r()*.34,tint=(st==1||st==5?[1.12,1.0+t[1]*.04,.94+t[2]*.05]:t).map(v=>v*k*[1.42,1.12,1,1.55,1.32,1.18][st]),G=3.7,H=G+Math.max(0,b.l-1)*3.1,s0=b.s,uo=r()*4|0,vo=r()*4|0,qr=rng((Math.abs(b.p[0]*131+b.p[1]*17)|0)+7),q2=qr();
    pts.forEach((p,i)=>{const q=pts[(i+1)%n],dx=q[0]-p[0],dz=q[1]-p[1],len=Math.hypot(dx,dz);if(len<.4)return;const N=[dz/len,0,-dx/len],mx=(p[0]+q[0])/2,mz=(p[1]+q[1])/2,rd=toRoad(mx,mz),o=at(rd.s,0),sd=rd.x>0?1:-1,face=-(N[0]*o.dz-N[2]*o.dx)*sd,front=face>.6&&Math.abs(rd.x)<36&&len>2.4;
      const pt=(a,y,off=0)=>[p[0]+dx*a+N[0]*off,y,p[1]+dz*a+N[2]*off],bays=Math.max(1,Math.round(len/3.2)),w=(a,b,y0,y1,m,uv,off,c0,c1,ti)=>bag.q(m,s0,pt(a,y0,off),pt(b,y0,off),pt(b,y1,off),pt(a,y1,off),N,m=='sign'||m=='shop'?[uv[2],uv[1],uv[0],uv[3]]:uv,c0,c1,ti);
      if(H>G)w(0,1,G,H,'f'+st,[uo/4,vo/4,(uo+bays)/4,(vo+b.l-1)/4],0,.8,1,tint);
      if(!front){if(H>G)w(0,1,H,H+(st==2?.5:.95),'plain',[0,0,1,1],0,.6,.6,tint);w(0,1,0,G,'f'+st,[uo/4,0,(uo+bays)/4,.25],0,.42,.8,tint);return}
      const u=Math.max(1,Math.round(len/3.6)),ids=[];for(let j=0;j<u;j++){const a=j/u,c=(j+1)/u;{const id=r()*16|0;ids.push(id);w(a,c,0,3.5,'shop',shp(id),.02,.62,1);const h=(id*7+j*5+(s0|0))%10;if(![1,4,7,10,13].includes(id)&&h<5){const q=pt((a+c)/2+(h-2)*.35/len,0,.45),t=toRoad(q[0],q[2]);post(t.s,t.x,{y:h==4?-.0+.62-.0:.2,pose:h==4?1:0,yaw:Math.atan2(o.dz*N[0]-o.dx*N[2],o.dx*N[0]+o.dz*N[2])+(h-2)*.2});if(h==4)bag.box('plain',s0,{...o,x:q[0]-N[0]*.02,z:q[2]-N[2]*.02},.2,.60,.36,.36,[.42,.3,.2])}}
        if(r()<.9){const h=.85+r()*.5,y=3.15+r()*.3,e=.03/len+r()*.01,off=.3+r()*.25,sg=r()*64|0;w(a+e,c-e,y,y+h,'sign',sgn(sg),off,.95,1);bag.q('plain',s0,pt(a+e,y),pt(c-e,y),pt(c-e,y,off),pt(a+e,y,off),[0,-1,0],[0,0,1,1],.2);bag.q('plain',s0,pt(a+e,y+h),pt(c-e,y+h),pt(c-e,y+h,off),pt(a+e,y+h,off),[0,1,0],[0,0,1,1],.4)}
        if(r()<.35){const z=1.3+r()*.8,ti=pick([[.16,.36,.55],[.62,.2,.16],[.55,.53,.48],[.2,.42,.28],[.75,.55,.15]]),y=3.05;for(const nn of[1,-1])bag.q('plain',s0,pt(a,y),pt(c,y),pt(c,y-.55,z),pt(a,y-.55,z),[0,nn,0],[0,0,1,1],nn>0?.9:.35,nn>0?.9:.35,ti)}
        for(let f=1;f<Math.min(b.l,5);f++)if(r()<(f==1?.5:.22)){const y=G+(f-1)*3.1+.1,h=.9+r()*1.1,e=r()*.12/u;w(a+e,c-e,y,y+h,'sign',sgn(r()*64|0),.18,1,1)}
        if(r()<.22&&H>7){const y=G+r()*2,h=1.6+r()*2.4,z=.9+r()*.5,sg=sgn(r()*64|0),ax=[-(-N[2]),0,-N[0]];for(const d of[1,-1])bag.q('sign',s0,pt(a,y,.15),pt(a,y,.15+z*1.6),pt(a,y+h*.42,.15+z*1.6),pt(a,y+h*.42,.15),[dx/len*d,0,dz/len*d],d>0?sg:[sg[2],sg[1],sg[0],sg[3]],1)}}
      // what stands out from the wall: columns, ledges, shades over the windows, balconies with washing, air conditioners
      const pb=(a,c,y0,y1,z0,z1,ti,hi=1)=>{w(a,c,y0,y1,'plain',[0,0,1,1],z1,.82*hi,hi,ti);for(const nn of[1,-1])bag.q('plain',s0,pt(a,nn>0?y1:y0,z0),pt(c,nn>0?y1:y0,z0),pt(c,nn>0?y1:y0,z1),pt(a,nn>0?y1:y0,z1),[0,nn,0],[0,0,1,1],nn>0?.9*hi:.5*hi,nn>0?.9*hi:.5*hi,ti);for(const[e,d]of[[a,-1],[c,1]])bag.q('plain',s0,pt(e,y0,z0),pt(e,y0,z1),pt(e,y1,z1),pt(e,y1,z0),[dx/len*d,0,dz/len*d],[0,0,1,1],.75*hi,.85*hi,ti)};
      const trim=q2<.4?tint.map(v=>v*.62):q2<.7?[1.0,.98,.92]:tint.map(v=>v*.5),wt=tint.map(v=>v*.55);
      // depth at street level: a step, pillars between the shops and the box the shutter rolls into; then what is put out
      {const ya=Math.atan2(o.dz*N[0]-o.dx*N[2],o.dx*N[0]+o.dz*N[2]),near=Math.abs(rd.x)<24,hang=(k,a,y=.22,off=0,sc=1)=>{const e=pt(a,0,off),t=toRoad(e[0],e[2]);BH.add(k,[t.s,t.x,y,ya,sc])},grey=[.50,.48,.44].map(v=>v*(.8+qr()*.35));
        for(let j=0;j<=u;j++){const c=Math.min(1-.13/len,Math.max(.13/len,j/u));pb(c-.13/len,c+.13/len,0,3.5,0,.17,trim,.62)}
        ids.forEach((id,j)=>{const a=j/u+.13/len,c=(j+1)/u-.13/len,shut=[1,4,7,10,13].includes(id),m=(a+c)/2,k=Math.min(1,len/u/3.2);pb(a,c,0,.36+(q2>.6?.12:0),0,shut?.18:.44,grey,.8);pb(a,c,3.02,3.32,0,.24,[.42,.44,.45],.7);if(!near)return;const v=qr();
          if(!shut){const what=[0,5,12,15].includes(id)?(v<.55?'pk1':v<.85?'pk0':0):[3,14].includes(id)?(v<.85?'kapor':0):0;if(what)hang(what,m,.22,0,[k,1,1]);const g=qr();const out=[5,8].includes(id)?'stools':[6,8,0,12].includes(id)&&g<.4?'jars':'cartons';if(g<.68)hang(out,m+(qr()-.5)*.8/len,.22,.42)}else if(v<.2)hang('cartons',m,.22,.12)});
        if(near&&len>5){if(qr()<.75)hang('meters',qr()<.5?.4/len+.12/len:1-.75/len,.35,.17,.8);const e=Math.round(qr()*bays)/bays;if(b.l>3)hang('nol',Math.min(1-.5/len,Math.max(.45/len,e)),G,0,[1,Math.min(1,(H-G)/9.3),1])}
        if(H>G&&Math.abs(rd.x)<34){if(qr()<.8)hang('tank',.2+qr()*.6,H,-1.7,.9+qr()*.35);if(qr()<.55)hang('dori',.5,H,-1.1);if(qr()<.6)hang('tob'+(qr()*2|0),.2+qr()*.6,H+.93,.02,1.2);if(qr()<.4)hang('dish',.15+qr()*.7,H+.9,.0,.9+qr()*.4);if(b.l>4&&b.l<12&&qr()<.10)hang('mast',.5,H,-3)}}
      if(st!=2){const bw=len/bays;
        if(st!=5&&q2>.25)for(let j=0;j<=bays;j+=q2>.6?1:2){const c=Math.min(1-.2/len,Math.max(.2/len,j/bays));pb(c-.19/len,c+.19/len,G,H,0,.17,trim,.62)}
        for(let f=1;f<b.l;f++){const y=G+(f-1)*3.1;pb(0,1,y-.06,y+.12,0,.24,trim,.62);
          for(let j=0;j<bays;j++){const m=(j+.5)/bays,hh=(j*7+uo+(q2*9|0))%3;
            if(st!=5&&hh)pb(m-Math.min(1.0,bw*.36)/len,m+Math.min(1.0,bw*.36)/len,y+2.42,y+2.50,0,.52,wt,.85);
            if((st==4||st==0||st==1)&&!hh&&f>1){const a=(j+.08)/bays,c=(j+.92)/bays,z=1.15;pb(a,c,y-.04,y+.10,0,z,trim,.62);
              if(qr()<.34&&Math.abs(rd.x)<24&&f<6){const e=pt(m,0,z-.05),t=toRoad(e[0],e[2]);BH.add('tob'+(qr()*2|0),[t.s,t.x,y+(q2<.45?.98:.1),Math.atan2(o.dz*N[0]-o.dx*N[2],o.dx*N[0]+o.dz*N[2]),1])}if(q2<.45)pb(a,c,y+.1,y+.98,z-.09,z,trim,.7);else{const n=(c-a)*len/1.9,rc=q2<.75?[.10,.10,.11]:[.55,.56,.55];w(a,c,y+.1,y+1.02,'rail',[0,0,n,1],z,1,1,rc);for(const e of[a,c])bag.q('rail',s0,pt(e,y+.1),pt(e,y+.1,z),pt(e,y+1.02,z),pt(e,y+1.02),[dx/len,0,dz/len],[0,0,.6,1],1,1,rc)}
              if(qr()<.55){let e=a+.15/len;while(e<c-.7/len){const g=(.32+qr()*.5)/len,h=.45+qr()*.55,cl=[[.75,.16,.14],[.85,.82,.74],[.14,.26,.5],[.78,.55,.12],[.18,.42,.26],[.62,.24,.42],[.3,.5,.62]][qr()*7|0];for(const d of[1,-1])bag.q('plain',s0,pt(e,y+1.85-h,z-.12),pt(e+g,y+1.88-h,z-.12),pt(e+g,y+1.86,z-.12),pt(e,y+1.85,z-.12),N.map(v=>v*d),[0,0,1,1],.8,1,cl);e+=g+(qr()<.3?.5:.06)/len}}}
            else if(st!=5&&qr()<.24){const e=m+(qr()<.5?-1:1)*bw*.36/len,o=.42/len;pb(e-o,e+o,y+.35,y+.93,.04,.36,[.95,.94,.9],.9);w(e-o*.15,e+o*.75,y+.41,y+.87,'plain',[0,0,1,1],.365,.2,.2,[.6,.6,.6])}}}}
      if(H>G)pb(0,1,H-.05,H+(st==2?.5:.95),0,.12,st==2?[.4,.46,.5]:trim,.7);
      if(b.l>5&&b.l<12&&r()<.3&&len>7){const y=H+.6,h=3.4,a=.1,c=.9;w(a,c,y,y+h,'sign',sgn(r()*64|0),-.4,1,1);for(let i=0;i<4;i++){const e=lerp(a,c,i/3);w(e-.06/len,e+.06/len,H,y+h,'plain',[0,0,1,1],-.5,.2,.2)}}
    });
    const tri=THREE.ShapeUtils.triangulateShape(pts.map(p=>new THREE.Vector2(...p)),[]);for(const[a,c,d]of tri){const v=i=>[pts[i][0],H,pts[i][1]];bag.q('plain',s0,v(a),v(c),v(d),v(d),[0,1,0],[0,0,1,1],.42)}
    const qr0=(Math.abs(b.p[0]*7.3)|0)%10/10,cx=pts.reduce((a,p)=>a+p[0],0)/n,cz=pts.reduce((a,p)=>a+p[1],0)/n,o={...at(b.s,0),x:cx,z:cz};if(A>60&&n<9){bag.box('plain',s0,o,H,H+2.5,3,3.4,tint.map(v=>v*.72));const o2={...o,x:cx+2.6,z:cz+1};{const t=toRoad(o2.x,o2.z);if(Math.abs(t.x)<90)BH.add('tank',[t.s,t.x,H,qr0*6,.95+qr0*.3])}
      if(b.l<8&&r()<.5)pts.forEach((p,i)=>{if(i%2==0){const e={...o,x:lerp(p[0],cx,.06),z:lerp(p[1],cz,.06)};bag.box('plain',s0,e,H,H+1,.35,.35,[.5,.49,.46]);for(let k=0;k<3;k++)bag.box('plain',s0,{...e,x:e.x+k*.1-.1},H+1,H+1.9+r()*.4,.03,.03,[.35,.16,.08])}})}
  }
  for(const p of places())occ[p.sd].push([p.s-p.half,p.s+p.half]);
  for(const b of street.buildings){{const q=toRoad(b.p[0],b.p[1]);if(cleared(b.s,q.x,4)||cleared(q.s,q.x,4))continue}building(b);if(b.d<23){let a=1e9,c=-1e9,x=0;for(let i=0;i<b.p.length;i+=2){const q=toRoad(b.p[i],b.p[i+1]);a=Math.min(a,q.s);c=Math.max(c,q.s);x+=q.x}occ[x>0?1:-1].push([a,c])}}
  // ---- where the map has no building on the street: walls, trees and some infill
  const walls=[],trees=[],J=street.junctions,lane=(s,sd,w=5)=>J.some(j=>j[1]==sd&&Math.abs(j[0]-s)<w);
  for(const sd of[1,-1]){const o=occ[sd].sort((a,b)=>a[0]-b[0]);let c=-60;const spans=[];for(const[a,b]of[...o,[L+90,L+90]]){if(a-c>7)spans.push([c+1,a-1]);c=Math.max(c,b)}
    for(const[a,b]of spans)for(let s=a;s<b-4;){if(lane(s+3,sd,6)){s+=8;continue}const w=Math.min(b-s,9+r()*13);if(w<5)break;
      if(r()<.62&&w>7){const p=[],d=FRONT+.4+r()*2.5,dp=11+r()*8;for(const[q,x]of[[s,d],[s+w-.8,d],[s+w-.8,d+dp],[s,d+dp]]){const e=at(q,x*sd);p.push(e.x,e.z)}building({p,l:pick([2,4,5,6,6,7,8,10]),d,s:s+w/2})}
      else{const e=at(s+w/2,sd*(FRONT+.2));walls.push([s,w,sd]);bag.box('plain',s,e,0,2.3,.25,w,pick([[.72,.64,.5],[.6,.6,.57],[.62,.36,.27]]));const f=at(s+w/2,sd*(FRONT+.05));for(let q=1;q<w-1.4;q+=1.05+r()*.4)if(r()<.22){const g=at(s+q,sd*(FRONT+.05)),n=[-g.dz*sd,0,g.dx*sd],h=.35+r()*.4,k=(t,y)=>[g.x+g.dx*t,y,g.z+g.dz*t];bag.q('post',s,k(-sd*.45,h),k(sd*.45,h),k(sd*.45,h+1.35),k(-sd*.45,h+1.35),n,pst(r()*32|0),.85)}
        for(let q=2;q<w;q+=7+r()*4)trees.push([s+q,sd*(FRONT+3+r()*5),.8+r()*.6])}
      s+=w}}
  for(let s=-300;s<L+400;s+=26)for(const sd of[1,-1])if(r()<.9){const d=95+r()*130;if(cleared(s,sd*d,16)||cleared(s+12,sd*d,16)){r();continue}const h=12+r()*r()*48,e=at(s+r()*12,sd*d);bag.box('f'+pick([3,4,0,2]),s,e,0,h,14+r()*16,14+r()*12,[.75,.75,.75],[0,0,1.25,Math.round(h/3.1)/4],'lrfb')}
  // ---- footpath, kerbs, median
  const strip=(s0,s1,x0,x1,y,mat,ti,uvf)=>{const a=at(s0,x0),b=at(s0,x1),c=at(s1,x1),d=at(s1,x0);bag.q(mat,s0,[a.x,y,a.z],[b.x,y,b.z],[c.x,y,c.z],[d.x,y,d.z],[0,1,0],uvf||[0,0,1,1],1,1,ti)};
  const wall=(s0,s1,x,y0,y1,nx,ti)=>{const a=at(s0,x),b=at(s1,x);bag.q('kerb',s0,[a.x,y0,a.z],[b.x,y0,b.z],[b.x,y1,b.z],[a.x,y1,a.z],[a.dz*nx,0,-a.dx*nx],[0,0,1,1],.8,1,ti)};mats.kerb=earth(lam(null),'kerb');mats.soil=earth(lam(null),'soil');
  const rk=rng(733);let pn=0;for(let s=-80;s<L+120;s+=1.2,pn++){const bw=pn%2?[.70,.68,.61]:[.075,.07,.064],dirt=.75+r()*.3,c=bw.map(v=>v*dirt);
    for(const sd of[1,-1])if(!lane(s,sd)){// each block sits a little differently; some have been knocked down, some never saw paint
      const u=rk(),bare=Math.sin(s*.021+sd*2)+Math.sin(s*.057)>.75,h=u<.045?.10+rk()*.05:.228+rk()*.040,x=sd*(KERB+(rk()-.5)*.055+(u<.045?.03:0)),X=sd*(KERB+.24),k=bare||u<.10?[.36,.345,.31].map(v=>v*(.8+rk()*.35)):c;wall(s,s+1.2,x,0,h,-sd,k);strip(s,s+1.2,x,X,h,'kerb',k);if(h<.2)wall(s,s+1.2,X,h,.22,-sd,[.30,.26,.20]);
      const e=at(s,x),f=at(s,X);for(const n of[1,-1])bag.q('kerb',s,[e.x,0,e.z],[f.x,0,f.z],[f.x,h,f.z],[e.x,h,e.z],[e.dx*n,0,e.dz*n],[0,0,1,1],.6,.8,k.map(v=>v*.7))}
    if(!gapAt(s)){for(const sd of[1,-1]){wall(s,s+1.2,sd*1.3,0,.38,sd,c);strip(s,s+1.2,sd*1.3,sd*1.05,.38,'kerb',c)}strip(s,s+1.2,-1.05,1.05,.34,'soil',[.4,.36,.3].map(v=>v*(.85+r()*.3)))}}
  for(let s=-80;s<L+120;s+=4)for(const sd of[1,-1])if(!lane(s+2,sd,6))strip(s,s+4,sd*(KERB+.22),sd*(FRONT+1.2),.22,'path',[1,1,1],[0,s/4,1.2,s/4+1]);
  mats.path=earth(lam(T('interlocking_concrete_pavers_d',1)),'path');
  // median railing
  for(let s=-60;s<L+90;s+=2.4)if(!gapAt(s)&&!gapAt(s+2.4)&&r()<.93){for(const h of[.75,1.15])strip2(s,h);bag.box('plain',s,at(s,0),.34,1.25,.05,.05,[.5,.13,.1])}
  function strip2(s,h){const a=at(s,0),b=at(s+2.4,0);for(const n of[1,-1])bag.q('plain',s,[a.x,h,a.z],[b.x,h,b.z],[b.x,h+.06,b.z],[a.x,h+.06,a.z],[a.dz*n,0,-a.dx*n],[0,0,1,1],1,1,[.55,.15,.11])}
  // ---- metro line overhead
  const CON=[.86,.85,.82],stations=[[-30,150],[720,900],[2120,2300]];
  for(let s=-120;s<L+200;s+=8){const st=stations.some(q=>s>=q[0]&&s<q[1]);const m=at(s+4,0);bag.box('conc',s,m,12.6,14.1,5,8.05,CON,undefined,'lru');bag.box('conc',s,m,14,14.3,9.4,8.05,CON,undefined,'tlru');for(const x of[4.6,-4.6])bag.box('conc',s,at(s+4,x),14.3,15.4,.2,8.05,[.95,.94,.9],undefined,'tlr');
    if(st){bag.box('conc',s,m,9.2,9.7,21,8.05,CON,undefined,'tlru');for(const x of[10.4,-10.4]){const o=at(s+4,x);bag.box('conc',s,o,9.7,11.3,.2,8.05,[.6,.62,.62],undefined,'lr');bag.box('f2',s,o,11.3,18,.15,8.05,[.9,1,1],[0,0,.6,.5],'lr')}bag.box('conc',s,m,18,18.6,23,8.05,[.42,.5,.55],undefined,'tlru')}}
  const pillars=[];for(let s=-100;s<L+180;s+=30){let q=s;if(gapAt(q))q+=14;pillars.push(q);solids.push({s:q,x:0,r:1.15});const o=at(q,0);bag.box('conc',q,o,0,11,1.9,2.2,CON,undefined,'lrfb');bag.box('conc',q,o,11,12.7,6,2.3,CON,undefined,'lrfbu');
    for(const[n,ax]of[[1,0],[-1,0]])for(let k=0;k<3;k++)if(r()<.8){const h=1+r()*.9+(k%2)*1.1,x=(k-1)*.55,z=n*1.12,c=(a,y)=>[o.x+o.dz*(x+a)+o.dx*z,y,o.z-o.dx*(x+a)+o.dz*z];painted(pillars.length-1)||bag.q('post',q,c(-.36*n,h),c(.36*n,h),c(.36*n,h+1.1),c(-.36*n,h+1.1),[o.dx*n,0,o.dz*n],pst(r()*32|0),.9)}
    for(const n of[1,-1])for(let k=0;k<3;k++)if(r()<.85){const h=1+r()*1.6,z=(k-1)*.66,x=n*.965,c=(a,y)=>[o.x+o.dz*x+o.dx*(z+a),y,o.z-o.dx*x+o.dz*(z+a)];painted(pillars.length-1)||bag.q('post',q,c(.34*n,h),c(-.34*n,h),c(-.34*n,h+1.05),c(.34*n,h+1.05),[o.dz*n,0,-o.dx*n],pst(r()*32|0),.9)}}
  // ---- poles and wires
  const W=[],line=(a,b,sag,n=9)=>{let p=a;for(let i=1;i<=n;i++){const t=i/n,q=[lerp(a[0],b[0],t),lerp(a[1],b[1],t)-sag*4*t*(1-t),lerp(a[2],b[2],t)];W.push(...p,...q);p=q}};
  const fat=(s,a,b,sag,w)=>{let p=a;for(let i=1;i<=8;i++){const t=i/8,q=[lerp(a[0],b[0],t),lerp(a[1],b[1],t)-sag*4*t*(1-t),lerp(a[2],b[2],t)];for(const n of[[0,1,0],[0,-1,0]])bag.q('wire',s,[p[0]-w,p[1],p[2]],[p[0]+w,p[1],p[2]],[q[0]+w,q[1],q[2]],[q[0]-w,q[1],q[2]],n,[0,0,1,1]);bag.q('wire',s,p,q,[q[0],q[1]+w*2,q[2]],[p[0],p[1]+w*2,p[2]],[p[2]-q[2]||1,0,q[0]-p[0]],[0,0,1,1]);p=q}};
  mats.wire=new THREE.MeshBasicMaterial({color:0x14120f,side:THREE.DoubleSide});
  for(const sd of[1,-1]){let prev=null;for(let s=-60;s<L+90;s+=27+r()*5){if(lane(s,sd,6))s+=9;solids.push({s,x:sd*(KERB+.75),r:.2});const o=at(s,sd*(KERB+.75)),tf=r()<.2&&!lane(s-2.3,sd,6);poles.push([s,sd*(KERB+.75),tf]);if(tf)solids.push({s:s-2.3,x:sd*(KERB+.75),r:.2});
      const P0=(x,y)=>{const e=at(s,sd*(KERB+.75)+x);return[e.x,y,e.z]};const cur=[...[-.88,0,.88].map(x=>P0(x,10.15)),...[0,1,2,3,4].map(i=>P0(-sd*.24,.2+POLE.lt(i))),...[0,1,2].map(i=>P0(-sd*.15,.2+POLE.cab(i)))];
      if(prev){cur.forEach((c,i)=>line(prev[i],c,i<8?.4+r()*.25:.6+r()*.7));for(let k=0;k<5;k++)line(prev[8+k%3],cur[8+(k+1)%3],.5+r()*1.1);fat(s,prev[8],cur[8],.7+r()*.5,.05);fat(s,prev[9],cur[9],.8+r()*.5,.075);fat(s,prev[10],cur[10],.5+r()*.6,.035)}
      for(let k=0;k<4;k++){const e=at(s+(r()-.5)*16,sd*(FRONT+.3));line(cur[k<2?3+k:8+k%3],[e.x,5+r()*5,e.z],.5+r()*.6)}
      if(r()<.3){const e=at(s+4,-sd*(KERB+.8));line(cur[5],[e.x,8,e.z],1.4,12)}prev=cur}}
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(W,3));const lines=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x1a1713}));lines.frustumCulled=false;scene.add(lines);
  // ---- stalls, lamps, flower beds, foot bridges
  const stalls=[];for(const sd of[1,-1])for(let s=20;s<L;s+=10+r()*17){if(lane(s,sd,7))continue;stalls.push([s,sd*(KERB+1.9+r()*.8)])}makeStalls(scene,stalls);
  const lp=[];for(let s=6;s<L+60;s+=32)for(const sd of[1,-1]){const q=s+(sd>0?0:16);if(!lane(q,sd,4))lp.push([q,sd*(KERB+.45)])}makeLamps(scene,lp);
  const bd=[],ms=[];for(let s=-60;s<L+90;s+=4.1)if(!gapAt(s-2)&&!gapAt(s+2)&&!pillars.some(q=>Math.abs(q-s)<3.4)&&!(ms.push(s),0)&&Math.sin(s*.011)+Math.sin(s*.037)>-.45)bd.push([s,0,.3,r()<.5?0:Math.PI,[1,.8+r()*.5,1]]);plant(scene,{mast:ms.filter((_,i)=>i%7!=3).map(s=>{const k=.55+rk()*.30;return[s+1.4+rk()*.7,.02+rk()*.2,.3,rk()*6.3,[k*(1.0+rk()*.4),k,k*(1.0+rk()*.4)]]})});{const e=[];bd.forEach(b=>e[e.length+((e.length+Math.floor(b[0]/110))&1)]=b);makeBeds(scene,e)}/* one of the two shapes to a block: half the draw calls */{const q=rng(6),tf=[];for(let s=-60;s<L+90;s+=.8)if(!gapAt(s)&&q()<.55)tf.push([s,(q()-.5)*1.9,.32,q()*6.3,[.45+q()*.6,.3+q()*.6,.45+q()*.6]]);for(let s=-60;s<L+90;s+=2.2)for(const sd of[1,-1])if(q()<.3&&!lane(s,sd))tf.push([s,sd*(q()<.5?KERB+.24:FRONT-.1),.2,q()*6.3,[.3+q()*.35,.22+q()*.35,.3+q()*.35]]);tufts(scene,tf,'grass',60)}
  overbridge(scene,185,[['ফুটওভার ব্রিজ ব্যবহার করুন','#0b5a3a','#fff'],['নিচ দিয়া গেলে জরিমানা (কেউ দেয় না)','#a3161b','#ffe06a'],['মেট্রো আসছে, জ্যাম যায় নাই','#123a7a','#fff'],['ফার্মগেট','#f0c21c','#7a1216']]);overbridge(scene,1010,[['কাওরান বাজার','#f0c21c','#7a1216'],['হাত ধরে রাস্তা পার হউন','#0b5a3a','#fff'],['ফুটওভার ব্রিজ • হকারমুক্ত এলাকা','#a3161b','#fff'],['পকেট সাবধান','#123a7a','#ffe06a']]);
  bag.build(mats,scene);BH.done(scene,worn(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));
  roadMesh(scene);
  for(let s=30;s<L;s+=34+r()*50)for(const sd of[1,-1])if(r()<.5&&!lane(s,sd,7))trees.push([s,sd*(KERB+3.1),.75+r()*.35]);{const by={koroi:[],mahogany:[],mango:[],gul:[]},qg=rng(515);for(let s=48;s<L;s+=26+qg()*30)for(const sd of[1,-1]){const x=sd*(KERB+2.9);if(qg()<.18||lane(s,sd,7)||cleared(s,x,3)||trees.some(t=>Math.abs(t[0]-s)<7&&t[1]*sd>0)||poles.some(p=>Math.abs(p[0]-s)<1.4&&p[1]*sd>0))continue;const n=qg()<.5?'gul':qg()<.5?'mango':'mahogany',k=n=='gul'?.85+qg()*.3:.72+qg()*.25;by[n].push([s,x,.1,qg()*6.3,k]);solids.push({s,x,r:.28*k,tree:1})}for(let i=trees.length-1;i>=0;i--)if(i%3==0){const[s,x,k]=trees.splice(i,1)[0],n=Math.abs(x)<FRONT?'mahogany':['mango','koroi','mahogany'][i/3%3|0];by[n].push([s,x,-.1,r()*6.3,k*(n=='koroi'?.8:.85)]);if(Math.abs(x)<FRONT-.4)solids.push({s,x,r:.25*k,tree:1})}plant(scene,by);deyal(scene,walls);{const q=rng(9),l=[];for(let s=26;s<L-16;s+=3.4+q()*6)for(const sd of[1,-1]){const x=sd*(FRONT-.5);if(q()<.42||lane(s,sd,6)||walls.some(w=>w[2]==sd&&s>w[0]-1.5&&s<w[0]+w[1]+1.5)||stalls.some(t=>t.x*sd>0&&Math.abs(t.s-s)<2.2)||places().some(p=>p.sd==sd&&Math.abs(p.s-s)<p.half+3))continue;l.push([s,x,.21])}maal(scene,l)}trunks(scene,by);para(scene,{trees:Object.values(by).flat(),y:()=>.2,ok:(s,x)=>!lane(s,Math.sign(x),4)&&!stalls.some(t=>t.x*x>0&&Math.abs(t.s-s)<1.8)})}for(const p of places()){const o=(ds,x,k)=>trees.push([p.s+ds,p.sd*x,k]);for(let k=-p.half+3;k<p.half;k+=9)if(Math.abs(k)>7&&p.id!='cinema')o(k,FRONT+3,.75+r()*.3);if(p.half>40)for(let i=0;i<34;i++)o((r()-.5)*p.half*2,p.d+42+r()*24,1.2+r()*.8)}
  furnish(scene,{lane});dirt(scene,{lane});plantTrees(scene,trees);const marks=buildPlaces(scene);
  // ---- the metro train
  const train=new THREE.Group();for(let i=0;i<6;i++){const c=new THREE.Group();const add=(w,h,l,y,col)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),new THREE.MeshStandardMaterial({color:col,roughness:.35,metalness:.3}));m.position.y=y;c.add(m)};add(2.8,3.1,19.4,16.6,0xc9cdcf);add(2.84,.9,18.6,17.1,0x14181b);add(2.86,.35,19.4,15.6,0x0b6b3f);train.add(c)}scene.add(train);
  decorate(scene,lane);paintPiers(scene,pillars);return{pillars,lane,train,mats,marks};
}

// relief: the sight line is followed down into the stones of the tar for the last few centimetres, close to the eye only
const POM=`{float z=vViewPosition.z;if(z<9.&&abs(p.x)<11.5){vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),n=normalize(vNormal),r1=cross(dy,n),r2=cross(n,dx);float dt=dot(dx,r1);vec2 ux=dFdx(vR),uy=dFdy(vR);vec3 V=normalize(vViewPosition),gu=(ux.x*r1+uy.x*r2)/dt,gv=(ux.y*r1+uy.y*r2)/dt;float vz=max(dot(V,n),.12)*(gl_FrontFacing?1.:-1.);vz=max(abs(vz),.12);vec2 st=-vec2(dot(V,gu),dot(V,gv))/vz*.030*(1.-smoothstep(4.,9.,z))/5.;float d=0.,h=1.,hp=1.;vec2 q=p;mat2 rm_=mat2(.8,.6,-.6,.8);vec2 gx=rm_*ux*.43,gy=rm_*uy*.43;for(int i=0;i<5;i++){hp=h;h=1.-smoothstep(.02,.22,textureGrad(uA,rm_*q*.43,gx,gy).g);if(d>=h)break;q+=st;d+=1./5.;}p=q;}}`;
export function roadMesh(scene){
  // ---- road
  const nt={value:P.noiseTex()},pos=[],aR=[],idx=[],X=CITY?[-60,-18,-KERB,-8,-4.5,-1.2,1.2,4.5,8,KERB,18,60]:TRACK?[-6.65,-5,-KERB,-2.2,-1.1,0,1.1,2.2,KERB,5,6.65]:HILLY?[-6.65,-KERB,-2,0,2,KERB,6.65]:[-9,-KERB,-2,0,2,KERB,9];let row=0;for(let s=-240;s<=street.length+320;s+=HILLY?4:8,row++){for(const x of X){const o=at(s,x);pos.push(o.x,Math.abs(x)>17?.05:0,o.z);aR.push(x,s)}if(row)for(let i=0;i<X.length-1;i++){const a=(row-1)*X.length+i,b=a+X.length;idx.push(a,b,a+1,a+1,b,b+1)}}
  const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));rg.setAttribute('normal',new THREE.Float32BufferAttribute(pos.map((_,i)=>i%3==1?1:0),3));rg.setAttribute('aR',new THREE.Float32BufferAttribute(aR,2));rg.setIndex(idx);
  const rm=new THREE.MeshStandardMaterial({roughness:.9,side:THREE.DoubleSide});rm.customProgramCacheKey=()=>'road'+CITY+HILLY+TRACK;rm.onBeforeCompile=s=>{s.uniforms.uN=nt;s.uniforms.uG={value:GT.value};s.uniforms.uRain=RAIN;s.uniforms.uTm=ENV.t;s.uniforms.uMir=ENV.mir;s.uniforms.uLp=ENV.lp;s.uniforms.uLc=ENV.lc;s.uniforms.uFg=ENV.fog;s.uniforms.uA={value:T(TRACK?'laterite_d':'worn_asphalt_d',1)};s.uniforms.uB={value:T(TRACK?'laterite_n':'worn_asphalt_n')};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aR;varying vec2 vR;').replace('#include <begin_vertex>','#include <begin_vertex>\nvR=aR;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uN,uA,uB,uG;varying vec2 vR;uniform float uRain,uFg,uTm,uMir;uniform vec4 uLp[8];uniform vec3 uLc[8];float wet;const bool CITY='+CITY+',HILLY='+HILLY+';float hh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4758.5);}').replace('#include <color_fragment>',`
vec2 p=vR;${FINE?POM:''}float ax=abs(p.x);vec3 a=texture2D(uN,p*.21).rgb,b=texture2D(uN,p*vec2(.031,.027)).rgb,c=texture2D(uN,p*.009).rgb;
vec3 tar=texture2D(uA,p*.19).rgb*(CITY?mix(.76,.94,b.g*.6+c.g*.5):mix(.55,1.05,b.g*.6+c.g*.5));tar=mix(tar,texture2D(uA,p.yx*.071+.3).rgb,.35);tar=mix(vec3(dot(tar,vec3(.33))),tar,CITY?.22:.45)*1.25+vec3(.028,.027,.025);
vec2 pc=floor(p/vec2(3.7,9.));float pr=hh(pc);vec2 pf=fract(p/vec2(3.7,9.))+(b.rg-.5)*.12;float pm=step(.76,pr)*step(.12,pf.x)*step(pf.x,.88)*step(.1,pf.y)*step(pf.y,.75);tar=mix(tar,tar*(pr>.88?.48:1.5),pm*.75);
float w1=p.x/2.9+(b.r-.5)*1.3+(a.g-.5)*.09,w2=p.y/7.3+(b.b-.5)*1.6+(a.r-.5)*.07;float ck=max(1.-smoothstep(.0,.0075,abs(fract(w1)-.5)),(1.-smoothstep(.0,.0032,abs(fract(w2)-.5)))*.8);tar*=1.-.42*ck*smoothstep(.46,.6,c.b);float sl=1.-smoothstep(.012,.02,abs(fract(p.x/4.1+(b.g-.5)*.8+.3)-.5));tar=mix(tar,vec3(.022),sl*.6*step(.62,c.g));
float ln=0.;if(CITY)for(int i=1;i<3;i++){float L0=1.2+3.4*float(i);ln=max(ln,step(abs(ax-L0),.07)*step(fract(p.y/9.),.38));}if(CITY)ln=max(ln,step(abs(ax-1.62),.05));ln*=smoothstep(.34,.62,a.g*.6+b.b*.6);tar=mix(tar,vec3(.52,.50,.44),ln*.75);
if(!CITY){ln=step(ax,.07)*step(fract(p.y/9.),.5);ln=max(ln,HILLY?step(abs(ax-4.25),.045)*step(.42,b.b):step(abs(ax-4.75),.05));if(!HILLY){float keep=smoothstep(.56,.70,c.r*.45+b.b*.35+.25*sin(p.y*.0137+1.)*.5+.12);ln*=keep*smoothstep(.40,.66,a.g*.55+b.r*.55);}tar=mix(tar,vec3(.6,.58,.52),ln*(HILLY?.8:.62));}
{// new chippings, square cuts filled in, oil and old skids
vec2 rp=mat2(.8,.6,-.6,.8)*p;vec3 g1=texture2D(uA,rp*.43).rgb,g3=texture2D(uA,rp.yx*.97+.2).rgb;float chip=smoothstep(0.030,0.055,g1.g*.5+g3.g*.5);
if(!CITY){float sec=smoothstep(-.15,.15,sin(p.y*.0061+.6)+.35*sin(p.y*.021));vec3 nw=mix(vec3(.030,.029,.029),vec3(.135,.130,.122),chip)*(.8+.45*b.g);nw=mix(nw,vec3(.050,.048,.047),exp(-pow((ax-1.0)/.34,2.))*.55+exp(-pow((ax-3.2)/.40,2.))*.6);tar=mix(tar*(.72+.5*chip),nw,sec*(HILLY?.35:.86));float gr=smoothstep(4.1,5.2,ax+(b.g-.5)*1.4)*(1.-smoothstep(5.3,5.9,ax));tar=mix(tar,vec3(.24,.215,.18)*(.35+1.2*chip),gr*smoothstep(.35,.6,chip)*.7);}
else tar*=.84+.32*chip;
float cy=p.y/23.,ci=floor(cy),h1=hh(vec2(ci,3.)),h2=hh(vec2(ci,7.)),yy=(fract(cy)-.5)*23.+(h1-.5)*12.;float cut=step(h2,.42)*step(abs(yy+(a.r-.5)*.12),.28+h1*.35)*step(abs(p.x-(h1-.5)*float(CITY?14:4)),1.6+h2*5.);tar=mix(tar,vec3(.040,.039,.038)*(.7+.7*chip),cut*.85);tar=mix(tar,tar*.45,cut*0.+step(h2,.42)*smoothstep(.05,.0,abs(abs(yy)-.30-h1*.35))*step(abs(p.x-(h1-.5)*float(CITY?14:4)),1.6+h2*5.)*.8);
vec2 op=vec2(mod(ax-.6,3.3)-1.65,mod(p.y+hh(vec2(floor(ax/3.3),floor(p.y/6.1)))*4.,6.1)-3.);float oh=hh(floor(vec2(ax/3.3,p.y/6.1))+5.);tar*=1.-.55*step(.62,oh)*smoothstep(.20+.35*oh,.0,length(op)+(a.g-.5)*.22);
float sk=step(.82,hh(vec2(floor(p.y/31.),floor(p.x/3.4))))*smoothstep(.10,.03,abs(mod(p.x+.06*sin(p.y*.2),1.7)-.85))*smoothstep(1.,.3,abs(fract(p.y/31.)-.5)*2.6);tar*=1.-.45*sk*(.4+a.r);}
float dust=CITY?smoothstep(9.0,11.3,ax+(b.g-.5)*2.2+(a.g-.5)*.8)*.95+smoothstep(2.7,1.3,ax+(b.r-.5))*.80+.20*smoothstep(.42,.66,texture2D(uN,p*vec2(.33,.012)+.2).g*.65+a.b*.35):HILLY?smoothstep(3.7,5.0,ax+(b.g-.5)*1.7)*1.4+smoothstep(.55,.85,texture2D(uN,p*vec2(.11,.019)).r*.65+c.g*.45)*.42:smoothstep(4.3,5.9,ax+(b.g-.5)*1.6)*1.35;vec3 du=mix(vec3(.17,.14,.105),vec3(.27,.225,.17),a.g);if(HILLY){du=mix(vec3(.150,.086,.052),vec3(.275,.172,.108),a.r*.5+a.g*.6);vec3 hg=texture2D(uG,p*.44).rgb;du=mix(du,mix(vec3(.050,.058,.020),vec3(.165,.138,.066),a.b)*(.2+1.4*hg.r)*1.35,smoothstep(5.2,6.5,ax+(b.g-.5)*2.6+(a.r-.5)*2.0)*.85);}vec3 gd=texture2D(uG,p*.47).rgb;du*=.35+1.3*gd.g;if(!CITY&&!HILLY){du*=vec3(.86,.80,.70);float gk=smoothstep(6.1,7.6,ax+(b.g-.5)*2.4+(a.r-.5)*1.1);du=mix(du,mix(vec3(.060,.082,.022),vec3(.155,.150,.060),b.b)*(.30+1.4*gd.r),gk*.92);dust=max(dust,smoothstep(5.2,5.7,ax+(a.g-.5)*.5)*1.4);}tar=mix(tar,du,clamp(dust*.75+.12*b.b,0.,1.));
tar*=1.-.28*exp(-pow((mod(ax-1.2,3.4)-1.7)/.55,2.));
if(CITY){// mud carried off the building sites, dried pale brown where wheels and rain left it, and worn crossings
vec3 m1=texture2D(uN,p*vec2(.24,.017)+.4).rgb,m2=texture2D(uN,p*.29+.1).rgb;float mp=smoothstep(.50,.68,m1.g*.5+m1.r*.2+m2.b*.3+.05*smoothstep(5.,11.,ax));tar=mix(tar,mix(vec3(.150,.112,.074),vec3(.245,.195,.138),m2.g)*(.45+1.05*gd.g),mp*.40);
// crazed tar: a net of fine cracks in the tired stretches; at the gutter the edge has broken away to sand and grit
float cz=(1.-smoothstep(.0,.030,abs(texture2D(uN,p*.37).g-.5)))+(1.-smoothstep(.0,.034,abs(texture2D(uN,p.yx*.31+.2).r-.5)));tar*=1.-.55*min(cz,1.)*smoothstep(.50,.60,b.g*.5+c.b*.3+.02*ax)*(1.-smoothstep(14.,40.,vViewPosition.z));
float gt_=smoothstep(10.62,10.80,ax+(a.r-.5)*1.3+(b.b-.5)*1.5);tar=mix(tar,mix(vec3(.150,.128,.098),vec3(.265,.232,.182),a.b)*(.34+1.3*gd.g),gt_*.88);tar*=1.-.40*gt_*(1.-smoothstep(10.8,11.0,ax+(a.r-.5)*1.3+(b.b-.5)*1.5));
float zz=1e3;zz=min(zz,min(abs(p.y-546.),abs(p.y-574.)));zz=min(zz,min(abs(p.y-1248.),abs(p.y-1276.)));zz=min(zz,min(abs(p.y-1686.),abs(p.y-1714.)));float zb=step(zz,1.7)*step(1.8,ax)*step(ax,11.)*step(fract(p.x/1.05),.52)*smoothstep(.36,.52,a.g*.5+b.r*.5);tar=mix(tar,vec3(.56,.54,.49),zb*.8);}
{// swept-up dirt, squashed litter, leaves and paan stains along the gutter
float gz=CITY?smoothstep(7.4,11.2,ax)*.9+.12+smoothstep(2.6,1.3,ax)*.5:smoothstep(3.0,5.6,ax)*.75+.05;for(int k=0;k<2;k++){float sc=k==0?3.1:7.7;vec2 lp=p*sc+float(k)*13.7,lc=floor(lp),lf=fract(lp)-.5;float lh=hh(lc),an=lh*44.;lf=mat2(cos(an),sin(an),-sin(an),cos(an))*lf;float on=step(1.-gz*(k==0?.13:.26),lh)*step(abs(lf.x+(a.r-.5)*.3),.10+.22*fract(lh*71.))*step(abs(lf.y+(a.g-.5)*.3),.07+.13*fract(lh*37.));float q=fract(lh*131.);vec3 lcx=k==1?(q<.6?vec3(.20,.12,.045):vec3(.30,.20,.08)):q<.35?vec3(.55,.53,.48):q<.5?vec3(.06,.13,.32):q<.62?vec3(.40,.05,.05):q<.8?vec3(.035):vec3(.33,.27,.18);tar=mix(tar,lcx*(.6+.5*a.b),on*.85*(1.-uRain*.4));}
float stn=smoothstep(.60,.70,b.r*.55+a.b*.45);tar*=1.-(CITY?.10:.15)*stn;}
vec2 mh=vec2(ax-6.4,mod(p.y+13.,47.)-23.);float md=length(mh);if(CITY){tar=mix(tar,vec3(.03),step(md,.42));tar*=1.-.5*step(abs(md-.47),.05);}
wet=smoothstep(.66,.70,c.g*.55+b.b*.5)*smoothstep(7.,10.4,ax)*step(ax,11.4)*float(CITY);wet=max(wet,uRain*(.50+.50*smoothstep(.40,.62,b.g*.55+c.b*.35+a.r*.12)));{float st=smoothstep(.50,.66,texture2D(uN,vec2(p.x*.42,p.y*.021)).g*.6+b.r*.4);wet=max(wet,uFg*(.10+.42*st));}tar=mix(tar,vec3(.030,.028,.024),wet);
${TRACK?`{float bd=abs(p.y-${area.bridge[0]}.);if(bd<${area.bridge[1]}.-.3)discard;
float wn=(texture2D(uN,vec2(.37,p.y*.0021)).r-.5)*1.3+sin(p.y*.083)*.16+sin(p.y*.031+1.)*.2;float jt=(a.r-.5)*.10;float r1=exp(-pow((abs(p.x+wn)-.92+jt)/.30,2.)),r2=exp(-pow((ax-2.35+wn*.4+jt)/.30,2.))*.55,rut=max(r1,r2);vec3 g=texture2D(uG,p*.44).rgb,g2=texture2D(uG,p.yx*.17+.4).rgb;
vec3 e=mix(texture2D(uA,p*.36).rgb,texture2D(uA,p.yx*.083+.37).rgb,.35);e=mix(vec3(dot(e,vec3(.34))),e,.80);e*=vec3(1.24,1.16,1.04)*(.42+1.05*g.g)*(.70+.6*c.g);
vec3 dustc=vec3(.32,.190,.115)*(.62+.5*a.g)*(.7+.6*g.g);e=mix(e,dustc,rut*(.42+.4*b.g));e*=1.-.30*smoothstep(.30,.0,abs(rut-.40))*(.3+a.r);
float stn=smoothstep(.60,.74,g.g*.55+a.b*.5)*(1.-rut);e=mix(e,vec3(.27,.17,.115)*(.35+1.2*g2.g),stn*.55);
float tw_=0.;${area.towns.map(t=>`tw_=max(tw_,1.-smoothstep(${(t[1]*.75).toFixed(1)},${(t[1]*1.05).toFixed(1)},abs(p.y-${t[0]}.)+(c.r-.5)*14.));`).join('')}float gk=max(smoothstep(.62,.74,a.g*.45+b.b*.6)*(1.-smoothstep(.15,.55,abs(p.x+wn))),smoothstep(2.9,4.2,ax+(b.g-.5)*2.0+(a.r-.5)*1.2));e=mix(e,mix(vec3(.058,.066,.022),vec3(.165,.138,.066),b.b*.6+a.r*.4)*(.14+1.62*g.r)*(.7+.6*a.b),gk*(.55+.45*smoothstep(.35,.6,c.g))*(1.-.9*tw_));e=mix(e,dustc*1.15,tw_*smoothstep(2.6,4.4,ax)*(.35+.3*b.r));
float fd=abs(p.y-${area.ford[0]}.);wet=max(uRain*(.35+.6*rut),smoothstep(${area.ford[1]}.+9.,${area.ford[1]}.-1.,fd)*(.35+.6*smoothstep(.3,.7,a.r*.5+b.g*.6)));wet=max(wet,rut*smoothstep(.68,.74,c.g*.55+b.b*.5)*.9);e=mix(e,e*vec3(.36,.33,.31),wet);wet*=.8;tar=e;}`:''}
if(CITY&&ax>11.6){vec3 g0=texture2D(uG,p*.47).rgb,g2=texture2D(uG,p.yx*.13).rgb;vec3 e=mix(vec3(.115,.095,.072),vec3(.215,.185,.145),a.g*.6+b.g*.4)*(.40+1.15*g0.g);e=mix(e,vec3(.20,.195,.185)*(.45+.95*g0.b),smoothstep(.44,.56,c.r*.4+b.b*.6)*.8);e=mix(e,vec3(.055,.075,.022)*(.4+1.3*g0.r),smoothstep(.60,.70,b.r*.6+a.b*.4)*.75);e*=1.-.55*smoothstep(.60,.72,b.g*.5+a.r*.5);e*=.75+.5*g2.g;tar=e*.66;wet=0.;}diffuseColor.rgb=tar;`).replace('#include <normal_fragment_maps>','vec3 rn=texture2D(uB,p*.19).xyz*2.-1.;normal=normalize(normal+(viewMatrix*vec4(rn.x,0.,rn.y,0.)).xyz*('+(TRACK?'1.45':'1.25')+')*(1.-.86*wet));').replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.88,.07,wet);')
      // rings where drops land; and how much of a mirror this spot is goes into the spare channel for the reflections
      .replace('#include <lights_physical_fragment>',`if(uRain>0.&&-vViewPosition.z<0.&&vViewPosition.z<26.){vec2 rg=vec2(0.);for(int k=0;k<2;k++){vec2 q=vR*(k==0?2.6:4.1)+float(k)*7.3,i=floor(q);float h=hh(i),tt=fract(uTm*(1.1+.7*h)+h*9.);vec2 f=fract(q)-.5-(vec2(hh(i+3.),hh(i+8.))-.5)*.5;float l=length(f),e=(l-tt*.42)*26.;rg+=f/max(l,.01)*sin(clamp(e,-3.1416,3.1416))*(1.-tt)*step(l,.5);}normal=normalize(normal+(viewMatrix*vec4(rg.x,0.,rg.y,0.)).xyz*.30*wet*(1.-smoothstep(9.,26.,vViewPosition.z)));}
#include <lights_physical_fragment>`).replace('#include <opaque_fragment>',`// without the mirror pass (phones) lamps are drawn into the wet tar one by one: a narrow streak standing towards the eye
if(wet>.05&&uLp[0].w>0.){vec3 U=(viewMatrix*vec4(0.,1.,0.,0.)).xyz,V=normalize(-vViewPosition),R=reflect(V,normalize(U+(normal-U)*.22));float ry=dot(R,U),fr=.18+.82*pow(1.-max(ry,0.),3.);vec3 rh=normalize(R-U*ry);for(int i=0;i<8;i++){if(uLp[i].w<=0.)break;vec3 d=uLp[i].xyz+vViewPosition;float l=length(d);d/=l;float dy=dot(d,U);vec3 dh=normalize(d-U*dy);float e=max(0.,1.-dot(rh,dh)),v=(ry-dy)*(ry>dy?5.:3.2);outgoingLight+=uLc[i]*exp(-e*(260.+l*l*3.5))*exp(-v*v)*fr*wet*wet*uLp[i].w;}}
#include <opaque_fragment>
gl_FragColor.a=1.-.98*uMir*clamp(wet,0.,1.);`)};
  const road=new THREE.Mesh(rg,rm);road.receiveShadow=true;road.frustumCulled=false;scene.add(road);
}
// coconut and betel palms
export function plantPalms(scene,list){const r=rng(9),V=[],C=[],N=[],tri=(a,b,c,col)=>{V.push(...a,...b,...c);for(let i=0;i<3;i++){C.push(...col);N.push(0,1,0)}};
  const lean=y=>[.02*y*y*.35,y,0],R=(y,a,q)=>{const c=lean(y);return[c[0]+Math.cos(a)*q,c[1],Math.sin(a)*q]};for(let k=0;k<7;k++)for(let i=0;i<6;i++){const a=i*1.047,b=a+1.047,y=k*1.2,z=y+1.2,p=.2-k*.012,g=k%2?.30:.25,col=[g,g*.86,g*.68];tri(R(y,a,p),R(z,a,p),R(y,b,p),col);tri(R(y,b,p),R(z,a,p),R(z,b,p),col)}
  const o=lean(8.4);for(let i=0;i<17;i++){const a=i*2.4,up=i<6?.75:i<12?.25:-.35,len=2.9+r()*.8;let p=o,pw=0;for(let j=1;j<=7;j++){const t=j/7,q=[o[0]+Math.cos(a)*len*t,o[1]+up*2*t-t*t*(1.7+(i%3)*.4),o[2]+Math.sin(a)*len*t],w=.62*Math.sin(Math.min(1,t*1.15)*2.75)+.03,g=.17+r()*.09,col=[g*.62,g,g*.28];for(const s of[1,-1]){const e=(u,x)=>[u[0]-Math.sin(a)*x*s,u[1]-x*.45,u[2]+Math.cos(a)*x*s];tri(p,q,e(q,w),col);tri(p,e([(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2],w*1.05),e(p,pw),col)}p=q;pw=w*.55}}
  const g=new THREE.BufferGeometry();for(const[n,d]of[['position',V],['normal',N],['color',C]])g.setAttribute(n,new THREE.Float32BufferAttribute(d,3));const m=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),list.length),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0);
  list.forEach(([s,x,k],i)=>{const o=at(s,x);M.compose(new THREE.Vector3(o.x,-.6,o.z),Q.setFromAxisAngle(Y,r()*6.3),new THREE.Vector3(k,k,k));m.setMatrixAt(i,M)});m.castShadow=true;m.frustumCulled=false;scene.add(m)}
