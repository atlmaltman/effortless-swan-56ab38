/* The Lukeverse: one original 8-bit dialogue world per existing chapter.
   Fact data remains owned by LV_FACTS / LV_FACTS_DEFAULT and the admin editor. */
(()=>{
'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const $=(s,r=document)=>r.querySelector(s);
const root=document.documentElement;
const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const facts=()=>window.LV_FACTS||window.LV_FACTS_DEFAULT;
if(!facts())return;
const kReplies=['I just explained ALL of that... and you said “k”?!','Not the single-letter response.','A whole paragraph. One letter. I cannot.'];
const yeeReplies=['Yeehaw! Sugar peaches, you found it.','A little Southern sparkle.','Yeehaw! Go on, be fabulous.'];
const fact=(t)=>({t:String(t),fact:true});
const prompt=(t)=>({t:String(t),fact:false});
const narration=(t,followup)=>({t:String(t)+(followup?' '+String(followup):''),fact:false});
const maps={
 hero:{sky:'#9ab5e5',hills:'#7b93c9',near:'#9dd1bb',ground:'#db917d',entry:'pipe',world:'space',intro:'welcome to the Lukeverse.',items:()=>[]},
 socials:{sky:'#f3b9d0',hills:'#d59abe',near:'#f3cbab',ground:'#c77791',entry:'jump',world:'rainbow',intro:'Wanna know a few of my favorite things?',items:f=>f.favorites.map(fact)},
 facebook:{sky:'#a9d4ee',hills:'#84b8d9',near:'#a0d1b1',ground:'#c68c71',entry:'car',world:'island',intro:'Wanna know a fun fact about me?',items:f=>[fact(f.originStory),fact(f.happyPlace)]},
 snapchat:{sky:'#f8d293',hills:'#dcad77',near:'#eadba0',ground:'#cf895f',entry:'spring',world:'chaos',intro:'Wanna discover my moods, reactions, and a Southern surprise?',items:f=>[...f.moods.map(fact),prompt('What happens when someone sends me “k”?'),...kReplies.map(fact),prompt('Ready for a little Southern surprise?'),...yeeReplies.map(fact)]},
 linkedin:{sky:'#a9dace',hills:'#82a9b3',near:'#a9c9b8',ground:'#82a4a0',entry:'lift',world:'city',intro:'Wanna know how my friends describe me?',items:f=>f.traits.map(fact)},
 portfolio:{sky:'#c8b3ef',hills:'#a69bc8',near:'#dbc1e7',ground:'#b28fc4',entry:'steps',world:'studio',intro:'Wanna know what I love creating?',items:f=>f.creative.map(fact)},
 memories:{sky:'#f4c5d9',hills:'#d4a3c4',near:'#eed5b0',ground:'#b57c9e',entry:'spring',world:'rainbow',intro:'Tap a postcard to explore one of my memories!',target:'#lv-postcards',items:()=>[]},
 blog:{sky:'#e5b4d3',hills:'#b29dc9',near:'#f3d4c9',ground:'#a990b8',entry:'steps',world:'studio',intro:'Wanna read a little more? Explore my journal below.',target:'#journal-list',items:()=>[]},
 pets:{sky:'#c6e2bd',hills:'#91bcb0',near:'#a9d093',ground:'#a9a77a',entry:'right',world:'garden',intro:'Wanna give Elmo and Skylar some love?',items:()=>[fact('Elmo received your love!'),fact('Skylar acknowledges your tribute.')]}
};
const ink='#382d4e',paper='#fffaf0';
const wardrobe={hero:0,socials:1,facebook:2,snapchat:3,linkedin:4,portfolio:5,pets:6,memories:7,blog:8};
const sceneRegistry=new Map();
const atlas=new Image(); atlas.src='/mini-luke-wardrobe-atlas.webp';
const atlasReady=()=>atlas.complete&&atlas.naturalWidth>0;
const heroWaveImage=new Image();heroWaveImage.src='/mini-luke-hero-wave.webp';
const spriteBounds=[[82,82,205,419],[369,82,275,419],[721,81,215,420],[68,546,219,437],[399,546,217,437],[725,549,215,434],[74,1027,216,457],[394,1027,217,457],[720,1027,216,457]];

function drawPlanet(c){const ctx=c.getContext('2d');if(!ctx)return;let r=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)};r(6,6,12,12,'#6554a7');r(9,3,6,18,'#6554a7');r(4,9,16,6,'#6554a7');r(7,7,10,10,'#a88cdb');r(10,5,4,14,'#a88cdb');r(5,10,5,4,'#a5e2d0');r(9,8,4,3,'#a5e2d0');r(14,14,4,3,'#64bcad');r(1,13,22,3,'#f0bd70');r(2,16,18,1,'#c88a7d');r(1,3,1,5,'#bc8b47');r(0,5,3,1,'#bc8b47');r(21,1,1,5,'#ac92d7');r(19,3,5,1,'#ac92d7')}
function Painter(ctx,scale=1){
 const r=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
 const p=(points,col)=>{ctx.fillStyle=col;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(Math.round(x),Math.round(y)):ctx.moveTo(Math.round(x),Math.round(y)));ctx.closePath();ctx.fill()};
 const star=(x,y,col,s=1)=>{r(x,y-2*s,s,5*s,col);r(x-2*s,y,5*s,s,col)};
 function cloud(x,y,s=1){
  // Reuse the original Lukeverse menu cloud silhouette in the little worlds.
  const shape=new Path2D('M14 49Q1 49 3 34Q-2 20 11 17Q12 4 27 8Q39 0 50 8Q62 0 73 8Q88 4 89 17Q102 20 97 34Q99 49 86 49Q74 57 63 49Q50 56 37 49Q26 57 14 49Z');
  ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(44*s/100,20*s/55);
  ctx.translate(0,4);ctx.fillStyle='#ae9ab680';ctx.fill(shape);ctx.translate(0,-4);
  ctx.fillStyle='#fff8e9';ctx.fill(shape);ctx.restore()
 }
 function hill(x,base,w,h,c,hi){
  p([[x,base],[x,base-h*.16],[x+w*.10,base-h*.16],[x+w*.10,base-h*.38],[x+w*.21,base-h*.38],[x+w*.21,base-h*.62],[x+w*.32,base-h*.62],[x+w*.32,base-h*.83],[x+w*.44,base-h*.83],[x+w*.44,base-h],[x+w*.57,base-h],[x+w*.57,base-h*.83],[x+w*.69,base-h*.83],[x+w*.69,base-h*.59],[x+w*.80,base-h*.59],[x+w*.80,base-h*.33],[x+w*.91,base-h*.33],[x+w*.91,base-h*.13],[x+w,base-h*.13],[x+w,base]],c);
  r(x+w*.46,base-h+2,w*.1,2,hi)
 }
 function road(w,h,y,col){
  r(0,y,w,h-y,ink);r(0,y,w,2,'#fbe1a9');r(0,y+2,w,1,'#9b6f78');
  for(let row=0;y+3+row*9<h;row++)for(let x=-18+(row%2)*9;x<w;x+=18){
   let yy=y+3+row*9;r(x+1,yy+1,16,7,col);r(x+2,yy+1,14,1,'#f2c396');r(x+2,yy+2,1,5,'#efd0ae');r(x+3,yy+7,14,1,'#916a79')
  }
 }
 function pipe(x,y,front=false){
  if(!front){r(x-1,y-27,25,27,ink);r(x+1,y-25,21,25,'#43a6a4');r(x+3,y-25,4,25,'#c1efd5');r(x+9,y-25,8,25,'#78d8cd');r(x+19,y-25,3,25,'#316381')}
  else {r(x-5,y-29,34,10,ink);r(x-3,y-27,30,6,'#7adbd0');r(x-1,y-26,4,5,'#c1f7df');r(x+23,y-26,4,5,'#3994a0');r(x-2,y-29,28,3,ink);r(x+1,y-28,22,1,'#25596e')}
 }
 function car(x,y){r(x-19,y-12,38,9,ink);r(x-17,y-10,34,6,'#ba6b79');r(x-13,y-15,21,7,ink);r(x-10,y-14,15,5,'#a4dafa');r(x-1,y-14,2,5,ink);r(x-18,y-9,3,2,'#ffe3a4');r(x+14,y-9,4,2,'#fbe4c0');r(x-13,y-5,6,5,ink);r(x+9,y-5,6,5,ink);r(x-11,y-4,2,3,'#c7bac6');r(x+11,y-4,2,3,'#c7bac6')}
 function spring(x,y){r(x-10,y-3,20,3,ink);r(x-8,y-5,16,2,'#f5e5bf');r(x-6,y-9,12,2,ink);r(x-4,y-12,8,2,'#b78ac7');r(x-8,y-14,16,2,ink);r(x-10,y-16,20,2,'#f7b46d')}
 function lift(x,y,up=0){r(x-14,y-44,2,44,'#5d708f');r(x+12,y-44,2,44,'#5d708f');r(x-13,y-44,26,3,'#53647f');r(x-14,y-up-3,28,4,ink);r(x-12,y-up-2,24,2,'#f3d9ab')}
 function palm(x,y){r(x,y-23,3,23,'#ac765c');r(x-1,y-20,4,4,'#c48a62');r(x-8,y-24,19,3,'#3c907b');r(x-11,y-21,11,3,'#54a98b');r(x+4,y-21,11,3,'#54a98b');r(x-5,y-27,7,3,'#3c907b');r(x+2,y-27,7,3,'#3c907b')}
 function screen(x,y){r(x-14,y-26,28,23,ink);r(x-11,y-23,22,15,'#7fc6c5');r(x-8,y-20,16,1,'#d9f6df');r(x-2,y-7,4,5,'#6e647e');r(x-9,y-2,18,2,ink)}
 function heart(x,y,c){r(x-5,y-3,4,3,c);r(x+1,y-3,4,3,c);r(x-6,y,12,4,c);r(x-4,y+4,8,2,c);r(x-2,y+6,4,2,c)}
 function pet(x,y,cat){const c=cat?'#f3d4a8':'#393844';r(x-9,y-13,18,9,c);r(x-11,y-17,5,7,cat?'#927373':'#2c2937');r(x+6,y-17,5,7,cat?'#927373':'#2c2937');r(x-6,y-10,2,2,cat?'#529cb6':'#f9eac8');r(x+4,y-10,2,2,cat?'#529cb6':'#f9eac8');r(x-3,y-5,6,2,cat?'#6d565e':'#b9a3a0');r(x-6,y-4,3,4,c);r(x+3,y-4,3,4,c)}
 function mini(x,y,walk=0,front=false,pose={},id='hero'){
  if(atlasReady()){
   const [cx,cy,cw,ch]=spriteBounds[wardrobe[id]??0];
   const targetH=55,targetW=targetH*cw/ch;
   ctx.imageSmoothingEnabled=false;
   ctx.drawImage(atlas,cx,cy,cw,ch,Math.round(x-targetW/2),Math.round(y-targetH),Math.round(targetW),targetH);
   return;
  }
  // A hand-pixelled cowboy Luke: four distinct walk poses, airborne
  // knees/arms, a waving hand, blinking eyes and a little hat bounce.
  const S=1.43,O='#3b2e48',hair='#755037',hairHi='#aa7951',skin='#e4aa83',hi='#ffdab2',jacket='#72b9be',shade='#388995',pants='#585477',shoe='#42374c';
  const R=(a,b,w,h,c)=>r(x+(a-10)*S,y+(b-30)*S,w*S,h*S,c);
  const gait=walk?Math.floor(walk/(Math.PI/2))%4:0;
  const strides=[-3,-1,3,1],stride=walk?strides[gait]:0;
  const bob=walk?(gait%2===0?-1:0):(pose.breathe?-1:0);
  // Silhouette, face, hair, warm cheek and tiny beard.
  R(5,1+bob,10,2,O);R(3,3+bob,14,7,O);R(5,2+bob,11,6,hair);R(7,2+bob,7,2,hairHi);R(3,6+bob,4,6,hair);
  R(6,6+bob,10,2,hairHi);R(7,8+bob,10,9,O);R(6,9+bob,4,4,skin);R(9,8+bob,7,8,hi);R(16,10+bob,2,4,skin);
  R(9,14+bob,7,2,'#aa745f');R(12,pose.blink?11+bob:10+bob,1,pose.blink?1:2,O);if(front)R(9,pose.blink?11+bob:10+bob,1,pose.blink?1:2,O);
  R(13,13+bob,3,1,'#fff4e2');R(10,16+bob,4,2,skin);
  // Stepped original cowboy hat, creased crown, band and turned-up brim.
  R(6,-6+bob,9,2,O);R(4,-4+bob,13,5,O);R(6,-5+bob,8,4,'#e0b16f');R(5,-3+bob,11,3,'#f0c98b');R(6,-5+bob,3,1,'#ffe0a5');
  R(11,-4+bob,4,2,'#c08b53');R(5,0+bob,11,1,'#784a44');
  R(0,0+bob,3,3,O);R(18,0+bob,3,3,O);R(2,2+bob,17,2,O);R(2,1+bob,17,2,'#d8a569');R(3,1+bob,15,1,'#f8d390');R(7,2+bob,7,1,'#9b6450');
  // Teal jacket, light shirt and blue bow tie.
  R(5,17+bob,10,9,O);R(6,17+bob,8,8,jacket);R(7,18+bob,2,6,shade);R(10,17+bob,1,5,'#f7f4da');
  R(8,18+bob,2,2,'#6268a3');R(11,18+bob,2,2,'#6268a3');R(10,19+bob,1,1,'#42417c');R(7,25,7,2,pants);
  if(pose.air){
   R(2,16,3,5,O);R(3,16,2,4,shade);R(1,14,3,3,skin);
   R(15,16,3,5,O);R(15,16,2,3,jacket);R(17,13,3,3,hi);
   R(5,26,4,2,pants);R(4,28,5,2,shoe);R(12,25,4,3,pants);R(13,28,5,2,shoe);
  }else{
   const arm=Math.round(-stride*.75),high=walk&&gait%2===0?1:0;
   R(3+arm,18-high,3,6,O);R(4+arm,19-high,2,4,shade);R(3+arm,23-high,3,2,skin);
   if(pose.wave){
    const wrist=pose.wave%2===0?1:0;
    R(14,18+bob,3,3,O);R(16,15+bob,2,5,jacket);R(17+wrist,12+bob,3,4,O);R(17+wrist,12+bob,2,3,hi);
   }else{
    R(15-arm,18+high,3,6,O);R(15-arm,19+high,2,4,jacket);R(15-arm,23+high,3,2,hi);
   }
   R(7+stride,26,3,3,pants);R(11-stride,26,3,3,pants);R(6+stride,29,5,1,shoe);R(10-stride,29,5,1,shoe);
  }
 }
 return{r,p,star,cloud,hill,road,pipe,car,spring,lift,palm,screen,heart,pet,mini}
}
function createScene(id,container,introCopy,insertBefore=null){
 const cfg=maps[id],game=make('div','lv-arcade-game');game.dataset.lvArcade=id;
 const stage=make('div','lv-arcade-stage');stage.style.setProperty('--arcade-sky',cfg.sky);
 const canvas=make('canvas','lv-arcade-world');canvas.setAttribute('aria-hidden','true');
 const slot=make('div','lv-arcade-slot'),measure=make('div','lv-arcade-measure');measure.setAttribute('aria-hidden','true');
 const bubble=make('button','lv-arcade-bubble');bubble.type='button';bubble.setAttribute('data-lv-haptic','');bubble.setAttribute('aria-label','Dialogue');bubble.tabIndex=-1;
 // Reuse the existing animated little-universe artwork (including its
 // orbit, pulse and star animation classes); unique SVG IDs avoid clashes.
 const originalUniverse=document.querySelector('.hero .universe-entry .little-universe')||document.querySelector('header.top .little-universe')||document.querySelector('.little-universe');
 let icon;
 if(originalUniverse){
  icon=originalUniverse.cloneNode(true);icon.classList.add('lv-arcade-planet');
  const ids=new Map();icon.querySelectorAll('[id]').forEach(n=>{const old=n.id,next='lv-arcade-'+id+'-'+old;ids.set(old,next);n.id=next});
  icon.querySelectorAll('*').forEach(n=>{for(const a of [...n.attributes]){let v=a.value;for(const [old,next] of ids){v=v.replaceAll('url(#'+old+')','url(#'+next+')');if(v==='#'+old)v='#'+next}if(v!==a.value)n.setAttribute(a.name,v)}});
 }else{icon=make('canvas','lv-arcade-planet');icon.width=icon.height=24;drawPlanet(icon)}
 icon.setAttribute('aria-hidden','true');
 const words=make('span','lv-arcade-words'),typed=make('span','lv-arcade-text'),caret=make('span','lv-arcade-caret'),cont=make('span','lv-arcade-continue');caret.setAttribute('aria-hidden','true');typed.setAttribute('aria-hidden','true');cont.setAttribute('aria-hidden','true');words.append(typed,caret);bubble.append(icon,words,cont);
 const announcement=make('span','lv-arcade-sr');announcement.setAttribute('aria-live','polite');announcement.setAttribute('aria-atomic','true');
 slot.append(measure,bubble);const count=make('span','lv-arcade-count');count.setAttribute('aria-live','off');const starIcon=make('i','lv-arcade-counter-star');starIcon.setAttribute('aria-hidden','true');const countText=make('span');count.append(starIcon,countText);count.hidden=true;stage.append(canvas,slot,count,announcement);game.append(stage);container.insertBefore(game,insertBefore);
 const ctx=canvas.getContext('2d');if(!ctx)return null;
 // Existing artwork IS the level. Position a tiny, transparent traveler over
 // real objects using their current layout, not fixed background rectangles.
 const section=container.closest('section')||container;
 const traveler=make('canvas','lv-arcade-traveler');traveler.width=64;traveler.height=72;traveler.setAttribute('aria-hidden','true');
 const travelCtx=traveler.getContext('2d');section.classList.add('lv-arcade-traveler-host');const overlayRoot=section.closest('main')||section;overlayRoot.classList.add('lv-arcade-platform-root');
 const portal=make('canvas','lv-arcade-portal');portal.width=42;portal.height=35;portal.setAttribute('aria-hidden','true');
 const portalCtx=portal.getContext('2d');
 const anchorSelectors={
  hero:[['.galactic-stage',.5,.66],['.hero-navigation .quick',.14,.9]],
  socials:[['.lv-camera-illustration',.5,.9],['.copy .cta',.15,0],['.lv-memories-head',.1,1]],
  facebook:[['.lv-facebook-lamp-lane .lv-facebook-lamp',.61,.9],['.visual .rainbow-art',.75,.48],['.visual .portrait',.72,.86],['.copy .cta',.2,.96]],
  snapchat:[['.visual .rainbow-art',.12,.70],['.visual .portrait',.22,.89],['.copy .cta',.21,.9]],
  linkedin:[['.lv-linkedin-saturn',.72,.63],['.visual .rainbow-art',.28,.60],['.copy .cta',.15,.9]],
  portfolio:[['.visual .custom-art',.45,.88],['.visual .rainbow-art',.28,.7],['.copy .cta',.2,.9]],
  pets:[['.petgrid .pet',.5,0]],memories:[['#lv-postcards .lv-real-postcard',.19,0]],
  blog:[['.journal-inner .jr-page',.12,0],['.journal-search',.12,0]]
 };
 const position=(node,point)=>{const sr=section.getBoundingClientRect(),rr=overlayRoot.getBoundingClientRect();node.style.left=(point.x+sr.left-rr.left)+'px';node.style.top=(point.y+sr.top-rr.top)+'px'};
 function findEdge(){let el=section.nextElementSibling;return el?.matches('.luke-edge,.lv-music-edge')?el:null;}
 // Sample each divider once, rather than asking the SVG engine for its
 // total length and 19 geometry queries for every candidate and every frame.
 const curveCache=new Map(),curveGeometry=new WeakMap();
 function curvePoint(x,exit=false){
  const now=performance.now(),cached=curveCache.get(exit);
  let samples=cached?.samples;
  if(!cached||now-cached.at>95){
   const edge=findEdge(),heroHill=id==='hero'&&!exit?section.querySelector('svg.galactic'):null;
   const svg=heroHill||(edge&&[...edge.querySelectorAll('svg')].find(s=>s.getBoundingClientRect().width>1));if(!svg)return null;
   const path=heroHill?heroHill.querySelector('path:nth-of-type(2)'):(svg.querySelector('.edge-trace')||svg.querySelector('.lv-music-wave path'));if(!path||!path.getTotalLength)return null;
   try{
    const matrix=path.getScreenCTM(),sr=section.getBoundingClientRect();if(!matrix)return null;
    const d=path.getAttribute('d')||'',old=curveGeometry.get(path);let raw=old?.d===d?old.points:null;
    if(!raw){
     // The hero hill is a single animated quadratic curve: evaluate the
     // original equation directly, keeping the footsteps on its exact shape.
     const m=d.match(/^M\s*([-+.\deE]+)\s+([-+.\deE]+)\s*Q\s*([-+.\deE]+)\s+([-+.\deE]+)\s+([-+.\deE]+)\s+([-+.\deE]+)\s*$/i);
     raw=[];
     if(m){const [x0,y0,cx,cy,x1,y1]=m.slice(1).map(Number);for(let i=0;i<=40;i++){const t=i/40,u=1-t;raw.push({x:u*u*x0+2*u*t*cx+t*t*x1,y:u*u*y0+2*u*t*cy+t*t*y1})}}
     else{const len=path.getTotalLength();if(!len)return null;for(let i=0;i<=48;i++){const pt=path.getPointAtLength(len*i/48);raw.push({x:pt.x,y:pt.y})}}
     curveGeometry.set(path,{d,points:raw});
    }
    samples=raw.map(p=>({x:matrix.a*p.x+matrix.c*p.y+matrix.e-sr.left,y:matrix.b*p.x+matrix.d*p.y+matrix.f-sr.top})).sort((a,b)=>a.x-b.x);
    curveCache.set(exit,{at:now,samples});
   }catch{return null}
  }
  if(!samples?.length)return null;
  let lo=0,hi=samples.length-1;while(hi-lo>1){const mid=(lo+hi)>>1;if(samples[mid].x<x)lo=mid;else hi=mid}
  const a=samples[lo],b=samples[hi],t=Math.max(0,Math.min(1,(x-a.x)/(b.x-a.x||1)));
  return{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t-1,curve:true};
 }
 addEventListener('resize',()=>curveCache.clear(),{passive:true});
 function standingPoint(){
  const point=stagePoint(),curve=curvePoint(point.x);
  // Follow the actual hills wherever they lie close to the dialogue. The
  // deeper postcard / journal layouts use their real objects instead.
  if(curve&&(id==='hero'||Math.abs(curve.y-point.y)<245))return curve;
  return null;
 }
 let route=null,routeRevision=0;
 function stagePoint(){
  const sr=section.getBoundingClientRect(),gr=stage.getBoundingClientRect(),narrow=gr.width<550;
  return{x:gr.left-sr.left+Math.min(60,gr.width*.22),y:gr.bottom-sr.top-8};
 }
 function chooseAnchor(target,exit=false){
  const sr=section.getBoundingClientRect();
  let options=(anchorSelectors[id]||[]).map(([selector,rx,ry])=>{
   const node=section.querySelector(selector)||document.querySelector(selector);if(!node)return null;const r=node.getBoundingClientRect();
   const x=r.left-sr.left+r.width*rx,y=r.top-sr.top+r.height*ry,dist=Math.hypot(x-target.x,y-target.y);
   if(r.width<10||r.height<10||x<30||x>sr.width-25||dist>620||dist<55)return null;
   if(y+sr.top<Math.max(-70,-innerHeight*.1)||y+sr.top>innerHeight+90)return null;
   return{x,y,dist,selector}
  }).filter(Boolean);
  // Prefer an actual nearby object (lamp, Saturn, rainbow) over fallback.
  return options[0]||{x:target.x-22,y:target.y+15,dist:30,selector:'local portal'};
 }
 function locateRoute(exit=false){
  const target=stagePoint(),anchor=chooseAnchor(target,exit);
  route=exit?{a:target,b:anchor}:{a:anchor,b:target};
  return route;
 }
 function drawTraveler(point,opts={}){
  position(traveler,{x:Math.round(point.x/2)*2,y:Math.round((point.y+10)/2)*2});traveler.style.visibility='visible';traveler.style.clipPath=opts.clip?'inset(0 0 '+opts.clip+'% 0)':'none';
  travelCtx.clearRect(0,0,64,72);travelCtx.imageSmoothingEnabled=false;
  const {tilt=0,squash=0,step=-1,wave=false}=opts;travelCtx.save();travelCtx.translate(32,67);travelCtx.rotate(tilt);travelCtx.scale(1+squash,1-squash);
  if(wave&&id==='hero'&&heroWaveImage.complete&&heroWaveImage.naturalWidth>0){const h=55,sw=579,sh=1083,w=h*sw/sh;travelCtx.drawImage(heroWaveImage,248,235,sw,sh,-w/2,-h,w,h)}else if(step>=0&&atlasReady()){
   // Alternate the two feet, retaining the face, hat and costume exactly.
   const [cx,cy,cw,ch]=spriteBounds[wardrobe[id]??0],h=55,w=Math.round(h*cw/ch),left=-Math.round(w/2),cut=Math.round(ch*.67),dh=Math.round(h*.67);
   travelCtx.drawImage(atlas,cx,cy,cw,cut,left,-h,w,dh);
   for(let j=0;j<2;j++){const sw=Math.round(cw/2),dw=Math.round(w/2),raise=j===step?2:0;travelCtx.drawImage(atlas,cx+j*sw,cy+cut,sw,ch-cut,left+j*dw,-h+dh-raise,dw,h-dh);}
  }else Painter(travelCtx).mini(0,0,0,true,{},id);travelCtx.restore();
 }
 function hideTraveler(){traveler.style.visibility='hidden';portal.style.visibility='hidden'}
 function showPipe(point,scale){
  position(portal,point);portal.style.visibility='visible';portal.style.transform='translate(-50%,-100%) scale('+scale+')';
  portalCtx.clearRect(0,0,42,35);Painter(portalCtx).pipe(9,33,false);Painter(portalCtx).pipe(9,33,true);
 }
 // Facebook's existing airy artwork gets three tiny cloud stepping stones,
 // not an entire game board. Their positions are tied to the real copy and
 // divider, and Mini Luke's path advances as the reader scrolls.
 const cloudSteps=id==='facebook'?[0,1,2]:[];
 function facebookClouds(){
  const sr=section.getBoundingClientRect(),gr=stage.getBoundingClientRect();
  const left=gr.left-sr.left,right=gr.right-sr.left,bottom=gr.bottom-sr.top;
  const pad=Math.min(40,gr.width*.18),span=Math.max(30,right-left-pad*2);
  const pts=[.08,.50,.92].map((f,i)=>({x:left+pad+span*f,y:bottom-15-(i===1?10:0)}));
  return{pts,end:curvePoint(pts[2].x)};
 }
 function alignRoad(){} // no persistent decorative platforms to cover icons.
 sceneRegistry.set(id,{id,section,game,stage,stagePoint,curvePoint,findEdge,cloudSteps,facebookClouds});
 const D=Painter(ctx);let W=200,H=138,started=false,visible=false,entryStart=0,frame=0,jumpStart=0,waveStart=0,idleTimer=0,shown=false,sequence=[],index=0,phase='closed',current=null,seen=new Set(),typingTimer=0,restTimer=0,transitionTimer=0,rev=0,letters=[],nextLetters=[],ti=0,ci=0,continueText='',departing=0;
 const split=s=>typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(s)].map(a=>a.segment):Array.from(s);
 function getMessages(){
  const invite={socials:'Tap the emojis to learn a few of my favorite things!',facebook:'Tap the emojis to discover more about me!',snapchat:'Try the mood ring and emojis to learn about me!',linkedin:'Tap the icons to see how my friends describe me!',portfolio:'Tap the icons to discover my creative side!',pets:'Tap Elmo or Skylar to give them some love!',memories:'Flip the postcards to explore my memories!',blog:'Explore my journal below.'};
  return[narration(id==='hero'?'Welcome to the Lukeverse! A little creative, a little adventurous, and never just one thing.':(introCopy||''),id==='hero'?'':invite[id]||'Tap the icons to discover more!')];
 }
 sceneRegistry.get(id).getText=()=>getMessages()[0].t;
 function updateMeasure(){if(!current)return;measure.textContent=current.t;measure.dataset.continue=continueText||'';}
 function measureCurrent(){
  if(!current)return;
  updateMeasure();
  const height=Math.max(68,Math.ceil(measure.getBoundingClientRect().height));
  slot.style.setProperty('--lv-dialogue-height',height+'px');
 }
 function updateCount(){const total=sequence.filter(x=>x.fact).length;countText.textContent=seen.size+' / '+total+' discovered'}
 function rebuild(){sequence=getMessages();seen.clear();updateMeasure();updateCount();if(started&&shown)open(0,true)}
 rebuild();
 function resize(){const rect=stage.getBoundingClientRect();W=Math.max(1,Math.round(rect.width/2));H=Math.max(1,Math.round(rect.height/2));canvas.width=W;canvas.height=H;ctx.imageSmoothingEnabled=false;measureCurrent();queue()}
 const sizeObserver=new ResizeObserver(resize);sizeObserver.observe(stage);atlas.addEventListener('load',queue,{once:true});

 function draw(now){
  ctx.clearRect(0,0,W,H);
  if(!started)return false;
  // The one shared mascot travels independently. Each guide only owns
  // its short typewritten introduction; all facts retain their original controls.
  return false;
 }
 function queue(){clearTimeout(idleTimer);if(!frame)frame=requestAnimationFrame(now=>{frame=0;const active=draw(now);if(visible&&started&&active)queue();else if(visible&&started&&!reduced.matches)idleTimer=setTimeout(queue,170)})}
 function clear(){clearTimeout(typingTimer);clearTimeout(restTimer);clearTimeout(transitionTimer)}
 function signal(){
  try{if(document.visibilityState==='hidden'||!visible||localStorage.getItem('lv-tap-feedback')==='off'||typeof navigator.vibrate!=='function')return;navigator.vibrate([18,55,18])}catch{}
 }
 function canContinue(){return id==='hero'||!!cfg.target||index<sequence.length-1}
 function finishTyping(token){
  if(token!==rev)return;
  phase='ready';typed.textContent=current.t;caret.classList.add('is-done');cont.textContent=continueText;
  if(continueText)cont.classList.add('ready');
  if(current.fact){seen.add(index);updateCount()}
  bubble.setAttribute('aria-label',typed.textContent+(continueText?' '+continueText:''));
  announcement.textContent=typed.textContent+(continueText?' '+continueText:'');
  if(canContinue())restTimer=setTimeout(signal,5000);
  // Guide remains available; scroll-driven movement handles section exits.
 }
 function typeNext(token){
  if(token!==rev)return;
  if(reduced.matches){finishTyping(token);return}
  if(ti<letters.length){typed.textContent+=letters[ti++];typingTimer=setTimeout(()=>typeNext(token),30);return}
  if(ci<nextLetters.length){cont.classList.add('ready');cont.textContent+=nextLetters[ci++];typingTimer=setTimeout(()=>typeNext(token),32);return}
  finishTyping(token)
 }
 function present(n,token){
  if(token!==rev)return;
  index=n;current=sequence[n];phase='typing';typed.textContent='';cont.textContent='';cont.classList.remove('ready');caret.classList.remove('is-done');
  continueText=id==='hero'?'Tap to enter':cfg.target?'Explore':'';
  letters=split(current.t);nextLetters=split(continueText);ti=ci=0;announcement.textContent='';measureCurrent();
  if(!reduced.matches){waveStart=performance.now();queue()}
  bubble.classList.remove('is-leaving','is-open');void bubble.offsetWidth;bubble.classList.add('is-open');bubble.tabIndex=0;bubble.setAttribute('aria-label',current.t+' Tap to finish typing.');
  typingTimer=setTimeout(()=>typeNext(token),reduced.matches?0:250)
 }
 function open(n,immediate=false){
  clear();departing=0;const token=++rev;phase='transition';
  if(!immediate&&bubble.classList.contains('is-open')&&!reduced.matches){
   bubble.classList.remove('is-open');bubble.classList.add('is-leaving');jumpStart=performance.now();queue();transitionTimer=setTimeout(()=>present(n,token),245)
  }else present(n,token)
 }
 bubble.addEventListener('click',()=>{
  if(phase==='typing'){clearTimeout(typingTimer);finishTyping(rev);return}
  if(phase!=='ready')return;
  if(id==='hero'){document.querySelector('.hero .hero-navigation .universe-entry')?.click();return}
  if(cfg.target){document.querySelector(cfg.target)?.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});return}
  const first=section.querySelector('.play-panel button:not([hidden]),.pet-tap');if(first){first.focus({preventScroll:true});first.scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'})}
 });
 function start(){if(started)return;started=true;entryStart=performance.now();queue()}
 if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);if(visible){start();queue()}else{clearTimeout(idleTimer);hideTraveler()}},{threshold:.19}).observe(game);
 else{visible=true;start()}
 addEventListener('lv:facts',rebuild);reduced.addEventListener?.('change',()=>{if(phase==='typing')finishTyping(rev);queue()});
 if(id==='hero')new MutationObserver(queue).observe(root,{attributes:true,attributeFilter:['data-lv-night']});
 resize();
 return{game,start,show(n){start();shown=true;entryStart=performance.now()-2900;open(n,true);queue()}}
}
// Preserve the exact existing section copy in the dialogue, removing only its
// separate visual duplicate after the scene has mounted successfully.
const copyText=el=>el?.textContent.trim()||'';
const mergeCopy=el=>el?.classList.add('lv-arcade-merged-copy');
const nav=$('.hero .hero-navigation'),heroCopy=$('.hero .howdy-intro-copy');if(nav){nav.classList.add('lv-arcade-nav');if(createScene('hero',nav,copyText(heroCopy)))mergeCopy(heroCopy)}
for(const id of ['socials','facebook','snapchat','linkedin','portfolio']){
 const chapter=document.getElementById(id),panel=$('.play-panel',chapter),copy=$('.copy>p',chapter);if(!panel)continue;
 if(createScene(id,panel.parentNode,copyText(copy),panel))mergeCopy(copy);
}
const pets=$('#pets');
if(pets){
 const copy=$(':scope>p',pets);
 if(createScene('pets',pets,copyText(copy),$('.petgrid',pets)))mergeCopy(copy);
}
for(const [id,selector,containerSelector] of [['memories','.lv-memories-head>p','.lv-memories-head'],['blog','.journal-intro','.journal-inner']]){
 const section=$('#'+id);if(!section)continue;const copy=$(selector,section),container=$(containerSelector,section);
 if(copy&&container&&createScene(id,container,copyText(copy),id==='blog'?copy.nextElementSibling:null))mergeCopy(copy);
}

// One Mini Luke, one outfit for the entire visit, one continuous journey.
(()=>{
 const host=make('div','lv-mini-viewport');host.setAttribute('data-mini-viewport','');document.body.append(host);
 // Measure the in-flow document, never the animated overflowing children.
 // The clipped full-height host follows native scrolling but cannot add
 // extra width (or height) to the page in mobile Safari.
 let hostHeight=0;
 function sizeHost(){const h=Math.max(document.body.offsetHeight,document.documentElement.clientHeight);if(h!==hostHeight){hostHeight=h;host.style.setProperty('--lv-mini-doc-height',h+'px')}}
 sizeHost();new ResizeObserver(sizeHost).observe(document.body);addEventListener('load',sizeHost,{once:true});

 const actor=make('canvas','lv-arcade-traveler lv-one-mini');actor.width=64;actor.height=72;actor.setAttribute('aria-hidden','true');host.append(actor);
 const actx=actor.getContext('2d');actx.imageSmoothingEnabled=false;
 const tapActor=make('button','lv-mini-hit');tapActor.type='button';tapActor.setAttribute('aria-label','Talk to Mini Luke');tapActor.style.visibility='hidden';host.append(tapActor);
 const pipeCanvas=make('canvas','lv-arcade-portal lv-one-pipe');pipeCanvas.width=42;pipeCanvas.height=35;pipeCanvas.setAttribute('aria-hidden','true');host.append(pipeCanvas);
 const pipeCtx=pipeCanvas.getContext('2d');
 const fallbackCloud=make('canvas','lv-mini-fallback-cloud');fallbackCloud.width=56;fallbackCloud.height=26;fallbackCloud.setAttribute('aria-hidden','true');Painter(fallbackCloud.getContext('2d')).cloud(4,2,1.05);host.append(fallbackCloud);
 const landingCloud=make('canvas','lv-mini-fallback-cloud lv-mini-next-cloud');landingCloud.width=56;landingCloud.height=26;landingCloud.setAttribute('aria-hidden','true');Painter(landingCloud.getContext('2d')).cloud(4,2,1.05);host.append(landingCloud);
 const speech=make('button','lv-mini-speech');speech.type='button';speech.setAttribute('aria-label','Mini Luke introduction');
 const originalPlanet=document.querySelector('.hero .universe-entry .little-universe');if(originalPlanet){const icon=originalPlanet.cloneNode(true);icon.setAttribute('aria-hidden','true');icon.classList.add('lv-mini-speech-planet');const ids=new Map();icon.querySelectorAll('[id]').forEach(n=>{const old=n.id,next='one-mini-'+old;ids.set(old,next);n.id=next});icon.querySelectorAll('*').forEach(n=>{for(const a of [...n.attributes]){let v=a.value;for(const [old,next] of ids){v=v.replaceAll('url(#'+old+')','url(#'+next+')');if(v==='#'+old)v='#'+next}if(v!==a.value)n.setAttribute(a.name,v)}});speech.append(icon)}
 const speechText=make('span','lv-mini-speech-text');speech.append(speechText);host.append(speech);
 const dots=make('button','lv-mini-dots','•••');dots.type='button';dots.setAttribute('aria-label','Tap to talk to Mini Luke');host.append(dots);
 let tapTimes=[],angerLevel=0,angerTimer=0,pendingAnger='',scrollStopTimer=0,readingTimer=0,typeTimer=0,hideTimer=0,scrolling=false,speechEpoch=0,speechReady=false,speechOpen=false,lastTalkKey='',fallbackPoint=null,fallbackSerial=0,pendingTalk=false,currentLine='';
 const talkVisits=new Map();
 const miniIntros={hero:'Hey, gorgeous! Welcome in.',socials:'My highlight reel, honey!',facebook:'Life updates. Tap an emoji!',snapchat:'Unfiltered me. Tap an emoji!',linkedin:'My work side, cutie.',portfolio:'My creative work, babe!',pets:'Meet my two real bosses.',memories:'My memories. Flip a postcard!',blog:'My journal has the tea.',music:'My soundtrack. Take a spin!'};
 const quips={hero:['Well, hello, handsome.','You again? I’m blushing.','It’s giving cosmic cowboy.','Slay, sugar!','Bestie, the boots!','Not me having a universe.','Main character energy.'],socials:['The camera eats first, babe.','You’re looking cute today.','The bloopers? Iconic.'],facebook:['The lamp is my co-star.','Vintage, but make it camp.','Don’t make me blush!'],snapchat:['Not the single-letter “k”!','My mood ring knows too much.','Yeehaw, gorgeous!'],linkedin:['Booked, busy and cute.','Business, but make it fashion.','Networking, darling.'],portfolio:['She’s creative!','Ideas? Absolutely.','You have excellent taste.'],pets:['Elmo runs PR.','Skylar judges us all.','They’re the stars, honey.'],memories:['A whole vacation era!','Elmo knows his angles.','Wish you were here, babe.'],blog:['The tea is piping hot.','Plot twist: more stories.','Dear diary, it’s me.'],music:['The Lukeverse Shuffle!','Save me a dance, cutie.','It’s a moment, babe!']};
 const outfits=Object.keys(wardrobe);
 let outfit=0;try{const previous=Number(sessionStorage.getItem('lv-mini-wardrobe'));if(sessionStorage.getItem('lv-mini-wardrobe')!==null)outfit=(previous+1)%outfits.length;sessionStorage.setItem('lv-mini-wardrobe',String(outfit))}catch{}
 let current=null,target=null,anchorOverride=null,overridePoint=null,overrideScroll=0,animationFrame=0,chooseFrame=0,startedHero=false,waveTimer=0,epoch=0,lastRendered=null;
 const vY=()=>window.scrollY||document.documentElement.scrollTop||0;
 let viewportSample=null,viewportAt=-Infinity;
 const vp=()=>{const now=performance.now();if(viewportSample&&now-viewportAt<12)return viewportSample;const v=window.visualViewport;viewportAt=now;return viewportSample={left:v?.offsetLeft||0,top:v?.offsetTop||0,w:v?.width||innerWidth,h:v?.height||innerHeight}};
 const invalidateViewport=()=>{viewportSample=null;viewportAt=-Infinity};
 addEventListener('resize',invalidateViewport,{passive:true});window.visualViewport?.addEventListener('resize',invalidateViewport,{passive:true});window.visualViewport?.addEventListener('scroll',invalidateViewport,{passive:true});
 const mobile=()=>vp().w<640;
 const pixelSize=(point=current)=>point?.compact?{w:56,h:63,scale:56/128}:mobile()||vp().h<=650?{w:76,h:86,scale:76/128}:{w:128,h:144,scale:1};
 const limits=(point=current)=>{const v=vp(),z=pixelSize(point),side=z.w>76?49:mobile()?23:36;return{x1:v.left+side,x2:v.left+v.w-side,y1:v.top+z.h+12,y2:v.top+v.h-(mobile()?55:44)}};
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const screenOf=p=>({x:p.x-window.scrollX,y:p.y-vY()});
 const docX=x=>x+window.scrollX,docY=y=>y+vY();
 const pointOf=(x,y,meta={})=>({...meta,x:x+window.scrollX,y:y+vY()});
 function clampScreen(p,point=current){const L=limits(point);return{x:clamp(p.x,L.x1,L.x2),y:clamp(p.y,L.y1,L.y2)}}
 let lastScreen=null,settleGeneration=0,landedKey='',scrollEpoch=0,dotDelay=0;
 let phoneMap=null,phoneRects=null,phoneRevision=0,phoneLastPlan=0,phoneBuildTimer=0,phoneBounds=null;
 let finaleMode='normal',finaleMap=null,finaleTimer=0,finaleBeat=0,finaleAnim=0,musicWelcomed=false;
 const musicSection=document.getElementById('music'),musicEdge=musicSection?.nextElementSibling;
 const musicScene=musicSection&&musicEdge?{id:'music',section:musicSection,game:musicSection,stage:musicEdge,getText:()=> 'Life on repeat! Here’s a little dance before you go.'}:null;
 const visibleFrame=p=>{const q=screenOf(p),L=limits(p);return q.x>=L.x1&&q.x<=L.x2&&q.y>=L.y1&&q.y<=L.y2};
 function currentScene(){
  const v=vp();const y=v.top+v.h*.58;
  if(phoneBounds){const dy=vY()+y;const matches=phoneBounds.filter(b=>b.top<=dy&&b.bottom>dy);return matches.find(b=>b.scene.id==='memories')?.scene||matches.at(-1)?.scene||phoneBounds.find(b=>b.top<=vY()+v.h&&b.bottom>vY())?.scene||sceneRegistry.get('hero')}
  const list=[...sceneRegistry.values()].filter(sc=>{const r=sc.section.getBoundingClientRect();return r.top<=y&&r.bottom>y});
  return list.find(sc=>sc.id==='memories')||list[list.length-1]||[...sceneRegistry.values()].find(sc=>{const r=sc.section.getBoundingClientRect();return r.top<v.top+v.h&&r.bottom>v.top})||sceneRegistry.get('hero');
 }
 function musicOnly(){if(['dance','farewell'].includes(finaleMode))return false;if(phoneMap?.musicY!=null)return phoneMap.musicY-vY()<=vp().top+18;const e=document.getElementById('music');if(!e)return false;return e.getBoundingClientRect().top<=vp().top+18}

 function docPoint(r,x=.5,y=0){return{x:r.left+window.scrollX+r.width*x,y:r.top+vY()+r.height*y}}
 function pointInScene(scene,p){const r=scene.section.getBoundingClientRect();return{x:p.x+r.left+window.scrollX,y:p.y+r.top+vY()}}
 function addCurve(list,scene,x,key,exit=false){
  const p=scene.curvePoint(x,exit);if(!p)return;
  list.push({...pointInScene(scene,p),key,kind:'curve',id:scene.id,scene,localX:p.x,exit});
 }
 function visibleElement(node){if(!node)return false;const r=node.getBoundingClientRect();return r.width>8&&r.height>8&&getComputedStyle(node).visibility!=='hidden'}
 function originalHeroCloud(){
  const scene=sceneRegistry.get('hero'),el=scene?.section.querySelector('.lv-hero-cloud-fleet i:nth-child(2)');
  if(!scene||!el)return null;const r=el.getBoundingClientRect(),v=vp(),L=limits();
  if(r.width<10||r.height<10)return null;
  const x=clamp(r.right-(mobile()?34:54),L.x1+1,L.x2-1);
  return pointOf(x,r.top+Math.max(3,r.height*.12),{id:'hero',scene,kind:'sky-cloud',key:'original-right-cloud',cloudEl:el})
 }
 function snapCloudPoints(scene,full){
  const sr=scene.section.getBoundingClientRect(),v=vp(),w=sr.width,step=mobile()?112:145;
  const start=full?0:Math.max(0,Math.floor((-sr.top-150)/step));
  const end=full?Math.ceil(sr.height/step):Math.min(Math.ceil(sr.height/step),Math.ceil((v.h-sr.top+150)/step));
  const out=[];
  for(let row=start;row<end;row++){
   const y=90+row*step;if(y>sr.height-32)continue;
   const sides=row%2?[.80,.24,.55]:[.22,.78,.48];
   for(let i=0;i<sides.length;i++){const x=clamp(w*sides[i],36,w-36);out.push({...pointInScene(scene,{x,y}),key:'snap-cloud:'+row+':'+i,kind:'cloud',id:'snapchat',scene,n:row})}
  }
  return out
 }
 function allPlatforms(full=false){
  const points=[],v=vp();
  for(const [id,scene] of sceneRegistry){
   const sr=scene.section.getBoundingClientRect();if(!full&&(sr.top>v.top+v.h+220||sr.bottom<v.top-220))continue;
   const targetX=scene.stagePoint().x,nearX=lastScreen?clamp(lastScreen.x-sr.left,38,sr.width-38):targetX;
   if(id==='memories')continue;
   if(id==='snapchat'){points.push(...snapCloudPoints(scene,full));continue;}
   if(scene.cloudSteps.length){
    const {pts}=scene.facebookClouds();pts.forEach((p,i)=>points.push({...pointInScene(scene,p),key:id+':cloud:'+i,kind:'cloud',id,scene,n:i}));
    addCurve(points,scene,pts[2].x,id+':edge');
    continue;
   }
   if(id==='hero'){const perch=originalHeroCloud();if(perch)points.push(perch);for(const f of (mobile()?[.12,.16,.20,.24,.28,.32,.36,.40,.44,.48,.52,.56,.60,.64,.68,.72,.76,.80,.84,.88]:[.08,.18,.30,.42,.54,.66,.78,.90])){addCurve(points,scene,sr.width*f,'hero:hill:'+f);addCurve(points,scene,sr.width*f,'hero:exit:'+f,true)}addCurve(points,scene,nearX,'hero:near-edge');if(mobile()){const pad=pixelSize().w/2+11;addCurve(points,scene,pad,'hero:phone-left');addCurve(points,scene,sr.width-pad,'hero:phone-right');addCurve(points,scene,pad,'hero:phone-left-exit',true);addCurve(points,scene,sr.width-pad,'hero:phone-right-exit',true)}continue;}
   // The actual existing control/artwork nearest its intro is a landing
   // surface, not a duplicate game card. A wave is the next section exit.
   const choices={socials:'#heart-tap',linkedin:'.play-panel button',portfolio:'.play-panel button',pets:'.petgrid .pet',blog:'.journal-search'};
   const obj=scene.section.querySelector(choices[id]||'.copy .cta');
   if(visibleElement(obj)){
    const r=obj.getBoundingClientRect();points.push({...docPoint(r,.5,0),key:id+':object',kind:'object',id,scene});
   }
   addCurve(points,scene,targetX,id+':edge');addCurve(points,scene,nearX,id+':near-edge');for(const f of (mobile()?[.13,.18,.23,.28,.33,.38,.43,.48,.53,.58,.63,.68,.73,.78,.83,.87]:[.12,.30,.50,.70,.88]))addCurve(points,scene,sr.width*f,id+':edge:'+f);
   const guide=pointInScene(scene,scene.stagePoint());
   if(!points.some(p=>p.id===id&&Math.hypot(p.x-guide.x,p.y-guide.y)<105)){
    points.push({...guide,key:id+':guide-cloud',kind:'guide-cloud',id,scene})
   }
  }
  const grid=document.getElementById('lv-postcards');
  const gr=grid?.getBoundingClientRect();if(gr&&(full||(gr.top<v.top+v.h+120&&gr.bottom>v.top-120)))[...grid.querySelectorAll('.lv-real-postcard')].forEach((card,i)=>{const r=card.getBoundingClientRect();if(r.width>8&&r.height>8&&(full||(r.top<v.top+v.h+120&&r.bottom>v.top-120))){const p=docPoint(r,mobile()?.90:.78,0);
   points.push({...p,y:p.y-(mobile()?30:40),key:'postcard-side:'+i,kind:'card-cloud',id:'memories',scene:sceneRegistry.get('memories'),card,n:i});}});
  // On wide layouts two postcards often fill an entire row. The empty
  // outer gutters form a real, continuous series of landing clouds so a
  // landscape user doesn't lose the character between rows.
  if(gr&&!mobile()){
   const scene=sceneRegistry.get('memories'),cards=[...grid.querySelectorAll('.lv-real-postcard')].map(el=>el.getBoundingClientRect()).filter(r=>r.width>8);
   if(cards.length){
    const left=Math.min(...cards.map(r=>r.left)),right=Math.max(...cards.map(r=>r.right)),v=vp();
    const lanes=[{x:(v.left+left)/2,gap:left-v.left},{x:(right+v.left+v.w)/2,gap:v.left+v.w-right}];
    for(const lane of lanes){
     if(lane.gap<43)continue;const compact=lane.gap<(pixelSize(null).w>76?98:76);
     const start=full?gr.top+70:Math.max(gr.top+70,v.top-120),end=full?gr.bottom:Math.min(gr.bottom,v.top+v.h+140);
     for(let yy=start;yy<=end;yy+=compact?86:110)points.push(pointOf(lane.x,yy,{key:'postcard-gutter:'+Math.round(lane.x)+':'+Math.round(yy+vY()),id:'memories',scene,kind:'cloud',compact}));
    }
   }
  }
  return points;
 }
 let blockCache=null,phoneBlockFrame=null,postcardHold=null,postcardFlipSettling=false,postcardFlipTimer=0;
 const skyScenery='.hero .lv-orb,.hero .lv-system,.hero #gh-planetA,.hero #gh-planetB,.hero .orbiting-moon';
 // Portraits have their own scroll/entrance transforms. Their live bounding
 // boxes must never be taken from the static map of other page elements.
 // The hero visual lane additionally protects the center (face) even if a
 // photo has not finished loading or is mid-transition on iOS.
 const guardPortraits=[...document.querySelectorAll('.hero .visual .portrait,.chapter .visual .portrait')];
 const skyOrbs=[...document.querySelectorAll('.hero .lv-orb,.hero .lv-system')];
 const heroVisual=document.querySelector('.hero .visual');
 let portraitFrame=null,obstacleFrame=null,liveRectMap=null;
 function portraitRects(){
  const sy=vY(),sx=window.scrollX,now=performance.now();
  if(portraitFrame&&portraitFrame.sy===sy&&portraitFrame.sx===sx&&now-portraitFrame.at<24)return portraitFrame.value;
  const value=[];
  const around=el=>{const b=liveRectMap?.get(el);return !b||b.bottom>sy-220&&b.top<sy+innerHeight+220};
  for(const el of guardPortraits){
   if(!around(el))continue;
   const r=el.getBoundingClientRect();if(r.width<8||r.height<8||r.top>innerHeight+40||r.bottom<-40)continue;
   value.push({left:r.left-5,right:r.right+5,top:r.top-5,bottom:r.bottom+5,portrait:true})
  }
  for(const el of skyOrbs){
   if(!around(el))continue;
   if(Number(getComputedStyle(el).opacity)<.06)continue;
   const r=el.getBoundingClientRect();if(r.width<8||r.height<8||r.top>innerHeight+40||r.bottom<-40)continue;
   value.push({left:r.left-6,right:r.right+6,top:r.top-6,bottom:r.bottom+6,portrait:true,sky:true})
  }
  // Flipping cards and responsive layouts can move or rotate them. Include
  // each visible card's actual bounds so the sprite never lands on its ink.
  for(const el of (liveRectMap?[...liveRectMap.keys()].filter(e=>e.classList.contains('lv-real-postcard')):document.querySelectorAll('#lv-postcards .lv-real-postcard'))){
   if(!around(el))continue;
   const r=el.getBoundingClientRect();if(r.width<8||r.height<8||r.top>innerHeight+40||r.bottom<-40)continue;
   value.push({left:r.left-2,right:r.right+2,top:r.top-2,bottom:r.bottom+2,portrait:true,card:true})
  }
  if(heroVisual&&mobile()&&around(heroVisual)){
   const r=heroVisual.getBoundingClientRect();
   if(r.width>12&&r.height>12&&r.top<innerHeight+40&&r.bottom>-40)value.push({left:r.left+r.width*.18,right:r.right-r.width*.18,top:r.top+r.height*.08,bottom:r.bottom-4,portrait:true})
  }
  portraitFrame={sy,sx,at:now,value};return value
 }

 // The spinning round record has a changing, oversized rectangular
 // transform bound. Its stable stage is the actual visual footprint.
 function obstructionRect(el){
  if(el.classList.contains('lv-vinyl-disc'))return el.closest('.lv-vinyl-stage')?.getBoundingClientRect()||el.getBoundingClientRect();
  return el.getBoundingClientRect()
 }
 function importantRects(){
  const now=performance.now(),sy=vY(),sx=window.scrollX;
  if(obstacleFrame&&obstacleFrame.sy===sy&&obstacleFrame.sx===sx&&now-obstacleFrame.at<13)return obstacleFrame.value;
  const value=readImportantRects();obstacleFrame={sy,sx,at:now,value};return value;
 }
 function readImportantRects(){
  const now=performance.now(),sy=vY(),sx=window.scrollX,delta=blockCache?sy-blockCache.sy:0;
  if(phoneRects){let value;if(phoneBlockFrame?.sy===sy&&phoneBlockFrame.sx===sx&&phoneBlockFrame.rects===phoneRects)value=phoneBlockFrame.value;else{value=phoneRects.filter(r=>r.bottom>sy-4&&r.top<sy+innerHeight+4).map(r=>({top:r.top-sy,bottom:r.bottom-sy,left:r.left-sx,right:r.right-sx}));phoneBlockFrame={sy,sx,rects:phoneRects,value}}const menu=document.querySelector('body>.quick.lv-docked');const mr=menu?.getBoundingClientRect();if(mr&&mr.width&&mr.height&&mr.bottom>0&&mr.top<innerHeight)value=[...value,{left:mr.left,right:mr.right,top:mr.top,bottom:mr.bottom}];return [...value,...portraitRects()]}
  if(blockCache&&now-blockCache.at<115&&Math.abs(delta)<160){
   const dx=sx-blockCache.sx;
   return [...blockCache.rects.map(r=>({left:r.left-dx,right:r.right-dx,top:r.top-delta,bottom:r.bottom-delta})).filter(r=>r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth),...portraitRects()];
  }
  const rects=[];
  for(const el of document.querySelectorAll('h1,h2,h3,.howdy-status,.lv-pencil-clue,.howdy-word,.eyebrow,.fact-copy,.fact-instruction,.fact-output,.fact-label,.copy>p:not(.lv-arcade-merged-copy),.lv-snap-prompt-card,.lv-real-postcard,.lv-facebook-lamp,.journal-search,.journal-page,a[href],button:not(.lv-mini-dots):not(.lv-mini-speech),input,select,textarea,img[alt],video,'+skyScenery)){
   if(el===actor||el.closest('.lv-arcade-game,.lv-mini-viewport')||el.matches(skyScenery)&&Number(getComputedStyle(el).opacity)<.06)continue;
   const r=obstructionRect(el),pad=el.matches(skyScenery)?15:0;if((r.width>10&&r.height>10||pad)&&r.bottom>-180&&r.top<innerHeight+180&&r.right>0&&r.left<innerWidth)rects.push({left:r.left-pad,right:r.right+pad,top:r.top-pad,bottom:r.bottom+pad});
  }
  blockCache={at:now,sy,sx,rects};
  return [...rects.filter(r=>r.bottom>0&&r.top<innerHeight),...portraitRects()];
 }
 addEventListener('resize',()=>{blockCache=null;phoneRects=null;phoneMap=null;liveRectMap=null;obstacleFrame=null;portraitFrame=null},{passive:true});
 function characterBox(x,y,z=pixelSize()){const half=z.w<=76?z.w*.23+2:z.w*.29+4;return{left:x-half,right:x+half,top:y-z.h*.79-4,bottom:y+3}}
 const overlap=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
 // Search nearby clear landing rectangles in distance order. Checking a
 // candidate stops at its first collision, not after scanning the whole
 // page. A grid fallback is bounded and only used when every local and
 // hand-authored perch is blocked.
 function safeCloud(preferred=lastScreen,blocks=importantRects(),compact=false){
  const v=vp(),scene=currentScene(),meta={key:compact?'compact-dock':'dock',kind:'fallback-cloud',id:scene?.id||'hero',scene,compact};
  const z=pixelSize(meta),cs=cloudSize(meta),L=limits(meta),inset=cs.w/2+5;
  const x1=Math.max(L.x1,v.left+inset),x2=Math.min(L.x2,v.left+v.w-inset),base=preferred||{x:v.left+v.w*.84,y:v.top+v.h*.68};
  const bx=clamp(base.x,x1,x2),by=clamp(base.y,L.y1,L.y2);
  const xs=[bx,bx-35,bx+35,x1,x2,v.left+v.w*.22,v.left+v.w*.36,v.left+v.w*.64,v.left+v.w*.78,v.left+v.w*.5];
  const ys=[by,by-30,by+30,by-65,by+65,v.top+v.h*.72,v.top+v.h*.58,v.top+v.h*.85,v.top+v.h*.4,v.top+v.h*.28,v.top+v.h*.5,L.y1,L.y2];
  const seen=new Set(),options=[];
  const add=(xx,yy)=>{const x=clamp(xx,x1,x2),y=clamp(yy,L.y1,L.y2),key=Math.round(x)+':'+Math.round(y);if(seen.has(key))return;seen.add(key);options.push({x,y,d:(x-bx)**2+(y-by)**2})};
  add(bx,by);for(const x of xs)for(const y of ys)add(x,y);
  options.sort((a,b)=>a.d-b.d);
  for(const q of options)if(clearScreen(q.x,q.y,z,cs,blocks))return pointOf(q.x,q.y,meta);
  // No regular platform in the visible screen. Search a compact cloud,
  // rather than spend many frames trying impossible full-size landings.
  if(!compact)return null;
  let best=null,bestD=Infinity;
  for(let y=L.y1;y<=L.y2;y+=20)for(let x=x1;x<=x2;x+=20){const d=(x-bx)**2+(y-by)**2;if(d>=bestD)continue;if(clearScreen(x,y,z,cs,blocks)){best={x,y};bestD=d}}
  return best?pointOf(best.x,best.y,meta):null;
 }
 function isFloatingCloud(p){return p&&(p.kind==='guide-cloud'||p.kind==='fallback-cloud')}
 const isCardPlatform=p=>p?.kind==='card-cloud'||p?.kind==='postcard';
 const needsCloud=p=>isFloatingCloud(p)||p?.kind==='cloud'||p?.kind==='card-cloud';
 function inSnapSection(p){
  if(!p)return false;
  const bounds=phoneBounds?.find(b=>b.scene.id==='snapchat');
  if(bounds)return p.y>bounds.top+8&&p.y<bounds.bottom-8;
  const snap=sceneRegistry.get('snapchat')?.section;if(!snap)return false;const r=snap.getBoundingClientRect();return p.y>r.top+vY()+8&&p.y<r.bottom+vY()-8;
 }
 let lastCloudRepair=0;

 function clearScreen(x,y,z,cloud,blocks){
  const box=characterBox(x,y,z);box.bottom=y-2;
  const c=cloud?{left:x-cloud.w/2,right:x+cloud.w/2,top:y-7,bottom:y-7+cloud.h}:null;
  let sum=0;
  for(const b of blocks){
   if(c&&overlap(c,b)>(b.portrait?1:12))return false;
   const hit=overlap(box,b);if(b.portrait&&hit>=1)return false;sum+=hit;if(sum>=18)return false;
  }
  return true;
 }
 function landingClear(p,blocks){
  return !!p&&clearScreen(p.x-window.scrollX,p.y-vY(),pixelSize(p),needsCloud(p)?cloudSize(p):null,blocks)
 }
 function routeClear(from,to,blocks){
  if(!from)return true;
  const a=screenOf(from),b=screenOf(to),distance=Math.hypot(b.x-a.x,b.y-a.y);
  const walking=from.kind==='curve'&&to.kind==='curve'&&from.scene===to.scene&&from.exit===to.exit;
  for(const t of [.20,.40,.60,.80]){
   const x=a.x+(b.x-a.x)*t;let y=a.y+(b.y-a.y)*t;
   if(!walking)y-=Math.sin(Math.PI*t)*Math.min(46,Math.max(24,distance*.22));
   const box=characterBox(x,y);box.bottom=y-2;
   if(blocks.some(r=>overlap(box,r)>18))return false;
  }return true
 }
 function clearCurve(p,blocks){
  if(landingClear(p,blocks))return p;
  if(p.kind!=='curve'||!p.scene)return null;
  for(const delta of [40,-40,80,-80,120,-120,160,-160]){
   const x=p.localX+delta,sr=p.scene.section.getBoundingClientRect();if(x<40||x>sr.width-40)continue;
   const pp=p.scene.curvePoint(x,p.exit);if(!pp)continue;const n={...p,...pointInScene(p.scene,pp),localX:pp.x};
   if(landingClear(n,blocks))return n;
  }return null
 }
 const cloudSize=p=>p?.compact?{w:40,h:19}:pixelSize(p).w<=76?{w:64,h:30}:{w:86,h:40};
 const cloudFrame=document.createElement('canvas');cloudFrame.width=56;cloudFrame.height=26;Painter(cloudFrame.getContext('2d')).cloud(4,2,1.05);let cloudMask='';
 function showFallback(p){
  if(!needsCloud(p)||!visibleFrame(p)||p===current&&!target&&actor.style.visibility==='hidden'){fallbackCloud.style.visibility='hidden';return}
  const q=clampScreen(screenOf(p)),{w:cw,h:ch}=cloudSize(p);
  fallbackCloud.style.setProperty('width',cw+'px','important');fallbackCloud.style.setProperty('height',ch+'px','important');
  const box={left:q.x-cw/2,right:q.x+cw/2,top:q.y-7,bottom:q.y-7+ch};
  const masks=importantRects().filter(r=>overlap(box,r)>(r.portrait?1:12)).map(r=>{
   const x=Math.floor((r.left-box.left-2)*56/cw),y=Math.floor((r.top-box.top-2)*26/ch);
   return[x,y,Math.ceil((r.right-box.left+2)*56/cw)-x,Math.ceil((r.bottom-box.top+2)*26/ch)-y];
  });
  const key=masks.map(a=>a.join(',')).join(';');
  if(key!==cloudMask){cloudMask=key;const c=fallbackCloud.getContext('2d');c.clearRect(0,0,56,26);c.drawImage(cloudFrame,0,0)}
  fallbackCloud.style.left='0px';fallbackCloud.style.top='0px';fallbackCloud.style.transform='translate3d('+docX(q.x).toFixed(2)+'px,'+docY(q.y-3).toFixed(2)+'px,0) translate(-50%,-4px)';fallbackCloud.style.visibility=masks.length?'hidden':'visible';
  // Never render a stationary cloud rider without their actual cloud.
  if(masks.length&&p===current&&!target&&finaleMode==='normal'){
   const dock=findClearLanding(q,importantRects());
   if(dock&&(dock.key!==p.key||Math.hypot(dock.x-p.x,dock.y-p.y)>4)){recoverLanding(dock);return}
   if(performance.now()-lastCloudRepair>80){lastCloudRepair=performance.now();scheduleChoose()}
  }
 }
 function placeLandingCloud(p){
  if(!needsCloud(p)){landingCloud.style.visibility='hidden';return}
  if(route&&needsCloud(route.origin)&&Math.abs(route.origin.x-p.x)<58&&Math.abs(route.origin.y-p.y)<38){landingCloud.style.visibility='hidden';return}
  const q=screenOf(p),{w:cw,h:ch}=cloudSize(p),L=limits();
  landingCloud.style.setProperty('width',cw+'px','important');landingCloud.style.setProperty('height',ch+'px','important');
  if(q.y<L.y1||q.y>L.y2){landingCloud.style.visibility='hidden';return}
  const box={left:q.x-cw/2,right:q.x+cw/2,top:q.y-7,bottom:q.y-7+ch};
  if(importantRects().some(r=>overlap(box,r)>(r.portrait?1:12))){landingCloud.style.visibility='hidden';return}
  landingCloud.style.left='0px';landingCloud.style.top='0px';landingCloud.style.transform='translate3d('+docX(q.x).toFixed(2)+'px,'+docY(q.y-3).toFixed(2)+'px,0) translate(-50%,-4px)';landingCloud.style.visibility='visible'
 }
 function speechScene(){return current&&(current.id==='music'?musicScene:(sceneRegistry.get(current.id)||sceneRegistry.get('hero')))}
 function positionOverlay(el,x,y){el.style.left=x+'px';el.style.top=y+'px'}
 function applyTheme(el,scene){const cs=scene?getComputedStyle(scene.game):null;el.style.setProperty('--mini-fill',cs?.getPropertyValue('--arcade-bubble-fill').trim()||'#fff4df');el.style.setProperty('--mini-ink',cs?.getPropertyValue('--arcade-bubble-ink').trim()||'#514763')}
 function aimTail(el,box,q,z){
  const head={x:q.x,y:q.y-z.h*.69};
  const x1=box.x,x2=box.x+box.w,y1=box.y,y2=box.y+box.h;
  const candidates=[
   {side:'left',x:x1,y:clamp(head.y,y1+10,y2-10)},
   {side:'right',x:x2,y:clamp(head.y,y1+10,y2-10)},
   {side:'top',x:clamp(head.x,x1+10,x2-10),y:y1},
   {side:'bottom',x:clamp(head.x,x1+10,x2-10),y:y2}
  ].filter(a=>a.side==='left'?head.x<=x1:a.side==='right'?head.x>=x2:a.side==='top'?head.y<=y1:head.y>=y2);
  candidates.sort((a,b)=>Math.hypot(a.x-head.x,a.y-head.y)-Math.hypot(b.x-head.x,b.y-head.y));
  const best=candidates[0]||{side:'bottom',x:clamp(head.x,x1+10,x2-10),y:y2};
  el.dataset.tail=best.side;el.style.setProperty('--mini-tail-offset',((best.side==='left'||best.side==='right')?best.y-y1:best.x-x1)+'px');
 }
 function placeDots(){
  if(!current||target||scrolling||speechOpen||musicOnly()||actor.style.visibility==='hidden')return;
  const scene=speechScene(),q=clampScreen(screenOf(current)),v=vp(),z=pixelSize(),w=44,h=32,blocks=importantRects();
  applyTheme(dots,scene);
  const options=[],body=characterBox(q.x,q.y,z);
  for(const side of [1,-1])for(const dy of [0,-26,24,48]){
   const x=clamp(q.x+side*(z.w*.29+6)-(side===-1?w:0),v.left+7,v.left+v.w-w-7),y=clamp(q.y-z.h*.74+dy,v.top+7,v.top+v.h-h-7);
   const box={left:x-4,right:x+w+4,top:y-4,bottom:y+h+4};
   if(overlap(box,body)<1&&!blocks.some(r=>overlap(box,r)>4))options.push({x,y,side,score:Math.abs(dy)});
  }
  // If there is no space to either side, offer the dots above the hat.
  const xx=clamp(q.x-w/2,v.left+7,v.left+v.w-w-7),yy=q.y-z.h*.82-h-10;
  if(yy>v.top+7){const rect={left:xx-4,right:xx+w+4,top:yy-4,bottom:yy+h+4};if(overlap(rect,body)<1&&!blocks.some(r=>overlap(rect,r)>4))options.push({x:xx,y:yy,side:1,score:15})}
  options.sort((a,b)=>a.score-b.score);
  const best=options[0];
  if(!best){dots.style.visibility='hidden';return}
  aimTail(dots,{x:best.x,y:best.y,w,h},q,z);positionOverlay(dots,best.x+window.scrollX,best.y+vY());dots.style.visibility='visible';dots.classList.remove('is-leaving');dots.classList.add('is-ready')
 }
 function placeSpeech(){
  if(!current||target||scrolling||actor.style.visibility==='hidden')return false;
  const p=lastRendered||current,q=screenOf(p),v=vp(),z=pixelSize(),w=speech.offsetWidth||200,h=speech.offsetHeight||70;
  const cx=x=>clamp(x,v.left+8,v.left+v.w-w-8),cy=y=>clamp(y,v.top+8,v.top+v.h-h-8);
  const head={x:q.x,y:q.y-z.h*.69},body=characterBox(q.x,q.y,z),blocks=importantRects();
  const choices=[];
  // Only use spaces immediately beside, above, or below the speaker.
  // Never search unrelated gaps elsewhere on the screen.
  for(const side of [1,-1])for(const offset of [-.5,-.25,0,.25,.55]){
   const x=side>0?body.right+9:body.left-w-9;
   choices.push({x:cx(x),y:cy(head.y-h*.5+h*offset)})
  }
  const edgeFarewell=finaleMode==='farewell'&&current.id==='portfolio';
  for(const offset of [0,-w*.25,w*.25]){
   choices.push({x:cx(head.x-w*.5+offset),y:cy(body.top-h-8)});
   for(const gap of (edgeFarewell?[10,24,38]:[10]))choices.push({x:cx(head.x-w*.5+offset),y:cy(body.bottom+gap)})
  }
  function separation(a){
   return Math.hypot(clamp(head.x,a.x,a.x+w)-head.x,clamp(head.y,a.y,a.y+h)-head.y)
  }
  const ranked=choices.map(a=>{
   const b={left:a.x,right:a.x+w,top:a.y,bottom:a.y+h};
   const near=separation(a),cover=blocks.reduce((sum,r)=>sum+overlap(b,r),0),self=overlap(b,body),overPortrait=portraitRects().some(r=>overlap(b,r)>1&&!(current.kind==='sky-cloud'&&r.sky));
   return{...a,near,cover,self,overPortrait,score:cover*14+self*250+near*5}
  }).filter(a=>a.near<=(edgeFarewell?102:54)&&a.self<10&&!a.overPortrait).sort((a,b)=>a.score-b.score);
  // Prefer no obstruction. Even on very crowded screens, proximity
  // outranks a detached bubble in a completely unrelated blank area.
  const best=ranked[0];if(!best)return false;
  positionOverlay(speech,best.x+window.scrollX,best.y+vY());aimTail(speech,{x:best.x,y:best.y,w,h},q,z);
  speech.dataset.anchorX=String(p.x);speech.dataset.anchorY=String(p.y);return true
 }
 function hideSpeech(pop=true,offerDots=false){
  const token=++speechEpoch;clearTimeout(readingTimer);clearTimeout(typeTimer);clearTimeout(hideTimer);speechOpen=false;speechReady=false;
  speech.classList.remove('is-open');if(pop&&getComputedStyle(speech).visibility==='visible'){speech.classList.add('is-leaving');hideTimer=setTimeout(()=>{if(token!==speechEpoch)return;speech.classList.remove('is-leaving');speech.style.visibility='hidden';if(offerDots&&!scrolling&&!target)placeDots()},220)}else{speech.classList.remove('is-leaving');speech.style.visibility='hidden';if(offerDots&&!scrolling&&!target)placeDots()}
 }
 function say(force=false,override='',tone='angry'){
  if(!current||target||scrolling||actor.style.visibility==='hidden')return;const scene=speechScene();if(!scene)return;
  const key=scene.id;if(!force&&lastTalkKey===key){placeDots();return}
  lastTalkKey=key;clearTimeout(hideTimer);clearTimeout(readingTimer);clearTimeout(typeTimer);const count=talkVisits.get(key)||0,lines=quips[key]||['Well, hey there, again!'];const angry=tone==='angry'?(override||pendingAnger):'';pendingAnger='';const text=override||angry||(count?lines[(count-1)%lines.length]:(miniIntros[key]||'Explore the Lukeverse!'));if(!override&&!angry)talkVisits.set(key,count+1);currentLine=text;
  applyTheme(speech,scene);dots.style.visibility='hidden';dots.classList.remove('is-ready');
  const homeChat=mobile()&&current.kind==='sky-cloud';
  const compact=true;
  speech.classList.toggle('lv-mini-compact',compact);speech.classList.toggle('lv-mini-angry',!!angry);
  speech.style.width=(mobile()?Math.min(156,Math.max(128,vp().w-118)):Math.min(202,Math.max(156,vp().w-96)))+'px';
  speech.style.height='auto';speechText.textContent=text;speech.style.visibility='hidden';speech.classList.remove('is-leaving');speech.classList.add('is-open');
  let height=Math.ceil(speech.offsetHeight);if(compact)height=Math.min(height,mobile()?62:76);speech.style.height=height+'px';
  delete speech.dataset.anchorX;delete speech.dataset.anchorY;
  if(!placeSpeech()&&mobile()){
   speech.classList.add('lv-mini-compact');speech.style.width=Math.min(135,vp().w-100)+'px';speech.style.height='auto';height=Math.ceil(speech.offsetHeight);speech.style.height=Math.min(height,62)+'px';
   if(!placeSpeech()){speech.classList.remove('is-open');placeDots();return}
  }else if(!speech.dataset.anchorX){speech.classList.remove('is-open');placeDots();return}
  speechText.textContent='';speechOpen=true;speechReady=false;speech.style.visibility='visible';
  const token=++speechEpoch,letters=Array.from(text);let i=0;
  const finish=()=>{if(token!==speechEpoch)return;speechReady=true;speechText.textContent=text;speech.setAttribute('aria-label',text);readingTimer=setTimeout(()=>hideSpeech(true,true),5000)};
  const type=()=>{if(token!==speechEpoch)return;if(i>=letters.length){finish();return}speechText.textContent+=letters[i++];typeTimer=setTimeout(type,angry?16:28)};
  if(reduced.matches)finish();else typeTimer=setTimeout(type,130);
 }
 function requestTalk(){
  if(!current||musicOnly())return;
  if(scrolling||target){pendingTalk=true;return}
  if(speechOpen){if(!speechReady){clearTimeout(typeTimer);speechText.textContent=currentLine;speechReady=true;clearTimeout(readingTimer);readingTimer=setTimeout(()=>hideSpeech(true,true),5000);return}hideSpeech(false,false);say(true);return}
  dots.classList.remove('is-ready');dots.classList.add('is-leaving');clearTimeout(dotDelay);
  dotDelay=setTimeout(()=>{dots.classList.remove('is-leaving');dots.style.visibility='hidden';if(!target&&!scrolling)say(true);else pendingTalk=true},170)
 }
 dots.addEventListener('click',e=>{e.stopPropagation();requestTalk()});
 function pokeActor(){
  const now=performance.now();tapTimes=tapTimes.filter(t=>now-t<6000);tapTimes.push(now);
  if(tapTimes.length<4&&!angerLevel){requestTalk();return}
  const previousLevel=angerLevel;
  angerLevel=Math.max(angerLevel,tapTimes.length>=10?3:tapTimes.length>=7?2:1);
  const lines=['Easy, handsome! I’m ticklish.','EXCUSE ME, these are designer pixel boots.','QUIT POKING MY PIXELS! I’m telling Skylar.'];
  const line=lines[angerLevel-1];actor.dataset.agitated=String(angerLevel);clearTimeout(angerTimer);
  angerTimer=setTimeout(()=>{angerLevel=0;tapTimes=[];pendingAnger='';delete actor.dataset.agitated;if(current&&!target&&!scrolling)show(current)},5000);
  if(previousLevel===angerLevel)return;
  if(scrolling||target){pendingTalk=true;pendingAnger=line;return}
  hideSpeech(false,false);if(current){show(current);say(true,line)}
 }
 tapActor.addEventListener('click',e=>{e.stopPropagation();pokeActor()});
 speech.addEventListener('click',e=>{e.stopPropagation();if(!speechReady){clearTimeout(typeTimer);speechReady=true;speechText.textContent=currentLine;clearTimeout(readingTimer);readingTimer=setTimeout(()=>hideSpeech(true,true),5000)}else hideSpeech(true,true)});
 let renderSize='',renderPose='',renderMask='',actorFacing=1;
 const spriteFrame=document.createElement('canvas');spriteFrame.width=64;spriteFrame.height=72;const frameCtx=spriteFrame.getContext('2d');frameCtx.imageSmoothingEnabled=false;
 function show(point,opts={}){
  if(!point)return;if(point.kind==='sky-cloud'&&!opts.airborne&&!opts.portal)point=originalHeroCloud()||point;const z=pixelSize(point),q=opts.portal||opts.airborne?screenOf(point):clampScreen(screenOf(point),point);
  const core=characterBox(q.x,q.y,z);core.bottom=q.y-2;
  const blocks=opts.portal?[]:importantRects(),portraitBlocked=blocks.some(r=>r.portrait&&overlap(core,r)>1);
  const block=blocks.reduce((sum,r)=>sum+overlap(core,r),0),obscured=!opts.portal&&(portraitBlocked||block>18);
  if(obscured&&!opts.recovering&&finaleMode==='normal'){const dock=findClearLanding(q,blocks);if(dock){recoverLanding(dock);return false}}
  const size=z.w+'x'+z.h;if(renderSize!==size){renderSize=size;actor.style.setProperty('width',z.w+'px','important');actor.style.setProperty('height',z.h+'px','important');actor.style.left='0px';actor.style.top='0px'}
  actor.style.transform='translate3d('+(docX(q.x)-z.w/2).toFixed(2)+'px,'+(docY(q.y)+10*z.scale-z.h).toFixed(2)+'px,0)';
  const clip=opts.borderY!=null?'inset(0 0 '+clamp((point.y+10*z.scale-opts.borderY)/z.h*100,0,100).toFixed(2)+'% 0)':opts.clip?'inset(0 0 '+opts.clip+'% 0)':'none';if(actor.style.clipPath!==clip)actor.style.clipPath=clip;
  const previous=lastRendered;
  lastScreen=q;lastRendered=pointOf(q.x,q.y,point);
  if(speechOpen&&(target||scrolling||previous&&Math.hypot(previous.x-lastRendered.x,previous.y-lastRendered.y)>5)){hideSpeech(false,false);dots.style.visibility='hidden'}
  if(opts.facing)actorFacing=opts.facing;opts.tilt=Math.round((opts.tilt||0)*20)/20;opts.squash=Math.round((opts.squash||0)*20)/20;const pose=[opts.wave?1:0,opts.step??-1,opts.jump?1:0,actorFacing,opts.tilt||0,opts.squash||0,atlasReady()?1:0,outfit,angerLevel].join(':');
  const redraw=renderPose!==pose;
  if(redraw){renderPose=pose;
  frameCtx.clearRect(0,0,64,72);frameCtx.save();frameCtx.translate(32,67);frameCtx.rotate(opts.tilt||0);frameCtx.scale(actorFacing*(1+(opts.squash||0)),1-(opts.squash||0));
  const id=outfits[outfit]||'hero';
  if(opts.wave&&outfit===0&&heroWaveImage.complete&&heroWaveImage.naturalWidth){const h=55,w=h*579/1083;frameCtx.drawImage(heroWaveImage,248,235,579,1083,-w/2,-h,w,h)}
  else if((opts.step>=0||opts.jump)&&atlasReady()){
   const [cx,cy,cw,ch]=spriteBounds[outfit],h=55,w=Math.round(h*cw/ch),l=-Math.round(w/2),cut=Math.round(ch*.67),dh=Math.round(h*.67);
   frameCtx.drawImage(atlas,cx,cy,cw,cut,l,-h,w,dh);
   for(let j=0;j<2;j++){const sw=Math.round(cw/2),dw=Math.round(w/2),raise=opts.jump?4:(j===opts.step?4:0);frameCtx.drawImage(atlas,cx+j*sw,cy+cut,sw,ch-cut,l+j*dw+(j===opts.step?(j?2:-2):0),-h+dh-raise,dw,h-dh)}
  }else Painter(frameCtx).mini(0,0,0,true,{},id);
  frameCtx.restore();
  if(angerLevel&&!opts.airborne&&!opts.portal){frameCtx.fillStyle='#e33b49';frameCtx.fillRect(45,7,2,7);frameCtx.fillRect(49,7,2,7);frameCtx.fillRect(43,10,10,2);if(angerLevel>1){frameCtx.fillRect(7,11,6,2);frameCtx.fillRect(9,8,2,8)}}
  }
  const visibility=obscured?'hidden':'visible';if(actor.style.visibility!==visibility)actor.style.visibility=visibility;if(obscured){dots.style.visibility='hidden';if(speechOpen)hideSpeech(false,false)}
  // One whole sprite or none, never isolated feet or a clipped head.
  if(redraw||renderMask!=='whole'){renderMask='whole';actx.clearRect(0,0,64,72);actx.drawImage(spriteFrame,0,0)}
  const hitW=Math.max(44,z.w*.58),hitH=Math.max(44,z.h*.78);
  tapActor.style.width=hitW+'px';tapActor.style.height=hitH+'px';
  tapActor.style.transform='translate3d('+(docX(q.x)-hitW/2).toFixed(2)+'px,'+(docY(q.y)-hitH).toFixed(2)+'px,0)';
  tapActor.style.visibility=obscured||opts.portal||opts.clip>60?'hidden':'visible';return !obscured;

 }
 function showPipe(p,scale){
  const q=clampScreen(screenOf(p));pipeCanvas.style.left=docX(q.x)+'px';pipeCanvas.style.top=docY(q.y)+'px';pipeCanvas.style.visibility='visible';pipeCanvas.style.transform='translate(-50%,-100%) scale('+scale+')';pipeCtx.clearRect(0,0,42,35);Painter(pipeCtx).pipe(9,33,false);Painter(pipeCtx).pipe(9,33,true);
 }
 function hidePipe(){pipeCanvas.style.visibility='hidden'}
 function findClearLanding(q=lastScreen||{x:vp().w*.8,y:vp().h*.6},blocks=importantRects()){
  const scene=currentScene(),L=limits(),v=vp();
  const dist=p=>{const a=screenOf(p);return Math.hypot(a.x-q.x,a.y-q.y)+(p.id===scene?.id?0:32)};
  let nearest=null,nearestScore=Infinity;
  const sy=vY(),sx=window.scrollX,regular={z:pixelSize(null),L:limits(null)},small={z:pixelSize({compact:true}),L:limits({compact:true})};
  for(const p of (phoneMap?.points||[]).concat(phoneMap?.guide||[])){
   const x=p.x-sx,y=p.y-sy,{z,L}=p.compact?small:regular;
   if(x<L.x1||x>L.x2||y<L.y1||y>L.y2)continue;
   const d=Math.hypot(x-q.x,y-q.y)+(p.id===scene?.id?0:32);
   if(d>=nearestScore||!clearScreen(x,y,z,needsCloud(p)?cloudSize(p):null,blocks))continue;
   nearest=p;nearestScore=d
  }
  if(nearest&&dist(nearest)<(mobile()?95:150))return nearest;
  const desired={x:clamp(q.x,L.x1,L.x2),y:clamp(q.y,L.y1+6,L.y2-6)};
  const cloud=safeCloud(desired,blocks);
  if(cloud&&(!nearest||dist(cloud)<dist(nearest)+32))return cloud;
  if(nearest)return nearest;
  return safeCloud(desired,blocks,true);
 }
 function recoverLanding(dock){
  ++epoch;cancelAnimationFrame(animationFrame);route=null;target=null;
  landingCloud.style.visibility='hidden';current=dock;landedKey=dock.key;
  actor.dataset.motion='landed';actor.dataset.platform=dock.kind;actor.dataset.scene=dock.id;
  if(show(dock,{recovering:true}))showFallback(dock);
  if(!scrolling){if(pendingTalk){pendingTalk=false;say(true)}else placeDots()}
 }
 function hideAll(){++epoch;cancelAnimationFrame(animationFrame);target=null;route=null;current=null;pendingTalk=false;actor.style.visibility='hidden';tapActor.style.visibility='hidden';fallbackCloud.style.visibility='hidden';landingCloud.style.visibility='hidden';hidePipe();hideSpeech(false,false);dots.style.visibility='hidden'}
 function arrived(p){
  // No lettering or arbitrary curve may become Snapchat's landing surface.
  if(p.kind==='sky-cloud')p=originalHeroCloud()||p;
  if(inSnapSection(p)&&!needsCloud(p)){p={...p,kind:'cloud',id:'snapchat',scene:sceneRegistry.get('snapchat')}}
  if(needsCloud(p)&&visibleFrame(p)&&!landingClear(p,importantRects())){const dock=safeCloud(screenOf(p));if(dock&&landingClear(dock,importantRects()))p=dock}
  target=null;current=p;landedKey=p.key;actor.dataset.motion='landed';landingCloud.style.visibility='hidden';actor.dataset.platform=p.kind;actor.dataset.scene=p.id;if(!show(p))return;showFallback(p);hidePipe();if(!scrolling){if(pendingTalk&&actor.style.visibility==='visible'){pendingTalk=false;say(true)}else placeDots()}
 }
 // Route legs keep their endpoints on the document, so a landing belongs
 // to a real page surface rather than a fixed on-screen ride.
 let route=null,bridgeSteps=0,travelDirection=1,scrollProgress=0,lastScrollY=vY(),lastPlan=0,lastPaint=0,pendingStride=0,strideDistance=0,walkSurface='',walkDir=1,walkScrollSign=1;
 function jumpTo(p,fall=false){
  if(!p||musicOnly())return;
  hideSpeech(false,false);dots.style.visibility='hidden';
  const token=++epoch;cancelAnimationFrame(animationFrame);clearTimeout(waveTimer);hidePipe();
  const origin=current||lastRendered||p,distance=Math.hypot(p.x-origin.x,p.y-origin.y);
  target=p;actor.dataset.motion='jumping';actor.dataset.direction=travelDirection>0?'down':'up';
  if(reduced.matches||distance<5){arrived(p);return}
  const walking=!scrolling&&!fall&&origin.kind==='curve'&&p.kind==='curve'&&origin.id===p.id&&p.scene===origin.scene&&p.exit===origin.exit;
  const cardSkip=mobile()&&isCardPlatform(origin)&&isCardPlatform(p)&&origin.card!==p.card;
  const tallSkip=mobile()&&!walking&&Math.abs(p.y-origin.y)>155&&!routeClear(origin,p,importantRects());
  const duration=cardSkip||tallSkip?Math.min(460,Math.max(245,distance*.85)):walking?Math.min(470,Math.max(220,distance*4)):Math.min(310,Math.max(160,130+distance*.62));
  route={origin,dest:p,walking,begun:performance.now(),duration,token,fall,cardSkip:cardSkip||tallSkip,gutterX:vp().left+(cardSkip||p.x>=vp().w*.5?vp().w-24:24)+window.scrollX,progress:0,scrollDriven:scrolling&&!fall,lastTick:performance.now(),lastY:vY(),scrollDistance:0,direction:travelDirection,facing:p.x>=origin.x?1:-1};
  if(needsCloud(origin))showFallback(origin);else fallbackCloud.style.visibility='hidden';
  placeLandingCloud(p);
  function hop(now){
   if(token!==epoch||!route)return;
   const r=route,dt=Math.min(100,Math.max(0,now-r.lastTick));r.lastTick=now;
   const delta=vY()-r.lastY,moved=Math.abs(delta);r.lastY=vY();
   if(r.scrollDriven&&moved>12&&Math.sign(delta)!==r.direction){const blocks=importantRects(),p=lastRendered||r.origin,back=visibleFrame(r.origin)&&landingClear(r.origin,blocks)?r.origin:findClearLanding(clampScreen(screenOf(p)),blocks);if(back){route=null;target=null;current={...p,kind:'airborne'};landingCloud.style.visibility='hidden';jumpTo(back);return}}
   let k;
   if(r.scrollDriven){
    r.scrollDistance+=moved;
    // Link travel to the finger; progress responds immediately but is
    // bounded per frame, so a fast flick cannot fling him across the page.
    const driven=Math.min(1,r.scrollDistance/(Math.max(34,distance*.51)+18));
    const natural=r.progress+dt/r.duration*(scrolling?1.25:1.5);
    r.progress=Math.min(1,Math.max(natural,Math.min(driven,r.progress+.25)));
    k=r.progress;
   }else k=Math.min(1,(now-r.begun)/r.duration);
   const smooth=t=>t*t*(3-2*t);
   const u=r.walking?k:smooth(k);
   let x=r.origin.x+(r.dest.x-r.origin.x)*u,y=r.origin.y+(r.dest.y-r.origin.y)*u;
   if(r.cardSkip){
    const a=r.origin,b=r.dest,g=r.gutterX;
    if(k<.23){const t=k/.23;x=a.x+(g-a.x)*smooth(t);y=a.y-Math.sin(Math.PI*t/2)*27}
    else if(k<.78){const t=(k-.23)/.55;x=g;y=a.y-27+(b.y-a.y)*smooth(t)}
    else{const t=(k-.78)/.22;x=g+(b.x-g)*smooth(t);y=b.y-27*(1-t)}
   }else if(r.walking&&!mobile()){
    const sr=r.dest.scene.section.getBoundingClientRect(),curve=r.dest.scene.curvePoint(x-window.scrollX-sr.left,r.dest.exit);
    if(curve){const pt=pointInScene(r.dest.scene,curve);x=pt.x;y=pt.y}
   }else if(!r.walking)y-=Math.sin(Math.PI*k)*Math.min(46,Math.max(24,distance*.22));
   const point={...r.dest,x,y},q=screenOf(point),L=limits();
   if(q.y<L.y1+6||q.y>L.y2-6||q.x<L.x1-9||q.x>L.x2+9){
    const preferred=clampScreen(lastScreen||q),dock=findClearLanding(preferred);
    if(dock){recoverLanding(dock);if(scrolling)scheduleChoose();return}
   }
   const phase=Math.floor((distance*k)/9)%4,step=phase===0?0:phase===2?1:-1;
   const painted=show(point,{airborne:true,step:r.walking?step:-1,jump:!r.walking&&k>.06&&k<.92,facing:r.cardSkip?(k<.78?(r.gutterX>=r.origin.x?1:-1):(r.dest.x>=r.gutterX?1:-1)):r.facing,tilt:r.fall?.24*Math.sin(Math.PI*k):r.walking?0:r.facing*.08*Math.sin(Math.PI*k),squash:k>.88?.055*Math.sin(Math.PI*(k-.88)/.12):0});
   if(token!==epoch||!route)return;
   if(!painted&&finaleMode==='normal'){const dock=findClearLanding(clampScreen(q));if(dock){recoverLanding(dock);return}}
   // Two little clouds stay on their actual endpoints, not on the actor.
   // The destination cloud was rendered once at takeoff. Native document scrolling carries it.
   if(k>=.84&&fallbackCloud.style.visibility!=='hidden')fallbackCloud.style.visibility='hidden';
   if(k<1)animationFrame=requestAnimationFrame(hop);else{route=null;arrived(r.dest);if(scrolling)scheduleChoose();}
  }animationFrame=requestAnimationFrame(hop)
 }
 function firstEntrance(p){
  if(startedHero||p.id!=='hero'||reduced.matches){arrived(p);return}
  startedHero=true;const end=clampScreen(screenOf(p)),token=++epoch,begun=performance.now();target=p;dots.style.visibility='hidden';showFallback(p);
  // The one introductory pipe stays on the chosen safe surface.
  function enter(now){if(token!==epoch)return;if(scrolling){hidePipe();const safe=visibleFrame(p)?p:findClearLanding();target=null;if(safe)arrived(safe);scheduleChoose();return}const k=Math.min(1,(now-begun)/1050);
   if(k<.67){const rise=Math.min(1,k/.67);showPipe(p,Math.min(1,k*9));show(pointOf(end.x,end.y,p),{clip:Math.max(0,94*(1-rise))})}
   else{hidePipe();show(pointOf(end.x,end.y,p),{wave:outfit===0})}
   if(k<1)animationFrame=requestAnimationFrame(enter);else arrived(p)
  }animationFrame=requestAnimationFrame(enter)
 }
 function measureFinale(){
  if(!musicScene)return;
  const sc=sceneRegistry.get('portfolio'),edge=sc?.findEdge?.(),sy=vY(),sx=window.scrollX;
  const pr=edge?.getBoundingClientRect()||sc?.section.getBoundingClientRect();
  const er=musicEdge.getBoundingClientRect();if(!pr||er.width<5)return;
  const path=musicEdge.querySelector('svg.lv-music-wave path:last-of-type');
  let points=[];
  if(path?.getTotalLength){try{
   const len=path.getTotalLength(),m=path.getScreenCTM(),samples=[];
   for(let i=0;i<=80;i++){const p=path.getPointAtLength(len*i/80);if(p.y>4)samples.push({x:m.a*p.x+m.c*p.y+m.e+sx,y:m.b*p.x+m.d*p.y+m.f+sy})}
   for(const f of [.16,.27,.50,.73,.84]){
    const xx=er.left+sx+er.width*f;
    const near=samples.filter(p=>Math.abs(p.x-xx)<er.width*.055);
    if(near.length){near.sort((a,b)=>b.y-a.y);points.push({...near[0],y:near[0].y+4,key:'finale:'+f,kind:'curve',id:'music',scene:musicScene})}
   }
  }catch{}}
  if(!points.length)points=[{x:er.left+sx+er.width*.75,y:er.top+sy+er.height*.50,key:'finale',kind:'curve',id:'music',scene:musicScene}];
  const sr=sc.section.getBoundingClientRect(),exitX=clamp((lastScreen?.x||innerWidth*.73)-sr.left,45,sr.width-45),pp=sc.curvePoint(exitX);
  const exit=pp?{...pointInScene(sc,pp),kind:'curve',key:'portfolio-exit',scene:sc,id:'portfolio',localX:pp.x}:{x:sr.left+sx+sr.width*.70,y:pr.top+sy+pr.height*.4,kind:'curve',id:'portfolio',scene:sc,key:'portfolio-exit'};
  const exits=[exit];
  for(const f of Array.from({length:25},(_,i)=>(i+1)/26)){
   const pp=sc.curvePoint(sr.width*f);
   if(pp)exits.push({...pointInScene(sc,pp),kind:'curve',key:'portfolio-exit:'+f,scene:sc,id:'portfolio',localX:pp.x});
  }
  finaleMap={exit,exits,exitY:pr.top+sy,musicY:er.top+sy,points};
 }
 function stopFinaleTimers(){clearTimeout(finaleTimer);cancelAnimationFrame(finaleAnim);finaleTimer=0;finaleAnim=0}
 function finaleDance(point){
  if(finaleMode!=='dance')return;
  if(finaleBeat>=6&&travelDirection>0&&(document.documentElement.scrollHeight-vY()-vp().h<105||screenOf(point).y<limits().y1+45)){finaleMode='music-exit';jumpBehindBorder(point,'done');return}
  const phase=finaleBeat++%8,step=phase%2,sway=[-7,-3,3,7,4,0,-5,-8][phase];
  if(!scrolling&&!reduced.matches){show({...point,x:point.x+(speechOpen?0:sway)},{step,tilt:phase<4?-.08:.08,squash:phase%2?.025:0})}
  else show(point);
  if(!scrolling&&!speechOpen&&actor.style.visibility==='visible'){
   if(!musicWelcomed){show(point,{step});say(true,'I’m back to slay, baby!','friendly');musicWelcomed=speechOpen}
   else if(pendingTalk){pendingTalk=false;say(true)}else placeDots()
  }
  finaleTimer=setTimeout(()=>finaleDance(point),155)
 }
 function finaleEntrance(point){
  stopFinaleTimers();hideAll();finaleMode='dance';finaleBeat=0;musicWelcomed=false;current=point;landedKey=point.key;actor.dataset.scene='music';actor.dataset.platform='curve';target=point;hidePipe();
  const started=performance.now();
  function rise(now){
   if(finaleMode!=='dance')return;
   const k=reduced.matches?1:Math.min(1,(now-started)/620);
   // Emerge from beneath the actual wavy border, then dance on its top.
   show({...point,y:point.y+pixelSize().h*.95*(1-k)},{borderY:point.y,portal:true});
   if(k<1)finaleAnim=requestAnimationFrame(rise);
   else{target=null;show(point);finaleDance(point)}
  }
  finaleAnim=requestAnimationFrame(rise);
 }
 function refreshPortfolioPoint(point){
  if(point?.id!=='portfolio'||point.localX==null||!point.scene)return point;
  const p=point.scene.curvePoint(point.localX);
  return p?{...point,...pointInScene(point.scene,p),localX:p.x}:point
 }
 function beginFarewell(point){
  if(finaleMode==='farewell')return;
  stopFinaleTimers();++epoch;cancelAnimationFrame(animationFrame);route=null;finaleMode='farewell';target=null;
  hideSpeech(false,false);dots.style.visibility='hidden';pendingTalk=false;
  fallbackCloud.style.visibility='hidden';landingCloud.style.visibility='hidden';
  const from=lastRendered||current||point;let shownAt=0;
  function waitForGoodbye(){
   if(finaleMode!=='farewell')return;
   const actual=refreshPortfolioPoint(point);
   if(Math.hypot(actual.x-point.x,actual.y-point.y)>5)shownAt=0;
   point=actual;
   if(!visibleFrame(point)){
    // If the visitor scrolls away, finish at the actual portfolio border.
    finaleMode='exit';jumpBehindBorder(point,'gap');return
   }
   current=point;actor.dataset.scene='portfolio';actor.dataset.platform='curve';actor.dataset.motion='landed';show(point);
   if(scrolling){shownAt=0;finaleTimer=setTimeout(waitForGoodbye,120);return}
   if(speechOpen)placeSpeech();
   if(!shownAt){
    say(true,'See y’all later!','friendly');shownAt=performance.now()
   }
   if(performance.now()-shownAt>=5500){
    finaleMode='exit';jumpBehindBorder(point,'gap');return
   }
   finaleTimer=setTimeout(waitForGoodbye,140)
  }
  // Approach the real portfolio edge with a short hop, then stop to speak.
  // A fast scroll can outrun the approach; in that case use the safe edge.
  const distance=Math.hypot(from.x-point.x,from.y-point.y);
  if(!reduced.matches&&visibleFrame(from)&&distance>12&&distance<=180&&routeClear(from,point,importantRects())){
   target=point;const start=performance.now();const facing=point.x>=from.x?1:-1;
   function approach(now){
    if(finaleMode!=='farewell')return;
    const u=Math.min(1,(now-start)/430);
    show({...point,x:from.x+(point.x-from.x)*u,y:from.y+(point.y-from.y)*u-30*Math.sin(Math.PI*u)},{jump:true,airborne:true,facing});
    if(u<1)finaleAnim=requestAnimationFrame(approach);else{target=null;waitForGoodbye()}
   }
   finaleAnim=requestAnimationFrame(approach)
  }else waitForGoodbye()
 }
 function jumpBehindBorder(p,modeAfter){
  stopFinaleTimers();++epoch;cancelAnimationFrame(animationFrame);target=p;route=null;
  hideSpeech(false,false);dots.style.visibility='hidden';pendingTalk=false;hidePipe();
  fallbackCloud.style.visibility='hidden';landingCloud.style.visibility='hidden';
  p=refreshPortfolioPoint(p);
  let from=lastRendered||current||p;
  if(!visibleFrame(from)||Math.hypot(from.x-p.x,from.y-p.y)>180)from=p;
  if(modeAfter==='done'){
   // A small sideways leap to the neighbouring real wave, rather than
   // dropping straight down from the dancing pose.
   const nearby=(finaleMap?.points||[]).filter(q=>q.key!==p.key&&visibleFrame(q)&&Math.abs(q.x-p.x)<=96&&Math.abs(q.y-p.y)<=40&&landingClear(q,importantRects()));
   nearby.sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x));
   if(nearby.length)p=nearby[0]
  }
  const started=performance.now(),z=pixelSize(),duration=920,exitMode=finaleMode;
  const facing=p.x>=from.x?1:-1,travel=Math.abs(p.x-from.x);
  function descend(now){
   if(finaleMode!==exitMode)return;
   const t=reduced.matches?1:Math.min(1,(now-started)/duration);
   if(t<.13){
    show(from,{squash:.11*Math.sin(Math.PI*t/.13),portal:true,facing})
   }else{
    const u=(t-.13)/.87;
    p=refreshPortfolioPoint(p);
    const x=from.x+(p.x-from.x)*u+(travel<10?facing*18*Math.sin(Math.PI*u):0);
    const y=from.y+(p.y+z.h+8-from.y)*u*u-4*42*u*(1-u);
    // Only clip once descending through the real boundary, never during
    // takeoff. The full character disappears from feet to hat.
    const crossing=u>.48&&y>=p.y-10*z.scale;
    show({...p,x,y},{jump:true,portal:true,facing,tilt:facing*.08*Math.sin(Math.PI*u),borderY:crossing?p.y:undefined})
   }
   if(t<1)finaleAnim=requestAnimationFrame(descend);
   else{hideAll();finaleMode=modeAfter;finaleAnim=0;if(modeAfter==='gap')scheduleChoose()}
  }
  finaleAnim=requestAnimationFrame(descend);
 }
 function portfolioRise(point){
  stopFinaleTimers();hideAll();finaleMode='portfolio-rise';target=point;
  actor.dataset.scene='portfolio';actor.dataset.platform='curve';
  const start=performance.now(),duration=950,z=pixelSize();
  function rise(now){
   if(finaleMode!=='portfolio-rise')return;
   const p=refreshPortfolioPoint(point),t=reduced.matches?1:Math.min(1,(now-start)/duration);
   if(t<.64){
    const u=t/.64,y=p.y+(z.h+8)*(1-u)*(1-u);
    show({...p,y},{portal:true,borderY:p.y,jump:true,facing:1});
   }else{
    const u=(t-.64)/.36;
    show({...p,y:p.y-25*Math.sin(Math.PI*u)},{portal:true,jump:true,squash:u>.87?.12*Math.sin(Math.PI*(u-.87)/.13):0,facing:1});
   }
   if(t<1)finaleAnim=requestAnimationFrame(rise);
   else{
    finaleMode='normal';finaleAnim=0;target=null;
    if(visibleFrame(p)&&landingClear(p,importantRects()))arrived(p);else{hideAll();scheduleChoose()}
   }
  }
  finaleAnim=requestAnimationFrame(rise)
 }
 function handleFinale(){
  if(!musicScene)return false;
  if(!finaleMap)measureFinale();if(!finaleMap)return false;
  const v=vp(),sy=vY(),gate=finaleMap.exitY,viewLine=sy+v.top+v.h*.79;
  if(finaleMode==='portfolio-rise')return true;
  if(travelDirection<0&&finaleMode==='farewell'&&current&&visibleFrame(current)){stopFinaleTimers();finaleMode='normal';target=null;hideSpeech(false,false);arrived(current);return false}
  if(travelDirection<0&&['gap','done','dance','music-exit','exit','farewell'].includes(finaleMode)){
   const blocks=importantRects();
   const exitCandidates=(finaleMap.exits||[finaleMap.exit]).map(refreshPortfolioPoint);const regular=exitCandidates.filter(p=>visibleFrame(p)&&landingClear(p,blocks));const reverse=regular.length?regular:exitCandidates.map(p=>({...p,compact:true})).filter(p=>visibleFrame(p)&&landingClear(p,blocks));
   if(reverse.length){
    const origin=lastRendered||finaleMap.exit;
    reverse.sort((a,b)=>Math.abs(a.x-origin.x)-Math.abs(b.x-origin.x));
    portfolioRise(reverse[0]);return true
   }
  }
  if(travelDirection<0&&finaleMode==='normal')return false;
  if(viewLine<gate-20){
   if(finaleMode!=='normal'){stopFinaleTimers();hideAll();finaleMode='normal'}
   return false;
  }
  // Never cancel a visible exit mid-jump when another scroll frame arrives.
  if(['exit','music-exit','farewell'].includes(finaleMode))return true;
  const blocks=importantRects(),points=finaleMap.points.filter(p=>visibleFrame(p)&&landingClear(p,blocks));
  if(finaleMode==='done'){
   if(travelDirection<0&&points.length)finaleMode='gap';else return true;
  }
  if(finaleMode==='normal'){
   const exits=finaleMap.exits||[finaleMap.exit];const regular=exits.filter(p=>visibleFrame(p)&&landingClear(p,blocks));const options=regular.length?regular:exits.map(p=>({...p,compact:true})).filter(p=>visibleFrame(p)&&landingClear(p,blocks));
   const origin=lastRendered||finaleMap.exit;
   options.sort((a,b)=>Math.hypot(a.x-origin.x,a.y-origin.y)-Math.hypot(b.x-origin.x,b.y-origin.y));
   const p=options[0]||finaleMap.exit;
   // A real landing on the bottom border, a goodbye, then the visible dive.
   if(options.length){beginFarewell(p);return true}
   if(screenOf(p).y<limits().y1){hideAll();finaleMode='gap'}
   else return false;
  }
  if(points.length){
   const chosen=points.find(p=>p.key===current?.key)||points.sort((a,b)=>Math.abs(screenOf(a).x-v.w*.75)-Math.abs(screenOf(b).x-v.w*.75))[0];
   if(finaleMode!=='dance'){finaleEntrance(chosen)}
   else if(!target&&current){
    // At the end of the music border, finish with the same actual jump.
    const q=screenOf(chosen);
    if(finaleBeat>=6&&scrolling&&travelDirection>0&&(q.y<limits().y1+48||document.documentElement.scrollHeight-sy-v.h<105)){finaleMode='music-exit';jumpBehindBorder(chosen,'done');return true}
    const changed=current.key!==chosen.key;current=chosen;show(chosen);if(changed){stopFinaleTimers();finaleDance(chosen)}else if(!finaleTimer)finaleDance(chosen)
   }
   return true;
  }
  if(finaleMode==='dance'&&!target&&current){
   if(travelDirection>0){finaleMode='music-exit';jumpBehindBorder(current,'done')}
   else {stopFinaleTimers();hideAll();finaleMode='gap'}
  }
  return true;
 }
 function holdPostcardCloud(){
  if(!postcardHold||scrolling||target)return false;
  if(!current||!needsCloud(current)||current.key!==postcardHold.key){postcardHold=null;return false}
  if(postcardFlipSettling)return true;
  if(!visibleFrame(postcardHold)||!landingClear(postcardHold,importantRects())){postcardHold=null;return false}
  current=postcardHold;show(current);showFallback(current);
  if(speechOpen)placeSpeech();else placeDots();
  return true
 }
 function measurePhone(){
  if(scrolling||target)return;
  const sy=vY(),sx=window.scrollX,selector='h1,h2,h3,.lv-pencil-clue,.howdy-status,.howdy-word,.eyebrow,.fact-copy,.fact-instruction,.fact-output,.fact-label,.copy>p:not(.lv-arcade-merged-copy),.lv-snap-prompt-card,.lv-real-postcard,.lv-facebook-lamp,.journal-search,.journal-page,a[href],button:not(.lv-mini-dots):not(.lv-mini-speech),input,select,textarea,img[alt],video,'+skyScenery;
  const blocks=[];
  liveRectMap=new Map();for(const el of [...guardPortraits,...skyOrbs,...(heroVisual?[heroVisual]:[]),...document.querySelectorAll('#lv-postcards .lv-real-postcard')]){const r=el.getBoundingClientRect();liveRectMap.set(el,{top:r.top+sy,bottom:r.bottom+sy})}
  for(const el of document.querySelectorAll(selector)){
   if(el.closest('.lv-arcade-game,.lv-mini-viewport,body>.quick.lv-docked')||el.matches('.hero .visual .portrait,.chapter .visual .portrait,.lv-real-postcard,'+skyScenery)||el.hidden||el.matches('img[aria-hidden=true],img[alt=""]')||el.matches(skyScenery)&&Number(getComputedStyle(el).opacity)<.06)continue;
   const r=obstructionRect(el);if(r.width<10||r.height<10||getComputedStyle(el).visibility==='hidden')continue;
   const pad=el.matches(skyScenery)?15:0;let l=r.left-pad,rr=r.right+pad;
   // The header portrait includes transparent side gutters. Preserve the
   // actual photo while allowing the character onto the hill's clear edges.
   if(el.matches('.hero .portrait')){l-=5;rr+=5}
   blocks.push({left:l+sx,right:rr+sx,top:r.top+sy-pad,bottom:r.bottom+sy+pad});
  }
  phoneRects=blocks;obstacleFrame=null;portraitFrame=null;phoneBlockFrame=null;
  phoneBounds=[...sceneRegistry.values()].map(scene=>{const r=scene.section.getBoundingClientRect();return{scene,top:r.top+sy,bottom:r.bottom+sy}});
  const music=document.getElementById('music');
  const actual=allPlatforms(true).filter(p=>!isFloatingCloud(p));
  const guide=[];const w=vp().w;
  for(const b of phoneBounds){
   if(b.scene.id==='music')continue;
   const rowStep=b.scene.id==='memories'?115:(mobile()?94:125);
   for(let yy=b.top+104;yy<b.bottom-20;yy+=rowStep){
    for(const f of [.10,.90,.24,.76,.5]){
     const pad=mobile()?33:47,z=pixelSize();const x=clamp(w*f,pad,w-pad)+sx;
     const footprint={left:x-pad,right:x+pad,top:yy-z.h*.79,bottom:yy+23};
     if(blocks.some(r=>overlap(footprint,r)>10))continue;
     guide.push({x,y:yy,key:'guide:'+b.scene.id+':'+Math.round(x)+':'+Math.round(yy),id:b.scene.id,scene:b.scene,kind:'cloud',guide:true});
    }
   }
  }
  phoneMap={points:actual,guide,musicY:music?music.getBoundingClientRect().top+sy:null};
  phoneRevision++;measureFinale();
  if(current&&!postcardHold&&current.kind!=='fallback-cloud'&&current.id!=='music'){
   if(current.kind==='curve'){
    const group=phoneMap.points.filter(p=>p.kind==='curve'&&p.id===current.id&&p.exit===current.exit).sort((a,b)=>a.x-b.x);
    if(group.length>=2){const x=clamp(current.x,group[0].x,group.at(-1).x);let i=group.findIndex(p=>p.x>=x);if(i<1)i=1;const a=group[i-1],b=group[i],f=clamp((x-a.x)/(b.x-a.x||1),0,1);const next={...current,x,y:a.y+(b.y-a.y)*f,localX:a.localX+(b.localX-a.localX)*f};if(visibleFrame(next))current=next}
   }else{const same=phoneMap.points.find(p=>p.key===current.key);if(same&&visibleFrame(same))current=same;}
  }
 }
 function phoneRefresh(){clearTimeout(phoneBuildTimer);phoneBuildTimer=setTimeout(()=>{if(scrolling||target){phoneRefresh();return}measurePhone();scheduleChoose()},250)}
 function phonePlan(){
  chooseFrame=0;if(target)return;
  const boot=document.getElementById('lv-boot-screen');if(boot&&getComputedStyle(boot).display!=='none'&&getComputedStyle(boot).visibility!=='hidden'&&Number(getComputedStyle(boot).opacity)>.2){setTimeout(scheduleChoose,250);return}
  if(!phoneMap){const was=scrolling;scrolling=false;measurePhone();scrolling=was}
  if(!phoneMap)return;

  if(handleFinale())return;
  if(holdPostcardCloud())return;
  if(musicOnly()){hideAll();return}
  const v=vp(),L=limits(),scene=currentScene(),blocks=importantRects(),origin=lastScreen||{x:v.w*.78,y:v.h*.64};
  // At the very top, start in the quiet side of the sky, well above
  // the portrait instead of trying to find a mid-portrait fallback.
  if(scene?.id==='hero'&&vY()<45&&!scrolling){
   const home=originalHeroCloud();
   if(home&&visibleFrame(home)&&landingClear(home,blocks)){
    if(!current){firstEntrance(home);return}
    if(current.key!=='original-right-cloud'||actor.style.visibility==='hidden'){arrived(home);return}
    current=home;show(home);if(!speechOpen)placeDots();return
   }
  }
  if(!current&&scene?.id==='hero'&&vY()<45){
   const sky=[];
   for(const y of [110,135,165,205,245,290,340])for(const f of [.89,.11,.77,.23]){
    const p=pointOf(clamp(v.w*f,35,v.w-35),clamp(v.top+y,L.y1,L.y2),{key:'hero-intro-sky',kind:'cloud',id:'hero',scene});
    if(landingClear(p,blocks))sky.push(p)
   }
   if(sky.length){firstEntrance(sky[0]);return}
  }

  const dist=p=>{const q=screenOf(p);return Math.hypot(q.x-origin.x,q.y-origin.y)};
  const visible=phoneMap.points.filter(p=>visibleFrame(p)&&landingClear(p,blocks));
  const heroHill=visible.filter(p=>p.id==='hero'&&p.kind==='curve'&&!p.exit);
  const preferred=scene?.id==='hero'&&heroHill.length?heroHill:visible;
  const same=preferred.filter(p=>p.id===scene?.id);
  const candidates=same.length?same:preferred;
  const safeCurrent=current&&visibleFrame(current)&&landingClear(current,blocks)&&actor.style.visibility!=='hidden'&&(!needsCloud(current)||fallbackCloud.style.visibility==='visible');
  if(safeCurrent&&!scrolling){if(!speechOpen)placeDots();return}
  let next=null;
  // An actual postcard skip begins before the old card leaves the screen.
  if(safeCurrent&&isCardPlatform(current)&&scrolling&&scrollProgress>=18){
   const candidate=phoneMap.points.find(p=>isCardPlatform(p)&&p.n===current.n+travelDirection&&visibleFrame(p)&&landingClear(p,blocks));
   if(candidate&&dist(candidate)<520&&routeClear(current,candidate,blocks))next=candidate;
  }
  // Every section has the same visible takeoff, airborne pose and landing.
  // Direction is determined by the reader, including upward scrolling.
  if(!next&&safeCurrent&&scrolling&&scrollProgress>=25){
   const q=screenOf(current);
   const ahead=visible.filter(p=>p.key!==current.key&&travelDirection*(p.y-current.y)>28&&dist(p)<(isCardPlatform(current)?520:280)&&routeClear(current,p,blocks));
   const score=p=>dist(p)+(p.id===scene?.id?0:65)+(p.kind==='cloud'&&current.id==='snapchat'? -35:0);
   ahead.sort((a,b)=>score(a)-score(b));next=ahead[0]||null;
   // If he is on a hill, hop to the next clear point along that same curve.
   if(!next&&current.kind==='curve'){
    const along=visible.filter(p=>p.kind==='curve'&&p.id===current.id&&p.exit===current.exit&&Math.abs(p.x-current.x)>=25&&Math.abs(p.x-current.x)<90&&routeClear(current,p,blocks));
    along.sort((a,b)=>((Math.sign(a.x-current.x)===travelDirection?0:60)+dist(a))-((Math.sign(b.x-current.x)===travelDirection?0:60)+dist(b)));next=along[0]||null;
   }
   if(!next){const guide=(phoneMap.guide||[]).filter(p=>visibleFrame(p)&&p.key!==current.key&&travelDirection*(p.y-current.y)>36&&dist(p)<240&&landingClear(p,blocks)&&routeClear(current,p,blocks));guide.sort((a,b)=>dist(a)-dist(b)+(a.id===scene?.id?0:45)-(b.id===scene?.id?0:45));next=guide[0]||null}
   // Search a handful of real, unobstructed nearby cloud landings.
   // Consider narrow pockets before giving up and waiting for the next
   // visible platform; never create a cloud over an emoji or postcard.
   if(!next){
    const bridges=[];
    for(const oy of [62,90,120,155,190])for(const ox of [0,45,-45,85,-85]){
     const x=clamp(q.x+ox,L.x1,L.x2),y=q.y+travelDirection*oy;
     if(y<L.y1||y>L.y2)continue;
     const p=pointOf(x,y,{key:'bridge:'+Math.round(x)+':'+Math.round(y+vY()),kind:'cloud',id:scene?.id||current.id,scene:scene||current.scene});
     if(dist(p)>45&&landingClear(p,blocks)&&routeClear(current,p,blocks))bridges.push(p);
    }
    bridges.sort((a,b)=>dist(a)-dist(b));next=bridges[0]||null;
   }

  }
  if(!next&&safeCurrent&&scrolling){
   const q=screenOf(current),nearExit=travelDirection>0?q.y<L.y1+150:q.y>L.y2-150;
   if(nearExit){const ahead=visible.filter(p=>p.key!==current.key&&travelDirection*(screenOf(p).y-q.y)>42&&dist(p)<230&&routeClear(current,p,blocks));ahead.sort((a,b)=>dist(a)-dist(b));next=ahead[0]||null}
  }
  if(!next&&(!safeCurrent||isFloatingCloud(current)||!current||current.id!==scene?.id)){
   const list=candidates.filter(p=>!safeCurrent||(dist(p)<(isFloatingCloud(current)?340:220)&&routeClear(current,p,blocks)));
   let bestScore=Infinity;for(const p of list){const score=dist(p)+(current&&!routeClear(current,p,blocks)?230:0)+(p.id===scene?.id?0:80);if(score<bestScore){bestScore=score;next=p}}
  }
  if(!next&&safeCurrent&&actor.style.visibility!=='hidden'){
    const q=screenOf(current),nearExit=travelDirection>0?q.y<L.y1+100:q.y>L.y2-100;
    if(scrolling&&(nearExit||(isFloatingCloud(current)&&scrollProgress>85))){
      const preferred={x:clamp(q.x+(travelDirection>0?(q.x<v.w*.5?42:-42):0),L.x1,L.x2),y:clamp(q.y+travelDirection*100,L.y1,L.y2)};
      const bridge=safeCloud(preferred);
      if(bridge&&dist(bridge)>32&&routeClear(current,bridge,blocks))next=bridge;
    }
    if(!next){if(!scrolling)arrived(current);return}
  }
  if(!next){const guides=(phoneMap.guide||[]).filter(p=>visibleFrame(p)&&landingClear(p,blocks));guides.sort((a,b)=>dist(a)-dist(b));next=guides[0]||findClearLanding({x:origin.x,y:v.top+v.h*.62},blocks);if(!next)return}
  if(!current){if(next.id==='hero'&&!scrolling)firstEntrance(next);else arrived(next);return}
  if(dist(next)<6||!!current.compact!==!!next.compact){arrived(next);return}
  scrollProgress=0;
  if(!safeCurrent||dist(next)>520){const dock=findClearLanding(origin,blocks);if(dock)recoverLanding(dock);else arrived(next);return}
  jumpTo(next)
 }
 function scheduleChoose(){if(!chooseFrame)chooseFrame=requestAnimationFrame(phonePlan)}
 function phoneCurveStep(dy,blocks){
  if(!current||current.kind!=='curve'||!dy||!phoneMap)return false;
  const group=phoneMap.points.filter(p=>p.kind==='curve'&&p.id===current.id&&p.exit===current.exit).sort((a,b)=>a.x-b.x);
  if(group.length<2)return false;
  const surface=current.id+':'+String(current.exit),sign=dy>=0?1:-1;
  if(surface!==walkSurface){walkSurface=surface;walkDir=sign;walkScrollSign=sign}
  else if(sign!==walkScrollSign){walkDir*=-1;walkScrollSign=sign}
  const amount=Math.min(26,Math.abs(dy)*.55);
  // At the end of a safe hillside, turn naturally instead of standing
  // still facing the screen edge. Never reverse into another obstacle.
  for(const dir of [walkDir,-walkDir]){
   const x=clamp(current.x+dir*amount,group[0].x,group.at(-1).x);
   if(Math.abs(x-current.x)<.3)continue;
   let i=group.findIndex(p=>p.x>=x);if(i<1)i=1;
   const a=group[i-1],b=group[i],f=clamp((x-a.x)/(b.x-a.x||1),0,1);
   let p={...current,x,y:a.y+(b.y-a.y)*f,localX:a.localX+(b.localX-a.localX)*f};
   const live=current.scene?.curvePoint(p.localX,current.exit);if(live)p={...p,...pointInScene(current.scene,live),localX:live.x};
   if(!visibleFrame(p)||!landingClear(p,blocks))continue;
   walkDir=dir;strideDistance+=Math.abs(x-current.x);const phase=Math.floor(strideDistance/7)%4;
   current=p;if(show(p,{step:phase===0?0:phase===2?1:-1,facing:dir}))showFallback(p);return true
  }return false
 }
 function phoneCarry(){
  if(!phoneMap){scheduleChoose();return}
  if(handleFinale())return;
  if(musicOnly()){hideAll();return}
  const dy=pendingStride;pendingStride=0;if(target)return;
  const blocks=importantRects(),v=vp(),L=limits();
  if(current&&visibleFrame(current)&&landingClear(current,blocks)){
   // Continuous walking along actual wave instead of standing motionless
   // until a queued hop. Movement responds to the same scroll delta.
   if(current.kind==='curve'&&current.id==='hero'&&dy&&phoneCurveStep(dy,blocks)){}else if(actor.style.visibility!=='visible'||needsCloud(current)&&fallbackCloud.style.visibility!=='visible'){show(current);showFallback(current)}
   // Prepare the next landing before his current surface leaves the visible
   // screen, rather than repositioning only after an off-screen snap.
   const q=screenOf(current),nearExit=travelDirection>0?q.y<L.y1+Math.min(190,v.h*.35):q.y>L.y2-Math.min(190,v.h*.35);
   if(nearExit||scrollProgress>=(isCardPlatform(current)?18:24)||isFloatingCloud(current)){
    if(performance.now()-phoneLastPlan>85){phoneLastPlan=performance.now();scheduleChoose()}
   }
  }else{
   const q=clampScreen(lastScreen||{x:v.w*.75,y:v.h*.6});
   const next=findClearLanding(q,blocks);
   if(next){recoverLanding(next);scheduleChoose()}
   else scheduleChoose()
  }
 }

 let carryFrame=0;
 function onScroll(){
  const nowY=vY(),dy=nowY-lastScrollY;lastScrollY=nowY;
  if(postcardHold&&!scrolling&&(postcardFlipSettling||Math.abs(dy)<=1))return;
  if(Math.abs(dy)<.1)return;
  if(Math.abs(dy)>1){postcardHold=null;postcardFlipSettling=false;travelDirection=dy>0?1:-1;scrollProgress=Math.min(180,scrollProgress+Math.abs(dy));pendingStride=clamp(pendingStride+dy,-80,80)}
  if(!scrolling){scrolling=true;bridgeSteps=0;clearTimeout(waveTimer);clearTimeout(dotDelay);hideSpeech(false,false);dots.style.visibility='hidden'}else if(speechOpen){hideSpeech(false,false);dots.style.visibility='hidden'}
  if(!carryFrame)carryFrame=requestAnimationFrame(()=>{carryFrame=0;phoneCarry()});clearTimeout(scrollStopTimer);
  const seq=++scrollEpoch;scrollStopTimer=setTimeout(()=>{if(seq!==scrollEpoch)return;scrolling=false;pendingStride=0;if(!target){if(finaleMode!=='normal'){measureFinale();scheduleChoose();return}if(pendingTalk&&current&&actor.style.visibility==='visible'){pendingTalk=false;say(true)}else scheduleChoose()}},140)
 }
 const releasePostcardHold=()=>{postcardHold=null;postcardFlipSettling=false};
 addEventListener('wheel',releasePostcardHold,{passive:true});
 addEventListener('touchmove',releasePostcardHold,{passive:true});
 addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(e.key)&&!e.target.closest('button,input,textarea,select,[contenteditable]'))releasePostcardHold()});
 addEventListener('scroll',onScroll,{passive:true});
 addEventListener('resize',()=>{postcardHold=null;postcardFlipSettling=false;finaleMap=null;phoneBounds=null;if(finaleMode==='normal'&&target){++epoch;cancelAnimationFrame(animationFrame);target=null;route=null;landingCloud.style.visibility='hidden'}phoneRefresh();scheduleChoose();onScroll()},{passive:true});
 window.visualViewport?.addEventListener('resize',()=>{postcardHold=null;postcardFlipSettling=false;finaleMap=null;phoneRefresh();scheduleChoose();onScroll()},{passive:true});
 window.visualViewport?.addEventListener('scroll',onScroll,{passive:true});
 const mapResize=new ResizeObserver(()=>{phoneRefresh()});for(const sc of sceneRegistry.values())mapResize.observe(sc.section);
 addEventListener('load',()=>{phoneRefresh();scheduleChoose()},{once:true});document.fonts?.ready.then(phoneRefresh);addEventListener('lv:content',phoneRefresh);addEventListener('lv:facts',phoneRefresh);document.addEventListener('click',e=>{if(mobile()&&!e.target.closest('.lv-mini-viewport,.lv-real-postcard'))phoneRefresh()},{passive:true});atlas.addEventListener('load',()=>{if(current)show(current);else scheduleChoose()},{once:true});
 const grid=document.getElementById('lv-postcards');if(grid){
  new MutationObserver(()=>{phoneRefresh();if(!scrolling&&!target)scheduleChoose()}).observe(grid,{childList:true});
  grid.addEventListener('click',e=>{
   const card=e.target.closest('.lv-real-postcard');if(!card||e.target.closest('.lv-video-toggle'))return;
   // A card-cloud is its own platform. Association with a postcard is
   // only for navigation, not physical contact with the flipping paper.
   // Keep a nearby cloud exactly where it is and recheck after the turn.
   if(current&&!target&&needsCloud(current)&&['memories','socials'].includes(current.id)){
    scrolling=false;pendingStride=0;scrollProgress=0;clearTimeout(scrollStopTimer);cancelAnimationFrame(carryFrame);carryFrame=0;
    postcardHold={...current};postcardFlipSettling=true;clearTimeout(postcardFlipTimer);
    postcardFlipTimer=setTimeout(()=>{
     postcardFlipSettling=false;blockCache=null;portraitFrame=null;phoneBlockFrame=null;obstacleFrame=null;
     phoneRefresh()
    },850);
    return
   }
   if(current?.kind!=='postcard'||current.card!==card)return;
   const origin=lastScreen||screenOf(current),all=allPlatforms(),others=all.filter(p=>isCardPlatform(p)&&p.card!==card&&visibleFrame(p)&&landingClear(p,importantRects()));
   others.sort((a,b)=>Math.hypot(screenOf(a).x-origin.x,screenOf(a).y-origin.y)-Math.hypot(screenOf(b).x-origin.x,screenOf(b).y-origin.y));
   const nearby=others.find(p=>Math.hypot(screenOf(p).x-origin.x,screenOf(p).y-origin.y)<230);
   const dock=findClearLanding({x:origin.x+(origin.x<vp().w*.5?65:-65),y:origin.y+65});if(nearby||dock)jumpTo(nearby||dock,true)
  },true)
 }
 scheduleChoose();
 setTimeout(phoneRefresh,1400);setTimeout(phoneRefresh,2400);
 setInterval(()=>{
  if(!current||target||scrolling||postcardHold||finaleMode!=='normal'||musicOnly()||document.visibilityState==='hidden')return;
  if(current.kind==='sky-cloud'){const home=originalHeroCloud();if(home&&visibleFrame(home)&&landingClear(home,importantRects())){current=home;show(home);if(speechOpen)placeSpeech();else placeDots();return}}
  const q=screenOf(current),body=characterBox(q.x,q.y),portraits=portraitRects();
  const cloud={left:q.x-32,right:q.x+32,top:q.y-7,bottom:q.y+23};
  const blocked=actor.style.visibility==='hidden'||portraits.some(r=>overlap(body,r)>1||(needsCloud(current)&&overlap(cloud,r)>1))||(inSnapSection(current)&&(!needsCloud(current)||fallbackCloud.style.visibility!=='visible'));
  if(blocked){
   hideSpeech(false,false);dots.style.visibility='hidden';const dock=findClearLanding(clampScreen(screenOf(current)));if(dock)recoverLanding(dock);else scheduleChoose();
  }else if(speechOpen&&portraits.some(r=>{const b=speech.getBoundingClientRect();return overlap(b,r)>1})){hideSpeech(false,true)}
 },160);

 // The original hero hill animates independently. While standing on it,
 // keep the feet locked to the curve instead of drifting above the line.
 setInterval(()=>{if(!target&&!scrolling&&current?.kind==='curve'&&current.id==='hero'&&!current.exit&&current.scene&&!musicOnly()){const pp=current.scene.curvePoint(current.localX,current.exit);if(pp){const p={...current,...pointInScene(current.scene,pp)};if(visibleFrame(p)){current=p;show(p);if(speechOpen)placeSpeech();else if(dots.style.visibility==='visible')placeDots()}}}},100);
})();
})();
