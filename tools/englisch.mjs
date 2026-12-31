/* Englische Fassung bauen.
   node tools/englisch.mjs liste     neue, noch nicht übersetzte Texte nach tools/neu.txt schreiben
   node tools/englisch.mjs bauen     en/*.js und en.html aus den deutschen Dateien und tools/englisch.json erzeugen
   node tools/englisch.mjs pruefen   Fehler, wenn Texte fehlen oder en/ nicht zum deutschen Stand passt
   Braucht acorn (npm i acorn). Platzhalter: {1}, {2} … stehen für ${…} im deutschen Text, die Reihenfolge darf sich ändern.
   Ein Text, der im Code etwas anderes ist (Schlüssel, Auswahl), steht mit dem Wert null in der Liste und bleibt, wie er ist. */
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const W = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), req = createRequire(process.env.ACORN || path.join(W, 'x.js')), acorn = req('acorn'), html = fs.readFileSync(path.join(W, 'index.html'), 'utf8');
const AUS = new Set(['three.js', 'version.js', 'selbsttest.js']), dateien = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(f => !AUS.has(f)), B = path.join(W, 'tools/englisch.json'), buch = fs.existsSync(B) ? JSON.parse(fs.readFileSync(B, 'utf8')) : {};
/* Sieht das nach Text für Menschen aus? */
const text = s => { const t = s.replace(/<[^>]*>/g, ' ').replace(/\{\d+\}/g, ' ').replace(/&[a-z]+;/g, ' ').trim(); if (!/[A-Za-zÄÖÜäöüß]{2}/.test(t)) return false; if (/^[#.@:[\w\-,>=\s"'\]*()]+$/.test(t) && /[#.[\]>=_]/.test(t) && !/[.!?…]$/.test(t)) return false; if (/^(M|m)[-\d.\s]/.test(t) || /^(rgba?|hsl|#)/.test(t) || /\b(uniform|attribute|vec[234]|gl_|void main)\b/.test(t) || /^https?:|\.(webp|js|png|jpg)$/.test(t)) return false; return /[ÄÖÜäöüß„“…]/.test(t) || /^[A-ZÄÖÜ][a-zäöüß]/.test(t) || /[a-zäöüß]{2,}[.,!?:]? [A-Za-zÄÖÜäöüß]/.test(t) || /^ ?[a-zäöüß]+[.!?:]?$/.test(t) && LISTE.has(t); };
const LISTE = new Set();
function* knoten(n) { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) { for (const q of n) yield* knoten(q); return; } if (n.type) yield n; for (const k in n) if (k !== 'type' && typeof n[k] === 'object') yield* knoten(n[k]); }
export function lies(f) {
  const s = fs.readFileSync(path.join(W, f), 'utf8'), baum = acorn.parse(s, { ecmaVersion: 'latest', ranges: false }), l = [], weg = new Set();
  for (const n of knoten(baum)) { if (n.type === 'Property' && !n.computed && n.key.type === 'Literal') weg.add(n.key.start); if (n.type === 'NewExpression' && n.callee.name === 'Error') for (const q of knoten(n.arguments)) weg.add(q.start); if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.object.name === 'console') for (const q of knoten(n.arguments)) weg.add(q.start); if (n.type === 'Literal' && n.regex) l.push({ art: 'regel', start: n.start, end: n.end, de: n.raw }); }
  for (const n of knoten(baum)) { if (weg.has(n.start)) continue; if (n.type === 'Literal' && typeof n.value === 'string') l.push({ art: 'wort', start: n.start, end: n.end, de: n.value, q: s[n.start] }); else if (n.type === 'TemplateLiteral') { let i = 0; const de = n.quasis.map((q, j) => q.value.cooked + (j < n.expressions.length ? `{${++i}}` : '')).join(''); l.push({ art: 'schablone', start: n.start, end: n.end, de, teile: n.expressions.map((e, j) => [n.quasis[j].end + 2, n.quasis[j + 1].start - 1]) }); } }
  return { s, l };
}
const kurz = t => t.replace(/\\/g, '\\\\').replace(/\n/g, '\\n');
function uebersetze(f, fehlt) {
  const { s, l } = lies(f), bau = (a, e) => { /* Bereich a bis e mit allen Ersetzungen darin */ let o = '', p = a; const in1 = l.filter(q => q.start >= a && q.end <= e && !l.some(w => w !== q && w.start >= a && w.end <= e && w.start <= q.start && w.end >= q.end && (w.end - w.start > q.end - q.start))).sort((x, y) => x.start - y.start); for (const q of in1) { o += s.slice(p, q.start) + ein(q); p = q.end; } return o + s.slice(p, e); },
    ein = q => { if (q.art === 'regel') { const e = buch[q.de]; if (e === undefined && /[äöüß]|[A-Z][a-z]{3}|[a-z]{4} [a-z]/.test(q.de)) fehlt.add(q.de); return e || q.de; } let e = buch[q.de]; if (e === undefined && text(q.de)) { fehlt.add(q.de); e = null; } if (q.art === 'wort') return e == null ? s.slice(q.start, q.end) : q.q + e.replace(/\\/g, '\\\\').replaceAll(q.q, '\\' + q.q).replace(/\n/g, '\\n') + q.q; const innen = q.teile.map(([a, b]) => bau(a, b)), sicher = t => t.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${'); if (e == null) { let o = '', p = q.start; q.teile.forEach(([a, b], i) => { o += s.slice(p, a) + innen[i]; p = b; }); return o + s.slice(p, q.end); } return '`' + e.split(/(\{\d+\})/).map(t => { const m = /^\{(\d+)\}$/.exec(t); if (!m) return sicher(t); if (innen[m[1] - 1] === undefined) throw new Error(`Platzhalter ${t} gibt es nicht: ${q.de}`); return '${' + innen[m[1] - 1] + '}'; }).join('') + '`'; };
  return bau(0, s.length);
}
function alles() {
  const fehlt = new Set(), aus = {}; for (const f of dateien) aus['en/' + f] = `/* Erzeugt aus ${f} mit tools/englisch.mjs. Nicht von Hand ändern. */\n` + uebersetze(f, fehlt);
  let h = html.replace('<html lang="de">', '<html lang="en">').replace(/<script src="([^"]+)"/g, (m, f) => AUS.has(f) ? m : `<script src="en/${f}"`); for (const m of html.matchAll(/>([^<>]*[A-Za-zÄÖÜäöüß]{2}[^<>]*)<|(?:aria-label|title|content|alt)="([^"]*)"/g)) { const t = (m[1] ?? m[2]).trim(); if (!t || /[{};]/.test(t) || !text(t)) continue; const e = buch[t]; if (e === undefined) fehlt.add(t); else if (e) h = h.replaceAll(m[1] ? `>${m[1]}<` : `"${m[2]}"`, m[1] ? `>${m[1].replace(t, e)}<` : `"${e}"`); }
  aus['en.html'] = h; return { fehlt, aus };
}
const was = process.argv[2], { fehlt, aus } = alles();
if (was === 'liste') { fs.writeFileSync(path.join(W, 'tools/neu.txt'), [...fehlt].map((t, i) => `${i + 1}|${kurz(t)}`).join('\n')); console.log(fehlt.size, 'Texte,', [...fehlt].join('').length, 'Zeichen'); }
if (was === 'bauen') { fs.mkdirSync(path.join(W, 'en'), { recursive: true }); for (const f in aus) { if (f.endsWith('.js')) acorn.parse(aus[f], { ecmaVersion: 'latest' }); fs.writeFileSync(path.join(W, f), aus[f]); } console.log(Object.keys(aus).length, 'Dateien,', fehlt.size, 'Texte fehlen'); }
if (was === 'pruefen') { const alt = Object.keys(aus).filter(f => !fs.existsSync(path.join(W, f)) || fs.readFileSync(path.join(W, f), 'utf8') !== aus[f]); if (fehlt.size || alt.length) { console.error('Fehlt:', [...fehlt].slice(0, 10), 'Veraltet:', alt.slice(0, 10)); process.exit(1); } console.log('Englische Fassung ist aktuell.'); }
