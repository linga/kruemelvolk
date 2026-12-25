"""Browsertests für Krümelvolk 3D mit echten Klicks und Fingertipps.
Einmalig:  pip install playwright  und  playwright install
Start:     python tests/browsertest.py        (Bilder landen in tests/bilder)"""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright
HIER = os.path.dirname(os.path.abspath(__file__)); SPIEL = os.path.dirname(HIER); BILDER = os.path.join(HIER, 'bilder'); os.makedirs(BILDER, exist_ok=True)
class Still(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Still, directory=SPIEL)); threading.Thread(target=server.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{server.server_port}/index.html'
NUR = [a for a in sys.argv[1:] if not a.startswith('--')]
GERAETE = [('Handy hoch', 390, 780, True), ('Kleines Handy', 360, 640, True), ('Handy quer', 800, 370, True), ('Tablet', 820, 1180, True), ('PC', 1366, 768, False)]
gesamt = [0, 0]
def test(name, fn):
    try: fn(); gesamt[0] += 1; print('  OK     ', name)
    except Exception as e: gesamt[1] += 1; print('  FEHLER ', name, '->', ' | '.join(z.strip() for z in str(e).split('\n') if z.strip())[:420])
def pruefe(ok, text=''): assert ok, text or 'Bedingung nicht erfüllt'
def lauf(pw, art, geraet):
    name, w, h, touch = geraet; extra = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] if art == 'chromium' and '--gpu' not in sys.argv else []
    try: b = getattr(pw, art).launch(args=extra)
    except Exception: print(f'{art}: nicht installiert, übersprungen'); return False
    c = b.new_context(viewport={'width': w, 'height': h}, has_touch=touch, **({'is_mobile': True} if touch and art != 'firefox' else {})); s = c.new_page(); s.set_default_timeout(45000); fehler = []
    s.on('pageerror', lambda e: fehler.append(str(e))); s.on('response', lambda r: r.status >= 400 and 'favicon' not in r.url and fehler.append(f'{r.status} {r.url}'))
    print(f'\n{art} {b.version} | {name} {w}x{h}'); s.goto(URL); s.wait_for_timeout(500)
    klick = (lambda q: s.tap(q)) if touch else (lambda q: s.click(q)); auf = lambda x, y: (s.touchscreen.tap(x, y) if touch else s.mouse.click(x, y), s.wait_for_timeout(350))
    pos = lambda x, y: s.evaluate('([x,y])=>schirm(x,y,0).slice(0,2)', [x, y]); feld = lambda c_, r: pos(c_ * 40 + 20, r * 40 + 20); vor = lambda n: s.evaluate('n=>{for(let i=0;i<n*60&&!szene.fertig;i++)szene.schritt(1/60);szene.anzeige()}', n); bild = lambda n: s.screenshot(path=os.path.join(BILDER, f'{art}_{name.replace(" ", "_")}_{n}.png'))
    def zieh(p):
        q = [feld(*i) for i in p]; s.mouse.move(*q[0]); s.mouse.down(); [s.mouse.move(*i, steps=6) for i in q[1:]]; s.mouse.up(); s.wait_for_timeout(200)
    def mission1():
        klick('.raum:nth-child(1)'); klick('#fenster .haupt'); klick('#fenster .haupt'); s.wait_for_timeout(300); zieh([(8, 0), (8, 2), (10, 2), (10, 7), (7, 7)]); zieh([(10, 6), (7, 6)]); vor(22); pruefe(s.evaluate('M1.kfelder.size') >= 8, 'Kammer'); klick('button:has-text("Eingang verschließen")'); vor(6)
        for _ in range(6): klick('button:has-text("Ei legen")')
        bild('m1')
        for _ in range(45):
            if s.evaluate('M1.fertig'): break
            for x, y in s.evaluate('M1.brut.filter(b=>b.hungrig&&!M1.fuettern.includes(b)).map(b=>schirm(b.c*40+20,b.r*40+20))'): auf(x, y)
            vor(1.5); q = s.locator('button:has-text("Fertig"):visible')
            if q.count() and s.evaluate("M1.brut.filter(b=>b.st==='ameise').length") >= 6: s.evaluate('M1.sieg()')
        pruefe(s.evaluate('(stand.sterne[0]||0)') >= 2, 'keine 2 Sterne'); s.evaluate('menue()')
    def tutorial():
        klick('.raum:nth-child(2)'); klick('#fenster .haupt'); klick('#fenster .haupt'); s.wait_for_timeout(900); st = lambda: s.evaluate('M2.lehre'); klick('#lehrer .haupt'); s.wait_for_timeout(300); klick('#lehrer .haupt'); s.wait_for_timeout(500); auf(*pos(1075, 745)); pruefe(st() == 3, f'Schritt {st()} statt 3'); klick('#teile button:nth-child(2)'); pruefe(s.inner_text('#menge .gew b') == '4', 'ausgewählt zeigt nicht 4'); klick('#losKnopf'); s.wait_for_timeout(300); vor(9); s.wait_for_timeout(400); pruefe(st() == 5, f'Schritt {st()} statt 5')
        klick('#gruppen button[data-nr="1"]'); s.wait_for_timeout(400); klick('#wahlEnde .haupt'); s.wait_for_timeout(500); auf(*pos(1140, 950)); s.wait_for_timeout(300); pruefe(st() == 8, f'Schritt {st()} statt 8'); auf(*pos(590, 760)); klick('#teile button:nth-child(4)'); klick('#losKnopf'); s.wait_for_timeout(500); klick('#aktionen .kachel:nth-child(1)'); s.wait_for_timeout(600); pruefe(st() == 10, f'Schritt {st()} statt 10'); auf(*s.evaluate('schirm(M2.lp[10].k.x,M2.lp[10].k.y,0).slice(0,2)')); klick('#teile button:nth-child(4)'); klick('#losKnopf'); vor(14); s.wait_for_timeout(400); pruefe(st() == 11, f'Schritt {st()} statt 11'); klick('#lehrer .haupt'); bild('m2'); pruefe(st() == -1)
    def mission3():
        s.evaluate('menue()'); klick('.raum:nth-child(3)'); klick('#fenster .haupt'); klick('#fenster .haupt'); s.wait_for_timeout(300); f = s.evaluate('M3.auf[0].felder') // 2; zieh([(9, 2), (8 + f, 3)]); klick('#planleiste .haupt'); klick('.beruf[data-job=grab] button:last-child'); vor(40); pruefe(s.evaluate('M3.i') == 1, 'Kammer nicht fertig')
        for _ in range(4):
            p = s.evaluate("(()=>{const A=M3.auf[M3.i];for(let h=2;h<=5;h++)if(A.felder%h===0)for(let r=1;r+h<=16;r++)for(let c=0;c+A.felder/h<=16;c++){const p={c,r,w:A.felder/h,h};if(!M3.pruefe(p)&&!M3.verbaut(p))return p}})()"); pruefe(p, 'kein Platz'); zieh([(p['c'], p['r']), (p['c'] + p['w'] - 1, p['r'] + p['h'] - 1)]); klick('#planleiste .haupt'); s.evaluate("(()=>{while(M3.zahl('futter')>8)M3.teile('futter',-1);while(M3.zahl('frei'))M3.teile(M3.zahl('pflege')<6?'pflege':'futter',1)})()"); vor(45)
        bild('m3'); pruefe(s.evaluate('M3.i') == 5, 'nicht alle Kammern'); [vor(20) for _ in range(12) if not s.evaluate("(()=>{while(M3.zahl('frei'))M3.teile(M3.zahl('pflege')<10?'pflege':'futter',1);return M3.fertig})()")]; pruefe(s.evaluate('M3.fertig'), 'Ziel nicht erreicht')
    def knoepfe():
        pruefe(not s.evaluate("(()=>{const o=[];for(const i of [0,1,2]){starte(i);for(const b of document.querySelectorAll('#spiel button')){const r=b.getBoundingClientRect();if(r.width&&(r.left<-1||r.right>innerWidth+1||r.bottom>innerHeight+1||r.top<-1))o.push(i+1+':'+(b.getAttribute('aria-label')||b.textContent))}}return o.join()})()"), 'Knopf außerhalb')
    def speichern():
        s.reload(); s.wait_for_timeout(400); pruefe(s.evaluate('(stand.sterne[0]||0)') >= 2 and s.evaluate('(stand.sterne[2]||0)') >= 1, 'Sterne weg')
    test('Mission 1 komplett', mission1); test('Mission 2: Einführung komplett', tutorial); test('Mission 3 komplett', mission3); test('Alle Knöpfe im Bild', knoepfe); test('Sterne bleiben nach Neuladen', speichern); test('Keine Programmfehler', lambda: pruefe(not fehler, '; '.join(fehler[:2]))); b.close(); return True
with sync_playwright() as pw:
    for art in ('chromium', 'firefox', 'webkit'):
        for g in [q for q in GERAETE if not NUR or any(n.lower() in q[0].lower() for n in NUR)]:
            if not lauf(pw, art, g): break
print(f'\n{gesamt[0]} bestanden, {gesamt[1]} Fehler'); sys.exit(1 if gesamt[1] else 0)
