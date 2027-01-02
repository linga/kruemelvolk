/* Erzeugt aus gras.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* ================= Hohes Gras =================
   Grasinseln auf der Wiese im Freien Spiel (G.gras = [{ x, y, r }], immer gleich je Kartennummer). Wer darin steht und nicht kämpft, wird von Feinden erst aus der Nähe bemerkt.
   Greift eine versteckte Ameise an, ist die Überraschung UEBER Sekunden lang auf ihrer Seite. Auch fremde Trupps sind im Gras nicht zu sehen. Darin geht es etwas langsamer. */
const Gras = {
  NAH: 62, UEBER: 5, STARK: 1.5, BREMSE: .85,
  suche(G, o) {
    const l = [], z = zufall(o.nr * 89 + 41), v = G.f.kante || 0, nester = G.fk ? G.fk.nester : [G.nest], breit = Math.min(G.W, Boden.grenze(G.H / 2, v)); if (breit < 700) return l; const soll = clamp(Math.round(breit * G.H / 1.5e6), 1, 8);
    for (let i = 0; i < soll * 60 && l.length < soll; i++) { const r = Math.round(115 + z() * 45), x = Math.round(r + 40 + z() * (breit - 2 * r - 80)), y = Math.round(r + 40 + z() * (G.H - 2 * r - 80)); if (x > Boden.grenze(y, v) - r - 30 || Gelaende.imBach(x, y, r + 20) || nester.some(q => Math.hypot(q.x - x, q.y - y) < r + 300) || G.hind.some(q => Math.hypot(q.x - x, q.y - y) < q.r + r + 10) || G.fk.orte.some(q => Math.hypot(q.x - x, q.y - y) < r + 35) || l.some(q => Math.hypot(q.x - x, q.y - y) < 520)) continue; l.push({ x, y, r, n: 0 }); } return l;
  },
  in(G, x, y) { const l = G.gras; if (l) for (let i = 0; i < l.length; i++) { const q = l[i], a = q.x - x, b = q.y - y; if (a * a + b * b < q.r * q.r) return q; } return null; },
  takt(G, dt) {
    if (!G.gras || !G.gras.length || (G.grasT = (G.grasT || 0) - dt) > 0) return; G.grasT = .2; for (const q of G.gras) q.n = 0;
    for (const a of G.ameisen) { const q = a.st === 'nest' ? null : this.in(G, a.x, a.y); if (a.st === 'kampf') { if (a.leis) { a.leis = false; a.ueb = G.t + this.UEBER; if (!G.erst.hinterhalt) { G.erst.hinterhalt = 1; Anzeige.meldung('Surprise! Attacking from the tall grass makes you much stronger for a short time.', false, 6); } } continue; } a.leis = !!q; if (q) { q.n++; if (!G.erst.gras) { G.erst.gras = 1; Anzeige.meldung('You are hidden in the tall grass. Enemies only notice you up close.', false, 6); } } }
  },
  /* Bemerkt ein Feind an der Stelle (x, y) diese Ameise? */
  bemerkt: (a, x, y) => !a.leis || Math.hypot(a.x - x, a.y - y) < Gras.NAH,
  /* Ein fremder Trupp im Gras bleibt unsichtbar, bis jemand von uns nah dran ist oder mit ihm kämpft */
  weg(G, f) { return !!f.leute && !f.n0 && !(f.biss > 0) && !!this.in(G, f.x, f.y) && !G.ameisen.some(a => Math.abs(a.x - f.x) < 150 && Math.abs(a.y - f.y) < 150); },
  male(G) {
    if (!G.gras) return; for (const q of G.gras) { if (!q.n || !Sicht.offen(G, q.x, q.y)) continue; const p = schirm(q.x, q.y, 74); if (p[2] >= 1 || p[0] < -40 || p[1] < -40 || p[0] > vw + 40 || p[1] > vh + 40) continue; g.font = '400 16px Lilita, sans-serif'; g.textAlign = 'center'; const t = `${q.n} versteckt`, b = g.measureText(t).width + 20; g.fillStyle = 'rgba(38,74,20,.88)'; g.beginPath(); g.roundRect(p[0] - b / 2, p[1] - 14, b, 24, 9); g.fill(); g.fillStyle = '#eaffc8'; g.fillText(t, p[0], p[1] + 4); }
  },
  bild2(G, c) { if (!c || !G.gras || !G.gras.length) return; const q = c.getContext('2d'), s = c.width / G.W, z = zufall(5), herbst = (G.f.farben || {}).herbst; q.save(); q.scale(s, s); q.lineCap = 'round'; for (const h of G.gras) { q.fillStyle = herbst ? 'rgba(110,90,30,.5)' : 'rgba(40,86,22,.5)'; q.beginPath(); q.arc(h.x, h.y, h.r, 0, TAU); q.fill(); for (let i = 0; i < 260; i++) { const w = z() * TAU, d = Math.sqrt(z()) * h.r, x = h.x + Math.cos(w) * d, y = h.y + Math.sin(w) * d; q.strokeStyle = (herbst ? ['#b79a3c', '#8f7a2a', '#d2b655'] : ['#5f9a2c', '#3f7a1e', '#86bd45'])[i % 3]; q.lineWidth = 3; q.beginPath(); q.moveTo(x, y); q.lineTo(x + (z() - .5) * 16, y - 14 - z() * 18); q.stroke(); } } q.restore(); },
  mini(G, m, k) { for (const q of G.gras || []) { m.fillStyle = 'rgba(34,84,20,.75)'; m.beginPath(); m.arc(q.x * k, q.y * k, Math.max(3, q.r * k), 0, TAU); m.fill(); } }
};
{
  const alt = { baue: Gelaende.baue, bild2: Gelaende.bild2, mini: Gelaende.mini, male2: Gelaende.male2, tempo: Gelaende.tempo, takt: M2.bautenTakt, kennt: Sicht.kennt, stark: Duft.stark };
  Gelaende.baue = function (G, o) { alt.baue.call(this, G, o); G.gras = o && G.nr === 8 ? Gras.suche(G, o) : []; };
  Gelaende.bild2 = function (G, c) { alt.bild2.call(this, G, c); Gras.bild2(G, c); };
  Gelaende.mini = function (G, m, k) { alt.mini.call(this, G, m, k); Gras.mini(G, m, k); };
  Gelaende.male2 = function (G) { alt.male2.call(this, G); Gras.male(G); };
  Gelaende.tempo = function (G, x, y, ...q) { return alt.tempo.call(this, G, x, y, ...q) * (Gras.in(G, x, y) ? Gras.BREMSE : 1); };
  M2.bautenTakt = function (dt) { alt.takt.call(this, dt); Gras.takt(this, dt); };
  Sicht.kennt = function (G, f) { return alt.kennt.call(this, G, f) && !(this.an(G) && Gras.weg(G, f)); };
  Duft.stark = (G, a) => alt.stark(G, a) * (a.ueb > G.t ? Gras.STARK : 1);
}
KARTEN.hohesgras = {
  t: 'A forest of grass', x: 'A blade of grass is small to us. An ant walks between the blades like we walk through a thick forest. Many ants cannot see well. They find their way mostly with their feelers and with scents.',
  regel: 'You are hidden in the tall grass. Enemies only notice you up close. If you attack from there, you are much stronger for five seconds. But enemy troops can hide there too.',
  mehr: 'If an ant is 5 millimetres long, a 50 centimetre blade of grass is a hundred times as long as the ant. Work out how tall a blade would be if it were a hundred times as tall as you!'
};
FREI.karten.push('hohesgras');

/* ================= Lebende Brücken der Weberameisen =================
   Steht Wasser im Bach, hängen sich dort, wo eine große Gruppe hinüber muss, echte Ameisen aus dieser Gruppe aneinander. Solange sie hängen, holen sie kein Futter.
   Alle anderen laufen über sie hinweg, schneller als auf dem Boden. Ohne Verkehr oder ohne Wasser löst sich die Brücke auf. G.ketten = [{ pts, n, leute, t }] */
const Kette = {
  AB: 16, ABSTAND: 26,
  nass: G => Gelaende.an && !!Gelaende.bach && Gelaende.pegel > .25,
  /* Stellen, an denen diese Straße durch das Wasser führt: [erster Punkt, letzter Punkt] */
  furten(t) { if (t.furtVon === t.pts) return t.furt; const l = []; let a = -1; const E = Math.min(t.pts.length - 1, Math.floor(t.L / 8)); for (let i = 0; i <= E + 1; i++) { const n = i <= E && Gelaende.imBach(t.pts[i][0], t.pts[i][1], 2); if (n && a < 0) a = i; if (!n && a >= 0) { if (i - a > 2 && i - a < 24 && a > 0 && i <= E) l.push([a - 1, i]); a = -1; } } t.furtVon = t.pts; return t.furt = l; },
  takt(G, dt) {
    const K = G.ketten; if (!K || (!K.length && (G.volkArt !== 'weber' || !this.nass(G)))) return;
    if ((G.kettenT = (G.kettenT || 0) - dt) <= 0) { G.kettenT = .25; this.plane(G); }
    for (const k of K) k.leute.forEach((a, i) => { if (!a) return; const p = this.platz(k, i); if (Math.hypot(a.x - p[0], a.y - p[1]) > 2) G.gehe(a, p[0], p[1], 130, dt); else { const w = p[2] - a.a; a.a += Math.atan2(Math.sin(w), Math.cos(w)) * Math.min(1, dt * 8); a.ph += dt * .8; } a.h4 = 9; a.haengt = Math.hypot(a.x - p[0], a.y - p[1]) < 5; });
    for (const a of G.ameisen) { const auf = a.st !== 'kette' && K.some(k => k.fertig && this.auf(k, a.x, a.y)); if (auf) { a.h4 = 15; a.oben2 = true; } else if (a.oben2) { a.oben2 = false; a.h4 = 0; } }
  },
  platz(k, i) { const s = k.n < 2 ? 0 : i / (k.n - 1) * (k.pts.length - 1), j = Math.min(k.pts.length - 2, Math.floor(s)), u = s - j, a = k.pts[j], b = k.pts[j + 1]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[1] - a[1], b[0] - a[0])]; },
  auf(k, x, y, R = 21) { if (Math.abs(x - k.x) > 190 || Math.abs(y - k.y) > 190) return false; for (const p of k.pts) if (Math.abs(p[0] - x) < R && Math.abs(p[1] - y) < R) return true; return false; },
  /* Alle Viertelsekunden: Brücken anlegen, Lücken füllen, Überflüssiges auflösen */
  plane(G) {
    const K = G.ketten, nass = this.nass(G) && G.volkArt === 'weber'; for (const k of K) { k.gebraucht = false; k.leute = k.leute.map(a => a && !a.tot && a.st === 'kette' && a.l > 20 ? a : (a && a.st === 'kette' && !a.tot && this.frei(G, a), null)); }
    if (nass) for (const t of G.gruppen()) { const z = G.zahl(t); if (z < this.AB) continue; for (const [a, b] of this.furten(t)) {
      const m = t.pts[(a + b) >> 1]; if (Gelaende.bruecke(G, m[0], m[1])) continue; const n = clamp(Math.round((b - a) * 8 / this.ABSTAND) + 1, 4, 8); let k = K.find(q => Math.hypot(q.x - m[0], q.y - m[1]) < 34); if (!k) { K.push(k = { x: m[0], y: m[1], pts: t.pts.slice(a, b + 1), n, leute: Array(n).fill(null), fertig: false, leer: 0 }); } k.gebraucht = true;
      const i = k.leute.indexOf(null); if (i >= 0) { const p = this.platz(k, i); let c = null, cd = 150; for (const q of G.ameisen) if (q.tr === t && !q.last && q.k === 'arb' && q.l > 40 && (q.st === 'hin' || q.st === 'zurueck')) { const d = Math.hypot(q.x - p[0], q.y - p[1]); if (d < cd) { cd = d; c = q; } } if (c) { c.st = 'kette'; c.haengt = false; k.leute[i] = c; } } } }
    for (const k of K) { k.leer = k.gebraucht ? 0 : k.leer + .25; const voll = k.leute.every(a => a && a.haengt); if (voll && !k.fertig && !G.erst.kette) { G.erst.kette = 1; Ton.spiel('sieg'); Anzeige.meldung(`A living bridge! ${k.n} weaver ants are holding on to each other. The others walk right over them.`, false, 8); } k.fertig = voll; if (k.leer > 2) { for (const a of k.leute) if (a) this.frei(G, a); k.weg = true; } } G.ketten = K.filter(k => !k.weg);
  },
  frei(G, a) { a.h4 = 0; a.haengt = false; if (!a.tr) return G.geheHeim(a); if (a.tr.tot) return G.geheWeiter(a); a.s = G.naheAuf(a.tr, a.x, a.y); a.st = a.l < 40 ? 'zurueck' : 'hin'; },
  /* 2D: kleine Arme zwischen den Ameisen, damit man die Kette erkennt */
  male(G) { if (G.d3) return; for (const k of G.ketten || []) { const da = k.leute.filter(a => a && a.haengt); if (da.length < 2) continue; g.strokeStyle = '#a8621c'; g.lineWidth = clamp(4 * cam.z, 1.5, 5); g.lineCap = 'round'; g.beginPath(); da.forEach((a, i) => { const p = schirm(a.x, a.y, 12); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.stroke(); } }
};
{
  const alt = { b: M2.beginne, t: M2.bautenTakt, g: Gelaende.tempo, im: Gelaende.imWasser, m: Gelaende.male2 };
  M2.beginne = function (...q) { this.ketten = []; this.kettenT = 0; return alt.b.apply(this, q); };
  M2.bautenTakt = function (dt) { alt.t.call(this, dt); if (this.nr >= 8) Kette.takt(this, dt); };
  Gelaende.male2 = function (G) { alt.m.call(this, G); Kette.male(G); };
  Gelaende.tempo = function (G, x, y, dx, dy, eigen = true) { if (eigen && G.ketten && G.ketten.length) for (const k of G.ketten) if (k.fertig && Kette.auf(k, x, y)) return 2; return alt.g.call(this, G, x, y, dx, dy, eigen); };
}
/* Quellen: Weberameisen bauen Ketten bis etwa 9 cm und brechen höhere ab (PNAS 2023, par.nsf.gov 10436435); Wanderameisen lösen Brücken ohne Verkehr auf (Garnier u. a. 2013, PMC3610604) */
KARTEN.kette = {
  t: 'Bridges made of ants', x: 'Weaver ants live in trees in Africa, Asia and Australia. If a gap is too wide, they hold on to each other. This makes a chain of living ants. The others simply climb over them.',
  regel: 'If you play the weaver ants, groups of 16 or more build a living bridge by themselves when it rains. Ants in the bridge do not fetch food. When the water is gone, the bridge breaks up again.',
  mehr: 'The longer the chain, the more ants are missing at work. Scientists measured it: if the gap is higher than about 9 centimetres, weaver ants give up.'
};
FREI.karten.push('kette'); STADT.karten.push('kette');
