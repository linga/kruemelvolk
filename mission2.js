'use strict';
/* ================= MISSION 2: Erste Arbeiterinnen (Blick von oben) ================= */
/* Eine Gruppe erkennt man an ihrem Zeichen, nicht an einer Nummer */
const ARTBILD = {
  zucker: ['Zucker', 'zucker', '#e0186b'], eiweiss: ['Eiweiß', 'eiweiss', '#00827c'], bau: ['Bauen', 'schaufel', '#8a5a1c'], kampf: ['Angriff', 'schwert', '#c22a1e'], wache: ['Wache', 'fahne', '#d96a00'], krieger: ['Kämpferinnen', 'kiefer', '#7a3f1c'],
  wege: {
    zucker: [['M12 4l7 4v8l-7 4-7-4V8z', '#ff9db8']], eiweiss: [['M7 10L3 8M6.5 14.5H2.500M7.500 18L4 21M17 10l4-2M17.500 14.500h4M16.500 18l3.500 3', null], ['M12 3a3 3 0 1 0 .01 0z', '#7fe0d6'], ['M12 8c8 0 8 13.500 0 13.500S4 8 12 8z', '#7fe0d6'], ['M12 8v13.500', null]], bau: [['M14 4l6 6M17 7l-8 8M4 20c0-4 2-7 5-8l3 3c-1 3-4 5-8 5z', '#ffcf7a']], kampf: [['M4 4l11 11M20 4L9 15M13 17l4-4M7 13l4 4M17 17l3 3M7 17l-3 3', null]], wache: [['M6 21V4M6 4c4-2 7 2 12 0v8c-5 2-8-2-12 0', '#fff0c0']] },
  male(art, x, y) { const R = 12; g.fillStyle = '#fffdf4'; oval(g, x, y, R + 2, R + 2); g.fillStyle = this[art][2]; oval(g, x, y, R, R); g.save(); g.translate(x, y); g.scale(.68, .68); g.translate(-12, -12); g.lineWidth = 2.4; g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; for (const w of this.wege[art]) { const p = w[2] = w[2] || new Path2D(w[0]); if (w[1]) { g.fillStyle = w[1]; g.fill(p); } g.stroke(p); } g.restore(); }
};
const FARBE = { zucker: '#e0186b', eiweiss: '#00827c', wache: '#d96a00' };
/* Sekunden, die eine Ameise an der Futterstelle beschäftigt ist */
const ERNTE = { tote: .6, laeuse: .8, eis: 1.1, apfel: 1.6, kirsche: 1.2, bonbon: 1.3 };
/* Platz des i-ten Stücks in einem Haufen: So sieht man, wie viel noch da ist */
const haufen = (o, i) => { if (!i) return [o.x, o.y, 0]; const w = -1.35 + i * 2.05 + (o.x % 7) * .1, q = o.d.r * (.95 + Math.floor((i - 1) / 4) * .7); return [o.x + Math.cos(w) * q * 1.15, o.y + Math.sin(w) * q * .85, (i * 1.7 + o.y % 3) % 3.1 - 1.5]; };
const M2 = {
  nr: 1, W: 1800, H: 1300, nest: { x: 900, y: 660 }, zielVolk: 45, zielZucker: 80,
  hind: [], f: null, bgs: {},
  beginne(mitLehre) {
    this.f = FELD[this.nr]; this.volkArt = 'weg'; this.W = 1800; this.H = 1300; this.nest = { x: 900, y: 660 }; this.ki = null; this.seh = undefined; if (this.f.vorbereiten) this.f.vorbereiten.call(this); this.hind = this.f.hind; this.netz = null; if (!this.d3) this.bg = this.bgs[this.nr] = (this.nr < 8 && this.bgs[this.nr]) || Bild.gehweg(this.W, this.H, this.nest, this.hind, this.f.kante, this.f.farben);
    this.zielVolk = S().volk; this.zielZucker = S().vorrat; this.t = 0; this.extraT = false; this.zucker = 20; this.eiweiss = 12; this.ameisen = []; this.spuren = []; this.lasten = []; this.brut = []; this.gegner = []; this.texte = []; this.verloren = 0; this.fertig = false; this.naechsterRaub = S().raub1; this.naechstesFutter = 32; this.entwurf = null; this.erst = {};
    this.stufe = 1; this.bauT = 0; this.hunger = 0; this.posten = []; this.modus = null; this.gewaehlt = null; this.zeigBis = 0; this.lehre = mitLehre ? 0 : -1; this.lehrT = 0;
    this.pr = null; this.plaetze = null; this.stoss = null; this.sel = new Set(); this.selNest = false; this.selBau = null; this.bauListe = false; this.teams = {}; this.sammel = null; this.zucht = []; this.strahlen = []; this.marken = []; this.bauArt = 'zweig'; this.leisteKey = ''; this.kammer = {}; this.forsch = null; this.schlange = []; this.nestPlan = 0; this.bauUhr = 0; this.klima = null; this.schnabel = null; this.leise = false; this.verlorenGrund = ''; this.jagdT = undefined; this.bauMehr = false; this.funken = 0; this.wegBis = 0; this.futterN = 0;
    this.orte = []; const f = (art, x, y, n) => { const o = { art, x, y, n, d: FUTTER[art] }; this.orte.push(o); return o; }, a0 = this.f.start.call(this, f, mitLehre); this.zucker = a0.zucker; this.eiweiss = a0.eiweiss; this.stufe = a0.stufe; for (let i = 0; i < a0.volk; i++) this.neueAmeise();
    Anzeige.baue([['frei', ICON.ameise, 'frei / alle'], ['zucker', ICON.zucker, 'Zucker'], ['eiweiss', ICON.eiweiss, 'Eiweiß'], ['brut', ICON.brut, 'Brut']]);
    $('#wetter').hidden = this.nr !== 6;
    $('#feldzeile').hidden = false; [cam.x, cam.y] = this.f.blick || [this.nest.x, this.nest.y]; this.gruppenHtml = null; if (mitLehre) this.lehreStart();
  },
  passe() { cam.min = Math.max(vw / this.W, vh / this.H, this.nr === 9 ? .23 : .28); cam.max = 2.2; cam.z = clamp(Math.min(vw / 760, vh / 700), Math.max(cam.min, .5), 1.5); this.grenzen(); },
  grenzen() { const a = vw / 2 / cam.z, b = vh / 2 / cam.z; cam.x = a * 2 >= this.W ? this.W / 2 : clamp(cam.x, a - 60 / cam.z, this.W - a + 60 / cam.z); cam.y = b * 2 >= this.H ? this.H / 2 : clamp(cam.y, b - 120 / cam.z, this.H - b + 120 / cam.z); const N = this.nest; cam.x = clamp(cam.x, Math.min(a, this.W / 2, N.x), Math.max(this.W - a, this.W / 2, N.x)); cam.y = clamp(cam.y, Math.min(b, this.H / 2, N.y), Math.max(this.H - b, this.H / 2, N.y)); },
  /* Tote Ameisen bleiben liegen. Eine einzelne trägt eine Tote heim, das gibt etwas Eiweiß. Wer niemanden schickt, dem räumt nach drei Minuten die Natur auf. */
  leiche(x, y, n = 1) {
    if (this.lehre >= 0 || this.nr === 1 && !this.erst.spur) return; let o = this.orte.find(q => q.art === 'tote' && Math.hypot(q.x - x, q.y - y) < 34); if (o) { o.n += n; o.rest = 180; return; }
    if (this.orte.filter(q => q.art === 'tote').length >= 40) return; const p = this.schiebeRaus([clamp(x, 40, this.W - 40), clamp(y, 40, this.H - 40)], 16); this.orte.push({ art: 'tote', x: p[0], y: p[1], n, d: FUTTER.tote, rest: 180 });
    if (!this.erst.tote) { this.erst.tote = 1; Anzeige.meldung('Hier liegt eine tote Ameise. Schicke eine andere hin, sie trägt sie heim. Das gibt etwas Eiweiß.', false, 7); }
  },
  neueAmeise(k = 'arb') { const a = Math.random() * TAU, n = { k, neu: null, x: this.nest.x + Math.cos(a) * 20, y: this.nest.y + Math.sin(a) * 20, a, st: 'nest', tr: null, b: this.nest, s: 0, off: (Math.random() - .5) * 16, ph: Math.random() * 6, last: null, t: 0, foe: null, l: 100, zaeh: .7 + Math.random() * .9, zx: this.nest.x, zy: this.nest.y }; this.ameisen.push(n); if (this.sammel) this.zumTreffpunkt(n); },
  neuerGegner(art, x, y) { const hp = (art === 'spinne' ? 46 : art === 'marienkaefer' ? 34 : 38) * S().gegnerHp; return { art, x, y, hx: x, hy: y, a: 0, hp, max: hp, cd: 1, ph: 0, n: 0, zx: x, zy: y, zt: 0, st: 'hin', beute: 0, h: 0, reich: { feindnest: 74, specht: 78, trupp: 52, sammler: 46 }[art] || 40 }; },
  freie(alle = false) { let n = 0; for (const a of this.ameisen) if (a.st === 'nest' && (alle || a.k === 'arb')) n++; return n; },
  eier(n) {
    if (this.nr === 9 && this.voll(n)) return; const p = n * 2, platz = this.platz(); if (this.eiweiss < p) { Ton.spiel('nein'); return Anzeige.meldung(`${n} ${n === 1 ? 'Ei kostet' : 'Eier kosten'} ${p} Eiweiß. Noch nötig: ${p - Math.floor(this.eiweiss)}. Tote Insekten bringen Eiweiß.`, true); }
    if (this.brutZahl() + n > platz) { Ton.spiel('nein'); return Anzeige.meldung(`In die Brutkammer passen nur ${platz}.${this.stufe < 2 ? ' Baue das Nest aus!' : ''}`, true); }
    this.eiweiss -= p; for (let i = 0; i < n; i++) this.brut.push(-i * .7); Ton.spiel('ei'); this.erst.ei = 1;
  },
  /* Nest ausbauen: Stufe 2 schaltet Zweignester frei, Stufe 3 gehört zum Ziel */
  preis(s = this.stufe) { return s === 1 ? [20, 8] : s === 2 || this.nr < 8 ? [this.zielZucker, 20] : s === 3 ? [220, 80] : [450, 180]; },
  /* Neststufe, wenn alles Eingereihte fertig ist */
  geplant() { return this.stufe + (this.bauT > 0 ? 1 : 0) + this.nestPlan; },
  ausbau() {
    const s = this.geplant(); if (s >= this.maxStufe()) return Anzeige.meldung(this.stufe >= s ? 'Das Nest ist fertig ausgebaut.' : 'Alles ist schon eingeplant.');
    const [z, e] = this.preis(s), fz = Math.ceil(z - this.zucker), fe = Math.ceil(e - this.eiweiss); if (fz > 0 || fe > 0) { Ton.spiel('nein'); return Anzeige.meldung(`${this.zeitName(s + 1)} kostet ${z} Zucker und ${e} Eiweiß. Noch nötig: ${[fz > 0 ? fz + ' Zucker' : '', fe > 0 ? fe + ' Eiweiß' : ''].filter(Boolean).join(' und ')}.`, true, 6); }
    this.zucker -= z; this.eiweiss -= e; Ton.spiel('los'); if (this.bauT > 0) { this.nestPlan++; Anzeige.meldung(`Eingereiht: ${this.zeitName(s + 1)}.`); } else { this.bauT = 10; Anzeige.meldung(this.nr >= 8 ? `Bald beginnt die ${this.zeitName(s + 1)}.` : `Das Nest wächst auf Stufe ${s + 1}.`); }
  },
  /* Spuren */
  schiebeRaus(p, plus = 20) { for (const h of this.hind) { const dx = p[0] - h.x, dy = p[1] - h.y, d = Math.hypot(dx, dy) || 1, R = h.r + plus; if (d < R) { p[0] = h.x + dx / d * R; p[1] = h.y + dy / d * R; } } p[0] = clamp(p[0], 12, this.W - 12); p[1] = clamp(p[1], 12, this.H - 12); return p; },
  /* Wegsuche: kürzester Weg über Punkte rund um die Hindernisse (A*) */
  freieSicht(a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], q = dx * dx + dy * dy || 1; for (const h of this.hind) { const k = clamp(((h.x - a[0]) * dx + (h.y - a[1]) * dy) / q, 0, 1), x = a[0] + dx * k - h.x, y = a[1] + dy * k - h.y, R = h.r + 25; if (x * x + y * y < R * R) return false; } return true; },
  knoten() {
    if (this.netz) return this.netz; const p = []; for (const h of this.hind) for (let i = 0; i < 12; i++) { const w = i / 12 * TAU, R = (h.r + 26) / Math.cos(Math.PI / 12) + 1, x = h.x + Math.cos(w) * R, y = h.y + Math.sin(w) * R; if (x > 12 && y > 12 && x < this.W - 12 && y < this.H - 12 && !this.hind.some(o => o !== h && Math.hypot(o.x - x, o.y - y) < o.r + 26)) p.push([x, y]); }
    /* Nachbarn erst ausrechnen, wenn die Suche dort vorbeikommt. Auf großen Karten zählen nur Nachbarn in der Nähe. */
    const zeilen = [], weit = this.hind.length > 40 ? 950 : 1e9, n = i => zeilen[i] || (zeilen[i] = p.map(b => { const a = p[i], d = Math.hypot(a[0] - b[0], a[1] - b[1]); return a !== b && d < weit && this.freieSicht(a, b) ? d : 0; }));
    return this.netz = { p, n };
  },
  weg(ax, ay, bx, by) {
    const A = [ax, ay], B = [bx, by], a = this.schiebeRaus([ax, ay], 27), b = this.schiebeRaus([bx, by], 27); let ecken = [a, b];
    if (!this.freieSicht(a, b)) { const { p, n } = this.knoten(), N = p.length, d = p.map(q => this.freieSicht(a, q) ? Math.hypot(a[0] - q[0], a[1] - q[1]) : 1e9), vor = new Array(N).fill(-1), zu = new Array(N).fill(false), luft = p.map(q => Math.hypot(q[0] - b[0], q[1] - b[1])); let best = 1e9, ende = -1;
      for (;;) { let i = -1; for (let k = 0; k < N; k++) if (!zu[k] && d[k] < 1e9 && (i < 0 || d[k] + luft[k] < d[i] + luft[i])) i = k; if (i < 0 || d[i] + luft[i] >= best) break; zu[i] = true; if (this.freieSicht(p[i], b)) { const l = d[i] + Math.hypot(p[i][0] - b[0], p[i][1] - b[1]); if (l < best) { best = l; ende = i; } } const z = n(i); for (let k = 0; k < N; k++) if (z[k] && d[i] + z[k] < d[k]) { d[k] = d[i] + z[k]; vor[k] = i; } }
      if (ende >= 0) { const m = []; for (let i = ende; i >= 0; i = vor[i]) m.push(p[i]); ecken = [a, ...m.reverse(), b]; } }
    ecken = [A, ...ecken, B]; const o = [A]; let l = 0; for (let i = 1; i < ecken.length; i++) { const u = ecken[i - 1], v = ecken[i], q = Math.hypot(v[0] - u[0], v[1] - u[1]); l += q; for (let k = 1, c = Math.ceil(q / 12); k <= c; k++) o.push([u[0] + (v[0] - u[0]) * k / c, u[1] + (v[1] - u[1]) * k / c]); } o.lang = l; return o;
  },
  basen() { return [this.nest, ...this.posten.filter(p => p.fertig && p.art === 'zweig')]; },
  route(x, y) { let best = null; for (const b of this.basen()) { const p = this.weg(b.x, b.y, x, y); if (!best || p.lang < best.pts.lang) best = { pts: p, b }; } return best; },
  glaette(p) { /* zwei Runden Mittelwert, dann gleichmäßig alle 8 Punkte */
    for (let k = 0; k < 3; k++) { const q = p.map(a => a.slice()); for (let i = 1; i < p.length - 1; i++) q[i] = this.schiebeRaus([(p[i - 1][0] + p[i][0] * 2 + p[i + 1][0]) / 4, (p[i - 1][1] + p[i][1] * 2 + p[i + 1][1]) / 4]); p = q; }
    const o = [p[0]]; let rest = 8; for (let i = 1; i < p.length; i++) { let [ax, ay] = p[i - 1]; const [bx, by] = p[i]; let d = Math.hypot(bx - ax, by - ay); while (d >= rest) { ax += (bx - ax) / d * rest; ay += (by - ay) / d * rest; o.push([ax, ay]); d = Math.hypot(bx - ax, by - ay); rest = 8; } rest -= d; } return o;
  },
  ortBei(x, y, plus = 34) { let b = null, bd = 1e9; for (const o of this.orte) { const d = Math.hypot(o.x - x, o.y - y); if (d < o.d.r + plus && d < bd && lebt(o)) { bd = d; b = o; } } return b || (plus !== 30 && Boden.pflanze(this, x, y)) || null; },
  /* Ein Ziel z ist { ort }, { foe }, { posten } oder { x, y } für eine Wache */
  spurZu(z) {
    const q = z.ort || z.foe || z.posten || z, { pts: roh, b } = this.route(q.x, q.y); let pts = roh.length > 2 ? this.glaette(roh) : roh.concat([[q.x + 8, q.y]]);
    const bahn = (this.spuren.filter(t => !t.tot).length % 3 - 1) * 10; if (bahn) { const n = pts.length; pts = pts.map((p, i) => { const u = pts[Math.max(0, i - 1)], v = pts[Math.min(n - 1, i + 1)], l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, k = bahn * Math.min(1, i / 10, (n - 1 - i) / 10); return [p[0] - (v[1] - u[1]) / l * k, p[1] + (v[0] - u[0]) / l * k]; }); }
    let L = Math.max(8, (pts.length - 1) * 8); if (z.ort) L = Math.max(16, L - z.ort.d.r * .7); const pfad = new Path2D(); pts.forEach((p, i) => { if (i * 8 <= L) i ? pfad.lineTo(p[0], p[1]) : pfad.moveTo(p[0], p[1]); }); return { pts, L, b, pfad };
  },
  mache(z) { const tr = Object.assign({ z, ort: z.ort || null, foe: z.foe || null, posten: z.posten || null, f: z.ort ? FARBE[z.ort.d.art] : z.foe ? '#c22a1e' : FARBE.wache, tot: false, alpha: 1, warteSeit: 0, wz: 0, plan: [], next: null, nach: false, v: 0, nr: 0 }, this.spurZu(z)); this.spuren.push(tr); return tr; },
  neueSpur(z, n) { const tr = this.mache(z); let nr = 1; while (this.spuren.some(t => t !== tr && t.alpha > 0 && t.nr === nr && !t.tot)) nr++; tr.nr = nr; this.erst.spur = 1; this.schicke(tr, n); return tr; },
  gueltig(z) { return z.ort ? lebt(z.ort) : z.foe ? this.gegner.includes(z.foe) : z.posten ? !z.posten.fertig : true; },
  /* Aufgabe erledigt: nächste aus der Liste holen */
  weiter(tr) {
    if (tr.tot) return; let z = null; while (tr.plan.length && !z) { const k = tr.plan.shift(); if (this.gueltig(k)) z = k; } if (!z && tr.posten) { const p = this.wartend()[0]; if (p) z = { posten: p }; } if (!z && tr.ort && !tr.beute && this.lehre < 0) z = this.naechstes(tr); if (!z) return this.rufe(tr);
    const nt = this.mache(z); nt.plan = tr.plan; nt.nr = tr.nr; nt.nach = tr.nach; tr.plan = []; tr.tot = true; tr.next = nt; if (this.gewaehlt === tr) this.gewaehlt = nt; if (this.blatt === tr) this.blatt = nt;
    for (const a of this.ameisen) if (a.tr === tr && !a.last && a.st !== 'trag' && a.st !== 'kampf') this.geheWeiter(a); if (this.lehre < 0) Anzeige.meldung(`Eine Gruppe macht weiter: ${this.name(z)}.`);
  },
  geheWeiter(a) { let t = a.tr; while (t && t.tot && t.next) t = t.next; a.tr = t; if (!t) return this.geheHeim(a); if (!t.tot) return this.geheDirekt(a, t); a.s = this.naheAuf(t, a.x, a.y); a.st = 'zurueck'; },
  hat(tr) { return this.ameisen.some(a => { if (a.neu === tr) return true; let t = a.tr; while (t) { if (t === tr) return true; t = t.next; } return false; }); },
  zahl(tr) { let n = 0; for (const a of this.ameisen) { let t = a.tr; while (t && t.next) t = t.next; if (t === tr) n++; } return n; },
  /* Was tut die Gruppe? Zeichen und Farben sind überall gleich: oben in der Leiste, an der Spur, auf den Schildern */
  artVon(t) { return t.ort ? t.ort.d.art : t.foe ? 'kampf' : t.posten ? 'bau' : 'wache'; },
  sucheZiel() { if (uhr < this.zeigBis) return true; for (const a of this.sel) if (a.k === 'arb') return true; return false; },
  artMarke(x, y, t) { const art = this.artVon(t); if (x < -20 || y < -20 || x > vw + 20 || y > vh + 20 || this.markenDa.some(q => q[2] === art && Math.hypot(q[0] - x, q[1] - y) < 70)) return; this.markenDa.push([x, y, art]); ARTBILD.male(art, x, y); },
  gruppen() { return this.spuren.filter(t => !t.tot).sort((a, b) => a.nr - b.nr); },
  name(z) { return z.ort ? z.ort.d.t : z.foe ? 'Angriff' : z.posten ? BAU[z.posten.art].t + ' bauen' : 'Wache'; },
  schicke(tr, n) { const l = this.ameisen.filter(a => a.st === 'nest' && (a.k === 'arb' || !(tr.ort || tr.posten))).sort((a, b) => (b.k !== 'arb') - (a.k !== 'arb') || (b.b === tr.b) - (a.b === tr.b)).slice(0, n); l.forEach((a, i) => { a.st = 'bereit'; a.t = i * .13; a.tr = tr; a.s = 0; }); Ton.spiel('los'); },
  rufe(tr) { tr.tot = true; tr.plan = []; if (this.gewaehlt === tr) { this.gewaehlt = null; if (this.modus === 'danach') this.setzeModus(null); } for (const a of this.ameisen) if (a.neu === tr) a.neu = null; else if (a.tr === tr && a.st === 'marsch') this.geheHeim(a); else if (a.tr === tr) { if (['hin', 'warte', 'wache', 'melk'].includes(a.st)) { a.s = this.naheAuf(tr, a.x, a.y); a.st = 'zurueck'; } else if (a.st === 'bereit' || a.st === 'anreise' || a.st === 'heil') { a.st = 'nest'; a.tr = null; a.t = 0; } } },
  bei(tr, s) { const f = clamp(s, 0, tr.L) / 8, i = Math.min(tr.pts.length - 1, Math.floor(f)), j = Math.min(tr.pts.length - 1, i + 1), a = tr.pts[i], b = tr.pts[j], k = f - i; P[0] = a[0] + (b[0] - a[0]) * k; P[1] = a[1] + (b[1] - a[1]) * k; P[2] = b[0] - a[0]; P[3] = b[1] - a[1]; return P; },
  /* Raster: In den meisten Feldern steht kein Hindernis, dort muss keine Ameise suchen */
  steinNetz() {
    const H = this.hind, n = this.steine; if (n && n.H === H && n.n === H.length && n.W === this.W) return n; const Q = 64, w = Math.ceil(this.W / Q) + 12, h = Math.ceil(this.H / Q) + 12, b = new Uint8Array(w * h); for (const o of H) { const R = o.r + 8; for (let i = Math.floor((o.x - R) / Q) + 6; i <= Math.floor((o.x + R) / Q) + 6; i++) for (let j = Math.floor((o.y - R) / Q) + 6; j <= Math.floor((o.y + R) / Q) + 6; j++) if (i >= 0 && j >= 0 && i < w && j < h) b[j * w + i] = 1; }
    return this.steine = { H, n: H.length, W: this.W, leer: (x, y) => { const i = Math.floor(x / Q) + 6, j = Math.floor(y / Q) + 6; return i >= 0 && j >= 0 && i < w && j < h && !b[j * w + i]; } };
  },
  gehe(a, x, y, v, dt) {
    const dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy); if (d < .5) return d; const w = Math.atan2(dy, dx); let dw = w - a.a; dw = Math.atan2(Math.sin(dw), Math.cos(dw)); a.a += dw * Math.min(1, dt * 12); const s = Math.min(d, v * dt); a.x += dx / d * s; a.y += dy / d * s; a.ph += s * .16;
    const N = this.steinNetz(); if (N.leer(a.x, a.y)) return d; for (const h of this.hind) { const nx = a.x - h.x, ny = a.y - h.y, R = h.r + 7; if (nx > R || nx < -R || ny > R || ny < -R) continue; const q = Math.hypot(nx, ny) || 1; if (q < R) { /* am Hindernis entlanggleiten, zur Zielseite hin */ const k = (dy * nx - dx * ny >= 0 ? 1 : -1) * s; a.x = h.x + nx / q * R - ny / q * k; a.y = h.y + ny / q * R + nx / q * k; } } return d;
  },
  folge(a, dir, v, dt) { const p = this.bei(a.tr, a.s), l = Math.hypot(p[2], p[3]) || 1, x = p[0] - p[3] / l * a.off, y = p[1] + p[2] / l * a.off; if (this.gehe(a, x, y, v * 1.5, dt) < 22) a.s = clamp(a.s + dir * v * dt, 0, a.tr.L); },
  lagere(art, n, x, y) { this[art] += n; Ton.spiel('futter'); this.texte.push({ x, y: y - 24, t: 1.3, s: '+' + n, f: FARBE[art] }); },
  schritt(dt) {
    if (this.fertig) return; this.t += dt; const N = this.nest, st = S(), T = this.lehre >= 0, v = (this.zucker > 0 ? 86 : 46) * (this.stufe > 1 ? (this.nr >= 8 ? 1.08 + .04 * (this.stufe - 1) : 1.12) : 1) * (1 + this.plus('duft')) * (this.frost !== undefined && this.nr === 7 && this.frost <= 0 && !this.finale ? .7 : 1) * (this.klima ? this.klima.v : 1) * (this.volkArt === 'schnapp' ? 1.12 : 1); if (T) this.t = 0;
    if (!T) this.zucker = Math.max(0, this.zucker - this.ameisen.length * st.zucker * this.spar() * (this.klima ? this.klima.zucker : 1) * dt);
    if (this.bauT > 0 && (this.bauT -= dt) <= 0) { this.bauT = 0; this.stufe++; if (this.nestPlan > 0) { this.nestPlan--; this.bauT = 10; } Ton.spiel('sieg'); if (this.nr >= 8) this.neueZeit(); else Anzeige.meldung(this.stufe === 2 ? 'Stufe 2! Mehr Brut, schnellere Ameisen, und unter „Bauen“ gibt es Neues.' : 'Stufe 3! Ein prächtiges Nest.', false, 7); }
    this.versorge(dt, T);
    for (let i = this.brut.length - 1; i >= 0; i--) if ((this.brut[i] += dt) > (this.stufe > 1 ? 14 : 18) * this.brutZeit()) { this.brut.splice(i, 1); this.neueAmeise(); Ton.spiel('schluepf'); }
    /* Ameisen */
    for (const a of this.ameisen) {
      if (a.kl > 0 && a.st !== 'melk') { a.kl = Math.max(0, a.kl - dt * 3); a.oben = a.runter = false; } /* mitten im Klettern umentschieden: schnell hinunter */
      if (a.scheu > 0) { a.scheu -= dt; a.x = clamp(a.x + a.sx * 190 * dt, 8, this.W - 8); a.y = clamp(a.y + a.sy * 190 * dt, 8, this.H - 8); a.a = Math.atan2(a.sy, a.sx); a.ph += dt * 24; this.schiebeA(a); continue; }
      if (a.l < 22 && this.nr >= 8 && this.zucker > 5 && (a.st === 'hin' || a.st === 'melk' || a.st === 'wache') && a.tr && !a.tr.foe) a.st = 'zurueck';
      switch (a.st) {
        case 'nest': if ((a.t -= dt) <= 0) { const w = Math.random() * TAU, q = 14 + Math.random() * 46; a.zx = a.b.x + Math.cos(w) * q; a.zy = a.b.y + Math.sin(w) * q; a.t = 1 + Math.random() * 3; } this.gehe(a, a.zx, a.zy, 34, dt); break;
        /* Schwer Verletzte ruhen sich im Nest aus und gehen danach zurück an die Arbeit */
        case 'heil': if ((a.t -= dt) <= 0) { const w = Math.random() * TAU, q = 10 + Math.random() * 34; a.zx = a.b.x + Math.cos(w) * q; a.zy = a.b.y + Math.sin(w) * q; a.t = 2 + Math.random() * 3; } this.gehe(a, a.zx, a.zy, 20, dt); if (a.l > 92 || this.zucker <= 0) { if (a.tr && !a.tr.tot) { a.st = 'hin'; a.s = 0; } else { a.st = 'nest'; a.tr = null; a.t = 0; } } break;
        case 'bereit': if ((a.t -= dt) <= 0) a.st = Math.hypot(a.x - a.tr.b.x, a.y - a.tr.b.y) > 110 ? 'anreise' : 'hin'; break;
        case 'anreise': if (this.gehe(a, a.tr.b.x, a.tr.b.y, v, dt) < 40) { a.st = 'hin'; a.s = 0; } break;
        case 'marsch': this.marschiere(a, v, dt); break;
        case 'hin': this.folge(a, 1, v, dt); if (a.s >= a.tr.L) { const o = a.tr.ort; if (a.tr.foe) { a.st = 'kampf'; a.foe = a.tr.foe; a.befehl = true; } else if (!o) { a.st = 'wache'; a.t = 0; } else if (!lebt(o)) { this.leer(a.tr); if (a.st === 'hin') this.geheWeiter(a); } else if (o.d.need === 1) { a.st = 'melk'; a.t = ERNTE[o.art] || 1.2; a.ph0 = Math.atan2(a.y - o.y, a.x - o.x) + (Math.random() - .5) * 1.5; } else { a.st = 'warte'; a.t = 0; } } break;
        case 'warte': { const o = a.tr.ort, w = a.ph0 = a.ph0 || Math.random() * TAU; if (o.n <= 0) { this.leer(a.tr); if (a.st === 'warte') this.geheWeiter(a); break; } if (this.gehe(a, o.x + Math.cos(w) * o.d.r, o.y + Math.sin(w) * o.d.r, 60, dt) < 12) a.t += dt; break; }
/* Ernten dauert: Läuse mit den Fühlern streicheln, Eis lecken, Apfel abbeißen */
        case 'melk': { const o = a.tr.ort, w = a.ph0 = a.ph0 || Math.random() * TAU; if (!lebt(o)) { this.leer(a.tr); if (a.st === 'melk') this.geheWeiter(a); break; } if (o.laeuse !== undefined) { if (Boden.melke(this, a, o, dt)) { a.st = 'zurueck'; if (!lebt(o)) this.leer(a.tr); } break; } const q = o.d.r * .85, x = o.x + Math.cos(w) * q, y = o.y + Math.sin(w) * q * .8; if (this.gehe(a, x, y, 60, dt) > 9) break; a.dran = true; const z = w + Math.PI; a.a += Math.atan2(Math.sin(z - a.a), Math.cos(z - a.a)) * Math.min(1, dt * 9); if ((a.t -= dt) <= 0 && o.n >= 1) { o.n--; a.last = o.d; a.dran = false; a.st = 'zurueck'; if (!lebt(o)) this.leer(a.tr); } break; }
        case 'wache': if ((a.t -= dt) <= 0) { const p = this.bei(a.tr, a.tr.L), w = Math.random() * TAU, q = Math.sqrt(Math.random()) * (a.tr.breit || 60); a.zx = p[0] + Math.cos(w) * q; a.zy = p[1] + Math.sin(w) * q; a.t = 1 + Math.random() * 2; } this.gehe(a, a.zx, a.zy, 44, dt); break;
        case 'zurueck': this.folge(a, -1, a.last ? v * .8 : v, dt); if (a.s <= 4) this.daheim(a); break;
        case 'heim': if (this.gehe(a, a.b.x, a.b.y, v, dt) < 24) this.daheim(a); break;
        case 'kampf': { const f = a.foe, d = f ? Math.hypot(f.x - a.x, f.y - a.y) : 999; if (!f || f.hp <= 0 || (f.art === 'baer' && f.st === 'weg') || (d > 230 && !a.befehl)) { a.foe = null; a.befehl = false; this.geheWeiter(a); break; } const w = a.ph0 = a.ph0 || Math.random() * TAU; const q = this.werte(a.k), R = (f.reich || 40) + q.weit * (1 + this.plus('gift')), r = R * (q.weit ? .9 : .68); if (a.k === 'sonder' && Voelker.tat(this, a, f, d, R, dt)) break; if (d > R) this.gehe(a, f.x + Math.cos(w) * r, f.y + Math.sin(w) * r, 120, dt); else if (f.h > 20) { a.ph += dt * 3; } else { if (a.k === 'sonder') Voelker.treffer(this, a, f, dt); f.n += q.zaehlt; f.hp -= .8 * (1 + this.plus('kiefer')) / zaeh(f) * (klein(f) ? q.kraft : q.gross) * (f.stark ? 1.8 : 1) * dt; if (q.weit && q.tat !== 'fesseln' && (a.spr = (a.spr || 0) - dt) <= 0) { a.spr = .6 + Math.random() * .5; this.strahl(a.x, a.y, 10, f.x, f.y); } a.a = Math.atan2(f.y - a.y, f.x - a.x); a.ph += dt * 14; } break; }
      }
    }
    /* Gruppen packen an */
    for (const tr of this.spuren) {
      const o = tr.ort; if (!o || o.d.need === 1) continue; let w = this.ameisen.filter(a => a.tr === tr && a.st === 'warte');
      const griff = w.filter(a => a.t > 1); /* erst eine Sekunde zupacken */ if (griff.length >= o.d.need && o.n > 0) { w = griff.slice(0, o.d.need); o.n--; const l = { tr, d: o.d, art: o.art, gr: o.gr, s: tr.L, x: o.x, y: o.y, a: w, sw: 0 }; for (const a of w) a.st = 'trag'; this.lasten.push(l); if (o.n <= 0) this.leer(tr); tr.warteSeit = 0; }
      else if (w.length && !tr.tot) { let alle = 0; for (const a of this.ameisen) if (a.tr === tr) alle++; if (alle < o.d.need && (tr.warteSeit += dt) > 3) { tr.warteSeit = -9; Ton.spiel('nein'); Anzeige.meldung(`Hier sind ${alle}. Zum Tragen braucht ihr ${o.d.need}. Wie viele fehlen? Schicke noch ein paar dazu.`, true, 7); } }
    }
    for (const l of this.lasten) {
      let da = true; const n = l.a.length, r = l.d.r * .82; for (let i = 0; i < n; i++) { const a = l.a[i], w = i / n * TAU + .3; const d = this.gehe(a, l.x + Math.cos(w) * r, l.y + Math.sin(w) * r, 130, dt); if (d > 12) da = false; if (l.los) { const p = this.bei(l.tr, l.s); a.a = Math.atan2(-p[3], -p[2]); } }
      if (da || l.los) { l.los = true; l.s -= v * .55 * dt; const p = this.bei(l.tr, l.s), f = Math.min(1, dt * 5); l.x += (p[0] - l.x) * f; l.y += (p[1] - l.y) * f; if (l.s <= 6) { l.fertig = true; this.lagere(l.d.art, l.d.wert, l.x, l.y); for (const a of l.a) { a.s = 0; this.daheim(a); } } }
    }
    if (this.lasten.some(l => l.fertig)) this.lasten = this.lasten.filter(l => !l.fertig);
    for (const tr of this.spuren.slice()) if (!tr.tot) {
      if (!this.hat(tr)) { this.rufe(tr); continue; }
      if (tr.foe && (!this.gegner.includes(tr.foe) || (tr.foe.art === 'baer' && tr.foe.st === 'weg'))) { this.weiter(tr); continue; }
      if (tr.posten) { let k = 0; for (const a of this.ameisen) if (a.tr === tr && a.st === 'wache') k++; tr.posten.bau += k * dt / BAU[tr.posten.art].zeit * (this.volkArt === 'weber' ? 1.5 : 1); if (tr.posten.bau >= 1) { const o = this.bauFertig(tr.posten); if (o && !tr.plan.length) tr.plan.push({ ort: o }); this.weiter(tr); if (tr.posten.art === 'zweig') this.umlenken(); } continue; }
      /* Wache mit weiteren Aufgaben: 20 Sekunden, dann weiter */
      if (!tr.ort && !tr.foe && tr.plan.length && this.ameisen.some(a => a.tr === tr && a.st === 'wache') && (tr.wz += dt) > 20) this.weiter(tr);
    }
    if ((this.bauUhr -= dt) <= 0) { this.bauUhr = 1; this.verteile(); }
    for (const tr of this.spuren) if (tr.tot && !this.ameisen.some(a => a.tr === tr) && !this.lasten.some(l => l.tr === tr)) tr.alpha -= dt * .13; this.duften(dt); this.spuren = this.spuren.filter(t => t.alpha > 0); for (const o of this.orte) if (o.rest !== undefined && (o.rest -= dt) <= 0) o.n = 0; this.orte = this.orte.filter(lebt);
    this.kaempfe(dt); this.bautenTakt(dt); this.kammerTakt(dt); this.pflege(dt); this.jagdTakt(dt); this.patrTakt(dt);
    /* Neues Futter und Überfälle */
    if (!T && this.f.nachschub && (this.naechstesFutter -= dt) <= 0) { this.naechstesFutter = 32; const knapp = this.nr !== 3 && this.suessNah([N], 1e9) < 60; if (knapp || this.orte.filter(o => o.art !== 'tote').length < 10) for (let i = 0; i < 30; i++) { const w = Math.random() * TAU, q = 260 + Math.random() * 330, x = N.x + Math.cos(w) * q, y = N.y + Math.sin(w) * q; if (x < 60 || y < 60 || x > this.W - 60 || y > this.H - 60 || this.hind.some(h => Math.hypot(h.x - x, h.y - y) < h.r + 45) || this.orte.some(o => Math.hypot(o.x - x, o.y - y) < 140) || (this.plaetze && this.plaetze.some(p => Math.hypot(p.x - x, p.y - y) < 130)) || this.gegner.some(f => f.art === 'spinne' && Math.hypot(f.hx - x, f.hy - y) < 380)) continue; /* nie im Revier der Spinne */ let fleisch = 0; for (const o of this.orte) if (o.art === 'tote') continue; else if (o.d.art === 'eiweiss') fleisch += o.n * o.d.wert; /* Es kommt, was fehlt */ const mager = this.zucker > 60 && fleisch < 36 && this.eiweiss < this.ameisen.length * .6, art = mager ? (this.ameisen.length > 30 && Math.random() < .5 ? 'raupe' : 'fliege') : knapp ? 'eis' : Math.random() < .62 ? 'fliege' : 'krumen'; /* Zucker geht nie ganz aus */ Boden.neu(this, art, x, y, art === 'eis' ? 70 : art === 'raupe' ? 1 : 1 + mager + Math.floor(Math.random() * 3)); if (art === 'eis') Anzeige.meldung(Boden.bei(this, x, y) === 'weg' ? 'Platsch! Jemand hat wieder Eis verkleckert. Sieh dich um!' : 'Plopp! In der Wiese ist reifes Obst heruntergefallen. Sieh dich um!'); break; } }
    if (!T && this.f.raub && (this.naechsterRaub -= dt) <= 0) { this.naechsterRaub = st.raubAlle; const links = Math.random() < .5, k = this.neuerGegner('kaefer', links ? -60 : this.W + 60, 300 + Math.random() * 700); this.gegner.push(k); Ton.spiel('alarm'); Anzeige.meldung('Ein Laufkäfer kommt zum Nest! Tippe ihn an, um anzugreifen.', true, 5); }
    Ton.spannung = this.gegner.some(f => f.art === 'marienkaefer') || (this.nr === 9 && (this.plaene.length > 0 || this.wetter.art !== 'sonne')); Ton.gefahr = !!this.stoss || (this.nr === 9 && this.schritte.length > 0) || this.gegner.some(f => f.art !== 'spinne' && f.art !== 'feindnest' && f.art !== 'marienkaefer' && !JAGD[f.art] && f.st !== 'weg' && (!f.ki || (f.spieler && f.st === 'hin')) || (f.n > 0 && !JAGD[f.art]));
    for (const x of this.texte) { x.t -= dt; x.y -= 26 * dt; } this.texte = this.texte.filter(x => x.t > 0);
    if (T) return; if (this.f.takt) this.f.takt.call(this, dt); this.stossTakt(dt);
    const zl = this.f.ziele.call(this); if (this.f.fertig ? this.f.fertig.call(this) : zl.every(z => z[1])) { this.fertig = true; this.anzeige(); if (this.f.ende) return this.f.ende.call(this, true); const [ti, tx, st3] = this.f.sieg.call(this), z = this.f.zeit(); return ergebnis(this.nr, ti, tx, [['Mission geschafft', true], [`Schneller als ${minuten(z)} (${minuten(this.t)})`, this.t < z], st3]); }
    const v2 = this.f.verloren ? this.f.verloren.call(this) : this.ameisen.length < 4 && !this.brut.length && this.eiweiss < 2 && 'Es sind zu wenige Ameisen übrig, um Beute zu tragen. Tipp: Lies im Forscherbuch nach, ab wie vielen Ameisen die Säure gegen die Spinne richtig wirkt.'; if (v2) { this.fertig = true; if (this.f.ende) return this.f.ende.call(this, false); return niederlage(this.nr, v2); }
  },
  /* Schnabelstoß von oben: Schatten antippen, dann laufen alle weg */
  neuerStoss(x, y, r, von, t) { this.stoss = { x, y, r, von, t, t0: t, weg: false }; Ton.spiel('alarm'); },
  ducke() { const s = this.stoss; if (!s || s.weg) return; s.weg = true; Ton.spiel('tipp'); for (const a of [...this.ameisen, ...(this.pr || [])]) { const dx = a.x - s.x, dy = a.y - s.y, d = Math.hypot(dx, dy) || 1; if (d < s.r + 14 && a.st !== 'trag') { a.scheu = .75; a.sx = dx / d; a.sy = dy / d; } } this.texte.push({ x: s.x, y: s.y - 20, t: 1.2, s: 'Weg hier!', f: '#2e6b12' }); },
  stossTakt(dt) { const s = this.stoss; if (!s) return; for (const p of this.pr || []) if (p.scheu > 0) { p.scheu -= dt; p.x += p.sx * 150 * dt; p.y += p.sy * 150 * dt; } if ((s.t -= dt) > 0) return; Ton.spiel('biss'); if (!s.weg) { let n = 0; const max = { specht: 5, baer: 7, schuh: 8 }[s.von] || 3; for (const a of this.ameisen) if (n < max && a.st !== 'trag' && Math.hypot(a.x - s.x, a.y - s.y) < s.r) { a.tot = true; n++; this.verloren++; if (!['baer', 'specht', 'amsel'].includes(s.von)) this.leiche(a.x, a.y); /* sonst aufgefressen */ } let m = 0; if (this.pr) for (const p of this.pr) if (m < 3 && p.st !== 'fliegt' && p.st !== 'nest' && Math.hypot(p.x - s.x, p.y - s.y) < s.r) { p.weg = true; m++; this.prWeg++; } if (m) this.pr = this.pr.filter(p => !p.weg); if (n + m) { this.texte.push({ x: s.x, y: s.y, t: 1.3, s: '−' + (n + m), f: '#b3261e' }); if (!this.erst.stoss) { this.erst.stoss = 1; Anzeige.meldung('Tippe auf den Schatten, bevor der Schnabel kommt!', true, 6); } } this.ameisen = this.ameisen.filter(a => !a.tot); } s.fertig = (s.fertig || 0) + 1; this.stoss = null; this.schnabel = { x: s.x, y: s.y, von: s.von, t: s.von === 'schuh' ? .9 : .45 }; },
  schiebeA(a) { for (const h of this.hind) { const nx = a.x - h.x, ny = a.y - h.y, R = h.r + 7; if (nx > R || nx < -R || ny > R || ny < -R) continue; const q = Math.hypot(nx, ny) || 1; if (q < R) { a.x = h.x + nx / q * R; a.y = h.y + ny / q * R; } } },
  /* Zucker ist die Energie des Volks. Leer: erst langsam, nach 15 Sekunden verlieren alle Leben. Mit Zucker erholen sie sich, im Nest am schnellsten. */
  /* Zucker, der in Reichweite der Nester liegt und nicht von einer Spinne bewacht wird. Läuse zählen nur ein wenig mit, sie geben langsam. */
  suessNah(basen, R) { let s = 0; for (const o of this.orte) if (o.d.art === 'zucker' && lebt(o) && basen.some(b => Math.hypot(b.x - o.x, b.y - o.y) < R) && !this.gegner.some(f => f.art === 'spinne' && Math.hypot((f.hx || f.x) - o.x, (f.hy || f.y) - o.y) < 270)) s += o.laeuse ? o.laeuse * 1.5 : o.n * o.d.wert; return s; },
  /* So viel sollte für n Ameisen mindestens daliegen: Vorrat für anderthalb Minuten und eine kleine Reserve */
  suessSoll(n) { return 40 + n * S().zucker * 90; },
  reicht() { return this.zucker / Math.max(.001, this.ameisen.length * S().zucker * this.spar() * (this.klima ? this.klima.zucker : 1)); },
  versorge(dt, T) {
    if (T) return; const leer = this.zucker <= 0; this.hunger = leer ? this.hunger + dt : 0;
    if (leer && !this.erst.leer) { this.erst.leer = 1; Ton.spiel('nein'); Anzeige.meldung('Kein Zucker mehr! Deine Ameisen werden langsam. In 15 Sekunden verlieren sie Leben. Holt schnell Zucker!', true, 8); }
    else if (!leer && this.reicht() < 25 && !this.erst.knapp) { this.erst.knapp = 1; Anzeige.meldung(`Der Zucker reicht nur noch ${Math.round(this.reicht())} Sekunden. Schickt Ameisen zu Eis, Apfel oder Krümeln.`, true, 7); } if (this.zucker > 8) this.erst.leer = 0; if (this.reicht() > 60) this.erst.knapp = 0;
    const not = leer && this.hunger > 15, boden = S().hungertod ? 0 : 25; let n = this.ameisen.length;
    for (const a of this.ameisen) { if (not) { a.l -= 1.6 * a.zaeh * (S().hungertod || .6) * dt; if (a.l <= boden) { if (boden || n <= 6 || a.st === 'trag') a.l = Math.max(boden, 1); else { a.tot = true; n--; this.verloren++; this.leiche(a.x, a.y); this.texte.push({ x: a.x, y: a.y, t: 1.2, s: '✕', f: '#b3261e' }); if (!this.erst.tod) { this.erst.tod = 1; Anzeige.meldung('Eine Ameise ist verhungert. Zucker rettet die anderen!', true, 7); } } } } else if (!leer && a.l < 100 && a.st !== 'kampf') a.l = Math.min(100, a.l + (a.st === 'nest' || a.st === 'heil' ? 9 : 1.2) * dt); }
  },
  leben(tr) { let n = 0, l = 0; for (const a of this.ameisen) { let t = a.tr; while (t && t.next) t = t.next; if (t === tr) { n++; l += a.l; } } return n ? Math.round(l / n) : 0; },
  /* Lebensbalken: über verletzten Ameisen immer, über der angetippten Gruppe bei allen */
  lebensbalken() {
    /* Grünes Plus: diese Ameise wird gerade gesund */
    if (this.zucker > 0 && cam.z > .4) { g.strokeStyle = '#fffdf4'; let n = 0; for (const a of this.ameisen) { if (a.l > 97 || !(a.st === 'heil' || a.st === 'nest' || a.pflegt) || n++ > 60) continue; a.pflegt = 0; const q = (uhr * .8 + a.zaeh * 7) % 1, p = schirm(a.x, a.y, 18 + q * 20); if (p[2] >= 1) continue; g.globalAlpha = 1 - q; for (const [w, f] of [[6, '#fffdf4'], [3, '#2f9a2f']]) { g.lineWidth = w; g.strokeStyle = f; g.beginPath(); g.moveTo(p[0] - 4, p[1]); g.lineTo(p[0] + 4, p[1]); g.moveTo(p[0], p[1] - 4); g.lineTo(p[0], p[1] + 4); g.stroke(); } } g.globalAlpha = 1; }
    for (const a of this.ameisen) { if (a.k !== 'arb' ? cam.z < .3 : a.l > (this.nr === 9 ? 55 : 96) && !(this.sel.has(a) && a.l < 100)) continue; const p = schirm(a.x, a.y, 15); if (p[2] >= 1 || p[0] < 0 || p[1] < 0 || p[0] > vw || p[1] > vh) continue; const b = clamp(24 * cam.z, 16, 34), y = p[1] - clamp(9 * cam.z, 7, 14); g.fillStyle = '#2b1a17'; g.fillRect(p[0] - b / 2 - 1, y - 1, b + 2, 6); g.fillStyle = a.l > 60 ? '#7ddc4a' : a.l > 30 ? '#ffcf3f' : '#ff4d3d'; g.fillRect(p[0] - b / 2, y, b * a.l / 100, 4); }
  },
  /* Duftspuren wie in der Natur: Jede Ameise legt Duftstoff ab, mit Futter viel mehr. Er verfliegt ständig, bei Hitze schneller, und Regen wäscht ihn weg.
     So werden belebte Straßen kräftig, und verlassene verblassen (hier im Zeitraffer, in echt dauert es eher eine Stunde). Je Straße ein Wert alle 48 Punkte. */
  duften(dt) {
    if ((this.duftT = (this.duftT || 0) + dt) < .25) return; const t = this.duftT; this.duftT = 0; const W = this.wetter ? this.wetter.art : '', rest = Math.exp(-t / (W === 'regen' ? 11 : W === 'hitze' ? 17 : 28));
    for (const tr of this.spuren) { if (!tr.d) tr.d = new Float32Array(Math.ceil(tr.L / 48) + 1); for (let i = 0; i < tr.d.length; i++) tr.d[i] *= rest; tr.dv = (tr.dv || 0) + 1; }
    const lege = (tr, s, m) => { const f = clamp(s / 48, 0, tr.d.length - 1), i = Math.floor(f), k = f - i; tr.d[i] += m * (1 - k); if (k) tr.d[i + 1] += m * k; }; for (const a of this.ameisen) if (a.tr && a.tr.d && (a.st === 'hin' || a.st === 'zurueck')) lege(a.tr, a.s, (a.last ? 1 : .35) * t); for (const l of this.lasten) if (l.los && l.tr.d) lege(l.tr, l.s, l.a.length * .6 * t);
  },
  /* Stärke von 0 bis 1 an der Stelle s: Die ersten Ameisen machen viel aus, danach sättigt es sich */
  duftBei(tr, s) { if (!tr.d) return 0; const f = clamp(s / 48, 0, tr.d.length - 1), i = Math.floor(f), j = Math.min(i + 1, tr.d.length - 1); return 1 - Math.exp(-(tr.d[i] + (tr.d[j] - tr.d[i]) * (f - i)) / 5); },
  naheAuf(tr, x, y) { let b = 0, bd = 1e9; for (let i = 0; i < tr.pts.length; i += 3) { const p = tr.pts[i], d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < bd) { bd = d; b = i; } } return Math.min(tr.L, b * 8); },
  leer(tr) { for (const t of this.spuren.slice()) if (t.ort === tr.ort) this.weiter(t); },
  daheim(a) {
    a.weg = null;
    if (a.last) { const wert = a.last.wert * (a.last.art === 'zucker' ? 1 + this.plus('kropf') : 1); this[a.last.art] += wert; if (a.last.honig) this.honig += wert; this.texte.push({ x: a.x, y: a.y - 14, t: .9, s: '+' + String(Math.round(wert * 100) / 100).replace('.', ','), f: FARBE[a.last.art] }); a.last = null; }
    if (a.neu) { let n = a.neu; a.neu = null; while (n && n.tot && n.next) n = n.next; if (n && !n.tot) return this.geheDirekt(a, n); }
    const alt = a.tr; let t = alt; while (t && t.tot && t.next) t = t.next; if (t && !t.tot && this.nr >= 8 && a.l < 35 && this.zucker > 5) { a.tr = t; a.st = 'heil'; a.t = 0; return; } if (t && !t.tot) { a.tr = t; a.st = 'hin'; a.s = t === alt ? 0 : this.naheAuf(t, a.x, a.y); return; } a.b = alt ? alt.b : a.b; a.st = 'nest'; a.tr = null; a.t = 0;
  },
  /* Wer flieht, läuft auf dem kürzesten Weg über den Rand des Spielfelds hinaus. Erst dort verschwindet er. */
  raus(f, v, platz = 130) {
    if (f.x < 40 - platz || f.y < 40 - platz || f.x > this.W + platz - 40 || f.y > this.H + platz - 40) { f.hp = -1; f.flucht = true; return [f.x, f.y, 0]; }
    if (!f.ausgang) { const N = this.nest, l = [[f.x, -platz], [f.x, this.H + platz], [-platz, f.y], [this.W + platz, f.y]]; /* nicht mitten durchs Nest */ f.ausgang = l.sort((a, b) => { const w = q => Math.hypot(q[0] - f.x, q[1] - f.y) + (((q[0] - f.x) * (N.x - f.x) + (q[1] - f.y) * (N.y - f.y)) > 0 && Math.min(Math.abs(q[0] - N.x), Math.abs(q[1] - N.y)) < 200 ? 900 : 0); return w(a) - w(b); })[0]; }
    return [f.ausgang[0], f.ausgang[1], v];
  },
  kaempfe(dt) {
    const N = this.nest;
    for (const f of this.gegner) {
      f.stark = f.n >= 8; const kampf = f.n; if (kampf) f.wut = true; const friedlich = (f.art === 'sammler' && !f.wut) || (JAGD[f.art] && !JAGD[f.art].aggr && !(JAGD[f.art].beisst && f.wut)); f.n0 = f.n; f.n = 0; f.cd -= dt; let zx = f.zx, zy = f.zy, tv = 0;
      /* Wer nah ist, greift an */
      const nestNah = Math.hypot(f.x - N.x, f.y - N.y) < 175; let ziel = null, zd = 1e9;
      for (const a of this.ameisen) { if (a.st === 'trag') continue; const d = Math.hypot(a.x - f.x, a.y - f.y); if (d < zd) { zd = d; ziel = a; } if ((!friedlich || a.patr) && a.st !== 'kampf' && !a.last && a.st !== 'heim' && (a.st !== 'marsch' || (a.k !== 'arb' && a.tr && !a.tr.foe)) && (d < (a.k === 'arb' ? 125 : 200) || (a.st === 'nest' && (nestNah || (this.nr === 9 && d < 230)))) && !(f.h > 60) && f.st !== 'weg' && !(f.art === 'specht' && !f.finale && a.ort)) { a.st = 'kampf'; a.foe = f; a.befehl = false; } }
      if (f.schlau) { [zx, zy, tv] = f.schlau.call(this, f, dt, kampf); }
      else if (GEGNER[f.art]) { [zx, zy, tv] = GEGNER[f.art].call(this, f, dt, kampf); }
      else if (f.art === 'spinne' && !(ziel && zd < 190) && this.spinnenJagd(f, dt)) { [zx, zy, tv] = f.jagdZiel; }
      else if (f.art === 'spinne') { const heim = Math.hypot(f.x - f.hx, f.y - f.hy); if (ziel && zd < 190 && Math.hypot(ziel.x - f.hx, ziel.y - f.hy) < 280) { zx = ziel.x; zy = ziel.y; tv = 105; if (!this.erst.spinne) { this.erst.spinne = 1; Anzeige.meldung('Die Springspinne greift an! Einzelne Ameisen haben kaum eine Chance.', true, 5); } } else { if ((f.zt -= dt) <= 0) { f.zt = 2 + Math.random() * 3; const w = Math.random() * TAU; f.zx = f.hx + Math.cos(w) * 100; f.zy = f.hy + Math.sin(w) * 80; } tv = heim > 200 ? 90 : 40; } }
      else if (f.st === 'hin') { zx = N.x; zy = N.y; tv = f.traege ? 30 : 62; const d = Math.hypot(f.x - N.x, f.y - N.y); if (d < 52) { tv = 0; f.zt += dt; if (f.zt > 1.4) { f.zt = 0; const art = this.zucker >= this.eiweiss ? 'zucker' : 'eiweiss', n = Math.min(this.beute(3), Math.floor(this[art])); this[art] -= n; f.beute += 3; if (n) this.texte.push({ x: f.x, y: f.y - 40, t: 1.2, s: '−' + n, f: '#b3261e' }); if (f.beute >= 18) { f.st = 'weg'; f.zx = f.hx; f.zy = f.hy; } } } if (kampf && d < 200) tv = Math.min(tv, 30); }
      else [zx, zy, tv] = this.raus(f, 170);
      if (f.fest > 0) { /* gefesselt */ f.fest -= dt; tv *= f.max > 200 ? .6 : .22; f.cd += dt * .4; }
      const dx = zx - f.x, dy = zy - f.y, d = Math.hypot(dx, dy); if (d > 24 && tv) { let dw = Math.atan2(dy, dx) - f.a; f.a += Math.atan2(Math.sin(dw), Math.cos(dw)) * Math.min(1, dt * 7); f.x += dx / d * tv * dt; f.y += dy / d * tv * dt; f.ph += dt * tv * .14; }
      if (f.art !== 'specht' && f.art !== 'baer' && !f.ki && !(f.h > 20)) for (const h of this.hind) { const a = f.x - h.x, b = f.y - h.y, q = Math.hypot(a, b) || 1, R = h.r + 26; if (q < R) { f.x = h.x + a / q * R + b / q * 60 * dt; f.y = h.y + b / q * R - a / q * 60 * dt; } }
      if (f.cd <= 0 && ziel && !friedlich && zd < f.reich + 12 && f.art !== 'specht' && f.art !== 'baer' && f.st !== 'weg') { f.cd = (f.art === 'spinne' ? .85 : f.art === 'marienkaefer' ? 4 : f.art === 'feindnest' && f.ki ? 6.5 / clamp(f.ki.volk, .4, 26) : f.art === 'trupp' || f.art === 'sammler' ? 6.5 / Math.max(1, Math.ceil(f.hp / 8)) : f.art === 'feindnest' ? .55 : 1.2) * S().gegnerTakt; ziel.l -= (f.art === 'marienkaefer' ? 20 : 50) * this.werte(ziel.k).haut * (1 - this.plus('panzer')) * zaeh(f); if (f.ki && f.reich > 80 && zd > 40) this.strahl(f.x, f.y, 10, ziel.x, ziel.y); Ton.vor('biss', f.x, f.y); if (ziel.l <= 0) { ziel.tot = true; this.verloren++; this.leiche(ziel.x, ziel.y); this.texte.push({ x: ziel.x, y: ziel.y, t: .8, s: '✕', f: '#b3261e' }); } }
      if (f.hp <= 0 && !f.flucht && f.art === 'trupp') this.leiche(f.x, f.y, clamp(Math.round(f.max / 32), 1, 6)); /* auch Fremde bleiben liegen */
      if (f.hp <= 0 && !f.flucht && f.ki) { if (f.art === 'feindnest') this.f.kiTod.call(this, f.ki); else { this.texte.push({ x: f.x, y: f.y - 20, t: 1.4, s: `${f.m} besiegt`, f: f.ki.f }); if (f.last && f.last.art) { const q = this.schiebeRaus([f.x, f.y], 46); this.orte.push({ art: f.last.art, x: q[0], y: q[1], n: 1, d: f.last.d }); } } }
      else if (f.hp <= 0 && !f.flucht && GEGNER[f.art] && !JAGD[f.art]) { Ton.spiel('sieg');
        if (f.art === 'baer') { f.hp = .01; if (f.st !== 'weg') { f.st = 'weg'; Anzeige.meldung('Geschafft! Der ' + baerName(f) + ' hat genug von euch und läuft weg.', false, 6); } } else if (f.art === 'marienkaefer') { f.hp = .01; f.st = 'weg'; Anzeige.meldung('Vertrieben! Der Marienkäfer fliegt davon.', false, 4); } else if (f.art === 'specht') { f.hp = .01; f.st = 'weg'; if (f.finale) this.finale = 2; Anzeige.meldung('Der Grünspecht fliegt davon!', false, 5); } else Anzeige.meldung(f.art === 'trupp' ? `Abgewehrt! Es waren ${f.m} rote Ameisen. Wie gut hast du geschätzt?` : 'Das Nest der Nachbarn ist leer!', false, 6); }
      else if (f.hp <= 0 && !f.flucht) { const q = this.schiebeRaus([clamp(f.x, 60, this.W - 60), clamp(f.y, 60, this.H - 60)], 46); const jg = JAGD[f.art], art = jg ? jg.futter : f.art, o = { art, x: q[0], y: q[1], n: 1, d: jg ? this.beuteD(art, f.gr) : FUTTER[art], gr: jg ? f.gr : undefined }; this.orte.push(o); Ton.spiel(jg ? 'futter' : 'sieg'); const n = this.beuteHolen(f, o), wer = jg ? 'Beute gemacht' : f.art === 'spinne' ? 'Die Spinne ist besiegt' : 'Der Käfer ist besiegt'; if (!jg || !n || !this.erst.jagd) { this.erst.jagd = 1; Anzeige.meldung(n ? `${wer}! ${n} Ameisen tragen sie heim.`.replace('Der Käfer ist besiegt! ' + n + ' Ameisen tragen sie', 'Der Käfer ist besiegt! ' + n + ' Ameisen tragen ihn') : `${wer}! ${o.d.need} Ameisen können die Beute heimtragen.`, false, 6); } }
    }
    this.gegner = this.gegner.filter(f => f.hp > 0); if (this.ameisen.some(a => a.tot)) this.ameisen = this.ameisen.filter(a => !a.tot);
  },
  anzeige() {
    const frei = this.freie(true), n = this.ameisen.length, [z, e] = this.preis(), T = this.lehre >= 0;
    Anzeige.setze('frei', `${frei} / ${n}`); const re = this.reicht(), zt = T || re > 90 ? 'Zucker' : this.zucker <= 0 ? 'Hunger!' : `reicht ${Math.ceil(re)} s`; Anzeige.setze('zucker', Math.floor(this.zucker), !T && re < 30); const zs = Anzeige.felder.zucker.d.querySelector('small'); if (zs.textContent !== zt) zs.textContent = zt; Anzeige.setze('eiweiss', Math.floor(this.eiweiss)); Anzeige.setze('brut', this.brutZahl()); this.mehrWerte();
    $('#ziele').hidden = T; const zz = this.f.zeit(); Anzeige.ziele([...this.f.ziele.call(this), ...(this.f.zeilen ? this.f.zeilen.call(this) : []), ...(this.nr === 9 ? [] : [zz > 1e8 ? [`Zeit ${minuten(this.t)}`, true] : [`Zeit ${minuten(this.t)} (Stern bis ${minuten(zz)})`, this.t < zz]])]);
    const kann = this.stufe < this.maxStufe() && !this.bauT && this.zucker >= z && this.eiweiss >= e; if (this.nr === 6) this.wetterBild(); this.leiste();
    this.miniBild(); if (T) { this.lehreTakt(); return; }
    Anzeige.hinweis(this.modus ? '' : !this.erst.spur ? this.f.tipp
      : this.f.hinweis && this.f.hinweis.call(this) ? this.f.hinweis.call(this)
      : this.reicht() < 40 ? 'Der Zucker wird knapp. Eis, Krümel und Apfel liefern Nachschub.'
      : !this.erst.ei ? 'Mit Eiweiß bekommst du neue Ameisen. Wie viele Eier kannst du dir leisten?'
      : kann && (this.nr === 1 || this.stufe < 2) ? (this.nr >= 8 ? `Du kannst jetzt die ${this.zeitName(this.stufe + 1)} beginnen!` : `Du kannst das Nest auf Stufe ${this.stufe + 1} ausbauen!`)
      : this.eiweiss < 2 && !this.brut.length ? 'Für Eier fehlt Eiweiß. Suche tote Insekten!'
      : !this.erst.kammer && !this.forsch && this.erst.ei && this.zucker > 34 && this.eiweiss > 9 ? 'Tippe auf den runden Knopf über deinem Nest: Drinnen kannst du Kammern verbessern.'
      : !this.posten.length && this.zucker > 45 && this.eiweiss > 8 ? (this.stufe > 1 ? 'Ihr habt viele Vorräte. Schau unter „Bauen“, was euch fehlt.' : 'Eine Kinderstube lässt eure Brut schneller wachsen. Tippe auf „Bauen“.')
      : frei > 7 ? `${frei} Ameisen haben nichts zu tun. Tippe unten auf „Freie“ und dann auf ein Ziel.` : 'Halte den Finger still und ziehe: So wählst du mit einem Rahmen aus.');
  },
  kurz(z) { return z.ort ? { eis: 'Eis', kirsche: 'Kirsche', bonbon: 'Bonbon', beere: 'Beere', apfel: 'Apfel', krumen: 'Krümel', fliege: 'Fliege', raupe: 'Raupe', kaefer: 'Käfer', spinne: 'Spinne', laeuse: 'Honigtau', tote: 'Aufräumen' }[z.ort.art] || z.ort.d.t : z.foe ? 'Angriff' : z.posten ? BAU[z.posten.art].kurz : 'Wache'; },
  /* Wetterkarte für den Hochzeitsflug: die nächsten 60 Sekunden */
  wetterBild() {
    const c = $('#wetter'), w = 236, h = 112; if (c.width !== w * 2) { c.width = w * 2; c.height = h * 2; } const m = c.getContext('2d'), W = t => this.f.wetter.call(this, t); m.setTransform(2, 0, 0, 2, 0, 0); m.fillStyle = '#fffdf4'; m.fillRect(0, 0, w, h); const X = i => 8 + i / 60 * (w - 16), Yt = v => 62 - (v - 15) / 13 * 40, Yw = v => 106 - v / 5 * 30, [te, wi] = W(this.t);
    for (let i = 0; i < 60; i++) if (this.f.gut.call(this, this.t + i)) { m.fillStyle = '#bfe6a0'; m.fillRect(X(i), 20, X(i + 1) - X(i) + .5, h - 24); }
    m.font = '700 13px Andika, sans-serif'; m.textAlign = 'left'; m.fillStyle = te >= 22 ? '#2e6b12' : '#b3261e'; m.fillText(`${te.toFixed(1).replace('.', ',')} °C`, 8, 14); m.fillStyle = wi <= 2 ? '#2e6b12' : '#b3261e'; m.textAlign = 'right'; m.fillText(`Wind ${wi.toFixed(1).replace('.', ',')}`, w - 8, 14);
    m.setLineDash([4, 3]); m.lineWidth = 1.2; m.strokeStyle = '#d1382a'; m.beginPath(); m.moveTo(8, Yt(22)); m.lineTo(w - 8, Yt(22)); m.stroke(); m.strokeStyle = '#1b6f9c'; m.beginPath(); m.moveTo(8, Yw(2)); m.lineTo(w - 8, Yw(2)); m.stroke(); m.setLineDash([]); m.font = '11px Andika, sans-serif'; m.textAlign = 'left'; m.fillStyle = '#d1382a'; m.fillText('22', w - 22, Yt(22) - 2); m.fillStyle = '#1b6f9c'; m.fillText('2', w - 16, Yw(2) - 2);
    for (const [Y, k, f] of [[Yt, 0, '#d1382a'], [Yw, 1, '#1b6f9c']]) { m.strokeStyle = f; m.lineWidth = 2.6; m.beginPath(); for (let i = 0; i <= 60; i += 2) { const y = Y(W(this.t + i)[k]); i ? m.lineTo(X(i), y) : m.moveTo(X(i), y); } m.stroke(); } m.fillStyle = '#2b1a17'; m.fillRect(7, 18, 2, h - 22);
  },
  /* Übersichtskarte */
  miniBild() {
    const c = $('#mini'), w = 108, h = 78, k = w / this.W; if (c.width !== w * 2) { c.width = w * 2; c.height = h * 2; } const m = c.getContext('2d'); m.setTransform(2, 0, 0, 2, 0, 0); m.fillStyle = '#d3c9ba'; m.fillRect(0, 0, w, h); m.fillStyle = '#9dba4e'; m.fillRect(0, 0, (560 + this.f.kante) * k, h); for (const p of this.plaetze || []) { m.fillStyle = '#fff'; m.fillRect(p.x * k - 3, p.y * k - 3, 6, 6); }
    const p = (x, y, r, f) => { m.fillStyle = f; m.beginPath(); m.arc(x * k, y * k, r, 0, TAU); m.fill(); }; for (const o of this.hind) p(o.x, o.y, o.r * k, o.art === 'pfuetze' ? '#6fb3cf' : '#8f8996'); for (const o of this.orte) p(o.x, o.y, 2.6, FARBE[o.d.art]);
    m.fillStyle = '#2b1a17'; for (const a of this.ameisen) m.fillRect(a.x * k - .7, a.y * k - .7, 1.5, 1.5); for (const b of this.basen()) { p(b.x, b.y, 4, '#6a4522'); p(b.x, b.y, 1.6, '#ffcf3f'); } for (const f of this.gegner) if (f.ki) { if (f.art === 'feindnest') { p(f.x, f.y, 5, '#fff'); p(f.x, f.y, 4, f.ki.f); } else p(f.x, f.y, f.art === 'trupp' ? 3.4 : 1.8, f.ki.f); } else if (JAGD[f.art]) p(f.x, f.y, 2.2, '#7a5230'); else p(f.x, f.y, 3.2, Math.sin(uhr * 7) > 0 ? '#d11' : '#7a0d0d');
    m.strokeStyle = '#fff'; m.lineWidth = 1.5; m.beginPath(); [[0, 0], [vw, 0], [vw, vh], [0, vh]].forEach(([a, b], i) => { const q = welt(a, b), x = clamp(q[0], -900, this.W + 900) * k, y = clamp(q[1], -900, this.H + 900) * k; i ? m.lineTo(x, y) : m.moveTo(x, y); }); m.closePath(); m.stroke();
  },
  /* Liegt in 2D und 3D über dem Bild: Gruppennummern, Aufgabenliste, Zeigehand */
  zusatz() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); this.lebensbalken(); g.textAlign = 'center'; g.lineCap = g.lineJoin = 'round'; const marke = (x, y, t, f, r = 12) => { g.fillStyle = '#fffdf4'; oval(g, x, y, r + 2.5, r + 2.5); g.fillStyle = f; oval(g, x, y, r, r); g.fillStyle = '#fff'; g.font = `400 ${Math.round(r * 1.35)}px Lilita, sans-serif`; g.fillText(t, x, y + r * .47); }, vorn = p => p[2] === undefined || p[2] < 1;
    this.steuerBild(); const t = this.gewaehlt; if (t && !t.tot && t.plan.length) { const z = [t.z, ...t.plan].map(q => { const o = q.ort || q.foe || q.posten || q; return schirm(o.x, o.y, 8); }).filter(vorn); g.strokeStyle = '#fffdf4'; g.lineWidth = 7; g.beginPath(); z.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.strokeStyle = '#2b1a17'; g.lineWidth = 3; g.setLineDash([9, 8]); g.lineDashOffset = -uhr * 26; g.stroke(); g.setLineDash([]); z.forEach((p, i) => marke(p[0], p[1], i + 1, '#2b1a17', 16)); }
    this.markenDa = []; for (const t2 of this.spuren) if (!t2.tot && t2 !== t) { const a = this.ameisen.find(q => q.tr === t2 && q.st !== 'bereit'); if (a) { const p = schirm(a.x, a.y, 26); if (vorn(p)) this.artMarke(p[0], p[1] - 14, t2); } }
    for (const p of this.posten) if (!p.fertig) { const q = schirm(p.x, p.y, 30); if (vorn(q)) { g.fillStyle = '#2b1a17'; g.beginPath(); g.roundRect(q[0] - 30, q[1] - 8, 60, 12, 6); g.fill(); g.fillStyle = '#ffcf3f'; g.beginPath(); g.roundRect(q[0] - 28, q[1] - 6, 56 * Math.max(.06, p.bau), 8, 4); g.fill(); } }
    if (this.zucht.length) { const p = this.soldatenkammer(), q = p && schirm(p.x, p.y, 40), z = this.zucht[0]; if (q && vorn(q)) { g.fillStyle = '#2b1a17'; g.beginPath(); g.roundRect(q[0] - 30, q[1] - 8, 60, 12, 6); g.fill(); g.fillStyle = '#ff8a5c'; g.beginPath(); g.roundRect(q[0] - 28, q[1] - 6, 56 * clamp(z.t / (KASTE[z.k].zeit * this.brutZeit()), .06, 1), 8, 4); g.fill(); } }
    if (this.bauT > 0) { const q = schirm(this.nest.x, this.nest.y, 60); g.fillStyle = '#2b1a17'; g.beginPath(); g.roundRect(q[0] - 40, q[1] - 8, 80, 14, 7); g.fill(); g.fillStyle = '#8fe05a'; g.beginPath(); g.roundRect(q[0] - 38, q[1] - 6, 76 * Math.max(.06, 1 - this.bauT / 10), 10, 5); g.fill(); }
    const s = this.lehre >= 0 && this.lp && this.lp[this.lehre], w = s ? s.wo && s.wo() : !this.erst.spur && (this.plaetze || this.orte)[0] ? (q => [q.x, q.y])(this.plaetze ? this.plaetze[2] : this.orte[0]) : null; if (w) { const p = schirm(w[0], w[1], 10); if (vorn(p)) hand(p[0], p[1]); }
    for (const o of this.orte) if (o.laeuse) { const p = schirm(o.x, o.y, this.d3 ? 225 * Boden.gross(o) : 60); if (vorn(p)) { g.font = '400 17px Lilita, sans-serif'; g.lineWidth = 4; g.strokeStyle = '#fffdf4'; const t2 = `${o.laeuse} Läuse`; g.strokeText(t2, p[0], p[1]); g.fillStyle = '#3d6b16'; g.fillText(t2, p[0], p[1]); } }
    if (this.ki) { for (const k of this.ki) if (k.lebt) { const p = schirm(k.x, k.y - 60, 40); if (vorn(p)) { g.font = '400 18px Lilita, sans-serif'; const b = g.measureText(k.t).width + 20; g.fillStyle = k.f; g.beginPath(); g.roundRect(p[0] - b / 2, p[1] - 15, b, 25, 9); g.fill(); g.fillStyle = '#fff'; g.fillText(k.t, p[0], p[1] + 4); } } if (this.nestHp < 1095) { const q = schirm(this.nest.x, this.nest.y, 74); g.fillStyle = '#2b1a17'; g.beginPath(); g.roundRect(q[0] - 46, q[1] - 8, 92, 14, 7); g.fill(); g.fillStyle = this.nestHp > 550 ? '#7ddc4a' : '#ff4d3d'; g.beginPath(); g.roundRect(q[0] - 44, q[1] - 6, 88 * Math.max(.04, this.nestHp / 1100), 10, 5); g.fill(); } }
    for (const p of this.plaetze || []) { const q = schirm(p.x, p.y, 40); if (vorn(q)) { const n = this.pr.filter(k => k.platz === p && k.st === 'wartet').length; marke(q[0], q[1], n, n ? '#7a3fb0' : '#8a7d73', 15); } }
    if (this.stoss) { const o = this.stoss, q = o.t / o.t0, f = o.weg ? 'rgba(60,140,40,' : 'rgba(150,15,15,'; g.fillStyle = f + '.28)'; g.beginPath(); for (let i = 0; i <= 30; i++) { const p = schirm(o.x + Math.cos(i / 30 * TAU) * o.r, o.y + Math.sin(i / 30 * TAU) * o.r, 3); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.fill(); g.strokeStyle = f + '.95)'; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 30; i++) { const p = schirm(o.x + Math.cos(i / 30 * TAU) * o.r * (1 + q), o.y + Math.sin(i / 30 * TAU) * o.r * (1 + q), 3); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); if (!o.weg) { const p = schirm(o.x, o.y, 4); g.font = '400 26px Lilita, sans-serif'; g.lineWidth = 6; g.strokeStyle = '#fffdf4'; g.strokeText('Tippen!', p[0], p[1] + 8); g.fillStyle = '#b3261e'; g.fillText('Tippen!', p[0], p[1] + 8); } }
    if (uhr < this.zeigBis) for (const o of this.orte) { const p = schirm(o.x, o.y, 6); if (!vorn(p)) continue; const q = (uhr * 1.2) % 1; g.strokeStyle = FARBE[o.d.art]; g.globalAlpha = 1 - q; g.lineWidth = 6; g.beginPath(); g.arc(p[0], p[1], 22 + q * 26, 0, TAU); g.stroke(); g.globalAlpha = 1; }
    if (zeiger === 'mouse' && !wahlOffen && !fensterOffen) this.schwebeBild();
  },
  /* Eingabe */
  gegnerBei(x, y) { return this.gegner.find(f => f.st !== 'weg' && Math.hypot(f.x - x, f.y - y) < Math.max(58, f.reich + 14)); },
  gruppeBei(x, y) {
    let best = null, bd = Math.max(26, 24 / cam.z); for (const a of this.ameisen) if (a.tr && !a.tr.tot) { const d = Math.hypot(a.x - x, a.y - y); if (d < bd) { bd = d; best = a.tr; } } if (best) return best;
    for (const t of this.spuren) if (!t.tot) for (let i = 0; i * 8 < t.L; i += 2) { const d = Math.hypot(t.pts[i][0] - x, t.pts[i][1] - y); if (d < bd) { bd = d; best = t; } } return best;
  },
  ueberblick() { this.passe(); this.passeNeu(); },
  /* Maus: Was liegt unter dem Zeiger? */
  schwebe(px, py) {
    const [x, y] = welt(px, py), f = this.gegnerBei(x, y), o = !f && this.ortBei(x, y, 26); this.geist = this.modus ? [px, py, x, y] : null; this.hover = null;
    if (f) this.hover = { px, py, x: f.x, y: f.y, r: f.reich + 12, t: (f.ki ? f.ki.t + ', ' : '') + GEGNERTEXT[f.art][0] + ': angreifen', f: '#c22a1e' };
    else if (o) this.hover = { px, py, x: o.x, y: o.y, r: o.d.r + 14, t: o.d.t + (o.d.need > 1 ? `: ${o.d.need} tragen 1 Stück` : o.laeuse ? `: ${o.laeuse} Läuse` : o.art === 'tote' ? ': eine Ameise trägt eine heim' : `: noch ${o.n * o.d.wert}`), f: FARBE[o.d.art] };
    else if (!this.modus) { if (Math.hypot(x - this.nest.x, y - this.nest.y) < 60) this.hover = { px, py, t: `Dein Nest, Stufe ${this.stufe}`, f: '#6a4522' }; else if (this.bauBei(x, y)) { const b = this.bauBei(x, y); this.hover = { px, py, t: BAU[b.art].t + (b.fertig ? '' : ' (im Bau)'), f: '#6a4522' }; } else { const g2 = this.gruppeBei(x, y); if (g2) this.hover = { px, py, t: `${this.kurz(g2.z)}: ${this.zahl(g2)} Ameisen, Leben ${this.leben(g2)} %`, f: g2.f }; } }
  },
  schwebeBild() {
    const ring = (x, y, r, f) => { g.strokeStyle = f; g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= 28; i++) { const p = schirm(x + Math.cos(i / 28 * TAU) * r, y + Math.sin(i / 28 * TAU) * r, 3); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); };
    const h = this.hover, q = this.geist; if (q && this.modus && this.modus !== 'danach') { const p = this.schiebeRaus([q[2], q[3]], 46), gut = this.modus !== 'bauen' || !this.ortGrund(this.bauArt, p); ring(p[0], p[1], this.modus === 'bauen' ? 47 : 30, gut ? '#4c9a22' : '#c22a1e'); if (this.modus === 'bauen' && this.bauArt === 'turm') ring(p[0], p[1], 250, '#d8f04a'); }
    if (!h) return; if (h.r) ring(h.x, h.y, h.r, h.f); g.font = '700 15px Andika, sans-serif'; g.textAlign = 'left'; const b = g.measureText(h.t).width + 20, x = clamp(h.px + 16, 6, vw - b - 6), y = clamp(h.py - 40, 6, vh - 40); g.fillStyle = '#2b1a17'; g.beginPath(); g.roundRect(x, y, b, 30, 10); g.fill(); g.fillStyle = '#fff'; g.fillText(h.t, x + 10, y + 20); g.textAlign = 'center';
  },
  /* Befehl geben: Ziel steht fest, jetzt wählt man die Menge */
  befehl(z) {
    const frei = this.freie(!z.ort), o = z.ort, d = o && o.d; Ton.spiel('tipp');
    const text = o && o.laeuse ? `<b>${o.laeuse} Läuse</b> geben zusammen ungefähr ${Math.round(o.laeuse * 4.5)} Tropfen in der Minute. Jede Ameise trägt 1.` : o ? (d.need > 1 ? `<b>${d.need} Ameisen</b> tragen 1 Stück und bringen ${d.wert} ${d.art === 'zucker' ? 'Zucker' : 'Eiweiß'}. Hier ${o.n === 1 ? 'liegt 1 Stück' : `liegen ${o.n} Stück`}.` : o.art === 'tote' ? `Ameisen räumen auf. Eine Ameise trägt eine Tote und bringt ${d.wert} Eiweiß heim. Hier ${o.n === 1 ? 'liegt 1' : `liegen ${o.n}`}. Danach holen sie die nächsten in der Nähe.` : `Jede Ameise trägt ${d.wert} Zucker. Übrig: ${o.n * d.wert}.`) : z.foe ? (z.foe.ki && z.foe.art === 'feindnest' ? this.t - z.foe.ki.gesehen < 25 ? `Dort wohnen ungefähr <b>${Math.max(5, Math.round(Frei.volk(z.foe.ki) / 5) * 5)}</b>. Schicke deutlich mehr.` : 'Ihr habt dieses Nest noch nicht ausgespäht. Schicke zuerst ein paar Ameisen hin.' : GEGNERTEXT[z.foe.art][1]) : 'Sie bleiben dort und greifen Feinde an.';
    zeigeWahl({ t: o ? d.t : z.foe ? (z.foe.ki ? z.foe.art === 'feindnest' ? `Nest: ${z.foe.ki.t}` : `${z.foe.ki.t}: ${GEGNERTEXT[z.foe.art][0]}` : GEGNERTEXT[z.foe.art][0]) + ' angreifen' : 'Wache aufstellen', x: text + (frei ? ` Wie viele schickst du?` : ' <b>Gerade ist keine Ameise frei.</b>'), frei, braucht: d && d.need > 1 ? d.need : z.foe && z.foe.art !== 'trupp' && !z.foe.ki ? (z.foe.art === 'feindnest' ? 40 : z.foe.art === 'specht' ? 25 : z.foe.art === 'baer' ? 30 : JAGD[z.foe.art] ? JAGD[z.foe.art].brauch : 8) : 0, brauchtText: z.foe ? 'mindestens' : '', freiFn: () => this.freie(!z.ort), wahl: frei ? (f, n) => { if (this.gueltig(z)) this.neueSpur(z, n); } : null, zeichne: this.route((o || z.foe || z).x, (o || z.foe || z).y).pts,
      knoepfe: this.gruppen().filter(t => t.plan.length < 5).slice(0, 3).map(t => [`Danach: Gruppe „${this.kurz(t.z)}“`, () => { if (!t.tot) { t.plan.push(z); Anzeige.meldung(`Gruppe „${this.kurz(t.z)}“ macht das als Aufgabe ${t.plan.length + 1}.`); } }]), ab: 'Abbrechen' });
  },
  /* Neues Zweignest: Gruppen nehmen den kürzeren Weg */
  umlenken() { for (const t of this.spuren) { if (t.tot || t.posten) continue; const n = this.spurZu(t.z); if (n.b === t.b || n.L > t.L - 40) continue; Object.assign(t, n); t.v++; for (const a of this.ameisen) if (a.tr === t) a.s = this.naheAuf(t, a.x, a.y); for (const l of this.lasten) if (l.tr === t) l.s = this.naheAuf(t, l.x, l.y); } },
  /* ---------- Einführung ---------- */
  lehrPlan() {
    const o = art => this.orte.find(q => q.art === art), G = () => this.gruppen()[0], w = q => q && [q.x, q.y];
    return this.lp = this.lp || [
      { t: 'Hallo! Ich bin deine Königin. Schau dich um: Schiebe die Karte mit dem Finger oder der Maus.', an() { this.k0 = [cam.x, cam.y]; }, ok() { return Math.hypot(cam.x - this.k0[0], cam.y - this.k0[1]) > 90; }, weiter: 1 },
      { t: () => zeiger !== 'mouse' ? `Ziehe zwei Finger auseinander, um näher heranzugehen.${M2.d3 ? ' Drehe sie, um die Karte zu drehen. Schiebe beide hoch oder runter, um sie zu neigen.' : ''}` : `Mit dem Mausrad gehst du näher heran.${M2.d3 ? ' Mit gedrückter mittlerer Taste oder Q und E drehst du die Karte.' : ''}`, an() { this.k0 = cam.z; }, ok() { return Math.abs(cam.z / this.k0 - 1) > .12; }, weiter: 1 },
      { t: 'Wir brauchen Zucker. Tippe auf die Kuchenkrümel!', an() { M2.passeNeu(); }, wo: () => w(o('krumen')), ok: () => wahlOffen && wahlOffen.wahl || G() },
      { t: '4 Ameisen tragen einen Krümel. Du hast 8 Ameisen. Welcher Teil davon reicht genau? Tippe ihn an und dann auf „Losschicken“.', css: () => $('#teile .an') ? '#losKnopf' : '#teile button:nth-child(2)', wo: () => wahlOffen ? null : w(o('krumen')), ok: () => M2.gruppen().some(t => t.ort && t.ort.art === 'krumen' && M2.zahl(t) >= 4) },
      { t: 'Prima! Eure Duftspur ist rosa. Rosa heißt Zucker, türkis heißt Eiweiß. Schau zu!', an() { this.z0 = M2.zucker; }, ok() { return M2.zucker >= this.z0 + 7; } },
      { t: 'Eine Gruppe kann mehrere Aufgaben nacheinander erledigen. Tippe unten auf ihr Schild.', css: '#gruppen button[data-nr="1"]', ok: () => (M2.gewaehlt && M2.sel.size) || M2.modus === 'danach' || M2.gruppen().some(t => t.plan.length), braucht: 1 },
      { t: 'Jetzt ist sie ausgewählt. Tippe unten auf „Danach“.', css: '#aktionen [data-b=danach]', ok: () => M2.modus === 'danach' || M2.gruppen().some(t => t.plan.length), zurueck: () => !M2.sel.size, braucht: 1 },
      { t: 'Jetzt tippe auf den rosa Eisklecks. Dorthin gehen sie, wenn die Krümel weg sind.', an() { cam.x = 1050; cam.y = 830; M2.grenzen(); }, wo: () => w(o('eis')), ok: () => M2.gruppen().some(t => t.plan.length), zurueck: () => M2.modus !== 'danach', braucht: 1 },
      { t: 'Genau so! Schicke jetzt freie Ameisen zu den toten Fliegen. Sie bringen Eiweiß.', an() { M2.abwaehlen(); cam.x = 760; cam.y = 720; M2.grenzen(); while (M2.freie() < 4) M2.neueAmeise(); }, wo: () => wahlOffen ? null : w(o('fliege')), ok: () => M2.gruppen().some(t => [t.z, ...t.plan].some(z => z.ort && z.ort.d.art === 'eiweiss') && M2.zahl(t) >= 4) },
      { t: 'Mit Eiweiß kann ich Eier legen. Aus jedem Ei wird eine neue Ameise. Lege eins!', an() { M2.abwaehlen(); M2.eiweiss = Math.max(M2.eiweiss, 6); M2.erst.ei = 0; }, css: '#aktionen [data-b=ei]', ok: () => M2.erst.ei },
      { t: () => M2.sel.size ? 'Sehr gut! Jetzt tippe auf den Käfer. Sie greifen sofort an.' : 'Achtung, ein Käfer! Tippe unten auf „Freie“. Dann sind alle freien Ameisen ausgewählt.', an() { while (M2.freie() < 8) M2.neueAmeise(); const k = M2.neuerGegner('kaefer', 1240, 660); k.hp = k.max = 16; k.cd = 9; k.traege = true; M2.gegner.push(k); this.k = k; cam.x = 1110; cam.y = 680; M2.grenzen(); Ton.spiel('alarm'); }, css: () => M2.sel.size ? null : '#aktionen [data-b=freie]', wo() { return M2.sel.size ? [this.k.x, this.k.y] : null; }, ok() { return !M2.gegner.includes(this.k); } },
      { t: () => `Gewonnen! Jetzt schaffst du es allein. Dein Ziel: ${M2.zielVolk} Ameisen und ein Nest auf Stufe 3. Tippe auf dein Nest oder unten auf „Nest“, um es auszubauen. Tipp: Halte den Finger still und ziehe, dann wählst du mit einem Rahmen aus.`, css: '#aktionen [data-b=nest]', ok: () => false, weiter: 1, knopf: 'Mission starten' }
    ];
  },
  passeNeu() { cam.x = this.nest.x + 60; cam.y = this.nest.y + 40; this.grenzen(); },
  lehreStart() { fortschritt(0); this.lp = null; this.lehrPlan(); this.zeigeSchritt(0); },
  zeigeSchritt(i) {
    document.querySelectorAll('.zeig').forEach(e => e.classList.remove('zeig')); if (i >= this.lp.length) return this.lehreEnde(); this.lehre = i; const p = this.lp[i]; if (p.an) p.an(); $('#lehrer').hidden = false; $('#lehrer p').textContent = typeof p.t === 'function' ? p.t() : p.t; const r = $('#lehrer .reihe'); r.innerHTML = '';
    if (p.weiter) knopf(r, p.knopf || 'Weiter', () => this.zeigeSchritt(this.lehre + 1), 'haupt'); const s = document.createElement('small'); s.textContent = `${i + 1} von ${this.lp.length}`; fortschritt(i + 1, this.lp.length); r.append(s); if (i < this.lp.length - 1) knopf(r, 'Überspringen', () => this.lehreEnde(), 'leise');
  },
  lehreTakt() {
    const p = this.lp[this.lehre]; if (!p) return; if (p.braucht && !this.gruppen().length) return this.zeigeSchritt(2); if (p.ok()) { Ton.spiel('futter'); return this.zeigeSchritt(this.lehre + 1); } if (p.zurueck && p.zurueck()) return this.zeigeSchritt(5); if (typeof p.t === 'function' && this.lehrTx !== p.t()) { this.lehrTx = p.t(); $('#lehrer p').textContent = this.lehrTx; }
    const w = typeof p.css === 'function' ? p.css() : p.css, e = w && document.querySelector(w); document.querySelectorAll('.zeig').forEach(q => q !== e && q.classList.remove('zeig')); if (e) e.classList.add('zeig');
  },
  lehreEnde() { this.lehre = -1; stand.lehre = 1; sichern(); $('#lehrer').hidden = true; document.querySelectorAll('.zeig').forEach(e => e.classList.remove('zeig')); if (this.modus) this.setzeModus(null); this.gegner = this.gegner.filter(f => !f.traege); const k = this.orte.find(o => o.art === 'krumen' && o.n > 3); if (k) k.n = 3; this.t = 0; this.verloren = 0; this.naechsterRaub = S().raub1; Anzeige.meldung(`Dein Ziel: ${this.zielVolk} Ameisen und Nest auf Stufe 3. Viel Erfolg!`, false, 6); },
  male() {
    kameraTransform(); g.fillStyle = '#c7a873'; const [l, o] = welt(0, 0), [r, u] = welt(vw, vh); g.fillRect(l, o, r - l, u - o); const s = this.bg.width / this.W, x = clamp(l, 0, this.W), y = clamp(o, 0, this.H), w = Math.min(this.W, r) - x, h = Math.min(this.H, u) - y; g.drawImage(this.bg, x * s, y * s, w * s, h * s, x, y, w, h);
    const sicht = (a, b, q) => a > l - q && a < r + q && b > o - q && b < u + q; g.lineCap = g.lineJoin = 'round';
    for (const t of this.spuren) { g.strokeStyle = t.f; for (let s = 0; s < t.L; s += 48) { const q = this.duftBei(t, s + 24), a = Math.floor(s / 8), e = Math.min(Math.floor(t.L / 8), a + 6); g.globalAlpha = (.12 + .5 * q) * t.alpha; g.lineWidth = 12 + 14 * q; g.beginPath(); g.moveTo(...t.pts[a]); for (let i = a + 1; i <= e && i < t.pts.length; i++) g.lineTo(...t.pts[i]); g.stroke(); } g.globalAlpha = .55 * t.alpha; g.lineWidth = 4; g.setLineDash([1, 15]); g.stroke(t.pfad); g.setLineDash([]); if (!t.ort) { const p = this.bei(t, t.L); g.lineWidth = 4; g.beginPath(); g.arc(p[0], p[1], 62, 0, TAU); g.stroke(); } } g.globalAlpha = 1;
    const e = this.entwurf || (wahlOffen && wahlOffen.zeichne); if (e) { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 20; g.beginPath(); e.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.strokeStyle = '#e0186b'; g.lineWidth = 6; g.setLineDash([1, 13]); g.stroke(); g.setLineDash([]); const [zx, zy] = e[e.length - 1], z = this.ortBei(zx, zy); if (z) { g.lineWidth = 6; g.beginPath(); g.arc(z.x, z.y, z.d.r + 18, 0, TAU); g.stroke(); } }
    for (const p of this.posten) { const q = Math.max(.3, p.fertig ? 1 : p.bau); g.fillStyle = '#c39a58'; oval(g, p.x, p.y, 40 * q, 36 * q); g.fillStyle = { zweig: '#2a170d', stube: '#fff3d6', vorrat: '#ff9db8', stall: '#a9d86e', soldat: '#b3261e', turm: '#d8f04a', dach: '#7fb83a', garten: '#f3a6bd', wache: '#ffcf3f', heil: '#ff8fb2', festung: '#a7d129' }[p.art]; oval(g, p.x, p.y, 14 * q, 13 * q); if (p.art !== 'zweig') { g.fillStyle = '#2b1a17'; g.font = '400 17px Lilita, sans-serif'; g.textAlign = 'center'; g.fillText(BAU[p.art].kurz, p.x, p.y + 32); } }
    if (this.sel.size) { g.strokeStyle = '#eaffc8'; g.lineWidth = 2.5; for (const a of this.sel) { g.beginPath(); g.ellipse(a.x, a.y, 17, 14, 0, 0, TAU); g.stroke(); } }
    for (const f of this.orte) if (sicht(f.x, f.y, 70)) { const b = Bild.futter[f.art]; if (f.art === 'tote') for (let i = Math.min(f.n, 6) - 1; i >= 0; i--) { const q = haufen(f, i); Bild.stempel(g, b, q[0], q[1], q[2] * 2); } else if (f.d.need === 1) Bild.stempel(g, b, f.x, f.y, 0, .55 + .45 * Math.min(1, f.n / 45)); else for (let i = Math.min(f.n, 8) - 1; i >= 0; i--) { const q = haufen(f, i); Bild.stempel(g, b, q[0], q[1], q[2]); } if (f.d.need > 1) this.schild(f.x + f.d.r * .8, f.y + f.d.r + 6, f.d.need, FARBE[f.d.art], f.n); }
    for (const f of this.lasten) Bild.stempel(g, Bild.futter[f.art], f.x, f.y, Math.sin(uhr * 5) * .05, .95);
    const A = Bild.ameise; for (const a of this.ameisen) { if (!sicht(a.x, a.y, 20)) continue; const c = Math.cos(a.a), n = Math.sin(a.a), k = dpr * cam.z * (a.k === 'kampf' ? 1.35 : a.k === 'saeure' ? 1.1 : .92); g.setTransform(k * c, k * n, -k * n, k * c, dpr * ((a.x - cam.x) * cam.z + vw / 2), dpr * ((a.y - cam.y) * cam.z + vh / 2)); g.drawImage(A[Math.floor(a.ph) % 6], -16, -11, 34, 22); if (a.last) a.last === FUTTER.tote ? g.drawImage(A[0], 6, -8, 24, 15) : g.drawImage(Bild.tropfen.zucker, 9, -5, 10, 10); } kameraTransform();
    for (const p of this.plaetze || []) { g.fillStyle = 'rgba(122,63,176,.35)'; oval(g, p.x, p.y, 58, 52); } for (const p of this.pr || []) Bild.stempel(g, A[Math.floor(p.ph) % 6], p.x, p.y - p.h, p.a, 1.7);
    for (const f of this.gegner) { Bild.gegner(f); if (f.hp < f.max) { g.fillStyle = '#2b1a17'; g.fillRect(f.x - 32, f.y - 58, 64, 11); g.fillStyle = f.stark ? '#8fe05a' : '#ffcf3f'; g.fillRect(f.x - 30, f.y - 56, 60 * Math.max(0, f.hp / f.max), 7); } if (f.stark) { g.fillStyle = 'rgba(214,255,120,.5)'; for (let i = 0; i < 5; i++) { const w = uhr * 6 + i * 1.26, q = 16 + (uhr * 50 + i * 13) % 26; oval(g, f.x + Math.cos(w) * q, f.y + Math.sin(w) * q, 5, 5); } } }
    g.textAlign = 'center'; g.font = '400 24px Lilita, sans-serif'; g.lineWidth = 5; g.strokeStyle = '#fffdf4'; for (const x of this.texte) { g.globalAlpha = Math.min(1, x.t * 2); g.strokeText(x.s, x.x, x.y); g.fillStyle = x.f; g.fillText(x.s, x.x, x.y); } g.globalAlpha = 1;
    /* Pfeil zu Räubern außerhalb des Bildes */
    g.setTransform(dpr, 0, 0, dpr, 0, 0); if (this.f.himmel) this.f.himmel.call(this); this.zusatz();
  },
  /* In großen Spielen nur, wenn Arbeiterinnen ausgewählt sind und man gerade ein Ziel sucht */
  schild(x, y, n, f, menge = 1) { if (this.nr >= 8) { if (!this.sucheZiel()) return; menge = 1; } if (menge > 1) { g.font = '400 20px Lilita, sans-serif'; g.textAlign = 'left'; g.lineWidth = 5; g.strokeStyle = '#fffdf4'; g.lineJoin = 'round'; g.strokeText('×' + menge, x + 28, y + 7); g.fillStyle = '#2b1a17'; g.fillText('×' + menge, x + 28, y + 7); } g.fillStyle = f; g.beginPath(); g.roundRect(x - 24, y - 13, 48, 26, 13); g.fill(); g.fillStyle = '#fff'; g.font = '400 19px Lilita, sans-serif'; g.textAlign = 'center'; g.fillText(n, x - 11, y + 7); g.save(); g.translate(x + 9, y); g.scale(.8, .8); oval(g, -7, 0, 4, 3); oval(g, 0, 0, 2.4, 2); oval(g, 7, 0, 3, 2.6); g.lineWidth = 1.3; g.strokeStyle = '#fff'; g.beginPath(); for (const s of [-1, 1]) for (const q of [-3, 0, 3]) { g.moveTo(q * .4, 0); g.lineTo(q * 1.6, s * 7); } g.stroke(); g.restore(); }
};
const P = [0, 0, 0, 0];
