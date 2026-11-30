/* Musique originale, jouée par le navigateur (aucun fichier audio).
   Chaque moment du récit a sa scène : accords, thème, instruments et intensité. */
const Musique = (() => {
  const N = m => 440 * Math.pow(2, (m - 69) / 12);

  // accords réutilisés
  const Rm = [50, 57, 62, 65], Sib = [46, 53, 58, 62], Do = [48, 55, 60, 64], La = [45, 52, 57, 61],
        Fa = [53, 60, 65, 69], Solm = [43, 50, 55, 58], Mib = [39, 46, 51, 55], Re = [50, 57, 62, 66];
  const bas = a => a.map(m => m - 12);
  const _ = 0;

  /* mesure : durée en secondes · tambour : 16 pas (X fort, x faible) · volume : intensité de la scène */
  const SCENES = {
    ouverture: { nom: 'La Cendre et le Brasier', mesure: 6.4, filtre: 1100, accords: [Rm, Sib, Do, La], crepite: .25,
      theme: [[74,_,77,_,76,_,74,69], [70,_,74,_,72,_,70,65], [72,_,76,_,79,_,76,72], [73,_,76,_,69,_,_,_]] },
    diamond: { nom: 'Orveth, sous la poussière', mesure: 7.2, filtre: 800, accords: [Rm, Solm, Rm, La], vent: .3,
      theme: [[69,_,_,74,_,_,72,_], [70,_,_,_,67,_,_,_], [69,_,_,74,_,_,77,_], [76,_,_,_,73,_,_,_]] },
    chambre: { nom: 'La Chambre Blanche', mesure: 4.8, filtre: 900, accords: [bas(Rm), bas(Mib), bas(Rm), bas(La)], tictac: 1, drone: [38, 44], timbre: 'froid',
      theme: [[86,_,_,_,87,_,_,_], [_,_,82,_,_,_,_,_], [86,_,_,_,87,_,_,_], [_,_,_,_,85,_,_,_]] },
    trahison: { nom: 'Le solstice', mesure: 5.6, filtre: 750, accords: [bas(Rm), bas(Sib), bas(Solm), bas(La)], coeur: 2, drone: [26, 33], timbre: 'cor', volume: 1.1,
      theme: [[62,_,_,_,65,_,64,_], [_,_,62,_,_,_,58,_], [55,_,_,_,58,_,62,_], [61,_,_,_,_,_,_,_]] },
    reveil: { nom: 'Le cercle de pierre', mesure: 7, filtre: 1000, accords: [Rm, Mib, Rm, bas(La)], murmure: 1, drone: [38], vent: .12,
      theme: [[81,_,_,82,_,_,_,_], [_,_,79,_,_,_,75,_], [81,_,_,86,_,_,_,_], [_,_,_,85,_,_,_,_]] },
    fer: { nom: "L'éducation du fer", mesure: 4, filtre: 1000, accords: [Rm, Rm, Sib, La], tambour: 'X..x..x.X..x.xx.', timbre: 'cor',
      theme: [[62,_,62,_,65,_,62,_], [_,_,_,_,_,_,_,_], [58,_,58,_,62,_,65,_], [61,_,_,_,57,_,_,_]] },
    defi: { nom: 'Le jour du refus', mesure: 4, filtre: 2000, accords: [Rm, Sib, Fa, La], tambour: 'X..xX..xX.x.XxXx', crepite: 1, ostinato: 1, timbre: 'cor', impact: 1, volume: 1.15,
      theme: [[62,_,_,65,69,_,_,_], [70,_,_,69,65,_,_,_], [65,_,_,69,72,_,_,_], [73,_,_,_,76,_,81,_]] },
    neige: { nom: 'La neige', mesure: 7.6, filtre: 900, accords: [Rm, Fa, Sib, La], vent: 1,
      theme: [[81,_,_,_,_,_,77,_], [_,_,_,_,84,_,_,_], [82,_,_,_,_,_,77,_], [_,_,76,_,_,_,_,_]] },
    amour: { nom: "L'anneau de braise", mesure: 6.4, filtre: 1800, accords: [Fa, Do, Rm, Sib], crepite: .8, arpege: 1,
      theme: [[81,_,_,77,79,_,81,_], [84,_,_,_,79,_,76,_], [77,_,_,81,86,_,84,_], [82,_,81,_,77,_,_,_]] },
    combat: { nom: 'Diamond passe la frontière', mesure: 3.2, filtre: 1700, accords: [Rm, Rm, Sib, La], tambour: 'X.xxX.xxX.xxXxXx', ostinato: 2, drone: [38], timbre: 'cor', impact: 1, volume: 1.15,
      theme: [[74,_,_,_,77,_,_,_], [76,_,74,_,_,_,_,_], [70,_,_,_,74,_,77,_], [76,_,_,_,73,_,76,_]] },
    sacrifice: { nom: 'Le Dernier Brasier', mesure: 4.4, filtre: 3200, accords: [Sib, Do, Rm, Re], tambour: 'X.......X...X.X.', crepite: 1, ostinato: 1, timbre: 'choeur', cloches: 1, impact: 2, volume: 1.3,
      theme: [[74,_,_,_,77,_,_,_], [79,_,_,_,76,_,_,_], [81,_,_,_,86,_,_,_], [90,_,_,_,_,_,_,_]] },
    vide: { nom: 'Trois jours', mesure: 8, filtre: 500, accords: [bas(Rm), bas(Rm), bas(Solm), bas(Rm)], nappe: .45, vent: .45, coeur: 1, volume: .85,
      theme: [[74,_,_,_,_,_,_,_], [_,_,_,_,_,_,_,_], [70,_,_,_,_,_,_,_], [_,_,_,_,_,_,_,_]] },
    demon: { nom: "L'Éteigneur d'Aubes", mesure: 6, filtre: 650, accords: [bas(Rm), [26, 32, 38, 44], bas(Mib), [25, 31, 37, 43]], drone: [26, 32], murmure: .8, coeur: 1, timbre: 'choeur', impact: 2, tambour: 'X...............', volume: 1.2,
      theme: [[50,_,_,_,_,_,_,_], [_,_,_,_,56,_,_,_], [51,_,_,_,_,_,_,_], [49,_,_,_,_,_,_,_]] },
    retour: { nom: "L'éveil", mesure: 6.8, filtre: 1500, accords: [Sib, Fa, Solm, Re], crepite: .35, arpege: 1,
      theme: [[74,_,_,_,77,_,_,_], [81,_,_,79,77,_,_,_], [74,_,_,_,79,_,82,_], [81,_,_,_,78,_,_,_]] },
    trone: { nom: 'La Purge', mesure: 4.8, filtre: 2000, accords: [Rm, Sib, Solm, La], tambour: 'X...x.x.X...x.xx', ostinato: 1, timbre: 'cor', drone: [38], impact: 1, volume: 1.15,
      theme: [[62,_,69,_,_,_,74,_], [70,_,_,_,65,_,_,_], [67,_,70,_,_,_,74,_], [73,_,_,_,76,_,_,_]] },
    souverain: { nom: 'Le Souverain', mesure: 6.4, filtre: 1200, accords: [Rm, Solm, Sib, La], tambour: 'X.......x.......', timbre: 'choeur', crepite: .1,
      theme: [[62,_,_,_,65,_,_,_], [67,_,_,_,_,_,62,_], [65,_,_,_,70,_,_,_], [69,_,_,_,_,_,_,_]] },
    miroir: { nom: 'La démone aux miroirs', mesure: 5.6, filtre: 2200, accords: [Rm, Mib, La, Rm], murmure: .5, miroir: 1,
      theme: [[81,_,85,_,82,_,_,_], [87,_,_,82,_,79,_,_], [85,_,81,_,76,_,73,_], [74,_,_,_,80,_,81,_]] },
    carnet: { nom: 'La dernière page', mesure: 7.4, filtre: 1600, accords: [Rm, Fa, Sib, Do], crepite: .5, arpege: 1, nappe: .8,
      theme: [[74,_,_,77,81,_,_,_], [84,_,81,_,77,_,_,_], [82,_,_,81,77,_,74,_], [76,_,_,_,79,_,_,_]] },
  };

  let ctx, sortie, volume, salle, clic, blanc, minuterie, attente, bus = null;
  let voulue = 'ouverture', prochaine = 0, mesure = 0, actif = false, niveau = .5, muet = false, ecoute = () => {};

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
    clic = ctx.createBuffer(1, ctx.sampleRate * .05, ctx.sampleRate);
    const b = clic.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / b.length, 6);
    blanc = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const w = blanc.getChannelData(0); for (let i = 0; i < w.length; i++) w[i] = Math.random() * 2 - 1;
  }

  /* chaque scène a son propre circuit : on fond l'ancien pendant que le nouveau monte */
  function ouvrirBus(nom) {
    const s = SCENES[nom], t = ctx.currentTime;
    const sec = ctx.createGain(), echo = ctx.createGain(), filtre = ctx.createBiquadFilter();
    filtre.type = 'lowpass'; filtre.frequency.value = s.filtre; filtre.Q.value = .4;
    sec.connect(volume); echo.connect(salle); filtre.connect(sec); filtre.connect(echo);
    [sec, echo].forEach(g => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(s.volume || 1, t + .8); });
    return { nom, s, sec, echo, filtre };
  }
  function fermerBus(b) {
    const t = ctx.currentTime;
    [b.sec, b.echo].forEach(g => { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 1.8); });
    setTimeout(() => { b.sec.disconnect(); b.echo.disconnect(); }, 12000);
  }

  function voix(freq, quand, duree, { type = 'sine', gain = .1, attaque = .02, vers = bus.filtre, ecart = 0, fin = 0 } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, quand); o.detune.value = ecart;
    if (fin) o.frequency.exponentialRampToValueAtTime(fin, quand + duree * .6);
    g.gain.setValueAtTime(0, quand);
    g.gain.linearRampToValueAtTime(gain, quand + attaque);
    g.gain.exponentialRampToValueAtTime(.0001, quand + duree);
    o.connect(g); g.connect(vers); o.start(quand); o.stop(quand + duree + .05);
  }
  function souffle(quand, duree, { freq = 800, q = 1, gain = .1, attaque = .02, vers = bus.sec, glisse = 0 } = {}) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = blanc; s.loop = true; f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(freq, quand);
    if (glisse) f.frequency.exponentialRampToValueAtTime(glisse, quand + duree);
    g.gain.setValueAtTime(0, quand);
    g.gain.linearRampToValueAtTime(gain, quand + attaque);
    g.gain.exponentialRampToValueAtTime(.0001, quand + duree);
    s.connect(f); f.connect(g); g.connect(vers); s.start(quand, Math.random()); s.stop(quand + duree + .05);
  }

  /* ---------- instruments ---------- */
  const INSTRUMENTS = {
    cloche(m, t) { // boîte à musique
      voix(N(m), t, 2.6, { gain: .085, attaque: .008, vers: bus.echo });
      voix(N(m), t, 2.2, { type: 'triangle', gain: .05, attaque: .008, vers: bus.sec });
      voix(N(m) * 3.01, t, .7, { gain: .012, attaque: .005, vers: bus.echo });
    },
    froid(m, t) { // métal d'atelier
      voix(N(m), t, 1.4, { gain: .045, attaque: .003, vers: bus.echo });
      voix(N(m) * 2.76, t, .5, { gain: .018, attaque: .003, vers: bus.echo });
    },
    cor(m, t, pas) { // cuivres
      [-9, 9].forEach(e => voix(N(m), t, pas * 2.6, { type: 'sawtooth', gain: .06, attaque: .12, ecart: e }));
      voix(N(m - 12), t, pas * 2.6, { type: 'square', gain: .022, attaque: .14 });
    },
    choeur(m, t, pas) { // voix lointaines
      [700, 1150].forEach((formant, i) => {
        const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = formant; f.Q.value = 4; f.connect(bus.sec); f.connect(bus.echo);
        [m, m + 12].forEach(n => [-11, 10].forEach(e => voix(N(n), t, pas * 4.2, { type: 'sawtooth', gain: i ? .045 : .075, attaque: .55, ecart: e, vers: f })));
      });
    },
  };
  const tambour = (t, force) => {
    voix(115, t, .55, { gain: .34 * force, attaque: .004, vers: bus.sec, fin: 42 });
    souffle(t, .12, { freq: 190, q: .8, gain: .22 * force, attaque: .002 });
    if (force === 1) souffle(t, .5, { freq: 400, q: .5, gain: .05, attaque: .004, vers: bus.echo });
  };
  const battement = t => [[0, 1], [.27, .7]].forEach(([d, f]) => voix(72, t + d, .32, { gain: .3 * f, attaque: .006, vers: bus.sec, fin: 40 }));
  const impact = (t, force) => { // choc d'entrée des grands moments
    souffle(t, 1.1, { freq: 200, glisse: 3500, q: 1.2, gain: .05 * force, attaque: 1 });
    voix(90, t + 1.05, 3, { gain: .28 * force, attaque: .01, vers: bus.sec, fin: 30 });
    souffle(t + 1.05, 2.5, { freq: 300, q: .4, gain: .09 * force, attaque: .01, vers: bus.echo });
  };

  function jouerMesure(t) {
    const s = bus.s, i = mesure % 4, accord = s.accords[i], D = s.mesure, pas = D / 8;
    accord.forEach(m => [-7, 7].forEach(e => voix(N(m), t, D * 1.35, { type: 'sawtooth', gain: .022 * (s.nappe || 1), attaque: Math.min(2.2, D * .35), ecart: e })));
    voix(N(accord[0] - 12), t, D * 1.1, { gain: .12 * (s.nappe || 1), attaque: Math.min(1.2, D * .2), vers: bus.sec }); // basse
    (s.drone || []).forEach(m => {
      voix(N(m), t, D * 1.4, { type: 'sawtooth', gain: .05, attaque: D * .4, ecart: -14 });
      voix(N(m), t, D * 1.4, { gain: .07, attaque: D * .4, ecart: 9, vers: bus.sec });
    });
    // le thème se tait une fois sur cinq cycles pour laisser respirer
    if (Math.floor(mesure / 4) % 5 !== 4) s.theme[i].forEach((m, p) => {
      if (!m) return;
      INSTRUMENTS[s.timbre || 'cloche'](m, t + p * pas, pas);
      if (s.cloches) INSTRUMENTS.cloche(m + 12, t + p * pas);
      if (s.miroir) INSTRUMENTS.cloche(m - 5, t + p * pas + pas * .6); // le reflet répond en retard
    });
    if (s.arpege) for (let p = 0; p < 16; p++) voix(N(accord[[0, 1, 2, 3, 2, 1][p % 6]] + 12), t + p * D / 16, 1.1, { type: 'triangle', gain: .034, attaque: .006, vers: bus.sec });
    if (s.ostinato) { const n = 8 * s.ostinato; for (let p = 0; p < n; p++) voix(N(accord[p % 4 === 2 ? 1 : 0]), t + p * D / n, D / n * .9, { type: 'sawtooth', gain: p % 4 ? .035 : .06, attaque: .008 }); }
    if (s.tambour) [...s.tambour].forEach((c, p) => { if (c !== '.') tambour(t + p * D / 16, c === 'X' ? 1 : .5); });
    if (s.coeur) for (let k = 0; k < s.coeur * 3; k++) battement(t + k * D / (s.coeur * 3));
    if (s.tictac) for (let p = 0; p < 8; p++) souffle(t + p * pas, .05, { freq: p % 2 ? 2600 : 3800, q: 9, gain: .12, attaque: .002 });
    if (s.vent) for (let k = 0; k < 2; k++) souffle(t + k * D / 2, D * .75, { freq: 320 + Math.random() * 300, glisse: 500 + Math.random() * 700, q: 2.5, gain: .11 * s.vent, attaque: D * .3 });
    if (s.murmure) for (let k = 0; k < 9; k++) if (Math.random() < s.murmure * .7) souffle(t + Math.random() * D, .18 + Math.random() * .4, { freq: 900 + Math.random() * 1700, q: 7, gain: .1, attaque: .08, vers: bus.echo });
    if (s.crepite) for (let k = 0; k < 16; k++) {
      if (Math.random() > s.crepite) continue;
      const src = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
      src.buffer = clic; src.playbackRate.value = .6 + Math.random();
      f.type = 'bandpass'; f.frequency.value = 900 + Math.random() * 2600;
      g.gain.value = .03 + Math.random() * .05;
      src.connect(f); f.connect(g); g.connect(bus.sec); src.start(t + Math.random() * D);
    }
    mesure++;
  }
  function basculer() {
    if (bus) fermerBus(bus);
    bus = ouvrirBus(voulue);
    mesure = 0;
    prochaine = ctx.currentTime + .08;
    if (bus.s.impact) { impact(prochaine, bus.s.impact === 2 ? 1 : .6); prochaine += 1.05; }
    planifier();
  }
  function planifier() {
    if (prochaine < ctx.currentTime) prochaine = ctx.currentTime + .05;
    while (prochaine < ctx.currentTime + 1.5) { jouerMesure(prochaine); prochaine += bus.s.mesure; }
  }
  const cible = () => muet ? 0 : niveau * niveau * 3.5;
  const regler = () => { if (volume) volume.gain.setTargetAtTime(actif ? cible() : 0, ctx.currentTime, .25); };

  return {
    async jouer() {
      if (!ctx) construire();
      await ctx.resume();
      if (!actif) { actif = true; basculer(); minuterie = setInterval(planifier, 300); }
      regler();
    },
    pause() {
      if (!ctx || !actif) return;
      actif = false; clearInterval(minuterie); clearTimeout(attente); regler();
      setTimeout(() => { if (!actif) ctx.suspend(); }, 900);
    },
    volume(v) { niveau = Math.min(1, Math.max(0, v)); regler(); },
    muet(m) { muet = m; regler(); },
    ambiance(nom) {
      if (!SCENES[nom] || nom === voulue) return;
      voulue = nom; ecoute(SCENES[nom].nom);
      // petite attente : un défilement rapide ne déclenche pas toutes les scènes traversées
      clearTimeout(attente);
      attente = setTimeout(() => { if (actif && bus.nom !== voulue) basculer(); }, 650);
    },
    surScene(f) { ecoute = f; f(SCENES[voulue].nom); },
    get enCours() { return actif; },
    get scenes() { return Object.keys(SCENES); },
    // pour vérification : puissance du signal en sortie (0 = silence)
    mesurer() {
      if (!sortie) return { rms: 0, crete: 0 };
      const d = new Float32Array(sortie.fftSize); sortie.getFloatTimeDomainData(d);
      return { rms: Math.sqrt(d.reduce((s, x) => s + x * x, 0) / d.length), crete: Math.max(...d.map(Math.abs)), etat: ctx.state, scene: bus && bus.nom };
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
    <input id="vol" type="range" min="0" max="100" aria-label="Volume">
    <span class="scene" aria-live="polite"></span>`;
  document.body.append(lecteur);
  const play = lecteur.querySelector('#play'), mute = lecteur.querySelector('#mute'), curseur = lecteur.querySelector('#vol');
  curseur.value = vol;
  Musique.surScene(nom => { lecteur.querySelector('.scene').textContent = '♪ ' + nom; });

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
