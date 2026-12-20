(() => {
  'use strict';
  const greeting = document.querySelector('.howdy-greeting');
  if (!greeting) return;
  const smile = greeting.querySelector('.howdy-smile');
  const status = greeting.querySelector('.howdy-status');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const palettes = [
    ['#762656','#246167','#ff9dcb','#8cf0d8'],
    ['#274c94','#8d3c26','#a9caff','#ffc390'],
    ['#27605a','#732f81','#83e6cd','#eec0ff'],
    ['#753b26','#335286','#ffd283','#acc8ff'],
    ['#583789','#8a2d57','#d8b9ff','#ffabc7'],
    ['#8c2842','#3d5b25','#ffabc3','#d4ef9e']
  ];
  const storageKey = 'lv-howdy-palette';
  let previous = -1;
  try {
    const saved = Number(sessionStorage.getItem(storageKey) ?? -1);
    if (Number.isInteger(saved) && saved >= 0 && saved < palettes.length) previous = saved;
  } catch {}
  const next = (previous + 1 + Math.floor(Math.random() * (palettes.length - 1))) % palettes.length;
  try { sessionStorage.setItem(storageKey, String(next)); } catch {}
  ['word-day','smile-day','word-night','smile-night'].forEach((name,i) => greeting.style.setProperty('--howdy-'+name,palettes[next][i]));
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
