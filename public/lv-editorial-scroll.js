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
/* Scroll drives the platter only while Spotify is stopped. Keep the
   previous angle on each handoff, so scrolling never fights the motor. */
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let frame=0;
 const baselines=new WeakMap();
 const write=(node,key,value)=>{if(node&&node.style.getPropertyValue(key)!==value)node.style.setProperty(key,value)};
 function paint(){frame=0;const stage=document.querySelector('.lv-vinyl-stage');if(!stage)return;
  const r=stage.getBoundingClientRect(),p=Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height)));
  const raw=reduced.matches?0:p*540,playing=stage.dataset.lvRecordPlaying==='true';
  const knob=stage.querySelector('.lv-volume-knob'),kr=knob?.getBoundingClientRect();
  const progress=reduced.matches?1:kr?Math.max(0,Math.min(1,(innerHeight-kr.top)/Math.max(120,innerHeight*.62))):0;
  const knobRaw=-135+270*progress;
  const last=baselines.get(stage);
  if(!last){
   write(stage,'--lv-record-spin',raw.toFixed(1)+'deg');
   write(knob,'--lv-volume-spin',knobRaw.toFixed(1)+'deg');
  }else if(!playing&&!last.playing){
   const angle=(parseFloat(stage.style.getPropertyValue('--lv-record-spin'))||0)+raw-last.raw;
   write(stage,'--lv-record-spin',angle.toFixed(1)+'deg');
   if(knob){
    const old=parseFloat(knob.style.getPropertyValue('--lv-volume-spin'));
    const angle=Math.max(-135,Math.min(135,(Number.isFinite(old)?old:knobRaw)+knobRaw-last.knobRaw));
    write(knob,'--lv-volume-spin',angle.toFixed(1)+'deg');
   }
  }
  if(!playing)write(knob,'--lv-volume-progress',progress.toFixed(3));
  baselines.set(stage,{raw,knobRaw,playing});
 }
 function queue(){if(!frame)frame=requestAnimationFrame(paint)}
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});addEventListener('lv:content',queue);addEventListener('lv:record-state',queue);reduced.addEventListener?.('change',queue);queue();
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

/* Elmo and Skylar: an inexpensive scroll-scrubbed lava frame and paw trail.
   Only a handful of SVG transforms change, and only near this section. */
(()=>{
 const section=document.getElementById('pets'),buttons=section?.querySelectorAll('.pet-tap');if(!section||!buttons?.length)return;
 const outline='M150 12 C182 12 199 27 226 30 C265 34 285 57 287 93 C290 129 276 145 284 181 C294 223 272 266 233 282 C204 296 181 286 150 296 C119 286 96 296 67 282 C28 266 6 223 16 181 C24 145 10 129 13 93 C15 57 35 34 74 30 C101 27 118 12 150 12Z';
 const center='M150 54 C209 54 247 99 247 163 C247 225 211 257 150 257 C89 257 53 225 53 163 C53 99 91 54 150 54Z';
 buttons.forEach((button,i)=>{
  const clip='lv-pet-lava-'+i,portraitClip=clip+'-portrait',photo=button.querySelector(':scope > img'),art=document.createElementNS('http://www.w3.org/2000/svg','svg');
  art.setAttribute('class','lv-pet-lava-frame');art.setAttribute('viewBox','0 -40 300 350');art.setAttribute('aria-hidden','true');art.setAttribute('focusable','false');
  art.innerHTML='<defs><clipPath id="'+clip+'"><path d="'+outline+'"/></clipPath></defs><path class="lv-lava-shadow" d="'+outline+'" transform="translate(1 6)"/><g clip-path="url(#'+clip+')"><path class="lv-lava-base" d="'+outline+'"/><g class="lv-lava-flow-a"><path class="lv-lava-one" d="M-76 55 C-32 -8 56 -15 82 36 C104 79 63 105 84 143 C105 183 180 155 198 216 C217 278 129 340 55 316 C-18 292 -7 233 15 210 C44 178 11 156 -21 132 C-52 111 -102 105 -76 55Z"/><path class="lv-lava-two" d="M173 -63 C249 -77 332 -14 326 55 C319 108 265 104 239 138 C219 168 251 200 284 211 C332 227 348 285 317 330 L248 351 C186 324 214 263 174 229 C131 191 116 148 150 106 C184 63 149 36 117 16 C84 -7 116 -52 173 -63Z"/></g><g class="lv-lava-flow-b"><path class="lv-lava-three" d="M24 44 C66 16 105 29 111 65 C116 95 89 113 62 109 C22 103 -13 70 24 44Z M242 176 C258 150 301 157 313 188 C326 223 298 251 269 241 C242 232 223 207 242 176Z"/><path class="lv-lava-four" d="M110 193 C148 163 189 185 193 229 C197 265 167 284 129 269 C93 255 83 216 110 193Z M240 39 C260 9 299 13 316 39 C330 62 314 80 287 79 C261 77 225 65 240 39Z"/></g></g><path d="'+outline+'" class="lv-lava-outline"/><path d="'+center+'" class="lv-lava-window"/><path d="'+center+'" class="lv-lava-inner-line"/>';
  // The opening is the precise inner oval plus a narrow breakout at the
  // top for the head. The bitmap cannot cover the lower or side frame.
  const ns='http://www.w3.org/2000/svg',mask=document.createElementNS(ns,'clipPath');mask.id=portraitClip;
  const aperture=document.createElementNS(ns,'path');aperture.setAttribute('d',center);mask.append(aperture);
  const head=document.createElementNS(ns,'path');head.setAttribute('d','M0 -40 H300 V8 C260 16 247 44 237 72 L221 103 H79 L63 72 C53 44 40 16 0 8Z');mask.append(head);art.querySelector('defs').append(mask);
  if(photo){
   const portrait=document.createElementNS(ns,'image');portrait.setAttribute('href',photo.getAttribute('src'));portrait.setAttribute('x',i===0?'35':'-1');portrait.setAttribute('y','-18');portrait.setAttribute('width',i===0?'230':'302');portrait.setAttribute('height','275');portrait.setAttribute('preserveAspectRatio','xMidYMin meet');portrait.setAttribute('clip-path','url(#'+portraitClip+')');portrait.setAttribute('class','lv-pet-portrait');art.append(portrait);
   const front=document.createElementNS(ns,'path');front.setAttribute('d','M247 163 C247 225 211 257 150 257 C89 257 53 225 53 163');front.setAttribute('class','lv-lava-front-rim');art.append(front);
   photo.classList.add('lv-pet-original-alt');
  }
  button.classList.add('lv-pet-framed');button.dataset.lavaPet=String(i);button.prepend(art);
  button.addEventListener('click',()=>{const feedback=section.querySelector('#pet-feedback');if(!feedback)return;feedback.dataset.lavaPet=String(i);
   const sparks=document.createElement('span');sparks.className='lv-pet-bubble-sparks';sparks.setAttribute('aria-hidden','true');
   sparks.innerHTML=Array.from({length:4},(_,j)=>'<svg class="lv-pet-bubble-spark lv-pet-bubble-spark-'+j+'" viewBox="0 0 28 28" focusable="false"><path d="M14 1 C15.5 9.5 18.5 12.5 27 14 C18.5 15.5 15.5 18.5 14 27 C12.5 18.5 9.5 15.5 1 14 C9.5 12.5 12.5 9.5 14 1Z"/></svg>').join('');
   feedback.querySelector('.lv-pet-bubble-sparks')?.remove();feedback.append(sparks);
  });
 });
 const trail=document.createElement('div');trail.className='lv-pet-paw-trail';trail.setAttribute('aria-hidden','true');
 const tracks=[[7,8,168],[18,15,191],[27,24,167],[37,32,188],[48,40,166],[56,49,188],[66,58,170],[76,67,191],[85,76,168],[94,85,187],[87,94,172]];
 tracks.forEach(([x,y,a],i)=>{
  const paw=document.createElementNS('http://www.w3.org/2000/svg','svg');paw.setAttribute('viewBox','0 0 28 28');paw.setAttribute('class','lv-walking-paw');paw.setAttribute('focusable','false');
  paw.style.setProperty('--paw-x',x+'%');paw.style.setProperty('--paw-y',y+'%');paw.style.setProperty('--paw-angle',a+'deg');paw.style.setProperty('--paw-delay',(.10+i*.065).toFixed(3));
  paw.innerHTML='<ellipse cx="6" cy="9" rx="3.1" ry="4.2" transform="rotate(-25 6 9)"/><ellipse cx="11.5" cy="5.5" rx="3.2" ry="4.3" transform="rotate(-7 11.5 5.5)"/><ellipse cx="17" cy="6" rx="3.2" ry="4.3" transform="rotate(12 17 6)"/><ellipse cx="22.3" cy="10" rx="3.1" ry="4.2" transform="rotate(29 22.3 10)"/><path d="M5 20 C5 16 10 12 14 12 C18 12 23 17 23 20 C23 26 17 23 14 23 C11 23 5 26 5 20Z"/>';
  trail.append(paw);
 });
 section.prepend(trail);section.classList.add('lv-pets-lava');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let frame=0,last='';
 function paint(){frame=0;const r=section.getBoundingClientRect(),p=reduced.matches?.58:Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height)));
  const next=p.toFixed(3);if(next===last)return;last=next;
  section.style.setProperty('--lv-pet-progress',next);
  section.style.setProperty('--lv-lava-x',(Math.sin(p*Math.PI*2)*29).toFixed(2)+'px');
  section.style.setProperty('--lv-lava-y',((p-.5)*140).toFixed(2)+'px');
  section.style.setProperty('--lv-lava-turn',((p-.5)*44).toFixed(2)+'deg');
 }
 function queue(){if(!frame)frame=requestAnimationFrame(paint)}
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});addEventListener('pageshow',queue);reduced.addEventListener?.('change',queue);queue();
})();

/* Real stock lava footage, color-graded into 60 crisp frames.
   A gentle autonomous flow accelerates with scrolling. Only visible lamps
   animate; reduced motion presents a still. No video controls/audio. */
(()=>{
 const section=document.getElementById('facebook');if(!section)return;
 const ns='http://www.w3.org/2000/svg',lamp=document.createElementNS(ns,'svg');
 lamp.setAttribute('viewBox','0 0 432 1515');lamp.setAttribute('preserveAspectRatio','none');lamp.setAttribute('class','lv-facebook-lamp lv-photographic-lamp lv-real-lava-lamp');
 lamp.setAttribute('role','img');lamp.setAttribute('aria-label','Iridescent glass lava lamp with flowing real wax that speeds up while scrolling');lamp.setAttribute('focusable','false');
 const glass='M126 252 Q216 258 306 252 C325 361 365 575 388 775 Q403 897 361 965 Q216 978 71 965 Q27 888 49 775 C68 560 97 355 126 252Z';
 lamp.innerHTML=`
  <defs>
   <clipPath id="lv-photo-lamp-glass"><path d="${glass}"/></clipPath>
   <linearGradient id="lv-lamp-reflection-left" x1="0" x2="1"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".38" stop-color="#fff" stop-opacity=".32"/><stop offset=".67" stop-color="#fff" stop-opacity=".15"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
   <linearGradient id="lv-lamp-reflection-right" x1="0" x2="1"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".19"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  </defs>
  <image href="/lv-facebook-lava-photo.webp" x="0" y="0" width="432" height="1515" preserveAspectRatio="xMidYMid meet"/>
  <g clip-path="url(#lv-photo-lamp-glass)">
   <svg class="lv-lava-film-window" x="38" y="245" width="358" height="732" viewBox="0 0 288 576" preserveAspectRatio="none" overflow="hidden">
     <image href="/lv-lava-real-poster.webp" x="0" y="0" width="288" height="576" preserveAspectRatio="none"/>
     <image class="lv-lava-film-atlas" href="/lv-lava-real-frames-1.webp" x="0" y="0" width="1440" height="3456" preserveAspectRatio="none"/>
     <image class="lv-lava-film-atlas" href="/lv-lava-real-frames-2.webp" x="0" y="0" width="1440" height="3456" preserveAspectRatio="none" opacity="0"/>
   </svg>
   <path d="M151 278C142 355 127 498 115 625C103 740 98 783 104 814C110 831 119 823 126 787C139 709 156 451 169 279Z" fill="url(#lv-lamp-reflection-left)"/>
   <path d="M267 279C284 411 298 564 306 705C312 777 324 831 333 815C342 800 333 725 326 655L291 279Z" fill="url(#lv-lamp-reflection-right)"/>
  </g>
 `;
 const lane=document.createElement('div');lane.className='lv-facebook-lamp-lane';lane.append(lamp);section.prepend(lane);section.classList.add('lv-has-lava-lamp');
 const atlases=[...lamp.querySelectorAll('.lv-lava-film-atlas')], reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let frame=0,last=-1,phase=29,boost=0,lastTime=0,visible=false,lastY=window.scrollY;
 function render(i){if(i===last)return;last=i;lamp.dataset.lavaFrame=String(i);
  const sheet=Math.floor(i/30),j=i%30;const atlas=atlases[sheet];
  atlas.setAttribute('x',String(-(j%5)*288));atlas.setAttribute('y',String(-Math.floor(j/5)*576));
  atlases.forEach((a,n)=>{const opacity=String(n===sheet?1:0);if(a.getAttribute('opacity')!==opacity)a.setAttribute('opacity',opacity)});
 }
 function active(){return visible&&!document.hidden&&!reduced.matches}
 function queue(){if(!frame&&active())frame=requestAnimationFrame(paint)}
 function stop(){if(frame)cancelAnimationFrame(frame);frame=0;lastTime=0;boost=0}
 function paint(now){frame=0;if(!active()){lastTime=0;return;}
  const dt=lastTime?Math.min(.08,(now-lastTime)/1000):0;lastTime=now;
  // Ease the change of direction at both ends of the actual footage.
  // Normal playback is slow, with a temporary acceleration while scrolling.
  boost*=Math.exp(-dt*4.6);
  const rate=10+24*boost;phase=(phase+dt*rate)%118;
  const index=Math.round(59*(.5-.5*Math.cos(phase*Math.PI/59)));
  lamp.dataset.lavaRate=String(Math.round(rate));render(index);queue();
 }
 function onScroll(){const y=window.scrollY,delta=Math.abs(y-lastY);lastY=y;if(!active()||delta<1)return;boost=Math.min(1,Math.max(boost,.18+delta/85));queue()}
 function refresh(){if(reduced.matches){stop();render(29);lamp.dataset.lavaRate='0';return}if(active())queue();else stop()}
 if('IntersectionObserver' in window){
  new IntersectionObserver(entries=>{visible=entries.some(x=>x.isIntersecting);refresh()},{threshold:0}).observe(lane);
 }else{const check=()=>{const r=lane.getBoundingClientRect();visible=r.bottom>0&&r.top<innerHeight;refresh()};addEventListener('scroll',check,{passive:true});addEventListener('resize',check,{passive:true});check()}
 addEventListener('scroll',onScroll,{passive:true});addEventListener('pageshow',refresh);document.addEventListener('visibilitychange',refresh);reduced.addEventListener?.('change',refresh);render(29);refresh();
})();
