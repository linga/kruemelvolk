'use strict';
/* ================= Natürlicheres Verhalten draußen =================
   Straßen: Eine neue Straße ist krumm. Mit jeder Ladung, die auf ihr heimkommt, wird sie gerader und schneller (tr.reif von 0 bis 1, tr.gerade = der beste Weg).
   Eigenes Tempo: Keine Ameise ist genau so schnell wie die andere (a.eig). So läuft eine Gruppe nicht als Klumpen hin und her.
   Gegenverkehr: Wer sich begegnet, weicht nach rechts aus. Ohne Last bleibt man manchmal kurz stehen und betastet sich (a.gruss).
   Baustellen: Wer baut, holt Nadeln und Erdkrümel aus der Nähe (a.baut). Am Bautempo ändert das nichts.
   Wärme: mittags laufen alle schneller, nachts langsamer, auch die anderen Völker. */
const Strasse = {
  REIF: 12, KRUMM: 22, LANG: .97, SCHNELL: 1.1,
  geht: (G, t) => !!t.ort && !t.tot && G.lehre < 0 && G.nr !== 15,
  forme(G, t) {
    const B = t.gerade, n = B.length, u = 1 - t.reif, ph = t.saat; if (u < .02 || n < 12) t.krumm = B; else t.krumm = B.map((p, i) => {
      const amp = this.KRUMM * u * Math.min(1, i / 12, (n - 1 - i) / 12); if (amp < .5) return p; const a = B[Math.max(0, i - 1)], b = B[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = amp * (Math.sin(i * 8 / 52 + ph) * .7 + Math.sin(i * 8 / 23 + ph * 2.3) * .3), x = p[0] - (b[1] - a[1]) / l * k, y = p[1] + (b[0] - a[0]) / l * k;
      return x < 12 || y < 12 || x > G.W - 12 || y > G.H - 12 || (Gelaende.an && Gelaende.bach && Gelaende.imBach(p[0], p[1], 45)) || G.hind.some(h => Math.hypot(h.x - x, h.y - y) < h.r + 10) ? p : [x, y];
    });
    t.pts = t.krumm; const w = new Path2D(); t.pts.forEach((p, i) => { if (i * 8 <= t.L) i ? w.lineTo(p[0], p[1]) : w.moveTo(p[0], p[1]); }); t.pfad = w; t.v++; t.stand = Math.round(t.reif * 5);
  },
  takt(G, dt) {
    if ((G.strT = (G.strT || 0) - dt) > 0) return; G.strT = .12; const M = new Map();
    for (const t of G.spuren) { if (!this.geht(G, t)) continue; if (t.reif === undefined) { t.reif = 0; t.gang = 0; t.saat = Math.random() * 6; } if (t.pts !== t.krumm) { t.gerade = t.pts; this.forme(G, t); } else if (Math.round(t.reif * 5) !== t.stand) this.forme(G, t); M.set(t, new Map()); }
    /* Begegnungen: nur wer auf derselben Straße fast an derselben Stelle ist */
    for (const a of G.ameisen) { a.ausZ = 0; if (a.grT > 0) a.grT -= .12; const m = (a.st === 'hin' || a.st === 'zurueck') && M.get(a.tr); if (!m || a.s < 30) continue; const k = Math.floor(a.s / 16), l = m.get(k); l ? l.push(a) : m.set(k, [a]); }
    for (const m of M.values()) for (const [k, l] of m) for (const a of l) if (a.st === 'hin') for (const q of [m.get(k), m.get(k + 1)]) if (q) for (const b of q) {
      if (b.st !== 'zurueck' || Math.abs(a.x - b.x) > 19 || Math.abs(a.y - b.y) > 19) continue; a.ausZ = 7; b.ausZ = -7; if (!(a.grT > 0) && !(b.grT > 0) && Math.random() < .3) { a.gruss = .32; a.grT = 3 + Math.random() * 3; if (!b.last) b.gruss = .32; b.grT = a.grT; }
    }
  },
  ladung(t) { if (!t || t.reif === undefined || t.tot) return; t.gang++; t.reif = Math.min(1, t.gang / this.REIF); }
};
const Baustelle = {
  takt(G) {
    for (const t of G.spuren) {
      const p = t.posten; if (!p || t.tot || p.fertig) continue;
      for (const a of G.ameisen) {
        if (a.tr !== t || a.st !== 'wache') continue; const da = a.zx !== undefined && Math.hypot(a.x - a.zx, a.y - a.zy) < 9; if (a.bauN !== p) { a.bauN = p; a.bz = 0; a.baut = null; a.bw = G.t; this.geh(a, p, 18, 34); }
        a.t = 9; /* sonst schlendert sie wie eine Wache umher */ if (G.t < a.bw || (!da && G.t < a.bw + 9)) continue;
        if (a.bz === 0) { a.bz = 1; a.baut = null; for (let i = 0; i < 6; i++) { this.geh(a, p, 72, 128); if (!G.hind.some(h => Math.hypot(h.x - a.zx, h.y - a.zy) < h.r + 12) && a.zx > 15 && a.zy > 15 && a.zx < G.W - 15 && a.zy < G.H - 15) break; } a.bw = G.t; }
        else if (a.bz === 1) { a.bz = 2; a.baut = Math.random() < .55 ? 'nadel' : 'erde'; a.bw = G.t + .5; }
        else if (a.bz === 2) { a.bz = 3; this.geh(a, p, 14, 32); a.bw = G.t; }
        else { a.bz = 0; a.baut = null; a.bw = G.t + .8 + Math.random(); }
      }
    }
  },
  geh(a, p, von, bis) { const w = Math.random() * TAU, r = von + Math.random() * (bis - von); a.zx = p.x + Math.cos(w) * r; a.zy = p.y + Math.sin(w) * r; },
  traegt: a => a.baut && a.st === 'wache' ? a.baut : null
};
/* Schwere Beute: Erst zerren alle in verschiedene Richtungen, dann geht es los. Mehr als nötig dürfen mit anpacken (bis zum Doppelten), dann geht es schneller.
   Wo genau gerechnet wird (Knobelaufgaben, Lernmissionen), trägt immer genau die nötige Zahl. */
const Last = {
  ZERREN: 1.7, BONUS: .6,
  platz: (G, d) => G.ohneHilfe() ? d.need : Math.min(d.need * 2, d.need + 6),
  /* Liegen noch mehr Stücke da und reicht die Gruppe für ein zweites Team, packen nur die nötigen an */
  team(G, tr, o) { return o.n > 1 && G.zahl(tr) >= o.d.need * 2 ? o.d.need : this.platz(G, o.d); },
  neu(G, l) { l.zieht = G.lehre >= 0 || document.body.classList.contains('knobelt') ? 0 : this.ZERREN; l.x0 = l.x; l.y0 = l.y; l.rt = 0; l.rw = 0; l.solo = l.a.length <= l.d.need && G.zahl(l.tr) >= l.d.need * 2 && !!l.tr.ort && l.tr.ort.n > 0; },
  zerre(G, l, da, dt) {
    if (!(l.zieht > 0)) return false; if (!da && !l.fest && (l.wart = (l.wart || 0) + dt) < 6) return true; /* eine eingeklemmte Ameise hält nicht alle auf */ l.fest = true; l.zieht -= dt; if ((l.rt -= dt) <= 0) { l.rt = .22 + Math.random() * .25; l.rw = Math.random() * TAU; }
    const e = l.zieht > .35, tx = l.x0 + (e ? Math.cos(l.rw) * 9 : 0), ty = l.y0 + (e ? Math.sin(l.rw) * 9 : 0), f = Math.min(1, dt * 7); l.x += (tx - l.x) * f; l.y += (ty - l.y) * f; if (!l.solo) this.dazu(G, l); return l.zieht > 0;
  },
  /* Wer von derselben Gruppe mit leeren Händen daneben steht oder leer heimläuft, packt mit an */
  dazu(G, l) {
    const max = this.platz(G, l.d); if (l.a.length >= max || l.solo || (l.pr = (l.pr || 0) + 1) % 12) return;
    for (const a of G.ameisen) { if (l.a.length >= max) break; if (a.tr !== l.tr || a.last || a.tot || !(a.st === 'warte' || (a.st === 'zurueck' && l.tr.tot)) || a.l < 20 || Math.hypot(a.x - l.x, a.y - l.y) > l.d.r + 34) continue; a.st = 'trag'; l.a.push(a); }
    if (l.a.length > l.d.need && !G.erst.mehr) { G.erst.mehr = 1; Anzeige.meldung(`Viele Helferinnen! ${l.d.need} würden reichen, ${l.a.length} tragen mit. So geht es schneller.`, false, 6); }
  },
  tempo(l) { return 1 + this.BONUS * Math.max(0, l.a.length / l.d.need - 1); }
};
/* Nestwall im Freien Spiel: Arbeiterinnen kommen anfangs schwer durch die dicken Wälle fremder Nester. Jedes Zeitalter macht es leichter, Kampfameisen und Säure wirken immer voll. */
const Wall = { W: { entdecker: [.5, .7, .9, 1, 1.1], normal: [.45, .7, .9, 1, 1.1], meister: [.7, .85, 1, 1.05, 1.1] }, v(G) { return G.nr === 8 ? this.W[stand.stufe][clamp(G.stufe, 1, 5) - 1] : 1; } };
const Waerme = {
  v(G) { if (!(G.nr >= 8) || G.nr > 9 || G.lehre >= 0) return 1; const D = Stadt.datum(G.t); return D.stunde < NACHTAB ? .94 + .18 * Math.sin(Math.PI * D.stunde / NACHTAB) : .94 - .08 * D.dunkel; },
  zeile(G) { const v = this.v(G); return v < .92 ? [['Kühle Nacht: alle laufen langsamer', true]] : v > 1.07 ? [['Warmer Mittag: alle laufen schneller', true]] : []; }
};
{
  const mach = M2.mache; M2.mache = function (z) { if (z.foe && z.foe.art === 'feindnest' && !this.erst.wall && Wall.v(this) < .8) { this.erst.wall = 1; Anzeige.meldung('Der Wall um dieses Nest ist dick! Arbeiterinnen kommen nur langsam hindurch. Kampfameisen, Säure oder ein höheres Zeitalter helfen.', false, 8); } return mach.call(this, z); };
  const alt = { f: M2.folge, d: M2.daheim, b: M2.bautenTakt, z: FELD[8].zeilen };
  M2.folge = function (a, dir, v, dt) { if (a.gruss > 0) { a.gruss -= dt; a.ph += dt * 1.5; return; } const o = a.off, t = a.tr; a.aus = (a.aus || 0) + ((a.ausZ || 0) - (a.aus || 0)) * Math.min(1, dt * 6); a.off = o + a.aus; if (!a.eig) a.eig = .88 + Math.random() * .28; if (t.ort && this.nr !== 15 && this.lehre < 0) v *= a.eig; if (t.ort && t.reif !== undefined) v *= Strasse.LANG + (Strasse.SCHNELL - Strasse.LANG) * t.reif; alt.f.call(this, a, dir, v, dt); a.off = o; };
  M2.daheim = function (a) { if (a.last) Strasse.ladung(a.tr); return alt.d.call(this, a); };
  const lag = M2.lagere; M2.lagere = function (...q) { const l = this.lasten.find(l => l.fertig && !l.gez); if (l) { l.gez = true; Strasse.ladung(l.tr); Strasse.ladung(l.tr); } return lag.apply(this, q); };
  M2.bautenTakt = function (dt) { alt.b.call(this, dt); Strasse.takt(this, dt); Baustelle.takt(this); };
  FELD[8].zeilen = function () { return alt.z.call(this).concat(Waerme.zeile(this)); };
}
/* Quellen: Dussutour u. a. 2004, Nature 428 (Straßenverkehr bei Schwarzen Wegameisen); J. Exp. Biol. 221, jeb181669 (Begegnungen, 2,6 Sekunden); Burd und Aranwela 2003, doi 10.1007/s000400300001;
   Hurlbert u. a. 2008, „Shaking a leg and hot to trot“ (Wärme und Tempo bei 24 Arten);
   McCreery, in Scientific American „How Do Ants Coordinate Moving Huge Objects?“ (Tauziehen bei Hügelameisen); Gelblum u. a. 2015, ncomms8729 (Langhornameisen tragen große Beute gemeinsam) */
KARTEN.verkehr = {
  t: 'Verkehr auf der Ameisenstraße', x: 'Auf einer Ameisenstraße laufen viele hin und viele zurück. Treffen sich zwei, betasten sie sich oft kurz mit den Fühlern. So riechen sie, ob die andere zum eigenen Volk gehört. Dann laufen sie aneinander vorbei.',
  regel: 'Eine neue Straße ist noch krumm und langsam. Je öfter Futter auf ihr heimkommt, desto gerader und schneller wird sie. Bleibt also ruhig eine Weile bei einer guten Futterstelle.',
  mehr: 'Bei einer Ameisenart haben Forscher die Zeit gestoppt: Eine Begegnung dauerte etwa zweieinhalb Sekunden. Rechne aus: Wie lange dauern 10 Begegnungen?'
};
KARTEN.waerme = {
  t: 'Warme Ameisen sind schnell', x: 'Dein Körper heizt sich selbst. Eine Ameise kann das nicht. Sie ist etwa so warm wie die Luft und der Boden um sie herum. Ist es warm, arbeiten ihre Muskeln schneller. Ist es kühl, läuft sie langsam.',
  regel: 'Mittags laufen alle Ameisen am schnellsten, nachts am langsamsten. Das gilt auch für die anderen Völker.',
  mehr: 'Forscher haben 24 Ameisenarten verglichen. Bei Wärme liefen sie schneller. Wird es aber zu heiß, suchen die meisten Ameisen Schatten.'
};
for (const k of ['verkehr', 'waerme']) { FREI.karten.push(k); STADT.karten.push(k); }
