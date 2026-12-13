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

const SP_TYPES=['track','album','playlist','artist','episode','show'];
function spotifyFrame(sp){
  const f=el('iframe');f.src='https://open.spotify.com/embed/'+sp.type+'/'+encodeURIComponent(sp.id)+'?utm_source=generator&theme=0';
  f.height=sp.type==='track'||sp.type==='episode'?'152':'352';f.loading='lazy';
  f.title='Spotify '+sp.type+(sp.label?': '+sp.label:'');
  f.allow='clipboard-write; encrypted-media; fullscreen; picture-in-picture'; // no autoplay permission
  return f;
}
const MUSIC_PREF='lv-music-off';
let musicButton,musicController,musicReady=false,musicPlaying=false,musicKey='',musicTimer,spotifyApi;
function getMusicPref(){try{return localStorage.getItem(MUSIC_PREF)==='1'}catch{return false}}
function setMusicPref(off){try{localStorage.setItem(MUSIC_PREF,off?'1':'0')}catch{}}
function musicState(playing){
  musicPlaying=playing;if(!musicButton)return;
  musicButton.setAttribute('aria-pressed',String(playing));
  musicButton.title=playing?'Pause music':'Play music';
}
function showSpotifyPlayer(box){
  box.tabIndex=-1;box.focus({preventScroll:true});
  box.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
}
function toggleMusic(box){
  clearTimeout(musicTimer);
  if(musicPlaying&&musicController){setMusicPref(true);musicController.pause();return}
  setMusicPref(false);
  if(!musicReady||!musicController){showSpotifyPlayer(box);return}
  try{musicController.resume()}catch{showSpotifyPlayer(box);return}
  musicTimer=setTimeout(()=>{if(!musicPlaying)showSpotifyPlayer(box)},1800);
}
function mountMusicToggle(box){
  const nav=document.querySelector('nav.quick');if(!nav)return;
  if(!musicButton){
    musicButton=el('button','lv-music-toggle');musicButton.type='button';
    musicButton.setAttribute('aria-label','Page music');musicButton.setAttribute('aria-controls','lv-spotify');
    musicButton.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path class="lv-music-note" d="M9 17V6l10-2v11M9 17c0 1.1-1.3 2-3 2s-3-.9-3-2 1.3-2 3-2 3 .9 3 2Zm10-2c0 1.1-1.3 2-3 2s-3-.9-3-2 1.3-2 3-2 3 .9 3 2Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/><path class="lv-music-pause" d="M9 5v14m6-14v14" stroke="currentColor" stroke-width="2.7" stroke-linecap="round"/></svg>';
    musicButton.onclick=()=>toggleMusic(box);nav.append(musicButton);
  }
  musicButton.hidden=false;musicState(false);
}
function getSpotifyApi(){
  if(spotifyApi)return spotifyApi;
  spotifyApi=new Promise(resolve=>{
    const prior=window.onSpotifyIframeApiReady;
    const timer=setTimeout(()=>resolve(null),7000);
    window.onSpotifyIframeApiReady=api=>{clearTimeout(timer);resolve(api);if(typeof prior==='function')prior(api)};
    const script=el('script');script.src='https://open.spotify.com/embed/iframe-api/v1';script.async=true;
    script.onerror=()=>{clearTimeout(timer);resolve(null)};document.head.append(script);
  });
  return spotifyApi;
}
function renderSpotify(){
  const box=$('lv-spotify');if(!box)return;
  const sp=content.spotify,valid=sp&&SP_TYPES.includes(sp.type)&&/^[A-Za-z0-9]{22}$/.test(sp.id||'');
  const key=valid?'spotify:'+sp.type+':'+sp.id:'none';
  if(musicKey===key)return;
  musicKey=key;musicController?.destroy();musicController=null;musicReady=false;musicState(false);
  clearTimeout(musicTimer);box.replaceChildren();
  if(!valid){
    if(musicButton)musicButton.hidden=true;
    if(window.LV_PREVIEW){box.hidden=false;box.append(el('div','lv-spotify-kicker','On repeat'),el('div','lv-spotify-placeholder','Preview only: no Spotify link is set yet. Add one in Journal admin → Spotify to enable the music toggle.'))}
    else box.hidden=true;
    return;
  }
  box.hidden=false;
  const fallback=spotifyFrame(sp),height=Number(fallback.height);
  box.append(el('div','lv-spotify-kicker',sp.label||'On repeat'),fallback);
  mountMusicToggle(box);
  getSpotifyApi().then(api=>{
    if(!api||key!==musicKey)return;
    const mount=el('div','lv-spotify-controller');box.append(mount);
    try{api.createController(mount,{uri:key,width:'100%',height},controller=>{
      if(key!==musicKey){controller.destroy();return}
      musicController=controller;fallback.remove();
      controller.addListener('playback_update',e=>{if(key!==musicKey)return;if(e?.data?.isPaused===false)clearTimeout(musicTimer);musicState(e?.data?.isPaused===false)});
      controller.addListener('playback_started',()=>{if(key===musicKey){clearTimeout(musicTimer);musicState(true)}});
      controller.addListener('ready',()=>{
        if(key!==musicKey)return;
        musicReady=true;
        if(!getMusicPref())try{controller.play()}catch{}
      });
    })}catch{mount.remove()}
  });
}

async function loadContent(){
  try{
    const r=await fetch('/api/site-content',{headers:{Accept:'application/json'}});
    if(!r.ok)throw Error('HTTP '+r.status);
    const data=await r.json();
    content={memories:Array.isArray(data.memories)?data.memories:[],facts:data.facts||null,spotify:data.spotify||null};
  }catch(e){console.warn('Site content unavailable, showing defaults.',e.message)}
  applyFacts(content.facts);if(!postcardSample){resetMemories();renderMemories()}renderSpotify();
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
layoutInstagram();if(postcardSample)renderMemories();magicStars();birthday();loadContent();
setInterval(birthday,60000);addEventListener('lv:clock',birthday);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)birthday()});
window.LVExperience={reloadContent:loadContent,get content(){return content},rainbow,spotifyFrame};
})();
