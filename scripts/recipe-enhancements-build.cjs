const fs = require('node:fs');
const { createHash } = require('node:crypto');
const addSplash = require('./lukeverse-boot.cjs');
const file = 'public/index.html';
let html = fs.readFileSync(file, 'utf8');
if (!/<\/body>/i.test(html)) throw new Error('Missing HTML body');

// Netlify sets CONTEXT to production / deploy-preview / branch-deploy / dev.
// The time-travel preview controls are only ever shipped outside production.
const isProduction = process.env.CONTEXT === 'production';
const scripts = ['/lv-clock.js', '/recipe-enhancements.js', '/lukeverse-living-sky.js', '/lv-experience.js', '/lv-site-admin.js'];
if (!isProduction) scripts.push('/lv-preview-controls.js');
for (const src of [...scripts, '/lv-enhancements.css']) {
  if (!fs.existsSync('public' + src)) throw new Error('Missing required asset: ' + src);
}
if (isProduction && fs.existsSync('public/lv-preview-controls.js')) fs.rmSync('public/lv-preview-controls.js');

// The normal homepage uses the first public postcard; individual links carry their own OG photo.
const postcardCover = 'https://effortless-swan-56ab38.netlify.app/memory-share-cover';
html = html.replace(/(<meta content=")[^"]*(" (?:property="og:image(?::secure_url)?"|name="twitter:image")\/?>)/g,
  (_,a,b)=>a+postcardCover+b);
html = html.replace(/<meta [^>]*property="og:image:(?:type|width|height)"[^>]*>\s*/g,'');
html = html.replace(/(<meta content=")[^"]*(" property="og:image:alt"\/?>)/,(_,a,b)=>a+'A photo from Memories I’ve Made'+b);
// Fingerprint assets so a new HTML build never reuses older postcard CSS or JS.
const fingerprint = (src) => src + '?v=' +
  createHash('sha256').update(fs.readFileSync('public' + src)).digest('hex').slice(0, 12);
html = html.replace(/href="\/lv-enhancements\.css(?:\?v=[^"]+)?"/, 'href="' + fingerprint('/lv-enhancements.css') + '"');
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

// Keep the existing footer actions and give them matching, text-style icons.
// Keep public sharing pointing to the homepage, even when opened via a postcard deep link.
html = html.replace("const url=location.href.split('#')[0];if(navigator.share)", "const url=document.querySelector('link[rel=canonical]')?.href||new URL('/',location.origin).href;if(navigator.share)");
const arrow = (path) => '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"></path></svg>';
html = html.replace('<a href="#top">Back to the top ↑</a><button id="share" type="button">Share this page ↗</button>',
  '<div class="lv-footer-actions"><a href="#top">Back to the top'+arrow('M12 19V5m-6 6 6-6 6 6')+'</a><button id="share" type="button">Share this page'+arrow('M7 17 17 7M7 7h10v10')+'</button></div>');

let tags = isProduction ? '' : '<script>window.LV_PREVIEW=true</script>';
for (const src of scripts) tags += '<script defer src="' + fingerprint(src) + '"></script>';
html = html.replace(/<\/body>/i, tags + '</body>');
// Hidden Easter eggs for curious visitors; no visible page changes or tracking.
html = html.replace(/<!-- lv-source-easter-egg -->[\s\S]*?<!-- \/lv-source-easter-egg -->/g, '');
html = html.replace(/<script id="lv-console-easter-egg">[\s\S]*?<\/script>/g, '');
html = html.replace(/<!doctype html>/i, match => match + '\n<!-- lv-source-easter-egg -->\n' + "<!--\n    .       *       .       ✦\n       T H E   L U K E V E R S E\n    ✦       .       *       .\n\n    Oh, you're nosy nosy.\n    NASA didn't authorize this mission, but here we are.\n    Elmo and Skylar have approved this code. Neither can read.\n    With love, Lulu ♡\n-->" + '\n<!-- /lv-source-easter-egg -->\n');
html = html.replace(/<\/body>/i, () => "<script id=\"lv-console-easter-egg\">\n(function () {\n  'use strict';\n  if (!window.console || typeof console.log !== 'function') return;\n  var jokes = [\n    \"Girl, this is the engine room. Go back upstairs.\",\n    \"If you're looking for my secrets, at least buy me dinner first.\",\n    \"Held together by caffeine, ambition, and questionable amounts of CSS.\",\n    \"Elmo and Skylar have approved this code. Neither can read.\",\n    \"Houston, we have a nosy visitor.\",\n    \"The universe is expanding. So is my JavaScript file.\",\n    \"Somewhere in here is a rainbow. Good luck, babe.\"\n  ];\n  console.log('%c✦  L U K E V E R S E  ✦', 'color:#c4a7ff;font-size:24px;font-weight:bold;letter-spacing:2px');\n  console.log('%cUNAUTHORIZED SPACE EXPLORATION', 'color:#ffb7df;font-weight:bold;font-size:13px');\n  console.log(\"Oh, you're nosy nosy. NASA didn't authorize this mission, but here we are.\");\n  console.log(jokes[Math.floor(Math.random() * jokes.length)]);\n  console.log('%cWith love, Lulu ♡', 'color:#ff9cb6;font-style:italic;font-weight:bold');\n})();\n</script>" + '</body>');
fs.writeFileSync(file, addSplash(html, { preview: !isProduction }));
console.log(`Injected ${scripts.length} scripts (${isProduction ? 'production' : 'preview'} build).`);
