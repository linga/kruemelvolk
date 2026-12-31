/* Erzeugt aus kampf.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* ================= Kampfmodus: das ganze Heer mit einem Tipp führen =================
   Knopf „Kampf“ (oder F): Alle Kämpferinnen sind ausgewählt und bleiben es. Tipp auf einen Feind = angreifen, Tipp auf den Boden = dorthin gehen und
   unterwegs alles bekämpfen, Tipp aufs Nest = heimkommen. Neue Kämpferinnen gehören automatisch dazu. */
ICON.schwert = svg('<path d="M4 4l11 11M20 4L9 15" stroke="#ffd9a0"/><path d="M13 17l4-4M7 13l4 4M17 17l3 3M7 17l-3 3"/>');
{
  const alt = { waehle: M2.waehle, abwaehlen: M2.abwaehlen, befehle: M2.befehle, tu: M2.tu, tipp: M2.tipp, rechts: M2.rechts, info: M2.info, leiste: M2.leiste, beginne: M2.beginne, rahmen: M2.waehleRahmen };
  Object.assign(M2, {
    kampfModus: null, /* null, 'alle', 'kampf' oder 'saeure' */
    heer(f = 'alle') { return this.ameisen.filter(a => a.k !== 'arb' && !a.tot && (f === 'alle' || (f === 'trupp' ? this.truppSel && this.truppSel.has(a) : a.k === f || (a.k === 'sonder' && f === (KASTE.sonder.weit > 50 ? 'saeure' : 'kampf'))))); },
    /* Trupps: Auswahl unter einer Nummer merken (Knopf „Trupp“, Strg oder Umschalt + Zahl) und mit Zahl oder Schild zurückholen */
    truppBilden(nr) { const l = [...this.sel]; if (!l.length) return; if (!nr) { nr = 1; while (nr < 9 && this.trupp(nr).length) nr++; } for (const k in this.teams) if (+k !== nr) this.teams[k] = this.teams[k].filter(a => !this.sel.has(a)); this.teams[nr] = l; Ton.spiel('los'); Anzeige.meldung(`Squad ${nr}: ${l.length} ${l.length === 1 ? 'ant' : 'Ants'}. Call it back with the sign on the left${zeiger === 'mouse' ? ` or the ${nr} key` : ''}.`, false, 5); this.leiste(); },
    trupp(nr) { return (this.teams[nr] || []).filter(a => !a.tot && a.l > 0); },
    truppHolen(nr) { const l = this.trupp(nr); if (!l.length) return false; const jetzt = performance.now(), nochmal = this.truppAlt === nr && jetzt - this.truppT < 450; this.truppAlt = nr; this.truppT = jetzt; if (l.every(a => a.k !== 'arb') && this.nr >= 5) { this.truppSel = new Set(l); this.kampfAn('trupp'); } else this.waehle(l); if (nochmal) Steuer.zeige(l); return true; },
    /* Verletzte Kämpferinnen zum nächsten Nest oder Zweignest schicken */
    verletzte() { return this.heer(this.kampfModus || 'alle').filter(a => a.l < 75 && a.st !== 'nest'); },
    kampfAn(f = 'alle') {
      const l = this.heer(f); if (!l.length) { Ton.spiel('nein'); return Anzeige.meldung(this.hatBau('soldat') ? 'You have none yet. Tap your soldier chamber and raise some.' : 'You have no fighters yet. Build a soldier chamber, they grow up there.', true, 6); }
      if (this.modus) this.setzeModus(null); this.selNest = false; this.selBau = null; this.bauListe = false; const neu = !this.kampfModus; this.kampfModus = f; this.sel = new Set(l); document.body.classList.add('kampf'); Ton.spiel(neu ? 'los' : 'tipp'); if (neu && !this.erst.kampfmodus) { this.erst.kampfmodus = 1; Anzeige.meldung('Fight mode: tap an enemy or the place where your army should go.', false, 7); } this.leiste();
    },
    kampfAus() { if (!this.kampfModus) return; this.kampfModus = null; document.body.classList.remove('kampf'); },
    /* Wer uns gefährlich wird, zuerst; sonst das Nächste, am Ende fremde Nester */
    naechsterFeind() {
      const H = this.heer(this.kampfModus || 'alle'); if (!H.length) return null; let x = 0, y = 0; for (const a of H) { x += a.x; y += a.y; } x /= H.length; y /= H.length; let b = null, bw = 1e9;
      for (const f of Sicht.gegner(this)) { if (f.st === 'weg' || f.hp <= 0 || f.h > 60) continue; const d = Math.hypot(f.x - x, f.y - y), nah = Math.min(...this.basen().map(q => Math.hypot(f.x - q.x, f.y - q.y))), w = d + (f.art === 'feindnest' ? 6000 : 0) + (f.art === 'sammler' ? 1500 : 0) + (f.art === 'spinne' && nah > 700 ? 1200 : 0) + (JAGD[f.art] ? 4000 : 0) - (nah < 450 && !JAGD[f.art] ? 2500 : 0) - (f.spieler ? 1500 : 0); if (w < bw) { bw = w; b = f; } } return b;
    },
    kampfBefehl(z) { const l = this.heer(this.kampfModus); if (!l.length) return; const tr = this.ordne(l, z); if (tr) tr.breit = Math.max(60, Math.sqrt(l.length) * 15); return tr; },
    waehle(...a) { this.kampfAus(); return alt.waehle.apply(this, a); }, abwaehlen() { this.kampfAus(); return alt.abwaehlen.call(this); }, beginne(l) { this.kampfAus(); return alt.beginne.call(this, l); },
    waehleRahmen(r, dazu) { alt.rahmen.call(this, r, dazu); /* Rahmen um Arbeiterinnen und Kämpferinnen: wie gewohnt alle */ },
    tipp(px, py, doppelt, maus, dazu) {
      if (this.kampfModus && dazu) { const s = this.sel; this.kampfAus(); this.sel = s; } if (!this.kampfModus || this.modus) return alt.tipp.call(this, px, py, doppelt, maus, dazu); const [x, y] = welt(px, py); if (!(x > 0 && y > 0 && x < this.W && y < this.H)) return; if (Math.hypot(x - this.nest.x, y - this.nest.y) < Math.max(56, 24 / cam.z)) return this.tu('k_heim');
      /* Beim Zielen auf Feinde darf man danebentippen */
      let f = this.gegnerBei(x, y); if (!f) { let bd = zeiger === 'mouse' ? 26 : 46; for (const q of this.gegner) { if (q.st === 'weg') continue; const p = schirm(q.x, q.y, 14), d = Math.hypot(p[0] - px, p[1] - py); if (!(p[2] >= 1) && d < bd) { bd = d; f = q; } } } const p = this.schiebeRaus([x, y], 30); this.kampfBefehl(f ? { foe: f } : { x: p[0], y: p[1] });
    },
    rechts(px, py, danach) { if (this.kampfModus && !this.modus) return this.tipp(px, py, false, true, false); return alt.rechts.call(this, px, py, danach); },
    befehle() {
      if (this.modus) return alt.befehle.call(this); if (this.kampfModus) { const a = this.heer('kampf').length, s = this.heer('saeure').length, F = this.naechsterFeind(), b = [['k_alle', ICON.schwert, 'All', String(this.heer().length), this.kampfModus === 'alle' ? 'an' : '']]; if (a && s) b.push(['k_kampf', ICON.kiefer, 'Biters', String(a), this.kampfModus === 'kampf' ? 'an' : ''], ['k_saeure', ICON.spritz, 'Shooters', String(s), this.kampfModus === 'saeure' ? 'an' : '']); if (this.kampfModus === 'trupp') b.push(['k_trupp', ICON.rahmen, 'Squad', String(this.sel.size), 'an']); const v = this.verletzte().length; b.push(['k_angriff', ICON.fahne, 'Attack', F ? this.kurzFeind(F) : 'no enemy', F ? 'bereit' : 'arm'], ['k_duft', ICON.duft, 'Alarm Scent', this.duftPause > 0 ? `${Math.ceil(this.duftPause)} s` : 'ready', Duft.bereit(this) && F ? '' : 'arm'], ...(Griff.gross(F) ? [['k_griff', ICON.griff, 'Hold Tight', this.griffPause > 0 ? `${Math.ceil(this.griffPause)} s` : 'ready', this.griffPause > 0 ? 'arm' : '']] : []), ['k_heil', ICON.heil, 'Healing', v ? String(v) : '', v ? '' : 'arm'], ['k_schutz', ICON.schild, 'Protect', '', ''], ['k_heim', ICON.heim, 'Retreat', '', ''], ['k_aus', ICON.weg, 'Done', '', '']); return b; }
      const b = alt.befehle.call(this), i = b.findIndex(q => q[0] === 'bauen'); if (i >= 0 && !this.sel.size && !this.selNest && !this.selBau && !this.bauListe && this.lehre < 0 && (BAUBAR[this.nr] || []).includes('soldat')) { const n = this.heer().length, F = n && this.gegner.some(f => f.st !== 'weg' && !['spinne', 'feindnest', 'sammler', 'marienkaefer'].includes(f.art) && !JAGD[f.art] && (!f.ki || f.spieler)); if (n) b.splice(i + 1, 0, ['kampfmodus', ICON.schwert, 'Fight', String(n), F ? 'bereit' : '']); } if (this.sel.size && !this.modus && !this.selNest && !this.bauListe && this.lehre < 0) { const j = b.findIndex(q => q[0] === 'heim'); if (j >= 0 && this.sel.size > 1) b.splice(j, 0, ['trupp', ICON.rahmen, 'Squad', '', '']); } return b;
    },
    kurzFeind(f) { if (f.igel) return 'Hedgehog'; return f.ki ? f.ki.t.replace('The ', '') : (GEGNERTEXT[f.art] || ['enemy'])[0]; },
    tu(id) {
      switch (id) {
        case 'kampfmodus': case 'k_alle': Ton.start(); return this.kampfAn('alle'); case 'k_kampf': return this.kampfAn('kampf'); case 'k_saeure': return this.kampfAn('saeure'); case 'k_aus': return this.abwaehlen();
        case 'trupp': Ton.start(); return this.truppBilden(); case 'k_trupp': return; case 'k_heil': { const l = this.verletzte(); if (!l.length) { Ton.spiel('nein'); return Anzeige.meldung('Everyone is healthy.'); } this.heimRufen(l); return Anzeige.meldung(`${l.length} ${l.length === 1 ? 'injured ant goes' : 'injured ants go'} to the nearest nest. They recover quickly there.`, false, 5); }
        case 'k_duft': return Duft.los(this); case 'k_griff': return Griff.los(this);
        case 'k_heim': this.heimRufen(this.heer(this.kampfModus)); return this.leiste();
        case 'k_schutz': { const b = this.basen().map(q => [this.gegner.some(f => f.st !== 'weg' && Math.hypot(f.x - q.x, f.y - q.y) < 700) ? 0 : 1, q]).sort((a, c) => a[0] - c[0])[0][1], p = this.schiebeRaus([b.x, b.y + 135], 30); return this.kampfBefehl({ x: p[0], y: p[1] }); }
        case 'k_angriff': { const f = this.naechsterFeind(); if (!f) { Ton.spiel('nein'); return Anzeige.meldung('There is no enemy right now.'); } this.kampfBefehl({ foe: f }); const p = schirm(f.x, f.y); if (p[0] < 0 || p[1] < 0 || p[0] > vw || p[1] > vh) { cam.x = f.x; cam.y = f.y; this.grenzen(); } return; }
      } return alt.tu.call(this, id);
    },
    leiste() { if (this.kampfModus) { const l = this.heer(this.kampfModus); if (l.length) { this.sel = new Set(l); } else { const alle = this.heer(); if (alle.length) { this.kampfModus = 'alle'; this.sel = new Set(alle); } else { this.kampfAus(); this.sel = new Set(); } } } return alt.leiste.call(this); }
  });
}
/* ---------- Patrouille: Punkte reihum ablaufen und alles angreifen, was in die Quere kommt ---------- */
{
  const alt = { tipp: M2.tipp, tu: M2.tu, ordne: M2.ordne, heim: M2.heimRufen, steuerBild: M2.steuerBild, setzeModus: M2.setzeModus, beginne: M2.beginne, befehle: M2.befehle };
  let intern = false;
  Object.assign(M2, {
    patrouillen: [],
    beginne(l) { this.patrouillen = []; return alt.beginne.call(this, l); },
    /* Jeder andere Befehl beendet die Patrouille für diese Ameisen */
    patrRaus(l) { if (intern) return; for (const a of l) if (a.patr) { a.patr.leute.delete(a); a.patr = null; } this.patrouillen = this.patrouillen.filter(p => p.leute.size); },
    ordne(l, z, danach) { this.patrRaus(l); return alt.ordne.call(this, l, z, danach); }, heimRufen(l) { this.patrRaus(l); return alt.heim.call(this, l); },
    patrPunkt(x, y) {
      const l = this.heer(this.kampfModus || 'alle'); if (!l.length) return this.setzeModus(null); const q = this.schiebeRaus([x, y], 30); let p = this.patrNeu; if (!p) { this.patrRaus(l); p = this.patrNeu = { leute: new Set(l), punkte: [], i: 0, t: 0, uhr: 0 }; } if (p.punkte.length >= 8) { Ton.spiel('nein'); return this.modusText('They cannot remember more than 8 points.'); }
      p.punkte.push(q); this.marke(q[0], q[1], '#ff8a2a'); Ton.spiel('tipp'); if (p.punkte.length === 2) { for (const a of p.leute) a.patr = p; this.patrouillen.push(p); this.patrLos(p); } this.modusText(p.punkte.length < 2 ? 'Tap the second point.' : `${p.punkte.length} points. They are already walking. Another one? Otherwise press “Done”.`);
    },
    patrLos(p) { const l = [...p.leute], q = p.punkte[p.i], leise = this.leise; intern = true; this.leise = true; const tr = this.los(l, { x: q[0], y: q[1] }); this.leise = leise; intern = false; if (tr) { tr.breit = Math.max(45, Math.sqrt(l.length) * 12); tr.patr = p; } p.t = 0; p.lange = 0; },
    patrTakt(dt) {
      for (const p of this.patrouillen.slice()) { if ((p.uhr += dt) < .4) continue; const t = p.uhr; p.uhr = 0; for (const a of p.leute) if (a.tot || a.l <= 0) p.leute.delete(a); if (!p.leute.size) { this.patrouillen.splice(this.patrouillen.indexOf(p), 1); continue; }
        const l = [...p.leute], q = p.punkte[p.i]; if (l.some(a => a.st === 'kampf')) { p.t = 0; continue; } const fit = l.filter(a => a.st !== 'heil' && a.st !== 'zurueck'), da = fit.filter(a => Math.hypot(a.x - q[0], a.y - q[1]) < Math.max(120, Math.sqrt(l.length) * 16)).length; p.lange += t; if ((fit.length && da >= fit.length * .7 && (p.t += t) > 1.2) || p.lange > 90) { p.i = (p.i + 1) % p.punkte.length; this.patrLos(p); } }
    },
    setzeModus(m) { const p = this.patrNeu; if (this.modus === 'patrouille' && m !== 'patrouille') { this.patrNeu = null; if (p && p.punkte.length === 1) { /* nur ein Punkt: zwischen dort und dem jetzigen Ort */ let x = 0, y = 0; for (const a of p.leute) { x += a.x / p.leute.size; y += a.y / p.leute.size; } p.punkte.push(this.schiebeRaus([x, y], 30)); for (const a of p.leute) a.patr = p; this.patrouillen.push(p); this.patrLos(p); } } alt.setzeModus.call(this, m); if (m === 'patrouille') { this.patrNeu = null; this.modusText('Patrol: tap the first point.'); } },
    tipp(px, py, doppelt, maus, dazu) { if (this.modus !== 'patrouille') return alt.tipp.call(this, px, py, doppelt, maus, dazu); const [x, y] = welt(px, py); if (x > 0 && y > 0 && x < this.W && y < this.H) this.patrPunkt(x, y); },
    befehle() { const b = alt.befehle.call(this); if (this.kampfModus && !this.modus) { const i = b.findIndex(q => q[0] === 'k_schutz'), an = this.heer(this.kampfModus).some(a => a.patr); if (i >= 0) b.splice(i, 0, ['k_patr', ICON.patrouille, 'Patrol', '', an ? 'an' : '']); } return b; },
    tu(id) { if (id === 'k_patr') return this.setzeModus('patrouille'); return alt.tu.call(this, id); },
    steuerBild() {
      const s = new Set(); if (this.patrNeu) s.add(this.patrNeu); if (this.sel.size < 700) for (const a of this.sel) if (a.patr) s.add(a.patr); for (const p of s) { const q = p.punkte.map(k => schirm(k[0], k[1], 6)); g.lineJoin = g.lineCap = 'round'; for (const [w, f] of [[7, '#2b1a17'], [3.5, '#ff9d3f']]) { g.lineWidth = w; g.strokeStyle = f; g.setLineDash([12, 11]); g.lineDashOffset = -uhr * 24; g.beginPath(); q.forEach((k, i) => i ? g.lineTo(k[0], k[1]) : g.moveTo(k[0], k[1])); if (q.length > 2) g.closePath(); g.stroke(); } g.setLineDash([]); q.forEach((k, i) => { if (k[2] >= 1) return; g.fillStyle = '#2b1a17'; oval(g, k[0], k[1], 16, 16); g.fillStyle = i === p.i ? '#ff9d3f' : '#fffdf4'; oval(g, k[0], k[1], 13, 13); g.fillStyle = '#2b1a17'; g.font = '400 17px Lilita, sans-serif'; g.textAlign = 'center'; g.fillText(i + 1, k[0], k[1] + 6); }); } return alt.steuerBild.call(this);
    }
  });
  ICON.patrouille = svg('<path d="M4 9c0-4 14-4 16 0M20 9l1-4M20 9l-4-.5M20 15c0 4-14 4-16 0M4 15l-1 4M4 15l4 .500"/><circle cx="12" cy="12" r="1.800" fill="#ff9d3f"/>');
}
