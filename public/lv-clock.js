/* Shared Eastern Time clock (America/New_York, DST-aware via Intl).
   In preview builds only (window.LV_PREVIEW), the preview controls can shift this clock to test
   sunrise, golden hour, night or the birthday. Production always uses the real time. */
(()=>{'use strict';
const KEY='lv-preview-clock',zone='America/New_York';
let offset=0;
if(window.LV_PREVIEW){try{const s=JSON.parse(sessionStorage.getItem(KEY)||'null');if(s&&Number.isFinite(s.offset))offset=s.offset}catch{}}
const fmt=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
function parts(d){const p=Object.fromEntries(fmt.formatToParts(d).map(x=>[x.type,x.value]));return {year:+p.year,month:+p.month,day:+p.day,hour:+p.hour%24,minute:+p.minute,second:+p.second}}
/** Converts an Eastern wall-clock time to a Date, handling EST/EDT. */
function fromEastern(y,m,d,h=0,mi=0){const want=Date.UTC(y,m-1,d,h,mi);let guess=want+5*3600e3;for(let i=0;i<4;i++){const p=parts(new Date(guess)),diff=Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)-want;if(!diff)break;guess-=diff}return new Date(guess)}
const now=()=>new Date(Date.now()+offset);
window.LVClock={zone,now,eastern:d=>parts(d||now()),fromEastern,isOverridden:()=>offset!==0,
 set(date){if(!window.LV_PREVIEW)return;offset=date?date.getTime()-Date.now():0;try{offset?sessionStorage.setItem(KEY,JSON.stringify({offset})):sessionStorage.removeItem(KEY)}catch{}dispatchEvent(new CustomEvent('lv:clock'))}};
})();
