'use strict';
/* ================= Vier weitere Missionen =================
   15 Auf leisen Sohlen (leise vorbei am Igel), 16 Das große Picknick (Zeit einteilen), 17 Die Flut (retten, was am nächsten am Wasser liegt),
   18 Die Läusekarawane (begleiten und beschützen). Baukasten und Figuren stehen in geschichte.js. */

/* Quellen: Zittern im Boden: Royal Entomological Society, Antenna 50(1), „The beat beneath my feet“. Floß: Purcell u. a. 2014, doi 10.1371/journal.pone.0089211.
   Läuse-Eier im Winter: Parmentier und Wybouw 2025, doi 10.1098/rsos.250217 */
Object.assign(KARTEN, {
  zittern: { t: 'Hören mit den Beinen', x: 'Rufst du eine Ameise, merkt sie wahrscheinlich nichts. Töne aus der Luft hören Ameisen kaum. Aber sie spüren jedes Zittern im Boden, und zwar mit ihren Beinen. Manche Ameisen klopfen auf den Boden, um die anderen zu warnen.', regel: 'Der Igel zählt mit: Sind zu viele Ameisen in seiner Nähe, wacht er auf. Schickt kleine Gruppen oder macht einen Bogen.', mehr: 'Das haben zwei Forscher schon vor über hundert Jahren mit einem Klavier und einer Geige ausprobiert. Der Igel schläft am Tag, am liebsten unter Laub. Nachts geht er auf die Jagd.' },
  floss: { t: 'Ein Floß aus Ameisen', x: 'In den Alpen leben Ameisen an Flüssen. Kommt das Hochwasser, halten sie sich aneinander fest und bilden ein Floß. Die Königin sitzt in der Mitte. Unten liegt die Brut, denn sie schwimmt besonders gut.', regel: 'Was am tiefsten liegt, holt sich das Wasser zuerst. Rettet zuerst, was am nächsten am Wasser ist.', mehr: 'Forscherinnen und Forscher haben das im Labor nachgestellt. Fast alle Larven und Puppen haben die Fahrt gut überstanden.' },
  laeusewinter: { t: 'Läuse ziehen um', x: 'Manche Ameisen kümmern sich auch im Winter um ihre Läuse. Gelbe Wiesenameisen tragen die Eier von Wurzelläusen in ihr Nest. Dort putzen sie die Eier und bewachen sie, bis es wieder warm wird.', regel: 'Die Karawane geht nur weiter, wenn genug Ameisen dabei sind und kein Feind in der Nähe ist.', mehr: 'Ohne Ameisen wachsen auf den Eiern oft Pilze, oder andere Tiere fressen sie. Dass ganze Läuse in einer langen Karawane über die Wiese getragen werden, haben wir für das Spiel erfunden. Kurze Strecken tragen Ameisen ihre Läuse aber wirklich.' }
});
const JE = (e, n, m) => ({ entdecker: e, normal: n, meister: m })[stand.stufe];

/* ================= Auf leisen Sohlen: ein schlafender Igel mitten auf dem Weg ================= */
const IGEL_R = 270;
mission(15, {
  t: 'Auf leisen Sohlen', x: 'Hinter dem Laubhaufen liegt ein Schatz aus Kirschen. Aber im Laub schläft ein Igel. Zu viele Ameisenbeine wecken ihn auf.', karten: ['zittern', 'duft', 'stoppduft', 'tragen'], land: 'wiese', W: 2500, H: 1600, nest: { x: 380, y: 800 }, bauen: ['stube', 'vorrat', 'zweig'], stern2: G => [`Den Igel höchstens einmal geweckt (${G.igelWach})`, G.igelWach <= 1],
  hind: [STEIN(1230, 270, 90), STEIN(1260, 1370, 96, 'pfuetze'), STEIN(760, 420, 62), STEIN(820, 1260, 66), STEIN(2050, 330, 70), STEIN(2140, 1300, 74)], frei: [[1250, 800, 170], [1850, 800, 130]],
  tipp: 'Schickt nicht alle auf einmal los. Der Balken über dem Igel zeigt, wie laut ihr seid.', pech: 'Der Igel hat zu viele erwischt. Tipp: Schickt nur eine kleine Gruppe, oder legt Stoppduft und geht außen herum.',
  vorrede: [['pip', 'Kirschen! Hinter dem Laubhaufen liegen lauter Kirschen! Ich bin einfach über den Haufen gelaufen. Er war warm. Und er hat geschnarcht.'], ['grimma', 'Pip. Das war kein Haufen. Das war ein Igel.'], ['amara', 'Er schläft am Tag. Wenn nur wenige von uns leise vorbeigehen, merkt er nichts.']],
  start(f) { f('kirsche', 1850, 700, 60); f('kirsche', 1960, 900, 60); f('raupe', 1790, 940, 2); f('fliege', 620, 620, 3); f('eis', 640, 1000, 30); f('larve', 560, 1220, 2); this.igel = { x: 1250, y: 800, x0: 1250, y0: 800, a: Math.PI * .9, laerm: 0, wach: 0, n: 0, T: 2 }; this.igelWach = 0; this.schatz = 0; return { volk: 24, zucker: 70, eiweiss: 14, stufe: 2 }; },
  zahl: () => JE(13, 10, 9),
  takt(G, dt) {
    const I = G.igel, L = G.def.zahl(); let n = 0; for (const a of G.ameisen) if (a.st !== 'nest' && Math.hypot(a.x - I.x, a.y - I.y) < IGEL_R) n++; I.n = n; I.T += dt;
    if (I.wach > 0) {
      I.wach -= dt; let z = null, bd = 520; for (const a of G.ameisen) { if (a.st === 'nest' || Math.hypot(a.x - G.nest.x, a.y - G.nest.y) < 260) continue; const d = Math.hypot(a.x - I.x, a.y - I.y); if (d < bd) { bd = d; z = a; } } const ziel = I.wach > 3 && z ? z : { x: I.x0, y: I.y0 }, dx = ziel.x - I.x, dy = ziel.y - I.y, d = Math.hypot(dx, dy); if (I.wach <= 3 && d < 60) { I.x += dx * Math.min(1, dt * 2.5); I.y += dy * Math.min(1, dt * 2.5); } else if (d > (z && I.wach > 3 ? 120 : 6)) { const w = Math.atan2(dy, dx) - I.a; I.a += Math.atan2(Math.sin(w), Math.cos(w)) * Math.min(1, dt * 3); I.x += Math.cos(I.a) * 46 * dt; I.y += Math.sin(I.a) * 46 * dt; }
      if (I.wach > 3 && z && bd < 330 && !G.stoss && (I.pick = (I.pick || 0) - dt) <= 0) { I.pick = 2.6 * Math.sqrt(S().gegnerTakt); G.neuerStoss(z.x, z.y, 76, 'baer', 2.3); }
      if (I.wach <= 0) { if (Math.hypot(I.x - I.x0, I.y - I.y0) > 14) I.wach = .5; else { I.laerm = 0; I.a = Math.PI * .9; Anzeige.meldung('Der Igel rollt sich wieder ein. Psst!', false, 4); } } return;
    }
    I.laerm = clamp(I.laerm + (n > L ? (n - L) * 2.4 : -7) * dt, 0, 100); if (I.laerm > 55 && !I.gewarnt) { I.gewarnt = true; Anzeige.meldung(`Zu laut! Neben dem Igel sind ${n} Ameisen. Leise sind höchstens ${L}.`, true, 6); } if (I.laerm < 20) I.gewarnt = false;
    if (I.laerm >= 100) { I.wach = 17; I.pick = 1.2; G.igelWach++; Ton.spiel('alarm'); Anzeige.meldung('Der Igel ist wach! Ruft alle zurück, bis er wieder schläft.', true, 7); if (G.igelWach === 1) Rede.zeig([['grimma', 'Er ist wach! Alle weg da, er frisst uns wie Rosinen!'], ['pip', `Ich habe gezählt: Mehr als ${L} von uns neben ihm, das spürt er.`], ['grimma', 'Dann eben kleine Gruppen. Oder mit Stoppduft einen großen Bogen.']]); }
  },
  ziele: G => { const z = JE(40, 60, 80); return [[`${z} Stücke Kirsche holen (${Math.min(z, G.schatz)})`, G.schatz >= z], ['Eine Raupe vorbeitragen', !!G.raupeDa]]; },
  zeilen: G => [[G.igel.wach > 0 ? 'Der Igel ist WACH!' : `Beim Igel: ${G.igel.n} Ameisen, leise bis ${G.def.zahl()}`, G.igel.wach <= 0 && G.igel.n <= G.def.zahl()]],
  skript: [{ wenn: G => G.schatz >= 12, tun: G => Rede.zeig([['pip', 'Die ersten Kirschen sind da! Und hinten liegt eine Raupe. Die ist aber schwer.'], ['grimma', `Zum Tragen braucht ihr zwölf. Leise sind nur ${G.def.zahl()}. Geht zügig vorbei, oder macht einen Bogen.`]]) }],
  hinweis: G => G.igel.wach > 0 ? 'Weg vom Igel! In ein paar Sekunden schläft er wieder.' : G.igel.n > G.def.zahl() ? 'Zu laut! Ruft einen Teil der Gruppe zurück.' : '',
  sieg: G => ['Pssst, geschafft!', 'Im Nest gibt es Kirschen für alle. Und der Igel schnarcht, als wäre nichts gewesen.', [`Höchstens 8 Ameisen verloren (${G.verloren})`, G.verloren <= 8]]
});

/* ================= Das große Picknick: fünf Minuten lang fällt Leckeres vom Himmel ================= */
const DECKE = { x: 880, y: 330, w: 1420, h: 1180 };
mission(16, {
  t: 'Das große Picknick', x: 'Menschen haben eine Decke auf die Wiese gelegt. Alle paar Sekunden fällt etwas Leckeres herunter. Aber ihre Füße sind riesig, und bald packen sie wieder ein.', karten: ['futter', 'tragen', 'duft'], land: 'wiese', flach: true, W: 2500, H: 1840, nest: { x: 440, y: 920 }, bauen: ['stube', 'vorrat', 'zweig'], stern2: G => [`${G.def.soll() * 3} Punkte Futter (${Math.round(G.punkte)})`, G.punkte >= G.def.soll() * 3],
  hind: [STEIN(640, 420, 58), STEIN(660, 1420, 64)], frei: [[1590, 920, 620]], tipp: 'Teilt eure Ameisen auf mehrere Leckereien auf!', pech: 'Die Füße haben zu viele erwischt. Tipp: Tippt schnell auf den Schatten, dann laufen alle weg.',
  vorrede: [['pip', 'Der Himmel ist kariert! Und es regnet Kuchen!'], ['grimma', 'Das ist eine Decke. Menschen. Sie krümeln sehr gut, aber sie schauen nie, wo sie hintreten.'], ['amara', 'Fünf Minuten, dann räumen sie alles weg. Teilt euch gut auf, Kinder.']],
  soll: () => JE(160, 250, 380), DAUER: 300,
  start(f) { this.punkte = 0; this.fallT = 1; this.fallN = 0; this.faellt = []; this.fussT = 34; f('krumen', 1040, 800, 5); f('kirsche', 1100, 1060, 30); f('fliege', 560, 1240, 3); f('larve', 700, 640, 1); return { volk: 26, zucker: 40, eiweiss: 24, stufe: 2 }; },
  takt(G, dt) {
    const rest = G.def.DAUER - G.t; if (rest > 12 && (G.fallT -= dt) <= 0) { G.fallT = 13; const l = ['krumen', 'apfel', 'beere', 'eis', 'krumen', 'kirsche', 'bonbon', 'beere'], art = l[G.fallN++ % l.length]; for (let v = 0; v < 30; v++) { const x = DECKE.x + 90 + Math.random() * (DECKE.w - 180), y = DECKE.y + 90 + Math.random() * (DECKE.h - 180); if (G.orte.some(o => Math.hypot(o.x - x, o.y - y) < 170)) continue; G.faellt.push({ art, x, y, t: 1.6, n: { krumen: 5, beere: 4, apfel: 35, eis: 32, kirsche: 30, bonbon: 28 }[art] }); break; } }
    for (const q of G.faellt) if ((q.t -= dt) <= 0) { q.da = true; const o = { art: q.art, x: q.x, y: q.y, n: q.n, d: FUTTER[q.art] }; G.orte.push(o); Ton.vor('grab', q.x, q.y); G.texte.push({ x: q.x, y: q.y - 40, t: 1.4, s: 'Plumps!', f: '#c2410c' }); } G.faellt = G.faellt.filter(q => !q.da);
    if (rest > 6 && (G.fussT -= dt) <= 0 && !G.stoss) { G.fussT = 21 * Math.sqrt(S().gegnerTakt); const l = G.ameisen.filter(a => a.x > DECKE.x && a.x < DECKE.x + DECKE.w && a.y > DECKE.y && a.y < DECKE.y + DECKE.h), a = l[Math.floor(Math.random() * l.length)]; if (a) G.neuerStoss(a.x, a.y, 104, 'schuh', 3); }
    if (rest < 40 && !G.erst.pack) { G.erst.pack = 1; Anzeige.meldung('Sie packen gleich ein! Noch 40 Sekunden. Bringt alles heim.', true, 6); }
    if (rest <= 0 && !G.eingepackt) { G.eingepackt = true; for (const o of G.orte) if (o.x > DECKE.x - 20 && o.x < DECKE.x + DECKE.w + 20 && o.y > DECKE.y - 20) o.n = 0; Ton.spiel('los'); }
  },
  ziele: G => [[`${G.def.soll()} Punkte Futter heimbringen (${Math.round(G.punkte)})`, G.punkte >= G.def.soll()], [`Bis zum Einpacken durchhalten (${minuten(Math.max(0, G.def.DAUER - G.t))})`, !!G.eingepackt]],
  verloren: G => G.t > G.def.DAUER + 12 && G.punkte < G.def.soll() ? `Die Decke ist weg, und es fehlen noch ${Math.ceil(G.def.soll() - G.punkte)} Punkte. Tipp: Legt früh Eier und schickt zu jeder Leckerei eine eigene Gruppe.` : '',
  skript: [{ wenn: G => G.t > 60 && G.punkte > 5, tun: () => Rede.zeig([['pip', 'Kuchenkrümel sind acht Punkte wert! Aber dafür müssen vier von uns tragen.'], ['grimma', 'Eis, Apfel, Kirsche: ein Punkt für jede Ameise. Also: Was lohnt sich mehr, was liegt näher?']]) }],
  hinweis: G => G.freie() >= 8 && !G.eingepackt ? 'Es warten noch Ameisen im Nest. Schickt sie zur nächsten Leckerei!' : '',
  sieg: G => ['Satt und zufrieden!', 'Die Decke ist weg, die Wiese ist wieder grün. Und im Nest riecht es nach Kuchen.', [`Höchstens 10 Ameisen verloren (${G.verloren})`, G.verloren <= 10]]
});

/* ================= Die Flut: Der Bach tritt über die Ufer ================= */
mission(17, {
  t: 'Die Flut', x: 'Es hat drei Tage geregnet, und der Bach kommt immer näher. Unten am Ufer liegen die Larven eurer Nachbarinnen. Rettet so viele wie möglich!', karten: ['floss', 'wasser', 'pflege', 'duft'], land: 'wiese', flach: true, W: 2500, H: 2000, nest: { x: 1250, y: 300 }, bauen: ['stube', 'vorrat'], stern2: G => [`Mindestens ${JE(110, 130, 140)} Larven gerettet (${G.larven})`, G.larven >= JE(110, 130, 140)],
  hind: [STEIN(860, 720, 70), STEIN(1690, 700, 76), STEIN(1250, 1010, 72), STEIN(760, 1420, 66), STEIN(1700, 1330, 80)], frei: [[480, 1720, 90], [2060, 1640, 90], [1230, 1360, 90], [380, 1040, 90], [2140, 960, 90]],
  tipp: 'Das Wasser steigt von unten. Welche Larven sind zuerst in Gefahr?', pech: 'Zu viele sind ins Wasser geraten. Tipp: Ruft eine Gruppe zurück, bevor das Wasser bei ihr ist.',
  vorrede: [['pip', 'Der Bach ist kein Bach mehr! Er ist jetzt … alles!'], ['silva', 'Hilfe! Ich bin Silva. Unsere Larven liegen noch unten am Ufer. An fünf Stellen!'], ['amara', 'Wir helfen euch. Überlegt gut, Kinder: Welche holt das Wasser zuerst?']],
  soll: () => JE(60, 90, 110),
  start(f) { this.larven = 0; this.flutY = 2080; this.stellen = [[480, 1720, 34], [2060, 1640, 34], [1230, 1360, 34], [380, 1040, 30], [2140, 960, 30]].map(([x, y, n]) => { const o = f('findling', x, y, n); return this.orte.find(q => q.x === x && q.y === y) || o; }); f('kirsche', 1010, 470, 60); f('fliege', 1520, 520, 4); f('beere', 1420, 180, 3); this.wetter = { art: 'regen', t: 1e9 }; return { volk: 20, zucker: 110, eiweiss: 24, stufe: 2 }; },
  takt(G, dt) {
    G.wetter.art = 'regen'; G.wetter.t = 1e9; if (G.flutY > 640) G.flutY -= JE(3.8, 4.6, 5.4) * dt; const Y = G.flutY;
    for (const o of G.orte) if (o.y > Y - 14 && lebt(o)) { if (o.art === 'findling') { G.texte.push({ x: o.x, y: o.y - 30, t: 2, s: `${Math.ceil(o.n)} weggeschwommen`, f: '#1d5f8f' }); Anzeige.meldung('Das Wasser hat eine Stelle erreicht. Die Larven treiben davon.', true, 5); } o.n = 0; }
    for (const a of G.ameisen) if (a.y > Y - 26 && a.st !== 'nest') { a.y -= 74 * dt; if (a.y > Y) { a.l -= 9 * dt; if (a.l <= 0 && !a.tot) { a.tot = true; G.verloren++; G.texte.push({ x: a.x, y: a.y, t: 1.2, s: 'fortgespült', f: '#1d5f8f' }); } } }
    G.naechste = G.stellen.filter(o => lebt(o)).sort((a, b) => b.y - a.y)[0] || null;
  },
  fertig: G => !G.naechste && !G.ameisen.some(a => a.last === FUTTER.findling),
  verloren: G => !G.naechste && !G.ameisen.some(a => a.last === FUTTER.findling) && G.larven < G.def.soll() ? `Ihr habt ${G.larven} Larven gerettet, nötig sind ${G.def.soll()}. Tipp: Fangt ganz unten an und teilt euch früh auf zwei Stellen auf.` : '',
  ziele: G => [[`${G.def.soll()} Larven retten (${G.larven})`, G.larven >= G.def.soll()]],
  zeilen: G => G.naechste ? [[`Wasser an der nächsten Stelle in ${Math.max(0, Math.round((G.flutY - 14 - G.naechste.y) / JE(3.8, 4.6, 5.4)))} s`, false]] : [],
  skript: [{ wenn: G => G.larven >= 9, tun: () => Rede.zeig([['silva', 'Danke! Für je fünf gerettete Larven kommt eine neue Helferin für euch.'], ['pip', 'Dann werden wir beim Retten immer mehr? Das ist die beste Rechenaufgabe der Welt!']]) }, { wenn: G => G.flutY < 1250 && G.larven > 0, tun: () => Rede.zeig([['grimma', 'Das Wasser steht schon bis zur Mitte der Wiese. Die zwei oberen Stellen sind als Nächstes dran.']]) }],
  hinweis: G => G.naechste && !G.gruppen().some(t => t.ort === G.naechste) && G.naechste.y < G.flutY - 90 ? 'Zu den Larven ganz unten läuft gerade niemand!' : '',
  sieg: G => ['Alle im Trockenen!', 'Silva zählt die Larven dreimal. „Das vergesse ich euch nie“, sagt sie.', [`Höchstens 5 Ameisen verloren (${G.verloren})`, G.verloren <= 5]]
});

/* ================= Die Läusekarawane: zehn Läuse müssen vor dem Winter umziehen ================= */
mission(18, {
  t: 'Die Läusekarawane', x: 'Die alte Pflanze ist welk, und bald kommt der Frost. Zehn Läuse müssen quer über die Wiese zu euch ins Warme. Aber Läuse schmecken vielen gut.', karten: ['laeusewinter', 'laeuse', 'kampfameisen', 'alarmduft'], land: 'herbst', W: 2700, H: 1800, nest: { x: 2250, y: 520 }, bauen: ['stube', 'vorrat', 'zweig', 'soldat', 'heil'], zeit: 520,
  hind: [STEIN(820, 900, 80), STEIN(1250, 1420, 76), STEIN(1500, 760, 88), STEIN(1980, 1080, 70, 'pfuetze'), STEIN(1100, 420, 74), STEIN(600, 560, 62)], frei: [[420, 1330, 130]],
  tipp: 'Tippt mit ausgewählten Ameisen auf die Karawane, dann gehen sie mit.', pech: 'Es sind zu wenige Ameisen übrig. Tipp: Zieht Kampfameisen auf und schickt sie zur Karawane.',
  vorrede: [['pip', 'Die Läuse frieren! Und ihre Pflanze sieht aus wie Omas alter Teppich.'], ['amara', 'Dann ziehen sie zu uns ins Nest. Zehn von euch tragen je eine Laus.'], ['grimma', 'Und die anderen passen auf. Die Karawane geht nur weiter, wenn genug von uns daneben laufen.']],
  noetig: () => JE(6, 8, 10), soll: () => JE(4, 5, 6),
  start(f) {
    f('apfel', 2010, 330, 60); f('fliege', 2420, 800, 4); f('kaefer', 1850, 720, 2); f('beere', 2480, 330, 4); f('raupe', 1700, 1300, 1); f('eis', 2100, 780, 40); const w = [[420, 1330], [980, 1180], [1380, 1080], [1760, 900], [2250, 520]]; let l = []; for (let i = 1; i < w.length; i++) { const q = this.weg(w[i - 1][0], w[i - 1][1], w[i][0], w[i][1]); l.push(...(l.length ? q.slice(1) : q)); }
    this.kara = { pts: this.glaette(l), s: 0, n: 10, x: 420, y: 1330, da: 0, ph: 0, welle: 0 }; this.geleit = new Set(); return { volk: 22, zucker: 80, eiweiss: 40, stufe: 2 };
  },
  WELLEN: [[.1, ['marienkaefer']], [.26, ['larve', 'larve']], [.4, ['marienkaefer', 'marienkaefer']], [.58, ['spinne']], [.76, ['marienkaefer', 'marienkaefer', 'ohrwurm']]],
  takt(G, dt) {
    const K = G.kara, L = (K.pts.length - 1) * 8; if (K.fertig) return; if (!K.erst && G.ameisen.length) { K.erst = true; let i = 0; for (const a of G.ameisen) if (i < G.def.noetig() + 1) { i++; const w = i * 2.1; a.x = K.x + Math.cos(w) * 60; a.y = K.y + Math.sin(w) * 50; a.st = 'geleit'; a.tr = null; a.last = null; G.geleit.add(a); } cam.x = K.x + 60; cam.y = K.y; G.grenzen(); }
    /* Begleiterinnen: Plätze links und rechts. Nach einem Kampf kommen sie von selbst zurück. */
    let i = 0, da = 0; for (const a of G.geleit) { if (a.tot || a.st === 'trag' || a.st === 'sani') { G.geleit.delete(a); continue; } if (a.st !== 'kampf' && a.st !== 'geleit' && !(a.tr && !a.tr.tot && a.tr.foe && a.tr.foe.hp > 0)) { a.st = 'geleit'; a.tr = a.neu = null; a.last = null; a.weg = null; } if (a.st === 'geleit') { const p = K.pts[clamp(Math.round((K.s + 40 - Math.floor(i / 2) * 30) / 8), 0, K.pts.length - 1)], q = K.pts[clamp(Math.round((K.s + 40 - Math.floor(i / 2) * 30) / 8) + 1, 0, K.pts.length - 1)], w = Math.atan2(q[1] - p[1], q[0] - p[0]) + (i % 2 ? 1.57 : -1.57), r = 40 + (i % 4 > 1 ? 16 : 0), zx = p[0] + Math.cos(w) * r, zy = p[1] + Math.sin(w) * r; if (Math.hypot(zx - a.x, zy - a.y) > 5) G.gehe(a, zx, zy, Math.hypot(zx - a.x, zy - a.y) > 60 ? 82 : 40, dt); } i++; if (Math.hypot(a.x - K.x, a.y - K.y) < 230) da++; }
    K.da = da; const feind = G.gegner.find(f => f.hp > 0 && f.st !== 'weg' && Math.hypot(f.x - K.x, f.y - K.y) < 210 && f.kara);
    /* Kampfameisen und drei Arbeiterinnen greifen von selbst an, für mehr braucht es einen Befehl */ if (feind) { let m = [...G.geleit].filter(a => a.st === 'kampf' && a.k === 'arb').length; for (const a of G.geleit) if (a.st === 'geleit' && Math.hypot(a.x - feind.x, a.y - feind.y) < 170 && (a.k !== 'arb' || m++ < 3)) { a.st = 'kampf'; a.foe = feind; a.befehl = true; } } K.feind = !!feind; K.geht = !feind && da >= G.def.noetig(); if (K.geht) { K.s = Math.min(L, K.s + 17 * dt); K.ph += dt * 3; } const p = K.pts[Math.min(K.pts.length - 1, Math.floor(K.s / 8))]; K.x = p[0]; K.y = p[1];
    const w = G.def.WELLEN[K.welle]; if (w && K.s / L >= w[0]) { K.welle++; w[1].slice(0, stand.stufe === 'entdecker' ? 2 : 9).forEach((art, j) => { const a = Math.random() * TAU, x = clamp(K.x + Math.cos(a + j) * 520, 60, G.W - 60), y = clamp(K.y + Math.sin(a + j) * 520, 60, G.H - 60), f = G.neuerGegner(art, x, y); f.kara = true; if (JAGD[art]) { f.hp = f.max = (art === 'larve' ? 26 : 50) * S().gegnerHp; f.st = 'frei'; f.alter = 90; } f.frassT = 4; f.schlau = karaJaeger; G.gegner.push(f); }); Ton.spiel('alarm'); Anzeige.meldung(`Achtung! ${{ marienkaefer: 'Marienkäfer haben', larve: 'Käferlarven haben', spinne: 'Eine Spinne hat' }[w[1][0]]} die Läuse gerochen!`, true, 6); }
    if (K.s >= L - 60) { K.fertig = true; G.laeuseDa = K.n; for (const a of G.geleit) G.geheHeim(a); G.geleit.clear(); Ton.spiel('sieg'); }
  },
  fertig: G => !!G.kara.fertig,
  verloren: G => G.kara.n < G.def.soll() ? `Es sind nur noch ${G.kara.n} Läuse übrig. Tipp: Lasst Kampfameisen mitlaufen und greift Marienkäfer an, bevor sie bei den Läusen sind.` : '',
  ziele: G => [[`Mindestens ${G.def.soll()} Läuse ins Nest bringen`, !!G.kara.fertig && G.kara.n >= G.def.soll()]],
  zeilen: G => { const K = G.kara, L = (K.pts.length - 1) * 8; return [[`Läuse: ${K.n} von 10`, K.n >= 8], [`Begleiterinnen: ${K.da} von ${G.def.noetig()}`, K.da >= G.def.noetig()], [`Weg: ${Math.round(K.s / L * 100)} %`, K.s >= L - 60]]; },
  skript: [{ wenn: G => G.kara.welle === 1 && G.kara.n < 10, tun: () => Rede.zeig([['pip', 'Er hat eine gefressen! Die mit den lustigen Fühlern!'], ['grimma', 'Marienkäfer fressen Läuse, so ist das. Wählt Ameisen aus und tippt auf ihn!']]) }, { wenn: G => G.kara.welle >= 3, tun: () => Rede.zeig([['grimma', 'Die Hälfte ist geschafft. Aber jetzt kommt das Spinnenland. Holt Verstärkung!']]) }],
  hinweis: G => G.kara.feind ? 'Vertreibt den Feind, dann geht die Karawane weiter.' : G.kara.da < G.def.noetig() ? 'Zu wenige Begleiterinnen! Wählt Ameisen aus und tippt auf die Karawane.' : '',
  sieg: G => ['Gemütlich im Warmen!', `${G.kara.n} Läuse sitzen jetzt an den Wurzeln im Nest. Im Frühling gibt es wieder Honigtau.`, [`Mindestens 8 Läuse gerettet (${G.kara.n})`, G.kara.n >= 8]]
});
/* Jäger der Karawane: läuft zu den Läusen und frisst alle paar Sekunden eine */
function karaJaeger(f, dt, kampf) { const K = this.kara; if (!K || K.fertig) { f.flucht = true; f.hp = -1; return [f.x, f.y, 0]; } if (f.st === 'weg') { f.frisst = false; f.h = (f.h || 0) + 90 * dt; if (f.h > 420) { f.hp = -1; f.flucht = true; } return [f.x + 200, f.y - 200, 120]; } f.h = 0; const d = Math.hypot(K.x - f.x, K.y - f.y); f.frisst = f.art === 'marienkaefer' && d < 62; if (d < 62 && (f.frassT -= dt * (kampf ? .45 : 1)) <= 0) { f.frassT = 5.5 * S().gegnerTakt; if (K.n > 0) { K.n--; this.texte.push({ x: K.x, y: K.y - 30, t: 1.6, s: 'Eine Laus weniger!', f: '#b3261e' }); Ton.spiel('nein'); } } return [K.x, K.y, d < 50 ? 0 : kampf ? 26 : 62]; }

/* ---------- Eingriffe ins Spiel ---------- */
{
  const alt = { daheim: M2.daheim, lagere: M2.lagere, ordne: M2.ordne, heim: M2.heimRufen, tipp: M2.tipp, beginne: M2.beginne };
  Object.assign(M2, {
    beginne(...a) { this.igel = null; this.faellt = null; this.flutY = null; this.kara = null; this.geleit = null; this.eingepackt = false; this.raupeDa = false; this.naechste = null; this.stellen = null; this.punkte = 0; return alt.beginne.apply(this, a); },
    daheim(a) { const l = a.last, w = l ? l.wert : 0; const r = alt.daheim.call(this, a); if (l) { if (this.nr === 15 && l === FUTTER.kirsche) this.schatz++; if (this.nr === 16) this.punkte += w; if (this.nr === 17 && l === FUTTER.findling) { this.larven++; if (this.larven % 5 === 0) this.neueAmeise(); } } return r; },
    lagere(art, n, x, y) { if (this.nr === 16) this.punkte += n; if (this.nr === 15 && art === 'eiweiss' && n >= FUTTER.raupe.wert) this.raupeDa = true; return alt.lagere.call(this, art, n, x, y); },
    zurKarawane(l) { l = l.filter(a => !a.tot && a.st !== 'trag'); for (const a of l) { a.tr = null; a.neu = null; a.foe = null; a.befehl = false; a.last = null; a.vorher = a.gerufen = null; a.st = 'geleit'; this.geleit.add(a); } if (l.length) { this.marke(this.kara.x, this.kara.y, '#8fbf2a'); Ton.spiel('los'); Anzeige.meldung(`${l.length} ${l.length === 1 ? 'Ameise begleitet' : 'Ameisen begleiten'} jetzt die Karawane.`, false, 3); } this.abwaehlen(); return null; },
    anKarawane(x, y) { return this.nr === 18 && this.kara && !this.kara.fertig && Math.hypot(x - this.kara.x, y - this.kara.y) < Math.max(90, 46 / cam.z); },
    ordne(l, z, danach) { if (this.geleit && !this.kara.fertig) { if (!z.foe && !z.ort && !z.posten && this.anKarawane(z.x, z.y)) return this.zurKarawane(l); if (!z.foe) for (const a of l) this.geleit.delete(a); } return alt.ordne.call(this, l, z, danach); },
    heimRufen(l) { if (this.geleit) for (const a of l) this.geleit.delete(a); return alt.heim.call(this, l); },
    /* Tipp auf die Karawane ohne Auswahl: bis zu sechs freie Ameisen gehen mit */
    tipp(px, py, ...r) { if (this.nr === 18 && !this.modus && !this.sel.size) { const [x, y] = welt(px, py); if (this.anKarawane(x, y) && !this.gegnerBei(x, y)) { const l = this.ameisen.filter(a => a.st === 'nest').sort((a, b) => (a.k === 'arb') - (b.k === 'arb')).slice(0, 6); if (l.length) return void this.zurKarawane(l); Ton.spiel('nein'); return void Anzeige.meldung('Im Nest ist gerade niemand frei. Legt Eier oder ruft eine Gruppe zurück.', false, 5); } } return alt.tipp.call(this, px, py, ...r); }
  });
}

/* ---------- Zeichnen ---------- */
Object.assign(Szenerie, {
  netze: {},
  /* 3D: Decke, Wasser, Igel, Karawane. sc = Szene, T = three.js */
  buehne(G, S3, sc, T, hoehe, dt) {
    const N = this.netze, H = (x, y) => Math.max(0, hoehe(x, y)), zeig = (k, an, neu) => { if (an && !N[k]) { N[k] = neu(); sc.add(N[k]); } if (N[k]) N[k].visible = !!an; return an ? N[k] : null; };
    zeig('decke', G.nr === 16 && !G.eingepackt, () => { const c = document.createElement('canvas'); c.width = c.height = 128; const p = c.getContext('2d'); p.fillStyle = '#f7ead8'; p.fillRect(0, 0, 128, 128); p.fillStyle = 'rgba(206,52,44,.55)'; p.fillRect(0, 0, 64, 128); p.fillRect(0, 0, 128, 64); p.strokeStyle = 'rgba(120,20,20,.12)'; for (let i = 0; i < 128; i += 4) { p.beginPath(); p.moveTo(i, 0); p.lineTo(i, 128); p.moveTo(0, i); p.lineTo(128, i); p.stroke(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.repeat.set(8, 6.6); const g2 = new T.PlaneGeometry(DECKE.w, DECKE.h, 44, 36).rotateX(-Math.PI / 2), a = g2.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i) + DECKE.x + DECKE.w / 2, y = a.getZ(i) + DECKE.y + DECKE.h / 2; a.setY(i, H(x, y) + 2.6 + Math.sin(x / 61) * Math.sin(y / 47) * 1.1); } g2.computeVertexNormals(); const m = new T.Mesh(g2, new T.MeshLambertMaterial({ map: t, side: T.DoubleSide })); m.position.set(DECKE.x + DECKE.w / 2, 0, DECKE.y + DECKE.h / 2); m.receiveShadow = true; return m; });
    const w = zeig('wasser', G.nr === 17 && G.flutY !== null, () => { const B = G.W + 3200, g2 = new T.PlaneGeometry(B, 2600, 90, 40).rotateX(-Math.PI / 2); g2.translate(0, 0, 1300); const m = new T.Mesh(g2, new T.MeshPhongMaterial({ color: '#4f8fb0', specular: '#4a6a7c', shininess: 26, transparent: true, opacity: .84 })); m.userData.P = g2.attributes.position.array.slice(); return m; });
    if (w) { w.position.set(G.W / 2, 0, G.flutY); const a = w.geometry.attributes.position, P = w.userData.P; for (let i = 0; i < a.count; i++) { const x = P[i * 3], z = P[i * 3 + 2]; a.setY(i, 5.5 + Math.sin(x / 70 + uhr * 1.6) * 1.3 + Math.sin(z / 50 - uhr * 1.9) * 1.2 - (z < 1 ? 6 : 0)); if (z < 1) a.setZ(i, Math.sin(x / 90 + uhr * .8) * 13 + Math.sin(x / 37 - uhr * 1.1) * 6); } a.needsUpdate = true; w.geometry.computeVertexNormals(); }
    if (G.igel) { const I = G.igel, wach = I.wach > 0; if (!wach) S3.erdhaufen.setze(I.x + 6, H(I.x, I.y), I.y + 4, .6, 1.7); S3.igel.setze(I.x, H(I.x, I.y) + (wach ? 0 : 6), I.y, I.a, wach ? 1 : .97 + Math.sin(uhr * 1.5) * .025, wach ? uhr * 5 : 1.57); }
    for (const o of G.stellen || []) if (G.nr === 17 && lebt(o)) for (let i = 1; i < Math.min(12, Math.ceil(o.n / 3)); i++) { const w = i * 2.4, r = 13 + Math.sqrt(i) * 11, x = o.x + Math.cos(w) * r, y = o.y + Math.sin(w) * r * .8; S3.larve.setze(x, H(x, y), y, w * 1.7, .72 + (i % 3) * .1); }
    for (const q of G.faellt || []) S3[q.art].setze(q.x, H(q.x, q.y) + q.t * q.t * 420, q.y, q.t * 3, 1);
    if (G.kara && !G.kara.fertig) { const K = G.kara; for (let i = 0; i < 10; i++) { const p = K.pts[clamp(Math.round((K.s - i * 19) / 8), 0, K.pts.length - 1)], q = K.pts[clamp(Math.round((K.s - i * 19) / 8) + 2, 0, K.pts.length - 1)], frueh = Math.max(0, i * 19 - K.s), x = p[0] - frueh, y = p[1] + (frueh ? Math.sin(i * 2) * 8 : 0), a = frueh ? 0 : Math.atan2(q[1] - p[1], q[0] - p[0]), h = H(x, y); S3.ameise.setze(x, h, y, a, 1.05, K.ph * 3 + i); if (i < K.n) S3.laus.setze(x + Math.cos(a) * 13, h + 8, y + Math.sin(a) * 13, a, 1.05); } }
  },
  schilder(G) {
    const text = (t, x, y, f, gr = 17) => { g.font = `400 ${gr}px Lilita, sans-serif`; g.textAlign = 'center'; g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = '#fffdf4'; g.strokeText(t, x, y); g.fillStyle = f; g.fillText(t, x, y); }, kreis = (x, y, r, f, b = 2) => { g.strokeStyle = f; g.lineWidth = b; g.setLineDash([9, 8]); g.beginPath(); for (let i = 0; i <= 56; i++) { const p = schirm(x + Math.cos(i / 56 * TAU) * r, y + Math.sin(i / 56 * TAU) * r, 3); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); g.setLineDash([]); };
    if (G.igel) { const I = G.igel, L = G.def.zahl(), laut = I.n > L, p = schirm(I.x, I.y, 128), wach = I.wach > 0; if (!wach) kreis(I.x, I.y, IGEL_R, laut ? 'rgba(200,30,16,.8)' : 'rgba(255,253,244,.6)', laut ? 3 : 2); if (p[2] < 1) { if (wach) text('Wach!', p[0], p[1] - 12, '#b3261e', 22); else { for (let i = 0; i < 3; i++) { const u = (uhr * .35 + i / 3) % 1; g.globalAlpha = 1 - u; text('z', p[0] + 34 + u * 26 + i * 3, p[1] - 14 - u * 40, '#4a5a8a', 14 + u * 10); } g.globalAlpha = 1; const b = 96, x = p[0] - b / 2, y = p[1] + 2; g.fillStyle = '#2b1a17'; g.beginPath(); g.roundRect(x - 3, y - 3, b + 6, 15, 7); g.fill(); g.fillStyle = '#fff2d8'; g.beginPath(); g.roundRect(x, y, b, 9, 5); g.fill(); if (I.laerm > 1) { g.fillStyle = I.laerm > 60 ? '#d8321e' : I.laerm > 30 ? '#f0a02c' : '#7fb52e'; g.beginPath(); g.roundRect(x, y, Math.max(9, b * I.laerm / 100), 9, 5); g.fill(); } text(`${I.n} von ${L}`, p[0], y - 9, laut ? '#b3261e' : '#2f6b1e', 17); } } }
    for (const q of G.faellt || []) { const p = schirm(q.x, q.y); g.fillStyle = `rgba(30,16,8,${.45 - q.t * .2})`; oval(g, p[0], p[1], (54 - q.t * 14) * cam.z, (40 - q.t * 10) * cam.z); }
    if (G.nr === 17 && G.naechste) for (const o of G.stellen) { if (!lebt(o)) continue; const p = schirm(o.x, o.y, 54), s = Math.max(0, Math.round((G.flutY - 14 - o.y) / JE(3.8, 4.6, 5.4))); if (p[2] < 1) text(`${Math.ceil(o.n)} Larven, noch ${s} s`, p[0], p[1], s < 45 ? '#b3261e' : '#1d4f77', 16); }
    if (G.kara && !G.kara.fertig) { const K = G.kara, n = G.def.noetig(), p = schirm(K.x, K.y, 50); kreis(K.x, K.y, 92, K.geht ? 'rgba(140,200,60,.9)' : 'rgba(255,170,40,.95)', 3); if (p[2] < 1) { text(`${K.n} Läuse`, p[0], p[1] - 20, '#4c7a14', 18); if (!K.geht) text(K.feind ? 'Feind!' : `Begleiter: ${K.da} von ${n}`, p[0], p[1], '#b3261e', 17); } }
    if (G.d3) return; /* Ersatz ohne 3D */
    if (G.igel) { const p = schirm(G.igel.x, G.igel.y), k = cam.z; g.fillStyle = '#5a4332'; oval(g, p[0], p[1], 92 * k, 66 * k); g.fillStyle = '#d9b48c'; oval(g, p[0] + Math.cos(G.igel.a) * 86 * k, p[1] + Math.sin(G.igel.a) * 86 * k, 34 * k, 26 * k); }
    if (G.flutY !== null && G.nr === 17) { const a = schirm(-400, G.flutY), b = schirm(G.W + 400, G.H + 900); g.fillStyle = 'rgba(70,130,165,.72)'; g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); }
    if (G.kara && !G.kara.fertig) for (let i = 0; i < 10; i++) { const q = G.kara.pts[clamp(Math.round((G.kara.s - i * 19) / 8), 0, G.kara.pts.length - 1)], p = schirm(q[0], q[1]); g.fillStyle = '#2a1812'; oval(g, p[0], p[1], 8 * cam.z, 5 * cam.z); if (i < G.kara.n) { g.fillStyle = '#b4dc46'; oval(g, p[0] + 9 * cam.z, p[1], 7 * cam.z, 6 * cam.z); } }
  }
});
{ const m = Szenerie.male, mi = Szenerie.mini; Szenerie.male = function (G) { m.call(this, G); this.schilder(G); };
  Szenerie.mini = function (G, c, k) { mi.call(this, G, c, k); const punkt = (x, y, f, r = 4) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(x * k, y * k, r + 1.2, 0, TAU); c.fill(); c.fillStyle = f; c.beginPath(); c.arc(x * k, y * k, r, 0, TAU); c.fill(); }; if (G.nr === 16 && !G.eingepackt) { c.fillStyle = 'rgba(222,90,80,.4)'; c.fillRect(DECKE.x * k, DECKE.y * k, DECKE.w * k, DECKE.h * k); } if (G.nr === 17 && G.flutY !== null) { c.fillStyle = 'rgba(70,140,190,.8)'; c.fillRect(0, G.flutY * k, 200, 200); } if (G.igel) punkt(G.igel.x, G.igel.y, G.igel.wach > 0 ? '#d8321e' : '#6b4a2e', 5); if (G.kara && !G.kara.fertig) punkt(G.kara.x, G.kara.y, '#7fb52e', 4.5); }; }
