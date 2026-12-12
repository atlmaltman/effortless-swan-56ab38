(()=> {
'use strict';
const hero=document.querySelector('.hero'), nav=hero?.querySelector('.hero-navigation .quick'), top=document.querySelector('header.top');
if(!hero||!nav||!top||document.getElementById('lv-sky-style'))return;
const style=document.createElement('style');style.id='lv-sky-style';style.textContent=`
@property --lv-top{syntax:"<color>";inherits:true;initial-value:#211a38}
@property --lv-mid{syntax:"<color>";inherits:true;initial-value:#362750}
@property --lv-bottom{syntax:"<color>";inherits:true;initial-value:#191628}
:root{--lv-top:#211a38;--lv-mid:#362750;--lv-bottom:#191628;--lv-glow:#b398ec;--lv-ink:#fff9ee;--lv-muted:#e4d8f3;--lv-stars:1;--lv-clouds:0;--lv-dock:rgba(25,22,40,.87);--lv-border:rgba(255,255,255,.38);--lv-height:0px;transition:--lv-top 2s linear,--lv-mid 2s linear,--lv-bottom 2s linear}
html.lv-living .hero{background:linear-gradient(155deg,var(--lv-top),var(--lv-mid) 48%,var(--lv-bottom));color:var(--lv-ink)}
html.lv-living .hero:before{background:radial-gradient(ellipse at 75% 30%,var(--lv-glow),transparent 62%);opacity:.32}
html.lv-living .hero p,html.lv-living .hero .magic-note{color:var(--lv-muted)}
html.lv-living .hero .hero-navigation{background:var(--lv-bottom);color:var(--lv-ink)}
html.lv-living .hero .quick a{border-color:var(--lv-border);color:var(--lv-ink)}
html.lv-living .hero .quick a:hover,html.lv-living .hero .quick a:focus-visible{background:var(--lv-ink);color:var(--lv-bottom)}
html.lv-living .top{color:var(--lv-ink)}
html.lv-living .hero .disc{background:var(--lv-glow);box-shadow:0 0 0 25px #ffffff15,0 0 0 55px #ffffff0a}
html.lv-living #gh-stars{opacity:var(--lv-stars);transition:opacity 2s}
html.lv-living #gh-surface stop:first-child{stop-color:var(--lv-mid)}
html.lv-living #gh-surface stop:not(:first-child){stop-color:var(--lv-bottom)}
html.lv-living #gh-glow{stroke:var(--lv-glow)}
html.lv-living .hero+.edge-cosmic{--edge-from:var(--lv-bottom)!important;--edge-ink:var(--lv-glow)!important}
.lv-sky{position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none;display:block}
.lv-stars{position:absolute;inset:0;opacity:var(--lv-stars);transition:opacity 2s}
.lv-stars i{position:absolute;width:var(--s);height:var(--s);border-radius:50%;background:#fff8e7;box-shadow:0 0 6px #fff8e7;animation:lv-twinkle var(--d) ease-in-out infinite;animation-delay:var(--delay)}
@keyframes lv-twinkle{0%,100%{opacity:.28}50%{opacity:.95}}
.lv-clouds{position:absolute;inset:0;opacity:var(--lv-clouds);transition:opacity 2s}
.lv-clouds i{position:absolute;display:block;width:60%;height:13%;border-radius:50%;background:radial-gradient(ellipse,#fff9ed8c,transparent 70%);filter:blur(12px);animation:lv-drift 55s ease-in-out infinite alternate}
.lv-clouds i:nth-child(1){top:12%;left:-15%}.lv-clouds i:nth-child(2){top:32%;right:-18%;animation-delay:-24s}.lv-clouds i:nth-child(3){top:54%;left:5%;animation-delay:-40s}
@keyframes lv-drift{to{transform:translateX(28vw)}}
.lv-orb{position:absolute;top:var(--y,18%);left:var(--x,78%);width:clamp(50px,8vw,112px);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;transition:left 2s linear,top 2s linear,opacity 2s;pointer-events:none}
.lv-sun{background:radial-gradient(circle at 35% 35%,#fff9dc,#ffdf90 72%,#ffbc76);box-shadow:0 0 28px 12px #ffe0a44d,0 0 90px 35px #ffd0a02c}
.lv-moon{filter:drop-shadow(0 0 16px #d9dcff80);overflow:visible}
.lv-moon svg{width:100%;height:100%;display:block;overflow:visible}
.lv-shoot{position:absolute;top:14%;left:18%;width:85px;height:2px;background:linear-gradient(90deg,transparent,#fff);border-radius:5px;opacity:0;transform:rotate(28deg);animation:lv-shoot 23s linear infinite}
.lv-shoot:nth-of-type(2){top:35%;left:56%;animation-delay:-12s}
html[data-lv-night="false"] .lv-shoot{display:none}
@keyframes lv-shoot{0%,88%,100%{opacity:0;translate:0 0}89%{opacity:1}94%{opacity:0;translate:170px 90px}}
.lv-nav-home{display:flow-root;width:100%}
.quick.lv-docked{position:fixed;z-index:110;top:max(7px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:9px;margin:0!important;padding:9px 12px;width:max-content;max-width:calc(100% - 16px);background:var(--lv-dock);border:1px solid var(--lv-border);border-radius:24px;box-shadow:0 5px 24px #0002;backdrop-filter:blur(15px);-webkit-backdrop-filter:blur(15px);color:var(--lv-ink);animation:lv-dock-in .2s ease-out}
.quick.lv-docked a{border:1px solid var(--lv-border);border-radius:99px;padding:10px 15px;font-size:12px;font-weight:700;line-height:1.25;white-space:nowrap;text-decoration:none;color:var(--lv-ink);transition:.2s}
.quick.lv-docked a:hover,.quick.lv-docked a:focus-visible{background:var(--lv-ink);color:var(--lv-bottom)}
html.lv-living main [id]{scroll-margin-top:calc(var(--lv-height) + 17px)}
@keyframes lv-dock-in{from{opacity:0;translate:0 -5px}to{opacity:1;translate:0 0}}
.lv-sky-controls{position:relative;display:flex;align-items:center}
.lv-sky-toggle{display:flex;align-items:center;justify-content:center;gap:6px;padding:8px 10px;border:1px solid var(--lv-border);border-radius:99px;color:var(--lv-ink);background:var(--lv-dock);font-size:12px;font-weight:700;min-height:40px}
.lv-sky-menu{position:absolute;right:0;top:calc(100% + 8px);width:min(260px,calc(100vw - 32px));padding:12px;z-index:120;background:var(--lv-dock);color:var(--lv-ink);border:1px solid var(--lv-border);border-radius:15px;box-shadow:0 6px 22px #0003;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}
.lv-sky-menu[hidden]{display:none}
.lv-sky-menu p{margin:0 0 8px;font-size:12px;line-height:1.4}
.lv-sky-menu button{display:block;width:100%;text-align:left;padding:8px 10px;border-radius:9px;border:1px solid transparent;background:transparent;color:inherit;font-size:13px}
.lv-sky-menu button:hover,.lv-sky-menu button[aria-pressed="true"]{border-color:var(--lv-border);background:#8882}
@media(max-width:760px){.quick.lv-docked{gap:5px;padding:7px 8px;border-radius:18px}.quick.lv-docked a{font-size:10px;padding:7px 9px}.lv-orb{width:60px}.lv-sky-toggle{font-size:11px}}
@media(max-width:350px){.quick.lv-docked a{font-size:9px;padding:7px 6px}}
@media(prefers-reduced-motion:reduce){html.lv-living *,html.lv-living *:before{--lv-motion:0}.lv-stars i,.lv-clouds i,.lv-shoot,.quick.lv-docked{animation:none!important}.lv-orb,:root{transition:none!important}.lv-shoot{display:none!important}}
`.replace(/\\x60/g,'\x60');
document.head.append(style);
const root=document.documentElement;root.classList.add('lv-living');
const sky=document.createElement('div');sky.className='lv-sky';sky.setAttribute('aria-hidden','true');
sky.innerHTML='<div class="lv-stars"></div><div class="lv-clouds"><i></i><i></i><i></i></div><div class="lv-orb lv-sun"></div><div class="lv-orb lv-moon"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#b4b4ce" opacity=".32"/><path id="lv-moon-lit" fill="#fff1df"/><g fill="#9290ae" opacity=".2"><circle cx="33" cy="35" r="7"/><circle cx="64" cy="58" r="10"/><circle cx="43" cy="70" r="4"/></g></svg></div><i class="lv-shoot"></i><i class="lv-shoot"></i>';
hero.prepend(sky);
const stars=sky.querySelector('.lv-stars');for(let i=0;i<55;i++){const star=document.createElement('i');star.style.cssText='left:'+((i*79+11)%99)+'%;top:'+((i*43+7)%87)+'%;--s:'+(i%9===0?3:1.5)+'px;--d:'+(3+i%5)+'s;--delay:-'+(i%7)+'s';stars.append(star);}
const sun=sky.querySelector('.lv-sun'),moon=sky.querySelector('.lv-moon');
const control=document.createElement('div');control.className='lv-sky-controls';control.innerHTML='<button type="button" class="lv-sky-toggle" aria-expanded="false" aria-controls="lv-sky-menu" aria-label="Sky settings"><span class="lv-sky-icon" aria-hidden="true">☾</span><span>Sky</span></button><div class="lv-sky-menu" id="lv-sky-menu" hidden><p class="lv-clock"></p><p class="lv-solar"></p><div class="lv-choices"></div></div>';
top.append(control);
const toggle=control.querySelector('button'),menu=control.querySelector('.lv-sky-menu'),choices=menu.querySelector('.lv-choices');
const options=[['auto','Live Atlanta sky'],['dawn','Peachy Sunrise'],['day','Cosmic Daydream'],['dusk','Southern Sunset'],['night','Midnight Magic']];
let override='auto';
for(const [id,label] of options){const b=document.createElement('button');b.type='button';b.dataset.phase=id;b.textContent=label;b.setAttribute('aria-pressed',String(id===override));b.addEventListener('click',()=>{override=id;update();});choices.append(b);}
toggle.addEventListener('click',()=>{menu.hidden=!menu.hidden;toggle.setAttribute('aria-expanded',String(!menu.hidden));});
function close(){menu.hidden=true;toggle.setAttribute('aria-expanded','false');}
document.addEventListener('click',e=>{if(!control.contains(e.target))close();});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){close();toggle.focus();}});
const zone='America/New_York',fmt=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',timeZoneName:'shortOffset'});
const clockFmt=new Intl.DateTimeFormat('en-US',{timeZone:zone,hour:'numeric',minute:'2-digit',timeZoneName:'short'});
const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v));
const rad=Math.PI/180;
function solar(date){const p=Object.fromEntries(fmt.formatToParts(date).map(x=>[x.type,x.value]));const y=+p.year,m=+p.month,d=+p.day,t=+p.hour+(+p.minute)/60+(+p.second)/3600;const day=(Date.UTC(y,m-1,d)-Date.UTC(y,0,0))/86400000;const days=(Date.UTC(y+1,0,1)-Date.UTC(y,0,1))/86400000;const g=2*Math.PI/days*(day-1);const eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));const dec=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);const off=/GMT([+-])(\d+)(?::(\d+))?/.exec(p.timeZoneName);const tz=off?(off[1]==='-'?-1:1)*(+off[2]+(+(off[3]||0))/60):-5;const lat=33.749*rad,lon=-84.388;const angle=Math.acos(clamp((Math.cos(90.833*rad)-Math.sin(lat)*Math.sin(dec))/(Math.cos(lat)*Math.cos(dec)),-1,1))/rad;const noon=(720-4*lon-eq+tz*60)/60;return {t,rise:noon-angle/15,set:noon+angle/15};}
const palettes={
night:['#151329','#30254c','#191628','#b398ec'],
dawn:['#8a749a','#e6a5aa','#f5cfb5','#ffd2a5'],
day:['#5997cc','#a7cfe9','#dfedf7','#f8e4ad'],
dusk:['#4b4c78','#bc7da8','#edaf8a','#ffc08b']};
function rgb(h){return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16));}
function blend(a,b,t){return a.map((h,i)=>'rgb('+rgb(h).map((v,j)=>Math.round(v+(rgb(b[i])[j]-v)*t)).join(',')+')');}
function timeLabel(t){const mins=Math.round(t*60),h=Math.floor(mins/60);return (h%12||12)+':'+String(mins%60).padStart(2,'0')+(h<12?' AM':' PM');}
function moonPhase(date){const cycle=29.530588853;return (((date.getTime()-Date.UTC(2000,0,6,18,14))/86400000%cycle)+cycle)%cycle/cycle;}
function update(){
 const date=new Date(),{t:live,rise,set}=solar(date),mid=(rise+set)/2;
 const t=override==='auto'?live:({dawn:rise,day:mid,dusk:set,night:23.7}[override]);
 const stops=[[0,'night'],[rise-.85,'night'],[rise,'dawn'],[rise+1.6,'day'],[set-1.6,'day'],[set,'dusk'],[set+.85,'night'],[24,'night']];
 let i=0;while(i<stops.length-2&&t>stops[i+1][0])i++;const a=stops[i],b=stops[i+1],f=clamp((t-a[0])/(b[0]-a[0]));const colors=blend(palettes[a[1]],palettes[b[1]],f);
 ['--lv-top','--lv-mid','--lv-bottom','--lv-glow'].forEach((n,j)=>root.style.setProperty(n,colors[j]));
 const night=clamp(Math.max((rise+.25-t)/1.1,(t-set+.25)/1.1)),isDark=night>.55;
 root.dataset.lvNight=String(night>.65);
 root.style.setProperty('--lv-stars',String(night));root.style.setProperty('--lv-clouds',String(1-night));
 root.style.setProperty('--lv-ink',isDark?'#fff9ee':'#201831');root.style.setProperty('--lv-muted',isDark?'#e4d8f3':'#261c37');root.style.setProperty('--lv-border',isDark?'#ffffff66':'#20183166');root.style.setProperty('--lv-dock',isDark?'rgba(25,22,40,.91)':'rgba(255,249,238,.91)');
 const p=clamp((t-rise)/(set-rise));sun.style.setProperty('--x',(10+80*p)+'%');sun.style.setProperty('--y',(43-32*Math.sin(Math.PI*p))+'%');sun.style.opacity=String((1-night)*.9);
 const np=clamp(((t-set+24)%24)/((rise+24-set)));moon.style.setProperty('--x',(12+76*np)+'%');moon.style.setProperty('--y',(39-28*Math.sin(Math.PI*np))+'%');moon.style.opacity=String(night*.9);
 const phase=moonPhase(date),c=Math.cos(phase*2*Math.PI),wax=phase<.5,rx=Math.max(.01,45*Math.abs(c));const outer=wax?1:0,inner=c>=0?1-outer:outer;
 moon.querySelector('path').setAttribute('d','M50 5 A45 45 0 0 '+outer+' 50 95 A'+rx+' 45 0 0 '+inner+' 50 5 Z');
 const label=night>.55?'Midnight Magic':t<rise+1.6?'Peachy Sunrise':t>set-1.6?'Southern Sunset':'Cosmic Daydream';
 control.querySelector('.lv-sky-icon').textContent=night>.55?'☾':'☀';
 menu.querySelector('.lv-clock').textContent=clockFmt.format(date)+' · '+(override==='auto'?label:'Preview: '+options.find(x=>x[0]===override)[1]);
 menu.querySelector('.lv-solar').textContent='Atlanta · Sunrise '+timeLabel(rise)+' · Sunset '+timeLabel(set)+' (approx.)';
 choices.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.phase===override)));
}
update();setInterval(update,15000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)update();});
const home=document.createElement('div');home.className='lv-nav-home';nav.before(home);home.append(nav);
let docked=false,frame=0;
function dock(){
 frame=0;const threshold=8;const rect=home.getBoundingClientRect();const should=rect.top<=threshold;
 if(should!==docked){const focus=nav.contains(document.activeElement)?document.activeElement:null;
  if(should){home.style.height=home.offsetHeight+'px';nav.classList.add('lv-docked');document.body.append(nav);}
  else{home.append(nav);nav.classList.remove('lv-docked');home.style.height='';}
  docked=should;if(focus)focus.focus({preventScroll:true});
 }
 root.style.setProperty('--lv-height',(docked?nav.getBoundingClientRect().height:Math.max(nav.getBoundingClientRect().height,40))+'px');
}
function queue(){if(!frame)frame=requestAnimationFrame(dock);}
addEventListener('scroll',queue,{passive:true});addEventListener('resize',()=>{if(docked)home.style.height=(nav.getBoundingClientRect().height+10)+'px';queue();},{passive:true});addEventListener('pageshow',queue);queue();
})();