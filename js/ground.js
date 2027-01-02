// Ground: photographed grass, soil and stained concrete (Poly Haven, CC0) packed in one picture, r g b; the shaders give the colour.
import * as THREE from 'three';
import {img,noiseTex} from './paint.js';
import {FINE,ENV} from './parts.js';
import {species,leafAtlas} from './flora.js';
import {fixed,wind} from './props.js';
import {area,TRACK} from './street.js';import {noise} from './util.js';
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

// A fresh road cutting: sandy clay in faint tilted beds, rain gullies, spade marks, crumbs at the foot, dark turf soil at the lip.
// C: metres along the road, height above the sea, height above the road, depth below the lip. It is looked at from the side, so it cannot smear.
export const CUT=()=>`float hc_(float k){return fract(sin(k*91.7)*4758.5);}
vec3 cutEarth(vec4 C,float z,out float H){vec2 q=C.xy;float px=max(length(dFdx(q)),length(dFdy(q))),nr=1.-smoothstep(.004,.022,px);vec3 n1=texture2D(uN,q*.10).rgb,n2=texture2D(uN,q*.021+.3).rgb;float d=texture2D(uG,q*.45).g;
float g=texture2D(uN,vec2(q.x*.034+(n1.b-.5)*.030+C.z*.006,C.z*.0085+.13)).g,gl=smoothstep(.52,.34,g)*smoothstep(.1,.9,C.z);
float L=q.y+(n2.b-.5)*.8+(n1.b-.5)*.10+q.x*.05,t=L/.27+.55*sin(L*1.7)+.4*sin(L*.63+2.),i=floor(t),f=t-i+(n1.g-.5)*.10,hb=hc_(i),hk=hc_(i+17.),dl=1.-smoothstep(.0,.13,min(f,1.-f));
vec3 c=mix(vec3(.262,.114,.044),vec3(.430,.222,.092),clamp(n2.g*.7+n1.g*.6-.15,0.,1.));float bs=smoothstep(.30,.62,n2.r*.4+n1.b*.6);c*=mix(1.,mix(.88,1.11,hb),.35+.65*bs);c=mix(c,vec3(.47,.275,.135),step(.82,hk)*.26*bs);c=mix(c,vec3(.250,.092,.036),step(hk,.18)*.24*bs);c*=1.-.07*dl*bs;
c*=.66+.68*d;${FINE?'float d2=texture2D(uG,q*1.55+.4).g;c*=.74+.52*d2;':''}c*=1.-.26*gl;c*=.86+.28*n1.r;
float ft=smoothstep(.85,.10,C.z+(n1.b-.5)*.9+(n1.g-.5)*.4);c=mix(c,vec3(.375,.190,.080)*(.35+1.3*d),ft*.65);
float tl=smoothstep(.60,.10,C.w+(n1.g-.5)*.6+(n1.b-.5)*.4);c=mix(c,vec3(.088,.056,.028)*(.4+1.2*d),tl*.80);
float ms=smoothstep(.55,.67,n2.g*.42+n2.b*.30+n1.g*.28+gl*.05+.05*smoothstep(3.,0.,C.z));c=mix(c,vec3(.080,.098,.030)*(.35+1.3*d),ms*.62);
H=d*.008*nr+n1.g*.05-gl*.10-dl*.004*nr;
float kl=texture2D(uN,q*vec2(.31,.37)+n1.rg*.05).b,k2=texture2D(uN,q*vec2(.74,.86)+n1.gb*.08).g,lump=smoothstep(.40,.62,kl*.62+k2*.38);c*=.80+.36*lump;c=mix(c,vec3(.135,.062,.026),smoothstep(.60,.70,n2.b*.5+kl*.5)*.45);H+=(lump*.026+k2*.005)*nr;
// rain cuts narrow rills down the face; crumbs and small stones; fine roots hang out under the turf
${FINE?`float rl=texture2D(uN,vec2(q.x*.15+n1.g*.035+(n2.r-.5)*.05,q.y*.030+.6)).g,ri=smoothstep(.43,.35,rl)*smoothstep(.0,.9,C.z)*smoothstep(.42,.58,n2.g*.6+kl*.4);c*=1.-.24*ri;H-=ri*.022*nr;
float d3=texture2D(uG,q*vec2(3.3,3.7)+n1.rg*.2).g;c*=mix(1.,.66+.68*d3,nr);H+=d3*.006*nr;
if(C.w<2.6){float rx=q.x/.19+.55*sin(q.y*2.3+q.x*.9)*.3+n1.r*.9,ri_=floor(rx),h1=hc_(ri_+3.),ln=.25+2.1*h1*h1,rt=smoothstep(.10,.03,abs(fract(rx)-.5+.10*sin(q.y*9.+h1*6.)))*smoothstep(ln,ln*.6,C.w)*step(.35,h1)*nr;c=mix(c,vec3(.100,.062,.034)*(.7+.8*d3),rt*.85);H+=rt*.012;}`:''}
return c*(1.-.42*uWet_);}
`;
// lumps and grooves catch the light: H is a height in metres
export const BUMP=(H,far)=>`{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1),fa=1.-smoothstep(${(far*.35).toFixed(1)},${far.toFixed(1)},vViewPosition.z);vec3 gr=fa*(dFdx(${H})*r1+dFdy(${H})*r2)/(abs(dt)+1e-9);normal=normalize(normal-sign(dt)*gr/(1.+1.5*length(gr)));}`;
// ---- the road mesh is as wide as cars may drive; its surface is repainted here so that it looks as narrow as the real one.
// Sajek: patched tar, solid as far as wheels go (3.9 m), then a broken edge. Boga: worn earth where wheels run, a grassy back in the middle, grass outside.
export function narrow(scene){const o=scene.children.find(q=>q.geometry?.attributes.aR);if(!o)return console.error('hill: no road');const m=o.material,was=m.onBeforeCompile,key='narrow'+TRACK+FINE;m.customProgramCacheKey=()=>key;
  m.onBeforeCompile=(s,r)=>{was.call(m,s,r);let f=s.fragmentShader;const cut=(a,b,c)=>{const i=f.indexOf(a),j=b?f.indexOf(b,i):i;if(i<0||j<0)return console.error('hill: road '+a);f=f.slice(0,i)+c+f.slice(j+(b||a).length)};
    cut('vec2 p=vR;','','float rH=0.;vec2 p=vR;');
    if(TRACK){const[bs,bl]=area.bridge,[fs,fl]=area.ford;cut('vec3 tar=texture2D(uA,p*.19)','tar=e;}',`vec3 tar;{float bd=abs(p.y-${bs}.);if(bd<${bl}.-.3)discard;
float q0=p.x+sin(p.y*.083)*.07+sin(p.y*.031+1.)*.11,aq=abs(q0),jt=(a.r-.5)*.10+(b.g-.5)*.16;float r1=exp(-pow((ax-1.12+jt)/.40,2.)),r2=exp(-pow((ax-2.58+jt)/.36,2.));
vec3 g=texture2D(uG,p*.44).rgb,g2=texture2D(uG,p.yx*.17+.4).rgb,la=texture2D(uA,p*.36).rgb;
vec3 e=mix(vec3(.205,.098,.044),vec3(.345,.186,.090),a.g*.5+b.g*.5)*(.40+1.2*g.g)*(.70+.60*g2.g);e=mix(e,la*vec3(1.75,1.55,1.15),.35);
vec3 du=vec3(.385,.232,.128)*(.66+.42*a.g)*(.72+.56*g.g);e=mix(e,du,max(r1,r2)*(.50+.4*b.g));
e*=1.-.26*(smoothstep(.22,.0,abs(ax-1.62+jt))+smoothstep(.22,.0,abs(ax-.62+jt))+smoothstep(.24,.0,abs(ax-3.06+jt)))*(.35+a.r);
float stn=smoothstep(.60,.72,g.g*.55+a.b*.5)*(1.-max(r1,r2)*.8);e=mix(e,vec3(.33,.235,.160)*(.30+1.3*g2.g),stn*.6);
float tw_=0.;${area.towns.map(t=>`tw_=max(tw_,1.-smoothstep(${(t[1]*.75).toFixed(1)},${(t[1]*1.05).toFixed(1)},abs(p.y-${t[0]}.)+(c.r-.5)*14.));`).join('')}
float mid=(1.-smoothstep(.20,.56,aq+(a.r-.5)*.45))*smoothstep(.36,.50,b.g*.45+a.g*.55),out_=max(smoothstep(2.95,3.45,ax+(b.g-.5)*.7+(a.g-.5)*.5+(a.r-.5)*.3),.55*exp(-pow((ax-1.86+jt)/.20,2.))*smoothstep(.50,.62,a.g*.5+b.r*.5)),gk=max(mid*.86,out_*(.72+.28*smoothstep(.35,.6,c.g)))*(1.-.9*tw_);
float fd=abs(p.y-${fs}.),fw=smoothstep(${fl}.+9.,${fl}.-1.,fd);gk*=1.-fw;
e=mix(e,mix(vec3(.066,.080,.025),vec3(.205,.168,.078),b.b*.55+a.r*.45)*(.16+1.62*g.r)*(.72+.56*a.b)*(.80+.40*smoothstep(.25,.75,a.g)),gk);e=mix(e,du,tw_*smoothstep(1.9,3.4,ax)*(.35+.3*b.r));
// brick stretches: bricks laid on edge in a zigzag, sand in the joints, a border of bricks on end (125 mm), as the rural road office lays them
float bk_=0.,bh_=0.;${(area.brick||[]).map(([a,b])=>`bk_=max(bk_,smoothstep(-.6,.6,min(p.y-${a.toFixed(1)},${b.toFixed(1)}-p.y)+(a.g-.5)*2.2+(b.r-.5)*2.));`).join('')}
float px=max(length(dFdx(p)),length(dFdy(p)));if(bk_>.01){float nq=1.-smoothstep(.016,.075,px),nf=1.-smoothstep(.030,.120,px);vec2 q=p+(a.rg-.5)*.035;float ed=2.86-abs(q.x);vec2 id,lc,sz;float bord=step(ed,.128);
if(bord>.5){id=vec2(floor(q.y/.081),q.x>0.?71.:72.);lc=vec2(ed,fract(q.y/.081)*.081);sz=vec2(.125,.081);}
else{vec2 g_=vec2(q.x+q.y,q.y-q.x)*.7071/.081,c_=floor(g_),f_=g_-c_;float k=mod(c_.x-c_.y,6.);if(k<2.5){id=vec2(c_.x-k,c_.y);lc=vec2(k+f_.x,f_.y)*.081;}else{k=5.-k;id=vec2(c_.x,c_.y-k)+.37;lc=vec2(k+f_.y,f_.x)*.081;}sz=vec2(.243,.081);}
float h1=hh(id+5.),h2=hh(id*1.7+23.),h3=hh(id*.6+41.);vec2 w_=min(lc,sz-lc);float jw=.0045+.004*h2+(b.b-.5)*.006,jo=smoothstep(jw+.005,jw-.001,min(w_.x,w_.y));
vec3 bc=mix(vec3(.245,.068,.034),vec3(.350,.122,.060),h1);bc=mix(bc,vec3(.130,.050,.042),step(.80,h2));bc=mix(bc,vec3(.375,.190,.095),step(.93,h3));bc*=(.80+.40*h3)*(.50+1.0*g.g)*(.74+.52*g2.g);
float gone=step(.955,h1*.6+h3*.4+(c.g-.5)*.35)+smoothstep(.70,.78,c.r*.55+b.g*.45)*step(.30,h2);gone=clamp(gone,0.,1.)*(1.-bord*.4);jo=max(jo,gone);
vec3 sd=mix(vec3(.265,.180,.108),vec3(.375,.262,.160),a.b)*(.45+1.1*g.g),avg=mix(mix(vec3(.225,.060,.032),vec3(.310,.100,.052),a.b),vec3(.135,.052,.040),smoothstep(.55,.70,b.r*.6+c.g*.4)*.7)*(.62+.62*a.g)*(.78+.44*g2.g);
vec3 bb=mix(bc,sd*.80,jo);bb=mix(mix(avg,bc,nf),bb,nq);bb=mix(bb,sd,clamp(smoothstep(.56,.74,b.g*.5+c.b*.5)*.45+smoothstep(.85,.0,ed)*.34*smoothstep(.40,.62,b.r),0.,.6));bb=mix(bb,sd*1.05,.16*rt_(ax+jt));
bb=mix(bb,vec3(.085,.098,.036)*(.5+g.r),smoothstep(.9,.1,ed)*smoothstep(.48,.62,a.g*.5+b.b*.5)*(.35+.5*jo));
float on_=bk_*smoothstep(-.012,.012,ed+(b.g-.5)*.05-step(.90,h2)*bord*.13);e=mix(e,bb,on_);gk*=1.-on_*(1.-.8*jo*smoothstep(.7,.1,ed)*nq);bk_=on_;bh_=((1.-jo)*(.0045+.003*h2)-gone*.006+g.g*.0012)*nq*nq+b.g*.03;}
float rt=max(r1,r2);wet=max(uRain*(.30+.65*rt)*(1.-.55*gk),fw*(.35+.6*smoothstep(.3,.7,a.r*.5+b.g*.6)));wet=max(wet,rt*smoothstep(.68,.74,c.g*.55+b.b*.5)*.9);wet*=1.-.45*bk_;e=mix(e,e*mix(vec3(.36,.33,.31),vec3(.50,.44,.42),bk_),wet);wet*=.8-.3*bk_;float nr=1.-smoothstep(.005,.024,max(length(dFdx(p)),length(dFdy(p))));rH=-.075*rt+(b.g*.05+(gk*g.r*.018+g.g*.012+stn*.008)*nr);rH=mix(rH,bh_-.022*rt,bk_);tar=e;}`);cut('void main() {','','float rt_(float x){return exp(-pow((x-1.12)/.40,2.))+exp(-pow((x-2.4)/.36,2.));}\nvoid main() {')}
    else{cut('ln*(HILLY?.8:.62)','','0.');cut('diffuseColor.rgb=tar;','',`{float d=ax-clamp(4.24+(b.g-.5)*1.1+(b.b-.5)*.5+(a.g-.5)*.45+(a.r-.5)*.14,3.9,4.6),of=smoothstep(-.025,.03,d);
float pl=step(ax,.055)*step(fract(p.y/9.),.33)*smoothstep(.50,.60,c.g*.35+b.r*.30+a.g*.35);tar=mix(tar,vec3(.42,.40,.35),pl*.55*(1.-uRain*.4));
vec2 pq=p/vec2(2.15,6.7)+vec2(.5,(b.r-.5)*.03),pi_=floor(pq),pf_=fract(pq)+(a.rg-.5)*.05;float ph_=hh(pi_+9.),in_=step(.72,ph_)*step(.10,pf_.x)*step(pf_.x,.84)*step(.2,pf_.y)*step(pf_.y,.42+.5*fract(ph_*17.));tar=mix(tar,ph_>.86?vec3(.040,.039,.038)*(.55+.9*gd.b):vec3(.105,.098,.088)*(.35+1.3*gd.b),in_*(.35+.6*smoothstep(.35,.6,a.g)));
vec2 hq=p/vec2(1.9,5.3),hi=floor(hq),hf=(fract(hq)-.5)*vec2(1.9,5.3);float h0=hh(hi+3.),hr=.14+.30*fract(h0*31.),hl=length((hf-vec2(fract(h0*7.)-.5,(fract(h0*13.)-.5)*3.))*vec2(1.,.75))+(a.r-.5)*.14+(a.g-.5)*.24,on=step(.80,h0),ho=on*smoothstep(hr,hr-.05,hl);
vec3 so=mix(vec3(.205,.115,.058),vec3(.350,.212,.112),a.g*.6+b.g*.4)*(.35+1.3*gd.g)*(1.-.45*uRain);
tar*=1.-.45*on*smoothstep(hr+.12,hr,hl)*(1.-ho);tar*=1.-.42*smoothstep(-.20,-.01,d)*(1.-of);tar=mix(tar,so,clamp(smoothstep(-1.1,.1,d)*smoothstep(.36,.60,b.b*.5+a.g*.5)*.85,0.,.8)*(1.-of));
vec3 gv=mix(so,vec3(.27,.235,.19)*(.25+1.5*gd.b)*(1.-.4*uRain),.55*smoothstep(.75,.0,d)*smoothstep(.4,.6,a.b));float gk=smoothstep(.10,.95,d+(b.r-.5)*1.1+(a.g-.5)*.9+(a.r-.5)*.5);
gv=mix(gv,mix(vec3(.060,.076,.024),vec3(.200,.165,.078),b.b*.55+a.r*.45)*(.18+1.6*gd.r)*(1.-.25*uRain)*(.80+.40*smoothstep(.25,.75,a.g)),gk*.9);float of2=max(of,ho*.85);tar=mix(tar,gv,of2);
wet=mix(wet,uRain*mix(.42*smoothstep(.45,.62,b.g*.5+a.g*.5),.95,ho*(1.-of)),of2);float nr=1.-smoothstep(.005,.024,max(length(dFdx(p)),length(dFdy(p))));rH=-.045*of2+of*(b.g*.04+(gd.g*.010+gk*gd.r*.018)*nr);}
diffuseColor.rgb=tar;`)}
    if(FINE)cut('vec3 rn=texture2D(uB,p*.19)','',BUMP('rH',34)+'vec3 rn=texture2D(uB,p*.19)');s.fragmentShader=f}}
// ridge behind ridge, bluer and paler, with haze lying between them. They go along with the eye, being hours away
export function ridges(scene){const pos=[],aH=[],idx=[],n=FINE?190:96,W=[[1130,6,90,.0,13.3],[1190,38,100,.34,9.1],[1250,70,110,.66,6.6],[1310,102,120,1.,4.7]];for(const[R,y0,am,k,f]of W){const o=pos.length/3;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,q=u=>{const c=Math.cos(a)*u,s=Math.sin(a)*u;return noise(c+31+k*9,s+17)},e=y0+am*(q(f)*.58+q(f*2.7)*.28+q(f*6)*.14-.42);pos.push(Math.cos(a)*R,-330,Math.sin(a)*R,Math.cos(a)*R,e,Math.sin(a)*R);aH.push(k,e+330,k,0);if(i){const b=o+i*2;idx.push(b-2,b-1,b,b,b-1,b+1)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aH',new THREE.Float32BufferAttribute(aH,2));g.setIndex(idx);const m=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});m.customProgramCacheKey=()=>'ridge';m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aH;varying vec2 vH;').replace('#include <project_vertex>','vH=aH;vec4 mvPosition=viewMatrix*vec4(position+cameraPosition-vec3(0.,uHill[0].y*.35,0.),1.);gl_Position=projectionMatrix*mvPosition;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vH;').replace('#include <fog_fragment>','{vec3 t=mix(vec3(.24,.40,.40),vec3(.70,.83,.93),vH.x);gl_FragColor.rgb=fogColor*mix(t,vec3(1.),fogFar<140.?1.:max(smoothstep(10.,130.,vH.y)*.55,fogFar>400.&&fogFar<700.?.80+.17*vH.x:0.));}')};
  const o=new THREE.Mesh(g,m);o.frustumCulled=false;scene.add(o)}
