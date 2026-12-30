/* Shared journal player: a video is a still Polaroid until the reader chooses play. */
(()=>{'use strict';
const objects=new WeakMap();
const active=new Set();
const update=(stage)=>{
 const video=stage.querySelector('video'),toggle=stage.querySelector('.jr-video-toggle'),sound=stage.querySelector('.jr-video-sound');
 const playing=!video.paused&&!video.ended;stage.classList.toggle('jr-video-playing',playing);
 toggle.setAttribute('aria-label',playing?'Pause video':'Play video');sound.hidden=!playing;
 sound.textContent=video.muted?'♪':'♫';sound.setAttribute('aria-label',video.muted?'Unmute video':'Mute video');
};
async function play(stage){
 const v=stage.querySelector('video'),button=stage.querySelector('.jr-video-toggle');
 if(!v.paused){v.pause();return}
 if(button.disabled)return;
 button.disabled=true;stage.classList.remove('jr-video-error');
 try{
  if(!v.hasAttribute('src')){
   if(v.dataset.src)v.src=v.dataset.src;
   else if(v.dataset.privateSrc){const r=await fetch(v.dataset.privateSrc,{headers:{Authorization:'Bearer '+await window.lvAdminToken()}});if(!r.ok)throw Error('Preview unavailable');const url=URL.createObjectURL(await r.blob());objects.set(v,url);v.src=url}
   else throw Error('Missing source');
  }
  for(const other of active)if(other!==v)other.pause();
  await v.play();
 }catch(e){stage.classList.add('jr-video-error');button.setAttribute('aria-label','Retry video');if(v.error&&v.dataset.src){v.removeAttribute('src');v.load()}}
 finally{button.disabled=false}
}
function wire(stage){
 if(stage.dataset.mediaWired)return;stage.dataset.mediaWired='1';const v=stage.querySelector('video'),toggle=stage.querySelector('.jr-video-toggle'),sound=stage.querySelector('.jr-video-sound');
 if(!v||!toggle||!sound)return;
 toggle.addEventListener('click',e=>{e.stopPropagation();void play(stage)});
 sound.addEventListener('click',e=>{e.stopPropagation();v.muted=!v.muted;update(stage)});
 for(const event of ['play','pause','ended','volumechange'])v.addEventListener(event,()=>{if(event==='play')active.add(v);else if(event==='pause'||event==='ended')active.delete(v);update(stage)});
 v.addEventListener('error',()=>{stage.classList.add('jr-video-error');toggle.setAttribute('aria-label','Retry video')});
 update(stage);
}
const scan=()=>{document.querySelectorAll('.jr-video-stage').forEach(wire);for(const v of active)if(!v.isConnected){v.pause();const url=objects.get(v);if(url){URL.revokeObjectURL(url);objects.delete(v)}active.delete(v)}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const v of active)v.pause()});
if('IntersectionObserver'in window){const io=new IntersectionObserver(entries=>{for(const e of entries)if(!e.isIntersecting)e.target.querySelector('video')?.pause()},{threshold:.05});const watch=()=>document.querySelectorAll('.jr-video-stage:not([data-media-watched])').forEach(s=>{s.dataset.mediaWatched='1';io.observe(s)});new MutationObserver(watch).observe(document.body,{childList:true,subtree:true});watch()}
new MutationObserver(records=>{for(const record of records)for(const node of record.removedNodes){if(node.nodeType!==1)continue;const videos=node.matches('video')?[node]:[...node.querySelectorAll('video')];for(const v of videos){if(v.isConnected)continue;v.pause();const url=objects.get(v);if(url){URL.revokeObjectURL(url);objects.delete(v)}active.delete(v)}}scan()}).observe(document.body,{childList:true,subtree:true});scan();
})();
