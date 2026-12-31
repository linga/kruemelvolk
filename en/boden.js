/* Erzeugt aus boden.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* ================= Untergrund =================
   Was wo liegt, wächst und krabbelt, hängt vom Boden ab: Auf dem Gehweg verlieren Menschen Süßes, in der Wiese wächst es.
   Läuse leben auf Pflanzen. Die Ameisen klettern am Stängel hinauf, melken oben und klettern wieder hinunter. */
const Boden = {
  /* Grenze zwischen Wiese (links) und Gehweg (rechts), dieselbe Linie wie in der 3D-Ansicht */
  grenze: (y, versatz) => 560 + versatz + Math.sin(y / 120) * 46 + Math.sin(y / 47) * 20,
  versatz: k => ({ weg: -1500, wiese: Math.max(3400, k.W + 2600), misch: Math.round(k.W / 2 - 560), herbst: Math.round(k.W * .3 - 560) }[k.land]),
  bei(G, x, y) { return x < this.grenze(y, G.f.kante || 0) - 6 ? (G.f.farben || {}).herbst ? 'herbst' : 'wiese' : 'weg'; },
  /* Was es hier nicht gibt, wird zu etwas Passendem mit gleichem Wert */
  TAUSCH: { wiese: { eis: 'kirsche', krumen: 'beere', bonbon: 'apfel' }, herbst: { eis: 'apfel', krumen: 'beere', bonbon: 'apfel', kirsche: 'apfel' }, weg: { kirsche: 'eis', beere: 'krumen', apfel: 'bonbon', raupe: 'regenwurm' } },
  tausch(b, art) { return this.TAUSCH[b][art] || art; },
  TIERE: { wiese: ['grille', 'schnecke', 'blattkaefer', 'larve', 'regenwurm', 'ohrwurm', 'wolfsspinne'], herbst: ['assel', 'schnecke', 'regenwurm', 'larve', 'ohrwurm', 'hundertfuesser', 'wolfsspinne'], weg: ['assel', 'ohrwurm', 'regenwurm', 'blattkaefer', 'hundertfuesser'] },
  /* Manche Tiere sind nur am Tag wach, manche nur in der Nacht, der Rest immer */
  WACH: { grille: 'tag', blattkaefer: 'tag', assel: 'nacht', schnecke: 'nacht', ohrwurm: 'nacht', hundertfuesser: 'nacht', wolfsspinne: 'nacht' },
  tiere(G, x, y, L, nacht) { const w = this.TIERE[this.bei(G, x, y)], z = k => !this.WACH[k] || (this.WACH[k] === 'nacht') === nacht, l = L.filter(k => w.includes(k) && z(k)), l2 = l.length ? l : L.filter(z); return l2.length ? l2 : L; },
  /* Zufallskarte an den Boden anpassen. Läuse ziehen vom Gehweg in die Wiese; gibt es keine, wächst Unkraut in den Fugen. */
  karte(k) {
    const v = this.versatz(k), z = zufall(Math.round(k.W + k.orte.length * 7 + (k.orte[0] || { x: 1 }).x)), da = (x, y) => x < this.grenze(y, v) - 6 ? k.land === 'herbst' ? 'herbst' : 'wiese' : 'weg';
    const frei = (o, x, y) => x > 90 && y > 90 && x < k.W - 90 && y < k.H - 90 && !k.hind.some(q => Math.hypot(q.x - x, q.y - y) < q.r + 62) && !k.nester.some(q => Math.hypot(q.x - x, q.y - y) < 300) && !k.orte.some(q => q !== o && Math.hypot(q.x - x, q.y - y) < 150);
    for (const o of k.orte) { if (o.art !== 'laeuse') { o.art = this.tausch(da(o.x, o.y), o.art); continue; } if (da(o.x, o.y) !== 'weg') continue;
      if (k.land === 'weg') { const y = Math.round((o.y - 304) / 352) * 352 + 304; if (frei(o, o.x, y)) o.y = y; continue; }
      for (let i = 0; i < 90; i++) { const y = clamp(o.y + (z() - .5) * (200 + i * 18), 90, k.H - 90), x = this.grenze(y, v) - 70 - z() * z() * k.W * .45; if (frei(o, x, y)) { o.x = Math.round(x); o.y = Math.round(y); break; } } }
    return k;
  },
  /* Neues Futter. In der Wiese keimt ab und zu eine junge Pflanze mit den ersten Läusen. */
  neu(G, art, x, y, n, sofort) {
    const b = this.bei(G, x, y); if (!sofort && b !== 'weg' && G.nr >= 8 && FUTTER[art].art === 'zucker' && !G.winterAlt && Math.random() < .16 && G.orte.filter(o => o.laeuse && Math.hypot(o.x - x, o.y - y) < 900).length < 2) { G.orte.push({ art: 'laeuse', x, y, n: 2, d: FUTTER.laeuse, laeuse: 3, geb: 20, wuchs: .12 }); return; }
    art = this.tausch(b, art); G.orte.push({ art, x, y, n, d: FUTTER[art] });
  },
  /* Pflanzen wachsen in gut einer Minute heran, mit ihnen die Herde */
  takt(G, dt) { for (const o of G.orte) if (o.wuchs < 1) { const a = Math.floor(o.wuchs * 5); o.wuchs = Math.min(1, o.wuchs + dt / 75); if (!o.stall && o.laeuse > 0 && Math.floor(o.wuchs * 5) > a) o.laeuse++; } },
  gross: o => .35 + .65 * (o.wuchs === undefined ? 1 : o.wuchs), dreh: o => o.x % 6.28,
  /* Drei Stängel. t = 0 am Boden, 1 an der Spitze. Liefert [x, Höhe, y] ohne Drehung und Größe. */
  halm(j, t) { const a = j * 2.1 + .4 + .25 * Math.sin(t * 3), r = 9 + (26 + j * 5) * t * t; return [Math.cos(a) * r, [196, 158, 176][j] * t, Math.sin(a) * r]; },
  punkt(o, j, t) { const [x, h, y] = this.halm(j, t), k = this.gross(o), w = this.dreh(o), c = Math.cos(w), s = Math.sin(w); return [o.x + (x * c - y * s) * k, h * k, o.y + (x * s + y * c) * k]; },
  /* Eine Ameise melkt: hin zum Stängel, hinauf, Tropfen holen, hinunter. true = fertig */
  melke(G, a, o, dt) {
    if (a.hj === undefined) a.hj = Math.floor(Math.random() * 3); const w = a.ph0; if (!a.kl) { const p = this.punkt(o, a.hj, 0); if (G.gehe(a, p[0] + Math.cos(w) * 7, p[2] + Math.sin(w) * 7, 70, dt) > 9) return false; a.kl = .01; a.kz = .5 + Math.random() * .45; a.oben = a.runter = false; } a.ko = o;
    if (a.runter) { a.kl -= dt / .7; a.ph += dt * 22; if (a.kl > 0) return false; a.kl = 0; a.runter = a.oben = false; return true; }
    if (!a.oben) { a.kl = Math.min(1, a.kl + dt / .85); a.ph += dt * 20; a.oben = a.kl >= 1; return false; }
    a.dran = true; if ((a.t -= dt) <= 0 && o.n >= 1) { o.n--; a.last = o.d; a.dran = false; a.runter = true; } return false;
  },
  /* Tippt jemand oben auf die Pflanze, ist trotzdem die Herde gemeint */
  pflanze(G, x, y) { if (!G.d3) return null; const p = schirm(x, y, 0); let b = null, bd = 30; for (const o of G.orte) if (o.laeuse > 0) { const a = schirm(o.x, o.y, 0), h = 180 * this.gross(o), c = schirm(o.x, o.y, h), u = c[0] - a[0], v = c[1] - a[1], t = clamp(((p[0] - a[0]) * u + (p[1] - a[1]) * v) / (u * u + v * v || 1), 0, 1), d = Math.hypot(a[0] + u * t - p[0], a[1] + v * t - p[1]); if (d < Math.max(bd, 0)) { bd = d; b = o; } } return b; }
};
