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
import {reach,post,plantTrees,makeStalls,makeLamps,makeBeds,solids,clearProps,stalls} from './props.js';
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
// ledges, columns, shades and parapets of the city: run-off below every edge, soot, and paint worn to the cement at the corners
const ledge=m=>{m.customProgramCacheKey=()=>'ledge';m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vN_;varying vec2 vQ_;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ_=uv;vW=position;vN_=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vW,vN_;varying vec2 vQ_;float h2(vec2 p){return fract(sin(dot(p,vec2(27.1,61.7)))*4375.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}`).replace('#include <color_fragment>',`#include <color_fragment>
{float v_=1.-smoothstep(.3,.7,abs(vN_.y)),a_=dot(vW.xz,vec2(-vN_.z,vN_.x)),k_=smoothstep(.02,.10,dot(diffuseColor.rgb,vec3(.33)));vec2 q=mix(vW.xz,vec2(a_,vW.y),v_);float r_=n2(vec2(a_*5.3,vW.y*.31))*.6+n2(vec2(a_*17.,vW.y*1.1))*.4;
diffuseColor.rgb*=1.-k_*v_*.62*smoothstep(.42,.78,r_)*(.45+.55*n2(q*.31));diffuseColor.rgb*=.80+.30*n2(q*2.1)+.12*n2(q*11.);diffuseColor.rgb*=1.-(1.-v_)*step(0.,vN_.y)*.45*n2(q*.9);
float l_=dot(diffuseColor.rgb,vec3(.33)),c_=smoothstep(.70,.80,n2(q*3.1)*.36+n2(q*13.)*.34+n2(q*41.)*.30);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.285,.25)*(.35+l_*1.6),c_*k_*.5*step(l_,.62));}`)};return m};
// The walls of the city, drawn in metres. aB = seed, code, length of the wall, storeys; the code packs the style
// (0 plaster 1 brick 2 glass 3 concrete 4 new plaster 5 bare frame), the side (0 street 1 party wall 2 other 3 far), the bay the
// verandas start from, whether they are caged and whether the top storey was left unfinished. uv is metres along the wall and metres
// above the shops. Windows are holes: frame, curtain and room are found by following the sight line into the wall.
const deyalMat=()=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9}),B={value:T('brick_wall_006_d',1)},C={value:T('concrete_layers_d',1)};m.customProgramCacheKey=()=>'deyal'+FINE;m.onBeforeCompile=s=>{s.uniforms.uNight=ENV.night;s.uniforms.uB=B;s.uniforms.uC=C;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aB;flat varying vec4 vB;flat varying vec3 vN_;varying vec2 vF;varying vec3 vWd;').replace('#include <begin_vertex>','#include <begin_vertex>\nvB=aB;vN_=normal;vF=uv;vWd=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform float uNight;uniform sampler2D uB,uC;flat varying vec4 vB;flat varying vec3 vN_;varying vec2 vF;varying vec3 vWd;
float h2(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y*7.31+p.x*3.7);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float bx(vec2 p,vec2 a,vec2 b,vec2 w){vec2 q=smoothstep(a-w,a+w,p)*smoothstep(b+w,b-w,p);return q.x*q.y;}
float ln(float x,float per,float w,float f){float d=abs(fract(x/per)-.5)*per;return mix(smoothstep(w*.5+f*.6,max(0.,w*.5-f*.6),d),w/per,smoothstep(per*.25,per*.6,f));}
vec3 pal(float h){return h<.16?vec3(.42,.07,.06):h<.30?vec3(.62,.55,.40):h<.44?vec3(.10,.20,.36):h<.56?vec3(.12,.27,.18):h<.68?vec3(.55,.36,.12):h<.82?vec3(.60,.58,.54):h<.92?vec3(.34,.16,.26):vec3(.18,.34,.40);}
float gR,gM,gT;vec3 gE;vec2 gW;`)
  .replace('#include <color_fragment>',`#include <color_fragment>
{gR=.92;gM=0.;gT=0.;gE=vec3(0.);gW=vec2(0.);
vec2 P=vF;float L=vB.z,FL=vB.w,sd=vB.x,cd=floor(vB.y+.5),st=mod(cd,8.),kd=mod(floor(cd/8.),4.),ph=mod(floor(cd/32.),4.),cg=mod(floor(cd/128.),2.),uf=floor(cd/256.);
vec3 rd=vWd-cameraPosition;rd=vec3(dot(rd,vec3(-vN_.z,0.,vN_.x)),rd.y,-dot(rd,vN_));rd/=max(rd.z,.04*length(rd));
vec2 fw=fwidth(P)*.75+.0004;float fm=max(fw.x,fw.y),S=sd*97.;vec3 paint=diffuseColor.rgb,col;
float f=floor(P.y/3.1),by=P.y-f*3.1,H=FL*3.1,yt=H+.95-P.y;
float bays=max(1.,floor(L/3.2+.5)),bw=L/bays,j=clamp(floor(P.x/bw),0.,bays-1.),lx=P.x-(j+.5)*bw;vec2 cell=vec2(j+S,f+S*3.);
if(st>1.5&&st<2.5&&P.y>0.){ // curtain wall: panels of slightly bent glass, a coloured band at every floor
  float mw=L/max(1.,floor(L/1.2+.5)),m=floor(P.x/mw),mx=P.x-(m+.5)*mw;vec2 pc=vec2(m+S,f*2.+S);float sp=smoothstep(.86-fw.y,.86+fw.y,by)*smoothstep(3.1+fw.y,3.1-fw.y,by);
  vec3 tn=sd<.34?vec3(.30,.46,.56):sd<.67?vec3(.30,.52,.48):vec3(.44,.46,.45),bd=sd<.25?vec3(.09,.17,.13):sd<.5?vec3(.13,.17,.19):sd<.75?vec3(.30,.30,.27):vec3(.10,.12,.13);
  float h=h2(pc+floor(by/.86>1.?1.:0.)*5.);col=mix(bd*(.85+.2*h),tn*(.90+.16*h),sp);gR=mix(.30,.07,sp);gM=mix(.25,.90,sp);gT=1.;gW=(vec2(h,h2(pc+3.7))-.5)*.014+vec2(mx/mw*.022,(by-1.9)*.008)*(h-.3);
  // blinds, a room with its ceiling lights, an open vent here and there
  vec2 bp=vec2(mx,by)+rd.xy*.12;float bl=step(h2(vec2(floor(m/2.)+S,f+S*2.)),.22)*step(3.02-1.9*h2(vec2(floor(m/2.)+S,f+9.)),bp.y)*sp;col=mix(col,vec3(.30,.29,.26)*(.75+.25*ln(bp.y,.09,.05,fm)),bl*.45);gM*=1.-.45*bl;gR+=bl*.12;
  float vt=step(h2(pc+21.),.05)*bx(vec2(mx,by),vec2(-mw*.5+.06,1.0),vec2(mw*.5-.06,1.9),fw);col=mix(col,vec3(.012),vt);gM*=1.-vt;gR+=.5*vt;
  float fr=max(ln(P.x+mw*.5,mw,.055,fw.x),max(smoothstep(.045+fw.y,.045-fw.y,abs(by-.86)),smoothstep(.05+fw.y,.05-fw.y,min(by,3.1-by))));
  col=mix(col,sd<.5?vec3(.33,.34,.34):vec3(.07,.075,.08),fr*.85);gR=mix(gR,.45,fr);gM=mix(gM,.3,fr);
  float dst=.10+.35*smoothstep(.5,.9,n2(vec2(P.x*1.7+S,P.y*.12)))*exp(-max(0.,yt-2.)*.05)+.25*exp(-by*3.);col=mix(col,vec3(.24,.225,.19),dst*.45);gM*=1.-dst*.6;gR+=dst*.22;
  float ce=smoothstep(.35,.1,abs(by-2.75+rd.y*.0))*step(.35,h2(vec2(floor(m/4.)+S,f)));float on=step(h2(vec2(floor(m/5.)+S*5.,f*7.+S)),.50)*sp*(1.-fr);float o3=h2(vec2(floor(m/5.)+S*3.,f*5.));gE+=mix(vec3(.80,.92,1.),vec3(1.,.80,.52),step(.62,o3))*on*uNight*(.09+.30*smoothstep(.9,2.9,by)*(.5+o3)+.45*ce*step(.25,abs(mx/mw)*2.))*(.75+.5*h)*(1.-.4*bl);
  if(sd*7.-floor(sd*7.)<.55){float e=max(max(step(P.x,.75),step(L-.75,P.x)),step(H-.9,P.y));vec3 cc=texture2D(uC,P*.16).rgb*2.1*vec3(1.,.97,.9)*(.6+.4*smoothstep(.2,.7,n2(vec2(P.x*3.,P.y*.2))));col=mix(col,cc,e);gR=mix(gR,.9,e);gM*=1.-e;gT*=1.-e;gE*=1.-e;}
  if(P.y>H){col=texture2D(uC,P*.16).rgb*1.6;gR=.9;gM=0.;gT=0.;}
}else{
  // ---- the skin of the wall
  float old=.66+.56*fract(sd*13.7),pw=kd==1.?1.:0.,q1=fract(sd*31.3),bare=pw*step(q1,.62);
  vec3 bk=texture2D(uB,P*.36+sd).rgb,cc=texture2D(uC,P*.17+sd).rgb;float cg_=dot(cc,vec3(.333));vec3 cem=vec3(.52,.50,.46)*(.35+3.6*cg_);
  bk=mix(vec3(dot(bk,vec3(.33))),bk,.78)*1.15;float gr=.86+1.7*(cg_-.14)+.16*(n2(P*vec2(7.,5.)+S)-.5)+.14*(n2(P*.8+S*2.)-.5);
  // columns and floor beams of the frame, brick between them
  float fx=smoothstep(.17+fw.x,.17-fw.x,bw*.5-abs(lx)),fb=smoothstep(.17+fw.y,.17-fw.y,abs(by-.0))+smoothstep(2.93-fw.y,2.93+fw.y,by),frm=clamp(max(fx,fb),0.,1.);vec3 inf=mix(bk,cem*.9,frm);
  float top=uf*step(FL-1.,f)*step(1.5,FL);
  if(st==1.)col=pw>0.?inf:mix(bk*.95,cem,frm);else if(st==5.)col=inf;else if(st==3.)col=cem*1.15;else col=mix(vec3(dot(paint,vec3(.3,.5,.2))),paint,.80)*gr*1.62;
  if(bare>0.&&st!=3.)col=q1<.30?inf:cem*(.95+.15*n2(P*.7));
  if(top>0.&&st!=3.)col=inf;
  if(st!=3.&&st!=1.&&st!=5.&&bare<.5&&top<.5){float pe=n2(P*.9+S)*.45+n2(P*3.7+S)*.33+n2(P*14.+S)*.22+.07*exp(-max(0.,P.y+3.7)*.8)+.05*exp(-yt*.7),q_=.80-.10*max(0.,old-.5);col=mix(col,mix(cem*1.15,mix(bk,cem,.45)*.8,smoothstep(q_+.030,q_+.05,pe)*step(.62,h2(floor(P/2.6)+S))),smoothstep(q_-.012,q_+.012,pe)*.85);}
  if(P.y>H)col=st==1.||st==5.?cem:col;
  // ---- the monsoon: black runs from the parapet, below every ledge and sill, algae in blotches, damp from the ground
  float r1=n2(vec2(P.x*2.3+S,P.y*.13)),r2=n2(vec2(P.x*7.1+S,P.y*.45+S)),r3=n2(P*.33+S)*.65+n2(P*1.3+S)*.35;
  float wet=exp(-yt*(.20+.12*q1))*smoothstep(.22,.75,r1*.7+r2*.3)*1.25+exp(-abs(3.1-by)*1.7)*step(0.,P.y)*smoothstep(.34,.80,r2)*.72+smoothstep(.50,.80,r3)*.42+exp(-(P.y+3.7)*.9)*smoothstep(.1,.7,r2+.2)*.7;
  wet*=old*(1.+.45*pw)*(st==4.?.62:1.);wet*=.82;col*=1.-.74*clamp(wet,0.,.93);col=mix(col,col*vec3(.86,1.02,.80),clamp(wet*.9,0.,.6));
  // rust and soot below the pipes on blind walls
  if(pw>0.){float c=floor(P.x/2.7),pc_=h2(vec2(c+S,3.)),px=P.x-(c+.2+.6*pc_)*2.7;if(pc_<.42){float w=.055;float d=smoothstep(w+fw.x,w-fw.x,abs(px));col*=1.-.55*smoothstep(.55,.0,abs(px+.1*r2))*smoothstep(.2,.8,r1);col=mix(col,vec3(.17,.165,.15)*(1.2-abs(px+.015)*11.),d*step(-3.4,P.y));}}
  // ---- openings
  float al=h2(cell),a2=h2(cell+17.3),a3=h2(cell+41.9),hh=mod(j*7.+ph,3.),ver=(hh<.5&&f>.5&&(st<1.5||st==4.))?1.:0.;if(pw>0.||P.y>H)ver=0.;
  vec2 a=vec2(-min(1.,bw*.36)+.10,.98),b=vec2(min(1.,bw*.36)-.10,2.34);float dp=.20,has=step(0.,P.y)*step(P.y,H-.01),ins=ver*step(1.5,kd);
  if(st==3.){a.x=-bw*.5+.24;b.x=bw*.5-.24;a.y=1.02;}
  if(ver>0.){a=vec2(-bw*.36,.10);b=vec2(bw*.36,2.36);if(ins>0.){a=vec2(-bw*.5+.22,.22);b=vec2(bw*.5-.22,2.62);dp=1.05;}}
  if(pw>0.){has*=step(h2(vec2(j+S,8.)),q1<.62?.16:.30);a=vec2(-.32,1.55);b=vec2(.32,2.25);}
  else if(kd>.5&&ver<.5)has*=step(h2(vec2(j+S,5.)),.86);
  float raw=max(st==5.?1.:0.,top);if(raw>0.){a=vec2(-bw*.30,.85);b=vec2(bw*.30,2.45);has*=step(al,pw>0.?.2:.72);dp=.24;}
  vec2 p=vec2(lx,by);
  // a shade is painted in where none is modelled; its shadow falls on the wall and into the opening
  if(kd>.5&&has>0.&&raw<.5){float w=b.x+.16,s1=step(abs(lx),w)*smoothstep(b.y+.17,b.y+.15,by)*step(b.y+.05,by);col=mix(col,col*.55,step(abs(lx),w)*step(by,b.y+.05)*smoothstep(b.y-.45,b.y+.05,by));col=mix(col,cem*1.1,s1);}
  // rust and dirt washed off the sill
  col*=1.-has*.42*old*smoothstep(.45,.85,n2(vec2(P.x*9.+S,P.y*.6)))*step(abs(lx),b.x+.12)*step(by,a.y)*smoothstep(a.y-1.,a.y,by)*(1.-ver);
  if(ver>0.&&ins<.5)col*=mix(.72,.55,cg);
  float ho=has*bx(p,a,b,fw);
  if(ho>.003){
    float bb=max(dp,.02);vec2 p2=p+rd.xy*bb;float inn=bx(p2,a,b,fw*1.5);vec3 jam=(raw>0.?cem*.7:mix(paint,vec3(.5),.3))*(p2.y<a.y?.85:p2.y>b.y?.28:.50),op;
    if(ins>0.){ // an open veranda: back wall with a door and a window, washing, a railing of iron
      vec3 bwl=paint*.40*(1.-.35*smoothstep(1.4,2.6,p2.y));float dr=bx(p2,vec2(-.95,.2),vec2(-.15,2.2),fw),wn=bx(p2,vec2(.2,1.0),vec2(1.0,2.1),fw);op=mix(bwl,vec3(.035,.03,.028),max(dr,wn));op=mix(op,pal(a2)*.4,dr*step(p2.x,-.95+.8*a3));
      gE+=vec3(1.,.74,.42)*max(dr*.6,wn)*step(al,.45)*uNight*.8;
      vec2 cl=p+rd.xy*.25;float k=floor(cl.x/.42),hc=h2(vec2(k,f)+cell);if(a3<.6&&hc<.7){float c=step(cl.y,2.05)*step(2.05-.45-.6*hc,cl.y)*step(.07,fract(cl.x/.42));op=mix(op,pal(fract(hc*7.3))*.8,c);}
      col=mix(col,mix(jam,op,inn),ho);
      float rl=max(ln(p.x,.125,.02,fw.x),max(smoothstep(.03+fw.y,.03-fw.y,abs(by-1.12)),smoothstep(.03+fw.y,.03-fw.y,abs(by-.34))))*step(by,1.15);if(cg>0.)rl=max(ln(p.x,.125,.02,fw.x),ln(by,.55,.03,fw.y));if(q1>.55&&cg<.5){float w=step(by,1.1);col=mix(col,paint*.85*(1.-.4*r2),w*ho);rl*=0.;}
      col=mix(col,sd<.5?vec3(.05,.045,.04):vec3(.45,.44,.40),rl*ho);
    }else{
    // the room: 3.2 m deep; the ray stops at a side wall, the floor, the ceiling or the back
    vec3 d=vec3(rd.xy,1.);vec2 lo=vec2(-bw*.5,.05),hi=vec2(bw*.5,2.9);vec2 tt=vec2((d.x>0.?hi.x-p2.x:p2.x-lo.x)/max(abs(d.x),.001),(d.y>0.?hi.y-p2.y:p2.y-lo.y)/max(abs(d.y),.001));float t=clamp(min(tt.x,tt.y),0.,3.2);vec3 hp=vec3(p2+d.xy*t,t);
    vec3 rc=al<.3?vec3(.50,.62,.52):al<.55?vec3(.62,.58,.44):al<.8?vec3(.46,.58,.66):vec3(.64,.50,.48);if(raw>0.)rc=vec3(.30,.27,.23);if(t>=tt.y-.001)rc*=d.y>0.?1.15:.35;
    if(t>3.19&&raw<.5){vec2 g=hp.xy-vec2((a2-.5)*1.6,0.);rc=mix(rc,vec3(.20,.10,.05),step(abs(g.x),.55)*step(g.y,1.95));rc=mix(rc,pal(a3)*1.3,step(abs(g.x-1.0),.24)*step(abs(g.y-1.75),.18));}
    float lit=step(a3,raw>0.?0.:.44)*step(.12,uNight);vec3 lc=a2<.62?vec3(.86,.95,1.):a2<.92?vec3(1.,.76,.44):vec3(1.,.40,.42);
    vec3 room=rc*(.13*exp(-t*.75)+.012);vec3 em=rc*lc*(.45+.8*exp(-length(hp-vec3(0.,2.6,1.6))*1.1));if(t>=tt.y-.001&&d.y>0.)em+=lc*2.*smoothstep(.09,.05,abs(hp.z-1.6))*step(abs(hp.x),.6);
    // curtains just behind the glass, pulled to either side or right across
    vec2 pc=p2+d.xy*.07;float w=b.x-a.x,cu=0.;if(raw<.5&&pw<.5&&al>.22){float o=al>.68?1.:.18+.55*fract(al*9.),u=(pc.x-a.x)/w;cu=max(step(u,o*(a2<.5?1.:.55)),step(1.-o*(a2<.5?.0:.55),u));}
    vec3 cc_=pal(a2)*(.62+.38*sin(pc.x*46.+3.*sin(pc.x*9.+al*9.)))*(.45+.55*smoothstep(b.y+.1,b.y-.7,p2.y));if(st==3.)cc_=mix(vec3(.5,.48,.42),cc_,.25);
    op=mix(room,cc_*.62,cu);em=mix(em,cc_*lc*.55,cu);
    // frame, sashes and glass; one sash is often pushed open
    float np=w>1.45?3.:2.,sw=w/np,u=(p2.x-a.x)/sw,pi=floor(u),pu=fract(u)*sw,opn=raw>0.?1.:step(a3,.5)*step(abs(pi-floor(a2*np)),.1);float fr=smoothstep(.028+fw.x,.028-fw.x,min(pu,sw-pu));fr=max(fr,1.-bx(p2,a+.045,b-.045,fw));if(q1<.55&&raw<.5)fr=max(fr,smoothstep(.024+fw.y,.024-fw.y,abs(p2.y-(b.y-.42))));fr*=1.-raw;
    float gl=(1.-opn)*(1.-fr)*inn;op=mix(op,op*vec3(.62,.74,.74)+vec3(.010,.014,.015),gl);op=mix(op,vec3(.055,.05,.045)*step(.5,fract(p2.y*8.)),opn*0.);
    vec3 fc=q1<.25?vec3(.30,.17,.09):q1<.45?vec3(.13,.26,.20):q1<.6?vec3(.40,.38,.33):vec3(.26,.265,.27);op=mix(op,fc*(p2.y>b.y-.5?.5:.8),fr);
    op*=.45+.55*smoothstep(b.y+.02,b.y-.45,p2.y);op=mix(jam,op,inn);col=mix(col,op,ho);gR=mix(gR,.10,gl*ho);gE+=em*lit*uNight*ho*inn*(1.-fr*.9)*.62;
    // iron bars set into the wall face
    if(raw<.5&&st!=3.&&!(ver>0.)){float q=fract(sd*57.),g=q<.5?max(ln(p.x+.05,.115,.017,fw.x),ln(by,.42,.028,fw.y)):q<.78?max(ln(p.x+.06,.135,.018,fw.x),ln(by,.135,.016,fw.y)):max(ln(p.x+p.y,.19,.018,fm*1.4),ln(p.x-p.y,.19,.018,fm*1.4));g*=ho;vec3 ic=fract(sd*23.)<.45?vec3(.50,.48,.41):fract(sd*23.)<.7?vec3(.06,.05,.045):vec3(.16,.27,.30);col=mix(col,mix(ic,vec3(.20,.09,.045),.55*smoothstep(.45,.8,r2)),g);gR=mix(gR,.75,g);gE*=1.-g;}
    }}
}
diffuseColor.rgb=col;}`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(gR,.05,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=gM;')
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(gT>0.){vec3 t_=normalize(mat3(viewMatrix)*vec3(-vN_.z,0.,vN_.x)),u_=normalize(mat3(viewMatrix)*vec3(0.,1.,0.));normal=normalize(normal+t_*gW.x+u_*gW.y);}')
  // the street mirrored in the glass: roofs opposite, darker than the sky above them, wobbling from pane to pane
  .replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
if(gT>0.){vec3 R=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);float dn=max(.12,dot(R,vN_)),D=34./dn;vec2 Q=vec2(vF.x+dot(R,vec3(-vN_.z,0.,vN_.x))*D,vWd.y+R.y*D);float c=floor(Q.x/13.),hb=9.+22.*h2(vec2(c,4.)),in_=smoothstep(hb+.8,hb-.8,Q.y);vec2 w_=abs(fract(Q/vec2(3.2,3.1))-.5);float wi=step(w_.x,.26)*step(w_.y,.24);vec3 sh=mix(vec3(.30,.29,.26),vec3(.42,.44,.42),h2(vec2(c,9.)))*(1.-.6*wi);radiance=mix(radiance,radiance*sh+sh*.05*(1.-uNight),in_*gT*.9);}`)
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gE;')};return m};
const PAK=(st,kd,ph=0,cg=0,uf=0)=>st+8*kd+32*ph+128*(cg?1:0)+256*(uf?1:0);
export class Bag{ // triangles by material and by 260 m block, so that far blocks are culled
  constructor(){this.b={}}
  q(mat,s,a,b,c,d,n,uv,c0=1,c1=c0,tint=[1,1,1],e){const k=mat+'|'+Math.floor(s/CH),t=this.b[k]||(this.b[k]={p:[],n:[],u:[],c:[]});
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],f=(uy*vz-uz*vy)*n[0]+(uz*vx-ux*vz)*n[1]+(ux*vy-uy*vx)*n[2]>0;
    const V=[a,b,c,d],[u0,v0,u1,v1]=uv,UV=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],S=[c0,c0,c1,c1];
    for(const i of f?[0,1,2,0,2,3]:[0,2,1,0,3,2]){t.p.push(...V[i]);t.n.push(...n);t.u.push(...UV[i]);t.c.push(S[i]*tint[0],S[i]*tint[1],S[i]*tint[2]);if(e)(t.e||=[]).push(...e)}}
  // box in the road frame of o (from at()), w across, l along
  box(mat,s,o,y0,y1,w,l,tint,uv=[0,0,1,1],faces='tlrfb',e){const L=[o.dz,0,-o.dx],F=[o.dx,0,o.dz],p=(a,y,b)=>[o.x+L[0]*a*w/2+F[0]*b*l/2,y,o.z+L[2]*a*w/2+F[2]*b*l/2],Z=[0,0,1,1];
    const side=(n,a,b)=>this.q(mat,s,p(a[0],y0,a[1]),p(b[0],y0,b[1]),p(b[0],y1,b[1]),p(a[0],y1,a[1]),n,uv,e?1:.75,1,tint,e);
    if(faces.includes('l'))side(L,[1,-1],[1,1]);if(faces.includes('r'))side(L.map(v=>-v),[-1,1],[-1,-1]);if(faces.includes('f'))side(F,[1,1],[-1,1]);if(faces.includes('b'))side(F.map(v=>-v),[-1,-1],[1,-1]);
    if(faces.includes('t'))this.q(mat,s,p(-1,y1,-1),p(1,y1,-1),p(1,y1,1),p(-1,y1,1),[0,1,0],uv,1,1,tint);if(faces.includes('u'))this.q(mat,s,p(-1,y0,-1),p(1,y0,-1),p(1,y0,1),p(-1,y0,1),[0,-1,0],uv,.8,.8,tint)}
  build(mats,scene){for(const k in this.b){const t=this.b[k],m=k.split('|')[0],g=new THREE.BufferGeometry();for(const[a,b,n]of[['position',t.p,3],['normal',t.n,3],['uv',t.u,2],['color',t.c,3],...(t.e?[['aB',t.e,4]]:[])])g.setAttribute(a,new THREE.Float32BufferAttribute(b,n));const o=new THREE.Mesh(g,mats[m]);o.castShadow=m!='bg';o.receiveShadow=true;scene.add(o)}}
}
const sgn=i=>[(i%4)/4+.002,1-((i/4|0)+1)/16+.001,(i%4+1)/4-.002,1-(i/4|0)/16-.001];
const shp=i=>[(i%8)/8+.002,i<8?.504:.004,(i%8+1)/8-.002,i<8?.996:.496];
const pst=i=>[(i%8)/8,1-((i/8|0)+1)/4,(i%8+1)/8,1-(i/8|0)/4];
// paint colours seen on Dhaka fronts, as they are after a few monsoons: cream, off-white, mint, salmon, pale blue, ochre, beige, pink, aqua, sage
const TINT=[0xd9cca8,0xd6d2c4,0xb4cfb6,0xd2a78f,0xb3cde0,0xc9ae62,0xc4b393,0xcfa7a4,0xa2ccc8,0x93ab8e].map(c=>{const q=new THREE.Color(c);return[q.r*.92,q.g*.92,q.b*.92]}),frac=x=>x-Math.floor(x);
// grille of a balcony railing: thin bars, two rails, a little scroll in the middle
// the lower quarter is a railing, the rest a cage that closes a veranda up to the ceiling
const railTex=()=>canvasTex(256,512,(g,w)=>{g.clearRect(0,0,w,512);g.save();g.translate(0,384);const h=128;g.fillStyle='#fff';g.strokeStyle='#fff';g.fillRect(0,4,w,9);g.fillRect(0,h-14,w,8);g.fillRect(0,30,w,4);for(let x=6;x<w;x+=16)g.fillRect(x,6,4.5,h-12);g.lineWidth=4;for(let x=32;x<w;x+=64){g.beginPath();g.arc(x,66,17,0,7);g.stroke();g.beginPath();g.arc(x,66,7,0,7);g.stroke()}g.restore();
  for(let x=6;x<w;x+=16)g.fillRect(x,4,3.2,370);for(const y of[4,62,120,196,262,328,366])g.fillRect(0,y,w,4.5);g.lineWidth=3;for(let x=0;x<w;x+=32){g.beginPath();g.moveTo(x,262);g.lineTo(x+16,230);g.lineTo(x+32,262);g.lineTo(x+16,294);g.closePath();g.stroke()}},{repeat:true});
export{ledge,deyalMat,PAK,sgn,shp,pst,TINT,railTex};
export function buildCity(scene){
  const BH=makeBhaban();
  const r=rng(2024),bag=new Bag(),pick=a=>a[r()*a.length|0],L=street.length;
  const lam=(map,o={})=>new THREE.MeshLambertMaterial({map,vertexColors:true,...o});
  clearProps();const mats={plain:ledge(lam(null)),conc:worn(lam(null),1),shop:P.roomy(lam(P.shops())),sign:lam(P.signs()),post:lam(P.posters())};mats.shop.emissiveMap=mats.shop.map;mats.shop.emissive=new THREE.Color(.5,.46,.36);mats.sign.emissiveMap=mats.sign.map;mats.sign.emissive=new THREE.Color(0,0,0);mats.rail=lam(railTex(),{alphaTest:.06,side:THREE.DoubleSide,transparent:true,depthWrite:false});
  mats.fac=deyalMat();
  
  // ---- buildings
  const occ={1:[],[-1]:[]};
  function building(b){
    const n=b.p.length/2,pts=[];for(let i=0;i<n;i++)pts.push([b.p[i*2],b.p[i*2+1]]);
    let A=0;pts.forEach((p,i)=>{const q=pts[(i+1)%n];A+=p[0]*q[1]-q[0]*p[1]});if(A<0)pts.reverse();A=Math.abs(A/2);
    const st=b.l>=9&&r()<.45?2:b.l>8?pick([3,4,3]):b.l<3?pick([0,1,5]):pick([0,0,1,3,4,4,5]),t=pick(TINT),k=.82+r()*.22,tint=(st==1||st==5||st==3?[.42,.40,.37]:st==2?[.40,.41,.41]:t).map(v=>v*k),G=3.7,H=G+Math.max(0,b.l-1)*3.1,s0=b.s,uo=r()*4|0,vo=r()*4|0,qr=rng((Math.abs(b.p[0]*131+b.p[1]*17)|0)+7),q2=qr(),sd0=frac(Math.sin(b.p[0]*12.99+b.p[1]*78.23)*437.585),ph=(uo+(q2*9|0))%3,cage=q2>=.45&&q2<.80,rough=st!=2&&b.l<8&&b.l>2&&frac(sd0*71)<.26,fe=(kd,len)=>[sd0,PAK(st,kd,ph,cage,rough),len,Math.max(0,b.l-1)];
    pts.forEach((p,i)=>{const q=pts[(i+1)%n],dx=q[0]-p[0],dz=q[1]-p[1],len=Math.hypot(dx,dz);if(len<.4)return;const N=[dz/len,0,-dx/len],mx=(p[0]+q[0])/2,mz=(p[1]+q[1])/2,rd=toRoad(mx,mz),o=at(rd.s,0),sd=rd.x>0?1:-1,face=-(N[0]*o.dz-N[2]*o.dx)*sd,front=face>.6&&Math.abs(rd.x)<36&&len>2.4;
      const pt=(a,y,off=0)=>[p[0]+dx*a+N[0]*off,y,p[1]+dz*a+N[2]*off],bays=Math.max(1,Math.round(len/3.2)),w=(a,b,y0,y1,m,uv,off,c0,c1,ti)=>bag.q(m,s0,pt(a,y0,off),pt(b,y0,off),pt(b,y1,off),pt(a,y1,off),N,m=='sign'||m=='shop'?[uv[2],uv[1],uv[0],uv[3]]:uv,c0,c1,ti);
      const HP=H>G?H+(st==2?.5:.95):H,wall=(kd,y0)=>bag.q('fac',s0,pt(0,y0),pt(1,y0),pt(1,HP),pt(0,HP),N,[0,y0-G,len,HP-G],1,1,tint,fe(kd,len));
      if(!front){wall(Math.abs(rd.x)>48?3:Math.abs(face)<.6&&len>5&&frac(sd0*(7+i*13))<.68?1:2,0);return}if(H>G)wall(0,G);
      const u=Math.max(1,Math.round(len/3.6)),ids=[];for(let j=0;j<u;j++){const a=j/u,c=(j+1)/u;{const id=r()*16|0;ids.push(id);w(a,c,0,3.5,'shop',shp(id),.02,.62,1);const h=(id*7+j*5+(s0|0))%10;if(![1,4,7,10,13].includes(id)&&h<5){const q=pt((a+c)/2+(h-2)*.35/len,0,.45),t=toRoad(q[0],q[2]);post(t.s,t.x,{y:h==4?-.0+.62-.0:.2,pose:h==4?1:0,yaw:Math.atan2(o.dz*N[0]-o.dx*N[2],o.dx*N[0]+o.dz*N[2])+(h-2)*.2});if(h==4)bag.box('plain',s0,{...o,x:q[0]-N[0]*.02,z:q[2]-N[2]*.02},.2,.60,.36,.36,[.42,.3,.2])}}
        if(r()<.9){const h=.85+r()*.5,y=3.15+r()*.3,e=.03/len+r()*.01,off=.3+r()*.25,sg=r()*64|0;w(a+e,c-e,y,y+h,'sign',sgn(sg),off,.95,1);bag.q('plain',s0,pt(a+e,y),pt(c-e,y),pt(c-e,y,off),pt(a+e,y,off),[0,-1,0],[0,0,1,1],.2);bag.q('plain',s0,pt(a+e,y+h),pt(c-e,y+h),pt(c-e,y+h,off),pt(a+e,y+h,off),[0,1,0],[0,0,1,1],.4)}
        if(r()<.35){const z=1.3+r()*.8,ti=pick([[.16,.36,.55],[.62,.2,.16],[.55,.53,.48],[.2,.42,.28],[.75,.55,.15]]),y=3.05;for(const nn of[1,-1])bag.q('plain',s0,pt(a,y),pt(c,y),pt(c,y-.55,z),pt(a,y-.55,z),[0,nn,0],[0,0,1,1],nn>0?.9:.35,nn>0?.9:.35,ti)}
        for(let f=1;f<Math.min(b.l,5);f++)if(r()<(f==1?.5:.22)){const y=G+(f-1)*3.1+.1,h=.9+r()*1.1,e=r()*.12/u,sg=sgn(r()*64|0),bj=f>1&&(st<2||st==4)?ids&&[...Array(bays).keys()].find(q=>(q*7+uo+(q2*9|0))%3==0&&(q+.92)/bays>a&&(q+.08)/bays<c):undefined;if(bj===undefined)w(a+e,c-e,y,y+h,'sign',sg,.18,1,1);else if(u<=bays||((bj+.5)/bays>=a&&(bj+.5)/bays<c))w((bj+.1)/bays,(bj+.9)/bays,y-.06,y+Math.min(h,1.05),'sign',sg,1.18,1,1)}
        if(r()<.22&&H>7){const y=G+r()*2,h=1.6+r()*2.4,z=.9+r()*.5,sg=sgn(r()*64|0),ax=[-(-N[2]),0,-N[0]];for(const d of[1,-1])bag.q('sign',s0,pt(a,y,.15),pt(a,y,.15+z*1.6),pt(a,y+h*.42,.15+z*1.6),pt(a,y+h*.42,.15),[dx/len*d,0,dz/len*d],d>0?sg:[sg[2],sg[1],sg[0],sg[3]],1)}}
      // what stands out from the wall: columns, ledges, shades over the windows, balconies with washing, air conditioners
      const pb=(a,c,y0,y1,z0,z1,ti,hi=1)=>{w(a,c,y0,y1,'plain',[0,0,1,1],z1,.82*hi,hi,ti);for(const nn of[1,-1])bag.q('plain',s0,pt(a,nn>0?y1:y0,z0),pt(c,nn>0?y1:y0,z0),pt(c,nn>0?y1:y0,z1),pt(a,nn>0?y1:y0,z1),[0,nn,0],[0,0,1,1],nn>0?.9*hi:.5*hi,nn>0?.9*hi:.5*hi,ti);for(const[e,d]of[[a,-1],[c,1]])bag.q('plain',s0,pt(e,y0,z0),pt(e,y0,z1),pt(e,y1,z1),pt(e,y1,z0),[dx/len*d,0,dz/len*d],[0,0,1,1],.75*hi,.85*hi,ti)};
      const trim=q2<.4?tint.map(v=>v*.95):q2<.7?[.52,.50,.45]:tint.map(v=>v*.72),wt=q2<.5?[.40,.385,.35]:tint.map(v=>v*.85);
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
          for(let j=0;j<bays;j++){if(rough&&f==b.l-1)break;const m=(j+.5)/bays,hh=(j*7+uo+(q2*9|0))%3;
            if(st!=5&&hh)pb(m-Math.min(1.0,bw*.36)/len,m+Math.min(1.0,bw*.36)/len,y+2.42,y+2.50,0,.52,wt,.85);
            if((st==4||st==0||st==1)&&!hh&&f>1){const a=(j+.08)/bays,c=(j+.92)/bays,z=1.15;pb(a,c,y-.04,y+.10,0,z,trim,.62);
              if(qr()<.34&&Math.abs(rd.x)<24&&f<6){const e=pt(m,0,z-.05),t=toRoad(e[0],e[2]);BH.add('tob'+(qr()*2|0),[t.s,t.x,y+(q2<.45?.98:.1),Math.atan2(o.dz*N[0]-o.dx*N[2],o.dx*N[0]+o.dz*N[2]),1])}if(q2<.45)pb(a,c,y+.1,y+.98,z-.09,z,trim,.7);else{const n=(c-a)*len/1.9,rc=q2<.58?[.13,.085,.06]:q2<.7?[.17,.26,.24]:[.42,.41,.37];const ht=cage?2.92:1.02,v0=cage?.254:.004,v1=cage?.996:.246;w(a,c,y+.1,y+ht,'rail',[0,v0,n,v1],z,1,1,rc);for(const e of[a,c])bag.q('rail',s0,pt(e,y+.1),pt(e,y+.1,z),pt(e,y+ht,z),pt(e,y+ht),[dx/len,0,dz/len],[0,v0,.6,v1],1,1,rc)}
              if(qr()<.55){let e=a+.15/len;while(e<c-.7/len){const g=(.32+qr()*.5)/len,h=.45+qr()*.55,cl=[[.75,.16,.14],[.85,.82,.74],[.14,.26,.5],[.78,.55,.12],[.18,.42,.26],[.62,.24,.42],[.3,.5,.62]][qr()*7|0];for(const d of[1,-1])bag.q('plain',s0,pt(e,y+1.85-h,z-.12),pt(e+g,y+1.88-h,z-.12),pt(e+g,y+1.86,z-.12),pt(e,y+1.85,z-.12),N.map(v=>v*d),[0,0,1,1],.8,1,cl);e+=g+(qr()<.3?.5:.06)/len}}}
            else if(st!=5&&qr()<.24){const e=m+(qr()<.5?-1:1)*bw*.36/len,o=.42/len;pb(e-o,e+o,y+.35,y+.93,.04,.36,[.95,.94,.9],.9);w(e-o*.15,e+o*.75,y+.41,y+.87,'plain',[0,0,1,1],.365,.2,.2,[.6,.6,.6])}}}}
      if(H>G){pb(0,1,H-.10,H+.05,0,.26,st==2?[.30,.31,.31]:trim,.7);pb(0,1,HP-.10,HP,0,.08,st==2?[.30,.31,.31]:trim,.62)}
      if(b.l>5&&b.l<12&&r()<.3&&len>7){const y=H+.6,h=3.4,a=.1,c=.9;w(a,c,y,y+h,'sign',sgn(r()*64|0),-.4,1,1);for(let i=0;i<4;i++){const e=lerp(a,c,i/3);w(e-.06/len,e+.06/len,H,y+h,'plain',[0,0,1,1],-.5,.2,.2)}}
    });
    const tri=THREE.ShapeUtils.triangulateShape(pts.map(p=>new THREE.Vector2(...p)),[]);for(const[a,c,d]of tri){const v=i=>[pts[i][0],H,pts[i][1]];bag.q('plain',s0,v(a),v(c),v(d),v(d),[0,1,0],[0,0,1,1],.42,.42,[.50,.48,.44])}
    const qr0=(Math.abs(b.p[0]*7.3)|0)%10/10,cx=pts.reduce((a,p)=>a+p[0],0)/n,cz=pts.reduce((a,p)=>a+p[1],0)/n,o={...at(b.s,0),x:cx,z:cz};if(A>60&&n<9){bag.box('plain',s0,o,H,H+2.5,3,3.4,(st==2?[.36,.35,.32]:tint).map(v=>v*.9));const o2={...o,x:cx+2.6,z:cz+1};{const t=toRoad(o2.x,o2.z);if(Math.abs(t.x)<90)BH.add('tank',[t.s,t.x,H,qr0*6,.95+qr0*.3])}
      if(b.l<8&&r()<.5)pts.forEach((p,i)=>{if(i%2==0){const e={...o,x:lerp(p[0],cx,.06),z:lerp(p[1],cz,.06)};bag.box('plain',s0,e,H,H+1,.35,.35,[.5,.49,.46]);for(let k=0;k<3;k++)bag.box('plain',s0,{...e,x:e.x+k*.13-.13},H+1,H+1.9+r()*.4,.035,.035,[.22,.10,.05])}})}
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
  // a block in the haze: paint of its own, a stair house, a tank or two and whatever stands on the roof
  function skyBox(s,e,h,st,W,D){const q=rng((Math.abs(e.x*31+e.z*7)|0)+3),FL=Math.max(2,Math.round((h-3.7)/3.1)),HH=3.7+FL*3.1,sd=q();if(st==2&&FL<9)st=0;const t=(st==2?[.4,.41,.41]:TINT[q()*10|0]).map(v=>v*(.8+q()*.3)),uf=st!=2&&q()<.3,X=[e.dz,0,-e.dx],Z=[e.dx,0,e.dz],p=(a,y,b)=>[e.x+X[0]*a*W/2+Z[0]*b*D/2,y,e.z+X[2]*a*W/2+Z[2]*b*D/2];
    for(const[n,a,b,len]of[[X,[1,-1],[1,1],D],[X.map(v=>-v),[-1,1],[-1,-1],D],[Z,[1,1],[-1,1],W],[Z.map(v=>-v),[-1,-1],[1,-1],W]])bag.q('fac',s,p(a[0],0,a[1]),p(b[0],0,b[1]),p(b[0],HH+.95,b[1]),p(a[0],HH+.95,a[1]),n,[0,-3.7,len,HH-2.75],1,1,t,[sd,PAK(st,3,q()*3|0,q()<.4,uf),len,FL]);
    const at2=(a,b)=>{const c=p(a,0,b);return{...e,x:c[0],z:c[2]}};bag.box('plain',s,at2(q()-.5,q()-.5),HH,HH+3.2+q()*1.4,3.4+q()*3,4+q()*2,t.map(v=>v*.8),undefined,'tlrfb');for(let i=0;i<2;i++)bag.box('plain',s,at2(q()*1.5-.75,q()*1.5-.75),HH,HH+1.9+q()*.6,1.5,1.5,q()<.6?[.03,.03,.035]:[.34,.33,.30],undefined,'tlrfb');if(q()<.35)bag.box('plain',s,at2(q()-.5,q()-.5),HH,HH+7+q()*6,.22,.22,[.40,.14,.11],undefined,'lrfb');if(uf)for(const a of[-.9,0,.9])for(const b of[-.9,.9])bag.box('plain',s,at2(a,b),HH+.9,HH+2.6,.35,.35,[.36,.35,.32],undefined,'tlrfb')}
  for(let s=-300;s<L+400;s+=26)for(const sd of[1,-1])if(r()<.9){const d=95+r()*130;if(cleared(s,sd*d,16)||cleared(s+12,sd*d,16)){r();continue}const h=12+r()*r()*48,e=at(s+r()*12,sd*d);skyBox(s,e,h,pick([3,4,0,2]),14+r()*16,14+r()*12)}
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
  // tube light falling out of the open shops after dark: it brightens the paving under it (what is there, times one plus the light), out to the gutter
  {const p=[],q=[],ix=[];for(const sd of[1,-1])for(let s=-40;s<L+60;s+=4){if(lane(s+2,sd,6))continue;const n=p.length/3;for(const[u,v]of[[0,0],[1,0],[1,1],[0,1]]){const e=at(s+u*4,sd*(KERB-1.6+v*(FRONT-KERB+1.6)));p.push(e.x,.262,e.z);q.push(s+u*4+(sd<0?5000:0),v)}ix.push(n,n+1,n+2,n,n+2,n+3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(q,2));g.setIndex(ix);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.DstColorFactor,blendDst:THREE.OneFactor,uniforms:{n:ENV.night},vertexShader:'varying vec2 v;uniform float n;void main(){v=uv;gl_Position=n<.5?vec4(2.,2.,2.,1.):projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v;float h(float i){return fract(sin(i*12.9898)*43758.5453);}void main(){vec3 c=vec3(0.);float b=floor(v.x/3.6);for(float k=-1.;k<2.;k++){float i=b+k,r=h(i);if(r<.30)continue;float x=(v.x/3.6-i-.5)*3.6,w=mix(1.0,2.9,1.-v.y);c+=(r<.80?vec3(.72,.92,1.):vec3(1.,.72,.40))*exp(-x*x/(w*w))*(.6+.8*h(i+9.));}gl_FragColor=vec4(c*8.*pow(v.y,1.5),1.);}'}));m.frustumCulled=false;m.renderOrder=1;scene.add(m)}
  function strip2(s,h){const a=at(s,0),b=at(s+2.4,0);for(const n of[1,-1])bag.q('plain',s,[a.x,h,a.z],[b.x,h,b.z],[b.x,h+.06,b.z],[a.x,h+.06,a.z],[a.dz*n,0,-a.dx*n],[0,0,1,1],1,1,[.55,.15,.11])}
  // ---- metro line overhead
  const CON=[.86,.85,.82],stations=[[-30,150],[720,900],[2120,2300]];
  for(let s=-120;s<L+200;s+=8){const st=stations.some(q=>s>=q[0]&&s<q[1]);const m=at(s+4,0);bag.box('conc',s,m,12.6,14.1,5,8.05,CON,undefined,'lru');bag.box('conc',s,m,14,14.3,9.4,8.05,CON,undefined,'tlru');for(const x of[4.6,-4.6])bag.box('conc',s,at(s+4,x),14.3,15.4,.2,8.05,[.95,.94,.9],undefined,'tlr');
    if(st){bag.box('conc',s,m,9.2,9.7,21,8.05,CON,undefined,'tlru');for(const x of[10.4,-10.4]){const o=at(s+4,x);bag.box('conc',s,o,9.7,11.3,.2,8.05,[.6,.62,.62],undefined,'lr');bag.box('fac',s,o,11.3,18,.15,8.05,[.4,.41,.41],[0,.01,8.05,6.71],'lr',[.12,PAK(2,2),8.05,9])}bag.box('conc',s,m,18,18.6,23,8.05,[.42,.5,.55],undefined,'tlru')}}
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
  const nt={value:P.noiseTex()},pos=[],aR=[],idx=[],X=area.OLD?[-KERB-.35,-2.4,0,2.4,KERB+.35]:CITY?[-60,-18,-KERB,-8,-4.5,-1.2,1.2,4.5,8,KERB,18,60]:TRACK?[-6.65,-5,-KERB,-2.2,-1.1,0,1.1,2.2,KERB,5,6.65]:HILLY?[-6.65,-KERB,-2,0,2,KERB,6.65]:[-9,-KERB,-2,0,2,KERB,9];let row=0;for(let s=-240;s<=street.length+320;s+=HILLY?4:8,row++){for(const x of X){const o=at(s,x);pos.push(o.x,Math.abs(x)>17?.05:0,o.z);aR.push(x,s)}if(row)for(let i=0;i<X.length-1;i++){const a=(row-1)*X.length+i,b=a+X.length;idx.push(a,b,a+1,a+1,b,b+1)}}
  const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));rg.setAttribute('normal',new THREE.Float32BufferAttribute(pos.map((_,i)=>i%3==1?1:0),3));rg.setAttribute('aR',new THREE.Float32BufferAttribute(aR,2));rg.setIndex(idx);
  const rm=new THREE.MeshStandardMaterial({roughness:.9,side:THREE.DoubleSide});rm.customProgramCacheKey=()=>'road'+CITY+HILLY+TRACK+!!area.OLD;rm.onBeforeCompile=s=>{s.uniforms.uN=nt;s.uniforms.uG={value:GT.value};s.uniforms.uRain=RAIN;s.uniforms.uTm=ENV.t;s.uniforms.uMir=ENV.mir;s.uniforms.uLp=ENV.lp;s.uniforms.uLc=ENV.lc;s.uniforms.uFg=ENV.fog;s.uniforms.uA={value:T(TRACK?'laterite_d':'worn_asphalt_d',1)};s.uniforms.uB={value:T(TRACK?'laterite_n':'worn_asphalt_n')};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aR;varying vec2 vR;').replace('#include <begin_vertex>','#include <begin_vertex>\nvR=aR;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uN,uA,uB,uG;varying vec2 vR;uniform float uRain,uFg,uTm,uMir;uniform vec4 uLp[8];uniform vec3 uLc[8];float wet;const bool CITY='+(CITY&&!area.OLD)+',HILLY='+HILLY+';float hh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4758.5);}').replace('#include <color_fragment>',`
vec2 p=vR;${FINE?POM:''}float ax=abs(p.x);vec3 a=texture2D(uN,p*.21).rgb,b=texture2D(uN,p*vec2(.031,.027)).rgb,c=texture2D(uN,p*.009).rgb;
vec3 tar=texture2D(uA,p*.19).rgb*(CITY?mix(.76,.94,b.g*.6+c.g*.5):mix(.55,1.05,b.g*.6+c.g*.5));tar=mix(tar,CITY?texture2D(uA,p.yx*.071+.3).rgb:texture2D(uA,p.yx*.53+.3).rgb*mix(.86,1.12,c.g),CITY?.35:.72);tar=mix(vec3(dot(tar,vec3(.33))),tar,CITY?.22:.26)*1.25+vec3(.028,.027,.025);
vec2 pc=floor(p/vec2(3.7,9.));float pr=hh(pc);vec2 pf=fract(p/vec2(3.7,9.))+(b.rg-.5)*.12;float pm=step(.76,pr)*step(.12,pf.x)*step(pf.x,.88)*step(.1,pf.y)*step(pf.y,.75);tar=mix(tar,tar*(pr>.88?.48:1.5),pm*.75);
float w1=p.x/2.9+(b.r-.5)*1.3+(a.g-.5)*.09,w2=p.y/7.3+(b.b-.5)*1.6+(a.r-.5)*.07;float ck=max(1.-smoothstep(.0,.0075,abs(fract(w1)-.5)),(1.-smoothstep(.0,.0032,abs(fract(w2)-.5)))*.8);tar*=1.-.26*ck*smoothstep(.50,.64,c.b);float sl=1.-smoothstep(.012,.02,abs(fract(p.x/4.1+(b.g-.5)*.8+.3)-.5));tar=mix(tar,vec3(.034),sl*.42*step(.66,c.g));
float ln=0.;if(CITY)for(int i=1;i<3;i++){float L0=1.2+3.4*float(i);ln=max(ln,step(abs(ax-L0),.07)*step(fract(p.y/9.),.38));}if(CITY)ln=max(ln,step(abs(ax-1.62),.05));ln*=smoothstep(.34,.62,a.g*.6+b.b*.6);tar=mix(tar,vec3(.52,.50,.44),ln*.75);
if(!CITY&&!${!!area.OLD}){ln=step(ax,.07)*step(fract(p.y/9.),.5);ln=max(ln,HILLY?step(abs(ax-4.25),.045)*step(.42,b.b):step(abs(ax-4.75),.05));if(!HILLY){float keep=smoothstep(.56,.70,c.r*.45+b.b*.35+.25*sin(p.y*.0137+1.)*.5+.12);ln*=keep*smoothstep(.40,.66,a.g*.55+b.r*.55);}tar=mix(tar,vec3(.6,.58,.52),ln*(HILLY?.8:.62));}
{// new chippings, square cuts filled in, oil and old skids
vec2 rp=mat2(.8,.6,-.6,.8)*p;vec3 g1=texture2D(uA,rp*.43).rgb,g3=texture2D(uA,rp.yx*.97+.2).rgb;float chip=smoothstep(0.030,0.055,g1.g*.5+g3.g*.5);
if(!CITY){float sec=smoothstep(-.15,.15,sin(p.y*.0061+.6)+.35*sin(p.y*.021));vec3 nw=mix(vec3(.030,.029,.029),vec3(.135,.130,.122),chip)*(.8+.45*b.g);nw=mix(nw,vec3(.050,.048,.047),exp(-pow((ax-1.0)/.34,2.))*.55+exp(-pow((ax-3.2)/.40,2.))*.6);tar=mix(tar*(.72+.5*chip),nw,sec*(HILLY?.35:.86));float gr=smoothstep(4.1,5.2,ax+(b.g-.5)*1.4)*(1.-smoothstep(5.3,5.9,ax));tar=mix(tar,vec3(.24,.215,.18)*(.35+1.2*chip),gr*smoothstep(.35,.6,chip)*.7);}
else tar*=.93+.14*chip;
float cy=p.y/23.,ci=floor(cy),h1=hh(vec2(ci,3.)),h2=hh(vec2(ci,7.)),yy=(fract(cy)-.5)*23.+(h1-.5)*12.;float cut=step(h2,.42)*step(abs(yy+(a.r-.5)*.12),.28+h1*.35)*step(abs(p.x-(h1-.5)*float(CITY?14:4)),1.6+h2*5.);tar=mix(tar,vec3(.040,.039,.038)*(.7+.7*chip),cut*.85);tar=mix(tar,tar*.45,cut*0.+step(h2,.42)*smoothstep(.05,.0,abs(abs(yy)-.30-h1*.35))*step(abs(p.x-(h1-.5)*float(CITY?14:4)),1.6+h2*5.)*.8);
vec2 op=vec2(mod(ax-.6,3.3)-1.65,mod(p.y+hh(vec2(floor(ax/3.3),floor(p.y/6.1)))*4.,6.1)-3.);float oh=hh(floor(vec2(ax/3.3,p.y/6.1))+5.);tar*=1.-.55*step(.62,oh)*smoothstep(.20+.35*oh,.0,length(op)+(a.g-.5)*.22);
float sk=step(.82,hh(vec2(floor(p.y/31.),floor(p.x/3.4))))*smoothstep(.10,.03,abs(mod(p.x+.06*sin(p.y*.2),1.7)-.85))*smoothstep(1.,.3,abs(fract(p.y/31.)-.5)*2.6);tar*=1.-.45*sk*(.4+a.r);}
float dust=CITY?smoothstep(9.0,11.3,ax+(b.g-.5)*2.2+(a.g-.5)*.8)*.95+smoothstep(2.7,1.3,ax+(b.r-.5))*.80+.20*smoothstep(.42,.66,texture2D(uN,p*vec2(.33,.012)+.2).g*.65+a.b*.35):HILLY?smoothstep(3.7,5.0,ax+(b.g-.5)*1.7)*1.4+smoothstep(.55,.85,texture2D(uN,p*vec2(.11,.019)).r*.65+c.g*.45)*.42:smoothstep(4.3,5.9,ax+(b.g-.5)*1.6)*1.35;vec3 du=mix(vec3(.17,.14,.105),vec3(.27,.225,.17),a.g);if(HILLY){du=mix(vec3(.150,.086,.052),vec3(.275,.172,.108),a.r*.5+a.g*.6);vec3 hg=texture2D(uG,p*.44).rgb;du=mix(du,mix(vec3(.050,.058,.020),vec3(.165,.138,.066),a.b)*(.2+1.4*hg.r)*1.35,smoothstep(5.2,6.5,ax+(b.g-.5)*2.6+(a.r-.5)*2.0)*.85);}vec3 gd=texture2D(uG,p*.47).rgb;du*=.35+1.3*gd.g;if(!CITY&&!HILLY){du*=vec3(.86,.80,.70);float gk=smoothstep(6.1,7.6,ax+(b.g-.5)*2.4+(a.r-.5)*1.1);du=mix(du,mix(vec3(.060,.082,.022),vec3(.155,.150,.060),b.b)*(.30+1.4*gd.r),gk*.92);dust=max(dust,smoothstep(5.2,5.7,ax+(a.g-.5)*.5)*1.4);}tar=mix(tar,du,clamp(dust*.75+.12*b.b,0.,1.));
{float lx=mod(ax-1.2,3.4)-1.7;tar*=1.-.36*exp(-pow(lx/.42,2.))*(.7+.6*b.g);if(CITY)tar*=1.+.30*exp(-pow((abs(lx)-.86)/.30,2.))*(.6+.6*c.r);}
if(CITY){// mud carried off the building sites, dried pale brown where wheels and rain left it, and worn crossings
vec3 m1=texture2D(uN,p*vec2(.24,.017)+.4).rgb,m2=texture2D(uN,p*.29+.1).rgb;float mp=smoothstep(.50,.68,m1.g*.5+m1.r*.2+m2.b*.3+.05*smoothstep(5.,11.,ax));tar=mix(tar,mix(vec3(.150,.112,.074),vec3(.245,.195,.138),m2.g)*(.45+1.05*gd.g),mp*.40);
// crazed tar: a net of fine cracks in the tired stretches; at the gutter the edge has broken away to sand and grit
float cz=(1.-smoothstep(.004,.016,abs(texture2D(uN,p*.37,2.6).g-.5)))+(1.-smoothstep(.004,.018,abs(texture2D(uN,p.yx*.31+.2,2.6).r-.5)));tar*=1.-.30*min(cz,1.)*smoothstep(.56,.65,b.g*.5+c.b*.3+.02*ax)*(1.-smoothstep(14.,40.,vViewPosition.z));
float gt_=smoothstep(10.62,10.80,ax+(a.r-.5)*1.3+(b.b-.5)*1.5);tar=mix(tar,mix(vec3(.150,.128,.098),vec3(.265,.232,.182),a.b)*(.34+1.3*gd.g),gt_*.88);tar*=1.-.40*gt_*(1.-smoothstep(10.8,11.0,ax+(a.r-.5)*1.3+(b.b-.5)*1.5));
float zz=1e3;zz=min(zz,min(abs(p.y-546.),abs(p.y-574.)));zz=min(zz,min(abs(p.y-1248.),abs(p.y-1276.)));zz=min(zz,min(abs(p.y-1686.),abs(p.y-1714.)));float zb=step(zz,1.7)*step(1.8,ax)*step(ax,11.)*step(fract(p.x/1.05),.52)*smoothstep(.36,.52,a.g*.5+b.r*.5);tar=mix(tar,vec3(.56,.54,.49),zb*.8);}
{// swept-up dirt, squashed litter, leaves and paan stains along the gutter
float gz=CITY?smoothstep(7.4,11.2,ax)*.9+.12+smoothstep(2.6,1.3,ax)*.5:smoothstep(3.0,5.6,ax)*.75+.05;for(int k=0;k<2;k++){float sc=k==0?3.1:7.7;vec2 lp=p*sc+float(k)*13.7,lc=floor(lp),lf=fract(lp)-.5;float lh=hh(lc),an=lh*44.;lf=mat2(cos(an),sin(an),-sin(an),cos(an))*lf;float on=step(1.-gz*(k==0?.11:.22),lh)*(1.-smoothstep(.7,1.05,length(lf/vec2(.07+.13*fract(lh*71.),.05+.09*fract(lh*37.)))+(a.r-.5)*1.5+(b.g-.5)*.8));float q=fract(lh*131.);vec3 lcx=k==1?(q<.6?vec3(.15,.10,.045):vec3(.22,.16,.075)):q<.35?vec3(.40,.38,.33):q<.5?vec3(.10,.13,.18):q<.60?vec3(.24,.09,.07):q<.8?vec3(.045):vec3(.28,.23,.16);tar=mix(tar,lcx*(.45+.4*a.b),on*.62*(1.-uRain*.4));}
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
function palm(nj){const r=rng(9),V=[],C=[],N=[],tri=(a,b,c,col)=>{V.push(...a,...b,...c);for(let i=0;i<3;i++){C.push(...col);N.push(0,1,0)}};
  const lean=y=>[.02*y*y*.35,y,0],R=(y,a,q)=>{const c=lean(y);return[c[0]+Math.cos(a)*q,c[1],Math.sin(a)*q]};for(let k=0;k<7;k++)for(let i=0;i<6;i++){const a=i*1.047,b=a+1.047,y=k*1.2,z=y+1.2,p=.2-k*.012,g=k%2?.30:.25,col=[g,g*.86,g*.68];tri(R(y,a,p),R(z,a,p),R(y,b,p),col);tri(R(y,b,p),R(z,a,p),R(z,b,p),col)}
  const o=lean(8.4);for(let i=0;i<17;i++){const a=i*2.4,up=i<6?.75:i<12?.25:-.35,len=2.9+r()*.8;let p=o,pw=0;for(let j=1;j<=nj;j++){const t=j/nj,q=[o[0]+Math.cos(a)*len*t,o[1]+up*2*t-t*t*(1.7+(i%3)*.4),o[2]+Math.sin(a)*len*t],w=.62*Math.sin(Math.min(1,t*1.15)*2.75)+.03,g=.17+r()*.09,col=[g*.62,g,g*.28];for(const s of[1,-1]){const e=(u,x)=>[u[0]-Math.sin(a)*x*s,u[1]-x*.45,u[2]+Math.cos(a)*x*s];tri(p,q,e(q,w),col);tri(p,e([(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2],w*1.05),e(p,pw),col)}p=q;pw=w*.55}}
  const g=new THREE.BufferGeometry();for(const[n,d]of[['position',V],['normal',N],['color',C]])g.setAttribute(n,new THREE.Float32BufferAttribute(d,3));return g}
export function plantPalms(scene,list){const r=rng(9),near=palm(7),far=palm(3),mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),by={},M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0);
  // in patches, so that those behind the camera and those out of the sun's square cost nothing
  for(const l of list)(by[Math.floor(l[0]/140)+(l[1]>0?'a':'b')+(Math.abs(l[1])>45?'f':'n')]||=[]).push(l);
  for(const q in by){const l=by[q],m=new THREE.InstancedMesh(near,mat,l.length);l.forEach(([s,x,k,y=0],i)=>{const o=at(s,x);M.compose(new THREE.Vector3(o.x,y-.6,o.z),Q.setFromAxisAngle(Y,r()*6.3),new THREE.Vector3(k,k,k));m.setMatrixAt(i,M)});m.castShadow=q.endsWith('n');m.computeBoundingSphere();scene.add(m);reach.push([m,(parseInt(q)+.5)*140,1e4,near,far,q.endsWith('f')?60:130])}}
