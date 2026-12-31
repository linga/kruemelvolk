/* Erzeugt aus knobel.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* ================= Knobelaufgaben und die Karte des Tages =================
   Kleine Aufgaben von höchstens drei Minuten auf dem Spielfeld M2 (Nummer 20): feste Karte, feste Zahl Ameisen, kein Hunger, keine Gegner, kein Bauen.
   Drei Arten: zeit = in zwei Minuten möglichst viel sammeln, heim = alles möglichst schnell heimbringen, bestell = eine Bestellung erfüllen.
   Die Uhr läuft erst, wenn die ersten Ameisen losziehen. Alle spielen mit denselben Regeln, die Schwierigkeit zählt hier nicht.
   Wie viel für Bronze, Silber und Gold nötig ist, misst tests/knobelmass.py mit einem Bot und schreibt es nach knobelmass.js. */
ICON.kopf = svg('<path d="M9 21v-3H7a2 2 0 0 1-2-2v-2l-1.500-1L5 10a7 7 0 1 1 11.500 5.500V21z" fill="#ffca5c"/><path d="M10 9a2.200 2.200 0 1 1 2.600 2.200V13M12.600 15.400v.2"/>');
const KNOBELN = [
  /* n Ameisen, o = [Futter, x, y, Stücke]. Das Nest liegt bei 650, 600. */
  { id: 'e1', art: 'zeit', t: 'Two Kinds', n: 16, o: [['krumen', 940, 540, 16], ['eis', 430, 690, 300]] },
  { id: 'e2', art: 'zeit', t: 'Near and Far', n: 24, o: [['fliege', 780, 760, 8], ['apfel', 330, 420, 260], ['kaefer', 1050, 380, 14]] },
  { id: 'e3', art: 'zeit', t: 'The Long Way', n: 30, o: [['krumen', 640, 330, 6], ['raupe', 1130, 820, 6], ['kirsche', 380, 820, 120]] },
  { id: 'e4', art: 'zeit', t: 'Busy Meadow', n: 36, o: [['fliege', 860, 470, 5], ['regenwurm', 230, 380, 6], ['krumen', 480, 860, 7], ['schnecke', 1130, 900, 4]] },
  { id: 't1', art: 'heim', t: 'Fair Shares', n: 12, o: [['krumen', 900, 480, 3], ['krumen', 400, 720, 3]] },
  { id: 't2', art: 'heim', t: 'Three Heaps', n: 20, o: [['krumen', 860, 720, 2], ['fliege', 330, 520, 4], ['grille', 720, 250, 2]] },
  { id: 't3', art: 'heim', t: 'Heavy Chunks', n: 24, o: [['raupe', 940, 640, 2], ['kaefer', 380, 440, 3], ['krumen', 600, 950, 4]] },
  { id: 't4', art: 'heim', t: 'Moving Day', n: 30, o: [['schnecke', 420, 620, 2], ['regenwurm', 1080, 420, 2], ['grille', 850, 900, 3], ['fliege', 500, 220, 4]] },
  { id: 'b1', art: 'bestell', t: 'Breakfast', n: 16, z: [56, 30], o: [['krumen', 960, 660, 10], ['fliege', 380, 440, 8]] },
  { id: 'b2', art: 'bestell', t: 'Hungry Larvae', n: 20, z: [40, 45], o: [['eis', 860, 420, 60], ['krumen', 300, 620, 6], ['grille', 780, 890, 3], ['fliege', 520, 320, 5]] },
  { id: 'b3', art: 'bestell', t: 'Visitors Are Coming', n: 26, z: [70, 48], o: [['beere', 1060, 560, 9], ['kirsche', 430, 420, 60], ['raupe', 520, 940, 2], ['kaefer', 860, 300, 3]] },
  { id: 'b4', art: 'bestell', t: 'The Big Party', n: 34, z: [110, 90], o: [['krumen', 390, 760, 8], ['apfel', 940, 780, 90], ['schnecke', 240, 330, 2], ['fliege', 830, 380, 6], ['regenwurm', 1100, 260, 2]] }
];
const KNOBELART = {
  zeit: { t: 'Planning', icon: 'los', x: a => `You have two minutes and ${a.n} ants. Bring home as much food as you can.`, tipp: 'Work it out: how much does one trip bring, and how long does it take? Big pieces give more per carrier, nearby food saves time.' },
  heim: { t: 'Dividing', icon: 'haken', x: a => `Bring everything home as fast as you can. You have ${a.n} ants.`, tipp: 'You are only done when the last piece is home. Divide your ants so that all heaps are empty at the same time.' },
  bestell: { t: 'Calculating', icon: 'liste', x: a => `The queen orders ${a.z[0]} sugar and ${a.z[1]} protein. You have ${a.n} ants. How fast can you do it?`, tipp: 'Work out first how many pieces you need. Anything more than that only costs time.' }
};
const MEDAILLE = ['', 'Bronze', 'Silver', 'Gold'];
const Knobel = {
  NR: 20, DAUER: 120, KARTEN: 42, a: null, wer: '', geschaetzt: null,
  /* ---------- Aufgaben ---------- */
  tag: () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); },
  /* Karte Nr. i entsteht immer gleich, auf jedem Gerät. Zwei Karten hintereinander sind nie von derselben Art. */
  karte(i) {
    const z = zufall(i * 977 + 31), art = ['zeit', 'heim', 'bestell'][i % 3], n = 14 + Math.floor(z() * 12) * 2, o = [], k = 3 + (z() > .5), w0 = z() * TAU, misch = l => { l = l.slice(); for (let q = l.length - 1; q > 0; q--) { const j = Math.floor(z() * (q + 1)); [l[q], l[j]] = [l[j], l[q]]; } return l; };
    const gross = ['raupe', 'schnecke', 'regenwurm', 'kaefer', 'hundertfuesser'].filter(q => FUTTER[q].need <= n / 2), suess = misch(['krumen', 'beere', 'eis', 'apfel', 'kirsche']), fleisch = misch(['fliege', 'grille', 'assel', 'ohrwurm', ...gross]);
    const wahl = [suess.find(q => art !== 'heim' || FUTTER[q].need > 1), fleisch[0], fleisch[1], art === 'heim' ? fleisch[2] : suess[1] === 'beere' ? 'krumen' : suess[1]];
    for (let q = 0; q < k; q++) { const w = w0 + q / k * TAU + (z() - .5) * .6, r = 215 + z() * 300, f = wahl[q], d = FUTTER[f]; o.push([f, Math.round(clamp(650 + Math.cos(w) * r * 1.1, 110, 1190)), Math.round(clamp(600 + Math.sin(w) * r, 110, 1090)), d.need === 1 ? (60 + Math.floor(z() * 7) * 10) * (art === 'zeit' ? 2 : 1) : art === 'heim' ? 1 + Math.ceil(n / d.need * (.4 + z() * .6)) : 2 + Math.ceil(n / d.need * (.8 + z() * .6) * (art === 'zeit' ? 1.7 : 1))]); }
    /* Keine Karte soll länger als etwa drei Minuten dauern: grob ausrechnen, wie viel Arbeit daliegt, und notfalls Stücke wegnehmen */
    if (art !== 'zeit') { const last = o.reduce((s, [f, x, y, m]) => s + m * FUTTER[f].need * (Math.hypot(x - 650, y - 600) * .033 + 1.5), 0) / n, max = art === 'heim' ? 75 : 115; if (last > max) for (const q of o) q[3] = Math.max(FUTTER[q[0]].need === 1 ? 20 : 1, Math.round(q[3] * max / last)); }
    const a = { id: 'k' + i, art, n, o, t: 'Map of the Day' }; if (art === 'bestell') { const s = [0, 0]; for (const q of o) s[FUTTER[q[0]].art === 'zucker' ? 0 : 1] += q[3] * FUTTER[q[0]].wert; a.z = s.map(q => Math.max(10, Math.round(q * (.35 + z() * .25) / 5) * 5)); } return a;
  },
  heute() { const a = this.karte((this.tag() % this.KARTEN + this.KARTEN) % this.KARTEN); a.tag = this.tag(); return a; },
  /* ---------- Wertung ---------- */
  mehr: a => a.art === 'zeit',
  medaille(a, w) { const m = KNOBELMASS[a.id]; if (!m) return 1; let n = 0; for (let i = 0; i < 3; i++) if (this.mehr(a) ? w >= m[i] : w <= m[i]) n = i + 1; return n; },
  text(a, w) { return this.mehr(a) ? `${w} food` : `${minuten(w)} minutes`; },
  besser(a, w, alt) { return alt === undefined || (this.mehr(a) ? w > alt : w < alt); },
  bild: (n, gr = 44) => `<svg class="med" width="${gr}" height="${gr}" viewBox="0 0 24 24" role="img" aria-label="${n ? MEDAILLE[n] : 'No medal yet'}"><path d="M7 2h4l2 7H9zM17 2h-4l-2 7h4z" fill="${n ? '#c8452f' : '#5a463a'}"/><circle cx="12" cy="15" r="7" fill="${['#4a3930', '#cd8544', '#cfd6dc', '#ffcf3f'][n]}" stroke="${['#6b564a', '#8a5120', '#8b969f', '#b9820a'][n]}" stroke-width="1.200"/>${n ? '<path d="M12 11l1.200 2.700 2.900.3-2.200 1.900.7 2.900-2.600-1.500-2.600 1.500.7-2.900-2.200-1.900 2.900-.3z" fill="#fff" opacity=".85"/>' : ''}</svg>`,
  schwellen(a) { const m = KNOBELMASS[a.id]; return m ? `<div class="medaillen">${[1, 2, 3].map(i => `<span>${this.bild(i, 26)}${this.mehr(a) ? 'from ' + m[i - 1] : 'up to ' + minuten(m[i - 1])}</span>`).join('')}</div>` : ''; },
  futter(a) { return `<ul class="futterliste">${a.o.map(([f, , , n]) => { const d = FUTTER[f]; return `<li><b>${d.need === 1 ? `${d.t}, ${n} portions` : `${n} × ${d.t}`}</b><span>${d.need === 1 ? 'Each ant carries 1' : `${d.need} carriers, brings ${d.wert}`}${ICON[d.art]}</span></li>`; }).join('')}</ul>`; },
  /* ---------- Spielstand ---------- */
  daten() {
    if (!istObj(stand.knobel)) stand.knobel = {}; const k = stand.knobel; if (!istObj(k.m)) k.m = {}; if (!zahlIn(k.s, 0, 999)) k.s = 0; for (const i in k.m) if (!KNOBELN.some(a => a.id === i) || !Array.isArray(k.m[i]) || !zahlIn(k.m[i][0], 0, 3) || !zahlIn(k.m[i][1], 0, 1e5)) delete k.m[i];
    if (!Array.isArray(k.namen)) k.namen = []; k.namen = k.namen.filter(q => typeof q === 'string' && q).map(q => q.slice(0, 14)).slice(0, 8); if (!istObj(k.tag) || !Array.isArray(k.tag.l) || k.tag.d !== this.tag()) k.tag = { d: this.tag(), l: [] }; k.tag.l = k.tag.l.filter(q => Array.isArray(q) && typeof q[0] === 'string' && zahlIn(q[1], 0, 1e5)); return k;
  },
  /* ---------- Fenster ---------- */
  auf() {
    const k = this.daten(), n = KNOBELN.filter(a => (k.m[a.id] || [0])[0] > 0).length, b = fenster(`<h2>Puzzles</h2><p>Short challenges for in between. Think first, then send your ants.</p><button type="button" class="tageskarte">${ICON.sonne2}<span><strong>Map of the Day</strong><small>${k.tag.l.length ? `In the lead today: <i></i>` : 'Everyone in the family plays the same challenge.'}</small></span></button><div class="knobelgruppen"></div>`, [['Back', () => this.zurueck(), 'leise']]);
    const tk = b.querySelector('.tageskarte'), i = tk.querySelector('i'); if (i) { const a = this.heute(), e = this.liste(a)[0]; i.textContent = `${e[0]} with ${this.text(a, e[1])}`; } tk.onclick = () => { Ton.start(); Ton.spiel('tipp'); this.tagesfenster(); };
    const g2 = b.querySelector('.knobelgruppen'); for (const art in KNOBELART) { const d = document.createElement('section'); d.innerHTML = `<h3>${ICON[KNOBELART[art].icon]}${KNOBELART[art].t}</h3>`; g2.append(d); for (const a of KNOBELN.filter(q => q.art === art)) knopf(d, `${this.bild((k.m[a.id] || [0])[0], 34)}<span>${a.t}<small>${k.m[a.id] ? this.text(a, k.m[a.id][1]) : a.n + ' ants'}</small></span>`, () => this.vor(a)).dataset.id = a.id; }
    b.querySelector('p').append(n ? ` You already have ${n} of ${KNOBELN.length} medals.` : ''); return b;
  },
  zurueck() { if (szene !== Menue) menue(); if (typeof Titel !== 'undefined' && this.vomTitel) Titel.auf(); },
  /* Schätzen gehört dazu: Wer mag, sagt vorher, wie viel es wird */
  vor(a, wer = '') {
    const zeit = this.mehr(a), max = zeit ? Math.min(400, Math.ceil(a.o.reduce((s, q) => s + q[3] * FUTTER[q[0]].wert, 0) / 10) * 10) : 180, b = fenster(`<h2></h2><p>${KNOBELART[a.art].x(a)}</p>${this.futter(a)}${this.schwellen(a)}<div class="schaetzen"><label for="schaetzwert">Your estimate: <b>none yet</b></label><input id="schaetzwert" type="range" min="${zeit ? 0 : 10}" max="${max}" step="5" value="${zeit ? 0 : 10}"></div><p class="regel">The clock only starts when you send the first ants.</p>`, [['Go', () => this.start(a, wer), 'haupt'], ['Back', () => a.tag ? this.tagesfenster() : this.auf()]]);
    b.querySelector('h2').textContent = wer ? `It is ${wer}’s turn` : a.t; this.geschaetzt = null; const r = b.querySelector('input'), s = b.querySelector('.schaetzen b'); r.oninput = () => { this.geschaetzt = +r.value; s.textContent = this.text(a, +r.value); }; return b;
  },
  start(a, wer = '') { this.a = a; this.wer = wer; const s = this.geschaetzt; def20(a); starte(this.NR); this.geschaetzt = s; cam.z = clamp(Math.min(vw / 1150, vh / 1000) * 1.15, cam.min, 1.1); M2.grenzen(); },
  liste(a) { return this.daten().tag.l.slice().sort((p, q) => this.mehr(a) ? q[1] - p[1] : p[1] - q[1]); },
  tagesfenster(neu = '') {
    const a = this.heute(), k = this.daten(), l = this.liste(a), b = fenster(`<h2>Map of the Day</h2><p>${new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })}. ${KNOBELART[a.art].t}: ${KNOBELART[a.art].x(a)}</p>${l.length ? '<ol class="rang"></ol>' : ''}${this.schwellen(a)}<h3>Who is playing?</h3><div class="namen"></div><form class="neuername"><input type="text" maxlength="14" placeholder="New name" aria-label="New name" autocomplete="off"><button type="submit">Play</button></form>`, [['Back', () => this.auf(), 'leise']]);
    const r = b.querySelector('.rang'); if (r) for (const [n, w] of l) { const li = document.createElement('li'), s = document.createElement('span'); s.textContent = n; li.innerHTML = this.bild(this.medaille(a, w), 30); li.append(s); li.insertAdjacentHTML('beforeend', `<b>${this.text(a, w)}</b>`); if (n === neu) li.className = 'neu'; r.append(li); }
    for (const n of k.namen) { const q = knopf(b.querySelector('.namen'), '', () => this.vor(a, n)); q.textContent = n; if (l.some(p => p[0] === n)) q.className = 'war'; }
    const f = b.querySelector('form'), i = f.querySelector('input'); i.addEventListener('keydown', e => e.stopPropagation()); f.onsubmit = e => { e.preventDefault(); Ton.start(); const n = i.value.trim().slice(0, 14); if (!n) return i.focus(); if (!k.namen.includes(n)) { k.namen.unshift(n); k.namen.length = Math.min(8, k.namen.length); sichern(); } this.vor(a, n); }; return b;
  },
  /* ---------- Ende einer Runde ---------- */
  wert(G) { return this.mehr(this.a) ? Math.floor(G.zucker + G.eiweiss + .01) : Math.ceil(G.t); },
  ende(G) {
    const a = this.a, w = this.wert(G), n = this.medaille(a, w), k = this.daten(), m = KNOBELMASS[a.id]; let rekord = false; Ton.gefahr = false; Ton.spiel(n ? 'sieg' : 'ende');
    if (a.tag) { if (a.tag !== k.tag.d) k.tag = { d: a.tag, l: [] }; const e = k.tag.l.find(q => q[0] === this.wer); if (!e) k.tag.l.push([this.wer, w]); else if (this.besser(a, w, e[1])) { e[1] = w; rekord = true; } } else { const e = k.m[a.id]; if (!e || this.besser(a, w, e[1])) { rekord = !!e; k.m[a.id] = [Math.max(n, e ? e[0] : 0), w]; } } 
    const s = this.geschaetzt, dif = s === null ? 0 : Math.abs(s - w), gut = s !== null && dif <= Math.max(3, w * .1), i = KNOBELN.findIndex(q => q.id === a.id), nx = KNOBELN[i + 1]; if (gut) k.s = Math.min(999, (k.s || 0) + 1); sichern();
    const b = fenster(`<div class="erg">${this.bild(n, 92)}<h2>${n ? MEDAILLE[n] + '!' : 'So close!'}</h2><p class="gross">${this.text(a, w)}${rekord ? '. New record!' : ''}</p></div>${n < 3 && m ? `<p>For ${MEDAILLE[n + 1]}, ${this.mehr(a) ? `you need ${m[n]} food` : `you may take no more than ${minuten(m[n])}`}.</p>` : ''}${s === null ? '' : `<p>Estimated: ${this.text(a, s)}. ${dif === 0 ? 'Exactly right!' : gut ? 'Very good estimate!' : `You were off by ${dif} ${this.mehr(a) ? 'Food' : 'seconds'}.`}</p>`}${n < 3 ? `<p class="regel">${KNOBELART[a.art].tipp}</p>` : ''}`,
      a.tag ? [['To the Leaderboard', () => { menue(); this.tagesfenster(this.wer); }, 'haupt'], ['Again', () => { menue(); this.vor(a, this.wer); }]] : [...(nx && n ? [['Next Challenge', () => { menue(); this.vor(nx); }, 'haupt']] : []), ['Again', () => { menue(); this.vor(a); }, nx && n ? '' : 'haupt'], ['All Challenges', () => { menue(); this.auf(); }]]); return b;
  }
};

/* ---------- Das Spielfeld für die Aufgaben: nutzt den Baukasten aus geschichte.js ---------- */
const KNOBELDEF = {
  t: 'Puzzles', x: '', karten: ['duft', 'tragen'].filter(k => KARTEN[k]).concat(Object.keys(KARTEN)[0]).slice(0, 2), land: 'wiese', W: 1300, H: 1200, nest: { x: 650, y: 600 }, bauen: [], zeit: 1e9, hind: [], frei: [], tipp: 'Press pause if you want to plan in peace. Then tap “All Idle” and a target.', pech: '', vorrede: [], skript: [],
  start(f) { this.gegner = []; for (const [art, x, y, n] of Knobel.a.o) f(art, x, y, n); return { volk: Knobel.a.n, zucker: .001, eiweiss: 0, stufe: 1 }; },
  ziele: G => { const a = Knobel.a, rest = Math.max(0, Knobel.DAUER - G.t), los = G.los20; if (a.art === 'zeit') return [[`Gather as much as you can (${Knobel.wert(G)})`, false], [`${minuten(Math.ceil(rest))} left`, false]]; const da = KNOBELDEF.liegt(G); return [...(a.art === 'heim' ? [[`Bring everything home (${da} left)`, !da]] : [[`${a.z[0]} sugar (${Math.floor(G.zucker)})`, G.zucker >= a.z[0]], [`${a.z[1]} protein (${Math.floor(G.eiweiss)})`, G.eiweiss >= a.z[1]]]), [los ? `Time: ${minuten(Math.floor(G.t))}` : 'The clock is waiting for you', false]]; },
  liegt: G => { let n = G.lasten.length; for (const o of G.orte) if (o.art !== 'tote') n += Math.max(0, o.n); for (const q of G.ameisen) if (q.last) n++; return n; }
};
mission(Knobel.NR, KNOBELDEF);
function def20(a) {
  /* Steine nur dort, wo sie keinem Weg im Weg liegen */
  const z = zufall(a.n * 71 + a.o[0][1]), h = KNOBELDEF.hind = []; for (let i = 0; i < 260 && h.length < 6; i++) { const x = 70 + z() * 1160, y = 70 + z() * 1060, r = 34 + z() * 26; if (Math.hypot(x - 650, y - 600) > 190 && !h.some(q => Math.hypot(q.x - x, q.y - y) < 230) && a.o.every(([, ox, oy]) => { const dx = ox - 650, dy = oy - 600, k = clamp(((x - 650) * dx + (y - 600) * dy) / (dx * dx + dy * dy), 0, 1.15); return Math.hypot(650 + dx * k - x, 600 + dy * k - y) > r + 85; })) h.push(STEIN(Math.round(x), Math.round(y), Math.round(r))); }
  KNOBELDEF.frei = a.o.map(([, x, y]) => [x, y, 62]); KNOBELDEF.t = a.t;
}
{
  const F = FELD[Knobel.NR]; Object.assign(F, {
    takt(dt) { if (!this.los20) { if (this.spuren.length) this.los20 = true; else this.t = 0; } },
    fertig() { const a = Knobel.a, leer = KNOBELDEF.liegt(this) === 0; return leer || (a.art === 'zeit' ? this.t >= Knobel.DAUER : a.art === 'bestell' && this.zucker >= a.z[0] && this.eiweiss >= a.z[1]); },
    ende() { Knobel.ende(this); }, verloren: () => '', zeilen: () => [], hinweis() { const n = this.freie(); return n ? `${n} ants are still waiting. Tap “All Idle” and then a target.` : 'You can change your plan: tap ants on the way and then a new target.'; }, nachschub: false, raub: false
  });
  const ist = G => G.nr === Knobel.NR, alt = {}; for (const k of ['beginne', 'versorge', 'spar', 'eier', 'ausbau', 'befehle', 'reicht', 'anzeige']) alt[k] = M2[k];
  const AUS = new Set(['ei', 'ei5', 'innen', 'stufe', 'bauen', 'weg', 'nest', 'treff', 'zursoldat']), nein = () => { Ton.spiel('nein'); Anzeige.meldung('All that counts here is how you divide up. There are no new ants.', true, 4); };
  Object.assign(M2, {
    beginne(...q) { this.los20 = false; return alt.beginne.apply(this, q); }, versorge(...q) { if (!ist(this)) alt.versorge.apply(this, q); }, spar() { return ist(this) ? 0 : alt.spar.call(this); },
    reicht() { return ist(this) ? 1e3 : alt.reicht.call(this); }, anzeige() { alt.anzeige.call(this); if (ist(this)) for (const k in Anzeige.felder) if (!['frei', 'zucker', 'eiweiss'].includes(k)) Anzeige.felder[k].d.style.display = 'none'; },
    eier(n) { return ist(this) ? nein() : alt.eier.call(this, n); }, ausbau() { return ist(this) ? nein() : alt.ausbau.call(this); }, befehle() { const b = alt.befehle.call(this); return ist(this) ? b.filter(q => !AUS.has(q[0])) : b; }
  });
  const inn = Innen.auf; Innen.auf = function (...q) { if (!ist(M2) || szene !== M2) return inn.apply(this, q); };
  const zu = $('#nestknopf'); zu.classList.add('nichtknobel');
  const st = starte; starte = function (i, ...q) { if (i === Knobel.NR && !Knobel.a) return Knobel.auf(); document.body.classList.toggle('knobelt', i === Knobel.NR); return st(i, ...q); };
  const mn = menue; menue = function () { document.body.classList.remove('knobelt'); mn(); knopf($('#freiKnopf'), 'Puzzles', () => { Knobel.vomTitel = false; Knobel.auf(); }, 'haupt').dataset.k = 'knobeln'; };
}
