/* Trace the visible top divider exactly, clipping oversized decorations to
   its lower colored region rather than to a flat horizontal edge. */
function lvCreateWaveClip(section,stage){
 const edge=section.previousElementSibling,pathCache=new Map();let lastClip='';
 return function(r){
  if(!edge?.classList.contains('luke-edge'))return;
  const er=edge.getBoundingClientRect(),overlap=Math.max(0,r.top-er.top);
  const svg=[...edge.querySelectorAll(':scope > svg')].find(v=>v.getBoundingClientRect().width>0);
  const path=svg?.querySelector('.edge-shift path[fill="var(--edge-to)"]')||svg?.querySelector('.edge-shift path');
  if(!path||!overlap)return;
  const ctm=path.getScreenCTM();if(!ctm)return;
  const stamp=[Math.round(overlap*10),Math.round(r.width*10),Math.round(ctm.a*1000),Math.round(ctm.b*1000),Math.round(ctm.c*1000),Math.round(ctm.d*1000),Math.round((ctm.e-r.left)*10),Math.round((ctm.f-er.top)*10)].join('/');
  if(stamp===lastClip)return;lastClip=stamp;
  if(!pathCache.has(path)){
   const samples=[],len=path.getTotalLength(),vb=svg.viewBox.baseVal,limit=vb.x+vb.width;
   for(let i=0;i<=120;i++){const point=path.getPointAtLength(len*i/120);samples.push([point.x,point.y]);if(point.x>=limit-.5)break}
   pathCache.set(path,samples);
  }
  const points=pathCache.get(path).map(([x,y])=>[Math.max(0,Math.min(r.width,ctm.a*x+ctm.c*y+ctm.e-r.left)),Math.max(0,ctm.b*x+ctm.d*y+ctm.f-er.top+4)]);
  if(points.length<3)return;
  const polygon=['0px '+points[0][1].toFixed(1)+'px',...points.map(([x,y])=>x.toFixed(1)+'px '+y.toFixed(1)+'px'),r.width.toFixed(1)+'px '+points[points.length-1][1].toFixed(1)+'px','100% 100%','0 100%'].join(',');
  stage.style.top=-overlap.toFixed(1)+'px';stage.style.clipPath='polygon('+polygon+')';stage.style.webkitClipPath=stage.style.clipPath;
  };
}
/* Keep the Instagram username inside the actual profile link. */
(()=>{
 const cta=document.querySelector('#socials .lv-ig-actions>.cta,#socials .copy>.cta'),handle=document.querySelector('#socials .lv-ig-actions>.handle,#socials .copy>.handle');
 if(!cta||!handle||cta.querySelector('.lv-instagram-cta-copy'))return;
 const text=[...cta.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());
 if(!text)return;
 const wrap=document.createElement('span'),title=document.createElement('span');
 wrap.className='lv-instagram-cta-copy';title.className='lv-instagram-cta-title';title.textContent=text.textContent.trim();
 cta.insertBefore(wrap,text);text.remove();wrap.append(title,handle);
 cta.classList.add('lv-instagram-handle-cta');
})();
/* Nest Luke's existing pencil star in the open center of the rainbow. */
(()=>{
 const footer=document.querySelector('.footer'),rainbow=footer?.querySelector('.footer-rainbow'),star=footer?.querySelector('.lv-pencil-farewell .lv-pencil-star');
 if(!rainbow||!star||footer.querySelector('.lv-footer-rainbow-lockup'))return;
 const wrap=document.createElement('div');wrap.className='lv-footer-rainbow-lockup';
 const trigger=document.createElement('button');trigger.type='button';trigger.className='lv-footer-star-trigger';
 trigger.setAttribute('aria-label','Open the hidden universe');trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('data-lv-haptic','');
 star.classList.add('lv-footer-star-center');trigger.append(star);rainbow.before(wrap);wrap.append(rainbow,trigger);
 trigger.addEventListener('click',()=>document.getElementById('lv-pencil-trigger')?.click());
 addEventListener('lv:universe-home',()=>{
  history.replaceState(history.state,'',location.pathname+location.search+'#top');
  window.scrollTo({top:0,left:0,behavior:'instant'});
 });
})();
/* Gemini mood ring: preserve the existing editable mood facts. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
 function ring(){
   const button=$('mood-spin');if(!button||button.querySelector('.lv-mood-ring'))return;
   const original=button.querySelector('.custom-art');if(original)original.hidden=true;
   const decoration=make('span','lv-mood-ring');decoration.setAttribute('aria-hidden','true');
   const gem=make('span','lv-ring-gem'),lava=make('span','lv-gem-lava'),emblem=make('span','lv-gem-emblem');
   for(let index=0;index<3;index++)lava.append(make('i','lv-gem-blob lv-gem-blob-'+index));
   emblem.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="M8 7Q20 14 32 7M13 10V30M27 10V30M8 33Q20 26 32 33" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.8"/></svg>';
   gem.append(lava,emblem,make('span','lv-gem-glass'));
   decoration.append(make('span','lv-ring-band'),make('span','lv-ring-bezel'),gem,make('span','lv-ring-glint'));
   button.prepend(decoration);button.setAttribute('aria-label','Tap the Gemini mood ring to reveal a mood');
   const label=button.closest('.fact-action')?.querySelector('.fact-label');if(label)label.textContent='Tap the Gemini mood ring';
   const colors=[
    ['#176d76','#88f0c6','#32b8a9'],['#6041ae','#efa4ff','#8e69e8'],
    ['#9f2c69','#ffabcc','#f66d9d'],['#204ba1','#a7e6ff','#3ba1f5'],
    ['#a84822','#ffdc8b','#f5a14b'],['#377047','#c3f5a3','#7dd28f'],
    ['#694b9e','#b8d3ff','#b680dd']
   ];let index=-1;
   const reduced=matchMedia('(prefers-reduced-motion: reduce)');
   if('IntersectionObserver'in window)new IntersectionObserver(es=>decoration.classList.toggle('lv-gem-visible',es[0].isIntersecting)).observe(button);else decoration.classList.add('lv-gem-visible');
   let morphTimer=0;
   button.addEventListener('click',()=>{
    index=(index+1)%colors.length;
    ['--gem-color','--gem-wax','--gem-wax2'].forEach((name,i)=>button.style.setProperty(name,colors[index][i]));
    decoration.classList.remove('lv-ring-pulse','lv-gem-morph');clearTimeout(morphTimer);
    if(!reduced.matches){requestAnimationFrame(()=>{decoration.classList.add('lv-ring-pulse','lv-gem-morph');morphTimer=setTimeout(()=>decoration.classList.remove('lv-gem-morph'),1200)})}
   });
 }
 ring();
})();

/* Keep the genuine revealed traits, without the generic Word 01–03 labels. */
document.querySelectorAll('#linkedin [data-trait] .art-caption').forEach(label=>{
 if(/^Word\s+0[123]$/i.test(label.textContent.trim())) label.textContent='';
});

/* Saturn lives strictly behind the LinkedIn content; two independently
   rotated ring halves pass behind/in front of the circular banded planet. */
(()=>{
 const section=document.getElementById('linkedin');if(!section)return;
 section.classList.add('lv-saturn-chapter');const stage=document.createElement('div');stage.className='lv-linkedin-saturn';stage.setAttribute('aria-hidden','true');
 stage.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 900" focusable="false"><defs><clipPath id="lv-saturn-disc"><circle cx="450" cy="450" r="240"/></clipPath><radialGradient id="lv-saturn-glow" cx=".32" cy=".24" r=".9"><stop stop-color="#bfdcdb"/><stop offset=".6" stop-color="#76abae"/><stop offset="1" stop-color="#477d8e"/></radialGradient></defs><g class="lv-saturn-back"><g transform="rotate(-24 450 450)" stroke-linecap="round" fill="none"><ellipse cx="450" cy="450" rx="410" ry="125" stroke="#9dc7c9" stroke-width="28"/><ellipse cx="450" cy="450" rx="370" ry="102" stroke="#6db0bc" stroke-width="25"/><ellipse cx="450" cy="450" rx="320" ry="85" stroke="#cadce1" stroke-width="13"/></g></g><g class="lv-saturn-planet" clip-path="url(#lv-saturn-disc)"><circle cx="450" cy="450" r="240" fill="url(#lv-saturn-glow)"/><g fill="none" stroke-linecap="round"><path d="M211 352Q412 305 695 354" stroke="#b5d5d5" stroke-width="44"/><path d="M193 401Q430 354 707 403" stroke="#6aa9b2" stroke-width="38"/><path d="M194 459Q436 414 708 458" stroke="#c6d5c9" stroke-width="30"/><path d="M203 502Q438 476 698 509" stroke="#75aab1" stroke-width="46"/><path d="M215 565Q453 521 687 563" stroke="#d0d6b7" stroke-width="25"/><path d="M244 613Q441 575 664 615" stroke="#6e9ba8" stroke-width="34"/></g><circle cx="450" cy="450" r="237" fill="none" stroke="#abd8d7" stroke-width="6"/></g><g class="lv-saturn-front"><g transform="rotate(-24 450 450)" stroke-linecap="round" fill="none"><path d="M40 450A410 125 0 0 0 860 450" stroke="#9dc7c9" stroke-width="28"/><path d="M80 450A370 102 0 0 0 820 450" stroke="#6db0bc" stroke-width="25"/><path d="M130 450A320 85 0 0 0 770 450" stroke="#cadce1" stroke-width="13"/></g></g><g class="lv-saturn-moon-orbit"><circle cx="450" cy="80" r="35" fill="#fbe2a1" stroke="#fef3d7" stroke-width="4"/><circle cx="436" cy="68" r="6" fill="#c6b985"/><circle cx="463" cy="87" r="8" fill="#c6b985"/><circle cx="441" cy="97" r="4" fill="#c6b985"/></g></svg>';
 section.prepend(stage);const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const svg=stage.querySelector('svg'),moon=stage.querySelector('.lv-saturn-moon-orbit'),clipToWave=lvCreateWaveClip(section,stage);
 let active=false,raf=0,last=-1,orbitX=330;
 // Fit the curved orbit inside the visible chapter, even when Saturn is
 // deliberately larger than a narrow phone. Its moon artwork is unchanged.
 function fitOrbit(){
  const b=svg.getBoundingClientRect(),r=section.getBoundingClientRect(),scale=b.width/900;
  if(scale>0){const center=b.left+b.width/2,room=Math.min(center-r.left,r.right-center)-39*scale-7;orbitX=Math.max(95,Math.min(350,room/scale))}
  last=-1;
 }
 function draw(){
  raf=0;if(!active)return;
  const r=section.getBoundingClientRect(),p=reduced.matches ? .16 : Math.max(0,Math.min(1,((innerHeight||1)-r.top)/((innerHeight||1)+r.height)));
  clipToWave(r);
  if(Math.abs(p-last)<.003)return;last=p;
  const theta=-Math.PI/2+p*Math.PI*2,dx=Math.cos(theta)*orbitX,dy=370+Math.sin(theta)*330;
  moon.setAttribute('transform','translate('+dx.toFixed(1)+' '+dy.toFixed(1)+')');
 }
 function schedule(){if(active&&!raf)raf=requestAnimationFrame(draw)}
 function refresh(){fitOrbit();schedule()}
 fitOrbit();
 if('ResizeObserver'in window)new ResizeObserver(refresh).observe(section);
 if('IntersectionObserver'in window){new IntersectionObserver(es=>{active=es[0].isIntersecting;if(active)refresh()},{rootMargin:'100px 0px'}).observe(section)}else{active=true;schedule()}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',refresh,{passive:true});reduced.addEventListener?.('change',refresh);
})();

/* The authentic-looking custom Lukeverse floppy anchors the portfolio. */
(()=>{
 const section=document.getElementById('portfolio');if(!section)return;
 section.classList.add('lv-marketing-poster');const stage=document.createElement('div');stage.className='lv-portfolio-floppy';stage.setAttribute('aria-hidden','true');
 const image=document.createElement('img');image.src='/lv-portfolio-floppy.webp';image.alt='';image.decoding='async';image.loading='lazy';image.width=1000;image.height=1000;stage.append(image);
 section.prepend(stage);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let active=false,raf=0,last='';
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 const clipToWave=lvCreateWaveClip(section,stage);
 function draw(){
  raf=0;if(!active)return;const r=section.getBoundingClientRect(),p=Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height)));
  clipToWave(r);
  const incoming=reduced.matches?1:smooth(p/.26),outgoing=reduced.matches?0:smooth((p-.76)/.24);
  const signature=incoming.toFixed(3)+'/'+outgoing.toFixed(3);if(last===signature)return;last=signature;
  stage.style.setProperty('--lv-floppy-x',(-82*(1-incoming)+78*outgoing).toFixed(2)+'%');
  stage.style.setProperty('--lv-floppy-y',(16*(1-incoming)-12*outgoing).toFixed(2)+'%');
  stage.style.setProperty('--lv-floppy-angle',(-12-16*(1-incoming)+24*outgoing).toFixed(2)+'deg');
  stage.style.setProperty('--lv-floppy-fade',(incoming*(1-outgoing)).toFixed(3));
 }
 function schedule(){if(active&&!raf)raf=requestAnimationFrame(draw)}
 if('IntersectionObserver'in window)new IntersectionObserver(es=>{active=es[0].isIntersecting;if(active)schedule()},{rootMargin:'80px 0px'}).observe(section);else{active=true;schedule()}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});reduced.addEventListener?.('change',()=>{last='';schedule()});
})();

/* Facebook: restore the original two story emojis, then make the writing
   feel like fluffy animated clouds. Original story buttons stay intact. */
(()=>{
 const section=document.getElementById('facebook'),hint=document.getElementById('story-fact');
 if(!section||!hint)return;
 section.classList.add('lv-cloud-chapter');hint.textContent='Tap the emojis to learn about me!';
 const wrap=document.createElement('div');wrap.className='lv-cloud-fact-shell';hint.before(wrap);wrap.append(hint);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
  section.classList.toggle('lv-cloud-active',entries[0].isIntersecting);
 },{rootMargin:'0px'}).observe(section);
})();

/* All of Luke's fact replies have one consistent bounce in/out lifecycle.
   Capture prompts only once. A new tap cancels the previous timer and
   animation without clearing the newly revealed text or discovery counts. */
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const ids=['heart-fact','story-fact','mood-fact','k-reply','yeehaw-note','trait-fact','paint-fact','pet-feedback'];
 for(const id of ids){
  const output=document.getElementById(id);if(!output)continue;
  const original=output.textContent;
  output.setAttribute('aria-atomic','true');
  const target=output;
  const singleControls={'heart-fact':'#heart-tap','mood-fact':'#mood-spin','k-reply':'#k-button','yeehaw-note':'#yeehaw'};
  const visitedMessages=new Set();
  addEventListener('lv:facts',()=>visitedMessages.clear());
  function nextFactControl(){
   // Each icon owns its own dialogue. Only genuinely multi-fact icons can
   // Continue; never hop to another Facebook, LinkedIn, portfolio or pet icon.
   if(!singleControls[id])return null;
   const facts=window.LV_FACTS||window.LV_FACTS_DEFAULT||{};
   const pool=id==='heart-fact'?facts.favorites:id==='mood-fact'?facts.moods:null;
   const more=Array.isArray(pool)?pool.some(v=>!visitedMessages.has(String(v))):visitedMessages.size<3;
   return more?document.querySelector(singleControls[id]):null;
  }
  function continueFeedback(){
   try{
    if(localStorage.getItem('lv-tap-feedback')==='off'||document.visibilityState==='hidden'||typeof navigator.vibrate!=='function')return;
    const bounds=output.getBoundingClientRect();if(bounds.bottom<0||bounds.top>innerHeight)return;
    navigator.vibrate([18,55,18]);
   }catch{}
  }
  let holder=output.closest('.lv-cloud-fact-shell');if(!holder){holder=document.createElement('div');output.before(holder);holder.append(output)}
  holder.classList.add('lv-fact-holder');
  // The visible Continue text is still a real keyboard-accessible control.
  // Once ready, a tap anywhere on the fact bubble advances the same control.
  output.addEventListener('click',event=>{
   if(!holder.classList.contains('lv-fact-can-continue')||event.target?.closest?.('.lv-fact-continue'))return;
   const button=output.querySelector('.lv-fact-continue.lv-continue-ready:not(:disabled)');if(button)button.click();
  });
  // The Instagram instruction card is independent of its temporary reply.
  // Its dimensions stay reserved while it pops away, so the heart and
  // surrounding chapter never move.
  let heartPrompt=null,heartMotion=null;
  if(id==='heart-fact'){
   const copy=holder.closest('.fact-copy'),label=copy?.querySelector('.fact-label'),count=copy?.querySelector('.play-count');
   if(copy&&label){
    copy.classList.add('lv-heart-swap');holder.classList.add('lv-heart-reply-holder');
    heartPrompt=document.createElement('div');heartPrompt.className='lv-heart-prompt-card';
    const hint=document.createElement('div');hint.className='lv-heart-prompt-text';hint.textContent=original;
    copy.insertBefore(heartPrompt,holder);heartPrompt.append(label,hint);
    if(count)heartPrompt.append(count);
   }
  }
  else if(['mood-fact','k-reply','yeehaw-note'].includes(id)){
   const copy=holder.closest('.fact-copy'),label=copy?.querySelector('.fact-label');
   if(copy&&label){
    copy.classList.add('lv-snap-swap');holder.classList.add('lv-snap-reply-holder');
    heartPrompt=document.createElement('div');heartPrompt.className='lv-snap-prompt-card';
    const hint=document.createElement('div');hint.className='lv-snap-prompt-text';hint.textContent=original;
    copy.insertBefore(heartPrompt,holder);heartPrompt.append(label,hint);
   }
  }
  function heartSwap(show){
   if(!heartPrompt||show===!heartPrompt.classList.contains('lv-heart-prompt-hidden'))return;
   heartMotion?.cancel();heartPrompt.classList.toggle('lv-heart-prompt-hidden',!show);
   if(show)heartPrompt.removeAttribute('aria-hidden');else heartPrompt.setAttribute('aria-hidden','true');
   if(!reduced.matches&&typeof heartPrompt.animate==='function'){
    heartMotion=heartPrompt.animate(show?[{scale:'.72',opacity:0},{scale:'1.055',opacity:1,offset:.64},{scale:'1',opacity:1}]:[{scale:'1',opacity:1},{scale:'1.035',opacity:1,offset:.3},{scale:'.65',opacity:0}],{duration:show?330:200,delay:show?70:0,fill:'both',easing:'cubic-bezier(.25,.75,.25,1)'});
   }
  }
  let base=Math.max(1,holder.getBoundingClientRect().height);
  const measure=()=>{if(!holder.classList.contains('lv-fact-overlay-active'))base=Math.max(1,holder.getBoundingClientRect().height)};
  if('ResizeObserver'in window)new ResizeObserver(measure).observe(holder);document.fonts?.ready.then(measure);
  let timer=0,typingTimer=0,version=0,animation,ghost;
  function clearGhost(){if(ghost){ghost.remove();ghost=null}}
  function popOrdinaryPrompt(){
   if(heartPrompt?.matches('.lv-heart-prompt-card,.lv-snap-prompt-card')||reduced.matches||typeof output.animate!=='function')return;
   clearGhost();
   const clone=output.cloneNode(false);clone.removeAttribute('id');clone.removeAttribute('aria-live');
   clone.classList.remove('reveal');clone.classList.add('lv-prompt-ghost');
   clone.dataset.lvPromptId=id;clone.setAttribute('aria-hidden','true');clone.textContent=original;
   holder.append(clone);ghost=clone;
   const motion=clone.animate([{scale:'1',opacity:1},{scale:'1.035',opacity:1,offset:.3},{scale:'.65',opacity:0}],{duration:200,easing:'cubic-bezier(.25,.75,.25,1)',fill:'both'});
   motion.finished.then(()=>{clone.remove();if(ghost===clone)ghost=null}).catch(()=>{clone.remove();if(ghost===clone)ghost=null});
  }
  const cancel=()=>{if(animation){animation.cancel();animation=null}};
  function animate(frames,duration,delay=0){if(reduced.matches||typeof target.animate!=='function')return null;cancel();animation=target.animate(frames,{duration,delay,fill:'both',easing:'cubic-bezier(.25,.75,.25,1)'});return animation}
  const bounceIn=(delay=0)=>animate([{scale:'.76',opacity:0},{scale:'1.06',opacity:1,offset:.62},{scale:'1',opacity:1}],360,delay);
  function restore(expected){
   if(expected!==version)return;
   output.classList.remove('reveal');output.textContent=original;holder.classList.remove('lv-fact-overlay-active','lv-fact-can-continue');holder.style.height='';measure();
   if(id==='pet-feedback')delete output.dataset.lavaPet;
   heartSwap(true);
   clearGhost();if(!heartPrompt?.matches('.lv-heart-prompt-card,.lv-snap-prompt-card'))bounceIn(70);
  }
  // The complete sentence always reserves its final dimensions. Only the
  // paint visibility of one grapheme at a time changes, so the card never
  // grows or reflows as the wording types. Preserve the pet sparkle SVGs.
  function typeFact(expected,done,continueButton,delay=0){
   if(reduced.matches){done();return}
   if(id==='pet-feedback'){
    const textNode=[...output.childNodes].find(n=>n.nodeType===3&&n.textContent);
    if(!textNode){done();return}
    const full=textNode.textContent,chars=Array.from(full);
    const lines=document.createElement('span');lines.className='lv-pet-type-lines';
    const reserve=document.createElement('span');reserve.className='lv-pet-type-reserve';reserve.textContent=full;reserve.setAttribute('aria-hidden','true');
    const ink=document.createElement('span');ink.className='lv-pet-type-ink';lines.append(reserve,ink);textNode.replaceWith(lines);observer.takeRecords();
    const began=performance.now()+delay+55;
    const finish=()=>{
     if(expected!==version)return;
     lines.replaceWith(document.createTextNode(full));observer.takeRecords();typingTimer=0;done();
    };
    function paint(){
     if(expected!==version)return;
     const count=reduced.matches?chars.length:Math.min(chars.length,Math.max(0,1+Math.floor((performance.now()-began)/32)));
     if(count===chars.length){finish();return}
     ink.textContent=chars.slice(0,count).join('');
     typingTimer=setTimeout(paint,Math.max(1,began+count*32-performance.now()));
    }
    typingTimer=setTimeout(paint,delay+55);
    return;
   }
   const letters=[];
   const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
   for(const node of [...output.childNodes,...(continueButton?[...continueButton.childNodes]:[])]){
    if(node.nodeType!==3||!node.textContent)continue;
    const chars=segmenter?[...segmenter.segment(node.textContent)].map(x=>x.segment):Array.from(node.textContent);
    const fragment=document.createDocumentFragment();
    for(const char of chars){
     const letter=document.createElement('span');letter.className='lv-typed-character';letter.textContent=char;letter.style.opacity='0';letter.style.setProperty('--lv-char-delay',(delay+55+letters.length*32)+'ms');
     letters.push(letter);fragment.append(letter);
    }
    node.replaceWith(fragment);
   }
   // These are internal mutations, not a new visitor tap.
   observer.takeRecords();
   if(!letters.length){done();return}
   // Catch up by elapsed time instead of chaining a timer per glyph.
   let index=0;
   const begin=performance.now()+55+delay;
   function nextLetter(){
    if(expected!==version)return;
    const due=reduced.matches?letters.length:Math.min(letters.length,Math.max(0,1+Math.floor((performance.now()-begin)/32)));
    for(;index<due;index++){
     letters[index].style.setProperty('opacity','1','important');
     letters[index].style.setProperty('animation','none','important');
    }
    if(index===letters.length){
     // Commit ordinary readable text, preserving the Continue button and sparkles.
     for(const letter of letters)letter.replaceWith(document.createTextNode(letter.textContent));
     output.normalize();observer.takeRecords();typingTimer=0;done();
    }else typingTimer=setTimeout(nextLetter,Math.max(1,begin+index*32-performance.now()));
   }
   typingTimer=setTimeout(nextLetter,55+delay);
  }
  function dismissFact(expected){
   const leaving=animate([{scale:'1',opacity:1},{scale:'1.06',opacity:1,offset:.35},{scale:'.65',opacity:0}],270);
   if(leaving)leaving.finished.then(()=>restore(expected)).catch(()=>{});else restore(expected)
  }
  function prepareContinue(expected){
   if(!nextFactControl())return null;
   // Reserve the inline word from the start so there is zero change in
   // bubble dimensions when it types in after the preceding sentence.
   const button=document.createElement('button');button.type='button';button.className='lv-fact-continue';
   button.textContent='Continue?';button.disabled=true;button.setAttribute('data-lv-haptic','');
   button.setAttribute('aria-label','Continue to another fact');button.setAttribute('aria-hidden','true');
   button.addEventListener('click',()=>{
    if(expected!==version||button.disabled)return;
    const available=nextFactControl();if(!available){dismissFact(expected);return}
    button.disabled=true;holder.classList.remove('lv-fact-can-continue');clearTimeout(timer);
    const leaving=animate([{scale:'1',opacity:1},{scale:'1.035',opacity:1,offset:.3},{scale:'.65',opacity:0}],250);
    const advance=()=>{if(expected===version)available.click()};
    if(leaving)leaving.finished.then(advance).catch(()=>{});else advance();
   });
   output.append(document.createTextNode(' '),button);observer.takeRecords();
   return button;
  }
  function startReading(expected,button){
   if(expected!==version)return;
   if(button){
    button.disabled=false;button.removeAttribute('aria-hidden');button.classList.add('lv-continue-ready');holder.classList.add('lv-fact-can-continue');
    timer=setTimeout(()=>{if(expected===version)continueFeedback()},5000);
   }else timer=setTimeout(()=>{if(expected===version)dismissFact(expected)},5000);
  }
  const observer=new MutationObserver(records=>{
   if(!output.classList.contains('reveal'))return;
   // Only a genuine reply (a new direct text node) restarts the reading
   // lifecycle. Decorative sparkles or class changes must not cancel typing.
   if(!records.some(r=>r.type==='childList'&&[...r.addedNodes].some(n=>n.nodeType===3)))return;
   const expected=++version;clearTimeout(timer);clearTimeout(typingTimer);cancel();holder.classList.remove('lv-fact-can-continue');
   visitedMessages.add(output.textContent);
   const opening=!holder.classList.contains('lv-fact-overlay-active');
   if(opening){holder.style.height=Math.max(base,40)+'px';holder.classList.add('lv-fact-overlay-active');popOrdinaryPrompt()}else clearGhost();
   heartSwap(false);const button=prepareContinue(expected);const delay=reduced.matches?0:opening?250:70;
   bounceIn(delay);typeFact(expected,()=>startReading(expected,button),button,delay);
  });
  observer.observe(output,{childList:true,attributes:true,attributeFilter:['class']});
  addEventListener('resize',measure,{passive:true});
 }
})();

/* Fluffy clouds in the Howdy sky, separate from the real celestial
   clock so moon phases, sun, portrait and secret-star controls stay intact. */
(()=>{
 const hero=document.querySelector('.hero');if(!hero)return;
 hero.classList.add('lv-hero-clouds');
 const fleet=document.createElement('div');fleet.className='lv-hero-cloud-fleet';fleet.setAttribute('aria-hidden','true');
 for(let i=0;i<4;i++)fleet.append(document.createElement('i'));
 hero.prepend(fleet);
 if('IntersectionObserver'in window)new IntersectionObserver(es=>hero.classList.toggle('lv-hero-cloud-active',es[0].isIntersecting)).observe(hero);
})();

/* The existing nav moves into the floating dock on scroll. Its occasional
   decorative weather is local animation (no location or network requests). */
(()=>{
 const nav=document.querySelector('.hero-navigation .quick')||document.querySelector('body>.quick.lv-docked');if(!nav)return;nav.classList.add('lv-cloud-menu');
 const weather=document.createElement('span');weather.className='lv-dock-weather';weather.setAttribute('aria-hidden','true');
 for(let i=0;i<6;i++){const flake=document.createElement('i');flake.style.setProperty('--drop-x',(10+i*16)+'%');flake.style.setProperty('--drop-delay',(i*.14)+'s');weather.append(flake)}
 nav.append(weather);let timer=0,docked=false;
 function selectWeather(){nav.dataset.lvWeather=Math.random()<.5?'rain':'snow'}
 function sync(){
  const next=nav.classList.contains('lv-docked');if(next===docked)return;docked=next;
  if(next){selectWeather();timer=setInterval(selectWeather,24000)}else{clearInterval(timer);delete nav.dataset.lvWeather}
 }
 new MutationObserver(sync).observe(nav,{attributes:true,attributeFilter:['class']});sync();
})();

/* All first-paint decorative controls and observers are installed. */
document.documentElement.dataset.lvDesignReady='true';
dispatchEvent(new Event('lv:boot-state'));
