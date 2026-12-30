'use strict';
/* ================= Ratgeber: Schritt für Schritt ins Freie Spiel =================
   Kein Fenster, keine Pause: Die Hinweiszeile sagt immer nur den nächsten Schritt, und der passende Knopf leuchtet.
   wenn = ab wann passt der Hinweis, ok = schon geschafft, css = Knopf. Jeder Schritt kommt je Gerät nur einmal, höchstens 45 Sekunden lang. */
const Ratgeber = {
  DAUER: 45, an: null, t: 0,
  plan: [
    { id: 'ei', t: 'Eiweiß macht neue Ameisen. Tippe auf „Ei“, sooft euer Eiweiß reicht.', wenn: G => G.eiweiss >= 2, ok: G => G.erst.ei, css: '[data-b=ei]' },
    { id: 'kund', t: 'Die dunkle Wiese kennt ihr noch nicht. Tippe hinein, dann läuft eine Kundschafterin hin.', wenn: G => Sicht.an(G) && G.freie() > 2, ok: G => G.erst.kund || !Sicht.an(G) },
    { id: 'zeit', t: 'Ihr habt genug für ein neues Zeitalter! Tippe auf „Nest“ und dann auf „Hügelzeit“.', wenn: G => { const [z, e] = G.preis(1); return G.stufe === 1 && G.zucker >= z && G.eiweiss >= e; }, ok: G => G.geplant() > 1, css: G => G.selNest ? '[data-b=stufe]' : '[data-b=nest]' },
    { id: 'soldat', t: 'Jetzt könnt ihr eine Soldatenkammer bauen. Tippe auf „Bauen“ und dann auf „Soldaten“.', wenn: G => G.stufe >= 2 && !G.bauGrund('soldat'), ok: G => G.posten.some(p => p.art === 'soldat'), css: G => G.bauListe ? '[data-b=bau_soldat]' : '[data-b=bauen]' },
    { id: 'heer', t: 'Die Soldatenkammer ist fertig. Tippe sie an und zieht Kampfameisen auf.', wenn: G => G.hatBau('soldat') && G.zucker >= KASTE.kampf.z && G.eiweiss >= KASTE.kampf.e, ok: G => G.heer().length > 0 || G.zucht.length > 0, css: '[data-b=kampf]' },
    { id: 'kampf', t: 'Ihr habt ein kleines Heer. Tippe auf „Kampf“, dann hört es auf euch.', wenn: G => G.heer().length >= 4, ok: G => G.erst.kampfmodus, css: '[data-b=kampfmodus]' },
    { id: 'sieg', t: 'So gewinnt ihr: Erobert das fremde Nest. Oder schickt je drei Ameisen auf drei Duftplätze und haltet sie.', wenn: G => Siege.an(G) && G.stufe >= 2 && G.t > 200, ok: G => Siege.mein(G) >= 3 },
    { id: 'duft', t: 'Unter „Bauen“ gibt es jetzt Düfte. Mit Stoppduft laufen eure Straßen um gefährliche Stellen herum.', wenn: G => G.stufe >= 3 && G.t > 300, ok: () => false }
  ],
  text(G) {
    if (G.nr !== 8 || G.fertig || !G.erst.spur || G.modus || G.kampfModus) return ''; const war = stand.rat = istObj(stand.rat) ? stand.rat : {}; let p = this.an;
    if (p && (p.ok(G) || uhr - this.t > this.DAUER)) { war[p.id] = 1; sichern(); p = this.an = null; this.pause = uhr + 6; }
    if (!p && uhr > (this.pause || 0)) for (const q of this.plan) { if (war[q.id]) continue; if (q.ok(G)) { war[q.id] = 1; continue; } if (q.wenn(G)) { p = this.an = q; this.t = uhr; break; } } return p ? p.t : '';
  },
  zeig(G) { if (Rundgang.i >= 0) return; const p = this.an, w = szene === G && G.nr === 8 && p && !G.kampfModus && (typeof p.css === 'function' ? p.css(G) : p.css), e = w && $('#aktionen').querySelector(w); for (const q of document.querySelectorAll('#aktionen .zeig')) if (q !== e) q.classList.remove('zeig'); if (e) e.classList.add('zeig'); }
};
{
  const h = FELD[8].hinweis; FELD[8].hinweis = function () { return Ratgeber.text(this) || h.call(this); };
  const an = M2.anzeige, bf = M2.befehle, bg = M2.beginne; M2.beginne = function (...q) { Ratgeber.an = null; Ratgeber.pause = 0; return bg.apply(this, q); }; M2.anzeige = function () { an.call(this); if (this.nr === 8) Ratgeber.zeig(this); };
  /* Bauliste: Was erst in zwei Zeitaltern kommt, steht noch nicht da. Düfte gibt es ab der Hügelzeit. */
  M2.befehle = function () { const b = bf.call(this); if (!this.bauListe || this.modus || (this.nr !== 8 && this.nr !== 9)) return b; return b.filter(([k]) => k.startsWith('duft_') ? this.stufe > 1 || this.nr === 9 : !k.startsWith('bau_') || BAU[k.slice(4)].stufe <= this.stufe + 1); };
  /* Startfenster: Volk, Gegner und Stufe zuerst, der Rest klappt auf */
  const neu = Frei.neu; Frei.neu = function () { neu.call(this); const e = $('#freiopt'); if (!e) return; const d = document.createElement('details'); d.className = 'mehropt'; d.innerHTML = '<summary>Mehr einstellen: Sieg, Karte, Landschaft</summary>'; const l = [...e.children].filter(q => q.classList.contains('optreihe') && !/^(Gegner|Stufe)$/.test(q.querySelector('b').textContent)), s = e.querySelector('p.stern'); d.append(...l, ...(s ? [s] : [])); e.append(d); };
}
