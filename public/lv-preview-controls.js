/* Preview-only controls for testing time-based states (never included in production builds).
   Shifts the shared Eastern Time clock; the sky, golden hour, moon phase and birthday all follow it. */
(()=>{'use strict';
if(!window.LV_PREVIEW||!window.LVClock)return;
const C=window.LVClock;
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
const fmt=new Intl.DateTimeFormat('en-US',{timeZone:C.zone,weekday:'short',month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'});
function today(){const p=C.eastern(C.now());return [p.year,p.month,p.day]}
function at(hours,date){const [y,m,d]=date||today();const h=Math.floor(hours),mi=Math.round((hours-h)*60);return C.fromEastern(y,m,d,h,mi)}
function sunTimes(date){const [y,m,d]=date||today();const noon=C.fromEastern(y,m,d,12,0);return window.LVSky?window.LVSky.solar(noon):{rise:7,set:19}}
const presets=[
 ['Before dawn',()=>at(sunTimes().rise-1.2)],['Sunrise',()=>at(sunTimes().rise+.05)],
 ['Morning golden hour',()=>at(sunTimes().rise+.45)],['Midday',()=>at(13)],
 ['Evening golden hour',()=>at(sunTimes().set-.55)],['Sunset',()=>at(sunTimes().set)],
 ['Night',()=>at(23)],['Birthday (Jun 19)',()=>{const y=today()[0];const t=sunTimes([y,6,19]);return at(t.set-.55,[y,6,19])}],
];
const wrap=el('div','lv-preview-panel');const toggle=el('button','','🕑 Preview time');toggle.type='button';toggle.setAttribute('aria-expanded','false');
const box=el('div','lv-preview-box');box.hidden=true;box.setAttribute('role','region');box.setAttribute('aria-label','Preview time controls');
box.append(el('h2','','Preview time controls'),el('p','','Only in deploy previews. Changes the Eastern Time clock for this tab so you can check each sky state and the birthday.'));
const grid=el('div','lv-preview-grid');
presets.forEach(([label,fn])=>{const b=el('button','',label);b.type='button';b.onclick=()=>{C.set(fn());draw()};grid.append(b)});
box.append(grid);
const lab=el('label','','Custom Eastern date & time');const custom=el('input');custom.type='datetime-local';lab.append(custom);box.append(lab);
custom.onchange=()=>{const m=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(custom.value);if(m){C.set(C.fromEastern(+m[1],+m[2],+m[3],+m[4],+m[5]));draw()}};
const row=el('div','lv-preview-grid');row.style.marginTop='10px';
const shoot=el('button','','Shooting star');shoot.type='button';shoot.onclick=()=>{if(!window.LVSky?.shootingStar(true))now.textContent='Shooting stars only show without reduced motion (and normally only at night).'};
const reset=el('button','','Back to real time');reset.type='button';reset.onclick=()=>{C.set(null);draw()};
row.append(shoot,reset);box.append(row);
const now=el('div','lv-preview-now');now.setAttribute('role','status');box.append(now);
function draw(){const d=C.now();now.textContent=(C.isOverridden()?'Simulated: ':'Real time: ')+fmt.format(d)+' · sky: '+(document.documentElement.dataset.lvPhase||'…')+(document.documentElement.classList.contains('lv-birthday')?' · 🎂 birthday':'')}
toggle.onclick=()=>{box.hidden=!box.hidden;toggle.setAttribute('aria-expanded',String(!box.hidden));draw()};
wrap.append(toggle,box);(document.querySelector('.hero-navigation')||document.body).append(wrap);
addEventListener('lv:clock',()=>setTimeout(draw,50));setInterval(()=>{if(!box.hidden)draw()},15000);
})();
