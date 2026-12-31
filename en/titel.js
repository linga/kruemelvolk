/* Erzeugt aus titel.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* ================= Titelbildschirm ================= */
const Titel = {
  auf() {
    if (typeof OHNE_TITEL !== 'undefined') return; const e = $('#titel'); e.hidden = false; $('#menue').inert = true; /* Tab-Taste soll nicht ins verdeckte Menü springen */ const k = e.querySelector('.knoepfe'); k.innerHTML = ''; const b = (icon, t, x, f, kl = '') => knopf(k, `${icon}<span>${t}<small>${x}</small></span>`, () => { this.zu(); f(); }, kl);
    Stadt.neueZeit(stand.stadt); const S0 = stand.stadt, F0 = stand.freiStand, neu = Kampagne.geschafft(); let haupt = false;
    if (S0) { b(ICON.los, 'Continue', `Ant City: day ${Math.floor(S0.t / TAG) + 1}, ${S0.volk} ants`, () => starte(9), 'haupt'); haupt = true; } else if (F0) { b(ICON.los, 'Continue', `Free Play: ${F0.volk} ants`, () => { Frei.laden = true; starte(8); }, 'haupt'); haupt = true; }
    b(ICON.flagge, neu ? 'Campaign' : 'Start the Adventure', neu ? `${neu} of ${Kampagne.folge().length} missions completed` : 'A story through a whole ant year', () => { if (neu) return; if (!stand.film && typeof Schau !== 'undefined' && Schau.geht() && !matchMedia('(prefers-reduced-motion:reduce)').matches) Schau.film(() => einleitung(0)); else einleitung(0); }, haupt ? '' : 'haupt'); b(ICON.stadt, 'Ant City', S0 ? 'New city or keep building' : 'Build in peace, as big as you like', () => Stadt.wahl()); b(ICON.schwert, 'Free Play', 'Against up to three computer colonies', () => Frei.wahl()); b(ICON.kopf, 'Puzzles', 'Short challenges, a new one every day', () => { Knobel.vomTitel = true; Knobel.auf(); });
    const f = e.querySelector('.fuss'); f.innerHTML = `<span>Humpert Games · Version ${self.KV_VERSION}</span><span></span>`; const r = f.lastChild; if (typeof App !== 'undefined' && App.neu) knopf(r, ICON.hoch, () => location.reload(), 'neu', 'Load New Version'); knopf(r, ICON.buch, () => buch(), '', 'Field Guide'); tonKnopf(r); knopf(r, '<b>DE</b>', () => App.sprache(), 'sprache', 'Auf Deutsch wechseln'); knopf(r, ICON.mehr, () => App.mehr(), '', 'More: graphics, saved games, about the game');
  },
  zu() { $('#titel').hidden = true; $('#menue').inert = false; }, offen() { return !$('#titel').hidden; }
};
ICON.flagge = svg('<path d="M5 21V3" /><path d="M5 4c5-3 8 2 14 0v9c-6 2-9-3-14 0z" fill="#ff7a4a"/>');
{ const alt = starte; starte = function (...a) { Titel.zu(); return alt(...a); }; }
/* Fenster vom Titel aus: Wer nichts wählt, landet wieder beim Titel */
{ const e = $('#fuss'); const alt = menue; menue = function () { alt(); if (!Titel.offen()) knopf(e, ICON.heim, () => Titel.auf(), '', 'To Title Screen'); }; menue(); Titel.auf(); }
