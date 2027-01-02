'use strict';
/* ================= Auswählen, Befehle geben, Kamera führen (alle Karten von oben) =================
   Finger: Tippen wählt aus oder gibt ein Ziel, Ziehen schiebt die Karte, Halten und Ziehen spannt einen Rahmen auf.
           Zwei Finger: auf und zu = Zoom, drehen = Karte drehen, beide hoch oder runter = Karte neigen.
   Maus:   links wählen (Ziehen = Rahmen), rechts Befehl (Ziehen = Karte schieben), Mitte ziehen = drehen und neigen, Rad = Zoom. */
Object.assign(M2, {
  /* ---------- Auswahl ---------- */
  waehle(liste, dazu = false) { const s = dazu ? new Set(this.sel) : new Set(); for (const a of liste) s.add(a); this.sel = s; this.selNest = false; this.selBau = null; this.bauListe = false; if (this.modus) this.setzeModus(null); this.gewaehlt = this.selTr(); Ton.spiel('tipp'); this.leiste(); },
  abwaehlen() { this.sel = new Set(); this.selNest = false; this.selBau = null; this.bauListe = false; this.gewaehlt = null; if (this.modus) this.setzeModus(null); this.leiste(); },
  waehleNest() { this.abwaehlen(); this.selNest = true; Ton.spiel('tipp'); this.leiste(); },
  spurVon(a) { let t = a.neu || a.tr; while (t && t.next) t = t.next; return t && !t.tot ? t : null; },
  /* Gehört die ganze Auswahl zu einer Gruppe? */
  selTr() { let t = null; for (const a of this.sel) { const q = this.spurVon(a); if (!q || (t && t !== q)) return null; t = q; } return t; },
  waehleGruppe(t) { if (this.modus === 'danach') this.setzeModus(null); this.waehle(this.ameisen.filter(a => this.spurVon(a) === t)); },
  /* Schilder unten: in Missionen eines je Gruppe, in Stadt und Freiem Spiel eines je Tätigkeit */
  schilder() {
    const l = this.gruppen(); if (this.nr < 8) return l.slice(0, 9).map(t => ({ nr: t.nr, art: this.artVon(t), t: this.kurz(t.z), n: this.zahl(t), an: t === this.gewaehlt }));
    const z = {}, s = {}; for (const a of this.ameisen) { const t = this.spurVon(a); if (!t) continue; const k = this.artVon(t); z[k] = (z[k] || 0) + 1; if (this.sel.has(a)) s[k] = (s[k] || 0) + 1; } { const l = this.kriegerFrei(); if (l.length) { z.krieger = l.length; s.krieger = l.filter(a => this.sel.has(a)).length; } } return ['zucker', 'eiweiss', 'bau', 'kampf', 'wache', 'krieger'].filter(k => z[k]).map(k => ({ art: k, t: ARTBILD[k][0], n: z[k], an: s[k] === z[k] && this.sel.size === z[k] }));
  },
  /* Krieger ohne Aufgabe */
  kriegerFrei() { return this.ameisen.filter(a => a.k !== 'arb' && !a.tot && !this.spurVon(a)); },
  waehleArt(k) { if (k === 'krieger') return this.waehle(this.kriegerFrei()); this.waehle(this.ameisen.filter(a => { const t = this.spurVon(a); return t && this.artVon(t) === k; })); },
  /* Ab drei Arbeiterinnen, die seit einigen Sekunden nichts tun, leuchtet „Alle Freien“ sanft. In den Einführungen zeigt schon der Rundgang, wohin es geht. */
  faul() { if (this.lehre >= 0 || this.freie() < 3) { this.faulSeit = null; return false; } if (this.faulSeit == null || this.faulSeit > this.t) this.faulSeit = this.t; const an = this.t - this.faulSeit > 5; if (an && this.t > 150 && (this.nr === 8 || this.nr === 9) && !this.erst.ruhe && !stand.gelesen.ruhe) { this.erst.ruhe = 1; Anzeige.meldung('Faule Ameisen? Die gibt es wirklich! Mehr dazu steht im Forscherbuch.', false, 7); } return an; },
  waehleFreie() { const l = this.ameisen.filter(a => a.st === 'nest'); if (!l.length) { Ton.spiel('nein'); return Anzeige.meldung('Alle Ameisen haben zu tun.'); } this.waehle(l); },
  waehleRahmen([x0, y0, x1, y1], dazu) { const a = Math.min(x0, x1), b = Math.max(x0, x1), c = Math.min(y0, y1), d = Math.max(y0, y1), l = this.ameisen.filter(q => { const p = schirm(q.x, q.y, 4); return p[0] > a && p[0] < b && p[1] > c && p[1] < d && !(p[2] >= 1); }); if (l.length) this.waehle(l, dazu); else if (!dazu) this.abwaehlen(); },
  /* Welche Ameise ist gemeint? Schon beim Aufsetzen des Fingers gemerkt, denn bis zum Loslassen ist sie weitergelaufen.
     Ohne Auswahl darf man großzügig danebentippen. Mit Auswahl zählt es genauer, sonst ginge kein Befehl mehr auf die Wiese. */
  gemeint(px, py, dazu) {
    const maus = zeiger === 'mouse', R = this.sel.size && !dazu ? maus ? 15 : 22 : maus ? 22 : 38, d = this.druckA; let a = null, n = 99; if (d && !d.a.tot && this.ameisen.includes(d.a) && Math.hypot(d.x - px, d.y - py) < 14 && d.n < R) { a = d.a; n = d.n; } else { a = this.ameiseBei(px, py, R); if (a) { const p = schirm(a.x, a.y, 5); n = Math.hypot(p[0] - px, p[1] - py); } } return a ? { a, n } : null;
  },
  druck(px, py) { const a = !this.modus && this.ameiseBei(px, py, zeiger === 'mouse' ? 22 : 38); this.druckA = null; if (!a) return; const p = schirm(a.x, a.y, 5); this.druckA = { a, x: px, y: py, n: Math.hypot(p[0] - px, p[1] - py), t: performance.now() }; },
  /* Reihum: die nächste Ameise in der Nähe, die noch nicht dran war */
  andere() {
    const a = [...this.sel][0]; if (!a) return; const war = this.reihum = this.reihum && this.reihum.has(a) ? this.reihum : new Set([a]), nah = l => l.reduce((b, q) => !b || Math.hypot(q.x - a.x, q.y - a.y) < Math.hypot(b.x - a.x, b.y - a.y) ? q : b, null); let l = this.ameisen.filter(q => !q.tot && q !== a && !war.has(q)), b = nah(l); if (!b || Math.hypot(b.x - a.x, b.y - a.y) > 420) { war.clear(); war.add(a); b = nah(this.ameisen.filter(q => !q.tot && q !== a)); } if (!b) return Ton.spiel('nein'); war.add(b); this.waehle([b]); const p = schirm(b.x, b.y, 4); if (p[0] < 30 || p[0] > vw - 30 || p[1] < 110 || p[1] > vh - 130) Steuer.zeige([b]);
  },
  ameiseBei(px, py, R) { let b = null, bd = R; for (const a of this.ameisen) { const p = schirm(a.x, a.y, 5); if (p[2] >= 1) continue; const d = Math.hypot(p[0] - px, p[1] - py); if (d < bd) { bd = d; b = a; } } return b; },
  /* Umkreis für den Doppeltipp: auf dem Bildschirm immer etwa gleich groß, auf der Wiese weder winzig noch riesig */
  umkreis() { return clamp(Math.min(vw, vh) * .3 / cam.z, 130, 420); },
  sichtbareWie(a) { return this.ameisen.filter(q => { if (q.k !== a.k) return false; const p = schirm(q.x, q.y, 4); return p[0] > 0 && p[0] < vw && p[1] > 0 && p[1] < vh && !(p[2] >= 1); }); },
  bauBei(x, y) { return this.posten.find(p => Math.hypot(p.x - x, p.y - y) < Math.max(46, 24 / cam.z)); },
  haelfte() { const l = [...this.sel]; if (l.length < 2) return; const n = Math.ceil(l.length / 2); l.sort((a, b) => a.st.localeCompare(b.st) || a.k.localeCompare(b.k)); const alt = l.length; this.waehle(l.slice(0, n)); Anzeige.meldung(`Die Hälfte von ${alt} ${alt % 2 ? 'ist ungefähr' : 'ist'} ${n}.`, false, 3); },

  /* ---------- Befehle ---------- */
  marke(x, y, f) { this.marken.push({ x, y, f, t: .7 }); },
  /* z ist { ort }, { foe }, { posten } oder { x, y }. danach = hinten an die Aufgaben anhängen */
  ordne(leute, z, danach = false) {
    let l = leute.filter(a => !a.tot && this.ameisen.includes(a)); if (!l.length) return null; const q = z.ort || z.foe || z.posten || z; this.marke(q.x, q.y, z.foe ? '#ff3b2a' : z.ort ? FARBE[z.ort.d.art] : '#3fae2a');
    if (danach) { const trs = new Set(l.map(a => this.spurVon(a)).filter(Boolean)); if (trs.size) { for (let t of trs) { const mit = l.filter(a => this.spurVon(a) === t); if (mit.length < this.zahl(t)) { const n = this.mache(t.z); n.plan = [...t.plan]; n.nr = this.freieNr(n); for (const a of mit) { if (a.neu) a.neu = n; else a.tr = n; } t = n; } if (t.plan.length >= 5) { Ton.spiel('nein'); Anzeige.meldung('Mehr als 5 weitere Aufgaben merken sie sich nicht.', true); } else t.plan.push(z); } Ton.spiel('tipp'); return [...trs][0]; } }
    if (z.ort || z.posten) { /* Kampfameisen tragen und bauen nicht, sie passen auf */ const k = l.filter(a => a.k !== 'arb'); l = l.filter(a => a.k === 'arb'); if (k.length) { this.los(k, { x: q.x + 46, y: q.y + 30 }); if (!l.length) { Anzeige.meldung('Kämpferinnen sammeln und bauen nicht. Sie bewachen die Stelle.', false, 4); return null; } } }
    return this.los(l, z);
  },
  freieNr(tr) { let nr = 1; while (this.spuren.some(t => t !== tr && t.alpha > 0 && t.nr === nr && !t.tot)) nr++; return nr; },
  los(l, z) {
    if (z.posten) z.posten.halt = false;
    /* Wer schon dort arbeitet, bekommt Verstärkung statt einer zweiten Gruppe */
    let tr = (z.ort || z.foe || z.posten) && this.spuren.find(t => !t.tot && (z.ort ? t.ort === z.ort : z.foe ? t.foe === z.foe : t.posten === z.posten)); if (!tr) { tr = this.mache(z); tr.nr = this.freieNr(tr); }
    this.erst.spur = 1; let i = 0; for (const a of l) { if (this.spurVon(a) === tr && a.st !== 'kampf') continue; if (a.st === 'trag' || (a.last && a.st === 'zurueck')) { a.neu = tr; continue; } a.neu = null; a.foe = null; a.befehl = false; if (a.st === 'nest' || a.st === 'bereit') { a.st = 'bereit'; a.t = i++ * .07; a.tr = tr; a.s = 0; } else this.geheDirekt(a, tr); }
    if (z.ort && z.ort.d.need > l.length && this.zahl(tr) < z.ort.d.need) Anzeige.meldung(`Ihr seid ${this.zahl(tr)}. Zum Tragen braucht ihr ${z.ort.d.need}. Wie viele fehlen noch?`, true, 5); if (!this.leise) Ton.spiel('los'); this.gewaehlt = this.selTr(); return tr;
  },
  heimRufen(l) { for (const a of l) { const bt = this.spurVon(a); if (bt && bt.posten && !bt.posten.fertig) bt.posten.halt = true;  a.neu = null; if (a.st === 'trag' || a.st === 'nest') continue; if (a.last) continue; a.foe = null; a.befehl = false; if (a.st === 'bereit') { a.st = 'nest'; a.tr = null; a.t = 0; } else this.geheHeim(a); } Ton.spiel('los'); },
  /* Quer übers Feld, auf dem kürzesten Weg um alle Hindernisse */
  geheDirekt(a, tr) { a.tr = tr; a.last = a.last || null; const p = tr.pts[Math.min(tr.pts.length - 1, Math.round(tr.L / 8))], q = tr.foe || { x: p[0], y: p[1] }; a.weg = this.weg(a.x, a.y, q.x, q.y); a.wi = 0; a.st = 'marsch'; },
  geheHeim(a) { let b = this.nest; for (const q of this.basen()) if (Math.hypot(q.x - a.x, q.y - a.y) < Math.hypot(b.x - a.x, b.y - a.y)) b = q; a.tr = null; a.neu = null; a.b = b; a.foe = null; a.befehl = false; a.weg = this.weg(a.x, a.y, b.x, b.y); a.wi = 0; a.st = 'marsch'; },
  marschiere(a, v, dt) {
    const w = a.weg, tr = a.tr; if (!w || (tr && tr.tot)) { if (tr && tr.tot && tr.next) return this.geheWeiter(a); if (tr || !w) return this.geheHeim(a); }
    if (tr && tr.foe && Math.hypot(tr.foe.x - a.x, tr.foe.y - a.y) < 170 && this.freieSicht([a.x, a.y], [tr.foe.x, tr.foe.y])) { a.st = 'kampf'; a.foe = tr.foe; a.befehl = true; return; }
    while (a.wi < w.length - 1 && Math.hypot(w[a.wi][0] - a.x, w[a.wi][1] - a.y) < 20) a.wi++; const p = w[a.wi], n = w[Math.min(w.length - 1, a.wi + 1)], l = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1, d = this.gehe(a, p[0] - (n[1] - p[1]) / l * a.off, p[1] + (n[0] - p[0]) / l * a.off, v, dt);
    if (a.wi >= w.length - 1 && d < 26) { a.weg = null; if (!tr) this.daheim(a); else { a.s = tr.L; a.st = 'hin'; } }
  },
  /* Futter alle? Dann gleiches Futter in der Nähe weitersammeln, wenn die Gruppe groß genug ist */
  naechstes(tr) { const o = tr.ort, n = this.zahl(tr); let b = null, bd = 330; for (const q of this.orte) { if (q === o || !lebt(q) || q.d.tausch || (q.art === 'tote') !== (o.art === 'tote') || q.d.art !== o.d.art || q.d.need > n || this.spuren.some(t => !t.tot && t.ort === q)) continue; if (this.gegner.some(f => (f.art === 'spinne' || f.art === 'feindnest') && Math.hypot((f.hx || f.x) - q.x, (f.hy || f.y) - q.y) < 260)) continue; const d = Math.hypot(q.x - o.x, q.y - o.y); if (d < bd) { bd = d; b = q; } } if (!b) return null; if (o.art !== 'tote') Anzeige.meldung(`Eine Gruppe hat gleich daneben etwas gefunden: ${b.d.t}.`, false, 3.5); return { ort: b }; },
  /* Treffpunkt: Dorthin laufen alle neuen Ameisen */
  setzeTreff(z) { if (this.treffBau) return this.setzeTreffBau(z); this.sammel = z.foe ? { x: z.foe.x, y: z.foe.y } : z; const q = z.ort || z.foe || z.posten || z; this.marke(q.x, q.y, '#ffcf3f'); Ton.spiel('tipp'); Anzeige.meldung(`Alle neuen Ameisen gehen jetzt dorthin: ${this.sammel.ort ? this.sammel.ort.d.t : 'Treffpunkt'}.`); },
  /* Sammelpunkt der Soldatenkammer: ein Ort oder ein Feind. Auf die Kammer selbst gesetzt, verschwindet er wieder. */
  setzeTreffBau(z) {
    const p = this.treffBau; this.treffBau = null; if (!p || !this.posten.includes(p)) return; const q = z.ort || z.foe || z.posten || z; Ton.spiel('tipp'); if (z.posten === p || Math.hypot(q.x - p.x, q.y - p.y) < 70) { p.treff = null; Anzeige.meldung('Sammelpunkt gelöscht. Neue Kämpferinnen warten vor der Kammer.', false, 4); return this.leiste(); }
    p.treff = z.foe && z.foe.art !== 'feindnest' ? { foe: z.foe } : { x: q.x, y: q.y }; this.marke(q.x, q.y, '#ff8a2a'); Anzeige.meldung(z.foe ? 'Neue Kämpferinnen greifen gleich dort an.' : 'Neue Kämpferinnen gehen gleich dorthin.', false, 4); this.leiste();
  },
  zumTreffpunkt(a) { const z = this.sammel; if (!this.gueltig(z)) { this.sammel = null; return; } let tr = this.spuren.find(t => !t.tot && (z.ort ? t.ort === z.ort : t.z === z)); if (z.ort && a.k !== 'arb') return; if (!tr) { tr = this.mache(z); tr.nr = this.freieNr(tr); } a.tr = tr; a.st = 'bereit'; a.t = .4; a.s = 0; },

  /* ---------- Tippen und Klicken ---------- */
  zielUnter(x, y, px, py) { const f = this.gegnerBei(x, y); if (f) return { foe: f }; const b = this.bauBei(x, y); if (b && !b.fertig) return { posten: b }; const o = this.ortBei(x, y, Math.max(20, 16 / cam.z)); return o ? { ort: o } : null; },
  tipp(px, py, doppelt = false, maus = false, dazu = false) {
    const [x, y] = welt(px, py), drin = x > 0 && y > 0 && x < this.W && y < this.H, boden = () => { const p = this.schiebeRaus([x, y], 30); return { x: p[0], y: p[1] }; }, m = this.modus; if (!drin) { if (!m) this.abwaehlen(); return; } const z = this.zielUnter(x, y, px, py);
    if (m === 'danach') { this.ordne([...this.sel], z || boden(), true); const t = this.selTr(); if (t) this.modusText(`Aufgabe ${t.plan.length + 1}: ${this.name(z || boden())}. Noch ein Ziel?`); return; }
    if (m === 'bauen') return this.gruende(x, y, dazu || this.bauMehr); if (m === 'treff') { this.setzeModus(null); return this.setzeTreff(z || boden()); }
    const pl = this.plaetze && this.plaetze.find(p => Math.hypot(p.x - x, p.y - y) < 72), T = this.gemeint(px, py, dazu), nd = Math.hypot(x - this.nest.x, y - this.nest.y), hg = this.sel.size || this.lehre >= 0 ? 0 : this.stufe > 1 ? 34 : 18, /* ohne Auswahl zählt der ganze Hügel */ amNest = nd < Math.max(70 + hg, 30 / cam.z), kern = nd < Math.max(48 + hg, 24 / cam.z);
    /* Ganz nah getroffen: Die Ameise geht vor Nest, Gebäude und Futter. Nur ungefähr getroffen: Dann gewinnt, was dort steht. */
    this.druckA = null; const ortP = z && z.ort && schirm(z.ort.x, z.ort.y, 5), genau = T && T.n <= 11 && !(T.a.st === 'nest' && kern) && (!ortP || Math.hypot(ortP[0] - px, ortP[1] - py) > 20), a = T && (genau || T.n <= 22 || !(amNest || pl || this.bauBei(x, y))) ? T.a : null;
    /* Wie in Strategiespielen: Doppelklick auf eine Ameise wählt alle gleichen im Umkreis, ein dritter Klick alle gleichen im Bild. Krieger gehen dabei immer vor, auch wenn sie auf dem Nest oder vor einem Gebäude stehen. */
    const krieger = a && a.k !== 'arb', jetzt = performance.now(); { const u = this.tippU; this.tippU = null; if (!doppelt && u && jetzt - u.t < 560 && !u.a.tot && Math.hypot(u.x - px, u.y - py) < 40) return this.waehle(this.sichtbareWie(u.a), dazu); } /* dritter Tipp: alle gleichen im Bild */
    if (doppelt && this.tippA && jetzt - this.tippT < 700 && !this.tippA.tot) { const q = this.tippA, R = this.umkreis(); this.tippA = null; this.doppelT = jetzt; this.tippU = { a: q, t: jetzt, x: px, y: py }; this.kreisT = { x: q.x, y: q.y, R, t: jetzt }; return this.waehle(this.ameisen.filter(b => b.k === q.k && !b.tot && Math.hypot(b.x - q.x, b.y - q.y) <= R), dazu); }
    if (krieger && !(this.sel.size && !dazu && z && z.foe)) { this.tippA = a; this.tippT = jetzt; this.waehle([a], dazu); if (!this.erst.doppel) { this.erst.doppel = 1; Anzeige.meldung(maus ? 'Tipp: Doppelklick wählt alle gleichen Ameisen im Umkreis, dreifach alle im Bild.' : 'Tipp: Doppelt tippen wählt alle gleichen Ameisen im Umkreis, dreimal tippen alle im Bild.', false, 5); } return; }
    if (this.sel.size && !dazu) {
      if (z) return void this.ordne([...this.sel], z); if (this.bauListe && !amNest) { this.bauListe = false; return this.leiste(); } if (amNest) return doppelt ? Innen.auf() : this.waehleNest(); const b = this.bauBei(x, y); if (b) return this.waehleBau(b); if (a) return this.waehleEine(a, false, jetzt); if (maus) return this.abwaehlen(); if (pl) return this.f.platzBlatt.call(this, pl); return void this.ordne([...this.sel], boden());
    }
    if (!dazu && Sicht.vermisst(this, x, y)) return void Sicht.schicke(this, x, y, boden());
    if (doppelt && amNest && !dazu && !(z && z.foe)) return Innen.auf(); if (genau && !dazu && !(z && z.foe)) return this.waehleEine(a, false, jetzt);
    if (z && z.foe) return this.befehl(z); if (z && z.ort) return this.befehl(z); if (pl && !dazu) return this.f.platzBlatt.call(this, pl);
    if (a && (dazu || !(kern || (amNest && a.st === 'nest' && !maus)))) return this.waehleEine(a, dazu, jetzt); if (amNest) return this.waehleNest(); const b = this.bauBei(x, y); if (b) return this.waehleBau(b);
    const t = this.gruppeBei(x, y); if (t) return this.waehleGruppe(t); if (!doppelt && Sicht.schicke(this, x, y, boden())) return; if (this.selNest || this.selBau || this.bauListe) return this.abwaehlen(); if (doppelt) zoomZu(1.7, px, py);
  },
  /* Ein Tipp wählt genau diese Ameise. Der Knopf „Gruppe“ nimmt alle dazu, die an derselben Aufgabe arbeiten. */
  waehleEine(a, dazu, jetzt) { this.tippA = a; this.tippT = jetzt; this.reihum = null; this.waehle([a], dazu); if (!dazu && !this.erst.eine && this.lehre < 0 && this.mitGruppe(a).length > 1) { this.erst.eine = 1; Anzeige.meldung('Nur diese Ameise ist gewählt. „Gruppe“ nimmt alle dazu, die mit ihr arbeiten.', false, 6); } },
  mitGruppe(a) { const t = this.spurVon(a); return t ? this.ameisen.filter(q => this.spurVon(q) === t) : [a]; },
  /* Rechtsklick: immer ein Befehl */
  rechts(px, py, danach) {
    if (this.modus) return this.setzeModus(null); if (this.bauListe) { this.bauListe = false; return this.leiste(); } const [x, y] = welt(px, py); if (x < 0 || y < 0 || x > this.W || y > this.H) return; const p = this.schiebeRaus([x, y], 30), z = this.zielUnter(x, y, px, py) || { x: p[0], y: p[1] };
    if (this.sel.size) { if (Math.hypot(x - this.nest.x, y - this.nest.y) < 62) return this.heimRufen([...this.sel]); return void this.ordne([...this.sel], z, danach); } if (this.selNest) return this.setzeTreff(z); if (this.selBau && this.selBau.fertig && this.selBau.art === 'soldat') { this.treffBau = this.selBau; return this.setzeTreff(z); } if (z.ort || z.foe) this.befehl(z);
  },
  waehleBau(b) { this.abwaehlen(); this.selBau = b; Ton.spiel('tipp'); this.leiste(); },
  setzeModus(m) {
    if (m === 'danach' && !this.selTr()) { Ton.spiel('nein'); return Anzeige.meldung('Gib ihnen zuerst eine Aufgabe.', true); } this.modus = m; this.geist = null; this.modusT = m === 'danach' ? 'Tippe auf das nächste Ziel.' : m === 'treff' ? 'Wohin sollen neue Ameisen gehen?' : m === 'bauen' ? `Wohin: ${BAU[this.bauArt].t}? Tippe auf die Karte.` : ''; if (m) { Ton.spiel('tipp'); this.bauListe = false; } this.leiste();
  },
  modusText(t) { this.modusT = t; this.leiste(); },

  /* ---------- Leiste: zeigt nur, was zur Auswahl passt ---------- */
  befehle() {
    const b = [], arm = (z, e) => this.zucker < z || this.eiweiss < e, pr = (z, e) => `${z ? z + ICON.zucker : ''}${e ? e + ICON.eiweiss : ''}`; if (this.modus) return [...(this.modus === 'bauen' && this.bauMax(this.bauArt) - this.zahlBau(this.bauArt) > 1 ? [['mehrere', ICON.liste, 'Mehrere', '', this.bauMehr ? 'an' : '']] : []), ['fertig', ICON.haken, 'Fertig', '', '']];
    const X = this.f.extra, extra = () => { if (X) { const an = X.bereit.call(this); b.push(['extra', ICON[X.icon], X.name, typeof X.preis === 'function' ? X.preis() : X.preis, an === null ? '' : an ? 'bereit' : 'arm']); } }, ei = n => ['ei' + (n > 1 ? n : ''), ICON.brut, n > 1 ? n + ' Eier' : 'Ei', pr(0, n * this.eiPreis()), this.eiweiss < n * this.eiPreis() ? 'arm' : ''];
    if (this.bauListe) { for (const art of BAUBAR[this.nr] || []) { const q = BAU[art]; b.push(['bau_' + art, BAUBILD[art] || ICON[q.icon], q.kurz, this.stufe < q.stufe ? (this.nr >= 8 ? ZEIT[q.stufe - 1].t : 'Stufe ' + q.stufe) : this.zahlBau(art) >= this.bauMax(art) ? 'gebaut' : pr(q.z, q.e), this.bauGrund(art) ? 'arm' : '']); } b.push(['zurueck', ICON.weg, 'Zurück', '', '']); return b; }
    if (this.sel.size) { const arb = [...this.sel].some(a => a.k === 'arb'); const eine = this.sel.size === 1 && this.lehre < 0, gr = eine ? this.mitGruppe([...this.sel][0]).length : 0; if (gr > 1) b.push(['gruppe', ICON.ameise, 'Gruppe', String(gr), '']); if (eine) b.push(['andere', ICON.reihum, 'Andere', '', '']); if (this.sel.size > 1) b.push(['halb', torte(.5), 'Hälfte', '', '']); if (!eine || this.selTr()) b.push(['danach', ICON.liste, 'Danach', '', this.selTr() ? '' : 'arm']); if (arb) b.push(['bauen', ICON.schaufel, 'Bauen', '', '']); b.push(['heim', ICON.heim, 'Ins Nest', '', '']); if (this.nr >= 8 && gr < 2) b.push(['weg', ICON.fort, this.wegBis > performance.now() ? 'Sicher?' : 'Auflösen', '', this.wegBis > performance.now() ? 'an' : '']); b.push(['ab', ICON.weg, 'Fertig', '', '']); return b; }
    if (this.selNest) {
      const gs = this.geplant(), [z, e] = this.preis(gs), kann = gs < this.maxStufe() && this.zucker >= z && this.eiweiss >= e; b.push(['innen', ICON.schild, 'Kammern', this.forsch ? `${Math.ceil(this.forsch.t)} s${this.schlange.length ? ' +' + this.schlange.length : ''}` : '', this.lehre >= 0 ? 'arm' : this.forsch ? 'an' : '']); b.push(ei(1), ei(5)); if ((BAUBAR[this.nr] || []).includes('soldat')) b.push(['zursoldat', BAUBILD.soldat || ICON.kiefer, 'Soldaten', this.hatBau('soldat') ? (this.zucht.length ? `${this.zucht.length} wachsen` : '') : 'bauen', '']);
      b.push(['stufe', ICON.hoch, this.nr >= 8 ? ZEIT[Math.min(4, gs)].t : 'Stufe ' + Math.min(3, gs + 1), this.stufe >= this.maxStufe() ? 'fertig' : gs >= this.maxStufe() ? `noch ${Math.ceil(this.bauT) + this.nestPlan * 10} s` : pr(z, e), kann ? (this.nr === 1 || this.stufe < 2 ? 'bereit' : '') : 'arm'], ['treff', ICON.fahne, 'Treff', '', this.sammel ? 'an' : '']); return b;
    }
    if (this.selBau) { if (!this.selBau.fertig) b.push(['abbruch', ICON.weg, 'Abbrechen', pr(BAU[this.selBau.art].z, BAU[this.selBau.art].e), '']); else if (TURMPREIS[this.selBau.art]) { const q = this.turmPreis(this.selBau); b.push(['turmhoch', ICON.hoch, q ? `Stufe ${(this.selBau.lv || 1) + 1}` : 'Fertig', q ? pr(q[0], q[1]) : 'höchste', this.turmGrund(this.selBau) ? 'arm' : 'bereit']); const n = this.posten.filter(p => p.fertig && p.art === this.selBau.art && this.turmPreis(p)).length; if (n > (q ? 1 : 0)) b.push(['turmalle', ICON.turm, 'Alle', `${n} Hügel`, this.posten.some(p => p.fertig && p.art === this.selBau.art && !this.turmGrund(p)) ? '' : 'arm']); } if (this.selBau.fertig && this.selBau.art === 'soldat') for (const k of this.nr >= 8 ? ['kampf', 'saeure', 'sonder'] : ['kampf', 'saeure']) { const n = this.zucht.filter(q => q.k === k).length; b.push([k, ICON[KASTE[k].icon], (k === 'kampf' ? 'Kampf' : k === 'saeure' ? 'Säure' : KASTE.sonder.kurz) + (n ? ` (${n})` : ''), pr(KASTE[k].z, KASTE[k].e), arm(KASTE[k].z, KASTE[k].e) ? 'arm' : '']); } if (this.selBau.fertig && this.selBau.art === 'soldat') b.push(['trefbau', ICON.fahne, 'Sammeln', '', this.selBau.treff ? 'an' : '']); b.push(['ab', ICON.weg, 'Fertig', '', '']); return b; }
    const [z, e] = this.preis(), kann = this.stufe < this.maxStufe() && !this.bauT && this.zucker >= z && this.eiweiss >= e; b.push(['freie', ICON.ameise, 'Alle Freien', String(this.freie(true)), this.freie(true) ? this.faul() ? 'faul' : '' : 'arm'], ['nest', ICON.huegel, 'Nest', kann ? this.zeitName(this.stufe + 1) : '', kann && (this.nr === 1 || this.stufe < 2) ? 'bereit' : ''], ei(1), ['bauen', ICON.schaufel, 'Bauen', '', '']); extra(); return b;
  },
  tu(id) {
    Ton.start(); const l = [...this.sel]; if (id.startsWith('bau_')) { const art = id.slice(4), g2 = this.bauGrund(art); if (g2) { Ton.spiel('nein'); return Anzeige.meldung(g2, true, 6); } this.bauArt = art; this.bauTip = null; this.setzeModus('bauen'); return Anzeige.meldung(BAU[art].x, false, 6); }
    switch (id) {
      case 'fertig': this.bauMehr = false; return this.setzeModus(null); case 'mehrere': this.bauMehr = !this.bauMehr; Ton.spiel('tipp'); return this.leiste(); case 'ei': return this.eier(1); case 'ei5': return this.eier(5); case 'kampf': case 'saeure': case 'sonder': return this.zuechte(id); case 'trefbau': { const p = this.selBau; this.setzeModus('treff'); this.treffBau = p; return this.modusText('Wohin sollen neue Kämpferinnen gehen? Tippe auf die Karte.'); } case 'zursoldat': return this.zurSoldatenkammer(); case 'stufe': return this.ausbau(); case 'innen': return Innen.auf(); case 'abbruch': return this.selBau && this.abbruch(this.selBau); case 'treff': return this.setzeModus('treff'); case 'extra': return this.f.extra.tun.call(this);
      case 'bauen': this.bauListe = true; Ton.spiel('tipp'); return this.leiste(); case 'zurueck': this.bauListe = false; return this.leiste(); case 'halb': return this.haelfte(); case 'gruppe': return l[0] && this.waehle(this.mitGruppe(l[0])); case 'andere': return this.andere(); case 'danach': return this.setzeModus('danach'); case 'heim': this.heimRufen(l); return this.abwaehlen(); case 'ab': return this.abwaehlen();
      case 'turmhoch': return this.selBau && this.turmHoch(this.selBau); case 'turmalle': { if (!this.selBau) return; let n = 0; for (const p of this.posten.filter(p => p.fertig && p.art === this.selBau.art).sort((a, b) => (a.lv || 1) - (b.lv || 1))) if (this.turmHoch(p, true)) n++; Ton.spiel(n ? 'sieg' : 'nein'); return Anzeige.meldung(n ? `${n} Hügel ausgebaut.` : this.turmGrund(this.selBau), !n, 5); } case 'weg': return this.entlasse(); case 'freie': return this.waehleFreie(); case 'nest': return this.waehleNest();
    }
  },
  info() {
    if (this.modus) return `<b>${this.modusT}</b>`; if (this.bauListe) { const t = BAU[this.bauTip], gr = t && this.bauGrund(this.bauTip); return t ? `<b>${t.t}</b><br><small>${t.x}${gr ? `<br><em>${gr}</em>` : ''}</small>` : '<b>Was willst du bauen?</b>'; } if (this.sel.size) return this.auswahlBild();
    if (this.selNest) return `<b>${this.nr >= 8 ? this.zeitName() : `Dein Nest, Stufe ${this.stufe}`}</b><br><small>Brut ${this.brutZahl()} von ${this.platz()}${this.forsch ? ` · ${KAMMER[this.forsch.k].t}` : ''}</small>`; if (this.selBau) { const b = BAU[this.selBau.art]; return `<b>${b.t}${this.selBau.lv > 1 ? `, Stufe ${this.selBau.lv}` : ''}</b><br><small>${this.selBau.fertig && this.selBau.art === 'soldat' && this.zucht.length ? this.zuchtText() : this.selBau.fertig ? b.x : this.wartend().includes(this.selBau) ? `Eingereiht, Platz ${this.wartend().indexOf(this.selBau) + 1}. Wird gebaut, sobald Arbeiterinnen frei sind.` : `Im Bau: ${Math.round(this.selBau.bau * 100)} %. Wähle Arbeiterinnen und tippe darauf, um zu helfen.`}</small>`; } return '';
  },
  /* Was ist ausgewählt? Eine Karte je Art mit Bild, Zahl und Leben. Tipp auf eine Karte: nur diese Art. Mit Umschalt oder Strg: diese Art weglassen. */
  artBild(k) { return `bilder/${k === 'sonder' ? 'volk-' + this.volkArt : k === 'arb' ? 'arbeiterin' : k}.webp`; },
  auswahlBild() {
    const z = {}; for (const a of this.sel) { const q = z[a.k] = z[a.k] || [0, 0]; q[0]++; q[1] += a.l; } const t = this.selTr(), l = Object.keys(KASTE).filter(k => z[k]), nr = [1, 2, 3, 4, 5, 6, 7, 8, 9].find(n => { const q = this.trupp(n); return q.length && q.length === this.sel.size && q.every(a => this.sel.has(a)); });
    const kopf = nr ? `Trupp ${nr}` : l.length > 1 ? `${this.sel.size} Ameisen` : `${this.sel.size} ${this.sel.size === 1 ? this.werte(l[0]).t : this.werte(l[0]).viele}`, tut = t ? [t.z, ...t.plan].map(q => this.kurz(q)).join(' → ') : 'Tippe auf ein Ziel.';
    return `<div class="kopfz"><b>${kopf}</b><small>${tut}</small></div><div class="auswahl">${l.map(k => { const w = this.werte(k), p = Math.round(z[k][1] / z[k][0] / 5) * 5; return `<button type="button" data-k="${k}" title="${z[k][0]} ${z[k][0] === 1 ? w.t : w.viele}, Leben ${p} %${l.length > 1 ? '. Klick: nur diese. Umschalt: ohne diese' : ''}" aria-label="${z[k][0]} ${z[k][0] === 1 ? w.t : w.viele}, Leben ${p} Prozent"><img src="${this.artBild(k)}" alt=""><b>${z[k][0]}</b><i><u style="width:${p}%"></u></i></button>`; }).join('')}</div>`;
  },
  /* Mit Umschalt gleich fünf Eier oder fünf Kämpferinnen, so weit die Vorräte reichen */
  tu5(id, fuenf) { if (!fuenf || !['ei', 'kampf', 'saeure', 'sonder'].includes(id)) return this.tu(id); const n = this.brutZahl(); for (let i = 0; i < 5; i++) { const v = this.brutZahl(); this.tu(id); if (this.brutZahl() === v) break; } return this.brutZahl() - n; },
  nurArt(k, ohne) { const l = [...this.sel].filter(a => (a.k === k) !== ohne); if (l.length) this.waehle(l); },
  leiste() {
    if (szene !== M2) return; for (const a of this.sel) if (a.tot || !this.ameisen.includes(a)) this.sel.delete(a); if (this.selBau && !this.posten.includes(this.selBau)) this.selBau = null; if (this.modus === 'danach' && !this.selTr()) { this.modus = null; } this.gewaehlt = this.selTr();
    const e = $('#aktionen'), b = this.befehle(), T = this.tasten = tastenZu(b), key = b.map(q => q[0]).join(); if (key !== this.leisteKey || e.dataset.m2 !== '1') { this.leisteKey = key; e.dataset.m2 = '1'; e.innerHTML = b.map(q => `<button type="button" class="kachel" data-b="${q[0]}"${T[q[0]] ? ` data-h="${T[q[0]]}" aria-keyshortcuts="${T[q[0]]}"` : ''} aria-label="${q[2]}">${q[1]}<span></span><small></small></button>`).join(''); }
    b.forEach((q, i) => { const c = e.children[i], [s, p] = [c.children[1], c.children[2]]; if (s.textContent !== q[2]) s.textContent = q[2]; if (c.dataset.p !== q[3]) { c.dataset.p = q[3]; p.innerHTML = q[3]; } for (const k of ['arm', 'bereit', 'an', 'faul']) if (c.classList.contains(k) !== (q[4] === k)) c.classList.toggle(k, q[4] === k); });
    const h = this.info(), n = $('#info'); if (n.dataset.h !== h) { n.dataset.h = h; n.innerHTML = h; n.hidden = !h; }
    const gr = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => [n, this.trupp(n)]).filter(q => q[1].length).map(([n, l]) => `<button type="button" data-trupp="${n}" class="trupp${this.sel.size === l.length && l.every(a => this.sel.has(a)) ? ' an' : ''}" aria-label="Trupp ${n}: ${l.length} Ameisen, ${Math.round(l.reduce((u, a) => u + a.l, 0) / l.length)} Prozent Leben"><b>${n}</b>${Object.keys(KASTE).filter(k => l.some(a => a.k === k)).map(k => `<img src="${this.artBild(k)}" alt="">`).join('')}<span>${l.length}</span><i style="width:${Math.round(l.reduce((u, a) => u + a.l, 0) / l.length / 5) * 5}%"></i></button>`).join('') + this.schilder().map(q => `<button type="button" class="tat${q.an ? ' an' : ''}" ${q.nr ? `data-nr="${q.nr}"` : `data-art="${q.art}"`} style="--f:${ARTBILD[q.art][2]}" title="${q.t}" aria-label="${q.t}: ${q.n} Ameisen"><b>${ICON[ARTBILD[q.art][1]] || ''}</b><em>${q.t}</em><span>${q.n}</span></button>`).join(''); if (gr !== this.gruppenHtml) { this.gruppenHtml = gr; $('#gruppen').innerHTML = gr; }
  },

  /* ---------- Zeichnen über dem Bild ---------- */
  steuerBild() {
    { const p = this.selBau, z = p && p.treff; if (z && !this.gueltig(z)) p.treff = null; else if (z) { const q = z.foe || z, a = schirm(p.x, p.y, 10), b = schirm(q.x, q.y, 4); g.lineCap = 'round'; for (const [w, f] of [[6, '#2b1a17'], [3, '#ffcf3f']]) { g.lineWidth = w; g.strokeStyle = f; g.setLineDash([10, 10]); g.lineDashOffset = -uhr * 24; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } g.setLineDash([]); g.lineWidth = 4; g.strokeStyle = '#2b1a17'; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0], b[1] - 40); g.stroke(); g.fillStyle = z.foe ? '#e0391d' : '#ff8a2a'; g.beginPath(); g.moveTo(b[0], b[1] - 40); g.lineTo(b[0] + 26, b[1] - 31); g.lineTo(b[0], b[1] - 21); g.closePath(); g.fill(); g.stroke(); } }
    const kreis = (x, y, r, f, w) => { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 26; i++) { const p = schirm(x + Math.cos(i / 26 * TAU) * r, y + Math.sin(i / 26 * TAU) * r, 3); if (p[2] >= 1) return; i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); };
    for (const m of this.marken) { const q = m.t / .7; g.globalAlpha = q; kreis(m.x, m.y, 14 + q * 34, m.f, 5); g.globalAlpha = 1; } if (this.selNest) kreis(this.nest.x, this.nest.y, 96, '#fff', 3); if (this.selBau) { kreis(this.selBau.x, this.selBau.y, 56, '#fff', 3); if (TURMPREIS[this.selBau.art]) kreis(this.selBau.x, this.selBau.y, this.turmWeite(this.selBau), 'rgba(230,255,106,.8)', 2); }
    if (this.sammel && (this.selNest || this.modus === 'treff')) { const z = this.sammel.ort || this.sammel.posten || this.sammel, p = schirm(z.x, z.y, 0); if (!(p[2] >= 1)) { g.fillStyle = '#2b1a17'; g.fillRect(p[0] - 1.5, p[1] - 34, 3, 34); g.fillStyle = '#ffcf3f'; g.beginPath(); g.moveTo(p[0] + 1, p[1] - 34); g.lineTo(p[0] + 24, p[1] - 27); g.lineTo(p[0] + 1, p[1] - 19); g.fill(); } }
    if (this.schnabel && this.schnabel.von === 'baer') { const b = this.gegner.find(f => f.art === 'baer'), k = this.schnabel; if (b) { const q = 1 - Math.abs(k.t - .22) / .23, a = schirm(b.x + Math.cos(b.a) * 172, b.y + Math.sin(b.a) * 172, 44), e = schirm(k.x, k.y, 4); if (!(a[2] >= 1 || e[2] >= 1)) { g.strokeStyle = '#c23a55'; g.lineWidth = clamp(13 * cam.z, 5, 16); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0] + (e[0] - a[0]) * q, a[1] + (e[1] - a[1]) * q); g.stroke(); } } }
    /* Eingereihte Baustellen tragen ihre Nummer */
    { let i = 0; const reihe = this.posten.filter(p => !p.fertig && !this.spuren.some(t => !t.tot && t.posten === p)); g.textAlign = 'center'; g.font = '400 17px Lilita, sans-serif'; for (const p of reihe) { const q = schirm(p.x, p.y, 40); i++; if (q[2] >= 1) continue; g.fillStyle = '#ffcf3f'; oval(g, q[0], q[1], 14, 14); g.fillStyle = '#2b1a17'; g.fillText(i, q[0], q[1] + 6); } }
    /* Ring unter dem Finger zeigt sofort, welche Ameise gemeint ist. Über einer einzelnen gewählten Ameise hüpft ein Pfeil, so verliert man sie nicht. */
    { const d = this.druckA; if (d && Steuer.art === 'tippen' && !d.a.tot) { const p = schirm(d.a.x, d.a.y, 5); if (!(p[2] >= 1)) for (const [w, f] of [[7, 'rgba(43,26,23,.55)'], [3.5, '#fff']]) { g.lineWidth = w; g.strokeStyle = f; g.beginPath(); g.arc(p[0], p[1], Math.max(24, 24 * cam.z), 0, TAU); g.stroke(); } }
      if (this.sel.size === 1) { const a = [...this.sel][0], p = schirm(a.x, a.y, 14); if (!(p[2] >= 1)) { const y = p[1] - Math.max(15, 15 * cam.z) - Math.abs(Math.sin(uhr * 4)) * 5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(p[0], y); g.lineTo(p[0] - 10, y - 14); g.lineTo(p[0] + 10, y - 14); g.closePath(); g.lineWidth = 5; g.strokeStyle = '#2b1a17'; g.stroke(); g.fillStyle = '#ffcf3f'; g.fill(); } } }
    { const k = this.kreisT, q = k && (performance.now() - k.t) / 700; if (q !== null && q >= 0 && q < 1) { g.globalAlpha = 1 - q; kreis(k.x, k.y, k.R * Math.min(1, q * 4), '#ffe06a', 4); g.globalAlpha = 1; } else this.kreisT = null; }
    this.strahlBild(); Steuer.randBild(); const r = Steuer.rahmen; if (r) { g.fillStyle = 'rgba(120,230,80,.16)'; g.strokeStyle = '#d9ffb8'; g.lineWidth = 2; const x = Math.min(r[0], r[2]), y = Math.min(r[1], r[3]), w = Math.abs(r[2] - r[0]), h = Math.abs(r[3] - r[1]); g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h); if (w + h < 12) { g.lineWidth = 4; g.beginPath(); g.arc(r[0], r[1], 34, 0, TAU); g.stroke(); } }
  }
});

/* Gemalte Bilder für die Bauauswahl: kleine Szenen im Hügelstil, Licht von links oben */
const BAUBILD = (() => {
  const R = 'stroke="#2a140a" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
  const bild = p => `<svg viewBox="0 0 64 44" fill="none" aria-hidden="true"><path d="M0 44v-6c14-4 50-4 64 0v6z" fill="#4f6f24"/><path d="M0 38c14-4 50-4 64 0v1.500c-14-4-50-4-64 0z" fill="#8fb544"/>${p}</svg>`;
  /* Hügel: Mitte x, halbe Breite b, Höhe h */
  const huegel = (x, b, h, f = '#b8763c', l = '#eab974') => { const y = 40, k = y - h; return `<path d="M${x - b} ${y}C${x - b * .5} ${y - 2} ${x - b * .55} ${k} ${x} ${k}S${x + b * .5} ${y - 2} ${x + b} ${y}z" fill="${f}" ${R}/><path d="M${x - b * .72} ${y - 2}C${x - b * .42} ${y - h * .3} ${x - b * .42} ${k + 2} ${x} ${k + 1.6}C${x - b * .22} ${k + h * .3} ${x - b * .2} ${y - h * .3} ${x - b * .36} ${y - 2}z" fill="${l}"/><path d="M${x + b * .8} ${y - 1.5}C${x + b * .46} ${y - h * .25} ${x + b * .44} ${k + h * .3} ${x + b * .22} ${k + h * .16}C${x + b * .3} ${k + h * .5} ${x + b * .2} ${y - 3} ${x + b * .3} ${y - 1}z" fill="#5a2c12" opacity=".5"/>`; };
  const loch = (x, y, a, b) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#2a140a"/>`;
  const blatt = (x, y, w, s, f = '#7fb63a', l = '#bfe071') => `<g transform="translate(${x} ${y}) rotate(${w}) scale(${s})"><path d="M0 0C4-9 16-10 24 0 16 9 4 8 0 0z" fill="${f}" ${R}/><path d="M2-1C7-7 15-7 21-1z" fill="${l}"/><path d="M1 0h20" stroke="#39591a" stroke-width="1.200"/></g>`;
  const tropfen = (x, y, r, f = '#d5f03c') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${R}/><circle cx="${x - r * .3}" cy="${y - r * .35}" r="${r * .3}" fill="#fff"/>`;
  const ei = (x, y, w) => `<ellipse cx="${x}" cy="${y}" rx="4.600" ry="6.400" transform="rotate(${w} ${x} ${y})" fill="#fff3d2" ${R}/><ellipse cx="${x - 1.3}" cy="${y - 2}" rx="1.300" ry="2.200" fill="#fff"/>`;
  const laus = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 4l-3 5M0 5v5M5 4l3 5M9-3l6-4M10-1l7-1" ${R}/><ellipse rx="10" ry="7" fill="#8ecb48" ${R}/><circle cx="9" cy="-1" r="4.200" fill="#a9de63" ${R}/><ellipse cx="-3" cy="-3" rx="4.500" ry="1.900" fill="#dcf7a0"/><circle cx="10.500" cy="-1.500" r="1.200" fill="#2a140a"/></g>`;
  const pilz = (x, y, s, f, l) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 0c1 8 0 14-2 18h12c-2-4-3-10-2-18z" fill="#ffeccb" ${R}/><path d="M-15 1C-14-12-6-17 0-17S14-12 15 1c-9 4-21 4-30 0z" fill="${f}" ${R}/><path d="M-11-3c1-7 6-10 10-10-4 3-5 6-5 10z" fill="${l}"/><circle cx="5" cy="-8" r="2.600" fill="#fff3d2"/><circle cx="10" cy="-2" r="1.800" fill="#fff3d2"/></g>`;
  const kopf = (x, y, s, f, l) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5-9c-3-6-7-8-12-8M5-9c3-6 7-8 12-8" stroke="#2a140a" stroke-width="2.200" stroke-linecap="round"/><path d="M-7 7c-9 3-9 12 0 14-2-4 0-7 5-9zM7 7c9 3 9 12 0 14 2-4 0-7-5-9z" fill="#ffce62" ${R}/><path d="M0-12c9 0 14 6 13 13C12 8 6 11 0 11S-12 8-13 1C-14-6-9-12 0-12z" fill="${f}" ${R}/><path d="M-10-2c0-5 4-8 9-8-3 2-5 5-5 8z" fill="${l}"/><ellipse cx="-7.500" cy="1" rx="2.500" ry="3.400" fill="#2a140a"/><ellipse cx="7.500" cy="1" rx="2.500" ry="3.400" fill="#2a140a"/><circle cx="-8" cy="-.4" r=".900" fill="#fff"/><circle cx="7" cy="-.4" r=".900" fill="#fff"/></g>`;
  return {
    zweig: bild(huegel(20, 17, 18) + huegel(39, 20, 29) + loch(39, 34, 5, 5) + loch(19, 36, 3.4, 3) + blatt(40, 12, -28, .7)),
    stube: bild(huegel(32, 29, 34) + '<path d="M17 40c0-24 30-24 30 0z" fill="#3a1a0c"/><path d="M20 40c1-19 23-19 24 0z" fill="#8a4a1e"/>' + ei(25, 34, -14) + ei(39, 34, 14) + ei(32, 32, 0)),
    vorrat: bild(`<path d="M22 9h20l-2 6c9 4 12 10 11 16-1 7-7 10-19 10s-18-3-19-10c-1-6 2-12 11-16z" fill="#d9862b" ${R}/><path d="M17 27c1-6 5-9 9-11-3 7-4 14-2 21-5-2-8-5-7-10z" fill="#ffd07a"/><path d="M20 8c0-5 24-5 24 0 0 3-3 3-3 6s-4 3-4 0-3-2-3 2c0 5-5 5-5 0 0-4-3-3-5-3-3 0-4-3-4-5z" fill="#ffc93a" ${R}/><path d="M24 7c4-2 10-2 14-1" stroke="#fff3c4" stroke-width="1.800" stroke-linecap="round"/>`),
    stall: bild(blatt(6, 31, -7, 2.2) + laus(24, 24, .85) + laus(44, 20, .7) + tropfen(11, 20, 3.4, '#ffd257')),
    garten: bild(pilz(43, 25, .75, '#e9a04a', '#ffd595') + pilz(25, 21, 1.05, '#d8476f', '#ff9db5')),
    dach: bild(huegel(32, 21, 22) + loch(32, 35, 5, 5) + blatt(33, 14, 22, 1.2, '#5e9a2c', '#9bcc4e') + blatt(31, 14, 158, 1.2, '#5e9a2c', '#9bcc4e') + blatt(17, 13, -8, 1.25)),
    wache: bild(huegel(32, 27, 22) + kopf(32, 17, .8, '#7c3a1c', '#c97a45') + '<path d="M14 40c8-6 28-6 36 0z" fill="#b8763c"/>'),
    soldat: bild(kopf(32, 19, 1.12, '#b8321c', '#ff8a5c')),
    turm: bild(huegel(32, 23, 25) + loch(32, 16, 6, 2.2) + tropfen(32, 11, 6.5) + tropfen(45, 9, 2.6) + tropfen(20, 8, 2.2) + tropfen(51, 17, 1.8)),
    heil: bild(huegel(32, 28, 24, '#7d8f3a', '#bccb66') + `<path d="M32 36C20 28 16 22 17 15c1-7 11-8 15-1 4-7 14-6 15 1 1 7-3 13-15 21z" fill="#ec4f7d" ${R}/><path d="M20 16c1-4 5-5 8-3-4 1-6 4-6 8-1-1-2-3-2-5z" fill="#ffb3c8"/><path d="M32 16v12M26 22h12" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`),
    festung: bild(`<path d="M6 34L1 24l11 6zM58 34l5-10-11 6z" fill="#e8c48a" ${R}/>` + huegel(15, 14, 23, '#94512a', '#d79a5c') + huegel(49, 14, 23, '#94512a', '#d79a5c') + huegel(32, 19, 31) + loch(32, 34, 5, 6) + tropfen(32, 8, 5) + tropfen(15, 16, 3.6) + tropfen(49, 16, 3.6))
  };
})();
/* Maus über einem Bauknopf: links steht, was das Gebäude kann und was noch fehlt */
{ const e = document.getElementById('aktionen'), zeig = t => { if (M2.bauTip === t) return; M2.bauTip = t; if (M2.bauListe) M2.leiste(); }; e.addEventListener('pointerover', q => { if (q.pointerType !== 'mouse') return; const b = q.target.closest('[data-b^="bau_"]'); zeig(b ? b.dataset.b.slice(4) : null); }); e.addEventListener('pointerleave', () => zeig(null)); }

/* Tastenkürzel, die auf den Knöpfen stehen (nur mit Maus sichtbar) */
/* Tasten wie in Age of Empires. Feste Tasten haben immer dieselbe Bedeutung. Ist etwas ausgewählt oder ein Menü offen, bekommen die übrigen Kacheln der Reihe nach
   die Tasten aus GITTER und zeigen sie an. W, A, S und D fehlen dort, damit sich die Karte immer schieben lässt. */
const TASTE = { bauen: 'B', nest: 'H', innen: 'K', kampfmodus: 'F', k_aus: 'F', weg: 'Entf', ab: 'Esc', fertig: 'Esc', zurueck: 'Esc', freie: '.', zursoldat: 'J', duft_stopp: 'X', duft_lock: 'L', duft_alarm: 'G' }, GITTER = 'QERTCVNMUOPZ';
const tastenZu = b => { const frei = b.some(q => q[0] === 'freie'), aus = {}; let i = 0; for (const q of b) aus[q[0]] = TASTE[q[0]] || (frei ? { ei: 'N', extra: 'U' }[q[0]] || '' : GITTER[i++] || ''); return aus; };
const Steuer = {
  finger: new Map(), art: null, anker: null, rahmen: null, uhrLang: 0, v: [0, 0], proben: [], letzter: null, rand: null, randAb: 0, tast: [0, 0],
  aktiv() { return this.finger.size > 0 || Math.hypot(...this.v) > 8 || Math.hypot(...this.tast) > 2 || !!this.rand; },
  abbruch() { clearTimeout(this.uhrLang); this.finger.clear(); this.art = null; this.rahmen = null; this.v = [0, 0]; this.rand = null; },
  greif(x, y, t) { this.art = 'greif'; this.anker = welt(x, y); this.proben = [[t, cam.x, cam.y]]; },
  /* Der Punkt unter dem Finger bleibt unter dem Finger */
  zieheZu(x, y) { const [a, b] = welt(x, y), dx = this.anker[0] - a, dy = this.anker[1] - b; if (Math.hypot(dx, dy) > 1600 / cam.z) { this.anker = [a, b]; return; } cam.x += dx; cam.y += dy; M2.grenzen(); const [c, d] = welt(x, y); if (Math.hypot(this.anker[0] - c, this.anker[1] - d) > 2) this.anker = [c, d]; },
  probe(t) { this.proben.push([t, cam.x, cam.y]); while (this.proben.length > 2 && t - this.proben[0][0] > 90) this.proben.shift(); },
  /* Maus nahe am Rand des Spielfelds: Die Karte läuft in diese Richtung, je näher am Rand, desto schneller. Über der Leiste mit den Knöpfen läuft nichts
     nach unten, sonst rutscht die Karte weg, während man ein Gebäude aussucht. Links und rechts davon geht es am unteren Bildschirmrand. In den Ecken läuft sie schräg. Über Knöpfen passiert nichts, und verlässt die Maus das Bild, ist sofort Schluss. */
  /* Wer ein Menü bedient oder gerade darauf zufährt, will die Karte nicht schieben: rund um jede Tafel bleibt sie stehen. Beim Aussuchen eines Gebäudes ganz. */
  tafeln: [], tafelT: 0,
  amMenue(x, y) {
    if (M2.bauListe) return true; const t = performance.now(); if (t > this.tafelT) { this.tafelT = t + 180; this.tafeln = []; for (const [q, d] of [['#aktionen', 44], ['#mini', 26], ['#gruppen', 22], ['#info', 26], ['#abwehr', 26], ['#ziele', 10], ['#werte', 6], ['#tasten', 14], ['#mehr', 30], ['#lehrer', 20], ['#zoom', 14], ['#kompass', 14]]) { const e = $(q); if (!e || e.hidden || !e.offsetWidth) continue; const r = e.getBoundingClientRect(); this.tafeln.push([r.left - d, r.top - d, r.right + d, r.bottom + d]); } }
    return this.tafeln.some(r => x > r[0] && x < r[2] && y > r[1] && y < r[3]);
  },
  amRand(e) {
    if (e.pointerType !== 'mouse' || e.buttons || szene !== M2 || fensterOffen || wahlOffen || e.target !== cv) { this.rand = null; return; }
    if (this.amMenue(e.clientX, e.clientY)) { this.rand = null; return; }
    const R = clamp(Math.min(vw, vh) * .1, 56, 100), l = $('#aktionen').getBoundingClientRect(), x = e.clientX, y = e.clientY, leiste = l.height && y > vh / 2 && x > l.left - 40 && x < l.right + 40, k = (v, m, r) => v < r ? -(1 - v / r) : v > m - r ? 1 - Math.max(0, m - v) / r : 0, t = v => Math.sign(v) * (.3 + 1.1 * Math.abs(v));
    let a = k(x, vw, R), b = leiste ? 0 : k(y, vh, R); if (a && !b && !leiste) b = k(y, vh, R * 2.6) * .8; else if (b && !a) a = k(x, vw, R * 2.6) * .8; const war = this.rand; this.rand = a || b ? [a ? t(a) : 0, b ? t(b) : 0] : null; if (this.rand && !war) this.randAb = performance.now() + 200; /* wer nur zu einem Knopf huscht, schiebt nichts */
  },
  randWeg() { this.rand = null; this.tast = [0, 0]; },
  /* Pfeile am Rand: schwach in der Randzone, kräftiger, je schneller es geht. Am Kartenende verschwinden sie. */
  randBild() {
    const r = this.rand; if (!r || wahlOffen) return; const w = Math.atan2(r[1], r[0]), s = Math.min(1, Math.hypot(...r) / 1.4), oben = 96, x = r[0] ? (r[0] < 0 ? 46 : vw - 46) : clamp(M2.hoverX || vw / 2, 70, vw - 70), y = r[1] ? (r[1] < 0 ? oben : vh - 100) : clamp(M2.hoverY || vh / 2, 110, vh - 120);
    g.save(); g.translate(x + Math.cos(w) * Math.sin(uhr * 8) * 5, y + Math.sin(w) * Math.sin(uhr * 8) * 5); g.rotate(w); g.globalAlpha = .55 + .45 * s; g.lineJoin = g.lineCap = 'round'; for (const [b, f] of [[17, '#2b1a17'], [9, '#ffcf3f']]) { g.strokeStyle = f; g.lineWidth = b; g.beginPath(); for (const d of [-13, 7]) { g.moveTo(d - 6, -17); g.lineTo(d + 10, 0); g.lineTo(d - 6, 17); } g.stroke(); } g.restore();
  },
  runter(e) {
    const x = e.clientX, y = e.clientY; zoomZiel = null; this.v = [0, 0]; this.rand = null; M2.hover = null; if (M2.d3 && M2.d3.folgt()) { M2.d3.folge(); return; } const s = M2.stoss; if (s && !s.weg) { const [a, b] = welt(x, y); if (Math.hypot(a - s.x, b - s.y) < Math.max(s.r + 26, 40 / cam.z)) return M2.ducke(); }
    if (!this.finger.size && e.button !== 2) M2.druck(x, y); else M2.druckA = null;
    this.finger.set(e.pointerId, { x, y, x0: x, y0: y }); clearTimeout(this.uhrLang);
    if (this.finger.size === 1) {
      if (e.pointerType === 'mouse') { this.art = e.button === 2 ? 'rechts' : e.button === 1 ? 'dreh' : 'klick'; if (e.button === 1) e.preventDefault(); return; }
      /* Zweimal kurz aufsetzen und ziehen: sofort ein Rahmen, ohne zu halten */
      this.schnell = !!(this.letzter && e.timeStamp - this.letzter[0] < 420 && Math.hypot(x - this.letzter[1], y - this.letzter[2]) < 60); this.art = 'tippen'; this.uhrLang = setTimeout(() => { if (this.art !== 'tippen') return; const f = [...this.finger.values()][0] || { x, y }; this.art = 'rahmen'; this.rahmen = [f.x, f.y, f.x, f.y]; wecke(); try { navigator.vibrate && navigator.vibrate(18); } catch (q) { /* egal */ } }, 260);
    } else if (this.finger.size === 2) { this.rahmen = null; this.art = 'zwei'; const [a, b] = [...this.finger.values()]; this.z = { d: Math.hypot(a.x - b.x, a.y - b.y), w: Math.atan2(b.y - a.y, b.x - a.x), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, was: null, ay: [a.y, b.y], dreht: false, sum: 0 }; this.z.d0 = this.z.d; this.z.mx0 = this.z.mx; this.z.my0 = this.z.my; this.anker = welt(this.z.mx, this.z.my); }
  },
  bewege(e) {
    const f = this.finger.get(e.pointerId), x = e.clientX, y = e.clientY; if (!f) { if (e.pointerType === 'mouse' && !e.buttons) { zeiger = 'mouse'; schwebe(x, y); } return; }
    const vx = f.x, vy = f.y; f.x = x; f.y = y; const weit = Math.hypot(x - f.x0, y - f.y0);
    switch (this.art) {
      case 'tippen': if (weit > (this.schnell ? 9 : 13)) { clearTimeout(this.uhrLang); if (this.schnell) { this.art = 'rahmen'; this.rahmen = [f.x0, f.y0, x, y]; } else this.greif(x, y, e.timeStamp); } break; case 'rechts': if (weit > 7) { this.greif(x, y, e.timeStamp); cv.style.cursor = 'grabbing'; } break; case 'klick': if (weit > (M2.modus ? 16 : 6)) { this.art = 'rahmen'; this.rahmen = [f.x0, f.y0, x, y]; } break;
      case 'rahmen': this.rahmen[2] = x; this.rahmen[3] = y; break; case 'greif': this.zieheZu(x, y); this.probe(e.timeStamp); break; case 'dreh': if (M2.drehe) { M2.drehe((vx - x) * .006); M2.neige((y - vy) * .22); } break;
      case 'zwei': if (this.finger.size === 2) this.zwei(); break;
    }
  },
  zwei() {
    const z = this.z, [a, b] = [...this.finger.values()], d = Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), w = Math.atan2(b.y - a.y, b.x - a.x), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; let dw = w - z.w; dw = Math.atan2(Math.sin(dw), Math.cos(dw)); z.sum += dw;
    if (!z.was) { const u = a.y - z.ay[0], v = b.y - z.ay[1]; if (M2.neige && u * v > 0 && Math.min(Math.abs(u), Math.abs(v)) > 12 && Math.abs(d / z.d0 - 1) < .09 && Math.abs(z.sum) < .12 && Math.abs(mx - z.mx0) < 24) z.was = 'neigen'; else if (Math.abs(d / z.d0 - 1) > .09 || Math.abs(z.sum) > .16 || Math.abs(mx - z.mx0) > 26) z.was = 'frei'; }
    if (z.was === 'neigen') M2.neige((my - z.my) * .24); else if (z.was === 'frei') { if (!z.dreht && Math.abs(z.sum) > .2) z.dreht = true; else if (z.dreht && M2.drehe) M2.drehe(dw); cam.z = clamp(cam.z * d / z.d, cam.min, cam.max); M2.grenzen(); this.zieheZu(mx, my); } z.d = d; z.w = w; z.mx = mx; z.my = my;
  },
  hoch(e) {
    const f = this.finger.get(e.pointerId); if (!f) return; this.finger.delete(e.pointerId); clearTimeout(this.uhrLang); const x = e.clientX, y = e.clientY, maus = e.pointerType === 'mouse'; if (maus) cv.style.cursor = ''; if (e.type === 'pointercancel') { this.abbruch(); return; }
    if (this.finger.size) { if (this.finger.size === 1) { const q = [...this.finger.values()][0]; this.greif(q.x, q.y, e.timeStamp); } return; } const art = this.art; this.art = null; const jetzt = e.timeStamp, doppelt = this.letzter && jetzt - this.letzter[0] < (maus ? 420 : 520) && Math.hypot(x - this.letzter[1], y - this.letzter[2]) < (maus ? 28 : 40);
    if (art === 'tippen' || art === 'klick') { this.letzter = doppelt ? null : [jetzt, x, y]; M2.tipp(x, y, !!doppelt, maus, e.shiftKey || e.ctrlKey); } else if (art === 'rechts') M2.rechts(x, y, e.shiftKey);
    else if (art === 'rahmen') { const r = this.rahmen; this.rahmen = null; if (Math.hypot(r[2] - r[0], r[3] - r[1]) > 14) M2.waehleRahmen(r, e.shiftKey || e.ctrlKey); else M2.tipp(x, y, false, maus); M2.leiste(); }
    else if (art === 'greif' && this.proben.length > 1) { const p = this.proben[0], q = this.proben[this.proben.length - 1], t = (q[0] - p[0]) / 1000; if (t > .008 && e.timeStamp - q[0] < 60) { this.v = [(cam.x - p[1]) / t, (cam.y - p[2]) / t]; const n = Math.hypot(...this.v), max = 2600 / cam.z; if (n > max) this.v = this.v.map(k => k / n * max); } }
  },
  /* Trackpad: zwei Finger schieben, Spreizen zoomt. Mausrad: zoomt. */
  pad: 0, rad(e) { const jetzt = performance.now(), pad = !e.ctrlKey && e.deltaMode === 0 && (Math.abs(e.deltaX) > 0 || Math.abs(e.deltaY) < 40 || jetzt < this.pad); if (!pad) return false; this.pad = jetzt + 350; schiebe(-e.deltaX, -e.deltaY); return true; },
  takt(dt) {
    for (const m of M2.marken) m.t -= dt; if (M2.marken.length) M2.marken = M2.marken.filter(m => m.t > 0);
    if (!this.finger.size && Math.hypot(...this.v) > 8) { cam.x += this.v[0] * dt; cam.y += this.v[1] * dt; const x = cam.x, y = cam.y; M2.grenzen(); if (Math.abs(cam.x - x) > .5) this.v[0] = 0; if (Math.abs(cam.y - y) > .5) this.v[1] = 0; const k = Math.exp(-dt * 4.6); this.v[0] *= k; this.v[1] *= k; } else if (!this.finger.size) this.v = [0, 0];
    const T = (a, b) => taste.has(a) || taste.has(b) ? 1 : 0, r = this.rand && !wahlOffen && performance.now() > this.randAb ? this.rand : [0, 0], zx = (clamp(T('arrowright', 'd') - T('arrowleft', 'a') + r[0], -1.4, 1.4)) * 900, zy = (clamp(T('arrowdown', 's') - T('arrowup', 'w') + r[1], -1.4, 1.4)) * 900, k = 1 - Math.exp(-dt * 20); this.tast[0] += (zx - this.tast[0]) * k; this.tast[1] += (zy - this.tast[1]) * k; if (Math.hypot(...this.tast) > 2) schiebe(-this.tast[0] * dt, -this.tast[1] * dt); else this.tast = [0, 0];
    if (M2.drehe) { const q = T('e', 'e') - T('q', 'q'); if (q) M2.drehe(q * dt * 1.6); const n = T('r', 'pageup') - T('v', 'pagedown'); if (n) M2.neige(n * dt * 32); }
  },
  /* Tasten wie in Strategiespielen. Liefert true, wenn die Taste verbraucht ist. */
  taste(e) {
    const k = e.key.toLowerCase(), z = /^(Digit|Numpad)([1-9])$/.exec(e.code || '');
    /* Strg + Zahl nimmt im Browser manchmal der Browser selbst (Tab wechseln). Umschalt + Zahl geht immer. */
    if (z) { const nr = +z[2]; if (e.ctrlKey || e.metaKey) { M2.truppBilden(nr); return true; } if (e.shiftKey) { /* dazunehmen, wie in Age of Empires */ if (M2.sel.size) for (const a of M2.trupp(nr)) M2.sel.add(a); M2.truppBilden(nr); return true; } M2.truppHolen(nr); return true; }
    if (e.ctrlKey || e.metaKey) { if (k === 'a') { M2.waehle(M2.ameisen.filter(a => a.st !== 'trag')); return true; } return false; }
    /* Kacheln: Umschalt zieht gleich fünf auf */
    if (k.length === 1 && M2.tasten) for (const id in M2.tasten) if (M2.tasten[id].toLowerCase() === k && !['nest', 'innen', 'freie'].includes(id)) { if (!e.repeat || M2.modus) M2.tu5(id, e.shiftKey); return true; }
    if (k === 'b') { M2.bauListe = !M2.bauListe; M2.leiste(); return true; } if (k === 'h' || k === 'home') { cam.x = M2.nest.x; cam.y = M2.nest.y; M2.grenzen(); M2.waehleNest(); return true; } if (k === 'k') { Innen.auf(); return true; }
    if (k === 'backspace') { /* reihum zu allen Nestern */ const l = M2.basen(); this.nestNr = ((this.nestNr || 0) + 1) % l.length; cam.x = l[this.nestNr].x; cam.y = l[this.nestNr].y; M2.grenzen(); return true; }
    const krieg = M2.lehre < 0 && (BAUBAR[M2.nr] || []).includes('soldat'); if (k === 'f' && krieg) { if (M2.kampfModus) M2.abwaehlen(); else M2.kampfAn(); return true; } if (k === 'j' && krieg) { M2.zurSoldatenkammer(); return true; } if (k === ',') { const l = M2.kriegerFrei(); if (l.length) { M2.waehle(l); this.zeige(l); } else Ton.spiel('nein'); return true; }
    if (k === 'delete' && M2.nr >= 8 && M2.sel.size) { M2.entlasse(); return true; } if (k === '.') { M2.waehleFreie(); return true; } if (k === 'tab') { if (M2.sel.size) this.naechsteArt(e.shiftKey); else M2.waehleFreie(); return true; } return false;
  },
  /* Tab: nacheinander jede Art der Auswahl einzeln, danach wieder alle */
  naechsteArt(zurueck) {
    const S = this.tabS, gleich = S && S.jetzt.size === M2.sel.size && [...M2.sel].every(a => S.jetzt.has(a)), alle = gleich ? [...S.alle].filter(a => !a.tot) : [...M2.sel], arten = Object.keys(KASTE).filter(k => alle.some(a => a.k === k)); if (arten.length < 2) return; const n = arten.length + 1, i = ((gleich ? S.i : 0) + (zurueck ? n - 1 : 1)) % n, l = i ? alle.filter(a => a.k === arten[i - 1]) : alle; M2.waehle(l); this.tabS = { alle, i, jetzt: new Set(l) };
  },
  zeige(l) { if (!l.length) return; let x = 0, y = 0; for (const a of l) { x += a.x; y += a.y; } x /= l.length; y /= l.length; const a = l.reduce((u, v) => Math.hypot(v.x - x, v.y - y) < Math.hypot(u.x - x, u.y - y) ? v : u); cam.x = a.x; cam.y = a.y; M2.grenzen(); }
};
