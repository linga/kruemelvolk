"""Erzeugt Icons (icons/, store/) aus icons/icon.svg und die Store-Bilder (screenshots/) aus dem laufenden Spiel.
Start: python tools/bilder.py icons   oder   python tools/bilder.py screenshots"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
W = Path(__file__).resolve().parent.parent; SVG = (W / 'icons/icon.svg').read_text('utf8')
GL = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
def icons(p):
    b = p.chromium.launch()
    def mache(datei, n, maske=False):
        s = b.new_page(viewport={'width': n, 'height': n}); v = SVG.replace('rx="104"', 'rx="0"').replace('<g id="alles">', '<g id="alles" transform="translate(256 256) scale(.8) translate(-256 -270)">').replace('<path d="M0 356Q130 300 262 342T512 330V408Q512 512 408 512H104Q0 512 0 408Z"', '<path d="M-90 366Q130 300 262 342T610 330V640H-90Z"') if maske else SVG
        s.set_content(f'<style>body{{margin:0}}svg{{display:block;width:{n}px;height:{n}px}}</style>{v}'); s.screenshot(path=str(W / datei), omit_background=True); s.close()
    for n in (48, 96, 144, 192, 512): mache(f'icons/icon-{n}.png', n)
    for n in (192, 512): mache(f'icons/maskable-{n}.png', n, True)
    mache('store/icon-1024.png', 1024); mache('store/kachel-300.png', 300, True); b.close()
STADT = """(o)=>{stand.lehre=1;stand.stufe='normal';stand.grafik={q:'ultra'};M2.d3.setzeStufe(-1);delete stand.stadt;const p=Stadt.opt();Object.assign(p,{karte:o.karte,land:o.land,groesse:'mittel'});for(const k in p.an)p.an[k]=false;starte(9);const G=M2;for(let i=0;i<(o.volk||70);i++)G.neueAmeise(i%9===0?'kampf':i%11===0?'saeure':undefined);G.stufe=o.stufe||3;G.zucker=600;G.eiweiss=400;G.kammer.heer=G.kammer.schule=Math.max(0,G.stufe-2);const R0=G.raum,L0=G.lager;G.raum=()=>400;G.lager=()=>1450;G.netz=null;
 for(const k of o.bauten||[])for(let r=170;r<420;r+=25){let ok=0;for(let w=0;w<6.2;w+=.35){const q=G.schiebeRaus([G.nest.x+Math.cos(w+r)*r,G.nest.y+Math.sin(w+r)*r*.8],46);if(!G.ortGrund(k,q)&&!G.posten.some(b=>Math.hypot(b.x-q[0],b.y-q[1])<115)){G.posten.push({art:k,x:q[0],y:q[1],bau:1,fertig:true});ok=1;break}}if(ok)break}
 for(let i=0;i<60*70;i++){G.schritt(1/60);G.zucker=640;G.eiweiss=420}G.t=(o.tag||1)*TAG+(o.stunde||.3)*TAG;G.trauer=0;G.texte=[];Anzeige.bis=0;for(let i=0;i<20;i++)G.schritt(1/60)}"""
def screenshots(p):
    nur = NUR
    b = p.chromium.launch(args=GL)
    def bild(name, w, h, dpr, vor, z, nach='', dx=0, dy=0, fern=0):
        if nur and name not in nur: return
        c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr, is_mobile=w < 600, has_touch=w < 600); s = c.new_page(); s.set_default_timeout(300000); s.on('pageerror', lambda e: print('FEHLER', e)); s.goto((W / 'index.html').as_uri()); s.wait_for_timeout(700); s.evaluate("for(const k in KARTEN)stand.gelesen[k]=1;for(let i=0;i<8;i++)stand.sterne[i]=3-i%2")
        if vor: s.evaluate(STADT, vor)
        if nach: s.evaluate(nach)
        if z: s.evaluate("([z,x,y])=>{pause=true;const K=M2.kampfModus&&M2.ki?M2.ki[0]:M2.nest;cam.z=z;cam.x=K.x+x;cam.y=K.y+y;M2.grenzen();$('#hinweis').hidden=true;M2.anzeige();$('#hinweis').hidden=true;M2.male()}", [z, dx, dy])
        s.wait_for_timeout(2500); s.evaluate("$('#bPause')&&($('#bPause').innerHTML=ICON.pause)"); s.screenshot(path=str(W / f'screenshots/{name}.png')); c.close(); print(name, flush=True)
    B = ['stube', 'vorrat', 'heil', 'garten', 'soldat', 'turm', 'wache', 'stall', 'garten', 'stube', 'vorrat', 'turm']; L = (1536, 864, 1.25)
    bild('1-stadt', *L, dict(karte=9, land='misch', volk=110, stufe=5, bauten=B), .95); bild('2-nest', *L, dict(karte=21, land='weg', volk=60, bauten=B[:5]), 0, "(()=>{Object.assign(M2.kammer,{duft:2,kropf:1,brut:3,kiefer:1});Innen.auf()})()")
    bild('3-gefahr', *L, dict(karte=9, land='wiese', volk=120, stufe=4, bauten=B[:8]), .95, "(()=>{const G=M2;G.f.gefahr.call(G,'baer');const f=G.gegner.find(f=>f.art==='baer');f.x=G.nest.x-250;f.y=G.nest.y-30;for(let i=0;i<60*5;i++)G.schritt(1/60)})()", -90, -10)
    bild('4-abend', *L, dict(karte=33, land='wiese', volk=90, stufe=4, bauten=B, stunde=.53), .8); bild('5-herbst', *L, dict(karte=12, land='herbst', volk=80, bauten=B[:9], stunde=.35, tag=4), .8)
    bild('6-gegner', *L, None, 1.15, "(()=>{stand.lehre=1;stand.grafik={q:'ultra'};M2.d3.setzeStufe(-1);Object.assign(Frei.opt(),{gegner:1,groesse:'klein',land:'misch',karte:7});delete stand.freiStand;starte(8);const G=M2;for(let i=0;i<40;i++)G.neueAmeise(i%3?'kampf':'saeure');G.zucker=400;const k=G.ki[0];k.volk=34;k.stufe=3;G.stufe=4;G.kammer.heer=G.kammer.schule=2;G.seh=undefined;G.kampfAn();k.nest.hp=k.nest.max=99999;G.kampfBefehl({foe:k.nest});G.gegner=G.gegner.filter(f=>f.art!=='spinne');for(let i=0;i<60*24;i++){G.schritt(1/60);G.zucker=400}})()"); bild('7-menue', *L, None, 0, "Titel.auf()")
    bild('handy-stadt', 432, 768, 2.5, dict(karte=9, land='misch', volk=80, stufe=5, bauten=B[:7]), .85); b.close()
def titel(p):
    """Hintergrund des Titelbildschirms: eine echte Spielszene ohne Anzeigen."""
    b = p.chromium.launch(args=GL)
    for name, w, h, z, dx, dy, tief in (('titel', 1920, 1080, 1.75, -190, -40, 21), ('titel-hoch', 1080, 1920, 1.55, 0, -10, 21)):
        c = b.new_context(viewport={'width': w, 'height': h}); s = c.new_page(); s.set_default_timeout(300000); s.goto((W / 'index.html').as_uri()); s.wait_for_timeout(700); s.evaluate(STADT, dict(karte=9, land='wiese', volk=120, stufe=5, stunde=.5, bauten=['stube', 'garten', 'turm', 'soldat', 'wache', 'garten', 'festung']))
        s.evaluate("([z,x,y,t])=>{const G=M2;pause=true;G.sel=new Set();let i=0;for(const a of G.heer().slice(0,14)){a.x=G.nest.x-150+i%7*46;a.y=G.nest.y+175+Math.floor(i/7)*44+(i%2)*10;a.a=1.35+Math.sin(i*2)*.35;a.h3=undefined;i++}G.spuren=G.spuren.filter(t=>t.alpha>0);G.schrift=()=>{};const cx=document.querySelector('#bild');cx.style.display='none';document.querySelector('#spiel').style.visibility='hidden';cam.z=z;cam.x=G.nest.x+x;cam.y=G.nest.y+y;G.neige(-t);G.grenzen();G.male()}", [z, dx, dy, tief]); s.wait_for_timeout(2500); s.screenshot(path=str(W / f'bilder/{name}.jpg'), type='jpeg', quality=80); c.close(); print(name, flush=True)
    b.close()
def figuren(p):
    """Ratgeberin und Ameisen für Einführung und Nest, mit durchsichtigem Grund."""
    import base64, io; from PIL import Image
    b = p.chromium.launch(args=GL); s = b.new_page(); s.goto((W / 'index.html').as_uri()); s.wait_for_timeout(700); s.evaluate('stand.lehre=1;starte(1)')
    foto = lambda *a: Image.open(io.BytesIO(base64.b64decode(s.evaluate('a=>M2.d3.foto(...a)', list(a)).split(',')[1]))).convert('RGBA')
    for k, d in (('pip', -.22), ('grimma', .2), ('rufa', .24), ('silva', -.2)): foto(k, 200, 220, {'gross': .88, 'neig': .06, 'dreh': d, 'mitte': [0, 4, 0]}).save(W / f'bilder/{k}.webp', quality=86, method=6)
    foto('ratgeberin', 200, 220, {'gross': .92, 'neig': .06, 'dreh': -.22, 'mitte': [0, 1, 0]}).save(W / 'bilder/ratgeberin.webp', quality=88, method=6); T = 6.283
    z = Image.new('RGBA', (8 * 112, 112))  # Laufbilder von oben
    for i in range(8): z.paste(foto('ameise', 56, 56, {'gross': 2.4, 'neig': 1.35, 'ph': i / 8 * T, 'mitte': [1, 4, 0]}), (i * 112, 0))
    z.save(W / 'bilder/ameise.webp', quality=88, method=6)
    foto('koenigin2', 190, 110, {'gross': 1.15, 'neig': .5, 'dreh': -.35, 'mitte': [-6, 10, 0]}).save(W / 'bilder/koenigin.webp', quality=88, method=6)
    foto('ameise', 90, 70, {'gross': 2.9, 'neig': .45, 'dreh': -.45, 'mitte': [0, 7, 0]}).save(W / 'bilder/arbeiterin.webp', quality=88, method=6)
    for k, q in (('kampf1', 2.7), ('saeure1', 3.1)): foto(k, 90, 70, {'gross': q, 'neig': .45, 'dreh': -.45, 'mitte': [0, 7, 0]}).save(W / f'bilder/{k[:-1]}.webp', quality=88, method=6)
    for k, q, m in (('weg', 2.45, -2), ('wald', 2.2, -3), ('blatt', 1.62, 2), ('schnapp', 2.1, 5), ('weber', 2.25, 3)): foto('sonder_' + k, 150, 104, {'gross': q, 'neig': .42, 'dreh': -.5, 'mitte': [m, 8 if k != 'blatt' else 11, 0]}).save(W / f'bilder/volk-{k}.webp', quality=88, method=6)
    b.close()
NUR = sys.argv[2:]  # z. B. screenshots 6-gegner
if __name__ == '__main__':
    with sync_playwright() as p: [globals()[a](p) for a in sys.argv[1:2] or ('icons', 'screenshots')]
