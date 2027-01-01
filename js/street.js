// The road frame. Everything in the game lives at (s, x): s metres from Farmgate, x metres left of the median.
import {clamp,lerp} from './util.js';
import {HILL} from './hill.js';
export let KERB=11.4,FRONT=16,INN=1.5,CITY=true,HILLY=false,TRACK=false,COAST=false;   // carriageway edge, building line, median edge
export const AREAS={
  farmgate:{file:'data/farmgate.json',from:'ফার্মগেট',to:'শাহবাগ',KERB:11.4,FRONT:16,INN:1.5,CITY:true,cars:138,walk:125,cross:26,posts:[430,1040,1820],crash:[270,780,1420,1980],gap:[22,32]},
  manikganj:{file:'data/manikganj.json',from:'মানিকগঞ্জ',to:'আরিচা রোড',KERB:5.4,FRONT:11,INN:.25,CITY:false,cars:72,walk:52,cross:5,posts:[900,2300],crash:[1500,2750],gap:[45,70]},
  sajek:{file:'data/sajek.json',from:'বাঘাইহাট',to:'সাজেক',KERB:4.8,FRONT:8.6,INN:.25,CITY:false,HILLY:true,cars:27,walk:28,cross:3,posts:[980],crash:[],gap:[70,110],home:1500,bridge:[448,13],towns:[[60,60],[1290,70],[2500,75],[3250,75]],stops:[[40,'বাঘাইহাট'],[448,'স্টিল ব্রিজ'],[1500,'বিহার'],[2700,'মেঘ চাতাল'],[3260,'সাজেক']]},
  // OLD: the lanes of the old town: no median, no avenue, houses wall to wall; built by puran.js and ghat.js
  puran:{file:'data/puran.json',from:'চকবাজার',to:'বাহাদুর শাহ পার্ক',KERB:4.3,FRONT:6.1,INN:.25,CITY:true,OLD:true,cars:66,walk:120,cross:18,posts:[1190,2240],crash:[],gap:[26,40],imgs:['damaged_plaster_d','plank_d'],home:1392,stops:[[40,'চকবাজার'],[640,'মিটফোর্ড'],[1090,'বাদামতলী'],[1405,'আহসান মঞ্জিল'],[1790,'সদরঘাট'],[2400,'বাহাদুর শাহ পার্ক']]},
  // the earth track behind Boga Lake: ruts, a plank bridge one jeep wide, a stream you drive through
  boga:{file:'data/boga.json',from:'বগা লেক',to:'দার্জিলিং পাড়া',KERB:3.4,FRONT:8.2,INN:.2,CITY:false,HILLY:true,TRACK:true,cars:13,walk:17,cross:2,posts:[1080],crash:[],gap:[80,120],home:455,bridge:[590,15],ford:[2416,7],lake:[405,55,35],brick:[[318,428],[1480,1812],[3168,3290]],imgs:['cliff_d','cliff_n','laterite_d','laterite_n','plank_d'],
    towns:[[60,50],[370,55],[1760,50],[3225,75]],stops:[[40,'রুমার রাস্তা'],[400,'বগা লেক'],[590,'কাঠের ব্রিজ'],[1500,'খাড়া পাহাড়'],[2416,'ঝিরি পার'],[3230,'দার্জিলিং পাড়া']]},
  // the sea road: flat, hills on the left hand, the Bay of Bengal on the right. sun: where it stands by day and at dusk
  cox:{file:'data/cox.json',from:'দরিয়ানগর',to:'পেঁচার দ্বীপ',KERB:4.8,FRONT:8.1,INN:.25,CITY:false,HILLY:true,COAST:true,cars:30,walk:34,cross:3,posts:[2300],crash:[],gap:[60,95],home:1452,homeX:2.2,park:[['chander',1479.5,11.2,1.32],['chander',1482.6,11.5,1.47],['auto',1486,10.2,1.38],['auto',1488,10.4,1.62],['auto',1490.1,10.1,1.44],['cng',1492.2,10.3,1.5],['bike',1494.2,9.4,1.2],['bike',1495,9.5,1.3],['micro',1517.4,11,-1.42],['wagon',1520.3,10.8,-1.6],['chander',1523.4,11.4,-1.5]],bridge:[2457,7],sun:[[-.50,.72,.46],[-.86,.185,.40]],towns:[[1010,70],[1500,120],[1850,70],[3170,110]],stops:[[40,'দরিয়ানগর'],[1010,'ঝাউবন'],[1500,'হিমছড়ি'],[2457,'ছড়ার ব্রিজ'],[3160,'জেলে পাড়া']]}};
// half the width there is to drive on; the plank bridge pinches it
export const pinch=s=>TRACK&&Math.abs(s-area.bridge[0])<area.bridge[1]+1?2.45:KERB;
export const inFord=s=>TRACK&&Math.abs(s-area.ford[0])<area.ford[1];
// how high things beside the road stand: nothing on the plains, the hillside in the hills
export let lift=()=>0;export const setLift=f=>{lift=f};
export let area=AREAS.farmgate;
export const street={};
// how high the ground is beside the road: a footpath in the city, a falling bank in the village, the real slope in the hills
export const ground=(s,x)=>{const d=Math.abs(x);return CITY?d>KERB?.22:0:HILLY?lift(s,x):-Math.max(0,d-8.06)*.183};
export async function loadStreet(k){const a=area=AREAS[k];({KERB,FRONT,INN,CITY}=a);HILLY=!!a.HILLY;TRACK=!!a.TRACK;COAST=!!a.COAST;lift=()=>0;const d=await(await fetch(a.file)).json();Object.assign(street,d,{n:d.road.length,length:(d.road.length-1)*d.step});HILL.set(d.waves)}
// a stretch laid with bricks: 1 on it, running out over a couple of metres at both ends
export const onBrick=s=>{let k=0;for(const[a,b]of area.brick||[])k=Math.max(k,Math.min(1,Math.max(0,Math.min(s-a,b-s)/2)));return k};
export function at(s,x,o={}){
  const R=street.road,f=s/street.step,i=clamp(Math.floor(f),0,street.n-2),t=f-i,a=R[i],b=R[i+1],p=R[Math.max(i-1,0)],q=R[Math.min(i+2,street.n-1)];
  let dx=lerp(b[0]-p[0],q[0]-a[0],clamp(t,0,1)),dz=lerp(b[1]-p[1],q[1]-a[1],clamp(t,0,1));const l=Math.hypot(dx,dz);dx/=l;dz/=l;
  o.x=a[0]+(b[0]-a[0])*t+dz*x;o.z=a[1]+(b[1]-a[1])*t-dx*x;o.dx=dx;o.dz=dz;o.yaw=Math.atan2(dx,dz);return o;
}
export function toRoad(x,z){let b=1e18,k=0;const R=street.road;for(let i=0;i<street.n;i++){const d=(R[i][0]-x)**2+(R[i][1]-z)**2;if(d<b){b=d;k=i}}const o=at(k*street.step,0);return{s:k*street.step+(x-o.x)*o.dx+(z-o.z)*o.dz,x:(x-o.x)*o.dz-(z-o.z)*o.dx}}
export const GAPS=[560,1262,1700];        // breaks in the median
export const gapAt=s=>!CITY||area.OLD||GAPS.some(g=>Math.abs(g-s)<11);
