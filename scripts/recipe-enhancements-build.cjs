const fs = require('node:fs');
const { createHash } = require('node:crypto');
const addSplash = require('./lukeverse-boot.cjs');
const file = 'public/index.html';
let html = require('./howdy-greeting-build.cjs')(fs.readFileSync(file, 'utf8'));
html = require('./journal-cover-style-build.cjs')(html);
html = require('./journal-recipe-blocks-build.cjs')(html);
html = require('./journal-media-build.cjs')(html);
if (!/<\/body>/i.test(html)) throw new Error('Missing HTML body');

// Netlify sets CONTEXT to production / deploy-preview / branch-deploy / dev.
// The time-travel preview controls are only ever shipped outside production.
const isProduction = process.env.CONTEXT === 'production';
const scripts = ['/lv-clock.js', '/recipe-enhancements.js', '/lukeverse-living-sky.js', '/lv-experience.js', '/lv-site-admin.js', '/lv-howdy.js', '/lv-journal-pages.js', '/lv-journal-media.js', '/lv-editorial-scroll.js', '/lv-tap-feedback.js', '/lv-retro-toys.js', '/lv-arcade.js'];
if (!isProduction) scripts.push('/lv-preview-controls.js');
for (const src of [...scripts, '/lv-enhancements.css', '/lv-notebook.css', '/lv-journal-media.css', '/lv-editorial-preview.css', '/lv-arcade.css', '/mini-luke-wardrobe-atlas.webp', '/mini-luke-hero-wave.webp']) {
  if (!fs.existsSync('public' + src)) throw new Error('Missing required asset: ' + src);
}
if (isProduction && fs.existsSync('public/lv-preview-controls.js')) fs.rmSync('public/lv-preview-controls.js');

// The normal homepage uses the first public postcard; individual links carry their own OG photo.
const postcardCover = 'https://effortless-swan-56ab38.netlify.app/memory-share-cover';
html = html.replace(/(<meta content=")[^"]*(" (?:property="og:image(?::secure_url)?"|name="twitter:image")\/?>)/g,
  (_,a,b)=>a+postcardCover+b);
html = html.replace(/<meta [^>]*property="og:image:(?:type|width|height)"[^>]*>\s*/g,'');
html = html.replace(/(<meta content=")[^"]*(" property="og:image:alt"\/?>)/,(_,a,b)=>a+'A photo from Memories I’ve Made'+b);
// Optimize scroll loops without changing their visual mappings.
html = html.replace("   photos.forEach((img,i)=>{\n     const b=bounds(img), pet=i>=6;", "   const measured=photos.map(bounds);\n   photos.forEach((img,i)=>{\n     const b=measured[i], pet=i>=6;");
html = html.replace("     img.style.setProperty('--photo-rise',rise.toFixed(2)+'px');\n     img.style.setProperty('--photo-opacity',(0.03+0.97*ease).toFixed(4));", "     const nextRise=rise.toFixed(2)+'px',nextOpacity=(0.03+0.97*ease).toFixed(4);\n     if(img.style.getPropertyValue('--photo-rise')!==nextRise)img.style.setProperty('--photo-rise',nextRise);\n     if(img.style.getPropertyValue('--photo-opacity')!==nextOpacity)img.style.setProperty('--photo-opacity',nextOpacity);");
html = html.replace("   root.classList.add('photo-motion');", "   if(!root.classList.contains('photo-motion'))root.classList.add('photo-motion');");
html = html.replace("  edges.forEach(({el,marks})=>{const r=el.getBoundingClientRect();const isCreative=el.classList.contains('edge-paint');", "  const rects=edges.map(({el})=>el.getBoundingClientRect());\n  edges.forEach((item,index)=>{const {el,marks}=item,r=rects[index];const isCreative=el.classList.contains('edge-paint');");
html = html.replace("   const travel=reduced.matches?0:Math.sin(p*Math.PI*2)*(wideEdges.matches?3:5);", "   const signature=[p.toFixed(4),wideEdges.matches,reduced.matches].join(':');if(item.lastPhase===signature)return;item.lastPhase=signature;\n   const travel=reduced.matches?0:Math.sin(p*Math.PI*2)*(wideEdges.matches?3:5);");
html = html.replace("const y=138-34*ease,crest=12-86*ease,tilt=13*(1-2*ease);", "const signature=[p.toFixed(4),border.width,border.height].join(':');if(stage.dataset.lvGalacticPhase===signature)return;stage.dataset.lvGalacticPhase=signature;const y=138-34*ease,crest=12-86*ease,tilt=13*(1-2*ease);");

// Fingerprint assets so a new HTML build never reuses older postcard CSS or JS.
const fingerprint = (src) => src + '?v=' +
  createHash('sha256').update(fs.readFileSync('public' + src)).digest('hex').slice(0, 12);
html = html.replace(/href="\/lv-enhancements\.css(?:\?v=[^"]+)?"/, 'href="' + fingerprint('/lv-enhancements.css') + '"');
html = html.replace(/<link rel="stylesheet" href="\/lv-notebook\.css(?:\?v=[^"]+)?">/g,'');
html = html.replace(/<link rel="stylesheet" href="\/lv-editorial-preview\.css(?:\?v=[^"]+)?">/g,'');
html = html.replace(/<\/head>/i,'<link rel="stylesheet" href="'+fingerprint('/lv-notebook.css')+'"></head>');
html = html.replace(/<\/head>/i,'<link rel="stylesheet" href="'+fingerprint('/lv-editorial-preview.css')+'"></head>');
html = html.replace(/<\/head>/i,'<link rel="stylesheet" href="'+fingerprint('/lv-arcade.css')+'"><link rel="stylesheet" href="'+fingerprint('/lv-journal-media.css')+'"></head>');
html = html.replace('<script>window.LV_PREVIEW=true</script>', '');
const controlled = [...scripts, '/lv-preview-controls.js'];
for (const src of new Set(controlled)) {
  html = html.replace(new RegExp('<script defer src="' + src.replaceAll('.', '\\.') + '(?:\\?v=[^"]+)?"><\\/script>', 'g'), '');
}
html = html.replace(
  /(<div class="lv-postcards" id="lv-postcards">)<div class="lv-postcard-empty">[\s\S]*?<\/div>/,
  '$1<div class="lv-postcard-loading" role="status">Loading postcards…</div><noscript><p>Turn on JavaScript to see the postcards.</p></noscript>'
);

// Retire the old hero rainbow button and top progress stripe; the small stars are the only hidden reveal.
html = html.replace(/<div class="magic-panel">[\s\S]*?<\/button><div aria-live="polite" class="magic-note" id="magic-note">[^<]*<\/div><\/div>/, '');
html = html.replace(/cycle\('magic','magic-note',\[[^\]]*\],'rainbow'\);/, '');
html = html.replace(/<div aria-hidden="true" class="progress">(?:<span[^>]*><\/span>){6}<\/div>/, '');
html = html.replace(/const bars=\[\.\.\.document.querySelectorAll\('\.progress span'\)\];[\s\S]*?addEventListener\('resize',draw\);draw\(\);/, '');

// Relocate the existing Spotify mount after the journal and its paper divider.
html = html.replace('<div class="lv-spotify" hidden="" id="lv-spotify"></div>', '');
html = html.replace('--edge-from:#fff1db;--edge-to:#1c182f;--edge-ink:#e3cdb7', '--edge-from:#fff1db;--edge-to:#ffda62;--edge-ink:#e3cdb7');
html = html.replace('<footer class="footer">', '<section class="lv-music" id="music" aria-labelledby="lv-music-title"><h2 class="lv-music-heading" id="lv-music-title">Life on <em>repeat.</em></h2><div class="lv-spotify" hidden="" id="lv-spotify"></div></section><div class="lv-music-edge" aria-hidden="true"><svg class="lv-music-wave" viewBox="0 0 400 110" preserveAspectRatio="none"><path fill="#164db0" d="M0 0H400V64C363 54 331 86 288 84S232 50 191 69 124 103 83 88 33 64 0 85Z"/><path fill="#7ba3ff" d="M0 0H400V46C360 33 330 69 290 65S230 28 192 50 122 93 84 72 32 42 0 66Z"/><path fill="#ffda62" d="M0 0H400V28C365 18 332 49 294 48S230 13 190 32 125 79 85 52 35 23 0 48Z"/></svg><span class="lv-music-glyph lv-music-note-one"><svg viewBox="0 0 64 64"><path d="M26 42V12L53 7v11L34 22v29c0 6-7 11-15 11S5 57 5 51s6-11 14-11c3 0 5 .7 7 2Z" fill="currentColor"/></svg></span><span class="lv-music-glyph lv-music-note-two"><svg viewBox="0 0 64 64"><path d="M19 42V13L57 5v42c0 6-7 11-14 11s-13-4-13-10 7-10 14-10l5 1V19l-22 5v26c0 6-7 11-14 11S0 57 0 51s7-10 14-10z" fill="currentColor"/></svg></span><span class="lv-music-glyph lv-music-note-three"><svg viewBox="0 0 64 64"><path d="M26 42V12L53 7v11L34 22v29c0 6-7 11-15 11S5 57 5 51s6-11 14-11c3 0 5 .7 7 2Z" fill="currentColor"/></svg></span><span class="lv-music-glyph lv-music-star-one"><svg viewBox="0 0 64 64"><path d="M32 2 40 23 62 32 40 40 32 62 24 40 2 32 24 23Z" fill="currentColor"/></svg></span><span class="lv-music-glyph lv-music-star-two"><svg viewBox="0 0 64 64"><path d="M32 2 40 23 62 32 40 40 32 62 24 40 2 32 24 23Z" fill="currentColor"/></svg></span><span class="lv-music-glyph lv-music-star-three"><svg viewBox="0 0 64 64"><path d="M32 2 40 23 62 32 40 40 32 62 24 40 2 32 24 23Z" fill="currentColor"/></svg></span></div><footer class="footer">');

// Keep the sole admin entry outside the notebook so curling page clones never contain it.
const adminButton = '<button id="journal-admin-open" type="button">Journal admin</button>';
if (html.split(adminButton).length !== 2) throw new Error('Expected one journal admin button');
html = html.replace(adminButton, '').replace('</footer>', adminButton + '</footer>');

// Keep the existing footer actions and give them matching, text-style icons.
// Keep public sharing pointing to the homepage, even when opened via a postcard deep link.
html = html.replace("const url=location.href.split('#')[0];if(navigator.share)", "const url=document.querySelector('link[rel=canonical]')?.href||new URL('/',location.origin).href;if(navigator.share)");
const arrow = (path) => '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"></path></svg>';
html = html.replace('<a href="#top">Back to the top ↑</a><button id="share" type="button">Share this page ↗</button>',
  '<div class="lv-footer-actions"><a href="#top">Back to the top'+arrow('M12 19V5m-6 6 6-6 6 6')+'</a><button id="share" type="button">Share this page'+arrow('M7 17 17 7M7 7h10v10')+'</button></div>');

// Each personality charm reveals its own word, never another charm’s fact.
html = html.replace("reveal('trait-fact',traits.size===3?facts().traits.join('. ')+'. That’s me.':b.dataset.trait+' — '+traits.size+' of 3 words revealed.')", "reveal('trait-fact',b.dataset.trait)");

let tags = isProduction ? '' : '<script>window.LV_PREVIEW=true</script>';
for (const src of scripts) tags += '<script defer src="' + fingerprint(src) + '"></script>';
html = html.replace(/<\/body>/i, tags + '</body>');
// Replace only the Facebook portrait; preserve the existing scroll and rainbow animation.
const fbPortrait = /<img alt="Luke enjoying an outdoor adventure" class="portrait" src="[^"]+"\s*\/>/;
html = html.replace(fbPortrait, '<img alt="Luke dancing in a sparkling black and silver outfit" class="portrait lv-facebook-dancing" src="/lv-facebook-dancing.webp"/>');
html = html.replace(/<\/head>/i, '<style id="lv-facebook-dancing-style">#facebook.lv-has-lava-lamp .visual .portrait.lv-facebook-dancing{-webkit-mask-image:none;mask-image:none;object-fit:contain;object-position:center bottom}</style></head>');
// Luke's photograph, cut out as a small decorative sunflower sticker.
// Place only in existing photo-side gutters, away from interactive controls.
for (const [name, marker] of [['facebook','id="facebook"'],['snapchat','id="snapchat"'],['portfolio','id="portfolio"']]) {
  const start = html.indexOf(marker);
  const end = html.indexOf('</section>', start);
  if (start < 0 || end < 0) throw new Error('Missing sunflower section: ' + name);
  const chapter = html.slice(start,end);
  if (!chapter.includes('<div class="visual">')) throw new Error('Missing sticker lane: ' + name);
  const sticker = '<img class="lv-sunflower-sticker lv-sunflower-' + name + '" alt="" aria-hidden="true" width="224" height="224" decoding="async" src="/lv-sunflower-sticker.webp">';
  html = html.slice(0,start) + chapter.replace('<div class="visual">','<div class="visual">'+sticker) + html.slice(end);
}
html = html.replace(/<\/head>/i, `<style id="lv-sunflower-styles">
.lv-sunflower-sticker{position:absolute!important;display:block;width:var(--decor-size,40px);height:var(--decor-size,40px);object-fit:contain;pointer-events:none;z-index:4;filter:drop-shadow(1.5px 0 0 #fff9e9) drop-shadow(-1.5px 0 0 #fff9e9) drop-shadow(0 1.5px 0 #fff9e9) drop-shadow(0 -1.5px 0 #fff9e9) drop-shadow(0 1px 1px #8b5c24aa);animation:lv-sunflower-float 4.8s ease-in-out infinite;transform:rotate(-9deg)}
.lv-sunflower-facebook{right:calc((var(--sticker-lane,48px) - var(--decor-size,40px))/2);top:48%}
.lv-sunflower-snapchat{left:calc((var(--sticker-lane,48px) - var(--decor-size,40px))/2);top:49%;animation-delay:-1.6s}
.lv-sunflower-portfolio{right:calc((var(--sticker-lane,48px) - var(--decor-size,40px))/2);top:46%;animation-delay:-2.8s}
@keyframes lv-sunflower-float{0%,100%{transform:translateY(0) rotate(-9deg)}50%{transform:translateY(-4px) rotate(6deg)}}
@media(prefers-reduced-motion:reduce){.lv-sunflower-sticker{animation:none!important}}
</style></head>`);
// A small, privacy-friendly website-design invitation at the end of the Lukeverse.
const designInvite = '<section class="lv-footer-design" aria-labelledby="lv-footer-design-title"><span class="lv-design-eyebrow">LOOKING FOR A WEBSITE?</span><h3 id="lv-footer-design-title">Want a little corner of the internet of your own? <em>Let’s build it.</em></h3><a class="lv-design-contact" href="https://lukealtman.netlify.app/">View my work &amp; get in touch</a></section>';
const footerCredit = '<div class="tiny">The Lukeverse · Made with personality in Atlanta</div>';
if (!html.includes(footerCredit)) throw new Error('Missing footer credit');
html = html.replace(footerCredit, designInvite + footerCredit);
html = html.replace(/<\/head>/i, `<style id="lv-footer-design-style">
.footer .lv-footer-design{position:relative;display:grid;justify-items:center;gap:12px;width:min(100%,530px);box-sizing:border-box;margin:30px auto 22px;padding:24px clamp(16px,5vw,34px);border:1px solid #d6b9ee;border-radius:23px 20px 24px 18px;background:#29223f;color:#fff7e8;box-shadow:0 5px 0 #100d1b;text-align:center}
.footer .lv-footer-design .lv-design-eyebrow{font:600 12px/1.3 'LV Pixel',ui-monospace,monospace;color:#ffda76;letter-spacing:.08em}
.footer .lv-footer-design h3{font:700 clamp(23px,5.5vw,33px)/1.13 'LV Fraunces',Georgia,serif;margin:0;letter-spacing:-.035em;text-wrap:balance;color:#fff7e8}
.footer .lv-footer-design h3 em{display:block;color:#e5b6ff;font-style:italic;margin-top:4px}
.footer .lv-footer-design a.lv-design-contact{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;max-width:100%;min-height:44px;margin:3px 0 0;padding:12px 19px;border:2px solid #ffda76;border-radius:999px;background:#ffda76;color:#26203a;font:600 clamp(15px,3.8vw,17px)/1.25 'LV Pixel',ui-monospace,monospace;text-decoration:none;white-space:normal;text-align:center;box-shadow:0 3px 0 #a38c46}
.footer .lv-footer-design a.lv-design-contact:hover,.footer .lv-footer-design a.lv-design-contact:focus-visible{background:#ffe8ac;color:#26203a;outline:2px solid #fff7e8;outline-offset:3px}
</style></head>`);
fs.writeFileSync(file, addSplash(html, { preview: !isProduction }));
console.log(`Injected ${scripts.length} scripts (${isProduction ? 'production' : 'preview'} build).`);
