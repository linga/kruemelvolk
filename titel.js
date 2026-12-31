'use strict';
/* ================= Titelbildschirm ================= */
const Titel = {
  auf() {
    if (typeof OHNE_TITEL !== 'undefined') return; const e = $('#titel'); e.hidden = false; $('#menue').inert = true; /* Tab-Taste soll nicht ins verdeckte Menü springen */ const k = e.querySelector('.knoepfe'); k.innerHTML = ''; const b = (icon, t, x, f, kl = '') => knopf(k, `${icon}<span>${t}<small>${x}</small></span>`, () => { this.zu(); f(); }, kl);
    Stadt.neueZeit(stand.stadt); const S0 = stand.stadt, F0 = stand.freiStand, neu = Kampagne.geschafft(); let haupt = false;
    if (S0) { b(ICON.los, 'Weiterspielen', `Ameisenstadt: Tag ${Math.floor(S0.t / TAG) + 1}, ${S0.volk} Ameisen`, () => starte(9), 'haupt'); haupt = true; } else if (F0) { b(ICON.los, 'Weiterspielen', `Freies Spiel: ${F0.volk} Ameisen`, () => { Frei.laden = true; starte(8); }, 'haupt'); haupt = true; }
    b(ICON.flagge, neu ? 'Kampagne' : 'Abenteuer starten', neu ? `${neu} von ${Kampagne.folge().length} Missionen geschafft` : 'Eine Geschichte durch ein ganzes Ameisenjahr', () => { if (neu) return; if (!stand.film && typeof Schau !== 'undefined' && Schau.geht() && !matchMedia('(prefers-reduced-motion:reduce)').matches) Schau.film(() => einleitung(0)); else einleitung(0); }, haupt ? '' : 'haupt'); b(ICON.stadt, 'Ameisenstadt', S0 ? 'Neue Stadt oder weiterbauen' : 'Bau in Ruhe, so groß du willst', () => Stadt.wahl()); b(ICON.schwert, 'Freies Spiel', 'Gegen bis zu drei Computervölker', () => Frei.wahl()); b(ICON.kopf, 'Knobeln', 'Kurze Aufgaben, jeden Tag eine neue', () => { Knobel.vomTitel = true; Knobel.auf(); });
    const f = e.querySelector('.fuss'); f.innerHTML = `<span>Humpert Games · Version ${self.KV_VERSION}</span><span></span>`; const r = f.lastChild; if (typeof App !== 'undefined' && App.neu) knopf(r, ICON.hoch, () => location.reload(), 'neu', 'Neue Version laden'); knopf(r, ICON.buch, () => buch(), '', 'Forscherbuch'); tonKnopf(r); knopf(r, '<b>EN</b>', () => App.sprache(), 'sprache', 'Switch to English'); knopf(r, ICON.mehr, () => App.mehr(), '', 'Mehr: Grafik, Spielstand, Über das Spiel');
  },
  zu() { $('#titel').hidden = true; $('#menue').inert = false; }, offen() { return !$('#titel').hidden; }
};
ICON.flagge = svg('<path d="M5 21V3" /><path d="M5 4c5-3 8 2 14 0v9c-6 2-9-3-14 0z" fill="#ff7a4a"/>');
{ const alt = starte; starte = function (...a) { Titel.zu(); return alt(...a); }; }
/* Fenster vom Titel aus: Wer nichts wählt, landet wieder beim Titel */
{ const e = $('#fuss'); const alt = menue; menue = function () { alt(); if (!Titel.offen()) knopf(e, ICON.heim, () => Titel.auf(), '', 'Zum Titelbild'); }; menue(); Titel.auf(); }
