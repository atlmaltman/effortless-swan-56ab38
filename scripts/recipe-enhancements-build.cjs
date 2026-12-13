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

let tags = isProduction ? '' : '<script>window.LV_PREVIEW=true</script>';
for (const src of scripts) tags += '<script defer src="' + fingerprint(src) + '"></script>';
html = html.replace(/<\/body>/i, tags + '</body>');
fs.writeFileSync(file, addSplash(html, { preview: !isProduction }));
console.log(`Injected ${scripts.length} scripts (${isProduction ? 'production' : 'preview'} build).`);
