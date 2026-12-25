// Dhaka's local buses: a rounded steel body, two big windscreens, sliding glass in aluminium frames, a cream band over a coloured one, and years of scrapes.
import * as THREE from 'three';
import {rng} from './util.js';
const pick=(r,a)=>a[r()*a.length|0];
import {FINE,box,bar,ball,cyl,wheel,shell,prof,SOFT,CHROME,GLASS} from './parts.js';
export const BL=4.8,BW=1.21,PXB=160,TW=1536;const S={k:SOFT},C={k:CHROME},A=[1,-1];
export const DOOR=[3.2,4.2],AXLE=[2.5,-2.75],TOP=k=>k=='double'?4.55:k=='coach'?3.32:3.08,RH=k=>k=='double'?752:k=='coach'?560:512;
const CREAM='#e4dcc2';
// lofted body: rounded roof edges, round corners in plan, windscreen leaning back
export function busBody(k){const T=TOP(k),ns=FINE?9:5,nr=FINE?7:4,sec=[[.975,.40],[1,.62],[1,1.0],[1,1.62],[.992,2.1],[.982,2.45]].concat(k=='double'?[[.98,3.0],[.975,3.6],[.97,3.95]]:k=='coach'?[[.98,2.86]]:[]),y0=sec.at(-1)[1],x0=sec.at(-1)[0],ring=[];for(const q of sec)ring.push(q);for(let i=1;i<=nr;i++){const a=i/nr*Math.PI/2;ring.push([x0-.30+Math.cos(a)*.30,y0+Math.sin(a)*(T-y0-.07)])}for(const x of[.45,.2,0])ring.push([x,T-.07+.07*(1-(x/.7)**2)]);
  const st=[],R=.27;for(let i=0;i<=ns;i++){const a=i/ns*Math.PI/2;st.push([BL-R+Math.cos(a)*0+Math.sin(Math.PI/2-a)*R,R*(1-Math.sin(a))])}const nl=FINE?36:12;for(let i=1;i<nl;i++)st.push([BL-R-(2*BL-2*R)*i/nl,0]);for(let i=ns;i>=0;i--)st.push([-st[i][0],st[i][1]]);
  const P=[],I=[],c=ring.length,row=c*2-1,lean=(y,z)=>z>0?-.13*Math.max(0,y-1.5)**1.25*Math.min(1,Math.max(0,(z-3.6)/1.2)):Math.max(0,y-1.6)*.05*Math.min(1,Math.max(0,(-z-3.8)/1));for(const[z,ins]of st){const pt=(x,y,s)=>{const top=Math.max(0,(y-(T-.35))/.35),X=Math.max(0,x*BW-ins*(x>.25?1:x/.25));P.push(s*X,y-ins*.35*top,z+lean(y,z))};for(const[x,y]of ring)pt(x,y,1);for(let j=c-2;j>=0;j--)pt(ring[j][0],ring[j][1],-1)}
  for(let i=0;i<st.length-1;i++)for(let j=0;j<row-1;j++){const a=i*row+j,b=a+1,d=a+row,e=d+1;I.push(a,d,b,b,d,e)}
  for(const[i,f]of[[0,0],[st.length-1,1]]){const at=P.length/3,o=i*row*3;for(let j=0;j<row*3;j++)P.push(P[o+j]);for(let j=0;j<c-1;j++){const a=at+j,b=a+1,d=at+row-1-j,e=d-1;f?I.push(a,d,b,b,d,e):I.push(a,b,d,b,e,d)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));
  // make sure every face looks outwards
  const v=[0,0,0].map(()=>new THREE.Vector3()),n=new THREE.Vector3(),m=new THREE.Vector3();for(let i=0;i<I.length;i+=3){v.forEach((q,j)=>q.fromArray(P,I[i+j]*3));m.copy(v[0]).add(v[1]).add(v[2]).divideScalar(3);n.copy(v[1]).sub(v[0]).cross(v[2].sub(v[0]));m.set(m.x,(m.y-T*.45)*.6,Math.abs(m.z)>BL-.35?m.z*.6:0);if(n.dot(m)<0)[I[i+1],I[i+2]]=[I[i+2],I[i+1]]}
  if(k=='coach')g.scale(1,1,1.14);g.setIndex(I);g.computeVertexNormals();return{g,c:0xffffff,t:1,k:9}}
// one sheet per bus: left side, right side, front and back; then the same again saying what each bit is made of
export function busTex(k,phone,o){const H=RH(k),q=phone?.5:1,cv=document.createElement('canvas');cv.width=TW*q;cv.height=H*6*q;const g=cv.getContext('2d'),r=rng(k=='double'?5:9),dbl=k=='double';g.scale(q,q);const G='#f00',L='#0f0',TR='#00f',FIX='#0ff',HOLE='#fff',base='#ffffff';g.fillStyle='#000';g.fillRect(0,H*3,TW,H*3);
  let oy,ox,mx=1;const X=x=>ox+x*mx*PXB,Y=y=>oy-y*PXB;
  const shape=(x0,y0,x1,y1,rad)=>{const a=Math.min(X(x0),X(x1)),b=Math.max(X(x0),X(x1));g.beginPath();g.roundRect(a,Y(y1),b-a,(y1-y0)*PXB,rad*PXB)},R=(x0,y0,x1,y1,c,m,rad=0)=>{shape(x0,y0,x1,y1,rad);g.fillStyle=c;g.fill();if(m){oy+=H*3;shape(x0,y0,x1,y1,rad);g.fillStyle=m;g.fill();oy-=H*3}},poly=(p,c,m)=>{for(const d of m?[0,H*3]:[0]){g.beginPath();p.forEach((a,i)=>g[i?'lineTo':'moveTo'](X(a[0]),Y(a[1])+d));g.closePath();g.fillStyle=d?m:c;g.fill()}},ln=(p,c,w,m)=>{for(const d of m?[0,H*3]:[0]){g.beginPath();p.forEach((a,i)=>g[i?'lineTo':'moveTo'](X(a[0]),Y(a[1])+d));g.strokeStyle=d?m:c;g.lineWidth=w*PXB;g.lineJoin='round';g.stroke()}},disc=(x,y,rad,c,m)=>{for(const d of m?[0,H*3]:[0]){g.beginPath();g.arc(X(x),Y(y)+d,rad*PXB,0,7);g.fillStyle=d?m:c;g.fill()}},
  text=(t,x,y,h,f,o_,fo='"Galada","Hind Siliguri"',max=9)=>{g.save();g.translate(X(x),Y(y));g.font=`700 ${h*PXB}px ${fo}`;g.textAlign='center';g.textBaseline='middle';const k=Math.min(1,max*PXB/g.measureText(t).width);g.scale(k,1);if(o_){g.lineWidth=h*PXB*.2;g.lineJoin='round';g.strokeStyle=o_;g.strokeText(t,2,3)}g.fillStyle=f;g.fillText(t,0,0);g.restore()};
  // painted text has to keep its own colour, so it is stamped into the material half as well
  const paint=(t,x,y,h,f,o_,fo,max)=>{text(t,x,y,h,f,o_,fo,max);oy+=H*3;text(t,x,y,h,FIX,o_?FIX:null,fo,max);oy-=H*3};
  const glass=(x0,y0,x1,y1,rad,see)=>{if(see){R(x0,y0,x1,y1,'#000',HOLE,rad);return}R(x0,y0,x1,y1,'#0c1215',G,rad);shape(x0,y0,x1,y1,rad);g.save();g.clip();const l=g.createLinearGradient(0,Y(y1),0,Y(y0));l.addColorStop(0,'#06090b');l.addColorStop(1,'#253036');g.fillStyle=l;g.fillRect(0,oy-H,TW,H);g.restore()};
  const seam='rgba(20,18,15,.55)',lvl=dbl?[1.62,3.0]:[1.62],yt=dbl?2.42:2.52;
  const wash=(w,x)=>{ // shade of the lower panel: ribs, a darker sweep, a pale one
    const l=g.createLinearGradient(0,Y(1.6),0,Y(.4));l.addColorStop(0,'#fff');l.addColorStop(.35,'#efefef');l.addColorStop(.42,'#cfcfcf');l.addColorStop(.46,'#f6f6f6');l.addColorStop(1,'#b4b4b4');g.globalCompositeOperation='multiply';g.fillStyle=l;g.fillRect(x-w/2,Y(1.62),w,1.3*PXB);g.globalCompositeOperation='source-over'};
  for(const sd of[0,1]){oy=(sd+1)*H-4;ox=TW/2;mx=1;const left=sd==0;g.save();g.beginPath();g.rect(0,sd*H,TW,H);g.rect(0,(sd+3)*H,TW,H);g.clip();g.fillStyle=base;g.fillRect(0,sd*H,TW,H);
    // the sweeps every bus body shop in the city paints
    const sw=(a,c,m)=>{for(const d of m?[0,H*3]:[0]){g.save();g.beginPath();g.rect(0,(sd+(d?3:0))*H,TW,H);g.clip();g.beginPath();g.moveTo(X(-4.9),Y(a[0])+d);g.bezierCurveTo(X(-2.2),Y(a[1])+d,X(.6),Y(a[2])+d,X(4.9),Y(a[3])+d);g.lineTo(X(4.9),Y(a[3]-a[4])+d);g.bezierCurveTo(X(.6),Y(a[2]-a[4]*2.1)+d,X(-2.2),Y(a[1]-a[4]*1.5)+d,X(-4.9),Y(a[0]-a[4]*.4)+d);g.closePath();g.fillStyle=d?m:c;g.fill();g.restore()}};
    if(!dbl){R(-4.9,1.60,4.9,3.2,CREAM,FIX);sw([.62,.62,1.5,1.86,.24],o?'#e8b62c':'#f0ead6',FIX);sw([.50,.50,1.28,1.66,.09],o?'#b3202a':'rgba(0,0,0,.28)',o?FIX:0);R(-4.9,2.62,4.9,2.74,base);R(-4.9,2.60,4.9,2.62,'#8d8a80',TR);R(-4.9,2.74,4.9,2.76,'#8d8a80',TR)}
    else{R(-4.9,2.48,4.9,2.72,CREAM,FIX);R(-4.9,2.70,4.9,2.74,'#d8b02c',FIX);R(-4.9,3.92,4.9,4.6,'rgba(0,0,0,.05)')}
    wash(TW,TW/2);
    for(const[li,b]of lvl.entries()){const t=b+(dbl?.78:.90),n=8,z0=-4.55,z1=li?4.5:left?DOOR[0]-.12:4.42,w=(z1-z0)/n;R(z0-.05,b-.05,z1+.05,t+.05,'#33363a',TR,.03);for(let i=0;i<n;i++){const a=z0+i*w+.045,c=a+w-.09,open=r()<.62,m=(a+c)/2,right=r()<.5;
        if(o){glass(a,b,c,t,.05,1);for(const[u,v]of[[m-.022,m+.022]])R(u,b,v,t,'#a9aca8',TR)}
        else{glass(a,b,c,t,.05);if(r()<.72){shape(a,b,c,t,.05);g.save();g.clip();for(let j=0;j<(r()<.5?2:1);j++){const hx=a+.2+j*.42+r()*.12,hy=b+.30+r()*.08;R(hx-.17,b-.1,hx+.17,hy-.10,pick(r,['#5b3a34','#6d6a5c','#2f4656','#4d5a3a','#6a5a6d','#80796a']));disc(hx,hy,.10,'#3a2619');g.beginPath();g.arc(X(hx),Y(hy+.03),.105*PXB,Math.PI,0);g.fillStyle='#0b0908';g.fill()}g.restore()}
          R(right?m:a,b,right?c:m,t,'rgba(150,170,172,.17)');if(open)R(right?a:m,b,right?m:c,t,'rgba(0,0,0,.28)');R(m-.02,b,m+.02,t,'#a9aca8',TR);if(r()<.3)R(a,b,a+.14,t,pick(r,['#7a2a2a','#2a4a6a','#9a8440']),0)}
        ln([[a,b],[c,b],[c,t],[a,t],[a,b]],'#b2b5b0',.022,TR);ln([[a+.02,b+.27],[c-.02,b+.27]],'#8f928d',.016,TR);ln([[a+.02,b+.14],[c-.02,b+.14]],'#8f928d',.012,TR)}}
    if(left){if(o)R(DOOR[0],.38,DOOR[1],2.52,'#000',HOLE,.05);else{R(DOOR[0],.42,DOOR[1],2.52,'#1a1c1e',TR,.05);glass(DOOR[0]+.07,1.45,DOOR[0]+.46,2.42,.04);glass(DOOR[1]-.46,1.45,DOOR[1]-.07,2.42,.04);R(DOOR[0]+.07,.5,DOOR[0]+.46,1.38,base);R(DOOR[1]-.46,.5,DOOR[1]-.07,1.38,base)}ln([[DOOR[0],.4],[DOOR[0],2.52],[DOOR[1],2.52],[DOOR[1],.4]],'#8f928d',.04,TR)}
    else if(!o){glass(3.5,1.62,4.3,2.5,.06);ln([[3.5,1.62],[4.3,1.62],[4.3,2.5],[3.5,2.5],[3.5,1.62]],'#b2b5b0',.03,TR)}
    for(let z=-4.2;z<4.4;z+=1.18){ln([[z,.42],[z,1.55]],seam,.008);for(let y=.5;y<1.55;y+=.11){g.fillStyle='rgba(30,26,20,.5)';g.fillRect(X(z+.03),Y(y),1.6,1.6)}}ln([[-4.8,1.55],[4.8,1.55]],'#9b9c94',.026,TR);ln([[-4.8,.60],[4.8,.60]],'#6d6e68',.03,TR);for(const z of[-1.6,-.4,.8])ln([[z,.45],[z+1,.45],[z+1,.95],[z,.95],[z,.45]],seam,.009);
    for(let i=0;i<5;i++)disc(-4+i*2,.72,.028,'#d8801c',L);
    for(const z of AXLE){for(const d of[0,H*3]){g.beginPath();g.arc(X(z),Y(.47)+d,.565*PXB,0,7);g.fillStyle=d?HOLE:'#050505';g.fill()}g.beginPath();g.arc(X(z),Y(.47),.60*PXB,3.0,6.42);g.strokeStyle='#22221f';g.lineWidth=10;g.stroke()}
    mx=1;const tx=(t,z,...a)=>{g.save();if(left){g.translate(TW,0);g.scale(-1,1);const m=mx;paint(t,-z,...a);g.restore()}else{paint(t,z,...a);g.restore()}};
    // whole panels beaten out and left in filler
    for(let i=0;i<(o?2:5);i++){const x=[-1.75,.35,-4.4,1.2,-.7][i]+r()*.5,w=.3+r()*.45,y=.64+r()*.2;R(x,y,x+w,y+.3+r()*.4,pick(r,['rgba(148,144,132,.82)','rgba(120,96,78,.78)','rgba(168,162,148,.7)']),FIX,.05)}
    if(o){tx('টান দেন পরিবহন',-.15,1.20,.46,'#fff6d8','#5a0f12',undefined,3.9);tx('ফার্মগেট • কাওরান বাজার • বাংলামোটর • শাহবাগ',-.6,2.68,.115,'#fff','rgba(0,0,0,.55)','"Hind Siliguri"',7);tx('সিটিং সার্ভিস',-3.95,1.28,.17,'#fff6d8','#3a0c0e','"Hind Siliguri"',1.3);tx('হাফ ভাড়া নাই',-3.95,1.03,.12,'#ffe06a','rgba(0,0,0,.6)','"Hind Siliguri"',1.3)}
    if(!o){if(dbl)tx('দুরন্ত পরিবহন',dbl?-.2:.1,1.30,.33,'#f4ecd4','#2a1512',undefined,3.4);tx('সিটিং সার্ভিস',-3.85,1.30,.16,'#f4ecd4','rgba(0,0,0,.6)','"Hind Siliguri"',1.3);tx('মিরপুর • ফার্মগেট • শাহবাগ • মতিঝিল',-.7,dbl?2.60:2.68,.115,dbl?'#8a1a1c':'#7a1a1c',null,'"Hind Siliguri"',6);tx('ধাক্কা দিবেন না',3.0*(left?-1:1)*-1,.93,.10,'#f0d878',null,'"Hind Siliguri"',1.1)}
    // scrapes along the flanks, filler and rust along the skirt
    for(let i=0;i<70;i++){const x=(r()-.5)*9.4,y=.45+r()*1.05,l=.1+r()*r()*2.1;g.strokeStyle=`rgba(${pick(r,['205,200,188','96,60,36','34,30,28','150,146,136'])},${.2+r()*.45})`;g.lineWidth=.7+r()*2.6;g.beginPath();g.moveTo(X(x),Y(y));g.lineTo(X(x+l),Y(y+(r()-.5)*.05));g.stroke()}
    for(let i=0;i<9;i++){const x=(r()-.5)*9,y=.5+r()*.7,w=.1+r()*.28;g.fillStyle=pick(r,['rgba(108,66,42,.8)','rgba(136,134,126,.8)','rgba(122,74,46,.7)']);g.beginPath();for(let a=0;a<6.3;a+=.5)g.lineTo(X(x+Math.cos(a)*w*(.7+r()*.5)),Y(y+Math.sin(a)*w*.55*(.7+r()*.5)));g.fill()}
    const s=g.createLinearGradient(0,Y(1.1),0,Y(.4));s.addColorStop(0,'rgba(92,72,50,0)');s.addColorStop(1,'rgba(92,72,50,.7)');g.fillStyle=s;g.fillRect(0,Y(1.1),TW,PXB*.75);for(let i=0;i<60;i++){const x=(r()-.5)*9.6,h=.1+r()*.5;g.fillStyle=`rgba(60,46,32,${r()*.22})`;g.fillRect(X(x),Y(1.6),1+r()*4,h*PXB)}
    g.restore()}
  // ---- front
  oy=H*3-4;ox=230;mx=1;const W2=BW;g.fillStyle=base;g.fillRect(0,H*2,TW,H);R(-1.4,dbl?2.48:2.62,1.4,dbl?2.75:3.2,CREAM,FIX);wash(460,230);
  const ws=(b,t,see)=>{R(-1.12,b-.04,1.12,t+.04,'#0c0d0e',TR,.12);glass(-1.08,b,-.025,t,.09,see);glass(.025,b,1.08,t,.09,see);};ws(1.52,dbl?2.40:2.55,!!o);if(dbl)ws(3.0,3.8);
  if(!o){R(-1.0,2.36,1.0,2.5,'#a81c22',FIX);for(const s of A){disc(-.6,1.98,.12,'#3a2619');R(-.82,1.56,-.38,1.86,'#6f8495')}for(const x of[-.62,.42])ln([[x,1.53],[x+.5,1.62]],'#08090a',.02,TR)}
  poly([[-1.21,.66],[-.2,.72],[.35,.95],[1.21,1.34],[1.21,1.16],[.4,.80],[-.2,.62],[-1.21,.57]],o?'#e8b62c':'#f0ead6',FIX);ln([[-1.2,1.47],[1.2,1.47]],'#c2c3bc',.03,TR);
  // nose: wide slats between two swept lamp clusters in yellow surrounds
  poly([[-.56,.80],[.56,.80],[.62,1.24],[-.62,1.24]],'#0b0c0d',TR);for(let i=0;i<6;i++){const y=.835+i*.068;ln([[-.555-i*.008,y],[.555+i*.008,y+(i==3?.012:0)]],i==1?'#6f706a':'#b9bab3',.026,TR);ln([[-.555,y-.018],[.555,y-.018]],'#2a2b2a',.010,TR)}disc(0,1.02,.082,'#c9cac4',TR);disc(0,1.02,.058,o?'#a81c22':'#22252a',FIX);
  for(const s of A){const q=(a,c,m)=>poly(a.map(([x,y])=>[s*x,y]),c,m);q([[.60,.74],[1.06,.80],[1.21,1.02],[1.21,1.46],[1.10,1.44],[.90,1.27],[.64,1.20]],'#d9a51e',FIX);q([[.645,.79],[1.04,.845],[1.175,1.03],[1.175,1.39],[1.09,1.37],[.90,1.215],[.68,1.155]],'#101214',TR);
    disc(s*.785,.985,.120,'#8f9a9d',TR);if(s>0||o){disc(s*.785,.985,.104,'#e3e8e6',L);disc(s*.785,.985,.045,'#a9b8bc',L)}else{disc(s*.785,.985,.104,'#cfd6d2',L);ln([[s*.72,.92],[s*.80,1.0],[s*.77,1.08]],'#20262a',.010,TR);ln([[s*.80,1.0],[s*.88,.97]],'#20262a',.010,TR)}
    disc(s*.975,1.055,.088,'#8f9a9d',TR);disc(s*.975,1.055,.074,'#dfe5e6',L);q([[1.075,1.03],[1.155,1.10],[1.155,1.34],[1.085,1.32]],'#dc7a16',L);ln([[s*.62,1.3],[s*.9,1.34],[s*1.12,1.5]],seam,.010)}
  poly([[-.95,1.27],[-.70,1.25],[-.62,1.38],[-.80,1.44],[-.98,1.40]],'rgba(150,144,130,.85)',FIX);
  R(-1.4,.3,1.4,.62,'#1d1f21',TR);if(o){paint('টান দেন',0,1.345,.17,'#fff6d8','#5a0f12',undefined,1.1)}
  R(-1.02,dbl?2.5:2.64,1.02,dbl?2.72:2.92,'#141414',TR,.03);if(o)paint('ফার্মগেট ⇄ শাহবাগ',0,2.775,.19,'#ffcf3a',null,'"Hind Siliguri"',1.9);
  // ---- back
  ox=700;mx=1;R(-1.4,dbl?2.48:2.62,1.4,dbl?2.75:3.2,CREAM,FIX);wash(460,700);for(const b of lvl){R(-.92,b+.18,.92,b+.86,'#101214',TR,.1);glass(-.88,b+.22,.88,b+.82,.08,!!o)}
  for(const s of A){R(s*.92,.86,s*1.13,1.60,'#17181a',TR,.03);R(s*.945,1.37,s*1.115,1.57,'#a50f13',L);if(s>0){R(s*.945,1.15,s*1.115,1.34,'#d0761c',L);R(s*.945,.90,s*1.115,1.12,'#d8d2c4',L)}else{R(s*.945,1.15,s*1.115,1.34,'#3a332a',TR);disc(s*1.03,1.245,.034,'#c9b98a',TR);disc(s*1.03,1.245,.018,'#2a2018',TR);R(s*.945,.90,s*1.115,1.12,'#d8d2c4',L);ln([[s*.95,.93],[s*1.05,1.03],[s*1.11,1.0]],'#1c1c1a',.012,TR)}}
  R(-1.4,.3,1.4,.60,'#1d1f21',TR);
  // engine door: pressed louvres, soot, hinges, a patch riveted on
  ln([[-.84,.63],[.84,.63],[.84,1.36],[-.84,1.36],[-.84,.63]],'rgba(16,14,12,.8)',.014,TR);for(const[a,c]of[[-.76,-.10],[.10,.76]])for(let i=0;i<7;i++){const y=.68+i*.062;ln([[a,y],[c,y]],'#0c0c0c',.030,TR);ln([[a,y+.020],[c,y+.020]],'rgba(235,228,210,.40)',.010)}for(const x of[-.6,.6])R(x-.05,1.34,x+.05,1.40,'#4a4844',TR);
  R(-.36,.62,.36,.80,'#c9971f',FIX,.01);g.save();g.translate(1400,0);g.scale(-1,1);paint('ঢাকা মেট্রো ব ১১-৪০৭২',0,.71,.088,'#17130c',null,'"Hind Siliguri"',.68);
  if(!o){paint('STOP',-1.03,.80,.070,'#f4efe0',null,'"Hind Siliguri"',.2);paint('দুরন্ত পরিবহন',0,1.475,.15,'#f6efd8','#4a1010',undefined,1.5);R(.16,1.02,.62,1.30,'#8b8778',FIX,.01);for(let i=0;i<6;i++)for(const y of[1.04,1.28])disc(.19+i*.08,y,.007,'#4a463c',FIX)}
  g.restore();
  if(o){g.save();g.translate(1400,0);g.scale(-1,1);paint(o.s,0,1.40,.24,'#fff6d8','#5a0f12',undefined,1.75);paint('সাবধান! ১০০ হাত দূরে থাকুন',0,1.18,.12,'#ffe06a','rgba(0,0,0,.6)','"Hind Siliguri"',1.7);g.restore();oy=oy}
  for(let i=0;i<60;i++){const x=(r()-.5)*2.2,y=.6+r()*.9,l=.05+r()*.5;for(const c of[230,700]){ox=c;g.strokeStyle=`rgba(${pick(r,['205,200,188','96,60,36','34,30,28'])},${.15+r()*.35})`;g.lineWidth=.7+r()*2;g.beginPath();g.moveTo(X(x),Y(y));g.lineTo(X(x+l),Y(y));g.stroke()}}
  ox=700;const sm=g.createLinearGradient(0,Y(1.5),0,Y(.5));sm.addColorStop(0,'rgba(40,34,28,0)');sm.addColorStop(1,'rgba(40,34,28,.72)');g.fillStyle=sm;g.fillRect(470,Y(1.5),460,PXB);
  const t=new THREE.CanvasTexture(cv);t.flipY=false;t.colorSpace=THREE.NoColorSpace;t.anisotropy=phone?2:8;return t}
export const busGLSL=k=>{const H=RH(k);return`
if(mk==9){bool sd=abs(vN_.x)>.52,up=vN_.y>.66;vec2 q=sd?vec2(${TW/2}.+vO.z*${k=='coach'?(PXB/1.14).toFixed(3):PXB+'.'},(vO.x>0.?${H-4}.:${2*H-4}.)-vO.y*${PXB}.):vec2((vN_.z>0.?230.:700.)+vO.x*${PXB}.,${3*H-4}.-vO.y*${PXB}.);
 vec2 sz=vec2(${TW}.,${H*6}.);vec3 cc=texture2D(uSkin,q/sz).rgb,mm=texture2D(uSkin,(q+vec2(0.,${3*H}.))/sz).rgb;cc=cc*cc*(cc*.3+.7);if(up){${k=='coach'?'cc=vec3(.92);mm=vec3(0.);':'cc=vec3(.60,.57,.48);mm=vec3(0.,1.,1.);'}}
 if(min(mm.r,min(mm.g,mm.b))>.5&&!up)discard;
 #ifdef DOUBLE_SIDED
 if(!gl_FrontFacing){cc=${k=='coach'?'vec3(.085,.08,.075);if(false)cc=':''}vO.y>2.52?vec3(.36,.33,.26):vO.y>1.55?vec3(.30,.27,.20):vec3(.10,.17,.14);cc*=.86+.14*step(.03,abs(fract(vO.z*.85)-.5));mm=vec3(0.,0.,1.);diffuseColor.rgb=cc;mk=6;}else
 #endif
 {float trim=max(mm.r,max(mm.g,mm.b));diffuseColor.rgb=mix(diffuseColor.rgb*cc,cc,smoothstep(.25,.75,trim));bool fx=mm.g>.5&&mm.b>.5;mk=fx?0:mm.r>.5?1:mm.g>.5?(cc.r>.22&&cc.g<.10?5:cc.r>cc.b*2.5?7:4):mm.b>.5?(cc.r>.3?2:3):0;if(mk==4&&vO.z<0.)mk=1;}}`};
// everything bolted on: bumpers, mirrors, roof rack, wheels, ladder, mudflaps
export function busParts(k,own){const T=TOP(k),p=[busBody(k)],CR=0xbfc0b8;
  p.push(shell([[.40,1.16,BL+.13,BL-.35,0,.3],[.46,1.2,BL+.17,BL-.35,0,.3],[.62,1.2,BL+.17,BL-.35,0,.3],[.67,1.16,BL+.13,BL-.35,0,.3]],0xd2cbb4,{...S,n:28}),shell([[.40,1.16,-BL+.35,-BL-.09],[.46,1.2,-BL+.35,-BL-.12],[.60,1.2,-BL+.35,-BL-.12],[.65,1.16,-BL+.35,-BL-.08]],0x2a2c2e,{...S,n:28}),box(.5,.13,.012,0,.545,BL+.175,0xeeeadc,S),box(.5,.13,.012,0,.53,-BL-.125,0xeeeadc,S),bar([-.95,.76,BL+.14],[.95,.76,BL+.14],.018,CR,C),A.map(s=>[bar([s*.95,.76,BL+.14],[s*.95,.5,BL+.12],.018,CR,C),box(.03,.4,.4,s*1.0,.36,AXLE[1]-.66,0x14130f,S)]));
  for(const b of p)if(b?.g&&(b.c==0xd2cbb4||b.c==0x2a2c2e)){const q=b.g.attributes.position,f=b.c==0xd2cbb4;for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i);if(Math.abs(z)<BL-.05)continue;const d=Math.exp(-(((x+(f?.72:-.55))/.24)**2)),e=Math.exp(-(((x-(f?.95:-.9))/.3)**2));q.setZ(i,z-Math.sign(z)*(.075*d));q.setY(i,q.getY(i)-.055*e+.03*d)}b.g.computeVertexNormals()}
  p.push(A.map(s=>[wheel(s*1.02,AXLE[0],.47,.27,0xa8322a,{truck:1,steer:1}),wheel(s*1.02,AXLE[1],.47,.30,0xa8322a,{truck:1}),wheel(s*.72,AXLE[1],.47,.27,0x3a3a38,{truck:1})]),box(2.0,.3,2*BL-.9,0,.45,0,0x141311,S));
  if(!own)p.push(A.map(s=>[bar([s*1.12,2.55,BL-.16],[s*1.40,2.50,BL+.20],.014,0x17181a,S),bar([s*1.40,2.50,BL+.20],[s*1.40,2.36,BL+.20],.012,0x17181a,S),shell([[1.92,.10,.035,-.02],[1.96,.115,.045,-.02],[2.32,.115,.045,-.02],[2.37,.10,.035,-.02]],0x17181a,{...S,n:20,m:new THREE.Matrix4().setPosition(s*1.40,0,BL+.20)}),box(.19,.36,.006,s*1.40,2.14,BL+.178,0x9fb2ba,{k:GLASS})]));
  if(!T||k!='double'){const z0=-4.1,z1=1.6;p.push(A.map(s=>[bar([s*.92,T+.17,z0],[s*.92,T+.17,z1],.016,CR,C),[z0,-2.2,-.3,z1].map(z=>bar([s*.92,T-.06,z],[s*.92,T+.17,z],.013,CR,C))]),[z0,z1].map(z=>bar([-.92,T+.17,z],[.92,T+.17,z],.016,CR,C)));for(let z=-3.6;z<1.5;z+=.62)p.push(bar([-.92,T+.05,z],[.92,T+.05,z],.011,CR,C));p.push(box(.8,.3,.6,.3,T+.2,-2.4,0x7a4a2a,S),box(.56,.24,.5,-.45,T+.17,-2.6,0x2f4a70,S),ball(.27,-.35,T+.24,-1.5,0xcdbf96,1.2,.75,1,S),ball(.25,.25,T+.23,-1.55,0xb9a87a,1.1,.75,1.1,S));
    p.push([.55,.85].map(x=>bar([-x,.7,-BL-.10],[-x,T+.17,-BL-.02],.014,CR,C)),Array.from({length:7},(_,i)=>bar([-.55,.92+i*.34,-BL-.09],[-.85,.92+i*.34,-BL-.09],.011,CR,C)))}
  return p}
// what you see inside your own bus, plus the panes that are pushed shut
export function busInside(){const p=[box(2.3,.05,2*BL-.3,0,.98,0,0x57493c,S),[-1.5,-.5,.5,1.5].map(()=>[])],Z=[0x7a2630,0x28486a,0x2b5f45];for(let i=0;i<8;i++)for(const x of[.73,-.73]){const z=-4.2+i*.82;if(x>0&&z>DOOR[0]-.8)continue;const c=Z[(i+(x>0?1:0))%3];p.push(shell([[1.40,.38,.20,-.20],[1.46,.40,.22,-.21],[1.51,.38,.2,-.2]],c,{...S,n:18,m:new THREE.Matrix4().setPosition(x,0,z)}),shell([[1.48,.385,-.17,-.26],[1.8,.39,-.19,-.29],[2.0,.38,-.22,-.31],[2.06,.33,-.24,-.29]],c,{...S,n:18,m:new THREE.Matrix4().setPosition(x,0,z)}),bar([x-.36,2.1,z-.27],[x+.36,2.1,z-.27],.014,0xb9b5a8,C),A.map(s=>bar([x+s*.34,1.0,z],[x+s*.34,1.42,z],.014,0x3a3a38,S)))}
  for(const x of[.36,-.36])p.push(bar([x,2.78,-4.4],[x,2.78,3],.016,0xc9c5ba,C));for(const z of[-3,-.6,1.8])p.push(bar([.36,1,z],[.36,2.78,z],.016,0xc9c5ba,C));p.push(bar([1.16,1.1,DOOR[0]+.05],[1.16,2.4,DOOR[0]+.05],.016,CR_,C),bar([1.16,1.1,DOOR[1]-.05],[1.16,2.4,DOOR[1]-.05],.016,CR_,C),box(.34,.04,.9,1.02,.66,3.7,0x55524a,C),box(.4,.04,.94,.9,.42,3.7,0x55524a,C));return p}
const CR_=0xc4c4be;
export function busPanes(){const o=[],w=(DOOR[0]-.12+4.55)/8,w2=(4.42+4.55)/8;for(const s of A)for(let i=0;i<8;i++){const W=s>0?w:w2,a=-4.55+i*W+.045,m=a+(W-.09)/2,front=(i*5+(s>0?1:0))%3>0,g=new THREE.PlaneGeometry((W-.09)/2,.9).rotateY(s*Math.PI/2);g.translate(s*1.192,2.07,front?m+(W-.09)/4:m-(W-.09)/4);o.push({g,c:0x9db4b6})}return o}
