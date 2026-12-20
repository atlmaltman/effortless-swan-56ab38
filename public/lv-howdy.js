(() => {
  'use strict';
  const greeting = document.querySelector('.howdy-greeting');
  if (!greeting) return;
  const smile = greeting.querySelector('.howdy-smile');
  const status = greeting.querySelector('.howdy-status');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  // The curtain’s seven hues, tuned to remain readable against the day and night skies.
  const spectrum = [
    ['#bd003c','#ff3b69'], // red
    ['#ae4200','#ff8b32'], // orange
    ['#825b00','#ffdd23'], // yellow
    ['#087031','#52f25a'], // green
    ['#006b82','#14e9f5'], // cyan
    ['#174cde','#669dff'], // blue
    ['#8220bb','#ce71ff']  // violet
  ];
  const roles = ['word','eyes','smile'];
  const storageKey = 'lv-howdy-rainbow';
  let previous = [];
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey) || '[]');
    if (Array.isArray(saved)) previous = saved;
  } catch {}
  const next = [];
  for (let i = 0; i < roles.length; i++) {
    const eligible = spectrum.map((_,index) => index).filter(index => index !== previous[i] && !next.includes(index));
    next.push(eligible[Math.floor(Math.random()*eligible.length)]);
  }
  try { sessionStorage.setItem(storageKey, JSON.stringify(next)); } catch {}
  roles.forEach((role,i) => {
    const [day,night] = spectrum[next[i]];
    greeting.style.setProperty('--howdy-'+role+'-day',day);
    greeting.style.setProperty('--howdy-'+role+'-night',night);
  });
  smile.hidden = false;
  if (!motion.matches && greeting.querySelector('path')?.getTotalLength) {
    const paths = [...greeting.querySelectorAll('svg path')];
    for (const path of paths) path.style.setProperty('--ink-length', String(Math.ceil(path.getTotalLength())+1));
    greeting.classList.add('howdy-ink');
  }
  let clicks = 0, timer;
  const notes = ['Howdy, friend!', 'A little Southern sparkle.', 'Yeehaw!'];
  smile.addEventListener('click', () => {
    smile.classList.remove('howdy-pop');
    void smile.offsetWidth;
    smile.classList.add('howdy-pop');
    clearTimeout(timer);
    timer = setTimeout(() => smile.classList.remove('howdy-pop'), 640);
    status.textContent = notes[clicks++ % notes.length];
    if (motion.matches) return;
    smile.querySelectorAll('.howdy-spark').forEach(s => s.remove());
    for (let i = 0; i < 8; i++) {
      const spark = document.createElement('span');
      const theta = i*Math.PI/4, radius = 27 + Math.random()*23;
      spark.className = 'howdy-spark';
      spark.setAttribute('aria-hidden','true');
      spark.textContent = i%2 ? '✦' : '♥';
      spark.style.setProperty('--x', Math.cos(theta)*radius+'px');
      spark.style.setProperty('--y', Math.sin(theta)*radius+'px');
      smile.append(spark);
      setTimeout(() => spark.remove(), 750);
    }
  });
})();
