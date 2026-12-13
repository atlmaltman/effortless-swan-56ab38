export const SITE='https://effortless-swan-56ab38.netlify.app';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const validMemoryId=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(id);
export const memoryImage=m=>SITE+'/api/site-content/memory-image/'+encodeURIComponent(m.id)+'?v='+encodeURIComponent(m.imageKey.slice(0,8));
export function memoryShareHtml(m){
  if(!validMemoryId(m?.id))throw new TypeError('Invalid memory id');
  const id=encodeURIComponent(m.id),url=SITE+'/memory/'+id,image=memoryImage(m);
  const href='/?memory='+id+'#memories';
  const title=(m.location?'A postcard from '+m.location:'A Lukeverse postcard').slice(0,130);
  const alt=(m.location?'Memory photo from '+m.location:'A photo from Memories I’ve Made').slice(0,150);
  const desc='A little moment from Memories I’ve Made, on The Lukeverse.';
  const dims=[['width',m.imageWidth],['height',m.imageHeight]].filter(([,v])=>Number.isInteger(v)&&v>0).map(([k,v])=>'<meta property="og:image:'+k+'" content="'+v+'">').join('');
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
  '<title>'+esc(title)+' | The Lukeverse</title><link rel="canonical" href="'+esc(url)+'">'+
  '<meta property="og:type" content="website"><meta property="og:site_name" content="The Lukeverse"><meta property="og:url" content="'+esc(url)+'">'+
  '<meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(desc)+'"><meta property="og:image" content="'+esc(image)+'"><meta property="og:image:secure_url" content="'+esc(image)+'"><meta property="og:image:alt" content="'+esc(alt)+'">'+dims+
  '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+esc(title)+'"><meta name="twitter:image" content="'+esc(image)+'"><meta name="twitter:image:alt" content="'+esc(alt)+'">'+
  '<style>body{margin:0;background:#251c3b;color:#fff4df;font:16px/1.5 system-ui}main{max-width:640px;margin:auto;padding:22px}img{display:block;width:100%;height:auto;border-radius:4px}a{color:inherit}h1{font:600 30px Georgia,serif}</style></head>'+
  '<body><main><h1>'+esc(title)+'</h1><img src="'+esc(image)+'" alt="'+esc(alt)+'"><p><a id="memory-destination" href="'+esc(href)+'">See the postcard on The Lukeverse</a></p></main>'+
  '<script>location.replace(document.getElementById("memory-destination").href);</script></body></html>';
}
