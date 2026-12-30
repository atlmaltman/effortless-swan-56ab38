/* Journal memories autoplay silently in their fitted Polaroids, one at a time. */
(()=>{'use strict';
const states=new Map();
let current=null,sequence=0;
// Scope playback to open articles/previews, not their position in the viewport.
const isOpen=s=>s&&s.stage.isConnected&&!s.stage.closest('details:not([open]),[hidden],[aria-hidden="true"]');
const openStates=()=>[...document.querySelectorAll('.jr-video-stage')]
 .map(stage=>states.get(stage)).filter(s=>isOpen(s)&&!s.userPaused&&!s.failed);
const isActive=s=>isOpen(s)&&!document.hidden;
function update(s){
 const playing=!s.video.paused&&!s.video.ended;
 s.stage.classList.toggle('jr-video-playing',playing);
 s.control.setAttribute('aria-label',playing?'Pause video memory':'Play video memory');
}
function fit(s){
 const {video,stage}=s;
 if(video.videoWidth>0&&video.videoHeight>0){
  stage.style.setProperty('--jr-video-ratio',video.videoWidth+' / '+video.videoHeight);
  stage.classList.add('jr-video-has-ratio');
 }
}
// Set both DOM attributes and properties before assigning a source; iOS WebKit
// needs the muted/inline values in place for its native autoplay policy.
function configure(video,active){
 video.defaultMuted=true;video.muted=true;video.playsInline=true;video.controls=false;
 video.setAttribute('muted','');video.setAttribute('playsinline','');video.setAttribute('webkit-playsinline','');
 video.autoplay=active;video.preload=active?'auto':'none';
 if(active)video.setAttribute('autoplay','');else video.removeAttribute('autoplay');
}
function setSource(s,url){
 if(!s.stage.isConnected)return;
 // Keep the native video visible with its own identical poster. Hiding a video
 // until "playing" can cause Safari to refuse automatic playback.
 s.stage.classList.add('jr-video-has-source');
 s.video.src=url;
}
function source(s){
 if(s.video.hasAttribute('src'))return null;
 if(s.video.dataset.src){
  setSource(s,s.video.dataset.src);
  return null;
 }
 if(!s.pending){
  s.pending=(async()=>{
   if(!s.video.dataset.privateSrc)throw Error('Missing source');
   const response=await fetch(s.video.dataset.privateSrc,{headers:{Authorization:'Bearer '+await window.lvAdminToken()}});
   if(!response.ok)throw Error('Preview unavailable');
   const blob=await response.blob();
   if(!s.stage.isConnected)return;
   s.objectURL=URL.createObjectURL(blob);setSource(s,s.objectURL);
  })().finally(()=>{s.pending=null});
 }
 return s.pending;
}
function clearRetry(s){if(s.retry){clearTimeout(s.retry);s.retry=null}}
function stop(){
 const s=current;current=null;sequence++;
 if(s){
  clearRetry(s);s.attempting=false;s.video.loop=false;
  configure(s.video,false);s.video.pause();update(s);
 }
}
function retrySoon(s){
 if(current!==s||!isActive(s)||s.userPaused||s.failed||s.retry||s.attempts>=4)return;
 const delays=[350,800,1600,2500];
 s.retry=setTimeout(()=>{s.retry=null;attempt(s)},delays[Math.min(s.attempts,delays.length-1)]);
}
function attempt(s,{gesture=false}={}){
 if(current!==s||!isActive(s)||s.userPaused||s.failed||!s.video.hasAttribute('src'))return;
 if(s.attempting&&!gesture)return;
 if(!gesture&&s.attempts>=4)return;
 if(!s.video.paused&&!s.video.ended){s.blocked=false;clearRetry(s);return}
 clearRetry(s);
 if(gesture)s.attempts=0;
 const run=sequence,ticket=++s.ticket;
 s.attempting=true;s.blocked=false;s.attempts++;
 configure(s.video,true);
 if(s.video.ended)s.video.currentTime=0;
 let result;
 // No await before play(): a genuine tap elsewhere on the page can unlock
 // the current clip if the browser specifically requires user activation.
 try{result=s.video.play()}catch(error){result=Promise.reject(error)}
 Promise.resolve(result).then(()=>{
  if(current!==s||run!==sequence){if(current!==s)s.video.pause();return}
  if(ticket!==s.ticket)return;
  s.attempting=false;s.blocked=false;clearRetry(s);
 }).catch(()=>{
  if(current!==s||run!==sequence||ticket!==s.ticket)return;
  s.attempting=false;s.blocked=true;
  // A first NotAllowedError or AbortError is not a permanent video failure.
  // Retry when ready or visible, and after an ordinary page interaction.
  retrySoon(s);
 });
}
function start(s,{gesture=false}={}){
 if(!isActive(s))return;
 if(current!==s)stop();
 current=s;
 s.attempts=0;s.blocked=false;s.attempting=false;
 configure(s.video,true);s.video.loop=openStates().length===1;
 const run=++sequence;
 const fail=()=>{
  if(current!==s||run!==sequence)return;
  s.failed=true;s.stage.classList.remove('jr-video-has-source','jr-video-ready');stop();reconcile();
 };
 try{
  const pending=source(s);
  if(pending)pending.then(()=>{if(current===s&&run===sequence)attempt(s,{gesture:false})}).catch(fail);
  else attempt(s,{gesture});
 }catch{fail()}
}
function reconcile(){
 if(document.hidden){stop();return}
 const available=openStates();
 if(current&&available.includes(current)){
  current.video.loop=available.length===1;
  if(current.video.paused&&!current.video.ended&&!current.attempting&&!current.pending)retrySoon(current);
  return;
 }
 if(current)stop();
 if(available.length)start(available[0]);
}
function advance(s){
 if(current!==s)return;
 const available=openStates(),i=available.indexOf(s);
 const next=available.length?available[(i+1+available.length)%available.length]:null;
 if(next){if(next.video.readyState>0)next.video.currentTime=0;start(next)}
 else stop();
}
function visibility(s,value){
 if(value===s.visible)return;
 s.visible=value;
 // Intersection is only a recovery signal for browsers that defer offscreen
 // playback. It never gates initial playback or pauses a scrolling article.
 if(value&&s===current&&s.blocked&&isActive(s)&&!s.userPaused){
  s.attempts=0;attempt(s);
 }
}
function wire(stage){
 if(states.has(stage))return;
 const video=stage.querySelector('video');if(!video)return;
 const control=document.createElement('button');control.type='button';control.className='jr-video-hit';
 control.setAttribute('aria-label','Play video memory');stage.append(control);
 const s={stage,video,control,visible:false,userPaused:false,failed:false,blocked:false,attempting:false,attempts:0,ticket:0,retry:null,pending:null,objectURL:null};
 states.set(stage,s);
 const poster=stage.querySelector('.jr-video-poster');
 if(poster?.getAttribute('src'))video.poster=poster.getAttribute('src');
 configure(video,false);
 const ready=()=>{
  fit(s);stage.classList.add('jr-video-ready');
  if(current===s&&video.paused&&!s.attempting&&!s.userPaused){s.attempts=0;attempt(s)}
 };
 video.addEventListener('loadedmetadata',()=>fit(s));
 video.addEventListener('resize',()=>fit(s));
 video.addEventListener('loadeddata',ready);
 video.addEventListener('canplay',ready);
 video.addEventListener('playing',()=>{
  if(current!==s){video.pause();return}
  stage.classList.add('jr-video-ready');s.blocked=false;s.attempting=false;s.attempts=0;clearRetry(s);update(s);
 });
 video.addEventListener('play',()=>update(s));
 video.addEventListener('pause',()=>{update(s);if(current===s&&!video.ended)retrySoon(s)});
 video.addEventListener('ended',()=>{update(s);advance(s)});
 video.addEventListener('error',()=>{
  stage.classList.remove('jr-video-has-source','jr-video-ready');s.failed=true;
  if(current===s){stop();reconcile()}
 });
 control.addEventListener('click',e=>{
  e.stopPropagation();
  if(current===s&&!video.paused){s.userPaused=true;stop();reconcile();return}
  s.userPaused=false;s.failed=false;
  if(video.error){
   video.removeAttribute('src');video.load();
   if(s.objectURL){URL.revokeObjectURL(s.objectURL);s.objectURL=null}
  }
  if(isActive(s))start(s,{gesture:true});
 });
 fit(s);update(s);
 observer?.observe(stage);
}
const observer='IntersectionObserver'in window?new IntersectionObserver(entries=>{
 for(const e of entries){const s=states.get(e.target);if(s)visibility(s,e.isIntersecting&&e.intersectionRatio>0)}
 reconcile();
},{threshold:[0,.05]}):null;
function scan(){
 for(const [stage,s] of states){
  if(stage.isConnected)continue;
  if(s===current)stop();
  clearRetry(s);s.video.pause();observer?.unobserve(stage);
  if(s.objectURL)URL.revokeObjectURL(s.objectURL);
  states.delete(stage);
 }
 document.querySelectorAll('.jr-video-stage').forEach(wire);
 reconcile();
}
// The homepage keeps journal stories in closed <details> elements. Start as
// soon as one opens, before scrolling, and stop again when it closes.
document.addEventListener('toggle',scan,true);
function wake(){
 if(current&&current.blocked&&isActive(current)&&!current.userPaused){
  current.attempts=0;attempt(current);
 }else reconcile();
}
document.addEventListener('visibilitychange',wake);
window.addEventListener('pageshow',wake);
for(const event of ['pointerup','touchend','click']){
 document.addEventListener(event,e=>{
  if(e.target?.closest?.('.jr-video-hit'))return;
  if(current&&current.blocked&&current.video.paused&&!current.userPaused&&!current.failed&&isActive(current)){
   attempt(current,{gesture:true});
  }
 },{capture:true,passive:true});
}
new MutationObserver(scan).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','hidden','aria-hidden']});
scan();
})();
