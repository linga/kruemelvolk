'use strict';
/* ================= Jagd: harmlose Tiere, die herumkrabbeln, und Beute gleich mitnehmen =================
   hp = Leben, v = Tempo, brauch = so viele Ameisen helfen gut, futter = daraus wird diese Beute (siehe FUTTER in bild.js). */
const JAGD = {
  larve: { t: 'Käferlarve', hp: 15, v: 13, brauch: 4, futter: 'larve', x: 'Sie ist langsam und wehrt sich nicht. Vier Ameisen reichen.' },
  assel: { t: 'Kellerassel', hp: 26, v: 25, brauch: 5, futter: 'assel', x: 'Bei Gefahr stellt sie sich tot und macht sich flach. Dann schützt ihr Panzer.' },
  blattkaefer: { t: 'Blattkäfer', hp: 40, v: 34, brauch: 8, futter: 'kaefer', beisst: true, x: 'Er rennt weg und beißt, wenn man ihn ärgert. Schickt acht.' }
};
for (const k in JAGD) GEGNERTEXT[k] = [JAGD[k].t, JAGD[k].x];
const jagdZug = art => function (f, dt, kampf) {
  const q = JAGD[art]; f.alter = (f.alter || 0) + dt; if (kampf && !f.duck && art === 'assel' && !f.warDuck) { f.duck = 3.2; f.warDuck = true; f.duckHp = f.hp; } if (f.duck > 0) { f.duck -= dt; f.hp = Math.max(f.hp, f.duckHp - (3.2 - f.duck) * 1.2); return [f.x, f.y, 0]; }
  if (kampf) { if (art === 'larve') return [f.x + Math.sin(uhr * 9) * 12, f.y, 6]; let x = 0, y = 0, n = 0; for (const a of this.ameisen) if (a.foe === f) { x += a.x; y += a.y; n++; } if (n) { const w = Math.atan2(f.y - y / n, f.x - x / n); f.zx = clamp(f.x + Math.cos(w) * 160, 60, this.W - 60); f.zy = clamp(f.y + Math.sin(w) * 160, 60, this.H - 60); f.zt = 1.5; } return [f.zx, f.zy, q.v * .9]; }
  if ((f.zt -= dt) <= 0) { f.zt = 3 + Math.random() * 5; const w = Math.random() * TAU, r = Math.random() * 230; f.zx = clamp(f.hx + Math.cos(w) * r, 60, this.W - 60); f.zy = clamp(f.hy + Math.sin(w) * r, 60, this.H - 60); f.ruht = Math.random() < .3; } return [f.zx, f.zy, f.ruht || Math.hypot(f.zx - f.x, f.zy - f.y) < 12 ? 0 : q.v];
};
for (const k in JAGD) GEGNER[k] = jagdZug(k);
Object.assign(M2, {
  /* Neue Tiere kommen nach und nach, rund um die Nester, aber nicht direkt davor */
  jagdTakt(dt) {
    if (this.nr < 8 || (this.jagdT = (this.jagdT === undefined ? 4 : this.jagdT) - dt) > 0) return; this.jagdT = 11; if (this.winterAlt) return; const da = this.gegner.filter(f => JAGD[f.art]).length; if (da >= Math.min(9, 3 + Math.floor(this.ameisen.length / 60))) return;
    const B = this.basen(), weit = Math.min(1300, 620 + this.ameisen.length * 4); for (let v = 0; v < 30; v++) { const b = B[Math.floor(Math.random() * B.length)], w = Math.random() * TAU, r = 330 + Math.random() * (weit - 330), x = b.x + Math.cos(w) * r, y = b.y + Math.sin(w) * r; if (x < 90 || y < 90 || x > this.W - 90 || y > this.H - 90 || this.hind.some(h => Math.hypot(h.x - x, h.y - y) < h.r + 50) || this.posten.some(p => Math.hypot(p.x - x, p.y - y) < 130) || B.some(q => Math.hypot(q.x - x, q.y - y) < 300) || this.gegner.some(f => Math.hypot(f.x - x, f.y - y) < (f.art === 'spinne' || f.art === 'feindnest' ? 380 : 170))) continue;
      const z = Math.random(), art = z < .42 ? 'larve' : z < .76 ? 'assel' : 'blattkaefer', f = this.neuerGegner(art, x, y); f.hp = f.max = JAGD[art].hp * S().gegnerHp; f.st = 'frei'; f.zt = 0; f.alter = 0; f.reich = 34; this.gegner.push(f); return; }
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
    if (this.eiweiss > this.lager() * .7 || this.spuren.some(t => !t.tot && t.foe && JAGD[t.foe.art])) return 0; let b = null, bd = weit; for (const f of this.gegner) if (JAGD[f.art] && frei.length >= JAGD[f.art].brauch) { const d = Math.min(...this.basen().map(q => Math.hypot(q.x - f.x, q.y - f.y))); if (d < bd && !this.gegner.some(q => q.art === 'spinne' && Math.hypot(q.x - f.x, q.y - f.y) < 300)) { bd = d; b = f; } } if (!b) return 0;
    frei.sort((u, v) => Math.hypot(u.x - b.x, u.y - b.y) - Math.hypot(v.x - b.x, v.y - b.y)); const n = JAGD[b.art].brauch; this.leise = true; this.los(frei.splice(0, n), { foe: b }); this.leise = false; return n;
  }
});
KARTEN.jagd = { t: 'Auf der Jagd', x: 'Ameisen fressen nicht nur tote Insekten. Viele jagen auch Larven und andere kleine Tiere. Gemeinsam überwältigen sie Beute, die viel größer ist als sie. Dann schleppen sie alles nach Hause, denn ihre Larven brauchen Eiweiß.', regel: 'Tippe auf ein krabbelndes Tier und schicke Ameisen los. Ist es besiegt, tragen sie die Beute gleich heim.', mehr: 'Die Kellerassel ist kein Insekt, sondern ein Krebs, der an Land lebt. Sie atmet mit den Hinterbeinen und braucht deshalb feuchte Luft.' };
FREI.karten.push('jagd'); STADT.karten.push('jagd');
