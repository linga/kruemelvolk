'use strict';
/* Alle Klänge werden im Browser erzeugt. Es gibt keine Tondateien und damit keine fremden Rechte. */
const Ton = {
  ctx: null, an: true, gefahr: false, naechste: 0, stufe: 4, schlag: 0,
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
  note(f, wann, dauer, laut, form = 'sine', ziel = 0) {
    if (!this.ctx || !this.an) return;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = form; o.frequency.setValueAtTime(f, wann); if (ziel) o.frequency.exponentialRampToValueAtTime(ziel, wann + dauer);
    g.gain.setValueAtTime(0.0001, wann); g.gain.exponentialRampToValueAtTime(laut, wann + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, wann + dauer);
    o.connect(g); g.connect(this.aus); o.start(wann); o.stop(wann + dauer + 0.02);
  },
  musik() {
    if (!this.an || !this.ctx || this.ctx.state !== 'running' || document.hidden) return;
    const jetzt = this.ctx.currentTime; if (this.naechste < jetzt) this.naechste = jetzt + 0.05;
    const leiter = this.gefahr ? [147, 175, 196, 220, 262, 294, 349, 392] : [196, 220, 262, 294, 330, 392, 440, 523];
    while (this.naechste < jetzt + 0.3) {
      const s = this.schlag++ % 16;
      if (s % 8 === 0) this.note(leiter[0] / 2, this.naechste, 0.9, 0.10, 'triangle');
      if (s % 8 === 4) this.note(leiter[2] / 2, this.naechste, 0.7, 0.07, 'triangle');
      if (Math.random() < (s % 2 ? 0.28 : 0.62)) {
        this.stufe = Math.max(0, Math.min(7, this.stufe + Math.floor(Math.random() * 5) - 2));
        this.note(leiter[this.stufe], this.naechste, 0.45, 0.07); this.note(leiter[this.stufe] * 4, this.naechste, 0.08, 0.018);
      }
      this.naechste += this.gefahr ? 0.17 : 0.24;
    }
  },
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
