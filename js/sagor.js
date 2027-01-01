// The Marine Drive south of Cox's Bazar: real road, real shoreline and real hills. This file: land, sand, surf and what grows there; saikat.js puts the people's things on it.
import * as THREE from 'three';
import {rng,clamp,lerp,smooth,noise} from './util.js';
import {street,at,KERB,setLift,area} from './street.js';
import {Bag,T,worn,roadMesh,plantPalms} from './city.js';
import {SOFT,FINE,ENV} from './parts.js';
import {dirt} from './dirt.js';
import {clearProps,stalls,fixed,wind} from './props.js';
import {places} from './landmarks.js';
import {decorate} from './deshi.js';
import {leafAtlas,species} from './flora.js';import {para} from './para.js';
import {G as GT,GREEN,CUT,BUMP,narrow} from './ground.js';
import * as P from './paint.js';
import {saikat,jhau,keya} from './saikat.js';
const O={},A0={},B0={},NEAR=130;let D,BR=[2457,7],LOT=[1500,24,27];
export const SEA=-4.31,TIDE=14;                                 // level of the sea; how far the middle of the tide lies below the high-water line
// the road frame, but far from the road it stops following every bend, so that nothing folds over
export function fr(s,x,o={}){const c=clamp(x,-NEAR,NEAR);at(s,c,o);if(x!==c){at(s-170,0,A0);at(s+170,0,B0);let a=B0.x-A0.x,b=B0.z-A0.z;const l=Math.hypot(a,b);o.x+=b/l*(x-c);o.z-=a/l*(x-c)}return o}
const cr=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
function dem(x,z){const u=clamp((x-D.x0)/D.cell,1,D.nx-3.001),v=clamp((z-D.z0)/D.cell,1,D.nz-3.001),i=u|0,j=v|0,f=u-i,g=v-j,h=D.h,n=D.nx,q=o=>cr(h[o],h[o+1],h[o+2],h[o+3],f);const o=(j-1)*n+i-1;return cr(q(o),q(o+n),q(o+2*n),q(o+3*n),g)}
// metres from the road to the high-water line
export const coast=s=>{const f=clamp(s/street.step,0,street.n-1.001),i=f|0;return lerp(street.coast[i],street.coast[i+1],f-i)};
export const waterAt=s=>coast(s)+TIDE;
const drop=c=>clamp((c-9)*.42,5,17);
// the ground on the sea side, d metres from the middle of the road
export function sand(s,d){const c=coast(s),w=drop(c),b=Math.abs(s-BR[0]);let y=-3.2*smooth(8.3,8.3+w,d);if(d>8.3+w)y-=.55*clamp((d-8.3-w)/Math.max(3,c-8.3-w),0,1)+Math.max(0,d-c)*.04;
  if(d>9&&d<c-1)y+=(noise(s/9,d/7)-.5)*.5*smooth(9,14,d)*smooth(c-1,c-9,d);if(b<16)y=lerp(y,Math.min(y,-4.15),(1-smooth(4,13,b))*smooth(5,8,d));return y}
// the hill side: the height model is a 30 m grid, so its foot is drawn 20 m nearer and may stand as steep as sandy clay does
export function hill(s,x){return x>8&&PAD.length?yard(s,x,slope(s,x)):slope(s,x)}
function slope(s,x){if(x<7.2)return 0;const u=x+20*Math.exp(-(x-7)/34);fr(s,u,O);let h=Math.max(0,dem(O.x,O.z)-1.2);h*=smooth(6.8,30,x);const k=.62+.9*noise(s/33,4.3);h=Math.min(h,(x-7.6)*k*1.35+noise(s/7,x/6)*1.6*smooth(7.6,10,x));
  const l=smooth(LOT[1]+16,LOT[1]-2,Math.abs(s-LOT[0]));h*=1-l*(1-smooth(LOT[2],LOT[2]+16,x));                         // the entrance yard at Himchhari was levelled
  if(h>.4)h+=((noise(s/3.1,x/9)-.5)*1.5+(noise(s/11,x/13)-.5)*3)*smooth(.4,4,h)*smooth(9,14,x);
  const b=Math.abs(s-BR[0]);if(b<40)h=lerp(h,Math.min(h,-3.7+Math.max(0,b-4)*.5+Math.max(0,x-50)*.25),(1-smooth(14,40,b))*smooth(5.6,8,x));return Math.max(h,b<20?-4.2:-.15)}
// level yards for the houses that are really there
let PAD=[];export const pads=l=>{PAD=[];for(const q of l)for(let k=Math.floor((q[0]-30)/40);k<=Math.floor((q[0]+30)/40);k++)(PAD[k]||=[]).push(q)};
const yard=(s,x,h)=>{const l=PAD[Math.floor(s/40)];if(l)for(const[a,b,w,d,y]of l){const e=Math.max(Math.abs(s-a)-w,Math.abs(x-b)-d);if(e<7)h=lerp(y,h,smooth(0,7,e))}return h};
export const rise=(s,x)=>x>0?hill(s,x):sand(s,-x);
export const steep=(s,x)=>(hill(s,x+1.5)-hill(s,x-1.5))/3;
// ---- the shore, in one material: dry sand, damp sand, the glassy sheet the last wave left, and the sea itself. aS: metres along the road, metres seaward of mean water, metres from the road
const WAVE=`uniform float uT;varying vec3 vS;varying vec3 vW;
float hS(float n){return fract(sin(n*12.9898)*43758.5453);}float nS(float x,float k){float i=floor(x),f=x-i;f=f*f*(3.-2.*f);return mix(hS(i+k*57.31),hS(i+1.+k*57.31),f);}
float bend(float s){return .42*sin(s*.0173+1.)+.30*sin(s*.0411)+.16*sin(s*.097+2.);}
float X_(float u){return u>0.?u/(15.+.07*u):u/15.;}float ph(float s,float u){return X_(u)+uT/7.5+bend(s)*(.35+.65*smoothstep(0.,160.,u));}
float size(float s,float u,float k){return smoothstep(-4.,26.,u)*(1.-.55*smoothstep(110.,330.,u))*(1.-smoothstep(500.,900.,u))*(.42+.75*nS(s/46.+k*3.7,k));}
float form(float f){return f<.55?exp(-f*6.5):max(exp(-f*6.5),pow(smoothstep(.72,1.,f),2.));}
`;
function shore(){const nt={value:P.noiseTex()},m=new THREE.MeshLambertMaterial();m.customProgramCacheKey=()=>'shore'+FINE;m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:ENV.t,uN:nt,uG:{value:GT.value},uWet:ENV.wet,uMir:ENV.mir,uNight:ENV.night});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aS;'+WAVE).replace('#include <begin_vertex>',`#include <begin_vertex>
vS=aS;{float u=aS.y;if(u>-3.&&u<520.){float p=ph(aS.x,u),k=floor(p);transformed.y+=.78*size(aS.x,u,k)*form(p-k)*smoothstep(-3.,8.,u);}}vW=transformed;`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uN,uG;uniform float uWet,uMir,uNight;float sky_=0.,glt_=0.,mr_=0.;vec3 nN=vec3(0.,1.,0.);'+WAVE).replace('#include <color_fragment>',`
float s=vS.x,u=vS.y,z_=vViewPosition.z,nr=1.-smoothstep(25.,90.,z_);vec3 a=texture2D(uN,vW.xz*.11).rgb,b=texture2D(uN,vW.xz*.017).rgb,c=texture2D(uN,vW.xz*.63).rgb;float gr=texture2D(uG,vW.xz*.7).g;
// the last wave: how far up the sand its edge has run
float t0=uT/7.5+bend(s)*.35,k0=floor(t0),f0=t0-k0,t1=t0*.83+.37+.2*sin(s*.031),k1=floor(t1),f1=t1-k1;
float R0=6.+9.5*nS(s/38.,k0),R1=4.+8.*nS(s/29.+9.,k1+.5);float up0=smoothstep(0.,.26,f0)*(1.-smoothstep(.24,1.,f0)),up1=smoothstep(0.,.26,f1)*(1.-smoothstep(.24,1.,f1));
float lob=(nS(s/6.3,3.)-.5)*3.6+(nS(s/2.1,5.)-.5)*1.1+(a.r-.5)*1.6;float e0=2.-R0*up0+lob*up0,e1=2.-R1*up1-lob*.8*up1,E=min(e0,e1);
float hw=u+${TIDE}.+(b.g-.5)*9.+(a.g-.5)*3.;
float c2=texture2D(uN,vW.xz*1.7).r;vec3 dry=mix(vec3(.212,.182,.138),vec3(.302,.264,.206),b.r*.6+a.b*.5)*(.66+.66*gr);dry*=1.-.20*smoothstep(.50,.72,c2*.6+a.r*.4)*nr;dry*=.90+.2*c.g;                 // foot marks and crumbs
float tr=0.;for(int i=0;i<3;i++){float q=float(i),c0=-${TIDE}.+6.+q*4.3+sin(s*.011+q*2.)*3.+sin(s*.037+q)*1.1;tr=max(tr,smoothstep(.24,.12,abs(abs(u-c0)-.78)));}  // quad bikes and jeeps have been along
float line=smoothstep(.9,.0,abs(hw-(nS(s/9.,2.)-.5)*3.))*smoothstep(.50,.62,a.r*.5+c.b*.5);dry=mix(dry,vec3(.075,.058,.036),line*.75);                          // weed and shell at the last tide's edge
vec3 damp=mix(vec3(.150,.122,.086),vec3(.205,.170,.122),a.b)*(.72+.5*gr);float wt=max(smoothstep(-2.5,6.,hw),uWet*.85);vec3 col=mix(dry,damp,wt);col*=1.-.26*tr*(1.-smoothstep(-11.,-6.,u));
float rip=texture2D(uN,vec2(s*.055,u*.33)).g;float film=smoothstep(-15.,-5.,u+(rip-.5)*6.+(b.b-.5)*5.);film=max(film,uWet*.35*smoothstep(.45,.6,b.g));col*=1.-.38*film;sky_=film*.62;mr_=film*.75;
float w=smoothstep(E-.10,E+.35,u),dep=max(0.,u-E);
if(w>0.){float p=ph(s,u),k=floor(p),f=p-k,e=.8,A=size(s,u,k);float pe=ph(s,u+e),ke=floor(pe);float h0=A*form(f),h1=size(s,u+e,ke)*form(pe-ke);float sl=clamp((h1-h0)/e*.78,-.55,.55)*smoothstep(0.,10.,u)*(1.-smoothstep(180.,420.,u));
vec2 q=vec2(s,u);float far=smoothstep(60.,420.,z_);vec3 r1=texture2D(uN,q*vec2(.045,.085)+vec2(uT*.006,uT*.030)).rgb,r2=texture2D(uN,q*vec2(.013,.031)-vec2(uT*.003,-uT*.009)).rgb,r3=texture2D(uN,q*vec2(.21,.33)+vec2(-uT*.03,uT*.05)).rgb;
vec3 sea=mix(vec3(.150,.140,.098),vec3(.088,.122,.098),smoothstep(6.,120.,u+(r2.g-.5)*70.));sea=mix(sea,vec3(.052,.100,.098),smoothstep(110.,700.,u));sea*=.72+.56*r2.r;sea+=vec3(.030,.040,.026)*smoothstep(.1,.6,h0)*smoothstep(.0,-.2,sl);
vec3 thin=mix(col*.80,sea,smoothstep(.0,15.,dep));
// white water: each crest breaks in its own places, further in more of it does
float wy=u+(r2.b-.5)*14.,br=smoothstep(.0,.16,nS(s/52.+k*5.3,k*1.7)*.75+nS(s/15.,k*2.3)*.25-mix(-.12,.78,smoothstep(34.,150.,wy)))*smoothstep(-6.,3.,u);
float lace=smoothstep(.36,.60,r1.r*.45+r3.g*.55),bubb=smoothstep(.44,.66,r1.g*.5+r3.r*.5);
float head=smoothstep(.90,.955,f+(r3.b-.5)*.05)+exp(-f*13.),tail=exp(-f*(2.6+2.2*smoothstep(20.,90.,u)));float fo=br*clamp(head*(.55+.75*lace)+tail*lace*.80,0.,1.);
fo=max(fo,bubb*.55*smoothstep(46.,8.,u)*smoothstep(1.,8.,dep)*(.35+.65*r2.g));fo=max(fo,step(.0,u-150.)*smoothstep(.985,1.,f)*smoothstep(.70,.80,nS(s/21.+k,k*3.1))*(1.-smoothstep(300.,460.,u))*.8);
float edge=smoothstep(1.5+1.4*a.g,.1,dep)*(.45+.55*lace);fo=max(fo,edge*.92);fo=max(fo,smoothstep(.55,.66,r3.g*.6+r1.b*.4)*.6*smoothstep(12.,1.,dep));fo*=w;
thin=mix(thin,vec3(.80,.82,.79)*(.80+.25*r3.r),clamp(fo,0.,1.));col=mix(col,thin,w);
vec2 rp=(vec2(r1.r-.5,r1.g-.5)*.30+vec2(r3.r-.5,r3.g-.5)*.34*(1.-far))*smoothstep(2.,26.,dep)*(1.-.55*far);nN=normalize(vec3(rp.x,1.,rp.y-sl));sky_=mix(sky_,(.80-.16*smoothstep(8.,60.,u)*(1.-smoothstep(200.,900.,u)))*(1.-clamp(fo*1.2,0.,1.)),w);mr_=mix(mr_,.85*smoothstep(26.,4.,dep)*(1.-fo),w);glt_=w*(1.-fo);}
glt_=max(glt_,film*.7);diffuseColor.rgb=col;`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{at_n}`.replace('{at_n}',`{vec2 n_=nN.xz;normal=normalize(normal+(viewMatrix*vec4(AX.x*n_.x+AX.z*n_.y,0.,AX.y*n_.x+AX.w*n_.y,0.)).xyz);}`)).replace('#include <opaque_fragment>',`
{vec3 V=normalize(vViewPosition);float nv=max(dot(V,normal),.02),F=.03+.97*pow(1.-nv,4.2);float up_=clamp((vec4(reflect(-V,normal),0.)*viewMatrix).y,0.,1.);vec3 S=fogColor*mix(vec3(1.18),vec3(.50,.66,.86),smoothstep(.02,.62,up_)*(1.-uNight*.5));vec3 L=vec3(0.);
#if NUM_DIR_LIGHTS > 0
L=directionalLights[0].direction;vec3 lw=(vec4(L,0.)*viewMatrix).xyz,rw=(vec4(reflect(-V,normal),0.)*viewMatrix).xyz;float low=smoothstep(.45,.15,lw.y);
S+=low*(1.-uNight)*vec3(.62,.27,.06)*pow(max(dot(normalize(rw.xz+1e-4),normalize(lw.xz+1e-4)),0.),4.)*exp(-max(rw.y,0.)*4.);
float sp=max(dot(normalize(V+L),normal),0.);outgoingLight+=directionalLights[0].color*glt_*(pow(sp,420.)*1.6+pow(sp,60.)*.045)*(1.-.7*uWet);
#endif
outgoingLight=mix(outgoingLight,S,clamp(F*sky_,0.,1.));}
#include <opaque_fragment>
gl_FragColor.a=1.-.98*uMir*mr_;`).replace('#include <fog_fragment>',`if(fogFar<600.){
#include <fog_fragment>
gl_FragColor.rgb+=uNight*vec3(.020,.021,.025)*smoothstep(60.,420.,length(vViewPosition));if(fogFar<140.)gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(80.,240.,length(vViewPosition)));}else{float fd=length(vViewPosition),ff=smoothstep(fogNear,fogFar*.86,fd);ff=max(ff,(1.-exp(-max(fd-40.,0.)/420.))*.30);vec3 fc=fogColor*1.2;
#if NUM_DIR_LIGHTS > 0
{vec3 lw=(vec4(directionalLights[0].direction,0.)*viewMatrix).xyz,vw=(vec4(-vViewPosition,0.)*viewMatrix).xyz;fc+=smoothstep(.45,.15,lw.y)*(1.-uNight)*vec3(.55,.24,.05)*pow(max(dot(normalize(vw.xz+1e-4),normalize(lw.xz+1e-4)),0.),3.);}
#endif
gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,ff);}`);
  // the axes along and across the shore, for tilting the water's surface
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aX;varying vec4 AX;').replace('#include <begin_vertex>','#include <begin_vertex>\nAX=vec4(aX.x,aX.y,-aX.y,aX.x);');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 AX;')};return m}
const geom=(at_,idx)=>{const g=new THREE.BufferGeometry();for(const k in at_)g.setAttribute(k,new THREE.Float32BufferAttribute(...at_[k]));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();return g};
function sea(scene,L){const m=shore(),U=FINE?[-22,-18,-14,-10,-6,-2,1,4,7,10,13,16,19,22,25,28,31,34,37,40,43,46,50,54,58,62,66,70,74,79,84,90,96,103,110,120,132,148,170,200,240,300,400,560,800,1100,1500,2100]:[-22,-15,-9,-3,2,6,10,14,18,22,26,30,35,40,45,50,56,62,69,76,84,94,106,124,150,200,300,500,900,1500,2100];
  const run=(a,b,ds)=>{const pos=[],aS=[],aX=[],idx=[];let row=0,n=0;for(let s=a;s<=b+.01;s+=ds,row++){const c=coast(s),w=drop(c),wl=waterAt(s),X=[6.4,7.4,8.3,8.3+w*.2,8.3+w*.4,8.3+w*.6,8.3+w*.8,8.3+w],e=8.3+w;for(let i=1;i<=5;i++)X.push(lerp(e,wl-22.01,i/5));for(const u of U)X.push(wl+u);n=X.length;
      for(const d of X){fr(s,-d,O);const u=d-wl;pos.push(O.x,u>-1?SEA+Math.min(0,0)-.0:sand(s,d)-(d<6.7?.05:0),O.z);aS.push(s,u,d);aX.push(O.dx,O.dz)}
      if(row)for(let i=0;i<n-1;i++){const p=(row-1)*n+i,q=p+n;idx.push(p,p+1,q,q,p+1,q+1)}}
    const g=geom({position:[pos,3],aS:[aS,3],aX:[aX,2]},idx),o=new THREE.Mesh(g,m);o.receiveShadow=true;o.name='shore';scene.add(o)};
  for(let s=-1500;s<-101;s+=200)run(s,s+200,25);const ds=FINE?4:6;for(let s=-100;s<L+100;s+=96)run(s,s+96,ds);const e=-100+Math.ceil((L+200)/96)*96;for(let s=e;s<e+1500;s+=200)run(s,s+200,25)}
// ---- the hills
function land(scene,L){const nt={value:P.noiseTex()};const mat=far=>{const m=new THREE.MeshLambertMaterial();m.customProgramCacheKey=()=>'pahar'+far+FINE;m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uN:nt,uG:{value:GT.value},uWet_:ENV.wet});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aH;varying vec3 vH,vW,vN_;').replace('#include <begin_vertex>','#include <begin_vertex>\nvH=aH;vW=position;vN_=normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uN,uG;uniform float uWet_;varying vec3 vH,vW,vN_;\n'+(far?'':CUT())).replace('#include <color_fragment>',`
vec3 n1=texture2D(uN,vW.xz*.11).rgb,n2=texture2D(uN,vW.xz*.013).rgb,n3=texture2D(uN,vW.xz*.047+.3).rgb;float sl=1.-normalize(vN_).y;
vec3 can=mix(vec3(.022,.046,.014),vec3(.084,.124,.034),n2.r*.5+n3.g*.55);can*=.45+1.1*smoothstep(.32,.68,n3.b*.55+n1.b*.45);can=mix(can,vec3(.125,.128,.050),smoothstep(.54,.68,n2.b)*.5);
${far?'diffuseColor.rgb=mix(can,vec3(.235,.165,.090)*(.6+.7*n1.g),smoothstep(.60,.70,n2.g*.5+n3.r*.3+sl*.5)*.55)*(.6+.8*n1.g);'
:`vec3 n4=texture2D(uN,vW.xz*.47).rgb,d=texture2D(uG,vW.xz*.45).rgb;float H_=0.;
vec3 gs=mix(vec3(.050,.076,.020),vec3(.128,.140,.046),n1.g*.5+n4.b*.5);gs=mix(gs,vec3(.190,.160,.080),smoothstep(.50,.66,n2.g*.4+n1.b*.35+n4.g*.25)*.7);gs*=.30+1.40*d.r;
vec3 so=mix(vec3(.225,.170,.105),vec3(.345,.275,.180),n4.g*.6+n1.g*.4)*(.35+1.3*d.g)*(1.-.4*uWet_);
so=mix(so,mix(vec3(.265,.212,.146),vec3(.395,.332,.240),n4.g*.6+n1.g*.4)*(.62+.8*d.g)*(1.-.4*uWet_),1.-smoothstep(6.6,12.5,vH.z+(n1.g-.5)*7.+(n4.r-.5)*3.));
float yel=smoothstep(.42,.60,n2.r);vec3 ct=cutEarth(vec4(vH.x,vW.y,max(vH.y,0.),9.),vViewPosition.z,H_);ct=mix(ct,ct*vec3(1.02,1.38,1.60),.55+.35*yel);
float worn_=1.-smoothstep(6.4,9.2,vH.z+(n1.g-.5)*3.+(n4.r-.5)*2.);worn_=max(worn_,1.-smoothstep(${LOT[2]-3}.,${LOT[2]+3}.,vH.z+(n1.r-.5)*8.+smoothstep(${LOT[1]-3}.,${LOT[1]+13}.,abs(vH.x-${LOT[0]}.)+(n1.g-.5)*22.+(n3.r-.5)*26.+(n4.r-.5)*7.)*40.));
float yard=worn_*(1.-smoothstep(${LOT[1]-2}.,${LOT[1]+12}.,abs(vH.x-${LOT[0]}.)+(n1.g-.5)*16.))*(1.-smoothstep(${LOT[2]-3}.,${LOT[2]+3}.,vH.z));
vec3 c=mix(gs,so,max(worn_*mix(.60,.96,max(yard,smoothstep(7.5,11.,vH.z+(n4.r-.5)*4.+(n1.g-.5)*5.))),smoothstep(.62,.72,n2.b*.6+n1.r*.4)*.5));c=mix(c,can,smoothstep(26.,70.,vH.z)*.85);
float st=smoothstep(.20,.42,sl+(n1.g-.5)*.26+(n3.b-.5)*.34+(n2.g-.5)*.2)*(1.-.75*smoothstep(30.,75.,vH.z));if(yard>.01){vec2 q=vec2(vH.x-${LOT[0]}.,vH.z);float tr=0.;for(int i=0;i<5;i++){float k=float(i),w=q.x-(-19.+k*8.6)-(q.y-8.)*(.55-.24*k)-sin(q.y*.32+k*2.)*.9;tr=max(tr,smoothstep(.20,.06,abs(abs(w)-.72))*(.45+.8*n4.g));}
 c*=1.-yard*(.30*tr+.34*smoothstep(.54,.66,n3.g*.6+n1.b*.4)+.30*smoothstep(.60,.68,n4.r*.45+n1.g*.55));c=mix(c,vec3(.33,.27,.19)*(.7+.5*n4.g),yard*.35*smoothstep(.56,.66,n1.r*.5+n3.b*.5));c=mix(c,gs*.9,yard*.55*smoothstep(.60,.68,n3.r*.5+n1.r*.5)*smoothstep(12.,19.,vH.z));}
diffuseColor.rgb=mix(c,ct,st)*(.74+.5*n1.r);`}`);if(!far&&FINE)s.fragmentShader=s.fragmentShader.replace('float H_=0.;','').replace('vec3 n1=texture2D(uN,vW.xz*.11).rgb,n2','float H_=0.;vec3 n1=texture2D(uN,vW.xz*.11).rgb,n2').replace('#include <normal_fragment_maps>',BUMP('H_*st',60))};return m},nm=mat(''),fm=mat('far');
  const run=(X,a,b,ds,m,low)=>{const pos=[],aH=[],idx=[],n=X.length;let row=0;for(let s=a;s<=b+.01;s+=ds,row++){X.forEach((x,i)=>{const h=hill(s,x);fr(s,x,O);pos.push(O.x,h-(i<low?(low-i)*1.2:x<6.7?.06:0),O.z);aH.push(s,h,x)});if(row)for(let i=0;i<n-1;i++){const p=(row-1)*n+i,q=p+n;idx.push(p,q,p+1,p+1,q,q+1)}}const o=new THREE.Mesh(geom({position:[pos,3],aH:[aH,3]},idx),m);o.receiveShadow=true;o.castShadow=m==nm;scene.add(o)};
  const N=FINE?[6.4,7,7.6,8.2,8.9,9.7,10.6,11.8,13.2,15,17,19.5,22.5,26,30,35]:[6.4,7.4,8.6,10,12,15,19,24,30,35],M=[29,34,40,47,55,64,75,88,103,120],F=[100,114,135,160,190,230,280,340,420,520,640,800,1000,1250];
  for(let s=-196;s<L+190;s+=98){run(N,s,s+98,FINE?2:3.5,nm,0);run(M,s,s+98,7,nm,1)}for(let s=-900;s<L+900;s+=392)run(F,s,s+392,28,fm,1);
  for(const[a,b]of[[-900,-196],[L+190,L+900]])run([6.4,9,13,20,30,45,70,104],a,b,(b-a)/28,nm,0)}
// ---- the road: Sajek's worn tar, with sand instead of red clay blown along its edges
function tar(scene){narrow(scene);const o=scene.children.find(q=>q.geometry?.attributes.aR),m=o.material,was=m.onBeforeCompile;m.customProgramCacheKey=()=>'cox'+FINE;m.onBeforeCompile=(s,r)=>{was.call(m,s,r);let f=s.fragmentShader;const sub=(a,b)=>{if(!f.includes(a))return console.error('cox road: '+a.slice(0,40));f=f.split(a).join(b)};
    sub('mix(vec3(.205,.115,.058),vec3(.350,.212,.112)','mix(vec3(.250,.200,.138),vec3(.375,.315,.228)');sub('*.85,0.,.8)*(1.-of)','*.62,0.,.62)*(1.-of)');sub('gk*.9)',`gk*.9*(p.x>0.?mix(.12,.72,smoothstep(22.,34.,abs(p.y-${LOT[0]}.))):.30))`);
s.fragmentShader=f};}
// the sea on the little map
export const seaMap=(g,X,s0)=>{for(const[k,c]of[[-34,'#e2d3ac'],[0,'#7fa9ad']]){g.fillStyle=c;g.beginPath();for(let s=s0-150;s<=s0+230;s+=20){at(s,-waterAt(s)-k,O);g.lineTo(...X(O.x,O.z))}for(const s of[s0+230,s0-150]){at(s,-420,O);g.lineTo(...X(O.x,O.z))}g.fill()}};
export function buildSagor(scene){const L=street.length,r=rng(2017),bag=new Bag(),lam=(map,o={})=>new THREE.MeshLambertMaterial({map,vertexColors:true,...o});D=street.dem;BR=area.bridge;clearProps();setLift((s,x)=>Math.abs(x)<7?0:rise(s,x));
  const mats={plain:worn(lam(null)),shop:P.roomy(lam(P.shops())),sign:lam(P.signs()),post:lam(P.posters()),tin:lam(T('corrugated_iron_02_d',1))};
  const homes=street.homes.filter(b=>b[1]>12&&Math.abs(b[0]-LOT[0])>LOT[1]+8).map(([s,x,w,d,a])=>{const c=Math.abs(Math.cos(a)),q=Math.abs(Math.sin(a));return{s,x,w,d,a,hs:(w*c+d*q)/2+1,hx:(w*q+d*c)/2+1,y:0}});pads([]);for(const b of homes)b.y=clamp(hill(b.s,b.x),0,3+b.x*.22);pads(homes.map(b=>[b.s,b.x,b.hs,b.hx,b.y]));
  sea(scene,L);land(scene,L);const inTown=(s,p=0)=>area.towns.some(h=>Math.abs(s-h[0])<h[1]+p);
  const used=saikat(scene,{homes,L,inTown,BR,LOT});const free=(s,x)=>!used.some(q=>Math.abs(q[0]-s)<q[2]&&Math.abs(q[1]-x)<q[3]);
  // ---- what grows here
  const atlas=leafAtlas(),dep=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:atlas,alphaTest:.42,side:THREE.DoubleSide}),leaf=wind(new THREE.MeshLambertMaterial({map:atlas,color:GREEN,vertexColors:true,alphaTest:.42,side:THREE.DoubleSide,alphaToCoverage:true}),'.010',1),sp=species(),pt={};for(const k in sp)pt[k]=[];
  const lod=FINE?1:.55,sow=(k,n,lo,hi,s0,s1,ok)=>{for(let i=0;i<n*lod;i++){const s=r()*(L+360)-160,u=r(),x=lo+(hi-lo)*u*Math.sqrt(u);if(!free(s,x)||Math.abs(s-BR[0])<9||ok&&!ok(s,x))continue;const z=s0+r()*(s1-s0);pt[k].push([s,x,rise(s,x)-.12,r()*6.3,/broad|tall|far|bush/.test(k)?[z*(.82+r()*.4),z*(.76+r()*.5),z*(.82+r()*.4)]:z])}},H=(s,x)=>hill(s,x)>.8,grove=(f,c)=>(s,x)=>noise(s/f+c,x/f*1.6+c)>.5,both=(a,b)=>(s,x)=>a(s,x)&&b(s,x);
  sow('grass',FINE?7000:3600,7.2,26,.6,1.5,(s,x)=>!inTown(s,-10)||x>12);sow('reed',FINE?2300:1100,8.4,34,.6,1.2,both(H,grove(24,3)));sow('fern',FINE?1500:600,8.6,26,.7,1.6,H);sow('bush',2300,9.6,60,.6,1.8,H);sow('bushB',1900,10,66,.7,1.9,H);sow('bamboo',300,14,70,.8,1.3,both(H,grove(38,9)));sow('banana',260,10,40,.8,1.3,(s,x)=>inTown(s,60)&&grove(20,2)(s,x));
  sow('broadA',430,13,95,.8,1.7,H);sow('broadB',430,13,95,.8,1.7,H);sow('tall',420,14,100,.8,1.35,H);sow('far',2900,34,128,.9,1.7,H);sow('farTall',1100,34,128,.8,1.4,H);
  const reach={grass:90,fern:80,reed:130,bush:230,bushB:230,banana:230,bamboo:300,broadA:380,broadB:380,tall:440,far:800,farTall:800};for(const k in sp)if(pt[k].length)fixed(scene,sp[k],leaf,pt[k],/^(far|farTall|grass|fern|reed)$/.test(k)?0:dep,reach[k]||260,!/^(far|farTall|grass|fern)$/.test(k));
  // casuarina belts on the sand, screw pine on the bank, coconut palms by the houses
  const J=[],K=[],N=[],belt=s=>clamp((coast(s)-26)/16,0,1)*(noise(s/70,6.2)>.40?1:.18);
  for(let s=-160;s<L+180;s+=FINE?1.7:2.6){const c=coast(s),k=belt(s)*(s>-160&&s<250?1.3:1);if(r()<.62*k){const x=-(11.5+r()*Math.max(3,c-19));if(free(s,x)&&Math.abs(s-BR[0])>12)J.push([s,x,rise(s,x)-.15,r()*6.3,[.8+r()*.45,.72+r()*.62,.8+r()*.45],(r()-.5)*.10])}if(r()<.05&&!inTown(s,-20)){const x=7.9+r()*1.6;if(free(s,x)&&hill(s,x)<1.6)J.push([s,x,rise(s,x)-.1,r()*6.3,.55+r()*.4])}
    if(noise(s/22,3.1)>.56&&r()<(Math.abs(s-LOT[0])<130?.10:.26)){const x=-(8.7+r()*3.4);if(free(s,x)&&Math.abs(s-BR[0])>9)K.push([s,x,rise(s,x)-.1,r()*6.3,.75+r()*.6])}if(inTown(s,20)&&r()<.16){const x=r()<.6?9+r()*30:-(9.5+r()*5);if(free(s,x)&&(x<0||hill(s,x)<5))N.push([s,x,.8+r()*.4])}}
  jhau(scene,J);keya(scene,K);plantPalms(scene,N.map(q=>[...q,rise(q[0],q[1])]));
  // beach morning-glory creeping down the bank
  bag.build(mats,scene);roadMesh(scene);tar(scene);const blocked=(s,x)=>Math.abs(s-BR[0])<BR[1]+2||!free(s,x);
  para(scene,{hill:1,town:inTown,trees:[],y:(s,x)=>rise(s,x),ok:(s,x)=>!blocked(s,x)&&Math.abs(x)<7.1&&!stalls.some(t=>t.x*x>0&&Math.abs(t.s-s)<2.6)});dirt(scene,{lane:(s,sd)=>blocked(s,sd*6),bazaar:s=>inTown(s)});
  const marks=places();decorate(scene,(s,sd)=>blocked(s,sd*7)||inTown(s));return{lane:(s,sd,d=0)=>Math.abs(s-BR[0])<BR[1]+2+d,mats,marks}}
