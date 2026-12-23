(()=> {
'use strict';
const hero=document.querySelector('.hero'), nav=hero?.querySelector('.hero-navigation .quick'), top=document.querySelector('header.top');
if(!hero||!nav||!top||document.getElementById('lv-sky-style'))return;
const style=document.createElement('style');style.id='lv-sky-style';style.textContent=`
@property --lv-top{syntax:"<color>";inherits:true;initial-value:#211a38}
@property --lv-mid{syntax:"<color>";inherits:true;initial-value:#362750}
@property --lv-bottom{syntax:"<color>";inherits:true;initial-value:#191628}
:root{--lv-top:#211a38;--lv-mid:#362750;--lv-bottom:#191628;--lv-glow:#b398ec;--lv-ink:#fff9ee;--lv-muted:#e4d8f3;--lv-stars:1;--lv-clouds:0;--lv-dock:#191628;--lv-border:rgba(255,255,255,.38);--lv-height:0px;transition:--lv-top 2s linear,--lv-mid 2s linear,--lv-bottom 2s linear}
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
.lv-orb{position:absolute;top:var(--y,18%);left:var(--x,78%);width:clamp(50px,8vw,112px);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;visibility:hidden;opacity:0;transition:none;pointer-events:none}
.lv-sky.lv-positioned .lv-orb{visibility:visible}
.lv-sky.lv-settled .lv-orb{transition:opacity 2s linear}
.lv-sun{background:radial-gradient(circle at 35% 35%,#fff9dc,#ffdf90 72%,#ffbc76);box-shadow:0 0 28px 12px #ffe0a44d,0 0 90px 35px #ffd0a02c}
.lv-moon{filter:drop-shadow(0 0 16px #d9dcff80);overflow:visible}
.lv-moon svg{width:100%;height:100%;display:block;overflow:visible}
.lv-shoot{position:absolute;top:var(--sy,14%);left:var(--sx,18%);width:72px;height:1.5px;background:linear-gradient(90deg,transparent,#fffaf0d9);border-radius:5px;opacity:0;transform:rotate(var(--sa,28deg));pointer-events:none}
.lv-shoot.lv-go{animation:lv-shoot-once 1.25s cubic-bezier(.3,.1,.4,1) forwards}
@keyframes lv-shoot-once{0%{opacity:0;translate:0 0}14%{opacity:.8}100%{opacity:0;translate:var(--dx,150px) var(--dy,80px)}}
.lv-golden{position:absolute;inset:0;pointer-events:none;opacity:var(--lv-golden,0);transition:opacity 2s linear;background:radial-gradient(ellipse 70% 55% at var(--gx,70%) var(--gy,12%),#ffd38fb3,#ffa46f40 45%,transparent 75%),linear-gradient(to top,#ffb26b3d,transparent 55%)}
.lv-sun:after{content:'';position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 38% 38%,#ffe2ad,#ffa25e 70%,#ff7f5c);opacity:var(--lv-golden,0);transition:opacity 2s linear}
html[data-lv-night="false"] .lv-shoot{display:none}
.lv-nav-home{display:flow-root;width:100%}
.quick.lv-docked{position:fixed;z-index:110;top:max(7px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:9px;margin:0!important;padding:9px 12px;width:max-content;max-width:calc(100% - 16px);background:var(--lv-dock);border:1px solid var(--lv-border);border-radius:24px;box-shadow:0 5px 24px #0002;backdrop-filter:blur(15px);-webkit-backdrop-filter:blur(15px);color:var(--lv-ink);animation:lv-dock-in .2s ease-out}
.quick.lv-docked a{border:1px solid var(--lv-border);border-radius:99px;padding:10px 15px;font-size:12px;font-weight:700;line-height:1.25;white-space:nowrap;text-decoration:none;color:var(--lv-ink);transition:.2s}
.quick.lv-docked a:hover,.quick.lv-docked a:focus-visible{background:var(--lv-ink);color:var(--lv-dock)}
html.lv-living main [id]{scroll-margin-top:max(100px,calc(var(--lv-height) + 28px + env(safe-area-inset-top,0px)))}
@keyframes lv-dock-in{from{opacity:0;translate:0 -5px}to{opacity:1;translate:0 0}}
.lv-planets{position:absolute;inset:0;pointer-events:none;opacity:var(--lv-planets,.85);transition:opacity 2s}
.lv-system{position:absolute;left:var(--px);top:var(--py);width:clamp(74px,10vw,140px);aspect-ratio:120/84;transform:translate(-50%,-50%);animation:lv-planet-float var(--float,12s) ease-in-out infinite alternate;animation-delay:var(--delay,0s);filter:drop-shadow(0 0 6px #c3a5ff38)}
.lv-system svg{display:block;width:100%;height:100%;overflow:visible}
.lv-system:nth-child(1){--px:7%;--py:25%;--float:13s}
.lv-system:nth-child(2){--px:91%;--py:42%;--float:17s;--delay:-8s}
.lv-system:nth-child(3){--px:10%;--py:69%;--float:15s;--delay:-4s}
.lv-system:nth-child(4){--px:88%;--py:83%;--float:19s;--delay:-11s}
@keyframes lv-planet-float{from{translate:0 -3px}to{translate:0 5px}}
@media(max-width:760px){.lv-system{width:clamp(58px,17vw,88px)}.lv-system:nth-child(1){--px:7%;--py:18%}.lv-system:nth-child(2){--px:94%;--py:39%}.lv-system:nth-child(3){--px:7%;--py:58%}.lv-system:nth-child(4){--px:94%;--py:80%}}
@media(prefers-reduced-motion:reduce){.lv-system{animation:none}.lv-planets{transition:none}}
@media(max-width:760px){.quick.lv-docked{gap:5px;padding:7px 8px;border-radius:18px}.quick.lv-docked a{font-size:10px;padding:7px 9px}.lv-orb{width:60px}}
@media(max-width:350px){.quick.lv-docked a{font-size:9px;padding:7px 6px}}
@media(prefers-reduced-motion:reduce){html.lv-living *,html.lv-living *:before{--lv-motion:0}.lv-stars i,.lv-clouds i,.lv-shoot,.quick.lv-docked{animation:none!important}.lv-orb,:root{transition:none!important}.lv-shoot{display:none!important}}
/* Refined hero-only celestial layout. Preserve interactive greeting and other chapters. */
html.lv-living .hero{padding-top:176px}
@media(max-width:760px){html.lv-living .hero{padding-top:142px}}
html.lv-living .hero .visual > .spark,
html.lv-living .hero .visual > .twinkle,
html.lv-living .hero .visual > .confetti-dot{display:none!important}
html.lv-living .hero .visual{--sticker-lane:clamp(28px,5vw,48px)}
.lv-orb{width:clamp(38px,5.2vw,76px);top:var(--y,0px);left:var(--x,0px)}
.lv-sun{box-shadow:0 0 15px 5px #ffe0a44d,0 0 42px 13px #ffd0a02c}
.lv-moon{filter:drop-shadow(0 0 4px #e1e3ff40) drop-shadow(0 0 12px #c4c9ef22)}
.lv-system{width:clamp(68px,9vw,116px);filter:drop-shadow(0 0 4px #c3a5ff30)}
.lv-system:nth-child(1){--px:9%;--py:calc(var(--lv-visual-y,180px) + 82px)}
.lv-system:nth-child(2){--px:91%;--py:calc(var(--lv-visual-y,180px) + 145px)}
.lv-system:nth-child(3){--px:15%;--py:calc(var(--lv-visual-y,180px) + var(--lv-visual-h,400px)*.66)}
.lv-system:nth-child(4){--px:88%;--py:calc(var(--lv-visual-y,180px) + var(--lv-visual-h,400px)*.67)}
@media(max-width:760px){
 .lv-orb{width:35px}
 .lv-system{width:clamp(52px,17vw,76px)}
 .lv-system:nth-child(1){--px:12%;--py:calc(var(--lv-visual-y,180px) + 56px)}
 .lv-system:nth-child(2){--px:88%;--py:calc(var(--lv-visual-y,180px) + var(--lv-visual-h,400px)*.44)}
 .lv-system:nth-child(3),.lv-system:nth-child(4){display:none}
}
`.replace(/\\x60/g,'\x60');
document.head.append(style);
const root=document.documentElement;root.classList.add('lv-living');
const themeColor=document.querySelector('meta[name="theme-color"]');
let skyChrome='#211a38',lastChrome='';
function syncChrome(){
 const universe=document.querySelector('dialog.lv-rainbow-reward[open]');
 const footer=document.querySelector('.footer');
 const footerVisible=footer&&footer.getBoundingClientRect().top<innerHeight;
 const inHero=hero.getBoundingClientRect().bottom>0;
 const color=universe?'#100b21':footerVisible||!inHero?'#1c182f':skyChrome;
 if(lastChrome!==color){root.style.backgroundColor=color;lastChrome=color;}
 if(themeColor&&themeColor.content!==color)themeColor.content=color;
}
addEventListener('lv:universe-chrome',syncChrome);
let chromeFrame=0;
function queueChrome(){if(!chromeFrame)chromeFrame=requestAnimationFrame(()=>{chromeFrame=0;syncChrome()})}
addEventListener('scroll',queueChrome,{passive:true});
addEventListener('resize',queueChrome,{passive:true});
addEventListener('pageshow',queueChrome);
const sky=document.createElement('div');sky.className='lv-sky';sky.setAttribute('aria-hidden','true');
sky.innerHTML='<div class="lv-stars"></div><div class="lv-golden"></div><div class="lv-clouds"><i></i><i></i><i></i></div><div class="lv-orb lv-sun"></div><div class="lv-orb lv-moon"><svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="lv-lunar-surface" cx="34%" cy="28%" r="76%"><stop stop-color="#f1eee5"/><stop offset=".55" stop-color="#c6c4be"/><stop offset=".86" stop-color="#a09fa3"/><stop offset="1" stop-color="#73747c"/></radialGradient><radialGradient id="lv-lunar-dark" cx="38%" cy="32%" r="75%"><stop stop-color="#555465"/><stop offset="1" stop-color="#282738"/></radialGradient><radialGradient id="lv-lunar-crater" cx="38%" cy="28%" r="75%"><stop stop-color="#77777d"/><stop offset=".66" stop-color="#9a9998"/><stop offset=".87" stop-color="#d7d4ca"/><stop offset="1" stop-color="#a4a3a2"/></radialGradient><clipPath id="lv-lunar-disc"><circle cx="50" cy="50" r="45"/></clipPath><clipPath id="lv-lunar-phase"><path id="lv-moon-lit"/></clipPath><filter id="lv-lunar-grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".18" numOctaves="4" seed="17" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><g id="lv-lunar-detail" clip-path="url(#lv-lunar-disc)"><g fill="#777980" opacity=".63"><path d="M16 27Q22 17 32 20L43 26 47 36 39 45 28 43 21 37Z"/><path d="M44 15Q55 12 64 21L68 29 62 39 53 40 45 30Z"/><path d="M49 43L60 37 73 41 81 52 76 63 65 65 58 58 47 56Z"/><path d="M23 48Q34 42 41 51L40 63 30 68 19 59Z"/><path d="M65 69L74 64 84 71 77 82 65 83 59 76Z"/></g><g fill="url(#lv-lunar-crater)" opacity=".82"><circle cx="39" cy="72" r="7.4"/><circle cx="74" cy="29" r="5.8"/><circle cx="25" cy="32" r="3.1"/><circle cx="56" cy="65" r="4.6"/><circle cx="24" cy="76" r="4.3"/><circle cx="82" cy="57" r="3.1"/><circle cx="54" cy="19" r="2.2"/><circle cx="46" cy="84" r="2.5"/><circle cx="64" cy="49" r="2.8"/><circle cx="31" cy="55" r="2.1"/><circle cx="16" cy="47" r="2.6"/><circle cx="62" cy="85" r="2"/><circle cx="86" cy="43" r="2.2"/><circle cx="48" cy="34" r="2.1"/></g><g stroke="#e1ded4" stroke-width=".65" opacity=".32" fill="none"><path d="M39 72L22 88M39 72L53 94M39 72L65 76M39 72L29 49M39 72L12 66M39 72L63 54"/></g><rect x="5" y="5" width="90" height="90" filter="url(#lv-lunar-grain)" opacity=".20" style="mix-blend-mode:multiply"/></g></defs><circle cx="50" cy="50" r="45" fill="url(#lv-lunar-dark)" opacity=".83"/><use href="#lv-lunar-detail" opacity=".13"/><g clip-path="url(#lv-lunar-phase)"><circle cx="50" cy="50" r="45" fill="url(#lv-lunar-surface)"/><use href="#lv-lunar-detail"/></g></svg></div><i class="lv-shoot"></i><i class="lv-shoot"></i>';
hero.prepend(sky);
const stars=sky.querySelector('.lv-stars');for(let i=0;i<55;i++){const star=document.createElement('i');star.style.cssText='left:'+((i*79+11)%99)+'%;top:'+((i*43+7)%87)+'%;--s:'+(i%9===0?3:1.5)+'px;--d:'+(3+i%5)+'s;--delay:-'+(i%7)+'s';stars.append(star);}
const sun=sky.querySelector('.lv-sun'),moon=sky.querySelector('.lv-moon');
const visual=hero.querySelector('.hero-grid .visual');
function skyLayout(){
 const box=hero.getBoundingClientRect(),v=visual?.getBoundingClientRect(),w=sky.clientWidth,h=sky.clientHeight;
 if(!w||!h)return null;
 if(v){sky.style.setProperty('--lv-visual-y',(v.top-box.top)+'px');sky.style.setProperty('--lv-visual-h',v.height+'px');}
 const mobile=w<=760;
 // Fit the arc into the top sky rather than moving across the portrait or navigation.
 const radius=sun.getBoundingClientRect().width/2;
 // Larger matching celestial bodies may pass behind artwork, but their own discs
 // remain within the sky's lateral edges, including landscape and narrow phones.
 const margin=Math.min(w*.46,Math.max(radius+8,mobile?Math.max(38,w*.16):Math.max(80,w*.13)));
 const headerBottom=Math.max(0,top.getBoundingClientRect().bottom-box.top);
 const greetingTop=(hero.querySelector('.greeting-stickers')?.getBoundingClientRect().top??(box.top+142))-box.top;
 const gridTop=hero.querySelector('.hero-grid').getBoundingClientRect().top-box.top;
 // A dedicated band between the header and greeting, including the entire orb radius.
 const apex=Math.max(radius+10,headerBottom+radius+7);
 const edge=Math.max(apex,Math.min(apex+(mobile?17:23),Math.min(greetingTop,gridTop)-radius-8));
 return {w,margin,edge,apex};
}
function placeOrb(el,p,layout){
 if(!layout)return;
 const {w,margin,edge,apex}=layout;
 el.style.setProperty('--x',(margin+(w-2*margin)*p)+'px');
 el.style.setProperty('--y',(edge-(edge-apex)*Math.sin(Math.PI*p))+'px');
}
const planets=document.createElement('div');planets.className='lv-planets';
const systems=[
 {colors:['#ffd3a1','#f08a9b','#a74c8c'],ring:true,moons:[{r:3.6,rx:42,ry:20,d:11,c:'#fff1c5'},{r:2.4,rx:53,ry:30,d:19,c:'#cfbaff'}]},
 {colors:['#b8f3ed','#59b8c9','#3b609c'],ring:false,moons:[{r:3.2,rx:39,ry:18,d:13,c:'#fff2df'},{r:2.5,rx:51,ry:28,d:21,c:'#c7defc'}]},
 {colors:['#e0c8ff','#a889e3','#654ba2'],ring:true,moons:[{r:3.8,rx:45,ry:23,d:16,c:'#fff4e5'}]},
 {colors:['#ffdfa0','#ed9b58','#a95c69'],ring:false,moons:[{r:3,rx:38,ry:17,d:12,c:'#dbe9ff'},{r:2.3,rx:52,ry:28,d:23,c:'#fce0ad'}]}
];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
systems.forEach((p,i)=>{
 const id='lv-planet-'+i,el=document.createElement('div');el.className='lv-system';
 const path=m=>'M'+(60-m.rx)+' 42 A'+m.rx+' '+m.ry+' 0 1 1 '+(60+m.rx)+' 42 A'+m.rx+' '+m.ry+' 0 1 1 '+(60-m.rx)+' 42 Z';
 const tracks=p.moons.map(m=>'<path d="'+path(m)+'" fill="none" stroke="#e6dcff" stroke-opacity=".24" stroke-width=".65"/>').join('');
 const moons=p.moons.map((m,j)=>'<circle r="'+m.r+'" fill="'+m.c+'" stroke="#fff" stroke-opacity=".5" stroke-width=".5"><animateMotion path="'+path(m)+'" dur="'+m.d+'s" begin="-'+(2+i*2+j*4)+'s" repeatCount="indefinite"/></circle>').join('');
 const ring=p.ring?'<ellipse cx="60" cy="42" rx="29" ry="8" transform="rotate(-23 60 42)" fill="none" stroke="'+p.colors[0]+'" stroke-width="2" opacity=".8"/>':'';
 el.innerHTML='<svg viewBox="0 0 120 84" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="'+id+'" cx="30%" cy="25%" r="80%"><stop stop-color="'+p.colors[0]+'"/><stop offset=".55" stop-color="'+p.colors[1]+'"/><stop offset="1" stop-color="'+p.colors[2]+'"/></radialGradient><clipPath id="'+id+'-clip"><circle cx="60" cy="42" r="17"/></clipPath></defs>'+tracks+'<circle cx="60" cy="42" r="17" fill="url(#'+id+')" stroke="'+p.colors[0]+'" stroke-opacity=".55" stroke-width=".75"/><g clip-path="url(#'+id+'-clip)" fill="none" stroke="'+p.colors[0]+'" stroke-opacity=".32" stroke-width="2"><path d="M42 37 Q57 46 78 34"/><path d="M42 46 Q57 54 78 42"/></g>'+ring+moons+'</svg>';
 planets.append(el);
});
sky.append(planets);
function planetMotion(){planets.querySelectorAll('svg').forEach(svg=>{if(motion.matches){svg.setCurrentTime?.(0);svg.pauseAnimations?.();}else{svg.unpauseAnimations?.();}});}
motion.addEventListener?.('change',planetMotion);planetMotion();
const zone='America/New_York',fmt=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',timeZoneName:'shortOffset'});
const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v));
const rad=Math.PI/180;
function solar(date){const p=Object.fromEntries(fmt.formatToParts(date).map(x=>[x.type,x.value]));const y=+p.year,m=+p.month,d=+p.day,t=+p.hour+(+p.minute)/60+(+p.second)/3600;const day=(Date.UTC(y,m-1,d)-Date.UTC(y,0,0))/86400000;const days=(Date.UTC(y+1,0,1)-Date.UTC(y,0,1))/86400000;const g=2*Math.PI/days*(day-1);const eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));const dec=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);const off=/GMT([+-])(\d+)(?::(\d+))?/.exec(p.timeZoneName);const tz=off?(off[1]==='-'?-1:1)*(+off[2]+(+(off[3]||0))/60):-5;const lat=33.749*rad,lon=-84.388;const angle=Math.acos(clamp((Math.cos(90.833*rad)-Math.sin(lat)*Math.sin(dec))/(Math.cos(lat)*Math.cos(dec)),-1,1))/rad;const noon=(720-4*lon-eq+tz*60)/60;return {t,rise:noon-angle/15,set:noon+angle/15};}
const palettes={
night:['#151329','#30254c','#191628','#b398ec'],
dawn:['#8a749a','#e6a5aa','#f5cfb5','#ffd2a5'],
day:['#5997cc','#a7cfe9','#dfedf7','#f8e4ad'],
dusk:['#4b4c78','#bc7da8','#edaf8a','#ffc08b'],
golden:['#7d7fb4','#f2b08a','#ffd9a3','#ffc77e']};
function rgb(h){return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16));}
function blend(a,b,t){return a.map((h,i)=>'rgb('+rgb(h).map((v,j)=>Math.round(v+(rgb(b[i])[j]-v)*t)).join(',')+')');}
function moonPhase(date){const cycle=29.530588853;return (((date.getTime()-Date.UTC(2000,0,6,18,14))/86400000%cycle)+cycle)%cycle/cycle;}
function update(){
 const date=window.LVClock?window.LVClock.now():new Date(),{t,rise,set}=solar(date);
 // Golden hour: warm light just after sunrise and in the hour before sunset (Atlanta, Eastern Time).
 const stops=[[0,'night'],[rise-.85,'night'],[rise,'dawn'],[rise+.45,'golden'],[rise+1.6,'day'],[set-1.6,'day'],[set-.55,'golden'],[set,'dusk'],[set+.85,'night'],[24,'night']];
 let i=0;while(i<stops.length-2&&t>stops[i+1][0])i++;const a=stops[i],b=stops[i+1],f=clamp((t-a[0])/(b[0]-a[0]));const colors=blend(palettes[a[1]],palettes[b[1]],f);
 ['--lv-top','--lv-mid','--lv-bottom','--lv-glow'].forEach((n,j)=>root.style.setProperty(n,colors[j]));
 skyChrome=colors[0];syncChrome();
 const night=clamp(Math.max((rise+.25-t)/1.1,(t-set+.25)/1.1)),isDark=night>.55;
 const bump=(c,w)=>{const d=Math.abs(t-c)/w;return d>=1?0:.5+.5*Math.cos(Math.PI*d)};
 const golden=Math.max(bump(rise+.45,1),bump(set-.55,1.05));
 root.style.setProperty('--lv-golden',golden.toFixed(3));
 root.dataset.lvPhase=t<rise-.4||t>set+.4?'night':t<rise+.15?'dawn':golden>.5?'golden':t>set-.15?'dusk':'day';
 root.dataset.lvNight=String(night>.65);
 root.style.setProperty('--lv-stars',String(night));root.style.setProperty('--lv-clouds',String(1-night));root.style.setProperty('--lv-planets',String(.28+.62*night));
 root.style.setProperty('--lv-ink',isDark?'#fff9ee':'#201831');root.style.setProperty('--lv-muted',isDark?'#e4d8f3':'#261c37');root.style.setProperty('--lv-border',isDark?'#ffffff66':'#20183166');root.style.setProperty('--lv-dock',isDark?'#191628':'#fff9ee');
 const layout=skyLayout(),p=clamp((t-rise)/(set-rise)),np=clamp(((t-set+24)%24)/(rise+24-set));
 placeOrb(sun,p,layout);placeOrb(moon,np,layout);
 if(layout){sky.style.setProperty('--gx',sun.style.getPropertyValue('--x'));sky.style.setProperty('--gy',sun.style.getPropertyValue('--y'));}
 sun.style.opacity=String((1-night)*.9);moon.style.opacity=String(night*.98);
 const phase=moonPhase(date),c=Math.cos(phase*2*Math.PI),wax=phase<.5,rx=Math.max(.01,45*Math.abs(c));const outer=wax?1:0,inner=c>=0?1-outer:outer;
 moon.querySelector('#lv-moon-lit').setAttribute('d','M50 5 A45 45 0 0 '+outer+' 50 95 A'+rx+' 45 0 0 '+inner+' 50 5 Z');
 if(layout&&!sky.classList.contains('lv-positioned')){
  // Reveal only after coordinates, opacity and lunar phase have been initialized.
  sky.classList.add('lv-positioned');
  requestAnimationFrame(()=>requestAnimationFrame(()=>sky.classList.add('lv-settled')));
 }

}
// Rare, subtle shooting stars: one at a time, only at night, never with reduced motion.
const shooters=[...sky.querySelectorAll('.lv-shoot')];
function shootingStar(force){const el=shooters.find(x=>!x.classList.contains('lv-go'));if(!el||motion.matches||(!force&&(document.hidden||root.dataset.lvNight!=='true')))return false;
 const a=18+Math.random()*22,dist=130+Math.random()*90;el.style.setProperty('--sx',(8+Math.random()*62)+'%');el.style.setProperty('--sy',(6+Math.random()*30)+'%');el.style.setProperty('--sa',a+'deg');el.style.setProperty('--dx',(Math.cos(a*rad)*dist).toFixed(1)+'px');el.style.setProperty('--dy',(Math.sin(a*rad)*dist).toFixed(1)+'px');
 el.classList.add('lv-go');el.addEventListener('animationend',()=>el.classList.remove('lv-go'),{once:true});return true}
(function schedule(){setTimeout(()=>{shootingStar(false);schedule()},38000+Math.random()*70000)})();
window.LVSky={solar,update,shootingStar};addEventListener('lv:clock',update);
update();if('ResizeObserver' in window){const skyResize=new ResizeObserver(update);skyResize.observe(hero);}else{addEventListener('resize',update,{passive:true});}setInterval(update,15000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)update();});
const home=document.createElement('div');home.className='lv-nav-home';nav.before(home);home.append(nav);
let docked=false,frame=0,lastY=Math.max(0,window.scrollY),navHidden=false,lastHeight=0;
const mobileDock=matchMedia('(max-width:760px)');
function showDock(){if(navHidden){navHidden=false;nav.classList.remove('lv-scroll-away')}}
nav.addEventListener('focusin',showDock);
nav.addEventListener('click',showDock);
function dock(){
 frame=0;const threshold=8;const rect=home.getBoundingClientRect();const should=rect.top<=threshold;
 if(should!==docked){const focus=nav.contains(document.activeElement)?document.activeElement:null;
  if(should){home.style.height=home.offsetHeight+'px';nav.classList.add('lv-docked');document.body.append(nav);}
  else{home.append(nav);nav.classList.remove('lv-docked');home.style.height='';}
  docked=should;if(focus)focus.focus({preventScroll:true});
 }
 const height=Math.max(40,nav.getBoundingClientRect().height);if(Math.abs(height-lastHeight)>.5){lastHeight=height;root.style.setProperty('--lv-height',height+'px')}
 const y=Math.max(0,Math.min(window.scrollY,document.documentElement.scrollHeight-innerHeight)),delta=y-lastY;
 if(!docked||!mobileDock.matches||y<100||nav.contains(document.activeElement)){showDock();lastY=y;}
 else if(Math.abs(delta)>18){const hidden=delta>0;if(hidden!==navHidden){navHidden=hidden;nav.classList.toggle('lv-scroll-away',navHidden)}lastY=y;}
}
function queue(){if(!frame)frame=requestAnimationFrame(dock);}
addEventListener('scroll',queue,{passive:true});addEventListener('resize',()=>{if(docked)home.style.height=(nav.getBoundingClientRect().height+10)+'px';queue();},{passive:true});addEventListener('pageshow',queue);
dock();
requestAnimationFrame(()=>requestAnimationFrame(()=>{
 root.dataset.lvSkyReady='true';dispatchEvent(new Event('lv:boot-state'));
}));
})();