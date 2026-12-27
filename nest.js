'use strict';
/* ================= Im Nest: Kammern verbessern =================
   Jede Kammer hat drei Stufen und wirkt auf das ganze Volk. Es wird immer nur eine Kammer auf einmal verbessert, weitere warten in this.schlange.
   je = Wirkung pro Stufe in Prozent. */
const KAMMER = {
  duft: { t: 'Duftkammer', icon: 'duft', je: 8, w: p => `Alle Ameisen laufen ${p} % schneller.`, x: 'Eure Duftspuren riechen stärker. So verläuft sich niemand.' },
  kropf: { t: 'Futterkammer', icon: 'zucker', je: 25, w: p => `Jede Ameise trägt ${p} % mehr Zuckersaft oder Honigtau.`, x: 'Ameisen haben einen zweiten Magen zum Teilen: den Kropf. Hier üben sie, ihn ganz zu füllen.' },
  brut: { t: 'Brutkammer', icon: 'brut', je: 12, w: p => `Die Brut braucht ${p} % weniger Zeit.`, x: 'Ammen tragen die Brut immer dorthin, wo es schön warm ist.' },
  kiefer: { t: 'Kieferkammer', icon: 'kiefer', je: 20, w: p => `Bisse und Säure wirken ${p} % stärker.`, x: 'Starke Muskeln im Kopf machen kräftige Bisse.' },
  panzer: { t: 'Panzerkammer', icon: 'schild', je: 15, w: p => `Deine Ameisen verlieren ${p} % weniger Leben.`, x: 'Mit genug Eiweiß wird der Panzer der jungen Ameisen dicker.' },
  gift: { t: 'Säurekammer', icon: 'spritz', je: 20, w: p => `Schützinnen und Säurehügel treffen ${p} % weiter.`, x: 'Hier füllen sie ihre Säureblase bis zum Rand.' }
};
ICON.duft = svg('<path d="M3 18c4-9 7 3 11-5 2-4 4-5 7-6"/><circle cx="6" cy="8" r="1.600" fill="#ff8fb8"/><circle cx="11" cy="6" r="1.600" fill="#ff8fb8"/><circle cx="17" cy="16" r="1.600" fill="#ff8fb8"/>');
ICON.schild = svg('<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z" fill="#8fc7e8"/><path d="M12 3v18"/>');
const KPREIS = [[20, 6, 20], [40, 12, 30], [70, 20, 40]], kpreis = (k, n) => (KAMMER[k].preis || KPREIS)[n];
Object.assign(M2, {
  /* Anteil, um den eine Kammer wirkt: 0 bis 0,75 */
  plus(k) { return (this.kammer[k] || 0) * KAMMER[k].je / 100; },
  kammerListe() { const b = BAUBAR[this.nr] || []; return Object.keys(KAMMER).filter(k => k === 'heer' || k === 'schule' ? this.nr >= 8 : k !== 'gift' || b.includes('soldat') || b.includes('turm')); },
  /* Stufe, die eine Kammer hat, wenn alles Eingereihte fertig ist */
  kammerPlan(k) { return (this.kammer[k] || 0) + (this.forsch && this.forsch.k === k ? 1 : 0) + this.schlange.filter(q => q.k === k).length; },
  kammerGrund(k) {
    const n = this.kammerPlan(k); if (n >= 3) return (this.kammer[k] || 0) >= 3 ? 'Diese Kammer ist fertig ausgebaut.' : 'Alle Stufen sind schon eingereiht.'; if (this.schlange.length >= 8) return 'Die Warteschlange ist voll.'; const ab = KAMMER[k].ab || 0; if (this.geplant() < n + 1 + ab) return this.nr >= 8 ? `Dafür brauchst du die ${ZEIT[n + ab].t}. Baue das Nest weiter aus.` : `Baue zuerst dein Nest auf Stufe ${n + 1 + ab} aus oder reihe den Ausbau ein.`;
    const [z, e] = kpreis(k, n), fz = Math.ceil(z - this.zucker), fe = Math.ceil(e - this.eiweiss); return fz > 0 || fe > 0 ? `Es fehlen noch ${[fz > 0 ? fz + ' Zucker' : '', fe > 0 ? fe + ' Eiweiß' : ''].filter(Boolean).join(' und ')}.` : '';
  },
  /* Bezahlt wird beim Einreihen, dafür kommt beim Abbrechen alles zurück */
  verbessere(k) { if (this.kammerGrund(k)) return Ton.spiel('nein'); const n = this.kammerPlan(k), [z, e] = kpreis(k, n); this.zucker -= z; this.eiweiss -= e; this.schlange.push({ k, n }); this.erst.kammer = 1; Ton.spiel('los'); this.naechsteKammer(); },
  naechsteKammer() { if (this.forsch) return; const i = this.schlange.findIndex(q => this.stufe >= q.n + 1 + (KAMMER[q.k].ab || 0) && (this.kammer[q.k] || 0) === q.n); if (i < 0) return; const [q] = this.schlange.splice(i, 1), t = kpreis(q.k, q.n)[2]; this.forsch = { k: q.k, t, von: t }; },
  /* Nimmt die letzte eingereihte Stufe dieser Kammer zurück */
  kammerZurueck(k) { for (let i = this.schlange.length - 1; i >= 0; i--) if (this.schlange[i].k === k) { const [z, e] = kpreis(k, this.schlange[i].n); this.schlange.splice(i, 1); this.zucker += z; this.eiweiss += e; Ton.spiel('tipp'); return true; } return false; },
  nestZurueck() { if (!this.nestPlan) return; this.nestPlan--; const [z, e] = this.preis(this.geplant()); this.zucker += z; this.eiweiss += e; Ton.spiel('tipp'); for (const q of this.schlange.slice().reverse()) if (q.n + 1 + (KAMMER[q.k].ab || 0) > this.geplant()) this.kammerZurueck(q.k); },
  kammerTakt(dt) { if (!this.forsch) { if (this.schlange.length) this.naechsteKammer(); return; } const f = this.forsch; if ((f.t -= dt) > 0) return; this.forsch = null; const n = this.kammer[f.k] = (this.kammer[f.k] || 0) + 1, q = KAMMER[f.k]; Ton.spiel('sieg'); Anzeige.meldung(`${q.t} Stufe ${n}: ${q.w(q.je * n)}`, false, 7); this.naechsteKammer(); }
});

const Innen = {
  wahl: 'nest', offen: false,
  auf() { if (M2.lehre >= 0 || M2.fertig || fensterOffen) return; Ton.spiel('tipp'); if (M2.modus) M2.setzeModus(null); M2.waehleNest(); this.wahl = M2.forsch ? M2.forsch.k : 'nest'; this.offen = fensterOffen = true; const e = $('#innen'); e.hidden = false; this.baue(); this.ameisen = Array.from({ length: 16 }, (_, i) => ({ s: i / 16, v: .022 + (i % 5) * .005, r: i % 2 ? 1 : -1, w: i })); e.querySelector('.zu').focus({ preventScroll: true }); this.lauf(); },
  zu() { if (!this.offen) return; this.offen = fensterOffen = false; $('#innen').hidden = true; M2.anzeige(); },
  baue() {
    const e = $('#innen'), kb = (id, icon, t) => `<button type="button" class="kammer${id === 'nest' ? ' koenigin' : ''}" data-k="${id}">${icon}<b>${t}</b><span class="punkte">${'<i></i>'.repeat(id === 'nest' ? M2.maxStufe() : 3)}</span><span class="lauf" hidden><i></i></span><em hidden></em></button>`;
    e.innerHTML = `<canvas></canvas><div class="kopf"><h2>${M2.nr >= 8 ? M2.zeitName() : 'Im Nest'}</h2><span class="vorrat"></span><button type="button" class="zu" aria-label="Zurück nach draußen">${ICON.weg}</button></div><div class="kammern">${kb('nest', '', 'Königin')}${M2.kammerListe().map(k => kb(k, ICON[KAMMER[k].icon], KAMMER[k].t)).join('')}</div><div class="detail" aria-live="polite"></div>`;
    e.querySelector('.zu').onclick = () => this.zu(); for (const b of e.querySelectorAll('.kammer')) b.onclick = () => { this.wahl = b.dataset.k; Ton.spiel('tipp'); this.zeige(); }; this.zeige();
  },
  zeige() {
    const e = $('#innen'); e.querySelector('.vorrat').innerHTML = `${Math.floor(M2.zucker)} ${ICON.zucker} ${Math.floor(M2.eiweiss)} ${ICON.eiweiss}`;
    for (const b of e.querySelectorAll('.kammer')) { const k = b.dataset.k, n = k === 'nest' ? M2.stufe : M2.kammer[k] || 0, l = k === 'nest' ? (M2.bauT > 0 ? 1 - M2.bauT / 10 : -1) : M2.forsch && M2.forsch.k === k ? 1 - M2.forsch.t / M2.forsch.von : -1; b.classList.toggle('an', k === this.wahl); b.classList.toggle('geht', k !== 'nest' && !M2.kammerGrund(k)); b.setAttribute('aria-pressed', k === this.wahl); b.setAttribute('aria-label', `${b.querySelector('b').textContent}, Stufe ${n} von ${k === 'nest' ? M2.maxStufe() : 3}`); [...b.querySelectorAll('.punkte i')].forEach((q, i) => { q.classList.toggle('voll', i < n); q.classList.toggle('plan', i >= n && i < (k === 'nest' ? M2.geplant() : M2.kammerPlan(k))); }); const em = b.querySelector('em'), platz = M2.schlange.map((q, i) => q.k === k ? i + 1 : 0).filter(Boolean); em.hidden = !platz.length; em.textContent = platz.join(', '); const la = b.querySelector('.lauf'); la.hidden = l < 0; la.firstChild.style.width = Math.max(4, l * 100) + '%'; }
    const d = e.querySelector('.detail'), pr = (z, ei) => `${z} ${ICON.zucker} ${ei} ${ICON.eiweiss}`; let t, text, knopfT, grund, fn;
    let info = '', zurueck = null;
    if (this.wahl === 'nest') { const s = M2.stufe, p = M2.geplant(), [z, ei] = M2.preis(p), fz = Math.ceil(z - M2.zucker), fe = Math.ceil(ei - M2.eiweiss); const M = M2.maxStufe(), alt = M2.nr < 8; t = alt ? `Dein Nest, Stufe ${s}` : ZEIT[s - 1].t; grund = p >= M ? '' : fz > 0 || fe > 0 ? `Es fehlen noch ${[fz > 0 ? fz + ' Zucker' : '', fe > 0 ? fe + ' Eiweiß' : ''].filter(Boolean).join(' und ')}.` : ''; info = M2.bauT > 0 ? `${M2.zeitName(s + 1)} ist in ${Math.ceil(M2.bauT)} Sekunden fertig.${M2.nestPlan ? ` ${M2.nestPlan} weitere eingereiht.` : ''}` : ''; text = p >= M ? (alt ? 'Kammern können bis Stufe 3 wachsen.' : ZEIT[s - 1].x) : !alt ? `<strong>${ZEIT[p].t}:</strong> ${ZEIT[p].x}` : `Stufe ${p + 1}: mehr Platz für Brut. Kammern können dann bis Stufe ${p + 1} wachsen.`; knopfT = p >= M ? '' : `${M2.bauT > 0 ? 'Einreihen' : alt ? 'Ausbauen' : 'Nächstes Zeitalter'}: ${pr(z, ei)}`; fn = () => { M2.ausbau(); this.zeige(); }; if (M2.nestPlan) zurueck = () => { M2.nestZurueck(); this.zeige(); }; }
    else { const k = this.wahl, q = KAMMER[k], n = M2.kammer[k] || 0, p = M2.kammerPlan(k), wart = M2.schlange.filter(a => a.k === k).length; t = q.t + (n ? `, Stufe ${n}` : ''); grund = M2.kammerGrund(k); info = M2.forsch && M2.forsch.k === k ? `Stufe ${n + 1} ist in ${Math.ceil(M2.forsch.t)} Sekunden fertig.` : wart ? `${wart === 1 ? 'Eine Stufe ist' : wart + ' Stufen sind'} eingereiht.` : ''; text = `${info ? '' : q.x + '<br>'}${n ? `<span class="jetzt">Jetzt: ${q.w(q.je * n)}</span><br>` : ''}${p < 3 ? `<strong>Stufe ${p + 1}: ${q.w(q.je * (p + 1))}</strong>` : ''}`; knopfT = p >= 3 ? '' : `${M2.forsch || M2.schlange.length ? 'Einreihen' : 'Verbessern'}: ${pr(...kpreis(k, p))}`; fn = () => { M2.verbessere(k); this.zeige(); }; if (wart) zurueck = () => { M2.kammerZurueck(k); this.zeige(); }; }
    d.innerHTML = `<h3>${t}</h3>${info ? `<p class="info">${info}</p>` : ''}<p>${text}</p>${grund ? `<p class="grund">${grund}</p>` : ''}<div class="wahl"></div>`; const w = d.querySelector('.wahl'); if (knopfT) { const b = knopf(w, knopfT, fn, 'haupt'); b.disabled = !!grund; } if (zurueck) knopf(w, 'Zurücknehmen', zurueck);
  },
  /* Querschnitt malen: Himmel, Hügel, Erde, Gänge und Kammern hinter den Knöpfen */
  male(dt) {
    const e = $('#innen'), c = e.querySelector('canvas'), B = e.clientWidth, H = e.clientHeight, d = Math.min(2, window.devicePixelRatio || 1); if (c.width !== Math.round(B * d) || c.height !== Math.round(H * d)) { c.width = Math.round(B * d); c.height = Math.round(H * d); this.grund = null; }
    const x = c.getContext('2d'), r = [...e.querySelectorAll('.kammer')].map(b => { const q = b.getBoundingClientRect(); return { k: b.dataset.k, x: q.left + q.width / 2, y: q.top + q.height / 2, b: q.width, h: q.height }; }), key = r.map(q => [q.x | 0, q.y | 0]).join();
    if (!this.grund || this.key !== key) {
      this.key = key; const o = this.grund = document.createElement('canvas'); o.width = c.width; o.height = c.height; const p = o.getContext('2d'); p.scale(d, d); let s = 7; const z = () => (s = s * 16807 % 2147483647) / 2147483647, oben = r[0].y - r[0].h / 2 - 4;
      p.fillStyle = '#8fd0ea'; p.fillRect(0, 0, B, H); p.fillStyle = '#6fa838'; p.fillRect(0, oben - 6, B, H); p.fillStyle = '#7a4d2a'; p.fillRect(0, oben + 2, B, H); const v = p.createLinearGradient(0, oben, 0, H); v.addColorStop(0, 'rgba(70,38,18,0)'); v.addColorStop(1, 'rgba(38,18,10,.75)'); p.fillStyle = v; p.fillRect(0, oben, B, H);
      for (let i = 0; i < B * H / 900; i++) { p.fillStyle = i % 3 ? 'rgba(40,20,10,.28)' : 'rgba(230,180,120,.2)'; p.beginPath(); p.arc(z() * B, oben + 6 + z() * (H - oben), .8 + z() * 2, 0, TAU); p.fill(); } for (let i = 0; i < 14; i++) { p.fillStyle = '#8d8478'; p.beginPath(); p.ellipse(z() * B, oben + 20 + z() * (H - oben), 5 + z() * 9, 4 + z() * 6, z() * 3, 0, TAU); p.fill(); }
      /* Gänge: vom Eingang zur Königin, von dort zu jeder Kammer */
      const K = r[0], gang = (a, b2) => { const my = (a.y + b2.y) / 2; return { a, b: b2, c: Math.abs(a.x - b2.x) < 8 ? { x: a.x + 16, y: my } : { x: b2.x, y: a.y + (b2.y - a.y) * .15 } }; }; this.gaenge = [gang({ x: K.x, y: oben - 14 }, K), ...r.slice(1).map(q => gang(K, q))];
      const linie = (w, f) => { p.strokeStyle = f; p.lineWidth = w; p.lineCap = 'round'; for (const g2 of this.gaenge) { p.beginPath(); p.moveTo(g2.a.x, g2.a.y); p.quadraticCurveTo(g2.c.x, g2.c.y, g2.b.x, g2.b.y); p.stroke(); } }, blase = (w, f) => { p.fillStyle = f; for (const q of r) { p.beginPath(); const n = 26; for (let i = 0; i <= n; i++) { const a = i / n * TAU, u = 1 + Math.sin(a * 3 + q.x) * .025, co = Math.cos(a), si = Math.sin(a), px = q.x + Math.sign(co) * Math.pow(Math.abs(co), .62) * (q.b / 2 - 3 + w) * u, py = q.y + Math.sign(si) * Math.pow(Math.abs(si), .62) * (q.h / 2 - 3 + w) * u; i ? p.lineTo(px, py) : p.moveTo(px, py); } p.fill(); } };
      linie(27, '#3b2011'); blase(3, '#3b2011'); linie(20, '#c99a62'); blase(-2, '#c99a62'); blase(-9, '#dcb47c');
    }
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.drawImage(this.grund, 0, 0); x.setTransform(d, 0, 0, d, 0, 0); this.uhr = (this.uhr || 0) + dt;
    for (const a of this.ameisen) { a.s += a.v * dt * 6 * a.r; if (a.s > 1 || a.s < 0) { a.r *= -1; a.s = clamp(a.s, 0, 1); if (a.r > 0 && a.s === 0) a.w = (a.w * 7 + 3) % this.gaenge.length; } const q = this.gaenge[a.w % this.gaenge.length], s = a.s, u = 1 - s, X = u * u * q.a.x + 2 * u * s * q.c.x + s * s * q.b.x, Y = u * u * q.a.y + 2 * u * s * q.c.y + s * s * q.b.y, w = Math.atan2(2 * u * (q.c.y - q.a.y) + 2 * s * (q.b.y - q.c.y), 2 * u * (q.c.x - q.a.x) + 2 * s * (q.b.x - q.c.x)) + (a.r < 0 ? Math.PI : 0); /* nicht über Schrift und Zeichen laufen */ let nah = 1; for (const c2 of r) nah = Math.min(nah, Math.max(Math.abs(X - c2.x) / 62, Math.abs(Y - c2.y) / (c2.h * .5)) - .82); if (nah <= 0) continue; x.globalAlpha = clamp(nah * 5, 0, 1); this.ameise(x, X - Math.sin(w) * 4, Y + Math.cos(w) * 4, w, .8, this.uhr * 13 + a.v * 900); x.globalAlpha = 1; }
    const K = r[0]; this.ameise(x, K.x - K.b / 2 + 62, K.y + 2, Math.sin(this.uhr * .7) * .08, 2.1, this.uhr * 2, true); x.fillStyle = '#fff6dd'; x.strokeStyle = '#a98a55'; x.lineWidth = 1; for (let i = 0; i < 3 + M2.stufe * 2; i++) { x.beginPath(); x.ellipse(K.x + K.b / 2 - 26 - (i % 3) * 13, K.y - 8 + Math.floor(i / 3) * 10, 6, 4, .3, 0, TAU); x.fill(); x.stroke(); }
  },
  ameise(x, px, py, w, k, ph, dick) { x.save(); x.translate(px, py); x.rotate(w); x.scale(k, k); x.strokeStyle = '#1d0f0a'; x.lineWidth = 1.2; x.beginPath(); for (let i = -1; i < 2; i++) for (const s of [-1, 1]) { const q = Math.sin(ph + i * 2 + s) * 2; x.moveTo(i * 2, 0); x.lineTo(i * 4 + q, s * 6); } x.moveTo(7, 1); x.lineTo(12, 4); x.moveTo(7, -1); x.lineTo(12, -4); x.stroke(); x.fillStyle = '#2b1610'; for (const [a, b, c] of [[dick ? -10 : -7, dick ? 9 : 5, dick ? 5.4 : 3.4], [0, 3.4, 2.2], [6, 3, 2.7]]) { x.beginPath(); x.ellipse(a, 0, b, c, 0, 0, TAU); x.fill(); } x.restore(); },
  lauf() { let alt = performance.now(); const t = jetzt => { if (!this.offen) return; requestAnimationFrame(t); if (jetzt - alt < 30) return; this.male(Math.min(.1, Math.max(0, jetzt - alt) / 1000)); alt = jetzt; }; this.male(0); requestAnimationFrame(t); }
};
addEventListener('keydown', e => { if (Innen.offen && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); Innen.zu(); } }, true);

KARTEN.kropf = {
  t: 'Zwei Mägen',
  x: 'Ameisen haben zwei Mägen. Der eine ist für sie selbst. Der andere heißt Kropf und ist für alle da. Hat eine Ameise Hunger, bettelt sie mit den Fühlern. Dann bekommt sie einen Tropfen aus dem Kropf ihrer Schwester.',
  regel: 'Tippe doppelt auf dein Nest und verbessere die Futterkammer. Bei 25 % mehr bringen 4 Ameisen so viel heim wie vorher 5.',
  mehr: 'Weil fast alle miteinander teilen, verbreitet sich Futter schnell im ganzen Volk. Forscher sagen dazu „sozialer Magen“. Die Kammern zum Verbessern sind eine Spielidee: Echte Ameisen werden nicht durch Forschung stärker.'
};
for (const m of MISSIONEN) if (m.karten.includes('futter') && !m.karten.includes('kropf')) m.karten.push('kropf');
FREI.karten.push('kropf');
