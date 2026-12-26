// The hill road to Sajek: real road and real terrain heights (eased by a fifth), red cuttings, bamboo, stilt houses, cloud in the valleys.
import * as THREE from 'three';
import {mtx,rng,clamp,lerp,smooth,noise,canvasTex} from './util.js';
import {street,at,toRoad,KERB,setLift,TRACK,area} from './street.js';
import {Bag,T,worn,roadMesh} from './city.js';
import {build,box,cyl,ball,bar,shell,SOFT,CHROME,FINE,GLASS} from './parts.js';
import {dirt} from './dirt.js';
import {clearProps,solids,plantTrees,fixed,wind,makeStalls,post} from './props.js';
import {buildPlaces,places} from './landmarks.js';
import {decorate} from './deshi.js';
import {river,cliffs,crossing,stageGates,still,rocks} from './trail.js';
import {leafAtlas,species} from './flora.js';
import {G as GT,GREEN} from './ground.js';
import {HILL} from './hill.js';
import {cane,thatch,dokan,stiltHouse} from './dokan.js';
import * as P from './paint.js';
const A=[1,-1],S={k:SOFT},EDGE=6.6;let BRIDGE=[448,13],LAKE=null;
const side=new Map();let TOWNS=[],D;
const cr=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
function dem(x,z){const u=clamp((x-D.x0)/D.cell,1,D.nx-3.001),v=clamp((z-D.z0)/D.cell,1,D.nz-3.001),i=u|0,j=v|0,f=u-i,g=v-j,h=D.h,n=D.nx,q=o=>cr(h[o],h[o+1],h[o+2],h[o+3],f);const o=(j-1)*n+i-1;return cr(q(o),q(o+n),q(o+2*n),q(o+3*n),g)}
const roadY=s=>{const f=clamp(s/street.step,0,street.n-1.001),i=f|0;return lerp(street.y[i],street.y[i+1],f-i)};
const O={};
// how far the ground at a point stands above (or below) the level the road waves give it
function rel(s,xr,x,z){const d=Math.abs(xr),h=HILL.h(x,z),g=dem(x,z);at(s,0,O);const near=g-roadY(s)-h+HILL.h(O.x,O.z);return lerp(near,g-h,smooth(40,170,d))}
// + where the hill stands over the road on that side, - where it falls away
function lean(s,sd){const k=Math.round(s/12)*(sd>0?1:-1)+(sd>0?.5:0);let v=side.get(k);if(v===undefined){at(Math.round(s/12)*12,sd*21,O);v=rel(Math.round(s/12)*12,sd*21,O.x,O.z);side.set(k,v)}return v}
const tilt=(s,sd)=>{const f=s/12,i=Math.floor(f);return lerp(lean(i*12,sd),lean(i*12+12,sd),f-i)};
// how far a spot really is from the road: on a hairpin the next stretch may be closer than the one it was measured from
export function clear_(s,x){at(s,x,O);const R=street.road,a=O.x,b=O.z;let m=1e9;for(let i=0;i<street.n;i+=2){const d=(R[i][0]-a)**2+(R[i][1]-b)**2;if(d<m)m=d}return Math.sqrt(m)}
const RM=new Map(),room=(s,sd)=>{const f=s/6,i=Math.floor(f),q=j=>{const k=j*2+(sd>0?1:0);let v=RM.get(k);if(v===undefined){v=smooth(8.2,10.6,clear_(j*6,sd*11.5));RM.set(k,v)}return v};return lerp(Math.min(q(i),q(i-1)),Math.min(q(i+1),q(i+2)),f-i)};
// rock faces cut by the road builders: how high, at a place along the road, on one side
export function crag(s,sd){if(!TRACK)return 0;let k=smooth(.2,1.8,tilt(s,sd))*smooth(.36,.50,noise(s/62,sd*3+5));if(k<=0)return 0;for(const[c,w]of TOWNS)k*=smooth(w*.75,w*.75+16,Math.abs(s-c));for(const p of places())if(sd*p.sd>0)k*=smooth(p.half+6,p.half+26,Math.abs(s-p.s));k*=smooth(23,40,Math.abs(s-BRIDGE[0]))*smooth(14,28,Math.abs(s-area.ford[0]));if(LAKE&&sd==LAKE.sd)k*=smooth(48,75,Math.abs(s-LAKE.s));k*=room(s,sd);return k*(5.5+8.5*noise(s/27,sd*5+2))}
export function rise(s,xr,x,z){const d=Math.abs(xr);if(TRACK&&d>3){const b=Math.abs(s-BRIDGE[0]);if(b<BRIDGE[1]&&d<9)return Math.min(-.06,-6.5+Math.max(0,b-7)*.8)}if(d<=EDGE)return 0;if(x===undefined){at(s,xr,O);x=O.x;z=O.z}
  let e=rel(s,xr,x,z)*smooth(EDGE,26,d);const l=tilt(s,Math.sign(xr));
  if(l>0)e+=Math.min(l*.75+.5,5.2)*smooth(EDGE+.2,8.9,d)*(1-.75*smooth(16,60,d))*(.75+.5*noise(s/9,xr>0?3:8));else e-=Math.min(-l*.5+.3,4.2)*smooth(7.1,10.5,d)*(1-.6*smooth(20,70,d));
  e+=(noise(x/5.5,z/5.5)-.5)*1.3*smooth(7.5,14,d)+(noise(x/17,z/17)-.5)*3.4*smooth(12,30,d);
  for(const p of places())if(xr*p.sd>0)e*=1-(1-smooth(p.half,p.half+16,Math.abs(s-p.s)))*(1-smooth(p.d*2+4,p.d*2+34,d));
  // bazaars were cut level into the bank
  if(e>0)for(const[c,w]of TOWNS)e*=1-(1-smooth(w*.8,w*.8+14,Math.abs(s-c)))*(1-smooth(11.4,16.5,d));
  if(TRACK){const H=crag(s,Math.sign(xr));if(H>0)e=Math.max(e,lerp(e,H,smooth(8.0,10.2,d)*(1-smooth(30,80,d)*.8)));
    const cut=(c,dep,flat,sl)=>{const b=Math.abs(s-c);if(b<44)e=lerp(e,Math.min(e,dep+Math.max(0,b-flat)*sl+Math.max(0,d-70)*.12),(1-smooth(22,44,b))*(b<15&&sl>.5?1:smooth(EDGE-.4,EDGE+.9,d))*(1-smooth(80,140,d)))};cut(BRIDGE[0],-6.4,7,.8);cut(area.ford[0],-.9,6.5,.20);
    if(LAKE){const q=Math.hypot(x-LAKE.x,z-LAKE.z);if(q<LAKE.r+26){const y=LAKE.y-2.2+smooth(LAKE.r-6,LAKE.r+5,q)*3-HILL.h(x,z);e=lerp(e,y,(1-smooth(LAKE.r+4,LAKE.r+26,q))*smooth(7.4,14,d))}}return e}
  const b=Math.abs(s-BRIDGE[0]);if(b<34)e=lerp(e,Math.min(e,-6.8+Math.max(0,b-5)*.42+Math.max(0,d-60)*.12),(1-smooth(12,34,b))*smooth(EDGE-.4,EDGE+.9,d)*(1-smooth(70,130,d)));
  return e}
const lit=(g,pos)=>{g.computeVertexNormals();for(let i=1;i<pos.length;i+=3)pos[i]-=HILL.h(pos[i-1],pos[i+1]);g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeBoundingSphere();return g};
const face=(idx,g)=>{g.setIndex(idx);g.computeVertexNormals();const n=g.attributes.normal;let u=0;for(let i=0;i<n.count;i+=7)u+=n.getY(i);if(u<0){for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+1]]=[idx[i+1],idx[i]];g.setIndex(idx)}return g};
export function buildHills(scene){
  const L=street.length,r=rng(1971),bag=new Bag(),pick=a=>a[r()*a.length|0],lam=(map,o={})=>new THREE.MeshLambertMaterial({map,vertexColors:true,...o});D=street.dem;side.clear();RM.clear();BRIDGE=area.bridge;TOWNS=area.towns;LAKE=null;clearProps();setLift((s,x)=>rise(s,x));for(const p of places()){const l=q=>lean(Math.round(p.s/12)*12,q);p.sd=p.id=='helipad'?(l(1)<l(-1)?1:-1):(Math.abs(l(1))<Math.abs(l(-1))?1:-1)}
  if(area.lake){const[c,d,q]=area.lake,sd=lean(c,1)<lean(c,-1)?1:-1,o=at(c,sd*d,{});LAKE={s:c,sd,x:o.x,z:o.z,r:q,y:HILL.h(o.x,o.z)-1.6}}
  const mats={plain:worn(lam(null)),shop:lam(P.shops()),sign:lam(P.signs()),post:lam(P.posters()),tin:lam(T('corrugated_iron_02_d',1)),cane:lam(cane())};
  // ---- ground
  const nt={value:P.noiseTex()},ground=far=>{const m=new THREE.MeshLambertMaterial();m.customProgramCacheKey=()=>'hill'+far;m.onBeforeCompile=s=>{s.uniforms.uN=nt;s.uniforms.uG={value:GT.value};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aD;varying float vD;varying vec3 vW,vN_;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;vN_=normal;vD=aD;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uN,uG;varying float vD;varying vec3 vW,vN_;').replace('#include <color_fragment>',`
vec3 n1=texture2D(uN,vW.xz*.11).rgb,n2=texture2D(uN,vW.xz*.013).rgb,n3=texture2D(uN,vW.xz*.0021).rgb;float sl=1.-normalize(vN_).y;
${far?`vec3 can=mix(vec3(.030,.068,.018),vec3(.105,.165,.040),n2.r*.55+n2.g*.55);can=mix(can,vec3(.20,.17,.06),smoothstep(.56,.72,n3.b)*.7);diffuseColor.rgb=can*(.55+.9*n1.g);`
:`vec3 q=vec3(vW.x+vW.z,vW.y*2.3,vW.x-vW.z);vec3 w1=texture2D(uN,q.xy*.09).rgb,w2=texture2D(uN,vec2(q.x*.35,q.y*.02)).rgb;
vec3 gr=mix(vec3(.060,.105,.020),vec3(.150,.168,.052),n1.g*.7+n2.g*.4);gr=mix(gr,vec3(.21,.18,.065),smoothstep(.5,.8,n2.b)*.5);
vec3 so=mix(vec3(.25,.095,.040),vec3(.46,.205,.090),w1.r*.5+w1.g*.6);so=mix(so,vec3(.52,.32,.17),smoothstep(.55,.75,w1.b)*.5);so*=.70+.55*w2.g;vec3 dt=texture2D(uG,vW.xz*.45).rgb,dv=texture2D(uG,q.xy*vec2(.3,.22)).rgb;float cl_=1.-smoothstep(25.,90.,vViewPosition.z);gr*=mix(1.,.30+1.4*dt.r,cl_);so*=mix(1.,.30+1.4*(sl>.3?dv.g:dt.g),cl_);
float k=smoothstep(.17,.36,sl+(n1.g-.5)*.22+(n2.b-.5)*.16);k=max(k,1.-smoothstep(6.8,8.4,vD+(n1.g-.5)*3.));k=max(k,smoothstep(.64,.74,n2.b)*.5);k*=1.-.85*smoothstep(24.,60.,vD);
diffuseColor.rgb=mix(mix(gr,vec3(.045,.075,.018),smoothstep(18.,60.,vD)*.7),so,k)*(.72+.55*n1.r);`}`)};return m},gm=ground(''),fm=ground('far');
  const mesh=(pos,aD,idx,m,cast)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aD',new THREE.Float32BufferAttribute(aD,1));lit(face(idx,g),pos);const o=new THREE.Mesh(g,m);o.receiveShadow=true;o.castShadow=!!cast;scene.add(o);return o};
  const X=[EDGE-.2,7.2,8,8.9,10.2,12,14.3,17];
  for(let a=-240;a<L+320;a+=99)for(const sd of A){const pos=[],aD=[],idx=[];let row=0;for(let s=a;s<=a+99.01;s+=3,row++){for(const x of X){at(s,sd*x,O);const X0=O.x,Z0=O.z,e=rise(s,sd*x,X0,Z0);pos.push(X0,e+HILL.h(X0,Z0)-(x<7?.05:0),Z0);aD.push(x)}if(row)for(let i=0;i<X.length-1;i++){const b=(row-1)*X.length+i,c=b+X.length;idx.push(b,c,b+1,b+1,c,c+1)}}mesh(pos,aD,idx,gm,1)}
  // a grid for the slopes beyond, fine enough for gullies; it dives under the strips beside the road
  const R=street.road,cell=6,tile=96,tiles=new Set();for(let s=-230;s<L+310;s+=20)for(const x of[-95,-48,0,48,95]){at(s,x,O);tiles.add(Math.floor(O.x/tile)+','+Math.floor(O.z/tile))}
  const near=(x,z)=>{let b=1e18,k=0;for(let i=0;i<street.n;i+=2){const d=(R[i][0]-x)**2+(R[i][1]-z)**2;if(d<b){b=d;k=i}}const o=at(k*street.step,0,{}),ds=(x-o.x)*o.dx+(z-o.z)*o.dz,p=at(k*street.step+ds,0,{});return[k*street.step+ds,(x-p.x)*p.dz-(z-p.z)*p.dx,Math.sqrt(b)]};
  for(const t of tiles){const[tx,tz]=t.split(',').map(Number),pos=[],aD=[],idx=[],n=tile/cell;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=tx*tile+i*cell,z=tz*tile+j*cell,[s,xr,far]=near(x,z),d=Math.max(Math.abs(xr),far*.72);let y=rise(s,Math.sign(xr||1)*d,x,z)+HILL.h(x,z);if(d<15.6)y-=d<11?5:2.6;pos.push(x,y,z);aD.push(d);if(i&&j){const c=j*(n+1)+i;idx.push(c-n-2,c-1,c-n-1,c-n-1,c-1,c)}}mesh(pos,aD,idx,gm,1)}
  {const pos=[],aD=[],idx=[];for(let j=0;j<D.nz;j++)for(let i=0;i<D.nx;i++){const x=D.x0+i*D.cell,z=D.z0+j*D.cell;let m=1e9;for(let k=0;k<street.n;k+=6)m=Math.min(m,(R[k][0]-x)**2+(R[k][1]-z)**2);m=Math.sqrt(m);pos.push(x,D.h[j*D.nx+i]-(m<78?26:m<130?3:.5),z);aD.push(m);if(i&&j){const c=j*D.nx+i;idx.push(c-D.nx-1,c-1,c-D.nx,c-D.nx,c-1,c)}}const o=mesh(pos,aD,idx,fm);o.frustumCulled=false}
  // ---- cloud lying in the valleys
  {const tx=canvasTex(512,512,(g,W)=>{const q=rng(5);for(let i=0;i<240;i++){const x=q()*W,y=q()*W,z=36+q()*90,a=g.createRadialGradient(x,y,0,x,y,z);a.addColorStop(0,'rgba(255,255,255,.17)');a.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=a;for(const u of[-W,0,W])for(const v of[-W,0,W]){if(x+u+z<0||x+u-z>W||y+v+z<0||y+v-z>W)continue;g.save();g.translate(u,v);g.fillRect(x-z,y-z,z*2,z*2);g.restore()}}},{repeat:true});
    const fogm=new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,opacity:.8,vertexColors:true,side:THREE.DoubleSide,color:0xe6ecee});for(const[alt,sc]of[[-34,520],[-27,380],[-21,460]]){const g=new THREE.PlaneGeometry(5200,4200,90,72).rotateX(-Math.PI/2),p=g.attributes.position,u=g.attributes.uv,c=[];for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,alt-HILL.h(x,z));u.setXY(i,x/sc+alt,z/sc);let m=1e9;for(let k=0;k<street.n;k+=8)m=Math.min(m,(R[k][0]-x)**2+(R[k][1]-z)**2);c.push(1,1,1,smooth(150,420,Math.sqrt(m)))}g.setAttribute('color',new THREE.Float32BufferAttribute(c,4));const m=new THREE.Mesh(g,fogm);m.frustumCulled=false;m.renderOrder=1;scene.add(m)}}
  // ---- what grows here
  const atlas=leafAtlas(),dep=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:atlas,alphaTest:.42,side:THREE.DoubleSide}),leaf=wind(new THREE.MeshLambertMaterial({map:atlas,color:GREEN,vertexColors:true,alphaTest:.42,side:THREE.DoubleSide,alphaToCoverage:true}),'.010',1),sp=species(),put_={};for(const k in sp)put_[k]=[];
  const hamlet=TOWNS,inTown=(s,p=0)=>hamlet.some(h=>Math.abs(s-h[0])<h[1]+p),blocked=(s,x)=>Math.abs(s-BRIDGE[0])<BRIDGE[1]+2||TRACK&&Math.abs(s-area.ford[0])<area.ford[1]+2||LAKE&&x*LAKE.sd>0&&(at(s,x,O),Math.hypot(O.x-LAKE.x,O.z-LAKE.z)<LAKE.r+3)||places().some(p=>x*p.sd>0&&Math.abs(s-p.s)<p.half+5&&Math.abs(x)<p.d*2+8);
  const lod=FINE?1:.55,sow=(k,n,lo,hi,s0=.7,s1=1.3,ok)=>{for(let i=0;i<n*lod;i++){const s=r()*(L+420)-180,u=r(),x=(r()<.5?1:-1)*(lo+(hi-lo)*u*Math.sqrt(u));if(blocked(s,x)||inTown(s)&&Math.abs(x)<17||ok&&!ok(s,x)||Math.abs(x)>8.5&&clear_(s,x)<Math.min(Math.abs(x)*.92,/broad|tall|palm|far/.test(k)?11:8))continue;put_[k].push([s,x,rise(s,x)-.12,r()*6.3,s0+r()*(s1-s0)])}};
  const grove=(f,c)=>(s,x)=>noise(s/f+c,x/f*1.6+c)>.5,wet=(s,x)=>tilt(s,Math.sign(x))<1;
  sow('grass',5200,7.0,26,.6,1.3);sow('reed',1500,8.2,34,.7,1.25,grove(24,3));sow('fern',900,7.2,20,.7,1.5);sow('bush',1500,8.6,52,.7,1.7);sow('bushB',1500,8.6,52,.7,1.7);sow('bamboo',520,10,60,.8,1.35,grove(38,9));sow('bambooB',420,9.4,60,.8,1.3,grove(38,9));sow('banana',620,8.8,42,.8,1.35,(s,x)=>grove(26,20)(s,x)&&wet(s,x));
  sow('broadA',380,12,75,.8,1.6);sow('broadB',420,11,75,.8,1.6);sow('tall',300,11,80,.8,1.35);sow('palm',60,11,40,.8,1.2);sow('far',2600,34,120,.8,1.5);sow('farTall',900,34,120,.8,1.4);
  if(TRACK){for(let s=-100;s<L+200;s+=FINE?1.7:3.4)for(const sd of A){const h=crag(s,sd);if(h<2)continue;const q=r();if(q<.10)put_.fern.push([s,sd*(7.3+r()*.4),h*(.12+r()*.6),r()*6.3,.35+r()*.4]);else if(q<.62)put_.bush.push([s,sd*(8.5+r()*1.4),h-.25,r()*6.3,.55+r()*.7]);else if(q<.86)put_.reed.push([s,sd*(8.4+r()*1.2),h-.1,r()*6.3,.7+r()*.5])}
    for(let i=0;i<3400*lod;i++){const s=r()*L,x=(r()<.5?1:-1)*(3.9+r()*2.8);if(!blocked(s,x)&&!inTown(s,-10))put_[r()<.9?'grass':'fern'].push([s,x,-.05,r()*6.3,(.22+r()*.45)*(Math.abs(x)>5?1.35:1)])}}
  const reach={grass:95,fern:80,reed:130,bush:210,bushB:210,banana:230,bamboo:300,bambooB:300,palm:330,broadA:360,broadB:360,tall:420,far:720,farTall:720};
  for(const k in sp)if(put_[k].length)fixed(scene,sp[k],leaf,put_[k],k=='far'||k=='farTall'||k=='grass'||k=='fern'||k=='reed'?0:dep,reach[k],k!='far'&&k!='farTall'&&k!='grass'&&k!='fern');
  // ---- posts on the falling side, boards at the bends
  const kpost=build([box(.24,.72,.24,0,.36,0,0xe9e6da),box(.25,.2,.25,0,.62,0,0xb8232a),box(.25,.12,.25,0,.2,0,0xb8232a)]),pl=[];for(let s=-100;s<L+100;s+=2.6)for(const sd of A)if(tilt(s,sd)<-1.2&&Math.abs(s-BRIDGE[0])>BRIDGE[1]+1&&!inTown(s,-20)&&(!TRACK||Math.abs(s-area.ford[0])>area.ford[1]+2)&&r()<(TRACK?.62:.93))pl.push([s,sd*6.35,r()<.05?-.3:-.06,(r()-.5)*.2]);const vm=()=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85});fixed(scene,kpost,vm(),pl);
  const bend=s=>{const a=at(s,0,{}).yaw,b=at(s+24,0,{}).yaw;return Math.atan2(Math.sin(b-a),Math.cos(b-a))},plate=(t,w,h,b,f,s,x,yaw,y=1.5,z=110)=>{const o=at(s,x),m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:P.board(t,768,Math.round(768*h/w),b,f,z),side:THREE.DoubleSide}));m.position.set(o.x,y,o.z);m.rotation.y=o.yaw+yaw;m.castShadow=true;scene.add(m);for(const k of A)bag.box('plain',s,at(s+.04,x+k*w*.38),-1.5,y+h/2,.07,.07,[.45,.42,.38])};
  const TX=['সামনে বাঁক • হর্ন দিন','খাড়া ঢাল • গিয়ার কমান','পাহাড়ি রাস্তা, আস্তে চালান','একটু ভুল, সারা জীবনের কান্না','ব্রেক দেখে নিন ওস্তাদ'];let last=-200,nb=0;for(let s=90;s<L-80;s+=6)if(Math.abs(bend(s+22))>.55&&s-last>120&&!inTown(s)&&!blocked(s,7)){last=s;plate(TX[nb%5],2.2,.8,nb%2?'#e9b71c':'#a3161b',nb%2?'#15130f':'#fff6d8',s,6.9,Math.PI-.12);nb++}
  // ---- steel panel bridge over the stream
  if(TRACK){crossing(scene,BRIDGE,(pos,aD,idx)=>mesh(pos,aD,idx,gm,1),(s,x)=>rise(s,x));plate('কাঠের ব্রিজ • একবারে একটা গাড়ি',2.7,.8,'#f0ead8','#a3161b',BRIDGE[0]-22,6.7,Math.PI);plate('ঝিরি • গিয়ার কমান',2.0,.8,'#e9b71c','#15130f',area.ford[0]-26,6.7,Math.PI);river(scene,area.ford[0],area.ford[1],.13,1,(s,x)=>rise(s,x));cliffs(scene,crag,L);if(LAKE)still(scene,LAKE);rocks(scene,crag,r,L,rise);stageGates(scene)}
  else{const p=[],G=0x6f7f78,[bs,bl]=BRIDGE;for(const sd of A){const x=sd*(KERB+1.15);for(const y of[.15,1.55])p.push(box(.12,.12,bl*2,x,y,0,G,{k:CHROME}));for(let k=-bl;k<bl;k+=2.6){p.push(bar([x,.15,k],[x,1.55,k],.05,G),bar([x,1.55,k],[x,.15,k+1.3],.035,G),bar([x,.15,k+1.3],[x,1.55,k+2.6],.035,G),bar([x,1.4,k],[x+sd*.7,-.2,k],.03,G))}}
    p.push(box(KERB*2+2.6,.3,bl*2,0,-.22,0,0x4a4a46),[-bl,bl].map(z=>box(KERB*2+4,5.5,1.6,0,-2.95,z*1.02,0x8d8a82)));for(let k=-bl+.2;k<bl;k+=.42)p.push(box(KERB*2+1.9,.035,.36,0,.012+(Math.round(k*10)%3)*.004,k,[0x6d5a44,0x5d4c3a,0x77644e][Math.abs(Math.round(k*7))%3],S));
    const o=at(bs,0),m=new THREE.Mesh(build(p.flat(9)),vm());m.position.set(o.x,.02,o.z);m.rotation.y=o.yaw;m.castShadow=m.receiveShadow=true;scene.add(m);plate('স্টিল ব্রিজ • একবারে একটা ট্রাক',2.6,.7,'#f0ead8','#a3161b',bs-19,6.9,Math.PI);
    const q=[],aD=[],ix=[];let k=0;for(let x=-70;x<=70;x+=4,k++){for(const w of[-3.4,3.4]){const e=at(bs+w+Math.sin(x/11)*1.5*smooth(8,30,Math.abs(x)),x);q.push(e.x,-6.35,e.z);aD.push(0)}if(k)ix.push(k*2-2,k*2,k*2-1,k*2-1,k*2,k*2+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));face(ix,g);const w=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x5c6a5a,roughness:.1,metalness:.1,side:THREE.DoubleSide}));w.receiveShadow=true;scene.add(w);
    const rk=[];for(let i=0;i<90;i++){const x=(r()<.5?1:-1)*(7+r()*42);rk.push([bs+(r()-.5)*12,x,-6.5,r()*6,.4+r()*1.3])}fixed(scene,new THREE.IcosahedronGeometry(.8,1).scale(1,.62,1.2),new THREE.MeshLambertMaterial({color:0x7d7a72}),rk)}
  // ---- bamboo houses on stilts, in small paras above and below the road
  const hl=[[],[]];
  for(const[c,w]of[...hamlet,...(TRACK?[[420,60],[880,40],[2150,45],[2900,50]]:[[760,45],[1900,60],[3000,40]])])for(let i=0;i<13;i++){const s=c+(r()-.5)*w*2.3,sd=r()<.5?1:-1,x=sd*(17+r()*34);if(clear_(s,x)<Math.min(15,Math.abs(x)*.9)||blocked(s,x)||hl.flat().some(q=>Math.hypot(q[0]-s,q[1]-x)<13))continue;const e=[-4,4].flatMap(a=>[-4,4].map(b=>rise(s+a,x+b))),y=Math.max(...e);if(y-Math.min(...e)>4.6)continue;hl[i&1].push([s,x,y-.9,sd>0?-Math.PI/2:Math.PI/2,.95+r()*.15])}{const mw=lam(mats.cane.map),mr=[lam(mats.tin.map,{side:THREE.DoubleSide}),lam(thatch())];hl.forEach((l,i)=>{if(!l.length)return;const[f,w,t]=stiltHouse(i);fixed(scene,f,vm(),l,null,420);fixed(scene,w,mw,l,null,420);fixed(scene,t,mr[i],l,null,420)})}
  // ---- the little bazaars: plank and tin shops whose backs hang over the slope
  for(const[c,w]of hamlet)for(const sd of A){const row=[];for(let s=c-w*.72;s<c+w*.72;s+=3.75){if(r()<.36||noise(s/11,sd*7+c)<.34||blocked(s,sd*8)||blocked(s+4,sd*8)||TRACK&&r()<.35)continue;const x=sd*(6.9+r()*.8),p=(a,y,z)=>{const e=at(s+a,x+sd*z);return[e.x,y,e.z]},o=at(s+1.8,x+sd*2),N=[-o.dz*sd,0,o.dx*sd],k=r()*16|0,uv=[(k%8)/8+.002,k<8?.504:.004,(k%8+1)/8-.002,k<8?.996:.496],a0=sd>0?0:3.6,a1=sd>0?3.6:0,m=r()<.6?'cane':'tin',q={s,x,m,k};row.push(q);
    {const h=(s*3|0)%7;if(h<4&&![1,4,7,10].includes(k))post(s+1.8,x-sd*.42,{y:h==3?.45:-.0,pose:h==3?1:0,yaw:-sd*1.57+(h-1)*.25,k:[1,2,0,3][h]})}
    bag.q('shop',s,p(a0,.05,-.03),p(a1,.05,-.03),p(a1,2.6,-.03),p(a0,2.6,-.03),N,uv,.75,1);if(r()<.72){const g=r()*64|0;bag.q('sign',s,p(a0,2.6,-.3),p(a1,2.6,-.3),p(a1,3.4,-.2),p(a0,3.4,-.2),N,[(g%4)/4+.002,1-((g/4|0)+1)/16+.001,(g%4+1)/4-.002,1-(g/4|0)/16-.001])}
}
    row.forEach((q,i)=>dokan(bag,{...q,sd,seed:q.s|0,stilts:1,open:[!row[i-1]||q.s-row[i-1].s>4,!row[i+1]||row[i+1].s-q.s>4],gy:(a,z)=>rise(q.s+a,q.x+sd*z)}))}
  // ---- roadside stalls: pineapples, bananas and green coconuts on bamboo benches
  {const st=k=>{const p=[box(1.0,.06,2.2,0,.78,0,0xa8874e,S),box(1.5,.07,2.7,.1,2.15,0,k?0x9a7f4c:0x3f6fa8,{...S,rz:-.12})];for(const x of[-.45,.45])for(const z of[-1,1])p.push(bar([x,-1,z],[x,2.2,z],.035,0x8a6d3f));for(let i=0;i<26;i++){const x=-.36+(i%4)*.23,z=-.95+(i>>2)*.3,y=.92+(i%3)*.03;if(k||i<14)p.push(ball(.095,x,y,z,[0xc98a22,0xb06a1c,0x9a8a2a][i%3],1,1.45,1,{n:7,q:5}),{g:new THREE.ConeGeometry(.075,.2,5),c:0x4a7a34,k:SOFT,m:mtx(x,y+.2,z)});else p.push(ball(.12,x,y-.02,z,0x5f9a3a,1,1.1,1,{n:7,q:5}))}for(let i=0;i<14;i++)p.push(ball(.05,.3+(i%2)*.09,1.72-(i>>1)*.07,.7+(i%3)*.05,0xe0bf2a,.8,1.9,.8,{n:6,q:4}));return build(p)},l=[[],[]];for(let s=170;s<L-60;s+=120+r()*110){const sd=tilt(s,1)<tilt(s,-1)?1:-1;if(blocked(s,sd*7)||inTown(s))continue;const u=l[r()*2|0];u.push([s,sd*7.0,0,sd>0?0:Math.PI]);u.push([s+2.8,sd*7.05,0,sd>0?0:Math.PI])}l.forEach((q,i)=>q.length&&fixed(scene,st(i),vm(),q))}
  {const q=rng(78),st=[];for(const[c,w]of hamlet)for(const sd of A)for(let s=c-w*.6;s<c+w*.6;s+=TRACK?26+q()*20:15+q()*16){if(blocked(s,sd*7)||blocked(s,sd*5))continue;st.push([s,sd*(TRACK?5.9:6.0),[0,7,1,5,4,6][q()*6|0]])}makeStalls(scene,st);dirt(scene,{lane:(s,sd)=>blocked(s,sd*6),bazaar:s=>inTown(s)})}
  // the gate at the top
  {const s=L-46,p=[];for(const k of A)p.push(box(.7,6,.7,k*6.4,2.9,0,0xb58a4a,S),{g:new THREE.ConeGeometry(.7,1.2,4,1).rotateY(.785),c:0x9a2a20,m:mtx(k*6.4,6.5,0)});p.push(box(13.6,1.7,.4,0,5.2,0,0x7a4a26,S));const o=at(s,0),m=new THREE.Mesh(build(p),vm());m.position.set(o.x,0,o.z);m.rotation.y=o.yaw;m.castShadow=true;scene.add(m);for(const k of A){const q=new THREE.Mesh(new THREE.PlaneGeometry(11.6,1.3),new THREE.MeshLambertMaterial({map:P.board(TRACK?'দার্জিলিং পাড়া • কেওক্রাডং ট্রেইল':'মেঘের রাজ্যে স্বাগতম • সাজেক',1024,116,'#0b5a3a','#ffe06a',92)}));const e=at(s-k*.23,0);q.position.set(e.x,5.2,e.z);q.rotation.y=o.yaw+(k>0?Math.PI:0);scene.add(q)}}
  const marks=buildPlaces(scene);bag.build(mats,scene);roadMesh(scene);decorate(scene,(s,sd)=>blocked(s,sd*7)||inTown(s));return{lane:()=>false,mats,marks}}
