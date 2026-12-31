/* Erzeugt aus wege.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* ================= Wege: bei jedem neuen Zeitalter eine Entscheidung =================
   G.wege = { 2: 'strasse', 3: 'jagd', … }. Offene Entscheidungen bleiben als Knopf stehen, das Spiel läuft weiter. Gilt im Freien Spiel und in der Ameisenstadt. */
ICON.auge = svg('<path d="M2 12c5-8 15-8 20 0-5 8-15 8-20 0z" fill="#fff6ea"/><circle cx="12" cy="12" r="3.500" fill="#5a2a10"/>');
ICON.pilz = svg('<path d="M9 13v6c0 2 6 2 6 0v-6" fill="#fff6ea"/><path d="M3 13c0-6 4-9 9-9s9 3 9 9z" fill="#e58a5a"/><circle cx="9" cy="9" r="1.200" fill="#fff"/><circle cx="14" cy="8" r="1.400" fill="#fff"/>');
ICON.fluegel = svg('<path d="M12 9C8 2 2 3 3 7s6 5 9 4M12 9c4-7 10-6 9-2s-6 5-9 4" fill="#dff3ff"/><ellipse cx="12" cy="15" rx="2.600" ry="6" fill="#8a4a2a"/>');
const WEGE = {
  2: { strasse: { t: 'Road Colony', icon: 'duft', x: 'Everyone walks 14% faster.', b: 'Many legs on firm scent roads: that way you fetch food from far away.' }, kunde: { t: 'Scout Colony', icon: 'auge', x: 'You see much further and often discover new food nearby.', b: 'Your scouts are always searching the area.' } },
  3: { laus: { t: 'Aphid Farming', icon: 'laus', x: 'Honeydew counts 40% more.', b: 'You look after your aphids like cows in a pasture.' }, jagd: { t: 'Big Game Hunting', icon: 'kiefer', x: 'Everyone bites animals 40% harder. Prey gives 40% more protein.', b: 'Spiders and beetles are dangerous, but they feed many larvae.' } },
  4: { pilz: { t: 'Fungus Garden', icon: 'pilz', x: 'Your fungi give protein on their own.', b: 'A fungus grows on chewed leaves. It feeds the whole colony.' }, topf: { t: 'Honeypots', icon: 'krug', x: 'The colony needs 30% less sugar.', b: 'Some sisters store sweet juice in their fat abdomens.' } },
  5: { super: { t: 'Supercolony', icon: 'huegel', x: 'Eggs need 30% less time. Every branch nest brings sugar.', b: 'Many nests and many queens belong together.' }, raub: { t: 'Raids', icon: 'fahne', x: 'You bring home pupae from other nests. They become helpers.', b: 'After every four enemies defeated, a helper hatches. In Ant City one comes every 40 seconds.' } }
};
const Wege = {
  hat: (G, k) => { for (const s in G.wege) if (G.wege[s] === k) return true; return false; },
  /* Erstes Zeitalter, für das noch kein Weg gewählt ist, sonst 0 */
  offen(G) { if (G.nr < 8 || G.lehre >= 0 || !G.wege || G.fertig) return 0; for (let s = 2; s <= Math.min(5, G.stufe); s++) if (!G.wege[s]) return s; return 0; },
  waehle(G, s, k) { if (!WEGE[s] || !WEGE[s][k] || G.wege[s] || s > G.stufe) return false; G.wege[s] = k; const q = WEGE[s][k]; Ton.spiel('sieg'); Anzeige.meldung(`${q.t}! ${q.x}`, false, 7); if (G.nebel) G.nebel.t = 0; G.anzeige(); return true; },
  zeige(G) {
    const s = this.offen(G); if (!s || fensterOffen) return; Ton.spiel('tipp'); const b = fenster(`<h2>${ZEIT[s - 1].t}: Which path will your colony take?</h2><p>You can only choose one. It lasts for the rest of the game.</p><div class="wege"></div>`, [['Later', null, 'leise']]), l = b.querySelector('.wege');
    for (const k in WEGE[s]) { const q = WEGE[s][k]; knopf(l, `${ICON[q.icon]}<strong>${q.t}</strong><span>${q.x}</span><small>${q.b}</small>`, () => { schliesse(); this.waehle(G, s, k); if (this.offen(G)) this.zeige(G); }).dataset.weg = k; }
  },
  text(G) { const l = Object.keys(G.wege || {}).map(s => WEGE[s] && WEGE[s][G.wege[s]] && WEGE[s][G.wege[s]].t).filter(Boolean); return l.length ? `Your paths: ${l.join(', ')}.` : ''; },
  takt(G, dt) {
    if (G.nr < 8 || G.lehre >= 0) return; const n = G.ameisen.length; if (this.hat(G, 'pilz')) G.eiweiss += .022 * Math.sqrt(n) * dt; if (this.hat(G, 'super')) G.zucker += .12 * (G.basen().length - 1) * dt;
    if (this.hat(G, 'kunde') && !G.winterAlt && (G.kundT = (G.kundT === undefined ? 12 : G.kundT) - dt) <= 0) { G.kundT = 45; if (G.orte.filter(o => o.art !== 'tote' && Math.hypot(o.x - G.nest.x, o.y - G.nest.y) < 600).length < 14) { const p = Tausch.platz(G, 220, 480), art = G.zucker < G.eiweiss * 1.5 ? 'krumen' : 'fliege'; if (p) { G.orte.push({ art, x: p[0], y: p[1], n: 2, d: FUTTER[art] }); G.texte.push({ x: p[0], y: p[1] - 30, t: 1.6, s: 'Found it!', f: '#2f9a2f' }); if (!G.erst.fund) { G.erst.fund = 1; Anzeige.meldung(`Your scouts have discovered something: ${FUTTER[art].t}.`, false, 5); } } } }
    if (this.hat(G, 'raub')) { const helfe = () => { if (G.nr === 9 && n + G.brutZahl() >= G.raum()) return; G.schluepfe('arb'); G.texte.push({ x: G.nest.x, y: G.nest.y - 40, t: 1.4, s: 'A helper!', f: '#2f9a2f' }); }; if (G.nr === 9) { if ((G.raubT = (G.raubT || 40) - dt) <= 0) { G.raubT = 40; helfe(); } } else { if (G.raubZ === undefined) G.raubZ = G.fremdTot || 0; while ((G.fremdTot || 0) - G.raubZ >= 4) { G.raubZ += 4; helfe(); } } }
    /* Blattschneider: rund ums Nest wachsen immer wieder Büsche nach */
    if (G.volkArt === 'blatt' && !G.winterAlt && (G.buschT = (G.buschT === undefined ? .1 : G.buschT) - dt) <= 0) { const da = G.orte.filter(o => o.art === 'busch' && lebt(o)).length; G.buschT = da < 1 ? 1 : 18; if (da < 2) { const p = Tausch.platz(G, 190, 330); if (p) G.orte.push({ art: 'busch', x: p[0], y: p[1], n: 45, d: FUTTER.busch }); } }
    /* Waldameisen: der große Hügel wehrt sich selbst */
    if (G.volkArt === 'wald' && (G.nestCd = (G.nestCd || 0) - dt) <= 0) { G.nestCd = .3; let z = null, bd = 250; for (const f of G.gegner) { if (f.st === 'weg' || f.hp <= 0 || f.h > 20 || f.art === 'feindnest' || (JAGD[f.art] && !JAGD[f.art].aggr) || (f.art === 'sammler' && !f.wut)) continue; const d = Math.hypot(f.x - G.nest.x, f.y - G.nest.y); if (d < bd) { bd = d; z = f; } } if (z && z.leute) z = Einzeln.naechste(z, G.nest.x, G.nest.y) || z; if (z) { G.nestCd = 1; z.hp -= (klein(z) ? 5 : 3.5) * (1 + .25 * (G.stufe - 1)) / zaeh(z); G.strahl(G.nest.x, G.nest.y, 60, z.x, z.y); } }
  },
  /* Knopf über der Leiste */
  knopfT: 0, oben: 0,
  bild(G) { const e = $('#wegknopf'), s = this.offen(G), da = !!s && !G.modus && !fensterOffen; if (e.hidden === da) { e.hidden = !da; this.knopfT = performance.now(); } const oben = da ? e.offsetTop : 0; if (oben !== this.oben) { this.oben = oben; this.knopfT = performance.now(); } if (da && e.dataset.s !== String(s)) { e.dataset.s = s; e.innerHTML = `${ICON.fahne}<span><b>Choose a Path</b><small>${ZEIT[s - 1].t}</small></span>`; } }
};
{ const e = document.createElement('button'); e.type = 'button'; e.id = 'wegknopf'; e.hidden = true; e.addEventListener('click', () => { /* Taucht der Knopf gerade erst unter dem Finger auf, galt der Tipp etwas anderem */ if (szene === M2 && performance.now() - Wege.knopfT > 450) { Ton.start(); Wege.zeige(M2); } }); const a = $('#abwehr'); a.parentNode.insertBefore(e, a); }

ERNTE.busch = 1.4;

/* ---------- Die Völker spielen sich verschieden ---------- */
Object.assign(VOLK.weg, { plus: 'Masters of the roads: with a load they are hardly any slower. Aphids give 40% more honeydew.' });
Object.assign(VOLK.wald, { plus: 'Their big mound sprays acid at enemies by itself. All acid flies 20% further.' });
Object.assign(VOLK.blatt, { plus: 'They cut leaves from bushes, and their fungus turns them into protein. Meat gives only half. Everyone needs 15% less sugar.' });
Object.assign(VOLK.schnapp, { plus: 'Few but strong hunters: workers bite animals and enemies 40% harder, everyone walks 12% faster. Prey gives 40% more protein, but an egg costs 3 protein.' });
Object.assign(VOLK.weber, { plus: 'They sew nests from leaves: branch nests cost only 5 sugar, and two more are allowed. All buildings are finished 50% faster.' });
{ const z = BAU.zweig.z; Object.defineProperty(BAU.zweig, 'z', { enumerable: true, get: () => M2.nr >= 8 && M2.volkArt === 'weber' ? 5 : z }); }
{
  const alt = {}; for (const k of ['plus', 'spar', 'lagere', 'daheim', 'bauMax', 'bautenTakt', 'beginne', 'neueZeit', 'anzeige']) alt[k] = M2[k];
  Object.assign(M2, {
    eiPreis() { return this.nr >= 8 && this.volkArt === 'schnapp' ? 3 : 2; },
    plus(k) { return alt.plus.call(this, k) + (this.nr < 8 ? 0 : k === 'duft' && Wege.hat(this, 'strasse') ? .14 : k === 'brut' && Wege.hat(this, 'super') ? .3 : 0); },
    spar() { return alt.spar.call(this) * (this.nr >= 8 && Wege.hat(this, 'topf') ? .7 : 1); },
    lagere(art, n, x, y) { if (this.nr >= 8 && art === 'eiweiss') n = Math.max(1, Math.round(n * (this.volkArt === 'blatt' ? .5 : this.volkArt === 'schnapp' ? 1.4 : 1) * (Wege.hat(this, 'jagd') ? 1.4 : 1))); return alt.lagere.call(this, art, n, x, y); },
    daheim(a) { if (a.last && a.last.honig && this.nr >= 8 && Wege.hat(this, 'laus')) a.last = { ...a.last, wert: a.last.wert * 1.4 }; return alt.daheim.call(this, a); },
    bauMax(art) { return alt.bauMax.call(this, art) + (art === 'zweig' && this.nr >= 8 && this.volkArt === 'weber' ? 2 : 0); },
    bautenTakt(dt) { alt.bautenTakt.call(this, dt); Wege.takt(this, dt); Siege.takt(this, dt); },
    beginne(...q) { this.wege = {}; this.reviere = null; this.revT = 0; this.flug = null; this.siegArt = ''; for (const k of ['kundT', 'raubT', 'raubZ', 'buschT', 'nestCd', 'fremdTot']) delete this[k]; return alt.beginne.apply(this, q); },
    neueZeit() { alt.neueZeit.call(this); if (Wege.offen(this)) $('#banner').insertAdjacentHTML('beforeend', '<span>Tap “Choose a Path” below.</span>'); },
    anzeige() { alt.anzeige.call(this); Wege.bild(this); }
  });
  const nest = Einzeln.nest; Einzeln.nest = (f, a) => nest(f, a) * (M2.nr < 8 ? 1 : (a.k === 'arb' && M2.volkArt === 'schnapp' && f.art !== 'feindnest' ? 1.4 : 1) * (!f.ki && f.art !== 'trupp' && Wege.hat(M2, 'jagd') ? 1.4 : 1));
  const pack = Stadt.packe, ent = Stadt.entpacke; Stadt.packe = function (G) { return { ...pack.call(this, G), wege: { ...G.wege }, siege: Siege.packe(G) }; };
  Stadt.entpacke = function (G, s, f) { const r = ent.call(this, G, s, f); G.wege = {}; for (const k in s.wege || {}) if (WEGE[k] && WEGE[k][s.wege[k]]) G.wege[k] = s.wege[k]; Siege.lade(G, s.siege); return r; };
}

/* ================= Drei Arten zu gewinnen =================
   nester: alle anderen Nester erobern. reviere: drei von fünf Duftplätzen vier Minuten halten. flug: den Hochzeitsflug zwei Minuten lang schützen. */
const Siege = {
  DAUER: 240, FLUG: 120, NOETIG: 3, AB: 3, PREIS: [160, 80], FLUGAB: 4, R: 120,
  an: G => G.nr === 8 && !!G.freiOpt && G.freiOpt.sieg === 'alle',
  neu(G) { /* fünf Plätze: einer in der Mitte, vier rundherum, für alle Völker ähnlich weit */
    G.reviere = null; if (!this.an(G)) return; const z = zufall(G.freiOpt.karte * 211 + 9), N = G.fk.nester, l = G.reviere = []; for (let i = 0; i < 5; i++) for (let v = 0; v < 200; v++) { const w = (i - 1) / 4 * TAU + .6 + (z() - .5) * .9, r = i ? .2 + z() * .16 : v * .001, x = Math.round(G.W / 2 + Math.cos(w) * G.W * r), y = Math.round(G.H / 2 + Math.sin(w) * G.H * r); if (G.hind.some(h => Math.hypot(h.x - x, h.y - y) < h.r + 70) || N.some(q => Math.hypot(q.x - x, q.y - y) < 330) || l.some(q => Math.hypot(q.x - x, q.y - y) < 330)) continue; l.push({ x, y, w: -1, z: -1, f: 0 }); break; }
  },
  packe(G) { return this.an(G) && G.reviere ? { r: G.reviere.map(q => [q.x, q.y, q.w]), t: Math.round(G.revT), f: G.flug ? Math.round(G.flug.t) : -1 } : undefined; },
  lade(G, s) { G.reviere = null; if (!this.an(G)) return; if (!s || !Array.isArray(s.r)) return this.neu(G); G.reviere = s.r.map(([x, y, w]) => ({ x, y, w, z: w, f: w >= 0 ? 1 : 0 })); G.revT = +s.t || 0; if (s.f >= 0) G.flug = { t: s.f, ruf: 20 }; },
  mein: G => G.reviere ? G.reviere.filter(q => q.w === 0).length : 0,
  /* w: -1 frei, 0 wir, sonst Nummer des Computervolks + 1 */
  takt(G, dt) {
    if (!this.an(G)) return; if (!G.reviere) this.neu(G); if ((G.revTakt = (G.revTakt || 0) + dt) >= .25) { const t = G.revTakt; G.revTakt = 0; for (const q of G.reviere) this.platz(G, q, t); }
    const n = this.mein(G); G.zucker += .05 * n * dt; const zaehlt = n >= this.NOETIG && G.stufe >= this.AB, vor = G.revT; G.revT = clamp(G.revT + (zaehlt ? dt : -dt * .5), 0, this.DAUER); if (zaehlt && vor < 1 && G.revT >= 1) { Ton.spiel('sieg'); Anzeige.meldung(`You hold ${n} of 5 territories! Hold three of them for four minutes, then the meadow is yours.`, false, 8); } if (G.revT >= this.DAUER) G.siegArt = 'reviere';
    if (G.flug) { const f = G.flug; f.t += dt; if ((f.ruf -= dt) <= 0) { f.ruf = 45; for (const k of G.ki) if (k.lebt) { k.angriff = Math.min(k.angriff, G.t + 2 + Math.random() * 6); k.zuletzt = -1; } } if (f.t >= this.FLUG) G.siegArt = G.siegArt || 'flug'; }
  },
  platz(G, q, t) {
    let wir = 0; const da = {}; for (const a of G.ameisen) if (!a.tot && a.st !== 'nest' && Math.abs(a.x - q.x) < this.R && Math.hypot(a.x - q.x, a.y - q.y) < this.R) wir++; for (const f of G.gegner) if (f.leute && f.ki && f.art === 'trupp' && Math.abs(f.x - q.x) < 300) for (const l of f.leute) if (Math.hypot(l.x - q.x, l.y - q.y) < this.R) { const i = G.ki.indexOf(f.ki) + 1; da[i] = (da[i] || 0) + 1; }
    for (const k of G.ki) if (!k.lebt && q.w === G.ki.indexOf(k) + 1) { q.w = -1; q.f = 0; } const l = Object.entries(da).map(([i, n]) => [+i, n]); if (wir) l.push([0, wir]); if (l.length !== 1 || l[0][1] < 3) return; const wer = l[0][0];
    if (q.w === wer) { q.f = Math.min(1, q.f + t / 6); return; } if (q.w >= 0) { if ((q.f -= t / 6) <= 0) { if (q.w === 0) { Ton.spiel('alarm'); Anzeige.meldung('You have lost a territory!', true, 5); } q.w = -1; q.f = 0; } return; }
    if (q.z !== wer) { q.z = wer; q.f = 0; } if ((q.f += t / 6) >= 1) { q.f = 1; q.w = wer; if (wer === 0) { Ton.spiel('sieg'); Anzeige.meldung(`Territory marked! You have ${this.mein(G)} of 5. Each one brings a little sugar.`, false, 5); } }
  },
  /* Computervölker wollen auch Reviere. Haltet ihr drei, kommen sie öfter. */
  denke(G, k, trupps) {
    if (!this.an(G) || !G.reviere || stand.stufe === 'entdecker' || trupps.length || k.notT > 0) return false; const eilig = G.revT > 0; if (k.revT === undefined) k.revT = 170; if (eilig) k.revT = Math.min(k.revT, G.t + 40); if (G.t < k.revT) return false; const ich = G.ki.indexOf(k) + 1, l = G.reviere.filter(q => q.w !== ich); if (!l.length) return false;
    const m = Math.min(5 + Math.floor(G.t / 150), 20, Math.floor((k.volk + Frei.heer(k)) * .45)); if (m < 4) return false; k.revT = G.t + (eilig ? { normal: 75, meister: 45 } : { normal: 200, meister: 110 })[stand.stufe] + Math.random() * 30; l.sort((a, b) => Math.hypot(a.x - k.x, a.y - k.y) - (a.w === 0 && eilig ? 700 : 0) - Math.hypot(b.x - k.x, b.y - k.y) + (b.w === 0 && eilig ? 700 : 0)); const q = l[0], f = G.f.trupp.call(G, k, 'trupp', m, q.x, q.y); f.revier = q; f.zielKi = null; f.spieler = false;
    if (q.w === 0) { Ton.spiel('alarm'); Anzeige.meldung(`${k.t} want to take a territory from you!`, true, 5); } return true;
  },
  halte(G, f, dt) { f.dauer = (f.dauer || 0) + dt; if (f.dauer > 24) { f.beiZiel = false; G.f.heim.call(G, f); } return [f.revier.x, f.revier.y, 34]; },
  flugGrund(G) { if (G.stufe < this.FLUGAB) return `The wedding flight is available from the ${ZEIT[this.FLUGAB - 1].t}.`; const [z, e] = this.PREIS, fz = Math.ceil(z - G.zucker), fe = Math.ceil(e - G.eiweiss); return fz > 0 || fe > 0 ? `Young queens need ${z} sugar and ${e} protein. Still needed: ${[fz > 0 ? fz + ' sugar' : '', fe > 0 ? fe + ' protein' : ''].filter(Boolean).join(' and ')}.` : ''; },
  starteFlug(G) { if (G.flug) return Anzeige.meldung(`${Math.ceil(this.FLUG - G.flug.t)} seconds to go! Protect the nest.`); const gr = this.flugGrund(G); if (gr) { Ton.spiel('nein'); return Anzeige.meldung(gr, true, 6); } G.zucker -= this.PREIS[0]; G.eiweiss -= this.PREIS[1]; G.flug = { t: 0, ruf: 8 }; Ton.spiel('sieg'); Anzeige.meldung('The wedding flight begins! Protect your nest for two minutes. The other colonies are coming.', true, 9); G.leiste(); },
  ziele(G) { if (!this.an(G) || !G.reviere) return []; const n = this.mein(G), l = []; if (G.flug) l.push([`Wedding flight: ${Math.max(0, Math.ceil(this.FLUG - G.flug.t))} s to go`, false]); if (n || G.revT > 0) l.push([`Territories: ${n} of 5${G.revT > 0 ? `, ${minuten(this.DAUER - G.revT)} left` : n >= 3 && G.stufe < 3 ? ', counts from the Dome Age' : ''}`, n >= 3]); return l; },
  ende: { flug: ['Your Queens Are Flying!', 'The wedding flight was a success. All over the meadow your daughters are founding new colonies.'], reviere: ['The Meadow Is Yours!', 'You held three territories for four minutes. No other colony dares to come near any more.'] },
  farbe: (G, w) => w < 0 ? '#fff6ea' : w === 0 ? '#3fae2a' : (G.ki[w - 1] || {}).f || '#b0301c',
  male(G) {
    if (!this.an(G) || !G.reviere) return; for (const q of G.reviere) { if (!Sicht.offen(G, q.x, q.y)) continue; const f = this.farbe(G, q.w); g.lineWidth = 3.5; g.strokeStyle = f; g.globalAlpha = .8; g.setLineDash([10, 9]); g.beginPath(); for (let i = 0; i <= 32; i++) { const w = i / 32 * TAU, p = schirm(q.x + Math.cos(w) * this.R, q.y + Math.sin(w) * this.R, 3); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
      const p = schirm(q.x, q.y, 14); if (p[2] >= 1 || p[0] < -40 || p[1] < -40 || p[0] > vw + 40 || p[1] > vh + 40) continue; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#2b1a17'; g.lineWidth = 5; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0], p[1] - 36); g.stroke(); g.fillStyle = f; g.lineWidth = 2; g.beginPath(); g.moveTo(p[0], p[1] - 37); g.lineTo(p[0] + 24, p[1] - 29); g.lineTo(p[0], p[1] - 19); g.closePath(); g.fill(); g.stroke(); if (q.w > 0 && G.ki[q.w - 1]) Sehen.zeichen(g, p[0] + 32, p[1] - 29, 6, G.ki[q.w - 1], 1.6); else if (q.w === 0) Sehen.urteil(p[0] + 33, p[1] - 29, 7, true); if (q.f > 0 && q.f < 1) { g.strokeStyle = q.w < 0 ? this.farbe(G, q.z) : f; g.lineWidth = 5; g.beginPath(); g.arc(p[0], p[1], 13, -1.57, -1.57 + q.f * TAU); g.stroke(); } }
    if (G.flug) for (let i = 0; i < 16; i++) { const u = (uhr * .16 + i / 16) % 1, w = i * 2.4 + uhr * .5, p = schirm(G.nest.x + Math.cos(w) * (20 + u * 130), G.nest.y + Math.sin(w) * (20 + u * 130), 40 + u * 330), r = clamp(6 * cam.z, 3, 9), s = Math.sin(uhr * 30 + i) * .5 + .7; if (p[2] >= 1) continue; g.globalAlpha = 1 - u; g.fillStyle = 'rgba(225,244,255,.9)'; oval(g, p[0] - r * 1.1, p[1] - r * .4, r * 1.3, r * .6 * s, .4); oval(g, p[0] + r * 1.1, p[1] - r * .4, r * 1.3, r * .6 * s, -.4); g.fillStyle = '#4a2b20'; oval(g, p[0], p[1], r * .45, r); g.globalAlpha = 1; }
  },
  mini(G, m, k) { if (!this.an(G) || !G.reviere) return; for (const q of G.reviere) if (Sicht.offen(G, q.x, q.y)) { m.fillStyle = '#2b1a17'; m.fillRect(q.x * k - 3.2, q.y * k - 3.2, 6.4, 6.4); m.fillStyle = this.farbe(G, q.w); m.fillRect(q.x * k - 2.2, q.y * k - 2.2, 4.4, 4.4); if (q.w > 0 && G.ki[q.w - 1]) Sehen.zeichen(m, q.x * k, q.y * k, 2.6, G.ki[q.w - 1], .7); } }
};
{ const b = M2.befehle; M2.befehle = function () { const l = b.call(this); if (this.selNest && !this.sel.size && !this.modus && !this.bauListe && Siege.an(this) && this.stufe >= Siege.FLUGAB - 1) l.push(['flug', ICON.fluegel, 'Flight', this.flug ? `${Math.max(0, Math.ceil(Siege.FLUG - this.flug.t))} s left` : `${Siege.PREIS[0]}${ICON.zucker}${Siege.PREIS[1]}${ICON.eiweiss}`, this.flug ? 'an' : Siege.flugGrund(this) ? 'arm' : 'bereit']); return l; }; const tu = M2.tu; M2.tu = function (id) { return id === 'flug' ? (Ton.start(), Siege.starteFlug(this)) : tu.call(this, id); }; }
Object.assign(KARTEN, {
  honigtopf: { t: 'Living Honeypots', x: 'Honeypot ants live in dry regions. Some workers hang from the ceiling in the nest. The others feed them sweet juice. Their abdomens get as fat as a grape. In a drought they give the juice back.', regel: 'In the Fungus Age, choose the “Honeypots” path. Then your sugar lasts much longer.', mehr: 'Honeypot ants live in North America and Australia, for example. They do not live in Germany.' },
  raubameise: { t: 'Stolen Pupae', x: 'The blood-red slave-maker ant lives in Europe too. It fetches pupae from other ants’ nests. The young hatch in the strange nest and take on its scent. Then they help there as if it were their own.', regel: 'In the Mountain Age, choose the “Raids” path. After every four enemies defeated you get a helper.', mehr: 'Ants recognise each other by scent. Whoever smells of the nest belongs to it.' },
  revier: { t: 'We Live Here!', x: 'Many ants defend a territory around their nest. Weaver ants put scent marks there. Then strange ants notice: somebody already lives here.', regel: 'Send at least three ants to a flag. If you hold three of five territories for four minutes, you win. This counts from the Dome Age.', mehr: 'Weaver ants are braver on their own scent marks than on those of others.' }
});
FREI.karten.push('honigtopf', 'raubameise', 'revier'); STADT.karten.push('honigtopf', 'raubameise');
