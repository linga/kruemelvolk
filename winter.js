'use strict';
/* ================= Siegweg „Überwintern“ =================
   Im Freien Spiel mit allen Siegwegen vergeht das Jahr: alle JAHR Sekunden kommt für LANG Sekunden der Winter, HERBST Sekunden vorher die Warnung.
   Jede Ameise braucht dann Zucker aus dem Lager: im ersten Winter 1, nach einem guten Winter 2, nach zweien 3. Geht der Zucker nicht aus, zählt der Winter. Drei gute Winter gewinnen.
   G.winter = { gut: geschaffte Winter, da: { ganz, rest, ok } solange Winter ist } */
const Winter = {
  JAHR: 320, LANG: 48, HERBST: 70, NOETIG: 3, AB: 3,
  an: G => Siege.an(G) && !!G.winter,
  phase(G) { const J = this.JAHR, q = G.t % J; return G.t >= J && q < this.LANG ? ['Winter', this.LANG - q] : q >= J - this.HERBST ? ['Herbst', J - q] : q < 130 ? ['Frühling', 0] : ['Sommer', 0]; },
  je: G => stand.stufe === 'entdecker' ? 1 : Math.min(3, G.winter.gut + 1),
  spart: G => Wege.hat(G, 'topf') ? .7 : 1, /* Honigtöpfe reichen länger */
  bedarf(G) { return Math.ceil(G.ameisen.length * this.je(G) * this.spart(G) - 1e-6); },
  takt(G, dt) {
    if (!this.an(G)) return; const w = G.winter, [p, rest] = this.phase(G);
    if (p === 'Herbst' && G.erst.herbst !== w.nr) { G.erst.herbst = w.nr; this.herbst(G, rest); } if (p === 'Winter' && !w.da) this.beginn(G); if (p !== 'Winter' && w.da) this.schluss(G); if (!w.da) return;
    const d = w.da, n = d.ganz * dt / this.LANG; d.rest = Math.max(0, d.rest - n); if (d.ok && G.zucker < n) { d.ok = false; Ton.spiel('nein'); Anzeige.meldung('Der Wintervorrat ist leer! Dieser Winter zählt nicht. Niemand verhungert, aber alle werden langsam.', true, 7); } G.zucker = Math.max(0, G.zucker - n);
    for (const k of G.ki) if (k.lebt) { k.zucker = Math.max(Math.min(k.zucker, 8), k.zucker - Frei.volk(k) * dt / this.LANG); const r = G.t + rest + 12; k.angriff = Math.max(k.angriff, r); k.revT = Math.max(k.revT || 0, r); if (k.streifT) k.streifT = Math.max(k.streifT, r); }
  },
  herbst(G, rest) {
    const n = G.ameisen.length, je = this.je(G); Ton.spiel('alarm'); Anzeige.meldung(`Herbst! In ${Math.round(rest)} Sekunden kommt der Winter. Ihr seid ${n}, und jede Ameise braucht ${je} Zucker. Wie viel ist das zusammen?`, false, 10);
    if (G.winter.gut === this.NOETIG - 1 && stand.stufe !== 'entdecker') for (const k of G.ki) if (k.lebt) k.angriff = Math.min(k.angriff, G.t + 4 + Math.random() * 8); /* Vor dem letzten Winter wollen alle an eure Vorräte */
  },
  beginn(G) { const ganz = this.bedarf(G); G.winter.da = { ganz, rest: ganz, ok: true }; this.kalt(G, true); Ton.spiel('los'); Anzeige.meldung(`Es schneit! ${this.LANG} Sekunden lang wächst kein neues Futter. Euer Volk braucht ${ganz} Zucker aus dem Lager.`, false, 7); },
  schluss(G) {
    const w = G.winter, ok = w.da.ok; w.da = null; w.nr++; this.kalt(G, false); if (!ok) return Anzeige.meldung('Der Frühling ist da! Im nächsten Herbst braucht ihr mehr Zucker im Lager.', false, 6);
    if (w.gut === this.NOETIG - 1 && G.stufe < this.AB) return Anzeige.meldung('Gut überwintert! Der dritte Winter zählt aber erst ab der Kuppelzeit. Baut euer Nest aus.', true, 8);
    w.gut++; Ton.spiel('sieg'); if (w.gut >= this.NOETIG) G.siegArt = G.siegArt || 'winter'; else Anzeige.meldung(`Gut überwintert! Das waren ${w.gut} von ${this.NOETIG} Wintern. Nach dem dritten gewinnt ihr.`, false, 8);
  },
  kalt(G, an) { G.winterAlt = an; G.klima = an ? { v: .8, zucker: 0, laus: 0 } : null; },
  ziele(G) {
    if (!this.an(G)) return []; const w = G.winter, [p, rest] = this.phase(G), z = Math.floor(G.zucker), s = Math.ceil(rest); if (w.da) return [[w.da.ok ? `Winter, noch ${s} s: ${Math.ceil(w.da.rest)} Zucker nötig` : `Winter, noch ${s} s: Vorrat leer`, w.da.ok && z >= w.da.rest]];
    const b = this.bedarf(G); return p === 'Herbst' ? [[`Winter in ${s} s: ${Math.min(z, b)} von ${b} Zucker`, z >= b]] : w.gut ? [[`Gut überwintert: ${w.gut} von ${this.NOETIG}`, false]] : [];
  },
  packe: G => G.winter ? [G.winter.gut, G.winter.nr, ...(G.winter.da ? [G.winter.da.ganz, Math.round(G.winter.da.rest), +G.winter.da.ok] : [])] : undefined,
  lade(G, s) { G.winter = { gut: 0, nr: 0, da: null }; if (!Array.isArray(s)) return; G.winter.gut = clamp(Math.floor(+s[0]) || 0, 0, this.NOETIG - 1); G.winter.nr = +s[1] || 0; if (s.length > 4 && this.phase(G)[0] === 'Winter') { G.winter.da = { ganz: +s[2] || 0, rest: +s[3] || 0, ok: !!s[4] }; this.kalt(G, true); } }
};
{
  const alt = { b: M2.beginne, v: M2.versorge, t: Siege.takt, z: Siege.ziele, p: Siege.packe, l: Siege.lade, f: Siege.flugGrund, g: Gelaende.tempo, zl: FELD[8].zeilen, h: FELD[8].himmel };
  M2.beginne = function (...q) { this.winter = { gut: 0, nr: 0, da: null }; this.winterAlt = false; return alt.b.apply(this, q); };
  M2.versorge = function (dt, T) { if (this.winter && this.winter.da) this.hunger = 0; return alt.v.call(this, dt, T); };
  Siege.takt = function (G, dt) { alt.t.call(this, G, dt); Winter.takt(G, dt); };
  Siege.ziele = function (G) { return alt.z.call(this, G).concat(Winter.ziele(G)); };
  Siege.packe = function (G) { const s = alt.p.call(this, G); return s && { ...s, w: Winter.packe(G) }; };
  Siege.lade = function (G, s) { alt.l.call(this, G, s); Winter.lade(G, s && s.w); };
  Siege.flugGrund = function (G) { return G.winter && G.winter.da ? 'Im Winter fliegt niemand. Wartet auf den Frühling.' : alt.f.call(this, G); };
  /* Kälte macht auch die anderen Völker langsam */
  Gelaende.tempo = function (G, x, y, dx, dy, eigen = true) { return alt.g.call(this, G, x, y, dx, dy, eigen) * (!eigen && G.winter && G.winter.da ? .8 : 1); };
  FELD[8].zeilen = function () { const l = alt.zl.call(this); return Winter.an(this) ? l.concat([[`Jahreszeit: ${Winter.phase(this)[0]}`, true]]) : l; };
  FELD[8].himmel = function () { alt.h.call(this); if (!this.winter || !this.winter.da) return; Stadt.schneeBild(); /* Frost am Bildrand */ const R = Math.hypot(vw, vh) / 2, q = g.createRadialGradient(vw / 2, vh / 2, R * .45, vw / 2, vh / 2, R); q.addColorStop(0, 'rgba(236,246,255,.14)'); q.addColorStop(1, 'rgba(236,246,255,.78)'); g.fillStyle = q; g.fillRect(0, 0, vw, vh); };
  Siege.ende.winter = ['Drei Winter geschafft!', 'Euer Lager war immer voll genug. So ein starkes Volk bleibt für immer auf dieser Wiese.'];
}
/* Quellen: SRF „Wo gehen Insekten im Winter hin“; Schweizerischer Nationalpark, Focus Ameisen (Jahreszyklus); NABU „Das Ameisenjahr“ */
KARTEN.winterruhe = {
  t: 'Ameisen im Winter', x: 'Waldameisen halten Winterruhe. Wenn es kalt wird, ziehen sie tief in ihr Nest. Dort ist es wärmer. Sie sitzen dicht gedrängt um ihre Königin und bewegen sich kaum. Im März kommen die ersten heraus und wärmen sich in der Sonne.',
  regel: 'Im Freien Spiel kommt etwa alle fünf Minuten ein Winter. Sammelt vorher genug Zucker. Erst braucht jede Ameise 1, dann 2, dann 3 Zucker. Nach drei guten Wintern gewinnt ihr.',
  mehr: 'Die aufgewärmten Ameisen laufen zurück ins Nest und bringen Wärme mit, wie kleine Wärmflaschen. Echte Waldameisen sind im Winter still. Im Spiel laufen sie weiter, nur langsamer.'
};
FREI.karten.push('winterruhe'); STADT.karten.push('winterruhe');
