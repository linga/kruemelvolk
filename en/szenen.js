/* Erzeugt aus szenen.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* ================= Szenen aus dem Tierleben =================
   Räuber springen zu, packen ihre Beute, tragen sie im Maul und fressen. Gefallene kippen um. Ruhig und ohne Blut, wie in einem Tierfilm für Kinder.
   f.hieb = Zubeißen (Sekunden), f.fang = Beute im Maul { t, a (Ameise) oder tier }, G.fallen = alles, was gerade umkippt. */
const Szenen = {
  DAUER: 3.6, HIEB: .34, FAELLT: 1.15, JAEGER: { spinne: 26, wolfsspinne: 12, kaefer: 0, hundertfuesser: 0, ohrwurm: 0, loewe: 0, blattkaefer: 0 },
  /* Biss: Der Räuber schnellt vor, die Getroffene zuckt */
  biss(f, a) { f.hieb = this.HIEB; if (a) { a.zuck = .35; f.a = Math.atan2(a.y - f.y, a.x - f.x); } },
  /* Eine Ameise fällt einem Räuber zum Opfer. Verletzte bleiben liegen, sonst nimmt er sie ins Maul. */
  gepackt(G, f, a) {
    if (!(f.art in this.JAEGER) || f.fang) return Sani.stirbt(G, a); const n = G.wunde.length; Sani.stirbt(G, a, true); if (G.wunde.length > n) return; f.fang = { t: 0, a, k: a.k, x: a.x, y: a.y, w: a.a }; G.staub.push({ x: a.x, y: a.y, t: 0 });
    if (!G.erst.fang && G.lehre < 0) { G.erst.fang = 1; Anzeige.leiseMeldung('fang', `${f.art.includes('spinne') ? 'The spider' : 'The predator'} has grabbed an ant! While it eats, the animal stands still. Attack quickly, then she may get free.`, true, 6); }
  },
  /* Räuber fängt ein anderes Tier */
  tier(G, f, b) { if (!f.fang) { f.fang = { t: 0, tier: b.art, gr: b.gr || 1, x: b.x, y: b.y, w: b.a || 0 }; G.staub.push({ x: b.x, y: b.y, t: 0 }); } },
  /* art: 'ameise' oder Name eines Tiers. wie: 'kipp' fällt auf den Rücken, 'sink' verschwindet im Sand zum Punkt zx, zy */
  faellt(G, x, y, w, art, mehr = {}) { if (G.fallen.length < 40) G.fallen.push({ x, y, w, art, t: 0, r: Math.random() < .5 ? 1 : -1, ...mehr }); },
  /* Räuber wird besiegt, während die Ameise noch zappelt: Sie kommt frei */
  frei(G, f) { const q = f.fang; f.fang = null; if (!q || !q.a || q.t > this.DAUER * .6 || G.ameisen.includes(q.a)) return; const a = q.a; a.tot = false; a.l = 25; a.zuck = 0; a.x = f.x + Math.cos(f.a) * 34; a.y = f.y + Math.sin(f.a) * 34; a.foe = null; a.tr = a.neu = null; G.verloren = Math.max(0, G.verloren - 1); G.ameisen.push(a); G.geheHeim(a); G.texte.push({ x: a.x, y: a.y - 20, t: 1.6, s: 'Freed!', f: '#2f9a2f' }); Ton.spiel('futter'); },
  takt(G, dt) {
    for (const f of G.gegner) { if (f.hieb > 0) f.hieb -= dt; const q = f.fang; if (!q) continue; const v = q.t; q.t += dt * (f.n0 > 0 ? 1.4 : 1); if (Math.floor(q.t / .9) > Math.floor(v / .9) && q.t < this.DAUER) Ton.vor('biss', f.x, f.y); if (q.t > this.DAUER) { f.fang = null; if (q.a) G.leiche(f.x + Math.cos(f.a) * 40, f.y + Math.sin(f.a) * 40); } }
    for (const a of G.ameisen) if (a.zuck > 0) a.zuck -= dt; for (const q of G.fallen) q.t += dt; if (G.fallen.length) G.fallen = G.fallen.filter(q => q.t < (q.dauer || Szenen.FAELLT)); for (const s of G.staub) s.t += dt; if (G.staub.length) G.staub = G.staub.filter(s => s.t < .7);
  },
  /* Vorschnellen: Abstand nach vorn und Höhe */
  satz(f) { const k = f.hieb > 0 ? Math.sin((1 - f.hieb / this.HIEB) * Math.PI) : 0; return [k * 17, k * (this.JAEGER[f.art] || 0)]; },
  /* ---------- 3D ---------- */
  maul: {},
  mund(S3, art) { if (this.maul[art] === undefined) { const m = S3['g_' + art]; if (!m) return this.maul[art] = 30; m.m.geometry.computeBoundingBox(); const b = m.m.geometry.boundingBox; this.maul[art] = [Math.min(82, b.max.x * ({ spinne: .9, wolfsspinne: .9, hundertfuesser: .84 }[art] || .78)), b.max.y]; } return this.maul[art]; },
  /* Beute im Maul: erst zappelt sie, dann wird sie still und kleiner */
  beute(G, S3, hoehe, f, gr) {
    const q = f.fang, [v, h] = this.satz(f), e = clamp(q.t / .22, 0, 1), m = this.mund(S3, f.art)[0] * gr + v, H = Math.max(0, hoehe(f.x, f.y)), kau = q.t > 1.1 ? Math.sin(uhr * 13) * 1.3 : 0, lebt = q.t < 1.3, zap = lebt ? Math.sin(uhr * 38) * .16 : 0, zx = f.x + Math.cos(f.a) * (m + kau), zy = f.y + Math.sin(f.a) * (m + kau), x = q.x + (zx - q.x) * e, y = q.y + (zy - q.y) * e, s = clamp(1 - (q.t - 1.6) / (this.DAUER - 1.6) * .5, .5, 1), w = f.a + Math.PI / 2 + zap;
    if (q.tier) { const t = S3['g_' + q.tier]; if (t) t.lage(x + Math.cos(f.a) * 10, H + 8 + h * .6, y + Math.sin(f.a) * 10, w, 0, lebt ? .5 + zap : 1.4, .8 * s * q.gr, uhr * (lebt ? 20 : 0)); return; }
    S3[q.k === 'arb' ? 'ameise' : G.sorteVon(q.a)].lage(x, H + 9 + h * .7 + Math.abs(kau), y, w, zap, lebt ? .35 + zap * 2 : 1.1, s, lebt ? uhr * 26 : 1.2);
  },
  umfallen(G, S3, hoehe) {
    for (const q of G.fallen) {
      const H = Math.max(0, hoehe(q.x, q.y)), ta = q.t; if (q.wie === 'sink') { const k = clamp(ta / 1.1, 0, 1), e = k * k, x = q.x + (q.zx - q.x) * e, y = q.y + (q.zy - q.y) * e; S3.ameise.lage(x, H + 2 - e * 20, y, q.w + ta * 5, -.6 * k, 0, 1 - .25 * k, uhr * 28); continue; }
      if (q.art === 'ameise') { const k = clamp(ta / .42, 0, 1), r = q.r * k * k * (Math.PI - .15), hoch = Math.sin(k * Math.PI) * 9 + (1 - Math.cos(r)) * 6.5, zittert = ta < .95 ? Math.sin(uhr * 30) * .1 * (1 - ta) : 0; S3[q.f ? 'feind' : q.k && q.k !== 'arb' && S3[q.sorte] ? q.sorte : 'ameise'].lage(q.x, H + hoch, q.y, q.w + zittert, 0, r, (q.g || 1) * (q.f && ta > .8 ? clamp((1.15 - ta) / .35, .05, 1) : 1), ta < .9 ? uhr * 24 : 1.2, q.f || null); continue; }
      const m = S3['g_' + q.art]; if (!m) continue; const h = this.mund(S3, q.art)[1] * (q.g || 1), D = q.dauer, k = clamp(ta / .7, 0, 1), dreht = !['schnecke', 'regenwurm', 'larve'].includes(q.art), r = dreht ? q.r * k * k * (Math.PI - .1) : 0; m.lage(q.x, H + (1 - Math.cos(r)) / 2 * h * .92 + Math.sin(k * Math.PI) * (dreht ? 10 : 0), q.y, q.w, 0, r, (q.g || 1) * .95 * clamp((D - ta) / .35, .1, 1), ta < 1.1 ? uhr * 15 : 0);
    }
  },
  /* Schnabel und Zunge nehmen Ameisen mit hoch */
  schnabel(S3, hoehe, k) { if (!k.n || k.von === 'schuh' || k.t > .22) return; const H = Math.max(0, hoehe(k.x, k.y)); for (let i = 0; i < Math.min(4, k.n); i++) { const w = i * 1.9; if (k.von === 'baer') { const e = 1 - k.t / .22, b = k.wer; if (!b) return; const tx = b.x + Math.cos(b.a) * 172, ty = b.y + Math.sin(b.a) * 172; S3.ameise.lage(k.x + (tx - k.x) * e + Math.cos(w) * 7, H + 8 + 34 * e, k.y + (ty - k.y) * e + Math.sin(w) * 7, w, 0, .6, 1, uhr * 24); } else S3.ameise.lage(k.x + Math.cos(w) * 8, H + (.22 - k.t) * 500 + 6, k.y + Math.sin(w) * 8, w, .4, .8, 1, uhr * 24); } },
  /* kleine Staubwolke beim Zupacken, über dem Bild gezeichnet */
  male(G) { for (const s of G.staub) { const q = s.t / .7; g.globalAlpha = (1 - q) * .55; g.fillStyle = '#e8d3a4'; for (let i = 0; i < 7; i++) { const w = i / 7 * TAU + .4, p = schirm(s.x + Math.cos(w) * (10 + q * 30), s.y + Math.sin(w) * (10 + q * 30), 4 + q * 10); if (p[2] >= 1) continue; oval(g, p[0], p[1], (3 + q * 7) * clamp(cam.z, .4, 2), (3 + q * 6) * clamp(cam.z, .4, 2)); } g.globalAlpha = 1; } }
};
{ const alt = { b: M2.beginne, z: M2.zusatz, s: M2.schritt }; Object.assign(M2, {
  beginne(...a) { this.fallen = []; this.staub = []; return alt.b.apply(this, a); }, zusatz() { alt.z.call(this); Szenen.male(this); },
  schritt(dt) { alt.s.call(this, dt); Szenen.takt(this, dt); }
}); }
