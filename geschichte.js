'use strict';
/* ================= Geschichte: Figuren, Gespräche und die neuen Missionen 10 bis 14 =================
   Neue Missionen laufen auf dem Kern des Freien Spiels (Zeitalter, Düfte, Heer, unerforschte Wiese). Jede beschreibt nur ihre Karte, ihren Start,
   ihre Ziele und ein Drehbuch: { wenn(G), tun(G) } – jede Szene passiert genau einmal. „G“ ist immer M2. */
const FIGUR = {
  amara: { t: 'Königin Amara', bild: 'ratgeberin', hoch: 1.25 }, pip: { t: 'Pip, die Kundschafterin', bild: 'pip', hoch: 1.5 },
  grimma: { t: 'Grimma, die alte Kämpferin', bild: 'grimma', hoch: .85 }, rufa: { t: 'Königin Rufa', bild: 'rufa', hoch: .95 }, silva: { t: 'Silva, die Weberameise', bild: 'silva', hoch: 1.35 }
};
const Rede = {
  offen: false, liste: [], i: 0, danach: null,
  /* zeilen = [['pip', 'Text'], …]. Das Spiel steht so lange still. */
  zeig(zeilen, danach = null) {
    if (window.OHNE_REDE || !zeilen.length) { if (danach) danach(); return; } if (this.offen) { const f = this.danach; this.danach = () => { if (f) f(); this.zeig(zeilen, danach); }; return; }
    this.liste = zeilen; this.i = 0; this.danach = danach; this.warPause = pause; this.offen = pause = fensterOffen = true; if (typeof Steuer !== 'undefined') { Steuer.rand = null; Steuer.v = [0, 0]; } this.seit = performance.now(); $('#rede').hidden = false; $('#spiel').classList.add('redet'); this.male();
  },
  male() {
    const [wer, t] = this.liste[this.i], f = FIGUR[wer], e = $('#rede'); e.dataset.wer = wer; const b = e.querySelector('img'), q = `bilder/${f.bild}.webp`; if (!b.src.endsWith(q)) b.src = q; e.querySelector('b').textContent = f.t; e.querySelector('p').textContent = t; e.querySelector('.punkte').innerHTML = this.liste.map((_, i) => `<i class="${i <= this.i ? 'an' : ''}"></i>`).join('');
    e.querySelector('.weiter').textContent = this.i < this.liste.length - 1 ? 'Weiter' : 'Los'; e.classList.remove('neu'); void e.offsetWidth; e.classList.add('neu'); Ton.spiel('tipp'); this.sprich(t, f);
  },
  sprich(t, f) { try { speechSynthesis.cancel(); if (!stand.stimme) return; const u = new SpeechSynthesisUtterance(t); u.lang = 'de-DE'; u.rate = .95; u.pitch = f.hoch; speechSynthesis.speak(u); } catch (e) { /* egal */ } },
  weiter() { if (!this.offen || performance.now() - this.seit < 250) return; if (++this.i < this.liste.length) return this.male(); this.zu(); },
  zu(still) { if (!this.offen) return; this.offen = false; try { speechSynthesis.cancel(); } catch (e) { /* egal */ } $('#rede').hidden = true; $('#spiel').classList.remove('redet'); fensterOffen = !$('#fenster').hidden; pause = this.warPause; const f = this.danach; this.danach = null; if (f && !still) f(); }
};
{
  const e = document.createElement('div'); e.id = 'rede'; e.hidden = true; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Gespräch'); e.innerHTML = '<div class="kasten"><div class="figur"><img alt=""></div><div class="worte"><b></b><p aria-live="polite"></p></div><div class="fuss"><button type="button" class="stimme" aria-label="Vorlesen"></button><span class="punkte"></span><button type="button" class="leise">Überspringen</button><button type="button" class="haupt weiter"></button></div></div>'; document.body.append(e);
  const st = e.querySelector('.stimme'), bild = () => { st.innerHTML = stand.stimme ? ICON.an : ICON.aus; st.setAttribute('aria-pressed', !!stand.stimme); st.title = stand.stimme ? 'Stimme an' : 'Stimme aus'; }; bild(); if (!('speechSynthesis' in window)) st.hidden = true;
  st.addEventListener('click', q => { q.stopPropagation(); stand.stimme = !stand.stimme; sichern(); bild(); const [w, t] = Rede.liste[Rede.i]; Rede.sprich(t, FIGUR[w]); }); e.querySelector('.leise').addEventListener('click', q => { q.stopPropagation(); Rede.zu(); }); e.addEventListener('click', () => { Ton.start(); Rede.weiter(); });
  addEventListener('keydown', q => { if (!Rede.offen) return; q.stopImmediatePropagation(); if (q.key === 'Escape') Rede.zu(); else if (q.key === 'Enter' || q.key === ' ' || q.key === 'ArrowRight') { q.preventDefault(); if (!q.repeat) Rede.weiter(); } }, true);
  const alt = menue; menue = function () { Rede.zu(true); alt(); }; const st0 = starte; starte = function (...a) { Rede.zu(true); return st0(...a); };
}

/* ---------- Neue Lesekarten ---------- */
Object.assign(KARTEN, {
  ameisenloewe: { t: 'Der Löwe im Sand', x: 'Der Ameisenlöwe ist die Larve der Ameisenjungfer. Er gräbt in trockenem Sand einen Trichter und versteckt sich ganz unten. Rutscht eine Ameise hinein, wirft er mit Sand nach ihr. Dann packt er sie mit seinen Zangen.', regel: 'Lege Stoppduft auf den Trichter, dann laufen deine Straßen außen herum. Angreifen lohnt sich nur, wenn der Löwe müde ist.', mehr: 'Aus dem Ameisenlöwen wird später ein zartes Insekt mit vier langen Flügeln. Es sieht einer Libelle ähnlich und fliegt in der Dämmerung.' },
  maulwurf: { t: 'Ein Beben unter der Wiese', x: 'Der Maulwurf gräbt lange Gänge unter der Wiese. Die Erde schiebt er nach oben, so entstehen die Hügel. Am liebsten frisst er Regenwürmer. Er sieht fast nichts, aber seine Nase spürt jede kleine Bewegung.', regel: 'Wackelt der Boden, tippe auf den Schatten. Dann laufen deine Ameisen weg. Danach kommt oft ein Regenwurm heraus.', mehr: 'Regenwürmer spüren das Zittern eines grabenden Maulwurfs und fliehen nach oben. Forscher haben das in Nordamerika genau beobachtet. In Deutschland ist der Maulwurf geschützt.' },
  frieden: { t: 'Streit und Frieden', x: 'Ameisenvölker streiten oft um ihre Grenzen. Manche Arten kämpfen dabei nur selten richtig. Honigtopfameisen stellen sich auf hohe Beine und zeigen, wie groß und wie viele sie sind. Das kleinere Volk zieht sich dann zurück.', regel: 'Am Ende von „Rufas Burg“ entscheidest du: vertreiben oder Frieden schließen? Beides ist erlaubt.', mehr: 'Bei manchen Ameisenarten arbeiten sogar viele Nester friedlich zusammen. Das nennt man eine Superkolonie.' }
});

/* ---------- Gespräche vor den ersten acht Missionen ---------- */
const VORREDE = {
  1: [['amara', 'Meine Töchter, ihr seid geschlüpft! Acht kleine Ameisen, das ist ein Anfang.'], ['amara', 'Draußen wartet die Welt. Bringt Futter heim, dann werden wir mehr.']],
  3: [['pip', 'Königin! Ich habe Kühe gefunden! Winzige grüne Kühe!'], ['amara', 'Das sind Blattläuse, Pip. Sie geben süßen Honigtau.'], ['grimma', 'Und wo es süß ist, sind die Marienkäfer nicht weit. Stellt Wachen auf.']],
  5: [['grimma', 'Rote Ameisen am Steinweg. Die kenne ich. Sie kommen nicht zum Spielen.'], ['pip', 'Vielleicht wollen sie nur Hallo sagen?'], ['grimma', 'Mit offenen Kiefern?']],
  6: [['amara', 'Heute ist ein großer Tag. Junge Königinnen bekommen Flügel und verlassen uns.'], ['pip', 'So wie du damals?'], ['amara', 'So wie ich damals. Bringt sie sicher zum Startplatz.']],
  7: [['amara', 'Die Nächte werden kalt. Wir brauchen Vorräte für den ganzen Winter.'], ['grimma', 'Und dieser Specht kreist schon den ganzen Tag über uns.'], ['pip', 'Noch ein letztes Abenteuer. Dann wird gekuschelt!']]
};

/* ---------- Baukasten für neue Missionen ---------- */
const GE = {
  /* Ein Trupp fremder Ameisen, der irgendwo auf der Karte losläuft. heer = [Arbeiterinnen, Kampfameisen, Schützinnen] */
  volk: (t, x, y, f = '#cf2f1f') => ({ ...VOELKER[0], t, wen: t, f, rasse: 'weg', x, y, volk: 0, heer: [0, 0], zucker: 50, eiweiss: 50, brut: [], uhr: 1e9, legT: 0, wellen: 0, angriff: 1e9, streifT: 1e9, revT: 1e9, zwT: 1e9, stufe: 1, gesehen: 1, lebt: true, absorb: 0, nest: { hp: 1, x, y } }),
  welle(G, k, [a, b, c], x = G.nest.x, y = G.nest.y) { const K1 = { entdecker: .6, normal: 1, meister: 1.45 }[stand.stufe], r = n => Math.round(n * K1); k.volk = r(a); k.heer = [r(b), r(c)]; const f = G.f.trupp.call(G, k, 'trupp', k.volk + k.heer[0] + k.heer[1], x, y); f.spieler = true; f.zielKi = null; f.schluss = true; Ton.spiel('alarm'); return f; },
  da: (G, x, y, r) => G.ameisen.find(a => !a.tot && Math.abs(a.x - x) < r && Math.hypot(a.x - x, a.y - y) < r),
  zeigauf(x, y) { cam.x = x; cam.y = y; M2.grenzen(); }
};
function mission(nr, def) {
  const B = FELD[8], F = FELD[nr] = { ...B, raub: false, nachschub: false, dunkel: !!def.dunkel, tipp: def.tipp,
    vorbereiten() { const k = { nester: [{ ...def.nest }], hind: def.hind.map(h => ({ ...h })), orte: [], spinnen: [], W: def.W, H: def.H, land: def.land }; this.freiOpt = { gegner: 0, groesse: 'mittel', karte: 40 + nr, land: def.land, weit: 1 }; this.volkArt = 'weg'; B.vorbereiten.call(this, F, k); F.frei = (def.frei || []).concat([[def.nest.x, def.nest.y, 105]]); },
    start(f) {
      this.sichT = 1e9; this.nachtAlt = undefined; this.ki = []; this.nestHp = 1100; this.futterT = 14; this.besiegt = 0; this.trichter = []; this.erdhaufen = []; this.def = def; this.skript = def.skript.map(q => ({ ...q })); this.skT = 0; this.jagdT = 1e9; Gelaende.baue(this, def.flach ? null : { nr: 40 + nr, bach: def.bach || null }); this.wetter = { art: 'sonne', t: 0 }; this.regenT = def.regen || 1e9; this.knoten();
      const a = def.start.call(this, (art, x, y, n) => { const o = f(art, x, y, n); if (art === 'laeuse') { o.laeuse = 7; o.geb = 15; } return o; }); Sicht.neu(this); return a;
    },
    ziele() { return def.ziele(this); }, zeilen() { return def.zeilen ? def.zeilen(this) : []; }, fertig() { return !Rede.offen && def.ziele(this).every(z => z[1]) && (!def.fertig || def.fertig(this)); }, zeit: () => def.stern2 ? 1e9 : def.zeit * S().zf, stern2: def.stern2 && function () { return def.stern2(this); },
    takt(dt) { B.takt.call(this, dt); if (def.takt) def.takt(this, dt); if ((this.skT -= dt) <= 0) { this.skT = .25; for (const q of this.skript) if (!q.war && q.wenn(this)) { q.war = true; q.tun(this); break; } } },
    verloren() { const v = def.verloren && !Rede.offen && def.verloren(this); if (v) return v; if (this.nestHp <= 0) return 'Fremde Ameisen haben euer Nest erobert. Tipp: Baut Säurehügel und lasst immer ein paar Kampfameisen daheim.'; return this.ameisen.length < 3 && !this.brutZahl() ? def.pech : ''; },
    hinweis() { return def.hinweis ? def.hinweis(this) : ''; }, sieg() { return def.sieg(this); }, verlassen() {} };
  delete F.ende; BAUBAR[nr] = def.bauen; MISSIONEN[nr] = { t: def.t, x: def.x, karten: def.karten, neu: def.karten[0] }; VORREDE[nr] = def.vorrede;
}
const STEIN = (x, y, r, art = 'stein') => ({ art, x, y, r });

/* ================= Ins Unbekannte: drei vermisste Kundschafterinnen im Dunkeln finden ================= */
mission(10, {
  t: 'Ins Unbekannte', x: 'Drei Kundschafterinnen sind nicht heimgekommen. Die Wiese ist dunkel und riesig. Suche sie, bevor die Spinnen sie finden.', karten: ['kundschafterin', 'wasser', 'sanitaeter', 'spinne'], land: 'wiese', dunkel: true, bach: [[1040, -70], [980, 330], [1050, 720], [1070, 1130], [1010, 1480], [1060, 1970]], W: 2700, H: 1900, nest: { x: 430, y: 1430 }, bauen: ['stube', 'vorrat', 'zweig'], zeit: 420,
  hind: [STEIN(900, 1230, 70), STEIN(1250, 900, 95, 'pfuetze'), STEIN(1780, 1420, 78), STEIN(760, 720, 64), STEIN(2080, 760, 72), STEIN(1500, 1650, 60), STEIN(2300, 1500, 90, 'pfuetze')], frei: [[1180, 1560, 60], [1420, 480, 60], [2330, 1080, 60]],
  tipp: 'Tippe auf die dunkle Wiese. Dann läuft eine Kundschafterin hin.', pech: 'Es ist niemand mehr übrig, der suchen kann. Tipp: Schicke gegen die Spinne mindestens zehn Ameisen auf einmal.',
  vorrede: [['amara', 'Drei unserer Kundschafterinnen fehlen. Pip, Lini und Tara. Seit gestern Abend.'], ['grimma', 'Die Wiese da draußen kennt niemand. Schickt nicht alle auf einmal los.'], ['amara', 'Ihr Duft liegt noch in der Luft. Auf der kleinen Karte seht ihr, wo wir sie vermuten.']],
  start(f) {
    f('beere', 640, 1300, 3); f('fliege', 520, 1640, 3); f('kirsche', 780, 1560, 50); f('fliege', 1000, 1420, 2); f('raupe', 1640, 1120, 1); f('beere', 1500, 700, 3); f('apfel', 2140, 1180, 60); f('kaefer', 1150, 640, 2); this.gegner.push(this.neuerGegner('spinne', 1520, 600)); this.gefunden = 0;
    this.vermisst = [{ x: 1180, y: 1560, n: 'Pip' }]; this.heimweg = []; return { volk: 14, zucker: 45, eiweiss: 16, stufe: 1 };
  },
  ziele: G => { const heim = G.heimweg.filter(a => a.tot || (a.heimDa = a.heimDa || Math.hypot(a.x - G.nest.x, a.y - G.nest.y) < 90)).length; return [[`Vermisste finden (${G.gefunden} von 3)`, G.gefunden >= 3], [`Alle drei heimbringen (${heim})`, G.gefunden >= 3 && heim >= 3], ...(G.jaeger ? [['Die Wolfsspinne abwehren', G.jaeger.hp <= 0 || !G.gegner.includes(G.jaeger)]] : [])]; },
  takt(G) { for (const v of G.vermisst) if (!v.da && GE.da(G, v.x, v.y, 170)) { v.da = true; G.gefunden++; G.neueAmeise(); const a = G.ameisen.at(-1); a.x = v.x; a.y = v.y; G.geheHeim(a); G.heimweg.push(a); Ton.spiel('sieg'); G.texte.push({ x: v.x, y: v.y - 30, t: 2, s: `${v.n} gefunden!`, f: '#2f9a2f' }); const w = { Pip: { x: 1420, y: 480, n: 'Lini' }, Lini: { x: 2330, y: 1080, n: 'Tara' } }[v.n]; if (w) G.vermisst.push(w); else { const f = G.jaeger = G.neuerGegner('wolfsspinne', clamp(v.x - 330, 80, G.W - 80), v.y + 260); f.hp = f.max = JAGD.wolfsspinne.hp * S().gegnerHp; f.st = 'frei'; f.alter = 113; f.folgt = a; f.schlau = function (q) { const z = q.folgt && !q.folgt.tot && q.folgt.st !== 'nest' ? q.folgt : this.nest; return [z.x, z.y, q.n0 ? 34 : 58]; }; G.gegner.push(f); } if (v.n === 'Lini') Gelaende.regen(G); Rede.zeig(GEFUNDEN[v.n]); break; } },
  skript: [{ wenn: G => G.t > 40 && !G.gefunden && !G.erst.kund, tun: () => Rede.zeig([['grimma', 'Vom Warten kommt niemand heim. Tippt auf eine dunkle Stelle, dann läuft eine von uns hin und sieht nach.']]) }],
  hinweis: G => G.vermisst.some(v => !v.da && Sicht.offen(G, v.x, v.y)) ? 'Da sitzt eine Vermisste! Tippe auf das lila Zeichen, dann holt sie jemand ab.' : G.gefunden < 3 ? 'Die Fragezeichen auf der kleinen Karte zeigen, wo ihr suchen könnt.' : '',
  sieg: G => ['Alle wieder da!', `Pip, Lini und Tara sind daheim. Und ihr kennt jetzt ein großes Stück der Wiese.`, [`Höchstens 3 Ameisen verloren (${G.verloren})`, G.verloren <= 3]]
});
const GEFUNDEN = {
  Pip: [['pip', 'Endlich! Ich habe mich NICHT verlaufen. Ich wusste nur nicht mehr, wo alles andere ist.'], ['pip', 'Ich bin Pip. Ich finde alles! Außer manchmal nach Hause. Lini wollte nach Nordosten, zu den Blumen.']],
  Lini: [['pip', 'Lini! Du lebst! Und warum flüsterst du?'], ['grimma', 'Weil hier eine Springspinne wohnt, du Krümel. Geht leise zurück.'], ['pip', 'Lini sagt, Tara ist noch weiter gelaufen. Nach Osten, dem Apfelduft nach.'], ['pip', 'Und jetzt fängt es auch noch an zu regnen. Wusstet ihr, dass die Rinne ein Bach ist?']],
  Tara: [['pip', 'Tara sitzt auf einem halben Apfel und will nicht weg. Ich verstehe sie gut.'], ['grimma', 'Still! Da schleicht etwas. Eine Wolfsspinne! Sie folgt Taras Duft bis zu uns nach Hause.'], ['grimma', 'Lauf, Tara! Alle anderen: ans Nest und Kiefer auf. Sechzehn von uns schaffen das.']]
};

/* ================= Der Sandtrichter: Ameisenlöwen am Weg zum süßen Obst ================= */
const LOEWE_R = 118;
function loewe(G, x, y) {
  const f = G.neuerGegner('loewe', x, y); f.hp = f.max = 70 * S().gegnerHp; f.alt = f.hp; f.reich = 46; f.wurf = 0; f.takt2 = 2 + Math.random() * 2; f.muede = 0; G.trichter.push(f.loch = { x, y }); G.gegner.push(f);
  f.schlau = function (q, dt) {
    q.cd = 9; /* er beißt nur im Trichter */ if (q.muede <= 0 && q.hp < q.alt) q.hp = Math.min(q.alt, q.hp + (q.alt - q.hp) * .8); q.alt = q.hp;
    if (q.hp <= 0) { q.hp = -1; q.flucht = true; this.trichter = this.trichter.filter(l => l !== q.loch); this.loewenWeg = (this.loewenWeg || 0) + 1; this.orte.push({ art: 'larve', x: q.x, y: q.y, n: 2, d: FUTTER.larve }); Ton.spiel('sieg'); Anzeige.meldung('Der Ameisenlöwe ist besiegt! Der Weg ist frei.', false, 6); return [q.x, q.y, 0]; }
    const drin = this.ameisen.filter(a => !a.tot && a.st !== 'nest' && Math.abs(a.x - q.x) < LOEWE_R && Math.hypot(a.x - q.x, a.y - q.y) < LOEWE_R); if (q.muede > 0) { if ((q.muede -= dt) <= 0) this.texte.push({ x: q.x, y: q.y - 40, t: 1.2, s: 'Wieder wach!', f: '#b3261e' }); return [q.x, q.y, 0]; }
    for (const a of drin) { const dx = q.x - a.x, dy = q.y - a.y, d = Math.hypot(dx, dy) || 1, k = (a.rutsch > 0 ? 150 : a.st === 'kampf' ? 0 : 62) * dt; if (a.rutsch > 0) a.rutsch -= dt; a.x += dx / d * Math.min(k, d); a.y += dy / d * Math.min(k, d); }
    if (drin.length && (q.takt2 -= dt) <= 0) {
      q.takt2 = 1.7 * S().gegnerTakt; q.wurf++; q.zeigt = .5; const nah = drin.sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y)), z = nah[0]; for (const a of nah.slice(0, 4)) { a.rutsch = .5; this.strahlen.push({ x: q.x, y: q.y, h: 8, zx: a.x, zy: a.y, t: .32, sand: 1 }); }
      if (Math.hypot(z.x - q.x, z.y - q.y) < 60) { Szenen.biss(q); if (z.k === 'arb') { z.tot = true; Szenen.faellt(this, z.x, z.y, z.a, 'ameise', { wie: 'sink', zx: q.x, zy: q.y }); this.verloren++; this.texte.push({ x: z.x, y: z.y, t: 1, s: '✕', f: '#b3261e' }); if (z.st === 'trag') for (const l of this.lasten) if (l.a.includes(z)) { l.a = l.a.filter(a => a !== z); if (!l.a.length) l.fertig = true; } } else z.l -= 45 * this.werte(z.k).haut; if (z.l <= 0 && !z.tot) Sani.stirbt(this, z); Ton.vor('biss', q.x, q.y); }
      if (q.wurf >= 4) { q.wurf = 0; q.muede = 8; q.alt = q.hp; this.texte.push({ x: q.x, y: q.y - 40, t: 1.6, s: 'Er ist müde: Jetzt!', f: '#2f9a2f' }); if (!this.erst.muede) { this.erst.muede = 1; Anzeige.meldung('Der Ameisenlöwe ist müde! Acht Sekunden lang könnt ihr ihn richtig treffen.', false, 6); } }
    }
    return [q.x, q.y, 0];
  }; return f;
}
GEGNERTEXT.loewe = ['Ameisenlöwe', 'Er sitzt tief im Sand und wirft euch hinunter. Nach vier Würfen ist er müde. Dann treffen eure Bisse richtig. Schickt mindestens zwölf Kämpferinnen.'];
mission(11, {
  t: 'Der Sandtrichter', x: 'Hinter dem Sand liegt das süßeste Obst der ganzen Wiese. Aber im Sand wohnt etwas mit großen Zangen.', karten: ['ameisenloewe', 'stoppduft', 'duft', 'laeuse'], land: 'misch', W: 2600, H: 1700, nest: { x: 430, y: 860 }, bauen: ['stube', 'vorrat', 'zweig', 'stall', 'soldat', 'heil'], zeit: 780,
  hind: [STEIN(1180, 560, 92), STEIN(1210, 1180, 88), STEIN(1660, 420, 70), STEIN(1700, 1330, 84), STEIN(820, 380, 60), STEIN(800, 1330, 95, 'pfuetze'), STEIN(2180, 480, 66)], frei: [[1200, 870, 130], [1620, 860, 130], [2120, 900, 110]],
  tipp: 'Schicke Ameisen zum Obst und beobachte, was am Sand passiert.', pech: 'Der Ameisenlöwe hat zu viele erwischt. Tipp: Lege unter „Bauen“ einen Stoppduft auf jeden Trichter.',
  vorrede: [['pip', 'Obst! Ein ganzer Berg Obst! Immer geradeaus, über den schönen weichen Sand.'], ['grimma', 'Weicher Sand? Pip, wie viele von uns sind dort schon gelaufen?'], ['pip', 'Viele! Es ist nur noch keine zurückgekommen.']],
  start(f) { f('apfel', 2130, 880, 260); f('laeuse', 2280, 1180, 5); f('fliege', 640, 680, 3); f('krumen', 610, 1080, 3); f('fliege', 980, 820, 2); f('raupe', 700, 520, 1); f('kaefer', 2000, 1400, 2); f('eis', 560, 1300, 40); this.obst = this.orte[0]; this.obst0 = 260; loewe(this, 1205, 870); loewe(this, 1640, 860); this.loewenWeg = 0; return { volk: 20, zucker: 60, eiweiss: 24, stufe: 2 }; },
  ziele: G => { const n = Math.round(G.obst0 - Math.max(0, G.obst.n)), z = { entdecker: 70, normal: 110, meister: 150 }[stand.stufe]; return [[`${z} Stücke Obst holen (${Math.min(n, z)})`, n >= z], [`Beide Ameisenlöwen besiegen (${G.loewenWeg} von 2)`, G.loewenWeg >= 2]]; },
  skript: [
    { wenn: G => G.verloren >= 1, tun: () => Rede.zeig([['grimma', 'Ein Ameisenlöwe! Er wirft mit Sand, bis wir hineinrutschen.'], ['grimma', 'Tippt auf „Bauen“ und dann auf „Stopp“. Legt den Stoppduft genau auf den Trichter. Dann macht unsere Straße einen Bogen.']]) },
    { wenn: G => G.obst0 - G.obst.n >= 25, tun: () => Rede.zeig([['pip', 'Es schmeckt nach Sommer! Aber die beiden Löwen sitzen immer noch da.'], ['grimma', 'Dann holen wir sie heraus. Baut eine Soldatenkammer. Wenn ein Löwe müde ist, schlagen wir zu.']]) },
    { wenn: G => G.loewenWeg === 1, tun: () => Rede.zeig([['pip', 'Einer weniger! Wusstet ihr, dass aus so einem Löwen mal ein Tier mit Flügeln wird?'], ['grimma', 'Aus diesem nicht mehr.']]) }],
  hinweis: G => G.trichter.length && !G.duefte.length ? 'Stoppduft auf den Trichter legen: „Bauen“, dann „Stopp“.' : '',
  sieg: G => ['Der Weg ist frei!', `Kein Sand rutscht mehr, und im Nest duftet es nach Obst.`, [`Höchstens 12 Ameisen verloren (${G.verloren})`, G.verloren <= 12]]
});

/* ================= Überfall im Morgengrauen: Rufas Kriegerinnen kommen in fünf Wellen ================= */
mission(12, {
  t: 'Überfall im Morgengrauen', x: 'Eine fremde Königin will eure Wiese. Ihre Kriegerinnen kommen von allen Seiten. Haltet durch, bis die Sonne hoch steht.', karten: ['alarmduft', 'kampfameisen', 'saeure', 'bauten'], land: 'wiese', W: 2700, H: 1900, nest: { x: 1350, y: 950 }, bauen: ['stube', 'vorrat', 'zweig', 'stall', 'soldat', 'turm', 'heil'], stern2: G => [`Höchstens 20 Ameisen verloren (${G.verloren})`, G.verloren <= 20],
  hind: [STEIN(980, 700, 74), STEIN(1740, 690, 82), STEIN(950, 1250, 66), STEIN(1800, 1230, 90, 'pfuetze'), STEIN(1350, 520, 60), STEIN(560, 950, 70), STEIN(2150, 980, 72)],
  tipp: 'Baut eine Soldatenkammer und Säurehügel. Bald kommen sie!', pech: 'Euer Volk ist zu klein geworden. Tipp: Zieht gleich am Anfang Kampfameisen auf.',
  vorrede: [['rufa', 'Ihr da, im kleinen Krümelhaufen! Ich bin Königin Rufa. Ab heute gehört diese Wiese mir.'], ['amara', 'Wir wohnen hier. Die Wiese ist groß genug für zwei Völker.'], ['rufa', 'Für zwei? Ich mag keine halben Sachen. Bis die Sonne hoch steht, seid ihr weg.'], ['grimma', 'Sie kommt in Wellen, das machen die Roten immer so. Baut Säurehügel, zieht Kampfameisen auf. Und nehmt den Alarmduft, wenn es eng wird.']],
  start(f) { f('eis', 1560, 1130, 70); f('beere', 1120, 860, 4); f('fliege', 1180, 1130, 4); f('fliege', 1580, 820, 4); f('laeuse', 1080, 1080, 6); f('kaefer', 1350, 1290, 2); f('raupe', 1000, 960, 1); f('apfel', 1700, 1000, 80); const q = this.wellenVolk = ['Rufas Kriegerinnen', 'Rufas Kriegerinnen', 'Rufas Leibwache'].map((t, i) => GE.volk(t, [40, 2660, 1350][i], [420, 1500, 1860][i])); q[3] = GE.volk('Rufas Kriegerinnen', 2660, 300); this.welleN = 0; return { volk: 22, zucker: 110, eiweiss: 60, stufe: 2 }; },
  WELLEN: [[85, 0, [6, 1, 0]], [165, 1, [8, 4, 2]], [245, 3, [8, 6, 4]], [330, 0, [10, 8, 4]], [332, 1, [8, 5, 3]], [430, 2, [8, 16, 9]]],
  takt(G) { const W = G.def.WELLEN, w = W[G.welleN]; if (w && G.t >= w[0]) { G.welleN++; const k = G.wellenVolk[w[1]]; GE.welle(G, k, w[2]); Anzeige.meldung(G.welleN === 6 ? 'Rufas Leibwache kommt von Süden! Alle zum Nest!' : `Welle ${Math.min(G.welleN, 4)}: Sie kommen von ${['Nordwesten', 'Südosten', 'Süden', 'Nordosten'][w[1]]}!`, true, 6); } },
  ziele: G => [[`Wellen abwehren (${G.welleN >= 6 ? 5 : Math.min(G.welleN, 4)} von 5)`, G.welleN >= 6 && !G.gegner.some(f => f.ki)]],
  zeilen: G => { const w = G.def.WELLEN[G.welleN]; return [[w ? `Nächste Welle in ${Math.max(0, Math.ceil(w[0] - G.t))} s` : 'Das ist die letzte Welle!', false], [`Dein Nest: ${Math.ceil(G.nestHp / 11)} %`, G.nestHp >= 770]]; },
  skript: [
    { wenn: G => G.welleN >= 1 && G.t > 125 && !G.gegner.some(f => f.ki), tun: () => Rede.zeig([['rufa', 'Das war nur mein Frühstück. Gleich kommt das Mittagessen.'], ['pip', 'Sie isst sehr oft, oder?']]) },
    { wenn: G => G.welleN >= 3 && G.t > 295, tun: () => Rede.zeig([['grimma', 'Jetzt kommen sie von zwei Seiten. Teilt eure Kämpferinnen auf, oder holt alle eng ans Nest.']]) },
    { wenn: G => G.welleN >= 5 && G.t > 400, tun: () => Rede.zeig([['rufa', 'Genug gespielt. Leibwache, nach vorn!'], ['amara', 'Bleibt zusammen, Kinder. Die Sonne steht schon fast oben.']]) }],
  sieg: G => ['Die Sonne steht hoch!', 'Rufas Kriegerinnen ziehen ab. „Wir sehen uns wieder“, ruft sie. Und ihr wisst: Das meint sie ernst.', [`Nest über 70 % (${Math.ceil(G.nestHp / 11)} %)`, G.nestHp >= 770]]
});

/* ================= Das Beben: Ein Maulwurf gräbt unter der Wiese ================= */
GEGNERTEXT.maulwurf = ['Maulwurf', 'Er ist riesig, sieht aber fast nichts. Schickt alle Kämpferinnen und beißt ihn in die Nase. Tippt auf die Schatten, wenn der Boden wackelt.'];
mission(13, {
  t: 'Das Beben', x: 'Der Boden wackelt, und überall wachsen Hügel aus Erde. Etwas Großes gräbt unter euren Straßen.', karten: ['maulwurf', 'kasten', 'pflege', 'tragen'], land: 'wiese', W: 2500, H: 1800, nest: { x: 1250, y: 900 }, bauen: ['stube', 'vorrat', 'zweig', 'stall', 'soldat', 'turm', 'heil'], zeit: 480,
  hind: [STEIN(850, 620, 70), STEIN(1720, 1200, 78), STEIN(1690, 560, 66), STEIN(760, 1240, 86, 'pfuetze'), STEIN(1250, 420, 58)],
  tipp: 'Wackelt der Boden, tippe schnell auf den Schatten!', pech: 'Das Beben hat zu viele erwischt. Tipp: Tippe auf den Schatten, sobald er erscheint.',
  vorrede: [['pip', 'Habt ihr das gespürt? Der Boden hat gerade Schluckauf!'], ['grimma', 'Das ist ein Maulwurf. Er sucht Regenwürmer. Wir sind ihm ganz egal, und genau das ist gefährlich.'], ['amara', 'Regenwürmer? Einer davon macht das halbe Volk satt. Vielleicht hat das Beben auch sein Gutes.']],
  start(f) { f('kirsche', 1020, 780, 60); f('beere', 1480, 760, 4); f('fliege', 1060, 1090, 4); f('fliege', 1500, 1060, 3); f('laeuse', 960, 940, 6); f('apfel', 1900, 900, 80); f('kaefer', 1300, 1250, 2); this.wuermer = 0; this.bebT = 26; this.stossWar = null; return { volk: 28, zucker: 90, eiweiss: 40, stufe: 2 }; },
  takt(G, dt) {
    for (const l of G.lasten) if (l.art === 'regenwurm' && l.los && l.s < 40 && !l.gez) { l.gez = true; G.wuermer++; }
    if (G.stossWar && !G.stoss) { const s = G.stossWar; G.stossWar = null; G.erdhaufen.push({ x: s.x, y: s.y, t: 0 }); if (G.erdhaufen.length > 9) G.erdhaufen.shift(); if (!G.maul && G.wuermer + G.gegner.filter(f => f.art === 'regenwurm').length + G.orte.filter(o => o.art === 'regenwurm').length < 6) { const f = G.neuerGegner('regenwurm', s.x + 40, s.y + 30); f.hp = f.max = 50 * S().gegnerHp; f.st = 'frei'; f.alter = 60; G.gegner.push(f); if (!G.erst.wurm) { G.erst.wurm = 1; Anzeige.meldung('Ein Regenwurm flieht nach oben! Greift ihn mit zwölf Ameisen an.', false, 7); } } } G.stossWar = G.stoss && G.stoss.von === 'erde' ? G.stoss : G.stossWar;
    for (const h of G.erdhaufen) h.t += dt; if ((G.bebT -= dt) <= 0 && !G.stoss) { G.bebT = (G.maul ? 9 : 30) * Math.sqrt(S().gegnerTakt); const l = G.ameisen.filter(a => a.st !== 'nest' && Math.hypot(a.x - G.nest.x, a.y - G.nest.y) > 170), a = G.maul ? G.maul : l[Math.floor(Math.random() * l.length)] || { x: G.nest.x + 260, y: G.nest.y - 160 }; G.neuerStoss(clamp(a.x + Math.random() * 60 - 30, 90, G.W - 90), clamp(a.y + Math.random() * 60 - 30, 90, G.H - 90), 92, 'erde', 3.2); }
  },
  ziele: G => { const z = { entdecker: 4, normal: 5, meister: 6 }[stand.stufe]; return [[`${z} Regenwürmer heimtragen (${G.wuermer})`, G.wuermer >= z], ['Den Maulwurf vertreiben', !!G.maulWeg]]; },
  zeilen: G => [[`Dein Nest: ${Math.ceil(G.nestHp / 11)} %`, G.nestHp > 550]],
  skript: [
    { wenn: G => G.wuermer >= 2, tun: () => Rede.zeig([['pip', 'Ich habe ausgerechnet, wie lange wir an einem Wurm essen. Das Ergebnis ist: lecker.'], ['grimma', 'Das Beben kommt näher ans Nest. Zieht Kampfameisen auf, solange ihr noch könnt.']]) },
    { wenn: G => G.wuermer >= { entdecker: 4, normal: 5, meister: 6 }[stand.stufe], tun: G => { const w = Math.random() * TAU, x = clamp(G.nest.x + Math.cos(w) * 620, 120, G.W - 120), y = clamp(G.nest.y + Math.sin(w) * 560, 120, G.H - 120); maulwurf(G, x, y); GE.zeigauf(x, y); Rede.zeig([['pip', 'Da! Da kommt er heraus! Der ist ja so groß wie … wie … ALLES!'], ['grimma', 'Er will zu unserem Nest, denn dort riecht es nach Wurm. Alle Kämpferinnen auf die Nase! Dort ist er empfindlich.']]); } }],
  hinweis: G => G.maul ? 'Greift den Maulwurf mit allen Kämpferinnen an. „Angriff“, dann auf ihn tippen.' : '',
  sieg: G => ['Ruhe im Boden!', 'Der Maulwurf gräbt lieber woanders weiter. Seine lockere Erde ist prima für neue Kammern.', [`Höchstens 14 Ameisen verloren (${G.verloren})`, G.verloren <= 14]]
});
function maulwurf(G, x, y) {
  const f = G.neuerGegner('maulwurf', x, y); f.hp = f.max = 760 * S().gegnerHp; f.reich = 74; f.a = Math.atan2(G.nest.y - y, G.nest.x - x); f.tief = 1; G.erdhaufen.push({ x, y, t: 0 }); G.gegner.push(f); G.maul = f; G.bebT = 7;
  f.schlau = function (q, dt, kampf) {
    q.cd = 9; if (q.hp <= 0 && q.st !== 'weg') { q.hp = .01; q.st = 'weg'; this.maulWeg = true; this.maul = null; Ton.spiel('sieg'); Anzeige.meldung('Der Maulwurf hat genug und gräbt sich weg!', false, 6); } if (q.st === 'weg') { q.tief += dt * .7; if (q.tief >= 1) { q.hp = -1; q.flucht = true; } return [q.x, q.y, 0]; } q.tief = Math.max(0, q.tief - dt * .8);
    const N = this.nest, d = Math.hypot(q.x - N.x, q.y - N.y); if (d < 130) { this.nestHp -= 16 * dt * { entdecker: .5, normal: 1, meister: 1.4 }[stand.stufe]; return [q.x, q.y, 0]; } return [N.x, N.y, kampf > 20 ? 9 : 20];
  };
}

/* ================= Rufas Burg: zwei Außennester, dann die Burg, dann eine Entscheidung ================= */
mission(14, {
  t: 'Rufas Burg', x: 'Rufa hat sich am anderen Ende der Wiese eine Burg gebaut. Zwei Außennester bewachen den Weg. Diesmal kommt ihr zu ihr.', karten: ['frieden', 'nachbarn', 'raubameise', 'alarmduft'], land: 'herbst', dunkel: true, bach: [[1130, -70], [1080, 480], [1130, 960], [1190, 1380], [1130, 1800], [1180, 2370]], regen: 150, W: 3500, H: 2300, nest: { x: 470, y: 1820 }, bauen: ['stube', 'vorrat', 'zweig', 'stall', 'soldat', 'turm', 'heil', 'festung'], zeit: 780,
  hind: [STEIN(1000, 1500, 80), STEIN(1500, 1900, 90, 'pfuetze'), STEIN(1380, 1100, 86), STEIN(2100, 1250, 90), STEIN(2500, 1750, 74), STEIN(2550, 760, 88, 'pfuetze'), STEIN(1900, 480, 70), STEIN(820, 950, 66), STEIN(2950, 1100, 72)], frei: [[2050, 1720, 110], [1500, 640, 110], [3020, 470, 130]],
  tipp: 'Baut euer Volk auf. Dann geht es zuerst zu Rufas Außennestern.', pech: 'Rufa war diesmal stärker. Tipp: Greift ein Außennest erst mit mindestens 15 Kampfameisen an.',
  vorrede: [['grimma', 'Rufas Burg liegt ganz im Nordosten. Zwei Außennester versorgen sie. Solange die stehen, kommt niemand hinein.'], ['pip', 'Ich habe unterwegs jemanden getroffen! Sie wohnt in einem Haus aus Blättern und kann Rufa auch nicht leiden.'], ['amara', 'Gut. Wir gehen nicht aus Wut. Wir gehen, damit alle in Ruhe leben können.']],
  start(f) {
    f('apfel', 700, 1650, 120); f('beere', 620, 2020, 5); f('fliege', 330, 1600, 5); f('fliege', 800, 1900, 4); f('laeuse', 380, 2050, 6); f('raupe', 980, 1780, 2); f('laeuse', 900, 1300, 6); f('apfel', 1250, 1560, 90); f('kaefer', 1250, 860, 3); f('raupe', 1700, 1500, 2); f('apfel', 2250, 900, 80); f('kaefer', 2700, 1350, 3);
    const k = { ...GE.volk('Rufas Volk', 3020, 470), volk: 46, heer: [12, 7], zucker: 260, eiweiss: 150, uhr: 2, angriff: 190, streifT: 120, kraft: { entdecker: 0, normal: 1, meister: 2 }[stand.stufe], stufe: 2, rasse: 'schnapp' }; this.ki = [k]; const n = this.neuerGegner('feindnest', k.x, k.y); n.hp = n.max = n.alt = { entdecker: 1300, normal: 2600, meister: 3600 }[stand.stufe]; n.ki = k; k.nest = n; this.gegner.push(n); this.aussen = [[2050, 1720], [1500, 640]].map(([x, y]) => { const z = this.f.zweig(this, k, x, y, 460); z.hp = z.max = { entdecker: 500, normal: 1000, meister: 1400 }[stand.stufe]; z.aussen = true; return z; }); k.zw = this.aussen[0]; k.zwT = 1e9; this.wahl = ''; this.aufgebot = null; this.sturm = false; return { volk: 26, zucker: 150, eiweiss: 80, stufe: 2 };
  },
  takt(G) { const k = G.ki[0], n = k.nest, l = G.aussen.filter(z => z.hp > 0 && G.gegner.includes(z)); G.aussenN = l.length; k.zwT = 1e9; if (l.length) { k.zw = l[0]; if (n.hp < n.max - 40 && !G.erst.burg) { G.erst.burg = 1; Rede.zeig([['rufa', 'Vergesst es! Solange meine Außennester stehen, bekommt ihr hier keinen Kiefer durch die Tür.']]); } n.hp = n.alt = Math.max(n.hp, n.max * .85); } else { k.zw = null; G.sturm = !!G.aufgebot && G.gegner.includes(G.aufgebot) && G.aufgebot.hp > 0; if (!G.aufgebot || G.sturm) n.hp = n.alt = Math.max(n.hp, n.max * .85); } },
  ziele: G => [[`Außennester erobern (${2 - (G.aussenN ?? 2)} von 2)`, G.aussenN === 0], ...(G.aufgebot ? [['Rufas letztes Aufgebot abwehren', !G.sturm]] : []), ['Rufas Burg bezwingen', !!G.wahl]],
  zeilen: G => [[`Dein Nest: ${Math.ceil(G.nestHp / 11)} %`, G.nestHp > 550]],
  skript: [
    { wenn: G => G.aussenN === 1, tun: G => { const z = G.aussen.find(q => q.hp <= 0) || G.aussen[0]; for (let i = 0; i < 8; i++) { G.neueAmeise('kampf'); const a = G.ameisen.at(-1); a.x = z.x + Math.cos(i) * 60; a.y = z.y + Math.sin(i) * 60; a.st = 'nest'; a.zx = a.x; a.zy = a.y; G.geheHeim(a); } Rede.zeig([['silva', 'Ihr habt uns befreit! Ich bin Silva. Rufa hat hier unsere Blätterhäuser zerrissen.'], ['silva', 'Acht von uns kommen mit euch. Wir halten fest, was wir einmal gepackt haben.'], ['pip', 'Das ist sie! Das ist die mit dem Blätterhaus!']]); } },
    { wenn: G => G.aussenN === 0, tun: G => { const k = G.ki[0]; k.angriff = Math.max(k.angriff, G.t + 90); G.aufgebot = GE.welle(G, GE.volk('Rufas Aufgebot', k.x - 60, k.y + 70), [14, 16, 9]); G.sturm = true; Rede.zeig([['rufa', 'Beide Nester? BEIDE? Na gut. Dann hole ich mir jetzt euer Nest!'], ['grimma', 'Sie schickt alles los, was sie hat! Erst abwehren, dann ist ihre Burg fast leer.']]); } },
    { wenn: G => G.aufgebot && !G.sturm && G.ki[0].nest.hp < G.ki[0].nest.max * .35, tun: G => { const k = G.ki[0]; k.angriff = k.streifT = 1e9; for (const f of G.gegner) if (f.ki === k && f !== k.nest) { f.hp = -1; f.flucht = true; } k.nest.hp = k.nest.alt = k.nest.max * .3; const ende = w => { G.wahl = w; k.lebt = false; k.nest.hp = -1; k.nest.flucht = true; stand.frieden = w === 'frieden'; sichern(); };
      Rede.zeig([['rufa', 'Halt! Genug. Meine Töchter haben Hunger. Darum wollte ich eure Wiese. Der Winter kommt, und meine Kammern sind leer.'], ['pip', 'Warum hat sie das nicht gleich gesagt?'], ['amara', 'Weil Fragen manchmal schwerer ist als Kämpfen. Was machen wir jetzt?']], () => { if (window.OHNE_REDE) return ende('frieden'); const b = fenster('<h2>Was soll mit Rufa geschehen?</h2><div class="wege"></div>', []), l = b.querySelector('.wege'); knopf(l, `${ICON.herz || ICON.heil}<strong>Frieden schließen</strong><span>Rufa bekommt einen Teil der Vorräte und bleibt.</span><small>Im Winter vergisst sie das nicht.</small>`, () => { schliesse(); Rede.zeig([['rufa', 'Ihr … teilt? Mit mir? Das hat noch nie jemand getan.'], ['rufa', 'Rufas Volk vergisst nichts. Auch das Gute nicht.']], () => ende('frieden')); }); knopf(l, `${ICON.flagge}<strong>Vertreiben</strong><span>Rufa muss die Wiese verlassen.</span><small>Dann habt ihr Ruhe und den Platz für euch.</small>`, () => { schliesse(); Rede.zeig([['rufa', 'Dann gehe ich. Hinter dem Bach soll es auch schön sein.'], ['amara', 'Ich wünsche dir einen vollen Bau, Rufa.']], () => ende('vertreiben')); }); }); } }],
  hinweis: G => G.aussenN ? 'Sucht im Dunkeln nach Rufas Außennestern. Eins liegt im Osten, eins im Norden.' : 'Jetzt ist Rufas Burg verwundbar. Sie liegt ganz im Nordosten.',
  sieg: G => G.wahl === 'frieden' ? ['Zwei Völker, eine Wiese', 'Ihr habt gewonnen und trotzdem geteilt. Auf der Wiese ist es still, und zwei Königinnen schlafen ruhig.', [`Höchstens 60 Ameisen verloren (${G.verloren})`, G.verloren <= 60]] : ['Die Burg ist leer', 'Rufas Volk zieht über den Bach davon. Die Wiese gehört jetzt euch allein.', [`Höchstens 60 Ameisen verloren (${G.verloren})`, G.verloren <= 60]]
});

/* ---------- Dein Volk bleibt: Kämpferinnen ziehen mit in die nächste Mission ---------- */
const Erbe = {
  IN: [5, 11, 12, 13, 14, 7],
  merke(nr) { if (szene !== M2 || !(BAUBAR[nr] || []).includes('soldat')) return; const n = k => M2.ameisen.filter(a => a.k === k).length; stand.erbe = { nr, kampf: Math.min(5, n('kampf')), saeure: Math.min(3, n('saeure')) }; },
  fuer(nr) { const e = stand.erbe; return istObj(e) && this.IN.includes(nr) && Kampagne.platz(nr) > Kampagne.platz(e.nr) && (e.kampf | 0) + (e.saeure | 0) > 0 ? { kampf: clamp(e.kampf | 0, 0, 5), saeure: clamp(e.saeure | 0, 0, 3) } : null; },
  text(nr) { const e = this.fuer(nr); return e ? [e.kampf && `${e.kampf} ${e.kampf === 1 ? 'Kampfameise' : 'Kampfameisen'}`, e.saeure && `${e.saeure} ${e.saeure === 1 ? 'Säureschützin' : 'Säureschützinnen'}`].filter(Boolean).join(' und ') : ''; }
};
{
  const erg = ergebnis; ergebnis = function (nr, ...a) { Erbe.merke(nr); return erg(nr, ...a); };
  const st = starte; starte = function (i, lehre) {
    const r = st(i, lehre); if (i === 8 || i === 9) return r; if (szene === M2 && !lehre) { const e = Erbe.fuer(i); if (e) for (const k in e) for (let n = 0; n < e[k]; n++) M2.neueAmeise(k); if (i === 7 && stand.frieden) { for (let n = 0; n < 8; n++) M2.neueAmeise('kampf'); } M2.anzeige(); }
    const v = [...(VORREDE[i] || [])]; if (i === 7 && stand.frieden) v.push(['rufa', 'Königin Amara! Acht meiner Besten helfen euch heute. Rufas Volk vergisst nichts.']); if (v.length && !(i === 1 && lehre)) Rede.zeig(v); return r;
  };
}

/* ---------- Zeichnen: Suchzeichen, Sand, Erdhügel (die Körper stehen in welt3d.js) ---------- */
const Szenerie = {
  male(G) {
    for (const v of G.vermisst || []) if (!v.da && Sicht.offen(G, v.x, v.y)) { const p = schirm(v.x, v.y, 62), r = 15 + Math.sin(uhr * 4) * 2; if (p[2] >= 1) continue; g.fillStyle = '#fffdf4'; oval(g, p[0], p[1], r + 3, r + 3); g.fillStyle = '#7a3fb0'; oval(g, p[0], p[1], r, r); g.fillStyle = '#fff'; g.font = '400 20px Lilita, sans-serif'; g.textAlign = 'center'; g.fillText('!', p[0], p[1] + 7); g.font = '400 17px Lilita, sans-serif'; g.lineWidth = 4; g.strokeStyle = '#fffdf4'; g.strokeText(v.n, p[0], p[1] - r - 9); g.fillStyle = '#5a2a86'; g.fillText(v.n, p[0], p[1] - r - 9); }
    if (!G.d3) { for (const q of G.trichter || []) { const p = schirm(q.x, q.y); for (let i = 0; i < 4; i++) { g.fillStyle = ['rgba(222,188,120,.5)', 'rgba(196,158,92,.5)', 'rgba(150,112,60,.55)', 'rgba(70,46,24,.75)'][i]; oval(g, p[0], p[1], LOEWE_R * cam.z * (1 - i * .26), LOEWE_R * cam.z * (1 - i * .26) * .9); } } for (const h of G.erdhaufen || []) { const p = schirm(h.x, h.y), k = Math.min(1, h.t * 2) * cam.z; g.fillStyle = '#6b4a2e'; oval(g, p[0], p[1], 62 * k, 50 * k); g.fillStyle = '#8a6440'; oval(g, p[0] - 10 * k, p[1] - 12 * k, 34 * k, 24 * k); } }
    for (const f of G.gegner) if (f.art === 'loewe' && f.muede > 0) { const p = schirm(f.x, f.y, 40); if (p[2] < 1) { g.font = '400 18px Lilita, sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#fffdf4'; const t = `müde ${Math.ceil(f.muede)}`; g.strokeText(t, p[0], p[1]); g.fillStyle = '#2f7a1e'; g.fillText(t, p[0], p[1]); } }
  },
  mini(G, m, k) { if (G.vermisst && G.nr === 10) for (const v of G.vermisst) if (!v.da) { const x = clamp((v.x + 130) * k, 9, 99), y = clamp((v.y - 90) * k, 9, 69); m.fillStyle = 'rgba(255,214,120,.28)'; m.beginPath(); m.arc(x, y, 12, 0, TAU); m.fill(); m.fillStyle = '#ffe08a'; m.font = '400 15px Lilita, sans-serif'; m.textAlign = 'center'; m.fillText('?', x, y + 5); } }
};
{ const b = M2.beginne; M2.beginne = function (...a) { this.vermisst = null; this.trichter = []; this.erdhaufen = []; this.maul = null; this.maulWeg = false; this.stossWar = null; return b.apply(this, a); }; }
{ const alt = Bild.gegner; Bild.gegner = function (f) { if (f.art === 'loewe') { g.fillStyle = '#6a4526'; oval(g, f.x, f.y, 15, 12); g.strokeStyle = '#2b1a10'; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(f.x + s * 6, f.y - 8); g.quadraticCurveTo(f.x + s * 22, f.y - 22, f.x + s * 5, f.y - 32); g.stroke(); } return; } if (f.art === 'maulwurf') { const k = 1 - (f.tief || 0) * .7; g.fillStyle = '#2e2a2c'; oval(g, f.x, f.y, 92 * k, 62 * k, f.a); g.fillStyle = '#e8a0a0'; oval(g, f.x + Math.cos(f.a) * 90 * k, f.y + Math.sin(f.a) * 90 * k, 14 * k, 12 * k); return; } return alt.call(this, f); }; }
