/* Erzeugt aus volk.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* ================= Völker =================
   Fünf echte Ameisenarten. Alle haben Arbeiterinnen, Kampfameisen und Säureschützinnen. Dazu kommt je ein Vorteil und eine besondere Einheit
   (Kaste „sonder“). farbe = [Kopf und Hinterleib, Brust und Beine]; ki = so kämpft die Art, wenn der Computer sie spielt. */
const VOLK = {
  weg: { t: 'Garden Ants', plus: 'Aphids give 40% more honeydew.', farbe: ['#2a1812', '#4a2b20'], ki: { x: 'They grow fast.', wuchs: 1.12 },
    einheit: { t: 'Nurse', viele: 'Nurses', kurz: 'Care', icon: 'heil', z: 8, e: 4, zeit: 24, kraft: .5, gross: .5, haut: .6, zaehlt: 1, weit: 0, tat: 'heilen', x: 'She joins the fight and heals all ants near her.' } },
  wald: { t: 'Wood Ants', plus: 'Acid flies 20% further.', farbe: ['#33201a', '#b04a2c'], ki: { x: 'They spray acid from a distance.', reich: 100 },
    einheit: { t: 'Acid Cloud', viele: 'Acid Clouds', kurz: 'Cloud', icon: 'wolke', z: 9, e: 9, zeit: 30, kraft: 1.4, gross: 2.2, haut: .55, zaehlt: 2, weit: 78, tat: 'wolke', x: 'Her acid hits all enemies around the target.' } },
  blatt: { t: 'Leaf-Cutters', plus: 'Fungi give protein, and everyone needs 15% less sugar.', farbe: ['#9c4a26', '#c2703a'], ki: { x: 'They are slow but very tough.', zaeh: 1.2, tempo: .85 },
    einheit: { t: 'Giant', viele: 'Giants', kurz: 'Giant', icon: 'schwert', z: 16, e: 9, zeit: 38, kraft: 5.5, gross: 4.5, haut: .18, zaehlt: 4, weit: 0, tat: '', x: 'She can take almost anything. Her jaws even cut leather.' } },
  schnapp: { t: 'Trap-Jaws', plus: 'Everyone walks 12% faster.', farbe: ['#5c2238', '#86384f'], ki: { x: 'They are very fast.', tempo: 1.3, zaeh: .95 },
    einheit: { t: 'Jumper', viele: 'Jumpers', kurz: 'Jump', icon: 'sprung', z: 9, e: 6, zeit: 26, kraft: 2.4, gross: 2, haut: .48, zaehlt: 2, weit: 0, tat: 'springen', x: 'She leaps at the enemy. Her first bite is mighty.' } },
  weber: { t: 'Weaver Ants', plus: 'All buildings are finished 50% faster.', farbe: ['#7d9c3a', '#d39a3c'], ki: { x: 'They stick together and bite hard.', zaeh: 1.1 },
    einheit: { t: 'Binder', viele: 'Binders', kurz: 'Bind', icon: 'faden', z: 8, e: 6, zeit: 26, kraft: 2.2, gross: 1.6, haut: .42, zaehlt: 2, weit: 34, tat: 'fesseln', x: 'She holds enemies with silk threads. They can hardly walk and bite less often.' } }
};
Object.defineProperty(KASTE, 'sonder', { enumerable: true, get: () => VOLK[M2.volkArt || 'weg'].einheit });
ICON.wolke = svg('<path d="M6 17a4 4 0 0 1 0-8 6 6 0 0 1 11-1 4.5 4.5 0 0 1 1 9z" fill="#d8f04a"/><path d="M8 21v-1M12 22v-2M16 21v-1"/>'); ICON.sprung = svg('<path d="M3 20c2-13 13-16 17-7" fill="none"/><path d="M21 7l-1 7-6-3"/><path d="M3 21h5"/>'); ICON.faden = svg('<circle cx="12" cy="12" r="8" fill="#fff6ea"/><path d="M5 9c5 1 9 4 11 10M8 5c5 2 9 6 11 11M4.5 14c3 0 6 2 8 6"/>');

const Voelker = {
  gut: k => hat(VOLK, k) ? k : 'weg',
  bild(k) { const [a, b] = VOLK[k].farbe; return `<svg viewBox="0 0 64 40" aria-hidden="true"><g stroke="${b}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M33 22 24 12 18 32M36 22 36 9 34 34M39 22 47 11 51 32M52 15 58 6M53 16 62 10"/></g><ellipse cx="17" cy="21" rx="13" ry="9.5" fill="${a}"/><ellipse cx="36" cy="21" rx="8" ry="5.5" fill="${b}"/><circle cx="50" cy="19" r="7" fill="${a}"/><circle cx="53" cy="17" r="1.7" fill="#fff"/><ellipse cx="13" cy="17" rx="5" ry="2" fill="#fff" opacity=".28"/></svg>`; },
  /* Auswahl im Startfenster */
  wahl(e, o) {
    const d = document.createElement('div'), l = document.createElement('div'), x = document.createElement('div'), alle = [], zeig = k => { const v = VOLK[k]; x.innerHTML = `<p><b>${v.t}:</b> ${v.plus}</p><p><b>${v.einheit.t}:</b> ${v.einheit.x}</p>`; for (const [n, w] of alle) w.setAttribute('aria-pressed', n === k); }; d.className = 'voelker'; d.innerHTML = '<b>Your Colony</b>'; x.className = 'volktext'; x.setAttribute('aria-live', 'polite');
    for (const k in VOLK) alle.push([k, knopf(l, `<img src="bilder/volk-${k}.webp" alt=""><strong>${VOLK[k].t}</strong>`, () => { o.volk = k; zeig(k); sichern(); }, 'volk')]); d.append(l, x); zeig(this.gut(o.volk)); e.prepend(d);
  },
  /* Jedes Computervolk bekommt eine andere Art */
  rassen(mein, nr) { const l = Object.keys(VOLK).filter(k => k !== mein), z = zufall(nr * 17 + 3); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(z() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; },
  ki: k => VOLK[k && k.rasse || 'weg'].ki,
  /* Vorteile, die von allein laufen */
  takt(G, dt) {
    if (G.nr < 8) return; const v = G.volkArt; if (v === 'weg') { for (const o of G.orte) if (o.laeuse) o.n = Math.min(o.laeuse * 2.5, o.n + o.laeuse * .024 * (G.klima ? G.klima.laus : 1) * dt); }
    if (v === 'blatt') G.eiweiss += .012 * Math.sqrt(G.ameisen.length) * dt;
    if (v !== 'weg' || (G.pflT = (G.pflT || 0) + dt) < .5) return; const t = G.pflT, P1 = G.ameisen.filter(a => a.k === 'sonder' && a.l > 0); G.pflT = 0; if (!P1.length) return; const gibt = 8 * (1 + .5 * G.einheitStufe('sonder')) * t;
    for (const p of P1) { let n = 0; for (const a of G.ameisen) if (a !== p && a.l < 100 && Math.abs(a.x - p.x) < 105 && Math.hypot(a.x - p.x, a.y - p.y) < 105) { a.l = Math.min(100, a.l + gibt); if (++n > 6) break; } if (n && Math.random() < .3) G.texte.push({ x: p.x, y: p.y - 14, t: .8, s: '+', f: '#e8467c' }); }
  },
  /* Eigene Bewegung der besonderen Einheit im Kampf. true = erledigt */
  tat(G, a, f, d, R, dt) {
    const q = KASTE.sonder.tat; if (q === 'heilen') { if (d > 95) G.gehe(a, f.x + (a.x - f.x) / d * 82, f.y + (a.y - f.y) / d * 82, 120, dt); else { a.a = Math.atan2(f.y - a.y, f.x - a.x); a.ph += dt * 5; } return true; }
    if (q !== 'springen') return false; a.spT = (a.spT || 0) - dt;
    if (a.sprung) { const s = a.sprung; s.t += dt / .36; const u = Math.min(1, s.t); a.x = s.x + (s.zx - s.x) * u; a.y = s.y + (s.zy - s.y) * u; a.h4 = Math.sin(u * Math.PI) * 46; if (u >= 1) { a.sprung = null; a.h4 = 0; a.spT = 3.5; if (f.hp > 0 && Math.hypot(f.x - a.x, f.y - a.y) < R + 30 && !(f.h > 20)) { f.hp -= 12 * (1 + .4 * G.einheitStufe('sonder')) / zaeh(f); f.n += 2; if (a.foe && a.foe.leute) for (const e of a.foe.leute) if (e !== f && Math.hypot(e.x - f.x, e.y - f.y) < 36) e.hp -= 4 / zaeh(e); Ton.vor('biss', f.x, f.y); G.texte.push({ x: f.x, y: f.y - 24, t: .7, s: 'Snap!', f: '#b3261e' }); } } return true; }
    if (d > R + 6 && d < 215 && a.spT <= 0 && !(f.h > 20)) { const w = Math.atan2(a.y - f.y, a.x - f.x), p = G.schiebeRaus([f.x + Math.cos(w) * R * .6, f.y + Math.sin(w) * R * .6], 8); a.sprung = { t: 0, x: a.x, y: a.y, zx: p[0], zy: p[1] }; a.a = w + Math.PI; return true; } return false;
  },
  /* Wirkung beim Treffen */
  treffer(G, a, f, dt, trupp = f) {
    const q = KASTE.sonder.tat; if (q === 'fesseln') { f.fest = 1.6; if (trupp.leute) for (const e of trupp.leute) if (e !== f && Math.hypot(e.x - f.x, e.y - f.y) < 30) e.fest = Math.max(e.fest || 0, .8); } if (q !== 'wolke' || (a.wo = (a.wo || 0) - dt) > 0) return; a.wo = .8; const kraft = 3 * (1 + .4 * G.einheitStufe('sonder'));
    if (trupp.leute) { for (const e of trupp.leute) if (Math.hypot(e.x - f.x, e.y - f.y) < 60) e.hp -= kraft * .15 / zaeh(e); }
    for (const e of G.gegner) if (e !== f && e !== trupp && e.hp > 0 && e.st !== 'weg' && !(e.h > 20) && !(e.art === 'sammler' && !e.wut) && !(JAGD[e.art] && !JAGD[e.art].aggr) && Math.hypot(e.x - f.x, e.y - f.y) < 95) { e.hp -= kraft / zaeh(e); e.n += 1; }
    for (let i = 0; i < 4; i++) { const w = i * 1.57 + a.ph; G.strahl(a.x, a.y, 14, f.x + Math.cos(w) * 44, f.y + Math.sin(w) * 44); }
  }
};
KARTEN.voelker = { t: 'Five Colonies, Five Tricks', x: 'There are over 15,000 species of ant in the world. Wood ants spray acid. Leafcutters grow fungi on leaves. Trap-jaw ants snap their jaws shut in a flash. Weaver ants glue leaves together with silk to make nests.', regel: 'Choose your colony before the game. Each has an advantage and a special unit. You raise it in the soldier chamber.', mehr: 'Trap-jaw ants close their jaws at more than 200 kilometres per hour. If they hit the ground with them, they fly into the air themselves. That is how they escape enemies. The weaver ants’ silk comes from their larvae.' };
