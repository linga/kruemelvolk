'use strict';
/* ================= Zeitalter, Einheiten-Stufen, Heilkammer =================
   Im Freien Spiel und in der Ameisenstadt hat das Nest fünf Stufen, jede ist ein Zeitalter mit eigenem Aussehen. In den Missionen bleibt es bei drei. */
const ZEIT = [
  { t: 'Erdzeit', x: 'Ein Loch in der Erde, eine Königin und ein paar fleißige Töchter.' },
  { t: 'Hügelzeit', x: 'Erste Hügel wachsen. Neu: Zweignester, Läusegarten, Soldatenkammer, Säurehügel und Heilkammer.' },
  { t: 'Kuppelzeit', x: 'Hohe Kuppeln aus Nadeln halten warm. Neu: Schwere Kampfameisen und Säurewerferinnen.' },
  { t: 'Pilzzeit', x: 'Euer Volk züchtet Pilze unter Blätterdächern. Neu: Säureberg und Supersoldatinnen.' },
  { t: 'Bergzeit', x: 'Ein riesiger Ameisenberg aus Ästen, Moos und Bernstein. Mehr geht nicht! Neu: Platz für das größte Volk der Wiese.' }
];
/* Namen der Einheiten je Stufe der Kampfschule und der Säureschule */
const RANGE = { kampf: ['Kampfameise', 'Geübte Kampfameise', 'Schwere Kampfameise', 'Supersoldatin'], saeure: ['Säureschützin', 'Geübte Schützin', 'Säurewerferin', 'Säurekanone'] };
const MEHRZAHL = { kampf: ['Kampfameisen', 'geübte Kampfameisen', 'schwere Kampfameisen', 'Supersoldatinnen'], saeure: ['Säureschützinnen', 'geübte Schützinnen', 'Säurewerferinnen', 'Säurekanonen'] };
Object.assign(KAMMER, {
  heer: { t: 'Kampfschule', icon: 'kiefer', je: 1, ab: 1, preis: [[50, 25, 25], [120, 60, 35], [260, 130, 50]], w: n => `${RANGE.kampf[n]}: ${n * 40} % stärker, verliert ${Math.round((1 - .8 ** n) * 100)} % weniger Leben, ${n * 14} % größer.`, x: 'Alle Kampfameisen entwickeln sich weiter, auch die, die du schon hast.' },
  schule: { t: 'Säureschule', icon: 'spritz', je: 1, ab: 1, preis: [[50, 25, 25], [120, 60, 35], [260, 130, 50]], w: n => `${RANGE.saeure[n]}: ${n * 40} % stärker, schießt ${n * 12} % weiter.`, x: 'Alle Säureschützinnen entwickeln sich weiter, auch die, die du schon hast.' }
});
Object.assign(BAU, {
  heil: { t: 'Heilkammer', kurz: 'Heilen', icon: 'heil', z: 25, e: 10, stufe: 2, max: 3, zeit: 40, x: 'Verletzte in der Nähe werden gepflegt und heilen schnell.' },
  festung: { t: 'Säureberg', kurz: 'Berg', icon: 'festung', z: 120, e: 60, stufe: 4, max: 3, zeit: 90, x: 'Sie schießt weit und dreimal so stark wie ein Säurehügel.' }
});
ICON.heil = svg('<path d="M12 21C5 16 2 12 2 8c0-5 7-7 10-2 3-5 10-3 10 2 0 4-3 8-10 13z" fill="#ff8fb2"/><path d="M12 8v8M8 12h8" stroke="#fff"/>');
ICON.festung = svg('<path d="M1 21c3-9 7-14 11-14s8 5 11 14z" fill="#d9b77c"/><path d="M9.5 21c0-5 5-5 5 0M5 11 3.5 6M19 11l1.5-5"/><path d="M12 6.500c-2.5-2-1-4 0-5.5 1 1.5 2.5 3.5 0 5.500z" fill="#d8f04a"/>'); ICON.fort = svg('<path d="M7 7l10 10M17 7L7 17"/><circle cx="12" cy="12" r="9.5"/>');
for (const n of [8, 9]) BAUBAR[n].push('heil', 'festung'); STADTMAX.heil = 4; STADTMAX.festung = 4;

/* Türme ausbauen: Preis und nötige Neststufe für Stufe 2 und 3 */
const TURMPREIS = { turm: [[40, 15, 3], [90, 40, 4]], festung: [[150, 70, 4], [300, 140, 5]] };
Object.assign(M2, {
  turmPreis(p) { return TURMPREIS[p.art] && TURMPREIS[p.art][(p.lv || 1) - 1] || null; },
  turmGrund(p) { const q = this.turmPreis(p); if (!q) return 'Höher geht es nicht.'; const st = Math.min(q[2], this.maxStufe()); if ((p.lv || 1) === 2 && this.maxStufe() < 4) return 'In den Missionen ist bei Stufe 2 Schluss.'; if (this.stufe < st) return this.nr >= 8 ? `Das geht ab der ${ZEIT[st - 1].t}.` : `Baue zuerst dein Nest auf Stufe ${st} aus.`; const fz = Math.ceil(q[0] - this.zucker), fe = Math.ceil(q[1] - this.eiweiss); return fz > 0 || fe > 0 ? `Noch nötig: ${[fz > 0 ? fz + ' Zucker' : '', fe > 0 ? fe + ' Eiweiß' : ''].filter(Boolean).join(' und ')}.` : ''; },
  turmHoch(p, still) { const g2 = this.turmGrund(p); if (g2) { if (!still) { Ton.spiel('nein'); Anzeige.meldung(g2, true, 5); } return false; } const q = this.turmPreis(p); this.zucker -= q[0]; this.eiweiss -= q[1]; p.lv = (p.lv || 1) + 1; p.neuT = 1.2; if (!still) { Ton.spiel('sieg'); Anzeige.meldung(`${BAU[p.art].t} Stufe ${p.lv}: schießt stärker und weiter.`, false, 5); } this.leiste(); return true; },
  turmWeite(p) { return (p.art === 'festung' ? 400 : 250) * (1 + .14 * ((p.lv || 1) - 1)) * (1 + this.plus('gift')) * (this.volkArt === 'wald' ? 1.2 : 1); },
  maxStufe() { return this.nr >= 8 ? 5 : 3; }, zeitName(s = this.stufe) { return this.nr >= 8 ? ZEIT[s - 1].t : `Stufe ${s}`; },
  /* Werte einer Ameise mit ihrer Entwicklungsstufe */
  einheitStufe(k) { if (k === 'sonder') k = KASTE.sonder.weit > 50 ? 'saeure' : 'kampf'; return k === 'kampf' ? this.kammer.heer || 0 : k === 'saeure' ? this.kammer.schule || 0 : 0; },
  werte(k) { /* Jedes Zeitalter macht das ganze Volk 8 % stärker und etwas zäher */ const n = this.einheitStufe(k), s = this.nr >= 8 ? this.stufe - 1 : 0, key = k + n + '_' + s + this.volkArt, fern = this.volkArt === 'wald' && k !== 'arb' ? 1.2 : 1; WERTE[key] = WERTE[key] || { ...KASTE[k], kraft: KASTE[k].kraft * (1 + n * .4) * (1 + s * .08), gross: KASTE[k].gross * (1 + n * .4) * (1 + s * .08), haut: KASTE[k].haut * .8 ** n * .94 ** s, weit: KASTE[k].weit * (1 + n * .12) * fern, zaehlt: KASTE[k].zaehlt + n, t: n && RANGE[k] ? RANGE[k][n] : KASTE[k].t, viele: n && RANGE[k] ? MEHRZAHL[k][n] : KASTE[k].viele }; return WERTE[key]; },
  /* Verletzte pflegen: rund um das Nest und jedes Zweignest, an Heilkammern weiter und schneller */
  pflege(dt) {
    if (this.nr < 8 || (this.pflegeT = (this.pflegeT || 0) + dt) < .25) return; const t = this.pflegeT; this.pflegeT = 0; if (this.zucker <= 0) return; const H = [...this.basen().map(b => [b.x, b.y, 150, 7]), ...this.posten.filter(p => p.art === 'heil' && p.fertig).map(p => [p.x, p.y, 270, 11])]; for (const a of this.ameisen) if (a.l < 100 && a.st !== 'kampf') for (const h of H) if (Math.abs(a.x - h[0]) < h[2] && Math.hypot(a.x - h[0], a.y - h[1]) < h[2]) { a.l = Math.min(100, a.l + h[3] * t); a.pflegt = 1; break; }
  },
  /* Ausgewählte Ameisen aus dem Volk nehmen. Es fragt einmal nach, mindestens drei Arbeiterinnen bleiben. */
  entlasse() {
    let arb = this.ameisen.filter(a => a.k === 'arb').length; const l = [...this.sel].filter(a => a.st !== 'trag' && !a.tot && (a.k !== 'arb' || arb-- > 3)); if (!l.length) { Ton.spiel('nein'); return Anzeige.meldung(this.sel.size ? 'Drei Arbeiterinnen müssen bleiben.' : 'Wähle zuerst Ameisen aus.', true, 4); }
    const jetzt = performance.now(); if (!(this.wegBis > jetzt) || this.wegN !== l.length) { this.wegBis = jetzt + 4000; this.wegN = l.length; Ton.spiel('tipp'); Anzeige.meldung(`${l.length === 1 ? 'Diese Ameise' : `Diese ${l.length} Ameisen`} wirklich auflösen? Dann drücke noch einmal.`, true, 4); return this.leiste(); }
    this.wegBis = 0; for (const a of l) { a.tot = true; this.texte.push({ x: a.x, y: a.y, t: 1.1, s: '✕', f: '#b3261e' }); } this.ameisen = this.ameisen.filter(a => !a.tot); this.eiweiss += l.length; Ton.spiel('biss'); this.abwaehlen(); Anzeige.meldung(`${l.length} ${l.length === 1 ? 'Ameise' : 'Ameisen'} aufgelöst. Das Volk bekommt ${l.length} Eiweiß zurück.`, false, 5);
  },
  /* Großes Banner beim Aufstieg */
  neueZeit() { const q = ZEIT[this.stufe - 1]; let b = $('#banner'); if (!b) { b = document.createElement('div'); b.id = 'banner'; b.setAttribute('role', 'status'); $('#spiel').append(b); } b.innerHTML = `<small>Neues Zeitalter</small><b>${q.t}</b><span>${q.x}</span><span>Das ganze Volk wird schneller, stärker und zäher.</span>`; b.classList.remove('zeig2'); void b.offsetWidth; b.classList.add('zeig2'); clearTimeout(this.bannerT); this.bannerT = setTimeout(() => b.classList.remove('zeig2'), 6000); this.funken = 3; }
});
const WERTE = {};
KARTEN.kasten = { t: 'Kleine und große Schwestern', x: 'Bei manchen Ameisen sehen Schwestern ganz verschieden aus. Dickkopfameisen haben kleine Arbeiterinnen und große Soldatinnen. Einige Arten haben sogar riesige Supersoldatinnen. Ob eine Larve klein bleibt oder groß wird, hängt vor allem vom Futter ab.', regel: 'Baue eine Soldatenkammer. Geh dann in dein Nest und verbessere die Kampfschule oder die Säureschule. Alle deine Kämpferinnen werden stärker.', mehr: 'Dickkopfameisen heißen in der Wissenschaft Pheidole. Eine ausgewachsene Ameise wächst nicht mehr und häutet sich nicht. Dass hier auch alte Kampfameisen größer werden, ist eine Spielidee.' };
KARTEN.pflege = { t: 'Erste Hilfe', x: 'Manche Ameisen helfen ihren Verletzten. Matabele-Ameisen in Afrika tragen verwundete Schwestern nach dem Kampf nach Hause. Dort lecken andere ihre Wunden sauber. So überleben viel mehr von ihnen.', regel: 'Verletzte heilen beim Nest, bei jedem Zweignest und am schnellsten bei der Heilkammer. Dafür muss Zucker da sein. Schwer Verletzte laufen von allein heim.', mehr: 'Forscher haben gesehen, dass diese Ameisen sogar einen Stoff auf entzündete Wunden geben, der gegen Bakterien wirkt.' };
FREI.karten.push('bestattung', 'kasten', 'pflege', 'voelker'); STADT.karten.push('bestattung', 'kasten', 'pflege', 'voelker');
KARTEN.nacht = { t: 'Tagschicht und Nachtschicht', x: 'In der Wiese ist immer jemand wach. Am Tag jagen Springspinnen, Grünspechte und Marienkäfer. Sie brauchen Licht, um ihre Beute zu sehen. In der Nacht kommen Igel, Laufkäfer, Hundertfüßer und viele Wolfsspinnen heraus.', regel: 'Schau auf die Uhr oben: Die Sonne steht für den Tag, der Mond für die Nacht. Hole nachts Kampfameisen ans Nest.', mehr: 'Asseln und Schnecken sind nachts unterwegs, weil die Luft dann feuchter ist. In der Sonne würden sie zu viel Wasser verlieren. Viele Ameisen arbeiten auch im Dunkeln weiter, denn sie folgen ihrer Nase.' }; FREI.karten.push('nacht'); STADT.karten.push('nacht');
