'use strict';
/* ================= Jagd: harmlose Tiere, die herumkrabbeln, und Beute gleich mitnehmen =================
   hp = Leben, v = Tempo, brauch = so viele Ameisen helfen gut, futter = daraus wird diese Beute (siehe FUTTER in bild.js). */
const JAGD = {
  larve: { t: 'Käferlarve', hp: 15, v: 13, brauch: 4, futter: 'larve', x: 'Sie ist langsam und wehrt sich nicht. Vier Ameisen reichen.' },
  assel: { t: 'Kellerassel', hp: 26, v: 25, brauch: 5, futter: 'assel', x: 'Bei Gefahr stellt sie sich tot und macht sich flach. Dann schützt ihr Panzer.' },
  blattkaefer: { t: 'Blattkäfer', hp: 40, v: 34, brauch: 8, futter: 'kaefer', beisst: true, x: 'Er rennt weg und beißt, wenn man ihn ärgert. Schickt acht.' },
  grille: { t: 'Grille', hp: 26, v: 30, brauch: 7, futter: 'grille', x: 'Sie springt davon! Bleibt dran, dann wird sie müde.' },
  regenwurm: { t: 'Regenwurm', hp: 75, v: 9, brauch: 12, futter: 'regenwurm', ab: 18, x: 'Groß und stark, aber langsam. Er windet sich. Schickt zwölf.' },
  schnecke: { t: 'Schnecke', hp: 130, v: 7, brauch: 16, futter: 'schnecke', ab: 26, x: 'Sie zieht sich ins Haus zurück. Mit sechzehn Ameisen und Geduld gibt es ein Festmahl.' },
  ohrwurm: { t: 'Ohrwurm', hp: 44, v: 40, brauch: 9, futter: 'ohrwurm', beisst: true, x: 'Mit seinen Zangen wehrt er sich. Schickt neun.' },
  hundertfuesser: { t: 'Hundertfüßer', hp: 85, v: 62, brauch: 14, futter: 'hundertfuesser', beisst: true, aggr: true, jagt: true, ab: 32, selten: true, x: 'Achtung, ein Räuber! Er ist schnell und jagt alles Kleine. Schickt Kampfameisen.' },
  wolfsspinne: { t: 'Wolfsspinne', hp: 95, v: 50, brauch: 16, futter: 'spinne', beisst: true, aggr: true, jagt: true, ab: 45, selten: true, x: 'Sie baut kein Netz, sondern streift umher und jagt. Schickt Kampfameisen und Säureschützinnen.' }
};
for (const k in JAGD) GEGNERTEXT[k] = [JAGD[k].t, JAGD[k].x];
/* Räuber fressen auch andere Tiere: Springspinne, Wolfsspinne und Hundertfüßer greifen das nächste kleinere Tier oder den nächsten fremden Trupp an */
M2.spinnenJagd = function (f, dt, weit = 230) {
  let b = f.beuteTier; if (!b || b.hp <= 0 || !this.gegner.includes(b) || Math.hypot(b.x - f.x, b.y - f.y) > weit * 1.5) { b = null; let bd = weit; for (const q of this.gegner) { if (q === f || q.hp <= 0 || q.st === 'weg' || q.h > 25 || ['spinne', 'feindnest', 'baer', 'specht'].includes(q.art) || (JAGD[q.art] && (JAGD[q.art].jagt || q.max > f.max * 1.6))) continue; const d = Math.hypot(q.x - f.x, q.y - f.y); if (d < bd) { bd = d; b = q; } } f.beuteTier = b; } if (!b) return false;
  const d = Math.hypot(b.x - f.x, b.y - f.y); f.bissT = (f.bissT || 0) - dt; if (d < 48) { if (f.bissT <= 0) { f.bissT = .9; b.hp -= 13; b.wut = true; Szenen.biss(f, b); this.texte.push({ x: b.x, y: b.y - 26, t: .7, s: '✕', f: '#b3261e' }); if (b.hp <= 0) { b.flucht = true; /* aufgefressen */ Szenen.tier(this, f, b); f.beuteTier = null; f.hp = Math.min(f.max, f.hp + 8); f.satt = 14; } } f.jagdZiel = [b.x, b.y, 0]; } else f.jagdZiel = [b.x, b.y, 98]; if (f.satt > 0) { f.satt -= dt; return false; } return true;
};
const jagdZug = art => function (f, dt, kampf) {
  const q = JAGD[art]; f.alter = (f.alter || 0) + dt; if (f.satt > 0) f.satt -= dt;
  /* Es wird hell: Nachtjäger laufen davon, bis über den Rand der Karte */
  if (f.nachtjaeger && (f.geht || (!kampf && f.alter > 25 && !Stadt.datum(this.t).nacht))) { f.geht = 1; return this.raus(f, 190); }
  /* Ein Tierleben: klein schlüpfen, wachsen, alt werden und sterben. Je größer, desto zäher und desto mehr Futter. */
  if (!q.jagt) {
    if (f.leben === undefined) { f.leben = 300 + Math.random() * 240; f.basis = f.max / (f.gr || 1); } const g2 = .5 + .75 * Math.min(1, f.alter / 170); if (!f.gr || Math.abs(g2 - f.gr) > .02) { const m = f.basis * g2; f.hp = Math.max(1, f.hp + m - f.max); f.max = m; f.gr = g2; }
    if (f.alter > f.leben && !kampf && !(f.n0 > 0)) { f.hp = -1; f.flucht = true; const art = q.futter; if (this.orte.filter(o => o.rest !== undefined && o.art !== 'tote').length < 14) { const p = this.schiebeRaus([clamp(f.x, 60, this.W - 60), clamp(f.y, 60, this.H - 60)], 40); this.orte.push({ art, x: p[0], y: p[1], n: 1, d: this.beuteD(art, f.gr), gr: f.gr, rest: 260 }); } return [f.x, f.y, 0]; }
  }
  if (q.jagt) { /* Räuber: Ameisen in der Nähe, sonst andere Tiere, sonst umherstreifen */ let z = null, zd = 200; for (const a of this.ameisen) { const d = Math.hypot(a.x - f.x, a.y - f.y); if (d < zd && a.st !== 'trag') { zd = d; z = a; } } const heim = this.basen().some(b => Math.hypot(b.x - f.x, b.y - f.y) < 330); if (z && !(heim && !kampf)) return [z.x, z.y, zd < 26 ? 0 : 92]; if (!heim && !(f.satt > 0) && this.spinnenJagd(f, dt, 300)) return f.jagdZiel; if (heim && !kampf) { const b = this.basen().sort((a, c) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(c.x - f.x, c.y - f.y))[0], w = Math.atan2(f.y - b.y, f.x - b.x); f.zx = clamp(b.x + Math.cos(w) * 520, 60, this.W - 60); f.zy = clamp(b.y + Math.sin(w) * 520, 60, this.H - 60); f.zt = 5; } }
  if (art === 'grille') { if (f.sprung > 0) { f.sprung -= dt; f.h = Math.max(0, Math.sin(Math.min(1, 1 - f.sprung / .5) * Math.PI) * 62); if (f.sprung <= 0) f.h = 0; return [f.zx, f.zy, 330]; } f.ruhe = (f.ruhe === undefined ? 1.2 : f.ruhe) - dt; if (kampf && f.ruhe <= 0) { f.spruenge = (f.spruenge || 0) + 1; f.ruhe = 2.6 + f.spruenge * 1.3; f.sprung = .5; const w = Math.random() * TAU; f.zx = clamp(f.x + Math.cos(w) * 190, 60, this.W - 60); f.zy = clamp(f.y + Math.sin(w) * 190, 60, this.H - 60); return [f.zx, f.zy, 330]; } if (kampf) return [f.x, f.y, 0]; }
  if (art === 'schnecke') { if (kampf) f.drin = 2; else f.drin = Math.max(0, (f.drin || 0) - dt); if (f.drin > 0) return [f.x, f.y, 0]; } if (art === 'regenwurm' && kampf) return [f.x + Math.cos(uhr * 5) * 20, f.y + Math.sin(uhr * 4) * 20, 12]; if (kampf && !f.duck && art === 'assel' && !f.warDuck) { f.duck = 3.2; f.warDuck = true; f.duckHp = f.hp; } if (f.duck > 0) { f.duck -= dt; f.hp = Math.max(f.hp, f.duckHp - (3.2 - f.duck) * 1.2); return [f.x, f.y, 0]; }
  if (kampf) { if (art === 'larve') return [f.x + Math.sin(uhr * 9) * 12, f.y, 6]; let x = 0, y = 0, n = 0; for (const a of this.ameisen) if (a.foe === f) { x += a.x; y += a.y; n++; } if (n) { const w = Math.atan2(f.y - y / n, f.x - x / n); f.zx = clamp(f.x + Math.cos(w) * 160, 60, this.W - 60); f.zy = clamp(f.y + Math.sin(w) * 160, 60, this.H - 60); f.zt = 1.5; } return [f.zx, f.zy, q.v * .9]; }
  if ((f.zt -= dt) <= 0) { f.zt = 3 + Math.random() * 5; const w = Math.random() * TAU, r = Math.random() * 230; f.zx = clamp(f.hx + Math.cos(w) * r, 60, this.W - 60); f.zy = clamp(f.hy + Math.sin(w) * r, 60, this.H - 60); f.ruht = Math.random() < .3; } return [f.zx, f.zy, f.ruht || Math.hypot(f.zx - f.x, f.zy - f.y) < 12 ? 0 : q.v];
};
for (const k in JAGD) GEGNER[k] = jagdZug(k);
Object.assign(M2, {
  /* Beute in passender Größe: gr 0,5 = Jungtier, 1,25 = ausgewachsen */
  beuteD(art, gr = 1) { const d = FUTTER[art]; return { ...d, wert: Math.max(2, Math.round(d.wert * gr * gr)), need: Math.max(2, Math.round(d.need * gr)) }; },
  /* Neue Tiere kommen nach und nach, rund um die Nester, aber nicht direkt davor */
  jagdTakt(dt) {
    if (this.nr < 8 || (this.jagdT = (this.jagdT === undefined ? 4 : this.jagdT) - dt) > 0) return; this.jagdT = 11; if (this.winterAlt) return; const da = this.gegner.filter(f => JAGD[f.art]).length; if (da >= Math.min(12, 5 + Math.floor(this.ameisen.length / 50))) return;
    const B = this.basen(), weit = Math.min(1300, 620 + this.ameisen.length * 4); for (let v = 0; v < 30; v++) { const b = B[Math.floor(Math.random() * B.length)], w = Math.random() * TAU, r = 330 + Math.random() * (weit - 330), x = b.x + Math.cos(w) * r, y = b.y + Math.sin(w) * r; if (x < 90 || y < 90 || x > this.W - 90 || y > this.H - 90 || this.hind.some(h => Math.hypot(h.x - x, h.y - y) < h.r + 50) || this.posten.some(p => Math.hypot(p.x - x, p.y - y) < 130) || B.some(q => Math.hypot(q.x - x, q.y - y) < 300) || this.gegner.some(f => Math.hypot(f.x - x, f.y - y) < (f.art === 'spinne' || f.art === 'feindnest' ? 380 : 170))) continue;
      const n = this.ameisen.length, L = Object.keys(JAGD).filter(k => n >= (JAGD[k].ab || 0) && !(JAGD[k].selten && (this.gegner.some(f => JAGD[f.art] && JAGD[f.art].selten) || Math.random() < .55 || (this.nr === 9 && !Stadt.opt().an.spinne) || B.some(q => Math.hypot(q.x - x, q.y - y) < 620)))), haeufig = this.gegner.filter(f => JAGD[f.art]).map(f => f.art), B2 = Boden.tiere(this, x, y, L, Stadt.datum(this.t).nacht), M = B2.filter(k => !haeufig.includes(k)), art = (M.length ? M : B2)[Math.floor(Math.random() * (M.length || B2.length))], f = this.neuerGegner(art, x, y); f.hp = f.max = JAGD[art].hp * S().gegnerHp; f.st = 'frei'; f.zt = 0; f.alter = this.t < 60 ? 5 + Math.random() * 200 : 0; f.reich = 34; this.gegner.push(f); return; }
  },
  /* Beute erlegt: Wer gekämpft hat, trägt sie heim. Zuerst Arbeiterinnen, dann freie Helferinnen in der Nähe, zur Not Kämpferinnen. */
  beuteHolen(f, o) {
    if (this.lehre >= 0) return 0; const need = o.d.need, gut = a => !a.tot && a.st !== 'trag' && !a.neu && a.l > 20, team = this.ameisen.filter(a => gut(a) && (a.foe === f || (a.tr && !a.tr.tot && a.tr.foe === f))); let l = team.filter(a => a.k === 'arb'); const drin = new Set(l);
    if (l.length < need) for (const a of this.ameisen.filter(a => a.k === 'arb' && !drin.has(a) && gut(a) && a.st === 'nest' && Math.hypot(a.x - o.x, a.y - o.y) < 1100).sort((a, b) => Math.hypot(a.x - o.x, a.y - o.y) - Math.hypot(b.x - o.x, b.y - o.y)).slice(0, need - l.length)) { l.push(a); drin.add(a); }
    if (l.length < need && !this.kampfModus) l = l.concat(team.filter(a => a.k !== 'arb' && !a.patr).slice(0, need - l.length)); if (l.length < need) return 0;
    const plan = l.map(a => a.tr).find(t => t && t.foe === f && t.plan.length), alt = this.leise; this.leise = true; const tr = this.los(l, { ort: o }); this.leise = alt; if (tr) { tr.beute = true; if (plan) tr.plan = [...plan.plan]; } return l.length;
  },
  /* Ameisenstadt: Freie Arbeiterinnen gehen von allein auf Jagd, wenn Eiweiß gebraucht wird */
  jage(frei, weit) {
    if (this.eiweiss > this.lager() * .7 || this.spuren.some(t => !t.tot && t.foe && JAGD[t.foe.art])) return 0; let b = null, bd = weit; for (const f of this.gegner) if (JAGD[f.art] && !JAGD[f.art].aggr && frei.length >= JAGD[f.art].brauch) { const d = Math.min(...this.basen().map(q => Math.hypot(q.x - f.x, q.y - f.y))); if (d < bd && !this.gegner.some(q => q.art === 'spinne' && Math.hypot(q.x - f.x, q.y - f.y) < 300)) { bd = d; b = f; } } if (!b) return 0;
    frei.sort((u, v) => Math.hypot(u.x - b.x, u.y - b.y) - Math.hypot(v.x - b.x, v.y - b.y)); const n = JAGD[b.art].brauch; this.leise = true; this.los(frei.splice(0, n), { foe: b }); this.leise = false; return n;
  }
});
KARTEN.raeuber = { t: 'Räuber im Gras', x: 'Hundertfüßer jagen nachts. Mit Giftklauen am Kopf packen sie Asseln, Würmer und Insekten. Trotz ihres Namens haben sie fast nie genau hundert Beine. Wolfsspinnen bauen kein Fangnetz. Sie laufen ihrer Beute hinterher.', regel: 'Räuber fressen auch andere Tiere. Greife sie mit Kampfameisen und Säureschützinnen an. Die Beute lohnt sich.', mehr: 'Hundertfüßer haben immer eine ungerade Zahl von Beinpaaren, je nach Art 15 bis über 170. Die Weibchen der Wolfsspinnen tragen ihre Eier in einem Kokon mit sich herum.' };
KARTEN.jagd = { t: 'Auf der Jagd', x: 'Ameisen fressen nicht nur tote Insekten. Viele jagen auch Larven und andere kleine Tiere. Gemeinsam überwältigen sie Beute, die viel größer ist als sie. Dann schleppen sie alles nach Hause, denn ihre Larven brauchen Eiweiß.', regel: 'Tippe auf ein krabbelndes Tier und schicke Ameisen los. Ist es besiegt, tragen sie die Beute gleich heim.', mehr: 'Die Kellerassel ist kein Insekt, sondern ein Krebs, der an Land lebt. Sie atmet mit den Hinterbeinen und braucht deshalb feuchte Luft.' };
FREI.karten.push('jagd', 'raeuber'); STADT.karten.push('jagd', 'raeuber');
