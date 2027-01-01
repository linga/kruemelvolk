/* Erzeugt aus sehen.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* ================= SEHEN UND LESEN =================
   Für alle: Zeichen und Muster sagen dasselbe wie die Farbe (Völker, Duftstraßen, richtig und falsch).
   Zum Einschalten: Farben, die auch bei Farbenblindheit verschieden aussehen (Blau und Orange statt Grün und Rot), und große Schrift.
   stand.sehen = { farben: 'natur' | 'klar', schrift: 'normal' | 'gross' } */
const Sehen = {
  opt() { const o = stand.sehen; return istObj(o) ? o : {}; }, klar() { return this.opt().farben === 'klar'; }, gross() { return this.opt().schrift === 'gross'; },
  /* Fester Grundton → gut unterscheidbarer Ton. Helles Grün wird helles Blau, dunkles Grün dunkles Blau, Rot wird Orange. */
  TON: { '#7ddc4a': '#4db3ff', '#8fe05a': '#4db3ff', '#7fc23a': '#4db3ff', '#7fb52e': '#4db3ff', '#eaffd0': '#d6ecff', '#bfe6a0': '#a5d3ff', '#4c9a22': '#0a6fc2', '#3d7a1c': '#0a5ea8', '#2f6b18': '#0a5ea8', '#2e6b12': '#0a5ea8', '#2f9a2f': '#0a6fc2', '#3fae2a': '#1f8ae0', '#ff4d3d': '#ff8a00', '#c22a1e': '#c85200', '#b3261e': '#a84300', '#d8321e': '#e06a00', '#d1382a': '#c85200', '#b0301c': '#d55e00', '#d11': '#e06a00', '#ff3b2a': '#ff7a00', 'rgba(226,40,24,': 'rgba(240,120,0,', 'rgba(255,58,32,': 'rgba(255,125,0,', 'rgba(230,20,10,': 'rgba(220,100,0,', '#c4210f': '#c25200', '#e0140a': '#e06a00', '#e0391d': '#e06a00', '#e0186b': '#d95f00', '#ff9db8': '#ffcf8a', '#7fe0d6': '#a9d6ff', '#7a0d0d': '#6b2c00', 'rgba(60,140,40,': 'rgba(10,95,180,', 'rgba(150,15,15,': 'rgba(190,75,0,', 'rgba(255,100,80,': 'rgba(255,140,30,', 'rgba(150,225,95,': 'rgba(90,175,255,', 'rgba(200,255,160,': 'rgba(150,205,255,', 'rgba(215,245,190,': 'rgba(170,215,255,', 'rgba(140,200,60,': 'rgba(60,150,240,', 'rgba(200,30,16,': 'rgba(220,100,0,', 'rgba(200,30,30,': 'rgba(220,100,0,' },
  ton(f) { if (typeof f !== 'string') return f; if (f[0] === '#') return this.TON[f] || f; if (f.startsWith('rgba(')) { const i = f.lastIndexOf(',') + 1, n = this.TON[f.slice(0, i)]; return n ? n + f.slice(i) : f; } return f; },
  /* Zeichenflächen: übersetzt Farben und Schriftgrößen beim Setzen. Ohne Schalter bleibt alles, wie der Browser es liefert. */
  flaeche(c) {
    const P = CanvasRenderingContext2D.prototype; for (const k of ['fillStyle', 'strokeStyle', 'font']) { delete c[k]; const d = Object.getOwnPropertyDescriptor(P, k); if (!d || !(k === 'font' ? this.gross() : this.klar())) continue; Object.defineProperty(c, k, { configurable: true, get() { return d.get.call(c); }, set: k === 'font' ? v => d.set.call(c, v.replace(/([\d.]+)px/, (m, n) => (n > 24 ? n : n * (/Andika/.test(v) ? 1.2 : 1.12)) + 'px')) : v => d.set.call(c, this.ton(v)) }); }
  },
  VOLK: { Angreifer: ['#cf2f1f', '#d55e00'], Sammler: ['#d99a00', '#ffe23d'], Schlaue: ['#2f6fd0', '#0a6fc2'] },
  volk(k) { const v = this.VOLK[k.art]; if (v) k.f = v[+this.klar()]; else k.f = { '#cf2f1f': '#d55e00' }[k.f] && this.klar() ? '#d55e00' : k.f === '#d55e00' && !this.klar() ? '#cf2f1f' : k.f; },
  /* Alles auf die gewählten Farben umstellen, auch mitten im Spiel */
  setze() {
    const an = this.klar(), b = document.body.classList; b.toggle('klar', an); b.toggle('gross', this.gross()); const vor = { ...FARBE }; Object.assign(FARBE, an ? { zucker: '#d95f00', eiweiss: '#0a6fc2', wache: '#5a4a42', rot: '#d55e00', angriff: '#a84300' } : { zucker: '#e0186b', eiweiss: '#00827c', wache: '#d96a00', rot: '#cf2f1f', angriff: '#c22a1e' });
    for (const [k, f] of [['zucker', 'zucker'], ['eiweiss', 'eiweiss'], ['wache', 'wache'], ['kampf', 'angriff']]) ARTBILD[k][2] = FARBE[f];
    for (const c of [g, $('#mini').getContext('2d'), $('#wetter').getContext('2d')]) this.flaeche(c); if (M2.leiste && szene === M2) { M2.gruppenKey = M2.leisteKey = ''; M2.leiste(); } for (const k of VOELKER) this.volk(k); for (const k of M2.ki || []) this.volk(k);
    for (const t of M2.spuren || []) for (const k in vor) if (t.f === vor[k]) { t.f = FARBE[k]; t.v++; break; }
  },
  /* Zeichen der Völker: Dreieck, Quadrat, Raute. So erkennt man sie auch ohne Farbe. */
  zeichen(c, x, y, r, k, rand = 2) {
    c.beginPath(); if (k.art === 'Sammler') c.rect(x - r * .85, y - r * .85, r * 1.7, r * 1.7); else if (k.art === 'Schlaue') { c.moveTo(x, y - r * 1.2); c.lineTo(x + r * 1.1, y); c.lineTo(x, y + r * 1.2); c.lineTo(x - r * 1.1, y); c.closePath(); } else { c.moveTo(x, y - r * 1.1); c.lineTo(x + r * 1.1, y + r * .85); c.lineTo(x - r * 1.1, y + r * .85); c.closePath(); }
    if (rand) { c.lineJoin = 'round'; c.lineWidth = rand * 2; c.strokeStyle = '#fffdf4'; c.stroke(); } c.fillStyle = k.f || FARBE.rot; c.fill();
  },
  /* Haken oder Kreuz auf einem runden Schild */
  urteil(x, y, r, gut, c = g) { c.save(); c.fillStyle = '#fffdf4'; oval(c, x, y, r + 2, r + 2); c.fillStyle = gut ? '#3d7a1c' : '#b3261e'; oval(c, x, y, r, r); c.strokeStyle = '#fff'; c.lineWidth = r * .32; c.lineCap = c.lineJoin = 'round'; c.beginPath(); if (gut) { c.moveTo(x - r * .48, y + r * .02); c.lineTo(x - r * .1, y + r * .42); c.lineTo(x + r * .52, y - r * .4); } else { c.moveTo(x - r * .4, y - r * .4); c.lineTo(x + r * .4, y + r * .4); c.moveTo(x + r * .4, y - r * .4); c.lineTo(x - r * .4, y + r * .4); } c.stroke(); c.restore(); },
  trupps(G) { for (const f of Sicht.gegner(G)) if (f.ki && f.st !== 'weg' && (f.art === 'trupp' || f.art === 'sammler')) { const p = schirm(f.x, f.y, 62); if (p[2] < 1 && p[0] > -20 && p[1] > -20 && p[0] < vw + 20 && p[1] < vh + 20) this.zeichen(g, p[0], p[1] - (f.hp < f.max ? 18 : 2), 7, f.ki); } },
  fenster(zurueck) {
    const o = stand.sehen = Object.assign({ farben: 'natur', schrift: 'normal' }, this.opt()), b = fenster('<h2>Seeing and Reading</h2><div id="sehopt"></div>', [['Done', zurueck || null, 'haupt']]), e = b.querySelector('#sehopt'); Stadt.reihe(e, 'Colours', [['natur', 'Natural'], ['klar', 'Easy to tell apart']], o.farben, k => { o.farben = k; this.setze(); }); Stadt.reihe(e, 'Text', [['normal', 'Normal'], ['gross', 'Large']], o.schrift, k => { o.schrift = k; this.setze(); });
    const p = document.createElement('p'); p.className = 'regel'; p.textContent = '“Easy to tell apart” helps if red and green look similar to you: the game then uses blue and orange.'; e.append(p);
  }
};
{ const alt = starte; starte = function (...a) { const r = alt(...a); if (szene !== M2) $('#alarm').replaceChildren(); if (M2.ki) for (const k of M2.ki) Sehen.volk(k); return r; }; }
ICON.schrift = svg('<path d="M3 19L8.500 5h1L15 19M5 14.500h8"/><circle cx="18.500" cy="16" r="3"/><path d="M21.500 13v6"/>');
Sehen.setze();
