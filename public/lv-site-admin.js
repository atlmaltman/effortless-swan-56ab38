/* The Lukeverse — site content admin (Memories, Personal facts, Spotify).
   Lives inside the existing Journal admin dialog and only appears after the authorized Firebase sign-in.
   Every change is re-verified on the server with the admin's Firebase ID token. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const dash=$('ja-dash');if(!dash)return;
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function btn(parent,label,fn,secondary=true){const b=el('button',secondary?'ja-secondary':'',label);b.type='button';b.onclick=fn;parent.append(b);return b}
function field(parent,label,input){const l=el('label','',label);l.append(input);parent.append(l);return input}
function input(value,{max=200,type='text',placeholder=''}={}){const i=el('input');i.type=type;i.value=value||'';if(type!=='date')i.maxLength=max;i.placeholder=placeholder;return i}
function area(value,{max=2000,rows=4}={}){const t=el('textarea');t.rows=rows;t.maxLength=max;t.value=value||'';return t}

async function api(path,{method='GET',json,form,raw,timeout=0}={}){
  if(typeof window.lvAdminToken!=='function')throw Error('Sign in first.');
  const headers={Authorization:'Bearer '+await window.lvAdminToken()};let body;
  if(raw){body=raw;headers['Content-Type']='application/octet-stream';}else if(form)body=form;else if(json!==undefined){headers['Content-Type']='application/json';body=JSON.stringify(json)}
  const controller=timeout?new AbortController():null,timer=controller?setTimeout(()=>controller.abort(),timeout):null;
  try{const r=await fetch('/api/site-content'+path,{method,headers,body,signal:controller?.signal});
  const data=await r.json().catch(()=>({}));
  if(!r.ok){const error=Error(data.error||'Request failed ('+r.status+').');error.status=r.status;throw error}return data;}catch(e){if(e.name==='AbortError')throw Error('Upload request timed out. You can retry without starting over.');throw e}finally{if(timer)clearTimeout(timer)}
}
const refreshPublic=()=>window.LVExperience?.reloadContent();
async function current(){const r=await fetch('/api/site-content',{cache:'no-store'});if(!r.ok)throw Error('Could not load site content ('+r.status+').');return r.json()}

/* ---------- Tabs ---------- */
let built=false,panels={},tabs={};
function build(){
  if(built)return;built=true;
  const head=dash.querySelector('.ja-top');
  const journal=el('div','lv-tab-panel');journal.id='lv-tab-journal';
  [...dash.children].filter(c=>c!==head).forEach(c=>journal.append(c));
  const bar=el('div','lv-tabs');bar.setAttribute('role','tablist');bar.setAttribute('aria-label','What to edit');
  dash.append(bar,journal);panels.journal=journal;
  for(const [key,label,make] of [['journal','Journal',null],['memories','Memories',memoriesPanel],['facts','Personal facts',factsPanel],['spotify','Spotify',spotifyPanel]]){
    const t=el('button','',label);t.type='button';t.setAttribute('role','tab');t.id='lv-tab-'+key+'-btn';bar.append(t);tabs[key]=t;
    if(make){const p=el('div','lv-tab-panel lv-admin');p.id='lv-tab-'+key;p.hidden=true;dash.append(p);panels[key]=p;p._make=make}
    panels[key].setAttribute('role','tabpanel');panels[key].setAttribute('aria-labelledby',t.id);
    t.onclick=()=>select(key);
  }
  select('journal');
}
function select(key){
  for(const k in panels){const on=k===key;panels[k].hidden=!on;tabs[k].setAttribute('aria-selected',String(on));tabs[k].tabIndex=on?0:-1}
  const p=panels[key];if(p._make&&!p._ready){p._ready=true;p._make(p)}else if(p._refresh)p._refresh();
}

/* ---------- Memories ---------- */
const CARD_RATIO=1.5,IMAGE_LIMIT=1.5*1024*1024;
async function cropSource(file){
  if(file.size>40*1024*1024)throw Error(file.name+' is over 40 MB.');
  const url=URL.createObjectURL(file);
  try{const image=new Image();image.src=url;await image.decode();return image}
  catch{throw Error('Could not open '+file.name+'. Try JPG, PNG or WebP.')}
  finally{URL.revokeObjectURL(url)}
}
const DEFAULT_FRAME={fit:'contain',x:50,y:50,zoom:1};
function applyFrame(media,frame){
 media.style.objectFit=frame.fit;media.style.objectPosition=frame.x+'% '+frame.y+'%';media.style.transformOrigin=frame.x+'% '+frame.y+'%';media.style.transform='scale('+frame.zoom+')';
}
function frameEditor(host,media,initial=DEFAULT_FRAME){
 const stage=el('div','lv-media-frame-preview');stage.append(media);host.append(stage);
 const controls=el('div','lv-crop-controls');host.append(controls);
 const fit=el('select');for(const [value,label] of [['cover','Fill postcard (crop edges)'],['contain','Fit whole image/video']]){const o=el('option','',label);o.value=value;fit.append(o)}fit.value=initial.fit||'contain';field(controls,'Framing',fit);
 const range=(label,min,max,value,step)=>{const sl=el('input');sl.type='range';sl.min=min;sl.max=max;sl.step=step;sl.value=value;return field(controls,label,sl)};
 const x=range('Horizontal position',0,100,initial.x??50,1),y=range('Vertical position',0,100,initial.y??50,1),z=range('Zoom',1,3,initial.zoom??1,.01);
 const frame=()=>({fit:fit.value,x:+x.value,y:+y.value,zoom:+z.value});
 const draw=()=>applyFrame(media,frame());[fit,x,y,z].forEach(i=>i.addEventListener(i===fit?'change':'input',draw));
 let start;stage.addEventListener('pointerdown',e=>{if(e.button!==0)return;start={id:e.pointerId,x:e.clientX,y:e.clientY,fx:+x.value,fy:+y.value,bounds:stage.getBoundingClientRect()};stage.setPointerCapture(e.pointerId)});
 stage.addEventListener('pointermove',e=>{if(start?.id!==e.pointerId)return;x.value=Math.max(0,Math.min(100,start.fx-(e.clientX-start.x)*100/start.bounds.width));y.value=Math.max(0,Math.min(100,start.fy-(e.clientY-start.y)*100/start.bounds.height));draw()});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(type,()=>start=null);
 btn(controls,'Reset framing',()=>{fit.value='contain';x.value=50;y.value=50;z.value=1;draw()});draw();return frame;
}
async function photoBlob(img){
 const canvas=document.createElement('canvas');let scale=Math.min(1,1500/Math.max(img.naturalWidth,img.naturalHeight));
 for(let i=0;i<8;i++){canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));let ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);const blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',Math.max(.56,.9-i*.05)));if(blob&&blob.size<=IMAGE_LIMIT)return {blob,width:canvas.width,height:canvas.height};scale*=.85}
 throw Error('Could not prepare this photo. Try a smaller file.');
}
function cropEditor(host,file,img,onSave,onSkip){
 host.replaceChildren(el('h4','','Frame your postcard'),el('p','lv-hint','Drag to position, choose Fit or Fill, or zoom. Your original framing remains editable.'));const frame=frameEditor(host,img,{...DEFAULT_FRAME,fit:'cover'});
 const actions=el('div','lv-row');btn(actions,'Save photo & framing',()=>onSave(async()=>({...await photoBlob(img),mediaFrame:frame()})),false);btn(actions,'Skip photo',onSkip);host.append(actions);
}
const VIDEO_CHUNK=2*1024*1024,VIDEO_MAX=12*1024*1024,VIDEO_SOURCE_MAX=150*1024*1024,CLIP_MAX=15;
const stripeColor=(v,fallback)=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():fallback;
const DESIGNS=[['classic','Original'],['scalloped','Vintage wavy'],['airmail','Retro airmail']];
function designPicker(host,m){
  const label=el('label','','Postcard design');const select=el('select');
  for(const [id,name] of DESIGNS){const option=el('option','',name);option.value=id;select.append(option)}
  select.value=DESIGNS.some(([id])=>id===m.design)?m.design:'classic';
  label.append(select);host.append(label);
  const mini=el('div','lv-design-swatch');const photo=el('img');photo.src=m.src;photo.alt='Postcard design preview';applyFrame(photo,m.mediaFrame||DEFAULT_FRAME);
  const text=el('span','lv-design-swatch-title',m.location||'Greetings from The Lukeverse');mini.append(photo,text);host.append(mini);
  const colors=el('div','lv-stripe-controls');host.append(colors);
  const colorA=el('input');colorA.type='color';colorA.value=stripeColor(m.stripeA,'#a9444b');
  const colorB=el('input');colorB.type='color';colorB.value=stripeColor(m.stripeB,'#365b79');
  field(colors,'First stripe color',colorA);field(colors,'Second stripe color',colorB);
  const reset=btn(colors,'Reset original stripes',()=>{colorA.value='#a9444b';colorB.value='#365b79';update()});
  const update=()=>{mini.dataset.design=select.value;colors.hidden=select.value!=='airmail';mini.style.setProperty('--lv-stripe-a',colorA.value);mini.style.setProperty('--lv-stripe-b',colorB.value)};
  [select,colorA,colorB].forEach(control=>control.addEventListener(control===select?'change':'input',update));update();
  return {select,colorA,colorB};
}
function stampPicker(host,m){
  const stamps=window.LVPostcardStamps||{};const options=["peach","celestial","elmo","skylar","pets","christmas","birthday","pride","adventure"].filter(id=>stamps[id]).map(id=>[id,stamps[id]]);
  const label=el('label','','Stamp design'),select=el('select');
  const labels={peach:'Georgia peach',celestial:'Celestial mail',pets:'Elmo & Skylar',elmo:'Elmo',skylar:'Skylar',christmas:'Christmas with Elmo & Skylar',birthday:'Birthday',pride:'Pride',adventure:'Adventure'};
  for(const [id] of options){const option=el('option','',labels[id]);option.value=id;select.append(option)}
  select.value=labels[m.stamp]?m.stamp:'peach';label.append(select);host.append(label);
  const preview=el('div','lv-stamp-picker-preview');const stamp=el('div','lv-pc-stamp');stamp.setAttribute('role','img');const frame=el('div','lv-stamp-outline');frame.append(stamp);preview.append(frame);host.append(preview);
  const update=()=>{const choice=window.LVPostcardStamps?.[select.value];if(choice){stamp.innerHTML=choice.html.replaceAll("lv-heart-stamp","lv-heart-preview-"+m.id);stamp.setAttribute('aria-label',choice.label)}};
  select.addEventListener('change',update);update();return select;
}
function isVideo(file){return file.type.startsWith('video/')||/\.(mp4|mov|webm)$/i.test(file.name)}
function waitMedia(video,event,ready,ms=30000){
 if(ready())return Promise.resolve();const events=Array.isArray(event)?event:[event];
 return new Promise((resolve,reject)=>{const done=()=>{clearTimeout(timer);clearInterval(poll);for(const name of events)video.removeEventListener(name,check);video.removeEventListener('error',bad)};const check=()=>{if(ready()){done();resolve()}};const bad=()=>{done();reject(Error('This video cannot be decoded. Try an H.264 MP4 or a compatible MOV.'))};const timer=setTimeout(()=>{done();reject(Error('Video could not load in time. Keep this screen open, or try an MP4.'))},ms);const poll=setInterval(check,100);for(const name of events)video.addEventListener(name,check);video.addEventListener('error',bad,{once:true});check()});
}
async function openVideo(file,host){
 if(file.size>VIDEO_SOURCE_MAX)throw Error('Choose a video under 150 MB, or trim it in Photos first.');
 if(!/\.(mp4|mov|webm)$/i.test(file.name)&&!['video/mp4','video/quicktime','video/webm'].includes(file.type))throw Error('Use an MP4, MOV or WebM video.');
 const url=URL.createObjectURL(file),video=el('video','lv-video-preview');video.muted=true;video.defaultMuted=true;video.playsInline=true;video.controls=true;video.preload='auto';video.setAttribute('playsinline','');video.setAttribute('muted','');
 const dispose=()=>{video.pause();video.removeAttribute('src');video.load();URL.revokeObjectURL(url)};
 // Mount before requesting metadata: detached videos and loadeddata-only waits
 // are unreliable when iOS is in Low Power or Low Data mode.
 host.replaceChildren(el('p','lv-hint','Opening your clip… if needed, tap Play to wake the preview.'),video);video.src=url;video.load();
 try{await waitMedia(video,'loadedmetadata',()=>video.videoWidth>0&&Number.isFinite(video.duration)&&video.duration>0);return {video,dispose,session:{id:crypto.randomUUID(),next:0,encoded:null,key:''}}}
 catch(e){dispose();throw e}
}
async function seekFrame(video,time){
 const target=Math.max(0,Math.min(time,Math.max(0,video.duration-.04)));
 if(Math.abs(video.currentTime-target)>.035||video.readyState<2){
  const wait=waitMedia(video,['seeked','loadeddata','canplay','timeupdate'],()=>!video.seeking&&video.readyState>=2&&Math.abs(video.currentTime-target)<.12,20000);
  video.currentTime=target;
  await wait;
 }
 if(video.readyState<2)await waitMedia(video,['loadeddata','canplay','timeupdate'],()=>video.readyState>=2,20000);
}
async function videoPoster(video,time){
 video.pause();await seekFrame(video,time);
 const canvas=document.createElement('canvas'),scale=Math.min(1,1080/Math.max(video.videoWidth,video.videoHeight));
 canvas.width=Math.max(1,Math.round(video.videoWidth*scale));canvas.height=Math.max(1,Math.round(video.videoHeight*scale));
 const ctx=canvas.getContext('2d');ctx.drawImage(video,0,0,canvas.width,canvas.height);
 const blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',.86));if(!blob)throw Error('Unable to capture the video cover. Choose another frame.');return {blob,width:canvas.width,height:canvas.height};
}
function trimEditor(host,video){
 const trim=el('div','lv-trim-controls');const start=el('input'),end=el('input'),cover=el('input');for(const a of [start,end,cover]){a.type='range';a.min=0;a.step=.1;a.max=video.duration}
 start.value=0;end.value=Math.min(CLIP_MAX,video.duration);cover.value=0;
 const readout=el('p','lv-hint'),label=el('p','lv-hint','Choose up to 15 seconds, then pick a frame for the postcard cover.');
 field(trim,'Start time',start);field(trim,'End time',end);field(trim,'Cover frame',cover);trim.append(readout);
 let previewing=false;const update=()=>{cover.min=start.value;cover.max=end.value;cover.value=Math.max(+start.value,Math.min(+end.value,+cover.value));readout.textContent=(+start.value).toFixed(1)+'s – '+(+end.value).toFixed(1)+'s · '+(+end.value-+start.value).toFixed(1)+' seconds · Cover '+(+cover.value).toFixed(1)+'s'};
 const seek=()=>{previewing=false;video.pause();video.currentTime=Math.min(+cover.value,video.duration-.04)};
 start.addEventListener('input',()=>{start.value=Math.min(+start.value,video.duration-.25);end.value=Math.max(+start.value+.25,Math.min(+end.value,+start.value+CLIP_MAX,video.duration));if(+end.value>video.duration)end.value=video.duration;cover.value=start.value;update();seek()});
 end.addEventListener('input',()=>{end.value=Math.max(+start.value+.25,Math.min(+end.value,+start.value+CLIP_MAX,video.duration));update();seek()});
 cover.addEventListener('input',()=>{update();seek()});
 const preview=btn(trim,'Preview selected clip',()=>{previewing=true;video.currentTime=+start.value;video.play().catch(()=>{})});
 const capture=btn(trim,'Use current frame as cover',()=>{cover.value=Math.max(+start.value,Math.min(+end.value,video.currentTime));update();video.pause();previewing=false});
 video.addEventListener('timeupdate',()=>{if(previewing&&video.currentTime>=+end.value-.03){video.pause();previewing=false;video.currentTime=+start.value}});
 update();host.append(label,trim);return {read:()=>({start:+start.value,end:+end.value,cover:+cover.value}),stop:()=>{previewing=false;video.pause()}};
}
async function encodeClip(file,video,clip,status){
 const duration=clip.end-clip.start;if(duration<=0||duration>CLIP_MAX+.001)throw Error('Choose up to 15 seconds.');
 if(clip.start<.05&&clip.end>=video.duration-.05&&file.size<=VIDEO_MAX&&video.duration<=CLIP_MAX+.05)return file;
 if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)throw Error('This browser cannot trim videos directly. Trim to 15 seconds in Photos, then upload the shorter clip.');
 const canvas=document.createElement('canvas'),scale=Math.min(1,720/Math.max(video.videoWidth,video.videoHeight));
 canvas.width=Math.max(2,Math.floor(video.videoWidth*scale/2)*2);canvas.height=Math.max(2,Math.floor(video.videoHeight*scale/2)*2);const ctx=canvas.getContext('2d');
 await seekFrame(video,clip.start);ctx.drawImage(video,0,0,canvas.width,canvas.height);
 const stream=canvas.captureStream(24);const candidates=['video/mp4;codecs=avc1.42E01E','video/mp4','video/webm;codecs=vp8','video/webm'];
 let recorder;
 for(const mimeType of candidates){if(MediaRecorder.isTypeSupported?.(mimeType)){try{recorder=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:1800000});break}catch{}}}
 if(!recorder){stream.getTracks().forEach(t=>t.stop());throw Error('Video trimming is unavailable in this browser. Trim in Photos and try again.')}
 let frame=0,timer=0,parts=[],settled=false;
 return await new Promise((resolve,reject)=>{
  function cleanup(){cancelAnimationFrame(frame);clearTimeout(timer);video.pause();stream.getTracks().forEach(t=>t.stop());document.removeEventListener('visibilitychange',onVisibility);video.removeEventListener('ended',finish)}
  function abort(message){if(settled)return;settled=true;try{if(recorder.state!=='inactive')recorder.stop()}catch{}cleanup();reject(Error(message))}
  function finish(){if(settled)return;cancelAnimationFrame(frame);video.pause();if(recorder.state!=='inactive')recorder.stop()}
  function onVisibility(){if(document.hidden)abort('The editor went into the background. Keep this screen open and try again.')}
  recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
  recorder.onerror=()=>abort('The browser could not encode this clip. Try a shorter clip or export one in Photos.');
  recorder.onstop=()=>{if(settled)return;settled=true;cleanup();const blob=new Blob(parts,{type:recorder.mimeType||parts[0]?.type||'video/mp4'});if(blob.size<16||blob.size>VIDEO_MAX){reject(Error('The edited clip is too large or empty. Choose a shorter clip.'));return}resolve(blob)};
  const tick=()=>{if(settled)return;if(video.currentTime>=clip.end-.015||video.ended){finish();return}if(video.readyState>=2)ctx.drawImage(video,0,0,canvas.width,canvas.height);status.textContent='Preparing your '+duration.toFixed(1)+'s clip… '+Math.min(99,Math.round((video.currentTime-clip.start)/duration*100))+'%';frame=requestAnimationFrame(tick)};
  document.addEventListener('visibilitychange',onVisibility);video.addEventListener('ended',finish);
  timer=setTimeout(()=>abort('Video preparation timed out. Keep the editor open and retry.'),(duration+25)*1000);
  try{recorder.start(1000);video.play().then(tick).catch(()=>abort('Could not play the preview while trimming. Try a compatible MP4.'))}catch{abort('Unable to start video trimming. Try a compatible MP4.')}
 });
}
async function retryVideo(fn,status,label){
 for(let i=0;i<3;i++){try{return await fn()}catch(e){if(i===2||(e.status&&e.status<500&&e.status!==408&&e.status!==429))throw e;status.textContent=label+' · retry '+(i+1)+' of 2';await new Promise(r=>setTimeout(r,800*(i+1)))}}
}
async function saveVideo(file,video,status,frame,clip,session){
 const key=JSON.stringify(clip);
 if(session.key!==key){if(session.next>0){await api('/video-upload-v2/'+session.id,{method:'DELETE',timeout:15000}).catch(()=>{});session.id=crypto.randomUUID();session.next=0}session.key=key;session.encoded=null}
 const poster=await videoPoster(video,clip.cover);
 const data=session.encoded||(session.encoded=await encodeClip(file,video,clip,status));
 for(let i=session.next;i<Math.ceil(data.size/VIDEO_CHUNK);i++){
  const start=i*VIDEO_CHUNK;status.textContent='Uploading video… '+Math.round(start/data.size*100)+'%';
  await retryVideo(()=>api('/video-upload-v2/'+session.id+'/'+i,{method:'PUT',raw:data.slice(start,start+VIDEO_CHUNK),timeout:60000}),status,'Uploading video');session.next=i+1;
 }
 status.textContent='Saving video postcard…';const form=new FormData();form.append('poster',poster.blob,'cover.jpg');form.append('uploadId',session.id);form.append('size',String(data.size));form.append('width',String(poster.width));form.append('height',String(poster.height));form.append('mediaFrame',JSON.stringify(frame));
 try{const r=await retryVideo(()=>api('/memories/video-v2',{method:'POST',form,timeout:60000}),status,'Saving video');session.saved=true;return r}catch(e){if(e.message.includes('incomplete'))session.next=0;throw e}
}
const SHARE_CURSOR='lv-next-memory-share';
const PUBLIC_SITE='https://effortless-swan-56ab38.netlify.app';
function postcardSharing(holder){
  const details=el('details','lv-memory-share');details.id='lv-memory-share';details.hidden=true;
  details.append(el('summary','','Share a postcard'));
  const panel=el('div','lv-memory-share-panel');
  panel.append(el('p','lv-memory-share-help','Pick the postcard that appears in the link preview. Videos use their saved cover frame. After you share or copy it, the next postcard is ready.'));
  const stage=el('div','lv-memory-share-stage'),photo=el('img');photo.loading='lazy';
  stage.append(photo);panel.append(stage);
  const controls=el('div','lv-memory-share-controls'),current=el('div','lv-memory-share-label');
  current.setAttribute('aria-live','polite');
  const prev=btn(controls,'Previous',()=>move(-1));
  controls.append(current);
  const next=btn(controls,'Next',()=>move(1));
  const actions=el('div','lv-memory-share-actions');
  const go=btn(actions,'Share postcard',()=>share(),false);go.className='lv-memory-share-primary';
  btn(actions,'Copy link',()=>copy(url()));
  const status=el('p','lv-memory-share-status');status.setAttribute('role','status');
  const manual=el('input','lv-memory-share-manual');manual.type='url';manual.readOnly=true;manual.hidden=true;
  manual.setAttribute('aria-label','Postcard URL');
  panel.append(controls,actions,status,manual);details.append(panel);holder.append(details);
  let photos=[],index=0,selected='';
  try{selected=localStorage.getItem(SHARE_CURSOR)||''}catch{}
  const url=()=>new URL('/memory/'+encodeURIComponent(photos[index].id),PUBLIC_SITE).href;
  function draw(){
    const m=photos[index];if(!m)return;
    selected=m.id;photo.src=m.src;photo.alt=m.location?'Postcard from '+m.location:'Postcard photo';
    current.textContent=(m.location||'Postcard')+' · '+(index+1)+' of '+photos.length;
    prev.hidden=next.hidden=photos.length<2;manual.hidden=true;status.textContent='';
  }
  function move(delta){index=(index+delta+photos.length)%photos.length;draw()}
  function done(id,msg){
    if(photos[index]?.id===id)move(1);
    try{localStorage.setItem(SHARE_CURSOR,selected)}catch{}
    status.textContent=msg;
  }
  async function copy(u){
    const id=photos[index].id;
    try{await navigator.clipboard.writeText(u);done(id,'Postcard link copied.')}
    catch{manual.value=u;manual.hidden=false;manual.focus();manual.select();status.textContent='Copy the selected link.'}
  }
  async function share(){
    const u=url(),id=photos[index].id;
    if(navigator.share){
      try{await navigator.share({url:u});done(id,'Next postcard ready.');return}
      catch(e){if(e.name==='AbortError')return}
    }
    if(photos[index]?.id===id)await copy(u);
  }
  return items=>{
    photos=items.filter(m=>m.src&&typeof m.id==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(m.id));
    details.hidden=!photos.length;
    if(!photos.length){photo.removeAttribute('src');details.open=false;return}
    index=Math.max(0,photos.findIndex(m=>m.id===selected));draw();
  };
}

function memoriesPanel(p){
  p.append(el('h3','','Memories I’ve Made'),el('p','lv-hint','Create your own postcards for the Instagram section. Choose a photo or short video, pick a postcard design, write a personal message for the back, and add the location and date for the postmark. All text is optional. Use the arrows to set the order.'));
  const status=el('p','lv-admin-status');status.setAttribute('role','status');
  const up=el('input');up.type='file';up.accept='image/jpeg,image/png,image/webp,image/heic,image/*,video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm';up.multiple=true;
  field(p,'Add photos or videos (choose up to 15 seconds per clip)',up);const crop=el('div','lv-crop-editor');crop.hidden=true;p.append(crop,status);
  const drawShare=postcardSharing(p);
  const list=el('div','lv-mem-list');p.append(list);
  let items=[],busy=false,pending=[],cropVersion=0;
  const setBusy=v=>{busy=v;p.querySelectorAll('button,input,textarea,select').forEach(x=>x.disabled=v)};
  async function load(){status.textContent='Loading memories…';try{items=(await current()).memories||[];draw();status.textContent=items.length?'':'No memories yet. Add your first photo or video above.'}catch(e){status.textContent=e.message}}
  async function run(msg,fn){if(busy)return;setBusy(true);status.textContent=msg;try{await fn();await refreshPublic()}catch(e){status.textContent=e.message}finally{setBusy(false)}}
  function draw(){
    drawShare(items);list.replaceChildren();
    items.forEach((m,i)=>{
      const row=el('div','lv-mem-item'),img=el('img');img.src=m.src;img.alt=m.caption||'Memory photo';
      const f=el('div');const cap=field(f,'Postcard message (optional, up to 280 characters)',area(m.caption,{max:280,rows:2}));const loc=field(f,'From / location (optional)',input(m.location,{max:100,placeholder:'Atlanta, GA'}));const date=field(f,'Memory date / postmark (optional)',input(m.memoryDate||'',{type:'date'}));
      const design=designPicker(f,m),stamp=stampPicker(f,m);
      let mediaFrame=m.mediaFrame||DEFAULT_FRAME;
      const greeting=field(f,"Custom front greeting (optional)",input(m.greeting,{max:55,placeholder:"Wish you were here!"}));
      const local=el("input");local.type="checkbox";local.checked=!!m.localPostmark;field(f,"Use the memory location on the postmark",local);
      if(m.videoSrc)f.append(el('p','lv-hint','Video postcard · muted looping playback · saved cover frame'));
      const details=el('details','lv-frame-details');details.append(el('summary','','Edit photo / video framing'));const frameHost=el('div');details.append(frameHost);f.append(details);
      let getFrame=null;details.addEventListener('toggle',()=>{if(!details.open){frameHost.querySelector('video')?.pause();return}if(getFrame)return;
        const media=m.videoSrc?el('video'):el('img');if(m.videoSrc){media.muted=true;media.playsInline=true;media.preload='metadata';media.src=m.videoSrc;media.poster=m.src;media.loop=true}else{media.src=m.src;media.alt='Postcard frame preview'}
        getFrame=frameEditor(frameHost,media,mediaFrame);
        if(m.videoSrc)btn(frameHost,'Play / pause preview',()=>media.paused?media.play().catch(()=>{}):media.pause());
        frameHost.append(el('p','lv-hint','Use the Save button below to apply framing. Existing photos can zoom and reposition within their saved image.'));
      });
      const actions=el('div','lv-row');
      btn(actions,'Save',()=>run('Saving…',async()=>{const r=await api('/memories/'+encodeURIComponent(m.id),{method:'PATCH',json:{caption:cap.value,location:loc.value,memoryDate:date.value||null,design:design.select.value,stripeA:stripeColor(design.colorA.value,'#a9444b'),stripeB:stripeColor(design.colorB.value,'#365b79'),stamp:stamp.value,greeting:greeting.value,localPostmark:local.checked,mediaFrame:getFrame?getFrame():mediaFrame}});items[i]=r.memory;draw();status.textContent='Memory saved.'}),false);
      btn(actions,'↑',()=>move(i,-1)).setAttribute('aria-label','Move earlier');
      btn(actions,'↓',()=>move(i,1)).setAttribute('aria-label','Move later');
      const del=btn(actions,'Delete',()=>{if(!confirm('Delete this memory and its photo or video?'))return;run('Deleting…',async()=>{await api('/memories/'+encodeURIComponent(m.id),{method:'DELETE'});items.splice(i,1);draw();status.textContent='Memory deleted.'})});del.className='ja-danger';
      f.append(actions);row.append(img,f);list.append(row);
    });
  }
  function move(i,d){const j=i+d;if(j<0||j>=items.length)return;const next=[...items];[next[i],next[j]]=[next[j],next[i]];run('Saving order…',async()=>{const r=await api('/memories/order',{method:'PUT',json:{ids:next.map(x=>x.id)}});items=r.memories;draw();status.textContent='Order saved.'})}
  async function nextCrop(){
    const file=pending[0],version=++cropVersion;
    if(!file){crop.hidden=true;crop.replaceChildren();return}
    crop.hidden=false;crop.replaceChildren(el('p','lv-hint','Opening '+file.name+'…'));
    let dispose=()=>{};const advance=()=>{dispose();pending.shift();void nextCrop()};
    try{
      if(isVideo(file)){
        const opened=await openVideo(file,crop);dispose=()=>{opened.dispose();if(!opened.session.saved&&opened.session.next>0)void api('/video-upload-v2/'+opened.session.id,{method:'DELETE',timeout:15000}).catch(()=>{})};
        if(version!==cropVersion){dispose();return}
        crop.replaceChildren(el('h4','','Edit your video postcard'),el('p','lv-hint','Choose Fit or Fill, drag, zoom, and select up to 15 seconds. Only the selected clip is uploaded. Keep this screen open while it is prepared.'));opened.video.controls=false;const getFrame=frameEditor(crop,opened.video,{...DEFAULT_FRAME,fit:'cover'}),trim=trimEditor(crop,opened.video);
        const row=el('div','lv-row');
        btn(row,'Save video & cover',()=>run('Preparing video…',async()=>{
          trim.stop();const r=await saveVideo(file,opened.video,status,getFrame(),trim.read(),opened.session);items.push(r.memory);draw();status.textContent='Video added. Choose a design and write your message below.';advance();
        }),false);
        btn(row,'Skip video',()=>{if(!busy)advance()});crop.append(row);
        return;
      }
      const img=await cropSource(file);if(version!==cropVersion)return;
      cropEditor(crop,file,img,make=>run('Saving postcard crop…',async()=>{
        const {blob,width,height,mediaFrame}=await make(),form=new FormData();
        form.append('photo',blob,'memory.jpg');form.append('width',String(width));form.append('height',String(height));form.append('mediaFrame',JSON.stringify(mediaFrame));
        const r=await api('/memories',{method:'POST',form});
        items.push(r.memory);draw();status.textContent='Memory added. You can write the postcard message below.';advance();
      }),()=>{if(!busy)advance()});
      crop.querySelector('button')?.focus({preventScroll:true});
    }catch(e){
      if(version!==cropVersion)return;
      crop.replaceChildren(el('p','lv-hint',e.message));btn(crop,'Skip file',advance);
    }
  }
  up.onchange=()=>{const files=[...up.files];up.value='';if(!files.length||busy)return;pending=files;void nextCrop()};

  p._refresh=load;load();
}

/* ---------- Personal facts ---------- */
function factsPanel(p){
  const D=window.LV_FACTS_DEFAULT;
  p.append(el('h3','','Personal facts'),el('p','lv-hint','The answers behind the playful buttons in each social section. One entry per line where noted.'));
  const fav=field(p,'Favorite things: “Tap the heart” (one per line, up to 12)',area('',{max:2400,rows:6}));
  const origin=field(p,'“My origin story”',input('',{max:300}));
  const happy=field(p,'“My happy place”',input('',{max:300}));
  const moods=field(p,'Gemini moods (one per line, up to 12)',area('',{max:2400,rows:5}));
  p.append(el('label','','Three words my friends would use'));const tw=el('div','lv-three');const traits=[0,1,2].map(()=>{const i=input('',{max:24});tw.append(i);return i});p.append(tw);
  p.append(el('label','','Creative side (the three colors)'));const cw=el('div','lv-three');const creative=[0,1,2].map(()=>{const i=input('',{max:60});cw.append(i);return i});p.append(cw);
  const status=el('p','lv-admin-status');status.setAttribute('role','status');
  const row=el('div','lv-row');p.append(row,status);
  const lines=t=>t.value.split('\n').map(x=>x.trim()).filter(Boolean);
  function fill(f){fav.value=f.favorites.join('\n');origin.value=f.originStory;happy.value=f.happyPlace;moods.value=f.moods.join('\n');traits.forEach((x,i)=>x.value=f.traits[i]||'');creative.forEach((x,i)=>x.value=f.creative[i]||'')}
  const go=async(msg,fn)=>{row.querySelectorAll('button').forEach(b=>b.disabled=true);status.textContent=msg;try{await fn();await refreshPublic()}catch(e){status.textContent=e.message}finally{row.querySelectorAll('button').forEach(b=>b.disabled=false)}};
  btn(row,'Save facts',()=>go('Saving…',async()=>{const r=await api('/settings/facts',{method:'PUT',json:{favorites:lines(fav),originStory:origin.value,happyPlace:happy.value,moods:lines(moods),traits:traits.map(x=>x.value),creative:creative.map(x=>x.value)}});fill(r.facts);status.textContent='Facts saved. They’re live on the site now.'}),false);
  btn(row,'Restore original wording',()=>{if(!confirm('Replace your edits with the original wording?'))return;go('Restoring…',async()=>{await api('/settings/facts',{method:'DELETE'});fill(D);status.textContent='Original wording restored.'})});
  p._refresh=async()=>{try{const c=await current();fill(c.facts||D)}catch(e){fill(window.LV_FACTS||D);status.textContent=e.message}};
  p._refresh();
}

/* ---------- Spotify ---------- */
function spotifyPanel(p){
  p.append(el('h3','','Spotify'),el('p','lv-hint','Paste a Spotify link to a track, album, playlist, artist, podcast or episode (Share → Copy link in Spotify). The player appears in the music section without autoplay. Spotify controls playback and clip length.'));
  const url=field(p,'Spotify link',input('',{max:500,placeholder:'https://open.spotify.com/playlist/…'}));
  const label=field(p,'Heading (optional)',input('',{max:80,placeholder:'On repeat'}));
  const status=el('p','lv-admin-status');status.setAttribute('role','status');const row=el('div','lv-row');const preview=el('div','lv-sp-preview');p.append(row,status,preview);
  const show=sp=>{preview.replaceChildren();if(sp&&window.LVExperience)preview.append(window.LVExperience.spotifyFrame(sp))};
  const go=async(msg,fn)=>{row.querySelectorAll('button').forEach(b=>b.disabled=true);status.textContent=msg;try{await fn();await refreshPublic()}catch(e){status.textContent=e.message}finally{row.querySelectorAll('button').forEach(b=>b.disabled=false)}};
  btn(row,'Save Spotify player',()=>go('Saving…',async()=>{const r=await api('/settings/spotify',{method:'PUT',json:{url:url.value,label:label.value}});show(r.spotify);status.textContent='Saved. The player is live in the music section.'}),false);
  btn(row,'Remove player',()=>{if(!confirm('Remove the Spotify player from the site?'))return;go('Removing…',async()=>{await api('/settings/spotify',{method:'DELETE'});url.value='';label.value='';show(null);status.textContent='Spotify player removed.'})});
  p.append(el('h3','','Record label'),el('p','lv-hint','Write a short message for the yellow center of your spinning vinyl. Leave it blank to restore the original artwork. This is independent of your playlist.'));
  const message=field(p,'Custom record message',area('',{max:64,rows:2}));
  const labelPreview=el('div','lv-record-admin-preview'),labelStatus=el('p','lv-admin-status');labelStatus.setAttribute('role','status');
  const labelRow=el('div','lv-row');p.append(labelPreview,labelRow,labelStatus);
  const paintLabel=()=>{labelPreview.replaceChildren();const value=message.value.trim();if(!value){labelPreview.append(el('span','','Original Lukeverse Records artwork'));return}labelPreview.append(el('strong','',value));};
  message.addEventListener('input',paintLabel);
  const changeLabel=async(reset=false)=>{labelRow.querySelectorAll('button').forEach(b=>b.disabled=true);labelStatus.textContent='Saving…';try{const r=await api('/settings/record',reset?{method:'DELETE'}:{method:'PUT',json:{message:message.value}});message.value=r.record?.message||'';paintLabel();await refreshPublic();labelStatus.textContent=reset?'Original artwork restored.':'Record message saved.'}catch(e){labelStatus.textContent=e.message}finally{labelRow.querySelectorAll('button').forEach(b=>b.disabled=false)}};
  btn(labelRow,'Save record message',()=>changeLabel(),false);btn(labelRow,'Restore original label',()=>changeLabel(true));
  p._refresh=async()=>{try{const {spotify:sp,record}=await current();url.value=sp?'https://open.spotify.com/'+sp.type+'/'+sp.id:'';label.value=sp?.label||'';message.value=record?.message||'';paintLabel();show(sp)}catch(e){status.textContent=e.message}};
  p._refresh();
}

addEventListener('lv:admin',e=>{if(e.detail?.signedIn)build();else if(built)select('journal')});
})();
