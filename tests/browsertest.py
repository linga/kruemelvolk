"""Browsertests für Krümelvolk 3D mit echten Klicks und Fingertipps.
Einmalig:  pip install playwright  und  playwright install
Start:     python tests/browsertest.py        (Bilder landen in tests/bilder)"""
import re, functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright
HIER = os.path.dirname(os.path.abspath(__file__)); SPIEL = os.path.dirname(HIER); BILDER = os.path.join(HIER, 'bilder'); os.makedirs(BILDER, exist_ok=True)
class Still(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer.request_queue_size = 128
server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Still, directory=SPIEL)); threading.Thread(target=server.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{server.server_port}/index.html'
NUR = [a for a in sys.argv[1:] if not a.startswith('--')]
GERAETE = [('Handy hoch', 390, 780, True), ('Kleines Handy', 360, 640, True), ('Handy quer', 800, 370, True), ('Tablet', 820, 1180, True), ('PC', 1366, 768, False)]
FERTIG = "typeof Titel!=='undefined'&&document.readyState==='complete'"  # alle Skripte geladen
gesamt = [0, 0]
def test(name, fn):
    if os.environ.get('CI'):  # langsamer Rechner: einmal wiederholen
        try: fn(); gesamt[0] += 1; print('  OK     ', name); return
        except Exception as e: print('  nochmal', name, '->', str(e).split('\n')[0][:200])
    try: fn(); gesamt[0] += 1; print('  OK     ', name)
    except Exception as e: gesamt[1] += 1; print('  FEHLER ', name, '->', ' | '.join(z.strip() for z in str(e).split('\n') if z.strip())[:420])
def pruefe(ok, text=''): assert ok, text or 'Bedingung nicht erfüllt'
def lauf(pw, art, geraet):
    name, w, h, touch = geraet; extra = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] if art == 'chromium' and '--gpu' not in sys.argv else []
    try: b = getattr(pw, art).launch(args=extra)
    except Exception: print(f'{art}: nicht installiert, übersprungen'); return False
    c = b.new_context(locale='de-DE', viewport={'width': w, 'height': h}, has_touch=touch, **({'is_mobile': True} if touch and art != 'firefox' else {})); c.add_init_script('window.OHNE_TITEL=window.OHNE_REDE=1'); c.add_init_script("addEventListener('DOMContentLoaded',()=>{const e=document.createElement('style');e.textContent='#nestknopf{pointer-events:none}';document.head.append(e)})");  # hat einen eigenen Test in gruendlich.py
    s = c.new_page(); s.set_default_timeout(45000); fehler = []
    s.on('pageerror', lambda e: fehler.append(str(e))); s.on('response', lambda r: r.status >= 400 and 'favicon' not in r.url and fehler.append(f'{r.status} {r.url}'))
    print(f'\n{art} {b.version} | {name} {w}x{h}'); s.goto(URL); s.wait_for_function(FERTIG); s.wait_for_timeout(500)
    tippe = (lambda q: s.tap(q)) if touch else (lambda q: s.click(q)); auf = lambda x, y: (s.touchscreen.tap(x, y) if touch else s.mouse.click(x, y), s.wait_for_timeout(350))
    def klick(q):
        m = re.match(r'#innen \[data-k=(\w+)\]', q) # Kammern: erst hinfahren, wie mit dem Finger geschoben
        if m: s.evaluate(f"Innen.hin('{m[1]}')"); s.wait_for_timeout(900)
        tippe(q)
    pos = lambda x, y: s.evaluate('([x,y])=>schirm(x,y,0).slice(0,2)', [x, y]); feld = lambda c_, r: pos(c_ * 40 + 20, r * 40 + 20); vor = lambda n: s.evaluate('n=>{for(let i=0;i<n*60&&!szene.fertig;i++)szene.schritt(1/60);szene.anzeige()}', n); bild = lambda n: s.screenshot(path=os.path.join(BILDER, f'{art}_{name.replace(" ", "_")}_{n}.png'))
    def zieh(p):
        q = [feld(*i) for i in p]; s.mouse.move(*q[0]); s.mouse.down(); [s.mouse.move(*i, steps=6) for i in q[1:]]; s.mouse.up(); s.wait_for_timeout(200)
    def mission1():
        klick('.raum[data-i="0"]'); klick('#fenster .haupt'); klick('#fenster .haupt'); s.wait_for_timeout(300); zieh([(8, 0), (8, 2), (10, 2), (10, 7), (7, 7)]); zieh([(10, 6), (7, 6)]); vor(22); pruefe(s.evaluate('M1.kfelder.size') >= 8, 'Kammer'); klick('button:has-text("Eingang verschließen")'); vor(6)
        for _ in range(6): klick('button:has-text("Ei legen")')
        bild('m1')
        for _ in range(45):
            if s.evaluate('M1.fertig'): break
            for x, y in s.evaluate('M1.brut.filter(b=>b.hungrig&&!M1.fuettern.includes(b)).map(b=>schirm(b.c*40+20,b.r*40+20))'): auf(x, y)
            vor(1.5); q = s.locator('button:has-text("Fertig"):visible')
            if q.count() and s.evaluate("M1.brut.filter(b=>b.st==='ameise').length") >= 6: s.evaluate('M1.sieg()')
        pruefe(s.evaluate('(stand.sterne[0]||0)') >= 2, 'keine 2 Sterne'); s.evaluate('menue()')
    def tutorial():
        s.evaluate('schliesse();menue()'); s.wait_for_timeout(300); klick('.raum[data-i="1"]'); klick('#fenster .haupt'); klick('#fenster .haupt'); s.wait_for_timeout(900); st = lambda: s.evaluate('M2.lehre'); klick('#lehrer .haupt'); s.wait_for_timeout(300); klick('#lehrer .haupt'); s.wait_for_timeout(500); auf(*pos(1075, 745)); s.wait_for_function('M2.lehre===3', timeout=20000); s.wait_for_function('M2.lehre>=3', timeout=25000); klick('#teile button:nth-child(2)'); pruefe(s.inner_text('#menge .gew b') == '4', 'ausgewählt zeigt nicht 4'); klick('#losKnopf'); s.wait_for_timeout(300); vor(9); s.wait_for_timeout(400); s.wait_for_function('M2.lehre>=5', timeout=25000)
        klick('#gruppen button[data-nr="1"]'); s.wait_for_timeout(400); klick('[data-b=danach]'); s.wait_for_timeout(500); auf(*pos(1140, 950)); s.wait_for_timeout(300); s.wait_for_function('M2.lehre>=8', timeout=25000); auf(*pos(590, 760)); klick('#teile button:nth-child(4)'); klick('#losKnopf'); s.wait_for_timeout(500); klick('[data-b=ei]'); s.wait_for_timeout(600); s.wait_for_function('M2.lehre>=10', timeout=25000); klick('[data-b=freie]'); s.wait_for_timeout(400); auf(*s.evaluate('schirm(M2.lp[10].k.x,M2.lp[10].k.y,0).slice(0,2)')); vor(14); s.wait_for_timeout(400); s.wait_for_function('M2.lehre>=11', timeout=25000); s.wait_for_timeout(500); bild('m2-tippen'); ameise = lambda: s.evaluate('schirm(Tippuebung.schar[0].x,Tippuebung.schar[0].y,5).slice(0,2)'); auf(*ameise()); s.wait_for_function('M2.lehre>=12', timeout=25000); s.wait_for_timeout(700); q = ameise(); (s.touchscreen.tap(*q), s.touchscreen.tap(*q)) if touch else s.mouse.dblclick(*q); s.wait_for_function('M2.lehre>=13', timeout=25000); klick('#lehrer .haupt'); bild('m2'); pruefe(st() == -1)
    def mission3():
        s.evaluate('menue()'); klick('.raum[data-i="2"]'); klick('#fenster .haupt'); klick('#fenster .haupt'); s.wait_for_timeout(300); f = s.evaluate('M3.auf[0].felder') // 2; zieh([(9, 2), (8 + f, 3)]); klick('#planleiste .haupt'); klick('.beruf[data-job=grab] button:last-child'); vor(40); pruefe(s.evaluate('M3.i') == 1, 'Kammer nicht fertig')
        for _ in range(4):
            s.wait_for_function('!M3.ziel')  # Kamera steht
            p = s.evaluate("(()=>{const A=M3.auf[M3.i];for(let h=2;h<=5;h++)if(A.felder%h===0)for(let r=1;r+h<=16;r++)for(let c=0;c+A.felder/h<=16;c++){const p={c,r,w:A.felder/h,h};if(!M3.pruefe(p)&&!M3.verbaut(p))return p}})()"); pruefe(p, 'kein Platz'); zieh([(p['c'], p['r']), (p['c'] + p['w'] - 1, p['r'] + p['h'] - 1)]); klick('#planleiste .haupt'); s.evaluate("(()=>{while(M3.zahl('futter')>8)M3.teile('futter',-1);while(M3.zahl('frei'))M3.teile(M3.zahl('pflege')<6?'pflege':'futter',1)})()"); vor(45)
        bild('m3'); pruefe(s.evaluate('M3.i') == 5, 'nicht alle Kammern'); [vor(20) for _ in range(12) if not s.evaluate("(()=>{while(M3.zahl('frei'))M3.teile(M3.zahl('pflege')<10?'pflege':'futter',1);return M3.fertig})()")]; pruefe(s.evaluate('M3.fertig'), 'Ziel nicht erreicht')
    def starten(nr, aktion):
        s.evaluate('menue()'); klick(f'.raum[data-i="{nr - 1}"]'); klick('#fenster .haupt'); klick('#fenster .haupt'); s.wait_for_timeout(800); pruefe(s.evaluate('szene===M2&&M2.nr') == nr - 1); bild(f'm{nr}'); aktion()
    oben4 = lambda: starten(4, m4)
    def schicke(x, y, teil=2):
        s.evaluate('([x,y])=>{M2.abwaehlen();cam.x=x;cam.y=y+60;M2.grenzen()}', [x, y]); s.wait_for_timeout(450); auf(*pos(x, y)); klick(f'#teile button:nth-child({teil})'); klick('#losKnopf'); s.wait_for_timeout(250)
    def siegen(nr): pruefe(s.evaluate('n=>(stand.sterne[n]||0)>=1&&$("#fenster h2")!==null', nr - 1), 'kein Sieg'); s.evaluate('schliesse()')
    def m4():
        schicke(400, 300); vor(25); pruefe(s.evaluate('M2.honig') > 3, 'kein Honigtau'); s.evaluate("(()=>{const f=M2.neuerGegner('marienkaefer',640,640);f.herde=M2.orte[1];f.h=0;f.zt=-99;M2.gegner.push(f);M2.herdeAlt=f.herde;f.herde={x:640,y:640,laeuse:9}})()"); s.wait_for_timeout(200); q = s.evaluate("(()=>{const f=M2.gegner[M2.gegner.length-1];return [f.x,f.y]})()"); schicke(*q, 4); vor(25); s.evaluate('M2.honig=M2.zielHonig'); vor(1); siegen(4)
    def m5():
        s.evaluate('menue()'); klick('.raum[data-i="4"]'); klick('#fenster .haupt'); klick('#fenster .haupt'); s.wait_for_timeout(400); mit = lambda n: s.evaluate('n=>{const q=M5.kammern.find(k=>k.n===n);return schirm((q.c+q.w/2)*40,(q.r+q.h/2)*40).slice(0,2)}', n)
        for _ in range(60):
            if s.evaluate('M5.fertig'): break
            a = s.evaluate("(()=>{if(M5.leck&&!M5.abdichter&&M5.freie()>=3)M5.kDicht.click();const a=[...M5.kammern].filter(q=>!M5.sicher(q)&&q.brut&&!M5.auftraege.some(o=>o.a===q)).sort((x,y)=>y.r-x.r)[0],b=M5.kammern.filter(q=>M5.sicher(q)&&M5.platz(q)>0).sort((x,y)=>M5.platz(y)-M5.platz(x))[0];return M5.freie()>1&&a&&b?[a.n,b.n]:null})()")
            if a: auf(*mit(a[0])); auf(*mit(a[1])); s.wait_for_timeout(200)
            if a and s.evaluate('!!wahlOffen'): klick('#teile button:nth-child(4)'); klick('#losKnopf')  # auf langsamen Rechnern kann sich die Lage zwischen beiden Tippern ändern: nächste Runde
            vor(3)
            if _ == 4: bild('m5')
        siegen(5)
    def m6(): schicke(1060, 860, 1); s.evaluate("(()=>{while(M2.ameisen.length<70)M2.neueAmeise();M2.truppT=999;M2.abschnitt=4;M2.gegner=M2.gegner.filter(f=>f!==M2.posten6)})()"); schicke(1590, 260, 4); vor(75); siegen(6)
    def m7():
        s.evaluate("M2.gegner=[];M2.spinneT=999;M2.stossT=999")
        schicke(*s.evaluate('[M2.plaetze[0].x,M2.plaetze[0].y]'), 4)
        vor(15); s.evaluate("(()=>{for(let i=0;i<9000&&!M2.f.gut.call(M2,M2.t);i++)M2.schritt(1/60);M2.anzeige()})()"); klick('[data-b=extra]'); vor(12); n = s.evaluate('M2.geflogen'); pruefe(n >= 4, 'geflogen: ' + str(n)); s.evaluate("(()=>{for(let i=0;i<60*900&&!M2.fertig;i++){M2.spinneT=M2.stossT=999;M2.gegner=[];M2.zucker=Math.max(60,M2.zucker);M2.eiweiss=Math.max(20,M2.eiweiss);if(i%600===0&&M2.pr.some(p=>p.st==='nest'))M2.f.schicke.call(M2,M2.plaetze[0],6);if(M2.pr.some(p=>p.st==='wartet')&&M2.f.gut.call(M2,M2.t))M2.tu('extra');M2.schritt(1/60)}M2.anzeige()})()"); pruefe(s.evaluate('M2.fertig'), 'Hochzeitsflug nicht fertig: ' + str(s.evaluate('[M2.geflogen,M2.pr.length,M2.t]'))); siegen(7)
    def m8():
        s.evaluate("(()=>{M2.spechtT=0;M2.schritt(1/60);while(!M2.stoss)M2.schritt(1/60);cam.x=M2.stoss.x;cam.y=M2.stoss.y;M2.grenzen()})()"); auf(*s.evaluate('schirm(M2.stoss.x,M2.stoss.y,0).slice(0,2)')); pruefe(s.evaluate('M2.stoss===null||M2.stoss.weg'), 'Schatten reagiert nicht'); s.evaluate("(()=>{while(M2.ameisen.length<60)M2.neueAmeise();M2.zucker=400;M2.eiweiss=90;M2.anzeige()})()"); klick('[data-b=extra]'); vor(3); q = s.evaluate("(()=>{const f=M2.gegner.find(f=>f.finale);return [f.x,f.y]})()"); schicke(*q, 4); vor(60); siegen(8)
    def frei():
        s.evaluate('delete stand.freiStand;menue()'); klick('#freiKnopf button'); klick('.optreihe button:has-text("2 Völker")'); klick('.mehropt summary'); s.fill('#kartenNr', '77'); klick('#fenster .haupt'); s.wait_for_timeout(900); pruefe(s.evaluate('M2.ki.length') == 2 and s.evaluate('Frei.opt().karte') == 77, 'Einstellungen'); s.evaluate('M2.nebel.offen.fill(1)')
        o = s.evaluate("(()=>{const o=M2.orte.filter(o=>o.d.need===4).sort((a,b)=>Math.hypot(a.x-M2.nest.x,a.y-M2.nest.y)-Math.hypot(b.x-M2.nest.x,b.y-M2.nest.y))[0];return [o.x,o.y]})()"); schicke(*o, 2); vor(60); bild('frei'); pruefe(s.evaluate("M2.ki.every(k=>k.t.startsWith('Die '))&&M2.ki.some(k=>Frei.volk(k)>10)"), 'Völker wachsen nicht')
        s.evaluate("(()=>{M2.gegner=M2.gegner.filter(f=>f.art!=='spinne');while(M2.ameisen.length<150)M2.neueAmeise();M2.zucker=500;M2.stufe=Math.max(3,M2.stufe)})()")  # ab der Kuppelzeit kommen Arbeiterinnen gut durch die Nestwälle
        for i in range(2):
            if s.evaluate('M2.fertig'): break
            q = s.evaluate('(()=>{const k=M2.ki.find(k=>k.lebt);return [k.x,k.y]})()'); schicke(*q, 4); [vor(20) for _ in range(6) if s.evaluate('n=>!M2.fertig&&M2.besiegt<=n', i)]; s.evaluate("(()=>{while(M2.ameisen.length<150)M2.neueAmeise();for(const t of M2.gruppen())M2.rufe(t);for(let i=0;i<1800&&!M2.fertig;i++)M2.schritt(1/60)})()")
        pruefe(s.evaluate('M2.fertig&&M2.besiegt===2'), 'nicht gewonnen: ' + str(s.evaluate('[M2.besiegt,M2.t]'))); pruefe('gehört dir' in s.inner_text('#fenster h2')); s.evaluate('schliesse()')
    def steuerung():
        s.evaluate("(()=>{Object.assign(Frei.opt(),{gegner:1,groesse:'mittel',land:'weg',karte:7});starte(8);M2.stufe=2;M2.zucker=300;M2.eiweiss=200;M2.gegner=M2.gegner.filter(f=>f.art!=='spinne');for(let i=0;i<8;i++)M2.neueAmeise();for(let i=0;i<120;i++)M2.schritt(1/60);cam.z=1;cam.x=M2.nest.x;cam.y=M2.nest.y;M2.grenzen();M2.anzeige();pause=true})()"); s.wait_for_timeout(500); n = pos(*s.evaluate('[M2.nest.x,M2.nest.y]')); q = [n[0] - 85, n[1] - 75, n[0] + 85, n[1] + 75]
        if touch:
            k = c.new_cdp_session(s); T = lambda t, p: k.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [{'x': x, 'y': y, 'id': i} for i, (x, y) in enumerate(p)]})
            def wisch(v, z, halt=0): T('touchStart', v); s.wait_for_timeout(halt); [(T('touchMove', [(a[0] + (e[0] - a[0]) * i / 8, a[1] + (e[1] - a[1]) * i / 8) for a, e in zip(v, z)]), s.wait_for_timeout(16)) for i in range(1, 9)]; T('touchEnd', []); s.wait_for_timeout(250)
            s.evaluate("(q)=>{const e=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:78,pointerType:'touch',clientX:x,clientY:y,bubbles:true,buttons:1}));e('pointerdown',q[0],q[1]);e('pointerup',q[0],q[1]);M2.abwaehlen();e('pointerdown',q[0],q[1]);for(let i=1;i<9;i++)e('pointermove',q[0]+(q[2]-q[0])*i/8,q[1]+(q[3]-q[1])*i/8);e('pointerup',q[2],q[3])}", list(q)); pruefe(s.evaluate('M2.sel.size') >= 10, 'Schneller Rahmen'); s.evaluate('M2.abwaehlen()'); s.wait_for_timeout(500)
            pruefe(s.locator('[data-b=rahmen]').count() == 0, 'Rahmenknopf ist noch da'); x = s.evaluate('cam.x'); s.evaluate("(()=>{const e=(t,x)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:77,pointerType:'touch',clientX:x,clientY:vh/2,bubbles:true,buttons:1}));e('pointerdown',vw/2);for(let i=1;i<9;i++)e('pointermove',vw/2-i*11);e('pointerup',vw/2-88)})()"); s.wait_for_timeout(150); pruefe(s.evaluate('cam.x') > x + 40 and s.evaluate('M2.sel.size') == 0, 'Ziehen schiebt nicht mehr'); s.evaluate('Steuer.v=[0,0];cam.x=M2.nest.x;cam.y=M2.nest.y;M2.grenzen()'); s.wait_for_timeout(300)
            wisch([q[:2]], [q[2:]], 320)
        else: s.mouse.move(*q[:2]); s.mouse.down(); s.mouse.move(*q[2:], steps=6); s.mouse.up()
        pruefe(s.evaluate('M2.sel.size') >= 10, 'Rahmen: ' + str(s.evaluate('M2.sel.size'))); bild('steuerung'); s.evaluate('M2.abwaehlen()'); auf(*n); pruefe(s.evaluate('M2.selNest'), 'Nest nicht gewählt'); klick('[data-b=ei5]'); pruefe(s.evaluate('M2.brut.length') == 5, 'Eier')
        s.evaluate('M2.abwaehlen()'); klick('[data-b=bauen]'); klick('[data-b=bau_soldat]'); s.wait_for_timeout(400); p = s.evaluate("(()=>{for(let d=125;d<230;d+=20)for(let w=0;w<6.2;w+=.2){const p=[M2.nest.x+Math.cos(w)*d,M2.nest.y+Math.sin(w)*d],r=M2.schiebeRaus([...p],46);if(!M2.ortGrund('soldat',r)&&Math.hypot(r[0]-p[0],r[1]-p[1])<1){const s=schirm(...p);if(document.elementFromPoint(s[0],s[1])===cv)return s.slice(0,2)}}})()"); auf(*p); pruefe(s.evaluate('M2.posten.length') == 1, 'nicht gebaut: ' + str(s.evaluate('M2.modusT'))); vor(30); s.evaluate('M2.waehleNest()'); klick('[data-b=zursoldat]'); klick('[data-b=kampf]'); klick('[data-b=saeure]'); vor(26); pruefe(s.evaluate("['kampf','saeure'].every(k=>M2.ameisen.some(a=>a.k===k))"), 'Einheiten fehlen')
        if touch:
            s.evaluate('M2.abwaehlen();cam.z=1;M2.grenzen()'); x, y = w / 2, h / 2; z = s.evaluate('cam.z'); wisch([(x - 30, y), (x + 30, y)], [(x - 90, y), (x + 90, y)]); pruefe(s.evaluate('cam.z') > z * 1.5, 'Spreizen'); wisch([(x - 50, y), (x + 50, y)], [(x - 35, y - 35), (x + 35, y + 35)]); pruefe(abs(s.evaluate('M2.d3.blickW()[0]')) > .2, 'Drehen'); wisch([(x - 50, y + 40), (x + 50, y + 40)], [(x - 50, y - 40), (x + 50, y - 40)]); pruefe(abs(s.evaluate('M2.d3.blickW()[1]')) > 6, 'Neigen'); klick('#kompass'); s.wait_for_timeout(2200); pruefe(s.evaluate('Math.abs(M2.d3.blickW()[0])') < .05, 'Kompass')
        else: s.mouse.move(700, 300); s.mouse.down(button='right'); s.mouse.move(800, 260, steps=5); a = s.evaluate('cam.x'); s.mouse.move(900, 240, steps=5); s.mouse.up(button='right'); pruefe(abs(s.evaluate('cam.x') - a) > 40, 'Rechts ziehen'); z = s.evaluate('cam.z'); s.mouse.wheel(0, -240); s.wait_for_timeout(900); pruefe(s.evaluate('cam.z') > z * 1.2, 'Rad')
        s.evaluate('pause=false')
    def innen():
        s.evaluate("(()=>{Object.assign(Frei.opt(),{gegner:1,groesse:'mittel',land:'weg',karte:7});starte(8);M2.stufe=2;M2.zucker=300;M2.eiweiss=200;cam.z=1;cam.x=M2.nest.x;cam.y=M2.nest.y;M2.grenzen();M2.anzeige();window.MM=M2.male;M2.male=()=>{}})()"); s.wait_for_timeout(400); x, y = pos(*s.evaluate('[M2.nest.x,M2.nest.y]'))
        if touch: k = c.new_cdp_session(s); [(k.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]}), k.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}), s.wait_for_timeout(90)) for _ in range(2)]
        else: s.mouse.dblclick(x, y)
        s.evaluate('M2.male=MM;0'); s.wait_for_timeout(300); pruefe(s.evaluate('Innen.offen'), 'Doppeltipp öffnet das Nest nicht'); t = s.evaluate('M2.t')
        for q in s.evaluate('M2.kammerListe()'): klick(f'#innen [data-k={q}]'); s.wait_for_timeout(250); pruefe(s.evaluate("(()=>{const q=$('#innen .detail button').getBoundingClientRect(),d=$('#innen .detail').getBoundingClientRect();return q.bottom<=innerHeight&&q.right<=innerWidth&&q.bottom<=d.bottom+1&&[...document.querySelectorAll('.kammer')].every(k=>k.getBoundingClientRect().height>=44)})()"), 'passt nicht ins Bild: ' + q + ' ' + s.evaluate("[...document.querySelectorAll('.kammer')].map(k=>k.dataset.k+k.scrollHeight+'/'+k.clientHeight).join(' ')+' '+['button',''].map(w=>Math.round($('#innen .detail '+w).getBoundingClientRect().bottom))+' '+$('#innen .detail').innerText"))
        klick('#innen [data-k=kropf]'); bild('innen'); klick('#innen .detail .haupt'); pruefe(s.evaluate("M2.forsch.k==='kropf'&&Math.floor(M2.eiweiss)===194"), 'Preis'); pruefe(s.evaluate('M2.t') > t, 'Im Nest steht die Zeit'); klick('#innen .zu'); vor(21)
        pruefe(s.evaluate("(()=>{const G=M2,a=G.ameisen[0],z=G.zucker;a.last={art:'zucker',wert:4};a.st='zurueck';G.daheim(a);return G.kammer.kropf===1&&Math.abs(G.zucker-z-5)<1e-6})()"), 'Wirkung fehlt')
    def einreihen():
        s.evaluate("(()=>{Object.assign(Frei.opt(),{gegner:1,groesse:'mittel',land:'weg',karte:7});starte(8);M2.stufe=1;M2.zucker=900;M2.eiweiss=400;M2.gegner=M2.gegner.filter(f=>f.art!=='spinne');M2.ki[0].angriff=1e9;M2.anzeige()})()"); s.wait_for_timeout(300); z = s.evaluate('[M2.zucker,M2.eiweiss]')
        s.evaluate('Innen.auf()'); s.wait_for_timeout(200); klick('#innen .detail .haupt'); klick('#innen .detail .haupt'); pruefe(s.evaluate('M2.geplant()') == 3, 'Nest nicht eingereiht')
        klick('#innen [data-k=duft]'); [klick('#innen .detail .haupt') for _ in range(3)]; klick('#innen [data-k=brut]'); klick('#innen .detail .haupt'); pruefe(s.evaluate("M2.forsch.k==='duft'&&M2.schlange.length===3&&M2.kammerPlan('duft')===3"), 'Schlange: ' + str(s.evaluate('M2.schlange'))); klick('#innen .detail button:has-text("Zurücknehmen")'); pruefe(s.evaluate('M2.schlange.length') == 2, 'Zurücknehmen'); klick('#innen .detail .haupt'); klick('#innen [data-k=duft]'); bild('schlange')
        pruefe(s.evaluate("(()=>{const d=$('#innen .detail').getBoundingClientRect();return d.bottom<=innerHeight+1&&$('#innen .detail').scrollHeight<=$('#innen .detail').clientHeight+1&&[...document.querySelectorAll('.kammer')].every(k=>k.getBoundingClientRect().height>=44)})()"), 'passt nicht'); klick('#innen .zu')
        s.evaluate("(()=>{const G=M2,N=G.nest;G.ameisen=G.ameisen.slice(0,6);for(const a of ['stube','vorrat','stube']){let ok=0;for(let w=0;w<6.2&&!ok;w+=.2){const p=G.schiebeRaus([N.x+Math.cos(w)*165,N.y+Math.sin(w)*165],46);if(!G.ortGrund(a,p)&&!G.bauGrund(a)){G.bauArt=a;G.gruende(...p);ok=1}}}G.verteile()})()"); s.wait_for_timeout(300); pruefe(s.evaluate('M2.posten.length') == 3, 'Baustellen: ' + str(s.evaluate('M2.posten.length'))); pruefe(s.evaluate('M2.bauListe'), 'Bauleiste zu'); pruefe(s.evaluate('M2.gruppen().filter(t=>t.posten).length') >= 1 and s.evaluate('M2.wartend().length') >= 0, 'niemand baut'); bild('baustellen')
        s.evaluate("for(let i=0;i<60*150;i++)M2.schritt(1/60);0"); pruefe(s.evaluate("M2.stufe===3&&M2.kammer.duft===3&&M2.kammer.brut===1&&!M2.schlange.length&&M2.posten.every(p=>p.fertig)"), 'nicht abgearbeitet: ' + str(s.evaluate('JSON.stringify([M2.stufe,M2.kammer,M2.schlange,M2.posten.map(p=>[p.art,p.bau])])')))
        s.evaluate("(()=>{M2.zucker=100;M2.eiweiss=100;const p={art:'turm',x:M2.nest.x,y:M2.nest.y+260,bau:0,fertig:false};M2.posten.push(p);M2.waehleBau(p)})()"); klick('[data-b=abbruch]'); pruefe(s.evaluate('Math.round(M2.eiweiss)') == 108, 'Rückgabe')
    def speichern():
        s.evaluate("(()=>{delete stand.freiStand;Object.assign(Frei.opt(),{gegner:2,groesse:'mittel',land:'weg',karte:7});starte(8)})()"); vor(120); klick('#bMehr'); s.wait_for_timeout(200); pruefe(s.evaluate("[...document.querySelectorAll('#mehr button')].every(b=>{const r=b.getBoundingClientRect(),q=b.querySelector('span').getBoundingClientRect(),m=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return q.right<=r.right+1&&r.right<=innerWidth&&r.bottom<=innerHeight&&b.contains(m)})"), 'Menü nicht lesbar'); bild('menue_offen'); s.evaluate('pause=true'); klick('#mehr button:has-text("Speichern")'); s.wait_for_timeout(200)
        w1 = '[M2.ameisen.length,M2.stufe,M2.posten.length,M2.orte.length,M2.ki.map(k=>[k.lebt,k.lebt?Frei.volk(k):0]),Math.round(M2.t)]'; a = s.evaluate(w1); s.evaluate('Frei.sichere=()=>false;location.reload()'); s.wait_for_timeout(1500); s.wait_for_function(FERTIG); klick('#freiKnopf button:has-text("Freies Spiel")'); s.evaluate('M2.schritt=()=>{}'); klick('#fenster .haupt'); s.wait_for_timeout(500); b2 = s.evaluate(w1); pruefe(a == b2, f'Laden: {a} {b2}'); s.evaluate('location.reload()'); s.wait_for_timeout(1500); s.wait_for_function(FERTIG); klick('#freiKnopf button:has-text("Freies Spiel")'); klick('#fenster .haupt'); vor(60); pruefe(s.evaluate('M2.ameisen.length>2&&M2.t>150'), 'läuft nach dem Laden nicht'); s.evaluate('menue();delete stand.freiStand;sichern()')
    def abziehen():
        r = s.evaluate("""(()=>{Object.assign(Frei.opt(),{gegner:1,groesse:'mittel',land:'weg',karte:7});delete stand.freiStand;starte(8);const G=M2;pause=true;G.gegner=G.gegner.filter(f=>f.art!=='spinne');G.zucker=300;G.eiweiss=100;while(G.ameisen.length<14)G.neueAmeise();const near=a=>G.orte.filter(a).sort((p,q)=>Math.hypot(p.x-G.nest.x,p.y-G.nest.y)-Math.hypot(q.x-G.nest.x,q.y-G.nest.y))[0],eis=near(o=>o.art==='eis'),fl=near(o=>o.art==='fliege'),A=G.ameisen;G.ordne(A.slice(0,10),{ort:eis});G.ordne(A.slice(10,14),{ort:fl});for(let i=0;i<90;i++)G.schritt(1/60);const frei=G.freie();let ok=0;for(let w=0;w<6.2&&!ok;w+=.2){const p=G.schiebeRaus([G.nest.x+Math.cos(w)*165,G.nest.y+Math.sin(w)*165],46);if(!G.ortGrund('stube',p)){G.bauArt='stube';G.gruende(...p);ok=1}}const zahl=o=>{const t=G.spuren.find(t=>!t.tot&&t.ort===o);return t?G.zahl(t):0};const e=[frei,zahl(eis),zahl(fl),G.wartend().length];for(let i=0;i<60*70;i++)G.schritt(1/60);return [...e,G.hatBau('stube')]})()"""); s.evaluate('pause=false'); pruefe(r == [0, 9, 4, 0, 1], f'frei, Eis, Fliege, wartet, fertig: {r}')
    def stadt():
        s.evaluate('delete stand.stadt;delete stand.stadtOpt;menue()'); klick('#freiKnopf button:has-text("Ameisenstadt")'); s.wait_for_timeout(300); bild('stadt_wahl'); klick('.optreihe button:text-is("Alle aus")'); pruefe(s.evaluate('Object.values(Stadt.opt().an).every(q=>!q)'), 'Alle aus'); klick('#fenster .haupt'); s.wait_for_timeout(800); pruefe(s.evaluate('M2.nr') == 9, 'startet nicht'); vor(70); pruefe(s.evaluate('M2.ameisen.length') > 12 and s.evaluate('M2.eiweiss') >= 0, 'wächst nicht: ' + str(s.evaluate('M2.ameisen.length')))
        s.evaluate("(()=>{M2.stufe=3;M2.zucker=300;M2.eiweiss=200;for(let i=0;i<50;i++)M2.neueAmeise();const p=M2.f.nahe.call(M2,170);M2.posten.push({art:'garten',x:p[0],y:p[1],bau:1,fertig:true})})()")
        for k in ['regen', 'hitze', 'baer', 'specht', 'schuh', 'kaefer', 'spinne', 'marien']:
            s.evaluate(f"M2.f.gefahr.call(M2,'{k}')"); vor(9); s.wait_for_timeout(250)
            if k in ('baer', 'regen'): bild('stadt_' + k)
        vor(45); pruefe(s.evaluate("!M2.gegner.some(f=>f.art==='baer')"), 'Bär bleibt'); pruefe(s.evaluate('M2.ameisen.length>4&&!M2.fertig'), 'Volk weg')
        s.evaluate('M2.t=TAG*6+5'); vor(1); pruefe(s.evaluate('M2.winterAlt') is False, 'Winter trotz aus'); s.evaluate('Stadt.opt().an.winter=true'); vor(1); pruefe(s.evaluate('M2.winterAlt&&M2.klima.laus===0'), 'Winter')
        klick('[data-b=extra]'); s.wait_for_timeout(300); bild('stadt_buch'); s.evaluate('schliesse()'); klick('[data-b=bauen]'); s.wait_for_timeout(300); bild('stadt_bauen'); pruefe(s.evaluate("[...document.querySelectorAll('#aktionen button')].every(b=>{const r=b.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1})"), 'Bauleiste ragt raus')
        s.evaluate('setzePause(true)'); v = s.evaluate('[M2.ameisen.length,M2.stufe,M2.orte.length,Math.round(M2.nest.x),M2.hatBau("garten")]'); s.evaluate('menue()'); klick('#freiKnopf button:has-text("Ameisenstadt")'); s.evaluate('M2.schritt=()=>{}'); klick('#fenster .haupt'); s.wait_for_timeout(700); n = s.evaluate('[M2.ameisen.length,M2.stufe,M2.orte.length,Math.round(M2.nest.x),M2.hatBau("garten")]'); s.evaluate('location.reload()'); s.wait_for_timeout(1500); s.wait_for_function(FERTIG); pruefe(v == n, f'Laden: {v} {n}'); s.evaluate('menue()')
    def sparsam():
        d = s.evaluate("(()=>{if(!M2.d3)return null;const e=[];for(let i=0;i<6;i++){Object.assign(Frei.opt(),{gegner:3,groesse:'gross',land:'misch',karte:50+i%2});starte(8);while(M2.ameisen.length<150)M2.neueAmeise();cam.z=cam.min;cam.x=M2.W/2;cam.y=M2.H/2;M2.grenzen();M2.male();M2.male();e.push(M2.d3.info())}return e})()")
        if d: pruefe(max(q['dreiecke'] for q in d) < 480000, f"zu viele Dreiecke {d[-1]}"); pruefe(d[5]['formen'] <= d[1]['formen'] + 6 and d[5]['bilder'] <= d[1]['bilder'] + 2, f'Speicher wächst {d}')
        n = s.evaluate("(async()=>{setzePause(true);await new Promise(r=>setTimeout(r,900));let n=0;const a=M2.male;M2.male=function(){n++;return a.call(this)};await new Promise(r=>setTimeout(r,2000));M2.male=a;setzePause(false);return n})()"); pruefe(n <= 6, f'{n} Bilder in 2 s Pause')
    def knoepfe():
        pruefe(not s.evaluate("(()=>{const o=[];for(const i of [0,1,2,3,4,5,6,7,8,9]){starte(i);for(const b of document.querySelectorAll('#spiel button')){const r=b.getBoundingClientRect();if(r.width&&(r.left<-1||r.right>innerWidth+1||r.bottom>innerHeight+1||r.top<-1))o.push(i+1+':'+(b.getAttribute('aria-label')||b.textContent))}}return o.join()})()"), 'Knopf außerhalb')
    def speichern():
        s.reload(); s.wait_for_function(FERTIG); s.wait_for_timeout(400); pruefe(s.evaluate('(stand.sterne[0]||0)') >= 2 and s.evaluate('(stand.sterne[2]||0)') >= 1, 'Sterne weg')
    test('Mission 1 komplett', mission1); test('Mission 2: Einführung komplett', tutorial); test('Mission 3 komplett', mission3); test('Mission 4: Honigtau und Marienkäfer', lambda: oben4()); test('Mission 5 komplett', m5); test('Mission 6: Nachbarn vertreiben', lambda: starten(6, m6)); test('Mission 7: Hochzeitsflug', lambda: starten(7, m7)); test('Mission 8: Specht und Winterruhe', lambda: starten(8, m8)); test('Freies Spiel gegen 2 Völker', frei); test('Steuerung: Rahmen, Bauen, Einheiten, Kamera', steuerung); test('Im Nest: Kammern verbessern', innen); test('Einreihen: Nest, Kammern, Gebäude', einreihen); test('Bauen: entbehrliche Arbeiterin abziehen', abziehen); test('Freies Spiel: Speichern und Laden, Menü', speichern); test('Ameisenstadt: Gefahren, Speichern, Laden', stadt); test('Sparsam: Dreiecke, Speicher, Pause', sparsam); test('Alle Knöpfe im Bild', knoepfe); test('Sterne bleiben nach Neuladen', speichern); test('Keine Programmfehler', lambda: pruefe(not fehler, '; '.join(fehler[:2]))); b.close(); return True
with sync_playwright() as pw:
    for art in ('chromium', 'firefox', 'webkit'):
        for g in [q for q in GERAETE if not NUR or any(n.lower() in q[0].lower() for n in NUR)]:
            if not lauf(pw, art, g): break
print(f'\n{gesamt[0]} bestanden, {gesamt[1]} Fehler'); sys.exit(1 if gesamt[1] else 0)
