// Traffic without lanes. Each driver looks for the longest gap and dives into it.
import {clamp,lerp} from './util.js';
import {waiting} from './ghat.js';
import {street,area,KERB,INN,CITY,HILLY,TRACK,COAST,gapAt,pinch} from './street.js';
import {SPEC,TOPS,BOTS,PLAID} from './models.js';
import {overlap,body,reach,launch,slide,tippy,blow,MASS} from './takkor.js';import {bumps} from './deshi.js';
const A_={},B_={},RE={},RF={},PB={};
const R=Math.random,pick=a=>a[R()*a.length|0];
// white and cream first, the way the road looks; then silver, then whatever the paint shop had left
const TINT={chander:[0xc9962a,0xb8322a,0x2c6f9a,0x3a7a3c,0xd0702a],covered:[0xdcdbd5,0x23528f,0xc9962a,0x2c8150,0xdcdbd5],amb:[0xf0f0ec],car:[0xd6d5cf,0xd6d5cf,0xd9d6cb,0xc9bc97,0xc9bc97,0xb9ae86,0xb4b8ba,0xb4b8ba,0xa3a8aa,0x1b1d21,0x7c1a1e,0x24385a],wagon:[0xd6d5cf,0xd6d5cf,0xc9bc97,0xb4b8ba,0xc9c4ae,0x3b4a5c],jeep:[0xcbcac4,0x121417,0x6f7678,0x4a1a1e,0x3c4a36],pickup:[0xd8d7cf,0x2f5f92,0xcfcabb,0x2a4f7c,0xc9c4ae],auto:[0x1f7ab0,0xc42a30,0x2a9a58,0xe0a020],micro:[0xdcdbd5,0xdcdbd5,0xdcdbd5,0xd2cbb4,0xb4b8ba,0xb9bdb9,0x24262a],bus:[0x2c8150,0x2c8150,0x97232a,0x97232a,0x23528f,0xc9962a,0xb85424,0xd0cab6,0x5d3576],double:[0xb51d22],thela:[0xffffff],tomtom:[0x1c6a74,0x9c2430,0x2a4a8a,0x2f6a3a,0x8a4a1c],coach:[0x9c1620,0x1c3f86,0x1d6a42,0xe4e2da,0x2a2c34],mini:[0x1f3f7c,0x1f3f7c,0x1f3f7c,0x23684a,0x7a1f28,0x1f6a7a],leguna:[0xd9d8d0,0xd9d8d0,0xcfcdc2,0x3a6d9c,0xb8b9b4],rickshaw:[0x1d7a86,0xa3254f,0x2f5fa0,0x2f7d46,0xc77a1e],bike:[0xb11f24,0x1a1a1c,0x23477a],van:[0xffffff],truck:[0xd9a021,0xd9a021,0xcf8f1c,0xd8b23a,0x2a5f94,0xb0402a],cow:[0xb98f63,0x9c6a3e,0xd9cfbd,0x7a4a2a,0x4a3a30,0xc7ab84,0xe2dccf],cng:[0x1f7a4a,0x1f7a4a,0x1b6e42,0x258254,0x186440]};
const MIX=[['bike',22],['rickshaw',15],['van',4],['car',11],['wagon',5],['cng',15],['auto',3],['leguna',3],['micro',3],['jeep',2],['pickup',2],['truck',2],['covered',3],['bus',9],['coach',1],['mini',8],['thela',3],['double',1],['amb',1]],TOT=MIX.reduce((a,m)=>a+m[1],0);
const HMIX=[['chander',24],['bike',17],['cng',9],['pickup',9],['truck',9],['jeep',7],['micro',5],['bus',4],['cow',5],['covered',2],['amb',1],['car',2]],HTOT=HMIX.reduce((a,m)=>a+m[1],0);
const BMIX=[['chander',34],['bike',20],['pickup',15],['jeep',10],['cow',9],['cng',4],['truck',3]],BTOT=BMIX.reduce((a,m)=>a+m[1],0);
// the old town: rickshaws, vans of cloth and paper, handcarts; a small bus or a truck squeezes through now and then
const OMIX=[['rickshaw',36],['van',11],['thela',4],['tomtom',3],['bike',17],['cng',12],['leguna',3],['pickup',4],['car',4],['micro',2],['covered',2],['mini',2],['bus',2],['truck',1]],OTOT=OMIX.reduce((a,m)=>a+m[1],0),OUT=()=>area.OLD?.55:1.9;
const SMIX=[['auto',24],['chander',15],['cng',13],['bike',16],['car',9],['micro',8],['jeep',5],['pickup',5],['van',4],['bus',3],['mini',2],['covered',2],['wagon',3]],STOT=SMIX.reduce((a,m)=>a+m[1],0);
const mix=()=>COAST?[SMIX,STOT]:area.OLD?[OMIX,OTOT]:CITY?[MIX,TOT]:TRACK?[BMIX,BTOT]:HILLY?[HMIX,HTOT]:[RURAL,RTOT],RURAL=[['cng',10],['auto',12],['pickup',6],['van',16],['car',9],['wagon',4],['jeep',2],['bike',18],['bus',9],['coach',5],['mini',5],['thela',2],['truck',14],['covered',7],['amb',1],['leguna',7],['micro',8],['rickshaw',9],['cow',7]],RTOT=RURAL.reduce((a,m)=>a+m[1],0);
const prf=k=>pref[k]*KERB/11.4;const pref={chander:5.4,covered:4.4,amb:3.2,auto:8,wagon:4.2,jeep:3.8,pickup:4.6,rickshaw:8.8,van:9.2,thela:9.6,tomtom:6.6,mini:7.6,coach:4.0,cng:6,car:4,micro:4,bus:7.5,leguna:8,bike:5.5,truck:4.2,double:7,cow:9.4};
const HUMPV=k=>k=='bike'?16:k=='truck'||k=='chander'||k=='jeep'?10:7;
const NONE=[];export const ENV_={wet:0};
// how tightly each one turns: metres of radius with the wheels right over, and how far across the road the nose may point
const TURN={rickshaw:[2.6,.42],van:[2.7,.40],thela:[3.2,.36],tomtom:[4.6,.32],bike:[2.4,.38],cng:[2.9,.42],auto:[2.9,.40],car:[5,.30],wagon:[5.2,.30],jeep:[5.4,.28],micro:[5.6,.28],amb:[5.6,.28],pickup:[5.6,.28],leguna:[5,.30],chander:[5.6,.28],mini:[7.2,.24],covered:[7.5,.24],truck:[8.5,.22],bus:[9.5,.20],double:[9.5,.20],coach:[10.5,.19],cow:[1,.6]};
export class Sim{
  constructor(ev){this.ev=ev;this.cars=[];this.peds=[];this.groups=[];this.scenes=[];this.count={};this.t=0;this.onroad=[];this.pl={s:0,x:0,L:0,W:0}}
  reset(s){this.cars=[];this.peds=[];this.groups=[];this.count={};this.scenes=[];this.posts=area.posts.map(q=>({s:q+R()*90,x:KERB-(CITY&&!area.OLD?1.8:.1),state:0}));
    for(const[s,x]of area.OLD?waiting:[]){const c=this.add('tomtom',{dir:x<0?-1:1,s,l:Math.abs(x),dead:1});if(c)c.wait_=1}
    for(const[k,s,l,yaw0]of area.park||[])this.add(k,{dir:1,s,l,yaw0,dead:1});
    for(const q of area.crash)this.crash(q+R()*70);
    for(let q=s+38;q<street.length-120;q+=area.gap[0]+R()*area.gap[1])this.group(q);
    for(let i=0;i<area.cars*3&&this.cars.length<area.cars;i++)this.spawn(s,true);for(let i=0;i<area.walk;i++)this.walker(s,true);for(let i=0;i<area.cross;i++)this.crosser(s,true)}
  look(k=pick([0,0,0,0,0,1,1,1,2,2,3,3,4,4,6,7,7,8])){return{k,sd:R(),tel:R()<.13?1:0,top:pick(TOPS),bot:k==1?pick(PLAID):pick(BOTS),h:.92+R()*.14}}
  add(k,o){if((this.count[k]||0)>=SPEC[k][2])return null;this.count[k]=(this.count[k]||0)+1;const[L,W,,v]=SPEC[k],c={k,L,W,v:0,row:R()*8|0,v0:v*(.8+R()*.45)*(area.OLD&&v<5?1.35:CITY||v<5?1:HILLY?1.05:1.45),psi:0,yw:0,bt:0,tilt:0,think:R()*.6,stop:0,tint:pick(TINT[k]),shove:0,ph:R()*9,sd:.02+R()*.96,...o};c.tl=c.l;this.cars.push(c);return c}
  spawn(ps,first){const[mx,tot]=mix();let q=R()*tot,k;for(const[n,w]of mx){if((q-=w)<0){k=n;break}}const[L,W]=SPEC[k],dir=R()<.56?1:-1,ahead=first?R()*2-1:R()<.72?1:-1,s=first?ps-70+R()*(CITY?250:330):ahead>0?ps+(CITY?170:235)+R()*30:ps-66-R()*20;if(s>street.length+230||s<-200||first&&dir>0&&Math.abs(s-ps)<13)return;
    const l=clamp(prf(k)+(R()-.5)*KERB*.5,INN+W/2+.2,KERB-W/2-.3);for(const c of this.cars)if(c.dir==dir&&Math.abs(c.s-s)<(c.L+L)/2+1.2&&Math.abs(c.l-l)<(c.W+W)/2+.3)return;
    // rickshaws, vans and bikes go the wrong way when it suits them
    const c=this.add(k,{dir,s,l,wrong:0});if(c){c.v=c.v0*.6;if(dir>0&&(k=='rickshaw'||k=='bike'||k=='van')&&!HILLY&&!area.OLD&&R()<.08){c.wrong=1;c.l=c.tl=KERB-W/2-.35}}}
  walker(ps,first){const sd=R()<.6?1:-1,onroad=R()<.36;this.peds.push({...this.look(),...(area.OLD&&R()<.22?{k:R()<.5?1:0,ac:15,tel:0}:{}),s:first?ps-80+R()*290:R()<.7?ps+205+R()*30:ps-80,x:sd*(onroad?KERB-.5-R()*1.6:KERB+.6+R()*(HILLY?.9:area.OLD?.8:3.4)),v:(R()<.5?1:-1)*(.8+R()*.8),m:'walk',ph:R()*9,yaw:0,arm:0})}
  crosser(ps,first){const sd=R()<.65?1:-1,s=first?ps+20+R()*200:ps+45+R()*160;this.peds.push({...this.look(),s,x:sd*(KERB+.8),to:-sd*(KERB+1),m:'cross',v:0,ph:R()*9,wait:R()*3,arm:0,yaw:0})}
  group(s){if(pinch(s-9)<KERB||pinch(s+9)<KERB)return;const mid=R()<.24,stop=CITY&&!mid&&R()<.38,n=stop?7+(R()*7|0):1+(R()*R()*7|0),x=mid?KERB*.58+R()*KERB*.2:KERB-.4-R()*.9,g={s,n,taken:0,thief:R()<.3?1:0};this.groups.push(g);for(let i=0;i<n;i++)this.peds.push({...this.look(),s:s+(R()-.5)*(stop?7.5:3.6),x:x+(stop?R()*1.9-.4:(R()-.5)*1.1),m:'hail',g,v:0,ph:R()*9,arm:0,yaw:0,dest:Math.min(street.length-25,s+260+R()*900)})}
  crash(s){const a=pick(['cng','car','rickshaw']),b=pick(['car','micro','bus']),x=CITY?2.7+R()*.8:5.1;const c1=this.add(a,{dir:1,s,l:x+(CITY?1.5:.7),dead:1,dn:[-.45,.7,SPEC[a][0]/2-.05,.2+R()*.15],yaw0:.5+R()*.5,tilt0:a=='rickshaw'?1.3:0}),c2=this.add(b,{dir:1,s:s-(SPEC[a][0]+SPEC[b][0])/2-.1,l:x,dead:1,dn:[.35,.8,SPEC[b][0]/2-.05,.22+R()*.15],yaw0:-.18});const sc={s,x,seen:0};this.scenes.push(sc);
    for(let i=0;i<13;i++){const an=R()*6.28,r=3+R()*1.6;this.peds.push({...this.look(pick([0,0,1,4])),s:s-1+Math.cos(an)*r*1.2,x:CITY?clamp(x+.6+Math.sin(an)*r*.75,1.3,6.3):clamp(x+1.4+Math.sin(an)*r*.75,3.7,9),m:'stand',fight:i<3,v:0,ph:R()*9,arm:0,yaw:an+Math.PI,sc,fixed:1})}}
  // free distance ahead for a body of width W at lateral l
  gap(c,l,ps,max=30){const a=c.s,d=c.dir*(c.wrong?-1:1),w=c.wait||0,W=c.W/2-(w>14?c.W*.42:w>9?c.W*.3:w>4?.2:w>1.5?.1:0);let g=max;this.lead=null;
    for(const o of c.dir>0?this.go||this.cars:this.come||this.cars){if(o===c||o.dir!==c.dir)continue;const q=(o.s-a)*d;if(q<=0||q>max+8)continue;const nose=(o.wait||0)>1.5&&!o.stop&&!(w>o.wait+1)?clamp(o.tl-o.l,-.7,.7):0;if(Math.abs(o.l+nose/2-l)<W+(o.wreck>0||o.fly||o.dead?reach({...body(o,B_)},RF).w:o.W/2)+.22+Math.abs(nose)/2){const e=q-c.L/2-(o.wreck>0||o.fly?RF.l:o.L/2);if(e<g){g=e;this.lead=o}}}
    const p=this.pl,px=p.x*c.dir;{const q=(p.s-a)*d,r=reach(p,RE);if(q>-.5&&q<max+8&&Math.abs(px-l)<c.W/2+r.w+(w>6?.10:.25)){const e=q-c.L/2-r.l;if(e<g){g=e;this.lead={l:px,W:r.w*2,v:Math.abs(p.v),wait:0}}}}
    for(const o of this.onroad){const q=(o.s-a)*d;if(q>0&&q<max&&o.m!='hail'&&o.m!='walk'&&o.m!='exit'&&(o.m!='mob')&&Math.abs(o.x*c.dir-l)<W+.45)g=Math.min(g,q-c.L/2-.5)}return g}
  side(c,q,pad=.16){const d=c.dir*(c.wrong?-1:1),w=c.wait||0,k=w>9?-c.W*.3:w>3?.02:pad,a=Math.min(c.l,q),b=Math.max(c.l,q);
    for(const o of c.dir>0?this.go||this.cars:this.come||this.cars){if(o===c)continue;const f=(o.s-c.s)*d,m=(o.L+c.L)/2+.25;if(f>m||f<-m-Math.max(0,(o.v-c.v)*1.3))continue;const u=(q-c.l)*(o.l-c.l);if(u<=0)continue;const r=(o.W+c.W)/2+k;if(o.l+r>a&&o.l-r<b)return false}
    const p=this.pl,r=reach(p,RE),f=(p.s-c.s)*d,px=p.x*c.dir;if(f<r.l+c.L/2+.4&&f>-r.l-c.L/2-Math.max(0,(p.v*(c.dir)*(c.wrong?-1:1)-c.v)*1.3)&&(q-c.l)*(px-c.l)>0&&px+r.w+c.W/2+.15>a&&px-r.w-c.W/2-.15<b)return false;return true}
  behind(c){const d=c.dir*(c.wrong?-1:1);let g=9;for(const o of this.cars){if(o===c)continue;const q=(c.s-o.s)*d;if(q>0&&q<14&&Math.abs(o.l*o.dir-c.l*c.dir)<(o.W+c.W)/2+.1)g=Math.min(g,q-(o.L+c.L)/2)}
    const p=this.pl,r=reach(p,RE),q=(c.s-p.s)*d;if(q>0&&Math.abs(p.x-c.l*c.dir)<r.w+c.W/2+.15)g=Math.min(g,q-r.l-c.L/2);for(const o of this.onroad){const q=(c.s-o.s)*d;if(q>0&&q<8&&Math.abs(o.x-c.l*c.dir)<c.W/2+.4)g=Math.min(g,q-c.L/2-.4)}return g}
  step(dt,p){ // p: player {s,x,v,psi,L,W}
    this.t+=dt;this.pl=p;const ps=p.s;this.onroad=this.peds.filter(q=>Math.abs(q.x)<KERB-.2&&q.m!='aboard');
    this.go=[];this.come=[];for(const c of this.cars){(c.dir>0?this.go:this.come).push(c);}
    for(const c of this.cars){if(c.pk||c.pkv||c.rk||c.rkv){c.pkv=(c.pkv||0)+(-(c.pk||0)*150-(c.pkv||0)*7)*dt;c.pk=(c.pk||0)+c.pkv*dt;c.rkv=(c.rkv||0)+(-(c.rk||0)*110-(c.rkv||0)*5)*dt;c.rk=(c.rk||0)+c.rkv*dt;if(Math.abs(c.pk)+Math.abs(c.pkv)+Math.abs(c.rk)+Math.abs(c.rkv)<.004)c.pk=c.pkv=c.rk=c.rkv=0}
      if(c.fly){const q=slide(c,dt,ENV_.wet);{const lo=INN+c.W*.3,hi=KERB+1.2-c.W*.2,out=c.l>hi?1:c.l<lo?-1:0;if(out&&c.fly){const vx=c.fly.vx*c.dir*out;c.l=clamp(c.l,lo,hi);if(vx>0){if(vx>1.2){this.ev.kerb?.(c,vx);if(Math.abs(c.tilt||0)<1.4){const[tr,hg]=tippy(c.k);c.fly.rv+=out*c.dir*vx*hg/(hg*hg+tr*tr)*.55}c.fly.w*=.6}c.fly.vx*=-.12}}}if(q.hit)this.ev.fell?.(c,q.hit);if(!q.on){const f=c.fly;c.fly=null;while(c.yk>Math.PI)c.yk-=6.2832;while(c.yk<-Math.PI)c.yk+=6.2832;c.lie=Math.abs(c.tilt)>1?c.tilt:0;c.wreck=c.lie?(c.L>5&&c.k!='tomtom'?1e9:14)+R()*6:Math.abs(c.yk)>1.1?9+R()*5:1.6+R()*2.5}continue}
      if(c.wreck>0){c.wreck-=dt;c.v=0;c.wait=0;c.tilt=c.lie||0;const over=Math.abs((c.psi||0)*(c.wrong?-1:1)+(c.yk||0))-1.15;if(over>0&&c.wreck<4&&!c.dead){c.wreck=Math.max(c.wreck,.05);const st=Math.sign((c.psi||0)*(c.wrong?-1:1)+c.yk)*Math.min(over,.55*dt);c.yk-=st}else if(c.wreck<=0){c.wreck=0;
          // set back on its wheels by whoever stands around, and away
          const lay=c.lie;c.lie=0;c.over_=0;if(!c.dead){c.psi=clamp((c.psi||0)+c.yk*(c.wrong?-1:1),-1.25,1.25);c.yk=0;c.pull=null;c.back=0;c.tl=c.l;c.stop=lay?2.5:.4;c.tilt=lay}}continue}
      if(c.dead){c.tilt=c.tilt0||0;continue}
      const d=c.dir*(c.wrong?-1:1);c.shove*=Math.exp(-3*dt);if(c.yk){c.yk=clamp(c.yk,-1.2,1.2)*Math.exp(-(c.v>1?1.6:.35)*dt);if(Math.abs(c.yk)<.004)c.yk=0}
      if(c.down>0){c.down-=dt;c.v=0;c.tilt=lerp(c.tilt,c.tilt<0?-1.56:1.56,Math.min(1,dt*7));if(c.down<=0)c.down=0;continue}else c.tilt=lerp(c.tilt,0,Math.min(1,dt*2));
      c.hold=(c.hold||0)-dt;c.think-=dt;if(c.think<=0){c.think=.3+R()*.35;const w=c.wait||0,lo=INN+c.W/2+.1,small=c.W<1.4,hi=KERB-c.W/2-.15+(c.wrong?(c.v<2.4||w>.3?Math.min(1.25,OUT()):0):small&&w>6?OUT()+.5:0),here=this.gap(c,c.l,ps),home=clamp(prf(c.k)+(c.sd-.5)*KERB*.22,lo,hi),far=6+c.v0*2.2;
        c.tl=clamp(c.tl,lo,hi);const mine=c.wrong?hi:c.pull?hi:null;if(mine!=null){if(this.side(c,mine)||Math.abs(mine-c.l)<.3)c.tl=mine;else c.tl=c.l}
        // the way he has chosen is shut: straighten up and wait
        else if(Math.abs(c.tl-c.l)>.25&&!(w>2&&c.hold>0)&&!this.side(c,c.tl)){c.tl=c.l;c.hold=Math.min(c.hold,.5)}
        else if(c.hold<=0||this.lead?.wrong&&here<16&&!c.sw){const o=this.lead,ways=[home];
          // past whoever is in front, left or right, with a hand's breadth to spare; in a jam also the small gaps
          if(here<far&&o){const m=(o.W+c.W)/2+(small?.38:.5);if(o.wrong)ways.push(o.l-m,o.l-m-.6);else ways.push(o.l+m,o.l-m);if(w>2)ways.push(c.l+c.W*.6,c.l-c.W*.6,lo,hi)}
          const val=(q,g)=>Math.min(g,far+6)-Math.abs(q-c.l)*1.1-Math.abs(q-home)*(area.OLD&&c.v0<5.5&&pref[c.k]>8?1.6:.3);
          c.wide=o&&(o.wrong||c.W>1.3&&(o.stop>0||o.pull||(o.v??9)<.4&&!(o.wait>1)))?1:0;let best=val(c.l,here)+(here<far?w>2||c.wide?.5:2.2:1.2),to=null;for(const q0 of ways){if(q0<lo-.25||q0>hi+.25)continue;const q=clamp(q0,lo,hi);if(Math.abs(q-c.l)<.3||!(w>2&&(o?.v??9)<.4)&&!this.side(c,q))continue;const v=val(q,this.gap(c,q,ps));if(v>best){best=v;to=q}}
          c.sw=o?.wrong&&here<far?1:0;if(to!=null){c.tl=to;c.hold=w>2?1.4+R():2.2+R()*2}}
        // buses and lagunas pull over wherever somebody raises a hand
        if((c.k=='bus'||c.k=='leguna')&&d>0&&!c.stop&&!c.pull){const g=this.groups.find(g=>g.thief!==0&&g.taken<g.n&&Math.abs(g.s-ps)>28&&g.s-c.s>9&&g.s-c.s<42);if(g&&R()<.35)c.pull={s:g.s,g,t:3+R()*4}}
        if(c.k=='cng'&&!c.pull&&!c.stop&&R()<.006)c.pull={s:c.s+d*(16+R()*12),t:2+R()*4};
        c.g_=this.gap(c,c.l,ps);if(c.v<.4&&c.g_<3&&R()<3*dt)this.ev.honk(c)}
      let g;if((c.gt=(c.gt||0)-dt)<=0){c.gt=(Math.abs(c.s-ps)>45?.1:.034)*(.7+R()*.6);g=this.gap(c,c.l,ps)}else g=c.gc-c.v*dt;c.gc=g;if((c.wait||0)>.4&&Math.abs(c.psi)>.1&&(c.tl-c.l)*c.psi>0&&g<4){const q=this.gap(c,c.l+Math.sin(c.psi)*(c.L*.5+2.2),ps);if(q>g+1.2&&g>.12)g=Math.min(q,1.6)}if((c.wait||0)>.6&&Math.abs(c.tl-c.l)>.25&&g<1.5&&g>.3&&this.side(c,c.l+Math.sign(c.tl-c.l)*.4,.05))g=Math.max(g,g+.62);let vt=Math.min(c.v0,Math.sqrt(Math.max(0,g-(c.wide&&g>1?1.9:.9))*4.2));for(const b of bumps){const q=(b-c.s)*d+c.L/2;if(q>-.6&&q<16)vt=Math.min(vt,Math.sqrt(HUMPV(c.k)+Math.max(0,q-c.L+.4)*3.4))}
      if(c.pull){const q=(c.pull.s-c.s)*d;vt=Math.min(vt,Math.sqrt(Math.max(0,q)*2.6)+.35);if(q<.6||q>60){if(q>-6&&q<60){c.stop=c.pull.t;c.g=c.pull.g||null}c.pull=null}}
      if(c.stop>0){c.stop-=dt;vt=0;if(c.g&&c.v<.5){const q=this.peds.find(q=>q.g===c.g&&q.m=='hail');if(q&&Math.abs(q.s-c.s)<9){q.m='steal';q.car=c;c.g.taken++}if(!q)c.g=null}if(c.stop<=0)c.stop=0}
      c.brk=vt<c.v-.25||c.v<.2?1:0;c.v+=clamp(vt-c.v,-6.5*dt,1.9*dt);c.wait=c.v<.35&&!c.stop?(c.wait||0)+dt:Math.max(0,(c.wait||0)-dt*2.5);c.s+=d*c.v*dt;
      const room=c.L*.32+1.1;if(!(c.back>0)&&(c.wait||0)>1.2&&!c.stop&&Math.abs(c.tl-c.l)>.3&&g<room&&!(c.bt>0)&&this.behind(c)>1.1){c.back=1;c.bt=6}c.bt-=dt;
      if(c.back>0){if(c.stop||g>room||this.behind(c)<.35||Math.abs(c.tl-c.l)<.2)c.back=0;else{const u=.75*dt,T=TURN[c.k]||TURN.car;c.v=0;c.s-=d*u*Math.cos(c.psi);c.l-=u*Math.sin(c.psi);c.ph-=u;c.gc+=u;c.gt=Math.min(c.gt,.05);c.psi=clamp(c.psi+Math.sign(c.tl-c.l)*u/T[0],-T[1]*1.3,T[1]*1.3);c.yw=0}}
      // steering: the front wheels lead, the tail follows over the rear axle; nobody slides sideways or turns on the spot
      const T=TURN[c.k]||TURN.car,w=c.wait||0,e=c.tl-c.l,look=Math.max(3.2+c.L*.55,c.v*1.9)*(w>1.5?.6:1),mx=T[1]*(w>1.5?1.35:1)/(1+Math.max(0,c.v-3)*.13);
      let want=clamp(Math.atan2(e,look)*1.25,-mx,mx);if(Math.abs(e)<.05)want=0;if(want&&!this.side(c,c.l+Math.sign(want)*.45,.12))want=0;
      const cv=Math.min(1/T[0],2.3/Math.max(1,c.v*c.v)),yw=clamp((want-(c.psi||0))*2.6,-cv*c.v,cv*c.v);c.yw=(c.yw||0)+clamp(yw-(c.yw||0),-2.4*dt,2.4*dt);if(c.v<.05)c.yw=0;c.psi+=c.yw*dt;
      const os=c.s-d*c.v*dt,ol=c.l,op=c.psi-c.yw*dt;const lv=c.v*Math.sin(c.psi)+c.yw*c.L*.3+(c.v<.4&&w>(c.wrong?.6:3)&&!c.stop&&c.W<1.4&&Math.abs(e)>.1&&this.side(c,c.l+Math.sign(e)*.2,.05)?Math.sign(e)*.38:0);c.s-=d*c.v*dt*(1-Math.cos(c.psi));
      c.l=clamp(c.l+(lv+c.shove)*dt,INN+c.W/2,KERB+OUT());if(TRACK&&c.k=='cow')c.l=lerp(c.l,pinch(c.s)<KERB||pinch(c.s+d*8)<KERB?1.95:4.5,Math.min(1,dt*.6));if(TRACK){const k=pinch(c.s+d*3.5);if(k<KERB){const m=Math.max(INN+c.W/2,k-c.W/2-.04);if(c.l>m)c.l=Math.max(m,c.l-2.4*dt);if(pinch(c.s)<KERB)c.l=Math.min(c.l,m);c.v=Math.min(c.v,3.4)}}c.ph+=c.v*dt;
      if(Math.abs(c.s-ps)<(c.L+p.L)/2+2&&Math.abs(c.shove)<.05&&!c.yk){PB.s=p.s;PB.x=p.x;PB.y=p.psi||0;PB.L=p.L;PB.W=p.W;const k=overlap(body(c,A_),PB,.02);if(k&&k.m>.03){const ns=c.s,nl=c.l,np=c.psi;c.s=os;c.l=ol;c.psi=op;const b=overlap(body(c,A_),PB,.02);if(b&&b.m>=k.m){c.s=ns;c.l=nl;c.psi=np}else{c.ph-=c.v*dt;c.v=0;c.yw=0}}}}
    // a knocked or squeezed car does not end up inside its neighbour either
    const nb=this.cars.filter(c=>Math.abs(c.s-ps)<65);for(let i=0;i<nb.length;i++)for(let j=i+1;j<nb.length;j++){const a=nb[i],b=nb[j];if(Math.abs(a.s-b.s)>(a.L+b.L)/2+.6||a.dead&&b.dead)continue;const k=overlap(body(a,A_),body(b,B_),.08);if(k&&(a.fly||b.fly)){const vel=c=>c.fly?[c.fly.vs,c.fly.vx,c.fly.w]:c.dead||c.wreck>0?[0,0]:[c.v*c.dir*(c.wrong?-1:1),0],ma=(MASS[a.k]||1.3)*(a.dead?2:1),mb=(MASS[b.k]||1.3)*(b.dead?2:1),h=blow(k,A_,B_,vel(a),vel(b),ma,mb);if(h&&h.vn>.5){if(h.vn>1.6&&!(a.bang>this.t)){a.bang=b.bang=this.t+.5;this.ev.bang?.(a,b,h.vn,k)}for(const[c,q]of[[a,h.a],[b,h.b]])if(!launch(c,q)&&!c.dead){c.v=clamp(c.v+q[0]*c.dir*(c.wrong?-1:1),0,c.v0*1.5);c.shove=clamp((c.shove||0)+q[1]*c.dir*.8,-4,4)}else c.wreck=0}}
      if(!k||k.m<((a.wait||0)>9||(b.wait||0)>9?.3:.04))continue;const m=Math.min(k.m,(a.fly||b.fly||k.m>.35||Math.abs(a.shove)+Math.abs(b.shove)>.1?2.4:.7)*dt),wa=a.dead?0:b.dead?1:SPEC[b.k][0]*b.W/(SPEC[a.k][0]*a.W+b.L*b.W);a.s-=k.n[0]*m*wa;b.s+=k.n[0]*m*(1-wa);a.l=clamp(a.l-k.n[1]*m*wa*a.dir,INN+a.W/2,KERB+Math.min(1.4,OUT()));b.l=clamp(b.l+k.n[1]*m*(1-wa)*b.dir,INN+b.W/2,KERB+Math.min(1.4,OUT()));
      if(Math.abs(k.n[0])>.7){const bk=(a.s<b.s)==(a.dir*(a.wrong?-1:1)>0)?a:b,fr=bk===a?b:a;if(!bk.dead)bk.v=Math.min(bk.v,fr.dir==bk.dir?Math.max(0,fr.v):0)}}
    // who has to step aside: only the cars in the same ten metres and the next ones are asked
    const cell=new Map;for(const c of this.cars){if(c.dead||c.v<.2&&(c.wait||0)<.5)continue;const k=Math.floor(c.s/10);for(let i=k-1;i<=k+1;i++){const l=cell.get(i);l?l.push(c):cell.set(i,[c])}}
    for(const q of this.onroad){if(q.m!='hail'&&q.m!='walk')continue;q.sh=0;for(const c of cell.get(Math.floor(q.s/10))||NONE){if(c.v<.2&&(c.wait||0)<.5)continue;const d=c.dir*(c.wrong?-1:1),e=(q.s-c.s)*d;if(e<-c.L/2||e>c.L/2+3.2)continue;const x=c.l*c.dir,m=c.W/2+.35-Math.abs(q.x-x);if(m>0){q.sh=q.x>=x?1:-1;if(Math.abs(q.x)>KERB-1.6)q.sh=Math.sign(q.x);break}}if(q.sh){q.x+=q.sh*2.2*dt;q.am=.8}}
    for(const c of this.scenes)if(!c.gone&&Math.abs(c.s-ps)<45&&(c.t=(c.t||0)+dt)>38){c.gone=1;for(const q of this.peds)if(q.sc===c){q.fixed=0;q.m='walk';q.v=R()<.5?1.3:-1.3;q.x=KERB+.8+R()*2}for(const k of this.cars)if(k.dead&&Math.abs(k.s-c.s)<12){k.dead=0;k.psi=clamp(k.yaw0||0,-.6,.6);k.yaw0=0;k.tilt0=0;k.v0=2.5}}
    this.people(dt,p);
    // keep the crowd around the player
    let n=0;this.cars=this.cars.filter(c=>{if(c.dead)return true;if(c.fly&&Math.abs(c.s-ps)<200)return true;if(c.s>ps+(CITY?210:275)||c.s<ps-92){this.count[c.k]--;return false}n++;return true});for(let i=0;i<6&&n<area.cars;i++)this.spawn(ps);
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
