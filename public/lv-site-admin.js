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

async function api(path,{method='GET',json,form}={}){
  if(typeof window.lvAdminToken!=='function')throw Error('Sign in first.');
  const headers={Authorization:'Bearer '+await window.lvAdminToken()};let body;
  if(form)body=form;else if(json!==undefined){headers['Content-Type']='application/json';body=JSON.stringify(json)}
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
async function compress(file){
  if(file.size>40*1024*1024)throw Error(file.name+' is over 40 MB.');
  const url=URL.createObjectURL(file);
  try{const im=new Image();im.src=url;await im.decode();let scale=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight));
    const c=document.createElement('canvas'),ctx=c.getContext('2d');
    for(let i=0;i<10;i++){c.width=Math.max(1,Math.round(im.naturalWidth*scale));c.height=Math.max(1,Math.round(im.naturalHeight*scale));ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height);
      const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',Math.max(.5,.86-i*.05)));if(blob&&blob.size<=1.5*1024*1024)return {blob,width:c.width,height:c.height};scale*=.85}
    throw Error('Could not shrink '+file.name+'. Try a smaller photo.');
  }finally{URL.revokeObjectURL(url)}
}
function memoriesPanel(p){
  p.append(el('h3','','Memories I’ve Made'),el('p','lv-hint','Create your own postcards for the Instagram section. Upload photos, write a personal message for the back, and add the location and date for the postmark. All text is optional. Use the arrows to set the order.'));
  const status=el('p','lv-admin-status');status.setAttribute('role','status');
  const up=el('input');up.type='file';up.accept='image/jpeg,image/png,image/webp,image/heic,image/*';up.multiple=true;
  field(p,'Add photos (you can choose several)',up);p.append(status);
  const list=el('div','lv-mem-list');p.append(list);
  let items=[],busy=false;
  const setBusy=v=>{busy=v;p.querySelectorAll('button,input,textarea').forEach(x=>x.disabled=v)};
  async function load(){status.textContent='Loading memories…';try{items=(await current()).memories||[];draw();status.textContent=items.length?'':'No memories yet. Add your first photo above.'}catch(e){status.textContent=e.message}}
  async function run(msg,fn){if(busy)return;setBusy(true);status.textContent=msg;try{await fn();await refreshPublic()}catch(e){status.textContent=e.message}finally{setBusy(false)}}
  function draw(){
    list.replaceChildren();
    items.forEach((m,i)=>{
      const row=el('div','lv-mem-item'),img=el('img');img.src=m.src;img.alt=m.caption||'Memory photo';
      const f=el('div');const cap=field(f,'Postcard message (optional, up to 280 characters)',area(m.caption,{max:280,rows:2}));const loc=field(f,'From / location (optional)',input(m.location,{max:100,placeholder:'Atlanta, GA'}));const date=field(f,'Memory date / postmark (optional)',input(m.memoryDate||'',{type:'date'}));
      const actions=el('div','lv-row');
      btn(actions,'Save',()=>run('Saving…',async()=>{const r=await api('/memories/'+encodeURIComponent(m.id),{method:'PATCH',json:{caption:cap.value,location:loc.value,memoryDate:date.value||null}});items[i]=r.memory;draw();status.textContent='Memory saved.'}),false);
      btn(actions,'↑',()=>move(i,-1)).setAttribute('aria-label','Move earlier');
      btn(actions,'↓',()=>move(i,1)).setAttribute('aria-label','Move later');
      const del=btn(actions,'Delete',()=>{if(!confirm('Delete this memory and its photo?'))return;run('Deleting…',async()=>{await api('/memories/'+encodeURIComponent(m.id),{method:'DELETE'});items.splice(i,1);draw();status.textContent='Memory deleted.'})});del.className='ja-danger';
      f.append(actions);row.append(img,f);list.append(row);
    });
  }
  function move(i,d){const j=i+d;if(j<0||j>=items.length)return;const next=[...items];[next[i],next[j]]=[next[j],next[i]];run('Saving order…',async()=>{const r=await api('/memories/order',{method:'PUT',json:{ids:next.map(x=>x.id)}});items=r.memories;draw();status.textContent='Order saved.'})}
  up.onchange=()=>{const files=[...up.files];if(!files.length)return;run('Preparing photos…',async()=>{let n=0;for(const file of files){status.textContent='Uploading '+(++n)+' of '+files.length+'…';const {blob,width,height}=await compress(file);const form=new FormData();form.append('photo',blob,'memory.jpg');form.append('width',String(width));form.append('height',String(height));const r=await api('/memories',{method:'POST',form});items.push(r.memory);draw()}status.textContent=files.length>1?files.length+' memories added. Write the postcard messages below.':'Memory added. Write your postcard message below.'});up.value=''};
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
  p.append(el('h3','','Spotify'),el('p','lv-hint','Paste a Spotify link to a track, album, playlist, artist, podcast or episode (Share → Copy link in Spotify). It appears in the footer as Spotify’s official player and never autoplays.'));
  const url=field(p,'Spotify link',input('',{max:500,placeholder:'https://open.spotify.com/playlist/…'}));
  const label=field(p,'Heading (optional)',input('',{max:80,placeholder:'On repeat'}));
  const status=el('p','lv-admin-status');status.setAttribute('role','status');const row=el('div','lv-row');const preview=el('div','lv-sp-preview');p.append(row,status,preview);
  const show=sp=>{preview.replaceChildren();if(sp&&window.LVExperience)preview.append(window.LVExperience.spotifyFrame(sp))};
  const go=async(msg,fn)=>{row.querySelectorAll('button').forEach(b=>b.disabled=true);status.textContent=msg;try{await fn();await refreshPublic()}catch(e){status.textContent=e.message}finally{row.querySelectorAll('button').forEach(b=>b.disabled=false)}};
  btn(row,'Save Spotify player',()=>go('Saving…',async()=>{const r=await api('/settings/spotify',{method:'PUT',json:{url:url.value,label:label.value}});show(r.spotify);status.textContent='Saved. The player is live in the footer.'}),false);
  btn(row,'Remove player',()=>{if(!confirm('Remove the Spotify player from the site?'))return;go('Removing…',async()=>{await api('/settings/spotify',{method:'DELETE'});url.value='';label.value='';show(null);status.textContent='Spotify player removed.'})});
  p._refresh=async()=>{try{const {spotify:sp}=await current();if(sp){url.value='https://open.spotify.com/'+sp.type+'/'+sp.id;label.value=sp.label||''}show(sp)}catch(e){status.textContent=e.message}};
  p._refresh();
}

addEventListener('lv:admin',e=>{if(e.detail?.signedIn)build();else if(built)select('journal')});
})();
