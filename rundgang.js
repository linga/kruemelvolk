'use strict';
/* ================= Rundgang: Einführung in der Ameisenstadt =================
   Zeigt zum Mitmachen, was über die Einführung in Mission 2 hinausgeht: umsehen, Rahmen, Jagd, Duft, Zeitalter, Bauen, Kampfmodus, Heilen, Trupps.
   t = Text, an = Vorbereitung, ok = geschafft?, css = Knopf hervorheben, weiter = braucht einen Knopf. */
/* Übung „eine Ameise, dann alle im Umkreis“, für beide Einführungen. Ein paar Arbeiterinnen stellen sich auf und bleiben stehen. */
const Tippuebung = {
  schar: [], seit: 0,
  auf(G, x, y) {
    G.abwaehlen(); while (G.ameisen.filter(a => a.k === 'arb' && (a.st === 'nest' || a.st === 'kampf' || a.st === 'wache')).length < 7) G.neueAmeise(); const l = this.schar = G.ameisen.filter(a => a.k === 'arb' && (a.st === 'nest' || a.st === 'kampf' || a.st === 'wache')).slice(0, 7), p = G.schiebeRaus([x, y], 60); G.leise = true; G.ordne(l, { x: p[0], y: p[1] }); G.leise = false; G.marken = []; this.seit = performance.now();
    l.forEach((a, i) => { const w = i * 1.05, r = i ? 52 : 0; a.x = a.zx = p[0] + Math.cos(w) * r; a.y = a.zy = p[1] + Math.sin(w) * r; a.a = w + 2; a.h3 = undefined; }); this.halt(); G.abwaehlen(); G.erst.eine = 1; cam.z = clamp(cam.z, 1.05, 1.5); this.ort = p; this.blick(G); Anzeige.bis = 0; Anzeige.zeige('', false); $('#spiel').classList.add('uebung');
  },
  /* Freier Platz nah am Nest: nichts daneben, worauf man aus Versehen tippt */
  platz(G) { let b = null, bw = -1e9; for (const R of [215, 270, 330]) for (let w = 0; w < TAU; w += .35) { const p = [G.nest.x + Math.cos(w) * R, G.nest.y + Math.sin(w) * R]; if (p[0] < 200 || p[1] < 200 || p[0] > G.W - 200 || p[1] > G.H - 200) continue; let d = 260; for (const o of [...G.orte, ...G.posten, ...G.gegner]) d = Math.min(d, Math.hypot(o.x - p[0], o.y - p[1])); for (const h of G.hind) d = Math.min(d, Math.hypot(h.x - p[0], h.y - p[1]) - h.r); const v = Math.min(d, 170) - R * .1; if (v > bw) { bw = v; b = p; } } return b || [G.nest.x + 230, G.nest.y]; },
  /* Die Ameisen stehen in der Mitte zwischen der Karte der Königin und den Knöpfen */
  blick(G) {
    const [x, y] = this.ort, e = $('#lehrer').getBoundingClientRect(), a = $('#aktionen').getBoundingClientRect(), neben = vh < 480 || (e.right < vw * .62 && vw < 1000), zx = neben ? (e.right + vw) / 2 : vw / 2, unten = (a.height ? a.top : vh - 90) - (neben ? 10 : 84), oben = neben ? 60 : vw < 1000 ? e.bottom + 10 : 200, zy = clamp((oben + unten) / 2, 90, vh - 100);
    cam.x = x; cam.y = y; for (let i = 0; i < 3; i++) { G.grenzen(); const q = schirm(x, y, 0), u = welt(q[0], q[1]), v = welt(q[0] - zx + q[0], q[1] - zy + q[1]); cam.x += (v[0] - u[0]); cam.y += (v[1] - u[1]); } G.grenzen();
  },
  halt() { for (const a of this.schar) if (!a.tot && a.zx !== undefined) { a.st = 'wache'; a.t = 9; } },
  ende(G) { $('#spiel').classList.remove('uebung'); const l = this.schar.filter(a => !a.tot && G.ameisen.includes(a)); this.schar = []; if (l.length) G.heimRufen(l); /* gleich am Nest, dort geht es weiter */ l.forEach((a, i) => { const w = i * .9; a.st = 'nest'; a.tr = a.neu = null; a.b = G.nest; a.x = a.zx = G.nest.x + Math.cos(w) * 58; a.y = a.zy = G.nest.y + Math.sin(w) * 50; a.h3 = undefined; }); G.abwaehlen(); },
  schritte(G) {
    return [
      { t: 'Tippe auf eine Ameise. Dann ist nur diese eine gewählt, und ein gelber Pfeil hüpft über ihr.', an: () => this.auf(G, ...this.platz(G)), finger: 1, sorge: () => this.halt(), ok: () => G.sel.size === 1 || G.doppelT > this.seit },
      { t: 'Jetzt tippe zweimal schnell. Dann sind alle gleichen Ameisen im Umkreis gewählt. Bei dreimal sind es alle im Bild.', finger: 2, an: () => requestAnimationFrame(() => this.schar.length && this.blick(G)), sorge: () => this.halt(), ok: () => G.doppelT > this.seit && G.sel.size > 1 }
    ];
  },
  male(G) { const s = Rundgang.i >= 0 ? Rundgang.plan[Rundgang.i] : G.lehre >= 0 && G.lp && G.lp[G.lehre], a = this.schar[0]; if (s && s.finger && a && !a.tot) Grabhilfe.tippen(a.x, a.y, s.finger); }
};
{ const alt = M2.zusatz; M2.zusatz = function () { alt.call(this); Tippuebung.male(this); }; }
const Rundgang = {
  i: -1, plan: null,
  start() {
    const G = M2, mausOder = (m, f) => zeiger === 'mouse' || !matchMedia('(pointer:coarse)').matches ? m : f, nah = (r, w = .6) => { for (let v = 0; v < 40; v++) { const p = G.schiebeRaus([G.nest.x + Math.cos(w + v * .7) * r, G.nest.y + Math.sin(w + v * .7) * r * .8], 40); if (!G.orte.some(o => Math.hypot(o.x - p[0], o.y - p[1]) < 90) && !G.posten.some(o => Math.hypot(o.x - p[0], o.y - p[1]) < 110)) return p; } return [G.nest.x + r, G.nest.y]; }, tier = art => { const p = nah(330), f = G.neuerGegner(art, p[0], p[1]); if (JAGD[art]) { f.hp = f.max = JAGD[art].hp; f.st = 'frei'; f.alter = 5; } else { f.hp = f.max = 22; f.traege = true; } f.zt = 0; f.hx = f.zx = p[0]; f.hy = f.zy = p[1]; G.gegner.push(f); this.tier = f; this.schau(f.x, f.y); }, weg = () => !G.gegner.includes(this.tier);
    G.erst.spur = 1; G.jagdT = 1e9; this.gefahr = G.gefahrT; G.gefahrT = 1e9; this.alt = { ...Stadt.opt() }; while (G.ameisen.length < 14) G.neueAmeise(); G.zucker = Math.max(G.zucker, 90); G.eiweiss = Math.max(G.eiweiss, 30);
    this.plan = [
      { t: mausOder('Willkommen in deiner Ameisenstadt! Schau dich um: Fahre mit der Maus an den Rand des Spielfelds. Dann zeigt ein Pfeil, wohin die Karte läuft.', 'Willkommen in deiner Ameisenstadt! Schau dich um: Ziehe mit einem Finger über die Karte. Mit zwei Fingern kommst du näher heran.'), an: () => { this.c = [cam.x, cam.y, cam.z]; }, ok: () => Math.hypot(cam.x - this.c[0], cam.y - this.c[1]) > 260 || Math.abs(cam.z / this.c[2] - 1) > .35 },
      ...Tippuebung.schritte(G),
      { t: mausOder('Sehr gut! So wählst du verschiedene Ameisen am Nest aus: Halte die linke Maustaste und ziehe einen Rahmen um sie.', 'Sehr gut! So wählst du verschiedene Ameisen am Nest aus: Halte den Finger kurz still. Ziehe dann einen Rahmen um sie.'), an: () => { Tippuebung.ende(G); this.schau(G.nest.x, G.nest.y); }, ok: () => G.sel.size >= 3 },
      { t: 'Da krabbelt eine Käferlarve. Tippe auf sie! Deine Ameisen jagen sie und tragen die Beute gleich heim. Das gibt Eiweiß.', an: () => tier('larve'), ok: () => weg(), sorge: () => { if (weg()) return; const n = G.ameisen.filter(a => a.foe === this.tier || (G.spurVon(a) || {}).foe === this.tier).length; if (n && n < 4) { const l = G.ameisen.filter(a => a.st === 'nest').slice(0, 4 - n); if (l.length) G.los(l, { foe: this.tier }); } } },
      { t: 'Siehst du die Straßen? Jede Ameise legt Duft ab. Laufen viele, wird die Straße kräftig. Läuft niemand mehr, verfliegt sie.', weiter: true, an: () => { G.abwaehlen(); this.schau(G.nest.x, G.nest.y); } },
      { t: 'Dein Volk kann in ein neues Zeitalter kommen. Tippe doppelt auf dein Nest. Drinnen drückst du „Nächstes Zeitalter“.', an: () => { G.zucker = Math.max(G.zucker, 60); G.eiweiss = Math.max(G.eiweiss, 20); }, css: () => Innen.offen ? '#innen .detail .haupt' : null, ok: () => G.geplant() > 1 && !Innen.offen, innen: true },
      { t: 'Gleich beginnt die Hügelzeit. Mit jedem Zeitalter sieht dein Nest anders aus, und du kannst Neues bauen.', an: () => { G.bauT = Math.min(G.bauT || 4, 4); }, ok: () => G.stufe >= 2 },
      { t: () => G.modus === 'bauen' ? `Tippe auf einen freien Platz neben dem Nest. ${mausOder('Hältst du dabei Umschalt', 'Drückst du vorher „Mehrere“')}, kannst du gleich noch mehr davon setzen.` : 'Baue eine Soldatenkammer: Tippe auf „Bauen“ und dann auf „Soldaten“. Wer baut, sucht das Spiel selbst aus.', an: () => { G.abwaehlen(); G.zucker = Math.max(G.zucker, 90); G.eiweiss = Math.max(G.eiweiss, 40); }, css: () => G.modus ? null : G.bauListe ? '[data-b=bau_soldat]' : '[data-b=bauen]', ok: () => G.zahlBau('soldat') > 0 },
      { t: 'Prima. Die Soldatenkammer ist schon fertig, und hier sind deine ersten sechs Kämpferinnen. Der Balken zeigt ihr Leben. Tippe unten auf „Kampf“!', an: () => { G.setzeModus(null); for (const p of G.posten) if (p.art === 'soldat') p.bau = .999; for (let i = 0; i < 6; i++) G.neueAmeise(i % 3 ? 'kampf' : 'saeure'); G.abwaehlen(); this.schau(G.nest.x, G.nest.y); }, css: '[data-b=kampfmodus]', ok: () => !!G.kampfModus },
      { t: 'Jetzt hören alle auf dich. Ein Käfer kommt! Tippe auf ihn. Oder drücke „Angriff“, dann suchen sie den Feind selbst.', an: () => tier('kaefer'), css: '[data-b=k_angriff]', ok: () => weg(), sorge: () => { if (!weg() && !G.kampfModus && G.heer().length) this.hilf = '[data-b=kampfmodus]'; else this.hilf = null; for (const a of G.heer()) a.l = Math.max(a.l, 30); } },
      { t: 'Geschafft! Einige sind verletzt. Beim Nest, bei jedem Zweignest und bei der Heilkammer werden sie gesund. Drücke „Heilen“.', an: () => { for (const a of G.heer()) { a.l = Math.min(a.l, 45); if (a.st === 'nest') { a.st = 'wache'; a.x += 0; } } if (!G.kampfModus) G.kampfAn(); const p = nah(260, 2); for (const a of G.heer()) { a.foe = null; a.befehl = false; } G.kampfBefehl({ x: p[0], y: p[1] }); }, css: '[data-b=k_heil]', ok: () => this.geheilt || !G.heer().length || G.heer().every(a => a.l > 90) },
      { t: () => G.sel.size && !G.kampfModus ? `Drücke jetzt „Trupp“${mausOder(' oder Strg + 1', '')}. Links erscheint ein Schild. Damit holst du genau diese Ameisen zurück.` : 'Letzte Übung: Bilde einen Trupp. Drücke „Fertig“ und wähle mit einem Rahmen ein paar Ameisen aus.', an: () => { this.schau(G.nest.x, G.nest.y); }, css: () => G.kampfModus ? '[data-b=k_aus]' : G.sel.size ? '[data-b=trupp]' : null, ok: () => [1, 2, 3, 4, 5, 6, 7, 8, 9].some(n => G.trupp(n).length) },
      { t: 'Das war’s! Im Menü oben rechts findest du Speichern, Grafik und Steuerung. Unter „Stadt“ stellst du ein, welche Gefahren kommen. Viel Spaß!', weiter: true, knopf: 'Los gehts' }
    ]; for (const k in G.teams) delete G.teams[k]; this.geheilt = false; fortschritt(0); this.zeige(0);
  },
  schau(x, y) { cam.x = x; cam.y = y; cam.z = clamp(cam.z, .75, 1.3); M2.grenzen(); },
  text(p) { return typeof p.t === 'function' ? p.t() : p.t; },
  zeige(i) {
    if (i >= this.plan.length) return this.ende(); this.i = i; this.hilf = null; const p = this.plan[i]; if (p.an) p.an(); $('#lehrer').hidden = false; $('#spiel').classList.add('rundgang'); this.tx = this.text(p); $('#lehrer p').textContent = this.tx; const r = $('#lehrer .reihe'); r.innerHTML = '';
    knopf(r, p.weiter ? p.knopf || 'Weiter' : 'Überspringen', () => this.zeige(this.i + 1), p.weiter ? 'haupt' : 'leise'); const s = document.createElement('small'); s.textContent = `${i + 1} von ${this.plan.length}`; fortschritt(i + 1, this.plan.length); r.append(s); if (i < this.plan.length - 1) knopf(r, 'Beenden', () => this.ende(), 'leise');
  },
  takt() {
    if (this.i < 0 || szene !== M2) return; const p = this.plan[this.i]; if (p.sorge) p.sorge(); if (p.ok && p.ok()) { Ton.spiel('futter'); return this.zeige(this.i + 1); } const t = this.text(p); if (t !== this.tx) { this.tx = t; $('#lehrer p').textContent = t; }
    const w = this.hilf || (typeof p.css === 'function' ? p.css() : p.css), e = w && document.querySelector(w); document.querySelectorAll('.zeig').forEach(q => q !== e && q.classList.remove('zeig')); if (e) e.classList.add('zeig');
  },
  ende(still) { if (this.i < 0) return; if (Tippuebung.schar.length) Tippuebung.ende(M2); this.i = -1; this.plan = null; $('#lehrer').hidden = true; $('#spiel').classList.remove('rundgang'); document.querySelectorAll('.zeig').forEach(q => q.classList.remove('zeig')); M2.gefahrT = 90; M2.jagdT = 3; stand.rundgang = 1; sichern(); if (!still) Ton.spiel('sieg'); }
};
{ const alt = M2.anzeige; M2.anzeige = function () { alt.call(this); Rundgang.takt(); }; const tu = M2.tu; M2.tu = function (id) { const r = tu.call(this, id); if (id === 'k_heil') Rundgang.geheilt = true; return r; }; const m = menue; menue = function () { Rundgang.ende(true); m(); }; }
setInterval(() => { if (Rundgang.i >= 0 && Innen.offen) Rundgang.takt(); }, 200);
