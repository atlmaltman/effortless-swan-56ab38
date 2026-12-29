/* The Lukeverse: one original 8-bit guide with independent character dialogue. */
(()=>{
'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const $=(s,r=document)=>r.querySelector(s);
const root=document.documentElement;
const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
// Mini Luke dialogue is independent of the fact-emoji system.
const ink='#382d4e',paper='#fffaf0';
const wardrobe={hero:0,socials:1,facebook:2,snapchat:3,linkedin:4,portfolio:5,pets:6,memories:7,blog:8};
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
// One independent, lightweight tour guide. Every chapter has a fixed home;
// scroll-driven travel uses the viewport, never a drag handler on page content.
const copyById={hero:'Hey, gorgeous! Welcome to the Lukeverse.',socials:'My highlight reel, honey! Tap an emoji to get to know me.',memories:'Postcards from my favorite memories. Flip one!',facebook:'Life beyond the highlights. Tap an emoji!',snapchat:'The unfiltered edition. Things get a little chaotic.',linkedin:'My professional side, cutie.',portfolio:'Take a peek at what I love to create.',pets:'Meet my two real bosses: Elmo and Skylar.',blog:'My journal has the tea. Flip a page!',music:'Life on repeat! Take a spin with me.'};
const extra={
 hero:['Well, hello, handsome.','It’s giving cosmic cowboy.','Slay, sugar!'],
 socials:['The camera eats first, babe.','You’re looking cute today.','Wait! Let me get my good side.','Another day, another slay.','Oh honey, these pixels are posing.'],
 memories:['I packed a postcard and a whole lot of attitude.','This cloud has frequent flyer miles.','Wish you were here!'],
 facebook:['Careful, I just swept the beach.','The lava lamp is stealing my spotlight.','Vintage, but make it camp.','Are we serving vacation? I think we are.','Oh, darling. The umbrella is NOT big enough for this attitude.'],
 snapchat:['This is a judgment-free zone. Mostly.','My hat is holding on for dear life.','Chaos? I prefer creative direction.','A little sparkle never hurt nobody.','Yeehaw, but make it fashion.'],
 linkedin:['Booked, busy and cute.','Business, but make it fashion.','Excuse me, this is my executive cloud.','I put the pro in professionally dramatic.','I’m off to a very important meeting. With myself.'],
 portfolio:['She’s creative!','Please admire the tiny architecture.','My work here is pixel-perfect.','Big ideas, very small boots.','I have a rocket to catch, sugar.'],
 music:['Save me a dance, cutie!','The Lukeverse Shuffle!','Disco is a lifestyle, darling.','Do these boots make me look fabulous?','I came to dance, not to behave.']
};
const travel=['Wheeeeeee!!!','Hold on to your tits!','Buckle up, buttercup!','A little turbulence, darling!'];
const back=['Wrong way, bestie!','Back for more?','Wheeeeeee!!!'];
const host=make('div','lv-tour');host.setAttribute('data-mini-viewport','');document.body.append(host);
const actor=make('canvas','lv-tour-actor');actor.width=64;actor.height=72;actor.setAttribute('aria-hidden','true');
const ac=actor.getContext('2d');ac.imageSmoothingEnabled=false;
const cloud=make('canvas','lv-tour-cloud');cloud.width=58;cloud.height=28;cloud.setAttribute('aria-hidden','true');
const cc=cloud.getContext('2d');
function paintTravelCloud(){cc.clearRect(0,0,58,28);const night=document.documentElement.dataset.lvNight==='true';const shape=new Path2D('M14 49Q1 49 3 34Q-2 20 11 17Q12 4 27 8Q39 0 50 8Q62 0 73 8Q88 4 89 17Q102 20 97 34Q99 49 86 49Q74 57 63 49Q50 56 37 49Q26 57 14 49Z');const draw=(x,y,w,h)=>{cc.save();cc.translate(x,y);cc.scale(w/100,h/55);cc.translate(0,4);cc.fillStyle=night?'#726c9e88':'#bda1bd88';cc.fill(shape);cc.translate(0,-4);cc.fillStyle=night?'#cec7eb':'#fff5e7';cc.fill(shape);cc.restore()};draw(2,13,15,9);draw(12,3,44,21);draw(46,17,10,6)}
paintTravelCloud();
const puff=make('div','lv-tour-puff');puff.setAttribute('aria-hidden','true');puff.textContent='✦';
const lantern=make('span','lv-tour-lantern');lantern.setAttribute('aria-hidden','true');
const lamp=make('canvas','lv-tour-lantern-art');lamp.width=14;lamp.height=22;lantern.append(lamp);
const lc=lamp.getContext('2d'),L=Painter(lc);L.r(5,0,4,2,'#5b4767');L.r(3,2,2,4,'#5b4767');L.r(9,2,2,4,'#5b4767');L.r(2,5,10,2,'#4b3a50');L.r(1,7,12,12,'#47394d');L.r(3,8,8,10,'#e9a956');L.r(4,8,6,10,'#ffd98d');L.r(5,10,4,6,'#fff2bd');L.r(3,7,1,12,'#7f615f');L.r(10,7,1,12,'#7f615f');L.r(1,18,12,2,'#6b4a56');L.r(3,20,8,1,'#49394d');
const disco=make('span','lv-tour-disco');disco.append(make('span','lv-tour-disco-glyph','🪩'));disco.setAttribute('aria-hidden','true');
const sparkles=make('span','lv-tour-sparkles');sparkles.setAttribute('aria-hidden','true');for(let i=0;i<5;i++)sparkles.append(make('i','lv-tour-twinkle'));
const hit=make('button','lv-tour-hit');hit.type='button';hit.setAttribute('aria-label','Talk to Mini Luke');hit.title='Talk to Mini Luke';
const bubble=make('div','lv-tour-bubble');bubble.setAttribute('role','status');bubble.setAttribute('aria-live','polite');bubble.hidden=true;
const words=make('span','lv-tour-words');bubble.append(words);
host.append(cloud,puff,sparkles,actor,lantern,disco,hit,bubble);
// Small native pixel-art homes, no imported cards or scenery panels.
// Every landing has a clear foreground so the same sprite stands in front.
// Hand-drawn pixel dioramas, transparent background and a clear foreground.
// All tiles sit on a stepped little ground shelf; the landing is on its right.
function homeArt(id,canvas,doorOpen=false){
 const c=canvas.getContext('2d');c.clearRect(0,0,canvas.width,canvas.height);c.imageSmoothingEnabled=false;
 const P=Painter(c),r=P.r,p=P.p,star=P.star;
 const ink='#49394d',cream='#fff2da',glass='#b7e0de',gold='#f5ce90';
 function ground(top,side,low){
  p([[3,71],[9,71],[9,67],[124,67],[124,71],[130,71],[130,77],[123,77],[123,80],[11,80],[11,77],[3,77]],side);
  r(10,68,114,5,top);r(14,74,106,3,low);r(18,80,95,2,side+'66');
  for(let i=0;i<9;i++)r(12+i*11,70+(i%2),3,1,low+'99');
 }
 function windowTile(x,y,w=13,h=15,flower=false){
  r(x-1,y-1,w+2,h+2,ink);r(x,y,w,h,'#f7e4c4');
  r(x+2,y+2,w-4,h-4,glass);r(x+3,y+3,w-6,2,'#f4fbeb');
  r(x+(w>>1),y+2,1,h-4,'#799f9f');r(x+2,y+(h>>1),w-4,1,'#799f9f');
  r(x-2,y+h,w+4,2,'#f9e6c9');
  if(flower){r(x-1,y+h+2,w+2,3,'#8f726a');r(x,y+h+1,w,2,'#69a584');for(let i=0;i<w;i+=4)r(x+i,y+h-1,2,3,['#f3a4be','#f5ce75','#dd8299'][i%3])}
 }
 function archDoor(x,y,w,h,col){
  r(x+2,y,w-4,2,ink);r(x,y+2,w,h-2,ink);r(x+2,y+3,w-4,h-3,col);
  r(x+4,y+5,w-8,6,'#bfe0d5');r(x+(w>>1),y+5,1,6,ink);r(x+4,y+14,w-8,h-16,'#dbb18c');
  r(x+w-5,y+h-9,2,2,gold);r(x-2,y+h,w+4,2,'#e3ba98');r(x-4,y+h+2,w+8,2,cream)
 }
 function flower(x,y,petal='#eaa6c9'){
  r(x,y-7,1,7,'#477f6a');r(x-3,y-3,3,2,'#79a77a');r(x+1,y-4,3,2,'#79a77a');
  r(x-2,y-10,5,4,petal);r(x,y-12,1,8,petal);r(x,y-9,2,2,'#f6d578')
 }
 function shrub(x,y,col='#76a885'){
  r(x-8,y-6,17,6,'#527d72');r(x-6,y-9,13,7,col);r(x-3,y-12,7,7,col);r(x-7,y-7,6,2,'#a4cb97');
 }
 function roof(x,y,w,h,base,hi){
  p([[x-5,y+h],[x+w/2,y],[x+w+5,y+h],[x+w+5,y+h+3],[x-5,y+h+3]],ink);
  p([[x-2,y+h],[x+w/2,y+3],[x+w+2,y+h]],base);
  for(let i=0;i<4;i++){const yy=y+5+i*4,half=w*(yy-y)/(2*h),start=x+w/2-half; if(yy<y+h)r(start,yy,Math.max(2,half*2),1,hi)}
  r(x-3,y+h,w+6,2,hi)
 }
 function brickWall(x,y,w,h,col,shade){
  r(x,y,w,h,ink);r(x+2,y+2,w-4,h-2,col);r(x+w-5,y+2,3,h-2,shade);
  for(let j=0;j<Math.floor(h/7);j++){const yy=y+5+j*7;r(x+3,yy,w-8,1,shade+'66');for(let i=0;i<Math.floor(w/12);i++){const xx=x+5+i*12+(j%2)*5;if(xx<x+w-5)r(xx,yy,1,5,shade+'55')}}
 }
 function fence(x,y,n=3){r(x,y-9,n*7,2,'#d4bc9d');r(x,y-3,n*7,2,'#d4bc9d');for(let i=0;i<n;i++){r(x+i*7,y-12,3,12,cream);r(x+i*7+1,y-14,1,2,cream)}}
 function bench(x,y){r(x,y-12,25,4,ink);r(x+2,y-11,21,2,'#c99473');r(x,y-6,25,4,ink);r(x+2,y-5,21,2,'#e4b98a');r(x+3,y-3,3,3,ink);r(x+20,y-3,3,3,ink)}
 function palm(x,y){p([[x-4,y],[x+1,y-25],[x+5,y-39],[x+9,y-39],[x+6,y-22],[x+2,y]],'#7f5b46');for(let i=0;i<6;i++)r(x-1+i,y-4-i*6,3,1,'#d2a06b');p([[x+7,y-39],[x-7,y-43],[x-17,y-36],[x-10,y-37],[x-3,y-35],[x+5,y-36]],'#3c907b');p([[x+7,y-39],[x+19,y-48],[x+26,y-43],[x+17,y-43],[x+9,y-34]],'#4ca98a');p([[x+7,y-39],[x+8,y-51],[x+1,y-49],[x+2,y-41]],'#77bb90');p([[x+7,y-38],[x+17,y-36],[x+27,y-29],[x+17,y-32],[x+8,y-34]],'#327e70');r(x+3,y-37,4,4,'#a7754e');r(x+9,y-36,3,3,'#b88153')}
 if(id==='socials'){
  ground('#dfbe9a','#ba8d86','#c69a88');
  // Two-tone townhouse: medium navy downstairs, cream-grey upstairs.
  brickWall(12,29,56,20,'#d8d5ca','#b6b4ad');brickWall(12,48,56,21,'#3f587b','#2c4564');roof(12,9,56,18,'#696777','#a3a2ac');
  r(23,11,7,14,ink);r(25,12,4,12,'#b4b1ab');r(22,9,9,3,'#777482');
  r(10,28,60,4,'#e8e0ce');r(10,47,60,3,'#e8e0ce');windowTile(18,34,13,10,true);windowTile(47,34,14,10,true);
  windowTile(18,53,12,12);windowTile(48,53,13,12);archDoor(33,51,13,18,'#536e8e');r(31,47,17,3,'#fff2da');
  r(33,71,17,2,cream);r(29,73,25,2,'#f3d3b4');fence(2,70,2);flower(7,70);flower(72,69,'#f5c86e');shrub(77,70,'#81af8c');
  p([[57,74],[87,70],[117,70],[121,72],[78,76]],'#f0d6b6');if(doorOpen){const amt=Math.max(0,Math.min(1,Number(doorOpen))),leaf=Math.max(1,Math.round(10*(1-amt)));r(34,53,11,16,'#523d52');r(36,54,8,14,'#66516a');p([[34,53],[34+leaf,53+Math.round(3*amt)],[34+leaf,69-Math.round(2*amt)],[34,69]],'#536e8e');r(34,53,1,16,'#9cacc1');r(34+Math.max(1,leaf-2),62,1,2,gold);r(34,69,12,1,'#e7c7ae')}
 }else if(id==='memories'){
  ground('#d9b9a9','#aa8296','#b38c9d');
  brickWall(7,34,54,36,'#d6aec7','#ad86a9');roof(7,18,54,15,'#a078ae','#c9a6cf');
  r(12,29,44,5,cream);r(19,31,30,1,'#b68b9c');windowTile(13,42,13,12);windowTile(41,42,13,12);archDoor(28,48,12,22,'#a47792');
  // Post box, hand-lettered-looking envelope and travel suitcase.
  r(66,43,23,15,ink);r(68,45,19,11,'#cf859f');r(70,48,14,2,ink);r(76,58,4,12,'#88654f');
  r(88,39,2,16,ink);r(89,39,10,5,'#f2c17b');
  r(70,32,15,10,ink);r(71,33,13,8,cream);p([[72,34],[78,38],[83,34]],'#d08d93');
  r(90,60,16,10,ink);r(92,62,12,8,'#bc8f6a');r(95,56,6,4,ink);r(94,63,2,7,gold);r(101,63,2,7,gold);flower(4,70)
 }else if(id==='facebook'){
  ground('#f0d399','#baa176','#dac391');r(5,63,77,6,'#73c1c9');r(9,62,65,2,'#aee1d5');r(14,65,52,1,'#f2f6de');r(8,67,71,1,'#e8f3dc');
  palm(22,66);palm(11,67);star(8,17,'#f7cb65',2);
  // A striped beach umbrella, canvas lounge chair and shells.
  r(56,35,3,34,'#65505c');p([[34,42],[37,34],[45,26],[55,23],[63,23],[72,28],[81,36],[85,42]],ink);
  p([[36,40],[40,34],[48,27],[55,25],[55,40]],'#de91ae');p([[55,25],[62,25],[71,29],[80,36],[83,40],[55,40]],cream);
  p([[48,27],[53,25],[48,40],[43,40]],'#fff1d9');p([[63,25],[67,27],[74,40],[69,40]],'#d88da8');r(37,40,46,2,'#cc7999');
  p([[47,61],[62,48],[65,49],[54,61],[79,61],[81,64],[43,64]],ink);p([[49,60],[62,51],[64,52],[55,60]],'#f6bc84');r(49,61,29,2,'#eb9e9c');r(51,64,3,6,ink);r(74,64,3,6,ink);
  r(88,65,13,3,'#e6abaa');r(91,62,6,3,'#e8c1a6');r(96,66,2,2,cream);r(8,54,3,2,'#fff3d4')
 }else if(id==='snapchat'){
  ground('#efd09a','#bb956c','#d6b184');
  brickWall(13,30,58,40,'#d6ae7f','#ae825d');r(10,24,64,8,ink);r(12,26,60,5,'#a6785d');r(17,15,49,10,ink);r(19,17,45,6,'#f7ddaf');r(24,19,35,2,'#9c6e59');
  for(let i=0;i<7;i++)r(17+i*8,32,1,35,'#b38262');windowTile(19,38,13,13);windowTile(53,38,13,13);
  r(35,39,16,31,ink);p([[37,46],[43,44],[43,58],[37,56]],'#cb9067');p([[44,44],[49,46],[49,56],[44,58]],'#cb9067');r(33,66,20,3,cream);fence(4,70,2);fence(73,70,2);
  r(83,48,5,21,'#5d9e81');r(77,55,5,3,'#5d9e81');r(77,49,4,9,'#5d9e81');r(88,52,5,3,'#5d9e81');r(91,45,4,10,'#5d9e81');r(84,49,1,17,'#a1c28d');
  star(6,24,'#f6c063',2);r(94,68,12,2,'#b79064')
 }else if(id==='linkedin'){
  ground('#a2c3bd','#78969a','#8aaba5');
  r(6,14,30,56,ink);r(8,16,26,54,'#7dafb7');r(32,16,2,54,'#54858f');r(5,11,32,5,'#66868e');
  r(36,26,30,44,ink);r(38,28,26,42,'#a8aac9');r(62,28,2,42,'#747a9a');r(34,22,34,5,'#7e82a4');
  for(let y=20;y<60;y+=10)for(let x=12;x<31;x+=7){r(x,y,5,7,'#f6dfab');r(x,y,5,1,'#fff3d2');r(x+4,y,1,7,'#b9927f')}
  for(let y=33;y<60;y+=10)for(const x of [42,50,58]){r(x,y,5,7,glass);r(x,y,5,1,'#e8f3e5')}
  r(44,60,14,10,ink);r(46,62,10,8,'#6e9ea7');r(51,62,1,8,ink);r(41,57,20,3,cream);
  shrub(3,69,'#79b28e');bench(72,69);r(73,32,2,37,'#776e83');r(70,30,8,4,ink);r(71,30,6,2,gold);flower(99,69,'#d7b2e5')
 }else{ // portfolio: an art studio with awning, easel and little paint pots.
  ground('#d6c5df','#ac91bf','#c0a8ce');brickWall(10,31,48,39,'#c3aee2','#9c86bc');roof(10,14,48,16,'#8e75b3','#b8a4ce');
  r(23,22,18,7,ink);r(25,23,14,5,'#b8e2d5');r(32,23,1,5,'#729d9a');r(8,30,52,4,cream);windowTile(15,38,18,14);archDoor(38,45,14,25,'#9274b2');
  r(13,35,22,4,ink);for(let i=0;i<7;i++)r(14+i*3,36,3,4,i%2?'#e4a2c6':cream);
  r(63,34,26,23,ink);r(65,36,22,19,cream);p([[67,50],[74,40],[81,48],[85,43],[85,53],[67,53]],'#74b6ae');r(70,39,5,4,'#f3bc79');r(68,48,4,3,'#cf8faf');
  p([[65,57],[69,57],[65,70],[62,70]],ink);p([[84,57],[87,57],[90,70],[87,70]],ink);r(75,57,2,13,ink);r(59,69,35,2,'#997ba7');
  for(const [x,col] of [[3,'#dc92b4'],[90,'#fad58b'],[99,'#8fc6ba']]){r(x,62,6,8,ink);r(x+1,63,4,6,col);r(x+2,57,1,6,'#a77d6f')}
  star(93,27,'#f4d081',1);flower(5,69,'#f1b4c5')
 }
}
const homes=[];
const selectors={hero:'.howdy-intro-copy',socials:'.inner .copy>p',memories:'.lv-memories-head>p',facebook:'.copy>p',snapchat:'.copy>p',linkedin:'.copy>p',portfolio:'.copy>p',pets:':scope>p',blog:'.journal-intro',music:'.lv-music-heading'};
for(const [id,selector] of Object.entries(selectors)){
 const section=id==='hero'?$('.hero'):document.getElementById(id);if(!section)continue;
 const text=$(selector,section)||section.querySelector('h2,h3');if(!text)continue;
 if(id==='pets'||id==='blog'||id==='memories'){text.classList.add('lv-tour-retired-intro');continue;}
 if(id==='hero'){text.classList.add('lv-tour-retired-intro');homes.push({id,section,dock:make('span'),platform:make('span')});continue;}
 if(id==='music'){homes.push({id,section,dock:make('span'),platform:make('span')});continue;}
 const dock=make('span','lv-tour-home');dock.dataset.home=id;
 const art=make('canvas','lv-tour-home-art');art.width=132;art.height=86;art.setAttribute('aria-hidden','true');homeArt(id,art);
 const platform=make('span','lv-tour-perch');dock.append(art,platform);
 // Remove the original permanent intro bubbles, exactly as in the
 // previous arcade design. The guide now delivers the introduction.
 const lane=make('div','lv-tour-home-lane');lane.dataset.home=id;lane.append(dock);
 if(id==='music'){text.after(lane)}else{text.before(lane);text.classList.add('lv-tour-retired-intro')}
 homes.push({id,section,dock,platform});
}
// Hand-pixelled Lukeverse shuttle: enamel hull, rose nose cone, teal fins,
// hatch, cockpit and a miniature view of Luke in the porthole.
function drawRocket(canvas,state='parked'){
 const c=canvas.getContext('2d');c.clearRect(0,0,64,96);c.imageSmoothingEnabled=false;const P=Painter(c),r=P.r,p=P.p,star=P.star,O='#3f344c';
 p([[22,3],[42,3],[42,8],[48,15],[51,25],[52,55],[58,63],[61,80],[50,80],[43,75],[42,88],[22,88],[21,75],[14,80],[3,80],[6,63],[12,55],[13,25],[16,15],[22,8]],O);
 p([[24,5],[40,5],[46,15],[49,25],[49,65],[43,76],[41,84],[23,84],[21,76],[15,65],[15,25],[18,15]],'#fbebd2');
 p([[24,5],[40,5],[46,15],[48,22],[16,22],[18,15]],'#d775a4');r(25,6,10,3,'#f2abc5');r(19,18,23,2,'#ac5d90');r(18,24,6,38,'#fff9e8');r(45,26,4,38,'#cdaeb3');
 r(15,54,34,4,'#7dafb7');r(16,55,32,1,'#bfddd0');r(15,59,34,2,'#5d929d');
 p([[12,54],[7,64],[5,77],[14,77],[21,67],[21,58]],'#9acac1');p([[52,54],[57,64],[59,77],[50,77],[43,67],[43,58]],'#8dbbc5');r(7,72,9,3,'#5b8e9c');r(48,72,9,3,'#527e99');
 r(24,82,16,4,O);r(26,83,12,2,'#6f698b');r(22,87,20,4,'#574867');r(25,88,14,2,'#96b7b8');
 // Octagonal silver porthole.
 p([[25,27],[39,27],[44,32],[44,44],[39,49],[25,49],[20,44],[20,32]],O);
 p([[26,29],[38,29],[42,33],[42,43],[38,47],[26,47],[22,43],[22,33]],'#9ab7c7');
 p([[27,31],[37,31],[40,34],[40,42],[37,45],[27,45],[24,42],[24,34]],'#537b9d');r(26,33,7,2,'#c4e4e8');r(25,35,2,5,'#a4d6dc');
 if(state==='aboard'&&atlasReady()){const [x,y,w,h]=spriteBounds[wardrobe.portfolio];c.save();c.beginPath();c.rect(25,32,14,12);c.clip();c.drawImage(atlas,x,y,w,h*.43,24,31,16,13);c.restore()}
 else if(state==='aboard'){r(27,33,10,3,'#e8b97d');r(29,36,6,5,'#e7ad8d');r(32,37,1,2,O)}
 // Tiny gold star and hatch, visible in silhouette when open.
 star(32,65,'#ecc87a',1);r(23,70,18,10,'#9ab7c7');r(24,71,16,8,'#677d98');r(36,74,2,2,'#fff1cf');
 if(state==='open'){r(23,69,18,12,O);r(25,71,14,9,'#5a485f');r(22,81,20,3,'#d9b8c5');r(19,84,25,2,'#e6c7cb')}
 r(18,25,2,2,'#f9dca0');r(44,25,2,2,'#f9dca0');star(15,42,'#fff1c6',1);
}
const rocketFlight=make('div','lv-tour-rocket-flight');const rocketArt=make('canvas','lv-tour-rocket-art');rocketArt.width=64;rocketArt.height=96;rocketFlight.append(rocketArt);
const exhaust=make('div','lv-tour-rocket-exhaust');exhaust.append(make('i','lv-tour-rocket-flame'));for(let i=0;i<6;i++)exhaust.append(make('i','lv-tour-rocket-smoke'));rocketFlight.append(exhaust);host.append(rocketFlight);
function rocketPose(x,y,scale,state,lit=false){
 const w=vp().w<500?58:70,h=w*1.5;rocketFlight.style.width=w+'px';rocketFlight.style.height=h+'px';rocketFlight.style.transform='translate3d('+(x-w/2)+'px,'+(y-h)+'px,0) scale('+scale+')';rocketFlight.classList.add('active');rocketFlight.classList.toggle('ignited',lit);if(rocketFlight.dataset.pose!==state){rocketFlight.dataset.pose=state;drawRocket(rocketArt,state)}
}
function resetRocket(region){rocketFlight.classList.remove('active','ignited');host.classList.remove('rocket-boarded');if(portfolioPortal){portfolioPortal.pipe.classList.toggle('launched',region!=='upper'&&region!=='prelude');if((region==='upper'||region==='prelude')&&portfolioPortal.art)drawRocket(portfolioPortal.art,'parked')}}
function rocketAnimation(portal,reverse,to){
 if(pipeJump)return;dockTarget=null;const p=pipePoint(portal);if(!p||!portalVisible(portal)){finishRegion(to,to!=='music');return}
 const token=++exitEpoch;const scene=homes.find(o=>o.id==='portfolio');active=scene;theme(scene);outfit='portfolio';closeBubble();if(raf)cancelAnimationFrame(raf);raf=0;dest=null;
 departed=false;setMode(reverse?'rocket-arrival':'rocket-launch');pipeJump={reverse,token,to,portal,direction:dir};host.classList.remove('dance-offscreen');actor.style.clipPath='none';portal.pipe.classList.add('launched');
 const origin={x:p.x-47,y:p.y-2},start=now(),ms=motion()?(reverse?1850:2900):30;
 if(!reverse){pos=origin;draw('wave');render();speak('Toodles!','farewell')}
 else host.classList.add('rocket-boarded');
 function frame(t){
  if(!pipeJump||token!==exitEpoch)return;const k=clamp((t-start)/ms,0,1),v=vp(),pp=pipePoint(portal)||p,px=pp.x,py=pp.y;
  if(reverse){
   if(k<.64){const u=k/.64,y=py-(py-v.top+160)*Math.pow(1-u,2);rocketPose(px,y,.78+.22*u,'aboard',true)}
   else if(k<.78){rocketPose(px,py,1,'aboard',false)}
   else{rocketPose(px,py,1,'open',false);host.classList.remove('rocket-boarded');const u=(k-.78)/.22;pos={x:px-46*u,y:py-6-Math.sin(Math.PI*u)*21};draw('jump');render()}
  }else if(k<.25){
   rocketPose(px,py,1,'parked',false);pos={x:px-47,y:py-3};draw('wave');render()
  }else if(k<.44){
   rocketPose(px,py,1,'open',false);const u=(k-.25)/.19;pos={x:px-47*(1-u),y:py-3-Math.sin(Math.PI*u)*25-u*15};draw('jump');render()
  }else if(k<.62){
   host.classList.add('rocket-boarded');closeBubble();const u=(k-.44)/.18,y=py-Math.sin(u*Math.PI*12)*1.7;rocketPose(px,y,1,'aboard',true)
  }else{
   const u=(k-.62)/.38,y=py-(py-v.top+155)*(u*u+.12*u);rocketPose(px-18*u,y,1-.24*u,'aboard',true)
  }
  if(k<1){requestAnimationFrame(frame);return}
  pipeJump=null;resetRocket(to);finishRegion(to,false)
 }
 requestAnimationFrame(frame)
}
// The two portals border the pet/journal chapter. The first is the
// Portfolio exit; the second is the entrance to the music dance floor.
function createPortal(id,edge){if(!edge)return null;edge.classList.add('lv-tour-pipe-edge');const isRocket=id==='portfolio';const pipe=make('div',isRocket?'lv-tour-rocket-pad':'lv-tour-pipe');pipe.dataset.portal=id;pipe.setAttribute('aria-hidden','true');let art=null;
 if(isRocket){art=make('canvas','lv-tour-rocket-art');art.width=64;art.height=96;drawRocket(art,'parked');pipe.append(art)}else pipe.innerHTML='<div class="lv-tour-pipe-body"></div><div class="lv-tour-pipe-rim"></div>';edge.prepend(pipe);return{id,edge,pipe,art,samples:new WeakMap()}}
const portfolioPortal=createPortal('portfolio',document.getElementById('portfolio')?.nextElementSibling);
const musicPortal=createPortal('music',$('.lv-music-edge'));
let region='upper',musicWelcomed=false;
let anchoredDock=null,boarding=null,boardingEpoch=0,departedHomeId='',departedDirection=0,instagramDeparted=false,instagramPassed=false,routeAt=0,routeCached=null;
let landedId='',landedAt=0,dockTarget=null,dockStartedAt=0,routeStall=0,lastDockDistance=Infinity,entryEpoch=0,entryAnimating=false,entryScale=1;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));let pos={x:0,y:0},dest=null,mode='boot',active=null,homeId='',lastY=scrollY,dir=1,scrolling=false,scrollTimer=0,bubbleTimer=0,travelIndex=0,backIndex=0,raf=0,poseTimer=0,dragging=false,tapTimes=[],talkCount=new Map(),lastTalk='',transition=0,exitEpoch=0,departed=false,exitTimer=0,pipeJump=null;
let blocks=[];const now=()=>performance.now(),motion=()=>!reduced.matches;
const vp=()=>({w:visualViewport?.width||innerWidth,h:visualViewport?.height||innerHeight,left:visualViewport?.offsetLeft||0,top:visualViewport?.offsetTop||0});
// Document-space measurements are stable while native scrolling moves them.
 // Only the sticky menu is measured live. Refresh once per small batch,
 // or immediately when content changes size, not after every scroll event.
let geoStamp=0,geoEpoch=0,geo=new WeakMap(),obstacleDoc=[],obstacleStamp=0,obstacleEpoch=-1,obstacleY=NaN,stickyNode=null,stickyStamp=-1,stickyRect=null;
let geoReads=0,obstacleScans=0,nodeLocations=new WeakMap();
function invalidateGeometry(){geoEpoch++;geoStamp=0;obstacleStamp=0;nodeLocations=new WeakMap()}
function translation(r,dx,dy){return {left:r.left+dx,right:r.right+dx,top:r.top+dy,bottom:r.bottom+dy,width:r.width,height:r.height}}
function geometry(e){
 if(!e)return null;
 const t=now();if(!geoStamp||t-geoStamp>(scrolling?260:120)){geo=new WeakMap();geoStamp=t}
 let r=geo.get(e);if(!r){geoReads++;const a=e.getBoundingClientRect();r=translation(a,scrollX,scrollY);geo.set(e,r)}
 return translation(r,-scrollX,-scrollY)
}
function menuRect(){const t=Math.floor(now()/16);if(stickyStamp!==t){stickyStamp=t;stickyNode=stickyNode?.isConnected?stickyNode:$('.quick');stickyRect=stickyNode?.getBoundingClientRect()||null}return stickyRect}
function sectionAt(){const {h,top}=vp(),y=top+h*.34;const seen=homes.filter(o=>{const r=geometry(o.section);return r.top<=y&&r.bottom>y});return seen.find(o=>o.id==='memories')||seen.at(-1)||homes.find(o=>geometry(o.section).top>y)||homes.at(-1)}
function size(){const v=vp();return v.w<350?{w:52,h:58}:v.w<500||v.h<540?{w:64,h:72}:{w:80,h:90}}
function cloudSize(){const v=vp();return v.w<350?{w:44,h:22}:v.w<500||v.h<540?{w:58,h:28}:{w:80,h:39}}
function homePoint(o){if(!o)return null;const r=geometry(o.platform),v=vp(),s=size();if(r.width<10||r.top<v.top+s.h*.80+12||r.top>v.top+v.h-22)return null;return{x:clamp(r.left+r.width/2,v.left+s.w/2+7,v.left+v.w-s.w/2-7),y:r.top+4,dock:o.dock}}
function rect(x,y,w,h){return{left:x,right:x+w,top:y,bottom:y+h}}
function intersect(a,b){return Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top))}
const protectedSelector='.lv-clue,.lv-pencil-clue,.howdy-intro-copy,.howdy-title,.hero-title,.lv-hero-cloud-fact,.lv-tour-home-copy,.copy h1,.copy h2,.copy h3,.copy p,.lv-memories-head h3,.lv-memories-head p,.eyebrow,.ghostword:not([aria-hidden="true"]),h1,h2,h3,p,.fact-label,.fact-copy,.fact-output,.fact-instruction,.fact-action,.lv-smile-sticker,.visual .decor-art,.visual .spark,.lv-sunflower-sticker,.visual .rainbow-art,.portrait,.pet img,.pet figcaption,.lv-real-postcard,.jr-page,.journal-search,.lv-spotify-player,.lv-vinyl,.lv-volume-knob,.lv-facebook-lamp,.lv-ring-gem,.quick,button,a,input,textarea,select';
let protectedNodes=[],nodeAt=0,blocksY=NaN,blocksEpoch=-1,blocksMenu=null,flightDoc=[],flightBlocks=[];
const flightTextSelector='h1,h2,h3,p,.eyebrow,.fact-label,.fact-copy,.fact-output,.fact-instruction,.lv-clue,.lv-pencil-clue,.howdy-intro-copy,.lv-hero-cloud-fact,.pet figcaption';
const visualSurfaceSelector='.portrait,.lv-real-postcard,.jr-page,.lv-vinyl,.lv-spotify-player,.lv-facebook-lamp,.lv-ring-gem,.visual .decor-art,.visual .rainbow-art,.ghostword,.lv-tour-home';
const foregroundEmojiSelector='.lv-smile-sticker,.lv-sunflower-sticker,.fact-action';
function protectFlight(e,r,x,y,seen){
 // Artwork, portraits, cards and record-player surfaces are scenery.
 // Mini Luke flies in front of them. Only actual words, small controls
 // and interactive emoji retain their foreground priority.
 const add=(q,pad=3)=>{if(q.width<3||q.height<3)return;
  const b={left:q.left+x-pad,right:q.right+x+pad,top:q.top+y-pad,bottom:q.bottom+y+pad};
  const key=[b.left,b.right,b.top,b.bottom].map(Math.round).join(':');if(!seen.has(key)){seen.add(key);flightDoc.push(b)}
 };
 const art=e.closest(visualSurfaceSelector);
 if(e.matches(foregroundEmojiSelector)||e.matches('input,textarea,select')){add(r,4);return}
 if(e.matches('button,a')&&!art&&r.width<170&&r.height<95){add(r,3);return}
 if(!e.matches(flightTextSelector)&&!e.matches('button,a'))return;
 // Protect actual line rectangles, not a full-width heading, card, or
 // paragraph container whose transparent area is otherwise a safe path.
 const walker=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let n,total=0;
 while((n=walker.nextNode())&&total<22){if(!n.nodeValue.trim())continue;const parent=n.parentElement;if(parent?.closest('.ghostword,[aria-hidden="true"],[hidden]'))continue;
  const range=document.createRange();range.selectNodeContents(n);for(const q of range.getClientRects())add(q,2);total++;
 }
}
function obstacles(force=false){
 const t=now(),v=vp(),y=scrollY,x=scrollX;
 if(!protectedNodes.length||t-nodeAt>1500||obstacleEpoch!==geoEpoch){
  nodeAt=t;protectedNodes=[...document.querySelectorAll(protectedSelector)].filter(e=>!host.contains(e)&&!e.closest('.lv-tour-home,.quick')&&!e.matches('.lv-tour-pipe,.lv-tour-pipe *'))
 }
 if(force||!obstacleStamp||Math.abs(y-obstacleY)>145||t-obstacleStamp>(scrolling?260:120)||obstacleEpoch!==geoEpoch){
  obstacleStamp=t;obstacleY=y;obstacleEpoch=geoEpoch;obstacleScans++;obstacleDoc=[];flightDoc=[];const flightSeen=new Set();
  const lower=y-180,upper=y+v.h+180;
  for(const e of protectedNodes){
   if(!e.isConnected||e.classList.contains('lv-tour-retired-intro'))continue;
   const old=nodeLocations.get(e);if(old&&(old.bottom<lower-80||old.top>upper+80))continue;
   const r=e.getBoundingClientRect();geoReads++;nodeLocations.set(e,{top:r.top+y,bottom:r.bottom+y});
   if(r.width<5||r.height<4||r.bottom+y<lower||r.top+y>upper)continue;
   if(e.closest('[hidden],[aria-hidden="true"]')&&!e.matches('.portrait,.lv-facebook-lamp,.lv-ring-gem,.lv-vinyl'))continue;
   const st=getComputedStyle(e);if(st.visibility==='hidden'||st.display==='none'||Number(st.opacity)<.04)continue;
   obstacleDoc.push({left:r.left+x-5,right:r.right+x+5,top:r.top+y-5,bottom:r.bottom+y+5});protectFlight(e,r,x,y,flightSeen);
  }
  blocksY=NaN;
 }
 const m=menuRect();if(blocksY===y&&blocksEpoch===obstacleStamp&&blocksMenu===m)return blocks;
 blocksY=y;blocksEpoch=obstacleStamp;blocksMenu=m;
 blocks=obstacleDoc.filter(r=>r.bottom-y>v.top-35&&r.top-y<v.top+v.h+35).map(r=>translation(r,-x,-y));
 flightBlocks=flightDoc.filter(r=>r.bottom-y>v.top-35&&r.top-y<v.top+v.h+35).map(r=>translation(r,-x,-y));
 if(m&&m.bottom>v.top&&m.top<v.top+v.h&&m.width>4){const b={left:m.left-4,right:m.right+4,top:m.top-4,bottom:m.bottom+4};blocks.push(b);flightBlocks.push(b)}
 return blocks
}
function protectedWords(){obstacles();return flightBlocks}
function flying(){return mode==='travel'||mode==='local'}
function footprint(p){
 const s=size(),{w:cw,h:ch}=cloudSize();
 return rect(p.x-cw/2-4,p.y-s.h*.76-7,cw+8,s.h*.76+ch+7)
}
function clearFlight(p,b=obstacles()){
 const v=vp(),r=footprint(p);
 if(!(r.left>=v.left+2&&r.right<=v.left+v.w-2&&r.top>=v.top+4&&r.bottom<=v.top+v.h-3))return false;
 // Tiny phones need the actual silhouette, not a cloud-wide rectangle
 // around the character's narrow head. Keep clearance around both parts.
 if(v.w<540||v.h<540){const z=size(),c=cloudSize(),head=rect(p.x-z.w*.28-4,p.y-z.h*.76-7,z.w*.56+8,z.h*.76+7),base=rect(p.x-c.w/2-4,p.y-11,c.w+8,c.h+8);return !b.some(o=>intersect(head,o)>0||intersect(base,o)>0)}
 return !b.some(z=>intersect(r,z)>0)
}
function clearLanding(p,b=obstacles()){
 const s=size(),v=vp(),r=rect(p.x-s.w*.28-3,p.y-s.h*.76-3,s.w*.56+6,s.h*.76+6);
 return r.left>=v.left&&r.right<=v.left+v.w&&r.top>=v.top&&r.bottom<=v.top+v.h&&!b.some(z=>intersect(r,z)>0)
}
function segmentClear(a,b,blocks){
 const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/18));
 for(let i=1;i<=n;i++){const t=i/n;if(!clearFlight({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t},blocks))return false}
 return true
}
function routeWaypoint(a,b,blocks){
 if(segmentClear(a,b,blocks))return b;
 const v=vp(),z=size(),side=cloudSize().w/2+10,top=v.top+z.h*.76+12,bot=v.top+v.h-cloudSize().h-5,options=[];
 const add=(x,y)=>{const q={x:clamp(x,v.left+side,v.left+v.w-side),y:clamp(y,top,bot)};if(!clearFlight(q,blocks)||!segmentClear(a,q,blocks))return;const d=Math.hypot(q.x-a.x,q.y-a.y)+Math.hypot(q.x-b.x,q.y-b.y);options.push({q,score:d+(segmentClear(q,b,blocks)?0:200)})};
 for(const x of [v.left+side,v.left+v.w-side,a.x,b.x])for(const y of [a.y,b.y,top,bot,(a.y+b.y)/2])add(x,y);
 const wh=footprint({x:0,y:0});for(const r of blocks){if(r.right<Math.min(a.x,b.x)-90||r.left>Math.max(a.x,b.x)+90||r.bottom<Math.min(a.y,b.y)-90||r.top>Math.max(a.y,b.y)+90)continue;for(const x of [r.left-wh.right-5,r.right-wh.left+5])for(const y of [r.top-wh.bottom-5,r.bottom-wh.top+5,a.y,b.y])add(x,y)}
 return options.sort((a,b)=>a.score-b.score)[0]?.q||b
}
function safePoint(wanted=null,b=obstacles()){
 const v=vp(),s=size(),cw=cloudSize().w,side=cw/2+9,top=v.top+s.h*.76+11,bot=v.top+v.h-cloudSize().h-3;
 const p=wanted||{x:pos.x||v.left+v.w*.28,y:pos.y||v.top+v.h*.61};
 const px=clamp(p.x,v.left+side,v.left+v.w-side),py=clamp(p.y,top,bot),c=[];
 const seen=new Set(),add=(x,y)=>{x=clamp(x,v.left+side,v.left+v.w-side);y=clamp(y,top,bot);const k=Math.round(x)+':'+Math.round(y);if(seen.has(k))return;seen.add(k);if(clearFlight({x,y},b))c.push({x,y,score:(x-px)**2+(y-py)**2})};
 add(px,py);if(c.length)return c[0];
 // First search nearby lanes so he slides around a word or emoji instead of
 // jumping from one side of a section to the other.
 for(const step of [18,36,60,90]){for(const dx of [-step,0,step])for(const dy of [-step,0,step])if(dx||dy)add(px+dx,py+dy);if(c.length)return c.sort((a,b)=>a.score-b.score)[0]}
 for(const x of [v.left+side,v.left+v.w-side,v.left+v.w*.25,v.left+v.w*.75,v.left+v.w*.5])for(const y of [py,top,bot,v.top+v.h*.28,v.top+v.h*.43,v.top+v.h*.60,v.top+v.h*.78])add(x,y);
 if(!c.length){const step=v.w<540?12:18;for(let y=top;y<=bot;y+=step)for(let x=v.left+side;x<=v.left+v.w-side;x+=step)add(x,y)}
 return c.sort((a,b)=>a.score-b.score)[0]||null
}
let themedScene=null;function theme(o){if(themedScene===o)return;themedScene=o;const st=o?getComputedStyle(o.section):null;host.style.setProperty('--guide-fill',st?.getPropertyValue('--lv-reply-bg').trim()||'#fff6e9');host.style.setProperty('--guide-ink',st?.getPropertyValue('--lv-reply-ink').trim()||'#382d4e')}
function speak(t,kind='intro'){if(kind!=='tap'&&host.dataset.bubble==='tap'&&!bubble.hidden)return;clearTimeout(bubbleTimer);bubble.classList.remove('travel-occluded');lastTalk=t;words.textContent=t;host.dataset.bubble=kind;bubble.hidden=false;bubbleTimer=setTimeout(()=>{bubble.hidden=true;delete host.dataset.bubble},5000);placeBubble()}
function closeBubble(){clearTimeout(bubbleTimer);bubble.hidden=true;bubble.classList.remove('travel-occluded');delete host.dataset.bubble}
let bubbleMeasureKey='',bubbleShapes=[],bubbleWidth=0;document.fonts?.ready.then(()=>{bubbleMeasureKey='';if(!bubble.hidden)placeBubble()});
function placeBubble(){
 if(bubble.hidden)return;
 const v=vp(),s=size(),headY=pos.y-s.h*.76,bs=obstacles(),parked=mode==='home';
 if(docFlight&&(pos.y<v.top+5||headY>v.top+v.h-5)){bubble.classList.add('travel-occluded');return}
 const compact=v.w<350||v.h<540,ideal=Math.min(v.w<500?174:220,Math.max(106,lastTalk.length*8.5+28));
 // Measure only on new words or a resize, not every scroll animation frame.
 const key=[lastTalk,v.w,compact].join('|');
 if(key!==bubbleMeasureKey){
  bubbleMeasureKey=key;bubbleShapes=[];
  for(const width of [Math.min(v.w-24,ideal),...(compact&&ideal>148?[Math.min(v.w-24,148)]:[])]){
   bubble.style.width=width+'px';bubbleShapes.push({w:width,h:bubble.offsetHeight||58});
  }
  bubbleWidth=0;
 }
 const body=rect(pos.x-s.w*.28,pos.y-s.h*.76,s.w*.56,s.h*.76),list=[];
 for(const {w,h} of bubbleShapes){
  const add=(x,y,tail)=>{
   x=clamp(x,v.left+9,v.left+v.w-w-9);y=clamp(y,v.top+8,v.top+v.h-h-8);
   const r=rect(x-5,y-5,w+10,h+10);
   const cover=bs.reduce((n,b)=>n+intersect(r,b),0),self=intersect(r,body);
   const tx=tail==='left'?x:tail==='right'?x+w:clamp(pos.x,x+12,x+w-12);
   const ty=tail==='top'?y:tail==='bottom'?y+h:clamp(headY,y+12,y+h-12);
   // Prefer the nearest unobstructed tail, while allowing diagonal slots
   // above/below landmarks on narrow phones. Avoid distant speech boxes.
   const distance=Math.hypot(tx-pos.x,ty-headY);
   list.push({x,y,w,h,tail,cover,self,score:cover*4+self*35+distance+Math.abs(w-ideal)*.18});
  };
  for(const dy of [0,-28,28,-54,54]){add(pos.x+s.w*.31+8,headY-h/2+dy,'left');add(pos.x-s.w*.31-w-8,headY-h/2+dy,'right')}
  for(const dx of [0,-w*.30,w*.30,-w*.48,w*.48]){add(pos.x-w/2+dx,pos.y-s.h-10-h,'bottom');add(pos.x-w/2+dx,pos.y+12,'top')}
  if(parked||mode==='rocket-launch'||mode==='farewell'){for(const y of [headY-10,headY-h+10,pos.y-h,pos.y+6,pos.y+28]){add(pos.x-s.w*.29-w-8,y,'right');add(pos.x+s.w*.29+8,y,'left')}}
  // A short farewell can also use the naturally open wave immediately
  // below the rocket. Keep the actual portrait, headings and pets clear.
  if(host.dataset.bubble==='farewell'){
   for(const dx of [-w*.8,-w*.4,0,w*.4,w*.8])for(const dy of [20,36,54,76,96])add(pos.x-w/2+dx,pos.y+dy,'top')
  }
 }
 const clear=list.filter(o=>o.cover===0&&o.self===0);
 // No travel or automatic intro may overlay a label, emoji or button.
 // A requested parked fact uses the least obstructing nearby spot if
 // a completely clear lane is temporarily unavailable.
 const eligible=clear.length?clear:(parked&&host.dataset.bubble==='tap'?list.filter(o=>o.self===0):[]);
 const best=eligible.sort((a,b)=>a.score-b.score)[0];
 const occluded=!best||host.classList.contains('flight-occluded');
 bubble.classList.toggle('travel-occluded',occluded);
 host.dataset.bubbleClear=occluded?'false':String(best.cover===0);
 if(!best)return;
 if(bubbleWidth!==best.w){bubble.style.width=best.w+'px';bubbleWidth=best.w}
 bubble.style.transform='translate3d('+(best.x+(docFlight?scrollX:0))+'px,'+(best.y+(docFlight?scrollY:0))+'px,0)';
 const left=pos.x-best.x,top=headY-best.y;bubble.dataset.tail=best.tail;bubble.style.setProperty('--tail-offset',clamp(best.tail==='top'||best.tail==='bottom'?left:top,12,(best.tail==='top'||best.tail==='bottom'?best.w:best.h)-12)+'px')
}
let outfit='hero',lastPose='';
function draw(pose='idle'){const key=outfit+':'+pose+':'+atlasReady();if(key===lastPose)return;lastPose=key;ac.clearRect(0,0,64,72);ac.save();ac.translate(32,67);if(pose==='dance1')ac.rotate(-.055);else if(pose==='dance2')ac.rotate(.055);const k=wardrobe[outfit]??0;
 if((pose==='wave'||pose==='bye')&&outfit==='hero'&&heroWaveImage.complete&&heroWaveImage.naturalWidth){const h=55,w=h*579/1083;ac.drawImage(heroWaveImage,248,235,579,1083,-w/2,-h,w,h)}
 else if(atlasReady()&&['walk1','walk2','dance1','dance2','jump'].includes(pose)){const [x,y,w,h]=spriteBounds[k],dh=38,dw=Math.round(55*w/h),cut=Math.round(h*.69),raise=pose==='jump'?3:4;ac.drawImage(atlas,x,y,w,cut,-dw/2,-55,dw,dh);for(let j=0;j<2;j++){const lift=pose==='jump'||j===(pose.endsWith('1')?0:1)?raise:0;ac.drawImage(atlas,x+j*w/2,y+cut,w/2,h-cut,-dw/2+j*dw/2,-55+dh-lift,dw/2,55-dh)}}
 else Painter(ac).mini(0,0,0,true,{},outfit);ac.restore()}
// A parked character is a real child of the scenery rather than a
// viewport-following layer. Native scrolling moves both in the same frame.
function unanchor(){if(!anchoredDock)return;host.append(actor,hit);anchoredDock=null;actor.style.left='';actor.style.top='';hit.style.left='';hit.style.top=''}
function anchor(o){if(anchoredDock===o.dock)return;unanchor();o.dock.append(actor,hit);anchoredDock=o.dock}
function cancelBoarding(){if(!boarding)return;boarding=null;++boardingEpoch;host.classList.remove('boarding-occluded')}
function instagramMenuPassed(){
 const heading=document.querySelector('#socials .copy h2'),menu=document.querySelector('.quick');
 if(!heading||!menu)return false;
 const h=geometry(heading),m=menuRect(),v=vp();
 // The sticky cloud menu reaches the Instagram headline.
 const line=m&&m.bottom>v.top&&m.top<v.top+v.h?m.bottom:v.top+Math.min(100,v.h*.18);
 return h.top<=line+12;
}
// Native document-space travel: scrolling does not reposition the guide.
// A reader can outrun him; he keeps flying through the page until he catches up.
let docFlight=null,docDestination=null,portalApproach=null,dockMaskActive=false;
function homeDocumentPoint(o){
 if(!o)return null;const r=geometry(o.platform);return{x:r.left+r.width/2+scrollX,y:r.top+4+scrollY,dock:o.dock};
}
function beginDocumentFlight(origin=null){
 if(docFlight)return;
 const parked=anchoredDock&&homes.find(o=>o.dock===anchoredDock),p=origin||homeDocumentPoint(parked)||{x:(pos.x||vp().w*.5)+scrollX,y:(pos.y||vp().h*.55)+scrollY};
 docFlight={x:p.x,y:p.y};docDestination=null;host.classList.add('document-flight');
}
function endDocumentFlight(){
 if(docFlight){pos={x:docFlight.x-scrollX,y:docFlight.y-scrollY};docFlight=null}
 docDestination=null;portalApproach=null;host.classList.remove('document-flight');clearDockMasks();
}
// Keep the entire silhouette in front, including when a tight space
// forces him across a line of text. Steer around it where possible and
// briefly soften his opacity so actual letters remain legible through him.
// No clipping, holes, or disappearing body parts.
function clearDockMasks(){
 if(!dockMaskActive)return;dockMaskActive=false;
 for(const e of [actor,hit,cloud,lantern]){e.classList.remove('lv-flight-soft');e.style.removeProperty('--lv-flight-alpha')}
}
function applyDockMasks(p,b){
 if(mode==='entrance'){clearDockMasks();return}
 const s=size(),c=cloudSize(),head=rect(p.x-s.w*.29,p.y-s.h*.76,s.w*.58,s.h*.76),base=rect(p.x-c.w/2,p.y-7,c.w,c.h);
 const strength=(r,scale)=>clamp(b.reduce((n,o)=>n+intersect(r,o),0)/scale,0,1);
 const headOverlap=strength(head,s.w*s.h*.43),cloudOverlap=strength(base,c.w*c.h);
 const soften=(el,amount)=>{
  if(amount<.006){el.classList.remove('lv-flight-soft');el.style.removeProperty('--lv-flight-alpha');return}
  // Preserve the complete shape, not an abrupt mask. Only the portion
  // of a flight crossing protected lettering calls for softer rendering.
  const alpha=(1-.47*Math.min(1,amount*3)).toFixed(2);
  el.classList.add('lv-flight-soft');if(el.style.getPropertyValue('--lv-flight-alpha')!==alpha)el.style.setProperty('--lv-flight-alpha',alpha)
 };
 soften(actor,headOverlap);soften(cloud,cloudOverlap);soften(lantern,headOverlap);
 dockMaskActive=true;
}
function render(){
 if(region==='upper'&&headerOnly()){host.classList.add('lv-tour-header-guard');return}else host.classList.remove('lv-tour-header-guard');
 const documentMoving=!!docFlight;
 if(documentMoving)pos={x:docFlight.x-scrollX,y:docFlight.y-scrollY};
 const s=size(),v=vp(),visible=pos.y>v.top-20&&pos.y-s.h<v.top+v.h+30;
 // Art stays entirely behind the guide. Keep words readable with a
 // small steering bend and gentle opacity only where needed.
 if(documentMoving&&visible){applyDockMasks(pos,protectedWords())}else clearDockMasks();
 host.classList.remove('flight-occluded');
 host.dataset.flightClear=documentMoving?String(visible):'parked';
 const x=documentMoving?docFlight.x:pos.x,y=documentMoving?docFlight.y:pos.y,cw=cloudSize().w;
 if(actor.style.width!==s.w+'px'){actor.style.width=s.w+'px';actor.style.height=s.h+'px';hit.style.setProperty('--tour-hit-w',s.w+'px');hit.style.setProperty('--tour-hit-h',s.h+'px')}
 if(!(anchoredDock&&mode==='home')){
  actor.style.transform='translate3d('+(x-s.w/2)+'px,'+(y-s.h+5)+'px,0) scale('+(mode==='entrance'?entryScale:1)+')';
  hit.style.transform=actor.style.transform;
 }
 if(anchoredDock&&mode==='home'){if(!bubble.hidden)placeBubble();return}
 const cp=documentMoving?(boarding?.cloudDoc||docFlight):(boarding?.cloudPoint||pos);
 cloud.style.transform='translate3d('+(cp.x-cw/2)+'px,'+(cp.y-7)+'px,0)';
 lantern.style.transform='translate3d('+(x+s.w*.19)+'px,'+(y-s.h*.48)+'px,0)';disco.style.transform='translate3d('+(x-14)+'px,'+(y-s.h*.76-31)+'px,0)';sparkles.style.transform='translate3d('+(x-41)+'px,'+(y-s.h*.78-8)+'px,0)';
 if(!bubble.hidden)placeBubble()
}
let lastFlightFrame=0,steerAngle=0;
function flightStep(dx,dy,dist,step){
 const ux=dx/dist,uy=dy/dist,base={x:docFlight.x+ux*step,y:docFlight.y+uy*step};
 const v=vp(),p={x:docFlight.x-scrollX,y:docFlight.y-scrollY};
 if(dist<80||!motion()||p.y<v.top-35||p.y>v.top+v.h+70){steerAngle=0;return base}
 const b=protectedWords(),s=size(),c=cloudSize();
 const coverage=q=>{
  const x=q.x-scrollX,y=q.y-scrollY,head=rect(x-s.w*.28,y-s.h*.79,s.w*.56,s.h*.79),cloudR=rect(x-c.w/2,y-7,c.w,c.h);
  return b.reduce((n,o)=>n+intersect(head,o)+intersect(cloudR,o)*.55,0)
 };
 if(coverage(base)===0){steerAngle*=.5;return base}
 // A small, progress-preserving bend around real lettering is preferable
 // to masking. Never stop the flight or move the origin to another spot.
 let best=base,score=coverage(base),bestAngle=0;
 for(const a of [-.45,.45,-.65,.65]){const cos=Math.cos(a),sin=Math.sin(a),q={x:docFlight.x+(ux*cos-uy*sin)*step,y:docFlight.y+(uy*cos+ux*sin)*step};
  if(q.x-scrollX<v.left+c.w/2+5||q.x-scrollX>v.left+v.w-c.w/2-5)continue;
  if(Math.hypot(docDestination.x-q.x,docDestination.y-q.y)>=dist-step*.70)continue;
  const cost=coverage(q)+Math.abs(a)*8+Math.abs(a-steerAngle)*3;if(cost<score){score=cost;best=q;bestAngle=a}
 }
 steerAngle=bestAngle;return best
}
function loop(t=now()){
 const dt=lastFlightFrame?Math.min(32,Math.max(5,t-lastFlightFrame)):16.7;lastFlightFrame=t;
 raf=0;if(region==='upper'&&headerOnly()){finishRegion('prelude',false);return}
 if(!docFlight||!docDestination)return;
 // Destination may move to another actual section if the reader flicks
 // their finger. Never reset the origin or teleport. Pursue the new
 // destination at a bounded, continuous speed in document coordinates.
 if(dockTarget){const goal=homeDocumentPoint(dockTarget);if(goal)docDestination=goal}
 if(portalApproach){
  if(!portalVisible(portfolioPortal)){finishRegion('hidden',false);return}
  const p=pipePoint(portfolioPortal);docDestination={x:p.x-47+scrollX,y:p.y-2+scrollY};
 }
 const dx=docDestination.x-docFlight.x,dy=docDestination.y-docFlight.y,dist=Math.hypot(dx,dy);
 const speed=clamp(320+dist*.95,380,1100),step=motion()?Math.min(dist,speed*dt/1000,28):dist;
 if(dist>0){docFlight=flightStep(dx,dy,dist,step)}
 if(dist-step<=2){
  docFlight={x:docDestination.x,y:docDestination.y};render();
  if(portalApproach){portalApproach=null;rocketAnimation(portfolioPortal,false,'hidden');return}
  if(dockTarget){const target=dockTarget,p=homePoint(target);if(p){landHome(target,p,true);return}dockTarget=null;docDestination=null;reconcile(false);return}
  return
 }
 render();raf=requestAnimationFrame(loop)
}
function move(to,instant=false){
 if(!to){render();return}
 if(!docFlight)beginDocumentFlight();
 docDestination={x:to.x+scrollX,y:to.y+scrollY};dest=to;
 if(!raf){lastFlightFrame=0;raf=requestAnimationFrame(loop)}
}
function setMode(m){
 const documentMode=['travel','local','boarding','entrance'].includes(m);
 if(documentMode)beginDocumentFlight();else endDocumentFlight();
 if(m!=='home')unanchor();if(m!=='boarding')cancelBoarding();mode=m;
 if(m!=='dance')host.classList.remove('dance-offscreen');
 if(!documentMode){host.classList.remove('flight-occluded');bubble.classList.remove('travel-occluded')}
 host.dataset.mode=m;host.dataset.section=active?.id||'hero';host.classList.toggle('lv-tour-night',document.documentElement.dataset.lvNight==='true');if(m==='travel')draw('jump');else draw('idle');
 if(documentMode)render();
}
function landHome(o,p,animate=false){
 if(!o||!p||region!=='upper'||headerOnly())return;
 const fresh=landedId!==o.id,wasTravel=flying(),wasHome=mode==='home';
 if(raf)cancelAnimationFrame(raf);raf=0;dest=null;dockTarget=null;routeStall=0;lastDockDistance=Infinity;
 active=o;theme(o);outfit=o.id;if(departedHomeId&&departedHomeId!==o.id)departedHomeId='';landedId=o.id;if(fresh||!wasHome)landedAt=now();
 homes.forEach(h=>h.dock.classList.toggle('occupied',h===o));
 setMode('home');anchor(o);pos={x:p.x,y:p.y};render();
 if(animate&&wasTravel&&motion()){puff.style.transform='translate3d('+(p.x-15)+'px,'+(p.y-10)+'px,0)';puff.classList.remove('pop');void puff.offsetWidth;puff.classList.add('pop');actor.classList.add('arrival-hop');setTimeout(()=>actor.classList.remove('arrival-hop'),350)}
 if(homeId!==o.id||!homeId){homeId=o.id;speak(copyById[o.id]);}
 else if(host.dataset.bubble==='travel')closeBubble()
}
function park(o,announce=true){
 if(!o||departed||pipeJump)return;if(o.id==='music'){placeDance(announce);return}
 const p=homePoint(o);if(p){if(!pos.x||mode==='boot'){landHome(o,p,false)}else if(mode==='home'&&landedId===o.id){pos=p;render()}else beginTravel(o,o);return}
 const prior=homeId;active=o;theme(o);outfit=o.id;homeId=o.id;
 homes.forEach(h=>h.dock.classList.remove('occupied'));setMode('local');move(anticipatoryPoint()||pos);render();
 if(announce&&prior!==o.id)speak(copyById[o.id]);else if(host.dataset.bubble==='travel')closeBubble()
}
function hopOntoCloud(o,target=null){
 if(boarding||!o||departed)return;
 departedHomeId=o.id;departedDirection=dir;
 const startPoint=homeDocumentPoint(o);if(!startPoint){beginTravel(sectionAt(),target);return}
 const v=vp(),c=cloudSize(),sx=startPoint.x-scrollX>v.left+v.w*.5?-1:1;
 const cloudDoc={x:clamp(startPoint.x+sx*34,scrollX+c.w/2+8,scrollX+v.w-c.w/2-8),y:startPoint.y+4};
 if(raf)cancelAnimationFrame(raf);raf=0;dest=null;dockTarget=null;closeBubble();
 homes.forEach(h=>h.dock.classList.remove('occupied'));
 setMode('boarding');docFlight={x:startPoint.x,y:startPoint.y};departedHomeId=o.id;departedDirection=dir;
 const token=++boardingEpoch,start=now(),duration=motion()?380:15;
 boarding={cloudDoc};
 function jump(t){
  if(!boarding||token!==boardingEpoch)return;
  if(headerOnly()||regionAt()!=='upper'){cancelBoarding();reconcile(true);return}
  const k=clamp((t-start)/duration,0,1),u=k*k*(3-2*k),arc=Math.sin(Math.PI*k);
  docFlight={x:startPoint.x+(cloudDoc.x-startPoint.x)*u,y:startPoint.y+(cloudDoc.y-startPoint.y)*u-arc*20};
  draw(k<.12?'idle':'jump');render();
  if(k<1){requestAnimationFrame(jump);return}
  docFlight={...cloudDoc};cancelBoarding();beginTravel(sectionAt(),target)
 }
 requestAnimationFrame(jump)
}
function anticipatoryPoint(){
 const sequence=homes.filter(o=>!['music','hero'].includes(o.id)),i=sequence.findIndex(o=>o.id===landedId),future=i<0?null:sequence[i+(dir>=0?1:-1)],v=vp(),c=cloudSize(),z=size();
 if(!future)return pos;
 const r=geometry(future.platform);
 // He rides toward the side where the next scene is approaching, rather
 // than freezing at the last safe pixel along the outgoing decoration.
 return{x:clamp(r.left+r.width/2,v.left+c.w/2+10,v.left+v.w-c.w/2-10),y:clamp(r.top+4,v.top+z.h*.8+24,v.top+v.h-c.h-20)}
}
function beginTravel(next,target=null){
 if(departed||pipeJump)return;
 if(mode!=='travel'){homes.forEach(h=>h.dock.classList.remove('occupied'));setMode('travel');speak(dir>0?travel[travelIndex++%travel.length]:back[backIndex++%back.length],'travel')}
 if(target){
  dockTarget=target;active=target;host.dataset.section=target.id;theme(active);
  const goal=homeDocumentPoint(target);if(goal){docDestination=goal;if(!raf){lastFlightFrame=0;raf=requestAnimationFrame(loop)}}
 }else{
  dockTarget=null;active=next||active;theme(active);move(anticipatoryPoint())
 }
 if(!raf)render()
}
let pendingDockTimer=0,lastReaderScroll=0;
function followVisibleHome(scrollingNow){
 if(boarding)return;
 const all=homes.filter(o=>o.id!=='music'&&o.id!=='hero'),idx=all.findIndex(o=>o.id===landedId);
 if(dir!==departedDirection)departedHomeId='';
 if(dir>0&&instagramMenuPassed())instagramPassed=true;
 const choices=all.map((o,i)=>({o,i,p:homePoint(o)})).filter(x=>x.p&&x.o.id!==departedHomeId);
 const held=choices.find(x=>x.o.id===landedId);
 const directional=choices.filter(x=>idx<0||(dir>=0?x.i>idx:x.i<idx)).sort((a,b)=>dir>=0?a.i-b.i:b.i-a.i);
 const onWay=dockTarget&&choices.find(x=>x.o===dockTarget);
 const next=directional[0]||(!held?choices.sort((a,b)=>Math.hypot(a.p.x-pos.x,a.p.y-pos.y)-Math.hypot(b.p.x-pos.x,b.p.y-pos.y))[0]:null);
 // Don't leave a visible home just because a few more pixels scrolled.
 // Once the next scene has room to be seen, allow a real pause and departure.
 if(held&&mode==='home'){
  if(held.o.id==='socials'&&dir>0&&instagramPassed&&!instagramDeparted&&now()-landedAt>300){instagramDeparted=true;hopOntoCloud(held.o,next?.o||null);return}
  // Leave every scene with a deliberate hop before its perch disappears.
  // This also works in dense sections (especially Snapchat) where the
  // following landing might not yet be inside the viewport.
  const v=vp(),z=size(),heading=geometry(held.o.section.querySelector('.copy h2')),menu=menuRect();
  const approachingEdge=dir>0?held.p.y<v.top+Math.max(160,z.h*2.25):held.p.y>v.top+v.h-120;
  const menuReached=dir>0&&heading&&menu&&menu.bottom>v.top&&heading.top<=menu.bottom+12;
  if(held.o.id!=='socials'&&scrollingNow&&(approachingEdge||menuReached)&&now()-landedAt>350){hopOntoCloud(held.o,next?.o||null);return}
  const far=next&&Math.hypot(next.p.x-held.p.x,next.p.y-held.p.y)>=(vp().w<500?105:150);
  if(!next||!far){clearTimeout(pendingDockTimer);pos=held.p;render();return}
  const age=now()-landedAt,recent=scrollingNow||now()-lastReaderScroll<950;
  if(recent&&age<650){clearTimeout(pendingDockTimer);const id=held.o.id,direction=dir;pendingDockTimer=setTimeout(()=>{if(mode==='home'&&landedId===id&&dir===direction)followVisibleHome(true)},650-age+15);pos=held.p;render();return}
  if(!recent){pos=held.p;render();return}
  clearTimeout(pendingDockTimer);hopOntoCloud(held.o,next.o);return
 }
 if(onWay&&dir===departedDirection){beginTravel(sectionAt(),onWay.o);return}
 if(next){beginTravel(sectionAt(),next.o);return}
 if(held){beginTravel(sectionAt(),held.o);return}
 if(scrollingNow||departedHomeId||docFlight)beginTravel(sectionAt());else if(!dockTarget)park(sectionAt(),true)
}
// Match each portal to the currently visible SVG's original divider curve.
function curveSampler(portal){
 if(!portal)return null;const {edge,samples}=portal;
 const svg=[...edge.querySelectorAll('svg')].find(e=>e.getBoundingClientRect().width>4&&getComputedStyle(e).display!=='none');
 const path=portal.id==='music'?svg?.querySelector('path:last-of-type'):svg?.querySelector('.edge-trace');
 if(!path?.getScreenCTM||!path.getTotalLength)return null;
 const m=path.getScreenCTM();if(!m)return null;const d=path.getAttribute('d');let sample=samples.get(path);
 if(!sample||sample.d!==d){const len=path.getTotalLength(),points=[];for(let i=0;i<=640;i++){const p=path.getPointAtLength(len*i/640);if(portal.id!=='music'||p.y>8)points.push(p)}sample={d,points};samples.set(path,sample)}
 return x=>{let bestDist=Infinity,best=NaN;for(const pt of sample.points){const xx=m.a*pt.x+m.c*pt.y+m.e,yy=m.b*pt.x+m.d*pt.y+m.f,ds=Math.abs(xx-x);if(ds<bestDist-.25){bestDist=ds;best=yy}else if(ds<bestDist+.65)best=Math.max(best,yy)}return best}
}
function fitPipe(portal){
 if(!portal)return;const {edge,pipe}=portal,waveY=curveSampler(portal);if(!waveY)return;
 const r=pipe.getBoundingClientRect(),er=edge.getBoundingClientRect();
 const left=waveY(r.left+2),right=waveY(r.right-2),mid=waveY(r.left+r.width/2);if(![left,right,mid].every(Number.isFinite))return;
 if(portal.id==='portfolio'){pipe.style.top=(mid-er.top-r.height+4)+'px';pipe.style.clipPath='none';return}
 const top=mid-46,height=68;pipe.style.top=(top-er.top)+'px';pipe.style.height=height+'px';
 const a=clamp(left-top+1,0,height),b=clamp(right-top+1,0,height);pipe.style.clipPath='polygon(0 0,100% 0,100% '+b+'px,0 '+a+'px)'
}
function placeDance(announce=false){
 const v=vp(),f=curveSampler(musicPortal),edge=musicPortal?.edge.getBoundingClientRect();
 if(!f||!edge)return;
 active=homes.find(o=>o.id==='music');theme(active);outfit='portfolio';homeId='music';setMode('dance');
 const pipeX=pipePoint(musicPortal)?.x||v.w*.8;
 const wanted=clamp(pipeX-100,v.left+52,v.left+v.w-52),candidates=[wanted,wanted-70,wanted+60,v.left+v.w*.47,v.left+v.w*.31].map(x=>({x:clamp(x,v.left+47,v.left+v.w-47),y:f(x)}));
 const blocks=obstacles(true),z=size(),candidate=candidates.find(p=>Number.isFinite(p.y)&&p.y>v.top+z.h+20&&p.y<v.top+v.h-10&&!blocks.some(r=>intersect(rect(p.x-26,p.y-z.h-20,52,z.h+22),r)>0));
 if(!candidate){host.classList.add('dance-offscreen');closeBubble();return}
 host.classList.remove('dance-offscreen');if(raf)cancelAnimationFrame(raf);raf=0;dest=null;pos=candidate;render();
 if(announce||!musicWelcomed){musicWelcomed=true;speak('I’m back to slay!')}draw('dance1')
}
function fitPipes(){fitPipe(portfolioPortal);fitPipe(musicPortal)}
function fitVisiblePipes(){const v=vp();for(const portal of [portfolioPortal,musicPortal]){const r=portal?.edge.getBoundingClientRect();if(r&&r.bottom>v.top-180&&r.top<v.top+v.h+180)fitPipe(portal)}}
function pipePoint(portal){if(!portal)return null;const r=portal.pipe.getBoundingClientRect();return{x:r.left+r.width/2,y:portal.id==='portfolio'?r.bottom-4:r.top+7}}
function portalVisible(portal){const p=pipePoint(portal),v=vp();return !!(p&&p.y>v.top+28&&p.y<v.top+v.h-28)}
function headerOnly(){const v=vp(),first=homes.find(o=>o.id==='socials'),p=geometry(first?.platform),ig=geometry(first?.section);return !!(p&&ig&&(p.top>v.top+v.h-75||ig.top>v.top+v.h-80))}
function regionAt(){const v=vp(),line=v.top+v.h*.60;const p=geometry(portfolioPortal?.edge),m=geometry(musicPortal?.edge);if(p&&p.top>line){if(headerOnly())return'prelude';return'upper'}if(m&&m.top<=v.top+v.h*.78)return'music';return'hidden'}
function cancelEntrance(){if(!entryAnimating)return;entryAnimating=false;++entryEpoch;entryScale=1;host.classList.remove('entrance-visible');actor.style.opacity='';const ig=homes.find(o=>o.id==='socials'),art=ig?.dock.querySelector('canvas');if(art){homeArt('socials',art,false);delete art.dataset.door}}
function enterTownhouse(){
 if(headerOnly())return;const ig=homes.find(o=>o.id==='socials'),p=homePoint(ig);if(!ig||!p){region='upper';departed=false;followVisibleHome(true);return}
 cancelEntrance();if(raf)cancelAnimationFrame(raf);raf=0;dest=null;dockTarget=null;region='upper';departed=false;entryAnimating=true;const token=++entryEpoch,art=ig.dock.querySelector('canvas');
 active=ig;theme(ig);outfit='socials';homeId='';closeBubble();setMode('entrance');if(art){homeArt('socials',art,false);delete art.dataset.door}actor.style.opacity='0';
 const start=now(),ms=motion()?1550:20;
 function walk(t){if(!entryAnimating||token!==entryEpoch)return;if(headerOnly()){cancelEntrance();finishRegion('prelude',false);return}const q=homeDocumentPoint(ig);if(!q){cancelEntrance();followVisibleHome(true);return}
  const k=clamp((t-start)/ms,0,1),u=clamp((k-.24)/.55,0,1),r=art.getBoundingClientRect(),doorX=r.left+scrollX+r.width*39/132;
  const swing=k<.24?k/.24:k<.72?1:Math.max(0,1-(k-.72)/.22);
  const frameDoor=Math.round(swing*12)/12;if(art.dataset.door!==String(frameDoor)){art.dataset.door=String(frameDoor);homeArt('socials',art,frameDoor)}
  entryScale=.42+.58*u;actor.style.opacity=String(clamp((k-.24)*9,0,1));host.classList.toggle('entrance-visible',k>.28);docFlight={x:doorX+(q.x-doorX)*u,y:q.y-Math.abs(Math.sin(u*Math.PI*5))*3};draw(u<1?'walk'+(Math.floor(u*8)%2+1):'idle');render();
  if(k<1){requestAnimationFrame(walk);return}cancelEntrance();const visible=homePoint(ig);if(!visible){landedId=ig.id;departedHomeId=ig.id;departedDirection=dir;setMode('travel');followVisibleHome(true);return}landHome(ig,visible,true);if(instagramPassed&&dir>0)setTimeout(()=>{if(mode==='home'&&active===ig&&!instagramDeparted&&dir>0){instagramDeparted=true;hopOntoCloud(ig,null)}},350)
 }
 requestAnimationFrame(walk)
}
function finishRegion(to,announce=true){
 cancelEntrance();region=to;resetRocket(to);dockTarget=null;if(to!=='upper')landedId='';if(to!=='music')musicWelcomed=false;departed=to==='hidden'||to==='prelude';if(to==='prelude'){homeId='';instagramPassed=false;instagramDeparted=false;departedHomeId=''}actor.style.clipPath='none';
 if(departed){host.classList.remove('dance-offscreen');setMode('gone');closeBubble();homes.forEach(h=>h.dock.classList.remove('occupied'));if(raf)cancelAnimationFrame(raf);raf=0;dest=null;return}
 if(to==='music'){placeDance(true);return}
 host.classList.remove('dance-offscreen');const next=sectionAt()||homes.find(o=>o.id==='portfolio');
 active=next||active;setMode('local');park(active,announce);
}
function exitAnimation(portal,reverse=false,to='hidden'){
 if(portal?.id==='portfolio'){rocketAnimation(portal,reverse,to);return}
 if(!portal||pipeJump)return;dockTarget=null;
 const p=pipePoint(portal);if(!p||!portalVisible(portal)){finishRegion(to,to!=='music');return}
 host.classList.remove('dance-offscreen');const token=++exitEpoch,scene=homes.find(o=>o.id===portal.id)||active;
 active=scene;theme(scene);outfit='portfolio';closeBubble();setMode(reverse?'emerge':'farewell');
 pipeJump={reverse,token,to,portal,direction:dir};departed=false;actor.style.clipPath='none';
 if(!reverse){const near={x:p.x-38,y:p.y-6};pos=near;render();draw('wave');speak('Toodles!','farewell')}
 let start=now(),origin={...pos};const ms=motion()?(reverse?900:1700):20;
 function f(t){
  if(!pipeJump||token!==exitEpoch)return;const pp=pipePoint(portal)||p,k=clamp((t-start)/ms,0,1);let y;
  if(reverse){y=pp.y+65*(1-k)-Math.sin(Math.PI*k)*27;pos={x:pp.x,y};actor.style.clipPath='inset(0 0 '+clamp((y-pp.y)/size().h*100,0,100)+'% 0)';draw('jump')}
  else{const a=clamp(k/.40,0,1);pos={x:origin.x+(pp.x-origin.x)*a,y:origin.y+(pp.y-origin.y)*a};if(k>.61){const u=(k-.61)/.39;pos.y=pp.y+66*u-Math.sin(Math.PI*u)*32;draw('jump')}actor.style.clipPath='inset(0 0 '+clamp((pos.y-pp.y)/size().h*100,0,100)+'% 0)'}
  render();if(k<1){requestAnimationFrame(f);return}pipeJump=null;finishRegion(to,false)
 }
 if(raf)cancelAnimationFrame(raf);raf=0;dest=null;requestAnimationFrame(f)
}
function reconcile(scrollMotion){
 const wanted=regionAt();
 if(boarding){if(wanted==='upper')return;cancelBoarding()}
 if(entryAnimating){if(wanted==='upper'){if(dir>0&&instagramMenuPassed())instagramPassed=true;return;}cancelEntrance();finishRegion(wanted,false);return}
 if(wanted==='prelude'&&region!=='prelude'){if(pipeJump){++exitEpoch;pipeJump=null}finishRegion('prelude',false);return}
 if(region==='prelude'){if(wanted==='prelude')return;if(wanted==='upper'){enterTownhouse();return}finishRegion(wanted,false);return}
 if(pipeJump){
  if(wanted!==pipeJump.to&&dir!==pipeJump.direction){++exitEpoch;pipeJump=null;finishRegion(wanted,false);return}
  if(pipeJump.portal?.id==='portfolio'){if(wanted==='music'||wanted==='prelude'){++exitEpoch;pipeJump=null;finishRegion(wanted,wanted==='music')}}else if(!portalVisible(pipeJump.portal)){const to=wanted;++exitEpoch;pipeJump=null;finishRegion(to,to!=='music')}
  return
 }
 if(wanted!==region){
  if(wanted==='hidden'){
   if(region==='upper'&&portalVisible(portfolioPortal)){
    if(portalApproach)return;const pp=pipePoint(portfolioPortal);const target={x:pp.x-47+scrollX,y:pp.y-2+scrollY};
    beginDocumentFlight();
    if(Math.hypot(docFlight.x-target.x,docFlight.y-target.y)>12){if(mode!=='travel')setMode('travel');dockTarget=null;portalApproach=true;docDestination=target;if(!raf){lastFlightFrame=0;raf=requestAnimationFrame(loop)}return}
   }
   exitAnimation(region==='upper'?portfolioPortal:musicPortal,false,'hidden');return
  }
  exitAnimation(wanted==='music'?musicPortal:portfolioPortal,true,wanted);return
 }
 if(portalApproach){portalApproach=null;docDestination=null}
 if(region==='hidden')return;
 if(region==='music'){placeDance(false);return}
 followVisibleHome(scrollMotion)
}
let pipeFitAt=0;
function onScroll(){
 const y=scrollY,delta=y-lastY;if(Math.abs(delta)<1)return;lastY=y;dir=Math.sign(delta);scrolling=true;lastReaderScroll=now();
 if(now()-pipeFitAt>150){pipeFitAt=now();fitVisiblePipes()}
 if(headerOnly()){host.classList.add('lv-tour-header-guard');if(region!=='prelude'&&!pipeJump)finishRegion('prelude',false)}else host.classList.remove('lv-tour-header-guard');
 clearTimeout(scrollTimer);reconcile(true);scrollTimer=setTimeout(()=>{scrolling=false;invalidateGeometry();reconcile(false)},150)
}
addEventListener('scroll',()=>{if(!onScroll.queued){onScroll.queued=true;requestAnimationFrame(()=>{onScroll.queued=false;onScroll()})}},{passive:true});
function resizeTour(){invalidateGeometry();fitPipes();if(!departed&&!scrolling&&!pipeJump){if(region==='music')placeDance(false);else followVisibleHome(false)}}
addEventListener('resize',resizeTour,{passive:true});visualViewport?.addEventListener('resize',resizeTour,{passive:true});
const geometryObserver=new ResizeObserver(()=>invalidateGeometry());geometryObserver.observe(document.body);for(const o of homes)geometryObserver.observe(o.section);
document.addEventListener('click',e=>{if(!e.target.closest('.lv-tour-hit'))requestAnimationFrame(invalidateGeometry)},{capture:true,passive:true});
hit.addEventListener('click',e=>{e.stopPropagation();if(departed||dragging||host.classList.contains('rocket-boarded'))return;const t=now();tapTimes=tapTimes.filter(x=>t-x<4500);tapTimes.push(t);let msg;if(tapTimes.length>=4){msg=tapTimes.length>=9?'QUIT POKING MY PIXELS! I’m telling Skylar.':tapTimes.length>=6?'Baby, I’m WORKING.':'Easy, handsome! I’m ticklish.';actor.classList.add('sassy');setTimeout(()=>actor.classList.remove('sassy'),900)}else{const id=active?.id||'hero',n=talkCount.get(id)||0;talkCount.set(id,n+1);const lines=extra[id]||extra.hero;msg=lines[n%lines.length]||copyById[id]}speak(msg,'tap')});
const dragTarget='.lv-real-postcard,.jr-page,.journal-book,.lv-vinyl,.lv-volume-knob,.lv-spotify-player,[draggable="true"],input,textarea,select';
document.addEventListener('pointerdown',e=>{if(e.target.closest?.(dragTarget)){dragging=true;host.classList.add('dragging');anchoredDock?.classList.add('lv-dock-dragging');closeBubble()}},{capture:true,passive:true});
for(const e of ['pointerup','pointercancel','dragend'])document.addEventListener(e,()=>{if(dragging){dragging=false;host.classList.remove('dragging');document.querySelectorAll('.lv-dock-dragging').forEach(d=>d.classList.remove('lv-dock-dragging'));invalidateGeometry();if(!scrolling&&!pipeJump&&!departed)reconcile(false)}},{capture:true,passive:true});
let beat=0;setInterval(()=>{if(!motion()||departed||scrolling||pipeJump||dragging||boarding||entryAnimating)return;const id=active?.id||'hero';if(id==='music'&&mode==='dance'){draw('dance'+(++beat%2+1));actor.classList.toggle('dance-right',beat%2===0)}else if(++beat%18===0){actor.classList.add('idle-wiggle');draw(beat%36?'wave':'idle');setTimeout(()=>{actor.classList.remove('idle-wiggle');draw('idle')},650)}},260);
atlas.addEventListener('load',()=>{lastPose='';draw(mode==='travel'?'jump':'idle')});
for(const portal of [portfolioPortal,musicPortal])if(portal)new ResizeObserver(()=>fitPipe(portal)).observe(portal.edge);
new MutationObserver(()=>{host.classList.toggle('lv-tour-night',document.documentElement.dataset.lvNight==='true');themedScene=null;theme(active);paintTravelCloud()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-lv-night']});
if(window.LV_PREVIEW)window.LVTourMetrics=()=>({geoReads,obstacleScans,foregroundWordRegions:flightBlocks.length,bubbleProtectionRegions:blocks.length});
function start(){fitPipes();region=regionAt();resetRocket(region);active=sectionAt();host.classList.add('ready');if(region==='hidden'||region==='prelude'){departed=true;setMode('gone');return}if(region==='music'){departed=false;placeDance(true);return}if(region==='upper'&&homePoint(homes.find(o=>o.id==='socials'))){enterTownhouse();return}if(active){park(active,true);render()}}
if(document.readyState==='complete')start();else addEventListener('load',start,{once:true});setTimeout(()=>{if(!host.classList.contains('ready'))start()},1800);
})();
