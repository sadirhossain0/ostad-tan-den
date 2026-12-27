// How you steer: keys, on-screen buttons, an on-screen wheel, or by tilting the phone.
import {clamp} from './util.js';
const $=i=>document.getElementById(i);
export const ctl={mode:'buttons',sens:1,vol:.8,vib:true,steer:0,on:false,raw:0,zero:null,tilt:'unknown'};
let store,seen=0,watching=false;
const orient=e=>{if(e.beta==null&&e.gamma==null)return;seen=performance.now();const b=(e.beta||0)*Math.PI/180,g=(e.gamma||0)*Math.PI/180,x=Math.cos(b)*Math.sin(g),y=-Math.sin(b),a=(screen.orientation?.angle??window.orientation??0)%360;ctl.raw=a==90?-y:a==270||a==-90?y:a==180?-x:x;ctl.zero??=ctl.raw;if(ctl.mode=='tilt')ctl.steer=-shape((ctl.raw-ctl.zero)*2.1*ctl.sens)};
const shape=v=>{v=clamp(v,-1,1);const a=Math.max(0,Math.abs(v)-.05)/.95;return Math.sign(v)*Math.pow(a,1.25)};
export const centre=()=>{ctl.zero=null};
const note=t=>{$('ctlNote').textContent=t};
// true when the phone really sends its angle; anything else falls back to buttons with a reason
async function startTilt(){try{const need=[self.DeviceOrientationEvent,self.DeviceMotionEvent].filter(E=>E?.requestPermission);for(const E of need)if(await E.requestPermission()!='granted')return false}catch{return false}
  if(!watching){watching=true;addEventListener('deviceorientation',orient)}seen=0;await new Promise(r=>setTimeout(r,1000));return seen>0}
async function allowed(){try{const p=await Promise.race([self.claude?.use?.('permissions'),new Promise(r=>setTimeout(r,1500))]);if(!p)return true;const st=await p.state?.('motion');if(st=='unavailable')return false;if(st&&st!='granted')await p.request(['motion']);return true}catch{return false}}
export async function setMode(m,ask=true){if(m=='tilt'){store.set('ctl',m);ctl.mode=m;ctl.zero=null;note('ফোন সোজা ধরেন, দেখতেছি…');const ok=(!ask||await allowed())&&await startTilt();if(!ok){ctl.tilt='no';m='wheel';note('এই ফোন বা অ্যাপে কাত করে চালানো চালু হলো না। স্টিয়ারিং হুইল দিলাম।')}else{ctl.tilt='yes';note('ফোন ডানে-বামে কাত করলেই গাড়ি ঘুরবে।')}}else note('');
  ctl.mode=m;ctl.steer=0;store.set('ctl',m);document.documentElement.dataset.ctl=m;document.querySelectorAll('[name=ctl]').forEach(i=>i.checked=i.value==m);return m}
export function initControls(st,snd,touch){store=st;ctl.sens=st.get('sens',1);ctl.vol=st.get('vol',.8);ctl.vib=st.get('vib',true);
  const w=$('wheel'),rim=$('rim');let id=null,a0=0,turn=0;const ang=e=>{const r=w.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)};
  w.addEventListener('pointerdown',e=>{e.preventDefault();id=e.pointerId;try{w.setPointerCapture(id)}catch{}a0=ang(e)});w.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const a=ang(e);let d=a-a0;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;a0=a;turn=clamp(turn+d,-2.3,2.3)});for(const n of['pointerup','pointercancel','lostpointercapture'])w.addEventListener(n,e=>{if(e.pointerId===id)id=null});
  ctl.tick=dt=>{if(ctl.mode!='wheel')return;if(id===null)turn*=Math.exp(-dt*7);if(Math.abs(turn)<.004)turn=0;ctl.steer=-shape(turn/1.75*ctl.sens);rim.style.transform=`rotate(${turn}rad)`};
  document.querySelectorAll('[name=ctl]').forEach(i=>i.onchange=()=>setMode(i.value));$('sens').value=ctl.sens;$('sens').oninput=e=>st.set('sens',ctl.sens=+e.target.value);$('vol').value=ctl.vol;$('vol').oninput=e=>{st.set('vol',ctl.vol=+e.target.value);snd.volume(ctl.vol)};$('talk').checked=st.get('talk',true);snd.talk($('talk').checked);$('talk').onchange=e=>{st.set('talk',e.target.checked);snd.talk(e.target.checked)};$('vib').checked=ctl.vib;$('vib').onchange=e=>st.set('vib',ctl.vib=e.target.checked);snd.volume(ctl.vol);
  let m=st.get('ctl',touch?'wheel':'buttons');if(!touch&&m=='tilt')m='buttons';if(m=='tilt'){document.documentElement.dataset.ctl='wheel';ctl.mode='wheel';document.querySelectorAll('[name=ctl]').forEach(i=>i.checked=i.value=='tilt');ctl.wake=()=>{ctl.wake=null;setMode('tilt',false)}}else setMode(m)}
export const buzz=ms=>{if(ctl.vib)try{navigator.vibrate?.(ms)}catch{}};
