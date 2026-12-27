'use strict';
/* Alle Klänge werden im Browser erzeugt. Es gibt keine Tondateien und damit keine fremden Rechte. */
const Ton = {
  ctx: null, an: true, gefahr: false, naechste: 0, schlag: 0,
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try {
      this.ctx = new A(); this.aus = this.ctx.createGain(); this.aus.gain.value = this.an ? 0.5 : 0; this.aus.connect(this.ctx.destination);
      this.naechste = this.ctx.currentTime + 0.2;
      setInterval(() => this.musik(), 120);
    } catch (e) { this.ctx = null; }
  },
  schalte(an) { this.an = an; if (this.ctx) this.aus.gain.setTargetAtTime(an ? 0.5 : 0, this.ctx.currentTime, 0.05); },
  /* Verstärker, der bei null anfängt. Ohne das rutscht am Anfang ein Abtastwert in voller Lautstärke durch, und es knackt. */
  stumm() { const g = this.ctx.createGain(); g.gain.value = 0; return g; },
  note(f, wann, dauer, laut, form = 'sine', ziel = 0) {
    if (!this.ctx || !this.an) return;
    const o = this.ctx.createOscillator(), g = this.stumm();
    o.type = form; o.frequency.setValueAtTime(f, wann); if (ziel) o.frequency.exponentialRampToValueAtTime(ziel, wann + dauer);
    g.gain.setValueAtTime(0.0001, wann); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, laut * this.fern), wann + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, wann + dauer);
    o.connect(g); g.connect(this.aus); o.start(wann); o.stop(wann + dauer + 0.02);
  },
  /* ---------- Musik ----------
     Ein kleiner Takt-Automat: 16 Schritte je Takt, 8 Takte je Abschnitt. Die Melodien werden gewürfelt, es wird nichts nachgespielt.
     energie 0 = ruhig, 0.5 = etwas liegt in der Luft, 1 = Gefahr. Damit steigen Tempo, Schlagzeug, Bass und Helligkeit. */
  energie: 0, spannung: false, ruheBis: 0, bpm: 92, takt: 0, abschnitt: null, wild: false,
  mischpult() {
    const c = this.ctx; if (this.pult === c) return; this.pult = c;
    const presse = c.createDynamicsCompressor(); presse.threshold.value = -16; presse.ratio.value = 5; presse.connect(this.aus);
    this.m = c.createGain(); this.m.gain.value = 0.8; this.m.connect(presse);
    this.bassF = c.createBiquadFilter(); this.bassF.type = 'lowpass'; this.bassF.frequency.value = 420; this.bassF.Q.value = 3; this.bassF.connect(this.m);
    this.hellF = c.createBiquadFilter(); this.hellF.type = 'lowpass'; this.hellF.frequency.value = 1500; this.hellF.connect(this.m);
    this.echo = c.createDelay(1); this.echo.delayTime.value = 0.36; const zurueck = c.createGain(); zurueck.gain.value = 0.34; const e = c.createGain(); e.gain.value = 0.32; this.hellF.connect(e); e.connect(this.echo); this.echo.connect(zurueck); zurueck.connect(this.echo); this.echo.connect(this.m);
    const n = Math.floor(c.sampleRate * 0.5), b = this.rausch = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  },
  hz: n => 440 * Math.pow(2, (n - 69) / 12),
  ton(n, t, dauer, laut, form, ziel, weich = 0.006, verstimmt = 0) {
    const c = this.ctx, o = c.createOscillator(), g = this.stumm(); o.type = form; o.frequency.value = this.hz(n); o.detune.value = verstimmt;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + weich); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer); o.connect(g); g.connect(ziel); o.start(t); o.stop(t + dauer + 0.02);
  },
  zisch(t, dauer, laut, art, f) {
    const c = this.ctx, q = c.createBufferSource(), g = this.stumm(), k = c.createBiquadFilter(); q.buffer = this.rausch; q.loop = dauer > 0.45; k.type = art; k.frequency.value = f; g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer); q.connect(k); k.connect(g); g.connect(this.m); q.start(t, q.loop ? 0 : Math.random() * (0.5 - dauer)); q.stop(t + dauer + 0.02);
  },
  bumm(t, laut) { const c = this.ctx, o = c.createOscillator(), g = this.stumm(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.1); g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); o.connect(g); g.connect(this.m); o.start(t); o.stop(t + 0.24); },
  klatsch(t, laut) { this.zisch(t, 0.15, laut, 'bandpass', 1900); this.ton(55, t, 0.09, laut * 0.6, 'triangle', this.m); },
  /* Neuer Abschnitt: andere Akkorde, neues Motiv, mal voller, mal luftiger */
  wuerfle() {
    const w = l => l[Math.floor(Math.random() * l.length)], P = [57, 60, 62, 64, 67, 69, 72, 74], alt = this.abschnitt;
    const motiv = () => { let q = 2 + Math.floor(Math.random() * 4); return w(['x..x..x...x.x...', 'x...x.x...x..x..', '..x.x..x..x.....', 'x.x...x.x..x....', 'x..x....x..x..x.']).split('').map(z => z === '.' ? 0 : P[q = Math.max(0, Math.min(7, q + w([-2, -1, -1, 1, 1, 2])))] + 12); }, a = motiv(), b = motiv();
    this.abschnitt = { akkorde: w([[57, 53, 60, 55], [57, 60, 55, 62], [53, 55, 57, 52], [62, 57, 53, 55]]), motive: [a, b, a, motiv()], art: alt && alt.art === 'luftig' ? 'voll' : w(['voll', 'voll', 'luftig']), bass: w(['x..x..x.x..x..x.', 'x.....x.x..x....', 'x..x...xx.x.....']), arp: w([[0, 7, 12, 7], [0, 3, 7, 12], [12, 7, 3, 7]]) };
  },
  /* Spielt einen Schritt zur Zeit t und liefert dessen Länge */
  schritt(t) {
    this.mischpult(); const ruhig = typeof pause !== 'undefined' && (pause || fensterOffen); if (this.gefahr && !ruhig) this.ruheBis = t + 5;
    const ziel = ruhig ? 0 : t < this.ruheBis ? 1 : this.spannung ? 0.5 : 0, d = ziel - this.energie; this.energie += Math.abs(d) < 0.02 ? d : d * (d > 0 ? 0.22 : 0.035); const E = this.energie;
    /* Eine Gefahr beginnt: sofort neuer Takt mit einem Schlag */
    if (E > 0.7 && !this.wild) { this.wild = true; this.schlag = 0; this.takt = 0; this.bumm(t, 0.5); this.zisch(t, 1.3, 0.13, 'highpass', 4200); this.ton(33, t, 1.4, 0.2, 'sawtooth', this.bassF); } else if (E < 0.35 && this.wild) { this.wild = false; this.schlag = 0; this.takt = 0; this.wuerfle(); }
    this.bpm = 92 + 26 * E; const sech = 15 / this.bpm, s = this.schlag % 16, W = this.wild; if (s === 0 && this.takt % 8 === 0 || !this.abschnitt) this.wuerfle();
    this.bassF.frequency.setTargetAtTime(420 + 1100 * E, t, 0.1); this.hellF.frequency.setTargetAtTime(1500 + 3200 * E, t, 0.1); this.echo.delayTime.setTargetAtTime(Math.min(0.9, sech * 3), t, 0.4);
    const A = this.abschnitt, k = this.takt % 4, g = (W ? [57, 57, 53, 52] : A.akkorde)[k], dur = g === 53 || g === 55 || g === 60 || (W && g === 52), dritte = dur ? 4 : 3, voll = W || A.art === 'voll' || E > 0.3, h = this.hellF, z = t + (s % 2 && !W ? sech * 0.16 : 0);
    /* Fläche */
    if (s === 0) for (const [i, q] of [0, dritte, 7].entries()) this.ton(g + q, t, sech * 16.5, 0.03, 'triangle', h, sech * 3, i * 5 - 5);
    /* Schlagzeug */
    if (W) {
      if (s % 4 === 0 || (s === 14 && k % 2)) this.bumm(z, 0.42); if (s % 8 === 4) this.klatsch(z, 0.24); if (s % 2 === 0) this.zisch(z, s % 4 === 2 ? 0.09 : 0.035, s % 4 === 2 ? 0.07 : 0.035, 'highpass', 7000); if (k === 3 && s >= 12) this.klatsch(z, 0.1 + (s - 12) * 0.05);
      if (s % 2 === 0) this.ton(g - 24 + (s % 4 === 2 ? 12 : 0), z, sech * 1.7, 0.19, 'sawtooth', this.bassF);
      const o = g === 52 ? [0, 4, 7, 12, 10, 7, 4, 7] : [0, 7, 12, 7, dritte + 12, 12, 7, 12]; this.ton(g + 12 + o[s % 8], z, sech * 1.5, s % 4 ? 0.035 : 0.06, 'square', h);
      if ('x..x..x.........'[s] === 'x' && this.takt % 2 === 0) for (const q of [0, dritte, 7]) this.ton(g + 12 + q, z, sech * 2.2, 0.042, 'sawtooth', h, 0.006, q); if (this.takt % 8 >= 4 && A.motive[k][s]) this.ton(A.motive[k][s], z, sech * 2.4, 0.065, 'sawtooth', h);
    } else {
      if (voll) { if (s === 0 || s === 10 || (s === 7 && k % 2)) this.bumm(z, 0.3); if (s % 8 === 4) this.klatsch(z, 0.1 + 0.08 * E); if (s % 2 === 0 || Math.random() < 0.2 + E) this.zisch(z, 0.035, s % 4 === 2 ? 0.04 : 0.018, 'highpass', 7500); if (k === 3 && this.takt % 8 === 7 && s > 12) this.klatsch(z, 0.08); }
      if (A.bass[s] === 'x' && (voll || s === 0 || s === 8)) this.ton(g - 24 + (s === 14 ? 7 : 0), z, sech * 2.6, 0.17, 'triangle', this.bassF);
      if (s % 2 === 0) { const q = A.arp[s / 2 % 4]; this.ton(g + 12 + (q === 3 ? dritte : q), z, sech * 2, s % 4 ? 0.028 : 0.042, 'triangle', h); }
      const n = A.motive[k][s]; if (n && (this.takt % 8 >= 2 || !voll)) { this.ton(n, z, sech * 3.4, 0.08, 'sine', h); this.ton(n + 12, z, sech * 1.2, 0.022, 'triangle', h); }
    }
    if (++this.schlag % 16 === 0) { this.schlag = 0; this.takt++; } return sech;
  },
  musik() {
    if (!this.an || !this.ctx || this.ctx.state !== 'running' || document.hidden) return;
    const jetzt = this.ctx.currentTime; if (this.naechste < jetzt) this.naechste = jetzt + 0.05;
    while (this.naechste < jetzt + 0.3) this.naechste += this.schritt(this.naechste);
  },
  /* Geräusch an einem Ort auf der Karte: nur hörbar, wenn man herangezoomt ist und die Stelle im Bild liegt */
  fern: 1, naehe: () => clamp((cam.z - 0.95) / 1.5, 0, 1),
  vor(art, x, y) { const p = schirm(x, y, 0), n = this.naehe(); if (n < 0.05 || p[2] >= 1 || p[0] < 0 || p[1] < 0 || p[0] > vw || p[1] > vh) return; this.fern = 0.35 + 0.65 * n; this.spiel(art); this.fern = 1; },
  spiel(art) {
    if (!this.ctx || !this.an) return; const t = this.ctx.currentTime;
    if (art === 'grab') this.note(150, t, 0.09, 0.12, 'triangle', 70);
    else if (art === 'tipp') this.note(520, t, 0.07, 0.10, 'sine', 700);
    else if (art === 'los') { this.note(392, t, 0.1, 0.12); this.note(587, t + 0.08, 0.14, 0.12); }
    else if (art === 'futter') { this.note(659, t, 0.1, 0.10); this.note(880, t + 0.07, 0.16, 0.10); }
    else if (art === 'ei') this.note(330, t, 0.18, 0.13, 'sine', 495);
    else if (art === 'schluepf') [523, 659, 784].forEach((f, i) => this.note(f, t + i * 0.06, 0.16, 0.09));
    else if (art === 'nein') this.note(200, t, 0.18, 0.13, 'triangle', 140);
    else if (art === 'biss') this.note(240, t, 0.08, 0.10, 'square', 90);
    else if (art === 'alarm') [0, 0.18, 0.36].forEach(d => this.note(311, t + d, 0.13, 0.14, 'triangle'));
    else if (art === 'sieg') [392, 523, 659, 784, 1047].forEach((f, i) => this.note(f, t + i * 0.12, 0.4, 0.13));
    else if (art === 'ende') [330, 294, 247, 196].forEach((f, i) => this.note(f, t + i * 0.2, 0.4, 0.12, 'triangle'));
  }
};
