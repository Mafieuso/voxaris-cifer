/* Musique de fond originale, jouée par le navigateur (aucun fichier audio).
   Trois ambiances sur la même grille en ré mineur : cendre, braise, éteint. */
const Musique = (() => {
  const N = m => 440 * Math.pow(2, (m - 69) / 12);
  const AMBIANCES = {
    cendre: { accords: [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64], [45, 52, 57, 61]], theme: [[74, 0, 77, 0, 76, 0, 74, 69], [70, 0, 74, 0, 72, 0, 70, 65], [72, 0, 76, 0, 79, 0, 76, 72], [73, 0, 76, 0, 69, 0, 0, 0]], filtre: 950, crepite: .25 },
    braise: { accords: [[50, 57, 62, 65], [53, 60, 65, 69], [46, 53, 58, 62], [48, 55, 60, 64]], theme: [[69, 74, 77, 0, 81, 0, 77, 74], [72, 77, 81, 0, 84, 0, 81, 77], [70, 74, 77, 0, 82, 0, 77, 74], [72, 76, 79, 0, 76, 0, 72, 0]], filtre: 1500, crepite: 1 },
    eteint: { accords: [[38, 45, 50, 53], [39, 46, 51, 55], [38, 45, 50, 53], [37, 44, 49, 52]], theme: [[62, 0, 0, 0, 63, 0, 0, 0], [0, 0, 67, 0, 0, 0, 63, 0], [62, 0, 0, 0, 57, 0, 0, 0], [0, 0, 61, 0, 0, 0, 0, 0]], filtre: 520, crepite: .06 },
  };
  const MESURE = 6.4, PAS = MESURE / 8;
  let ctx, sortie, volume, filtre, salle, bruit, minuterie, ambiance = 'cendre', prochaine = 0, mesure = 0, actif = false;
  let niveau = .5, muet = false;

  function construire() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    volume = ctx.createGain(); volume.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    sortie = ctx.createAnalyser(); sortie.fftSize = 2048;
    volume.connect(comp); comp.connect(sortie); sortie.connect(ctx.destination);
    // réverbération : réponse d'une grande salle, fabriquée à partir de bruit qui s'éteint
    salle = ctx.createConvolver();
    const long = ctx.sampleRate * 3.5, ir = ctx.createBuffer(2, long, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < long; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / long, 3); }
    salle.buffer = ir;
    const retour = ctx.createGain(); retour.gain.value = .55; salle.connect(retour); retour.connect(volume);
    filtre = ctx.createBiquadFilter(); filtre.type = 'lowpass'; filtre.frequency.value = AMBIANCES[ambiance].filtre; filtre.Q.value = .4;
    filtre.connect(volume); filtre.connect(salle);
    bruit = ctx.createBuffer(1, ctx.sampleRate * .05, ctx.sampleRate);
    const b = bruit.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / b.length, 6);
  }

  function voix(freq, quand, duree, { type = 'sine', gain = .1, attaque = .02, vers = filtre, ecart = 0 } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq; o.detune.value = ecart;
    g.gain.setValueAtTime(0, quand);
    g.gain.linearRampToValueAtTime(gain, quand + attaque);
    g.gain.exponentialRampToValueAtTime(.0001, quand + duree);
    o.connect(g); g.connect(vers); o.start(quand); o.stop(quand + duree + .05);
  }
  // cloche douce : deux partiels, comme une boîte à musique
  function cloche(midi, quand) {
    voix(N(midi), quand, 2.6, { gain: .085, attaque: .008, vers: salle });
    voix(N(midi), quand, 2.2, { type: 'triangle', gain: .05, attaque: .008 });
    voix(N(midi) * 3.01, quand, .7, { gain: .012, attaque: .005, vers: salle });
  }
  function crepitement(quand, force) {
    for (let i = 0; i < 16; i++) {
      if (Math.random() > force) continue;
      const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
      s.buffer = bruit; s.playbackRate.value = .6 + Math.random();
      f.type = 'bandpass'; f.frequency.value = 900 + Math.random() * 2600;
      g.gain.value = .03 + Math.random() * .05;
      s.connect(f); f.connect(g); g.connect(volume); s.start(quand + Math.random() * MESURE);
    }
  }
  function jouerMesure(quand) {
    const a = AMBIANCES[ambiance], i = mesure % 4, accord = a.accords[i];
    filtre.frequency.setTargetAtTime(a.filtre, quand, 1.5);
    accord.forEach(m => { // nappe de cordes
      voix(N(m), quand, MESURE * 1.35, { type: 'sawtooth', gain: .022, attaque: 2.2, ecart: -7 });
      voix(N(m), quand, MESURE * 1.35, { type: 'sawtooth', gain: .022, attaque: 2.2, ecart: 7 });
    });
    voix(N(accord[0] - 12), quand, MESURE * 1.1, { gain: .13, attaque: 1.2, vers: volume }); // basse
    // le thème se tait une fois sur quatre cycles pour laisser respirer
    if (Math.floor(mesure / 4) % 4 !== 3) a.theme[i].forEach((m, p) => { if (m) cloche(m, quand + p * PAS); });
    crepitement(quand, a.crepite);
    mesure++;
  }
  function planifier() {
    while (prochaine < ctx.currentTime + 1.5) { jouerMesure(prochaine); prochaine += MESURE; }
  }
  const cible = () => muet ? 0 : niveau * niveau * 4;
  const regler = () => { if (volume) volume.gain.setTargetAtTime(actif ? cible() : 0, ctx.currentTime, .25); };

  return {
    async jouer() {
      if (!ctx) construire();
      await ctx.resume();
      if (!actif) { actif = true; prochaine = Math.max(prochaine, ctx.currentTime + .1); planifier(); minuterie = setInterval(planifier, 400); }
      regler();
    },
    pause() {
      if (!ctx || !actif) return;
      actif = false; clearInterval(minuterie); regler();
      setTimeout(() => { if (!actif) ctx.suspend(); }, 900);
    },
    volume(v) { niveau = Math.min(1, Math.max(0, v)); regler(); },
    muet(m) { muet = m; regler(); },
    ambiance(a) { if (AMBIANCES[a]) ambiance = a; },
    get enCours() { return actif; },
    // pour vérification : puissance du signal en sortie (0 = silence)
    mesurer() {
      if (!sortie) return { rms: 0, crete: 0 };
      const d = new Float32Array(sortie.fftSize); sortie.getFloatTimeDomainData(d);
      return { rms: Math.sqrt(d.reduce((s, x) => s + x * x, 0) / d.length), crete: Math.max(...d.map(Math.abs)), etat: ctx.state, ambiance };
    },
  };
})();

/* ---------- lecteur et porte d'entrée ---------- */
(() => {
  const garde = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
  let vol = Number(garde('vol') ?? 50), coupe = garde('muet') === '1';
  const lecteur = document.createElement('div');
  lecteur.id = 'lecteur';
  lecteur.innerHTML = `<button id="play" aria-label="Lire ou mettre en pause la musique">▶</button>
    <span class="egal" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
    <button id="mute" aria-label="Couper le son">🔊</button>
    <input id="vol" type="range" min="0" max="100" aria-label="Volume">`;
  document.body.append(lecteur);
  const play = lecteur.querySelector('#play'), mute = lecteur.querySelector('#mute'), curseur = lecteur.querySelector('#vol');
  curseur.value = vol;

  function peindre() {
    play.textContent = Musique.enCours ? '❚❚' : '▶';
    mute.textContent = coupe || vol === 0 ? '🔇' : vol < 45 ? '🔉' : '🔊';
    lecteur.classList.toggle('joue', Musique.enCours && !coupe && vol > 0);
    curseur.style.setProperty('--p', vol + '%');
  }
  const appliquer = () => { Musique.volume(vol / 100); Musique.muet(coupe); peindre(); };
  async function lancer() { appliquer(); await Musique.jouer(); peindre(); }

  play.onclick = async () => { if (Musique.enCours) Musique.pause(); else await lancer(); peindre(); };
  mute.onclick = () => { coupe = !coupe; garde('muet', coupe ? '1' : '0'); appliquer(); };
  curseur.oninput = () => { vol = Number(curseur.value); coupe = false; garde('vol', vol); garde('muet', '0'); appliquer(); };

  // les navigateurs n'autorisent le son qu'après un clic : on le demande à l'entrée
  const porte = document.createElement('div');
  porte.id = 'porte';
  porte.innerHTML = `<div><p class="surtitre">Yügen · Black Clover RP</p><h2>La Cendre <em>et</em> le Brasier</h2>
    <button class="btn" id="avec">Entrer avec la musique</button><button class="lien" id="sans">Entrer en silence</button></div>`;
  document.body.append(porte);
  document.body.classList.add('ferme');
  const ouvrir = () => { porte.classList.add('part'); document.body.classList.remove('ferme'); setTimeout(() => porte.remove(), 900); };
  porte.querySelector('#avec').onclick = () => { coupe = false; garde('muet', '0'); if (vol === 0) { vol = 50; curseur.value = vol; } lancer(); ouvrir(); };
  porte.querySelector('#sans').onclick = ouvrir;
  porte.querySelector('#avec').focus();
  peindre();
})();
