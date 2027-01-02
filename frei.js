'use strict';
/* ================= FREIES SPIEL: Zufallskarte gegen 1 bis 3 Computervölker =================
   Nutzt den Spielkern aus mission2.js. Die Computervölker leben von echtem Futter auf der Karte:
   Sammeltrupps holen es, daraus werden Eier, aus den Ameisen werden Angriffe. Sie kämpfen auch gegeneinander. */
const VOELKER = [{ t: 'Die Roten', wen: 'die Roten', f: '#cf2f1f', art: 'Angreifer' }, { t: 'Die Gelben', wen: 'die Gelben', f: '#d99a00', art: 'Sammler' }, { t: 'Die Blauen', wen: 'die Blauen', f: '#2f6fd0', art: 'Schlaue' }];
const GROESSEN = { klein: ['Klein', 1660, 1200], mittel: ['Mittel', 2220, 1600], gross: ['Groß', 2770, 2000] };
/* Größe im Freien Spiel ab Version 1.0 (karte.weit). Die alten Maße oben bleiben für alte Speicherstände und als Kern der Ameisenstadt. */
const FREIWEIT = { klein: [2700, 1950], mittel: [4000, 2900], gross: [5800, 4200] };
const LAND = { zufall: 'Zufall', weg: 'Gehweg', wiese: 'Wiese', misch: 'Beides', herbst: 'Herbst' };
const FREI = { karten: ['nachbarn', 'kampfameisen', 'saeure', 'bauten', 'duft', 'futter', 'tragen', 'zweignest', 'spinne', 'laeuse', 'boden'] };

const Frei = {
  opt() { const o = stand.frei = stand.frei || {}, vor = { gegner: 1, groesse: 'mittel', land: 'zufall', karte: 1 + Math.floor(Math.random() * 9999), siege: 0, sieg: 'alle' }; for (const k in vor) if (o[k] === undefined) o[k] = vor[k]; return o; },
  wahl() {
    const alt = stand.freiStand; if (alt) return fenster(`<h2>Freies Spiel</h2><p>Du hast ein gespeichertes Spiel: ${minuten(alt.t)} Minuten gespielt, ${alt.volk} Ameisen, noch ${alt.ki.filter(k => k.lebt).length} Gegner.</p>`, [['Weiterspielen', () => { this.laden = true; starte(8); }, 'haupt'], ['Neues Spiel', () => this.neu()], ['Zurück', null]]); this.neu();
  },
  /* Speicherstand: Trupps der Gegner kehren beim Laden in ihr Nest zurück */
  sichere() { const G = M2; if (G.nr !== 8 || szene !== G || !G.ki || G.fertig) return false; stand.freiStand = { ...Stadt.packe(G), karte: G.freiOpt, schwer: stand.stufe, nebel: Sicht.packe(G), nestHp: G.nestHp, besiegt: G.besiegt, spinnen: G.gegner.filter(f => f.art === 'spinne').map(f => [f.hx, f.hy]), ki: G.ki.map(k => { const drauss = [0, 0]; for (const f of G.gegner) if (f.ki === k && f.leute) for (const l of f.leute) if (l.k !== 'arb') drauss[l.k === 'kampf' ? 0 : 1]++; const heer = [0, 1].map(i => (k.heer ? k.heer[i] : 0) + drauss[i]), q = { ...k, heer, volk: k.lebt ? Math.max(0, this.volk(k) - heer[0] - heer[1]) : 0, hp: k.nest.hp, brut: k.brut.map(b => Math.round(b)) }; delete q.nest; delete q.zuletzt; q.zw = k.zw && k.zw.hp > 0 ? [Math.round(k.zw.x), Math.round(k.zw.y), Math.round(k.zw.hp)] : null; return q; }) }; return sichern(); },
  neu() {
    const o = this.opt(), b = fenster(`<h2>Freies Spiel</h2><p>Gewinne gegen andere Völker auf einer Zufallskarte: Erobere alle Nester, halte drei Reviere, überstehe drei Winter oder schicke junge Königinnen auf den Hochzeitsflug.</p><div id="freiopt"></div>`, [['Los gehts', () => { delete stand.freiStand; sichern(); starte(8); }, 'haupt'], ['Zurück', null]]), e = b.querySelector('#freiopt');
    const reihe = (titel, liste, wert, setze) => { const d = document.createElement('div'); d.className = 'optreihe'; d.innerHTML = `<b>${titel}</b>`; for (const [k, t] of liste) { const q = knopf(d, t, () => { setze(k); sichern(); d.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === q)); }); q.setAttribute('aria-pressed', k === wert); } e.append(d); };
    reihe('Gegner', [[1, '1 Volk'], [2, '2 Völker'], [3, '3 Völker']], o.gegner, k => { o.gegner = k; }); reihe('Sieg', [['alle', 'Vier Wege'], ['nester', 'Nur Nester']], o.sieg, k => { o.sieg = k; }); reihe('Stufe', Object.keys(STUFEN).map(k => [k, STUFEN[k].t]), stand.stufe, k => { stand.stufe = k; }); reihe('Karte', Object.entries(GROESSEN).map(([k, v]) => [k, v[0]]), o.groesse, k => { o.groesse = k; }); reihe('Landschaft', Object.entries(LAND), o.land, k => { o.land = k; });
    const d = document.createElement('div'); d.className = 'optreihe'; d.innerHTML = '<b><label for="kartenNr">Karten-Nummer</label></b><input id="kartenNr" type="number" inputmode="numeric" min="1" max="9999">'; const i = d.querySelector('input'); i.value = o.karte; i.oninput = () => { o.karte = clamp(Math.round(+i.value) || 1, 1, 9999); sichern(); }; knopf(d, 'Neue Karte würfeln', () => { o.karte = 1 + Math.floor(Math.random() * 9999); i.value = o.karte; sichern(); }); e.append(d);
    const s = document.createElement('p'); s.className = 'stern'; s.textContent = `Gleiche Nummer, gleiche Karte: So könnt ihr dieselbe Aufgabe nacheinander spielen.${o.siege ? ` Bisher gewonnen: ${o.siege}` : ''}`; e.append(s); Voelker.wahl(e, o);
  },
  /* ---------- Karte erzeugen: alle Völker bekommen gleich gute Startplätze ---------- */
  baueKarte(o) {
    const z = zufall(o.karte * 7919 + o.gegner * 101 + o.groesse.length * 13), [W, H] = o.weit ? FREIWEIT[o.groesse] : GROESSEN[o.groesse].slice(1), land = o.land === 'zufall' ? ['weg', 'wiese', 'misch', 'herbst'][Math.floor(z() * 4)] : o.land, n = o.gegner + 1, dreh = z() * TAU, nester = o.gegner ? [] : [{ x: Math.round(W / 2), y: Math.round(H / 2) }]; for (let i = 0; o.gegner && i < n; i++) { const w = dreh + i / n * TAU; nester.push({ x: Math.round(W / 2 + Math.cos(w) * W * .37), y: Math.round(H / 2 + Math.sin(w) * H * .34) }); }
    const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), hind = [], soll = Math.round(W * H / 270000) + 2, arten = ['stein', 'stein', 'stein', 'deckel', 'pfuetze']; for (let v = 0; v < 900 && hind.length < soll; v++) { const art = arten[Math.floor(z() * 5)], r = Math.round(art === 'pfuetze' ? 74 + z() * 34 : art === 'deckel' ? 68 : 44 + z() * 34), h = { art, x: Math.round(90 + z() * (W - 180)), y: Math.round(90 + z() * (H - 180)), r }; if (nester.some(q => d(q, h) < r + 215) || hind.some(q => d(q, h) < q.r + r + 85)) continue; hind.push(h); }
    const orte = [], platz = (x, y, r) => x > 70 && y > 70 && x < W - 70 && y < H - 70 && !hind.some(q => Math.hypot(q.x - x, q.y - y) < q.r + r) && !nester.some(q => Math.hypot(q.x - x, q.y - y) < 140) && !orte.some(q => Math.hypot(q.x - x, q.y - y) < 125);
    /* Startfutter: bei jedem Volk dasselbe, ähnlich weit weg */
    for (const [art, menge, ab] of [['krumen', 3, 180], ['fliege', 3, 200], ['eis', 55, 270], ['fliege', 2, 330]]) for (const q of nester) for (let v = 0; v < 700; v++) { const w = z() * TAU, r = ab + (v / 700) * 230 + z() * 30, x = q.x + Math.cos(w) * r, y = q.y + Math.sin(w) * r; if (platz(x, y, 50)) { orte.push({ art, x, y, n: menge }); break; } }
    /* Mitte: große Beute, Läuse, Spinnen */
    const liste = [['raupe', 1], ['apfel', 90], ['laeuse', 6], ['kaefer', 2], ['raupe', 1], ['apfel', 90], ['laeuse', 6], ['kaefer', 2]], frei = o.weit ? Array.from({ length: Math.min(24, 3 + n + Math.round(W * H / 1.5e6)) }, (_, i) => liste[i % 8]) : liste.slice(0, 3 + n + (o.groesse === 'gross' ? 2 : 0)), spinnen = []; for (const [art, menge] of frei) for (let v = 0; v < 300; v++) { const x = W / 2 + (z() - .5) * W * .8, y = H / 2 + (z() - .5) * H * .8; if (!platz(x, y, 62) || nester.some(q => Math.hypot(q.x - x, q.y - y) < 380)) continue; orte.push({ art, x, y, n: menge }); if (art === 'raupe') spinnen.push({ x: x + 70, y: y + 40 }); break; }
    return { W, H, land, nester, hind, orte, spinnen };
  },
  volk(k) { let n = k.volk + this.heer(k); for (const f of M2.gegner) if (f.ki === k && f.art !== 'feindnest') n += koepfe(f); return Math.round(n); },
  heer: k => k.heer ? k.heer[0] + k.heer[1] : 0, /* k.heer = [Kampfameisen, Säureschützinnen] daheim */
  wehrkraft(k) { return k.volk + this.heer(k) * 2; },
  tempo() { return { entdecker: .46, normal: .58, meister: 1 }[stand.stufe] * (M2.freiOpt && M2.freiOpt.weit && stand.stufe !== 'meister' ? .8 : 1); } /* auf weiten Karten wächst jeder in Ruhe, also etwas langsamer */
};

FELD[8] = {
  kante: 0, hind: [], raub: false, nachschub: false, tipp: 'Sammelt Futter und werdet viele. Sucht dann die anderen Nester auf der Übersichtskarte.',
  /* läuft vor allem anderen: Größe, Nest und Landschaft setzen */
  vorbereiten(F = FELD[8], k = null) { if (!k) { this.freiAlt = Frei.laden ? stand.freiStand : null; Frei.laden = false; const o = Frei.opt(); this.freiOpt = this.freiAlt ? this.freiAlt.karte : { gegner: o.gegner, groesse: o.groesse, land: o.land, karte: o.karte, volk: Voelker.gut(o.volk), weit: 1, sieg: o.sieg, relief: 1 }; this.volkArt = Voelker.gut(this.freiOpt.volk); if (this.freiAlt) stand.stufe = this.freiAlt.schwer; k = Frei.baueKarte(this.freiOpt); } this.fk = Boden.karte(vielfalt(k)); this.W = k.W; this.H = k.H; this.nest = k.nester[0]; F.hind = k.hind; F.kante = Boden.versatz(k); F.farben = k.land === 'herbst' ? FELD[7].farben : k.land === 'wiese' ? { himmel: '#a9dcef', licht: 2.5 } : {}; F.frei = k.orte.map(q => [q.x, q.y, 70]).concat(k.nester.map(q => [q.x, q.y, 105])); F.blick = [this.nest.x, this.nest.y]; },
  start(f) {
    Gelaende.baue(this, this.freiOpt.relief ? { nr: this.freiOpt.karte, bach: 'auto', frei: this.fk.orte } : null); this.wetter = { art: 'sonne', t: 0 }; this.regenT = 95 + Math.random() * 60; const s = this.freiAlt; this.sichT = 20; this.nachtAlt = undefined; if (s) { for (const [x, y] of s.spinnen) this.gegner.push(this.neuerGegner('spinne', x, y)); this.ki = s.ki.map(k => { const v = VOELKER.find(q => q.art === k.art); return { ...k, ...(v ? { t: v.t, wen: v.wen, f: v.f } : {}) }; }); /* Namen neu, falls inzwischen eine andere Sprache gewählt ist */ for (const k of this.ki) if (k.lebt) { const n = this.neuerGegner('feindnest', k.x, k.y); n.max = 1100; n.hp = n.alt = k.hp; n.ki = k; k.nest = n; this.gegner.push(n); k.zw = Array.isArray(k.zw) ? this.f.zweig(this, k, ...k.zw) : null; } else { k.nest = { hp: 0 }; k.zw = null; } this.nestHp = s.nestHp; this.futterT = 14; this.besiegt = s.besiegt; this.knoten(); const e = Stadt.entpacke(this, s, f); Sicht.neu(this, s.nebel, true); return e; }
    for (const q of this.fk.orte) { const o = f(q.art, q.x, q.y, q.n); if (q.art === 'laeuse') { o.laeuse = 9; o.geb = 15; } } for (const q of this.fk.spinnen) this.gegner.push(this.neuerGegner('spinne', q.x, q.y));
    const rasse = Voelker.rassen(this.volkArt, this.freiOpt.karte); this.ki = this.fk.nester.slice(1).map((q, i) => ({ ...VOELKER[i], rasse: rasse[i], x: q.x, y: q.y, volk: 10, zucker: 22, eiweiss: 12, brut: [], uhr: 2 + i, legT: 0, wellen: 0, angriff: { entdecker: 300, normal: 250, meister: 130 }[stand.stufe] * (this.freiOpt.weit ? 1.35 : 1) * (1 + i * .12), stufe: 1, gesehen: -99, lebt: true, absorb: 0 }));
    for (const k of this.ki) { const n = this.neuerGegner('feindnest', k.x, k.y); n.hp = n.max = n.alt = 1100; n.ki = k; k.nest = n; this.gegner.push(n); } this.nestHp = 1100; this.futterT = 14; this.besiegt = 0; this.knoten(); Sicht.neu(this); return { volk: 10, zucker: 22, eiweiss: 12, stufe: 1 };
  },
  ziele() { return this.ki.map(k => [k.lebt ? `${k.t}: ${this.t - k.gesehen < 25 || stand.stufe === 'entdecker' ? `ungefähr ${Math.max(5, Math.round(Frei.volk(k) / 5) * 5)} Ameisen` : 'nicht ausgespäht'}` : `${k.t}: besiegt`, !k.lebt]).concat(Siege.ziele(this)); }, zeit: () => 1e9,
  himmel() { const n = Stadt.datum(this.t).dunkel; if (n > .02) { g.fillStyle = `rgba(18,24,78,${(n * .4).toFixed(3)})`; g.fillRect(0, 0, vw, vh); } if (this.wetter && this.wetter.art === 'regen') Stadt.regenBild(); },
  zeilen() { return [[`Dein Nest: ${Math.ceil(this.nestHp / 11)} %`, this.nestHp > 550]]; },
  verlassen() { Frei.sichere(); },
  takt(dt) {
    Stadt.wechsel(this, Stadt.datum(this.t)); if ((this.sichT -= dt) <= 0) { this.sichT = 20; Frei.sichere(); }
    /* Auch die anderen Völker verbessern ihre Kammern: je Stufe 15 % stärker und zäher */
    const zeiten = { entdecker: [], normal: [110, 300], meister: [110, 300, 540] }[stand.stufe]; for (const k of this.ki) if (k.lebt && this.t > (zeiten[k.kraft || 0] || 1e9) + this.ki.indexOf(k) * 12) { k.kraft = (k.kraft || 0) + 1; if (k.gesehen > 0) Anzeige.meldung(`${k.t} haben ihre Kammern verbessert. Ihre Bisse sind stärker geworden.`, false, 5); }

    for (const o of this.orte) if (o.laeuse) o.n = Math.min(o.laeuse * 2.5, o.n + o.laeuse * .06 * (this.klima ? this.klima.laus : 1) * dt);
    /* Neues Futter irgendwo auf der Karte */
    if (!this.winterAlt && (this.futterT -= dt) <= 0) { this.futterT = (this.freiOpt.weit ? 20 : 26) / (1 + this.ki.length * .45); const N = this.fk.nester, R = Math.max(620, Math.min(1000, this.W * .26)), da = this.freiOpt.weit ? this.orte.filter(o => o.art !== 'tote' && !o.d.tausch && N.some(q => Math.hypot(q.x - o.x, q.y - o.y) < R)) : this.orte, ziel = N[this.futterN = ((this.futterN || 0) + !this.extraT) % N.length], kz = this.ki.find(k => k.x === ziel.x && k.y === ziel.y), knapp = !this.extraT && !(kz && !kz.lebt) && this.suessNah([ziel], R) < this.suessSoll(kz ? kz.volk : this.ameisen.length); /* Zucker zählt je Volk in dessen Nähe. Was irgendwo auf der Karte liegt, hilft niemandem. Fehlt welcher, kommt er zusätzlich, das übrige Futter folgt gleich danach. */ this.extraT = knapp; if (knapp) this.futterT = 1; if (knapp || da.length < 9 + this.ki.length * 5 || da.filter(o => o.d.need <= 4).length < 5 + this.ki.length * 3) for (let v = 0; v < 40; v++) { /* auf weiten Karten reihum bei allen Völkern, damit es gerecht bleibt */ let x = 80 + Math.random() * (this.W - 160), y = 80 + Math.random() * (this.H - 160); if (this.freiOpt.weit || knapp) { const q = ziel, w = Math.random() * TAU, r = 200 + Math.sqrt(Math.random()) * (R - 200); x = q.x + Math.cos(w) * r; y = q.y + Math.sin(w) * r; if (x < 80 || y < 80 || x > this.W - 80 || y > this.H - 80) continue; } if (this.hind.some(h => Math.hypot(h.x - x, h.y - y) < h.r + 50) || this.fk.nester.some(q => Math.hypot(q.x - x, q.y - y) < 170) || this.orte.some(o => Math.hypot(o.x - x, o.y - y) < 140) || this.gegner.some(f => f.art === 'spinne' && Math.hypot(f.hx - x, f.hy - y) < 330)) continue; const zz = this.orte.filter(o => o.d.art === 'zucker' && !o.d.tausch).length, art = knapp || zz < this.orte.length * .45 && !this.freiOpt.weit ? (Math.random() < .5 ? 'eis' : 'krumen') : Math.random() < .85 ? 'fliege' : 'kaefer'; Boden.neu(this, art, x, y, art === 'eis' ? 55 : 1 + knapp + Math.floor(Math.random() * 3), knapp); break; } }
    /* Fast ausgelöscht: Die Königin zieht aus eigener Kraft langsam neue Ameisen groß. Gilt für alle. */
    if (this.ameisen.length + this.brutZahl() < 8 && (this.notEi = (this.notEi || 0) + dt) > 6) { this.notEi = 0; this.brut.push(0); }
    for (const k of this.ki) if (k.lebt) this.f.denke.call(this, k, dt); this.f.kampf.call(this, dt);
    if (!this.gegner.some(f => f.art === 'trupp' && Math.hypot(f.x - this.nest.x, f.y - this.nest.y) < 110)) this.nestHp = Math.min(1100, this.nestHp + 4 * dt);
    if (this.seh === undefined || (this.seh -= dt) <= 0) { this.seh = .5; for (const k of this.ki) if (this.ameisen.some(a => Math.hypot(a.x - k.x, a.y - k.y) < 430)) { if (k.gesehen < 0) Anzeige.meldung(`${k.t} ausgespäht!${k.rasse ? ` Es sind ${VOLK[k.rasse].t}. ${Voelker.ki(k).x}` : ''} Oben siehst du ungefähr, wie viele es sind.`, false, 7); k.gesehen = this.t; } }
  },
  /* ---------- Das Denken der Computervölker ---------- */
  denke(k, dt) {
    const T = Frei.tempo(), alle = Frei.volk(k), mein = this.gegner.filter(f => f.ki === k), samm = mein.filter(f => f.art === 'sammler'), trupps = mein.filter(f => f.art === 'trupp');
    if (alle + k.brut.length < 8 && (k.notEi = (k.notEi || 0) + dt) > 9) { k.notEi = 0; k.brut.push(0); }
    k.zucker = Math.max(0, k.zucker - alle * S().zucker * dt); if (k.zucker <= 0) k.volk = Math.max(Math.min(k.volk, 5), k.volk - .12 * dt);
    for (let i = k.brut.length - 1; i >= 0; i--) if ((k.brut[i] += dt * T * (Voelker.ki(k).wuchs || 1) * (k.stufe > 1 ? 1.25 : 1)) > 18) { k.brut.splice(i, 1); k.volk++; }
    /* Nest verteidigen: Bewohner fangen Schaden ab */
    const n = k.nest, los = n.alt - n.hp; if (los > 0) { if (k.volk < 1 && Frei.heer(k)) { k.heer[k.heer[0] ? 0 : 1]--; k.volk += 2; } if (k.volk >= 1) { n.hp += los * .75; k.volk = Math.max(0, k.volk - los * .75 / 13); } k.notT = 6; } else n.hp = Math.min(n.max, n.hp + 4 * dt); n.alt = n.hp; if (n.hp <= 0) return; if (k.notT > 0) k.notT -= dt;
    if (k.zw && k.zw.hp > 0) { k.zucker += .22 * dt; k.eiweiss += .07 * dt; k.zw.hp = Math.min(k.zw.max, k.zw.hp + 3 * dt); }
    if ((k.uhr -= dt) > 0) return; this.f.gruendeZweig.call(this, k, alle); k.uhr = { entdecker: 2.4, normal: 1.4, meister: .9 }[stand.stufe];
    const grenze = { entdecker: 32, normal: 64, meister: 92 }[stand.stufe] * (1.12 - this.ki.length * .12) * (k.art === 'Sammler' ? 1.15 : 1) * (k.zw ? 1.12 : 1) * (stand.stufe === 'entdecker' ? clamp(1 - (this.t - 600) / 900, .3, 1) : 1); this.f.aufziehen.call(this, k, alle); if (k.eiweiss >= 2 && k.brut.length < (k.stufe > 1 ? 30 : 20) && alle + k.brut.length < grenze && k.zucker > 4) { const e = Math.min(3, Math.floor(k.eiweiss / 2)); k.eiweiss -= e * 2; for (let i = 0; i < e; i++) k.brut.push(0); }
    if (k.stufe < 2 && k.zucker > 42 && k.eiweiss > 12) { k.zucker -= 20; k.eiweiss -= 8; k.stufe = 2; }
    /* Belagert? Dann stürmen die Verteidigerinnen heraus */
    this.f.ausfall.call(this, k, mein);
    /* Bei Gefahr Angreifer heimholen */
    if (k.notT > 0 && stand.stufe !== 'entdecker') for (const f of trupps) if (f.st === 'hin' && !f.beiZiel) this.f.heim.call(this, f);
    /* Sammeln */
    /* Reif für einen Angriff? Dann erst alle zusammenrufen */
    const plan = { Angreifer: [14, .65], Sammler: [28, .6], Schlaue: [20, .65] }[k.art], reif = Math.min(plan[0] + Math.min(k.wellen, 6) * 3, Math.max(12, alle * .6)), sammelRuf = this.t > k.angriff && !k.streif && !trupps.length && !(k.notT > 0) && alle >= plan[0] && k.zucker > 12;
    const heimwache = alle < 14 ? 1 : Math.min(6, 2 + Math.floor(alle / 12)); if (!sammelRuf && samm.length < Math.min(7, 2 + Math.floor(alle / 9)) && k.volk > heimwache) {
      const z = k.zucker < alle * S().zucker * 70 + 12 ? 'zucker' : 'eiweiss'; let best = null, bw = 1e9; for (const o of this.orte) { if (o.stall || o.d.tausch || o.art === 'tote' || o.art === 'busch' || !lebt(o) || o.n < 1) continue; const m = o.d.need > 1 ? o.d.need : Math.min(6, Math.floor(k.volk - heimwache), Math.floor(o.n)); if (m < 1 || k.volk - heimwache < m) continue; const da = samm.filter(f => f.ort === o).length; if (o.d.need > 1 ? da >= o.n : da >= 2) continue; let w = Math.hypot(o.x - k.x, o.y - k.y) / (o.d.need > 1 ? o.d.wert : m); if (o.d.art !== z) w *= 3; if (this.gegner.some(f => f.art === 'spinne' && Math.hypot(f.hx - o.x, f.hy - o.y) < 250)) w *= 9; if (w < bw) { bw = w; best = [o, m]; } }
      if (best) { const f = this.f.trupp.call(this, k, 'sammler', best[1], best[0].x, best[0].y); f.ort = best[0]; }
    }
    /* Überfall auf eine Straße oder Läuseherde, je nach Charakter */
    if (!(k.notT > 0) && this.f.ueberfall.call(this, k, trupps)) return; if (Siege.denke(this, k, trupps)) return;
    /* Angreifen */
    if (this.t > k.angriff && !trupps.length && !(k.notT > 0) && k.volk >= reif) {
      const ziele = this.ki.filter(q => q !== k && q.lebt).map(q => ({ x: q.x, y: q.y, ki: q, n: Frei.volk(q) })); ziele.push({ x: this.nest.x, y: this.nest.y, spieler: true, n: this.ameisen.length }); const w = q => Math.hypot(q.x - k.x, q.y - k.y) / 12 + q.n * (k.art === 'Schlaue' ? 3.2 : 1) + (k.zuletzt === (q.spieler ? 0 : q.ki) ? 25 : 0) - (q.n < 10 ? 40 : 0) + Math.random() * 30; ziele.sort((a, b) => (a.w = a.w || w(a)) - (b.w = b.w || w(b)));
      const q = ziele[0], welle = { entdecker: [5, 2], normal: [8, 3], meister: [13, 8] }[stand.stufe], schluss = q.n < 10 && alle > 30, m = Math.max(4, Math.min(Math.floor(k.volk * plan[1]) + Frei.heer(k), schluss ? 99 : welle[0] + k.wellen * welle[1])); k.wellen++; k.zuletzt = q.spieler ? 0 : q.ki; if (q.spieler) Angriff.los(this, k, m, schluss); else { const f = this.f.trupp.call(this, k, 'trupp', m, q.x, q.y); f.zielKi = q.ki; f.spieler = false; f.schluss = schluss; } k.angriff = this.t + { entdecker: 110, normal: 125, meister: 50 }[stand.stufe] * (.7 + Math.random() * .65);
    }
  },
  /* Zweignest eines Computervolks: bringt Vorräte, lässt es weiter wachsen, und Trupps starten von dort */
  zweig(G, k, x, y, hp) { const f = G.neuerGegner('feindnest', x, y); f.max = 460; f.hp = hp; f.ki = k; f.zweig = true; G.gegner.push(f); return f; },
  gruendeZweig(k, alle) {
    if (k.zw || stand.stufe === 'entdecker' || this.t < (k.zwT || { normal: 330, meister: 230 }[stand.stufe]) || alle < 28 || k.notT > 0 || k.zucker < 44 || k.eiweiss < 14) return;
    for (let v = 0; v < 24; v++) { const w = Math.atan2(this.H / 2 - k.y, this.W / 2 - k.x) + (Math.random() - .5) * 2.2, r = 620 + Math.random() * 420, x = k.x + Math.cos(w) * r, y = k.y + Math.sin(w) * r; if (x < 150 || y < 150 || x > this.W - 150 || y > this.H - 150 || Math.hypot(x - this.nest.x, y - this.nest.y) < 760 || this.hind.some(h => Math.hypot(h.x - x, h.y - y) < h.r + 120) || this.orte.some(o => Math.hypot(o.x - x, o.y - y) < 130) || this.posten.some(p => Math.hypot(p.x - x, p.y - y) < 330) || this.gegner.some(f => f.art === 'feindnest' && Math.hypot(f.x - x, f.y - y) < 520)) continue; k.zucker -= 40; k.eiweiss -= 12; k.zw = this.f.zweig(this, k, x, y, 460); if (k.gesehen > 0 || Sicht.sieht(this, x, y)) Anzeige.meldung(`${k.t} haben ein Zweignest gegründet. Sucht es und vertreibt sie, bevor sie zu groß werden!`, true, 7); return; }
  },
  zweigTod(f) { f.flucht = true; f.ki.zw = null; f.ki.zwT = this.t + 260; const p = this.schiebeRaus([f.x + 40, f.y + 30], 46); this.orte.push({ art: 'krumen', x: p[0], y: p[1], n: 5, d: FUTTER.krumen }); Ton.spiel('sieg'); Anzeige.meldung(`Das Zweignest ist erobert! ${f.ki.t} haben jetzt weniger Vorräte.`, false, 6); },
  trupp(k, art, m, x, y) { const S0 = k.zw && k.zw.hp > 0 && Math.hypot(k.zw.x - x, k.zw.y - y) < Math.hypot(k.x - x, k.y - y) && art === 'trupp' ? k.zw : k, f = this.neuerGegner(art, S0.x, S0.y); f.ki = k; f.m = m; const [K, A] = art === 'trupp' ? this.f.nimm(k, m) : [0, 0]; Einzeln.neu(this, f, m, K, A); k.volk -= m - K - A; f.pts = this.glaette(this.weg(S0.x, S0.y, x, y)); f.s = 0; this.gegner.push(f); return f; },
  heim(f) { if (f.st === 'zurueck') return; f.st = 'zurueck'; f.beiZiel = false; let b = 0, bd = 1e9; for (let i = 0; i < f.pts.length; i++) { const d = Math.hypot(f.pts[i][0] - f.x, f.pts[i][1] - f.y); if (d < bd) { bd = d; b = i; } } f.s = b * 8; },
  /* ---------- Heer der Computervölker ---------- */
  /* Räuberinnen setzen auf Bisse, die Schlauen auf Säure, die Züchterinnen auf Masse */
  aufziehen(k, alle) {
    k.heer = k.heer || [0, 0]; if (stand.stufe === 'entdecker' || k.notEi || this.t < 60) return; if (k.zucht && (k.zucht.t -= { normal: 1.4, meister: .9 }[stand.stufe]) <= 0) { k.heer[k.zucht.i]++; k.zucht = null; }
    let da = Frei.heer(k); for (const f of this.gegner) if (f.ki === k && f.leute) da += f.leute.filter(q => q.k !== 'arb').length; const teil = { Angreifer: .34, Sammler: .2, Schlaue: .28 }[k.art] * (stand.stufe === 'meister' ? 1.25 : 1); if (!k.zucht && alle > 13 && da < alle * teil && k.zucker > 18 && k.eiweiss >= 4) { k.zucker -= 6; k.eiweiss -= 3; k.zucht = { t: 9, i: (k.zahl = (k.zahl || 0) + 1) % (k.art === 'Schlaue' ? 2 : 4) === 0 ? 1 : 0 }; }
  },
  nimm(k, m) { const h = k.heer || [0, 0], K = Math.min(h[0], m), A = Math.min(h[1], m - K); k.heer = [h[0] - K, h[1] - A]; return [K, A]; },
  heimkehr(f) { const k = f.ki; Angriff.daheim(k, f); k.heer = k.heer || [0, 0]; for (const q of f.leute || []) if (q.k === 'arb') k.volk++; else k.heer[q.k === 'kampf' ? 0 : 1]++; },
  /* Ausfall: Stehen Angreifer vor dem Nest, kommen die Verteidigerinnen heraus */
  ausfall(k, mein) {
    if (mein.some(f => f.wehr)) return; const nah = this.ameisen.filter(a => a.st === 'kampf' && Math.hypot(a.x - k.x, a.y - k.y) < 330).length, da = k.volk + Frei.heer(k); if (nah < 4 || da < 6) return;
    const m = Math.min(Math.floor(da * { entdecker: .3, normal: .7, meister: .8 }[stand.stufe]), nah + 14); if (m < 4) return; const f = this.f.trupp.call(this, k, 'trupp', m, k.x + 60, k.y + 40); f.wehr = true; f.ruhT = 0;
  },
  wehrt(f, dt) {
    const k = f.ki; let z = null, bd = 430; for (const a of this.ameisen) { if (a.st === 'nest' || a.tot) continue; const d = Math.hypot(a.x - k.x, a.y - k.y); if (d < bd) { bd = d; z = a; } } if (z) { f.ruhT = 0; return [z.x, z.y, 62]; } f.ruhT += dt; if (f.ruhT > 1.5 && Math.hypot(f.x - k.x, f.y - k.y) < 70) { this.f.heimkehr(f); f.hp = -1; f.flucht = true; } return [k.x, k.y, 70];
  },
  /* Überfall: ein kleiner, schneller Trupp stört eine Straße oder nimmt eine Läuseherde aus */
  ueberfall(k, trupps) {
    if (stand.stufe === 'entdecker' || trupps.length) return false; if (k.streif === undefined || k.streif === true) k.streifT = k.streifT || { Angreifer: 135, Sammler: 260, Schlaue: 200 }[k.art] * (stand.stufe === 'meister' ? .75 : 1); if (this.t < k.streifT || this.t > k.angriff - 25) return false;
    const m = Math.min({ Angreifer: 5, Sammler: 5, Schlaue: 5 }[k.art] + Math.floor(this.t / 130), 22, Math.floor((k.volk + Frei.heer(k)) * .5)); if (m < 4) return false;
    let best = null, bw = 1e9; for (const t of this.gruppen()) { const o = t.ort; if (!o || !lebt(o) || this.zahl(t) < 2) continue; const w = Math.hypot(o.x - k.x, o.y - k.y) - Math.hypot(o.x - this.nest.x, o.y - this.nest.y) * .8 - (o.laeuse ? 260 : 0) + Math.random() * 220; if (w < bw) { bw = w; best = o; } } if (!best || Math.hypot(best.x - this.nest.x, best.y - this.nest.y) < 190) { k.streifT = this.t + 12; return false; }
    const f = this.f.trupp.call(this, k, 'trupp', m, best.x, best.y); f.raub = best; f.spieler = true; f.zielKi = null; k.streifT = this.t + { Angreifer: 150, Sammler: 230, Schlaue: 190 }[k.art] * (stand.stufe === 'meister' ? .5 : 1) + Math.random() * 25; Ton.spiel('alarm'); Anzeige.meldung(`${k.t} überfallen eure Straße: ${best.d.t}! Schickt Kämpferinnen hin.`, true, 5); return true;
  },
  raeubern(f, dt) {
    const o = f.raub; f.dauer = (f.dauer || 0) + dt; f.zt += dt; if (f.zt > 1.2 && lebt(o) && !o.d.tausch) { f.zt = 0; const k = o.d.need > 1 ? 0 : Math.min(Math.ceil(koepfe(f) / 3), Math.floor(o.n)); if (k) { o.n -= k; f.ki[o.d.art] += k * o.d.wert; this.texte.push({ x: o.x, y: o.y - 34, t: 1.1, s: '−' + k, f: f.ki.f }); } } if (f.dauer > 20) { f.beiZiel = false; this.f.heim.call(this, f); } return [o.x, o.y, 40];
  },
  /* Bewegung eines Trupps auf seinem Weg, liefert Ziel und Tempo */
  lauf(f, v, dt) { if (f.ki) v *= (Voelker.ki(f.ki).tempo || 1) * Waerme.v(this); const L = (f.pts.length - 1) * 8, vor = f.st === 'hin' ? 1 : -1, q = f.pts[Math.min(f.pts.length - 1, Math.floor(f.s / 8))]; if (Gelaende.an) v *= Gelaende.tempo(this, f.x, f.y, q[0] - f.x, q[1] - f.y, false); if (Math.hypot(q[0] - f.x, q[1] - f.y) < 34) f.s = clamp(f.s + vor * v * dt, 0, L); const p = f.pts[clamp(Math.floor(f.s / 8) + vor * 4, 0, f.pts.length - 1)]; f.amZiel = f.st === 'hin' && f.s >= L - 8; f.daheim = f.st === 'zurueck' && f.s <= 10; return [p[0], p[1], v]; },
  /* ---------- Computervolk gegen Computervolk ---------- */
  kampf(dt) {
    const e = this.gegner.filter(f => f.ki && f.art !== 'feindnest' && f.hp > 0); for (const f of e) f.ringt = false; for (let i = 0; i < e.length; i++) for (let j = i + 1; j < e.length; j++) { const a = e[i], b = e[j]; if (a.ki === b.ki || Math.hypot(a.x - b.x, a.y - b.y) > 78) continue; const na = Math.max(.6, a.hp / 8), nb = Math.max(.6, b.hp / 8); a.hp -= nb * 1.2 * dt; b.hp -= na * 1.2 * dt; a.ringt = b.ringt = true; a.n0 = a.n0 || 1; b.n0 = b.n0 || 1; }
    for (const f of e) if (f.art === 'trupp' && f.beiZiel && f.zielKi && f.zielKi.lebt) { const z = f.zielKi; z.nest.hp -= f.hp / 8 * 1.15 * dt; f.hp -= Math.min(28, z.volk) * 1.1 * dt; f.ringt = true; }
  },
  kiTod(k) { k.lebt = false; this.besiegt++; for (const f of this.gegner) if (f.ki === k) { f.hp = -1; f.flucht = true; } this.eiweiss += 0; const p = this.schiebeRaus([k.x + 60, k.y + 40], 46); this.orte.push({ art: 'krumen', x: p[0], y: p[1], n: 4, d: FUTTER.krumen }); Ton.spiel('sieg'); Anzeige.meldung(`${k.t} sind besiegt! Ihr Futter liegt noch da.`, false, 7); },
  fertig() { return !!this.siegArt || this.ki.every(k => !k.lebt); },
  verloren() { if (this.nestHp <= 0) return 'nest'; return ''; },
  hinweis() { if (Sicht.an(this) && this.t > 25 && this.t < 110 && !this.erst.kund) { if (this.ameisen.some(a => Math.hypot(a.x - this.nest.x, a.y - this.nest.y) > 720)) this.erst.kund = 1; else return 'Die dunkle Wiese kennt ihr noch nicht. Tippe darauf und schicke eine Kundschafterin los.'; } const an = this.gegner.find(f => f.art === 'trupp' && f.spieler && f.st === 'hin' && Sicht.kennt(this, f)); if (an) return `${an.ki.t} kommen! Wähle Ameisen aus und tippe auf den Trupp. Ein Säurehügel hilft auch.`; if (this.ameisen.length >= 32 && this.ki.some(k => k.lebt && k.gesehen < 0)) return stand.stufe !== 'entdecker' && this.heer().length < 6 ? 'Kampfameisen knacken fremde Nester viel schneller als Arbeiterinnen. Ziehe welche in der Soldatenkammer auf.' : 'Tippe auf der Übersichtskarte ein fremdes Nest an und schicke eine große Gruppe hin.'; return ''; },
  ende(sieg) {
    delete stand.freiStand; Ton.gefahr = false; const o = Frei.opt(), art = Siege.ende[this.siegArt]; if (sieg) o.siege++; sichern(); Ton.spiel(sieg ? 'sieg' : 'ende'); const s = [`Zeit: ${minuten(this.t)}`, `Deine Ameisen: ${this.ameisen.length}, verloren: ${this.verloren}`, `Besiegte Völker: ${this.besiegt} von ${this.ki.length}`];
    fenster(`<h2>${sieg ? art ? art[0] : 'Die Wiese gehört dir!' : 'Dein Nest ist gefallen'}</h2><p>${sieg ? `${art ? art[1] : 'Kein anderes Volk ist mehr da.'} Karte ${o.karte} ist gewonnen!` : 'Diesmal waren die anderen stärker. Tipp: Legt früh viele Eier, zieht dann Kampfameisen auf und schützt eure Straßen. Im Kampf hilft der Alarmduft.'}</p>` + s.map(q => `<p class="stern">${q}</p>`).join(''), [[sieg ? 'Neue Karte' : 'Nochmal versuchen', () => { if (sieg) o.karte = 1 + Math.floor(Math.random() * 9999); sichern(); starte(8); }, 'haupt'], [sieg ? 'Gleiche Karte' : 'Andere Einstellungen', () => sieg ? starte(8) : Frei.wahl()], ['Zum Bau', menue]]);
  }
};
GEGNERTEXT.sammler = ['Sammeltrupp', 'Sie holen Futter für ihr Nest und lassen euch in Ruhe. Greift ihr sie an, wehren sie sich. Aber das andere Volk wächst dann langsamer.'];
const truppAlt = GEGNER.trupp, nestAlt = GEGNER.feindnest;
GEGNER.trupp = function (f, dt, kampf) {
  if (!f.ki) return truppAlt.call(this, f, dt, kampf); const F = this.f; if (f.still) Angriff.melde(this, f); if (f.halt > 0) { f.halt -= dt; if (!kampf) return [f.x, f.y, 0]; f.halt = 0; } if (f.st === 'hin' && f.zielKi && !f.zielKi.lebt) F.heim.call(this, f); if (f.st === 'hin' && f.hp < f.max * .3 && stand.stufe !== 'entdecker') F.heim.call(this, f);
  if (f.wehr) return this.f.wehrt.call(this, f, dt); if (f.ringt && !f.beiZiel) return [f.x, f.y, 0]; if (f.raub && f.beiZiel) return this.f.raeubern.call(this, f, dt); if (f.revier && f.beiZiel) return Siege.halte(this, f, dt);
  if (f.beiZiel) { if (f.spieler) { const n = koepfe(f); this.nestHp -= n * (this.ameisen.some(a => a.foe === f && a.st === 'kampf') ? .2 : .6) * (f.plan === 'raub' ? .35 : 1) * dt; f.dauer = (f.dauer || 0) + dt; if (!f.schluss && f.dauer > (f.plan === 'raub' ? 12 : { entdecker: 16, normal: 20, meister: 45 }[stand.stufe]) || (f.plan === 'raub' && f.voll)) { Angriff.heimMit(this, f); F.heim.call(this, f); return [f.x, f.y, 0]; } Angriff.packe(this, f, dt); const N = this.nest; if (Math.hypot(N.x - f.x, N.y - f.y) > 95) return [N.x, N.y, 50]; } return [f.x, f.y, 0]; }
  const r = F.lauf.call(this, f, kampf ? 14 : f.st === 'zurueck' && f.plan === 'raub' ? 46 : 56, dt); if (f.amZiel) f.beiZiel = true; if (f.daheim) { this.f.heimkehr(f); f.hp = -1; f.flucht = true; } return r;
};
GEGNER.sammler = function (f, dt, kampf) {
  if (f.ringt) return [f.x, f.y, 0]; const F = this.f, T = Frei.tempo(); if (f.st === 'hin' && !lebt(f.ort)) F.heim.call(this, f); const r = F.lauf.call(this, f, (kampf ? 16 : f.last ? 44 : 78) * (f.ki.zucker > 0 ? 1 : .6) * (.85 + T * .15), dt);
  if (f.amZiel) { f.zt += dt; if (f.zt > 1.4) { const o = f.ort, n = koepfe(f); if (o.d.need > 1) { if (o.n >= 1 && n >= o.d.need) { o.n--; f.last = { art: o.art, d: o.d, n: o.d.wert }; } } else { const k = Math.min(n * 2, Math.floor(o.n)); o.n -= k; if (k) f.last = { art: null, d: o.d, n: k * o.d.wert }; } F.heim.call(this, f); } return [f.x, f.y, 0]; }
  if (f.daheim) { if (f.last) f.ki[f.last.d.art] += f.last.n; this.f.heimkehr(f); f.hp = -1; f.flucht = true; } return r;
};
GEGNER.feindnest = function (f, dt, kampf) { return nestAlt.call(this, f, dt, kampf); };
