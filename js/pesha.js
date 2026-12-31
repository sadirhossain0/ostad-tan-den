// Career: start as somebody's helper, pay the owner's daily deposit, rise to ostad, buy a used vehicle of your own, and end up as the owner others pay.
// The upper half is plain sums without a page, so it can be tested by itself; the lower half draws the menu.
import {bnNum,bn} from './util.js';
export const RANKS=[['হেল্পার',0,'মহাজনের গাড়িতে হেল্পারি'],['ওস্তাদ',60,'স্টিয়ারিং হাতে, লেগুনা আর সিএনজি'],['পাকা ওস্তাদ',180,'বাস, ট্রাক, পাহাড়ের রাস্তা'],['মহাজন',400,'আপনার গাড়ি অন্যরা চালায়, জমা পান আপনি']];
// owner's deposit for a day, price of a sound used one
export const CAR={rickshaw:[60,1500],auto:[60,3500],cng:[220,7000],leguna:[90,8000],pickup:[110,12000],micro:[230,15000],car:[300,13000],chander:[450,14000],truck:[190,22000],bus:[250,20000],coach:[1300,42000]};
const ROAD={farmgate:['leguna','cng','bus','car','coach'],manikganj:['leguna','cng','auto','rickshaw','bus','truck','pickup','micro'],puran:['rickshaw','cng','leguna','bus','pickup','truck'],sajek:['chander','pickup','micro','coach'],boga:['chander','pickup'],cox:['auto','chander','cng','micro','bus','coach']};
const MAY=[['leguna','bus'],['leguna','cng','auto','rickshaw'],['leguna','cng','bus','truck','pickup','micro','chander'],['cng','bus','truck','pickup','micro','chander','car','coach']],AREA=[['farmgate','manikganj','puran'],['farmgate','manikganj','cox','puran'],['farmgate','manikganj','puran','sajek','boga','cox'],['farmgate','manikganj','puran','sajek','boga','cox']];
const WHO=['কালাম মহাজন','জরিনা খালা','সোবহান চাচা','বিউটি আপা','মতি মহাজন'],WX=['clear','clear','dusk','rain','fog','night','nightrain'];
const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},r10=n=>Math.round(n/10)*10;
export const fresh=(seed=Date.now()%1e6|0)=>({v:1,seed,day:1,cash:200,xp:0,own:[],hag:0});
export const rankOf=xp=>{let r=0;RANKS.forEach((q,i)=>{if(xp>=q[1])r=i});return r};
export const GOAL={ppl:{t:n=>`${bn(n)} জন যাত্রী তুলবেন`,ok:(q,n)=>q.total>=n},clean:{t:()=>'গাড়িতে দাগ লাগাইবেন না',ok:q=>q.hits==0&&q.dmg-(q.d0||0)<=25},nomiss:{t:()=>'সবাইরে ঠিক জায়গায় নামাইবেন',ok:q=>q.missed==0&&q.total>1},law:{t:()=>'পুলিশরে এক টাকাও দিবেন না',ok:q=>q.cases==0&&q.bribe==0&&!q.heat}};
export function day(c){const R=rng(c.seed+c.day*977),r=rankOf(c.xp),pick=a=>a[R()*a.length|0],jobs=[],seen=new Set;
  for(let n=0;jobs.length<3&&n<60;n++){const area=pick(AREA[r]),ks=MAY[r].filter(k=>ROAD[area].includes(k));if(!ks.length)continue;const kind=pick(ks);if(seen.has(kind+area)||(n<30&&jobs.some(j=>j.kind==kind)))continue;seen.add(kind+area);const g=pick(['ppl','clean','nomiss','law']),seats={bus:14,coach:12,leguna:8,cng:3,rickshaw:2,auto:5,truck:6,pickup:5,micro:5,car:3,chander:9}[kind],d=r10(CAR[kind][0]*(.85+R()*.35));
    jobs.push({area,kind,role:r?'driver':'helper',wx:pick(WX),who:pick(WHO),goal:g,n:Math.max(2,Math.round(seats*(.7+R()*.5))),dep:r?d:0,plus:r10(80+d*.5+R()*60)})}
  const shop=[];if(r)for(let n=0;shop.length<2&&n<20;n++){const k=pick(Object.keys(CAR).filter(k=>r>1||CAR[k][1]<9000));if(shop.some(s=>s.k==k))continue;const bad=12+R()*45|0;shop.push({k,bad,cost:Math.round(CAR[k][1]*(1-bad/130)*(.92+R()*.2)/100)*100})}
  return{jobs,shop}}
// a trip with one's own: no deposit, but every dent stays
export const ownJob=(c,i,area,wx)=>{const o=c.own[i],R=rng(c.seed+c.day*31+i);return{own:i,area,kind:o.k,role:'driver',wx,who:'',goal:['clean','nomiss','law'][R()*3|0],n:3,dep:0,plus:120}};
export const roads=(c,k)=>Object.keys(ROAD).filter(a=>ROAD[a].includes(k)&&(AREA[rankOf(c.xp)].includes(a)));
// ask the owner for a lower deposit: once a day, and it can go wrong
export function haggle(c,jobs,x=Math.random()){if(c.hag==c.day)return null;c.hag=c.day;const ok=x<.4+.08*rankOf(c.xp);c.cut=ok?.75:1.1;return ok}
export const dep=(c,j)=>r10(j.dep*(c.hag==c.day?c.cut||1:1));
// the evening: what the road brought, minus what is owed. q is the trip's result
export function settle(c,j,q){const rows=[],r0=rankOf(c.xp),add=(a,n)=>{n=Math.round(n);rows.push([a,n]);return n};let sum=0;const mine=j.own!=null,fix=Math.max(0,q.dmg-(q.d0||0))*8;
  if(j.role=='helper'){sum+=add('হাজিরা',q.ok?200:80);sum+=add('ওঠানো ভাড়ার ভাগ',Math.max(0,q.cash)*.25)}else{sum+=add('রাস্তার আয়',q.cash);if(!mine){sum+=add('মহাজনের জমা',-dep(c,j));if(fix>=40)sum+=add('মেরামতের অর্ধেক',-fix/2)}}
  const hit=q.ok&&GOAL[j.goal].ok(q,j.n);if(hit)sum+=add('কথা রাখছেন',j.plus);
  if(mine)c.own[j.own].bad=Math.min(95,Math.round(q.dmg));
  // an owner's other vehicles are out with other drivers
  if(r0==3)c.own.forEach((o,i)=>{if(i===j.own||o.bad>70)return;sum+=add('জমা পাইলেন',CAR[o.k][0]*.9);o.bad=Math.min(95,o.bad+4)});
  const xp=(q.ok?15:3)+(hit?15:0)-Math.min(10,q.hits*2)-q.cases*3;c.xp=Math.max(0,c.xp+xp);c.cash=Math.round(c.cash+sum);c.day++;const r1=rankOf(c.xp);return{rows,sum,xp,hit,up:r1>r0?r1:0}}
export function buy(c,s){if(c.cash<s.cost||c.own.length>=6)return false;c.cash-=s.cost;c.own.push({k:s.k,bad:s.bad});return true}
export const fixCost=o=>r10(o.bad*CAR[o.k][1]/1000+o.bad*4);
export function repair(c,i){const o=c.own[i],n=fixCost(o);if(!o.bad||c.cash<n)return false;c.cash-=n;o.bad=0;return true}
// ------------------------------------------------------------------ the page
const el=(t,cl,tx)=>{const e=document.createElement(t);if(cl)e.className=cl;if(tx!=null)e.textContent=tx;return e},tk=n=>(n<0?'−':'')+'৳'+bnNum(Math.abs(n));
const WXN={clear:'রোদ',dusk:'গোধূলি',rain:'বৃষ্টি',fog:'কুয়াশা',night:'রাত',nightrain:'রাতের বৃষ্টি'},ARN={farmgate:'ফার্মগেট–শাহবাগ',manikganj:'মানিকগঞ্জ',puran:'পুরান ঢাকা',sajek:'সাজেক',boga:'বগা লেক',cox:'মেরিন ড্রাইভ'};
export function makeCareer({store,host,names,pick}){let c=store.get('career',null);if(!c||c.v!=1)c=fresh();let sel=null,note='';const save=()=>store.set('career',c);
  const all=()=>{const d=day(c);return{...d,mine:c.own.map((o,i)=>{const a=roads(c,o.k),R=rng(c.seed+c.day*13+i);return a.length?ownJob(c,i,a[R()*a.length|0],WX[R()*WX.length|0]):null}).filter(Boolean)}};
  function draw(){const d=all(),list=[...d.jobs,...d.mine],r=rankOf(c.xp),nx=RANKS[r+1];if(!sel||!list.some(j=>j.kind==sel.kind&&j.area==sel.area&&j.own==sel.own))sel=list[0];else sel=list.find(j=>j.kind==sel.kind&&j.area==sel.area&&j.own==sel.own);
    const top=el('div','cq');top.append(el('b','',RANKS[r][0]),el('span','',`দিন ${bn(c.day)} · পকেটে ${tk(c.cash)}`));const bar=el('s'),fi=el('i');fi.style.width=(nx?(c.xp-RANKS[r][1])/(nx[1]-RANKS[r][1])*100:100)+'%';bar.append(fi);top.append(bar,el('small','',nx?`আর ${bn(nx[1]-c.xp)} সুনাম হইলে ${nx[0]}: ${nx[2]}`:RANKS[r][2]));
    const fs=el('fieldset','cj');fs.append(el('legend','','আজকের কাজ'));list.forEach((j,i)=>{const l=el('label'),n=el('input'),s=el('span');n.type='radio';n.name='job';n.checked=j===sel;n.onchange=()=>{sel=j;pick(j)};const own=j.own!=null;
      s.append(el('b','',(own?'নিজের ':'')+names[j.kind]+(j.role=='helper'?' · হেল্পার':'')),el('small','',`${ARN[j.area]} · ${WXN[j.wx]}`),el('small','',own?`গাড়ির অবস্থা ${bn(100-c.own[j.own].bad)}%`:j.role=='helper'?j.who+' হাজিরা দিব':`${j.who} · জমা ${tk(dep(c,j))}`),el('small','gl',`${GOAL[j.goal].t(j.n)}: +\u2060${tk(j.plus)}`));l.append(n,s);fs.append(l)});
    const out=[top,fs];if(r&&d.jobs.length){const b=el('button','hg',c.hag==c.day?(c.cut<1?'মহাজন জমা কমাইছে':'মহাজন চেইতা গেছে, জমা বাড়ছে'):'জমা কমাইতে বলেন');b.type='button';b.disabled=c.hag==c.day;b.onclick=()=>{haggle(c,d.jobs);save();draw()};out.push(b)}
    if(c.own.some(o=>o.bad)){const f=el('fieldset','cs');f.append(el('legend','','মিস্ত্রির কাছে'));c.own.forEach((o,i)=>{if(!o.bad)return;const b=el('button'),n=fixCost(o);b.type='button';b.append(el('b','',names[o.k]),el('small','',`ঠিক করতে ${tk(n)}`));b.disabled=c.cash<n;b.onclick=()=>{repair(c,i);save();draw()};f.append(b)});out.push(f)}
    if(d.shop.length){const f=el('fieldset','cs');f.append(el('legend','','পুরান গাড়ির হাট'));d.shop.forEach(s=>{const b=el('button'),had=c.got==c.day+s.k;b.type='button';b.append(el('b','',names[s.k]),el('small','',had?'কিনা ফেলছেন':`${tk(s.cost)} · অবস্থা ${bn(100-s.bad)}%`));b.disabled=had||c.cash<s.cost||c.own.length>=6;b.onclick=()=>{if(buy(c,s)){c.got=c.day+s.k;save();draw()}};f.append(b)});out.push(f)}
    if(note){out.unshift(el('p','cn',note))}host.replaceChildren(...out);pick(sel)}
  return{draw,get job(){return sel},get state(){return c},damage:j=>j.own!=null?c.own[j.own].bad:0,
    settle(j,q){const o=settle(c,j,q);save();sel=null;note=o.up?`অভিনন্দন! আপনি এখন ${RANKS[o.up][0]}: ${RANKS[o.up][2]}`:'';return{...o,rank:o.up?'নতুন পদ: '+RANKS[o.up][0]:o.hit?'কথা রাখছেন, মহাজন খুশি':o.sum>0?'দিনটা চলছে':'আজকে লসের দিন',rows:[...o.rows.map(([a,n])=>[a,tk(n)]),['সুনাম',(o.xp<0?'−':'+')+bn(Math.abs(o.xp))],['পকেটে',tk(c.cash)]]}}}}
