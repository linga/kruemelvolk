/* Erzeugt aus nestleben.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* ================= Das lebende Nest =================
   Beim Hineinschauen läuft das Spiel weiter. Gezeigt wird, was wirklich da ist: jede Ameise, die gerade im Nest ist, jedes Ei, der Vorrat,
   jede Lieferung von draußen, der Bau der Kammern und Feinde, die eindringen.
   Welt: eigene Einheiten (bei Zoom 1 = Bildpunkte). r = Kammern mit Mitte x, y und Größe b × h, r[0] ist die Königin. */
const NESTWEG = 95;
Object.assign(Innen, {
  r: [], leute: [], feinde: [], funken: [], k: { x: 0, y: 0, z: 1 }, ziel: null, nah: false, W: 0, H: 0, toast: 0,
  /* Lebt das Bild gerade? Nicht hinter einem Fenster oder Gespräch. */
  lebt() { return this.offen && $('#fenster').hidden && !(typeof Rede !== 'undefined' && Rede.offen); },
  auf() {
    if (M2.lehre >= 0 || M2.fertig || fensterOffen) return; Ton.spiel('tipp'); if (M2.modus) M2.setzeModus(null); M2.waehleNest(); this.wahl = M2.forsch ? M2.forsch.k : 'nest'; this.offen = fensterOffen = true; const e = $('#innen'); e.hidden = false; e.classList.remove('gefaltet'); this.leute = []; this.feinde = []; this.funken = []; this.bilanz = null; this.nah = false; this.ziel = null; this.grund = null; this.k = { x: 0, y: 0, z: 1 };
    this.baue(); this.ordne(); this.k.x = this.W / 2; this.k.y = 0; this.klemme(); this.gleiche(true); if (this.wahl !== 'nest') this.hin(this.wahl); e.querySelector('.zu').focus({ preventScroll: true }); this.lauf();
  },
  zu() { if (!this.offen) return; this.offen = false; fensterOffen = !$('#fenster').hidden; $('#innen').hidden = true; if (M2.d3) wecke(); M2.anzeige(); },
  baue() {
    const e = $('#innen'), kb = (id, icon, t) => `<button type="button" class="kammer${id === 'nest' ? ' koenigin' : ''}" data-k="${id}"><span class="schild"><b>${icon}${t}</b><span class="punkte">${'<i></i>'.repeat(id === 'nest' ? M2.maxStufe() : 3)}</span></span><span class="lauf" hidden><i></i></span><em hidden></em></button>`;
    e.innerHTML = `<canvas></canvas><div class="kammern">${kb('nest', '', 'Queen')}${M2.kammerListe().map(k => kb(k, ICON[KAMMER[k].icon], KAMMER[k].t)).join('')}</div><div class="kopf"><h2>${M2.nr >= 8 ? M2.zeitName() : 'Inside the nest'}</h2><span class="vorrat"></span><button type="button" class="halt" aria-label="Pause"></button><button type="button" class="zu" aria-label="Back outside">${ICON.weg}</button></div><button type="button" class="not" hidden></button><p class="ruf" aria-live="polite" hidden></p><div class="detail" aria-live="polite"></div>`;
    e.querySelector('.zu').onclick = () => this.zu(); e.querySelector('.halt').onclick = () => { setzePause(!pause); this.stand(); }; e.querySelector('.not').onclick = () => { Abwehr.los(); this.stand(); };
    for (const b of e.querySelectorAll('.kammer')) b.onclick = q => { if (this.zog && performance.now() - this.zog < 350 && q.detail) return; const k = b.dataset.k, gleich = this.wahl === k; this.wahl = k; Ton.spiel('tipp'); /* Ist die Tafel zu, öffnet jeder Tipp auf eine Kammer sie wieder */ if (e.classList.contains('gefaltet')) return this.falte(false); if (gleich && this.nah) this.weit(); else this.hin(k); this.zeige(); }; this.zeige(); this.stand();
  },
  /* Tafel zu- und aufklappen. Die Kamera bleibt bei der Kammer, damit man ihr zusehen kann */
  falte(zu) { const e = $('#innen'), z = e.classList.toggle('gefaltet', zu), nah = this.nah || zu === false; this.zeige(); this.ordne(); this.ziel = null; if (nah && this.wahl !== 'nest') this.hin(this.wahl); else this.weit(); if (zu === undefined) Ton.spiel('tipp'); return z; },
  /* ---------- Plan des Baus ---------- */
  ordne() {
    const e = $('#innen'), B = e.clientWidth, H = e.clientHeight, D = e.querySelector('.detail').getBoundingClientRect(), breit = D.left > B * .4, A = this.sicht = breit ? { x: 0, y: 0, w: D.left - 10, h: H } : { x: 0, y: 0, w: B, h: Math.max(200, D.top - 6) }, liste = M2.kammerListe(), sp = A.w > 620 ? 3 : 2, flach = H < 481, w0 = Math.min(330, (A.w - 18 * (sp + 1)) / sp), h0 = Math.min(190, w0 * (flach ? .62 : sp === 3 ? .66 : .78)), oben = flach ? 74 : 112, schritt = h0 + (flach ? 34 : 46), links = (A.w - w0 * sp - 18 * (sp - 1)) / 2;
    const G2 = k => { const n = M2.kammer[k] || 0, f = M2.forsch && M2.forsch.k === k ? Math.floor((1 - M2.forsch.t / M2.forsch.von) * 5) / 5 : 0, u = n + f; return u < 1 ? .62 + .2 * u : .82 + .06 * (u - 1) * 1.5; };
    const q0 = { k: 'nest', x: A.w / 2, b: Math.min(A.w - 28, w0 * 1.5), h: h0 * 1.12, n: M2.stufe }; q0.y = oben + 14 + q0.h / 2; const r = [q0]; liste.forEach((k, i) => { const s = i % sp, z = Math.floor(i / sp), n = M2.kammer[k] || 0, g2 = G2(k), rest = i >= liste.length - liste.length % sp && liste.length % sp === 1 && sp === 3; r.push({ k, n, roh: !n, x: links + w0 / 2 + s * (w0 + 18) + (rest ? w0 + 18 : 0) + (z % 2 ? 1 : -1) * (sp === 3 ? 9 : 0), y: q0.y + q0.h / 2 + 40 + h0 / 2 + z * schritt + (sp === 2 ? (s ? 16 : 0) : s === 1 ? 20 : 0), b: w0 * g2, h: h0 * g2, eltern: z ? r[1 + i - sp] : q0 }); });
    this.r = r; this.oben = oben; this.W = Math.max(B, A.w); this.H = Math.max(H, r.at(-1).y + h0 / 2 + 70); if (this.H - A.h < 0) this.H = A.h; this.tor = { x: q0.x, y: oben - 10 - M2.stufe * 9 };
    for (const b of e.querySelectorAll('.kammer')) { const q = r.find(q => q.k === b.dataset.k); if (!q) continue; Object.assign(b.style, { left: q.x - q.b / 2 + 'px', top: q.y - q.h / 2 + 'px', width: q.b + 'px', height: q.h + 'px' }); b.classList.toggle('roh', !!q.roh); }
    this.masse = [B, H, A.w, Math.round(A.h)].join(); return r;
  },
  /* ---------- Kamera ---------- */
  klemme(k = this.k) { const A = this.sicht; k.z = clamp(k.z, 1, 3.2); const w = A.w / k.z / 2, h = A.h / k.z / 2; k.x = clamp(k.x, Math.min(w, this.W / 2), Math.max(this.W - w, w)); if (k.z <= 1.001) k.x = A.w / 2; k.y = clamp(k.y, h, Math.max(h, this.H + (A.h < innerHeight && this.sicht.w > innerWidth * .9 ? 0 : 0) - h)); return k; },
  hin(k) { const q = this.r.find(q => q.k === k); if (!q) return; const A = this.sicht; this.nah = true; this.ziel = this.klemme({ x: q.x, y: q.y + 6, z: Math.min(2.6, A.w * .94 / q.b, A.h * .74 / q.h) }); },
  weit() { this.nah = false; this.ziel = this.klemme({ x: this.k.x, y: this.k.y, z: 1 }); },
  zuWelt(px, py) { const A = this.sicht, k = this.k; return [(px - A.w / 2) / k.z + k.x, (py - A.h / 2) / k.z + k.y]; },
  /* ---------- Wege: Gänge verbinden jede Kammer mit der darüber ---------- */
  aufGang(q) { const i = this.r.indexOf(q), g2 = this.gaenge && this.gaenge[i]; if (!g2) return [[q.x, q.y]]; return Array.from({ length: 9 }, (_, j) => { const s = j / 8, u = 1 - s; return [u * u * g2.a.x + 2 * u * s * g2.c.x + s * s * g2.b.x, u * u * g2.a.y + 2 * u * s * g2.c.y + s * s * g2.b.y]; }); },
  /* von = Kammer oder null (Eingang), nach ebenso */
  weg(von, nach) {
    const kette = q => { const l = []; for (; q; q = q.eltern) l.push(q); return l; }, a = kette(von), b = kette(nach), g2 = a.find(q => b.includes(q)) || null, l = []; for (const q of a) { if (q === g2) break; l.push(...this.aufGang(q).reverse()); } for (const q of b.slice(0, g2 ? b.indexOf(g2) : b.length).reverse()) l.push(...this.aufGang(q)); return l;
  },
  platz(q, i = 0) { const w = Math.random() * TAU, d = Math.sqrt(Math.random()); return [q.x + Math.cos(w) * d * q.b * .42, q.y + q.h * .06 + Math.sin(w) * d * q.h * .27]; },
  kammerVon(k) { const q = this.r.find(q => q.k === k); return q && (!q.roh || (M2.forsch && M2.forsch.k === k)) ? q : null; },
  /* ---------- Wer ist da? Abgleich mit dem Spiel ---------- */
  arbeit(a, i) {
    const f = k => this.kammerVon(k), N = this.r[0]; if (a.k === 'kampf' || a.k === 'sonder') return f('heer') || f('kiefer') || N; if (a.k === 'saeure') return f('schule') || f('gift') || N; const auf = this.r.filter(q => !q.roh), bau = M2.forsch && f(M2.forsch.k);
    return [N, f('brut'), bau, f('brut'), f('kropf'), f('brut'), bau, auf[i % auf.length], N, f('kropf')][i % 10] || auf[(i * 7) % auf.length];
  },
  neu(o) { const q = { x: this.tor.x, y: this.tor.y, seit: Math.random() * 15 - 7.5, w: 1.57, ph: Math.random() * 9, v: NESTWEG * (.85 + Math.random() * .3), weg: [], warte: 0, ort: null, sicht: 0, ...o }; this.leute.push(q); return q; },
  schicke(p, q, dann) { p.weg = this.weg(p.ort, q); p.nach = q; p.dann = dann; if (!p.weg.length && q) p.weg = [this.platz(q)]; else if (q) p.weg.push(this.platz(q)); },
  gleiche(erst) {
    const drin = M2.ameisen.filter(a => !a.tot && (a.st === 'nest' || a.st === 'heil')).slice(0, 90), s = new Set(drin), da = new Map(this.leute.filter(p => p.a).map(p => [p.a, p])); let i = 0;
    for (const a of drin) { i++; if (da.has(a)) continue; const q = this.arbeit(a, i), jung = !erst && this.geschluepft > 0 && this.kammerVon(a.k === 'arb' ? 'brut' : a.k === 'saeure' ? 'schule' : 'heer'); if (erst || jung) { if (jung) this.geschluepft--; const o = jung || q, p = this.platz(o), n = this.neu({ a, nr: i, x: p[0], y: p[1], ort: o, sicht: erst ? 1 : 0, w: Math.random() * TAU, jung: jung ? 14 : 0, warte: Math.random() * 4 }); if (jung && !this.funken.some(f => f.t === 'Hatched!' && f.n > .6)) this.funke(p[0], p[1] - 8, 'Hatched!', '#fff1b0'); } else this.schicke(this.neu({ a, nr: i }), q); }
    for (const [a, p] of da) if (!s.has(a)) { p.a = null; if (a.tot) p.fort = true; else this.schicke(p, null, () => { p.fort = true; }); }
  },
  funke(x, y, t, f) { this.funken.push({ x, y, t, f, n: 1.5 }); if (this.funken.length > 30) this.funken.shift(); },
  /* Eine Sammlerin kommt heim: Sie trägt ihre Last wirklich bis in die Futterkammer und geht dann wieder hinaus */
  bringt(art, wert) { if (!this.offen || this.leute.length > 120) return; const p = this.neu({ last: art === 'zucker' ? 'zucker' : 'eiweiss', x: this.tor.x + Math.random() * 8 - 4 }), q = this.kammerVon('kropf') || this.r[0]; this.schicke(p, q, () => { p.last = null; this.funke(p.x, p.y - 12, '+' + String(Math.round(wert * 10) / 10), art === 'zucker' ? '#ffb3d0' : '#a6efe4'); this.schicke(p, null, () => { p.fort = true; }); }); },
  /* ---------- Feinde im Bau: Je schwächer das Nest, desto näher kommen sie der Königin ---------- */
  eindringlinge(dt) {
    const l = []; for (const f of M2.gegner) if (f.art === 'trupp' && f.leute && f.hp > 0 && f.beiZiel && f.spieler !== false && !f.raub && Math.hypot(f.x - M2.nest.x, f.y - M2.nest.y) < 170) for (const q of f.leute) if (q.hp > 0 && l.length < 18) l.push([q, f]);
    const m = new Map(this.feinde.map(p => [p.q, p])), hp = clamp((M2.nestHp ?? 1100) / 1100, 0, 1), voll = this.weg(null, this.r[0]), futter = this.kammerVon('kropf');
    l.forEach(([q, f], i) => { let p = m.get(q); if (!p) { p = { q, f, x: this.tor.x, y: this.tor.y - 10, w: 1.57, ph: Math.random() * 9, farbe: f.ki ? f.ki.f : FARBE.rot, i, s: 0 }; this.feinde.push(p); } p.da = true; const weg = f.plan === 'raub' && futter ? this.weg(null, futter) : voll, tief = f.plan === 'raub' ? 1 : clamp(1.12 - hp * .85, .3, 1), j = Math.max(0, Math.min(weg.length - 1, Math.round((weg.length - 1) * tief) - Math.floor(p.i / 3))), z = q.last ? [this.tor.x, this.tor.y - 12] : weg[j], raum = !q.last && j > weg.length - 5 ? this.r[0].b * .3 : 9, dx = z[0] + Math.sin(uhr * 3 + p.i * 2) * 7 + ((p.i * 7) % 11 / 5 - 1) * raum - p.x, dy = z[1] + Math.cos(uhr * 2.6 + p.i) * 6 + (raum > 9 ? (p.i * 5) % 7 * 5 - 12 : 0) - p.y, d = Math.hypot(dx, dy), s = Math.min(d, 80 * dt); if (d > 1) { p.x += dx / d * s; p.y += dy / d * s; this.dreh(p, Math.atan2(dy, dx), dt * 6); p.ph += s * .16; } p.ph += dt * 5; });
    for (const p of this.feinde) { if (!p.da) { p.fort = true; if (p.q.hp <= 0) this.funke(p.x, p.y, '✕', '#ff9d80'); } p.da = false; } this.feinde = this.feinde.filter(p => !p.fort);
  },
  beisse(x, y) { const j = performance.now(); let b = null, bd = 30 / Math.sqrt(this.k.z) + 8; for (const p of this.feinde) { const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; b = p; } } if (!b) return false; if (j < (this.bissT || 0)) return true; this.bissT = j + 330; b.q.hp -= 6; Ton.spiel('biss'); this.funke(b.x, b.y - 8, 'Bite!', '#ffe08a'); let n = null, nd = 1e9; for (const p of this.leute) if (p.a) { const d = Math.hypot(p.x - b.x, p.y - b.y); if (d < nd) { nd = d; n = p; } } if (n) { n.weg = [[b.x, b.y]]; n.eile = 1; } return true; },
  dreh(p, w, u) { const d = Math.atan2(Math.sin(w - p.w), Math.cos(w - p.w)); p.w += d * Math.min(1, u); },
  /* ---------- Ein Bild weiter ---------- */
  takt(dt) {
    if ((this.glT = (this.glT || 0) - dt) <= 0) { this.glT = .3; this.gleiche(); } const n = M2.ameisen.length + 0; this.eindringlinge(dt); const not = this.feinde.length > 0, bau = M2.forsch && this.r.find(q => q.k === M2.forsch.k);
    /* Beim Graben tragen Arbeiterinnen Erde hinaus */
    if (bau && (this.erdT = (this.erdT || 0) - dt) <= 0 && this.leute.length < 120) { this.erdT = 2.2 / (1 + M2.grabHilfe() * .25); const p = this.neu({ last: 'erde', ort: bau, x: bau.x, y: bau.y + bau.h * .15 }); this.schicke(p, null, () => { p.fort = true; }); }
    for (const p of this.leute) {
      p.sicht = Math.min(1, p.sicht + dt * 2.5); if (p.jung > 0) p.jung -= dt;
      if (!p.weg.length) { if ((p.warte -= dt) > 0) { p.ph += dt * 1.2; continue; } if (p.dann) { const f = p.dann; p.dann = null; f(); continue; } if (!p.ort) { p.fort = !p.a; p.ort = this.r[0]; continue; } p.warte = .4 + Math.random() * 3.5;
        if (not && p.a && (p.a.k !== 'arb' || p.nr % 2)) { const q = this.feinde[p.nr % this.feinde.length]; p.weg = [[q.x + Math.random() * 40 - 20, q.y + 18 + Math.random() * 16]]; p.warte = .2; continue; }
        if (p.last === 'ei') p.last = null; if (p.a && Math.random() < .16) { const q = this.arbeit(p.a, Math.floor(Math.random() * 40)); if (q !== p.ort) { if (p.ort.k === 'nest' && q.k === 'brut' && M2.brut.length) p.last = 'ei'; this.schicke(p, q); continue; } } p.weg = [this.platz(p.ort)]; continue; }
      const z = p.weg[0], dx = z[0] + (p.weg.length > 1 ? p.seit : 0) - p.x, dy = z[1] - p.y, d = Math.hypot(dx, dy), v = p.v * (p.weg.length < 2 && !p.eile && !p.dann ? .5 : 1) * (p.last ? .8 : 1), s = Math.min(d, v * dt); if (d < 3) { p.weg.shift(); if (!p.weg.length) { if (p.nach !== undefined) { p.ort = p.nach; p.nach = undefined; } p.eile = 0; } continue; } p.x += dx / d * s; p.y += dy / d * s; this.dreh(p, Math.atan2(dy, dx), dt * 9); p.ph += s * .17;
    }
    this.leute = this.leute.filter(p => !p.fort); for (const f of this.funken) { f.n -= dt; f.y -= dt * 16; } this.funken = this.funken.filter(f => f.n > 0);
  },
  /* ---------- Malen ---------- */
  blatt(farbe) { const b = this.bild('ameise'); if (!b) return null; if (!farbe) return b; this.bunt = this.bunt || {}; if (this.bunt[farbe]) return this.bunt[farbe]; const c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const x = c.getContext('2d'); x.drawImage(b, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = .55; x.fillStyle = farbe; x.fillRect(0, 0, c.width, c.height); return this.bunt[farbe] = c; },
  ameise(x, p, k, farbe) { const b = this.blatt(farbe); if (!b) return; const n = b.height, i = Math.floor(rest0(p.ph / 6.283 * 8, 8)), s = 40 * k; x.save(); x.translate(p.x, p.y); x.rotate(p.w); x.drawImage(b, i * n, 0, n, n, -s / 2, -s / 2, s, s); x.restore(); },
  oval(x, X, Y, a, b, w, f) { x.fillStyle = f; x.beginPath(); x.ellipse(X, Y, a, b, w, 0, TAU); x.fill(); },
  /* Ei, Larve, Puppe: u = 0 bis 1 ist das Alter */
  brutStueck(x, X, Y, u, i, U) {
    const o = this.oval; if (u < .3) { const a = 3.4 + u * 4; o(x, X + .6, Y + 1.4, a, a * .62, .3, '#a9834f'); o(x, X, Y, a, a * .62, .3, '#fff4da'); o(x, X - 1.2, Y - .9, a * .35, a * .16, .3, '#fff'); }
    else if (u < .65) { const a = 5 + (u - .3) * 9, w = Math.sin(U * 1.6 + i * 1.7) * .16; x.save(); x.translate(X, Y); x.rotate(w); o(x, .8, 1.8, a, a * .5, 0, '#a07a48'); for (let j = 0; j < 4; j++) o(x, (j - 1.5) * a * .48, -Math.sin(j / 3 * Math.PI) * 1.8, a * (.42 - Math.abs(j - 1.3) * .05), a * .46, 0, j % 2 ? '#fdeecb' : '#f7e0b2'); o(x, a * .88, -.4, 1.7, 1.7, 0, '#d9a35e'); x.restore(); }
    else { const a = 8.4; o(x, X + .8, Y + 1.8, a, a * .5, -.2, '#8c6536'); o(x, X, Y, a, a * .5, -.2, '#e6c88f'); x.strokeStyle = 'rgba(140,96,44,.55)'; x.lineWidth = .8; for (const j of [-.5, -.1, .3]) { x.beginPath(); x.ellipse(X + j * a, Y, 1.6, a * .42, -.2, -1.4, 1.4); x.stroke(); } if (u > .92) o(x, X + a * .5, Y - .5, 2.4, 1.8, 0, 'rgba(70,40,20,.6)'); }
  },
  inhaltLive(x, U) {
    const T = (M2.stufe > 1 ? 14 : 18) * M2.brutZeit(), K = this.r[0], alter = M2.brut.map(b => clamp(b / T, 0, 1)).sort((a, b) => b - a), Bk = this.kammerVon('brut'), drueben = Bk ? alter.filter(u => u >= .16) : [], hier = Bk ? alter.filter(u => u < .16) : alter;
    const reihe = (q, l, x0, breit, y0) => { const g2 = clamp(q.h / 120, .7, 1.25), je = Math.max(3, Math.floor(breit / (16 * g2))); l.slice(0, je * 4).forEach((u, i) => { x.save(); x.translate(x0 + (i % je - (je - 1) / 2) * 16 * g2 + (Math.floor(i / je) % 2) * 7 * g2, y0 - Math.floor(i / je) * 9 * g2); x.scale(g2, g2); this.brutStueck(x, 0, 0, u, i, U); x.restore(); }); };
    reihe(K, hier, K.x + K.b * .27, K.b * .3, K.y + K.h * .3); if (Bk && !Bk.roh) reihe(Bk, drueben, Bk.x, Bk.b * .72, Bk.y + Bk.h * .3);
    /* Vorräte: ein Tropfen je 8 Zucker, ein Brocken je 5 Eiweiß */
    const F = this.kammerVon('kropf') || null; { const q = F && !F.roh ? F : K, klein2 = q === K, g2 = clamp(q.h / 120, .7, 1.25) * (klein2 ? .7 : 1), nz = Math.min(klein2 ? 6 : 27, Math.ceil(M2.zucker / 8)), ne = Math.min(klein2 ? 5 : 20, Math.ceil(M2.eiweiss / 5)); for (let i = 0; i < nz; i++) { const je = klein2 ? 6 : 9, X = q.x - q.b * (klein2 ? .02 : .36) + (i % je) * 11.5 * g2 + Math.floor(i / je) * 5 * g2 * (klein2 ? 0 : 1), Y = q.y + q.h * .31 - Math.floor(i / je) * 9 * g2; if (klein2) { if (i > 5) break; } const v = x.createRadialGradient(X - 1.5, Y - 2, .5, X, Y, 6 * g2); v.addColorStop(0, '#fff6d0'); v.addColorStop(.4, '#ffb52e'); v.addColorStop(1, '#a8560a'); x.fillStyle = v; x.beginPath(); x.arc(X, Y, 5.8 * g2, 0, TAU); x.fill(); } if (!klein2) for (let i = 0; i < ne; i++) { const X = q.x + q.b * .36 - (i % 5) * 9.5 * g2 - Math.floor(i / 5) * 4 * g2, Y = q.y + q.h * .31 - Math.floor(i / 5) * 7.5 * g2; this.oval(x, X, Y, 5.4 * g2, 3.8 * g2, i * 1.3, '#0b5d58'); this.oval(x, X - 1, Y - 1, 3.6 * g2, 2.2 * g2, i * 1.3, '#3fb5a6'); } }
    /* Kämpferinnen wachsen in großen Puppen heran */
    for (const [k, arten] of [['heer', ['kampf', 'sonder']], ['schule', ['saeure']]]) { const q = this.kammerVon(k) || (k === 'heer' ? K : null); if (!q) continue; M2.zucht.filter(z => arten.includes(z.k) || (k === 'heer' && !this.kammerVon('schule'))).slice(0, 5).forEach((z, i) => { const X = q.x - q.b * .3 + i * 22, Y = q.y + q.h * .29, u = clamp(z.t / (KASTE[z.k].zeit * M2.brutZeit()), 0, 1); x.save(); x.translate(X, Y); x.scale(1.35, 1.35); this.brutStueck(x, 0, 0, .66 + u * .33, i, U); x.restore(); }); }
  },
  male(dt) {
    const e = $('#innen'), c = e.querySelector('canvas'), B = e.clientWidth, H = e.clientHeight, d = Math.min(2, window.devicePixelRatio || 1); if (!c || !B) return; if (c.width !== Math.round(B * d) || c.height !== Math.round(H * d)) { c.width = Math.round(B * d); c.height = Math.round(H * d); }
    const D = M2.nr >= 8 ? Stadt.datum(M2.t) : { dunkel: 0, phase: 'Day' }, det = e.querySelector('.detail').getBoundingClientRect(), key = [B, H, det.left | 0, det.left > B * .4 ? 0 : Math.round(det.top / 24), M2.stufe, D.phase, M2.kammerListe().map(k => M2.kammer[k] || 0).join(''), M2.forsch ? M2.forsch.k + Math.floor((1 - M2.forsch.t / M2.forsch.von) * 5) : ''].join('|'); this.bild('ameise');
    if (!this.grund || this.key !== key) { this.key = key; this.ordne(); this.klemme(); const s = Math.min(d * 1.35, Math.sqrt(9e6 / (this.W * this.H))), o = this.grund = document.createElement('canvas'); o.width = Math.round(this.W * s); o.height = Math.round(this.H * s); const p = o.getContext('2d'); p.scale(s, s); this.malGrund(p, this.W, this.H, this.r, this.oben, D); }
    const k = this.k, A = this.sicht; if (this.ziel) { const u = 1 - Math.exp(-dt * 7); for (const q of ['x', 'y', 'z']) k[q] += (this.ziel[q] - k[q]) * u; if (Math.abs(k.z - this.ziel.z) < .004 && Math.hypot(k.x - this.ziel.x, k.y - this.ziel.y) < .4) this.ziel = null; } this.klemme();
    const ox = A.w / 2 - k.x * k.z, oy = A.h / 2 - k.y * k.z, lage = `translate(${ox.toFixed(2)}px,${oy.toFixed(2)}px) scale(${k.z.toFixed(4)})`; if (lage !== this.lage || this.lageB !== c) { this.lage = lage; this.lageB = c; const l = e.querySelector('.kammern'); l.style.transform = lage; l.style.setProperty('--klein', (1 / k.z).toFixed(3)); }
    const x = c.getContext('2d'), U = this.uhr = (this.uhr || 0) + dt, r = this.r, K = r[0]; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#2c1810'; x.fillRect(0, 0, c.width, c.height); x.setTransform(d * k.z, 0, 0, d * k.z, d * ox, d * oy); x.drawImage(this.grund, 0, 0, this.W, this.H);
    if (!pause && this.lebt()) this.takt(dt * Math.min(tempo, 2));
    /* gewählte Kammer leuchtet, freie Verbesserungen glimmen */
    for (const b of e.querySelectorAll('.kammer.an,.kammer.geht')) { const q = r.find(w => w.k === b.dataset.k); if (!q) continue; const an = b.classList.contains('an'), h = .5 + .5 * Math.sin(U * (an ? 3.2 : 2)); x.strokeStyle = an ? `rgba(255,212,92,${.18 + h * .14})` : `rgba(255,190,80,${.08 + h * .1})`; x.lineWidth = an ? 11 : 7; this.form(x, q, 2); x.stroke(); x.strokeStyle = an ? '#ffd45c' : `rgba(255,190,80,${.35 + h * .3})`; x.lineWidth = an ? 3.6 : 2; x.stroke(); }
    /* Glühwürmchen als Lampen */
    x.save(); x.globalCompositeOperation = 'lighter'; for (const q of r) if (!q.roh) for (const s of [-1, 1]) { const X = q.x + s * q.b * .38 + Math.sin(U * .9 + q.x + s) * 4, Y = q.y - q.h * .28 + Math.cos(U * .7 + q.y) * 3, R = (20 + Math.sin(U * 2.3 + q.x * s) * 4) * clamp(q.h / 110, .7, 1.3), v = x.createRadialGradient(X, Y, 0, X, Y, R); v.addColorStop(0, 'rgba(255,240,150,.95)'); v.addColorStop(.14, 'rgba(255,206,90,.45)'); v.addColorStop(1, 'rgba(255,170,50,0)'); x.fillStyle = v; x.fillRect(X - R, Y - R, R * 2, R * 2); } x.restore();
    this.inhaltLive(x, U);
    /* Die Königin atmet */
    const kb = this.bild('koenigin'); if (kb) { const w = Math.min(K.b * .42, 150) * (1 + Math.sin(U * 1.6) * .012), h = w * kb.height / kb.width; this.oval(x, K.x - K.b * .22, K.y + K.h * .32, w * .45, 6, 0, 'rgba(30,10,4,.4)'); x.drawImage(kb, K.x - K.b * .22 - w / 2, K.y + K.h * .33 - h * .86 + Math.sin(U * 1.6), w, h); }
    const volk = VOLK[M2.volkArt || 'weg'], farbe = M2.nr >= 8 && volk && M2.volkArt !== 'weg' ? volk.farbe[1] : null;
    for (const p of this.leute) { x.globalAlpha = p.sicht; const gr = !p.a ? .64 : p.a.k === 'kampf' ? .92 : p.a.k === 'sonder' ? 1 : p.a.k === 'saeure' ? .78 : .64; this.ameise(x, p, gr * (p.jung > 0 ? .85 : 1), p.jung > 0 ? '#e9c58c' : p.a && Altern.grau(p.a) ? '#d6cec4' : farbe); if (p.last) { const X = p.x + Math.cos(p.w) * 14 * gr, Y = p.y + Math.sin(p.w) * 14 * gr; if (p.last === 'ei') this.brutStueck(x, X, Y, .2, 0, U); else if (p.last === 'erde') { this.oval(x, X, Y, 4, 3.4, 0, '#6d4323'); this.oval(x, X - 1, Y - 1, 2.2, 1.6, 0, '#b07a48'); } else { this.oval(x, X, Y, 4.4, 4.4, 0, p.last === 'zucker' ? '#f0a01e' : '#17897f'); this.oval(x, X - 1.3, Y - 1.4, 1.5, 1.2, 0, 'rgba(255,255,255,.8)'); } } }
    x.globalAlpha = 1; for (const p of this.feinde) { x.strokeStyle = `rgba(255,70,40,${.45 + .3 * Math.sin(U * 6 + p.i)})`; x.lineWidth = 2; x.beginPath(); x.arc(p.x, p.y, 15, 0, TAU); x.stroke(); this.ameise(x, p, p.q.k === 'kampf' ? .95 : .74, p.farbe); if (p.q.last) this.oval(x, p.x + Math.cos(p.w) * 14, p.y + Math.sin(p.w) * 14, 4.4, 4.4, 0, p.q.last.art === 'zucker' ? '#f0a01e' : '#17897f'); if (p.q.hp < p.q.max) { x.fillStyle = 'rgba(20,6,2,.7)'; x.fillRect(p.x - 10, p.y - 20, 20, 3.4); x.fillStyle = '#ff6a45'; x.fillRect(p.x - 10, p.y - 20, 20 * clamp(p.q.hp / p.q.max, 0, 1), 3.4); } }
    x.textAlign = 'center'; for (const f of this.funken) { x.globalAlpha = Math.min(1, f.n * 1.6); x.font = `400 ${15 / Math.sqrt(k.z)}px Lilita, sans-serif`; x.lineWidth = 3.4 / Math.sqrt(k.z); x.lineJoin = 'round'; x.strokeStyle = 'rgba(30,12,4,.85)'; x.strokeText(f.t, f.x, f.y); x.fillStyle = f.f; x.fillText(f.t, f.x, f.y); } x.globalAlpha = 1;
    if (this.feinde.length) { const v = .16 + .1 * Math.sin(U * 5); x.setTransform(d, 0, 0, d, 0, 0); const g2 = x.createRadialGradient(A.w / 2, A.h / 2, Math.min(A.w, A.h) * .4, A.w / 2, A.h / 2, Math.max(A.w, A.h) * .75); g2.addColorStop(0, 'rgba(200,20,0,0)'); g2.addColorStop(1, `rgba(200,20,0,${v * 2})`); x.fillStyle = g2; x.fillRect(0, 0, A.w, A.h); }
  },
  /* ---------- Anzeigen, die sich mit der Zeit ändern ---------- */
  sorge() { fensterOffen = true; if (M2.fertig) this.zu(); },
  stand() {
    const e = $('#innen'); if (!this.offen || !e.querySelector('.halt')) return; const h = e.querySelector('.halt'), p = pause ? '1' : '0'; if (h.dataset.p !== p) { h.dataset.p = p; h.innerHTML = pause ? ICON.los : ICON.pause; h.setAttribute('aria-label', pause ? 'Next' : 'Pause'); }
    const n = this.feinde.length, f = n || Ton.gefahr ? M2.abwehrZiel && M2.abwehrZiel() : null, b = e.querySelector('.not'); b.hidden = !f; if (f) { const t = n ? `${n} ${n === 1 ? 'enemy' : 'enemies'} in the nest! Defend` : 'Enemies outside! Defend'; if (n && !this.gewarnt) { this.gewarnt = true; this.melde('Tap the intruders, then your ants bite them. The weaker the nest, the closer they get to the queen.', true); }; if (b.dataset.t !== t) { b.dataset.t = t; b.innerHTML = `${ICON.schwert}<span>${t}</span>`; } }
    const r = e.querySelector('.ruf'); if (!r.hidden && performance.now() > this.toast) r.hidden = true;
    /* Tafel nur neu bauen, wenn sich etwas ändert, sonst verschluckt sie Klicks */
    const jetzt = [Math.floor(M2.zucker), Math.floor(M2.eiweiss), M2.stufe, M2.bauT > 0 ? Math.ceil(M2.bauT) : 0, M2.forsch ? M2.forsch.k + M2.kammerRest() + '/' + M2.grabHilfe() : '', M2.schlange.length, M2.nestPlan].join(); if (jetzt === this.standAlt) return; this.standAlt = jetzt; this.zeige();
  },
  melde(t, warn) { const r = $('#innen .ruf'); if (!r) return; r.textContent = t; r.classList.toggle('warn', !!warn); r.hidden = false; this.toast = performance.now() + 5200; },
  lauf() { const nr = this.laufNr = (this.laufNr || 0) + 1; let alt = performance.now(); const t = jetzt => { if (!this.offen || nr !== this.laufNr) return; requestAnimationFrame(t); if (jetzt - alt < 15 || (pause && !this.ziel && !this.zieht && jetzt - alt < 120)) return; this.male(Math.min(.1, Math.max(0, jetzt - alt) / 1000)); alt = jetzt; }; this.male(0); requestAnimationFrame(t); }
});
/* ---------- Finger und Maus: ziehen, zoomen, Feinde beißen ---------- */
{
  const e = $('#innen'), P = new Map(); let start = null; const frei = q => !q.target.closest('.detail,.kopf,.not');
  e.addEventListener('pointerdown', q => { if (!Innen.offen || !frei(q)) return; P.set(q.pointerId, [q.clientX, q.clientY]); Innen.zieht = true; const l = [...P.values()]; start = { l: l.map(p => [...p]), k: { ...Innen.k }, weit: 0 }; });
  addEventListener('pointermove', q => { if (!P.has(q.pointerId) || !Innen.offen || !start) return; P.set(q.pointerId, [q.clientX, q.clientY]); const l = [...P.values()], k = Innen.k, m = l => [l.reduce((s, p) => s + p[0], 0) / l.length, l.reduce((s, p) => s + p[1], 0) / l.length], a = m(start.l), b = m(l), z = l.length > 1 && start.l.length > 1 ? Math.hypot(l[0][0] - l[1][0], l[0][1] - l[1][1]) / Math.max(20, Math.hypot(start.l[0][0] - start.l[1][0], start.l[0][1] - start.l[1][1])) : 1; start.weit = Math.max(start.weit, Math.hypot(b[0] - a[0], b[1] - a[1]), Math.abs(z - 1) * 100); if (start.weit < 8) return; Innen.ziel = null; const A = Innen.sicht, z1 = clamp(start.k.z * z, 1, 3.2), wx = (a[0] - A.w / 2) / start.k.z + start.k.x, wy = (a[1] - A.h / 2) / start.k.z + start.k.y; k.z = z1; k.x = wx - (b[0] - A.w / 2) / z1; k.y = wy - (b[1] - A.h / 2) / z1; Innen.klemme(); Innen.nah = k.z > 1.25; Innen.zog = performance.now(); });
  const ende = q => { if (!P.delete(q.pointerId)) return; if (P.size) { start = { l: [...P.values()].map(p => [...p]), k: { ...Innen.k }, weit: 99 }; return; } Innen.zieht = false; if (Innen.offen && start && start.weit < 8 && q.type === 'pointerup') { if (Innen.beisse(...Innen.zuWelt(q.clientX, q.clientY))) Innen.zog = performance.now(); else if (!q.target.closest('.kammer') && Innen.nah) Innen.weit(); } start = null; };
  e.addEventListener('scroll', () => { e.scrollTop = e.scrollLeft = 0; }); /* der Browser darf den Ausschnitt nicht selbst verschieben */
  addEventListener('pointerup', ende); addEventListener('pointercancel', ende);
  e.addEventListener('wheel', q => { if (!frei(q) || !Innen.offen) return; q.preventDefault(); const [x, y] = Innen.zuWelt(q.clientX, q.clientY), k = Innen.k, A = Innen.sicht; Innen.ziel = null; if (k.z <= 1.001 && q.deltaY > 0 || q.shiftKey) k.y += q.deltaY * .7; else { k.z = clamp(k.z * Math.exp(-clamp(q.deltaY, -300, 300) * .0022), 1, 3.2); k.x = x - (q.clientX - A.w / 2) / k.z; k.y = y - (q.clientY - A.h / 2) / k.z; } Innen.klemme(); Innen.nah = k.z > 1.25; }, { passive: false });
}
/* ---------- Was draußen geschieht, kommt drinnen an ---------- */
{
  const heim = M2.daheim, neu = M2.neueAmeise, meldung = Anzeige.meldung, fensterZu = window.schliesse;
  M2.daheim = function (a) { const l = Innen.offen && a.last; const r = heim.call(this, a); if (l && l.wert) Innen.bringt(l.art, l.wert); return r; };
  M2.neueAmeise = function (...q) { if (Innen.offen) Innen.geschluepft = (Innen.geschluepft || 0) + 1; return neu.apply(this, q); };
  Anzeige.meldung = function (t, warn, dauer) { const vor = this.bis; meldung.call(this, t, warn, dauer); if (Innen.offen && this.bis !== vor) Innen.melde(t, warn); };
}
