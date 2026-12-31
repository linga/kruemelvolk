/* Erzeugt aus tausch.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* ================= Tauschpartner: Symbiosen, die es wirklich gibt =================
   Ameisen handeln nicht mit anderen Völkern, sondern mit Pflanzen und Insekten. Bezahlt wird mit Arbeit, nicht mit Vorräten.
   Bläulings-Raupe: süßer Saft gegen Schutz. Veilchen: nahrhaftes Anhängsel am Samen gegen Verbreitung.
   Beide sind Orte (FUTTER mit tausch: true). o.treue = Freundschaft von 0 bis 1, o.wachen = Wächterinnen gerade, o.bund = Tausch hat begonnen. */
const Tausch = {
  WACHEN: 4, SAFT: 14, SAMEN: 6, JE: 8, /* aus acht Samen wächst ein neues Veilchen */ VEILCHEN: 5, EIWEISS: { ...FUTTER.blaeuling, art: 'eiweiss' },
  alle: (G, art) => G.orte.filter(o => o.art === art && !o.weg),
  /* freier Platz rund um ein Nest */
  platz(G, r1, r2) {
    for (let v = 0; v < 60; v++) { const w = Math.random() * TAU, r = r1 + Math.random() * (r2 - r1) + v * 2, x = G.nest.x + Math.cos(w) * r, y = G.nest.y + Math.sin(w) * r; if (x < 90 || y < 90 || x > G.W - 90 || y > G.H - 90 || G.hind.some(h => Math.hypot(h.x - x, h.y - y) < h.r + 55) || G.orte.some(o => Math.hypot(o.x - x, o.y - y) < 115) || G.posten.some(p => Math.hypot(p.x - x, p.y - y) < 120) || G.gegner.some(f => (f.art === 'spinne' || f.art === 'feindnest') && Math.hypot((f.hx || f.x) - x, (f.hy || f.y) - y) < 340)) continue; return [x, y]; } return null;
  },
  setze(G, art, r1, r2, wuchs = 1) { const p = this.platz(G, r1, r2); if (!p) return null; const o = { art, x: p[0], y: p[1], n: wuchs < 1 ? 0 : art === 'veilchen' ? 3 : 4, d: FUTTER[art], treue: 0, wachen: 0, wuchs }; G.orte.push(o); return o; },
  takt(G, dt) {
    if (G.nr < 8 || G.lehre >= 0) return; const W = G.tausch = G.tausch || { neuT: 0, raupeT: 75, keime: 0 };
    for (const f of G.falter || []) f.t += dt; if (G.falter && G.falter.length && G.falter[0].t > 16) G.falter.shift();
    for (const o of G.orte) if (o.d.tausch && !o.weg) this[o.art](G, o, dt);
    if (G.jagdT > 1e6 || G.winterAlt) return; /* Einführung läuft oder es ist Winter: nichts Neues */ W.raupeT -= dt; if ((W.neuT -= dt) > 0 || G.t < 30) return; W.neuT = 5;
    if (!this.alle(G, 'veilchen').length) { if (this.setze(G, 'veilchen', 230, 380)) this.melde(G, 'veilchen', 'A violet is growing near you. It wants to trade: food for carrying seeds. Tap it!'); }
    else if (W.raupeT <= 0 && !this.alle(G, 'blaeuling').length) { if (this.setze(G, 'blaeuling', 280, 430)) this.melde(G, 'raupe', 'A blue butterfly caterpillar wants to trade: sweet juice for protection. Tap it!'); }
  },
  /* Beim ersten Mal deutlich, danach nur unter „Nachrichten“ */
  melde(G, k, t) { Anzeige.leiseMeldung('tausch' + k, t, false, 8); },
  /* Höchstens drei warten am Veilchen, fünf an der Raupe. Alle anderen gehen heim und sind wieder frei. */
  SCHLANGE: 3,
  reihe(G, o) { let n = 0; for (const a of G.ameisen) if (a.st === 'melk' && a.tr && a.tr.ort === o && a.huete !== o) if (++n > (o.art === 'veilchen' ? this.SCHLANGE : 5)) { a.tr = null; a.dran = false; G.geheHeim(a); } },
  veilchen(G, o, dt) { if ((o.zt = (o.zt || 0) - dt) <= 0) { o.zt = .5; this.reihe(G, o); } if (!G.winterAlt && !(o.wuchs < 1)) o.n = Math.min(this.SAMEN, o.n + .1 * dt); },
  blaeuling(G, o, dt) {
    if ((o.zt = (o.zt || 0) - dt) <= 0) { /* Wer bewacht? Zuerst Kämpferinnen, dann wer gerade da ist */
      o.zt = .5; const da = G.ameisen.filter(a => a.st === 'melk' && a.tr && a.tr.ort === o && Math.hypot(a.x - o.x, a.y - o.y) < 150), w = da.filter(a => a.huete === o); if (w.length < this.WACHEN) for (const a of da.filter(a => a.huete !== o).sort((a, b) => (b.k !== 'arb') - (a.k !== 'arb')).slice(0, this.WACHEN - w.length)) { a.huete = o; a.dran = false; { let i = 0; while (w.some(b => b.hi === i)) i++; a.hi = i; } w.push(a); }
      this.reihe(G, o); o.wachen = w.length; if (w.length && !o.bund) { o.bund = true; o.wespeT = 45 + Math.random() * 30; }
      if (o.n >= this.SAFT && w.length && da.length === w.length && !o.puppe) Anzeige.leiseMeldung('tauschvoll', 'The caterpillar has plenty of juice, but everyone is on guard. Send a few more carriers!', false, 6);
    }
    o.hw = (o.hw || 0) + (o.wespe && !o.wespe.weg ? 1.3 : .3) * dt; if (G.winterAlt) return; const q = o.wachen / this.WACHEN;
    if (o.puppe !== undefined) { if ((o.puppe -= dt) <= 0) this.schluepfe(G, o); return; }
    o.n = Math.min(this.SAFT, o.n + (.32 + .32 * o.treue) * q * dt); if ((o.treue = Math.min(1, o.treue + q * dt / 190)) >= 1) { o.puppe = 24; o.wespe = null; this.melde(G, 'puppe', 'The caterpillar is turning into a pupa. Guard it a little longer!'); return; }
    this.wespe(G, o, dt);
  },
  /* Schlupfwespen legen ihre Eier in Raupen. Drei Wächterinnen vertreiben sie. */
  wespe(G, o, dt) {
    const w = o.wespe; if (!w) { if (o.bund && (o.wespeT -= dt) <= 0) { o.wespe = { t: 0, ab: 0 }; if (o.wachen < 3) this.warne(G, o); } return; }
    w.t += dt; if (w.weg) { if (w.t > 3) { o.wespe = null; o.wespeT = 55 + Math.random() * 40; } return; } if (!w.warn && w.t > 4 && o.wachen < 3) this.warne(G, o);
    if (o.wachen >= 3 && w.t > 2) { if ((w.ab += dt) > 3) { w.weg = true; w.t = 0; o.treue = Math.min(.99, o.treue + .05); G.texte.push({ x: o.x, y: o.y - 40, t: 1.4, s: 'Chased off!', f: '#4c9a22' }); this.melde(G, 'verjagt', 'Your guards have chased off a parasitic wasp. The friendship is growing!'); } }
    else if (w.t > 30) { o.weg = true; G.tausch.raupeT = 90; Anzeige.meldung('The parasitic wasp got the caterpillar. A new one will come soon. Post 4 guards then!', true, 7); }
  },
  warne(G, o) { o.wespe.warn = true; Ton.spiel('nein'); Anzeige.meldung('A parasitic wasp is circling over your caterpillar! Send more guards.', true, 7); },
  schluepfe(G, o) {
    o.weg = true; G.tausch.raupeT = 80; (G.falter = G.falter || []).push({ x: o.x, y: o.y, t: 0 }); G.lagere('zucker', 30, o.x - 18, o.y); G.lagere('eiweiss', 10, o.x + 24, o.y + 16); Ton.spiel('sieg');
    Anzeige.meldung('A blue butterfly is hatching! Your protection has paid off: 30 sugar and 10 protein.', false, 7);
  },
  /* Eine Ameise ist am Ziel. true = hier erledigt, sonst erntet sie wie überall */
  melk(G, a, o, dt) {
    if (o.art !== 'blaeuling' || a.huete !== o) return false; a.l = Math.min(100, a.l + 2 * dt); /* Wächterinnen dürfen naschen */ const w = o.wespe && !o.wespe.weg; const h = (o.hw || 0) + a.hi * TAU / this.WACHEN, r = w ? 44 + Math.sin(uhr * 5 + a.zaeh) * 9 : 66 + Math.sin(uhr * .5 + a.off) * 7; G.gehe(a, o.x + Math.cos(h) * r, o.y + Math.sin(h) * r * .9, w ? 105 : 46, dt); return true;
  },
  /* Was trägt sie heim? Jeder vierte Tropfen der Raupe ist reich an Eiweißbausteinen. */
  gabe(o) { return o.art === 'blaeuling' && (o.z = (o.z || 0) + 1) % 4 === 0 ? this.EIWEISS : o.d; },
  /* Daheim: Das Anhängsel wird gefressen, der Samen landet draußen auf dem Abfall und keimt */
  daheim(G, last) {
    if (last !== FUTTER.veilchen) return; const W = G.tausch; if (!W || ++W.keime < this.JE) return; W.keime = 0; if (this.alle(G, 'veilchen').length >= this.VEILCHEN || !this.setze(G, 'veilchen', 230, 420, .1)) return; Ton.spiel('schluepf'); this.melde(G, 'keim', 'A new violet is growing from the seeds you threw away! That is how ants help flowers.');
  },
  stand(G, o) { return o.art === 'veilchen' ? o.wuchs < 1 ? 'still growing' : G.winterAlt && o.n < 1 ? 'winter rest' : `${Math.floor(o.n)} seeds` : o.wespe && !o.wespe.weg ? 'Parasitic wasp!' : o.puppe !== undefined ? 'Pupa' : G.winterAlt ? 'winter rest' : o.wachen < this.WACHEN && o.bund ? `Guard ${o.wachen} of ${this.WACHEN}` : o.bund ? `Friendship ${Math.floor(o.treue * 100)}%` : 'needs protection'; },
  text(G, o) {
    if (o.art === 'veilchen') return `<b>You get:</b> food, 1 protein per seed. <b>You give:</b> your ants carry the seeds away. ${this.JE} seeds grow into a new violet. Ripe right now: ${Math.floor(o.n)}. Three ants are enough.`;
    return o.puppe !== undefined ? 'The caterpillar has become a pupa. A blue butterfly will hatch soon.' : `<b>You get:</b> sweet juice and a little protein. <b>You give:</b> protection. ${this.WACHEN} ants stand guard, all the others carry juice home.${o.bund ? ` Friendship: ${Math.floor(o.treue * 100)}%.` : ''}`;
  },
  /* Zeichen über dem Partner: zwei Pfeile = Tausch */
  male(G) {
    g.textAlign = 'center'; for (const o of Sicht.orte(G)) if (o.d.tausch) {
      const p = schirm(o.x, o.y, G.d3 ? 74 : 0); if (p[2] >= 1 || p[0] < -60 || p[1] < -60 || p[0] > vw + 60 || p[1] > vh + 60) continue; const x = p[0], y = p[1] - (G.d3 ? 12 : 58), not = o.wespe && !o.wespe.weg, f = not ? '#c22a1e' : o.art === 'veilchen' ? '#7a3fb0' : '#2f6fc4', r = cam.z < .4 ? 11 : 14;
      if (o.art === 'veilchen' && o.bekannt === undefined && G.spuren.some(t => t.ort === o)) o.bekannt = 1; g.fillStyle = '#fffdf4'; oval(g, x, y, r + 2.5, r + 2.5); g.fillStyle = f; oval(g, x, y, r, r); g.strokeStyle = '#fff'; g.lineWidth = 2.4; const k = r / 14; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x - 7 * k * s, y + 3.6 * k * s); g.lineTo(x + 7 * k * s, y + 3.6 * k * s); g.lineTo(x + 3 * k * s, y + (3.6 * s - 3.4) * k); g.moveTo(x + 7 * k * s, y + 3.6 * k * s); g.lineTo(x + 3 * k * s, y + (3.6 * s + 3.4) * k); g.stroke(); }
      if (cam.z < .4 && !not) continue; const t = this.stand(G, o); g.font = '400 16px Lilita, sans-serif'; g.lineWidth = 4; g.strokeStyle = '#fffdf4'; g.strokeText(t, x, y + r + 18); g.fillStyle = f; g.fillText(t, x, y + r + 18);
    }
  }
};
{ const alt = M2.bautenTakt; M2.bautenTakt = function (dt) { alt.call(this, dt); Tausch.takt(this, dt); }; }
{ const alt = M2.beginne; M2.beginne = function (...q) { this.tausch = null; this.falter = []; return alt.apply(this, q); }; }
KARTEN.symbiose = {
  t: 'Trading Instead of Fighting', x: 'Some living things help each other. This is called symbiosis. The caterpillar of the blue butterfly gives ants sweet juice, and the ants protect it. Violets attach a little food parcel to their seeds. Ants carry the seeds home, eat the parcel and throw the rest away. A new violet then grows there.',
  regel: 'Look for the sign with the two arrows. Tap it and read: what do you get? What do you give for it?',
  mehr: 'The food parcel on the seed is called an elaiosome. Greater celandine and corydalis have one too. The caterpillars of many blue butterflies, such as the common blue, live together with ants. Not all are honest partners: the caterpillars of some large blues let ants carry them into the nest and eat the brood there.'
};
FREI.karten.push('symbiose'); STADT.karten.push('symbiose');
