/* Erzeugt aus app.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* ================= APP: alles rund um das Spiel =================
   Offline-Speicher, Spielstand als Datei, Vollbild, Fehler und Grafikausfall abfangen. */
const App = {
  neu: false, fehler: 0, seit: 0,
  mehr() {
    const b = fenster('<h2>More</h2><div class="liste" id="mehrliste"></div>', [['Back', null, 'haupt']]), e = b.querySelector('#mehrliste'), z = (t, f) => knopf(e, t, f);
    z('Deutsch', () => this.sprache()); z('Seeing and Reading', () => Sehen.fenster(() => this.mehr())); if (M2.d3) z('Graphics', grafikFenster); if (document.fullscreenEnabled) z('Full screen on or off', () => { schliesse(); this.vollbild(); }); z('Save game to a file', () => this.export()); z('Load game from a file', () => this.import()); z('Delete saved game', () => this.loesche()); z('Test Device', () => { schliesse(); Selbsttest.start(); }); z('About the Game', () => this.ueber());
  },
  /* Beide Fassungen teilen sich den Spielstand */
  sprache() { sichern(); location.href = (document.documentElement.lang === 'en' ? 'index.html?sprache=de' : 'en.html?sprache=en'); },
  ueber() { fenster(`<h2>Krümelvolk</h2><p>Version ${self.KV_VERSION}<br>A game by Humpert Games.</p><p>No ads, no purchases, no account. Your saved game stays on this device.</p><p>Questions or bugs: <a href="mailto:humpertgames@proton.me">humpertgames@proton.me</a></p><p><a href="privacy.html" target="_blank" rel="noopener">Privacy</a><br><a href="LIZENZ-three.txt" target="_blank" rel="noopener">Three.js (MIT licence)</a><br><a href="fonts/LIZENZ-Andika.txt" target="_blank" rel="noopener">Andika font (OFL)</a><br><a href="fonts/LIZENZ-LilitaOne.txt" target="_blank" rel="noopener">Lilita One font (OFL)</a></p>`, [['Back', () => this.mehr(), 'haupt']]); },
  vollbild() { try { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (p) p.catch(() => {}); } catch (e) { /* egal */ } },
  export() { const a = document.createElement('a'), d = new Date(), u = URL.createObjectURL(new Blob([JSON.stringify({ spiel: 'kruemelvolk', version: self.KV_VERSION, stand })], { type: 'application/json' })); a.href = u; a.download = `kruemelvolk-spielstand-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); },
  import() { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = async () => { const f = i.files[0]; if (!f) return; let t = ''; try { t = f.size < 4e6 ? await f.text() : ''; } catch (e) { /* unten */ } const o = this.lies(t); if (!o) return fenster('<h2>That Did Not Work</h2><p>This file does not contain a Krümelvolk saved game.</p>', [['Back', () => this.mehr(), 'haupt']]); fenster('<h2>Load This Saved Game?</h2><p>It will replace your current saved game.</p>', [['Load', () => { stand = o; sichern(); location.reload(); }], ['Keep', () => this.mehr(), 'haupt']]); }; i.click(); },
  lies(t) { try { const o = JSON.parse(t); return o && o.spiel === 'kruemelvolk' && o.stand && typeof o.stand === 'object' && !Array.isArray(o.stand) ? guterStand(o.stand) : null; } catch (e) { return null; } },
  loesche() { fenster('<h2>Delete Everything?</h2><p>Your stars, field guide and ant city will be gone. This cannot be undone.</p>', [['Delete Everything', () => { this.geloescht = true; try { localStorage.removeItem(SCHLUESSEL); localStorage.removeItem(SCHLUESSEL + '.alt'); } catch (e) { /* egal */ } location.reload(); }], ['Keep', () => this.mehr(), 'haupt']]); },
  /* Ein einzelner Fehler stört nicht. Häufen sie sich, sichern und fragen, statt einzufrieren. */
  panne(m) {
    m = String(m && m.message || m || ''); if (Selbsttest.laeuft || !m || /ResizeObserver|^Script error/.test(m)) return; stand.fehler = [{ t: new Date().toISOString(), v: self.KV_VERSION, nr: szene === Menue ? 'menue' : szene.nr, m: m.slice(0, 200) }, ...(stand.fehler || [])].slice(0, 5); const j = performance.now(); if (j - this.seit > 5000) { this.fehler = 0; this.seit = j; } if (++this.fehler !== 3 || szene === Menue || fensterOffen) return;
    fenster('<h2>Oops!</h2><p>Something went wrong here. Your last saved game is still there.</p>', [['Continue', null, 'haupt'], ['To Main Menu', menue]]);
  },
  /* Startet Windows den Grafiktreiber neu, sind alle vorgezeichneten Bilder leer (Platten, Steine, Hintergrund im Nest). Dann wird alles neu gemalt. */
  neuMalen() {
    Bild.lade(); Innen.grund = null; M2.bgs = {}; M1.zeigErde = M1.zeigHalme = null; for (const m of [M3, M5]) if (m) m.zeigErde = m.zeigHalme = null; if (szene === M1 || szene === M3 || szene === M5) { M1.zeigErde = szene.zeigErde = Bild.erde(-900, 900 * 2 + SP * Z, 1100, 6 * Z + 0, 11 * Z); M1.zeigHalme = szene.zeigHalme = Bild.halme(-900, 1800 + SP * Z); }
    if (szene === M2 && !M2.d3) M2.bg = M2.bgs[M2.nr] = Bild.gehweg(M2.W, M2.H, M2.nest, M2.hind, M2.f.kante, M2.f.farben); if (M2.d3) M2.d3.neuesLand(); groesse(); wecke();
  },
  grafik() {
    const c = document.getElementById('bild3d'); let uhrW = 0, malT = 0, warPause = false; const male = () => { clearTimeout(malT); malT = setTimeout(() => this.neuMalen(), 80); }; cv.addEventListener('contextrestored', male);
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); if (szene !== M2 || !M2.d3) return; if (M2.nr === 9) Stadt.sichere(); if (M2.nr === 8) Frei.sichere(); warPause = pause; pause = true; clearTimeout(uhrW); uhrW = setTimeout(() => { if (Innen.offen) Innen.zu(); fenster('<h2>Graphics Lost</h2><p>Your device has stopped the 3D graphics. Your game is saved. Reload to continue.</p>', [['Reload', () => location.reload(), 'haupt']]); }, 5000); });
    c.addEventListener('webglcontextrestored', () => { clearTimeout(uhrW); setTimeout(() => { if (!M2.d3) return;
      /* Das war zu viel für das Gerät: bei „Automatisch“ eine Stufe sparsamer weitermachen und merken */ if (!stand.grafik || !stand.grafik.q || stand.grafik.q === 'auto') { const n = M2.d3.ultra() ? 0 : Math.min(3, M2.d3.stufe() + 1); stand.guete = Math.min(3, n + 1); sichern(); M2.d3.setzeStufe(n); } this.neuMalen(); if (szene === M2) { pause = warPause; M2.male(); Anzeige.meldung('The graphics stopped for a moment. On we go.', false, 4); } }, 120); });
  },
  start() {
    addEventListener('error', e => this.panne(e.error || e.message)); addEventListener('unhandledrejection', e => this.panne(e.reason)); this.grafik(); try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { /* egal */ }
    if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol) || window.top !== window) return; const alt = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (alt) { this.neu = true; if (szene === Menue && !fensterOffen) { const t = Titel.offen(); menue(); if (t) Titel.auf(); } } });
    /* Erst wenn das Spiel fertig geladen ist, damit sich die Downloads nicht in die Quere kommen */ const an = () => setTimeout(() => navigator.serviceWorker.register('sw.js').then(r => { document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); }); }).catch(() => {}), 1500); try { sessionStorage.removeItem('neu'); } catch (e) { /* egal */ } if (document.readyState === 'complete') an(); else addEventListener('load', an);
  }
};
try { App.start(); } catch (e) { console.warn(e); }
