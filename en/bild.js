/* Erzeugt aus bild.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* Alle Grafiken werden hier gezeichnet. Teure Bilder entstehen einmal und werden danach nur noch kopiert. */
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
function zufall(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function leinwand(w, h, s, malen) {
  const c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s);
  const g = c.getContext('2d'); g.scale(s, s); malen(g); c.w = w; c.h = h; return c;
}
function oval(g, x, y, a, b, r = 0) { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); }
function linie(g, p, w, f) { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); }

const Bild = {};

/* Ameise von oben, Blick nach rechts */
function maleAmeise(g, ph) {
  g.lineCap = g.lineJoin = 'round';
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
    const w = Math.sin(ph + i * 2.1 + (s > 0 ? Math.PI : 0)) * 2.4, x = 1.6 - i * 2.2, ri = [5, -0.5, -5][i];
    linie(g, [x, s * 1.4, x + ri * 0.45 + w * 0.5, s * 5, x + ri + w, s * 8], 1, '#2a1b16');
  }
  linie(g, [9, -1, 12, -3.4, 15, -3 + Math.sin(ph) * 0.8], 0.9, '#2a1b16'); linie(g, [9, 1, 12, 3.4, 15, 3 - Math.sin(ph) * 0.8], 0.9, '#2a1b16');
  g.fillStyle = '#2b1a17'; oval(g, -7, 0, 5.6, 3.9); oval(g, 0.6, 0, 3.6, 2.3); oval(g, 7, 0, 3.4, 3);
  g.fillStyle = 'rgba(255,220,190,.38)'; oval(g, -8, -1.4, 2.6, 1); oval(g, 7, -1.2, 1.4, 0.7);
  g.fillStyle = 'rgba(255,220,190,.16)'; g.fillRect(-9.2, -3, 0.8, 6); g.fillRect(-6, -3.4, 0.8, 6.8);
}
/* Königin und Töchter von der Seite, mit Gesicht */
function maleSeite(g, ph, k) {
  g.lineCap = g.lineJoin = 'round'; const d = '#33201b';
  for (let i = 0; i < 3; i++) { const w = Math.sin(ph + i * 2.1) * 2.5, x = 3 - i * 3; linie(g, [x, 2, x + [4, 0, -4][i], 5, x + [6, 0, -6][i] + w, 12], 1.6, d); }
  linie(g, [13, -5, 16, -11, 21, -10 + Math.sin(ph) * 1], 1.2, d); linie(g, [12, -5, 13, -12, 17, -14], 1.2, d);
  g.fillStyle = '#4a2c22'; oval(g, k ? -13 : -9, 0, k ? 12 : 7.5, k ? 7.6 : 5, 0.08);
  g.strokeStyle = 'rgba(255,205,160,.28)'; g.lineWidth = 1.2;
  for (const x of k ? [-19, -14, -9] : [-12, -8]) { g.beginPath(); g.ellipse(x, 0, 2, k ? 6.4 : 4, 0, -1.3, 1.3); g.stroke(); }
  g.fillStyle = '#5b3527'; oval(g, 1.5, -1, k ? 7 : 5, k ? 5.4 : 3.6); g.fillStyle = '#6b3f2d'; oval(g, 12, -1.5, 6, 5.4);
  g.fillStyle = 'rgba(255,225,195,.3)'; oval(g, k ? -15 : -10, -3.6, k ? 6 : 3.6, 1.5); oval(g, 11, -4.6, 2.8, 1);
  g.fillStyle = '#fff'; oval(g, 13.6, -2.4, 2.3, 2.6); g.fillStyle = '#1b0f0c'; oval(g, 14.3, -2.2, 1.2, 1.5);
  linie(g, [17, 1, 19.5, 2.6], 1.6, d); linie(g, [14, 2, 16.6, 1.6], 0.9, '#2a1512');
}
function maleKaefer(g, ph, tot) {
  g.lineCap = g.lineJoin = 'round';
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const w = tot ? 0 : Math.sin(ph + i * 2.1 + (s > 0 ? 3.1 : 0)) * 6, x = 12 - i * 13, r = [14, -3, -14][i]; linie(g, [x, s * 10, x + r * .4 + w * .5, s * 23, x + r + w, s * 34], 3, '#141b2e'); }
  linie(g, [38, -4, 50, -13, 60, -12], 2, '#141b2e'); linie(g, [38, 4, 50, 13, 60, 12], 2, '#141b2e');
  linie(g, [42, -5, 51, -2], 3.4, '#141b2e'); linie(g, [42, 5, 51, 2], 3.4, '#141b2e');
  g.fillStyle = '#22345e'; oval(g, -10, 0, 27, 17); g.fillStyle = '#2f4a86'; oval(g, -11, -7, 21, 6.5); g.fillStyle = '#1b294b'; oval(g, 21, 0, 10, 12); oval(g, 35, 0, 8, 8);
  linie(g, [14, 0, -36, 0], 1.6, '#10182c'); g.strokeStyle = 'rgba(160,200,255,.28)'; g.lineWidth = 1.2; for (const y of [-11, -6, 6, 11]) { g.beginPath(); g.moveTo(10, y); g.quadraticCurveTo(-10, y * 1.25, -30, y * .7); g.stroke(); }
  g.fillStyle = '#ffd9a0'; oval(g, 38, -5, 2, 2); oval(g, 38, 5, 2, 2);
}
function maleSpinne(g, ph) {
  g.lineCap = g.lineJoin = 'round';
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const w = Math.sin(ph + i * 1.7 + (s > 0 ? 3.1 : 0)) * 4, x = 12 - i * 6, r = [24, 9, -10, -24][i]; linie(g, [x, s * 8, x + r * .5 + w * .4, s * 25, x + r + w, s * 36], 5, '#5a3a2c'); linie(g, [x + r * .5 + w * .4, s * 25, x + r + w, s * 36], 2.4, '#e4c49a'); }
  g.fillStyle = '#7a4f39'; oval(g, -20, 0, 20, 16); g.fillStyle = '#e4c49a'; for (const [x, y] of [[-26, -6], [-26, 6], [-16, -7], [-16, 7]]) oval(g, x, y, 3.4, 2.4); oval(g, -32, 0, 3, 4);
  g.fillStyle = '#8f6046'; g.beginPath(); g.roundRect(-3, -14, 28, 28, 9); g.fill(); g.fillStyle = '#e4c49a'; g.fillRect(1, -13, 3, 26);
  for (const y of [-5.4, 5.4]) { g.fillStyle = '#0d0d12'; oval(g, 22, y, 5, 5); g.fillStyle = '#9fe8d8'; oval(g, 23.4, y - 1.6, 1.7, 1.7); } g.fillStyle = '#0d0d12'; oval(g, 16, -11, 2.4, 2.4); oval(g, 16, 11, 2.4, 2.4);
}
/* Weitere Hindernisse mit zwei Farben für die 2D-Ansicht. Sie ersetzen einen Teil der Steine und Kronkorken, Ort und Größe bleiben gleich, damit alte Karten passen. */
const NATUR = { zapfen: ['#7a4e2a', '#a87443'], eichel: ['#8a5a2c', '#c58d45'], walnuss: ['#b48350', '#d6ab74'], muenze: ['#c79a35', '#f0cc66'], knopf: ['#3d78c2', '#7fb0ec'], murmel: ['#3aa394', '#a4ece0'], wuerfel: ['#e9e4d8', '#ffffff'], pilz: ['#c5341f', '#ea6a50'], haus: ['#b8743a', '#e0a868'], moos: ['#4f7a2a', '#7fae45'], kastanie: ['#5e2c14', '#9a532b'], loewenzahn: ['#5f8d2f', '#ffd21f'], stumpf: ['#7d5a3a', '#d9b583'] };
function vielfalt(k) {
  const wo = { weg: ['muenze', 'knopf', 'murmel', 'wuerfel', 'walnuss', 'haus', 'zapfen', 'moos'], wiese: ['pilz', 'haus', 'loewenzahn', 'moos', 'zapfen', 'stumpf', 'pilz', 'eichel'], herbst: ['kastanie', 'eichel', 'zapfen', 'walnuss', 'pilz', 'stumpf', 'haus', 'moos'] }, grenze = k.land === 'weg' ? -1e9 : k.land === 'wiese' ? 1e9 : k.land === 'misch' ? k.W / 2 : k.W * .3;
  for (const h of k.hind) { if (h.art === 'pfuetze') continue; const z = Math.abs(Math.sin(h.x * 12.9898 + h.y * 78.233) * 43758.5453) % 1; const b = k.land === 'herbst' ? 'herbst' : h.x < grenze ? 'wiese' : 'weg'; if (z < (h.art === 'stein' ? .3 : b === 'weg' ? .28 : 0)) continue; const l = wo[b]; h.art = l[Math.floor(z * 997) % l.length]; } return k;
}
const FUTTER = {
  tote: { t: 'Dead Ant', art: 'eiweiss', r: 15, need: 1, wert: 1, d(g) { g.fillStyle = 'rgba(30,20,15,.22)'; oval(g, 1, 3, 15, 6); for (const [x, u] of [[-3, -6], [0, 0], [3, 6]]) for (const s of [-1, 1]) linie(g, [x, 0, x + u * .5, s * 5, x + u * .2, s * 8], 1.4, '#4a3a33'); g.fillStyle = '#4a3a33'; oval(g, -8, 0, 6, 4.4); oval(g, 0, 0, 3.2, 2.6); oval(g, 7, 0, 4, 3.4); } },
  eis: { t: 'Ice Cream Blob', art: 'zucker', r: 46, need: 1, wert: 1, d(g) { g.fillStyle = 'rgba(80,40,50,.22)'; oval(g, 3, 6, 44, 34); g.fillStyle = '#f79ab4'; for (const [x, y, a, b] of [[0, 0, 40, 28], [-26, 10, 16, 14], [24, -12, 20, 16], [14, 16, 18, 13]]) oval(g, x, y, a, b); g.fillStyle = '#ffc6d4'; oval(g, -6, -6, 24, 13); g.fillStyle = '#fff'; oval(g, -14, -11, 7, 3, -.4); g.fillStyle = '#c93660'; for (const [x, y] of [[8, 4], [-20, 5], [22, -10], [2, -13], [12, 17]]) oval(g, x, y, 2.6, 1.6, x); } },
  apfel: { t: 'Piece of Apple', art: 'zucker', r: 50, need: 1, wert: 1, d(g) { g.fillStyle = 'rgba(50,40,20,.25)'; oval(g, 3, 8, 48, 30); g.fillStyle = '#c8322f'; g.beginPath(); g.arc(0, -10, 46, 0.12, Math.PI - 0.12); g.fill(); g.fillStyle = '#fff1c4'; g.beginPath(); g.arc(0, -12, 39, 0.1, Math.PI - 0.1); g.fill(); g.fillStyle = '#6b3a1c'; oval(g, -9, 0, 3, 6, .4); oval(g, 9, 0, 3, 6, -.4); } },
  kirsche: { t: 'Ripe Cherry', art: 'zucker', r: 42, need: 1, wert: 1, d(g) { g.fillStyle = 'rgba(50,20,20,.25)'; oval(g, 3, 8, 34, 26); linie(g, [4, -18, 14, -44, 34, -54], 3, '#6f8f2f'); g.fillStyle = '#b3152f'; oval(g, 0, 0, 32, 30); g.fillStyle = '#e24a5c'; oval(g, -10, -11, 10, 7, -.6); g.fillStyle = '#ffb3a8'; oval(g, 12, 10, 10, 8); } },
  bonbon: { t: 'Sticky Sweet', art: 'zucker', r: 44, need: 1, wert: 1, d(g) { g.fillStyle = 'rgba(40,30,50,.25)'; oval(g, 2, 7, 40, 20); g.fillStyle = '#ffd35c'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 18, 0); g.lineTo(s * 44, -16); g.lineTo(s * 44, 16); g.fill(); } g.fillStyle = '#f7842c'; oval(g, 0, 0, 24, 19); g.fillStyle = '#ffe9b8'; oval(g, -6, -7, 9, 4, -.3); } },
  beere: { t: 'Blueberry', art: 'zucker', r: 20, need: 4, wert: 8, d(g) { g.fillStyle = 'rgba(30,30,60,.25)'; oval(g, 2, 4, 18, 14); g.fillStyle = '#3f4f9e'; oval(g, 0, 0, 16, 15); g.fillStyle = '#7f8fd0'; oval(g, -5, -6, 5, 3, -.5); g.fillStyle = '#232c63'; oval(g, 4, 2, 5, 4); } },
  krumen: { t: 'Cake Crumbs', art: 'zucker', r: 20, need: 4, wert: 8, d(g) { g.fillStyle = 'rgba(50,30,10,.25)'; oval(g, 2, 4, 18, 14); g.fillStyle = '#e9b45f'; g.beginPath(); [-16, -4, -7, -14, 7, -13, 16, -3, 13, 10, 0, 14, -13, 10].forEach((v, i, a) => { if (i % 2) g.lineTo(a[i - 1], v); }); g.fill(); g.fillStyle = '#c98a37'; for (const [x, y] of [[-6, -4], [5, -7], [7, 4], [-4, 7]]) oval(g, x, y, 2.6, 2); g.fillStyle = '#ffdf9d'; oval(g, -3, -8, 5, 2); } },
  fliege: { t: 'Dead Fly', art: 'eiweiss', r: 22, need: 4, wert: 6, d(g) { g.fillStyle = 'rgba(40,40,30,.22)'; oval(g, 1, 5, 20, 11); for (const x of [-7, 0, 7]) { linie(g, [x, 5, x - 3, 14, x + 2, 17], 1.4, '#20242c'); } g.fillStyle = '#39505c'; oval(g, -9, 0, 11, 8); g.fillStyle = '#46707a'; oval(g, -10, -3, 7, 3); g.fillStyle = '#2b3640'; oval(g, 4, 0, 7, 7); g.fillStyle = '#a5282c'; oval(g, 12, -4, 4, 4.4); oval(g, 12, 4, 4, 4.4); g.fillStyle = 'rgba(235,248,255,.66)'; oval(g, -8, -10, 15, 5, .35); oval(g, -8, 10, 15, 5, -.35); } },
  laeuse: { t: 'Aphid Herd', art: 'zucker', r: 52, need: 1, wert: 1, honig: true, d(g) { g.fillStyle = 'rgba(30,50,20,.25)'; oval(g, 3, 6, 54, 38); g.fillStyle = '#6fa336'; oval(g, 0, 0, 54, 38); g.fillStyle = '#86b944'; oval(g, 0, 0, 46, 30); linie(g, [-52, 0, 50, 0], 3, '#b9d879'); for (let i = 0; i < 12; i++) { g.fillStyle = '#b6ea62'; oval(g, Math.cos(i * 2.4) * Math.sqrt(i) * 11, Math.sin(i * 2.4) * Math.sqrt(i) * 7, 5, 4); } } },
  raupe: { t: 'Dead Caterpillar', art: 'eiweiss', r: 40, need: 12, wert: 24, d(g) { g.fillStyle = 'rgba(30,50,20,.25)'; oval(g, 0, 9, 42, 12); for (let i = 6; i >= 0; i--) { const x = -34 + i * 11, y = Math.sin(i * .9) * 5; g.fillStyle = i % 2 ? '#7fb63a' : '#98cc4c'; oval(g, x, y, 9.5, 11); g.fillStyle = '#f2dc4c'; oval(g, x, y - 4, 2.4, 2.4); } g.fillStyle = '#5f3b24'; oval(g, 39, -1, 8, 9); } },
  larve: { t: 'Larva', art: 'eiweiss', r: 26, need: 3, wert: 8, d(g) { g.fillStyle = 'rgba(50,40,20,.25)'; oval(g, 1, 5, 24, 12); for (let i = 0; i < 7; i++) { const w = 3.6 + i * .42; g.fillStyle = i % 2 ? '#fff3d6' : '#f0dcae'; oval(g, Math.cos(w) * 14, Math.sin(w) * 9 + 4, 7, 6.5); } g.fillStyle = '#a8602c'; oval(g, 15, -2, 5.5, 5); } },
  grille: { t: 'Dead Cricket', art: 'eiweiss', r: 30, need: 6, wert: 15, d(g) { g.fillStyle = 'rgba(30,30,20,.25)'; oval(g, 1, 6, 30, 10); g.fillStyle = '#6f8f2f'; oval(g, -4, 0, 25, 8); g.fillStyle = '#8fb340'; oval(g, 20, -2, 8, 7); linie(g, [-4, 0, -18, -17, -30, 9], 3, '#557021'); } },
  regenwurm: { t: 'Earthworm', art: 'eiweiss', r: 38, need: 10, wert: 28, d(g) { g.fillStyle = 'rgba(50,20,20,.25)'; oval(g, 0, 8, 40, 11); for (let i = 0; i < 13; i++) { g.fillStyle = i === 4 ? '#e8a08c' : i % 2 ? '#c9786a' : '#d98c7c'; oval(g, -36 + i * 6, Math.sin(i * .7) * 8, 6, 6); } } },
  schnecke: { t: 'Snail', art: 'eiweiss', r: 42, need: 14, wert: 46, d(g) { g.fillStyle = 'rgba(40,30,20,.25)'; oval(g, 0, 8, 42, 14); g.fillStyle = '#b9a184'; oval(g, 6, 4, 36, 10); g.fillStyle = '#b8743a'; oval(g, -6, -4, 24, 21); g.strokeStyle = '#7a4a22'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 40; i++) { const a = i * .38, q = 19 * (1 - i / 42); g.lineTo(-6 + Math.cos(a) * q, -4 + Math.sin(a) * q * .9); } g.stroke(); } },
  ohrwurm: { t: 'Earwig', art: 'eiweiss', r: 30, need: 6, wert: 16, d(g) { g.fillStyle = 'rgba(30,20,10,.25)'; oval(g, 0, 5, 30, 9); g.fillStyle = '#6b3a1e'; oval(g, -4, 0, 23, 7); g.fillStyle = '#8f5429'; oval(g, 20, 0, 7, 6); linie(g, [-26, -2, -36, -6, -40, 0], 2.5, '#3f2212'); linie(g, [-26, 2, -36, 6, -40, 0], 2.5, '#3f2212'); } },
  hundertfuesser: { t: 'Centipede', art: 'eiweiss', r: 40, need: 9, wert: 32, d(g) { g.fillStyle = 'rgba(40,20,10,.25)'; oval(g, 0, 6, 44, 12); for (let i = 0; i < 12; i++) { const x = -38 + i * 7; linie(g, [x, 0, x - 5, 13], 1.6, '#8a4a1c'); linie(g, [x, 0, x - 5, -13], 1.6, '#8a4a1c'); g.fillStyle = i % 2 ? '#b8601f' : '#cf7a2c'; oval(g, x, 0, 6, 6); } } },
  assel: { t: 'Woodlouse', art: 'eiweiss', r: 27, need: 4, wert: 11, d(g) { g.fillStyle = 'rgba(30,30,40,.25)'; oval(g, 1, 5, 25, 14); g.fillStyle = '#7d8594'; oval(g, 0, 0, 23, 13); g.strokeStyle = '#4c5361'; g.lineWidth = 1.6; for (let i = -3; i < 4; i++) { g.beginPath(); g.ellipse(i * 6, 0, 3, 12 - Math.abs(i) * 1.4, 0, -1.5, 1.5); g.stroke(); } } },
  kaefer: { t: 'Dead Beetle', art: 'eiweiss', r: 40, need: 8, wert: 14, d(g) { g.fillStyle = 'rgba(20,20,40,.25)'; oval(g, 0, 8, 36, 20); g.scale(.8, .8); maleKaefer(g, 0, true); } },
  /* Mission „Die Flut“: Larven der Nachbarinnen */
  findling: { t: 'Larvae from the Neighbours’ Nest', art: 'eiweiss', r: 34, need: 1, wert: 0, d(g) { FUTTER.larve.d(g); } },
  /* Nur für Blattschneider, siehe wege.js */
  busch: { t: 'Leafy Bush', art: 'eiweiss', r: 34, need: 1, wert: 1, blatt: true, d(g) { g.fillStyle = 'rgba(30,50,20,.25)'; oval(g, 2, 6, 38, 28); for (let i = 0; i < 11; i++) { const w = i * 2.4, r = 8 + i * 2; g.fillStyle = i % 2 ? '#3f8a3a' : '#5fae48'; oval(g, Math.cos(w) * r, Math.sin(w) * r * .8, 13, 8, w); } } },
  /* Tauschpartner, siehe tausch.js */
  veilchen: { t: 'Violet', art: 'eiweiss', r: 30, need: 1, wert: 1, tausch: true, d(g) { g.fillStyle = 'rgba(30,50,20,.25)'; oval(g, 2, 5, 30, 22); for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#4f8a35' : '#66a344'; oval(g, Math.cos(i * .9) * 18, Math.sin(i * .9) * 14, 12, 8, i * .9); } for (const [x, y] of [[-10, -8], [11, -4], [0, 9]]) { g.fillStyle = '#7a4fc4'; for (let i = 0; i < 5; i++) oval(g, x + Math.cos(i * 1.26) * 5, y + Math.sin(i * 1.26) * 5, 4.4, 4); g.fillStyle = '#ffd23f'; oval(g, x, y, 2.4, 2.4); } } },
  blaeuling: { t: 'Blue Butterfly Caterpillar', art: 'zucker', r: 36, need: 1, wert: 1, tausch: true, d(g) { g.fillStyle = 'rgba(30,50,20,.25)'; oval(g, 0, 8, 36, 18); g.fillStyle = '#66a344'; oval(g, 0, 2, 36, 22); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#8fcf6a' : '#a9de85'; oval(g, -21 + i * 6, 0, 6, 9 - Math.abs(i - 3.5) * .9); } linie(g, [-24, 0, 24, 0], 2.4, '#f5e27a'); g.fillStyle = '#3a2a22'; oval(g, 26, 0, 4, 4.4); } },
  spinne: { t: 'Defeated Spider', art: 'eiweiss', r: 40, need: 8, wert: 24, d(g) { g.fillStyle = 'rgba(40,20,10,.25)'; oval(g, -4, 8, 34, 18); g.scale(.8, .8); maleSpinne(g, 0); } }
};

Bild.lade = function () {
  this.ameise = []; this.koenigin = []; this.tochter = []; this.kaefer = []; this.spinne = [];
  for (let i = 0; i < 6; i++) {
    const ph = i / 6 * TAU;
    this.ameise.push(leinwand(34, 22, 3, g => { g.translate(16, 11); maleAmeise(g, ph); }));
    this.koenigin.push(leinwand(54, 40, 3, g => { g.translate(29, 22); maleSeite(g, ph, true); }));
    this.tochter.push(leinwand(46, 36, 2, g => { g.translate(22, 20); maleSeite(g, ph, false); }));
    this.kaefer.push(leinwand(120, 90, 2, g => { g.translate(52, 45); maleKaefer(g, ph); }));
    this.spinne.push(leinwand(110, 100, 2, g => { g.translate(52, 50); maleSpinne(g, ph); }));
  }
  this.futter = {}; for (const k in FUTTER) { const r = FUTTER[k].r + 12; this.futter[k] = leinwand(r * 2, r * 2, 2, g => { g.translate(r, r); g.lineCap = g.lineJoin = 'round'; FUTTER[k].d(g); }); }
  this.tropfen = {
    zucker: leinwand(10, 10, 3, g => { g.fillStyle = '#ff9db8'; oval(g, 5, 5, 4, 4); g.fillStyle = '#fff'; oval(g, 4, 3.6, 1.4, 1); })
  };
};
Bild.stempel = function (g, c, x, y, r = 0, s = 1) { g.save(); g.translate(x, y); if (r) g.rotate(r); if (s !== 1) g.scale(s, s); g.drawImage(c, -c.w / 2, -c.h / 2, c.w, c.h); g.restore(); };

/* Hintergrund Mission 2: Gehweg trifft Wiese */
Bild.gehweg = function (W, H, nest, hind, versatz = 0, farben = {}) {
  return leinwand(W, H, W > 1800 ? 1 : 1.4, g => {
    const r = zufall(7); g.lineCap = 'round';
    g.fillStyle = '#c7a873'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 5200; i++) { g.fillStyle = r() < .5 ? 'rgba(90,60,25,.20)' : 'rgba(255,238,200,.35)'; g.fillRect(r() * W, r() * H, 1 + r() * 3, 1 + r() * 3); }
    const platte = (x, y, w, h) => {
      const t = r(); g.fillStyle = 'rgba(70,45,30,.35)'; g.beginPath(); g.roundRect(x + 4, y + 6, w, h, 16); g.fill();
      g.fillStyle = `hsl(${18 + t * 14} ${8 + t * 6}% ${74 + t * 7}%)`; g.beginPath(); g.roundRect(x, y, w, h, 16); g.fill();
      g.save(); g.clip(); for (let i = 0; i < w * h / 190; i++) { g.fillStyle = r() < .5 ? 'rgba(80,60,60,.13)' : 'rgba(255,255,255,.32)'; const s = 1 + r() * 3.4; g.fillRect(x + r() * w, y + r() * h, s, s); }
      if (t > .55) { g.strokeStyle = 'rgba(75,55,55,.35)'; g.lineWidth = 1.6; let a = x + r() * w, b = y; g.beginPath(); g.moveTo(a, b); while (b < y + h) { a += (r() - .5) * 34; b += 16 + r() * 18; g.lineTo(a, b); } g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 14, y + 2); g.lineTo(x + w - 14, y + 2); g.stroke(); g.restore();
    };
    for (let z = 0; z < 7; z++) for (let s = -2; s < 8; s++) platte(560 + s * 372 - (z % 2) * 170, -30 + z * 352, 336, 316);
    /* Wiese */
    const kante = y => 560 + versatz + Math.sin(y / 120) * 46 + Math.sin(y / 47) * 20;
    g.fillStyle = '#6d8a35'; g.beginPath(); g.moveTo(0, 0); for (let y = 0; y <= H; y += 10) g.lineTo(kante(y) + 12, y); g.lineTo(0, H); g.fill();
    g.fillStyle = '#9dba4e'; g.beginPath(); g.moveTo(0, 0); for (let y = 0; y <= H; y += 10) g.lineTo(kante(y), y); g.lineTo(0, H); g.fill();
    for (let i = 0; i < 1500; i++) { const y = r() * H, x = r() * (kante(y) + 18), l = 16 + r() * 34, a = r() * TAU; g.strokeStyle = ['rgba(98,130,44,.55)', 'rgba(190,212,104,.6)', 'rgba(126,160,58,.6)'][i % 3]; g.lineWidth = 2 + r() * 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5 + 5, y + Math.sin(a) * l * .5 - 5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    for (let i = 0; i < 26; i++) { const y = r() * H, x = r() * (kante(y) - 40), s = 9 + r() * 7; g.fillStyle = '#54792c'; for (let k = 0; k < 3; k++) oval(g, x + Math.cos(k * 2.1) * s * .9, y + Math.sin(k * 2.1) * s * .9, s, s); g.fillStyle = 'rgba(220,240,170,.5)'; for (let k = 0; k < 3; k++) oval(g, x + Math.cos(k * 2.1) * s * .9, y + Math.sin(k * 2.1) * s * .9, s * .55, s * .55); }
    for (let i = 0; i < 15; i++) { const y = r() * H, x = r() * (kante(y) - 60) + 20; g.fillStyle = '#fff'; for (let k = 0; k < 11; k++) { const a = k / 11 * TAU; oval(g, x + Math.cos(a) * 13, y + Math.sin(a) * 13, 8, 3.4, a); } g.fillStyle = '#f5c22e'; oval(g, x, y, 7.5, 7.5); }
    for (let i = 0; i < 70; i++) { const s = 4 + r() * 9, x = 560 + r() * (W - 560), y = -8 + Math.floor(r() * 4) * 352 - 4 + r() * 18; g.fillStyle = ['#7e9a45', '#94ae55', '#6b863a'][i % 3]; oval(g, x, y, s * 1.7, s * .8); }
    /* Eisstiel */
    if (W === 1800 && !versatz) { g.save(); g.translate(1168, 905); g.rotate(-.5); g.fillStyle = 'rgba(60,40,20,.3)'; g.beginPath(); g.roundRect(5, 7, 230, 34, 17); g.fill(); g.fillStyle = '#ecc98d'; g.beginPath(); g.roundRect(0, 0, 230, 34, 17); g.fill(); g.strokeStyle = 'rgba(150,100,45,.4)'; g.lineWidth = 2; for (const y of [9, 17, 25]) { g.beginPath(); g.moveTo(14, y); g.bezierCurveTo(80, y - 4, 150, y + 5, 216, y); g.stroke(); } g.restore(); }
    /* Hindernisse */
    for (const h of hind) {
      g.save(); g.translate(h.x, h.y); const R = h.r;
      if (h.art === 'stein') { g.fillStyle = 'rgba(40,30,30,.35)'; oval(g, 7, 11, R, R * .92); g.fillStyle = '#7c7684'; oval(g, 0, 0, R, R * .93); g.fillStyle = '#9b95a2'; oval(g, -R * .13, -R * .15, R * .78, R * .68); g.fillStyle = '#b9b4be'; oval(g, -R * .28, -R * .32, R * .42, R * .3, -.4); }
      if (NATUR[h.art]) { g.fillStyle = 'rgba(40,30,20,.35)'; oval(g, 7, 10, R, R * .92); g.fillStyle = NATUR[h.art][0]; oval(g, 0, 0, R, R * .93); g.fillStyle = NATUR[h.art][1]; oval(g, -R * .15, -R * .18, R * .62, R * .55); }
      if (h.art === 'deckel') { g.fillStyle = 'rgba(40,20,20,.38)'; oval(g, 7, 10, R, R); g.fillStyle = '#d8402f'; g.beginPath(); for (let k = 0; k <= 84; k++) { const a = k / 84 * TAU, q = R * (k % 4 < 2 ? 1 : .92); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); g.fillStyle = '#ef6550'; oval(g, 0, 0, R * .78, R * .78); g.fillStyle = '#ffd9c9'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU - .3, q = R * (k % 2 ? .2 : .46); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, R * .7, 3.5, 4.5); g.stroke(); }
      if (h.art === 'pfuetze') { g.fillStyle = 'rgba(60,45,40,.4)'; oval(g, 0, 0, R * 1.05, R * .98); g.fillStyle = '#6fb3cf'; oval(g, 0, 2, R * .98, R * .9); g.fillStyle = '#a5d8e6'; oval(g, -R * .1, -R * .1, R * .74, R * .6); g.fillStyle = '#e9fafc'; oval(g, -R * .34, -R * .36, R * .28, R * .1, -.5); }
      g.restore();
    }
    /* Nesthügel aus Sand */
    g.save(); g.translate(nest.x, nest.y); for (let i = 0; i < 620; i++) { const a = r() * TAU, q = 22 + Math.pow(r(), .8) * 62; g.fillStyle = ['#a87a3f', '#d9b77c', '#f0d8a4', '#8c6331'][i % 4]; oval(g, Math.cos(a) * q, Math.sin(a) * q, 2.4 + r() * 3.4, 2 + r() * 2.8); } g.fillStyle = '#6a4522'; oval(g, 0, 0, 25, 23); g.fillStyle = '#2a170d'; oval(g, 1, 2, 19, 17); g.restore();
    for (let i = 0; i < 40; i++) { const x = 600 + r() * (W - 620), y = r() * H, s = 2 + r() * 5; g.fillStyle = 'rgba(50,30,25,.3)'; oval(g, x + 1.5, y + 2, s, s * .8); g.fillStyle = ['#8c6f63', '#a99c98', '#d9cbb8'][i % 3]; oval(g, x, y, s, s * .8); }
  });
};

/* Erdschichten für Mission 1 und das Menü. Breite W, Bodenlinie bei y=0, Schichtgrenzen in Pixeln */
Bild.erde = function (x0, W, tief, g1, g2) {
  const c = leinwand(W, tief, 1.25, g => {
    const r = zufall(21); const wel = (x, a) => Math.sin(x / 90 + a) * 7 + Math.sin(x / 31 + a * 2) * 3;
    g.fillStyle = '#c99657'; g.fillRect(0, 0, W, tief);
    const schicht = (y, f, a) => { g.fillStyle = f; g.beginPath(); g.moveTo(0, tief); for (let x = 0; x <= W; x += 12) g.lineTo(x, y + wel(x + x0, a)); g.lineTo(W, tief); g.fill(); };
    schicht(g1, '#7a4a2a', 1); schicht(g2, '#51424a', 3);
    g.fillStyle = 'rgba(75,95,40,.6)'; g.fillRect(0, 0, W, 9);
    for (let i = 0; i < W * tief / 260; i++) { const x = r() * W, y = r() * tief, s = 1 + r() * 4; g.fillStyle = r() < .5 ? 'rgba(40,20,8,.20)' : 'rgba(255,225,175,.15)'; oval(g, x, y, s, s * .7); }
    for (let i = 0; i < W / 26; i++) { const x = r() * W, y = 20 + r() * (tief - 30), s = 4 + r() * 8; g.fillStyle = y < g1 ? '#e0b87c' : y < g2 ? '#946040' : '#75656d'; oval(g, x, y, s, s * .7, r()); }
    for (let i = 0; i < W * (tief - g2) / 2600; i++) { const x = r() * W, y = g2 + 16 + r() * (tief - g2 - 20), s = 2.4 + r() * 2.6; g.fillStyle = '#86c5e2'; g.beginPath(); g.moveTo(x, y - s * 2); g.quadraticCurveTo(x + s * 1.6, y + s * .4, x, y + s); g.quadraticCurveTo(x - s * 1.6, y + s * .4, x, y - s * 2); g.fill(); g.fillStyle = '#fff'; oval(g, x - s * .3, y - s * .1, s * .24, s * .3); }
    g.lineCap = 'round'; for (let i = 0; i < W / 110; i++) { let x = r() * W, y = 0, w = 3.4; g.strokeStyle = 'rgba(240,214,160,.6)'; while (w > .5) { g.lineWidth = w; g.beginPath(); g.moveTo(x, y); x += (r() - .5) * 18; y += 9 + r() * 7; g.lineTo(x, y); g.stroke(); w -= .32; } }
  }); c.x0 = x0; return c;
};
Bild.halme = function (x0, W) {
  return Object.assign(leinwand(W, 130, 1.25, g => { const r = zufall(5); g.lineCap = 'round'; for (let i = 0; i < W / 7; i++) { const x = r() * W, h = 14 + Math.pow(r(), 3) * 100, n = (r() - .5) * 34; g.strokeStyle = ['#4f7a2b', '#6f9b37', '#8db646', '#3f6a2a'][i % 4]; g.lineWidth = 2.4 + r() * 3.4; g.beginPath(); g.moveTo(x, 132); g.quadraticCurveTo(x + n * .2, 130 - h * .6, x + n, 130 - h); g.stroke(); } }), { x0 });
};

/* Gegner in der 2D-Ansicht */
Bild.gegner = function (f) {
  if (this[f.art]) return this.stempel(g, this[f.art][Math.floor(f.ph) % 6], f.x, f.y, f.a, .95);
  if (typeof JAGD !== 'undefined' && JAGD[f.art]) return this.stempel(g, this.futter[JAGD[f.art].futter], f.x, f.y, f.a, .85);
  if (f.art === 'marienkaefer') { g.fillStyle = 'rgba(0,0,0,.25)'; oval(g, f.x + 3, f.y + 5, 20, 17); g.fillStyle = '#17171b'; oval(g, f.x, f.y - f.h * .3, 20, 18); g.fillStyle = '#d8281f'; oval(g, f.x, f.y - f.h * .3 + 3, 19, 15); g.fillStyle = '#17171b'; for (const [x, y] of [[-9, 0], [9, 0], [-6, 9], [6, 9], [0, 3]]) oval(g, f.x + x, f.y - f.h * .3 + y, 3.4, 3.4); }
  else if (f.art === 'baer') { g.save(); g.translate(f.x, f.y); g.rotate(f.a); g.fillStyle = 'rgba(0,0,0,.25)'; oval(g, -10, 14, 130, 50); g.fillStyle = '#4d4239'; oval(g, -160, 0, 74, 26); g.fillStyle = '#77695c'; oval(g, -20, 0, 100, 46); g.fillStyle = '#1f1b19'; oval(g, 30, 0, 26, 44); g.fillStyle = '#94887b'; g.beginPath(); g.moveTo(70, -26); g.lineTo(172, -6); g.lineTo(172, 6); g.lineTo(70, 26); g.fill(); g.restore(); }
  else if (f.art === 'specht') { g.fillStyle = 'rgba(0,0,0,.25)'; oval(g, f.x, f.y + 20, 90, 40); g.save(); g.translate(f.x, f.y - f.h * .4); g.rotate(f.a); g.fillStyle = '#7f9f35'; oval(g, -50, 0, 90, 50); g.fillStyle = '#a7b86c'; oval(g, 40, 0, 36, 32); g.fillStyle = '#d3261c'; oval(g, 32, 0, 32, 14); g.fillStyle = '#6d7078'; g.beginPath(); g.moveTo(70, -8); g.lineTo(130, 0); g.lineTo(70, 8); g.fill(); g.restore(); }
  else if (f.leute) { for (const q of f.leute) { const k = FKASTE[q.k].g; g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.scale(k, k); g.fillStyle = f.ki ? f.ki.f : '#b0301c'; oval(g, -7, 0, 5, 3.6); oval(g, 0, 0, 3.4, 2.2); oval(g, 6.500, 0, 3.4, 3); if (q.k === 'saeure') { g.fillStyle = '#d8f04a'; oval(g, -7, 0, 2.4, 1.8); } if (q.last) { g.fillStyle = FARBE[q.last.art]; oval(g, 13, 0, 4.5, 4.5); } g.restore(); } }
  else { const n = f.art !== 'feindnest' ? Math.min(40, Math.ceil(f.hp / 8)) : 18; if (f.art === 'feindnest') { g.fillStyle = '#a87a3f'; oval(g, f.x, f.y, 78, 70); g.fillStyle = '#2a170d'; oval(g, f.x, f.y, 20, 18); } for (let i = 0; i < n; i++) { const w = i * 2.4, q = 9 + Math.sqrt(i) * 12; g.save(); g.translate(f.x + Math.cos(w) * q, f.y + Math.sin(w) * q); g.rotate(f.a); g.fillStyle = f.ki ? f.ki.f : '#b0301c'; oval(g, -7, 0, 5, 3.6); oval(g, 0, 0, 3.4, 2.2); oval(g, 6.500, 0, 3.4, 3); g.restore(); } }
};
