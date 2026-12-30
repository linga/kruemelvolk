"""Misst die Knobelaufgaben und schreibt Bronze, Silber und Gold nach knobelmass.js.
Ein Bot probiert je Aufgabe viele Aufteilungen aus. Wie ein Mensch schickt er seine Gruppen nacheinander los (alle drei Sekunden eine).
Gleichmäßig aufteilen reicht ungefähr für Bronze bis Silber, für Gold muss man überlegen.
Aufruf: python3 tests/knobelmass.py [Versuche] [nur diese, z. B. e1,k3]
Nach jeder Änderung an Aufgaben, Tempo oder Tragen neu laufen lassen."""
import json, sys
from playwright.sync_api import sync_playwright
from release import GL, WURZEL, seite, server
LAUF = """([id,plaene])=>{const a=KNOBELN.find(q=>q.id===id)||Knobel.karte(+id.slice(1)),aus=[];window.requestAnimationFrame=()=>0;Ton.spiel=()=>{};
  for(const p of plaene){let w=null;Knobel.a=a;def20(a);starte(20);pause=true;const G=M2;Knobel.ende=q=>{w=Knobel.wert(q)};
    let l;if(p===0)l=a.o.map((_,i)=>[i,Math.floor(a.n/a.o.length)]);else{let s=p*7919;const z=zufall(s),g=a.o.map(()=>-Math.log(1-z())*(z()<.18?0:1)),S=g.reduce((x,y)=>x+y,0)||1;let rest=a.n;l=a.o.map((q,i)=>{const d=FUTTER[q[0]].need;let n=Math.round(g[i]/S*a.n/d)*d;n=Math.min(n,Math.floor(rest/d)*d);rest-=n;return[i,n]}).filter(q=>q[1]>0);if(!l.length)continue;if(rest>0)l.push([l[0][0],rest]);if(p%2)l.reverse()}
    const ziele=G.orte.slice();let i=0;for(let k=0;k<60*400&&w===null;k++){if(i<l.length&&k>=i*180){const o=ziele[l[i][0]];if(o.n>0)G.neueSpur({ort:o},l[i][1]);i++}if(k%120===119&&i>=l.length){const f=G.freie();if(f){const o=G.orte.filter(o=>o.n>0).sort((x,y)=>x.d.need-y.d.need)[0];if(o)G.neueSpur({ort:o},f)}}G.schritt(1/60);if(fensterOffen)schliesse()}aus.push([p,w])}return aus}"""
def grenzen(art, l):
    gleich = next(w for p, w in l if p == 0 and w is not None) if any(p == 0 and w is not None for p, w in l) else None; w = sorted((w for _, w in l if w is not None), reverse=art == 'zeit'); best = w[0]; mitte = w[len(w) // 2]; e = gleich if gleich is not None else mitte
    if art == 'zeit': e = min(e, best * .92); m = [e * .75, e + (best - e) * .25, e + (best - e) * .72]; m = [int(q) for q in m]
    else: e = max(e, best * 1.1); m = [e * 1.35, e - (e - best) * .25, e - (e - best) * .72]; m = [int(q + .999) for q in m]
    return m, best, gleich
if __name__ == '__main__':
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 16; nur = sys.argv[2].split(',') if len(sys.argv) > 2 else None; aus = {}; srv = server()
    with sync_playwright() as p:
        b = p.chromium.launch(args=GL); c = b.new_context(viewport={'width': 390, 'height': 780}); f = []; ids = None; k = 0
        while ids is None or k < len(ids):
            s = seite(c, f, f'http://127.0.0.1:{srv.server_port}/kruemelvolk/'); s.set_default_timeout(400000)
            if ids is None: ids = s.evaluate("KNOBELN.map(a=>a.id).concat([...Array(Knobel.KARTEN).keys()].map(i=>'k'+i))"); arten = s.evaluate("ids=>ids.map(id=>(KNOBELN.find(q=>q.id===id)||Knobel.karte(+id.slice(1))).art)", ids); aus = s.evaluate('KNOBELMASS') if nur else {}
            for i in range(k, min(k + 6, len(ids))):
                if nur and ids[i] not in nur: continue
                l = s.evaluate(LAUF, [ids[i], list(range(n))]); m, best, gl = grenzen(arten[i], l); aus[ids[i]] = m; print(ids[i], arten[i], m, 'bestes', best, 'gleich verteilt', gl, flush=True)
            k += 6; s.close()
        if f: print(f[:2]); sys.exit(1)
    (WURZEL / 'knobelmass.js').write_text("'use strict';\n/* Erzeugt von tests/knobelmass.py: Bronze, Silber und Gold je Aufgabe. Nicht von Hand ändern. */\nconst KNOBELMASS = " + json.dumps(aus).replace('"', '') + ';\n', 'utf8')
