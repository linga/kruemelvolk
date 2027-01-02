'use strict';
/* Krümelvolk – Spiellogik. Aufbau: Rahmen (Speichern, Fenster, Kamera), Menü, Mission 1, Mission 2, Eingabe, Schleife. */
const $ = s => document.querySelector(s);
const cv = $('#bild'), g = cv.getContext('2d');
let vw = 0, vh = 0, dpr = 1, schaerfe = Math.min(2, window.devicePixelRatio || 1);
const cam = { x: 0, y: 0, z: 1, min: .3, max: 2 };
let szene = null, uhr = 0, pause = false, tempo = 1, wahlOffen = null;

/* ---------- Speichern ---------- */
const SCHLUESSEL = 'kruemelvolk3d.v1';
let stand = { sterne: {}, stufe: 'normal', ton: true, gelesen: {} };
/* Gespeichertes prüfen: Kaputte Teile fliegen raus, der Rest bleibt. So startet das Spiel auch mit einem beschädigten Spielstand. */
const istObj = o => !!o && typeof o === 'object' && !Array.isArray(o), zahlIn = (v, a, b) => typeof v === 'number' && v >= a && v <= b, hat = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
function gutesSpiel(s, frei) {
  return istObj(s) && zahlIn(s.t, 0, 1e8) && ['arb', 'kampf', 'saeure'].every(k => zahlIn(s[k], 0, 900)) && (s.sonder === undefined || zahlIn(s.sonder, 0, 900)) && zahlIn(s.arb + s.kampf + s.saeure + (s.sonder || 0), 1, 900) && zahlIn(s.volk, 1, 900) && zahlIn(s.brut, 0, 900) && zahlIn(s.zucker, 0, 1e6) && zahlIn(s.eiweiss, 0, 1e6) && zahlIn(s.verloren, 0, 1e7) && [1, 2, 3, 4, 5].includes(s.stufe) && istObj(s.karte) && hat(GROESSEN, s.karte.groesse) && hat(LAND, s.karte.land) && zahlIn(s.karte.karte, 1, 9999)
    && Object.values(s.kammer || {}).every(v => zahlIn(v, 0, 9)) && (!s.schlange || Array.isArray(s.schlange)) && Array.isArray(s.posten) && s.posten.every(p => Array.isArray(p) && zahlIn(p[1], -500, 2e4) && zahlIn(p[2], -500, 2e4) && (p[3] === undefined || zahlIn(p[3], 0, 1.5))) && Array.isArray(s.orte) && s.orte.every(p => Array.isArray(p) && zahlIn(p[1], -500, 2e4) && zahlIn(p[2], -500, 2e4) && zahlIn(p[3], -1, 1e5))
    && (frei ? hat(STUFEN, s.schwer) && zahlIn(s.karte.gegner, 1, 3) && zahlIn(s.nestHp, 0, 5000) && Array.isArray(s.spinnen) && s.spinnen.every(p => Array.isArray(p) && zahlIn(p[0], -999, 2e4) && zahlIn(p[1], -999, 2e4)) && Array.isArray(s.ki) && s.ki.length > 0 && s.ki.every(k => istObj(k) && zahlIn(k.x, 0, 2e4) && zahlIn(k.y, 0, 2e4) && zahlIn(k.volk, 0, 9999) && Array.isArray(k.brut)) : Array.isArray(s.verlauf) && s.verlauf.every(v => zahlIn(v, 0, 1e4)) && zahlIn(s.rang, 0, RANG_MAX));
}
const RANG_MAX = 9;
function guterStand(o) {
  if (!istObj(o)) o = {}; for (const k of ['sterne', 'gelesen']) if (!istObj(o[k])) o[k] = {}; for (const k in o.sterne) if (!zahlIn(o.sterne[k], 0, 3)) delete o.sterne[k]; for (const k in o.gelesen) if (!hat(KARTEN, k)) delete o.gelesen[k];
  if (!hat(STUFEN, o.stufe)) o.stufe = 'normal'; if (typeof o.ton !== 'boolean') o.ton = true; if (!zahlIn(o.guete, 0, 3)) delete o.guete; if (!Array.isArray(o.fehler)) delete o.fehler; for (const k of ['frei', 'stadtOpt', 'grafik', 'sehen']) if (k in o && !istObj(o[k])) delete o[k];
  for (const k of ['frei', 'stadtOpt']) if (o[k]) { const q = o[k]; if (!hat(GROESSEN, q.groesse)) delete q.groesse; if (!hat(LAND, q.land)) delete q.land; if (!zahlIn(q.karte, 1, 9999)) delete q.karte; if (!zahlIn(q.gegner, 1, 3)) delete q.gegner; if ('volk' in q && typeof q.volk !== 'string') delete q.volk; if (!['selten', 'normal', 'oft'].includes(q.oft)) delete q.oft; if (!istObj(q.an)) delete q.an; }
  if (o.grafik && !['auto', 'ultra', 'schoen', 'mittel', 'spar'].includes(o.grafik.q)) o.grafik.q = 'auto'; if (o.stadt && !gutesSpiel(o.stadt, false)) delete o.stadt; if (o.freiStand && !gutesSpiel(o.freiStand, true)) delete o.freiStand; return o;
}
{ const lade = k => { try { const t = localStorage.getItem(k); return t ? JSON.parse(t) : null; } catch (e) { return null; } }; let a = lade(SCHLUESSEL); if (!istObj(a)) a = lade(SCHLUESSEL + '.alt'); /* Hauptdatei beschädigt: Sicherung nehmen */ stand = guterStand(Object.assign(stand, a || {})); }
/* Alle fünf Minuten bleibt eine zweite Fassung liegen */
let altT = -1e9; const sichern = () => { if (typeof App !== 'undefined' && App.geloescht) return false; try { const t = JSON.stringify(stand); if (performance.now() - altT > 3e5) { altT = performance.now(); try { localStorage.setItem(SCHLUESSEL + '.alt', t); } catch (e) { /* kein Platz für die zweite Fassung */ } } localStorage.setItem(SCHLUESSEL, t); return true; } catch (e) { return false; } };
const S = () => STUFEN[stand.stufe];
Ton.an = stand.ton;

/* ---------- Symbole ---------- */
const svg = (p, f = 'none') => `<svg class="i" viewBox="0 0 24 24" fill="${f}" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICON = {
  buch: svg('<path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>'), pause: svg('<path d="M8 5v14M16 5v14"/>'), los: svg('<path d="M7 4l13 8-13 8z"/>', 'currentColor'),
  heim: svg('<path d="M3 11l9-8 9 8M6 10v10h12V10"/>'), an: svg('<path d="M4 9v6h4l5 4V5L8 9zM17 9c1 2 1 4 0 6M20 6c2 4 2 8 0 12"/>'), aus: svg('<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/>'),
  kraft: svg('<path d="M13 2L5 14h6l-1 8 9-13h-6z" fill="#ffcf3f" stroke="#ffcf3f"/>'), zucker: svg('<path d="M12 3l8 4.5v9L12 21l-8-4.500v-9z" fill="#ff9db8" stroke="#ffd3df"/>'), /* Eiweiß steckt in Insekten, darum ein Käfer */ eiweiss: svg('<path stroke="#b9efe9" d="M7 10L3 8M6.500 14.500H2.500M7.500 18L4 21M17 10l4-2M17.500 14.500h4M16.500 18l3.500 3" stroke-width="1.900"/><circle stroke="#b9efe9" cx="12" cy="6" r="3.200" fill="#2f9c93"/><ellipse stroke="#b9efe9" cx="12" cy="14.500" rx="5.800" ry="7" fill="#4cc4ba"/><path stroke="#b9efe9" d="M12 8v13.500"/>'), wasser: svg('<path d="M12 3c5 5 7 8 7 11a7 7 0 0 1-14 0c0-3 2-6 7-11z" fill="#4cc4ba" stroke="#b9efe9"/>'),
  ameise: svg('<circle cx="5" cy="12" r="3.6" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="18.5" cy="12" r="2.6" fill="currentColor"/><path d="M11 10L8 5M13 10l2-5M11 14l-3 5M13 14l2 5" stroke-width="1.7"/>'), brut: svg('<ellipse cx="12" cy="12" rx="6" ry="8.5" fill="#fff6dd" stroke="#e8cf9a"/>'),
  hoch: svg('<path d="M4 20h16M6 20l2-7h8l2 7M12 10V3M8.5 6L12 2.5 15.5 6"/>'), fahne: svg('<path d="M6 21V4M6 4c4-2 7 2 12 0v8c-5 2-8-2-12 0" fill="#ffb35c"/>'), huegel: svg('<path d="M2 19c4 0 5-9 10-9s6 9 10 9z" fill="#d9b77c"/><path d="M10 10.500c0-1.5 4-1.5 4 0"/>'),
  tuer: svg('<path d="M2 20c3-1 4-12 10-12s7 11 10 12z" fill="#d9a45c"/><path d="M8.500 20c0-6 7-6 7 0z" fill="#2b1a17"/><path d="M12 1.500v5M9.500 4.500L12 7l2.500-2.500" stroke="#ffe08a"/>'), haken: svg('<path d="M4 13l5 5L20 6"/>'), weg: svg('<path d="M6 6l12 12M18 6L6 18"/>'), liste: svg('<path d="M9 6h12M9 12h12M9 18h12"/><path d="M4 5v3M3 12h2M3 18h2"/>'), rahmen: svg('<path d="M4 8V4h4M12 4h3M20 8V4h-2M4 12v3M4 18v2h4M12 20h3M20 12v3M20 18v2h-2"/>'), mehr: svg('<path d="M4 6h16M4 12h16M4 18h16"/>'), kompass: svg('<circle cx="12" cy="12" r="9.5"/><path d="M12 4l3 8H9z" fill="#ff6a55"/><path d="M12 20l-3-8h6z" fill="#fff"/>'),
  krug: svg('<path d="M8 3h8M9 3v3c-4 2-5 5-5 8 0 5 3 7 8 7s8-2 8-7c0-3-1-6-5-8V3" fill="#ffb7cb"/><path d="M5 13h14"/>'), laus: svg('<ellipse cx="11" cy="13" rx="6.5" ry="5" fill="#a9d86e"/><path d="M17 10l4-4M18 12l4-1M7 18l-1 3M11 18v3M15 17l1 3"/>'), kiefer: svg('<circle cx="12" cy="8" r="5.5" fill="#ff9a6a"/><path d="M8 12c-3 3-2 7 2 9 0-3 0-4-1-6M16 12c3 3 2 7-2 9 0-3 0-4 1-6"/>'), turm: svg('<path d="M2 21c3-7 6-10 10-10s7 3 10 10z" fill="#d9b77c"/><path d="M12 11V8" /><path d="M12 8.500c-3-2-1.5-5 0-7 1.5 2 3 5 0 7z" fill="#d8f04a"/>'), spritz: svg('<ellipse cx="7" cy="16" rx="5" ry="4" fill="#d8f04a"/><path d="M12 12l3-3M16 8l1-1M14 14l4-1M12 9l1-4M20 12l1 0M14 3l0-1"/>'),
  stadt: svg('<path d="M3 21v-8h5v8M8 21V5h7v16M15 21V10h6v11z" fill="#ffcf3f"/><path d="M11 9h1M11 13h1M18 14h0"/>'), dach: svg('<path d="M2 13C6 4 18 4 22 13c-6-2-14-2-20 0z" fill="#8fc94a"/><path d="M12 7v14"/>'), pilz: svg('<path d="M3 12c0-6 5-9 9-9s9 3 9 9z" fill="#ffb7cb"/><path d="M9 12v7c0 3 6 3 6 0v-7" fill="#fff6dd"/>'),
  schaufel: svg('<path d="M14 4l6 6M17 7l-8 8M4 20c0-4 2-7 5-8l3 3c-1 3-4 5-8 5z" fill="#ffb35c"/>'),
  fluegel: svg('<path d="M12 20C4 16 2 8 5 4c5 1 7 7 7 16zM12 20c8-4 10-12 7-16-5 1-7 7-7 16z" fill="#d9ecf7"/>'), mond: svg('<path d="M19 14A8 8 0 1 1 10 5a7 7 0 0 0 9 9z" fill="#ffe48a"/>'),
  auge: svg('<path d="M2 12c4-7 16-7 20 0-4 7-16 7-20 0z"/><circle cx="12" cy="12" r="3" fill="currentColor"/>'),
  zeit: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>')
};
const stern = an => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.8 7.4.700-5.6 4.9 1.7 7.300L12 17.8 5.5 21.700l1.7-7.300L1.6 9.5 9 8.800z" fill="${an ? '#ffcf3f' : '#d9cfc0'}" stroke="${an ? '#b9820a' : '#a89a88'}" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
const torte = f => f === 1 ? '<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" fill="#d81e6a" stroke="#2b1a17" stroke-width="2.5"/></svg>'
  : `<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" fill="#fff" stroke="#2b1a17" stroke-width="2.5"/><path d="M22 22V3A19 19 0 ${f > .5 ? 1 : 0} 1 ${22 + 19 * Math.sin(f * TAU)} ${22 - 19 * Math.cos(f * TAU)}Z" fill="#d81e6a"/><path d="M22 3v38M3 22h38" stroke="#2b1a17" stroke-width="1.4"/></svg>`;
const BRUCH = [[.25, '¼'], [.5, '½'], [.75, '¾'], [1, 'Alle']];

/* ---------- Oberfläche ---------- */
function knopf(eltern, html, fn, kl = '', titel = '') {
  const b = document.createElement('button'); b.type = 'button'; b.innerHTML = html; if (kl) b.className = kl; if (titel) { b.title = titel; b.setAttribute('aria-label', titel); }
  b.onclick = e => { Ton.start(); fn(b, e); }; eltern.append(b); return b;
}
const Anzeige = {
  felder: {},
  baue(liste) { $('#werte').innerHTML = ''; this.felder = {}; for (const [id, icon, name] of liste) { const d = document.createElement('div'); d.className = 'wert'; d.innerHTML = `${icon}<div><span></span><small>${name}</small></div>`; $('#werte').append(d); this.felder[id] = { d, s: d.querySelector('span'), v: null, k: false }; } },
  setze(id, v, knapp = false) { const f = this.felder[id]; if (!f) return; v = String(v); if (f.v !== v) { f.v = v; f.s.textContent = v; } if (f.k !== knapp) { f.k = knapp; f.d.classList.toggle('knapp', knapp); } },
  zielText: '', ziele(liste) { const h = liste.map(([t, ok]) => `<div class="${ok ? 'ok' : ''}">${t}</div>`).join(''); if (h !== this.zielText) { this.zielText = h; $('#ziele').innerHTML = h; } },
  grund: '', bis: 0,
  /* Steht gerade ein Schritt des Ratgebers da? Der bleibt stehen, bis er geschafft ist. */
  rat() { return typeof Ratgeber !== 'undefined' && !!Ratgeber.an && Ratgeber.an.t === this.grund; },
  hinweis(t) { if (this.grund === t) return; this.grund = t; if (this.bis) return; if (szene === M2 && M2.nr >= 8 && !pause && t && !this.rat()) { const j = performance.now(); if (j - this.hinweisT < 45000) { if (!$('#hinweis').hidden) $('#hinweis').hidden = true; return; } this.hinweisT = j; } this.zeige(t, false); },
  /* Meldungen aus dem laufenden Spiel werden gesiebt: Gleiches nicht dauernd, Nebensachen nur ins Nachrichtenbuch.
     Antworten auf eigene Befehle kommen immer. */
  log: [], arten: {}, zuletztSim: 0, hinweisT: 0,
  sieb(t, warn) {
    if (M2.leise || (M2.nr >= 8 && /gleich daneben|macht weiter|Platsch|wieder schön/.test(t))) return false; const jetzt = performance.now(), art = t.replace(/\d+/g, '#').slice(0, 24), alt = this.arten[art], frei = M2.nr >= 8, wichtig = /Ihr seid jetzt|besiegt!|greifen dein Nest|^Stufe [23]!|Ameisenbär kommt|Kein Zucker mehr|Winter ist da|Schlupfwespe|blauer Falter|will tauschen|verhungert|Frost/.test(t);
    this.log.unshift([M2.t, t]); this.log.length = Math.min(this.log.length, 25); if (alt && jetzt - alt < (wichtig ? 8000 : frei ? (warn ? 60000 : 150000) : 15000)) return false; if (frei && !wichtig) { if (/ist satt und zieht|Er fliegt|besiegt! \d/.test(t)) return false; if (jetzt - this.zuletztSim < (warn ? 9000 : 18000)) return false; }
    this.arten[art] = this.zuletztSim = jetzt; return true;
  },
  /* Gefahren stehen schon auf dem roten Knopf und am Bildrand. Die Erklärung kommt nur beim ersten Mal, danach steht sie nur unter „Nachrichten“. */
  leiseMeldung(k, t, warn, dauer) { if (!M2.erst['g_' + k]) { M2.erst['g_' + k] = 1; return this.meldung(t, warn, dauer); } this.log.unshift([M2.t, t]); this.log.length = Math.min(this.log.length, 25); },
  meldung(t, warn = false, dauer = 4.5) { if (szene === M2 && M2.imSchritt && M2.lehre < 0 && !this.sieb(t, warn)) return; if (!warn && szene === M2 && M2.imSchritt && M2.lehre < 0 && M2.nr >= 8 && !this.antwort) return this.kurz(t, dauer); this.bis = performance.now() + dauer * 1000; this.zeige(t, warn); },
  /* Neuigkeiten, die nicht eilen: klein am rechten Rand, nur der erste Satz. Antippen klappt den ganzen Text auf. Nie mehr als zwei zugleich. */
  kurz(t, dauer = 5, extra = '') {
    const e = $('#kurz'), saetze = t.match(/[^.!?]+[.!?]+/g) || [t]; let k = saetze[0]; for (let i = 1; i < saetze.length && k.length < 14 && (k + saetze[i]).length < 44; i++) k += saetze[i]; while (e.querySelectorAll('.neuigkeit').length > 1) e.querySelector('.neuigkeit').remove();
    const b = document.createElement('button'), zu = ms => { clearTimeout(b.uhr); b.uhr = setTimeout(() => b.remove(), ms); }; b.type = 'button'; b.className = 'neuigkeit ' + extra; b.textContent = k.trim(); b.setAttribute('aria-expanded', 'false'); b.onclick = () => { if (b.classList.contains('offen')) return b.remove(); b.classList.add('offen'); b.setAttribute('aria-expanded', 'true'); b.textContent = t; zu(12000); }; if (k.trim().length < t.length) b.classList.add('mehr'); e.append(b); zu(Math.max(4500, dauer * 1000)); return b;
  },
  zeige(t, warn) { this.seit = performance.now(); const h = $('#hinweis'); h.textContent = t; h.hidden = !t; h.classList.toggle('warn', warn); },
  takt() { if (!this.bis && (szene === M2 || szene === M3 || szene === M5) && !pause && !this.rat() && performance.now() - this.seit > 9000) $('#hinweis').hidden = true; if (this.bis && performance.now() > this.bis) { this.bis = 0; if (szene === M2 && M2.nr >= 8 && !pause && !this.rat()) $('#hinweis').hidden = true; else this.zeige(this.grund, false); } }
};
function nachrichten() { fenster('<h2>Nachrichten</h2>' + (Anzeige.log.length ? `<ul class="nachrichten">${Anzeige.log.map(([t, x]) => `<li><small>${M2.nr === 9 ? 'Tag ' + Stadt.datum(t).tag : minuten(t)}</small>${x}</li>`).join('')}</ul>` : '<p>Noch ist nichts passiert.</p>'), [['Weiterspielen', null, 'haupt']]); }
/* Genug Platz für zusätzliche Werte? */
const gross = () => vw >= 1100 && vh > 480;
/* Uhr: Tageszeit im Spiel */
const Uhr = {
  /* Zeigt nur die Zeit im Spiel, mit Sonne oder Mond. In den Missionen gibt es keine Tageszeit, dort bleibt sie weg. */
  zeige() {
    const u = $('#uhr'); if (!u) return; const D = szene === M2 && M2.nr >= 8 ? Stadt.datum(M2.t) : null; if (u.hidden !== !D) u.hidden = !D; if (!D) return;
    const [b, s] = [u.querySelector('b'), u.querySelector('small')]; if (b.textContent !== D.uhr) b.textContent = D.uhr; if (s.textContent !== D.phase) s.textContent = D.phase; if (u.dataset.art !== D.phase) { u.dataset.art = D.phase; u.querySelector('span').innerHTML = D.nacht ? ICON.mond2 : ICON.sonne2; u.title = `Tageszeit im Spiel: ${D.phase}`; }
  }
};
setInterval(() => Uhr.zeige(), 1000);
ICON.note = svg('<path d="M9 18V5l11-2v13"/><circle cx="6.500" cy="18" r="2.600" fill="#ffb832"/><circle cx="17.500" cy="16" r="2.600" fill="#ffb832"/>');
function tastenleiste() {
  const t = $('#tasten'); t.innerHTML = '<div id="uhr" role="timer" aria-label="Tageszeit im Spiel"><span></span><b></b><small></small></div>'; Uhr.zeige();
  const ps = knopf(t, ICON.pause, () => setzePause(!pause), '', 'Pause'); ps.id = 'bPause';
  const tp = knopf(t, '1×', () => { setzeTempo({ 1: 2, 2: 4, 4: 1 }[tempo] || 1); }, '', 'Spieltempo'); tp.id = 'bTempo'; tempo = 1;
  const m = document.createElement('div'); m.id = 'mehr'; m.hidden = true; const zu = f => (...a) => { m.hidden = true; f(...a); }, reihe = (icon, text, f) => { const b = knopf(m, `${icon}<span>${text}</span>`, f); return b; };
  const mk = knopf(t, ICON.mehr, () => { m.hidden = !m.hidden; }, '', 'Menü: Buch, Ton, Beenden'); mk.id = 'bMehr'; t.append(m); if (szene === M2 && M2.d3) reihe(ICON.auge, 'Ameise folgen', zu(() => M2.d3.folge())); reihe(ICON.buch, 'Forscherbuch', zu(() => buch()));
  if (szene === M2) { if (M2.nr === 8 || M2.nr === 9) { reihe(ICON.haken, 'Speichern', zu(() => { const ok = (M2.nr === 9 ? Stadt : Frei).sichere(); Ton.spiel(ok ? 'sieg' : 'nein'); Anzeige.meldung(ok ? 'Gespeichert! Du kannst das Spiel jetzt schließen.' : 'Speichern geht hier nicht. Vielleicht ist der Browser im privaten Modus.', !ok, 4); })); reihe(ICON.liste, 'Nachrichten', zu(nachrichten)); } if (M2.d3) reihe(ICON.auge, 'Grafik', zu(grafikFenster)); } if (typeof Sehen !== 'undefined') reihe(ICON.schrift, 'Sehen und Lesen', zu(() => Sehen.fenster())); if (szene === M2) { reihe(ICON.rahmen, 'Steuerung', zu(steuerHilfe)); } const to = reihe(stand.ton ? ICON.an : ICON.aus, stand.ton ? 'Ton an' : 'Ton aus', () => { stand.ton = !stand.ton; Ton.schalte(stand.ton); to.innerHTML = `${stand.ton ? ICON.an : ICON.aus}<span>${stand.ton ? 'Ton an' : 'Ton aus'}</span>`; sichern(); });
  const mu = reihe(ICON.note, `Musik ${['aus', 'leise', 'an'][Ton.musikStufe()]}`, () => { Ton.start(); mu.innerHTML = `${ICON.note}<span>Musik ${Ton.musikWechsel()}</span>`; sichern(); });
  if (document.fullscreenEnabled) reihe(ICON.rahmen, 'Vollbild', zu(() => App.vollbild())); reihe(ICON.heim, 'Zum Hauptmenü', zu(() => fenster(`<h2>Spiel verlassen?</h2><p>${szene.nr === 9 ? 'Deine Stadt wird gespeichert.' : szene.nr === 8 ? 'Dein Spiel wird gespeichert.' : 'Diese Mission fängt dann von vorne an.'}</p>`, [['Weiterspielen', null, 'haupt'], ['Zum Titelbild', () => { menue(); Titel.auf(); }]])));
}
function setzeTempo(n) { tempo = n; const b = $('#bTempo'); if (b) { b.textContent = n + '×'; b.classList.toggle('an', n > 1); } }
function steuerHilfe() {
  const f = [['Auf eine Ameise tippen', 'nur diese auswählen, dann Ziel antippen'], ['Knopf „Gruppe“', 'alle dazu, die mit ihr arbeiten'], ['Knopf „Andere“', 'eine andere Ameise daneben'], ['Doppelt auf eine Ameise tippen', 'alle gleichen im Umkreis, dreimal: alle gleichen im Bild'], ['Soldatenkammer, dann „Sammeln“', 'neue Kämpferinnen gehen gleich dorthin'], ['Knopf über dem Nest', 'hinein: Kammern verbessern'], ['Karten der Auswahl', 'nur diese Art auswählen'], ['Kurz halten und ziehen', 'Rahmen um Ameisen aufziehen'], ['Tippen, gleich nochmal aufsetzen und ziehen', 'Rahmen, ganz schnell'], ['Knopf „Kampf“', 'alle Kämpferinnen führen: Feind oder Boden antippen, Patrouille über mehrere Punkte'], ['Roter Knopf bei Gefahr', 'Ameisen lassen alles liegen und greifen an, danach arbeiten sie weiter'], ['1 Finger ziehen', 'Karte schieben'], ['2 Finger auf und zu', 'näher heran oder weiter weg'], ['2 Finger drehen', 'Karte drehen'], ['2 Finger hoch oder runter', 'Karte neigen']], m = [['Linksklick', 'eine Ameise auswählen, doppelt: gleiche im Umkreis, dreifach: gleiche im Bild'], ['Soldatenkammer, dann Rechtsklick', 'Sammelpunkt für neue Kämpferinnen'], ['Links ziehen', 'Rahmen um Ameisen'], ['Rechtsklick', 'Befehl: gehen, sammeln, angreifen'], ['Umschalt + Rechtsklick', 'Aufgabe hinten anhängen'], ['Taste G bei Gefahr', 'Ameisen lassen alles liegen und greifen an, danach arbeiten sie weiter'], ['Umschalt beim Bauen', 'gleich mehrere vom selben Gebäude'], ['Mausrad', 'zoomen'], ['Rechts ziehen, Spielfeldrand, WASD', 'Karte schieben'], ['Mitte ziehen, Q E, R V', 'drehen und neigen'], ['Strg + 1 bis 9', 'Auswahl als Trupp merken (oder Knopf „Trupp“)'], ['Umschalt + 1 bis 9', 'Auswahl zum Trupp dazunehmen'], ['1 bis 9', 'Trupp holen, zweimal: hinspringen'], ['Strg + Klick oder Rahmen', 'zur Auswahl dazu'], ['Buchstabe auf der Kachel', 'drückt diese Kachel'], ['Umschalt + Kachel', 'gleich 5 Eier oder 5 Kämpferinnen'], ['Tab', 'in der Auswahl von Art zu Art springen'], ['Punkt, Komma', 'freie Ameisen, freie Kämpferinnen'], ['H, K', 'zum Nest, ins Nest hinein (dort 1 bis 9 und Eingabe)'], ['J', 'zur Soldatenkammer'], ['B', 'Bauen'], ['Rücktaste', 'reihum zu allen Nestern'], ['X', 'zur nächsten Gefahr springen'], ['Kampf oder F', 'alle Kämpferinnen führen'], ['Entf', 'ausgewählte Ameisen auflösen'], ['Leertaste', 'Pause'], ['Bild auf, Bild ab', 'schneller, langsamer'], ['+ und −, 0', 'Zoom, Ansicht zurücksetzen'], ['L, F1, F10', 'Forscherbuch, diese Hilfe, Menü']], t = l => `<table class="hilfe">${l.map(q => `<tr><th>${q[0]}</th><td>${q[1]}</td></tr>`).join('')}</table>`;
  fenster(`<h2>Steuerung</h2>${zeiger === 'mouse' ? t(m) + '<details><summary>Mit den Fingern</summary>' + t(f) : t(f) + '<details><summary>Mit Maus und Tastatur</summary>' + t(m)}</details>`, [['Weiterspielen', null, 'haupt']]);
}
function tonKnopf(e) { const b = knopf(e, stand.ton ? ICON.an : ICON.aus, () => { stand.ton = !stand.ton; Ton.schalte(stand.ton); b.innerHTML = stand.ton ? ICON.an : ICON.aus; sichern(); }, '', 'Ton an oder aus'); }
function setzePause(p) { pause = p; wecke(); const b = $('#bPause'); if (b) b.innerHTML = p ? ICON.los : ICON.pause; if (szene !== Menue) { if (p) { Anzeige.bis = 0; Anzeige.zeige('Pause. Schau dich in Ruhe um und plane.', true); } else Anzeige.zeige(Anzeige.grund, false); } }

let fensterOffen = false;
function fenster(html, knoepfe) {
  const f = $('#fenster'), b = f.firstElementChild; b.innerHTML = html; const r = document.createElement('div'); r.className = 'reihe'; b.append(r);
  for (const [t, fn, kl] of knoepfe) knopf(r, t, () => { schliesse(); if (fn) fn(); }, kl || '');
  f.hidden = false; b.scrollTop = 0; fensterOffen = true; r.hidden = !r.firstChild; const erster = r.querySelector('.haupt') || r.firstChild; if (erster) erster.focus({ preventScroll: true }); return b;
}
function schliesse() { $('#fenster').hidden = true; fensterOffen = false; try { speechSynthesis.cancel(); } catch (e) { /* egal */ } }
function vorlesen(t) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'de-DE'; u.rate = .9; speechSynthesis.speak(u); } catch (e) { /* egal */ } }
const karteHtml = k => `<div class="kopfbild karte"><span>Königin Amara erzählt</span><h2>${KARTEN[k].t}</h2><img src="bilder/ratgeberin.webp" alt=""></div><p>${KARTEN[k].x}</p><p class="regel">${KARTEN[k].regel}</p><details><summary>Mehr wissen</summary><p>${KARTEN[k].mehr}</p></details>`;
function lies(k, danach, text = 'Weiter') { stand.gelesen[k] = 1; sichern(); const kn = [[text, danach, 'haupt']]; const b = fenster(karteHtml(k), kn); if ('speechSynthesis' in window) knopf(b.querySelector('.reihe'), 'Vorlesen', () => vorlesen(KARTEN[k].x + ' ' + KARTEN[k].regel)); }
function buch(k) {
  const liste = szene === Menue ? Object.keys(KARTEN).filter(c => stand.gelesen[c]) : (MISSIONEN[szene.nr] || (szene.nr === 9 ? STADT : FREI)).karten;
  if (!liste.length) return fenster('<h2>Forscherbuch</h2><p>Hier sammelst du alles, was du über Ameisen herausfindest. Starte die erste Mission, dann kommt die erste Seite dazu.</p>', [['Alles klar', null, 'haupt'], ['Gerät testen', () => Selbsttest.start(), 'leise']]);
  k = k || liste[0]; stand.gelesen[k] = 1; sichern();
  const b = fenster(`<div id="karten"></div>` + karteHtml(k), [['Zuklappen', null, 'haupt'], ...(szene === Menue ? [['Gerät testen', () => Selbsttest.start(), 'leise']] : [])]);
  for (const c of liste) knopf(b.querySelector('#karten'), KARTEN[c].t, () => buch(c)).setAttribute('aria-pressed', c === k);
  if ('speechSynthesis' in window) knopf(b.querySelector('.reihe'), 'Vorlesen', () => vorlesen(KARTEN[k].x + ' ' + KARTEN[k].regel));
}
const minuten = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function ergebnis(nr, titel, text, sterne) {
  const n = sterne.filter(s => s[1]).length; stand.sterne[nr] = Math.max(stand.sterne[nr] || 0, n); sichern(); Ton.gefahr = false; Ton.spiel('sieg');
  const nn = Kampagne.naechste(nr), weiter = nn !== undefined ? [['Nächste Mission', () => { menue(); einleitung(nn); }, 'haupt'], ['Nochmal', () => starte(nr)], ['Übersicht', menue]] : [['Übersicht', menue, 'haupt'], ['Nochmal', () => starte(nr)]];
  fenster(`<h2>${titel}</h2><div class="sterne">${[0, 1, 2].map(i => stern(i < n)).join('')}</div><p>${text}</p>` + sterne.map(s => `<p class="stern">${s[1] ? '<b>Geschafft:</b>' : 'Noch offen:'} ${s[0]}</p>`).join(''), weiter);
}
function niederlage(nr, text) { Ton.gefahr = false; Ton.spiel('ende'); fenster(`<h2>Das war knapp!</h2><p>${text}</p>`, [['Nochmal versuchen', () => starte(nr), 'haupt'], ['Übersicht', menue]]); }

/* ---------- Kamera ---------- */
const welt = (px, py) => szene.welt ? szene.welt(px, py) : [(px - vw / 2) / cam.z + cam.x, (py - vh / 2) / cam.z + cam.y];
const schirm = (x, y, h) => szene.schirm ? szene.schirm(x, y, h) : [(x - cam.x) * cam.z + vw / 2, (y - cam.y) * cam.z + vh / 2];
function kameraTransform() { const k = dpr * cam.z; g.setTransform(k, 0, 0, k, dpr * (vw / 2 - cam.x * cam.z), dpr * (vh / 2 - cam.y * cam.z)); }
/* Bildschirmweg in Kameraweg umrechnen; die 3D-Welt bringt eigene Fassungen mit */
function schiebe(dx, dy) { if (szene.schiebe) szene.schiebe(dx, dy); else { cam.x -= dx / cam.z; cam.y -= dy / cam.z; } szene.grenzen(); }
function zoome(f, px, py) {
  if (szene.zoomFolge && szene.zoomFolge(f)) return; const [a, b] = welt(px, py); cam.z = clamp(cam.z * f, cam.min, cam.max);
  if (szene.welt) { szene.grenzen(); const [c, d] = welt(px, py); cam.x += a - c; cam.y += b - d; } else { cam.x = a - (px - vw / 2) / cam.z; cam.y = b - (py - vh / 2) / cam.z; } if (szene.grenzen) szene.grenzen();
}
/* Weicher Zoom für Knöpfe, Mausrad und Tasten */
let zoomZiel = null, zeiger = matchMedia('(pointer:coarse)').matches ? 'touch' : 'mouse';
function zoomZu(f, px = vw / 2, py = vh / 2) { zoomZiel = { rest: clamp((zoomZiel ? zoomZiel.rest : 0) + Math.log(f), -2.5, 2.5), px, py }; }
function zoomTakt(dt) { if (!zoomZiel) return; const k = zoomZiel.rest * (1 - Math.exp(-dt * 13)); zoomZiel.rest -= k; zoome(Math.exp(k), zoomZiel.px, zoomZiel.py); if (Math.abs(zoomZiel.rest) < .004) zoomZiel = null; }
function groesse() {
  vw = innerWidth; vh = innerHeight; dpr = schaerfe; cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
  if (szene && szene.passe) szene.passe(); if (typeof Schau !== 'undefined' && Schau.an) Schau.passe();
}

/* ================= MENÜ: die Übersicht baut kampagne.js ================= */
const Menue = { passe() {}, schritt() {}, male() { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); } };
/* Sehr breite Fenster: Erde und Himmel links und rechts wiederholen */
function rand(E, H) { const l = welt(0, 0)[0], r = welt(vw, 0)[0]; for (const x of [E.x0 - E.w, E.x0 + E.w]) if (x < r && x + E.w > l) { himmel(x, E.w, 0, uhr); g.drawImage(H, x, -122, E.w, 130); g.drawImage(E, x, 0, E.w, E.h); } }
function himmel(x, w, boden, t) {
  g.fillStyle = '#8ed0ea'; g.fillRect(x, boden - 1200, w, 1200); g.fillStyle = '#c4e8f2'; g.fillRect(x, boden - 90, w, 90);
  g.fillStyle = '#ffe48a'; oval(g, x + w * .86, boden - 150, 44, 44); g.fillStyle = 'rgba(255,255,255,.85)';
  for (let i = 0; i < 3; i++) { const cx = x + ((i * .41 * w + t * 5) % (w + 240)) - 120, cy = boden - 125 - i * 34; oval(g, cx, cy, 44, 13); oval(g, cx - 14, cy - 10, 20, 14); oval(g, cx + 14, cy - 7, 17, 11); }
}
function menue() {
  if (typeof Innen !== 'undefined' && Innen.offen) Innen.zu();
  if (szene === M2 && M2.f && M2.f.verlassen) M2.f.verlassen.call(M2);
  szene = Menue; document.body.classList.remove('feld'); if (M2.d3) M2.d3.zeige(false); Ton.gefahr = false; setzePause(false); schliesse(); zeigeWahl(null); cv.style.cursor = ''; zoomZiel = null; $('#spiel').hidden = true; $('#menue').hidden = false;
  const s = $('#stufen'); s.innerHTML = ''; for (const k in STUFEN) { const b = knopf(s, STUFEN[k].t, () => { stand.stufe = k; sichern(); s.querySelectorAll('button').forEach(e => e.setAttribute('aria-pressed', e === b)); }, '', `${STUFEN[k].t}: ${STUFEN[k].x}`); b.setAttribute('aria-pressed', k === stand.stufe); }
  if (typeof Welt3D !== 'undefined') $('#menue>p').textContent = M2.d3 ? '' : 'Hier geht nur 2D. ' + Welt3D.status.grund;
  const fk = $('#freiKnopf'); fk.innerHTML = ''; knopf(fk, 'Freies Spiel', () => Frei.wahl(), 'haupt'); knopf(fk, 'Ameisenstadt', () => Stadt.wahl(), 'haupt');
  const f = $('#fuss'); f.innerHTML = ''; knopf(f, ICON.buch, () => buch(), '', 'Forscherbuch'); tonKnopf(f); knopf(f, ICON.mehr, () => App.mehr(), '', 'Mehr: Grafik, Spielstand, Über das Spiel'); if (typeof App !== 'undefined' && App.neu) knopf(f, 'Neue Version laden', () => location.reload(), 'neu'); Menue.passe();
}
function einleitung(i) { const m = MISSIONEN[i]; fenster(`<div class="kopfbild" style="background:url(bilder/m${i}.webp) 50% 40%/cover"><span>Mission ${Kampagne.platz(i)}</span><h2>${m.t}</h2></div><p>${m.x}</p><p class="regel">Schwierigkeit: ${S().t}. ${S().x}.${typeof Erbe !== 'undefined' && Erbe.text(i) ? `<br>Aus der letzten Mission kommen mit: ${Erbe.text(i)}.` : ''}${FELD[i] && typeof Welt3D !== 'undefined' && !M2.d3 ? '<br>Ansicht: 2D. ' + Welt3D.status.grund : ''}</p>`, [['Los gehts', () => lies(m.neu, () => starte(i, i === 1 && !stand.lehre), i === 1 && !stand.lehre ? 'Einführung starten' : 'Mission starten'), 'haupt'], ...(i === 1 && stand.lehre ? [['Mit Einführung', () => starte(1, true)]] : []), ['Zurück', null]]); }
function starte(i, lehre) {
  if (typeof Innen !== 'undefined' && Innen.offen) { Innen.offen = fensterOffen = false; $('#innen').hidden = true; } if (typeof Rundgang !== 'undefined') Rundgang.ende(true);
  zoomZiel = null; if (typeof Steuer !== 'undefined') { Steuer.v = [0, 0]; Steuer.rand = null; } /* kein Schwung aus dem letzten Spiel */
  $('#menue').hidden = true; $('#spiel').hidden = false; Anzeige.zielText = ''; document.querySelectorAll('.neuigkeit').forEach(e => e.remove()); Anzeige.log = []; Anzeige.arten = {}; Anzeige.zuletztSim = 0; Anzeige.hinweisT = 0; Anzeige.grund = ''; Anzeige.bis = 0; $('#aktionen').innerHTML = ''; $('#aktionen').hidden = false; $('#ziele').hidden = false; $('#lehrer').hidden = true; $('#feldzeile').hidden = true; const mo = $('#modus'); if (mo) mo.hidden = true; zeigeWahl(null);
  szene = FELD[i] ? M2 : [M1, , M3, , M5][i]; document.body.classList.toggle('feld', szene === M2); if (FELD[i]) M2.nr = i; $('#wetter').hidden = true; if (M2.d3) M2.d3.zeige(szene === M2); $('#spiel').classList.toggle('schnitt', !FELD[i]); tastenleiste(); szene.beginne(lehre); setzePause(false); szene.passe(); szene.anzeige();
}

/* ================= MISSION 1: Die Königin (Schnitt durch die Erde) ================= */
const Z = 40, SP = 16, RE = 16, EIN = 8;
const M1 = {
  nr: 0,
  beginne() {
    this.t = 0; this.kraft = 100; this.graben = new Set(); this.marken = new Set(); this.zu = false; this.wunschZu = false; this.brut = []; this.fuettern = []; this.legen = 0; this.partikel = []; this.verloren = 0; this.fertig = false; this.gelesen = {};
    this.steine = new Set(['7,3', '8,3', '9,3', '4,2', '12,1', '3,6', '13,5', '5,9', '11,8', '14,10', '1,9', '7,13', '12,13', '2,3']);
    this.q = { c: EIN, r: -1, x: this.mx(EIN), y: -16, weg: [], tun: null, tt: 0, a: 0, blick: 1 };
    this.kaefer = { x: SP * Z + 420, art: 'warte', t: S().kaefer1, ph: 0 };
    this.zeigErde = this.zeigErde || Bild.erde(-900, 900 * 2 + SP * Z, 1100, 6 * Z + 0, 11 * Z); this.zeigHalme = this.zeigHalme || Bild.halme(-900, 1800 + SP * Z);
    Anzeige.baue([['kraft', ICON.kraft, 'Kraft'], ['brut', ICON.brut, 'Brut'], ['kinder', ICON.ameise, 'Töchter']]);
    const a = $('#aktionen'); this.bZu = knopf(a, 'Eingang verschließen', () => { if (this.zu) return; this.wunschZu = true; Ton.spiel('tipp'); });
    this.bEi = knopf(a, 'Ei legen (3 Kraft)', () => this.legeEi(), 'haupt'); this.bFertig = knopf(a, 'Fertig', () => this.sieg(), 'haupt');
  },
  mx: c => c * Z + Z / 2, k: (c, r) => c + ',' + r,
  passe() { const o = vh < 480 ? 58 : 120, u = vh < 480 ? 74 : 124, z = Math.min(vw / (SP * Z + 8), (vh - o - u) / (13.4 * Z)); cam.z = z; cam.min = z * .8; cam.max = z * 3; cam.x = SP * Z / 2; cam.y = 12.6 * Z - (vh - u - vh / 2) / z; this.heim = { x: cam.x, y: cam.y, z }; },
  grenzen() { cam.x = clamp(cam.x, 0, SP * Z); cam.y = clamp(cam.y, -60, RE * Z); },
  frei(c, r) { return (c === EIN && r === -1 && !this.zu) || this.graben.has(this.k(c, r)); },
  feucht: r => r >= 6 && r <= 10,
  kammer() { /* Felder in feuchter Erde, die zu einem 2×2-Block gehören */
    const out = new Set(), G = this.graben; for (const f of G) { const [c, r] = f.split(',').map(Number); if (!this.feucht(r) || !this.feucht(r + 1)) continue; const b = [f, this.k(c + 1, r), this.k(c, r + 1), this.k(c + 1, r + 1)]; if (b.every(q => G.has(q))) b.forEach(q => out.add(q)); } return out;
  },
  suche(c0, r0) { const von = new Map([[this.k(c0, r0), null]]), q = [[c0, r0]]; for (let i = 0; i < q.length; i++) { const [c, r] = q[i]; for (const [a, b] of [[c, r + 1], [c - 1, r], [c + 1, r], [c, r - 1]]) { const k = this.k(a, b); if (!von.has(k) && this.frei(a, b)) { von.set(k, [c, r]); q.push([a, b]); } } } return { von, q }; },
  pfad(von, c, r) { const p = []; let n = [c, r]; while (n) { p.push(n); n = von.get(this.k(n[0], n[1])); } p.reverse(); p.shift(); return p; },
  legeEi() {
    if (!this.zu) return this.nein('Erst muss der Eingang zu sein. Sonst fressen Räuber die Eier.');
    const frei = this.kfelder.size - this.brut.length - this.legen; if (this.kfelder.size < 6) return this.nein('Die Kammer braucht mindestens 6 Felder.');
    if (frei <= 0) return this.nein('Jedes Ei braucht ein eigenes Feld. Vergrößere die Kammer!');
    if (this.kraft - this.legen * 3 < 4) return this.nein('Dafür reicht die Kraft nicht mehr.'); this.legen++; Ton.spiel('tipp');
  },
  nein(t) { Ton.spiel('nein'); Anzeige.meldung(t, true); },
  aufgabe() {
    const q = this.q, { von, q: orte } = this.suche(q.c, q.r), geh = (c, r, tun, tt) => { q.weg = this.pfad(von, c, r); q.tun = tun; q.tt = tt; };
    if (this.wunschZu && !this.zu) {
      if (!this.graben.has(this.k(EIN, 1))) { this.wunschZu = false; this.nein('Grabe zuerst tiefer. Du musst selbst unter der Erde sein.'); }
      else if (von.has(this.k(EIN, 1))) return geh(EIN, 1, { art: 'zu' }, 1);
    }
    if (this.fuettern.length) { const b = this.fuettern[0]; if (this.brut.includes(b) && b.st === 'larve' && b.hungrig && von.has(this.k(b.c, b.r))) return geh(b.c, b.r, { art: 'futter', b }, .7); this.fuettern.shift(); }
    if (this.legen > 0) { const f = [...this.kfelder].map(s => s.split(',').map(Number)).sort((a, b) => b[1] - a[1] || a[0] - b[0]).find(([c, r]) => von.has(this.k(c, r)) && !this.brut.some(b => b.c === c && b.r === r)); if (f) return geh(f[0], f[1], { art: 'ei' }, .7); this.legen = 0; }
    if (this.marken.size) for (const [c, r] of orte) for (const [a, b] of [[c, r + 1], [c - 1, r], [c + 1, r], [c, r - 1]]) if (this.marken.has(this.k(a, b))) return geh(c, r, { art: 'grab', c: a, r: b }, .42);
  },
  schritt(dt) {
    if (this.fertig) return; this.t += dt; const q = this.q; this.kraft -= S().verbrauch * dt; this.kfelder = this.kammer();
    if (!q.tun) this.aufgabe();
    if (q.weg.length) { const [c, r] = q.weg[0], tx = this.mx(c), ty = r < 0 ? -16 : this.mx(r) + 3, dx = tx - q.x, dy = ty - q.y, d = Math.hypot(dx, dy), v = 190 * dt; q.lauf = (q.lauf || 0) + dt * 16; if (Math.abs(dx) > 2) q.blick = Math.sign(dx); q.a = Math.abs(dy) > Math.abs(dx) ? Math.sign(dy) : 0; if (d <= v) { q.x = tx; q.y = ty; q.c = c; q.r = r; q.weg.shift(); } else { q.x += dx / d * v; q.y += dy / d * v; } }
    else if (q.tun) { q.lauf = (q.lauf || 0) + dt * 9; q.tt -= dt; if (q.tun.art === 'grab') { q.a = q.tun.r > q.r ? 1 : q.tun.r < q.r ? -1 : 0; if (q.tun.c !== q.c) q.blick = Math.sign(q.tun.c - q.c); if (Math.random() < dt * 30) this.kruemel(this.mx(q.tun.c), this.mx(q.tun.r), 1); } if (q.tt <= 0) { const a = q.tun; q.tun = null; this.erledigt(a); } }
    else if (!q.tun) { q.a = 0; }
    /* Brut */
    for (const b of this.brut) {
      b.t += dt;
      if (b.st === 'ei' && b.t > 6) { b.st = 'larve'; b.t = 0; b.hungrig = true; if (!this.gelesen.larve) { this.gelesen.larve = 1; Anzeige.meldung('Eine Larve ist geschlüpft! Tippe sie an, damit die Königin sie füttert (5 Kraft).', true, 7); } }
      else if (b.st === 'larve' && b.hungrig && b.t > S().hunger) { b.weg = true; this.verloren++; Ton.spiel('nein'); Anzeige.meldung('Eine Larve ist verhungert. Füttere rechtzeitig!', true); }
      else if (b.st === 'larve' && !b.hungrig && b.t > 3) { b.st = 'puppe'; b.t = 0; }
      else if (b.st === 'puppe' && b.t > 7) { b.st = 'ameise'; b.t = 0; b.x = this.mx(b.c); Ton.spiel('schluepf'); }
    }
    this.brut = this.brut.filter(b => !b.weg);
    /* Laufkäfer auf Beutezug */
    const k = this.kaefer, ziel = this.mx(EIN); k.ph += dt * 12;
    if (k.art === 'warte' && (k.t -= dt) <= 0) { k.art = 'kommt'; k.x = SP * Z + 420; Ton.spiel('alarm'); if (!this.zu) Anzeige.meldung('Ein Laufkäfer kommt! Verschließe den Eingang!', true, 6); }
    if (k.art === 'kommt') { Ton.gefahr = !this.zu; k.x -= 62 * dt; if (k.x <= ziel + 34) { if (this.zu) { k.art = 'geht'; Anzeige.meldung('Der Käfer findet nur Erde und läuft weiter. Gut gemacht!'); } else { k.art = 'geht'; this.kraft -= S().biss; Ton.spiel('biss'); Anzeige.meldung(`Der Käfer hat dich erwischt! Das kostet ${S().biss} Kraft. Mach den Eingang zu!`, true, 6); } Ton.gefahr = false; } }
    if (k.art === 'geht') { k.x -= 90 * dt; if (k.x < -500) { k.art = this.zu ? 'fort' : 'warte'; k.t = 14; } }
    for (const p of this.partikel) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.t -= dt; } this.partikel = this.partikel.filter(p => p.t > 0);
    /* Ende? */
    const fertigK = this.brut.filter(b => b.st === 'ameise').length, lebend = this.brut.length;
    if (this.kraft <= 0) { this.kraft = 0; this.fertig = true; this.anzeige(); return niederlage(0, 'Die Königin hat keine Kraft mehr. Tipp: Grabe nur so viel wie nötig. Und zähle vorher, was jedes Kind kostet: 3 für das Ei und 5 für das Futter.'); }
    if (lebend + this.legen < 4 && this.kraft < 8 && this.brut.every(b => b.st !== 'larve' || !b.hungrig) && fertigK + 0 < 4 && !this.brut.some(b => b.st !== 'ameise')) { this.fertig = true; return niederlage(0, `Für ein Volk brauchst du mindestens 4 Töchter. Es sind ${fertigK}. Spare beim Graben, dann bleibt mehr Kraft für die Kinder.`); }
    if (fertigK >= 8 || (fertigK >= 4 && lebend === fertigK && !this.legen && this.kraft < 8)) this.sieg();
  },
  sieg() { if (this.fertig) return; this.fertig = true; const n = this.brut.filter(b => b.st === 'ameise').length; ergebnis(0, 'Dein Volk lebt!', `${n} Töchter sind geschlüpft. Sie öffnen jetzt das Nest und suchen Futter. Die Königin legt von nun an nur noch Eier.`, [['4 Töchter großziehen', n >= 4], ['6 Töchter großziehen', n >= 6], ['8 Töchter großziehen', n >= 8]]); },
  erledigt(a) {
    if (a.art === 'grab') { const k = this.k(a.c, a.r); if (!this.marken.has(k)) return; this.marken.delete(k); this.graben.add(k); this.kraft -= 1; this.kruemel(this.mx(a.c), this.mx(a.r), 7); Ton.spiel('grab'); }
    if (a.art === 'zu') { this.zu = true; this.wunschZu = false; this.graben.delete(this.k(EIN, 0)); this.kraft -= 2; Ton.spiel('los'); this.kruemel(this.mx(EIN), 20, 10); Anzeige.meldung('Der Eingang ist zu. Jetzt bist du sicher.'); }
    if (a.art === 'ei' && this.legen > 0) { this.legen--; this.kraft -= 3; this.brut.push({ c: this.q.c, r: this.q.r, st: 'ei', t: 0, ph: Math.random() * 9 }); Ton.spiel('ei'); }
    if (a.art === 'futter') { this.fuettern.shift(); if (a.b.hungrig && this.brut.includes(a.b)) { a.b.hungrig = false; a.b.t = 0; this.kraft -= 5; Ton.spiel('futter'); } }
  },
  kruemel(x, y, n) { if (this.partikel.length < 90) for (let i = 0; i < n; i++) this.partikel.push({ x: x + (Math.random() - .5) * 26, y: y + (Math.random() - .5) * 26, vx: (Math.random() - .5) * 120, vy: -Math.random() * 110, t: .35 + Math.random() * .3 }); },
  anzeige() {
    this.kfelder = this.kammer(); const K = this.kfelder.size, n = this.brut.filter(b => b.st === 'ameise').length, tief = [...this.graben].some(f => this.feucht(+f.split(',')[1]));
    Anzeige.setze('kraft', Math.max(0, Math.ceil(this.kraft)), this.kraft < 20); Anzeige.setze('brut', this.brut.length - n); Anzeige.setze('kinder', n);
    Anzeige.ziele([['Gang bis zur richtigen Erde', tief || K > 0], [`Kammer mit 6 Feldern (${Math.min(K, 99)})`, K >= 6], ['Eingang verschließen', this.zu], [`Mindestens 4 Töchter (${n})`, n >= 4]]);
    this.bZu.hidden = this.zu || !this.graben.has(this.k(EIN, 1)); this.bEi.hidden = !this.zu; this.bFertig.hidden = n < 4 || this.brut.length > n;
    if (this.wunschZu) this.bZu.textContent = 'Königin kommt …'; else this.bZu.textContent = 'Eingang verschließen (2 Kraft)';
    const zeig = (b, an) => { if (b.classList.contains('zeig') !== !!an) b.classList.toggle('zeig', !!an); }; zeig(this.bZu, K >= 6 && !this.zu); zeig(this.bEi, this.zu && !this.brut.length && !this.legen);
    const ab = K < 6 && this.marken.size > 0 && !this.q.tun && !this.q.weg.length && !this.letzte;
    Anzeige.hinweis(ab ? 'Dort kommt die Königin nicht hin. Verbinde die Felder mit ihrem Gang. Die Hand zeigt den Weg.'
      : !this.graben.size && !this.marken.size ? 'Schritt 1: Halte den Finger auf die Erde unter der Königin. Wische nach unten, um die Steine herum. 1 Feld kostet 1 Kraft.'
      : !tief ? 'Schritt 2: Wische weiter bis in die braune, feuchte Erde. Nur dort trocknen die Eier nicht aus.'
      : K < 6 ? `Schritt 3: Jetzt eine Kammer! Wische hier hin und her, bis 6 Felder frei sind, 2 übereinander und 3 nebeneinander. Fertig: ${K} von 6.`
      : !this.zu ? 'Schritt 4: Jetzt schnell den Eingang verschließen!'
      : !this.brut.length ? 'Schritt 5: Ein Kind kostet 3 Kraft fürs Ei und 5 fürs Futter. Für wie viele Kinder reicht deine Kraft?'
      : this.brut.some(b => b.hungrig) ? 'Schritt 6: Tippe hungrige Larven an, bevor ihr Kreis leer ist.' : 'Du kannst die Kammer noch vergrößern und weitere Eier legen.');
  },
  feld(px, py) { const [x, y] = welt(px, py), c = Math.floor(x / Z), r = Math.floor(y / Z); return c >= 0 && c < SP && r >= 0 && r < RE ? [c, r] : null; },
  runter(px, py) {
    const [x, y] = welt(px, py); let best = null, bd = 34; for (const b of this.brut) if (b.st === 'larve' && b.hungrig) { const d = Math.hypot(this.mx(b.c) - x, this.mx(b.r) - y); if (d < bd) { bd = d; best = b; } }
    if (best) { if (this.kraft < 5) this.nein('Dafür reicht die Kraft nicht mehr.'); else if (!this.fuettern.includes(best)) { this.fuettern.push(best); Ton.spiel('tipp'); } return 'fertig'; }
    const f = this.feld(px, py); if (!f) return 'schieben'; this.warDa = this.marken.has(this.k(...f)) && this.k(...f); this.letzte = null; this.gezogen = false; this.ziehe(px, py); return 'zeichnen';
  },
  ziehe(px, py) {
    const f = this.feld(px, py); if (!f) return; const von = this.letzte || f, n = Math.max(1, Math.abs(f[0] - von[0]) + Math.abs(f[1] - von[1]));
    for (let i = 0; i <= n; i++) { const c = Math.round(von[0] + (f[0] - von[0]) * i / n), r = Math.round(von[1] + (f[1] - von[1]) * i / n), k = this.k(c, r); if (r === 0 && c !== EIN) { if (n === 1 && !this.letzte) Anzeige.meldung('Der Eingang ist unter der Königin. Fang dort an.', true); } else if (!this.graben.has(k) && !this.steine.has(k) && !(this.zu && r === 0)) this.marken.add(k); }
    if (this.letzte && this.k(...f) !== this.k(...this.letzte)) this.gezogen = true; this.letzte = f;
  },
  hoch() { if (this.warDa && !this.gezogen) this.marken.delete(this.warDa); /* Antippen hebt eine Markierung auf */ this.letzte = null; Ton.spiel('tipp'); }, abbruch() { this.letzte = null; },
  gang(w, f, innen) { /* alle Gänge als eine weiche Form */
    g.strokeStyle = g.fillStyle = f; g.lineWidth = w; g.beginPath(); const G = this.graben;
    for (const s of G) { const i = s.indexOf(','), c = +s.slice(0, i), r = +s.slice(i + 1), x = this.mx(c), y = this.mx(r); g.moveTo(x, y); g.lineTo(x + .1, y); if (G.has(this.k(c + 1, r))) { g.moveTo(x, y); g.lineTo(x + Z, y); } if (G.has(this.k(c, r + 1))) { g.moveTo(x, y); g.lineTo(x, y + Z); } if (r === 0) { g.moveTo(x, y); g.lineTo(x, -6); } }
    g.stroke(); for (const s of G) { const [c, r] = s.split(',').map(Number); if (G.has(this.k(c + 1, r)) && G.has(this.k(c, r + 1)) && G.has(this.k(c + 1, r + 1))) g.fillRect(this.mx(c), this.mx(r), Z, Z); }
  },
  /* Hintergrund ohne WebGL: gemalte Erde, Gänge, Käfer */
  flach() {
    const E = this.zeigErde, x0 = E.x0; rand(E, this.zeigHalme); himmel(x0, E.w, 0, uhr); g.drawImage(this.zeigHalme, x0, -122, E.w, 130);
    const [, unten] = welt(0, vh); if (unten > 1090) { g.fillStyle = '#51424a'; g.fillRect(x0, 1080, E.w, unten); } g.drawImage(E, x0, 0, E.w, E.h);
    g.lineCap = g.lineJoin = 'round';
    /* Käfer oben */
    const k = this.kaefer; if (k.art === 'kommt' || k.art === 'geht') { g.save(); g.translate(k.x, -30); g.scale(-1, .8); g.drawImage(Bild.kaefer[Math.floor(k.ph) % 6], -52, -45, 120, 90); g.restore(); }
    g.save(); g.beginPath(); g.rect(x0, -4, E.w, 2000); g.clip(); this.gang(45, '#3c1d10'); this.gang(36, '#c08a54'); g.restore();
  },
  male() {
    const d = Schnitt.male(this); kameraTransform(); g.lineCap = g.lineJoin = 'round'; if (!d) this.flach();
    if (this.kfelder && !d) for (const f of this.kfelder) { const [c, r] = f.split(',').map(Number); g.fillStyle = 'rgba(255,240,205,.2)'; g.fillRect(c * Z + 3, r * Z + 3, Z - 6, Z - 6); }
    if (this.zu && !d) { g.fillStyle = '#b07c42'; oval(g, this.mx(EIN), 18, 21, 20); g.fillStyle = '#d9a765'; oval(g, this.mx(EIN) - 5, 10, 8, 5); }
    if (!d) for (const s of this.steine) { const [c, r] = s.split(',').map(Number), x = this.mx(c), y = this.mx(r); g.fillStyle = 'rgba(30,14,6,.4)'; oval(g, x + 2, y + 4, 22, 18); g.fillStyle = '#8b8794'; oval(g, x, y, 21, 17, c); g.fillStyle = '#b5b1bc'; oval(g, x - 5, y - 6, 10, 5, -.3); }
    /* Markierte Felder */
    g.fillStyle = 'rgba(255,236,150,.55)'; g.strokeStyle = '#fff6c8'; g.lineWidth = 2; g.setLineDash([6, 5]); for (const s of this.marken) { const i = s.indexOf(','), c = +s.slice(0, i), r = +s.slice(i + 1); g.beginPath(); g.roundRect(c * Z + 5, r * Z + 5, Z - 10, Z - 10, 9); g.fill(); g.stroke(); } g.setLineDash([]);
    const hungrig = this.brut.find(b => b.hungrig && !this.fuettern.includes(b)), zeigHand = hungrig && !this.brut.some(b => b.st === 'ameise') ? [this.mx(hungrig.c), this.mx(hungrig.r)] : null;
    /* Brut */
    for (const b of this.brut) {
      const [x, y] = d ? Schnitt.auf(this.mx(b.c), this.mx(b.r) + 6) : [this.mx(b.c), this.mx(b.r) + 6], w = Math.sin(uhr * 4 + (b.ph || 0)); if (d && (b.st !== 'larve' || !b.hungrig)) continue;
      if (b.st === 'ei') { g.fillStyle = '#fff8e6'; oval(g, x, y, 5, 7.5, .3); g.fillStyle = '#fff'; oval(g, x - 1.5, y - 3, 1.5, 2); }
      if (b.st === 'larve') { if (!d) { g.fillStyle = '#fff1cf'; for (let i = 0; i < 5; i++) oval(g, x - 10 + i * 5, y - Math.sin(i * .8) * 5 + w, 5.6, 6.4); g.fillStyle = '#2b1a17'; oval(g, x + 11, y + w - 1, 1.2, 1.6); } if (b.hungrig) { const f = 1 - b.t / S().hunger, dran = this.fuettern.includes(b); g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.arc(x, y - 2, 18, 0, TAU); g.stroke(); g.strokeStyle = dran ? '#8fe05a' : f < .35 ? '#ff5a4a' : '#ffcf3f'; g.beginPath(); g.arc(x, y - 2, 18, -TAU / 4, -TAU / 4 + TAU * f); g.stroke(); } }
      if (b.st === 'puppe') { g.fillStyle = '#e2bf86'; oval(g, x, y, 13, 8, .1); g.strokeStyle = 'rgba(120,80,35,.5)'; g.lineWidth = 1.2; for (const d of [-6, 0, 6]) { g.beginPath(); g.ellipse(x + d, y, 2, 7, .1, -1.4, 1.4); g.stroke(); } }
      if (b.st === 'ameise') { g.save(); g.translate(x + w * 7, y); g.scale(Math.cos(uhr * 4 + b.ph) < 0 ? -1 : 1, 1); const s = Bild.tochter[Math.floor(uhr * 12 + b.ph) % 6]; g.drawImage(s, -17, -14, 34, 27); g.restore(); }
    }
    if (!d) { const q = this.q; g.save(); g.translate(q.x, q.y); g.scale(q.blick * 1.18, 1.18); if (q.a) g.rotate(q.a * 1.35); const s = Bild.koenigin[Math.floor(q.lauf || uhr * 3) % 6]; g.drawImage(s, -29, -23, 54, 40); g.restore();
    g.fillStyle = '#c99a62'; for (const p of this.partikel) g.fillRect(p.x, p.y, 4, 4); }
    Grabhilfe.mission1(this); if (zeigHand) { const p = schirm(...zeigHand); g.setTransform(dpr, 0, 0, dpr, 0, 0); hand(p[0], p[1]); }
  }
};



/* Öffnet sich das Fenster unter dem Finger, darf derselbe Tipp nicht gleich einen Knopf darin drücken */
let wahlSeit = 0; $('#wahl').addEventListener('click', e => { if (e.isTrusted && performance.now() - wahlSeit < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
function zeigeWahl(w) {
  if (w && !wahlOffen) wahlSeit = performance.now(); wahlOffen = w; const e = $('#wahl'); e.hidden = !w; $('#unten').hidden = !!w; if (!w) return;
  e.querySelector('h3').textContent = w.t; e.querySelector('p').innerHTML = w.x; const t = $('#teile'), u = $('#wahlEnde'), pl = $('#plan'); t.innerHTML = u.innerHTML = pl.innerHTML = ''; t.hidden = !w.wahl; pl.hidden = !w.plan;
  if (w.plan) w.plan.forEach((n, i) => { const b = knopf(pl, `<b>${i + 1}</b>${n}${i ? '<i>×</i>' : ''}`, () => { if (i) w.weg(i); }, i ? '' : 'jetzt', i ? `Aufgabe ${i + 1} streichen` : 'Aktuelle Aufgabe'); b.disabled = !i; });
  const me = $('#menge'); me.innerHTML = ''; me.hidden = !w.wahl; w.sende = null;
  if (w.wahl) { /* frei | gebraucht | ausgewählt: erst sehen und rechnen, dann losschicken */
    let n = 0, bruch = null; const frei = () => Math.min(w.frei, w.freiFn ? w.freiFn() : M2.freie()), kasten = (t, v) => { const d = document.createElement('div'); d.innerHTML = `<b>${v}</b><small>${t}</small>`; me.append(d); return d; }; kasten('frei', w.frei); if (w.schon) kasten('schon dabei', w.schon); if (w.braucht) kasten(w.brauchtText || 'pro Stück', w.braucht);
    const k = document.createElement('div'); k.className = 'gew'; me.append(k); M3.haltKnopf(k, '−', () => setze(n - 1), 'Eine weniger'); const z = document.createElement('div'); z.innerHTML = '<b>0</b><small>ausgewählt</small>'; k.append(z); M3.haltKnopf(k, '+', () => setze(n + 1), 'Eine mehr');
    const teile = BRUCH.map(([f, name]) => knopf(t, torte(f) + name, () => { if (bruch === f) return w.sende(); setze(Math.max(1, Math.round(w.frei * f)), f); }));
    const los = knopf(u, 'Losschicken', () => w.sende(), 'haupt'); los.id = 'losKnopf';
    const setze = (v, f = null) => { n = clamp(v, 0, frei()); bruch = f; z.firstChild.textContent = n; teile.forEach((b, i) => { b.classList.toggle('an', BRUCH[i][0] === f); b.setAttribute('aria-pressed', BRUCH[i][0] === f); }); los.disabled = !n; los.textContent = n ? `${n} losschicken` : 'Losschicken'; Ton.spiel('tipp'); };
    w.sende = () => { const m = Math.min(n, frei()); if (!m) return Ton.spiel('nein'); zeigeWahl(null); w.wahl(bruch, m); const name = bruch && BRUCH.find(b => b[0] === bruch)[1]; Anzeige.meldung(bruch === 1 ? `Alle ${m} ${w.wesen || 'Ameisen'} laufen los.` : name ? `${name} von ${w.frei} ${w.frei * bruch % 1 ? 'sind ungefähr' : 'sind'} ${m}.` : `${m} ${w.wesen || (m === 1 ? 'Ameise' : 'Ameisen')} ${m === 1 ? 'läuft' : 'laufen'} los.`); }; los.disabled = true;
  }
  for (const [n, fn, kl] of w.knoepfe || []) knopf(u, n, () => { zeigeWahl(null); fn(); }, kl || ''); knopf(u, w.ab, () => zeigeWahl(null), 'leise');
}
/* Zeiger für die Einführung */
ICON.reihum = svg('<path d="M5 12a7 7 0 0 1 12-5l2 2M19 4v5h-5M19 12a7 7 0 0 1-12 5l-2-2M5 20v-5h5"/>');
ICON.sonne2 = svg('<circle cx="12" cy="12" r="4.6" fill="#ffd23f" stroke="#ffd23f"/><path stroke="#ffd23f" d="M12 2v2.500M12 19.500V22M2 12h2.500M19.5 12H22M5 5l1.7 1.700M17.3 17.3 19 19M5 19l1.7-1.700M17.3 6.7 19 5"/>'); ICON.mond2 = svg('<path d="M19.5 14.500A8.5 8.5 0 0 1 9.5 4.500a8.5 8.5 0 1 0 10 10z" fill="#dfe6ff" stroke="#dfe6ff"/><circle cx="17" cy="6" r=".9" fill="#fff" stroke="#fff"/>');
function hand(x, y) { /* goldener Pfeil, der auf das Ziel hüpft */
  const d = Math.abs(Math.sin(uhr * 3.2)) * 13; g.save(); g.lineJoin = g.lineCap = 'round'; for (let i = 0; i < 2; i++) { const q = (uhr * .8 + i * .5) % 1; g.strokeStyle = `rgba(255,201,74,${(1 - q) * .95})`; g.lineWidth = 5 * (1 - q) + 1.5; g.beginPath(); g.ellipse(x, y, 14 + q * 38, (14 + q * 38) * .72, 0, 0, TAU); g.stroke(); }
  g.translate(x, y - 14 - d); const form = () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(-24, -27); g.lineTo(-10.5, -27); g.lineTo(-10.5, -56); g.quadraticCurveTo(0, -62, 10.5, -56); g.lineTo(10.5, -27); g.lineTo(24, -27); g.closePath(); }; g.shadowColor = 'rgba(30,12,4,.5)'; g.shadowBlur = 12; g.shadowOffsetY = 5; form(); g.strokeStyle = '#4a2204'; g.lineWidth = 9; g.stroke(); g.shadowColor = 'transparent'; const v = g.createLinearGradient(0, -60, 0, 0); v.addColorStop(0, '#fff0b0'); v.addColorStop(.45, '#ffc93e'); v.addColorStop(1, '#f08a1c'); g.fillStyle = v; g.fill(); g.strokeStyle = '#fff6d2'; g.lineWidth = 2; g.stroke(); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.roundRect(-6.5, -53, 5, 26, 2.5); g.fill(); g.restore();
}
/* Fortschrittsbalken im Fenster der Ratgeberin; ohne n verschwindet er */
function fortschritt(i, n = 0) { const e = $('#lehrer .fortschritt'); e.hidden = !n; if (n) e.firstChild.style.width = i / n * 100 + '%'; }

/* ================= EINGABE ================= */
const finger = new Map(); let modus = null, kniff = 0, weit = 0;
cv.addEventListener('pointerdown', e => {
  { const m = $('#mehr'); if (m) m.hidden = true; }
  zeiger = e.pointerType; M2.hover = null;
  Ton.start(); if (szene === Menue || fensterOffen) return; if (wahlOffen) { zeigeWahl(null); return; } try { cv.setPointerCapture(e.pointerId); } catch (x) { /* egal */ }
  if (szene === M2) return Steuer.runter(e);
  finger.set(e.pointerId, [e.clientX, e.clientY]);
  if (finger.size === 1) { weit = 0; modus = e.button === 2 && szene.drehe ? 'drehen' : e.button === 1 || e.button === 2 ? 'schieben' : szene.runter(e.clientX, e.clientY); }
  else if (finger.size === 2) { if (modus === 'zeichnen') szene.abbruch(); modus = 'kniff'; zoomZiel = null; const [a, b] = [...finger.values()]; kniff = Math.hypot(a[0] - b[0], a[1] - b[1]); }
});
cv.addEventListener('pointermove', e => {
  if (szene === M2 && !fensterOffen) return Steuer.bewege(e);
  const v = finger.get(e.pointerId); if (!v) { if (e.pointerType === 'mouse') { zeiger = 'mouse'; schwebe(e.clientX, e.clientY); } return; } if (weit > 6 && modus !== 'zeichnen') cv.style.cursor = 'grabbing'; const n = [e.clientX, e.clientY];
  if (modus === 'kniff' && finger.size === 2) { const vor = [...finger.values()], mx = (vor[0][0] + vor[1][0]) / 2, my = (vor[0][1] + vor[1][1]) / 2; finger.set(e.pointerId, n); const [a, b] = [...finger.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; schiebe(x - mx, y - my); if (szene.drehe) { const w0 = Math.atan2(vor[1][1] - vor[0][1], vor[1][0] - vor[0][0]), w1 = Math.atan2(b[1] - a[1], b[0] - a[0]); szene.drehe(Math.atan2(Math.sin(w1 - w0), Math.cos(w1 - w0))); } if (kniff > 0) zoome(d / kniff, x, y); kniff = d; return; }
  finger.set(e.pointerId, n); weit += Math.hypot(n[0] - v[0], n[1] - v[1]);
  if (modus === 'zeichnen') for (const c of (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e])) szene.ziehe(c.clientX, c.clientY);
  else if (modus === 'schieben' && weit > 6) { schiebe(n[0] - v[0], n[1] - v[1]); }
  else if (modus === 'drehen') szene.drehe((v[0] - n[0]) * .006);
});
/* Maus über dem Spielfeld: zeigen, was ein Klick tut */
function schwebe(px, py) { let c = 'default'; if (szene === M2 && !fensterOffen && !wahlOffen) { M2.schwebe(px, py); c = M2.modus || (M2.sel.size && M2.hover) ? 'crosshair' : M2.hover ? 'pointer' : 'default'; } else if (szene === M5) c = M5.kammerBei(px, py) ? 'pointer' : 'grab'; else if (szene === M3) c = M3.kannPlanen() && M3.feld(px, py) ? 'crosshair' : 'grab'; else if (szene === M1) c = M1.feld(px, py) ? 'cell' : 'default'; if (cv.style.cursor !== c) cv.style.cursor = c; }
cv.addEventListener('pointerleave', () => { M2.hover = null; M2.geist = null; });
addEventListener('pointermove', e => { M2.hoverX = e.clientX; M2.hoverY = e.clientY; Steuer.amRand(e); }); document.documentElement.addEventListener('pointerleave', () => { Steuer.randWeg(); zoomZiel = null; }); addEventListener('blur', () => { Steuer.rand = null; });
function los(e) { if (Steuer.finger.has(e.pointerId)) return Steuer.hoch(e); if (!finger.delete(e.pointerId)) return; if (finger.size) { modus = finger.size === 1 ? 'warten' : modus; return; } const m = modus; modus = null; if (e.pointerType === 'mouse') cv.style.cursor = ''; if (m === 'drehen' && weit <= 6 && e.type === 'pointerup') { /* Rechtsklick: Befehl geben oder abbrechen */ if (M2.modus) M2.setzeModus(null); else szene.tipp(e.clientX, e.clientY); return; } if (e.type === 'pointercancel') { szene.abbruch && szene.abbruch(); return; } if (m === 'zeichnen') szene.hoch(e.clientX, e.clientY); else if (m === 'schieben' && weit <= 8 && szene.tipp) szene.tipp(e.clientX, e.clientY); }
cv.addEventListener('pointerup', los); cv.addEventListener('pointercancel', los); addEventListener('contextmenu', e => { if (szene !== Menue) e.preventDefault(); });
/* Die Lupe des Browsers (Doppeltipp auf dem iPhone, Spreizen auf dem Trackpad) soll nie anspringen. Tut sie es doch, führt der Weg zurück immer nach draußen. */
const lupe = () => !!window.visualViewport && visualViewport.scale > 1.02; if (window.visualViewport) visualViewport.addEventListener('resize', () => document.documentElement.classList.toggle('lupe', lupe()));
for (const n of ['dblclick', 'gesturestart']) document.addEventListener(n, e => { if (!lupe()) e.preventDefault(); }, { passive: false }); addEventListener('wheel', e => { if (e.ctrlKey && !lupe()) e.preventDefault(); }, { passive: false });
cv.addEventListener('wheel', e => { if (e.ctrlKey && lupe()) return; e.preventDefault(); if (szene === M2 && !fensterOffen && Steuer.rad(e)) return; if (szene !== Menue && !fensterOffen) zoomZu(Math.exp(-clamp(e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1) * (e.ctrlKey ? .009 : .0019), -.6, .6)), e.clientX, e.clientY); }, { passive: false });
let gruppeNr = null, truppNr = null, gruppeArt = null; /* Die Knöpfe werden laufend neu gebaut, darum die Nummer beim Drücken merken und erst beim Klick öffnen */
$('#gruppen').addEventListener('pointerdown', e => { const b = e.target.closest('button'); gruppeNr = b && b.dataset.nr ? +b.dataset.nr : null; truppNr = b && b.dataset.trupp ? +b.dataset.trupp : null; gruppeArt = b && b.dataset.art || null; });
$('#gruppen').addEventListener('click', e => { const b = e.target.closest('button'), tn = truppNr || (b && +b.dataset.trupp); truppNr = null; if (tn && szene === M2) { gruppeNr = null; Ton.start(); return void M2.truppHolen(tn); } const ga = gruppeArt || (b && b.dataset.art); gruppeArt = null; if (ga && szene === M2) { Ton.start(); const an = b && b.classList.contains('an'); M2.waehleArt(ga); if (an) Steuer.zeige([...M2.sel]); return; } const nr = gruppeNr !== null ? gruppeNr : b && b.dataset.nr ? +b.dataset.nr : null; gruppeNr = null; if (nr === null || szene !== M2) return; Ton.start(); const t = M2.gruppen().find(q => q.nr === nr); if (!t) return; const schon = M2.gewaehlt === t; M2.waehleGruppe(t); if (schon) Steuer.zeige([...M2.sel]); });
/* Auch die Befehle werden laufend erneuert: beim Drücken merken, beim Loslassen ausführen */
let befehlId = null; $('#aktionen').addEventListener('pointerdown', e => { const b = szene === M2 && e.target.closest('[data-b]'); befehlId = b ? b.dataset.b : null; }); $('#aktionen').addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (szene !== M2) return; const id = befehlId || (b && b.dataset.b); befehlId = null; if (id) M2.tu5(id, e.shiftKey); });
$('#ziele').addEventListener('click', () => $('#ziele').classList.toggle('zu'));
const miniTipp = e => { if (szene !== M2 || (e.type === 'pointermove' && !e.buttons)) return; const r = $('#mini').getBoundingClientRect(); cam.x = (e.clientX - r.left) / r.width * M2.W; cam.y = (e.clientY - r.top) / r.height * M2.H; M2.grenzen(); }; $('#mini').addEventListener('pointerdown', miniTipp); $('#mini').addEventListener('pointermove', miniTipp);
/* Karten der ausgewählten Arten: auch sie werden laufend erneuert, darum beim Drücken merken */
let artKarte = null; $('#info').addEventListener('pointerdown', e => { const b = e.target.closest('[data-k]'); artKarte = b ? b.dataset.k : null; }); $('#info').addEventListener('click', e => { const b = e.target.closest('[data-k]'), k = artKarte || (b && b.dataset.k); artKarte = null; if (k && szene === M2) { Ton.start(); M2.nurArt(k, e.shiftKey || e.ctrlKey || e.metaKey); } });
const taste = new Set();
addEventListener('keydown', e => {
  if (e.key === 'F1' && szene !== Menue && !fensterOffen) { e.preventDefault(); steuerHilfe(); return; } if (e.key === 'F10' && szene !== Menue && !fensterOffen) { const m = $('#mehr'); if (m) { e.preventDefault(); m.hidden = !m.hidden; if (!m.hidden) m.querySelector('button').focus(); return; } } if (typeof Innen !== 'undefined' && Innen.offen && Innen.taste(e)) { e.preventDefault(); return; } if (e.key === 'Escape') { if (fensterOffen) return; const me = $('#mehr'); if (me && !me.hidden) { me.hidden = true; return; } if (wahlOffen) zeigeWahl(null); else if (szene === M2) { if (M2.modus) M2.setzeModus(null); else M2.abwaehlen(); } return; } if (szene === Menue || fensterOffen || e.altKey || /INPUT|SELECT/.test(e.target.tagName)) return; if (szene === M2 && !wahlOffen && Steuer.taste(e)) { e.preventDefault(); return; } if (e.ctrlKey || e.metaKey) return;
  if (wahlOffen && '1234'.includes(e.key)) { const b = $('#teile').children[e.key - 1]; if (b) b.click(); return; }
  if (wahlOffen && e.key === 'Enter' && wahlOffen.sende) { e.preventDefault(); wahlOffen.sende(); return; }
  if (e.key === ' ') { e.preventDefault(); if (!e.repeat) setzePause(!pause); } else if (e.key === 'l') buch(); else if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); const s = [1, 2, 4], i = clamp(s.indexOf(tempo) + (e.key === 'PageUp' ? 1 : -1), 0, 2); if (s[i] !== tempo) setzeTempo(s[i]); } else if (e.key === 'x' && szene === M2) Alarm.hin(); else if (e.key === '0') $('#zoom').lastChild.click(); else if (e.key === '+') zoomZu(1.35); else if (e.key === '-') zoomZu(1 / 1.35); else taste.add(e.key.toLowerCase());
});
addEventListener('keyup', e => taste.delete(e.key.toLowerCase())); addEventListener('blur', () => taste.clear());
document.addEventListener('visibilitychange', () => { if (document.hidden && szene !== Menue && !pause) setzePause(true); if (!document.hidden) { ruheBild = 0; wecke(); } }); for (const e of ['focus', 'pageshow']) addEventListener(e, () => { ruheBild = 0; wecke(); });
{ const z = $('#zoom'); knopf(z, svg('<path d="M12 5v14M5 12h14"/>'), () => zoomZu(1.5), '', 'Näher heran (Taste +)'); knopf(z, svg('<path d="M5 12h14"/>'), () => zoomZu(1 / 1.5), '', 'Weiter weg (Taste -)'); knopf(z, svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/><circle cx="12" cy="12" r="2.4" fill="currentColor"/>'), () => { zoomZiel = null; if (szene.ueberblick) szene.ueberblick(); else szene.passe(); }, '', 'Ansicht zurücksetzen (Taste 0)'); }
/* Kompass: taucht auf, wenn die Karte gedreht oder geneigt ist, und stellt sie wieder gerade */
{ const k = $('#kompass'); k.innerHTML = ICON.kompass; k.onclick = () => { if (M2.d3) M2.d3.gerade(); wecke(); }; }
function kompassTakt() { const k = $('#kompass'), [d, n] = szene === M2 && M2.d3 ? M2.d3.blickW() : [0, 0], an = Math.abs(Math.sin(d / 2)) > .02 || Math.abs(n) > 3; if (k.hidden === an) k.hidden = !an; if (an) k.firstChild.style.transform = `rotate(${d}rad)`; }
let groesseT = 0; addEventListener('resize', () => { clearTimeout(groesseT); groesseT = setTimeout(groesse, 80); });

/* ================= SCHLEIFE ================= */
/* Bildgüte anpassen: bei Rucklern eine Stufe sparsamer. Bringt selbst die sparsamste Stufe nichts (etwa im Stromsparmodus mit festen 30 Bildern), zurück zum schönen Bild. Die Stufe wird gemerkt, beim nächsten Start aber wieder eine bessere versucht. */
/* Grafikstufe beim Start: feste Wahl aus dem Menü oder passend zum Gerät. War das Gerät neulich zu langsam, bleibt es sparsamer. */
const GRAFIK = { auto: 'Automatisch', ultra: 'Ultra', schoen: 'Schön', mittel: 'Mittel', spar: 'Sparsam' };
function grafikStufe() { const q = stand.grafik && stand.grafik.q; if (q && q !== 'auto') return { ultra: -1, schoen: 0, mittel: 1, spar: 3 }[q]; const e = M2.d3.empfehlung(); return stand.guete ? Math.max(e, stand.guete - 1) : e; }
function grafikFenster() {
  const o = stand.grafik = Object.assign({ q: 'auto' }, stand.grafik || {}), d3 = M2.d3, vor = JSON.stringify(o), name = () => ['Ultra', 'Schön', 'Mittel', 'Sparsam', 'Sehr sparsam'][d3.ultra() ? 0 : d3.stufe() + 1], chip = d3.geraet().replace(/^ANGLE \(([^,]*, )?/, '').replace(/ ?(\(0x|Direct3D|OpenGL|Vulkan).*$/, '').replace(/[,)]+$/, '').slice(0, 60), b = fenster(`<h2>Grafik</h2><p id="grafikInfo"></p><div id="grafikopt"></div>`, [['Fertig', () => { if (JSON.stringify(o) !== vor) d3.neuesLand(); }, 'haupt']]), e = b.querySelector('#grafikopt'), info = () => { b.querySelector('#grafikInfo').textContent = `Gerade: ${name()}.${chip ? ` Dein Grafikchip: ${chip}.` : ''}`; };
  Stadt.reihe(e, 'Qualität', Object.entries(GRAFIK), o.q, k => { o.q = k; if (k === 'auto') { delete stand.guete; gueteFest = false; gueteStart = 0; } d3.setzeStufe(grafikStufe()); info(); }); const d = document.createElement('div'); d.className = 'optreihe'; d.innerHTML = '<b>Effekte</b>'; for (const [k, t] of [['schatten', 'Schatten'], ['wolken', 'Wolkenschatten'], ['wasser', 'Glitzerndes Wasser'], ['leben', 'Schmetterlinge und Pollen'], ['gras', 'Dichte Wiese'], ['farben', 'Kräftige Farben']]) { const q = knopf(d, t, () => { o[k] = o[k] === false; q.setAttribute('aria-pressed', o[k] !== false); d3.effekte(); sichern(); }); q.setAttribute('aria-pressed', o[k] !== false); } e.append(d); info();
}
let gueteFest = false, gueteStart = 0;
function guete(zeit) { if (guete2(zeit)) szene.male(); }
function guete2(zeit) { if (gueteFest || zeit <= .024 || (stand.grafik && stand.grafik.q && stand.grafik.q !== 'auto')) return false; if (!gueteStart) gueteStart = zeit; if (szene.sparen()) { stand.guete = szene.d3.stufe(); sichern(); } else { gueteFest = true; if (zeit > gueteStart * .9) { szene.d3.setzeStufe(1); stand.guete = 1; sichern(); } } return true; }
let letzte = 0, rest = 0, anzT = 0, mess = 0, messN = 0;
/* Strom sparen: Bildschirme mit 120 Hz bekommen 60 Bilder, das Menü 30. In der Pause und hinter Fenstern wird nur gezeichnet, wenn sich etwas tut. */
var wachBis = 0, ruheBild = 0; function wecke() { wachBis = performance.now() + 600; } for (const e of ['pointerdown', 'pointermove', 'wheel', 'keydown', 'resize']) addEventListener(e, wecke, { passive: true, capture: true });
function bild(t) {
  requestAnimationFrame(bild); const steht = pause || (fensterOffen && !Innen.lebt()), still = szene !== Menue && steht && !zoomZiel && !taste.size && !Steuer.aktiv() && performance.now() > wachBis;
  const schau = szene === Menue && typeof Schau !== 'undefined' && Schau.an; if (t - letzte < (szene === Menue && schau !== 'film' ? 30 : 10.5)) return; if (still && t - ruheBild < 500) { letzte = t; mess = messN = 0; return; } ruheBild = t;
  const roh = (t - letzte) / 1000; letzte = t; const dt = Math.min(.1, Math.max(0, roh)); if (szene === Menue || !steht) uhr += dt;
  if (szene === Menue) { if (schau && !document.hidden) { Schau.bild(dt); return; } Menue.schritt(dt); Menue.male(); return; }
  if (!steht) { rest += dt * tempo * (wahlOffen ? (stand.stufe === 'entdecker' ? 0 : .2) : szene.modus ? .4 : 1); let n = 0; const grenze = tempo > 2 ? 26 : 14, bis = performance.now() + 24; /* lieber etwas langsamer als ruckeln */ while (rest >= 1 / 60 && n++ < grenze && (n < 5 || performance.now() < bis)) { rest -= 1 / 60; szene.schritt(1 / 60); if (szene.fertig) { rest = 0; break; } } if (rest > .25) rest = 0; }
  if (szene === M2) { if (!fensterOffen) Steuer.takt(dt); } else if (!fensterOffen) { const v = 520 * dt / cam.z, x = (taste.has('arrowright') || taste.has('d') ? 1 : 0) - (taste.has('arrowleft') || taste.has('a') ? 1 : 0), y = (taste.has('arrowdown') || taste.has('s') ? 1 : 0) - (taste.has('arrowup') || taste.has('w') ? 1 : 0); if (x || y) schiebe(-x * v * cam.z, -y * v * cam.z); if (szene.drehe) { const q = (taste.has('e') ? 1 : 0) - (taste.has('q') ? 1 : 0); if (q) szene.drehe(q * dt * 1.6); }
}
  zoomTakt(dt); if (Innen.lebt()) Innen.sorge(); else { szene.male(); kompassTakt(); } if ((anzT += dt) > .15) { anzT = 0; szene.anzeige(); Anzeige.takt(); if (Innen.offen) Innen.stand(); }
  /* Langsames Gerät: Auflösung senken statt ruckeln */
  if (roh < .2 && !still) { mess += roh; if (++messN >= 90) { const zeit = mess / messN; if (szene.sparen) guete(zeit); else if (zeit > .024 && Schnitt.geht() && (!stand.grafik || !stand.grafik.q || stand.grafik.q === 'auto') && M2.sparen()) { /* unter der Erde: 3D eine Stufe sparsamer */ } else if (zeit > .024 && schaerfe > 1) { schaerfe = Math.max(1, schaerfe - .5); const c = { ...cam }; dpr = schaerfe; cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); Object.assign(cam, c); } mess = messN = 0; } }
}
Bild.lade(); if (typeof Welt3D !== 'undefined') { Welt3D.anmelden(M2); }
szene = Menue; vw = innerWidth; vh = innerHeight; groesse(); if (M2.d3) M2.d3.setzeStufe(grafikStufe()); menue(); requestAnimationFrame(t => { letzte = t; bild(t); });
if (document.fonts) document.fonts.ready.then(() => { if (szene === Menue) Menue.passe(); });
