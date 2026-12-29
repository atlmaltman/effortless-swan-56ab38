(() => {
  'use strict';
  const hero=document.querySelector('.hero'),greeting=hero?.querySelector('.howdy-greeting'),nav=hero?.querySelector('.hero-navigation'),entry=nav?.querySelector('.universe-entry');
  if(!hero||!greeting||!nav||!entry)return;
  const smile=greeting.querySelector('.howdy-smile'),status=greeting.querySelector('.howdy-status'),word=greeting.querySelector('.howdy-word');
  const motion=matchMedia('(prefers-reduced-motion: reduce)'),root=document.documentElement;
  const spectrum=['#ff1715','#ff9f08','#ffea00','#00a965','#00daf7','#2179e6','#ae1bff'];
  const coordinated=[[0,2,1],[1,0,2],[2,3,6],[3,4,5],[4,5,3],[5,6,4],[6,1,0]];
  const roles=['word','eyes','smile'],storageKey='lv-howdy-rainbow';
  let previous=[];try{const s=JSON.parse(sessionStorage.getItem(storageKey)||'[]');if(Array.isArray(s))previous=s}catch{}
  const eligible=coordinated.filter(p=>p.every((n,i)=>n!==previous[i]));
  const next=(eligible.length?eligible:coordinated)[Math.floor(Math.random()*(eligible.length||coordinated.length))],base=coordinated.indexOf(next);
  try{sessionStorage.setItem(storageKey,JSON.stringify(next))}catch{}
  function palette(node,p){roles.forEach((role,i)=>{const color=spectrum[p[i]];node.style.setProperty('--howdy-'+role+'-day',color);node.style.setProperty('--howdy-'+role+'-night',color);node.style.setProperty('--howdy-'+role,color)})}
  palette(greeting,next);
  const edge='drop-shadow(0.65px 0 #231940) drop-shadow(-0.65px 0 #231940) drop-shadow(0 0.7px #231940)';
  word.style.filter=edge+' drop-shadow(0 2px 2px #37214e2a)';
  // Move the actual original CTA and artwork, keeping their original links, SVGs and styling.
  const welcome=document.createElement('div');welcome.className='lv-hero-welcome';
  greeting.before(welcome);welcome.append(entry);entry.classList.add('lv-welcome-pop');const clue=hero.querySelector('.hero-copy .lv-pencil-clue');if(clue)clue.after(welcome);hero.classList.add('lv-welcome-over-portrait');
  // The original orb sizing assumed the old Howdy header. Respect the real
  // clue's position now, so even the moving sun/moon never slips behind it.
  let skyCap=0;
  function fitWelcomeSky(){
    const header=document.querySelector('header.top'),moon=hero.querySelector('.lv-moon');
    if(!clue||!header||!moon)return;
    const gap=clue.getBoundingClientRect().top-header.getBoundingClientRect().bottom;
    const cap=Math.max(42,Math.floor(gap-25));
    if(cap===skyCap)return;skyCap=cap;hero.style.setProperty('--lv-welcome-orb-cap',cap+'px');
    window.LVSky?.update?.()
  }
  if(window.ResizeObserver){const skyBox=new ResizeObserver(fitWelcomeSky);skyBox.observe(hero);if(clue)skyBox.observe(clue);const header=document.querySelector('header.top');if(header)skyBox.observe(header)}
  addEventListener('load',fitWelcomeSky,{once:true});requestAnimationFrame(fitWelcomeSky);

  nav.prepend(greeting);greeting.classList.add('lv-howdy-at-menu');greeting.classList.remove('howdy-ink');

  // Fixed-size typewriter label: the invisible measuring copy keeps the button
  // the same width before and after every letter, including on a narrow phone.
  const target=entry.querySelector(':scope>span');
  if(target){
    const full=target.textContent.trim(),measure=document.createElement('span'),typed=document.createElement('span');
    target.className='lv-welcome-type';measure.className='lv-welcome-measure';measure.setAttribute('aria-hidden','true');measure.textContent=full;
    typed.className='lv-welcome-letters';typed.setAttribute('aria-hidden','true');target.replaceChildren(measure,typed);
    let shown=false,timer=0;
    const start=()=>{if(shown||root.classList.contains('lv-booting')||root.classList.contains('lv-boot-leaving'))return;shown=true;entry.classList.add('is-revealed');if(motion.matches){typed.textContent=full;return}
      const chars=Array.from(full);let i=0;timer=setTimeout(function type(){typed.textContent=chars.slice(0,++i).join('');if(i<chars.length)timer=setTimeout(type,58)},290);
    };
    const observer=new MutationObserver(()=>{start();if(shown)observer.disconnect()});observer.observe(root,{attributes:true,attributeFilter:['class']});
    start();addEventListener('load',start,{once:true});setTimeout(()=>{if(!shown){entry.classList.add('is-revealed');typed.textContent=full;shown=true;observer.disconnect()}},12000)
  }

  function burst(node,count=8,radius=35){
    if(motion.matches)return;
    node.querySelectorAll(':scope>.howdy-spark').forEach(x=>x.remove());
    for(let i=0;i<count;i++){
      let a=i*2*Math.PI/count+Math.random()*.16,r=radius+Math.random()*13;
      const spark=document.createElement('span');spark.className='howdy-spark';spark.setAttribute('aria-hidden','true');spark.textContent=i%2?'✦':'♥';spark.style.setProperty('--x',Math.cos(a)*r+'px');spark.style.setProperty('--y',Math.sin(a)*r+'px');spark.style.color=spectrum[next[i%3]];node.append(spark);setTimeout(()=>spark.remove(),760)
    }
  }
  // Howdy waits until its own menu region reaches the middle of the viewport.
  // The same pop, little hearts and stars are now on the handwritten word.
  let howdyShown=false,queued=false;
  function showHowdy(){
    queued=false;if(howdyShown)return;const r=greeting.getBoundingClientRect(),v=window.visualViewport,h=v?.height||innerHeight,t=v?.offsetTop||0;
    if(root.classList.contains('lv-booting')||root.classList.contains('lv-boot-leaving'))return;
    if(r.top<t+h*.68&&r.bottom>t+h*.32){howdyShown=true;greeting.classList.add('is-popped');burst(greeting,9,Math.min(r.width*.43,145))}
  }
  function queue(){if(!queued){queued=true;requestAnimationFrame(showHowdy)}}
  addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});window.visualViewport?.addEventListener('resize',queue,{passive:true});
  new MutationObserver(queue).observe(root,{attributes:true,attributeFilter:['class']});queue();
  // The original smile is now a set of stationery stickers, not a floating
  // overlay. There is one independent, tappable copy in each main chapter.
  const sections=['socials','facebook','snapchat','linkedin','portfolio','pets','blog','music'];
  const notes=['Howdy, friend!','A little Southern sparkle.','Yeehaw!'];
  if(smile){
    const template=smile.cloneNode(true);smile.remove();
    greeting.querySelector('noscript')?.remove();
    sections.forEach((id,i)=>{
      const section=document.getElementById(id);if(!section)return;
      const title=(section.querySelector('.inner .copy h2')||section.querySelector('.journal-head h2')||section.querySelector('h2'));if(!title)return;
      const b=template.cloneNode(true);b.hidden=false;b.classList.add('lv-smile-sticker');b.style.filter=edge;
      palette(b,coordinated[(base+i)%coordinated.length]);b.setAttribute('aria-label','Tap the smile for a little surprise');
      const titleText=title.textContent.trim();if(!title.hasAttribute('aria-label'))title.setAttribute('aria-label',titleText);const end=title.querySelector('em:last-of-type')||title;end.append(b);let clicks=0,timer=0;
      b.addEventListener('click',e=>{e.stopPropagation();b.classList.remove('howdy-pop');void b.offsetWidth;b.classList.add('howdy-pop');clearTimeout(timer);timer=setTimeout(()=>b.classList.remove('howdy-pop'),640);if(status)status.textContent=notes[clicks++%notes.length];burst(b)})
    })
  }
})();
