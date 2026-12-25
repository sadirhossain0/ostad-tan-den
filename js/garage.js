// The garage: colours, slogans, horns, decorations and repairs, kept on this device and paid for with what the trips earn.
import {bnNum} from './util.js';
const $=i=>document.getElementById(i);
export const COLOURS=[['#97232a','লাল'],['#2c8150','সবুজ'],['#23528f','নীল'],['#c9962a','হলুদ'],['#b85424','কমলা'],['#dedbd0','সাদা'],['#a3a8aa','সিলভার'],['#b7a780','শ্যাম্পেইন'],['#1b1d21','কালো']];
export const SLOGANS=['জন্ম থেকে জ্বলছি','মায়ের দোয়া','দেখলে হবে? খরচা আছে!','আবার দেখা হবে','হিংসা কইরো না, চেষ্টা করো','ওস্তাদ, টান দেন!','আস্তে চালান, বাড়িতে মা আছে','ব্রেক আছে, চাপলে ধরে না'];
export const HORNS=[['own','আসলটা'],['hydro','হাইড্রোলিক'],['song','গানের হর্ন'],['duck','হাঁসের ডাক']];
export const DECOS=[['none','কিছু না'],['garland','ফুলের মালা'],['lights','মরিচ বাতি'],['flags','পতাকা']];
export const UPG={engine:['ইঞ্জিন','বেশি টান',[600,1200,2200]],brake:['ব্রেক','তাড়াতাড়ি থামে',[500,1000,1800]],body:['বডি','কম ভাঙে, পুটিং নাই',[700,1300,2400]]};
export const START={coach:0,chander:1,bus:0,leguna:5,cng:1,rickshaw:0,auto:2,bike:0,car:7,truck:3,micro:5,pickup:5,van:1};
let store,data,kind='bus',changed=()=>{},horn=()=>{};
export const look=k=>data.look[k]??={c:START[k]??0,s:0,h:0,d:k=='rickshaw'||k=='bus'||k=='truck'?1:0};export const ups=k=>data.up[k]??={engine:0,brake:0,body:0};export const wallet=()=>data.wallet;export const earn=n=>{data.wallet=Math.max(0,Math.round(data.wallet+n));save()};
const save=()=>{store.set('garage',data);$('wal').textContent='৳'+bnNum(data.wallet)};
export function initGarage(st,cb,h){store=st;changed=cb;horn=h;const d=st.get('garage',null);data={wallet:d?.wallet??500,look:d?.look??{},up:d?.up??{}};save()}
export function drawGarage(k){kind=k;const l=look(k),chip=(host,n,list,cur,on,sw)=>{$(host).replaceChildren(...list.map((q,i)=>{const L=document.createElement('label'),I=document.createElement('input'),S=document.createElement('span');I.type='radio';I.name=n;I.checked=i==cur;I.onchange=()=>on(i);if(sw){S.className='sw';S.style.background=q[0];S.title=q[1];I.setAttribute('aria-label',q[1])}else S.textContent=Array.isArray(q)?q[1]:q;L.append(I,S);return L}))};
  const set=(f,i)=>{l[f]=i;save();changed()};chip('gC','gc',COLOURS,l.c,i=>set('c',i),1);chip('gD','gd',DECOS,l.d,i=>set('d',i));chip('gH','gh',HORNS,l.h,i=>{set('h',i);horn()});const s=$('gS');s.replaceChildren(...SLOGANS.map((t,i)=>new Option(t,i,false,i==l.s)));s.onchange=()=>set('s',+s.value);
  const u=ups(k);$('gU').replaceChildren(...Object.entries(UPG).map(([id,[n,d,p]])=>{const b=document.createElement('button'),lv=u[id],c=p[lv];b.type='button';b.innerHTML='<b></b><i></i><small></small>';b.children[0].textContent=n;b.children[1].textContent='●'.repeat(lv)+'○'.repeat(3-lv);b.children[2].textContent=c?d+' · ৳'+bnNum(c):'পুরা ফিট';b.disabled=!c||data.wallet<c;b.onclick=()=>{data.wallet-=c;u[id]++;save();drawGarage(kind);changed()};return b}))}
