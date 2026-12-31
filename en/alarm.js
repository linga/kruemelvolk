/* Erzeugt aus alarm.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* ================= Gefahren zeigen =================
   Im Bild: roter Ring und Warnzeichen über dem Feind. Außerhalb: ein Schild mit Pfeil und Namen am Rand, ein Tipp darauf springt hin.
   Auf der Übersichtskarte blinken rote Kreise. */
const Alarm = {
  liste: [], neu: 0, dran: 0,
  /* Wer ist gerade gefährlich? Friedliche Tiere, fremde Nester und Räuber weit weg zählen nicht. */
  gefahr(G, f) {
    if (f.hp <= 0 || f.st === 'weg' || f.geht || f.art === 'feindnest' || f.art === 'sammler' || (JAGD[f.art] && !JAGD[f.art].aggr) || f.traege) return 0;
    const nest = Math.min(...G.basen().map(b => Math.hypot(b.x - f.x, b.y - f.y))), kampf = f.n0 > 0 || G.ameisen.some(a => Math.abs(a.x - f.x) < 190 && Math.hypot(a.x - f.x, a.y - f.y) < 190); if (f.art === 'trupp') { if ((!f.spieler && f.ki && !kampf) || (f.ki && !Sicht.kennt(G, f))) return 0; return nest < 1400 || kampf ? nest < 420 || kampf ? 2 : 1 : 0; }
    if (JAGD[f.art] || f.art === 'spinne') return kampf ? 2 : nest < 420 ? 1 : 0; return nest < 420 || kampf ? 2 : 1;
  },
  name: f => f.ki ? f.ki.t : f.art === 'baer' ? baerName(f) : (GEGNERTEXT[f.art] || ['enemy'])[0],
  suche(G) {
    const l = []; for (const f of G.gegner) { const s = this.gefahr(G, f); if (!s) continue; const n = f.nachtjaeger ? 'Night Hunters' : this.name(f), da = l.find(q => q.name === n && (f.nachtjaeger || Math.hypot(q.f.x - f.x, q.f.y - f.y) < 260)); /* alle Nachtjäger zusammen: ein Schild */ if (da) { da.zahl++; da.s = Math.max(da.s, s); continue; } l.push({ f, s, name: n, zahl: 1 }); }
    if (G.stoss && !G.stoss.weg) l.push({ f: G.stoss, s: 3, name: 'Take cover!', zahl: 1, stoss: true }); return l.sort((a, b) => b.s - a.s).slice(0, 5);
  },
  hin(q) { const l = this.liste; if (!l.length) { Ton.spiel('nein'); return Anzeige.meldung('All is quiet right now.', false, 3); } q = q || l[this.dran++ % l.length]; cam.x = q.f.x; cam.y = q.f.y; cam.z = Math.max(cam.z, .7); M2.grenzen(); Ton.spiel('tipp'); },
  /* Winkel auf dem Bildschirm zu einem Ort, über ein kleines Stück Weg bestimmt: stimmt auch bei gedrehter Karte und hinter der Kamera */
  winkel(o) { const c = schirm(cam.x, cam.y, 0), dx = o.x - cam.x, dy = o.y - cam.y, L = Math.hypot(dx, dy) || 1, z = schirm(cam.x + dx / L * 50, cam.y + dy / L * 50, 0); return Math.atan2(z[1] - c[1], z[0] - c[0]); },
  bild() {
    const G = M2, e = $('#alarm'); const j = performance.now(); if (j >= this.neu) { this.neu = j + 200; this.liste = G.lehre >= 0 || G.fertig ? [] : this.suche(G); const a = $('#aktionen').getBoundingClientRect(); this.mass = { O: $('#oben').getBoundingClientRect().bottom + 34, M: $('#mini').getBoundingClientRect(), U: (a.height ? a.top : vh) - 34 }; }
    const l = this.liste.filter(q => q.stoss ? G.stoss === q.f && !q.f.weg : G.gegner.includes(q.f)), raus = [], { O, M, U } = this.mass;
    for (const q of l) { const p = schirm(q.f.x, q.f.y, 10), da = !(p[2] >= 1) && p[0] > 26 && p[0] < vw - 26 && p[1] > O - 10 && p[1] < U + 40; if (!da) { if (!Abwehr.zeigtAuf(q)) raus.push(q); continue; } if (!q.stoss) this.zeichen(q); }
    while (e.children.length < raus.length) { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<i></i><span></span>'; b.onclick = () => this.hin(b.q); e.append(b); } while (e.children.length > raus.length) e.lastChild.remove();
    const belegt = []; raus.forEach((q, i) => {
      const b = e.children[i]; const t = q.name + (q.zahl > 1 ? ` ×${q.zahl}` : ''); if (b.lastChild.textContent !== t) { b.lastChild.textContent = t; b.setAttribute('aria-label', `Danger: ${t}. Jump there`); } const w = this.winkel(q.f), co = Math.cos(w), si = Math.sin(w), hb = Math.max(78, b.offsetWidth / 2 + 6), mx = vw / 2, my = (O + U) / 2, k = Math.min(Math.abs((mx - hb) / (co || 1e-6)), Math.abs((U - O) / 2 / (si || 1e-6))); let x = mx + co * k, y = my + si * k;
      if (M.width && x < M.right + hb && y > M.top - 24) y = M.top - 24; for (const [X, Y] of belegt) if (Math.abs(X - x) < 130 && Math.abs(Y - y) < 40) y = Y + (y > my ? -44 : 44); belegt.push([x, y]); b.q = q; b.className = 's' + q.s; b.firstChild.style.transform = `rotate(${w}rad)`; b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;
    });
  },
  zeichen({ f, s, zahl }) {
    const R = (f.reich || 40) * 1.15 + (zahl - 1) * 16, puls = (uhr * 1.1) % 1, ring = (r, a, b) => { g.strokeStyle = `rgba(255,58,32,${a})`; g.lineWidth = b; g.beginPath(); for (let i = 0; i <= 28; i++) { const p = schirm(f.x + Math.cos(i / 28 * TAU) * r, f.y + Math.sin(i / 28 * TAU) * r, 4); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); };
    ring(R, .75, 3); ring(R * (1 + puls * .55), (1 - puls) * .8, 4.5 * (1 - puls) + 1); if (f.n0 > 0 && s === 2 && cam.z > .8) return; /* wird schon bekämpft: der Ring genügt */
    const p = schirm(f.x, f.y, f.art === 'specht' ? 350 : f.art === 'baer' ? 190 : 62 + (f.h || 0)), y = p[1] - 32 - Math.abs(Math.sin(uhr * 4)) * 7, q = 17; g.save(); g.translate(p[0], y); g.lineJoin = 'round'; g.shadowColor = 'rgba(80,0,0,.55)'; g.shadowBlur = 10; g.beginPath(); g.moveTo(0, -q); g.lineTo(q * 1.08, q * .8); g.lineTo(-q * 1.08, q * .8); g.closePath(); g.strokeStyle = '#fff4dc'; g.lineWidth = 8; g.stroke(); g.shadowColor = 'transparent'; g.strokeStyle = '#c4210f'; g.lineWidth = 4; g.stroke(); const v = g.createLinearGradient(0, -q, 0, q); v.addColorStop(0, '#ff7a4a'); v.addColorStop(1, '#c4210f'); g.fillStyle = v; g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-2.3, -8, 4.6, 11.5, 2); g.fill(); g.beginPath(); g.arc(0, 8, 2.6, 0, TAU); g.fill(); g.restore();
  },
  mini(m, k) { for (const q of this.liste) { const u = (uhr * 1.2) % 1, x = clamp(q.f.x * k, 3, 105), y = clamp(q.f.y * k, 3, 75); m.strokeStyle = `rgba(230,20,10,${1 - u})`; m.lineWidth = 2; m.beginPath(); m.arc(x, y, 3 + u * 11, 0, TAU); m.stroke(); m.fillStyle = '#e0140a'; m.strokeStyle = '#fff'; m.lineWidth = 1; m.beginPath(); m.arc(x, y, 3.4, 0, TAU); m.fill(); m.stroke(); } }
};
{ const z = M2.zusatz, m = M2.miniBild; M2.zusatz = function () { z.call(this); g.setTransform(dpr, 0, 0, dpr, 0, 0); Alarm.bild(); Klang.takt(); }; M2.miniBild = function () { m.call(this); Alarm.mini($('#mini').getContext('2d'), 108 / this.W); }; }

/* ================= Klänge aus der Nähe =================
   Wer heranzoomt, hört, was im Bild passiert: Kiefer klacken, Säure zischt, Läuse werden gemolken, es wird geknabbert und gegraben.
   Dazu Vögel am Tag und Grillen in der Nacht. Je näher, desto lauter. Von weit oben ist nur die Musik da. */
const Klang = {
  wann: 0, gespielt: {}, bus: null,
  weg(x) { const c = Ton.ctx; if (this.c !== c) { this.c = c; this.bus = c.createGain(); this.bus.connect(Ton.aus); } if (!c.createStereoPanner) return this.bus; const p = c.createStereoPanner(); p.pan.value = clamp(x / vw * 2 - 1, -1, 1) * .75; p.connect(this.bus); return p; },
  rausch(z, t, d, laut, art, f, f2 = f, q = 1) { const c = Ton.ctx, s = c.createBufferSource(), k = c.createBiquadFilter(), v = Ton.stumm(); s.buffer = Ton.rausch; k.type = art; k.Q.value = q; k.frequency.setValueAtTime(f, t); k.frequency.exponentialRampToValueAtTime(f2, t + d); v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(laut, t + Math.min(.012, d * .2)); v.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(k); k.connect(v); v.connect(z); s.start(t, Math.random() * Math.max(0, .48 - d)); s.stop(t + d + .02); },
  pfeif(z, t, d, laut, f, f2, form = 'sine') { const c = Ton.ctx, o = c.createOscillator(), v = Ton.stumm(); o.type = form; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(laut, t + Math.min(.015, d * .3)); v.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(v); v.connect(z); o.start(t); o.stop(t + d + .02); },
  ARTEN: {
    kampf(k, z, t, l) { const f = 2300 + Math.random() * 2200; k.rausch(z, t, .022, l * .5, 'bandpass', f, f * .8, 4); k.rausch(z, t + .035 + Math.random() * .03, .03, l * .42, 'bandpass', f * .7, f * .5, 5); if (Math.random() < .3) k.pfeif(z, t, .07, l * .3, 170, 80, 'triangle'); },
    saeure(k, z, t, l) { k.rausch(z, t, .2, l * .22, 'bandpass', 5200, 2100, .8); },
    melken(k, z, t, l) { const f = 420 + Math.random() * 260; k.pfeif(z, t, .075, l * .38, f, f * 2.3); if (Math.random() < .4) k.pfeif(z, t + .11, .06, l * .24, f * 1.3, f * 2.6); },
    naschen(k, z, t, l) { for (let i = 0; i < 2; i++) k.rausch(z, t + i * .07, .035, l * .3, 'bandpass', 850 + Math.random() * 500, 600, 2.2); },
    graben(k, z, t, l) { k.rausch(z, t, .09, l * .36, 'bandpass', 480 + Math.random() * 300, 260, 1.1); k.rausch(z, t + .1, .06, l * .2, 'bandpass', 700, 380, 1.3); },
    laufen(k, z, t, l) { k.rausch(z, t, .016, l * .22, 'bandpass', 3000 + Math.random() * 1400, 2200, 1.4); },
    tragen(k, z, t, l) { k.pfeif(z, t, .13, l * .2, 165 + Math.random() * 30, 118, 'triangle'); k.rausch(z, t, .11, l * .1, 'lowpass', 420, 240); },
    igel(k, z, t, l) { for (let i = 0; i < 3; i++) k.rausch(z, t + i * .13, .085, l * .42, 'bandpass', 620 + i * 90, 950, 2.4); },
    grille(k, z, t, l) { for (let i = 0; i < 5; i++) k.pfeif(z, t + i * .032, .022, l * .1, 4300, 4450); },
    vogel(k, z, t, l) { let f = 2300 + Math.random() * 1300; for (let i = 0, n = 2 + Math.floor(Math.random() * 4); i < n; i++) { const h = f * (.8 + Math.random() * .55); k.pfeif(z, t + i * .12, .09, l * .06, f, h); f = h; } }
  },
  /* Ausgleich, damit alle Geräusche gleich laut wirken; gemessen mit tests/gruendlich.py klang */
  GEWICHT: { kampf: 3, saeure: 3.4, melken: 1.2, naschen: 8, graben: 6.5, laufen: 3.4, tragen: 2, igel: 6, grille: 1.6, vogel: 2.6 },
  spiel(art, x, laut) { this.gespielt[art] = (this.gespielt[art] || 0) + 1; this.ARTEN[art](this, this.weg(x), Ton.ctx.currentTime + Math.random() * .08, laut * this.GEWICHT[art]); },
  takt() {
    const c = Ton.ctx, jetzt = performance.now(); if (!c || !Ton.an || c.state !== 'running' || !Ton.rausch || pause || fensterOffen || document.hidden || jetzt < this.wann) return; this.wann = jetzt + 100; const G = M2, nah = Ton.naehe();
    if (Ton.m && Math.abs((this.duck || 0) - nah) > .03) { this.duck = nah; Ton.m.gain.setTargetAtTime(.8 * (1 - .4 * nah), c.currentTime, .4); } /* Musik macht Platz */
    if (nah < .05) return;
    if (G.nr >= 8) { const n = Stadt.datum(G.t).dunkel; if (n > .5 && !G.winterAlt && Math.random() < .09) this.spiel('grille', Math.random() * vw, nah * .5); else if (n < .1 && !G.winterAlt && !(G.wetter && G.wetter.art === 'regen') && Math.random() < .013) this.spiel('vogel', Math.random() * vw, nah * .5); }
    const da = {}, plus = (art, a) => { const p = schirm(a.x, a.y, 0); if (p[2] >= 1 || p[0] < 0 || p[1] < 0 || p[0] > vw || p[1] > vh) return; (da[art] = da[art] || []).push(p[0]); };
    for (const a of G.ameisen) { if (a.st === 'kampf' && a.foe) plus(a.k === 'saeure' || (a.k === 'sonder' && KASTE.sonder.weit > 50) ? 'saeure' : 'kampf', a); else if (a.st === 'melk' && a.dran) plus(a.tr && a.tr.ort && (a.tr.ort.laeuse !== undefined || a.tr.ort.art === 'blaeuling') ? 'melken' : 'naschen', a); else if (a.st === 'wache' && a.tr && a.tr.posten) plus('graben', a); else if (a.st === 'hin' || a.st === 'zurueck' || a.st === 'marsch') plus('set', a); }
    for (const l of G.lasten) if (l.los) plus('tragen', l); for (const f of G.gegner) if (f.igel) plus('igel', f); const RATE = { kampf: .22, saeure: .07, melken: .13, naschen: .09, graben: .1, laufen: .1, tragen: .07, igel: .09 };
    let n = 0; for (const art in da) { const l = da[art]; if (n < 3 && Math.random() < Math.min(.85, 1 - (1 - RATE[art]) ** l.length)) { n++; this.spiel(art, l[Math.floor(Math.random() * l.length)], nah * (.3 + .25 * Math.random())); } }
  }
};
