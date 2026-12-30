import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import journal from '../netlify/functions/journal.mjs';
const require=createRequire(import.meta.url);
const root=new URL('../',import.meta.url);
test('journal build supports mixed media and private prepared imports',()=>{
 let html=fs.readFileSync(new URL('public/index.html',root),'utf8');
 for(const name of ['howdy-greeting-build','journal-cover-style-build','journal-recipe-blocks-build','journal-media-build'])html=require('../scripts/'+name+'.cjs')(html);
 assert.match(html,/Photo \/ video block/);
 assert.match(html,/allowVideo\?'image\/\*,video\/mp4/);
 assert.match(html,/gallery\(parent,b\.photos,b\.layout,p\)/);
 assert.match(html,/await hydratePreparedMedia\(data,json\)/);
 assert.match(html,/photo\.videoId=result\.videoId/);
 assert.match(html,/delete photo\.pendingVideo/);
 assert.match(html,/lbList=valid\.filter/);
});
test('published story puts video and still in same gallery; never allows arbitrary video URL',async()=>{
 const poster='data:image/jpeg;base64,aaaa';
 const valid='12345678-1234-4123-8123-123456789abc';
 const p={version:1,blocks:[{type:'photos',layout:'grid',photos:[{src:poster,alt:'Still'},{src:poster,alt:'Clip',videoId:valid},{src:poster,alt:'Unsafe',videoId:'https://example.com/test.mp4'}]}]};
 const original=globalThis.fetch;
 globalThis.fetch=async (url)=>String(url).includes(':runQuery')?new Response('[]'):new Response(JSON.stringify({fields:{published:{booleanValue:true},title:{stringValue:'Test'},body:{stringValue:'Story'},contentJson:{stringValue:JSON.stringify(p)}}}));
 try{
  const response=await journal(new Request('https://example.test/journal/story'),{params:{id:'story'}});
  assert.equal(response.status,200);
  const html=await response.text();
  assert.match(html,/jr-gallery jr-gallery-grid jr-story-gallery/);
  assert.match(html,/jr-photo-open.*?Still/);
  assert.match(html,/data-src="\/api\/site-content\/journal-video\/12345678-1234-4123-8123-123456789abc\/post\/story"/);
  assert.equal((html.match(/class="jr-memory-video"/g)||[]).length,1);
  assert.doesNotMatch(html,/https:\/\/example\.com\/test\.mp4/);
  assert.match(html,/lv-journal-media\.css/);
 }finally{globalThis.fetch=original}
});

test('Polaroids use intrinsic picture and poster sizing without forced 4:3 crops or visible player chrome',()=>{
 const css=fs.readFileSync(new URL('public/lv-journal-media.css',root),'utf8');
 assert.match(css,/figure img[^}]*height:auto[^}]*aspect-ratio:auto[^}]*object-fit:contain/);
 assert.match(css,/jr-video-has-ratio\{aspect-ratio:var\(--jr-video-ratio\)\}/);
 assert.doesNotMatch(css,/aspect-ratio:4\/3|aspect-ratio:1\/1|object-fit:cover/);
 assert.doesNotMatch(css,/jr-play-icon|jr-video-sound/);
 const server=fs.readFileSync(new URL('netlify/functions/journal.mjs',root),'utf8');
 assert.match(server,/class="jr-video-poster"/);
 assert.doesNotMatch(server,/class="jr-video-toggle"|class="jr-video-sound"/);
});

test('silent autoplay starts before intersection, rotates through the open story, fits dimensions and stops when the story closes',async()=>{
 const vm=await import('node:vm');
 function target(){
  const listeners=new Map<string,Function[]>();
  return {addEventListener(name:string,cb:Function){listeners.set(name,[...(listeners.get(name)||[]),cb])},
   emit(name:string){for(const cb of listeners.get(name)||[])cb({stopPropagation(){}})}};
 }
 function stage(width:number,height:number,rejectFirst=false){
  const attrs=new Set<string>();
  const v:any={...target(),paused:true,ended:false,readyState:2,videoWidth:width,videoHeight:height,loop:false,muted:false,playCalls:0,attrs,
   setAttribute(name:string){attrs.add(name)},removeAttribute(name:string){attrs.delete(name);if(name==='src')delete this.src},
   hasAttribute(name:string){return !!this[name]},dataset:{src:'test.mp4'},
   play(){this.playCalls++;if(rejectFirst&&this.playCalls===1)return Promise.reject(Object.assign(new Error('Initial autoplay delayed'),{name:'NotAllowedError'}));this.paused=false;this.ended=false;this.emit('play');this.emit('playing');return Promise.resolve()},
   pause(){this.paused=true;this.emit('pause')}};
  const classes=new Set<string>(),values=new Map<string,string>();
  return {isConnected:true,closed:false,closest(){return this.closed?{}:null},video:v,classes,values,querySelector:(selector:string)=>selector==='video'?v:null,append(){},
   classList:{add:(n:string)=>classes.add(n),remove:(n:string)=>classes.delete(n),toggle:(n:string,value:boolean)=>value?classes.add(n):classes.delete(n)},
   style:{setProperty:(k:string,val:string)=>values.set(k,val)}};
 }
 const portrait=stage(1080,1920,true),landscape=stage(1920,1080),closed=stage(400,400);closed.closed=true;
 let intersect:(entries:any[])=>void=()=>{};
 const d:any={...target(),hidden:false,body:{},querySelectorAll:()=>[portrait,landscape,closed],createElement:()=>({...target(),setAttribute(){}})};
 const w:any={...target(),IntersectionObserver:true};w.window=w;
 const context={document:d,window:w,matchMedia:()=>({matches:false,addEventListener(){}}),
  IntersectionObserver:class{constructor(cb:any){intersect=cb}observe(){}unobserve(){}},
  MutationObserver:class{observe(){}},URL,setTimeout,clearTimeout};
 vm.runInNewContext(fs.readFileSync(new URL('public/lv-journal-media.js',root),'utf8'),context);
 const flush=()=>new Promise<void>(resolve=>setImmediate(resolve));
 const vis=(s:any,on:boolean)=>({target:s,isIntersecting:on,intersectionRatio:on?1:0});
 // No IntersectionObserver notification has fired at all, yet the player attempted playback.
 await flush();
 assert.equal(portrait.video.paused,true);assert.equal(portrait.video.playCalls,1);
 assert.equal(closed.video.playCalls,0);
 assert.equal(landscape.video.playCalls,0);
 portrait.video.emit('canplay');await flush();
 assert.equal(portrait.video.playCalls,2);assert.equal(portrait.video.autoplay,true);
 for(const attr of ['autoplay','muted','playsinline','webkit-playsinline'])assert(portrait.video.attrs.has(attr));
 assert.equal(portrait.video.paused,false);assert.equal(landscape.video.paused,true);assert.equal(portrait.video.muted,true);
 assert.equal(portrait.values.get('--jr-video-ratio'),'1080 / 1920');
 assert.equal(landscape.values.get('--jr-video-ratio'),'1920 / 1080');
 assert.equal(portrait.video.loop,false);
 portrait.video.ended=true;portrait.video.paused=true;portrait.video.emit('ended');await flush();
 assert.equal(landscape.video.paused,false);assert.equal(portrait.video.paused,true);assert.equal(portrait.video.autoplay,false);assert.equal(landscape.video.muted,true);
 intersect([vis(landscape,true),vis(portrait,true)]);await flush();
 intersect([vis(portrait,false),vis(landscape,false)]);await flush();
 assert.equal(landscape.video.paused,false);assert.equal(landscape.video.loop,false);
 portrait.closed=true;d.emit('toggle');await flush();assert.equal(landscape.video.loop,true);
 landscape.closed=true;d.emit('toggle');await flush();assert.equal(landscape.video.paused,true);
 assert.equal(closed.video.playCalls,0);
 closed.closed=false;d.emit('toggle');await flush();
 assert.equal(closed.video.paused,false);assert.equal(closed.video.loop,true);
});
