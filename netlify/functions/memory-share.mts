import type { Config, Context } from '@netlify/functions';
import { getStore } from '@netlify/blobs';
import { asc, eq } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { memories, siteSettings } from '../../db/schema.js';
import { DESIGN_PREFIX, publicMemory } from '../../lib/public-memory.js';
import { isVideoType } from '../../lib/content.js';
import { memoryShareHtml, validMemoryId } from '../../lib/memory-share.mjs';

const FALLBACK='https://gray-lyn-37.tiiny.site/lukeverse-share.jpg';
const readHeaders={'Content-Type':'text/html; charset=utf-8','X-Content-Type-Options':'nosniff','Cache-Control':'public, max-age=60'};
const empty=(status:number,head:boolean)=>new Response(head?null:'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex"><title>Postcard unavailable</title><p>This postcard isn’t available. <a href="/#memories">See the other postcards</a>.</p></html>',{status,headers:{...readHeaders,'Cache-Control':'no-store'}});
const fallback=()=>new Response(null,{status:302,headers:{Location:FALLBACK,'Cache-Control':'no-store'}});
export default async function(req:Request,context:Context){
  const head=req.method==='HEAD';
  if(!head&&req.method!=='GET')return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
  const cover=new URL(req.url).pathname==='/memory-share-cover';
  const id=context.params?.id??'';
  if(!cover&&!validMemoryId(id))return empty(404,head);
  try{
    if(cover){
      const [first]=await db.select().from(memories).orderBy(asc(memories.sortOrder),asc(memories.createdAt)).limit(1);
      if(!first||(!['image/jpeg','image/png','image/webp'].includes(first.imageType)&&!isVideoType(first.imageType)))return fallback();
      const bytes=await getStore('memories').get(first.imageKey,{type:'arrayBuffer'});
      if(!bytes)return fallback();
      return new Response(head?null:bytes,{headers:{'Content-Type':isVideoType(first.imageType)?'image/jpeg':first.imageType,'Cache-Control':'public, max-age=60','X-Content-Type-Options':'nosniff'}});
    }
    const [m]=await db.select().from(memories).where(eq(memories.id,id)).limit(1);
    if(!m)return empty(404,head);
    if(head)return new Response(null,{headers:readHeaders});
    const [setting]=await db.select().from(siteSettings).where(eq(siteSettings.key,DESIGN_PREFIX+id)).limit(1);
    return new Response(memoryShareHtml(m,publicMemory(m,setting?.value)),{headers:readHeaders});
  }catch{return cover?fallback():empty(503,head)}
}
export const config:Config={path:['/memory/:id','/memory-share-cover']};
