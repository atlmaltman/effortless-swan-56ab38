/* The Lukeverse — public experience layer:
   editable content (memories, personal facts, Spotify), the June 19 birthday celebration and the hidden universe. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clock=()=>window.LVClock?window.LVClock.now():new Date();
const eastern=d=>window.LVClock?window.LVClock.eastern(d):{month:d.getMonth()+1,day:d.getDate()};
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
const formatDate=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'')?new Date(v+'T12:00:00Z').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'}):'';

/* ---------------- Editable content ---------------- */
let content={memories:[],facts:null,spotify:null,record:null};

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

const STAMPS={
  peach:{label:'19-cent Lukeverse stamp: a South Georgia peach in orbit, with Elmo’s paw and Skylar’s whiskers',html:'<span class="lv-stamp-top">SOUTH GEORGIA</span><svg class="lv-stamp-art" viewBox="0 0 70 58" aria-hidden="true"><path fill="#271940" d="M0 0h70v58H0z"/><path d="M8 34C13 24 50 14 61 19s-4 16-25 23S3 44 8 34Z" fill="none" stroke="#efbb80" stroke-width="1.1"/><path d="M35 20c-7-8-18-4-19 6-2 12 11 23 18 22 6-1 22-10 21-21-1-11-14-14-20-7Z" fill="#ffab77"/><path d="M35 20c-4 3-5 11-4 18" fill="none" stroke="#c66a69" stroke-width="1.5" stroke-linecap="round"/><path d="M34 19c1-9 8-13 17-11-3 7-8 10-17 11Z" fill="#92c994"/><path d="M8 34c-5 10 7 15 28 8s36-18 25-23" fill="none" stroke="#ffdc9d" stroke-width="1.6"/><g fill="#fff0c6"><path d="M9 7v10m-5-5h10" stroke="#fff0c6"/><path d="M60 8v8m-4-4h8M56 47v6m-3-3h6" stroke="#fff0c6"/><path d="M12 45c-2 2-4 4-2 5s2-1 4-1 2 2 4 1-1-4-3-5c-1-1-2-1-3 0Z"/><circle cx="9" cy="43" r="1.1"/><circle cx="12" cy="41.5" r="1.1"/><circle cx="15" cy="41.5" r="1.1"/><circle cx="18" cy="43" r="1.1"/><path d="m61 35 5-2m-5 4 6 1m-10-3-5-2m5 4-6 1" stroke="#fff0c6" stroke-linecap="round"/><path d="m57 35 4 0-2 2Z"/></g></svg><span class="lv-stamp-bottom"><b>19¢</b> LUKEVERSE</span>'},
  celestial:{label:'19-cent Lukeverse stamp: a crescent moon and stars',html:'<span class="lv-stamp-top">THE LUKEVERSE</span><svg class="lv-stamp-art" viewBox="0 0 70 58" aria-hidden="true"><rect width="70" height="58" fill="#25214a"/><circle cx="35" cy="29" r="17" fill="#f7d38d"/><circle cx="44" cy="22" r="17" fill="#25214a"/><g fill="#ffebbb"><path d="M13 9l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM57 32l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM50 7l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z"/><circle cx="10" cy="44" r="1.6"/><circle cx="29" cy="9" r="1.3"/><circle cx="48" cy="48" r="1.3"/></g><path d="M7 47Q35 30 64 15" fill="none" stroke="#bcb6ff" stroke-width="1.3" stroke-dasharray="2 3"/></svg><span class="lv-stamp-bottom"><b>19¢</b> STAR MAIL</span>'},
  pets:{label:'19-cent Lukeverse stamp: Elmo and Skylar, paw prints and whiskers',html:'<span class="lv-stamp-top">SPECIAL DELIVERY</span><svg class="lv-stamp-art" viewBox="0 0 70 58" aria-hidden="true"><rect width="70" height="58" fill="#f5dfce"/><g fill="#986846"><circle cx="13" cy="16" r="4"/><circle cx="23" cy="11" r="4"/><circle cx="33" cy="16" r="4"/><circle cx="38" cy="24" r="3.5"/><path d="M20 28C13 24 9 38 15 42q7 5 14-2 9 2 10-4c2-7-5-15-10-12z"/></g><path d="M38 28l-1-13 11 8 10-8 1 13q7 3 6 12c-1 8-22 12-27 3-4-7-4-11 0-15z" fill="#66516b"/><g fill="#fff5e8"><circle cx="45" cy="33" r="1.6"/><circle cx="57" cy="33" r="1.6"/><path d="M49 37h4l-2 3z"/></g><path d="M44 38l-10-2m10 5-10 2m24-5 9-2m-9 5 9 2" stroke="#fff5e8" fill="none" stroke-width="1.1"/></svg><span class="lv-stamp-bottom"><b>19¢</b> ELMO + SKYLAR</span>'},
  christmas:{label:'19-cent holiday stamp: a Christmas tree and golden stars',html:'<span class="lv-stamp-top">MERRY MAIL</span><svg class="lv-stamp-art" viewBox="0 0 70 58" aria-hidden="true"><rect width="70" height="58" fill="#183b32"/><path d="M34 6l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="#f8ce73"/><path d="M34 16l-17 18h8L13 46h44L45 34h7z" fill="#599b70"/><path d="M31 45h8v8h-8z" fill="#d79b70"/><g fill="#ed667d"><circle cx="28" cy="32" r="3"/><circle cx="44" cy="42" r="3"/><circle cx="23" cy="43" r="3"/></g><g fill="#fff1cd"><circle cx="9" cy="12" r="1.6"/><circle cx="59" cy="24" r="1.5"/><circle cx="12" cy="49" r="1.5"/></g></svg><span class="lv-stamp-bottom"><b>19¢</b> HAPPY HOLIDAYS</span>'},
  birthday:{label:'19-cent birthday stamp: birthday cake, candles and confetti',html:'<span class="lv-stamp-top">BIRTHDAY MAIL</span><svg class="lv-stamp-art" viewBox="0 0 70 58" aria-hidden="true"><rect width="70" height="58" fill="#e8b1c5"/><rect x="15" y="29" width="40" height="19" rx="5" fill="#f9ebd8"/><path d="M15 33q5 8 10 0q5 8 10 0q5 8 10 0q5 8 10 0" fill="none" stroke="#a94d7d" stroke-width="3"/><path d="M23 28v-12m12 12V13m12 15V16" stroke="#765a9a" stroke-width="3"/><g fill="#f7d36d"><ellipse cx="23" cy="12" rx="2.3" ry="4"/><ellipse cx="35" cy="9" rx="2.3" ry="4"/><ellipse cx="47" cy="12" rx="2.3" ry="4"/></g><path d="M5 19l5 3m47-10 5-3M7 42l4-4m49 3 5 3" stroke="#a94d7d" stroke-width="2"/></svg><span class="lv-stamp-bottom"><b>19¢</b> MAKE A WISH</span>'},
  pride:{label:'19-cent Pride stamp: a colorful rainbow heart',html:'<span class="lv-stamp-top">LOVE IS LOVE</span><svg class="lv-stamp-art" viewBox="0 0 70 58" aria-hidden="true"><defs><clipPath id="lv-heart-stamp"><path d="M35 49C15 34 7 27 11 16s18-11 24 1c7-12 21-12 25-1s-4 18-25 33z"/></clipPath></defs><rect width="70" height="58" fill="#fff5da"/><g clip-path="url(#lv-heart-stamp)"><path d="M0 5h70v9H0z" fill="#df4053"/><path d="M0 14h70v9H0z" fill="#f68b35"/><path d="M0 23h70v9H0z" fill="#f8c945"/><path d="M0 32h70v8H0z" fill="#3c9b69"/><path d="M0 40h70v8H0z" fill="#4288ca"/><path d="M0 48h70v10H0z" fill="#8e5bb4"/></g><path d="M35 49C15 34 7 27 11 16s18-11 24 1c7-12 21-12 25-1s-4 18-25 33z" fill="none" stroke="#b64d7a" stroke-width="1.2"/></svg><span class="lv-stamp-bottom"><b>19¢</b> LOVE MAIL</span>'},
  adventure:{label:'19-cent adventure stamp: winding road and mountain sunrise',html:'<span class="lv-stamp-top">THE SCENIC ROUTE</span><svg class="lv-stamp-art" viewBox="0 0 70 58" aria-hidden="true"><rect width="70" height="58" fill="#bad3dc"/><circle cx="53" cy="17" r="10" fill="#efae60"/><path d="M0 34 19 11 39 37 54 22 70 40v18H0" fill="#4d786a"/><path d="m12 20 7-9 8 10-9-3z" fill="#fff7e4"/><path d="M0 48Q20 30 38 45T70 42v16H0" fill="#84aa72"/><path d="M32 58q19-11 8-15l-2-2q15 4 10 10l-7 7z" fill="#f7d3a1"/></svg><span class="lv-stamp-bottom"><b>19¢</b> THE JOURNEY</span>'}
};
// Original pet portraits, drawn from the actual photos in the supporting-cast section.
// Elmo's scruffy black coat, pink tongue and collar; Skylar's ivory fur, green eyes and pink ears.
const elmoPortrait=`<g stroke-linecap="round" stroke-linejoin="round"><path d="M16 53q-3-14 8-19L43 34q14 6 12 19z" fill="#28272b" stroke="#16151a" stroke-width=".7"/><path d="M15 18q-1-9 11-13l5-2 2 3 6-3 3 3 7 1 4 6 4 10-2 15-7 3-3-6-24 2-4 6-5-5-2-10z" fill="#27272b" stroke="#17171b" stroke-width=".6"/><path d="M22 12q-10 0-10 17l4 10 5-6m26-21q11 3 11 17l-3 10-7-6" fill="#1a191d" stroke="#4b484c" stroke-width=".9"/><path d="M22 14q5-7 12-6m9 1q6 3 8 10M19 18l-3 9m6-5-3 11m32-13 3 13m-23-22-5 7m15-6 5 7m-5 19 5 7m-23-6-4 11m30-9 4 10" fill="none" stroke="#666268" stroke-width=".65" opacity=".85"/><path d="M24 20q4-4 8 0m7 0q5-4 9 0" fill="none" stroke="#898080" stroke-width=".7"/><ellipse cx="28" cy="22" rx="3.2" ry="2.5" fill="#30231b"/><ellipse cx="44" cy="22" rx="3.2" ry="2.5" fill="#30231b"/><circle cx="28" cy="22" r="1.7" fill="#09090a"/><circle cx="44" cy="22" r="1.7" fill="#09090a"/><circle cx="27" cy="21" r=".8" fill="#f4e7ce"/><circle cx="43" cy="21" r=".8" fill="#f4e7ce"/><path d="M25 26q10-6 20 0l2 9-10 7-13-6z" fill="#343236"/><path d="M29 28q1-5 7-5t7 5q-1 4-7 5-6-1-7-5z" fill="#111115"/><path d="M31 26q5-2 9 0" stroke="#77737a" fill="none" stroke-width="1"/><path d="M28 35q8 6 17 0l-3 9-6 2-7-5z" fill="#121216"/><path d="M32 39q4-3 8 0l1 7q-1 5-5 5-5 0-5-5z" fill="#d88c9a" stroke="#9c596a" stroke-width=".5"/><path d="M36 42v6" stroke="#ac657a" stroke-width=".6"/><path d="M22 43q13 7 28-1" fill="none" stroke="#896b4c" stroke-width="3"/><path d="M22 43q13 7 28-1" fill="none" stroke="#d9bd84" stroke-width=".7" stroke-dasharray="1 2"/><path d="M34 48q-1 4 3 4t4-4" stroke="#c8c5b7" stroke-width="1.5" fill="none"/><path d="M24 28l-4 4m6 2-4 3m22-9 4 4m-4 3 4 3" stroke="#777279" stroke-width=".6" fill="none"/></g>`;
const skylarPortrait=`<g stroke-linejoin="round" stroke-linecap="round"><path d="M12 53q-3-13 6-20l32-2q11 8 10 22z" fill="#e8e2d0" stroke="#b7a98f" stroke-width=".8"/><path d="M20 23L19 5q1-3 4-1l12 13 12 1L57 7q4-2 4 2l-3 22q0 16-18 20-18 2-23-12-3-8 3-16z" fill="#f7efda" stroke="#b4a58e" stroke-width=".9"/><path d="M22 8l2 15 9-5zM49 20l9-10-3 15z" fill="#dfac9d" stroke="#ae8d81" stroke-width=".6"/><path d="M25 22q5-5 12-3m5 0q7-2 11 4M18 32l4 6m29-15 5 8m-6 14 5 5M21 43l-4 6m10-2-2 5m18-3 3 4" stroke="#c9b9a1" fill="none" stroke-width=".7"/><path d="M23 28q5-4 11 0-5 5-11 0zM40 28q6-4 12 1-6 5-12-1z" fill="#9aa874" stroke="#615f47" stroke-width=".8"/><ellipse cx="29" cy="28.4" rx="1.4" ry="2.4" fill="#282c20"/><ellipse cx="46" cy="28.7" rx="1.4" ry="2.4" fill="#282c20"/><circle cx="28.5" cy="27.7" r=".7" fill="#fffdf1"/><circle cx="45.5" cy="28" r=".7" fill="#fffdf1"/><path d="M31 35q4-3 8 0l-4 4z" fill="#cf998c" stroke="#ac8075" stroke-width=".5"/><path d="M35 39q-2 4-6 3m6-3q2 4 6 3" fill="none" stroke="#aa8e7c" stroke-width=".8"/><path d="M24 36L5 31m19 7L4 38m20 3L8 46m34-10 20-6m-20 9 22 1m-22 2 16 7" fill="none" stroke="#877b72" stroke-width=".55" opacity=".9"/></g>`;
const portraitFrame=(fill,art,ink="#c4a77a")=>`<svg class="lv-stamp-art" viewBox="0 0 70 58" aria-hidden="true"><rect width="70" height="58" fill="${fill}"/><ellipse cx="35" cy="30" rx="28" ry="25" fill="none" stroke="${ink}" stroke-width=".7" stroke-dasharray="1.5 1.3"/><path d="M5 7l4-4 4 4-4 4zm52 0 4-4 4 4-4 4zM5 51l4-4 4 4-4 4zm52 0 4-4 4 4-4 4z" fill="${ink}"/>${art}</svg>`;
const stampHTML=(top,art,bottom)=>`<span class="lv-stamp-top">${top}</span>${art}<span class="lv-stamp-bottom"><b>19¢</b> ${bottom}</span>`;
STAMPS.elmo={label:"19-cent Elmo stamp: black shaggy dog, pink tongue and collar",html:stampHTML("PAW MAIL",portraitFrame("#b9c3bd",elmoPortrait,"#e8e2bf"),"ELMO")};
STAMPS.skylar={label:"19-cent Skylar stamp: ivory cat with green eyes and pink ears",html:stampHTML("PURR MAIL",portraitFrame("#9b7893",skylarPortrait,"#f5d6bc"),"SKYLAR")};
STAMPS.pets={label:"19-cent Elmo and Skylar stamp: both pets together",html:stampHTML("SPECIAL DELIVERY",portraitFrame("#c8aabb",`<g transform="translate(-6 8) scale(.76)">${elmoPortrait}</g><g transform="translate(24 11) scale(.73)">${skylarPortrait}</g>`,"#82657d"),"ELMO + SKYLAR")};
const christmasScene=`<svg class="lv-stamp-art" viewBox="0 0 70 58" aria-hidden="true"><rect width="70" height="58" fill="#23463c"/><path d="M0 47q33-10 70 0v11H0" fill="#c6bda2"/><path d="M35 9 22 25h6L17 37h36L42 25h6zM33 37h4v11h-4z" fill="#639d77" stroke="#294f3c" stroke-width=".65"/><path d="M35 2l2 4 5 1-4 3 1 4-4-2-4 2 1-4-4-3 5-1z" fill="#f4cb6e"/><path d="M27 24q10 7 17 2m-22 8q15 7 26 1" stroke="#e2c187" stroke-width="1" fill="none"/><g fill="#d8626f"><circle cx="32" cy="21" r="1.8"/><circle cx="42" cy="30" r="1.7"/><circle cx="23" cy="34" r="1.5"/></g><g fill="#f4db95"><circle cx="38" cy="18" r="1.3"/><circle cx="30" cy="33" r="1.5"/><circle cx="10" cy="12" r=".8"/><circle cx="57" cy="11" r="1"/><circle cx="62" cy="26" r=".8"/></g><g stroke="#b99760" stroke-width=".6"><rect x="2" y="43" width="13" height="12" fill="#bc4d59"/><path d="M8.5 43v12M2 47h13" stroke="#f5d893" stroke-width="1.1"/><path d="M8 43q-8-7-6-2 2 3 6 2 5-7 7-3 0 3-7 3" fill="none" stroke="#f5d893"/><rect x="55" y="42" width="12" height="14" fill="#e4bd74"/><path d="M61 42v14m-6-10h12" stroke="#a44858" stroke-width="1.1"/><path d="M61 42q-7-7-6-2 3 4 6 2 5-6 6-2-2 3-6 2" stroke="#b34d5d" fill="none"/></g><g transform="translate(10 26) scale(.54)">${elmoPortrait}</g><g transform="translate(34 28) scale(.51)">${skylarPortrait}</g></svg>`;
STAMPS.christmas={label:"19-cent Christmas stamp: Elmo and Skylar under the tree with wrapped gifts",html:stampHTML("MERRY MAIL",christmasScene,"HAPPY HOLIDAYS")};
// Fine cartridge-like inset rule and corner engravings on each miniature print, with theme-matched ink.
const stampInks={peach:"#f4d99f",celestial:"#ead8ab",pets:"#82657d",elmo:"#e8e2bf",skylar:"#f5d6bc",christmas:"#f0d69a",birthday:"#a96083",pride:"#c2937b",adventure:"#e8d0a6"};
for(const [key,value] of Object.entries(STAMPS)){
  const ink=stampInks[key];
  value.html=value.html.replace("</svg>",`<rect x="1.5" y="1.5" width="67" height="55" rx="1" fill="none" stroke="${ink}" opacity=".88" stroke-width=".7"/><rect x="3" y="3" width="64" height="52" rx=".6" fill="none" stroke="${ink}" opacity=".56" stroke-width=".4"/><path d="M5 12V5h7M58 5h7v7M5 46v7h7m46 0h7v-7" stroke="${ink}" fill="none" stroke-width=".8"/></svg>`);
}

window.LVPostcardStamps=STAMPS;

function memoryAlt(m){return m.caption||('Memory'+(m.location?' from '+m.location:'')+(m.memoryDate?', '+formatDate(m.memoryDate):''))}
let postcardMotion,videoVisibility;
const playback=new Map();
function stopVideoObservers(){
  videoVisibility?.disconnect();
  for(const state of playback.values()){state.video.pause();state.video.removeAttribute('src');state.video.load()}
  playback.clear();
}
function syncPlayback(state,manual=false){
  const {video,front}=state;
  const allowed=state.visible&&!root.classList.contains('lv-booting')&&!root.classList.contains('lv-boot-leaving')&&!document.hidden&&!front.hidden&&(!reduced.matches||state.manual)&&!state.paused;
  if(!allowed){video.autoplay=false;video.pause();return}
  // Set the native muted-inline autoplay attributes before assigning the
  // source. WebKit can start the clip itself once the visible card is ready.
  video.defaultMuted=true;video.muted=true;video.playsInline=true;video.autoplay=true;
  video.setAttribute('playsinline','');video.setAttribute('webkit-playsinline','');video.setAttribute('muted','');video.preload='auto';
  if(!video.getAttribute('src'))video.src=state.src;
  if(state.pending&&!manual)return;
  if(!video.paused&&!video.error)return;
  if(video.error&&manual)video.load();
  const attempt=video.play();
  if(!attempt||typeof attempt.then!=='function')return;
  state.pending=attempt;
  attempt.then(()=>{state.blocked=false;state.photo.classList.remove('lv-video-error')}).catch(error=>{
   if(error?.name==='NotAllowedError')state.blocked=true;
   state.button.textContent='▶';state.button.hidden=false;state.button.setAttribute('aria-label','Play postcard video');
  }).finally(()=>{if(state.pending===attempt)state.pending=null});
}
function registerVideo(m,card,front,photo,img){
  const video=el('video','lv-postcard-video');
  video.poster=m.src;video.muted=true;video.defaultMuted=true;video.loop=true;video.playsInline=true;video.autoplay=false;video.preload='auto';
  video.setAttribute('playsinline','');video.setAttribute('webkit-playsinline','');video.setAttribute('muted','');video.setAttribute('aria-label',memoryAlt(m));
  const button=el('button','lv-video-toggle','▶');button.type='button';button.setAttribute('aria-label','Play postcard video');
  const state={video,front,card,photo,button,src:m.videoSrc,visible:false,paused:false,manual:false,blocked:false,pending:null};
  video.addEventListener('playing',()=>{state.blocked=false;photo.classList.remove('lv-video-error');photo.classList.add('lv-video-playing');button.textContent='❚❚';button.setAttribute('aria-label','Pause postcard video')});
  video.addEventListener('pause',()=>{button.textContent='▶';button.setAttribute('aria-label','Play postcard video')});
  video.addEventListener('canplay',()=>{if(state.visible&&video.paused&&!state.pending&&!state.blocked)syncPlayback(state)});
  video.addEventListener('error',()=>{photo.classList.remove('lv-video-playing');photo.classList.add('lv-video-error');button.hidden=false});
  button.addEventListener('click',e=>{e.stopPropagation();state.paused=!video.paused;if(state.paused){video.autoplay=false;video.pause()}else{state.manual=true;state.visible=true;state.blocked=false;syncPlayback(state,true)}});
  photo.append(video,button);playback.set(card,state);
  // Start fetching the actual video during the splash, without playing offscreen.
  video.src=state.src;
  return state;
}
function watchVideos(){
  videoVisibility?.disconnect();
  if(!('IntersectionObserver' in window)){for(const state of playback.values()){state.visible=true;syncPlayback(state)}return}
  videoVisibility=new IntersectionObserver(entries=>{for(const {target,isIntersecting} of entries){const state=playback.get(target);if(state){state.visible=isIntersecting;syncPlayback(state)}}},{threshold:[0,.03,.15]});
  for(const card of playback.keys())videoVisibility.observe(card);
}
document.addEventListener('visibilitychange',()=>playback.forEach(state=>syncPlayback(state)));
addEventListener('pageshow',()=>playback.forEach(state=>syncPlayback(state)));
addEventListener('lv:boot-complete',()=>playback.forEach(state=>syncPlayback(state)));
// A browser that requires a genuine activation can retry silently on the
// next touch of the page, only for a currently visible unpaused postcard.
document.addEventListener('pointerup',()=>{for(const state of playback.values())if(state.blocked&&state.visible&&!state.paused&&!state.front.hidden){state.blocked=false;syncPlayback(state,true)}},{passive:true});
reduced.addEventListener?.('change',()=>playback.forEach(state=>syncPlayback(state)));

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
  stopVideoObservers();box.replaceChildren();
  box.classList.toggle('lv-sample-postcard',!!postcardSample);
  list.forEach(m=>{
    const card=el('figure','lv-postcard lv-real-postcard');
    card.dataset.design=['classic','scalloped','airmail'].includes(m.design)?m.design:'classic';
    // Only validated hex colors become CSS custom properties; old cards retain original stripes.
    for(const [key,prop,fallback] of [['stripeA','--lv-stripe-a','#a9444b'],['stripeB','--lv-stripe-b','#365b79']]){
      card.style.setProperty(prop,typeof m[key]==='string'&&/^#[0-9a-f]{6}$/i.test(m[key])?m[key].toLowerCase():fallback);
    }
    const front=el('div','lv-pc-front'),back=el('div','lv-pc-back');
    back.hidden=true;
    const photo=el('div','lv-postcard-photo');
    const img=el('img');img.src=m.src;img.alt=memoryAlt(m);img.loading='lazy';img.decoding='async';if(m.width&&m.height){img.width=m.width;img.height=m.height}
    const frame=m.mediaFrame||{};const valid=(x,lo,hi,def)=>typeof x==='number'&&Number.isFinite(x)?Math.max(lo,Math.min(hi,x)):def;
    photo.style.setProperty('--lv-frame-fit',frame.fit==='cover'?'cover':'contain');photo.style.setProperty('--lv-frame-x',valid(frame.x,0,100,50)+'%');photo.style.setProperty('--lv-frame-y',valid(frame.y,0,100,50)+'%');photo.style.setProperty('--lv-frame-zoom',String(valid(frame.zoom,1,3,1)));
    photo.append(img);
    const videoState=m.videoSrc?registerVideo(m,card,front,photo,img):null;
    const photoArt=el('div','lv-ink-photo-side');photoArt.append(photo);front.append(photoArt);
    const frontLabel=el('div','lv-pc-front-label');
    frontLabel.append(el('span','lv-pc-greetings',m.greeting|| (m.location?'Greetings from':'A postcard from')),el('strong','',m.location||'The Lukeverse'));
    photoArt.append(frontLabel);
    const body=el('div','lv-pc-letterbody'),message=el('div','lv-pc-message'),address=el('div','lv-pc-address');
    if(m.caption)message.append(el('p','',m.caption));
    else message.append(el('p','lv-pc-no-note','A moment worth keeping.'));
    const stampArea=el('div','lv-pc-stamp-area'),stamp=el('div','lv-pc-stamp');
    stamp.setAttribute('role','img');
    stamp.setAttribute('aria-label','19-cent Lukeverse stamp: a South Georgia peach in orbit, with Elmo’s paw and Skylar’s whiskers');
    const designStamp=STAMPS[m.stamp]||STAMPS.peach;
    stamp.setAttribute('aria-label',designStamp.label);stamp.innerHTML=designStamp.html.replaceAll('lv-heart-stamp','lv-heart-stamp-'+(m.id||'sample'));
    const postmark=el('div','lv-pc-postmark');postmark.setAttribute('aria-hidden','true');
    postmark.append(el('span','',m.localPostmark&&m.location?m.location.toUpperCase():'ATLANTA, GA'),el('span','',m.memoryDate?formatDate(m.memoryDate):'JUN 19'),el('span','','★ AIR MAIL ★'));
    const stampFrame=el("div","lv-stamp-outline");stampFrame.append(stamp);stampArea.append(stampFrame,postmark);address.append(stampArea);
    const lines=el('div','lv-address-lines');
    lines.append(el('span','lv-pc-address-line','To: future me'));
    if(m.location)lines.append(el('span','lv-pc-address-line',m.location));
    if(m.memoryDate)lines.append(el('span','lv-pc-address-line',formatDate(m.memoryDate)));
    address.append(lines);
    const noteFlip=el('div','lv-ink-flip-line');address.append(noteFlip);
    body.append(message,address);back.append(body);
    const flip=el('button','lv-pc-flip','tap to flip');flip.type='button';
    const photoFlip=el('div','lv-pc-foot');front.append(photoFlip);
    function showSide(photo,focus=false){
      front.hidden=!photo;back.hidden=photo;
      (photo?photoFlip:noteFlip).append(flip);
      flip.setAttribute('aria-label',photo?'Flip postcard to read the note':(videoState?'Flip postcard to see the video':'Flip postcard to see the photo'));
      card.classList.toggle('lv-show-photo',photo);
      if(videoState)syncPlayback(videoState);
      if(focus)flip.focus({preventScroll:true});
    }
    const surfaces=el('div','lv-pc-surfaces');surfaces.append(front,back);
    let turning=false;
    card.addEventListener('click',async ()=>{
      if(turning)return;
      const toPhoto=front.hidden,keepFocus=document.activeElement===flip;
      // An interaction permanently completes the entrance reveal. Never fade it in again.
      card.classList.add('lv-ink-turned');
      if(matchMedia('(prefers-reduced-motion: reduce)').matches||typeof card.animate!=='function'){
        showSide(toPhoto,keepFocus);return;
      }
      turning=true;
      // Turn the entire postcard, including perforated paper or striped trim.
      // Re-randomize the side on every turn so it never feels mechanical.
      const direction=Math.random()<.5?-1:1;
      card.dataset.lastFlipDirection=direction<0?'left':'right';
      card.classList.add('lv-whole-card-turning');
      const tilt=getComputedStyle(card).getPropertyValue('--ink-tilt').trim()||'0deg';
      const angled=y=>({transform:'perspective(950px) rotateZ('+tilt+') rotateY('+y+'deg)'});
      const flat=angled(0),onEdge=angled(90*direction),fromEdge=angled(-90*direction);
      let a,b;
      try{
        a=card.animate([flat,onEdge],{duration:240,easing:'cubic-bezier(.42,.08,.78,.5)',fill:'forwards'});
        await a.finished;
        showSide(toPhoto,keepFocus);
        b=card.animate([fromEdge,{...angled(7*direction),offset:.78},flat],{duration:300,easing:'cubic-bezier(.2,.65,.3,1)',fill:'forwards'});
        a.cancel();await b.finished;
      }catch{showSide(toPhoto,keepFocus)}
      finally{a?.cancel();b?.cancel();card.classList.remove('lv-whole-card-turning');turning=false}
    });
    card.classList.add('lv-ink-postcard');
    if(m.id)card.dataset.memoryId=m.id;
    card.append(surfaces);
    if(postcardSample)card.append(el('figcaption','lv-ink-sample','Sample postcard'));
    showSide(true);box.append(card);
  });
  watchPostcards(box);watchVideos();
}
function resetMemories(){
  const box=$('lv-postcards');if(!box||visibleMemories().length)return;
  postcardMotion?.disconnect();stopVideoObservers();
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
  f.height=sp.type==='track'||sp.type==='episode'?'152':'352';f.loading='eager';f.addEventListener('load',()=>f.dataset.lvEmbedLoaded='true',{once:true});
  f.title='Spotify '+sp.type+(sp.label?': '+sp.label:'');
  f.allow='autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
  return f;
}
// Official Spotify iFrame API. Keep the normal player usable even if
// Spotify's controller script or playback command is unavailable.
let spotifyAPI,spotifyAPIRequest;
function getSpotifyAPI(){
 if(spotifyAPI)return Promise.resolve(spotifyAPI);
 if(spotifyAPIRequest)return spotifyAPIRequest;
 spotifyAPIRequest=new Promise(resolve=>{
  const timer=setTimeout(()=>resolve(null),4500);
  window.onSpotifyIframeApiReady=api=>{spotifyAPI=api;clearTimeout(timer);resolve(api)};
  const script=document.createElement('script');script.src='https://open.spotify.com/embed/iframe-api/v1';script.async=true;
  script.onerror=()=>{clearTimeout(timer);resolve(null)};document.head.append(script);
 });
 return spotifyAPIRequest;
}
let activeSpotifyController=null;
function connectSpotifyKnob(player,frame,sp,knob){
 player.dataset.lvControllerState='loading';
 let controller=null,ready=false,playing=false,attempt=0,feedbackTimer=0,commandPending=false;
 const stage=knob.closest('.lv-vinyl-stage'),rotating=stage?.querySelector('.lv-vinyl-rotating');
 // Exactly one element gets exactly one transform. The motor temporarily
 // overrides the scroll/scrub CSS transform, starting from its existing
 // angle; on stop, commit the identical angle before cancelling the motor.
 const period=1800;let recordMotion=null,startAngle=0;
 const angleFor=key=>parseFloat(stage.style.getPropertyValue(key))||0;
 function stopMotor(){
  if(!recordMotion)return;
  const time=Number(recordMotion.currentTime)||0;
  const angle=startAngle+((time%period)/period)*360-angleFor('--lv-record-scrub');
  stage.style.setProperty('--lv-record-spin',angle.toFixed(5)+'deg');
  recordMotion.cancel();recordMotion=null;
 }
 function syncRecord(){
  if(!stage||!rotating)return;
  const moving=playing&&!reduced.matches&&stage.isConnected;
  if(moving){
   if(stage.dataset.lvRecordPlaying!=='true'){stage.dataset.lvRecordPlaying='true';dispatchEvent(new Event('lv:record-state'))}
   if(!recordMotion&&typeof rotating.animate==='function'){
    startAngle=angleFor('--lv-record-spin')+angleFor('--lv-record-scrub');
    recordMotion=rotating.animate([{transform:'rotate('+startAngle+'deg)'},{transform:'rotate('+(startAngle+360)+'deg)'}],{duration:period,iterations:Infinity,easing:'linear',fill:'both'});
   }
  }else{
   stopMotor();
   if(stage.dataset.lvRecordPlaying!=='false'){stage.dataset.lvRecordPlaying='false';dispatchEvent(new Event('lv:record-state'))}
  }
 }
 const motionPreference=()=>syncRecord();
 reduced.addEventListener?.('change',motionPreference);
 new MutationObserver((_,observer)=>{if(!stage?.isConnected){recordMotion?.cancel();reduced.removeEventListener?.('change',motionPreference);observer.disconnect()}}).observe(stage?.parentElement||player,{childList:true});
 const status=el('p','lv-spotify-status');status.setAttribute('role','status');status.hidden=true;player.append(status);
 knob.setAttribute('aria-label','Turn it up! Play or pause Spotify');knob.setAttribute('aria-pressed','false');
 function fallback(copy){status.textContent=copy;status.hidden=false;}
 function state(on){
  if(playing!==on){commandPending=false;clearTimeout(feedbackTimer)}
  playing=on;knob.setAttribute('aria-pressed',String(on));knob.setAttribute('aria-label',on?'Pause Spotify':'Turn it up! Play Spotify');
  if(on&&!commandPending){status.hidden=true;clearTimeout(feedbackTimer)}
  syncRecord();
 }
 knob.addEventListener('click',()=>{
  if(!ready||!controller){fallback('Tap the play button in Spotify.');return}
  if(commandPending)return;commandPending=true;
  const wasPlaying=playing,serial=++attempt;clearTimeout(feedbackTimer);status.hidden=true;
  try{controller.togglePlay()}catch{commandPending=false;fallback('Tap the play button in Spotify.');return}
  feedbackTimer=setTimeout(()=>{commandPending=false;if(serial===attempt&&playing===wasPlaying)fallback('Use the play or pause button in Spotify.')},3000);
 });
 getSpotifyAPI().then(api=>{
  if(!player.isConnected)return;
  if(!api){player.dataset.lvControllerState='fallback';return}
  const wrapper=el('div','lv-spotify-controlled');wrapper.style.cssText='position:absolute;visibility:hidden;width:100%;pointer-events:none';
  const mount=el('div');wrapper.append(mount);frame.before(wrapper);
  let abandoned=false;
  const timeout=setTimeout(()=>{if(!ready){abandoned=true;controller?.destroy?.();wrapper.remove();player.dataset.lvControllerState='fallback'}},4500);
  try{
   api.createController(mount,{uri:'spotify:'+sp.type+':'+sp.id,width:'100%',height:Number(frame.height)},ctrl=>{
    if(abandoned||!player.isConnected){ctrl.destroy?.();return}
    controller=ctrl;
    ctrl.addListener('ready',()=>{
     if(abandoned||!player.isConnected)return;
     clearTimeout(timeout);ready=true;activeSpotifyController=ctrl;player.dataset.lvControllerState='ready';
     wrapper.style.cssText='width:100%';frame.remove();
     wrapper.dataset.lvEmbedLoaded='true';status.hidden=true;
    });
    ctrl.addListener('playback_started',()=>state(true));
    ctrl.addListener('playback_update',e=>{
     if(typeof e?.data?.isPaused==='boolean'){
      const {position,duration}=e.data;
      const ended=Number.isFinite(position)&&Number.isFinite(duration)&&duration>0&&position>=duration;
      if(e.data.isBuffering&&!ended)return;
      const on=!e.data.isPaused&&!ended;
      if(on!==playing)clearTimeout(feedbackTimer);state(on);
     }
    });
   });
  }catch{clearTimeout(timeout);wrapper.remove();player.dataset.lvControllerState='fallback'}
 });
}
function volumeKnob(){
 const button=el('button','lv-volume-knob');button.type='button';button.setAttribute('aria-label','Turn it up! Spin the decorative volume knob');
 const numbers=Array.from({length:11},(_,i)=>{const a=-135+i*27;return '<g transform="rotate('+a+' 120 120)"><path d="M120 47V54" stroke="#d7dce0" stroke-width="2.7" stroke-linecap="round"/><text x="120" y="67" text-anchor="middle" fill="#e4e5e7" font-size="10" font-weight="700">'+i+'</text></g>'}).join('');
 const letters=[...'TURN IT UP!'].map((letter,i)=>letter===' '?'':'<g transform="rotate('+(-72+i*14.4)+' 120 120)"><text class="lv-volume-letter" style="--letter-delay:'+(i*.073).toFixed(3)+'" x="120" y="29" text-anchor="middle">'+letter+'</text></g>').join('');
 button.innerHTML='<svg viewBox="0 0 240 240" focusable="false" aria-hidden="true"><defs><radialGradient id="lv-volume-ring" cx=".37" cy=".28" r=".76"><stop stop-color="#626771"/><stop offset=".38" stop-color="#23262a"/><stop offset=".74" stop-color="#101215"/><stop offset="1" stop-color="#050607"/></radialGradient><radialGradient id="lv-volume-metal"><stop stop-color="#e5e6e7"/><stop offset=".45" stop-color="#b4b7bb"/><stop offset=".83" stop-color="#e8e9eb"/><stop offset="1" stop-color="#676a70"/></radialGradient><linearGradient id="lv-volume-shine" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#fff" stop-opacity=".85"/><stop offset=".46" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#42464d" stop-opacity=".55"/></linearGradient></defs><g fill="none" transform="translate(0 8)"><circle cx="120" cy="120" r="75" fill="#27282d" stroke="#0007" stroke-width="2"/><circle cx="120" cy="117" r="74" fill="url(#lv-volume-ring)" stroke="#555b60" stroke-width="1.25"/><circle cx="120" cy="117" r="68" stroke="#ffffff29"/><g transform="translate(0 -3)">'+numbers+'</g><g class="lv-volume-rotor"><g class="lv-volume-tap-spin"><circle cx="120" cy="117" r="48" fill="#08090b" stroke="#101010" stroke-width="2"/><circle cx="120" cy="117" r="44" fill="url(#lv-volume-metal)" stroke="#90969b" stroke-width="1.4"/><circle cx="120" cy="117" r="41" stroke="#f4f4f45f" stroke-width="1"/><path d="M120 117L82 96A44 44 0 0 1 140 78Z M120 117L158 139A44 44 0 0 1 100 156Z" fill="url(#lv-volume-shine)"/><circle cx="120" cy="117" r="31" stroke="#ffffff22" stroke-width=".8"/><path d="M120 78v9" stroke="#262a30" stroke-width="4" stroke-linecap="round"/><text x="120" y="121" text-anchor="middle" fill="#22262c" font-family="Arial,sans-serif" font-size="11" font-weight="700" letter-spacing=".6">VOLUME</text></g></g></g>'+letters+'</svg>';
 button.addEventListener('click',()=>{const spin=button.querySelector('.lv-volume-tap-spin');if(!spin)return;spin.getAnimations?.().forEach(a=>a.cancel());if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;spin.animate([{transform:'rotate(0deg)'},{transform:'rotate(22deg)',offset:.45},{transform:'rotate(0deg)'}],{duration:350,easing:'ease-in-out'})});
 return button;
}
function vinylRecord(message=""){
 const stage=el('div','lv-vinyl-stage');stage.setAttribute('aria-label','Lukeverse Records, The Soundtrack to My Life');
 const deck=el('div','lv-vinyl-deck');
 const platter=el('div','lv-vinyl-platter'),record=el('img','lv-vinyl-disc');
 record.src='/lv-vinyl-photo.webp';record.alt='Blue vinyl record with a yellow Lukeverse Records label';record.decoding='async';record.loading='eager';record.fetchPriority='low';
 const rotating=el("div","lv-vinyl-rotating");rotating.append(record);
 if(message){const label=el("div","lv-vinyl-custom-label");label.append(el("span","lv-vinyl-label-brand","LUKEVERSE RECORDS"),el("strong","lv-vinyl-label-message",message),el("span","lv-vinyl-label-rpm","SIDE A · 33⅓ RPM"));label.dataset.length=message.length>42?"long":message.length>22?"medium":"short";rotating.append(label);record.alt="Blue vinyl record";}
 rotating.style.willChange='transform';rotating.style.backfaceVisibility='hidden';platter.append(rotating);deck.append(platter);
 // Drag the actual circular platter. Spotify stays independent.
 platter.tabIndex=0;platter.setAttribute('role','button');platter.setAttribute('aria-label','Scrub the record by dragging or using the arrow keys');
 record.draggable=false;
 let grip=null,offset=0;
 const angle=e=>{const r=platter.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI};
 function spin(delta){offset=(offset+delta)%360;stage.style.setProperty('--lv-record-scrub',offset.toFixed(2)+'deg')}
 platter.addEventListener('pointerdown',e=>{
  if(stage.dataset.lvRecordPlaying==='true'||!e.isPrimary||e.button!==0)return;
  grip={id:e.pointerId,angle:angle(e)};platter.setPointerCapture(e.pointerId);platter.classList.add('lv-record-grabbed');
  if(e.pointerType==='mouse')e.preventDefault();
 });
 platter.addEventListener('pointermove',e=>{
  if(stage.dataset.lvRecordPlaying==='true'||grip?.id!==e.pointerId)return;
  const next=angle(e),delta=((next-grip.angle+540)%360)-180;grip.angle=next;spin(delta);
 });
 const release=e=>{if(grip?.id===e.pointerId){grip=null;platter.classList.remove('lv-record-grabbed')}};
 platter.addEventListener('pointerup',release);platter.addEventListener('pointercancel',release);platter.addEventListener('lostpointercapture',release);
 platter.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Enter',' '].includes(e.key)){e.preventDefault();if(stage.dataset.lvRecordPlaying!=='true')spin(e.key==='ArrowLeft'?-24:24)}});
 const arm=el('img','lv-vinyl-arm');arm.src='/lv-tonearm-photo.webp';arm.alt='';arm.setAttribute('aria-hidden','true');arm.loading='eager';arm.fetchPriority='low';deck.append(arm);stage.append(deck,volumeKnob());
 return stage;
}
let renderedSpotify='';
function renderSpotify(){
  const box=$('lv-spotify');if(!box)return;
  const sp=content.spotify,valid=sp&&SP_TYPES.includes(sp.type)&&/^[A-Za-z0-9]{22}$/.test(sp.id||'');
  const message=typeof content.record?.message==='string'?content.record.message.slice(0,128).trim():'';
  const key=JSON.stringify([valid?sp:null,message]);
  if(key===renderedSpotify)return;
  renderedSpotify=key;activeSpotifyController?.destroy?.();activeSpotifyController=null;box.replaceChildren();
  if(!valid){
    if(window.LV_PREVIEW||window.LV_RECORD_PREVIEW){box.hidden=false;box.dataset.record='true';const player=el('div','lv-spotify-player');player.append(el('div','lv-spotify-kicker','On repeat'),el('div','lv-spotify-placeholder','Spotify player stays here when your playlist is connected.'));box.append(vinylRecord(message),player)}
    else{box.hidden=false;box.dataset.record='true';box.append(vinylRecord(message))}
    return;
  }
  const links=el('div','lv-spotify-links'),open=el('a','lv-spotify-open','Open in Spotify');
  open.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"></path></svg>');
  open.href='https://open.spotify.com/'+sp.type+'/'+encodeURIComponent(sp.id);
  open.target='_blank';open.rel='noopener noreferrer';
  links.append(open);
  const player=el('div','lv-spotify-player'),frame=spotifyFrame(sp),record=vinylRecord(message);
  player.append(el('div','lv-spotify-kicker',sp.label||'On repeat'),frame,links);
  box.hidden=false;box.dataset.record='true';box.append(record,player);
  connectSpotifyKnob(player,frame,sp,record.querySelector('.lv-volume-knob'));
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
    retry.addEventListener('click',()=>$('lv-shared-memory')?location.reload():loadContent());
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
  return {memories:data.memories,facts:data.facts||null,spotify:data.spotify||null,record:data.record||null};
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
let rewarding=false;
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
  message.append(el('p','lv-u-kicker','THE LUKEVERSE · SECRET SKY'),title,el('p','lv-u-note','One little star. A whole universe.'),close);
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
    wrap.remove();rewarding=false;dispatchEvent(new Event("lv:universe-chrome"));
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

  wrap.showModal();dispatchEvent(new Event("lv:universe-chrome"));
  reduced.addEventListener?.('change',syncMotion);
  if(reduced.matches)reveal();
  else if(revisit)openPortal();
  else{
    curtain.lastElementChild.addEventListener('animationend',afterRainbow,{once:true});
    fallback=setTimeout(openPortal,1880);
  }
}
function installDrawnStar(){
  const star=$('lv-pencil-trigger');
  if(!star)return;
  star.hidden=false;
  star.addEventListener('click',()=>rainbow(star));
}

/* ---------------- Boot ---------------- */
const sharedMemory=$('lv-shared-memory');
if(sharedMemory){
  // A sent postcard is its own page. Use exactly the same surfaces, video
  // handling, stamps and full-card physical turn as the scrapbook.
  try{
    const memory=JSON.parse(sharedMemory.textContent);
    if(!shareableId(memory?.id))throw Error('Invalid shared postcard');
    content={memories:[memory],facts:null,spotify:null,record:null};
    renderMemories();
  }catch{
    postcardStatus('This postcard couldn’t load right now.',true);
  }
  return;
}
layoutInstagram();if(postcardSample)renderMemories();installUniverseHome();installDrawnStar();birthday();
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
