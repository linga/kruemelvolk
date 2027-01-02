/* Erzeugt aus abwehr.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* ================= Abwehr: alles stehen und liegen lassen und angreifen =================
   Bei Gefahr erscheint über der Leiste ein Knopf. Ist nichts ausgewählt, kommen Kämpferinnen und die nächsten Arbeiterinnen, gerade so viele wie nötig.
   Sind Ameisen ausgewählt, greifen genau diese an. Getragenes Futter bleibt liegen. Nach dem Kampf geht jede von allein an ihre alte Arbeit zurück. */
{
  const alt = { ordne: M2.ordne, heim: M2.heimRufen, beginne: M2.beginne, zusatz: M2.zusatz, befehl: M2.befehl };
  let intern = false;
  Object.assign(M2, {
    beginne(l) { this.abwehrT = 0; this.abwehrZahl = 0; const e = $('#abwehr'); if (e) e.hidden = true; return alt.beginne.call(this, l); },
    /* Gegen wen? Zuerst, wer schon kämpft oder nah am Nest ist. Über den Specht hilft nur Weglaufen, außer am Ende von Mission 8. */
    abwehrZiel() {
      if (this.lehre >= 0 || this.fertig) return null; let b = null, bw = 1e9; for (const f of this.gegner) { if (f.h > 60 || (f.art === 'specht' && !f.finale)) continue; const s = Alarm.gefahr(this, f); if (!s) continue; const d = Math.min(...this.basen().map(q => Math.hypot(q.x - f.x, q.y - f.y))), w = d - s * 1000 + Math.min(1, this.dabei(f).length / this.abwehrBraucht(f)) * 900; if (w < bw) { bw = w; b = f; } } return b;
    },
    dabei(f) { return this.ameisen.filter(a => a.foe === f || (!a.foe && (a.neu ? a.neu.foe === f : a.tr && !a.tr.tot && a.tr.foe === f))); },
    /* So viele Arbeiterinnen besiegen ihn ungefähr in zwölf Sekunden */
    abwehrBraucht(f) { const w = this.werte('arb'), k = klein(f) ? w.kraft : w.gross; return clamp(Math.ceil(f.max / zaeh(f) / 9.6 / k), 10, 60); },
    abwehrWahl(f) {
      const kr = a => { const w = this.werte(a.k), arb = this.werte('arb'); return klein(f) ? w.kraft / arb.kraft : w.gross / arb.gross; }, brauch = this.abwehrBraucht(f), schon = this.dabei(f).reduce((u, a) => u + kr(a), 0); let fehlt = schon >= brauch ? brauch * .5 : brauch - schon;
      const weit = a => Math.hypot(a.x - f.x, a.y - f.y) - (a.k !== 'arb' ? 700 : 0) + (a.st === 'trag' ? 260 : 0), l = [], drin = new Set(this.dabei(f)), kampf = a => a.foe && a.foe.hp > 0;
      for (const a of this.ameisen.filter(a => !drin.has(a) && !a.tot && a.l > 35 && a.st !== 'heil' && !kampf(a) && Math.hypot(a.x - f.x, a.y - f.y) < 1700).sort((a, b) => weit(a) - weit(b))) { if (fehlt <= 0) break; l.push(a); fehlt -= kr(a); } return l;
    },
    /* Last ablegen: Das Stück bleibt liegen, die Trägerinnen holen es später */
    ablegen(a) {
      if (a.st !== 'trag') { a.last = null; return []; } const l = this.lasten.find(q => q.a.includes(a)); if (!l) return []; if (l.a.length > l.d.need) { /* Die anderen schaffen es auch ohne sie */ l.a.splice(l.a.indexOf(a), 1); a.vorher = l.tr.tot ? null : { z: l.tr.z, plan: [...l.tr.plan] }; a.st = 'wache'; a.t = 0; return [a]; } this.lasten.splice(this.lasten.indexOf(l), 1); const p = this.schiebeRaus([l.x, l.y], 30), tr = l.tr; let o = this.orte.find(q => q.art === l.art && lebt(q) && Math.hypot(q.x - p[0], q.y - p[1]) < 60); if (o) o.n++; else { o = { art: l.art, x: p[0], y: p[1], n: 1, d: l.d }; this.orte.push(o); }
      for (const b of l.a) { const plan = tr.tot ? [] : [tr.z, ...tr.plan]; b.vorher = { z: { ort: o }, plan: plan.filter(z => z.ort !== o) }; b.st = 'wache'; b.t = 0; } return l.a;
    },
    abwehr(f, leute = null) {
      const l0 = (leute || this.abwehrWahl(f)).filter(a => !a.tot && a.foe !== f); if (!l0.length) { Ton.spiel('nein'); Anzeige.meldung(leute ? 'These ants are already fighting.' : 'There is no healthy ant free here right now.', true, 4); return 0; }
      const gemerkt = new Map(), alle = new Set(l0); for (const a of l0) { if (alle.has(a) && a.st === 'trag') for (const b of this.ablegen(a)) { alle.add(b); gemerkt.set(b, b.vorher); } }
      for (const a of alle) { if (!gemerkt.has(a)) { const t = this.spurVon(a); if (a.patr) gemerkt.set(a, null); else if (t && !t.foe) gemerkt.set(a, { z: t.z, plan: [...t.plan] }); else gemerkt.set(a, a.vorher || null); a.last = null; } }
      const l = [...alle], leise = this.leise; intern = true; this.leise = true; this.marke(f.x, f.y, '#ff3b2a'); this.los(l, { foe: f }); this.leise = leise; intern = false; for (const a of l) { a.vorher = gemerkt.get(a); if (a.k === 'arb' || a.vorher) a.gerufen = f; } Ton.spiel('los'); return l.length;
    },
    /* Der Tipp auf einen Feind mit ausgewählten Ameisen wirkt genauso: sofort, und danach zurück an die Arbeit */
    ordne(l, z, danach) { if (!intern) { if (z.foe && !danach && z.foe.art !== 'feindnest') { l = l.filter(a => !a.tot && this.ameisen.includes(a)); for (const a of l) if (a.patr) this.patrRaus([a]); if (!l.length) return null; this.abwehr(z.foe, l); return this.spuren.find(t => !t.tot && t.foe === z.foe) || null; } if (!danach) for (const a of l) a.vorher = a.gerufen = null; } return alt.ordne.call(this, l, z, danach); },
    heimRufen(l) { for (const a of l) a.vorher = a.gerufen = null; return alt.heim.call(this, l); },
    abwehrTakt(dt) {
      if ((this.abwehrT -= dt) > 0) return; this.abwehrT = .3; const zurueck = new Map();
      for (const a of this.ameisen) {
        if (!a.gerufen) continue; const f = a.gerufen; if (this.gegner.includes(f) && f.st !== 'weg' && f.hp > 0 && (a.foe === f || (a.neu || a.tr))) { const t = this.spurVon(a); if (a.foe === f || (t && t.foe === f)) continue; }
        const t = this.spurVon(a); if (t && !t.foe) { if (!t.beute) a.vorher = a.gerufen = null; continue; } /* hat schon etwas Neues zu tun */
        if (a.st === 'trag' || a.st === 'heil' || a.st === 'kampf' || a.last || (t && t.foe)) continue; a.gerufen = null; const v = a.vorher; a.vorher = null; if (!v) continue; const plan = [v.z, ...v.plan].filter(z => this.gueltig(z)); if (!plan.length) continue; const q = plan[0], key = q.ort || q.posten || q.foe || q; if (!zurueck.has(key)) zurueck.set(key, { z: q, plan: plan.slice(1), l: [] }); zurueck.get(key).l.push(a);
      }
      const leise = this.leise; this.leise = true; for (const { z, plan, l } of zurueck.values()) { for (const a of l) if (a.st === 'marsch' || a.st === 'zurueck') a.tr = null; const neu = !this.spuren.some(t => !t.tot && (z.ort ? t.ort === z.ort : z.posten ? t.posten === z.posten : t.z === z)); const tr = this.los(l, z); if (neu && tr && !tr.plan.length) tr.plan = plan.slice(0, 5); } this.leise = leise;
      if (zurueck.size && !this.erst.abwehr) { this.erst.abwehr = 1; Anzeige.meldung('Done! Everyone goes back to work.', false, 5); }
    },
    /* Feind angetippt, aber alle haben zu tun: nicht fragen, sondern Hilfe holen */
    befehl(z) { if (z.foe && this.lehre < 0 && z.foe.art !== 'feindnest' && !this.freie(true) && Alarm.gefahr(this, z.foe)) { Abwehr.melde(this.abwehr(z.foe)); return; } return alt.befehl.call(this, z); },
    zusatz() { alt.zusatz.call(this); Abwehr.zeige(); }
  });
  const takt = M2.patrTakt; M2.patrTakt = function (dt) { takt.call(this, dt); this.abwehrTakt(dt); };
}
const Abwehr = {
  neu: 0, f: null,
  /* Diese Gefahr steht schon auf dem roten Knopf. Dann braucht sie kein zweites Schild. */
  zeigtAuf(q) { const f = this.f; return !!f && !$('#abwehr').hidden && (q.f === f || (f.nachtjaeger && q.f.nachtjaeger) || (q.name === Alarm.name(f) && Math.hypot(q.f.x - f.x, q.f.y - f.y) < 260)); },
  /* Pfeil im Knopf, wenn der Feind nicht im Bild ist */
  pfeil() { const f = this.f, i = $('#abwehr i'); if (!f || !i) return; const p = schirm(f.x, f.y, 10), da = !(p[2] >= 1) && p[0] > 0 && p[1] > 0 && p[0] < vw && p[1] < vh; if (i.hidden !== da) i.hidden = da; if (da) return; i.style.transform = `rotate(${Alarm.winkel(f).toFixed(2)}rad)`; },
  /* Ausgewählte greifen an, im Kampfmodus oder ohne Auswahl entscheidet das Volk */
  leute() { const l = M2.selNest || M2.selBau ? [] : [...M2.sel].filter(a => !a.tot && a.foe !== this.f); return l.length ? l : null; },
  los() { const f = M2.gegner.includes(this.f) ? this.f : M2.abwehrZiel(); if (!f) { Ton.spiel('nein'); return Anzeige.meldung('There is no enemy nearby right now.', false, 3); } const n = M2.abwehr(f, this.leute()); this.melde(n); this.neu = 0; M2.leiste(); },
  melde(n) { if (n) Anzeige.meldung(`${n} ${n === 1 ? 'ant drops' : 'ants drop'} everything and ${n === 1 ? 'greift' : 'greifen'}!`, false, 3); },
  zeige() {
    this.pfeil(); const j = performance.now(); if (j < this.neu) return; this.neu = j + 250; /* echte Zeit, damit es auch in der Pause stimmt */ const e = $('#abwehr'), G = M2; if (this.f && !G.gegner.includes(this.f)) this.f = null; const f = this.f = G.modus ? null : G.abwehrZiel(); if (e.hidden !== !f) e.hidden = !f; if (!f) return;
    const l = this.leute(), schon = G.dabei(f).length, t = l ? `${l.length} selected: attack!` : schon ? 'More Help!' : 'Attack!', x = (f.nachtjaeger && G.gegner.filter(q => q.nachtjaeger && !q.geht).length > 1 ? `${G.gegner.filter(q => q.nachtjaeger && !q.geht).length} night hunters` : Alarm.name(f)) + (schon ? `, ${schon} fighting` : ''), [b, s] = [e.querySelector('b'), e.querySelector('small')]; if (b.textContent !== t) b.textContent = t; if (s.textContent !== x) s.textContent = x; e.classList.toggle('ruhig', schon >= G.abwehrBraucht(f)); e.setAttribute('aria-label', `${t} Against: ${x}`);
  }
};
{ const e = $('#abwehr'); e.title = 'G key'; e.innerHTML = `${ICON.schwert}<span><b></b><small></small></span><i hidden></i>`; e.addEventListener('click', () => { if (szene === M2) { Ton.start(); Abwehr.los(); } }); const alt = Steuer.taste; Steuer.taste = function (ev) { if (ev.key.toLowerCase() === 'g' && !ev.ctrlKey && !ev.metaKey && !ev.repeat) { Abwehr.los(); return true; } return alt.call(this, ev); }; }
