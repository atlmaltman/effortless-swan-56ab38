const fs = require('node:fs');
const file='public/index.html';
let html=fs.readFileSync(file,'utf8');
for(const src of ['/recipe-enhancements.js','/lukeverse-living-sky.js']){
  if(!fs.existsSync('public'+src))throw new Error('Missing required asset: '+src);
  const tag='<script defer src="'+src+'"></script>';
  if(!html.includes(tag)){
    if(!/<\/body>/i.test(html))throw new Error('Missing HTML body');
    html=html.replace(/<\/body>/i,tag+'</body>');
  }
}
fs.writeFileSync(file,html);
