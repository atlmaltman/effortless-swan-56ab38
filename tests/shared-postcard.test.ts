import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { memoryShareHtml } from '../lib/memory-share.mjs';

const row={id:'sent-a',imageKey:'01234567-2345-6789-1011',imageWidth:900,imageHeight:570,location:'Atlanta',caption:'Note </script><script>nope</script>'};
const memory={id:row.id,src:'/api/site-content/memory-image/sent-a?v=01234567',width:900,height:570,location:row.location,caption:row.caption,stamp:'christmas',greeting:'Greetings from',localPostmark:true,memoryDate:'2026-12-23'};
test('previously sent share URL renders one postcard with preserved OG metadata and safe public data',()=>{
  for(const design of ['classic','scalloped','airmail']){
    const html=memoryShareHtml(row,{...memory,design});
    assert.match(html,/rel="canonical" href="https:\/\/effortless-swan-56ab38\.netlify\.app\/memory\/sent-a"/);
    assert.match(html,/property="og:image" content="https:\/\/effortless-swan-56ab38\.netlify\.app\/api\/site-content\/memory-image\/sent-a\?v=01234567"/);
    assert.doesNotMatch(html,/location\.replace|<script>nope/);
    assert.match(html,/href="\/#memories"/);
    const json=html.match(/<script id="lv-shared-memory" type="application\/json">(.*?)<\/script>/s)?.[1];
    assert.deepEqual(JSON.parse(json!),{...memory,design});
  }
});

class FakeElement {
  tagName:string; className=''; textContent=''; innerHTML=''; hidden=false; children:FakeElement[]=[]; parent:FakeElement|null=null;
  dataset:Record<string,string>={}; style={setProperty:()=>{}};attrs:Record<string,string>={};
  listeners:Record<string,Function[]>={}; classes=new Set<string>();
  constructor(tag='div'){this.tagName=tag;}
  classList={add:(...x:string[])=>x.forEach(c=>this.classes.add(c)),remove:(...x:string[])=>x.forEach(c=>this.classes.delete(c)),contains:(x:string)=>this.classes.has(x),toggle:(x:string,on:boolean)=>on?this.classes.add(x):this.classes.delete(x)};
  append(...nodes:FakeElement[]){for(const n of nodes){if(n.parent)n.parent.children=n.parent.children.filter(c=>c!==n);n.parent=this;this.children.push(n);}}
  replaceChildren(...nodes:FakeElement[]){this.children=[];this.append(...nodes);}
  setAttribute(k:string,v:string){this.attrs[k]=v;}
  addEventListener(name:string,f:Function){(this.listeners[name] ||= []).push(f);}
  querySelectorAll(selector:string):FakeElement[]{return this.children.flatMap(c=>[...(c.className.split(' ').includes(selector.substring(1))?[c]:[]),...c.querySelectorAll(selector)]);}
  querySelector(selector:string){return this.querySelectorAll(selector)[0]||null;}
  focus(){}
}
test('the actual shared-page script turns each entire card, shows only the correct face, and flips both ways',async()=>{
  for(const design of ['classic','scalloped','airmail']){
    const box=new FakeElement(); const root=new FakeElement(); const data=new FakeElement();
    data.textContent=JSON.stringify({...memory,design});
    let phase=0;
    let finish:()=>void=()=>{};
    const calls:any[]=[];
    const doc={
      documentElement:root,hidden:false,activeElement:null,
      getElementById:(id:string)=>id==='lv-postcards'?box:id==='lv-shared-memory'?data:null,
      createElement:(tag:string)=>new FakeElement(tag),addEventListener:()=>{},
    };
    const fakeWindow={};
    vm.runInNewContext(fs.readFileSync('public/lv-experience.js','utf8'),{
      window:fakeWindow,document:doc,matchMedia:()=>({matches:false,addEventListener(){}}),
      addEventListener(){},URLSearchParams,location:{search:''},setTimeout,clearTimeout,console,Math,
      getComputedStyle:()=>({getPropertyValue:()=>'1deg'})
    });
    const card=box.children[0];
    assert.equal(card.dataset.design,design);assert.equal(box.children.length,1);
    const front=card.querySelector('.lv-pc-front')!,back=card.querySelector('.lv-pc-back')!;
    const photo=front.querySelector(' .lv-postcard-photo'.trim())!;
    assert.equal(photo.children[0].tagName,'img');
    assert.equal(front.hidden,false);assert.equal(back.hidden,true);
    assert.equal(back.querySelector('.lv-pc-message')!.children[0].textContent,row.caption);
    assert.equal(back.querySelector('.lv-pc-stamp')!.attrs['aria-label'],'19-cent Christmas stamp: Elmo and Skylar under the tree with wrapped gifts');
    card.animate=(frames:any,opts:any)=>{phase++;calls.push(frames);return {finished:new Promise<void>(r=>{finish=r}),cancel(){}}};
    const flip=card.listeners.click[0];
    const pend=flip();
    assert.equal(phase,1);assert.match(calls[0][1].transform,/rotateY\(-?90deg\)/);assert.equal(front.hidden,false);assert.equal(back.hidden,true);
    finish();await new Promise(r=>setImmediate(r));
    assert.equal(phase,2);assert.equal(front.hidden,true);assert.equal(back.hidden,false);
    assert.match(calls[1][0].transform,/rotateY\(-?90deg\)/);
    assert.equal(Math.sign(parseInt(calls[0][1].transform.match(/rotateY\((-?\d+)/)[1])),-Math.sign(parseInt(calls[1][0].transform.match(/rotateY\((-?\d+)/)[1])));
    finish();await pend;assert.equal(card.classes.has('lv-whole-card-turning'),false);
    const reverse=flip();finish();await new Promise(r=>setImmediate(r));
    assert.equal(front.hidden,false);assert.equal(back.hidden,true);
    finish();await reverse;assert.equal(phase,4);
  }
});
