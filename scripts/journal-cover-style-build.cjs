// Journal controls live in the original inline editor. Apply this small,
// checked extension during the normal build rather than rewriting its large
// embedded asset payload. All style metadata lives in existing contentJson.
module.exports=function addJournalCoverStyle(html){
  if(html.includes('id="ja-cover-size"'))return html;
  const replace=(from,to)=>{
    if(html.split(from).length!==2)throw Error('Journal cover style build anchor changed: '+from.slice(0,80));
    html=html.replace(from,()=>to);
  };
  replace("let blocks=[], steps=[];","let blocks=[], steps=[];\nconst coverStyle=v=>['polaroid','taped','plain'].includes(v)?v:'polaroid';\nconst coverSize=v=>['small','medium','large'].includes(v)?v:'medium';");
  replace("const s=structured(p||{});$('ja-featured').checked=s.featured===true;","const s=structured(p||{});$('ja-cover-style').value=coverStyle(s.coverStyle);$('ja-cover-size').value=coverSize(s.coverSize);$('ja-featured').checked=s.featured===true;");
  replace("return {version:1,featured:$('ja-featured').checked,blocks:","return {version:1,coverStyle:coverStyle($('ja-cover-style').value),coverSize:coverSize($('ja-cover-size').value),featured:$('ja-featured').checked,blocks:");
  replace("im.src=p.cover;im.alt=p.coverAlt||'';im.loading='lazy'","im.src=p.cover;im.alt=p.coverAlt||'';im.dataset.coverStyle=coverStyle(structured(p).coverStyle);im.dataset.coverSize=coverSize(structured(p).coverSize);im.loading='lazy'");
  replace("function showCover(){const im=$('ja-cover-preview');im.hidden=!cover;","function showCover(){const im=$('ja-cover-preview');im.parentElement.dataset.coverStyle=coverStyle($('ja-cover-style').value);$('ja-preview-cover').parentElement.dataset.coverStyle=coverStyle($('ja-cover-style').value);im.parentElement.dataset.coverSize=coverSize($('ja-cover-size').value);$('ja-preview-cover').parentElement.dataset.coverSize=coverSize($('ja-cover-size').value);im.hidden=!cover;");
  replace("$('ja-new').onclick=()=>edit(null);","$('ja-cover-style').onchange=showCover;$('ja-cover-size').onchange=showCover;\n$('ja-new').onclick=()=>edit(null);");
  replace("const im=$('ja-preview-cover');im.hidden=!p.cover;","const im=$('ja-preview-cover');im.parentElement.dataset.coverStyle=coverStyle(structured(p).coverStyle);im.parentElement.dataset.coverSize=coverSize(structured(p).coverSize);im.hidden=!p.cover;");
  replace('<img alt="Cover preview" hidden="" id="ja-cover-preview"/>','<label>Cover photo style<select id="ja-cover-style"><option value="polaroid">Taped Polaroid</option><option value="taped">Borderless photo with tape</option><option value="plain">Plain photo, no tape</option></select></label><label>Notebook preview photo size<select id="ja-cover-size"><option value="small">Small · beside title</option><option value="medium">Medium · balanced (recommended)</option><option value="large">Large · roomy photo layout</option></select></label><p class="ja-photo-style-hint">Photo style applies to the notebook and full story. Size changes the notebook preview; large photos sit above the title on phones.</p><div class="lv-journal-photo ja-cover-style-preview" data-cover-style="polaroid" data-cover-size="medium"><img alt="Cover preview" hidden="" id="ja-cover-preview"/></div>');
  replace('<img alt="" hidden="" id="ja-preview-cover"/>','<div class="lv-journal-photo ja-cover-style-preview" data-cover-style="polaroid" data-cover-size="medium"><img alt="" hidden="" id="ja-preview-cover"/></div>');
  return html;
};
