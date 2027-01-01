// The land along the Dhaka-Aricha road in winter, after photographs and reports from Manikganj: mustard, boro seedlings
// standing in water, cut aman, vegetables in beds; big old trees over the road with creepers and tall grass under them.
import * as THREE from 'three';
import {rng,lerp,canvasTex} from './util.js';
import {street,at,toRoad} from './street.js';
import {FINE,ENV,build,box} from './parts.js';
import {fixed,wind,solids} from './props.js';
import {species,leafAtlas} from './flora.js';
import {G,GREEN} from './ground.js';
import {noiseTex} from './paint.js';
const W=4096,H=512,S0=-300,BUND=0,MUSTARD=1,BORO=2,CUT=3,PLOUGH=4,BEDS=5,ONION=6,MAIZE=7;
let map=null;
// every plot of land: which crop, which way its rows run, and the mud path round it. one dot is one metre
export function plots(){
  const d=new Uint8Array(W*H*4),q=rng(41),put=(x,y,w,h)=>{const s=(x+S0)/420,n=Math.sin(s*2.3+1)+Math.sin(s*5.1+y*.021)*.6,t=q()+n*.10,c=t<.36?MUSTARD:t<.56?BORO:t<.67?CUT:t<.75?PLOUGH:t<.87?BEDS:t<.95?ONION:MAIZE,r=q()*255|0,wide=q()<.25?2:1;
    for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const o=(j*W+i)*4,b=i<x+wide||j<y+1;d[o]=(b?0:c)*32;d[o+1]=r;d[o+2]=b?255:0;d[o+3]=c*32}};
  const cut=(x,y,w,h)=>{if(w>58||h>38||(w>26&&h>16&&q()<.45)){if(w*.62>h){const k=Math.round(w*(.34+q()*.32));cut(x,y,k,h);cut(x+k,y,w-k,h)}else{const k=Math.round(h*(.34+q()*.32));cut(x,y,w,k);cut(x,y+k,w,h-k)}}else put(x,y,w,h)};
  for(let x=0;x<W;x+=128){cut(x,0,128,H/2-13);cut(x,H/2+13,128,H/2-13)}
  // homesteads stand on raised dry ground: swept earth round the walls, rough grass beyond it, never paddy
  for(const b of street.buildings){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<b.p.length;i+=2){const t=toRoad(b.p[i],b.p[i+1]);x0=Math.min(x0,t.s);x1=Math.max(x1,t.s);y0=Math.min(y0,t.x);y1=Math.max(y1,t.x)}if(x1-x0>90||y1-y0>90)continue;
    for(let j=Math.floor(y0+H/2-8);j<=y1+H/2+8;j++)for(let i=Math.floor(x0-S0-8);i<=x1-S0+8;i++){if(i<0||i>=W||j<0||j>=H)continue;const X=i+S0,Y=j-H/2,e=Math.hypot(Math.max(0,x0-X,X-x1),Math.max(0,y0-Y,Y-y1))+q()*1.2;if(e>8)continue;const o=(j*W+i)*4;if(e<3.6)d[o+2]=255;else if(d[o+3])d[o+2]=0;d[o]=d[o+3]=0}}
  map=d;const t=l=>{const e=new THREE.DataTexture(d,W,H,THREE.RGBAFormat);e.wrapT=THREE.RepeatWrapping;e.magFilter=e.minFilter=l?THREE.LinearFilter:THREE.NearestFilter;e.needsUpdate=true;return e};return[t(0),t(1)]}
export const crop=(s,x)=>{const i=Math.floor(s-S0),j=Math.floor(x+H/2);if(i<0||i>=W||j<0||j>=H)return[0,0];const o=(j*W+i)*4;return[map[o]/32,map[o+1]/255]};
export function plotLand(m){const[a,b]=plots();m.customProgramCacheKey=()=>'plots';m.onBeforeCompile=s=>{s.uniforms.uP={value:a};s.uniforms.uQ={value:b};s.uniforms.uG={value:G.value};s.uniforms.uN={value:noiseTex()};s.uniforms.uT=ENV.t;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aR;varying vec2 vR;varying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;vR=aR;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D uP,uQ,uG,uN;uniform float uT;varying vec2 vR;varying vec3 vW;
float rows(float w,float k){float f=fwidth(w*k);return mix(.5+.5*cos(6.2832*w*k),.5,smoothstep(.22,.6,f));}`).replace('#include <color_fragment>',`#include <color_fragment>
{vec2 q=vec2((vR.x+300.)/4096.,(vR.y+256.)/512.);vec4 A=texture2D(uP,q);float bd=texture2D(uQ,q).b,id=floor(texture2D(uP,q).a*255./32.+.5),rn=A.g,ax=abs(vR.y);
vec3 d=texture2D(uG,vW.xz*.42).rgb,d2=texture2D(uG,vW.zx*.083+.3).rgb,n=texture2D(uN,vW.xz*.021).rgb,n2=texture2D(uN,vW.xz*.11).rgb,n3=texture2D(uN,vW.xz*.53).rgb;
float far=smoothstep(25.,150.,vViewPosition.z),w=rn>.5?vR.x:vR.y,sp=mix(d.r,.5,far*.7);w+=(n2.r-.5)*.35;vec3 V_=normalize(vViewPosition);float up=clamp(dot(viewMatrix[1].xyz,V_),0.,1.),sky=pow(1.-up,3.);
vec3 soil=mix(vec3(.105,.080,.052),vec3(.185,.148,.100),n.g)*(.45+1.1*d.g),grass=mix(vec3(.070,.105,.026),vec3(.150,.155,.052),n.r*.6+n2.g*.4)*(.35+1.3*sp),c=grass;
if(id>.5&&id<1.5){float y=smoothstep(.30,.62,n3.g*.45+n2.b*.25+n.g*.3+far*.22-(rn-.5)*.12);c=mix(vec3(.085,.135,.028)*(.4+1.2*sp),mix(vec3(.42,.36,.045),vec3(.52,.47,.085),n2.r)*(.62+.6*sp),y*(.62+.30*smoothstep(.35,.6,n2.g)));}
else if(id<2.5&&id>1.5){float r=rows(w,2.2)*rows(w*.0+(rn>.5?vR.y:vR.x)*1.,1.7);float g=mix(smoothstep(.18,.6,r),.55+.2*n.g,far)*(.55+.6*rn);vec3 wa=mix(vec3(.070,.062,.045),fogColor*.42,.10+.62*sky)*(.86+.28*n2.g);c=mix(wa,mix(vec3(.135,.225,.035),vec3(.20,.30,.050),n.r)*(.55+.8*sp),clamp(g*(.55+.35*far),0.,.92));}
else if(id<3.5&&id>2.5){float r=rows(w,2.6);c=mix(soil*1.15,mix(vec3(.30,.225,.110),vec3(.38,.30,.165),n2.g)*(.45+1.*sp),clamp(r*.55+n3.r*.35,0.,1.));c=mix(c,grass,smoothstep(.55,.72,n.b*.5+n2.r*.5)*.55);}
else if(id<4.5&&id>3.5){float r=rows(w,1.6);c=soil*(.62+.55*r)*(.55+.95*n3.b);}
else if(id<5.5&&id>4.5){float r=rows(w,.62),k=smoothstep(.36,.62,r);vec3 lf=mix(vec3(.060,.125,.026),vec3(.135,.205,.050),n3.g)*(.45+1.1*sp);lf*=vec3(.95,.82,.85);c=mix(soil*.95,lf,k*smoothstep(.22,.5,n3.r*.6+n2.g*.4+rn*.2));}
else if(id<6.5&&id>5.5){float r=rows(w,3.);c=mix(soil,mix(vec3(.10,.175,.040),vec3(.155,.235,.075),rn)*(.45+1.1*sp),clamp(.35+.55*r,0.,1.)*(.7+.3*n2.g));}
else if(id>6.5){float r=rows(w,1.35);c=mix(soil*.45,vec3(.085,.150,.034)*(.4+1.3*sp),clamp(.45+.6*r,0.,1.));}
vec3 path=mix(mix(vec3(.20,.160,.105),vec3(.27,.22,.15),n2.g)*(.5+.9*d.g),grass,smoothstep(.38,.58,n3.b*.4+n2.b*.6));c=mix(c,path,smoothstep(.30,.62,bd+(n3.r-.5)*.35));
float em=1.-smoothstep(12.2,13.6,ax+(n2.g-.5)*1.2);c=mix(c,grass*.86+soil*.10,em);diffuseColor.rgb=c*(.80+.36*n.g);}`)};return m}
// painted plants, eight to a sheet
function sheet(){return canvasTex(1024,512,(g)=>{const q=rng(23),cell=(k,f)=>{g.save();g.translate((k%4)*256,(k>>2)*256);g.beginPath();g.rect(2,2,252,252);g.clip();f();g.restore()},col=(h,s,l)=>`hsl(${h},${s}%,${l}%)`,
  blade=(x,y,X,Y,w,c,b=0)=>{const mx=(x+X)/2+b,my=(y+Y)/2-Math.abs(b)*.4,a=Math.atan2(Y-y,X-x)+1.57;g.fillStyle=c;g.beginPath();g.moveTo(x-w*.4,y);g.quadraticCurveTo(mx+Math.cos(a)*w,my+Math.sin(a)*w,X,Y);g.quadraticCurveTo(mx-Math.cos(a)*w,my-Math.sin(a)*w,x+w*.4,y);g.fill()},
  leaf=(x,y,r,a,c,v)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(0,-r*.25);g.bezierCurveTo(r*.9,-r*.9,r*.8,r*.5,0,r*1.25);g.bezierCurveTo(-r*.8,r*.5,-r*.9,-r*.9,0,-r*.25);g.fill();g.strokeStyle=v;g.lineWidth=Math.max(1,r*.06);g.beginPath();g.moveTo(0,-r*.2);g.lineTo(0,r*1.1);for(const s of[1,-1]){g.moveTo(0,r*.1);g.lineTo(s*r*.45,-r*.1);g.moveTo(0,r*.45);g.lineTo(s*r*.42,r*.35)}g.stroke();g.restore()};
  cell(0,()=>{for(let i=0;i<26;i++){const x=14+i*9+q()*6,X=x+(q()-.5)*34,Y=26+q()*82;g.strokeStyle=col(86+q()*14,42,24+q()*12);g.lineWidth=2.4;g.beginPath();g.moveTo(x,256);g.quadraticCurveTo(x,150,X,Y);g.stroke();for(let k=0;k<4;k++)leaf(lerp(x,X,k*.13)+(q()-.5)*16,236-k*24,7+q()*7,(q()-.5)*3,col(92+q()*12,38,24+q()*13),col(90,30,38));for(let b=0;b<3;b++){const bx=X+(b-1)*(9+q()*9),by=Y+b%2*12+q()*14;g.strokeStyle=col(82,45,34);g.lineWidth=1.6;g.beginPath();g.moveTo(lerp(x,X,.6),Y+60);g.lineTo(bx,by+6);g.stroke();for(let j=0;j<9;j++){g.fillStyle=col(53+q()*7,70,44+q()*18);g.beginPath();g.arc(bx+(q()-.5)*17,by+(q()-.35)*24,2.3+q()*2.6,0,7);g.fill()}}}});
  cell(1,()=>{for(let i=0;i<70;i++){const x=20+q()*216;blade(x,256,x+(q()-.5)*52,70+q()*90,2.6,col(78+q()*16,58,30+q()*20),(q()-.5)*14)}});
  cell(2,()=>{for(let i=0;i<4;i++){const x=40+i*58+q()*12;blade(x,256,x+4,22+q()*18,5,col(82,36,28));for(let k=0;k<8;k++){const y=226-k*25,s=k%2?1:-1;blade(x,y,x+s*(52+q()*26),y-14+q()*34,7.5,col(86+q()*14,46,22+q()*17),s*8)}for(let k=0;k<6;k++)blade(x+3,40,x+3+(k-2.5)*8,4+q()*10,1.5,col(44,44,56))}});
  cell(3,()=>{for(let i=0;i<120;i++){const x=6+q()*244;blade(x,256,x+(q()-.5)*20,168+q()*52,2.2,col(38+q()*9,42+q()*14,42+q()*24))}});
  cell(4,()=>{for(let i=0;i<30;i++){const x=22+q()*212,y=150+q()*78,a=(x-128)/90+(q()-.5);leaf(x,y,17+q()*15,Math.PI+a,col(96+q()*18,42,20+q()*18),col(92,34,44))}});
  cell(5,()=>{for(let i=0;i<9;i++){const x=128+(i-4)*22+(q()-.5)*16,y=26+q()*96;g.strokeStyle=col(88,34,30);g.lineWidth=4;g.beginPath();g.moveTo(128+(i-4)*7,256);g.quadraticCurveTo(128+(i-4)*9,150,x,y);g.stroke();leaf(x,y,29+q()*11,(q()-.5)*1.1,col(104+q()*14,42,20+q()*13),col(96,32,42))}});
  cell(6,()=>{for(let i=0;i<64;i++){const x=70+q()*116;blade(x,256,x+(x-128)*1.1+(q()-.5)*50,48+q()*120,3,col(72+q()*20,34,24+q()*20),(x-128)*.3)}for(let i=0;i<9;i++){const x=100+q()*56,X=x+(x-128)*1.2+(q()-.5)*30,Y=14+q()*34;blade(x,256,X,Y+30,1.6,col(52,34,48));for(let j=0;j<46;j++){const t=q();g.strokeStyle=`hsla(40,30%,${54+q()*20}%,.9)`;g.lineWidth=1.3;g.beginPath();const px=X+(t-.5)*3,py=Y+t*58;g.moveTo(px,py);g.lineTo(px+(q()-.5)*20*(1-Math.abs(t-.5)),py-9);g.stroke()}}});
  cell(7,()=>{for(let i=0;i<150;i++){const x=10+q()*236,h=1-Math.pow(Math.abs(x-128)/128,2.4),y=252-q()*205*h;leaf(x,y,9+q()*10,q()*6.3,col(82+q()*30,40+q()*16,15+q()*24),col(86,34,40))}for(let i=0;i<9;i++){g.fillStyle=['#8a63b8','#d9d4e8','#c9b3dd'][i%3];g.beginPath();g.arc(20+q()*216,90+q()*120,4.5,0,7);g.fill()}});
})}
const clump=(k,w,h,n=3,sag=.04)=>{const P=[],N=[],U=[],C=[],u0=(k%4)/4,v0=k<4?.5:0;for(let i=0;i<n;i++){const a=i/n*Math.PI+.3,x=Math.cos(a)*w/2,z=Math.sin(a)*w/2,o=(i-(n-1)/2)*w*.16,ox=-Math.sin(a)*o,oz=Math.cos(a)*o,q=[[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]];for(const[s,t]of q){P.push(s*x+ox,t*h-sag,s*z+oz);N.push(s*x*.3/w,1,s*z*.3/w);U.push(u0+.004+(s+1)/2*.242,v0+.006+t*.486);const c=t?1.12:.46;C.push(c,c,c)}}const g=new THREE.BufferGeometry();for(const[m,d,j]of[['position',P,3],['normal',N,3],['uv',U,2],['color',C,3]])g.setAttribute(m,new THREE.Float32BufferAttribute(d,j));return g};
const GEO=[0,()=>clump(0,1.45,1.02),()=>clump(1,.95,.40,2),()=>clump(2,1.7,2.05),()=>clump(3,1.2,.36,2),()=>clump(4,.85,.42,2),()=>clump(1,.9,.52,2),0];GEO[7]=GEO[3];GEO[3]=GEO[4];GEO[4]=null;
const depthAt=x=>x<13?lerp(-.03,-.9,(x-8.2)/4.8):x<24?lerp(-.9,-1.15,(x-13)/11):-1.17;
let sh;
// yellow has no colour left by moonlight: the crop greys and darkens as night comes on
const paintMat=(k,y)=>{const m=wind(new THREE.MeshLambertMaterial({map:sh,color:new THREE.Color(.82,.66,.64),vertexColors:true,alphaTest:.45,side:THREE.DoubleSide,alphaToCoverage:true}),k,y),f=m.onBeforeCompile,key=m.customProgramCacheKey?.();m.customProgramCacheKey=()=>'crop'+k+key;m.onBeforeCompile=(s,r)=>{f?.call(m,s,r);s.uniforms.uNt=ENV.night;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uNt;').replace('#include <alphatest_fragment>','#include <alphatest_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.45)*vec3(.42,.46,.60),uNt);')};return m};
export function crops(scene,L,ok){sh=sheet();const q=rng(77),l={},step=FINE?1:1.7,X=FINE?39:27,m=paintMat('.03',.1);
  for(let s=-140;s<L+180;s+=step)for(const sd of[1,-1])for(let x=13.8;x<X;x+=step*(x<24?1:1.35)){const S=s+(q()-.5)*.8,Z=sd*(x+(q()-.5)*.8),[c,r]=crop(S,Z);if(!c||c==PLOUGH||c==CUT&&q()<.3||c==BEDS&&q()<.35||c==MAIZE&&q()<.45||!ok(S,Z))continue;const k=.8+q()*.4;(l[c]||=[]).push([S,Z,depthAt(Math.abs(Z)),q()*6.3,[k,k*(.82+r*.36),k]])}
  for(const c in l)fixed(scene,GEO[c](),m,l[c],0,c==MAIZE?150:c==MUSTARD?105:62,false);
  // what grows wild between the road and the fields
  const wild={5:[],6:[],7:[]};for(let s=-140;s<L+180;s+=FINE?1.15:2.1)for(const sd of[1,-1]){const x=8.5+q()*4.8,n=Math.sin(s*.043+sd*2)+Math.sin(s*.017+sd);if(!ok(s,sd*x,1))continue;const k=n>1.15?6:q()<.22?5:7;if(q()<(k==6?.25:.34))continue;wild[k].push([s,sd*x,depthAt(x)-.05,q()*6.3,k==6?[1.1+q()*.6,.8+q()*.5,1.1+q()*.6]:k==5?.7+q()*.5:[.8+q()*.9,.6+q()*.8,.8+q()*.9]])}
  const w=paintMat('.02',.2);fixed(scene,clump(5,1.35,1.15,3),w,wild[5],0,120,false);fixed(scene,clump(6,2.5,2.7,4),w,wild[6],0,230,false);fixed(scene,clump(7,1.9,1.15,4,.1),w,wild[7],0,190,false);
  // honey boxes set out along the mustard, as they are beside this road every winter
  const bee=[];for(let s=60;s<L-40;s+=23)for(const sd of[1,-1]){if(crop(s,sd*17)[0]!=MUSTARD||q()<.62||!ok(s,sd*15))continue;for(let i=0;i<14;i++)bee.push([s+(i%7)*1.15,sd*(14.4+(i/7|0)*1.5),-.98,(q()-.5)*.3,1])}
  if(bee.length)fixed(scene,build([box(.46,.30,.52,0,.32,0,0xb98f56),box(.50,.05,.58,0,.50,0,0x9fa5a4),box(.40,.05,.05,0,.20,.27,0x5d4326),box(.05,.18,.05,.18,.08,.2,0x6b4d2c),box(.05,.18,.05,-.18,.08,.2,0x6b4d2c),box(.05,.18,.05,.18,.08,-.2,0x6b4d2c),box(.05,.18,.05,-.18,.08,-.2,0x6b4d2c)]),new THREE.MeshLambertMaterial({vertexColors:true}),bee,0,120)}
// whole plants by name: {koroi:[[s,x,y,yaw,k],...],...}
export function plant(scene,by){const a=leafAtlas(),sp=species(),dep=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:a,alphaTest:.42,side:THREE.DoubleSide}),m=wind(new THREE.MeshLambertMaterial({map:a,color:new THREE.Color(.98,.94,.72),vertexColors:true,alphaTest:.42,side:THREE.DoubleSide,alphaToCoverage:true}),'.008',2);
  // two that grew differently of each kind along the roads, so a row is not one tree over and over
  for(const k of['koroi','gum','mahogany','mango'])if(by[k]?.length>1){const l=by[k],h=e=>Math.abs(Math.floor(e[0]*3.7+e[1]*11))%2;by={...by,[k]:l.filter(h),[k+'2']:l.filter(e=>!h(e))}}
  for(const k in by){const low=/bush|fern/.test(k),l=FINE?by[k]:low?by[k].filter((_,i)=>i%2):by[k];if(l.length)fixed(scene,sp[k],m,l,low?null:dep,low?170:480,!low)}}
// the trees of an old highway: long runs of one kind, planted together, then another
export function avenue(scene,L,free,bz,pond){const q=rng(58),by={koroi:[],gum:[],mahogany:[],tal:[],mango:[],bamboo:[],bambooB:[],banana:[],bush:[],bushB:[]},put=(k,s,x,z,solid=1)=>{const o=at(s,x);if(pond(o.x,o.z))return;by[k].push([s,x,depthAt(Math.abs(x))-.08,q()*6.3,z]);if(solid&&Math.abs(x)<11)solids.push({s,x,r:.3*z,tree:1})};
  for(const sd of[1,-1]){let s=-130;while(s<L+190){const run=70+q()*110,e=s+run,t=q(),k=t<.40?'koroi':t<.60?'gum':t<.80?'mahogany':'mango',gap={koroi:15,gum:5.2,mahogany:7.5,mango:10}[k];for(;s<e;s+=gap*(.75+q()*.5)){if(!free(s,sd)||bz(s)&&q()<.8)continue;const x=sd*(8.7+q()*1.9);put(k,s,x,.82+q()*.36);if(k=='koroi'&&q()<.5)put('mahogany',s+gap*.5,sd*(9.6+q()*1.6),.6+q()*.3)}
      if(q()<.75)for(let i=0;i<1+q()*3;i++)if(free(s-i*7,sd))put('tal',s-i*7-3,sd*(10.6+q()*2),.8+q()*.35)}
    for(let s=-130;s<L+190;s+=3.1){if(!free(s,sd)||bz(s)||q()<.5)continue;put(q()<.5?'bush':'bushB',s,sd*(9.6+q()*3),.55+q()*.65,0)}}
  return by}
