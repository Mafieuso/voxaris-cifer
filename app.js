const $$ = s => [...document.querySelectorAll(s)];
const nav = document.querySelector('nav'), bar = document.getElementById('bar'), btn = document.getElementById('fxbtn');
const links = $$('nav a'), targets = links.map(a => document.querySelector(a.getAttribute('href')));

document.querySelector('.burger').onclick = () => nav.classList.toggle('open');
links.forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

function suivre() {
  const h = document.documentElement.scrollHeight - innerHeight;
  bar.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%';
  let on = -1;
  targets.forEach((t, i) => { if (t.getBoundingClientRect().top < innerHeight * .4) on = i; });
  links.forEach((a, i) => a.classList.toggle('on', i === on));
}
addEventListener('scroll', suivre, { passive: true });
suivre();

// apparition au défilement
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('main h2, main h3, main p, main blockquote, main li, .art, .fiche dl').forEach(el => { el.classList.add('rv'); io.observe(el); });

// effets : cendres à gauche, braises à droite
const cv = document.getElementById('fx'), cx = cv.getContext('2d');
const taille = () => { cv.width = innerWidth; cv.height = innerHeight; };
taille(); addEventListener('resize', taille);
let actif = localStorage.getItem('fx') !== 'off', tourne = false;
const naitre = (i, y) => ({ cote: i % 2, x: (i % 2 ? .5 : 0) * cv.width + Math.random() * cv.width / 2, y, r: Math.random() * 1.9 + .4, v: Math.random() * .55 + .2, d: Math.random() * 6 });
const grains = Array.from({ length: 60 }, (_, i) => naitre(i, Math.random() * innerHeight));
function animer() {
  if (tourne) return;
  tourne = true;
  (function boucle() {
    cx.clearRect(0, 0, cv.width, cv.height);
    if (!actif) { tourne = false; return; }
    grains.forEach((g, i) => {
      const braise = g.cote === 1;
      g.y += braise ? -g.v : g.v * .7;           // les braises montent, la cendre tombe
      g.d += .01; g.x += Math.sin(g.d) * .35;
      cx.beginPath(); cx.arc(g.x, g.y, g.r, 0, 7);
      cx.fillStyle = braise ? 'rgba(255,135,50,.55)' : 'rgba(185,188,205,.3)';
      cx.fill();
      if (g.y < -8 || g.y > cv.height + 8) grains[i] = naitre(i, braise ? cv.height + 6 : -6);
    });
    requestAnimationFrame(boucle);
  })();
}
function appliquer() {
  document.body.classList.toggle('nofx', !actif);
  btn.textContent = actif ? 'Effets ON' : 'Effets OFF';
  if (actif) animer();
}
btn.onclick = () => { actif = !actif; localStorage.setItem('fx', actif ? 'on' : 'off'); appliquer(); };
appliquer();

// lumière selon la partie que l'on lit
const parties = $$('[data-mood]');
let humeur = '';
function ambiancer() {
  let m = 'cendre';
  parties.forEach(p => { if (p.getBoundingClientRect().top < innerHeight * .55) m = p.dataset.mood; });
  if (m === humeur) return;
  humeur = m;
  document.body.dataset.humeur = m;
}
addEventListener('scroll', ambiancer, { passive: true });

// musique selon le moment que l'on lit : le dernier repère passé donne la scène
const reperes = $$('[data-scene]');
function mettreEnScene() {
  let scene = 'ouverture';
  reperes.forEach(r => { if (r.getBoundingClientRect().top < innerHeight * .6) scene = r.dataset.scene; });
  Musique.ambiance(scene);
}
addEventListener('scroll', mettreEnScene, { passive: true });
addEventListener('resize', mettreEnScene);
mettreEnScene();
ambiancer();

// bandeaux : le dessin se trace à l'arrivée
$$('.bandeau path, .bandeau circle').forEach(el => el.setAttribute('pathLength', '1'));
$$('.bandeau, .yeux').forEach(el => io.observe(el));
