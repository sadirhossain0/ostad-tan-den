// Ground: photographed grass, soil and stained concrete (Poly Haven, CC0) packed in one picture, r g b; the shaders give the colour.
import * as THREE from 'three';
import {img,noiseTex} from './paint.js';
import {FINE,ENV} from './parts.js';
import {species,leafAtlas} from './flora.js';
import {fixed,wind} from './props.js';
let gt,nz;export const G={get value(){if(!gt){gt=new THREE.Texture(img.ground);gt.wrapS=gt.wrapT=THREE.RepeatWrapping;gt.anisotropy=8;gt.needsUpdate=true}return gt}};
const N={get value(){return nz??=noiseTex()}};
// kind: 'land' fields, 'soil' trodden earth, 'kerb' chipped paint on concrete
export function earth(m,kind){m.customProgramCacheKey=()=>'earth'+kind;m.onBeforeCompile=s=>{s.uniforms.uG={value:G.value};s.uniforms.uN={value:N.value};s.uniforms.uRain=ENV.wet;s.uniforms.uMir=ENV.mir;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vN_;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;vN_=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uG,uN;uniform float uRain,uMir;float pud=0.;varying vec3 vW,vN_;').replace('#include <color_fragment>',{
  land:`#include <color_fragment>
{vec3 d=texture2D(uG,vW.xz*.42).rgb,d2=texture2D(uG,vW.zx*.061+.3).rgb,n=texture2D(uN,vW.xz*.021).rgb,n2=texture2D(uN,vW.xz*.11).rgb;vec3 c=diffuseColor.rgb;c=mix(vec3(dot(c,vec3(.3,.5,.2))),c,.78);c*=mix(vec3(1.06,.96,.78),vec3(.86,1.,.8),n.g);
float far=smoothstep(30.,160.,vViewPosition.z);c*=mix(.42+1.16*d.r,1.,far*.7)*(.55+.9*d2.r)*(.78+.44*n2.g);c=mix(c,vec3(.17,.125,.075)*(.5+d.g),smoothstep(.60,.72,n2.b*.6+n.r*.4)*.6);diffuseColor.rgb=c;}`,
  soil:`#include <color_fragment>
{vec3 d=texture2D(uG,vW.xz*.55).rgb,n=texture2D(uN,vW.xz*.19).rgb,n2=texture2D(uN,vW.xz*.047).rgb;vec3 c=mix(vec3(.115,.088,.060),vec3(.225,.185,.135),n.g)*(.35+1.3*d.g);c=mix(c,mix(vec3(.052,.066,.022),vec3(.135,.118,.056),n.r)*(.22+1.5*d.r),smoothstep(.50,.60,n2.g*.45+n.b*.35+d.r*.2)*.85);c=mix(c,vec3(.30,.28,.24)*(.4+d.b),smoothstep(.62,.68,n2.b*.5+n.r*.5));diffuseColor.rgb=c*(vColor.g*2.2+.3);}`,
  // city footpath: grey and brick-red pavers, the yellow ribbed strip for the blind, whole patches gone or patched in cement
  path:`#include <color_fragment>
{vec2 q=vW.xz;float ex=vMapUv.x/1.2;vec3 d=texture2D(uG,q*.8).rgb,n=texture2D(uN,q*.11).rgb,n1=texture2D(uN,q*.43).rgb,n2=texture2D(uN,q*.027).rgb;
// laid by many hands: one stretch cement flags with a red course, the next faded red pavers, the next cast in place
vec2 m=vec2(ex*5.6,vMapUv.y*4.);float se=floor((m.y+n2.g*3.)/29.),hs=fract(sin(se*41.7)*4371.3),cst=step(.72,hs),red_=step(hs,.30);float Z=.30;m+=(n1.rg-.5)*.030;vec2 cp=floor(m/Z),cf=fract(m/Z);float h=fract(sin(dot(cp,vec2(27.1,61.7)))*4375.5),fa=1.-smoothstep(9.,30.,vViewPosition.z);
float crs=max(step(abs(cp.x-2.5),.6),step(abs(cp.x-13.5),.6)),rd=max(red_*step(.10,h),(1.-red_)*max(crs*step(.18,h),step(.965,h)));
vec3 c=mix(vec3(.250,.238,.215),mix(vec3(.225,.130,.104),vec3(.262,.172,.142),fract(h*17.)),rd);c*=1.+(h-.5)*.24*fa;c=mix(c,vec3(.262,.250,.226),cst);c*=.42+1.10*d.b;
float ew=.030+fwidth(m.x)*1.2,edge=min(min(cf.x,1.-cf.x),min(cf.y,1.-cf.y));c*=1.-.55*(1.-cst)*fa*(1.-smoothstep(.02,.02+ew,edge));c*=1.-.45*cst*(1.-smoothstep(.0,.02,abs(fract(m.y/2.4)-.5)));
float tx=m.x-1.65,ty=step(abs(tx),.15)*(1.-cst);if(ty>.5){float rb=abs(fract(tx/.1)-.5)*2.;vec3 yl=mix(vec3(.32,.235,.075),vec3(.44,.325,.095),h)*(.50+.85*d.b);yl*=mix(1.,.66+.44*smoothstep(.15,.55,rb),fa);yl*=1.-.45*fa*(1.-smoothstep(.02,.06,min(cf.y,1.-cf.y)));c=mix(c,yl,step(.24,h)*(.45+.45*smoothstep(.35,.62,n.g)));}
c=mix(c,vec3(.235,.225,.200)*(.40+1.05*d.b),smoothstep(.565,.58,n2.g*.35+n.r*.45+n1.r*.2));                 // relaid in plain cement
float gq=n.g*.50+n1.b*.30+n2.r*.20+(h-.5)*.10*(1.-cst),gone=smoothstep(.575,.60,gq);c=mix(c,mix(vec3(.120,.098,.074),vec3(.225,.190,.145),n1.r)*(.30+1.4*d.g),gone);c*=1.-.62*smoothstep(.545,.585,gq)*(1.-smoothstep(.59,.62,gq));   // slabs missing, earth showing
float wx=q.x*.31+(n1.r-.5)*1.5,wy=q.y*.23+(n1.g-.5)*1.4;float ck=max(1.-smoothstep(.0,.010,abs(fract(wx)-.5)),1.-smoothstep(.0,.010,abs(fract(wy)-.5)));c*=1.-.68*ck*smoothstep(.38,.48,n2.b);
float dust=clamp(smoothstep(.20,.0,ex+(n1.b-.5)*.3)*.7+smoothstep(.72,1.05,ex+(n1.r-.5)*.3)*.75+smoothstep(.44,.72,n.r*.6+n1.g*.4)*.75+.16,0.,.90);c=mix(c,mix(vec3(.150,.132,.106),vec3(.248,.220,.178),n1.g)*(.40+1.05*d.g),dust*.9);
c*=1.-.46*smoothstep(.50,.64,n.b*.45+n1.r*.35+n2.b*.2);                                            // black grease and old water
vec2 sc=floor(q*1.3),sf=fract(q*1.3)-.5;float sh=fract(sin(dot(sc,vec2(12.7,78.2)))*4371.3);float sp=step(.86,sh)*(1.-smoothstep(.02+.07*fract(sh*37.),.05+.11*fract(sh*37.),length(sf+vec2(fract(sh*91.)-.5,fract(sh*53.)-.5)*.5)+(n1.b-.5)*.35));c=mix(c,fract(sh*17.)>.45?vec3(.13,.04,.028):vec3(.05,.045,.04),sp*.62);  // paan spit and tea
c*=1.-.42*uRain;pud=uRain*(.30+.62*smoothstep(.44,.60,n1.g*.45+n.b*.35+n2.r*.2));diffuseColor.rgb=c;}`,
  kerb:`#include <color_fragment>
{float up=step(.5,abs(vN_.y));vec2 q=up>.5?vW.xz:vec2(vW.x+vW.z,vW.y*1.6);vec3 d=texture2D(uG,q*.8).rgb,n=texture2D(uN,q*.9).rgb,n2=texture2D(uN,q*vec2(.13,.13)).rgb;vec3 c=diffuseColor.rgb;float L=dot(c,vec3(.33));
c=mix(c,vec3(.36,.33,.27),.14);c*=.62+.76*d.b;float w=n.b*.45+n.g*.25+n2.g*.55;float low=1.-smoothstep(.0,.26,vW.y);
float ch=smoothstep(.685,.71,w+.12*up+.10*low);c=mix(c,vec3(.235,.215,.185)*(.45+1.1*d.b),ch);c=mix(c,vec3(.135,.105,.072)*(.5+d.g),clamp(low*(.45+.6*n.g)*(1.-up)+up*.35*n2.b+smoothstep(.55,.75,n2.r)*.35,0.,.85));diffuseColor.rgb=c;}`}[kind]);
  // slab edges, stones and clods catch the light; wet paving mirrors like the road does
  if(kind=='path'||kind=='soil')s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float H=dot(diffuseColor.rgb,vec3(.33))*.022*(1.-smoothstep(8.,22.,vViewPosition.z));vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(H)*r1+dFdy(H)*r2));}`);
  if(kind=='path')s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.a=1.-.98*uMir*pud;')};return m}
// clumps of real grass; list of [s,x,y,yaw,scale]
export function tufts(scene,list,kind='grass',far=80){if(!FINE)list=list.filter((_,i)=>i%2==0);if(!list.length)return;const a=leafAtlas(),m=wind(new THREE.MeshLambertMaterial({map:a,vertexColors:true,alphaTest:.42,side:THREE.DoubleSide,alphaToCoverage:true,color:GREEN}),'.012',.1);fixed(scene,species()[kind],m,list,0,far,false)}
export const GREEN=0xd2caa8;
