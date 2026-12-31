/* Erzeugt aus nestplan.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* ================= Kammern selbst platzieren =================
   Freiwillig: Im Nest auf „Umbauen“ tippen, dann eine Kammer und danach den Platz, an den sie soll. Die beiden tauschen.
   Die zwei Plätze ganz oben sind warm. Liegt dort die Brutkammer, wächst die Brut etwas schneller. G.kammerFolge = Reihenfolge der Kammern von oben nach unten. */
const Nestplan = {
  WARM: .92, an: false, wahl: null,
  liste(G, l) { const f = G.kammerFolge; if (!f || !f.length) return l; return [...f.filter(k => l.includes(k)), ...l.filter(k => !f.includes(k))]; },
  warm(G) { return !!(G.kammerFolge && G.kammerFolge.length && (G.kammer.brut || 0) > 0 && G.kammerListe().slice(0, 2).includes('brut')); },
  schalte(an) { this.an = an; this.wahl = null; const e = $('#innen'); e.classList.toggle('umbau', an); e.classList.remove('gefaltet'); Ton.spiel('tipp'); if (an) Innen.weit(); this.zeichen(); Innen.zeige(); },
  zeichen() { const l = M2.kammerListe(); for (const b of $('#innen').querySelectorAll('.kammer')) { const i = l.indexOf(b.dataset.k); b.classList.toggle('heb', this.an && this.wahl === b.dataset.k); b.classList.toggle('warm', this.an && (i === 0 || i === 1)); } },
  tipp(k) {
    if (k === 'nest') { Ton.spiel('nein'); return Innen.melde('The queen stays where she is.'); } if (!this.wahl || this.wahl === k) { this.wahl = this.wahl ? null : k; Ton.spiel('tipp'); this.zeichen(); return Innen.zeige(); }
    const l = M2.kammerListe(), a = l.indexOf(this.wahl), b = l.indexOf(k), vor = this.warm(M2); [l[a], l[b]] = [l[b], l[a]]; M2.kammerFolge = l; this.wahl = null; Ton.spiel('los');
    /* Alle ziehen mit ihrer Kammer um */
    Innen.grund = null; Innen.ordne(); for (const p of Innen.leute) { if (!p.ort) continue; const q = Innen.r.find(q => q.k === p.ort.k) || Innen.r[0]; p.ort = q; if (p.a) { p.nach = undefined; p.dann = null; p.weg = [Innen.platz(q)]; p.eile = 0; } else p.fort = true; } if (!vor && this.warm(M2)) Innen.melde('It is nice and warm up here. The brood now grows 8% faster.'); this.zeichen(); Innen.zeige();
  },
  tafel(d) {
    const q = this.wahl && KAMMER[this.wahl]; d.innerHTML = `<p>${q ? `Where should the <strong>${q.t}</strong> go? Tap another chamber, then the two swap places.` : '<strong>Which chamber do you want to move?</strong> Tap it.'}</p><p><small>☀ It is warm here: brood grows 8% faster.</small></p><div class="wahl"></div>`; knopf(d.querySelector('.wahl'), 'Done', () => this.schalte(false), 'haupt');
  }
};
{
  const alt = { liste: M2.kammerListe, zeit: M2.brutZeit, beginne: M2.beginne, packe: Stadt.packe, ent: Stadt.entpacke, baue: Innen.baue, zeige: Innen.zeige, zu: Innen.zu, male: Innen.male, taste: Innen.taste };
  Object.assign(M2, { kammerListe() { return Nestplan.liste(this, alt.liste.call(this)); }, brutZeit() { return alt.zeit.call(this) * (Nestplan.warm(this) ? Nestplan.WARM : 1); }, beginne(...a) { this.kammerFolge = null; return alt.beginne.apply(this, a); } });
  Stadt.packe = function (G) { const s = alt.packe.call(this, G); return G.kammerFolge ? { ...s, folge: G.kammerFolge.slice() } : s; };
  Stadt.entpacke = function (G, s, f) { const r = alt.ent.call(this, G, s, f); G.kammerFolge = Array.isArray(s.folge) ? [...new Set(s.folge)].filter(k => typeof k === 'string' && hat(KAMMER, k)) : null; return r; };
  Object.assign(Innen, {
    baue() { Nestplan.an = false; Nestplan.wahl = null; $('#innen').classList.remove('umbau'); alt.baue.call(this); if (typeof Knobel !== 'undefined' && M2.nr === Knobel.NR) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'umbauen'; b.innerHTML = ICON.schaufel; b.setAttribute('aria-label', 'Rebuild: move chambers'); b.title = 'Rebuild'; b.onclick = () => Nestplan.schalte(!Nestplan.an); $('#innen .kopf').insertBefore(b, $('#innen .halt')); },
    zeige() { alt.zeige.call(this); if (Nestplan.an) Nestplan.tafel($('#innen .detail')); }, zu() { if (Nestplan.an) { Nestplan.an = false; $('#innen').classList.remove('umbau'); } alt.zu.call(this); },
    taste(e) { if (Nestplan.an && e.key === 'Escape') { Nestplan.schalte(false); return true; } return alt.taste.call(this, e); }
  });
  $('#innen').addEventListener('click', e => { if (!Nestplan.an) return; const b = e.target.closest('.kammer'); if (!b) return; e.stopPropagation(); e.preventDefault(); if (Innen.zog && performance.now() - Innen.zog < 350 && e.detail) return; Nestplan.tipp(b.dataset.k); }, true);
}
