/* Erzeugt aus kampagne.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* ================= Kampagne: fünf Kapitel, eine Geschichte =================
   Nummern sind fest (Speicherstand), die Reihenfolge steht nur hier. 0 bis 7 sind die ersten acht Missionen, ab 10 kommen die neuen (geschichte.js). */
ICON.keim = svg('<path d="M12 21v-9M12 13c-1-5-5-6-8-6 0 5 3 7 8 6zM12 11c1-4 4-6 8-6 0 5-3 7-8 6z" fill="#9ccc4a"/>'); ICON.korn = svg('<path d="M12 21V8"/><path d="M12 8c-3-1-3-4 0-6 3 2 3 5 0 6zM12 13c-4 0-5-3-4-5 3 0 4 2 4 5zM12 13c4 0 5-3 4-5-3 0-4 2-4 5zM12 18c-4 0-5-3-4-5 3 0 4 2 4 5zM12 18c4 0 5-3 4-5-3 0-4 2-4 5z" fill="#ffca5c"/>'); ICON.blatt2 = svg('<path d="M4 20C4 9 11 4 20 4c0 10-5 16-13 15M4 20c3-6 6-9 11-11" fill="#f08a3c"/>');
const KAPITEL = [
  { t: 'Spring', icon: 'keim', x: 'A Colony Begins', m: [0, 1, 2, 10, 15] },
  { t: 'Summer', icon: 'sonne2', x: 'Sweets and Dangers', m: [3, 16, 11, 4, 12] },
  { t: 'Late Summer', icon: 'korn', x: 'Strange Neighbours', m: [5, 13, 17, 6] },
  { t: 'Autumn', icon: 'blatt2', x: 'Two Queens', m: [18, 14, 7] },
  { t: 'A New Year', icon: 'keim', x: 'Ida’s Story', m: [19, 21, 22] }
];
const Kampagne = {
  folge: () => KAPITEL.flatMap(k => k.m).filter(i => MISSIONEN[i]),
  platz(i) { return this.folge().indexOf(i) + 1; },
  naechste(i) { const l = this.folge(); return l[l.indexOf(i) + 1]; },
  geschafft() { return this.folge().filter(i => stand.sterne[i]).length; },
  dran() { const l = this.folge(), z = l.map(i => !!stand.sterne[i]).lastIndexOf(true); return l.slice(z + 1).find(i => !stand.sterne[i]) ?? l.find(i => !stand.sterne[i]); },
  baue() {
    const e = $('#raeume'), dran = this.dran(), rolle = e.scrollTop; e.innerHTML = ''; let z = null;
    for (const k of KAPITEL) {
      const m = k.m.filter(i => MISSIONEN[i]); if (!m.length) continue; const d = document.createElement('section'); d.className = 'kapitel'; d.innerHTML = `<h3>${ICON[k.icon]}${k.t}<small>${m.reduce((s, i) => s + (stand.sterne[i] || 0), 0)} of ${m.length * 3} stars</small></h3>`; e.append(d);
      for (const i of m) { const n = stand.sterne[i] || 0, b = knopf(d, `<span class="foto" style="background-image:url(bilder/m${i}.webp)"></span><span class="zl"><b>${this.platz(i)}</b><span>${MISSIONEN[i].t}</span><span class="kl">${[0, 1, 2].map(q => stern(q < n)).join('')}</span></span>`, () => einleitung(i), 'raum' + (i === dran ? ' dran' : '')); b.dataset.i = i; if (i >= 10 && !n) b.insertAdjacentHTML('beforeend', '<em>New</em>'); if (i === dran) z = b; }
    }
    if (rolle) e.scrollTop = rolle; else if (z && this.geschafft() && z.scrollIntoView) z.scrollIntoView({ block: 'nearest' });
  }
};
{ /* Schwierigkeit und die beiden anderen Spielarten stehen in einer Zeile */ const z = document.createElement('div'); z.className = 'menuezeile'; $('#raeume').before(z); z.append($('#stufen'), $('#freiKnopf')); const alt = menue; menue = function () { alt(); $('#menue h1').textContent = 'Campaign'; const p = $('#menue>p'); if (typeof Welt3D === 'undefined' || M2.d3) p.textContent = `An ant year with Queen Amara: ${Kampagne.geschafft()} of ${Kampagne.folge().length} missions completed`; Kampagne.baue(); }; }
/* Nebeneinanderliegende Auswahlknöpfe werden ein Schalter. Läuft, sobald das Fenster fertig gebaut ist. */
function schalter(b) { for (const d of b.querySelectorAll('.optreihe')) { const l = [...d.children].filter(q => q.tagName === 'BUTTON' && q.hasAttribute('aria-pressed')); if (l.length < 2 || l.length > 5) continue; const s = document.createElement('div'); s.className = 'seg'; l[0].before(s); s.append(...l); } }
{ const alt = fenster; fenster = function (...a) { const b = alt(...a); queueMicrotask(() => schalter(b)); return b; }; }
