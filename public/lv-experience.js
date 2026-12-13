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
const postcardSample = window.LV_PREVIEW && new URLSearchParams(location.search).has('postcard-sample');
const sampleArt = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 570"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#391d54"/><stop offset=".57" stop-color="#ce6b81"/><stop offset="1" stop-color="#ffc278"/></linearGradient></defs><path fill="url(#s)" d="M0 0h900v570H0z"/><circle cx="650" cy="250" r="92" fill="#ffd29c"/><path d="M0 330Q150 260 300 356T600 340T900 322V570H0" fill="#783957"/><path d="M0 420h60v-71h40v40h41v-81h65v117h36v-82h41v-90h53v135h39v-94h50v-75h51v-62h8v62h25v166h37v-104h61v58h42v-96h65v136h47v-60h70v80h70v150H0" fill="#392342"/><path d="M0 476Q220 388 390 494T900 447V570H0" fill="#251a35"/><path d="M50 465l57-93 58 74m607 22 52-92 55 65" fill="#2f243e"/></svg>';
const sampleMemory={src:'data:image/svg+xml,'+encodeURIComponent(sampleArt),width:900,height:570,location:'Atlanta, Georgia',caption:'Dear future me,\n\nRemember this little bit of Atlanta golden hour? The whole city went peach. Wish you were here.\n\n♡ Luke'};
const visibleMemories=()=>postcardSample?[sampleMemory]:content.memories;

function layoutInstagram(){
  const section=$('socials'),copy=section?.querySelector('.inner > .copy');
  const cta=copy?.querySelector('.cta'),handle=copy?.querySelector('.handle'),facts=copy?.querySelector('.play-panel');
  if(!cta||!handle||!facts)return;
  const actions=el('div','lv-ig-actions');
  actions.append(cta,handle);section.append(actions,facts);
}

function memoryAlt(m){return m.caption||('Memory'+(m.location?' from '+m.location:'')+(m.memoryDate?', '+formatDate(m.memoryDate):''))}
let postcardMotion;
function watchPostcards(box){
  postcardMotion?.disconnect();
  if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  postcardMotion=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(isIntersecting)target.classList.add('lv-ink-arrived');
      target.classList.toggle('lv-ink-offscreen',!isIntersecting);
    }
  },{threshold:.12});
  for(const card of box.querySelectorAll('.lv-ink-postcard')){
    card.classList.add('lv-ink-watch');
    postcardMotion.observe(card);
  }
}
function renderMemories(){
  const box=$('lv-postcards');if(!box)return;
  const list=visibleMemories();if(!list.length)return;
  box.replaceChildren();
  box.classList.toggle('lv-sample-postcard',!!postcardSample);
  list.forEach(m=>{
    const card=el('figure','lv-postcard lv-real-postcard');
    const front=el('div','lv-pc-front'),back=el('div','lv-pc-back');
    back.hidden=true;
    const photo=el('div','lv-postcard-photo');
    const img=el('img');img.src=m.src;img.alt=memoryAlt(m);img.loading='lazy';img.decoding='async';if(m.width&&m.height){img.width=m.width;img.height=m.height}
    photo.append(img);const photoArt=el('div','lv-ink-photo-side');photoArt.append(photo);front.append(photoArt);
    const frontLabel=el('div','lv-pc-front-label');
    frontLabel.append(el('span','lv-pc-greetings',m.location?'Greetings from':'A postcard from'),el('strong','',m.location||'The Lukeverse'));
    photoArt.append(frontLabel);
    const body=el('div','lv-pc-letterbody'),message=el('div','lv-pc-message'),address=el('div','lv-pc-address');
    if(m.caption)message.append(el('p','',m.caption));
    else message.append(el('p','lv-pc-no-note','A moment worth keeping.'));
    const stampArea=el('div','lv-pc-stamp-area'),stamp=el('div','lv-pc-stamp');
    stamp.setAttribute('role','img');
    stamp.setAttribute('aria-label','19-cent Lukeverse stamp: a South Georgia peach in orbit, with Elmo’s paw and Skylar’s whiskers');
    stamp.innerHTML='<span class="lv-stamp-top">SOUTH GEORGIA</span><svg class="lv-stamp-art" viewBox="0 0 70 58" aria-hidden="true"><path fill="#271940" d="M0 0h70v58H0z"/><path d="M8 34C13 24 50 14 61 19s-4 16-25 23S3 44 8 34Z" fill="none" stroke="#efbb80" stroke-width="1.1"/><path d="M35 20c-7-8-18-4-19 6-2 12 11 23 18 22 6-1 22-10 21-21-1-11-14-14-20-7Z" fill="#ffab77"/><path d="M35 20c-4 3-5 11-4 18" fill="none" stroke="#c66a69" stroke-width="1.5" stroke-linecap="round"/><path d="M34 19c1-9 8-13 17-11-3 7-8 10-17 11Z" fill="#92c994"/><path d="M8 34c-5 10 7 15 28 8s36-18 25-23" fill="none" stroke="#ffdc9d" stroke-width="1.6"/><g fill="#fff0c6"><path d="M9 7v10m-5-5h10" stroke="#fff0c6"/><path d="M60 8v8m-4-4h8M56 47v6m-3-3h6" stroke="#fff0c6"/><path d="M12 45c-2 2-4 4-2 5s2-1 4-1 2 2 4 1-1-4-3-5c-1-1-2-1-3 0Z"/><circle cx="9" cy="43" r="1.1"/><circle cx="12" cy="41.5" r="1.1"/><circle cx="15" cy="41.5" r="1.1"/><circle cx="18" cy="43" r="1.1"/><path d="m61 35 5-2m-5 4 6 1m-10-3-5-2m5 4-6 1" stroke="#fff0c6" stroke-linecap="round"/><path d="m57 35 4 0-2 2Z"/></g></svg><span class="lv-stamp-bottom"><b>19¢</b> LUKEVERSE</span>';
    const postmark=el('div','lv-pc-postmark');postmark.setAttribute('aria-hidden','true');
    postmark.append(el('span','','ATLANTA, GA'),el('span','',m.memoryDate?formatDate(m.memoryDate):'JUN 19'),el('span','','★ AIR MAIL ★'));
    stampArea.append(stamp,postmark);address.append(stampArea);
    address.append(el('span','lv-pc-address-line','To: future me'));
    if(m.location)address.append(el('span','lv-pc-address-line',m.location));
    if(m.memoryDate)address.append(el('span','lv-pc-address-line',formatDate(m.memoryDate)));
    const noteFlip=el('div','lv-ink-flip-line');address.append(noteFlip);
    body.append(message,address);back.append(body);
    const flip=el('button','lv-pc-flip','tap to flip');flip.type='button';
    const photoFlip=el('div','lv-pc-foot');front.append(photoFlip);
    function showSide(photo,focus=false){
      front.hidden=!photo;back.hidden=photo;
      (photo?photoFlip:noteFlip).append(flip);
      flip.setAttribute('aria-label',photo?'Flip postcard to read the note':'Flip postcard to see the photo');
      card.classList.toggle('lv-show-photo',photo);
      if(focus)flip.focus({preventScroll:true});
    }
    const surfaces=el('div','lv-pc-surfaces');surfaces.append(front,back);
    let turning=false;
    card.addEventListener('click',async ()=>{
      if(turning)return;
      const toPhoto=front.hidden,keepFocus=document.activeElement===flip;
      if(matchMedia('(prefers-reduced-motion: reduce)').matches||typeof surfaces.animate!=='function'){
        showSide(toPhoto,keepFocus);return;
      }
      turning=true;
      const direction=toPhoto?1:-1,flat={transform:'rotateY(0deg)'};
      const onEdge={transform:'rotateY('+90*direction+'deg)'};
      const fromEdge={transform:'rotateY('+ -90*direction+'deg)'};
      try{
        await surfaces.animate([flat,onEdge],{duration:145,easing:'cubic-bezier(.45,.05,.8,.5)'}).finished;
        showSide(toPhoto,keepFocus);
        await surfaces.animate([fromEdge,{transform:'rotateY('+7*direction+'deg)',offset:.76},flat],{duration:230,easing:'cubic-bezier(.2,.65,.3,1)'}).finished;
      }catch{showSide(toPhoto,keepFocus)}
      finally{turning=false}
    });
    card.classList.add('lv-ink-postcard');
    if(m.id)card.dataset.memoryId=m.id;
    card.append(surfaces);
    if(postcardSample)card.append(el('figcaption','lv-ink-sample','Sample postcard'));
    showSide(true);box.append(card);
  });
  watchPostcards(box);
}
function resetMemories(){
  const box=$('lv-postcards');if(!box||visibleMemories().length)return;
  postcardMotion?.disconnect();
  const note=el('div','lv-postcard-empty');
  note.append(el('strong','','The first postcards are still in the mail.'),el('span','','More memories are on the way.'));
  box.replaceChildren(note);
}

let showedSharedMemory=false;
const shareableId=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(id);
function showLinkedMemory(){
  if(showedSharedMemory)return;
  const id=new URLSearchParams(location.search).get('memory');
  if(!shareableId(id))return;
  const card=[...document.querySelectorAll('#lv-postcards .lv-ink-postcard')].find(el=>el.dataset.memoryId===id);
  if(!card)return;
  showedSharedMemory=true;
  requestAnimationFrame(()=>{
    card.scrollIntoView({block:'start',behavior:'instant'});
    try{history.replaceState(history.state,'','/memory/'+encodeURIComponent(id)+'#memories')}catch{}
  });
}

const SP_TYPES=['track','album','playlist','artist','episode','show'];
function spotifyFrame(sp){
  const f=el('iframe');f.src='https://open.spotify.com/embed/'+sp.type+'/'+encodeURIComponent(sp.id)+'?utm_source=generator&theme=0';
  f.height=sp.type==='track'||sp.type==='episode'?'152':'352';f.loading='lazy';
  f.title='Spotify '+sp.type+(sp.label?': '+sp.label:'');
  f.allow='clipboard-write; encrypted-media; fullscreen; picture-in-picture';
  return f;
}
let renderedSpotify='';
function renderSpotify(){
  const box=$('lv-spotify');if(!box)return;
  const sp=content.spotify,valid=sp&&SP_TYPES.includes(sp.type)&&/^[A-Za-z0-9]{22}$/.test(sp.id||'');
  const key=valid?[sp.type,sp.id,sp.label].join(':'):'none';
  if(key===renderedSpotify)return;
  renderedSpotify=key;box.replaceChildren();
  if(!valid){
    if(window.LV_PREVIEW){box.hidden=false;box.append(el('div','lv-spotify-kicker','On repeat'),el('div','lv-spotify-placeholder','Add a Spotify link in Journal admin to display it here.'))}
    else box.hidden=true;
    return;
  }
  const links=el('div','lv-spotify-links'),open=el('a','lv-spotify-open','Open in Spotify');
  open.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"></path></svg>');
  open.href='https://open.spotify.com/'+sp.type+'/'+encodeURIComponent(sp.id);
  open.target='_blank';open.rel='noopener noreferrer';
  links.append(open);
  box.hidden=false;box.append(el('div','lv-spotify-kicker',sp.label||'On repeat'),spotifyFrame(sp),links);
}

let contentRequest=0;
function postcardStatus(message,failed=false){
  const box=$('lv-postcards');
  if(!box||postcardSample||visibleMemories().length)return;
  const note=el('div',failed?'lv-postcard-empty':'lv-postcard-loading');
  note.setAttribute('role','status');
  note.append(el('strong','',message));
  if(failed){
    note.append(el('span','','Your memories may still be saved. Please try again.'));
    const retry=el('button','','Try again');
    retry.type='button';
    retry.addEventListener('click',()=>loadContent());
    note.append(retry);
  }
  box.replaceChildren(note);
}
async function requestContent(){
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),35000);
  try{
    const r=await fetch('/api/site-content',{headers:{Accept:'application/json'},signal:controller.signal,cache:'no-store'});
    if(!r.ok)throw Error('HTTP '+r.status);
    return await r.json();
  }finally{clearTimeout(timeout)}
}
function validateContent(data){
  if(!data||!Array.isArray(data.memories))throw Error('Invalid site content');
  return {memories:data.memories,facts:data.facts||null,spotify:data.spotify||null};
}
async function loadContent(){
  const generation=++contentRequest;
  const initial=window.LVInitialContent;
  if(initial)delete window.LVInitialContent;
  postcardStatus('Loading postcards…');
  let next=null;
  try{
    if(initial){
      const r=await initial;
      if(!r||!r.ok)throw Error('Initial request unavailable');
      next=validateContent(await r.json());
    }else next=validateContent(await requestContent());
  }catch(e){
    if(generation!==contentRequest)return;
    console.warn('Site content request failed; retrying.',e.message);
    postcardStatus('Still loading your postcards…');
    await new Promise(resolve=>setTimeout(resolve,750));
    if(generation!==contentRequest)return;
    try{next=validateContent(await requestContent())}
    catch(err){console.warn('Site content unavailable.',err.message)}
  }
  if(generation!==contentRequest)return;
  if(next){
    content=next;
    applyFacts(content.facts);
    if(!postcardSample){resetMemories();renderMemories();showLinkedMemory()}
    renderSpotify();
  }else{
    postcardStatus('Postcards couldn’t load right now.',true);
    applyFacts(content.facts);renderSpotify();
  }
  root.dataset.lvContentReady='true';
  dispatchEvent(new CustomEvent('lv:content',{detail:content}));
  dispatchEvent(new Event('lv:boot-state'));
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
const found=new Set();let rewarding=false;
// A live HTML/CSS orrery. Each moon's orbit belongs to its own local system.
function universeArt(){
  const sky=el('div','lv-universe-art lv-orrery');
  sky.setAttribute('role','img');
  sky.setAttribute('aria-label','A spinning peach planet, with moons and three smaller solar systems in orbit');
  const starfield=el('div','lv-u-starfield');
  for(let i=0;i<94;i++){
    const a=i*2.39996323,r=12+46*Math.sqrt((i+1)/94);
    const star=el('i',i%11===0?'lv-u-star lv-u-glint':'lv-u-star');
    star.style.cssText='--x:'+(50+r*Math.cos(a))+'%;--y:'+(49+r*.89*Math.sin(a))+'%;--size:'+(i%11===0?6+i%5:1+i%3*.46)+'px;--light:'+['#fff2d2','#facaff','#a9c9ff'][i%3]+';--tw:'+(-i*.39)+'s;--strength:'+(.34+i%5*.133);
    starfield.append(star);
  }
  sky.append(starfield);
  const motion=[];
  function trail(container,rx,ry,tilt,kind=''){
    const ring=el('i','lv-u-path '+kind);
    ring.style.cssText='--w:'+2*rx+'%;--h:'+2*ry+'%;--tilt:'+tilt+'deg';
    container.append(ring);
  }
  function orbit(container,body,{rx,ry,tilt,turn,at}){
    const track=el('div','lv-u-track'),pin=el('div','lv-u-pin');
    pin.append(body);track.append(pin);container.append(track);
    const t=tilt*Math.PI/180;
    const steps=Array.from({length:49},(_,i)=>{
      const a=(at+i/48*360)*Math.PI/180;
      const x=rx*Math.cos(a),y=ry*Math.sin(a);
      return {transform:'translate('+(x*Math.cos(t)-y*Math.sin(t)).toFixed(3)+'%,'+(x*Math.sin(t)+y*Math.cos(t)).toFixed(3)+'%)',
        // Let each body pass behind and then in front of its local planet.
        zIndex:y>=0?4:1};
    });
    track.style.transform=steps[0].transform;track.style.zIndex=steps[0].zIndex;
    motion.push(()=>track.animate(steps,{duration:turn*1000,iterations:Infinity,easing:'linear'}));
  }
  function world(kind,peach=false){
    const planet=el('div','lv-u-world lv-u-'+kind),sphere=el('div','lv-u-sphere');
    sphere.append(el('span','lv-u-texture'),el('span','lv-u-shade'));planet.append(sphere);
    if(peach)planet.append(el('span','lv-u-cleft'),el('span','lv-u-leaf'),el('span','lv-u-stem'));
    return planet;
  }
  function mini(kind,second=false){
    const group=el('div','lv-u-mini lv-u-group-'+kind);
    trail(group,39,23,-27);
    const core=world(kind);core.classList.add('lv-u-mini-core');group.append(core);
    orbit(group,el('span','lv-u-moon lv-u-moon-ice'),{rx:39,ry:23,tilt:-27,turn:3.5,at:50});
    if(second){
      trail(group,45,17,29);
      orbit(group,el('span','lv-u-moon lv-u-moon-rose'),{rx:45,ry:17,tilt:29,turn:4.9,at:200});
    }
    return group;
  }
  trail(sky,43,34,-18,'lv-u-outer-path');trail(sky,37,22,28,'lv-u-outer-path');
  trail(sky,32,19,-31);trail(sky,27,16,32);
  const core=world('peach',true);core.classList.add('lv-u-center');sky.append(core);
  const rim=el('div','lv-u-peach-ring');rim.append(el('i','lv-u-ring-back'),el('i','lv-u-ring-front'));sky.append(rim);
  orbit(sky,el('span','lv-u-moon lv-u-big-moon lv-u-moon-ice'),{rx:27,ry:16,tilt:32,turn:6.4,at:130});
  orbit(sky,el('span','lv-u-moon lv-u-big-moon lv-u-moon-rose'),{rx:32,ry:19,tilt:-31,turn:8.2,at:320});
  orbit(sky,mini('mint',true),{rx:43,ry:34,tilt:-18,turn:15.5,at:216});
  orbit(sky,mini('violet',true),{rx:43,ry:34,tilt:-18,turn:15.5,at:340});
  orbit(sky,mini('saffron'),{rx:37,ry:22,tilt:28,turn:12.8,at:118});
  return {sky,motion};
}
function deepSky(){
  const field=el('div','lv-u-deep-sky');
  field.setAttribute('aria-hidden','true');
  const dust=el('div','lv-u-deep-stars');
  // Stable, asymmetric star map, with denser dust near the diagonal nebula.
  for(let i=0;i<126;i++){
    const dot=el('i',i%19===0?'lv-u-deep-dot lv-u-deep-flare':'lv-u-deep-dot');
    const x=(i*71.779+7)%100;
    const y=i<41?Math.min(97,Math.max(3,73-x*.49+Math.sin(i*3.24)*11)):(i*47.553+18)%100;
    dot.style.cssText='--x:'+x+'%;--y:'+y+'%;--size:'+(i%19===0?8+i%5:1+(i%7)*.17)+'px;--glow:'+['#d4dcff','#ffe1ca','#edc7ff'][i%3]+';--opacity:'+(.30+(i%8)*.083)+';--delay:'+(-i*.71)+'s';
    dust.append(dot);
  }
  field.append(el('div','lv-u-nebula'),dust,el('i','lv-u-comet'));
  return field;
}
const UNIVERSE_HOME='lv-secret-sky-unlocked';
let universeHome=null;
function installUniverseHome(){
  const find=document.querySelector('header.top .find-shortcut');if(!find)return;
  const pin=el('button','lv-universe-home');pin.id='lv-universe-home';pin.type='button';pin.hidden=true;
  pin.setAttribute('aria-label','Open the hidden universe');
  pin.setAttribute('aria-haspopup','dialog');
  pin.title='Hidden universe';
  const emblem=el('span','lv-universe-emblem');emblem.setAttribute('aria-hidden','true');
  emblem.append(el('i','lv-ue-orbit'),el('i','lv-ue-peach'),el('i','lv-ue-ring'),el('i','lv-ue-moons'),el('i','lv-ue-spark'));
  pin.append(emblem);find.after(pin);
  pin.addEventListener('click',()=>rainbow(pin,true));
  try{pin.hidden=localStorage.getItem(UNIVERSE_HOME)!=='yes'}catch{}
  universeHome={pin,emblem};
}
function rainbow(trigger,revisit=false){
  if(rewarding)return;rewarding=true;
  const wrap=el('dialog','lv-rainbow-reward');
  wrap.setAttribute('aria-labelledby','lv-universe-title');
  const curtain=el('div','lv-universe-curtain');curtain.setAttribute('aria-hidden','true');
  // Seven glossy columns, each rising inside its own lane.
  const rainbowLanes=[
    ['#ff1715','#d80810'],['#ff9f08','#f27900'],['#ffea00','#eabc00'],
    ['#52dc08','#2eab05'],['#00daf7','#00a6d4'],['#079dff','#0549d4'],['#ae1bff','#7100d0']
  ];
  rainbowLanes.forEach(([color,shade],i)=>{
    const band=el('i','lv-universe-band');
    band.style.setProperty('--ink',color);
    band.style.setProperty('--shade',shade);
    band.style.setProperty('--beat',i*104+'ms');
    curtain.append(band);
  });
  const space=deepSky(),halo=el('i','lv-u-warp-halo');halo.setAttribute('aria-hidden','true');
  const card=el('div','lv-universe-card');card.hidden=true;
  const title=el('h2','','You found the hidden universe!');title.id='lv-universe-title';
  const close=el('button','lv-universe-return','Back to Earth');close.type='button';close.onclick=backToEarth;
  const {sky,motion}=universeArt();
  const message=el('div','lv-u-message');
  message.append(el('p','lv-u-kicker','THE LUKEVERSE · SECRET SKY'),title,el('p','lv-u-note','Three little stars. A whole universe.'),close);
  card.append(sky,message);wrap.append(curtain,space,halo,card);document.body.append(wrap);
  let revealTimer,fallback,portalFallback,landing=false,flightAnimation,landingFocus;
  const running=[];
  const syncMotion=()=>{
    while(running.length)running.pop().cancel();
    if(wrap.open&&!card.hidden&&!reduced.matches&&typeof sky.animate==='function')motion.forEach(start=>running.push(start()));
  };
  function cleanup(){
    clearTimeout(revealTimer);clearTimeout(fallback);clearTimeout(portalFallback);reduced.removeEventListener?.('change',syncMotion);
    while(running.length)running.pop().cancel();
    flightAnimation?.cancel();removeEventListener('resize',finishLanding);
    wrap.remove();rewarding=false;
    const focus=landingFocus||trigger;
    if(focus?.isConnected)focus.focus({preventScroll:true});
  }
  wrap.addEventListener('close',cleanup,{once:true});
  wrap.addEventListener('click',event=>{if(!card.hidden&&!card.contains(event.target))backToEarth()});
  wrap.addEventListener('cancel',event=>{
    if(!card.hidden){event.preventDefault();backToEarth()}
  });
  function finishLanding(){
    if(!landing||!wrap.open)return;
    const {pin}=universeHome;
    pin.classList.remove('lv-ue-landing');
    try{localStorage.setItem(UNIVERSE_HOME,'yes')}catch{}
    landingFocus=pin;wrap.close();
    if(!reduced.matches&&typeof pin.animate==='function'){
      pin.animate([{transform:'scale(.90)'},{transform:'scale(1.14)',offset:.42},{transform:'none'}],
        {duration:300,easing:'ease-out'});
    }
  }
  function backToEarth(){
    if(landing||!wrap.open)return;
    if(!universeHome){wrap.close();return}
    landing=true;
    const {pin,emblem}=universeHome;
    pin.classList.add('lv-ue-landing');pin.hidden=false;
    dispatchEvent(new Event('lv:universe-home'));
    // The homepage sits under the dialog. Align the destination before measuring it.
    const pos=pin.getBoundingClientRect();
    if(pos.top<0||pos.bottom>innerHeight)pin.scrollIntoView({behavior:'instant',block:'center'});
    const from=sky.getBoundingClientRect(),to=emblem.getBoundingClientRect();
    if(reduced.matches||typeof sky.animate!=='function'||!from.width||!to.width){finishLanding();return}
    // Keep the actual animated scene, not a screenshot, in flight above the fading sky.
    const placeholder=el('div','lv-u-flight-placeholder');
    placeholder.style.cssText='width:'+from.width+'px;height:'+from.height+'px';
    sky.replaceWith(placeholder);
    const flight=el('div','lv-u-flight');
    flight.style.cssText='left:'+from.left+'px;top:'+from.top+'px;width:'+from.width+'px;height:'+from.height+'px';
    flight.append(sky);wrap.append(flight);wrap.classList.add('lv-universe-landing');
    const x=to.left+to.width/2-from.left-from.width/2,y=to.top+to.height/2-from.top-from.height/2;
    const ratio=to.width/from.width;
    flightAnimation=flight.animate([
      {transform:'translate(0,0) scale(1)',opacity:1},
      {transform:'translate('+x*.35+'px,'+y*.16+'px) scale(.68)',opacity:1,offset:.37},
      {transform:'translate('+x*.87+'px,'+y*.81+'px) scale('+Math.max(.14,ratio*1.5)+')',opacity:1,offset:.8},
      {transform:'translate('+x+'px,'+y+'px) scale('+ratio+')',opacity:1}
    ],{duration:1040,fill:'forwards',easing:'cubic-bezier(.36,.02,.26,1)'});
    addEventListener('resize',finishLanding,{once:true});
    flightAnimation.finished.then(finishLanding,finishLanding);
  }
  function reveal(){
    if(!wrap.open||!card.hidden)return;
    clearTimeout(fallback);clearTimeout(portalFallback);card.hidden=false;wrap.classList.add('lv-universe-opening','lv-universe-revealed');syncMotion();close.focus({preventScroll:true});
  }
  function openPortal(){
    if(!wrap.open||wrap.classList.contains('lv-universe-opening'))return;
    clearTimeout(fallback);
    space.addEventListener('animationend',event=>{if(event.animationName==='lv-u-iris')reveal()});
    wrap.classList.add('lv-universe-opening');
    portalFallback=setTimeout(reveal,720);
  }
  function afterRainbow(){clearTimeout(fallback);revealTimer=setTimeout(openPortal,210)}

  wrap.showModal();
  reduced.addEventListener?.('change',syncMotion);
  if(reduced.matches)reveal();
  else if(revisit)openPortal();
  else{
    curtain.lastElementChild.addEventListener('animationend',afterRainbow,{once:true});
    fallback=setTimeout(openPortal,1880);
  }
}
function sparkle(btn){if(reduced.matches)return;for(let i=0;i<6;i++){const s=el('i','lv-magic-spark'),a=i/6*Math.PI*2;s.style.setProperty('--sx',Math.cos(a)*22+'px');s.style.setProperty('--sy',Math.sin(a)*22+'px');btn.append(s);setTimeout(()=>s.remove(),700)}}
function magicStars(){
  const hero=document.querySelector('.hero');if(!hero||hero.querySelector('.lv-magic-layer'))return;
  const layer=el('div','lv-magic-layer');
  // Reroll on each fresh visit; keep the same rolls during resizing.
  const rolls=Array.from({length:3},()=>Array.from({length:80},()=>[Math.random(),Math.random()]));
  const stars=rolls.map((_,i)=>{
    const b=el('button','lv-magic-star');b.type='button';b.setAttribute('aria-label','A little star');b.innerHTML=STAR;
    b.style.setProperty('--ms',[17,15,15][i]+'px');
    b.style.setProperty('--md',[5.5,6.5,4.8][i]+'s');
    b.style.setProperty('--mdelay',[0,-2,-3.4][i]+'s');
    b.onclick=()=>{b.classList.remove('lv-touched');void b.offsetWidth;b.classList.add('lv-touched');sparkle(b);found.add(i);if(found.size===3){found.clear();rainbow(b)}};
    layer.append(b);return b;
  });
  function place(){
    const box=layer.getBoundingClientRect(),w=box.width,h=box.height;
    const pageTop=box.top+window.scrollY;
    // Keep all three above the fold on first open, including short mobile screens.
    const bottom=Math.max(155,Math.min(h-42,window.innerHeight-pageTop-34));
    const top=35;
    const heroText=[...hero.querySelectorAll('.hero-copy :is(h1,p,.eyebrow)')];
    const guards=[...hero.querySelectorAll('button:not(.lv-magic-star),a,h1 img'),
      ...document.querySelectorAll('.topbar,.find-shortcut,.lv-universe-home,.hero-navigation,.header-dock,.lv-docked')];
    const textRects=heroText.flatMap(node=>{
      const range=new Range();range.selectNodeContents(node);return Array.from(range.getClientRects());
    });
    const obstacles=[...guards.map(e=>e.getBoundingClientRect()),...textRects]
      .filter(r=>r.width&&r.height)
      .map(r=>[r.left-box.left,r.top-box.top,r.right-box.left,r.bottom-box.top]);
    const used=[];
    const free=(x,y,pad)=>!obstacles.some(([l,t,r,bt])=>x+pad>l&&x-pad<r&&y+pad>t&&y-pad<bt)
      &&!used.some(([u,v])=>Math.hypot(x-u,y-v)<54);
    rolls.forEach((group,i)=>{
      let chosen=null;
      for(const [a,b] of group){
        const x=23+a*(w-46),y=top+(i+b)*((bottom-top)/3);
        if(free(x,y,22)){chosen=[x,y];break}
      }
      // On very compact devices use other open sky spots rather than hide a star.
      for(let pass=0;pass<2&&!chosen;pass++){
        for(const [a,b] of group){
          const x=23+a*(w-46),y=top+b*(bottom-top);
          if(free(x,y,pass===0?22:16)){chosen=[x,y];break}
        }
      }
      if(!chosen){
        const [a,b]=group[0];chosen=[a>.5?w-23:23,top+(i+b)*(bottom-top)/3];
      }
      const [x,y]=chosen;used.push(chosen);
      stars[i].style.setProperty('--mx',100*x/Math.max(1,w)+'%');
      stars[i].style.setProperty('--my',100*y/Math.max(1,h)+'%');
    });
  }
  hero.append(layer);place();
  addEventListener('resize',place,{passive:true});
  addEventListener('lv:universe-home',place);
  if('ResizeObserver' in window)new ResizeObserver(place).observe(hero);

}

/* ---------------- Boot ---------------- */
layoutInstagram();if(postcardSample)renderMemories();installUniverseHome();magicStars();birthday();
root.dataset.lvLayoutReady='true';dispatchEvent(new Event('lv:boot-state'));
loadContent();
if(window.LV_PREVIEW&&new URLSearchParams(location.search).has('hidden-universe')){
  const demo=()=>{if(root.classList.contains('lv-booting')||root.classList.contains('lv-boot-leaving')){setTimeout(demo,85);return}rainbow()};
  setTimeout(demo,250);
}
setInterval(birthday,60000);addEventListener('lv:clock',birthday);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)birthday()});
window.LVExperience={reloadContent:loadContent,get content(){return content},spotifyFrame};
})();
