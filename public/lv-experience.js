/* The Lukeverse — public experience layer:
   editable content (memories, personal facts, Spotify), the June 19 birthday celebration and the secret stars. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clock=()=>window.LVClock?window.LVClock.now():new Date();
const eastern=d=>window.LVClock?window.LVClock.eastern(d):{month:d.getMonth()+1,day:d.getDate()};
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
const formatDate=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'')?new Date(v+'T12:00:00Z').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'}):'';

/* ---------------- Editable content ---------------- */
let content={memories:[],facts:null,spotify:null};

function applyFacts(f){
  const base=window.LV_FACTS_DEFAULT;if(!base)return;
  const ok=f&&Array.isArray(f.favorites)&&f.favorites.length&&Array.isArray(f.moods)&&f.moods.length&&Array.isArray(f.traits)&&f.traits.length===3&&Array.isArray(f.creative)&&f.creative.length===3;
  const next=ok?f:base;
  if(JSON.stringify(next)===JSON.stringify(window.LV_FACTS||base))return;
  window.LV_FACTS=next;
  document.querySelectorAll('[data-trait]').forEach((b,i)=>{b.dataset.trait=next.traits[i]});
  document.querySelectorAll('[data-paint]').forEach((b,i)=>{b.dataset.paint=next.creative[i]});
  dispatchEvent(new CustomEvent('lv:facts'));
}

const tilts=[-2.6,1.8,-1.2,2.7,-2,1.3],tapes=['#ffe6a0c4','#ffc9dcc4','#c9e9ffc4','#d8f5c7c4'];
let viewer,viewIndex=0;
let localMemories=null,localUrls=[],memoryCover;
const visibleMemories=()=>localMemories??content.memories;
function renderMemoryCover(){
  const visual=document.querySelector('#socials .visual');
  if(!visual?.querySelector('img.portrait.glam'))return;
  const first=visibleMemories()[0];
  if(!first){memoryCover?.remove();memoryCover=null;visual.classList.remove('lv-has-memory-cover');return}
  if(!memoryCover){
    memoryCover=el('button','lv-memory-cover');memoryCover.type='button';
    const img=el('img');img.decoding='async';
    memoryCover.append(img,el('span','lv-memory-cover-label','Memories I’ve Made'));
    memoryCover.onclick=()=>showMemory(0);visual.append(memoryCover);
  }
  const img=memoryCover.querySelector('img');img.src=first.src;img.alt=memoryAlt(first);
  memoryCover.setAttribute('aria-label','Open featured memory: '+memoryAlt(first));
  visual.classList.add('lv-has-memory-cover');
}
function installLocalMemoryPreview(){
  if(!window.LV_PREVIEW)return;
  const box=$('lv-postcards');if(!box)return;
  const panel=el('div','lv-local-memory-preview');
  const label=el('label','','Preview your memory photos (this device only)');
  const input=el('input');input.type='file';input.accept='image/*';input.multiple=true;label.append(input);
  const clear=el('button','','Clear photo preview');clear.type='button';clear.disabled=true;
  const msg=el('p','','Choose your photos to try the scrapbook and cover. Nothing is uploaded or saved. The first selected photo becomes the cover.');msg.setAttribute('role','status');
  panel.append(label,clear,msg);box.before(panel);
  function release(){if(viewer?.open)viewer.close();localUrls.forEach(u=>URL.revokeObjectURL(u));localUrls=[]}
  clear.onclick=()=>{release();localMemories=null;input.value='';clear.disabled=true;resetMemories();renderMemories();renderMemoryCover();msg.textContent='Photo preview cleared. Saved memories are unchanged.'};
  input.onchange=()=>{
    const files=[...input.files].filter(f=>f.type.startsWith('image/')).slice(0,12);if(!files.length)return;
    release();localUrls=files.map(f=>URL.createObjectURL(f));
    localMemories=localUrls.map((src,i)=>({id:'local-'+i,src,caption:'',location:'',memoryDate:null}));
    clear.disabled=false;renderMemories();renderMemoryCover();
    msg.textContent=files.length+' photo'+(files.length===1?'':'s')+' selected for this preview only. No uploads or database changes.';
  };
  addEventListener('pagehide',e=>{if(!e.persisted)release()});
}
function memoryAlt(m){return m.caption||('Memory'+(m.location?' from '+m.location:'')+(m.memoryDate?', '+formatDate(m.memoryDate):''))}
function ensureViewer(){
  if(viewer)return viewer;
  viewer=el('dialog','lv-viewer');viewer.setAttribute('aria-label','Memory postcard');
  const top=el('div','lv-viewer-top'),count=el('span','lv-viewer-count'),close=el('button','','Close ×');close.type='button';close.onclick=()=>viewer.close();
  top.append(count,close);const img=el('img');const cap=el('p');const meta=el('small');
  const nav=el('div','lv-viewer-nav'),prev=el('button','','‹ Prev'),next=el('button','','Next ›');prev.type=next.type='button';
  prev.onclick=()=>showMemory(viewIndex-1);next.onclick=()=>showMemory(viewIndex+1);nav.append(prev,next);
  viewer.append(top,img,cap,meta,nav);document.body.append(viewer);
  viewer.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();showMemory(viewIndex-1)}if(e.key==='ArrowRight'){e.preventDefault();showMemory(viewIndex+1)}});
  viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
  viewer._parts={count,img,cap,meta,nav};return viewer;
}
function showMemory(i){
  const list=visibleMemories();if(!list.length)return;viewIndex=(i+list.length)%list.length;const m=list[viewIndex],v=ensureViewer(),p=v._parts;
  p.img.src=m.src;p.img.alt=memoryAlt(m);p.cap.textContent=m.caption||'';p.cap.hidden=!m.caption;
  p.meta.textContent=[m.location&&'📍 '+m.location,formatDate(m.memoryDate)].filter(Boolean).join(' · ');p.meta.hidden=!p.meta.textContent;
  p.count.textContent=list.length>1?(viewIndex+1)+' of '+list.length:'';p.nav.hidden=list.length<2;
  if(!v.open)v.showModal();
}
function renderMemories(){
  const box=$('lv-postcards');if(!box)return;
  const list=visibleMemories();
  if(!list.length)return; // keep the honest empty state from the HTML
  box.replaceChildren();
  list.forEach((m,i)=>{
    const card=el('figure','lv-postcard');card.style.setProperty('--tilt',tilts[i%tilts.length]+'deg');card.style.setProperty('--tape',(i%2?4:-3)+'deg');card.style.setProperty('--tapec',tapes[i%tapes.length]);
    const b=el('button','lv-postcard-photo');b.type='button';b.setAttribute('aria-label','Open memory: '+memoryAlt(m));
    const img=el('img');img.src=m.src;img.alt=memoryAlt(m);img.loading='lazy';img.decoding='async';if(m.width&&m.height){img.width=m.width;img.height=m.height}
    b.append(img);b.onclick=()=>showMemory(i);card.append(b);
    const fc=el('figcaption');if(m.caption)fc.append(el('span','lv-pc-caption',m.caption));
    if(m.location||m.memoryDate){const meta=el('span','lv-pc-meta');if(m.location)meta.append(el('span','','📍 '+m.location));if(m.memoryDate){const t=el('time','',formatDate(m.memoryDate));t.dateTime=m.memoryDate;meta.append(t)}fc.append(meta)}
    card.append(fc);box.append(card);
  });
}
function resetMemories(){const box=$('lv-postcards');if(!box||visibleMemories().length)return;if(!box.querySelector('.lv-postcard-empty')){box.replaceChildren();const d=el('div','lv-postcard-empty');d.append(el('strong','','The first postcards are still in the mail.'));const s=el('span','','Until they land, the latest moments live on ');const a=el('a','','Instagram');a.href='https://www.instagram.com/thelukealtman/';a.target='_blank';a.rel='noopener noreferrer';s.append(a,'.');d.append(s);box.append(d)}}

const SP_TYPES=['track','album','playlist','artist','episode','show'];
function spotifyFrame(sp){
  const f=el('iframe');f.src='https://open.spotify.com/embed/'+sp.type+'/'+encodeURIComponent(sp.id)+'?utm_source=generator&theme=0';
  f.height=sp.type==='track'||sp.type==='episode'?'152':'352';f.loading='lazy';
  f.title='Spotify '+sp.type+(sp.label?': '+sp.label:'');
  f.allow='clipboard-write; encrypted-media; fullscreen; picture-in-picture'; // no autoplay permission
  return f;
}
function renderSpotify(){
  const box=$('lv-spotify');if(!box)return;box.replaceChildren();
  const sp=content.spotify,valid=sp&&SP_TYPES.includes(sp.type)&&/^[A-Za-z0-9]{22}$/.test(sp.id||'');
  if(!valid){
    if(window.LV_PREVIEW){box.hidden=false;box.append(el('div','lv-spotify-kicker','On repeat'),el('div','lv-spotify-placeholder','Preview only: no Spotify link is set yet. Add one in Journal admin → Spotify and the player appears here. It never autoplays.'))}
    else box.hidden=true;
    return;
  }
  box.hidden=false;box.append(el('div','lv-spotify-kicker',sp.label||'On repeat'),spotifyFrame(sp));
}

async function loadContent(){
  try{
    const r=await fetch('/api/site-content',{headers:{Accept:'application/json'}});
    if(!r.ok)throw Error('HTTP '+r.status);
    const data=await r.json();
    content={memories:Array.isArray(data.memories)?data.memories:[],facts:data.facts||null,spotify:data.spotify||null};
  }catch(e){console.warn('Site content unavailable, showing defaults.',e.message)}
  applyFacts(content.facts);resetMemories();renderMemories();renderMemoryCover();renderSpotify();
  dispatchEvent(new CustomEvent('lv:content',{detail:content}));
}

/* ---------------- Birthday: June 19, Eastern Time ---------------- */
const COLORS=['#f4495f','#ff912b','#ffd43b','#29b76e','#377dff','#a259ed'];
let bdayOn=null;
function confetti(){
  if(reduced.matches)return;
  for(let i=0;i<70;i++){const c=el('i','lv-confetti');c.setAttribute('aria-hidden','true');
    c.style.cssText='--cx:'+(Math.random()*100)+'vw;--cc:'+COLORS[i%6]+';--cdx:'+(Math.random()*160-80)+'px;--cr:'+(Math.random()*720-360)+'deg;--cd:'+(2.4+Math.random()*2.2)+'s;animation-delay:'+(Math.random()*.9)+'s';
    document.body.append(c);setTimeout(()=>c.remove(),5600)}
}
function birthday(){
  const p=eastern(clock()),on=p.month===6&&p.day===19;
  if(on===bdayOn)return;bdayOn=on;
  const hero=document.querySelector('.hero');if(!hero)return;
  root.classList.toggle('lv-birthday',on);
  hero.querySelectorAll('.lv-bday,.lv-balloons').forEach(x=>x.remove());
  if(!on)return;
  const banner=el('div','lv-bday');banner.setAttribute('role','status');
  const cake=el('span','','🎂');cake.setAttribute('aria-hidden','true');
  banner.append(cake,el('span','','Today’s my birthday! '),el('b','','Thanks for celebrating with me.'));
  const balloons=el('div','lv-balloons');balloons.setAttribute('aria-hidden','true');
  [[6,'#f4495f',15,0,62],[18,'#ffd43b',19,-6,38],[80,'#377dff',17,-3,30],[91,'#a259ed',21,-10,58],[70,'#29b76e',18,-13,74]].forEach(([x,c,d,delay,y])=>{
    const b=el('i','lv-balloon');b.style.cssText='--bx:'+x+'%;--bc:'+c+';--bd:'+d+'s;--bdelay:'+delay+'s;--by:'+y+'%;--bw:'+(30+(x%4)*4)+'px';balloons.append(b)});
  hero.prepend(balloons);hero.append(banner);
  let seen=false;try{seen=sessionStorage.getItem('lv-bday-confetti')===String(eastern(clock()).year)}catch{}
  if(!seen||window.LVClock?.isOverridden()){confetti();try{sessionStorage.setItem('lv-bday-confetti',String(eastern(clock()).year))}catch{}}
}

/* ---------------- Secret stars → rainbow ---------------- */
const STAR='<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M10 0l2.3 7.7L20 10l-7.7 2.3L10 20l-2.3-7.7L0 10l7.7-2.3Z"/></svg>';
// Positions sit in open sky, away from the greeting, buttons, portrait and navigation.
const SPOTS={desktop:[[87,14,15,5.5,0],[4.5,47,13,6.5,-2],[57,22,12,4.8,-3.4]],mobile:[[91,10,13,5.5,0],[5,43,12,6.5,-2],[93,61,12,4.8,-3.4]]};
const found=new Set();let rewarding=false;
function rainbow(){
  if(rewarding)return;rewarding=true;
  const wrap=el('div','lv-rainbow-reward');wrap.setAttribute('aria-hidden','true');
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 1000 520');
  COLORS.forEach((c,i)=>{const r=480-i*17,path=document.createElementNS(ns,'path');path.setAttribute('d','M'+(500-r)+' 520 A'+r+' '+r+' 0 0 1 '+(500+r)+' 520');path.setAttribute('pathLength','1');path.setAttribute('stroke',c);path.style.setProperty('--d',(i*.12)+'s');svg.append(path)});
  wrap.append(svg,el('div','lv-rainbow-msg','✦ You found the magic. ✦'));document.body.append(wrap);
  const live=$('lv-magic-live');if(live)live.textContent='You found the magic. A rainbow appears across the sky.';
  requestAnimationFrame(()=>requestAnimationFrame(()=>wrap.classList.add('lv-show')));
  setTimeout(()=>{wrap.classList.remove('lv-show');setTimeout(()=>{wrap.remove();rewarding=false;if(live)live.textContent=''},reduced.matches?0:700)},6500);
}
function sparkle(btn){if(reduced.matches)return;for(let i=0;i<6;i++){const s=el('i','lv-magic-spark'),a=i/6*Math.PI*2;s.style.setProperty('--sx',Math.cos(a)*22+'px');s.style.setProperty('--sy',Math.sin(a)*22+'px');btn.append(s);setTimeout(()=>s.remove(),700)}}
function magicStars(){
  const hero=document.querySelector('.hero');if(!hero||hero.querySelector('.lv-magic-layer'))return;
  const layer=el('div','lv-magic-layer');const live=el('span','peach-sr');live.id='lv-magic-live';live.setAttribute('aria-live','polite');
  const mq=matchMedia('(max-width: 700px)');
  const stars=[0,1,2].map(i=>{const b=el('button','lv-magic-star');b.type='button';b.setAttribute('aria-label','A little star');b.innerHTML=STAR;
    b.onclick=()=>{b.classList.remove('lv-touched');void b.offsetWidth;b.classList.add('lv-touched');sparkle(b);found.add(i);if(found.size===3){found.clear();rainbow()}};
    layer.append(b);return b});
  const place=()=>{(mq.matches?SPOTS.mobile:SPOTS.desktop).forEach(([x,y,size,dur,delay],i)=>{const s=stars[i].style;s.setProperty('--mx',x+'%');s.setProperty('--my',y+'%');s.setProperty('--ms',size+'px');s.setProperty('--md',dur+'s');s.setProperty('--mdelay',delay+'s')})};
  place();mq.addEventListener?.('change',place);
  hero.append(layer,live);
}

/* ---------------- Boot ---------------- */
magicStars();birthday();installLocalMemoryPreview();loadContent();
setInterval(birthday,60000);addEventListener('lv:clock',birthday);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)birthday()});
window.LVExperience={reloadContent:loadContent,get content(){return content},rainbow,spotifyFrame};
})();
