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

async function api(path,{method='GET',json,form,raw}={}){
  if(typeof window.lvAdminToken!=='function')throw Error('Sign in first.');
  const headers={Authorization:'Bearer '+await window.lvAdminToken()};let body;
  if(raw){body=raw;headers['Content-Type']='application/octet-stream';}else if(form)body=form;else if(json!==undefined){headers['Content-Type']='application/json';body=JSON.stringify(json)}
  const r=await fetch('/api/site-content'+path,{method,headers,body});
  const data=await r.json().catch(()=>({}));
  if(!r.ok)throw Error(data.error||'Request failed ('+r.status+').');
  return data;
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
function cropRect(im,x,y,zoom){
  const w=im.naturalWidth,h=im.naturalHeight;
  const sw=Math.min(w,h*CARD_RATIO)/zoom,sh=sw/CARD_RATIO;
  return {x:(w-sw)*x/100,y:(h-sh)*y/100,w:sw,h:sh};
}
function paintCrop(canvas,im,rect){
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(im,rect.x,rect.y,rect.w,rect.h,0,0,canvas.width,canvas.height);
}
async function cropBlob(im,rect){
  const canvas=document.createElement('canvas');let w=Math.min(1500,Math.max(3,3*Math.floor(rect.w/3)));
  for(let i=0;i<8;i++){
    canvas.width=w;canvas.height=w*2/3;paintCrop(canvas,im,rect);
    const blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',Math.max(.56,.9-i*.05)));
    if(blob&&blob.size<=IMAGE_LIMIT)return {blob,width:canvas.width,height:canvas.height};
    w=Math.max(3,3*Math.floor(w*.85/3));
  }
  throw Error('Could not save this crop. Try a smaller photo.');
}
function cropEditor(host,file,img,onSave,onSkip){
  host.replaceChildren();
  const canvas=el('canvas','lv-crop-canvas');canvas.width=600;canvas.height=400;
  canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Postcard photo crop preview');
  const controls=el('div','lv-crop-controls');
  function range(label,min,max,value,step){
    const sl=el('input');sl.type='range';sl.min=min;sl.max=max;sl.step=step;sl.value=value;
    return field(controls,label,sl);
  }
  const x=range('Horizontal framing',0,100,50,.1),y=range('Vertical framing',0,100,50,.1),z=range('Zoom',1,3,1,.01);
  const rect=()=>cropRect(img,+x.value,+y.value,+z.value);
  const draw=()=>paintCrop(canvas,img,rect());
  [x,y,z].forEach(i=>i.addEventListener('input',draw));
  let start;
  canvas.addEventListener('pointerdown',e=>{
    if(start||e.button!==0)return;
    start={id:e.pointerId,x:e.clientX,y:e.clientY,rect:rect(),bounds:canvas.getBoundingClientRect()};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(start?.id!==e.pointerId)return;
    const r=start.rect,clamp=(n,d)=>d>0?Math.max(0,Math.min(100,100*n/d)):50;
    x.value=clamp(r.x-(e.clientX-start.x)*r.w/start.bounds.width,img.naturalWidth-r.w);
    y.value=clamp(r.y-(e.clientY-start.y)*r.h/start.bounds.height,img.naturalHeight-r.h);
    draw();
  });
  const stop=e=>{if(start?.id===e.pointerId)start=null};
  ['pointerup','pointercancel','lostpointercapture'].forEach(name=>canvas.addEventListener(name,stop));
  const actions=el('div','lv-row');
  btn(actions,'Save crop & upload',()=>onSave(()=>cropBlob(img,rect())),false);
  btn(actions,'Reset crop',()=>{x.value=50;y.value=50;z.value=1;draw()});
  btn(actions,'Skip photo',onSkip);
  host.append(el('h4','','Frame your postcard'),el('p','lv-hint','Drag the photo or use the sliders. What you see here is what will print on the postcard.'),canvas,controls,actions);
  draw();
}
const VIDEO_CHUNK=3*1024*1024,VIDEO_MAX=12*1024*1024;
const stripeColor=(v,fallback)=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():fallback;
const DESIGNS=[['classic','Original'],['scalloped','Vintage wavy'],['airmail','Retro airmail']];
function designPicker(host,m){
  const label=el('label','','Postcard design');const select=el('select');
  for(const [id,name] of DESIGNS){const option=el('option','',name);option.value=id;select.append(option)}
  select.value=DESIGNS.some(([id])=>id===m.design)?m.design:'classic';
  label.append(select);host.append(label);
  const mini=el('div','lv-design-swatch');const photo=el('img');photo.src=m.src;photo.alt='Postcard design preview';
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
async function openVideo(file){
  if(file.size>VIDEO_MAX)throw Error('This clip is over 12 MB. Trim or export a shorter MP4 and try again.');
  if(!/\.(mp4|mov|webm)$/i.test(file.name)&&!['video/mp4','video/quicktime','video/webm'].includes(file.type))throw Error('Use an MP4, MOV or WebM video.');
  const url=URL.createObjectURL(file),video=el('video','lv-video-preview');
  video.muted=true;video.defaultMuted=true;video.loop=true;video.playsInline=true;video.controls=true;video.preload='auto';video.setAttribute('playsinline','');
  try{
    await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Video preview timed out. Try an MP4.')),12000);video.addEventListener('loadeddata',()=>{clearTimeout(timer);resolve()},{once:true});video.addEventListener('error',()=>{clearTimeout(timer);reject(Error('This video cannot play here. Try a standard H.264 MP4.'))},{once:true});video.src=url});
    if(!video.videoWidth||!Number.isFinite(video.duration))throw Error('This clip could not be opened.');
    return {video,dispose:()=>{video.pause();video.removeAttribute('src');video.load();URL.revokeObjectURL(url)}};
  }catch(e){URL.revokeObjectURL(url);throw e}
}
async function videoPoster(video){
  if(video.readyState<2)throw Error('Wait for the video preview to load.');
  const canvas=document.createElement('canvas');canvas.width=900;canvas.height=600;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#33203c';ctx.fillRect(0,0,900,600);
  const scale=Math.min(900/video.videoWidth,600/video.videoHeight),w=video.videoWidth*scale,h=video.videoHeight*scale;
  ctx.drawImage(video,(900-w)/2,(600-h)/2,w,h);
  const blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',.86));
  if(!blob)throw Error('Unable to capture the video cover.');
  return blob;
}
async function saveVideo(file,video,status){
  const poster=await videoPoster(video),uploadId=crypto.randomUUID();
  try{
    for(let start=0,i=0;start<file.size;start+=VIDEO_CHUNK,i++){
      status.textContent='Uploading video… '+Math.round(start/file.size*100)+'%';
      await api('/video-upload/'+uploadId+'/'+i,{method:'PUT',raw:file.slice(start,start+VIDEO_CHUNK)});
    }
    status.textContent='Saving video postcard…';
    const form=new FormData();form.append('poster',poster,'cover.jpg');form.append('uploadId',uploadId);form.append('size',String(file.size));form.append('width','900');form.append('height','600');
    return await api('/memories/video',{method:'POST',form});
  }finally{await api('/video-upload/'+uploadId,{method:'DELETE'}).catch(()=>{})}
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
  field(p,'Add photos or videos (up to 12 MB per video)',up);const crop=el('div','lv-crop-editor');crop.hidden=true;p.append(crop,status);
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
      const greeting=field(f,"Custom front greeting (optional)",input(m.greeting,{max:55,placeholder:"Wish you were here!"}));
      const local=el("input");local.type="checkbox";local.checked=!!m.localPostmark;field(f,"Use the memory location on the postmark",local);
      if(m.videoSrc)f.append(el('p','lv-hint','Video postcard · muted looping playback · saved cover frame')) ;
      const actions=el('div','lv-row');
      btn(actions,'Save',()=>run('Saving…',async()=>{const r=await api('/memories/'+encodeURIComponent(m.id),{method:'PATCH',json:{caption:cap.value,location:loc.value,memoryDate:date.value||null,design:design.select.value,stripeA:stripeColor(design.colorA.value,'#a9444b'),stripeB:stripeColor(design.colorB.value,'#365b79'),stamp:stamp.value,greeting:greeting.value,localPostmark:local.checked}});items[i]=r.memory;draw();status.textContent='Memory saved.'}),false);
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
        const opened=await openVideo(file);dispose=opened.dispose;
        if(version!==cropVersion){dispose();return}
        crop.replaceChildren(el('h4','','Preview your video postcard'),el('p','lv-hint','Your clip will play silently in a loop when the postcard is visible. Pause on the frame you want as the share preview.'),opened.video);
        const row=el('div','lv-row');
        btn(row,'Save video & cover',()=>run('Preparing video…',async()=>{
          const r=await saveVideo(file,opened.video,status);items.push(r.memory);draw();status.textContent='Video added. Choose a design and write your message below.';advance();
        }),false);
        btn(row,'Skip video',()=>{if(!busy)advance()});crop.append(row);
        opened.video.play().catch(()=>{});return;
      }
      const img=await cropSource(file);if(version!==cropVersion)return;
      cropEditor(crop,file,img,make=>run('Saving postcard crop…',async()=>{
        const {blob,width,height}=await make(),form=new FormData();
        form.append('photo',blob,'memory.jpg');form.append('width',String(width));form.append('height',String(height));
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
