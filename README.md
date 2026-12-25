# Krümelvolk 3D

Mission 2 läuft in einer 3D-Welt, Menü, Mission 1 und Mission 3 zeigen den Bau im Schnitt.

Echtzeit-Strategie mit einem Ameisenvolk, für Kinder ab Klasse 3 und für Erwachsene. Version 0.3 mit den Missionen 1 bis 3.

## Starten
`index.html` doppelt anklicken oder über den Spiel-Server öffnen. Es braucht kein Internet.

## Steuerung
- Mission 1: Durch die Erde wischen markiert Felder zum Graben, Antippen hebt eine Markierung auf. Hungrige Larven antippen.
- Mission 2: Ziel antippen (Futter, Feind), dann ¼, ½, ¾ oder alle freien Ameisen wählen. Der Weg wird automatisch gefunden.
- Mission 3: Kammer als Rechteck aufziehen (Reihen × Felder), „Bauen“ tippen, Ameisen mit + und - auf Graben, Pflegen und Futter verteilen. Fertige Kammer antippen: Größe ansehen oder zuschütten.
- Gruppen: unten antippen. „Danach“ hängt bis zu 5 weitere Aufgaben an, die der Reihe nach erledigt werden. Dazu: verstärken, zurückrufen, neue Ameisen automatisch zuteilen.
- Kacheln: Eier legen, Nest ausbauen (Stufe 1 bis 3), Wache aufstellen, Zweignest bauen (ab Stufe 2, kurze Wege zum Futter)
- Die Einführung startet beim ersten Mal von selbst und lässt sich später im Startfenster wiederholen.
- Karte schieben: ziehen, WASD oder Pfeiltasten. Zoom: Knöpfe rechts, zwei Finger, Mausrad oder + und -. Taste 0 setzt die Ansicht zurück.
- Maus: Linksklick wählt und befiehlt, Rechtsklick befiehlt ebenfalls oder bricht ab, rechts ziehen dreht die Karte (in Mission 1: schiebt sie).
- 3D: drehen mit zwei Fingern, rechter Maustaste oder Q und E; Augen-Knopf = einer Ameise folgen
- 1 bis 9 = Gruppe öffnen, Esc = abbrechen
- Leertaste = Pause, B = Forscherbuch, 1 bis 4 = Anteil wählen

## Dateien
| Datei | Inhalt |
|---|---|
| `texte.js` | Alle Lesekarten, Missionen und die Schwierigkeitsstufen (zum Anpassen reicht ein Texteditor) |
| `spiel.js` | Rahmen, Menü, Mission 1, Eingabe |
| `mission2.js` | Mission 2: Gruppen, Aufgaben, Wegsuche, Ausbau, Einführung |
| `bild.js` | Alle Grafiken, per Code gezeichnet; hier stehen auch die Futterwerte |
| `mission3.js` | Mission 3: Aufträge, Kammern planen, Berufe |
| `selbsttest.js` | Selbsttest für jedes Gerät |
| `tests/browsertest.py` | Automatische Browsertests |
| `welt3d.js` | 3D-Modelle, Landschaft, Kamera (Mission 2) |
| `three.js` | Three.js, gebündelt, MIT-Lizenz (`LIZENZ-three.txt`) |
| `ton.js` | Musik und Geräusche, per Code erzeugt |
| `fonts/` | Andika und Lilita One, beide SIL Open Font License (Lizenztexte liegen dabei) |

## Testen
- **Auf jedem Gerät:** `index.html#test` öffnen oder im Menü auf das Buch und dann auf „Gerät testen“ tippen. Dauert etwa 20 Sekunden, misst die Bildrate und lässt den Spielstand unverändert.
- **Automatisch am PC:** `pip install playwright`, `playwright install`, dann `python tests/browsertest.py`. Spielt alle Missionen in Chromium, Firefox und WebKit auf fünf Bildschirmgrößen.

## Speicherstand
Sterne, Schwierigkeit und gelesene Karten liegen im Browser des Geräts (`kruemelvolk3d.v1`). Eine laufende Mission wird nicht gespeichert.

## Vor einer Veröffentlichung
- Name „Krümelvolk“ in Stores und Markenregistern prüfen (noch nicht geschehen)
- Biologie-Texte von einer Fachperson gegenlesen lassen
- Lizenztexte der Schriften mitliefern
