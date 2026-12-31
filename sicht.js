'use strict';
/* ================= Unerforschte Wiese =================
   Im Freien Spiel (außer auf Entdecker) sieht ein Volk nur, was seine Ameisen riechen und tasten können. Ein Raster aus 64 × 64 Feldern über der ganzen Karte:
   offen = schon einmal besucht, jetzt = gerade in Sicht. Futter und Nester bleiben sichtbar, wenn sie entdeckt sind, fremde Ameisen nur in Sicht. */
const Sicht = {
  N: 64, dicht: new Uint8Array(4096), stand: 0, bild: null,
  an: G => !!((G.nr === 8 || G.nr > 9) && G.nebel),
  neu(G, alt, alles) { G.nebel = null; this.stand++; this.dicht.fill(0); if (G.nr > 9 ? !G.f.dunkel : G.nr !== 8 || stand.stufe === 'entdecker') return; const q = G.nebel = { offen: new Uint8Array(4096), jetzt: new Uint8Array(4096), t: 0 };
    if (typeof alt === 'string' && alt.length === 1024) for (let i = 0; i < 4096; i++) q.offen[i] = parseInt(alt[i >> 2], 16) >> (i & 3) & 1; else if (alles) q.offen.fill(1); this.rechne(G); this.kreis(G, q.offen, G.nest.x, G.nest.y, 680); for (let i = 0; i < 4096; i++) this.dicht[i] = this.soll(q, i); },
  packe(G) { if (!this.an(G)) return undefined; let s = ''; for (let i = 0; i < 4096; i += 4) { let n = 0; for (let j = 0; j < 4; j++) n |= G.nebel.offen[i + j] << j; s += n.toString(16); } return s; },
  soll: (q, i) => q.jetzt[i] ? 0 : q.offen[i] ? 88 : 236,
  kreis(G, feld, x, y, r) { const N = 64, a = N / G.W, b = N / G.H, x0 = Math.max(0, Math.floor((x - r) * a)), x1 = Math.min(N - 1, Math.floor((x + r) * a)), y0 = Math.max(0, Math.floor((y - r) * b)), y1 = Math.min(N - 1, Math.floor((y + r) * b)); for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const dx = (i + .5) / a - x, dy = (j + .5) / b - y; if (dx * dx + dy * dy < r * r) feld[j * N + i] = 1; } },
  rechne(G) { const q = G.nebel, da = new Set(), weit = Wege.hat(G, 'kunde') ? 1.5 : 1; q.jetzt.fill(0); for (const b of G.basen()) this.kreis(G, q.jetzt, b.x, b.y, 480 * weit); for (const p of G.posten) if (p.fertig && p.art !== 'zweig') this.kreis(G, q.jetzt, p.x, p.y, p.art === 'turm' || p.art === 'festung' ? 520 : 300);
    for (const a of G.ameisen) { const k = this.feld(G, a.x, a.y); if (da.has(k)) continue; da.add(k); this.kreis(G, q.jetzt, a.x, a.y, 340 * weit); } for (let i = 0; i < 4096; i++) if (q.jetzt[i]) q.offen[i] = 1; },
  /* Vermisste (Mission „Ins Unbekannte“), die man schon sieht: antippen genügt, auch wenn die Wiese dort nicht mehr dunkel ist */
  vermisst: (G, x, y) => (G.vermisst || []).find(v => !v.da && Sicht.offen(G, v.x, v.y) && Math.hypot(v.x - x, v.y - y) < Math.max(70, 40 / cam.z)),
  /* Tipp auf dunkle Wiese: eine Kundschafterin läuft hin, sieht sich um und kommt heim */
  schicke(G, x, y, z) {
    const v = this.vermisst(G, x, y); if (v) z = { x: v.x, y: v.y }; else if (this.offen(G, x, y)) return false;
    if (v && (G.kunde || []).some(k => Math.hypot(k.x - v.x, k.y - v.y) < 40)) { Anzeige.meldung(`Zu ${v.n} ist schon eine unterwegs.`, false, 3); return true; }
    /* Ist keine frei, geht die nächste Sammlerin, die gerade nichts trägt. Sonst käme man mitten in der Suche nicht weiter. */
    let frei = G.ameisen.filter(a => a.st === 'nest' && a.k === 'arb' && a.l > 40); if (!frei.length) frei = G.ameisen.filter(a => { const t = G.spurVon(a); return a.st === 'hin' && a.k === 'arb' && a.l > 40 && !a.last && !a.neu && t && t.ort && !(G.kunde || []).some(k => k.a === a); }).sort((a, b) => Math.hypot(a.x - z.x, a.y - z.y) - Math.hypot(b.x - z.x, b.y - z.y)); if (!frei.length) { Ton.spiel('nein'); Anzeige.meldung('Zum Erkunden brauchst du eine freie Ameise.', true, 3); return true; }
    if ((G.kunde || []).length >= 3) { Ton.spiel('nein'); Anzeige.meldung('Drei Kundschafterinnen sind schon unterwegs.', true, 3); return true; }
    const a = frei[0]; G.ordne([a], z); (G.kunde = G.kunde || []).push({ a, x: z.x, y: z.y, t: 2.5, zeit: 90 }); G.erst.kund = 1; Anzeige.meldung(v ? `Eine Kundschafterin läuft zu ${v.n}.` : 'Eine Kundschafterin sieht sich dort um.', false, 3); return true;
  },
  kundschaft(G, dt) { if (!G.kunde || !G.kunde.length) return; G.kunde = G.kunde.filter(k => { const a = k.a; if (a.tot || a.sani || a.st === 'kampf' || (k.los && a.st === 'nest') || (k.zeit -= dt) <= 0 && k.zeit < -30) return false; if (a.st !== 'nest' && a.st !== 'bereit') k.los = true; const tr = G.spurVon(a); if (k.los && (!tr || Math.hypot(tr.pts.at(-1)[0] - k.x, tr.pts.at(-1)[1] - k.y) > 40)) return false; if (Math.hypot(a.x - k.x, a.y - k.y) > 70 && k.zeit > 0) return true; if ((k.t -= dt) > 0 && k.zeit > 0) return true; G.geheHeim(a); return false; }); },
  takt(G, dt) { this.kundschaft(G, dt); const q = G.nebel; if (!q || G.nr === 9) return; if ((q.t -= dt) <= 0) { q.t = .4; this.rechne(G); q.wandel = true; } if (q.wandel) { let n = 0; for (let i = 0; i < 4096; i++) { const s = this.soll(q, i), d = this.dicht[i], w = s - d; if (w) { this.dicht[i] = Math.abs(w) < 9 ? s : d + Math.sign(w) * 9; n++; } } q.wandel = n > 0; if (n) this.stand++; } },
  feld: (G, x, y) => clamp(Math.floor(y / G.H * 64), 0, 63) * 64 + clamp(Math.floor(x / G.W * 64), 0, 63),
  offen(G, x, y) { return !this.an(G) || !!G.nebel.offen[this.feld(G, x, y)]; },
  sieht(G, x, y) { return !this.an(G) || !!G.nebel.jetzt[this.feld(G, x, y)]; },
  kennt(G, f) { return !this.an(G) || (f.art === 'feindnest' ? this.offen(G, f.x, f.y) : this.sieht(G, f.x, f.y) || !!(f.leute && f.leute.length && this.sieht(G, f.leute[0].x, f.leute[0].y))); },
  gegner(G) { return this.an(G) ? G.gegner.filter(f => this.kennt(G, f)) : G.gegner; },
  orte(G) { return this.an(G) ? G.orte.filter(o => this.offen(G, o.x, o.y)) : G.orte; },
  /* Weiche Kanten: zweimal über die Nachbarfelder mitteln */
  weich(ziel) { let q = this.dicht; for (let r = 0; r < 2; r++) { const z = r ? ziel : (this.zw = this.zw || new Uint8Array(4096)); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const a = y > 0 ? -64 : 0, b = y < 63 ? 64 : 0, l = x > 0 ? -1 : 0, k = x < 63 ? 1 : 0, i = y * 64 + x; z[i] = (q[i] * 4 + (q[i + a] + q[i + b] + q[i + l] + q[i + k]) * 2 + q[i + a + l] + q[i + a + k] + q[i + b + l] + q[i + b + k]) >> 4; } q = z; } },
  mini(G, m, w, h) { if (!this.an(G)) return; const c = this.bild = this.bild || Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), x = c.getContext('2d'); if (this.miniStand !== this.stand) { this.miniStand = this.stand; const d = x.createImageData(64, 64); for (let i = 0; i < 4096; i++) { d.data[i * 4] = 38; d.data[i * 4 + 1] = 28; d.data[i * 4 + 2] = 24; d.data[i * 4 + 3] = this.dicht[i]; } x.putImageData(d, 0, 0); } m.drawImage(c, 0, 0, w, h); }
};
KARTEN.kundschafterin = {
  t: 'Wer sucht, der findet', x: 'Ameisen sehen schlecht. Sie erkunden die Welt mit ihren Fühlern. Kundschafterinnen laufen allein los und suchen Futter. Finden sie etwas, legen sie auf dem Heimweg eine Duftspur. So finden die anderen den Weg.',
  regel: 'Dunkle Wiese kennt dein Volk noch nicht. Tippe darauf, dann läuft eine Kundschafterin hin. Futter und Nester, die sie findet, bleiben auf der Karte.',
  mehr: 'Viele Ameisen merken sich ihren Heimweg am Stand der Sonne und an der Zahl ihrer Schritte. Wüstenameisen finden so nach langen Umwegen auf geradem Weg nach Hause.'
};
FREI.karten.push('kundschafterin');
{ const alt = M2.bautenTakt; M2.bautenTakt = function (dt) { alt.call(this, dt); Sicht.takt(this, dt); Sani.takt(this, dt); if (this.griffPause > 0) this.griffPause -= dt; }; }
{ const alt = M2.beginne; M2.beginne = function (...q) { this.wunde = []; this.griffPause = 0; this.nebel = null; this.kunde = []; return alt.apply(this, q); }; }

/* ================= Verwundete =================
   Wer im Kampf fällt, ist oft nur verletzt. Eine Ameise in der Nähe trägt sie heim, dort wird sie gesund. Matabele-Ameisen in Afrika tun das wirklich. */
const Sani = {
  ZEIT: 50,
  stirbt(G, a, imMaul) {
    a.tot = true; if (G.nr >= 8 && G.wunde.length < 14 && Math.random() < { entdecker: .7, normal: .45, meister: .3 }[stand.stufe]) { Szenen.faellt(G, a.x, a.y, a.a, 'ameise', { k: a.k, sorte: G.d3 && G.sorteVon(a) }); G.wunde.push({ ab: uhr + 1.05, x: a.x, y: a.y, k: a.k, a: a.a, t: this.ZEIT, von: null, an: false }); if (!G.erst.wund) { G.erst.wund = 1; Anzeige.meldung('Eine Ameise ist verletzt. Ihre Schwestern tragen sie heim, wenn kein Feind in der Nähe ist.', false, 6); } return; }
    G.verloren++; if (!imMaul) { Szenen.faellt(G, a.x, a.y, a.a, 'ameise', { k: a.k, sorte: G.d3 && G.sorteVon(a) }); G.leiche(a.x, a.y); } G.texte.push({ x: a.x, y: a.y, t: .8, s: '✕', f: '#b3261e' });
  },
  takt(G, dt) {
    if (!G.wunde.length) return; const such = (this.sT = (this.sT || 0) - dt) <= 0; if (such) this.sT = .5;
    for (const w of G.wunde) {
      if (w.von && (w.von.tot || w.von.st !== 'sani' || w.von.sani !== w)) { w.von = null; w.an = false; } if (!w.an) w.t -= dt;
      if (!w.von && such && !G.gegner.some(f => f.hp > 0 && f.st !== 'weg' && f.art !== 'sammler' && !(JAGD[f.art] && !JAGD[f.art].aggr) && Math.hypot(f.x - w.x, f.y - w.y) < (f.art === 'feindnest' ? 150 : 200))) { let b = null, bd = 520; for (const a of G.ameisen) { if (a.tot || a.last || a.l < 30 || !['nest', 'wache', 'hin', 'marsch'].includes(a.st) || (a.st === 'hin' && a.k === 'arb' && a.tr && a.tr.foe)) continue; const d = Math.hypot(a.x - w.x, a.y - w.y) + (a.st === 'hin' ? 120 : 0); if (d < bd) { bd = d; b = a; } } if (b) { b.st = 'sani'; b.sani = w; w.von = b; w.an = false; } }
      if (w.t <= 0) { w.weg = true; if (w.von) this.frei(G, w.von); G.verloren++; G.leiche(w.x, w.y); }
    }
    for (const a of G.ameisen) if (a.st === 'sani') this.schritt(G, a, dt); G.wunde = G.wunde.filter(w => !w.weg);
  },
  frei(G, a) { a.sani = null; if (a.tr && !a.tr.tot) { a.st = 'hin'; a.s = 0; } else G.geheHeim(a); },
  schritt(G, a, dt) {
    const w = a.sani; if (!w || w.weg) return this.frei(G, a); if (!w.an) { if (G.gehe(a, w.x, w.y, 125, dt) < 16) w.an = true; return; }
    let b = G.nest; for (const q of G.basen()) if (Math.hypot(q.x - a.x, q.y - a.y) < Math.hypot(b.x - a.x, b.y - a.y)) b = q; const d = G.gehe(a, b.x, b.y, 82, dt); w.x = a.x + Math.cos(a.a) * 13; w.y = a.y + Math.sin(a.a) * 13; w.a = a.a + 1.57;
    if (d < 46) { w.weg = true; G.neueAmeise(w.k); const n = G.ameisen.at(-1); n.x = b.x + 12; n.y = b.y + 8; n.l = 35; n.b = b; n.st = 'heil'; n.tr = null; n.t = 0; G.gerettet = (G.gerettet || 0) + 1; G.texte.push({ x: b.x, y: b.y - 30, t: 1.2, s: 'Gerettet!', f: '#2f9a2f' }); this.frei(G, a); }
  },
  male(G) { for (const w of G.wunde || []) { const p = schirm(w.x, w.y, 26); if (p[2] >= 1 || p[0] < 0 || p[1] < 0 || p[0] > vw || p[1] > vh) continue; const r = cam.z < .4 ? 7 : 10; g.fillStyle = '#fffdf4'; oval(g, p[0], p[1], r + 2, r + 2); g.fillStyle = w.an ? '#2f9a2f' : '#e8467c'; oval(g, p[0], p[1], r, r); g.fillStyle = '#fff'; g.fillRect(p[0] - r * .6, p[1] - r * .19, r * 1.2, r * .38); g.fillRect(p[0] - r * .19, p[1] - r * .6, r * .38, r * 1.2); } }
};
KARTEN.sanitaeter = {
  t: 'Sanitäterinnen', x: 'In Afrika leben Matabele-Ameisen. Sie jagen Termiten, und das ist gefährlich. Wird eine Ameise verletzt, tragen die anderen sie nach Hause. Im Nest lecken sie ihre Wunden sauber. Viele werden wieder gesund.',
  regel: 'Das rosa Kreuz zeigt eine Verletzte. Vertreibt zuerst die Feinde. Dann trägt eine Schwester sie heim.',
  mehr: 'Das haben Forscher der Universität Würzburg herausgefunden. Bei den meisten anderen Ameisenarten hat das noch niemand gesehen. Im Spiel dürfen es alle Völker.'
};
FREI.karten.push('sanitaeter'); STADT.karten.push('sanitaeter');
/* Quellen: Charbonneau, Sasaki, Dornhaus 2017, doi 10.1371/journal.pone.0184074 (Temnothorax rugatulus: 41 % meist untätig, Ersatz binnen einer Woche);
   Hasegawa u. a. 2016, doi 10.1038/srep20846 (Myrmica kotokui) */
KARTEN.ruhe = {
  t: 'Faule Ameisen?', x: 'Ameisen gelten als besonders fleißig. Aber Forscher haben genau hingesehen: In vielen Völkern sitzt etwa die Hälfte der Arbeiterinnen gerade still herum. Manche tun fast den ganzen Tag nichts. Sie sind wohl eine Reserve. Fallen fleißige Schwestern aus, springen sie ein.',
  regel: 'Leuchtet „Alle Freien“, haben mehrere Arbeiterinnen nichts zu tun. Schicke sie los oder behalte ein paar als Reserve.',
  mehr: 'In Arizona bekam jede Ameise winzige Farbpunkte. So konnte man sie im Video unterscheiden. Ungefähr vier von zehn waren meistens untätig. Dann nahmen die Forscher die fleißigsten Ameisen heraus. Nach einer Woche arbeitete das Volk wieder so viel wie vorher, weil andere eingesprungen waren. Ob das bei allen Ameisenarten so ist, weiß man noch nicht.'
};
FREI.karten.push('ruhe'); STADT.karten.push('ruhe');

/* ================= Festhalten: viele packen ein großes Tier an den Beinen ================= */
const Griff = {
  PAUSE: 40, gross: f => !!f && !f.leute && f.art !== 'feindnest' && f.art !== 'trupp' && !(f.h > 20) && f.max >= 30,
  los(G) {
    const f = G.naechsterFeind(); if (!this.gross(f)) return; if (G.griffPause > 0) { Ton.spiel('nein'); return Anzeige.meldung(`Sie müssen sich noch ${Math.ceil(G.griffPause)} Sekunden erholen.`); }
    const n = G.ameisen.filter(a => a.st === 'kampf' && a.foe === f && Math.hypot(a.x - f.x, a.y - f.y) < (f.reich || 40) + 45).length; if (n < 5) { Ton.spiel('nein'); return Anzeige.meldung(`Zum Festhalten müssen mindestens 5 Ameisen dran sein. Gerade sind es ${n}.`); }
    f.fest = 9; G.griffPause = this.PAUSE; Ton.spiel('los'); G.texte.push({ x: f.x, y: f.y - 50, t: 1.4, s: 'Festgehalten!', f: '#4c9a22' }); Anzeige.meldung('Sie halten es an den Beinen fest! 9 Sekunden lang kommt es kaum vom Fleck und beißt seltener.', false, 5); G.leiste();
  }
};
ICON.griff = svg('<path d="M4 13c0-5 3-8 8-8s8 3 8 8"/><path d="M4 13l3 3M20 13l-3 3M12 5v5"/><circle cx="12" cy="15" r="4.500" fill="#d9b77c"/>');
