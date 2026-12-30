'use strict';
/* ================= MISSION 3: Der Bau wächst (Schnitt durch die Erde) =================
   Die Königin gibt Aufträge. Kammern werden als Rechteck aufgezogen, Ameisen auf drei Berufe verteilt. */
const M3 = {
  nr: 2, W: 640,
  AUFTRAG: {
    vorrat: { t: 'Vorratskammer', pro: 4, ding: 'Krümel', wo: r => r >= 1 && r <= 5, ort: 'in die helle, trockene Erde', falsch: 'Hier wird Futter feucht und schimmelt. Vorräte gehören in die helle, trockene Erde.', f: '#f2c14e' },
    brut: { t: 'Brutkammer', pro: 1, ding: 'Larven', wo: r => r >= 6 && r <= 10, ort: 'in die braune, feuchte Erde', falsch: 'Larven brauchen die braune, etwas feuchte Erde.', f: '#fff1cf' },
    abfall: { t: 'Abfallkammer', pro: 1, ding: 'Felder', wo: r => r >= 11, ort: 'ganz unten und weit weg von der Brut', falsch: 'Der Abfall soll ganz nach unten, in die dunkle Erde.', f: '#8d7a68' }
  },
  beginne() {
    for (const k of ['mx', 'k', 'suche', 'pfad', 'gang', 'kruemel', 'feld']) this[k] = M1[k]; this.zeigErde = M1.zeigErde = M1.zeigErde || Bild.erde(-900, 900 * 2 + SP * Z, 1100, 6 * Z, 11 * Z); this.zeigHalme = M1.zeigHalme = M1.zeigHalme || Bild.halme(-900, 1800 + SP * Z);
    const w = a => a[Math.floor(Math.random() * a.length)], b = w([18, 20, 24]);
    this.auf = [{ art: 'vorrat', n: w([32, 40, 48]) }, { art: 'brut', n: b }, { art: 'abfall', n: w([6, 8]) }, { art: 'vorrat', n: w([48, 60, 64]) }, { art: 'brut', n: b === 24 ? 20 : 24 }];
    for (const a of this.auf) a.felder = a.n / this.AUFTRAG[a.art].pro;
    this.t = 0; this.i = 0; this.fertig = false; this.zu = false; this.graben = new Set(); this.steine = new Set(['6,4', '11,1', '15,5', '0,5', '4,12', '12,13', '9,15', '3,1']); this.partikel = []; this.texte = []; this.brut = []; this.bau = []; this.bauP = 0; this.essen = 20; this.muell = 0; this.legT = 0; this.zuviel = 0; this.fisch = null; this.fischT = 25; this.entwurf = null; this.plan = null; this.hilfe = 0; this.warnT = 14; this.geaendert = false; this.erst = {};
    for (let r = 0; r <= 7; r++) this.graben.add(this.k(EIN, r)); this.kammern = [{ art: 'koenigin', c: 7, r: 7, w: 2, h: 2, fertig: true, felder: [] }]; for (const [c, r] of [[7, 7], [8, 7], [7, 8], [8, 8]]) { this.graben.add(this.k(c, r)); this.kammern[0].felder.push([c, r]); }
    this.volk = []; const job = ['grab', 'grab', 'grab', 'grab', 'grab', 'grab', 'pflege', 'pflege', 'futter', 'futter', 'futter', 'futter', 'futter', 'futter']; for (let i = 0; i < 20; i++) this.neu(job[i] || 'frei');
    Anzeige.baue([['volk', ICON.ameise, 'Ameisen'], ['essen', ICON.zucker, 'Krümel'], ['brut', ICON.brut, 'Brut'], ['zeit', ICON.zeit, 'Zeit']]);
    const a = $('#aktionen'); this.kacheln = {}; for (const [j, n, ic] of [['grab', 'Graben', ICON.schaufel], ['pflege', 'Pflegen', ICON.brut], ['futter', 'Futter', ICON.zucker]]) { const d = document.createElement('div'); d.className = 'beruf'; d.dataset.job = j; d.innerHTML = `<span>${ic}${n}</span>`; const m = this.haltKnopf(d, '−', () => this.teile(j, -1), n + ': eine weniger'), z = document.createElement('b'); d.append(z); this.haltKnopf(d, '+', () => this.teile(j, 1), n + ': eine mehr'); a.append(d); this.kacheln[j] = { d, z, m }; }
    const f = document.createElement('div'); f.id = 'planleiste'; f.hidden = true; f.innerHTML = '<p></p>'; knopf(f, 'Bauen', () => this.baue(), 'haupt'); knopf(f, 'Neu', () => { this.plan = null; this.leiste(); }, 'leise'); a.append(f);
    $('#ziele').hidden = true; fortschritt(0); this.karte();
  },
  /* Gedrückt halten zählt weiter */
  haltKnopf(e, t, fn, titel) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-label', titel); let u = 0, i = 0; const aus = () => { clearTimeout(u); clearInterval(i); }; b.addEventListener('pointerdown', ev => { if (ev.button) return; Ton.start(); fn(); aus(); u = setTimeout(() => { i = setInterval(() => b.isConnected ? fn() : aus(), 110); }, 380); }); for (const x of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(x, aus); b.addEventListener('click', ev => { if (ev.detail === 0) fn(); }); e.append(b); return b; },
  neu(job) { const q = this.kammern[0].felder[Math.floor(Math.random() * 4)]; this.volk.push({ job, c: q[0], r: q[1], x: this.mx(q[0]), y: this.mx(q[1]) + 8, weg: [], t: Math.random(), ph: Math.random() * 6, blick: 1, a: 0, draussen: 0, trag: 0, off: (Math.random() - .5) * 14 }); },
  zahl(j) { let n = 0; for (const a of this.volk) if (a.job === j) n++; return n; },
  teile(j, d) {
    const von = d > 0 ? 'frei' : j, nach = d > 0 ? j : 'frei', a = this.volk.find(q => q.job === von && !q.draussen) || this.volk.find(q => q.job === von); if (!a) { Ton.spiel('nein'); if (d > 0) Anzeige.meldung('Keine Ameise ist frei. Nimm bei einem anderen Beruf welche weg.', true); return; }
    a.job = nach; a.t = 0; if (!a.draussen) a.weg = []; this.geaendert = true; Ton.spiel('tipp'); this.anzeige();
  },
  passe() { if (vh < 480) { /* Handy quer: Karte links, Erde rechts daneben */ const l = 272, z = Math.min((vw - l - 12) / (SP * Z), (vh - 60 - 66) / (16 * Z)); cam.z = z; cam.min = z * .8; cam.max = z * 4; cam.x = SP * Z / 2 - (l + (vw - l) / 2 - vw / 2) / z; cam.y = (vh / 2 - 60) / z; return; } const o = vh < 480 ? 62 : vw < 560 ? 236 : 150, u = vh < 480 ? 74 : 112, z = Math.min(vw / (SP * Z + 8), (vh - o - u) / (16.2 * Z)); cam.z = z; cam.min = z * .8; cam.max = z * 3.2; cam.x = SP * Z / 2; cam.y = -10 - (o - vh / 2) / z; this.grenzen(); },
  grenzen() { cam.x = clamp(cam.x, vh < 480 ? -420 : 0, SP * Z); cam.y = clamp(cam.y, -260, RE * Z); },
  frei(c, r) { return (c === EIN && r === -1) || this.graben.has(this.k(c, r)); },
  /* ---------- Planen ---------- */
  rechteck(a, b) { const c = Math.min(a[0], b[0]), r = Math.min(a[1], b[1]); return { c, r, w: Math.abs(a[0] - b[0]) + 1, h: Math.abs(a[1] - b[1]) + 1 }; },
  pruefe(p) {
    const A = this.auf[this.i]; if (!A) return ''; const T = this.AUFTRAG[A.art]; if (p.w < 2 || p.h < 2) return 'Eine Kammer braucht mindestens 2 Reihen und 2 Felder pro Reihe.'; if (p.r < 1) return 'Lass die oberste Reihe stehen, sonst bricht die Decke ein.'; if (p.r + p.h > RE || p.c < 0 || p.c + p.w > SP) return 'Das passt nicht mehr in die Erde.';
    for (let r = p.r; r < p.r + p.h; r++) for (let c = p.c; c < p.c + p.w; c++) if (this.steine.has(this.k(c, r))) return 'Hier liegt ein Stein im Weg.';
    for (const q of this.kammern) if (p.c <= q.c + q.w && q.c <= p.c + p.w && p.r <= q.r + q.h && q.r <= p.r + p.h) return 'Zwischen zwei Kammern muss 1 Feld Erde bleiben.';
    if (!T.wo(p.r) || !T.wo(p.r + p.h - 1)) return T.falsch;
    const luft = (a, b) => Math.max(b.c - (a.c + a.w), a.c - (b.c + b.w), b.r - (a.r + a.h), a.r - (b.r + b.h)); for (const q of this.kammern) if ((A.art === 'abfall' && q.art === 'brut' || A.art === 'brut' && q.art === 'abfall') && luft(p, q) < 3) return 'Abfall macht Larven krank. Dazwischen müssen mindestens 3 Felder Erde liegen.';
    if (!this.tunnel(p)) return 'Hierhin führt kein Weg.'; return '';
  },
  /* Passt nach diesem Bau noch jeder spätere Auftrag irgendwo hin? */
  verbaut(p) {
    const A = this.auf[this.i], alt = this.i, test = { art: A.art, ...p, fertig: true, felder: [] }; this.kammern.push(test); let fehlt = '';
    for (let j = alt + 1; j < this.auf.length && !fehlt; j++) { this.i = j; const n = this.auf[j].felder; let ok = false; for (let h = 2; h <= 6 && !ok; h++) for (let w = 2; w <= 10 && !ok; w++) if (h * w >= n && h * w <= n + 2) for (let r = 1; r + h <= RE && !ok; r++) for (let c = 0; c + w <= SP && !ok; c++) ok = !this.pruefe({ c, r, w, h }); if (!ok) fehlt = this.AUFTRAG[this.auf[j].art].t; }
    this.kammern.pop(); this.i = alt; return fehlt ? `Dann bleibt kein Platz mehr für eine ${fehlt}, die ihr später braucht. Rücke zur Seite oder nimm eine andere Form.` : '';
  },
  /* Kürzester Gang vom Bau zur neuen Kammer, um Steine und fremde Kammern herum */
  tunnel(p) {
    const inn = (c, r) => c >= p.c && c < p.c + p.w && r >= p.r && r < p.r + p.h, von = new Map(), q = []; for (let r = p.r; r < p.r + p.h; r++) for (let c = p.c; c < p.c + p.w; c++) { von.set(this.k(c, r), null); q.push([c, r]); if (this.graben.has(this.k(c, r))) return []; }
    for (let i = 0; i < q.length; i++) { const [c, r] = q[i]; if (this.graben.has(this.k(c, r))) { const w = []; let n = von.get(this.k(c, r)); while (n) { if (!inn(n[0], n[1])) w.push(n); n = von.get(this.k(n[0], n[1])); } return w; } for (const [a, b] of [[c, r - 1], [c - 1, r], [c + 1, r], [c, r + 1]]) { const k = this.k(a, b); if (a < 0 || b < 1 || a >= SP || b >= RE || von.has(k) || this.steine.has(k)) continue; von.set(k, [c, r]); q.push([a, b]); } } return null;
  },
  baue() {
    const p = this.plan, A = this.auf[this.i]; if (!p || !A) return; const f = this.pruefe(p) || this.verbaut(p), T = this.AUFTRAG[A.art], n = p.w * p.h; if (f) { Ton.spiel('nein'); return Anzeige.meldung(f, true, 6); }
    if (n < A.felder) { Ton.spiel('nein'); this.hilfe = Math.max(this.hilfe, 1); this.karte(); return Anzeige.meldung(`${p.h} × ${p.w} = ${n} Felder.${T.pro > 1 ? ` ${n} × ${T.pro} = ${n * T.pro} ${T.ding}.` : ''} Das reicht nicht für ${A.n} ${T.ding}.`, true, 8); }
    const kam = { art: A.art, ...p, fertig: false, felder: [], rest: 0, soll: A.felder }; for (let r = p.r; r < p.r + p.h; r++) for (let c = p.c; c < p.c + p.w; c++) kam.felder.push([c, r]); const tun = this.tunnel(p);
    /* Kammer von der Gangseite her ausgraben */
    const start = tun.length ? tun[tun.length - 1] : kam.felder.find(q => this.graben.has(this.k(...q))) || kam.felder[0], alle = [...tun, ...kam.felder.slice().sort((a, b) => Math.abs(a[0] - start[0]) + Math.abs(a[1] - start[1]) - Math.abs(b[0] - start[0]) - Math.abs(b[1] - start[1]))].filter(q => !this.graben.has(this.k(...q)));
    kam.rest = alle.length; for (const q of alle) this.bau.push({ c: q[0], r: q[1], kam }); this.kammern.push(kam); this.zuviel += n - A.felder; this.plan = null; this.leiste(); Ton.spiel('los'); Anzeige.meldung(n === A.felder ? `${p.h} × ${p.w} = ${n}. Passt genau!` : `${p.h} × ${p.w} = ${n}. Gebraucht werden nur ${A.felder} Felder, das kostet mehr Futter.`, false, 6); this.karte(); if (!kam.rest) this.kammerFertig(kam);
  },
  kammerFertig(k) { k.fertig = true; this.i++; this.hilfe = 0; Ton.spiel('sieg'); const T = this.AUFTRAG[k.art]; Anzeige.meldung(`Die ${T.t} ist fertig!${k.art === 'brut' ? ' Jetzt lege ich Eier.' : ''}`, false, 5); this.karte(); },
  /* Kammer zuschütten: der Auftrag kommt zurück, so kann man sich nie festbauen */
  zuschuetten(k) {
    this.kammern.splice(this.kammern.indexOf(k), 1); this.brut = this.brut.filter(b => !k.felder.some(q => q[0] === b.c && q[1] === b.r)); for (const q of k.felder) if (q[0] !== EIN) this.graben.delete(this.k(...q)); if (this.fisch && this.fisch.k === k) this.fisch = null;
    for (const a of this.volk) { if (!a.draussen && a.r >= 0 && !this.graben.has(this.k(a.c, a.r))) { const q = this.kammern[0].felder[0]; a.c = q[0]; a.r = q[1]; a.x = this.mx(a.c); a.y = this.mx(a.r) + 8; } a.weg = []; } for (const a of this.volk) if (a.r === -1 && !a.draussen) a.t = 0;
    this.zuviel -= Math.max(0, k.felder.length - k.soll); this.auf.splice(this.i, 0, { art: k.art, n: k.soll * this.AUFTRAG[k.art].pro, felder: k.soll }); this.auf = this.auf.slice(); this.i = Math.max(0, this.i); this.essen = Math.min(this.essen, this.platz()); this.hilfe = 0; this.plan = null; this.leiste(); this.karte(); Ton.spiel('grab'); Anzeige.meldung('Zugeschüttet. Du kannst die Kammer jetzt woanders planen.');
  },
  kammerBlatt(k) { const T = this.AUFTRAG[k.art]; Ton.spiel('tipp'); zeigeWahl({ t: T.t, x: `${k.h} Reihen mit je ${k.w} Feldern. Zusammen sind das ${k.h * k.w} Felder.${T.pro > 1 ? ` Hier passen ${k.h * k.w * T.pro} Krümel hinein.` : ''}`, knoepfe: this.kannPlanen() || !this.auf[this.i] ? [['Zuschütten und neu planen', () => this.zuschuetten(k)]] : [], ab: 'Schließen' }); },
  tipp(px, py) { const f = this.feld(px, py), k = f && this.kammern.find(q => q.art !== 'koenigin' && q.fertig && f[0] >= q.c && f[0] < q.c + q.w && f[1] >= q.r && f[1] < q.r + q.h); if (k) this.kammerBlatt(k); },
  platz() { let n = 20; for (const k of this.kammern) if (k.art === 'vorrat' && k.fertig) n += k.felder.length * 4; return n; },
  leiste() { const p = this.plan, e = $('#planleiste'); if (!e) return; e.hidden = !p; for (const j in this.kacheln) this.kacheln[j].d.hidden = !!p; if (p) e.querySelector('p').textContent = `${p.h} ${p.h === 1 ? 'Reihe' : 'Reihen'} mit je ${p.w} Feldern`; },
  /* Auftragskarte der Königin */
  karte() {
    const A = this.auf[this.i], e = $('#lehrer'), r = e.querySelector('.reihe'); e.hidden = false; r.innerHTML = ''; let t; const baut = this.kammern.some(k => !k.fertig);
    if (!A) t = `Der Bau steht! Zieht jetzt Larven groß, bis wir ${S().volk3} Ameisen sind.`;
    else if (baut) t = `Die ${this.AUFTRAG[A.art].t} wird gegraben. ${this.i === 0 && !this.geaendert ? 'Tippe bei „Graben“ auf +, dann geht es schneller.' : 'Mehr grabende Ameisen sind schneller fertig.'}`;
    else { const T = this.AUFTRAG[A.art]; t = A.art === 'abfall' ? `Hier liegt viel Müll. Baut eine Abfallkammer mit ${A.n} Feldern, ${T.ort}!` : `Baut eine ${T.t} für ${A.n} ${T.ding}, ${T.ort}. In 1 Feld ${T.pro === 1 ? 'passt 1' : `passen ${T.pro}`}.`; if (this.hilfe === 1) t += T.pro > 1 ? ` Tipp: ${A.n} geteilt durch ${T.pro} sind ${A.felder} Felder.` : ` Tipp: Reihen mal Felder pro Reihe soll ${A.felder} ergeben.`; if (this.hilfe > 1) { const h = [3, 4, 2, 5].find(q => A.felder % q === 0 && A.felder / q <= 6) || 2; t += ` Zum Beispiel ${h} Reihen mit je ${A.felder / h} Feldern.`; } }
    e.querySelector('p').textContent = t; const s = document.createElement('small'); s.textContent = A ? `Auftrag ${this.i + 1} von ${this.auf.length}` : 'Alle Aufträge erledigt'; r.append(s); if (A && !baut && this.hilfe < 2) knopf(r, 'Hilfe', () => { this.hilfe++; this.karte(); }, 'leise');
  },
  /* ---------- Ablauf ---------- */
  schritt(dt) {
    if (this.fertig) return; this.t += dt; const st = S(), grab = this.zahl('grab'), pfl = this.zahl('pflege'), cap = this.platz(), satt = this.essen > 0;
    this.essen = Math.max(0, this.essen - this.volk.length * .004 * dt);
    if (this.bau.length && grab) { this.bauP += grab * (satt ? .1 : .04) * dt; while (this.bauP >= 1 && this.bau.length) { this.bauP -= 1; const b = this.bau.shift(); this.graben.add(this.k(b.c, b.r)); this.essen = Math.max(0, this.essen - .5); this.kruemel(this.mx(b.c), this.mx(b.r), 6); Ton.spiel('grab'); if (--b.kam.rest <= 0) this.kammerFertig(b.kam); } } else this.bauP = 0;
    /* Brut */
    const larven = this.brut.filter(b => b.st === 'larve').length, krank = this.i >= 2 && !this.kammern.some(k => k.art === 'abfall' && k.fertig) && this.muell > 12; if (this.i >= 2) this.muell = this.kammern.some(k => k.art === 'abfall' && k.fertig) ? Math.max(0, this.muell - dt * 3) : Math.min(40, this.muell + this.volk.length * .02 * dt);
    this.quote = larven ? Math.min(1, pfl * 4 / larven) : 1; const wachs = satt ? this.quote * (krank ? .5 : 1) : 0;
    if ((this.legT -= dt) <= 0) { this.legT = .8; if (this.essen >= 3) for (const k of this.kammern) if (k.art === 'brut' && k.fertig) { const f = k.felder.find(q => !this.brut.some(b => b.c === q[0] && b.r === q[1])); if (f) { this.brut.push({ c: f[0], r: f[1], st: 'ei', t: 0, ph: Math.random() * 9 }); this.essen -= .5; break; } } }
    for (const b of this.brut) { if (b.st === 'larve') { b.t += dt * wachs; if (satt) this.essen = Math.max(0, this.essen - .045 * dt * this.quote); if (b.t > 18) { b.st = 'puppe'; b.t = 0; } } else { b.t += dt; if (b.st === 'ei' && b.t > 6) { b.st = 'larve'; b.t = 0; } else if (b.st === 'puppe' && b.t > 8) { b.weg = true; this.neu('frei'); const a = this.volk[this.volk.length - 1]; Object.assign(a, { c: b.c, r: b.r, x: this.mx(b.c), y: this.mx(b.r) + 8 }); Ton.spiel('schluepf'); } } } if (this.brut.some(b => b.weg)) this.brut = this.brut.filter(b => !b.weg);
    /* Hinweise, wenn etwas klemmt */
    if ((this.warnT -= dt) <= 0) { const w = !satt ? 'Alles Futter ist weg! Schickt mehr Ameisen auf Futtersuche.' : larven > 3 && this.quote < .7 ? `${larven} Larven, aber nur ${pfl} zum Pflegen. 1 Ameise schafft 4 Larven. Wie viele braucht ihr?` : krank ? 'Der Müll macht die Larven krank. Baut schnell die Abfallkammer!' : this.essen > cap - 1 && this.i > 0 ? 'Die Vorräte sind voll. Setzt Ameisen vom Futter für andere Arbeit ein.' : this.zahl('frei') > 5 ? `${this.zahl('frei')} Ameisen sind frei. Gebt ihnen mit + einen Beruf.` : ''; if (w) { Anzeige.meldung(w, !satt || krank, 7); this.warnT = 16; } else this.warnT = 2; }
    for (const a of this.volk) this.lauf(a, dt, cap);
    /* Ameisenfischchen */
    if (!this.fisch && this.i > 0 && (this.fischT -= dt) <= 0) { const v = this.kammern.filter(k => k.art === 'vorrat' && k.fertig), k = v[Math.floor(Math.random() * v.length)]; if (k && this.essen > 8) { const q = k.felder[Math.floor(Math.random() * k.felder.length)]; this.fisch = { x: this.mx(q[0]), y: this.mx(q[1]) + 8, k, t: 0, n: 0, zx: 0 }; this.fisch.zx = this.fisch.x; Ton.spiel('alarm'); if (!this.erst.fisch) Anzeige.meldung('Ein Ameisenfischchen klaut Vorräte! Tippe es schnell an.', true, 7); } this.fischT = st.raub3; }
    if (this.fisch) { const f = this.fisch; f.t += dt; if (Math.abs(f.zx - f.x) < 4) f.zx = this.mx(f.k.c) + Math.random() * (f.k.w - 1) * Z; f.x += Math.sign(f.zx - f.x) * 60 * dt; f.blick = Math.sign(f.zx - f.x) || 1; if ((f.n += dt) > 1.6) { f.n = 0; const n = Math.min(2, Math.floor(this.essen)); this.essen -= n; if (n) this.texte.push({ x: f.x, y: f.y - 14, t: 1, s: '−' + n, f: '#b3261e' }); } if (f.t > 14) this.fisch = null; }
    Ton.gefahr = !!this.fisch;
    for (const p of this.partikel) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.t -= dt; } this.partikel = this.partikel.filter(p => p.t > 0); for (const x of this.texte) { x.t -= dt; x.y -= 24 * dt; } this.texte = this.texte.filter(x => x.t > 0);
    if (this.i >= this.auf.length && this.volk.length >= st.volk3) { this.fertig = true; this.anzeige(); $('#lehrer').hidden = true; ergebnis(2, 'Ein prächtiger Bau!', `${this.volk.length} Ameisen wohnen jetzt in deinem Bau. Jede hat ihre Arbeit, und jede Kammer hat ihren Zweck.`, [['Alle Kammern gebaut', true], [`Schneller als ${minuten(st.zeit3)} (${minuten(this.t)})`, this.t < st.zeit3], [`Genau geplant: höchstens 3 Felder zu viel (${this.zuviel})`, this.zuviel <= 3]]); }
  },
  zufallsfeld(art) { const l = this.kammern.filter(k => k.art === art && k.fertig); if (!l.length) return null; const k = l[Math.floor(Math.random() * l.length)]; return k.felder[Math.floor(Math.random() * k.felder.length)]; },
  lauf(a, dt, cap) {
    if (a.draussen) { a.draussen -= dt; a.x += a.ri * 80 * dt * (a.draussen > a.halb ? 1 : -1); a.blick = a.ri * (a.draussen > a.halb ? 1 : -1); a.ph += dt * 12; if (a.draussen <= 0) { a.draussen = 0; a.trag = a.job === 'futter' ? 2 : 0; a.c = EIN; a.r = -1; a.x = this.mx(EIN); a.t = 0; } return; }
    if (a.weg.length) { const [c, r] = a.weg[0], tx = this.mx(c) + a.off * .6, ty = r < 0 ? -9 : this.mx(r) + (r === a.r ? 9 : 4), dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy), v = 135 * dt; a.ph += dt * 15; if (Math.abs(dx) > 2) a.blick = Math.sign(dx); a.a = Math.abs(dy) > Math.abs(dx) * 1.2 ? Math.sign(dy) : 0; if (d <= v) { a.x = tx; a.y = ty; a.c = c; a.r = r; a.weg.shift(); } else { a.x += dx / d * v; a.y += dy / d * v; } return; }
    a.a = 0; if ((a.t -= dt) > 0) return;
    if (a.trag && a.r >= 0) { const n = Math.min(a.trag, Math.max(0, cap - this.essen)); this.essen += n; a.trag = 0; if (n > .5) this.texte.push({ x: a.x, y: a.y - 12, t: .8, s: '+' + Math.round(n), f: '#a34a00' }); }
    if (a.job === 'futter' && a.r === -1 && !a.trag) { a.ri = Math.random() < .5 ? -1 : 1; a.draussen = 5 + Math.random() * 2; a.halb = a.draussen / 2; return; }
    let z = null; if (a.trag) z = this.zufallsfeld('vorrat') || [7, 7]; else if (a.job === 'futter') z = [EIN, -1]; else if (a.job === 'pflege') z = this.brut.length ? (b => [b.c, b.r])(this.brut[Math.floor(Math.random() * this.brut.length)]) : [7 + Math.floor(Math.random() * 2), 8]; else if (a.job === 'grab' && this.bau.length) { const b = this.bau[0]; z = [[b.c, b.r - 1], [b.c - 1, b.r], [b.c + 1, b.r], [b.c, b.r + 1]].find(q => this.frei(q[0], q[1])); }
    if (!z) { const g2 = [...this.graben]; z = g2[Math.floor(Math.random() * g2.length)].split(',').map(Number); }
    if (z[0] === a.c && z[1] === a.r) { a.t = .4 + Math.random() * .6; if (a.job === 'grab' && this.bau.length) { a.ph += 1; const b = this.bau[0]; a.blick = Math.sign(b.c - a.c) || a.blick; } return; }
    const { von } = this.suche(a.c, a.r); if (von.has(this.k(z[0], z[1]))) a.weg = this.pfad(von, z[0], z[1]); a.t = a.job === 'grab' && this.bau.length ? .3 : .6 + Math.random() * 1.4;
  },
  anzeige() {
    const cap = this.platz(), larven = this.brut.length; Anzeige.setze('volk', `${this.volk.length} / ${S().volk3}`); Anzeige.setze('essen', `${Math.floor(this.essen)} / ${cap}`, this.essen < 5); Anzeige.setze('brut', larven); Anzeige.setze('zeit', minuten(this.t));
    for (const j in this.kacheln) { const n = String(this.zahl(j)), q = this.kacheln[j]; if (q.z.textContent !== n) q.z.textContent = n; } const frei = this.zahl('frei'); if (this.freiAlt !== frei) { this.freiAlt = frei; }
    const plus = this.kacheln.grab.d.lastChild, an = this.i === 0 && !this.geaendert && this.bau.length > 0; if (plus.classList.contains('zeig') !== an) plus.classList.toggle('zeig', an); if (this.geaendert && !this.erst.karte) { this.erst.karte = 1; this.karte(); }
    Anzeige.hinweis(frei ? `${frei} ${frei === 1 ? 'Ameise ist' : 'Ameisen sind'} frei.` : 'Alle Ameisen haben Arbeit.');
  },
  /* ---------- Eingabe ---------- */
  kannPlanen() { return !!this.auf[this.i] && !this.kammern.some(k => !k.fertig); },
  runter(px, py) {
    const [x, y] = welt(px, py); if (this.fisch && Math.hypot(this.fisch.x - x, this.fisch.y - y) < Math.max(34, 24 / cam.z)) { this.erst.fisch = 1; this.kruemel(this.fisch.x, this.fisch.y, 8); this.texte.push({ x: this.fisch.x, y: this.fisch.y - 16, t: 1.2, s: 'Erwischt!', f: '#2e6b12' }); this.fisch = null; Ton.spiel('biss'); return 'fertig'; }
    const f = this.feld(px, py); if (!f || !this.kannPlanen()) return 'schieben'; this.start = f; this.entwurf = this.rechteck(f, f); return 'zeichnen';
  },
  ziehe(px, py) { if (!this.entwurf) return; const [x, y] = welt(px, py), f = [clamp(Math.floor(x / Z), 0, SP - 1), clamp(Math.floor(y / Z), 0, RE - 1)]; const n = this.rechteck(this.start, f); if (n.w !== this.entwurf.w || n.h !== this.entwurf.h) Ton.spiel('tipp'); this.entwurf = n; },
  hoch(px, py) { const p = this.entwurf; this.entwurf = null; if (!p) return; if (p.w * p.h === 1) { if (this.kammern.some(q => q.art !== 'koenigin' && q.fertig && p.c >= q.c && p.c < q.c + q.w && p.r >= q.r && p.r < q.r + q.h)) return this.tipp(px, py); Anzeige.meldung('Halte gedrückt und ziehe ein Rechteck auf.'); return; } this.plan = p; const f = this.pruefe(p) || (p.w * p.h >= this.auf[this.i].felder ? this.verbaut(p) : ''); this.leiste(); if (f) { Ton.spiel('nein'); Anzeige.meldung(f, true, 6); } else Anzeige.meldung('Reicht das? Rechne nach und tippe auf „Bauen“.', false, 5); },
  abbruch() { this.entwurf = null; },
  /* ---------- Bild ---------- */
  flach() {
    const E = this.zeigErde, x0 = E.x0; rand(E, this.zeigHalme); himmel(x0, E.w, 0, uhr); g.drawImage(this.zeigHalme, x0, -122, E.w, 130); const [, unten] = welt(0, vh); if (unten > 1090) { g.fillStyle = '#51424a'; g.fillRect(x0, 1080, E.w, unten); } g.drawImage(E, x0, 0, E.w, E.h); g.lineCap = g.lineJoin = 'round';
    g.save(); g.beginPath(); g.rect(x0, -4, E.w, 2000); g.clip(); this.gang(45, '#3c1d10'); this.gang(36, '#c08a54'); g.restore();
    for (const s of this.steine) { const [c, r] = s.split(',').map(Number), x = this.mx(c), y = this.mx(r); g.fillStyle = 'rgba(30,14,6,.4)'; oval(g, x + 2, y + 4, 22, 18); g.fillStyle = '#8b8794'; oval(g, x, y, 21, 17, c); g.fillStyle = '#b5b1bc'; oval(g, x - 5, y - 6, 10, 5, -.3); }
  },
  male() {
    const d = Schnitt.male(this); kameraTransform(); g.lineCap = g.lineJoin = 'round'; if (!d) this.flach();
    /* Baustellen */
    g.fillStyle = 'rgba(255,236,150,.4)'; for (const b of this.bau) { g.beginPath(); g.roundRect(b.c * Z + 5, b.r * Z + 5, Z - 10, Z - 10, 9); g.fill(); }
    /* Kammern und ihr Inhalt */
    let vor = this.essen - 20; for (const k of this.kammern) {
      const f = this.AUFTRAG[k.art]; if (k.fertig && f && !d) { g.fillStyle = k.art === 'vorrat' ? 'rgba(255,214,110,.28)' : k.art === 'brut' ? 'rgba(255,240,215,.3)' : 'rgba(60,45,35,.3)'; for (const [c, r] of k.felder) { g.beginPath(); g.roundRect(c * Z + 3, r * Z + 3, Z - 6, Z - 6, 7); g.fill(); } }
      if (d) continue; if (k.art === 'vorrat' && k.fertig) for (let i = k.felder.length - 1; i >= 0; i--) { const [c, r] = k.felder[i], n = Math.min(4, Math.ceil(vor)); vor -= 4; for (let j = 0; j < n; j++) { const x = this.mx(c) + [-8, 8, -7, 9][j], y = this.mx(r) + [9, 10, -5, -4][j]; g.fillStyle = '#a86422'; oval(g, x, y + 1.5, 7, 6); g.fillStyle = '#f0bd62'; oval(g, x, y, 6.6, 5.4); g.fillStyle = '#ffe3a6'; oval(g, x - 1.6, y - 2, 2.6, 1.5); } }
      if (k.art === 'abfall' && k.fertig) for (const [c, r] of k.felder) for (let j = 0; j < 5; j++) { const s = Math.sin(c * 7 + r * 13 + j * 5), q = Math.cos(c * 3 + r * 5 + j * 9); g.fillStyle = ['#4a3a30', '#6d5b4c', '#8a8f5a'][j % 3]; oval(g, this.mx(c) + s * 12, this.mx(r) + 8 + q * 7, 5, 3.4, s); }
    }
    if (!d && this.i >= 2 && this.muell > 3) for (let j = 0; j < Math.min(30, this.muell); j++) { g.fillStyle = ['#4a3a30', '#6d5b4c', '#8a8f5a'][j % 3]; oval(g, this.mx(EIN) + Math.sin(j * 9.1) * 14, this.mx(1 + j % 6) + Math.cos(j * 5.3) * 13, 4.6, 3.2, j); }
    if (!d) for (const b of this.brut) { const x = this.mx(b.c), y = this.mx(b.r) + 5, w = Math.sin(uhr * 4 + b.ph); if (b.st === 'ei') { g.fillStyle = '#fffaf0'; oval(g, x, y + 3, 4.5, 7, .3); } else if (b.st === 'larve') { const s = .72 + b.t / 18 * .4; g.fillStyle = '#fff1cf'; for (let i = 0; i < 5; i++) oval(g, x + (-10 + i * 5) * s, y - Math.sin(i * .8) * 5 * s + w, 5.6 * s, 6.4 * s); g.fillStyle = '#2b1a17'; oval(g, x + 11 * s, y + w - 1, 1.2, 1.6); } else { g.fillStyle = '#e2bf86'; oval(g, x, y, 13, 8, .1); g.strokeStyle = 'rgba(120,80,35,.5)'; g.lineWidth = 1.2; for (const d of [-6, 0, 6]) { g.beginPath(); g.ellipse(x + d, y, 2, 7, .1, -1.4, 1.4); g.stroke(); } } }
    if (!d) g.drawImage(Bild.koenigin[Math.floor(uhr * 3) % 6], this.mx(7) - 14, this.mx(8) - 24, 62, 46);
    if (!d) for (const a of this.volk) { g.save(); g.translate(a.x, a.y); g.scale(a.blick, 1); if (a.a) g.rotate(a.a * 1.35); g.drawImage(Bild.tochter[Math.floor(a.ph) % 6], -15, -13, 30, 24); if (a.trag) { g.fillStyle = '#a86422'; oval(g, 13, -4, 6, 5.4); g.fillStyle = '#f0bd62'; oval(g, 13, -5, 5.4, 4.6); } g.restore(); }
    if (this.fisch) { const f = this.fisch, w = Math.sin(uhr * 14) * 2; if (!d) { g.save(); g.translate(f.x, f.y); g.scale(f.blick || 1, 1); g.strokeStyle = '#6f7f95'; g.lineWidth = 1.6; for (const d of [-5, 0, 5]) { g.beginPath(); g.moveTo(-14, 0); g.lineTo(-27, d + w); g.stroke(); } g.beginPath(); g.moveTo(14, -2); g.lineTo(25, -8 + w); g.moveTo(14, 0); g.lineTo(26, 3 + w); g.stroke(); g.fillStyle = '#93a6c0'; g.beginPath(); g.moveTo(17, 0); g.quadraticCurveTo(10, -9, -16, -2); g.quadraticCurveTo(-16, 5, 8, 7); g.quadraticCurveTo(17, 6, 17, 0); g.fill(); g.strokeStyle = '#dfe9f6'; g.lineWidth = 1.4; for (const x of [-9, -3, 3, 9]) { g.beginPath(); g.moveTo(x, -5); g.lineTo(x - 2, 5); g.stroke(); } g.fillStyle = '#1b1b22'; oval(g, 13, -1.5, 1.6, 1.8); g.restore(); } const q = (uhr * 1.4) % 1; g.strokeStyle = `rgba(200,30,30,${1 - q})`; g.lineWidth = 4; g.beginPath(); g.arc(f.x, f.y, 18 + q * 18, 0, TAU); g.stroke(); }
    if (!d) g.fillStyle = '#c99a62'; if (!d) for (const p of this.partikel) g.fillRect(p.x, p.y, 4, 4);
    /* Rechteck beim Planen: Kästchen zum Abzählen, Maße an den Seiten */
    const p = this.entwurf || this.plan; if (p) { const gut = !this.pruefe(p); g.fillStyle = gut ? 'rgba(255,240,150,.6)' : 'rgba(255,110,90,.5)'; g.fillRect(p.c * Z, p.r * Z, p.w * Z, p.h * Z); g.strokeStyle = gut ? '#fffdf4' : '#ffd6cf'; g.lineWidth = 2; g.beginPath(); for (let c = 0; c <= p.w; c++) { g.moveTo((p.c + c) * Z, p.r * Z); g.lineTo((p.c + c) * Z, (p.r + p.h) * Z); } for (let r = 0; r <= p.h; r++) { g.moveTo(p.c * Z, (p.r + r) * Z); g.lineTo((p.c + p.w) * Z, (p.r + r) * Z); } g.stroke(); const [mx, my] = schirm((p.c + p.w / 2) * Z, p.r * Z); g.setTransform(dpr, 0, 0, dpr, 0, 0); const t = `${p.h} × ${p.w}${stand.stufe === 'entdecker' ? ` = ${p.w * p.h}` : ''}`; g.font = '400 24px Lilita, sans-serif'; g.textAlign = 'center'; const b = g.measureText(t).width + 26, lx = clamp(mx, b / 2 + 4, vw - b / 2 - 4); g.fillStyle = gut ? '#2b1a17' : '#b3261e'; g.beginPath(); g.roundRect(lx - b / 2, my - 44, b, 36, 12); g.fill(); g.fillStyle = '#fff'; g.fillText(t, lx, my - 18); kameraTransform(); }
    g.textAlign = 'center'; g.font = '400 21px Lilita, sans-serif'; g.lineWidth = 5; g.strokeStyle = '#fffdf4'; for (const x of this.texte) { g.globalAlpha = Math.min(1, x.t * 2); g.strokeText(x.s, x.x, x.y); g.fillStyle = x.f; g.fillText(x.s, x.x, x.y); } g.globalAlpha = 1;
    /* Zeigehand: Rechteck aufziehen */
    if (this.i === 0 && !p && this.kannPlanen()) { const q = Math.min(1, (uhr * .55 % 1) * 1.4), [a, b] = schirm((1 + q * 3.5) * Z, (3.2 + q * 1.6) * Z), [c, d] = schirm(1 * Z, 3.2 * Z); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.strokeStyle = '#fffdf4'; g.lineWidth = 3; g.setLineDash([8, 6]); g.strokeRect(c, d, a - c, b - d); g.setLineDash([]); hand(a, b); }
  }
};
