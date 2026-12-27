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
http.server.ThreadingHTTPServer.request_queue_size = 128
def server():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Still, directory=str(WURZEL))); threading.Thread(target=s.serve_forever, daemon=True).start(); return s
def pruefe(ok, was):
    if not ok: raise AssertionError(was)
def seite(c, fehler, url, vorher=None):
    s = c.new_page(); s.set_default_timeout(120000); s.on('pageerror', lambda e: fehler.append((str(e) + ' ' + str(getattr(e, 'stack', '') or ''))[:500])); s.on('console', lambda m: fehler.append(m.text[:300]) if m.type == 'error' else None)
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
    c = b.new_context(viewport={'width': 1366, 'height': 768}); f = []; c.add_init_script("window.LW=[];{const o=document.createElement.bind(document);document.createElement=(t,...a)=>{const e=o(t,...a);if(t==='canvas')LW.push(e);return e}}"); s = seite(c, f, u); pruefe(s.evaluate('!!M2.d3'), '3D fehlt'); s.evaluate('stand.lehre=1;starte(9)'); s.wait_for_timeout(1500); s.evaluate("stand.grafik={q:'schoen'};M2.d3.setzeStufe(0);cam.z=1;Innen.auf()"); s.wait_for_timeout(500); s.evaluate("window.LC=Welt3D.r().getContext().getExtension('WEBGL_lose_context');LC.loseContext()"); s.wait_for_timeout(500); pruefe(s.evaluate('pause') is True, 'keine Pause'); s.evaluate("for(const c of LW){const g=c.getContext('2d');if(g){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height)}}LC.restoreContext()"); s.wait_for_timeout(2500); pruefe(s.evaluate('pause') is False, 'geht nicht von allein weiter'); hell = "c=>{const g=document.createElement('canvas').getContext('2d');g.canvas.width=60;g.canvas.height=40;g.drawImage(c,0,0,60,40);const d=g.getImageData(0,0,60,40).data;let h=0;for(let i=0;i<d.length;i+=4)h+=d[i+3]>200&&d[i]+d[i+1]+d[i+2]>90;return h/2400}"; pruefe(s.evaluate(f"({hell})(document.querySelector('#innen canvas'))") > .9, 'Nest von innen bleibt leer'); s.evaluate('Innen.zu();M2.male()'); pruefe(s.evaluate(f"(()=>{{M2.male();return ({hell})(document.querySelector('#bild3d'))}})()") > .85, 'Boden bleibt schwarz'); s.wait_for_timeout(800); pruefe(s.evaluate('M2.d3.info().dreiecke') > 1000, 'Bild bleibt leer')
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
def heer(b, u):
    """Zeitalter, mehr als 360 Ameisen, stärkere Einheiten, Auflösen, Heilen, Kampfmodus, Scrollen am Rand."""
    c = b.new_context(viewport={'width': 1366, 'height': 768}); f = []; s = seite(c, f, u); s.evaluate("stand.lehre=1;const o=Stadt.opt();o.karte=5;o.land='weg';for(const k in o.an)o.an[k]=false;starte(9)")
    r = s.evaluate("""(()=>{const G=M2;const z=[];for(let i=0;i<4;i++){G.zucker=600;G.eiweiss=600;G.ausbau();for(let k=0;k<700;k++)G.schritt(1/60);z.push(G.stufe)}for(let i=0;i<16;i++)G.posten.push({art:'zweig',x:300+i*250,y:300,bau:1,fertig:true});const raum=G.raum();while(G.ameisen.length<500)G.neueAmeise();const vor=G.werte('kampf').kraft;for(const k of ['heer','schule'])for(let i=0;i<3;i++){G.zucker=600;G.eiweiss=600;G.verbessere(k)}for(let k=0;k<60*300;k++){G.zucker=600;G.schritt(1/60)}const t=performance.now();for(let k=0;k<300;k++)G.schritt(1/60);return {z,raum,n:G.ameisen.length,heer:G.kammer.heer,schule:G.kammer.schule,name:G.werte('kampf').t,mal:G.werte('kampf').kraft/vor,ms:(performance.now()-t)/300}})()"""); print('         ', r); pruefe(r['z'] == [2, 3, 4, 5] and r['raum'] == 620 and r['n'] >= 500 and r['heer'] == r['schule'] == 3 and r['name'] == 'Supersoldatin' and r['mal'] == 2.5 and r['ms'] < 6, r)
    s.evaluate("Stadt.sichere()"); s.reload(); s.wait_for_timeout(400); r = s.evaluate("(()=>{starte(9);return [M2.stufe,M2.kammer.heer,M2.ameisen.length>=500]})()"); pruefe(r == [5, 3, True], f'nach dem Laden: {r}')
    s.evaluate("delete stand.stadt;starte(9);M2.zucker=200;M2.neueAmeise();M2.neueAmeise();M2.jagdT=1e9;M2.stufe=2;M2.posten.push({art:'soldat',x:M2.nest.x+250,y:M2.nest.y,bau:1,fertig:true});for(let i=0;i<6;i++)M2.neueAmeise('kampf');for(let i=0;i<4;i++)M2.neueAmeise('saeure');pause=true;M2.leiste()")
    s.evaluate("M2.waehle(M2.ameisen.filter(a=>a.k==='arb'))"); n = s.evaluate('M2.ameisen.length'); s.locator('[data-b=weg]').click(); pruefe(s.evaluate('M2.ameisen.length') == n, 'ohne Nachfrage aufgelöst'); s.wait_for_timeout(100); s.locator('[data-b=weg]').click(); pruefe(s.evaluate("M2.ameisen.filter(a=>a.k==='arb').length") == 3, 'drei Arbeiterinnen bleiben')
    r = s.evaluate("(()=>{const G=M2,a=G.ameisen[0],o=G.orte.find(o=>o.d.need===1);G.ordne([a],{ort:o});for(let i=0;i<240;i++)G.schritt(1/60);a.l=15;const t=a.tr;let heil=0,k=0;while(k++<60*60&&!(heil&&a.st==='hin')){G.zucker=200;G.schritt(1/60);if(a.st==='heil')heil++}return [heil>60,a.l>90,a.tr===t]})()"); pruefe(r == [True, True, True], f'Heilen: {r}')
    s.evaluate("M2.abwaehlen();cam.z=.9;cam.x=M2.nest.x;cam.y=M2.nest.y;M2.grenzen();M2.gegner.push(M2.neuerGegner('kaefer',M2.nest.x+260,M2.nest.y+140));M2.leiste()"); s.locator('[data-b=kampfmodus]').click(); pruefe(s.evaluate('M2.sel.size') == 10, 'Heer nicht ausgewählt'); q = s.evaluate('schirm(M2.gegner[0].x,M2.gegner[0].y)'); s.mouse.click(q[0] + 12, q[1]); pruefe(s.evaluate("M2.heer().every(a=>M2.spurVon(a)&&M2.spurVon(a).foe===M2.gegner[0])&&!!M2.kampfModus"), 'Angriff per Tipp'); s.evaluate("for(let i=0;i<60*25;i++){M2.zucker=200;M2.schritt(1/60)}"); pruefe(s.evaluate("!M2.gegner.length&&M2.heer().length===10"), 'Käfer nicht besiegt'); q = s.evaluate('schirm(M2.nest.x-260,M2.nest.y-60)'); s.mouse.click(q[0], q[1]); s.evaluate("M2.neueAmeise('kampf');for(let i=0;i<60*8;i++)M2.schritt(1/60);M2.leiste()"); pruefe(s.evaluate("M2.sel.size===11&&M2.heer().filter(a=>Math.hypot(a.x-M2.nest.x+260,a.y-M2.nest.y+60)<120).length>=9"), 'Heer steht nicht am Ziel'); s.keyboard.press('f'); pruefe(s.evaluate('M2.kampfModus===null&&M2.sel.size===0'), 'F beendet nicht')
    s.evaluate("setzePause(false);cam.z=1;cam.x=M2.nest.x;cam.y=M2.nest.y;M2.grenzen()"); x = s.evaluate('cam.x'); s.mouse.move(600, 380); s.mouse.move(1290, 380, steps=4); s.wait_for_timeout(500); y = s.evaluate('cam.x'); pruefe(y > x + 60, f'Rand scrollt nicht: {x} {y}'); pruefe(s.evaluate('!!Steuer.rand'), 'kein Pfeil'); s.mouse.move(700, 380); s.wait_for_timeout(500); y = s.evaluate('cam.x'); s.wait_for_timeout(400); pruefe(abs(s.evaluate('cam.x') - y) < 3, 'Rand hört nicht auf'); pruefe(not f, f); c.close()
def jagd(b, u):
    """Beute wird gleich heimgetragen, Tiere krabbeln herum und lassen sich jagen, Kämpferinnen und Arbeiterinnen."""
    c = b.new_context(); f = []; s = seite(c, f, u); r = s.evaluate("""(()=>{stand.lehre=1;const o=Stadt.opt();o.karte=5;o.land='weg';for(const k in o.an)o.an[k]=false;o.sammeln=o.eier=false;const erg={};
      for(const [art,brauch] of [['spinne',10],['kaefer',10],['larve',4],['assel',5],['blattkaefer',8]]){delete stand.stadt;starte(9);pause=true;const G=M2;G.jagdT=1e9;while(G.ameisen.length<16)G.neueAmeise();G.zucker=400;const p=G.f.nahe.call(G,300),g=G.neuerGegner(art,p[0],p[1]);if(JAGD[art]){g.hp=g.max=JAGD[art].hp;g.st='frei'}g.traege=true;G.gegner.push(g);const n0=G.orte.length,e0=G.eiweiss;G.ordne(G.ameisen.filter(a=>a.k==='arb').slice(0,brauch),{foe:g});let tot=0,heim=0;for(let i=0;i<60*150&&!heim;i++){G.zucker=400;for(const a of G.ameisen)a.l=Math.max(a.l,60);G.schritt(1/60);if(!tot&&!G.gegner.includes(g))tot=i/60;if(tot&&G.eiweiss>e0+5)heim=i/60}erg[art]=[Math.round(tot),Math.round(heim)]}
      delete stand.stadt;starte(9);const G=M2;for(let i=0;i<60*100;i++){G.zucker=100;G.schritt(1/60)}erg.tiere=G.gegner.filter(f=>JAGD[f.art]).length;Stadt.opt().sammeln=true;while(G.ameisen.length<40)G.neueAmeise();let j=0;for(let i=0;i<60*120;i++){G.zucker=100;G.eiweiss=Math.min(G.eiweiss,20);G.schritt(1/60);if(G.spuren.some(t=>!t.tot&&t.foe&&JAGD[t.foe.art]))j=1}erg.allein=j;Object.assign(Frei.opt(),{gegner:1,groesse:'mittel',karte:3});delete stand.freiStand;starte(8);erg.abstand=Math.round(Math.hypot(M2.ki[0].x-M2.nest.x,M2.ki[0].y-M2.nest.y));M2.gegner.push(M2.neuerGegner('larve',500,500));M2.male();return erg})()"""); print('         ', r)
    pruefe(all(r[k][0] > 0 and r[k][1] > r[k][0] for k in ('spinne', 'kaefer', 'larve', 'assel', 'blattkaefer')) and r['tiere'] >= 2 and r['allein'] and r['abstand'] > 2000, r); pruefe(not f, f); c.close()
def trupps(b, u):
    """Trupps bilden und holen, Strg-Klick, Patrouille greift alles an, Heilen am Zweignest."""
    c = b.new_context(viewport={'width': 1366, 'height': 768}); f = []; s = seite(c, f, u); s.evaluate("stand.lehre=1;const o=Stadt.opt();o.karte=5;o.land='weg';for(const k in o.an)o.an[k]=false;o.sammeln=o.eier=false;starte(9);pause=true;M2.jagdT=1e9;M2.zucker=200;for(let i=0;i<9;i++)M2.neueAmeise(i%3?'kampf':'saeure');M2.leiste()")
    s.evaluate("M2.waehle(M2.heer().slice(0,5))"); s.keyboard.press('Shift+Digit1'); s.evaluate("M2.waehle(M2.heer().slice(5))"); s.locator('[data-b=trupp]').click(); pruefe(s.evaluate('[1,2].map(n=>M2.trupp(n).length)') == [5, 4], 'Trupps'); s.keyboard.press('1'); pruefe(s.evaluate("[M2.kampfModus,M2.sel.size]") == ['trupp', 5], 'Trupp 1 holen'); s.locator('#gruppen [data-trupp="2"]').click(); pruefe(s.evaluate("M2.sel.size") == 4, 'Trupp 2 per Schild'); s.evaluate("M2.anzeige()"); pruefe(s.evaluate("M2.sel.size") == 4, 'Auswahl bleibt nicht')
    s.keyboard.press('1'); s.locator('[data-b=k_patr]').click(); s.evaluate("cam.z=.8;cam.x=M2.nest.x;cam.y=M2.nest.y;M2.grenzen()"); p = s.evaluate("(()=>{const o=[];for(let w=0;w<6.2&&o.length<3;w+=.4){const p=M2.schiebeRaus([M2.nest.x+Math.cos(w)*330,M2.nest.y+Math.sin(w)*220],30),q=schirm(p[0],p[1]);if(document.elementFromPoint(q[0],q[1])===cv&&!o.some(k=>Math.hypot(k[0]-p[0],k[1]-p[1])<260))o.push([...p,q[0],q[1]])}return o})()")
    for q in p: s.mouse.click(q[2], q[3])
    s.locator('[data-b=fertig]').click(); r = s.evaluate("""(p)=>{const G=M2,L=G.trupp(1),orte=p.map(()=>0);let runden=0;const f=G.neuerGegner('larve',p[1][0]+60,p[1][1]);f.hp=f.max=15;f.st='frei';f.zt=1e9;f.ruht=true;G.gegner.push(f);for(let i=0;i<60*110;i++){G.zucker=200;for(const a of L)a.l=100;G.schritt(1/60);if(i%30===0)p.forEach((q,k)=>{if(L.filter(a=>Math.hypot(a.x-q[0],a.y-q[1])<130).length>=3)orte[k]++})}return {n:G.patrouillen.length,punkte:G.patrouillen[0]&&G.patrouillen[0].punkte.length,orte,larve:G.gegner.includes(f)}}""", p); print('         ', r); pruefe(r['n'] == 1 and r['punkte'] == len(p) and min(r['orte']) >= 2 and not r['larve'], r)
    s.keyboard.press('1'); s.evaluate("M2.heimRufen([...M2.sel])"); pruefe(s.evaluate('M2.patrouillen.length') == 0, 'Rückzug beendet die Patrouille nicht')
    r = s.evaluate("(()=>{const G=M2;G.abwaehlen();const x=G.nest.x+600,y=G.nest.y;const q=G.schiebeRaus([x,y],46);G.posten.push({art:'zweig',x:q[0],y:q[1],bau:1,fertig:true});const l=G.trupp(2);for(const a of l){a.x=q[0]+350;a.y=q[1];a.l=20;a.st='wache';a.tr=null}G.kampfAn('alle');for(const a of l){a.st='nest';a.b=G.nest;a.zx=a.x;a.zy=a.y}G.geheHeim(l[0]);const b=l[0].b===G.posten[G.posten.length-1];for(let i=0;i<60*16;i++){G.zucker=200;G.schritt(1/60)}return [b,l[0].l]})()"); pruefe(r[0] and r[1] > 95, f'Heilen am Zweignest: {r}'); pruefe(not f, f); c.close()
def rundgang(b, u):
    """Die Einführung in der Ameisenstadt lässt sich mit echten Klicks von Anfang bis Ende spielen."""
    c = b.new_context(viewport={'width': 1366, 'height': 768}); f = []; s = seite(c, f, u); s.evaluate("stand.lehre=1;stand.rundgang=0;const o=Stadt.opt();o.karte=5;o.land='weg'"); s.get_by_role('button', name='Ameisenstadt').click(); s.get_by_role('button', name='Los gehts').click(); s.wait_for_timeout(300); n = s.evaluate('Rundgang.plan.length')
    def schritt(i, zeit=9000): s.wait_for_function(f'Rundgang.i!=={i}', timeout=zeit); s.wait_for_timeout(250)
    def klick(q): s.locator(q).click()
    def auf(x): q = s.evaluate(x); s.mouse.click(q[0], q[1])
    s.mouse.move(700, 400); s.mouse.move(1340, 400, steps=3); schritt(0); s.mouse.move(700, 420); s.wait_for_timeout(400); q = s.evaluate('schirm(M2.nest.x,M2.nest.y)'); s.mouse.move(q[0] - 110, q[1] - 90); s.mouse.down(); s.mouse.move(q[0] + 110, q[1] + 90, steps=6); s.mouse.up(); schritt(1)
    s.wait_for_timeout(300); auf('schirm(Rundgang.tier.x,Rundgang.tier.y)'); schritt(2, 40000); s.locator('#lehrer .haupt').click(); s.wait_for_timeout(300); q = s.evaluate('schirm(M2.nest.x,M2.nest.y)'); s.mouse.dblclick(q[0], q[1]); s.wait_for_timeout(500); klick('#innen .detail .haupt'); klick('#innen .zu'); schritt(4); schritt(5, 15000)
    klick('[data-b=bauen]'); klick('[data-b=bau_soldat]'); s.wait_for_timeout(200); auf("(()=>{for(let w=0;w<6.2;w+=.3){const p=M2.schiebeRaus([M2.nest.x+Math.cos(w)*200,M2.nest.y+Math.sin(w)*190],46),q=schirm(...p);if(!M2.ortGrund('soldat',p)&&document.elementFromPoint(q[0],q[1])===cv)return q}})()"); schritt(6); klick('[data-b=kampfmodus]'); schritt(7); klick('[data-b=k_angriff]'); schritt(8, 40000); s.wait_for_timeout(1500); klick('[data-b=k_heil]'); schritt(9, 30000)
    klick('[data-b=k_aus]'); s.evaluate('Rundgang.schau(M2.nest.x,M2.nest.y)'); s.wait_for_timeout(200); q = s.evaluate('schirm(M2.nest.x,M2.nest.y)'); s.mouse.move(q[0] - 150, q[1] - 110); s.mouse.down(); s.mouse.move(q[0] + 150, q[1] + 110, steps=6); s.mouse.up(); s.wait_for_timeout(200); klick('[data-b=trupp]'); schritt(10); s.get_by_role('button', name='Los gehts').click(); pruefe(s.evaluate('Rundgang.i===-1&&stand.rundgang===1&&!$("#lehrer").offsetParent'), 'endet nicht'); pruefe(not f, f); c.close()
def natur(b, u):
    """Türme ausbauen und speichern, Zeitalter stärkt das Volk, Räuber jagen andere Tiere, alle neuen Tiere sind besiegbar, Landschaft gemischt."""
    c = b.new_context(viewport={'width': 1366, 'height': 768}); f = []; s = seite(c, f, u); s.evaluate("stand.lehre=1;stand.rundgang=1;const o=Stadt.opt();o.karte=9;o.land='misch';for(const k in o.an)o.an[k]=false;o.sammeln=o.eier=false;starte(9);pause=true;M2.jagdT=1e9;M2.stufe=4;M2.zucker=500;M2.eiweiss=300;for(const x of [-200,200])M2.posten.push({art:'turm',x:M2.nest.x+x,y:M2.nest.y+150,bau:1,fertig:true});cam.z=.9;cam.x=M2.nest.x;cam.y=M2.nest.y;M2.grenzen()"); w0 = s.evaluate('M2.turmWeite(M2.posten[0])')
    s.evaluate("M2.waehleBau(M2.posten[0])"); s.locator('[data-b=turmhoch]').click(); s.locator('[data-b=turmhoch]').click(); s.locator('[data-b=turmalle]').click(); pruefe(s.evaluate('M2.posten.map(p=>p.lv)') == [3, 2] and s.evaluate('M2.turmWeite(M2.posten[0])') > w0 * 1.2 and s.evaluate('M2.zucker') == 330, f"Turm: {s.evaluate('JSON.stringify([M2.posten,M2.zucker])')}"); s.evaluate('Stadt.sichere()'); s.reload(); s.wait_for_timeout(400); pruefe(s.evaluate('(()=>{starte(9);return M2.posten.map(p=>p.lv)})()') == [3, 2], 'Turmstufe nicht gespeichert')
    r = s.evaluate("""(()=>{const G=M2,erg={arten:new Set(G.hind.map(h=>h.art)).size};G.stufe=1;const k1=G.werte('arb').kraft;G.stufe=5;erg.volk=G.werte('arb').kraft/k1;G.jagdT=1e9;G.posten=[];G.gegner=[];const p=G.f.nahe.call(G,700);for(const art of ['spinne','wolfsspinne','hundertfuesser']){const a=G.neuerGegner(art,p[0],p[1]),b=G.neuerGegner('larve',p[0]+130,p[1]);if(JAGD[art]){a.hp=a.max=JAGD[art].hp;a.st='frei'}b.hp=b.max=15;b.st='frei';b.ruht=true;b.zt=1e9;G.gegner=[a,b];const n=G.orte.length;let t=0;while(G.gegner.includes(b)&&t++<60*25){G.zucker=200;G.schritt(1/60)}erg['frisst_'+art]=!G.gegner.includes(b)&&G.gegner.includes(a)&&G.orte.length===n}
      G.gegner=[];while(G.ameisen.length<14)G.neueAmeise();for(let i=0;i<24;i++)G.neueAmeise(i%3?'kampf':'saeure');erg.tot=[];for(const art in JAGD){const q=G.f.nahe.call(G,330)||[G.nest.x+330,G.nest.y],a=G.neuerGegner(art,q[0],q[1]);a.hp=a.max=JAGD[art].hp;a.st='frei';G.gegner.push(a);G.ordne(G.heer(),{foe:a});let t=0;while(G.gegner.includes(a)&&t++<60*90){G.zucker=200;for(const x of G.ameisen)x.l=Math.max(60,x.l);G.schritt(1/60)}if(G.gegner.includes(a))erg.tot.push(art);G.gegner=[]}
      delete stand.stadt;starte(9);Stadt.opt().an.spinne=true;const arten=new Set();for(let i=0;i<60*60*8;i++){while(G.ameisen.length<60)G.neueAmeise();G.zucker=200;G.schritt(1/60);if(i%300===0){for(const f of G.gegner)if(JAGD[f.art])arten.add(f.art);if(i%2400===0)G.gegner=G.gegner.filter(f=>!JAGD[f.art])}}erg.kommen=arten.size;return erg})()"""); print('         ', r); pruefe(r['arten'] >= 9 and 1.25 < r['volk'] < 1.4 and all(r['frisst_' + k] for k in ('spinne', 'wolfsspinne', 'hundertfuesser')) and r['tot'] == [] and r['kommen'] >= 7, r); pruefe(not f, f); c.close()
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
ALLE = [dateien, netz, offline, alt, kaputt, ohnespeicher, datei, grafik, musik, bedienung, heer, jagd, trupps, rundgang, natur, lang, affe]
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
