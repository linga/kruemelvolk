/* Erzeugt aus duefte.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* ================= Düfte als Werkzeug =================
   Stoppduft: Hier führt kein Weg durch, alle Straßen machen einen Bogen. Lockduft: Freie Ameisen holen sich von selbst das Futter in der Nähe.
   Beide liegen in der Bauliste (nur Freies Spiel und Ameisenstadt) und verfliegen nach einer Weile. G.duefte = [{ art, x, y, t }] */
const Duefte = {
  ARTEN: { stopp: { t: 'Stop Scent', r: 95, zeit: 180, max: 6, f: '#e0453a', x: 'Tap the map. Your ants will walk around it. Tap it again to remove it.' }, lock: { t: 'Lure Scent', r: 190, zeit: 150, max: 2, f: '#3fae2a', x: 'Tap next to food. Idle ants fetch it on their own. Tap it again to remove it.' } },
  alle: (G, art) => (G.duefte || []).filter(q => q.art === art),
  in: (G, x, y, plus = 0) => (G.duefte || []).some(q => q.art === 'stopp' && Math.hypot(q.x - x, q.y - y) < Duefte.ARTEN.stopp.r + plus),
  setze(G, art, x, y) {
    const D = this.ARTEN[art], alt = this.alle(G, art).find(q => Math.hypot(q.x - x, q.y - y) < (art === 'stopp' ? 60 : 80)); if (alt) { G.duefte.splice(G.duefte.indexOf(alt), 1); Ton.spiel('tipp'); return this.neueWege(G); }
    if (art === 'stopp' && G.basen().some(b => Math.hypot(b.x - x, b.y - y) < D.r + 60)) { Ton.spiel('nein'); return Anzeige.meldung('Not so close to the nest, or nobody can get out any more.', true, 4); } const da = this.alle(G, art); if (da.length >= D.max) G.duefte.splice(G.duefte.indexOf(da[0]), 1);
    G.duefte.push({ art, x, y, t: D.zeit }); Ton.spiel('los'); this.neueWege(G); if (!G.erst['duft' + art]) { G.erst['duft' + art] = 1; Anzeige.meldung(art === 'stopp' ? 'Stop scent placed! It works for three minutes.' : 'Lure scent placed! It works for two and a half minutes.', false, 4); }
  },
  /* Nur die eigenen Ameisen kennen den Duft. Für ihre Wegsuche zählt er wie ein Stein, sonst nirgends. */
  mit(G, fn) { const S1 = this.alle(G, 'stopp'); if (!S1.length || this.drin) return fn(); const h = G.hind, n = G.netz; this.drin = true; G.hind = this.hind || (this.hind = h.concat(S1.map(q => ({ x: q.x, y: q.y, r: this.ARTEN.stopp.r })))); G.netz = this.netz || null; try { return fn(); } finally { this.netz = G.netz; G.hind = h; G.netz = n; this.drin = false; } },
  neueWege(G) {
    this.hind = this.netz = null; for (const t of G.spuren) { if (t.tot || t.foe) continue; const n = G.spurZu(t.z), q = n.pts[Math.floor(n.pts.length / 2)], a = t.pts[Math.floor(t.pts.length / 2)]; if (n.b === t.b && Math.abs(n.L - t.L) < 12 && Math.hypot(q[0] - a[0], q[1] - a[1]) < 12) continue; Object.assign(t, n); t.v++; for (const w of G.ameisen) if (w.tr === t) w.s = G.naheAuf(t, w.x, w.y); for (const l of G.lasten) if (l.tr === t) l.s = G.naheAuf(t, l.x, l.y); }
  },
  takt(G, dt) {
    if (!G.duefte || !G.duefte.length) return; let neu = false; for (const q of G.duefte) if ((q.t -= dt) <= 0) neu = true; if (neu) { G.duefte = G.duefte.filter(q => q.t > 0); this.neueWege(G); }
    if ((G.lockT = (G.lockT || 0) - dt) > 0) return; G.lockT = 1.5; const R = this.ARTEN.lock.r;
    for (const q of this.alle(G, 'lock')) {
      const frei = G.ameisen.filter(a => a.st === 'nest' && a.k === 'arb' && a.l > 40).length; if (frei <= 2) return; const dran = o => G.ameisen.filter(a => (a.tr && a.tr.ort === o) || (a.neu && a.neu.ort === o)).length, will = o => o.d.need > 1 ? o.d.need : o.laeuse ? Math.ceil(o.laeuse * .7) : o.d.tausch ? 3 : 8;
      let o = null, bd = R; for (const p of G.orte) { if (!lebt(p) || p.n < 1 || p.art === 'tote' || dran(p) >= will(p)) continue; const d = Math.hypot(p.x - q.x, p.y - q.y); if (d < bd && (p.d.need === 1 || frei - 2 + dran(p) >= p.d.need)) { bd = d; o = p; } } if (!o) continue;
      const m = Math.min(frei - 2, will(o) - dran(o), o.d.need > 1 ? 99 : 3); if (m < 1) continue; const l = G.ameisen.filter(a => a.st === 'nest' && a.k === 'arb' && a.l > 40).slice(0, m), still = G.leise; G.leise = true; try { G.los(l, { ort: o }); } finally { G.leise = still; }
    }
  },
  male(G) {
    for (const q of G.duefte || []) {
      const D = this.ARTEN[q.art], u = Math.min(1, q.t / 20), kreis = r => { g.beginPath(); for (let i = 0; i <= 36; i++) { const w = i / 36 * TAU, p = schirm(q.x + Math.cos(w) * r, q.y + Math.sin(w) * r, 3); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } }; g.globalAlpha = .16 * u; g.fillStyle = D.f; kreis(D.r); g.fill(); g.globalAlpha = .75 * u; g.strokeStyle = D.f; g.lineWidth = 3; g.setLineDash(q.art === 'stopp' ? [] : [4, 9]); g.stroke(); g.setLineDash([]);
      if (q.art === 'lock') { g.globalAlpha = .5 * u; kreis(D.r * (1 - uhr * .35 % 1)); g.stroke(); } g.globalAlpha = 1; const p = schirm(q.x, q.y, 6), r = clamp(15 * cam.z + 5, 11, 20); if (p[2] >= 1) continue; g.fillStyle = '#fffdf4'; oval(g, p[0], p[1], r + 2.5, r + 2.5); g.fillStyle = D.f; oval(g, p[0], p[1], r, r); g.fillStyle = '#fff'; if (q.art === 'stopp') g.fillRect(p[0] - r * .62, p[1] - r * .2, r * 1.24, r * .4); else { g.beginPath(); g.moveTo(p[0], p[1] + r * .55); g.lineTo(p[0] - r * .55, p[1] - r * .05); g.lineTo(p[0] + r * .55, p[1] - r * .05); g.fill(); g.fillRect(p[0] - r * .18, p[1] - r * .6, r * .36, r * .6); }
    }
  }
};
ICON.stoppduft = svg('<circle cx="12" cy="12" r="9.500" fill="#e0453a"/><path d="M6.5 12h11" stroke="#fff" stroke-width="3.500"/>');
ICON.lockduft = svg('<circle cx="12" cy="12" r="9.500" fill="#3fae2a"/><path d="M12 6v10M8 12.500l4 4 4-4" stroke="#fff" stroke-width="2.600"/>');
{
  const alt = {}; for (const k of ['weg', 'befehle', 'tu', 'tipp', 'setzeModus', 'beginne', 'bautenTakt']) alt[k] = M2[k];
  Object.assign(M2, {
    weg(...q) { return this.fremderWeg ? alt.weg.apply(this, q) : Duefte.mit(this, () => alt.weg.apply(this, q)); },
    beginne(...q) { this.duefte = []; this.lockT = 0; Duefte.hind = Duefte.netz = null; return alt.beginne.apply(this, q); },
    bautenTakt(dt) { alt.bautenTakt.call(this, dt); if (this.nr >= 8) Duefte.takt(this, dt); },
    befehle() { const b = alt.befehle.call(this); if (this.nr < 8 || this.modus || !this.bauListe) return b; const i = b.findIndex(q => q[0] === 'zurueck'); if (i >= 0) b.splice(i, 0, ...['stopp', 'lock'].map(k => ['duft_' + k, ICON[k + 'duft'], Duefte.ARTEN[k].t.replace(' Scent', ''), 'Scent', ''])); return b; },
    tu(id) { if (!id.startsWith('duft_')) return alt.tu.call(this, id); Ton.start(); this.duftArt = id.slice(5); this.setzeModus('duft'); this.modusText(Duefte.ARTEN[this.duftArt].x); },
    tipp(px, py, ...q) { if (this.modus !== 'duft') return alt.tipp.call(this, px, py, ...q); const [x, y] = welt(px, py); if (x > 0 && y > 0 && x < this.W && y < this.H) Duefte.setze(this, this.duftArt, x, y); }
  });
  /* Straßen werden hinterher geglättet. Auch dabei gilt der Stoppduft. */
  const spur = M2.spurZu; M2.spurZu = function (...q) { return Duefte.mit(this, () => spur.apply(this, q)); };
  const trupp = FELD[8].trupp; FELD[8].trupp = function (...q) { const v = this.fremderWeg; this.fremderWeg = true; try { return trupp.apply(this, q); } finally { this.fremderWeg = v; } };
}
KARTEN.stoppduft = { t: 'No Entry!', x: 'Pharaoh ants have a stop sign made of scent. When a path no longer leads to food, they put a special scent there. The others smell it and turn around. So nobody walks for nothing.', regel: 'Under “Build” you find two scents. The stop scent leads your roads around a danger. The lure scent brings idle ants to food.', mehr: 'Researchers from the University of Sheffield discovered this in 2005. Before that, people mainly knew ant scents that say: this way!' };
FREI.karten.push('stoppduft'); STADT.karten.push('stoppduft');
