/* Erzeugt aus ton.js mit tools/englisch.mjs. Nicht von Hand ändern. */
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
  /* Musik, Instrumente und Zeichen stehen in musik.js */
  /* Geräusch an einem Ort auf der Karte: nur hörbar, wenn man herangezoomt ist und die Stelle im Bild liegt */
  fern: 1, naehe: () => clamp((cam.z - 0.95) / 1.5, 0, 1),
  vor(art, x, y) { const p = schirm(x, y, 0), n = this.naehe(); if (n < 0.05 || p[2] >= 1 || p[0] < 0 || p[1] < 0 || p[0] > vw || p[1] > vh) return; this.fern = 0.35 + 0.65 * n; this.spiel(art); this.fern = 1; }
};
