/* Erzeugt aus zeit.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* ================= Zeitalter, Einheiten-Stufen, Heilkammer =================
   Im Freien Spiel und in der Ameisenstadt hat das Nest fünf Stufen, jede ist ein Zeitalter mit eigenem Aussehen. In den Missionen bleibt es bei drei. */
const ZEIT = [
  { t: 'Earth Age', x: 'A hole in the ground, a queen and a few hard-working daughters.' },
  { t: 'Mound Age', x: 'The first mounds are growing. New: branch nests, aphid garden, soldier chamber, acid mound and healing chamber.' },
  { t: 'Dome Age', x: 'High domes of needles keep the warmth in. New: heavy fighter ants and acid throwers.' },
  { t: 'Fungus Age', x: 'Your colony grows fungi under leaf roofs. New: acid tower and supersoldiers.' },
  { t: 'Mountain Age', x: 'A gigantic ant mountain of twigs, moss and amber. That is the limit! New: room for the biggest colony in the meadow.' }
];
/* Namen der Einheiten je Stufe der Kampfschule und der Säureschule */
const RANGE = { kampf: ['Fighter Ant', 'Trained Fighter Ant', 'Heavy Fighter Ant', 'Supersoldier'], saeure: ['Acid Shooter', 'Trained Shooter', 'Acid Thrower', 'Acid Cannon'] };
const MEHRZAHL = { kampf: ['Fighter Ants', 'trained fighter ants', 'heavy fighter ants', 'supersoldiers'], saeure: ['Acid Shooters', 'trained shooters', 'acid throwers', 'acid cannons'] };
Object.assign(KAMMER, {
  heer: { t: 'Fighting School', icon: 'kiefer', je: 1, ab: 1, preis: [[50, 25, 25], [120, 60, 35], [260, 130, 50]], w: n => `${RANGE.kampf[n]}: ${n * 40}% stronger, loses ${Math.round((1 - .8 ** n) * 100)}% less health, ${n * 14}% bigger.`, x: 'All fighter ants develop further, even the ones you already have.' },
  schule: { t: 'Acid School', icon: 'spritz', je: 1, ab: 1, preis: [[50, 25, 25], [120, 60, 35], [260, 130, 50]], w: n => `${RANGE.saeure[n]}: ${n * 40}% stronger, shoots ${n * 12}% further.`, x: 'All acid shooters develop further, even the ones you already have.' }
});
Object.assign(BAU, {
  heil: { t: 'Healing Chamber', kurz: 'Healing', icon: 'heil', z: 25, e: 10, stufe: 2, max: 3, zeit: 40, x: 'Injured ants nearby are cared for and heal quickly.' },
  festung: { t: 'Acid Tower', kurz: 'Tower', icon: 'festung', z: 120, e: 60, stufe: 4, max: 3, zeit: 90, x: 'It shoots far and three times as hard as an acid mound.' }
});
ICON.heil = svg('<path d="M12 21C5 16 2 12 2 8c0-5 7-7 10-2 3-5 10-3 10 2 0 4-3 8-10 13z" fill="#ff8fb2"/><path d="M12 8v8M8 12h8" stroke="#fff"/>');
ICON.festung = svg('<path d="M1 21c3-9 7-14 11-14s8 5 11 14z" fill="#d9b77c"/><path d="M9.5 21c0-5 5-5 5 0M5 11 3.5 6M19 11l1.5-5"/><path d="M12 6.500c-2.5-2-1-4 0-5.5 1 1.5 2.5 3.5 0 5.500z" fill="#d8f04a"/>'); ICON.fort = svg('<path d="M7 7l10 10M17 7L7 17"/><circle cx="12" cy="12" r="9.5"/>');
for (const n of [8, 9]) BAUBAR[n].push('heil', 'festung'); STADTMAX.heil = 4; STADTMAX.festung = 4;

/* Türme ausbauen: Preis und nötige Neststufe für Stufe 2 und 3 */
const TURMPREIS = { turm: [[40, 15, 3], [90, 40, 4]], festung: [[150, 70, 4], [300, 140, 5]] };
Object.assign(M2, {
  turmPreis(p) { return TURMPREIS[p.art] && TURMPREIS[p.art][(p.lv || 1) - 1] || null; },
  turmGrund(p) { const q = this.turmPreis(p); if (!q) return 'It cannot go any higher.'; const st = Math.min(q[2], this.maxStufe()); if ((p.lv || 1) === 2 && this.maxStufe() < 4) return 'In the missions, level 2 is the limit.'; if (this.stufe < st) return this.nr >= 8 ? `Available from the ${ZEIT[st - 1].t}.` : `First upgrade your nest to level ${st}.`; const fz = Math.ceil(q[0] - this.zucker), fe = Math.ceil(q[1] - this.eiweiss); return fz > 0 || fe > 0 ? `Still needed: ${[fz > 0 ? fz + ' sugar' : '', fe > 0 ? fe + ' protein' : ''].filter(Boolean).join(' and ')}.` : ''; },
  turmHoch(p, still) { const g2 = this.turmGrund(p); if (g2) { if (!still) { Ton.spiel('nein'); Anzeige.meldung(g2, true, 5); } return false; } const q = this.turmPreis(p); this.zucker -= q[0]; this.eiweiss -= q[1]; p.lv = (p.lv || 1) + 1; p.neuT = 1.2; if (!still) { Ton.spiel('sieg'); Anzeige.meldung(`${BAU[p.art].t} level ${p.lv}: shoots harder and further.`, false, 5); } this.leiste(); return true; },
  turmWeite(p) { return (p.art === 'festung' ? 400 : 250) * (1 + .14 * ((p.lv || 1) - 1)) * (1 + this.plus('gift')) * (this.volkArt === 'wald' ? 1.2 : 1); },
  maxStufe() { return this.nr >= 8 ? 5 : 3; }, zeitName(s = this.stufe) { return this.nr >= 8 ? ZEIT[s - 1].t : `Level ${s}`; },
  /* Werte einer Ameise mit ihrer Entwicklungsstufe */
  einheitStufe(k) { if (k === 'sonder') k = KASTE.sonder.weit > 50 ? 'saeure' : 'kampf'; return k === 'kampf' ? this.kammer.heer || 0 : k === 'saeure' ? this.kammer.schule || 0 : 0; },
  werte(k) { /* Jedes Zeitalter macht das ganze Volk 8 % stärker und etwas zäher */ const n = this.einheitStufe(k), s = this.nr >= 8 ? this.stufe - 1 : 0, key = k + n + '_' + s + this.volkArt, fern = this.volkArt === 'wald' && k !== 'arb' ? 1.2 : 1; WERTE[key] = WERTE[key] || { ...KASTE[k], kraft: KASTE[k].kraft * (1 + n * .4) * (1 + s * .08), gross: KASTE[k].gross * (1 + n * .4) * (1 + s * .08), haut: KASTE[k].haut * .8 ** n * .94 ** s, weit: KASTE[k].weit * (1 + n * .12) * fern, zaehlt: KASTE[k].zaehlt + n, t: n && RANGE[k] ? RANGE[k][n] : KASTE[k].t, viele: n && RANGE[k] ? MEHRZAHL[k][n] : KASTE[k].viele }; return WERTE[key]; },
  /* Verletzte pflegen: rund um das Nest und jedes Zweignest, an Heilkammern weiter und schneller */
  pflege(dt) {
    if (this.nr < 8 || (this.pflegeT = (this.pflegeT || 0) + dt) < .25) return; const t = this.pflegeT; this.pflegeT = 0; if (this.zucker <= 0) return; const H = [...this.basen().map(b => [b.x, b.y, 150, 7]), ...this.posten.filter(p => p.art === 'heil' && p.fertig).map(p => [p.x, p.y, 270, 11])]; for (const a of this.ameisen) if (a.l < 100 && a.st !== 'kampf') for (const h of H) if (Math.abs(a.x - h[0]) < h[2] && Math.hypot(a.x - h[0], a.y - h[1]) < h[2]) { a.l = Math.min(100, a.l + h[3] * t); a.pflegt = 1; break; }
  },
  /* Ausgewählte Ameisen aus dem Volk nehmen. Es fragt einmal nach, mindestens drei Arbeiterinnen bleiben. */
  entlasse() {
    let arb = this.ameisen.filter(a => a.k === 'arb').length; const l = [...this.sel].filter(a => a.st !== 'trag' && !a.tot && (a.k !== 'arb' || arb-- > 3)); if (!l.length) { Ton.spiel('nein'); return Anzeige.meldung(this.sel.size ? 'Three workers must stay.' : 'Select ants first.', true, 4); }
    const jetzt = performance.now(); if (!(this.wegBis > jetzt) || this.wegN !== l.length) { this.wegBis = jetzt + 4000; this.wegN = l.length; Ton.spiel('tipp'); Anzeige.meldung(`Really dismiss ${l.length === 1 ? 'this ant' : `these ${l.length} ants`}? Then press again.`, true, 4); return this.leiste(); }
    this.wegBis = 0; for (const a of l) { a.tot = true; this.texte.push({ x: a.x, y: a.y, t: 1.1, s: '✕', f: '#b3261e' }); } this.ameisen = this.ameisen.filter(a => !a.tot); this.eiweiss += l.length; Ton.spiel('biss'); this.abwaehlen(); Anzeige.meldung(`${l.length} ${l.length === 1 ? 'ant' : 'Ants'} dismissed. The colony gets ${l.length} protein back.`, false, 5);
  },
  /* Großes Banner beim Aufstieg */
  neueZeit() { const q = ZEIT[this.stufe - 1]; let b = $('#banner'); if (!b) { b = document.createElement('div'); b.id = 'banner'; b.setAttribute('role', 'status'); $('#spiel').append(b); } b.innerHTML = `<small>New Age</small><b>${q.t}</b><span>${q.x}</span><span>The whole colony gets faster, stronger and tougher.</span>`; b.classList.remove('zeig2'); void b.offsetWidth; b.classList.add('zeig2'); clearTimeout(this.bannerT); this.bannerT = setTimeout(() => b.classList.remove('zeig2'), 6000); this.funken = 3; }
});
const WERTE = {};
KARTEN.kasten = { t: 'Little and Big Sisters', x: 'In some ants, sisters look very different. Big-headed ants have small workers and big soldiers. A few species even have giant supersoldiers. Whether a larva stays small or gets big depends mostly on its food.', regel: 'Build a soldier chamber. Then go into your nest and improve the fighting school or the acid school. All your fighters get stronger.', mehr: 'The scientific name of big-headed ants is Pheidole. An adult ant does not grow any more and does not shed its skin. That old fighter ants get bigger here too is an idea for the game.' };
KARTEN.pflege = { t: 'First Aid', x: 'Some ants help their injured. Matabele ants in Africa carry wounded sisters home after a fight. There others lick their wounds clean. That way many more of them survive.', regel: 'Injured ants heal at the nest, at every branch nest and fastest at the healing chamber. You need sugar for that. Badly injured ants walk home on their own.', mehr: 'Researchers have seen that these ants even put a substance on infected wounds that fights bacteria.' };
FREI.karten.push('bestattung', 'kasten', 'pflege', 'voelker'); STADT.karten.push('bestattung', 'kasten', 'pflege', 'voelker');
KARTEN.nacht = { t: 'Day Shift and Night Shift', x: 'Somebody is always awake in the meadow. By day, jumping spiders, green woodpeckers and ladybirds hunt. They need light to see their prey. At night, hedgehogs, ground beetles, centipedes and many wolf spiders come out.', regel: 'Look at the clock at the top: the sun means day, the moon means night. Bring fighter ants to the nest at night.', mehr: 'Woodlice and snails are out at night because the air is damper then. In the sun they would lose too much water. Many ants keep working in the dark too, because they follow their sense of smell.' }; FREI.karten.push('nacht'); STADT.karten.push('nacht');
