/* Erzeugt aus einzeln.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* ================= Feinde als einzelne Ameisen =================
   Ein Trupp (f) hat Weg, Ziel und Plan. Gekämpft wird einzeln: f.leute sind die Ameisen darin, jede mit eigenem Leben, Ort und Ziel.
   f.hp ist immer die Summe ihrer Leben. Zieht jemand direkt bei f.hp ab (Völker gegeneinander), verteilt takt() das auf die Leute. */
const FKASTE = { arb: { hp: 8, biss: 1, reich: 20, g: 1.05 }, kampf: { hp: 21, biss: 2.2, reich: 22, g: 1.4 }, saeure: { hp: 11, biss: 1.5, reich: 86, g: 1.15 } };
const koepfe = f => f.leute ? f.leute.length : Math.ceil(f.hp / 8);
const Einzeln = {
  /* heer = [Kampfameisen, Säureschützinnen], der Rest sind Arbeiterinnen */
  neu(G, f, m = Math.ceil(f.hp / 8), kampf = 0, saeure = 0) {
    f.leute = []; for (let i = 0; i < m; i++) { const k = i < kampf ? 'kampf' : i >= m - saeure ? 'saeure' : 'arb', q = FKASTE[k], w = i * 2.4, hp = q.hp * (f.ki ? 1 : S().gegnerHp); f.leute.push({ x: f.x + Math.cos(w) * (8 + Math.sqrt(i) * 11), y: f.y + Math.sin(w) * (8 + Math.sqrt(i) * 11), a: f.a, hp, max: hp, k, ki: f.ki, art: f.art, n: 0, h: 0, reich: q.reich, cd: Math.random(), ph: i, an: 0, sT: Math.random() * .3, i }); }
    f.hp = f.max = f.hpAlt = f.leute.reduce((s, q) => s + q.hp, 0); return f;
  },
  naechste(f, x, y) { let b = null, bd = 1e9; for (const q of f.leute) { if (q.hp <= 0) continue; const d = Math.hypot(q.x - x, q.y - y) + q.an * 9; if (d < bd) { bd = d; b = q; } } return b; },
  /* Platz auf dem Marsch: in einer Straße hintereinander, am Ziel im Kreis */
  platz(f, i) {
    if (!f.beiZiel && !f.wehr && f.pts) { const vor = f.st === 'hin' ? 1 : -1, s = f.s - vor * i * 7, L = f.pts.length - 1, p = f.pts[clamp(Math.floor(s / 8), 0, L)], q = f.pts[clamp(Math.floor(s / 8) + 1, 0, L)], w = Math.atan2(q[1] - p[1], q[0] - p[0]), b = i % 2 ? 8 : -8; return [p[0] - Math.sin(w) * b, p[1] + Math.cos(w) * b]; }
    if (!f.beiZiel && !f.wehr) { const b = i % 2 ? 8 : -8; return [f.x - Math.cos(f.a) * i * 7 - Math.sin(f.a) * b, f.y - Math.sin(f.a) * i * 7 + Math.cos(f.a) * b]; }
    const w = i * 2.4 + uhr * .12, r = 12 + Math.sqrt(i) * 12; return [f.x + Math.cos(w) * r, f.y + Math.sin(w) * r];
  },
  takt(G, f, dt, friedlich) {
    if (f.flucht || f.hp <= 0) return; const L = f.leute; let ab = f.hpAlt - f.hp; for (let i = L.length - 1; i >= 0 && ab > .001; i--) { const k = Math.min(ab, Math.max(0, L[i].hp)); L[i].hp -= k; ab -= k; }
    /* Wer ist in der Nähe? Nur alle 0,25 s neu suchen */
    if ((f.suchT = (f.suchT || 0) - dt) <= 0) { f.suchT = .25; f.nah = friedlich || f.st === 'weg' ? [] : G.ameisen.filter(a => !a.tot && a.st !== 'nest' && a.st !== 'trag' && Math.abs(a.x - f.x) < 330 && Math.abs(a.y - f.y) < 330); f.dran = new Map(); for (const q of L) if (q.z) f.dran.set(q.z, (f.dran.get(q.z) || 0) + 1); for (const q of L) q.an = 0; for (const a of G.ameisen) if (a.geg && a.st === 'kampf' && !a.tot) a.geg.an++; }
    const tempo = f.ki ? Voelker.ki(f.ki).tempo || 1 : 1, W = f.ki ? Voelker.ki(f.ki).reich : 0, heim = f.st === 'zurueck'; let sx = 0, sy = 0;
    L.forEach((q, i) => {
      if (q.fest > 0) q.fest -= dt; const lahm = q.fest > 0 ? .22 : 1, R = q.k === 'saeure' && W ? W : q.reich; q.cd -= dt * (q.fest > 0 ? .4 : 1); q.n = 0;
      if ((q.sT -= dt) <= 0 || (q.z && (q.z.tot || q.z.st === 'nest'))) { q.sT = .3; q.z = null; let bd = heim ? 46 : f.wehr ? 330 : 165; for (const a of f.nah) { if (a.tot || a.st === 'nest' || !Gras.bemerkt(a, q.x, q.y)) continue; const d = Math.hypot(a.x - q.x, a.y - q.y) + (f.dran.get(a) || 0) * 10; if (d < bd) { bd = d; q.z = a; } } }
      const p = this.platz(f, i); let zx = p[0], zy = p[1], v = 105 * tempo; const weg = Math.hypot(q.x - f.x, q.y - f.y);
      if (q.z && weg < (f.wehr ? 420 : 250)) {
        const d = Math.hypot(q.z.x - q.x, q.z.y - q.y); zx = q.z.x; zy = q.z.y; v = d < R ? 0 : 88 * tempo;
        if (d < R + 5 && q.cd <= 0) { const a = q.z; q.cd = (.9 + Math.random() * .4) * S().gegnerTakt; a.zuck = .25; q.hieb = uhr; a.l -= 8.6 * FKASTE[q.k].biss * G.werte(a.k).haut * (1 - G.plus('panzer')) * zaeh(f); f.biss = .5; if (R > 40 && d > 30) G.strahl(q.x, q.y, 10, a.x, a.y); if (Math.random() < .3) Ton.vor('biss', q.x, q.y); if (a.l <= 0) { Sani.stirbt(G, a); q.z = null; } else if (!a.last && a.st !== 'heim' && (a.st !== 'kampf' || (a.foe && a.foe.art === 'feindnest'))) { a.st = 'kampf'; a.foe = f; a.geg = q; } }
      }
      const dx = zx - q.x, dy = zy - q.y, d = Math.hypot(dx, dy); if (d > 3 && v) { const s = Math.min(d, v * lahm * (Gelaende.an ? Gelaende.tempo(G, q.x, q.y, dx, dy, false) : 1) * dt * (d > 90 && !q.z ? 1.6 : 1)); q.x += dx / d * s; q.y += dy / d * s; q.ph += s * .14; } if (d > 5) { const w = Math.atan2(dy, dx) - q.a; q.a += Math.atan2(Math.sin(w), Math.cos(w)) * Math.min(1, dt * 9); } if (q.z && !v) q.ph += dt * 9;
      if (q.hp <= 0) { Szenen.faellt(G, q.x, q.y, q.a, 'ameise', { f: f.ki ? f.ki.f : '#cf2f1f', g: FKASTE[q.k].g }); if (q.last) Angriff.zurueck(G, q); G.fremdTot = (G.fremdTot || 0) + 1; if (G.fremdTot % 5 === 0 && f.art === 'trupp') G.leiche(q.x, q.y, 1); G.texte.push({ x: q.x, y: q.y, t: .6, s: '✕', f: f.ki ? f.ki.f : '#b0301c' }); } else { sx += q.x; sy += q.y; }
    });
    f.leute = L.filter(q => q.hp > 0); f.hp = f.hpAlt = f.leute.reduce((s, q) => s + q.hp, 0); if (f.biss > 0) f.biss -= dt;
    /* Im Kampf rückt die Mitte zu den Leuten nach */
    if (f.leute.length && (f.n0 || f.biss > 0) && !f.beiZiel) { const u = Math.min(1, dt * 1.2); f.x += (sx / f.leute.length - f.x) * u; f.y += (sy / f.leute.length - f.y) * u; }
  },
  /* Eine unserer Ameisen kämpft gegen einen Trupp. Drei gegen eine: umzingelt, dann geht es viel schneller */
  gegen(G, a, f) { if (!a.geg || a.geg.hp <= 0 || !f.leute.includes(a.geg) || (a.gT = (a.gT || 0) - 1) < 0) { a.gT = 24 + Math.random() * 12; a.geg = this.naechste(f, a.x, a.y); if (a.geg) a.geg.an++; } return a.geg; },
  /* Arbeiterinnen knacken ein bewachtes Nest nur langsam, dafür braucht es Kampfameisen */
  nest: (f, a) => f.art === 'feindnest' && f.ki && a.k === 'arb' && stand.stufe !== 'entdecker' ? .24 : 1,
  faktor: q => q.an >= 3 ? 1.6 : q.an === 2 ? 1.25 : 1
};
/* ---------- Alarmduft: Ameisen rufen im Kampf mit einem Duft um Hilfe ---------- */
const Duft = {
  DAUER: 12, PAUSE: 50, R: 300,
  bereit: G => !(G.duftPause > 0),
  los(G) {
    const l = G.heer(G.kampfModus || 'alle'), ort = l.length ? l : [...G.sel]; if (!ort.length) return; if (!this.bereit(G)) { Ton.spiel('nein'); return Anzeige.meldung(`The alarm scent needs ${Math.ceil(G.duftPause)} more seconds.`); }
    let q = null, qd = 1e9; const mx = ort.reduce((s, a) => s + a.x, 0) / ort.length, my = ort.reduce((s, a) => s + a.y, 0) / ort.length; for (const f of Sicht.gegner(G)) { if (f.st === 'weg' || f.h > 60 || (JAGD[f.art] && !JAGD[f.art].aggr) || (f.art === 'sammler' && !f.wut)) continue; const d = Math.hypot(f.x - mx, f.y - my); if (d < qd) { qd = d; q = f; } }
    if (!q || qd > 700) { Ton.spiel('nein'); return Anzeige.meldung('There is no enemy here. Save the alarm scent.'); }
    G.duft = { x: (mx + q.x) / 2, y: (my + q.y) / 2, t: this.DAUER }; G.duftPause = this.PAUSE; let n = 0; for (const a of G.ameisen) if (!a.tot && !a.last && a.st !== 'nest' && a.st !== 'trag' && a.st !== 'kampf' && Math.hypot(a.x - G.duft.x, a.y - G.duft.y) < this.R * 1.5) { a.st = 'kampf'; a.foe = q; a.befehl = true; n++; }
    Ton.spiel('alarm'); Anzeige.meldung(`Alarm scent! ${n ? `${n} ${n === 1 ? 'ant rushes' : 'ants rush'} to help. ` : ''}Everyone fights harder for ${this.DAUER} seconds.`, false, 5); G.leiste();
  },
  stark: (G, a) => G.duft && Math.hypot(a.x - G.duft.x, a.y - G.duft.y) < Duft.R ? 1.35 : 1,
  takt(G, dt) { if (G.duftPause > 0) G.duftPause -= dt; if (G.duft && (G.duft.t -= dt) <= 0) G.duft = null; },
  male(G) { const q = G.duft; if (!q) return; const u = q.t / this.DAUER; g.lineWidth = 3; for (let i = 0; i < 3; i++) { const r = this.R * ((uhr * .5 + i / 3) % 1); g.strokeStyle = `rgba(255,150,40,${(Math.min(1, u * 3) * .6 * (1 - r / this.R)).toFixed(3)})`; g.beginPath(); for (let j = 0; j <= 40; j++) { const w = j / 40 * TAU, p = schirm(q.x + Math.cos(w) * r, q.y + Math.sin(w) * r, 4); j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); } }
};
ICON.duft = svg('<circle cx="12" cy="12" r="3.4" fill="#ff962a"/><path d="M6.500 17.5a8 8 0 0 1 0-11M17.5 6.500a8 8 0 0 1 0 11M3.500 20.500a12.500 12.500 0 0 1 0-17M20.500 3.500a12.500 12.500 0 0 1 0 17"/>');
KARTEN.alarmduft = {
  t: 'Alarm from a Gland', x: 'When an ant is attacked, it gives off a scent. Other ants smell it, get excited and rush to help. An alarm scent soon fades. So the excitement does not last forever.',
  regel: 'Press “Alarm” in a fight. Everyone nearby joins in and fights harder for a short time. After that the glands have to recover. If three fight one, she is surrounded: that is the fastest way.',
  mehr: 'Alarm scents are called pheromones. Depending on the species they come from glands in the head or the abdomen. In wood ants, formic acid is one of them.'
};
FREI.karten.push('alarmduft');
