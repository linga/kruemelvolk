'use strict';
/* 3D-Ansicht für Mission 2. Die Spielregeln stehen weiter in spiel.js; hier wird nur gezeigt.
   Spielkoordinaten (x, y) liegen am Boden: x -> x, y -> z, Höhe -> y. 1 Einheit = 1 Spielpunkt. */
const Welt3D = (() => {
  const T = window.THREE, FOV = 38, HALB = Math.tan(FOV / 2 * Math.PI / 180);
  const ZW = Math.PI * 2, uZeit = { value: 0 };
  let r, sc, kam, sonne, spiel, dreh = 0, kipp = 0, sparStufe = 0, verfolgt = null, folgeAn = false, folgeW = 1;
  const kamP = new T.Vector3(), kamZ = new T.Vector3();

  /* ---------- Boden: Höhe an jeder Stelle, ohne Tabelle ---------- */
  const mod = (a, n) => ((a % n) + n) % n;
  let NX = 900, NY = 660, versatz = 0, land = null, landNr = -1; const kante = y => 560 + versatz + Math.sin(y / 120) * 46 + Math.sin(y / 47) * 20;
  const huegel = d => d < 17 ? -14 : d < 34 ? -14 + (d - 17) * 2 : d < 92 ? 20 * Math.pow(1 - (d - 34) / 58, 1.4) : 0;
  const wiese = (x, y) => 5 + Math.sin(x / 70) * 2 + Math.sin(y / 53 + x / 90) * 2;
  function hoehe(x, y) {
    const dx = x - NX, dy = y - NY, d = dx * dx + dy * dy; if (d < 8464) return huegel(Math.sqrt(d));
    const k = kante(y); if (x < k - 6) return wiese(x, y) * Math.min(1, (k - x) / 40);
    const z = Math.floor((y + 30) / 352), q = mod(x - 560 + mod(z, 2) * 170, 372); return mod(y + 30, 352) < 316 && q < 336 ? 0 : -6;
  }

  /* ---------- Bausteine ---------- */
  const mat4 = (x, y, z, rx = 0, ry = 0, rz = 0, a = 1, b = a, c = a) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(a, b, c));
  function teil(geo, farbe, m, bein = null) { /* bein = [Phase, Schwung innen, Schwung außen, Länge] */
    let q = geo.index ? geo.toNonIndexed() : geo.clone(); q.deleteAttribute('uv'); if (m) q.applyMatrix4(m); const n = q.attributes.position.count, c = new T.Color(farbe), f = new Float32Array(n * 3), b = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { f[i * 3] = c.r; f[i * 3 + 1] = c.g; f[i * 3 + 2] = c.b; if (bein) { b[i * 2] = bein[0]; b[i * 2 + 1] = Math.min(1, Math.max(0, (Math.abs(q.attributes.position.getZ(i)) - bein[1]) / bein[2])); } }
    q.setAttribute('color', new T.BufferAttribute(f, 3)); q.setAttribute('aBein', new T.BufferAttribute(b, 2)); return q;
  }
  const kugel = (w = 12, h = 8) => new T.SphereGeometry(1, w, h);
  function stab(a, b, r1, r2, farbe, bein, seiten = 4) { const v = new T.Vector3(...b).sub(new T.Vector3(...a)), l = v.length(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); const m = new T.Matrix4().compose(new T.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, new T.Vector3(1, 1, 1)); return teil(new T.CylinderGeometry(r2, r1, l, seiten, 1), farbe, m, bein); }
  const eins = t => T.mergeGeometries(t);
  function beine(out, liste, f, dick, innen, aussen) { liste.forEach(([x, knie, fuss], i) => { for (const s of [-1, 1]) { const b = [i * 2.1 + (s > 0 ? Math.PI : 0), innen, aussen]; const K = [knie[0], knie[1], s * knie[2]], F = [fuss[0], fuss[1], s * fuss[2]]; out.push(stab([x, knie[3], s * innen], K, dick, dick * .8, f, b), stab(K, F, dick * .8, dick * .4, f, b)); } }); }

  /* ---------- Tiere ---------- */
  function ameise() {
    const d = '#241410', m = '#3a2119', o = [];
    beine(o, [[2.5, [6, 6, 5.5, 4], [10, 0, 10]], [0.5, [0, 6.5, 6.5, 4], [-0.5, 0, 11.5]], [-1.5, [-5, 6.5, 6, 4], [-10, 0, 11]]], '#4a2b20', .62, 1.6, 9);
    o.push(teil(kugel(11, 8), d, mat4(-8, 5.6, 0, 0, 0, .12, 6.4, 4.5, 4.7)), teil(kugel(6, 4), m, mat4(-2.6, 4.8, 0, 0, 0, 0, 1.3, 1.7, 1.2)), teil(kugel(8, 6), m, mat4(1, 5, 0, 0, 0, 0, 3.8, 2.5, 2.4)), teil(kugel(9, 7), d, mat4(7.4, 5.6, 0, 0, 0, -.15, 3.6, 3, 3.3)));
    for (const s of [-1, 1]) o.push(stab([9.5, 7, s], [12.5, 9.5, s * 3.4], .42, .4, m, null, 4), stab([12.5, 9.5, s * 3.4], [16.5, 6.6, s * 4.2], .4, .3, m, null, 4), stab([10, 4.6, s * 1.5], [12.4, 4.2, s * .4], .6, .25, '#6b3a26', null, 4), teil(kugel(5, 4), '#f4e6d2', mat4(8.8, 6.7, s * 2.5, 0, 0, 0, .75)));
    for (const x of [-11, -7.4]) o.push(teil(new T.TorusGeometry(1, .06, 3, 12), '#7a5542', mat4(x, 5.6, 0, 0, Math.PI / 2, 0, x < -9 ? 4.2 : 4.72, x < -9 ? 4 : 4.52, 3)));
    return eins(o);
  }
  function ameiseGrob() { /* rund 240 statt 870 Dreiecke */
    const d = '#241410', m = '#3a2119', o = [], st = (a, b, r1, r2, f, bein) => { const v = new T.Vector3(...b).sub(new T.Vector3(...a)), l = v.length(); return teil(new T.CylinderGeometry(r2, r1, l, 3, 1, true), f, new T.Matrix4().compose(new T.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()), new T.Vector3(1, 1, 1)), bein); };
    [[2.5, [6, 6, 5.5, 4], [10, 0, 10]], [0.5, [0, 6.5, 6.5, 4], [-0.5, 0, 11.5]], [-1.5, [-5, 6.5, 6, 4], [-10, 0, 11]]].forEach(([x, k, f], i) => { for (const s of [-1, 1]) { const b = [i * 2.1 + (s > 0 ? Math.PI : 0), 1.6, 9], K = [k[0], k[1], s * k[2]]; o.push(st([x, k[3], s * 1.6], K, .66, .56, '#4a2b20', b), st(K, [f[0], f[1], s * f[2]], .56, .34, '#4a2b20', b)); } });
    o.push(teil(kugel(8, 5), d, mat4(-8, 5.6, 0, 0, 0, .12, 6.4, 4.5, 4.7)), teil(kugel(6, 4), m, mat4(.4, 5, 0, 0, 0, 0, 4.4, 2.5, 2.4)), teil(kugel(6, 5), d, mat4(7.4, 5.6, 0, 0, 0, -.15, 3.6, 3, 3.3)));
    for (const s of [-1, 1]) o.push(st([9.5, 7, s], [16, 7.6, s * 4], .45, .35, m)); return eins(o);
  }
  /* Kampfameise: groß, dicker Kopf, kräftige Kiefer. Säureschützin: heller, praller Hinterleib. */
  function kasteForm(k, g0) {
    const o = [g0]; if (k === 'kampf') { o.push(teil(kugel(9, 6), '#8a2f1c', mat4(9, 6.4, 0, 0, 0, -.1, 5.4, 4.3, 5.4))); for (const s of [-1, 1]) o.push(stab([13, 5, s * 3], [18.5, 4.4, s * 4], 1, .8, '#d9a06a'), stab([18.5, 4.4, s * 4], [21, 4.2, s * .8], .8, .2, '#d9a06a')); }
    else o.push(teil(kugel(9, 7), '#c9b52a', mat4(-9, 6.2, 0, 0, 0, .3, 7.4, 5.4, 5.6)), teil(kugel(6, 4), '#eaff6a', mat4(-15.6, 5, 0, 0, 0, 0, 2.2, 2, 2)));
    return eins(o).applyMatrix4(mat4(0, 0, 0, 0, 0, 0, k === 'kampf' ? 1.42 : 1.14));
  }
  /* Gebäude: Erdhügel mit einem klaren Erkennungszeichen */
  function bauForm(k) {
    const z = zufall({ stube: 11, vorrat: 12, soldat: 13, turm: 14, dach: 15, garten: 16, wache: 17 }[k]), o = [], hoch = k === 'turm' ? 74 : 24, breit = k === 'turm' ? 30 : 46, erde = k === 'soldat' ? ['#7d5230', '#a8743f', '#5f3c22'] : ['#a87a3f', '#dcb878', '#8c6331'];
    o.push(teil(new T.ConeGeometry(breit * .86, hoch, 18, 1), erde[0], mat4(0, hoch / 2 - 1, 0))); for (let i = 0; i < 90; i++) { const a = z() * ZW, q = Math.sqrt(z()), d = q * breit; o.push(teil(new T.IcosahedronGeometry(1, 0), erde[i % 3], mat4(Math.cos(a) * d, Math.max(1, (1 - q) * hoch * .97), Math.sin(a) * d, z(), z(), z(), 2.6 + z() * 2.8))); }
    if (k === 'stube') { for (let i = 0; i < 9; i++) { const a = i * 2.4, d = 5 + i * 2.6; o.push(teil(kugel(9, 6), i % 3 ? '#fff6dd' : '#f3dfae', mat4(Math.cos(a) * d, 27 - d * .42, Math.sin(a) * d, 0, a, .2, 7.4, 4.3, 4.3))); } o.push(teil(kugel(16, 4), '#79b336', mat4(-14, 42, -8, .1, .5, .22, 30, 1.6, 15)), stab([14, 0, 4], [6, 44, -6], 1.6, 1, '#5f8d28', null, 5)); }
    if (k === 'vorrat') { o.push(teil(kugel(18, 10), '#8a5a2c', mat4(0, 34, 0, 0, 0, 0, 24, 10, 24)), teil(kugel(10, 6), '#5f3c1c', mat4(0, 45, 0, 0, 0, 0, 3, 5, 3))); for (let i = 0; i < 9; i++) { const a = i / 9 * ZW; o.push(teil(kugel(8, 6), i % 2 ? '#ff9fbc' : '#ffc23d', mat4(Math.cos(a) * 25, 18, Math.sin(a) * 25, 0, 0, 0, 6.5))); } }
    if (k === 'soldat') { for (let i = 0; i < 13; i++) { const a = i / 13 * ZW; o.push(teil(new T.ConeGeometry(3.4, 34, 6), '#c98a4a', mat4(Math.cos(a) * 41, 13, Math.sin(a) * 41, Math.sin(a) * .42, 0, -Math.cos(a) * .42))); } o.push(stab([0, 14, 0], [0, 62, 0], 1.8, 1.4, '#6b4526', null, 6), teil(new T.BoxGeometry(26, 15, 1.4), '#c22a1e', mat4(14, 53, 0)), teil(new T.CircleGeometry(10, 16).rotateX(-Math.PI / 2), '#1d0f08', mat4(0, 24.5, 0))); }
    if (k === 'dach') { for (let i = 0; i < 6; i++) { const a = i / 6 * ZW; o.push(teil(kugel(16, 6), i % 2 ? '#7fb83a' : '#5f9a2c', mat4(Math.cos(a) * 27, 47, Math.sin(a) * 27, 0, -a, -.42, 37, 2.2, 21)), stab([Math.cos(a) * 42, 0, Math.sin(a) * 42], [Math.cos(a) * 38, 42, Math.sin(a) * 38], 1.8, 1.4, '#6b4526', null, 5)); } o.push(teil(kugel(10, 6), '#8fc94a', mat4(0, 60, 0, 0, 0, 0, 9, 5, 9))); }
    if (k === 'garten') { for (let i = 0; i < 8; i++) { const a = i * 2.4, d = 6 + i * 4.2, q = .8 + (i * 7 % 5) * .16, x = Math.cos(a) * d, y = Math.sin(a) * d, h = Math.max(3, 24 - d * .5); o.push(teil(new T.CylinderGeometry(2.6 * q, 3.4 * q, 17 * q, 8), '#fff3dc', mat4(x, h + 7 * q, y)), teil(new T.SphereGeometry(1, 14, 7, 0, ZW, 0, Math.PI / 2), i % 3 ? '#f3a6bd' : '#f7d774', mat4(x, h + 14 * q, y, 0, 0, 0, 10 * q, 8 * q, 10 * q))); } }
    if (k === 'wache') { o.push(stab([0, 16, 0], [0, 96, 0], 3.4, 2.4, '#7a5230', null, 7), teil(new T.CylinderGeometry(17, 14, 5, 12), '#a8743f', mat4(0, 74, 0)), stab([0, 96, 0], [0, 118, 0], 1.2, 1, '#6b4526', null, 5), teil(new T.BoxGeometry(24, 13, 1.4), '#ffcf3f', mat4(12.500, 111, 0))); for (let i = 0; i < 3; i++) { const a = i / 3 * ZW; o.push(stab([Math.cos(a) * 24, 4, Math.sin(a) * 24], [Math.cos(a) * 6, 74, Math.sin(a) * 6], 1.8, 1.4, '#8a5f38', null, 5)); } }
    if (k === 'turm') { o.push(teil(new T.CylinderGeometry(17, 12, 10, 14), erde[1], mat4(0, 70, 0)), teil(kugel(14, 10), '#d8f04a', mat4(0, 82, 0, 0, 0, 0, 8.5, 10, 8.5)), teil(new T.ConeGeometry(5, 11, 10), '#d8f04a', mat4(0, 95, 0))); for (let i = 0; i < 5; i++) { const a = i / 5 * ZW; o.push(teil(new T.ConeGeometry(2.4, 13, 5), '#6b4526', mat4(Math.cos(a) * 16, 79, Math.sin(a) * 16))); } }
    return eins(o);
  }
  /* Großer Ameisenbär, blickt nach +x: lange Schnauze, schwarzer Streifen, buschiger Schwanz */
  function baerForm() {
    const f = '#77695c', d = '#4d4239', s = '#1f1b19', w = '#e6ddcf', o = [teil(kugel(22, 14), f, mat4(-18, 112, 0, 0, 0, -.05, 92, 50, 44)), teil(kugel(18, 12), f, mat4(44, 116, 0, 0, 0, -.18, 52, 40, 36)), stab([72, 112, 0], [118, 86, 0], 28, 18, f, null, 14), stab([112, 90, 0], [172, 46, 0], 18, 7, '#94887b', null, 12), teil(kugel(8, 6), s, mat4(173, 45, 0, 0, 0, 0, 7, 6, 6))];
    for (const q of [-1, 1]) { o.push(teil(kugel(16, 8), w, mat4(28, 106, q * 24, 0, 0, .55, 62, 14, 19)), teil(kugel(16, 8), s, mat4(31, 103, q * 26, 0, 0, .55, 59, 9, 19)), teil(kugel(8, 6), d, mat4(94, 118, q * 17, 0, 0, 0, 6, 9, 4)), teil(kugel(8, 6), '#0b0b0d', mat4(122, 90, q * 13, 0, 0, 0, 3.6)));
      o.push(stab([50, 100, q * 25], [58, 8, q * 28], 19, 12, w, null, 10), teil(kugel(10, 6), s, mat4(62, 8, q * 28, 0, 0, 0, 19, 8, 13)), stab([-66, 100, q * 24], [-62, 8, q * 28], 23, 13, d, null, 10), teil(kugel(10, 6), s, mat4(-56, 7, q * 28, 0, 0, 0, 20, 7, 13))); for (let i = -1; i < 2; i++) o.push(stab([74, 8, q * 28 + i * 6], [90, 2, q * 28 + i * 7], 2.4, .8, w, null, 5)); }
    for (let i = 0; i < 9; i++) { const u = i / 8; o.push(teil(kugel(12, 8), i % 2 ? d : '#5d5047', mat4(-104 - u * 118, 104 - u * 66, Math.sin(i * 2) * 5, 0, 0, .5, 36, 44 - u * 14, 17 - u * 5))); } return eins(o).applyMatrix4(mat4(0, 0, 0));
  }
  /* Turnschuh von oben gesehen, Spitze nach +x */
  function schuhForm() { const s = new T.Shape(); s.moveTo(-140, -46); s.bezierCurveTo(-170, -44, -170, 44, -140, 46); s.bezierCurveTo(-60, 50, 0, 36, 60, 60); s.bezierCurveTo(130, 74, 168, 34, 162, -6); s.bezierCurveTo(156, -54, 80, -66, 30, -52); s.bezierCurveTo(-20, -40, -80, -48, -140, -46); const so = new T.ExtrudeGeometry(s, { depth: 26, bevelThickness: 6, bevelSize: 6, bevelSegments: 2, curveSegments: 14 }).rotateX(-Math.PI / 2), o = [teil(so, '#f6f2ea', mat4(0, 6, 0)), teil(kugel(22, 12), '#2f6fd0', mat4(76, 40, 0, 0, 0, 0, 84, 52, 56)), teil(kugel(22, 12), '#2f6fd0', mat4(-62, 52, 0, 0, 0, 0, 92, 88, 47)), teil(kugel(18, 8), '#17376e', mat4(-74, 116, 0, 0, 0, -.1, 52, 30, 32)), stab([-76, 110, 0], [-80, 520, 0], 42, 58, '#40506e', null, 14)]; for (let i = 0; i < 4; i++) o.push(stab([18 + i * 17, 90 - i * 7, -28], [18 + i * 17, 90 - i * 7, 28], 4, 4, '#ffffff', null, 6)); return eins(o); }
  function kaefer() {
    const s = '#121a30', o = []; beine(o, [[14, [24, 17, 17, 10], [32, 0, 30]], [2, [2, 18, 20, 10], [-2, 0, 36]], [-10, [-20, 18, 19, 10], [-34, 0, 34]]], s, 1.9, 6, 24);
    o.push(teil(kugel(24, 14), '#27468c', mat4(-11, 13, 0, 0, 0, 0, 27, 12, 16)), teil(kugel(18, 10), '#1b2f61', mat4(20, 12, 0, 0, 0, 0, 10, 8.5, 12)), teil(kugel(14, 10), s, mat4(33, 10.5, 0, 0, 0, 0, 8, 6.4, 7.6)));
    for (const z of [-11, -6.5, 0, 6.5, 11]) { const w = Math.asin(z / 16.4); o.push(teil(new T.TorusGeometry(1, .012, 4, 26, Math.PI), '#6f95e0', mat4(-11, 13, 0, w, 0, 0, 27.3, 12.2, 16.3))); }
    for (const z of [-1, 1]) o.push(stab([37, 13, z * 4], [50, 21, z * 12], .7, .6, s), stab([50, 21, z * 12], [63, 15, z * 15], .6, .4, s), stab([38, 9, z * 4.5], [47, 8, z * 5], 1.7, 1.2, '#3b2a24'), stab([47, 8, z * 5], [51, 8, z * .6], 1.2, .4, '#3b2a24'), teil(kugel(8, 6), '#ffd9a0', mat4(37, 13, z * 5, 0, 0, 0, 1.9)));
    return eins(o);
  }
  function spinne() {
    const f = '#7b5240', h = '#e6c9a2', o = []; [[15, 32, 40], [9, 14, 13], [2, -10, -16], [-4, -24, -36]].forEach(([x, k, e], i) => { for (const s of [-1, 1]) { const b = [i * 1.7 + (s > 0 ? Math.PI : 0), 8, 26]; o.push(stab([x, 13, s * 9], [k, 25, s * 22], 3.2, 2.7, f, b, 6), stab([k, 25, s * 22], [(k + e) / 2, 11, s * 30], 2.6, 2, h, b, 6), stab([(k + e) / 2, 11, s * 30], [e, 0, s * 35], 2, .8, f, b, 6)); } });
    o.push(teil(kugel(22, 14), f, mat4(-21, 16, 0, 0, 0, 0, 20, 14, 16)), teil(kugel(20, 12), '#92634a', mat4(10, 15, 0, 0, 0, 0, 17, 11, 14)));
    for (const [x, y, z] of [[-27, 27, 6], [-27, 27, -6], [-17, 28, 6.5], [-17, 28, -6.5], [-34, 23, 0]]) o.push(teil(kugel(8, 6), h, mat4(x, y, z, 0, 0, 0, 3.6, 2.4, 2.6)));
    for (const s of [-1, 1]) { for (const [x, y, z, q] of [[24, 17, 4.6, 4.7], [21.5, 19, 10.6, 2.8], [13, 24, 7.5, 1.9], [6, 24.5, 7.5, 1.9]]) o.push(teil(kugel(12, 10), '#0b0b10', mat4(x, y, z * s, 0, 0, 0, q)), teil(kugel(6, 5), '#c9fff0', mat4(x + q * .62, y + q * .55, z * s - q * .2, 0, 0, 0, q * .27))); o.push(stab([25, 11, s * 4], [29, 4, s * 4], 2.6, 1.3, '#4a2f24')); }
    return eins(o);
  }
  /* ---------- Futter ---------- */
  function knubbel(geo, staerke, seed) { const p = geo.attributes.position, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = Math.sin(v.x * 3.1 + seed) * Math.sin(v.y * 2.7 + seed * 2) * Math.cos(v.z * 3.3 - seed) + .5 * Math.sin(v.x * 7 + v.z * 6 + seed); v.multiplyScalar(1 + n * staerke); p.setXYZ(i, v.x, v.y, v.z); } geo.computeVertexNormals(); return geo; }
  const FUTTER3D = {
    eis() { const o = []; for (const [x, z, a, b, h] of [[0, 0, 40, 30, 15], [-26, 10, 17, 15, 8], [24, -12, 21, 17, 10], [14, 17, 19, 14, 8], [-6, -5, 25, 18, 21]]) o.push(teil(kugel(20, 12), '#ff9fbc', mat4(x, 0, z, 0, 0, 0, a, h, b))); for (const [x, y, z] of [[8, 14, 12], [-20, 11, 8], [24, 9, -10], [2, 18, -14], [12, 8, 20], [-9, 21, -2], [-2, 19, 9]]) o.push(teil(kugel(6, 5), '#c9285a', mat4(x, y, z, x, 0, z, 2.6, 1.4, 1.7))); return eins(o); },
    apfel() { const o = [], a = 2.0; o.push(teil(new T.SphereGeometry(46, 24, 16, 0, a), '#cf2f2b')); for (const w of [0, a]) o.push(teil(new T.CircleGeometry(45.5, 28, 0, ZW), '#fff0c0', mat4(0, 0, 0, 0, w === 0 ? Math.PI : a, 0))); const g2 = eins(o); /* nur eine Hälfte der Schnittflächen gehört zum Stück */ const p = g2.attributes.position, start = p.count - 28 * 6; for (let i = start; i < p.count; i++) { const zwei = i >= start + 28 * 3, w = zwei ? a : 0, x = p.getX(i), z = p.getZ(i), q = Math.hypot(x, z), rein = zwei ? (x * -Math.cos(a) + z * Math.sin(a)) >= -1e-3 : x <= 1e-3; const l = rein ? q : 0; p.setX(i, -Math.cos(w) * l); p.setZ(i, Math.sin(w) * l); } g2.computeVertexNormals(); const k = []; for (const [w, y] of [[0, 7], [a, -5]]) k.push(teil(kugel(8, 6), '#5b2f17', mat4(-Math.cos(w) * 12, y, Math.sin(w) * 12, 0, w, 0, 3.4, 6.5, 3))); const g3 = T.mergeGeometries([g2, ...k]); g3.applyMatrix4(mat4(-4, 30, -14, 0, 2.2, .35, .95)); return g3; },
    krumen() { return eins([teil(knubbel(new T.SphereGeometry(1, 18, 12), .15, 3), '#e8ae55', mat4(0, 11, 0, 0, 0, 0, 17, 12, 15)), ...[[-7, 20, 3], [6, 19, -6], [12, 12, 8], [-2, 16, 12], [-13, 11, -7]].map(([x, y, z]) => teil(kugel(6, 5), '#a86422', mat4(x, y, z, 0, 0, 0, 3)))]); },
    fliege() { const o = [teil(kugel(14, 10), '#2f6f78', mat4(-10, 9, 0, 0, 0, 0, 11, 7, 8)), teil(kugel(12, 8), '#2c3a48', mat4(4, 9, 0, 0, 0, 0, 7.5, 7, 7)), teil(kugel(10, 8), '#222a33', mat4(13, 8, 0, 0, 0, 0, 4, 5, 5.5))]; for (const s of [-1, 1]) { o.push(teil(kugel(10, 8), '#c22a2e', mat4(14, 9.5, s * 4, 0, 0, 0, 3.7, 4.6, 3.4)), teil(kugel(14, 4), '#e8f6fb', mat4(-10, 13, s * 11, s * .25, s * .45, 0, 16, .5, 5.5))); for (const x of [0, 5, 9]) o.push(stab([x, 6, s * 4], [x - 2, 9, s * 11], .7, .6, '#1b2027'), stab([x - 2, 9, s * 11], [x - 4, 0, s * 14], .6, .3, '#1b2027')); } return eins(o); },
    laeuse() { const o = [teil(kugel(26, 8), '#6fa336', mat4(0, 3, 0, 0, 0, 0, 60, 4, 42)), teil(kugel(20, 6), '#86b944', mat4(4, 5, 0, 0, 0, 0, 50, 3.4, 33)), stab([-62, 4, 0], [56, 8, 0], 1.8, 1, '#b9d879', null, 6)]; for (const x of [-30, -8, 14, 34]) for (const z of [-1, 1]) o.push(stab([x, 8, 0], [x + 12, 6.5, z * (30 - Math.abs(x) * .35)], .9, .5, '#b9d879')); return eins(o); },
    raupe() { const o = []; for (let i = 0; i < 7; i++) { const z = Math.sin(i * .9) * 7; o.push(teil(kugel(14, 10), i % 2 ? '#79b336' : '#a0d452', mat4(-34 + i * 11, 11, z, 0, 0, 0, 8.6, 11, 11)), teil(kugel(6, 5), '#ffe04d', mat4(-34 + i * 11, 21, z, 0, 0, 0, 2.6))); } o.push(teil(kugel(14, 10), '#6d4327', mat4(40, 10, 1, 0, 0, 0, 8, 9, 9))); return eins(o); },
    kaefer() { return kaefer().applyMatrix4(mat4(0, 22, 0, Math.PI - .15, 0, .05, .85)); },
    spinne() { return spinne().applyMatrix4(mat4(0, 26, 0, Math.PI + .12, 0, 0, .85)); }
  };

  /* ---------- Viele gleiche Dinge in einem Zug ---------- */
  function lauf(material) { /* Beine bewegen sich in der Grafikkarte */
    material.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aBein; attribute float aPh;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat sw = sin(aPh + aBein.x) * aBein.y; float hb = max(0., cos(aPh + aBein.x)) * aBein.y; transformed.x += sw * SCHWUNG; transformed.y += hb * SCHWUNG * .7;'.replaceAll('SCHWUNG', material.userData.s.toFixed(1))); }; material.customProgramCacheKey = () => 'lauf' + material.userData.s; return material;
  }
  /* Aus dem Blick geratene Dinge gar nicht erst an die Grafikkarte schicken */
  const blickM = new T.Matrix4(), blickF = new T.Frustum(); let blickE = null;
  function blick() { blickF.setFromProjectionMatrix(blickM.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse)); blickE = blickF.planes; }
  const imBlick = (x, y, z, R) => { for (let i = 0; i < 4; i++) { const p = blickE[i], n = p.normal; if (n.x * x + n.y * y + n.z * z + p.constant < -R) return false; } return true; };
  /* grob = einfache Form mit weniger Dreiecken, für die Ferne und für den Schatten. Beide Formen liegen in einem Speicherblock. */
  let fern = false;
  class Schwarm {
    constructor(geo, mat, max, schatten = true, grob = null) { this.max = max; geo.computeBoundingSphere(); this.R = geo.boundingSphere.center.length() + geo.boundingSphere.radius + 40;
      if (grob) { const a = geo.attributes.position.count, b = grob.attributes.position.count; geo = T.mergeGeometries([geo, grob]); this.fein = [0, a]; this.grob = [a, b]; } this.m = new T.InstancedMesh(geo, mat, max); this.m.frustumCulled = false; this.m.castShadow = schatten; this.m.instanceMatrix.setUsage(T.DynamicDrawUsage); this.ph = new T.InstancedBufferAttribute(new Float32Array(max), 1); this.ph.setUsage(T.DynamicDrawUsage); geo.setAttribute('aPh', this.ph); this.n = 0; sc.add(this.m);
      if (grob) { this.m.onBeforeShadow = () => geo.setDrawRange(...this.grob); this.m.onAfterShadow = () => geo.setDrawRange(...(fern ? this.grob : this.fein)); } }
    neu() { this.n = 0; }
    /* Matrix direkt schreiben: Drehung um die Hochachse, Neigung nach vorn */
    setze(x, y, z, w, s = 1, ph = 0, farbe = null) { if (this.n >= this.max || !imBlick(x, y, z, this.R * s)) return; if (farbe) { const c = FARB[farbe] = FARB[farbe] || new T.Color(farbe), k = this.m.instanceColor.array, j = this.n * 3; k[j] = c.r; k[j + 1] = c.g; k[j + 2] = c.b; } const a = this.m.instanceMatrix.array, i = this.n * 16, c = Math.cos(w) * s, q = Math.sin(w) * s; a[i] = c; a[i + 1] = 0; a[i + 2] = q; a[i + 3] = 0; a[i + 4] = 0; a[i + 5] = s; a[i + 6] = 0; a[i + 7] = 0; a[i + 8] = -q; a[i + 9] = 0; a[i + 10] = c; a[i + 11] = 0; a[i + 12] = x; a[i + 13] = y; a[i + 14] = z; a[i + 15] = 1; this.ph.array[this.n++] = ph; }
    fertig() { this.m.count = this.n; this.m.visible = this.n > 0; if (!this.n) return; if (this.grob) this.m.geometry.setDrawRange(...(fern ? this.grob : this.fein)); this.lade(this.m.instanceMatrix, 16); this.lade(this.ph, 1); if (this.m.instanceColor) this.lade(this.m.instanceColor, 3); }
    lade(a, k) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * k); a.needsUpdate = true; }
  }
  const S3 = {}, FARB = {};
  /* Viele Teile: in Kacheln aufteilen, damit nur gezeichnet wird, was im Bild ist */
  function streue(geo, mat, liste, wie = {}) { if (liste.length < 90) return streueEins(geo, mat, liste, wie); const k = new Map(); for (const q of liste) { const e = q[0].elements, n = Math.floor(e[12] / 620) * 1000 + Math.floor(e[14] / 620); if (!k.has(n)) k.set(n, []); k.get(n).push(q); } for (const l of k.values()) streueEins(geo, mat, l, wie); }
  function streueEins(geo, mat, liste, { wirft = false, nimmt = true } = {}) { const m = new T.InstancedMesh(geo, mat, liste.length), c = new T.Color(); liste.forEach(([M, f], i) => { m.setMatrixAt(i, M); if (f) m.setColorAt(i, c.set(f)); }); m.castShadow = wirft; m.receiveShadow = nimmt; m.computeBoundingSphere(); land.add(m); return m; }

  function koernung(hell, streuung, punkte, seed) { const c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d'), z = zufall(seed); q.fillStyle = `rgb(${hell},${hell},${hell})`; q.fillRect(0, 0, 256, 256); for (let i = 0; i < punkte; i++) { const v = Math.round(hell + (z() - .5) * streuung * 2), s = 1 + z() * 3; q.fillStyle = `rgba(${v},${v},${v},.7)`; q.fillRect(z() * 256, z() * 256, s, s); } const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }

  /* ---------- Landschaft ---------- */
  function landschaft() {
    const W = spiel.W, H = spiel.H, F = spiel.f.farben || {}, herbst = F.herbst, z = zufall(11 + spiel.nr), L = o => new T.MeshLambertMaterial(o);
    const sand = koernung(225, 40, 9000, 1); sand.repeat.set(51, 51); const boden = new T.Mesh(new T.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2), L({ color: '#c9a56b', map: sand })); boden.position.set(1500, -7, 660); boden.receiveShadow = true; land.add(boden);
    /* Gehwegplatten */
    const f = new T.Shape(), w = 328, h = 308, q = 14; f.moveTo(q, 0); f.lineTo(w - q, 0); f.quadraticCurveTo(w, 0, w, q); f.lineTo(w, h - q); f.quadraticCurveTo(w, h, w - q, h); f.lineTo(q, h); f.quadraticCurveTo(0, h, 0, h - q); f.lineTo(0, q); f.quadraticCurveTo(0, 0, q, 0);
    const pg = new T.ExtrudeGeometry(f, { depth: 20, bevelThickness: 4, bevelSize: 4, bevelSegments: 1, curveSegments: 3 }); pg.translate(4, -h - 4, -24).rotateX(-Math.PI / 2).translate(0, 0, 0);
    const stein = koernung(238, 34, 7000, 2); stein.repeat.set(1 / 230, 1 / 230); const pl = []; for (let a = -4; a < 14; a++) for (let b = -4; b < 14; b++) if (560 + b * 372 < W + 900 && (a < 9 || a * 352 < H + 800) && 560 + b * 372 + 700 > kante(-30 + a * 352) - 200) pl.push([mat4(560 + b * 372 - mod(a, 2) * 170, 0, -30 + a * 352), new T.Color().setHSL(.05 + z() * .04, .10 + z() * .06, .66 + z() * .10)]); streue(pg, L({ map: stein }), pl);
    /* Risse */
    const ri = []; for (let i = 0; i < 9 * W * H / 2.34e6; i++) { let x = z() * W, y = z() * H, a = z() * ZW; for (let k = 0; k < 14; k++) { const l = 8 + z() * 12; a += (z() - .5) * .9; if (hoehe(x, y) === 0 && hoehe(x + Math.cos(a) * l, y + Math.sin(a) * l) === 0) ri.push([mat4(x + Math.cos(a) * l / 2, .25, y + Math.sin(a) * l / 2, 0, -a, 0, l + 1, 1, 1.1 + z())]); x += Math.cos(a) * l; y += Math.sin(a) * l; } } streue(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), L({ color: '#7d6c66' }), ri);
    /* Wiese */
    const U = 44, V = Math.max(130, Math.ceil((H + 2700) / 34)), po = [], fa = [], ix = [], c = new T.Color(); for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { const y = -1500 + j * 34, k = kante(y), u = i / U, x = -1500 + (k + 1500) * (1 - Math.pow(1 - u, 1.7)); po.push(x, i === U ? -9 : wiese(x, y) * Math.min(1, (k - x) / 40), y); c.setHSL((herbst ? .15 : .225) + z() * .02, herbst ? .36 : .46, .36 + z() * .07); fa.push(c.r, c.g, c.b); if (i < U && j < V) { const a = j * (U + 1) + i; ix.push(a, a + U + 1, a + 1, a + 1, a + U + 1, a + U + 2); } }
    const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(po, 3)); wg.setAttribute('color', new T.Float32BufferAttribute(fa, 3)); wg.setIndex(ix); wg.computeVertexNormals(); const wm = new T.Mesh(wg, L({ vertexColors: true })); wm.receiveShadow = true; land.add(wm);
    /* Halme: niedrig auf der Karte, riesig am Rand */
    const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, -.38, .5, .07, .38, .5, .07, 0, 1, .32], 3)); hg.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); hg.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
    const hm = L({ side: T.DoubleSide }); hm.onBeforeCompile = s => { s.uniforms.uZeit = uZeit; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uZeit;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.z += sin(uZeit * 1.6 + instanceMatrix[3].x * .012 + instanceMatrix[3].z * .009) * position.y * position.y * .16;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0., 1., 0.);'); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);'); };
    const kurz = [], lang = [], frei = (x, y) => (x - NX) ** 2 + (y - NY) ** 2 > 10500 && !(spiel.f.frei || []).some(o => Math.hypot(x - o[0], y - o[1]) < o[2]) && !spiel.hind.some(o => Math.hypot(x - o.x, y - o.y) < o.r);
    const gf = () => new T.Color().setHSL((herbst ? .13 : .21) + z() * .05, .5 + z() * .12, .38 + z() * .2);
    for (let i = 0; i < clamp(6500 + versatz * 4, 0, 15000) * (spiel.nr === 9 ? clamp(W * H / 4.2e6, 1, 1.8) : 1); i++) { const y = -60 + z() * (H + 120), x = -60 + z() * (Math.min(W + 60, kante(y)) + 66); if (!frei(x, y)) continue; const g2 = 9 + z() * 13; kurz.push([mat4(x, hoehe(x, y) - 1, y, (z() - .3) * .5, z() * ZW, 0, 4 + z() * 3, g2, g2), gf()]); }
    for (let i = 0; i < 3400 + clamp(versatz, 0, 3400); i++) { const y = -1100 + z() * (H + 2000), x = -1000 + z() * (Math.min(W + 1100, kante(y)) + 1000); if (x > -70 && x < W + 70 && y > -90 && y < H + 100) continue; const g2 = 70 + z() * 190; lang.push([mat4(x, 0, y, (z() - .3) * .3, z() * ZW, 0, 9 + z() * 9, g2, g2), gf()]); }
    streue(hg, hm, kurz); streue(hg, hm, lang, { nimmt: false });
    /* Gänseblümchen */
    const b = [stab([0, 0, 0], [0, 1, 0], .035, .03, '#5f8d2f'), teil(kugel(10, 6), '#ffc928', mat4(0, 1.02, 0, 0, 0, 0, .13, .07, .13))]; for (let k = 0; k < 13; k++) { const a = k / 13 * ZW; b.push(teil(kugel(6, 4), k % 2 ? '#ffffff' : '#f6f1f4', mat4(Math.cos(a) * .27, 1, Math.sin(a) * .27, 0, -a, .12, .18, .018, .065))); }
    const bl = []; for (let i = 0; i < 15 * H / 1300; i++) { const y = 40 + z() * (H - 80), x = 30 + z() * (Math.min(W - 40, kante(y)) - 120); if (x < 20) continue; if (!herbst && frei(x, y)) bl.push([mat4(x, 3, y, 0, z() * ZW, .1, 60 + z() * 20, 26 + z() * 22, 60)]); } for (let i = 0; i < 46; i++) { const y = -900 + z() * 2900, x = -800 + z() * 760, g2 = 150 + z() * 160; bl.push([mat4(x, 0, y, 0, z() * ZW, (z() - .5) * .3, g2)]); } streue(eins(b), L({ vertexColors: true }), bl, { wirft: true });
    /* Moos und Steinchen in den Fugen, Sandkörner am Nest */
    const moos = [], kies = [], korn = []; for (let i = 0; i < 400 * W * H / 2.34e6; i++) { const x = -300 + z() * (W + 700), y = -300 + z() * (H + 600); if (hoehe(x, y) !== -6) continue; for (let k = 0; k < 4; k++) { const s = 3 + z() * 5, a = x + (z() - .5) * 26, b = y + (z() - .5) * 26; if (hoehe(a, b) === -6) moos.push([mat4(a, -6, b, 0, z() * 6, 0, s, 2 + z() * 4, s), new T.Color().setHSL(.21 + z() * .06, .5, .24 + z() * .13)]); } }
    for (let i = 0; i < 160 * W * H / 2.34e6; i++) { const x = z() * W, y = z() * H, s = 2 + z() * 5; if (Math.hypot(x - NX, y - NY) > 95) kies.push([mat4(x, hoehe(x, y) + s * .3, y, z() * 3, z() * 3, 0, s, s * .7, s * .8), new T.Color().setHSL(.06, .12, .5 + z() * .3)]); }
    for (let i = 0; i < 1100; i++) { const a = z() * ZW, d = 21 + Math.pow(z(), .75) * 82, s = 2 + z() * 2.6; korn.push([mat4(NX + Math.cos(a) * d, huegel(d) + .4 - (d > 92 ? 1 : 0), NY + Math.sin(a) * d, z() * 3, z() * 3, 0, s), ['#a87a3f', '#dcb878', '#f2dba8', '#8c6331'][i % 4]]); }
    { const mg = new T.IcosahedronGeometry(1, 0); mg.setAttribute('normal', mg.attributes.position.clone()); streue(mg, L({}), moos); }; streue(new T.IcosahedronGeometry(1, 0), L({ flatShading: true }), kies, { wirft: true }); streue(new T.IcosahedronGeometry(1, 0), L({ flatShading: true }), korn);
    const profil = []; for (let d = 0; d <= 92; d += 4) profil.push(new T.Vector2(d, huegel(d) - .8)); profil[0].y = -30; for (let i = 1; i < 5; i++) profil[i].y = -28 + i * 3; const nh = new T.Mesh(new T.LatheGeometry(profil, 40), L({ color: '#c39a58', side: T.DoubleSide })); nh.position.set(NX, 0, NY); nh.receiveShadow = nh.castShadow = true; land.add(nh); const loch = new T.Mesh(new T.CircleGeometry(21, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#1d0f08' })); loch.position.set(NX, versatz > 300 || spiel.nr >= 8 ? 11 : -9, NY); land.add(loch);
    /* Hindernisse */
    for (const o of spiel.hind) {
      if (o.art === 'stein') { const m = new T.Mesh(knubbel(new T.SphereGeometry(1, 40, 24), .06, o.x), new T.MeshPhongMaterial({ color: '#8f8996', specular: '#333333', shininess: 20, map: stein.clone() })); m.material.map.repeat.set(2, 2); m.scale.set(o.r, o.r * .72, o.r * .95); m.position.set(o.x, o.r * .28, o.y); m.castShadow = m.receiveShadow = true; land.add(m); }
      if (o.art === 'deckel') { const g2 = new T.CylinderGeometry(1, 1, 1, 126, 6, true), p = g2.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) + .5, zz = p.getZ(i), a = Math.atan2(zz, x), u = 1 - y, R = o.r * (.84 + u * u * .16 + Math.cos(a * 21) * .035 * u * 1.3); p.setXYZ(i, Math.cos(a) * R, y * 30, Math.sin(a) * R); } g2.computeVertexNormals(); const M = new T.MeshPhongMaterial({ color: '#dc3b2b', specular: '#4a3a34', shininess: 38, side: T.DoubleSide }), G = new T.Group(); G.add(new T.Mesh(g2, M)); const top = new T.Mesh(new T.SphereGeometry(o.r * .845, 48, 6, 0, ZW, 0, Math.PI / 2), M); top.scale.y = .07; top.position.y = 29.5; G.add(top); const st = new T.Shape(); for (let k = 0; k < 10; k++) { const a = k / 10 * ZW, R = o.r * (k % 2 ? .22 : .5); k ? st.lineTo(Math.cos(a) * R, Math.sin(a) * R) : st.moveTo(R, 0); } const sm = new T.Mesh(new T.ExtrudeGeometry(st, { depth: 1.5, bevelEnabled: false }).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: '#ffe1d2' })); sm.position.y = 33.5; G.add(sm); G.position.set(o.x, 0, o.y); G.traverse(k => { k.castShadow = k.receiveShadow = true; }); land.add(G); }
      if (o.art === 'pfuetze') { const g2 = new T.SphereGeometry(1, 48, 10, 0, ZW, 0, Math.PI / 2), p = g2.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + Math.sin(a * 3 + 1) * .05 + Math.sin(a * 5) * .025; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g2.computeVertexNormals(); const rand = new T.Mesh(g2, new T.MeshLambertMaterial({ color: '#8b7f7c' })); rand.scale.set(o.r * 1.04, .8, o.r); rand.position.set(o.x, .1, o.y); const m = new T.Mesh(g2, new T.MeshPhongMaterial({ color: '#58b4d8', emissive: '#1c5f7c', specular: '#30444c', shininess: 60, transparent: true, opacity: .86 })); m.scale.set(o.r * .97, 7, o.r * .92); m.position.set(o.x, .3, o.y); m.receiveShadow = true; land.add(rand, m); for (const [x, y, a, b2] of [[-30, -34, 26, 7], [8, -46, 9, 4]]) { const gl = new T.Mesh(new T.CircleGeometry(1, 20).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .75 })); gl.scale.set(a, 1, b2); gl.rotation.y = .5; gl.position.set(o.x + x, 7.2, o.y + y); land.add(gl); } }
    }
    if (herbst) { /* buntes Laub */ const bf = new T.Shape(); bf.moveTo(0, -1); bf.quadraticCurveTo(.75, -.5, .6, .1); bf.quadraticCurveTo(.5, .7, 0, 1.15); bf.quadraticCurveTo(-.5, .7, -.6, .1); bf.quadraticCurveTo(-.75, -.5, 0, -1); const bg2 = new T.ShapeGeometry(bf, 6); { const p = bg2.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.abs(p.getX(i)) * .3); bg2.computeVertexNormals(); } bg2.rotateX(-Math.PI / 2); const lb = []; for (let i = 0; i < 150; i++) { const x = -300 + z() * (W + 700), y = -400 + z() * (H + 800), g2 = 26 + z() * 34; if (Math.hypot(x - NX, y - NY) < 150 || (spiel.ki || []).some(k => Math.hypot(k.x - x, k.y - y) < 130) || spiel.orte.some(o => Math.hypot(o.x - x, o.y - y) < 90) || spiel.hind.some(o => Math.hypot(o.x - x, o.y - y) < o.r + 30)) continue; lb.push([mat4(x, Math.max(0, hoehe(x, y)) + .8, y, 0, z() * ZW, 0, g2, g2 * .8, g2), new T.Color(['#d9641c', '#c23b1e', '#e6a52a', '#a85a22', '#d98b2b'][i % 5])]); } streue(bg2, L({ side: T.DoubleSide }), lb, { wirft: true }); }
    /* Stängel und Blätter für die Läuseherden */
    if (spiel.nr === 3) for (const o of spiel.orte) if (o.laeuse) { const m = new T.Mesh(eins([stab([-6, 0, -58], [-14, 260, -150], 8, 5, '#6f9a3a', null, 8), stab([-14, 260, -150], [30, 620, -250], 5, 3, '#6f9a3a', null, 8), teil(kugel(18, 8), '#79ab3c', mat4(70, 150, -130, .2, .5, .35, 74, 5, 34)), teil(kugel(18, 8), '#8abb47', mat4(-90, 250, -150, -.2, -.4, -.3, 80, 5, 36))]), L({ vertexColors: true })); m.position.set(o.x, 0, o.y); m.castShadow = true; land.add(m); }
    if (spiel.nr === 6) for (const o of spiel.plaetze) { const y = Math.max(0, hoehe(o.x, o.y)), h = new T.Mesh(new T.SphereGeometry(58, 28, 8, 0, ZW, 0, Math.PI / 2), L({ color: '#b28bd4' })); h.scale.y = .09; h.position.set(o.x, y, o.y); h.receiveShadow = true; land.add(h); const st = new T.Mesh(eins([stab([-46, 0, -34], [-52, 190, -60], 3, 2, '#7fa544', null, 6), teil(kugel(14, 10), '#b45fd0', mat4(-52, 196, -60, 0, 0, 0, 17, 13, 17)), stab([40, 0, -44], [58, 140, -66], 3, 2, '#7fa544', null, 6), teil(kugel(14, 10), '#c777de', mat4(58, 146, -66, 0, 0, 0, 14, 11, 14))]), L({ vertexColors: true })); st.position.set(o.x, y, o.y); st.castShadow = true; land.add(st); }
    /* Eisstiel */
    if (spiel.f.stiel) {
    const es = new T.Shape(); es.absarc(17, 17, 17, Math.PI / 2, Math.PI * 1.5); es.absarc(213, 17, 17, -Math.PI / 2, Math.PI / 2); const em = new T.Mesh(new T.ExtrudeGeometry(es, { depth: 7, bevelThickness: 2, bevelSize: 2, bevelSegments: 2 }).rotateX(Math.PI / 2), L({ color: '#e9c283' })); em.position.set(1168, 11, 905); em.rotation.y = .5; em.castShadow = em.receiveShadow = true; land.add(em); }
  }

  /* ---------- Duftspuren als Bänder am Boden ---------- */
  const punktBild = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'); q.fillStyle = 'rgba(255,255,255,.42)'; q.fillRect(0, 6, 64, 52); q.fillStyle = '#fff'; q.beginPath(); q.arc(32, 32, 11, 0, ZW); q.fill(); const t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.anisotropy = 4; return t; })();
  function bandGeo(pts, bis, breit, plus = 2) {
    const n = pts.length, p = new Float32Array(n * 6), u = new Float32Array(n * 4), ix = []; let l = 0;
    for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], q = pts[i]; let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; if (i) l += Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]); const h = Math.max(hoehe(q[0], q[1]), hoehe(a[0], a[1]), hoehe(b[0], b[1]), 0) + plus; p.set([q[0] - dy * breit, h, q[1] + dx * breit, q[0] + dy * breit, h, q[1] - dx * breit], i * 6); u.set([l / 24, 0, l / 24, 1], i * 4); if (i && l <= bis) { const k = i * 2; ix.push(k - 2, k, k - 1, k - 1, k, k + 1); } }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(p, 3)); geo.setAttribute('uv', new T.BufferAttribute(u, 2)); geo.setIndex(ix); return geo;
  }
  const bandMat = f => new T.MeshBasicMaterial({ color: f, map: punktBild, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const baender = new Map(); let entwurf = null, ring = null, nestRing = null;
  function band(tr) { const m = new T.Mesh(bandGeo(tr.pts, tr.L, 13), bandMat(tr.f)); m.frustumCulled = false; m.renderOrder = 1; sc.add(m); if (!tr.ort && !tr.foe && !tr.posten) { const e = tr.pts[tr.pts.length - 1], k = []; for (let i = 0; i <= 48; i++) k.push([e[0] + Math.cos(i / 48 * ZW) * 62, e[1] + Math.sin(i / 48 * ZW) * 62]); const q = new T.Mesh(bandGeo(k, 1e9, 9), m.material); q.renderOrder = 1; m.add(q); } return m; }
  const weg = m => { sc.remove(m); m.traverse(k => k.geometry && k.geometry.dispose()); m.material.dispose(); };

  /* ---------- Kamera ---------- */
  function stelle(dt = 0) {
    if (folgeAn) {
      if (!verfolgt || verfolgt.tot || !spiel.ameisen.includes(verfolgt)) verfolgt = spiel.ameisen.find(a => a.tr && a.st !== 'trag' && a.st !== 'bereit') || spiel.ameisen.find(a => a.tr) || spiel.ameisen[0];
      const a = verfolgt; if (a) { const h = hoehe(a.x, a.y), c = Math.cos(a.a), s = Math.sin(a.a), f = dt ? 1 - Math.exp(-dt * 3.2) : 1, F = (a.st === 'trag' ? 150 : 88) * folgeW; kamP.lerp(V1.set(a.x - c * F, h + F * .55, a.y - s * F), f); kamZ.lerp(V1.set(a.x + c * 46, h + 6, a.y + s * 46), f); kamP.y = Math.max(kamP.y, hoehe(kamP.x, kamP.z) + 14); kam.position.copy(kamP); kam.lookAt(kamZ); cam.x = a.x; cam.y = a.y; }
    } else {
      const t = clamp((cam.z - cam.min) / (2 - cam.min), 0, 1), e = clamp(66 - t * 26 + kipp, 27, 86) * Math.PI / 180, d = vh / (2 * HALB * cam.z); neig = e; kamZ.set(cam.x, 0, cam.y); kamP.set(cam.x + Math.sin(dreh) * Math.cos(e) * d, Math.sin(e) * d, cam.y + Math.cos(dreh) * Math.cos(e) * d); kam.position.copy(kamP); kam.lookAt(kamZ);
    }
    const abst = folgeAn ? 200 : kamP.distanceTo(kamZ); sc.fog.near = abst + 700; sc.fog.far = abst + 2300; kam.far = abst + 2600; kam.near = folgeAn ? 4 : Math.max(4, abst * .08); kam.updateProjectionMatrix();
    kam.updateMatrixWorld(); kam.matrixWorldInverse.copy(kam.matrixWorld).invert();
  }
  let bildNr = 0, schX = 0, schY = 0, schZ = 0;
  let neig = 1, richte = false; const V1 = new T.Vector3(), V2 = new T.Vector3(), strahl = new T.Raycaster();
  function sonneFolgt() { const R = folgeAn ? 420 : clamp(Math.max(vw * .75, vh * .8) / cam.z, 320, 1300); if (Math.abs(sonne.shadow.camera.right - R) > R * .06) { Object.assign(sonne.shadow.camera, { left: -R, right: R, top: R, bottom: -R }); sonne.shadow.camera.updateProjectionMatrix(); } const px = sonne.shadow.camera.right * 2 / sonne.shadow.mapSize.x * 4, x = Math.round(cam.x / px) * px, y = Math.round(cam.y / px) * px; sonne.target.position.set(x, 0, y); sonne.position.set(x - 520, 1000, y - 420); sonne.target.updateMatrixWorld(); }

  /* ---------- Überschreibt die 2D-Ansicht ---------- */
  const ansicht = {
    welt(px, py) { V2.set(px / vw * 2 - 1, 1 - py / vh * 2, .5).unproject(kam).sub(kam.position); const k = V2.y < -1e-3 ? -kam.position.y / V2.y : 1e5; const f = Math.min(k, 6000 / V2.length()); return [kam.position.x + V2.x * f, kam.position.z + V2.z * f]; },
    schirm(x, y, h = 0) { V1.set(x, h, y).project(kam); return [(V1.x + 1) / 2 * vw, (1 - V1.y) / 2 * vh, V1.z]; },
    schiebe(dx, dy) { if (folgeAn) return; const a = dx / cam.z, b = dy / cam.z / Math.sin(neig), c = Math.cos(dreh), s = Math.sin(dreh); cam.x -= a * c + b * s; cam.y -= b * c - a * s; },
    zoomFolge(f) { if (!folgeAn) return false; folgeW = clamp(folgeW / f, .5, 4); return true; },
    ueberblick() { if (folgeAn) this.d3.folge(); this.d3.gestellt = false; this.passe(); },
    drehe(w) { if (folgeAn) return; dreh += w; stelle(); },
    /* Karte neigen: plus = steiler von oben, minus = flacher */
    neige(grad) { if (folgeAn) return; const t = clamp((cam.z - cam.min) / (2 - cam.min), 0, 1), e = 66 - t * 26; kipp = clamp(kipp + grad, 27 - e, 86 - e); stelle(); },
    grenzen() { cam.x = clamp(cam.x, 120, this.W - 120); cam.y = clamp(cam.y, 120, this.H - 120); stelle(); },
    passe() { cam.min = clamp(Math.min(vw / 1500, vh / 1150) * 1800 / this.W, .2, .6); cam.max = 5; if (!this.d3.gestellt) { cam.z = clamp(Math.min(vw / 640, vh / 640), .55, 1.35); if (this.f.zoom) cam.z = Math.max(cam.min, cam.z * this.f.zoom); [cam.x, cam.y] = this.f.blick || [this.nest.x + 40, this.nest.y + 20]; dreh = 0; kipp = 0; this.d3.gestellt = true; } kam.aspect = vw / vh; kam.updateProjectionMatrix(); this.d3.guete(); this.grenzen(); },
    sparen() { if (sparStufe >= 3) return false; this.d3.setzeStufe(sparStufe + 1); return true; },
    male() {
      const jetzt = performance.now(), dt = Math.min(.1, (jetzt - (this.d3.vor || jetzt)) / 1000); this.d3.vor = jetzt; uZeit.value = uhr; if (richte) { const k = Math.exp(-dt * 9); dreh *= k; kipp *= k; if (Math.abs(dreh) < .004 && Math.abs(kipp) < .2) { dreh = kipp = 0; richte = false; } } stelle(dt); sonneFolgt(); blick(); fern = !folgeAn && cam.z < [.95, 1.3, 9, 9][sparStufe]; punktBild.offset.x = -uhr * .9;
      for (const k in S3) S3[k].neu();
      { const nah = folgeAn || cam.z > .45; S3.ameise.m.castShadow = S3.feind.m.castShadow = nah; } /* winzige Ameisen brauchen keinen Schatten */
      for (const a of this.ameisen) { const h = hoehe(a.x, a.y); a.h3 = a.h3 === undefined ? h : a.h3 + (h - a.h3) * .35; S3[a.k === 'arb' ? 'ameise' : a.k].setze(a.x, a.h3, a.y, a.a, 1, a.ph * 1.05); if (this.sel.has(a)) S3.ring.setze(a.x, Math.max(0, a.h3) + 1.6, a.y, 0, a.k === 'kampf' ? 1.35 : 1); if (a.last) S3.tropfen.setze(a.x + Math.cos(a.a) * 14, a.h3 + 6, a.y + Math.sin(a.a) * 14, 0, 4.6); }
      for (const p of this.pr || []) S3.koenigin.setze(p.x, Math.max(0, hoehe(p.x, p.y)) + p.h, p.y, p.a, 1, p.ph * 1.05);
      for (const f of this.gegner) if (f.art === 'trupp' || f.art === 'sammler') { const fa = f.ki ? f.ki.f : '#cf2f1f'; if (f.last) { if (f.last.art) S3[f.last.art].setze(f.x, Math.max(0, hoehe(f.x, f.y)) + 8, f.y, 0, .95); else S3.tropfen.setze(f.x, Math.max(0, hoehe(f.x, f.y)) + 9, f.y, 0, 8); } const n = Math.min(40, Math.ceil(f.hp / 8)); for (let i = 0; i < n; i++) { const w = i * 2.4 + (f.n0 ? uhr * .5 : 0), q = 9 + Math.sqrt(i) * 12, x = f.x + Math.cos(w) * q, y = f.y + Math.sin(w) * q; S3.feind.setze(x, Math.max(0, hoehe(x, y)), y, f.n0 ? w + Math.sin(uhr * 9 + i) : f.a + Math.sin(uhr * 3 + i) * .3, 1.05, f.ph * 1.6 + uhr * 6 + i, fa); } }
      else if (f.art === 'feindnest') { S3.posten.setze(f.x, Math.max(0, hoehe(f.x, f.y)), f.y, 0, 1.7); const n = f.ki ? Math.min(34, Math.ceil(f.ki.volk)) : 6 + Math.ceil(f.hp / f.max * 16); for (let i = 0; i < n; i++) { const w = i * 2.4 + uhr * (.2 + i % 3 * .1), q = 34 + i % 5 * 12, x = f.x + Math.cos(w) * q, y = f.y + Math.sin(w) * q; S3.feind.setze(x, Math.max(0, hoehe(x, y)) + 6, y, w + 1.6, 1.05, uhr * 12 + i, f.ki ? f.ki.f : '#cf2f1f'); } }
      else if (f.art === 'specht') { const z = f.zack > 0 && f.zack < .5 ? Math.sin(f.zack * 6.3) * 26 : 0; S3.specht.setze(f.x - Math.cos(f.a) * (40 - z), Math.max(0, hoehe(f.x, f.y)) + f.h + (f.n0 ? Math.sin(uhr * 13) * 2 : 0), f.y - Math.sin(f.a) * (40 - z), f.a, 1); }
      else if (f.art === 'baer') S3.baer.setze(f.x, Math.max(0, hoehe(f.x, f.y)) + Math.abs(Math.sin(f.ph * .35)) * 5, f.y, f.a + (f.n0 ? Math.sin(uhr * 12) * .03 : 0), 1);
      else S3['g_' + f.art].setze(f.x, Math.max(0, hoehe(f.x, f.y)) + (f.h || 0) + (f.n0 ? Math.abs(Math.sin(uhr * 11)) * 3 : 0), f.y, f.a, .95, f.ph * 1.05);
      for (const o of this.orte) if (o.laeuse) for (let i = 0; i < o.laeuse; i++) { const w = i * 2.4 + o.x, q = Math.sqrt(i + .5) * 9.5; S3.laus.setze(o.x + Math.cos(w) * q * 1.25, Math.max(0, hoehe(o.x, o.y)) + 7, o.y + Math.sin(w) * q * .8, w * 3, .8 + (i % 3) * .14); }
      if (this.schnabel) { const k = this.schnabel; if ((k.t -= dt) <= 0) this.schnabel = null; else if (k.von === 'schuh') S3.schuh.setze(k.x, Math.max(0, hoehe(k.x, k.y)) + Math.max(0, Math.abs(k.t - .45) - .16) * 2100, k.y, .5, .85); else if (k.von === 'amsel') S3.amsel.setze(k.x - 130, Math.max(0, hoehe(k.x, k.y)) + Math.abs(k.t - .22) * 500, k.y, 0, .8); }
      for (const o of this.orte) { if (o.laeuse !== undefined) S3.laeuse.setze(o.x, Math.max(0, hoehe(o.x, o.y)), o.y, 0, 1); else if (o.d.need === 1) S3[o.art].setze(o.x, Math.max(0, hoehe(o.x, o.y)), o.y, 0, .5 + .5 * Math.min(1, o.n / 45)); else for (let i = Math.min(o.n, 4) - 1; i >= 0; i--) { const x = o.x + [0, 27, -23, 6][i], y = o.y + [0, -22, -19, -40][i]; S3[o.art].setze(x, Math.max(0, hoehe(x, y)), y, [0, .5, -.6, 2][i]); } }
      for (const l of this.lasten) S3[l.art].setze(l.x, Math.max(0, hoehe(l.x, l.y)) + (l.los ? 7 + Math.sin(uhr * 9) * 1.2 : 0), l.y, Math.sin(uhr * 4) * .06, .95);
      for (const p of this.posten) S3[p.art === 'zweig' ? 'posten' : p.art === 'stall' ? 'laeuse' : 'b_' + p.art].setze(p.x, Math.max(0, hoehe(p.x, p.y)), p.y, 0, p.fertig ? 1 : .25 + p.bau * .7);
      if (this.modus === 'bauen' && this.geist && zeiger === 'mouse') { const p = this.schiebeRaus([this.geist[2], this.geist[3]], 46), k = this.bauArt; S3[k === 'zweig' ? 'posten' : k === 'stall' ? 'laeuse' : 'b_' + k].setze(p[0], Math.max(0, hoehe(p[0], p[1])), p[1], 0, .92 + Math.sin(uhr * 5) * .05); } if (this.stufe > 1) { S3.posten.setze(NX - 65, -3, NY - 48, 1, .62); if (this.stufe > 2) { S3.posten.setze(NX + 75, -3, NY + 52, 2, .62); S3.posten.setze(NX - 50, -3, NY + 70, 3, .5); } }
      for (const k in S3) S3[k].fertig();
      for (const t of this.spuren) { let b = baender.get(t); if (b && b.userData.v !== t.v) { weg(b); b = null; } if (!b) { baender.set(t, b = band(t)); b.userData.v = t.v; } b.material.opacity = Math.max(0, t.alpha) * (t.ort ? 1 : .3); } for (const [t, b] of baender) if (!this.spuren.includes(t)) { weg(b); baender.delete(t); }
      const e = this.entwurf || (wahlOffen && wahlOffen.zeichne); if (entwurf) { weg(entwurf); entwurf = null; } let ziel = null;
      if (e && e.length > 1) { entwurf = new T.Mesh(bandGeo(e, 1e9, 14, 3), bandMat('#ff2f86')); entwurf.frustumCulled = false; entwurf.renderOrder = 2; sc.add(entwurf); ziel = this.ortBei(...e[e.length - 1]); }
      ring.visible = !!ziel; if (ziel) { ring.position.set(ziel.x, Math.max(0, hoehe(ziel.x, ziel.y)) + 3, ziel.y); ring.scale.setScalar(ziel.d.r + 20 + Math.sin(uhr * 6) * 3); }
      nestRing.visible = false;
      /* Schatten nur in jedem zweiten Bild neu, beim schnellen Schieben in jedem */
      const ruck = Math.abs(cam.x - schX) + Math.abs(cam.y - schY) > 40 || cam.z !== schZ; if ((++bildNr & 1) || ruck) { r.shadowMap.needsUpdate = true; schX = cam.x; schY = cam.y; schZ = cam.z; }
      r.render(sc, kam); this.schrift();
    },
    /* Schilder, Balken und Zahlen liegen als 2D-Schicht darüber */
    schrift() {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.lineCap = g.lineJoin = 'round'; if (this.f.himmel) this.f.himmel.call(this); const sicht = p => p[2] < 1 && p[0] > -40 && p[1] > -40 && p[0] < vw + 40 && p[1] < vh + 40;
      if (!folgeAn) for (const o of this.orte) if (o.d.need > 1) { const p = schirm(o.x, o.y + o.d.r, 0); if (sicht(p)) this.schild(p[0], p[1] + 14, o.d.need, FARBE[o.d.art]); }
      for (const f of this.gegner) if (f.hp < f.max) { const p = schirm(f.x, f.y, f.art === 'specht' ? 350 : f.art === 'baer' ? 190 : 62 + (f.h || 0)); if (!sicht(p) || f.st === 'weg') continue; g.fillStyle = '#2b1a17'; g.beginPath(); g.roundRect(p[0] - 32, p[1] - 6, 64, 12, 6); g.fill(); g.fillStyle = f.stark ? '#8fe05a' : '#ffcf3f'; g.beginPath(); g.roundRect(p[0] - 30, p[1] - 4, 60 * Math.max(.05, f.hp / f.max), 8, 4); g.fill(); }
      g.textAlign = 'center'; g.font = '400 23px Lilita, sans-serif'; g.lineWidth = 5; g.strokeStyle = '#fffdf4'; for (const x of this.texte) { const p = schirm(x.x, x.y, 20); if (!sicht(p)) continue; g.globalAlpha = Math.min(1, x.t * 2); g.strokeText(x.s, p[0], p[1]); g.fillStyle = x.f; g.fillText(x.s, p[0], p[1]); } g.globalAlpha = 1;
      for (const f of this.gegner) if (f.art !== 'spinne' && f.art !== 'feindnest' && f.st === 'hin' && (!f.ki || f.spieler)) { const p = schirm(f.x, f.y, 10); if (p[2] < 1 && p[0] > 0 && p[1] > 0 && p[0] < vw && p[1] < vh) continue; let a = p[0] - vw / 2, b = p[1] - vh / 2; if (p[2] >= 1) { a = -a; b = -b; } const w = Math.atan2(b, a), k = Math.min((vw / 2 - 34) / Math.max(1e-3, Math.abs(Math.cos(w))), (vh / 2 - 150) / Math.max(1e-3, Math.abs(Math.sin(w)))); g.save(); g.translate(vw / 2 + Math.cos(w) * k, vh / 2 + Math.sin(w) * k); const s = 1 + Math.sin(uhr * 9) * .1; g.scale(s, s); g.fillStyle = '#b3261e'; oval(g, 0, 0, 24, 24); g.rotate(w); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(15, 0); g.lineTo(-8, -11); g.lineTo(-8, 11); g.fill(); g.restore(); }
      this.zusatz();
    }
  };

  function landWechsel() {
    const F = spiel.f.farben || {}; versatz = spiel.f.kante; NX = spiel.nest.x; NY = spiel.nest.y; landNr = spiel.nr; if (land) { sc.remove(land); land.traverse(k => { if (k.geometry) k.geometry.dispose(); if (k.dispose) k.dispose(); for (const m of [].concat(k.material || [])) { if (m.map) m.map.dispose(); m.dispose(); } }); }
    land = new T.Group(); sc.add(land); landschaft(); const h = F.himmel || '#a9dcef'; sc.background.set(h); sc.fog.color.set(h); sonne.color.set(F.sonne || '#fff0d0'); sonne.intensity = F.licht || 2.5;
  }
  /* ---------- Weitere Tiere ---------- */
  function marienkaefer() { const o = [], s = '#17171b'; beine(o, [[9, [15, 9, 13, 6], [20, 0, 20]], [0, [0, 9, 15, 6], [-1, 0, 23]], [-8, [-14, 9, 13, 6], [-19, 0, 20]]], s, 1.3, 5, 15); o.push(teil(new T.SphereGeometry(1, 24, 10, 0, ZW, 0, Math.PI / 2), '#d8281f', mat4(-3, 5, 0, 0, 0, 0, 21, 19, 18)), teil(kugel(14, 8), s, mat4(14, 9, 0, 0, 0, 0, 8, 7, 11)), teil(kugel(10, 8), s, mat4(20, 8, 0, 0, 0, 0, 5.5, 5, 6.5))); for (const z of [-1, 1]) { o.push(teil(kugel(8, 5), '#fff6ea', mat4(16.5, 12, z * 6.5, 0, 0, 0, 3.4, 2.4, 2.6)), stab([23, 9, z * 3], [30, 12, z * 8], .7, .6, s)); for (const [x, y, q] of [[5, 21.3, 8], [-9, 21.6, 7.5], [-3, 15.5, 15.4]]) o.push(teil(kugel(10, 6), s, mat4(x - 1, y, z * q, z * .7, 0, 0, 3.7, 2, 3.7))); } o.push(teil(kugel(10, 6), s, mat4(10, 19.5, 0, 0, 0, -.6, 3.8, 2.2, 3.8)), stab([-23, 9, 0], [9, 23.8, 0], .4, .4, s)); return eins(o); }
  function jungkoenigin() { const g1 = ameise().applyMatrix4(mat4(0, 0, 0, 0, 0, 0, 1.7)), o = [g1]; for (const z of [-1, 1]) o.push(teil(kugel(16, 4), '#cfe2ec', mat4(-14, 15, z * 12, z * .35, z * .38, .12, 25, .5, 7.5)), teil(kugel(14, 4), '#b9d2e0', mat4(-10, 13, z * 9, z * .3, z * .7, .1, 16, .5, 5))); return T.mergeGeometries(o); }
  function vogel(c) { /* steht aufrecht, blickt nach +x, etwa 330 hoch */
    const o = [teil(kugel(26, 18), c.ruecken, mat4(-10, 170, 0, 0, 0, .62, 118, 74, 70)), teil(kugel(24, 16), c.bauch, mat4(22, 158, 0, 0, 0, .72, 96, 60, 60)), teil(kugel(20, 14), c.ruecken, mat4(62, 232, 0, 0, 0, .5, 46, 40, 40)), teil(kugel(22, 16), c.kopf, mat4(88, 276, 0, 0, 0, 0, 44, 38, 38)), teil(new T.ConeGeometry(1, 1, 10), c.schnabel, mat4(162, 262, 0, 0, 0, -1.72, 11, 82, 9))];
    if (c.haube) o.push(teil(kugel(18, 10), c.haube, mat4(74, 303, 0, 0, 0, .15, 40, 15, 20)));
    for (const z of [-1, 1]) { o.push(teil(kugel(20, 12), c.fluegel, mat4(-34, 164, z * 60, 0, z * -.08, .62, 104, 46, 15)), teil(kugel(16, 8), c.spitze, mat4(-96, 112, z * 52, 0, 0, .7, 52, 20, 10)), stab([14, 104, z * 30], [30, 44, z * 34], 9, 7, c.bein, null, 7), stab([30, 44, z * 34], [16, 4, z * 34], 6, 5, c.bein, null, 7)); if (c.maske) o.push(teil(kugel(14, 10), c.maske, mat4(106, 278, z * 24, 0, 0, 0, 22, 17, 16))); o.push(teil(kugel(14, 10), c.auge, mat4(106, 284, z * 34, 0, 0, 0, 9, 9, 6)), teil(kugel(10, 8), '#0c0c10', mat4(109, 284, z * 38.5, 0, 0, 0, 5, 5, 3))); for (const w of [-.5, 0, .5]) o.push(stab([16, 5, z * 34], [16 + Math.cos(w) * 36, 1, z * 34 + Math.sin(w) * 36], 4, 2, c.bein)); o.push(stab([16, 5, z * 34], [-14, 1, z * 34], 4, 2, c.bein)); }
    o.push(teil(kugel(16, 8), c.spitze, mat4(-138, 86, 0, 0, 0, .75, 72, 9, 24))); return eins(o); }
  function baue() {
    r = new T.WebGLRenderer({ canvas: document.getElementById('bild3d'), antialias: true, stencil: false }); r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFShadowMap;
    sc = new T.Scene(); sc.background = new T.Color('#a9dcef'); sc.fog = new T.Fog('#a9dcef', 1300, 3000); kam = new T.PerspectiveCamera(FOV, 1, 4, 4200);
    sc.add(new T.HemisphereLight('#eaf6ff', '#a98a5c', 1.75)); sonne = new T.DirectionalLight('#fff0d0', 2.5); sonne.castShadow = sparStufe < 3; sonne.shadow.mapSize.set(sparStufe ? 1024 : 2048, sparStufe ? 1024 : 2048); sonne.shadow.camera.near = 100; sonne.shadow.camera.far = 2600; sonne.shadow.bias = -.0006; sonne.shadow.normalBias = 1.2; sc.add(sonne, sonne.target);
    land = new T.Group();
    const P = (s, glanz, sp = '#8a7466') => { const m = new T.MeshPhongMaterial({ vertexColors: true, specular: sp, shininess: glanz }); m.userData.s = s; return lauf(m); };
    S3.ameise = new Schwarm(ameise(), P(3.4, 45), 400, true, ameiseGrob()); S3.kampf = new Schwarm(kasteForm('kampf', ameise()), P(3.4, 45), 160, true, kasteForm('kampf', ameiseGrob())); S3.saeure = new Schwarm(kasteForm('saeure', ameise()), P(3.4, 70), 160, true, kasteForm('saeure', ameiseGrob()));
    { const m = lauf(Object.assign(new T.MeshBasicMaterial({ vertexColors: true }), { userData: { s: 0 } })); S3.ring = new Schwarm(teil(new T.RingGeometry(14.5, 17.5, 26).rotateX(-Math.PI / 2), '#e4ffb0'), m, 400, false); }
    for (const k of ['stube', 'vorrat', 'soldat', 'turm', 'dach', 'garten', 'wache']) S3['b_' + k] = new Schwarm(bauForm(k), P(0, 30), 10); S3.baer = new Schwarm(baerForm(), P(0, 14), 2); S3.schuh = new Schwarm(schuhForm(), P(0, 40), 2); S3.g_kaefer = new Schwarm(kaefer(), P(8, 70, '#9ab4ff'), 8); S3.g_spinne = new Schwarm(spinne(), P(7, 12, '#443322'), 4);
    for (const k in FUTTER3D) S3[k] = new Schwarm(FUTTER3D[k](), P(0, k === 'eis' || k === 'apfel' ? 60 : 25, k === 'eis' ? '#ffffff' : '#666666'), 40); S3.apfel.m.material.side = T.DoubleSide;
    { const z = zufall(5), o = [teil(new T.CircleGeometry(13, 18).rotateX(-Math.PI / 2), '#1d0f08', mat4(0, 9, 0))]; for (let i = 0; i < 150; i++) { const a = z() * ZW, d = 13 + z() * 34, q = 2.4 + z() * 3; o.push(teil(new T.IcosahedronGeometry(1, 0), ['#a87a3f', '#dcb878', '#f2dba8', '#8c6331'][i % 4], mat4(Math.cos(a) * d, Math.max(0, (47 - d) * .38) * Math.min(1, (d - 6) / 10), Math.sin(a) * d, z() * 3, z() * 3, 0, q))); } o.push(teil(new T.CylinderGeometry(46, 47, .8, 28), '#b98f50')); S3.posten = new Schwarm(eins(o), P(0, 5, '#222222'), 26); }
    { const hell = alt => { const c = alt.attributes.color; for (let i = 0; i < c.count; i++) { const v = Math.min(1, .5 + (c.getX(i) + c.getY(i) + c.getZ(i)) * 3.4); c.setXYZ(i, v, v, v); } return alt; }; S3.feind = new Schwarm(hell(ameise()), P(3.4, 45), 460, true, hell(ameiseGrob())); S3.feind.m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(460 * 3).fill(1), 3); }
    S3.g_marienkaefer = new Schwarm(marienkaefer(), P(4, 80, '#ffffff'), 8); S3.koenigin = new Schwarm(jungkoenigin(), P(4, 50), 40); S3.laus = new Schwarm(eins([teil(kugel(10, 7), '#8fcf3c', mat4(0, 4, 0, 0, 0, .1, 6, 4.6, 4.6)), teil(kugel(8, 6), '#a9e055', mat4(5, 3.4, 0, 0, 0, 0, 2.8, 2.5, 3)), stab([-4, 6, 2], [-8, 9, 3], .5, .4, '#5d8f24'), stab([-4, 6, -2], [-8, 9, -3], .5, .4, '#5d8f24')]), P(0, 40), 160);
    S3.specht = new Schwarm(vogel({ ruecken: '#7f9f35', bauch: '#cdd6a4', kopf: '#a7b86c', haube: '#d3261c', maske: '#1d1d20', auge: '#f4f0e4', schnabel: '#6d7078', fluegel: '#6c8c2a', spitze: '#4a5a24', bein: '#8a8d84' }), P(0, 12), 2); S3.amsel = new Schwarm(vogel({ ruecken: '#1d1c20', bauch: '#29272c', kopf: '#1b1a1e', auge: '#f0b429', schnabel: '#f2a01c', fluegel: '#141317', spitze: '#100f12', bein: '#5b4632' }), P(0, 30), 2);
    S3.tropfen = new Schwarm(teil(kugel(8, 6), '#ff8fb2'), P(0, 90, '#ffffff'), 400, false);
    ring = new T.Mesh(new T.RingGeometry(.9, 1, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ff2f86', transparent: true, depthTest: false })); nestRing = ring.clone(); nestRing.material = ring.material.clone(); nestRing.position.set(900, 24, 660); ring.renderOrder = nestRing.renderOrder = 3; ring.visible = false; sc.add(ring, nestRing);
  }

  const status = { ok: false, grund: '' };
  return {
    r: () => r, status,
    anmelden(m) { /* ohne WebGL bleibt die 2D-Ansicht aktiv */
      const c = document.createElement('canvas'); let p = null; try { p = c.getContext('webgl2'); } catch (e) { /* egal */ }
      if (!p) { status.grund = 'Dieser Browser bietet kein WebGL 2 an.'; return; }
      const los = p.getExtension('WEBGL_lose_context'); if (los) los.loseContext(); /* Probe wieder freigeben, Handys erlauben nur wenige */
      status.ok = true;
      spiel = m; const el = document.getElementById('bild3d');
      const alt = { beginne: m.beginne }, vorher = {}; for (const k of [...Object.keys(ansicht), 'beginne']) vorher[k] = m[k];
      const zurueck = e => { /* 3D ist gescheitert: Grund merken und sauber auf 2D umstellen */
        status.ok = false; status.grund = String(e && e.message || e).slice(0, 140); console.warn('3D aus:', e); if (r) { try { r.dispose(); } catch (x) { /* egal */ } r = null; } el.hidden = true; m.d3 = null;
        for (const k in vorher) if (vorher[k] === undefined) delete m[k]; else m[k] = vorher[k];
      };
      Object.assign(m, ansicht, {
        beginne(l) { if (!r) { try { baue(); } catch (e) { zurueck(e); tastenleiste(); m.beginne(l); setTimeout(() => Anzeige.meldung('3D startet hier nicht. Du spielst in 2D. Grund: ' + status.grund, true, 12), 60); return; } } this.d3.gestellt = false; folgeAn = false; verfolgt = null; for (const [, b] of baender) weg(b); baender.clear(); alt.beginne.call(this, l); if (landNr !== this.nr || this.nr >= 8) landWechsel(); stelle(); },
      });
      m.d3 = {
        gestellt: false, zeige(an) { el.hidden = !an; if (!an) folgeAn = false; },
        folge() { folgeAn = !folgeAn; verfolgt = null; if (folgeAn) { kamP.copy(kam.position); Anzeige.meldung('Du läufst mit einer Ameise mit. Tippe ins Bild, um zurückzukehren.', false, 6); } else m.grenzen(); Ton.spiel('tipp'); },
        /* Bildgüte: 0 = voll, 3 = sparsam. Sehr große Bildschirme bekommen höchstens rund 3 Millionen Bildpunkte. */
        guete() { r.setPixelRatio(Math.min(dpr, [2, 1.5, 1.15, 1][sparStufe], Math.max(1, Math.sqrt(3.2e6 / (vw * vh))))); r.setSize(vw, vh, false); },
        stufe: () => sparStufe, folgt: () => folgeAn, blickW: () => [dreh, kipp], gerade() { dreh = Math.atan2(Math.sin(dreh), Math.cos(dreh)); richte = true; },
        setzeStufe(n) { sparStufe = clamp(n, 0, 3); if (!r) return; const g2 = sparStufe ? 1024 : 2048, s = sonne.shadow; if (s.mapSize.x !== g2) { s.mapSize.set(g2, g2); if (s.map) { s.map.dispose(); s.map = null; } } sonne.castShadow = sparStufe < 3; r.shadowMap.needsUpdate = true; this.guete(); },
        info: () => ({ dreiecke: r.info.render.triangles, aufrufe: r.info.render.calls, formen: r.info.memory.geometries, bilder: r.info.memory.textures, stufe: sparStufe })
      };
    }
  };
})();
