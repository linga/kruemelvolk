'use strict';
/* ================= Gebäude und Einheiten =================
   z = Zucker, e = Eiweiß, stufe = nötige Neststufe, zeit = Bauzeit für eine Ameise in Sekunden. */
const BAU = {
  zweig: { t: 'Zweignest', kurz: 'Zweig', icon: 'huegel', z: 15, e: 0, stufe: 2, max: 3, zeit: 32, x: 'Sammlerinnen liefern hier Futter ab. Das spart lange Wege.' },
  stube: { t: 'Kinderstube', kurz: 'Kinder', icon: 'brut', z: 20, e: 4, stufe: 1, max: 2, zeit: 36, x: 'Die Brut wächst schneller, und 15 Eier mehr haben Platz.' },
  vorrat: { t: 'Vorratskammer', kurz: 'Vorrat', icon: 'krug', z: 20, e: 2, stufe: 1, max: 1, zeit: 36, x: 'Der Zucker reicht länger, und Räuber finden nur die Hälfte.' },
  stall: { t: 'Läusestall', kurz: 'Läuse', icon: 'laus', z: 25, e: 0, stufe: 2, max: 3, zeit: 30, x: 'Hier wohnen Blattläuse. Sie geben immer neuen Honigtau.' },
  soldat: { t: 'Soldatenkammer', kurz: 'Soldaten', icon: 'kiefer', z: 25, e: 10, stufe: 2, max: 1, zeit: 44, x: 'Danach kann die Königin Kampfameisen und Säureschützinnen aufziehen.' },
  turm: { t: 'Säureturm', kurz: 'Turm', icon: 'turm', z: 20, e: 8, stufe: 2, max: 4, zeit: 40, x: 'Wächterinnen spritzen von hier Säure auf Feinde in der Nähe.' }
};
/* Welche Mission erlaubt welche Gebäude? */
const BAUBAR = { 1: ['stube', 'vorrat', 'zweig'], 3: ['stube', 'vorrat', 'zweig', 'turm'], 5: ['stube', 'vorrat', 'zweig', 'stall', 'soldat', 'turm'], 6: ['zweig', 'soldat', 'turm'], 7: ['stube', 'vorrat', 'zweig', 'stall', 'soldat', 'turm'], 8: ['stube', 'vorrat', 'zweig', 'stall', 'soldat', 'turm'] };
/* kraft = Schaden, gross = Schaden an großen Tieren und Nestern, haut = Anteil des Schadens, der durchkommt */
const KASTE = {
  arb: { t: 'Arbeiterin', viele: 'Arbeiterinnen', kraft: 1, gross: 1, haut: 1, zaehlt: 1, weit: 0 },
  kampf: { t: 'Kampfameise', viele: 'Kampfameisen', icon: 'kiefer', z: 6, e: 3, zeit: 24, kraft: 3, gross: 2, haut: .35, zaehlt: 2, weit: 0 },
  saeure: { t: 'Säureschützin', viele: 'Säureschützinnen', icon: 'spritz', z: 4, e: 4, zeit: 24, kraft: 1.6, gross: 3.4, haut: 1, zaehlt: 2, weit: 88 }
};
/* So viel stärker und zäher ist ein Computervolk durch seine Kammern */
const zaeh = f => f.ki ? 1 + .15 * (f.ki.kraft || 0) : 1;
const klein = f => f.art === 'trupp' || f.art === 'sammler';
Object.assign(M2, {
  hatBau(art) { let n = 0; for (const p of this.posten) if (p.art === art && p.fertig) n++; return n; },
  zahlBau(art) { return this.posten.filter(p => p.art === art).length + (art === 'stall' ? this.orte.filter(o => o.stall).length : 0); },
  spar() { return this.hatBau('vorrat') ? .7 : 1; },
  beute(n) { return this.hatBau('vorrat') ? Math.floor(n / 2) : n; },
  platz() { return [20, 30, 40][this.stufe - 1] + 15 * this.hatBau('stube'); },
  brutZahl() { return this.brut.length + this.zucht.length; },
  brutZeit() { return (this.klima ? this.klima.brut : 1) * (this.hatBau('stube') ? .68 : 1) * (1 - this.plus('brut')); },
  /* Warum geht es nicht? Leerer Text heißt: es geht */
  bauGrund(art) {
    const b = BAU[art]; if (this.stufe < b.stufe) return `${b.t}: Baue zuerst dein Nest auf Stufe ${b.stufe} aus.`; if (this.zahlBau(art) >= this.bauMax(art)) return `Mehr als ${this.bauMax(art)} geht nicht: ${b.t}.`;
    const fz = Math.ceil(b.z - this.zucker), fe = Math.ceil(b.e - this.eiweiss); if (fz > 0 || fe > 0) return `${b.t} kostet ${b.z} Zucker${b.e ? ` und ${b.e} Eiweiß` : ''}. Es fehlen ${[fz > 0 ? fz + ' Zucker' : '', fe > 0 ? fe + ' Eiweiß' : ''].filter(Boolean).join(' und ')}.`; return '';
  },
  /* Passt das Gebäude an diese Stelle? */
  ortGrund(art, p) {
    if (art === 'zweig' && this.basen().some(b => Math.hypot(b.x - p[0], b.y - p[1]) < 200)) return 'Das ist zu nah an einem anderen Nest.'; if (Math.hypot(this.nest.x - p[0], this.nest.y - p[1]) < 118) return 'Lass etwas Platz neben dem Nest.';
    if (this.posten.some(b => Math.hypot(b.x - p[0], b.y - p[1]) < 92)) return 'Hier steht schon etwas.'; if (this.ortBei(p[0], p[1], 30)) return 'Hier liegt Futter. Tippe daneben.'; if (this.gegner.some(f => f.art === 'feindnest' && Math.hypot(f.x - p[0], f.y - p[1]) < 260)) return 'Hier wohnt ein anderes Volk.'; if ((this.plaetze || []).some(q => Math.hypot(q.x - p[0], q.y - p[1]) < 110)) return 'Das ist ein Startplatz.'; return '';
  },
  gruende(x, y) {
    const art = this.bauArt, b = BAU[art], p = this.schiebeRaus([x, y], 46), f = this.bauGrund(art) || this.ortGrund(art, p); if (f) { Ton.spiel('nein'); return this.modusText(f); }
    /* Es bauen die ausgewählten Arbeiterinnen, sonst die vier nächsten freien */
    let leute = [...this.sel].filter(a => a.k === 'arb'); if (!leute.length) leute = this.ameisen.filter(a => a.k === 'arb' && a.st === 'nest').sort((u, v) => Math.hypot(u.x - p[0], u.y - p[1]) - Math.hypot(v.x - p[0], v.y - p[1])).slice(0, 4); if (!leute.length) { Ton.spiel('nein'); return this.modusText('Zum Bauen brauchst du mindestens eine Arbeiterin. Gerade ist keine frei.'); }
    const n = { art, x: p[0], y: p[1], bau: 0, fertig: false }; this.posten.push(n); this.zucker -= b.z; this.eiweiss -= b.e; this.setzeModus(null); this.ordne(leute, { posten: n }); Anzeige.meldung(`${leute.length} ${leute.length === 1 ? 'Ameise baut' : 'Ameisen bauen'}: ${b.t}. ${leute.length < 4 ? 'Mit mehr Ameisen geht es schneller.' : ''}`);
  },
  bauFertig(p) {
    p.fertig = true; Ton.spiel('sieg'); const b = BAU[p.art]; Anzeige.meldung(`Fertig: ${b.t}! ${b.x}`, false, 7);
    if (p.art === 'stall') { this.posten.splice(this.posten.indexOf(p), 1); const o = { art: 'laeuse', x: p.x, y: p.y, n: 2, d: FUTTER.laeuse, laeuse: 4, geb: 25, stall: true }; this.orte.push(o); if (this.selBau === p) this.selBau = null; return o; } return null;
  },
  /* Kampfameisen und Säureschützinnen wachsen aus besonders gut gefütterten Larven */
  zuechte(k) {
    const q = KASTE[k]; if (!this.hatBau('soldat')) { Ton.spiel('nein'); return Anzeige.meldung(this.stufe < 2 ? 'Baue zuerst das Nest auf Stufe 2 aus und dann eine Soldatenkammer.' : 'Dafür brauchst du eine Soldatenkammer. Du findest sie unter „Bauen“.', true, 6); }
    const fz = Math.ceil(q.z - this.zucker), fe = Math.ceil(q.e - this.eiweiss); if (fz > 0 || fe > 0) { Ton.spiel('nein'); return Anzeige.meldung(`${q.t}: ${q.z} Zucker und ${q.e} Eiweiß. Es fehlen ${[fz > 0 ? fz + ' Zucker' : '', fe > 0 ? fe + ' Eiweiß' : ''].filter(Boolean).join(' und ')}.`, true); }
    if (this.nr === 9 && this.voll()) return; if (this.brutZahl() >= this.platz()) { Ton.spiel('nein'); return Anzeige.meldung('Die Brutkammer ist voll.', true); } this.zucker -= q.z; this.eiweiss -= q.e; this.zucht.push({ k, t: 0 }); Ton.spiel('ei');
  },
  bautenTakt(dt) {
    for (let i = this.zucht.length - 1; i >= 0; i--) { const q = this.zucht[i]; if ((q.t += dt) > KASTE[q.k].zeit * this.brutZeit()) { this.zucht.splice(i, 1); this.neueAmeise(q.k); Ton.spiel('schluepf'); if (!this.erst[q.k]) { this.erst[q.k] = 1; Anzeige.meldung(q.k === 'kampf' ? 'Deine erste Kampfameise! Sie hält viel aus und beißt kräftig. Futter trägt sie nicht.' : 'Deine erste Säureschützin! Sie spritzt aus sicherem Abstand und ist stark gegen große Tiere und Nester.', false, 8); } } }
    for (const o of this.orte) if (o.stall) { o.n = Math.min(o.laeuse * 2.5, o.n + o.laeuse * .05 * (this.klima ? this.klima.laus : 1) * dt); if (o.laeuse < 8 && (o.geb -= dt) <= 0) { o.geb = 25; o.laeuse++; } }
    for (const s of this.strahlen) s.t -= dt; if (this.strahlen.length && this.strahlen[0].t <= 0) this.strahlen = this.strahlen.filter(s => s.t > 0);
    for (const p of this.posten) if (p.art === 'turm' && p.fertig && (p.cd = (p.cd || 0) - dt) <= 0) { let z = null, bd = 250 * (1 + this.plus('gift')); for (const f of this.gegner) { if (f.st === 'weg' || f.h > 20 || f.art === 'feindnest' || (f.art === 'sammler' && !f.wut)) continue; const d = Math.hypot(f.x - p.x, f.y - p.y); if (d < bd) { bd = d; z = f; } } if (z) { p.cd = .8; z.hp -= (klein(z) ? 6 : 4) * (1 + this.plus('kiefer')) / zaeh(z); this.strahl(p.x, p.y, 64, z.x, z.y); } else p.cd = .25; }
  },
  strahl(x, y, h, zx, zy) { if (this.strahlen.length < 60) this.strahlen.push({ x, y, h, zx, zy, t: .32 }); },
  /* Säure als kleine Tropfen im Bogen, liegt in 2D und 3D über dem Bild */
  strahlBild() { g.fillStyle = '#e6ff6a'; g.strokeStyle = '#5d7a00'; g.lineWidth = 1; for (const s of this.strahlen) { const q = 1 - s.t / .32; for (let i = 0; i < 3; i++) { const k = clamp(q * 1.25 - i * .12, 0, 1), p = schirm(s.x + (s.zx - s.x) * k, s.y + (s.zy - s.y) * k, s.h * (1 - k) + 10 * k + Math.sin(k * Math.PI) * 24); if (p[2] >= 1) continue; g.beginPath(); g.arc(p[0], p[1], clamp(3.4 * cam.z, 2, 5), 0, TAU); g.fill(); g.stroke(); } } }
});
