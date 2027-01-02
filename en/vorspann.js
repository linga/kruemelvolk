/* Erzeugt aus vorspann.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* ================= Lebendes Titelbild und Vorspann =================
   Beides ist das echte Spiel mit einer Kamerafahrt, kein Video. Gespeichertes bleibt unberührt.
   Titelbild: Eine Beispielstadt lebt hinter dem Menü, nur auf Geräten, die das leicht schaffen. Sonst bleibt das gemalte Bild.
   Vorspann: einmal vor der ersten Mission und jederzeit über den Knopf im Titelbild. Immer zu überspringen (Knopf, Esc, Leertaste). */
ICON.film = svg('<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="M10 9l5 3-5 3z" fill="currentColor"/>');
const Schau = {
  an: null, t: 0, nr: 0,
  geht() { return !!M2.d3; }, leicht() { return this.geht() && M2.d3.stufe() <= 1 && !matchMedia('(prefers-reduced-motion:reduce)').matches && !(navigator.connection && navigator.connection.saveData); },
  /* Eine Stadt aufbauen, ohne den Spielstand oder die Einstellungen anzufassen */
  welt(o) {
    const s = stand.stadt, op = stand.stadtOpt, r = stand.rundgang; try { stand.stadt = null; stand.stadtOpt = { groesse: 'klein', land: o.land, karte: o.karte, volk: 'weg', sammeln: true, eier: false, altern: false, an: {}, oft: 'nie' }; const v = Stadt.opt(); for (const k in v.an || {}) v.an[k] = false; this.opt = stand.stadtOpt; M2.nr = 9; M2.beginne(); } finally { stand.stadt = s; stand.stadtOpt = op; stand.rundgang = r; }
    const G = M2; G.erst = new Proxy({}, { get: () => 1, set: () => true }); G.gefahrT = G.jagdT = G.sichT = 1e9; G.stufe = o.stufe; G.nestHp = 1100; while (G.ameisen.length < o.volk) G.neueAmeise(G.ameisen.length % 9 === 8 ? 'kampf' : 'arb'); G.zucker = 200; G.eiweiss = 60; G.kammer = { duft: 1 };
    if (!M2.schrift.schau) { const alt = M2.schrift; M2.schrift = function () { if (!Schau.an) return alt.call(this); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); this.texte = []; g.setTransform(dpr, 0, 0, dpr, 0, 0); if (this.f.himmel) this.f.himmel.call(this); if (Schau.an === 'film') { Szenen.male(this); this.strahlBild(); } }; M2.schrift.schau = true; }
  },
  /* Das 3D-Bild an den Bildschirm anpassen. Sonst bleibt es vor dem ersten Spiel bei 300 × 150 Punkten und wird unscharf gestreckt. */
  passe() { M2.passe(); M2.d3.guete(); },
  /* Der Vorspann rechnet feiner als das Spiel. Ruckelt es, wird er stufenweise gröber; die Einstellungen des Spiels bleiben, wie sie sind. */
  fein: 2.5, zeit: 0, bilder: 0,
  messe(dt) { if (dt > .09) return; this.zeit += dt; if (++this.bilder < 40) return; if (this.zeit / this.bilder > .026 && this.fein > 1) { this.fein = this.fein > 2 ? 1.75 : this.fein > 1.5 ? 1.3 : 1; M2.d3.guete(); } this.zeit = this.bilder = 0; },
  blick(x, y, z, w, k) { const d3 = M2.d3; cam.x = x; cam.y = y; cam.z = z; const [d, n] = d3.blickW(); M2.drehe(w - d); M2.neige(k - n); },
  /* ein Schritt der gezeigten Welt mit den Einstellungen der Schau */
  sim(dt) { const op = stand.stadtOpt; stand.stadtOpt = this.opt; try { M2.schritt(dt); } finally { stand.stadtOpt = op; } M2.zucker = Math.max(M2.zucker, 120); M2.gefahrT = M2.jagdT = 1e9; },
  /* ---------- Titelbild ---------- */
  titel(zwang) {
    if (this.an || !(zwang ? this.geht() : this.leicht()) || szene !== Menue || !Titel.offen()) return; try { this.welt({ land: 'wiese', karte: 5, stufe: 3, volk: 46 }); for (let i = 0; i < 60 * 14; i++) this.sim(1 / 60); this.an = 'titel'; this.t = 0; this.rest = 0; M2.d3.zeige(true); this.passe(); document.body.classList.add('schau'); this.bild(0); requestAnimationFrame(() => { if (this.an === 'titel') $('#titel').classList.add('lebt'); }); } catch (e) { console.warn('Titelbild: ' + (e && e.stack || e)); this.aus(); }
  },
  bild(dt) {
    if (this.an === 'film') this.messe(dt); this.t += dt; this.rest = Math.min(.1, (this.rest || 0) + dt); while (this.rest >= 1 / 60) { this.rest -= 1 / 60; this.sim(1 / 60); if (this.an === 'film') this.dreh(1 / 60); if (!this.an) return; }
    if (this.an === 'titel') { const N = M2.nest, w = Math.sin(this.t * .045) * .55 + .25, hoch = vh > vw, z = (hoch ? .95 : 1.15) * clamp(Math.min(vw, vh) / 760, .75, 1.35) * (1 + Math.sin(this.t * .06) * .07), sx = hoch ? 0 : -vw * .2 / z, sy = hoch ? vh * .2 / z : vh * .02 / z, c = Math.cos(w), s = Math.sin(w); this.blick(N.x + sx * c + sy * s, N.y - sx * s + sy * c, z, w, -14); }
    else this.kamera(); M2.male();
  },
  aus() { if (!this.an && !document.body.classList.contains('schau')) return; this.an = null; document.body.classList.remove('schau', 'film'); $('#titel').classList.remove('lebt'); if (M2.d3) { M2.d3.zeige(false); M2.d3.gestellt = false; const [d, k] = M2.d3.blickW(); M2.drehe(-d); M2.neige(-k); } M2.fallen = []; M2.staub = []; M2.gegner = []; M2.ameisen = []; Ton.gefahr = false; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); },
  /* ---------- Vorspann ----------
     d = Dauer, t = Text, an = Vorbereitung, lauf = jeder Schritt, k = Kamera je nach Fortschritt u von 0 bis 1: [x, y, Zoom, Drehung, Neigung] */
  film(danach) {
    if (!this.geht()) return danach && danach(); this.aus(); this.danach = danach; stand.film = 1; sichern(); Ton.start();
    try { this.welt({ land: 'wiese', karte: 5, stufe: 1, volk: 26 }); } catch (e) { console.warn('Vorspann: ' + (e && e.stack || e)); this.aus(); return danach && danach(); }
    this.an = 'film'; this.rest = this.zeit = this.bilder = 0; M2.d3.zeige(true); this.passe(); document.body.classList.add('schau', 'film'); const e = this.kino(); e.hidden = false; this.szenen = this.plan(); this.zeige(0); e.querySelector('button').focus({ preventScroll: true });
  },
  kino() { let e = $('#film'); if (!e) { e = document.createElement('div'); e.id = 'film'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Trailer'); e.innerHTML = '<div class="blende"></div><p aria-live="polite"></p><h1>Krümelvolk</h1><i><b></b></i>'; knopf(e, 'Skip', () => this.schluss(), 'ueber'); document.body.append(e); } return e; },
  zeige(i) { this.nr = i; this.t = 0; const s = this.szenen[i], e = $('#film'); if (!s) return this.schluss(); if (s.an) s.an(); const p = e.querySelector('p'); p.textContent = s.t || ''; p.classList.remove('da'); void p.offsetWidth; p.classList.add('da'); e.classList.toggle('logo', !!s.logo); },
  dreh(dt) { const s = this.szenen[this.nr]; if (s && s.lauf) s.lauf(dt, this.t / s.d); },
  kamera() {
    const s = this.szenen[this.nr], e = $('#film'); if (!s) return; if (this.t >= s.d) { this.zeige(this.nr + 1); if (this.an !== 'film') return; } const q = this.szenen[this.nr], u = clamp(this.t / q.d, 0, 1), v = u * u * (3 - 2 * u), m = clamp(Math.min(vw * 1.25, vh * 1.5) / 900, .62, 1.5), [x, y, z, w, k] = q.k(v, u); this.blick(x, y, z * m, w, k);
    const ein = this.nr || this.t > 0 ? clamp(1 - this.t / (this.nr ? .4 : 1.4), 0, 1) : 1, raus = clamp((this.t - q.d + .4) / .4, 0, 1); e.querySelector('.blende').style.opacity = Math.max(ein, raus); const ges = this.szenen.reduce((n, a) => n + a.d, 0), vor = this.szenen.slice(0, this.nr).reduce((n, a) => n + a.d, 0) + this.t; e.querySelector('b').style.width = vor / ges * 100 + '%';
  },
  schluss() { if (this.an !== 'film') return; $('#film').hidden = true; const f = this.danach; this.danach = null; this.aus(); if (f) f(); else if (Titel.offen()) this.bald(); },
  plan() {
    const G = M2, N = G.nest, weit = [], frei = (r0, w0) => { let b = [N.x + r0, N.y], bw = -1; for (let i = 0; i < 40; i++) { const w = w0 + i * .4, p = [N.x + Math.cos(w) * (r0 + i % 5 * 30), N.y + Math.sin(w) * (r0 + i % 5 * 30)]; if (p[0] < 300 || p[1] < 300 || p[0] > G.W - 300 || p[1] > G.H - 300) continue; const d = Math.min(400, ...weit.map(q => Math.hypot(q[0] - p[0], q[1] - p[1]) * .7), ...G.orte.map(o => Math.hypot(o.x - p[0], o.y - p[1])), ...G.hind.map(h => Math.hypot(h.x - p[0], h.y - p[1]) - h.r)); if (d > bw) { bw = d; b = p; } } weit.push(b); return b; }, mix = (a, b, u) => a + (b - a) * u, stell = (a, x, y) => { a.x = x; a.y = y; a.h3 = undefined; a.last = null; a.tr = a.neu = null; };
    const P = frei(360, .4), Q = frei(420, 3.4), R = frei(330, 5), beere = { art: 'erdbeere' in FUTTER ? 'erdbeere' : 'apfel', x: P[0], y: P[1], n: 200 }; let F, L, tm = 0;
    return [
      { d: 5.5, t: 'A whole colony lives beneath your feet.', k: u => [N.x, N.y + 20, mix(.42, 1.5, u), mix(-.7, .1, u), mix(6, -10, u)] },
      { d: 5, t: 'Gather sweet treasures for the nest.', an: () => { G.orte.push({ ...beere, d: FUTTER[beere.art] }); const o = G.orte.at(-1), l = G.ameisen.slice(0, 16); G.leise = true; G.los(l, { ort: o }); G.leise = false; for (let i = 0; i < 60 * 9; i++) this.sim(1 / 60); }, k: u => [mix(P[0], (P[0] * 2 + N.x) / 3, u), mix(P[1], (P[1] * 2 + N.y) / 3, u) + 10, mix(2.5, 1.9, u), mix(.7, .1, u), 4] },
      { d: 5.5, t: 'Make your nest bigger and bigger.', an: () => { tm = 0; }, lauf: dt => { tm += dt; const s = Math.min(5, 1 + Math.floor((tm + .3) / 1.15)); if (s > G.stufe) { G.stufe = s; G.funken = 1.2; Ton.spiel('schluepf'); } }, k: u => [N.x, N.y - 30, mix(1.05, .8, u), mix(-.5, .5, u), -14] },
      { d: 5, t: 'Find friends: aphids give you honeydew.', an: () => { L = G.orte.find(o => o.laeuse); if (!L) { L = { art: 'laeuse', x: Q[0], y: Q[1], n: 20, d: FUTTER.laeuse, laeuse: 8, geb: 15 }; G.orte.push(L); } G.leise = true; G.los(G.ameisen.slice(-8), { ort: L }); G.leise = false; for (let i = 0; i < 60 * 10; i++) this.sim(1 / 60); }, k: u => [L.x, L.y - 135, mix(1.35, 1.75, u), mix(-.4, .3, u), -4] },
      { d: 4.6, t: 'But take care …', an: () => { const p = Q; F = G.neuerGegner('wolfsspinne', p[0] - 190, p[1] - 10); Object.assign(F, { hx: p[0], hy: p[1], alter: 9, gr: 1, cd: 99, schlau: () => tm < 2 ? [p[0] - 26, p[1], 95] : [F.x, F.y, 0], hp: 900, max: 900 }); G.gegner.push(F); const a = G.neueAmeise() || G.ameisen.at(-1); this.opfer = G.ameisen.at(-1); stell(this.opfer, p[0] + 22, p[1] + 4); this.opfer.st = 'szene'; this.opfer.a = .4; tm = 0; }, lauf: dt => { const v = tm; tm += dt; if (v < 2.1 && tm >= 2.1 && this.opfer) { Szenen.biss(F, this.opfer); G.ameisen = G.ameisen.filter(a => a !== this.opfer); F.fang = { t: 0, a: this.opfer, k: 'arb', x: this.opfer.x, y: this.opfer.y, w: 0 }; G.staub.push({ x: this.opfer.x, y: this.opfer.y, t: 0 }); Ton.spiel('biss'); } }, k: u => [Q[0] - 26, Q[1], mix(1.8, 2.5, u), mix(-.5, .15, u), 6] },
      { d: 4.8, t: 'Together you are stronger.', an: () => { F.schlau = () => [F.x, F.y, 0]; F.fang.t = 0; F.hp = F.max = 60; for (let i = 0; i < 14; i++) { G.neueAmeise(i % 3 ? 'arb' : 'kampf'); const a = G.ameisen.at(-1), w = i * .45 + .3; stell(a, F.x + Math.cos(w) * 150, F.y + Math.sin(w) * 150); a.st = 'kampf'; a.foe = F; a.befehl = true; a.l = 400; } tm = 0; }, lauf: dt => { const v = tm; tm += dt; if (tm < 2.4) F.hp = Math.max(F.hp, 12); else if (v < 2.4) F.hp = .01; if (v < 2.4 && F.fang) F.fang.t = Math.min(F.fang.t, 1.1); }, k: u => [Q[0] - 20, Q[1] + 4, mix(2.2, 1.7, u), mix(.15, .8, u), 5] },
      { d: 6, t: 'Defend your home.', an: () => { G.gegner = []; G.t = TAG * .47; Ton.gefahr = true; const [x, y] = R, wx = Math.atan2(y - N.y, x - N.x); for (const s of [0, 1]) { const f = G.neuerGegner('trupp', x + Math.cos(wx + s - .5) * 190, y + Math.sin(wx + s - .5) * 190); f.m = 12; f.hp = f.max = 120; Einzeln.neu(G, f, 12, 3, 0); f.st = 'hin'; f.schlau = () => [x, y, 45]; G.gegner.push(f); } for (let i = 0; i < 26; i++) { G.neueAmeise(i % 2 ? 'kampf' : i % 5 ? 'arb' : 'saeure'); const a = G.ameisen.at(-1); stell(a, x - Math.cos(wx) * (90 + i % 5 * 18) - Math.sin(wx) * (i - 13) * 8, y - Math.sin(wx) * (90 + i % 5 * 18) + Math.cos(wx) * (i - 13) * 8); a.st = 'kampf'; a.foe = G.gegner[i % 2]; a.befehl = true; a.l = 260; } }, k: u => [mix(R[0], (R[0] * 4 + N.x) / 5, u), mix(R[1], (R[1] * 4 + N.y) / 5, u), mix(1.75, 1.35, u), mix(.5, -.2, u), 0] },
      { d: 4.6, t: 'See day and night …', an: () => { G.gegner = []; G.fallen = []; Ton.gefahr = false; G.t = TAG * .7; }, k: u => [N.x, N.y, mix(1, 1.25, u), mix(-.3, .25, u), -18] },
      { d: 4.4, t: '… and every season.', an: () => { G.t = TAG * 6.25; G.winterAlt = true; this.opt.an.winter = true; }, k: u => [N.x + 30, N.y, mix(.75, .95, u), mix(.4, -.1, u), -10] },
      { d: 6, t: 'Until young queens fly out into the world.', an: () => { this.opt.an.winter = false; G.winterAlt = false; G.t = TAG * 8.12; G.pr = Array.from({ length: 16 }, (_, i) => ({ x: N.x + Math.cos(i * 2.4) * (20 + i * 5), y: N.y + Math.sin(i * 2.4) * (16 + i * 4), a: i * 2.4, w: i * 2.4, h: 2, ph: i, st: 'fliegt', los: .3 + i * .22 })); tm = 0; }, lauf: dt => { tm += dt; for (const p of G.pr) if (tm > p.los) { const v = tm - p.los; p.h = 2 + v * v * 16 + v * 20; p.a = p.w + v * .5; p.x += Math.cos(p.a) * 34 * dt; p.y += Math.sin(p.a) * 34 * dt; p.ph += dt * 30; } }, k: u => [N.x, N.y - 40 - u * 60, mix(1.5, 1, u), mix(-.35, .3, u), mix(-14, -20, u)] },
      { d: 4, logo: 1, t: 'Are you ready?', an: () => { G.pr = null; }, k: u => [N.x, N.y, mix(1.1, .9, u), mix(0, .2, u), -12] }
    ];
  },
  bald() { clearTimeout(this.uhr); this.uhr = setTimeout(() => { if (Titel.offen() && szene === Menue && !document.hidden) this.titel(); }, 900); }
};
{
  const auf = Titel.auf, zu = Titel.zu, st = starte; Titel.auf = function () { if (typeof OHNE_TITEL !== 'undefined') return; auf.call(this); if (Schau.geht()) { const r = $('#titel .fuss').lastChild, b = knopf(r, ICON.film, () => Schau.film(), '', 'Watch the trailer'); b.title = 'Trailer'; r.prepend(b); } Schau.bald(); };
  Titel.zu = function () { clearTimeout(Schau.uhr); Schau.aus(); zu.call(this); }; starte = function (...a) { clearTimeout(Schau.uhr); Schau.aus(); return st(...a); };
  addEventListener('keydown', e => { if (Schau.an !== 'film') return; if (['Escape', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); Schau.schluss(); } }, true);
  if (Titel.offen()) { menue(); Titel.auf(); }
}
