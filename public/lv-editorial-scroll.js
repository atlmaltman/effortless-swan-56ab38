/* Two pre-rendered, repeating text textures share the exact same pixels in
   the body and both clipped boundaries. Only two transforms move on scroll;
   no per-word DOM measurements, text drawing, or hundreds of composited rows. */
(()=>{
 const section=document.getElementById('snapchat');if(!section)return;
 const phrase='LOVE YOURSELF',wall=document.createElement('div');wall.className='lv-snap-wall lv-snap-texture-wall';wall.setAttribute('aria-hidden','true');
 const planes=[0,1].map(()=>{const el=document.createElement('div');el.className='lv-snap-texture-plane';wall.append(el);return el});section.prepend(wall);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');const edges=[];
 if(typeof Path2D==='function'){
  [section.previousElementSibling,section.nextElementSibling].forEach((edge,ei)=>{
   if(!edge?.classList.contains('luke-edge'))return;
   const variants=[...edge.querySelectorAll(':scope > svg')].map(svg=>{
    const yellow=svg.querySelector('.edge-shift path');if(!yellow)return null;
    yellow.classList.add('lv-snap-canvas-yellow');
    if(ei===1)[...svg.children].filter(e=>e.tagName.toLowerCase()==='path'&&e.getAttribute('fill')==='var(--edge-to)').forEach(e=>e.classList.add('lv-snap-canvas-base'));
    return {svg,yellow,path:new Path2D(yellow.getAttribute('d'))};
   }).filter(Boolean);if(!variants.length)return;
   const canvas=document.createElement('canvas');canvas.className='lv-snap-edge-painted';canvas.setAttribute('aria-hidden','true');const ctx=canvas.getContext('2d');if(!ctx)return;
   edge.prepend(canvas);edges.push({edge,canvas,ctx,variants,ei,last:''});
  });
 }
 let frame=0,tiles=[],tileW=0,tileH=0,size=0,pad=0,travel=0,key='',lastShift=null,lastWindowWidth=0,lastPixelRatio=0;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const mod=(x,n)=>((x%n)+n)%n;
 function prepare(){
  if(key&&tiles.length&&innerWidth===lastWindowWidth&&devicePixelRatio===lastPixelRatio)return true;
  const style=getComputedStyle(wall),nextSize=parseFloat(style.fontSize)||50,ratio=Math.min(2,devicePixelRatio||1);
  const width=section.clientWidth,signature=[nextSize,width,ratio,style.color,style.fontFamily,style.fontWeight].join('|');
  if(signature===key&&tiles.length)return true;
  const sample=document.createElement('canvas').getContext('2d');if(!sample)return false;
  size=nextSize;travel=Math.min(540,width*.92);pad=Math.ceil(travel+size*3+24);const rowH=Math.max(1,Math.round(size*.84));
  const font=style.fontWeight+' '+size+'px '+style.fontFamily;
  sample.font=font;if('letterSpacing'in sample)sample.letterSpacing=style.letterSpacing;
  tileW=Math.ceil(sample.measureText(phrase).width+size*.21);tileH=rowH*2;
  if(tileW<1)return false;
  tiles=[0,1].map(i=>{
   const tile=document.createElement('canvas');tile.width=Math.round(tileW*ratio);tile.height=Math.round(tileH*ratio);const ctx=tile.getContext('2d');if(!ctx)return null;
   ctx.setTransform(tile.width/tileW,0,0,tile.height/tileH,0,0);ctx.font=font;ctx.fillStyle=style.color;ctx.textBaseline='alphabetic';if('letterSpacing'in ctx)ctx.letterSpacing=style.letterSpacing;
   ctx.fillText(phrase,0,i*rowH+size*.75);return tile;
  });
  if(tiles.some(t=>!t)){tiles=[];return false}
  for(let i=0;i<2;i++){
   const el=planes[i];el.style.left=-pad+'px';el.style.right=-pad+'px';
   el.style.backgroundImage='url("'+tiles[i].toDataURL('image/png')+'")';el.style.backgroundSize=tileW+'px '+tileH+'px';el.style.backgroundPosition=(-size*(i?3:1.1))+'px '+(-size*3)+'px';
  }
  for(const item of edges){item.last='';item.fill=getComputedStyle(item.edge).getPropertyValue(item.ei===0?'--edge-to':'--edge-from').trim()||'#fff36b'}
  key=signature;lastWindowWidth=innerWidth;lastPixelRatio=devicePixelRatio;lastShift=null;return true;
 }
 function paint(){
  frame=0;const r=section.getBoundingClientRect(),vh=innerHeight;
  // Don't rasterize or write moving layers when the chapter is offscreen.
  const near=r.bottom>-300&&r.top<vh+300;wall.classList.toggle('lv-snap-near',near);if(!near)return;
  if(!prepare())return;
  const phase=clamp((vh*.5-(r.top+r.height*.5))/Math.max(vh,r.height),-1,1);
  const shift=reduced.matches?0:Math.round(phase*travel*2)/2;
  if(shift!==lastShift){planes[0].style.transform='translate3d('+shift+'px,0,0)';planes[1].style.transform='translate3d('+(-shift)+'px,0,0)';lastShift=shift}
  for(const item of edges){
   const er=item.edge.getBoundingClientRect();if(!er.width||!er.height||er.bottom<-100||er.top>vh+100)continue;
   const active=item.variants.find(v=>v.svg.getBoundingClientRect().width>0);if(!active)continue;
   const {canvas,ctx}=item,ratio=Math.min(2,devicePixelRatio||1),width=Math.max(1,Math.round(er.width*ratio)),height=Math.max(1,Math.round(er.height*ratio));
   try{
    const ctm=active.yellow.getScreenCTM();if(!ctm)continue;
    const dx=ctm.e-er.left,dy=ctm.f-er.top,relativeTop=r.top-er.top;
    const stamp=[shift,width,height,ctm.a,ctm.b,ctm.c,ctm.d,dx,dy,relativeTop].map(x=>Math.round(x*100)/100).join('|');if(stamp===item.last)continue;
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,width,height);ctx.save();
    const sx=width/er.width,sy=height/er.height;ctx.setTransform(ctm.a*sx,ctm.b*sy,ctm.c*sx,ctm.d*sy,dx*sx,dy*sy);ctx.clip(active.path);
    ctx.setTransform(sx,0,0,sy,0,0);ctx.fillStyle=item.fill;ctx.fillRect(0,0,er.width,er.height);
    const y0=mod(relativeTop-size*3,tileH)-tileH;
    for(let i=0;i<2;i++){const origin=r.left-er.left-pad-size*(i?3:1.1)+(i?-shift:shift);const x0=mod(origin,tileW)-tileW;
     for(let y=y0;y<er.height;y+=tileH)for(let x=x0;x<er.width;x+=tileW)ctx.drawImage(tiles[i],x,y,tileW,tileH);
    }
    ctx.restore();item.edge.classList.add('lv-snap-canvas-active');item.last=stamp;
   }catch(e){item.edge.classList.remove('lv-snap-canvas-active');item.last='';try{ctx.restore()}catch{}}
  }
 }
 function queue(){if(!frame)frame=requestAnimationFrame(paint)}
 if('ResizeObserver'in window){let previousWidth=0;const ro=new ResizeObserver(entries=>{for(const entry of entries){if(entry.target===section&&Math.abs(entry.contentRect.width-previousWidth)>.5){previousWidth=entry.contentRect.width;key=''}}queue()});ro.observe(section);for(const item of edges)ro.observe(item.edge)}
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
  const next=reduced.matches?'0deg':(progress*360).toFixed(1)+'deg';if(moon.style.getPropertyValue('--lv-moon-spin')!==next)moon.style.setProperty('--lv-moon-spin',next);
 }
 function queue(){if(!frame)frame=requestAnimationFrame(paint)}
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});addEventListener('pageshow',queue);reduced.addEventListener?.('change',queue);queue();
})();
/* Spin only the record (not the needle/player) when the visitor scrolls. */
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let frame=0;
 function paint(){frame=0;const stage=document.querySelector('.lv-vinyl-stage');if(!stage)return;
  const r=stage.getBoundingClientRect(),p=Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height)));
  const next=reduced.matches?'0deg':(p*540).toFixed(1)+'deg';if(stage.style.getPropertyValue('--lv-record-spin')!==next)stage.style.setProperty('--lv-record-spin',next);
  const knob=stage.querySelector('.lv-volume-knob');if(knob){const kr=knob.getBoundingClientRect();const v=reduced.matches?1:Math.max(0,Math.min(1,(innerHeight-kr.top)/Math.max(120,innerHeight*.62)));
   const progress=v.toFixed(3);if(knob.style.getPropertyValue('--lv-volume-progress')!==progress){knob.style.setProperty('--lv-volume-progress',progress);knob.style.setProperty('--lv-volume-spin',(-135+270*v).toFixed(1)+'deg')}
  }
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
  const signature=motion.toFixed(3);if(edge.dataset.lvMotionPhase===signature)return;edge.dataset.lvMotionPhase=signature;
  edge.style.setProperty('--lv-music-wave-scale',(1+.19*motion).toFixed(3));
  edge.style.setProperty('--lv-music-note-lift',(-12*motion).toFixed(1)+'px');
  edge.style.setProperty('--lv-music-note-dip',(8*motion).toFixed(1)+'px');
  edge.style.setProperty('--lv-music-note-turn',(19*motion).toFixed(1)+'deg');
  edge.style.setProperty('--lv-music-star-scale',(1+.38*motion).toFixed(3));
 }
 function queue(){if(!frame)frame=requestAnimationFrame(paint)}
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});
 addEventListener('pageshow',queue);reduced.addEventListener?.('change',queue);queue();
})();


/* Keep ambient decorative motion alive only near the visible viewport.
   This avoids spending battery and GPU time on several offscreen chapters. */
(()=>{
 if(!('IntersectionObserver' in window))return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const zones=[...document.querySelectorAll('.hero,.chapter,#pets,#blog,.footer,.galactic-stage')];
 const smil=new Map(zones.map(z=>[z,[...z.querySelectorAll('svg')].filter(svg=>svg.querySelector('animate,animateTransform,animateMotion'))]));
 const io=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){target.classList.toggle('lv-motion-idle',!isIntersecting);
   for(const svg of smil.get(target)||[]){if(isIntersecting&&!reduced.matches)svg.unpauseAnimations?.();else svg.pauseAnimations?.()}
  }
 },{rootMargin:'90px 0px 90px 0px',threshold:0});
 for(const z of zones){z.classList.add('lv-motion-idle');io.observe(z)}
})();
