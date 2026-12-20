(() => {
  'use strict';
  const greeting = document.querySelector('.howdy-greeting');
  if (!greeting) return;
  const smile = greeting.querySelector('.howdy-smile');
  const status = greeting.querySelector('.howdy-status');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  // The curtain’s seven hues, tuned to remain readable against the day and night skies.
  const spectrum = [
    ['#941e36','#ff8588'], // red
    ['#91400d','#ffab64'], // orange
    ['#796000','#ffe171'], // yellow
    ['#24632d','#9fec88'], // green
    ['#075868','#78eaf6'], // cyan
    ['#244587','#9cbbff'], // blue
    ['#663586','#d8a5ff']  // violet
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
