const fs = require('node:fs');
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

let tags = '';
if (!isProduction && !html.includes('window.LV_PREVIEW=true')) tags += '<script>window.LV_PREVIEW=true</script>';
for (const src of scripts) {
  const tag = '<script defer src="' + src + '"></script>';
  if (!html.includes(tag)) tags += tag;
}
html = html.replace(/<\/body>/i, tags + '</body>');
fs.writeFileSync(file, html);
console.log(`Injected ${scripts.length} scripts (${isProduction ? 'production' : 'preview'} build).`);
