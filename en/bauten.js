/* Erzeugt aus bauten.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* ================= Gebäude und Einheiten =================
   z = Zucker, e = Eiweiß, stufe = nötige Neststufe, zeit = Bauzeit für eine Ameise in Sekunden. */
const BAU = {
  zweig: { t: 'Branch Nest', kurz: 'Branch', icon: 'huegel', z: 15, e: 0, stufe: 2, max: 3, zeit: 32, x: 'Gatherers drop off food here, and injured ants are cared for. That saves long walks.' },
  stube: { t: 'Nursery', kurz: 'Nursery', icon: 'brut', z: 20, e: 4, stufe: 1, max: 2, zeit: 36, x: 'The brood grows faster, and there is room for 15 more eggs.' },
  vorrat: { t: 'Storehouse', kurz: 'Stores', icon: 'krug', z: 20, e: 2, stufe: 1, max: 1, zeit: 36, x: 'The sugar lasts longer, and robbers find only half of it.' },
  stall: { t: 'Aphid Garden', kurz: 'Aphids', icon: 'laus', z: 25, e: 0, stufe: 2, max: 3, zeit: 30, x: 'A plant with aphids grows here. They keep giving new honeydew.' },
  soldat: { t: 'Soldier Chamber', kurz: 'Soldiers', icon: 'kiefer', z: 25, e: 10, stufe: 2, max: 1, zeit: 44, x: 'Fighter ants and acid shooters grow up here. Tap the chamber and choose.' },
  turm: { t: 'Acid Mound', kurz: 'Mound', icon: 'turm', z: 20, e: 8, stufe: 2, max: 4, zeit: 40, x: 'From here, guards spray acid at enemies nearby.' }
};
/* Welche Mission erlaubt welche Gebäude? */
const BAUBAR = { 1: ['stube', 'vorrat', 'zweig'], 3: ['stube', 'vorrat', 'zweig', 'turm'], 5: ['stube', 'vorrat', 'zweig', 'stall', 'soldat', 'turm'], 6: ['zweig', 'soldat', 'turm'], 7: ['stube', 'vorrat', 'zweig', 'stall', 'soldat', 'turm'], 8: ['stube', 'vorrat', 'zweig', 'stall', 'soldat', 'turm'] };
/* kraft = Schaden, gross = Schaden an großen Tieren und Nestern, haut = Anteil des Schadens, der durchkommt */
const KASTE = {
  arb: { t: 'Worker', viele: 'Workers', kraft: 1, gross: 1, haut: 1, zaehlt: 1, weit: 0 },
  kampf: { t: 'Fighter Ant', viele: 'Fighter Ants', icon: 'kiefer', z: 6, e: 3, zeit: 24, kraft: 3, gross: 2, haut: .35, zaehlt: 2, weit: 0 },
  saeure: { t: 'Acid Shooter', viele: 'Acid Shooters', icon: 'spritz', z: 4, e: 4, zeit: 24, kraft: 1.8, gross: 3.4, haut: .65, zaehlt: 2, weit: 88 }
};
/* So viel stärker und zäher ist ein Computervolk durch seine Kammern */
const zaeh = f => f.ki ? (1 + .15 * (f.ki.kraft || 0)) * (f.ki.rasse && Voelker.ki(f.ki).zaeh || 1) : 1;
const klein = f => f.art === 'trupp' || f.art === 'sammler';
Object.assign(M2, {
  hatBau(art) { let n = 0; for (const p of this.posten) if (p.art === art && p.fertig) n++; return n; },
  zahlBau(art) { return this.posten.filter(p => p.art === art).length + (art === 'stall' ? this.orte.filter(o => o.stall).length : 0); },
  spar() { return (this.hatBau('vorrat') ? .7 : 1) * (this.volkArt === 'blatt' ? .85 : 1); },
  beute(n) { return this.hatBau('vorrat') ? Math.floor(n / 2) : n; },
  platz() { return [20, 30, 40, 55, 70][this.stufe - 1] + 15 * this.hatBau('stube'); },
  brutZahl() { return this.brut.length + this.zucht.length; },
  brutZeit() { return (this.klima ? this.klima.brut : 1) * (this.hatBau('stube') ? .68 : 1) * (1 - this.plus('brut')); },
  /* Warum geht es nicht? Leerer Text heißt: es geht */
  bauGrund(art) {
    const b = BAU[art]; if (this.stufe < b.stufe) return this.nr >= 8 ? `${b.t}: available from the ${ZEIT[b.stufe - 1].t}.` : `${b.t}: upgrade your nest to level ${b.stufe} first.`; if (this.zahlBau(art) >= this.bauMax(art)) return `You cannot have more than ${this.bauMax(art)}: ${b.t}.`;
    const fz = Math.ceil(b.z - this.zucker), fe = Math.ceil(b.e - this.eiweiss); if (fz > 0 || fe > 0) return `${b.t} costs ${b.z} sugar${b.e ? ` and ${b.e} protein` : ''}. Still needed: ${[fz > 0 ? fz + ' sugar' : '', fe > 0 ? fe + ' protein' : ''].filter(Boolean).join(' and ')}.`; return '';
  },
  /* Passt das Gebäude an diese Stelle? */
  ortGrund(art, p) {
    if (art === 'zweig' && this.basen().some(b => Math.hypot(b.x - p[0], b.y - p[1]) < 200)) return 'That is too close to another nest.'; if (Math.hypot(this.nest.x - p[0], this.nest.y - p[1]) < 118) return 'Leave some space next to the nest.';
    if (this.posten.some(b => Math.hypot(b.x - p[0], b.y - p[1]) < 92)) return 'Something is already standing here.'; if (this.ortBei(p[0], p[1], 30)) return 'There is food here. Tap next to it.'; if (this.gegner.some(f => f.art === 'feindnest' && Math.hypot(f.x - p[0], f.y - p[1]) < 260)) return 'Another colony lives here.'; if ((this.plaetze || []).some(q => Math.hypot(q.x - p[0], q.y - p[1]) < 110)) return 'That is a launch site.'; return '';
  },
  gruende(x, y, mehr = false) {
    const art = this.bauArt, b = BAU[art], p = this.schiebeRaus([x, y], 46), f = this.bauGrund(art) || this.ortGrund(art, p); if (f) { Ton.spiel('nein'); return this.modusText(f); }
    /* Es bauen die ausgewählten Arbeiterinnen, sonst die vier nächsten freien */
    let leute = [...this.sel].filter(a => a.k === 'arb'); let geholt = null; if (!leute.length) { leute = this.baufrei(p[0], p[1]); if (leute.length === 1 && leute[0].st !== 'nest') geholt = this.spurVon(leute[0]); }
    const n = { art, x: p[0], y: p[1], bau: 0, fertig: false }; this.posten.push(n); this.zucker -= b.z; this.eiweiss -= b.e; this.setzeModus(null);
    /* Baut die Gruppe schon etwas, kommt das neue Gebäude danach dran */
    const baut = leute.some(a => { const t = this.spurVon(a); return t && t.posten; }), nr = this.wartend().length; if (leute.length) this.ordne(leute, { posten: n }, baut); else { this.marke(n.x, n.y, '#ffcf3f'); Ton.spiel('tipp'); }
    /* Reicht es für noch ein Gebäude, bleibt die Auswahl offen */
    if ((BAUBAR[this.nr] || []).some(k => !this.bauGrund(k))) { this.bauListe = true; this.leiste(); }
    /* Umschalt gedrückt oder „Mehrere“ an: gleich noch eins vom selben */
    if (mehr && !this.bauGrund(art)) { this.bauArt = art; this.setzeModus('bauen'); } else this.bauMehr = false;
    if (!leute.length || baut) return Anzeige.meldung(`Queued: ${b.t}.${leute.length ? '' : nr > 1 ? ` ${nr - 1} more come first.` : ' The next free workers will build it.'}`, false, 5); if (geholt) return Anzeige.meldung(`${b.t}: one worker from the group “${this.kurz(geholt.z)}” is building. More ants are faster.`); Anzeige.meldung(`${leute.length} ${leute.length === 1 ? 'ant is building' : 'ants are building'}: ${b.t}. ${leute.length < 4 ? 'More ants are faster.' : ''}`);
  },
  /* Wer kann bauen? Zuerst Freie in der Nähe (bis zu 4). Ist niemand frei, wird eine Arbeiterin abgezogen, die am wenigsten fehlt. */
  baufrei(x, y, abziehen = true) {
    const weg = a => Math.hypot(a.x - x, a.y - y), frei = this.ameisen.filter(a => a.k === 'arb' && a.st === 'nest' && a.l > 35 && !this.sel.has(a)).sort((u, v) => weg(u) - weg(v)).slice(0, 4); if (frei.length || !abziehen) return frei;
    const zahl = new Map(), knapp = this.reicht() < 60 ? 'zucker' : this.eiweiss < 4 ? 'eiweiss' : ''; let best = null, bw = 1e9;
    for (const a of this.ameisen) { if (a.k !== 'arb' || a.l < 35 || a.st === 'trag' || a.st === 'kampf' || a.neu) continue; const t = this.spurVon(a); let w = weg(a) / 260 + (a.last ? 1.5 : 0);
      if (t) { if (t.posten || t.foe) continue; if (!zahl.has(t)) zahl.set(t, this.zahl(t)); const n = zahl.get(t); if (t.ort) { const ueber = n - t.ort.d.need; if (t.ort.d.need > 1 && ueber < 1 && n >= t.ort.d.need) w += 9; /* fehlt sie, kann niemand mehr tragen */ else if (n === 1) w += 5; w += 8 / n; if (knapp === t.ort.d.art) w += 6; } else w += n === 1 ? 5 : 2.5; }
      if (w < bw) { bw = w; best = a; } }
    return best ? [best] : [];
  },
  /* Baustellen ohne Bautrupp, in der Reihenfolge, in der sie eingereiht wurden */
  wartend() { return this.posten.filter(p => !p.fertig && !p.halt && !this.spuren.some(t => !t.tot && (t.posten === p || t.plan.some(q => q.posten === p)))); },
  verteile() { if (this.lehre >= 0) return; for (const p of this.wartend()) { const l = this.baufrei(p.x, p.y, !this.spuren.some(t => t.posten && !t.tot)); if (!l.length) return; const alt = this.leise; this.leise = true; this.los(l, { posten: p }); this.leise = alt; } },
  /* Baustelle aufgeben: Alles Bezahlte kommt zurück */
  abbruch(p) { const i = this.posten.indexOf(p); if (i < 0 || p.fertig) return; this.posten.splice(i, 1); this.zucker += BAU[p.art].z; this.eiweiss += BAU[p.art].e; for (const t of this.spuren.slice()) { t.plan = t.plan.filter(q => q.posten !== p); if (t.posten === p && !t.tot) this.weiter(t); } this.selBau = null; Ton.spiel('tipp'); Anzeige.meldung(`${BAU[p.art].t}: cancelled. You get ${BAU[p.art].z} sugar${BAU[p.art].e ? ` and ${BAU[p.art].e} protein` : ''} back.`); this.leiste(); },
  bauFertig(p) {
    p.fertig = true; Ton.spiel('sieg'); const b = BAU[p.art]; Anzeige.meldung(`Finished: ${b.t}! ${b.x}`, false, 7);
    if (p.art === 'stall') { this.posten.splice(this.posten.indexOf(p), 1); const o = { art: 'laeuse', x: p.x, y: p.y, n: 2, d: FUTTER.laeuse, laeuse: 4, geb: 25, stall: true, wuchs: .25 }; this.orte.push(o); if (this.selBau === p) this.selBau = null; return o; } return null;
  },
  soldatenkammer() { return this.posten.find(p => p.art === 'soldat' && p.fertig); },
  /* Fertige Kämpferinnen kommen aus der Soldatenkammer und warten davor */
  schluepfe(k) { const p = this.soldatenkammer(), n = this.ameisen.length, s = this.sammel; if (p) this.sammel = null; /* der Treffpunkt am Nest gilt für Arbeiterinnen */ this.neueAmeise(k); this.sammel = s; const a = this.ameisen[n]; if (!p || !a) return; const q = this.schiebeRaus([p.x + 20, p.y + 88], 24); a.x = a.zx = p.x + (Math.random() - .5) * 30; a.y = a.zy = p.y + 30; if (a.st === 'nest') { a.b = { x: q[0], y: q[1] }; a.t = 0; } let z = p.treff; if (z && !this.gueltig(z)) z = p.treff = null; if (z) { let tr = this.spuren.find(t => !t.tot && (z.foe ? t.foe === z.foe : t.z === z)); if (!tr) { tr = this.mache(z); tr.nr = this.freieNr(tr); } this.geheDirekt(a, tr); } },
  zurSoldatenkammer() {
    const p = this.posten.find(p => p.art === 'soldat'); if (!p) { Ton.spiel('nein'); return Anzeige.meldung(this.stufe < 2 ? 'First upgrade the nest to level 2, then build a soldier chamber.' : 'Build a soldier chamber first. You find it under “Build”.', true, 6); }
    this.waehleBau(p); const q = schirm(p.x, p.y); if (q[0] < 60 || q[1] < 120 || q[0] > vw - 60 || q[1] > vh - 200) { cam.x = p.x; cam.y = p.y; this.grenzen(); }
  },
  zuchtText() { const z = {}; for (const q of this.zucht) z[q.k] = (z[q.k] || 0) + 1; const q = this.zucht[0]; return `Growing up: ${Object.keys(z).map(k => `${z[k]} ${z[k] === 1 ? this.werte(k).t : this.werte(k).viele}`).join(', ')}. The next one in ${Math.max(1, Math.ceil(KASTE[q.k].zeit * this.brutZeit() - q.t))} s.`; },
  /* Kampfameisen und Säureschützinnen wachsen aus besonders gut gefütterten Larven */
  zuechte(k) {
    const q = KASTE[k]; if (!this.hatBau('soldat')) { Ton.spiel('nein'); return Anzeige.meldung(this.stufe < 2 ? 'First upgrade the nest to level 2, then build a soldier chamber.' : 'You need a soldier chamber for that. You find it under “Build”.', true, 6); }
    const fz = Math.ceil(q.z - this.zucker), fe = Math.ceil(q.e - this.eiweiss); if (fz > 0 || fe > 0) { Ton.spiel('nein'); return Anzeige.meldung(`${q.t}: ${q.z} sugar and ${q.e} protein. Still needed: ${[fz > 0 ? fz + ' sugar' : '', fe > 0 ? fe + ' protein' : ''].filter(Boolean).join(' and ')}.`, true); }
    if (this.nr === 9 && this.voll()) return; if (this.brutZahl() >= this.platz()) { Ton.spiel('nein'); return Anzeige.meldung('The brood chamber is full.', true); } this.zucker -= q.z; this.eiweiss -= q.e; this.zucht.push({ k, t: 0 }); Ton.spiel('ei');
  },
  bautenTakt(dt) {
    for (let i = this.zucht.length - 1; i >= 0; i--) { const q = this.zucht[i]; if ((q.t += dt) > KASTE[q.k].zeit * this.brutZeit()) { this.zucht.splice(i, 1); this.schluepfe(q.k); Ton.vor('schluepf', this.nest.x, this.nest.y); if (!this.erst[q.k]) { this.erst[q.k] = 1; Anzeige.meldung(q.k === 'sonder' ? `Your first ${KASTE.sonder.t}! ${KASTE.sonder.x}` : q.k === 'kampf' ? 'Your first fighter ant! She is tough and bites hard. She does not carry food.' : 'Your first acid shooter! She sprays from a distance and is strong against big animals and nests. Put fighter ants in front of her!', false, 8); } } }
    Boden.takt(this, dt); Voelker.takt(this, dt); Duft.takt(this, dt); for (const o of this.orte) if (o.stall) { o.n = Math.min(o.laeuse * 2.5, o.n + o.laeuse * .05 * (this.klima ? this.klima.laus : 1) * dt); if (o.laeuse < 8 && (o.geb -= dt) <= 0) { o.geb = 25; o.laeuse++; } }
    for (const s of this.strahlen) s.t -= dt; if (this.strahlen.length && this.strahlen[0].t <= 0) this.strahlen = this.strahlen.filter(s => s.t > 0);
    for (const p of this.posten) if ((p.art === 'turm' || p.art === 'festung') && p.fertig && (p.cd = (p.cd || 0) - dt) <= 0) { const F = p.art === 'festung'; let z = null, bd = this.turmWeite(p); for (const f of this.gegner) { if (f.st === 'weg' || (JAGD[f.art] && !JAGD[f.art].aggr) || f.h > 20 || f.art === 'feindnest' || (f.art === 'sammler' && !f.wut)) continue; const d = Math.hypot(f.x - p.x, f.y - p.y); if (d < bd) { bd = d; z = f; } } if (z && z.leute) z = Einzeln.naechste(z, p.x, p.y) || z; if (z) { p.cd = .8; z.hp -= (klein(z) ? 6 : 4) * (F ? 3 : 1) * (1 + .7 * ((p.lv || 1) - 1)) * (1 + this.plus('kiefer')) / zaeh(z); for (let i = 0; i < (F ? 3 : p.lv || 1); i++) this.strahl(p.x + (F ? (i - 1) * 24 : 0), p.y, F ? 112 : 68, z.x, z.y); } else p.cd = .25; }
  },
  strahl(x, y, h, zx, zy) { if (this.strahlen.length < 60) this.strahlen.push({ x, y, h, zx, zy, t: .32 }); },
  /* Säure als kleine Tropfen im Bogen, liegt in 2D und 3D über dem Bild */
  strahlBild() { g.fillStyle = '#e6ff6a'; g.strokeStyle = '#5d7a00'; g.lineWidth = 1; for (const s of this.strahlen) { const q = 1 - s.t / .32; for (let i = 0; i < 3; i++) { const k = clamp(q * 1.25 - i * .12, 0, 1), p = schirm(s.x + (s.zx - s.x) * k, s.y + (s.zy - s.y) * k, s.h * (1 - k) + 10 * k + Math.sin(k * Math.PI) * 24); if (p[2] >= 1) continue; g.beginPath(); g.arc(p[0], p[1], clamp(3.4 * cam.z, 2, 5), 0, TAU); g.fill(); g.stroke(); } } }
});
