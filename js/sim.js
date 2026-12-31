// Traffic without lanes. Each driver looks for the longest gap and dives into it.
import {clamp,lerp} from './util.js';
import {street,area,KERB,INN,CITY,HILLY,TRACK,COAST,gapAt,pinch} from './street.js';
import {SPEC,TOPS,BOTS,PLAID} from './models.js';
import {overlap,body,reach} from './takkor.js';import {bumps} from './deshi.js';
const A_={},B_={},RE={};
const R=Math.random,pick=a=>a[R()*a.length|0];
// white and cream first, the way the road looks; then silver, then whatever the paint shop had left
const TINT={chander:[0xc9962a,0xb8322a,0x2c6f9a,0x3a7a3c,0xd0702a],covered:[0xdcdbd5,0x23528f,0xc9962a,0x2c8150,0xdcdbd5],amb:[0xf0f0ec],car:[0xd6d5cf,0xd6d5cf,0xd9d6cb,0xc9bc97,0xc9bc97,0xb9ae86,0xb4b8ba,0xb4b8ba,0xa3a8aa,0x1b1d21,0x7c1a1e,0x24385a],wagon:[0xd6d5cf,0xd6d5cf,0xc9bc97,0xb4b8ba,0xc9c4ae,0x3b4a5c],jeep:[0xcbcac4,0x121417,0x6f7678,0x4a1a1e,0x3c4a36],pickup:[0xd8d7cf,0x2f5f92,0xcfcabb,0x2a4f7c,0xc9c4ae],auto:[0x1f7ab0,0xc42a30,0x2a9a58,0xe0a020],micro:[0xdcdbd5,0xdcdbd5,0xdcdbd5,0xd2cbb4,0xb4b8ba,0xb9bdb9,0x24262a],bus:[0x2c8150,0x2c8150,0x97232a,0x97232a,0x23528f,0xc9962a,0xb85424,0xd0cab6,0x5d3576],double:[0xb51d22],thela:[0xffffff],coach:[0x9c1620,0x1c3f86,0x1d6a42,0xe4e2da,0x2a2c34],mini:[0x1f3f7c,0x1f3f7c,0x1f3f7c,0x23684a,0x7a1f28,0x1f6a7a],leguna:[0xd9d8d0,0xd9d8d0,0xcfcdc2,0x3a6d9c,0xb8b9b4],rickshaw:[0x1d7a86,0xa3254f,0x2f5fa0,0x2f7d46,0xc77a1e],bike:[0xb11f24,0x1a1a1c,0x23477a],van:[0xffffff],truck:[0xd9a021,0xd9a021,0xcf8f1c,0xd8b23a,0x2a5f94,0xb0402a],cow:[0xb98f63,0x9c6a3e,0xd9cfbd,0x7a4a2a,0x4a3a30,0xc7ab84,0xe2dccf],cng:[0x1f7a4a,0x1f7a4a,0x1b6e42,0x258254,0x186440]};
const MIX=[['bike',22],['rickshaw',15],['van',4],['car',11],['wagon',5],['cng',15],['auto',3],['leguna',3],['micro',3],['jeep',2],['pickup',2],['truck',2],['covered',3],['bus',9],['coach',1],['mini',8],['thela',3],['double',1],['amb',1]],TOT=MIX.reduce((a,m)=>a+m[1],0);
const HMIX=[['chander',24],['bike',17],['cng',9],['pickup',9],['truck',9],['jeep',7],['micro',5],['bus',4],['cow',5],['covered',2],['amb',1],['car',2]],HTOT=HMIX.reduce((a,m)=>a+m[1],0);
const BMIX=[['chander',34],['bike',20],['pickup',15],['jeep',10],['cow',9],['cng',4],['truck',3]],BTOT=BMIX.reduce((a,m)=>a+m[1],0);
// the old town: rickshaws, vans of cloth and paper, handcarts; a small bus or a truck squeezes through now and then
const OMIX=[['rickshaw',36],['van',11],['thela',4],['bike',17],['cng',12],['leguna',3],['pickup',4],['car',4],['micro',2],['covered',2],['mini',2],['bus',2],['truck',1]],OTOT=OMIX.reduce((a,m)=>a+m[1],0),OUT=()=>area.OLD?.55:1.9;
const SMIX=[['auto',24],['chander',15],['cng',13],['bike',16],['car',9],['micro',8],['jeep',5],['pickup',5],['van',4],['bus',3],['mini',2],['covered',2],['wagon',3]],STOT=SMIX.reduce((a,m)=>a+m[1],0);
const mix=()=>COAST?[SMIX,STOT]:area.OLD?[OMIX,OTOT]:CITY?[MIX,TOT]:TRACK?[BMIX,BTOT]:HILLY?[HMIX,HTOT]:[RURAL,RTOT],RURAL=[['cng',10],['auto',12],['pickup',6],['van',16],['car',9],['wagon',4],['jeep',2],['bike',18],['bus',9],['coach',5],['mini',5],['thela',2],['truck',14],['covered',7],['amb',1],['leguna',7],['micro',8],['rickshaw',9],['cow',7]],RTOT=RURAL.reduce((a,m)=>a+m[1],0);
const prf=k=>pref[k]*KERB/11.4;const pref={chander:5.4,covered:4.4,amb:3.2,auto:8,wagon:4.2,jeep:3.8,pickup:4.6,rickshaw:8.8,van:9.2,thela:9.6,mini:7.6,coach:4.0,cng:6,car:4,micro:4,bus:7.5,leguna:8,bike:5.5,truck:4.2,double:7,cow:9.4};
const HUMPV=k=>k=='bike'?16:k=='truck'||k=='chander'||k=='jeep'?10:7;
const NONE=[];
export class Sim{
  constructor(ev){this.ev=ev;this.cars=[];this.peds=[];this.groups=[];this.scenes=[];this.count={};this.t=0;this.onroad=[];this.pl={s:0,x:0,L:0,W:0}}
  reset(s){this.cars=[];this.peds=[];this.groups=[];this.count={};this.scenes=[];this.posts=area.posts.map(q=>({s:q+R()*90,x:KERB-(CITY&&!area.OLD?1.8:.1),state:0}));
    for(const q of area.crash)this.crash(q+R()*70);
    for(let q=s+38;q<street.length-120;q+=area.gap[0]+R()*area.gap[1])this.group(q);
    for(let i=0;i<area.cars*3&&this.cars.length<area.cars;i++)this.spawn(s,true);for(let i=0;i<area.walk;i++)this.walker(s,true);for(let i=0;i<area.cross;i++)this.crosser(s,true)}
  look(k=pick([0,0,0,0,0,1,1,1,2,2,3,3,4,4,6,7,7,8])){return{k,sd:R(),tel:R()<.13?1:0,top:pick(TOPS),bot:k==1?pick(PLAID):pick(BOTS),h:.92+R()*.14}}
  add(k,o){if((this.count[k]||0)>=SPEC[k][2])return null;this.count[k]=(this.count[k]||0)+1;const[L,W,,v]=SPEC[k],c={k,L,W,v:0,row:R()*8|0,v0:v*(.8+R()*.45)*(area.OLD&&v<5?1.35:CITY||v<5?1:HILLY?1.05:1.45),psi:0,tilt:0,think:R()*.6,stop:0,tint:pick(TINT[k]),shove:0,ph:R()*9,sd:.02+R()*.96,...o};c.tl=c.l;this.cars.push(c);return c}
  spawn(ps,first){const[mx,tot]=mix();let q=R()*tot,k;for(const[n,w]of mx){if((q-=w)<0){k=n;break}}const[L,W]=SPEC[k],dir=R()<.56?1:-1,ahead=first?R()*2-1:R()<.72?1:-1,s=first?ps-70+R()*(CITY?250:330):ahead>0?ps+(CITY?170:235)+R()*30:ps-66-R()*20;if(s>street.length+230||s<-200||first&&dir>0&&Math.abs(s-ps)<13)return;
    const l=clamp(prf(k)+(R()-.5)*KERB*.5,INN+W/2+.2,KERB-W/2-.3);for(const c of this.cars)if(c.dir==dir&&Math.abs(c.s-s)<(c.L+L)/2+1.2&&Math.abs(c.l-l)<(c.W+W)/2+.3)return;
    // rickshaws, vans and bikes go the wrong way when it suits them
    const c=this.add(k,{dir,s,l,wrong:0});if(c){c.v=c.v0*.6;if(dir>0&&(k=='rickshaw'||k=='bike'||k=='van')&&!HILLY&&!area.OLD&&R()<.13){c.wrong=1;c.l=c.tl=KERB-W/2-.35}}}
  walker(ps,first){const sd=R()<.6?1:-1,onroad=R()<.36;this.peds.push({...this.look(),...(area.OLD&&R()<.22?{k:R()<.5?1:0,ac:15,tel:0}:{}),s:first?ps-80+R()*290:R()<.7?ps+205+R()*30:ps-80,x:sd*(onroad?KERB-.5-R()*1.6:KERB+.6+R()*(HILLY?.9:area.OLD?.8:3.4)),v:(R()<.5?1:-1)*(.8+R()*.8),m:'walk',ph:R()*9,yaw:0,arm:0})}
  crosser(ps,first){const sd=R()<.65?1:-1,s=first?ps+20+R()*200:ps+45+R()*160;this.peds.push({...this.look(),s,x:sd*(KERB+.8),to:-sd*(KERB+1),m:'cross',v:0,ph:R()*9,wait:R()*3,arm:0,yaw:0})}
  group(s){if(pinch(s-9)<KERB||pinch(s+9)<KERB)return;const mid=R()<.24,stop=CITY&&!mid&&R()<.38,n=stop?7+(R()*7|0):1+(R()*R()*7|0),x=mid?KERB*.58+R()*KERB*.2:KERB-.4-R()*.9,g={s,n,taken:0,thief:R()<.3?1:0};this.groups.push(g);for(let i=0;i<n;i++)this.peds.push({...this.look(),s:s+(R()-.5)*(stop?7.5:3.6),x:x+(stop?R()*1.9-.4:(R()-.5)*1.1),m:'hail',g,v:0,ph:R()*9,arm:0,yaw:0,dest:Math.min(street.length-25,s+260+R()*900)})}
  crash(s){const a=pick(['cng','car','rickshaw']),b=pick(['car','micro','bus']),x=CITY?2.7+R()*.8:5.1;const c1=this.add(a,{dir:1,s,l:x+(CITY?1.5:.7),dead:1,dn:[-.45,.7,SPEC[a][0]/2-.05,.2+R()*.15],yaw0:.5+R()*.5,tilt0:a=='rickshaw'?1.3:0}),c2=this.add(b,{dir:1,s:s-(SPEC[a][0]+SPEC[b][0])/2-.1,l:x,dead:1,dn:[.35,.8,SPEC[b][0]/2-.05,.22+R()*.15],yaw0:-.18});const sc={s,x,seen:0};this.scenes.push(sc);
    for(let i=0;i<13;i++){const an=R()*6.28,r=3+R()*1.6;this.peds.push({...this.look(pick([0,0,1,4])),s:s-1+Math.cos(an)*r*1.2,x:CITY?clamp(x+.6+Math.sin(an)*r*.75,1.3,6.3):clamp(x+1.4+Math.sin(an)*r*.75,3.7,9),m:'stand',fight:i<3,v:0,ph:R()*9,arm:0,yaw:an+Math.PI,sc,fixed:1})}}
  // free distance ahead for a body of width W at lateral l
  gap(c,l,ps,max=30){const a=c.s,d=c.dir*(c.wrong?-1:1),w=c.wait||0,W=c.W/2-(w>14?c.W*.42:w>9?c.W*.3:w>4?.2:w>1.5?.1:0);let g=max;
    for(const o of c.dir>0?this.go||this.cars:this.come||this.cars){if(o===c||o.dir!==c.dir)continue;const q=(o.s-a)*d;if(q<=0||q>max+8)continue;if(Math.abs(o.l-l)<W+o.W/2+.22){const e=q-(c.L+o.L)/2;if(e<g)g=e}}
    const p=this.pl,px=p.x*c.dir;{const q=(p.s-a)*d,r=reach(p,RE);if(q>-.5&&q<max+8&&Math.abs(px-l)<c.W/2+r.w+(w>6?.10:.25))g=Math.min(g,q-c.L/2-r.l)}
    for(const o of this.onroad){const q=(o.s-a)*d;if(q>0&&q<max&&o.m!='hail'&&o.m!='walk'&&o.m!='exit'&&(o.m!='mob')&&Math.abs(o.x*c.dir-l)<W+.45)g=Math.min(g,q-c.L/2-.5)}return g}
  step(dt,p){ // p: player {s,x,v,psi,L,W}
    this.t+=dt;this.pl=p;const ps=p.s;this.onroad=this.peds.filter(q=>Math.abs(q.x)<KERB-.2&&q.m!='aboard');
    this.go=[];this.come=[];for(const c of this.cars){(c.dir>0?this.go:this.come).push(c);}
    for(const c of this.cars){if(c.pk||c.pkv||c.rk||c.rkv){c.pkv=(c.pkv||0)+(-(c.pk||0)*150-(c.pkv||0)*7)*dt;c.pk=(c.pk||0)+c.pkv*dt;c.rkv=(c.rkv||0)+(-(c.rk||0)*110-(c.rkv||0)*5)*dt;c.rk=(c.rk||0)+c.rkv*dt;if(Math.abs(c.pk)+Math.abs(c.pkv)+Math.abs(c.rk)+Math.abs(c.rkv)<.004)c.pk=c.pkv=c.rk=c.rkv=0}
      if(c.dead){c.tilt=c.tilt0||0;continue}
      const d=c.dir*(c.wrong?-1:1);c.shove*=Math.exp(-3*dt);if(c.yk){c.yk=clamp(c.yk,-1.2,1.2)*Math.exp(-(c.v>1?1.6:.35)*dt);if(Math.abs(c.yk)<.004)c.yk=0}
      if(c.down>0){c.down-=dt;c.v=0;c.tilt=lerp(c.tilt,1.25,Math.min(1,dt*7));if(c.down<=0)c.down=0;continue}else c.tilt=lerp(c.tilt,0,Math.min(1,dt*2));
      c.think-=dt;if(c.think<=0){c.think=.35+R()*.5;let best=-1e9;const lo=INN+c.W/2+.1,small=c.W<1.4,hi=KERB-c.W/2-.15+(small&&(c.wait||0)>(c.wrong?1.5:6)?OUT()+.5:0),z=c.k=='bike'?1:1.35;const cand=c.wrong?[hi,hi-1,hi-2.2]:[c.l,c.l-z,c.l+z,c.l-2*z,c.l+2*z];for(const q0 of cand){const q=clamp(q0,lo,hi),g=this.gap(c,q,ps);let sc=Math.min(g,24)-Math.abs(q-c.l)*1.4-Math.abs(q-prf(c.k))*(area.OLD&&c.v0<5.5&&pref[c.k]>8?3:.35);if(sc>best){best=sc;c.tl=q}}
        // buses and lagunas stop wherever somebody raises a hand
        if((c.k=='bus'||c.k=='leguna')&&d>0&&!c.stop){const g=this.groups.find(g=>g.thief!==0&&g.taken<g.n&&Math.abs(g.s-ps)>28&&g.s-c.s>-1&&g.s-c.s<9);if(g&&R()<.5){c.stop=3+R()*4;c.g=g}}
        if(c.k=='cng'&&R()<.24*dt)c.stop=2+R()*4;
        c.g_=this.gap(c,c.l,ps);if(c.v<.4&&c.g_<3&&R()<3*dt)this.ev.honk(c)}
      let g;if((c.gt=(c.gt||0)-dt)<=0){c.gt=(Math.abs(c.s-ps)>45?.1:.034)*(.7+R()*.6);g=this.gap(c,c.l,ps)}else g=c.gc-c.v*dt;c.gc=g;let vt=Math.min(c.v0,Math.sqrt(Math.max(0,g-.9)*4.2));for(const b of bumps){const q=(b-c.s)*d+c.L/2;if(q>-.6&&q<16)vt=Math.min(vt,Math.sqrt(HUMPV(c.k)+Math.max(0,q-c.L+.4)*3.4))}
      if(c.stop>0){c.stop-=dt;vt=0;if(c.g&&c.v<.5){const q=this.peds.find(q=>q.g===c.g&&q.m=='hail');if(q&&Math.abs(q.s-c.s)<9){q.m='steal';q.car=c;c.g.taken++}if(!q)c.g=null}if(c.stop<=0)c.stop=0}
      c.brk=vt<c.v-.25||c.v<.2?1:0;c.v+=clamp(vt-c.v,-6.5*dt,1.9*dt);c.wait=c.v<.35&&!c.stop?(c.wait||0)+dt:Math.max(0,(c.wait||0)-dt*2.5);c.s+=d*c.v*dt;
      let lv=clamp((c.tl-c.l)*1.6,-1.7,1.7)*Math.min(1,Math.max(c.v/1.6,(c.wait||0)>1?.3:0));
      if(Math.abs(lv)<.03)lv=0;if(lv)for(const o of c.dir>0?this.go:this.come)if(o!==c&&Math.abs(o.s-c.s)<(o.L+c.L)/2+.2){const q=o.l-c.l,m=(o.W+c.W)/2+((c.wait||0)>9?-c.W*.4:(c.wait||0)>3?-.12:.18);if(Math.abs(q)<m&&q*lv>0){lv=0;break}}
      const px=p.x*c.dir,pr=reach(p,RE);if(Math.abs(p.s-c.s)<pr.l+c.L/2+.1&&Math.abs(px-c.l)<pr.w+c.W/2+.12&&(px-c.l)*lv>0)lv=0;
      c.l=clamp(c.l+(lv+c.shove)*dt,INN+c.W/2,KERB+OUT());if(TRACK&&c.k=='cow')c.l=lerp(c.l,pinch(c.s)<KERB||pinch(c.s+d*8)<KERB?1.95:4.5,Math.min(1,dt*.6));if(TRACK){const k=pinch(c.s+d*3.5);if(k<KERB){const m=Math.max(INN+c.W/2,k-c.W/2-.04);if(c.l>m)c.l=Math.max(m,c.l-2.4*dt);if(pinch(c.s)<KERB)c.l=Math.min(c.l,m);c.v=Math.min(c.v,3.4)}}c.psi=lerp(c.psi,Math.atan2(lv,Math.max(c.v,2)),Math.min(1,dt*5));c.ph+=c.v*dt}
    // a knocked or squeezed car does not end up inside its neighbour either
    const nb=this.cars.filter(c=>Math.abs(c.s-ps)<65);for(let i=0;i<nb.length;i++)for(let j=i+1;j<nb.length;j++){const a=nb[i],b=nb[j];if(Math.abs(a.s-b.s)>(a.L+b.L)/2+.6||a.dead&&b.dead)continue;const k=overlap(body(a,A_),body(b,B_),.08);if(!k||k.m<((a.wait||0)>9||(b.wait||0)>9?.3:.04))continue;const m=Math.min(k.m,2.4*dt),wa=a.dead?0:b.dead?1:SPEC[b.k][0]*b.W/(SPEC[a.k][0]*a.W+b.L*b.W);a.s-=k.n[0]*m*wa;b.s+=k.n[0]*m*(1-wa);a.l=clamp(a.l-k.n[1]*m*wa*a.dir,INN+a.W/2,KERB+Math.min(1.4,OUT()));b.l=clamp(b.l+k.n[1]*m*(1-wa)*b.dir,INN+b.W/2,KERB+Math.min(1.4,OUT()));
      if(Math.abs(k.n[0])>.7){const bk=(a.s<b.s)==(a.dir*(a.wrong?-1:1)>0)?a:b,fr=bk===a?b:a;if(!bk.dead)bk.v=Math.min(bk.v,fr.dir==bk.dir?Math.max(0,fr.v):0)}}
    // who has to step aside: only the cars in the same ten metres and the next ones are asked
    const cell=new Map;for(const c of this.cars){if(c.dead||c.v<.2&&(c.wait||0)<.5)continue;const k=Math.floor(c.s/10);for(let i=k-1;i<=k+1;i++){const l=cell.get(i);l?l.push(c):cell.set(i,[c])}}
    for(const q of this.onroad){if(q.m!='hail'&&q.m!='walk')continue;q.sh=0;for(const c of cell.get(Math.floor(q.s/10))||NONE){if(c.v<.2&&(c.wait||0)<.5)continue;const d=c.dir*(c.wrong?-1:1),e=(q.s-c.s)*d;if(e<-c.L/2||e>c.L/2+3.2)continue;const x=c.l*c.dir,m=c.W/2+.35-Math.abs(q.x-x);if(m>0){q.sh=q.x>=x?1:-1;if(Math.abs(q.x)>KERB-1.6)q.sh=Math.sign(q.x);break}}if(q.sh){q.x+=q.sh*2.2*dt;q.am=.8}}
    for(const c of this.scenes)if(!c.gone&&Math.abs(c.s-ps)<45&&(c.t=(c.t||0)+dt)>38){c.gone=1;for(const q of this.peds)if(q.sc===c){q.fixed=0;q.m='walk';q.v=R()<.5?1.3:-1.3;q.x=KERB+.8+R()*2}for(const k of this.cars)if(k.dead&&Math.abs(k.s-c.s)<12){k.dead=0;k.yaw0=0;k.tilt0=0;k.v0=2.5}}
    this.people(dt,p);
    // keep the crowd around the player
    let n=0;this.cars=this.cars.filter(c=>{if(c.dead)return true;if(c.s>ps+(CITY?210:275)||c.s<ps-92){this.count[c.k]--;return false}n++;return true});for(let i=0;i<6&&n<area.cars;i++)this.spawn(ps);
    if((this.gt=(this.gt||0)-dt)<0){this.gt=.7;const near=this.groups.filter(g=>g.taken<g.n&&g.s>ps+12&&g.s<ps+190).length;if(near<(CITY?6:4)&&ps<street.length-210)this.group(ps+100+R()*85)}
    let w=0,x=0;this.peds=this.peds.filter(q=>{if(q.gone)return false;if(q.fixed||q.m=='hail')return q.s>ps-90;if(q.s>ps+245||q.s<ps-92)return false;q.m=='cross'?x++:w++;return true});if(w<area.walk)this.walker(ps);if(x<area.cross&&R()<.12)this.crosser(ps);
  }
  people(dt,p){const kmh=Math.abs(p.v)*3.6;if(TRACK)for(const q of this.peds){const k=pinch(q.s);if(k<KERB&&q.m!='board'){if(q.m=='cross'||q.m=='exit'){q.m='walk';q.v=R()<.5?1.3:-1.3}q.x=clamp(q.x,.30-k,k-.30)}}
    for(const q of this.peds){if(q.s-p.s>150||q.s-p.s<-60){if(q.m=='walk'){q.s+=q.v*dt}continue}
      let am=0;q.arm=lerp(q.arm,0,Math.min(1,dt*6));
      if(q.m=='down'){q.t-=dt;if(q.t<=0){q.m='walk';q.v=.6;q.x=Math.sign(q.x||1)*Math.max(Math.abs(q.x),8)}q.am=0;continue}
      // jump clear of the player
      const f=(q.s-p.s)*Math.cos(p.psi)+(q.x-p.x)*Math.sin(p.psi),l=(q.x-p.x)*Math.cos(p.psi)-(q.s-p.s)*Math.sin(p.psi),ah=f-p.L/2;
      if(p.v>1.2&&ah>-.6&&ah<p.v*(q.calm??(q.calm=.85+R()*.8))+.8&&Math.abs(l)<p.W/2+.55&&q.m!='board'){if(!q.dodge&&R()<.3)this.ev.dodge(q);q.dodge=Math.sign(l)||1}
      if(f>-p.L/2-.25&&f<p.L/2+.25&&Math.abs(l)<p.W/2+.22&&q.m!='board'&&q.m!='exit'){if(p.v>6&&!q.hurt){q.m='down';q.t=4.5;q.hurt=1;this.ev.ped(q,p.v);q.x+=Math.sign(l||1)*.9;continue}q.x+=(Math.sign(l)||1)*dt*3.2*Math.cos(p.psi)}
      if(q.dodge){q.x+=q.dodge*3.6*dt;q.yaw=q.dodge>0?Math.PI/2:-Math.PI/2;q.arm=1;am=1.5;q.dt=(q.dt||0)+dt;if(q.dt>.7||Math.abs(l)>p.W/2+1.3){q.dodge=0;q.dt=0}}
      else if(q.m=='walk'){q.s+=q.v*dt;am=Math.abs(q.v);q.yaw=q.v>0?0:Math.PI}
      else if(q.m=='cross'){const sg=Math.sign(q.to-q.x);if(q.wait>0){q.wait-=dt;q.yaw=sg*Math.PI/2}else{let near=99;for(const c of this.cars){if(c.dead||c.v<.7)continue;const d=c.dir*(c.wrong?-1:1),e=(q.s-c.s)*d;if(e>0&&e<c.v*1.3+c.L/2+1&&Math.abs(c.l*c.dir-(q.x+sg*.9))<c.W/2+.6)near=Math.min(near,e)}{const e=q.s-p.s;if(p.v>.7&&e>0&&e<p.v*2.1+p.L/2+1.5&&Math.abs(p.x-(q.x+sg*1.2))<p.W/2+1)near=Math.min(near,e)}
          const at=Math.abs(q.x);if(near<99&&at<KERB-.3&&R()<.94){q.arm=lerp(q.arm,1,dt*9);am=.1}else if(near<99&&at>=KERB-.3){am=0}else{const v=1.55;q.x+=sg*v*dt;am=1.25;q.yaw=sg*Math.PI/2}if(Math.abs(q.x-q.to)<.3){q.m='walk';q.v=(R()<.5?1:-1)*1.2}if(near<99)q.yaw=near<14?Math.PI:q.yaw}}
      else if(q.m=='hail'){const d=q.s-p.s;q.yaw=lerp(q.yaw,Math.PI*.85,dt*3);if(d>-3&&d<75)q.arm=lerp(q.arm,1,dt*7);if(this.ev.canBoard(q)){q.m='board';q.g.taken++}}
      else if(q.m=='steal'){const c=q.car,dx=c.l-q.x+c.W/2,ds=c.s+(c.k=='bus'?3.2:-2)-q.s,e=Math.hypot(dx,ds);am=2;if(e<1||q.tt>5)q.gone=1;q.tt=(q.tt||0)+dt;q.s+=ds/e*3.4*dt;q.x+=dx/e*3.4*dt;q.yaw=Math.atan2(dx,ds)}
      else if(q.m=='board'){const o=this.ev.door(),dx=o.x-q.x,ds=o.s-q.s,e=Math.hypot(dx,ds);am=2;const v=3.1+p.v*.5;if(e<.55){this.ev.boarded(q);q.gone=1}else if(e>13||p.v>4.4){q.m='hail';q.g.taken--}q.s+=ds/e*v*dt;q.x+=dx/e*v*dt;q.yaw=Math.atan2(dx,ds);q.arm=lerp(q.arm,e<3?.7:0,dt*8)}
      else if(q.m=='exit'){q.x+=2.3*dt;am=1.7;q.yaw=1.4;q.t-=dt;if(q.t<0||q.x>KERB+1){q.m='walk';q.v=R()<.5?1.1:-1.1}}
      else if(q.m=='stand'){if(!q.fixed&&!q.mob&&(q.life=(q.life??9+R()*5)-dt)<0){q.m='walk';q.v=R()<.5?1.2:-1.2}am=0;if(q.fight){q.armL=1;q.arm=lerp(q.arm,Math.sin(this.t*3+q.ph)>0?1:.2,dt*8)}}
      q.ph+=am*dt*5.2;q.am=am>0?Math.min(1.25,am*.8):0}
  }
}
