const PROJECT = 'the-lukeverse';
const FALLBACK = 'https://gray-lyn-37.tiiny.site/lukeverse-share.jpg';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const validID = id => /^[A-Za-z0-9_-]{1,128}$/.test(id);
const validCover = s => typeof s === 'string' && s.length < 750000 && /^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(s);
const text = f => f?.stringValue ?? '';
const headers = {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
async function getPost(id){
  const endpoint = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/posts/${encodeURIComponent(id)}`;
  // Unauthenticated by design: Firestore rules must allow reads of published posts only.
  const res = await fetch(endpoint,{signal:AbortSignal.timeout(8000)});
  if ([403,404].includes(res.status)) return null;
  if (!res.ok) throw Error('Firestore unavailable');
  const f = (await res.json()).fields;
  if (f?.published?.booleanValue !== true) return null;
  return {title:text(f.title),body:text(f.body),excerpt:text(f.excerpt),category:text(f.category),date:text(f.date),cover:text(f.cover),coverAlt:text(f.coverAlt),updatedAt:f.updatedAt?.integerValue ?? f.updatedAt?.doubleValue ?? ''};
}
function message(status,title,body){return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)} | The Lukeverse Journal</title><body style="font:18px system-ui;background:#fff1db;color:#33203d;padding:32px"><h1>${esc(title)}</h1><p>${esc(body)}</p><a href="/#blog">Back to the Journal</a></body></html>`,{status,headers});}
function article(p,url,id){
  const cover = validCover(p.cover);
  const img = cover ? `${url.origin}/journal-cover/${encodeURIComponent(id)}${p.updatedAt?'?v='+encodeURIComponent(p.updatedAt):''}` : FALLBACK;
  const desc = (p.excerpt || p.body).replace(/\s+/g,' ').trim().slice(0,230) || 'A story from The Lukeverse Journal.';
  const title = p.title || 'The Lukeverse Journal';
  const canonical = `${url.origin}/journal/${encodeURIComponent(id)}`;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(p.date) ? new Date(p.date+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'}) : '';
  const alt = p.coverAlt || title;
  const paragraphs = p.body.split(/\n\s*\n/).filter(Boolean).map(x=>`<p>${esc(x)}</p>`).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#181527"><title>${esc(title)} | The Lukeverse Journal</title>
<meta name="description" content="${esc(desc)}"><link rel="canonical" href="${esc(canonical)}">
<meta property="og:type" content="article"><meta property="og:site_name" content="The Lukeverse Journal"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(canonical)}"><meta property="og:image" content="${esc(img)}"><meta property="og:image:secure_url" content="${esc(img)}"><meta property="og:image:alt" content="${esc(cover?alt:'The Lukeverse')}">
${cover?`<meta property="og:image:type" content="${esc(p.cover.slice(5,p.cover.indexOf(';')))}">`:''}<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${esc(img)}"><meta name="twitter:image:alt" content="${esc(cover?alt:'The Lukeverse')}">
<style>*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 90% 0,#ffd4dc,transparent 45%),#fff1db;color:#33203d;font:16px/1.65 Arial,sans-serif}header{background:#181527;color:#fff9ee;padding:20px max(20px,calc((100% - 840px)/2));display:flex;align-items:center;justify-content:space-between;gap:12px}header a{color:inherit;text-decoration:none;font-weight:900;font-size:13px;letter-spacing:.06em}header a:last-child{font-weight:400;letter-spacing:0}main{width:min(840px,100%);margin:0 auto;padding:40px 20px 64px}.brand{color:#88435e;text-transform:uppercase;letter-spacing:.13em;font-weight:800;font-size:12px}h1{font-size:clamp(38px,7vw,76px);line-height:.98;letter-spacing:-.065em;margin:12px 0 20px}.meta{display:flex;flex-wrap:wrap;gap:12px;align-items:center;color:#88435e;font-size:13px;font-weight:700}.category{border:1px solid #88435e66;border-radius:99px;padding:4px 10px}.cover{display:block;width:100%;max-height:620px;object-fit:contain;background:#fffaf1;border-radius:20px;margin:26px 0}.excerpt{font-size:20px;color:#6b4b66}.story{font-size:18px}.story p{white-space:pre-wrap;overflow-wrap:anywhere;margin:20px 0}.actions{display:flex;gap:10px;flex-wrap:wrap;margin:30px 0}.actions button,.actions a{font:700 14px Arial;border:1px solid #88435e;border-radius:99px;padding:12px 17px;min-height:44px;color:#88435e;background:transparent;text-decoration:none;cursor:pointer}.actions button:first-child{background:#88435e;color:#fffaf1}#notice{font-size:13px;color:#88435e}footer{background:#181527;color:#fff9ee;padding:24px;text-align:center;font-size:13px}a:focus-visible,button:focus-visible{outline:3px solid #88435e;outline-offset:4px}</style></head><body>
<header><a href="/">✧ THE LUKEVERSE</a><a href="/#blog">All stories</a></header><main><article><div class="brand">The Lukeverse Journal</div><h1>${esc(title)}</h1><div class="meta">${p.category?`<span class="category">${esc(p.category)}</span>`:''}${date?`<time datetime="${esc(p.date)}">${esc(date)}</time>`:''}</div>${cover?`<img class="cover" src="${esc(img)}" alt="${esc(alt)}">`:''}${p.excerpt?`<p class="excerpt">${esc(p.excerpt)}</p>`:''}<div class="story">${paragraphs}</div></article><div class="actions"><button type="button" id="share">↗ Share this story</button><button type="button" id="copy">Copy link</button><a href="/#blog">More from the Journal</a></div><div id="notice" role="status"></div></main><footer>✧ The Lukeverse Journal</footer><script>const u=document.querySelector('link[rel=canonical]').href;const n=document.getElementById('notice');async function copy(){try{await navigator.clipboard.writeText(u);n.textContent='Link copied!'}catch{window.prompt('Copy this story link:',u)}}document.getElementById('copy').onclick=copy;document.getElementById('share').onclick=async()=>{if(navigator.share){try{await navigator.share({title:document.querySelector('h1').textContent,url:u});return}catch(e){if(e.name==='AbortError')return}}await copy()};</script></body></html>`;
}
export default async (req,context)=>{
  if (!['GET','HEAD'].includes(req.method)) return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
  const url = new URL(req.url);
  const isCover = url.pathname.startsWith('/journal-cover/');
  const id = context?.params?.id;
  if (!id || !validID(id)) return message(404,'Story not found','This story may have moved.');
  try{
    const p = await getPost(id);
    if (!p) return message(404,'Story not found','This story is not currently published.');
    if (isCover){
      if (!validCover(p.cover)) return message(404,'Cover not found','This story has no cover photo.');
      const [prefix,base64] = p.cover.split(',');
      return new Response(req.method==='HEAD'?null:Buffer.from(base64,'base64'),{headers:{'Content-Type':prefix.slice(5,-7),'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
    }
    return new Response(req.method==='HEAD'?null:article(p,url,id),{headers});
  }catch{return message(503,'The journal is temporarily unavailable','Please try again shortly.');}
};
export const config = {path:['/journal/:id','/journal-cover/:id']};
