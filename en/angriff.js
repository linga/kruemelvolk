/* Erzeugt aus angriff.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* ================= Angriffspläne der Computervölker =================
   Damit man Angriffe nicht vorhersagen kann, wählt jedes Volk vor jedem Zug auf das Nest einen Plan, nie zweimal hintereinander denselben:
   sturm  alle auf dem kurzen Weg          zange  zwei Trupps treffen gleichzeitig von zwei Seiten ein
   finte  wenige lenken vorne ab, die Hauptmacht kommt von hinten          raub  sie stehlen Vorräte und schleppen sie sichtbar heim
   Wer eine Räuberin unterwegs erwischt, bekommt ihre Beute zurück. */
const Angriff = {
  NEIGUNG: { Angreifer: { sturm: 3, zange: 3, finte: 1, raub: 2 }, Sammler: { sturm: 2, zange: 1.5, finte: 1, raub: 3 }, Schlaue: { sturm: 1, zange: 2.5, finte: 3, raub: 2.5 } },
  waehle(G, k, m, schluss) {
    if (schluss) return 'sturm'; const e = stand.stufe === 'entdecker', l = Object.entries(this.NEIGUNG[k.art]).filter(([p]) => p !== k.planAlt && !(e && (p === 'zange' || p === 'finte')) && !(p === 'zange' && m < 8) && !(p === 'finte' && (m < 10 || !k.planAlt)) && !(p === 'raub' && G.zucker + G.eiweiss < 14)); if (!l.length) return 'sturm';
    let w = Math.random() * l.reduce((s, q) => s + q[1], 0); for (const [p, q] of l) if ((w -= q) <= 0) return p; return l[0][0];
  },
  /* Bogen um das Nest in sicherem Abstand, dann von der Seite oder von hinten hinein. Liegt das Nest am Rand, zählt die Seite mit mehr Platz.
     Liefert Wegpunkte und den erreichten Winkel, oder null, wenn kein Platz ist. */
  bogen(G, x, y, dreh, seite) {
    const N = G.nest, a = Math.atan2(y - N.y, x - N.x), frei = s => { const l = []; for (let w = .45; w <= dreh + .01; w += .45) { const p = [N.x + Math.cos(a + s * w) * 540, N.y + Math.sin(a + s * w) * 540]; if (p[0] < 60 || p[1] < 60 || p[0] > G.W - 60 || p[1] > G.H - 60) break; l.push(G.schiebeRaus(p, 46)); } return l; };
    const l = frei(seite), r = frei(-seite), b = l.length >= r.length ? l : r; return b.length < 2 ? null : b;
  },
  fuehre(G, f, punkte) { let x = f.x, y = f.y; const l = []; for (const p of [...punkte.filter((_, i) => i % 2 || i === punkte.length - 1), [G.nest.x, G.nest.y]]) { const q = G.weg(x, y, p[0], p[1]); if (!q || !q.length) return; l.push(...(l.length ? q.slice(1) : q)); [x, y] = p; } f.pts = G.glaette(l); f.s = 0; },
  los(G, k, m, schluss) {
    let plan = this.waehle(G, k, m, schluss); const N = G.nest, seite = Math.random() < .5 ? 1 : -1, B = plan === 'zange' || plan === 'finte' ? this.bogen(G, k.x, k.y, plan === 'zange' ? 1.8 + Math.random() * .9 : 2.7, seite) : null; if (!B && (plan === 'zange' || plan === 'finte')) plan = 'sturm'; const F = G.f, neu = n => { const f = F.trupp.call(G, k, 'trupp', n, N.x, N.y); f.zielKi = null; f.spieler = true; f.schluss = schluss; f.plan = plan; f.still = true; f.wert0 = n; return f; }, zeit = f => (f.pts.length - 1) * 8 / (56 * (Voelker.ki(k).tempo || 1)); k.planAlt = plan;
    if (plan === 'zange' || plan === 'finte') { const n = plan === 'zange' ? Math.ceil(m / 2) : Math.max(4, Math.round(m * .3)), a = neu(n), b = neu(m - n); this.fuehre(G, b, B); b.zweite = true; const d = zeit(b) - zeit(a); if (plan === 'zange') { a.halt = Math.max(0, d); b.halt = Math.max(0, -d); } else { a.halt = Math.max(0, d - 13); b.halt = Math.max(0, 13 - d); } return a; }
    const f = neu(m); if (Math.random() < (plan === 'raub' ? .6 : .3) && stand.stufe !== 'entdecker') { const q = this.bogen(G, k.x, k.y, .9 + Math.random() * 1.8, seite); if (q) this.fuehre(G, f, q); } return f;
  },
  /* Gemeldet wird erst, wenn eine Ameise den Trupp sieht oder er nahe am Nest ist. Kundschafterinnen lohnen sich also. */
  melde(G, f) {
    const d = Math.hypot(f.x - G.nest.x, f.y - G.nest.y); if (d > 640 && !(Sicht.an(G) ? Sicht.kennt(G, f) : d < 1000)) return; f.still = false; const n = f.ki.t, haupt = f.zweite && f.plan;
    Ton.spiel('alarm'); Anzeige.meldung(haupt === 'zange' ? `Watch out, another troop! ${n} are coming from two sides.` : haupt === 'finte' ? `The small troop was only a distraction! Most of them are coming from the other side.` : f.plan === 'raub' ? `${n} are sending robbers! They are after your stores.` : `${n} are attacking your nest!`, true, 6);
  },
  /* Am Nest: Eine nach der anderen packt etwas ein */
  packe(G, f, dt) {
    f.zt += dt; if (f.zt < (f.plan === 'raub' ? .3 : 1.6)) return; f.zt = 0; const q = f.leute && f.leute.find(q => !q.last), art = G.zucker >= G.eiweiss ? 'zucker' : 'eiweiss', w = Math.min(f.plan === 'raub' ? 2 : 1, Math.floor(G[art] - 2)); if (!q || w < 1) { f.voll = true; return; }
    G[art] -= w; q.last = { art, n: w }; G.texte.push({ x: q.x, y: q.y - 24, t: 1.1, s: '−' + w, f: '#b3261e' }); if (f.leute.filter(p => p.last).length >= f.leute.length * .85) f.voll = true;
  },
  beute: f => (f.leute || []).reduce((s, q) => { if (q.last) s[q.last.art] += q.last.n; return s; }, { zucker: 0, eiweiss: 0 }),
  heimMit(G, f) { const b = this.beute(f), t = [b.zucker && `${b.zucker} sugar`, b.eiweiss && `${b.eiweiss} protein`].filter(Boolean).join(' and '); if (t && f.plan === 'raub') { Ton.spiel('alarm'); Anzeige.meldung(`They are dragging ${t} away! Catch them, then you get everything back.`, true, 7); } },
  zurueck(G, q) { const l = q.last; q.last = null; G[l.art] += l.n; G.geholt = (G.geholt || 0) + l.n; G.texte.push({ x: q.x, y: q.y - 18, t: 1.4, s: `+${l.n} back`, f: '#2f8a2f' }); Ton.vor('futter', q.x, q.y); },
  daheim(k, f) { for (const q of f.leute || []) if (q.last) { k[q.last.art] += q.last.n; q.last = null; } }
};
