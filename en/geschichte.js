/* Erzeugt aus geschichte.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* ================= Geschichte: Figuren, Gespräche und die neuen Missionen 10 bis 14 =================
   Neue Missionen laufen auf dem Kern des Freien Spiels (Zeitalter, Düfte, Heer, unerforschte Wiese). Jede beschreibt nur ihre Karte, ihren Start,
   ihre Ziele und ein Drehbuch: { wenn(G), tun(G) } – jede Szene passiert genau einmal. „G“ ist immer M2. */
const FIGUR = {
  amara: { t: 'Queen Amara', bild: 'ratgeberin', hoch: 1.25 }, pip: { t: 'Pip the Scout', bild: 'pip', hoch: 1.5 },
  grimma: { t: 'Grimma the Old Fighter', bild: 'grimma', hoch: .85 }, rufa: { t: 'Queen Rufa', bild: 'rufa', hoch: .95 }, silva: { t: 'Silva the Weaver Ant', bild: 'silva', hoch: 1.35 }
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
    e.querySelector('.weiter').textContent = this.i < this.liste.length - 1 ? 'Next' : 'Go'; e.classList.remove('neu'); void e.offsetWidth; e.classList.add('neu'); Ton.spiel('tipp'); this.sprich(t, f);
  },
  sprich(t, f) { try { speechSynthesis.cancel(); if (!stand.stimme) return; const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = .95; u.pitch = f.hoch; speechSynthesis.speak(u); } catch (e) { /* egal */ } },
  weiter() { if (!this.offen || performance.now() - this.seit < 250) return; if (++this.i < this.liste.length) return this.male(); this.zu(); },
  zu(still) { if (!this.offen) return; this.offen = false; try { speechSynthesis.cancel(); } catch (e) { /* egal */ } $('#rede').hidden = true; $('#spiel').classList.remove('redet'); fensterOffen = !$('#fenster').hidden; pause = this.warPause; const f = this.danach; this.danach = null; if (f && !still) f(); }
};
{
  const e = document.createElement('div'); e.id = 'rede'; e.hidden = true; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Conversation'); e.innerHTML = '<div class="kasten"><div class="figur"><img alt=""></div><div class="worte"><b></b><p aria-live="polite"></p></div><div class="fuss"><button type="button" class="stimme" aria-label="Read aloud"></button><span class="punkte"></span><button type="button" class="leise">Skip</button><button type="button" class="haupt weiter"></button></div></div>'; document.body.append(e);
  const st = e.querySelector('.stimme'), bild = () => { st.innerHTML = stand.stimme ? ICON.an : ICON.aus; st.setAttribute('aria-pressed', !!stand.stimme); st.title = stand.stimme ? 'Voice on' : 'Voice off'; }; bild(); if (!('speechSynthesis' in window)) st.hidden = true;
  st.addEventListener('click', q => { q.stopPropagation(); stand.stimme = !stand.stimme; sichern(); bild(); const [w, t] = Rede.liste[Rede.i]; Rede.sprich(t, FIGUR[w]); }); e.querySelector('.leise').addEventListener('click', q => { q.stopPropagation(); Rede.zu(); }); e.addEventListener('click', () => { Ton.start(); Rede.weiter(); });
  addEventListener('keydown', q => { if (!Rede.offen) return; q.stopImmediatePropagation(); if (q.key === 'Escape') Rede.zu(); else if (q.key === 'Enter' || q.key === ' ' || q.key === 'ArrowRight') { q.preventDefault(); if (!q.repeat) Rede.weiter(); } }, true);
  const alt = menue; menue = function () { Rede.zu(true); alt(); }; const st0 = starte; starte = function (...a) { Rede.zu(true); return st0(...a); };
}

/* ---------- Neue Lesekarten ---------- */
Object.assign(KARTEN, {
  ameisenloewe: { t: 'The Lion in the Sand', x: 'The antlion is the larva of a winged insect. It digs a funnel in dry sand and hides at the very bottom. When an ant slips in, it throws sand at her. Then it grabs her with its pincers.', regel: 'Put stop scent on the funnel, then your roads go around it. Attacking is only worth it when the lion is tired.', mehr: 'The antlion later turns into a delicate insect with four long wings. It looks a bit like a dragonfly and flies at dusk.' },
  maulwurf: { t: 'A Quake under the Meadow', x: 'The mole digs long tunnels under the meadow. It pushes the soil up, and that makes molehills. It likes earthworms best of all. It can hardly see, but its nose senses every little movement.', regel: 'When the ground shakes, tap the shadow. Then your ants run away. Afterwards an earthworm often comes out.', mehr: 'Earthworms sense the trembling of a digging mole and flee upwards. Researchers have studied this closely in North America. In Germany, moles are protected.' },
  frieden: { t: 'War and Peace', x: 'Ant colonies often argue about their borders. Some species rarely really fight. Honeypot ants stand on tall legs and show how big and how many they are. The smaller colony then backs off.', regel: 'At the end of “Rufa’s Castle” you decide: drive her out or make peace? Both are allowed.', mehr: 'In some ant species many nests even work together peacefully. This is called a supercolony.' }
});

/* ---------- Gespräche vor den ersten acht Missionen ---------- */
const VORREDE = {
  1: [['amara', 'My daughters, you have hatched! Eight little ants, that is a start.'], ['amara', 'The world is waiting outside. Bring food home, then there will be more of us.']],
  3: [['pip', 'Queen! I’ve found cows! Tiny green cows!'], ['amara', 'Those are aphids, Pip. They give sweet honeydew.'], ['grimma', 'And where it is sweet, ladybirds are never far away. Post guards.']],
  5: [['grimma', 'Red ants on the stone path. I know them. They haven’t come to play.'], ['pip', 'Maybe they just want to say hello?'], ['grimma', 'With open jaws?']],
  6: [['amara', 'Today is a big day. Young queens are getting wings and leaving us.'], ['pip', 'Just like you back then?'], ['amara', 'Just like me back then. Bring them safely to the launch site.']],
  7: [['amara', 'The nights are getting cold. We need stores for the whole winter.'], ['grimma', 'And that woodpecker has been circling above us all day.'], ['pip', 'One last adventure. Then it’s cuddle time!']]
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
    verloren() { const v = def.verloren && !Rede.offen && def.verloren(this); if (v) return v; if (this.nestHp <= 0) return 'Strange ants have captured your nest. Tip: build acid mounds and always keep a few fighter ants at home.'; return this.ameisen.length < 3 && !this.brutZahl() ? def.pech : ''; },
    hinweis() { return def.hinweis ? def.hinweis(this) : ''; }, sieg() { return def.sieg(this); }, verlassen() {} };
  delete F.ende; BAUBAR[nr] = def.bauen; MISSIONEN[nr] = { t: def.t, x: def.x, karten: def.karten, neu: def.karten[0] }; VORREDE[nr] = def.vorrede;
}
const STEIN = (x, y, r, art = 'stein') => ({ art, x, y, r });

/* ================= Ins Unbekannte: drei vermisste Kundschafterinnen im Dunkeln finden ================= */
mission(10, {
  t: 'Into the Unknown', x: 'Three scouts have not come home. The meadow is dark and huge. Find them before the spiders do.', karten: ['kundschafterin', 'wasser', 'sanitaeter', 'spinne'], land: 'wiese', dunkel: true, bach: [[1040, -70], [980, 330], [1050, 720], [1070, 1130], [1010, 1480], [1060, 1970]], W: 2700, H: 1900, nest: { x: 430, y: 1430 }, bauen: ['stube', 'vorrat', 'zweig'], zeit: 420,
  hind: [STEIN(900, 1230, 70), STEIN(1250, 900, 95, 'pfuetze'), STEIN(1780, 1420, 78), STEIN(760, 720, 64), STEIN(2080, 760, 72), STEIN(1500, 1650, 60), STEIN(2300, 1500, 90, 'pfuetze')], frei: [[1180, 1560, 60], [1420, 480, 60], [2330, 1080, 60]],
  tipp: 'Tap the dark meadow. Then a scout goes there.', pech: 'There is nobody left to search. Tip: send at least ten ants at once against the spider.',
  vorrede: [['amara', 'Three of our scouts are missing. Pip, Lini and Tara. Since last night.'], ['grimma', 'Nobody knows the meadow out there. Don’t send everyone at once.'], ['amara', 'Their scent is still in the air. The small map shows where we think they are.']],
  start(f) {
    f('beere', 640, 1300, 3); f('fliege', 520, 1640, 3); f('kirsche', 780, 1560, 50); f('fliege', 1000, 1420, 2); f('raupe', 1640, 1120, 1); f('beere', 1500, 700, 3); f('apfel', 2140, 1180, 60); f('kaefer', 1150, 640, 2); this.gegner.push(this.neuerGegner('spinne', 1520, 600)); this.gefunden = 0;
    this.vermisst = [{ x: 1180, y: 1560, n: 'Pip' }]; this.heimweg = []; return { volk: 14, zucker: 45, eiweiss: 16, stufe: 1 };
  },
  ziele: G => { const heim = G.heimweg.filter(a => a.tot || (a.heimDa = a.heimDa || Math.hypot(a.x - G.nest.x, a.y - G.nest.y) < 90)).length; return [[`Find the missing ants (${G.gefunden} of 3)`, G.gefunden >= 3], [`Bring all three home (${heim})`, G.gefunden >= 3 && heim >= 3], ...(G.jaeger ? [['Fight off the wolf spider', G.jaeger.hp <= 0 || !G.gegner.includes(G.jaeger)]] : [])]; },
  takt(G) { for (const v of G.vermisst) if (!v.da && GE.da(G, v.x, v.y, 170)) { v.da = true; G.gefunden++; G.neueAmeise(); const a = G.ameisen.at(-1); a.x = v.x; a.y = v.y; G.geheHeim(a); G.heimweg.push(a); Ton.spiel('sieg'); G.texte.push({ x: v.x, y: v.y - 30, t: 2, s: `${v.n} found!`, f: '#2f9a2f' }); const w = { Pip: { x: 1420, y: 480, n: 'Lini' }, Lini: { x: 2330, y: 1080, n: 'Tara' } }[v.n]; if (w) G.vermisst.push(w); else { const f = G.jaeger = G.neuerGegner('wolfsspinne', clamp(v.x - 330, 80, G.W - 80), v.y + 260); f.hp = f.max = JAGD.wolfsspinne.hp * S().gegnerHp; f.st = 'frei'; f.alter = 113; f.folgt = a; f.schlau = function (q) { const z = q.folgt && !q.folgt.tot && q.folgt.st !== 'nest' ? q.folgt : this.nest; return [z.x, z.y, q.n0 ? 34 : 58]; }; G.gegner.push(f); } if (v.n === 'Lini') Gelaende.regen(G); Rede.zeig(GEFUNDEN[v.n]); break; } },
  skript: [{ wenn: G => G.t > 40 && !G.gefunden && !G.erst.kund, tun: () => Rede.zeig([['grimma', 'Waiting won’t bring anyone home. Tap a dark spot, then one of us goes there and has a look.']]) }],
  hinweis: G => G.vermisst.some(v => !v.da && Sicht.offen(G, v.x, v.y)) ? 'There is one of the missing ants! Tap the purple sign, then somebody will fetch her.' : G.gefunden < 3 ? 'The question marks on the small map show where you can search.' : '',
  sieg: G => ['All Back Home!', `Pip, Lini and Tara are home. And now you know a big part of the meadow.`, [`No more than 3 ants lost (${G.verloren})`, G.verloren <= 3]]
});
const GEFUNDEN = {
  Pip: [['pip', 'Finally! I did NOT get lost. I just didn’t know where everything else was.'], ['pip', 'I’m Pip. I find everything! Except sometimes the way home. Lini wanted to go northeast, to the flowers.']],
  Lini: [['pip', 'Lini! You’re alive! And why are you whispering?'], ['grimma', 'Because a jumping spider lives here, you crumb. Go back quietly.'], ['pip', 'Lini says Tara went even further. To the east, after the smell of apple.'], ['pip', 'And now it’s starting to rain too. Did you know that the ditch is a stream?']],
  Tara: [['pip', 'Tara is sitting on half an apple and won’t leave. I can understand her.'], ['grimma', 'Quiet! Something is creeping about. A wolf spider! It is following Tara’s scent all the way to our home.'], ['grimma', 'Run, Tara! Everyone else: to the nest and open your jaws. Sixteen of us can do it.']]
};

/* ================= Der Sandtrichter: Ameisenlöwen am Weg zum süßen Obst ================= */
const LOEWE_R = 118;
function loewe(G, x, y) {
  const f = G.neuerGegner('loewe', x, y); f.hp = f.max = 70 * S().gegnerHp; f.alt = f.hp; f.reich = 46; f.wurf = 0; f.takt2 = 2 + Math.random() * 2; f.muede = 0; G.trichter.push(f.loch = { x, y }); G.gegner.push(f);
  f.schlau = function (q, dt) {
    q.cd = 9; /* er beißt nur im Trichter */ if (q.muede <= 0 && q.hp < q.alt) q.hp = Math.min(q.alt, q.hp + (q.alt - q.hp) * .8); q.alt = q.hp;
    if (q.hp <= 0) { q.hp = -1; q.flucht = true; this.trichter = this.trichter.filter(l => l !== q.loch); this.loewenWeg = (this.loewenWeg || 0) + 1; this.orte.push({ art: 'larve', x: q.x, y: q.y, n: 2, d: FUTTER.larve }); Ton.spiel('sieg'); Anzeige.meldung('The antlion is defeated! The way is clear.', false, 6); return [q.x, q.y, 0]; }
    const drin = this.ameisen.filter(a => !a.tot && a.st !== 'nest' && Math.abs(a.x - q.x) < LOEWE_R && Math.hypot(a.x - q.x, a.y - q.y) < LOEWE_R); if (q.muede > 0) { if ((q.muede -= dt) <= 0) this.texte.push({ x: q.x, y: q.y - 40, t: 1.2, s: 'Awake again!', f: '#b3261e' }); return [q.x, q.y, 0]; }
    for (const a of drin) { const dx = q.x - a.x, dy = q.y - a.y, d = Math.hypot(dx, dy) || 1, k = (a.rutsch > 0 ? 150 : a.st === 'kampf' ? 0 : 62) * dt; if (a.rutsch > 0) a.rutsch -= dt; a.x += dx / d * Math.min(k, d); a.y += dy / d * Math.min(k, d); }
    if (drin.length && (q.takt2 -= dt) <= 0) {
      q.takt2 = 1.7 * S().gegnerTakt; q.wurf++; q.zeigt = .5; const nah = drin.sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y)), z = nah[0]; for (const a of nah.slice(0, 4)) { a.rutsch = .5; this.strahlen.push({ x: q.x, y: q.y, h: 8, zx: a.x, zy: a.y, t: .32, sand: 1 }); }
      if (Math.hypot(z.x - q.x, z.y - q.y) < 60) { Szenen.biss(q); if (z.k === 'arb') { z.tot = true; Szenen.faellt(this, z.x, z.y, z.a, 'ameise', { wie: 'sink', zx: q.x, zy: q.y }); this.verloren++; this.texte.push({ x: z.x, y: z.y, t: 1, s: '✕', f: '#b3261e' }); if (z.st === 'trag') for (const l of this.lasten) if (l.a.includes(z)) { l.a = l.a.filter(a => a !== z); if (!l.a.length) l.fertig = true; } } else z.l -= 45 * this.werte(z.k).haut; if (z.l <= 0 && !z.tot) Sani.stirbt(this, z); Ton.vor('biss', q.x, q.y); }
      if (q.wurf >= 4) { q.wurf = 0; q.muede = 8; q.alt = q.hp; this.texte.push({ x: q.x, y: q.y - 40, t: 1.6, s: 'It’s tired: now!', f: '#2f9a2f' }); if (!this.erst.muede) { this.erst.muede = 1; Anzeige.meldung('The antlion is tired! For eight seconds you can really hit it.', false, 6); } }
    }
    return [q.x, q.y, 0];
  }; return f;
}
GEGNERTEXT.loewe = ['Antlion', 'It sits deep in the sand and throws you down. After four throws it is tired. Then your bites really work. Send at least twelve fighters.'];
mission(11, {
  t: 'The Sand Funnel', x: 'Behind the sand lies the sweetest fruit in the whole meadow. But something with big pincers lives in the sand.', karten: ['ameisenloewe', 'stoppduft', 'duft', 'laeuse'], land: 'misch', W: 2600, H: 1700, nest: { x: 430, y: 860 }, bauen: ['stube', 'vorrat', 'zweig', 'stall', 'soldat', 'heil'], zeit: 780,
  hind: [STEIN(1180, 560, 92), STEIN(1210, 1180, 88), STEIN(1660, 420, 70), STEIN(1700, 1330, 84), STEIN(820, 380, 60), STEIN(800, 1330, 95, 'pfuetze'), STEIN(2180, 480, 66)], frei: [[1200, 870, 130], [1620, 860, 130], [2120, 900, 110]],
  tipp: 'Send ants to the fruit and watch what happens at the sand.', pech: 'The antlion caught too many. Tip: under “Build”, put a stop scent on every funnel.',
  vorrede: [['pip', 'Fruit! A whole mountain of fruit! Just straight ahead, over the lovely soft sand.'], ['grimma', 'Soft sand? Pip, how many of us have already walked there?'], ['pip', 'Lots! It’s just that nobody has come back.']],
  start(f) { f('apfel', 2130, 880, 260); f('laeuse', 2280, 1180, 5); f('fliege', 640, 680, 3); f('krumen', 610, 1080, 3); f('fliege', 980, 820, 2); f('raupe', 700, 520, 1); f('kaefer', 2000, 1400, 2); f('eis', 560, 1300, 40); this.obst = this.orte[0]; this.obst0 = 260; loewe(this, 1205, 870); loewe(this, 1640, 860); this.loewenWeg = 0; return { volk: 20, zucker: 60, eiweiss: 24, stufe: 2 }; },
  ziele: G => { const n = Math.round(G.obst0 - Math.max(0, G.obst.n)), z = { entdecker: 70, normal: 110, meister: 150 }[stand.stufe]; return [[`Fetch ${z} pieces of fruit (${Math.min(n, z)})`, n >= z], [`Defeat both antlions (${G.loewenWeg} of 2)`, G.loewenWeg >= 2]]; },
  skript: [
    { wenn: G => G.verloren >= 1, tun: () => Rede.zeig([['grimma', 'An antlion! It throws sand until we slip in.'], ['grimma', 'Tap “Build” and then “Stop”. Put the stop scent right on the funnel. Then our road goes around it.']]) },
    { wenn: G => G.obst0 - G.obst.n >= 25, tun: () => Rede.zeig([['pip', 'It tastes of summer! But the two lions are still sitting there.'], ['grimma', 'Then we’ll get them out. Build a soldier chamber. When a lion is tired, we strike.']]) },
    { wenn: G => G.loewenWeg === 1, tun: () => Rede.zeig([['pip', 'One less! Did you know that a lion like this turns into an animal with wings one day?'], ['grimma', 'Not this one.']]) }],
  hinweis: G => G.trichter.length && !G.duefte.length ? 'Put stop scent on the funnel: “Build”, then “Stop”.' : '',
  sieg: G => ['The Way Is Clear!', `No more sand slides, and the nest smells of fruit.`, [`No more than 12 ants lost (${G.verloren})`, G.verloren <= 12]]
});

/* ================= Überfall im Morgengrauen: Rufas Kriegerinnen kommen in fünf Wellen ================= */
mission(12, {
  t: 'Raid at Dawn', x: 'A strange queen wants your meadow. Her warriors are coming from all sides. Hold out until the sun is high.', karten: ['alarmduft', 'kampfameisen', 'saeure', 'bauten'], land: 'wiese', W: 2700, H: 1900, nest: { x: 1350, y: 950 }, bauen: ['stube', 'vorrat', 'zweig', 'stall', 'soldat', 'turm', 'heil'], stern2: G => [`No more than 20 ants lost (${G.verloren})`, G.verloren <= 20],
  hind: [STEIN(980, 700, 74), STEIN(1740, 690, 82), STEIN(950, 1250, 66), STEIN(1800, 1230, 90, 'pfuetze'), STEIN(1350, 520, 60), STEIN(560, 950, 70), STEIN(2150, 980, 72)],
  tipp: 'Build a soldier chamber and acid mounds. They are coming soon!', pech: 'Your colony has become too small. Tip: raise fighter ants right from the start.',
  vorrede: [['rufa', 'You there, in that little heap of crumbs! I am Queen Rufa. From today this meadow is mine.'], ['amara', 'We live here. The meadow is big enough for two colonies.'], ['rufa', 'For two? I don’t do things by halves. By the time the sun is high, you’ll be gone.'], ['grimma', 'She comes in waves, the reds always do. Build acid mounds, raise fighter ants. And use the alarm scent when it gets tight.']],
  start(f) { f('eis', 1560, 1130, 70); f('beere', 1120, 860, 4); f('fliege', 1180, 1130, 4); f('fliege', 1580, 820, 4); f('laeuse', 1080, 1080, 6); f('kaefer', 1350, 1290, 2); f('raupe', 1000, 960, 1); f('apfel', 1700, 1000, 80); const q = this.wellenVolk = ['Rufa’s Warriors', 'Rufa’s Warriors', 'Rufa’s Bodyguard'].map((t, i) => GE.volk(t, [40, 2660, 1350][i], [420, 1500, 1860][i])); q[3] = GE.volk('Rufa’s Warriors', 2660, 300); this.welleN = 0; return { volk: 22, zucker: 110, eiweiss: 60, stufe: 2 }; },
  WELLEN: [[85, 0, [6, 1, 0]], [165, 1, [8, 4, 2]], [245, 3, [8, 6, 4]], [330, 0, [10, 8, 4]], [332, 1, [8, 5, 3]], [430, 2, [8, 16, 9]]],
  takt(G) { const W = G.def.WELLEN, w = W[G.welleN]; if (w && G.t >= w[0]) { G.welleN++; const k = G.wellenVolk[w[1]]; GE.welle(G, k, w[2]); Anzeige.meldung(G.welleN === 6 ? 'Rufa’s bodyguard is coming from the south! Everyone to the nest!' : `Wave ${Math.min(G.welleN, 4)}: they are coming from the ${['northwest', 'southeast', 'south', 'northeast'][w[1]]}!`, true, 6); } },
  ziele: G => [[`Fight off waves (${G.welleN >= 6 ? 5 : Math.min(G.welleN, 4)} of 5)`, G.welleN >= 6 && !G.gegner.some(f => f.ki)]],
  zeilen: G => { const w = G.def.WELLEN[G.welleN]; return [[w ? `Next wave in ${Math.max(0, Math.ceil(w[0] - G.t))} s` : 'This is the last wave!', false], [`Your nest: ${Math.ceil(G.nestHp / 11)}%`, G.nestHp >= 770]]; },
  skript: [
    { wenn: G => G.welleN >= 1 && G.t > 125 && !G.gegner.some(f => f.ki), tun: () => Rede.zeig([['rufa', 'That was only my breakfast. Lunch is coming right up.'], ['pip', 'She eats very often, doesn’t she?']]) },
    { wenn: G => G.welleN >= 3 && G.t > 295, tun: () => Rede.zeig([['grimma', 'Now they are coming from two sides. Split up your fighters, or bring everyone close to the nest.']]) },
    { wenn: G => G.welleN >= 5 && G.t > 400, tun: () => Rede.zeig([['rufa', 'Enough playing. Bodyguard, forward!'], ['amara', 'Stick together, children. The sun is almost at the top.']]) }],
  sieg: G => ['The Sun Is High!', 'Rufa’s warriors are leaving. “We’ll meet again,” she calls. And you know she means it.', [`Nest above 70% (${Math.ceil(G.nestHp / 11)}%)`, G.nestHp >= 770]]
});

/* ================= Das Beben: Ein Maulwurf gräbt unter der Wiese ================= */
GEGNERTEXT.maulwurf = ['Mole', 'It is huge but can hardly see. Send all your fighters and bite its nose. Tap the shadows when the ground shakes.'];
mission(13, {
  t: 'The Quake', x: 'The ground is shaking, and heaps of soil are growing everywhere. Something big is digging under your roads.', karten: ['maulwurf', 'kasten', 'pflege', 'tragen'], land: 'wiese', W: 2500, H: 1800, nest: { x: 1250, y: 900 }, bauen: ['stube', 'vorrat', 'zweig', 'stall', 'soldat', 'turm', 'heil'], zeit: 480,
  hind: [STEIN(850, 620, 70), STEIN(1720, 1200, 78), STEIN(1690, 560, 66), STEIN(760, 1240, 86, 'pfuetze'), STEIN(1250, 420, 58)],
  tipp: 'When the ground shakes, tap the shadow quickly!', pech: 'The quake caught too many. Tip: tap the shadow as soon as it appears.',
  vorrede: [['pip', 'Did you feel that? The ground just had hiccups!'], ['grimma', 'That is a mole. It is looking for earthworms. It doesn’t care about us at all, and that is exactly what makes it dangerous.'], ['amara', 'Earthworms? One of them feeds half the colony. Maybe the quake has a good side after all.']],
  start(f) { f('kirsche', 1020, 780, 60); f('beere', 1480, 760, 4); f('fliege', 1060, 1090, 4); f('fliege', 1500, 1060, 3); f('laeuse', 960, 940, 6); f('apfel', 1900, 900, 80); f('kaefer', 1300, 1250, 2); this.wuermer = 0; this.bebT = 26; this.stossWar = null; return { volk: 28, zucker: 90, eiweiss: 40, stufe: 2 }; },
  takt(G, dt) {
    for (const l of G.lasten) if (l.art === 'regenwurm' && l.los && l.s < 40 && !l.gez) { l.gez = true; G.wuermer++; }
    if (G.stossWar && !G.stoss) { const s = G.stossWar; G.stossWar = null; G.erdhaufen.push({ x: s.x, y: s.y, t: 0 }); if (G.erdhaufen.length > 9) G.erdhaufen.shift(); if (!G.maul && G.wuermer + G.gegner.filter(f => f.art === 'regenwurm').length + G.orte.filter(o => o.art === 'regenwurm').length < 6) { const f = G.neuerGegner('regenwurm', s.x + 40, s.y + 30); f.hp = f.max = 50 * S().gegnerHp; f.st = 'frei'; f.alter = 60; G.gegner.push(f); if (!G.erst.wurm) { G.erst.wurm = 1; Anzeige.meldung('An earthworm is fleeing upwards! Attack it with twelve ants.', false, 7); } } } G.stossWar = G.stoss && G.stoss.von === 'erde' ? G.stoss : G.stossWar;
    for (const h of G.erdhaufen) h.t += dt; if ((G.bebT -= dt) <= 0 && !G.stoss) { G.bebT = (G.maul ? 9 : 30) * Math.sqrt(S().gegnerTakt); const l = G.ameisen.filter(a => a.st !== 'nest' && Math.hypot(a.x - G.nest.x, a.y - G.nest.y) > 170), a = G.maul ? G.maul : l[Math.floor(Math.random() * l.length)] || { x: G.nest.x + 260, y: G.nest.y - 160 }; G.neuerStoss(clamp(a.x + Math.random() * 60 - 30, 90, G.W - 90), clamp(a.y + Math.random() * 60 - 30, 90, G.H - 90), 92, 'erde', 3.2); }
  },
  ziele: G => { const z = { entdecker: 4, normal: 5, meister: 6 }[stand.stufe]; return [[`Carry ${z} earthworms home (${G.wuermer})`, G.wuermer >= z], ['Drive the mole away', !!G.maulWeg]]; },
  zeilen: G => [[`Your nest: ${Math.ceil(G.nestHp / 11)}%`, G.nestHp > 550]],
  skript: [
    { wenn: G => G.wuermer >= 2, tun: () => Rede.zeig([['pip', 'I’ve worked out how long it takes us to eat one worm. The answer is: yummy.'], ['grimma', 'The quake is getting closer to the nest. Raise fighter ants while you still can.']]) },
    { wenn: G => G.wuermer >= { entdecker: 4, normal: 5, meister: 6 }[stand.stufe], tun: G => { const w = Math.random() * TAU, x = clamp(G.nest.x + Math.cos(w) * 620, 120, G.W - 120), y = clamp(G.nest.y + Math.sin(w) * 560, 120, G.H - 120); maulwurf(G, x, y); GE.zeigauf(x, y); Rede.zeig([['pip', 'There! There it comes! It’s as big as … as … EVERYTHING!'], ['grimma', 'It wants to get to our nest, because it smells of worm. All fighters at the nose! That’s where it is sensitive.']]); } }],
  hinweis: G => G.maul ? 'Attack the mole with all your fighters. “Attack”, then tap it.' : '',
  sieg: G => ['Quiet in the Ground!', 'The mole prefers to dig somewhere else. Its loose soil is great for new chambers.', [`No more than 14 ants lost (${G.verloren})`, G.verloren <= 14]]
});
function maulwurf(G, x, y) {
  const f = G.neuerGegner('maulwurf', x, y); f.hp = f.max = 760 * S().gegnerHp; f.reich = 74; f.a = Math.atan2(G.nest.y - y, G.nest.x - x); f.tief = 1; G.erdhaufen.push({ x, y, t: 0 }); G.gegner.push(f); G.maul = f; G.bebT = 7;
  f.schlau = function (q, dt, kampf) {
    q.cd = 9; if (q.hp <= 0 && q.st !== 'weg') { q.hp = .01; q.st = 'weg'; this.maulWeg = true; this.maul = null; Ton.spiel('sieg'); Anzeige.meldung('The mole has had enough and digs itself away!', false, 6); } if (q.st === 'weg') { q.tief += dt * .7; if (q.tief >= 1) { q.hp = -1; q.flucht = true; } return [q.x, q.y, 0]; } q.tief = Math.max(0, q.tief - dt * .8);
    const N = this.nest, d = Math.hypot(q.x - N.x, q.y - N.y); if (d < 130) { this.nestHp -= 16 * dt * { entdecker: .5, normal: 1, meister: 1.4 }[stand.stufe]; return [q.x, q.y, 0]; } return [N.x, N.y, kampf > 20 ? 9 : 20];
  };
}

/* ================= Rufas Burg: zwei Außennester, dann die Burg, dann eine Entscheidung ================= */
mission(14, {
  t: 'Rufa’s Castle', x: 'Rufa has built a castle at the other end of the meadow. Two outer nests guard the way. This time you go to her.', karten: ['frieden', 'nachbarn', 'raubameise', 'alarmduft'], land: 'herbst', dunkel: true, bach: [[1130, -70], [1080, 480], [1130, 960], [1190, 1380], [1130, 1800], [1180, 2370]], regen: 150, W: 3500, H: 2300, nest: { x: 470, y: 1820 }, bauen: ['stube', 'vorrat', 'zweig', 'stall', 'soldat', 'turm', 'heil', 'festung'], zeit: 780,
  hind: [STEIN(1000, 1500, 80), STEIN(1500, 1900, 90, 'pfuetze'), STEIN(1380, 1100, 86), STEIN(2100, 1250, 90), STEIN(2500, 1750, 74), STEIN(2550, 760, 88, 'pfuetze'), STEIN(1900, 480, 70), STEIN(820, 950, 66), STEIN(2950, 1100, 72)], frei: [[2050, 1720, 110], [1500, 640, 110], [3020, 470, 130]],
  tipp: 'Build up your colony. Then go for Rufa’s outer nests first.', pech: 'Rufa was stronger this time. Tip: only attack an outer nest with at least 15 fighter ants.',
  vorrede: [['grimma', 'Rufa’s castle is far in the northeast. Two outer nests supply it. As long as they stand, nobody gets in.'], ['pip', 'I met someone on the way! She lives in a house of leaves and can’t stand Rufa either.'], ['amara', 'Good. We are not going because we are angry. We are going so that everyone can live in peace.']],
  start(f) {
    f('apfel', 700, 1650, 120); f('beere', 620, 2020, 5); f('fliege', 330, 1600, 5); f('fliege', 800, 1900, 4); f('laeuse', 380, 2050, 6); f('raupe', 980, 1780, 2); f('laeuse', 900, 1300, 6); f('apfel', 1250, 1560, 90); f('kaefer', 1250, 860, 3); f('raupe', 1700, 1500, 2); f('apfel', 2250, 900, 80); f('kaefer', 2700, 1350, 3);
    const k = { ...GE.volk('Rufa’s Colony', 3020, 470), volk: 46, heer: [12, 7], zucker: 260, eiweiss: 150, uhr: 2, angriff: 190, streifT: 120, kraft: { entdecker: 0, normal: 1, meister: 2 }[stand.stufe], stufe: 2, rasse: 'schnapp' }; this.ki = [k]; const n = this.neuerGegner('feindnest', k.x, k.y); n.hp = n.max = n.alt = { entdecker: 1300, normal: 2600, meister: 3600 }[stand.stufe]; n.ki = k; k.nest = n; this.gegner.push(n); this.aussen = [[2050, 1720], [1500, 640]].map(([x, y]) => { const z = this.f.zweig(this, k, x, y, 460); z.hp = z.max = { entdecker: 500, normal: 1000, meister: 1400 }[stand.stufe]; z.aussen = true; return z; }); k.zw = this.aussen[0]; k.zwT = 1e9; this.wahl = ''; this.aufgebot = null; this.sturm = false; return { volk: 26, zucker: 150, eiweiss: 80, stufe: 2 };
  },
  takt(G) { const k = G.ki[0], n = k.nest, l = G.aussen.filter(z => z.hp > 0 && G.gegner.includes(z)); G.aussenN = l.length; k.zwT = 1e9; if (l.length) { k.zw = l[0]; if (n.hp < n.max - 40 && !G.erst.burg) { G.erst.burg = 1; Rede.zeig([['rufa', 'Forget it! As long as my outer nests stand, you won’t get a single jaw through this door.']]); } n.hp = n.alt = Math.max(n.hp, n.max * .85); } else { k.zw = null; G.sturm = !!G.aufgebot && G.gegner.includes(G.aufgebot) && G.aufgebot.hp > 0; if (!G.aufgebot || G.sturm) n.hp = n.alt = Math.max(n.hp, n.max * .85); } },
  ziele: G => [[`Capture the outer nests (${2 - (G.aussenN ?? 2)} of 2)`, G.aussenN === 0], ...(G.aufgebot ? [['Fight off Rufa’s last army', !G.sturm]] : []), ['Defeat Rufa’s castle', !!G.wahl]],
  zeilen: G => [[`Your nest: ${Math.ceil(G.nestHp / 11)}%`, G.nestHp > 550]],
  skript: [
    { wenn: G => G.aussenN === 1, tun: G => { const z = G.aussen.find(q => q.hp <= 0) || G.aussen[0]; for (let i = 0; i < 8; i++) { G.neueAmeise('kampf'); const a = G.ameisen.at(-1); a.x = z.x + Math.cos(i) * 60; a.y = z.y + Math.sin(i) * 60; a.st = 'nest'; a.zx = a.x; a.zy = a.y; G.geheHeim(a); } Rede.zeig([['silva', 'You’ve freed us! I’m Silva. Rufa tore up our leaf houses here.'], ['silva', 'Eight of us are coming with you. Once we grab something, we never let go.'], ['pip', 'That’s her! That’s the one with the leaf house!']]); } },
    { wenn: G => G.aussenN === 0, tun: G => { const k = G.ki[0]; k.angriff = Math.max(k.angriff, G.t + 90); G.aufgebot = GE.welle(G, GE.volk('Rufa’s Army', k.x - 60, k.y + 70), [14, 16, 9]); G.sturm = true; Rede.zeig([['rufa', 'Both nests? BOTH? Fine. Then I’ll take your nest now!'], ['grimma', 'She is sending everything she has! Fight them off first, then her castle is almost empty.']]); } },
    { wenn: G => G.aufgebot && !G.sturm && G.ki[0].nest.hp < G.ki[0].nest.max * .35, tun: G => { const k = G.ki[0]; k.angriff = k.streifT = 1e9; for (const f of G.gegner) if (f.ki === k && f !== k.nest) { f.hp = -1; f.flucht = true; } k.nest.hp = k.nest.alt = k.nest.max * .3; const ende = w => { G.wahl = w; k.lebt = false; k.nest.hp = -1; k.nest.flucht = true; stand.frieden = w === 'frieden'; sichern(); };
      Rede.zeig([['rufa', 'Stop! Enough. My daughters are hungry. That is why I wanted your meadow. Winter is coming, and my chambers are empty.'], ['pip', 'Why didn’t she just say so?'], ['amara', 'Because asking is sometimes harder than fighting. What do we do now?']], () => { if (window.OHNE_REDE) return ende('frieden'); const b = fenster('<h2>What should happen to Rufa?</h2><div class="wege"></div>', []), l = b.querySelector('.wege'); knopf(l, `${ICON.herz || ICON.heil}<strong>Make Peace</strong><span>Rufa gets part of the stores and stays.</span><small>She will not forget it in winter.</small>`, () => { schliesse(); Rede.zeig([['rufa', 'You … share? With me? Nobody has ever done that.'], ['rufa', 'Rufa’s colony forgets nothing. Not the good things either.']], () => ende('frieden')); }); knopf(l, `${ICON.flagge}<strong>Drive Her Out</strong><span>Rufa has to leave the meadow.</span><small>Then you have peace and all the space to yourselves.</small>`, () => { schliesse(); Rede.zeig([['rufa', 'Then I will go. They say it is nice behind the stream too.'], ['amara', 'I wish you a full nest, Rufa.']], () => ende('vertreiben')); }); }); } }],
  hinweis: G => G.aussenN ? 'Search the dark for Rufa’s outer nests. One is in the east, one in the north.' : 'Rufa’s castle can be attacked now. It is far in the northeast.',
  sieg: G => G.wahl === 'frieden' ? ['Two Colonies, One Meadow', 'You won and shared anyway. The meadow is quiet, and two queens sleep peacefully.', [`No more than 60 ants lost (${G.verloren})`, G.verloren <= 60]] : ['The Castle Is Empty', 'Rufa’s colony is leaving across the stream. The meadow is all yours now.', [`No more than 60 ants lost (${G.verloren})`, G.verloren <= 60]]
});

/* ---------- Dein Volk bleibt: Kämpferinnen ziehen mit in die nächste Mission ---------- */
const Erbe = {
  IN: [5, 11, 12, 13, 14, 7],
  merke(nr) { if (szene !== M2 || !(BAUBAR[nr] || []).includes('soldat')) return; const n = k => M2.ameisen.filter(a => a.k === k).length; stand.erbe = { nr, kampf: Math.min(5, n('kampf')), saeure: Math.min(3, n('saeure')) }; },
  fuer(nr) { const e = stand.erbe; return istObj(e) && this.IN.includes(nr) && Kampagne.platz(nr) > Kampagne.platz(e.nr) && (e.kampf | 0) + (e.saeure | 0) > 0 ? { kampf: clamp(e.kampf | 0, 0, 5), saeure: clamp(e.saeure | 0, 0, 3) } : null; },
  text(nr) { const e = this.fuer(nr); return e ? [e.kampf && `${e.kampf} ${e.kampf === 1 ? 'Fighter Ant' : 'Fighter Ants'}`, e.saeure && `${e.saeure} ${e.saeure === 1 ? 'Acid Shooter' : 'Acid Shooters'}`].filter(Boolean).join(' and ') : ''; }
};
{
  const erg = ergebnis; ergebnis = function (nr, ...a) { Erbe.merke(nr); return erg(nr, ...a); };
  const st = starte; starte = function (i, lehre) {
    const r = st(i, lehre); if (i === 8 || i === 9) return r; if (szene === M2 && !lehre) { const e = Erbe.fuer(i); if (e) for (const k in e) for (let n = 0; n < e[k]; n++) M2.neueAmeise(k); if (i === 7 && stand.frieden) { for (let n = 0; n < 8; n++) M2.neueAmeise('kampf'); } M2.anzeige(); }
    const v = [...(VORREDE[i] || [])]; if (i === 7 && stand.frieden) v.push(['rufa', 'Queen Amara! Eight of my best will help you today. Rufa’s colony forgets nothing.']); if (v.length && !(i === 1 && lehre)) Rede.zeig(v); return r;
  };
}

/* ---------- Zeichnen: Suchzeichen, Sand, Erdhügel (die Körper stehen in welt3d.js) ---------- */
const Szenerie = {
  male(G) {
    for (const v of G.vermisst || []) if (!v.da && Sicht.offen(G, v.x, v.y)) { const p = schirm(v.x, v.y, 62), r = 15 + Math.sin(uhr * 4) * 2; if (p[2] >= 1) continue; g.fillStyle = '#fffdf4'; oval(g, p[0], p[1], r + 3, r + 3); g.fillStyle = '#7a3fb0'; oval(g, p[0], p[1], r, r); g.fillStyle = '#fff'; g.font = '400 20px Lilita, sans-serif'; g.textAlign = 'center'; g.fillText('!', p[0], p[1] + 7); g.font = '400 17px Lilita, sans-serif'; g.lineWidth = 4; g.strokeStyle = '#fffdf4'; g.strokeText(v.n, p[0], p[1] - r - 9); g.fillStyle = '#5a2a86'; g.fillText(v.n, p[0], p[1] - r - 9); }
    if (!G.d3) { for (const q of G.trichter || []) { const p = schirm(q.x, q.y); for (let i = 0; i < 4; i++) { g.fillStyle = ['rgba(222,188,120,.5)', 'rgba(196,158,92,.5)', 'rgba(150,112,60,.55)', 'rgba(70,46,24,.75)'][i]; oval(g, p[0], p[1], LOEWE_R * cam.z * (1 - i * .26), LOEWE_R * cam.z * (1 - i * .26) * .9); } } for (const h of G.erdhaufen || []) { const p = schirm(h.x, h.y), k = Math.min(1, h.t * 2) * cam.z; g.fillStyle = '#6b4a2e'; oval(g, p[0], p[1], 62 * k, 50 * k); g.fillStyle = '#8a6440'; oval(g, p[0] - 10 * k, p[1] - 12 * k, 34 * k, 24 * k); } }
    for (const f of G.gegner) if (f.art === 'loewe' && f.muede > 0) { const p = schirm(f.x, f.y, 40); if (p[2] < 1) { g.font = '400 18px Lilita, sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#fffdf4'; const t = `tired ${Math.ceil(f.muede)}`; g.strokeText(t, p[0], p[1]); g.fillStyle = '#2f7a1e'; g.fillText(t, p[0], p[1]); } }
  },
  mini(G, m, k) { if (G.vermisst && G.nr === 10) for (const v of G.vermisst) if (!v.da) { const x = clamp((v.x + 130) * k, 9, 99), y = clamp((v.y - 90) * k, 9, 69); m.fillStyle = 'rgba(255,214,120,.28)'; m.beginPath(); m.arc(x, y, 12, 0, TAU); m.fill(); m.fillStyle = '#ffe08a'; m.font = '400 15px Lilita, sans-serif'; m.textAlign = 'center'; m.fillText('?', x, y + 5); } }
};
{ const b = M2.beginne; M2.beginne = function (...a) { this.vermisst = null; this.trichter = []; this.erdhaufen = []; this.maul = null; this.maulWeg = false; this.stossWar = null; return b.apply(this, a); }; }
{ const alt = Bild.gegner; Bild.gegner = function (f) { if (f.art === 'loewe') { g.fillStyle = '#6a4526'; oval(g, f.x, f.y, 15, 12); g.strokeStyle = '#2b1a10'; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(f.x + s * 6, f.y - 8); g.quadraticCurveTo(f.x + s * 22, f.y - 22, f.x + s * 5, f.y - 32); g.stroke(); } return; } if (f.art === 'maulwurf') { const k = 1 - (f.tief || 0) * .7; g.fillStyle = '#2e2a2c'; oval(g, f.x, f.y, 92 * k, 62 * k, f.a); g.fillStyle = '#e8a0a0'; oval(g, f.x + Math.cos(f.a) * 90 * k, f.y + Math.sin(f.a) * 90 * k, 14 * k, 12 * k); return; } return alt.call(this, f); }; }
