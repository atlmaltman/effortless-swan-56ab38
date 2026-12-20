(() => {
  'use strict';
  const greeting = document.querySelector('.howdy-greeting');
  if (!greeting) return;
  const smile = greeting.querySelector('.howdy-smile');
  const status = greeting.querySelector('.howdy-status');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  // Bright rainbow inks, with an emerald in place of the curtain’s lime.
  const spectrum = ['#ff1715','#ff9f08','#ffea00','#00a965','#00daf7','#2179e6','#ae1bff'];
  const roles = ['word','eyes','smile'];
  const storageKey = 'lv-howdy-rainbow';
  let previous = [];
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey) || '[]');
    if (Array.isArray(saved)) previous = saved;
  } catch {}
  // Curated triples in word / eyes / mouth order, using the curtain’s exact colors.
  // Each reload picks a coordinated trio and changes all three color roles.
  const coordinated = [
    [0,2,1], // sunrise: red, gold, orange
    [1,0,2], // campfire: orange, red, gold
    [2,3,6], // spring: gold, green, violet
    [3,4,5], // lagoon: green, cyan, blue
    [4,5,3], // tide: cyan, blue, green
    [5,6,4], // twilight: blue, violet, cyan
    [6,1,0]  // bright dusk: violet, orange, red
  ];
  const eligible = coordinated.filter(palette => palette.every((color,i) => color !== previous[i]));
  const next = eligible[Math.floor(Math.random()*eligible.length)];
  try { sessionStorage.setItem(storageKey, JSON.stringify(next)); } catch {}
  roles.forEach((role,i) => {
    const color = spectrum[next[i]];
    greeting.style.setProperty('--howdy-'+role+'-day',color);
    greeting.style.setProperty('--howdy-'+role+'-night',color);
  });
  // A fine dark edge keeps the brightest inks readable on the daytime sky.
  const edge = 'drop-shadow(0.65px 0 #231940) drop-shadow(-0.65px 0 #231940) drop-shadow(0 0.7px #231940)';
  greeting.querySelector('.howdy-word').style.filter = edge + ' drop-shadow(0 2px 2px #37214e2a)';
  smile.style.filter = edge;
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
