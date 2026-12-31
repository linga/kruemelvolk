/* Erzeugt aus musik.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* ================= Musik =================
   Alle Stücke sind für Krümelvolk geschrieben, alle Instrumente werden im Browser berechnet. Keine Tondateien, keine fremden Rechte.
   Melodien stehen als Tonstufen: „5:2“ = fünfte Stufe, zwei Achtel lang. + eine Oktave höher, - eine tiefer, r = Pause, | = Taktstrich.
   Weil es Stufen sind, passt dieselbe Melodie in jede Tonart: Das Krümelvolk-Lied kommt in jedem Stück wieder, bei Gefahr klingt eine eigene, dunklere Melodie. */
const LIED = {
  a: ['5:2 3:2 5:3 6:1 | 5:4 3:4 | 1:2 2:2 3:4 | 2:6 r:2 | 6:2 4:2 6:3 1+:1 | 6:4 5:4 | 3:2 2:2 1:4 | 1:6 r:2', [1, 6, 4, 5, 4, 1, 4, 1]],
  b: ['1+:4 6:4 | 5:6 r:2 | 6:4 4:4 | 3:6 r:2 | 4:2 5:2 6:4 | 5:4 3:4 | 2:4 3:2 2:2 | 1:6 r:2', [4, 1, 2, 6, 4, 1, 5, 1]]
};
const SKALA = { dur: [0, 2, 4, 5, 7, 9, 11], mixo: [0, 2, 4, 5, 7, 9, 10], dorisch: [0, 2, 3, 5, 7, 9, 10], moll: [0, 2, 3, 5, 7, 8, 10] };
/* Ruhige Musik: ein Akkord je Takt (etwa vier Sekunden), weiche Klangflächen, wenige Töne, lange Pausen, kein Schlagzeug.
   begl: Begleitung, Ziffern sind Akkordtöne (0 Grundton, 1 Terz, 2 Quinte, 3 Oktave, 4 Terz darüber). Manche Töne bleiben zufällig weg, dann klingt es nie ganz gleich. */
const FORM = ['luft', 'eigen', 'luft', 'lied', 'luft2', 'eigen', 'luft', 'liedB', 'luft2'];
const STUECK = {
  titel: { w: 62, sk: 'dur', bpm: 62, solo: 'klavier', begl: '0...2...4...2...', form: ['luft', 'lied', 'luft2', 'liedB', 'luft', 'lied'] },
  weg: { w: 65, sk: 'dur', bpm: 62, solo: 'klavier', begl: '0...2...4.......',
    a: ['3:4 5:4 | 6:6 r:2 | 5:4 3:4 | 2:6 r:2 | 3:4 5:4 | 1+:4 6:4 | 5:2 3:2 2:4 | 1:6 r:2', [1, 4, 1, 5, 6, 4, 5, 1]] },
  wald: { w: 62, sk: 'dorisch', bpm: 56, solo: 'floete', begl: '0.......2.......',
    a: ['5:6 4:2 | 3:6 r:2 | 4:4 6:4 | 5:6 r:2 | 8:6 7:2 | 6:4 4:4 | 4:4 2:4 | 1:6 r:2', [1, 3, 4, 1, 1, 4, 7, 1]] },
  blatt: { w: 65, sk: 'dur', bpm: 64, solo: 'holz', begl: '0...2.......3...',
    a: ['5:3 3:1 1:4 | 2:3 5:1 2:4 | 3:3 1:1 6-:4 | 1:6 r:2 | 5:3 3:1 5:4 | 6:3 5:1 3:4 | 2:4 3:2 2:2 | 1:6 r:2', [1, 5, 6, 4, 1, 6, 5, 1]] },
  schnapp: { w: 59, sk: 'moll', bpm: 58, solo: 'klavier', begl: '0.......2...4...',
    a: ['1:2 3:2 5:4 | 6:4 3:4 | 5:4 3:4 | 2:6 r:2 | 1:2 3:2 5:4 | 4:4 6:4 | 5:4 2:4 | 1:6 r:2', [1, 6, 3, 7, 1, 4, 5, 1]] },
  weber: { w: 62, sk: 'dur', bpm: 58, solo: 'glocke', begl: '0...1...2...4...',
    a: ['5:4 3:4 | 6:6 r:2 | 5:4 1+:4 | 6:6 r:2 | 4:4 6:4 | 5:4 3:4 | 2:4 5:4 | 1:6 r:2', [1, 6, 1, 4, 4, 1, 5, 1]] },
  nacht: { w: 57, sk: 'moll', bpm: 52, solo: 'glocke', begl: '0...............', form: ['luft2', 'eigen', 'luft2', 'luft2', 'lied', 'luft2'],
    a: ['5:8 | 3:6 r:2 | 6:8 | 5:6 r:2 | 4:8 | 3:6 r:2 | 2:8 | 1:6 r:2', [1, 3, 4, 1, 4, 6, 5, 1]] },
  nest: { w: 60, sk: 'dur', bpm: 54, solo: 'holz', begl: '0.......4.......', form: ['luft2', 'lied', 'luft2', 'liedB'] }
};
const KAMPFLIED = ['1:6 2:2 | 3:8 | 6:6 5:2 | 5:8 | 4:6 3:2 | 3:4 1:4 | 2:4 4:4 | 5:8', [1, 6, 4, 1, 4, 6, 2, 5]];

/* Instrumente: jeder Ton wird einmal berechnet und dann in passender Höhe abgespielt. Das spart auf dem Handy viel Rechenzeit. */
const Klangbau = {
  R: 24000, lager: {},
  tafel(p) { const n = 1024, t = new Float32Array(n + 1); for (let i = 0; i <= n; i++) for (let k = 0; k < p.length; k++) t[i] += p[k] * Math.sin(TAU * i * (k + 1) / n); return t; },
  welle(o, t, f, laut, ph, beben) { let p = ph; const R = this.R; for (let i = 0; i < o.length; i++) { const q = p * 1024, j = q | 0; o[i] += (t[j] + (t[j + 1] - t[j]) * (q - j)) * laut(i / R); p += f * (beben ? 1 + beben(i / R) : 1) / R; p -= p | 0; } },
  BAU: {
    /* Zupfsaite: ein Rauschen läuft im Kreis und wird dabei immer weicher (Karplus und Strong) */
    zupf(K, f) { const R = K.R, o = new Float32Array(R * 1.9 | 0), P = R / f - .5, N = P | 0, a = P - N, s = new Float32Array(N + 2); let l = 0, m = 0; for (let i = 0; i < s.length; i++) { l += (Math.random() * 2 - 1 - l) * .55; s[i] = l; m += l / s.length; } for (let i = 0; i < s.length; i++) s[i] -= m; const d = Math.pow(.001, 1 / (f * 1.7)); for (let i = 0; i < o.length; i++) { const A = i > N ? o[i - N] : s[i % s.length] * (i <= N ? 1 : 0), B = i > N + 1 ? o[i - N - 1] : i <= N ? A : 0, C = i > N + 2 ? o[i - N - 2] : B; o[i] = i <= N ? A : d * (.5 * (A * (1 - a) + B * a) + .5 * (B * (1 - a) + C * a)); } return o; },
    holz(K, f) { const o = new Float32Array(K.R * .9 | 0), t = K.tafel([1]); K.welle(o, t, f, x => Math.exp(-x * 5.5), 0); K.welle(o, t, Math.min(f * 3.93, 9000), x => .28 * Math.exp(-x * 17), 0); K.welle(o, t, Math.min(f * 9.2, 10500), x => .1 * Math.exp(-x * 45), 0); return o; },
    glocke(K, f) { const o = new Float32Array(K.R * 2.2 | 0), t = K.tafel([1, .12]); K.welle(o, t, f, x => Math.exp(-x * 2.4), 0); K.welle(o, t, Math.min(f * 2.01, 9000), x => .22 * Math.exp(-x * 3.5), 0); K.welle(o, t, Math.min(f * 5.42, 10500), x => .13 * Math.exp(-x * 11), 0); return o; },
    floete(K, f) { const o = new Float32Array(K.R * 3 | 0), t = K.tafel([1, .22, .1, .03]); K.welle(o, t, f, x => 1 - .1 * Math.sin(x * 33) * Math.min(1, x * 2), 0, x => .0045 * Math.sin(x * 33) * Math.max(0, Math.min(1, x * 2.5 - .5))); let a = 0, b = 0; const w = Math.min(.9, TAU * f * 1.5 / K.R); for (let i = 0; i < o.length; i++) { a += (Math.random() * 2 - 1 - a) * w; b += (a - b) * w * .3; o[i] += (a - b) * (.05 + .16 * Math.exp(-i / K.R * 14)); } return o; },
    streich(K, f) { const o = new Float32Array(K.R * 4.4 | 0), n = Math.min(14, Math.floor(9000 / f)), t = K.tafel(Array.from({ length: n }, (_, k) => 1 / (k + 1) * Math.exp(-k * f / 1500))); for (const [d, v] of [[-.006, 4.7], [-.0025, 5.6], [.001, 5.1], [.004, 6.2], [.007, 4.9]]) K.welle(o, t, f * (1 + d), () => .3, Math.random(), x => .0022 * Math.sin(x * v * TAU + d * 900)); return o; },
    /* Klangfläche: wenige Obertöne, langsam schwebend, ganz ohne Schärfe */
    flaeche(K, f) { const o = new Float32Array(K.R * 7 | 0), t = K.tafel([1, .3, .12, .04, .015]); for (const [d, v] of [[-.0022, .17], [.0004, .11], [.0026, .14]]) K.welle(o, t, f * (1 + d), x => .3 * (.82 + .18 * Math.sin(x * v * TAU + d * 900)), Math.random()); return o; },
    /* Leises Klavier mit Filz vor den Saiten: hohe Teiltöne verklingen viel schneller */
    klavier(K, f) { const o = new Float32Array(K.R * 4 | 0), t = K.tafel([1]); [1, .55, .3, .15, .07, .035].forEach((a, i) => { const n = i + 1, g = f * n * Math.sqrt(1 + .0004 * n * n); if (g < 9000) K.welle(o, t, g, x => a * Math.min(1, x * 160) * (.35 * Math.exp(-x * (.7 + f / 900) * n) + .65 * Math.exp(-x * (2.2 + f / 500) * n)), 0); }); return o; },
    horn(K, f) { const o = new Float32Array(K.R * 3.2 | 0), n = Math.min(10, Math.floor(8000 / f)), w = K.tafel([1, .5, .25, .08].slice(0, n)), h = K.tafel(Array.from({ length: n }, (_, k) => k < 2 ? .15 : .55 / k)); for (const d of [-.002, .0025]) { K.welle(o, w, f * (1 + d), () => .5, 0); K.welle(o, h, f * (1 + d), x => .5 * Math.min(1, x * 9) * (.55 + .45 * Math.exp(-x * 2.2)), 0); } return o; }
  },
  /* Lautstärke der Aufnahme angleichen, dann gelten für alle Instrumente dieselben Zahlen */
  ton(c, art, n) {
    const a = Math.round(n / 3) * 3, k = art + a; let d = this.lager[k]; if (!d) { d = this.lager[k] = this.BAU[art](this, 440 * Math.pow(2, (a - 69) / 12)); let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); for (let i = 0; i < d.length; i++) d[i] /= m || 1; }
    if (this.c !== c) { this.c = c; this.fertig = {}; } const b = this.fertig[k] || (this.fertig[k] = c.createBuffer(1, d.length, this.R)); if (!b.voll) { b.getChannelData(0).set(d); b.voll = 1; } return [b, Math.pow(2, (n - a) / 12)];
  }
};

Object.assign(Ton, {
  /* energie 0 = ruhig, 0.5 = etwas liegt in der Luft, 1 = Gefahr. macht 0 bis 1 = wie groß die Gefahr ist: Danach kommen Hörner, große Trommeln und Streicher dazu. */
  energie: 0, macht: 0, spannung: false, ruheBis: 0, bpm: 96, takt: 0, abschnitt: null, wild: false, st: null, formNr: 0,
  mischpult() {
    const c = this.ctx; if (this.pult === c) return; this.pult = c; this.orte = {};
    this.mAus = c.createGain(); this.mAus.gain.value = [0, .45, 1][this.musikStufe()]; this.mAus.connect(this.aus);
    const presse = c.createDynamicsCompressor(); presse.threshold.value = -14; presse.ratio.value = 3; presse.attack.value = .01; presse.release.value = .2; presse.connect(this.mAus);
    this.m = c.createGain(); this.m.gain.value = .8; this.m.connect(presse); this.fx = c.createGain(); this.fx.connect(this.aus);
    const n = Math.floor(c.sampleRate * .5), b = this.rausch = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    /* Weiter, weicher Hall */
    const L = Math.floor(c.sampleRate * 2.8), h = c.createBuffer(2, L, c.sampleRate); for (let k = 0; k < 2; k++) { const q = h.getChannelData(k); let l = 0; for (let i = 0; i < L; i++) { const x = i / L; l += (Math.random() * 2 - 1 - l) * (.4 - .32 * x); q[i] = l * Math.pow(1 - x, 2.8) * Math.min(1, i / 300); } }
    this.hall = c.createConvolver(); this.hall.buffer = h; const hg = c.createGain(); hg.gain.value = .5; this.hall.connect(hg); hg.connect(this.m);
  },
  musikStufe: () => typeof stand === 'undefined' || stand.musik === undefined ? 2 : clamp(stand.musik | 0, 0, 2),
  musikWechsel() { stand.musik = (this.musikStufe() + 2) % 3; if (this.mAus) this.mAus.gain.setTargetAtTime([0, .45, 1][stand.musik], this.ctx.currentTime, .1); return ['aus', 'leise', 'an'][stand.musik]; },
  /* Platz im Raum: links bis rechts, mit wenig oder viel Hall. Die Anschlüsse werden wiederverwendet. */
  ort(p, hall, ziel) {
    const k = p + '|' + hall + (ziel === this.fx ? 'f' : ''); if (this.orte[k]) return this.orte[k]; const c = this.ctx, e = c.createGain(); let z = e; if (p && c.createStereoPanner) { z = c.createStereoPanner(); z.pan.value = p; e.connect(z); } z.connect(ziel || this.m); if (hall) { const s = c.createGain(); s.gain.value = hall; z.connect(s); s.connect(this.hall); } return this.orte[k] = e;
  },
  hz: n => 440 * Math.pow(2, (n - 69) / 12),
  spieler: { zupf: [0, .3, -.35, 1.5], holz: [0, .25, .35, 1.3], glocke: [0, .5, .2, .8], floete: [.045, .45, .1, .8], streich: [.35, .45, -.1, .8], horn: [.05, .5, -.2, 1], flaeche: [1.4, .5, 0, 1], klavier: [0, .5, -.1, 1] },
  /* Ein Ton: Instrument, Höhe, Zeit, Dauer, Lautstärke */
  klang(art, n, t, dauer, laut, an, ziel, platz) {
    const c = this.ctx, [ein, hall, p, lauter] = this.spieler[art], [b, v] = Klangbau.ton(c, art, n), q = c.createBufferSource(), g = this.stumm(), e = Math.max(.004, an === undefined ? ein : an), los = art === 'flaeche' ? 2 : art === 'klavier' ? .5 : art === 'streich' ? .4 : art === 'floete' || art === 'horn' ? .12 : .25; q.buffer = b; q.playbackRate.value = v; laut *= lauter;
    dauer = Math.min(dauer, b.duration / v - los - .02); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut, t + e); g.gain.setValueAtTime(laut, t + Math.max(e, dauer)); g.gain.linearRampToValueAtTime(0, t + Math.max(e, dauer) + los); q.connect(g); g.connect(this.ort(platz === undefined ? p : platz, hall, ziel)); q.start(t); q.stop(t + Math.max(e, dauer) + los + .02);
  },
  rausche(t, dauer, laut, art, f, q = 1, platz = 0, hall = 0, ziel) { const c = this.ctx, s = c.createBufferSource(), g = this.stumm(), k = c.createBiquadFilter(); s.buffer = this.rausch; s.loop = true; k.type = art; k.frequency.value = f; k.Q.value = q; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut, t + .003); g.gain.exponentialRampToValueAtTime(.0001, t + dauer); s.connect(k); k.connect(g); g.connect(this.ort(platz, hall, ziel)); s.start(t, Math.random() * .4); s.stop(t + dauer + .02); },
  fell(t, f, dauer, laut, hall = .25, platz = 0) { const c = this.ctx, o = c.createOscillator(), g = this.stumm(); o.frequency.setValueAtTime(f * 1.9, t); o.frequency.exponentialRampToValueAtTime(f, t + .05); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dauer); o.connect(g); g.connect(this.ort(platz, hall)); o.start(t); o.stop(t + dauer + .02); this.rausche(t, .03, laut * .5, 'bandpass', f * 9, 1, platz); },
  /* Tonstufe zu Tonhöhe. scharf: In Moll wird die siebte Stufe über dem fünften Akkord erhöht, das zieht zum Grundton zurück. */
  stufe(w, sk, d, scharf) { const i = d - 1, o = Math.floor(i / 7), j = i - o * 7; return w + 12 * o + SKALA[sk][j] + (scharf && j === 6 && SKALA[sk][6] === 10 ? 1 : 0); },
  lies(z) { this.gelesen = this.gelesen || {}; return this.gelesen[z] || (this.gelesen[z] = z.split('|').map(takt => { let p = 0; const l = []; for (const q of takt.trim().split(/\s+/)) { const [n, d] = q.split(':'), len = d * 2; if (n !== 'r') l.push([p, parseInt(n) + (n.includes('+') ? 7 : 0) - (n.includes('-') ? 7 : 0), len]); p += len; } if (p !== 16) throw new Error('Takt hat ' + p + ' Schritte: ' + takt); return l; })); },
  /* Welches Stück passt gerade? */
  wunsch() {
    if (typeof szene === 'undefined' || typeof M2 === 'undefined' || szene !== M2) return 'titel'; if (typeof Innen !== 'undefined' && Innen.offen) return 'nest'; const G = M2;
    if (G.nr >= 8 && G.nr <= 9 ? Stadt.datum(G.t).dunkel > .5 : MISSIONEN[G.nr] && MISSIONEN[G.nr].dunkel) return 'nacht'; return G.nr === 8 || G.nr === 9 ? Voelker.gut(G.volkArt) : ['weg', 'weg', 'blatt', 'weber', 'schnapp', 'wald'][G.nr % 6];
  },
  /* Nächster Abschnitt von acht Takten. Zwischen den Melodien liegt lange Ruhe, damit nichts nervt. */
  wuerfle() {
    const n = this.wunsch(); if (this.st !== n || !this.abschnitt) { this.st = n; this.formNr = 0; } const S = STUECK[n], form = S.form || FORM, teil = form[this.formNr++ % form.length];
    const mel = teil === 'eigen' ? S.a : teil === 'liedB' ? LIED.b : teil === 'lied' ? LIED.a : null; this.abschnitt = { teil, noten: mel && this.lies(mel[0]), akk: mel ? mel[1] : (S.a || LIED.a)[1], solo: S.solo, leise: teil === 'luft2' };
  },
  /* Wie groß ist die Gefahr? Feinde im Vergleich zum eigenen Volk */
  staerke() { try { const G = M2; if (szene !== G) return .5; let f = 0; for (const q of G.gegner) if (q.hp > 0 && q.art !== 'feindnest' && q.art !== 'sammler' && !(JAGD[q.art] && !JAGD[q.art].aggr)) f += q.hp; return clamp(f / Math.max(60, G.ameisen.length * 6), .15, 1); } catch (e) { return .5; } },
  /* Spielt einen Schritt (ein Sechzehntel) zur Zeit t und liefert dessen Länge */
  schritt(t) {
    this.mischpult(); const ruhig = typeof pause !== 'undefined' && (pause || (fensterOffen && !(typeof Innen !== 'undefined' && Innen.lebt()))); if (this.gefahr && !ruhig) this.ruheBis = t + 5;
    const ziel = ruhig ? 0 : t < this.ruheBis ? 1 : this.spannung ? 0.5 : 0, d = ziel - this.energie; this.energie += Math.abs(d) < 0.02 ? d : d * (d > 0 ? 0.22 : 0.035); const E = this.energie;
    let neu = false; if (E > .7 && !this.wild) { this.wild = true; this.schlag = this.takt = 0; neu = true; this.macht = this.staerke(); } else if (E < .35 && this.wild) { this.wild = false; this.schlag = this.takt = 0; this.formNr = 0; this.wuerfle(); this.entwarnung = 1; }
    const W = this.wild, s = this.schlag % 16; if (!this.abschnitt || (s === 0 && !W && (this.takt % 8 === 0 && !this.entwarnung || ((this.st === 'titel') !== (this.wunsch() === 'titel') && !(this.takt = 0))))) this.wuerfle();
    const S = STUECK[this.st], A = this.abschnitt, k = this.takt % 8, sk = W ? 'moll' : S.sk, w = S.w, basis = S.bpm; this.bpm = basis * (1 + .22 * (W ? E : Math.max(0, E - .5))); const sech = 15 / this.bpm;
    const akk = (W ? KAMPFLIED[1] : A.akk)[k], sch = akk === 5 && (W || sk === 'moll'), T = i => this.stufe(w, sk, akk + [0, 2, 4, 7, 9][i], sch), z = t + Math.random() * .008, v = () => .88 + Math.random() * .2, tief = w % 12 + (w % 12 < 4 ? 36 : 24), B = q => { let n = q; while (n > tief + 11) n -= 12; return n; }, lage = n => { while (n > 66) n -= 12; while (n < 55) n += 12; return n; };
    if (W) this.kampf(s, k, z, sech, T, B, lage, sch, neu, v); else if (E > .3) this.lauern(s, k, z, sech, T, B, lage, v);
    else {
      if (s === 0) for (const i of [0, 1, 2]) this.klang('flaeche', lage(T(i)), t, sech * 15, [.062, .05, .058][i], undefined, undefined, [-.4, .4, 0][i]);
      if (s === 0) this.klang('flaeche', B(T(0)), t, sech * 14, .07, .9, undefined, 0);
      if (S.begl[s] !== '.' && (!A.leise || s === 0 || s === 8) && (s === 0 || Math.random() < .8)) { let n = T(+S.begl[s]); while (n > 72) n -= 12; this.klang('klavier', n, z + Math.random() * .02, sech * 14, (s ? .09 : .12) * v() * (A.leise ? .75 : 1)); }
      if (A.noten) for (const [p, n, l] of A.noten[k]) if (p === s) this.klang(A.solo, this.stufe(w, sk, n + (A.solo === 'glocke' || A.solo === 'holz' ? 7 : 0), sch), z + .01, sech * l * (A.solo === 'floete' ? .96 : 2), ({ floete: .12, klavier: .27, glocke: .12, holz: .2 })[A.solo] * v() * (p % 8 ? .85 : 1), A.solo === 'floete' ? .12 : undefined);
      if (this.entwarnung) { /* Gefahr vorbei: aufsteigende Harfe und der Anfang des Lieds */ if (k === 0 && s < 10 && s % 2 === 0) this.klang('klavier', T([0, 1, 2, 3, 4][s / 2]), z, sech * 14, .1); if (k === 1) for (const [p, n, l] of this.lies(LIED.a[0])[0]) if (p === s) this.klang('klavier', this.stufe(w, sk, n), z, sech * l * 2, .16); if (k === 2) { this.entwarnung = 0; this.takt = 7; } }
    }
    if (++this.schlag % 16 === 0) { this.schlag = 0; this.takt++; } return sech;
  },
  /* Etwas liegt in der Luft: tiefere Fläche, zwei leise Töne, kein Lärm */
  lauern(s, k, z, sech, T, B, lage, v) {
    if (s === 0) { for (const i of [0, 2]) this.klang('flaeche', lage(T(i)), z, sech * 15, .08, undefined, undefined, i ? .3 : -.3); this.klang('flaeche', B(T(0)), z, sech * 14, .13, .8, undefined, 0); this.fell(z, 55, .7, .12, .5); }
    if (s === 0 || s === 6) this.klang('klavier', lage(T(s ? 1 : 0)), z, sech * 10, .09 * v());
  },
  /* Gefahr: spürbar, aber nie hektisch. Ein ruhiger, tiefer Puls, je größer die Gefahr, desto voller: dann Harfe, dann ein fernes Horn. */
  kampf(s, k, z, sech, T, B, lage, sch, neu, v) {
    if (s === 0) this.macht += (this.staerke() - this.macht) * .4; const runde = Math.floor(this.takt / 8), M = this.macht + Math.min(.25, runde * .12), gross = M > .6, mittel = M > .28 || runde > 0;
    if (s === 0) { for (const i of [0, 1, 2]) this.klang('flaeche', lage(T(i)), z, sech * 15, .085, .7, undefined, [-.4, .4, 0][i]); this.klang('flaeche', B(T(0)), z, sech * 15, .15, .5, undefined, 0); }
    if (s % 8 === 0 || (mittel && s % 8 === 6)) this.fell(z, 56, .55, (s % 8 ? .1 : s ? .16 : .22) * (gross ? 1.25 : 1) * v(), .4);
    if (s % 2 === 0 && (mittel || s % 4 === 0)) { let n = T([0, 2, 3, 2, 4, 2, 3, 2][s / 2]); while (n > 72) n -= 12; this.klang('zupf', n, z, sech * 5, (s % 4 ? .045 : .065) * v()); }
    if (s === 0 || s === 8) this.klang('klavier', B(T(s ? 2 : 0)) + 12, z, sech * 7, .13 * v());
    if (mittel && (runde > 0 || k >= 4 || gross)) for (const [p, n, l] of this.lies(KAMPFLIED[0])[k]) if (p === s) { let h = this.stufe(STUECK[this.st].w, 'moll', n, sch); while (h > 69) h -= 12; this.klang('horn', h, z, sech * l * .95, .05 * v(), .25); if (gross) this.klang('floete', h + 12, z, sech * l * .95, .035, .2); }
  },
  musik() {
    if (!this.an || !this.ctx || this.ctx.state !== 'running' || document.hidden) return;
    const jetzt = this.ctx.currentTime; if (this.naechste < jetzt) this.naechste = jetzt + 0.05;
    while (this.naechste < jetzt + 0.35) this.naechste += this.schritt(this.naechste);
  },
  /* Zeichen beim Spielen, mit denselben Instrumenten und in der Tonart der Musik */
  spiel(art) {
    if (!this.ctx || !this.an) return; this.mischpult(); const t = this.ctx.currentTime + .005, S = STUECK[this.st || 'titel'], f = this.fern, w = 60 + S.w % 12, st = d => this.stufe(w, S.sk, d), K = (a, n, d, l, dt = 0, an) => this.klang(a, n, t + dt, d, l * f, an, this.fx, 0), R = (d, l, a, h, q, dt = 0) => this.rausche(t + dt, d, l * f, a, h, q, 0, 0, this.fx);
    if (art === 'grab') { R(.09, .5, 'bandpass', 420, 1.2); R(.06, .25, 'bandpass', 700, 1.5, .06); }
    else if (art === 'tipp') K('holz', st(8), .05, .13); else if (art === 'los') { K('holz', st(5), .08, .15); K('holz', st(8), .12, .15, .08); }
    else if (art === 'futter') { K('glocke', st(10), .1, .12); K('glocke', st(12), .25, .12, .07); } else if (art === 'ei') { K('glocke', st(5), .1, .13); K('holz', st(8), .1, .08, .05); }
    else if (art === 'schluepf') [8, 10, 12].forEach((d, i) => K('zupf', st(d), .3, .12, i * .06)); else if (art === 'nein') { K('holz', 50, .08, .22); K('holz', 47, .1, .22, .1); }
    else if (art === 'biss') { R(.025, .5, 'bandpass', 2600, 3); R(.03, .4, 'bandpass', 1700, 3, .04); } else if (art === 'alarm') [0, .17, .34].forEach((dt, i) => K('horn', st(i === 2 ? 5 : 1), .1 + (i === 2 ? .25 : 0), .17, dt, .015));
    else if (art === 'sieg') { [1, 3, 5, 8].forEach((d, i) => K('horn', st(d), i === 3 ? .5 : .1, .11, i * .13, .015)); [8, 10, 12, 15].forEach((d, i) => K('zupf', st(d), .5, .11, .39 + i * .05)); } else if (art === 'ende') [5, 4, 3, 1].forEach((d, i) => K('floete', this.stufe(w, 'moll', d), .17 + (i === 3 ? .4 : 0), .11, i * .2));
  }
});
