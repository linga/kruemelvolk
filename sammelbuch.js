'use strict';
/* ================= Forscherbuch zum Sammeln: Tiere, Wissen, Abzeichen =================
   Eine Tierseite öffnet sich, sobald das Tier im Spiel im Bild zu sehen war. Bilder: tools/bilder.py tiere.
   g = Größe, x = Lesetext, m = Staunen, wo = Tipp, solange die Seite noch leer ist. */
const TIERE = {
  weg: { t: 'Schwarze Wegameise', bild: 'volk-weg', g: '3 bis 5 mm', x: 'Sie wohnt in Gärten und unter Gehwegen. Blattläuse melkt sie wie Kühe.', m: 'Eine Königin lebte bei einem Forscher über 28 Jahre lang.', wo: 'Spiele mit den Wegameisen.' },
  wald: { t: 'Rote Waldameise', bild: 'volk-wald', g: '4 bis 9 mm', x: 'Sie baut große Hügel aus Nadeln und Zweigen. Feinde bespritzt sie mit Säure.', m: 'Manche Hügel sind höher als ein Mensch. In Deutschland stehen Waldameisen unter Schutz.', wo: 'Spiele im Freien Spiel mit den Waldameisen.' },
  blatt: { t: 'Blattschneiderameise', bild: 'volk-blatt', g: '2 bis 15 mm', x: 'Sie schneidet Blätter ab, frisst sie aber nicht. Auf dem Blätterbrei züchtet sie einen Pilz. Der ernährt das Volk.', m: 'Sie lebt in Süd-, Mittel- und Nordamerika. Ihre Völker haben oft Millionen Ameisen.', wo: 'Spiele im Freien Spiel mit den Blattschneidern.' },
  schnapp: { t: 'Schnappkieferameise', bild: 'volk-schnapp', g: '8 bis 12 mm', x: 'Ihre langen Kiefer stehen weit offen. Berührt Beute die feinen Haare, schnappen sie zu.', m: 'Die Kiefer sind schneller als ein Auto auf der Autobahn. Manche schleudert sich damit selbst durch die Luft.', wo: 'Spiele im Freien Spiel mit den Schnappkiefern.' },
  weber: { t: 'Weberameise', bild: 'volk-weber', g: '5 bis 10 mm', x: 'Sie wohnt in Bäumen. Viele Schwestern ziehen Blätter zusammen und kleben sie mit Seide fest.', m: 'Die Seide kommt von den Larven. Die Arbeiterinnen halten sie dabei wie eine Tube Kleber.', wo: 'Spiele im Freien Spiel mit den Weberameisen.' },
  laeuse: { t: 'Blattlaus', g: '1 bis 4 mm', x: 'Sie saugt Pflanzensaft. Was sie nicht braucht, gibt sie als süßen Honigtau ab.', m: 'Im Sommer bekommt sie lebende Junge, ganz ohne Männchen.', wo: 'Suche eine Läuseherde.' },
  marienkaefer: { t: 'Marienkäfer', g: '5 bis 8 mm', x: 'Er und seine Larven fressen viele Blattläuse. Ameisen verjagen ihn deshalb.', m: 'Bei Gefahr lässt er gelbe Tropfen aus den Beinen. Die schmecken bitter.', wo: 'Er besucht Läuseherden.' },
  larve: { t: 'Käferlarve', g: 'bis 5 cm', x: 'Aus dem Ei eines Käfers schlüpft eine Larve. Sie frisst viel, wird zur Puppe und dann zum Käfer.', m: 'Die Larve des Maikäfers heißt Engerling. Sie lebt drei bis vier Jahre in der Erde.', wo: 'Sie kriecht langsam durch die Wiese.' },
  assel: { t: 'Kellerassel', g: 'bis 2 cm', x: 'Sie ist kein Insekt, sondern ein Krebstier. Sie mag es feucht und frisst welke Blätter.', m: 'Sie hat 14 Beine. Ihre Jungen trägt sie in einem Beutel am Bauch.', wo: 'Halte in der Wiese nach grauen Panzern Ausschau.' },
  blattkaefer: { t: 'Blattkäfer', g: '3 bis 12 mm', x: 'Käfer und Larven fressen Blätter. Viele Arten glänzen grün, blau oder golden wie Metall.', m: 'Auch der Kartoffelkäfer ist ein Blattkäfer.', wo: 'Er ist grün und rennt schnell weg.' },
  kaefer: { t: 'Laufkäfer', g: '1 bis 4 cm', x: 'Er jagt am Boden und ist sehr schnell. Schnecken und Raupen gehören zu seiner Beute.', m: 'Viele große Laufkäfer können gar nicht fliegen.', wo: 'Er will eure Vorräte stehlen.' },
  grille: { t: 'Feldgrille', g: '2 bis 2,5 cm', x: 'Die Männchen zirpen. Dafür reiben sie ihre Flügel aneinander.', m: 'Ihre Ohren sitzen in den Vorderbeinen.', wo: 'Sie springt durch die Wiese.' },
  regenwurm: { t: 'Regenwurm', g: '9 bis 30 cm', x: 'Er lockert die Erde und macht aus welken Blättern guten Boden.', m: 'Er hat keine Augen. Licht spürt er mit der Haut.', wo: 'Er kommt gern bei Regen heraus.' },
  schnecke: { t: 'Schnecke', g: 'Haus bis 5 cm', x: 'Sie gleitet auf Schleim. Bei Gefahr zieht sie sich in ihr Haus zurück.', m: 'Auf ihrer Zunge sitzen Tausende winzige Zähnchen.', wo: 'Nachts und bei Regen ist sie unterwegs.' },
  ohrwurm: { t: 'Ohrwurm', g: '1 bis 1,6 cm', x: 'Mit den Zangen am Hinterleib wehrt er sich. In Ohren kriecht er nicht.', m: 'Die Mutter bewacht ihre Eier und leckt sie sauber.', wo: 'Achte auf die Zangen.' },
  blaeuling: { t: 'Bläulings-Raupe', g: 'bis 1,5 cm', x: 'Sie gibt Ameisen süßen Saft. Dafür beschützen die Ameisen sie vor Feinden.', m: 'Manche Arten lassen sich sogar ins Ameisennest tragen und wachsen dort auf.', wo: 'Eine grüne Raupe möchte tauschen.' },
  wespe: { t: 'Schlupfwespe', g: 'oft unter 2 cm', x: 'Sie legt ihre Eier in andere Insekten, zum Beispiel in Raupen. Dort wachsen ihre Larven.', m: 'Gärtner setzen sie gegen Schädlinge ein. Menschen tut sie nichts.', wo: 'Sie kreist über der Bläulings-Raupe.' },
  spinne: { t: 'Springspinne', g: '4 bis 7 mm', x: 'Sie baut kein Fangnetz. Sie schleicht sich an und springt auf ihre Beute.', m: 'Sie hat acht Augen. Vor dem Sprung klebt sie einen Sicherheitsfaden fest.', wo: 'Sie wohnt am Rand vieler Karten.' },
  wolfsspinne: { t: 'Wolfsspinne', g: '5 bis 12 mm', x: 'Sie läuft umher und jagt ohne Netz.', m: 'Die Mutter trägt ihre Jungen auf dem Rücken, oft Dutzende auf einmal.', wo: 'Sie jagt vor allem nachts.' },
  hundertfuesser: { t: 'Hundertfüßer', g: '2 bis 3 cm', x: 'Er jagt nachts. Beute lähmt er mit zwei Giftklauen unter dem Kopf.', m: 'Der Steinläufer hat nur 30 Beine, nicht hundert.', wo: 'Er ist selten und kommt nachts.' },
  loewe: { t: 'Ameisenlöwe', g: 'bis 1,7 cm', x: 'Er sitzt unten in einem Sandtrichter und wartet. Rutscht eine Ameise ab, packt er zu.', m: 'Später wird er zur Ameisenjungfer. Sie sieht einer Libelle ähnlich.', wo: 'Mission „Der Sandtrichter“.' },
  maulwurf: { t: 'Maulwurf', g: '10 bis 16 cm', x: 'Mit seinen Schaufelhänden gräbt er Gänge. Er frisst vor allem Regenwürmer.', m: 'Sein Fell hat keinen Strich. So kommt er vorwärts und rückwärts gut durch den Gang.', wo: 'Mission „Das Beben“.' },
  igel: { t: 'Igel', g: '20 bis 30 cm', x: 'Er frisst vor allem Käfer, Raupen und andere Insekten. Bei Gefahr rollt er sich zur Stachelkugel ein.', m: 'Er hat 6000 bis 8000 Stacheln. Den Winter verschläft er.', wo: 'Er besucht manchmal die Ameisenstadt.' },
  amsel: { t: 'Amsel', g: 'etwa 25 cm', x: 'Sie hüpft über den Rasen und sucht Würmer und Insekten. Das Männchen ist schwarz mit gelbem Schnabel.', m: 'Früher war sie ein scheuer Waldvogel. Heute singt sie mitten in der Stadt.', wo: 'Mission „Hochzeitsflug“.' },
  specht: { t: 'Grünspecht', g: 'etwa 32 cm', x: 'Er sucht sein Essen am Boden. Ameisen sind seine Lieblingsspeise.', m: 'Seine Zunge reicht zehn Zentimeter weit aus dem Schnabel.', wo: 'Mission „Vor dem Winter“.' },
  baer: { t: 'Großer Ameisenbär', g: 'mit Schwanz etwa 2 m', x: 'Er lebt in Süd- und Mittelamerika. Mit der langen Zunge leckt er Ameisen und Termiten auf.', m: 'Er hat keine Zähne und frisst am Tag viele Tausend Insekten.', wo: 'Er besucht manchmal die Ameisenstadt.' }
};
const Sammelbuch = {
  reiter: 'tiere', liste: [], laeuft: false, vor: {}, frisch: new Set(),
  t() { if (!istObj(stand.tiere)) stand.tiere = {}; for (const k in stand.tiere) if (!hat(TIERE, k)) delete stand.tiere[k]; return stand.tiere; },
  zahl() { return Object.keys(this.t()).length; }, rek() { if (!istObj(stand.rek)) stand.rek = {}; for (const k in stand.rek) if (!zahlIn(stand.rek[k], 0, 1e6)) delete stand.rek[k]; return stand.rek; }, hoch(k, n) { const r = this.rek(); if ((r[k] || 0) < n) { r[k] = n; return true; } return false; },
  bild: k => `bilder/${TIERE[k].bild || 'tier-' + k}.webp`,
  /* ---------- Entdecken ---------- */
  finde(k) { const t = this.t(); if (!hat(TIERE, k) || t[k]) return; t[k] = 1; this.frisch.add(k); sichern(); this.melde(`<img src="${this.bild(k)}" alt=""><span><small>Neu im Forscherbuch</small><b>${TIERE[k].t}</b></span>`); },
  melde(html) { this.liste.push(html); if (!this.laeuft) this.naechste(); },
  naechste() { const e = $('#fund'), h = this.liste.shift(); if (!h) { this.laeuft = false; e.hidden = true; return; } this.laeuft = true; e.innerHTML = h; e.hidden = false; e.classList.remove('neu'); void e.offsetWidth; e.classList.add('neu'); Ton.spiel('ei'); setTimeout(() => this.naechste(), 3200); },
  schau() {
    const G = M2; if (szene !== G || fensterOffen || pause || document.hidden || !G.ameisen || G.nr === Knobel.NR || G.lehre >= 0) return; const jetzt = {}, imBild = (x, y) => { const p = schirm(x, y, 10); return !(p[2] >= 1) && p[0] > 20 && p[1] > 70 && p[0] < vw - 20 && p[1] < vh - 90; };
    jetzt[G.nr === 8 || G.nr === 9 ? G.volkArt : 'weg'] = 1; for (const f of G.gegner) if (f.hp > 0 && hat(TIERE, f.art === 'igel' || f.art === 'baer' ? (f.igel ? 'igel' : f.art) : f.art) && imBild(f.x, f.y) && Sicht.kennt(G, f)) jetzt[f.igel ? 'igel' : f.art] = 1; else if (f.ki && f.ki.rasse && imBild(f.x, f.y) && Sicht.kennt(G, f)) jetzt[f.ki.rasse] = 1;
    for (const o of G.orte) if ((o.art === 'laeuse' || o.art === 'blaeuling') && lebt(o) && imBild(o.x, o.y) && Sicht.offen(G, o.x, o.y)) { jetzt[o.art] = 1; if (o.wespe) jetzt.wespe = 1; } if (G.schnabel && hat(TIERE, G.schnabel.von)) this.finde(G.schnabel.von);
    let neu = null; for (const k in jetzt) if (this.vor[k] && !this.t()[k]) { neu = k; break; } this.vor = jetzt; if (neu) this.finde(neu); if (G.nr === 9 && (this.hoch('stadt', G.ameisen.length - G.ameisen.length % 10) | this.hoch('zeit', G.stufe))) sichern(); this.pruefe();
  },
  /* ---------- Abzeichen: [Name, was zu tun ist, Zeichen, Stand, Ziel] ---------- */
  abzeichen() {
    const m = Kampagne.geschafft(), alle = Kampagne.folge(), st = alle.reduce((s, i) => s + (stand.sterne[i] || 0), 0), kn = Knobel.daten(), gold = Object.values(kn.m).filter(q => q[0] === 3).length, med = Object.values(kn.m).filter(q => q[0] > 0).length, r = this.rek(), n = this.zahl(), T = Object.keys(TIERE).length;
    return {
      k1: ['Erste Töchter', 'Schaffe die erste Mission.', 'brut', m, 1], k7: ['Halbes Ameisenjahr', 'Schaffe sieben Missionen.', 'sonne2', m, 7], k13: ['Ganzes Ameisenjahr', 'Schaffe alle Missionen.', 'flagge', m, alle.length], sterne: ['Sternensammlerin', 'Sammle 30 Sterne in der Kampagne.', 'mond2', st, 30], friede: ['Friedensstifterin', 'Schließe Frieden mit Königin Rufa.', 'heil', stand.frieden ? 1 : 0, 1],
      t5: ['Neugierig', 'Entdecke 5 Tiere.', 'auge', n, 5], t15: ['Tierforscherin', 'Entdecke 15 Tiere.', 'buch', n, 15], t26: ['Wiesenkennerin', 'Entdecke alle Tiere.', 'kopf', n, T],
      p1: ['Kluger Kopf', 'Hole Gold in einer Knobelaufgabe.', 'kopf', gold, 1], p12: ['Meisterin im Knobeln', 'Hole in allen zwölf Aufgaben eine Medaille.', 'haken', med, KNOBELN.length], schaetz: ['Gutes Augenmaß', 'Schätze fünfmal sehr gut.', 'auge', kn.s || 0, 5], fam: ['Familienspiel', 'Spielt zu dritt die Karte des Tages.', 'ameise', Math.max(r.fam || 0, kn.tag.l.length), 3],
      s100: ['Kleinstadt', 'Baue eine Ameisenstadt mit 100 Ameisen.', 'stadt', r.stadt || 0, 100], s5: ['Bergzeit', 'Erreiche in der Ameisenstadt das fünfte Zeitalter.', 'huegel', r.zeit || 0, 5], f1: ['Die Wiese gehört uns', 'Gewinne ein Freies Spiel.', 'schwert', r.nester || r.reviere || r.flug || stand.frei && stand.frei.siege ? 1 : 0, 1], f3: ['Drei Wege zum Sieg', 'Gewinne durch Nester, Reviere und Hochzeitsflug.', 'fluegel', (r.nester ? 1 : 0) + (r.reviere ? 1 : 0) + (r.flug ? 1 : 0), 3], fm: ['Große Königin', 'Gewinne ein Freies Spiel auf „Meister“.', 'kiefer', r.meister || 0, 1]
    };
  },
  hatA() { if (!istObj(stand.abz)) stand.abz = {}; return stand.abz; },
  pruefe(still) { const h = this.hatA(), l = this.abzeichen(); let neu = false; for (const k in l) { const [t, , icon, ist, soll] = l[k]; if (h[k] || ist < soll) continue; h[k] = 1; neu = true; if (!still) { this.frisch.add(k); this.melde(`<i>${ICON[icon] || stern(true)}</i><span><small>Neues Abzeichen</small><b>${t}</b></span>`); } } if (neu) sichern(); },
  /* ---------- Fenster ---------- */
  kopf(b, wahl) { const d = document.createElement('div'), h = this.hatA(), A = Object.keys(this.abzeichen()), T = Object.keys(TIERE).length; d.className = 'seg reiter'; for (const [k, t] of [['tiere', `Tiere <small>${this.zahl()}/${T}</small>`], ['wissen', 'Wissen'], ['abz', `Abzeichen <small>${A.filter(q => h[q]).length}/${A.length}</small>`]]) knopf(d, t, () => { Ton.spiel('tipp'); this.auf(k); }).setAttribute('aria-pressed', k === wahl); b.prepend(d); },
  auf(k) {
    this.reiter = k; if (k === 'wissen') return buch(null, true); const b = fenster('<h2></h2><p></p><div class="sammlung"></div>', [['Zuklappen', null, 'haupt']]), l = b.querySelector('.sammlung'), h = b.querySelector('h2'), p = b.querySelector('p');
    if (k === 'tiere') { const t = this.t(); h.textContent = 'Tiere der Wiese'; p.textContent = 'Jedes Tier, das du im Spiel siehst, bekommt hier eine Seite.'; for (const i in TIERE) { const da = !!t[i], q = knopf(l, `<img src="${this.bild(i)}" alt="" loading="lazy"><span>${da ? TIERE[i].t : '???'}</span>${this.frisch.has(i) ? '<em>Neu</em>' : ''}`, () => this.seite(i), da ? '' : 'leer', da ? TIERE[i].t : 'Noch nicht entdeckt'); q.dataset.t = i; } }
    else { const a = this.abzeichen(), hh = this.hatA(); h.textContent = 'Abzeichen'; p.textContent = 'Du brauchst keins davon. Aber schön sind sie.'; l.classList.add('abz'); for (const i in a) { const [t, x, icon, ist, soll] = a[i], da = !!hh[i], d = document.createElement('div'); d.className = da ? 'da' : ''; d.innerHTML = `<i>${ICON[icon] || stern(true)}</i><span><b>${t}</b><small>${x}</small>${da || soll < 2 ? '' : `<span class="balken"><s style="width:${Math.min(100, ist / soll * 100)}%"></s></span><small>${Math.min(ist, soll)} von ${soll}</small>`}</span>${this.frisch.has(i) ? '<em>Neu</em>' : ''}`; this.frisch.delete(i); l.append(d); } }
    this.kopf(b, k); return b;
  },
  seite(i) { const q = TIERE[i], da = this.t()[i]; this.frisch.delete(i); const b = fenster(da ? `<div class="tierseite"><img src="${this.bild(i)}" alt=""><h2>${q.t}</h2><small>Größe: ${q.g}</small></div><p>${q.x}</p><p class="regel"><b>Zum Staunen:</b> ${q.m}</p>` : `<div class="tierseite leer"><img src="${this.bild(i)}" alt=""><h2>Noch nicht entdeckt</h2></div><p>Tipp: ${q.wo}</p>`, [['Zurück', () => this.auf('tiere'), 'haupt'], ...(da && 'speechSynthesis' in window ? [['Vorlesen', () => { setTimeout(() => { this.seite(i); vorlesen(`${q.t}. ${q.x} ${q.m}`); }, 0); }]] : [])]); return b; }
};
{
  const e = document.createElement('div'); e.id = 'fund'; e.hidden = true; e.setAttribute('role', 'status'); document.body.append(e);
  /* Im Menü beginnt das Buch bei den Tieren, im Spiel bei den Seiten zur Mission */
  const alt = buch; buch = function (k, wissen) { if (szene === Menue && !k && !wissen) return Sammelbuch.auf('tiere'); const r = alt(k || undefined); Sammelbuch.kopf($('#fenster').firstElementChild, 'wissen'); return r; };
  const en = FELD[8].ende; FELD[8].ende = function (sieg) { if (sieg) { const r = Sammelbuch.rek(); r[this.siegArt === 'reviere' || this.siegArt === 'flug' ? this.siegArt : 'nester'] = 1; if (stand.stufe === 'meister') r.meister = 1; } const x = en.call(this, sieg); Sammelbuch.pruefe(); return x; };
  const me = menue; menue = function () { me(); Sammelbuch.pruefe(); }; const ke = Knobel.ende; Knobel.ende = function (G) { const r = ke.call(this, G); Sammelbuch.hoch('fam', this.daten().tag.l.length); Sammelbuch.pruefe(); return r; };
  /* Wer schon weit ist, bekommt seine Abzeichen beim ersten Mal ohne Meldungen */
  if (!istObj(stand.abz)) Sammelbuch.pruefe(true); setInterval(() => { try { Sammelbuch.schau(); } catch (q) { console.error(q); } }, 700);
}
