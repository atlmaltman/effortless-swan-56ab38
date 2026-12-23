/* One-shot, light movement of headings and copy only. Regular document scroll stays untouched. */
(()=>{"use strict";
 if(!("IntersectionObserver" in window)||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 const nodes=document.querySelectorAll(".chapter .copy > h2,.chapter .copy > p,#memories .lv-memories-head,#pets > h2");
 const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
     if(!entry.isIntersecting)continue;
     observer.unobserve(entry.target);
     // Content already visible on initial load or focused is not moved.
     if(entry.target.contains(document.activeElement))continue;
     entry.target.classList.add("lv-editorial-arrived");
   }
 },{threshold:.16,rootMargin:"0px 0px -6% 0px"});
 for(const node of nodes)observer.observe(node);
})();
/* Scroll-linked typography mural, including the yellow areas of the genuine
   SVG wave above and the genuine SVG zigzag below. All rows use one scroll phase. */
(()=>{
 const section=document.getElementById('snapchat');if(!section)return;
 const phrase='LOVE YOURSELF',wall=document.createElement('div');wall.className='lv-snap-wall';wall.setAttribute('aria-hidden','true');
 function makeRow(){
  const row=document.createElement('div');row.className='lv-snap-wall-row';
  for(let j=0;j<5;j++){const word=document.createElement('span');word.textContent=phrase;row.append(word);
   if(j===0){const marker=document.createElement('i');marker.className='lv-snap-baseline';marker.setAttribute('aria-hidden','true');word.append(marker)}
  }
  return row;
 }
 for(let i=0;i<48;i++)wall.append(makeRow());
 section.prepend(wall);
 const edgeCopies=[];
 // Draw fill AND words onto the same canvas path. The pixels outside yellow
 // remain transparent, so WebKit cannot composite an escaping text layer.
 // The original SVG remains on top to draw the existing traces and stickers.
 if(typeof Path2D==='function'){
  [section.previousElementSibling,section.nextElementSibling].forEach((edge,ei)=>{
   if(!edge?.classList.contains('luke-edge'))return;
   const variants=[...edge.querySelectorAll(':scope > svg')].map(svg=>{
    const group=svg.querySelector('.edge-shift'),yellow=group?.querySelector('path');
    if(!yellow)return null;
    yellow.classList.add('lv-snap-canvas-yellow');
    if(ei===1)[...svg.children].filter(e=>e.tagName.toLowerCase()==='path'&&e.getAttribute('fill')==='var(--edge-to)').forEach(e=>e.classList.add('lv-snap-canvas-base'));
    return {svg,yellow,path:new Path2D(yellow.getAttribute('d'))};
   }).filter(Boolean);
   if(!variants.length)return;
   const canvas=document.createElement('canvas');canvas.className='lv-snap-edge-painted';canvas.setAttribute('aria-hidden','true');
   const ctx=canvas.getContext('2d');if(!ctx)return;
   edge.prepend(canvas);edgeCopies.push({edge,canvas,ctx,variants,ei});
  });
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let frame=0;
 function paint(){
  frame=0;const r=section.getBoundingClientRect();
  const phase=Math.max(-1,Math.min(1,(innerHeight*.5-(r.top+r.height*.5))/Math.max(innerHeight,r.height)));
  const travel=Math.min(540,innerWidth*.92),shift=reduced.matches?0:phase*travel;
  wall.style.setProperty('--wall-travel',travel.toFixed(1)+'px');
  wall.style.setProperty('--wall-shift',shift.toFixed(1)+'px');
  const wallRect=wall.getBoundingClientRect(),rowH=wall.firstElementChild.getBoundingClientRect().height;
  if(!rowH)return;
  const style=getComputedStyle(wall),size=style.fontSize;
  for(const item of edgeCopies){
   const er=item.edge.getBoundingClientRect(),active=item.variants.find(v=>v.svg.getBoundingClientRect().width>0);
   if(!active||!er.width||!er.height)continue;
   if(er.bottom<-250||er.top>innerHeight+250)continue;
   const {canvas,ctx}=item,ratio=Math.min(3,window.devicePixelRatio||1);
   const width=Math.max(1,Math.round(er.width*ratio)),height=Math.max(1,Math.round(er.height*ratio));
   try{
    // Use the actual painted yellow path's screen transform, including wave motion
    // and the responsive SVG viewBox. The canvas yellow fill and text use the exact same clip.
    const ctm=active.yellow.getScreenCTM();if(!ctm)continue;
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,width,height);ctx.save();
    ctx.setTransform(ctm.a*ratio,ctm.b*ratio,ctm.c*ratio,ctm.d*ratio,(ctm.e-er.left)*ratio,(ctm.f-er.top)*ratio);
    ctx.clip(active.path);
    ctx.fillStyle=getComputedStyle(item.edge).getPropertyValue(item.ei===0?'--edge-to':'--edge-from').trim()||'#fff36b';
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.fillRect(0,0,er.width,er.height);
    ctx.font=style.fontWeight+' '+size+' '+style.fontFamily;
    ctx.fillStyle=style.color;ctx.textBaseline='alphabetic';ctx.textAlign='left';
    if('letterSpacing' in ctx)ctx.letterSpacing=style.letterSpacing;
    const measured=ctx.measureText(phrase).width;
    const first=Math.max(0,Math.floor((er.top-wallRect.top)/rowH)-1);
    for(let j=first;j<Math.min(wall.children.length,first+7);j++){
     const spans=[...wall.children[j].querySelectorAll('span')],baseline=spans[0].querySelector('.lv-snap-baseline').getBoundingClientRect().top-er.top;
     for(const span of spans){
      const wr=span.getBoundingClientRect();if(wr.right<er.left||wr.left>er.right)continue;
      ctx.save();ctx.translate(wr.left-er.left,baseline);if(measured>0)ctx.scale(wr.width/measured,1);ctx.fillText(phrase,0,0);ctx.restore();
     }
    }
    ctx.restore();
    // Fail safely: retain the original plain SVG if drawing is unavailable.
    item.edge.classList.add('lv-snap-canvas-active');
   }catch(e){item.edge.classList.remove('lv-snap-canvas-active');try{ctx.restore()}catch{}}
  }
 }
 function queue(){if(!frame)frame=requestAnimationFrame(paint)}
 if('ResizeObserver' in window){const ro=new ResizeObserver(queue);ro.observe(section);for(const e of [section.previousElementSibling,section.nextElementSibling])if(e)ro.observe(e)}
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});addEventListener('pageshow',queue);reduced.addEventListener?.('change',queue);queue();
})();
/* Continue the postal print seamlessly across the overlapping divider; its SVG clips the blue side. */
(()=>{
 const ig=document.getElementById('socials'),edge=ig?.nextElementSibling;
 if(!edge?.classList.contains('edge-love'))return;
 let frame=0;
 function align(){
  frame=0;const sectionTop=ig.getBoundingClientRect().top;
  const start=0;
  ig.style.setProperty('--lv-ig-pattern-start',start.toFixed(2)+'px');
  const offset=edge.getBoundingClientRect().top-sectionTop-start;
  edge.style.setProperty('--lv-ig-pattern-offset',offset.toFixed(2)+'px');
 }
 function queue(){if(!frame)frame=requestAnimationFrame(align)}
 if('ResizeObserver' in window){const ro=new ResizeObserver(queue);ro.observe(ig);ro.observe(edge)}
 addEventListener('resize',queue,{passive:true});addEventListener('pageshow',queue);queue();
})();
/* One scroll-scrubbed revolution of the moon. Pause whenever scrolling pauses,
   reverse on return, and respect reduced motion. Date/time still sets its phase. */
(()=>{
 const hero=document.querySelector('.hero');if(!hero)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let frame=0;
 function paint(){frame=0;const moon=hero.querySelector('.lv-moon');if(!moon)return;const r=hero.getBoundingClientRect();
  const progress=Math.max(0,Math.min(1,-r.top/Math.max(1,r.height*.78)));
  moon.style.setProperty('--lv-moon-spin',reduced.matches?'0deg':(progress*360).toFixed(1)+'deg');
 }
 function queue(){if(!frame)frame=requestAnimationFrame(paint)}
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});addEventListener('pageshow',queue);reduced.addEventListener?.('change',queue);queue();
})();
/* Spin only the record (not the needle/player) when the visitor scrolls. */
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let frame=0;
 function paint(){frame=0;const stage=document.querySelector('.lv-vinyl-stage');if(!stage)return;
  const r=stage.getBoundingClientRect(),p=Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height)));
  stage.style.setProperty('--lv-record-spin',reduced.matches?'0deg':(p*540).toFixed(1)+'deg');
 }
 function queue(){if(!frame)frame=requestAnimationFrame(paint)}
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});addEventListener('lv:content',queue);reduced.addEventListener?.('change',queue);queue();
})();


/* Scroll-scrubbed crescendo: the ribbons gently flex and the notes dance as
   the footer arrives. No timer, no layout shifts and no motion when reduced. */
(()=>{
 const edge=document.querySelector('.lv-music-edge');if(!edge)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let frame=0;
 function paint(){frame=0;const r=edge.getBoundingClientRect();
  const p=Math.max(0,Math.min(1,(innerHeight-r.top)/Math.max(1,innerHeight*.78)));
  const motion=reduced.matches?0:Math.sin(p*Math.PI);
  edge.style.setProperty('--lv-music-wave-scale',(1+.19*motion).toFixed(3));
  edge.style.setProperty('--lv-music-note-lift',(-19*motion).toFixed(1)+'px');
  edge.style.setProperty('--lv-music-note-dip',(8*motion).toFixed(1)+'px');
  edge.style.setProperty('--lv-music-note-turn',(19*motion).toFixed(1)+'deg');
  edge.style.setProperty('--lv-music-star-scale',(1+.38*motion).toFixed(3));
 }
 function queue(){if(!frame)frame=requestAnimationFrame(paint)}
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});
 addEventListener('pageshow',queue);reduced.addEventListener?.('change',queue);queue();
})();
