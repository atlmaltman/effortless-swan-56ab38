/* Journal memories autoplay silently in their own fitted Polaroids, one at a time. */
(()=>{'use strict';
const states=new Map();
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let current=null,sequence=0;
const visibleStates=()=>[...document.querySelectorAll('.jr-video-stage')]
 .map(stage=>states.get(stage)).filter(s=>s&&s.visible&&!s.userPaused&&!s.failed);
const isActive=s=>s&&s.stage.isConnected&&!document.hidden;
function update(s){
 const playing=!s.video.paused&&!s.video.ended;
 s.stage.classList.toggle('jr-video-playing',playing);
 s.control.setAttribute('aria-label',playing?'Pause video memory':'Play video memory');
}
function fit(s){
 const {video,stage}=s;
 // The poster provides the right intrinsic size even before a clip is fetched.
 // Only use metadata once it is available, instead of a guessed 4:3 rectangle.
 if(video.videoWidth>0&&video.videoHeight>0){
  stage.style.setProperty('--jr-video-ratio',video.videoWidth+' / '+video.videoHeight);
  stage.classList.add('jr-video-has-ratio');
 }
}
async function source(s){
 if(s.video.hasAttribute('src'))return;
 if(!s.pending){
  s.pending=(async()=>{
   if(s.video.dataset.src){
    if(s.stage.isConnected)s.video.src=s.video.dataset.src;
   }else if(s.video.dataset.privateSrc){
    const response=await fetch(s.video.dataset.privateSrc,{headers:{Authorization:'Bearer '+await window.lvAdminToken()}});
    if(!response.ok)throw Error('Preview unavailable');
    const blob=await response.blob();
    if(!s.stage.isConnected)return;
    s.objectURL=URL.createObjectURL(blob);s.video.src=s.objectURL;
   }else throw Error('Missing source');
  })().finally(()=>{s.pending=null});
 }
 await s.pending;
}
function stop(){
 sequence++;
 if(current){current.video.loop=false;current.video.pause();current=null}
}
async function start(s,{manual=false}={}){
 if(!isActive(s))return;
 if(current!==s)stop();
 current=s;s.manual=manual;
 const run=++sequence;
 try{
  s.video.muted=true;s.video.defaultMuted=true;s.video.playsInline=true;
  await source(s);
  if(run!==sequence||current!==s||!isActive(s))return;
  s.video.loop=!reduce.matches&&visibleStates().length===1;
  if(s.video.ended)s.video.currentTime=0;
  await s.video.play();
  if(current!==s)s.video.pause();
 }catch{
  if(run!==sequence||current!==s)return;
  // Leave the original poster in place if a browser blocks autoplay or a clip can't load.
  s.failed=true;s.stage.classList.remove('jr-video-ready');stop();reconcile();
 }
}
function reconcile(){
 if(document.hidden){stop();return}
 if(reduce.matches){if(current&&!current.manual)stop();return}
 const available=visibleStates();
 if(current&&available.includes(current)){
  current.video.loop=available.length===1;
  return;
 }
 if(current)stop();
 if(available.length)void start(available[0]);
}
function advance(s){
 if(current!==s)return;
 if(reduce.matches){stop();return}
 const available=visibleStates(),i=available.indexOf(s);
 const next=available.length?available[(i+1+available.length)%available.length]:null;
 if(next){if(next.video.readyState>0)next.video.currentTime=0;void start(next)}
 else stop();
}
function visibility(s,value){
 if(value===s.visible)return;
 s.visible=value;
 if(value)s.failed=false;
 // Videos never continue playing out of view, even when scrolled in a carousel.
 if(!value&&s===current)stop();
}
function wire(stage){
 if(states.has(stage))return;
 const video=stage.querySelector('video');if(!video)return;
 // A transparent hit area makes pause/resume keyboard accessible without player chrome.
 const control=document.createElement('button');control.type='button';control.className='jr-video-hit';
 control.setAttribute('aria-label','Play video memory');stage.append(control);
 const s={stage,video,control,visible:false,userPaused:false,failed:false,manual:false,pending:null,objectURL:null};
 states.set(stage,s);
 video.muted=true;video.defaultMuted=true;video.playsInline=true;video.controls=false;
 video.addEventListener('loadedmetadata',()=>fit(s));
 video.addEventListener('resize',()=>fit(s));
 video.addEventListener('loadeddata',()=>stage.classList.add('jr-video-ready'));
 video.addEventListener('playing',()=>{if(current!==s){video.pause();return}stage.classList.add('jr-video-ready');update(s)});
 video.addEventListener('play',()=>update(s));
 video.addEventListener('pause',()=>update(s));
 video.addEventListener('ended',()=>{update(s);advance(s)});
 video.addEventListener('error',()=>{
  stage.classList.remove('jr-video-ready');s.failed=true;
  if(current===s){stop();reconcile()}
 });
 control.addEventListener('click',e=>{
  e.stopPropagation();
  if(current===s&&!video.paused){s.userPaused=true;stop();reconcile();return}
  s.userPaused=false;s.failed=false;
  // Retry a failed source only when the reader explicitly taps the memory.
  if(video.error){
   video.removeAttribute('src');video.load();
   if(s.objectURL){URL.revokeObjectURL(s.objectURL);s.objectURL=null}
  }
  if(isActive(s))void start(s,{manual:true});
 });
 fit(s);update(s);
 observer?.observe(stage);
}
function inViewport(stage){
 const r=stage.getBoundingClientRect();
 return r.width>0&&r.height>0&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth;
}
const observer='IntersectionObserver'in window?new IntersectionObserver(entries=>{
 for(const e of entries){const s=states.get(e.target);if(s)visibility(s,e.isIntersecting&&e.intersectionRatio>0)}
 reconcile();
},{threshold:[0,.05]}):null;
function scan(){
 for(const [stage,s] of states){
  if(stage.isConnected)continue;
  if(s===current)stop();
  s.video.pause();observer?.unobserve(stage);
  if(s.objectURL)URL.revokeObjectURL(s.objectURL);
  states.delete(stage);
 }
 document.querySelectorAll('.jr-video-stage').forEach(wire);
 if(!observer){for(const s of states.values())visibility(s,inViewport(s.stage));reconcile()}
}
if(!observer){window.addEventListener('scroll',scan,{passive:true});window.addEventListener('resize',scan)}
document.addEventListener('visibilitychange',reconcile);
reduce.addEventListener?.('change',reconcile);
new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});
scan();
})();
