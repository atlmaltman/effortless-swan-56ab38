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
