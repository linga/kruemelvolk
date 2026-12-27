"""Gründliche Tests für Krümelvolk: Klänge messen, alle Fenster, Gefahren, Gebäude, Missionen von einem Bot gespielt, alte Spielstände, Update.
Start: python tests/gruendlich.py                (alle)
       python tests/gruendlich.py klang fenster  (nur diese)
       python tests/gruendlich.py klang --wav=ordner  (Klänge zum Anhören ablegen)
       BROWSER=firefox python tests/gruendlich.py fenster  (auch webkit)"""
import array, base64, functools, http.server, json, math, os, shutil, sys, tempfile, threading, time, wave
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(Path(__file__).resolve().parent))
from release import GL, HEIL, WURZEL, Still, pruefe, seite, server
ART = os.environ.get('BROWSER', 'chromium')
WAV = next((a[6:] for a in sys.argv if a.startswith('--wav=')), None)

RENDER = """async([was,dauer])=>{const alt=[Ton.ctx,Ton.aus,Ton.pult,Ton.rausch,Ton.an],R=44100,c=new OfflineAudioContext(2,R*dauer,R);Ton.ctx=c;Ton.an=true;Ton.aus=c.createGain();Ton.aus.gain.value=.5;Ton.aus.connect(c.destination);Ton.pult=null;Klang.c=null;Ton.mischpult();(0,eval)('window._f='+was)(dauer);const b=await c.startRendering();[Ton.ctx,Ton.aus,Ton.pult,Ton.rausch,Ton.an]=alt;Klang.c=null;const l=b.getChannelData(0),r=b.getChannelData(1),o=new Int16Array(l.length*2);let sp=0;for(let i=0;i<l.length;i++){sp=Math.max(sp,Math.abs(l[i]),Math.abs(r[i]));o[i*2]=Math.max(-1,Math.min(1,l[i]))*32767;o[i*2+1]=Math.max(-1,Math.min(1,r[i]))*32767}const u=new Uint8Array(o.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return [btoa(s),sp]}"""
SZENE = """d=>{const da=%s,RATE={kampf:.22,saeure:.07,melken:.13,naschen:.09,graben:.1,laufen:.1,tragen:.07,igel:.09};for(let t=.1;t<d-1;t+=.1){let n=0;for(const a in da)if(n<3&&Math.random()<Math.min(.85,1-(1-RATE[a])**da[a])){n++;Klang.ARTEN[a](Klang,Klang.weg(200+Math.random()*900),t+Math.random()*.08,%s*Klang.GEWICHT[a]*(.3+.25*Math.random()))}}%s}"""
MUSIK = """Ton.energie=%s;Ton.wild=%s;Ton.schlag=0;Ton.takt=0;Ton.abschnitt=null;%s;pause=false;let q=.1;while(q<d-1)q+=Ton.schritt(q);"""
def rechne(s, was, dauer, name):
    """Spielt Klänge in einen Puffer statt in den Lautsprecher. Liefert Spitze, Lautstärke (dB, nur wo etwas zu hören ist), Sprung am Anfang (0 bis 1, ein großer Sprung knackt) und Klangfarbe (Nulldurchgänge in Hz)."""
    d, roh = s.evaluate(RENDER, [was, dauer]); d = base64.b64decode(d); a = array.array('h'); a.frombytes(d)
    if WAV:
        Path(WAV).mkdir(parents=True, exist_ok=True)
        with wave.open(f'{WAV}/{name}.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(44100); w.writeframes(d)
    m = [(a[i] + a[i + 1]) / 65536 for i in range(0, len(a), 2)]; bl = [math.sqrt(sum(v * v for v in m[i:i + 441]) / 441) for i in range(0, len(m) - 441, 441)]; mx = max(bl) or 1e-9; an = [b for b in bl if b > mx * .1]
    erst = next((abs(v) for v in m if abs(v) > 3e-5), 0) / max(1e-9, max(map(abs, m)))
    laut = 20 * math.log10(math.sqrt(sum(b * b for b in an) / max(1, len(an))) + 1e-9); return dict(erst=erst, roh=roh, spitze=20 * math.log10(roh + 1e-9), laut=laut, dauer=len(an) / 100, farbe=sum(1 for i in range(1, len(m)) if (m[i] > 0) != (m[i - 1] > 0) and abs(m[i]) > 1e-5) / 2 / max(.01, len(an) / 100))
def klang(b, u):
    """Jeder Klang wird gemessen: hörbar, nicht übersteuert, ohne Knacken, alle ähnlich laut. Kampf bleibt über der Musik hörbar. Weit weg ist Stille."""
    c = b.new_context(); f = []; s = seite(c, f, u); w = {}
    for a in s.evaluate('Object.keys(Klang.ARTEN)'):
        w[a] = q = rechne(s, f"d=>{{for(let i=0;i<5;i++)Klang.ARTEN['{a}'](Klang,Klang.weg(vw/2),.1+i*.8,.45*Klang.GEWICHT['{a}'])}}", 4.6, a); print(f"          {a:9} Spitze {q['spitze']:6.1f} dB, Lautstärke {q['laut']:6.1f} dB, {q['farbe']:6.0f} Hz"); pruefe(-40 < q['spitze'] < -12 and q['erst'] < .25, f'{a}: Spitze oder Knacken {q}')
    nah = [w[a]['laut'] for a in w if a not in ('grille', 'vogel', 'laufen')]; pruefe(max(nah) - min(nah) < 9, f'ungleich laut: {w}'); pruefe(max(w[a]['laut'] for a in ('grille', 'vogel', 'laufen')) < sum(nah) / len(nah), 'Hintergrund zu laut')
    for a in ('tipp', 'futter', 'schluepf', 'biss', 'alarm', 'sieg', 'nein', 'los', 'ei', 'grab', 'ende'): q = rechne(s, f"d=>Ton.spiel('{a}')", 1.6, 'ui-' + a); pruefe(-38 < q['spitze'] < -12 and q['erst'] < .25, f'{a}: {q}')
    ruhig, wild = 'Ton.ruheBis=0;Ton.gefahr=false', 'Ton.ruheBis=1e9'; kampf, ernte = '{kampf:14,saeure:6,laufen:20}', '{melken:6,naschen:5,laufen:30,tragen:2}'
    L = {'musik-ruhig': 'd=>{' + MUSIK % (0, 'false', ruhig) + '}', 'musik-gefahr': 'd=>{' + MUSIK % (1, 'true', wild) + '}', 'nah-kampf': SZENE % (kampf, 1, ''), 'nah-ernte': SZENE % (ernte, 1, ''), 'nah-kampf-mit-musik': SZENE % (kampf, 1, 'Ton.m.gain.value=.48;' + MUSIK % (1, 'true', wild)), 'nah-ernte-mit-musik': SZENE % (ernte, 1, 'Ton.m.gain.value=.48;' + MUSIK % (0, 'false', ruhig))}
    r = {n: rechne(s, x, 12, n) for n, x in L.items()}
    for n, q in r.items(): print(f"          {n:20} Spitze {q['spitze']:6.1f} dB, Lautstärke {q['laut']:6.1f} dB"); pruefe(q['roh'] < .9, f'{n} übersteuert: {q}')
    pruefe(r['nah-kampf']['laut'] > r['musik-gefahr']['laut'] - 12 and r['nah-ernte']['laut'] > r['musik-ruhig']['laut'] - 12, 'geht in der Musik unter')
    s.evaluate('Ton.start();Ton.an=true;stand.lehre=stand.rundgang=1;starte(9)'); s.wait_for_timeout(700); laeuft = s.evaluate("!!Ton.rausch&&Ton.ctx.state==='running'")
    e = s.evaluate("""()=>{stand.lehre=stand.rundgang=1;Object.assign(Stadt.opt(),{karte:5});for(const k in Stadt.opt().an)Stadt.opt().an[k]=false;delete stand.stadt;starte(9);pause=true;const G=M2,o=G.neuerGegner('kaefer',G.nest.x+80,G.nest.y);G.gegner.push(o);for(let i=0;i<30;i++)G.neueAmeise('kampf');G.kampfAn('alle');G.kampfBefehl({foe:o});o.hp=o.max=9999;for(let i=0;i<200;i++)G.schritt(1/60);pause=false;const zahl={},alt=Ton.spiel;Ton.spiel=function(a){zahl[a]=(zahl[a]||0)+1;return alt.call(this,a)};const lauf=(z,nacht)=>{G.t=TAG*(nacht?2.75:2.25);cam.z=z;cam.x=o.x;cam.y=o.y;Klang.gespielt={};delete zahl.biss;for(let i=0;i<400;i++){Klang.wann=0;Klang.takt();if(i%8===0)Ton.vor('biss',o.x,o.y)}return [Object.keys(Klang.gespielt).sort().join(),zahl.biss||0]};const r=[lauf(.4,0),lauf(.9,1),lauf(2.4,0),lauf(2.4,1)];Ton.vor('biss',o.x+9000,o.y);const weg=zahl.biss;Ton.spiel=alt;return {r,weg,geht:!!Ton.ctx}}"""); print('         ', e)
    if laeuft: pruefe(e['r'][0] == ['', 0] and e['r'][1] == ['', 0], f'weit weg zu hören: {e}'); pruefe('kampf' in e['r'][2][0] and e['r'][2][1] > 0 and e['weg'] == e['r'][3][1], f'nah: {e}'); pruefe('vogel' in e['r'][2][0] and 'grille' not in e['r'][2][0] and 'grille' in e['r'][3][0] and 'vogel' not in e['r'][3][0], f'Tag und Nacht: {e}')
    pruefe(not f, f); c.close()
def fenster(b, u):
    """Jedes Fenster auf jeder Bildschirmgröße: passt, lesbar, Knöpfe groß genug, mit Namen und erreichbar."""
    for w, h, t in ((360, 640, 1), (390, 780, 1), (800, 370, 1), (820, 1180, 1), (1366, 768, 0), (2560, 1000, 0)):
        c = b.new_context(viewport={'width': w, 'height': h}, has_touch=bool(t), **({'is_mobile': bool(t)} if ART != 'firefox' else {})); f = []; s = seite(c, f, u); r = s.evaluate("""async()=>{const aus=new Set(),warte=ms=>new Promise(r=>setTimeout(r,ms));stand.lehre=1;stand.rundgang=1;stand.freiStand=undefined;const L={};for(let i=0;i<8;i++)L['einleitung'+i]=()=>einleitung(i);Object.assign(L,{buch:()=>buch(),mehr:()=>App.mehr(),ueber:()=>App.ueber(),loesche:()=>App.loesche(),frei:()=>Frei.neu(),stadt:()=>Stadt.neu(),grafik:()=>{starte(9);if(M2.d3)grafikFenster();else nachrichten()},nachrichten:()=>nachrichten()});for(const k in KARTEN)L['karte '+k]=()=>fenster(karteHtml(k),[['Weiter',null,'haupt']]);
          for(const n in L){try{schliesse();menue();L[n]()}catch(e){aus.add(n+' FEHLER '+e.message);continue}await warte(260);const f=document.querySelector('#fenster'),b=f&&f.querySelector('.blatt');if(!b||!b.getBoundingClientRect().width){aus.add(n+' kein Fenster');continue}const q=b.getBoundingClientRect();if(q.left<0||q.top<0||q.right>innerWidth+1||q.bottom>innerHeight+1)aus.add(n+' ragt raus');if(b.scrollWidth>b.clientWidth+1)aus.add(n+' quer '+b.scrollWidth+'/'+b.clientWidth);
            for(const e of b.querySelectorAll('button,h2,small,span,b,strong,p')){const c=getComputedStyle(e);if(e.scrollWidth>e.clientWidth+2&&c.display!=='inline'&&e.clientWidth)aus.add(n+' Text zu breit: '+e.textContent.slice(0,30));if(e.tagName==='BUTTON'){const r=e.getBoundingClientRect();if(r.height<40)aus.add(n+' Knopf klein '+Math.round(r.height)+' '+e.textContent.slice(0,20));if(!(e.textContent.trim()||e.getAttribute('aria-label')))aus.add(n+' Knopf ohne Namen')}if(parseFloat(c.fontSize)<12&&e.textContent.trim()&&e.offsetWidth)aus.add(n+' Schrift '+c.fontSize)}
            const l=[...b.querySelectorAll('button')].pop();if(l){l.scrollIntoView();const r=l.getBoundingClientRect();if(r.bottom>innerHeight+1||r.top<0)aus.add(n+' letzter Knopf nicht erreichbar')}}
          return [...aus]}"""); pruefe(not r, f'{w}x{h}: {r[:8]}'); pruefe(not f, f); c.close()
def gefahren(b, u):
    """Alle Gefahren kommen, gehen wieder vorbei und sind zu überleben, mit und ohne Gegenwehr."""
    for saat in (1, 2, 3):
        c = b.new_context(); f = []; s = seite(c, f, u); s.evaluate(f'({ZUFALL})({saat})'); r = s.evaluate("""()=>{const aus=[];stand.lehre=1;stand.rundgang=1;stand.stufe='normal';for(const wehr of [0,1])for(const k in GEFAHR){if(k==='winter')continue;Object.assign(Stadt.opt(),{karte:5,groesse:'klein',land:'misch',volk:'weg'});for(const q in Stadt.opt().an)Stadt.opt().an[q]=false;delete stand.stadt;starte(9);pause=true;const G=M2;G.jagdT=1e9;for(let i=0;i<50;i++)G.neueAmeise(wehr&&i%3===0?'kampf':undefined);G.t=TAG*(GEFAHR[k].wann==='nacht'?.62:.15);G.zucker=200;G.eiweiss=60;const n0=G.ameisen.length,z0=G.gegner.length;G.f.gefahr.call(G,k);const da=G.gegner.length-z0;let t=0,mal=0;if(wehr)G.kampfAn&&G.kampfAn('alle');for(;t<300;t+=1/60){G.schritt(1/60);G.zucker=Math.max(G.zucker,60);if(wehr&&G.stoss&&!G.stoss.weg)G.ducke();if(wehr&&(t*60|0)%60===0){const f=G.gegner.find(f=>Alarm.gefahr(G,f));if(f)G.kampfBefehl({foe:f})}if((!G.wetter||G.wetter.art==='sonne')&&!G.stoss&&G.gegner.length<=z0)break;if(fensterOffen)schliesse()}aus.push([wehr,k,Math.round(t),n0,G.ameisen.length])}return aus}""")
        for wehr, k, t, n0, n in r: pruefe(t < 299, f'{k} endet nicht'); pruefe(n >= n0 * (.7 if wehr else .3), f"{k} {'mit' if wehr else 'ohne'} Wehr: {n0} auf {n}")
        pruefe(len(r) >= 18, r); print('         ', ', '.join(f"{k} {n0}→{n}" for w, k, t, n0, n in r if not w)); pruefe(not f, f); c.close()
def gebaeude(b, u):
    """Alle Gebäude lassen sich fertig bauen, alle Kammern bis Stufe 3 verbessern."""
    c = b.new_context(); f = []; s = seite(c, f, u); r = s.evaluate("""()=>{const aus=[];stand.lehre=1;stand.rundgang=1;for(const v of ['weg','weber']){Object.assign(Stadt.opt(),{karte:5,groesse:'klein',land:'wiese',volk:v});for(const q in Stadt.opt().an)Stadt.opt().an[q]=false;delete stand.stadt;starte(9);pause=true;const G=M2;G.jagdT=1e9;G.stufe=5;for(let i=0;i<60;i++)G.neueAmeise();for(const art of BAUBAR[9]){G.zucker=G.eiweiss=300;const g=G.bauGrund(art);if(g){aus.push(v+' '+art+' '+g);continue}let ok=0;for(let R=170;R<520&&!ok;R+=40)for(let w=0;w<6.28;w+=.25){const p=G.schiebeRaus([G.nest.x+Math.cos(w)*R,G.nest.y+Math.sin(w)*R],46);if(!G.ortGrund(art,p)){G.bauArt=art;G.gruende(...p);ok=1;break}}const p=G.posten.at(-1);let t=0;for(;t<200&&!(p&&p.fertig);t+=1/60){G.schritt(1/60);G.zucker=G.eiweiss=300}aus.push(v+' '+art+' '+(p&&p.art===art&&p.fertig?'fertig nach '+Math.round(t)+'s':'NICHT FERTIG ok='+ok))}}
      const G=M2;for(const k of G.kammerListe()){let n=0;while(n<3){G.zucker=G.eiweiss=400;G.t=10;const g=G.kammerGrund(k);if(g){aus.push('Kammer '+k+' '+g);break}G.verbessere(k);let t=0;while(t<300&&(G.kammer[k]||0)<=n){G.schritt(1/60);G.zucker=G.eiweiss=400;t+=1/60}if((G.kammer[k]||0)<=n){aus.push('Kammer '+k+' hängt bei '+n);break}n++}aus.push('Kammer '+k+' Stufe '+(G.kammer[k]||0))}return aus}"""); n = [q for q in r if 'fertig nach' not in q and not (q.startswith('Kammer') and q.endswith('Stufe 3'))]; pruefe(not n and len(r) >= 30 - 0, n or r); pruefe(not f, f); c.close()
BOT = """([nr,st,saat])=>{stand.lehre=1;stand.rundgang=1;stand.stufe=st;if(nr===9){Object.assign(Stadt.opt(),{karte:saat,groesse:'mittel',land:['misch','wiese','weg','herbst'][saat%4],volk:Object.keys(VOLK)[saat%5],oft:'normal'});for(const k in Stadt.opt().an)Stadt.opt().an[k]=true;delete stand.stadt}starte(nr);pause=true;const G=M2,D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),log=[];let stoss=null;const max=nr===9?TAG*17:1500;let toMin=1e9;
 const fr=()=>G.freie(),send=(z,n)=>{n=Math.min(n,fr());if(n>0)G.neueSpur(z,n)};
 for(let k=1;!G.fertig&&G.t<max;k++){G.schritt(1/60);if(fensterOffen){schliesse();pause=true}if(k%Math.round(60*(nr===9?TAG:60))===0)log.push(G.ameisen.length);if(k%60)continue;if(k>7200)toMin=Math.min(toMin,G.ameisen.length);const n=G.ameisen.length,hat=o=>G.gruppen().some(t=>[t.z,...t.plan].some(q=>q.ort===o));
  
  const reich=G.zucker>n*S().zucker*45;let e=Math.floor(G.eiweiss/2);while(e-->0&&G.brut.length<12&&n+G.brut.length<(nr===9?170:nr===7?G.zielWinter+4:nr===1?(G.stufe<3?30:G.zielVolk+2):90)&&G.zucker>6&&!G.winterAlt)G.eier(1);
  if(BAUBAR[nr])for(const a of BAUBAR[nr]){if(G.zahlBau(a)>=1||G.bauGrund(a)||G.posten.some(p=>!p.fertig)||G.zucker<BAU[a].z+20)continue;for(let w=0;w<6.2;w+=.3){const p=G.schiebeRaus([G.nest.x+Math.cos(w)*190,G.nest.y+Math.sin(w)*190],46);if(!G.ortGrund(a,p)){G.bauArt=a;G.gruende(...p);break}}break}
  if(G.ausbau&&!G.bauT&&G.stufe<G.maxStufe()&&G.zucker>G.preis()[0]+25&&G.eiweiss>G.preis()[1]+4)G.ausbau();if(G.kammerListe&&!G.forsch)for(const q of G.kammerListe())if(G.zucker>70&&!G.kammerGrund(q)){G.verbessere(q);break}
  if(G.hatBau&&G.hatBau('soldat')&&G.zucker>40&&G.eiweiss>8&&G.heer().length<n*.25&&G.zucht.length<2)G.zuechte(k%120?'kampf':'saeure');
  for(const f of G.gegner){if(f.hp<=0||f.art==='feindnest'||f.st==='weg'||(nr>=8&&!Alarm.gefahr(G,f))||f.art==='sammler')continue;if(nr<8&&f.art==='spinne'&&D(f,G.nest)>420&&n<45)continue;if(G.gruppen().some(t=>t.foe===f))continue;const m=Math.max(8,Math.ceil(f.hp/8*(nr===5?1.7:.9)));if(nr===5&&f.art==='trupp'&&D(f,G.nest)>700)continue;if(G.heer().length>3&&nr>=8)G.ordne(G.heer(),{foe:f});else if(nr===5&&f.art==='trupp'){if(fr()<m){for(const t of G.gruppen().slice())if(t.ort&&D(f,G.nest)<480&&G.freie()<m)G.rufe(t)}send({foe:f},m)}else if(fr()>=m*.6)send({foe:f},m)}
  if(nr===6&&G.plaetze)G.plaetze.forEach(p=>{const da=G.gruppen().filter(t=>!t.tot&&!t.ort&&!t.foe&&Math.hypot((t.z.x||0)-p.x-40,(t.z.y||0)-p.y-40)<5).length;if(!da&&fr()>12)try{send({x:p.x+40,y:p.y+40},8)}catch(e){}});
  for(const f of G.gegner)if(f.art==='feindnest'&&fr()>(st==='meister'?62:45)&&!G.gruppen().some(t=>t.foe===f))send({foe:f},fr()-10);
  for(const o of G.orte.filter(o=>lebt(o)&&!hat(o)&&D(o,G.nest)<1000&&!G.gegner.some(f=>(f.art==='spinne'||f.art==='feindnest')&&D(f,o)<220)).sort((a,b)=>{const w=reich?'eiweiss':'zucker';return (a.d.art!==w)-(b.d.art!==w)||D(a,G.nest)-D(b,G.nest)})){const f=fr()-(n>25?6:1),m=o.d.need===1?Math.min(f,8):o.d.need;if(f>=m&&m>0)send({ort:o},m);else if(f<4)break}
  if(nr===6){const sp=p=>G.gegner.some(f=>f.art==='spinne'&&f.hp>0&&D(f,p)<300);for(const p of G.plaetze){const da=G.pr.filter(q=>q.platz===p&&(q.st==='wartet'||q.st==='geht')).length;if(!sp(p)&&!da)G.f.schicke.call(G,p,6)}
   const w=G.pr.filter(p=>p.st==='wartet').length;if(w>=4&&G.f.gut.call(G,G.t))G.f.extra.tun.call(G)}
  if(nr===7&&G.f.extra.bereit.call(G))G.f.extra.tun.call(G);
  if(G.stoss&&!G.stoss.weg&&(st==='entdecker'?1:Math.random()<.45))G.ducke();}
 return {fertig:G.fertig,sterne:stand.sterne[nr]||0,t:Math.round(G.t),n:G.ameisen.length,verl:G.verloren,heil:(HEIL)(G)}}""".replace('HEIL', HEIL)
ZUFALL = "s=>{let a=s;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}"
def missionen(b, u):
    """Ein Bot spielt die Missionen 2, 4, 6, 7 und 8 mit den normalen Befehlen und gewinnt, dazu die Ameisenstadt über fünf Jahreszeiten."""
    c = b.new_context(viewport={'width': 390, 'height': 780}); f = []
    for nr, stufe, saat in ((1, 'normal', 1), (3, 'normal', 1), (3, 'meister', 1), (5, 'normal', 1), (6, 'entdecker', 1), (6, 'normal', 1), (6, 'meister', 1), (7, 'entdecker', 1), (7, 'normal', 1), (9, 'normal', 1)):
        s = seite(c, f, u); s.set_default_timeout(400000); s.evaluate(f'({ZUFALL})({saat})'); r = s.evaluate(BOT, [nr, stufe, saat]); print(f"          {'Stadt' if nr == 9 else f'Mission {nr + 1}'} {stufe}: {r}", flush=True); pruefe(r['heil'], f'{nr}: ungültige Werte'); pruefe(r['n'] > 60 if nr == 9 else r['fertig'] and r['sterne'] > 0, f'Mission {nr + 1} {stufe} nicht geschafft: {r}'); pruefe(not f, f); s.close()
    c.close()
def leck(b, u):
    """40 Spiele hintereinander: Speicher, Grafikdaten und Elemente wachsen nicht."""
    c = b.new_context(); f = []; s = seite(c, f, u); m = """async n=>{stand.lehre=1;stand.rundgang=1;for(let i=0;i<n;i++){starte([9,8,1,3,5,6,7,2,4,0][i%10]);await new Promise(r=>setTimeout(r,60))}if(window.gc)gc();const d=M2.d3&&M2.d3.info();return {g:d?d.geometrien||0:0,t:d?d.texturen||0:0,n:document.querySelectorAll('*').length,mb:performance.memory?performance.memory.usedJSHeapSize/1e6:0}}"""; a = s.evaluate(m, 10); e = s.evaluate(m, 30); print('         ', a, e); pruefe(e['g'] <= a['g'] + 3 and e['t'] <= a['t'] + 2 and e['n'] <= a['n'] + 40 and e['mb'] <= a['mb'] * 1.5 + 20, f'wächst: {a} {e}'); pruefe(not f, f); c.close()
def drehen(b, u):
    """Handy drehen und Fenstergröße ändern mitten im Spiel: Bild füllt den Schirm, kein Knopf fällt heraus."""
    c = b.new_context(viewport={'width': 390, 'height': 780}, has_touch=True); f = []; s = seite(c, f, u); s.evaluate('stand.lehre=1;stand.rundgang=1;starte(9)')
    for w, h in ((780, 390), (390, 780), (1200, 700), (360, 640), (2560, 1000)):
        s.set_viewport_size({'width': w, 'height': h}); s.wait_for_function(f'vw==={w}&&vh==={h}'); s.wait_for_timeout(500); r = s.evaluate("[cv.clientWidth,cv.clientHeight,[...document.querySelectorAll('#spiel button')].filter(b=>{const r=b.getBoundingClientRect(),l=b.closest('#aktionen');return r.width&&!l&&(r.left<-1||r.right>innerWidth+1||r.bottom>innerHeight+1||r.top<-1)}).map(b=>b.textContent)]"); pruefe(r == [w, h, []], f'{w}x{h}: {r}')
    pruefe(not f, f); c.close()
def altneu(b, u):
    """Spielstände aller veröffentlichten Versionen: Stadt und Freies Spiel laden vollständig, laufen weiter und überstehen erneutes Speichern."""
    for d in sorted((WURZEL / 'tests').glob('alt-1.*.json')):
        t = d.read_text('utf8'); o = json.loads(t); c = b.new_context(); f = []; s = seite(c, f, u, t); pruefe(s.evaluate('[stand.sterne[0],stand.sterne[1]]') == [3, 2] and s.evaluate('Frei.opt().siege') == 3, f'{d.name}: Sterne oder Siege weg')
        lies = "nr=>{Frei.laden=nr===8;starte(nr);pause=true;const G=M2,z=k=>G.ameisen.filter(a=>a.k===k).length;const r={volk:G.ameisen.length,arb:z('arb'),kampf:z('kampf'),saeure:z('saeure'),stufe:G.stufe,posten:G.posten.length,lager:G.kammer.lager||0,art:G.volkArt,ki:(G.ki||[]).length};for(let i=0;i<60*20;i++){G.schritt(1/60);G.zucker=Math.max(60,G.zucker)}r.heil=(" + HEIL + ")(G);(nr===9?Stadt:Frei).sichere();return r}"
        for nr, k in ((9, 'stadt'), (8, 'freiStand')):
            st = o[k]; r = s.evaluate(lies, nr); pruefe(r['heil'] and r['volk'] == st['volk'] and r['kampf'] == st['kampf'] and r['saeure'] == st['saeure'] and r['stufe'] == st['stufe'] and r['posten'] == len(st['posten']) and r['lager'] == st['kammer'].get('lager', 0) and r['ki'] == len(st.get('ki') or []), f'{d.name} {k}: {r} statt { {q: st.get(q) for q in ("volk", "kampf", "saeure", "stufe")} }')
            n = s.evaluate('k=>[stand[k].volk,stand[k].posten.length]', k); s.reload(); s.wait_for_function("typeof Titel!=='undefined'"); r2 = s.evaluate(lies, nr); pruefe([r2['volk'], r2['posten']] == n, f'{d.name} {k}: zweites Laden {r2} statt {n}')
        pruefe(not f, f'{d.name}: {f}'); c.close()
def update(b, u):
    """Eine installierte ältere Fassung holt sich die neue Version von allein, der Spielstand bleibt, der alte Offline-Speicher verschwindet."""
    with tempfile.TemporaryDirectory() as o:
        ziel = Path(o) / 'spiel'; shutil.copytree(WURZEL, ziel, ignore=shutil.ignore_patterns('.git', 'tests', 'screenshots', 'node_modules')); v = (ziel / 'version.js').read_text('utf8'); neu = v.split("KV_VERSION = '")[1].split("'")[0]; (ziel / 'version.js').write_text(v.replace(neu, '0.0.1'), 'utf8')
        srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Still, directory=str(ziel))); threading.Thread(target=srv.serve_forever, daemon=True).start(); c = b.new_context(); f = []; s = seite(c, f, f'http://127.0.0.1:{srv.server_port}/kruemelvolk/'); s.evaluate('navigator.serviceWorker.ready.then(()=>1)'); s.wait_for_function('!!navigator.serviceWorker.controller'); s.evaluate('stand.lehre=1;stand.rundgang=1;starte(9);for(let i=0;i<300;i++)M2.schritt(1/60);Stadt.sichere()'); pruefe(s.evaluate('KV_VERSION') == '0.0.1', 'alte Fassung')
        (ziel / 'version.js').write_text(v, 'utf8'); mal = 0
        while s.evaluate('KV_VERSION') != neu and mal < 4: s.reload(); s.wait_for_function("typeof Titel!=='undefined'"); s.wait_for_timeout(2500); mal += 1
        pruefe(s.evaluate('KV_VERSION') == neu, 'neue Fassung kommt nicht an'); print(f'          neue Fassung nach {mal}-mal Laden'); pruefe(mal <= 2, f'erst nach {mal}-mal Laden'); pruefe(s.evaluate('!!stand.stadt&&stand.stadt.volk>0'), 'Spielstand weg'); pruefe(s.evaluate('caches.keys()') == ['kruemelvolk-' + neu], 'alter Speicher noch da'); srv.shutdown(); pruefe(not f, f); c.close()
def ausgang(b, u):
    """Freies Spiel: Sieg und Niederlage zeigen das richtige Fenster, zählen richtig, und danach geht es weiter."""
    c = b.new_context(); f = []; s = seite(c, f, u); s.evaluate("stand.lehre=stand.rundgang=1;Object.assign(Frei.opt(),{gegner:2,groesse:'klein',karte:4,siege:0})")
    s.evaluate("delete stand.freiStand;starte(8);for(let i=0;i<60;i++)M2.schritt(1/60);for(let i=0;i<30;i++)M2.neueAmeise('kampf')"); s.evaluate("(()=>{const G=M2;for(const k of G.ki)for(const q of G.gegner)if(q.ki===k&&q.art==='feindnest')q.hp=0;for(let i=0;i<600&&!G.fertig;i++)G.schritt(1/60)})()"); s.get_by_text('Die Wiese gehört dir!').wait_for(timeout=8000); pruefe(s.evaluate('[Frei.opt().siege,!!stand.freiStand]') == [1, False], 'Sieg zählt nicht'); s.locator('#fenster button').first.click(); s.wait_for_timeout(300)
    s.evaluate("schliesse();delete stand.freiStand;starte(8);for(let i=0;i<60;i++)M2.schritt(1/60)"); s.evaluate("(()=>{const G=M2;for(const a of G.ameisen)a.tot=true;G.ameisen.length=0;G.brut.length=0;G.nestHp=-99;for(let i=0;i<600&&!G.fertig;i++)G.schritt(1/60)})()"); s.get_by_text('Dein Nest ist gefallen').wait_for(timeout=8000); pruefe(s.evaluate('Frei.opt().siege') == 1, 'Niederlage zählt als Sieg'); pruefe(not f, f); c.close()
def zugang(b, u):
    """Uhr nur mit Spielzeit, Knöpfe mit Namen, Bedienung ohne Maus, Pause bei verdecktem Fenster, weniger Bewegung."""
    c = b.new_context(viewport={'width': 1366, 'height': 768}, reduced_motion='reduce'); f = []; s = seite(c, f, u, None, True); s.keyboard.press('Tab'); pruefe(s.evaluate("document.activeElement.tagName") == 'BUTTON', 'Tab erreicht auf dem Titel keinen Knopf'); s.keyboard.press('Enter'); s.wait_for_timeout(500); pruefe(s.evaluate("!Titel.offen()||!!document.querySelector('#fenster').offsetParent||szene!==Menue"), 'Eingabetaste wirkt nicht'); s.evaluate('Titel.offen()&&Titel.zu&&Titel.zu();schliesse()')
    for i in range(10):
        s.evaluate(f'schliesse();stand.lehre=stand.rundgang=1;starte({i})'); s.wait_for_timeout(250); n = s.evaluate("[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&!(b.innerText.trim()||b.getAttribute('aria-label')||b.title)).map(b=>b.outerHTML.slice(0,120))"); pruefe(not n, f'{i}: Knopf ohne Namen {n}'); r = s.evaluate("Uhr.zeige(),[!!$('#uhr').offsetParent,$('#uhr').innerText+$('#uhr').title]"); pruefe(r[0] == (i >= 8) and 'echt' not in r[1], f'Uhr in Spielart {i}: {r}')
    s.evaluate("starte(9);setzePause(false)"); s.evaluate("Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))"); pruefe(s.evaluate('pause') is True, 'keine Pause bei verdecktem Fenster'); pruefe(not f, f); c.close()
ALLE = [klang, fenster, gefahren, gebaeude, missionen, leck, drehen, altneu, update, ausgang, zugang]
if __name__ == '__main__':
    nur = [a for a in sys.argv[1:] if not a.startswith('--')]; srv = server(); u = f'http://127.0.0.1:{srv.server_port}/kruemelvolk/'; schlecht = 0
    with sync_playwright() as p:
        for t in ALLE:
            if nur and t.__name__ not in nur: continue
            t0 = time.time(); arg = {'args': GL if t is leck else ['--disable-3d-apis']} if ART == 'chromium' else {}; b = getattr(p, ART).launch(**arg)
            try: t(b, u); print(f'  OK      {t.__name__}: {t.__doc__.splitlines()[0]} ({time.time() - t0:.0f} s)', flush=True)
            except Exception as e: schlecht += 1; print(f'  FEHLER  {t.__name__}: {str(e)[:1500]}', flush=True)
            b.close()
    print('Alles bestanden.' if not schlecht else f'{schlecht} Fehler'); sys.exit(1 if schlecht else 0)
