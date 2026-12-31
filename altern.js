'use strict';
/* ================= Altern in der Ameisenstadt (Schalter, am Anfang aus) =================
   Eine Arbeiterin lebt ungefähr ein Ameisenjahr. Zum Schluss wird sie grau, verlässt das Nest, sucht sich einen ruhigen Platz und schläft ein. Dort wächst eine Blume.
   Kämpferinnen, Säurewerferinnen und Große leben im Spiel doppelt so lange, weil ihre Ausbildung viel kostet. Die Königin altert im Spiel nicht. Das Volk stirbt nie durch Alter aus: Unter 15 Ameisen macht sich keine auf den Weg.
   a.alt = Anteil des Lebens (0 frisch geschlüpft, ab 1 am Ende). Quellen: Heinze und Walter 2010, doi 10.1016/j.cub.2009.12.031 (sterbende Arbeiterinnen verlassen das Nest);
   University of Florida Book of Insect Records, Kapitel 34 (Alter der Königin) */
KARTEN.altern = {
  t: 'Alte Ameisen', x: 'Junge Arbeiterinnen bleiben meistens im Nest und pflegen die Brut. Später gehen sie hinaus und sammeln. Ist eine Ameise sehr alt oder krank, verlässt sie oft das Nest und stirbt draußen allein. So steckt sie niemanden an.',
  regel: 'Graue Ameisen sind alt. Lege immer genug Eier, dann bleibt dein Volk groß. In der Übersicht der Stadt kannst du das Altern ein- und ausschalten.',
  mehr: 'Forscher haben das bei kleinen Schmalbrustameisen beobachtet: Von den Arbeiterinnen, die von selbst starben, waren über neun von zehn vorher aus dem Nest gegangen. Königinnen werden viel älter als ihre Töchter. Eine Wegameisen-Königin lebte im Labor fast 29 Jahre. Die Blume haben wir uns für das Spiel ausgedacht.'
};
STADT.karten.push('altern');
const Altern = {
  LEBEN: 8 * TAG, GRAU: .88, KASTEN: ['arb', 'kampf', 'saeure', 'sonder'],
  an: G => G.nr === 9 && !!Stadt.opt().altern,
  grau: a => a.alt > Altern.GRAU && Altern.an(M2),
  /* Beim ersten Mal: Alter aus dem Speicherstand, sonst bunt gemischt, damit nicht alle auf einmal alt werden */
  verteile(G) { const s = G.altStand || {}; for (const k of this.KASTEN) { const l = Array.isArray(s[k]) ? s[k] : []; G.ameisen.filter(a => a.k === k).forEach((a, i) => { if (a.alt === undefined) a.alt = l[i] >= 0 && l[i] <= 150 ? l[i] / 100 : Math.random() * .8; }); } G.altStand = null; G.altVerteilt = true; },
  takt(G, dt) {
    if (!this.an(G)) { if (G.abschied.length) { for (const a of G.abschied) if (a.st === 'abschied') G.geheHeim(a); G.abschied = []; } return; }
    if (!G.altVerteilt) this.verteile(G); const lang = G.winterAlt ? .25 : 1; let n = 0, alte = null; /* im Winter ruht das Volk */
    for (const a of G.ameisen) { if (a.alt === undefined) a.alt = 0; if (!a.leben) a.leben = this.LEBEN * (.8 + Math.random() * .4) * (a.k === 'arb' ? 1 : 2); a.alt += dt / a.leben * lang; if (a.alt >= 1 && !a.tot && !a.last && (a.st === 'nest' || (a.alt > 1.12 && a.st === 'hin' && !(a.tr && a.tr.foe))) && (!alte || a.alt > alte.alt)) alte = a; if (a.st !== 'abschied') n++; }
    G.altT = (G.altT || 0) - dt; if (alte && n > 14 && G.altT <= 0 && G.abschied.length < 6) { G.altT = 4; this.gehe(G, alte); }
    for (const a of G.abschied) {
      if (a.st !== 'abschied' || a.tot) { a.weg2 = null; continue; } const [x, y] = a.weg2; if (Math.hypot(x - a.x, y - a.y) > 4) { G.gehe(a, x, y, 27, dt); continue; }
      a.ruht = (a.ruht || 0) + dt; if (a.ruht > 3 && !a.gute) { a.gute = true; G.texte.push({ x: a.x, y: a.y - 16, t: 2.2, s: 'Gute Nacht', f: '#6b5a8c' }); } if (a.ruht > 6) { a.tot = true; G.gealtert++; G.sel.delete(a); G.blumen.push({ x: a.x, y: a.y, t: 0, w: Math.random() * TAU }); if (G.blumen.length > 12) G.blumen.shift(); }
    }
    if (G.abschied.some(a => a.tot || !a.weg2)) { G.abschied = G.abschied.filter(a => !a.tot && a.weg2); G.ameisen = G.ameisen.filter(a => !a.tot); } for (const b of G.blumen) b.t += dt; G.blumen = G.blumen.filter(b => b.t < TAG);
  },
  gehe(G, a) {
    const w = Math.random() * TAU, r = 150 + Math.random() * 90, N = a.b || G.nest; a.weg2 = G.schiebeRaus([clamp(N.x + Math.cos(w) * r, 50, G.W - 50), clamp(N.y + Math.sin(w) * r, 50, G.H - 50)], 24); if (a.st === 'nest') { a.x = N.x + Math.cos(w) * 26; a.y = N.y + Math.sin(w) * 26; } a.st = 'abschied'; a.tr = a.neu = null; a.ruht = 0; a.gute = false; G.sel.delete(a); G.abschied.push(a);
    if (!G.erst.altern) { G.erst.altern = 1; if (!stand.gelesen.altern) Anzeige.meldung('Eine alte Ameise geht ein letztes Mal hinaus und sucht sich einen ruhigen Platz. Mehr dazu steht im Forscherbuch.', false, 8); }
  },
  packe(G) { if (!G.altVerteilt) return G.altStand || undefined; const o = {}; for (const k of this.KASTEN) o[k] = G.ameisen.filter(a => a.k === k).map(a => Math.min(150, Math.round((a.alt === undefined ? .4 : a.alt) * 100))); return o; },
  /* Zeile für die Startseite und die Übersicht der Stadt */
  schalter(e) { Stadt.reihe(e, 'Altern', [[false, 'Aus'], [true, 'An']], !!Stadt.opt().altern, k => { Stadt.opt().altern = k; }); e.lastChild.dataset.o = 'altern'; const p = document.createElement('p'); p.className = 'altinfo'; const G = M2, zeig = () => { const grau = szene === G && this.an(G) ? G.ameisen.filter(a => a.alt > this.GRAU).length : 0; p.textContent = Stadt.opt().altern ? 'Arbeiterinnen leben etwa ein Ameisenjahr (acht Tage), Kämpferinnen doppelt so lange. Die Königin bleibt.' + (szene === G && G.nr === 9 ? ` Alte Ameisen gerade: ${grau}. Eingeschlafen: ${G.gealtert}.` : '') : 'Niemand stirbt an Altersschwäche.'; }; e.lastChild.addEventListener('click', zeig); zeig(); e.append(p); }
};
{
  const alt = { schritt: M2.schritt, beginne: M2.beginne, packe: Stadt.packe }; Object.assign(M2, {
    beginne(...a) { this.abschied = []; this.blumen = []; this.altVerteilt = false; this.altT = 0; const s = this.nr === 9 ? stand.stadt : null; this.altStand = s && s.alter; this.gealtert = s && s.gealtert > 0 ? Math.floor(s.gealtert) : 0; return alt.beginne.apply(this, a); },
    schritt(dt) { alt.schritt.call(this, dt); if (this.nr === 9) Altern.takt(this, dt); }
  });
  Stadt.packe = function (G) { const s = alt.packe.call(this, G); return G.nr === 9 ? { ...s, alter: Altern.packe(G), gealtert: G.gealtert || 0 } : s; };
}
