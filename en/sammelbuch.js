/* Erzeugt aus sammelbuch.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* ================= Forscherbuch zum Sammeln: Tiere, Wissen, Abzeichen =================
   Eine Tierseite öffnet sich, sobald das Tier im Spiel im Bild zu sehen war. Bilder: tools/bilder.py tiere.
   g = Größe, x = Lesetext, m = Staunen, wo = Tipp, solange die Seite noch leer ist. */
const TIERE = {
  weg: { t: 'Black Garden Ant', bild: 'volk-weg', g: '3 to 5 mm', x: 'It lives in gardens and under pavements. It milks aphids like cows.', m: 'One queen lived in a researcher’s care for more than 28 years.', wo: 'Play with the garden ants.' },
  wald: { t: 'Red Wood Ant', bild: 'volk-wald', g: '4 to 9 mm', x: 'It builds big mounds of needles and twigs. It sprays acid at enemies.', m: 'Some mounds are taller than a person. In Germany, wood ants are protected.', wo: 'Play with the wood ants in Free Play.' },
  blatt: { t: 'Leafcutter Ant', bild: 'volk-blatt', g: '2 to 15 mm', x: 'It cuts off leaves but does not eat them. It grows a fungus on the leaf pulp. The fungus feeds the colony.', m: 'It lives in South, Central and North America. Its colonies often have millions of ants.', wo: 'Play with the leafcutters in Free Play.' },
  schnapp: { t: 'Trap-Jaw Ant', bild: 'volk-schnapp', g: '8 to 12 mm', x: 'Its long jaws stand wide open. When prey touches the fine hairs, they snap shut.', m: 'The jaws are faster than a car on the motorway. Some use them to fling themselves through the air.', wo: 'Play with the trap-jaws in Free Play.' },
  weber: { t: 'Weaver Ant', bild: 'volk-weber', g: '5 to 10 mm', x: 'It lives in trees. Many sisters pull leaves together and glue them with silk.', m: 'The silk comes from the larvae. The workers hold them like a tube of glue.', wo: 'Play with the weaver ants in Free Play.' },
  laeuse: { t: 'Aphid', g: 'mostly 1 to 3 mm', x: 'It sucks plant sap. What it does not need, it gives off as sweet honeydew.', m: 'In summer it gives birth to live young, without any males at all.', wo: 'Look for an aphid herd.' },
  marienkaefer: { t: 'Ladybird', g: '5 to 8 mm', x: 'It and its larvae eat many aphids. That is why ants chase it away.', m: 'In danger it lets yellow drops out of its legs. They taste bitter.', wo: 'It visits aphid herds.' },
  larve: { t: 'Beetle Larva', g: 'up to 5 cm', x: 'A larva hatches from a beetle’s egg. It eats a lot, becomes a pupa and then a beetle.', m: 'The larva of the cockchafer is called a white grub. It lives in the soil for three to four years.', wo: 'It crawls slowly through the meadow.' },
  assel: { t: 'Woodlouse', g: 'up to 2 cm', x: 'It is not an insect but a crustacean. It likes damp places and eats wilted leaves.', m: 'It has 14 legs. It carries its young in a pouch on its belly.', wo: 'Look out for grey armour in the meadow.' },
  blattkaefer: { t: 'Leaf Beetle', g: '1 to 18 mm', x: 'Beetles and larvae eat leaves. Many species shine green, blue or golden like metal.', m: 'The Colorado potato beetle is a leaf beetle too.', wo: 'It is green and runs away fast.' },
  kaefer: { t: 'Ground Beetle', g: '3 mm to 4 cm', x: 'It hunts on the ground and is very fast. Slugs, snails and caterpillars are among its prey.', m: 'Many large ground beetles cannot fly at all.', wo: 'It wants to steal your stores.' },
  grille: { t: 'Field Cricket', g: '2 to 2.5 cm', x: 'The males chirp. To do that, they rub their wings together.', m: 'Their ears are in their front legs.', wo: 'It jumps through the meadow.' },
  regenwurm: { t: 'Earthworm', g: 'Common earthworm: 9 to 30 cm', x: 'It loosens the soil and turns wilted leaves into good earth.', m: 'It has no eyes. It senses light with its skin.', wo: 'It likes to come out in the rain.' },
  schnecke: { t: 'Snail', g: 'shell up to 5 cm', x: 'It glides on slime. In danger it pulls back into its shell.', m: 'There are thousands of tiny teeth on its tongue.', wo: 'It is out at night and in the rain.' },
  ohrwurm: { t: 'Earwig', g: '1 to 1.6 cm', x: 'It defends itself with the pincers on its rear end. It does not crawl into ears.', m: 'The mother guards her eggs and licks them clean.', wo: 'Watch out for the pincers.' },
  blaeuling: { t: 'Blue Butterfly Caterpillar', g: 'up to 1.5 cm', x: 'It gives ants sweet juice. In return the ants protect it from enemies.', m: 'Some species even let ants carry them into the nest and grow up there.', wo: 'A green caterpillar would like to trade.' },
  wespe: { t: 'Parasitic Wasp', g: 'often under 2 cm', x: 'It lays its eggs in other insects, for example in caterpillars. Its larvae grow there.', m: 'Gardeners use it against pests. It does people no harm.', wo: 'It circles above the blue butterfly caterpillar.' },
  spinne: { t: 'Jumping Spider', g: '4 to 7 mm', x: 'It does not build a web to catch prey. It creeps up and jumps on its prey.', m: 'It has eight eyes. Before it jumps, it sticks down a safety thread.', wo: 'It lives at the edge of many maps.' },
  wolfsspinne: { t: 'Wolf Spider', g: '5 to 12 mm', x: 'It roams around and hunts without a web. Some species hunt by day, others at night.', m: 'The mother carries her young on her back, often dozens at once.', wo: 'In your meadow it is out at night.' },
  hundertfuesser: { t: 'Centipede', g: '2 to 3 cm', x: 'It hunts at night. It paralyses prey with two venomous claws below its head.', m: 'The stone centipede has only 30 legs, not a hundred.', wo: 'It is rare and comes at night.' },
  loewe: { t: 'Antlion', g: 'up to 1.7 cm', x: 'It sits at the bottom of a sand funnel and waits. When an ant slips, it grabs her.', m: 'Later it turns into a winged adult. That one looks a bit like a dragonfly.', wo: 'Mission “The Sand Funnel”.' },
  maulwurf: { t: 'Mole', g: '10 to 16 cm', x: 'It digs tunnels with its shovel hands. It mainly eats earthworms.', m: 'Its fur has no direction. So it gets through the tunnel easily forwards and backwards.', wo: 'Mission “The Quake”.' },
  igel: { t: 'Hedgehog', g: '20 to 30 cm', x: 'It mainly eats beetles, caterpillars and other insects. In danger it rolls up into a ball of spines.', m: 'It has 6,000 to 8,000 spines. It sleeps through the winter.', wo: 'It sometimes visits Ant City.' },
  amsel: { t: 'Blackbird', g: 'about 25 cm', x: 'It hops across the lawn looking for worms and insects. The male is black with a yellow beak.', m: 'It used to be a shy forest bird. Today it sings in the middle of the city.', wo: 'Mission “Wedding Flight”.' },
  specht: { t: 'Green Woodpecker', g: 'about 32 cm', x: 'It looks for its food on the ground. Ants are its favourite dish.', m: 'Its tongue reaches ten centimetres out of its beak.', wo: 'Mission “Before the Winter”.' },
  baer: { t: 'Giant Anteater', g: 'about 2 m with its tail', x: 'It lives in South and Central America. It licks up ants and termites with its long tongue.', m: 'It has no teeth and eats many thousands of insects a day.', wo: 'It sometimes visits Ant City.' }
};
const Sammelbuch = {
  reiter: 'tiere', liste: [], laeuft: false, vor: {}, frisch: new Set(),
  t() { if (!istObj(stand.tiere)) stand.tiere = {}; for (const k in stand.tiere) if (!hat(TIERE, k)) delete stand.tiere[k]; return stand.tiere; },
  zahl() { return Object.keys(this.t()).length; }, rek() { if (!istObj(stand.rek)) stand.rek = {}; for (const k in stand.rek) if (!zahlIn(stand.rek[k], 0, 1e6)) delete stand.rek[k]; return stand.rek; }, hoch(k, n) { const r = this.rek(); if ((r[k] || 0) < n) { r[k] = n; return true; } return false; },
  bild: k => `bilder/${TIERE[k].bild || 'tier-' + k}.webp`,
  /* ---------- Entdecken ---------- */
  finde(k) { const t = this.t(); if (!hat(TIERE, k) || t[k]) return; t[k] = 1; this.frisch.add(k); sichern(); this.melde(`<img src="${this.bild(k)}" alt=""><span><small>New in the field guide</small><b>${TIERE[k].t}</b></span>`); },
  melde(html) { this.liste.push(html); if (!this.laeuft) this.naechste(); },
  naechste() { const e = $('#fund'), h = this.liste.shift(); if (!h) { this.laeuft = false; e.hidden = true; return; } this.laeuft = true; e.innerHTML = h; e.hidden = false; e.classList.remove('neu'); void e.offsetWidth; e.classList.add('neu'); Ton.spiel('ei'); setTimeout(() => this.naechste(), 3200); },
  schau() {
    const G = M2; if (szene !== G || fensterOffen || pause || document.hidden || !G.ameisen || G.nr === Knobel.NR || G.lehre >= 0) return; const jetzt = {}, imBild = (x, y) => { const p = schirm(x, y, 10); return !(p[2] >= 1) && p[0] > 20 && p[1] > 70 && p[0] < vw - 20 && p[1] < vh - 90; };
    jetzt[G.nr === 8 || G.nr === 9 ? G.volkArt : 'weg'] = 1; for (const f of G.gegner) if (f.hp > 0 && hat(TIERE, f.art === 'igel' || f.art === 'baer' ? (f.igel ? 'igel' : f.art) : f.art) && imBild(f.x, f.y) && Sicht.kennt(G, f)) jetzt[f.igel ? 'igel' : f.art] = 1; else if (f.ki && f.ki.rasse && imBild(f.x, f.y) && Sicht.kennt(G, f)) jetzt[f.ki.rasse] = 1;
    for (const o of G.orte) if ((o.art === 'laeuse' || o.art === 'blaeuling') && lebt(o) && imBild(o.x, o.y) && Sicht.offen(G, o.x, o.y)) { jetzt[o.art] = 1; if (o.wespe) jetzt.wespe = 1; } if (G.schnabel && hat(TIERE, G.schnabel.von)) this.finde(G.schnabel.von);
    let neu = null; for (const k in jetzt) if (this.vor[k] && !this.t()[k]) { neu = k; break; } this.vor = jetzt; if (neu) this.finde(neu); if (G.nr === 9 && (this.hoch('stadt', G.ameisen.length - G.ameisen.length % 10) | this.hoch('zeit', G.stufe))) sichern(); this.pruefe();
  },
  /* ---------- Abzeichen: [Name, was zu tun ist, Zeichen, Stand, Ziel] ---------- */
  abzeichen() {
    const m = Kampagne.geschafft(), alle = Kampagne.folge(), st = alle.reduce((s, i) => s + (stand.sterne[i] || 0), 0), kn = Knobel.daten(), gold = Object.values(kn.m).filter(q => q[0] === 3).length, med = Object.values(kn.m).filter(q => q[0] > 0).length, r = this.rek(), n = this.zahl(), T = Object.keys(TIERE).length;
    return {
      k1: ['First Daughters', 'Complete the first mission.', 'brut', m, 1], k7: ['Half an Ant Year', 'Complete seven missions.', 'sonne2', m, 7], k13: ['A Whole Ant Year', 'Complete all missions.', 'flagge', m, alle.length], sterne: ['Star Collector', 'Collect 30 stars in the campaign.', 'mond2', st, 30], friede: ['Peacemaker', 'Make peace with Queen Rufa.', 'heil', stand.frieden ? 1 : 0, 1],
      t5: ['Curious', 'Discover 5 animals.', 'auge', n, 5], t15: ['Animal Explorer', 'Discover 15 animals.', 'buch', n, 15], t26: ['Meadow Expert', 'Discover all animals.', 'kopf', n, T],
      p1: ['Clever Mind', 'Win gold in a puzzle.', 'kopf', gold, 1], p12: ['Puzzle Master', 'Win a medal in all twelve puzzles.', 'haken', med, KNOBELN.length], schaetz: ['Good Eye', 'Make five very good estimates.', 'auge', kn.s || 0, 5], fam: ['Family Game', 'Play the map of the day with three people.', 'ameise', Math.max(r.fam || 0, kn.tag.l.length), 3],
      s100: ['Town', 'Build an ant city with 100 ants.', 'stadt', r.stadt || 0, 100], s5: ['Mountain Age', 'Reach the fifth age in Ant City.', 'huegel', r.zeit || 0, 5], f1: ['The Meadow Is Ours', 'Win a game of Free Play.', 'schwert', r.nester || r.reviere || r.flug || r.winter || stand.frei && stand.frei.siege ? 1 : 0, 1], f3: ['Three Ways to Win', 'Win by nests, territories and wedding flight.', 'fluegel', (r.nester ? 1 : 0) + (r.reviere ? 1 : 0) + (r.flug ? 1 : 0), 3], w3: ['Winter Feast', 'Win a Free Play game by surviving the winters.', 'zucker', r.winter || 0, 1], fm: ['Great Queen', 'Win a game of Free Play on “Master”.', 'kiefer', r.meister || 0, 1]
    };
  },
  hatA() { if (!istObj(stand.abz)) stand.abz = {}; return stand.abz; },
  pruefe(still) { const h = this.hatA(), l = this.abzeichen(); let neu = false; for (const k in l) { const [t, , icon, ist, soll] = l[k]; if (h[k] || ist < soll) continue; h[k] = 1; neu = true; if (!still) { this.frisch.add(k); this.melde(`<i>${ICON[icon] || stern(true)}</i><span><small>New badge</small><b>${t}</b></span>`); } } if (neu) sichern(); },
  /* ---------- Fenster ---------- */
  kopf(b, wahl) { const d = document.createElement('div'), h = this.hatA(), A = Object.keys(this.abzeichen()), T = Object.keys(TIERE).length; d.className = 'seg reiter'; for (const [k, t] of [['tiere', `Animals <small>${this.zahl()}/${T}</small>`], ['wissen', 'Knowledge'], ['abz', `Badges <small>${A.filter(q => h[q]).length}/${A.length}</small>`]]) knopf(d, t, () => { Ton.spiel('tipp'); this.auf(k); }).setAttribute('aria-pressed', k === wahl); b.prepend(d); },
  auf(k) {
    this.reiter = k; if (k === 'wissen') return buch(null, true); const b = fenster('<h2></h2><p></p><div class="sammlung"></div>', [['Collapse', null, 'haupt']]), l = b.querySelector('.sammlung'), h = b.querySelector('h2'), p = b.querySelector('p');
    if (k === 'tiere') { const t = this.t(); h.textContent = 'Animals of the Meadow'; p.textContent = 'Every animal you see in the game gets a page here.'; for (const i in TIERE) { const da = !!t[i], q = knopf(l, `<img src="${this.bild(i)}" alt="" loading="lazy"><span>${da ? TIERE[i].t : '???'}</span>${this.frisch.has(i) ? '<em>New</em>' : ''}`, () => this.seite(i), da ? '' : 'leer', da ? TIERE[i].t : 'Not discovered yet'); q.dataset.t = i; } }
    else { const a = this.abzeichen(), hh = this.hatA(); h.textContent = 'Badges'; p.textContent = 'You don’t need any of these. But they are pretty.'; l.classList.add('abz'); for (const i in a) { const [t, x, icon, ist, soll] = a[i], da = !!hh[i], d = document.createElement('div'); d.className = da ? 'da' : ''; d.innerHTML = `<i>${ICON[icon] || stern(true)}</i><span><b>${t}</b><small>${x}</small>${da || soll < 2 ? '' : `<span class="balken"><s style="width:${Math.min(100, ist / soll * 100)}%"></s></span><small>${Math.min(ist, soll)} of ${soll}</small>`}</span>${this.frisch.has(i) ? '<em>New</em>' : ''}`; this.frisch.delete(i); l.append(d); } }
    this.kopf(b, k); return b;
  },
  seite(i) { const q = TIERE[i], da = this.t()[i]; this.frisch.delete(i); const b = fenster(da ? `<div class="tierseite"><img src="${this.bild(i)}" alt=""><h2>${q.t}</h2><small>Size: ${q.g}</small></div><p>${q.x}</p><p class="regel"><b>Amazing:</b> ${q.m}</p>` : `<div class="tierseite leer"><img src="${this.bild(i)}" alt=""><h2>Not Discovered Yet</h2></div><p>Tip: ${q.wo}</p>`, [['Back', () => this.auf('tiere'), 'haupt'], ...(da && 'speechSynthesis' in window ? [['Read Aloud', () => { setTimeout(() => { this.seite(i); vorlesen(`${q.t}. ${q.x} ${q.m}`); }, 0); }]] : [])]); return b; }
};
{
  const e = document.createElement('div'); e.id = 'fund'; e.hidden = true; $('#kurz').prepend(e);
  /* Im Menü beginnt das Buch bei den Tieren, im Spiel bei den Seiten zur Mission */
  const alt = buch; buch = function (k, wissen) { if (szene === Menue && !k && !wissen) return Sammelbuch.auf('tiere'); const r = alt(k || undefined); Sammelbuch.kopf($('#fenster').firstElementChild, 'wissen'); return r; };
  const en = FELD[8].ende; FELD[8].ende = function (sieg) { if (sieg) { const r = Sammelbuch.rek(); r[['reviere', 'flug', 'winter'].includes(this.siegArt) ? this.siegArt : 'nester'] = 1; if (stand.stufe === 'meister') r.meister = 1; } const x = en.call(this, sieg); Sammelbuch.pruefe(); return x; };
  const me = menue; menue = function () { me(); Sammelbuch.pruefe(); }; const ke = Knobel.ende; Knobel.ende = function (G) { const r = ke.call(this, G); Sammelbuch.hoch('fam', this.daten().tag.l.length); Sammelbuch.pruefe(); return r; };
  /* Wer schon weit ist, bekommt seine Abzeichen beim ersten Mal ohne Meldungen */
  if (!istObj(stand.abz)) Sammelbuch.pruefe(true); setInterval(() => { try { Sammelbuch.schau(); } catch (q) { console.error(q); } }, 700);
}
