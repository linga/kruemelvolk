"""Release-Tests für Krümelvolk: Offline, Speicherstände, Fehlerfälle, Zufallsbedienung, neue Bedienung.
Start: python tests/release.py            (alle)
       python tests/release.py offline affe  (nur diese)"""
import functools, http.server, json, os, random, re, struct, sys, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright
WURZEL = Path(__file__).resolve().parent.parent
GL = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
class Still(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def copyfile(self, a, b):
        try: super().copyfile(a, b)
        except (BrokenPipeError, ConnectionResetError): pass
    def translate_path(self, p): return super().translate_path(re.sub(r'^/kruemelvolk', '', p))
def server():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Still, directory=str(WURZEL))); threading.Thread(target=s.serve_forever, daemon=True).start(); return s
def pruefe(ok, was):
    if not ok: raise AssertionError(was)
def seite(c, fehler, url, vorher=None):
    s = c.new_page(); s.set_default_timeout(120000); s.on('pageerror', lambda e: fehler.append(str(e)[:300])); s.on('console', lambda m: fehler.append(m.text[:300]) if m.type == 'error' else None)
    if vorher is not None: s.add_init_script("if(!sessionStorage.getItem('da')){sessionStorage.setItem('da',1);" + f"localStorage.setItem('kruemelvolk3d.v1',{json.dumps(vorher)})}}")
    s.goto(url); s.wait_for_timeout(500); return s
HEIL = "G=>{const z=v=>Number.isFinite(v);return z(G.zucker)&&z(G.eiweiss)&&z(G.nest.x)&&G.ameisen.length>0&&G.ameisen.every(a=>z(a.x)&&z(a.y)&&z(a.a)&&z(a.l))&&G.gegner.every(f=>z(f.x)&&z(f.y)&&z(f.hp))&&G.orte.every(o=>z(o.x)&&z(o.n))}"

def dateien(b, u):
    """Alles, was die Seite lädt, liegt im Offline-Speicher; Icons und Bilder haben die angegebene Größe."""
    sw = (WURZEL / 'sw.js').read_text('utf8'); liste = set(re.findall(r"'([^']+)'", sw[sw.index('DATEIEN = ['):sw.index('];')])); html = (WURZEL / 'index.html').read_text('utf8'); css = (WURZEL / 'style.css').read_text('utf8')
    braucht = set(re.findall(r'(?:src|href)="([^"#:]+)"', html)) | {q.strip('\'"') for q in re.findall(r'url\(([^)]+)\)', css) if 'data:' not in q}; pruefe(not braucht - liste, f'fehlt in sw.js: {braucht - liste}'); pruefe(all((WURZEL / d).exists() for d in liste if d != './'), 'Datei aus sw.js fehlt')
    m = json.loads((WURZEL / 'manifest.webmanifest').read_text('utf8'))
    for i in m['icons'] + m['screenshots']: d = (WURZEL / i['src']).read_bytes(); pruefe('%dx%d' % struct.unpack('>II', d[16:24]) == i['sizes'], i['src'] + ' hat die falsche Größe')
    v = re.search(r"'([\d.]+)'", (WURZEL / 'version.js').read_text('utf8')).group(1); pruefe(f'Version {v}' in (WURZEL / 'README.md').read_text('utf8'), 'README nennt eine andere Version')
def offline(b, u):
    """Installieren, Netz weg, neu laden, Stadt spielen, Speicherstand noch da."""
    srv = server(); url = f'http://127.0.0.1:{srv.server_port}/kruemelvolk/'; f = []; c = b.new_context(); s = seite(c, f, url); s.evaluate('navigator.serviceWorker.ready'); s.wait_for_function('!!navigator.serviceWorker.controller'); s.wait_for_timeout(500); srv.shutdown(); srv.server_close()
    s.reload(); s.wait_for_timeout(600); pruefe(s.locator('h1').inner_text() == 'Krümelvolk', 'startet offline nicht'); pruefe(s.evaluate("document.fonts.load('700 16px Andika').then(l=>l.length)") > 0, 'Schrift fehlt offline'); s.evaluate('stand.lehre=1;starte(9);for(let i=0;i<600;i++)M2.schritt(1/60);Stadt.sichere()'); s.reload(); s.wait_for_timeout(500); pruefe(s.evaluate('!!stand.stadt'), 'Stadt offline nicht gespeichert')
    pruefe(not [x for x in f if 'ERR_CONNECTION' not in x], f); c.close()
def netz(b, u):
    """Keine einzige Verbindung nach außen."""
    c = b.new_context(); fremd = []; c.on('request', lambda r: fremd.append(r.url) if not r.url.startswith((u, 'data:', 'blob:')) else None); f = []; s = seite(c, f, u)
    for i in (0, 1, 2, 4, 8, 9): s.evaluate(f'stand.lehre=1;starte({i})'); s.wait_for_timeout(500)
    s.goto(u + 'privacy.html'); s.wait_for_timeout(200); pruefe(not fremd, fremd); pruefe(not f, f); c.close()
def alt(b, u):
    """Städte aus 0.12 und 0.13 bleiben vollständig und verschieben sich nur einmal."""
    for v in ('0.12', '0.13'):
        o = json.loads((WURZEL / f'tests/alt-{v}.json').read_text('utf8')); f = []; c = b.new_context(); s = seite(c, f, u, json.dumps(o)); st = o['stadt']; r = s.evaluate("(()=>{starte(9);const G=M2;return {n:G.ameisen.length,p:G.posten.map(p=>[p.art,p.x-G.nest.x,p.y-G.nest.y]),z:G.zucker,gut:G.posten.every(p=>!G.hind.some(h=>Math.hypot(h.x-p.x,h.y-p.y)<h.r)),W:G.W,W0:STADTKARTE.mittel[0]}})()")
        a = {'0.12': (1110, 800), '0.13': (1500, 1100)}[v]; pruefe(r['n'] == st['volk'] and len(r['p']) == len(st['posten']) and r['W'] == r['W0'] and r['gut'], f'{v}: {r}'); pruefe(all(abs(q[1] - (p[1] - a[0])) < 2 and abs(q[2] - (p[2] - a[1])) < 2 for p, q in zip(st['posten'], r['p'])), f'{v} verschoben: {r["p"]}')
        s.evaluate('Stadt.sichere()'); s.reload(); s.wait_for_timeout(400); q = s.evaluate("(()=>{starte(9);const G=M2;return G.posten.map(p=>[p.art,p.x-G.nest.x,p.y-G.nest.y])})()"); pruefe(q == r['p'], f'{v}: zweites Laden verschiebt'); pruefe(not f, f); c.close()
def kaputt(b, u):
    """Beschädigte Speicherstände: Das Spiel startet immer, Stadt und Freies Spiel auch."""
    z = random.Random(4); gut = json.loads((WURZEL / 'tests/alt-0.13.json').read_text('utf8')); faelle = ['', '{', 'null', '[]', '5', '"x"', '{"sterne":5,"gelesen":[1],"stufe":"constructor","frei":7,"stadtOpt":{"groesse":"riesig","an":3},"stadt":{}}', json.dumps({'stadt': gut['stadt'], 'stadtOpt': None, 'grafik': 'x', 'guete': 99})]; muell = [None, 'x', -5, 1e300, [], {}, True]
    def stoere(o):
        q = o
        for _ in range(z.randint(1, 4)):
            k = z.choice(list(q.keys()) if isinstance(q, dict) else range(len(q))) if q else None
            if k is None: break
            if isinstance(q[k], (dict, list)) and q[k] and z.random() < .7: q = q[k]
            else: q[k] = z.choice(muell); break
        return o
    faelle += [json.dumps(stoere(json.loads(json.dumps(gut)))) for _ in range(40)]; c = b.new_context(); f = []; s = seite(c, f, u)
    for t in faelle:
        s.evaluate("t=>{App.geloescht=true;localStorage.clear();localStorage.setItem('kruemelvolk3d.v1',t)}", t); s.goto(u); s.wait_for_timeout(60); ok = s.evaluate("(()=>{for(const i of [9,8]){starte(i);for(let k=0;k<90;k++)M2.schritt(1/60);M2.male();if(!(" + HEIL + ")(M2))return 'kaputt '+i}menue();return true})()"); pruefe(ok is True, f'{ok}: {t[:200]}'); pruefe(not f, f'{f}: {t[:300]}')
    s.evaluate("t=>{App.geloescht=true;localStorage.setItem('kruemelvolk3d.v1','{kaputt');localStorage.setItem('kruemelvolk3d.v1.alt',t)}", json.dumps(gut)); s.goto(u); pruefe(s.evaluate('!!stand.stadt'), 'Sicherung wird nicht genommen'); c.close()
def ohnespeicher(b, u):
    """Browser ohne Speicher (streng privat): spielbar, Speichern meldet ehrlich, dass es nicht geht."""
    c = b.new_context(); f = []; c.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('gesperrt')}})"); s = seite(c, f, u); s.evaluate('stand.lehre=1;starte(9)'); pruefe(s.evaluate('Stadt.sichere()') is False, 'meldet Erfolg'); pruefe(not f, f); c.close()
def datei(b, u):
    """Spielstand als Datei sichern, löschen, wieder laden; falsche Datei wird abgelehnt."""
    c = b.new_context(accept_downloads=True); f = []; s = seite(c, f, u, (WURZEL / 'tests/alt-0.13.json').read_text('utf8'))
    with s.expect_download() as d: s.evaluate('App.export()')
    p = d.value.path(); pruefe(d.value.suggested_filename.startswith('kruemelvolk-spielstand-'), 'Dateiname'); s.evaluate('App.loesche()'); s.get_by_role('button', name='Alles löschen').click(); s.wait_for_timeout(700); pruefe(not s.evaluate('!!stand.stadt'), 'nicht gelöscht')
    with s.expect_file_chooser() as fc: s.evaluate('App.import()')
    fc.value.set_files(files=[{'name': 'x.json', 'mimeType': 'application/json', 'buffer': b'{"a":1}'}]); s.get_by_text('Das hat nicht geklappt').wait_for()
    with s.expect_file_chooser() as fc: s.evaluate('App.import()')
    fc.value.set_files(files=[{'name': 'y.json', 'mimeType': 'application/json', 'buffer': Path(p).read_bytes()}]); s.get_by_role('button', name='Laden', exact=True).click(); s.wait_for_timeout(800); pruefe(s.evaluate('stand.stadt.volk') == 40, 'nicht geladen'); pruefe(not f, f); c.close()
def grafik(b, u):
    """Grafikkontext geht verloren und kommt wieder; alle Stufen und Schalter funktionieren."""
    c = b.new_context(viewport={'width': 1366, 'height': 768}); f = []; s = seite(c, f, u); pruefe(s.evaluate('!!M2.d3'), '3D fehlt'); s.evaluate('stand.lehre=1;starte(9)'); s.wait_for_timeout(1500); s.evaluate("window.LC=Welt3D.r().getContext().getExtension('WEBGL_lose_context');LC.loseContext()"); s.wait_for_timeout(500); pruefe(s.evaluate('pause') is True, 'keine Pause'); s.evaluate('LC.restoreContext()'); s.wait_for_timeout(1500); s.evaluate('setzePause(false);M2.male()'); s.wait_for_timeout(800); pruefe(s.evaluate('M2.d3.info().dreiecke') > 1000, 'Bild bleibt leer')
    for q in ('ultra', 'spar', 'mittel', 'schoen'): s.evaluate(f"stand.grafik={{q:'{q}'}};M2.d3.setzeStufe(grafikStufe());M2.d3.neuesLand();M2.male()")
    s.evaluate("for(const k of ['schatten','wolken','wasser','leben','gras','farben'])stand.grafik[k]=false;M2.d3.effekte();M2.d3.neuesLand();M2.male();grafikFenster()"); s.get_by_role('button', name='Fertig').click(); f = [x for x in f if 'CONTEXT_LOST' not in x and 'Context Lost' not in x]; pruefe(not f, f); c.close()
def musik(b, u):
    """Musik: bei Gefahr deutlich schneller und dichter, nie übersteuert."""
    c = b.new_context(); f = []; s = seite(c, f, u); r = s.evaluate("""async()=>{const lauf=async gef=>{const c=new OfflineAudioContext(1,22050*24,22050);Ton.ctx=c;Ton.an=true;Ton.aus=c.createGain();Ton.aus.gain.value=.5;Ton.aus.connect(c.destination);Ton.gefahr=gef;Ton.spannung=false;Ton.energie=0;Ton.ruheBis=0;Ton.wild=false;Ton.schlag=Ton.takt=0;let t=.05,n=0;const o=c.createOscillator.bind(c);c.createOscillator=()=>{n++;return o()};while(t<23)t+=Ton.schritt(t);const d=(await c.startRendering()).getChannelData(0);let m=0,q=0;for(const v of d){m=Math.max(m,Math.abs(v));q+=v*v}return {spitze:m,laut:Math.sqrt(q/d.length),bpm:Ton.bpm,n}};const a=await lauf(false),b=await lauf(true);Ton.ctx=null;return [a,b]}"""); print('         ', [{k: round(v, 3) for k, v in q.items()} for q in r]); a, g = r; pruefe(g['bpm'] > a['bpm'] * 1.5 and g['n'] > a['n'] * 1.3 and .01 < a['laut'] < g['laut'] < .3 and g['spitze'] < .98, r); pruefe(not f, f); c.close()
def bedienung(b, u):
    """Uhr, Umschalt beim Bauen, Ernten braucht Zeit, Duft wächst mit dem Verkehr und verfliegt, Mengen sichtbar."""
    c = b.new_context(viewport={'width': 1600, 'height': 900}); f = []; s = seite(c, f, u); s.evaluate("stand.lehre=1;const o=Stadt.opt();o.karte=5;o.land='weg';for(const k in o.an)o.an[k]=false;o.sammeln=o.eier=false;starte(9);pause=true;M2.zucker=250;M2.eiweiss=200;M2.stufe=2"); s.wait_for_timeout(400)
    pruefe(re.fullmatch(r'\d\d:\d\d', s.locator('#uhr b').inner_text()), 'Uhr'); pruefe(s.locator('.zusatz:visible').count() == 6, 'Zusatzwerte fehlen auf großem Schirm')
    s.evaluate("cam.z=.8;cam.x=M2.nest.x;cam.y=M2.nest.y;M2.grenzen();M2.leiste()"); s.locator('[data-b=bauen]').click(); s.locator('[data-b=bau_vorrat]').click(); s.wait_for_timeout(100); p = s.evaluate("""(()=>{const o=[];for(let w=0;w<6.2&&o.length<3;w+=.25){const p=M2.schiebeRaus([M2.nest.x+Math.cos(w)*250,M2.nest.y+Math.sin(w)*250],46);if(M2.ortGrund('vorrat',p)||o.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<130))continue;const q=schirm(p[0],p[1]);if(document.elementFromPoint(q[0],q[1])===cv)o.push([...p,q[0],q[1]])}return o})()"""); s.keyboard.down('Shift')
    for q in p[:2]: s.mouse.click(q[2], q[3]); s.wait_for_timeout(60)
    pruefe(s.evaluate("M2.modus") == 'bauen', 'Umschalt: Auswahl weg'); s.keyboard.up('Shift'); s.mouse.click(p[2][2], p[2][3]); s.wait_for_timeout(60); pruefe(s.evaluate("[M2.posten.filter(q=>q.art==='vorrat').length,M2.modus]") == [3, None], f"Vorratskammern: {s.evaluate('M2.posten.length')}")
    r = s.evaluate("""(()=>{starte(9);pause=true;const G=M2,o=G.orte.find(o=>o.d.need===1&&o.laeuse===undefined);while(G.ameisen.length<21)G.neueAmeise();G.zucker=200;const l=G.ameisen.filter(a=>a.st==='nest');o.n=500;G.ordne(l.slice(0,1),{ort:o});const t=G.spuren[0];let warte=0,erst=0;for(let i=0;i<60*60;i++){G.schritt(1/60);G.zucker=200;const a=l[0];if(a.st==='melk')warte++;if(a.last&&!erst)erst=warte/60}const wenig=G.duftBei(t,t.L*.5);G.ordne(l.slice(1,20),{ort:o});for(let i=0;i<60*50;i++){G.schritt(1/60);G.zucker=200}const T=G.spuren.filter(q=>!q.tot&&q.ort===o),viel=Math.max(...T.map(q=>G.duftBei(q,q.L*.5)));for(const q of G.spuren.slice())if(!q.tot)G.rufe(q);const z=T[0];for(let i=0;i<60*4;i++)G.schritt(1/60);const nach=G.duftBei(z,z.L*.5);let k=0;while(G.spuren.length&&k++<60*60)G.schritt(1/60);return {erst,wenig,viel,rest:G.spuren.length,haufen:new Set([0,1,2,3,4,5].map(i=>haufen(G.orte[0],i).slice(0,2).map(Math.round).join())).size}})()"""); print('         ', r)
    pruefe(1 <= r['erst'] <= 3 and 0 < r['wenig'] < .6 and r['viel'] > r['wenig'] + .25 and r['rest'] == 0 and r['haufen'] == 6, r); pruefe(not f, f); c.close()
def lang(b, u):
    """Alle Spielarten im Zeitraffer (je 12 Minuten): keine Fehler, keine ungültigen Werte, flott genug."""
    c = b.new_context(); f = []; s = seite(c, f, u)
    for name, vor in (('Stadt groß', "Object.assign(Stadt.opt(),{groesse:'gross',land:'misch',karte:3,oft:'oft'});for(const k in Stadt.opt().an)Stadt.opt().an[k]=true;delete stand.stadt;starte(9)"), ('Stadt klein', "Object.assign(Stadt.opt(),{groesse:'klein',land:'herbst',karte:8});delete stand.stadt;starte(9)"), ('3 Gegner', "stand.stufe='meister';Object.assign(Frei.opt(),{gegner:3,groesse:'gross',land:'wiese',karte:12});delete stand.freiStand;starte(8)"), *[(f'Mission {i + 1}', f"stand.stufe='normal';starte({i})") for i in (1, 3, 5, 6, 7)]):
        r = s.evaluate("([v])=>{stand.lehre=1;(0,eval)(v);const G=M2,t=performance.now();let n=0,mx=0;for(;n<60*720&&!G.fertig;n++){const a=performance.now();G.schritt(1/60);mx=Math.max(mx,performance.now()-a);if(n%3600===0){G.male();G.anzeige();if(!(" + HEIL + ")(G)&&G.ameisen.length)return 'ungültig bei '+n}if(fensterOffen)schliesse()}return [n,(performance.now()-t)/n,mx]}", [vor]); pruefe(isinstance(r, list), f'{name}: {r}'); print(f'          {name}: {r[0] / 3600:.0f} min, {r[1]:.3f} ms je Schritt, längster {r[2]:.0f} ms'); pruefe(r[1] < 4 and r[2] < 400, f'{name} zu langsam: {r}')
    pruefe(not f, f); c.close()
def affe(b, u):
    """Wildes Tippen, Ziehen und Tastendrücken in allen Spielarten."""
    for touch, w, h, saat in ((True, 390, 780, 1), (False, 1280, 720, 2)):
        z = random.Random(saat); c = b.new_context(viewport={'width': w, 'height': h}, has_touch=touch, is_mobile=touch); f = []; s = seite(c, f, u); s.on('dialog', lambda d: d.dismiss()); s.evaluate("stand.lehre=1;App.export=App.import=App.vollbild=App.loesche=()=>{};navigator.vibrate=()=>{};Selbsttest.start=()=>{}")
        for i in (9, 8, 1, 2, 3, 4, 0, 5, 6, 7):
            s.evaluate(f'schliesse();starte({i});M2.zucker=300;M2.eiweiss=200;tempo=2')
            for _ in range(45):
                x, y = z.random() * w, z.random() * h; q = z.random()
                try:
                    if q < .45: (s.touchscreen.tap if touch else s.mouse.click)(x, y)
                    elif q < .6: k = s.locator('button:visible'); n = k.count(); n and k.nth(z.randrange(n)).click(timeout=400, force=True)
                    elif q < .75: s.mouse.move(x, y); s.mouse.down(button=z.choice(['left', 'right', 'middle'])); s.mouse.move(z.random() * w, z.random() * h, steps=3); s.mouse.up(button='left'); s.mouse.up(button='right'); s.mouse.up(button='middle')
                    elif q < .85: s.mouse.wheel(0, z.choice([-400, 400, -30, 30]))
                    else: s.keyboard.press(z.choice(['b', 'h', 'k', 'Escape', ' ', '1', '2', '+', '-', '0', '.', 'Tab', 'q', 'w', 'Control+1', 'Control+a', 'Enter']))
                except Exception as e:
                    if 'Timeout' not in str(e) and 'not visible' not in str(e) and 'detached' not in str(e): raise
            s.evaluate('if(szene!==Menue){if(pause)setzePause(false);if(fensterOffen)schliesse()}'); s.wait_for_timeout(120); pruefe(not f, f'Spielart {i}, {"Finger" if touch else "Maus"}: {f}'); pruefe(s.evaluate('szene!==M2||(' + HEIL + ')(M2)||!M2.ameisen.length'), f'Spielart {i}: ungültige Werte'); pruefe('kruemelvolk' in s.url, 'Seite verlassen')
        c.close()
ALLE = [dateien, netz, offline, alt, kaputt, ohnespeicher, datei, grafik, musik, bedienung, lang, affe]
if __name__ == '__main__':
    nur = sys.argv[1:]; srv = server(); u = f'http://127.0.0.1:{srv.server_port}/kruemelvolk/'; schlecht = 0
    with sync_playwright() as p:
        for t in ALLE:
            if nur and t.__name__ not in nur: continue
            t0 = time.time(); b = p.chromium.launch(args=GL if t.__name__ in ('grafik',) else ['--disable-3d-apis'])
            try: t(b, u); print(f'  OK      {t.__name__}: {t.__doc__.splitlines()[0]} ({time.time() - t0:.0f} s)', flush=True)
            except Exception as e: schlecht += 1; print(f'  FEHLER  {t.__name__}: {str(e)[:900]}', flush=True)
            b.close()
    print('Alles bestanden.' if not schlecht else f'{schlecht} Fehler'); sys.exit(1 if schlecht else 0)
