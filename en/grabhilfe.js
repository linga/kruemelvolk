/* Erzeugt aus grabhilfe.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* ================= Hilfe beim Graben =================
   Eine Hand macht vor, wie man wischt oder einen Kasten zieht. Die passende Erde leuchtet. Alle Zeichen liegen auf dem Bild und halten nichts an. */
const Grabhilfe = {
  /* Zeigende Hand, die Fingerspitze liegt auf (x, y) in Bildschirmpunkten */
  finger(x, y, druck, an = 1) {
    g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = an; if (druck) { const q = (uhr * 1.6) % 1; g.strokeStyle = `rgba(255,255,255,${.9 * (1 - q)})`; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 10 + q * 16, 0, TAU); g.stroke(); }
    g.translate(x, y + (druck ? 0 : 7)); g.rotate(-.32); const k = druck ? .95 : 1.04; g.scale(k, k); g.lineJoin = g.lineCap = 'round';
    const form = () => { g.beginPath(); g.moveTo(-7, 6); g.quadraticCurveTo(-7, -2, 0, -2); g.quadraticCurveTo(7, -2, 7, 6); g.lineTo(7, 27); g.quadraticCurveTo(12, 22, 17, 27); g.quadraticCurveTo(22, 23, 26, 29); g.quadraticCurveTo(32, 27, 33, 35); g.lineTo(32, 52); g.quadraticCurveTo(29, 66, 15, 66); g.lineTo(6, 66); g.quadraticCurveTo(-3, 65, -8, 55); g.lineTo(-18, 41); g.quadraticCurveTo(-21, 34, -14, 34); g.lineTo(-7, 40); g.closePath(); };
    g.shadowColor = 'rgba(30,12,4,.45)'; g.shadowBlur = 10; g.shadowOffsetY = 4; form(); g.strokeStyle = '#4a2204'; g.lineWidth = 6; g.stroke(); g.shadowColor = 'transparent'; g.fillStyle = '#fffaf0'; g.fill(); g.strokeStyle = 'rgba(74,34,4,.35)'; g.lineWidth = 2; g.beginPath(); for (const v of [7, 17, 26]) { g.moveTo(v, 29); g.lineTo(v, 39); } g.stroke(); g.restore(); kameraTransform();
  },
  /* Passende Erde: Kästchen leuchten sanft, außen läuft ein heller Rand. felder = Menge aus „Spalte,Reihe“ */
  zone(felder) {
    const p = .5 + .5 * Math.sin(uhr * 2.6), da = (c, r) => felder.has(c + ',' + r); g.fillStyle = `rgba(255,232,130,${.13 + .1 * p})`; g.beginPath(); for (const s of felder) { const i = s.indexOf(','), c = +s.slice(0, i), r = +s.slice(i + 1); g.roundRect(c * Z + 2.5, r * Z + 2.5, Z - 5, Z - 5, 6); } g.fill();
    g.strokeStyle = `rgba(255,214,84,${.65 + .35 * p})`; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath(); for (const s of felder) { const i = s.indexOf(','), c = +s.slice(0, i), r = +s.slice(i + 1), x = c * Z, y = r * Z; if (!da(c, r - 1)) { g.moveTo(x, y); g.lineTo(x + Z, y); } if (!da(c, r + 1)) { g.moveTo(x, y + Z); g.lineTo(x + Z, y + Z); } if (!da(c - 1, r)) { g.moveTo(x, y); g.lineTo(x, y + Z); } if (!da(c + 1, r)) { g.moveTo(x + Z, y); g.lineTo(x + Z, y + Z); } } g.stroke();
  },
  /* Schild in Bildschirmgröße, bleibt immer ganz im Bild. zeilen: [Text, Farbe] */
  schild(x, y, zeilen, f = '#2b1a17', gr = 17) {
    g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.font = `400 ${gr}px Lilita, sans-serif`; g.textAlign = 'center'; const b = Math.max(...zeilen.map(q => g.measureText(q).width)) + 24, h = zeilen.length * (gr + 5) + 11, X = clamp(x, b / 2 + 6, vw - b / 2 - 6), Y = clamp(y, 6, vh - h - 6); g.fillStyle = f; g.beginPath(); g.roundRect(X - b / 2, Y, b, h, 11); g.fill(); g.strokeStyle = 'rgba(255,240,200,.75)'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#fff'; zeilen.forEach((q, i) => g.fillText(q, X, Y + gr + 5 + i * (gr + 5))); g.restore(); kameraTransform(); return h;
  },
  /* Inhalt eines Feldes, damit man sieht, wie viel hineinpasst */
  inhalt(art, c, r, n) {
    const x = c * Z + Z / 2, y = r * Z + Z / 2;
    if (art === 'vorrat') for (let j = 0; j < n; j++) { const a = x + [-8, 8, -8, 8][j], b = y + [-7, -7, 9, 9][j]; g.fillStyle = '#a86422'; oval(g, a, b + 1.5, 6.6, 5.8); g.fillStyle = '#f0bd62'; oval(g, a, b, 6.2, 5.2); g.fillStyle = '#ffe3a6'; oval(g, a - 1.6, b - 2, 2.4, 1.4); }
    else if (art === 'brut') { g.fillStyle = 'rgba(90,50,20,.5)'; oval(g, x, y + 7, 13, 5); g.fillStyle = '#fff1cf'; for (let i = 0; i < 5; i++) oval(g, x - 10 + i * 5, y + 2 - Math.sin(i * .8) * 5, 5.4, 6.2); g.fillStyle = '#2b1a17'; oval(g, x + 11, y + 1, 1.2, 1.6); }
    else for (let j = 0; j < 5; j++) { g.fillStyle = ['#4a3a30', '#8d7a68', '#9aa05a'][j % 3]; oval(g, x - 10 + j * 5, y + 5 - (j % 2) * 8, 5.2, 3.6, j); }
  },
  /* Hand zieht einen Kasten p auf, Feld für Feld */
  kasten(p, art, voll) {
    const T = 4.4, t = uhr % T, z = clamp((t - .7) / 1.9, 0, 1), an = clamp(Math.min(t * 3, (T - t) * 2.5), 0, 1), druck = t > .5 && t < 3.6, u = z * z * (3 - 2 * z), x0 = p.c * Z + 9, y0 = p.r * Z + 9, x = x0 + u * (p.w * Z - 18), y = y0 + u * (p.h * Z - 18), w = clamp(Math.floor((x - p.c * Z) / Z) + 1, 1, p.w), h = clamp(Math.floor((y - p.r * Z) / Z) + 1, 1, p.h);
    if (t > .5) { g.save(); g.globalAlpha = an * .9; g.fillStyle = 'rgba(255,250,225,.42)'; g.fillRect(p.c * Z, p.r * Z, w * Z, h * Z); this.gitter({ c: p.c, r: p.r, w, h }, '#fffdf4', [7, 5]); if (voll) { let n = voll; const je = art === 'vorrat' ? 4 : 1; for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) { const k = Math.min(je, n); n -= k; if (k > 0) this.inhalt(art, p.c + c, p.r + r, k); } } g.restore(); }
    const [a, b] = schirm(x, y); this.finger(a, b, druck, an);
  },
  /* Hand tippt n-mal kurz hintereinander auf einen Punkt der Karte */
  tippen(x, y, n) { const t = uhr % 2.1, i = (t - .55) / .3, druck = i >= 0 && i < n && i % 1 < .55, [a, b, c] = schirm(x, y, 6); if (c >= 1) return; this.finger(a, b, druck, clamp(Math.min(t * 4, (2.1 - t) * 4), 0, 1)); if (n > 1) this.schild(a + 46, b - 52, [`tap ${n}×`], '#2b1a17', 16); },
  gitter(p, f, strich) { g.strokeStyle = f; g.lineWidth = 1.6; g.beginPath(); for (let c = 1; c < p.w; c++) { g.moveTo((p.c + c) * Z, p.r * Z); g.lineTo((p.c + c) * Z, (p.r + p.h) * Z); } for (let r = 1; r < p.h; r++) { g.moveTo(p.c * Z, (p.r + r) * Z); g.lineTo((p.c + p.w) * Z, (p.r + r) * Z); } g.stroke(); g.lineWidth = 4; if (strich) g.setLineDash(strich); g.strokeRect(p.c * Z, p.r * Z, p.w * Z, p.h * Z); g.setLineDash([]); },
  /* Hand wischt an einer Liste von Feldern entlang und zieht eine leuchtende Spur */
  spur(felder) {
    if (!felder.length) return; const m = felder.map(q => [q[0] * Z + Z / 2, q[1] * Z + Z / 2]), dauer = 1.4 + m.length * .17, t = uhr % (dauer + 1.1), i = clamp((t - .6) / (dauer - .6), 0, 1) * (m.length - 1), k = Math.floor(i), q = i - k, a = m[k], b = m[Math.min(k + 1, m.length - 1)], x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q, an = clamp(Math.min(t * 3, (dauer + 1.1 - t) * 2.5), 0, 1);
    g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = 'rgba(255,250,225,.75)'; g.lineWidth = 3; g.setLineDash([5, 8]); g.beginPath(); m.forEach((v, j) => g[j ? 'lineTo' : 'moveTo'](v[0], v[1])); g.stroke(); g.setLineDash([]); g.globalAlpha = an * .55; g.strokeStyle = '#ffe06a'; g.lineWidth = 26; g.beginPath(); g.moveTo(m[0][0], m[0][1]); for (let j = 1; j <= k; j++) g.lineTo(m[j][0], m[j][1]); g.lineTo(x, y); g.stroke(); g.restore(); const [X, Y] = schirm(x, y); this.finger(X, Y, t > .4 && t < dauer + .3, an);
  },
  /* ---------- Mission 1: Weg der Königin ----------
     Kürzester Weg zu einer Kammer aus 2 × 3 Feldern in der braunen Erde. Hat das Kind Felder markiert, die nicht mit dem Gang verbunden sind, führt der Weg dorthin. */
  weg1(M) {
    const key = M.graben.size + '|' + M.marken.size + '|' + M.q.c + ',' + M.q.r; if (M.wegKey === key) return M.wegHilfe; M.wegKey = key; const K = (c, r) => c + ',' + r, von = new Map(), l = []; if (M.graben.size) for (const s of M.graben) { von.set(s, null); l.push(s.split(',').map(Number)); } else { von.set(K(EIN, 0), null); l.push([EIN, 0]); }
    const start = l.length, weit = new Map(l.map(q => [K(...q), 0])); for (let i = 0; i < l.length; i++) { const [c, r] = l[i]; for (const [a, b] of [[c, r + 1], [c - 1, r], [c + 1, r], [c, r - 1]]) { const k = K(a, b); if (a < 0 || a >= SP || b < 1 || b >= RE || von.has(k) || M.steine.has(k)) continue; von.set(k, [c, r]); weit.set(k, weit.get(K(c, r)) + 1); l.push([a, b]); } }
    const pfad = z => { const p = []; let n = z; while (n && !(M.graben.has(K(...n)))) { p.push(n); n = von.get(K(...n)); } return p.reverse(); };
    if (M.marken.size) { const z = l.slice(start).find(q => M.marken.has(K(...q))); return M.wegHilfe = z ? pfad(z) : []; }
    let best = null; for (let r = 6; r <= 9; r++) for (let c = 0; c + 3 <= SP; c++) { const B = []; for (let i = 0; i < 6; i++) B.push([c + i % 3, r + (i / 3 | 0)]); if (B.some(q => !weit.has(K(...q)))) continue; const nah = B.reduce((a, b) => weit.get(K(...b)) < weit.get(K(...a)) ? b : a), offen = B.filter(q => !M.graben.has(K(...q))), preis = weit.get(K(...nah)) + offen.length + Math.abs(c + 1 - EIN) * .1; if (!best || preis < best.preis) best = { preis, nah, B: offen }; }
    if (!best) return M.wegHilfe = []; const w = pfad(best.nah), rest = best.B.filter(q => !w.some(v => v[0] === q[0] && v[1] === q[1])); let n = w[w.length - 1] || best.nah; while (rest.length) { rest.sort((a, b) => Math.abs(a[0] - n[0]) + Math.abs(a[1] - n[1]) - Math.abs(b[0] - n[0]) - Math.abs(b[1] - n[1])); n = rest.shift(); w.push(n); } return M.wegHilfe = w;
  },
  mission1(M) {
    if (M.fertig || !M.kfelder || M.kfelder.size >= 6 || M.zu) return; const jetzt = uhr; if (M.letzte || M.q.tun || M.q.weg.length) { M.ruhAb = jetzt; return; } const lang = M.graben.size || M.marken.size ? stand.stufe === 'meister' ? 10 : 2.5 : 0;
    if (!this.zone1 || this.zone1.nr !== M.steine) { this.zone1 = new Set(); this.zone1.nr = M.steine; for (let r = 6; r <= 10; r++) for (let c = 0; c < SP; c++) if (!M.steine.has(c + ',' + r)) this.zone1.add(c + ',' + r); }
    this.zone(this.zone1); const [x, y] = schirm(EIN * Z, 11 * Z); this.schild(x, y - 15, ['Brown soil: good for the eggs'], '#6b3a1c', 15); if (jetzt - (M.ruhAb || 0) < lang) return; this.spur(this.weg1(M));
  }
};
