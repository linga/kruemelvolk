/* Krümelvolk – Offline-Speicher. Alle Dateien gehören zu genau einer Version (version.js), nie gemischt. */
importScripts('version.js');
const LAGER = 'kruemelvolk-' + self.KV_VERSION;
const DATEIEN = ['./', 'index.html', 'style.css', 'ui.css', 'stil.css', 'version.js', 'texte.js', 'ton.js', 'bild.js', 'boden.js', 'three.js', 'welt3d.js', 'felder.js', 'mission2.js', 'bauten.js', 'volk.js', 'steuer.js', 'mission3.js', 'frei.js', 'mission5.js', 'spiel.js', 'nest.js', 'stadt.js', 'zeit.js', 'kampf.js', 'jagd.js', 'tausch.js', 'einzeln.js', 'sicht.js', 'wege.js', 'duefte.js', 'gelaende.js', 'alarm.js', 'abwehr.js', 'rundgang.js', 'selbsttest.js', 'app.js', 'kampagne.js', 'geschichte.js', 'titel.js', 'bilder/m0.webp', 'bilder/m1.webp', 'bilder/m2.webp', 'bilder/m3.webp', 'bilder/m4.webp', 'bilder/m5.webp', 'bilder/m6.webp', 'bilder/m7.webp', 'bilder/m10.webp', 'bilder/m11.webp', 'bilder/m12.webp', 'bilder/m13.webp', 'bilder/m14.webp', 'bilder/pip.webp', 'bilder/grimma.webp', 'bilder/rufa.webp', 'bilder/silva.webp', 'bilder/titel.jpg', 'bilder/titel-hoch.jpg', 'bilder/ratgeberin.webp', 'bilder/koenigin.webp', 'bilder/ameise.webp', 'bilder/arbeiterin.webp', 'bilder/kampf.webp', 'bilder/saeure.webp', 'bilder/volk-weg.webp', 'bilder/volk-wald.webp', 'bilder/volk-blatt.webp', 'bilder/volk-schnapp.webp', 'bilder/volk-weber.webp',
  'manifest.webmanifest', 'privacy.html', 'LIZENZ-three.txt', 'fonts/LIZENZ-Andika.txt', 'fonts/LIZENZ-LilitaOne.txt', 'fonts/andika-latin-400-normal.woff2', 'fonts/andika-latin-700-normal.woff2', 'fonts/lilita-one-latin-400-normal.woff2',
  'icons/icon-48.png', 'icons/icon-96.png', 'icons/icon-144.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-192.png', 'icons/maskable-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(LAGER).then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('kruemelvolk-') && k !== LAGER).map(k => caches.delete(k)))).then(() => self.clients.claim())));
/* Zuerst aus dem Speicher: schnell und offline. Neues kommt nur über eine neue Version. */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(LAGER).then(async c => (await c.match(e.request, { ignoreSearch: true })) || fetch(e.request).catch(async () => (e.request.mode === 'navigate' && await c.match('index.html')) || Response.error())));
});
