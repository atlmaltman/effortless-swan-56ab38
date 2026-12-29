/* Live HTML notebook ink, not rasterized pages. The same curved-strip geometry
 * used by the portfolio flipbooks is rotated to the spiral notebook's top hinge. */
(()=>{'use strict';
const list=document.getElementById('journal-list');
if(!list)return;
const rm=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const ease=v=>v*v*(3-2*v);
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
const nav=make('nav','lv-journal-eraser');nav.setAttribute('aria-label','Journal page navigation');nav.hidden=true;
const prev=make('button','lv-eraser-key','‹ Previous');prev.type='button';prev.setAttribute('aria-label','Previous journal page');
const sleeve=make('div','lv-eraser-sleeve');
const word=make('span','lv-eraser-brand','LUKEVERSE');const count=make('span','lv-eraser-count');count.setAttribute('aria-live','polite');
sleeve.append(word,count);
const next=make('button','lv-eraser-key','Next ›');next.type='button';next.setAttribute('aria-label','Next journal page');
nav.append(prev,sleeve,next);
const drag=make('button','lv-journal-pull','Pull page up to turn');drag.type='button';drag.setAttribute('aria-label','Turn to the next journal page, or drag up or down to turn');drag.hidden=true;
const notebook=list.closest('.journal-inner');
const desk=make('div','lv-journal-desk');desk.append(drag,nav);(notebook||list).after(desk);
const ribbon=make('span','lv-journal-ribbon','Featured');ribbon.hidden=true;notebook?.append(ribbon);
const edgeGrip=make('div','lv-journal-edge-grip');edgeGrip.hidden=true;edgeGrip.setAttribute('aria-hidden','true');notebook?.append(edgeGrip);
const corner=make('span','lv-journal-corner-lift');corner.setAttribute('aria-hidden','true');corner.hidden=true;notebook?.append(corner);
if(notebook&&'IntersectionObserver'in window){new IntersectionObserver(entries=>notebook.classList.toggle('lv-corner-visible',entries.some(e=>e.isIntersecting)),{threshold:.12}).observe(notebook)}else notebook?.classList.add('lv-corner-visible');
function preparePreview(post){
  post.classList.toggle('lv-long-title',(post.querySelector('h3')?.textContent?.length||0)>42);
  const img=post.querySelector(':scope > .journal-cover');
  if(img){const mount=make('div','lv-journal-photo');mount.dataset.coverStyle=['polaroid','taped','plain'].includes(img.dataset.coverStyle)?img.dataset.coverStyle:'polaroid';mount.dataset.coverSize=['small','medium','large'].includes(img.dataset.coverSize)?img.dataset.coverSize:'medium';img.before(mount);mount.append(img)}
  // Keep sharing and the real article URL; the homepage is now only a short index page.
  const link=post.querySelector('.journal-share-direct'),details=post.querySelector('.journal-content > details');
  if(link&&details){
    const summary=details.querySelector('summary'),recipe=post.querySelector('.journal-content > .jr-jump'),href=link.href;
    const read=make('a','lv-read-article',summary?.textContent?.includes('recipe')?'Read the story & recipes':'Read the story');
    read.href=href;read.addEventListener('click',()=>{try{sessionStorage.setItem('lv-journal-return',new URL(href).pathname)}catch{}});
    if(recipe){
      const actions=make('div','lv-journal-reading-actions');
      const jump=make('a','jr-jump lv-recipe-article','Jump to recipe');jump.href=href+'#recipe';
      actions.append(read,jump);details.replaceWith(actions);recipe.remove();
    }else details.replaceWith(read);
    link.remove();
  }
}

let pages=[],index=0,turning=false,generation=0,frame=0,overlay=null;
const currentPosts=()=>[...list.children].filter(e=>e.classList.contains('journal-post'));
function controls(){
  const multiple=pages.length>1;
  nav.hidden=pages.length===0;drag.hidden=!multiple;corner.hidden=!multiple||turning;edgeGrip.hidden=!multiple||turning;
  prev.disabled=turning||index===0;
  next.disabled=turning||index===pages.length-1;
  drag.disabled=turning;
  ribbon.hidden=!pages[index]?.classList.contains('journal-featured');
  if(pages.length){count.textContent='Page '+(index+1)+' of '+pages.length;drag.textContent=index===pages.length-1?'Pull page down to go back':'Pull page up to turn';}
}
const decodePhoto=img=>{img.loading='eager';return typeof img.decode==='function'?img.decode().catch(()=>{}):Promise.resolve()};
const warmPage=i=>pages[i]?.querySelectorAll('.lv-journal-photo img').forEach(img=>{void decodePhoto(img)});
function show(i){
  index=i;
  pages.forEach((p,k)=>{p.hidden=k!==i;p.setAttribute('aria-hidden',String(k!==i));p.inert=k!==i});
  controls();
  warmPage(i);warmPage(i-1);warmPage(i+1);
}
function cancel(){
  generation++;cancelAnimationFrame(frame);overlay?.remove();overlay=null;turning=false;list.style.minHeight='';if(notebook){notebook.style.minHeight='';notebook.classList.remove('lv-sheet-turning')}
}
function reconcile(){
  const found=currentPosts();
  if(found.length===pages.length&&found.every((p,i)=>p===pages[i]))return;
  // Search/filter renders replace the page set. Start the new notebook selection at page one.
  cancel();pages=found;pages.forEach(preparePreview);let restored=0;try{const path=sessionStorage.getItem("lv-journal-return");if(path&&location.hash==="#blog"){const i=pages.findIndex(p=>new URL(p.querySelector(".lv-read-article")?.href||location.href).pathname===path);if(i>=0)restored=i;sessionStorage.removeItem("lv-journal-return")}}catch{}show(restored);
}
const observer=new MutationObserver(reconcile);observer.observe(list,{childList:true});reconcile();
function geometry(p,n,w,h){
  // Curl and projected depth follow the portfolio's page-turn.js model,
  // with its horizontal hinge rotated by ninety degrees.
  // The free edge rolls first; the hinge stays nearly flat until the curl reaches it.
  const curl=Math.sin(p*Math.PI)*2.8,distance=h/n,perspective=Math.max(h*3.1,660);
  const points=[{y:0,x:0,w,z:0,a:0}];let y=0,z=0;
  for(let k=0;k<n;k++){
    const u=(k+.5)/n,a=clamp(p*Math.PI+curl*(u-.49),0,Math.PI);
    y+=Math.cos(a)*distance;z+=Math.sin(a)*distance;
    const depth=perspective/(perspective-z);
    points.push({y:y*depth,x:(w-w*depth)/2,w:w*depth,z,a});
  }
  return points;
}
function snapshot(w,paperH,pageIndex){
  const copy=notebook.cloneNode(true);
  copy.querySelectorAll('.journal-list > .journal-post').forEach((e,i)=>{if(i!==pageIndex)e.remove();else{e.hidden=false;e.setAttribute('aria-hidden','true')}});
  copy.querySelectorAll('.lv-notebook-leaf,.lv-journal-corner-lift,.lv-journal-edge-grip').forEach(e=>e.remove());
  const badge=copy.querySelector('.lv-journal-ribbon');if(badge)badge.hidden=!pages[pageIndex]?.classList.contains('journal-featured');
  copy.classList.add('lv-moving-paper');copy.removeAttribute('id');
  copy.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
  copy.querySelectorAll('button,input,select,textarea,a').forEach(e=>{e.tabIndex=-1;e.removeAttribute('autofocus')});
  copy.querySelectorAll('.journal-post').forEach(e=>{e.inert=true});
  const origPhoto=pages[pageIndex]?.querySelector('.lv-journal-photo'),copyPhoto=copy.querySelector('.lv-journal-photo');
  if(origPhoto&&copyPhoto)copyPhoto.style.transform=getComputedStyle(origPhoto).transform;
  // Each strip needs actual ink and photos, even when the loose end curls over.
  copy.querySelectorAll('img').forEach(img=>{img.loading='eager';img.decoding='sync'});
  Object.assign(copy.style,{width:w+'px',height:paperH+'px',minHeight:'0',margin:'0'});
  return copy;
}
function leaf(source,w,paperH,tear){
  const h=paperH+tear,layer=make('div','lv-notebook-leaf');layer.setAttribute('aria-hidden','true');layer.inert=true;
  const n=w<600?28:34,segment=h/n;
  Object.assign(layer.style,{width:w+'px',height:h+'px'});
  const strips=[];
  for(let i=0;i<n;i++){
    const strip=make('div','lv-notebook-strip');
    const clone=source.cloneNode(true);
    const ink=make('div','lv-notebook-strip-ink');ink.append(clone);
    Object.assign(ink.style,{width:w+'px',height:h+'px'});
    const back=make('div','lv-notebook-strip-back');
    const paper=make('div','lv-notebook-back-paper');Object.assign(paper.style,{width:w+'px',height:paperH+'px',boxSizing:'border-box'});
    back.append(paper);Object.assign(back.style,{width:w+'px',height:h+'px'});
    strip.append(ink,back);layer.append(strip);strips.push({strip,ink,back});
  }
  function paint(progress){
    const p=clamp(progress,0,1),pts=geometry(p,n,w,h);layer.dataset.turnProgress=p.toFixed(3);
    // The end of the backward arc slips underneath the fixed spiral and behind the backing.
    layer.style.opacity=String(p>.89?clamp((1-p)/.11,0,1):1);
    layer.style.filter='drop-shadow(0 '+(Math.sin(p*Math.PI)*14).toFixed(1)+'px '+(Math.sin(p*Math.PI)*15).toFixed(1)+'px rgba(75,51,35,'+(Math.sin(p*Math.PI)*.24).toFixed(3)+'))';
    strips.forEach(({strip,ink,back},i)=>{
      const a=pts[i],b=pts[i+1],sh=Math.abs(b.y-a.y),sw=(a.w+b.w)/2,face=b.a<=Math.PI*.5;
      Object.assign(strip.style,{display:sh<.15?'none':'block',left:((w-sw)/2)+'px',top:Math.min(a.y,b.y)+'px',width:sw+'px',height:(sh+.65)+'px',zIndex:String(Math.round((a.z+b.z)*10))});
      const sx=sw/w,sy=Math.max(.001,sh/segment);
      // Opaque lined paper on the reverse, never mirrored ink or photos.
      ink.style.visibility=face?'visible':'hidden';back.style.visibility=face?'hidden':'visible';
      const surface=face?ink:back;
      surface.style.transform=(face?'':'translateY('+sh+'px) ')+'scale('+sx+','+(face?sy:-sy)+') translateY('+(-i*segment)+'px)';
      strip.dataset.side=face?'front':'reverse';
      const bent=Math.sin(b.a),light=bent*.23;
      const highlight=Math.exp(-Math.pow((b.a-1.2)/.35,2))*.13;
      surface.style.filter='brightness('+(1-light+highlight)+')';
    });
  }
  return {layer,paint};
}

async function step(delta){
  const target=index+delta;
  if(turning||target<0||target>=pages.length)return;
  const focus=document.activeElement;
  if(rm.matches||!notebook){show(target);return}
  const width=notebook.getBoundingClientRect().width;
  if(!width){show(target);return}
  turning=true;controls();const gen=++generation,backwards=delta<0,previous=index;
  const oldH=notebook.getBoundingClientRect().height;
  const tear=parseFloat(getComputedStyle(notebook).getPropertyValue('--tear-extension'))||28;
  // Decode both original photographs before switching anything visible.
  const originals=[...pages[previous].querySelectorAll('.lv-journal-photo img'),...pages[target].querySelectorAll('.lv-journal-photo img')];
  const ready=await Promise.race([Promise.all(originals.map(decodePhoto)).then(()=>true),new Promise(resolve=>setTimeout(()=>resolve(false),1800))]);
  if(gen!==generation)return;
  if(!ready){turning=false;show(target);return}
  const source=snapshot(width,oldH,backwards?target:previous);
  const sheet=leaf(source,width,oldH,tear);
  overlay=sheet.layer;notebook.style.minHeight=oldH+'px';
  notebook.classList.add('lv-sheet-turning');notebook.append(overlay);
  // Prime the full sheet behind an invisible layer. Keep the original page
  // on screen until every cloned photo has decoded, then switch atomically.
  sheet.paint(backwards?1:0);overlay.style.opacity='0';
  const clones=[...overlay.querySelectorAll('img')];
  const decoded=await Promise.race([Promise.all(clones.map(decodePhoto)).then(()=>true),new Promise(resolve=>setTimeout(()=>resolve(false),1800))]);
  if(gen!==generation)return;
  if(!decoded){cancel();show(target);return}
  let start;
  const loop=t=>{
    if(gen!==generation)return;
    if(start===undefined){start=t;sheet.paint(backwards?1:0);if(!backwards)show(target)}
    const f=clamp((t-start)/850,0,1);sheet.paint(backwards?1-ease(f):ease(f));
    if(f<1){frame=requestAnimationFrame(loop);return}
    overlay?.remove();overlay=null;notebook.style.minHeight='';notebook.classList.remove('lv-sheet-turning');turning=false;show(target);
    if(focus===next&&next.disabled&&!prev.disabled)prev.focus({preventScroll:true});
    else if(focus===prev&&prev.disabled&&!next.disabled)next.focus({preventScroll:true});
  };
  frame=requestAnimationFrame(loop);
}

prev.onclick=()=>step(-1);next.onclick=()=>step(1);
let grip=null,suppress=false;
drag.addEventListener('pointerdown',e=>{if(!turning){grip={id:e.pointerId,y:e.clientY};drag.setPointerCapture(e.pointerId)}});
drag.addEventListener('pointerup',e=>{
  if(grip?.id!==e.pointerId)return;const dy=e.clientY-grip.y;grip=null;
  if(Math.abs(dy)>35){suppress=true;step(dy<0?1:-1);setTimeout(()=>suppress=false,300)}
});
drag.addEventListener('pointercancel',()=>{grip=null});
drag.onclick=()=>{if(!suppress)step(index===pages.length-1?-1:1)};
let paperGrip=null;
edgeGrip.addEventListener('pointerdown',e=>{
 if(turning||!e.isPrimary||e.button!==0)return;
 paperGrip={id:e.pointerId,x:e.clientX,y:e.clientY};edgeGrip.setPointerCapture(e.pointerId);notebook.classList.add('lv-paper-grabbed');e.preventDefault();
});
function releasePaper(e,commit){
 if(paperGrip?.id!==e.pointerId)return;
 const dx=e.clientX-paperGrip.x,dy=e.clientY-paperGrip.y;paperGrip=null;notebook.classList.remove('lv-paper-grabbed');
 if(commit&&(Math.abs(dy)>28||Math.abs(dx)>46))step(Math.abs(dy)>=Math.abs(dx)?(dy<0?1:-1):(dx<0?1:-1));
}
edgeGrip.addEventListener('pointerup',e=>releasePaper(e,true));
edgeGrip.addEventListener('pointercancel',e=>releasePaper(e,false));
edgeGrip.addEventListener('lostpointercapture',e=>releasePaper(e,false));
document.addEventListener('keydown',e=>{if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key)||e.target.closest?.('input,textarea,select,button,a,.jr-gallery'))return;const r=list.getBoundingClientRect();if(r.bottom<110||r.top>innerHeight)return;e.preventDefault();step(e.key==='ArrowLeft'?-1:1)});
nav.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();step(['ArrowLeft','ArrowDown'].includes(e.key)?-1:1)}});
let gesture=null;
list.addEventListener('touchstart',e=>{if(e.touches.length===1&&!e.target.closest('button,a,input,select,textarea,summary,.jr-gallery'))gesture={x:e.touches[0].clientX,y:e.touches[0].clientY}},{passive:true});
list.addEventListener('touchend',e=>{if(!gesture)return;const t=e.changedTouches[0],dx=t.clientX-gesture.x,dy=t.clientY-gesture.y;gesture=null;if(Math.abs(dx)>75&&Math.abs(dx)>1.5*Math.abs(dy))step(dx<0?1:-1)},{passive:true});
list.addEventListener('touchcancel',()=>{gesture=null});
})();
