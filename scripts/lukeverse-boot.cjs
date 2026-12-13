/* First-paint splash: preload public homepage content and reveal the settled layout. */
const head = `
<!-- lv-boot:head -->
<style>
#lv-boot-screen{display:none}
html.lv-booting body>*:not(#lv-boot-screen){visibility:hidden!important}
html.lv-booting,html.lv-boot-leaving,
html.lv-booting .hero *,html.lv-boot-leaving .hero *{transition:none!important}
html.lv-booting .quick.lv-docked,html.lv-boot-leaving .quick.lv-docked{animation:none!important}
html.lv-booting #lv-boot-screen,html.lv-boot-leaving #lv-boot-screen{
  position:fixed;inset:0;z-index:2147483647;display:grid;place-content:center;justify-items:center;
  gap:12px;background:radial-gradient(ellipse at 50% 43%,#412b61 0%,#261d3e 46%,#191428 78%);
  color:#fff5e6;opacity:1;transition:opacity .14s linear;
}
html.lv-boot-leaving #lv-boot-screen{opacity:0;pointer-events:none}
#lv-boot-screen svg{display:block;width:112px;height:112px;overflow:visible}
#lv-boot-screen .lv-boot-label{font:italic 600 23px/1.1 Georgia,serif;letter-spacing:.01em}
#lv-boot-screen .lv-boot-ring{
  stroke-dasharray:1;stroke-dashoffset:.82;transition:stroke-dashoffset .28s ease-out;
}
html.lv-boot-loaded #lv-boot-screen .lv-boot-ring{stroke-dashoffset:.31}
html.lv-boot-leaving #lv-boot-screen .lv-boot-ring{stroke-dashoffset:0}
#lv-boot-screen .lv-boot-orbit{transform-origin:56px 56px;animation:lv-boot-orbit 2.35s linear infinite}
#lv-boot-screen .lv-boot-orbit:last-child{animation-duration:3.4s;animation-direction:reverse}
@keyframes lv-boot-orbit{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){
  #lv-boot-screen,.lv-boot-ring{transition:none!important}
  #lv-boot-screen .lv-boot-orbit{animation:none}
}
</style>
<script>
(function(){
  var root=document.documentElement,finished=false,releasing=false,parsed=false;
  var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var began=performance.now();
  var demo=__LV_SPLASH_PREVIEW__ && new URLSearchParams(location.search).has('preview-splash');
  var decodeReady=false;
  function finish(reason){
    if(finished)return;
    finished=true;
    clearTimeout(deadline);
    root.dataset.lvBootResult=reason;
    if(!reduced)root.classList.add('lv-boot-leaving');
    root.classList.remove('lv-booting','lv-boot-loaded');
    var screen=document.getElementById('lv-boot-screen');
    if(screen)screen.setAttribute('aria-hidden','true');
    if(!reduced)setTimeout(function(){root.classList.remove('lv-boot-leaving')},160);
  }
  function settled(){
    if(finished||releasing||!parsed||!decodeReady||root.dataset.lvSkyReady!=='true'||root.dataset.lvLayoutReady!=='true'||root.dataset.lvContentReady!=='true')return;
    releasing=true;
    var demoWait=demo?Math.max(0,1100-(performance.now()-began)):0;
    function paintThenReveal(){
      requestAnimationFrame(function(){
        // Flush the initial theme while the splash is still opaque, then allow a paint.
        document.querySelector('.hero')?.getBoundingClientRect();
        requestAnimationFrame(function(){finish('ready')});
      });
    }
    var scheduled=false;
    function show(){if(scheduled||finished)return;scheduled=true;if(demoWait)setTimeout(paintThenReveal,demoWait);else paintThenReveal()}
    if(location.hash==='#memories'||location.hash==='#socials'){
      var chosen=new URLSearchParams(location.search).get('memory');
      var gallery=document.querySelector('#lv-postcards'),card=chosen&&gallery?
        Array.from(gallery.querySelectorAll('[data-memory-id]')).find(function(x){return x.dataset.memoryId===chosen}):null;
      var photo=(card||gallery)?.querySelector('.lv-postcard-photo img');
      var assets=[];
      if(photo&&typeof photo.decode==='function'){photo.loading='eager';assets.push(photo.decode().catch(function(){}))}
      if(document.fonts?.load)assets.push(document.fonts.load('600 20px "Lukeverse Hand"').catch(function(){}));
      if(assets.length){var next=setTimeout(show,700);Promise.all(assets).then(function(){clearTimeout(next);show()});return}
    }
    show();
  }
  root.classList.add('lv-booting');
  var deadline=setTimeout(function(){finish('fallback')},4600);
  var request=new AbortController(),dataDeadline=setTimeout(function(){request.abort()},35000);
  window.LVInitialContent=fetch('/api/site-content',{headers:{Accept:'application/json'},signal:request.signal})
    .catch(function(){return null}).finally(function(){clearTimeout(dataDeadline)});
  addEventListener('lv:boot-state',settled);
  addEventListener('pageshow',function(e){if(e.persisted)finish('restored')});
  document.addEventListener('DOMContentLoaded',function(){
    parsed=true;
    if(finished)return;
    root.classList.add('lv-boot-loaded');
    var portrait=document.querySelector('.hero img.portrait');
    if(portrait&&typeof portrait.decode==='function'&&(!location.hash||location.hash==='#top')){
      // A slow portrait must not strand the splash after the page itself is ready.
      var wait=setTimeout(function(){decodeReady=true;settled()},900);
      portrait.decode().catch(function(){}).then(function(){clearTimeout(wait);decodeReady=true;settled()});
    }else{decodeReady=true;settled()}
  },{once:true});
})();
</script>
<!-- /lv-boot:head -->
`;
const body = `
<!-- lv-boot:body -->
<div id="lv-boot-screen" role="status" aria-label="Loading the Lukeverse">
  <svg viewBox="0 0 112 112" aria-hidden="true" focusable="false">
    <defs><radialGradient id="lv-boot-sun"><stop stop-color="#fff0ad"/><stop offset=".7" stop-color="#ffb070"/><stop offset="1" stop-color="#ff8196"/></radialGradient><linearGradient id="lv-boot-trail"><stop stop-color="#ffd48e"/><stop offset=".52" stop-color="#ff9cb6"/><stop offset="1" stop-color="#a4dcff"/></linearGradient></defs>
    <path d="M14 24h8m-4-4v8m66-13h8m-4-4v8M94 82h8m-4-4v8M21 90h7m-3.5-3.5v7" stroke="#fff0bc" fill="none" stroke-linecap="round"/>
    <circle cx="56" cy="56" r="39" fill="none" stroke="#aa91d6" stroke-opacity=".44" stroke-width="1.2"/>
    <circle class="lv-boot-ring" cx="56" cy="56" r="39" pathLength="1" transform="rotate(-90 56 56)" fill="none" stroke="url(#lv-boot-trail)" stroke-linecap="round" stroke-width="2.2"/>
    <circle cx="56" cy="56" r="26" fill="none" stroke="#c5adea" stroke-opacity=".4" stroke-dasharray="2 4"/>
    <circle cx="56" cy="56" r="17" fill="#ffb780" fill-opacity=".15"/>
    <circle cx="56" cy="56" r="11" fill="url(#lv-boot-sun)" stroke="#fff0c2"/>
    <g class="lv-boot-orbit"><circle cx="56" cy="17" r="4.2" fill="#ffd58a" stroke="#fff5d6"/></g>
    <g class="lv-boot-orbit"><circle cx="80" cy="47" r="4.6" fill="#b0ddff" stroke="#edfaff"/><ellipse cx="80" cy="47" rx="7.2" ry="2.3" transform="rotate(-25 80 47)" fill="none" stroke="#f9d5ed"/></g>
  </svg>
  <span class="lv-boot-label" aria-hidden="true">Entering the Lukeverse…</span>
</div>
<!-- /lv-boot:body -->
`;
module.exports = function addSplash(html,{preview=false}={}){
  return html
    .replace(/<!-- lv-boot:head -->[\s\S]*?<!-- \/lv-boot:head -->/g,'')
    .replace(/<!-- lv-boot:body -->[\s\S]*?<!-- \/lv-boot:body -->/g,'')
    .replace(/<meta\s+charset=["'][^"']+["']\s*\/?>/i,match=>match+head.replaceAll("__LV_SPLASH_PREVIEW__", String(preview)))
    .replace(/<body(\s[^>]*)?>/i,match=>match+body);
};
